import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const mummysCurse: Case = {
  id: 'cb2-09',
  book: 2,
  number: 9,
  title: 'The Mummy’s Curse',
  intro: [
    'Two weeks ago the archaeologist Darold Gregory and his wife Olivia came home from Egypt on the schooner Sinbad, with the mummy of King Khafu-Amin from the tomb they had discovered. After experts authenticated it, the mummy went on show at the Museum.',
    'Two days ago, as the Museum opened, the curator Melvyn Winston found Gregory lying dead in the sarcophagus, struck on the back of the head. The mummy was gone. On the body were a Museum key from Winston, a few scraps of mummy bandage, and a note: "Meet me at the Museum tonight. Very important that we talk. TR."',
    'The archaeologist Hamilton Baxter quotes the curse: whoever disturbs the king shall die and take his place, so that the king may walk among us. The only T.R. Gregory knew is the Sinbad’s first mate, Thomas Rupert, but the captain, Carson Newell, swears Rupert was at the Pub that night.',
    'Lestrade wants the killer, the weapon, the motive and the hiding place of the mummy.',
  ],
  questions: [
    { id: 'killer', prompt: 'Who killed Darold Gregory?', options: [opt('rupert', 'Thomas Rupert'), opt('baxter', 'Hamilton Baxter'), opt('olivia', 'Olivia Gregory'), opt('winston', 'Melvyn Winston')], answer: 'rupert' },
    { id: 'weapon', prompt: 'What was the weapon?', options: [opt('belayingpin', 'A belaying pin'), opt('statue', 'A stone statue'), opt('crowbar', 'A crowbar'), opt('cane', 'A walking cane')], answer: 'belayingpin' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('smuggling', 'To hide smuggling in the mummy'), opt('jealousy', 'Jealousy'), opt('fame', 'Fame for the discovery'), opt('inheritance', 'An inheritance')], answer: 'smuggling' },
    { id: 'mummy', prompt: 'Where is the mummy?', options: [opt('sinbad', 'Aboard the Sinbad'), opt('museum', 'Hidden in the Museum'), opt('pawnbroker', 'At the Pawnbroker’s'), opt('river', 'At the bottom of the river')], answer: 'sinbad' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'A round bruise the size of a fist, made by a smooth, polished piece of hardwood. No stone dust, no iron rust.', out('weapon', ['statue', 'crowbar']))],
    museum: [clue('m1', 'testimony', 'Mr Winston: the building was searched from cellar to roof that morning. The mummy is not here. And I was at home with a fever; my maid will swear to it.', out('mummy', ['museum']), out('killer', ['winston']))],
    pub: [clue('u1', 'testimony', 'Captain Newell says Rupert was here that night? Rupert hasn’t set foot in this pub in a month. Newell was lying.')],
    hotel: [clue('h1', 'testimony', 'Mrs Gregory dined here with friends until midnight and then went straight to her room. She is heartbroken.', out('killer', ['olivia']), out('motive', ['jealousy', 'inheritance']))],
    newspaper: [clue('n1', 'fact', 'Hamilton Baxter is in hospital with two broken legs from a fall in Cairo. He sent his quote about the curse by telegram.', out('killer', ['baxter']), out('motive', ['fame']))],
    tobacconist: [clue('t1', 'fact', 'A walking cane is light and thin; it leaves a stripe, not a round bruise. A belaying pin, now, is the shape of a club.', out('weapon', ['cane'], ['y1']))],
    pawnbroker: [clue('w1', 'testimony', 'Nobody has brought me any mummy. I would remember.', out('mummy', ['pawnbroker']))],
    park: [clue('k1', 'testimony', 'The river police have dragged the Thames off the Museum steps. Only bottles and a bicycle.', out('mummy', ['river']))],
    dock: [clue('d1', 'testimony', 'Two nights ago Rupert and the captain carried a long bundle aboard the Sinbad, wrapped in sailcloth. They have kept the hold locked since.')],
    apothecary: [clue('a1', 'fact', 'Those bandage scraps smell of opium. Someone packed it inside the mummy’s wrappings.')],
    carriagedepot: [clue('c1', 'testimony', 'Gregory told me he had found something hidden in the mummy and meant to go to the police after he had spoken with “a man from the ship”.')],
    locksmith: [clue('l1', 'fact', 'A ship’s belaying pin is turned hardwood, polished smooth by years of rope. Every sailor has one to hand.')],
    bank: [clue('b1', 'herring', 'Gregory was paid a fortune by the Museum for the mummy. His wife gets nothing extra by his death.')],
    playhouse: [clue('p1', 'herring', '“The Mummy Walks” opens here next week. The posters went up the day before the murder.')],
  },
  explanation: [
    'Captain Carson Newell and his first mate Thomas Rupert used the Sinbad to smuggle opium, and on the voyage from Egypt they packed it inside the mummy’s wrappings. When Gregory found it, Rupert asked him to meet at the Museum to talk.',
    'There Rupert struck him down with a belaying pin, put his body in the sarcophagus to make the curse seem real, and carried the mummy, opium and all, back aboard the Sinbad. Newell gave him a false alibi.',
  ],
};
