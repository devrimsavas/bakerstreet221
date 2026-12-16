import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const unknownVictim: Case = {
  id: 'cb1-15',
  book: 1,
  number: 15,
  title: 'The Unknown Victim',
  intro: [
    'Holmes and Watson are at a party given by Sir Barry Auguston and his wife Claudia. Among the guests are their friends Mr and Mrs Jeffrey Riverside, the Reverend Allen J. Lakely, Elliot Maylard of the Playhouse, and the famous novelist Priscilla Ellington. The guest of honour, General Carl Seagram, arrives in full dress uniform with his sword at his side.',
    'At half past ten a scream comes from upstairs. Holmes, Watson and Auguston find the maid in the doorway of the guest bedroom. On the bed lies a man stabbed through the heart. Beside him is a bloody sword, at once recognised as the General’s. The General himself is nowhere to be found.',
    'Inspector Lestrade arrives and establishes one strange fact: nobody present has ever seen the dead man before. "The General killed him and fled," he says. "Find the General and we have our answers." Holmes is not so sure.',
    'Holmes sets out to find the real murderer, the identity of the victim, and the motive.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who is the murderer?',
      options: [opt('auguston', 'Sir Barry Auguston'), opt('riverside', 'Jeffrey Riverside'), opt('lakely', 'The Reverend Lakely'), opt('maylard', 'Elliot Maylard')],
      answer: 'auguston',
    },
    {
      id: 'victim',
      prompt: 'Who is the dead man?',
      options: [opt('seagram', 'General Carl Seagram'), opt('vagrant', 'A vagrant who wandered in'), opt('footman', 'A hired footman'), opt('burglar', 'A burglar')],
      answer: 'seagram',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('jealousy', 'Jealousy'), opt('robbery', 'Robbery'), opt('treason', 'To silence a traitor'), opt('debt', 'A gambling debt')],
      answer: 'jealousy',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'The dead man’s cheeks are burned dark by a hot sun, but his chin and upper lip are pale and nicked by a hurried razor. His right hand has a swordsman’s calluses. His watch and purse are in his pockets.', out('motive', ['robbery'])),
    ],
    museum: [
      clue('m1', 'fact', 'Only an officer who has carried a sword for years gets calluses like those. And General Seagram served twenty years in India, always with a full beard and moustache.', out('victim', ['vagrant', 'footman', 'burglar'], ['y1'])),
    ],
    hotel: [
      clue('h1', 'testimony', 'Mrs Riverside: Jeffrey never left my side all evening, and Dr Watson sat with us the whole time.', out('killer', ['riverside'])),
    ],
    pub: [
      clue('u1', 'testimony', 'Auguston’s coachman: the Reverend came out to the carriage yard before ten and sat with me, waiting to be driven home, until the scream.', out('killer', ['lakely'])),
    ],
    playhouse: [
      clue('p1', 'testimony', 'Mr Maylard left the party at ten sharp. The curtain went up at a quarter past, and he was on stage until midnight.', out('killer', ['maylard'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'The War Office says General Seagram is above suspicion. No papers are missing and no inquiry was open.', out('motive', ['treason'])),
    ],
    bank: [
      clue('b1', 'fact', 'Sir Barry’s accounts are sound, and the General never gambled. Neither owed the other a penny.', out('motive', ['debt'])),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'The tweed suit on the dead man was bought here off the peg yesterday, by Sir Barry Auguston.'),
    ],
    apothecary: [
      clue('a1', 'testimony', 'Lady Claudia has bought a sleeping draught every day this week. Yesterday she told me she had finally confessed something to her husband.'),
    ],
    locksmith: [
      clue('l1', 'evidence', 'The guest bedroom locks from the passage, and only the household keys open it.'),
    ],
    park: [
      clue('k1', 'testimony', 'A gardener found a razor and a handful of grey whiskers in the shrubbery under the guest bedroom window.'),
    ],
    carriagedepot: [
      clue('c1', 'herring', 'The General’s carriage waited outside until two in the morning. Nobody came for it.'),
    ],
    dock: [
      clue('d1', 'herring', 'A steamer for India left on the night tide. Lestrade is sure the General is aboard.'),
    ],
    tobacconist: [
      clue('t1', 'herring', 'Priscilla Ellington bought cigars for her new novel’s villain. She wanted to know how they smell.'),
    ],
  },
  explanation: [
    'Lady Claudia confessed to her husband that she had had an affair with General Seagram. Barry Auguston planned his revenge for the party.',
    'He lured the General upstairs to "see the house", asked to look at his sword, forced him at sword-point into a tweed suit, and stabbed him. Then he shaved off the General’s beard and moustache so no one would know him, and left the body with the sword. Scotland Yard would hunt for a missing General and never find him.',
  ],
};
