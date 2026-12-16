import { LOCATIONS, LOCATION_IDS, SLIP_CHANCE, SLIP_MIN_STEPS_LEFT } from './locations';
import {
  doorAt,
  doorsOf,
  isWalkable,
  manholeAt,
  sameCell,
  START_CELL,
  stepCell,
  type Door,
} from './map';
import { nextRandom } from './rng';
import {
  IllegalActionError,
  type Action,
  type ChoiceOption,
  type CodeGroup,
  type Dir,
  type EntryVia,
  type GameConfig,
  type GameEvent,
  type GameState,
  type LocationId,
  type PlayerState,
} from './types';

const DIRS: Dir[] = ['up', 'down', 'left', 'right'];

export interface ActionResult {
  state: GameState;
  events: GameEvent[];
}

export function createGame(config: GameConfig, seed: number): GameState {
  if (config.players.length < 1 || config.players.length > 4) {
    throw new Error('A game needs 1 to 4 players.');
  }
  const players: PlayerState[] = config.players.map((p, id) => ({
    id,
    name: p.name,
    character: p.character,
    controller: p.controller,
    pos: { ...START_CELL },
    hasKey: true,
    hasBadge: false,
    cluesTaken: 0,
    visits: {},
  }));
  let rng = seed | 0;
  if (config.codedClues) {
    const groups: CodeGroup[] = ['A', 'B', 'C', 'D'];
    let g = 0;
    for (const p of players) {
      if (p.controller !== 'human') continue;
      const [r, next] = nextRandom(rng);
      rng = next;
      p.code = { group: groups[g++]!, number: 1 + Math.floor(r * 5) };
    }
  }
  return { players, current: 0, turn: 1, phase: { kind: 'roll' }, locks: {}, solution: config.solution, rng };
}

/**
 * Applies an action for the current player. Pure: the input state is not modified.
 * Throws IllegalActionError for actions that are not allowed right now.
 */
export function applyAction(state: GameState, action: Action): ActionResult {
  const ctx = new Ctx(cloneState(state));
  ctx.apply(action);
  return { state: ctx.s, events: ctx.events };
}

/** Every action the current player may take now. Used by the UI and the AI. */
export function legalActions(state: GameState): Action[] {
  const actions: Action[] = [];
  const candidates: Action[] = [
    { type: 'roll' },
    ...DIRS.map((dir) => ({ type: 'step', dir }) as Action),
    { type: 'endMove' },
    { type: 'enterTunnel' },
    { type: 'lock' },
    { type: 'skipLock' },
  ];
  if (state.phase.kind === 'choice') {
    for (const option of state.phase.options) candidates.push({ type: 'choose', option });
  }
  for (const a of candidates) {
    try {
      applyAction(state, a);
      actions.push(a);
    } catch (e) {
      if (!(e instanceof IllegalActionError)) throw e;
    }
  }
  return actions;
}

/** Game state is plain JSON, so a JSON round trip is a full deep copy. */
export function cloneState(state: GameState): GameState {
  return JSON.parse(JSON.stringify(state)) as GameState;
}

/** Locations the player may not enter without spending a key. */
export function isLockedFor(state: GameState, location: LocationId, player: number): boolean {
  const owner = state.locks[location];
  return owner !== undefined && owner !== player;
}

class Ctx {
  events: GameEvent[] = [];
  constructor(public s: GameState) {}

  get player(): PlayerState {
    return this.s.players[this.s.current]!;
  }

  apply(action: Action): void {
    const phase = this.s.phase;
    switch (action.type) {
      case 'roll': {
        if (phase.kind !== 'roll') throw new IllegalActionError('Not time to roll.');
        const value = 1 + Math.floor(this.random() * 6);
        this.s.phase = { kind: 'move', roll: value, path: [{ ...this.player.pos }] };
        this.events.push({ type: 'rolled', player: this.player.id, value });
        return;
      }
      case 'step':
        return this.step(action.dir);
      case 'endMove':
        if (phase.kind !== 'move') throw new IllegalActionError('Not moving.');
        return this.endTurn();
      case 'enterTunnel':
        return this.enterTunnel();
      case 'choose':
        return this.choose(action.option);
      case 'lock': {
        if (phase.kind !== 'lock') throw new IllegalActionError('Nothing to lock.');
        this.s.locks[phase.location] = this.player.id;
        this.player.hasBadge = false;
        this.events.push({ type: 'locked', player: this.player.id, location: phase.location });
        return this.endTurn();
      }
      case 'skipLock':
        if (phase.kind !== 'lock') throw new IllegalActionError('Nothing to lock.');
        return this.endTurn();
      case 'solve':
        return this.solve(action.answers);
    }
  }

  private random(): number {
    const [value, next] = nextRandom(this.s.rng);
    this.s.rng = next;
    return value;
  }

  private stepsLeft(): number {
    const phase = this.s.phase;
    if (phase.kind !== 'move') return 0;
    return phase.roll - (phase.path.length - 1);
  }

  private step(dir: Dir): void {
    const phase = this.s.phase;
    if (phase.kind !== 'move') throw new IllegalActionError('Not moving.');
    const p = this.player;

    // Stepping through a door enters the location.
    const door = doorAt(p.pos);
    if (door && door.dir === dir) {
      this.payForEntry(door.location, 'door');
      return this.enter(door.location, 'door', door);
    }

    const target = stepCell(p.pos, dir);
    if (!isWalkable(target)) throw new IllegalActionError('Cannot walk there.');

    const previous = phase.path[phase.path.length - 2];
    if (sameCell(previous, target)) {
      phase.path.pop();
      p.pos = target;
      this.events.push({ type: 'stepUndone', player: p.id, to: { ...target }, stepsLeft: this.stepsLeft() });
      return;
    }

    if (this.stepsLeft() <= 0) throw new IllegalActionError('No steps left.');
    phase.path.push(target);
    p.pos = target;
    const left = this.stepsLeft();
    this.events.push({ type: 'moved', player: p.id, to: { ...target }, stepsLeft: left });

    if (this.trySlip(target, left)) return;
    if (left === 0) this.endTurn();
  }

  /** Hyde Park and the Dock: passing the door with momentum may pull the player in. */
  private trySlip(cell: { x: number; y: number }, stepsLeft: number): boolean {
    const door = doorAt(cell);
    if (!door || !LOCATIONS[door.location].slippery) return false;
    if (stepsLeft < SLIP_MIN_STEPS_LEFT) return false;
    if (isLockedFor(this.s, door.location, this.player.id)) return false;
    if (this.random() >= SLIP_CHANCE) return false;
    this.events.push({ type: 'slipped', player: this.player.id, location: door.location });
    this.enter(door.location, 'slip', door);
    return true;
  }

  private enterTunnel(): void {
    if (this.s.phase.kind !== 'move') throw new IllegalActionError('Not moving.');
    const p = this.player;
    const manhole = manholeAt(p.pos);
    if (!manhole) throw new IllegalActionError('No manhole here.');
    if (!p.hasKey) throw new IllegalActionError('A key is needed to open the manhole.');
    p.hasKey = false;
    this.events.push({ type: 'usedKey', player: p.id, location: 'tunnel' });
    const dest = manhole.destinations[Math.floor(this.random() * manhole.destinations.length)]!;
    this.events.push({ type: 'tunnel', player: p.id, from: { ...p.pos }, to: dest });
    this.enter(dest, 'tunnel');
  }

  /** Spends a key if the location is locked by someone else. */
  private payForEntry(location: LocationId, via: 'door' | 'cab'): void {
    if (!isLockedFor(this.s, location, this.player.id)) return;
    if (!this.player.hasKey) {
      throw new IllegalActionError(`${LOCATIONS[location].name} is locked.`);
    }
    this.player.hasKey = false;
    this.events.push({ type: 'usedKey', player: this.player.id, location });
    void via;
  }

  private enter(location: LocationId, via: EntryVia, door?: Door): void {
    const p = this.player;
    p.pos = { ...this.exitCell(location, via, door) };
    this.events.push({ type: 'entered', player: p.id, location, via });

    switch (location) {
      case 'bakerstreet':
        if (p.hasBadge && this.s.solution) {
          this.events.push({ type: 'readyToSolve', player: p.id });
          this.s.phase = { kind: 'choice', location, options: ['solve', 'leave'] };
          return;
        }
        return this.endTurn();
      case 'scotlandyard':
        if (p.hasBadge) return this.giveClue(location);
        this.s.phase = { kind: 'choice', location, options: ['clue', 'badge'] };
        return;
      case 'locksmith':
        if (p.hasKey) return this.giveClue(location);
        this.s.phase = { kind: 'choice', location, options: ['clue', 'key'] };
        return;
      case 'carriagedepot': {
        const cabs = LOCATION_IDS.filter((l) => l !== 'carriagedepot').map((l) => `cab:${l}` as ChoiceOption);
        const opts: ChoiceOption[] = ['clue', ...cabs];
        if (p.code) opts.push('code');
        this.s.phase = { kind: 'choice', location, options: opts };
        return;
      }
      default:
        return this.giveClue(location);
    }
  }

  /** Where the player stands when the turn after the visit begins. */
  private exitCell(location: LocationId, via: EntryVia, door?: Door) {
    const doors = doorsOf(location);
    if (location === 'park') {
      if (via === 'cab') return doors[1]!.cell;
      if (door) return doors.find((d) => d !== door && !sameCell(d.cell, door.cell))!.cell;
    }
    return (door ?? doors[0]!).cell;
  }

  private choose(option: ChoiceOption): void {
    const phase = this.s.phase;
    if (phase.kind !== 'choice' || !phase.options.includes(option)) {
      throw new IllegalActionError('Not a valid choice.');
    }
    const p = this.player;
    if (option === 'clue') return this.giveClue(phase.location);
    if (option === 'solve') {
      this.s.phase = { kind: 'solve' };
      return;
    }
    if (option === 'leave') return this.endTurn();
    if (option === 'code') {
      // A new number, never the same one again.
      const [r, next] = nextRandom(this.s.rng);
      this.s.rng = next;
      const others = [1, 2, 3, 4, 5].filter((n) => n !== p.code!.number);
      p.code = { ...p.code!, number: others[Math.floor(r * others.length)]! };
      this.events.push({ type: 'codeChanged', player: p.id, number: p.code.number });
      return this.endTurn();
    }
    if (option === 'badge') {
      p.hasBadge = true;
      this.events.push({ type: 'gotBadge', player: p.id });
      return this.endTurn();
    }
    if (option === 'key') {
      p.hasKey = true;
      this.events.push({ type: 'gotKey', player: p.id });
      return this.endTurn();
    }
    const dest = option.slice(4) as LocationId;
    this.payForEntry(dest, 'cab');
    this.events.push({ type: 'cab', player: p.id, to: dest });
    this.enter(dest, 'cab');
  }

  /** All answers right wins the game; any wrong answer costs the badge. */
  private solve(answers: Record<string, string>): void {
    if (this.s.phase.kind !== 'solve' || !this.s.solution) throw new IllegalActionError('Not solving.');
    const p = this.player;
    const ok = Object.entries(this.s.solution).every(([q, a]) => answers[q] === a);
    if (ok) {
      this.events.push({ type: 'solved', player: p.id });
      this.s.phase = { kind: 'over', winner: p.id };
      return;
    }
    p.hasBadge = false;
    this.events.push({ type: 'solveFailed', player: p.id });
    this.endTurn();
  }

  private giveClue(location: LocationId): void {
    const p = this.player;
    const index = p.visits[location] ?? 0;
    p.visits[location] = index + 1;
    p.cluesTaken += 1;
    this.events.push({ type: 'clue', player: p.id, location, index });

    const canLock =
      p.hasBadge && LOCATIONS[location].lockable && this.s.locks[location] === undefined;
    if (canLock) {
      this.s.phase = { kind: 'lock', location };
      return;
    }
    this.endTurn();
  }

  private endTurn(): void {
    const from = this.s.current;
    this.s.current = (from + 1) % this.s.players.length;
    if (this.s.current === 0) this.s.turn += 1;
    this.s.phase = { kind: 'roll' };
    this.events.push({ type: 'turnEnded', player: from, next: this.s.current });
  }
}
