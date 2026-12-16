export * from './types';
export { validateCase, openOptions, type ValidationResult } from './validate';
import { unholyMan } from './book1/01-unholy-man';
import { silverPatch } from './book1/02-silver-patch';
import { chameleonsVengeance } from './book1/03-chameleons-vengeance';
import { codedMessage } from './book1/04-coded-message';
import { clerksDemise } from './book1/05-clerks-demise';
import type { Case } from './types';

export const CASES: Case[] = [unholyMan, silverPatch, chameleonsVengeance, codedMessage, clerksDemise];

export function solutionOf(c: Case): Record<string, string> {
  return Object.fromEntries(c.questions.map((q) => [q.id, q.answer]));
}

/** Rating relative to the fewest locations the case can be solved with. */
export function rating(cluesTaken: number, minLocations: number): 'Inspector' | 'Sergeant' | 'Constable' {
  if (cluesTaken <= minLocations + 2) return 'Inspector';
  if (cluesTaken <= minLocations + 5) return 'Sergeant';
  return 'Constable';
}
