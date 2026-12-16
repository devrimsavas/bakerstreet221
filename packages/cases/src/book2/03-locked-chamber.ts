import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const lockedChamber: Case = {
  id: 'cb2-03',
  book: 2,
  number: 3,
  title: 'The Locked Chamber',
  intro: [
    'The explorer Phillip Peabody is back from an African safari and showing rare artefacts at the Museum. Philomena Pettibone’s dog act is playing at the Playhouse. At the Pub, the organ grinder Mario Morelli is drunk and complaining he cannot earn enough to feed his monkey, until the out-of-work jockey Tiny Hoggins loses patience and a fight breaks out.',
    'Meanwhile, deep in a high-security vault under the Bank, an engraver is making his yearly inspection of the printing plates for all of England’s currency. After forty-five minutes the head of security, Colin Battersea, unlocks the vault: the engraver is dead and the plates are gone.',
    'The grating of the air shaft has been removed, but the shaft is far too narrow for a man, and the engraver would surely have heard anyone working at the grating. The coroner thinks he was poisoned, but cannot say how.',
    'The Prime Minister himself calls in Holmes: if counterfeiters flood the country with genuine notes, the economy will collapse. Holmes must find the killer, the weapon, how the plates left the vault, where they are hidden, and the mastermind.',
  ],
  questions: [
    { id: 'killer', prompt: 'Who killed the engraver?', options: [opt('pygmy', 'A pygmy hunter'), opt('monkey', 'Morelli’s monkey'), opt('hoggins', 'Tiny Hoggins'), opt('battersea', 'Colin Battersea')], answer: 'pygmy' },
    { id: 'weapon', prompt: 'What was the weapon?', options: [opt('blowgun', 'A blowgun dart'), opt('needle', 'A poisoned needle'), opt('gas', 'Poison gas'), opt('food', 'Poisoned food')], answer: 'blowgun' },
    { id: 'how', prompt: 'How were the plates removed?', options: [opt('shaft', 'Carried up the air shaft'), opt('door', 'Out through the vault door'), opt('tunnel', 'Through a tunnel'), opt('invault', 'They are still hidden in the vault')], answer: 'shaft' },
    { id: 'hidden', prompt: 'Where are the plates hidden?', options: [opt('museum', 'In a Museum display case'), opt('pawnbroker', 'At the Pawnbroker’s'), opt('playhouse', 'In the Playhouse dog trunks'), opt('dock', 'On a ship at the Dock')], answer: 'museum' },
    { id: 'mastermind', prompt: 'Who was the mastermind?', options: [opt('peabody', 'Phillip Peabody'), opt('pettibone', 'Philomena Pettibone'), opt('morelli', 'Mario Morelli'), opt('battersea', 'Colin Battersea')], answer: 'peabody' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'A tiny puncture in the side of his neck; he ate and drank nothing in the vault, and the air was clean. The vault has been taken apart: the plates are not in it.', out('weapon', ['gas', 'food']), out('how', ['invault']))],
    museum: [clue('m1', 'fact', 'A needle must be pushed in by hand, and he would have seen the man holding it. That puncture came from a dart, fired from a distance, through the grating.', out('weapon', ['needle'], ['y1']))],
    pub: [clue('u1', 'testimony', 'The monkey sat on my bar all afternoon while Morelli and Tiny Hoggins rolled about on the floor. The constable had to separate them.', out('killer', ['monkey', 'hoggins']))],
    tobacconist: [clue('t1', 'fact', 'Morelli begs me for tobacco on tick. A man planning to print his own money does not grind an organ for pennies.', out('mastermind', ['morelli']))],
    locksmith: [clue('l1', 'evidence', 'The vault lock records every turn of the key. It was opened only once, after forty-five minutes, and Battersea stood outside with two guards the whole time.', out('killer', ['battersea']), out('how', ['door']), out('mastermind', ['battersea']))],
    bank: [clue('b1', 'fact', 'The vault is cut from solid granite. There is no tunnel, only the air shaft, which is no wider than a child’s shoulders.', out('how', ['tunnel']))],
    playhouse: [clue('p1', 'evidence', 'The Yard searched Miss Pettibone’s trunks: dogs, collars and biscuits. She has never been near the Bank.', out('hidden', ['playhouse']), out('mastermind', ['pettibone']))],
    pawnbroker: [clue('w1', 'testimony', 'The Yard turned my shop inside out. No plates, and nobody has offered me any.', out('hidden', ['pawnbroker']))],
    dock: [clue('d1', 'testimony', 'Customs have searched every ship in port, down to the ballast. Nothing.', out('hidden', ['dock']))],
    newspaper: [clue('n1', 'fact', 'Peabody’s safari report: he lived among pygmy hunters, who bring down game with tiny poisoned darts from their blowguns.')],
    carriagedepot: [clue('c1', 'testimony', 'I delivered a large packing case with air holes to Mr Peabody’s rooms last month. Something inside it moved.')],
    apothecary: [clue('a1', 'fact', 'The poison is an African arrow poison. It kills in a minute and leaves no trace but the wound.')],
    hotel: [clue('h1', 'testimony', 'Mr Peabody’s rooms have a tiny bed and a packing case for a wardrobe. He says it is for his "assistant".')],
    park: [clue('k1', 'evidence', 'Peabody’s largest display case at the Museum is far deeper outside than it is inside.')],
  },
  explanation: [
    'The explorer Phillip Peabody smuggled a pygmy hunter into England in a packing case. He sent him down the narrow air shaft to shoot the engraver through the grating with a poisoned blowgun dart.',
    'The pygmy then removed the grating, gathered the plates, carried them back up the shaft and delivered them to Peabody, who hid them in the hollow bottom of one of his Museum display cases.',
  ],
};
