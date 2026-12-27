import { Collection } from "./app/collection";
import { type Selection } from "./features/repertoire/repertoire";
import { editTracks } from "./features/editor/editor";
import { loadSongs } from "./features/library/recents";
import { files } from "./shared/storage/files";
import { describe, titleForName } from "./shared/songs/names";
import { Library } from "./features/library/library";
import { type Recent } from "./shared/songs/settings";
import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { startSession } from "./features/practice/session";
import { openMidi, type Prepared } from "./app/opening";
import "./app/brand";
import { setupUpdates } from "./features/updates/updates";
import { downloadSong, searchSongs } from "./features/library/search";
import { entryFor, loadCatalog, reviewLabel, type Entry } from "./shared/songs/catalog";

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
const collection = new Collection(library, (s, edit, prepared) => openSong(s, edit, prepared), resultRow);
let locating: Selection | undefined;

function showTitle(name?: string) {
  document.title = name ? titleForName(name) : "Astro-beat";
  if (isTauri()) void getCurrentWindow().setTitle(document.title).catch(console.warn);
}

function warn() {
  const text =
    "No se pudo leer o guardar la biblioteca o la configuración. Comprueba los permisos de la carpeta.";
  error.textContent = text;
  const target = document.querySelector("#session:not([hidden]) p, #editor:not([hidden]) [role=status]");
  if (target) target.textContent = text;
}

function songButton(song: Recent) {
  const item = document.createElement("button");
  const entry = entryFor(song.archivo);
  const { title, author } = describe(song.archivo);
  item.title = song.archivo.slice(5);
  item.innerHTML =
    '<span class="arrow" aria-hidden="true">▶</span><span><strong></strong><small></small></span><span class="artist"></span><span class="rate"></span>';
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
  source.textContent =
    new URL(entry.paginaFuente).hostname === "bitmidi.com" ? "BitMidi ↗" : "MIDI-Karaoke ↗";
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
  if (collection.path) return collection.display(focus);
  const { local, remote } = searchSongs(catalog, search.value);
  const rows = local.map(songButton);
  list.replaceChildren(...rows);
  if (!rows.length && !remote.length)
    list.textContent = "Sin resultados en la biblioteca ni en el repertorio.";
  results.replaceChildren(...remote.map(resultRow));
  repertoire.hidden = !remote.length;
  if (focus) (rows[local.findIndex((s) => s.archivo === focus)]?.querySelector("button") ?? search).focus();
}

search.oninput = () => {
  error.textContent = "";
  display();
};

async function render(focus?: string) {
  try {
    if (collection.path) return await collection.refresh(focus);
    catalog = await library.catalog();
  } catch {
    warn();
    catalog = library.songs;
  }
  display(focus);
}

setupUpdates(
  () => library.flush(),
  () => !busy && !main.hidden,
);
library
  .init(loadSongs)
  .then(async () => {
    if (isTauri() && !(await loadCatalog())) {
      error.textContent = "No se pudo leer el catálogo. Se usa el repertorio incluido.";
    }
    if (isTauri()) await collection.init();
    await render();
  })
  .finally(() => {
    busy = false;
    button.disabled = search.disabled = false;
  });

window.addEventListener("focus", () => {
  if (!busy && !main.hidden && !collection.path) void render();
});

button.onclick = () => {
  locating = undefined;
  picker.click();
};
picker.onchange = () => {
  const file = picker.files?.[0];
  picker.value = "";
  if (file && locating && collection.store) {
    const target = locating;
    locating = undefined;
    void file
      .arrayBuffer()
      .then((data) => collection.store!.locate(target, new Uint8Array(data)))
      .then(() => render(target.record.dir))
      .catch((e) => {
        error.textContent = String(e);
      });
  } else if (file) void openSong(file);
};

async function openSong(source: File | Recent | Entry | Selection, edit = false, prepared?: Prepared) {
  if (busy) return;
  busy = true;
  button.disabled = search.disabled = true;
  document.querySelector<HTMLElement>("#folders")!.inert = true;
  list.inert = repertoire.inert = true;
  error.textContent = "";
  try {
    const rep = collection.store;
    if (collection.path && !rep) {
      error.textContent = "Reintenta o elige otra carpeta.";
      return;
    }
    const result = await openMidi(
      {
        library,
        files,
        rep,
        download: downloadSong,
        choose: (title) =>
          confirm("¿Añadir otro arreglo de " + title + "? Cancelar crea un tema independiente.")
            ? "arrangement"
            : "theme",
      },
      source,
      edit,
      prepared,
    );
    if (result.kind === "cancel") return;
    if (result.imported) collection.imported(result.imported);
    if (result.kind === "existing") return;
    if (result.kind === "problem") {
      if (result.warning) warn();
      else error.textContent = result.message;
      if (result.locate && confirm("¿Localizar " + result.name + "? Cancelar permite reintentar.")) {
        locating = result.locate;
        picker.click();
      }
      if (result.refresh) await render();
      return;
    }
    const { store, song, name, buffer, practice } = result;
    if (result.warning) warn();
    const save = () =>
      song
        ? store.save(song, new Uint8Array(buffer), () =>
            confirm(
              "Cambio externo. ¿Guardar la edición en una copia independiente? Cancelar recarga al volver.",
            ),
          )
        : Promise.resolve(false);
    if (result.kind === "edit") {
      const { personal, title, settings } = result.song;
      editTracks(
        {
          title,
          settings,
          personal: personal && {
            name: personal.target.item.nombre,
            own: personal.target.item !== personal.target.arr,
            async saveVersion(name, bytes, practice, replace) {
              await personal.rep.version(personal.target, name, bytes, practice, replace);
            },
            async saveCopy(name, bytes, practice) {
              await personal.rep.add(name + ".mid", bytes, { independent: true, legacy: practice });
            },
          },
        },
        practice.tracks,
        buffer,
        (bytes) => store.export(result.song, bytes),
        () => {
          showTitle();
          void render(result.song.focus);
        },
        save,
      );
      showTitle(result.song.name);
      return;
    }
    const active = result.active;
    function saveSelection() {
      if (!active || practice.selected === null) return;
      active.pista = practice.selected + 1;
      active.nombrePista = practice.tracks[practice.selected].name;
      active.velocidad ??= library.config.velocidad;
      void save();
    }
    saveSelection();
    startSession(
      practice,
      library.config,
      active?.velocidad,
      (change) => {
        if (change) {
          Object.assign(library.config, change);
          void library.saveConfig();
          if (!change.velocidad) return;
          if (active) active.velocidad = change.velocidad;
        }
        saveSelection();
      },
      () => {
        showTitle();
        void render(song?.focus);
        if (!active) button.focus();
      },
      active?.mezcla,
    );
    showTitle(song?.name ?? name);
    document.querySelector("#session p")!.textContent = error.textContent;
  } catch (e) {
    error.textContent = "No se pudo abrir o guardar el MIDI. " + String(e);
    await render();
  } finally {
    if (error.textContent && !main.hidden) error.scrollIntoView({ block: "nearest" });
    button.disabled = search.disabled = false;
    document.querySelector<HTMLElement>("#folders")!.inert = false;
    list.inert = repertoire.inert = false;
    busy = false;
  }
}
