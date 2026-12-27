import { manualTrack, type TrackReason } from "../midi/midi";
import type { Level } from "../audio/mix";
type Candidate = { reason: TrackReason; difficulty?: number; notes?: unknown[] };

// La beta 8 guardaba practice=true también en las filas sin casilla.
export function includedInPractice(track: Candidate, level?: Level) {
  return (
    level?.practice !== false && (!track.reason || (manualTrack(track.reason) && level?.manual === true))
  );
}

export function playableOrder(tracks: Candidate[], levels?: Level[]) {
  const fragment = (i: number) => Number((tracks[i].notes?.length ?? 4) < 4);
  return tracks
    .map((_, i) => i)
    .filter((i) => includedInPractice(tracks[i], levels?.[i]))
    .sort(
      (a, b) =>
        Number(!!tracks[a].reason) - Number(!!tracks[b].reason) ||
        fragment(a) - fragment(b) ||
        (tracks[a].difficulty ?? 0) - (tracks[b].difficulty ?? 0),
    );
}

export function firstPlayable(tracks: Candidate[], saved?: number, levels?: Level[]) {
  const available = playableOrder(tracks, levels);
  return saved && available.includes(saved - 1) ? saved - 1 : (available[0] ?? -1);
}
