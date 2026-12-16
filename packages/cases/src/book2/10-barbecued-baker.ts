import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const barbecuedBaker: Case = {
  id: 'cb2-10',
  book: 2,
  number: 10,
  title: 'The Barbecued Baker',
  intro: [
    'The insurance investigator Louis Duffman has hired Holmes to look into the strange death of Mortimer Chapman, the most successful baker in London. His wife Ida found a heap of charred bones in the bakery oven and knew them for her husband’s by his ring and pocket watch.',
    'The family dentist, Darwood Drysdale, examined the teeth found with the remains and declared them identical to Mortimer’s records.',
    'Mrs Chapman says the family pearls are missing too. Only yesterday the local wino, Clay Harrison, a regular customer, had admired them and pestered her about them. Holmes found pieces of a broken wine bottle by the oven, but Harrison is nowhere to be found.',
    'Holmes must find the killer, the motive (other than the pearls) and how the murder was done.',
  ],
  questions: [
    { id: 'killer', prompt: 'Who is the killer?', options: [opt('mortimer', 'Mortimer Chapman'), opt('harrison', 'Clay Harrison'), opt('ida', 'Ida Chapman'), opt('drysdale', 'Darwood Drysdale')], answer: 'mortimer' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('insurance', 'Insurance money'), opt('jealousy', 'Jealousy'), opt('revenge', 'Revenge'), opt('business', 'A business rival')], answer: 'insurance' },
    { id: 'how', prompt: 'How was it done?', options: [opt('swap', 'He killed the wino and burned him in his own place'), opt('robbery', 'A robber pushed the baker into the oven'), opt('accident', 'The baker fell into his oven'), opt('poison', 'The baker was poisoned, then burned')], answer: 'swap' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'The bones are those of a short man with a twisted spine. Mortimer Chapman was tall and straight as a broom.', out('how', ['robbery', 'accident', 'poison']))],
    apothecary: [clue('a1', 'fact', 'Clay Harrison had a hunched back from a childhood illness. He was short as a boy.')],
    bank: [clue('b1', 'evidence', 'Last month Mortimer Chapman insured his life for twenty thousand pounds, and the bakery is deep in debt.')],
    pawnbroker: [clue('w1', 'evidence', 'A tall man with a new beard pawned a string of fine pearls here this morning. He had flour under his fingernails.')],
    dock: [clue('d1', 'testimony', 'A tall man with a new beard has booked passage to Buenos Aires on Friday’s boat, under the name of Smith.')],
    hotel: [clue('h1', 'testimony', 'Mrs Chapman spent that night here with her sister, weeping about money. She came home at dawn and found the bones.', out('killer', ['ida']))],
    newspaper: [clue('n1', 'fact', 'Darwood Drysdale owes the Chapmans two years’ bread and has just paid it off in full, in cash.')],
    museum: [clue('m1', 'fact', 'A dentist who wished to could easily say any set of teeth matched any record. Nobody checks a dentist.')],
    pub: [clue('u1', 'testimony', 'Clay Harrison said the baker had promised him a bottle of the good stuff if he came round late. He never came back.', out('killer', ['harrison']))],
    playhouse: [clue('p1', 'testimony', 'Drysdale was in our stalls all evening, applauding too loudly. He was nowhere near the bakery.', out('killer', ['drysdale']))],
    carriagedepot: [clue('c1', 'fact', 'The Chapmans had no rivals worth the name. Their bread outsold every baker in London.', out('motive', ['business']))],
    park: [clue('k1', 'fact', 'Mortimer and Ida never quarrelled, and no one ever courted either of them.', out('motive', ['jealousy']))],
    tobacconist: [clue('t1', 'fact', 'Chapman had no enemies. He gave his stale bread to the poor every evening.', out('motive', ['revenge']))],
    locksmith: [clue('l1', 'herring', 'The bakery’s back door was left unlocked that night. Anyone could have come in.')],
  },
  explanation: [
    'Mortimer Chapman, deep in debt, insured his life and then faked his own death. He lured the wino Clay Harrison to the bakery with the promise of a bottle, killed him, put his own ring and watch on the body and burned it in the oven.',
    'The dentist Darwood Drysdale, paid with Chapman’s cash, swore the teeth were Mortimer’s. Chapman took the family pearls to pay for a new life in South America, and left the wino to take the blame for them.',
  ],
};
