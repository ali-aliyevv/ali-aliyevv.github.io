// The interactive MagCool Pro case study: small multiples of ΔS(T), ranked score and risk
// bars, verdict tiles and the full data table, all recomputed as the sliders move.
import { $, $$ } from '../../core/dom';
import { HAS_IO, RM } from '../../core/env';
import { fill, tx, txl } from '../../core/i18n';
import { bal, civ, civP, dS, f2, lvl, MATERIALS as M, mil, milP, rc, risk, rskP, TK, type Material } from './model';

type Mode = 'bal' | 'civ' | 'mil';

interface Plot {
  m: Material;
  /** family label in the caption */
  fs: HTMLElement;
  box: HTMLElement;
  svg: SVGSVGElement;
  tip: HTMLElement;
  /** readout under the chart */
  rd: HTMLElement;
  w: number;
  X: ((t: number) => number) | null;
  Y: ((v: number) => number) | null;
}

interface BarRow {
  m: Material;
  r: HTMLElement;
  v: HTMLElement;
}

interface Bars {
  el: HTMLElement;
  rows: BarRow[];
  tip: HTMLElement;
  /** zone labels of the risk chart */
  zs: HTMLElement[];
  rk: boolean;
  cur: BarRow | null;
}

const NS = 'http://www.w3.org/2000/svg', H = 132, PL = 30, PR = 10, PT = 16, PB = 22, T0 = 250, T1 = 360, YM = 24;

const mk = <K extends keyof HTMLElementTagNameMap>(t: K, c?: string, s?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (s != null) e.textContent = s;
  return e;
};

function tipFill(el: HTMLElement, title: string, rows: readonly (readonly [string, string])[], tot?: readonly [string, string]): void {
  const dl = document.createElement('dl');
  for (const [k, v] of rows) dl.append(mk('dt', '', k), mk('dd', '', v));
  if (tot) dl.append(mk('dt', 'tot', tot[0]), mk('dd', 'tot', tot[1]));
  el.replaceChildren(mk('b', '', title), dl);
}

let B = 1.5, Tt = 300, mode: Mode = 'bal';
let hov: { t: number; pi: number | undefined } | null = null;
/** the target temperature before the tour's demo sweep started */
let d0: number | null = null;
let plots: Plot[] = [];
let b2: Bars | null = null;
let b3: Bars | null = null;
let tiles: { s: HTMLElement; b: HTMLElement; v: HTMLElement }[] = [];
let inB: HTMLInputElement, inT: HTMLInputElement, oB: HTMLElement, oT: HTMLElement;
let wts: HTMLElement | null = null, tab: HTMLTableElement | null = null;
let ready = false;

/* chapter 1: small multiples of ΔS(T) */
function draw(p: Plot): void {
  const w = Math.max(120, Math.round(p.box.clientWidth) || 200);
  p.w = w;
  const X = (t: number): number => PL + ((t - T0) / (T1 - T0)) * (w - PL - PR), Y = (v: number): number => PT + (1 - v / YM) * (H - PT - PB), f1 = (v: number): string => v.toFixed(1);
  let d = '';
  for (let t = T0; t <= T1; t++) d += (d ? 'L' : 'M') + f1(X(t)) + ' ' + f1(Y(dS(p.m, t, B)));
  const y0 = f1(Y(0)), xt = f1(X(Tt)), v = dS(p.m, Tt, B), lx = f1(Math.min(Math.max(X(Tt), PL + 18), w - PR - 18));
  let g = '';
  for (const q of [0, 12, 24]) g += `<line class="gr" x1="${PL}" x2="${w - PR}" y1="${f1(Y(q))}" y2="${f1(Y(q))}"/><text class="tk" x="${PL - 6}" y="${f1(Y(q) + 4)}" text-anchor="end">${q}</text>`;
  for (const t of [260, 300, 340]) g += `<text class="tk" x="${f1(X(t))}" y="${H - 5}" text-anchor="middle">${t}</text>`;
  g += `<path class="ar" d="${d}L${f1(X(T1))} ${y0}L${f1(X(T0))} ${y0}Z"/><path class="ln" pathLength="1" d="${d}"/>`;
  g += `<line class="tg" x1="${xt}" x2="${xt}" y1="${PT}" y2="${y0}"/><text class="tgl" x="${lx}" y="${PT - 5}" text-anchor="middle">${Tt} K</text>`;
  g += `<circle class="mk" cx="${xt}" cy="${f1(Y(v))}" r="4.5"/><g class="xg" visibility="hidden"><line class="xh" y1="${PT}" y2="${y0}"/><circle class="xd" r="4"/></g>`;
  p.svg.setAttribute('viewBox', `0 0 ${w} ${H}`);
  p.svg.innerHTML = g;
  p.X = X;
  p.Y = Y;
  p.svg.setAttribute('aria-label', fill(tx('smAria'), { n: p.m.n, tc: String(p.m.tc), t: String(Tt), v: f2(v) }));
  const a = mk('span');
  a.append(`ΔS(${Tt} K) `, mk('b', '', f2(v)));
  const r = mk('span');
  r.append('RC ', mk('b', '', String(Math.round(rc(p.m, B)))), ' J/kg');
  p.rd.replaceChildren(a, r);
}

/** Shows the crosshair at temperature t on every plot, and the tooltip on plot pi. */
function setHov(t: number | null, pi?: number): void {
  hov = t == null ? null : { t, pi };
  for (const p of plots) {
    const g = p.svg.querySelector('.xg');
    if (!g || !p.X || !p.Y) continue;
    if (t == null) {
      g.setAttribute('visibility', 'hidden');
      p.tip.hidden = true;
      continue;
    }
    const x = p.X(t), v = dS(p.m, t, B), l = g.firstElementChild, c = g.lastElementChild;
    l?.setAttribute('x1', String(x));
    l?.setAttribute('x2', String(x));
    c?.setAttribute('cx', String(x));
    c?.setAttribute('cy', String(p.Y(v)));
    g.setAttribute('visibility', 'visible');
    if (p.m.i !== pi) {
      p.tip.hidden = true;
      continue;
    }
    tipFill(p.tip, `${t} K · ${Math.round(t - 273.15)} °C`, [
      ['ΔS', `${f2(v)} J/kg·K`],
      ['ΔT_ad', `${f2((t * v) / Math.max(p.m.cp, 1))} K`],
    ]);
    p.tip.hidden = false;
    const tw = p.tip.offsetWidth;
    p.tip.style.top = '0px';
    p.tip.style.left = `${x > p.w / 2 ? Math.max(0, x - 14 - tw) : Math.min(Math.max(0, p.w - tw), x + 14)}px`;
  }
}

function makePlot(sm: HTMLElement, m: Material): Plot {
  const f = mk('figure', 'smf'), cap = mk('figcaption'), fs = mk('span');
  cap.append(mk('b', '', m.n), fs);
  const box = mk('div', 'smc'), svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('role', 'img');
  const tip = mk('div', 'stip');
  tip.hidden = true;
  box.append(svg, tip);
  const rd = mk('p', 'smr');
  f.append(cap, box, rd);
  sm.append(f);
  const p: Plot = { m, fs, box, svg, tip, rd, w: 0, X: null, Y: null };
  const mv = (e: PointerEvent): void => {
    if (!p.X) return;
    const r = svg.getBoundingClientRect(), t = Math.round(T0 + ((e.clientX - r.left - PL) / (p.w - PL - PR)) * (T1 - T0));
    setHov(Math.max(T0, Math.min(T1, t)), m.i);
  };
  box.addEventListener('pointermove', mv);
  box.addEventListener('pointerdown', mv);
  box.addEventListener('pointerleave', () => setHov(null));
  box.addEventListener('pointercancel', () => setHov(null));
  return p;
}

/* chapters 2 and 3: ranked bars */
function fillBarTip(o: Bars, m: Material): void {
  if (o.rk) {
    const r = risk(m), lab = txl('pRisk');
    tipFill(o.tip, m.n, rskP(m).map((v, i) => [lab[i] ?? '', f2(v)] as const), [tx('tTot'), `${f2(r)} · ${txl('lv')[lvl(r)]}`]);
    return;
  }
  if (mode === 'bal') {
    tipFill(o.tip, m.n, [[tx('tCivS'), f2(civ(m, Tt))], [tx('tMilS'), f2(mil(m, Tt))]], [tx('tAvg'), f2(bal(m, Tt))]);
    return;
  }
  const c = mode === 'civ', lab = txl(c ? 'pCiv' : 'pMil');
  tipFill(o.tip, m.n, (c ? civP(m, Tt) : milP(m, Tt)).map((v, i) => [lab[i] ?? '', f2(v)] as const), [tx('tTot'), f2(c ? civ(m, Tt) : mil(m, Tt))]);
}

function makeBars(el: HTMLElement | null, rk: boolean): Bars | null {
  if (!el) return null;
  if (rk) el.classList.add('rk');
  el.setAttribute('role', 'list');
  const g = mk('div', 'bg');
  g.setAttribute('aria-hidden', 'true');
  for (const v of [0, 25, 50, 75, 100]) {
    const i = mk('i'), s = mk('span', '', String(v));
    i.style.setProperty('--p', String(v / 100));
    s.style.setProperty('--p', String(v / 100));
    g.append(i, s);
  }
  const zs: HTMLElement[] = [];
  if (rk) {
    for (const v of [35, 65]) {
      const i = mk('i', 'rf');
      i.style.setProperty('--p', String(v / 100));
      g.append(i);
    }
    for (const z of [0.175, 0.5, 0.825]) {
      const e = mk('em');
      e.style.setProperty('--p', String(z));
      g.append(e);
      zs.push(e);
    }
  }
  el.append(g);
  const rows = M.map((m) => {
    const r = mk('div', 'brow');
    r.setAttribute('role', 'listitem');
    const t = mk('div', 'bt'), v = mk('b', 'bv');
    t.append(mk('i', 'bf'), v);
    r.append(mk('span', '', m.n), t);
    el.append(r);
    return { m, r, v };
  });
  const tip = mk('div', 'stip');
  tip.hidden = true;
  el.append(tip);
  const o: Bars = { el, rows, tip, zs, rk, cur: null };
  const show = (e: MouseEvent | null, row: BarRow | null | undefined): void => {
    if (!row) {
      tip.hidden = true;
      o.cur = null;
      return;
    }
    o.cur = row;
    fillBarTip(o, row.m);
    tip.hidden = false;
    const er = el.getBoundingClientRect(), rr = row.r.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    let x = (e && typeof e.clientX === 'number' && e.clientX ? e.clientX : rr.left + el.clientWidth / 2) - er.left + 14;
    if (x + tw > el.clientWidth) x = Math.max(0, x - tw - 28);
    let y = rr.bottom - er.top;
    if (y + th > el.clientHeight + 16) y = rr.top - er.top - th;
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
  };
  const rowOf = (e: Event): BarRow | undefined => {
    const r = e.target instanceof Element ? e.target.closest('.brow') : null;
    return r ? rows.find((x) => x.r === r) : undefined;
  };
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') show(e, rowOf(e));
  });
  el.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') show(null, null);
  });
  el.addEventListener('click', (e) => show(e, rowOf(e)));
  document.addEventListener('pointerdown', (e) => {
    if (!(e.target instanceof Node) || !el.contains(e.target)) show(null, null);
  }, { passive: true });
  return o;
}

function updateBars(o: Bars, vals: readonly number[], asc: boolean, label: (v: number) => string, win: boolean): void {
  const ord = M.map((m) => m.i).sort((a, b) => (asc ? vals[a]! - vals[b]! : vals[b]! - vals[a]!) || a - b), mx = Math.max(...vals);
  ord.forEach((idx, rank) => {
    const x = o.rows[idx]!, v = vals[idx]!, l = label(v);
    x.r.style.setProperty('--r', String(rank));
    x.r.style.setProperty('--v', v.toFixed(2));
    x.r.classList.toggle('lead', win && v === mx);
    x.v.textContent = l;
    x.r.setAttribute('aria-label', `${rank + 1}. ${x.m.n}: ${l}`);
  });
  if (o.cur && !o.tip.hidden) fillBarTip(o, o.cur.m);
}

/* chapter 4: verdict tiles and the data table */
function updateVerdict(): void {
  const bs = M.map((m) => bal(m, Tt)), mx = Math.max(...bs), rs = M.map((m) => rc(m, B)), rmx = Math.max(...rs), ks = M.map(risk), kmn = Math.min(...ks);
  const [v0, v1, v2] = tiles;
  if (!v0 || !v1 || !v2) return;
  v0.s.textContent = fill(tx('vBest'), { t: `${Tt} K` });
  v0.b.textContent = M.filter((_, i) => bs[i] === mx).map((m) => m.n).join(' / ');
  v0.v.textContent = `${f2(mx)} / 100`;
  v1.s.textContent = fill(tx('vRc'), { b: `${B.toFixed(1)} T` });
  v1.b.textContent = M[rs.indexOf(rmx)]?.n ?? '';
  v1.v.textContent = `${Math.round(rmx)} J/kg`;
  v2.s.textContent = tx('vRisk');
  v2.b.textContent = M[ks.indexOf(kmn)]?.n ?? '';
  v2.v.textContent = `${f2(kmn)} / 100 · ${txl('lv')[lvl(kmn)]}`;
}

function updateTable(): void {
  if (!tab) return;
  const thead = mk('thead'), hr = mk('tr'), tb = mk('tbody');
  for (const h of txl('stTh')) {
    const c = mk('th', '', h);
    c.scope = 'col';
    hr.append(c);
  }
  thead.append(hr);
  for (const m of M) {
    let pk = 0, ta = 0;
    for (const t of TK) {
      const v = dS(m, t, B);
      if (v > pk) pk = v;
      const a = (t * v) / Math.max(m.cp, 1);
      if (a > ta) ta = a;
    }
    const tr = mk('tr'), h = mk('th', '', m.n);
    h.scope = 'row';
    tr.append(h);
    for (const v of [String(m.tc), pk.toFixed(3), ta.toFixed(3), rc(m, B).toFixed(2), f2(civ(m, Tt)), f2(mil(m, Tt)), f2(bal(m, Tt)), f2(risk(m))]) tr.append(mk('td', '', v));
    tb.append(tr);
  }
  tab.replaceChildren(mk('caption', '', fill(tx('stCap'), { b: `${B.toFixed(1)} T`, t: `${Tt} K` })), thead, tb);
}

/** Recomputes and redraws everything (also after a language switch). */
export function updateStory(): void {
  if (!ready) return;
  oB.textContent = `${B.toFixed(1)} T`;
  oT.textContent = `${Tt} K · ${Math.round(Tt - 273.15)} °C`;
  inB.setAttribute('aria-valuetext', oB.textContent);
  inT.setAttribute('aria-valuetext', oT.textContent);
  inB.style.setProperty('--f', `${(((B - 0.2) / 2.8) * 100).toFixed(1)}%`);
  inT.style.setProperty('--f', `${(((Tt - 250) / 110) * 100).toFixed(1)}%`);
  const fam = txl('fam');
  plots.forEach((p, i) => {
    p.fs.textContent = fam[i] || '';
    draw(p);
  });
  if (hov) setHov(hov.t, hov.pi);
  if (b2) updateBars(b2, M.map((m) => (mode === 'civ' ? civ(m, Tt) : mode === 'mil' ? mil(m, Tt) : bal(m, Tt))), false, f2, true);
  if (b3) {
    updateBars(b3, M.map(risk), true, (v) => `${f2(v)} · ${txl('lv')[lvl(v)]}`, false);
    const z = txl('zone');
    b3.zs.forEach((e, i) => {
      e.textContent = z[i] ?? '';
    });
  }
  if (wts) wts.textContent = tx(mode === 'civ' ? 'wCiv' : mode === 'mil' ? 'wMil' : 'wBal');
  updateVerdict();
  updateTable();
}

/** The tour sweeps the target temperature (p from 0 to 1), and null puts it back. */
export function storyDemo(p: number | null): void {
  if (!ready) return;
  if (p == null) {
    if (d0 != null) {
      Tt = d0;
      d0 = null;
      inT.value = String(Tt);
      updateStory();
    }
    return;
  }
  if (d0 == null) d0 = Tt;
  const pk = d0 < 310 ? 322 : 285, t = Math.round(d0 + (pk - d0) * Math.sin(Math.PI * Math.min(1, Math.max(0, p))));
  if (t !== Tt) {
    Tt = t;
    inT.value = String(t);
    updateStory();
  }
}

export function initStory(): void {
  const sec = $('#story'), sm = $('#sm');
  const iB = $<HTMLInputElement>('#stB'), iT = $<HTMLInputElement>('#stT'), ob = $('#stBo'), ot = $('#stTo');
  if (!sec || !sm || !iB || !iT || !ob || !ot) return;
  inB = iB;
  inT = iT;
  oB = ob;
  oT = ot;
  wts = $('#wts');
  tab = $<HTMLTableElement>('#stTab');
  const seg = $('#stSeg'), vt = $('#vt');
  plots = M.map((m) => makePlot(sm, m));
  b2 = makeBars($('#b2'), false);
  b3 = makeBars($('#b3'), true);
  tiles = [0, 1, 2].map(() => {
    const t = mk('div', 'vtile'), s = mk('small'), b = mk('b'), v = mk('span');
    t.append(s, b, v);
    vt?.append(t);
    return { s, b, v };
  });
  ready = true;
  inB.addEventListener('input', () => {
    B = Number(inB.value);
    updateStory();
  });
  inT.addEventListener('input', () => {
    Tt = Number(inT.value);
    d0 = null;
    updateStory();
  });
  $('#stR')?.addEventListener('click', () => {
    B = 1.5;
    Tt = 300;
    d0 = null;
    inB.value = '1.5';
    inT.value = '300';
    updateStory();
  });
  seg?.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest<HTMLButtonElement>('button[data-m]') : null;
    if (!b) return;
    mode = b.dataset.m as Mode;
    for (const x of seg.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b));
    updateStory();
  });
  let rq = 0;
  const onResize = (): void => {
    cancelAnimationFrame(rq);
    rq = requestAnimationFrame(() => {
      let changed = false;
      for (const p of plots) {
        if (Math.abs(Math.round(p.box.clientWidth) - p.w) > 1) {
          draw(p);
          changed = true;
        }
      }
      if (changed && hov) setHov(hov.t, hov.pi);
    });
  };
  if (window.ResizeObserver) new ResizeObserver(onResize).observe(sm);
  else addEventListener('resize', onResize);
  if (HAS_IO && !RM) {
    const cio = new IntersectionObserver((es) => {
      for (const e of es) {
        if (e.isIntersecting) {
          e.target.closest('.chap')?.classList.add('in');
          cio.unobserve(e.target);
        }
      }
    }, { threshold: 0.3 });
    $$<Element>('.sm,.bx,.vt', sec).forEach((el) => cio.observe(el));
  } else $$('.chap', sec).forEach((c) => c.classList.add('in'));
  updateStory();
}
