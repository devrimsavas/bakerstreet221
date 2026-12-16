import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const spinstersWill: Case = {
  id: 'cb1-12',
  book: 1,
  number: 12,
  title: 'The Spinster’s Will',
  intro: [
    'The wealthy spinster Miss Murgatroyd Pierpoint has died in her sleep in her townhouse near the Park. On her nightstand: an unread newspaper, a packet of aspirin, and a bottle of brandy she kept "for medicinal purposes".',
    'Her will was read this morning. Her niece, Florence Catlett, gets five thousand pounds, forfeit if she marries within five years, which made her fiancé, the stevedore Elmo Wadsworth, explode. The maid, Daphne Farber, gets two thousand a year for as long as she cares for the poodle, Flopsy.',
    'To the druggist Ward Ramsey, Miss Pierpoint mockingly left a worked-out gold mine, "as worthless as his promises to marry me". Ramsey took it well; she had enjoyed telling him about it for years. The rest goes to the lawyer Meredith Ballard, on whom the short-sighted old lady relied for everything.',
    'Dr Watson examined her last week and found her in excellent health. He suspects foul play. Holmes must find the killer, the weapon and the motive.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who killed Miss Pierpoint?',
      options: [opt('ramsey', 'Ward Ramsey'), opt('catlett', 'Florence Catlett'), opt('wadsworth', 'Elmo Wadsworth'), opt('ballard', 'Meredith Ballard')],
      answer: 'ramsey',
    },
    {
      id: 'weapon',
      prompt: 'What was the weapon?',
      options: [opt('pills', 'Sleeping pills'), opt('brandy', 'Poisoned brandy'), opt('pillow', 'A pillow'), opt('arsenic', 'Arsenic')],
      answer: 'pills',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('diamonds', 'A diamond field near the mine'), opt('estate', 'The rest of her estate'), opt('marriage', 'To be free to marry'), opt('revenge', 'Revenge for her mockery')],
      answer: 'diamonds',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'No sign of a struggle; she died in a very deep sleep. The brandy in the bottle is clean.', out('weapon', ['pillow', 'brandy'])),
    ],
    apothecary: [
      clue('a1', 'fact', 'Arsenic would have made her violently ill first; there is none of that here. But Mr Ramsey makes up her aspirin himself, and her last packet came from this shop.', out('weapon', ['arsenic'])),
    ],
    hotel: [
      clue('h1', 'testimony', 'Miss Catlett has been staying here a fortnight. That night she was at the ball downstairs until three, then went straight to bed.', out('killer', ['catlett'])),
    ],
    dock: [
      clue('d1', 'testimony', 'Elmo Wadsworth worked the night shift unloading the Orion. He never left the quay.', out('killer', ['wadsworth']), out('motive', ['marriage'], ['h1'])),
    ],
    carriagedepot: [
      clue('c1', 'testimony', 'I drove Lawyer Ballard to the Edinburgh train a week ago, and brought him back from it only this morning.', out('killer', ['ballard'])),
    ],
    pawnbroker: [
      clue('w1', 'fact', 'Miss Pierpoint pawned her jewels here years ago and lived on an annuity. "The rest of her estate" is a few chairs and a poodle.', out('motive', ['estate'])),
    ],
    park: [
      clue('k1', 'testimony', 'The bitter one was always Miss Pierpoint. Ramsey laughed off her jokes for twenty years. Why kill over a joke now?', out('motive', ['revenge'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'From our Cape correspondent: diamonds have been found next to an old gold claim. Land that was worthless last month is now worth a fortune.'),
    ],
    bank: [
      clue('b1', 'evidence', 'Last month Mr Ramsey asked us what mining rights near the Cape are worth these days.'),
    ],
    museum: [
      clue('m1', 'fact', 'A sleeping draught pressed into a tablet looks exactly like aspirin to anyone who cannot see well.'),
    ],
    locksmith: [
      clue('l1', 'herring', 'Miss Pierpoint changed her locks three times this year. She was sure her maid was stealing the brandy.'),
    ],
    tobacconist: [
      clue('t1', 'herring', 'Lawyer Ballard buys the most expensive cigars in the shop, and always on credit.'),
    ],
    playhouse: [
      clue('p1', 'herring', 'Daphne Farber brings the poodle to every matinee. It barks at the villain.'),
    ],
    pub: [
      clue('u1', 'herring', 'Elmo Wadsworth swore here that the old woman would never stop him marrying his Florence.'),
    ],
  },
  explanation: [
    'Ward Ramsey learned that a rich diamond field had been found next to the "worthless" gold mine Miss Pierpoint meant to leave him. The joke had suddenly become a fortune.',
    'He made up sleeping tablets to look like aspirin and swapped them into the packet on her nightstand. The short-sighted old lady took her usual dose and never woke up.',
  ],
};
