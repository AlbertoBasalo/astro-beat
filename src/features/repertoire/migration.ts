import type { Recent } from "../../shared/songs/settings";
import { readMidi } from "../../shared/midi/midi";
import { hash, isCanon, recent, type Repertoire } from "./repertoire";
import { settings } from "../../shared/songs/settings";
export async function previewMigration(
  rep: Repertoire,
  songs: Recent[],
  history: Recent[],
  read: (path: string) => Promise<Uint8Array | undefined>,
) {
  const seen = new Set<string>();
  const preview: string[] = [];
  const pending: { song: Recent; data: Uint8Array }[] = [];
  for (const song of songs) {
    try {
      const data = await read(song.archivo);
      if (!data) throw Error();
      readMidi(data.slice().buffer);
      const digest = await hash(data);
      const repeat = seen.has(digest) || (await rep.duplicate(digest));
      seen.add(digest);
      preview.push(
        song.archivo +
          " · " +
          (repeat ? "Repetido" : isCanon(digest) ? "Incluido" : "Origen desconocido") +
          " " +
          (song.ultimoUso || "") +
          (song.mezcla ? " · Mezcla" : ""),
      );
      pending.push({ song, data });
    } catch {
      preview.push(song.archivo + " · No disponible");
    }
  }
  for (const song of history) if (!songs.includes(song)) preview.push(song.archivo + " · Sin archivo");

  return { preview, pending };
}
type Plan = Awaited<ReturnType<typeof previewMigration>>;
export async function migrate(
  rep: Repertoire,
  plan: Plan | null,
  replace: (
    path: string,
    previous: ReturnType<typeof settings>,
    current: ReturnType<typeof settings>,
  ) => boolean,
) {
  if (!plan) return;
  const { pending } = plan;
  for (const { song, data } of pending) {
    const old = { ...song };
    if (old.ultimoUso && Number.isFinite(Date.parse(old.ultimoUso)))
      old.ultimoUso = new Date(old.ultimoUso).toISOString();
    const result = await rep.add(song.archivo.slice(5), data, { legacy: old });
    if (result.existing && (old.ultimoUso || old.mezcla || old.pista || old.velocidad)) {
      const current = settings(recent(result.item));
      if (
        (JSON.stringify({ ...current, ultimoUso: undefined }) !==
          JSON.stringify({ ...settings(old), ultimoUso: undefined }) ||
          current.ultimoUso !== old.ultimoUso) &&
        replace(song.archivo, settings(old), current)
      )
        await rep.practice(result, old);
    }
  }
  await rep.open();
}
