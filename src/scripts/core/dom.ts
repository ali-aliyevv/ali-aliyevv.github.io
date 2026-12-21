/** querySelector shorthand. */
export const $ = <E extends Element = HTMLElement>(sel: string, root: ParentNode = document): E | null =>
  root.querySelector<E>(sel);

/** querySelectorAll as an array. */
export const $$ = <E extends Element = HTMLElement>(sel: string, root: ParentNode = document): E[] =>
  Array.from(root.querySelectorAll<E>(sel));

/** querySelector for an element the page always has: throws if it is missing. */
export function req<E extends Element = HTMLElement>(sel: string, root: ParentNode = document): E {
  const el = root.querySelector<E>(sel);
  if (!el) throw new Error(`Missing element: ${sel}`);
  return el;
}

/** The event target, or its closest ancestor, that matches the selector. */
export function closest<E extends Element = HTMLElement>(e: Event, sel: string): E | null {
  const t = e.target;
  return t instanceof Element ? t.closest<E>(sel) : null;
}

/** Forces a style recalculation, so a class added next frame animates from the current state. */
export const reflow = (el: HTMLElement): void => {
  void el.offsetWidth;
};
