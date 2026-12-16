import type { Case, Clue, ClueLocation } from './types';

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  /** Fewest locations (first clue each) needed to reach the unique answer. */
  minLocations: number;
}

/** Options still open per question after knowing the given clues. */
export function openOptions(c: Case, known: Clue[]): Record<string, Set<string>> {
  const open: Record<string, Set<string>> = {};
  for (const q of c.questions) open[q.id] = new Set(q.options.map((o) => o.id));
  const knownIds = new Set(known.map((k) => k.id));
  for (const clue of known)
    for (const e of clue.eliminates ?? []) {
      if (e.requires && !e.requires.every((r) => knownIds.has(r))) continue;
      for (const o of e.options) open[e.question]?.delete(o);
    }
  return open;
}

function solvedBy(c: Case, known: Clue[]): boolean {
  const open = openOptions(c, known);
  return c.questions.every((q) => open[q.id]!.size === 1 && open[q.id]!.has(q.answer));
}

export function validateCase(c: Case): ValidationResult {
  const errors: string[] = [];
  const all = Object.values(c.clues).flat();
  const ids = new Set<string>();
  for (const cl of all) {
    if (ids.has(cl.id)) errors.push(`duplicate clue id ${cl.id}`);
    ids.add(cl.id);
  }
  for (const q of c.questions) {
    if (!q.options.some((o) => o.id === q.answer)) errors.push(`${q.id}: answer is not an option`);
  }
  for (const cl of all)
    for (const e of cl.eliminates ?? []) {
      const q = c.questions.find((x) => x.id === e.question);
      if (!q) {
        errors.push(`${cl.id}: unknown question ${e.question}`);
        continue;
      }
      for (const o of e.options) {
        if (!q.options.some((x) => x.id === o)) errors.push(`${cl.id}: unknown option ${o}`);
        if (o === q.answer) errors.push(`${cl.id}: eliminates the true answer ${o}`);
      }
      for (const r of e.requires ?? []) if (!ids.has(r)) errors.push(`${cl.id}: requires unknown clue ${r}`);
    }
  if (!solvedBy(c, all)) errors.push('all clues together do not lead to a single answer');

  // Smallest set of locations whose clues solve the case.
  const locs = Object.keys(c.clues) as ClueLocation[];
  let minLocations = Infinity;
  const n = locs.length;
  for (let mask = 1; mask < 1 << n; mask++) {
    let bits = 0;
    for (let m = mask; m; m &= m - 1) bits++;
    if (bits >= minLocations) continue;
    const known = locs.filter((_, i) => mask & (1 << i)).flatMap((l) => c.clues[l]);
    if (solvedBy(c, known)) minLocations = bits;
  }
  if (minLocations < 4) errors.push(`too easy: solvable with only ${minLocations} locations`);
  return { ok: errors.length === 0, errors, minLocations };
}
