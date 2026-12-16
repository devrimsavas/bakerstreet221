import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const alphabetSpy: Case = {
  id: 'cb1-22',
  book: 1,
  number: 22,
  title: 'The Alphabet Spy',
  intro: [
    'From the journal of Dr Watson: Five years after the American Civil War, the Secret Service agent Throwbush asked Holmes and me to dine at the Boar’s Head, where a known foreign agent was working as the cook. That night the cook was to pass an important message to a second agent. The Service did not know who that agent was, nor how the message would travel.',
    'We had just finished our main course when Holmes leapt across the room and stopped a diner from eating his alphabet soup. The cook had spelled the message in the noodles. Holmes was sure it was a date written out in words. Sixteen noodles had to be unscrambled.',
    '“Two words,” said Holmes, “the name of a month and the day of that month, spelled out. One of these letters appears in no day of any month, so it must belong to the month.”',
    'With that, Holmes set out to find the message, the event it refers to, and who sent it.',
  ],
  cipher: 'TTTEEENNN UUHAIGS',
  questions: [
    {
      id: 'message',
      prompt: 'What is the message?',
      options: [opt('aug19', 'August nineteenth'), opt('jun19', 'June nineteenth'), opt('aug13', 'August thirteenth'), opt('sep10', 'September tenth')],
      answer: 'aug19',
    },
    {
      id: 'event',
      prompt: 'What event does the date refer to?',
      options: [opt('invasion', 'An invasion of France'), opt('assassination', 'An assassination'), opt('armistice', 'An armistice'), opt('coronation', 'A coronation')],
      answer: 'invasion',
    },
    {
      id: 'sender',
      prompt: 'Who sent the message?',
      options: [opt('wilhelm', 'King Wilhelm of Prussia'), opt('napoleon', 'Emperor Napoleon III'), opt('tsar', 'The Tsar of Russia'), opt('franzjoseph', 'Emperor Franz Joseph')],
      answer: 'wilhelm',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'We counted the noodles twice: three T, three E, three N, two U, and one each of H, A, I, G and S. Sixteen in all, nothing else.'),
    ],
    museum: [
      clue('m1', 'fact', 'The cryptographer: there is no J among the noodles and no R. Any date that needs either letter is impossible.', out('message', ['jun19', 'aug13'], ['y1'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Our puzzle editor: September needs a P, an M, a B and an R. None of those is in the soup.', out('message', ['sep10'], ['y1'])),
    ],
    hotel: [
      clue('h1', 'fact', 'No crowned head in Europe is to be crowned this year. Our foreign guests talk of nothing but war.', out('event', ['coronation'])),
    ],
    bank: [
      clue('b1', 'fact', 'There is no war yet to end. The markets are waiting for one to begin.', out('event', ['armistice'])),
    ],
    dock: [
      clue('d1', 'evidence', 'The second agent’s luggage holds military railway timetables for the French border. That is a soldier’s business, not an assassin’s.', out('event', ['assassination'])),
    ],
    pub: [
      clue('u1', 'testimony', 'The cook is no Frenchman. He swears in German when he burns the sauce, with a thick Berlin accent.', out('sender', ['napoleon'])),
    ],
    carriagedepot: [
      clue('c1', 'evidence', 'The cook’s letters come under a seal with the black eagle of Prussia: not the Russian eagle, and not the Austrian double eagle.', out('sender', ['tsar', 'franzjoseph'])),
    ],
    playhouse: [
      clue('p1', 'fact', 'Holmes’s hint again: no day of the month, from “first” to “thirty-first”, has an A in it. The month must hold the A.'),
    ],
    park: [
      clue('k1', 'fact', 'Five years after the American war ended in 1865: the year is 1870, the summer Prussia and France came to blows.'),
    ],
    apothecary: [
      clue('a1', 'herring', 'The cook buys enough garlic to poison a regiment. It is only for the soup, he says.'),
    ],
    tobacconist: [
      clue('t1', 'herring', 'The second agent smokes Turkish cigarettes. A Turk, perhaps?'),
    ],
    pawnbroker: [
      clue('w1', 'herring', 'Agent Throwbush pawned his watch here last month. The Secret Service pays very little.'),
    ],
    locksmith: [
      clue('l1', 'herring', 'The cook had a strongbox made with a lock that opens to a word. The word, alas, he kept to himself.'),
    ],
  },
  explanation: [
    'The sixteen noodles spell AUGUST NINETEENTH. No day of the month contains an A, so the A belonged to the month. Of the months with an A, only AUGUST can be built from these noodles, and the rest spell NINETEENTH.',
    'The year was 1870, five years after the American Civil War. The message came from King Wilhelm of Prussia and gave his agent the date of Prussia’s attack on France, in the war that history calls the Franco-Prussian War.',
  ],
};
