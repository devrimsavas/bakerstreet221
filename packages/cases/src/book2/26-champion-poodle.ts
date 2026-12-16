import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const championPoodle: Case = {
  id: 'cb2-26',
  book: 2,
  number: 26,
  title: 'The Champion Poodle',
  intro: [
    'Mrs Mildred Vandenberg owns Pumpkin, a poodle who has won prize after prize at dog shows. Now, in great distress, she has come to Holmes: Pumpkin vanished during her garden party. He never wanders off, so she is sure he was stolen, yet no ransom note has come.',
    'Her guests were Major Rodney Radcliff, just back from the Ashanti Expedition; Miss Lindsey Buckingham, whose champion-quality Fluffy always comes second to Pumpkin; and Mrs Lydia Greenfield, a great dog lover and founder member of the Kennel Club. The butler, Charles Blackman, and the cook, Norma White, served the party.',
    'Mrs Vandenberg wants Holmes to find who took Pumpkin, why, and where he is hidden.',
  ],
  questions: [
    { id: 'who', prompt: 'Who took Pumpkin?', options: [opt('buckingham', 'Lindsey Buckingham'), opt('radcliff', 'Major Radcliff'), opt('greenfield', 'Lydia Greenfield'), opt('blackman', 'Charles Blackman')], answer: 'buckingham' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('show', 'So that her own dog would win'), opt('ransom', 'Ransom'), opt('sell', 'To sell him'), opt('pity', 'To rescue him from a bad home')], answer: 'show' },
    { id: 'where', prompt: 'Where is Pumpkin?', options: [opt('kennels', 'Among Miss Buckingham’s poodles, clipped and dyed'), opt('kitchen', 'In the cook’s kitchen'), opt('club', 'At the Kennel Club'), opt('ship', 'On a ship to Africa')], answer: 'kennels' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'fact', 'Three days and no ransom note. And no pedigree poodle has been offered for sale in London.', out('motive', ['ransom', 'sell']))],
    apothecary: [clue('a1', 'fact', 'Pumpkin is the best-fed, best-groomed dog in London. Nobody could think he needed rescuing.', out('motive', ['pity']))],
    dock: [clue('d1', 'testimony', 'Major Radcliff has been arguing with my clerk for three days about the crates of spears he brought from Africa. No dog went aboard any ship.', out('who', ['radcliff']), out('where', ['ship']))],
    museum: [clue('m1', 'testimony', 'Mrs Greenfield gave a lecture here on the morning of the party and left the garden first, before Pumpkin was missed.', out('who', ['greenfield']), out('where', ['club']))],
    hotel: [clue('h1', 'testimony', 'Charles Blackman never left the drinks table; the guests kept him busy every minute.', out('who', ['blackman']))],
    pub: [clue('u1', 'testimony', 'Norma White? “Pumpkin” is just what she called the pie she served. The only creature in her kitchen is a cat.', out('where', ['kitchen']))],
    newspaper: [clue('n1', 'fact', 'The Grand Championship is on Saturday. Without Pumpkin, the favourite is Miss Buckingham’s Fluffy.')],
    pawnbroker: [clue('w1', 'evidence', 'Miss Buckingham bought a bottle of black hair dye and the sharpest clippers in the shop the day before the party.')],
    carriagedepot: [clue('c1', 'testimony', 'I drove Miss Buckingham home from the party. Her big hatbox barked once, and she said it was her hiccups.')],
    park: [clue('k1', 'testimony', 'Miss Buckingham walked six black poodles here yesterday. Last week she only had five.')],
    bank: [clue('b1', 'herring', 'Mrs Vandenberg has insured Pumpkin for a thousand pounds.')],
    locksmith: [clue('l1', 'herring', 'The garden gate was left unlocked during the party for the tradesmen.')],
    playhouse: [clue('p1', 'herring', 'A performing poodle act opens at the Playhouse next week. Its star is white.')],
    tobacconist: [clue('t1', 'herring', 'Major Radcliff brought back a monkey from Africa, which smokes his cigars.')],
  },
  explanation: [
    'Lindsey Buckingham’s Fluffy always came second to Pumpkin. With the Grand Championship on Saturday, she slipped Pumpkin into her hatbox during the garden party.',
    'At home she clipped him and dyed him black, and hid him among her own black poodles, where no one would notice one dog more.',
  ],
};
