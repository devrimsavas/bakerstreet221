import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const murderedDruggist: Case = {
  id: 'cb2-05',
  book: 2,
  number: 5,
  title: 'The Murdered Druggist',
  intro: [
    'The friendly druggist Eugene R. Kane was found this afternoon in the Apothecary, stabbed three times through the heart.',
    'A neighbour, Mrs Wilma Farr, was sitting on her porch two doors away waiting for her post, as always. Kane came back from lunch at the Pub with Daniel Kirwin of the Museum, chatted with her, said "Ta ta," and reopened his shop.',
    'After that she saw only three people go in or out: Mrs Hyatt, a teller at the Bank; Clara Wexler, an actress at the Playhouse; and Michael Mulligan, the bobby on the beat. All three admit calling in, and all say Kane was well when they left. When the postman had been, Mrs Farr found a letter for Kane among her own, took it over, and found him dead.',
    '"When you have eliminated the impossible," Holmes tells Lestrade, "whatever remains, however improbable, must be the truth." The Yard needs the killer, the weapon and the motive.',
  ],
  questions: [
    { id: 'killer', prompt: 'Who killed Eugene Kane?', options: [opt('postman', 'Grant Evans, the postman'), opt('hyatt', 'Mrs Hyatt'), opt('wexler', 'Clara Wexler'), opt('mulligan', 'Constable Mulligan')], answer: 'postman' },
    { id: 'weapon', prompt: 'What was the weapon?', options: [opt('letteropener', 'A letter opener'), opt('knife', 'A kitchen knife'), opt('scalpel', 'A scalpel'), opt('scissors', 'Scissors')], answer: 'letteropener' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('insanity', 'A fit of madness'), opt('robbery', 'Robbery'), opt('debt', 'A debt'), opt('jealousy', 'Jealousy')], answer: 'insanity' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'Three narrow wounds with blunt edges, each made by a single thin blade. A sharp kitchen knife cuts cleanly; scissors leave twin marks.', out('weapon', ['knife', 'scissors']))],
    apothecary: [clue('a1', 'evidence', 'Every one of Mr Kane’s scalpels is in its case, clean and counted.', out('weapon', ['scalpel']))],
    bank: [clue('b1', 'testimony', 'Mrs Hyatt was back at her counter by a quarter past one. At twenty past, Kane sent a boy here with a note in his own hand.', out('killer', ['hyatt']))],
    playhouse: [clue('p1', 'testimony', 'Clara Wexler came straight from the Apothecary to rehearsal at ten past one, and the boy with Kane’s note passed her on the way.', out('killer', ['wexler']))],
    pub: [clue('u1', 'testimony', 'Constable Mulligan dragged a drunk out of here at twenty past one and sat with him in the street until two.', out('killer', ['mulligan']))],
    tobacconist: [clue('t1', 'evidence', 'The Apothecary’s till was full when the Yard came, and nothing on the shelves was touched.', out('motive', ['robbery']))],
    newspaper: [clue('n1', 'fact', 'Kane was a widower who loved his work and his friends. No romance, no rival.', out('motive', ['jealousy']))],
    pawnbroker: [clue('w1', 'fact', 'Kane owed nothing and lent nothing. His books are as clean as his counter.', out('motive', ['debt']))],
    carriagedepot: [clue('c1', 'testimony', 'The postman was very late that day. Kane always teased him about it: "Here comes the slowcoach!"')],
    hotel: [clue('h1', 'testimony', 'Grant Evans the postman has been strange lately. Last week he shouted at a parcel until it was taken from him.')],
    park: [clue('k1', 'evidence', 'Evans carries a long brass letter opener for slitting parcels. Since the murder he has not been seen with it.')],
    museum: [clue('m1', 'herring', 'Daniel Kirwin and Kane lunched together every Tuesday and argued about beetles.')],
    dock: [clue('d1', 'herring', 'A sailor bought a bottle of laudanum from Kane yesterday and paid in foreign coin.')],
    locksmith: [clue('l1', 'fact', 'Mrs Farr counted three visitors. She did not count the postman, because to her the postman is no visitor at all.')],
  },
  explanation: [
    'Eugene Kane did not know that the postman, Grant Evans, was becoming dangerously unstable. That afternoon he teased him, as usual, about being late with the post.',
    'Evans went berserk and, in a moment of madness, stabbed the druggist through the heart with his letter opener. Mrs Farr never mentioned him because she never thought of the postman as a visitor.',
  ],
};
