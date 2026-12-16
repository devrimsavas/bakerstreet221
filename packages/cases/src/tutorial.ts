import { clue, opt, out } from './helpers';
import type { Case } from './types';

/**
 * A short first case that teaches the game. The four places nearest 221B are
 * enough to solve it, so a new player is not sent across London.
 */
export const TUTORIAL: Case = {
  id: 'tutorial',
  book: 0,
  number: 0,
  title: 'The First Lesson',
  intro: [
    'Mrs Hudson is beside herself. This morning she set her famous Victoria sponge on the kitchen windowsill to cool, ready for this afternoon’s baking competition. When she came back, the plate was empty, licked clean.',
    'Four souls were near Baker Street that hour: young Wiggins of the Baker Street Irregulars; Toby, the neighbour’s greedy spaniel; Mr Whitby from next door, who has lost the competition to Mrs Hudson three years running; and Billy the page.',
    '“A small matter, Watson,” says Holmes, “but an excellent lesson in method. Who took the cake, and why?”',
  ],
  questions: [
    {
      id: 'who',
      prompt: 'Who took the cake?',
      options: [opt('whitby', 'Mr Whitby'), opt('wiggins', 'Wiggins'), opt('toby', 'Toby the spaniel'), opt('billy', 'Billy the page')],
      answer: 'whitby',
    },
    {
      id: 'why',
      prompt: 'Why?',
      options: [opt('competition', 'To win the baking competition'), opt('hunger', 'Plain hunger'), opt('prank', 'A prank'), opt('sell', 'To sell it')],
      answer: 'competition',
    },
  ],
  clues: {
    apothecary: [
      clue('a1', 'testimony', 'Billy the page was here all morning, fetching Mrs Hudson’s headache powders. He waited an hour for them.', out('who', ['billy'])),
    ],
    pawnbroker: [
      clue('w1', 'testimony', 'Wiggins was in my shop at that hour, trying to sell me a “gold” watch that was nothing of the kind. Nobody tries to sell a cake to a pawnbroker, either.', out('who', ['wiggins']), out('why', ['sell'])),
    ],
    bank: [
      clue('b1', 'evidence', 'The plate on the sill was licked clean, but there are no paw prints in the flour on the sill, and the window is six feet off the ground. And no dog has ever played a prank.', out('who', ['toby']), out('why', ['prank'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Competition notice: Mr Whitby has entered a Victoria sponge this year, his first ever. He has had breakfast, he told our reporter, and is not hungry in the least.', out('why', ['hunger'])),
    ],
    hotel: [clue('h1', 'herring', 'The Hotel kitchen bakes forty cakes a day. Not one has gone missing.')],
    scotlandyard: [clue('y1', 'fact', 'Lestrade: “A stolen cake? I have murders to solve, Mr Holmes.” Still, he wishes you luck at the competition.')],
    playhouse: [clue('p1', 'herring', 'The Playhouse is rehearsing a comedy about a stolen pudding. Nobody laughs.')],
    museum: [clue('m1', 'herring', 'The Museum has a Roman cake, two thousand years old. It is quite safe.')],
    tobacconist: [clue('t1', 'herring', 'Mr Whitby buys his pipe tobacco here. He talks of nothing but the competition.')],
    pub: [clue('u1', 'herring', 'Toby the spaniel begs at this door every day and gets a sausage for his trouble.')],
    park: [clue('k1', 'herring', 'Wiggins and the Irregulars play cricket here in the afternoons.')],
    dock: [clue('d1', 'herring', 'A sailor here swears he once ate a whole cake in one bite.')],
    locksmith: [clue('l1', 'herring', 'Mrs Hudson had a new lock fitted on her kitchen door, too late for the cake.')],
    carriagedepot: [clue('c1', 'herring', 'No cab took any cake anywhere this morning. The cabmen would have noticed.')],
  },
  explanation: [
    'Mr Whitby had lost the baking competition to Mrs Hudson three years running. This year he entered a Victoria sponge for the first time, and made sure hers would not be on the table.',
    'Billy, Wiggins and Toby could not have done it, and nobody stole that cake out of hunger or for a joke. Eliminate the impossible, and whatever remains must be the truth. Well done: you are ready for a real case.',
  ],
};
