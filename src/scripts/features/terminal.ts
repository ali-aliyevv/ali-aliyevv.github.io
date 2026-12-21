// A small shell (press `): help, about, experience, projects, open, skills, neofetch, zen,
// weather, cat skills.json, sudo hire-ali and more, with history and Tab completion.
import { $, req } from '../core/dom';
import { RM } from '../core/env';
import { lang, tk, tt, tx } from '../core/i18n';
import type { UiTextKey } from '../../i18n';
import { esc, norm, own } from '../core/text';
import { closeAll, focusBack, goTo, jumpTo, lockScroll, openUrl, registerOverlay } from '../core/ui';
import { CV_FILE, GITHUB, LINKEDIN, LINKEDIN_LABEL, MAIL, PHONE, PHONE_DISPLAY } from '../../data/profile';
import { projects } from '../../data/projects';
import { certificates, degrees, jobs, skillGroups } from '../../data/resume';
import { SECTION_IDS } from '../../data/sections';
import { warp } from '../fx/warp';
import type { ZenShape } from '../fx/particles/types';
import { cvAvailable, getCV } from './files';
import { ago, ghData } from './github';
import { setLang } from './language';
import { openResume } from './resume';
import { SND, toggleSound } from './sound';
import { startTour } from './tour';
import { weather } from './weather';
import { enterZen } from './zen';

type Command = (args: string[]) => void | Promise<void>;

const CMDS = ['help', 'about', 'whoami', 'experience', 'projects', 'open', 'story', 'skills', 'education', 'contact', 'github', 'neofetch', 'tour', 'weather', 'zen', 'warp', 'lang', 'sound', 'goto', 'cv', 'resume', 'date', 'echo', 'history', 'clear', 'exit', 'ls', 'cat', 'sudo'];
/** Aliases, including Azerbaijani words typed without diacritics. */
const ALIASES: Record<string, string> = {
  tur: 'tour', hava: 'weather', hekaye: 'story', case: 'story', magcool: 'story', rezume: 'resume', komek: 'help', man: 'help', '?': 'help',
  haqqinda: 'about', tecrube: 'experience', exp: 'experience', layiheler: 'projects', proj: 'projects', bacariqlar: 'skills', tehsil: 'education',
  edu: 'education', elaqe: 'contact', hire: 'contact', dil: 'lang', ses: 'sound', temizle: 'clear', cls: 'clear', cix: 'exit', quit: 'exit',
  salam: 'hello', hi: 'hello', qehve: 'coffee', hyperspace: 'warp', dir: 'ls',
};
const SECTIONS: Record<string, string> = {
  top: 'top', home: 'top', experience: 'experience', projects: 'projects', story: 'story', case: 'story', magcool: 'story', hekaye: 'story',
  skills: 'skills', education: 'education', contact: 'contact', tecrube: 'experience', layiheler: 'projects', bacariqlar: 'skills', tehsil: 'education', elaqe: 'contact',
};
const ZEN_ARGS: Record<string, ZenShape> = { galaxy: 'galaxy', sphere: 'sphere', knot: 'knot', helix: 'helix', dna: 'helix', wave: 'wave', bars: 'bars', chart: 'bars', aa: 'mono', logo: 'mono' };
const FILES = ['about.txt', 'experience.log', 'projects/', 'skills.json', 'education.md', 'contact.vcf'];
const CAT: Record<string, 'about' | 'experience' | 'projects' | 'json' | 'education' | 'contact'> = {
  'about.txt': 'about', 'experience.log': 'experience', projects: 'projects', 'projects/': 'projects', 'skills.json': 'json', 'education.md': 'education', 'contact.vcf': 'contact',
};
/** Tab completion for arguments. */
const OPTS: Record<string, readonly string[]> = {
  open: projects.map((x) => x.id).concat(['github', 'linkedin']),
  lang: ['az', 'en'],
  sound: ['on', 'off'],
  goto: SECTION_IDS,
  resume: ['en', 'az'],
  cat: FILES,
  zen: ['galaxy', 'sphere', 'knot', 'helix', 'wave', 'bars', 'aa'],
  sudo: ['hire-ali'],
};
const PS = '<span class="o-ps">ali@portfolio:~$</span> ';

let box: HTMLElement | null = null;
let out: HTMLElement, inp: HTMLInputElement, xb: HTMLButtonElement;
let st = false, booted = false, hi = 0, hideTimer = 0;
let prev: Element | null = null;
const hist: string[] = [];

const p = (h: string, c?: string): HTMLParagraphElement => {
  const e = document.createElement('p');
  if (c) e.className = c;
  e.innerHTML = h;
  out.append(e);
  return e;
};
const blk = (h: string): void => {
  const d = document.createElement('div');
  d.innerHTML = h;
  out.append(d);
};
const table = (rows: readonly (readonly [string, string])[]): void =>
  blk(`<div class="tm-tb">${rows.map((r) => `<b>${esc(r[0])}</b><span>${esc(r[1])}</span>`).join('')}</div>`);
const A = (u: string, t?: string): string => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t || u.replace(/^https?:\/\//, ''))}</a>`;
const end = (): void => {
  out.scrollTop = out.scrollHeight;
};
/** The longest common prefix. */
const common = (a: readonly string[]): string => {
  let s = a[0] || '';
  for (const x of a) while (s && !x.startsWith(s)) s = s.slice(0, -1);
  return s;
};
/** Runs fn after a short pause, unless the terminal was closed meanwhile; then closes it. */
const thenClose = (ms: number, fn: () => void): void => {
  setTimeout(() => {
    if (!st) return;
    closeTerminal(false);
    fn();
  }, RM ? 0 : ms);
};

const C: Record<string, Command> = {
  help() {
    const rows: [string, UiTextKey][] = [
      ['about', 'hAbout'], ['experience', 'hExp'], ['projects', 'hProj'], ['open <name>', 'hOpen'], ['skills', 'hSk'], ['education', 'hEdu'],
      ['contact', 'hCon'], ['github', 'hGh'], ['neofetch', 'hNf'], ['zen [shape]', 'hZen'], ['lang az|en', 'hLang'], ['sound on|off', 'hSnd'],
      ['goto <section>', 'hGoto'], ['story', 'hStory'], ['tour', 'hTour'], ['weather', 'hWx'],
    ];
    if (cvAvailable()) rows.push(['cv', 'hCv']);
    rows.push(['resume [en|az]', 'hRes'], ['clear · history', 'hMisc']);
    table(rows.map(([c, k]) => [c, tx(k)] as const));
    p(esc(tx('hEgg')), 'o-w');
  },
  about() {
    p(`<b class="o-h">${esc(`${tk('n1')} ${tk('n2')}`)}</b> <span class="o-m">·</span> <span class="o-a">${esc(tk('role'))}</span>`);
    p(esc(tk('lede')));
    p(esc(tk('status')), 'o-w');
  },
  whoami() {
    p(`${esc(`${tk('n1')} ${tk('n2')}`)} <span class="o-m">—</span> ${esc(tk('role'))} <span class="o-m">· ${esc(tx('nfLocV'))}</span>`);
  },
  experience() {
    for (const j of jobs) p(`<span class="o-w">${esc(tk(j.when))}</span>  <b class="o-h">${esc(tt(j.role))}</b> <span class="o-m">@</span> <span class="o-a">${esc(j.company)}</span>`);
  },
  projects() {
    const l = lang();
    for (const x of projects) {
      p(`<b class="o-h">${esc(x.n)}</b> <span class="o-m">— ${esc(x[l] || x.en)}</span>`);
      p(`   ${x.demo ? `${A(x.demo, 'demo ↗')}   ` : ''}${A(x.code, 'code ↗')}`);
    }
    p(esc(tx('tOpenHint')), 'o-m');
  },
  open(a) {
    const w = norm(a.join(' '));
    if (w === 'cv') return C.cv!([]);
    if (w === 'github' || w === 'linkedin') {
      const u = w === 'github' ? GITHUB : LINKEDIN;
      openUrl(u);
      p(esc(tx('tOpen')) + A(u, w === 'github' ? 'github.com/ali-aliyevv' : 'linkedin.com/in/əli-əliyev'));
      return;
    }
    const x = w ? projects.find((o) => o.id === w || o.id.startsWith(w) || norm(o.n).startsWith(w)) : undefined;
    if (!x) {
      p(esc(tx('tOpenNo') + projects.map((o) => o.id).join(', ')), 'o-er');
      SND.err();
      return;
    }
    const u = x.demo || x.code;
    openUrl(u);
    p(esc(tx('tOpen')) + A(u));
  },
  skills() {
    for (const g of skillGroups) p(`<span class="o-w">${esc(tt(g.title))}</span>  ${esc(g.chips.map((c) => tt(c)).join(' · '))}`);
  },
  education() {
    for (const d of degrees) p(`<span class="o-w">${esc(tt(d.when))}</span>  <b class="o-h">${esc(tk(d.degree))}</b> <span class="o-m">@</span> <span class="o-a">${esc(tk(d.school))}</span>`);
    p(esc(tk('cH')), 'o-c');
    for (const c of certificates) p(`  · ${esc(tt(c.title))} <span class="o-m">— ${esc(c.issuer)}</span>`);
  },
  contact() {
    p(`<span class="o-w">email   </span> <a href="mailto:${MAIL}">${MAIL}</a>`);
    p(`<span class="o-w">phone   </span> <a href="tel:${PHONE}">${PHONE_DISPLAY}</a>`);
    p(`<span class="o-w">linkedin</span> ${A(LINKEDIN, LINKEDIN_LABEL)}`);
    p(`<span class="o-w">github  </span> ${A(GITHUB)}`);
    if (cvAvailable()) p(`<span class="o-w">cv      </span> <a href="${CV_FILE}" download>${CV_FILE}</a>`);
  },
  async github() {
    p(esc(tx('tGhLoad')), 'o-m');
    end();
    const d = await ghData();
    if (!d) {
      p(`${esc(tx('tGhFail'))} ${A(GITHUB)}`, 'o-er');
      return;
    }
    p(`${esc(tx('tGhHead'))} <span class="o-m">(${d.length} ${esc(tx('tRepos'))})</span>`, 'o-a');
    let rtf: Intl.RelativeTimeFormat | null = null;
    try {
      rtf = new Intl.RelativeTimeFormat(lang(), { numeric: 'auto' });
    } catch {
      /* no relative time support */
    }
    for (const r of d.slice(0, 8)) p(`  ${A(r.u, r.n)}${r.l ? ` <span class="o-w">${esc(r.l)}</span>` : ''} <span class="o-m">· ${esc(ago(r.p, rtf))}</span>`);
  },
  neofetch() {
    const logo = '▄▀▀▄  ▄▀▀▄\n█▄▄█  █▄▄█\n█  █  █  █', rEl = $('#repoN'), rn = rEl ? rEl.dataset.count : '25';
    const rows: [string, string][] = [
      [tx('nfRole'), tk('role')],
      [tx('nfLoc'), tx('nfLocV')],
      ['Data', 'SQL · Python · pandas · EDA'],
      ['BI', 'Qlik Sense · Tableau · Power BI'],
      ['Web', 'React · Next.js · TypeScript'],
      ['ML', 'scikit-learn · XGBoost · SHAP'],
      [tx('nfRepos'), `${rn} ${tx('nfPub')} · ${projects.filter((x) => x.demo).length} ${tx('nfLive')}`],
      [tx('nfLang'), tx('nfLangV')],
      [tx('nfStat'), tx('nfStatV')],
    ];
    blk(`<div class="nf"><pre aria-hidden="true">${logo}</pre><div><p><b class="o-a">ali</b>@<b class="o-a">portfolio</b></p><p class="o-m">${'─'.repeat(17)}</p>${rows.map((r) => `<p><span class="o-w">${esc(r[0])}</span>: ${esc(r[1])}</p>`).join('')}<p class="nfs" aria-hidden="true"><i style="background:var(--blue)"></i><i style="background:var(--ice)"></i><i style="background:var(--ember)"></i><i style="background:var(--ember2)"></i><i style="background:var(--mute)"></i><i style="background:var(--ink)"></i></p></div></div>`);
  },
  zen(a) {
    const s = ZEN_ARGS[norm(a[0] || '')];
    p(esc(tx('tZen')), 'o-a');
    thenClose(450, () => enterZen(s));
  },
  warp() {
    p(esc(tx('tWarp')), 'o-a');
    thenClose(450, () => warp(() => enterZen('galaxy')));
  },
  lang(a) {
    const l = norm(a[0] || '');
    if (l !== 'az' && l !== 'en') {
      p('lang az · lang en', 'o-m');
      return;
    }
    setLang(l);
    p(esc(tx('tLangOk')), 'o-a');
  },
  sound(a) {
    const w = norm(a[0] || ''), want = w === 'on' ? true : w === 'off' ? false : !SND.on;
    if (want !== SND.on) toggleSound();
    p(esc(SND.on ? tx('sndOn') : tx('sndOff')), 'o-a');
  },
  goto(a) {
    const k = norm(a[0] || ''), id = own(SECTIONS, k) ? SECTIONS[k] : undefined;
    if (!id) {
      p(`${esc(tx('tGotoNo'))}${SECTION_IDS.join(', ')}`, 'o-er');
      SND.err();
      return;
    }
    closeTerminal(false);
    goTo(id);
  },
  cv() {
    if (getCV()) p(esc(tx('cvDl')), 'o-a');
    else p(esc(tx('tCvNo')), 'o-m');
  },
  resume(a) {
    const l = norm(a[0] || ''), lg = l === 'az' || l === 'en' ? l : lang();
    p(esc(tx('tRes')), 'o-a');
    thenClose(350, () => openResume(lg));
  },
  tour() {
    p(esc(tx('tTour')), 'o-a');
    thenClose(450, startTour);
  },
  story() {
    p(esc(tx('tStory')), 'o-a');
    thenClose(350, () => goTo('story'));
  },
  async weather() {
    p(esc(tx('tWxLoad')), 'o-m');
    end();
    const d = await weather.get();
    if (!d) {
      p(esc(tx('tWxNo')), 'o-er');
      return;
    }
    p(esc(weather.line()), 'o-a');
    p(esc(tx('tWxFx')), 'o-m');
  },
  date() {
    let s: string;
    try {
      s = new Date().toLocaleString(lang() === 'az' ? 'az-AZ' : 'en-GB', { timeZone: 'Asia/Baku', dateStyle: 'full', timeStyle: 'medium' });
    } catch {
      s = new Date().toString();
    }
    p(`${esc(s)} <span class="o-m">· Baku, GMT+4</span>`);
  },
  echo(a) {
    p(esc(a.join(' ')));
  },
  history() {
    hist.forEach((h, i) => p(`<span class="o-m">${String(i + 1).padStart(3, ' ')}</span>  ${esc(h)}`));
  },
  clear() {
    out.innerHTML = '';
  },
  exit() {
    closeTerminal();
  },
  ls() {
    p(FILES.map((f) => (f.endsWith('/') ? `<span class="o-a">${f}</span>` : f)).join('   '));
  },
  cat(a) {
    const f = norm(a[0] || ''), m = own(CAT, f) ? CAT[f] : undefined;
    if (!m) {
      p(`cat: ${esc(a[0] || '')}: ${esc(tx('tNoFile'))}`, 'o-er');
      return;
    }
    if (m === 'json') {
      const o: Record<string, string[]> = {};
      for (const g of skillGroups) o[tt(g.title)] = g.chips.map((c) => tt(c));
      p(esc(JSON.stringify(o, null, 2)), 'o-a');
      return;
    }
    return C[m]!([]);
  },
  sudo(a) {
    const w = norm(a.join(' '));
    if (/^hire[- ]?ali/.test(w)) {
      p(esc(tx('tSudoPw')), 'o-m');
      setTimeout(() => {
        if (!st) return;
        p(esc(tx('tSudoOk')), 'o-a');
        end();
        SND.ok();
        thenClose(700, () => warp(() => jumpTo('contact')));
      }, RM ? 0 : 650);
      return;
    }
    if (/^rm\b/.test(w)) return C.rm!([]);
    p(esc(tx('tSudoNo')), 'o-er');
    SND.err();
  },
  rm() {
    p(esc(tx('tRm')), 'o-er');
    SND.err();
  },
  hello() {
    p(esc(tx('tHi')));
  },
  coffee() {
    p(esc(tx('tCoffee')));
  },
};

/** Runs one command line. */
export function runCommand(line: string): void {
  const raw = line.trim();
  p(PS + esc(raw), 'o-c');
  if (!raw) {
    end();
    return;
  }
  if (hist[hist.length - 1] !== raw) hist.push(raw);
  if (hist.length > 60) hist.shift();
  hi = hist.length;
  const parts = raw.split(/\s+/), c0 = norm(parts[0] ?? ''), name = own(C, c0) ? c0 : own(ALIASES, c0) ? ALIASES[c0] : undefined;
  const cmd = name && own(C, name) ? C[name] : undefined;
  if (cmd) {
    try {
      const r = cmd(parts.slice(1));
      if (r) r.then(end, end);
    } catch (e) {
      p(esc(String(e instanceof Error ? e.message : e)), 'o-er');
    }
  } else {
    p(esc(`${tx('tNf')}${parts[0]} · ${tx('tTry')}`), 'o-er');
    SND.err();
  }
  end();
}

function complete(): void {
  const v = inp.value, parts = v.replace(/^\s+/, '').split(/\s+/);
  const show = (m: readonly string[]): void => {
    p(PS + esc(v), 'o-c');
    p(esc(m.join('   ')), 'o-m');
    end();
  };
  if (parts.length <= 1) {
    const w = norm(parts[0] || ''), m = CMDS.filter((c) => c.startsWith(w));
    if (m.length === 1) inp.value = `${m[0]} `;
    else if (m.length > 1) {
      const c = common(m);
      if (c.length > w.length) inp.value = c;
      else show(m);
    }
    return;
  }
  const c0 = norm(parts[0] ?? ''), w = norm(parts[parts.length - 1] ?? ''), o = own(OPTS, c0) ? OPTS[c0]! : [], m = o.filter((x) => x.startsWith(w));
  if (m.length === 1) {
    parts[parts.length - 1] = m[0]!;
    inp.value = parts.join(' ') + (m[0]!.endsWith('/') ? '' : ' ');
  } else if (m.length > 1) {
    const c = common(m);
    if (c.length > w.length) {
      parts[parts.length - 1] = c;
      inp.value = parts.join(' ');
    } else show(m);
  }
}

function banner(): void {
  p('<b class="o-a">ali@portfolio</b> <span class="o-m">· v4.0</span>');
  p(esc(tx('tWel')), 'o-h');
  p(esc(tx('tHelp1')), 'o-m');
  p(`${PS}neofetch`, 'o-c');
  C.neofetch!([]);
}

export function openTerminal(): void {
  if (!box) return;
  if (st) {
    inp.focus();
    return;
  }
  closeAll();
  st = true;
  prev = document.activeElement;
  clearTimeout(hideTimer);
  box.hidden = false;
  lockScroll(true);
  void box.offsetWidth;
  box.classList.add('open');
  if (!booted) {
    booted = true;
    banner();
  }
  end();
  inp.focus({ preventScroll: true });
  SND.open();
}

export function closeTerminal(restore = true): void {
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

export const terminalOpen = (): boolean => st;

export function initTerminal(): void {
  const b = $('#term');
  if (!b) return;
  box = b;
  out = req('#tmo');
  inp = req<HTMLInputElement>('#tmi');
  xb = req<HTMLButtonElement>('.tm-x', b);
  req<HTMLFormElement>('#tmf').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = inp.value;
    inp.value = '';
    runCommand(v);
  });
  inp.addEventListener('input', () => SND.key());
  inp.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) xb.focus();
      else complete();
      return;
    }
    if (e.key === 'ArrowUp') {
      if (hist.length) {
        e.preventDefault();
        hi = Math.max(0, hi - 1);
        inp.value = hist[hi] ?? '';
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      if (hist.length) {
        e.preventDefault();
        hi = Math.min(hist.length, hi + 1);
        inp.value = hist[hi] || '';
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeTerminal();
      return;
    }
    if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) {
      e.preventDefault();
      out.innerHTML = '';
    }
  });
  xb.addEventListener('click', () => closeTerminal());
  xb.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      inp.focus();
    }
  });
  b.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.classList.contains('tm-bg')) closeTerminal();
  });
  out.addEventListener('click', (e) => {
    if (!(e.target instanceof Element && e.target.closest('a')) && !String(getSelection() ?? '')) inp.focus({ preventScroll: true });
  });
  registerOverlay({ isOpen: () => st, close: closeTerminal }, 2);
}
