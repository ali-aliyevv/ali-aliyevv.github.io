// Zen mode: the page fades away and the particle field becomes a playground.
// Pick a shape (1–7 or the arrows), drag to spin it, scroll or +/- to zoom.
import { $ } from '../core/dom';
import { root } from '../core/env';
import { lang, tx } from '../core/i18n';
import { esc } from '../core/text';
import { closeAll, focusBack, lockScroll, registerOverlay } from '../core/ui';
import { glx } from '../fx/particles';
import { isZenShape, ZEN_SHAPES, type ZenShape } from '../fx/particles/types';
import { SND } from './sound';
import { toast } from './toast';

const NAMES: Record<'en' | 'az', readonly string[]> = {
  en: ['Galaxy', 'Sphere', 'Knot', 'DNA helix', 'Data wave', 'Bar chart', 'AA logo'],
  az: ['Qalaktika', 'Kürə', 'Düyün', 'DNT spiralı', 'Data dalğası', 'Sütun qrafiki', 'AA loqosu'],
};

let lay: HTMLElement | null = null;
let hud: HTMLElement | null = null;
let row: HTMLElement | null = null;
let on = false;
let cur: ZenShape = 'galaxy';
let prev: Element | null = null;
let drag = false, lx = 0, ly = 0;

/** Zen mode is on. */
export const zenOn = (): boolean => on;

/** Draws the shape buttons in the current language. */
export function renderZen(): void {
  if (!row) return;
  const names = NAMES[lang()];
  row.innerHTML = ZEN_SHAPES.map((s, i) => `<button type="button" data-s="${s}" aria-pressed="${s === cur}"><kbd aria-hidden="true">${i + 1}</kbd>${esc(names[i])}</button>`).join('');
}

function set(s: string | undefined): void {
  if (!isZenShape(s)) return;
  cur = s;
  glx.zen(s);
  if (row) for (const b of row.children) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.s === s));
  SND.whoosh();
}

function show(s?: ZenShape): void {
  if (!lay || !hud) return;
  if (s) cur = s;
  if (on) {
    set(cur);
    return;
  }
  closeAll();
  on = true;
  prev = document.activeElement;
  renderZen();
  lay.hidden = false;
  hud.hidden = false;
  root.classList.add('zen');
  lockScroll(true);
  glx.zen(cur);
  SND.open();
  row?.querySelector<HTMLElement>('[aria-pressed=true]')?.focus({ preventScroll: true });
}

/** Enters zen mode, optionally with a shape. Needs WebGL; waits if three.js is still loading. */
export function enterZen(s?: ZenShape): void {
  if (!lay || !hud || glx.status === 'failed') {
    toast(tx('zenNo'));
    return;
  }
  if (glx.status === 'loading') {
    void glx.ready.then((ok) => (ok ? show(s) : toast(tx('zenNo'))));
    return;
  }
  show(s);
}

export function exitZen(): void {
  if (!on || !lay || !hud) return;
  on = false;
  root.classList.remove('zen');
  lay.hidden = true;
  hud.hidden = true;
  lockScroll(false);
  glx.zen(null);
  SND.close();
  focusBack(prev);
}

/** Handles a key while zen mode is on; true if it was used. */
export function zenKey(e: KeyboardEvent): boolean {
  if (!on) return false;
  const k = e.key, i = ZEN_SHAPES.indexOf(cur), n = ZEN_SHAPES.length;
  if (k === 'Escape') {
    exitZen();
    return true;
  }
  if (/^[1-7]$/.test(k)) {
    set(ZEN_SHAPES[Number(k) - 1]);
    return true;
  }
  if (k === 'ArrowRight') {
    set(ZEN_SHAPES[(i + 1) % n]);
    return true;
  }
  if (k === 'ArrowLeft') {
    set(ZEN_SHAPES[(i + n - 1) % n]);
    return true;
  }
  if (k === '+' || k === '=') {
    glx.zoom(1.15);
    return true;
  }
  if (k === '-') {
    glx.zoom(1 / 1.15);
    return true;
  }
  return false;
}

export function initZen(): void {
  lay = $('#zlay');
  hud = $('#zhud');
  row = $('#zsh');
  row?.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest<HTMLElement>('button') : null;
    if (b) set(b.dataset.s);
  });
  $('#zx')?.addEventListener('click', exitZen);
  const l = lay;
  if (l) {
    l.addEventListener('pointerdown', (e) => {
      drag = true;
      lx = e.clientX;
      ly = e.clientY;
      try {
        l.setPointerCapture(e.pointerId);
      } catch {
        /* the pointer may already be gone */
      }
      l.classList.add('dr');
    });
    const stop = (): void => {
      drag = false;
      l.classList.remove('dr');
    };
    l.addEventListener('pointerup', stop);
    l.addEventListener('pointercancel', stop);
    l.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      glx.drag((dx / innerWidth) * Math.PI, (dy / innerHeight) * 1.6);
    });
    l.addEventListener('wheel', (e) => {
      e.preventDefault();
      glx.zoom(Math.exp(-e.deltaY * 0.0012));
    }, { passive: false });
  }
  registerOverlay({ isOpen: () => on, close: exitZen }, 6);
}
