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
import { entries, parseTheme, recent, Repertoire, isCanon } from "../src/features/repertoire/repertoire";
import { groups } from "../src/app/collection";
import { catalogEntries } from "../src/shared/songs/catalog";
import type { IO } from "../src/shared/storage/disk";
import { conflict, storageError } from "../src/shared/storage/storage-error";
import { candidate, openMidi } from "../src/app/opening";
import { migrate, previewMigration } from "../src/features/repertoire/migration";
import { Library } from "../src/features/library/library";
import { firstPlayable } from "../src/shared/songs/tracks";
import { readMidi } from "../src/shared/midi/midi";
import { songs, reference } from "../src/app/songs";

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
  const io: IO = {
    pick: async () => null,
    restore: async () => null,
    export: async () => false,
    activate: async () => {},
    show: async () => {},
    list: async (rel = "") =>
      readdirSync(join(root, rel), { withFileTypes: true }).map((e) => [e.name, e.isDirectory()]),
    mkdir: async (rel) => {
      mkdirSync(join(root, rel));
    },
    read: async (rel) => readFileSync(join(root, rel), "utf8"),
    midi: async (rel) => new Uint8Array(readFileSync(join(root, rel))),
    copy: async (rel, data) => writeFileSync(join(root, rel), data, { flag: "wx" }),
    write: async (rel, text, expected) => {
      const path = join(root, rel);
      if ((existsSync(path) ? readFileSync(path, "utf8") : undefined) !== expected) throw conflict();
      writeFileSync(path, text);
    },
    remove: async (rel) => rmSync(join(root, rel)),
    archive: async (rel, expected) => {
      if ((await io.read(rel)) !== expected) throw conflict();
      renameSync(join(root, rel), join(root, rel + ".bak"));
    },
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

test("SC0059 SC0063 cancelar o fallar la copia conserva el documento", async () => {
  const rep = folder(temp());
  expect(await rep.io.pick()).toBeNull();
  expect(await rep.io.restore()).toBeNull();
  expect(await rep.io.export(midi)).toBeFalse();
  expect(isCanon("836461a0695de263" + "0".repeat(48))).toBeFalse();
  await rep.create();
  const { record } = await rep.add("canon.mid", midi);
  rep.io.copy = async () => {
    throw Error("copia");
  };
  await expect(rep.add("otro.mid", other, { parent: record })).rejects.toThrow("copia");
  await rep.open();
  expect(rep.records[0].text).toBe(record.text);
});

function operations(rep?: Repertoire) {
  const files = {
    list: async () => [],
    read: async () => undefined,
    write: async () => {
      throw Error("solo lectura");
    },
  };
  return {
    rep,
    files,
    library: new Library(files, () => {}),
    choose: () => "cancel" as const,
    download: async (): Promise<File> => {
      throw Error("red");
    },
  };
}
test("SC0056 SC0005 la ficha entrega el análisis a la apertura", async () => {
  const rep = folder(temp());
  await rep.create();
  const selection = await rep.add("canon.mid", midi);
  for (const pista of [1, 999]) {
    selection.item.practica = { pista };
    let reads = 0,
      parses = 0;
    const choice = await candidate(
      {
        read: async (s) => {
          reads++;
          return rep.read(s);
        },
      },
      [selection],
      (b) => {
        parses++;
        return readMidi(b);
      },
    );
    if (!choice.selection) throw Error(choice.message);
    const result = await openMidi(operations(rep), selection, false, choice);
    if (result.kind !== "practice") throw Error(result.kind);
    expect(result.practice.tracks).toBe(choice.tracks);
    expect(result.practice.selected).toBe(firstPlayable(choice.tracks, pista));
    expect([reads, parses]).toEqual([1, 1]);
  }
});
test("SC0059 vista previa, cancelación, repetición y decisión de ajustes", async () => {
  const rep = folder(temp());
  await rep.create();
  const songs = ["a", "b", "c"].map((n) => ({ archivo: "midi/" + n + ".mid", ultimoUso: "", velocidad: 70 }));
  const plan = await previewMigration(rep, songs, [], async (path) =>
    path === songs[2].archivo ? other : midi,
  );
  expect(plan.preview.map((x) => x.split(" · ")[1].trim())).toEqual([
    "Incluido",
    "Repetido",
    "Origen desconocido",
  ]);
  await migrate(rep, null, () => true);
  expect(rep.records).toHaveLength(0);
  await migrate(rep, plan, () => false);
  songs[2].velocidad = 90;
  let asked = false;
  await migrate(rep, plan, () => {
    asked = true;
    return false;
  });
  expect(asked).toBeTrue();
  expect(rep.records).toHaveLength(2);
  const unknown = () => rep.records.flatMap((r) => r.theme.arreglos).find((a) => a.origen === "desconocido");
  expect(unknown()?.practica?.velocidad).toBe(70);
  await migrate(rep, plan, () => true);
  expect(unknown()?.practica?.velocidad).toBe(90);
});
test("SC0002 SC0009 SC0034 cancelación, descarga, MIDI ilegible y solo lectura", async () => {
  const rep = folder(temp());
  await rep.create();
  const ops = operations(rep);
  expect((await openMidi(ops, catalogEntries()[0])).kind).toBe("problem");
  await expect(openMidi(ops, new File(["x"], "a.mid"))).rejects.toThrow();
  expect(rep.records).toHaveLength(0);
  await rep.add("a.mid", midi);
  expect((await openMidi(ops, new File([other], "a.mid"))).kind).toBe("cancel");
  expect(rep.records).toHaveLength(1);
  expect(await openMidi(operations(), new File([midi], "a.mid"))).toMatchObject({
    kind: "practice",
    warning: true,
  });
});

for (const mode of ["biblioteca", "repertorio"]) {
  test("SC0007 SC0008 SC0016 SC0057 dos guardados y reapertura en " + mode, async () => {
    const map = new Map<string, Uint8Array>();
    const files = {
      list: async () => [],
      read: async (p: string) => map.get(p),
      write: async (p: string, b: Uint8Array) => {
        map.set(p, b);
      },
    };
    const rep = mode === "repertorio" ? folder(temp()) : undefined;
    await rep?.create();
    async function reopen() {
      const library = new Library(files, () => {});
      await library.init(async () => []);
      await rep?.open();
      return songs(library, files, rep);
    }
    const store = await reopen();
    const a = await store.import("a.mid", midi, () => "theme");
    let asked = false;
    const b = await store.import("a.mid", other, () => {
      asked = true;
      return "theme";
    });
    if (a.kind !== "added" || b.kind !== "added") throw Error();
    expect(asked).toBe(!!rep);
    if (!rep) expect(b.song.name).toBe("a-2.mid");
    store.touch(a.song);
    a.song.settings.velocidad = 90;
    const first = store.save(a.song, midi, () => false);
    Object.assign(a.song.settings, {
      velocidad: 70,
      pista: 2,
      mezcla: [{ volume: 25, muted: false, practice: true }],
    });
    const last = store.save(a.song, midi, () => false);
    await store.flush();
    expect(await Promise.all([first, last])).toEqual([true, true]);
    const next = await reopen();
    const saved = next.resolve(a.song.ref),
      untouched = next.resolve(b.song.ref);
    expect(saved.settings).toMatchObject({
      pista: 2,
      velocidad: 70,
      mezcla: [{ volume: 25, muted: false, practice: true }],
    });
    expect(saved.settings.ultimoUso).toMatch(rep ? /T/ : /^\d{4}-\d{2}-\d{2}$/);
    expect(untouched.settings.velocidad).toBeUndefined();
    expect(untouched.settings.mezcla).toBeUndefined();
    expect(await next.load(saved)).toEqual(midi);
    expect(await next.load(untouched)).toEqual(other);
  });
}
test("SC0058 guardar y exportar una versión mantiene el original y sus ajustes", async () => {
  const rep = folder(temp());
  await rep.create();
  const original = await rep.add("canon.mid", midi);
  await rep.version(original, "Personal", other, { mezcla: [{ volume: 50, muted: false }] });
  await rep.open();
  const record = rep.records[0];
  const ref = reference({ ...entries(record.theme)[1], record });
  const { library, files } = operations(rep);
  const store = songs(library, files, rep);
  const version = store.resolve(ref);
  expect(version.settings.mezcla?.[0].volume).toBe(50);
  version.settings.velocidad = 70;
  expect(await store.save(version, other, () => false)).toBeTrue();
  let output: Uint8Array | undefined;
  rep.io.export = async (bytes) => {
    output = bytes;
    return true;
  };
  expect(await store.export(version, other)).toBeTrue();
  expect(output).toEqual(other);
  await rep.open();
  expect(store.resolve(ref).settings.velocidad).toBe(70);
  const items = entries(rep.records[0].theme);
  expect(items).toHaveLength(2);
  expect(items[0].item.practica).toBeUndefined();
  expect(await rep.read({ ...items[0], record: rep.records[0] })).toEqual(midi);
});
test("SC0060 SC0061 solo el conflicto externo ofrece copia y la espera no pide localizar", async () => {
  const rep = folder(temp());
  await rep.create();
  const selection = await rep.add("canon.mid", midi);
  const ops = operations(rep);
  const store = songs(ops.library, ops.files, rep);
  const song = store.resolve(reference(selection));
  let offers = 0;
  for (const cause of ["Conflicto de permisos", "Pendiente de sincronización", "Conflicto externo"]) {
    rep.io.write = async () => {
      throw storageError(cause);
    };
    expect(
      await store.save(song, midi, () => {
        offers++;
        return false;
      }),
    ).toBeFalse();
    expect(offers).toBe(Number(cause === "Conflicto externo"));
  }
  rep.io.midi = async () => {
    throw storageError("Pendiente de sincronización");
  };
  const result = await openMidi(ops, selection);
  if (result.kind !== "problem") throw Error();
  expect(result.locate).toBeUndefined();
});
