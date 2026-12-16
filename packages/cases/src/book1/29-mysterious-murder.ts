import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const mysteriousMurder: Case = {
  id: 'cb1-29',
  book: 1,
  number: 29,
  title: 'The Mysterious Murder',
  intro: [
    'Irene Marlow, wife of the wealthy Colonel John Marlow, comes to Baker Street in distress. A week ago the Colonel was found floating dead in the Thames. There was no sign of violence, so the Yard decided he had drowned. But the Colonel was a strong swimmer, and Mrs Marlow suspects foul play.',
    'She cannot imagine who would want him dead. That night he visited his friend Sir Arthur Pendleton at the Hotel; Pendleton told the police the Colonel left at nine, alone. When the body was found, the only thing anyone noticed was a button missing from his shirt.',
    'The Colonel’s favourite haunts were the Playhouse and the Pub. His closest companions were Sir Arthur Pendleton and Harold Poundley, and before his marriage he had had an affair with Poundley’s wife.',
    'Mrs Marlow wants to know who killed him, why, how he died, and where. When she has gone, Watson calls it a mysterious murder indeed. “One never knows,” Holmes replies, “when one’s enemies will appear.”',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who murdered Colonel Marlow?',
      options: [opt('kenilworth', 'Arnold Kenilworth'), opt('pendleton', 'Sir Arthur Pendleton'), opt('poundley', 'Harold Poundley'), opt('mrspoundley', 'Mrs Poundley')],
      answer: 'kenilworth',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('revenge', 'Revenge'), opt('jealousy', 'Jealousy over the old affair'), opt('money', 'Money'), opt('blackmail', 'Blackmail')],
      answer: 'revenge',
    },
    {
      id: 'cause',
      prompt: 'What was the cause of death?',
      options: [opt('strychnine', 'Strychnine'), opt('drowning', 'Drowning'), opt('blow', 'A blow to the head'), opt('stab', 'A stab wound')],
      answer: 'strychnine',
    },
    {
      id: 'where',
      prompt: 'Where was he killed?',
      options: [opt('park', 'In the Park'), opt('pub', 'At the Pub'), opt('dock', 'At the Dock'), opt('hotel', 'At the Hotel')],
      answer: 'park',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'No water in the lungs: he was dead before he went into the river. Not a bruise on him either, and the skull is whole.', out('cause', ['drowning', 'blow'])),
    ],
    apothecary: [
      clue('a1', 'evidence', 'One tiny needle prick on the neck, nothing more. And the body was found bent like a bow, with a fixed grin. That is strychnine, and a large dose.', out('cause', ['stab'])),
    ],
    hotel: [
      clue('h1', 'testimony', 'The Colonel walked out of our doors at nine, alive and well. Sir Arthur stayed in his room; I took his dinner up at ten and he was in his dressing gown.', out('where', ['hotel']), out('killer', ['pendleton'])),
    ],
    pub: [
      clue('u1', 'testimony', 'The Colonel played backgammon here with a stranger until ten. The stranger let him win and gave his name as “Arnold”. They left together, laughing.', out('where', ['pub'])),
    ],
    dock: [
      clue('d1', 'evidence', 'The body went into the river from the Dock steps. But the drag marks on the steps run back towards the Park gate.', out('where', ['dock'])),
    ],
    playhouse: [
      clue('p1', 'testimony', 'Mr and Mrs Poundley sat in their box from eight until the final curtain at half past eleven. They never left it.', out('killer', ['poundley', 'mrspoundley']), out('motive', ['jealousy'])),
    ],
    bank: [
      clue('b1', 'fact', 'The Colonel’s fortune goes to his widow, and she spent that evening at a charity dinner with forty ladies. No one else stands to gain.', out('motive', ['money'])),
    ],
    pawnbroker: [
      clue('w1', 'fact', 'The Colonel paid nobody to keep quiet and nobody paid him. His books are as plain as a soldier’s boots.', out('motive', ['blackmail'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Ten years ago Marlow’s business partner, Albert Kenilworth, shot himself after Marlow swindled him out of their firm. At the funeral his brother Arnold swore Marlow would pay.'),
    ],
    park: [
      clue('k1', 'evidence', 'A shirt button lay in the grass inside the Park gate, beside two deep heel marks, as if a man had been dragged.'),
    ],
    museum: [
      clue('m1', 'fact', 'Colonel Marlow never met Albert Kenilworth’s family. He would not have known Arnold from any stranger in the street.'),
    ],
    carriagedepot: [
      clue('c1', 'herring', 'The Colonel always took a cab home. That night his usual cabman waited outside the Pub until midnight, for nothing.'),
    ],
    tobacconist: [
      clue('t1', 'herring', 'Harold Poundley and the Colonel still quarrel about cigars, never about women.'),
    ],
    locksmith: [
      clue('l1', 'herring', 'The Park gates are locked at midnight. On the night in question they were found open in the morning.'),
    ],
  },
  explanation: [
    'Ten years ago Colonel Marlow swindled his partner Albert Kenilworth and drove him to suicide. Albert’s brother Arnold kept his vow of revenge.',
    'Marlow had never met Arnold, and Arnold used that. He followed the Colonel to the Pub and played backgammon with him as a friendly stranger. On the walk afterwards he set on him in the Park and injected a huge dose of strychnine; death came almost at once. Then he dragged the body to the Dock and threw it into the river.',
  ],
};
