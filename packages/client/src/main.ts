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
import '@fontsource/im-fell-english/400.css';
import '@fontsource/im-fell-english/400-italic.css';
import '@fontsource/im-fell-english-sc/400.css';
import { CASES, rating, solutionOf, validateCase, type Case, type ClueLocation } from '@bakerstreet/cases';
import { rollDieAnimation, dieFace } from './dice';
import { drawStreetMap } from './streetmap';
import { INITIALS, project, Renderer, WORLD_H, WORLD_W, type Figure, type View } from './render';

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
let activeCase: Case | null = null;
let caseMin = 0;
/** Clues each player has received, in order. Private to that player. */
let notebooks: { location: LocationId; text: string }[][] = [];
let renderer: Renderer;
let overview = false;
let state: GameState | null = null;
let figures: Figure[] = [];
let busy = false;
/** Action chosen in an overlay while the previous action was still playing. */
let queued: Action | null = null;
let lastRoll: number | null = null;
const log: string[] = [];
const view: View = { camX: 0, camY: 0, zoom: 1, time: 0, reachable: new Set(), path: [] };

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
  if (o === 'solve') return 'Present your solution';
  if (o === 'leave') return 'Not yet';
  return `Cab to ${LOCATIONS[o.slice(4) as LocationId].name}`;
}

/** "the Pub", but "Scotland Yard" and "221B Baker Street". */
function placeName(l: LocationId): string {
  const n = LOCATIONS[l].name;
  if (n.startsWith('The ')) return 'the' + n.slice(3);
  return ['bakerstreet', 'scotlandyard', 'park'].includes(l) ? n : `the ${n}`;
}

function clueText(location: LocationId, index: number): string {
  const list = activeCase?.clues[location as ClueLocation] ?? [];
  return list[index]?.text ?? 'You learn nothing new here.';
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
  if (state.phase.kind === 'solve') {
    const answers = await showSolveForm();
    queued = { type: 'solve', answers };
  }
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
        if (e.location === 'bakerstreet' && !prev.players[e.player]!.hasBadge)
          sceneLine('Mrs Hudson has tea ready, but you cannot present a solution without a Scotland Yard badge.');
        break;
      case 'clue': {
        const text = clueText(e.location, e.index);
        notebooks[e.player]!.push({ location: e.location, text });
        sceneLine(text);
        break;
      }
      case 'solved':
        if (scene) await showScene();
        scene = null;
        await showVerdict(e.player);
        break;
      case 'solveFailed':
        scene = null;
        flash('Wrong! Lestrade takes back the badge.');
        addLog(`${name(e.player)} presented a wrong solution and lost the badge.`);
        await sleep(1200);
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
        sceneLine('You hold a Scotland Yard badge. Will you present your solution? A wrong answer costs the badge.');
        break;
      case 'turnEnded':
        if (scene) await showScene();
        scene = null;
        snapFigures();
        syncFigures();
        renderHud();
        if (humanCount() > 1 && state!.players[e.next]!.controller === 'human') await passCard(e.next);
        else await turnBanner(e.next);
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
    const frameEl = el('div', 'scene-frame');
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
          // Solving leaves the room for the solution screen; other choices continue the scene.
          scene = opt === 'solve' || opt === 'leave' ? null : { location: sc.location, lines: [] };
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
    frameEl.appendChild(img);
    box.append(frameEl, panel);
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

/** Large portrait card announcing whose move it is. */
async function turnBanner(player: number) {
  const p = state!.players[player]!;
  const b = el('div', 'turn-banner');
  const img = el('img', 'portrait');
  img.src = portraitUrl(p.character);
  b.append(img, el('div', 'tb-name', p.name), el('div', 'tb-sub', 'it is your move'));
  ui.appendChild(b);
  await sleep(1300);
  b.classList.add('leave');
  await sleep(300);
  b.remove();
}

// ---------------------------------------------------------------- CRT effect

let crtOn = false;
try { crtOn = localStorage.getItem('bs221.crt') === '1'; } catch { /* storage unavailable */ }
function applyCrt() {
  document.body.classList.toggle('crt', crtOn);
  try { localStorage.setItem('bs221.crt', crtOn ? '1' : '0'); } catch { /* ignore */ }
}
function toggleCrt() {
  crtOn = !crtOn;
  applyCrt();
  renderHud();
}
const crtLayer = document.createElement('div');
crtLayer.id = 'crt';
document.body.appendChild(crtLayer);
applyCrt();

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
  await rollDieAnimation(ui, value);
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

  const who = el('div', 'who');
  who.append(el('div', 'name', p.name));
  const ph = state.phase;
  const status =
    ph.kind === 'move'
      ? `Moves left: ${ph.roll - (ph.path.length - 1)}`
      : ph.kind === 'roll'
        ? 'Roll the die'
        : '';
  who.append(el('div', 'status', status));

  const die = lastRoll !== null && ph.kind !== 'roll' ? dieFace(lastRoll, 'die-face hud') : el('div', 'die-face hud blank');

  const items = el('div', 'items');
  const item = (label: string, on: boolean) => {
    const d = el('div', `item ${on ? 'on' : 'off'}`, label);
    d.title = on ? `${label}: carried` : `${label}: none`;
    return d;
  };
  items.append(item('Key', p.hasKey), item('Badge', p.hasBadge), el('div', 'clues', `Clues ${p.cluesTaken}`));

  const buttons = el('div', 'buttons');
  const legal = legalActions(state).map((a) => a.type);
  const add = (label: string, a: Action) => {
    const b = el('button', '', label);
    b.onclick = () => void doAction(a);
    buttons.appendChild(b);
  };
  if (legal.includes('roll')) add('Roll  [Space]', { type: 'roll' });
  if (legal.includes('endMove')) add('End move  [Enter]', { type: 'endMove' });
  if (legal.includes('enterTunnel')) add('Enter tunnel  [T]', { type: 'enterTunnel' });
  const crt = el('button', 'ghost', crtOn ? 'CRT on  [C]' : 'CRT off  [C]');
  crt.onclick = toggleCrt;
  const map = el('button', 'ghost', overview ? 'Close map  [M]' : 'Map  [M]');
  map.onclick = toggleOverview;
  const nb = el('button', 'ghost', 'Notebook  [N]');
  nb.onclick = toggleNotebook;
  buttons.appendChild(nb);
  buttons.appendChild(map);
  buttons.appendChild(crt);

  const logBox = el('div', 'log');
  for (const l of log.slice(0, 3)) logBox.appendChild(el('div', '', l));

  hud.append(img, who, die, items, logBox, buttons);
  ui.append(hud);
}

// ---------------------------------------------------------------- cases

const BOOK_NAMES: Record<number, string> = { 1: 'Casebook One', 2: 'Casebook Two' };

function chooseCase(): Promise<Case> {
  return new Promise((resolve) => {
    const o = overlay('paper-screen');
    const box = el('div', 'paper wide');
    const books = [...new Set(CASES.map((c) => c.book))];
    let book = books[0]!;
    const tabs = el('div', 'book-tabs');
    const list = el('ol', 'case-list');
    const pick = (c: Case) => {
      o.remove();
      document.removeEventListener('keydown', onKey);
      resolve(c);
    };
    const inBook = () => CASES.filter((c) => c.book === book);
    const render = () => {
      tabs.replaceChildren();
      for (const b of books) {
        const t = el('button', b === book ? 'tab on' : 'tab', BOOK_NAMES[b] ?? `Casebook ${b}`);
        t.onclick = () => { book = b; render(); };
        tabs.appendChild(t);
      }
      list.replaceChildren();
      for (const c of inBook()) {
        const li = el('li');
        const b = el('button', 'case-item');
        b.append(el('span', 'num', String(c.number)), el('span', 'title', c.title));
        b.onclick = () => pick(c);
        li.appendChild(b);
        list.appendChild(li);
      }
    };
    // Number keys pick a case in the open casebook; two digits reach 10 and up. Tab switches casebook.
    let typed = '';
    let timer: ReturnType<typeof setTimeout> | undefined;
    const commit = () => {
      const c = inBook().find((x) => x.number === Number(typed));
      typed = '';
      if (c) pick(c);
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Tab') {
        ev.preventDefault();
        book = books[(books.indexOf(book) + 1) % books.length]!;
        render();
        return;
      }
      if (!/^[0-9]$/.test(ev.key)) return;
      clearTimeout(timer);
      typed += ev.key;
      const longer = inBook().some((x) => String(x.number).length > typed.length && String(x.number).startsWith(typed));
      if (longer) timer = setTimeout(commit, 700);
      else commit();
    };
    document.addEventListener('keydown', onKey);
    render();
    box.append(el('h1', '', 'Case Selection'), tabs, list, el('p', 'hint', 'Click a case or type its number. Tab switches casebook.'));
    o.appendChild(box);
  });
}

function showIntro(c: Case): Promise<void> {
  return new Promise((resolve) => {
    const o = overlay('paper-screen');
    const box = el('div', 'paper');
    box.append(el('p', 'sub', `${BOOK_NAMES[c.book] ?? ''}, case ${c.number}`), el('h1', '', `The Adventure of ${c.title.replace(/^The /, 'the ')}`));
    for (const para of c.intro) box.appendChild(el('p', 'story', para));
    if (c.cipher) box.appendChild(el('p', 'cipher', c.cipher));
    box.appendChild(el('p', 'afoot', 'The game is afoot!'));
    const b = el('button', 'start', 'Begin');
    const done = () => { o.remove(); document.removeEventListener('keydown', onKey); resolve(); };
    const onKey = (ev: KeyboardEvent) => { if (ev.key === 'Enter') done(); };
    b.onclick = done;
    document.addEventListener('keydown', onKey);
    box.appendChild(b);
    o.appendChild(box);
  });
}

function showSolveForm(): Promise<Record<string, string>> {
  const c = activeCase!;
  return new Promise((resolve) => {
    const o = overlay('paper-screen');
    const box = el('div', 'paper wide solve');
    box.append(el('p', 'sub', `${current().name} presents a solution`), el('h1', '', 'Your Solution'));
    const answers: Record<string, string> = {};
    const submit = el('button', 'start', 'Present to Scotland Yard');
    submit.disabled = true;
    for (const q of c.questions) {
      box.appendChild(el('h3', 'question', q.prompt));
      const row = el('div', 'answers');
      for (const op of q.options) {
        const b = el('button', 'answer', op.label);
        b.onclick = () => {
          answers[q.id] = op.id;
          row.querySelectorAll('.answer').forEach((x) => x.classList.remove('on'));
          b.classList.add('on');
          submit.disabled = c.questions.some((qq) => !answers[qq.id]);
        };
        row.appendChild(b);
      }
      box.appendChild(row);
    }
    submit.onclick = () => { o.remove(); resolve(answers); };
    box.appendChild(submit);
    o.appendChild(box);
  });
}

function showVerdict(player: number): Promise<void> {
  const c = activeCase!;
  const p = state!.players[player]!;
  return new Promise(() => {
    const o = overlay('paper-screen');
    const box = el('div', 'paper');
    const img = el('img', 'portrait verdict');
    img.src = portraitUrl(p.character);
    box.append(img, el('p', 'sub', 'Case closed'), el('h1', '', `${p.name} solves the case!`));
    for (const para of c.explanation) box.appendChild(el('p', 'story', para));
    const rank = rating(p.cluesTaken, caseMin);
    box.appendChild(el('p', 'rating', `Clues used: ${p.cluesTaken} (the fewest possible is ${caseMin}). Rank: ${rank}.`));
    const again = el('button', 'start', 'New game');
    again.onclick = () => location.reload();
    box.appendChild(again);
    o.appendChild(box);
  });
}

function toggleNotebook() {
  const open = document.querySelector('.overlay.notebook');
  if (open) { open.remove(); return; }
  if (!state || !activeCase || document.querySelector('.overlay')) return;
  const o = overlay('paper-screen notebook');
  const box = el('div', 'paper');
  box.append(el('p', 'sub', `${current().name}\u2019s notebook`), el('h1', '', activeCase.title));
  for (const para of activeCase.intro) box.appendChild(el('p', 'story small', para));
  if (activeCase.cipher) box.appendChild(el('p', 'cipher', activeCase.cipher));
  box.appendChild(el('h3', 'question', 'Clues'));
  const mine = notebooks[state.current] ?? [];
  if (!mine.length) box.appendChild(el('p', 'hint', 'No clues yet.'));
  for (const n of mine) {
    const p = el('p', 'note');
    p.append(el('b', '', `${LOCATIONS[n.location].name}: `), document.createTextNode(n.text));
    box.appendChild(p);
  }
  box.appendChild(el('h3', 'question', 'Questions'));
  for (const q of activeCase.questions) box.appendChild(el('p', 'note', `${q.prompt}  ${q.options.map((x) => x.label).join(' \u00b7 ')}`));
  const close = el('button', 'start', 'Close  [N]');
  close.onclick = toggleNotebook;
  box.appendChild(close);
  o.appendChild(box);
  o.onclick = (ev) => { if (ev.target === o) toggleNotebook(); };
}

let mapTimer = 0;
function toggleOverview() {
  const open = document.querySelector('.overlay.streetmap');
  if (open) {
    open.remove();
    clearInterval(mapTimer);
    overview = false;
    renderHud();
    return;
  }
  if (!state || document.querySelector('.overlay')) return;
  overview = true;
  const o = overlay('streetmap');
  const box = el('div', 'map-box');
  box.appendChild(el('h2', '', 'Map of London'));
  const cv = el('canvas', 'map-canvas');
  box.appendChild(cv);
  const legend = el('div', 'legend');
  for (const p of state.players) legend.appendChild(el('span', '', `${INITIALS[p.character]} = ${NAMES[p.character]}`));
  box.appendChild(legend);
  box.appendChild(el('p', 'hint', `You are the flashing square, ${current().name}.`));
  const close = el('button', '', 'Close  [M]');
  close.onclick = toggleOverview;
  box.appendChild(close);
  o.appendChild(box);
  o.onclick = (ev) => { if (ev.target === o) toggleOverview(); };
  const paint = () => drawStreetMap(cv, state!, performance.now());
  requestAnimationFrame(paint);
  mapTimer = window.setInterval(paint, 200);
  renderHud();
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
    void chooseCase().then(async (c) => {
      activeCase = c;
      caseMin = validateCase(c).minLocations;
      await showIntro(c);
      notebooks = players.map(() => []);
      state = createGame({ players, solution: solutionOf(c) }, (Date.now() & 0x7fffffff) | 0);
      syncFigures();
      view.zoom = baseZoom;
      centerCamera(true);
      renderHud();
      await turnBanner(0);
    });
  };
  box.append(grid, start);
  o.appendChild(box);
}

// ---------------------------------------------------------------- input & loop

const KEY_DIR: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

document.addEventListener('keydown', (ev) => {
  if (state && (ev.key === 'm' || ev.key === 'M') && !busy && (document.querySelector('.overlay.streetmap') || !document.querySelector('.overlay'))) {
    toggleOverview();
    return;
  }
  if ((ev.key === 'n' || ev.key === 'N') && state && !busy && (document.querySelector('.overlay.notebook') || !document.querySelector('.overlay'))) {
    toggleNotebook();
    return;
  }
  if (ev.key === 'c' || ev.key === 'C') {
    toggleCrt();
    return;
  }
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
  baseZoom = canvas.width / (2.9 * 7 * 64);
}
let baseZoom = 1;
window.addEventListener('resize', resize);

const HUD_H = 150;

function centerCamera(snap = false) {
  if (!state) return;
  const dpr = window.devicePixelRatio || 1;
  const usableH = canvas.height - HUD_H * dpr;
  let tz: number;
  let tx: number;
  let ty: number;
  if (false) {
    tz = Math.min(canvas.width / WORLD_W, usableH / WORLD_H);
    tx = (WORLD_W - canvas.width / tz) / 2;
    ty = (WORLD_H - usableH / tz) / 2;
  } else {
    tz = baseZoom;
    const f = figures.find((x) => x.player === state!.current);
    if (!f) return;
    const p = project(f.u + 0.5, f.v + 0.6);
    const vw = canvas.width / tz;
    const vh = usableH / tz;
    tx = Math.max(0, Math.min(WORLD_W - vw, p.x - vw / 2));
    ty = Math.max(0, Math.min(WORLD_H - vh, p.y - 40 - vh / 2));
  }
  const k = snap ? 1 : 0.12;
  view.zoom += (tz - view.zoom) * k;
  view.camX += (tx - view.camX) * k;
  view.camY += (ty - view.camY) * k;
}

function frame(t: number) {
  view.time = t;
  if (state) {
    centerCamera();
    renderer.draw(ctx, state, figures, view);
  }
  requestAnimationFrame(frame);
}

async function boot() {
  resize();
  assets = await loadAssets();
  renderer = new Renderer(assets);
  await document.fonts.ready;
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
