// Coded clues from the original manual. Each code group (A to D) has five code numbers;
// a column maps every letter and digit of the "alphabet line" to a plain character.
// A clue is shown in code: the player looks up each coded letter on the alphabet line
// and reads the plain letter beneath their own code number.
// (One pair of letters in group C, row B, is swapped in the surviving text of the
// manual; it is corrected here so every column uses each letter exactly once.)

import type { CodeGroup } from '@bakerstreet/engine';

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/** CODES[group][number - 1][i] is the plain character for coded character ALPHABET[i]. */
export const CODES: Record<CodeGroup, string[]> = {
  A: [
    'SPHJAUWBDCERMLXZKOVNQYITGF5936087124',
    'ROIMCVPNDGQUSXJWYHKFBAZELT4629870531',
    'ERAZUNJTSGMPIYWHVXBQDFLKCO4819235067',
    'SCXDOWHJLBETKVPFZGYIMQANRU2509863714',
    'NYDXLQTZRCSGOKJMAWIVBUEFHP6740931825',
  ],
  B: [
    'CIEOYGLBJDZTPVKFRSNMXQWUHA9584210637',
    'JGIKMQBXSCEPLUATOVYFZNDHRW5418729603',
    'YRJOUFHQSAPVZXMWNEGCKTBLDI1806594237',
    'TMZYUSIOFPWBVNHQELDCJRGKAX9217506438',
    'FNEURHOBPVWLXYSQAZTJMIDKCG7562319804',
  ],
  C: [
    'DRWOHSVMPJTXUCAKFGYQZBELNI3120547896',
    'GEILVMUJKWSAYBDXTCHFRPZQON3519278604',
    'XCOBUASRKIZPGWHETYQNLVFMDJ6217384095',
    'YNUOPCGVDQHWIJXKRBELZSAMFT5480796321',
    'QOGXMEWJKZSNYDUAPFVRIHBCTL6075483291',
  ],
  D: [
    'LZQDBGONEJSUCRHVMXFAKYWPIT9057483126',
    'VQTBDCIGFLRHKNASOEUJWPMZYX3482501697',
    'YGMHTNXEKLVCJUFQRSZWADBIPO9714862530',
    'IOMZCAXLPWVTEYKBJRFGQUDNSH9748536102',
    'PXVTRMBDENIYSWUFLHAKJOZQCG1047839625',
  ],
};

/** Puts plain text into the player's code. Characters outside the table pass through. */
export function encode(text: string, group: CodeGroup, number: number): string {
  const col = CODES[group][number - 1]!;
  let out = '';
  for (const ch of text.toUpperCase()) {
    const i = col.indexOf(ch);
    out += i >= 0 ? ALPHABET[i] : ch;
  }
  return out;
}

/** Reads coded text back with the player's code card. */
export function decode(text: string, group: CodeGroup, number: number): string {
  const col = CODES[group][number - 1]!;
  let out = '';
  for (const ch of text) {
    const i = ALPHABET.indexOf(ch);
    out += i >= 0 ? col[i] : ch;
  }
  return out;
}
