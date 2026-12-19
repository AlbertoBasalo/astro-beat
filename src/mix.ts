import { validate, type Track, type Note } from "./midi";

export const modes = ["Solo la elegida", "Todas las demás", "Todas las pistas", "Silenciado"] as const;
export type Mode = typeof modes[number];

export function createMix(tracks: Track[], selected: number) {
  const melody = tracks[selected].notes;
  const byTime = (a: Note, b: Note) => a.start - b.start;
  const others = tracks.flatMap((track, i) => {
    if (i === selected || (track.reason && track.reason !== "Notas solapadas")) return [];
    return validate(track.notes) ? [] : track.notes;
  }).sort(byTime);
  const all = [...melody, ...others].sort(byTime);
  const duration = all.reduce((end, n) => Math.max(end, n.start + n.duration), 0);
  const audio: Record<Mode, Note[]> = {
    "Solo la elegida": melody,
    "Todas las demás": others,
    "Todas las pistas": all,
    "Silenciado": [],
  };
  return { melody, audio, duration };
}
