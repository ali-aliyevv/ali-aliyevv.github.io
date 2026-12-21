// The MagCool Pro model, ported 1:1 from magcool_pro.py (DEFAULT_MATERIALS, entropy_curve,
// refrigerant_capacity, civil_score, military_score, risk_score). Pure functions, no DOM.

export interface Material {
  /** index in MATERIALS */
  readonly i: number;
  /** name */
  readonly n: string;
  /** Curie temperature, K */
  readonly tc: number;
  /** peak entropy change at 1.5 T, J/kg·K */
  readonly sp: number;
  /** full width at half maximum of the ΔS peak, K */
  readonly fw: number;
  /** specific heat, J/kg·K */
  readonly cp: number;
  /** hysteresis, K */
  readonly hy: number;
  /** corrosion, toxicity (0–1) */
  readonly co: number;
  readonly tox: number;
  /** relative cost (0–10) */
  readonly cost: number;
  /** mechanical stability, supply risk (0–1) */
  readonly mech: number;
  readonly sup: number;
}

type Row = readonly [n: string, tc: number, sp: number, fw: number, cp: number, hy: number, co: number, tox: number, cost: number, mech: number, sup: number];

const ROWS: readonly Row[] = [
  ['Gd', 294, 9.8, 45, 240, 0.4, 0.25, 0.05, 8, 0.82, 0.75],
  ['La(Fe,Si)13-H', 300, 11.5, 34, 430, 1.8, 0.35, 0.1, 5.2, 0.72, 0.45],
  ['Mn-Fe-P-Si', 305, 12.2, 28, 520, 2.5, 0.3, 0.18, 4.5, 0.77, 0.35],
  ['Ni-Mn-In', 315, 7.5, 22, 450, 5.5, 0.18, 0.12, 6.5, 0.66, 0.55],
  ['Fe-Rh', 320, 13.5, 18, 360, 7, 0.1, 0.05, 10, 0.8, 0.95],
];

export const MATERIALS: readonly Material[] = ROWS.map(([n, tc, sp, fw, cp, hy, co, tox, cost, mech, sup], i) => ({ i, n, tc, sp, fw, cp, hy, co, tox, cost, mech, sup }));

const r2 = (v: number): number => Number(v.toFixed(2));
/** Field factor: ΔS grows with the field B (tesla) to the power 0.8. */
const ff = (B: number): number => Math.pow(Math.max(B, 0.05) / 1.5, 0.8);

/** Entropy change ΔS(T) of a material at temperature T (K) in field B (T): a Gaussian peak at Tc. */
export function dS(m: Material, T: number, B: number): number {
  const s = Math.max(m.fw, 1) / 2.355;
  return m.sp * Math.exp(-0.5 * ((T - m.tc) / s) ** 2) * ff(B);
}

/** 500 temperatures from 250 to 360 K, the grid the Python model integrates over. */
export const TK: readonly number[] = Array.from({ length: 500 }, (_, i) => 250 + (110 * i) / 499);

/** Refrigerant capacity: the area under ΔS(T), by the trapezoid rule (J/kg). */
export function rc(m: Material, B: number): number {
  let a = 0;
  for (let i = 1; i < TK.length; i++) {
    const t0 = TK[i - 1]!, t1 = TK[i]!;
    a += ((dS(m, t1, B) + dS(m, t0, B)) / 2) * (t1 - t0);
  }
  return a;
}

/** Score for civil use at target temperature t (0–100). */
export function civ(m: Material, t: number): number {
  const s = 0.25 * Math.exp(-Math.abs(m.tc - t) / 35) + 0.22 * Math.min(m.sp / 12, 1) + 0.18 * Math.min(m.fw / 80, 1) + 0.15 * (1 - Math.min(m.cost / 10, 1)) + 0.2 * (1 - 0.6 * m.tox - 0.4 * m.co);
  return r2(Math.max(s, 0) * 100);
}

/** Score for military use at target temperature t (0–100). */
export function mil(m: Material, t: number): number {
  const s = 0.22 * Math.exp(-Math.abs(m.tc - t) / 45) + 0.22 * Math.min(m.sp / 12, 1) + 0.16 * Math.min(m.fw / 90, 1) + 0.18 * Math.min(Math.max(m.mech, 0), 1) + 0.12 * (1 - Math.min(Math.max(m.sup, 0), 1)) + 0.1 * (1 - Math.min(m.hy / 8, 1));
  return r2(Math.max(s, 0) * 100);
}

/** Supply, safety and cost risk (0–100, lower is better). */
export function risk(m: Material): number {
  const r = 0.2 * Math.min(m.hy / 8, 1) + 0.18 * m.co + 0.18 * m.tox + 0.18 * Math.min(m.cost / 10, 1) + 0.16 * m.sup + 0.1 * (1 - m.mech);
  return r2(100 * Math.min(Math.max(r, 0), 1));
}

/** The average of the civil and military scores. */
export const bal = (m: Material, t: number): number => r2((civ(m, t) + mil(m, t)) / 2);

/** The parts of each score, for the tooltips (they add up to the score). */
export const civP = (m: Material, t: number): number[] => [25 * Math.exp(-Math.abs(m.tc - t) / 35), 22 * Math.min(m.sp / 12, 1), 18 * Math.min(m.fw / 80, 1), 15 * (1 - Math.min(m.cost / 10, 1)), 20 * (1 - 0.6 * m.tox - 0.4 * m.co)];
export const milP = (m: Material, t: number): number[] => [22 * Math.exp(-Math.abs(m.tc - t) / 45), 22 * Math.min(m.sp / 12, 1), 16 * Math.min(m.fw / 90, 1), 18 * Math.min(Math.max(m.mech, 0), 1), 12 * (1 - Math.min(Math.max(m.sup, 0), 1)), 10 * (1 - Math.min(m.hy / 8, 1))];
export const rskP = (m: Material): number[] => [20 * Math.min(m.hy / 8, 1), 18 * m.co, 18 * m.tox, 18 * Math.min(m.cost / 10, 1), 16 * m.sup, 10 * (1 - m.mech)];

/** Risk level: 0 low (under 35), 1 medium (under 65), 2 high. */
export const lvl = (r: number): 0 | 1 | 2 => (r < 35 ? 0 : r < 65 ? 1 : 2);

export const f2 = (v: number): string => v.toFixed(2);
