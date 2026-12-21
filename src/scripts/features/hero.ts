// Hero and contact details that move: the typed role, counters, the name decode,
// the Baku clock and the copy buttons.
import { $, $$ } from '../core/dom';
import { RM } from '../core/env';
import { lang, pageMsg } from '../core/i18n';
import { roleWords } from '../../i18n';
import { scramble } from '../fx/scramble';
import { SND } from './sound';

let typed: HTMLElement | null = null;
let wi = 0, ci = 0, del = false, tmr = 0;

function typeStep(): void {
  if (!typed) return;
  const words = roleWords[lang()], w = words[wi % words.length] ?? '';
  if (!del) {
    ci++;
    typed.textContent = w.slice(0, ci);
    if (ci >= w.length) {
      del = true;
      tmr = window.setTimeout(typeStep, 1800);
      return;
    }
    tmr = window.setTimeout(typeStep, 60 + Math.random() * 60);
  } else {
    ci--;
    typed.textContent = w.slice(0, ci);
    if (ci <= 0) {
      del = false;
      wi++;
      tmr = window.setTimeout(typeStep, 380);
      return;
    }
    tmr = window.setTimeout(typeStep, 30);
  }
}

/** Restarts the typed role from the first word, after `delay` ms. */
export function typeReset(delay: number): void {
  clearTimeout(tmr);
  wi = 0;
  const w = roleWords[lang()][0] ?? '';
  if (typed) typed.textContent = w;
  ci = w.length;
  del = true;
  if (!RM) tmr = window.setTimeout(typeStep, delay);
}

function count(el: HTMLElement): void {
  const to = Number(el.dataset.count);
  if (RM || !to) return;
  const t0 = performance.now();
  const step = (now: number): void => {
    const k = Math.min(1, (now - t0) / 1500), e = 1 - Math.pow(2, -10 * k);
    el.textContent = String(Math.round(to * e));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function initHero(): void {
  typed = $('#typed');
  setTimeout(() => $$('[data-count]').forEach(count), RM ? 0 : 1500);
  if (!RM) {
    setTimeout(() => {
      for (const el of $$('.name [data-scr]')) scramble(el, el.textContent ?? '', '');
    }, 1380);
  }

  const clock = $('#clock');
  let fmt: Intl.DateTimeFormat | null = null;
  try {
    fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Baku', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  } catch {
    /* no time zone support */
  }
  const tickClock = (): void => {
    if (clock && fmt) clock.textContent = fmt.format(new Date());
  };
  tickClock();
  setInterval(tickClock, 1000);

  for (const b of $$<HTMLButtonElement>('.copy')) {
    let t = 0;
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copy ?? '');
        b.textContent = String(pageMsg('copied'));
        SND.ok();
      } catch {
        b.textContent = String(pageMsg('selcopy'));
      }
      clearTimeout(t);
      t = window.setTimeout(() => {
        b.textContent = String(pageMsg('copy'));
      }, 1800);
    });
  }
}
