import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const hygienicHermit: Case = {
  id: 'cb2-18',
  book: 2,
  number: 18,
  title: 'The Hygienic Hermit',
  intro: [
    'The murder of the multi-millionaire recluse Sir Hugh Howard has shaken London society. The eccentric old man left no will, and hundreds of people have appeared claiming to be his relatives, from Lord Penworth Howard to a hotel maid, Penelope Howard.',
    'Scotland Yard cannot see how arsenic got into Sir Hugh’s blood. He was mad about cleanliness, and his personal physician, Dr Clarence Clawson, was always on hand to keep his rooms free of germs.',
    'His food taster, Bud Lipincot, says he has eaten everything Sir Hugh ate for forty years. His bodyguard, Crunch Flagbone, says that in those same forty years he let no one but Dr Clawson touch him.',
    'Inspector Gregson swallows his pride and asks Holmes for the killer, the method and the motive.',
  ],
  questions: [
    { id: 'killer', prompt: 'Who killed Sir Hugh Howard?', options: [opt('clawson', 'Dr Clarence Clawson'), opt('lipincot', 'Bud Lipincot'), opt('flagbone', 'Crunch Flagbone'), opt('penworth', 'Lord Penworth Howard')], answer: 'clawson' },
    { id: 'method', prompt: 'How was the arsenic given?', options: [opt('soap', 'In the soap he was scrubbed with'), opt('food', 'In his food'), opt('water', 'In his drinking water'), opt('wallpaper', 'From green wallpaper')], answer: 'soap' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('heir', 'To inherit as his secret next of kin'), opt('fees', 'Unpaid fees'), opt('revenge', 'Revenge'), opt('mercy', 'Mercy')], answer: 'heir' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'Bud Lipincot ate and drank everything Sir Hugh did, and there is no arsenic in Lipincot at all.', out('method', ['food', 'water']), out('killer', ['lipincot']))],
    hotel: [clue('h1', 'fact', 'Sir Hugh had every wall painted white and scrubbed weekly. There is not a scrap of green wallpaper in the house.', out('method', ['wallpaper']))],
    apothecary: [clue('a1', 'evidence', 'Dr Clawson orders a special carbolic soap from me, and adds something of his own to it. The arsenic was in Sir Hugh’s skin first; it soaked in through the scrubbing.')],
    pub: [clue('u1', 'testimony', 'Crunch Flagbone never touched the old man himself. He just stood at the door for forty years and stopped others.', out('killer', ['flagbone']))],
    newspaper: [clue('n1', 'fact', 'Lord Penworth Howard has never been within a mile of Sir Hugh’s house. The bodyguard would have thrown him out.', out('killer', ['penworth']))],
    bank: [clue('b1', 'fact', 'Sir Hugh paid Dr Clawson a fortune every quarter, always on time.', out('motive', ['fees']))],
    museum: [clue('m1', 'evidence', 'The parish records: forty-five years ago Sir Hugh’s sister had a son out of wedlock, who was given the name Clarence Clawson.')],
    park: [clue('k1', 'fact', 'Sir Hugh was in perfect health and never asked anyone to end his life. And he had wronged no one.', out('motive', ['mercy', 'revenge']))],
    locksmith: [clue('l1', 'fact', 'With no will, everything goes to the nearest blood relative. A sister’s son comes before any cousin.')],
    pawnbroker: [clue('w1', 'testimony', 'Dr Clawson asked me last month what the old man’s silver would fetch. “Soon it may be mine to sell,” he said.')],
    carriagedepot: [clue('c1', 'herring', 'Penelope Howard took a cab to the solicitor’s office the morning after the death.')],
    dock: [clue('d1', 'herring', 'Three ships brought “relatives” of Sir Hugh from America this week.')],
    playhouse: [clue('p1', 'herring', 'Lord Penworth Howard has booked the royal box for the whole season on credit.')],
    tobacconist: [clue('t1', 'herring', 'Crunch Flagbone chews tobacco. Sir Hugh never allowed him to spit indoors.')],
  },
  explanation: [
    'Dr Clarence Clawson was secretly the illegitimate son of Sir Hugh’s sister, and so his nearest blood relative. With no will, he would inherit everything.',
    'The one thing that touched Sir Hugh every day without being tasted was the doctor’s own germ-killing soap. Clawson laced it with arsenic and scrubbed the old man with it until the poison soaked through his skin.',
  ],
};
