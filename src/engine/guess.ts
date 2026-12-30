import type { Make } from './types';

/**
 * How long a password resists somebody who tries one after another. The assumption is stated in the game: a list of
 * scrambled passwords was stolen, and 100,000 tries a second are possible. A badly kept list allows far more.
 */
export const RATE = 100_000;
/** Words in the usual list for drawing words with dice. The game itself shows only a few of its own. */
export const LIST = 7776;
export type Recipe = 'digits' | 'name' | 'letters' | 'words';
export const RECIPES: Recipe[] = ['digits', 'name', 'letters', 'words'];
/** Smallest and largest length that can be chosen, and the one at the beginning */
export const LENGTHS: Record<Recipe, [min: number, max: number, first: number]> = { digits: [4, 12, 6], name: [1, 1, 1], letters: [4, 14, 8], words: [1, 6, 2] };
/** Number of possible passwords, as a power of two. A name with a year: 4,000 common names and 70 years. */
export const bits = (r: Recipe, n: number) => (r === 'digits' ? n * Math.log2(10) : r === 'letters' ? n * Math.log2(62) : r === 'words' ? n * Math.log2(LIST) : Math.log2(4000 * 70));
/** On average the right one turns up half-way. */
export const seconds = (b: number) => 2 ** b / 2 / RATE;
export const YEAR = 365.25 * 24 * 3600;
/** What the keys in the game stand for, so that a door and the lesson on guessing never disagree */
export const RECIPE_OF: Record<Make, [Recipe, number]> = { digits: ['digits', 6], personal: ['name', 1], phrase: ['words', 4], random: ['letters', 14] };
export const holds = (m: Make) => seconds(bits(...RECIPE_OF[m]));

/**
 * How good a password is, from 0 (opens at once) to 3 (good for years), as shown by the bars in the game.
 *
 * TODO(human): where should the borders lie? This default says that anything below a day is no protection, and that only a
 * password which outlasts a human life gets the full mark. Think about who the players are: a strict border teaches
 * longer passwords, a mild one keeps beginners from giving up. Return a whole number from 0 to 3.
 */
export function grade(secs: number): 0 | 1 | 2 | 3 {
  if (secs < 24 * 3600) return 0;
  if (secs < YEAR) return 1;
  return secs < 100 * YEAR ? 2 : 3;
}

/** The largest unit in which the time is still a number above one */
export function span(secs: number): { unit: 'now' | 'sec' | 'min' | 'hour' | 'day' | 'year' | 'ages'; n: number } {
  if (secs < 1) return { unit: 'now', n: 0 }; const l = [['sec', 1], ['min', 60], ['hour', 3600], ['day', 86400], ['year', YEAR]] as const, [unit, size] = [...l].reverse().find(([, s]) => secs >= s)!, n = secs / size;
  return unit === 'year' && n >= 1e6 ? { unit: 'ages', n: 0 } : { unit, n: n >= 100 ? Number(n.toPrecision(2)) : Math.round(n) };
}
/** Four different words for a key, always the same ones for the same key. */
export function wordsFor(list: string[], key: string, n = 4): string[] { let x = [...key].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 2147483647, 7919); const out: string[] = []; while (out.length < n) { x = (x * 16807) % 2147483647; const w = list[x % list.length]; if (!out.includes(w)) out.push(w); } return out; }
