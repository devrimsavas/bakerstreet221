export * from './types';
export { validateCase, openOptions, type ValidationResult } from './validate';
export * from './ai';
export { TUTORIAL } from './tutorial';
import { unholyMan } from './book1/01-unholy-man';
import { silverPatch } from './book1/02-silver-patch';
import { chameleonsVengeance } from './book1/03-chameleons-vengeance';
import { codedMessage } from './book1/04-coded-message';
import { clerksDemise } from './book1/05-clerks-demise';
import { rewrittenDeath } from './book1/06-rewritten-death';
import { pillagedPawnbroker } from './book1/07-pillaged-pawnbroker';
import { emptyHandedThief } from './book1/08-empty-handed-thief';
import { peculiarCharwoman } from './book1/09-peculiar-charwoman';
import { duchessDemise } from './book1/10-duchess-demise';
import { deadlyCaller } from './book1/11-deadly-caller';
import { spinstersWill } from './book1/12-spinsters-will';
import { nettlesomeBride } from './book1/13-nettlesome-bride';
import { amorousSailor } from './book1/14-amorous-sailor';
import { unknownVictim } from './book1/15-unknown-victim';
import { kidnappedSongstress } from './book1/16-kidnapped-songstress';
import { poisonedPokerPlayer } from './book1/17-poisoned-poker-player';
import { gluttonousGossip } from './book1/18-gluttonous-gossip';
import { wellInformedThief } from './book1/19-well-informed-thief';
import { limpingTaxCollector } from './book1/20-limping-tax-collector';
import { fallenAngel } from './book1/21-fallen-angel';
import { alphabetSpy } from './book1/22-alphabet-spy';
import { mysteriousSkull } from './book1/23-mysterious-skull';
import { musicalMurder } from './book1/24-musical-murder';
import { eyeOfTheEiger } from './book1/25-eye-of-the-eiger';
import { randomMurders } from './book1/26-random-murders';
import { moriartysChallenge } from './book1/27-moriartys-challenge';
import { doctorsLastLament } from './book1/28-doctors-last-lament';
import { mysteriousMurder } from './book1/29-mysterious-murder';
import { murderedStockbroker } from './book1/30-murdered-stockbroker';
import { murderedBanker } from './book2/01-murdered-banker';
import { kidnappedInfant } from './book2/02-kidnapped-infant';
import { lockedChamber } from './book2/03-locked-chamber';
import { murderedPrankster } from './book2/04-murdered-prankster';
import { murderedDruggist } from './book2/05-murdered-druggist';
import { lucklessMariner } from './book2/06-luckless-mariner';
import { reportersList } from './book2/07-reporters-list';
import { kingsfieldRuby } from './book2/08-kingsfield-ruby';
import { mummysCurse } from './book2/09-mummys-curse';
import { barbecuedBaker } from './book2/10-barbecued-baker';
import { dashingPsychiatrist } from './book2/11-dashing-psychiatrist';
import { headlessHorseman } from './book2/12-headless-horseman';
import { killerInKilts } from './book2/13-killer-in-kilts';
import { staggeringCowboy } from './book2/14-staggering-cowboy';
import { disappearingDoctor } from './book2/15-disappearing-doctor';
import { bittersweetDeath } from './book2/16-bittersweet-death';
import { mockinghamMaze } from './book2/17-mockingham-maze';
import { hygienicHermit } from './book2/18-hygienic-hermit';
import { whisperingWall } from './book2/19-whispering-wall';
import { piratedPigeons } from './book2/20-pirated-pigeons';
import { butlersConvention } from './book2/21-butlers-convention';
import { suicidalOperaStar } from './book2/22-suicidal-opera-star';
import { missingMissionary } from './book2/23-missing-missionary';
import { disinheritedDaughter } from './book2/24-disinherited-daughter';
import { happyMedium } from './book2/25-happy-medium';
import { championPoodle } from './book2/26-champion-poodle';
import { counterfeitNotes } from './book2/27-counterfeit-notes';
import { lombardStreetGang } from './book2/28-lombard-street-gang';
import { edinburghScandal } from './book2/29-edinburgh-scandal';
import { vanishedMagician } from './book2/30-vanished-magician';
import type { Case } from './types';

export const CASES: Case[] = [
  unholyMan, silverPatch, chameleonsVengeance, codedMessage, clerksDemise,
  rewrittenDeath, pillagedPawnbroker, emptyHandedThief, peculiarCharwoman, duchessDemise,
  deadlyCaller, spinstersWill, nettlesomeBride, amorousSailor, unknownVictim,
  kidnappedSongstress, poisonedPokerPlayer, gluttonousGossip, wellInformedThief, limpingTaxCollector,
  fallenAngel, alphabetSpy, mysteriousSkull, musicalMurder, eyeOfTheEiger,
  randomMurders, moriartysChallenge, doctorsLastLament, mysteriousMurder, murderedStockbroker,
  murderedBanker, kidnappedInfant, lockedChamber, murderedPrankster, murderedDruggist,
  lucklessMariner, reportersList, kingsfieldRuby, mummysCurse, barbecuedBaker,
  dashingPsychiatrist, headlessHorseman, killerInKilts, staggeringCowboy, disappearingDoctor,
  bittersweetDeath, mockinghamMaze, hygienicHermit, whisperingWall, piratedPigeons,
  butlersConvention, suicidalOperaStar, missingMissionary, disinheritedDaughter, happyMedium,
  championPoodle, counterfeitNotes, lombardStreetGang, edinburghScandal, vanishedMagician,
];

export function solutionOf(c: Case): Record<string, string> {
  return Object.fromEntries(c.questions.map((q) => [q.id, q.answer]));
}

/** Rating relative to the fewest locations the case can be solved with. */
export function rating(cluesTaken: number, minLocations: number): 'Inspector' | 'Sergeant' | 'Constable' {
  if (cluesTaken <= minLocations + 2) return 'Inspector';
  if (cluesTaken <= minLocations + 5) return 'Sergeant';
  return 'Constable';
}
