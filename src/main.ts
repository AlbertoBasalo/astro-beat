import { editTracks } from "./editor";
import { loadSongs } from "./recents";
import { files } from "./files";
import { describe, firstPlayable, importMidi, Library, windowTitle, type Recent } from "./library";
import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { startSession } from "./session";
import { manualTrack, Practice } from "./midi";
import "./style.css";
import { setupUpdates } from "./updates";
import { downloadSong, entryFor, loadCatalog, reviewLabel, searchSongs, type Entry } from "./search";

const main = document.querySelector("main")!;
const button = document.querySelector<HTMLButtonElement>("#open")!;
const picker = main.querySelector<HTMLInputElement>('input[type="file"]')!;
const error = main.querySelector('[role="alert"]')!;
const list = document.querySelector<HTMLElement>("#songs")!;
const search = document.querySelector<HTMLInputElement>("#search")!;
const repertoire = document.querySelector<HTMLElement>("#repertoire")!;
const results = document.querySelector<HTMLElement>("#results")!;
let catalog: Recent[] = [];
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
  const entry = entryFor(song.archivo);
  const { title, author } = describe(song.archivo);
  item.title = song.archivo.slice(5);
  item.innerHTML = '<span class="arrow" aria-hidden="true">▶</span><span><strong></strong><small></small></span><span class="artist"></span><span class="rate"></span>';
  item.querySelector("strong")!.textContent = entry?.titulo ?? title;
  item.querySelector(".artist")!.textContent = entry?.artista ?? author;
  item.querySelector("small")!.textContent = song.pista
    ? ["Pista " + song.pista, song.nombrePista].filter(Boolean).join(" · ")
    : reviewLabel(entry) || "Sin practicar";
  item.querySelector(".rate")!.textContent = song.velocidad ? song.velocidad + " %" : "Abrir";
  item.onclick = () => openSong(song);
  const row = document.createElement("div");
  const editor = document.createElement("button");
  editor.className = "edit";
  editor.textContent = "Pistas";
  editor.setAttribute("aria-label", "Editar pistas de " + (entry?.titulo ?? title));
  editor.onclick = () => openSong(song, true);
  row.append(item, editor);
  return row;
}

function resultRow(entry: Entry) {
  const row = document.createElement("div");
  const source = document.createElement("a");
  source.href = entry.paginaFuente;
  source.target = "_blank";
  source.rel = "noopener noreferrer";
  source.textContent = new URL(entry.paginaFuente).hostname === "bitmidi.com" ? "BitMidi ↗" : "MIDI-Karaoke ↗";
  const label = document.createElement("span");
  label.textContent = entry.titulo + " · " + entry.artista;
  label.append(document.createElement("br"), source);
  const status = reviewLabel(entry);
  if (status) label.append(" · " + status);
  const action = entry.status === "incompatible" ? "Descargar" : "Descargar y abrir";
  const download = document.createElement("button");
  download.textContent = action;
  download.onclick = async () => {
    download.textContent = "Descargando…";
    await openSong(entry);
    download.textContent = action;
  };
  row.append(label, download);
  return row;
}

function display(focus?: string) {
  const { local, remote } = searchSongs(catalog, search.value);
  const rows = local.map(songButton);
  list.replaceChildren(...rows);
  if (!rows.length && !remote.length) list.textContent = "Sin resultados en la biblioteca ni en el repertorio.";
  results.replaceChildren(...remote.map(resultRow));
  repertoire.hidden = !remote.length;
  if (focus) (rows[local.findIndex(s => s.archivo === focus)]?.querySelector("button") ?? search).focus();
}

search.oninput = () => {
  error.textContent = "";
  display();
};

async function render(focus?: string) {
  try {
    catalog = await library.catalog();
  } catch {
    warn();
    catalog = library.songs;
  }
  display(focus);
}

setupUpdates(() => library.flush(), () => !busy && !main.hidden && !document.querySelector("#editor[open]"));
library.init(loadSongs).then(async () => {
  if (isTauri() && !await loadCatalog()) {
    error.textContent = "No se pudo leer repertorio.json. Se usa el repertorio incluido.";
  }
  await render();
}).finally(() => {
  busy = false;
  button.disabled = search.disabled = false;
});

window.addEventListener("focus", () => {
  if (!busy && !main.hidden && !document.querySelector("#editor[open]")) void render();
});

button.onclick = () => picker.click();
picker.onchange = () => {
  const file = picker.files?.[0];
  picker.value = "";
  if (file) void openSong(file);
};

async function openSong(source: File | Recent | Entry, edit = false, picked?: number) {
  if (busy) return;
  busy = true;
  button.disabled = search.disabled = true;
  list.inert = repertoire.inert = true;
  error.textContent = "";
  try {
    if ("url" in source) {
      try { source = await downloadSong(source); }
      catch (cause) {
        console.error(cause);
        error.textContent = "No se pudo descargar el tema. Comprueba la conexión o prueba otro tema.";
        return;
      }
    }
    const name = source instanceof File ? source.name : source.archivo.slice(5);
    const data = source instanceof File ? await source.arrayBuffer() : (await files.read(source.archivo))?.slice().buffer;
    if (!data) throw Error("Falta el MIDI");
    const practice = new Practice();
    await practice.open({ name, arrayBuffer: async () => data });
    const editor = (song: Recent) => {
      editTracks(song, practice.tracks, data, library, index => {
        if (index !== undefined) void openSong(song, false, index);
        else void render(song.archivo);
      });
    };
    if (edit && "ultimoUso" in source) return editor(source);
    if (!practice.tracks.some(track => !track.reason) &&
        (source instanceof File || !practice.tracks.some(track => manualTrack(track.reason)))) {
      if (source instanceof File) {
        try {
          await importMidi(files, name, new Uint8Array(data));
          await render();
        } catch {
          warn();
          return;
        }
      }
      error.textContent = name + (practice.tracks.some(track => manualTrack(track.reason))
        ? " está en tu biblioteca. Abre Pistas para elegir qué practicar."
        : " no contiene pistas con notas válidas.");
      return;
    }
    let active: Recent | undefined;
    try {
      const path = source instanceof File ? await importMidi(files, name, new Uint8Array(data)) : source.archivo;
      active = library.touch(path);
    } catch {
      warn();
    }
    const selected = firstPlayable(practice.tracks, picked === undefined ? active?.pista : picked + 1, active?.mezcla);
    if (selected < 0) {
      if (active) return editor(active);
      warn();
      return;
    }
    practice.select(selected);
    function saveSelection() {
      if (!active || practice.selected === null) return;
      active.pista = practice.selected + 1;
      active.nombrePista = practice.tracks[practice.selected].name;
      active.velocidad ??= library.config.velocidad;
      void library.saveHistory();
    }
    saveSelection();
    const config = picked === undefined ? library.config : { ...library.config, escucha: "todas" as const };
    startSession(practice, config, active?.velocidad, change => {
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
    }, active?.mezcla);
    showTitle(active?.archivo ?? "midi/" + name);
    document.querySelector("#session p")!.textContent = error.textContent;
  } catch {
    error.textContent = "No se pudo leer el MIDI. Prueba con otro archivo .mid.";
    await render();
  } finally {
    if (error.textContent && !main.hidden) error.scrollIntoView({ block: "nearest" });
    button.disabled = search.disabled = false;
    list.inert = repertoire.inert = false;
    busy = false;
  }
}
