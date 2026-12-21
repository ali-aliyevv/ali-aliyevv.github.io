// Per-frame touches: the marquee speeds up and skews with scroll velocity, and the giant
// footer name changes weight letter by letter under the pointer (or breathes on touch screens).
import { $, $$ } from '../core/dom';
import { FINE, HAS_IO, RM } from '../core/env';
import { esc } from '../core/text';

let mq: HTMLElement | null = null;
let mqRows: HTMLElement[] = [];
let mqAnims: Animation[] | null = null;
let mqRate = 1, mqSet = 1, mqSkew = 0, vel = 0, prevY = 0;
let giant: HTMLElement | null = null;
let letters: HTMLElement[] = [];
let weights: number[] = [];
let shown: number[] = [];
let giantOn = false;
let ptrX = -1e4, ptrY = -1e4;

/** Wraps each letter of the footer name in a span (again after every language switch). */
export function splitGiant(): void {
  if (!giant) return;
  const s = giant.textContent ?? '';
  giant.innerHTML = Array.from(s).map((ch) => (ch === ' ' ? ' ' : `<span class="gl">${esc(ch)}</span>`)).join('');
  letters = $$('.gl', giant);
  weights = letters.map(() => 700);
  shown = letters.map(() => 0);
}

export function initAmbient(): void {
  mq = $('.mq');
  mqRows = $$('.mq .row');
  giant = $('.giant');
  prevY = scrollY;
  addEventListener('pointermove', (e) => {
    ptrX = e.clientX;
    ptrY = e.clientY;
  }, { passive: true });
  if (HAS_IO && giant && !RM) {
    new IntersectionObserver((es) => {
      for (const e of es) giantOn = e.isIntersecting;
    }).observe(giant);
  }
}

export function ambientTick(now: number): void {
  if (RM) return;
  const dy = scrollY - prevY;
  prevY = scrollY;
  vel += (dy - vel) * 0.18;
  if (mqRows.length && mq) {
    if (!mqAnims) {
      mqAnims = [];
      for (const r of mqRows) {
        const a = r.getAnimations ? r.getAnimations() : [];
        if (a[0]) mqAnims.push(a[0]);
      }
    }
    const t = 1 + Math.max(-3, Math.min(5, vel * 0.1));
    mqRate += (t - mqRate) * 0.1;
    if (Math.abs(mqRate - mqSet) > 0.03) {
      mqSet = mqRate;
      for (const a of mqAnims) {
        if (a.updatePlaybackRate) a.updatePlaybackRate(mqRate);
        else a.playbackRate = mqRate;
      }
    }
    const sk = Math.max(-6, Math.min(6, -vel * 0.12));
    if (Math.abs(sk - mqSkew) > 0.05) {
      mqSkew = sk;
      mq.style.setProperty('--sk', `${sk.toFixed(2)}deg`);
    }
  }
  if (giantOn && letters.length) {
    const rects = FINE ? letters.map((g) => g.getBoundingClientRect()) : null;
    for (let i = 0; i < letters.length; i++) {
      let w: number;
      const r = rects?.[i];
      if (r) {
        const dx = r.left + r.width / 2 - ptrX, dy2 = r.top + r.height / 2 - ptrY;
        w = 330 + 470 * Math.exp(-(dx * dx + dy2 * dy2) / 72200);
      } else w = 560 + 220 * Math.sin(now / 650 - i * 0.6);
      weights[i] = (weights[i] ?? 700) + (w - (weights[i] ?? 700)) * 0.15;
      const v = Math.round((weights[i] ?? 700) / 10) * 10;
      if (v !== shown[i]) {
        shown[i] = v;
        letters[i]!.style.fontWeight = String(v);
      }
    }
  }
}
