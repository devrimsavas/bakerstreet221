/**
 * Rooms and games. One room is one table of four detectives: people who joined with
 * the room code, and computer detectives in the free seats. The server plays the
 * computer detectives, and also stands in for a person who has dropped out or who
 * takes too long over a turn.
 */
import { randomBytes } from 'node:crypto';
import {
  applyAction,
  createGame,
  IllegalActionError,
  nextRandom,
  type Action,
  type CharacterId,
  type GameEvent,
  type GameState,
  type LocationId,
} from '@bakerstreet/engine';
import { AiPlanner, CASES, DIFFICULTIES, solutionOf, type Case, type ClueLocation } from '@bakerstreet/cases';
import {
  CHARACTERS,
  type ClientMessage,
  type ClueText,
  type PublicCase,
  type PublicState,
  type RoomConfig,
  type RoomView,
  type ServerMessage,
} from './protocol';

/** Anything that can receive messages: a WebSocket in production, a stub in tests. */
export interface Peer {
  send(msg: ServerMessage): void;
}

export interface RoomTimings {
  /** Pause before a computer detective acts, per phase, in ms. */
  botDelay: { roll: number; move: number; other: number };
  /** How long a person may take over one turn before a computer detective takes over. */
  turnTimeout: number;
  /** A room with nobody connected is removed after this long. */
  idleTimeout: number;
}

export const DEFAULT_TIMINGS: RoomTimings = {
  botDelay: { roll: 900, move: 300, other: 1100 },
  turnTimeout: 120_000,
  idleTimeout: 10 * 60_000,
};

const NAMES: Record<CharacterId, string> = {
  holmes: 'Sherlock Holmes',
  watson: 'Dr. Watson',
  lestrade: 'Inspector Lestrade',
  adler: 'Irene Adler',
};

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_ROOMS = 200;

interface Seat {
  character: CharacterId;
  kind: 'human' | 'bot';
  name: string;
  token?: string;
  peer?: Peer;
  connected: boolean;
  /** Set when a person ran out of time: a computer detective finishes this turn. */
  autoplay: boolean;
}

interface Game {
  case: Case;
  state: GameState;
  planner: AiPlanner;
}

export class Room {
  readonly seats: Seat[];
  hostSeat = 0;
  config: RoomConfig = { caseId: CASES[0]!.id, difficulty: 'sergeant', codedClues: false };
  game?: Game;
  private timer?: ReturnType<typeof setTimeout>;
  emptySince = Date.now();
  private rng: number;

  constructor(
    readonly code: string,
    private readonly timings: RoomTimings,
  ) {
    this.seats = CHARACTERS.map((c) => ({ character: c, kind: 'bot', name: NAMES[c], connected: false, autoplay: false }));
    this.rng = randomBytes(4).readInt32LE(0);
  }

  private rand = () => {
    const [v, next] = nextRandom(this.rng);
    this.rng = next;
    return v;
  };

  get started() {
    return this.game !== undefined;
  }

  hasConnectedPeople() {
    return this.seats.some((s) => s.kind === 'human' && s.connected);
  }

  view(): RoomView {
    return {
      code: this.code,
      seats: this.seats.map((s) => ({ character: s.character, kind: s.kind, name: s.name, connected: s.connected })),
      hostSeat: this.hostSeat,
      config: { ...this.config },
      started: this.started,
    };
  }

  broadcast(msg: ServerMessage) {
    for (const s of this.seats) if (s.connected && s.peer) s.peer.send(msg);
  }

  broadcastRoom() {
    this.broadcast({ type: 'room', room: this.view() });
  }

  /** Puts a person in a free seat; returns the seat index, or -1 if the table is full. */
  seatPerson(peer: Peer, name: string, wanted?: CharacterId): number {
    let i = wanted ? this.seats.findIndex((s) => s.character === wanted && s.kind === 'bot') : -1;
    if (i < 0) i = this.seats.findIndex((s) => s.kind === 'bot');
    if (i < 0) return -1;
    const seat = this.seats[i]!;
    seat.kind = 'human';
    seat.name = name;
    seat.peer = peer;
    seat.connected = true;
    seat.token = randomBytes(16).toString('hex');
    return i;
  }

  switchSeat(from: number, character: CharacterId): number {
    const to = this.seats.findIndex((s) => s.character === character);
    const target = this.seats[to];
    if (!target || target.kind !== 'bot' || this.started) return from;
    const me = this.seats[from]!;
    target.kind = 'human';
    target.name = me.name;
    target.peer = me.peer;
    target.connected = me.connected;
    target.token = me.token;
    this.freeSeat(from);
    if (this.hostSeat === from) this.hostSeat = to;
    return to;
  }

  /** Gives a seat back to a computer detective (only before the case starts). */
  freeSeat(i: number) {
    const s = this.seats[i]!;
    s.kind = 'bot';
    s.name = NAMES[s.character];
    s.peer = undefined;
    s.token = undefined;
    s.connected = false;
    s.autoplay = false;
  }

  configure(patch: Partial<RoomConfig>) {
    if (patch.caseId !== undefined && CASES.some((c) => c.id === patch.caseId)) this.config.caseId = patch.caseId;
    if (patch.difficulty !== undefined && DIFFICULTIES.some((d) => d.id === patch.difficulty)) {
      this.config.difficulty = patch.difficulty;
    }
    if (typeof patch.codedClues === 'boolean') this.config.codedClues = patch.codedClues;
  }

  start() {
    const c = CASES.find((x) => x.id === this.config.caseId)!;
    const state = createGame(
      {
        players: this.seats.map((s) => ({ name: s.name, character: s.character, controller: s.kind === 'human' ? 'human' : 'ai' })),
        solution: solutionOf(c),
        codedClues: this.config.codedClues,
      },
      randomBytes(4).readInt32LE(0),
    );
    this.game = { case: c, state, planner: new AiPlanner(c, this.rand) };
    for (let i = 0; i < this.seats.length; i++) this.sendStarted(i);
    this.schedule();
  }

  sendStarted(i: number) {
    const s = this.seats[i];
    if (!this.game || !s?.peer || !s.connected) return;
    s.peer.send({
      type: 'started',
      case: publicCase(this.game.case),
      state: publicState(this.game.state),
      clues: knownClueTexts(this.game.case, this.game.state, i),
    });
    if (this.game.state.phase.kind === 'over') this.sendOver(s.peer);
  }

  /** A person's move. Errors go back to that person only. */
  act(seat: number, action: Action, peer: Peer) {
    const g = this.game;
    if (!g) return peer.send({ type: 'error', message: 'The case has not started.' });
    if (g.state.phase.kind === 'over') return peer.send({ type: 'error', message: 'The case is over.' });
    if (g.state.current !== seat) return peer.send({ type: 'error', message: 'It is not your turn.' });
    try {
      this.apply(action);
    } catch (e) {
      if (e instanceof IllegalActionError) return peer.send({ type: 'error', message: e.message });
      throw e;
    }
  }

  private apply(action: Action) {
    const g = this.game!;
    const res = applyAction(g.state, action);
    g.state = res.state;
    this.broadcast({ type: 'update', state: publicState(g.state), events: res.events });
    for (const ev of res.events) this.sendPrivate(ev);
    if (res.events.some((e) => e.type === 'turnEnded')) for (const s of this.seats) s.autoplay = false;
    if (g.state.phase.kind === 'over') {
      this.clearTimer();
      for (const s of this.seats) if (s.connected && s.peer) this.sendOver(s.peer);
      return;
    }
    this.schedule();
  }

  private sendPrivate(ev: GameEvent) {
    if (ev.type !== 'clue') return;
    const s = this.seats[ev.player];
    if (!s || s.kind !== 'human' || !s.peer || !s.connected) return;
    const text = clueText(this.game!.case, ev.location, ev.index);
    if (text !== undefined) s.peer.send({ type: 'clue', clue: { location: ev.location as ClueLocation, index: ev.index, text } });
  }

  private sendOver(peer: Peer) {
    const g = this.game!;
    if (g.state.phase.kind !== 'over') return;
    peer.send({ type: 'over', winner: g.state.phase.winner, solution: solutionOf(g.case), explanation: g.case.explanation });
  }

  private clearTimer() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
  }

  /** Decides who acts next: a computer detective after a short pause, or a person within the time limit. */
  schedule() {
    this.clearTimer();
    const g = this.game;
    if (!g || g.state.phase.kind === 'over') return;
    const seat = this.seats[g.state.current]!;
    const botPlays = seat.kind === 'bot' || !seat.connected || seat.autoplay;
    if (botPlays) {
      const ph = g.state.phase.kind;
      const d = this.timings.botDelay;
      this.timer = setTimeout(() => this.botMove(), ph === 'roll' ? d.roll : ph === 'move' ? d.move : d.other);
    } else {
      this.timer = setTimeout(() => {
        seat.autoplay = true;
        this.botMove();
      }, this.timings.turnTimeout);
    }
  }

  private botMove() {
    const g = this.game;
    if (!g || g.state.phase.kind === 'over') return;
    try {
      this.apply(g.planner.next(g.state, this.config.difficulty));
    } catch (e) {
      // A computer detective should never make an illegal move; if one does, end its move
      // rather than freezing the table.
      console.error(`[room ${this.code}] bot error`, e);
      try {
        this.apply(g.state.phase.kind === 'move' ? { type: 'endMove' } : { type: 'choose', option: 'leave' });
      } catch {
        this.clearTimer();
      }
    }
  }

  /** A person's connection dropped. Before the start their seat is freed; after it a bot stands in. */
  disconnect(i: number) {
    const s = this.seats[i]!;
    if (!this.started) {
      this.freeSeat(i);
      if (this.hostSeat === i) {
        const next = this.seats.findIndex((x) => x.kind === 'human');
        if (next >= 0) this.hostSeat = next;
      }
    } else {
      s.connected = false;
      s.peer = undefined;
      if (this.game?.state.current === i) this.schedule();
    }
    if (!this.hasConnectedPeople()) this.emptySince = Date.now();
    this.broadcastRoom();
  }

  reconnect(i: number, peer: Peer) {
    const s = this.seats[i]!;
    s.peer = peer;
    s.connected = true;
    s.autoplay = false;
    if (this.game?.state.current === i) this.schedule();
  }

  dispose() {
    this.clearTimer();
  }
}

// ------------------------------------------------------------------ filtering

export function publicState(s: GameState): PublicState {
  const { solution: _solution, rng: _rng, ...rest } = s;
  return rest;
}

export function publicCase(c: Case): PublicCase {
  return {
    id: c.id,
    title: c.title,
    intro: c.intro,
    ...(c.cipher ? { cipher: c.cipher } : {}),
    questions: c.questions.map((q) => ({ id: q.id, prompt: q.prompt, options: q.options.map((o) => ({ ...o })) })),
  };
}

function clueText(c: Case, location: LocationId, index: number): string | undefined {
  const list = c.clues[location as ClueLocation];
  return list?.[Math.min(index, list.length - 1)]?.text;
}

/** The clues one player has found so far, for a player who rejoins. */
export function knownClueTexts(c: Case, s: GameState, player: number): ClueText[] {
  const p = s.players[player];
  if (!p) return [];
  const out: ClueText[] = [];
  for (const [loc, n] of Object.entries(p.visits) as [ClueLocation, number][]) {
    for (let i = 0; i < n; i++) {
      const text = clueText(c, loc, i);
      if (text !== undefined) out.push({ location: loc, index: i, text });
    }
  }
  return out;
}

// ------------------------------------------------------------------ lobby

interface Membership {
  room: Room;
  seat: number;
}

/** Routes client messages to rooms and keeps track of who sits where. */
export class Lobby {
  readonly rooms = new Map<string, Room>();
  private members = new Map<Peer, Membership>();
  private sweeper?: ReturnType<typeof setInterval>;

  constructor(private readonly timings: RoomTimings = DEFAULT_TIMINGS) {
    this.sweeper = setInterval(() => this.sweep(), 60_000);
    this.sweeper.unref?.();
  }

  handle(peer: Peer, msg: ClientMessage) {
    const me = this.members.get(peer);
    switch (msg.type) {
      case 'create': {
        if (me) return peer.send({ type: 'error', message: 'You are already in a room.' });
        const name = cleanName(msg.name);
        if (!name) return peer.send({ type: 'error', message: 'Please enter a name.' });
        if (this.rooms.size >= MAX_ROOMS) return peer.send({ type: 'error', message: 'The server is full. Please try again later.' });
        const room = new Room(this.newCode(), this.timings);
        this.rooms.set(room.code, room);
        const seat = room.seatPerson(peer, name, CHARACTERS.includes(msg.character) ? msg.character : undefined);
        room.hostSeat = seat;
        this.welcome(peer, room, seat);
        return;
      }
      case 'join': {
        if (me) return peer.send({ type: 'error', message: 'You are already in a room.' });
        const name = cleanName(msg.name);
        if (!name) return peer.send({ type: 'error', message: 'Please enter a name.' });
        const room = this.rooms.get(String(msg.code ?? '').trim().toUpperCase());
        if (!room) return peer.send({ type: 'error', message: 'No room with that code.' });
        if (room.started) return peer.send({ type: 'error', message: 'That case has already started.' });
        const seat = room.seatPerson(peer, name, CHARACTERS.includes(msg.character as CharacterId) ? msg.character : undefined);
        if (seat < 0) return peer.send({ type: 'error', message: 'That table is full.' });
        this.welcome(peer, room, seat);
        return;
      }
      case 'peek': {
        const code = String(msg.code ?? '').trim().toUpperCase();
        const room = this.rooms.get(code);
        peer.send({ type: 'peek', code, room: room ? room.view() : null });
        return;
      }
      case 'rejoin': {
        if (me) return peer.send({ type: 'error', message: 'You are already in a room.' });
        const room = this.rooms.get(String(msg.code ?? '').trim().toUpperCase());
        const seat = room ? room.seats.findIndex((s) => s.kind === 'human' && s.token === msg.token) : -1;
        if (!room || seat < 0) return peer.send({ type: 'error', message: 'That seat is no longer available.' });
        const old = room.seats[seat]!.peer;
        if (old) this.members.delete(old);
        room.reconnect(seat, peer);
        this.members.set(peer, { room, seat });
        peer.send({ type: 'welcome', code: room.code, seat, token: room.seats[seat]!.token! });
        room.broadcastRoom();
        room.sendStarted(seat);
        return;
      }
      case 'switchSeat': {
        if (!me || me.room.started) return;
        if (!CHARACTERS.includes(msg.character)) return;
        me.seat = me.room.switchSeat(me.seat, msg.character);
        peer.send({ type: 'welcome', code: me.room.code, seat: me.seat, token: me.room.seats[me.seat]!.token! });
        me.room.broadcastRoom();
        return;
      }
      case 'configure': {
        if (!me || me.room.started) return;
        if (me.seat !== me.room.hostSeat) return peer.send({ type: 'error', message: 'Only the host can change the case.' });
        me.room.configure(msg.config ?? {});
        me.room.broadcastRoom();
        return;
      }
      case 'start': {
        if (!me) return;
        if (me.seat !== me.room.hostSeat) return peer.send({ type: 'error', message: 'Only the host can start the case.' });
        if (me.room.started) return;
        me.room.start();
        me.room.broadcastRoom();
        return;
      }
      case 'action': {
        if (!me) return peer.send({ type: 'error', message: 'You are not in a room.' });
        if (!msg.action || typeof msg.action !== 'object') return;
        me.room.act(me.seat, msg.action, peer);
        return;
      }
      case 'leave':
        this.disconnect(peer);
        return;
      default:
        peer.send({ type: 'error', message: 'Unknown message.' });
    }
  }

  /** The connection closed or the person left. */
  disconnect(peer: Peer) {
    const me = this.members.get(peer);
    if (!me) return;
    this.members.delete(peer);
    me.room.disconnect(me.seat);
    if (!me.room.started && !me.room.seats.some((s) => s.kind === 'human')) this.remove(me.room);
  }

  private welcome(peer: Peer, room: Room, seat: number) {
    this.members.set(peer, { room, seat });
    peer.send({ type: 'welcome', code: room.code, seat, token: room.seats[seat]!.token! });
    room.broadcastRoom();
  }

  private newCode(): string {
    for (;;) {
      const bytes = randomBytes(4);
      const code = Array.from(bytes, (b) => CODE_CHARS[b % CODE_CHARS.length]).join('');
      if (!this.rooms.has(code)) return code;
    }
  }

  private remove(room: Room) {
    room.dispose();
    this.rooms.delete(room.code);
  }

  /** Removes rooms nobody has been connected to for a while. */
  sweep(now = Date.now()) {
    for (const room of this.rooms.values()) {
      if (!room.hasConnectedPeople() && now - room.emptySince > this.timings.idleTimeout) this.remove(room);
    }
  }

  close() {
    if (this.sweeper) clearInterval(this.sweeper);
    for (const room of this.rooms.values()) room.dispose();
    this.rooms.clear();
  }
}

function cleanName(raw: unknown): string {
  return String(raw ?? '')
    .replace(/[\u0000-\u001f<>]/g, '')
    .trim()
    .slice(0, 20);
}
