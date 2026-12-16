import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const doctorsLastLament: Case = {
  id: 'cb1-28',
  book: 1,
  number: 28,
  title: 'The Doctor’s Last Lament',
  intro: [
    'From the journal of Dr Watson: As a physician I am always saddened when a colleague dies, the more so by his own hand. Such was the story of Dr Vincent Van Nogh, a veteran of the South African campaign. I read his suicide note aloud from the Times:',
    '“Dear Constable: I am frightfully weary of life in general. I fear I’ve been a bloody bore. It is a relief at long last to say adieu. Vincent.” The paper reported that he had poisoned himself with cyanide, which was found in his mouth.',
    'His pallbearers were named as Thomas Renova, Waldo Barrett, General Vernon Arnoux and Reginald Burnham. To my astonishment Holmes declared that Van Nogh had plainly been murdered, and that the best way to honour him was to bring his killer to justice.',
    '“Come, Watson, get your coat. We must find the killer, the weapon and the motive.”',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who killed Dr Van Nogh?',
      options: [opt('arnoux', 'General Vernon Arnoux'), opt('renova', 'Thomas Renova'), opt('barrett', 'Waldo Barrett'), opt('burnham', 'Reginald Burnham')],
      answer: 'arnoux',
    },
    {
      id: 'weapon',
      prompt: 'What was the weapon?',
      options: [opt('hypodermic', 'A hypodermic needle'), opt('cyanide', 'Cyanide'), opt('pillow', 'A pillow'), opt('gas', 'Gas')],
      answer: 'hypodermic',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [opt('treason', 'To punish treason'), opt('money', 'Money'), opt('jealousy', 'Jealousy'), opt('blackmail', 'Blackmail')],
      answer: 'treason',
    },
  ],
  clues: {
    scotlandyard: [
      clue('y1', 'evidence', 'The cyanide was in his mouth, but there was none in his stomach or his blood. It was poured in after he was dead.', out('weapon', ['cyanide'])),
    ],
    apothecary: [
      clue('a1', 'fact', 'No bruise at the nose or mouth, so he was not smothered. But there is a fresh needle mark in the crook of his arm, and nothing was found in the blood. A bubble of air, injected into a vein, will stop a heart.', out('weapon', ['pillow'])),
    ],
    locksmith: [
      clue('l1', 'fact', 'Van Nogh’s rooms have no gas fitting at all. He read by an oil lamp.', out('weapon', ['gas'])),
    ],
    hotel: [
      clue('h1', 'testimony', 'Thomas Renova stayed here that night on his way back from Manchester. The night porter brought him cocoa at midnight.', out('killer', ['renova'])),
    ],
    bank: [
      clue('b1', 'testimony', 'Waldo Barrett worked late on our ledgers until two in the morning. The watchman let him out.', out('killer', ['barrett'])),
    ],
    pub: [
      clue('u1', 'testimony', 'Reginald Burnham sang at this piano until closing, and then slept upstairs.', out('killer', ['burnham'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Dr Van Nogh died poor and left no will. Nobody gains a penny from his death.', out('motive', ['money'])),
    ],
    park: [
      clue('k1', 'testimony', 'A widower these twenty years. He walked here alone every morning and never looked at a woman.', out('motive', ['jealousy'])),
    ],
    tobacconist: [
      clue('t1', 'testimony', 'The doctor had nothing anyone could squeeze out of him. He paid his tobacco on tick, and he never asked a soul for money.', out('motive', ['blackmail'])),
    ],
    museum: [
      clue('m1', 'fact', 'The soldiers in South Africa wrote “Boer” in all sorts of ways. In the barracks a turncoat was called a “bloody Boer”.'),
    ],
    dock: [
      clue('d1', 'fact', 'Army records: Van Nogh was captured by the Boers and came back a year later with a story nobody quite believed. His commanding officer was General Arnoux.'),
    ],
    carriagedepot: [
      clue('c1', 'testimony', 'General Arnoux’s carriage stood outside Dr Van Nogh’s door that night until after one.'),
    ],
    playhouse: [
      clue('p1', 'herring', 'Dr Van Nogh came to every tragedy we staged, and always left before the end.'),
    ],
    pawnbroker: [
      clue('w1', 'herring', 'The doctor pawned his medals here last year. He never came back for them.'),
    ],
  },
  explanation: [
    'Dr Van Nogh served in the British Army in South Africa, but when he was captured he changed sides and fought for the Boers: his “bloody bore” was a bloody Boer. His commanding officer, General Arnoux, always suspected it and could never prove it.',
    'In the end Arnoux decided to carry out the sentence himself. He let Van Nogh write his farewell note, then killed him by injecting air into a vein. Afterwards, thinking a needle mark would make a poor suicide, he poured cyanide into the dead man’s mouth.',
  ],
};
