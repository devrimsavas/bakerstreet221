/**
 * Mulberry32: tiny, fast, deterministic PRNG.
 * The whole generator state is a single 32-bit integer, so it can live in GameState
 * and the game can be replayed exactly from its seed and action log.
 */
export function nextRandom(state: number): [value: number, nextState: number] {
  const s = (state + 0x6d2b79f5) | 0;
  let t = s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return [value, s];
}
