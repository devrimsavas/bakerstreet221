import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const mysteriousSkull: Case = {
  id: 'cb1-23',
  book: 1,
  number: 23,
  title: 'The Mysterious Skull',
  intro: [
    'From the journal of Dr Watson: London was a beehive in the summer of 1908, when we hosted the Olympic Games. Holmes preferred the athletics to the water sports, and we were happily settled in the stadium until Lestrade appeared.',
    'The coach of the American water polo team had been found floating in the Henley regatta lanes marked out on the Thames, his skull fractured. As he died, the two fishermen who pulled him out, Horatio Hornblown and Fred Farent, heard him whisper: “The skull! The skull!”',
    'On the body were a ticket to “Hamlet”, five locker keys and, oddly, a pass from Scotland Yard. Lestrade explained that the coach sat on the Olympic rules committee and often sat at the window of Chief Inspector Tagart’s office, which looks across the street at the Apothecary.',
    'Holmes concluded that more than one man had a hand in the murder. He must find the killers, the weapon and the motive.',
  ],
  questions: [
    {
      id: 'killers',
      prompt: 'Who killed the coach?',
      options: [opt('rowers', 'A rowing crew'), opt('fishermen', 'The two fishermen'), opt('rival', 'The British water polo coach'), opt('bookmaker', 'A bookmaker and his men')],
      answer: 'rowers',
    },
    {
      id: 'weapon',
      prompt: 'What was the weapon?',
      options: [opt('boat', 'A racing boat'), opt('oar', 'An oar'), opt('rock', 'A rock'), opt('club', 'A club')],
      answer: 'boat',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('drugs', 'To cover up their drug use'), opt('robbery', 'Robbery'), opt('rivalry', 'Sporting rivalry'), opt('betting', 'A betting coup')],
      answer: 'drugs',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'The fracture is long, straight and deep, from a heavy narrow edge moving fast. A rock or a club crushes a round patch of bone; this is a line.', out('weapon', ['rock', 'club'])),
    ],
    museum: [
      clue('m1', 'fact', 'An oar blade is flat and broad. The narrow wedge of that wound matches the sharp bow of a racing shell.', out('weapon', ['oar'], ['y1'])),
    ],
    dock: [
      clue('d1', 'testimony', 'Hornblown and Farent were mending nets a mile downstream. The coach drifted to them; they rowed out and pulled him in.', out('killers', ['fishermen'])),
    ],
    hotel: [
      clue('h1', 'testimony', 'The British water polo coach was at the stadium pool with his team all morning. The Americans saw him there themselves.', out('killers', ['rival']), out('motive', ['rivalry'])),
    ],
    pub: [
      clue('u1', 'testimony', 'Lenny the bookie took bets at this bar all morning, and there is no money on water polo anyway.', out('killers', ['bookmaker']), out('motive', ['betting'])),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'Nothing of the coach’s has come in here. The Yard says his gold watch and wallet were still on him.', out('motive', ['robbery'])),
    ],
    park: [
      clue('k1', 'fact', 'A boatman: a racing boat rowed by one man with two oars is called a scull. The rowers never say “boat”; they say “scull”.'),
    ],
    apothecary: [
      clue('a1', 'testimony', 'Every morning the rowing men come in for a “tonic”. My tonic has cocaine in it, and they want more of it every day.'),
    ],
    locksmith: [
      clue('l1', 'fact', 'I fitted the lock on Chief Inspector Tagart’s door. From his window you can see nothing but the Apothecary’s front door.'),
    ],
    newspaper: [
      clue('n1', 'fact', 'The Olympic rules committee is to rule this week on “unfair tonics”. The American coach was the one who demanded the inquiry.'),
    ],
    playhouse: [
      clue('p1', 'herring', '“Alas, poor Yorick”: Hamlet holds up a skull in the last act. The coach had a ticket for tonight.'),
    ],
    carriagedepot: [
      clue('c1', 'herring', 'The coach always took the same cab to the stadium, and always forgot to pay.'),
    ],
    bank: [
      clue('b1', 'herring', 'The five locker keys belong to the American team’s lockers. Nothing is missing from any of them.'),
    ],
    tobacconist: [
      clue('t1', 'herring', 'The fisherman Hornblown buys his tobacco here and talks of nothing but the reward.'),
    ],
  },
  explanation: [
    'From Chief Inspector Tagart’s window, the American coach had watched a rowing crew buying cocaine “tonics” at the Apothecary day after day, and he was about to expose them to the rules committee.',
    'The crew rowed their racing shell straight at him in the regatta lanes. The fishermen heard the right word, but everyone spelled it wrong: not “skull” but “scull”, the racing boat that killed him.',
  ],
};
