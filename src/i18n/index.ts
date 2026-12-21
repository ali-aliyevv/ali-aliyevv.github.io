export { en } from './en';
export { az } from './az';
export { uiEn, uiAz } from './ui';
export { roleWords } from './words';
export { LANGS } from './types';
export type { Lang, Msg, PageKey, PageDict, UiKey, UiTextKey, UiListKey, UiDict, Txt } from './types';

import { en } from './en';
import type { PageKey, Txt } from './types';

/** The HTML that an element with data-k="key" renders at build time (English). */
export function enHtml(k: PageKey): string {
  const v = en[k];
  return typeof v === 'string' ? v : v.map((x) => `<li>${x}</li>`).join('');
}

/** The dictionary key of a Txt, if it has one. */
export const keyOf = (v: Txt): PageKey | undefined => (typeof v === 'string' ? undefined : v.k);
