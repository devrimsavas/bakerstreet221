import {
  BLOCKS,
  BLOCK_H,
  BLOCK_W,
  COL_STEP,
  DOORS,
  LOCATIONS,
  MANHOLES,
  MAP_H,
  MAP_W,
  ROW_STEP,
  TILES,
  type GameState,
  type LocationId,
} from '@bakerstreet/engine';
import { INITIALS } from './render';

/** Flat top-down street plan, in the spirit of the original's map screen. */

const NAMES: Record<string, string> = {
  grass: 'Churchyard',
  postoffice: 'Post Office',
  station: 'Station',
  filler: 'Houses',
};

/** Muted engraved-map tones; labels carry the meaning, never colour alone. */
const TONE: Record<string, string> = {
  bakerstreet: '#b98b5a',
  scotlandyard: '#8f5b6e',
  locksmith: '#b7a04e',
  carriagedepot: '#8a6a9a',
  park: '#6f8f4e',
  dock: '#5f7f9f',
  pub: '#8a7f73',
  museum: '#c9b16a',
  apothecary: '#a7744a',
  pawnbroker: '#b0645c',
  hotel: '#5f9a96',
  bank: '#7fa86a',
  playhouse: '#9c4a3e',
  newspaper: '#d6ccb4',
  tobacconist: '#7fb0b8',
};

export function drawStreetMap(canvas: HTMLCanvasElement, state: GameState, time: number) {
  const dpr = window.devicePixelRatio || 1;
  const cssW = canvas.clientWidth;
  const cell = cssW / MAP_W;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cell * MAP_H * dpr);
  const g = canvas.getContext('2d')!;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Paper.
  g.fillStyle = '#e8dcbf';
  g.fillRect(0, 0, cssW, cell * MAP_H);

  // Streets: a light grid of paving stones.
  for (let y = 0; y < MAP_H; y++)
    for (let x = 0; x < MAP_W; x++) {
      const t = TILES[y]![x]!;
      if (t === 'block') continue;
      g.fillStyle = t === 'water' ? '#4f6f93' : t === 'bridge' ? '#8a6440' : '#cbbd9c';
      g.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
      if (t === 'manhole') {
        g.strokeStyle = '#3a3026';
        g.lineWidth = 1.5;
        g.strokeRect(x * cell + cell * 0.2, y * cell + cell * 0.2, cell * 0.6, cell * 0.6);
        g.strokeRect(x * cell + cell * 0.35, y * cell + cell * 0.35, cell * 0.3, cell * 0.3);
      }
    }

  // Blocks with names.
  BLOCKS.forEach((row, r) =>
    row.forEach((content, c) => {
      const x = (c * COL_STEP + 1) * cell;
      const y = (r * ROW_STEP + 1) * cell;
      const w = BLOCK_W * cell;
      const h = BLOCK_H * cell;
      const isLoc = content in LOCATIONS;
      const label =
        content === 'grass' ? (r === 0 ? 'Churchyard' : 'Gardens') : isLoc ? LOCATIONS[content as LocationId].name : NAMES[content]!;
      g.fillStyle = isLoc ? TONE[content]! : '#c9bf9f';
      g.fillRect(x, y, w, h);
      g.strokeStyle = '#3a2a18';
      g.lineWidth = 2;
      g.strokeRect(x + 1, y + 1, w - 2, h - 2);
      if (state.locks[content as LocationId] !== undefined) {
        g.save();
        g.strokeStyle = '#1d2a6a';
        g.setLineDash([6, 4]);
        g.lineWidth = 3;
        g.strokeRect(x + 5, y + 5, w - 10, h - 10);
        g.restore();
      }

      const size = Math.min(cell * 0.75, (w * 1.6) / Math.max(8, label.length));
      g.font = `${size}px "IM Fell English SC", Georgia, serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const tw = g.measureText(label).width;
      g.fillStyle = isLoc ? 'rgba(20,14,8,0.85)' : 'rgba(20,14,8,0.25)';
      g.fillRect(x + w / 2 - tw / 2 - 8, y + h / 2 - size * 0.7, tw + 16, size * 1.4);
      g.fillStyle = isLoc ? '#f3e7c8' : '#3a2a18';
      g.fillText(label, x + w / 2, y + h / 2 + 1);

      const owner = state.locks[content as LocationId];
      if (owner !== undefined) {
        g.font = `${cell * 0.55}px "IM Fell English SC", Georgia, serif`;
        g.fillStyle = '#1d2a6a';
        g.fillText(`locked · ${INITIALS[state.players[owner]!.character]}`, x + w / 2, y + h - cell * 0.4);
      }
    }),
  );

  // Doors.
  for (const d of DOORS) {
    const cx = (d.cell.x + 0.5) * cell;
    const cy = (d.cell.y + 0.5) * cell;
    const a = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }[d.dir];
    g.save();
    g.translate(cx, cy);
    g.rotate(a);
    g.fillStyle = '#9a2a20';
    g.beginPath();
    g.moveTo(cell * 0.38, 0);
    g.lineTo(-cell * 0.2, -cell * 0.28);
    g.lineTo(-cell * 0.2, cell * 0.28);
    g.closePath();
    g.fill();
    g.restore();
  }
  void MANHOLES;

  // Players: initials on their square; the active one blinks.
  const blink = Math.floor(time / 400) % 2 === 0;
  const seen = new Map<string, number>();
  state.players.forEach((p) => {
    const k = `${p.pos.x},${p.pos.y}`;
    const n = seen.get(k) ?? 0;
    seen.set(k, n + 1);
    const active = p.id === state.current;
    const x = p.pos.x * cell + n * cell * 0.55;
    const y = p.pos.y * cell;
    g.fillStyle = active && blink ? '#f0d070' : '#1a120a';
    g.fillRect(x - cell * 0.15, y - cell * 0.05, cell * 1.3, cell * 1.1);
    g.strokeStyle = '#f0d070';
    g.lineWidth = 2;
    g.strokeRect(x - cell * 0.15, y - cell * 0.05, cell * 1.3, cell * 1.1);
    g.font = `${cell * 0.62}px "IM Fell English SC", Georgia, serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = active && blink ? '#1a120a' : '#f0d070';
    g.fillText(INITIALS[p.character], x + cell * 0.5, y + cell * 0.5);
  });
}
