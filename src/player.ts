import type { Note } from "./midi";

export class Player {
  position = 0;
  rate = 1;
  running = false;
  private previous = 0;
  readonly duration: number;

  constructor(public notes: Note[], duration?: number) {
    const last = notes.at(-1)!;
    this.duration = duration ?? last.start + last.duration;
  }

  play(now: number) {
    if (this.position >= this.duration) this.position = 0;
    this.previous = now;
    this.running = true;
  }

  update(now: number) {
    if (!this.running || now <= this.previous) return;
    this.position = Math.min(this.duration, this.position + (now - this.previous) * this.rate / 1000);
    this.previous = now;
    if (this.position >= this.duration) this.running = false;
  }

  pause(now: number) {
    this.update(now);
    this.running = false;
  }

  speed(rate: number, now: number) {
    this.update(now);
    this.rate = Math.max(.25, Math.min(1, rate));
  }

  seek(seconds: number, now: number) {
    this.update(now);
    this.position = Math.max(0, Math.min(this.duration, this.position + seconds));
    if (this.position === this.duration) this.running = false;
  }

  reset() {
    this.running = false;
    this.position = 0;
  }

  // Las notas no se solapan. Buscar la primera que todavía no ha terminado.
  first(notes = this.notes) {
    let lo = 0, hi = notes.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      const n = notes[mid];
      if (n.start + n.duration <= this.position) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }
}

export function keyboard(notes: Note[]) {
  let low = 127, high = 0;
  for (const { midi } of notes) {
    low = Math.min(low, midi);
    high = Math.max(high, midi);
  }
  const start = Math.floor(low / 12) * 12;
  const end = Math.min(127, Math.floor(high / 12) * 12 + 11);
  const keys = new Map<number, { center: number; black: boolean }>();
  let whites = 0;
  for (let midi = start; midi <= end; midi++) {
    const black = [1,3,6,8,10].includes(midi % 12);
    keys.set(midi, { center: whites + (black ? 0 : .5), black });
    if (!black) whites++;
  }
  return { keys, whites };
}
