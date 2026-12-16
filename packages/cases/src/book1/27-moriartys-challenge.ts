import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const moriartysChallenge: Case = {
  id: 'cb1-27',
  book: 1,
  number: 27,
  title: 'Moriarty’s Challenge',
  intro: [
    'From the journal of Dr Watson: In India I was in danger more often than I care to remember, yet I have never been as afraid for my life as I was last night. It began with an invitation from Holmes’s brother Mycroft to dine at eight at the London Bistro, to celebrate “an important milestone” on Sherlock’s birthday.',
    'Mycroft never came. When Holmes opened his menu, he read by candlelight a note: “Welcome, Mr Holmes. I have a very special birthday celebration in mind for you, if you have the courage to stay for the evening’s entertainment. You are free to leave if you do not wish this meal to be your last. Bon appétit! Prof. James Moriarty.”',
    'Holmes stayed. “I will not give Moriarty the pleasure of seeing me run. Besides, I want to hear Sol Ox play the violin at ten.” Neither the waiter, Bill Beaconfield, nor the maître d’, Henri Wickhill, can say how the note got into the menu. The chef, George Torchwell, and his assistant, Ida Matchbush, swear no one will touch the food. The only other diners we knew were the barrister Randy Lamptree and his companion, the chemist Stella Plow.',
    'Holmes must find the person Moriarty chose to kill him, the method, and the time it was to happen.',
  ],
  questions: [
    {
      id: 'agent',
      prompt: 'Whom did Moriarty use as his agent?',
      options: [opt('beaconfield', 'Bill Beaconfield, the waiter'), opt('wickhill', 'Henri Wickhill, the maître d’'), opt('torchwell', 'George Torchwell, the chef'), opt('plow', 'Stella Plow, the chemist')],
      answer: 'beaconfield',
    },
    {
      id: 'method',
      prompt: 'How was Holmes to die?',
      options: [opt('candle', 'An exploding candle'), opt('food', 'Poisoned food'), opt('wine', 'Poisoned wine'), opt('gas', 'A gas leak')],
      answer: 'candle',
    },
    {
      id: 'time',
      prompt: 'When was the murder to happen?',
      options: [opt('t0830', 'Half past eight'), opt('t0930', 'Half past nine'), opt('t1000', 'Ten o’clock'), opt('t1100', 'Eleven o’clock')],
      answer: 't0930',
    },
  ],
  clues: {
    hotel: [
      clue('h1', 'testimony', 'The Hotel kitchen supplies the Bistro. Every dish for Mr Holmes’s table was tasted by the chef and his assistant in front of a Yard man.', out('method', ['food'])),
    ],
    pub: [
      clue('u1', 'testimony', 'The Bistro’s wine comes from our cellar, in sealed bottles, opened at the table. Mr Holmes opened his own.', out('method', ['wine'])),
    ],
    museum: [
      clue('m1', 'fact', 'The engineer: the Bistro’s gas was cut off last month for repairs. The room is lit by candles alone.', out('method', ['gas'])),
    ],
    apothecary: [
      clue('a1', 'testimony', 'Miss Plow and Mr Lamptree sat across the room all evening and never came near Mr Holmes’s table.', out('agent', ['plow'])),
    ],
    tobacconist: [
      clue('t1', 'testimony', 'Chef Torchwell never sets foot in the dining room. He says the smell of diners spoils his sauces.', out('agent', ['torchwell'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Our society column on the Bistro: the waiters light each table’s candle as the guests sit down. The maître d’ never touches a candle.', out('agent', ['wickhill'])),
    ],
    carriagedepot: [
      clue('c1', 'testimony', 'I set Mr Holmes and the Doctor down at the Bistro at five to eight. They were seated at eight, and the candle was lit at once.'),
    ],
    dock: [
      clue('d1', 'fact', 'The ship’s chandler who supplies the Bistro: those candles burn exactly three hours, top to bottom.', out('time', ['t1100'], ['c1'])),
    ],
    scotlandyard: [
      clue('y1', 'evidence', 'A Moriarty man bought a dozen Bistro candles and a little blasting powder. In the one we recovered, a hollow had been cut exactly halfway down.', out('time', ['t0830', 't1000'], ['d1', 'c1'])),
    ],
    playhouse: [
      clue('p1', 'herring', 'Sol Ox plays at ten. Moriarty, they say, hates the violin.'),
    ],
    bank: [
      clue('b1', 'fact', 'Bill Beaconfield is an honest lad with a clean record. He has never had any dealings with the Professor.'),
    ],
    pawnbroker: [
      clue('w1', 'herring', 'Henri Wickhill pawned his gold watch yesterday. He is always short of money.'),
    ],
    locksmith: [
      clue('l1', 'herring', 'The Bistro’s back door was found unlocked this morning. The cleaners blame each other.'),
    ],
    park: [
      clue('k1', 'herring', 'Mycroft Holmes was seen at his club all evening. He never sent any invitation.'),
    ],
  },
  explanation: [
    'Professor Moriarty chose Holmes’s birthday to challenge him to a battle of wits. He had a charge of explosive hidden halfway down the candle on the table reserved for Holmes.',
    'The waiter Bill Beaconfield meant Holmes no harm and had never met Moriarty, but he was the Professor’s unwitting agent: lighting the candles was his job. The candles burn for three hours, so a candle lit at eight would have reached the charge at half past nine.',
  ],
};
