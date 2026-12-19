import { loadSongs } from "./recents";
import { files } from "./files";
import { describe, firstPlayable, importMidi, Library, windowTitle, type Recent } from "./library";
import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { startSession } from "./session";
import { Practice } from "./midi";
import "./style.css";
import { setupUpdates } from "./updates";

const main = document.querySelector("main")!;
const button = document.querySelector<HTMLButtonElement>("#open")!;
const picker = main.querySelector("input")!;
const error = main.querySelector('[role="alert"]')!;
const list = document.querySelector<HTMLElement>("#songs")!;
const library = new Library(files, warn);
let busy = true;

function showTitle(path?: string) {
  document.title = windowTitle(path);
  if (isTauri()) void getCurrentWindow().setTitle(document.title).catch(console.warn);
}

function warn() {
  const text = "No se pudo leer o guardar la biblioteca o la configuración. Comprueba los permisos de la carpeta.";
  error.textContent = text;
  if (main.hidden) document.querySelector("#session p")!.textContent = text;
}

function songButton(song: Recent) {
  const item = document.createElement("button");
  const { title, author } = describe(song.archivo);
  item.title = song.archivo.slice(5);
  item.innerHTML = '<span class="arrow" aria-hidden="true">▶</span><span><strong></strong><small></small></span><span class="artist"></span><span class="rate"></span>';
  item.querySelector("strong")!.textContent = title;
  item.querySelector(".artist")!.textContent = author;
  item.querySelector("small")!.textContent = song.pista
    ? ["Pista " + song.pista, song.nombrePista].filter(Boolean).join(" · ")
    : "Sin practicar";
  item.querySelector(".rate")!.textContent = song.velocidad ? song.velocidad + " %" : "";
  item.onclick = () => openSong(song);
  return item;
}

async function render(focus?: string) {
  try {
    const songs = await library.catalog();
    const rows = songs.map(songButton);
    list.replaceChildren(...rows);
    if (!rows.length) list.textContent = "Abre un MIDI para empezar tu biblioteca.";
    if (focus) (rows[songs.findIndex(s => s.archivo === focus)] ?? button).focus();
  } catch {
    warn();
    list.replaceChildren(...library.songs.map(songButton));
  }
}

setupUpdates(() => library.flush(), () => !busy && !main.hidden);
library.init(loadSongs).then(() => render()).finally(() => {
  busy = false;
  button.disabled = false;
});

window.addEventListener("focus", () => {
  if (!busy && !main.hidden) void render();
});

button.onclick = () => picker.click();
picker.onchange = () => {
  const file = picker.files?.[0];
  picker.value = "";
  if (file) void openSong(file);
};

async function openSong(source: File | Recent) {
  if (busy) return;
  busy = true;
  button.disabled = true;
  list.inert = true;
  error.textContent = "";
  try {
    const name = source instanceof File ? source.name : source.archivo.slice(5);
    const data = source instanceof File ? await source.arrayBuffer() : (await files.read(source.archivo))?.slice().buffer;
    if (!data) throw Error("Falta el MIDI");
    const practice = new Practice();
    await practice.open({ name, arrayBuffer: async () => data });
    if (!practice.tracks.some(track => !track.reason)) {
      error.textContent = name + " no tiene pistas compatibles. Elige otro tema.";
      return;
    }
    let active: Recent | undefined;
    try {
      const path = source instanceof File ? await importMidi(files, name, new Uint8Array(data)) : source.archivo;
      active = library.touch(path);
    } catch {
      warn();
    }
    practice.select(firstPlayable(practice.tracks, active?.pista));
    function saveSelection() {
      if (!active || practice.selected === null) return;
      active.pista = practice.selected + 1;
      active.nombrePista = practice.tracks[practice.selected].name;
      active.velocidad ??= library.config.velocidad;
      void library.saveHistory();
    }
    saveSelection();
    startSession(practice, library.config, active?.velocidad, change => {
      if (change) {
        Object.assign(library.config, change);
        void library.saveConfig();
        if (!change.velocidad) return;
        if (active) active.velocidad = change.velocidad;
      }
      saveSelection();
    }, () => {
      showTitle();
      void render(active?.archivo);
      if (!active) button.focus();
    });
    showTitle(active?.archivo ?? "midi/" + name);
    document.querySelector("#session p")!.textContent = error.textContent;
  } catch {
    error.textContent = "No se pudo leer el MIDI. Prueba con otro archivo .mid.";
    await render();
  } finally {
    button.disabled = false;
    list.inert = false;
    busy = false;
  }
}
