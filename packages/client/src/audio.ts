// Music, street ambience and sound effects. Music and ambience are files in public/assets/audio;
// effects are synthesised with the Web Audio API, so they need no files.
// Both can be switched on and off, and the choice is remembered.

const MUSIC_FILE = 'assets/audio/music.ogg';
const AMBIENCE_FILE = 'assets/audio/ambience.ogg';
/** Music volume on the title and menu screens, and (much lower) during play. */
const MUSIC_MENU = 0.45;
const MUSIC_GAME = 0.12;
/** Street hum during play. */
const AMBIENCE_GAME = 0.55;
const FADE_S = 2.5;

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
let mood: 'menu' | 'game' = 'menu';

export const audioState = {
  get music() {
    return musicOn;
  },
  get sfx() {
    return sfxOn;
  },
};

/** A looping track whose volume glides to a target, so changes never click. */
class Track {
  readonly el: HTMLAudioElement;
  private target = 0;
  private ok = true;
  constructor(src: string, private randomStart: boolean) {
    this.el = new Audio(src);
    this.el.preload = 'auto';
    this.el.volume = 0;
    this.el.addEventListener('error', () => (this.ok = false));
    if (randomStart) {
      // Long recording: start anywhere, and instead of looping back to the start, fade and jump somewhere new.
      this.el.addEventListener('loadedmetadata', () => this.jump(), { once: true });
      this.el.addEventListener('timeupdate', () => {
        if (this.el.duration && this.el.currentTime > this.el.duration - FADE_S - 0.5 && !this.jumping) void this.crossJump();
      });
    } else {
      this.el.loop = true;
    }
  }
  private jumping = false;
  private jump() {
    if (this.el.duration) this.el.currentTime = Math.random() * Math.max(0, this.el.duration - 60);
  }
  private async crossJump() {
    this.jumping = true;
    const keep = this.target;
    this.fadeTo(0);
    await new Promise((r) => setTimeout(r, FADE_S * 1000));
    this.jump();
    this.fadeTo(keep);
    this.jumping = false;
  }
  setTarget(v: number) {
    this.target = v;
    if (!this.ok) return;
    if (v > 0 && this.el.paused) void this.el.play().catch(() => undefined);
    this.fadeTo(v);
  }
  private raf = 0;
  private fadeTo(v: number) {
    cancelAnimationFrame(this.raf);
    const from = this.el.volume;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / (FADE_S * 1000));
      this.el.volume = Math.max(0, Math.min(1, from + (v - from) * k));
      if (k < 1) this.raf = requestAnimationFrame(step);
      else if (v === 0) this.el.pause();
    };
    this.raf = requestAnimationFrame(step);
  }
}

let musicTrack: Track | null = null;
let ambienceTrack: Track | null = null;

/** For automated checks: the current state of both tracks. */
export function audioDebug() {
  const t = (x: Track | null) => (x ? { paused: x.el.paused, volume: +x.el.volume.toFixed(2), time: +x.el.currentTime.toFixed(1) } : null);
  return { music: t(musicTrack), ambience: t(ambienceTrack) };
}

function applyLevels() {
  if (!musicTrack || !ambienceTrack) return;
  musicTrack.setTarget(musicOn ? (mood === 'menu' ? MUSIC_MENU : MUSIC_GAME) : 0);
  ambienceTrack.setTarget(musicOn && mood === 'game' ? AMBIENCE_GAME : 0);
}

/** Must be called from a user gesture (click or key press): browsers block audio until then. */
export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  if (!musicTrack) {
    musicTrack = new Track(MUSIC_FILE, false);
    ambienceTrack = new Track(AMBIENCE_FILE, true);
  }
  applyLevels();
}

/** Menu screens play the music; during play it drops low under the street hum. */
export function setMood(m: 'menu' | 'game') {
  mood = m;
  applyLevels();
}

/** Sets both music and effects at once, as the opening "sound on/off" question does. */
export function setSound(on: boolean) {
  musicOn = on;
  sfxOn = on;
  save('bs221.music', on);
  save('bs221.sfx', on);
  unlockAudio();
  syncRain();
}

export function toggleMusic(): boolean {
  musicOn = !musicOn;
  save('bs221.music', musicOn);
  unlockAudio();
  return musicOn;
}

export function toggleSfx(): boolean {
  sfxOn = !sfxOn;
  save('bs221.sfx', sfxOn);
  unlockAudio();
  if (sfxOn) sfx.click(); // audible confirmation that effects are back on
  syncRain();
  return sfxOn;
}

// ---------------------------------------------------------------- synthesis

function out(): { c: AudioContext; dest: AudioNode } | null {
  if (!sfxOn || !ctx) return null;
  // Browsers may suspend the context (tab in background, long silence); wake it rather than drop the sound.
  if (ctx.state !== 'running') void ctx.resume();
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

// ---------------------------------------------------------------- rain

let rainWanted = false;
let rainNodes: { src: AudioBufferSourceNode; gain: GainNode } | null = null;

/** A steady patter of rain, synthesised from filtered noise. Follows the effects switch. */
export function setRain(on: boolean) {
  rainWanted = on;
  syncRain();
}

function syncRain() {
  const want = rainWanted && sfxOn && !!ctx;
  if (want && !rainNodes && ctx) {
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.02 ? 1 : 0.35);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 900;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 6000;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 2);
    src.connect(hp).connect(lp).connect(gain).connect(ctx.destination);
    src.start();
    rainNodes = { src, gain };
  } else if (!want && rainNodes && ctx) {
    const { src, gain } = rainNodes;
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.5);
    src.stop(ctx.currentTime + 1.6);
    rainNodes = null;
  }
}
