import TinySynth from "webaudio-tinysynth";
import type { Note } from "../midi/midi";

const percussion = 9;

export class MidiSynth {
  private synth = new TinySynth({ useReverb: 0, quality: 1, voices: 96 });
  readonly context = this.synth.getAudioContext();
  private drumOutput = this.synth.chvol[percussion];

  play(note: Note, start: number, end: number) {
    const channel = note.channel ?? 0;
    this.synth.setProgram(channel, note.program ?? 0);
    this.synth.noteOn(
      channel,
      note.midi,
      Math.max(1, Math.round((note.velocity ?? 90) * (note.gain ?? 1))),
      start,
    );
    if (channel !== percussion) this.synth.noteOff(channel, note.midi, end);
  }

  stop() {
    for (let channel = 0; channel < 16; channel++) this.synth.allSoundOff(channel);
    // TinySynth 1.1.3 no incluye la percusión en allSoundOff. Aislar los
    // golpes ya programados sin desconectar la salida de los golpes futuros.
    const buses = this.synth.chvol;
    if (buses[percussion] !== this.drumOutput) buses[percussion].disconnect();
    buses[percussion] = this.context.createGain();
    buses[percussion].connect(this.drumOutput);
  }
}
