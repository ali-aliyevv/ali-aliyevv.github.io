// Facade over the particle engine. three.js is loaded with a dynamic import, so the rest of
// the page is interactive right away; calls made before it is ready are no-ops, except the
// latest text and weather, which are replayed once it starts. Without WebGL the canvas hides.
import { root } from '../../core/env';
import type { ParticleEngine, WeatherFx, ZenShape } from './types';

type Status = 'loading' | 'ready' | 'failed';

let engine: ParticleEngine | null = null;
let status: Status = 'loading';
let pendingText: string | null = null;
let pendingWeather: WeatherFx | null = null;
let settle: (ok: boolean) => void = () => {};
const ready = new Promise<boolean>((r) => {
  settle = r;
});

function fail(): void {
  status = 'failed';
  root.classList.add('nogl');
  settle(false);
}

/** Starts loading three.js and builds the field on the #gl canvas. */
export function loadParticles(opts: { reducedMotion: boolean; startAt: number }): void {
  const canvas = document.getElementById('gl');
  if (!(canvas instanceof HTMLCanvasElement)) {
    fail();
    return;
  }
  import('./engine')
    .then(({ createParticleEngine }) => {
      engine = createParticleEngine(canvas, opts);
      if (!engine) {
        fail();
        return;
      }
      status = 'ready';
      if (pendingText) engine.setText(pendingText);
      if (pendingWeather) engine.weather(pendingWeather);
      settle(true);
    })
    .catch(fail);
}

export const glx = {
  get status(): Status {
    return status;
  },
  /** Resolves true once the field runs, false if it cannot (no WebGL). */
  ready,
  tick(now: number, act: string): void {
    engine?.tick(now, act);
  },
  setText(word: string): void {
    if (engine) engine.setText(word);
    else pendingText = word;
  },
  zen(name: ZenShape | null): void {
    engine?.zen(name);
  },
  drag(dx: number, dy: number): void {
    engine?.drag(dx, dy);
  },
  zoom(f: number): void {
    engine?.zoom(f);
  },
  kick(v: number): void {
    engine?.kick(v);
  },
  weather(o: WeatherFx): void {
    if (engine) engine.weather(o);
    else pendingWeather = { ...pendingWeather, ...o };
  },
  burst(x: number, y: number): void {
    engine?.burst(x, y);
  },
};
