import type { Editing } from "./editing";
import type { Playback } from "../../shared/audio/playback";
import type { Track } from "../../shared/midi/midi";
import { Player } from "../../shared/audio/player";
import { previewNotes } from "../../shared/audio/mix";
const endOf = (track: Track) => track.notes.reduce((end, n) => Math.max(end, n.start + n.duration), 0);
type Clock = { now: () => number; every: (tick: () => void) => () => void };
export function preview(
  { tracks, levels, excluded }: Editing,
  audio: Pick<Playback, "enable" | "stop" | "sync" | "schedule">,
  paint: () => void,
  failed: () => void,
  clock: Clock,
) {
  const duration = tracks.reduce((end, t) => Math.max(end, endOf(t)), 0);
  const player = new Player([], duration);
  let request = 0,
    solo = -1,
    cancel: (() => void) | undefined;
  function stop() {
    request++;
    cancel?.();
    cancel = undefined;
    player.pause(clock.now());
    audio.stop();
    solo = -1;
    paint();
  }
  function sync() {
    if (!player.running) return;
    player.update(clock.now());
    audio.stop();
    audio.sync(player, previewNotes(tracks, levels, excluded, solo));
    paint();
  }
  async function listen(index: number) {
    stop();
    const key = request;
    try {
      await audio.enable();
    } catch {
      if (key === request) failed();
      return;
    }
    if (key !== request) return;
    solo = index;
    const end = solo < 0 ? duration : endOf(tracks[solo]);
    if (solo >= 0) {
      player.position = tracks[solo].notes[0].start;
    }
    player.play(clock.now());
    sync();
    cancel = clock.every(() => {
      player.update(clock.now());
      if (!player.running || player.position >= end) return stop();
      audio.schedule(player);
      paint();
    });
  }
  function jump(position: number) {
    const now = clock.now();
    player.update(now);
    player.seek(position - player.position, now);
    if (!player.running) stop();
    sync();
    paint();
  }

  return {
    player,
    duration,
    get solo() {
      return solo;
    },
    stop,
    sync,
    listen,
    jump,
    halt() {
      stop();
      player.reset();
      paint();
    },
  };
}
