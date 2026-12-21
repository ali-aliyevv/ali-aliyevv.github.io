// A one-page A4 CV in English or Azerbaijani, generated from the same data as the page,
// with the type shrunk until it fits one sheet. Printing the page itself also prints this CV.
import { $, $$ } from '../core/dom';
import { RM } from '../core/env';
import { fill, lang, tk, tt, tx } from '../core/i18n';
import type { Lang } from '../../i18n';
import { esc as E } from '../core/text';
import { closeAll, focusBack, lockScroll, registerOverlay } from '../core/ui';
import { GITHUB, LINKEDIN, LINKEDIN_LABEL, MAIL, PHONE, PHONE_DISPLAY, SITE_HOST, SITE_URL } from '../../data/profile';
import { projects } from '../../data/projects';
import { certificates, degrees, jobs, skillGroups, spokenLanguages } from '../../data/resume';
import { SND } from './sound';
import { toast } from './toast';

/** CSS pixels per millimetre. */
const PX = 96 / 25.4;
const MONTHS: Record<Lang, readonly string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  az: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'],
};

let box: HTMLElement | null = null;
let doc: HTMLElement | null = null;
let sc: HTMLElement | null = null;
let pr: HTMLButtonElement | null = null;
let langButtons: HTMLElement[] = [];
let st = false;
let prev: Element | null = null;
let printed = false;
let hideTimer = 0;

/** Today in Baku (UTC+4 all year), written out by hand because Intl's az locale is patchy. */
function today(l: Lang): string {
  const d = new Date(Date.now() + 144e5);
  return `${d.getUTCDate()} ${MONTHS[l][d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function build(l: Lang): void {
  if (!doc) return;
  const h: string[] = [];
  h.push(`<header class="cv-h"><h1>${E(`${tk('n1', l)} ${tk('n2', l)}`)}</h1><p class="cv-role">${E(tk('role', l))}</p><ul class="cv-ct"><li><a href="mailto:${MAIL}">${MAIL}</a></li><li><a href="tel:${PHONE}">${PHONE_DISPLAY}</a></li><li>${E(tx('cvLoc', l))}</li><li><a href="${LINKEDIN}">${LINKEDIN_LABEL}</a></li><li><a href="${GITHUB}">${GITHUB.replace(/^https:\/\//, '')}</a></li><li><a href="${SITE_URL}">${SITE_HOST}</a></li></ul></header>`);
  h.push(`<p class="cv-sum">${E(tk('lede', l))}</p><div class="cv-cols"><div class="cv-main"><section><h2>${E(tk('nExp', l))}</h2>`);
  for (const j of jobs) h.push(`<div class="cv-job"><div class="cv-jh"><b>${E(tt(j.role, l))}</b><span>${E(tk(j.when, l))}</span></div><p class="cv-co">${E(j.company)}</p><p>${E(tk(j.desc, l))}</p></div>`);
  h.push(`</section><section><h2>${E(tk('nProj', l))}</h2><ul class="cv-pj">`);
  for (const p of projects) h.push(`<li><a href="${E(p.demo || p.code)}"><b>${E(p.n)}</b></a> — ${E(p[l] || p.en)}${p.demo ? ` <span class="cv-lv">· ${E(tx('cvLive', l))}</span>` : ''}</li>`);
  h.push(`</ul></section></div><aside class="cv-side"><section><h2>${E(tk('nSk', l))}</h2>`);
  for (const g of skillGroups) h.push(`<div class="cv-sk"><b>${E(tt(g.title, l))}</b><p>${E(g.chips.map((c) => tt(c, l)).join(', '))}</p></div>`);
  h.push(`</section><section><h2>${E(tk('nEdu', l))}</h2>`);
  for (const d of degrees) h.push(`<div class="cv-ed"><b>${E(tk(d.degree, l))}</b><p>${E(`${tt(d.uni, l)} · ${tk(d.school, l)}`)}</p><p class="cv-dim">${E(tt(d.when, l))}</p></div>`);
  h.push(`</section><section><h2>${E(tk('cH', l))}</h2><ul class="cv-ce">`);
  for (const c of certificates) h.push(`<li>${E(tt(c.title, l))} <span>· ${E(c.issuer)}</span></li>`);
  h.push(`</ul></section><section><h2>${E(tk('lH', l))}</h2><ul class="cv-la">`);
  for (const s of spokenLanguages) h.push(`<li><b>${E(tk(s.name, l))}</b> — ${E(tt(s.level, l))}</li>`);
  h.push(`</ul></section></aside></div><footer class="cv-f">${E(fill(tx('cvFoot', l), { d: today(l) }))}</footer>`);
  doc.innerHTML = h.join('');
  doc.lang = l;
}

/** Scales the preview to the width of the window. */
function zoomToFit(): void {
  if (!st || !sc || !doc) return;
  const z = Math.min(1, (sc.clientWidth - 40) / (210 * PX));
  doc.style.zoom = String(Math.max(0.3, z).toFixed(3));
}

/** Shrinks the type until the page fits one A4 sheet. */
function fit(): void {
  if (!doc || !box) return;
  const hid = box.hidden;
  if (hid) {
    box.classList.add('meas');
    box.hidden = false;
  }
  doc.style.zoom = '1';
  doc.classList.add('mz');
  const lim = 297 * PX - 14;
  let f = 9;
  doc.style.setProperty('--cvf', `${f}pt`);
  for (let n = 0; n < 16 && doc.offsetHeight > lim && f > 7.4; n++) {
    f = Number((f - 0.15).toFixed(2));
    doc.style.setProperty('--cvf', `${f}pt`);
  }
  doc.classList.remove('mz');
  if (hid) {
    box.hidden = true;
    box.classList.remove('meas');
  }
  zoomToFit();
}

function setResumeLang(l: string | undefined): void {
  const lg: Lang = l === 'az' ? 'az' : 'en';
  for (const b of langButtons) b.setAttribute('aria-pressed', String(b.dataset.cl === lg));
  build(lg);
  fit();
}

export function openResume(l?: Lang): void {
  if (!box) return;
  closeAll();
  st = true;
  prev = document.activeElement;
  clearTimeout(hideTimer);
  box.hidden = false;
  lockScroll(true);
  setResumeLang(l || lang());
  void box.offsetWidth;
  box.classList.add('open');
  if (sc) sc.scrollTop = 0;
  pr?.focus({ preventScroll: true });
  SND.open();
}

export function closeResume(restore = true): void {
  if (!st || !box) return;
  const b = box;
  st = false;
  b.classList.remove('open');
  lockScroll(false);
  clearTimeout(hideTimer);
  hideTimer = window.setTimeout(() => {
    if (!st) b.hidden = true;
  }, RM ? 0 : 300);
  if (restore) focusBack(prev);
  SND.close();
}

export const resumeOpen = (): boolean => st;

function print(): void {
  printed = false;
  try {
    window.print();
  } catch {
    /* printing blocked */
  }
  setTimeout(() => {
    if (!printed) toast(tx('cvPrNo'));
  }, 300);
}

export function initResume(): void {
  box = $('#cvm');
  doc = $('#cvdoc');
  sc = $('#cvsc');
  pr = $<HTMLButtonElement>('#cvPrint');
  langButtons = $$('#cvm [data-cl]');
  addEventListener('beforeprint', () => {
    printed = true;
    if (!st) {
      build(lang());
      fit();
    }
  });
  const b = box;
  if (!b) return;
  pr?.addEventListener('click', print);
  $('#cvX')?.addEventListener('click', () => closeResume());
  for (const x of langButtons) x.addEventListener('click', () => setResumeLang(x.dataset.cl));
  b.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.hasAttribute('data-x')) closeResume();
  });
  b.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeResume();
      return;
    }
    if (e.key !== 'Tab') return;
    // keep focus inside the dialog
    const f = $$('button,a[href]', b).filter((x) => x.offsetParent !== null);
    const first = f[0], last = f[f.length - 1];
    if (!first || !last) return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
  addEventListener('resize', () => {
    if (st) zoomToFit();
  });
  registerOverlay({ isOpen: () => st, close: closeResume }, 3);
}
