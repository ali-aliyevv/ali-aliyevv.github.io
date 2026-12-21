// Scroll-driven chrome: the progress bar, the nav highlight that slides to the section in
// view, and the timeline beam that lights each job as you pass it.
import { $, $$, req } from '../core/dom';
import { root } from '../core/env';
import { SECTION_IDS } from '../../data/sections';
import { SND } from './sound';

let nav: HTMLElement;
let prog: HTMLElement;
let ind: HTMLElement | null = null;
let links: HTMLAnchorElement[] = [];
let sections: HTMLElement[] = [];
let tlw: HTMLElement | null = null;
let beamEl: HTMLElement | null = null;
let items: HTMLElement[] = [];
let act = 'top';
let shown = '';

/** The id of the section in view. */
export const activeSection = (): string => act;

/** Moves the highlight under the nav link of the section in view (the case study counts as Projects). */
export function setNav(): void {
  let on: HTMLAnchorElement | null = null;
  const id = act === 'story' ? 'projects' : act;
  for (const a of links) {
    const m = a.getAttribute('href') === `#${id}`;
    a.classList.toggle('on', m);
    if (m) on = a;
  }
  if (!ind) return;
  if (on) {
    ind.style.width = `${on.offsetWidth}px`;
    ind.style.transform = `translateX(${on.offsetLeft}px)`;
    ind.style.opacity = '1';
  } else ind.style.opacity = '0';
}

function beam(): void {
  if (!tlw || !beamEl) return;
  const r = tlw.getBoundingClientRect(), line = innerHeight * 0.62, p = Math.min(1, Math.max(0, (line - r.top) / r.height));
  beamEl.style.height = `${(p * 100).toFixed(2)}%`;
  for (const t of items) {
    const node = t.firstElementChild;
    if (node) t.classList.toggle('lit', node.getBoundingClientRect().top < line);
  }
}

function currentSection(): string {
  const mid = innerHeight * 0.5;
  let a = 'top';
  for (const s of sections) if (s.getBoundingClientRect().top < mid) a = s.id;
  return a;
}

/** Runs whenever the scroll position changes (from the main loop). */
export function onScroll(): void {
  const sy = scrollY, max = root.scrollHeight - innerHeight;
  prog.style.transform = `scaleX(${(max > 0 ? Math.min(1, sy / max) : 0).toFixed(4)})`;
  nav.classList.toggle('sc', sy > 40);
  act = currentSection();
  if (act !== shown) {
    shown = act;
    setNav();
    SND.section(act);
  }
  beam();
}

export function initNav(): void {
  nav = req('.nav');
  prog = req('.prog');
  ind = $('.ind');
  links = $$<HTMLAnchorElement>('.links a');
  sections = SECTION_IDS.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
  tlw = $('.tlw');
  beamEl = $('.beam');
  items = $$('.ti');
}
