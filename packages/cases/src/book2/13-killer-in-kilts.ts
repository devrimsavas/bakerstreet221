import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const killerInKilts: Case = {
  id: 'cb2-13',
  book: 2,
  number: 13,
  title: 'The Killer in Kilts',
  intro: [
    'From the journal of Dr Watson: The tartan-clad 44th Highland Fusiliers, back from distinguished service in India, marched from their transport ship to temporary barracks in the Park, summoned to pass in review before the Queen. An old friend, Private Scotty Egan, invited Holmes and me to the regiment’s banquet at the Hotel.',
    'After dinner Commander Haig stepped out to buy tobacco while Scotty sang. Ten minutes later the regiment’s Hindu water-boy, Gonga Dor, ran in crying that the Commander had been murdered in the alley. Two pipers, Privates Teacher and MacBurney, had found him strangled.',
    'In Haig’s hand was a torn scrap of Aberdeen plaid; in his pouch, a ticket for “Brigadoon” at the Playhouse, starring the Glasgow songbird Lorna Doan. “Strangling,” said Scotty, “the commonest murder in India.” Holmes studied the marks on the throat and said: “This man was killed with a blunt instrument!” “Nonsense,” said I. “I’m a doctor, and he was strangled.”',
    'Holmes went on to prove it, and to find the killer, the weapon and the motive.',
  ],
  questions: [
    { id: 'killer', prompt: 'Who killed Commander Haig?', options: [opt('macburney', 'Private MacBurney'), opt('teacher', 'Private Teacher'), opt('gongador', 'Gonga Dor'), opt('egan', 'Scotty Egan')], answer: 'macburney' },
    { id: 'weapon', prompt: 'What was the weapon?', options: [opt('bagpipe', 'A bagpipe drone'), opt('cord', 'A cord'), opt('scarf', 'A silk scarf'), opt('hands', 'Bare hands')], answer: 'bagpipe' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('jealousy', 'Jealousy over Lorna Doan'), opt('discipline', 'Revenge for punishment'), opt('robbery', 'Robbery'), opt('india', 'An old grudge from India')], answer: 'jealousy' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'The marks are one broad, round bruise pressed across the windpipe, with no fingerprints and no line from any cord or scarf. His purse is untouched.', out('weapon', ['cord', 'scarf', 'hands']), out('motive', ['robbery']))],
    hotel: [clue('h1', 'testimony', 'Scotty Egan was singing “Oh Danny Boy” to the whole banquet the entire time. Three verses and an encore.', out('killer', ['egan']))],
    pub: [clue('u1', 'testimony', 'Gonga Dor came for the Commander’s tobacco and found him already dead on his way back. He is a slip of a boy; Haig was a giant.', out('killer', ['gongador']))],
    museum: [clue('m1', 'fact', 'A bagpipe’s great drone is a heavy, round rod of blackwood. Pressed across a throat, it leaves a broad round bruise just like strangling.')],
    park: [clue('k1', 'testimony', 'The regiment’s tartans: Teacher wears the Black Watch, MacBurney wears Aberdeen plaid.', out('killer', ['teacher']))],
    playhouse: [clue('p1', 'testimony', 'Lorna Doan has two admirers in the 44th who send her flowers every night: the Commander, and a piper named MacBurney. She chose the Commander.')],
    newspaper: [clue('n1', 'fact', 'The 44th’s records show no flogging or punishment of any piper in ten years. Haig was a gentle commander.', out('motive', ['discipline']))],
    dock: [clue('d1', 'fact', 'MacBurney joined the regiment only after it left India. He never served there with Haig.', out('motive', ['india']))],
    pawnbroker: [clue('w1', 'evidence', 'A piper brought in a set of bagpipes this morning to have a cracked drone mended. He wanted it done quietly.')],
    tobacconist: [clue('t1', 'testimony', 'The Commander never got his tobacco. Nobody came in all evening.')],
    apothecary: [clue('a1', 'herring', 'Gonga Dor buys turmeric here for the regiment’s curry. He says the cooks cannot make it properly.')],
    bank: [clue('b1', 'herring', 'Commander Haig sent his pay home to his mother in Inverness every month.')],
    carriagedepot: [clue('c1', 'herring', 'Lorna Doan’s carriage waited at the stage door for the Commander. He never came.')],
    locksmith: [clue('l1', 'herring', 'The alley gate behind the Hotel has been broken for a year.')],
  },
  explanation: [
    'Private MacBurney was in love with the singer Lorna Doan, who preferred his commander. When Haig stepped into the alley, MacBurney attacked him and crushed his throat with the heavy drone of his bagpipe.',
    'The round bruise looked like strangling, but it was made by a blunt instrument. Haig tore a scrap of MacBurney’s Aberdeen plaid as he fought, and MacBurney then “found” the body with his fellow piper.',
  ],
};
