import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const kidnappedInfant: Case = {
  id: 'cb2-02',
  book: 2,
  number: 2,
  title: 'The Kidnapped Infant',
  intro: [
    'The two-month-old daughter of the Duke and Duchess of Crescentshire has been kidnapped. The governess, Harriet Pinkston, says that while she was walking the baby in the Park, a man seized the child from its carriage and ran off towards the Apothecary.',
    'Five days later there is still no word from any kidnapper. The Duke, who wanted a son and was openly disappointed by a daughter, has done nothing beyond informing Scotland Yard.',
    'From the governess’s description the Yard has named three known kidnappers: Claude Romer and Vandy S. Logan, who take children only for ransom, and Louie "The Baby Man" Lindley, who sells babies on the black market.',
    'The distraught Duchess asks Holmes to find who took her daughter, where the child is, and why.',
  ],
  questions: [
    { id: 'kidnapper', prompt: 'Who kidnapped the baby?', options: [opt('pinkston', 'Harriet Pinkston'), opt('romer', 'Claude Romer'), opt('logan', 'Vandy S. Logan'), opt('lindley', 'Louie Lindley')], answer: 'pinkston' },
    { id: 'where', prompt: 'Where is the baby?', options: [opt('boat', 'On a fishing boat'), opt('apothecary', 'Hidden near the Apothecary'), opt('hotel', 'In a hotel room'), opt('abroad', 'Taken abroad')], answer: 'boat' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('child', 'To have a child of her own'), opt('ransom', 'Ransom'), opt('market', 'To sell the baby'), opt('revenge', 'Revenge on the Duke')], answer: 'child' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'fact', 'Five days and no ransom note. Ransom kidnappers write within a day.', out('motive', ['ransom']))],
    newspaper: [clue('n1', 'fact', 'Claude Romer has been in Newgate prison since March.', out('kidnapper', ['romer']))],
    carriagedepot: [clue('c1', 'testimony', 'Vandy Logan has been in Brighton all week with two plain-clothes men watching his every step.', out('kidnapper', ['logan']))],
    pawnbroker: [clue('w1', 'testimony', 'The Yard broke Lindley’s ring last month. Not one baby has been sold in London since; his buyers are all in the cells.', out('kidnapper', ['lindley']), out('motive', ['market']))],
    apothecary: [clue('a1', 'testimony', 'I was sweeping my step all that morning. No man with a baby ran past this shop, nor any man at all.', out('where', ['apothecary']))],
    hotel: [clue('h1', 'evidence', 'The Yard has searched every hotel room in the district. No infant anywhere.', out('where', ['hotel']))],
    locksmith: [clue('l1', 'fact', 'Every port and railway station has been watched since the first day. No baby has left England.', out('where', ['abroad']))],
    bank: [clue('b1', 'fact', 'The Duke owes nothing and has no feud with anyone. Nobody would strike at him through a daughter he hardly notices.', out('motive', ['revenge']))],
    dock: [clue('d1', 'testimony', 'Pinkston’s husband keeps a fishing boat here. Since last week there is a crib in the cabin, and a baby cries there at night.')],
    tobacconist: [clue('t1', 'testimony', 'Mrs Pinkston once told me: twenty years raising other people’s children, and never one of her own.')],
    park: [clue('k1', 'testimony', 'I was on the bench by the gate that morning. Nobody grabbed any baby. The governess just walked off with the carriage.')],
    museum: [clue('m1', 'herring', 'The Duke visited our hunting trophies on the day of the kidnapping, and seemed in no hurry at all.')],
    playhouse: [clue('p1', 'herring', 'A lullaby is sung in our new play. The Duchess left in tears halfway through.')],
    pub: [clue('u1', 'herring', 'A man with a scar like the one in the description drinks here. He has three children of his own and wants no more.')],
  },
  explanation: [
    'After twenty years of caring for other people’s children, Harriet Pinkston longed for one of her own. Knowing the Duke cared nothing for his daughter, she decided to take the baby and raise it herself.',
    'She invented the man in the Park, and hid the infant on her husband’s fishing boat at the Dock.',
  ],
};
