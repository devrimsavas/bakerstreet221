import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const deadlyCaller: Case = {
  id: 'cb1-11',
  book: 1,
  number: 11,
  title: 'The Deadly Caller',
  intro: [
    'The Lyons family reunion at the Hotel is off. This morning the wealthy head of the family, Mrs Griselda Lyons, was found poisoned in her room. The door and windows were locked from inside, and there was nothing to eat or drink in the room.',
    'The manager, Giles Hagedorn, went up after a guest complained of a whistling radiator. Mrs Lyons gasped three words before she died: "I called him." The Yard has arrested the bellhop, Bruce Sinclair, who admits she rang for him in the night to open the heating vent beside her bed.',
    'Her stepson, Captain Victor Juno, just back from service in India, says the family took adjoining suites and spent the afternoon picnicking in the Park, where there was a quarrel. Against her mother’s wishes, Priscilla Lyons had invited Homer Mayhew, a Bank teller who has been courting her.',
    'In the evening, at the Pub, Mrs Lyons introduced her fiancé, Lorenzo Marchetti, a flamboyant man many years younger than she. To clear Sinclair, Holmes must find the killer, the weapon and the motive.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who killed Mrs Lyons?',
      options: [opt('juno', 'Captain Victor Juno'), opt('sinclair', 'Bruce Sinclair'), opt('marchetti', 'Lorenzo Marchetti'), opt('mayhew', 'Homer Mayhew')],
      answer: 'juno',
    },
    {
      id: 'weapon',
      prompt: 'What was the weapon?',
      options: [opt('snake', 'A snake'), opt('gas', 'Gas from the radiator'), opt('drink', 'A poisoned drink'), opt('spider', 'A spider')],
      answer: 'snake',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('inheritance', 'To protect an inheritance'), opt('money', 'To marry her money'), opt('love', 'A forbidden romance'), opt('quarrel', 'The quarrel in the Park')],
      answer: 'inheritance',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'Two small punctures on her wrist, nearly an inch apart. The poison entered there; her stomach was empty.', out('weapon', ['drink'])),
    ],
    hotel: [
      clue('h1', 'testimony', 'When I opened her door the air was perfectly clean. I stood there ten minutes and felt nothing. The radiator only whistled.', out('weapon', ['gas'])),
    ],
    museum: [
      clue('m1', 'fact', 'No spider in the world has fangs an inch apart. A bite like that comes from a large snake, a cobra perhaps.', out('weapon', ['spider'], ['y1'])),
    ],
    tobacconist: [
      clue('t1', 'testimony', 'The night porter: Sinclair came back to the lobby at five past midnight and sat with me at the desk until dawn.', out('killer', ['sinclair'])),
    ],
    pub: [
      clue('u1', 'testimony', 'Marchetti drank until closing and fell asleep on the bench. I locked him in here for the night and let him out at seven.', out('killer', ['marchetti'])),
      clue('u2', 'herring', 'Mrs Lyons and her stepson did not speak a word to each other all evening.'),
    ],
    bank: [
      clue('b1', 'testimony', 'Homer Mayhew lives above the Bank. The watchman saw him lock up at ten, and his door did not open again until morning.', out('killer', ['mayhew'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Mrs Lyons announced that after the wedding she would leave everything to her new husband. Until then, her stepson was the heir.', out('motive', ['money'], ['u1']), out('motive', ['love'], ['b1'])),
    ],
    park: [
      clue('k1', 'testimony', 'The quarrel at the picnic was about Priscilla’s young man, and it was over by tea. They were all laughing when they left.', out('motive', ['quarrel'])),
    ],
    dock: [
      clue('d1', 'evidence', 'Captain Juno’s luggage from Bombay included a covered basket with air holes, marked "Live. Handle with care."'),
    ],
    locksmith: [
      clue('l1', 'evidence', 'The heating vent beside her bed opens into a shaft shared with the next suite: Captain Juno’s.'),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'Captain Juno pawned an Indian snake-charmer’s pipe here last week. He said he had no more use for it.'),
    ],
    apothecary: [
      clue('a1', 'fact', 'A snake hears no tune, but it follows a sound it has been trained to. A steady whistle would do.'),
    ],
    carriagedepot: [
      clue('c1', 'herring', 'Marchetti hired my finest carriage for the week and has not yet paid for it.'),
    ],
    playhouse: [
      clue('p1', 'herring', 'Priscilla Lyons and Mr Mayhew sat in the gallery on Tuesday holding hands through the whole play.'),
    ],
  },
  explanation: [
    'Captain Victor Juno feared his stepmother’s marriage to Marchetti would cost him his inheritance. He came home from India with a trained cobra.',
    'He set the radiator in her room to whistle at the pitch the snake was trained to follow, and released it into the ventilation shaft from his own room. When Mrs Lyons heard something moving, she rang for the bellhop to open the vent. "I called him": she had let the killer in herself.',
  ],
};
