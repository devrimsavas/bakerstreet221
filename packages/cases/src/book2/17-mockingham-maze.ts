import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const mockinghamMaze: Case = {
  id: 'cb2-17',
  book: 2,
  number: 17,
  title: 'The Mockingham Maze',
  intro: [
    'Lord Mockingham, unhappy with the result of the recent election, has taken matters into his own hands. He has somehow stolen a new secret weapon from the Buckingham armoury and hidden it at his castle at Leeds. The Secret Service chief, Tully Steerforth, asks Holmes to investigate.',
    'Holmes questions the weapon’s inventor Brady Bagwell, the armoury commander General Tallman, the M-5 director Lance Bigelow and the head of security Ripley Howell, sure that one of them helped Lord Mockingham.',
    'Climbing the wall by the drawbridge, Holmes and Watson are caught. Lord Mockingham has them blindfolded and left at the centre of his maze, from which no one has ever escaped. “One clue,” he grins. “A conservative can find his way out, but a liberal never will.”',
    'When they wake, Holmes must find how to escape the maze, Mockingham’s accomplice, the hiding place of the weapon, and what kind of weapon it is.',
  ],
  questions: [
    { id: 'escape', prompt: 'How do you escape the maze?', options: [opt('right', 'Keep turning right'), opt('left', 'Keep turning left'), opt('straight', 'Always go straight'), opt('climb', 'Climb the hedges')], answer: 'right' },
    { id: 'accomplice', prompt: 'Who was the accomplice?', options: [opt('tallman', 'General Tallman'), opt('bagwell', 'Brady Bagwell'), opt('bigelow', 'Lance Bigelow'), opt('howell', 'Ripley Howell')], answer: 'tallman' },
    { id: 'hidden', prompt: 'Where is the weapon hidden?', options: [opt('moat', 'Under the drawbridge, in the moat'), opt('tower', 'In the castle tower'), opt('chapel', 'In the chapel'), opt('cellar', 'In the wine cellar')], answer: 'moat' },
    { id: 'type', prompt: 'What kind of weapon is it?', options: [opt('submarine', 'A small submarine'), opt('cannon', 'A giant cannon'), opt('gas', 'A poison gas'), opt('balloon', 'An armoured balloon')], answer: 'submarine' },
  ],
  clues: {
    newspaper: [clue('n1', 'fact', 'Politicians are called “right” and “left”. Lord Mockingham is famously of the right.', out('escape', ['straight']))],
    park: [clue('k1', 'fact', 'The gardener who planted it: you cannot climb those hedges, they hide iron railings. His Lordship built the maze so that one way of turning leads out, and the other only circles the centre for ever.', out('escape', ['climb']))],
    pub: [clue('u1', 'testimony', 'A man who once escaped the Mockingham maze said he kept his right hand on the hedge all the way. He’s a Tory, mind.', out('escape', ['left'], ['n1']))],
    museum: [clue('m1', 'testimony', 'Brady Bagwell has been locked in our workshop for a month building the next model. He never left London.', out('accomplice', ['bagwell']))],
    hotel: [clue('h1', 'testimony', 'Lance Bigelow was at a conference in Paris the week of the theft. The hotel there wired us his bill.', out('accomplice', ['bigelow']))],
    apothecary: [clue('a1', 'testimony', 'Ripley Howell has been in hospital with pneumonia since before the theft. He could not lift a teacup.', out('accomplice', ['howell']))],
    bank: [clue('b1', 'evidence', 'General Tallman has paid off all his debts this month, with a cheque signed by Lord Mockingham.')],
    dock: [clue('d1', 'fact', 'The armoury lost a long iron hull with a periscope and a screw propeller. It moves under water.', out('type', ['cannon', 'gas', 'balloon']))],
    locksmith: [clue('l1', 'fact', 'Mockingham’s tower, chapel and cellar have all been searched by the Secret Service. Only the moat was not dragged.', out('hidden', ['tower', 'chapel', 'cellar']))],
    scotlandyard: [clue('y1', 'testimony', 'The night of the theft, the armoury guards were sent home early on General Tallman’s order.')],
    carriagedepot: [clue('c1', 'testimony', 'A great covered wagon went from the armoury to Leeds last month, drawn by eight horses, with a General riding beside it.')],
    playhouse: [clue('p1', 'herring', 'Lord Mockingham once played the villain in an amateur play here. He enjoyed it far too much.')],
    pawnbroker: [clue('w1', 'herring', 'Brady Bagwell pawned his drawing instruments last year. Inventors are always poor.')],
    tobacconist: [clue('t1', 'herring', 'Tully Steerforth smokes a pipe shaped like a battleship.')],
  },
  explanation: [
    'Lord Mockingham’s hint was a political joke. His maze was built so that a man who keeps turning right walks out, while a man who keeps turning left circles the centre for ever: the conservative escapes and the liberal never does.',
    'His accomplice was General Tallman, the armoury commander, who sent the guards home and rode beside the wagon. The secret weapon was a small submarine, and it lies hidden under the water of the moat, beneath the drawbridge.',
  ],
};
