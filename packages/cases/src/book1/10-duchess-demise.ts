import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const duchessDemise: Case = {
  id: 'cb1-10',
  book: 1,
  number: 10,
  title: 'The Duchess’s Demise',
  intro: [
    'This afternoon the kindly Duchess of Barrington was found in her sitting room at Barrington Manor, killed by a blow from the fireplace poker. The housemaid, Maggie Wyatt, says a bridge party was going on below. The Duchess, a fine player, only watched.',
    'The players were Lucy Blackthorn, her niece; Colin Rodney, Lucy’s suitor; Alex Stafford, a retired music-hall performer; and Vera Bigelow, a charming young woman whose past nobody knows. Rodney, losing every hand, was rude to the Duchess, and did his hopes of marrying Lucy no good.',
    'Upset, the Duchess went up to her sitting room and asked each player to visit her while they sat out a hand as dummy. After Rodney’s visit she called down for Stafford. As Stafford came out, everyone heard her call through the door, in a high, strained voice: "You’ll help me, won’t you, Alex?" He nodded.',
    'Nobody heard her speak again. From then on the players never left each other’s sight, and the sitting room door was in plain view of the card table. Holmes must find the killer, the motive and how the alibi was made.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who killed the Duchess?',
      options: [opt('stafford', 'Alex Stafford'), opt('rodney', 'Colin Rodney'), opt('lucy', 'Lucy Blackthorn'), opt('vera', 'Vera Bigelow')],
      answer: 'stafford',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('cheating', 'She had found out he cheated at cards'), opt('marriage', 'She refused consent to a marriage'), opt('inheritance', 'An inheritance'), opt('blackmail', 'She knew a guilty past')],
      answer: 'cheating',
    },
    {
      id: 'alibi',
      prompt: 'How was the alibi made?',
      options: [opt('ventriloquism', 'Ventriloquism'), opt('accomplice', 'An accomplice in the room'), opt('phonograph', 'A talking machine'), opt('passage', 'A secret passage')],
      answer: 'ventriloquism',
    },
  ],
  clues: {
    park: [
      clue('k1', 'testimony', 'Maggie Wyatt: After Mr Rodney came down, her Grace called for Mr Stafford herself, in her own voice, clear as a bell. Mr Rodney never went up again.', out('killer', ['rodney']), out('motive', ['marriage'])),
    ],
    pub: [
      clue('u1', 'testimony', 'The coachman: Miss Lucy was never dummy that afternoon. She played every hand, and every one badly.', out('killer', ['lucy'])),
    ],
    hotel: [
      clue('h1', 'testimony', 'Miss Bigelow lodges with us. She told me she went up first of all, and the Duchess spoke with Mr Rodney after her.', out('killer', ['vera'])),
    ],
    dock: [
      clue('d1', 'fact', 'Vera Bigelow’s "obscure origins": she is the daughter of a sea captain from Hull, nothing worse. There is no secret in her past to hide.', out('motive', ['blackmail'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'The Barrington estate is entailed to a cousin in Canada. Not one of the card players stands to inherit a penny.', out('motive', ['inheritance'])),
    ],
    museum: [
      clue('m1', 'fact', 'A talking machine can only repeat what was spoken into it; it cannot answer at the right moment. And there is none at Barrington Manor.', out('alibi', ['phonograph'])),
    ],
    carriagedepot: [
      clue('c1', 'testimony', 'I sat at the only gate of Barrington Manor all afternoon. No one came in or went out until the police arrived.', out('alibi', ['accomplice'])),
    ],
    locksmith: [
      clue('l1', 'evidence', 'I examined the sitting room for the Yard: solid walls, one door, the windows barred. No passage, no hidden panel.', out('alibi', ['passage'])),
    ],
    scotlandyard: [
      clue('y1', 'evidence', 'When the body was found, it was already cold and the blood on the poker had dried. She died well before the last visit ended.'),
    ],
    playhouse: [
      clue('p1', 'fact', 'For twenty years Alex Stafford topped the bill in the halls as "The Great Stafford", the voice-thrower. He could make a dummy sing from the back of the gallery.'),
    ],
    bank: [
      clue('b1', 'evidence', 'This month Mr Stafford has paid in three hundred pounds, all of it winnings from the Duchess’s card evenings.'),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'Last week Mr Stafford redeemed a deck of cards he had pawned. Every card is marked on the back, very finely.'),
    ],
    tobacconist: [
      clue('t1', 'herring', 'Colin Rodney buys cheap cigars and complains about the Duchess every time he comes in.'),
    ],
    apothecary: [
      clue('a1', 'herring', 'The Duchess took a headache powder every afternoon. She said card players gave her a headache.'),
    ],
  },
  explanation: [
    'The Duchess had found out that Alex Stafford was cheating her guests at cards. When he came up, she demanded he return his winnings. In a rage he struck her with the poker.',
    'Then he made his alibi with his old music-hall art. As he stepped out, he threw his voice behind the door: "You’ll help me, won’t you, Alex?" The Duchess was already dead.',
  ],
};
