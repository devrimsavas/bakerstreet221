import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const happyMedium: Case = {
  id: 'cb2-25',
  book: 2,
  number: 25,
  title: 'The Happy Medium',
  intro: [
    'Claire Voyant was a cheerful, much-admired lady who was said to speak with the dead. Last week she and her husband Fred dined with Jim and Audrey Kumerlee, along with Hale Stanton, Olivia Saintly, Walter Merkin, Mercedes Duckworth, Richard Dotty, and Cynthia and Ollie Horserich.',
    'Finding the party dull, Audrey persuaded Claire to hold a séance. The guests held hands round a large oak table in the dark, and Claire called up the spirits of people everyone knew.',
    'For the finale she summoned Ace McCall, who had recently died of heart failure. In the pitch dark, “dear old Ace” began to speak. Then came a shriek and silence. When the lights went up, Claire was dead.',
    'Inspector Lestrade wants it solved before the guests leave, and has Holmes got out of bed. Holmes must name the killer, the motive and the weapon.',
  ],
  questions: [
    { id: 'killer', prompt: 'Who killed Claire Voyant?', options: [opt('merkin', 'Walter Merkin'), opt('fred', 'Fred Voyant'), opt('stanton', 'Hale Stanton'), opt('audrey', 'Audrey Kumerlee')], answer: 'merkin' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('ace', 'To stop her revealing who killed Ace'), opt('money', 'Money'), opt('jealousy', 'Jealousy'), opt('fraud', 'Anger at a fake medium')], answer: 'ace' },
    { id: 'weapon', prompt: 'What was the weapon?', options: [opt('hatpin', 'A hatpin'), opt('knife', 'A knife'), opt('poison', 'Poison'), opt('hands', 'Bare hands')], answer: 'hatpin' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'A single tiny wound under her left arm, straight into the heart. No marks on her throat, and nothing in her glass.', out('weapon', ['poison', 'hands']))],
    apothecary: [clue('a1', 'fact', 'A knife leaves a wide cut. This is a pinprick, made by something long and thin as a needle.', out('weapon', ['knife'], ['y1']))],
    hotel: [clue('h1', 'testimony', 'Fred Voyant held Claire’s right hand all through the séance. Hale Stanton sat across the table between Olivia and Richard, who held his hands the whole time.', out('killer', ['fred', 'stanton']))],
    pub: [clue('u1', 'testimony', 'Audrey Kumerlee was at the far end of the table, holding Ollie’s and Cynthia’s hands. She screamed first when the lights came on.', out('killer', ['audrey']))],
    bank: [clue('b1', 'fact', 'Claire left her small savings to a home for widows. Nobody at the party gains by her death.', out('motive', ['money']))],
    park: [clue('k1', 'fact', 'Fred and Claire were the happiest couple in London, and no one at the table was jealous of her.', out('motive', ['jealousy']))],
    newspaper: [clue('n1', 'fact', 'Claire never took money for her séances and never claimed real powers. She called it a parlour game.', out('motive', ['fraud']))],
    museum: [clue('m1', 'fact', 'Claire learned a great deal of gossip and repeated it as “messages from beyond”. Last week she told a friend she knew something about Ace’s death.')],
    pawnbroker: [clue('w1', 'evidence', 'Walter Merkin borrowed heavily from Ace McCall and paid back nothing. Ace was demanding his money the week he died.')],
    carriagedepot: [clue('c1', 'testimony', 'Walter Merkin sat on Claire’s left, between her and Mercedes Duckworth. Mercedes says that for a minute in the dark his hand slipped out of hers.')],
    playhouse: [clue('p1', 'testimony', 'Mercedes Duckworth had her hat off for the séance. Afterwards its long hatpin was missing.')],
    dock: [clue('d1', 'fact', 'Ace McCall’s doctor says his heart was strong. He wondered at the time whether something had been put in his drink.')],
    locksmith: [clue('l1', 'herring', 'The Kumerlees lock their silver away whenever they have guests.')],
    tobacconist: [clue('t1', 'herring', 'Richard Dotty buys snuff here and sneezes through every séance.')],
  },
  explanation: [
    'Walter Merkin owed Ace McCall a great deal of money and poisoned him, and the death was put down to heart failure. Claire Voyant had picked up the truth and was about to reveal it through “Ace’s spirit”.',
    'In the dark, Merkin slipped his hand from Mercedes Duckworth’s, took the hatpin from Mercedes Duckworth’s hat, and drove it into Claire’s heart before she could say his name.',
  ],
};
