import { expect, test } from "bun:test";
import { downloadSong, searchSongs } from "../src/search";
import { importMidi, Library } from "../src/library";
import { readMidi } from "../src/midi";

test("SC0031 conserva el orden y evita descargas duplicadas", () => {
  const songs = ["primer-vuelo.astro-beat.mid","modell.kraftwerk.mid"].map(name =>
    ({archivo: "midi/" + name, ultimoUso: ""}));
  expect(searchSongs(songs,"KRAFTWERK")).toEqual({local: [songs[1]], remote: []});
  expect(searchSongs(songs,"")).toEqual({local: songs, remote: []});
  expect(searchSongs([], "primer vuelo").remote).toHaveLength(0);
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

test("SC0031 distingue los arreglos de Vangelis y conserva las fuentes", () => {
  const { remote } = searchSongs([], "chariots vangelis");
  expect(new Set(remote.map(t => t.archivo)).size).toBe(2);
  expect(remote.find(t => t.titulo === "Chariots of Fire")?.url).toBe("https://bitmidi.com/uploads/107688.mid");
  expect(searchSongs([], "Blade Runner").remote[0].paginaFuente).toBe("https://bitmidi.com/vangelis-blade-runner-mid");
});

test("SC0034 un error de descarga no se interpreta como MIDI", async () => {
  const [entry] = searchSongs([], "enola").remote;
  await expect(downloadSong({...entry, url:"invalid://offline"})).rejects.toThrow();
});
