import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const rewrittenDeath: Case = {
  id: 'cb1-06',
  book: 1,
  number: 6,
  title: 'The Rewritten Death',
  intro: [
    'Holmes and Watson are in the stalls for the third act of the Playhouse mystery. The star, Roderick Garrick, in a crimson uniform, plays the officer who unmasks a murderer. His understudy, Vance Hillyard, watches every move from the wings, while the owner, Ogden Bennett, worried about poor ticket sales, paces behind the scenery.',
    'Regina Fulton, the playwright’s wife, weeps under questioning on stage. Albert Boswell, in the green tunic of the Rifle Brigade, stands beside her. Garrick names Boswell as the killer, Boswell draws a revolver, and the two men struggle. One shot, then a second. Boswell falls dead between the footlights.',
    'Garrick swears the second shot was not his. The prop-master, Cliff Acker, insists he loaded only blanks. The playwright, Stephen Fulton, waves away talk of an affair between his wife and Boswell, and says he changed the knife to a revolver only for the drama.',
    'Holmes must find the killer and the motive.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who killed Albert Boswell?',
      options: [opt('hillyard', 'Vance Hillyard'), opt('sfulton', 'Stephen Fulton'), opt('acker', 'Cliff Acker'), opt('bennett', 'Ogden Bennett')],
      answer: 'hillyard',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('starspart', 'To take the star’s part'), opt('jealousy', 'Jealousy over Regina Fulton'), opt('publicity', 'A scandal to sell tickets'), opt('grudge', 'An old grudge against Boswell')],
      answer: 'starspart',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'The fatal bullet is a live round from a carbine, not the stage revolver, and it struck Boswell from the left, from the direction of the wings.'),
    ],
    playhouse: [
      clue('p1', 'testimony', 'Mr Stephen Fulton watched the third act from the front row of the stalls, two seats from Dr Watson. He never went backstage.', out('killer', ['sfulton'], ['y1'])),
    ],
    pub: [
      clue('u1', 'testimony', 'Cliff Acker? He spent the whole third act under the stage, working the trapdoor for the ghost, with two stagehands beside him. He told us so over a pint, and so did they.', out('killer', ['acker'])),
    ],
    tobacconist: [
      clue('t1', 'testimony', 'Mr Bennett came in at the interval and stayed through the third act, buying cigars and complaining about his takings. He ran out when he heard the screams.', out('killer', ['bennett'])),
    ],
    hotel: [
      clue('h1', 'evidence', 'Boswell’s letters in his room are all to a widow in Bath he hoped to marry. There is not a line to Regina Fulton.', out('motive', ['jealousy'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Vance Hillyard joined the company only a month ago, from Edinburgh. Boswell had never met him before the first rehearsal.', out('motive', ['grudge'])),
    ],
    bank: [
      clue('b1', 'fact', 'Bennett had sold a month of advance tickets. The police have closed the Playhouse, and every ticket must be refunded. The murder has ruined him.', out('motive', ['publicity'])),
    ],
    apothecary: [
      clue('a1', 'evidence', 'Mr Hillyard came to have his eyes tested. He cannot tell red from green, though he begged us to tell no one in the theatre.'),
    ],
    museum: [
      clue('m1', 'fact', 'The Guards wore scarlet, the Rifle Brigade dark green. Under gaslight, to some eyes, the two tunics look exactly alike.'),
    ],
    park: [
      clue('k1', 'testimony', 'Every morning a young actor rehearses here, always the same speech, Garrick’s, never his own.'),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'A carbine was redeemed here on the day of the murder by a young man who signed the ticket "V. H."'),
    ],
    locksmith: [
      clue('l1', 'herring', 'Bennett had the stage door lock changed last week, after a burglary of the costume store.'),
    ],
    carriagedepot: [
      clue('c1', 'herring', 'After the shooting Regina Fulton took a cab to the hospital, and would not stop crying the whole way.'),
    ],
    dock: [
      clue('d1', 'herring', 'Boswell owed a sailor money from a card game. The sailor shipped out to Lisbon a week ago.'),
    ],
  },
  explanation: [
    'Vance Hillyard wanted Garrick’s part, and Garrick showed no sign of retiring. He rewrote the scene to suit himself: when the stage revolver fired its blank, he would fire a real carbine from the wings at the officer in the scarlet tunic.',
    'But Hillyard is colour-blind. Under the gaslights, Garrick’s crimson and Boswell’s green were the same to him, and he shot the wrong man.',
  ],
};
