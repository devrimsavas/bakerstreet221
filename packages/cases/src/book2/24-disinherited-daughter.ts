import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const disinheritedDaughter: Case = {
  id: 'cb2-24',
  book: 2,
  number: 24,
  title: 'The Disinherited Daughter',
  intro: [
    'When Maxine Leach heard of her mother’s death she hurried back to England from Australia, where she and her husband Peter had moved two years ago. She had missed her mother terribly and often felt guilty, as the only child of a widow, for leaving. “Why didn’t she write that she was ill?” she asks. Family and friends cannot say, and are oddly cool towards her.',
    'Then a worse shock: she has been cut out of the will. The estate goes one sixth to the family barrister Stanley Steed, one sixth to the butler Manfred Katt, one third to the Community Church care of the Rev. Milton Collie, one sixth to the nephew Sidney Diamond, and one sixth to her mother’s gentleman friend, Wilson Terrier.',
    '“It isn’t the money, Mr Holmes. It’s my memory of her. If she was hurt that I moved away, she would have told me.”',
    'Holmes must find why Maxine was disinherited, who was responsible, and the motive for the crime behind it.',
  ],
  questions: [
    { id: 'why', prompt: 'Why was Maxine disinherited?', options: [opt('letters', 'Her mother never got her letters, and thought she had been forgotten'), opt('forged', 'The will was forged'), opt('angry', 'Her mother was angry she moved away'), opt('mad', 'Her mother had lost her mind')], answer: 'letters' },
    { id: 'who', prompt: 'Who was responsible?', options: [opt('katt', 'Manfred Katt'), opt('steed', 'Stanley Steed'), opt('diamond', 'Sidney Diamond'), opt('collie', 'Rev. Milton Collie')], answer: 'katt' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('share', 'A share of the estate'), opt('revenge', 'Revenge on Maxine'), opt('church', 'Money for the church'), opt('love', 'Love for the widow')], answer: 'share' },
  ],
  clues: {
    locksmith: [clue('l1', 'evidence', 'The will is in the old lady’s own hand, signed before two witnesses. Nothing about it is forged.', out('why', ['forged']), out('who', ['steed']))],
    apothecary: [clue('a1', 'fact', 'Her doctor: Mrs Leach was clear-headed to the end. She simply grieved, saying her daughter had forgotten her.', out('why', ['mad']))],
    newspaper: [clue('n1', 'evidence', 'Maxine wrote home every week for two years. Her husband Peter posted the letters himself.', out('why', ['angry']))],
    carriagedepot: [clue('c1', 'testimony', 'Every morning the butler Katt met the postman at the gate himself, and he posted every one of the old lady’s letters.')],
    hotel: [clue('h1', 'testimony', 'Sidney Diamond has lived in Scotland for three years and never once visited his aunt.', out('who', ['diamond']))],
    museum: [clue('m1', 'fact', 'The Rev. Collie was told of the church’s bequest only after the funeral, and wept. He never asked her for a penny.', out('who', ['collie']), out('motive', ['church']))],
    pawnbroker: [clue('w1', 'evidence', 'Katt sold me a bundle of Australian stamps last year, still on their envelopes, all addressed to Mrs Leach.')],
    bank: [clue('b1', 'fact', 'Until Mrs Leach changed her will a year ago, the butler was to get nothing at all.')],
    park: [clue('k1', 'fact', 'Katt had nothing against Maxine. He hardly knew her; he came into service after she left.', out('motive', ['revenge']))],
    playhouse: [clue('p1', 'fact', 'Wilson Terrier was the old lady’s friend, not Katt. The butler showed her no tenderness at all.', out('motive', ['love']))],
    pub: [clue('u1', 'testimony', 'Katt told us: “When the old girl goes, I’ll never polish another spoon.”')],
    scotlandyard: [clue('y1', 'herring', 'Wilson Terrier was once fined for racing his carriage in the Park.')],
    dock: [clue('d1', 'herring', 'Maxine and Peter came home on the first ship from Sydney. They spent every penny on the fare.')],
    tobacconist: [clue('t1', 'herring', 'Stanley Steed is a rude man, but an honest barrister.')],
  },
  explanation: [
    'The butler Manfred Katt intercepted all the mail at Mrs Leach’s house. He destroyed Maxine’s weekly letters from Australia and never posted the mother’s letters to her daughter.',
    'Believing she had been forgotten, the grieving widow changed her will, leaving her daughter out and giving a share to her “loyal” butler, which was what Katt had wanted all along.',
  ],
};
