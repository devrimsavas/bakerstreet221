import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const butlersConvention: Case = {
  id: 'cb2-21',
  book: 2,
  number: 21,
  title: 'The Butlers’ Convention',
  intro: [
    'From the journal of Dr Watson: “My word, what a dreary affair,” I sighed over the Sunday Times. “You are reading about the Butlers’ Convention and Ball,” said Holmes. “Only the sight of servants aping their betters stirs comment from an English gentleman. But I fear the crime page will prove you wrong.”',
    'Page forty: CATERING TYCOON MURDERED AT HOTEL. The former butler and self-made millionaire Ollie Newman collapsed and died in the Hotel ballroom just after a short speech congratulating the butlers on their first convention. His firm was catering the event.',
    'He died of botulin, found on his lips, yet witnesses say he ate and drank nothing all evening. The suspects, all butlers known to him: Rufus Blackdeer, Jeeves Truelove, Henry Mumhoney, James Blaine, Alphonso Gatilz, Archibald MacBeth and Hudson M. Bayless.',
    'Holmes leaps up, muttering about “a most insidious method”. He must find the killer, the motive and how it was done.',
  ],
  questions: [
    { id: 'killer', prompt: 'Who killed Ollie Newman?', options: [opt('macbeth', 'Archibald MacBeth'), opt('truelove', 'Jeeves Truelove'), opt('blackdeer', 'Rufus Blackdeer'), opt('bayless', 'Hudson M. Bayless')], answer: 'macbeth' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('ruin', 'Newman ruined his catering business'), opt('wages', 'Unpaid wages'), opt('love', 'A woman'), opt('snobbery', 'Shame that a butler rose so high')], answer: 'ruin' },
    { id: 'how', prompt: 'How was it done?', options: [opt('pages', 'Poison on the pages of his speech'), opt('glass', 'Poison in his glass'), opt('napkin', 'Poison on his napkin'), opt('kiss', 'A poisoned kiss')], answer: 'pages' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'fact', 'Newman touched no glass all evening and never used a napkin. Witnesses all agree.', out('how', ['glass', 'napkin']))],
    hotel: [clue('h1', 'testimony', 'Nobody kissed Mr Newman; he was a widower and shy. But he licked his finger to turn each page of his speech, an old habit.', out('how', ['kiss']))],
    newspaper: [clue('n1', 'evidence', 'Newman’s speech was typed by the convention secretary, Archibald MacBeth, who handed it to him at the lectern.')],
    pub: [clue('u1', 'testimony', 'Jeeves Truelove and Rufus Blackdeer were serving at the bar all through the speech. They never went near the lectern.', out('killer', ['truelove', 'blackdeer']))],
    playhouse: [clue('p1', 'testimony', 'Hudson Bayless was here, buttling for a duke in the royal box, the whole evening.', out('killer', ['bayless']))],
    bank: [clue('b1', 'evidence', 'Five years ago MacBeth & Sons, caterers, went bankrupt after Newman’s firm undercut every contract they had.')],
    apothecary: [clue('a1', 'fact', 'A little botulin on a finger, carried to the lips, is enough to kill a man in an hour.')],
    carriagedepot: [clue('c1', 'fact', 'Newman paid his staff better than any firm in London. Nobody was owed a penny.', out('motive', ['wages']))],
    park: [clue('k1', 'fact', 'Newman never courted anyone after his wife died twenty years ago.', out('motive', ['love']))],
    museum: [clue('m1', 'fact', 'The butlers adored Newman for rising from their ranks. They had elected him their patron.', out('motive', ['snobbery']))],
    pawnbroker: [clue('w1', 'testimony', 'Archibald MacBeth pawned his father’s silver after the family firm failed. He swore he would get it back one day.')],
    dock: [clue('d1', 'herring', 'A crate of tinned oysters for the ball was found spoiled on the quay. It was thrown away unopened.')],
    locksmith: [clue('l1', 'herring', 'James Blaine had a key cut for the Hotel wine cellar. For the convention, he says.')],
    tobacconist: [clue('t1', 'herring', 'Alphonso Gatilz quarrelled with Newman over cigars at the last dinner.')],
  },
  explanation: [
    'Archibald MacBeth’s family catering firm was ruined when Ollie Newman undercut every contract. As convention secretary, MacBeth typed Newman’s speech and smeared botulin on the corners of the pages.',
    'Newman had the old habit of licking his finger to turn each page. By the end of his speech he had given himself the fatal dose.',
  ],
};
