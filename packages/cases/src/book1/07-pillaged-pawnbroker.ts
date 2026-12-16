import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const pillagedPawnbroker: Case = {
  id: 'cb1-07',
  book: 1,
  number: 7,
  title: 'The Pillaged Pawnbroker',
  intro: [
    'Early this morning Miles Balfour, owner of the Pawnbroker’s shop, was found stabbed to death behind his counter. The front door lock had been broken and five pounds eleven shillings were gone from the till.',
    'The Yard’s inventory shows an odd haul besides: yesterday’s newspaper, a porcelain flower vase, a ball of string, and the helmet from a full suit of Old English armour.',
    'His widow, Eunice, can add little. Balfour had bought the shop from Alistair Krebs and complained of it constantly. She remembers only three customers this week: the reporter Henry Kirk, who redeemed some books; Mrs Phyllis Cahill, who sold the contents of her husband John’s attic; and Wilbur Partridge of the Playhouse, who pawned a prop box he had no key for.',
    'The Yard has arrested Paulie “The Pick” Chandler, a petty thief seen nearby. Holmes is sure there is more to it, and sets out to find the killer, the weapon and the motive.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who killed Miles Balfour?',
      options: [opt('cahill', 'John Cahill'), opt('chandler', 'Paulie “The Pick” Chandler'), opt('kirk', 'Henry Kirk'), opt('partridge', 'Wilbur Partridge')],
      answer: 'cahill',
    },
    {
      id: 'weapon',
      prompt: 'What was the weapon?',
      options: [opt('broadsword', 'A broadsword'), opt('knife', 'A kitchen knife'), opt('dagger', 'A dagger'), opt('swordcane', 'A sword cane')],
      answer: 'broadsword',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('vase', 'To recover a stolen Ming vase'), opt('robbery', 'The money in the till'), opt('propbox', 'The contents of the prop box'), opt('debt', 'A debt Balfour owed')],
      answer: 'vase',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'The wound is two inches wide and passes right through the body: a long, heavy blade, far bigger than any knife or dagger.', out('weapon', ['knife', 'dagger'])),
    ],
    museum: [
      clue('m1', 'fact', 'A sword cane carries a slim blade no wider than a finger. And a Ming vase was stolen from our Oriental Room three years ago. A porter called John Cahill was questioned, but nothing was proved.', out('weapon', ['swordcane'], ['y1'])),
    ],
    locksmith: [
      clue('l1', 'testimony', 'That door was smashed open with a crowbar. Paulie the Pick has never forced a lock in his life. He picks them, and he is proud of it.', out('killer', ['chandler'])),
    ],
    newspaper: [
      clue('n1', 'testimony', 'Henry Kirk was on the night desk until dawn, putting the morning edition to bed. The whole staff saw him.', out('killer', ['kirk'])),
    ],
    playhouse: [
      clue('p1', 'testimony', 'We found the key to Mr Partridge’s prop box. Old wigs, nothing else. And he was managing the late show until one in the morning.', out('killer', ['partridge']), out('motive', ['propbox'])),
    ],
    tobacconist: [
      clue('t1', 'evidence', 'This morning I found five pounds eleven in coins in the gutter at the end of the street, thrown away.', out('motive', ['robbery'])),
    ],
    bank: [
      clue('b1', 'fact', 'Balfour’s account is small but clear. He owed nothing to anyone, not even on the shop.', out('motive', ['debt'])),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'The suit of armour stands without its helmet. Its broadsword hangs back on the rack, but someone has wiped it clean.'),
    ],
    park: [
      clue('k1', 'testimony', 'Phyllis Cahill told me she sold her husband’s whole attic to the pawnbroker, an ugly porcelain vase among it. When John heard, he went white with rage.'),
    ],
    carriagedepot: [
      clue('c1', 'testimony', 'Last night a man in a porter’s cap took my cab from near the Pawnbroker’s. He held a bundle on his lap, round like a helmet, wrapped in newspaper and string.'),
    ],
    hotel: [
      clue('h1', 'herring', 'Alistair Krebs stayed here before he sailed for Canada. He laughed about the fool who bought his shop.'),
    ],
    pub: [
      clue('u1', 'herring', 'Paulie Chandler was drinking here until eleven, boasting about a big job. He boasts every night.'),
    ],
    apothecary: [
      clue('a1', 'herring', 'Mrs Balfour buys a sleeping powder every week. She says her husband snored like a bear.'),
    ],
    dock: [
      clue('d1', 'herring', 'A crate of Chinese porcelain was unloaded on Monday. Every piece is accounted for.'),
    ],
  },
  explanation: [
    'Years ago John Cahill stole a Ming vase from the Museum and hid it in his attic. His wife, cleaning out the attic, sold it to the pawnbroker without knowing what it was.',
    'Cahill broke in to get it back. He put the vase inside the armour helmet for protection and wrapped it in newspaper and string. When Balfour surprised him, Cahill killed him with the broadsword from the armour, then emptied the till to make it look like an ordinary burglary.',
  ],
};
