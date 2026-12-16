import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const counterfeitNotes: Case = {
  id: 'cb2-27',
  book: 2,
  number: 27,
  title: 'The Counterfeit Notes',
  intro: [
    'Charles Attenbourgh, a flamboyant young vice president of the Bank, lives beyond his means and has taken to shady schemes for extra money. The Bank was selling the late Lady Eden’s pearl necklace, and the pawnbroker Mortimer Potter was the highest bidder at five thousand pounds.',
    'The day after Attenbourgh was put in charge of the sale, a West Indian gentleman, Orlando Duval, offered ten thousand and suggested Attenbourgh keep half. Attenbourgh handed him the necklace for ten thousand pounds in notes.',
    'The next day he received a box holding five hundred thousand pounds in counterfeit notes and a letter: “If you want the necklace back, switch these notes for the ones in the Bank vault. Mr X.” Then he looked closely at Duval’s notes. They were counterfeit too.',
    'He cannot go to the Yard without being arrested for fraud. Holmes must find who Mr X is, and where the notes were printed.',
  ],
  questions: [
    { id: 'mrx', prompt: 'Who is Mr X?', options: [opt('potter', 'Mortimer Potter'), opt('duval', 'Orlando Duval'), opt('bramley', 'Sir Giles Bramley, the Bank’s president'), opt('eden', 'Edward Eden, Lady Eden’s nephew')], answer: 'potter' },
    { id: 'printed', prompt: 'Where were the notes printed?', options: [opt('cellar', 'In the cellar under the Pawnbroker’s'), opt('newspaper', 'On the Newspaper’s presses'), opt('dock', 'In a Dock warehouse'), opt('abroad', 'Abroad')], answer: 'cellar' },
  ],
  clues: {
    bank: [clue('b1', 'fact', 'Sir Giles Bramley has been in Switzerland since before the sale. He knows nothing of it.', out('mrx', ['bramley']))],
    hotel: [clue('h1', 'testimony', 'Edward Eden has been living on credit here and was told nothing about the sale of his aunt’s necklace until it was over.', out('mrx', ['eden']))],
    dock: [clue('d1', 'testimony', 'Duval is just a hired man; he does as he is told. He was paid with the same queer notes he passed.', out('mrx', ['duval']))],
    newspaper: [clue('n1', 'fact', 'Our presses print newsprint only, under the foreman’s eye day and night. And last year we sold an old small press to a pawnbroker.', out('printed', ['newspaper']))],
    locksmith: [clue('l1', 'fact', 'The customs men have searched every warehouse on the Dock this month. And the notes carry a London watermark no foreign press could copy.', out('printed', ['dock', 'abroad']))],
    pawnbroker: [clue('w1', 'testimony', 'The cellar under Mr Potter’s shop hums at night like a machine. He says it is the cat.')],
    scotlandyard: [clue('y1', 'fact', 'Only the man who lost the bid knew both who held the necklace and that Attenbourgh was handling the sale.')],
    museum: [clue('m1', 'fact', 'The paper of these notes is cut from blank pawn tickets, the very same stock.')],
    apothecary: [clue('a1', 'evidence', 'Mortimer Potter buys printer’s ink here by the gallon. For his ledgers, he says.')],
    carriagedepot: [clue('c1', 'testimony', 'I drove Duval to the Pawnbroker’s twice the week the necklace went. He came out with a heavy box.')],
    park: [clue('k1', 'herring', 'Attenbourgh threw a party here last month that cost more than his year’s salary.')],
    pub: [clue('u1', 'herring', 'Duval tells everyone in here he owns a sugar plantation. Nobody believes him.')],
    playhouse: [clue('p1', 'herring', 'Our stage money for “The Rich Man’s Folly” looks almost real.')],
    tobacconist: [clue('t1', 'herring', 'Attenbourgh pays for his cigars with large notes and never waits for change.')],
  },
  explanation: [
    'Mortimer Potter lost the bid for the Eden necklace, but knew who was handling the sale. He sent his hired man Duval to buy it with counterfeit notes, then blackmailed Attenbourgh with the necklace to get his false notes swapped for real ones in the Bank vault.',
    'The notes were printed in the cellar under Potter’s Pawnbroker shop, on an old press he had bought from the Newspaper.',
  ],
};
