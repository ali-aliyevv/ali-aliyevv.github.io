// The 60-second guided tour: it scrolls through the page with captions, highlights the key
// cards and runs a demo sweep on the case study. Space pauses, the arrows step, Escape ends it.
import { $, req } from '../core/dom';
import { RM, root } from '../core/env';
import { fill, tx } from '../core/i18n';
import type { UiTextKey } from '../../i18n';
import { closeAll, focusBack, registerOverlay } from '../core/ui';
import { storyDemo } from './case-study';
import { SND } from './sound';
import { toast } from './toast';

interface Step {
  /** caption */
  k: Extract<UiTextKey, `tr${number}`>;
  /** duration, ms */
  d: number;
  /** scroll to the page top */
  top?: boolean;
  /** element to scroll to */
  sel?: string;
  blk?: ScrollLogicalPosition;
  /** highlight that element */
  hl?: boolean;
  /** run the case-study demo sweep */
  fx?: boolean;
}

const STEPS: readonly Step[] = [
  { k: 'tr1', d: 6000, top: true },
  { k: 'tr2', d: 6000, sel: '.stats', blk: 'center', hl: true },
  { k: 'tr3', d: 8000, sel: '#experience' },
  { k: 'tr4', d: 7000, sel: '#projects .p.f', blk: 'center', hl: true },
  { k: 'tr5', d: 7000, sel: '#projects .p.t:has(.chv)', blk: 'center', hl: true },
  { k: 'tr6', d: 8000, sel: '#sm', blk: 'center', fx: true },
  { k: 'tr7', d: 6000, sel: '#skills' },
  { k: 'tr8', d: 6000, sel: '#education' },
  { k: 'tr9', d: 6000, sel: '#contact' },
];

let bar: HTMLElement | null = null;
let cap: HTMLElement, sg: HTMLElement | null, num: HTMLElement, pb: HTMLButtonElement, pv: HTMLButtonElement, mainW: HTMLElement, endW: HTMLElement;
let agL: HTMLElement | null = null, ml: HTMLElement | null = null;
let on = false, i = 0, el = 0, play = false, lt = 0, raf = 0, done = false;
let hl: Element | null = null;
let prev: Element | null = null;

const step = (): Step => STEPS[i]!;

function caption(s: Step): string {
  let t = tx(s.k);
  if (s.k === 'tr2') {
    const r = $('#repoN');
    t = fill(t, { n: r ? r.dataset.count || r.textContent || '' : '25' });
  }
  return t;
}

function paint(): void {
  sg?.querySelectorAll('b').forEach((b, j) => b.style.setProperty('--p', String(j < i ? 1 : j > i ? 0 : Math.min(1, el / step().d).toFixed(3))));
}

function scrollToStep(s: Step): void {
  const behavior: ScrollBehavior = RM ? 'auto' : 'smooth';
  if (s.top) {
    scrollTo({ top: 0, behavior });
    return;
  }
  if (s.sel) $(s.sel)?.scrollIntoView({ behavior, block: s.blk || 'start' });
}

function unhighlight(): void {
  if (hl) {
    hl.classList.remove('thl');
    hl = null;
  }
}

function setPlayButton(): void {
  pb.querySelector('use')?.setAttribute('href', play ? '#i-pause' : '#i-play');
  pb.setAttribute('aria-label', tx(play ? 'tPause' : 'tPlay'));
}

function go(n: number): void {
  storyDemo(null);
  unhighlight();
  i = Math.max(0, Math.min(STEPS.length - 1, n));
  el = 0;
  done = false;
  const s = step();
  scrollToStep(s);
  if (s.hl && s.sel) {
    const e = $(s.sel);
    if (e) {
      e.classList.add('thl');
      hl = e;
    }
  }
  cap.textContent = caption(s);
  num.textContent = `${i + 1} / ${STEPS.length}`;
  pv.disabled = i === 0;
  mainW.hidden = false;
  endW.hidden = true;
  paint();
}

function finish(): void {
  const focused = !!bar && bar.contains(document.activeElement);
  done = true;
  play = false;
  el = step().d;
  paint();
  unhighlight();
  mainW.hidden = true;
  endW.hidden = false;
  setPlayButton();
  if (focused) ml?.focus({ preventScroll: true });
}

function next(): void {
  if (i < STEPS.length - 1) go(i + 1);
  else finish();
}

function frame(now: number): void {
  if (!on) return;
  raf = requestAnimationFrame(frame);
  const dt = Math.min(100, Math.max(0, now - lt));
  lt = now;
  if (!play || done) return;
  el += dt;
  const s = step();
  if (s.fx) {
    const p = (el - 1400) / (s.d - 2200);
    if (p > 0) storyDemo(Math.min(1, p));
  }
  if (el >= s.d) next();
  paint();
}

export function startTour(): void {
  if (!bar) return;
  closeAll();
  on = true;
  play = true;
  done = false;
  prev = document.activeElement;
  if (sg) sg.innerHTML = STEPS.map(() => '<i><b></b></i>').join('');
  bar.hidden = false;
  root.classList.add('touring');
  go(0);
  setPlayButton();
  lt = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(frame);
  pb.focus({ preventScroll: true });
  SND.open();
}

export function stopTour(restore = true): void {
  if (!on || !bar) return;
  on = false;
  play = false;
  cancelAnimationFrame(raf);
  storyDemo(null);
  unhighlight();
  bar.hidden = true;
  root.classList.remove('touring');
  SND.close();
  if (restore) focusBack(prev);
}

function pause(showToast: boolean): void {
  if (!on || !play || done) return;
  play = false;
  setPlayButton();
  if (showToast) toast(tx('tPausedT'));
}

function restart(): void {
  go(0);
  play = true;
  setPlayButton();
  pb.focus({ preventScroll: true });
}

function toggle(): void {
  if (!on) return;
  if (done) {
    restart();
    return;
  }
  play = !play;
  lt = performance.now();
  setPlayButton();
}

/** The tour is running. */
export const tourOn = (): boolean => on;

/** Handles a key while the tour runs; true if it was used. */
export function tourKey(e: KeyboardEvent): boolean {
  if (!on) return false;
  const k = e.key, t = e.target instanceof Element ? e.target : null, inBar = !!t?.closest('#tour');
  if (k === 'Escape') {
    stopTour();
    return true;
  }
  if (t?.closest('input,textarea,select')) return false;
  if (k === ' ' || k === 'Spacebar') {
    if (inBar && t?.closest('button,a')) return false;
    toggle();
    return true;
  }
  if (k === 'ArrowRight') {
    if (!done) next();
    return true;
  }
  if (k === 'ArrowLeft') {
    go(done ? STEPS.length - 1 : i - 1);
    return true;
  }
  // scrolling by hand pauses the tour
  if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End)$/.test(k)) pause(true);
  return false;
}

/** Updates the texts after a language switch. */
export function tourLang(): void {
  if (ml) ml.textContent = tx('mail');
  if (agL) agL.textContent = tx('tAgain');
  if (on) {
    cap.textContent = caption(step());
    setPlayButton();
  }
}

export function initTour(): void {
  const b = $('#tour');
  const onUser = (e: Event): void => {
    if (on && play && !(e.target instanceof Element && e.target.closest('#tour'))) pause(true);
  };
  addEventListener('wheel', onUser, { passive: true });
  addEventListener('pointerdown', onUser, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause(false);
  });
  agL = $('#tAgainL');
  ml = $('#tMail');
  if (!b) return;
  bar = b;
  cap = req('#tCap');
  sg = $('#tSeg');
  num = req('#tNum');
  pb = req<HTMLButtonElement>('#tPlay');
  pv = req<HTMLButtonElement>('#tPrev');
  mainW = req('#tMain');
  endW = req('#tEndW');
  pb.addEventListener('click', toggle);
  pv.addEventListener('click', () => go(i - 1));
  req('#tNext').addEventListener('click', next);
  req('#tX').addEventListener('click', () => stopTour());
  req('#tAgain').addEventListener('click', restart);
  registerOverlay({ isOpen: () => on, close: stopTour }, 4);
}
