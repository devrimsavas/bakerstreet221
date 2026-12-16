import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const fallenAngel: Case = {
  id: 'cb1-21',
  book: 1,
  number: 21,
  title: 'The Fallen Angel',
  intro: [
    'From the journal of Dr Watson: Early this morning the Royal Guard found the “human fly” Hector Angel dead at the foot of the Tower of London, clutching a foot-long piece of rope. He had fallen from a ledge at the very top.',
    'Minutes later came a far worse discovery: the Crown Jewels, kept in a chamber near the top of the Tower, were gone. Soon a Scotland Yard carriage was at our door, and Inspector Lestrade handed Holmes an urgent letter from the Queen herself.',
    'At the Tower, Holmes established three things. Angel had entered from outside, through a vent at the very top. The only rope found was the piece in his hand. And Angel had been murdered by his partner in the theft.',
    'Holmes must find who killed Hector Angel, the weapon, and how the killer escaped.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who killed Hector Angel?',
      options: [opt('crayfield', 'Willie Crayfield, balloonist'), opt('bowes', 'Sergeant Bowes of the Guard'), opt('ashby', 'Tom Ashby, chimney sweep'), opt('fenner', 'Mick Fenner, steeplejack')],
      answer: 'crayfield',
    },
    {
      id: 'weapon',
      prompt: 'What was the weapon?',
      options: [opt('sword', 'A sword'), opt('knife', 'A knife'), opt('axe', 'An axe'), opt('pistol', 'A pistol shot')],
      answer: 'sword',
    },
    {
      id: 'escape',
      prompt: 'How did the killer escape?',
      options: [opt('balloon', 'In a hot-air balloon'), opt('boat', 'By boat on the Thames'), opt('disguise', 'Disguised as a guard'), opt('rooftops', 'Across the rooftops')],
      answer: 'balloon',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'The rope in Angel’s hand was cut through in one clean stroke from above. A knife saws and frays; a bullet shreds. This was neither.', out('weapon', ['knife', 'pistol'])),
    ],
    museum: [
      clue('m1', 'fact', 'The Tower armourer: an axe chops at a slant and crushes the fibres. A cut as straight and clean as this one takes a long, sharp edge: a sword.', out('weapon', ['axe'], ['y1'])),
    ],
    dock: [
      clue('d1', 'testimony', 'The river police patrolled the Tower wharf all night. No boat came within a hundred yards.', out('escape', ['boat'])),
    ],
    carriagedepot: [
      clue('c1', 'testimony', 'The Tower gates were locked at ten. At dawn every guard was counted out, and not one man more came out than went in.', out('escape', ['disguise'])),
    ],
    park: [
      clue('k1', 'fact', 'The top of the Tower stands alone, high above every roof near it. No man could jump from there to anywhere.', out('escape', ['rooftops'])),
    ],
    pub: [
      clue('u1', 'testimony', 'Sergeant Bowes was off duty and played darts here until dawn. He lost every game.', out('killer', ['bowes'])),
    ],
    tobacconist: [
      clue('t1', 'testimony', 'Tom Ashby the sweep spent last night in the cells for drunkenness. He was still singing when they let him out.', out('killer', ['ashby'])),
    ],
    apothecary: [
      clue('a1', 'testimony', 'Mick Fenner broke his leg on a church spire a week ago. I set it myself. He cannot climb a staircase.', out('killer', ['fenner'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Several readers saw a hot-air balloon drift east over the Tower at three in the morning. No balloonist has reported a flight.'),
    ],
    playhouse: [
      clue('p1', 'fact', 'Willie Crayfield’s balloon act ended every night with him slashing a sandbag from the basket with a cavalry sabre.'),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'Crayfield redeemed his cavalry sabre here three days ago, and paid in cash for once.'),
    ],
    locksmith: [
      clue('l1', 'fact', 'The vent at the top of the Tower is barred from inside only. A thin man coming down a rope could slip through it.'),
    ],
    bank: [
      clue('b1', 'herring', 'Hector Angel opened an account last week with five pounds. He said he would soon need a bigger one.'),
    ],
    hotel: [
      clue('h1', 'herring', 'A foreign prince staying here asked the porter how heavily the Crown Jewels are guarded.'),
    ],
  },
  explanation: [
    'The balloonist Willie Crayfield talked the human fly Hector Angel into robbing the Tower. Crayfield held his balloon over the top of the Tower while Angel climbed down a rope, through the vent and into the jewel chamber.',
    'Angel made one fatal mistake: he handed up the jewels before he had finished climbing. The moment Crayfield had them, he drew his sabre and cut the rope. Angel fell clutching the cut end, and the balloon drifted away east with the Crown Jewels.',
  ],
};
