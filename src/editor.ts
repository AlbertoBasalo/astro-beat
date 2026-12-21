import { isTauri } from "@tauri-apps/api/core";
import { files } from "./files";
import { describe, firstPlayable, includedInPractice, importMidi, playableOrder, type Library, type Recent } from "./library";
import { exportMidi, type Track } from "./midi";
import { audible, inPreview, previewNotes } from "./mix";
import { drawActivity, positionAt } from "./timeline";
import { Playback } from "./playback";
import { Player } from "./player";
import { entryFor } from "./search";

const libraryScreen = document.querySelector("main")!;
const mixer = document.querySelector<HTMLElement>("#editor")!;
const button = (id: string) => mixer.querySelector<HTMLButtonElement>("#" + id)!;
const audio = new Playback();
const clock = (s: number) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const endOf = (track: Track) => track.notes.reduce((end, n) => Math.max(end, n.start + n.duration), 0);

export function editTracks(song: Recent, tracks: Track[], data: ArrayBuffer, library: Library,
  finish: () => void) {
  const title = entryFor(song.archivo)?.titulo ?? describe(song.archivo).title;
  mixer.querySelector("h2")!.textContent = title;
  const list = mixer.querySelector<HTMLElement>("#strips")!;
  const message = mixer.querySelector<HTMLElement>('[role="status"]')!;
  const seek = mixer.querySelector<HTMLInputElement>(".transport input")!;
  const time = mixer.querySelector("output")!;
  const levels = tracks.map((track, i) => ({
    volume: 100, muted: false, ...song.mezcla?.[i],
    practice: includedInPractice(track, song.mezcla?.[i])
  }));
  const excluded = new Set<number>();
  const valid = tracks.map(audible);
  const duration = tracks.reduce((end, t) => Math.max(end, endOf(t)), 0);
  const player = new Player([], duration);
  let solo = -1, timer = 0, request = 0, dirty = false;
  list.replaceChildren();
  const count = () => playableOrder(tracks, levels).length;
  message.textContent = tracks.length + " pistas · " + count() + " para practicar";
  seek.max = String(duration);
  button("listen").disabled = !valid.some(Boolean);
  const sweep = mixer.querySelector<HTMLElement>(".sweep")!;
  const lanes: HTMLCanvasElement[] = [];
  let laneWidth = 0;
  function moveSweep() {
    const x = duration ? player.position / duration * laneWidth : 0;
    sweep.style.transform = "translateX(" + x + "px)";
  }
  const resize = new ResizeObserver(() => {
    const first = lanes[0];
    if (!first?.clientWidth) return;
    laneWidth = first.clientWidth;
    sweep.style.left = first.offsetLeft + "px";
    lanes.forEach((lane, i) => drawActivity(lane, valid[i] ? tracks[i].notes : [], duration));
    moveSweep();
  });
  function paint() {
    moveSweep();
    tracks.forEach((track, i) => {
      if (!valid[i]) return;
      const active = inPreview(levels[i], i, excluded, solo) && player.sounding(track.notes);
      const row = list.children[i];
      if (row.classList.contains("sounding") === active) return;
      row.classList.toggle("sounding", active);
      row.setAttribute("aria-label", row.querySelector("strong")!.textContent + (active ? " · Sonando" : ""));
    });
    seek.value = String(player.position);
    const text = clock(player.position) + " / " + clock(duration);
    if (time.textContent !== text) {
      time.textContent = text;
      seek.setAttribute("aria-valuetext", text);
    }
  }
  function stop() {
    request++;
    clearInterval(timer);
    player.pause(performance.now());
    audio.stop();
    const current = list.querySelector(".playing");
    if (current) {
      current.classList.remove("playing");
      current.querySelector("button")!.textContent = "▶ Solo";
    }
    solo = -1;
    button("listen").textContent = "▶ Mezcla";
    paint();
  }
  function sync() {
    if (!player.running) return;
    player.update(performance.now());
    audio.stop();
    audio.sync(player, previewNotes(tracks, levels, excluded, solo));
    paint();
  }
  async function listen(index: number) {
    stop();
    const key = request;
    try { await audio.enable(); }
    catch { message.textContent = "Audio no disponible."; return; }
    if (key !== request) return;
    solo = index;
    const end = solo < 0 ? duration : endOf(tracks[solo]);
    if (solo >= 0) {
      player.position = tracks[solo].notes[0].start;
      list.children[solo].classList.add("playing");
      list.children[solo].querySelector("button")!.textContent = "■ Parar";
    } else button("listen").textContent = "Ⅱ Pausar";
    player.play(performance.now());
    sync();
    timer = window.setInterval(() => {
      player.update(performance.now());
      if (!player.running || player.position >= end) return stop();
      audio.schedule(player);
      paint();
    }, 40);
  }
  button("listen").onclick = () => player.running && solo < 0 ? stop() : void listen(-1);
  button("halt").onclick = () => { stop(); player.reset(); paint(); };
  function jump(position: number) {
    const now = performance.now();
    player.update(now);
    player.seek(position - player.position, now);
    if (!player.running) stop();
    sync();
    paint();
  }
  seek.oninput = () => jump(seek.valueAsNumber);

  function close() {
    stop();
    resize.disconnect();
    document.removeEventListener("keydown", onKey);
    mixer.hidden = true;
    libraryScreen.hidden = false;
    finish();
  }
  function leave() {
    if (mixer.inert) return;
    if (!dirty || confirm("¿Salir sin guardar los cambios de mezcla y práctica?")) close();
  }
  function onKey(event: KeyboardEvent) {
    if (event.key !== "Escape" || event.repeat || event.defaultPrevented) return;
    event.preventDefault();
    leave();
  }
  button("leave").onclick = leave;
  async function save() {
    const previous = { mezcla: song.mezcla, pista: song.pista, nombrePista: song.nombrePista };
    if (song.pista && levels[song.pista - 1]?.practice === false) {
      const replacement = firstPlayable(tracks, undefined, levels);
      song.pista = replacement < 0 ? undefined : replacement + 1;
      song.nombrePista = tracks[replacement]?.name;
    }
    song.mezcla = levels.map(l => ({ ...l }));
    const fresh = !library.songs.includes(song);
    if (fresh) library.songs.push(song);
    if (!await library.saveHistory()) {
      if (fresh) library.songs.splice(library.songs.indexOf(song), 1);
      Object.assign(song, previous);
      message.textContent = "No se pudo guardar la mezcla.";
      return;
    }
    dirty = false;
    message.textContent = "Mezcla guardada · " + count() + " para practicar";
  }
  button("save-levels").onclick = async () => {
    mixer.inert = true;
    try { await save(); }
    finally { mixer.inert = false; }
  };
  button("export").onclick = async () => {
    mixer.inert = true;
    try {
      const copy = exportMidi(data, tracks, levels.map(l => l.volume), excluded);
      const base = song.archivo.slice(5, -4);
      const split = base.lastIndexOf(".");
      const name = split > 0 ? base.slice(0, split) + "-mezcla" + base.slice(split) : base + "-mezcla";
      const path = await importMidi(files, name + ".mid", copy);
      message.textContent = "Copia en Mis temas · " + path.slice(5);
      if (!isTauri()) {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([copy], { type: "audio/midi" }));
        link.download = path.slice(5);
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      }
    } catch (e) {
      message.textContent = e instanceof Error ? e.message : "No se pudo exportar la copia.";
    } finally { mixer.inert = false; }
  };

  tracks.forEach((track, i) => {
    const row = document.createElement("div");
    const name = (i + 1) + " · " + (track.name || "Sin nombre");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", name);
    row.innerHTML = '<div><strong></strong><small></small></div>';
    row.querySelector("strong")!.textContent = name;
    row.querySelector("small")!.textContent = valid[i] ? "" : track.reason;
    const lane = document.createElement("canvas");
    lane.className = "lane";
    lane.setAttribute("role", "img");
    lane.setAttribute("aria-label", "Actividad de " + name);
    lane.onclick = event => {
      const bounds = lane.getBoundingClientRect();
      jump(positionAt((event.clientX - bounds.left) / bounds.width, duration));
    };
    lanes.push(lane);
    row.append(lane);
    list.append(row);
    if (!valid[i]) { row.className = "inactive"; return; }
    const level = levels[i];
    const action = (label: string, click: () => void) => {
      const b = document.createElement("button");
      b.textContent = label;
      b.onclick = click;
      row.append(b);
      return b;
    };
    action("▶ Solo", () => solo === i ? stop() : void listen(i));
    function change() {
      dirty = true;
      message.textContent = "Mezcla sin guardar";
      sync();
    }
    const mute = action("Silenciar", () => {
      level.muted = !level.muted;
      mute.setAttribute("aria-pressed", String(level.muted));
      if (solo === i && level.muted) stop();
      change();
    });
    mute.setAttribute("aria-pressed", String(level.muted));
    const slider = document.createElement("input");
    slider.type = "range";
    slider.setAttribute("aria-label", "Volumen de " + name);
    slider.value = String(level.volume);
    const volume = document.createElement("div");
    volume.className = "track-volume";
    const value = document.createElement("span");
    value.setAttribute("aria-hidden", "true");
    function showVolume() {
      value.textContent = level.volume + "%";
      slider.setAttribute("aria-valuetext", value.textContent);
    }
    showVolume();
    volume.append(slider, value);
    let hideValue = 0;
    function revealValue() {
      clearTimeout(hideValue);
      volume.classList.add("adjusting");
      hideValue = window.setTimeout(() => volume.classList.remove("adjusting"), 1200);
    }
    slider.onpointerdown = slider.onpointerup = revealValue;
    slider.oninput = () => {
      level.volume = slider.valueAsNumber;
      showVolume();
      revealValue();
      change();
    };
    row.append(volume);
    const omit = action("Excluir", () => {
      if (!excluded.delete(i)) excluded.add(i);
      const removed = excluded.has(i);
      row.classList.toggle("excluded", removed);
      omit.textContent = removed ? "Incluir" : "Excluir";
      omit.setAttribute("aria-pressed", String(removed));
      if (removed && solo === i) stop();
      else if (solo < 0) sync();
    });
    omit.className = "omit";
    omit.setAttribute("aria-pressed", "false");
    const label = document.createElement("label");
    label.className = "practice-option";
    const choice = document.createElement("input");
    choice.type = "checkbox";
    choice.checked = level.practice;
    choice.setAttribute("aria-label", "Incluir en práctica la pista " + name);
    label.append(choice, "En práctica");
    row.append(label);
    choice.onchange = () => {
      level.practice = choice.checked;
      if (track.reason) level.manual = choice.checked;
      dirty = true;
      message.textContent = count() + " para practicar · Cambios sin guardar";
    };
  });
  paint();
  libraryScreen.hidden = true;
  mixer.hidden = false;
  document.addEventListener("keydown", onKey);
  button("leave").focus();
  mixer.querySelector(".track-scroll")!.scrollTop = 0;
  sweep.hidden = !duration;
  if (lanes.length) {
    resize.observe(list);
    resize.observe(lanes[0]);
  }
}
