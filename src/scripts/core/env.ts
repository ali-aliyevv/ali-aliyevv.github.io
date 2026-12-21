/** The <html> element. */
export const root = document.documentElement;

/** The visitor asked for reduced motion: no intro, no animation loops, instant transitions. */
export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A precise pointer that can hover (mouse or trackpad): enables the custom cursor and tilt. */
export const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;

export const HAS_IO = 'IntersectionObserver' in window;

export const MAC = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || '');

/** How the palette shortcut is written on this platform. */
export const KK = MAC ? '⌘K' : 'Ctrl K';
