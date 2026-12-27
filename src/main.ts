import { libraryRows } from "./features/library/rows";
import { enterWorkspace } from "./app/workspace";
import { Collection } from "./app/collection";
import { type Selection } from "./features/repertoire/repertoire";
import { loadSongs } from "./features/library/recents";
import { files } from "./shared/storage/files";
import { Library } from "./features/library/library";
import { type Recent } from "./shared/songs/settings";
import { isTauri } from "@tauri-apps/api/core";
import { openMidi, type Prepared } from "./app/opening";
import "./app/brand";
import { setupUpdates } from "./features/updates/updates";
import { downloadSong, searchSongs } from "./features/library/search";
import { loadCatalog, type Entry } from "./shared/songs/catalog";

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
const { songButton, resultRow } = libraryRows(openSong);
const collection = new Collection(library, (s, edit, prepared) => openSong(s, edit, prepared), resultRow);
let locating: Selection | undefined;

function warn() {
  const text =
    "No se pudo leer o guardar la biblioteca o la configuración. Comprueba los permisos de la carpeta.";
  error.textContent = text;
  const target = document.querySelector("#session:not([hidden]) p, #editor:not([hidden]) [role=status]");
  if (target) target.textContent = text;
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
    if (result.warning) warn();
    enterWorkspace(
      result,
      library,
      (focus) => {
        void render(focus);
        if (result.kind === "practice" && !result.active) button.focus();
      },
      error.textContent,
    );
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
