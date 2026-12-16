import { describe, expect, it } from 'vitest';
import { applyAction, createGame, nextRandom, type GameState } from '@bakerstreet/engine';
import { AiPlanner, CASES, solutionOf, type Difficulty } from '../src';

/** Plays a whole game with computer detectives only. Returns the winner's difficulty and turn count. */
function simulate(caseIndex: number, diffs: Difficulty[], seed: number) {
  const c = CASES[caseIndex]!;
  const chars = ['holmes', 'watson', 'lestrade', 'adler'] as const;
  let s: GameState = createGame(
    { players: diffs.map((_, i) => ({ name: chars[i]!, character: chars[i]!, controller: 'ai' as const })), solution: solutionOf(c) },
    seed,
  );
  let rng = seed ^ 0x5bd1e995;
  const rand = () => {
    const [v, n] = nextRandom(rng);
    rng = n;
    return v;
  };
  const planner = new AiPlanner(c, rand);
  for (let i = 0; i < 20000; i++) {
    if (s.phase.kind === 'over') return { winner: diffs[s.phase.winner]!, turns: s.turn };
    s = applyAction(s, planner.next(s, diffs[s.current]!)).state;
  }
  throw new Error(`case ${c.id} did not finish`);
}

describe('computer detectives', () => {
  it('finish every case without illegal moves', () => {
    for (let i = 0; i < CASES.length; i++) {
      const r = simulate(i, ['constable', 'sergeant', 'inspector'], 1000 + i);
      expect(r.turns).toBeLessThan(400);
    }
  });

  it('a lone detective of each rank solves every case in reasonable time', () => {
    for (const d of ['constable', 'sergeant', 'inspector'] as Difficulty[])
      for (let i = 0; i < CASES.length; i++) expect(simulate(i, [d], 500 + i).turns).toBeLessThan(150);
  });

  it('stronger detectives win more often', () => {
    const wins: Record<Difficulty, number> = { constable: 0, sergeant: 0, inspector: 0 };
    let turns = 0;
    let games = 0;
    for (let i = 0; i < CASES.length; i++)
      for (let k = 0; k < 4; k++) {
        // Rotate seats so nobody always moves first.
        const seats: Difficulty[] = (['constable', 'sergeant', 'inspector'] as Difficulty[]).map((_, j, a) => a[(j + k) % 3]!);
        const r = simulate(i, seats, 77 + i * 10 + k);
        wins[r.winner]++;
        turns += r.turns;
        games++;
      }
    console.log('wins', wins, 'average rounds', (turns / games).toFixed(1));
    expect(wins.inspector).toBeGreaterThan(wins.sergeant);
    expect(wins.sergeant).toBeGreaterThan(wins.constable);
  });
});
