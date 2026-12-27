import { StorageError } from "./storage-error";
import { Practice, readMidi, manualTrack, type Track } from "./midi";
import { firstPlayable, importMidi, type Recent, type Library } from "./library";
import type { Files } from "./files";
import type { Entry } from "./search";
import { hash, recent, type Selection, type Repertoire } from "./repertoire";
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
  source: File | Recent | Entry,
  edit = false,
  selection?: Selection,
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
  const name = source instanceof File ? source.name : source.archivo.slice(5);
  let buffer = prepared?.buffer;
  if (!buffer && selection && rep) {
    try {
      buffer = (await rep.read(selection)).slice().buffer;
    } catch (e) {
      return {
        kind: "problem",
        message: name + " · No disponible. " + String(e),
        locate: e instanceof StorageError && e.code === "pending" ? undefined : selection,
        name,
      } as const;
    }
  }
  buffer ??=
    source instanceof File ? await source.arrayBuffer() : (await files.read(source.archivo))?.slice().buffer;
  if (!buffer) throw Error("Falta el MIDI");
  const practice = new Practice();
  practice.file = name;
  practice.tracks = prepared?.tracks ?? readMidi(buffer);
  const data = new Uint8Array(buffer);
  let imported: Selection | undefined;
  if (rep && source instanceof File) {
    const match =
      !entry &&
      rep.records.find((r) =>
        r.theme.arreglos.some((a) => (a.original ?? a.nombre + ".mid").toLowerCase() === name.toLowerCase()),
      );
    const decision = match && !(await rep.duplicate(await hash(data))) ? choose(match.theme.titulo) : "theme";
    if (decision === "cancel") return { kind: "cancel" } as const;
    const result = await rep.add(name, data, {
      entry,
      parent: match && decision === "arrangement" ? match : undefined,
    });
    if (result.existing) return { kind: "existing", imported: result } as const;
    imported = selection = result;
    source = recent(result.item);
    if (firstPlayable(practice.tracks) < 0)
      return {
        kind: "problem",
        imported,
        message: "Guardado sin pistas compatibles. Abre Editar para revisar las pistas.",
      } as const;
  }
  const base = { name, selection, imported, practice, buffer };
  if (edit && !(source instanceof File)) return { ...base, kind: "edit", active: source } as const;
  const manual = practice.tracks.some((t) => manualTrack(t.reason));
  const incompatible = !practice.tracks.some((t) => !t.reason) && (source instanceof File || !manual);
  let active: Recent | undefined,
    warning = false;
  try {
    const path = source instanceof File ? await importMidi(files, name, data) : source.archivo;
    if (!incompatible) {
      active = selection && !(source instanceof File) ? source : library.touch(path);
      if (selection) active.ultimoUso = new Date().toISOString();
    }
  } catch {
    warning = true;
  }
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
    if (active) return { ...base, kind: "edit", active } as const;
    return { kind: "problem", warning: true, message: "" } as const;
  }
  practice.select(selected);
  return { ...base, kind: "practice", active, warning } as const;
}
