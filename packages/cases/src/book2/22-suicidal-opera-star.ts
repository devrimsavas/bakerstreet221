import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const suicidalOperaStar: Case = {
  id: 'cb2-22',
  book: 2,
  number: 22,
  title: 'The Suicidal Opera Star',
  intro: [
    'The world-famous soprano Marilyn Roman was best known for her many love affairs, though she was also a brilliant singer. As the Times critic put it, “Marilyn’s got the best pair of lungs in the business.”',
    'The music world was stunned when her business manager, Igor Hydbeer, tearfully announced she had died of an overdose of sleeping pills. The Coroner ruled it suicide.',
    'Her funeral drew a who’s who of reputed lovers: her ex-husband, the cricketer Artie Moore; the French actor Bernard Mountand; the physicist Dr Alan Albertwine; and another ex-husband, the playwright Millart Arthur. Absent was Sir Robert Carnaby, Minister of Justice, whom a best-selling book by Hale Norman suggests was involved in her murder.',
    'Sir Robert begs Holmes to clear his name. Holmes must find the killer, the weapon and the motive.',
  ],
  questions: [
    { id: 'killer', prompt: 'Who killed Marilyn Roman?', options: [opt('hydbeer', 'Igor Hydbeer'), opt('carnaby', 'Sir Robert Carnaby'), opt('moore', 'Artie Moore'), opt('arthur', 'Millart Arthur')], answer: 'hydbeer' },
    { id: 'weapon', prompt: 'What was the weapon?', options: [opt('spray', 'Sleeping powder in her throat spray'), opt('pills', 'Pills forced on her'), opt('wine', 'Drugged wine'), opt('injection', 'An injection')], answer: 'spray' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('embezzlement', 'To hide his theft of her earnings'), opt('jealousy', 'Jealousy'), opt('scandal', 'To hide a scandal'), opt('insurance', 'Insurance')], answer: 'embezzlement' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'No needle mark on her, no bruises, no wine in her stomach. But the drug is thickest in her throat.', out('weapon', ['injection', 'pills', 'wine']))],
    newspaper: [clue('n1', 'fact', 'Sir Robert Carnaby was abroad at a conference in Vienna the week she died. Hale Norman’s book does not mention it.', out('killer', ['carnaby']), out('motive', ['scandal']))],
    park: [clue('k1', 'testimony', 'Artie Moore was batting in a three-day match at Lord’s that week. He made a century.', out('killer', ['moore']))],
    playhouse: [clue('p1', 'testimony', 'Millart Arthur was here at rehearsals day and night for his new play. He slept on the stage.', out('killer', ['arthur']), out('motive', ['jealousy'], ['k1']))],
    apothecary: [clue('a1', 'evidence', 'Miss Roman used a throat spray before every song. Her last bottle, made up here, has been refilled by someone with a sleeping powder.')],
    bank: [clue('b1', 'evidence', 'Two years of Miss Roman’s concert fees passed through Hydbeer’s hands, and half of them never reached her account.')],
    hotel: [clue('h1', 'testimony', 'The day before she died she told the porter: “Tomorrow I sack Igor and call in my lawyer.”')],
    pawnbroker: [clue('w1', 'fact', 'She had no life insurance at all. She said she meant to live for ever.', out('motive', ['insurance']))],
    carriagedepot: [clue('c1', 'testimony', 'Hydbeer always carried her little bag with her throat spray. He never let anyone else touch it.')],
    museum: [clue('m1', 'herring', 'Dr Albertwine explained to her once how sound travels. She said she preferred to sing.')],
    dock: [clue('d1', 'herring', 'Bernard Mountand went back to France the day after the funeral.')],
    pub: [clue('u1', 'herring', 'Hale Norman bought drinks for the whole pub the day his book came out.')],
    locksmith: [clue('l1', 'herring', 'Miss Roman had the lock on her dressing room changed every time she changed husbands.')],
    tobacconist: [clue('t1', 'herring', 'Sir Robert buys the finest Havanas and never pays on time.')],
  },
  explanation: [
    'Igor Hydbeer had been stealing half of Marilyn Roman’s earnings for two years. When she announced that she would sack him and call in her lawyer, he refilled her throat spray with a strong sleeping powder.',
    'She sprayed her throat as always before singing, took the fatal dose, and the death was put down to suicide. Sir Robert Carnaby was abroad and had nothing to do with it.',
  ],
};
