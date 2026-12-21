// Hyperspace: streaking stars on a canvas over the page. `mid` runs halfway through.
import { RM, root } from '../core/env';
import { SND } from '../features/sound';
import { glx } from './particles';

let warping = false;

interface Star {
  x: number;
  y: number;
  z: number;
  c: string;
}

export function warp(mid?: () => void): void {
  if (warping) return;
  if (RM) {
    mid?.();
    return;
  }
  warping = true;
  SND.warp();
  glx.kick(5);
  const cv = document.createElement('canvas');
  cv.className = 'warp';
  cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv);
  const x = cv.getContext('2d');
  if (!x) {
    cv.remove();
    warping = false;
    mid?.();
    return;
  }
  const W = innerWidth, H = innerHeight, dp = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(W * dp);
  cv.height = Math.round(H * dp);
  x.scale(dp, dp);
  const cs = getComputedStyle(root);
  const cols = ['--ice', '--ice', '--blue', '--ember', '--ember2'].map((v) => cs.getPropertyValue(v).trim() || '#fff').concat(['#fff', '#fff']);
  const n = W < 760 ? 240 : 460, F = Math.max(W, H) * 0.55, cx = W / 2, cy = H / 2;
  const reset = (s: Star): Star => {
    s.x = (Math.random() - 0.5) * 2.4;
    s.y = (Math.random() - 0.5) * 2.4;
    s.z = 0.05 + Math.random();
    s.c = cols[(Math.random() * cols.length) | 0] ?? '#fff';
    return s;
  };
  const stars: Star[] = [];
  for (let i = 0; i < n; i++) stars.push(reset({ x: 0, y: 0, z: 0, c: '#fff' }));
  const t0 = performance.now(), D = 2400;
  let fired = false, pv = t0;
  const frame = (now: number): void => {
    const k = Math.min(1, (now - t0) / D), dt = Math.min(3, (now - pv) / 16.7);
    const sp = (0.004 + 0.05 * Math.pow(Math.sin(Math.PI * Math.min(1, k * 1.06)), 2)) * dt;
    pv = now;
    cv.style.opacity = (k < 0.14 ? k / 0.14 : k > 0.8 ? (1 - k) / 0.2 : 1).toFixed(3);
    x.globalAlpha = 1;
    x.fillStyle = 'rgba(5,6,11,.34)';
    x.fillRect(0, 0, W, H);
    x.lineCap = 'round';
    for (const s of stars) {
      const pz = s.z;
      s.z -= sp;
      if (s.z <= 0.02) {
        reset(s);
        s.z = 1;
        continue;
      }
      const X1 = cx + (s.x / s.z) * F * 0.5, Y1 = cy + (s.y / s.z) * F * 0.5, X0 = cx + (s.x / pz) * F * 0.5, Y0 = cy + (s.y / pz) * F * 0.5;
      x.strokeStyle = s.c;
      x.globalAlpha = Math.min(1, (1.1 - s.z) * 1.2);
      x.lineWidth = Math.max(0.6, (1 - s.z) * 3);
      x.beginPath();
      x.moveTo(X0, Y0);
      x.lineTo(X1, Y1);
      x.stroke();
    }
    if (!fired && k > 0.5) {
      fired = true;
      glx.burst(0, 0);
      mid?.();
    }
    if (k < 1) requestAnimationFrame(frame);
    else {
      cv.remove();
      warping = false;
    }
  };
  requestAnimationFrame(frame);
}
