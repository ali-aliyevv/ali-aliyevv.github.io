// The CV PDF and the clipboard.
import { $$ } from '../core/dom';
import { tx } from '../core/i18n';
import { CV_FILE } from '../../data/profile';
import { SND } from './sound';
import { toast } from './toast';

let cvOK = false;

/** The PDF is reachable (always on the live site; not in previews that cannot serve it). */
export const cvAvailable = (): boolean => cvOK;

/** Checks that the PDF is served, then reveals the download buttons. */
export function checkCV(): void {
  if (location.protocol === 'file:' || !window.fetch) return;
  fetch(CV_FILE, { method: 'HEAD', cache: 'no-store' })
    .then((r) => {
      if (r.ok && /pdf/i.test(r.headers.get('content-type') || '')) {
        cvOK = true;
        for (const e of $$('.cvx')) e.hidden = false;
      }
    })
    .catch(() => {});
}

/** Downloads the PDF; false when it is not available. */
export function getCV(): boolean {
  if (!cvOK) return false;
  const a = document.createElement('a');
  a.href = CV_FILE;
  a.download = CV_FILE;
  document.body.append(a);
  a.click();
  a.remove();
  toast(tx('cvDl'));
  return true;
}

/** Copies text and confirms with a toast (or shows the text if copying is blocked). */
export async function copyText(s: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(s);
    toast(`${tx('copied')} · ${s}`);
    SND.ok();
  } catch {
    toast(`${tx('cpFail')} ${s}`);
  }
}
