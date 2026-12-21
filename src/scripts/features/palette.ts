// The command palette (Ctrl K / ⌘K): every section, action, extra and link, searchable in
// both languages.
import { req } from '../core/dom';
import { RM } from '../core/env';
import { lang, tk, tx } from '../core/i18n';
import type { UiTextKey } from '../../i18n';
import { esc, norm } from '../core/text';
import { closeAll, focusBack, goTo, lockScroll, openUrl, registerOverlay } from '../core/ui';
import { GITHUB, LINKEDIN, MAIL, PHONE, PHONE_DISPLAY } from '../../data/profile';
import { projects } from '../../data/projects';
import { warp } from '../fx/warp';
import { copyText, cvAvailable, getCV } from './files';
import { setLang } from './language';
import { openResume } from './resume';
import { SND, toggleSound } from './sound';
import { openTerminal } from './terminal';
import { toast } from './toast';
import { startTour } from './tour';
import { weather } from './weather';
import { enterZen } from './zen';

type Group = Extract<UiTextKey, 'gNav' | 'gAct' | 'gFun' | 'gLn'>;

interface Command {
  /** group */
  g: Group;
  /** icon id in the sprite */
  i: string;
  /** title */
  t: string;
  /** hint on the right */
  h?: string;
  /** extra search words */
  k: string;
  run: () => void;
}

let box: HTMLElement;
let q: HTMLInputElement;
let list: HTMLElement;
let items: Command[] = [];
let sel = 0;
let prev: Element | null = null;
let st = false;
let hideTimer = 0;

function commands(): Command[] {
  const go = (id: string) => () => goTo(id), dm = tk('demo'), l = lang();
  const A: Command[] = [
    { g: 'gNav', i: 'i-home', t: tx('home'), k: 'home top start', run: go('top') },
    { g: 'gNav', i: 'i-hash', t: tk('nExp'), k: 'experience work jobs', run: go('experience') },
    { g: 'gNav', i: 'i-hash', t: tk('nProj'), k: 'projects portfolio', run: go('projects') },
    { g: 'gNav', i: 'i-hash', t: `${tk('nStory')} · MagCool Pro`, k: 'story case study magcool model chart hekaye', run: go('story') },
    { g: 'gNav', i: 'i-hash', t: tk('nSk'), k: 'skills stack tech', run: go('skills') },
    { g: 'gNav', i: 'i-hash', t: tk('nEdu'), k: 'education degree certificates', run: go('education') },
    { g: 'gNav', i: 'i-hash', t: tk('nCon'), k: 'contact email phone', run: go('contact') },
    { g: 'gAct', i: 'i-copy', t: tx('cpE'), h: MAIL, k: 'email mail copy', run: () => void copyText(MAIL) },
    { g: 'gAct', i: 'i-copy', t: tx('cpP'), h: PHONE_DISPLAY, k: 'phone telefon number copy', run: () => void copyText(PHONE) },
    { g: 'gAct', i: 'i-mail', t: tx('mail'), k: 'email mail write', run: () => { location.href = `mailto:${MAIL}`; } },
  ];
  if (cvAvailable()) A.push({ g: 'gAct', i: 'i-dl', t: tx('cv'), k: 'cv resume pdf download', run: getCV });
  A.push({ g: 'gAct', i: 'i-print', t: tx('cvMake'), h: 'EN · AZ', k: 'cv resume print one page generate rezume', run: () => openResume(lang()) });
  A.push(
    { g: 'gFun', i: 'i-play', t: tx('tourT'), h: '60s', k: 'tour guide intro tur', run: startTour },
    { g: 'gAct', i: 'i-globe', t: tx('lang'), h: l === 'en' ? 'AZ' : 'EN', k: 'language dil azerbaijani english', run: () => setLang(lang() === 'en' ? 'az' : 'en') },
    { g: 'gAct', i: 'i-snd', t: SND.on ? tx('sOff') : tx('sOn'), k: 'sound audio music', run: toggleSound },
    { g: 'gFun', i: 'i-term', t: tx('term'), h: '`', k: 'terminal console shell cli', run: openTerminal },
    { g: 'gFun', i: 'i-zen', t: tx('zen'), k: 'zen particles play playground', run: () => enterZen() },
    { g: 'gFun', i: 'i-star', t: tx('warp'), k: 'hyperspace warp jump space', run: () => warp(() => enterZen('galaxy')) },
  );
  if (weather.ready()) A.push({ g: 'gFun', i: 'i-wind', t: tx('wxCk'), h: weather.short(), k: 'weather hava wind kulek xezri gilavar baku', run: () => toast(weather.line()) });
  A.push(
    { g: 'gLn', i: 'i-gh', t: 'GitHub', h: '↗', k: 'github code repos', run: () => openUrl(GITHUB) },
    { g: 'gLn', i: 'i-in', t: 'LinkedIn', h: '↗', k: 'linkedin', run: () => openUrl(LINKEDIN) },
  );
  for (const p of projects) {
    const demo = p.demo;
    if (demo) A.push({ g: 'gLn', i: 'i-ext', t: `${p.n} · ${dm}`, h: '↗', k: `demo live ${p.id}`, run: () => openUrl(demo) });
  }
  return A;
}

function render(): void {
  const ws = norm(q.value.trim()).split(/\s+/).filter(Boolean), all = commands();
  items = ws.length
    ? all.filter((it) => {
        const h = norm(`${it.t} ${it.k} ${tx(it.g)}`);
        return ws.every((w) => h.includes(w));
      })
    : all;
  if (sel >= items.length) sel = 0;
  let h = '', g = '';
  items.forEach((it, i) => {
    if (it.g !== g) {
      g = it.g;
      h += `<li class="ck-g" role="presentation">${esc(tx(it.g))}</li>`;
    }
    h += `<li class="ck-i" role="option" id="cko${i}" data-i="${i}" aria-selected="${i === sel}"><svg aria-hidden="true"><use href="#${it.i}"/></svg><span>${esc(it.t)}</span>${it.h ? `<span class="h">${esc(it.h)}</span>` : ''}</li>`;
  });
  list.innerHTML = h || `<li class="ck-e" role="presentation">${esc(tx('none'))}</li>`;
  if (items.length) q.setAttribute('aria-activedescendant', `cko${sel}`);
  else q.removeAttribute('aria-activedescendant');
}

function move(n: number, scroll = true): void {
  if (!items.length) return;
  list.querySelector(`#cko${sel}`)?.setAttribute('aria-selected', 'false');
  sel = (n + items.length) % items.length;
  const e = list.querySelector(`#cko${sel}`);
  if (e) {
    e.setAttribute('aria-selected', 'true');
    if (scroll) e.scrollIntoView({ block: 'nearest' });
  }
  q.setAttribute('aria-activedescendant', `cko${sel}`);
}

function run(i: number): void {
  const it = items[i];
  if (!it) return;
  // the extras open something of their own, so focus stays put for them
  closePalette(it.g !== 'gFun');
  it.run();
}

export function openPalette(): void {
  if (st) return;
  closeAll();
  st = true;
  prev = document.activeElement;
  clearTimeout(hideTimer);
  box.hidden = false;
  q.value = '';
  q.placeholder = tx('ckPh');
  sel = 0;
  render();
  lockScroll(true);
  void box.offsetWidth;
  box.classList.add('open');
  q.focus({ preventScroll: true });
  SND.open();
}

export function closePalette(restore = true): void {
  if (!st) return;
  st = false;
  box.classList.remove('open');
  lockScroll(false);
  clearTimeout(hideTimer);
  hideTimer = window.setTimeout(() => {
    if (!st) box.hidden = true;
  }, RM ? 0 : 280);
  if (restore) focusBack(prev);
  SND.close();
}

export const paletteOpen = (): boolean => st;

const optionOf = (e: Event): HTMLElement | null => (e.target instanceof Element ? e.target.closest<HTMLElement>('.ck-i') : null);

export function initPalette(): void {
  box = req('#cmdk');
  q = req<HTMLInputElement>('#ckq');
  list = req('#ckl');
  q.addEventListener('input', () => {
    sel = 0;
    render();
  });
  q.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      move(sel + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      move(sel - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(sel);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closePalette();
    } else if (e.key === 'Tab') e.preventDefault();
  });
  list.addEventListener('pointermove', (e) => {
    const o = optionOf(e);
    if (o && Number(o.dataset.i) !== sel) move(Number(o.dataset.i), false);
  });
  list.addEventListener('click', (e) => {
    const o = optionOf(e);
    if (o) run(Number(o.dataset.i));
  });
  box.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.hasAttribute('data-x')) closePalette();
  });
  registerOverlay({ isOpen: () => st, close: closePalette }, 1);
}
