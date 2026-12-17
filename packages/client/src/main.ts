import { encode, ALPHABET, CODES } from './cipher';
import { audioDebug, audioState, setMood, setRain, setSound, sfx, toggleMusic, toggleSfx, unlockAudio } from './audio';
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
import { startTitleFx } from './titlefx';
import { forgetSession, OnlineClient, rejoinSaved, savedSession, showOnlineMenu } from './online';
import type { ServerMessage } from '@bakerstreet/server/src/protocol';
import { CHARACTERS, interiorUrl, loadAssets, portraitUrl, TITLE_URL, type Assets } from './assets';
import '@fontsource/im-fell-english/400.css';
import '@fontsource/im-fell-english/400-italic.css';
import '@fontsource/im-fell-english-sc/400.css';
import { AiPlanner, CASES, DIFFICULTIES, knownClues, openOptions, TUTORIAL, rating, solutionOf, validateCase, type Case, type ClueLocation, type Difficulty } from '@bakerstreet/cases';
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
let planner: AiPlanner | null = null;
/** Set while playing online: the server runs the game and this client plays one seat. */
let online: OnlineClient | null = null;
let aiDifficulty: Difficulty = 'sergeant';
try { aiDifficulty = (localStorage.getItem('bs221.ai') as Difficulty) || 'sergeant'; } catch { /* storage unavailable */ }
let aiRunning = false;

type AiSpeed = 'normal' | 'fast' | 'instant';
const AI_SPEEDS: AiSpeed[] = ['normal', 'fast', 'instant'];
const AI_SPEED_NAME: Record<AiSpeed, string> = { normal: 'Normal', fast: 'Fast', instant: 'Instant' };
/** Multiplies the pauses between computer actions. */
const AI_PACE: Record<AiSpeed, number> = { normal: 1, fast: 0.35, instant: 0 };
let aiSpeed: AiSpeed = 'normal';
try { aiSpeed = (localStorage.getItem('bs221.aispeed') as AiSpeed) || 'normal'; } catch { /* storage unavailable */ }
function cycleAiSpeed() {
  aiSpeed = AI_SPEEDS[(AI_SPEEDS.indexOf(aiSpeed) + 1) % AI_SPEEDS.length]!;
  try { localStorage.setItem('bs221.aispeed', aiSpeed); } catch { /* ignore */ }
  notice(`Computer pace: ${AI_SPEED_NAME[aiSpeed]}`);
  refreshSettings();
}
const hasAi = () => !!state && state.players.some((p) => p.controller === 'ai');

/** Each player's crossed-out options in the notebook checklist, per question. */
let checklists: Record<string, string[]>[] = [];

// ---------------------------------------------------------------- saving and progress

const SAVE_KEY = 'bs221.save';
const PROGRESS_KEY = 'bs221.progress';
interface SaveGame {
  v: 1;
  caseId: string;
  state: GameState;
  notebooks: { location: LocationId; text: string }[][];
  checklists: Record<string, string[]>[];
  log: string[];
}

function saveGame() {
  if (!state || !activeCase || tutorial || online) return;
  try {
    if (state.phase.kind === 'over') {
      localStorage.removeItem(SAVE_KEY);
      return;
    }
    const data: SaveGame = { v: 1, caseId: activeCase.id, state, notebooks, checklists, log: log.slice(0, 30) };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch { /* storage full or unavailable: the game simply is not saved */ }
}

function loadSave(): SaveGame | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as SaveGame;
    if (data.v !== 1 || !CASES.some((c) => c.id === data.caseId)) return null;
    return data;
  } catch {
    return null;
  }
}

const RANK_ORDER = ['Constable', 'Sergeant', 'Inspector'];
function progress(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '{}') as Record<string, string>;
  } catch {
    return {};
  }
}
/** Remembers the best rank a person has reached on a case. */
function recordSolved(caseId: string, rank: string) {
  const all = progress();
  const old = all[caseId];
  if (!old || RANK_ORDER.indexOf(rank) > RANK_ORDER.indexOf(old)) all[caseId] = rank;
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(all)); } catch { /* ignore */ }
}

async function resumeGame(save: SaveGame) {
  const c = CASES.find((x) => x.id === save.caseId)!;
  activeCase = c;
  caseMin = validateCase(c).minLocations;
  planner = new AiPlanner(c, Math.random);
  notebooks = save.notebooks;
  checklists = save.checklists ?? save.state.players.map(() => ({}));
  log.splice(0, log.length, ...save.log);
  state = save.state;
  syncFigures();
  snapFigures();
  view.zoom = baseZoom;
  centerCamera(true);
  updateReachable();
  renderHud();
  setMood('game');
  applyAtmosphere();
  await turnBanner(state.current);
  if (aiTurn()) void runAi();
}

const isAi = (player: number) => state?.players[player]?.controller === 'ai';
const aiTurn = () => !online && !!state && state.phase.kind !== 'over' && isAi(state.current);
/** Someone this screen does not play: a computer detective, or online, anyone but you. */
const isOther = (player: number) => (online ? player !== online.seat : isAi(player));
/** Whose notebook and code card this screen shows. */
const viewer = () => (online ? online.seat : state!.current);
/** True while this screen must wait for someone else's move. */
const waiting = () => (online ? !!state && (state.phase.kind === 'over' || state.current !== online.seat) : aiTurn());

/** Plays the computer detectives' turns, one action at a time, at a pace a person can follow. */
async function runAi() {
  if (aiRunning || !planner) return;
  aiRunning = true;
  try {
    while (aiTurn() && planner) {
      const ph = state!.phase.kind;
      await sleep((ph === 'move' ? 140 : ph === 'roll' ? 450 : 650) * AI_PACE[aiSpeed]);
      // Hold the computer detectives while the player has a menu open (settings, map, notebook, help).
      while (gamePaused()) await sleep(150);
      if (!aiTurn() || !planner) break;
      await doAction(planner.next(state!, aiDifficulty));
    }
  } finally {
    aiRunning = false;
  }
}
/** True while a menu or paper screen covers the game. */
const gamePaused = () => document.querySelector('.overlay.paper-screen, .overlay.streetmap') !== null;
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
  if (o === 'code') return 'Change my code number';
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
  const steps = isAi(player) ? (aiSpeed === 'instant' ? 1 : aiSpeed === 'fast' ? 3 : 8) : 8;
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
  if (online) {
    // Online the server decides; the reply comes back as an update.
    if (!waiting()) online.send({ type: 'action', action });
    return;
  }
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
  if (state.phase.kind === 'solve' && !aiTurn()) {
    const answers = await showSolveForm();
    queued = { type: 'solve', answers };
  }
  if (queued) {
    const next = queued;
    queued = null;
    await doAction(next);
  }
  // Saved at the start of every turn, and cleared when the case is over.
  if (state.phase.kind === 'roll' || state.phase.kind === 'over') saveGame();
  if (aiTurn()) void runAi();
}

let scene: { location: LocationId; lines: string[] } | null = null;
/** Marks a scene line that is shown in code. */
const CODED = '\u0001';
let codedChoice = false;

async function playEvents(events: GameEvent[], prev: GameState) {
  const name = (p: number) => NAMES[prev.players[p]!.character];
  for (const e of events) {
    switch (e.type) {
      case 'rolled':
        sfx.roll();
        await animateRoll(e.value);
        sfx.rolled();
        addLog(`${name(e.player)} rolled ${e.value}.`);
        break;
      case 'moved':
      case 'stepUndone':
        sfx.step();
        await walk(e.player, e.to);
        break;
      case 'slipped':
        sfx.slip();
        addLog(`${name(e.player)} slipped into ${placeName(e.location)}!`);
        break;
      case 'usedKey':
        if (isOther(e.player)) break;
        sceneLine(e.location === 'tunnel' ? 'You unlock the manhole with your key.' : 'You use your key to get in.');
        break;
      case 'tunnel':
        sfx.tunnel();
        addLog(`${name(e.player)} vanished down a manhole...`);
        break;
      case 'cab':
        sfx.cab();
        if (isOther(e.player)) {
          addLog(`${name(e.player)} took a cab to ${placeName(e.to)}.`);
          break;
        }
        sceneLine(`The cab rattles off to ${placeName(e.to)}.`);
        await showScene();
        scene = null;
        break;
      case 'entered':
        sfx.door();
        if (isOther(e.player)) {
          addLog(`${name(e.player)} entered ${placeName(e.location)}.`);
          break;
        }
        if (scene && scene.location !== e.location) await showScene();
        scene = { location: e.location, lines: scene?.location === e.location ? scene.lines : [] };
        addLog(`${name(e.player)} entered ${placeName(e.location)}.`);
        if (e.location === 'bakerstreet' && !prev.players[e.player]!.hasBadge)
          sceneLine('Mrs Hudson has tea ready, but you cannot present a solution without a Scotland Yard badge.');
        break;
      case 'clue': {
        const text = clueText(e.location, e.index);
        sfx.clue();
        notebooks[e.player]!.push({ location: e.location, text });
        if (isOther(e.player)) {
          addLog(`${name(e.player)} found a clue at ${placeName(e.location)}.`);
          break;
        }
        const code = state!.players[e.player]!.code;
        if (code) {
          sceneLine(CODED + encode(text, code.group, code.number));
          sceneLine(`In your code, ${code.group}${code.number}. Press K for your code card.`);
        } else sceneLine(text);
        break;
      }
      case 'solved':
        sfx.solved();
        if (scene) await showScene();
        scene = null;
        await showVerdict(e.player);
        break;
      case 'solveFailed':
        sfx.failed();
        scene = null;
        flash(isOther(e.player) ? `${name(e.player)} was wrong and lost the badge!` : 'Wrong! Lestrade takes back the badge.');
        addLog(`${name(e.player)} presented a wrong solution and lost the badge.`);
        await sleep(1200);
        break;
      case 'gotBadge':
        sfx.item();
        if (isOther(e.player)) { addLog(`${name(e.player)} collected a badge.`); break; }
        sceneLine('Lestrade hands you a detective badge.');
        break;
      case 'codeChanged': {
        const code = state!.players[e.player]!.code!;
        sceneLine(`The cabman whispers your new code number: ${code.group}${code.number}. Burn the old card!`);
        break;
      }
      case 'gotKey':
        sfx.item();
        if (isOther(e.player)) { addLog(`${name(e.player)} had a key cut.`); break; }
        sceneLine('The locksmith cuts you a new key.');
        break;
      case 'locked':
        sfx.lock();
        if (isOther(e.player)) { addLog(`${name(e.player)} locked ${placeName(e.location)}!`); flash(`${name(e.player)} locked ${placeName(e.location)}`); break; }
        sceneLine(`You lock ${placeName(e.location)} with your badge.`);
        break;
      case 'readyToSolve':
        if (isOther(e.player)) { addLog(`${name(e.player)} is presenting a solution...`); break; }
        sceneLine('You hold a Scotland Yard badge. Will you present your solution? A wrong answer costs the badge.');
        break;
      case 'turnEnded':
        if (scene) await showScene();
        scene = null;
        snapFigures();
        syncFigures();
        renderHud();
        if (!online && humanCount() > 1 && state!.players[e.next]!.controller === 'human') await passCard(e.next);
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
    for (const l of sc.lines) panel.appendChild(l.startsWith(CODED) ? el('p', 'coded', l.slice(1)) : el('p', '', l));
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
  const yours = online ? player === online.seat : p.controller !== 'ai';
  b.append(img, el('div', 'tb-name', p.name), el('div', 'tb-sub', yours ? 'it is your move' : 'is on the case'));
  ui.appendChild(b);
  if (p.controller === 'ai' && aiSpeed === 'instant') { b.remove(); return; }
  await sleep(p.controller === 'ai' ? (aiSpeed === 'fast' ? 300 : 650) : 1300);
  b.classList.add('leave');
  await sleep(300);
  b.remove();
}

// ---------------------------------------------------------------- CRT effect

type ScreenMode = 'off' | 'crt' | 'sepia' | 'ega';
type Weather = 'clear' | 'fog' | 'rain';
const SCREEN_MODES: ScreenMode[] = ['off', 'crt', 'sepia', 'ega'];
const SCREEN_NAME: Record<ScreenMode, string> = { off: 'Plain', crt: 'CRT', sepia: 'Sepia', ega: 'EGA' };
const WEATHERS: Weather[] = ['clear', 'fog', 'rain'];
const WEATHER_NAME: Record<Weather, string> = { clear: 'Clear', fog: 'Fog', rain: 'Rain' };

function store(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* ignore */ }
}

// Screen, weather and time of day are for this session only: every launch starts plain, clear and in the evening.
let screenMode: ScreenMode = 'off';
let weather: Weather = 'clear';
let night = false;
try {
  for (const k of ['bs221.screen', 'bs221.weather', 'bs221.night', 'bs221.crt']) localStorage.removeItem(k);
} catch { /* storage unavailable */ }

function applyScreen() {
  for (const m of SCREEN_MODES) document.body.classList.toggle(m === 'crt' ? 'crt' : `fx-${m}`, screenMode === m);
}
function applyAtmosphere() {
  view.weather = weather;
  view.night = night;
  setRain(weather === 'rain' && !!state);
}
/** Short notice for a keyboard change, unless the settings panel already shows it. */
function notice(msg: string) {
  if (!document.querySelector('.overlay.settings')) flash(msg);
}
function cycleScreen() {
  screenMode = SCREEN_MODES[(SCREEN_MODES.indexOf(screenMode) + 1) % SCREEN_MODES.length]!;
  applyScreen();
  notice(`Screen: ${SCREEN_NAME[screenMode]}`);
  refreshSettings();
}
function cycleWeather() {
  weather = WEATHERS[(WEATHERS.indexOf(weather) + 1) % WEATHERS.length]!;
  applyAtmosphere();
  notice(`Weather: ${WEATHER_NAME[weather]}`);
  refreshSettings();
}
function toggleNight() {
  night = !night;
  applyAtmosphere();
  notice(night ? 'Night falls over London' : 'Evening');
  refreshSettings();
}

const crtLayer = document.createElement('div');
crtLayer.id = 'crt';
document.body.appendChild(crtLayer);
const fxLayer = document.createElement('div');
fxLayer.id = 'fx';
document.body.appendChild(fxLayer);
// EGA: every colour channel squeezed to the four levels of the EGA's 64-colour palette.
document.body.insertAdjacentHTML(
  'beforeend',
  '<svg width="0" height="0" style="position:absolute"><filter id="ega" color-interpolation-filters="sRGB">' +
    // Lift the darks first, or night scenes collapse to black at four levels.
    '<feComponentTransfer>' + ['R', 'G', 'B'].map((c) => `<feFunc${c} type="gamma" amplitude="1.1" exponent="0.6" offset="0"/>`).join('') + '</feComponentTransfer>' +
    '<feComponentTransfer>' + ['R', 'G', 'B'].map((c) => `<feFunc${c} type="discrete" tableValues="0 0.333 0.667 1"/>`).join('') + '</feComponentTransfer>' +
    '</filter></svg>',
);
applyScreen();
view.weather = weather;
view.night = night;

// ---------------------------------------------------------------- settings panel

let refreshSettings = () => {};

/** A yes/no question on paper; Y and N answer it from the keyboard. */
function confirmDialog(title: string, text: string, yesLabel: string, noLabel: string, onYes: () => void) {
  if (document.querySelector('.overlay.confirm')) return;
  const o = overlay('paper-screen confirm');
  const box = el('div', 'paper confirm-box');
  box.append(el('h1', '', title), el('p', 'story', text));
  const row = el('div', 'confirm-row');
  const yes = el('button', 'start', `${yesLabel}  [Y]`);
  const no = el('button', 'start ghost', `${noLabel}  [N]`);
  row.append(yes, no);
  box.appendChild(row);
  o.appendChild(box);
  const done = (sure: boolean) => {
    document.removeEventListener('keydown', onKey, true);
    o.remove();
    if (sure) onYes();
  };
  // Captured first, so Y and N here do not also reach the game's own keys.
  const onKey = (ev: KeyboardEvent) => {
    if (ev.key === 'y' || ev.key === 'Y') { ev.stopImmediatePropagation(); done(true); }
    else if (ev.key === 'n' || ev.key === 'N' || ev.key === 'Escape') { ev.stopImmediatePropagation(); done(false); }
  };
  yes.onclick = () => done(true);
  no.onclick = () => done(false);
  document.addEventListener('keydown', onKey, true);
}

/** Asks before abandoning the case in play; yes clears the saved game and returns to the title. */
function confirmNewGame() {
  confirmDialog('Start a new game?', 'This case will be abandoned and its saved game deleted. Are you sure?', 'Yes, new game', 'No, keep playing', () => {
    try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
    location.reload();
  });
}

/** Back to the title screen. A solo game is kept for Continue; online, the computer takes over your seat. */
function confirmMainMenu() {
  if (online) {
    confirmDialog(
      'Leave the online game?',
      'A computer detective will play your seat for the others. You can come back with \u201cReturn to online game\u201d while this tab stays open.',
      'Yes, leave',
      'No, keep playing',
      () => {
        // The seat stays reserved on the server, so Return to online game can reclaim it.
        online?.close(true);
        location.reload();
      },
    );
    return;
  }
  confirmDialog(
    'Back to the main menu?',
    tutorial ? 'The tutorial will end here.' : 'Your game is saved. Choose Continue on the title screen to carry on later.',
    'Yes, main menu',
    'No, keep playing',
    () => {
      if (!tutorial) saveGame();
      location.reload();
    },
  );
}

function toggleSettings() {
  const open = document.querySelector('.overlay.settings');
  if (open) {
    open.remove();
    refreshSettings = () => {};
    return;
  }
  if (document.querySelector('.overlay')) return;
  const o = overlay('paper-screen settings');
  const box = el('div', 'paper settings-box');
  box.appendChild(el('h1', '', 'Settings'));
  const rows = el('div', 'settings-rows');
  const row = (label: string, key: string, options: [string, boolean, () => void][]) => {
    const r = el('div', 'set-row');
    r.appendChild(el('div', 'set-label', `${label}  [${key}]`));
    const opts = el('div', 'set-opts');
    for (const [name, on, act] of options) {
      const b = el('button', on ? 'set-opt on' : 'set-opt', name);
      b.onclick = act;
      opts.appendChild(b);
    }
    r.appendChild(opts);
    rows.appendChild(r);
  };
  refreshSettings = () => {
    rows.replaceChildren();
    row('Screen', 'C', SCREEN_MODES.map((m) => [SCREEN_NAME[m], m === screenMode, () => { screenMode = m; applyScreen(); refreshSettings(); }]));
    row('Weather', 'W', WEATHERS.map((w) => [WEATHER_NAME[w], w === weather, () => { weather = w; applyAtmosphere(); refreshSettings(); }]));
    row('Time of day', 'L', [
      ['Evening', !night, () => { night = false; applyAtmosphere(); refreshSettings(); }],
      ['Night', night, () => { night = true; applyAtmosphere(); refreshSettings(); }],
    ]);
    row('Music', 'U', [
      ['On', audioState.music, () => { if (!audioState.music) toggleMusic(); refreshSettings(); }],
      ['Off', !audioState.music, () => { if (audioState.music) toggleMusic(); refreshSettings(); }],
    ]);
    row('Sound effects', 'E', [
      ['On', audioState.sfx, () => { if (!audioState.sfx) toggleSfx(); refreshSettings(); }],
      ['Off', !audioState.sfx, () => { if (audioState.sfx) toggleSfx(); refreshSettings(); }],
    ]);
    if (hasAi()) row('Computer pace', 'S', AI_SPEEDS.map((sp) => [AI_SPEED_NAME[sp], sp === aiSpeed, () => { aiSpeed = sp; store('bs221.aispeed', sp); refreshSettings(); }]));
    renderHud();
  };
  refreshSettings();
  box.appendChild(rows);
  const close = el('button', 'start', 'Close  [O]');
  close.onclick = toggleSettings;
  const foot = el('div', 'settings-foot');
  if (state) {
    const menu = el('button', 'start ghost', online ? 'Leave game' : 'Main menu');
    menu.onclick = () => { toggleSettings(); confirmMainMenu(); };
    foot.appendChild(menu);
    if (!online) {
      const quit = el('button', 'start ghost', 'New game');
      quit.onclick = () => { toggleSettings(); confirmNewGame(); };
      foot.appendChild(quit);
    }
  }
  foot.appendChild(close);
  box.appendChild(foot);
  o.appendChild(box);
  o.onclick = (ev) => { if (ev.target === o) toggleSettings(); };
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
  await rollDieAnimation(ui, value);
  lastRoll = value;
}

// ---------------------------------------------------------------- HUD

function renderHud() {
  renderCoach();
  document.getElementById('hud')?.remove();
  if (!state) return;
  // Online the panel always shows your own detective; whose turn it is is written beside it.
  const p = online ? state.players[online.seat]! : current();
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
  const turnOf = current();
  who.append(el('div', 'status', online && waiting() && ph.kind !== 'over' ? `${turnOf.name}\u2019s turn` : status));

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
  if (waiting()) buttons.appendChild(el('div', 'thinking', online ? `${turnOf.name} (${NAMES[turnOf.character]}) is playing\u2026` : `${p.name} is thinking\u2026`));
  else if (legal.includes('roll')) add('Roll  [Space]', { type: 'roll' });
  if (!waiting() && legal.includes('endMove')) add('End move  [Enter]', { type: 'endMove' });
  if (!waiting() && legal.includes('enterTunnel')) add('Enter tunnel  [T]', { type: 'enterTunnel' });
  const settings = el('button', 'ghost', 'Settings  [O]');
  settings.onclick = toggleSettings;
  const map = el('button', 'ghost', overview ? 'Close map  [M]' : 'Map  [M]');
  map.onclick = toggleOverview;
  const nb = el('button', 'ghost', 'Notebook  [N]');
  nb.onclick = toggleNotebook;
  if (online || !waiting()) buttons.appendChild(nb);
  buttons.appendChild(map);
  const me = state.players[viewer()]!;
  if (me.code && (online || !waiting())) {
    const cc = el('button', 'ghost', `Code ${me.code.group}${me.code.number}  [K]`);
    cc.onclick = toggleCodeCard;
    buttons.appendChild(cc);
  }
  buttons.appendChild(settings);

  const logBox = el('div', 'log');
  for (const l of log.slice(0, 3)) logBox.appendChild(el('div', '', l));

  hud.append(img, who, die, items, logBox, buttons);
  ui.append(hud);
}

// ---------------------------------------------------------------- cases

const BOOK_NAMES: Record<number, string> = { 1: 'Casebook One', 2: 'Casebook Two' };

function chooseCase(): Promise<Case | null> {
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
    const done = progress();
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
        const best = done[c.id];
        if (best) {
          b.classList.add('solved');
          const mark = el('span', 'best', best);
          mark.title = `Solved. Best rank: ${best}`;
          b.appendChild(mark);
        }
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
    const back = el('button', 'start ghost', 'Back');
    back.onclick = () => {
      o.remove();
      document.removeEventListener('keydown', onKey);
      resolve(null);
    };
    box.append(el('h1', '', 'Case Selection'), tabs, list, el('p', 'hint', 'Click a case or type its number. Tab switches casebook.'), back);
    o.appendChild(box);
  });
}

function showIntro(c: Case): Promise<void> {
  return new Promise((resolve) => {
    const o = overlay('paper-screen');
    const box = el('div', 'paper');
    box.append(el('p', 'sub', c.book === 0 ? 'Tutorial' : `${BOOK_NAMES[c.book] ?? ''}, case ${c.number}`), el('h1', '', `The Adventure of ${c.title.replace(/^The /, 'the ')}`));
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
    const mine = online ? player === online.seat : p.controller === 'human';
    if (mine && !tutorial) recordSolved(c.id, rank);
    if (!online) try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
    else forgetSession();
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
  if (!state || !activeCase || document.querySelector('.overlay') || aiTurn()) return;
  const who = state.players[viewer()]!;
  if (tutorial) {
    notebookSeen = true;
    renderCoach();
  }
  const o = overlay('paper-screen notebook');
  const box = el('div', 'paper wide');
  box.append(el('p', 'sub', `${who.name}\u2019s notebook`), el('h1', '', activeCase.title));
  if (activeCase.cipher) box.appendChild(el('p', 'cipher', activeCase.cipher));
  box.appendChild(el('h3', 'question', 'Solution checklist'));
  box.appendChild(el('p', 'hint', 'Click an answer to cross it off once your clues rule it out.'));
  const mineCl = (checklists[viewer()] ??= {});
  for (const q of activeCase.questions) {
    const row = el('div', 'check-row');
    row.appendChild(el('div', 'check-q', q.prompt));
    const chips = el('div', 'check-opts');
    for (const opt of q.options) {
      const crossed = () => (mineCl[q.id] ?? []).includes(opt.id);
      const chip = el('button', crossed() ? 'check-opt crossed' : 'check-opt', opt.label);
      chip.onclick = () => {
        const list = (mineCl[q.id] ??= []);
        const i = list.indexOf(opt.id);
        if (i >= 0) list.splice(i, 1);
        else list.push(opt.id);
        chip.classList.toggle('crossed', crossed());
        saveGame();
      };
      chips.appendChild(chip);
    }
    row.appendChild(chips);
    box.appendChild(row);
  }
  box.appendChild(el('h3', 'question', 'Clues'));
  const mine = notebooks[viewer()] ?? [];
  if (!mine.length) box.appendChild(el('p', 'hint', 'No clues yet.'));
  const myCode = who.code;
  if (myCode && mine.length) box.appendChild(el('p', 'hint', 'Your clues are kept in code. Click one to read it in plain words.'));
  for (const n of mine) {
    const p = el('p', 'note');
    const body = el('span', myCode ? 'coded' : '', myCode ? encode(n.text, myCode.group, myCode.number) : n.text);
    p.append(el('b', '', `${LOCATIONS[n.location].name}: `), body);
    if (myCode) {
      let plain = false;
      p.classList.add('clickable');
      p.onclick = () => {
        plain = !plain;
        body.textContent = plain ? n.text : encode(n.text, myCode.group, myCode.number);
        body.className = plain ? '' : 'coded';
      };
    }
    box.appendChild(p);
  }
  box.appendChild(el('h3', 'question', 'The case'));
  for (const para of activeCase.intro) box.appendChild(el('p', 'story small', para));
  const close = el('button', 'start', 'Close  [N]');
  close.onclick = toggleNotebook;
  box.appendChild(close);
  o.appendChild(box);
  o.onclick = (ev) => { if (ev.target === o) toggleNotebook(); };
}

/** The player's own code card: the alphabet line and the column for their code number. */
function toggleCodeCard() {
  const open = document.querySelector('.overlay.codecard');
  if (open) { open.remove(); return; }
  if (!state || aiTurn()) return;
  const code = state.players[viewer()]!.code;
  if (!code) return;
  const o = overlay('paper-screen codecard');
  const box = el('div', 'paper wide');
  box.append(el('p', 'sub', `${state.players[viewer()]!.name}\u2019s code card`), el('h1', '', `Code ${code.group}${code.number}`));
  box.appendChild(el('p', 'hint', 'Find each coded letter on the top line; the letter beneath it is the real one.'));
  const grid = el('div', 'code-grid');
  const col = CODES[code.group][code.number - 1]!;
  for (let i = 0; i < ALPHABET.length; i++) {
    const cell = el('div', 'code-cell');
    cell.append(el('div', 'code-top', ALPHABET[i]!), el('div', 'code-bottom', col[i]!));
    grid.appendChild(cell);
  }
  box.appendChild(grid);
  const close = el('button', 'start', 'Close  [K]');
  close.onclick = toggleCodeCard;
  box.appendChild(close);
  o.appendChild(box);
  o.onclick = (ev) => { if (ev.target === o) toggleCodeCard(); };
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

// ---------------------------------------------------------------- title, sound, help

/** Like the old games: ask about sound first. The answer is also the click browsers need before playing audio. */
function askSound(): Promise<void> {
  return new Promise((resolve) => {
    const o = overlay('sound-ask');
    const box = el('div', 'sound-box');
    box.append(el('p', 'sound-title', '221B Baker Street'), el('p', 'sound-q', 'Do you want sound?'));
    const row = el('div', 'sound-row');
    const yes = el('button', 'start', 'Yes  [Y]');
    const no = el('button', 'start ghost', 'No  [N]');
    row.append(yes, no);
    box.append(row);
    o.appendChild(box);
    const done = (on: boolean) => {
      document.removeEventListener('keydown', onKey);
      o.remove();
      setSound(on);
      if (on) sfx.click();
      resolve();
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'y' || ev.key === 'Y' || ev.key === 'Enter') done(true);
      else if (ev.key === 'n' || ev.key === 'N' || ev.key === 'Escape') done(false);
    };
    yes.onclick = () => done(true);
    no.onclick = () => done(false);
    document.addEventListener('keydown', onKey);
  });
}

function showTitle() {
  const o = overlay('setup title');
  o.style.backgroundImage = `url(${TITLE_URL})`;
  startTitleFx(o);
  // Title drawn as text rather than baked into the picture, so it stays crisp.
  const logo = el('div', 'title-logo');
  logo.append(el('span', 'num', '221B'), el('span', 'street', 'Baker Street'));
  o.appendChild(logo);
  const menu = el('div', 'title-menu');
  const save = loadSave();
  const start = el('button', 'start', save ? 'New game' : 'Start');
  const how = el('button', 'start ghost', 'How to Play');
  const about = el('button', 'start ghost', 'About');
  if (save) {
    const cont = el('button', 'start', 'Continue');
    const c = CASES.find((x) => x.id === save.caseId)!;
    cont.title = `${c.title}, round ${save.state.turn}`;
    cont.onclick = () => {
      document.removeEventListener('keydown', onKey);
      unlockAudio();
      sfx.click();
      o.remove();
      void resumeGame(save);
    };
    start.classList.add('ghost');
    menu.append(cont);
  }
  const tut = el('button', 'start ghost', 'Tutorial');
  tut.onclick = () => {
    document.removeEventListener('keydown', onKey);
    unlockAudio();
    sfx.click();
    o.remove();
    void startTutorial();
  };
  const onl = el('button', 'start ghost', 'Play online');
  onl.onclick = () => {
    document.removeEventListener('keydown', onKey);
    unlockAudio();
    sfx.click();
    o.remove();
    openOnline();
  };
  if (savedSession()) {
    const back = el('button', 'start', 'Return to online game');
    back.onclick = () => {
      document.removeEventListener('keydown', onKey);
      unlockAudio();
      sfx.click();
      back.disabled = true;
      rejoinSaved()
        .then(({ client, first }) => {
          o.remove();
          void startOnline(client, first, true);
        })
        .catch((e: Error) => {
          back.remove();
          notice(e.message);
          document.addEventListener('keydown', onKey);
        });
    };
    menu.append(back);
    start.classList.add('ghost');
  }
  menu.append(start, onl, tut, how, about);
  o.appendChild(menu);
  const go = () => {
    document.removeEventListener('keydown', onKey);
    unlockAudio();
    sfx.click();
    o.remove();
    showSetup();
  };
  const onKey = (ev: KeyboardEvent) => {
    if (document.querySelector('.overlay.help')) return;
    if (ev.key === 'Enter' || ev.key === ' ') go();
    else if (ev.key === 't' || ev.key === 'T') tut.click();
    else if (ev.key === 'h' || ev.key === 'H') showHelp('how');
    else if (ev.key === 'a' || ev.key === 'A') showHelp('about');
  };
  start.onclick = go;
  how.onclick = () => showHelp('how');
  about.onclick = () => showHelp('about');
  document.addEventListener('keydown', onKey);
}

const HOW_TO_PLAY: [string, string][] = [
  ['The object', 'Solve the case before the other detectives. Gather clues around London, then return to 221B Baker Street with a Scotland Yard badge and present your solution.'],
  ['Moving', 'Roll the die with Space, then walk with the arrow keys. You may step back over your own path to take a step back. Press Enter to end your move early. Stepping onto a red arrow takes you inside; entering a place ends your turn.'],
  ['Clues', 'Every place except 221B gives a clue. Not every clue matters, and some only make sense together with another. Your clues are kept in your Notebook (N), where you can also cross off the answers you have ruled out. The fewer places you need, the higher your rank.'],
  ['Badges and locks', 'Scotland Yard gives you a badge. You may spend it to lock a place after taking its clue, so others need a key to enter. You need a badge to present a solution, and a wrong answer costs it.'],
  ['Keys', 'You start with one key; the Locksmith cuts new ones. A key opens a locked place or a manhole. You can carry only one key and one badge at a time.'],
  ['Tunnels and cabs', 'The manholes near Scotland Yard and the Locksmith lead to secret tunnels (T), which drop you somewhere random. The Carriage Depot sends a cab to any place you choose.'],
  ['Slippery places', 'Take care near the Park and the Dock: with steps to spare, you may slip in whether you meant to or not.'],
  ['Opponents', 'Detectives you do not play are played by the computer, if you like: Constables are hasty, Sergeants methodical, Inspectors sharp. They only know the clues they have found themselves.'],
  ['Coded clues', 'An option from the original. Each person gets a secret code; clues appear in code so onlookers cannot read them. Press K for your code card: find each coded letter on its top line and read the real letter beneath. If you think a rival has cracked your code, change your code number at the Carriage Depot.'],
  ['Hot seat', 'Up to four people share one screen. Each keeps a private notebook; look away while others read theirs.'],
  ['Saving', 'The game saves itself at the start of every turn. Choose Continue on the title screen to carry on.'],
  ['Keys at a glance', 'Space roll · Arrows walk · Enter end move · T tunnel · N notebook · M map · K code card · O settings · C screen (CRT, sepia, EGA) · W weather · L night · U music · E effects · S computer pace'],
];

const ABOUT: [string, string][] = [
  ['The original', '221B Baker Street was published by Datasoft in 1986, based on the board game created by Jay Moriarty. The computer version was developed by Pacific Softech, Inc. in association with IntelliCreations, Inc., and designed by Steven Duboff, Jeff Harth and John P. Sohl.'],
  ['This remake', 'A non-commercial fan remake by devrimsavas, made for fun and for the retro community. New pixel art, a new map of London, the same rules, and all sixty cases of Casebooks One and Two.'],
  ['The cases', 'The stories and Casebook One solutions follow the originals, retold in new words. Every clue was rewritten so that each case can be solved fairly by deduction. The original solutions to most of Casebook Two are lost, so those were reconstructed from the casebook stories.'],
  ['Respect to the masters', 'With thanks to everyone who made the original, and to Sir Arthur Conan Doyle.'],
];

function showHelp(which: 'how' | 'about') {
  const o = overlay('paper-screen help');
  const box = el('div', 'paper wide help-box');
  box.append(el('h1', '', which === 'how' ? 'How to Play' : 'About'));
  for (const [h, t] of which === 'how' ? HOW_TO_PLAY : ABOUT) {
    const sec = el('div', 'help-sec');
    sec.append(el('h3', '', h), el('p', '', t));
    box.appendChild(sec);
  }
  const close = el('button', 'start', 'Back  [Esc]');
  box.appendChild(close);
  o.appendChild(box);
  const done = () => {
    document.removeEventListener('keydown', onKey);
    o.remove();
  };
  const onKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape' || ev.key === 'Enter') {
      ev.stopPropagation();
      done();
    }
  };
  close.onclick = done;
  document.addEventListener('keydown', onKey);
}

// ---------------------------------------------------------------- tutorial

let tutorial = false;
let notebookSeen = false;
let coachHidden = false;

async function startTutorial() {
  tutorial = true;
  notebookSeen = false;
  coachHidden = false;
  activeCase = TUTORIAL;
  caseMin = validateCase(TUTORIAL).minLocations;
  planner = null;
  await showIntro(TUTORIAL);
  const players = [{ name: NAMES.holmes, character: 'holmes' as const, controller: 'human' as const }];
  notebooks = [[]];
  checklists = [{}];
  state = createGame({ players, solution: solutionOf(TUTORIAL) }, (Date.now() & 0x7fffffff) | 0);
  syncFigures();
  view.zoom = baseZoom;
  centerCamera(true);
  renderHud();
  setMood('game');
  applyAtmosphere();
}

/** What the tutorial guide says right now, worked out from the state of the game. */
function coachMessage(): { title: string; body: string } | null {
  if (!state || state.phase.kind === 'over') return null;
  const p = state.players[0]!;
  const ph = state.phase;
  // Explanations tied to the place the player is in.
  if (ph.kind === 'choice' && ph.options.includes('badge'))
    return { title: 'Scotland Yard', body: 'Inspector Lestrade offers you a detective badge. Take it: you cannot present a solution without one. On a later visit he gives you a clue instead.' };
  if (ph.kind === 'lock')
    return { title: 'Locking a place', body: 'With a badge you may lock this place, so other detectives need a key to get in. In a race that slows your rivals, but it uses up your badge. Here there are no rivals: keep the badge.' };
  if (ph.kind === 'choice' && ph.options.includes('key'))
    return { title: 'The Locksmith', body: 'The locksmith can cut you a key, which opens a locked place or a manhole into the secret tunnels, or tell you what he knows. You may carry one key at a time.' };
  if (ph.kind === 'choice' && ph.options.some((o) => o.startsWith('cab:')))
    return { title: 'The Carriage Depot', body: 'Take a cab to any place in London in one move, or ask the cabman for a clue. Cabs are the quickest way across the map.' };
  if (ph.kind === 'choice' && ph.options.includes('solve'))
    return { title: 'Present your solution', body: 'Choose “Present your solution” and answer every question. A wrong answer costs your badge, so be sure your notebook leaves only one answer each.' };

  const open = openOptions(TUTORIAL, knownClues(TUTORIAL, p));
  const ready = Object.values(open).every((s) => s.size === 1);
  if (p.cluesTaken === 0) {
    if (ph.kind === 'roll') return { title: '1 · Roll the die', body: 'Press Space, or the Roll button below, to roll the die. The number is how many steps you may walk.' };
    return { title: '2 · Walk', body: 'Walk with the arrow keys. Red arrows mark the doors: walk into one to go inside. Try the Apothecary, the next building along from 221B. Press Enter to stop early.' };
  }
  if (!notebookSeen) return { title: '3 · Your notebook', body: 'You found a clue! Press N to open your notebook. In the solution checklist, click any answer the clue rules out to cross it off.' };
  if (ready && !p.hasBadge) return { title: '5 · Fetch a badge', body: 'Your notebook leaves one answer to each question. Now you need a Scotland Yard badge to present it. Scotland Yard is at the top left of the map (press M).' };
  if (ready) return { title: '6 · Back to 221B', body: 'You have the answer and the badge. Walk back to 221B Baker Street, step in, and present your solution.' };
  return { title: '4 · Investigate', body: 'Visit more places: the Pawnbroker, the Bank and the Newspaper shop are close by. Press M for the map. Not every clue matters, and some only make sense together. Cross off answers as you go.' };
}

function renderCoach() {
  document.getElementById('coach')?.remove();
  if (!tutorial || coachHidden) return;
  const m = coachMessage();
  if (!m) return;
  const c = el('div', '');
  c.id = 'coach';
  c.append(el('div', 'coach-head', 'Dr Watson’s notes'), el('h3', '', m.title), el('p', '', m.body));
  const hide = el('button', 'ghost', 'Hide the notes');
  hide.onclick = () => {
    coachHidden = true;
    renderCoach();
  };
  c.appendChild(hide);
  document.body.appendChild(c);
}

// ---------------------------------------------------------------- setup

type Seat = 'human' | 'ai' | 'off';
const SEAT_LABEL: Record<Seat, string> = { human: 'You', ai: 'Computer', off: 'Not playing' };

function showSetup() {
  const o = overlay('setup');
  o.style.backgroundImage = `url(${TITLE_URL})`;
  const box = el('div', 'setup-box');
  box.appendChild(el('h1', '', '221B Baker Street'));
  box.appendChild(el('p', '', 'Click a detective to choose who plays them: you, the computer, or nobody.'));
  const seats: Record<CharacterId, Seat> = { holmes: 'human', watson: 'ai', lestrade: 'ai', adler: 'ai' };
  const grid = el('div', 'chars');
  const startBtn = el('button', 'start', 'Start');
  const refresh = () => {
    const humans = CHARACTERS.filter((c) => seats[c] === 'human').length;
    startBtn.disabled = humans === 0;
    startBtn.title = humans === 0 ? 'At least one detective must be played by a person.' : '';
  };
  for (const c of CHARACTERS) {
    const card = el('button', 'char');
    const img = el('img', '');
    img.src = portraitUrl(c);
    const tag = el('span', 'seat');
    card.append(img, el('span', '', NAMES[c]), tag);
    const sync = () => {
      card.className = `char seat-${seats[c]}${seats[c] !== 'off' ? ' on' : ''}`;
      tag.textContent = SEAT_LABEL[seats[c]];
    };
    card.onclick = () => {
      const order: Seat[] = ['human', 'ai', 'off'];
      seats[c] = order[(order.indexOf(seats[c]) + 1) % order.length]!;
      sync();
      refresh();
    };
    sync();
    grid.appendChild(card);
  }
  const diffRow = el('div', 'difficulty');
  diffRow.appendChild(el('span', 'label', 'Computer detectives:'));
  const blurb = el('p', 'diff-blurb', DIFFICULTIES.find((d) => d.id === aiDifficulty)?.blurb ?? '');
  const diffBtns: HTMLButtonElement[] = [];
  for (const d of DIFFICULTIES) {
    const b = el('button', d.id === aiDifficulty ? 'diff on' : 'diff', d.name);
    b.title = d.blurb;
    b.onclick = () => {
      aiDifficulty = d.id;
      try { localStorage.setItem('bs221.ai', d.id); } catch { /* ignore */ }
      diffBtns.forEach((x, k) => x.classList.toggle('on', DIFFICULTIES[k]!.id === d.id));
      blurb.textContent = d.blurb;
    };
    diffBtns.push(b);
    diffRow.appendChild(b);
  }
  const speedRow = el('div', 'difficulty');
  speedRow.appendChild(el('span', 'label', 'Their pace:'));
  const speedBtns: HTMLButtonElement[] = [];
  for (const sp of AI_SPEEDS) {
    const b = el('button', sp === aiSpeed ? 'diff on' : 'diff', AI_SPEED_NAME[sp]);
    b.onclick = () => {
      aiSpeed = sp;
      try { localStorage.setItem('bs221.aispeed', sp); } catch { /* ignore */ }
      speedBtns.forEach((x, k) => x.classList.toggle('on', AI_SPEEDS[k] === sp));
    };
    speedBtns.push(b);
    speedRow.appendChild(b);
  }
  const codeRow = el('div', 'difficulty');
  codeRow.appendChild(el('span', 'label', 'Coded clues:'));
  const codeBtns = [false, true].map((on) => {
    const b = el('button', on === codedChoice ? 'diff on' : 'diff', on ? 'On' : 'Off');
    b.title = 'As in the original: clues appear in your own secret code, so onlookers cannot read them.';
    b.onclick = () => {
      codedChoice = on;
      codeBtns.forEach((x, k) => x.classList.toggle('on', (k === 1) === on));
    };
    codeRow.appendChild(b);
    return b;
  });
  startBtn.onclick = () => {
    const chosen = CHARACTERS.filter((c) => seats[c] !== 'off');
    if (!chosen.some((c) => seats[c] === 'human')) return;
    o.remove();
    const players = chosen.map((c) => ({
      name: NAMES[c],
      character: c,
      controller: seats[c] === 'ai' ? ('ai' as const) : ('human' as const),
    }));
    void chooseCase().then(async (c) => {
      if (!c) {
        showSetup();
        return;
      }
      activeCase = c;
      caseMin = validateCase(c).minLocations;
      planner = new AiPlanner(c, Math.random);
      await showIntro(c);
      notebooks = players.map(() => []);
      checklists = players.map(() => ({}));
      state = createGame({ players, solution: solutionOf(c), codedClues: codedChoice }, (Date.now() & 0x7fffffff) | 0);
      syncFigures();
      view.zoom = baseZoom;
      centerCamera(true);
      renderHud();
      setMood('game');
      applyAtmosphere();
      await turnBanner(0);
      if (aiTurn()) void runAi();
    });
  };
  refresh();
  const back = el('button', 'start ghost', 'Back');
  back.onclick = () => {
    sfx.click();
    o.remove();
    showTitle();
  };
  box.append(grid, diffRow, blurb, speedRow, codeRow, startBtn, back);
  o.appendChild(box);
}


// ---------------------------------------------------------------- online play

function openOnline() {
  showOnlineMenu({
    background: TITLE_URL,
    names: NAMES,
    portraitUrl,
    caseTitle: (id) => {
      const c = CASES.find((x) => x.id === id);
      return c ? `${BOOK_NAMES[c.book] ?? ''} ${c.number}: ${c.title}` : id;
    },
    chooseCase: () => chooseCase().then((c) => c?.id ?? null),
    onStart: (client, first) => void startOnline(client, first),
    back: showTitle,
    click: () => sfx.click(),
  });
}

/** Updates from the server are played one after another, like local moves. */
let remoteChain: Promise<void> = Promise.resolve();

async function startOnline(client: OnlineClient, first: Extract<ServerMessage, { type: 'started' }>, rejoined = false) {
  online = client;
  client.on((m) => {
    if (m.type === 'update') remoteChain = remoteChain.then(() => applyRemote(m.state as GameState, m.events));
    else if (m.type === 'started') remoteChain = remoteChain.then(() => resync(m));
    else if (m.type === 'error') flash(m.message);
    else if (m.type === 'room') noteDropouts(m.room.seats.map((x) => x.connected));
  });
  client.onConnectionChange = (up) => {
    if (!up) notice('Connection lost. Reconnecting\u2026');
  };
  const c = CASES.find((x) => x.id === first.case.id)!;
  activeCase = c;
  caseMin = validateCase(c).minLocations;
  planner = null;
  setMood('game');
  applyAtmosphere();
  // Moves made while the intro is open wait in the chain behind it.
  remoteChain = (async () => {
    if (!rejoined) await showIntro(c);
    await resync(first);
  })();
  await remoteChain;
}

/** Takes the server's view as the truth: at the start, and after reconnecting. */
async function resync(m: Extract<ServerMessage, { type: 'started' }>) {
  state = m.state as GameState;
  notebooks = state.players.map(() => []);
  notebooks[online!.seat] = m.clues.map((cl) => ({ location: cl.location, text: cl.text }));
  if (checklists.length !== state.players.length) checklists = state.players.map(() => ({}));
  scene = null;
  syncFigures();
  snapFigures();
  view.zoom = baseZoom;
  centerCamera(true);
  updateReachable();
  renderHud();
  await turnBanner(state.current);
}

async function applyRemote(next: GameState, events: GameEvent[]) {
  if (!state) return;
  busy = true;
  const prev = state;
  state = next;
  try {
    await playEvents(events, prev);
  } finally {
    busy = false;
  }
  updateReachable();
  renderHud();
  if (state.phase.kind === 'solve' && !waiting()) {
    const answers = await showSolveForm();
    queued = { type: 'solve', answers };
  }
  if (queued) {
    const a = queued;
    queued = null;
    online?.send({ type: 'action', action: a });
  }
}

let lastConnected: boolean[] = [];
function noteDropouts(now: boolean[]) {
  if (state && online) {
    now.forEach((up, i) => {
      if (i === online!.seat || lastConnected[i] === undefined || lastConnected[i] === up) return;
      const p = state!.players[i];
      if (p && p.controller === 'human') notice(up ? `${p.name} is back.` : `${p.name} lost the connection; the computer plays for them.`);
    });
  }
  lastConnected = now;
}

// ---------------------------------------------------------------- input & loop

const KEY_DIR: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

document.addEventListener('keydown', (ev) => {
  // Typing a name or a room code must not trigger the game's single-key shortcuts.
  const t = ev.target as HTMLElement | null;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
  if (state && (ev.key === 'm' || ev.key === 'M') && !busy && (document.querySelector('.overlay.streetmap') || !document.querySelector('.overlay'))) {
    toggleOverview();
    return;
  }
  if ((ev.key === 'n' || ev.key === 'N') && state && !busy && (document.querySelector('.overlay.notebook') || !document.querySelector('.overlay'))) {
    toggleNotebook();
    return;
  }
  if ((ev.key === 'k' || ev.key === 'K') && state && state.players[viewer()]!.code && (document.querySelector('.overlay.codecard') || !document.querySelector('.overlay:not(.scene)'))) {
    toggleCodeCard();
    return;
  }
  if (ev.key === 'o' || ev.key === 'O' || (ev.key === 'Escape' && document.querySelector('.overlay.settings'))) {
    toggleSettings();
    return;
  }
  if (ev.key === 'c' || ev.key === 'C') {
    cycleScreen();
    return;
  }
  if (ev.key === 'w' || ev.key === 'W') {
    cycleWeather();
    return;
  }
  if (ev.key === 'l' || ev.key === 'L') {
    toggleNight();
    return;
  }
  if ((ev.key === 's' || ev.key === 'S') && hasAi()) {
    cycleAiSpeed();
    return;
  }
  if (ev.key === 'u' || ev.key === 'U') {
    toggleMusic();
    notice(audioState.music ? 'Music on' : 'Music off');
    refreshSettings();
    return;
  }
  if (ev.key === 'e' || ev.key === 'E') {
    toggleSfx();
    notice(audioState.sfx ? 'Sound effects on' : 'Sound effects off');
    refreshSettings();
    return;
  }
  if (!state || busy || waiting() || document.querySelector('.overlay')) return;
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
  await askSound();
  showTitle();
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
  audio: audioDebug,
};

void boot();
