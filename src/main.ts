import { loadSongs } from "./recents";
import { files } from "./files";
import { importMidi, Library, type Recent } from "./library";
import { startSession } from "./session";
import "./style.css";
import { Practice } from "./midi";

const practice = new Practice();
const launch = document.querySelector<HTMLButtonElement>("#practice")!;
launch.onclick = () => startSession(practice, library.config, active?.velocidad, (change) => {
  if (change) {
    Object.assign(library.config, change);
    void library.saveConfig();
    if (!change.velocidad) return;
    if (active) active.velocidad = change.velocidad;
  }
  saveSelection();
}, () => {
  renderTracks();
  launch.focus();
});
const button = document.querySelector("button")!;
const picker = document.querySelector("input")!;
const error = document.querySelector('[role="alert"]')!;
const list = document.querySelector('[role="radiogroup"]')!;
const message = document.querySelector('[role="status"]')!;

const recent = document.querySelector<HTMLElement>("#recent")!;
let active: Recent | undefined;
function warn() {
  const text = "No se pudo leer o guardar el historial o la configuración. Comprueba los archivos y los permisos de la carpeta.";
  error.textContent = text;
  if (document.querySelector("main")!.hidden) document.querySelector("#session p")!.textContent = text;
}
const library = new Library(files, warn);

function saveSelection() {
  if (!active || practice.selected === null) return;
  active.pista = practice.selected + 1;
  active.velocidad ??= library.config.velocidad;
  void library.saveHistory();
}

function renderSongs(active?: Recent) {
  recent.replaceChildren();
  const songs = library.songs;
  if (!songs.length) recent.textContent = "Aquí aparecerán los últimos temas que abras.";
  for (const song of songs) {
    const item = document.createElement("button");
    item.textContent = (song === active ? "✓ " : "") + song.archivo.slice(5);
    item.setAttribute("aria-pressed", String(song === active));
    item.onclick = () => openSong(song);
    recent.append(item);
  }
  if (active) recent.scrollLeft = 0;
}

library.init(loadSongs).finally(() => {
  renderSongs();
  button.disabled = false;
});

button.onclick = () => picker.click();
picker.onchange = () => {
  const file = picker.files?.[0];
  picker.value = "";
  if (file) void openSong(file);
};

async function openSong(source: File | Recent) {
  button.disabled = true;
  recent.inert = true;
  error.textContent = "";
  try {
    const name = source instanceof File ? source.name : source.archivo.slice(5);
    const data = source instanceof File ? await source.arrayBuffer() : (await files.read(source.archivo))?.slice().buffer;
    if (!data) throw Error("Falta el MIDI");
    await practice.open({ name, arrayBuffer: async () => data });
    active = undefined;
    try {
      const path = source instanceof File ? await importMidi(files, name, new Uint8Array(data)) : source.archivo;
      active = library.touch(path);
      if (active.pista) practice.select(active.pista - 1);
      await library.saveHistory();
    } catch {
      warn();
    }
    renderTracks();
    renderSongs(active);
  } catch {
    error.textContent = "No se pudo leer el MIDI. Prueba con otro archivo .mid.";
  } finally {
    button.disabled = false;
    recent.inert = false;
    if (!document.querySelector("main")!.hidden)
      (source instanceof File ? button : recent.querySelector("button"))?.focus();
  }
}

function renderTracks() {
  document.querySelector("#tracks")!.textContent = "Pistas · " + practice.file;
  message.textContent = practice.tracks.some(track => !track.reason)
    ? "Elige una pista para practicar."
    : "No hay pistas compatibles. Abre otro archivo .mid.";
  launch.hidden = true;
  list.replaceChildren();
  practice.tracks.forEach(({ name, notes, reason }, index) => {
    if (reason) return;
    const row = document.createElement("label");
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "track";
    radio.checked = practice.selected === index;

    const title = document.createElement("span");
    title.textContent = ["Pista " + (index + 1), name].filter(Boolean).join(" · ");
    const detail = document.createElement("small");
    detail.textContent = notes.length + (notes.length === 1 ? " nota" : " notas");
    function showSelection() {
      launch.hidden = false;
      message.textContent = "Pista seleccionada · " + title.textContent;
    }
    if (radio.checked) showSelection();
    radio.onchange = () => {
      practice.select(index);
      saveSelection();
      showSelection();
    };
    row.append(radio, title, detail);
    list.append(row);
  });
}
