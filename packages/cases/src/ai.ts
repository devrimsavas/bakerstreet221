// Computer detectives. They play by the same rules as people and know only what a
// person in their seat would know: the clues they have collected themselves.
// They never look at the solution or at clues they have not been given.

import {
  doorsOf,
  isLockedFor,
  isWalkable,
  MAP_W,
  sameCell,
  stepCell,
  walkDistance,
  type Action,
  type Cell,
  type Dir,
  type GameState,
  type LocationId,
  type PlayerState,
} from '@bakerstreet/engine';
import type { Case, Clue, ClueLocation } from './types';
import { openOptions } from './validate';

export type Difficulty = 'constable' | 'sergeant' | 'inspector';

export const DIFFICULTIES: { id: Difficulty; name: string; blurb: string }[] = [
  { id: 'constable', name: 'Constable', blurb: 'Wanders about and is quick to guess.' },
  { id: 'sergeant', name: 'Sergeant', blurb: 'Methodical and thorough, if not always the quickest.' },
  { id: 'inspector', name: 'Inspector', blurb: 'Takes cabs, gets the badge early and locks you out.' },
];

const DIRS: Dir[] = ['up', 'down', 'left', 'right'];

/** The clues this player has actually been given, in the order the visits produced them. */
export function knownClues(c: Case, p: PlayerState): Clue[] {
  const out: Clue[] = [];
  for (const [loc, n] of Object.entries(p.visits)) {
    const list = c.clues[loc as ClueLocation];
    if (list && n) out.push(...list.slice(0, n));
  }
  return out;
}

/** What this player can deduce from the clues in hand. */
export function deduce(c: Case, p: PlayerState, _d: Difficulty): Record<string, Set<string>> {
  return openOptions(c, knownClues(c, p));
}

function certain(open: Record<string, Set<string>>): boolean {
  return Object.values(open).every((s) => s.size === 1);
}

/** Number of possible full answers still open. */
function combinations(open: Record<string, Set<string>>): number {
  return Object.values(open).reduce((n, s) => n * s.size, 1);
}

/** Clue locations with a clue still to collect for this player. */
function unexplored(c: Case, p: PlayerState): ClueLocation[] {
  return (Object.keys(c.clues) as ClueLocation[]).filter((l) => (p.visits[l] ?? 0) < (c.clues[l]?.length ?? 0));
}

function canEnter(s: GameState, p: PlayerState, loc: LocationId): boolean {
  return !isLockedFor(s, loc, p.id) || p.hasKey;
}

/** Steps from a cell to the inside of a location: walk to a door, plus one to step in. */
function distanceTo(from: Cell, loc: LocationId): number {
  let best = Infinity;
  for (const d of doorsOf(loc)) best = Math.min(best, walkDistance(from, d.cell) + 1);
  return best;
}

/** Is the player ready to stake the badge on an answer? */
function readyToAccuse(c: Case, p: PlayerState, d: Difficulty, rand: () => number): boolean {
  const open = deduce(c, p, d);
  if (certain(open)) return true;
  if (unexplored(c, p).length === 0) return true; // nothing left to learn: guess
  // A constable sometimes chances it with only two possibilities left.
  return d === 'constable' && combinations(open) <= 2 && rand() < 0.35;
}

/** Where this detective wants to go next. */
export function chooseTarget(s: GameState, c: Case, d: Difficulty, rand: () => number, atDepot = false): LocationId {
  const p = s.players[s.current]!;
  if (readyToAccuse(c, p, d, rand)) return p.hasBadge ? 'bakerstreet' : 'scotlandyard';

  // An inspector collects the badge early when the Yard is close by.
  if (d === 'inspector' && !p.hasBadge && distanceTo(p.pos, 'scotlandyard') <= 7) return 'scotlandyard';

  const options = unexplored(c, p)
    .filter((l) => canEnter(s, p, l))
    .map((l) => ({ l, dist: distanceTo(p.pos, l) }))
    .filter((o) => o.dist < Infinity)
    .sort((a, b) => a.dist - b.dist);
  if (!options.length) return p.hasBadge ? 'bakerstreet' : 'scotlandyard';

  // Far from everything? A cab from the depot is quicker.
  if (!atDepot && d !== 'constable' && options[0]!.dist > 14 && (p.visits.carriagedepot ?? 0) > 0 && distanceTo(p.pos, 'carriagedepot') <= 6)
    return 'carriagedepot';

  if (d === 'constable') {
    const pool = options.slice(0, 2);
    return pool[Math.floor(rand() * pool.length)]!.l;
  }
  // A sergeant is methodical but not perfect: now and then he takes the second-nearest place.
  if (d === 'sergeant' && options.length > 1 && rand() < 0.12) return options[1]!.l;
  return options[0]!.l;
}

/** Shortest path of street cells from `from` to any door cell of `loc` (inclusive of both ends). */
function pathTo(from: Cell, loc: LocationId): Cell[] | null {
  const doors = doorsOf(loc).map((d) => d.cell);
  const key = (c: Cell) => c.y * MAP_W + c.x;
  const prev = new Map<number, Cell | null>([[key(from), null]]);
  const queue: Cell[] = [from];
  while (queue.length) {
    const cur = queue.shift()!;
    if (doors.some((d) => sameCell(d, cur))) {
      const path: Cell[] = [];
      for (let c: Cell | null = cur; c; c = prev.get(key(c)) ?? null) path.unshift(c);
      return path;
    }
    for (const dir of DIRS) {
      const n = stepCell(cur, dir);
      if (isWalkable(n) && !prev.has(key(n))) {
        prev.set(key(n), cur);
        queue.push(n);
      }
    }
  }
  return null;
}

function dirBetween(a: Cell, b: Cell): Dir {
  if (b.x > a.x) return 'right';
  if (b.x < a.x) return 'left';
  return b.y > a.y ? 'down' : 'up';
}

/**
 * The next action for the computer detective whose turn it is.
 * `target` is remembered by the caller for the length of one move so the detective
 * does not change its mind with every step.
 */
export function aiAction(
  s: GameState,
  c: Case,
  d: Difficulty,
  rand: () => number,
  target: LocationId,
): Action {
  const p = s.players[s.current]!;
  const ph = s.phase;
  switch (ph.kind) {
    case 'roll':
      return { type: 'roll' };
    case 'move': {
      const door = doorsOf(target).find((dr) => sameCell(dr.cell, p.pos));
      if (door) return { type: 'step', dir: door.dir };
      const path = pathTo(p.pos, target);
      if (!path || path.length < 2) return { type: 'endMove' };
      return { type: 'step', dir: dirBetween(p.pos, path[1]!) };
    }
    case 'choice': {
      const o = ph.options;
      if (o.includes('solve')) return { type: 'choose', option: readyToAccuse(c, p, d, rand) ? 'solve' : 'leave' };
      if (o.includes('badge')) return { type: 'choose', option: p.hasBadge ? 'clue' : 'badge' };
      if (o.includes('key')) {
        const clueTaken = (p.visits.locksmith ?? 0) > 0;
        return { type: 'choose', option: clueTaken ? 'key' : 'clue' };
      }
      if ((p.visits.carriagedepot ?? 0) === 0 && o.includes('clue')) return { type: 'choose', option: 'clue' };
      // At the depot with the clue already taken: ride to the best place.
      const next = chooseTarget(s, c, d, rand, true);
      const cab = `cab:${next}` as const;
      if (next !== 'carriagedepot' && o.includes(cab) && canEnter(s, p, next)) return { type: 'choose', option: cab };
      // Nowhere worth a cab: just ask the cabman what he knows.
      return { type: 'choose', option: 'clue' };
    }
    case 'lock': {
      // Locking spends the badge, which is needed to accuse. A sensible detective only
      // does it early in the case, and only when the Yard is close enough to fetch another.
      const open = deduce(c, p, d);
      const early = combinations(open) > 8;
      const yardNear = distanceTo(p.pos, 'scotlandyard') <= 10;
      const chance = d === 'inspector' ? 0.6 : d === 'sergeant' ? 0.15 : 0;
      return { type: early && yardNear && rand() < chance ? 'lock' : 'skipLock' };
    }
    case 'solve': {
      const open = deduce(c, p, d);
      const answers: Record<string, string> = {};
      for (const q of c.questions) {
        const opts = [...(open[q.id] ?? new Set(q.options.map((x) => x.id)))];
        answers[q.id] = opts[Math.floor(rand() * opts.length)]!;
      }
      return { type: 'solve', answers };
    }
    case 'over':
      return { type: 'endMove' };
  }
}

/**
 * Keeps each computer detective's plan between moves. A target is chosen once and
 * followed until the detective gets somewhere (a clue, a badge or a key), as a
 * person would, instead of being re-decided every turn.
 */
export class AiPlanner {
  private plans = new Map<number, { target: LocationId; mark: string }>();

  constructor(
    private readonly c: Case,
    private readonly rand: () => number,
  ) {}

  private mark(p: PlayerState): string {
    return `${p.cluesTaken}|${p.hasBadge}|${p.hasKey}`;
  }

  next(s: GameState, d: Difficulty): Action {
    const p = s.players[s.current]!;
    let plan = this.plans.get(p.id);
    if (s.phase.kind === 'move') {
      const ready = certain(deduce(this.c, p, d));
      const stale =
        !plan ||
        plan.mark !== this.mark(p) ||
        (ready && plan.target !== 'scotlandyard' && plan.target !== 'bakerstreet') ||
        !canEnter(s, p, plan.target);
      if (stale) {
        plan = { target: chooseTarget(s, this.c, d, this.rand), mark: this.mark(p) };
        this.plans.set(p.id, plan);
      }
    }
    return aiAction(s, this.c, d, this.rand, plan?.target ?? 'bakerstreet');
  }
}
