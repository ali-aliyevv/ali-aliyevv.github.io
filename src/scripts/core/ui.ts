// Small shared UI services: scroll locking, navigation, focus return and the overlay registry.
import { $ } from './dom';
import { RM, root } from './env';

let locks = 0;
/** Locks page scroll while any overlay is open (counted, so overlays can nest). */
export function lockScroll(on: boolean): void {
  locks = Math.max(0, locks + (on ? 1 : -1));
  document.body.style.overflow = locks ? 'hidden' : '';
}

/** Smooth-scrolls to a section ("top" is the page top). */
export function goTo(id: string): void {
  if (id === 'top') {
    scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
    return;
  }
  document.getElementById(id)?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
}

/** Jumps to a section without smooth scrolling. */
export function jumpTo(id: string): void {
  const sb = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  if (id === 'top') scrollTo(0, 0);
  else document.getElementById(id)?.scrollIntoView({ block: 'start' });
  root.style.scrollBehavior = sb;
}

/** Opens a URL in a new tab, as a user click would. */
export function openUrl(u: string): void {
  const a = document.createElement('a');
  a.href = u;
  a.target = '_blank';
  a.rel = 'noopener';
  document.body.append(a);
  a.click();
  a.remove();
}

/** Gives focus back to where it was before an overlay opened (the menu button if that was inside the menu). */
export function focusBack(el: Element | null): void {
  let t = el;
  if (t?.closest('#menu')) t = $('#mbtn');
  if (t && 'focus' in t && typeof t.focus === 'function' && document.contains(t)) (t as HTMLElement).focus({ preventScroll: true });
}

export interface Overlay {
  isOpen(): boolean;
  close(restoreFocus?: boolean): void;
}

const overlays: { o: Overlay; order: number }[] = [];

/** Registers something that closeAll() must close. Lower order closes first. */
export function registerOverlay(o: Overlay, order: number): void {
  overlays.push({ o, order });
  overlays.sort((a, b) => a.order - b.order);
}

/** Closes every open overlay without moving focus: palette, terminal, CV, tour, menu, zen. */
export function closeAll(): void {
  for (const { o } of overlays) if (o.isOpen()) o.close(false);
}
