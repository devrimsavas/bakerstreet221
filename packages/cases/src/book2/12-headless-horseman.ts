import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const headlessHorseman: Case = {
  id: 'cb2-12',
  book: 2,
  number: 12,
  title: 'The Headless Horseman',
  intro: [
    'From the journal of Dr Watson: Jonas McCarthy, Mayor of Bevanshire, has asked Holmes to solve one of the strangest mysteries of our time. According to the papers, a headless horseman has been terrorising the pretty wooded township of Bevanshire, near London.',
    'Yet there are reliable witnesses, now living here in London: the barman Brian Burgandy and the druggist Kenneth Claret saw the creature gallop through Bevanshire, and so did the carriage driver Mortimer Graham and the banker Thaddeus Sherry. Most convincing of all is the physician Wilber Pound, who was at a town meeting the horseman broke up by charging through it.',
    'The Mayor fears his whole town will follow the many who have sold their homes and fled to London. Holmes tells him, "The horseman will not ride again, for his evil work is already done."',
    'Holmes must find the identity of the horseman, the motive behind his rides, and the mastermind.',
  ],
  questions: [
    { id: 'horseman', prompt: 'Who was the headless horseman?', options: [opt('graham', 'Mortimer Graham'), opt('burgandy', 'Brian Burgandy'), opt('claret', 'Kenneth Claret'), opt('pound', 'Wilber Pound')], answer: 'graham' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('land', 'To buy up land cheaply'), opt('revenge', 'Revenge on the town'), opt('treasure', 'A buried treasure'), opt('election', 'To unseat the Mayor')], answer: 'land' },
    { id: 'mastermind', prompt: 'Who was the mastermind?', options: [opt('sherry', 'Thaddeus Sherry'), opt('mccarthy', 'Mayor McCarthy'), opt('pound', 'Wilber Pound'), opt('claret', 'Kenneth Claret')], answer: 'sherry' },
  ],
  clues: {
    playhouse: [clue('p1', 'testimony', 'Brian Burgandy was pulling pints in the Bevanshire inn every night the horseman rode. He served the men who ran in screaming.', out('horseman', ['burgandy']))],
    apothecary: [clue('a1', 'testimony', 'Kenneth Claret can’t sit a horse; he’s afraid of them. And he has no money to buy so much as a garden.', out('horseman', ['claret']), out('mastermind', ['claret']))],
    hotel: [clue('h1', 'testimony', 'Dr Pound was at the town meeting when the horseman charged through it. He was in the front row, with half the town.', out('horseman', ['pound']))],
    newspaper: [clue('n1', 'fact', 'Mayor McCarthy has lost half his voters and the value of his own house. Nobody stands against him at the election.', out('mastermind', ['mccarthy']), out('motive', ['election']))],
    museum: [clue('m1', 'fact', 'Bevanshire has been dug over by antiquarians for a century. There is no treasure there and never was.', out('motive', ['treasure']))],
    park: [clue('k1', 'fact', 'Nobody in Bevanshire has quarrelled with anyone in living memory. It is the dullest town in England.', out('motive', ['revenge']))],
    bank: [clue('b1', 'evidence', 'Every house sold in Bevanshire this year was bought by the same agent, paid from an account held by Thaddeus Sherry.')],
    pawnbroker: [clue('w1', 'evidence', 'A month ago a carriage driver bought a long black riding cloak and a wire frame that sits on the shoulders, taller than a man’s head.')],
    carriagedepot: [clue('c1', 'testimony', 'Mortimer Graham? Best horseman in the depot. He took a week off every time the headless rider appeared.')],
    scotlandyard: [clue('y1', 'fact', 'Wilber Pound is the Bank’s doctor and plays cards with Sherry every week, but he has never bought anything in Bevanshire.', out('mastermind', ['pound']))],
    dock: [clue('d1', 'fact', 'The railway company has quietly decided to run its new line through Bevanshire. The land will be worth ten times its price.')],
    locksmith: [clue('l1', 'herring', 'The Mayor had his doors fitted with three bolts each, after the first ride.')],
    pub: [clue('u1', 'herring', 'Old men here say a headless rider was seen in Bevanshire a hundred years ago too.')],
    tobacconist: [clue('t1', 'herring', 'Burgandy, Claret, Graham, Sherry: a cellar full of witnesses, my customers joke.')],
  },
  explanation: [
    'The banker Thaddeus Sherry learned that the new railway line would run through Bevanshire. To buy the land cheaply, he hired Mortimer Graham, the best horseman at the depot, to ride through the town in a black cloak over a wire frame, his own head hidden inside, as the headless horseman.',
    'Terrified residents sold out and fled to London, and Sherry’s agent bought every house. With the land bought, the horseman had no reason to ride again.',
  ],
};
