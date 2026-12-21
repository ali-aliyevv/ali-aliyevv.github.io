// The full-screen mobile menu.
import { $$, req } from '../core/dom';
import { lockScroll, registerOverlay } from '../core/ui';

let btn: HTMLButtonElement;
let menu: HTMLElement;
let menuOn = false;

export function setMenu(open: boolean): void {
  btn.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
  if (open !== menuOn) {
    menuOn = open;
    lockScroll(open);
  }
  if (open) menu.querySelector('a')?.focus();
}

export function initMenu(): void {
  btn = req<HTMLButtonElement>('#mbtn');
  menu = req('#menu');
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  for (const a of $$('#menu a')) a.addEventListener('click', () => setMenu(false));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      btn.focus();
    }
  });
  registerOverlay({ isOpen: () => menu.classList.contains('open'), close: () => setMenu(false) }, 5);
}
