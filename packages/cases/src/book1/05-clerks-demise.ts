import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const clerksDemise: Case = {
  id: 'cb1-05',
  book: 1,
  number: 5,
  title: 'The Clerk’s Demise',
  intro: [
    'On one of the coldest mornings in memory, Inspector Gregson and his assistant, Inspector Alfred Cooke, call at Baker Street. The tobacco clerk Manfred Maloney has been found stabbed in the Tobacconist’s shop.',
    'Near the body lay a puddle of water and a rolled newspaper. Maloney’s finger was bloody, and the word ERIN was scrawled in blood on the cigar case above him. Gregson is looking for a woman called Erin. Cooke believes ERIN is the code word of the Erse Kernes, an Irish revolutionary band.',
    'The shop had been searched in a hurry. Beside a photograph of Maloney hangs a calendar, with today marked “D.H. 9.00”. No weapon was found, and there are no witnesses: the body was found by the cabman Daniel Hardy, who came in for tobacco.',
    'Holmes promises to find the killer, the weapon and the motive.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who killed Manfred Maloney?',
      options: [opt('cooke', 'Inspector Alfred Cooke'), opt('hardy', 'Daniel Hardy'), opt('erin', 'A woman named Erin'), opt('kernes', 'An agent of the Erse Kernes')],
      answer: 'cooke',
    },
    {
      id: 'weapon',
      prompt: 'What was the weapon?',
      options: [opt('icicle', 'An icicle'), opt('knife', 'A knife'), opt('bayonet', 'A bayonet'), opt('letteropener', 'A letter opener')],
      answer: 'icicle',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('blackmail', 'Blackmail'), opt('revenge', 'Political revenge'), opt('robbery', 'Robbery'), opt('jealousy', 'Jealousy')],
      answer: 'blackmail',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'The wound is round and smooth, not the flat slit a blade leaves.', out('weapon', ['knife', 'letteropener'])),
    ],
    museum: [
      clue('m1', 'fact', 'The curator of arms explains that a bayonet of that period leaves a three-cornered wound, never a round one.', out('weapon', ['bayonet'], ['y1'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Our archive shows the Erse Kernes were broken up twenty years ago. Their last member died in Dartmoor prison.', out('killer', ['kernes']), out('motive', ['revenge'])),
    ],
    pub: [
      clue('u1', 'testimony', 'I knew all Maloney’s friends. Nobody called Erin ever came near him.', out('killer', ['erin'])),
    ],
    carriagedepot: [
      clue('c1', 'evidence', 'Daniel Hardy’s logbook shows a fare to Hampstead from eight o’clock until half past nine.', out('killer', ['hardy'])),
    ],
    tobacconist: [
      clue('t1', 'evidence', 'The till was untouched, four pounds still in it. The searcher wanted papers, not money.', out('motive', ['robbery'])),
    ],
    hotel: [
      clue('h1', 'testimony', 'Maloney lodged here twelve years, a bachelor who courted no one.', out('motive', ['jealousy'])),
    ],
    bank: [
      clue('b1', 'evidence', 'For a year Inspector Alfred Cooke has paid two pounds a month into Maloney’s account.'),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'Inspector Cooke pawned an army medal here last winter. The name engraved on it was Donald Hobson.'),
    ],
    park: [
      clue('k1', 'fact', 'Long icicles hang from every gutter this week. The one over the Tobacconist’s door has been snapped off.'),
    ],
    locksmith: [
      clue('l1', 'testimony', 'The shop door was not forced. Maloney let his killer in himself, as he would a friend or a policeman.'),
    ],
    apothecary: [
      clue('a1', 'herring', 'Maloney bought a cough mixture here. He said the cold shop would be the death of him.'),
    ],
    dock: [
      clue('d1', 'herring', 'Irish sailors came ashore this week, and the police questioned every one of them.'),
    ],
    playhouse: [
      clue('p1', 'herring', 'An actress named Erin O’Hara sings here, but she has been touring in Scotland all month.'),
    ],
  },
  explanation: [
    'Alfred Cooke was born Donald Hobson and was dishonourably discharged from the army. He changed his name, joined Scotland Yard and married, and no one knew his past. Manfred Maloney, his old army comrade, recognised him and began to blackmail him: “D.H. 9.00” was their meeting.',
    'Cooke stabbed Maloney with an icicle snapped from the gutter, which melted into the puddle by the body, searched the shop for his letters, and then steered the investigation towards an Irish plot.',
  ],
};
