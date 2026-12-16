import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const randomMurders: Case = {
  id: 'cb1-26',
  book: 1,
  number: 26,
  title: 'The Random Murders',
  intro: [
    'Scotland Yard is baffled by a wave of killings in the fashionable seaside town of Eastbourne. In two weeks, forty-seven people have been shot in the head while standing in their own doorways. The victims are not related, nothing was stolen, and there was never a struggle.',
    'Inspector Lestrade turns to Holmes in despair: Commissioner Harry Mugg has warned him that if the case is not solved soon, he will be moved to the traffic division. Lestrade’s list of suspects: the Satanist Alistair Mallory, the escaped mass murderer Henry Hyde, the Irish revolutionary Brendan Bee, the anarchist Caesar Grasshopper, and the villainous pair Professor James Moriarty and Colonel Sebastian Moran.',
    'Holmes declines, pleading other work. Word spreads, and he is summoned before the Parliamentary Select Committee on Law and Order. When the chairman, Sir Leroy Tick, Member for Eastbourne, challenges him in public session to solve the murders, Holmes stuns the room.',
    'He names the killer, the mastermind, and the motive.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who fired the shots?',
      options: [opt('byron', 'Sean Byron'), opt('hyde', 'Henry Hyde'), opt('bee', 'Brendan Bee'), opt('moran', 'Colonel Sebastian Moran')],
      answer: 'byron',
    },
    {
      id: 'mastermind',
      prompt: 'Who set the murders in motion?',
      options: [opt('tick', 'Sir Leroy Tick'), opt('moriarty', 'Professor Moriarty'), opt('mallory', 'Alistair Mallory'), opt('mugg', 'Commissioner Harry Mugg')],
      answer: 'tick',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('election', 'To win an election'), opt('anarchy', 'To spread anarchy'), opt('ritual', 'A ritual'), opt('robbery', 'Robbery')],
      answer: 'election',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'Nothing was taken from a single house. And one thing the victims share after all: all forty-seven were on the register as Labour voters in the Eastbourne division.', out('motive', ['robbery'])),
    ],
    locksmith: [
      clue('l1', 'fact', 'Henry Hyde was caught in Scotland three weeks ago. I fitted the lock on his cell myself.', out('killer', ['hyde'])),
    ],
    dock: [
      clue('d1', 'testimony', 'Brendan Bee sailed for New York a month ago. I watched him go aboard.', out('killer', ['bee'])),
    ],
    hotel: [
      clue('h1', 'fact', 'Colonel Moran is in India shooting tigers. He sends the hotel a postcard every week to annoy the manager.', out('killer', ['moran'])),
    ],
    tobacconist: [
      clue('t1', 'fact', 'The Professor never strikes without his Colonel. With Moran out of the country, Moriarty has nobody to pull a trigger.', out('mastermind', ['moriarty'], ['h1'])),
    ],
    apothecary: [
      clue('a1', 'evidence', 'Not a candle, a symbol or a drop of wax at any of the doorways: nothing a Satanist leaves behind.', out('mastermind', ['mallory']), out('motive', ['ritual'])),
    ],
    playhouse: [
      clue('p1', 'fact', 'Grasshopper’s anarchists have printed a pamphlet condemning the killings. Anarchists shoot kings and ministers, not housewives.', out('motive', ['anarchy'])),
    ],
    bank: [
      clue('b1', 'fact', 'Commissioner Mugg stands for no office, and the murders may cost him his post. He has everything to lose.', out('mastermind', ['mugg'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Before the killings, Labour led the polls in Eastbourne by a wide margin. Since then Sir Leroy Tick has spoken of nothing but “law and order”, and the lead is gone.'),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'Sean Byron, one of Sir Leroy’s canvassers, bought a revolver here two weeks ago. He had his canvass books under his arm.'),
    ],
    pub: [
      clue('u1', 'testimony', 'Byron drinks here. He told us Sir Leroy said to him: “Do whatever it takes to wipe out that Labour lead.”'),
    ],
    park: [
      clue('k1', 'testimony', 'Byron is not right in the head. He talks to his canvass books, and ticks off names.'),
    ],
    carriagedepot: [
      clue('c1', 'herring', 'Alistair Mallory hired a black carriage for midnight on the full moon. He wanted it draped in red.'),
    ],
    museum: [
      clue('m1', 'herring', 'Caesar Grasshopper reads in our library every day. He is writing a very long book against the government.'),
    ],
  },
  explanation: [
    'Sean Byron, a Whig canvasser and an unbalanced man, set a new low for an election campaign: with his canvass books in hand, he went from door to door and shot the opposition’s supporters.',
    'Sir Leroy Tick never ordered murder. But he told his aide to “do whatever it takes” to wipe out the Labour lead, and he gained twice over: fewer Labour votes, and a “law and order” crisis to campaign on.',
  ],
};
