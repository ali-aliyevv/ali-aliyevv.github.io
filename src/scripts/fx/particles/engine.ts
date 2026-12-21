// The WebGL particle field behind the page. One point cloud morphs between shapes as you
// scroll (sphere → data wave → bar chart → DNA helix → galaxy → knot → "HELLO"), reacts to
// the pointer, sends out shockwaves on click and drifts with the live Baku wind.
// Loaded on demand by ./index.ts so three.js never blocks the page.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import vertexShader from './points.vert?raw';
import fragmentShader from './points.frag?raw';
import type { ParticleEngine, ShapeName, WeatherFx, ZenShape } from './types';

interface Look {
  sh: ShapeName;
  /** element id the shape sits on */
  track?: string;
  /** size relative to the tracked element */
  k?: number;
  x?: number;
  y?: number;
  r?: number;
  op: number;
  spin: number;
  tilt: number;
  wave?: number;
  zen?: boolean;
}

type V3 = [number, number, number];

/** Size of each shape at scale 1, used to fit shapes to a target size. */
const NOM: Record<ShapeName, number> = { sphere: 1, wave: 2.1, bars: 1.3, galaxy: 2.1, knot: 1.35, text: 2.1, helix: 2, mono: 2.1 };
const ZC: Record<ZenShape, { r: number; tilt: number; spin: number; wave?: number }> = {
  sphere: { r: 0.34, tilt: 0.25, spin: 0.14 },
  galaxy: { r: 0.42, tilt: 0.95, spin: 0.1 },
  knot: { r: 0.36, tilt: 0.5, spin: 0.16 },
  helix: { r: 0.31, tilt: 0.2, spin: 0.25 },
  wave: { r: 0.44, tilt: 0.62, spin: 0.04, wave: 1 },
  bars: { r: 0.34, tilt: 0.42, spin: 0.14 },
  mono: { r: 0.42, tilt: 0, spin: 0 },
};
/** The look for each section. */
const CFG: Record<string, Look> = {
  top: { sh: 'sphere', track: 'orb', k: 0.55, op: 1, spin: 0.12, tilt: 0.2 },
  experience: { sh: 'wave', x: 0, y: -0.22, r: 0.6, op: 0.5, spin: 0.03, tilt: 0.5, wave: 1 },
  projects: { sh: 'bars', x: 0.28, y: -0.02, r: 0.34, op: 0.42, spin: 0.12, tilt: 0.36 },
  story: { sh: 'helix', x: 0.3, y: -0.02, r: 0.3, op: 0.35, spin: 0.22, tilt: 0.25 },
  skills: { sh: 'galaxy', x: 0.28, y: -0.12, r: 0.42, op: 0.5, spin: 0.09, tilt: 1.05 },
  education: { sh: 'knot', x: -0.27, y: 0, r: 0.36, op: 0.45, spin: 0.15, tilt: 0.6 },
  contact: { sh: 'text', track: 'slot', op: 0.95, spin: 0, tilt: 0 },
};

export interface EngineOptions {
  reducedMotion: boolean;
  /** performance.now() time at which the first shape forms */
  startAt: number;
}

export function createParticleEngine(canvas: HTMLCanvasElement, { reducedMotion: RM, startAt }: EngineOptions): ParticleEngine | null {
  let rd: WebGLRenderer;
  try {
    rd = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  if (!rd.getContext()) return null;

  const small = innerWidth < 760;
  const N = small ? 6500 : 14000;
  let dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
  rd.setPixelRatio(dpr);
  rd.setClearColor(0x000000, 0);
  const scene = new Scene();
  const cam = new PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 100);
  cam.position.z = 7;
  const grp = new Group();
  scene.add(grp);
  const R = Math.random, TAU = Math.PI * 2;
  const mk = (f: (i: number) => V3): Float32Array => {
    const a = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const p = f(i);
      a[i * 3] = p[0];
      a[i * 3 + 1] = p[1];
      a[i * 3 + 2] = p[2];
    }
    return a;
  };

  // ---- shapes
  const shellN = Math.floor(N * 0.74), GA = Math.PI * (3 - Math.sqrt(5));
  const sphere = mk((i) => {
    if (i < shellN) {
      const y = 1 - (2 * (i + 0.5)) / shellN, r = Math.sqrt(1 - y * y), t = GA * i, j = 1 + (R() - 0.5) * 0.05;
      return [Math.cos(t) * r * j, y * j, Math.sin(t) * r * j];
    }
    // a tilted ring around the sphere
    const t = R() * TAU, rr = 1.3 + Math.pow(R(), 1.6) * 0.45, x = Math.cos(t) * rr, z = Math.sin(t) * rr, y = (R() - 0.5) * 0.025, a = 0.5, b = -0.28;
    const y1 = y * Math.cos(a) - z * Math.sin(a), z1 = y * Math.sin(a) + z * Math.cos(a);
    return [x * Math.cos(b) - y1 * Math.sin(b), x * Math.sin(b) + y1 * Math.cos(b), z1];
  });
  const side = Math.ceil(Math.sqrt(N));
  const wave = mk((i) => {
    const gx = (i % side) / (side - 1) - 0.5, gz = Math.floor(i / side) / (side - 1) - 0.5;
    return [gx * 4.2, 0.18 * Math.sin(gx * 11) * Math.cos(gz * 9), gz * 4.2];
  });
  const G = 6, H: number[] = [];
  for (let z = 0; z < G; z++) for (let x = 0; x < G; x++) H.push(0.35 + 1.45 * (0.5 + 0.5 * Math.sin(x * 1.15 + z * 0.55 + 1)) * (0.55 + 0.45 * Math.cos(z * 0.95 - x * 0.45)));
  const bars = mk((i) => {
    const b = i % (G * G), bx = b % G, bz = Math.floor(b / G);
    return [(bx - (G - 1) / 2) * 0.44 + (R() - 0.5) * 0.26, -1 + R() * (H[b] ?? 1), (bz - (G - 1) / 2) * 0.44 + (R() - 0.5) * 0.26];
  });
  const galaxy = mk((i) => {
    const arm = i % 3, r = Math.pow(R(), 0.75) * 2.1 + 0.05, a = (arm * TAU) / 3 + r * 2.3 + (R() - 0.5) * (0.7 / (r + 0.6)), sp = (0.09 * (2.3 - r)) / 2.3 + 0.02;
    return [Math.cos(a) * r + (R() - 0.5) * sp * 2, (R() - 0.5) * 0.16 * Math.max(0.15, 1 - r / 2.1), Math.sin(a) * r + (R() - 0.5) * sp * 2];
  });
  const knot = mk(() => {
    const t = R() * TAU, rr = Math.cos(3 * t) + 2.2, cx = rr * Math.cos(2 * t) * 0.42, cy = -Math.sin(3 * t) * 0.42, cz = rr * Math.sin(2 * t) * 0.42;
    const u = R() * TAU, v = Math.acos(2 * R() - 1), k = 0.14 * Math.cbrt(R());
    return [cx + k * Math.sin(v) * Math.cos(u), cy + k * Math.cos(v), cz + k * Math.sin(v) * Math.sin(u)];
  });
  const helix = mk((i) => {
    if (R() < 0.72) {
      const t = R(), a = t * TAU * 2.4 + (i % 2) * Math.PI, j = 0.06 * Math.cbrt(R()), u = R() * TAU;
      return [Math.cos(a) * 0.75 + j * Math.cos(u), (t - 0.5) * 4, Math.sin(a) * 0.75 + j * Math.sin(u)];
    }
    // base pairs
    const t = (Math.floor(R() * 28) + 0.5) / 28, a = t * TAU * 2.4, f = R() * 2 - 1;
    return [Math.cos(a) * 0.75 * f, (t - 0.5) * 4 + (R() - 0.5) * 0.02, Math.sin(a) * 0.75 * f];
  });
  const S: Partial<Record<ShapeName, Float32Array>> = { sphere, wave, bars, galaxy, knot, helix, text: sphere };

  /** Samples points from a word drawn in Unbounded on a canvas. */
  function textShape(word: string): Float32Array {
    const c = document.createElement('canvas'), w = 1400, h = 380;
    c.width = w;
    c.height = h;
    const x = c.getContext('2d');
    if (!x) return sphere;
    let fs = 250;
    x.font = `700 ${fs}px Unbounded, sans-serif`;
    let mw = x.measureText(word).width;
    if (mw > w * 0.94) {
      fs *= (w * 0.94) / mw;
      x.font = `700 ${fs}px Unbounded, sans-serif`;
      mw = x.measureText(word).width;
    }
    x.fillStyle = '#fff';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(word, w / 2, h / 2);
    const d = x.getImageData(0, 0, w, h).data, P: number[] = [];
    for (let yy = 0; yy < h; yy += 3) for (let xx = 0; xx < w; xx += 3) if ((d[(yy * w + xx) * 4 + 3] ?? 0) > 140) P.push(xx, yy);
    if (!P.length || !mw) return sphere;
    const n = P.length / 2, sc = 4.2 / mw;
    return mk(() => {
      const k = Math.floor(R() * n) * 2;
      return [((P[k] ?? 0) - w / 2) * sc + (R() - 0.5) * 0.01, -((P[k + 1] ?? 0) - h / 2) * sc + (R() - 0.5) * 0.01, (R() - 0.5) * 0.14];
    });
  }

  // ---- geometry: each point eases from `from` to `to`, staggered by its random aR
  const from = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i++) from[i] = (R() - 0.5) * 0.06;
  const to = from.slice(), rnd = new Float32Array(N), col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    rnd[i] = R();
    const q = R(), m = R(), c: V3 = q < 0.07 ? [1, 0.52, 0.28] : q < 0.24 ? [0.95, 0.97, 1] : [0.3 + 0.26 * m, 0.5 + 0.33 * m, 1];
    col[i * 3] = c[0];
    col[i * 3 + 1] = c[1];
    col[i * 3 + 2] = c[2];
  }
  const geo = new BufferGeometry(), aP = new BufferAttribute(from, 3), aT = new BufferAttribute(to, 3);
  geo.setAttribute('position', aP);
  geo.setAttribute('aTo', aT);
  geo.setAttribute('aR', new BufferAttribute(rnd, 1));
  geo.setAttribute('aCol', new BufferAttribute(col, 3));
  const U = {
    uT: { value: 0 },
    uMix: { value: 1 },
    uSize: { value: small ? 30 : 34 },
    uPx: { value: dpr },
    uMouse: { value: new Vector2(9, 9) },
    uAsp: { value: innerWidth / innerHeight },
    uOp: { value: 0 },
    uWave: { value: 0 },
    uPulse: { value: 9 },
    uPO: { value: new Vector2(0, 0) },
    uWind: { value: new Vector3(0, 0, 0) },
    uRain: { value: 0 },
    uSnow: { value: 0 },
    uWarm: { value: 0 },
    uNight: { value: 0 },
  };
  /** weather targets; the uniforms ease towards them */
  const WT: Required<WeatherFx> = { x: 0, y: 0, s: 0, rain: 0, snow: 0, warm: 0, night: 0 };
  const mat = new ShaderMaterial({ uniforms: U, vertexShader, fragmentShader, transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending });
  const pts = new Points(geo, mat);
  pts.frustumCulled = false;
  grp.add(pts);

  // ---- state
  let mix = 1, mT0 = 0, mDur = 1700, cur = '', started = false, rotY = 0, rotX = 0.2, mx = 0, my = 0, smx = 0, smy = 0;
  let pulseT = -1, last = performance.now(), first = true, dirty = true, frames = 0, acc = 0, checked = RM;
  let zen: ZenShape | null = null, zcfg: Look | null = null, zoom = 1, dvx = 0, zx = 0, boost = 0;
  const pos = { x: 0, y: 0, s: 1 };
  const tgt = { x: 0, y: 0, s: 1, op: 0, tilt: 0.2, spin: 0.1, wave: 0 };

  function morph(name: ShapeName, dur?: number): void {
    const T2 = S[name];
    if (!T2) return;
    cur = name;
    // freeze every point where it is now, then aim it at the new shape
    for (let i = 0; i < N; i++) {
      let t = Math.min(1, Math.max(0, (mix - (rnd[i] ?? 0) * 0.45) / 0.55));
      t = t * t * (3 - 2 * t);
      const k = i * 3;
      for (let j = k; j < k + 3; j++) from[j] = (from[j] ?? 0) + ((to[j] ?? 0) - (from[j] ?? 0)) * t;
    }
    to.set(T2);
    aP.needsUpdate = true;
    aT.needsUpdate = true;
    mix = RM ? 1 : 0;
    mT0 = performance.now();
    mDur = dur || 1700;
    dirty = true;
  }

  /** Works out where the shape should sit and how big it should be for a look. */
  function aim(c: Look): void {
    const wh = 2 * Math.tan((cam.fov * Math.PI) / 360) * cam.position.z, ww = wh * cam.aspect, narrow = innerWidth < 940;
    if (c.track) {
      const el = document.getElementById(c.track);
      if (el) {
        const r = el.getBoundingClientRect();
        tgt.x = ((r.left + r.width / 2) / innerWidth - 0.5) * ww;
        tgt.y = -((r.top + r.height / 2) / innerHeight - 0.5) * wh;
        const px = c.sh === 'text' ? Math.min(r.width * 0.5, innerWidth * 0.45, 420) * 0.92 : r.width * (c.k ?? 1);
        tgt.s = (px * wh) / innerHeight / NOM[c.sh];
      }
    } else if (c.zen) {
      tgt.x = 0;
      tgt.y = (c.y ?? 0) * wh;
      tgt.s = ((c.r ?? 1) * Math.min(wh, ww * 1.1)) / NOM[c.sh] * zoom;
    } else {
      tgt.x = (narrow ? 0 : (c.x ?? 0)) * ww;
      tgt.y = (c.y ?? 0) * wh;
      tgt.s = ((c.r ?? 1) * wh) / NOM[c.sh] * (narrow ? 0.9 : 1);
    }
    tgt.op = c.op * (narrow && !c.track && !c.zen ? 0.6 : 1);
    tgt.tilt = c.tilt;
    tgt.spin = c.spin;
    tgt.wave = c.wave || 0;
  }

  function size(): void {
    rd.setSize(innerWidth, innerHeight, false);
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
    U.uAsp.value = cam.aspect;
    dirty = true;
  }
  size();
  addEventListener('resize', size);
  addEventListener('pointermove', (e) => {
    const x = (e.clientX / innerWidth) * 2 - 1, y = -((e.clientY / innerHeight) * 2 - 1);
    U.uMouse.value.set(x, y);
    if (e.pointerType === 'mouse') {
      mx = x;
      my = y;
    }
    dirty = true;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    U.uMouse.value.set(9, 9);
    mx = 0;
    my = 0;
  });
  addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'mouse') U.uMouse.value.set(9, 9);
  }, { passive: true });
  addEventListener('pointerdown', (e) => {
    const t = e.target;
    if (RM || !(t instanceof Element) || t.closest('a,button,.qr')) return;
    U.uPO.value.set((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1));
    pulseT = performance.now();
  }, { passive: true });

  function tick(now: number, act: string): void {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    const c = (zen ? zcfg : null) ?? CFG[act] ?? CFG.top!;
    if (!started) {
      if (now < startAt) return;
      started = true;
      morph(c.sh, 2600);
    } else if (c.sh !== cur) morph(c.sh, zen ? 1300 : 1700);
    aim(c);
    if (first) {
      pos.x = tgt.x;
      pos.y = tgt.y;
      pos.s = tgt.s;
      first = false;
    }
    const k = RM ? 1 : 1 - Math.exp(-dt * 4.5);
    const moved = Math.abs(pos.x - tgt.x) + Math.abs(pos.y - tgt.y) + Math.abs(pos.s - tgt.s) + Math.abs(U.uOp.value - tgt.op) > 1e-4;
    if (RM && !dirty && !moved && !dvx) return;
    pos.x += (tgt.x - pos.x) * k;
    pos.y += (tgt.y - pos.y) * k;
    pos.s += (tgt.s - pos.s) * k;
    grp.position.set(pos.x, pos.y, 0);
    grp.scale.setScalar(pos.s);
    smx += (mx - smx) * k;
    smy += (my - smy) * k;
    if (tgt.spin > 0) {
      if (!RM) rotY += (tgt.spin + boost) * dt;
    } else rotY += (Math.round(rotY / TAU) * TAU - rotY) * k;
    if (dvx) {
      rotY += dvx;
      dvx *= Math.pow(0.9, dt * 60);
      if (Math.abs(dvx) < 1e-4) dvx = 0;
    }
    if (boost) boost = boost > 0.01 ? boost * Math.exp(-dt * 1.3) : 0;
    rotX += (tgt.tilt + zx - smy * 0.18 - rotX) * k;
    grp.rotation.set(rotX, rotY + smx * 0.32, 0);
    U.uOp.value += (tgt.op - U.uOp.value) * k;
    U.uWave.value += (tgt.wave - U.uWave.value) * k;
    {
      const kw = RM ? 1 : 1 - Math.exp(-dt * 0.6), uw = U.uWind.value;
      uw.x += (WT.x - uw.x) * kw;
      uw.y += (WT.y - uw.y) * kw;
      uw.z += (WT.s - uw.z) * kw;
      U.uRain.value += (WT.rain - U.uRain.value) * kw;
      U.uSnow.value += (WT.snow - U.uSnow.value) * kw;
      U.uWarm.value += (WT.warm - U.uWarm.value) * kw;
      U.uNight.value += (WT.night - U.uNight.value) * kw;
    }
    if (!RM) U.uT.value = now / 1000;
    if (mix < 1) mix = Math.min(1, (now - mT0) / mDur);
    U.uMix.value = mix;
    if (pulseT >= 0) {
      const p = (now - pulseT) / 1400;
      if (p >= 1) {
        pulseT = -1;
        U.uPulse.value = 9;
      } else U.uPulse.value = p;
    }
    rd.render(scene, cam);
    dirty = false;
    // slow device: drop to 1x pixel ratio after 90 frames
    if (!checked) {
      frames++;
      acc += dt;
      if (frames === 90) {
        checked = true;
        if (acc / frames > 0.03 && dpr > 1) {
          dpr = 1;
          rd.setPixelRatio(1);
          U.uPx.value = 1;
          size();
        }
      }
    }
  }

  return {
    tick,
    setText(word) {
      S.text = textShape(word);
      if (cur === 'text') cur = '';
      dirty = true;
    },
    zen(name) {
      let shape = name;
      if (shape === 'mono' && !S.mono) S.mono = textShape('AA');
      if (shape && !S[shape]) shape = 'sphere';
      zen = shape;
      if (zen) {
        const z = ZC[zen];
        zcfg = { sh: zen, zen: true, y: innerWidth < 940 ? 0.07 : 0.05, r: z.r, op: 1, spin: z.spin, tilt: z.tilt, wave: z.wave || 0 };
      } else {
        zcfg = null;
        zoom = 1;
        zx = 0;
        dvx = 0;
      }
      dirty = true;
    },
    drag(dx, dy) {
      rotY += dx;
      dvx = dx * 0.35;
      zx = Math.max(-1.1, Math.min(1.1, zx + dy));
      dirty = true;
    },
    zoom(f) {
      zoom = Math.max(0.5, Math.min(2.4, zoom * f));
      dirty = true;
    },
    kick(v) {
      if (!RM) boost = v;
    },
    weather(o) {
      if (RM) return;
      for (const k of Object.keys(WT) as (keyof WeatherFx)[]) {
        const v = o[k];
        if (typeof v === 'number' && isFinite(v)) WT[k] = v;
      }
    },
    burst(x, y) {
      if (RM) return;
      U.uPO.value.set(x, y);
      pulseT = performance.now();
    },
  };
}
