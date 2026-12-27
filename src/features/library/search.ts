import { invoke, isTauri } from "@tauri-apps/api/core";
import catalog from "../../../repertorio.json";
import { describe, validMidiName, type Recent } from "./library";

export type Entry = Omit<(typeof catalog.temas)[number], "id" | "obraId" | "alias"> & { alias?: string[] } & {
  id?: string;
  obraId?: string;
};

function indexCatalog(data: typeof catalog) {
  if (data.version !== 1 || !Array.isArray(data.temas)) throw Error("Formato desconocido");
  const byFile = new Map<string, Entry>();
  const ids = new Set<string>();
  for (const entry of data.temas) {
    const { id, obraId }: Entry = entry;
    if (
      [id, obraId].some((value) => value !== undefined && (typeof value !== "string" || !value.trim())) ||
      ids.has(id ?? entry.url)
    )
      throw Error("Identificador de catálogo inválido");
    ids.add(id ?? entry.url);
    const { titulo, artista, archivo, url, paginaFuente, status, alias = [] } = entry;
    if (
      ![titulo, artista, url, paginaFuente].every((s) => typeof s === "string" && s.trim()) ||
      !["active", "draft", "failed", "incompatible"].includes(status) ||
      !Array.isArray(alias)
    ) {
      throw Error("Datos incompletos");
    }
    if (
      !/^https:\/\/(?:bitmidi\.com\/uploads\/\d+|www\.midi-karaoke\.info\/[a-fA-F0-9]{8})\.mid$/.test(url) ||
      !paginaFuente.startsWith(new URL(url).origin + "/")
    )
      throw Error("Fuente desconocida");
    const original = url.split("/").pop()!;
    for (const name of [archivo, original, ...alias]) {
      if (typeof name !== "string" || !validMidiName(name) || /^(con|prn|aux|nul|com\d|lpt\d)\./i.test(name))
        throw Error("Nombre MIDI inválido");
      const key = "midi/" + name.toLowerCase();
      if (byFile.has(key) && byFile.get(key) !== entry) throw Error("Nombre repetido");
      byFile.set(key, entry);
    }
  }
  return { byFile, songs: data.temas };
}

const included = indexCatalog(catalog);
let current = included;

export async function loadCatalog(read = () => invoke<string | null>("portable_catalog")) {
  try {
    const text = await read();
    current = text === null ? included : indexCatalog(JSON.parse(text.replace(/^\uFEFF/, "")));
    return true;
  } catch {
    current = included;
    return false;
  }
}

export function entryFor(path: string) {
  return current.byFile.get(path.toLowerCase());
}

export function reviewLabel(entry?: Entry) {
  switch (entry?.status) {
    case "incompatible":
      return "Sin pistas compatibles";
    case "draft":
      return "Borrador";
    case "failed":
      return "Pendiente de revisión";
    default:
      return "";
  }
}

export function catalogEntries(): Entry[] {
  return current.songs;
}
export function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function searchSongs(songs: Recent[], query: string) {
  const search = normalize(query);
  const words = search.split(" ").filter(Boolean);
  const downloaded = new Set(songs.map((s) => entryFor(s.archivo)));
  function matches(path: string, entry?: Entry) {
    const { title, author } = describe(path);
    const text = normalize([title, author, entry?.titulo, entry?.artista, entry?.archivo].join(" "));
    return words.every((word) => text.includes(word));
  }
  const local = songs.filter((s) => matches(s.archivo, entryFor(s.archivo)));
  const remote = current.songs
    .filter((t) => t.url && !downloaded.has(t) && matches(t.archivo, t))
    .sort((a, b) => a.titulo.localeCompare(b.titulo, "es"));
  return { local, remote };
}

export async function downloadSong(entry: Entry) {
  const karaoke = entry.url.startsWith("https://www.midi-karaoke.info/");
  if (karaoke && typeof window !== "undefined" && isTauri()) {
    const bytes = await invoke<ArrayBuffer>("download_midi", { url: entry.url });
    return new File([bytes], entry.archivo, { type: "audio/midi" });
  }
  const url =
    karaoke && import.meta.env?.DEV && typeof window !== "undefined"
      ? "/midi-karaoke" + new URL(entry.url).pathname
      : entry.url;
  const response = await fetch(url, {
    signal: AbortSignal.timeout(20000),
    credentials: "omit",
    redirect: "error",
  });
  if (!response.ok) throw Error("Descarga fallida");
  return new File([await response.blob()], entry.archivo, { type: "audio/midi" });
}
