const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapes text for use in HTML. */
export const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (c) => ESC[c] ?? c);

/** An element's text with whitespace collapsed. */
export const txt = (el: Element | null | undefined): string =>
  el ? (el.textContent ?? '').replace(/\s+/g, ' ').trim() : '';

/** The text of an HTML string. */
export function plain(html: string): string {
  const d = document.createElement('div');
  d.innerHTML = html;
  return txt(d);
}

/** Lowercase, no diacritics, ə→e and ı→i: for matching what people type in either language. */
export const norm = (s: string): string =>
  String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ə/g, 'e').replace(/ı/g, 'i');

/** The event comes from a text field, so single-key shortcuts must not fire. */
export function isTyping(e: Event): boolean {
  const t = e.target;
  return t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
}

export const own = (o: object, k: PropertyKey): boolean => Object.prototype.hasOwnProperty.call(o, k);

export const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
