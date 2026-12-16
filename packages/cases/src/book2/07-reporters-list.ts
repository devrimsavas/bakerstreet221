import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const reportersList: Case = {
  id: 'cb2-07',
  book: 2,
  number: 7,
  title: 'The Reporter’s List',
  intro: [
    'The reporter James Kent was found late this afternoon in the alley behind the Pub, stabbed twice through the heart. Near him lay a puzzling note: "The Leaping Horse, Petworth Park, the Third of May, 1808." The Yard’s code men can make nothing of it.',
    'The Pub owner, Grady Upjohn, says Kent came in at noon for a stout and left within the hour, saying he had calls to make at the Dock, the Museum and the Pawnbroker’s. The shipbuilder Sir Thomas Creasey says he saw Kent that afternoon and talked with him about the horses in his stable.',
    'The curator Justin Robart, though hobbling badly with gout, says he gave Kent a two-hour tour of the Museum gallery. Dennis Holley of the Pawnbroker’s says Kent sold him a pair of silver cufflinks and asked whether Holley was still holding his public auction in the Park on Saturday.',
    'Scotland Yard wants the killer, the weapon and the motive.',
  ],
  questions: [
    { id: 'killer', prompt: 'Who killed James Kent?', options: [opt('robart', 'Justin Robart'), opt('creasey', 'Sir Thomas Creasey'), opt('holley', 'Dennis Holley'), opt('upjohn', 'Grady Upjohn')], answer: 'robart' },
    { id: 'weapon', prompt: 'What was the weapon?', options: [opt('swordcane', 'A sword cane'), opt('knife', 'A kitchen knife'), opt('bayonet', 'A bayonet'), opt('paletteknife', 'A palette knife')], answer: 'swordcane' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('paintings', 'To hide the sale of the Museum’s paintings'), opt('horses', 'A racing swindle'), opt('debt', 'A debt'), opt('story', 'A scandal Kent was printing')], answer: 'paintings' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'Two deep wounds from a slim, straight, double-edged blade, longer than any kitchen knife.', out('weapon', ['knife']))],
    apothecary: [clue('a1', 'fact', 'A palette knife is blunt and bends; it could never go through a man’s heart. A bayonet leaves a three-sided wound, and these are flat.', out('weapon', ['paletteknife', 'bayonet'], ['y1']))],
    museum: [clue('m1', 'fact', '“The Leaping Horse” is a painting by Constable, “Petworth Park” is by Turner, and “The Third of May, 1808” is by Goya. The note is a list of paintings, not horses.', out('motive', ['horses']))],
    dock: [clue('d1', 'testimony', 'Sir Thomas Creasey was at his yard all afternoon launching a ship. Kent talked to him about “horses”, and Sir Thomas happily talked about his.', out('killer', ['creasey']))],
    pub: [clue('u1', 'testimony', 'Grady Upjohn never left his bar from opening to closing. The alley door was bolted from inside.', out('killer', ['upjohn']))],
    pawnbroker: [clue('w1', 'testimony', 'Holley’s assistant: Mr Holley was cataloguing for the auction with me all afternoon. He never went out.', out('killer', ['holley']))],
    bank: [clue('b1', 'fact', 'Kent owed nothing and was owed nothing. He lived on his wages and spent them on books.', out('motive', ['debt']))],
    newspaper: [clue('n1', 'fact', 'Kent’s editor: he was not writing any scandal. He was writing a piece on the Museum’s pictures, and was very excited about it.', out('motive', ['story']))],
    park: [clue('k1', 'evidence', 'The catalogue for Saturday’s auction lists three “copies after Constable, Turner and Goya”, from an anonymous seller.')],
    locksmith: [clue('l1', 'testimony', 'The Museum gallery was locked for “cleaning” three nights last month. Mr Robart kept the only key.')],
    playhouse: [clue('p1', 'testimony', 'A Museum guard: Mr Robart’s gout comes and goes. Two days ago he ran for an omnibus.')],
    tobacconist: [clue('t1', 'evidence', 'Robart bought a new walking cane here last year, a heavy one with a sword in it. “For the streets at night,” he said.')],
    hotel: [clue('h1', 'herring', 'A Dutch art dealer is staying here and asks every day about English paintings.')],
    carriagedepot: [clue('c1', 'herring', 'Kent took my cab to the Dock at one. He talked all the way about horses.')],
  },
  explanation: [
    'The curator Justin Robart had been replacing the Museum’s finest paintings with copies and selling the originals as “copies” through Dennis Holley’s auctions, without Holley knowing. James Kent noticed that three pictures in the gallery were fakes and listed them: Constable’s “The Leaping Horse”, Turner’s “Petworth Park” and Goya’s “The Third of May, 1808”.',
    'Robart followed him out and stabbed him with the sword hidden in the cane he carried for his “gout”.',
  ],
};
