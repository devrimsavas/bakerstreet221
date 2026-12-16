import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const lucklessMariner: Case = {
  id: 'cb2-06',
  book: 2,
  number: 6,
  title: 'The Luckless Mariner',
  intro: [
    'Randolph Meacham, once first mate of the freighter Penguin, was found yesterday afternoon floating face down in the shallows at the Dock, struck on the right side of the head with something large and blunt. He lay beside the dinghy of the yacht Southern Star, and the constables think he was trying to reach her.',
    'Everyone at the Dock knows that Captain Clive Lightfoot has been courting Meacham’s sweetheart, Raphaela Dorian, while he was away. That day both were aboard the Southern Star at a party given by the insurance broker Norton Quimby.',
    'The Yard has questioned John Strickland, owner of the Penguin, and Angus Burkhardt and Jason Kinney, who survived the Penguin’s sinking with Meacham. They thought him a hard taskmaster, but both say he kept them alive through fifteen days adrift in an open boat.',
    'Holmes must find the killer, the motive and the weapon.',
  ],
  questions: [
    { id: 'killer', prompt: 'Who killed Randolph Meacham?', options: [opt('strickland', 'John Strickland'), opt('lightfoot', 'Captain Clive Lightfoot'), opt('burkhardt', 'Angus Burkhardt'), opt('kinney', 'Jason Kinney')], answer: 'strickland' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('fraud', 'To hide an insurance fraud'), opt('romance', 'A rival in love'), opt('grudge', 'A grudge from the lifeboat'), opt('robbery', 'Robbery')], answer: 'fraud' },
    { id: 'weapon', prompt: 'What was the weapon?', options: [opt('oar', 'An oar'), opt('belayingpin', 'A belaying pin'), opt('anchor', 'A boat anchor'), opt('bottle', 'A bottle')], answer: 'oar' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'The wound is long and flat, a hand’s breadth wide, and there are splinters of varnished ash in it. His wallet was still in his pocket.', out('weapon', ['belayingpin', 'bottle']), out('motive', ['robbery']))],
    museum: [clue('m1', 'fact', 'A boat anchor is iron and leaves rust, not splinters. Varnished ash is what oars are made of.', out('weapon', ['anchor'], ['y1']))],
    hotel: [clue('h1', 'testimony', 'Captain Lightfoot and Miss Dorian never left the Southern Star’s saloon all afternoon. Twenty guests danced around them.', out('killer', ['lightfoot']), out('motive', ['romance']))],
    pub: [clue('u1', 'testimony', 'Angus Burkhardt sat at this table all afternoon drinking to Meacham’s health. He says he owes him his life, and he means it.', out('killer', ['burkhardt']))],
    bank: [clue('b1', 'evidence', 'Six weeks before she sailed, Strickland insured the Penguin and her cargo for three times their value.')],
    dock: [clue('d1', 'testimony', 'The Southern Star’s dinghy is missing an oar. And Strickland was seen rowing out in it yesterday, though he hates the water.')],
    newspaper: [clue('n1', 'fact', 'The Penguin went down in a flat calm. Her crew say she sank suddenly, as if her seacocks had been opened.')],
    carriagedepot: [clue('c1', 'testimony', 'Meacham told me he was going to see the insurance man on the yacht. "There’s a thing about the Penguin he ought to hear," he said.')],
    pawnbroker: [clue('w1', 'herring', 'Raphaela Dorian pawned the brooch Meacham gave her, the day after Lightfoot gave her a better one.')],
    locksmith: [clue('l1', 'testimony', 'Strickland had me fit a new lock on his office the day the Penguin’s survivors came home. He wanted the ship’s papers kept from everyone.')],
    apothecary: [clue('a1', 'testimony', 'Jason Kinney was here all afternoon having his ulcered feet dressed, a souvenir of the lifeboat. He can barely walk, let alone row.', out('killer', ['kinney']), out('motive', ['grudge'], ['u1']))],
    park: [clue('k1', 'herring', 'Lightfoot and Meacham once came to blows by the bandstand over Miss Dorian.')],
    tobacconist: [clue('t1', 'testimony', 'Strickland said to me last week: "A first mate who talks is worse than a leaky hull."')],
    playhouse: [clue('p1', 'herring', 'Norton Quimby gives a party on his yacht for every first night. Half the Playhouse was aboard.')],
  },
  explanation: [
    'John Strickland had the Penguin scuttled to collect the insurance, and his first mate, Randolph Meacham, opened the seacocks on his orders. After fifteen days adrift, Meacham could no longer keep quiet, and went to tell the insurance broker Norton Quimby aboard the Southern Star.',
    'Strickland rowed after him in the yacht’s dinghy and struck him down with an oar before he could reach the yacht.',
  ],
};
