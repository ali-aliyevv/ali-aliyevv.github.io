// Live Baku weather from Open-Meteo: a chip in the hero, and the wind, rain, snow, storms,
// sunrise and sunset all steer the particle field.
import { $ } from '../core/dom';
import { RM } from '../core/env';
import { fill, lang, tx } from '../core/i18n';
import type { Lang } from '../../i18n';
import { glx } from '../fx/particles';

const API =
  'https://api.open-meteo.com/v1/forecast?latitude=40.41&longitude=49.87&current=temperature_2m,wind_speed_10m,wind_direction_10m,weather_code,is_day,precipitation&daily=sunrise,sunset&wind_speed_unit=ms&timezone=Asia%2FBaku&forecast_days=1';

export interface Weather {
  /** temperature, °C */
  t: number;
  /** wind speed, m/s */
  ws: number;
  /** wind direction, degrees (where it blows from) */
  wd: number;
  /** WMO weather code */
  wc: number | null;
  /** 1 by day, 0 at night */
  day: number | null;
  /** precipitation, mm */
  pr: number | null;
  /** sunrise and sunset, minutes after midnight */
  sr: number | null;
  ss: number | null;
  /** time of the reading, minutes after midnight */
  at: number | null;
}

type Kind = '' | 'storm' | 'snow' | 'rain';
type Sector = 'N' | 'S' | 'E' | 'W';

const SECTOR_KEY = { N: 'wN', S: 'wS', E: 'wE', W: 'wW' } as const;
const SECTOR_DETAIL_KEY = { N: 'wNd', S: 'wSd' } as const;
const KIND_KEY = { storm: 'w_storm', snow: 'w_snow', rain: 'w_rain' } as const;

let d: Weather | null = null;
let pending: Promise<Weather | null> | null = null;
let stormTimer = 0;

const num = (v: unknown): number | null => (typeof v === 'number' && isFinite(v) ? v : null);
const hm = (s: unknown): number | null => {
  const m = /T(\d{2}):(\d{2})/.exec(String(s || ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
let bakuFmt: Intl.DateTimeFormat | null = null;
try {
  bakuFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Baku', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
} catch {
  /* no time zone support */
}
const nowMinutes = (): number | null => {
  if (!bakuFmt) return null;
  const m = /(\d{2}):(\d{2})/.exec(bakuFmt.format(new Date()));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const hh = (m: number): string => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

function load(): Promise<Weather | null> {
  if (pending) return pending;
  pending = (async () => {
    try {
      const c = JSON.parse(sessionStorage.getItem('aa-wx') || 'null') as { t: number; d: Weather | null } | null;
      if (c && Date.now() - c.t < 9e5 && c.d && typeof c.d.t === 'number') return c.d;
    } catch {
      /* no cache */
    }
    const ctl = new AbortController();
    const tm = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(API, { signal: ctl.signal });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = (await r.json()) as { current?: Record<string, unknown>; daily?: { sunrise?: unknown; sunset?: unknown } } | null;
      const c = j?.current, dl = j?.daily;
      if (!c) throw new Error('bad data');
      const t = num(c.temperature_2m), ws = num(c.wind_speed_10m), wd = num(c.wind_direction_10m);
      if (t == null || ws == null || wd == null) throw new Error('bad data');
      const o: Weather = {
        t,
        ws,
        wd,
        wc: num(c.weather_code),
        day: num(c.is_day),
        pr: num(c.precipitation),
        sr: dl && Array.isArray(dl.sunrise) ? hm(dl.sunrise[0]) : null,
        ss: dl && Array.isArray(dl.sunset) ? hm(dl.sunset[0]) : null,
        at: hm(c.time),
      };
      try {
        sessionStorage.setItem('aa-wx', JSON.stringify({ t: Date.now(), d: o }));
      } catch {
        /* storage full or blocked */
      }
      return o;
    } catch {
      return null;
    } finally {
      clearTimeout(tm);
    }
  })();
  return pending;
}

const kind = (c: number | null): Kind =>
  c == null ? '' : c >= 95 ? 'storm' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : (c >= 51 && c <= 67) || (c >= 80 && c <= 82) ? 'rain' : '';
const sector = (deg: number): Sector => {
  const a = ((deg % 360) + 360) % 360;
  return a >= 315 || a <= 45 ? 'N' : a >= 135 && a <= 225 ? 'S' : a < 135 ? 'E' : 'W';
};
const wind = (w: Weather): string => (w.ws < 1.5 ? tx('wCalm') : `${tx(SECTOR_KEY[sector(w.wd)])} ${Math.round(w.ws)} m/s`);

/** Updates the hero chip (again after a language switch). */
function render(): void {
  const box = $('#wx');
  if (!d || !box) return;
  const k = kind(d.wc), tE = $('#wxT'), sE = $('#wxS'), rE = $('#wxR'), att = $('#wxa');
  if (tE) tE.textContent = `${Math.round(d.t)}°C${k ? ` · ${tx(KIND_KEY[k])}` : ''}`;
  if (sE) sE.textContent = wind(d);
  if (rE) {
    rE.style.display = d.ws < 1.5 ? 'none' : '';
    rE.style.setProperty('--wd', `${((d.wd + 180) % 360).toFixed(0)}deg`);
  }
  box.title = fill(tx('wTip'), { h: d.at != null ? hh(d.at) : '' });
  box.hidden = false;
  if (att) att.hidden = false;
}

/** Hands the weather to the particle field: wind direction and strength, rain, snow, golden hour, night. */
function fx(): void {
  if (!d || glx.status === 'failed' || RM) return;
  const a = (d.wd * Math.PI) / 180, k = kind(d.wc), n = nowMinutes();
  let warm = 0, night = d.day === 0 ? 1 : 0;
  if (n != null && d.sr != null && d.ss != null) {
    const g = Math.min(Math.abs(n - d.sr), Math.abs(n - d.ss));
    warm = g <= 45 ? 1 - g / 90 : 0;
    night = n < d.sr - 25 || n > d.ss + 25 ? 1 : 0;
  }
  glx.weather({
    x: -Math.sin(a),
    y: -Math.cos(a),
    s: Math.min(1, d.ws / 15),
    rain: k === 'rain' || k === 'storm' ? Math.min(1, 0.55 + (d.pr || 0) / 4) : 0,
    snow: k === 'snow' ? 1 : 0,
    warm,
    night,
  });
  clearTimeout(stormTimer);
  if (k === 'storm') {
    const zap = (): void => {
      if (!document.hidden) glx.burst(Math.random() * 1.6 - 0.8, Math.random() * 1.2 - 0.3);
      stormTimer = window.setTimeout(zap, 6000 + Math.random() * 7000);
    };
    stormTimer = window.setTimeout(zap, 3000);
  }
}

function set(o: Weather | null): Weather | null {
  if (!o) {
    pending = null;
    return null;
  }
  d = o;
  render();
  fx();
  return o;
}

/** "Baku now: 14°C. Wind: north (khazri), 9 m/s." in a language (the page's by default). */
function line(l: Lang = lang()): string {
  if (!d) return '';
  const k = kind(d.wc);
  let w = tx('wCalm', l);
  if (d.ws >= 1.5) {
    const s = sector(d.wd);
    w = `${tx(SECTOR_KEY[s], l)}${s === 'N' || s === 'S' ? ` (${tx(SECTOR_DETAIL_KEY[s], l)})` : ''}, ${Math.round(d.ws)} m/s`;
  }
  return fill(tx('wLine', l), { t: String(Math.round(d.t)), k: k ? `, ${tx(KIND_KEY[k], l)}` : '', w });
}

export const weather = {
  /** Starts fetching (not from file:// previews) and refreshes every 15 minutes. */
  init(): void {
    if (location.protocol === 'file:' || !window.fetch) return;
    setTimeout(() => void load().then(set), RM ? 600 : 2600);
    setInterval(() => {
      if (document.hidden) return;
      pending = null;
      try {
        sessionStorage.removeItem('aa-wx');
      } catch {
        /* ignore */
      }
      void load().then(set);
    }, 9e5);
    setInterval(fx, 3e5);
  },
  render,
  line,
  get: (): Promise<Weather | null> => (d ? Promise.resolve(d) : load().then(set)),
  ready: (): boolean => !!d,
  short: (): string => (d ? `${Math.round(d.t)}°C · ${wind(d)}` : ''),
};
