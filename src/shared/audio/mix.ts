import { manualTrack, validate, type Track, type Note } from "../midi/midi";

export const modes = ["Solo la elegida", "Todas las demás", "Todas las pistas", "Silenciado"] as const;
export type Mode = (typeof modes)[number];

export type Level = { volume: number; muted: boolean; practice?: boolean; manual?: boolean };

export function volumeOf(level: Level) {
  return level.muted ? 0 : level.volume;
}

export function cycleVolume(level: Level) {
  const current = volumeOf(level);
  level.volume = current >= 100 ? 0 : (Math.floor(current / 25) + 1) * 25;
  level.muted = false;
}

export function parseLevels(raw: unknown): Level[] | undefined {
  if (!Array.isArray(raw)) return;
  return raw.map((item) => ({
    volume: Number.isInteger(item?.volume) && item.volume >= 0 && item.volume <= 100 ? item.volume : 100,
    muted: item?.muted === true,
    practice: item?.practice !== false,
    ...(item?.manual === true ? { manual: true } : {}),
  }));
}

export function audible(track: Track) {
  return (!track.reason || manualTrack(track.reason)) && !validate(track.notes);
}

export function adjusted(notes: Note[], level?: Level) {
  if (!level) return notes;
  if (level.muted || !level.volume) return [];
  return level.volume === 100 ? notes : notes.map((n) => ({ ...n, gain: level.volume / 100 }));
}

export function inPreview(level: Level, i: number, excluded: Set<number>, solo: number) {
  return level.volume > 0 && (solo >= 0 ? solo === i : !excluded.has(i) && !level.muted);
}

export function previewNotes(tracks: Track[], levels: Level[], excluded: Set<number>, solo: number) {
  return tracks
    .flatMap((track, i) => {
      if (!inPreview(levels[i], i, excluded, solo) || !audible(track)) return [];
      return adjusted(track.notes, solo === i ? { ...levels[i], muted: false } : levels[i]);
    })
    .sort((a, b) => a.start - b.start);
}

export function createMix(tracks: Track[], selected: number, levels?: Level[]) {
  const original = tracks[selected].notes;
  const melody = tracks[selected].guide ?? original;
  const byTime = (a: Note, b: Note) => a.start - b.start;
  const chosen = adjusted(original, levels?.[selected]);
  let duration = 0;
  const others = tracks
    .flatMap((track, i) => {
      if (!audible(track)) return [];
      for (const n of track.notes) duration = Math.max(duration, n.start + n.duration);
      return i === selected ? [] : adjusted(track.notes, levels?.[i]);
    })
    .sort(byTime);
  const all = [...chosen, ...others].sort(byTime);
  const audio: Record<Mode, Note[]> = {
    "Solo la elegida": chosen,
    "Todas las demás": others,
    "Todas las pistas": all,
    Silenciado: [],
  };
  return { melody, audio, duration };
}
