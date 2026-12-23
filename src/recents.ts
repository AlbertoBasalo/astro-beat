export type Song = { name: string; data: string };

export function decode(song: Song) {
  return Uint8Array.from(atob(song.data), (c) => c.charCodeAt(0)).buffer;
}

export function parseSongs(json: string): Song[] {
  const entries = JSON.parse(json);
  if (!Array.isArray(entries)) throw Error("Historial inválido");
  return entries
    .filter((item) => typeof item?.name === "string" && typeof item.data === "string")
    .slice(0, 8);
}

// Lectura del historial Base64 de versiones anteriores.
export async function loadSongs() {
  try {
    const root = await navigator.storage.getDirectory();
    const file = await (await root.getFileHandle("temas.json")).getFile();
    return parseSongs(await file.text());
  } catch (error) {
    if (error instanceof DOMException && error.name === "NotFoundError") return [];
    throw error;
  }
}
