import type { en } from './en';
import type { uiEn } from './ui';

export type Lang = 'en' | 'az';
export const LANGS: readonly Lang[] = ['en', 'az'];

/** A dictionary value: HTML text, or the items of a list. */
export type Msg = string | readonly string[];

/** Keys of the page text: elements carry them as data-k="key" (or data-ka="key" for aria-labels). */
export type PageKey = keyof typeof en;
export type PageDict = { readonly [K in PageKey]?: Msg };

type UiEn = typeof uiEn;
export type UiKey = keyof UiEn;
/** UI keys whose value is a single string. */
export type UiTextKey = { [K in UiKey]: UiEn[K] extends string ? K : never }[UiKey];
/** UI keys whose value is a list of strings. */
export type UiListKey = Exclude<UiKey, UiTextKey>;
export type UiDict = { readonly [K in UiKey]?: UiEn[K] extends string ? string : readonly string[] };

/** Text in content data: a literal that is the same in every language, or a page-dictionary key. */
export type Txt = string | { readonly k: PageKey };
