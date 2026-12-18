import { Cadence } from "./cadence";
import type { Note } from "./midi";
import { Player } from "./player";
import { Piano } from "./piano";
import { guide } from "./guide";

const screen = document.querySelector<HTMLElement>("#session")!;
const library = document.querySelector("main")!;
const play = document.querySelector<HTMLButtonElement>("#play")!;
const sound = document.querySelector<HTMLButtonElement>("#sound")!;
const speed = document.querySelector<HTMLInputElement>("#speed")!;
const piano = new Piano();
let muted = false;

export function startSession(notes: Note[], title: string, back: HTMLButtonElement) {
  library.hidden = true;
  screen.hidden = false;
  screen.querySelector("h2")!.textContent = title;
  const player = new Player(notes);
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
    play.textContent = player.running ? "Pausar" : player.position === player.duration
      ? "Repetir" : player.position ? "Continuar" : "Reproducir";
    sound.textContent = muted ? "Activar piano" : "Silenciar";
    screen.querySelector("output")!.textContent = speed.value + " %";
    const progress = screen.querySelector("progress")!;
    progress.max = player.duration;
    progress.value = player.position;
  }

  function tick(timestamp?: number) {
    if (timestamp !== undefined) meter.sample(timestamp);
    player.update(performance.now());
    if (!muted) piano.schedule(player);
    render();
    if (player.running) frame = requestAnimationFrame(tick);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    if (!player.running) meter.pause();
    piano.stop();
    if (!muted && player.running) piano.sync(player);
    tick();
  }

  async function enable() {
    try {
      await piano.enable();
      screen.querySelector("p")!.textContent = "";
    } catch {
      muted = true;
      screen.querySelector("p")!.textContent = "Audio no disponible. Puedes seguir la guía visual.";
    }
  }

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
  sound.onclick = async () => {
    muted = !muted;
    if (!muted) await enable();
    if (closed) return;
    player.update(performance.now());
    refresh();
  };
  speed.oninput = () => {
    meter = new Cadence();
    player.speed(Number(speed.value) / 100, performance.now());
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
    piano.stop();
    window.removeEventListener("resize", draw);
    screen.hidden = true;
    library.hidden = false;
    back.focus();
  };
  window.addEventListener("resize", draw);
  render();
  play.focus();
}
