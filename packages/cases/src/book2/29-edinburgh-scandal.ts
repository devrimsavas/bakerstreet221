import { clue, opt, out } from '../helpers';
import type { Case } from '../types';

export const edinburghScandal: Case = {
  id: 'cb2-29',
  book: 2,
  number: 29,
  title: 'The Edinburgh Scandal',
  intro: [
    'Elsbeth Stewart, a young Scottish socialite on holiday in London, is soon to marry the Duke of Edinburgh. Last month she foolishly had an affair with a London playboy, Lawrence Drake, and wrote him several love letters. She has broken it off, but the letters have fallen into the wrong hands.',
    'Today she received one of them with an unsigned note: “If you want the rest of the letters, be at the Pawnbroker with 5,000 pounds tomorrow afternoon.” If the affair comes out, the Duke will have to break the engagement.',
    'She stayed at the Hotel, where Drake always met her, usually taking her to the casino or the Playhouse. Drake always locks his house when he is out. The suspects are Drake’s valet, Richard Redwine; his former lover, Kristine Greenfield; and the Hotel detective, Harold Mangin.',
    'By tomorrow afternoon Holmes must find the blackmailer, where the letters are, and how they can be got back.',
  ],
  questions: [
    { id: 'blackmailer', prompt: 'Who is the blackmailer?', options: [opt('redwine', 'Richard Redwine'), opt('greenfield', 'Kristine Greenfield'), opt('mangin', 'Harold Mangin'), opt('drake', 'Lawrence Drake')], answer: 'redwine' },
    { id: 'where', prompt: 'Where are the letters?', options: [opt('drakehouse', 'Hidden in Drake’s own house'), opt('hotelsafe', 'In the Hotel safe'), opt('pawnbroker', 'At the Pawnbroker’s'), opt('greenfieldflat', 'In Miss Greenfield’s flat')], answer: 'drakehouse' },
    { id: 'retrieve', prompt: 'How can they be got back?', options: [opt('whileaway', 'Search Drake’s house while the valet is at the Pawnbroker’s'), opt('pay', 'Pay the 5,000 pounds'), opt('police', 'Call the police to the meeting'), opt('steal', 'Break into the Hotel safe')], answer: 'whileaway' },
  ],
  clues: {
    hotel: [clue('h1', 'testimony', 'Harold Mangin has been in Bath all week at his sister’s wedding. And Miss Stewart’s letters were never in our safe.', out('blackmailer', ['mangin']), out('where', ['hotelsafe']), out('retrieve', ['steal']))],
    playhouse: [clue('p1', 'testimony', 'Kristine Greenfield left for Paris with a new admirer a fortnight ago. She swore she never wanted to hear Drake’s name again.', out('blackmailer', ['greenfield']), out('where', ['greenfieldflat']))],
    newspaper: [clue('n1', 'fact', 'Lawrence Drake is in debt to no one and loves to boast of his conquests. Money from Miss Stewart would be the last thing he wanted.', out('blackmailer', ['drake']))],
    locksmith: [clue('l1', 'fact', 'Only two keys open Drake’s house: his own, and his valet’s.')],
    pawnbroker: [clue('w1', 'testimony', 'Someone has arranged to “meet a lady” in my back room tomorrow afternoon. He paid in advance and brought nothing to leave here.', out('where', ['pawnbroker']))],
    bank: [clue('b1', 'fact', 'Blackmailers who are paid once come back for more. Paying only buys another letter next month.', out('retrieve', ['pay']))],
    scotlandyard: [clue('y1', 'fact', 'If the police come to the meeting, the newspapers will have the story the same evening.', out('retrieve', ['police']))],
    pub: [clue('u1', 'testimony', 'Redwine the valet drinks here and complains that Drake pays him nothing. “I’ll be a rich man by Friday,” he said yesterday.')],
    carriagedepot: [clue('c1', 'testimony', 'Drake left for a shooting party in Scotland three days ago. Only his valet is at the house.')],
    museum: [clue('m1', 'evidence', 'The note was written in a careful servant’s hand, on paper with Drake’s crest torn off the top.')],
    apothecary: [clue('a1', 'fact', 'A valet who keeps his master’s house has a hundred hiding places, and needs to carry nothing outside.')],
    dock: [clue('d1', 'herring', 'A man looking like Drake was seen boarding a boat for France. It was a different man.')],
    park: [clue('k1', 'herring', 'Miss Stewart and Drake used to ride here every morning. Everyone saw them.')],
    tobacconist: [clue('t1', 'herring', 'Harold Mangin smokes a pipe that smells of burnt rope.')],
  },
  explanation: [
    'Lawrence Drake’s underpaid valet, Richard Redwine, found Miss Stewart’s love letters in his master’s house while Drake was away shooting in Scotland. Only he and Drake have keys, and he left the letters hidden in the house rather than carry them about.',
    'Tomorrow afternoon, while Redwine waits at the Pawnbroker’s for his money, Holmes can enter Drake’s house with the locksmith’s help and recover the letters.',
  ],
};
