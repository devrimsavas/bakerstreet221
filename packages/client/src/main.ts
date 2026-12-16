import {
  applyAction,
  createGame,
  IllegalActionError,
  isWalkable,
  legalActions,
  LOCATIONS,
  stepCell,
  type Action,
  type CharacterId,
  type ChoiceOption,
  type Dir,
  type GameEvent,
  type GameState,
  type LocationId,
} from '@bakerstreet/engine';
import { CHARACTERS, interiorUrl, loadAssets, portraitUrl, TITLE_URL, type Assets } from './assets';
import { INITIALS, project, render, WORLD_H, WORLD_W, type Figure, type View } from './render';

const NAMES: Record<CharacterId, string> = {
  holmes: 'Sherlock Holmes',
  watson: 'Dr. Watson',
  lestrade: 'Inspector Lestrade',
  adler: 'Irene Adler',
};

const canvas = document.getElementById('world') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const ui = document.getElementById('ui')!;

let assets: Assets;
let state: GameState | null = null;
let figures: Figure[] = [];
let busy = false;
/** Action chosen in an overlay while the previous action was still playing. */
let queued: Action | null = null;
let lastRoll: number | null = null;
const log: string[] = [];
const view: View = { camX: 0, camY: 0, zoom: 2, time: 0, reachable: new Set(), path: [] };

// ---------------------------------------------------------------- helpers

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const current = () => state!.players[state!.current]!;
const humanCount = () => state!.players.filter((p) => p.controller === 'human').length;

function addLog(line: string) {
  log.unshift(line);
  log.length = Math.min(log.length, 6);
}

function choiceLabel(o: ChoiceOption): string {
  if (o === 'clue') return 'Ask for a clue';
  if (o === 'badge') return 'Take a badge';
  if (o === 'key') return 'Take a key';
  return `Cab to ${LOCATIONS[o.slice(4) as LocationId].name}`;
}

/** "the Pub", but "Scotland Yard" and "221B Baker Street". */
function placeName(l: LocationId): string {
  const n = LOCATIONS[l].name;
  if (n.startsWith('The ')) return 'the' + n.slice(3);
  return ['bakerstreet', 'scotlandyard', 'park'].includes(l) ? n : `the ${n}`;
}

function clueText(location: LocationId, index: number): string {
  return `Clue ${index + 1} from ${placeName(location)}. (Case clues arrive with the case system.)`;
}

// ---------------------------------------------------------------- figures

function syncFigures() {
  figures = state!.players.map((p) => {
    const old = figures.find((f) => f.player === p.id);
    return {
      player: p.id,
      character: p.character,
      u: old?.u ?? p.pos.x,
      v: old?.v ?? p.pos.y,
      dir: old?.dir ?? 'down',
      walking: false,
      initials: INITIALS[p.character],
      active: p.id === state!.current,
    };
  });
}

function snapFigures() {
  for (const f of figures) {
    const p = state!.players[f.player]!;
    f.u = p.pos.x;
    f.v = p.pos.y;
  }
}

async function walk(player: number, to: { x: number; y: number }) {
  const f = figures.find((x) => x.player === player)!;
  const du = to.x - f.u;
  const dv = to.y - f.v;
  f.dir = Math.abs(du) > Math.abs(dv) ? (du > 0 ? 'right' : 'left') : dv > 0 ? 'down' : 'up';
  f.walking = true;
  const u0 = f.u;
  const v0 = f.v;
  const steps = 8;
  for (let i = 1; i <= steps; i++) {
    f.u = u0 + (du * i) / steps;
    f.v = v0 + (dv * i) / steps;
    await sleep(17);
  }
  f.walking = false;
}

function updateReachable() {
  view.reachable.clear();
  view.path = [];
  const s = state!;
  if (s.phase.kind !== 'move') return;
  view.path = s.phase.path;
  const left = s.phase.roll - (s.phase.path.length - 1);
  const start = current().pos;
  const seen = new Map<string, number>([[`${start.x},${start.y}`, 0]]);
  const queue = [start];
  while (queue.length) {
    const c = queue.shift()!;
    const d = seen.get(`${c.x},${c.y}`)!;
    if (d >= left) continue;
    for (const dir of ['up', 'down', 'left', 'right'] as Dir[]) {
      const n = stepCell(c, dir);
      const k = `${n.x},${n.y}`;
      if (isWalkable(n) && !seen.has(k)) {
        seen.set(k, d + 1);
        view.reachable.add(k);
        queue.push(n);
      }
    }
  }
}

// ---------------------------------------------------------------- actions

async function doAction(action: Action) {
  if (!state || busy) return;
  let result;
  try {
    result = applyAction(state, action);
  } catch (e) {
    if (e instanceof IllegalActionError) {
      flash(e.message);
      return;
    }
    throw e;
  }
  busy = true;
  const prevState = state;
  state = result.state;
  try {
    await playEvents(result.events, prevState);
  } finally {
    busy = false;
  }
  updateReachable();
  renderHud();
  if (queued) {
    const next = queued;
    queued = null;
    await doAction(next);
  }
}

let scene: { location: LocationId; lines: string[] } | null = null;

async function playEvents(events: GameEvent[], prev: GameState) {
  const name = (p: number) => NAMES[prev.players[p]!.character];
  for (const e of events) {
    switch (e.type) {
      case 'rolled':
        await animateRoll(e.value);
        addLog(`${name(e.player)} rolled ${e.value}.`);
        break;
      case 'moved':
      case 'stepUndone':
        await walk(e.player, e.to);
        break;
      case 'slipped':
        addLog(`${name(e.player)} slipped into ${placeName(e.location)}!`);
        break;
      case 'usedKey':
        sceneLine(e.location === 'tunnel' ? 'You unlock the manhole with your key.' : 'You use your key to get in.');
        break;
      case 'tunnel':
        addLog(`${name(e.player)} vanished down a manhole...`);
        break;
      case 'cab':
        sceneLine(`The cab rattles off to ${placeName(e.to)}.`);
        await showScene();
        scene = null;
        break;
      case 'entered':
        if (scene && scene.location !== e.location) await showScene();
        scene = { location: e.location, lines: scene?.location === e.location ? scene.lines : [] };
        addLog(`${name(e.player)} entered ${placeName(e.location)}.`);
        if (e.location === 'bakerstreet') sceneLine('There is no clue here. Solving cases comes with the case system.');
        break;
      case 'clue':
        sceneLine(clueText(e.location, e.index));
        break;
      case 'gotBadge':
        sceneLine('Lestrade hands you a detective badge.');
        break;
      case 'gotKey':
        sceneLine('The locksmith cuts you a new key.');
        break;
      case 'locked':
        sceneLine(`You lock ${placeName(e.location)} with your badge.`);
        break;
      case 'readyToSolve':
        sceneLine('You hold a badge and may present your solution.');
        break;
      case 'turnEnded':
        if (scene) await showScene();
        scene = null;
        snapFigures();
        syncFigures();
        renderHud();
        if (humanCount() > 1 && state!.players[e.next]!.controller === 'human') await passCard(e.next);
        break;
    }
  }
  if (scene) await showScene();
}

function sceneLine(text: string) {
  if (scene) scene.lines.push(text);
  else addLog(text);
}

// ---------------------------------------------------------------- overlays

function overlay(cls: string): HTMLDivElement {
  const o = el('div', `overlay ${cls}`);
  ui.appendChild(o);
  return o;
}

/** Shows the current location scene. Resolves when it is closed. */
function showScene(): Promise<void> {
  const sc = scene!;
  return new Promise((resolve) => {
    const o = overlay('scene');
    const box = el('div', 'scene-box');
    const img = el('img', 'scene-img');
    img.src = interiorUrl(sc.location);
    const panel = el('div', 'scene-panel');
    panel.appendChild(el('h2', '', `You are in ${placeName(sc.location)}`));
    for (const l of sc.lines) panel.appendChild(el('p', '', l));
    const buttons = el('div', 'buttons');
    const s = state!;
    const pendingHere =
      (s.phase.kind === 'choice' || s.phase.kind === 'lock') && s.phase.location === sc.location;

    const close = () => {
      o.remove();
      document.removeEventListener('keydown', onKey);
      resolve();
    };
    const onKey = (ev: KeyboardEvent) => {
      if (!pendingHere && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        close();
      }
    };

    if (pendingHere && s.phase.kind === 'choice') {
      for (const opt of s.phase.options) {
        const b = el('button', opt.startsWith('cab:') ? 'small' : '', choiceLabel(opt));
        b.onclick = () => {
          close();
          scene = { location: sc.location, lines: [] };
          queued = { type: 'choose', option: opt };
        };
        buttons.appendChild(b);
      }
    } else if (pendingHere && s.phase.kind === 'lock') {
      panel.appendChild(el('p', 'hint', 'Lock this location with your badge? Other detectives will need a key to enter.'));
      const yes = el('button', '', 'Lock it');
      yes.onclick = () => { close(); scene = { location: sc.location, lines: [] }; queued = { type: 'lock' }; };
      const no = el('button', '', 'Keep the badge');
      no.onclick = () => { close(); scene = { location: sc.location, lines: [] }; queued = { type: 'skipLock' }; };
      buttons.append(yes, no);
    } else {
      const b = el('button', '', 'Continue');
      b.onclick = close;
      buttons.appendChild(b);
      document.addEventListener('keydown', onKey);
    }
    panel.appendChild(buttons);
    box.append(img, panel);
    o.appendChild(box);
  });
}

function passCard(next: number): Promise<void> {
  return new Promise((resolve) => {
    const p = state!.players[next]!;
    const o = overlay('pass');
    const box = el('div', 'pass-box');
    const img = el('img', 'portrait');
    img.src = portraitUrl(p.character);
    box.append(img, el('h2', '', `Pass to ${p.name}`), el('p', '', 'Other players, look away from the screen.'));
    const b = el('button', '', 'Ready');
    const done = () => { o.remove(); document.removeEventListener('keydown', onKey); resolve(); };
    const onKey = (ev: KeyboardEvent) => { if (ev.key === 'Enter') done(); };
    b.onclick = done;
    document.addEventListener('keydown', onKey);
    box.appendChild(b);
    o.appendChild(box);
  });
}

let flashTimer = 0;
function flash(msg: string) {
  let f = document.getElementById('flash');
  if (!f) {
    f = el('div', '');
    f.id = 'flash';
    ui.appendChild(f);
  }
  f.textContent = msg;
  f.style.opacity = '1';
  clearTimeout(flashTimer);
  flashTimer = window.setTimeout(() => (f!.style.opacity = '0'), 1400);
}

async function animateRoll(value: number) {
  for (let i = 0; i < 8; i++) {
    lastRoll = 1 + Math.floor(Math.random() * 6);
    renderHud();
    await sleep(45);
  }
  lastRoll = value;
}

// ---------------------------------------------------------------- HUD

function renderHud() {
  document.getElementById('hud')?.remove();
  if (!state) return;
  const p = current();
  const hud = el('div', '');
  hud.id = 'hud';
  const img = el('img', 'portrait');
  img.src = portraitUrl(p.character);
  const info = el('div', 'info');
  info.append(el('div', 'name', p.name));
  const ph = state.phase;
  const steps =
    ph.kind === 'move' ? `Rolled ${ph.roll} · steps left ${ph.roll - (ph.path.length - 1)}` : ph.kind === 'roll' ? 'Roll the die' : '';
  info.append(el('div', 'line', steps));
  info.append(el('div', 'line', `Key: ${p.hasKey ? 'yes' : 'no'}   Badge: ${p.hasBadge ? 'yes' : 'no'}   Clues: ${p.cluesTaken}`));
  if (lastRoll !== null && ph.kind !== 'roll') info.append(el('div', 'die', String(lastRoll)));

  const buttons = el('div', 'buttons');
  const legal = legalActions(state).map((a) => a.type);
  const add = (label: string, a: Action) => {
    const b = el('button', '', label);
    b.onclick = () => void doAction(a);
    buttons.appendChild(b);
  };
  if (legal.includes('roll')) add('Roll (Space)', { type: 'roll' });
  if (legal.includes('endMove')) add('End move (Enter)', { type: 'endMove' });
  if (legal.includes('enterTunnel')) add('Enter tunnel (T)', { type: 'enterTunnel' });
  info.appendChild(buttons);

  const logBox = el('div', 'log');
  for (const l of log) logBox.appendChild(el('div', '', l));

  const help = el('div', 'help', 'Arrows: walk · step through a red arrow to enter');
  hud.append(img, info);
  ui.append(hud);
  document.getElementById('logbox')?.remove();
  logBox.id = 'logbox';
  logBox.appendChild(help);
  ui.append(logBox);
}

// ---------------------------------------------------------------- setup

function showSetup() {
  const o = overlay('setup');
  o.style.backgroundImage = `url(${TITLE_URL})`;
  const box = el('div', 'setup-box');
  box.appendChild(el('h1', '', '221B Baker Street'));
  box.appendChild(el('p', '', 'Choose the detectives who will play (hot seat).'));
  const chosen = new Set<CharacterId>(['holmes']);
  const grid = el('div', 'chars');
  for (const c of CHARACTERS) {
    const card = el('button', 'char');
    const img = el('img', '');
    img.src = portraitUrl(c);
    card.append(img, el('span', '', NAMES[c]));
    const sync = () => card.classList.toggle('on', chosen.has(c));
    card.onclick = () => {
      if (chosen.has(c) && chosen.size > 1) chosen.delete(c);
      else chosen.add(c);
      sync();
    };
    sync();
    grid.appendChild(card);
  }
  const start = el('button', 'start', 'Start');
  start.onclick = () => {
    o.remove();
    const players = CHARACTERS.filter((c) => chosen.has(c)).map((c) => ({
      name: NAMES[c],
      character: c,
      controller: 'human' as const,
    }));
    state = createGame({ players }, (Date.now() & 0x7fffffff) | 0);
    syncFigures();
    centerCamera(true);
    renderHud();
  };
  box.append(grid, start);
  o.appendChild(box);
}

// ---------------------------------------------------------------- input & loop

const KEY_DIR: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

document.addEventListener('keydown', (ev) => {
  if (!state || busy || document.querySelector('.overlay')) return;
  const dir = KEY_DIR[ev.key];
  if (dir) {
    ev.preventDefault();
    void doAction({ type: 'step', dir });
  } else if (ev.key === ' ') {
    ev.preventDefault();
    void doAction({ type: 'roll' });
  } else if (ev.key === 'Enter') {
    void doAction({ type: 'endMove' });
  } else if (ev.key === 't' || ev.key === 'T') {
    void doAction({ type: 'enterTunnel' });
  }
});

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  view.zoom = Math.max(1.3 * dpr, Math.min(3.2 * dpr, canvas.height / (WORLD_H + 260)));
}
window.addEventListener('resize', resize);

function centerCamera(snap = false) {
  if (!state) return;
  const f = figures.find((x) => x.player === state!.current);
  if (!f) return;
  const p = project(f.u + 0.5, f.v + 0.5);
  const vw = canvas.width / view.zoom;
  const vh = canvas.height / view.zoom;
  const tx = Math.max(-60, Math.min(WORLD_W - vw + 60, p.x - vw / 2));
  const ty = Math.max(-120, Math.min(WORLD_H - vh + 150, p.y - vh / 2));
  view.camX = snap ? tx : view.camX + (tx - view.camX) * 0.12;
  view.camY = snap ? ty : view.camY + (ty - view.camY) * 0.12;
}

function frame(t: number) {
  view.time = t;
  if (state) {
    centerCamera();
    render(ctx, assets, state, figures, view);
  }
  requestAnimationFrame(frame);
}

async function boot() {
  resize();
  assets = await loadAssets();
  showSetup();
  requestAnimationFrame(frame);
}

// Debug hook for automated checks in the browser.
(window as unknown as Record<string, unknown>).__bs = {
  state: () => state,
  setState(s: GameState) {
    state = s;
    syncFigures();
    snapFigures();
    updateReachable();
    renderHud();
  },
  doAction,
};

void boot();
