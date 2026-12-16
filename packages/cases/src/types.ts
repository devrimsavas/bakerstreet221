import type { LocationId } from '@bakerstreet/engine';

/** Locations that can hold clues (everything except 221B). */
export type ClueLocation = Exclude<LocationId, 'bakerstreet'>;

export interface Option {
  id: string;
  label: string;
}

export interface Question {
  id: string;
  prompt: string;
  options: Option[];
  answer: string;
}

export type ClueKind = 'fact' | 'testimony' | 'evidence' | 'herring';

export interface Elimination {
  question: string;
  /** Option ids this clue rules out. */
  options: string[];
  /** Ids of other clues that must also be known for this elimination to hold. */
  requires?: string[];
}

export interface Clue {
  id: string;
  kind: ClueKind;
  text: string;
  eliminates?: Elimination[];
}

export interface Case {
  id: string;
  /** 0 is the tutorial. */
  book: 0 | 1 | 2;
  number: number;
  title: string;
  /** Paragraphs shown at the start of the case and in the notebook. */
  intro: string[];
  questions: Question[];
  /** One or more clues per location, handed out in order on repeat visits. */
  clues: Record<ClueLocation, Clue[]>;
  /** Paragraphs shown after a correct solution. */
  explanation: string[];
  /** Optional enciphered text the case revolves around (shown in the notebook). */
  cipher?: string;
}
