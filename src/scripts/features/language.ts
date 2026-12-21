// English / Azerbaijani. The page is rendered in English; elements with data-k="key" get
// their text from the dictionary and data-ka="key" their aria-label. The choice is kept in
// localStorage, and Azerbaijani browsers start in Azerbaijani.
import { $, $$ } from '../core/dom';
import { RM, root } from '../core/env';
import { lang, pageMsg, runLangHooks, setCurrentLang } from '../core/i18n';
import type { Lang, Msg, PageKey } from '../../i18n';
import { glx } from '../fx/particles';
import { scramble } from '../fx/scramble';
import { typeReset } from './hero';
import { setNav } from './nav';

let keyed: HTMLElement[] = [];
let ariaKeyed: HTMLElement[] = [];

const isLang = (v: unknown): v is Lang => v === 'en' || v === 'az';
const inView = (el: Element): boolean => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < innerHeight;
};
/** The HTML for a key (list items for a list), or null for a key the dictionary lacks. */
const html = (k: PageKey, l: Lang): string | null => {
  const v = pageMsg(k, l) as Msg | undefined;
  if (v == null) return null;
  return typeof v === 'string' ? v : v.map((x) => `<li>${x}</li>`).join('');
};

/** Shows the page in a language; `anim` decodes the visible headings through random glyphs. */
function applyLang(l: Lang, anim: boolean): void {
  setCurrentLang(l);
  root.lang = l;
  for (const el of keyed) {
    const v = html(el.dataset.k as PageKey, l);
    if (v == null) continue;
    if (anim && !RM && el.hasAttribute('data-scr') && inView(el)) {
      const tmp = document.createElement('div');
      tmp.innerHTML = v;
      scramble(el, tmp.textContent ?? '');
    } else if (el.innerHTML !== v) el.innerHTML = v;
  }
  $('#l-en')?.setAttribute('aria-pressed', String(l === 'en'));
  $('#l-az')?.setAttribute('aria-pressed', String(l === 'az'));
  try {
    localStorage.setItem('aa-lang', l);
  } catch {
    /* storage blocked */
  }
  glx.setText(String(pageMsg('hello', l)));
  setNav();
  for (const el of ariaKeyed) {
    const m = pageMsg(el.dataset.ka as PageKey, l) as Msg | undefined;
    if (m == null) continue;
    const v = String(m);
    el.setAttribute('aria-label', v);
    // the nav tool buttons show their label as a tooltip
    if (el.classList.contains('tb')) el.dataset.tip = v;
  }
  runLangHooks(l);
}

/** Switches the language (no-op if it is already shown). */
export function setLang(l: string): void {
  if (l !== lang() && isLang(l)) {
    applyLang(l, true);
    typeReset(1600);
  }
}

function startLang(): Lang {
  const nl = (navigator.language || '').toLowerCase(), fromBrowser: Lang = nl.startsWith('az') ? 'az' : 'en';
  let start: string = fromBrowser;
  try {
    start = localStorage.getItem('aa-lang') || fromBrowser;
  } catch {
    /* storage blocked */
  }
  return isLang(start) ? start : 'en';
}

/** Applies the starting language. Call last, once everything that reacts to it is set up. */
export function initLanguage(): void {
  keyed = $$('[data-k]');
  ariaKeyed = $$('[data-ka]');
  applyLang(startLang(), false);
  typeReset(RM ? 0 : 3200);
  $('#l-en')?.addEventListener('click', () => setLang('en'));
  $('#l-az')?.addEventListener('click', () => setLang('az'));
  // redraw the particle word once its font has loaded
  if (glx.status !== 'failed' && document.fonts?.load) {
    document.fonts.load('700 120px Unbounded').then(() => glx.setText(String(pageMsg('hello')))).catch(() => {});
  }
}
