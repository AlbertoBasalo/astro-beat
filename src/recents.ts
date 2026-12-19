export type Song = { name: string; data: string };

export function remember(songs: Song[], song: Song) {
  return [song, ...songs.filter(item => item.name !== song.name || item.data !== song.data)].slice(0, 8);
}

export function encode(name: string, buffer: ArrayBuffer): Song {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return { name, data: btoa(binary) };
}

export function decode(song: Song) {
  return Uint8Array.from(atob(song.data), c => c.charCodeAt(0)).buffer;
}

export function parseSongs(json: string): Song[] {
  const entries = JSON.parse(json);
  if (!Array.isArray(entries)) throw Error("Historial inválido");
  return entries.filter(item => typeof item?.name === "string" && typeof item.data === "string").slice(0, 8);
}

async function historyFile(create: boolean) {
  const root = await navigator.storage.getDirectory();
  return root.getFileHandle("temas.json", { create });
}

export async function loadSongs() {
  try {
    const file = await (await historyFile(false)).getFile();
    return parseSongs(await file.text());
  } catch (error) {
    if (error instanceof DOMException && error.name === "NotFoundError") return [];
    throw error;
  }
}

export async function saveSongs(songs: Song[]) {
  const json = JSON.stringify(songs);
  const writer = await (await historyFile(true)).createWritable();
  await writer.write(json);
  await writer.close();
}
