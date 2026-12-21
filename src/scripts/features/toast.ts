import { $ } from '../core/dom';

/** Shows a short message at the bottom of the screen (at most three at a time). */
export function toast(msg: string): void {
  const box = $('#toasts');
  if (!box) return;
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = '<i aria-hidden="true"></i>';
  t.append(document.createTextNode(msg));
  box.append(t);
  while (box.children.length > 3) box.firstElementChild?.remove();
  setTimeout(() => {
    t.classList.add('out');
    setTimeout(() => t.remove(), 450);
  }, 2800);
}
