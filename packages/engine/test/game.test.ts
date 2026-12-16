import { describe, expect, it } from 'vitest';
import {
  applyAction,
  cloneState,
  createGame,
  doorsOf,
  IllegalActionError,
  legalActions,
  MANHOLES,
  type Action,
  type Cell,
  type GameState,
  type LocationId,
} from '../src';

function newGame(players = 2, seed = 1): GameState {
  const chars = ['holmes', 'watson', 'lestrade', 'adler'] as const;
  return createGame(
    {
      players: Array.from({ length: players }, (_, i) => ({
        name: `P${i + 1}`,
        character: chars[i]!,
        controller: 'human' as const,
      })),
    },
    seed,
  );
}

/** Puts the current player on `pos` in the move phase with `roll` steps. */
function moving(s: GameState, pos: Cell, roll = 6): GameState {
  const t = cloneState(s);
  t.players[t.current]!.pos = { ...pos };
  t.phase = { kind: 'move', roll, path: [{ ...pos }] };
  return t;
}

function act(s: GameState, ...actions: Action[]) {
  let state = s;
  const events = [];
  for (const a of actions) {
    const r = applyAction(state, a);
    state = r.state;
    events.push(...r.events);
  }
  return { state, events };
}

function doorOf(loc: LocationId, i = 0) {
  return doorsOf(loc)[i]!;
}

describe('setup', () => {
  it('starts everyone at 221B with a key and no badge', () => {
    const s = newGame(4);
    for (const p of s.players) {
      expect(p.pos).toEqual(doorOf('bakerstreet').cell);
      expect(p.hasKey).toBe(true);
      expect(p.hasBadge).toBe(false);
    }
    expect(s.phase.kind).toBe('roll');
  });

  it('is deterministic for a seed', () => {
    const a = applyAction(newGame(2, 42), { type: 'roll' });
    const b = applyAction(newGame(2, 42), { type: 'roll' });
    expect(a.events).toEqual(b.events);
  });

  it('rolls 1 to 6 only', () => {
    const seen = new Set<number>();
    for (let seed = 0; seed < 500; seed++) {
      const { state } = act(newGame(1, seed), { type: 'roll' });
      if (state.phase.kind === 'move') seen.add(state.phase.roll);
    }
    expect([...seen].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('does not modify the input state', () => {
    const s = newGame();
    const copy = cloneState(s);
    applyAction(s, { type: 'roll' });
    expect(s).toEqual(copy);
  });
});

describe('movement', () => {
  it('walks streets and refuses blocks', () => {
    const s = moving(newGame(), { x: 7, y: 8 });
    const { state } = act(s, { type: 'step', dir: 'up' });
    expect(state.players[0]!.pos).toEqual({ x: 7, y: 7 });
    expect(() => applyAction(state, { type: 'step', dir: 'right' })).toThrow(IllegalActionError);
  });

  it('refunds a step when walking back', () => {
    const s = moving(newGame(), { x: 7, y: 8 }, 3);
    const { state } = act(s, { type: 'step', dir: 'up' }, { type: 'step', dir: 'up' }, { type: 'step', dir: 'down' });
    expect(state.phase.kind).toBe('move');
    if (state.phase.kind === 'move') expect(state.phase.path).toHaveLength(2);
  });

  it('ends the turn when the last step is used', () => {
    const s = moving(newGame(), { x: 7, y: 8 }, 2);
    const { state, events } = act(s, { type: 'step', dir: 'up' }, { type: 'step', dir: 'up' });
    expect(state.current).toBe(1);
    expect(state.phase.kind).toBe('roll');
    expect(events.at(-1)).toMatchObject({ type: 'turnEnded', player: 0, next: 1 });
  });

  it('lets a player stop early', () => {
    const { state } = act(moving(newGame(), { x: 7, y: 8 }), { type: 'endMove' });
    expect(state.current).toBe(1);
  });

  it('cannot cross the river except at the bridge', () => {
    const s = moving(newGame(), { x: 35, y: 11 });
    expect(() => applyAction(s, { type: 'step', dir: 'down' })).toThrow(IllegalActionError);
    const bridge = moving(newGame(), { x: 28, y: 11 });
    expect(act(bridge, { type: 'step', dir: 'down' }).state.players[0]!.pos).toEqual({ x: 28, y: 12 });
  });
});

describe('entering locations', () => {
  it('gives a clue, counts it and ends the turn', () => {
    const d = doorOf('museum');
    const { state, events } = act(moving(newGame(), d.cell), { type: 'step', dir: d.dir });
    expect(events).toContainEqual({ type: 'clue', player: 0, location: 'museum', index: 0 });
    expect(state.players[0]!.cluesTaken).toBe(1);
    expect(state.players[0]!.pos).toEqual(d.cell);
    expect(state.current).toBe(1);
  });

  it('gives the next clue index on a repeat visit', () => {
    const d = doorOf('museum');
    let s = moving(newGame(1), d.cell);
    s = act(s, { type: 'step', dir: d.dir }).state;
    const { events } = act(moving(s, d.cell), { type: 'step', dir: d.dir });
    expect(events).toContainEqual({ type: 'clue', player: 0, location: 'museum', index: 1 });
  });

  it('gives no clue at 221B Baker Street', () => {
    const d = doorOf('bakerstreet');
    const { state, events } = act(moving(newGame(), d.cell), { type: 'step', dir: d.dir });
    expect(events.some((e) => e.type === 'clue')).toBe(false);
    expect(state.players[0]!.cluesTaken).toBe(0);
  });

  it('exits Hyde Park at the opposite door', () => {
    const [top, left] = doorsOf('park');
    const { state } = act(moving(newGame(), top!.cell), { type: 'step', dir: top!.dir });
    expect(state.players[0]!.pos).toEqual(left!.cell);
  });
});

describe('Scotland Yard and badges', () => {
  const yard = doorOf('scotlandyard');

  it('offers a badge or a clue', () => {
    const { state } = act(moving(newGame(), yard.cell), { type: 'step', dir: yard.dir });
    expect(state.phase).toEqual({ kind: 'choice', location: 'scotlandyard', options: ['clue', 'badge'] });
    const r = act(state, { type: 'choose', option: 'badge' });
    expect(r.state.players[0]!.hasBadge).toBe(true);
    expect(r.state.players[0]!.cluesTaken).toBe(0);
  });

  it('gives only a clue to a player who already has a badge', () => {
    const s = moving(newGame(), yard.cell);
    s.players[0]!.hasBadge = true;
    const { events } = act(s, { type: 'step', dir: yard.dir });
    expect(events).toContainEqual({ type: 'clue', player: 0, location: 'scotlandyard', index: 0 });
  });

  it('locks a location with the badge after the clue', () => {
    const pub = doorOf('pub');
    const s = moving(newGame(), pub.cell);
    s.players[0]!.hasBadge = true;
    let r = act(s, { type: 'step', dir: pub.dir });
    expect(r.state.phase).toEqual({ kind: 'lock', location: 'pub' });
    r = act(r.state, { type: 'lock' });
    expect(r.state.locks.pub).toBe(0);
    expect(r.state.players[0]!.hasBadge).toBe(false);
    expect(r.state.current).toBe(1);
  });

  it('keeps the badge when the player skips locking', () => {
    const pub = doorOf('pub');
    const s = moving(newGame(), pub.cell);
    s.players[0]!.hasBadge = true;
    const r = act(s, { type: 'step', dir: pub.dir }, { type: 'skipLock' });
    expect(r.state.players[0]!.hasBadge).toBe(true);
    expect(r.state.locks.pub).toBeUndefined();
  });
});

describe('locks and keys', () => {
  const bank = doorOf('bank');

  function lockedBank(): GameState {
    const s = newGame();
    s.locks.bank = 1;
    return s;
  }

  it('lets the owner in freely', () => {
    const s = lockedBank();
    s.current = 1;
    const { state } = act(moving(s, bank.cell), { type: 'step', dir: bank.dir });
    expect(state.players[1]!.hasKey).toBe(true);
    expect(state.players[1]!.cluesTaken).toBe(1);
  });

  it('spends a key to enter a location locked by someone else', () => {
    const { state, events } = act(moving(lockedBank(), bank.cell), { type: 'step', dir: bank.dir });
    expect(events).toContainEqual({ type: 'usedKey', player: 0, location: 'bank' });
    expect(state.players[0]!.hasKey).toBe(false);
  });

  it('refuses entry without a key', () => {
    const s = moving(lockedBank(), bank.cell);
    s.players[0]!.hasKey = false;
    expect(() => applyAction(s, { type: 'step', dir: bank.dir })).toThrow(IllegalActionError);
  });

  it('sells a key at the Locksmith only to a player without one', () => {
    const lock = doorOf('locksmith');
    const s = moving(newGame(), lock.cell);
    s.players[0]!.hasKey = false;
    const { state } = act(s, { type: 'step', dir: lock.dir });
    expect(state.phase).toEqual({ kind: 'choice', location: 'locksmith', options: ['clue', 'key'] });
    expect(act(state, { type: 'choose', option: 'key' }).state.players[0]!.hasKey).toBe(true);
  });
});

describe('tunnels', () => {
  it('needs a key and drops the player in one of the 7 destinations', () => {
    const manhole = MANHOLES[0]!;
    const seen = new Set<string>();
    for (let seed = 0; seed < 200; seed++) {
      const s = moving(newGame(2, seed), manhole.cell);
      const { state, events } = act(s, { type: 'enterTunnel' });
      expect(state.players[0]!.hasKey).toBe(false);
      const t = events.find((e) => e.type === 'tunnel');
      if (t?.type === 'tunnel') seen.add(t.to);
    }
    expect([...seen].sort()).toEqual([...manhole.destinations].sort());
  });

  it('is refused without a key or away from a manhole', () => {
    const s = moving(newGame(), MANHOLES[0]!.cell);
    s.players[0]!.hasKey = false;
    expect(() => applyAction(s, { type: 'enterTunnel' })).toThrow(IllegalActionError);
    expect(() => applyAction(moving(newGame(), { x: 0, y: 0 }), { type: 'enterTunnel' })).toThrow(IllegalActionError);
  });
});

describe('Carriage Depot', () => {
  const depot = doorOf('carriagedepot');

  it('drives to any location and resolves it', () => {
    const { state } = act(moving(newGame(), depot.cell), { type: 'step', dir: depot.dir });
    expect(state.phase.kind).toBe('choice');
    const r = act(state, { type: 'choose', option: 'cab:hotel' });
    expect(r.events).toContainEqual({ type: 'clue', player: 0, location: 'hotel', index: 0 });
    expect(r.state.players[0]!.pos).toEqual(doorOf('hotel').cell);
  });

  it('drops cab passengers at the lower Park exit', () => {
    const { state } = act(moving(newGame(), depot.cell), { type: 'step', dir: depot.dir }, { type: 'choose', option: 'cab:park' });
    expect(state.players[0]!.pos).toEqual(doorsOf('park')[1]!.cell);
  });

  it('can chain into a choice at the destination', () => {
    const { state } = act(moving(newGame(), depot.cell), { type: 'step', dir: depot.dir }, { type: 'choose', option: 'cab:scotlandyard' });
    expect(state.phase).toMatchObject({ kind: 'choice', location: 'scotlandyard' });
  });
});

describe('slipping', () => {
  it('sometimes pulls a fast walker into the Dock, about one time in three', () => {
    const dock = doorOf('dock');
    // Walk down the street onto the Dock door with steps to spare.
    const from = { x: dock.cell.x, y: dock.cell.y - 1 };
    let slips = 0;
    const runs = 600;
    for (let seed = 0; seed < runs; seed++) {
      const { events } = act(moving(newGame(2, seed), from, 6), { type: 'step', dir: 'down' });
      if (events.some((e) => e.type === 'slipped')) slips++;
    }
    expect(slips / runs).toBeGreaterThan(0.25);
    expect(slips / runs).toBeLessThan(0.42);
  });

  it('never slips when only one step is left', () => {
    const dock = doorOf('dock');
    const from = { x: dock.cell.x, y: dock.cell.y - 1 };
    for (let seed = 0; seed < 100; seed++) {
      const { events } = act(moving(newGame(2, seed), from, 2), { type: 'step', dir: 'down' });
      expect(events.some((e) => e.type === 'slipped')).toBe(false);
    }
  });
});

describe('legalActions', () => {
  it('lists roll at the start and moves after rolling', () => {
    const s = newGame();
    expect(legalActions(s)).toEqual([{ type: 'roll' }]);
    const moves = legalActions(applyAction(s, { type: 'roll' }).state).map((a) => a.type);
    expect(moves).toContain('step');
    expect(moves).toContain('endMove');
  });
});

describe('solving at 221B', () => {
  const home = doorOf('bakerstreet');
  function atHome(withBadge: boolean) {
    const s = createGame(
      { players: [{ name: 'A', character: 'holmes', controller: 'human' }, { name: 'B', character: 'watson', controller: 'human' }], solution: { killer: 'x', weapon: 'y' } },
      1,
    );
    const t = moving(s, home.cell);
    t.players[0]!.hasBadge = withBadge;
    return act(t, { type: 'step', dir: home.dir }).state;
  }

  it('offers solving only with a badge', () => {
    expect(atHome(false).phase.kind).toBe('roll');
    expect(atHome(true).phase).toEqual({ kind: 'choice', location: 'bakerstreet', options: ['solve', 'leave'] });
  });

  it('wins with all answers right', () => {
    const r = act(atHome(true), { type: 'choose', option: 'solve' }, { type: 'solve', answers: { killer: 'x', weapon: 'y' } });
    expect(r.state.phase).toEqual({ kind: 'over', winner: 0 });
  });

  it('loses the badge on any wrong answer and play goes on', () => {
    const r = act(atHome(true), { type: 'choose', option: 'solve' }, { type: 'solve', answers: { killer: 'x', weapon: 'z' } });
    expect(r.events).toContainEqual({ type: 'solveFailed', player: 0 });
    expect(r.state.players[0]!.hasBadge).toBe(false);
    expect(r.state.current).toBe(1);
  });
});

describe('coded clues', () => {
  const two = { players: [
    { name: 'A', character: 'holmes' as const, controller: 'human' as const },
    { name: 'B', character: 'watson' as const, controller: 'ai' as const },
    { name: 'C', character: 'adler' as const, controller: 'human' as const },
  ], codedClues: true };

  it('gives each person a group and a number, and the computer none', () => {
    const s = createGame(two, 7);
    expect(s.players[0]!.code?.group).toBe('A');
    expect(s.players[2]!.code?.group).toBe('B');
    expect(s.players[1]!.code).toBeUndefined();
    for (const p of [s.players[0]!, s.players[2]!]) expect(p.code!.number).toBeGreaterThanOrEqual(1);
  });

  it('offers a new code number at the Carriage Depot, which ends the turn', () => {
    let s = createGame(two, 7);
    s.phase = { kind: 'choice', location: 'carriagedepot', options: ['clue', 'code'] };
    const before = s.players[0]!.code!.number;
    const r = applyAction(s, { type: 'choose', option: 'code' });
    s = r.state;
    expect(s.players[0]!.code!.number).not.toBe(before);
    expect(r.events.some((e) => e.type === 'codeChanged')).toBe(true);
    expect(s.current).toBe(1);
  });

  it('has no codes in an ordinary game', () => {
    expect(createGame({ players: two.players }, 7).players[0]!.code).toBeUndefined();
  });
});
