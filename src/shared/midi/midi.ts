export type Note = {
  midi: number;
  start: number;
  duration: number;
  channel?: number;
  velocity?: number;
  gain?: number;
  program?: number;
};
export type TrackReason = "" | "empty" | "invalid" | "overlap" | "percussion";
export const reasonLabel: Record<TrackReason, string> = {
  "": "",
  empty: "Sin notas",
  invalid: "Datos inválidos",
  overlap: "Notas solapadas",
  percussion: "Percusión o efectos",
};
export type Track = { name: string; notes: Note[]; reason: TrackReason; guide?: Note[]; difficulty?: number };

export function manualTrack(reason: TrackReason) {
  return reason === "overlap" || reason === "percussion";
}

export function validate(notes: Note[]): TrackReason {
  if (!notes.length) return "empty";
  if (
    notes.some(
      (n) =>
        !Number.isInteger(n.midi) ||
        n.midi < 0 ||
        n.midi > 127 ||
        !Number.isFinite(n.start) ||
        n.start < 0 ||
        !Number.isFinite(n.duration) ||
        n.duration <= 0,
    )
  )
    return "invalid";
  return "";
}

class Reader {
  pos = 0;
  constructor(readonly bytes: Uint8Array) {}
  get remaining() {
    return this.bytes.length - this.pos;
  }
  take(size: number) {
    if (size > this.remaining) throw Error("MIDI incompleto");
    this.pos += size;
    return this.bytes.subarray(this.pos - size, this.pos);
  }
  number(size = 1) {
    return this.take(size).reduce((value, byte) => value * 256 + byte, 0);
  }
  variable() {
    let value = 0;
    for (let i = 0; i < 4; i++) {
      const byte = this.number();
      value = value * 128 + (byte & 127);
      if (byte < 128) return value;
    }
    throw Error("Longitud inválida");
  }
  chunk(tag: string) {
    if (String.fromCharCode(...this.take(4)) !== tag) throw Error("Bloque inválido");
    return new Reader(this.take(this.number(4)));
  }
}

type Tempo = { tick: number; micros: number };

type Program = { tick: number; order: number; value: number };

function programAt(changes: Program[], tick: number, order: number) {
  let lo = 0,
    hi = changes.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    const change = changes[mid];
    if (change.tick < tick || (change.tick === tick && change.order < order)) lo = mid + 1;
    else hi = mid;
  }
  return changes[lo - 1]?.value ?? 0;
}

type EventVisitor = (start: number, status: number, data: number, end: number) => void;

function readTrack(input: Reader, tempos: Tempo[], programs: Program[][], visit?: EventVisitor) {
  let tick = 0,
    status = 0,
    name = "";
  const errors = Array<TrackReason>(16).fill("");
  const active = new Map<number, { begin: number; order: number; velocity: number }>();
  const events: {
    midi: number;
    channel: number;
    velocity: number;
    begin: number;
    order: number;
    end: number;
  }[] = [];
  while (input.remaining) {
    tick += input.variable();
    const start = input.pos;
    const first = input.number();
    if (first >= 128) status = first;
    else {
      if (!status) throw Error("Evento sin estado");
      input.pos--;
    }
    if (status === 255) {
      status = 0;
      const type = input.number();
      const data = input.take(input.variable());
      visit?.(start, 255, start + 1, input.pos);
      if (type === 3) name = new TextDecoder().decode(data).trim();
      if (type === 81) {
        const micros = new Reader(data).number(3);
        if (!micros || data.length !== 3) throw Error("Tempo inválido");
        tempos.push({ tick, micros });
      }
      if (type === 47) {
        if (data.length || input.remaining) throw Error("Fin de pista inválido");
        for (const key of active.keys()) errors[key >> 7] = "invalid";
        return { name, events, errors };
      }
      continue;
    }
    if (status === 240 || status === 247) {
      input.take(input.variable());
      visit?.(start, status, start + 1, input.pos);
      status = 0;
      continue;
    }
    const kind = status >> 4;
    if (kind === 15) throw Error("Evento inválido");
    const midi = input.number();
    const velocity = kind === 12 || kind === 13 ? 0 : input.number();
    visit?.(start, status, first >= 128 ? start + 1 : start, input.pos);
    if (midi > 127 || velocity > 127) errors[status & 15] = "invalid";
    const order = input.bytes.byteOffset + input.pos;
    const channel = status & 15;
    if (kind === 12 && midi < 128) programs[channel].push({ tick, order, value: midi });
    if (kind !== 8 && kind !== 9) continue;
    const key = channel * 128 + midi;
    if (kind === 9 && velocity) {
      if (active.has(key)) errors[channel] ||= "overlap";
      active.set(key, { begin: tick, order, velocity });
    } else {
      const attack = active.get(key);
      if (attack) events.push({ midi, channel, ...attack, end: tick });
      active.delete(key);
    }
  }
  throw Error("Falta el fin de pista");
}

function timeline(tempos: Tempo[], division: number) {
  const segments = [{ tick: 0, seconds: 0, rate: 0.5 / division }];
  const at = (tick: number) => {
    let low = 0,
      high = segments.length;
    while (low + 1 < high) {
      const mid = Math.floor((low + high) / 2);
      if (segments[mid].tick <= tick) low = mid;
      else high = mid;
    }
    const segment = segments[low];
    return segment.seconds + (tick - segment.tick) * segment.rate;
  };
  for (const { tick, micros } of tempos.sort((a, b) => a.tick - b.tick))
    segments.push({ tick, seconds: at(tick), rate: micros / 1e6 / division });
  return at;
}

export function readMidi(buffer: ArrayBuffer): Track[] {
  const file = new Reader(new Uint8Array(buffer));
  const header = file.chunk("MThd");
  const format = header.number(2),
    count = header.number(2),
    division = header.number(2);
  if (format > 1 || !count || (!format && count !== 1) || !division || division >= 32768)
    throw Error("Formato MIDI no compatible");
  const tempos: Tempo[] = [];
  const programs = Array.from({ length: 16 }, (): Program[] => []);
  const tracks = Array.from({ length: count }, () => readTrack(file.chunk("MTrk"), tempos, programs));
  for (const changes of programs) changes.sort((a, b) => a.tick - b.tick);
  const seconds = timeline(tempos, division);
  const parts = tracks.flatMap(({ name, events, errors }) => {
    const channels = [...new Set(events.map((e) => e.channel))].sort((a, b) => a - b);
    if (format !== 0 || channels.length < 2) return [{ name, events, reason: errors.find(Boolean) ?? "" }];
    return channels.map((channel) => ({
      name: (name ? name + " · " : "") + "Canal " + (channel + 1),
      events: events.filter((e) => e.channel === channel),
      reason: errors[channel],
    }));
  });
  return parts.map(({ name, events, reason }) => {
    events.sort((a, b) => a.begin - b.begin || a.order - b.order);
    const notes = events.map(({ midi, channel, velocity, begin, order, end }) => ({
      midi,
      channel,
      velocity,
      program: programAt(programs[channel], begin, order),
      start: seconds(begin),
      duration: seconds(end) - seconds(begin),
    }));
    reason ||= validate(notes);
    if (!reason && notes.some((n) => n.channel === 9 || n.program >= 112)) reason = "percussion";
    let guide: Note[] | undefined;
    for (let i = 1; !reason && i < events.length; i++) {
      const prev = events[i - 1],
        next = events[i];
      if (next.begin >= prev.end) continue;
      const overlap = seconds(prev.end) - seconds(next.begin);
      if (next.begin === prev.begin || next.end <= prev.end || overlap > 0.07 + 1e-9) {
        reason = "overlap";
        break;
      }
      guide ??= notes.slice();
      guide[i - 1] = { ...notes[i - 1], duration: notes[i].start - notes[i - 1].start };
    }
    return {
      name,
      notes,
      reason,
      guide: reason ? undefined : guide,
      difficulty: reason ? undefined : difficulty(notes),
    };
  });
}

function difficulty(notes: Note[]) {
  let low = 127,
    high = 0,
    effort = 0;
  for (const [i, note] of notes.entries()) {
    low = Math.min(low, note.midi);
    high = Math.max(high, note.midi);
    if (!i) continue;
    const previous = notes[i - 1];
    const jump = Math.abs(note.midi - previous.midi);
    const speed = 1 / Math.max(0.05, note.start - previous.start);
    effort += speed * (1 + jump / 5);
  }
  return (high - low) / 12 + effort / Math.max(1, notes.length - 1);
}

export class Practice {
  file = "";
  tracks: Track[] = [];
  selected: number | null = null;
  get melody() {
    if (this.selected === null) return [];
    const track = this.tracks[this.selected];
    return track.guide ?? track.notes;
  }
  async open(file?: Pick<File, "name" | "arrayBuffer">) {
    if (!file) return;
    this.tracks = readMidi(await file.arrayBuffer());
    this.file = file.name;
    this.selected = null;
  }
  select(index: number) {
    const track = this.tracks[index];
    if (track && (!track.reason || manualTrack(track.reason))) this.selected = index;
  }
}

// Reutilizar el lector para que el estado MIDI implícito y los canales coincidan con el visor.
export function exportMidi(
  buffer: ArrayBuffer,
  tracks: Track[],
  volumes: number[],
  excluded: Set<number>,
  kept?: number[],
) {
  const file = new Reader(new Uint8Array(buffer));
  const header = file.chunk("MThd");
  const format = header.number(2),
    count = header.number(2);
  const prefix = file.bytes.slice(0, file.pos);
  const chunks: Uint8Array[] = [];
  const programs = Array.from({ length: 16 }, (): Program[] => []);
  const channels = new Map(tracks.map((t, i) => [t.notes[0]?.channel, i]));
  for (let i = 0; i < count; i++) {
    const input = file.chunk("MTrk");
    const bytes = input.bytes;
    const body: number[] = [];
    let cursor = 0,
      conductor = false;
    const omit = format === 1 && excluded.has(i);
    const copy = (a: number, b: number) => {
      for (let j = a; j < b; j++) body.push(bytes[j]);
    };
    readTrack(input, [], programs, (start, status, data, end) => {
      copy(cursor, start);
      cursor = end;
      const meta = status === 255 ? bytes[data] : -1;
      const timing = [81, 84, 88, 89].includes(meta);
      conductor ||= timing;
      const index = format === 0 ? channels.get(status & 15) : i;
      const skipChannel = status < 240 && index !== undefined && excluded.has(index);
      if ((omit && !timing && meta !== 47) || skipChannel) {
        // Un evento de texto vacío mantiene el delta sin emitir notas ni cambiar el canal.
        body.push(255, 1, 0);
        return;
      }
      body.push(status);
      copy(data, end);
      if (status >> 4 === 9 && bytes[data + 1] && index !== undefined) {
        const volume = volumes[index] ?? 100;
        body[body.length - 1] = volume ? Math.max(1, Math.round((bytes[data + 1] * volume) / 100)) : 0;
      }
    });
    if (omit && !conductor) continue;
    if (format === 1) kept?.push(i);
    const chunk = new Uint8Array(body.length + 8);
    chunk.set([77, 84, 114, 107]);
    new DataView(chunk.buffer).setUint32(4, body.length);
    chunk.set(body, 8);
    chunks.push(chunk);
  }
  if (format === 0)
    tracks.forEach((_, i) => {
      if (!excluded.has(i)) kept?.push(i);
    });
  new DataView(prefix.buffer).setUint16(10, chunks.length);
  const result = new Uint8Array(prefix.length + chunks.reduce((n, c) => n + c.length, 0));
  result.set(prefix);
  let offset = prefix.length;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }
  if (!chunks.length || !readMidi(result.buffer).some((t) => t.notes.length))
    throw Error("La copia necesita al menos una pista con notas.");
  return result;
}
