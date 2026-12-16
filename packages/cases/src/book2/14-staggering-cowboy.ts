import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const staggeringCowboy: Case = {
  id: 'cb2-14',
  book: 2,
  number: 14,
  title: 'The Staggering Cowboy',
  intro: [
    'From the journal of Dr Watson: Holmes was as excited as a child when Bison Bob’s Wild West Show came to London. The Park became a stable and Londoners filled the stands for every show.',
    'Horsewoman Fanny Stokely, said to have had polio as a child, rode at full gallop and shot an apple off the head of her assistant, a midget. Chief Chickasaw wrestled the desperado Black Bart after Bart’s gang robbed the stagecoach and were attacked by the Chief’s warriors. There was even a dancing bear. Bison Bob announced every act through a megaphone and pointed with his silver-tipped cane.',
    'That afternoon the Bank was robbed by a masked cowboy who escaped on a horse hidden behind the Playhouse. Witnesses said he walked with a strange stagger. Later some of them picked out his horse grazing with the show’s horses: it bore the brand BB.',
    'Against the Yard’s advice, Bison Bob hired Holmes to find the robber, the hiding place of the loot, and the motive.',
  ],
  questions: [
    { id: 'robber', prompt: 'Who robbed the Bank?', options: [opt('midget', 'The midget assistant'), opt('stokely', 'Fanny Stokely'), opt('bart', 'Black Bart'), opt('bob', 'Bison Bob')], answer: 'midget' },
    { id: 'loot', prompt: 'Where is the loot hidden?', options: [opt('stagecoach', 'In the stagecoach strongbox'), opt('bearcage', 'In the bear’s cage'), opt('tepee', 'In the Chief’s tepee'), opt('bank', 'It never left the Bank')], answer: 'stagecoach' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('leave', 'To get out of a dangerous job'), opt('debts', 'The show’s debts'), opt('revenge', 'Revenge on the Bank'), opt('fame', 'Fame')], answer: 'leave' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'The robber’s footprints behind the Playhouse are oddly deep at the heel and far apart, as if a short man were walking on something tall. The cash is gone from the Bank.', out('loot', ['bank']))],
    apothecary: [clue('a1', 'fact', 'Miss Stokely had polio as a girl, but she walks perfectly now. And she was on stage shooting at the very hour of the robbery.', out('robber', ['stokely']))],
    playhouse: [clue('p1', 'testimony', 'Black Bart was wrestling the Chief in the arena at the time, before three thousand people.', out('robber', ['bart']))],
    newspaper: [clue('n1', 'fact', 'Bison Bob announced every act of the afternoon show through his megaphone. A thousand people heard him the whole time.', out('robber', ['bob']))],
    bank: [clue('b1', 'fact', 'Bison Bob’s show account is the richest in the Bank. It owes nothing, and nobody at the Bank ever crossed the show.', out('motive', ['debts', 'revenge']))],
    park: [clue('k1', 'evidence', 'The Yard searched the Park camp: the bear’s cage holds only a bear, and the Chief’s tepee only blankets.', out('loot', ['bearcage', 'tepee']))],
    pawnbroker: [clue('w1', 'evidence', 'A pair of stilts was redeemed here last week, by a very small man in a very large hat.')],
    carriagedepot: [clue('c1', 'testimony', 'The show’s stagecoach has a strongbox that is never opened. It is just for the robbery scene.')],
    pub: [clue('u1', 'testimony', 'The midget drinks here. He says he’s tired of apples being shot off his head, and wants enough money to retire.')],
    tobacconist: [clue('t1', 'fact', 'Nobody in a robber’s mask becomes famous. He wanted the money, not his name in the papers.', out('motive', ['fame']))],
    museum: [clue('m1', 'fact', 'A short man on stilts sways and staggers when he walks fast, and his strides are far too long.')],
    hotel: [clue('h1', 'herring', 'Bison Bob stays in the best suite and complains about the English rain.')],
    dock: [clue('d1', 'herring', 'The show’s ship sails for Paris on Monday with all its horses.')],
    locksmith: [clue('l1', 'herring', 'Black Bart asked me how to open a strongbox. For his act, he said.')],
  },
  explanation: [
    'Fanny Stokely’s little assistant had had enough of having apples shot off his head. To get the money to leave the show for good, he robbed the Bank on stilts under a long cowboy coat and a mask, which made him look like a tall man with a staggering walk.',
    'He rode off on a show horse branded BB and hid the money in the stagecoach strongbox, which is never opened.',
  ],
};
