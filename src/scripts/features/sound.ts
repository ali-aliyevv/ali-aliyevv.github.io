// Opt-in sound: a soft ambient pad whose chord follows the section in view, plus UI blips.
// All of it is synthesised with the Web Audio API; nothing plays until the visitor turns it on.
import { $$, closest } from '../core/dom';
import { tx } from '../core/i18n';
import { toast } from './toast';

const CHORDS: Record<string, readonly number[]> = {
  top: [110, 164.81, 220, 329.63],
  experience: [87.31, 130.81, 174.61, 261.63],
  projects: [130.81, 196, 261.63, 392],
  story: [92.5, 138.59, 185, 277.18],
  skills: [98, 146.83, 196, 293.66],
  education: [82.41, 123.47, 164.81, 246.94],
  contact: [110, 164.81, 246.94, 329.63],
};
const chord = (id: string): readonly number[] => CHORDS[id] ?? CHORDS.top!;

let ac: AudioContext | null = null;
let out: GainNode | null = null;
let on = false;
let pad: { g: GainNode; lfo: OscillatorNode; os: OscillatorNode[] } | null = null;
let lastHover = 0;
let section = 'top';

function init(): boolean {
  if (ac) return true;
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return false;
  try {
    ac = new A();
    const cp = ac.createDynamicsCompressor();
    cp.connect(ac.destination);
    out = ac.createGain();
    out.gain.value = 1e-4;
    out.connect(cp);
    return true;
  } catch {
    ac = null;
    return false;
  }
}

function tone(f: number, d: number, type: OscillatorType = 'sine', v = 0.04, f2 = 0, dl = 0): void {
  if (!on || !ac || !out) return;
  const t = ac.currentTime + dl, o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(1e-4, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.012);
  g.gain.exponentialRampToValueAtTime(1e-4, t + d);
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + d + 0.05);
}

function noise(d: number, f0: number, f1: number, v: number): void {
  if (!on || !ac || !out) return;
  const t = ac.currentTime, n = Math.max(1, Math.floor(ac.sampleRate * d)), b = ac.createBuffer(1, n, ac.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource();
  s.buffer = b;
  const f = ac.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 1.4;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + d);
  const g = ac.createGain();
  g.gain.setValueAtTime(1e-4, t);
  g.gain.exponentialRampToValueAtTime(v, t + d * 0.4);
  g.gain.exponentialRampToValueAtTime(1e-4, t + d);
  s.connect(f);
  f.connect(g);
  g.connect(out);
  s.start(t);
  s.stop(t + d);
}

function padOn(): void {
  if (pad || !ac || !out) return;
  const f = ac.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 620;
  f.Q.value = 0.5;
  const g = ac.createGain();
  g.gain.value = 1e-4;
  f.connect(g);
  g.connect(out);
  const lfo = ac.createOscillator(), lg = ac.createGain();
  lfo.frequency.value = 0.07;
  lg.gain.value = 240;
  lfo.connect(lg);
  lg.connect(f.frequency);
  lfo.start();
  const ctx = ac;
  const os = chord(section).map((fr, i) => {
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.type = i % 2 ? 'sine' : 'triangle';
    o.frequency.value = fr;
    o.detune.value = i % 2 ? 6 : -6;
    og.gain.value = i ? 0.28 : 0.45;
    o.connect(og);
    og.connect(f);
    o.start();
    return o;
  });
  g.gain.setTargetAtTime(0.06, ac.currentTime, 1.4);
  pad = { g, lfo, os };
}

function padOff(): void {
  if (!pad || !ac) return;
  const p = pad;
  pad = null;
  p.g.gain.setTargetAtTime(1e-4, ac.currentTime, 0.35);
  setTimeout(() => {
    try {
      p.os.forEach((o) => o.stop());
      p.lfo.stop();
    } catch {
      /* already stopped */
    }
  }, 1800);
}

export const SND = {
  get on(): boolean {
    return on;
  },
  /** Turns sound on or off; returns whether it is on. */
  set(v: boolean): boolean {
    if (v) {
      if (!init() || !ac || !out) return false;
      try {
        void ac.resume();
      } catch {
        /* resume can throw before a user gesture */
      }
      on = true;
      out.gain.cancelScheduledValues(ac.currentTime);
      out.gain.setTargetAtTime(0.8, ac.currentTime, 0.15);
      padOn();
      tone(660, 0.22, 'sine', 0.05);
      tone(990, 0.3, 'sine', 0.035, 0, 0.08);
    } else if (on && ac && out) {
      tone(560, 0.2, 'sine', 0.04, 380);
      on = false;
      padOff();
      out.gain.setTargetAtTime(1e-4, ac.currentTime, 0.3);
    }
    return on;
  },
  hover(): void {
    const n = performance.now();
    if (!on || n - lastHover < 80) return;
    lastHover = n;
    tone(1500 + Math.random() * 250, 0.05, 'sine', 0.014);
  },
  click: () => tone(900, 0.07, 'triangle', 0.03, 640),
  /** The pad glides to the chord of the section in view. */
  section(id: string): void {
    section = id;
    if (!on || !pad || !ac) return;
    const c = chord(id), t = ac.currentTime;
    pad.os.forEach((o, i) => o.frequency.setTargetAtTime(c[i] ?? 110, t, 0.5));
    noise(0.8, 280, 2200, 0.03);
  },
  open(): void {
    tone(520, 0.16, 'sine', 0.04, 780);
    tone(1040, 0.24, 'sine', 0.022, 0, 0.06);
  },
  close: () => tone(760, 0.14, 'sine', 0.03, 460),
  key: () => tone(2300 + Math.random() * 500, 0.025, 'triangle', 0.008),
  ok(): void {
    tone(880, 0.12, 'sine', 0.04);
    tone(1320, 0.2, 'sine', 0.03, 0, 0.09);
  },
  err: () => tone(220, 0.2, 'triangle', 0.035, 150),
  whoosh: () => noise(0.9, 220, 3600, 0.05),
  warp(): void {
    noise(2.3, 90, 5200, 0.08);
    tone(90, 2.1, 'sawtooth', 0.016, 900);
  },
  /** Pauses audio while the tab is hidden. */
  visibility(hidden: boolean): void {
    if (!ac) return;
    try {
      if (hidden) void ac.suspend();
      else if (on) void ac.resume();
    } catch {
      /* ignore */
    }
  },
};

/** Flips sound on/off from any sound button, the palette or the terminal. */
export function toggleSound(): boolean {
  const want = !SND.on, v = SND.set(want);
  for (const b of $$('[data-snd]')) b.setAttribute('aria-pressed', String(v));
  toast(want && !v ? tx('sndNo') : v ? tx('sndOn') : tx('sndOff'));
  return v;
}

/** Hover and click blips for every link and button, and pausing while the tab is hidden. */
export function initSoundEffects(): void {
  document.addEventListener('visibilitychange', () => SND.visibility(document.hidden));
  let hovered: Element | null = null;
  document.addEventListener('pointerover', (e) => {
    const a = closest<Element>(e, 'a,button,[role=option]');
    if (a !== hovered) {
      hovered = a;
      if (a) SND.hover();
    }
  });
  document.addEventListener('click', (e) => {
    if (closest(e, 'a,button')) SND.click();
  }, true);
}

/** The sound buttons in the nav and the menu. */
export function bindSoundButtons(): void {
  for (const b of $$('[data-snd]')) b.addEventListener('click', toggleSound);
}
