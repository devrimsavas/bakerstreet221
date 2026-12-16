import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const wellInformedThief: Case = {
  id: 'cb1-19',
  book: 1,
  number: 19,
  title: 'The Well-Informed Thief',
  intro: [
    'Mrs Joan Haigh, a cheerful widow with a small flat in Newchester Downs, has lost her whole life savings to a thief. The theft happened between half past three and four last Monday, while she took her walk in the Park. “I walk at exactly that time every day, Mr Holmes.”',
    'What was odd? “The thief knew exactly where to look. He found my diamonds in a loose brick in the fireplace, and my gold coins in the ceiling. He even took my tattered bath mat, with twenty-pound notes sewn inside. Nothing else was touched. And I never told a soul where anything was.”',
    'She has no visitors except her nephew Rance, a dock worker, and her neighbours Alice and Ridley Cranapple; Ridley keeps a pawnshop. In the week before the theft she gave a donation to the Reverend Smith at church, had a tooth pulled by the dentist Harrison Beale, and bought food at Oscar Kruger’s market.',
    'Holmes must find out who stole her savings, and how the thief knew where to look.',
  ],
  questions: [
    {
      id: 'thief',
      prompt: 'Who stole Mrs Haigh’s savings?',
      options: [opt('beale', 'Harrison Beale'), opt('rance', 'Rance, her nephew'), opt('ridley', 'Ridley Cranapple'), opt('smith', 'The Reverend Smith')],
      answer: 'beale',
    },
    {
      id: 'how',
      prompt: 'How did the thief know where to look?',
      options: [opt('serum', 'A truth serum during dental work'), opt('spying', 'He watched her hide them'), opt('notes', 'He found her written notes'), opt('search', 'He searched the flat')],
      answer: 'serum',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'Not a drawer opened, not a cushion moved. The thief went straight to three hiding places and nowhere else.', out('how', ['search'])),
    ],
    locksmith: [
      clue('l1', 'evidence', 'I went through the flat for the Yard. There is not one scrap of paper in it about money. She can barely write her name.', out('how', ['notes'])),
    ],
    bank: [
      clue('b1', 'fact', 'Mrs Haigh drew out all her savings in gold and notes eleven years ago, long before any of her present neighbours moved in.', out('how', ['spying'])),
    ],
    dock: [
      clue('d1', 'testimony', 'Rance worked the Monday shift on the Orion, two till six. I paid him myself.', out('thief', ['rance'])),
    ],
    pawnbroker: [
      clue('w1', 'testimony', 'Ridley’s assistant: Mr Cranapple was behind this counter the whole of Monday afternoon, haggling over a clock.', out('thief', ['ridley'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Funeral notice: the Reverend Smith conducted the service at half past three on Monday, at the other end of the parish.', out('thief', ['smith'])),
    ],
    apothecary: [
      clue('a1', 'evidence', 'Mr Beale the dentist bought scopolamine here last month, enough for many patients. He said it was for difficult extractions.'),
    ],
    hotel: [
      clue('h1', 'testimony', 'Mrs Haigh told our porter that she dozed off in the dentist’s chair and woke to find an hour had gone.'),
    ],
    pub: [
      clue('u1', 'testimony', 'Harrison Beale owes money at every card table in this street.'),
    ],
    carriagedepot: [
      clue('c1', 'testimony', 'On Monday at twenty-five to four I dropped a man with a doctor’s bag at Newchester Downs.'),
    ],
    museum: [
      clue('m1', 'fact', 'Scopolamine, given in a small dose, puts the patient in a dream in which they will answer any question, and remember nothing after.'),
    ],
    tobacconist: [
      clue('t1', 'herring', 'Oscar Kruger delivers groceries to half of Newchester Downs. He knows every kitchen door.'),
    ],
    park: [
      clue('k1', 'herring', 'Alice Cranapple walks in the Park too, though never at the same hour as Mrs Haigh.'),
    ],
    playhouse: [
      clue('p1', 'herring', 'Rance tried to sell us a diamond brooch for a prop. We think it was paste.'),
    ],
  },
  explanation: [
    'The dentist Harrison Beale was ruined by his card playing. When Mrs Haigh came to have her tooth pulled, he gave her a truth serum instead of an ordinary anaesthetic.',
    'In her dream she answered all his questions: where she hid her diamonds, her gold and her notes, and when she would be out of the flat. On Monday at half past three Beale let himself in and went straight to all three places.',
  ],
};
