import { test, expect, afterEach } from "bun:test";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { entries, parseTheme, recent, Repertoire, type IO } from "../src/repertoire";
import { groups } from "../src/collection";
import { catalogEntries } from "../src/search";

const roots: string[] = [];
function temp() {
  const path = mkdtempSync(join(tmpdir(), "astro-test-"));
  roots.push(path);
  return path;
}
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});
function folder(root: string) {
  const io: IO = async <T>(op: string, rel = "", data?: Uint8Array, expected?: string) => {
    const path = join(root, rel);
    switch (op) {
      case "list":
        return readdirSync(path, { withFileTypes: true }).map((e) => [e.name, e.isDirectory()]) as T;
      case "mkdir":
        mkdirSync(path);
        break;
      case "read":
        return readFileSync(path, "utf8") as T;
      case "midi":
        return readFileSync(path) as T;
      case "copy":
        writeFileSync(path, data!, { flag: "wx" });
        break;
      case "write":
        if ((existsSync(path) ? readFileSync(path, "utf8") : undefined) !== expected)
          throw Error("Conflicto externo");
        writeFileSync(path, data!);
        break;
      case "remove":
        rmSync(path);
        break;
      default:
        throw Error(op);
    }
    return undefined as T;
  };
  return new Repertoire(io);
}
const midi = new Uint8Array(readFileSync("midi/canon-3.astro-beat.mid"));
const other = midi.slice();
other[other.indexOf(87)] = 88;

test("SC0054 SC0062 descubre carpetas independientes y conserva el favorito", async () => {
  const root = temp(),
    dest = temp(),
    a = folder(root),
    b = folder(dest);
  await a.create();
  await b.create();
  const { record } = await a.add("canon.mid", midi);
  await a.update(record, (t) => {
    t.favorito = true;
  });
  const marker = readFileSync(join(dest, "repertorio.json"), "utf8");
  cpSync(join(root, record.dir), join(dest, "temas", "otro nombre"), { recursive: true });
  await b.open();
  expect(b.records[0].theme.favorito).toBe(true);
  expect(await b.bytes(b.records[0].dir + "/" + b.records[0].theme.arreglos[0].archivo)).toEqual(midi);
  expect(readFileSync(join(dest, "repertorio.json"), "utf8")).toBe(marker);
  expect(record.text).not.toContain(root);
});
test("SC0055 no recrea la carpeta ausente y permite reintentar", async () => {
  const root = temp(),
    path = join(root, "unidad");
  mkdirSync(path);
  const rep = folder(path);
  await rep.create();
  renameSync(path, path + "2");
  await expect(rep.open()).rejects.toThrow();
  expect(existsSync(path)).toBe(false);
  renameSync(path + "2", path);
  await rep.open();
});
test("SC0056 SC0058 separa versiones y agrupa por ID de obra", async () => {
  const rep = folder(temp());
  await rep.create();
  const catalog = catalogEntries().filter((e) => e.obraId === "blade-runner");
  const original = await rep.add("piano.mid", other, { entry: catalog[0] });
  await rep.version(original, "Adaptación", other, { velocidad: 70 });
  await rep.open();
  const rows = groups(rep.records, catalog, "vangelis", 3);
  expect(rows).toHaveLength(1);
  expect(rows[0].remote).toEqual(catalog.slice(1));
  const record = rep.records[0];
  const [source, version] = entries(record.theme);
  expect(source.item.practica).toBeUndefined();
  expect(recent(version.item).velocidad).toBe(70);
  await expect(rep.remove({ ...source, record })).rejects.toThrow("versiones");
  await rep.version({ ...version, record }, "Adaptación", midi, { velocidad: 90 }, true);
  expect(entries(record.theme)[1].item.id).toBe(version.item.id);
  expect(await rep.read({ ...source, record })).toEqual(other);
});
test("SC0057 SC0059 importar dos veces conserva los ajustes y distingue homónimos", async () => {
  const rep = folder(temp());
  await rep.create();
  const legacy = { archivo: "midi/a.mid", ultimoUso: "", mezcla: [{ volume: 25, muted: false }] };
  const first = await rep.add("a.mid", midi, { legacy });
  await rep.open();
  const duplicate = await rep.add("b.mid", midi);
  expect(duplicate.existing).toBe(true);
  expect(duplicate.item.practica?.mezcla).toEqual([{ ...legacy.mezcla[0], practice: true }]);
  expect(duplicate.arr.origen).toBe("incluido");
  const second = await rep.add("a.mid", other, { legacy });
  expect(second.arr.origen).toBe("desconocido");
  expect(second.record.theme.id).not.toBe(first.record.theme.id);
  expect(rep.records).toHaveLength(2);
});
test("SC0060 aísla un JSON dañado y localiza un MIDI perdido", async () => {
  const root = temp(),
    rep = folder(root);
  await rep.create();
  const a = await rep.add("a.mid", midi),
    b = await rep.add("b.mid", other);
  const path = join(root, a.record.dir, "tema.json");
  writeFileSync(path, "{");
  rmSync(join(root, b.record.dir, b.item.archivo));
  await rep.open();
  expect(rep.records).toHaveLength(1);
  expect(rep.issues).toHaveLength(1);
  await rep.locate(b, other);
  expect(await rep.read(b)).toEqual(other);
  await rep.add("copia.mid", await rep.bytes(rep.loose[0]));
  expect(readFileSync(path, "utf8")).toBe("{");
  expect(rep.records).toHaveLength(2);
});
test("SC0061 rechaza la edición obsoleta sin perder el cambio externo", async () => {
  const root = temp(),
    a = folder(root),
    b = folder(root);
  await a.create();
  const song = await a.add("tema.mid", other);
  await b.open();
  await b.update(b.records[0], (t) => {
    t.favorito = true;
  });
  await expect(a.practice(song, recent(song.item))).rejects.toThrow("Conflicto externo");
  await a.open();
  expect(a.records[0].theme.favorito).toBe(true);
});
test("SC0063 bloquea rutas externas y esquemas futuros", async () => {
  const rep = folder(temp());
  await rep.create();
  const { record, item } = await rep.add("canon.mid", midi);
  for (const path of [
    "originales/../a.mid",
    "originales/C:/a.mid",
    "versiones/a.mid",
    "/a.mid",
    "originales/..\\a.mid",
  ]) {
    expect(() => parseTheme(record.text.replace(item.archivo, path))).toThrow();
  }
  expect(() => parseTheme(JSON.stringify({ ...record.theme, schemaVersion: 2 }))).toThrow();
});
