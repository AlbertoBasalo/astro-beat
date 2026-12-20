import { expect, test } from "bun:test";
import catalog from "../repertorio.json";
import { downloadSong, searchSongs } from "../src/search";
import { importMidi, Library } from "../src/library";
import { readMidi } from "../src/midi";

test("SC0031 conserva el orden y evita descargas duplicadas", () => {
  const songs = ["canon-3.astro-beat.mid","modell.kraftwerk.mid"].map(name =>
    ({archivo: "midi/" + name, ultimoUso: ""}));
  expect(searchSongs(songs,"KRAFTWERK")).toEqual({local: [songs[1]], remote: []});
  expect(searchSongs(songs,"")).toEqual({local: songs, remote: []});
  expect(searchSongs(songs, "Pachelbel")).toEqual({local: [songs[0]], remote: []});
});

test("SC0032 busca con y sin acentos y permite reabrir el tema sin red", async () => {
  const [entry] = searchSongs([], "oxygene jarre").remote;
  expect(entry.titulo).toBe("Oxygène Part 4");
  expect(entry.paginaFuente).toStartWith("https://bitmidi.com/");
  const bytes = await Bun.file("midi/oxygen-iv.jmj-jarre.mid").bytes();
  const data = new Map<string, Uint8Array>();
  const files = {
    async list() { return [...data.keys()].map(path => path.slice(5)); },
    async read(path: string) { return data.get(path); },
    async write(path: string, value: Uint8Array) { data.set(path, value); }
  };
  await importMidi(files, entry.archivo, bytes);
  const result = searchSongs(await new Library(files, () => {}).catalog(), "OXYGÈNE");
  expect(result.remote).toHaveLength(0);
  const copy = await files.read(result.local[0].archivo);
  expect(readMidi(copy!.slice().buffer).some(t => !t.reason)).toBe(true);
});

test("SC0035 oculta los arreglos sin melodía principal practicable", () => {
  expect(searchSongs([], "Enola Gay").remote).toEqual([]);
  const { remote } = searchSongs([], "chariots vangelis");
  expect(remote).toEqual([]);
  expect(searchSongs([], "Blade Runner").remote).toEqual([]);
  expect(catalog.temas.find(t => t.titulo === "Blade Runner")?.paginaFuente).toBe("https://bitmidi.com/vangelis-blade-runner-mid");
});

test("SC0034 un error de descarga no se interpreta como MIDI", async () => {
  const [entry] = searchSongs([], "oxygene").remote;
  await expect(downloadSong({...entry, url:"invalid://offline"})).rejects.toThrow();
});

test("SC0035 oculta descargas en borrador o descartadas y conserva los archivos locales", () => {
  const hidden = catalog.temas.filter(theme => theme.status !== "active");
  expect(hidden.map(theme => theme.status)).toContain("draft");
  expect(hidden.map(theme => theme.status)).toContain("failed");
  for (const entry of hidden) {
    expect(searchSongs([], entry.titulo).remote).toEqual([]);
    const local = { archivo: "midi/" + entry.archivo, ultimoUso: "" };
    expect(searchSongs([local], entry.titulo)).toEqual({ local: [local], remote: [] });
  }
});
