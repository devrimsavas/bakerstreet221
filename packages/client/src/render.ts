import {
  BLOCKS,
  BLOCK_H,
  BLOCK_W,
  COL_STEP,
  DOORS,
  MANHOLES,
  MAP_H,
  MAP_W,
  ROW_STEP,
  doorsOf,
  type Cell,
  type CharacterId,
  type Dir,
  type GameState,
  type LocationId,
} from '@bakerstreet/engine';
import type { Assets, BuildingImage, DecorId, TextureId } from './assets';

// ------------------------------------------------------------------ projection

/** World pixels per logical cell, and horizontal shift per row (oblique view). */
export const CW = 64;
export const CH = 56;
export const SHEAR = 40;
/** Extra logical cells drawn around the playable map (woods). */
export const MARGIN = 4;
/** What surrounds the playable map: the rest of London, or the old woods. */
const OUTSKIRTS: 'city' | 'woods' = 'woods';

/** Blocks of the street grid continued beyond the map, for the city outskirts. */
function outskirtBlocks(): { x0: number; y0: number; seed: number; low: boolean }[] {
  const out: { x0: number; y0: number; seed: number; low: boolean }[] = [];
  for (let r = -3; r <= 7; r++)
    for (let c = -3; c <= 6; c++) {
      const inside = r >= 0 && r < BLOCKS.length && c >= 0 && c < BLOCKS[0]!.length;
      if (inside) continue;
      const y0 = r * ROW_STEP + 1;
      // Only blocks whose whole frontage sits inside the drawn world.
      if (y0 < -MARGIN || y0 + BLOCK_H > MAP_H + MARGIN - 0.3) continue;
      // The row just south of the map stays low: tall houses there would stand over the bottom street.
      out.push({ x0: c * COL_STEP + 1, y0: r * ROW_STEP + 1, seed: 1000 + (r + 3) * 20 + c + 4, low: r === BLOCKS.length });
    }
  return out;
}

const OX = MARGIN * CW + (MAP_H + MARGIN) * SHEAR;
const OY = MARGIN * CH;
export const WORLD_W = (MAP_W + 2 * MARGIN) * CW + (MAP_H + 2 * MARGIN) * SHEAR;
export const WORLD_H = (MAP_H + 2 * MARGIN) * CH;

/** Logical point (u along streets, v down) to world pixels. */
export function project(u: number, v: number): { x: number; y: number } {
  return { x: OX + u * CW - v * SHEAR, y: OY + v * CH };
}

/** Puts the context into logical coordinates. */
function toLogical(ctx: CanvasRenderingContext2D) {
  ctx.transform(CW, 0, -SHEAR, CH, OX, OY);
}

// ------------------------------------------------------------------ sprites

export const SPRITE_W = 80;
export const SPRITE_H = 128;
const FIGURE_SCALE = 0.56;
const SPRITE_ROW: Record<Dir, number> = { down: 0, up: 1, left: 2, right: 3 };

/** Common scale for every building, so doors and windows match in size. */
const BUILDING_SCALE = 0.6;

/** Drawn height in world pixels for each decoration. */
const DECOR_H: Record<DecorId, number> = {
  tree_oak: 108, tree_willow: 122, tree_plane: 116, tree_young: 80,
  bush_round: 38, hedge: 30, bush_wild: 42, bush_flower: 36,
  lamp: 100, lamp_double: 100, bench: 38, pillarbox: 46,
  fence_picket: 30, railing: 32, flowerbed: 26, tallgrass: 26,
  grave_1: 40, grave_2: 46, grave_flat: 28, grave_cross: 46,
  tree_chestnut: 110, tree_birch: 116, tree_poplar: 124, tree_yew: 100, tree_lime: 110, tree_plane2: 118,
  tree_pine: 118, tree_cherry: 88, tree_autumn: 108, tree_holly: 92, topiary_cone: 54, topiary_ball: 48,
  stump: 24, ferns: 26, bush_lilac: 40, hedge_box: 24,
  bridge: 0, embankment: 60, pier: 70, mooring_post: 44, rowboat: 30, barge: 110,
  barrels: 52, crates: 50, stairs: 60, river_lamp: 100, bollard: 26,
};

export interface Figure {
  player: number;
  character: CharacterId;
  /** Logical cell position, fractional while walking. */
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
  /** Atmosphere: drifting fog, rain, and night with lit gas lamps. */
  weather?: 'clear' | 'fog' | 'rain';
  night?: boolean;
}

export const INITIALS: Record<CharacterId, string> = { holmes: 'SH', watson: 'JW', lestrade: 'LS', adler: 'IA' };

// ------------------------------------------------------------------ static scene

interface Placed {
  kind: 'building' | 'decor';
  id?: DecorId;
  /** Outskirts: drawn darker and duller so the playable streets stand out. */
  dim?: boolean;
  img: HTMLImageElement;
  /** Bottom-centre anchor in logical units. */
  u: number;
  v: number;
  w: number;
  h: number;
  flip?: boolean;
  location?: LocationId;
}

function rand(a: number, b: number, c = 0): number {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const RIVER_V0 = 3 * ROW_STEP;
const RIVER_V1 = RIVER_V0 + 1;
const RIVER_U0 = 3 * COL_STEP + 1;
const BRIDGE_U = 4 * COL_STEP;

class SceneBuilder {
  items: Placed[] = [];
  constructor(readonly a: Assets) {}

  decor(id: DecorId, u: number, v: number, opts: { h?: number; flip?: boolean } = {}) {
    const img = this.a.decor[id];
    const h = opts.h ?? DECOR_H[id];
    const w = (img.width / img.height) * h;
    this.items.push({ kind: 'decor', id, img, u, v, w, h, flip: opts.flip });
  }

  /** Places a building with its facade centred on logical u; returns its u-extent. */
  building(id: BuildingImage, uCentre: number, v: number, location?: LocationId, dim = false): [number, number] {
    const img = this.a.buildings[id];
    const w = img.width * BUILDING_SCALE;
    const h = img.height * BUILDING_SCALE;
    // About 80% of the sprite is the facade; the rest is the receding side wall.
    const facade = (w * 0.8) / CW;
    const u0 = uCentre - facade / 2;
    this.items.push({ kind: 'building', img, u: u0 + w / CW / 2, v, w, h, location, dim });
    return [u0, u0 + w / CW];
  }

  tree(u: number, v: number, seed: number) {
    const kinds: DecorId[] = [
      'tree_oak', 'tree_plane', 'tree_willow', 'tree_young', 'tree_chestnut', 'tree_birch', 'tree_poplar',
      'tree_yew', 'tree_lime', 'tree_plane2', 'tree_pine', 'tree_cherry', 'tree_autumn', 'tree_holly',
    ];
    const k = kinds[Math.floor(rand(seed, 3) * kinds.length)]!;
    this.decor(k, u, v, { h: DECOR_H[k] * (0.8 + rand(seed, 9) * 0.35), flip: rand(seed, 5) > 0.5 });
  }

  bush(u: number, v: number, seed: number) {
    const kinds: DecorId[] = ['bush_round', 'bush_wild', 'bush_flower', 'bush_lilac', 'ferns', 'bush_round', 'stump'];
    this.decor(kinds[Math.floor(rand(seed, 7) * kinds.length)]!, u, v, { flip: rand(seed, 2) > 0.5 });
  }
}

function buildScene(a: Assets): Placed[] {
  const s = new SceneBuilder(a);

  BLOCKS.forEach((row, r) =>
    row.forEach((content, c) => {
      const x0 = c * COL_STEP + 1;
      const y0 = r * ROW_STEP + 1;
      const x1 = x0 + BLOCK_W;
      const front = y0 + BLOCK_H - 0.22;
      const seed = r * 10 + c;

      if (content === 'grass' && r === 0) {
        // Churchyard.
        const g: DecorId[] = ['grave_1', 'grave_2', 'grave_cross', 'grave_flat'];
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 3; j++)
            s.decor(g[Math.floor(rand(i, j, 4) * 4)]!, x0 + 1.1 + i * 1.1 + rand(i, j) * 0.2, y0 + 0.9 + j * 0.75);
        s.tree(x0 + 0.4, y0 + 0.5, 101);
        s.tree(x1 - 0.4, y0 + 0.6, 102);
        for (let u = x0 + 0.5; u < x1 - 0.3; u += 1.45) s.decor('railing', u + 0.6, front + 0.12);
        return;
      }
      if (content === 'grass') {
        // Small garden square.
        s.tree(x0 + 1.0, y0 + 0.7, 201);
        s.tree(x0 + 3.2, y0 + 0.5, 202);
        s.tree(x1 - 0.8, y0 + 0.9, 203);
        s.decor('flowerbed', x0 + 2.2, y0 + 1.9);
        s.decor('flowerbed', x0 + 4.4, y0 + 2.1);
        s.decor('bench', x0 + 3.3, y0 + 2.6);
        s.bush(x0 + 0.6, front, 204);
        s.bush(x1 - 0.5, front, 205);
        s.decor('lamp', x0 + 1.4, front + 0.1);
        return;
      }
      if (content === 'park') {
        const trees: [number, number][] = [[0.6, 0.4], [1.4, 0.3], [4.5, 0.35], [5.5, 0.6], [5.6, 1.6], [0.5, 2.5], [3.4, 2.7], [4.6, 2.8]];
        trees.forEach(([du, dv], i) => s.tree(x0 + du, y0 + dv, 300 + i));
        s.bush(x0 + 2.0, y0 + 0.5, 310);
        s.bush(x0 + 5.4, y0 + 2.5, 311);
        s.bush(x0 + 0.9, y0 + 1.6, 312);
        s.decor('bench', x0 + 2.6, y0 + 2.0);
        s.decor('bench', x0 + 1.4, y0 + 1.0);
        s.decor('lamp_double', x0 + 3.0, y0 + 1.1);
        s.decor('lamp', x0 + 0.9, y0 + 2.2);
        s.decor('tallgrass', x0 + 4.0, y0 + 2.1);
        return;
      }
      if (content === 'dock') {
        s.building('dock', x0 + 4.2, front, 'dock');
        s.decor('barrels', x0 + 1.0, y0 + 1.0);
        s.decor('crates', x0 + 1.9, y0 + 0.8);
        s.decor('bollard', x0 + 0.6, y0 + 0.3);
        s.decor('bollard', x0 + 2.6, y0 + 0.3);
        s.decor('mooring_post', x0 + 1.6, y0 + 0.35);
        s.decor('barrels', x0 + 1.5, y0 + 2.3, { h: 44 });
        s.decor('river_lamp', x0 + 0.3, front + 0.1);
        return;
      }

      // A building block.
      const main = (content === 'filler' ? 'filler_terrace' : content) as BuildingImage;
      const loc =
        content === 'filler' || content === 'postoffice' || content === 'station' ? undefined : (content as LocationId);
      const bottomDoor = loc ? doorsOf(loc).find((d) => d.dir === 'up') : undefined;
      const centre = bottomDoor ? bottomDoor.cell.x + 0.5 : x0 + BLOCK_W / 2;
      const [b0, b1] = s.building(main, centre, front, loc);

      // Neighbouring houses fill the street front.
      const fillers: BuildingImage[] = ['filler_stucco', 'filler_shuttered', 'filler_terrace'];
      const filler = fillers[Math.floor(rand(seed, 11) * fillers.length)]!;
      const fw = ((a.buildings[filler].width * BUILDING_SCALE) / CW) * 0.8;
      if (x1 - b1 > fw + 0.15) s.building(filler, b1 + fw / 2 + 0.1, front);
      else if (x1 - b1 > 0.8) s.bush(x1 - 0.45, front, seed + 50);
      const other = fillers[(seed + 1) % 3]!;
      const ow = ((a.buildings[other].width * BUILDING_SCALE) / CW) * 0.8;
      if (b0 - x0 > ow + 0.15) s.building(other, b0 - ow / 2 - 0.25, front);
      else if (b0 - x0 > 0.8) s.bush(x0 + 0.45, front, seed + 60);

      // Back gardens behind the houses.
      s.decor('flowerbed', x0 + 1.2 + rand(seed, 21) * 3.5, y0 + 2.0, { h: 22 });
      if (rand(seed, 22) > 0.4) s.decor(rand(seed, 23) > 0.5 ? 'bush_lilac' : 'bush_flower', x0 + 0.8 + rand(seed, 24) * 4.4, y0 + 0.9);
      if (rand(seed, 25) > 0.5) s.decor('tree_young', x0 + 0.6 + rand(seed, 26) * 4.8, y0 + 0.5);
      if (content === 'postoffice') s.decor('pillarbox', centre + 1.8, front + 0.15);
      if (content === 'bakerstreet') s.decor('fence_picket', x0 + 0.7, front + 0.15);
      if (content === 'bank' || content === 'museum' || content === 'scotlandyard') {
        s.decor('topiary_cone', b0 + 0.25, front + 0.12);
        s.decor('topiary_ball', b1 - 0.6, front + 0.12);
      }
      if (content === 'hotel') s.decor('hedge_box', b1 + 0.2, front + 0.1);
      if ((r + c) % 2 === 0) s.decor('lamp', x0 + 0.15, front + 0.18);
    }),
  );

  // River banks.
  for (let u = RIVER_U0 + 0.1; u < MAP_W + MARGIN; u += 3.1) {
    if (u > BRIDGE_U - 3.2 && u < BRIDGE_U + 0.9) continue;
    s.decor('embankment', u + 1.55, RIVER_V0 + 0.18, { h: 52 });
  }
  for (let u = RIVER_U0 + 0.2; u < MAP_W + MARGIN; u += 1.45) {
    if (u > BRIDGE_U - 1.4 && u < BRIDGE_U + 1.1) continue;
    s.decor('railing', u + 0.7, RIVER_V1 + 0.06, { h: 26 });
  }
  s.decor('pier', RIVER_U0 + 1.9, RIVER_V1 + 0.12, { h: 62 });
  s.decor('rowboat', RIVER_U0 + 4.3, RIVER_V0 + 0.75);
  s.decor('barge', BRIDGE_U + 3.4, RIVER_V0 + 0.85, { h: 96 });
  s.decor('rowboat', BRIDGE_U + 6.0, RIVER_V0 + 0.7, { flip: true });

  if (OUTSKIRTS === 'city') {
    // The rest of London: terraces along every block front, a few lamps and street trees.
    const fillers: BuildingImage[] = ['filler_stucco', 'filler_shuttered', 'filler_terrace'];
    for (const b of outskirtBlocks()) {
      const front = b.y0 + BLOCK_H - 0.22;
      let u = b.x0 + 0.1;
      let k = 0;
      while (!b.low) {
        const f = fillers[Math.floor(rand(b.seed, k, 31) * fillers.length)]!;
        const fw = ((s.a.buildings[f].width * BUILDING_SCALE) / CW) * 0.8;
        if (u + fw > b.x0 + BLOCK_W + 0.1) break;
        s.building(f, u + fw / 2, front, undefined, true);
        u += fw + 0.05;
        k++;
      }
      if (rand(b.seed, 33) > 0.5) s.decor('lamp', b.x0 + 0.15, front + 0.18);
      if (rand(b.seed, 34) > 0.65) s.decor('tree_young', b.x0 + BLOCK_W - 0.3, front + 0.2);
    }
    return s.items;
  }

  // Woods around the map, filling the whole visible world.
  const firstWood = s.items.length;
  let n = 0;
  for (let v = -MARGIN + 0.4; v < MAP_H + MARGIN + 0.4; v += 0.85) {
    const uMin = (v * SHEAR - OX) / CW - 1;
    const uMax = (WORLD_W - OX + v * SHEAR) / CW + 1;
    for (let u = uMin; u < uMax; u += 1.05) {
      const nearX = u > -1.1 && u < MAP_W + 0.9;
      const nearY = v > -0.6 && v < MAP_H + 0.4;
      const inRiver = u > MAP_W && v > RIVER_V0 - 0.6 && v < RIVER_V1 + 0.9;
      if ((nearX && nearY) || inRiver) continue;
      n++;
      if (rand(n, 1) < 0.5) continue;
      const du = (rand(n, 2) - 0.5) * 0.6;
      const dv = (rand(n, 3) - 0.5) * 0.4;
      // Just south of the map only low shrubs, so the bottom street stays visible.
      const southBand = v > MAP_H && v < MAP_H + 2.2 && u > -1 && u < MAP_W + 1;
      if (southBand) {
        if (rand(n, 6) < 0.5) s.bush(u + du, v + dv, n);
        else s.decor(rand(n, 8) < 0.5 ? 'tallgrass' : 'flowerbed', u + du, v + dv);
      } else if (rand(n, 4) < 0.22) s.bush(u + du, v + dv, n);
      else s.tree(u + du, v + dv, n);
    }
  }
  // Muted, so the woods frame the city without shouting green.
  for (const p of s.items.slice(firstWood)) p.dim = true;
  return s.items;
}

// ------------------------------------------------------------------ ground (cached)

/** Muted copy of a texture, so lawns stay calm under the bright grade. */
const muted = new Map<HTMLImageElement, HTMLCanvasElement>();
function mute(img: HTMLImageElement): HTMLCanvasElement {
  let c = muted.get(img);
  if (!c) {
    c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext('2d')!;
    g.filter = 'saturate(0.55) brightness(0.9)';
    g.drawImage(img, 0, 0);
    muted.set(img, c);
  }
  return c;
}

/** Darker, duller copy of a sprite for the outskirts, made once (a per-frame filter is too slow). */
const dimCache = new Map<CanvasImageSource, HTMLCanvasElement>();
function dimmed(img: HTMLImageElement | HTMLCanvasElement): HTMLCanvasElement {
  let c = dimCache.get(img);
  if (!c) {
    c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext('2d')!;
    g.filter = 'brightness(0.8) saturate(0.5)';
    g.drawImage(img, 0, 0);
    dimCache.set(img, c);
  }
  return c;
}

function pattern(ctx: CanvasRenderingContext2D, img: HTMLImageElement | HTMLCanvasElement, cells: number): CanvasPattern {
  const p = ctx.createPattern(img, 'repeat')!;
  const k = cells / img.width;
  p.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0]));
  return p;
}

function buildGround(a: Assets): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(WORLD_W);
  cv.height = Math.ceil(WORLD_H);
  const g = cv.getContext('2d')!;
  toLogical(g);
  const tex = (t: TextureId, cells: number) =>
    pattern(g, t === 'grass' ? mute(a.textures[t]) : a.textures[t], cells);

  if (OUTSKIRTS === 'city') {
    // Streets and pavements of the surrounding city, darker than the playable map.
    g.fillStyle = tex('cobble', 2.6);
    g.fillRect(-60, -MARGIN - 20, MAP_W + 120, MAP_H + 2 * MARGIN + 40);
    for (const b of outskirtBlocks()) {
      g.fillStyle = tex('slabs', 2.2);
      g.fillRect(b.x0, b.y0, BLOCK_W, BLOCK_H);
      g.fillStyle = tex(!b.low && rand(b.seed, 35) > 0.5 ? 'dirt' : 'slabs', 1.8);
      g.fillRect(b.x0 + 0.3, b.y0 + 0.24, BLOCK_W - 0.6, BLOCK_H - 0.9);
    }
    g.fillStyle = 'rgba(18,14,10,0.42)';
    g.fillRect(-60, -MARGIN - 20, MAP_W + 120, MAP_H + 2 * MARGIN + 40);
  } else {
  // Lawn outside the city, darkened so the streets read first.
  g.fillStyle = tex('grass', 3.2);
  g.fillRect(-60, -MARGIN - 20, MAP_W + 120, MAP_H + 2 * MARGIN + 40);
  g.fillStyle = 'rgba(30,22,10,0.38)';
  g.fillRect(-60, -MARGIN - 20, MAP_W + 120, MAP_H + 2 * MARGIN + 40);
  // Scattered dirt and wildflower patches in the woods.
  for (let i = 0; i < 160; i++) {
    const u = -MARGIN + rand(i, 41) * (MAP_W + 2 * MARGIN);
    const v = -MARGIN + rand(i, 42) * (MAP_H + 2 * MARGIN);
    if (u > -0.5 && u < MAP_W + 0.5 && v > -0.5 && v < MAP_H + 0.5) continue;
    g.fillStyle = 'rgba(110,84,50,0.28)';
    g.beginPath();
    g.ellipse(u, v, 0.4 + rand(i, 44) * 0.6, 0.25 + rand(i, 45) * 0.3, 0, 0, Math.PI * 2);
    g.fill();
  }
  }
  g.fillStyle = tex('cobble', 2.6);
  g.fillRect(0, 0, MAP_W, MAP_H);

  // Each block gets its own ground: gardens, yards, gravel.
  const yard = (x: number, y: number, w: number, h: number, kind: 'gravel' | 'flags' | 'garden', seed: number) => {
    if (kind === 'gravel') {
      g.fillStyle = tex('dirt', 2);
      g.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(200,180,140,0.18)';
      g.fillRect(x, y, w, h);
    } else if (kind === 'flags') {
      g.fillStyle = tex('slabs', 1.6);
      g.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(90,70,50,0.18)';
      g.fillRect(x, y, w, h);
    } else {
      g.fillStyle = tex('grass', 3.2);
      g.fillRect(x, y, w, h);
    }
  };

  BLOCKS.forEach((row, r) =>
    row.forEach((content, c) => {
      const x0 = c * COL_STEP + 1;
      const y0 = r * ROW_STEP + 1;
      const seed = r * 10 + c;
      // Pavement ring and kerb.
      g.fillStyle = tex('slabs', 2.2);
      g.fillRect(x0, y0, BLOCK_W, BLOCK_H);
      const ix = x0 + 0.3;
      const iy = y0 + 0.24;
      const iw = BLOCK_W - 0.6;
      const ih = BLOCK_H - 0.48;
      if (content === 'park' || content === 'grass') {
        g.fillStyle = tex('grass', 3.2);
        g.fillRect(ix, iy, iw, ih);
        if (content === 'grass' && r === 0) {
          g.fillStyle = 'rgba(60,50,30,0.22)';
          g.fillRect(ix, iy, iw, ih);
        }
      } else if (content !== 'dock') {
        // Back yards behind the street front, a garden strip in front.
        const kinds = ['gravel', 'flags', 'garden'] as const;
        const third = iw / 3;
        for (let k = 0; k < 3; k++) yard(ix + k * third, iy, third, ih * 0.55, kinds[(seed + k) % 3]!, seed * 3 + k);
        yard(ix, iy + ih * 0.55, iw, ih * 0.45, 'garden', seed + 90);
        // Low garden walls between the yards.
        g.strokeStyle = 'rgba(120,90,60,0.85)';
        g.lineWidth = 0.06;
        for (let k = 1; k < 3; k++) {
          g.beginPath();
          g.moveTo(ix + k * third, iy);
          g.lineTo(ix + k * third, iy + ih * 0.55);
          g.stroke();
        }
      }
      g.strokeStyle = 'rgba(40,34,28,0.75)';
      g.lineWidth = 0.05;
      g.strokeRect(x0, y0, BLOCK_W, BLOCK_H);
      g.strokeStyle = 'rgba(230,220,200,0.35)';
      g.lineWidth = 0.025;
      g.strokeRect(x0 + 0.04, y0 + 0.04, BLOCK_W - 0.08, BLOCK_H - 0.08);

      if (content === 'park') {
        g.strokeStyle = tex('dirt', 2);
        g.lineCap = 'round';
        g.lineWidth = 0.55;
        g.beginPath();
        g.moveTo(x0 + 2.5, y0 - 0.2);
        g.bezierCurveTo(x0 + 2.8, y0 + 1.4, x0 + 0.9, y0 + 0.4, x0 - 0.2, y0 + 1.5);
        g.stroke();
        const pond = g.createRadialGradient(x0 + 4.4, y0 + 1.55, 0.1, x0 + 4.4, y0 + 1.55, 1);
        pond.addColorStop(0, '#3f78a8');
        pond.addColorStop(1, '#1f4268');
        g.fillStyle = pond;
        g.beginPath();
        g.ellipse(x0 + 4.4, y0 + 1.55, 0.95, 0.55, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = 'rgba(120,100,70,0.8)';
        g.lineWidth = 0.08;
        g.stroke();
      }
    }),
  );

  // The Thames: deep in the middle, muddy at the banks.
  const water = g.createLinearGradient(0, RIVER_V0, 0, RIVER_V1 + 0.1);
  water.addColorStop(0, '#2a3b48');
  water.addColorStop(0.18, '#1b3552');
  water.addColorStop(0.55, '#16304f');
  water.addColorStop(0.85, '#22476b');
  water.addColorStop(1, '#3a5368');
  g.fillStyle = water;
  g.fillRect(RIVER_U0, RIVER_V0 + 0.05, MAP_W + MARGIN - RIVER_U0 + 3, 1.0);
  // Stone quay edges.
  for (const [v, h] of [[RIVER_V0 + 0.02, 0.07], [RIVER_V1 - 0.03, 0.08]] as const) {
    g.fillStyle = '#6f6658';
    g.fillRect(RIVER_U0, v, MAP_W + MARGIN - RIVER_U0 + 3, h);
    g.strokeStyle = 'rgba(30,26,20,0.6)';
    g.lineWidth = 0.012;
    for (let u = RIVER_U0; u < MAP_W + MARGIN + 3; u += 0.35) {
      g.beginPath();
      g.moveTo(u, v);
      g.lineTo(u, v + h);
      g.stroke();
    }
  }
  // Bridge deck.
  g.fillStyle = '#6b4a2c';
  g.fillRect(BRIDGE_U + 0.06, RIVER_V0 - 0.1, 0.88, 1.25);
  g.strokeStyle = 'rgba(40,24,12,0.7)';
  g.lineWidth = 0.025;
  for (let v = RIVER_V0 - 0.1; v < RIVER_V1 + 0.15; v += 0.12) {
    g.beginPath();
    g.moveTo(BRIDGE_U + 0.06, v);
    g.lineTo(BRIDGE_U + 0.94, v);
    g.stroke();
  }

  // Manholes.
  for (const m of MANHOLES) {
    g.fillStyle = '#26282e';
    g.beginPath();
    g.ellipse(m.cell.x + 0.5, m.cell.y + 0.5, 0.34, 0.3, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#7a7c86';
    g.lineWidth = 0.05;
    g.stroke();
    g.strokeStyle = 'rgba(140,140,150,0.6)';
    g.lineWidth = 0.025;
    for (let i = -2; i <= 2; i++) {
      g.beginPath();
      g.moveTo(m.cell.x + 0.5 + i * 0.1, m.cell.y + 0.25);
      g.lineTo(m.cell.x + 0.5 + i * 0.1, m.cell.y + 0.75);
      g.stroke();
    }
  }
  return cv;
}

// ------------------------------------------------------------------ renderer

type DrawItem = { key: number; draw: () => void };

export class Renderer {
  private ground: HTMLCanvasElement;
  private scene: Placed[];

  constructor(private a: Assets) {
    this.ground = buildGround(a);
    this.scene = buildScene(a);
  }

  draw(ctx: CanvasRenderingContext2D, state: GameState, figures: Figure[], view: View) {
    const { canvas } = ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#17120d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.zoom, 0, 0, view.zoom, -view.camX * view.zoom, -view.camY * view.zoom);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(this.ground, 0, 0);

    // Water sparkle, highlights and door arrows are painted on the ground plane.
    ctx.save();
    toLogical(ctx);
    this.drawWater(ctx, view.time);
    this.drawHighlights(ctx, view);
    this.drawDoors(ctx, state);
    ctx.restore();

    // Depth-sorted objects.
    const list: DrawItem[] = [];
    for (const p of this.scene) list.push({ key: p.v, draw: () => this.drawPlaced(ctx, p, figures, state) });
    this.bridgeRails(list, ctx);
    const stack = new Map<string, number>();
    for (const f of figures) {
      const k = `${Math.round(f.u)},${Math.round(f.v)}`;
      const n = stack.get(k) ?? 0;
      stack.set(k, n + 1);
      const offset = [0, 18, -18, 36][n] ?? 0;
      list.push({ key: f.v + 0.72 + (f.active ? 0.001 : 0), draw: () => this.drawFigure(ctx, f, view.time, offset) });
    }
    list.sort((p, q) => p.key - q.key).forEach((d) => d.draw());
    this.grade(ctx);
    if (view.night) this.drawNight(ctx, view, figures);
    if (view.weather === 'fog') this.drawFog(ctx, view);
    if (view.weather === 'rain') this.drawRain(ctx, view);
  }

  // ---------------------------------------------------------------- atmosphere

  private lamps: { u: number; v: number; h: number }[] | null = null;

  /** Night: the city sinks into blue dark and every gas lamp throws a warm pool of light. */
  private drawNight(ctx: CanvasRenderingContext2D, view: View, figures: Figure[]) {
    const { width: w, height: h } = ctx.canvas;
    this.lamps ??= this.scene
      .filter((p) => p.id === 'lamp' || p.id === 'lamp_double' || p.id === 'river_lamp')
      .map((p) => ({ u: p.u, v: p.v, h: p.h }));
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgb(70,78,120)';
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    const flicker = (i: number) => 0.92 + 0.08 * Math.sin(view.time / 180 + i * 2.3) * Math.sin(view.time / 67 + i);
    this.lamps.forEach((l, i) => {
      const base = project(l.u, l.v);
      const sx = (base.x - view.camX) * view.zoom;
      const sy = (base.y - view.camY) * view.zoom;
      const r = 150 * view.zoom;
      if (sx < -r || sy < -r * 2 || sx > w + r || sy > h + r) return;
      const k = flicker(i);
      // Pool of light on the cobbles.
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
      g.addColorStop(0, `rgba(255,170,70,${0.38 * k})`);
      g.addColorStop(0.5, `rgba(200,110,40,${0.14 * k})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(sx, sy, r, r * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      // The flame itself, at the top of the post.
      const fy = sy - l.h * 0.92 * view.zoom;
      const f = ctx.createRadialGradient(sx, fy, 0, sx, fy, 34 * view.zoom);
      f.addColorStop(0, `rgba(255,220,150,${0.9 * k})`);
      f.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = f;
      ctx.fillRect(sx - 40 * view.zoom, fy - 40 * view.zoom, 80 * view.zoom, 80 * view.zoom);
    });
    // Each detective carries a lantern; the one whose turn it is shines brightest.
    for (const f of figures) {
      const p = project(f.u + 0.5, f.v + 0.6);
      const sx = (p.x - view.camX) * view.zoom;
      const sy = (p.y - 30 - view.camY) * view.zoom;
      const r = (f.active ? 120 : 55) * view.zoom;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
      g.addColorStop(0, `rgba(255,190,110,${f.active ? 0.42 : 0.2})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
    }
    ctx.restore();
  }

  private fogTex: HTMLCanvasElement | null = null;
  private cloudTex: HTMLCanvasElement | null = null;

  /** A few separate, denser clouds on a large transparent sheet. */
  private makeClouds(): HTMLCanvasElement {
    const S = 1024;
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d')!;
    for (let k = 0; k < 4; k++) {
      const cx = (0.15 + 0.7 * rand(k, 21)) * S;
      const cy = (0.15 + 0.7 * rand(k, 22)) * S;
      // Each cloud is a cluster of overlapping puffs.
      for (let i = 0; i < 14; i++) {
        const x = cx + (rand(k, i, 23) - 0.5) * 260;
        const y = cy + (rand(k, i, 24) - 0.5) * 110;
        const r = 50 + rand(k, i, 25) * 90;
        for (const dx of [-S, 0, S])
          for (const dy of [-S, 0, S]) {
            const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
            gr.addColorStop(0, 'rgba(225,225,218,0.22)');
            gr.addColorStop(1, 'rgba(225,225,218,0)');
            g.fillStyle = gr;
            g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
          }
      }
    }
    return c;
  }

  /** A soft, tileable cloud texture, made once. */
  private makeFog(): HTMLCanvasElement {
    const S = 512;
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d')!;
    for (let i = 0; i < 34; i++) {
      const x = rand(i, 1) * S;
      const y = rand(i, 2) * S;
      const r = 60 + rand(i, 3) * 130;
      const a = 0.08 + rand(i, 4) * 0.16;
      // Draw each puff wrapped round all edges so the texture tiles without seams.
      for (const dx of [-S, 0, S])
        for (const dy of [-S, 0, S]) {
          const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
          gr.addColorStop(0, `rgba(215,215,205,${a})`);
          gr.addColorStop(1, 'rgba(215,215,205,0)');
          g.fillStyle = gr;
          g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
        }
    }
    return c;
  }

  /** London particular: two layers of fog drifting at different speeds. */
  private drawFog(ctx: CanvasRenderingContext2D, view: View) {
    const { width: w, height: h } = ctx.canvas;
    this.fogTex ??= this.makeFog();
    const tex = this.fogTex;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const layer = (scale: number, speed: number, alpha: number, parallax: number) => {
      // Stretched sideways so the fog lies in banks rather than round puffs.
      const sw = 512 * scale * 1.9;
      const sh = 512 * scale;
      const ox = -((view.time * speed + view.camX * view.zoom * parallax) % sw) - sw;
      const oy = -((view.time * speed * 0.15 + view.camY * view.zoom * parallax) % sh) - sh;
      ctx.globalAlpha = alpha;
      for (let x = ox; x < w; x += sw) for (let y = oy; y < h; y += sh) ctx.drawImage(tex, x, y, sw, sh);
    };
    layer(1.6, 0.018, 1, 0.5);
    layer(2.6, 0.03, 0.85, 0.85);
    // Here and there a thicker cloud drifts across.
    this.cloudTex ??= this.makeClouds();
    const cs = 1024 * 2.4;
    const cx = -((view.time * 0.045 + view.camX * view.zoom) % cs) - cs;
    const cy = -((view.camY * view.zoom) % cs) - cs;
    ctx.globalAlpha = 1;
    for (let x = cx; x < w; x += cs) for (let y = cy; y < h; y += cs) ctx.drawImage(this.cloudTex, x, y, cs, cs);
    ctx.globalAlpha = 1;
    // Fog thickens with distance at the top of the view.
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(190,190,182,0.2)');
    g.addColorStop(0.6, 'rgba(190,190,182,0.03)');
    g.addColorStop(1, 'rgba(190,190,182,0.08)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  /** Rain: a cold wet tint and slanting streaks. */
  private drawRain(ctx: CanvasRenderingContext2D, view: View) {
    const { width: w, height: h } = ctx.canvas;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgb(195,202,218)';
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
    const n = Math.round((w * h) / 16000);
    const len = h * 0.035;
    ctx.strokeStyle = 'rgba(205,215,235,0.32)';
    ctx.lineWidth = Math.max(1, w / 1600);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const speed = 0.9 + rand(i, 11) * 0.6;
      const x = (rand(i, 12) * (w + 200) + view.time * 0.25 * speed) % (w + 200) - 100;
      const y = (rand(i, 13) * (h + len) + view.time * 1.1 * speed) % (h + len) - len;
      ctx.moveTo(x, y);
      ctx.lineTo(x - len * 0.25, y + len);
    }
    ctx.stroke();
    ctx.restore();
  }

  /** Warm gaslit evening grade and a soft vignette over the whole view. */
  private grade(ctx: CanvasRenderingContext2D) {
    const { width: w, height: h } = ctx.canvas;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = 'rgba(255,175,100,0.22)';
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
    const v = ctx.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.35, w / 2, h * 0.45, Math.max(w, h) * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(10,6,2,0.42)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  private drawWater(ctx: CanvasRenderingContext2D, t: number) {
    const span = MAP_W + MARGIN - RIVER_U0 + 2;
    const onBridge = (u: number, w = 0) => u + w > BRIDGE_U - 0.05 && u < BRIDGE_U + 1.05;
    // Slow current: long soft ripples.
    for (let i = 0; i < 90; i++) {
      const u = RIVER_U0 + ((i * 1.913 + t / 2600) % span);
      const v = RIVER_V0 + 0.18 + ((i * 0.381) % 0.76);
      const w = 0.3 + 0.25 * (0.5 + 0.5 * Math.sin(t / 900 + i * 1.7));
      if (onBridge(u, w)) continue;
      const a = 0.18 + 0.22 * (0.5 + 0.5 * Math.sin(t / 500 + i));
      ctx.strokeStyle = `rgba(${150 + (i % 3) * 25},${190 + (i % 2) * 20},235,${a})`;
      ctx.lineWidth = 0.022;
      ctx.beginPath();
      ctx.moveTo(u, v);
      ctx.quadraticCurveTo(u + w / 2, v - 0.03, u + w, v);
      ctx.stroke();
    }
    // Gaslight reflections shimmering under the lamps on the banks.
    for (let k = 0; k < 9; k++) {
      const u = RIVER_U0 + 0.6 + k * 1.55;
      if (onBridge(u, 0.4)) continue;
      for (let j = 0; j < 4; j++) {
        const v = RIVER_V0 + 0.3 + j * 0.16;
        const jitter = Math.sin(t / 260 + k * 3 + j * 1.3) * 0.06;
        ctx.fillStyle = `rgba(255,205,120,${0.32 - j * 0.06})`;
        ctx.fillRect(u + jitter, v, 0.18 - j * 0.03, 0.035);
      }
    }
    // Wake around the bridge piers.
    ctx.strokeStyle = 'rgba(220,235,250,0.35)';
    ctx.lineWidth = 0.02;
    for (const side of [BRIDGE_U - 0.05, BRIDGE_U + 1.05]) {
      for (let j = 0; j < 3; j++) {
        const ph = ((t / 800 + j / 3) % 1) * 0.5;
        ctx.beginPath();
        ctx.moveTo(side + (side > BRIDGE_U ? ph : -ph), RIVER_V0 + 0.3);
        ctx.lineTo(side + (side > BRIDGE_U ? ph : -ph), RIVER_V1 - 0.2);
        ctx.stroke();
      }
    }
  }

  private drawHighlights(ctx: CanvasRenderingContext2D, view: View) {
    ctx.fillStyle = 'rgba(255,225,140,0.18)';
    for (const k of view.reachable) {
      const [x, y] = k.split(',').map(Number) as [number, number];
      ctx.fillRect(x + 0.04, y + 0.04, 0.92, 0.92);
    }
    ctx.fillStyle = 'rgba(255,240,200,0.7)';
    for (const c of view.path) {
      ctx.beginPath();
      ctx.ellipse(c.x + 0.5, c.y + 0.5, 0.08, 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** Arrows painted on the pavement, like the original. Blue when locked. */
  private drawDoors(ctx: CanvasRenderingContext2D, state: GameState) {
    for (const d of DOORS) {
      const angle = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }[d.dir];
      ctx.save();
      ctx.translate(d.cell.x + 0.5, d.cell.y + 0.5);
      ctx.rotate(angle);
      ctx.fillStyle = state.locks[d.location] !== undefined ? 'rgba(80,120,230,0.92)' : 'rgba(230,80,64,0.92)';
      ctx.strokeStyle = 'rgba(60,16,10,0.8)';
      ctx.lineWidth = 0.03;
      ctx.beginPath();
      ctx.moveTo(0.42, 0);
      ctx.lineTo(0.02, -0.3);
      ctx.lineTo(0.02, -0.12);
      ctx.lineTo(-0.38, -0.12);
      ctx.lineTo(-0.38, 0.12);
      ctx.lineTo(0.02, 0.12);
      ctx.lineTo(0.02, 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  private bridgeRails(list: DrawItem[], ctx: CanvasRenderingContext2D) {
    for (const side of [0.06, 0.94]) {
      list.push({
        key: side < 0.5 ? RIVER_V0 - 0.2 : RIVER_V1 + 0.3,
        draw: () => {
          const pts: { x: number; y: number }[] = [];
          for (let i = 0; i <= 12; i++) {
            const t = i / 12;
            const p = project(BRIDGE_U + side, RIVER_V0 - 0.1 + t * 1.25);
            pts.push({ x: p.x, y: p.y - 26 - Math.sin(t * Math.PI) * 8 });
          }
          ctx.strokeStyle = '#2a2a30';
          ctx.lineWidth = 3;
          ctx.beginPath();
          pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
          ctx.stroke();
          ctx.lineWidth = 1.5;
          for (let i = 0; i <= 12; i += 2) {
            const base = project(BRIDGE_U + side, RIVER_V0 - 0.1 + (i / 12) * 1.25);
            ctx.beginPath();
            ctx.moveTo(base.x, base.y);
            ctx.lineTo(pts[i]!.x, pts[i]!.y);
            ctx.stroke();
          }
          for (const end of [0, 12]) {
            const p = pts[end]!;
            ctx.fillStyle = '#9a948a';
            ctx.fillRect(p.x - 5, p.y - 6, 10, 32);
          }
        },
      });
    }
  }

  private drawPlaced(ctx: CanvasRenderingContext2D, p: Placed, figures: Figure[], state: GameState) {
    const b = project(p.u, p.v);
    const x = b.x - p.w / 2;
    const y = b.y - p.h;
    let alpha = 1;
    if (p.kind === 'building' || p.h > 90) {
      const hides = figures.some((f) => {
        if (f.v + 0.6 >= p.v) return false;
        const q = project(f.u + 0.5, f.v + 0.6);
        // Only when the figure's feet are inside the picture, not just its head behind a roof.
        return q.x > x + p.w * 0.05 && q.x < x + p.w * 0.95 && q.y > y + p.h * 0.25 && q.y < b.y;
      });
      if (hides) alpha = 0.5;
    }
    ctx.globalAlpha = alpha;
    const img = p.dim ? dimmed(p.img) : p.img;
    if (p.flip) {
      ctx.save();
      ctx.translate(x + p.w, y);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, p.w, p.h);
      ctx.restore();
    } else {
      ctx.drawImage(img, x, y, p.w, p.h);
    }
    ctx.globalAlpha = 1;
    if (p.location && state.locks[p.location] !== undefined) {
      const owner = state.players[state.locks[p.location]!]!;
      drawLockBadge(ctx, b.x - p.w * 0.1, y + 18, INITIALS[owner.character]);
    }
  }

  private drawFigure(ctx: CanvasRenderingContext2D, f: Figure, time: number, offset: number) {
    const img = this.a.sprites[f.character];
    const p = project(f.u + 0.5, f.v + 0.6);
    const px = p.x + offset;
    const py = p.y;
    const frame = f.walking ? 1 + (Math.floor(time / 140) % 2) : 0;
    const w = SPRITE_W * FIGURE_SCALE;
    const h = SPRITE_H * FIGURE_SCALE;

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(px, py - 2, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (f.active) {
      ctx.strokeStyle = 'rgba(255,224,130,0.95)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(px, py - 2, 17, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.drawImage(img, frame * SPRITE_W, SPRITE_ROW[f.dir] * SPRITE_H, SPRITE_W, SPRITE_H, px - w / 2, py - h, w, h);

    // Initials plate, so players never depend on colour alone.
    ctx.font = '12px "IM Fell English SC", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = f.active ? '#e8c873' : 'rgba(24,18,12,0.85)';
    ctx.fillRect(px - 12, py + 3, 24, 14);
    ctx.fillStyle = f.active ? '#1a120a' : '#eadcbc';
    ctx.fillText(f.initials, px, py + 14);
  }
}

function drawLockBadge(ctx: CanvasRenderingContext2D, x: number, y: number, label: string) {
  ctx.fillStyle = '#25398a';
  ctx.strokeStyle = '#d8c070';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 16);
  ctx.lineTo(x + 15, y - 9);
  ctx.lineTo(x + 12, y + 11);
  ctx.lineTo(x, y + 18);
  ctx.lineTo(x - 12, y + 11);
  ctx.lineTo(x - 15, y - 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f0e0b0';
  ctx.font = '14px "IM Fell English SC", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x, y + 5);
}
