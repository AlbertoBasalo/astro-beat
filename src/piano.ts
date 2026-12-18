import type { Player } from "./player";

export class Piano {
  private context?: AudioContext;
  private next = 0;
  private voices = new Set<OscillatorNode>();

  async enable() {
    this.context ??= new AudioContext();
    await this.context.resume();
  }

  stop() {
    for (const voice of this.voices) voice.stop();
    this.voices.clear();
  }

  sync(player: Player) {
    this.stop();
    this.next = player.first();
    this.schedule(player);
  }

  // Programar con antelación para que las notas breves no dependan del refresco.
  schedule(player: Player) {
    const ctx = this.context;
    if (!ctx || !player.running) return;
    const now = ctx.currentTime;
    while (this.next < player.notes.length) {
      const note = player.notes[this.next];
      const offset = (note.start - player.position) / player.rate;
      if (offset > .15) break;
      this.next++;
      const end = now + offset + note.duration / player.rate;
      if (end <= now) continue;
      const start = now + Math.max(0, offset);
      const frequency = 440 * 2 ** ((note.midi - 69) / 12);
      for (const [multiple, volume, decay] of [[1,.22,1.3],[2,.095,.55],[3,.05,.28],[4,.025,.13]]) {
        if (frequency * multiple >= ctx.sampleRate / 2) continue;
        const voice = ctx.createOscillator();
        const amp = ctx.createGain();
        voice.frequency.value = frequency * multiple;
        amp.gain.setValueAtTime(0, start);
        amp.gain.linearRampToValueAtTime(volume, Math.min(start + .004, end));
        amp.gain.setTargetAtTime(.0001, Math.min(start + .004, end), decay);
        amp.gain.setTargetAtTime(0, end, .012);
        voice.connect(amp).connect(ctx.destination);
        this.voices.add(voice);
        voice.onended = () => this.voices.delete(voice);
        voice.start(start);
        voice.stop(end + .07);
      }
    }
  }
}
