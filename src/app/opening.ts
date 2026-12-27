import { songs, reference, type Song } from "./songs";
import { StorageError } from "../shared/storage/storage-error";
import { Practice, readMidi, manualTrack, type Track } from "../shared/midi/midi";
import { firstPlayable } from "../shared/songs/tracks";
import { type Recent } from "../shared/songs/settings";
import { type Library } from "../features/library/library";
import type { Files } from "../shared/storage/files";
import type { Entry } from "../shared/songs/catalog";
import { type Selection, type Repertoire } from "../features/repertoire/repertoire";
export type Prepared = { buffer: ArrayBuffer; tracks: Track[] };
export async function candidate(rep: Pick<Repertoire, "read">, choices: Selection[], parse = readMidi) {
  for (const selection of choices) {
    const { item } = selection;
    try {
      const buffer = (await rep.read(selection)).slice().buffer;
      const tracks = parse(buffer);
      if (firstPlayable(tracks, item.practica?.pista, item.practica?.mezcla) >= 0)
        return { selection, buffer, tracks };
    } catch {
      if (item.practica?.ultimoUso)
        return { message: item.nombre + " no está disponible. Elige otra opción en la ficha." };
    }
  }
  return { message: "Elige Editar para revisar las pistas." };
}
type Operations = {
  library: Library;
  files: Files;
  rep?: Repertoire;
  download: (entry: Entry) => Promise<File>;
  choose: (title: string) => "arrangement" | "theme" | "cancel";
};
export async function openMidi(
  { library, files, rep, download, choose }: Operations,
  source: File | Recent | Entry | Selection,
  edit = false,
  prepared?: Prepared,
) {
  const entry = "url" in source ? source : undefined;
  if ("url" in source) {
    try {
      source = await download(source);
    } catch {
      return {
        kind: "problem",
        message: "No se pudo descargar el tema. Comprueba la conexión o prueba otro tema.",
      } as const;
    }
  }
  const store = songs(library, files, rep);
  let song: Song | undefined = source instanceof File ? undefined : store.resolve(reference(source));
  const name = source instanceof File ? source.name : song!.name;
  let buffer = prepared?.buffer;
  try {
    buffer ??=
      source instanceof File ? await source.arrayBuffer() : (await store.load(song!))?.slice().buffer;
  } catch (e) {
    if (!song?.personal) throw e;
    return {
      kind: "problem",
      message: name + " · No disponible. " + String(e),
      locate: e instanceof StorageError && e.code === "pending" ? undefined : song.personal.target,
      name,
    } as const;
  }
  if (!buffer) throw Error("Falta el MIDI");
  const practice = new Practice();
  practice.file = name;
  practice.tracks = prepared?.tracks ?? readMidi(buffer);
  let imported: Selection | undefined,
    warning = false;
  if (source instanceof File) {
    try {
      const result = await store.import(name, new Uint8Array(buffer), choose, entry);
      if (result.kind === "cancel") return result;
      song = result.song;
      imported = song.personal?.target;
      if (result.kind === "existing") return { kind: "existing", imported } as const;
      if (imported && firstPlayable(practice.tracks) < 0)
        return {
          kind: "problem",
          imported,
          message: "Guardado sin pistas compatibles. Abre Editar para revisar las pistas.",
        } as const;
    } catch (e) {
      if (rep) throw e;
      warning = true;
    }
  }
  const base = { name, store, song, imported, practice, buffer };
  if (edit && song) return { ...base, kind: "edit", song } as const;
  const manual = practice.tracks.some((t) => manualTrack(t.reason));
  const incompatible = !practice.tracks.some((t) => !t.reason) && (source instanceof File || !manual);
  if (!incompatible && song) store.touch(song);
  const active = song?.settings;
  if (incompatible)
    return {
      kind: "problem",
      warning,
      refresh: source instanceof File,
      message:
        name +
        (manual
          ? " está en tu biblioteca. Abre Pistas para elegir qué practicar."
          : " no contiene pistas con notas válidas."),
    } as const;
  const selected = firstPlayable(practice.tracks, active?.pista, active?.mezcla);
  if (selected < 0) {
    if (song) return { ...base, kind: "edit", song } as const;
    return { kind: "problem", warning: true, message: "" } as const;
  }
  practice.select(selected);
  return { ...base, kind: "practice", active, warning } as const;
}
