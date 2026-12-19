import { validate, type Track, type Note } from "./midi";

export const modes = ["Solo la elegida", "Todas las demás", "Todas las pistas", "Silenciado"] as const;
export type Mode = typeof modes[number];

export function createMix(tracks: Track[], selected: number) {
  const original = tracks[selected].notes;
  const melody = tracks[selected].guide ?? original;
  const byTime = (a: Note, b: Note) => a.start - b.start;
  const others = tracks.flatMap((track, i) => {
    if (i === selected || (track.reason && track.reason !== "Notas solapadas" && track.reason !== "Percusión o efectos")) return [];
    return validate(track.notes) ? [] : track.notes;
  }).sort(byTime);
  const all = [...original, ...others].sort(byTime);
  const duration = all.reduce((end, n) => Math.max(end, n.start + n.duration), 0);
  const audio: Record<Mode, Note[]> = {
    "Solo la elegida": original,
    "Todas las demás": others,
    "Todas las pistas": all,
    "Silenciado": [],
  };
  return { melody, audio, duration };
}
