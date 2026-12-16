import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const limpingTaxCollector: Case = {
  id: 'cb1-20',
  book: 1,
  number: 20,
  title: 'The Limping Tax Collector',
  intro: [
    'Vera Alexander has hired Holmes to look into the apparent suicide of her husband Clarence, a tax collector. He was found on a grassy slope in the Park, a typewritten suicide note in one hand and an apothecary’s bottle marked “Poison” in the other.',
    'William Kenney, a commodities speculator, saw him die. He was jogging past a bench where Clarence sat, when Clarence jumped up gasping for air. “He went purple. He staggered a few feet, limping on his left leg, and fell.”',
    'Vera is certain he was murdered: “He was perfectly well in body and mind, Mr Holmes.” Clarence had been resting in the Park after a round of audits: the banker Stephen Guess, the locksmith Eric Wang, the museum superintendent Matthew Lerner, and the pawnbroker Phillip Pupil.',
    'Holmes must find the killer, the motive and how the crime was done.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who killed Clarence Alexander?',
      options: [opt('pupil', 'Phillip Pupil'), opt('guess', 'Stephen Guess'), opt('wang', 'Eric Wang'), opt('lerner', 'Matthew Lerner')],
      answer: 'pupil',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('taxfraud', 'To hide a tax fraud'), opt('robbery', 'Robbery'), opt('revenge', 'An old quarrel'), opt('bribe', 'A refused bribe')],
      answer: 'taxfraud',
    },
    {
      id: 'method',
      prompt: 'How was it done?',
      options: [opt('shoe', 'A poisoned needle in his shoe'), opt('drank', 'He drank the poison'), opt('food', 'Poisoned food'), opt('dart', 'A blowpipe dart')],
      answer: 'shoe',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'The poison is curare. Swallowed, it does no harm at all; it must enter the blood. His purse was untouched.', out('method', ['drank', 'food']), out('motive', ['robbery'])),
    ],
    apothecary: [
      clue('a1', 'evidence', 'The only mark on him is a tiny puncture in the sole of his left foot. Nothing on his neck, hands or face.', out('method', ['dart'], ['y1'])),
    ],
    bank: [
      clue('b1', 'testimony', 'Mr Guess sat with our auditors in the strong room all afternoon. He never left the building.', out('killer', ['guess'])),
    ],
    locksmith: [
      clue('l1', 'testimony', 'Eric Wang was fitting new locks at Scotland Yard from noon until six. Thirty constables walked past him.', out('killer', ['wang'])),
    ],
    museum: [
      clue('m1', 'testimony', 'Mr Lerner led a school party through the Egyptian rooms at that hour. Forty children can tell you so.', out('killer', ['lerner'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'In thirty years Clarence Alexander never took a bribe or had one offered. Everyone knew it was useless to try.', out('motive', ['bribe'])),
    ],
    carriagedepot: [
      clue('c1', 'testimony', 'Vera Alexander: Clarence never quarrelled with a living soul. Even the people he audited liked him.', out('motive', ['revenge'])),
    ],
    park: [
      clue('k1', 'testimony', 'William Kenney: before he sat down, Clarence took off his shoes and paddled in the pond. A little man sat on the next bench, very close to his shoes.'),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'Behind Mr Pupil’s counter: two sets of account books. The one for the tax man shows a fraction of what the other does.'),
    ],
    pub: [
      clue('u1', 'testimony', 'Kenney again: the same little man got to the body first and fussed over him, going through his pockets, “to loosen his collar”.'),
    ],
    tobacconist: [
      clue('t1', 'evidence', 'The suicide note was typed on a machine with a broken letter “e”. Mr Pupil sold me a typewriter like that last year, and bought it back.'),
    ],
    dock: [
      clue('d1', 'herring', 'Kenney lost a fortune on rubber last week. He jogs to keep his mind off it.'),
    ],
    hotel: [
      clue('h1', 'herring', 'Vera Alexander takes tea here every afternoon with a handsome young lawyer.'),
    ],
    playhouse: [
      clue('p1', 'herring', 'A melodrama here last month: a tax collector poisoned in a park. The papers called it far-fetched.'),
    ],
  },
  explanation: [
    'For years the pawnbroker Phillip Pupil had filed false tax returns, until Clarence Alexander found out. Facing prison, Pupil decided to kill him and make it look like suicide.',
    'When Clarence took off his shoes to paddle in the pond, Pupil slipped a needle dipped in curare into his left shoe. Clarence put it on, limped a few steps and collapsed. Pupil rushed up as if to help, and planted the typed note and the poison bottle in his hands.',
  ],
};
