import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const murderedPrankster: Case = {
  id: 'cb2-04',
  book: 2,
  number: 4,
  title: 'The Murdered Prankster',
  intro: [
    'Tom Dayton had many enemies. A born prankster, he never missed a chance to embarrass someone; some say he invented the joy buzzer and the whoopee cushion. His favourite victim was his old headmaster, Stanley Bosworth, and many thought Tom’s marriage to Bosworth’s daughter Melissa was his greatest joke of all.',
    'Among his other victims were Judge Walter Brighton, Lord and Lady Morton of Westchester, the banker Mortimer Fawcett, Doctor Fabian Peerpoint and the tobacco merchant Dawes Flesher. All were guests on Bosworth’s yacht for his sixtieth birthday, as were Holmes, Watson and Inspector Lestrade.',
    'After dinner the guests went to their cabins. A shot rang out, then another. Everyone, the captain Jonas Fenton and the cook Mildred Weekson included, found Tom dead in his cabin, shot in the forehead, lying under the open porthole. A smoking revolver lay by the door, and the initials SB were scrawled in the dust beside him.',
    'The revolver was Bosworth’s, and Lestrade arrested him at once. "It is too simple," says Holmes. He must find who killed Tom Dayton, and why.',
  ],
  questions: [
    { id: 'killer', prompt: 'Who killed Tom Dayton?', options: [opt('dayton', 'Tom Dayton himself'), opt('bosworth', 'Stanley Bosworth'), opt('fenton', 'Captain Jonas Fenton'), opt('peerpoint', 'Doctor Fabian Peerpoint')], answer: 'dayton' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('joke', 'A final practical joke'), opt('revenge', 'Revenge for his pranks'), opt('money', 'Money'), opt('jealousy', 'Jealousy')], answer: 'joke' },
  ],
  clues: {
    dock: [clue('d1', 'testimony', 'The steward: when both shots went off, Mr Bosworth was on the after deck with me, lighting a cigar.', out('killer', ['bosworth']))],
    locksmith: [clue('l1', 'testimony', 'The helmsman: the captain was on the bridge beside me all evening. He never left the wheel.', out('killer', ['fenton']))],
    apothecary: [clue('a1', 'testimony', 'Dr Peerpoint was in Lady Morton’s cabin, dosing her for seasickness, when the shots came. She was very sick and he never left her.', out('killer', ['peerpoint']))],
    bank: [clue('b1', 'fact', 'Tom Dayton had no money and no insurance. His death makes nobody a penny richer.', out('motive', ['money']))],
    newspaper: [clue('n1', 'fact', 'Melissa Dayton adored her husband, jokes and all. There was no rival, and no one courting her.', out('motive', ['jealousy']))],
    scotlandyard: [clue('y1', 'evidence', 'Powder burns all round the wound: the gun was fired from a few inches away. Only one bullet was found in the cabin, the one in his head.', out('motive', ['revenge'], ['d1', 'l1', 'a1']))],
    park: [clue('k1', 'evidence', 'A diver went down under the porthole this morning and brought up a revolver. It is not Bosworth’s; it is Tom’s.')],
    playhouse: [clue('p1', 'testimony', 'Tom’s doctor told me in confidence: an incurable illness. Tom had only months to live, and he knew it.')],
    museum: [clue('m1', 'testimony', 'Bosworth’s revolver vanished from his study a month ago, on the day Tom and Melissa came to tea.')],
    pawnbroker: [clue('w1', 'evidence', 'Tom Dayton bought a second-hand revolver here last week. He laughed and said it was for his best joke ever.')],
    hotel: [clue('h1', 'evidence', 'The dust under the porthole was undisturbed except for the letters SB, written by a steady hand.')],
    tobacconist: [clue('t1', 'herring', 'Dawes Flesher swore Tom would pay for the exploding cigar he once sold him.')],
    pub: [clue('u1', 'herring', 'Judge Brighton has never forgiven Tom for the whoopee cushion on his bench.')],
    carriagedepot: [clue('c1', 'herring', 'Lord Morton left the yacht early, angry about a rubber spider in his soup.')],
  },
  explanation: [
    'Knowing he had only a short time to live, Tom Dayton planned the ultimate joke on his old headmaster: his own death, with Bosworth blamed for it.',
    'He opened the porthole, wrote SB in the dust beneath it, and fired Bosworth’s stolen revolver out of the porthole into the sea. He tossed the warm gun towards the door. Then he held his own revolver outside the porthole, turned it back on himself and fired. As he fell dead, his gun dropped from his hand into the water.',
  ],
};
