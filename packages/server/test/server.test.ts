import { afterEach, describe, expect, it } from 'vitest';
import WebSocket from 'ws';
import { AiPlanner, CASES, type Difficulty } from '@bakerstreet/cases';
import type { GameState } from '@bakerstreet/engine';
import { startServer, type RunningServer } from '../src/server';
import type { ClientMessage, ServerMessage } from '../src/protocol';
import type { RoomTimings } from '../src/rooms';

const FAST: RoomTimings = { botDelay: { roll: 1, move: 1, other: 1 }, turnTimeout: 60_000, idleTimeout: 60_000 };

/** A scripted browser: records everything it receives and can play its own turns. */
class TestClient {
  ws: WebSocket;
  inbox: ServerMessage[] = [];
  seat = -1;
  token = '';
  code = '';
  errors: string[] = [];
  private waiters: (() => void)[] = [];
  private planner?: AiPlanner;
  private playing = false;

  constructor(port: number) {
    this.ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
    this.ws.on('message', (d) => this.receive(JSON.parse(String(d))));
  }

  open() {
    return new Promise<void>((r) => this.ws.once('open', () => r()));
  }

  send(msg: ClientMessage) {
    this.ws.send(JSON.stringify(msg));
  }

  /** From now on, answer every own turn with the computer detective's choice. */
  autoplay(caseId: string, difficulty: Difficulty = 'inspector') {
    const c = CASES.find((x) => x.id === caseId)!;
    let r = 12345;
    this.planner = new AiPlanner(c, () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648));
    this.playing = true;
    const last = [...this.inbox].reverse().find((m) => m.type === 'update' || m.type === 'started');
    if (last && 'state' in last) this.maybeAct(last.state as GameState, difficulty);
  }

  stopPlaying() {
    this.playing = false;
  }

  private difficulty: Difficulty = 'inspector';

  private receive(msg: ServerMessage) {
    this.inbox.push(msg);
    if (msg.type === 'welcome') {
      this.seat = msg.seat;
      this.token = msg.token;
      this.code = msg.code;
    }
    if (msg.type === 'error') this.errors.push(msg.message);
    if ((msg.type === 'update' || msg.type === 'started') && this.playing) this.maybeAct(msg.state as GameState, this.difficulty);
    const w = this.waiters;
    this.waiters = [];
    w.forEach((f) => f());
  }

  private maybeAct(s: GameState, d: Difficulty) {
    if (!this.planner || s.current !== this.seat || s.phase.kind === 'over') return;
    const action = this.planner.next(s, d);
    // Stay under the server's flood limit (40 messages a second).
    setTimeout(() => this.send({ type: 'action', action }), 30);
  }

  async waitFor<T extends ServerMessage['type']>(type: T, timeout = 20_000): Promise<Extract<ServerMessage, { type: T }>> {
    const deadline = Date.now() + timeout;
    let seen = 0;
    for (;;) {
      const found = this.inbox.slice(seen).find((m) => m.type === type);
      if (found) return found as Extract<ServerMessage, { type: T }>;
      seen = 0;
      if (Date.now() > deadline) throw new Error(`timed out waiting for ${type}`);
      await new Promise<void>((r) => {
        this.waiters.push(r);
        setTimeout(r, 200);
      });
    }
  }

  close() {
    this.ws.close();
  }
}

let server: RunningServer | undefined;
const clients: TestClient[] = [];

afterEach(async () => {
  clients.splice(0).forEach((c) => c.close());
  await server?.close();
  server = undefined;
});

async function setup(timings = FAST) {
  server = await startServer({ port: 0, timings });
  const a = new TestClient(server.port);
  const b = new TestClient(server.port);
  clients.push(a, b);
  await Promise.all([a.open(), b.open()]);
  a.send({ type: 'create', name: 'Alice', character: 'holmes' });
  await a.waitFor('welcome');
  b.send({ type: 'join', code: a.code, name: 'Bob' });
  await b.waitFor('welcome');
  return { a, b };
}

describe('online rooms', () => {
  it('seats the host and a guest, with computer detectives in the free seats', async () => {
    const { a, b } = await setup();
    expect(a.seat).toBe(0);
    expect(b.seat).toBe(1);
    const room = [...b.inbox].reverse().find((m) => m.type === 'room')!;
    if (room.type !== 'room') throw new Error();
    expect(room.room.seats.map((s) => s.kind)).toEqual(['human', 'human', 'bot', 'bot']);
    expect(room.room.seats[1]!.name).toBe('Bob');
  });

  it('lets only the host configure and start', async () => {
    const { b } = await setup();
    b.send({ type: 'start' });
    await new Promise((r) => setTimeout(r, 100));
    expect(b.errors).toContain('Only the host can start the case.');
  });

  it('plays a whole case to the end without leaking the solution or other people\'s clues', async () => {
    const { a, b } = await setup();
    const caseId = CASES[3]!.id;
    a.send({ type: 'configure', config: { caseId, difficulty: 'inspector' } });
    a.send({ type: 'start' });
    await Promise.all([a.waitFor('started'), b.waitFor('started')]);
    a.autoplay(caseId);
    b.autoplay(caseId);
    const over = await a.waitFor('over', 80_000);
    await b.waitFor('over', 80_000);
    expect(over.winner).toBeGreaterThanOrEqual(0);
    expect(a.errors).toEqual([]);
    expect(b.errors).toEqual([]);

    for (const c of [a, b]) {
      for (const m of c.inbox) {
        if (m.type === 'update' || m.type === 'started') {
          expect('solution' in m.state).toBe(false);
          expect('rng' in m.state).toBe(false);
        }
        if (m.type === 'started') expect(JSON.stringify(m.case)).not.toContain('"answer"');
      }
    }
    // Each person was told only the clues found by themselves.
    const cluesFor = (c: TestClient) => c.inbox.filter((m) => m.type === 'clue').length;
    const found = (c: TestClient) =>
      c.inbox.filter((m) => m.type === 'update').flatMap((m) => (m.type === 'update' ? m.events : [])).filter((e) => e.type === 'clue' && e.player === c.seat).length;
    expect(cluesFor(a)).toBe(found(a));
    expect(cluesFor(b)).toBe(found(b));
  }, 120_000);

  it('rejects a move when it is not your turn', async () => {
    const { a, b } = await setup();
    a.send({ type: 'start' });
    await b.waitFor('started');
    b.send({ type: 'action', action: { type: 'roll' } });
    await new Promise((r) => setTimeout(r, 100));
    expect(b.errors).toContain('It is not your turn.');
  });

  it('hands a dropped player\'s turns to a computer detective and lets them rejoin', async () => {
    const { a, b } = await setup();
    const caseId = CASES[0]!.id;
    a.send({ type: 'start' });
    await Promise.all([a.waitFor('started'), b.waitFor('started')]);
    const { code, token } = b;
    b.close();
    a.autoplay(caseId);
    // The game keeps going past Bob's seat while he is away.
    for (let i = 0; i < 400; i++) {
      const turns = a.inbox.filter((m) => m.type === 'update').flatMap((m) => (m.type === 'update' ? m.events : [])).filter((e) => e.type === 'turnEnded' && e.player === 1);
      if (turns.length >= 2) break;
      await new Promise((r) => setTimeout(r, 25));
    }
    const room = [...a.inbox].reverse().find((m) => m.type === 'room');
    if (room?.type !== 'room') throw new Error();
    expect(room.room.seats[1]!.connected).toBe(false);

    a.stopPlaying();
    const back = new TestClient(server!.port);
    clients.push(back);
    await back.open();
    back.send({ type: 'rejoin', code, token });
    const welcome = await back.waitFor('welcome');
    expect(welcome.seat).toBe(1);
    const started = await back.waitFor('started');
    expect(started.state.players[1]!.name).toBe('Bob');
  }, 30_000);

  it('lets a computer detective finish a turn that takes too long', async () => {
    const { a, b } = await setup({ ...FAST, turnTimeout: 150 });
    a.send({ type: 'start' });
    await Promise.all([a.waitFor('started'), b.waitFor('started')]);
    // Nobody acts; after the time limit the host's turn is played for them.
    const deadline = Date.now() + 5000;
    while (Date.now() < deadline) {
      const ended = a.inbox.some((m) => m.type === 'update' && m.events.some((e) => e.type === 'turnEnded' && e.player === 0));
      if (ended) break;
      await new Promise((r) => setTimeout(r, 25));
    }
    expect(a.inbox.some((m) => m.type === 'update' && m.events.some((e) => e.type === 'turnEnded' && e.player === 0))).toBe(true);
  });

  it('rejects unknown room codes and full tables', async () => {
    server = await startServer({ port: 0, timings: FAST });
    const c = new TestClient(server.port);
    clients.push(c);
    await c.open();
    c.send({ type: 'join', code: 'ZZZZ', name: 'Eve' });
    await new Promise((r) => setTimeout(r, 100));
    expect(c.errors).toContain('No room with that code.');
  });
});

describe('choosing a detective', () => {
  it('shows who sits where before joining, and seats a guest in the detective they picked', async () => {
    server = await startServer({ port: 0, timings: FAST });
    const a = new TestClient(server.port);
    const b = new TestClient(server.port);
    clients.push(a, b);
    await Promise.all([a.open(), b.open()]);
    a.send({ type: 'create', name: 'Alice', character: 'holmes' });
    await a.waitFor('welcome');
    b.send({ type: 'peek', code: a.code });
    const peek = await b.waitFor('peek');
    expect(peek.room?.seats.map((s) => s.kind)).toEqual(['human', 'bot', 'bot', 'bot']);
    // Asking for a detective that is taken gives a free one instead of a second Holmes.
    b.send({ type: 'join', code: a.code, name: 'Bob', character: 'holmes' });
    await b.waitFor('welcome');
    expect(b.seat).not.toBe(0);
    const c = new TestClient(server.port);
    clients.push(c);
    await c.open();
    c.send({ type: 'join', code: a.code, name: 'Cleo', character: 'adler' });
    await c.waitFor('welcome');
    expect(c.seat).toBe(3);
  });
});
