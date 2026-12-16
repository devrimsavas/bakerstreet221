import { describe, expect, it } from 'vitest';
import { LOCATION_IDS } from '@bakerstreet/engine';
import { CASES, validateCase } from '../src';

describe('casebook', () => {
  for (const c of CASES) {
    it(`${c.number}. ${c.title} is fair and solvable`, () => {
      const r = validateCase(c);
      expect(r.errors).toEqual([]);
      expect(r.minLocations).toBeGreaterThanOrEqual(4);
      expect(r.minLocations).toBeLessThanOrEqual(9);
    });
    it(`${c.number}. ${c.title} has a clue at every location except 221B`, () => {
      for (const l of LOCATION_IDS) if (l !== 'bakerstreet') expect(c.clues[l as keyof typeof c.clues]?.length, l).toBeGreaterThan(0);
    });
  }

  it('has a decodable cipher in The Coded Message', () => {
    const c = CASES.find((x) => x.id === 'cb1-04')!;
    const plain = [...c.cipher!].map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + 1) % 26) + 65)).reverse().join('');
    expect(plain).toBe('PEARLSINSIDECANARY');
  });
});

import { TUTORIAL } from '../src';
describe('tutorial case', () => {
  it('is fair and solvable from the four places nearest 221B', () => {
    const r = validateCase(TUTORIAL);
    expect(r.errors).toEqual([]);
    expect(r.minLocations).toBe(4);
  });
});
