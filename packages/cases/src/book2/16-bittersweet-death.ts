import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const bittersweetDeath: Case = {
  id: 'cb2-16',
  book: 2,
  number: 16,
  title: 'The Bittersweet Death',
  intro: [
    'From the journal of Dr Watson: Jolly, stout Ona Crab owned the finest cookery school in England. Her prize pupil, Eggbert Barrymore, was the best cook she had ever trained, because she spent nearly all her time teaching him, to the annoyance of two other gifted pupils, Rose Warblow and Van Redgrave.',
    'Even Ona’s beloved husband Theodore admitted she spent so much time with young Eggbert and his desserts that she hardly had time for him. Then one morning her assistant, Nielson Claypool, found Eggbert at the bottom of a huge cooking vat, smothered in whipped cream and chocolate icing.',
    'From the low temperature of the body I judged that he had been dead at least seventy-two hours. Yet several people insisted they had seen him alive only twelve hours before!',
    'Find the killer, the method and the motive.',
  ],
  questions: [
    { id: 'killer', prompt: 'Who killed Eggbert Barrymore?', options: [opt('theodore', 'Theodore Crab'), opt('warblow', 'Rose Warblow'), opt('redgrave', 'Van Redgrave'), opt('claypool', 'Nielson Claypool')], answer: 'theodore' },
    { id: 'method', prompt: 'How was it done?', options: [opt('icehouse', 'Drowned in the cream, then chilled to fake the time of death'), opt('poison', 'Poisoned dessert'), opt('accident', 'He slipped into the vat'), opt('impostor', 'He died days ago and someone played his part')], answer: 'icehouse' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('jealousy', 'Jealousy over Ona’s attention'), opt('rivalry', 'Rivalry among the pupils'), opt('money', 'Money'), opt('recipe', 'A stolen recipe')], answer: 'jealousy' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'Cream in his lungs: he drowned in the vat. A bruise on the back of his head says he was knocked down first. No poison anywhere.', out('method', ['poison', 'accident']))],
    apothecary: [clue('a1', 'fact', 'A body packed in ice cools as fast in a night as it would in three days. The doctor’s reckoning is fooled.')],
    hotel: [clue('h1', 'testimony', 'Eggbert himself cooked the dinner here twelve hours before he was found. The head waiter spoke with him and tasted his soufflé.', out('method', ['impostor']))],
    locksmith: [clue('l1', 'testimony', 'Only two keys open the school’s ice room: Mrs Crab has one, and her husband Theodore the other.')],
    playhouse: [clue('p1', 'testimony', 'Rose Warblow and Van Redgrave cooked for our first-night supper until dawn. Forty actors ate their dinner and watched them work.', out('killer', ['warblow', 'redgrave']), out('motive', ['rivalry']))],
    pub: [clue('u1', 'testimony', 'Nielson Claypool drank here till closing and slept upstairs. He found the body when he came in to work.', out('killer', ['claypool']))],
    bank: [clue('b1', 'fact', 'Eggbert had no money and left none. Nobody gains a penny by his death.', out('motive', ['money']))],
    newspaper: [clue('n1', 'fact', 'Eggbert wrote down all his recipes and gave them away freely to anyone who asked.', out('motive', ['recipe']))],
    park: [clue('k1', 'testimony', 'Theodore Crab sat on this bench every day last week, muttering: “Eggbert, always Eggbert.”')],
    dock: [clue('d1', 'evidence', 'Two days ago Theodore Crab ordered four blocks of ice from the ice ship, though the school had plenty.')],
    pawnbroker: [clue('w1', 'herring', 'Van Redgrave pawned his best knives last month. He says Ona never lets him cook anything.')],
    museum: [clue('m1', 'herring', 'The school’s great vat was once used to make jam for a royal wedding.')],
    carriagedepot: [clue('c1', 'herring', 'Ona Crab takes a cab to her school every morning at five. She has never been late.')],
    tobacconist: [clue('t1', 'herring', 'Rose Warblow smokes little cigars when she is angry. She bought a box last week.')],
  },
  explanation: [
    'Theodore Crab could no longer bear his wife’s devotion to her prize pupil. Late at night, twelve hours before the body was found, he struck Eggbert down and drowned him in the vat of whipped cream.',
    'Then he packed the body in ice from the school’s ice room, to which only he and Ona had keys, before putting it back in the vat. The cold made it seem that Eggbert had been dead for three days, when witnesses had seen him alive the evening before.',
  ],
};
