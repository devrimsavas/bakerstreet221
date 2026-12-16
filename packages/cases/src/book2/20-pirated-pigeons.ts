import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const piratedPigeons: Case = {
  id: 'cb2-20',
  book: 2,
  number: 20,
  title: 'The Pirated Pigeons',
  intro: [
    'From the journal of Dr Watson: The insurance company president Lyle Docstrum asked Holmes to look into some vanishing pigeons. His client Carrie Porter runs the Porter Pigeon Postal Service, carrying short letters between London and Paris by homing pigeon. If it fails, Docstrum’s company will owe a fortune.',
    'For weeks every pigeon has vanished over the Channel, whichever way it was flying. We boarded the Channel Falcon, which carries the birds for Miss Porter, under Captain Reed Moreland. Also aboard were Docstrum, Miss Porter, her French interpreter Bernice Rutledge, her lawyer Wiley Cleveland, and Inspector Rockshire of Interpol.',
    'Halfway across, Holmes threw one of the last pigeons, trained to fly home to London, into the air. We watched it fly east. Holmes found that the newspaper lining its cage was a recent copy of the Berlin Daily Bugle.',
    'As we reached Calais, Holmes named the culprit, the method and the motive.',
  ],
  questions: [
    { id: 'culprit', prompt: 'Who is the culprit?', options: [opt('rutledge', 'Bernice Rutledge'), opt('moreland', 'Captain Reed Moreland'), opt('cleveland', 'Wiley Cleveland'), opt('docstrum', 'Lyle Docstrum')], answer: 'rutledge' },
    { id: 'method', prompt: 'How were the pigeons stolen?', options: [opt('swap', 'They were swapped for pigeons trained to fly to Germany'), opt('shot', 'They were shot over the Channel'), opt('hawks', 'Trained hawks caught them'), opt('poison', 'Their feed was poisoned')], answer: 'swap' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('spying', 'To read the letters for Germany'), opt('insurance', 'Insurance money'), opt('rival', 'To ruin a rival postal service'), opt('revenge', 'Revenge on Miss Porter')], answer: 'spying' },
  ],
  clues: {
    museum: [clue('m1', 'fact', 'The zoo’s bird keeper: a homing pigeon flies only to the loft where it was raised. A bird that flies east from mid-Channel was raised in a loft somewhere east.', out('method', ['shot', 'hawks', 'poison']))],
    dock: [clue('d1', 'testimony', 'Captain Moreland never goes below; he stays on his bridge from port to port. The cages are kept in the passengers’ saloon.', out('culprit', ['moreland']))],
    bank: [clue('b1', 'fact', 'If the pigeon post fails, Docstrum’s company pays Miss Porter a fortune. He loses more than anyone.', out('culprit', ['docstrum']), out('motive', ['insurance']))],
    newspaper: [clue('n1', 'fact', 'No other pigeon post exists between London and Paris. There is no rival to ruin.', out('motive', ['rival']))],
    hotel: [clue('h1', 'testimony', 'Wiley Cleveland was ill in his cabin every crossing, too seasick to lift his head, let alone a cage.', out('culprit', ['cleveland']))],
    park: [clue('k1', 'fact', 'Miss Porter is liked by everyone she works with. Nobody has any grudge against her.', out('motive', ['revenge']))],
    pawnbroker: [clue('w1', 'evidence', 'Bernice Rutledge’s French is good, but she counts in German under her breath.')],
    apothecary: [clue('a1', 'testimony', 'The interpreter changes the cage linings herself every crossing. She says the birds are fussy.')],
    scotlandyard: [clue('y1', 'fact', 'The letters by pigeon post include notes between the War Office and the French ministry.')],
    carriagedepot: [clue('c1', 'testimony', 'Miss Rutledge’s luggage always includes a covered basket that coos. She says it is her pet dove.')],
    playhouse: [clue('p1', 'herring', 'Inspector Rockshire was a stage magician before he joined Interpol. He can make a dove vanish in his hat.')],
    pub: [clue('u1', 'herring', 'The sailors on the Channel Falcon say pigeons are bad luck at sea.')],
    tobacconist: [clue('t1', 'herring', 'Captain Moreland’s pipe smoke would kill any bird that flew through it, the crew says.')],
    locksmith: [clue('l1', 'herring', 'Miss Porter’s London loft has been locked since the trouble began.')],
  },
  explanation: [
    'Bernice Rutledge, Miss Porter’s interpreter, was a German agent. On every crossing she swapped the London and Paris pigeons for birds raised in a German loft, carried aboard in her “pet dove” basket, and lined the cages with the Berlin paper she had at hand.',
    'Released mid-Channel, the birds flew home to Germany with their letters, which Berlin read at leisure.',
  ],
};
