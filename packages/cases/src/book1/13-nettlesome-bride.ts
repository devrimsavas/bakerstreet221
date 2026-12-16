import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const nettlesomeBride: Case = {
  id: 'cb1-13',
  book: 1,
  number: 13,
  title: 'The Nettlesome Bride',
  intro: [
    'Miss Imogene Boylan, engaged to the Squire of Warwick, was found this morning in her suite at the Hotel, stabbed to death in front of a full-length dressing mirror. Her engagement ring had been taken from her finger.',
    'The Yard has questioned four people, each of whom had felt the bride’s temper this week. The seamstress Penelope Holloway had angered her with delays to the trousseau. The society columnist Matthew Pratt had printed a sneering "Cinderella" story about the match.',
    'Her cousin, Curt Rhodes, had pressed her to get the Squire to lend money to his failing Tobacconist’s shop. And the Squire himself had grown more and more troubled by his fiancée’s moods.',
    'Holmes must find the killer, the motive and the weapon.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who killed Imogene Boylan?',
      options: [opt('holloway', 'Penelope Holloway'), opt('pratt', 'Matthew Pratt'), opt('rhodes', 'Curt Rhodes'), opt('squire', 'The Squire of Warwick')],
      answer: 'holloway',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('jealousy', 'Romantic jealousy'), opt('loan', 'A refused loan'), opt('scandal', 'To hush up a scandal'), opt('escape', 'To escape the engagement')],
      answer: 'jealousy',
    },
    {
      id: 'weapon',
      prompt: 'What was the weapon?',
      options: [opt('scissors', 'A pair of scissors'), opt('knife', 'A knife'), opt('hatpin', 'A hatpin'), opt('letteropener', 'A letter opener')],
      answer: 'scissors',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'Each wound is a pair of narrow cuts side by side, a finger’s width apart. No single blade makes a mark like that.', out('weapon', ['knife', 'letteropener'])),
    ],
    apothecary: [
      clue('a1', 'fact', 'A hatpin leaves one tiny hole. These cuts are each as wide as a fingernail.', out('weapon', ['hatpin'], ['y1'])),
    ],
    newspaper: [
      clue('n1', 'testimony', 'Matthew Pratt was here at the printers from six this morning, reading proofs for the noon edition. He never left the room.', out('killer', ['pratt'])),
    ],
    tobacconist: [
      clue('t1', 'testimony', 'Curt Rhodes opened this shop at seven and served customers all morning. His creditors were watching his door to make sure of it.', out('killer', ['rhodes'])),
    ],
    park: [
      clue('k1', 'testimony', 'The Squire breakfasted at his club and rode in the Park all morning. Half a dozen riders spoke with him.', out('killer', ['squire'])),
    ],
    bank: [
      clue('b1', 'fact', 'We refused Mr Rhodes’s loan last week, before his cousin had said a word to the Squire.', out('motive', ['loan'], ['t1'])),
    ],
    playhouse: [
      clue('p1', 'herring', 'Matthew Pratt sat in the royal box last night and wrote down every name in the stalls.'),
    ],
    museum: [
      clue('m1', 'fact', 'The Squire of Warwick’s family papers mention an engagement, years ago, to a girl from the village: a seamstress named Penelope.', out('motive', ['scandal'], ['n1']), out('motive', ['escape'], ['k1'])),
    ],
    locksmith: [
      clue('l1', 'evidence', 'The suite door was not forced. The bride opened it herself to someone she was expecting. Her dressmaker was due at nine for a fitting.'),
    ],
    hotel: [
      clue('h1', 'testimony', 'Just after nine the chambermaid heard the bride shout through the door: "He was never yours, and he never will be!"'),
    ],
    carriagedepot: [
      clue('c1', 'testimony', 'At half past nine I drove a woman with a sewing basket from the Hotel. She cried all the way and kept turning something over in her fingers.'),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'This afternoon a woman tried to pawn a large diamond ring. Her fingertips were covered in needle pricks. When I asked her name, she ran.'),
    ],
    pub: [
      clue('u1', 'herring', 'Curt Rhodes told everybody in here that his cousin would ruin him.'),
    ],
    dock: [
      clue('d1', 'herring', 'The bride’s trousseau was to sail with her to Warwick Castle by river barge on Saturday.'),
    ],
  },
  explanation: [
    'Years ago the Squire had asked Penelope Holloway to marry him. Now she found herself sewing the wedding trousseau for the woman who had taken her place.',
    'At the nine o’clock fitting, the bride taunted her once too often. Penelope stabbed her with her dressmaking scissors and pulled the ring from her finger, the ring that should have been hers.',
  ],
};
