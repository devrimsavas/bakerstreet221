import type { Clue, ClueKind, Elimination, Option } from './types';

export const opt = (id: string, label: string): Option => ({ id, label });

export const out = (question: string, options: string[], requires?: string[]): Elimination =>
  requires ? { question, options, requires } : { question, options };

export const clue = (id: string, kind: ClueKind, text: string, ...eliminates: Elimination[]): Clue =>
  eliminates.length ? { id, kind, text, eliminates } : { id, kind, text };
