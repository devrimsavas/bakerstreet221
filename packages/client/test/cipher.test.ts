import { describe, expect, it } from 'vitest';
import { ALPHABET, CODES, decode, encode } from '../src/cipher';

describe('code cards', () => {
  it('reads the manual’s own example: A1 turns EINKL into ADLER', () => {
    expect(decode('EINKL', 'A', 1)).toBe('ADLER');
  });

  it('every column uses each letter and digit exactly once', () => {
    for (const cols of Object.values(CODES))
      for (const col of cols) expect([...col].sort().join('')).toBe([...ALPHABET].sort().join(''));
  });

  it('decoding undoes encoding for every code', () => {
    const text = 'Mr Whitby entered a Victoria sponge, his first in 3 years!';
    for (const g of ['A', 'B', 'C', 'D'] as const)
      for (let n = 1; n <= 5; n++) expect(decode(encode(text, g, n), g, n)).toBe(text.toUpperCase());
  });
});
