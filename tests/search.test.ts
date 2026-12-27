import { expect, test } from "bun:test";
import catalog from "../repertorio.json";
import { downloadSong, searchSongs } from "../src/features/library/search";
import { loadCatalog, reviewLabel } from "../src/shared/songs/catalog";
import { importMidi, Library } from "../src/features/library/library";
import { readMidi } from "../src/shared/midi/midi";

const custom = {
  ...catalog.temas[0],
  titulo: "Luna",
  artista: "Órbita",
  archivo: "luna.mid",
  alias: ["moon.mid"],
  url: "https://bitmidi.com/uploads/123456.mid",
  paginaFuente: "https://bitmidi.com/luna-mid",
};

test("SC0046 carga la copia portátil, reconoce alias y recupera el catálogo al retirarla", async () => {
  try {
    expect(await loadCatalog(async () => "\uFEFF" + JSON.stringify({ version: 1, temas: [custom] }))).toBe(
      true,
    );
    expect(searchSongs([], "").remote).toEqual([custom]);
    expect(searchSongs([], "orbita").remote).toEqual([custom]);
    const song = { archivo: "midi/MOON.mid", ultimoUso: "" };
    expect(searchSongs([song], "orbita")).toEqual({ local: [song], remote: [] });
  } finally {
    expect(await loadCatalog(async () => null)).toBe(true);
  }
  expect(searchSongs([], "").remote).toHaveLength(catalog.temas.length);
});

test("SC0047 S0023R1 descarta la copia completa si hay errores o colisiones", async () => {
  const invalid = [
    { archivo: "../otro.mid" },
    { alias: ["LUNA.mid"] },
    { url: "https://otro.test/a.mid" },
    { paginaFuente: "javascript:alert(1)" },
    { titulo: 42 },
    { status: "otro" },
  ];
  for (const text of [
    "{",
    "{}",
    ...invalid.map((change) =>
      JSON.stringify({
        version: 1,
        temas: [custom, { ...catalog.temas[0], ...change }],
      }),
    ),
  ]) {
    expect(await loadCatalog(async () => text)).toBe(false);
    expect(searchSongs([], "").remote).toHaveLength(catalog.temas.length);
    expect(searchSongs([], "orbita").remote).toEqual([]);
  }
});

test("SC0031 conserva el orden y evita descargas duplicadas", () => {
  const songs = ["canon-3.astro-beat.mid", "modell.kraftwerk.mid"].map((name) => ({
    archivo: "midi/" + name,
    ultimoUso: "",
  }));
  expect(searchSongs(songs, "KRAFTWERK")).toEqual({ local: [songs[1]], remote: [] });
  expect(searchSongs(songs, "").local).toEqual(songs);
  expect(searchSongs(songs, "Pachelbel")).toEqual({ local: [songs[0]], remote: [] });
});

test("SC0032 busca con y sin acentos y permite reabrir el tema sin red", async () => {
  const [entry] = searchSongs([], "oxygene jarre").remote;
  expect(entry.titulo).toBe("Oxygène Part 4");
  expect(entry.paginaFuente).toStartWith("https://bitmidi.com/");
  const bytes = await Bun.file("midi/oxygen-iv.jmj-jarre.mid").bytes();
  const data = new Map<string, Uint8Array>();
  const files = {
    async list() {
      return [...data.keys()].map((path) => path.slice(5));
    },
    async read(path: string) {
      return data.get(path);
    },
    async write(path: string, value: Uint8Array) {
      data.set(path, value);
    },
  };
  await importMidi(files, entry.archivo, bytes);
  const result = searchSongs(await new Library(files, () => {}).catalog(), "OXYGÈNE");
  expect(result.remote).toHaveLength(0);
  const copy = await files.read(result.local[0].archivo);
  expect(readMidi(copy!.slice().buffer).some((t) => !t.reason)).toBe(true);
});

test("SC0035 muestra todo el repertorio y distingue las versiones al filtrar", () => {
  const all = searchSongs([], "").remote;
  expect(new Set(all.map((t) => t.archivo)).size).toBe(catalog.temas.length);
  expect(searchSongs([], "  ").remote).toEqual(all);
  expect(searchSongs([], "blade runner").remote.map((t) => t.titulo)).toEqual([
    "Blade Runner",
    "Blade Runner (110 BPM)",
    "Blade Runner (119 BPM)",
  ]);
  expect(searchSongs([], "equinoxe").remote[0].url).toBe("https://www.midi-karaoke.info/212df909.mid");
  expect(reviewLabel(searchSongs([], "Enola Gay").remote[0])).toBe("Pendiente de revisión");
  expect(reviewLabel(searchSongs([], "Hymne").remote[0])).toBe("Sin pistas compatibles");
});

test("SC0035 reconoce los nombres de las descargas manuales", () => {
  const songs = ["213c2209.mid", "enola.gay.omd.mid"].map((name) => ({
    archivo: "midi/" + name,
    ultimoUso: "",
  }));
  expect(searchSongs(songs, "119 bpm")).toEqual({ local: [songs[0]], remote: [] });
  expect(searchSongs(songs, "enola")).toEqual({ local: [songs[1]], remote: [] });
  expect(searchSongs(songs, "chariots").remote).toHaveLength(2);
});

test("SC0034 un error de descarga no se interpreta como MIDI", async () => {
  const [entry] = searchSongs([], "oxygene").remote;
  await expect(downloadSong({ ...entry, url: "invalid://offline" })).rejects.toThrow();
});

test("SC0035 un archivo local sustituye solo su versión en todos los estados", () => {
  for (const entry of catalog.temas) {
    const song = { archivo: "midi/" + entry.archivo.toUpperCase(), ultimoUso: "" };
    const { local, remote } = searchSongs([song], entry.titulo);
    expect(local).toEqual([song]);
    expect(remote).not.toContain(entry);
    expect(searchSongs([song], "").remote).toHaveLength(catalog.temas.length - 1);
  }
});
