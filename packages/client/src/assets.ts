import type { CharacterId, LocationId } from "@bakerstreet/engine";

export type BuildingImage =
  | LocationId
  | "postoffice"
  | "station"
  | "filler_terrace"
  | "filler_stucco"
  | "filler_shuttered";

const BUILDINGS: BuildingImage[] = [
  "bakerstreet",
  "scotlandyard",
  "locksmith",
  "carriagedepot",
  "dock",
  "pub",
  "museum",
  "apothecary",
  "pawnbroker",
  "hotel",
  "bank",
  "playhouse",
  "newspaper",
  "tobacconist",
  "postoffice",
  "station",
  "filler_terrace",
  "filler_stucco",
  "filler_shuttered",
];

export const DECOR = [
  "tree_oak",
  "tree_willow",
  "tree_plane",
  "tree_young",
  "bush_round",
  "hedge",
  "bush_wild",
  "bush_flower",
  "lamp",
  "lamp_double",
  "bench",
  "pillarbox",
  "fence_picket",
  "railing",
  "flowerbed",
  "tallgrass",
  "grave_1",
  "grave_2",
  "grave_flat",
  "grave_cross",
  "tree_chestnut",
  "tree_birch",
  "tree_poplar",
  "tree_yew",
  "tree_lime",
  "tree_plane2",
  "tree_pine",
  "tree_cherry",
  "tree_autumn",
  "tree_holly",
  "topiary_cone",
  "topiary_ball",
  "stump",
  "ferns",
  "bush_lilac",
  "hedge_box",
  "bridge",
  "embankment",
  "pier",
  "mooring_post",
  "rowboat",
  "barge",
  "barrels",
  "crates",
  "stairs",
  "river_lamp",
  "bollard",
] as const;
export type DecorId = (typeof DECOR)[number];

export const TEXTURES = ["cobble", "slabs", "grass", "dirt"] as const;
export type TextureId = (typeof TEXTURES)[number];

export const CHARACTERS: CharacterId[] = [
  "holmes",
  "watson",
  "lestrade",
  "adler",
];

export interface Assets {
  buildings: Record<BuildingImage, HTMLImageElement>;
  decor: Record<DecorId, HTMLImageElement>;
  textures: Record<TextureId, HTMLImageElement>;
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

async function loadAll<K extends string>(
  keys: readonly K[],
  url: (k: K) => string,
): Promise<Record<K, HTMLImageElement>> {
  const out = {} as Record<K, HTMLImageElement>;
  await Promise.all(keys.map(async (k) => (out[k] = await load(url(k)))));
  return out;
}

export async function loadAssets(): Promise<Assets> {
  const [buildings, decor, textures, sprites] = await Promise.all([
    loadAll(BUILDINGS, (b) => `./assets/buildings/${b}.png`),
    loadAll(DECOR, (d) => `./assets/decor/${d}.png`),
    loadAll(TEXTURES, (t) => `./assets/textures/${t}.png`),
    loadAll(CHARACTERS, (c) => `./assets/sprites/${c}_walk.png`),
  ]);
  return { buildings, decor, textures, sprites };
}

export const interiorUrl = (l: LocationId) => `./assets/interiors/${l}.webp`;
export const portraitUrl = (c: CharacterId) => `./assets/portraits/${c}.webp`;
export const TITLE_URL = "./assets/screens/title.webp";
