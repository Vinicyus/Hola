import { Injectable, isDevMode, signal } from '@angular/core';
import { Preferences } from '../learning/practice';
import { Result, unaided } from '../learning/grading';

@Injectable({ providedIn: 'root' })
export class PracticeAudio {
  private clips?: Record<string, [path: string, start: number, end: number]>;
  private async clip(id: string) {
    if (isDevMode()) {
      const response = await fetch('/audio/' + id + '.mp3');
      if (!response.ok) throw new Error('Missing clip');
      return response.arrayBuffer();
    }
    if (!this.clips) {
      const index = await fetch('/audio/clips.json');
      if (!index.ok) throw new Error('Missing pronunciation index');
      this.clips = (await index.json()) as Record<string, [string, number, number]>;
    }
    const [path, start, end] = this.clips[id];
    const response = await fetch(path);
    if (!response.ok) throw new Error('Missing pronunciation group');
    return (await response.arrayBuffer()).slice(start, end);
  }
  readonly playing = signal(false);
  readonly unavailable = signal(false);
  private context?: AudioContext;
  private current?: AudioBufferSourceNode;
  private generation = 0;

  stop() {
    this.generation++;
    this.current?.stop();
    this.current = undefined;
    this.playing.set(false);
    this.unavailable.set(false);
  }
  feedback(id: string, result: Result, settings: Preferences) {
    if (settings.sounds || settings.autoplay)
      void this.play(id, settings.autoplay, settings.sounds ? result : undefined);
  }
  replay(id: string) {
    void this.play(id, true);
  }
  private async play(id: string, speak: boolean, result?: Result) {
    this.stop();
    const generation = this.generation;
    try {
      const ctx = (this.context ??= new AudioContext());
      if (ctx.state !== 'running') await ctx.resume();
      if (generation !== this.generation) return;
      const start = ctx.currentTime;
      if (result) {
        const tones = unaided(result)
          ? [523, 784]
          : result.outcome === 'incorrect'
            ? [392, 294]
            : [494];
        tones.forEach((hz, i) => {
          const osc = ctx.createOscillator();
          const level = ctx.createGain();
          const at = start + i * 0.085;
          osc.frequency.value = hz;
          level.gain
            .setValueAtTime(0, at)
            .linearRampToValueAtTime(0.075, at + 0.012)
            .exponentialRampToValueAtTime(0.0001, at + 0.15);
          osc.connect(level).connect(ctx.destination);
          osc.start(at);
          osc.stop(at + 0.16);
        });
      }
      if (!speak) return;
      this.playing.set(true);
      const buffer = await ctx.decodeAudioData(await this.clip(id));
      if (generation !== this.generation) return;
      const source = ctx.createBufferSource();
      this.current = source;
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.onended = () => {
        if (this.current === source) {
          this.playing.set(false);
          this.current = undefined;
        }
      };
      source.start(Math.max(ctx.currentTime, start + (result ? 0.24 : 0)));
    } catch {
      if (generation === this.generation) {
        this.playing.set(false);
        this.unavailable.set(true);
      }
    }
  }
}
