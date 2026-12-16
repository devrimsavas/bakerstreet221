import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const amorousSailor: Case = {
  id: 'cb1-14',
  book: 1,
  number: 14,
  title: 'The Amorous Sailor',
  intro: [
    'From the journal of Dr Watson: A telegram from Singapore told me that Willie Dryden, a merchant seaman friend of mine with a famous eye for the ladies, meant to marry. On his next stop in London he would wed Mitzi Cornwallis, a pub waitress, and he wanted me as best man.',
    'A week later the wedding was held in the Hotel ballroom, with Holmes beside me. Mitzi’s parents, Nils and Clovis Cornwallis, seemed eager to see her married, and all went smoothly. In the receiving line I stood behind a veiled lady in black. I kissed the bride and turned to shake Willie’s hand. He looked at me, puzzled, put his hand to his mouth, and fell down dead.',
    'Holmes caught the lady in black as she ran for a side door. Under the veil she was a young Oriental woman. Inspector Gregson questioned her for hours; she said nothing at all.',
    'Holmes only looked at poor Willie’s left hand, and said he knew who the woman was, why she had done it, and how.',
  ],
  questions: [
    {
      id: 'identity',
      prompt: 'Who is the lady in black?',
      options: [opt('wife', 'Dryden’s wife'), opt('sweetheart', 'A sweetheart he abandoned'), opt('assassin', 'A hired assassin'), opt('servant', 'A servant of the Cornwallis family')],
      answer: 'wife',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('bigamy', 'His second marriage'), opt('debt', 'A gambling debt in Singapore'), opt('insurance', 'An insurance policy'), opt('opium', 'He betrayed the opium traders')],
      answer: 'bigamy',
    },
    {
      id: 'method',
      prompt: 'How was he killed?',
      options: [opt('lipstick', 'A poisoned kiss'), opt('needle', 'A poisoned needle'), opt('champagne', 'Poisoned champagne'), opt('dart', 'A blowpipe dart')],
      answer: 'lipstick',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'The surgeon went over every inch of him. No puncture, no scratch, no mark of any needle or dart.', out('method', ['needle', 'dart'])),
    ],
    hotel: [
      clue('h1', 'testimony', 'All the guests drank champagne from the same bottles. Mr Dryden’s glass was still full when he fell.', out('method', ['champagne'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Our Singapore correspondent: Dryden paid every debt before he sailed. No one there wanted him dead for money, and no one hires a killer for nothing.', out('motive', ['debt']), out('identity', ['assassin'])),
    ],
    pub: [
      clue('u1', 'testimony', 'Nobody here has ever seen her. She never served the Cornwallises or anyone else in London.', out('identity', ['servant'])),
    ],
    apothecary: [
      clue('a1', 'fact', 'Ten years under the tropical sun, and a band of white skin round the ring finger. That man wore a wedding ring until a very few weeks ago.'),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'A sailor pawned a plain gold wedding ring here last week. The inscription is in Malay. An abandoned sweetheart does not get a ring like that.', out('identity', ['sweetheart'], ['a1'])),
    ],
    bank: [
      clue('b1', 'fact', 'Willie Dryden had no insurance policy and no savings. His death leaves nothing to anyone.', out('motive', ['insurance'])),
    ],
    tobacconist: [
      clue('t1', 'testimony', 'Dryden carried tea, never opium. He was the last man the Canton traders would bother with.', out('motive', ['opium'])),
    ],
    museum: [
      clue('m1', 'fact', 'Some Malay poisons work through the skin of the lips. A little on the mouth is enough.'),
    ],
    playhouse: [
      clue('p1', 'testimony', 'Our make-up girl noticed: the lady in black had painted her lips very thickly, but under the veil she never once touched them.'),
    ],
    dock: [
      clue('d1', 'evidence', 'The ship from Singapore that arrived three days before the wedding carried one woman travelling alone, booked as "Mrs W. D."'),
    ],
    carriagedepot: [
      clue('c1', 'herring', 'Mitzi’s father hired four carriages for the wedding and haggled over every one.'),
    ],
    locksmith: [
      clue('l1', 'herring', 'The side door of the ballroom has been broken for a month. Anyone could have slipped in or out.'),
    ],
    park: [
      clue('k1', 'herring', 'Mitzi Cornwallis had three other suitors this year. One of them still writes her poems.'),
    ],
  },
  explanation: [
    'The white band of untanned skin on Willie’s ring finger told Holmes that the sailor had taken off a wedding ring only weeks before. He had no business marrying Mitzi: he already had a wife in Singapore.',
    'That wife followed him to London. When she learned he was to marry again, she took her place in the receiving line in black, her lips painted with poison, and gave her husband the kiss of death.',
  ],
};
