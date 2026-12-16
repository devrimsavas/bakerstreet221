import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const murderedBanker: Case = {
  id: 'cb2-01',
  book: 2,
  number: 1,
  title: 'The Murdered Banker',
  intro: [
    'Mr Walter Ostermann, vice president and comptroller of the Bank, was found murdered in his office this morning. His secretary, Miss Rita Frawley, left at half past nine to collect theatre tickets at the Playhouse for him and his wife Eleanor. When she came back at ten, she found him slumped over a pile of scattered papers, struck on the right side of the head with a blunt object.',
    'The lock of his filing cabinet was broken, and papers seem to have been taken. His diary showed one meeting between half past nine and ten: with Patrick Reardon, vice president of commercial lending, who disagreed with him on many policies. Reardon says he kept the meeting and left Ostermann well at ten to ten.',
    'The treasurer, Wellington Bakman, whose office is next door, says he heard a noise at about ten to ten, but took it for a dropped briefcase.',
    'Inspector Lestrade wants to know the killer, the weapon and the motive.',
  ],
  questions: [
    { id: 'killer', prompt: 'Who killed Walter Ostermann?', options: [opt('bakman', 'Wellington Bakman'), opt('reardon', 'Patrick Reardon'), opt('frawley', 'Rita Frawley'), opt('eleanor', 'Eleanor Ostermann')], answer: 'bakman' },
    { id: 'weapon', prompt: 'What was the weapon?', options: [opt('paperweight', 'A paperweight'), opt('briefcase', 'A briefcase'), opt('inkwell', 'An inkwell'), opt('cane', 'A walking cane')], answer: 'paperweight' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('embezzlement', 'To hide embezzlement'), opt('policy', 'A quarrel over bank policy'), opt('jealousy', 'Jealousy'), opt('inheritance', 'An inheritance')], answer: 'embezzlement' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'A small, round, deep wound, struck from behind. A briefcase leaves a broad bruise and a cane a long stripe; this was a heavy little object.', out('weapon', ['briefcase', 'cane']))],
    bank: [clue('b1', 'evidence', 'The inkwell on his desk is full and not a drop spilled. But the glass paperweight he always kept there is gone.', out('weapon', ['inkwell']))],
    hotel: [clue('h1', 'testimony', 'A director: Mr Reardon came straight from Ostermann’s office into our board luncheon at twenty to ten and sat with six of us until eleven.', out('killer', ['reardon']))],
    playhouse: [clue('p1', 'testimony', 'Miss Frawley stood at our box office from twenty-five to ten until two minutes to. She argued about the seats the whole time.', out('killer', ['frawley']))],
    park: [clue('k1', 'testimony', 'Mrs Ostermann was at her dressmaker’s all morning, being pinned into a gown. She cannot even sit down in it.', out('killer', ['eleanor']), out('motive', ['inheritance']))],
    newspaper: [clue('n1', 'fact', 'Miss Frawley is engaged to a curate and Mr Ostermann was devoted to his wife. There was no affair, whatever the gossips say.', out('motive', ['jealousy']))],
    dock: [clue('d1', 'fact', 'The quarrel over shipping loans ended last week: Ostermann gave way to Reardon at the board, and they shook hands on it.', out('motive', ['policy']))],
    locksmith: [clue('l1', 'evidence', 'Whoever broke that cabinet knew which drawer he wanted: only the treasury ledgers for the last two years were taken.')],
    pawnbroker: [clue('w1', 'evidence', 'Mr Bakman has pawned his wife’s jewels one by one this year, and redeemed none.')],
    carriagedepot: [clue('c1', 'testimony', 'Ostermann told my driver yesterday that a man at the Bank had until this afternoon’s board meeting to confess, or he would speak himself.')],
    museum: [clue('m1', 'fact', 'Through a thin office wall, a heavy blow to a head sounds much like a dropped case. The man who heard it was very near indeed.')],
    tobacconist: [clue('t1', 'herring', 'Patrick Reardon has the worst temper in the City. He once threw a chair at a clerk.')],
    apothecary: [clue('a1', 'herring', 'Mr Ostermann suffered from headaches and bought a powder here every week.')],
    pub: [clue('u1', 'herring', 'Rita Frawley’s young man drinks here. He says the Bank works her far too hard.')],
  },
  explanation: [
    'Walter Ostermann discovered that for two years the treasurer, Wellington Bakman, had been embezzling from the Bank. He gave Bakman until that afternoon’s board meeting to confess; otherwise he would reveal it himself.',
    'Bakman came into the office after Reardon left, struck Ostermann from behind with his paperweight, broke open the cabinet and took the files about his theft. Then he told the police he had heard "a dropped briefcase".',
  ],
};
