import {
  BLOCKS,
  BLOCK_H,
  BLOCK_W,
  COL_STEP,
  DOORS,
  MAP_H,
  MAP_W,
  ROW_STEP,
  TILES,
  type Cell,
  type CharacterId,
  type Dir,
  type GameState,
  type LocationId,
} from '@bakerstreet/engine';
import type { Assets, BuildingImage } from './assets';

/** Oblique projection: logical cell size and horizontal shift per row. */
export const CW = 26;
export const CH = 30;
export const SHEAR = 22;
export const WORLD_W = MAP_W * CW + MAP_H * SHEAR;
export const WORLD_H = MAP_H * CH;

/** Projects a continuous logical point (u along x, v along y) to world pixels. */
export function project(u: number, v: number): { x: number; y: number } {
  return { x: u * CW + (MAP_H - v) * SHEAR, y: v * CH };
}

export const SPRITE_W = 40;
export const SPRITE_H = 64;
const SPRITE_SCALE = 0.85;
const SPRITE_ROW: Record<Dir, number> = { down: 0, up: 1, left: 2, right: 3 };

export interface Figure {
  player: number;
  character: CharacterId;
  /** Logical position, fractional while walking. */
  u: number;
  v: number;
  dir: Dir;
  walking: boolean;
  initials: string;
  active: boolean;
}

export interface View {
  camX: number;
  camY: number;
  zoom: number;
  time: number;
  reachable: Set<string>;
  path: Cell[];
}

const BLOCK_BUILDING: Partial<Record<string, BuildingImage>> = {
  filler: 'filler_terrace',
};

function poly(ctx: CanvasRenderingContext2D, pts: { x: number; y: number }[]) {
  ctx.beginPath();
  ctx.moveTo(pts[0]!.x, pts[0]!.y);
  for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.closePath();
}

function cellPoly(x: number, y: number) {
  return [project(x, y), project(x + 1, y), project(x + 1, y + 1), project(x, y + 1)];
}

function hash(x: number, y: number): number {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawGround(ctx: CanvasRenderingContext2D, view: View) {
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const t = TILES[y]![x]!;
      const pts = cellPoly(x, y);
      if (t === 'street' || t === 'manhole') {
        poly(ctx, pts);
        ctx.fillStyle = (x + y) % 2 ? '#8d8576' : '#857d6e';
        ctx.fill();
        // Cobble seams.
        ctx.strokeStyle = 'rgba(60,52,44,0.35)';
        ctx.lineWidth = 1;
        const a = project(x, y + 0.5);
        const b = project(x + 1, y + 0.5);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      } else if (t === 'bridge') {
        poly(ctx, pts);
        ctx.fillStyle = '#7a5a3a';
        ctx.fill();
        ctx.strokeStyle = '#4a3422';
        ctx.stroke();
      } else if (t === 'water') {
        poly(ctx, pts);
        ctx.fillStyle = '#284a72';
        ctx.fill();
        const w = Math.sin(view.time / 600 + x * 0.9) * 0.15;
        const a = project(x + 0.2, y + 0.45 + w);
        const b = project(x + 0.8, y + 0.45 + w);
        ctx.strokeStyle = 'rgba(160,200,240,0.45)';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      } else {
        poly(ctx, pts);
        ctx.fillStyle = hash(x, y) > 0.5 ? '#3e6431' : '#3a5e2e';
        ctx.fill();
      }
      if (t === 'manhole') {
        const c = project(x + 0.5, y + 0.5);
        ctx.fillStyle = '#2b2b30';
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, CW * 0.32, CH * 0.26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#6a6a74';
        ctx.stroke();
      }
      const key = `${x},${y}`;
      if (view.reachable.has(key)) {
        poly(ctx, pts);
        ctx.fillStyle = 'rgba(255,230,150,0.16)';
        ctx.fill();
      }
    }
  }
  // Walked path.
  for (const c of view.path) {
    const p = project(c.x + 0.5, c.y + 0.5);
    ctx.fillStyle = 'rgba(255,240,200,0.55)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDoors(ctx: CanvasRenderingContext2D, locks: GameState['locks']) {
  for (const d of DOORS) {
    const { x, y } = d.cell;
    const delta = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[d.dir];
    const c = project(x + 0.5, y + 0.5);
    const tip = project(x + 0.5 + delta[0]! * 0.45, y + 0.5 + delta[1]! * 0.45);
    const back = project(x + 0.5 - delta[0]! * 0.35, y + 0.5 - delta[1]! * 0.35);
    const ang = Math.atan2(tip.y - back.y, tip.x - back.x);
    const len = Math.hypot(tip.x - back.x, tip.y - back.y);
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(ang);
    ctx.fillStyle = locks[d.location] !== undefined ? '#5a7bd8' : '#e8544a';
    ctx.strokeStyle = '#3a1410';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(len * 0.5, 0);
    ctx.lineTo(0, -7);
    ctx.lineTo(0, -3);
    ctx.lineTo(-len * 0.5, -3);
    ctx.lineTo(-len * 0.5, 3);
    ctx.lineTo(0, 3);
    ctx.lineTo(0, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

interface Drawable {
  key: number;
  draw: () => void;
}

function blockFront(r: number, c: number) {
  const x0 = c * COL_STEP + 1;
  const vb = r * ROW_STEP + 1 + BLOCK_H;
  return { left: project(x0, vb), right: project(x0 + BLOCK_W, vb), x0, vb };
}

function drawTree(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.fillStyle = '#4a3020';
  ctx.fillRect(x - 1.5, y - 8 * s, 3, 8 * s);
  ctx.fillStyle = '#2f5a2a';
  ctx.beginPath();
  ctx.arc(x, y - 12 * s, 8 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f7436';
  ctx.beginPath();
  ctx.arc(x - 2 * s, y - 14 * s, 5 * s, 0, Math.PI * 2);
  ctx.fill();
}

function parkDrawables(r: number, c: number, ctx: CanvasRenderingContext2D): Drawable[] {
  const x0 = c * COL_STEP + 1;
  const y0 = r * ROW_STEP + 1;
  const out: Drawable[] = [];
  out.push({
    key: y0 - 0.5,
    draw: () => {
      // Winding path and pond.
      ctx.strokeStyle = '#b49a6a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      const a = project(x0 - 0.2, y0 + 1.5);
      const m = project(x0 + 2.5, y0 + 0.8);
      const b = project(x0 + 2.5, y0 - 0.2);
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(m.x, m.y + 20, b.x, b.y);
      ctx.stroke();
      const p = project(x0 + 4.4, y0 + 2);
      ctx.fillStyle = '#3d6c9a';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 24, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    },
  });
  for (let i = 0; i < 7; i++) {
    const u = x0 + 0.5 + hash(i, 7) * (BLOCK_W - 1);
    const v = y0 + 0.4 + hash(i, 13) * (BLOCK_H - 0.6);
    out.push({ key: v, draw: () => { const p = project(u, v); drawTree(ctx, p.x, p.y, 1); } });
  }
  return out;
}

export function render(
  ctx: CanvasRenderingContext2D,
  assets: Assets,
  state: GameState,
  figures: Figure[],
  view: View,
) {
  const { canvas } = ctx;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#24381f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.zoom, 0, 0, view.zoom, -view.camX * view.zoom, -view.camY * view.zoom);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  drawGround(ctx, view);
  drawDoors(ctx, state.locks);

  const drawables: Drawable[] = [];
  BLOCKS.forEach((row, r) =>
    row.forEach((content, c) => {
      if (content === 'park') {
        drawables.push(...parkDrawables(r, c, ctx));
        return;
      }
      if (content === 'grass') {
        const x0 = c * COL_STEP + 1;
        const y0 = r * ROW_STEP + 1;
        for (let i = 0; i < 4; i++) {
          const u = x0 + 0.6 + hash(r * 9 + i, c) * (BLOCK_W - 1.2);
          const v = y0 + 0.5 + hash(c * 5 + i, r) * (BLOCK_H - 0.8);
          drawables.push({ key: v, draw: () => { const p = project(u, v); drawTree(ctx, p.x, p.y, 1.1); } });
        }
        return;
      }
      const imgKey = (BLOCK_BUILDING[content] ?? content) as BuildingImage;
      const img = assets.buildings[imgKey];
      if (!img) return;
      const front = blockFront(r, c);
      const blockPx = front.right.x - front.left.x;
      const scale = Math.min(1.12, (blockPx * 1.02) / img.width);
      const w = img.width * scale;
      const h = img.height * scale;
      const x = front.left.x + (blockPx - w * 0.8) / 2;
      const y = front.left.y - h + 2;
      drawables.push({
        key: front.vb - 0.5,
        draw: () => {
          // Fade buildings that hide a figure standing behind them.
          const hides = figures.some((f) => {
            if (f.v >= front.vb - 0.5) return false;
            const p = project(f.u + 0.5, f.v + 0.5);
            return p.x > x && p.x < x + w && p.y > y && p.y - SPRITE_H * SPRITE_SCALE < y + h;
          });
          ctx.globalAlpha = hides ? 0.45 : 1;
          ctx.drawImage(img, x, y, w, h);
          ctx.globalAlpha = 1;
          const loc = content as LocationId;
          const owner = state.locks[loc];
          if (owner !== undefined) drawLockBadge(ctx, x + w * 0.4, y + 8, initialsOf(state, owner));
        },
      });
    }),
  );

  const byCell = new Map<string, number>();
  for (const f of figures) {
    const k = `${Math.round(f.u)},${Math.round(f.v)}`;
    const n = byCell.get(k) ?? 0;
    byCell.set(k, n + 1);
    const offset = [0, 15, -15, 30][n] ?? 0;
    drawables.push({ key: f.v + 0.6 + (f.active ? 0.01 : 0), draw: () => drawFigure(ctx, assets, f, view.time, offset) });
  }

  drawables.sort((a, b) => a.key - b.key).forEach((d) => d.draw());
}

function initialsOf(state: GameState, player: number): string {
  return INITIALS[state.players[player]!.character];
}

export const INITIALS: Record<CharacterId, string> = { holmes: 'SH', watson: 'JW', lestrade: 'LS', adler: 'IA' };

function drawLockBadge(ctx: CanvasRenderingContext2D, x: number, y: number, label: string) {
  ctx.fillStyle = '#2a3f8a';
  ctx.strokeStyle = '#d8c070';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 9);
  ctx.lineTo(x + 9, y - 5);
  ctx.lineTo(x + 7, y + 7);
  ctx.lineTo(x, y + 11);
  ctx.lineTo(x - 7, y + 7);
  ctx.lineTo(x - 9, y - 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f0e0b0';
  ctx.font = '9px VT323, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, x, y + 4);
}

function drawFigure(ctx: CanvasRenderingContext2D, assets: Assets, f: Figure, time: number, offset: number) {
  const img = assets.sprites[f.character];
  const p = project(f.u + 0.5, f.v + 0.5);
  const px = p.x + offset;
  const py = p.y + 4;
  const frame = f.walking ? 1 + (Math.floor(time / 120) % 2) : 0;
  const w = SPRITE_W * SPRITE_SCALE;
  const h = SPRITE_H * SPRITE_SCALE;

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(px, py, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  if (f.active) {
    ctx.strokeStyle = 'rgba(255,230,140,0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(px, py, 10, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.drawImage(img, frame * SPRITE_W, SPRITE_ROW[f.dir] * SPRITE_H, SPRITE_W, SPRITE_H, px - w / 2, py - h + 1, w, h);

  // Initials tag, so players never depend on colour alone.
  ctx.font = '10px VT323, monospace';
  ctx.textAlign = 'center';
  const tw = 14;
  ctx.fillStyle = f.active ? '#f3dc8c' : 'rgba(20,16,12,0.8)';
  ctx.fillRect(px - tw / 2, py + 3, tw, 9);
  ctx.fillStyle = f.active ? '#1a120a' : '#e8dcc0';
  ctx.fillText(f.initials, px, py + 10);
}
