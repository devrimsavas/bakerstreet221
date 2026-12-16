import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const disappearingDoctor: Case = {
  id: 'cb2-15',
  book: 2,
  number: 15,
  title: 'The Disappearing Doctor',
  intro: [
    'From the journal of Dr Watson: Sherlock Holmes seldom took missing-person cases; he found them dull and usually domestic. He plunged into this one at full speed, though, for the missing man was his old friend: myself.',
    'A bobby named Cragmount found my medical bag in the alley behind the Pub. Beside it lay a strange little whistle and a handful of brightly coloured feathers. “Definitely fowl play,” said Holmes, a little perversely. “And since it is nearly high tide, we have not a moment to lose!”',
    'Find what happened to Dr Watson, how he was spirited away, and the two culprits involved.',
  ],
  questions: [
    { id: 'what', prompt: 'What happened to Dr Watson?', options: [opt('shanghaied', 'He was shanghaied as a ship’s surgeon'), opt('ransom', 'He was kidnapped for ransom'), opt('moriarty', 'Moriarty took him'), opt('lost', 'He wandered off')], answer: 'shanghaied' },
    { id: 'how', prompt: 'How was he spirited away?', options: [opt('drugged', 'Drugged at the Pub and carried aboard in a crate'), opt('cab', 'Bundled into a cab'), opt('tunnel', 'Taken through a tunnel'), opt('balloon', 'Lifted away in a balloon')], answer: 'drugged' },
    { id: 'culprits', prompt: 'Who were the two culprits?', options: [opt('crookgrimsby', 'Captain Crook and the publican Grimsby'), opt('crookcragmount', 'Captain Crook and Constable Cragmount'), opt('morantmoriarty', 'Moriarty and Moran'), opt('grimsbycragmount', 'Grimsby and Constable Cragmount')], answer: 'crookgrimsby' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'fact', 'No ransom note has come, and Moriarty and Moran are both being watched in Switzerland.', out('what', ['ransom', 'moriarty']), out('culprits', ['morantmoriarty']))],
    museum: [clue('m1', 'fact', 'That whistle is a bosun’s pipe, used aboard ship. The feathers are from a South American parrot, the kind sailors keep.')],
    dock: [clue('d1', 'testimony', 'The Albatross sails on the high tide tonight for Valparaiso, without a surgeon. Captain Silas Crook has a parrot on his shoulder and said he’d find a doctor “one way or another”.')],
    pub: [clue('u1', 'testimony', 'The doctor had one glass here and went out to the alley looking poorly. Then Grimsby, the landlord, and a man with a parrot carried a big crate out the back.')],
    apothecary: [clue('a1', 'evidence', 'Grimsby bought a large bottle of chloral last week. For his sleepless nights, he said.')],
    carriagedepot: [clue('c1', 'testimony', 'No cab took any doctor anywhere last night. I would have heard the fare.', out('how', ['cab']))],
    locksmith: [clue('l1', 'fact', 'The manholes near the Pub are rusted shut. Nobody has used those tunnels in years.', out('how', ['tunnel']))],
    newspaper: [clue('n1', 'fact', 'No balloon has gone up over London this month. The weather has been far too windy.', out('how', ['balloon']))],
    playhouse: [clue('p1', 'testimony', 'Constable Cragmount was standing at our stage door all evening, keeping the crowd back. He found the bag on his way home.', out('culprits', ['crookcragmount', 'grimsbycragmount']))],
    hotel: [clue('h1', 'fact', 'Dr Watson never wanders off. He left a half-finished letter on his desk and his pipe still warm.', out('what', ['lost']))],
    pawnbroker: [clue('w1', 'testimony', 'Grimsby has done this before. Crimps sell drunken men to ships short of crew, and Grimsby gets paid by the head.')],
    bank: [clue('b1', 'herring', 'Captain Crook owes money to half the ship’s chandlers in London.')],
    park: [clue('k1', 'herring', 'A parrot escaped from the bird market last week and was seen in the Park.')],
    tobacconist: [clue('t1', 'herring', 'Dr Watson bought his usual Ship’s tobacco here yesterday. He seemed in good spirits.')],
  },
  explanation: [
    'Captain Silas Crook of the Albatross needed a ship’s surgeon before the high tide. He paid the publican Grimsby, a crimp who sells men to short-handed ships, to find him one.',
    'Grimsby drugged Watson’s drink with chloral. When the doctor staggered into the alley, the two men put him in a crate and carried him aboard. The bosun’s pipe and the feathers from Crook’s parrot were left behind in the scuffle.',
  ],
};
