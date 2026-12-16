import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const silverPatch: Case = {
  id: 'cb1-02',
  book: 1,
  number: 2,
  title: 'Silver Patch',
  intro: [
    'The famous racehorse Silver Patch, named for a streak of silver in his mane, has been found dead in his stall at the Cosgrove Stables, together with his trainer, Oscar Switt.',
    'The horse was poisoned. Switt was struck on the head and then stabbed many times with something sharp. Near the bodies lay the broken bottom of an ale bottle and a pawn ticket.',
    'Inspector Gregson has questioned the owner, Sir Reginald Cosgrove, and his tiny wife Hilda; the cook Maggie Doan and her husband Henry, a house painter; the rival breeder Sir Archibald Baxter. He is also looking for Bobby Jansen, a stable boy who left unhappily a month ago.',
    'Gregson wants to know who killed the horse and the trainer, the weapon used on Switt, and the motive.',
  ],
  questions: [
    {
      id: 'killer',
      prompt: 'Who killed Silver Patch and Oscar Switt?',
      options: [
        opt('reginald', 'Sir Reginald Cosgrove'),
        opt('hilda', 'Hilda Cosgrove'),
        opt('maggie', 'Maggie Doan'),
        opt('henry', 'Henry Doan'),
        opt('baxter', 'Sir Archibald Baxter'),
        opt('jansen', 'Bobby Jansen'),
      ],
      answer: 'reginald',
    },
    {
      id: 'weapon',
      prompt: 'What weapon killed the trainer?',
      options: [
        opt('bottle', 'A broken bottle'),
        opt('pitchfork', 'A pitchfork'),
        opt('hoofpick', 'A hoof pick'),
        opt('knife', 'A knife'),
        opt('horseshoe', 'A horseshoe'),
      ],
      answer: 'bottle',
    },
    {
      id: 'motive',
      prompt: 'What was the motive?',
      options: [
        opt('insurance', 'Insurance money'),
        opt('rivalry', 'Racing rivalry'),
        opt('revenge', 'Revenge'),
        opt('jealousy', 'Jealousy'),
        opt('robbery', 'Robbery'),
      ],
      answer: 'insurance',
    },
  ],
  clues: {
    apothecary: [
      clue('a1', 'evidence', 'The coroner’s assistant found splinters of brown glass in every one of Switt’s wounds.', out('weapon', ['hoofpick', 'horseshoe', 'knife'])),
    ],
    scotlandyard: [
      clue('y1', 'evidence', 'The wounds are ragged and scattered, never the even row of holes a fork would leave. Nothing at all is missing from the stables or the tack room.', out('weapon', ['pitchfork']), out('motive', ['robbery'])),
    ],
    newspaper: [
      clue('n1', 'fact', 'Sir Archibald Baxter was photographed at the York races that day. He tells our reporter he never feared Silver Patch: the horse had been lame for months.', out('killer', ['baxter']), out('motive', ['rivalry'])),
    ],
    dock: [
      clue('d1', 'fact', 'Bobby Jansen signed on a steamer for Rotterdam two weeks ago. Before sailing he wrote Switt a letter thanking him for a good reference.', out('killer', ['jansen']), out('motive', ['revenge'])),
    ],
    pub: [
      clue('u1', 'testimony', 'Henry Doan painted our back room all night. I locked him in at ten and let him out at six. And Switt? A widower who never looked twice at any woman.', out('killer', ['henry']), out('motive', ['jealousy'])),
    ],
    park: [
      clue('k1', 'fact', 'Hilda Cosgrove and Maggie Doan walk here every morning. Neither of them stands much above five feet.'),
    ],
    carriagedepot: [
      clue('c1', 'evidence', 'The groom who found the bodies says the blow to Switt’s head came down from above, and Switt was a tall man. The killer was taller still.', out('killer', ['hilda', 'maggie'], ['k1'])),
    ],
    locksmith: [
      clue('l1', 'fact', 'The stable locks were opened with a key, not forced. Only the family and the household carry keys.'),
    ],
    bank: [
      clue('b1', 'fact', 'Sir Reginald Cosgrove is close to ruin. The bank refused him further credit only last week.'),
    ],
    tobacconist: [
      clue('t1', 'testimony', 'Sir Reginald told me over his cigars that Silver Patch was insured with Thames Life for more than the whole estate is worth.'),
    ],
    pawnbroker: [
      clue('w1', 'evidence', 'The ticket found in the stall is mine. It was issued to Sir Reginald Cosgrove for a gold watch.'),
    ],
    museum: [
      clue('m1', 'evidence', 'A pot of silver paint was found behind the stalls. Another of Cosgrove’s horses, Night Dancer, has fresh black paint in its mane.'),
    ],
    hotel: [
      clue('h1', 'herring', 'Henry Doan bought a great deal of paint this month. The hotel manager says he never finished the job he was paid for.'),
    ],
    playhouse: [
      clue('p1', 'herring', 'Maggie Doan was seen weeping in the gallery last week. It was a very sad play.'),
    ],
  },
  explanation: [
    'Sir Reginald, ruined, planned to collect the insurance on Silver Patch. He painted over the silver in his champion’s mane, painted a silver patch onto Night Dancer, switched their stalls and poisoned Night Dancer, who now looked like Silver Patch.',
    'He needed his trainer’s help and met Switt at the stables. When Switt refused to kill a healthy horse, Sir Reginald struck him with an ale bottle and stabbed him again and again with its broken neck.',
  ],
};
