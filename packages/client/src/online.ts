/**
 * Online play: the connection to the game server and the lobby screens
 * (create a room, join with a code, wait for the host to start).
 * The game itself is drawn by main.ts; this module only talks to the server.
 */
import type { CharacterId } from '@bakerstreet/engine';
import { DIFFICULTIES } from '@bakerstreet/cases';
import type { ClientMessage, RoomView, ServerMessage } from '@bakerstreet/server/src/protocol';

const CHARACTERS: CharacterId[] = ['holmes', 'watson', 'lestrade', 'adler'];
const NAME_KEY = 'bs221.name';
const SESSION_KEY = 'bs221.online';

/** Where the game server lives. Pages served by the server itself (or the dev server) use their own host. */
export function serverUrl(): string {
  const { protocol, host, hostname } = location;
  const own = hostname === 'localhost' || hostname === '127.0.0.1' || hostname.startsWith('bs221.');
  if (own) return `${protocol === 'https:' ? 'wss' : 'ws'}://${host}/ws`;
  return 'wss://bs221.devrimdev.no/ws';
}

type Listener = (msg: ServerMessage) => void;

/** One WebSocket to the server, which reconnects and reclaims its seat if the line drops mid-game. */
export class OnlineClient {
  seat = -1;
  code = '';
  token = '';
  room: RoomView | null = null;
  inGame = false;
  private ws: WebSocket | null = null;
  private listeners = new Set<Listener>();
  private closedByUs = false;
  private retryTimer = 0;
  onConnectionChange: (connected: boolean) => void = () => {};

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(serverUrl());
      this.ws = ws;
      ws.onopen = () => {
        this.onConnectionChange(true);
        resolve();
      };
      ws.onerror = () => reject(new Error('Could not reach the game server.'));
      ws.onmessage = (ev) => {
        let msg: ServerMessage;
        try {
          msg = JSON.parse(String(ev.data));
        } catch {
          return;
        }
        this.receive(msg);
      };
      ws.onclose = () => {
        if (this.ws !== ws) return;
        this.ws = null;
        if (this.closedByUs) return;
        this.onConnectionChange(false);
        if (this.inGame && this.token) this.scheduleRejoin();
      };
    });
  }

  private scheduleRejoin(attempt = 0) {
    window.clearTimeout(this.retryTimer);
    if (attempt > 40) return;
    this.retryTimer = window.setTimeout(async () => {
      try {
        await this.connect();
        this.send({ type: 'rejoin', code: this.code, token: this.token });
      } catch {
        this.scheduleRejoin(attempt + 1);
      }
    }, 2000);
  }

  private receive(msg: ServerMessage) {
    if (msg.type === 'welcome') {
      this.seat = msg.seat;
      this.code = msg.code;
      this.token = msg.token;
      try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ code: msg.code, token: msg.token })); } catch { /* ignore */ }
    }
    if (msg.type === 'room') this.room = msg.room;
    if (msg.type === 'started') this.inGame = true;
    for (const l of [...this.listeners]) l(msg);
  }

  on(l: Listener): () => void {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  }

  send(msg: ClientMessage) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(msg));
  }

  /** Closes the connection. With `keepSession`, the seat can be reclaimed later from the title screen. */
  close(keepSession = false) {
    this.closedByUs = true;
    window.clearTimeout(this.retryTimer);
    this.send({ type: 'leave' });
    this.ws?.close();
    if (!keepSession) {
      try { sessionStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
    }
  }
}

/** The seat of an online game this browser tab was in, if any (survives a page reload). */
export function savedSession(): { code: string; token: string } | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function forgetSession() {
  try { sessionStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
}

/** Reconnects to a running online game after a page reload. */
export async function rejoinSaved(): Promise<{ client: OnlineClient; first: Extract<ServerMessage, { type: 'started' }> }> {
  const saved = savedSession();
  if (!saved) throw new Error('No online game to return to.');
  const client = new OnlineClient();
  await client.connect();
  return new Promise((resolve, reject) => {
    const off = client.on((m) => {
      if (m.type === 'started') {
        off();
        resolve({ client, first: m });
      } else if (m.type === 'error') {
        off();
        forgetSession();
        client.close();
        reject(new Error(m.message));
      }
    });
    client.send({ type: 'rejoin', code: saved.code, token: saved.token });
  });
}

// ------------------------------------------------------------------ lobby screens

export interface LobbyHooks {
  background: string;
  names: Record<CharacterId, string>;
  portraitUrl(c: CharacterId): string;
  caseTitle(id: string): string;
  /** Opens the casebook and resolves with the chosen case id. */
  chooseCase(): Promise<string | null>;
  /** Called once when the host starts the case; the game screen takes over from here. */
  onStart(client: OnlineClient, first: Extract<ServerMessage, { type: 'started' }>): void;
  back(): void;
  click(): void;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

function screen(hooks: LobbyHooks): { o: HTMLDivElement; box: HTMLDivElement } {
  const o = el('div', 'overlay setup online');
  o.style.backgroundImage = `url(${hooks.background})`;
  const box = el('div', 'setup-box');
  o.appendChild(box);
  document.getElementById('ui')!.appendChild(o);
  return { o, box };
}

/** First screen: your name and detective, then create a room or join one. */
export function showOnlineMenu(hooks: LobbyHooks) {
  const { o, box } = screen(hooks);
  box.appendChild(el('h1', '', 'Play online'));
  box.appendChild(el('p', '', 'Play with friends over the internet. Free seats are taken by computer detectives.'));

  const nameRow = el('div', 'online-row');
  nameRow.appendChild(el('span', 'label', 'Your name:'));
  const name = el('input', 'online-input');
  name.maxLength = 20;
  try { name.value = localStorage.getItem(NAME_KEY) ?? ''; } catch { /* ignore */ }
  name.placeholder = 'e.g. Devrim';
  nameRow.appendChild(name);

  let character: CharacterId = 'holmes';
  /** The room behind the typed code, once looked up: taken detectives cannot be picked. */
  let preview: RoomView | null = null;
  const grid = el('div', 'chars');
  const cards: { c: CharacterId; card: HTMLButtonElement; tag: HTMLSpanElement }[] = [];
  const takenBy = (c: CharacterId) => preview?.seats.find((s) => s.character === c && s.kind === 'human')?.name;
  const renderCards = () => {
    if (takenBy(character)) {
      const free = CHARACTERS.find((c) => !takenBy(c));
      if (free) character = free;
    }
    for (const { c, card, tag } of cards) {
      const owner = takenBy(c);
      card.disabled = !!owner;
      card.className = owner ? 'char taken' : c === character ? 'char on seat-human' : 'char';
      tag.textContent = owner ? `Taken by ${owner}` : '';
    }
  };
  for (const c of CHARACTERS) {
    const card = el('button', 'char');
    const img = el('img', '');
    img.src = hooks.portraitUrl(c);
    const tag = el('span', 'seat', '');
    card.append(img, el('span', '', hooks.names[c]), tag);
    card.onclick = () => {
      if (takenBy(c)) return;
      character = c;
      renderCards();
    };
    cards.push({ c, card, tag });
    grid.appendChild(card);
  }
  renderCards();

  const status = el('p', 'online-status', '');
  const create = el('button', 'start', 'Create a room');
  const codeRow = el('div', 'online-row');
  codeRow.appendChild(el('span', 'label', 'Room code:'));
  const code = el('input', 'online-input code');
  code.maxLength = 4;
  code.placeholder = 'ABCD';
  const join = el('button', 'start ghost', 'Join');
  codeRow.append(code, join);
  const back = el('button', 'start ghost', 'Back');

  // One connection for the whole screen: used to look up a room and then to create or join.
  let client: OnlineClient | null = null;
  let stopListening = () => {};
  const connection = async (): Promise<OnlineClient> => {
    if (client) return client;
    const c = new OnlineClient();
    await c.connect();
    client = c;
    stopListening = c.on((m) => {
      if (m.type === 'peek' && m.code === code.value) {
        preview = m.room;
        status.textContent = !m.room ? 'No room with that code.' : m.room.started ? 'That case has already started.' : '';
        renderCards();
      }
      if (m.type === 'error') {
        status.textContent = m.message;
        create.disabled = join.disabled = false;
      }
      if (m.type === 'welcome') {
        stopListening();
        o.remove();
        showLobby(c, hooks);
      }
    });
    return c;
  };

  code.oninput = () => {
    code.value = code.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    preview = null;
    status.textContent = '';
    renderCards();
    if (code.value.length === 4) {
      connection()
        .then((c) => c.send({ type: 'peek', code: code.value }))
        .catch(() => (status.textContent = 'Could not reach the game server. Please try again later.'));
    }
  };

  const go = async (msg: (n: string) => ClientMessage) => {
    hooks.click();
    const n = name.value.trim();
    if (!n) {
      status.textContent = 'Please enter your name first.';
      name.focus();
      return;
    }
    try { localStorage.setItem(NAME_KEY, n); } catch { /* ignore */ }
    status.textContent = 'Connecting\u2026';
    create.disabled = join.disabled = true;
    try {
      (await connection()).send(msg(n));
    } catch {
      status.textContent = 'Could not reach the game server. Please try again later.';
      create.disabled = join.disabled = false;
    }
  };
  create.onclick = () => {
    preview = null;
    renderCards();
    void go((n) => ({ type: 'create', name: n, character }));
  };
  join.onclick = () => {
    if (code.value.length !== 4) {
      status.textContent = 'A room code has four letters.';
      code.focus();
      return;
    }
    void go((n) => ({ type: 'join', code: code.value, name: n, character }));
  };
  code.onkeydown = (ev) => { if (ev.key === 'Enter') join.click(); };
  back.onclick = () => {
    hooks.click();
    stopListening();
    client?.close();
    o.remove();
    hooks.back();
  };

  box.append(nameRow, grid, create, codeRow, status, back);
  setTimeout(() => (name.value ? code : name).focus(), 0);
}

/** The table: who sits where, the host's settings, and the start button. */
function showLobby(client: OnlineClient, hooks: LobbyHooks) {
  const { o, box } = screen(hooks);
  const status = el('p', 'online-status', '');
  let stop = () => {};

  const render = () => {
    const room = client.room;
    box.replaceChildren();
    if (!room) {
      box.appendChild(el('p', '', 'Waiting for the server\u2026'));
      return;
    }
    const host = client.seat === room.hostSeat;
    box.appendChild(el('h1', '', 'The table'));
    const codeLine = el('p', 'room-code');
    codeLine.append('Room code ', el('b', '', room.code));
    box.appendChild(codeLine);
    box.appendChild(el('p', 'hint', 'Share this code with your friends so they can join.'));

    const grid = el('div', 'chars');
    room.seats.forEach((s, i) => {
      const mine = i === client.seat;
      const card = el('button', `char ${s.kind === 'human' ? 'on seat-human' : 'seat-ai'}`);
      const img = el('img', '');
      img.src = hooks.portraitUrl(s.character);
      const who = s.kind === 'human' ? `${s.name}${mine ? ' (you)' : ''}${i === room.hostSeat ? ' \u2022 host' : ''}` : 'Computer';
      card.append(img, el('span', '', hooks.names[s.character]), el('span', 'seat', who));
      if (s.kind === 'bot') {
        card.title = 'Take this seat';
        card.onclick = () => {
          hooks.click();
          client.send({ type: 'switchSeat', character: s.character });
        };
      } else card.disabled = !mine;
      grid.appendChild(card);
    });
    box.appendChild(grid);

    const caseRow = el('div', 'difficulty');
    caseRow.appendChild(el('span', 'label', 'Case:'));
    caseRow.appendChild(el('span', 'case-name', hooks.caseTitle(room.config.caseId)));
    if (host) {
      const pick = el('button', 'diff', 'Choose\u2026');
      pick.onclick = () => {
        hooks.click();
        void hooks.chooseCase().then((id) => { if (id) client.send({ type: 'configure', config: { caseId: id } }); });
      };
      caseRow.appendChild(pick);
    }
    box.appendChild(caseRow);

    const diffRow = el('div', 'difficulty');
    diffRow.appendChild(el('span', 'label', 'Computer detectives:'));
    for (const d of DIFFICULTIES) {
      const b = el('button', d.id === room.config.difficulty ? 'diff on' : 'diff', d.name);
      b.title = d.blurb;
      b.disabled = !host;
      b.onclick = () => client.send({ type: 'configure', config: { difficulty: d.id } });
      diffRow.appendChild(b);
    }
    box.appendChild(diffRow);

    const codedRow = el('div', 'difficulty');
    codedRow.appendChild(el('span', 'label', 'Coded clues:'));
    for (const on of [false, true]) {
      const b = el('button', on === room.config.codedClues ? 'diff on' : 'diff', on ? 'On' : 'Off');
      b.disabled = !host;
      b.onclick = () => client.send({ type: 'configure', config: { codedClues: on } });
      codedRow.appendChild(b);
    }
    box.appendChild(codedRow);

    if (host) {
      const start = el('button', 'start', 'Start the case');
      start.onclick = () => {
        hooks.click();
        client.send({ type: 'start' });
      };
      box.appendChild(start);
    } else box.appendChild(el('p', 'hint', 'Waiting for the host to start the case\u2026'));

    const leave = el('button', 'start ghost', 'Leave the table');
    leave.onclick = () => {
      hooks.click();
      stop();
      client.close();
      o.remove();
      hooks.back();
    };
    box.append(status, leave);
  };

  stop = client.on((m) => {
    if (m.type === 'room' || m.type === 'welcome') render();
    if (m.type === 'error') status.textContent = m.message;
    if (m.type === 'started') {
      stop();
      o.remove();
      hooks.onStart(client, m);
    }
  });
  client.onConnectionChange = (up) => {
    if (!up && !client.inGame) {
      stop();
      o.remove();
      hooks.back();
    }
  };
  render();
}
