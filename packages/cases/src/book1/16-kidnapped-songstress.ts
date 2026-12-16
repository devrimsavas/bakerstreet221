import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const kidnappedSongstress: Case = {
  id: 'cb1-16',
  book: 1,
  number: 16,
  title: 'The Kidnapped Songstress',
  intro: [
    'From the journal of Dr Watson: Holmes and I had long looked forward to hearing the American singer Winnie Oats at the Playhouse. All London was shocked when the “Songbird of Cincinnati” was snatched from the stage by a masked man who swung down from the rafters on a rope.',
    'The Playhouse director, Barney Loss, has hired Holmes to find his star. Holmes questioned her husband, Guy Oats; her manager, Dale Rice; and her understudy, April Buns.',
    'The kidnapper’s mask turned up in the back of the carriage the American reporter Lloyd Newcomb used to race from the Pub to Scotland Yard for his story. Newcomb knows a great deal about Winnie’s career; in his hotel room Inspector Gregson found programmes from every show she has given in three years. Gregson also found that Guy Oats had booked a single passage on a steamer, before the kidnapping.',
    'Rice says Winnie and her husband had a furious row before the show, but she would not tell him what about. Loss wants Holmes to find the kidnapper, the motive, and where the songbird is being kept.',
  ],
  questions: [
    {
      id: 'kidnapper',
      prompt: 'Who kidnapped Winnie Oats?',
      options: [opt('rice', 'Dale Rice'), opt('newcomb', 'Lloyd Newcomb'), opt('guy', 'Guy Oats'), opt('buns', 'April Buns')],
      answer: 'rice',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('publicity', 'A publicity stunt'), opt('ransom', 'Ransom'), opt('role', 'To steal her role'), opt('divorce', 'Revenge over a marriage gone sour')],
      answer: 'publicity',
    },
    {
      id: 'where',
      prompt: 'Where is Winnie Oats?',
      options: [opt('attic', 'In the Playhouse attic'), opt('steamer', 'On a steamer'), opt('hotel', 'In her hotel suite'), opt('warehouse', 'In a Dock warehouse')],
      answer: 'attic',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'fact', 'Four days, and not one ransom note. A kidnapper who wants money asks for it.', out('motive', ['ransom'])),
    ],
    pub: [
      clue('u1', 'testimony', 'Newcomb was at this bar when she was taken. A boy ran in with the news and he dashed out without paying.', out('kidnapper', ['newcomb'])),
    ],
    tobacconist: [
      clue('t1', 'testimony', 'A stagehand: April Buns was in the chorus line ten feet from Winnie when the masked man came down. She screamed louder than anybody.', out('kidnapper', ['buns']), out('motive', ['role'])),
    ],
    dock: [
      clue('d1', 'testimony', 'At curtain time Guy Oats was in our shipping office arguing about his fare. And no woman like Winnie has boarded any ship since; we checked every passenger.', out('kidnapper', ['guy']), out('motive', ['divorce']), out('where', ['steamer'])),
    ],
    hotel: [
      clue('h1', 'testimony', 'The police have watched Mrs Oats’s suite day and night since she vanished. Not a soul has gone in or out.', out('where', ['hotel'])),
    ],
    locksmith: [
      clue('l1', 'fact', 'Every Dock warehouse is padlocked with my locks, and not one has been opened this week.', out('where', ['warehouse'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Before he managed singers, Dale Rice worked the trapeze in a Cincinnati circus.'),
    ],
    bank: [
      clue('b1', 'evidence', 'Winnie Oats’s record sales have fallen badly this year. Her manager borrowed against her next tour.'),
    ],
    apothecary: [
      clue('a1', 'testimony', 'Every evening since, a man buys Winnie’s brand of throat lozenges and walks off towards the Playhouse stage door.'),
    ],
    carriagedepot: [
      clue('c1', 'evidence', 'Newcomb’s carriage stood unlocked outside the Pub for an hour. Anyone could have thrown a mask into the back.'),
    ],
    playhouse: [
      clue('p1', 'testimony', 'The doorman has heard humming above the fly gallery at night. He says it is the theatre ghost.'),
    ],
    pawnbroker: [
      clue('w1', 'herring', 'Guy Oats pawned his gold cufflinks the day before the show, to pay for his ticket.'),
    ],
    museum: [
      clue('m1', 'herring', 'Newcomb asked to see our collection of American theatre posters. He knew every one with Winnie on it.'),
    ],
    park: [
      clue('k1', 'herring', 'Winnie and Guy were seen quarrelling on a bench here. She threw his letter into the pond.'),
    ],
  },
  explanation: [
    'Winnie Oats and her manager Dale Rice staged the whole thing. Winnie was ready for it; Rice, the old trapeze man, swung down in the mask and carried her off to the Playhouse attic, where she has been hiding ever since.',
    'They had courted the eager Lloyd Newcomb for good notices, and then tried to pin the kidnapping on him by dropping the mask in his carriage. Guy Oats had found out about his wife and Newcomb, and booked himself a passage home, most likely to his lawyer.',
  ],
};
