import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const dashingPsychiatrist: Case = {
  id: 'cb2-11',
  book: 2,
  number: 11,
  title: 'The Dashing Psychiatrist',
  intro: [
    'The charming Dr Gregor Jensen has been found outside his fashionable Ruxford consulting rooms, dead from a three-storey fall. He treated London’s smart set with the new science of psychiatry. The coroner has ruled it an accident.',
    'His patient, Margaret Ann Tibbs, wife of the dockmaster Harry Tibbs, says he lost his balance passing an open window during her session and fell out sideways. The seven-storey brick building has no ledges, and people on the pavement saw no one near the window.',
    'His secretary, Judith Lurvey, names former patients with a grudge: the card player Doyle Munson, the barrister Meredith Shannon, Millicent McGarrity, wife of the famous actor, and the publisher Ross Chocolate, who is tipped for an ambassador’s post.',
    'Dr Watson, an old friend of Jensen’s, persuades Holmes to look. After examining the body and the clothes, Holmes is sure it was murder. He must find the murderer, the motive and the weapon.',
  ],
  questions: [
    { id: 'killer', prompt: 'Who murdered Dr Jensen?', options: [opt('tibbs', 'Harry Tibbs'), opt('munson', 'Doyle Munson'), opt('shannon', 'Meredith Shannon'), opt('chocolate', 'Ross Chocolate')], answer: 'tibbs' },
    { id: 'motive', prompt: 'What was the motive?', options: [opt('affair', 'An affair with his wife'), opt('secrets', 'Secrets told in sessions'), opt('fees', 'Unpaid fees'), opt('rivalry', 'Professional rivalry')], answer: 'affair' },
    { id: 'weapon', prompt: 'What was the weapon?', options: [opt('hook', 'A cargo hook on a rope'), opt('push', 'Bare hands'), opt('cane', 'An umbrella handle'), opt('poison', 'A drug that made him dizzy')], answer: 'hook' },
  ],
  clues: {
    scotlandyard: [clue('y1', 'evidence', 'The back of his coat collar is torn through by something sharp and curved, pulled hard from above and to the side. No drug in his blood.', out('weapon', ['push', 'poison']))],
    museum: [clue('m1', 'fact', 'An umbrella handle is blunt; it cannot pierce cloth. This tear was made by a steel point.', out('weapon', ['cane'], ['y1']))],
    pub: [clue('u1', 'testimony', 'Doyle Munson was dealing cards at the back table all afternoon. He lost, for once.', out('killer', ['munson']))],
    newspaper: [clue('n1', 'fact', 'Meredith Shannon was arguing a case at the Old Bailey that afternoon, before a full court.', out('killer', ['shannon']))],
    hotel: [clue('h1', 'testimony', 'Ross Chocolate lunched here with the Foreign Secretary until four, hoping for his appointment.', out('killer', ['chocolate']), out('motive', ['secrets'], ['n1', 'u1']))],
    bank: [clue('b1', 'fact', 'Every patient paid Dr Jensen in advance. Nobody owed him a penny.', out('motive', ['fees']))],
    apothecary: [clue('a1', 'fact', 'Dr Jensen had no rivals in London. He was the only man practising psychiatry here.', out('motive', ['rivalry']))],
    dock: [clue('d1', 'evidence', 'Harry Tibbs signed out a cargo hook and fifty feet of rope from the dock store that morning. They came back wet.')],
    locksmith: [clue('l1', 'testimony', 'The rooms above Dr Jensen’s were empty that week. The lock was opened with a skeleton key, the kind the dockmaster carries.')],
    park: [clue('k1', 'testimony', 'Mrs Tibbs and the doctor walked here arm in arm on Sundays. Her husband was told about it last week.')],
    carriagedepot: [clue('c1', 'testimony', 'Mrs Tibbs always booked the session by the open window. "Harry says I must sit by the window," she said.')],
    pawnbroker: [clue('w1', 'herring', 'Doyle Munson pawned his watch to pay the doctor’s fees last spring.')],
    playhouse: [clue('p1', 'herring', 'Millicent McGarrity left her husband’s play in tears last week. She blamed her doctor.')],
    tobacconist: [clue('t1', 'herring', 'Ross Chocolate printed a cruel article about psychiatry last month.')],
  },
  explanation: [
    'Dr Jensen had been carrying on with his patient Margaret Ann Tibbs, and her husband, the dockmaster Harry Tibbs, found out.',
    'During her session he waited in the empty rooms above with a cargo hook on a rope. As Jensen passed the open window, Tibbs swung the hook down, caught him by the collar and jerked him out sideways. From the street no one saw anyone near the window, because the killer was a floor above.',
  ],
};
