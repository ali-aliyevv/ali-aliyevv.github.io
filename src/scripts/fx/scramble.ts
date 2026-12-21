import { RM } from '../core/env';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+=<>/';
/** The newest run per element; an older run stops when a newer one starts. */
const runs = new WeakMap<Element, number>();

/** Decodes `to` through random glyphs, letter by letter. */
export function scramble(el: HTMLElement, to: string, from?: string | null): void {
  if (RM) {
    el.textContent = to;
    return;
  }
  const src = from ?? el.textContent ?? '';
  const n = Math.max(src.length, to.length);
  const q: [a: string, b: string, start: number, end: number][] = [];
  for (let i = 0; i < n; i++) {
    const s = Math.floor(Math.random() * 12);
    q.push([src[i] || '', to[i] || '', s, s + 8 + Math.floor(Math.random() * 16)]);
  }
  const id = (runs.get(el) ?? 0) + 1;
  runs.set(el, id);
  const t0 = performance.now();
  const step = (): void => {
    if (runs.get(el) !== id) return;
    const f = (performance.now() - t0) / 16.7;
    let out = '', done = 0;
    for (const [a, b, s, e] of q) {
      if (f >= e) {
        out += b;
        done++;
      } else if (f >= s) out += b === ' ' ? ' ' : CHARS[Math.floor(Math.random() * CHARS.length)];
      else out += a;
    }
    el.textContent = out;
    if (done < q.length) requestAnimationFrame(step);
  };
  step();
}
