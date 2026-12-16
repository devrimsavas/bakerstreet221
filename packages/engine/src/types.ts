export type LocationId =
  | 'bakerstreet'
  | 'scotlandyard'
  | 'locksmith'
  | 'carriagedepot'
  | 'park'
  | 'dock'
  | 'pub'
  | 'museum'
  | 'apothecary'
  | 'pawnbroker'
  | 'hotel'
  | 'bank'
  | 'playhouse'
  | 'newspaper'
  | 'tobacconist';

export type LandmarkId = 'postoffice' | 'station' | 'filler';

export type Dir = 'up' | 'down' | 'left' | 'right';

export interface Cell {
  x: number;
  y: number;
}

export type CharacterId = 'holmes' | 'watson' | 'lestrade' | 'adler';

export type ControllerKind = 'human' | 'ai' | 'remote';

export interface PlayerConfig {
  name: string;
  character: CharacterId;
  controller: ControllerKind;
}

export interface GameConfig {
  players: PlayerConfig[];
  /** Correct answer per question id. Without it, 221B offers no solving. */
  solution?: Record<string, string>;
  /**
   * Coded clues, as in the original: each person gets a code group (A to D) for the
   * whole game and a code number (1 to 5) that can be changed at the Carriage Depot.
   */
  codedClues?: boolean;
}

export type CodeGroup = 'A' | 'B' | 'C' | 'D';

export interface PlayerState {
  id: number;
  name: string;
  character: CharacterId;
  controller: ControllerKind;
  pos: Cell;
  hasKey: boolean;
  hasBadge: boolean;
  /** Every entry that yielded a clue. Drives the rating. */
  cluesTaken: number;
  /** Clues received per location; the next clue index at that location. */
  visits: Partial<Record<LocationId, number>>;
  /** Present only in a coded-clues game, and only for people. */
  code?: { group: CodeGroup; number: number };
}

/** Choice offered inside a location. */
export type ChoiceOption = 'clue' | 'badge' | 'key' | 'solve' | 'leave' | 'code' | `cab:${LocationId}`;

export type Phase =
  | { kind: 'roll' }
  | { kind: 'move'; roll: number; path: Cell[] }
  | { kind: 'choice'; location: LocationId; options: ChoiceOption[] }
  | { kind: 'lock'; location: LocationId }
  | { kind: 'solve' }
  | { kind: 'over'; winner: number };

export interface GameState {
  players: PlayerState[];
  current: number;
  turn: number;
  phase: Phase;
  /** Location -> id of the player who locked it. */
  locks: Partial<Record<LocationId, number>>;
  solution?: Record<string, string>;
  /** Internal state of the seeded RNG. */
  rng: number;
}

export type Action =
  | { type: 'roll' }
  | { type: 'step'; dir: Dir }
  | { type: 'endMove' }
  | { type: 'enterTunnel' }
  | { type: 'choose'; option: ChoiceOption }
  | { type: 'lock' }
  | { type: 'skipLock' }
  | { type: 'solve'; answers: Record<string, string> };

export type EntryVia = 'door' | 'cab' | 'tunnel' | 'slip';

export type GameEvent =
  | { type: 'rolled'; player: number; value: number }
  | { type: 'moved'; player: number; to: Cell; stepsLeft: number }
  | { type: 'stepUndone'; player: number; to: Cell; stepsLeft: number }
  | { type: 'slipped'; player: number; location: LocationId }
  | { type: 'usedKey'; player: number; location: LocationId | 'tunnel' }
  | { type: 'entered'; player: number; location: LocationId; via: EntryVia }
  | { type: 'clue'; player: number; location: LocationId; index: number }
  | { type: 'gotBadge'; player: number }
  | { type: 'gotKey'; player: number }
  | { type: 'tunnel'; player: number; from: Cell; to: LocationId }
  | { type: 'cab'; player: number; to: LocationId }
  | { type: 'codeChanged'; player: number; number: number }
  | { type: 'locked'; player: number; location: LocationId }
  | { type: 'readyToSolve'; player: number }
  | { type: 'solved'; player: number }
  | { type: 'solveFailed'; player: number }
  | { type: 'turnEnded'; player: number; next: number };

export class IllegalActionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'IllegalActionError';
  }
}
