import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const unholyMan: Case = {
  id: 'cb1-01',
  book: 1,
  number: 1,
  title: 'The Unholy Man',
  intro: [
    'A travelling preacher, never seen without a heavy Bible bound in red morocco, has been found stabbed in his balcony seat at the Playhouse during a performance of Hamlet.',
    'Duchess Tallcourt, who had brought him to the play, found the body when she returned after the interval. The Bible was gone. On the floor lay a German cigarette and a packet of aspirin.',
    'The Duchess had lately withdrawn her favour from the Bishop of Whittenfroth to support the newcomer, which angered both the Bishop and the Duke. On stage, the impoverished actor-manager Earl Longworth played the Prince, and had been courting the Tallcourts’ daughter, Anastasia.',
    'Scotland Yard wants to know who killed the preacher, with what weapon, and why.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who killed the preacher?',
      options: [
        opt('duchess', 'Duchess Tallcourt'),
        opt('duke', 'Duke Tallcourt'),
        opt('bishop', 'The Bishop of Whittenfroth'),
        opt('longworth', 'Earl Longworth'),
        opt('anastasia', 'Lady Anastasia'),
      ],
      answer: 'longworth',
    },
    {
      id: 'weapon',
      prompt: 'What was the weapon?',
      options: [
        opt('dagger', 'A sailor’s dagger'),
        opt('sword', 'A sword'),
        opt('hatpin', 'A hatpin'),
        opt('letteropener', 'A letter opener'),
        opt('poison', 'Poison'),
      ],
      answer: 'sword',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [
        opt('manuscript', 'A priceless manuscript'),
        opt('jealousy', 'Jealousy'),
        opt('faith', 'A quarrel over faith'),
        opt('inheritance', 'An inheritance'),
        opt('blackmail', 'Blackmail'),
      ],
      answer: 'manuscript',
    },
  ],
  clues: {
    playhouse: [
      clue('p1', 'evidence', 'The wound is long and wide, driven deep by a heavy blade. Nothing as slight as a hatpin or a letter opener could have made it.', out('weapon', ['hatpin', 'letteropener'])),
    ],
    scotlandyard: [
      clue('y1', 'fact', 'The police surgeon reports a single thrust to the heart. There is no trace of poison in the body.', out('weapon', ['poison'])),
    ],
    dock: [
      clue('d1', 'evidence', 'A boatman fished a sailor’s dagger out of the river near the Playhouse. It has lain in the mud for weeks and carries no blood.', out('weapon', ['dagger'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'The Bishop of Whittenfroth preached evensong across the river that night. Three hundred worshippers watched him in the pulpit until long after the play had ended.', out('killer', ['bishop'])),
      clue('n2', 'fact', 'Last month the original manuscript of Hamlet was stolen from an exhibition on the Riviera. The thief is described as a sunburnt man in clerical black.'),
    ],
    bank: [
      clue('b1', 'testimony', 'The banker Mr Pruett spent the whole interval in the Playhouse bar with the Duke and Duchess, arguing over the Duke’s debts. A dozen people heard them.', out('killer', ['duke', 'duchess'])),
    ],
    park: [
      clue('k1', 'testimony', 'The park keeper saw Lady Anastasia at the gates with a young officer from before the interval until eleven o’clock.', out('killer', ['anastasia'])),
    ],
    carriagedepot: [
      clue('c1', 'testimony', 'The cabman who drove the preacher says he boasted all the way of a sale that would make him rich. Not one word about saving souls, nor about anybody’s secrets.', out('motive', ['faith', 'blackmail'])),
    ],
    hotel: [
      clue('h1', 'testimony', 'The preacher took his meals alone and courted no one. He owned nothing but the clothes he stood in, and left no will.', out('motive', ['jealousy', 'inheritance'])),
    ],
    tobacconist: [
      clue('t1', 'herring', 'German cigarettes are rare in London. The Bishop of Whittenfroth buys a box of them every week.'),
    ],
    pub: [
      clue('u1', 'fact', 'Earl Longworth never touches tobacco. He says it ruins an actor’s voice.'),
    ],
    apothecary: [
      clue('a1', 'evidence', 'Only one customer bought that brand of aspirin this month: Earl Longworth, for the headaches the stage lights give him.'),
    ],
    museum: [
      clue('m1', 'fact', 'Earl Longworth is a recognised authority on old manuscripts. Last week he examined a “Bible” for the Duke, and would not say what lay inside its covers.'),
    ],
    pawnbroker: [
      clue('w1', 'testimony', 'A man offered me a handwritten book this morning and ran off when I asked where it came from. The verse in it looked very old.'),
    ],
    locksmith: [
      clue('l1', 'evidence', 'I opened the Playhouse prop room for the Yard. The sword for the duel scene was back on its rack, wiped clean, though the stage manager swears he left it dusty.'),
    ],
  },
  explanation: [
    'The preacher was no preacher. He was the thief who had stolen the Hamlet manuscript on the Riviera, where he also caught his sunburn. He hid it inside a Bible cover and asked Longworth to authenticate it, hoping to sell it to the Duke.',
    'Longworth, desperate to save his bankrupt company, killed him during the interval with the duel sword from the prop room and took the manuscript. Since he never smokes, he dropped a German cigarette to point at the Bishop, but in his hurry he lost his own packet of aspirin.',
  ],
};
