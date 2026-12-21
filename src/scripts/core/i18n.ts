// The current language and lookups into the dictionaries. Every lookup falls back to English.
import { az, en, uiAz, uiEn } from '../../i18n';
import type { Lang, Msg, PageDict, PageKey, Txt, UiDict, UiListKey, UiTextKey } from '../../i18n';
import { plain } from './text';

const PAGE: Record<Lang, PageDict> = { en, az };
const UI: Record<Lang, UiDict> = { en: uiEn, az: uiAz };

let current: Lang = 'en';

/** The language the page is shown in. */
export const lang = (): Lang => current;
export const setCurrentLang = (l: Lang): void => {
  current = l;
};

/** Raw page-dictionary value (HTML, or list items). */
export const pageMsg = (k: PageKey, l: Lang = current): Msg => PAGE[l][k] ?? en[k];

/** Plain text of a page key. */
export function tk(k: PageKey, l: Lang = current): string {
  const v = pageMsg(k, l);
  return plain(typeof v === 'string' ? v : v.join(','));
}

/** Plain text of content data: a literal as is, a key looked up. */
export const tt = (v: Txt, l: Lang = current): string => (typeof v === 'string' ? v : tk(v.k, l));

/** A UI string. */
export const tx = (k: UiTextKey, l: Lang = current): string => (UI[l][k] as string | undefined) ?? uiEn[k];

/** A UI list. */
export const txl = (k: UiListKey, l: Lang = current): readonly string[] =>
  (UI[l][k] as readonly string[] | undefined) ?? uiEn[k];

/** Fills {name} placeholders. */
export const fill = (s: string, vars: Record<string, string | number>): string =>
  s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

type Hook = (l: Lang) => void;
const hooks: Hook[] = [];

/** Runs after every language switch, once the page text has been swapped. */
export const onLang = (fn: Hook): void => {
  hooks.push(fn);
};
export const runLangHooks = (l: Lang): void => {
  for (const fn of hooks) fn(l);
};
