// Live data from the public GitHub API: the repo count in the hero, and the latest repos
// for the terminal and the assistant. Cached in sessionStorage for an hour.
import { $ } from '../core/dom';
import { GITHUB_USER } from '../../data/profile';

export interface Repo {
  /** name */
  n: string;
  /** main language */
  l: string;
  /** last push, ISO time */
  p: string;
  /** URL */
  u: string;
}

interface ApiRepo {
  name?: unknown;
  language?: unknown;
  pushed_at?: unknown;
  html_url?: unknown;
}

let pending: Promise<Repo[] | null> | null = null;

/** Public repos, most recently pushed first; null if the API cannot be reached. */
export function ghData(): Promise<Repo[] | null> {
  if (pending) return pending;
  pending = (async () => {
    try {
      const c = JSON.parse(sessionStorage.getItem('aa-gh') || 'null') as { t: number; d: unknown } | null;
      if (c && Date.now() - c.t < 36e5 && Array.isArray(c.d)) return c.d as Repo[];
    } catch {
      /* no cache */
    }
    const ctl = new AbortController();
    const tm = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`, {
        signal: ctl.signal,
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const a: unknown = await r.json();
      if (!Array.isArray(a)) throw new Error('bad data');
      const d = (a as ApiRepo[])
        .map((x) => ({ n: String(x.name || ''), l: String(x.language || ''), p: String(x.pushed_at || ''), u: String(x.html_url || '') }))
        .filter((x) => /^https:\/\/github\.com\//.test(x.u));
      try {
        sessionStorage.setItem('aa-gh', JSON.stringify({ t: Date.now(), d }));
      } catch {
        /* storage full or blocked */
      }
      return d;
    } catch {
      pending = null;
      return null;
    } finally {
      clearTimeout(tm);
    }
  })();
  return pending;
}

const UNITS: readonly [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31536e3],
  ['month', 2592e3],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
];

/** "3 days ago", localised when a formatter is given. */
export function ago(iso: string, rtf: Intl.RelativeTimeFormat | null): string {
  const s = (Date.parse(iso) - Date.now()) / 1000;
  if (!isFinite(s)) return '';
  for (const [unit, sec] of UNITS) {
    if (Math.abs(s) >= sec) {
      const v = Math.round(s / sec);
      return rtf ? rtf.format(v, unit) : `${Math.abs(v)} ${unit}${Math.abs(v) > 1 ? 's' : ''} ago`;
    }
  }
  return rtf ? rtf.format(0, 'minute') : 'now';
}

/** On the live site, replaces the built-in repo count with the real one. */
export function initRepoCount(): void {
  if (!/github\.io$/.test(location.hostname)) return;
  setTimeout(() => {
    void ghData().then((d) => {
      const el = $('#repoN');
      if (!d || !el) return;
      const n = d.length;
      if (n > 0 && n < 100 && n !== Number(el.dataset.count)) {
        el.dataset.count = String(n);
        el.textContent = String(n);
      }
    });
  }, 3400);
}
