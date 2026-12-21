// Intersection observers: reveal blocks as they scroll in, pause CSS animations that are off
// screen, and decode section headings the first time they appear.
import { $$ } from '../core/dom';
import { HAS_IO, RM, root } from '../core/env';
import { scramble } from './scramble';

export function initObservers(): void {
  if (!HAS_IO) return;
  if (root.classList.contains('rv-on')) {
    const rio = new IntersectionObserver((es) => {
      for (const e of es) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          rio.unobserve(e.target);
        }
      }
    }, { rootMargin: '0px 0px -6% 0px' });
    $$('.rv').forEach((el) => rio.observe(el));
  }
  const pio = new IntersectionObserver((es) => {
    for (const e of es) e.target.classList.toggle('zz', !e.isIntersecting);
  }, { rootMargin: '120px 0px' });
  $$<Element>('.vis,.ic,.orb,.mq').forEach((el) => pio.observe(el));
  if (!RM) {
    const sio = new IntersectionObserver((es) => {
      for (const e of es) {
        if (e.isIntersecting && e.target instanceof HTMLElement) {
          sio.unobserve(e.target);
          scramble(e.target, e.target.textContent ?? '', '');
        }
      }
    }, { threshold: 0.5 });
    $$('.sec h2[data-scr]').forEach((h) => sio.observe(h));
  }
}
