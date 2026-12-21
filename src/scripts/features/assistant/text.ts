import { pageMsg } from '../../core/i18n';
import { plain } from '../../core/text';
import type { Lang, Msg, PageKey } from '../../../i18n';

/** Plain text of a page-dictionary entry in a language (list items joined by spaces). */
export function pageText(l: Lang, k: string): string {
  const v = pageMsg(k as PageKey, l) as Msg | undefined;
  return v == null ? '' : plain(typeof v === 'string' ? v : v.join(' '));
}
