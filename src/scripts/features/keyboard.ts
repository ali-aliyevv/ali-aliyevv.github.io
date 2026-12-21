// Global shortcuts and the buttons that open the extras: Ctrl/⌘K for the palette, ` for the
// terminal, Escape, the keys of zen mode and the tour, and a classic cheat code.
import { $, $$ } from '../core/dom';
import { KK } from '../core/env';
import { lang, tx } from '../core/i18n';
import { isTyping } from '../core/text';
import { warp } from '../fx/warp';
import { closePalette, openPalette, paletteOpen } from './palette';
import { closeResume, openResume, resumeOpen } from './resume';
import { closeTerminal, openTerminal, terminalOpen } from './terminal';
import { toast } from './toast';
import { startTour, tourKey, tourOn } from './tour';
import { enterZen, zenKey, zenOn } from './zen';

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

const ACTIONS: Record<string, () => void> = {
  term: openTerminal,
  cmdk: openPalette,
  zen: () => enterZen(),
  tour: startTour,
  cv: () => openResume(lang()),
};

export function initKeyboard(): void {
  let kon = 0;
  addEventListener('keydown', (e) => {
    const k = e.key || '';
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.code === 'KeyK' || k.toLowerCase() === 'k')) {
      e.preventDefault();
      if (paletteOpen()) closePalette();
      else openPalette();
      return;
    }
    if (zenOn() && !paletteOpen() && !terminalOpen() && zenKey(e)) {
      e.preventDefault();
      return;
    }
    if (tourOn() && !paletteOpen() && !terminalOpen() && !resumeOpen() && tourKey(e)) {
      e.preventDefault();
      return;
    }
    if (k === 'Escape') {
      if (paletteOpen()) {
        closePalette();
        return;
      }
      if (terminalOpen()) {
        closeTerminal();
        return;
      }
      if (resumeOpen()) {
        closeResume();
        return;
      }
    }
    if (isTyping(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Backquote' && !paletteOpen() && !terminalOpen()) {
      e.preventDefault();
      openTerminal();
      return;
    }
    const kk = k.length === 1 ? k.toLowerCase() : k;
    kon = kk === KONAMI[kon] ? kon + 1 : kk === KONAMI[0] ? 1 : 0;
    if (kon === KONAMI.length) {
      kon = 0;
      toast(tx('konami'));
      warp(() => enterZen('galaxy'));
    }
  });
  $('#ckb')?.addEventListener('click', () => openPalette());
  $('#znb')?.addEventListener('click', () => enterZen());
}

/** The buttons with data-act="…" (after the sound buttons, as on the original page). */
export function initActionButtons(): void {
  for (const b of $$('[data-act]')) {
    b.addEventListener('click', () => {
      const a = b.dataset.act;
      if (a && Object.prototype.hasOwnProperty.call(ACTIONS, a)) ACTIONS[a]!();
    });
  }
  for (const k of $$('.kk')) k.textContent = KK;
}
