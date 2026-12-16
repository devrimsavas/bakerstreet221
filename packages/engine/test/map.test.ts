import { describe, expect, it } from 'vitest';
import {
  DOORS,
  LOCATION_IDS,
  MANHOLES,
  START_CELL,
  doorsOf,
  isWalkable,
  stepCell,
  tileAt,
  walkDistance,
} from '../src';

describe('map', () => {
  it('gives every location at least one door', () => {
    for (const id of LOCATION_IDS) expect(doorsOf(id).length, id).toBeGreaterThan(0);
  });

  it('puts every door on a street, facing a building', () => {
    for (const d of DOORS) {
      expect(isWalkable(d.cell), `${d.location} door`).toBe(true);
      expect(tileAt(stepCell(d.cell, d.dir)), `${d.location} building`).toBe('block');
    }
  });

  it('never puts two doors on the same cell', () => {
    const keys = DOORS.map((d) => `${d.cell.x},${d.cell.y}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('can reach every door from 221B Baker Street on foot', () => {
    for (const d of DOORS) expect(walkDistance(START_CELL, d.cell), d.location).toBeLessThan(Infinity);
  });

  it('puts manholes on streets with 7 disjoint destinations, never 221B', () => {
    const [a, b] = MANHOLES;
    expect(a!.destinations).toHaveLength(7);
    expect(b!.destinations).toHaveLength(7);
    for (const d of a!.destinations) expect(b!.destinations).not.toContain(d);
    for (const m of MANHOLES) {
      expect(isWalkable(m.cell)).toBe(true);
      expect(m.destinations).not.toContain('bakerstreet');
    }
  });

  it('keeps the river crossable only at the bridge', () => {
    expect(tileAt({ x: 28, y: 12 })).toBe('bridge');
    expect(tileAt({ x: 35, y: 12 })).toBe('water');
  });
});
