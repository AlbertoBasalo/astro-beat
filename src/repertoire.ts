import { storageError, conflict } from "./storage-error";
import { invoke } from "@tauri-apps/api/core";
import { describe, parseHistory, validMidiName, type Recent } from "./library";
import { readMidi } from "./midi";
import { entryFor, type Entry } from "./search";

type PracticeData = Partial<Omit<Recent, "archivo">>;
export type Item = { id: string; nombre: string; archivo: string; practica?: PracticeData; sha256?: string };
export type Arrangement = Item & {
  origen: "incluido" | "catalogo" | "importado" | "desconocido";
  catalogoId?: string;
  paginaFuente?: string;
  original?: string;
  versiones: Item[];
};
export type Theme = {
  schemaVersion: number;
  id: string;
  titulo: string;
  artista: string;
  favorito: boolean;
  obraId?: string;
  arreglos: Arrangement[];
};
export type RecordFile = { dir: string; text: string; theme: Theme };
export type Selection = { record: RecordFile; arr: Arrangement; item: Item };
export type IO = <T>(op: string, rel?: string, data?: Uint8Array, expected?: string) => Promise<T>;
export const disk =
  (root = ""): IO =>
  <T>(op: string, rel = "", data?: Uint8Array, expected?: string) =>
    invoke<T>("repertoire", {
      op,
      root,
      rel,
      data: data ? Array.from(data) : [],
      expected: expected ?? null,
    }).catch((e) => {
      throw storageError(e);
    });
const uid = () => crypto.randomUUID();
const encode = (text: string) => new TextEncoder().encode(text);
const json = (value: unknown) => JSON.stringify(value, null, 2) + "\n";
const nonempty = (s: unknown) => typeof s === "string" && s.trim();
function check(ok: unknown, message = "Datos inválidos"): asserts ok {
  if (!ok) throw Error(message);
}
function documentData(text: string) {
  const value = JSON.parse(text.replace(/^\uFEFF/, ""));
  check(value?.schemaVersion === 1, "Formato desconocido. Escritura bloqueada.");
  check(nonempty(value.id));
  return value;
}
export function parseTheme(text: string): Theme {
  const theme: Theme = documentData(text);
  check(
    nonempty(theme.titulo) &&
      typeof theme.artista === "string" &&
      typeof theme.favorito === "boolean" &&
      Array.isArray(theme.arreglos) &&
      theme.arreglos.length,
  );
  const ids = new Set<string>(),
    paths = new Set<string>();
  for (const arr of theme.arreglos) {
    check(arr.original === undefined || typeof arr.original === "string");
    check(arr.catalogoId === undefined || nonempty(arr.catalogoId));
    check(
      ["incluido", "catalogo", "importado", "desconocido"].includes(arr.origen) &&
        Array.isArray(arr.versiones),
    );
    for (const item of [arr, ...arr.versiones]) {
      const prefix = item === arr ? "originales/" : "versiones/";
      check(nonempty(item.id) && !ids.has(item.id) && nonempty(item.nombre));
      check(
        typeof item.archivo === "string" &&
          item.archivo.startsWith(prefix) &&
          validMidiName(item.archivo.slice(prefix.length)) &&
          !paths.has(item.archivo.toLowerCase()),
        "Ruta MIDI no permitida",
      );
      ids.add(item.id);
      paths.add(item.archivo.toLowerCase());
      if (item.practica) {
        check(typeof item.practica === "object" && !Array.isArray(item.practica));
        const { archivo: _, ...practice } = parseHistory([{ ...item.practica, archivo: "midi/x.mid" }])[0];
        item.practica = practice;
      }
    }
  }
  return theme;
}
export async function hash(bytes: Uint8Array) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes.slice())).toHex();
}
export const catalogId = (entry: Entry) => entry.id ?? entry.url;
export const workId = (entry: Entry) => entry.obraId ?? catalogId(entry);
export const entries = (theme: Theme) =>
  theme.arreglos.flatMap((arr) => [arr, ...arr.versiones].map((item) => ({ arr, item })));
export const recent = (item: Item): Recent => ({
  ultimoUso: "",
  ...item.practica,
  archivo: "midi/" + item.nombre + ".mid",
});
export function settings(song: Recent) {
  const { archivo: _, ...practice } = song;
  return practice;
}
export class Repertoire {
  records: RecordFile[] = [];
  issues: string[] = [];
  loose: string[] = [];
  missing = new Set<string>();
  conflicts: RecordFile[] = [];
  private marker = "";
  constructor(readonly io: IO) {}
  async create() {
    check(!(await this.io<unknown[]>("list")).length, "Elige una carpeta vacía.");
    await this.io("mkdir", "temas");
    await this.io(
      "write",
      "repertorio.json",
      encode(json({ schemaVersion: 1, id: uid(), nombre: "Mi repertorio" })),
    );
    await this.open();
  }
  async open() {
    const marker = await this.io<string>("read", "repertorio.json");
    check(nonempty(documentData(marker).nombre));
    check(!this.marker || marker === this.marker, "El repertorio ha cambiado. Vuelve a abrirlo.");
    const folders = await this.io<[string, boolean][]>("list", "temas");
    this.marker = marker;
    this.records = [];
    this.issues = [];
    this.loose = [];
    this.missing.clear();
    this.conflicts = [];
    await this.scan("");
    for (const [name, folder] of folders) {
      if (!folder) continue;
      const dir = "temas/" + name;
      let known: string[] = [];
      try {
        const text = await this.io<string>("read", dir + "/tema.json");
        const theme = parseTheme(text);
        const record = { dir, text, theme };
        const other = this.records.find(
          (r) => r.theme.id === theme.id || (theme.obraId && r.theme.obraId === theme.obraId),
        );
        if (!other) this.records.push(record);
        else if (other.text !== text) this.conflicts.push(record);
        known = entries(theme).map(({ item }) => item.archivo.toLowerCase());
      } catch (e) {
        this.issues.push(name + " · " + String(e));
      }
      for (const path of known) this.missing.add(dir + "/" + path);
      await this.scan(dir, known);
    }
  }
  private async scan(dir: string, known: string[] = []) {
    try {
      const files = await this.io<[string, boolean][]>("list", dir);
      for (const [file, folder] of files) {
        const path = dir ? dir + "/" + file : file;
        if (!folder && dir) this.missing.delete(dir + "/" + file.toLowerCase());
        if (folder && dir && ["originales", "versiones"].includes(file)) {
          await this.scan(
            path,
            known.filter((k) => k.startsWith(file + "/")).map((k) => k.slice(file.length + 1)),
          );
        } else if (!folder && validMidiName(file) && !known.includes(file.toLowerCase()))
          this.loose.push(path);
        else if (!folder && /\.json$/i.test(file) && file !== (dir ? "tema.json" : "repertorio.json"))
          this.issues.push("Revisar copia · " + path);
      }
    } catch (e) {
      this.issues.push(dir + " · " + String(e));
    }
  }
  async bytes(path: string) {
    return new Uint8Array(await this.io<number[]>("midi", path));
  }
  async read({ record, item }: Selection) {
    return this.bytes(record.dir + "/" + item.archivo);
  }
  async commit(record: RecordFile, theme: Theme) {
    const text = json(theme);
    parseTheme(text);
    check((await this.io("read", "repertorio.json")) === this.marker, "Repertorio diferente");
    const path = record.dir + "/tema.json";
    await this.io("write", path, encode(text), record.text || undefined);
    if ((await this.io("read", path)) !== text) throw conflict();
    if (!record.text) this.records.push(record);
    record.text = text;
    record.theme = theme;
  }
  async update(record: RecordFile, change: (theme: Theme) => void) {
    const theme = structuredClone(record.theme);
    change(theme);
    await this.commit(record, theme);
  }
  async practice(selection: Selection, song: Recent) {
    await this.update(selection.record, (t) => {
      const target = entries(t).find((x) => x.item.id === selection.item.id);
      check(target);
      target.item.practica = settings(song);
    });
  }
  private async prepare(theme: Theme) {
    const dir = "temas/" + uid();
    await this.io("mkdir", dir);
    for (const sub of ["originales", "versiones"]) await this.io("mkdir", dir + "/" + sub);
    return { dir, theme, text: "" };
  }
  private async copy(record: RecordFile, path: string, data: Uint8Array) {
    const dest = record.dir + "/" + path;
    await this.io("copy", dest, data);
    check((await hash(await this.bytes(dest))) === (await hash(data)), "Error al verificar el MIDI");
  }
  async duplicate(digest: string) {
    for (const record of this.records)
      for (const arr of record.theme.arreglos) {
        let value = arr.sha256;
        if (!value)
          try {
            value = await hash(await this.bytes(record.dir + "/" + arr.archivo));
          } catch {
            continue;
          }
        if (value === digest) return { record, arr, item: arr };
      }
  }
  async add(
    name: string,
    data: Uint8Array,
    options: { entry?: Entry; parent?: RecordFile; legacy?: Recent; independent?: boolean } = {},
  ) {
    readMidi(data.slice().buffer);
    const sha256 = await hash(data);
    const duplicate = !options.independent && (await this.duplicate(sha256));
    if (duplicate) return { ...duplicate, existing: true };
    const included = sha256 === "836461a0695de2636c2adf424716f2fd45a120e31450e876be58ab9c176316ab";
    const entry = options.independent
      ? undefined
      : (options.entry ?? (included ? entryFor("midi/canon-3.astro-beat.mid") : undefined));
    const { title, author } = describe("midi/" + name);
    const parent =
      options.parent ?? (entry ? this.records.find((r) => r.theme.obraId === workId(entry)) : undefined);
    const theme: Theme = parent
      ? structuredClone(parent.theme)
      : {
          schemaVersion: 1,
          id: uid(),
          titulo: entry?.titulo ?? (title || name),
          artista: entry?.artista ?? author,
          favorito: false,
          obraId: entry && workId(entry),
          arreglos: [],
        };
    const arr: Arrangement = {
      id: uid(),
      nombre: name.slice(0, -4) || name,
      archivo: "originales/" + uid() + ".mid",
      original: name,
      sha256,
      origen: included ? "incluido" : entry ? "catalogo" : options.legacy ? "desconocido" : "importado",
      catalogoId: entry && catalogId(entry),
      paginaFuente: entry?.paginaFuente,
      versiones: [],
      practica: options.legacy && settings(options.legacy),
    };
    theme.arreglos.push(arr);
    const record = parent ?? (await this.prepare(theme));
    await this.copy(record, arr.archivo, data);
    await this.commit(record, theme);
    return { record, arr, item: arr, existing: false };
  }
  async version(
    { record, arr, item }: Selection,
    nombre: string,
    data: Uint8Array,
    practica: PracticeData,
    replace = false,
  ) {
    readMidi(data.slice().buffer);
    const archivo = "versiones/" + uid() + ".mid";
    const version = { id: replace ? item.id : uid(), nombre, archivo, practica, sha256: await hash(data) };
    if ((await this.io("read", record.dir + "/tema.json")) !== record.text) throw conflict();
    if (!(await this.io<[string, boolean][]>("list", record.dir)).some(([name]) => name === "versiones"))
      await this.io("mkdir", record.dir + "/versiones");
    await this.copy(record, archivo, data);
    await this.update(record, (t) => {
      const parent = t.arreglos.find((a) => a.id === arr.id)!;
      if (replace) {
        const index = parent.versiones.findIndex((v) => v.id === item.id);
        check(index >= 0);
        parent.versiones[index] = version;
      } else parent.versiones.push(version);
    });
    if (replace) await this.io("remove", record.dir + "/" + item.archivo);
  }
  async locate({ record, item, arr }: Selection, data: Uint8Array) {
    readMidi(data.slice().buffer);
    check(!item.sha256 || (await hash(data)) === item.sha256, "El contenido es diferente.");
    const sub = item === arr ? "originales" : "versiones";
    if (!(await this.io<[string, boolean][]>("list", record.dir)).some(([name]) => name === sub))
      await this.io("mkdir", record.dir + "/" + sub);
    await this.copy(record, item.archivo, data);
  }
  async remove({ record, arr, item }: Selection) {
    check(arr !== item || !arr.versiones.length, "Elimina antes las versiones de este arreglo.");
    if (item === arr && record.theme.arreglos.length === 1) {
      await this.io("archive", record.dir + "/tema.json", undefined, record.text);
      return;
    }
    await this.update(record, (t) => {
      if (item === arr) t.arreglos = t.arreglos.filter((a) => a.id !== arr.id);
      else t.arreglos.find((a) => a.id === arr.id)!.versiones = arr.versiones.filter((v) => v.id !== item.id);
    });
    await this.io("remove", record.dir + "/" + item.archivo);
  }
  async separate(record: RecordFile) {
    await this.update(record, (t) => {
      t.id = uid();
      delete t.obraId;
      for (const { item } of entries(t)) item.id = uid();
    });
  }
}
