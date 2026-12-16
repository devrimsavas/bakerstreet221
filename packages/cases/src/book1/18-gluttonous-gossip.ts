import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const gluttonousGossip: Case = {
  id: 'cb1-18',
  book: 1,
  number: 18,
  title: 'The Gluttonous Gossip',
  intro: [
    'Charles Maxwell, society editor, thought himself a brilliant journalist; most people thought him a spiteful gossip. Last week he collapsed at the Pub over his fourth plate of fish and chips. Three waiters carried the enormous man out to a food-delivery carriage parked outside, which raced him to hospital. He was dead on arrival.',
    'Bernard Quigley of the Thames Life Insurance Company has read the post-mortem: there was lead in Maxwell’s blood. Quigley believes he was poisoned, and will pay nothing until the murder is solved.',
    'The widow, Valerie Maxwell, wants her money and comes to Baker Street. The only other beneficiary is Maxwell’s younger brother Ivar, an assistant at the Apothecary. Maxwell had many enemies: the banker Ian Rutledge sued him three times for libel; the tobacconist Arnold Hawke publicly called him a liar; and the Hotel manager Fred Thrush thrashed him for hinting that Thrush’s wife Helen was carrying on with “the milkman”, one Harold Quail.',
    'Holmes declares it murder. He must find the killer, the motive and how it was done.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who killed Charles Maxwell?',
      options: [opt('quail', 'Harold Quail'), opt('ivar', 'Ivar Maxwell'), opt('thrush', 'Fred Thrush'), opt('rutledge', 'Ian Rutledge')],
      answer: 'quail',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('revenge', 'Revenge'), opt('insurance', 'The insurance money'), opt('libel', 'The libel suits'), opt('robbery', 'Robbery')],
      answer: 'revenge',
    },
    {
      id: 'method',
      prompt: 'How was he killed?',
      options: [opt('smothered', 'Smothered with bare hands'), opt('lead', 'Lead poisoning'), opt('food', 'Poisoned food'), opt('heart', 'Overeating stopped his heart')],
      answer: 'smothered',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'The lead in his blood is years old, from a lifetime of eating off pewter. Far too little to kill him. His purse and watch were still on him.', out('method', ['lead']), out('motive', ['robbery'])),
    ],
    pub: [
      clue('u1', 'testimony', 'Six other customers ate fish from the same pan that night, and every one of them went home well.', out('method', ['food'])),
    ],
    apothecary: [
      clue('a1', 'fact', 'A failing heart leaves a man grey. Maxwell’s face was purple, with tiny burst veins in the whites of his eyes and bruises at the nose: the face of a man who could not breathe.', out('method', ['heart'])),
    ],
    playhouse: [
      clue('p1', 'evidence', 'Ivar Maxwell sat in the gallery all evening. His ticket was torn at seven and he left at eleven with the crowd.', out('killer', ['ivar']), out('motive', ['insurance'])),
    ],
    bank: [
      clue('b1', 'testimony', 'Mr Rutledge chaired our board until ten that night. Besides, he had just won his third libel suit, and Maxwell was paying him.', out('killer', ['rutledge']), out('motive', ['libel'])),
    ],
    hotel: [
      clue('h1', 'testimony', 'Mr Thrush has not left the Hotel since his wife’s funeral. The staff take turns sitting with him.', out('killer', ['thrush'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Helen Thrush drowned herself the week Maxwell’s column named her and “the milkman”.'),
    ],
    carriagedepot: [
      clue('c1', 'testimony', 'Harold Quail drives the food carriage that took Maxwell. He sent the waiters back inside and insisted on driving alone. He is no milkman.'),
    ],
    park: [
      clue('k1', 'testimony', 'Quail used to walk here with Mrs Thrush on Sunday mornings. Since she died he sits on the same bench and talks to nobody.'),
    ],
    museum: [
      clue('m1', 'fact', 'The waiters say Maxwell was snoring when they laid him in the carriage. A man who snores is breathing.'),
    ],
    tobacconist: [
      clue('t1', 'herring', 'Arnold Hawke: I called him a liar and I’d say it again over his grave.'),
    ],
    pawnbroker: [
      clue('w1', 'herring', 'Valerie Maxwell pawned her late husband’s gold pen the morning after the funeral.'),
    ],
    locksmith: [
      clue('l1', 'herring', 'Maxwell had his office lock changed three times this year. He was afraid of everyone he wrote about.'),
    ],
    dock: [
      clue('d1', 'herring', 'Maxwell’s fish came off the morning boat from Grimsby, like everybody else’s.'),
    ],
  },
  explanation: [
    'Harold Quail, who drove the food carriage, was deeply in love with Helen Thrush. When Charles Maxwell exposed the affair in his column, Helen took her own life.',
    'When the waiters carried the unconscious Maxwell out to Quail’s carriage, Quail found his wife’s tormentor helpless in front of him. He covered the man’s face with his bare hands and held them there until he stopped breathing.',
  ],
};
