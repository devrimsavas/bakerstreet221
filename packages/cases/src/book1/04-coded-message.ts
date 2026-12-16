import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const codedMessage: Case = {
  id: 'cb1-04',
  book: 1,
  number: 4,
  title: 'The Coded Message',
  intro: [
    'Last week the hungry singing of a canary led the landlady Hilda Trevors to the room above the Pawnbroker’s shop. There she found the owner, Rafer Harmon, dead of a heart attack at his desk.',
    'The room was crowded with pledged goods: a saddle, a cobbler’s bench, a full suit of old English armour, a model battleship, a carved hotel sign, Dutch pottery, instruments, clocks and watches.',
    'Scotland Yard has learned that Harmon was really Rudolph Hickel, a thief who vanished years ago after cheating his partners in a museum jewel robbery. He took the two famous pearls called the Eyes of Lucifer.',
    'On the desk lay a letter to his old friend Harry Blake, due out of a Swiss prison in two weeks, written in code. The Yard cannot read it and asks Holmes to translate the message.',
  ],
  cipher: 'XQZMZBDCHRMHRKQZDO',
  questions: [
    {
      id: 'message',
      prompt: 'What does the coded message say?',
      options: [
        opt('canary', 'Pearls inside canary'),
        opt('armour', 'Pearls inside armour'),
        opt('clock', 'Pearls inside clock'),
        opt('battleship', 'Pearls inside battleship'),
        opt('desk', 'Pearls inside desk'),
      ],
      answer: 'canary',
    },
  ],
  clues: {
    newspaper: [
      clue('n1', 'fact', 'Harmon’s suit of armour was sold at auction a month ago to a collector in Leeds. It left London long before he died.', out('message', ['armour'])),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'The police broke the model battleship open on my counter. Nothing inside but wood shavings.', out('message', ['battleship'])),
    ],
    locksmith: [
      clue('l1', 'evidence', 'I opened every drawer of Harmon’s desk for the Yard, and the secret one too. Bills, nothing more.', out('message', ['desk'])),
    ],
    dock: [
      clue('d1', 'testimony', 'I serviced every one of Harmon’s clocks the week before he died. I had them all open on my bench.', out('message', ['clock'])),
    ],
    scotlandyard: [
      clue('y1', 'fact', 'Our code men tried every simple key without success. Holmes remarked: “A man who lives backwards may write backwards too.”'),
    ],
    hotel: [
      clue('h1', 'fact', 'In the oldest schoolboy codes, each letter is simply its neighbour in the alphabet.'),
    ],
    museum: [
      clue('m1', 'fact', 'The Eyes of Lucifer are no bigger than peas. A small bird could swallow one.'),
    ],
    park: [
      clue('k1', 'testimony', 'Hilda Trevors says the canary has not sung since Harmon died, and sits heavy on its perch.'),
    ],
    apothecary: [
      clue('a1', 'testimony', 'Harmon bought a tonic for his canary last week. He said the bird had stopped eating.'),
    ],
    pub: [
      clue('u1', 'herring', 'Harry Blake used to drink here. He was always proud of the clocks he made in his workshop.'),
    ],
    bank: [
      clue('b1', 'herring', 'Harmon kept no money in this bank and no box in our vault.'),
    ],
    carriagedepot: [
      clue('c1', 'herring', 'Harmon hired a cab every Sunday to visit the Museum. He always asked for the jewel room.'),
    ],
    tobacconist: [
      clue('t1', 'herring', 'Harmon smoked cheap shag and paid in coppers. He never looked a rich man.'),
    ],
    playhouse: [
      clue('p1', 'herring', 'Harmon bought the old carved hotel sign from our scenery store. It was used in last year’s farce.'),
    ],
  },
  explanation: [
    'Each letter of the message is one step before the true letter, and the whole message is written backwards. Shift XQZMZBDCHRMHRKQZDO forward by one and read it from the end: PEARLS INSIDE CANARY.',
    'Knowing he was dying, Hickel made his canary swallow the Eyes of Lucifer and wrote to Harry Blake in the code the two had used since boyhood.',
  ],
};
