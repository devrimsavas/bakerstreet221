import type { Cell, Dir, LandmarkId, LocationId } from './types';

/**
 * London street map.
 *
 * Logical grid: horizontal streets every ROW_STEP cells, vertical streets every COL_STEP
 * cells, blocks in between. The renderer shears this grid into the oblique view, so the
 * vertical streets appear as the diagonal streets of the original map.
 *
 * Block (r, c) occupies x = c*COL_STEP+1 .. c*COL_STEP+BLOCK_W,
 *                    y = r*ROW_STEP+1 .. r*ROW_STEP+BLOCK_H.
 */
export const BLOCK_ROWS = 4;
export const BLOCK_COLS = 5;
export const BLOCK_W = 6;
export const BLOCK_H = 3;
export const COL_STEP = BLOCK_W + 1;
export const ROW_STEP = BLOCK_H + 1;
export const MAP_W = BLOCK_COLS * COL_STEP + 1;
export const MAP_H = BLOCK_ROWS * ROW_STEP + 1;

export type Tile = 'street' | 'block' | 'water' | 'bridge' | 'manhole';

export type Side = 'top' | 'bottom' | 'left' | 'right';

export interface DoorSpec {
  location: LocationId;
  block: [row: number, col: number];
  side: Side;
  /** Offset along the side, counted from the block's first cell. */
  offset: number;
}

export interface Door {
  location: LocationId;
  /** Street cell in front of the building. */
  cell: Cell;
  /** Direction to step from `cell` to enter. */
  dir: Dir;
}

export type BlockContent = LocationId | LandmarkId | 'grass';

/** What stands on each block, row by row. Used by the renderer. */
export const BLOCKS: BlockContent[][] = [
  ['grass', 'scotlandyard', 'postoffice', 'museum', 'carriagedepot'],
  ['grass', 'hotel', 'playhouse', 'station', 'tobacconist'],
  ['filler', 'bank', 'newspaper', 'park', 'pub'],
  ['bakerstreet', 'apothecary', 'pawnbroker', 'dock', 'locksmith'],
];

/**
 * Doors. Order matters for locations with two doors: for the Park the second door is the
 * "lower" exit used when arriving by cab.
 */
export const DOOR_SPECS: DoorSpec[] = [
  { location: 'scotlandyard', block: [0, 1], side: 'bottom', offset: 2 },
  { location: 'museum', block: [0, 3], side: 'bottom', offset: 2 },
  { location: 'carriagedepot', block: [0, 4], side: 'bottom', offset: 2 },
  { location: 'hotel', block: [1, 1], side: 'bottom', offset: 2 },
  { location: 'playhouse', block: [1, 2], side: 'bottom', offset: 2 },
  { location: 'tobacconist', block: [1, 4], side: 'bottom', offset: 4 },
  { location: 'bank', block: [2, 1], side: 'bottom', offset: 2 },
  { location: 'newspaper', block: [2, 2], side: 'bottom', offset: 2 },
  { location: 'park', block: [2, 3], side: 'top', offset: 2 },
  { location: 'park', block: [2, 3], side: 'left', offset: 1 },
  { location: 'pub', block: [2, 4], side: 'top', offset: 1 },
  { location: 'pub', block: [2, 4], side: 'right', offset: 1 },
  { location: 'bakerstreet', block: [3, 0], side: 'bottom', offset: 2 },
  { location: 'apothecary', block: [3, 1], side: 'bottom', offset: 2 },
  { location: 'pawnbroker', block: [3, 2], side: 'bottom', offset: 2 },
  { location: 'dock', block: [3, 3], side: 'left', offset: 1 },
  { location: 'locksmith', block: [3, 4], side: 'bottom', offset: 2 },
];

/** Manholes: street cell -> the tunnel's destination table (7 entries each, disjoint). */
export const MANHOLES: { cell: Cell; destinations: LocationId[] }[] = [
  {
    // Near Scotland Yard.
    cell: { x: COL_STEP + 5, y: ROW_STEP },
    destinations: ['locksmith', 'dock', 'pawnbroker', 'tobacconist', 'newspaper', 'apothecary', 'carriagedepot'],
  },
  {
    // Near the Locksmith.
    cell: { x: 4 * COL_STEP + 5, y: 4 * ROW_STEP },
    destinations: ['scotlandyard', 'museum', 'hotel', 'playhouse', 'bank', 'park', 'pub'],
  },
];

/** The Thames replaces the street between block rows 2 and 3 east of column 3. */
const RIVER_Y = 3 * ROW_STEP;
const RIVER_FROM_X = 3 * COL_STEP + 1;
const BRIDGE_X = 4 * COL_STEP;

function doorFromSpec(spec: DoorSpec): Door {
  const [r, c] = spec.block;
  const x0 = c * COL_STEP + 1;
  const y0 = r * ROW_STEP + 1;
  switch (spec.side) {
    case 'top':
      return { location: spec.location, cell: { x: x0 + spec.offset, y: y0 - 1 }, dir: 'down' };
    case 'bottom':
      return { location: spec.location, cell: { x: x0 + spec.offset, y: y0 + BLOCK_H }, dir: 'up' };
    case 'left':
      return { location: spec.location, cell: { x: x0 - 1, y: y0 + spec.offset }, dir: 'right' };
    case 'right':
      return { location: spec.location, cell: { x: x0 + BLOCK_W, y: y0 + spec.offset }, dir: 'left' };
  }
}

function buildTiles(): Tile[][] {
  const tiles: Tile[][] = [];
  for (let y = 0; y < MAP_H; y++) {
    const row: Tile[] = [];
    for (let x = 0; x < MAP_W; x++) {
      const isStreet = x % COL_STEP === 0 || y % ROW_STEP === 0;
      let tile: Tile = isStreet ? 'street' : 'block';
      if (y === RIVER_Y && x >= RIVER_FROM_X) tile = x === BRIDGE_X ? 'bridge' : 'water';
      row.push(tile);
    }
    tiles.push(row);
  }
  for (const m of MANHOLES) tiles[m.cell.y]![m.cell.x] = 'manhole';
  return tiles;
}

export const TILES: Tile[][] = buildTiles();
export const DOORS: Door[] = DOOR_SPECS.map(doorFromSpec);

export const START_CELL: Cell = doorsOf('bakerstreet')[0]!.cell;

export function tileAt(c: Cell): Tile | undefined {
  return TILES[c.y]?.[c.x];
}

export function isWalkable(c: Cell): boolean {
  const t = tileAt(c);
  return t === 'street' || t === 'bridge' || t === 'manhole';
}

export function doorsOf(location: LocationId): Door[] {
  return DOORS.filter((d) => d.location === location);
}

export function doorAt(c: Cell): Door | undefined {
  return DOORS.find((d) => d.cell.x === c.x && d.cell.y === c.y);
}

export function manholeAt(c: Cell) {
  return MANHOLES.find((m) => m.cell.x === c.x && m.cell.y === c.y);
}

export const DIR_DELTA: Record<Dir, Cell> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export function stepCell(c: Cell, dir: Dir): Cell {
  const d = DIR_DELTA[dir];
  return { x: c.x + d.x, y: c.y + d.y };
}

export function sameCell(a: Cell | undefined, b: Cell | undefined): boolean {
  return !!a && !!b && a.x === b.x && a.y === b.y;
}

/** Shortest walking distance between two street cells, or Infinity. */
export function walkDistance(from: Cell, to: Cell): number {
  const key = (c: Cell) => c.y * MAP_W + c.x;
  const dist = new Map<number, number>([[key(from), 0]]);
  const queue: Cell[] = [from];
  while (queue.length) {
    const cur = queue.shift()!;
    const d = dist.get(key(cur))!;
    if (sameCell(cur, to)) return d;
    for (const dir of ['up', 'down', 'left', 'right'] as Dir[]) {
      const n = stepCell(cur, dir);
      if (isWalkable(n) && !dist.has(key(n))) {
        dist.set(key(n), d + 1);
        queue.push(n);
      }
    }
  }
  return Infinity;
}
