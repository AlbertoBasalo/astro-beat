import type { Note } from "./midi";

export function positionAt(fraction: number, duration: number) {
  return Math.max(0, Math.min(1, fraction)) * duration;
}

// Todas las pistas comparten la duración del tema. Conservar también los golpes breves.
export function activity(notes: Note[], duration: number, width: number) {
  const peaks = new Uint8Array(width);
  if (!duration) return peaks;
  for (const n of notes) {
    const first = Math.floor(n.start / duration * width);
    const end = Math.min(width, Math.ceil((n.start + n.duration) / duration * width));
    const velocity = n.velocity ?? 90;
    for (let x = first; x < end; x++) peaks[x] = Math.max(peaks[x], velocity);
  }
  return peaks;
}

export function drawActivity(canvas: HTMLCanvasElement, notes: Note[], duration: number) {
  const ratio = window.devicePixelRatio;
  const width = canvas.width = Math.round(canvas.clientWidth * ratio);
  const height = canvas.height = Math.round(canvas.clientHeight * ratio);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = getComputedStyle(canvas).getPropertyValue("--ab-accent").trim();
  activity(notes, duration, width).forEach((velocity, x) => {
    if (!velocity) return;
    const half = Math.round(height * (.08 + .36 * velocity / 127));
    ctx.fillRect(x, Math.round(height / 2) - half, 1, half * 2);
  });
}
