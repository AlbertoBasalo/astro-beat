export class Cadence {
  private start?: number;
  private frames = 0;
  private streak = 0;
  longest = 0;
  fps?: number;

  pause() {
    this.start = undefined;
    this.frames = this.streak = 0;
  }

  sample(time: number) {
    if (this.start === undefined) {
      this.start = time;
      return;
    }
    const elapsed = time - this.start;
    this.frames++;
    if (elapsed < 1000) return;
    this.fps = (this.frames * 1000) / elapsed;
    this.streak = this.fps < 55 ? this.streak + elapsed : 0;
    this.longest = Math.max(this.longest, this.streak);
    this.start = time;
    this.frames = 0;
  }

  get label() {
    return this.fps === undefined
      ? "— fps"
      : this.fps.toFixed(1) + " fps · Máx. bajo 55 fps " + (this.longest / 1000).toFixed(1) + " s";
  }
}
