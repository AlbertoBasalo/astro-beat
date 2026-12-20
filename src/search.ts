import catalog from "../repertorio.json";
import { describe, type Recent } from "./library";

export type Entry = typeof catalog.temas[number];

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function searchSongs(songs: Recent[], query: string) {
  const search = normalize(query);
  if (!search) return { local: songs, remote: [] };
  const words = search.split(" ");
  const paths = new Set(songs.map(s => s.archivo.toLowerCase()));
  function matches(path: string, entry?: Entry) {
    const { title, author } = describe(path);
    const text = normalize([title, author, entry?.titulo, entry?.artista].join(" "));
    return words.every(word => text.includes(word));
  }
  const local = songs.filter(s => matches(s.archivo,
    catalog.temas.find(t => "midi/" + t.archivo === s.archivo.toLowerCase())));
  const remote = catalog.temas.filter(t => t.status === "active" && t.url && !paths.has("midi/" + t.archivo) &&
    matches("midi/" + t.archivo, t));
  return { local, remote };
}

export async function downloadSong(entry: Entry) {
  const response = await fetch(entry.url, { signal: AbortSignal.timeout(20000), credentials: "omit" });
  if (!response.ok) throw Error("Descarga fallida");
  return new File([await response.blob()], entry.archivo, { type: "audio/midi" });
}
