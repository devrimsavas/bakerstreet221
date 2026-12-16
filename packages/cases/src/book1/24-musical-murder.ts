import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const musicalMurder: Case = {
  id: 'cb1-24',
  book: 1,
  number: 24,
  title: 'The Musical Murder',
  intro: [
    'The pianist William Minor and his string quartet are the rage of London, and Holmes and Watson have front-row seats. In the middle of the finale, a new piece called “Goodbye, Dolly”, Minor is struck dead by an arrow through the heart.',
    'The Yard seals the Playhouse and questions the rest of the quartet: the cellist Beatrice Flatty, the harpist Jeffrey DeSharpe and the violinist Heide Minor, William’s wife of many years. The owner, Major G. F. Keys, and the concert promoter Octavia Scales are questioned too.',
    '“We found the arrow easily enough,” Lestrade complains, “but we can’t find a bow anywhere!” “If you cannot find a bow at a string concert,” Holmes replies, “you are looking without seeing.”',
    'As he died, Minor struck three notes on the piano: a G, an F and then an E-flat. Holmes, a musician himself, must name the killer, the motive and the weapon.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who killed William Minor?',
      options: [opt('desharpe', 'Jeffrey DeSharpe'), opt('keys', 'Major G. F. Keys'), opt('heide', 'Heide Minor'), opt('flatty', 'Beatrice Flatty')],
      answer: 'desharpe',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('stolen', 'A stolen composition'), opt('jealousy', 'Jealousy'), opt('money', 'His money'), opt('contract', 'A broken contract')],
      answer: 'stolen',
    },
    {
      id: 'weapon',
      prompt: 'What shot the arrow?',
      options: [opt('harp', 'A harp string'), opt('violinbow', 'A violin bow'), opt('crossbow', 'A crossbow'), opt('longbow', 'A longbow')],
      answer: 'harp',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'The arrow came in low and from the stage itself, not from the stalls or the boxes. The hall has been searched end to end: no longbow, no crossbow.', out('weapon', ['crossbow', 'longbow'])),
    ],
    playhouse: [
      clue('p1', 'testimony', 'Major Keys watched the whole concert from his own box above the stalls. He never came down until the screaming started.', out('killer', ['keys'], ['y1'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Our critic was watching Heide Minor at that moment: she was in the middle of a violin solo, both hands busy.', out('killer', ['heide']), out('motive', ['jealousy'])),
    ],
    pub: [
      clue('u1', 'testimony', 'From the front row I saw Miss Flatty bowing her cello hard on that same bar, eyes shut.', out('killer', ['flatty'])),
    ],
    museum: [
      clue('m1', 'fact', 'A violin bow has no spring in it. It could not shoot an arrow across a room. A harp, though, is full of tight strings.', out('weapon', ['violinbow'])),
    ],
    dock: [
      clue('d1', 'fact', 'William Minor left everything to a seamen’s charity. Nobody at the Playhouse gains a penny.', out('motive', ['money'])),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'Octavia Scales signed a five-year contract with Minor last week. His death ruins her.', out('motive', ['contract'])),
    ],
    park: [
      clue('k1', 'fact', 'Holmes: on a piano, E-flat and D-sharp are the very same key.'),
    ],
    hotel: [
      clue('h1', 'evidence', 'In DeSharpe’s room: a yellowed manuscript, “Farewell, Dolly”, dated three years ago, in his own hand.'),
    ],
    bank: [
      clue('b1', 'evidence', 'All royalties for “Goodbye, Dolly” are paid to William Minor alone.'),
    ],
    carriagedepot: [
      clue('c1', 'herring', 'Major G. F. Keys: G and F, just like the first two notes! The cabmen are betting on him.'),
    ],
    apothecary: [
      clue('a1', 'herring', 'Heide Minor buys a sleeping draught every week. She says her husband practised all night.'),
    ],
    locksmith: [
      clue('l1', 'herring', 'Octavia Scales had me open the Playhouse safe after the murder. It was empty.'),
    ],
    tobacconist: [
      clue('t1', 'herring', 'Beatrice Flatty and Minor quarrelled loudly here last week, about the tempo.'),
    ],
  },
  explanation: [
    'The harpist Jeffrey DeSharpe had written “Goodbye, Dolly” years before, and William Minor stole it and put his own name on it. DeSharpe made sure the finale was Minor’s last.',
    'In the middle of the piece he fitted an arrow to his harp, drew back a string and let fly: the “bow” Lestrade could not find. Dying, Minor struck G, F and E-flat; but an E-flat is also a D-sharp. The notes said “G. F. D-sharp”, not Major G. F. Keys.',
  ],
};
