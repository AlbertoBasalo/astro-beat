import type { Note } from "../../shared/midi/midi";

export function positionAt(fraction: number, duration: number) {
  return Math.max(0, Math.min(1, fraction)) * duration;
}

// Todas las pistas comparten la duración del tema. Conservar también los golpes breves.
export function activity(notes: Note[], duration: number, width: number) {
  const peaks = new Uint8Array(width);
  if (!duration) return peaks;
  for (const n of notes) {
    const first = Math.floor((n.start / duration) * width);
    const end = Math.min(width, Math.ceil(((n.start + n.duration) / duration) * width));
    const velocity = n.velocity ?? 90;
    for (let x = first; x < end; x++) peaks[x] = Math.max(peaks[x], velocity);
  }
  return peaks;
}

export function drawActivity(canvas: HTMLCanvasElement, notes: Note[], duration: number) {
  const ratio = window.devicePixelRatio;
  const width = (canvas.width = Math.round(canvas.clientWidth * ratio));
  const height = (canvas.height = Math.round(canvas.clientHeight * ratio));
  const ctx = canvas.getContext("2d")!;
  const style = getComputedStyle(canvas);
  ctx.fillStyle = style.getPropertyValue("--ab-border").trim() || "GrayText";
  ctx.fillRect(0, Math.floor(height / 2), width, 1);
  for (let i = 0; i < 10; i++) ctx.fillRect(Math.round((i * width) / 10), 0, 1, height);
  ctx.fillStyle = style.getPropertyValue("--ab-accent").trim() || "Highlight";
  activity(notes, duration, width).forEach((velocity, x) => {
    if (!velocity) return;
    const half = Math.round(height * (0.08 + (0.36 * velocity) / 127));
    ctx.fillRect(x, Math.round(height / 2) - half, 1, half * 2);
  });
}
