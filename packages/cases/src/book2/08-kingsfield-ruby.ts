import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const kingsfieldRuby: Case = {
  id: 'cb2-08',
  book: 2,
  number: 8,
  title: 'The Kingsfield Ruby',
  intro: [
    '"Tell me, Holmes, what do you make of the theft of the Kingsfield Ruby?" "I have hardly thought about it," Holmes replies, tuning his violin. "But the pill found under the ruby’s display case at the Museum should be enough for the police."',
    'A knock at the door: Emerson Plattner, solicitor to Josiah Winchester of the Bank, who has just been arrested for the theft. Two colleagues, Blaine Templar and Percival Huxley, saw him open a special locked drawer in his desk and take out the ruby.',
    'Winchester swears he is innocent and has no idea how the ruby got there. He has the only key to the drawer, and it has not left his possession since the theft.',
    'Holmes promises to find the thief, how the ruby got into the drawer, and why the thief put it there.',
  ],
  questions: [
    { id: 'thief', prompt: 'Who stole the ruby?', options: [opt('templar', 'Blaine Templar'), opt('huxley', 'Percival Huxley'), opt('winchester', 'Josiah Winchester'), opt('plattner', 'Emerson Plattner')], answer: 'templar' },
    { id: 'how', prompt: 'How did the ruby get into the drawer?', options: [opt('above', 'Through the drawer above it'), opt('copykey', 'With a copied key'), opt('picked', 'The lock was picked'), opt('winchester', 'Winchester put it there himself')], answer: 'above' },
    { id: 'why', prompt: 'Why was it put there?', options: [opt('frame', 'To get rid of Winchester'), opt('hide', 'To hide it until the search was over'), opt('ransom', 'To ask for a reward'), opt('joke', 'As a joke')], answer: 'frame' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'Winchester was at his mother’s bedside in Kent the night the ruby was stolen. The doctor and the vicar sat with him.', out('thief', ['winchester']), out('how', ['winchester']))],
    locksmith: [clue('l1', 'evidence', 'That drawer lock is a lever lock of my own make. It has not been picked, and no key has been cut for it but Winchester’s own.', out('how', ['copykey', 'picked']))],
    museum: [clue('m1', 'testimony', 'The night the ruby went, Percival Huxley was here at a lecture on beetles, in the front row, asleep. Everybody saw him.', out('thief', ['huxley']))],
    newspaper: [clue('n1', 'fact', 'Mr Plattner was in court in York on the night of the theft, defending a horse thief.', out('thief', ['plattner']))],
    bank: [clue('b1', 'fact', 'Winchester and Templar are both up for the post of chief cashier next month. With Winchester in prison, Templar gets it.', out('why', ['joke']))],
    hotel: [clue('h1', 'fact', 'No thief who wanted to keep the ruby would hide it where it was sure to be found. And no one has asked for any reward.', out('why', ['hide', 'ransom']))],
    apothecary: [clue('a1', 'evidence', 'The pill under the display case is digitalis, for the heart. I make it up every week for Mr Blaine Templar.')],
    pawnbroker: [clue('w1', 'evidence', 'The desk is one of mine, sold to the Bank. Each drawer has an open back. Pull out the unlocked drawer above, and you can reach right down into the locked one.')],
    carriagedepot: [clue('c1', 'testimony', 'On the night of the theft I drove a gentleman from near the Museum to the Bank. He kept a hand on his chest the whole way.')],
    park: [clue('k1', 'testimony', 'It was Templar who called Huxley over to watch Winchester open his drawer that morning. "Come and see something," he said.')],
    dock: [clue('d1', 'herring', 'A ship leaves for India tonight. The Yard thinks the ruby may be aboard.')],
    pub: [clue('u1', 'herring', 'Winchester was heard here saying a ruby like that would buy a man his freedom.')],
    playhouse: [clue('p1', 'herring', 'Our leading lady wore a paste copy of the Kingsfield Ruby in last season’s play.')],
    tobacconist: [clue('t1', 'herring', 'Huxley smokes the cheapest shag in London. He could never afford a ruby.')],
  },
  explanation: [
    'Blaine Templar and Josiah Winchester were rivals for the post of chief cashier. Templar stole the ruby and dropped one of his heart pills under the display case as he did it.',
    'Next morning he pulled out the unlocked drawer above Winchester’s, reached down through its open back, and placed the ruby in the locked drawer. Then he made sure Huxley was watching when Winchester opened it.',
  ],
};
