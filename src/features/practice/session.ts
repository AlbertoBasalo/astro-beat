import { listening, type Preferences } from "../../shared/songs/settings";
import { playableOrder } from "../../shared/songs/tracks";
import { Cadence } from "./cadence";
import { modes, type Mode, type Level, createMix } from "../../shared/audio/mix";
import type { Practice } from "../../shared/midi/midi";
import { Player } from "../../shared/audio/player";
import { Playback } from "../../shared/audio/playback";
import { guide } from "./guide";
import { entryCue, trackLabel, trackWait } from "./indicators";

const screen = document.querySelector<HTMLElement>("#session")!;
const library = document.querySelector("main")!;
const play = document.querySelector<HTMLButtonElement>("#play")!;
const speed = document.querySelector<HTMLButtonElement>("#cycle")!;
const audio = new Playback();

export function startSession(
  practice: Practice,
  config: Preferences,
  rate: number | undefined,
  save: (change?: Partial<Preferences>) => void,
  back: () => void,
  levels?: Level[],
) {
  let muted = false;
  speed.value = String(rate ?? config.velocidad);
  speed.querySelector("output")!.textContent = speed.value + " %";
  let song = createMix(practice.tracks, practice.selected!, levels);
  library.hidden = true;
  screen.hidden = false;
  const player = new Player(song.melody, song.duration);
  player.rate = Number(speed.value) / 100;
  const canvas = screen.querySelector("canvas")!;
  let draw = guide(canvas, player);
  const theme = matchMedia("(prefers-color-scheme: dark)");
  const recolor = () => {
    draw = guide(canvas, player);
    render();
  };
  const resize = () => render();
  const picker = screen.querySelector<HTMLElement>("#track-picker")!;
  const select = picker.querySelector("select")!;
  const hint = picker.querySelector("small")!;
  select.replaceChildren();
  const choices = playableOrder(practice.tracks, levels).map((index) => {
    const option = new Option("", String(index));
    select.add(option);
    return { option, track: practice.tracks[index], ...trackLabel(practice.tracks, index) };
  });
  let nextWaitUpdate = 0;
  function updateWaits() {
    nextWaitUpdate = player.position + 0.1 * player.rate;
    for (const { option, track, dot, title, level, count } of choices) {
      const wait = trackWait(track, player);
      const text = [dot + " " + title, wait, count].join(" · ");
      if (option.text === text) continue;
      option.text = text;
      option.setAttribute("aria-label", [title, level, wait, count].join(", "));
    }
  }
  select.onpointerdown = select.onfocus = select.onkeydown = updateWaits;
  select.disabled = select.length < 2;
  picker.querySelector("span")!.textContent = select.disabled ? "Pista" : "Pista ▾";
  function showTrack() {
    const index = practice.selected!;
    select.value = String(index);
    const { dot, level, title } = trackLabel(practice.tracks, index);
    picker.querySelector("strong")!.textContent = dot + " " + title;
    picker.title = title + " · " + level;
  }
  showTrack();
  const counter = screen.querySelector("#cadence")!;
  let meter = new Cadence();
  let frame = 0;
  let closed = false;

  function render() {
    if (!player.running || (document.activeElement === select && player.position >= nextWaitUpdate))
      updateWaits();
    const { text, light } = entryCue(player);
    draw(light);
    if (hint.textContent !== text) {
      hint.textContent = text;
      hint.classList.toggle("waiting", !light && /^\d+$/.test(text));
      hint.classList.toggle("countdown", light > 0);
    }
    if (light) hint.style.setProperty("--light", String(light));
    const label = meter.label;
    if (counter.textContent !== label) counter.textContent = label;
    play.children[0]!.textContent = player.running ? "Ⅱ" : "▶";
    play.children[1]!.textContent = player.running
      ? "Pausar"
      : player.position === player.duration
        ? "Repetir"
        : player.position
          ? "Continuar"
          : "Reproducir";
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
    nextWaitUpdate = 0;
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
  sound.value = config.sonido;
  audio.useMidi = sound.value === "midi";
  sound.onchange = () => {
    player.update(performance.now());
    audio.useMidi = sound.value === "midi";
    save({ sonido: audio.useMidi ? "midi" : "piano" });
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
  for (const [id, seconds] of [
    ["#rewind", -5],
    ["#forward", 5],
  ] as const) {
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
    save({ velocidad: Number(speed.value) });
    refresh();
  };
  const mix = screen.querySelector<HTMLButtonElement>("#mix")!;
  let mode: Mode;
  function setMode(next: (typeof modes)[number]) {
    mode = next;
    muted = mode === "Silenciado";
    mix.querySelector("span")!.textContent = mode;
    mix.querySelector("small")!.hidden = mode !== "Todas las demás" || song.audio[mode].length > 0;
  }
  setMode(
    levels && listening[config.escucha] === "Solo la elegida" && !song.audio["Solo la elegida"].length
      ? "Todas las pistas"
      : listening[config.escucha],
  );
  select.onchange = () => {
    practice.select(Number(select.value));
    save();
    song = createMix(practice.tracks, practice.selected!, levels);
    player.notes = song.melody;
    draw = guide(canvas, player);
    showTrack();
    if (mode === "Todas las pistas" || muted) {
      render();
      return;
    }
    player.update(performance.now());
    refresh();
  };
  mix.onclick = async () => {
    const wasMuted = muted;
    setMode(modes[(modes.indexOf(mode) + 1) % modes.length]!);
    const keys = Object.keys(listening) as Preferences["escucha"][];
    save({ escucha: keys.find((key) => listening[key] === mode)! });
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
    theme.removeEventListener("change", recolor);
    window.removeEventListener("resize", resize);
    screen.hidden = true;
    library.hidden = false;
    back();
  };
  theme.addEventListener("change", recolor);
  window.addEventListener("resize", resize);
  render();
  play.focus();
}
