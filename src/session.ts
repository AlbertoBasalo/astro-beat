import { Cadence } from "./cadence";
import { modes, type Mode, type createMix } from "./mix";
import { Player } from "./player";
import { Playback } from "./playback";
import { guide } from "./guide";

const screen = document.querySelector<HTMLElement>("#session")!;
const library = document.querySelector("main")!;
const play = document.querySelector<HTMLButtonElement>("#play")!;
const speed = document.querySelector<HTMLButtonElement>("#cycle")!;
const audio = new Playback();
let muted = false;

export function startSession(song: ReturnType<typeof createMix>, title: string, back: HTMLButtonElement) {
  library.hidden = true;
  screen.hidden = false;
  const player = new Player(song.melody, song.duration);
  player.rate = Number(speed.value) / 100;
  const draw = guide(screen.querySelector("canvas")!, player);
  const counter = screen.querySelector("#cadence")!;
  let meter = new Cadence();
  let frame = 0;
  let closed = false;

  function render() {
    draw();
    const label = meter.label;
    if (counter.textContent !== label) counter.textContent = label;
    play.children[0]!.textContent = player.running ? "Ⅱ" : "▶";
    play.children[1]!.textContent = player.running ? "Pausar" : player.position === player.duration
      ? "Repetir" : player.position ? "Continuar" : "Reproducir";
    const progress = screen.querySelector("progress")!;
    progress.max = player.duration;
    progress.value = player.position;
  }

  function tick(timestamp?: number) {
    if (timestamp !== undefined) meter.sample(timestamp);
    const running = player.running;
    player.update(performance.now());
    if (running && !player.running) audio.stop();
    else if (!muted) audio.schedule(player);
    render();
    if (player.running) frame = requestAnimationFrame(tick);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    if (!player.running) meter.pause();
    audio.stop();
    if (!muted && player.running) audio.sync(player, song.audio[mode]);
    tick();
  }

  async function enable() {
    try {
      await audio.enable();
      screen.querySelector("p")!.textContent = "";
    } catch {
      if (closed) return;
      setMode("Silenciado");
      screen.querySelector("p")!.textContent = "Audio no disponible. Puedes seguir la guía visual.";
    }
  }

  const sound = screen.querySelector<HTMLSelectElement>("#instrument select")!;
  audio.useMidi = sound.value === "midi";
  sound.onchange = () => {
    player.update(performance.now());
    audio.useMidi = sound.value === "midi";
    refresh();
  };

  play.onclick = async () => {
    if (player.running) player.pause(performance.now());
    else {
      if (!muted) await enable();
      if (closed) return;
      if (player.position >= player.duration) meter = new Cadence();
      player.play(performance.now());
    }
    refresh();
  };
  for (const [id, seconds] of [["#rewind", -5], ["#forward", 5]] as const) {
    screen.querySelector<HTMLButtonElement>(id)!.onclick = () => {
      player.seek(seconds, performance.now());
      refresh();
    };
  }
  speed.onclick = () => {
    speed.value = speed.value === "100" ? "90" : speed.value === "90" ? "70" : "100";
    speed.querySelector("output")!.textContent = speed.value + " %";
    meter = new Cadence();
    player.speed(Number(speed.value) / 100, performance.now());
    refresh();
  };
  const mix = screen.querySelector<HTMLButtonElement>("#mix")!;
  mix.querySelector("strong")!.textContent = title.replace(/^Pista seleccionada · /, "");
  let mode: Mode;
  function setMode(next: typeof modes[number]) {
    mode = next;
    muted = mode === "Silenciado";
    mix.querySelector("span")!.textContent = mode;
    mix.querySelector("small")!.hidden = mode !== "Todas las demás" || song.audio[mode].length > 0;
  }
  setMode(muted ? "Silenciado" : "Solo la elegida");
  mix.onclick = async () => {
    const wasMuted = muted;
    setMode(modes[(modes.indexOf(mode) + 1) % modes.length]!);
    if (wasMuted && !muted && player.running) await enable();
    if (closed) return;
    player.update(performance.now());
    refresh();
  };
  screen.querySelector<HTMLButtonElement>("#reset")!.onclick = () => {
    meter = new Cadence();
    player.reset();
    refresh();
  };
  screen.querySelector<HTMLButtonElement>("#back")!.onclick = () => {
    closed = true;
    cancelAnimationFrame(frame);
    audio.stop();
    window.removeEventListener("resize", draw);
    screen.hidden = true;
    library.hidden = false;
    back.focus();
  };
  window.addEventListener("resize", draw);
  render();
  play.focus();
}
