import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const missingMissionary: Case = {
  id: 'cb2-23',
  book: 2,
  number: 23,
  title: 'The Missing Missionary',
  intro: [
    'From the journal of Dr Watson: At first it seemed my good fortune to be sent to Brazil at Lady Emma Angus’s expense, to find her son Norman, who had not written for nearly a year. But as our fears for him grew, the holiday feeling faded.',
    'In his last letter Norman wrote that he wished to give his life to the Lord as a missionary, but could not decide whose version of the Gospel to preach. His last address was the Hotel Dinero Poco in San Juan, near the Amazon. The manager, Pete Cabana, said Norman went for a walk one day and never came back, nor paid his bill.',
    'Norman’s diary listed the local religious leaders and their mottoes: the Rev. Joan James, First Church of Joanstown (“Those who thirst for the Lord shall have a shortcut to Heaven”); Dr Poppy Fine, Church of New Zealand (“The Lord is our Shepherd”); the Rev. L. Ron Mooner, Unified Science Church (“Ask not what your Church can do for you”); High Priestess Rose Bueno, Church of Supreme Beings (“To Serve Man”); and Father Fenton Feeney, Benedictine monks (“Silence is Golden”).',
    '“I fear the worst, Watson,” Holmes groaned. He must find what happened to Norman, who was responsible, and why.',
  ],
  questions: [
    { id: 'what', prompt: 'What happened to Norman?', options: [opt('eaten', 'He ended up in the cooking pot'), opt('silence', 'He took a vow of silence'), opt('poisoned', 'He was poisoned'), opt('fled', 'He ran away with his money')], answer: 'eaten' },
    { id: 'who', prompt: 'Who was responsible?', options: [opt('bueno', 'Rose Bueno'), opt('james', 'Joan James'), opt('mooner', 'L. Ron Mooner'), opt('feeney', 'Fenton Feeney')], answer: 'bueno' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('feast', 'He was dinner'), opt('money', 'His money'), opt('convert', 'To keep a convert'), opt('rivalry', 'Rivalry between churches')], answer: 'feast' },
  ],
  clues: {
    museum: [clue('m1', 'fact', 'A London professor of languages: “To Serve Man” can be read two ways. A church that serves man may serve him up.')],
    scotlandyard: [clue('y1', 'evidence', 'Father Feeney’s monastery was searched. Every monk is accounted for, and none is English.', out('what', ['silence']), out('who', ['feeney']))],
    apothecary: [clue('a1', 'fact', 'Joan James’s congregation is alive and well; her “shortcut to Heaven” is a cup of fruit punch after the sermon. Norman never visited her.', out('what', ['poisoned']), out('who', ['james']))],
    bank: [clue('b1', 'evidence', 'Norman’s letter of credit has not been touched since the day he vanished. He took no money anywhere.', out('what', ['fled']), out('motive', ['money']))],
    pawnbroker: [clue('w1', 'testimony', 'Mooner asks every visitor for money, but Norman never gave him a penny or joined. Mooner says he never saw him.', out('who', ['mooner'], ['b1']))],
    hotel: [clue('h1', 'testimony', 'Pete Cabana: the day Norman left, he said he was off to dine with the Supreme Beings. They had invited him “for dinner”.')],
    newspaper: [clue('n1', 'fact', 'The churches of San Juan are too far apart and too few in number to quarrel. They have never fought over a convert.', out('motive', ['rivalry', 'convert']))],
    dock: [clue('d1', 'testimony', 'A river boatman: the Church of Supreme Beings buys no meat from the market. Yet they feast every full moon.')],
    carriagedepot: [clue('c1', 'evidence', 'Norman’s hat and Bible were found by the Supreme Beings’ temple, beside a very large cooking pot.')],
    park: [clue('k1', 'herring', 'Dr Poppy Fine keeps a flock of real sheep to go with her motto.')],
    pub: [clue('u1', 'herring', 'The hotel bar in San Juan serves a punch so strong that guests forget to pay their bills.')],
    playhouse: [clue('p1', 'herring', 'A London play about missionaries in the jungle closed after one night.')],
    locksmith: [clue('l1', 'herring', 'Norman left his room locked and his key at the desk, as a tidy guest would.')],
    tobacconist: [clue('t1', 'herring', 'Father Feeney’s monks make a cigar they sell to the tourists in silence.')],
  },
  explanation: [
    'Norman went to dine with the Church of Supreme Beings and never came back. Rose Bueno’s motto, “To Serve Man”, did not mean serving mankind: it was a recipe.',
    'The unfortunate young missionary was the main course at their full-moon feast.',
  ],
};
