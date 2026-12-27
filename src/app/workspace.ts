import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { titleForName } from "../shared/songs/names";
import { editTracks } from "../features/editor/editor";
import { startSession } from "../features/practice/session";
import type { Library } from "../features/library/library";
import type { openMidi } from "./opening";

type Opened = Extract<Awaited<ReturnType<typeof openMidi>>, { kind: "edit" | "practice" }>;
function showTitle(name?: string) {
  document.title = name ? titleForName(name) : "Astro-beat";
  if (isTauri()) void getCurrentWindow().setTitle(document.title).catch(console.warn);
}

export function enterWorkspace(
  result: Opened,
  library: Library,
  finish: (focus?: string) => void,
  message: string | null,
) {
  const { store, song, name, buffer, practice } = result;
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
        finish(result.song.focus);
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
      finish(song?.focus);
    },
    active?.mezcla,
  );
  showTitle(song?.name ?? name);
  document.querySelector("#session p")!.textContent = message;
}
