// Music and sound effects. Music is a looping file from public/assets/audio;
// effects are synthesised with the Web Audio API, so they need no files.
// Both can be switched on and off, and the choice is remembered.

const MUSIC_FILES = ['assets/audio/music.ogg', 'assets/audio/music.mp3', 'assets/audio/music.wav'];
const MUSIC_VOLUME = 0.35;

function load(key: string, fallback: boolean): boolean {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v === '1';
  } catch {
    return fallback;
  }
}
function save(key: string, on: boolean) {
  try {
    localStorage.setItem(key, on ? '1' : '0');
  } catch {
    /* storage unavailable */
  }
}

let musicOn = load('bs221.music', true);
let sfxOn = load('bs221.sfx', true);
let ctx: AudioContext | null = null;
let music: HTMLAudioElement | null = null;
let musicTried = false;

export const audioState = {
  get music() {
    return musicOn;
  },
  get sfx() {
    return sfxOn;
  },
};

/** Must be called from a user gesture (click or key press): browsers block audio until then. */
export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  if (musicOn) startMusic();
}

/** Sets both music and effects at once, as the opening "sound on/off" question does. */
export function setSound(on: boolean) {
  musicOn = on;
  sfxOn = on;
  save('bs221.music', on);
  save('bs221.sfx', on);
  if (on) unlockAudio();
  else stopMusic();
}

export function toggleMusic(): boolean {
  musicOn = !musicOn;
  save('bs221.music', musicOn);
  if (musicOn) {
    unlockAudio();
  } else stopMusic();
  return musicOn;
}

export function toggleSfx(): boolean {
  sfxOn = !sfxOn;
  save('bs221.sfx', sfxOn);
  if (sfxOn) unlockAudio();
  return sfxOn;
}

function startMusic() {
  if (music) {
    void music.play().catch(() => undefined);
    return;
  }
  if (musicTried) return;
  musicTried = true;
  tryFile(0);
}

function tryFile(i: number) {
  const src = MUSIC_FILES[i];
  if (!src) return; // no music file yet: stay silent
  const a = new Audio(src);
  a.loop = true;
  a.volume = MUSIC_VOLUME;
  a.addEventListener('error', () => tryFile(i + 1), { once: true });
  a.addEventListener(
    'canplay',
    () => {
      music = a;
      if (musicOn) void a.play().catch(() => undefined);
    },
    { once: true },
  );
  a.load();
}

function stopMusic() {
  music?.pause();
}

// ---------------------------------------------------------------- synthesis

function out(): { c: AudioContext; dest: AudioNode } | null {
  if (!sfxOn || !ctx || ctx.state !== 'running') return null;
  return { c: ctx, dest: ctx.destination };
}

function tone(freq: number, dur: number, type: OscillatorType, vol: number, delay = 0, slideTo?: number) {
  const o = out();
  if (!o) return;
  const t = o.c.currentTime + delay;
  const osc = o.c.createOscillator();
  const g = o.c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(o.dest);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur: number, vol: number, delay = 0, filterFreq = 1200, q = 1) {
  const o = out();
  if (!o) return;
  const t = o.c.currentTime + delay;
  const len = Math.max(1, Math.floor(o.c.sampleRate * dur));
  const buf = o.c.createBuffer(1, len, o.c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = o.c.createBufferSource();
  src.buffer = buf;
  const f = o.c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = filterFreq;
  f.Q.value = q;
  const g = o.c.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(o.dest);
  src.start(t);
}

export const sfx = {
  /** Die rattling in a cup. */
  roll() {
    for (let i = 0; i < 7; i++) noise(0.05, 0.25, i * 0.07 + Math.random() * 0.02, 2500 + Math.random() * 1500, 4);
  },
  /** Die settling on the table. */
  rolled() {
    noise(0.08, 0.35, 0, 1800, 3);
    tone(180, 0.08, 'triangle', 0.15, 0.02);
  },
  /** One footstep on cobbles. */
  step() {
    noise(0.06, 0.18, 0, 600 + Math.random() * 300, 2);
  },
  /** A door opening as a player enters a location. */
  door() {
    tone(220, 0.25, 'sawtooth', 0.04, 0, 160);
    noise(0.12, 0.2, 0.18, 400, 2);
  },
  /** A clue is found. */
  clue() {
    tone(784, 0.4, 'triangle', 0.12);
    tone(1046, 0.5, 'triangle', 0.1, 0.12);
  },
  /** Badge or key received: a small metallic chime. */
  item() {
    tone(1318, 0.3, 'sine', 0.12);
    tone(1975, 0.4, 'sine', 0.06, 0.05);
  },
  /** A location is locked. */
  lock() {
    noise(0.05, 0.3, 0, 900, 5);
    tone(140, 0.12, 'square', 0.08, 0.04);
  },
  /** Slipping on wet stones. */
  slip() {
    noise(0.35, 0.25, 0, 1500, 0.7);
    tone(500, 0.3, 'sine', 0.08, 0, 150);
  },
  /** Down the manhole. */
  tunnel() {
    tone(300, 0.6, 'sine', 0.12, 0, 80);
    noise(0.5, 0.1, 0.1, 300, 1);
  },
  /** Hooves of a hansom cab. */
  cab() {
    for (let i = 0; i < 8; i++) noise(0.05, 0.22, i * 0.16 + (i % 2) * 0.05, 700, 3);
  },
  /** Case solved. */
  solved() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.12, i * 0.14));
  },
  /** Wrong solution. */
  failed() {
    [392, 330, 262].forEach((f, i) => tone(f, 0.45, 'triangle', 0.12, i * 0.18));
  },
  /** UI click. */
  click() {
    noise(0.03, 0.12, 0, 3000, 6);
  },
};
