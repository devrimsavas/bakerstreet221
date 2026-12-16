import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const whisperingWall: Case = {
  id: 'cb2-19',
  book: 2,
  number: 19,
  title: 'The Whispering Wall',
  intro: [
    'Watson thinks it a case for a psychiatrist: Lady Bellgrade has begun hearing voices plotting her murder as they dig her grave.',
    'Her solicitor, Guy Windig, asks Holmes to look into it. Holmes questions the whole staff of Bellgrade Manor: the gardener Paul Pullman, the maid Gerda Foxworth, the butler Soames Carston, the handyman Raoul Huffman and the chef Carmine Crouton.',
    'The voices began soon after the death of her husband, Lord Ashton Bellgrade, and come only on the servants’ nights off. They seem to come right out of the south wall of her bedroom.',
    'On the next night off, Holmes hides in the newly finished wine cellar. By morning he knows whose voices they are, why they want Lady Bellgrade dead, and how she could hear them.',
  ],
  questions: [
    { id: 'voices', prompt: 'Whose voices were they?', options: [opt('carstonhuffman', 'The butler Carston and the handyman Huffman'), opt('pullmanfoxworth', 'The gardener Pullman and the maid Foxworth'), opt('crouton', 'The chef Crouton alone'), opt('windig', 'The solicitor Windig')], answer: 'carstonhuffman' },
    { id: 'motive', prompt: 'Why did they want her dead?', options: [opt('will', 'Lord Bellgrade’s will leaves them the estate after her'), opt('wages', 'Unpaid wages'), opt('revenge', 'Revenge for cruelty'), opt('madness', 'To have her declared mad')], answer: 'will' },
    { id: 'how', prompt: 'How could she hear them?', options: [opt('flue', 'Through an old chimney flue from the cellar'), opt('ghost', 'She imagined them'), opt('tube', 'A speaking tube they put in'), opt('window', 'Through her window')], answer: 'flue' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'Fresh clay on the boots of two men in the servants’ hall. The cellar floor has been dug two yards deep in one corner, the length of a coffin.', out('how', ['ghost']))],
    hotel: [clue('h1', 'testimony', 'Gerda Foxworth and Paul Pullman spend every night off here at the dance hall. They’re courting.', out('voices', ['pullmanfoxworth']))],
    pub: [clue('u1', 'testimony', 'The chef Crouton spends his nights off cooking in our kitchen for extra money. He never leaves the stove.', out('voices', ['crouton']))],
    newspaper: [clue('n1', 'fact', 'Mr Windig was at the Law Society dinner on the last night off, making a long and dull speech.', out('voices', ['windig']))],
    museum: [clue('m1', 'fact', 'Bellgrade Manor was built round an old kitchen chimney. Its flue was bricked up at the top but still runs from the cellar up inside the south wall.')],
    locksmith: [clue('l1', 'evidence', 'There is no speaking tube or pipe in that wall. Only the old flue, and it carries sound like a trumpet.', out('how', ['tube']))],
    park: [clue('k1', 'testimony', 'Her bedroom is on the second floor over the garden. Nobody could shout up to that window without the dogs barking.', out('how', ['window']))],
    bank: [clue('b1', 'evidence', 'Lord Bellgrade’s will: the manor goes to his widow for life, and after her death to “my faithful butler and handyman”.')],
    carriagedepot: [clue('c1', 'fact', 'The servants are paid on time every week, and Lady Bellgrade is the kindest mistress in the county.', out('motive', ['wages', 'revenge']))],
    apothecary: [clue('a1', 'fact', 'A woman declared mad still keeps her life interest in the manor. Only her death would give it to the butler and the handyman.', out('motive', ['madness'], ['b1']))],
    dock: [clue('d1', 'testimony', 'Raoul Huffman bought a coffin’s worth of quicklime here last week. For the cellar damp, he said.')],
    pawnbroker: [clue('w1', 'herring', 'Soames Carston pawned a silver tray once. He redeemed it the next day, red in the face.')],
    playhouse: [clue('p1', 'herring', 'Lady Bellgrade saw a ghost play here last month and could not sleep for a week.')],
    tobacconist: [clue('t1', 'herring', 'The gardener Pullman buys a strong tobacco to keep the greenfly off the roses.')],
  },
  explanation: [
    'Under Lord Bellgrade’s will, Bellgrade Manor would go to the butler Soames Carston and the handyman Raoul Huffman after his widow’s death. They planned to hurry that along.',
    'On the servants’ nights off they dug her grave in a corner of the new wine cellar, talking as they worked. Their voices rose up the old chimney flue that runs inside the south wall of her bedroom.',
  ],
};
