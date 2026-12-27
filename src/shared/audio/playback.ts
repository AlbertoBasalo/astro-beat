import type { Note } from "../midi/midi";
import type { Player } from "./player";
import { MidiSynth } from "./synth";

export class Playback {
  useMidi = true;
  private synth?: MidiSynth;
  private context?: AudioContext;
  private output?: DynamicsCompressorNode;
  private notes: Note[] = [];
  private next = 0;
  private voices = new Set<OscillatorNode>();

  async enable() {
    if (!this.context) {
      this.synth = new MidiSynth();
      this.context = this.synth.context;
      this.output = this.context.createDynamicsCompressor();
      this.output.threshold.value = -10;
      this.output.connect(this.context.destination);
    }
    await this.context.resume();
  }

  stop() {
    this.synth?.stop();
    for (const voice of this.voices) voice.stop();
    this.voices.clear();
  }

  sync(player: Player, notes: Note[]) {
    this.notes = notes;
    // Con acordes, una nota anterior puede durar más que varias posteriores.
    this.next = notes.findIndex((n) => n.start + n.duration > player.position);
    if (this.next < 0) this.next = notes.length;
    this.schedule(player);
  }

  // Programar con antelación para que las notas breves no dependan del refresco.
  schedule(player: Player) {
    const ctx = this.context;
    if (!ctx || !player.running) return;
    const now = ctx.currentTime;
    while (this.next < this.notes.length) {
      const note = this.notes[this.next];
      const offset = (note.start - player.position) / player.rate;
      if (offset > 0.15) break;
      this.next++;
      const end = now + offset + note.duration / player.rate;
      if (end <= now) continue;
      const start = now + Math.max(0, offset);
      if (this.useMidi) {
        this.synth!.play(note, start, end);
        continue;
      }
      const frequency = 440 * 2 ** ((note.midi - 69) / 12);
      for (const [multiple, volume, decay] of [
        [1, 0.22, 1.3],
        [2, 0.095, 0.55],
        [3, 0.05, 0.28],
        [4, 0.025, 0.13],
      ]) {
        if (frequency * multiple >= ctx.sampleRate / 2) continue;
        const voice = ctx.createOscillator();
        const amp = ctx.createGain();
        voice.frequency.value = frequency * multiple;
        amp.gain.setValueAtTime(0, start);
        amp.gain.linearRampToValueAtTime(volume * (note.gain ?? 1), Math.min(start + 0.004, end));
        amp.gain.setTargetAtTime(0.0001, Math.min(start + 0.004, end), decay);
        amp.gain.setTargetAtTime(0, end, 0.012);
        voice.connect(amp).connect(this.output!);
        this.voices.add(voice);
        voice.onended = () => this.voices.delete(voice);
        voice.start(start);
        voice.stop(end + 0.07);
      }
    }
  }
}
