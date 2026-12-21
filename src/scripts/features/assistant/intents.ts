// Understanding a question: normalise it, score it against the intents' keywords, and guess
// whether it was asked in Azerbaijani or English. Pure functions, no DOM.
import { norm } from '../../core/text';
import type { Lang } from '../../../i18n';
import { INTENTS, UNKNOWN_TECH, type UnknownTech } from './data';

/** [keyword, weight, whole word only] */
type Keyword = readonly [kw: string, weight: number, exact: boolean];

/** The intents with their keywords parsed: ! strong (4), ~ weak (1), otherwise 2; = whole word only. */
const K: readonly { id: string; k: readonly Keyword[] }[] = INTENTS.map(([id, ks]) => ({
  id,
  k: ks.map((raw): Keyword => {
    let s = raw, w = 2, ex = false;
    if (s[0] === '!') {
      w = 4;
      s = s.slice(1);
    } else if (s[0] === '~') {
      w = 1;
      s = s.slice(1);
    }
    if (s[0] === '=') {
      ex = true;
      s = s.slice(1);
    }
    return [norm(s), w, ex];
  }),
}));

/** Lowercase, no diacritics or punctuation, padded with spaces so keywords can match on word starts. */
export const clean = (s: string): string =>
  ` ${norm(s).replace(/[^a-z0-9а-я#+.\-\s]/g, ' ').replace(/\.(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim()} `;

export type Match = { id: 'tech'; u: UnknownTech } | { id: string; weak?: boolean; u?: undefined };

/** The best intent for a cleaned question; weak when only weak keywords matched. On a tie the earlier intent wins. */
export function match(t: string): Match | null {
  let best: string | null = null, bs = 0;
  for (const it of K) {
    let s = 0;
    for (const [kw, w, ex] of it.k) if (t.includes(` ${kw}${ex ? ' ' : ''}`)) s += w;
    if (s > bs) {
      bs = s;
      best = it.id;
    }
  }
  if (bs < 4) {
    const u = UNKNOWN_TECH.find((x) => t.includes(` ${x[0]} `));
    if (u) return { id: 'tech', u };
  }
  if (!best && /^ (ali|eli|али)( (aliyev|eliyev|алиев))? $/.test(t)) return { id: 'about' };
  return best ? { id: best, weak: bs < 2 } : null;
}

const AZW = / (salam|nedir|necedir|kimdir|haqqinda|layihe|tecrube|bacariq|tehsil|elaqe|harada|harda|varmi|bilir|nece|niye|hansi|onun|isleyib|oxuyub|sertifikat|nomre|yukle|gosterin|istifade|edib|olub|ucun)/;
const ENW = / (what|who|how|does|do|is|are|the|his|he|can|tell|show|where|which|about|please|thanks|hello|hi|hey|projects?|skills?|experience|education|contact)(?= )/;

/** The language to answer in: Azerbaijani letters or words, English words (Russian gets English), else the page's. */
export const detect = (raw: string, t: string, pageLang: Lang): Lang =>
  /[əğıİ]|[şçöü]/i.test(raw) || AZW.test(t) ? 'az' : ENW.test(t) || /[а-яё]/i.test(raw) ? 'en' : pageLang === 'az' ? 'az' : 'en';
