/**
 * Messages between the browser and the game server, sent as JSON over one WebSocket.
 * The server owns the game: clients only ask for actions and render what they are sent.
 */
import type { Action, CharacterId, GameEvent, GameState } from '@bakerstreet/engine';
import type { ClueLocation, Difficulty } from '@bakerstreet/cases';

export const CHARACTERS: CharacterId[] = ['holmes', 'watson', 'lestrade', 'adler'];

/** Settings the host picks in the lobby. */
export interface RoomConfig {
  caseId: string;
  difficulty: Difficulty;
  codedClues: boolean;
}

export type SeatKind = 'human' | 'bot';

/** One of the four detective seats, as everyone in the room sees it. */
export interface SeatView {
  character: CharacterId;
  kind: SeatKind;
  /** Display name; bots are named after their detective. */
  name: string;
  /** False while a person has dropped out; a bot plays their turns meanwhile. */
  connected: boolean;
}

export interface RoomView {
  code: string;
  seats: SeatView[];
  hostSeat: number;
  config: RoomConfig;
  started: boolean;
}

/** Game state without the parts nobody may see (the solution, the random seed). */
export type PublicState = Omit<GameState, 'solution' | 'rng'>;

/** Everything a player is allowed to know about the case before it is solved. */
export interface PublicCase {
  id: string;
  title: string;
  intro: string[];
  cipher?: string;
  questions: { id: string; prompt: string; options: { id: string; label: string }[] }[];
}

export interface ClueText {
  location: ClueLocation;
  index: number;
  text: string;
}

export type ClientMessage =
  | { type: 'create'; name: string; character: CharacterId }
  | { type: 'join'; code: string; name: string; character?: CharacterId }
  /** Look at a room before joining it, to see which detectives are free. */
  | { type: 'peek'; code: string }
  | { type: 'rejoin'; code: string; token: string }
  | { type: 'switchSeat'; character: CharacterId }
  | { type: 'configure'; config: Partial<RoomConfig> }
  | { type: 'start' }
  | { type: 'action'; action: Action }
  | { type: 'leave' };

export type ServerMessage =
  /** Sent once after create, join or rejoin. Keep `token` to rejoin after a dropped connection. */
  | { type: 'welcome'; code: string; seat: number; token: string }
  | { type: 'room'; room: RoomView }
  /** Answer to `peek`: the room as it is now, or null if there is no such room. */
  | { type: 'peek'; code: string; room: RoomView | null }
  /** The case is starting (or the player rejoined a running case). */
  | { type: 'started'; case: PublicCase; state: PublicState; clues: ClueText[] }
  /** The game moved on. `events` are for animation; `state` is the truth after them. */
  | { type: 'update'; state: PublicState; events: GameEvent[] }
  /** A clue only this player has found. */
  | { type: 'clue'; clue: ClueText }
  /** The case is over; the solution may now be told. */
  | { type: 'over'; winner: number; solution: Record<string, string>; explanation: string[] }
  | { type: 'error'; message: string };
