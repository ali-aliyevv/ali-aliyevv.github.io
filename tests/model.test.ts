// The MagCool Pro model must give exactly what the original page (and magcool_pro.py) gives.
// The expected values were computed by running the v3 page's own model code.
import { describe, expect, it } from 'vitest';
import { MATERIALS, TK, bal, civ, civP, dS, lvl, mil, milP, rc, risk, rskP } from '../src/scripts/features/case-study/model';

type Row = [name: string, peakDS: string, maxDTad: string, rc: string, civ: number, mil: number, bal: number, risk: number, level: number];

function table(B: number, T: number): Row[] {
  return MATERIALS.map((m) => {
    let pk = 0, ta = 0;
    for (const t of TK) {
      const v = dS(m, t, B);
      if (v > pk) pk = v;
      const a = (t * v) / Math.max(m.cp, 1);
      if (a > ta) ta = a;
    }
    return [m.n, pk.toFixed(3), ta.toFixed(3), rc(m, B).toFixed(2), civ(m, T), mil(m, T), bal(m, T), risk(m), lvl(risk(m))];
  });
}

describe('MagCool model', () => {
  it('matches the original at the defaults (1.5 T, 300 K)', () => {
    expect(table(1.5, 300)).toEqual([
      ['Gd', '9.800', '12.030', '464.27', 69.55, 72.48, 71.02, 34.6, 0],
      ['La(Fe,Si)13-H', '11.500', '8.033', '416.06', 76.93, 76.44, 76.69, 31.96, 0],
      ['Mn-Fe-P-Si', '12.199', '7.161', '363.59', 73.66, 75.2, 74.43, 30.89, 0],
      ['Ni-Mn-In', '7.500', '5.252', '175.62', 57.36, 53.83, 55.59, 43.05, 1],
      ['Fe-Rh', '13.499', '12.003', '258.65', 58.77, 55.56, 57.17, 55.4, 1],
    ]);
  });

  it('matches the original at 2.4 T and 331 K', () => {
    expect(table(2.4, 331)).toEqual([
      ['Gd', '14.273', '17.521', '676.18', 57.18, 62.89, 60.03, 34.6, 0],
      ['La(Fe,Si)13-H', '16.749', '11.699', '605.97', 62.24, 65.48, 63.86, 31.96, 0],
      ['Mn-Fe-P-Si', '17.768', '10.430', '529.56', 63.88, 67.86, 65.87, 30.89, 0],
      ['Ni-Mn-In', '10.923', '7.650', '255.79', 56.9, 53.48, 55.19, 43.05, 1],
      ['Fe-Rh', '19.660', '17.481', '376.70', 62.91, 58.68, 60.8, 55.4, 1],
    ]);
  });

  it('peaks at the Curie temperature with the nominal ΔS at 1.5 T', () => {
    const gd = MATERIALS[0]!;
    expect(dS(gd, gd.tc, 1.5)).toBe(9.8);
    expect(dS(MATERIALS[4]!, 300, 0.2)).toBeCloseTo(0.08779901885184481, 15);
  });

  it('integrates over 500 temperatures from 250 to 360 K', () => {
    expect(TK).toHaveLength(500);
    expect(TK[0]).toBe(250);
    expect(TK[499]).toBe(360);
  });

  it('has score parts that add up to the scores', () => {
    for (const m of MATERIALS) {
      for (const t of [260, 300, 340]) {
        expect(civP(m, t).reduce((a, b) => a + b, 0)).toBeCloseTo(civ(m, t), 1);
        expect(milP(m, t).reduce((a, b) => a + b, 0)).toBeCloseTo(mil(m, t), 1);
      }
      expect(rskP(m).reduce((a, b) => a + b, 0)).toBeCloseTo(risk(m), 1);
    }
  });

  it('puts risk into three levels at 35 and 65', () => {
    expect([lvl(0), lvl(34.99), lvl(35), lvl(64.99), lvl(65), lvl(100)]).toEqual([0, 0, 1, 1, 2, 2]);
  });
});
