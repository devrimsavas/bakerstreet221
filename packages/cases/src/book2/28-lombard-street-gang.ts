import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const lombardStreetGang: Case = {
  id: 'cb2-28',
  book: 2,
  number: 28,
  title: 'The Lombard Street Gang',
  intro: [
    'Three masked robbers, whom Fleet Street calls “The Lombard Street Gang”, held up the Bank in broad daylight just after opening. They came in with sawn-off shotguns, tied up the guards and took fifty thousand pounds. The alarm went up at once, but the gang vanished without a trace.',
    'The Bank has the serial numbers of the stolen notes, so spending them will not be easy. The Yard has no idea where the gang is hiding or where the money is.',
    'The Yard has identified customers who were at the Bank early that morning: the locksmith Joseph Tremayne; two brothers from the Dock, David and Paul Andrew; and the Pub barmaid Annie Wichmann. It has also heard that the notorious American thief John Barrymore arrived in London last week.',
    'Holmes must find the robbers, the hideout, where the money is hidden, and how they plan to spend it.',
  ],
  questions: [
    { id: 'robbers', prompt: 'Who are the robbers?', options: [opt('andrewsannie', 'The Andrew brothers and Annie Wichmann'), opt('andrewstremayne', 'The Andrew brothers and Joseph Tremayne'), opt('barrymore', 'John Barrymore and two Americans'), opt('tremayneannie', 'Tremayne, Annie and Barrymore')], answer: 'andrewsannie' },
    { id: 'hideout', prompt: 'Where is the hideout?', options: [opt('pubcellar', 'The Pub cellar'), opt('warehouse', 'A Dock warehouse'), opt('hotel', 'A hotel room'), opt('locksmith', 'The Locksmith’s back room')], answer: 'pubcellar' },
    { id: 'money', prompt: 'Where is the money hidden?', options: [opt('barrels', 'In beer barrels'), opt('bank', 'Still in the Bank'), opt('river', 'Sunk in the river'), opt('mattress', 'In a mattress')], answer: 'barrels' },
    { id: 'spend', prompt: 'How will they spend it?', options: [opt('abroad', 'Ship it abroad and spend it there'), opt('launder', 'Through the Pub’s till'), opt('gold', 'Change it for gold at the Bank'), opt('wait', 'Wait ten years')], answer: 'abroad' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'Witnesses: two of the robbers were big men who moved alike, like brothers. The third was small and light, and walked like a woman.', out('robbers', ['barrymore']))],
    locksmith: [clue('l1', 'testimony', 'Joseph Tremayne had come to the Bank to fix a lock and was tied up with the guards. They had to cut him loose.', out('robbers', ['andrewstremayne', 'tremayneannie']), out('hideout', ['locksmith']))],
    hotel: [clue('h1', 'testimony', 'John Barrymore has not left his room since he arrived, except to visit museums. The Yard has watched him day and night. No gang has stayed here.', out('hideout', ['hotel']))],
    dock: [clue('d1', 'testimony', 'The Andrew brothers have not worked a day since the robbery, and customs searched every warehouse.', out('hideout', ['warehouse']))],
    bank: [clue('b1', 'fact', 'The Bank has counted its vault twice. The money is gone. And any numbered note brought in for gold will be stopped.', out('money', ['bank']), out('spend', ['gold']))],
    park: [clue('k1', 'fact', 'The river police dragged the Thames by the Bank for a week. Nothing.', out('money', ['river']))],
    pub: [clue('u1', 'testimony', 'The Yard turned over every bed and mattress in the Pub and found nothing. But Annie Wichmann has a key to the cellar, and carries sandwiches down there for “the rats”.', out('money', ['mattress']))],
    apothecary: [clue('a1', 'testimony', 'The Pub took a delivery of six beer barrels the day after the robbery. They were never tapped.')],
    newspaper: [clue('n1', 'fact', 'Ten years is too long to wait. The Andrews owe money to dangerous men who want it this month.', out('spend', ['wait']))],
    pawnbroker: [clue('w1', 'fact', 'A pub till takes shillings, not fifty-pound notes. Every big note the landlord banks is checked.', out('spend', ['launder']))],
    carriagedepot: [clue('c1', 'testimony', 'Annie Wichmann has booked three passages to New York on Saturday’s boat, with six barrels of “English ale” as cargo.')],
    museum: [clue('m1', 'fact', 'In America nobody checks the serial numbers of English banknotes.')],
    playhouse: [clue('p1', 'herring', 'John Barrymore’s cousin is an actor. He is playing Hamlet at the Playhouse.')],
    tobacconist: [clue('t1', 'testimony', 'The Andrew brothers bought cigars with gold coins yesterday. Last month they couldn’t afford a pipe.')],
  },
  explanation: [
    'The Lombard Street Gang was David and Paul Andrew of the Dock and the barmaid Annie Wichmann. They hid out in the Pub cellar, where Annie had the key, and packed the money into six untapped beer barrels.',
    'Knowing the numbered notes could not be spent in London, they planned to ship the barrels to New York as “English ale” and spend the money in America, where no one checks English serial numbers.',
  ],
};
