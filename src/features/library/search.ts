import { invoke, isTauri } from "@tauri-apps/api/core";
import { describe } from "../../shared/songs/names";
import type { Recent } from "../../shared/songs/settings";
import { entryFor, catalogEntries, type Entry } from "../../shared/songs/catalog";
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
  const remote = catalogEntries()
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
