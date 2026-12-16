import type { LocationId } from './types';

export interface LocationInfo {
  id: LocationId;
  name: string;
  /** Can be locked with a badge. */
  lockable: boolean;
  /** Passing its door with momentum may make you slip in. */
  slippery: boolean;
  /** Entering yields a clue (alone or as one of the choices). */
  hasClue: boolean;
}

export const LOCATIONS: Record<LocationId, LocationInfo> = {
  bakerstreet: { id: 'bakerstreet', name: '221B Baker Street', lockable: false, slippery: false, hasClue: false },
  scotlandyard: { id: 'scotlandyard', name: 'Scotland Yard', lockable: false, slippery: false, hasClue: true },
  locksmith: { id: 'locksmith', name: 'Locksmith', lockable: false, slippery: false, hasClue: true },
  carriagedepot: { id: 'carriagedepot', name: 'Carriage Depot', lockable: true, slippery: false, hasClue: true },
  park: { id: 'park', name: 'Hyde Park', lockable: true, slippery: true, hasClue: true },
  dock: { id: 'dock', name: 'The Dock', lockable: true, slippery: true, hasClue: true },
  pub: { id: 'pub', name: 'Pub', lockable: true, slippery: false, hasClue: true },
  museum: { id: 'museum', name: 'Museum', lockable: true, slippery: false, hasClue: true },
  apothecary: { id: 'apothecary', name: 'Apothecary', lockable: true, slippery: false, hasClue: true },
  pawnbroker: { id: 'pawnbroker', name: 'Pawnbroker', lockable: true, slippery: false, hasClue: true },
  hotel: { id: 'hotel', name: 'Hotel', lockable: true, slippery: false, hasClue: true },
  bank: { id: 'bank', name: 'Bank', lockable: true, slippery: false, hasClue: true },
  playhouse: { id: 'playhouse', name: 'Playhouse', lockable: true, slippery: false, hasClue: true },
  newspaper: { id: 'newspaper', name: 'Newspaper', lockable: true, slippery: false, hasClue: true },
  tobacconist: { id: 'tobacconist', name: 'Tobacconist', lockable: true, slippery: false, hasClue: true },
};

export const LOCATION_IDS = Object.keys(LOCATIONS) as LocationId[];

/** Chance to slip into a slippery location when passing its door with momentum. */
export const SLIP_CHANCE = 1 / 3;
/** Minimum unused steps after reaching the door for a slip to be possible. */
export const SLIP_MIN_STEPS_LEFT = 2;
