import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const peculiarCharwoman: Case = {
  id: 'cb1-09',
  book: 1,
  number: 9,
  title: 'The Peculiar Charwoman',
  intro: [
    'Last week a young charwoman was found dead in the Tobacconist’s storeroom. The owner, Daniel Ferguson, who found her, named her as Bessie Kidder, newly hired. His wife, Louise, remarked coldly that he had probably worked the poor girl to death.',
    'There are no marks on the body and the coroner found no poison. Everything points to natural causes, or simple exhaustion.',
    'Inspector Lestrade has questioned the clerk Lowell Quilley, who says he never met the girl; the delivery man Ralph Pennman, who will not speak without a solicitor; and Ferguson himself, who complains the inquiry is upsetting his weekly journeys to his shop in Liverpool.',
    'Lestrade would close the case, but for one thing: the charwoman came to work with painted fingernails. Holmes must find the killer, the motive and the cause of death.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who killed the charwoman?',
      options: [opt('ferguson', 'Daniel Ferguson'), opt('louise', 'Louise Ferguson'), opt('quilley', 'Lowell Quilley'), opt('pennman', 'Ralph Pennman')],
      answer: 'ferguson',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('bigamy', 'To hide a second marriage'), opt('jealousy', 'A jealous wife'), opt('theft', 'She was caught stealing'), opt('wages', 'A quarrel over wages')],
      answer: 'bigamy',
    },
    {
      id: 'cause',
      prompt: 'What was the cause of death?',
      options: [opt('smoke', 'Smoke inhalation'), opt('poison', 'Poison'), opt('strangling', 'Strangling'), opt('heart', 'A failing heart')],
      answer: 'smoke',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'Coroner’s note: no poison of any kind in the stomach or blood, and not a bruise on the throat.', out('cause', ['poison', 'strangling'])),
    ],
    apothecary: [
      clue('a1', 'fact', 'Her heart was sound, a healthy girl of twenty. But the cherry-pink colour in her cheeks is what bad air does, the fumes of a stove or a fire in a closed room.', out('cause', ['heart'])),
    ],
    bank: [
      clue('b1', 'testimony', 'Lowell Quilley clerks at this counter. On the day she died he was at his desk from nine until six.', out('killer', ['quilley'])),
    ],
    dock: [
      clue('d1', 'testimony', 'Pennman won’t talk to the police because he runs a bit of untaxed tobacco on the side. That whole day he was on my barge, downriver.', out('killer', ['pennman'])),
    ],
    hotel: [
      clue('h1', 'testimony', 'Mrs Louise Ferguson stayed with her sister in Brighton all that week. She came back only after the body was found, and knew nothing of any girl.', out('killer', ['louise']), out('motive', ['jealousy'])),
    ],
    pawnbroker: [
      clue('w1', 'fact', 'Nothing from Ferguson’s shop has been pawned anywhere in the district. His stock is complete.', out('motive', ['theft'])),
    ],
    park: [
      clue('k1', 'evidence', 'Ferguson’s wage book shows no Bessie Kidder. She was never paid a penny, and never asked to be.', out('motive', ['wages'])),
    ],
    tobacconist: [
      clue('t1', 'evidence', 'Behind the shop stands a shed where certain blends are smoked over hickory. Yesterday it still smelled of smoke, out of season.'),
    ],
    locksmith: [
      clue('l1', 'testimony', 'Last month Ferguson had me fit a bolt on the outside of his smoking shed. A strange place for a bolt, I thought.'),
    ],
    carriagedepot: [
      clue('c1', 'testimony', 'A young woman off the Liverpool train asked me for Ferguson’s tobacco shop. She said she wanted to surprise her husband.'),
    ],
    newspaper: [
      clue('n1', 'fact', 'No charwoman in London paints her nails, and this girl’s hands were soft. She had never scrubbed a floor in her life.'),
    ],
    museum: [
      clue('m1', 'herring', 'Pennman once delivered a crate here with the wrong address on it. A rude man, but an honest one.'),
    ],
    playhouse: [
      clue('p1', 'herring', 'A chorus girl here has gone missing. But she ran off with a sailor, and wrote to say so.'),
    ],
    pub: [
      clue('u1', 'herring', 'Ferguson drinks here on Fridays and talks of nothing but Liverpool. He loves that city.'),
    ],
  },
  explanation: [
    'Daniel Ferguson split his week between his London and Liverpool shops, and kept a wife in each city. Louise in London; Bessie, newly married, in Liverpool.',
    'When Bessie arrived unannounced to surprise her husband, Ferguson led her into the smoking shed behind the shop, bolted the door from outside and lit the hickory fire. Then he dressed her in a charwoman’s clothes and “found” his new employee dead of overwork.',
  ],
};
