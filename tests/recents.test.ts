import { expect, test } from "bun:test";
import { importMidi, Library, parseHistory, preferences } from "../src/library";
import { parseSongs } from "../src/recents";

function memory() {
  const data = new Map<string, Uint8Array>();
  return {
    data,
    async read(path: string) { return data.get(path); },
    async write(path: string, bytes: Uint8Array) { data.set(path, bytes); }
  };
}

test("migra OPFS una vez y conserva homónimos sin reemplazar originales", async () => {
  const files = memory();
  const original = new Uint8Array([0,1,2]);
  expect(await importMidi(files, "tema.mid", original)).toBe("midi/tema.mid");
  const lib = new Library(files, () => { throw Error("Fallo al migrar"); });
  await lib.init(async () => parseSongs('[null,{},{"name":"tema.mid","data":"AwQF"}]'));
  expect(lib.songs[0].archivo).toBe("midi/tema-2.mid");
  expect(files.data.get("midi/tema.mid")).toEqual(original);
  expect(files.data.get("midi/tema-2.mid")).toEqual(new Uint8Array([3,4,5]));
  expect(await importMidi(files, "tema.mid", new Uint8Array([3,4,5]))).toBe("midi/tema-2.mid");
  await lib.init(async () => { throw Error("Migración repetida"); });
});

test("restaura la configuración y las últimas ocho selecciones tras reiniciar", async () => {
  const files = memory();
  const lib = new Library(files, () => {});
  for (let i=0; i<10; i++) lib.touch("midi/" + i + ".mid");
  const song = lib.touch("midi/5.mid", new Date(2026, 11, 19));
  song.pista = 3;
  song.velocidad = 70;
  lib.config = { velocidad: 90, escucha: "otras", sonido: "piano" };
  await lib.saveConfig();
  void lib.saveHistory();
  lib.touch("midi/9.mid").pista = 2;
  await lib.saveHistory();
  const reopened = new Library(files, () => {});
  await reopened.init(async () => []);
  expect(reopened.config).toEqual(lib.config);
  expect(reopened.songs).toHaveLength(8);
  expect(reopened.songs[0].pista).toBe(2);
  expect(reopened.songs[1]).toEqual({ archivo:"midi/5.mid", pista:3, velocidad:70, ultimoUso:"2026-12-19" });
});

test("rechaza rutas externas y conserva un JSON dañado", async () => {
  for (const archivo of ["../a.mid","midi/../a.mid","midi/a.exe","midi/a\\b.mid"])
    expect(() => parseHistory([{ archivo }])).toThrow();
  expect(preferences({ velocidad: 25 })).toEqual({ velocidad:100, sonido:"midi", escucha:"elegida" });
  const files = memory();
  const broken = new TextEncoder().encode("{");
  files.data.set("config.json", broken);
  let warned = false;
  const lib = new Library(files, () => { warned = true; });
  await lib.init(async () => []);
  await lib.saveConfig();
  expect(warned).toBe(true);
  expect(files.data.get("config.json")).toEqual(broken);
});

test("un fallo de escritura no impide conservar los cambios en memoria", async () => {
  let warnings = 0;
  const lib = new Library({ ...memory(), async write() { throw Error("Sin permiso"); } }, () => { warnings++; });
  await lib.init(async () => []);
  lib.touch("midi/a.mid");
  await lib.saveHistory();
  expect(lib.songs).toHaveLength(1);
  expect(warnings).toBeGreaterThan(0);
});
