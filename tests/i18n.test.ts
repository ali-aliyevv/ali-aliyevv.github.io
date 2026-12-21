// Both languages must cover the same texts, so nothing falls back to English unnoticed.
import { describe, expect, it } from 'vitest';
import { az, en, uiAz, uiEn } from '../src/i18n';
import { CHIPS, INTENTS, START } from '../src/scripts/features/assistant/data';

describe('dictionaries', () => {
  it('has an Azerbaijani text for every page text', () => {
    const missing = Object.keys(en).filter((k) => !(k in az));
    expect(missing).toEqual([]);
  });

  it('has no Azerbaijani text without an English one', () => {
    expect(Object.keys(az).filter((k) => !(k in en))).toEqual([]);
  });

  it('has lists of the same length in both languages', () => {
    for (const [k, v] of Object.entries(en)) {
      const a = az[k as keyof typeof az];
      if (Array.isArray(v)) expect(Array.isArray(a) ? a.length : -1, k).toBe(v.length);
    }
  });

  it('has every interface string in both languages', () => {
    expect(Object.keys(uiEn).filter((k) => !(k in uiAz))).toEqual([]);
    for (const [k, v] of Object.entries(uiEn)) {
      const a = uiAz[k as keyof typeof uiAz];
      if (Array.isArray(v)) expect(Array.isArray(a) ? a.length : -1, k).toBe(v.length);
      else expect(typeof a, k).toBe('string');
    }
  });

  it('keeps the {placeholders} in both languages', () => {
    const marks = (s: unknown) => (typeof s === 'string' ? (s.match(/\{\w+\}/g) ?? []).sort() : []);
    for (const [k, v] of Object.entries(uiEn)) expect(marks(uiAz[k as keyof typeof uiAz]), k).toEqual(marks(v));
  });
});

describe('assistant data', () => {
  it('has a chip for every starting topic', () => {
    for (const id of START) expect(CHIPS[id], id).toBeDefined();
  });

  it('has unique intent ids', () => {
    const ids = INTENTS.map(([id]) => id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
