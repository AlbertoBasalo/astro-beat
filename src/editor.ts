import { reasonLabel } from "./midi";
import { StorageError } from "./storage-error";
import {
  createElement,
  Headphones,
  Pause,
  Piano,
  Play,
  Square,
  Trash,
  Undo2,
  Volume1,
  Volume2,
  VolumeX,
  type IconNode,
} from "lucide";
import { isTauri } from "@tauri-apps/api/core";
import { settings, type Repertoire, type Selection } from "./repertoire";
import { files } from "./files";
import {
  describe,
  firstPlayable,
  includedInPractice,
  importMidi,
  playableOrder,
  type Library,
  type Recent,
} from "./library";
import { exportMidi, type Track } from "./midi";
import { audible, cycleVolume, inPreview, previewNotes, volumeOf } from "./mix";
import { drawActivity, positionAt } from "./timeline";
import { Playback } from "./playback";
import { Player } from "./player";
import { entryFor } from "./search";

const libraryScreen = document.querySelector("main")!;
const mixer = document.querySelector<HTMLElement>("#editor")!;
const button = (id: string) => mixer.querySelector<HTMLButtonElement>("#" + id)!;
function iconButton(control: HTMLButtonElement, icon: IconNode, label: string, text = "") {
  control.replaceChildren(createElement(icon, { "aria-hidden": "true" }), text);
  control.title = label;
  control.setAttribute("aria-label", label);
}

const audio = new Playback();
const clock = (s: number) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const endOf = (track: Track) => track.notes.reduce((end, n) => Math.max(end, n.start + n.duration), 0);

export function editTracks(
  song: Recent,
  tracks: Track[],
  data: ArrayBuffer,
  library: Library,
  finish: () => void,
  personal?: { rep: Repertoire; target: Selection },
  savePersonal?: () => Promise<void>,
) {
  const title =
    personal?.target.item.nombre ?? entryFor(song.archivo)?.titulo ?? describe(song.archivo).title;
  mixer.querySelector("h2")!.textContent = title;
  const list = mixer.querySelector<HTMLElement>("#strips")!;
  const message = mixer.querySelector<HTMLElement>('[role="status"]')!;
  const seek = mixer.querySelector<HTMLInputElement>(".transport input")!;
  const time = mixer.querySelector("output")!;
  const levels = tracks.map((track, i) => ({
    volume: 100,
    muted: false,
    ...song.mezcla?.[i],
    practice: includedInPractice(track, song.mezcla?.[i]),
  }));
  const excluded = new Set<number>();
  const valid = tracks.map(audible);
  const duration = tracks.reduce((end, t) => Math.max(end, endOf(t)), 0);
  const player = new Player([], duration);
  let solo = -1,
    timer = 0,
    request = 0,
    dirty = false;
  list.replaceChildren();
  const count = () => playableOrder(tracks, levels).length;
  message.textContent = tracks.length + " pistas · " + count() + " para practicar";
  seek.max = String(duration);
  iconButton(button("listen"), Play, "Reproducir mezcla");
  iconButton(button("halt"), Square, "Detener");
  button("listen").disabled = !valid.some(Boolean);
  const sweep = mixer.querySelector<HTMLElement>(".sweep")!;
  const lanes: HTMLCanvasElement[] = [];
  let laneWidth = 0;
  function moveSweep() {
    const x = duration ? (player.position / duration) * laneWidth : 0;
    sweep.style.transform = "translateX(" + x + "px)";
  }
  const theme = matchMedia("(prefers-color-scheme: dark)");
  function redraw() {
    const first = lanes[0];
    if (!first?.clientWidth) return;
    const bounds = first.getBoundingClientRect();
    laneWidth = bounds.width;
    sweep.style.left = bounds.left - list.getBoundingClientRect().left + "px";
    lanes.forEach((lane, i) => drawActivity(lane, valid[i] ? tracks[i].notes : [], duration));
    moveSweep();
  }
  const resize = new ResizeObserver(redraw);
  theme.addEventListener("change", redraw);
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
      current.querySelector("button")!.setAttribute("aria-pressed", "false");
    }
    solo = -1;
    iconButton(button("listen"), Play, "Reproducir mezcla");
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
    try {
      await audio.enable();
    } catch {
      message.textContent = "Audio no disponible.";
      return;
    }
    if (key !== request) return;
    solo = index;
    const end = solo < 0 ? duration : endOf(tracks[solo]);
    if (solo >= 0) {
      player.position = tracks[solo].notes[0].start;
      list.children[solo].classList.add("playing");
      list.children[solo].querySelector("button")!.setAttribute("aria-pressed", "true");
    } else iconButton(button("listen"), Pause, "Pausar");
    player.play(performance.now());
    sync();
    timer = window.setInterval(() => {
      player.update(performance.now());
      if (!player.running || player.position >= end) return stop();
      audio.schedule(player);
      paint();
    }, 40);
  }
  button("listen").onclick = () => (player.running && solo < 0 ? stop() : void listen(-1));
  button("halt").onclick = () => {
    stop();
    player.reset();
    paint();
  };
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
    theme.removeEventListener("change", redraw);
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
    song.mezcla = levels.map((l) => ({ ...l }));
    const fresh = !personal && !library.songs.includes(song);
    if (fresh) library.songs.push(song);
    if (!(await library.saveHistory(savePersonal))) {
      if (fresh) library.songs.splice(library.songs.indexOf(song), 1);
      Object.assign(song, previous);
      message.textContent = "No se pudo guardar la mezcla.";
      return;
    }
    dirty = false;
    message.textContent = "Mezcla guardada · " + count() + " para practicar";
  }
  const version = button("version");
  const own = personal && personal.target.item !== personal.target.arr;
  version.hidden = !personal;
  button("save-levels").textContent = own ? "Guardar" : "Guardar mezcla";
  async function saveVersion(replace: boolean) {
    if (!personal) return;
    const { rep, target } = personal;
    const name = replace
      ? target.item.nombre
      : prompt("Nombre de la versión", target.item.nombre + " · Adaptación")?.trim();
    if (!name) return;
    mixer.inert = true;
    try {
      const kept: number[] = [];
      const bytes = excluded.size
        ? exportMidi(
            data,
            tracks,
            levels.map(() => 100),
            excluded,
            kept,
          )
        : new Uint8Array(data);
      const practice = { ...settings(song), mezcla: excluded.size ? kept.map((i) => levels[i]) : levels };
      if (!replace) practice.ultimoUso = "";
      if (excluded.size) {
        delete practice.pista;
        delete practice.nombrePista;
      }
      try {
        await rep.version(target, name, bytes, practice, replace);
      } catch (e) {
        if (!(e instanceof StorageError && e.code === "conflict")) throw e;
        if (confirm("Cambio externo. ¿Guardar la edición como tema independiente? Cancelar recarga."))
          await rep.add(name + ".mid", bytes, {
            independent: true,
            legacy: { ...practice, archivo: song.archivo },
          });
      }
      close();
    } catch (e) {
      message.textContent = String(e);
    } finally {
      mixer.inert = false;
    }
  }
  version.onclick = () => saveVersion(false);
  button("save-levels").onclick = async () => {
    if (own) return saveVersion(true);
    mixer.inert = true;
    try {
      await save();
    } finally {
      mixer.inert = false;
    }
  };
  button("export").onclick = async () => {
    mixer.inert = true;
    try {
      const copy = exportMidi(data, tracks, levels.map(volumeOf), excluded);
      if (personal) {
        message.textContent = (await personal.rep.io("export", "", copy))
          ? "MIDI exportado."
          : "Exportación cancelada.";
        return;
      }
      const base = song.archivo.slice(5, -4);
      const split = base.lastIndexOf(".");
      const name = split > 0 ? base.slice(0, split) + "-mezcla" + base.slice(split) : base + "-mezcla";
      const path = await importMidi(files, name + ".mid", copy);
      message.textContent = "Copia en Mi repertorio · " + path.slice(5);
      if (!isTauri()) {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([copy], { type: "audio/midi" }));
        link.download = path.slice(5);
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      }
    } catch (e) {
      message.textContent = e instanceof Error ? e.message : "No se pudo exportar la copia.";
    } finally {
      mixer.inert = false;
    }
  };

  tracks.forEach((track, i) => {
    const row = document.createElement("div");
    const name = i + 1 + " · " + (track.name || "Sin nombre");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", name);
    row.innerHTML = "<div><strong></strong><small></small></div>";
    const heading = row.querySelector("strong")!;
    heading.textContent = heading.title = name;
    row.querySelector("small")!.textContent = valid[i] ? "" : reasonLabel[track.reason];
    const lane = document.createElement("canvas");
    lane.className = "lane";
    lane.setAttribute("role", "img");
    lane.setAttribute("aria-label", "Actividad de " + name);
    lane.onclick = (event) => {
      const bounds = lane.getBoundingClientRect();
      jump(positionAt((event.clientX - bounds.left) / bounds.width, duration));
    };
    lanes.push(lane);
    row.append(lane);
    list.append(row);
    if (!valid[i]) {
      row.className = "inactive";
      return;
    }
    const level = levels[i];
    const action = (icon: IconNode, label: string, click: () => void) => {
      const b = document.createElement("button");
      iconButton(b, icon, label);
      b.onclick = click;
      row.append(b);
      return b;
    };
    const listenOnly = action(Headphones, "Solo", () => (solo === i ? stop() : void listen(i)));
    listenOnly.setAttribute("aria-pressed", "false");
    const volume = action(Volume2, "Volumen", () => {
      cycleVolume(level);
      showVolume();
      if (solo === i && !level.volume) stop();
      dirty = true;
      message.textContent = "Mezcla sin guardar";
      sync();
    });
    volume.className = "track-volume";
    function showVolume() {
      const percent = volumeOf(level);
      const speaker = percent === 0 ? VolumeX : percent <= 50 ? Volume1 : Volume2;
      iconButton(volume, speaker, "Volumen " + percent + "% de " + name, percent + "%");
      row.classList.toggle("silent", percent === 0);
      listenOnly.disabled = percent === 0;
    }
    showVolume();
    const omit = action(Trash, "Excluir", () => {
      if (!excluded.delete(i)) excluded.add(i);
      if (personal) dirty = true;
      const removed = excluded.has(i);
      row.classList.toggle("excluded", removed);
      iconButton(omit, removed ? Undo2 : Trash, removed ? "Incluir" : "Excluir");
      omit.setAttribute("aria-pressed", String(removed));
      if (removed && solo === i) stop();
      else if (solo < 0) sync();
    });
    omit.className = "omit";
    omit.setAttribute("aria-pressed", "false");
    const practice = action(Piano, "En práctica", () => {
      level.practice = !level.practice;
      if (track.reason) level.manual = level.practice;
      practice.setAttribute("aria-pressed", String(level.practice));
      dirty = true;
      message.textContent = count() + " para practicar · Cambios sin guardar";
    });
    practice.className = "practice-option";
    practice.setAttribute("aria-pressed", String(level.practice));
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
