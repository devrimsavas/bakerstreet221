/**
 * Living title screen: pipe smoke, a flickering wall lamp and drifting fog,
 * drawn on a canvas over the still title picture.
 */

/** Size of the title picture; positions below are fractions of it. */
const IMG_W = 1920;
const IMG_H = 1080;
const PIPE = { x: 0.789, y: 0.494 };
const LAMP = { x: 0.444, y: 0.232 };

interface Puff { x: number; y: number; vx: number; vy: number; r: number; age: number; life: number; seed: number }
interface Bank { x: number; y: number; r: number; speed: number; alpha: number }

/** Starts the effects inside `host`. They stop by themselves once `host` leaves the page. */
export function startTitleFx(host: HTMLElement): void {
  const canvas = document.createElement('canvas');
  canvas.className = 'title-fx';
  host.prepend(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0, h = 0, scale = 1, ox = 0, oy = 0;
  const fit = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = host.clientWidth;
    h = host.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Same placement as the CSS background: contain, centred.
    scale = Math.min(w / IMG_W, h / IMG_H);
    ox = (w - IMG_W * scale) / 2;
    oy = (h - IMG_H * scale) / 2;
  };
  fit();
  window.addEventListener('resize', fit);
  const at = (p: { x: number; y: number }) => ({ x: ox + p.x * IMG_W * scale, y: oy + p.y * IMG_H * scale });

  const puffs: Puff[] = [];
  const banks: Bank[] = Array.from({ length: 14 }, () => ({
    x: Math.random(),
    y: 0.72 + Math.random() * 0.3,
    r: 0.12 + Math.random() * 0.14,
    speed: 0.004 + Math.random() * 0.008,
    alpha: 0.05 + Math.random() * 0.06,
  }));

  let last = performance.now();
  let spawn = 0;
  const frame = (now: number) => {
    if (!host.isConnected) {
      window.removeEventListener('resize', fit);
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const s = IMG_W * scale; // picture width on screen, the unit for sizes
    ctx.clearRect(0, 0, w, h);

    // Fog banks drifting slowly to the right along the street.
    for (const b of banks) {
      b.x += b.speed * dt;
      if (b.x - b.r > 1.05) b.x = -b.r;
      const c = at(b), r = b.r * s;
      const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, r);
      g.addColorStop(0, `rgba(185, 190, 200, ${b.alpha})`);
      g.addColorStop(1, 'rgba(185, 190, 200, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, r, r * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wall lamp: a warm glow that flickers like a gas flame.
    const t = now / 1000;
    const flicker = 0.7 + 0.18 * Math.sin(t * 7.3) + 0.1 * Math.sin(t * 13.1 + 1) + 0.1 * (Math.random() - 0.5);
    const lamp = at(LAMP), lr = 0.075 * s;
    ctx.globalCompositeOperation = 'lighter';
    const lg = ctx.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, lr);
    lg.addColorStop(0, `rgba(255, 190, 110, ${0.32 * flicker})`);
    lg.addColorStop(0.4, `rgba(255, 160, 80, ${0.09 * flicker})`);
    lg.addColorStop(1, 'rgba(255, 150, 70, 0)');
    ctx.fillStyle = lg;
    ctx.fillRect(lamp.x - lr, lamp.y - lr, lr * 2, lr * 2);
    ctx.globalCompositeOperation = 'source-over';

    // Pipe smoke: soft puffs that rise, sway, grow and fade.
    spawn -= dt;
    if (spawn <= 0) {
      spawn = 0.14 + Math.random() * 0.12;
      puffs.push({ x: 0, y: 0, vx: (Math.random() - 0.3) * 0.004, vy: -0.022 - Math.random() * 0.01, r: 0.004, age: 0, life: 3.2 + Math.random() * 1.6, seed: Math.random() * 10 });
    }
    const pipe = at(PIPE);
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i]!;
      p.age += dt;
      if (p.age > p.life) { puffs.splice(i, 1); continue; }
      p.x += (p.vx + 0.003 * Math.sin(p.age * 1.7 + p.seed)) * dt;
      p.y += p.vy * dt;
      p.r += 0.006 * dt;
      const k = p.age / p.life;
      const a = 0.3 * Math.min(1, p.age * 3) * (1 - k);
      const x = pipe.x + p.x * s, y = pipe.y + p.y * s, r = p.r * s;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(215, 215, 220, ${a})`);
      g.addColorStop(1, 'rgba(215, 215, 220, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
