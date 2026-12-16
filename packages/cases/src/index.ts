export * from './types';
export { validateCase, openOptions, type ValidationResult } from './validate';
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
import type { Case } from './types';

export const CASES: Case[] = [
  unholyMan, silverPatch, chameleonsVengeance, codedMessage, clerksDemise,
  rewrittenDeath, pillagedPawnbroker, emptyHandedThief, peculiarCharwoman, duchessDemise,
  deadlyCaller, spinstersWill, nettlesomeBride, amorousSailor, unknownVictim,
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
