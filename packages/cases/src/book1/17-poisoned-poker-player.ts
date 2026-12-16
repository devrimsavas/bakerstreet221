import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const poisonedPokerPlayer: Case = {
  id: 'cb1-17',
  book: 1,
  number: 17,
  title: 'The Poisoned Poker Player',
  intro: [
    'A private poker club called “The Seven Diamonds” meets every week in a room at the Hotel for a high-stakes game. Its members are the banker Josh Farrel, the art dealer Theodore Bedham, the jeweller Ralph Cotson, the sea captain George Hemstud, the tailor Robert Hutboy and the inventor Wilson Peterson.',
    'Last week another player, Roger Stearns, collapsed and died at the table. At first it was taken for a heart attack, but the post-mortem found cyanide.',
    'Scotland Yard suspects murder but cannot say who did it, why, or how the poison was given.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who poisoned Roger Stearns?',
      options: [opt('cotson', 'Ralph Cotson'), opt('farrel', 'Josh Farrel'), opt('hutboy', 'Robert Hutboy'), opt('peterson', 'Wilson Peterson')],
      answer: 'cotson',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('cheating', 'Stearns cheated at cards'), opt('debt', 'A debt'), opt('jealousy', 'Jealousy over a woman'), opt('business', 'A business rivalry')],
      answer: 'cheating',
    },
    {
      id: 'how',
      prompt: 'How was the poison given?',
      options: [opt('ring', 'On his ring'), opt('drink', 'In his drink'), opt('cards', 'On the playing cards'), opt('cigar', 'In a cigar')],
      answer: 'ring',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'Traces of cyanide on the skin of his left hand, around the third finger. None in his glass, none on his cigar.', out('how', ['drink', 'cigar'])),
    ],
    hotel: [
      clue('h1', 'evidence', 'The Yard boiled and tested the deck from that table: perfectly clean. Every player handled those cards, and all of them are alive.', out('how', ['cards'])),
    ],
    tobacconist: [
      clue('t1', 'testimony', 'Stearns never took off his jade ring, not even to wash. Only last month, when the setting came loose, did he let it out of his sight.'),
    ],
    bank: [
      clue('b1', 'fact', 'Mr Farrel was in Zurich the whole of last month and came back on the morning of the game.', out('killer', ['farrel'], ['t1'])),
    ],
    apothecary: [
      clue('a1', 'testimony', 'Mr Hutboy has been in bed with gout for five weeks. He went to the game in a bath chair.', out('killer', ['hutboy'], ['t1'])),
    ],
    museum: [
      clue('m1', 'testimony', 'Mr Peterson has worked day and night in our workshop for a month, building his engine for the exhibition. He never went home.', out('killer', ['peterson'], ['t1'])),
    ],
    park: [
      clue('k1', 'fact', 'Stearns owed nobody a penny. He won every week, and won big.', out('motive', ['debt'])),
    ],
    carriagedepot: [
      clue('c1', 'testimony', 'I drove Mr Stearns home every Thursday for ten years. A bachelor, and never a lady in his life.', out('motive', ['jealousy'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Roger Stearns lived on his card winnings and never did a day’s business in his life.', out('motive', ['business'])),
    ],
    pawnbroker: [
      clue('w1', 'testimony', 'Mr Cotson the jeweller repaired a jade ring last month. He asked me where to buy cyanide. Jewellers use it to clean gold, he said.'),
    ],
    playhouse: [
      clue('p1', 'fact', 'Our stage magician watched Stearns shuffle once and laughed: “That man is a card mechanic. He deals from the bottom.”'),
    ],
    pub: [
      clue('u1', 'testimony', 'Cotson sat here the night before the game and said: “After tomorrow, nobody will cheat the Seven Diamonds again.”'),
    ],
    dock: [
      clue('d1', 'herring', 'Captain Hemstud lost his ship’s pay at that table. He swore he would get it back one way or another.'),
    ],
    locksmith: [
      clue('l1', 'herring', 'Mr Bedham had the lock on his gallery changed last week. He said a client had threatened him.'),
    ],
  },
  explanation: [
    'Ralph Cotson was sure, and rightly, that Roger Stearns had been winning by cheating. When Stearns brought his jade ring in to have the setting repaired, the jeweller coated it with cyanide.',
    'Then he waited for the next big game. As Stearns played, the poison worked into his hand, and he fell dead at the table.',
  ],
};
