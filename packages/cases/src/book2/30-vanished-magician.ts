import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const vanishedMagician: Case = {
  id: 'cb2-30',
  book: 2,
  number: 30,
  title: 'The Vanished Magician',
  intro: [
    'Mandrake the Great, a famous Prussian magician, has come to London for a week of performances. On his opening night he performed his famous vanishing act, disappearing from a four-sided wooden cabinet. He vanished perfectly, but never reappeared. Right after that, every light in the Playhouse went out for five minutes.',
    'Mrs Mandrake believes one of three people is responsible. Walter Hyrum, the Playhouse manager, has disliked them since they arrived. Stephen Ringley, a jealous rival, claims Mandrake stole the act from him. And a mysterious woman, Celine Nightingale, has followed them all over Europe.',
    'Besides magic, Mandrake is an expert at picking locks and at disguise. Because of professional secrecy, Mrs Mandrake cannot say how the trick works.',
    'Holmes must first find out how Mandrake disappeared, then who planned it, why, and where Mandrake is now.',
  ],
  questions: [
    { id: 'how', prompt: 'How did Mandrake disappear?', options: [opt('trapdoor', 'Through a trapdoor into the cellar'), opt('mirror', 'Behind a mirror in the cabinet'), opt('wings', 'Out the back into the wings'), opt('kidnapped', 'He was seized in the dark')], answer: 'trapdoor' },
    { id: 'who', prompt: 'Who planned the disappearance?', options: [opt('mandrake', 'Mandrake himself'), opt('hyrum', 'Walter Hyrum'), opt('ringley', 'Stephen Ringley'), opt('nightingale', 'Celine Nightingale')], answer: 'mandrake' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('elope', 'To run away with Celine Nightingale'), opt('revenge', 'Revenge for a stolen act'), opt('ransom', 'Ransom'), opt('debts', 'To escape debts')], answer: 'elope' },
    { id: 'where', prompt: 'Where is Mandrake?', options: [opt('ship', 'In disguise, on a ship at the Dock'), opt('cellar', 'Locked in the Playhouse cellar'), opt('hotel', 'Hiding in his hotel'), opt('prussia', 'Back in Prussia')], answer: 'ship' },
  ],
  clues: {
    playhouse: [clue('p1', 'evidence', 'Under the stage, right below the cabinet, there is a trapdoor into the cellar. Its bolt was opened from above, by a man who knew how. The cellar is empty.', out('how', ['mirror', 'wings']), out('where', ['cellar']))],
    scotlandyard: [clue('y1', 'fact', 'No ransom note has come, and nobody was seen struggling. The man who vanished went willingly.', out('how', ['kidnapped']), out('motive', ['ransom']))],
    locksmith: [clue('l1', 'testimony', 'The switch for the Playhouse lights was turned off by hand, not broken. Walter Hyrum was standing in the foyer with a hundred people at the time.', out('who', ['hyrum']))],
    museum: [clue('m1', 'fact', 'Ringley’s claim is old news. The act was published in Berlin by Mandrake ten years before Ringley ever performed.', out('motive', ['revenge']))],
    pub: [clue('u1', 'testimony', 'Stephen Ringley was in the front row hissing. When the lights came back he was still there, being thrown out.', out('who', ['ringley']))],
    bank: [clue('b1', 'fact', 'Mandrake’s accounts are healthy. He owes nobody in London or Berlin.', out('motive', ['debts']))],
    hotel: [clue('h1', 'testimony', 'Mandrake’s suite has been searched. His make-up box and his best false beard are gone.', out('where', ['hotel']))],
    carriagedepot: [clue('c1', 'testimony', 'Mrs Mandrake asked the Prussian consul. Nobody of his name or face has crossed the border back into Prussia.', out('where', ['prussia']))],
    dock: [clue('d1', 'testimony', 'A grey-bearded gentleman and a young lady boarded the American steamer an hour after the show. She called him “mein Schatz”.')],
    apothecary: [clue('a1', 'testimony', 'Celine Nightingale bought spirit gum here, the glue for false beards. Lots of it.')],
    newspaper: [clue('n1', 'fact', 'Celine Nightingale has been at every one of Mandrake’s shows in Europe, always leaving by the stage door. But only Mandrake himself knows how the trick works; no one else could have planned an escape through it.', out('who', ['nightingale']))],
    pawnbroker: [clue('w1', 'evidence', 'Mandrake pawned his wife’s diamond ring yesterday and asked for cash, quickly.')],
    park: [clue('k1', 'herring', 'Walter Hyrum told everyone he hates foreign acts. He said the same of the French ballet.')],
    tobacconist: [clue('t1', 'herring', 'Stephen Ringley’s cigars have exploded twice on stage. He blames Mandrake.')],
  },
  explanation: [
    'Mandrake planned his own disappearance. He dropped through the trapdoor under the cabinet into the cellar, as the act always worked, and Celine Nightingale switched off the lights to cover his escape.',
    'Mandrake was running away with her. In a false beard he picked the cellar door, left the Playhouse in the dark, and boarded the American steamer at the Dock with Celine.',
  ],
};
