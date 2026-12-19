declare module "webaudio-tinysynth" {
  export default class TinySynth {
    constructor(options: { useReverb: number; quality: number; voices: number });
    getAudioContext(): AudioContext;
    setProgram(channel: number, program: number): void;
    noteOn(channel: number, key: number, velocity: number, time: number): void;
    noteOff(channel: number, key: number, time: number): void;
    allSoundOff(channel: number): void;
    chvol: GainNode[];
  }
}
