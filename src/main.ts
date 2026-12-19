import { decode, encode, loadSongs, remember, saveSongs, type Song } from "./recents";
import { startSession } from "./session";
import "./style.css";
import { Practice } from "./midi";

const practice = new Practice();
const launch = document.querySelector<HTMLButtonElement>("#practice")!;
launch.onclick = () => startSession(practice, () => {
  renderTracks();
  launch.focus();
});
const button = document.querySelector("button")!;
const picker = document.querySelector("input")!;
const error = document.querySelector('[role="alert"]')!;
const list = document.querySelector('[role="radiogroup"]')!;
const message = document.querySelector('[role="status"]')!;

const recent = document.querySelector<HTMLElement>("#recent")!;
let songs: Song[] = [];

function renderSongs(active?: Song) {
  recent.replaceChildren();
  if (!songs.length) recent.textContent = "Aquí aparecerán los últimos temas que abras.";
  for (const song of songs) {
    const item = document.createElement("button");
    item.textContent = (song === active ? "✓ " : "") + song.name;
    item.setAttribute("aria-pressed", String(song === active));
    item.onclick = () => openSong(song);
    recent.append(item);
  }
  if (active) recent.scrollLeft = 0;
}

loadSongs().then(items => {
  songs = items;
}).catch(() => {
  error.textContent = "No se pudo recuperar el historial. Puedes abrir un MIDI.";
}).finally(() => {
  renderSongs();
  button.disabled = false;
});

button.onclick = () => picker.click();
picker.onchange = () => {
  const file = picker.files?.[0];
  picker.value = "";
  if (file) void openSong(file);
};

async function openSong(source: File | Song) {
  button.disabled = true;
  recent.inert = true;
  error.textContent = "";
  try {
    const data = source instanceof File ? await source.arrayBuffer() : decode(source);
    await practice.open({ name: source.name, arrayBuffer: async () => data });
    renderTracks();
    try {
      const song = source instanceof File ? encode(source.name, data) : source;
      songs = remember(songs, song);
      renderSongs(song);
      await saveSongs(songs);
    } catch {
      error.textContent = "No se pudo guardar el historial. Puedes seguir practicando.";
    }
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
      showSelection();
    };
    row.append(radio, title, detail);
    list.append(row);
  });
}
