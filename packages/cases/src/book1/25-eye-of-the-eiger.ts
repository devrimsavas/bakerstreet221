import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const eyeOfTheEiger: Case = {
  id: 'cb1-25',
  book: 1,
  number: 25,
  title: 'The Eye of the Eiger',
  intro: [
    'From the journal of Dr Watson: Sir Edmund Hillman, conqueror of the deadly south face of the Eiger, sits before us a ruined man. He has been arrested for shoplifting at Eiger Fashions. “I am guilty, Mr Holmes. I stuffed a pair of boxer shorts into my pocket in front of the shopkeeper. I cannot say why. I have never stolen anything in my life, and I detest boxer shorts.”',
    'Before the theft, the shop’s owners, Eileen and Gerald Mulch, had offered him a fine contract to promote their new line of Hawaiian sportswear, “Lei Gear”. Since the arrest, they have withdrawn it.',
    'Holmes gave Sir Edmund paper and coloured inks and asked him to doodle while he told the story of the climb. He spoke modestly, praising his companions: the Swiss diplomat Edmund Infall Germain, the stockbroker Regie Jackson, the psychologist Dr Simon Klopps, and Gerald Mulch himself.',
    'Then Holmes looked at the doodle, a sketch of the Eiger with what looked like a green eye at the summit, and declared Sir Edmund innocent. The sketch, he said, names the criminal, his motive and his method.',
  ],
  questions: [
    {
      id: 'criminal',
      prompt: 'Who is responsible for Sir Edmund’s disgrace?',
      options: [opt('klopps', 'Dr Simon Klopps'), opt('mulch', 'Gerald Mulch'), opt('germain', 'Edmund Infall Germain'), opt('jackson', 'Regie Jackson')],
      answer: 'klopps',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('envy', 'Envy'), opt('money', 'Money'), opt('revenge', 'Revenge for a wrong'), opt('politics', 'Politics')],
      answer: 'envy',
    },
    {
      id: 'method',
      prompt: 'How was it done?',
      options: [opt('hypnotism', 'Hypnotism'), opt('drug', 'A drug'), opt('blackmail', 'Blackmail'), opt('double', 'An impostor')],
      answer: 'hypnotism',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'The police surgeon tested Sir Edmund’s blood on the day of his arrest. No drug of any kind.', out('method', ['drug'])),
    ],
    newspaper: [
      clue('n1', 'evidence', 'Our photographer caught the arrest. It is Sir Edmund himself, no double, no impostor.', out('method', ['double'])),
    ],
    bank: [
      clue('b1', 'fact', 'Sir Edmund has never paid or received a penny he could not explain. And no one has profited from his disgrace; it has cost everyone money.', out('method', ['blackmail']), out('motive', ['money'])),
    ],
    hotel: [
      clue('h1', 'testimony', 'Gerald Mulch staked his whole firm on Lei Gear with Sir Edmund’s face on every box. The scandal has nearly ruined him.', out('criminal', ['mulch'])),
    ],
    carriagedepot: [
      clue('c1', 'testimony', 'I drove Mr Germain to the boat train a month ago. He has been in Bern ever since.', out('criminal', ['germain'])),
    ],
    pub: [
      clue('u1', 'testimony', 'Regie Jackson has been in Liverpool all week, chasing cotton shares. He wired us for his winnings.', out('criminal', ['jackson'])),
    ],
    park: [
      clue('k1', 'fact', 'Sir Edmund never wronged a man in his life. On the Eiger he went back down a rope to save a fallen companion.', out('motive', ['revenge'])),
    ],
    museum: [
      clue('m1', 'fact', 'Sir Edmund refuses every political party and every speech. Politicians have no use for him.', out('motive', ['politics'])),
    ],
    apothecary: [
      clue('a1', 'fact', 'Dr Klopps lectures on hypnotic suggestion. He claims a subject can be made to do anything at all when he hears a chosen word.'),
    ],
    playhouse: [
      clue('p1', 'testimony', 'Dr Klopps once gave a demonstration here. He had a bishop clucking like a hen on a single word.'),
    ],
    tobacconist: [
      clue('t1', 'testimony', 'Dr Klopps grumbles at every dinner that Hillman took all the glory for the climb, and nobody remembers the others.'),
    ],
    pawnbroker: [
      clue('w1', 'fact', 'In the old myths, the Cyclops is a one-eyed giant. “Sy Klopps,” the climbers called him, laughing.'),
    ],
    dock: [
      clue('d1', 'herring', 'Eileen Mulch shipped a crate of Hawaiian shirts back to Honolulu last week. Nobody would buy them.'),
    ],
    locksmith: [
      clue('l1', 'herring', 'Eiger Fashions had new locks fitted after a break-in last spring. Nothing was taken but a pair of boots.'),
    ],
  },
  explanation: [
    'Dr Simon “Sy” Klopps climbed the Eiger with Sir Edmund and bitterly resented that the modest leader got all the glory. A skilled hypnotist, he planted a suggestion that made Sir Edmund steal, in plain sight, from the very firm that wanted him as its face.',
    'Sir Edmund’s doodle gave it away. His unconscious mind linked Klopps with the one-eyed Cyclops of the myths; the eye was green, the colour of envy; and the doodle itself showed the power of the hidden mind. Without guilty intent, there is no crime.',
  ],
};
