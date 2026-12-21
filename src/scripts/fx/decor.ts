// Fills in the decorative parts that are easier to generate than to write out:
// the tech marquee, the booking calendar, the EMI waves and filler, and the complaint feed.
import { $ } from '../core/dom';

const MARQUEE = ['SQL', 'Python', 'Qlik Sense', 'Tableau', 'Power BI', 'React', 'Next.js', 'TypeScript', 'FastAPI', 'XGBoost', 'Socket.IO', 'WebRTC', 'pandas', 'Selenium'];

/** A sine path from x0 to x1: amplitude A, wavelength L, centre line cy. */
function sine(x0: number, x1: number, A: number, L: number, cy: number): string {
  let d = '';
  for (let x = x0; x <= x1; x += 4) d += (d ? 'L' : 'M') + x + ' ' + (cy - A * Math.sin(((x - x0) / L) * 2 * Math.PI)).toFixed(1);
  return d;
}

export function buildDecor(): void {
  const mq = $('.mq');
  if (mq) {
    const row = (a: string[]): string => {
      const s = a.map((x) => `<b>${x}</b><i></i>`).join('');
      return `<div class="row">${s}${s}</div>`;
    };
    mq.innerHTML = row(MARQUEE) + row(MARQUEE.slice(7).concat(MARQUEE.slice(0, 7)));
    mq.classList.add('ok');
  }

  const cal = $('#cal');
  if (cal) {
    const booked = [0, 2, 3, 5, 8, 9, 11, 14, 15, 17, 19, 22, 23, 26, 28, 29, 31, 33, 36, 37, 40];
    let h = '';
    for (let i = 0; i < 42; i++) {
      if (i % 7 === 6) {
        h += '<i class="do"></i>';
        continue;
      }
      const j = booked.indexOf(i);
      h += j < 0 ? '<i></i>' : `<i class="b" style="--d:${(j * 0.16).toFixed(2)}s"></i>`;
    }
    cal.innerHTML = h;
  }

  $<SVGPathElement>('#wI')?.setAttribute('d', sine(-160, 290, 46, 80, 110));
  $<SVGPathElement>('#wT')?.setAttribute('d', sine(238, 690, 11, 80, 110));

  const emd = $<SVGGElement>('#emD');
  if (emd) {
    let h = '';
    for (let i = 0; i < 46; i++) {
      h += `<circle cx="${(286 + Math.random() * 28).toFixed(1)}" cy="${(26 + Math.random() * 168).toFixed(1)}" r="${(1.1 + Math.random() * 1.6).toFixed(1)}" fill="${Math.random() < 0.3 ? '#ff7a3d' : '#8fd3ff'}"/>`;
    }
    emd.innerHTML = h;
  }

  const feed = $('#feed');
  if (feed) {
    const items: [status: 'ok' | 'pend', w1: number, w2: number, color: string][] = [
      ['ok', 72, 48, '#4d7dff'],
      ['pend', 64, 40, '#ff7a3d'],
      ['ok', 80, 52, '#8fd3ff'],
      ['pend', 58, 44, '#ffb067'],
    ];
    const one = items
      .map(([s, a, b, c]) => `<div class="fi"><i class="fa" style="background:${c}"></i><div class="fl2"><i style="width:${a}%"></i><i style="width:${b}%"></i></div><span class="fs ${s}" data-k="${s === 'ok' ? 'res' : 'pend'}">${s === 'ok' ? 'Resolved' : 'In review'}</span></div>`)
      .join('');
    feed.innerHTML = one + one;
  }
}
