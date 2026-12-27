import { describe } from "../shared/songs/names";
import { importMidi, type Library } from "../features/library/library";
import { type Recent, type Settings } from "../shared/songs/settings";
import type { Files } from "../shared/storage/files";
import { entries, hash, recent, type Selection, type Repertoire } from "../features/repertoire/repertoire";
import { entryFor, type Entry } from "../shared/songs/catalog";
import { StorageError } from "../shared/storage/storage-error";

export type Reference =
  | { kind: "legacy"; path: string }
  | { kind: "repertoire"; theme: string; arrangement: string; version?: string };
type LegacyRef = Extract<Reference, { kind: "legacy" }>;
export type Song = {
  name: string;
  title: string;
  focus: string;
} & (
  | { ref: LegacyRef; settings: Recent; personal?: never }
  | {
      ref: Extract<Reference, { kind: "repertoire" }>;
      settings: Settings;
      personal: { rep: Repertoire; target: Selection };
    }
);
export function reference(source: Selection): Extract<Reference, { kind: "repertoire" }>;
export function reference(source: Recent | Selection): Reference;
export function reference(source: Recent | Selection): Reference {
  if ("archivo" in source) return { kind: "legacy", path: source.archivo };
  const { record, arr, item } = source;
  return {
    kind: "repertoire",
    theme: record.theme.id,
    arrangement: arr.id,
    version: item === arr ? undefined : item.id,
  };
}
type ImportResult = { kind: "added" | "existing"; song: Song } | { kind: "cancel" };
export type Choose = (title: string) => "theme" | "arrangement" | "cancel";
export interface Songs {
  resolve(ref: Reference): Song;
  load(song: Song): Promise<Uint8Array | undefined>;
  import(name: string, bytes: Uint8Array, choose: Choose, entry?: Entry): Promise<ImportResult>;
  touch(song: Song): void;
  save(song: Song, bytes: Uint8Array, copy: () => boolean): Promise<boolean>;
  export(song: Song, bytes: Uint8Array): Promise<boolean | string>;
  flush(): Promise<void>;
}
export function songs(library: Library, files: Files, rep?: Repertoire): Songs {
  const flush = () => library.flush();
  if (!rep) {
    function legacy(path: string): Song {
      return {
        ref: { kind: "legacy", path },
        name: path.slice(5),
        title: entryFor(path)?.titulo ?? describe(path).title,
        focus: path,
        settings: library.songs.find((s) => s.archivo === path) ?? { archivo: path, ultimoUso: "" },
      };
    }
    return {
      flush,
      resolve(ref) {
        if (ref.kind !== "legacy") throw Error("Falta el repertorio");
        return legacy(ref.path);
      },
      load: (s) => {
        if (s.personal) throw Error("Falta la ruta");
        return files.read(s.ref.path);
      },
      async import(name, bytes) {
        return { kind: "added", song: legacy(await importMidi(files, name, bytes)) };
      },
      touch(s) {
        if (s.personal) throw Error("Falta la ruta");
        s.settings = library.touch(s.ref.path);
      },
      async save(s) {
        if (s.personal) throw Error("Falta la ruta");
        const item = s.settings;
        const fresh = !library.songs.includes(item);
        if (fresh) library.songs.push(item);
        const ok = await library.saveHistory();
        if (fresh && !ok) library.songs = library.songs.filter((x) => x !== item);
        return ok;
      },
      async export(song, bytes) {
        const base = song.name.slice(0, -4),
          split = base.lastIndexOf(".");
        const name = split > 0 ? base.slice(0, split) + "-mezcla" + base.slice(split) : base + "-mezcla";
        return (await importMidi(files, name + ".mid", bytes)).slice(5);
      },
    };
  }
  const conflicts = new WeakSet<Song>();
  function personal(target: Selection): Song {
    return {
      ref: reference(target),
      name: target.item.nombre + ".mid",
      title: target.item.nombre,
      focus: target.record.dir,
      settings: recent(target.item),
      personal: { rep: rep!, target },
    };
  }
  return {
    flush,
    resolve(ref) {
      if (ref.kind !== "repertoire") throw Error("Falta la referencia al tema");
      const record = rep.records.find((r) => r.theme.id === ref.theme);
      const pair =
        record &&
        entries(record.theme).find(
          (x) => x.arr.id === ref.arrangement && x.item.id === (ref.version ?? ref.arrangement),
        );
      if (!record || !pair) throw Error("Tema no disponible");
      return personal({ record, ...pair });
    },
    load: (s) => rep.read(s.personal!.target),
    async import(name, data, choose, entry) {
      const match =
        !entry &&
        rep.records.find((r) =>
          r.theme.arreglos.some(
            (a) => (a.original ?? a.nombre + ".mid").toLowerCase() === name.toLowerCase(),
          ),
        );
      const decision =
        match && !(await rep.duplicate(await hash(data))) ? choose(match.theme.titulo) : "theme";
      if (decision === "cancel") return { kind: "cancel" };
      const result = await rep.add(name, data, {
        entry,
        parent: match && decision === "arrangement" ? match : undefined,
      });
      return { kind: result.existing ? "existing" : "added", song: personal(result) };
    },
    touch(s) {
      s.settings.ultimoUso = new Date().toISOString();
    },
    save(s, bytes, copy) {
      const snapshot = structuredClone(s.settings);
      return library.saveHistory(async () => {
        if (conflicts.has(s)) throw Error("Recarga el tema.");
        try {
          await rep.practice(s.personal!.target, snapshot);
        } catch (e) {
          if (!(e instanceof StorageError && e.code === "conflict")) throw e;
          conflicts.add(s);
          if (copy()) await rep.add(s.name, bytes, { legacy: snapshot, independent: true });
          throw e;
        }
      });
    },
    export: (_, bytes) => rep.io.export(bytes),
  };
}
