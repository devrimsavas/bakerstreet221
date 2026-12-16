import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const emptyHandedThief: Case = {
  id: 'cb1-08',
  book: 1,
  number: 8,
  title: 'The Empty-Handed Thief',
  intro: [
    'Last night Jerome Galton, the idle owner of the Boar’s Head, was found stabbed several times in his study above the Pub. His wife, Beatrice, says she left at half past five to pay an overdue grocer’s bill, dined with her father, Lord Renshaw, at the Hotel, and came home at eight to find her husband among scattered papers, broken glass and overturned chairs.',
    'The wall safe stood open. The box holding the Renshaw diamonds, left to Beatrice by her late mother, was gone.',
    'The waitress, Cynthia Dale, says Galton received an unusual pile of letters that afternoon and went up grumbling to open them. The tobacconist Zachary Burke had a loud quarrel with Galton the same day. Neither Burke nor Lord Renshaw will say much.',
    'Then this morning a royal family of Europe told the police they had quietly bought the Renshaw diamonds from Galton two years ago. Holmes must find the killer, the weapon and the motive.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who killed Jerome Galton?',
      options: [opt('beatrice', 'Beatrice Galton'), opt('burke', 'Zachary Burke'), opt('renshaw', 'Lord Renshaw'), opt('dale', 'Cynthia Dale')],
      answer: 'beatrice',
    },
    {
      id: 'weapon',
      prompt: 'What was the weapon?',
      options: [opt('letteropener', 'A letter opener'), opt('knife', 'A kitchen knife'), opt('glass', 'A shard of broken glass'), opt('hatpin', 'A hatpin')],
      answer: 'letteropener',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('jewels', 'The discovery of the false jewels'), opt('robbery', 'Robbing the safe'), opt('revenge', 'Revenge for an unhappy marriage'), opt('affair', 'An affair gone wrong')],
      answer: 'jewels',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'The wounds are an inch wide but shallow, made by a dull, flat blade. Too broad for a hatpin, too blunt for a kitchen knife.', out('weapon', ['hatpin', 'knife'])),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'Two years ago Galton had me make a paste copy of every Renshaw stone. The "broken glass" in his study is that paste, crushed to powder, not a shard you could stab with.', out('weapon', ['glass'])),
    ],
    bank: [
      clue('b1', 'fact', 'The real diamonds were sold long ago. Whatever was in that safe was worth nothing to a thief.', out('motive', ['robbery'], ['w1'])),
    ],
    hotel: [
      clue('h1', 'testimony', 'Lord Renshaw dined in our room from six until nine and never left his table. His daughter arrived at a quarter past seven, flushed, and kept her gloves on all through dinner.', out('killer', ['renshaw']), out('motive', ['revenge'])),
    ],
    pub: [
      clue('u1', 'testimony', 'Cynthia served behind this bar from five until closing. Twenty drinkers will swear to it.', out('killer', ['dale'])),
    ],
    tobacconist: [
      clue('t1', 'testimony', 'Yes, I shouted at Galton over his tobacco bill. Then I was here counting stock with my assistant from five until nine.', out('killer', ['burke'])),
    ],
    dock: [
      clue('d1', 'testimony', 'Cynthia Dale is engaged to my mate on the Persephone. She would not look twice at a man like Galton.', out('motive', ['affair'])),
    ],
    locksmith: [
      clue('l1', 'evidence', 'The safe was opened with its own key, not forced. The desk set in the study is missing its letter opener.'),
    ],
    newspaper: [
      clue('n1', 'fact', 'The grocer says Mrs Galton never came in to pay her bill yesterday.'),
    ],
    park: [
      clue('k1', 'testimony', 'Just before seven a woman in grey came down the side stair of the Pub, clutching her gloves, and hurried towards the Hotel.'),
    ],
    apothecary: [
      clue('a1', 'evidence', 'This morning Mrs Galton had a deep cut in her palm bandaged. She said she broke a teacup.'),
    ],
    carriagedepot: [
      clue('c1', 'herring', 'Lord Renshaw keeps a cab waiting outside the Hotel every evening and never uses it.'),
    ],
    museum: [
      clue('m1', 'herring', 'Lady Renshaw once lent us her diamonds for an exhibition. They were thought the finest in London.'),
    ],
    playhouse: [
      clue('p1', 'herring', 'Galton kept a box here all season, though he never paid for it.'),
    ],
  },
  explanation: [
    'Beatrice opened the safe, as she often did, to look at her mother’s diamonds. A stone fell and she stepped on it, and it crushed to powder under her foot. One after another she smashed the "jewels" with the letter opener from the desk: all paste.',
    'Her husband had sold the real diamonds and spent the money. When Galton came in with his latest pile of unpaid bills, she stabbed him with the letter opener, hid the box, and went to dine with her father.',
  ],
};
