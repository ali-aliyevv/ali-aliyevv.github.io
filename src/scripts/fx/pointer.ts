// Pointer effects: a trailing ring cursor with a dot grid around it, magnetic buttons and
// cards that tilt towards the pointer. The cursor and magnets need a mouse; tilt glow works everywhere.
import { $, $$, closest } from '../core/dom';
import { FINE, RM, root } from '../core/env';

/** Sets everything up; returns the per-frame cursor update, if there is a custom cursor. */
export function initPointer(): (() => void) | null {
  let tick: (() => void) | null = null;
  if (FINE && !RM) {
    const c = document.createElement('div');
    c.className = 'cur';
    c.setAttribute('aria-hidden', 'true');
    document.body.append(c);
    let x = -100, y = -100, cx = -100, cy = -100, sx = -1e4, sy = -1e4;
    const sp = $('.spot');
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') {
        x = e.clientX;
        y = e.clientY;
        c.style.opacity = '1';
        sp?.classList.add('on');
      }
    }, { passive: true });
    root.addEventListener('pointerleave', () => {
      c.style.opacity = '0';
      sp?.classList.remove('on');
    });
    document.addEventListener('pointerover', (e) => {
      c.classList.toggle('hov', !!closest(e, 'a,button,[role=option]'));
    });
    tick = () => {
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      c.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
      if (sp && (Math.abs(cx - sx) > 0.3 || Math.abs(cy - sy) > 0.3)) {
        sx = cx;
        sy = cy;
        sp.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
        // keep the grid fixed to the page while the spotlight moves
        const bx = (320 - cx) % 48, by = (320 - cy) % 48;
        sp.style.backgroundPosition = `${(bx - 24).toFixed(1)}px ${(by - 24).toFixed(1)}px,${bx.toFixed(1)}px ${by.toFixed(1)}px,${bx.toFixed(1)}px ${by.toFixed(1)}px`;
      }
    };
    for (const m of $$('.mag')) {
      m.addEventListener('pointermove', (e) => {
        const r = m.getBoundingClientRect();
        m.style.transform = `translate(${(((e.clientX - r.left) / r.width - 0.5) * Math.min(r.width, 220) * 0.18).toFixed(1)}px,${(((e.clientY - r.top) / r.height - 0.5) * r.height * 0.3).toFixed(1)}px)`;
      });
      m.addEventListener('pointerleave', () => {
        m.style.transform = '';
      });
    }
  }
  for (const c of $$('.tilt')) {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      c.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      if (FINE && !RM) {
        const s = Math.min(1, 420 / r.width);
        c.classList.add('mv');
        c.style.transform = `perspective(1100px) rotateX(${((0.5 - py) * 5 * s).toFixed(2)}deg) rotateY(${((px - 0.5) * 7 * s).toFixed(2)}deg)`;
      }
    }, { passive: true });
    c.addEventListener('pointerleave', () => {
      c.classList.remove('mv');
      c.style.transform = '';
    });
  }
  return tick;
}
