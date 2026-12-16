import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const chameleonsVengeance: Case = {
  id: 'cb1-03',
  book: 1,
  number: 3,
  title: 'The Chameleon’s Vengeance',
  intro: [
    'Byron Chivers, a friend of Holmes since boyhood, has arrived from Switzerland with a fine pocket watch as a gift. Tonight he, Watson and Holmes are going to the Playhouse, where Holmes has been invited to play a violin duet with the virtuoso Alfredo Fetuchinni.',
    'As they wait for their carriage, Inspector Lestrade rushes up: the Chameleon, a master of disguise whom Holmes sent to prison a year ago today, has escaped and sworn revenge.',
    'At the Playhouse the patroness Madam Clara Leslie presents Holmes with a potted geranium. The cabman Jerome Magnuson promises to return after the concert. Watson comes back from the cloakroom unable to speak above a croak, and the director, Sir Charles Higginbottom, who shows them to their balcony seats, is deathly pale.',
    'Holmes must discover what deadly surprise the Chameleon has prepared, where it is hidden, and whose face the Chameleon is wearing.',
  ],
  questions: [
    {
      id: 'surprise',
      prompt: 'What is the Chameleon’s surprise?',
      options: [opt('explosives', 'Explosives'), opt('poison', 'Poison'), opt('sniper', 'A hidden rifleman'), opt('snake', 'A venomous snake')],
      answer: 'explosives',
    },
    {
      id: 'hiding',
      prompt: 'Where is it hidden?',
      options: [opt('violincase', 'In the violin case'), opt('geranium', 'In the potted geranium'), opt('watch', 'In the Swiss pocket watch'), opt('seat', 'Under Holmes’s balcony seat')],
      answer: 'violincase',
    },
    {
      id: 'chameleon',
      prompt: 'Who is the Chameleon?',
      options: [
        opt('lestrade', 'The man posing as Inspector Lestrade'),
        opt('higginbottom', 'Sir Charles Higginbottom'),
        opt('leslie', 'Madam Clara Leslie'),
        opt('magnuson', 'Jerome Magnuson'),
        opt('watson', 'Dr. Watson'),
        opt('chivers', 'Byron Chivers'),
      ],
      answer: 'lestrade',
    },
  ],
  clues: {
    playhouse: [
      clue('p1', 'fact', 'No food or drink is served in the balcony. The ushers searched every seat in Holmes’s box before the doors opened and found nothing.', out('surprise', ['poison']), out('hiding', ['seat'])),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'Madam Leslie’s geranium came from my neighbour’s nursery. I tipped it out myself: soil, roots and nothing else, certainly nothing alive.', out('hiding', ['geranium']), out('surprise', ['snake'])),
    ],
    park: [
      clue('k1', 'fact', 'From the park you can see the whole Playhouse. No window, roof or gallery looks onto the balcony boxes.', out('surprise', ['sniper'])),
    ],
    locksmith: [
      clue('l1', 'evidence', 'Mr Chivers asked me to clean the Swiss watch before he gave it away. I had it in pieces: springs and wheels, nothing more.', out('hiding', ['watch'])),
    ],
    apothecary: [
      clue('a1', 'testimony', 'Dr. Watson bought throat lozenges here at noon. His voice was already gone, long before he went near the Playhouse.', out('chameleon', ['watson'])),
    ],
    museum: [
      clue('m1', 'fact', 'Sir Charles has had a weak heart for years and is always pale. Madam Leslie is barely five feet tall, and the Chameleon is a tall man.', out('chameleon', ['higginbottom', 'leslie'])),
    ],
    carriagedepot: [
      clue('c1', 'testimony', 'Magnuson has driven for us for twenty years and waited at the kerb all evening. Mr Chivers rode with Holmes and never left his side.', out('chameleon', ['magnuson', 'chivers'])),
    ],
    scotlandyard: [
      clue('y1', 'testimony', 'Inspector Lestrade has been at his desk all evening, writing reports. The desk sergeant brought him tea every hour.'),
    ],
    dock: [
      clue('d1', 'fact', 'A keg of blasting powder was stolen from a barge at the Dock this morning.'),
    ],
    tobacconist: [
      clue('t1', 'testimony', 'Fetuchinni left the duet violin in its case backstage for an hour. A tall policeman was seen near it.'),
    ],
    pub: [
      clue('u1', 'testimony', 'A tall man in an inspector’s coat asked me the way to the Playhouse stage door. Odd, the real police all know it.'),
    ],
    bank: [
      clue('b1', 'herring', 'Sir Charles Higginbottom owes this bank a great deal of money. He looked ill when he came in to ask for more time.'),
    ],
    hotel: [
      clue('h1', 'herring', 'Madam Leslie keeps a suite here and sends flowers to every performer she admires.'),
    ],
    newspaper: [
      clue('n1', 'fact', 'One year ago today Sherlock Holmes captured the Chameleon. At his trial he swore that Holmes would "go out with a bang".'),
    ],
  },
  explanation: [
    'The real Lestrade never left Scotland Yard. The Chameleon, disguised as the inspector, delivered the warning himself so that no one would question his presence at the Playhouse.',
    'While the violin lay unattended backstage, he packed the stolen blasting powder into its case, timed to go off when Holmes lifted the instrument for the duet finale.',
  ],
};
