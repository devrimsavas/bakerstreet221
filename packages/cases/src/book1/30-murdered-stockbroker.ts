import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const murderedStockbroker: Case = {
  id: 'cb1-30',
  book: 1,
  number: 30,
  title: 'The Murdered Stockbroker',
  intro: [
    'Miss Mary Rosedale comes to Holmes in great distress. Her employer, Jonathan Bailey of the brokers Bailey & Coopersfield, was murdered last night. She is upset that Bailey’s wife Jenny seems not to care, and because, besides being his secretary, she was also his mistress.',
    'Bailey was shot through the heart outside the Tobacconist’s after leaving work. By the time help came, the gunman had vanished. The Yard has made little progress.',
    'Lately, she says, Bailey was under pressure at work and at home. A rival broker, Henry Lancelot, has been undercutting the firm to drive it out of business, and Jenny has begun drinking heavily, which worried Jonathan greatly.',
    'The firm: Bailey’s partner and old friend Barry Coopersfield, Miss Rosedale as secretary, and a timid clerk, Lionel Reinfield. The office is near the Dock, though much business is done over lunch at the Hotel. Holmes must find the murderer, the motive and where the murder weapon is.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who murdered Jonathan Bailey?',
      options: [opt('coopersfield', 'Barry Coopersfield'), opt('jenny', 'Jenny Bailey'), opt('lancelot', 'Henry Lancelot'), opt('reinfield', 'Lionel Reinfield')],
      answer: 'coopersfield',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('insurance', 'Insurance money'), opt('jealousy', 'Jealousy'), opt('rivalry', 'Business rivalry'), opt('robbery', 'Robbery')],
      answer: 'insurance',
    },
    {
      id: 'weapon',
      prompt: 'Where is the murder weapon?',
      options: [opt('props', 'In the Playhouse prop room'), opt('river', 'In the river'), opt('drain', 'In a drain by the Tobacconist’s'), opt('office', 'In the firm’s office')],
      answer: 'props',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'The bullet is a .45 from an American frontier revolver, a rare gun in London. His wallet and watch were not touched.', out('motive', ['robbery'])),
    ],
    hotel: [
      clue('h1', 'testimony', 'Mrs Bailey drank at our bar from six until eleven, when the barman put her into a cab. She did not know about her husband until morning.', out('killer', ['jenny']), out('motive', ['jealousy'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'At the moment of the shot Henry Lancelot was making a speech at a shareholders’ dinner, in front of two hundred guests.', out('killer', ['lancelot']), out('motive', ['rivalry'])),
    ],
    locksmith: [
      clue('l1', 'testimony', 'Lionel Reinfield locked the office at six and walked home with me. He lives next door, and he jumps when a cat sneezes.', out('killer', ['reinfield'])),
    ],
    dock: [
      clue('d1', 'testimony', 'The river police dragged the water off the Dock all morning. Nothing but bottles.', out('weapon', ['river'])),
    ],
    tobacconist: [
      clue('t1', 'testimony', 'The Yard searched my shop and every drain in the street on their hands and knees. They found nothing.', out('weapon', ['drain'])),
    ],
    pub: [
      clue('u1', 'testimony', 'The office charwoman: the Yard turned the firm’s office upside down this morning. Not even a pen-knife.', out('weapon', ['office'])),
    ],
    bank: [
      clue('b1', 'evidence', 'Last month Bailey and Coopersfield took out policies on each other’s lives. The survivor is paid twenty thousand pounds.'),
    ],
    museum: [
      clue('m1', 'evidence', 'Mr Coopersfield lent us an American “six-gun” for our Wild West exhibition last year. He took it back in the spring.'),
    ],
    carriagedepot: [
      clue('c1', 'testimony', 'At a quarter to seven Mr Coopersfield took my cab from near the Tobacconist’s to the Playhouse, where the Wild West Show was on.'),
    ],
    playhouse: [
      clue('p1', 'evidence', 'Our prop man counted the revolvers in the Wild West bin this morning. There is one more than there should be.'),
    ],
    apothecary: [
      clue('a1', 'herring', 'Jenny Bailey buys a headache powder every morning. She says it is the only thing that helps.'),
    ],
    park: [
      clue('k1', 'herring', 'Mary Rosedale and Mr Bailey used to sit on that bench at lunchtime, until his wife found out.'),
    ],
    pawnbroker: [
      clue('w1', 'herring', 'Lionel Reinfield pawned his grandfather’s pistol here years ago. It is still on my shelf, rusted solid.'),
    ],
  },
  explanation: [
    'Worried by Henry Lancelot’s competition, Barry Coopersfield found another way to make money. He persuaded Bailey that they should insure each other’s lives, with the survivor taking the money.',
    'Once the policy was signed, Coopersfield took his souvenir frontier revolver, followed Bailey after work and shot him outside the Tobacconist’s. Then he went to the Wild West Show at the Playhouse, slipped into the prop room dressed as a stagehand, and dropped his revolver into a bin full of revolvers from the show.',
  ],
};
