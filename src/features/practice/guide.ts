import { keyboard, type Player } from "../../shared/audio/player";

export function guide(canvas: HTMLCanvasElement, player: Player) {
  const ctx = canvas.getContext("2d")!;
  const style = getComputedStyle(canvas);
  const color = (name: string) => style.getPropertyValue("--ab-" + name).trim();
  const grid = color("border") || "GrayText",
    noteColor = color("accent") || "Highlight",
    primary = color("primary") || "LinkText";
  const dark = matchMedia("(prefers-color-scheme: dark)").matches;
  const whiteKey = color(dark ? "text" : "bg") || (dark ? "CanvasText" : "Canvas");
  const blackKey = color(dark ? "bg" : "text") || (dark ? "Canvas" : "CanvasText");
  const darkNote = `color-mix(in srgb, ${noteColor} 70%, ${primary})`;
  const { keys, whites } = keyboard(player.notes);
  return (light = 0) => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const scale = devicePixelRatio;
    if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const unit = w / whites;
    const depth = Math.min(130, h * 0.29);
    const line = h - depth;
    const pixels = line / 3;
    ctx.fillStyle = grid;
    for (let i = 1; i < whites; i++) ctx.fillRect(i * unit, 0, 1, line);
    const active = new Set<number>();
    for (let i = player.first(); i < player.notes.length; i++) {
      const note = player.notes[i];
      const delta = note.start - player.position;
      if (delta > 3) break;
      if (delta + note.duration <= 0) continue;
      const key = keys.get(note.midi)!;
      const width = unit * (key.black ? 0.46 : 0.78);
      const bottom = line - Math.max(0, delta) * pixels;
      const top = line - (delta + note.duration) * pixels;
      if (delta <= 0) active.add(note.midi);
      ctx.fillStyle = key.black ? darkNote : noteColor;
      ctx.beginPath();
      const height = Math.max(3, bottom - top);
      ctx.roundRect(key.center * unit - width / 2, bottom - height, width, height, 4);
      ctx.fill();
    }
    ctx.fillStyle = grid;
    ctx.fillRect(0, line, w, depth);
    for (const black of [false, true]) {
      for (const [midi, key] of keys) {
        if (key.black !== black) continue;
        const x = key.center * unit;
        const width = unit * (black ? 0.58 : 1);
        ctx.fillStyle = active.has(midi) ? noteColor : black ? blackKey : whiteKey;
        ctx.beginPath();
        ctx.roundRect(x - width / 2 + 0.75, line, Math.max(1, width - 1.5), depth * (black ? 0.62 : 1), 3);
        ctx.fill();
        if (midi % 12 === 0 && unit >= 18) {
          ctx.fillStyle = blackKey;
          ctx.font = "bold " + Math.min(16, unit * 0.55) + "px system-ui";
          ctx.textAlign = "center";
          ctx.fillText("C" + (midi / 12 - 1), x, h - 9);
        }
      }
    }
    if (light) {
      ctx.fillStyle = primary;
      ctx.globalAlpha = light;
      ctx.fillRect(0, line - 6, w, 6);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = primary;
    ctx.fillRect(0, line - 2, w, 2);
  };
}
