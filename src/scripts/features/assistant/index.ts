// The portfolio assistant: a chat panel that answers from this page first (intents and
// keywords in both languages), and only for questions outside it asks a free AI model
// (Pollinations, no key, about one reply per 45 seconds per visitor).
import { $, req } from '../../core/dom';
import { FINE, KK } from '../../core/env';
import { lang } from '../../core/i18n';
import { esc, plain, wait } from '../../core/text';
import type { Lang } from '../../../i18n';
import { GITHUB, LINKEDIN, MAIL, PHONE_DISPLAY } from '../../../data/profile';
import { projects } from '../../../data/projects';
import { SND } from '../sound';
import { tourOn } from '../tour';
import { zenOn } from '../zen';
import { createAnswers, type Reply } from './answers';
import { CERT, CHIPS, EDU, EXP, PROJECT_FACTS, SKILL_GROUPS, START, UI } from './data';
import { clean, detect, match } from './intents';
import { pageText } from './text';

const AI_URL = 'https://text.pollinations.ai/openai', AI_MODEL = 'openai-fast', AI_GAP = 46e3;

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

let fab: HTMLButtonElement, pan: HTMLElement, log: HTMLElement, inp: HTMLInputElement, sug: HTMLElement;
let sendB: HTMLButtonElement | null = null, tease: HTMLElement | null = null;
let isOpen = false, busy = false, started = false, aiAt = 0;
let curChips: readonly string[] | null = null;
let ready = false;
const hist: ChatMessage[] = [];
const ui = (k: keyof (typeof UI)['en']): string => UI[lang()][k];

const answers = createAnswers((ret) => closeAssistant(ret));
const { R, X, unknownTech, unknown } = answers;

/** What the AI model is told about Ali: only facts from this page. */
let KB = '';
function knowledge(): string {
  if (KB) return KB;
  KB = [
    'Ali Aliyev (Əli Əliyev): Data Analyst and Frontend Developer in Baku, Azerbaijan (GMT+4). Open to Data Analyst, BI and Frontend roles. Email is the fastest way to reach him.',
    `Experience: ${EXP.map((e) => `${e.w[0]}, ${e.r[0]} at ${e.c} (${e.d[0]})`).join('; ')}.`,
    `Education: ${EDU.map((e) => `${e.r[0]}, ${e.c[0]}, ${e.w[0]}`).join('; ')}.`,
    `Certificates: ${CERT.map((c) => `${c[0]} (${c[1]})`).join('; ')}.`,
    'Languages: Azerbaijani (native), Turkish (fluent), English (upper intermediate, IELTS 6.0, B2).',
    `Skills: ${SKILL_GROUPS.en.map((g) => `${g[0]}: ${g[1]}`).join('; ')}.`,
    `Projects: ${projects
      .map((p) => {
        const x = PROJECT_FACTS[p.id];
        return `${p.n}: ${x ? pageText('en', x[0]) : p.en}${x ? ` Stack: ${Array.isArray(x[1]) ? x[1][0] : x[1]}.` : ''}${p.demo ? ` Demo: ${p.demo}.` : ''} Code: ${p.code}`;
      })
      .join(' | ')} | QA and test automation: Selenium, cross-browser, API and interface tests, pytest with HTML reports (Software Testing program).`,
    `Contact: email ${MAIL}, phone ${PHONE_DISPLAY}, LinkedIn ${LINKEDIN}, GitHub ${GITHUB}.`,
    `This website has a 60-second guided tour, an interactive MagCool Pro case study, a terminal (\` key), a command palette (${KK}), zen mode, live Baku weather and a one-page CV generator (EN/AZ).`,
  ].join('\n');
  return KB;
}

async function aiAnswer(): Promise<string | null> {
  if (!window.fetch || Date.now() < aiAt) return null;
  aiAt = Date.now() + AI_GAP;
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 15e3);
  try {
    const sys = `You are the assistant on Ali Aliyev’s portfolio website, talking to visitors such as recruiters. Use only the facts below. If the answer is not in them, say you don’t know and suggest emailing Ali. Never invent details such as age, salary or opinions. Answer in the language of the visitor’s last message (Azerbaijani, English, Russian or Turkish), in 1 to 4 short sentences of plain text without markdown. Talk about Ali in the third person.\n\nFACTS:\n${knowledge()}`;
    const r = await fetch(AI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: AI_MODEL, messages: [{ role: 'system', content: sys }, ...hist.slice(-6)] }),
      signal: ctl.signal,
    });
    if (!r.ok) return null;
    const j = (await r.json()) as { choices?: { message?: { content?: unknown } }[] } | null;
    const c = j?.choices?.[0]?.message;
    let s = String(c?.content || '')
      .replace(/\*\*|__|`/g, '')
      .replace(/^#+\s*/gm, '')
      .split(/\n+/)
      .filter((x) => x.trim() && !/pollinations|🌸/i.test(x))
      .join('\n')
      .trim();
    if (!s) return null;
    if (s.length > 900) s = `${s.slice(0, 900).replace(/\s+\S*$/, '')}…`;
    return s;
  } catch {
    return null;
  } finally {
    clearTimeout(tm);
  }
}

const aiReply = (s: string): Reply => ({ h: `<span class="aib-tag" title="AI">AI</span><p>${esc(s).replace(/\n/g, '<br>')}</p>`, a: [X.mail(lang())], s: ['contact', 'proj', 'skills'] });

/* conversation UI */
function mk<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, html?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}

function addMe(s: string): HTMLElement {
  const d = mk('div', 'aib-m me');
  d.textContent = s;
  log.append(d);
  log.scrollTop = log.scrollHeight;
  return d;
}

function dots(): HTMLElement {
  const d = mk('div', 'aib-m bot', '<span class="aib-dots"><i></i><i></i><i></i></span>');
  d.setAttribute('aria-hidden', 'true');
  log.append(d);
  log.scrollTop = log.scrollHeight;
  return d;
}

/** Shows an answer, scrolled so the question it answers (anchor) is at the top. */
function say(r: Reply, anchor?: HTMLElement): void {
  const d = mk('div', 'aib-m bot', r.h), acts = (r.a || []).filter((x) => x != null);
  if (acts.length) {
    const row = mk('div', 'aib-acts');
    for (const x of acts) {
      let b: HTMLAnchorElement | HTMLButtonElement;
      const href = x.u || x.m;
      if (href) {
        const a = mk('a');
        a.href = href;
        if (x.u) {
          a.target = '_blank';
          a.rel = 'noopener';
        }
        b = a;
      } else {
        const bt = mk('button');
        bt.type = 'button';
        bt.addEventListener('click', () => x.f?.());
        b = bt;
      }
      b.textContent = x.t;
      row.append(b);
    }
    d.append(row);
  }
  log.append(d);
  chips(r.s || START);
  const a = anchor || d;
  log.scrollTop = Math.max(0, a.offsetTop - 10);
}

function chips(ids: readonly string[] | null): void {
  curChips = ids || START;
  sug.textContent = '';
  const i = lang() === 'az' ? 1 : 0;
  for (const id of curChips) {
    const c = CHIPS[id];
    if (!c) continue;
    const b = mk('button');
    b.type = 'button';
    b.textContent = c[i];
    b.addEventListener('click', () => void ask(c[i], id));
    sug.append(b);
  }
  sug.scrollLeft = 0;
}

function greet(): void {
  log.textContent = '';
  say({ h: ui('hi'), s: START });
}

/** Answers a question; `id` is set when it comes from a chip (then the intent is known). */
async function ask(rawIn: string, id?: string): Promise<void> {
  const raw = String(rawIn || '').replace(/\s+/g, ' ').trim().slice(0, 400);
  if (!raw || busy) return;
  busy = true;
  if (sendB) sendB.disabled = true;
  const me = addMe(raw);
  hist.push({ role: 'user', content: raw });
  const t = clean(raw), l: Lang = id ? lang() : detect(raw, t, lang()), m = id ? { id } : match(t), typing = dots(), t0 = Date.now();
  let r: Reply;
  try {
    const answer = m ? R[m.id] : undefined;
    if (m && m.id === 'tech' && m.u) r = unknownTech(l, m.u);
    else if (m && !('weak' in m && m.weak) && answer) r = await answer(l, t);
    else {
      const s = await aiAnswer();
      r = s ? aiReply(s) : answer ? await answer(l, t) : unknown(l);
    }
  } catch {
    r = unknown(l);
  }
  const dt = Date.now() - t0;
  if (dt < 420) await wait(420 - dt);
  typing.remove();
  say(r, me);
  hist.push({ role: 'assistant', content: plain(r.h).slice(0, 500) });
  if (hist.length > 12) hist.splice(0, hist.length - 12);
  busy = false;
  if (sendB) sendB.disabled = false;
  r.after?.();
}

function hideTease(): void {
  if (!tease) return;
  tease.classList.remove('on');
  tease.setAttribute('aria-hidden', 'true');
}

export function openAssistant(): void {
  if (!ready || isOpen) return;
  isOpen = true;
  hideTease();
  pan.classList.add('on');
  pan.setAttribute('aria-hidden', 'false');
  fab.setAttribute('aria-expanded', 'true');
  if (!started) {
    started = true;
    greet();
  }
  SND.open();
  setTimeout(() => {
    if (!isOpen) return;
    if (FINE) inp.focus();
    else pan.focus();
  }, 80);
}

/** Closes the panel; focus goes back to the button unless `focusFab` is false. */
export function closeAssistant(focusFab = true): void {
  if (!isOpen) return;
  isOpen = false;
  pan.classList.remove('on');
  pan.setAttribute('aria-hidden', 'true');
  fab.setAttribute('aria-expanded', 'false');
  SND.close();
  if (focusFab) fab.focus();
}

/** Puts the panel in the page's language (it runs at start-up too, drawing the first chips). */
export function assistantLang(): void {
  if (!ready) return;
  const set = (sel: string, f: (el: HTMLElement) => void): void => {
    const el = $(sel);
    if (el) f(el);
  };
  set('#aibL', (el) => (el.textContent = ui('fab')));
  fab.setAttribute('aria-label', ui('fab'));
  set('#aiwT', (el) => (el.textContent = ui('title')));
  set('#aiwS', (el) => (el.textContent = ui('sub')));
  inp.placeholder = ui('ph');
  inp.setAttribute('aria-label', ui('q'));
  sendB?.setAttribute('aria-label', ui('send'));
  set('#aix', (el) => el.setAttribute('aria-label', ui('close')));
  set('#air', (el) => el.setAttribute('aria-label', ui('reset')));
  set('#ain', (el) => (el.textContent = ui('note')));
  if (tease?.classList.contains('on')) tease.textContent = ui('tease');
  if (started && !hist.length) greet();
  else chips(curChips || START);
}

export function initAssistant(): void {
  const f = $<HTMLButtonElement>('#aib'), p = $('#aiw'), lg = $('#aim'), form = $<HTMLFormElement>('#aif'), i = $<HTMLInputElement>('#aii'), s = $('#ais');
  if (!f || !p || !lg || !form || !i || !s) return;
  fab = f;
  pan = p;
  log = lg;
  inp = i;
  sug = s;
  sendB = $<HTMLButtonElement>('#aisb');
  tease = $('#ait');
  ready = true;
  fab.addEventListener('click', () => {
    if (isOpen) closeAssistant();
    else openAssistant();
  });
  req('#aix').addEventListener('click', () => closeAssistant());
  req('#air').addEventListener('click', () => {
    if (busy) return;
    hist.length = 0;
    aiAt = 0;
    greet();
    inp.focus();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = inp.value;
    if (!v.trim() || busy) return;
    inp.value = '';
    void ask(v);
  });
  // keys typed in the panel stay in the panel (no terminal, tour or cheat-code shortcuts); Escape closes it
  pan.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeAssistant();
      return;
    }
    if (!(e.ctrlKey || e.metaKey)) e.stopPropagation();
  });
  const t = tease;
  if (t) {
    t.addEventListener('click', openAssistant);
    let seen = false;
    try {
      seen = !!sessionStorage.getItem('aa-bot');
    } catch {
      /* storage blocked */
    }
    if (!seen) {
      setTimeout(() => {
        if (isOpen || started || tourOn() || zenOn() || document.hidden) return;
        t.textContent = ui('tease');
        t.classList.add('on');
        t.setAttribute('aria-hidden', 'false');
        try {
          sessionStorage.setItem('aa-bot', '1');
        } catch {
          /* storage blocked */
        }
        setTimeout(hideTease, 9000);
      }, 9000);
    }
  }
}
