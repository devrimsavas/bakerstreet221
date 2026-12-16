import type { CharacterId, LocationId } from '@bakerstreet/engine';

export type BuildingImage =
  | LocationId
  | 'postoffice'
  | 'station'
  | 'filler_terrace'
  | 'filler_stucco'
  | 'filler_shuttered';

const BUILDINGS: BuildingImage[] = [
  'bakerstreet', 'scotlandyard', 'locksmith', 'carriagedepot', 'dock', 'pub', 'museum',
  'apothecary', 'pawnbroker', 'hotel', 'bank', 'playhouse', 'newspaper', 'tobacconist',
  'postoffice', 'station', 'filler_terrace', 'filler_stucco', 'filler_shuttered',
];

export const CHARACTERS: CharacterId[] = ['holmes', 'watson', 'lestrade', 'adler'];

export interface Assets {
  buildings: Partial<Record<BuildingImage, HTMLImageElement>>;
  sprites: Record<CharacterId, HTMLImageElement>;
}

function load(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

export async function loadAssets(): Promise<Assets> {
  const buildings: Assets['buildings'] = {};
  await Promise.all(
    BUILDINGS.map(async (b) => {
      buildings[b] = await load(`/assets/buildings/${b}.png`);
    }),
  );
  const sprites = {} as Assets['sprites'];
  await Promise.all(
    CHARACTERS.map(async (c) => {
      sprites[c] = await load(`/assets/sprites/${c}_walk.png`);
    }),
  );
  return { buildings, sprites };
}

export const interiorUrl = (l: LocationId) => `/assets/interiors/${l}.webp`;
export const portraitUrl = (c: CharacterId) => `/assets/portraits/${c}.webp`;
export const TITLE_URL = '/assets/screens/title.webp';
