import type { Acc, Account, App, Aud, Board, Detail, Dev, Key, Make, Perm, Say, Spot } from './types';

export const ACCS: Acc[] = ['mail', 'chat', 'school', 'cloud', 'game', 'forum'];
export const DEVS: Dev[] = ['phone', 'laptop', 'tablet'];
export const SPOTS: Spot[] = ['phone', 'laptop', 'drive', 'cloud'];
export const APPS: App[] = ['torch', 'map', 'puzzle'];
export const PERMS: Perm[] = ['place', 'contacts', 'mic', 'photos'];
export const DETAILS: Detail[] = ['school', 'street', 'place', 'dates'];
export const AUDS: Aud[] = ['all', 'friends', 'family'];
export const SAYS: Say[] = ['open', 'check', 'report'];
export const MAKES: Make[] = ['digits', 'personal', 'phrase', 'random'];
/** What an app needs for its work, and nothing more */
export const NEEDS: Record<App, Perm[]> = { torch: [], map: ['place'], puzzle: [] };
/** Names of keys. Each has its own colour and its own shape in the picture. */
export const KEYS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'];
/** As many different passwords as a person can keep in mind, in this game */
export const HEAD = 3;

export const open = (b: Board): Acc[] => ACCS.filter((a) => b.accs[a]);
export const makeOf = (b: Board, key: string): Make => b.keys.find((k) => k.id === key)?.make ?? 'digits';
export const easy = (b: Board, key: string) => { const m = makeOf(b, key); return m === 'digits' || m === 'personal'; };
/** Other doors that the key of this one opens as well */
export const twins = (b: Board, acc: Acc): Acc[] => open(b).filter((a) => a !== acc && b.accs[a]!.key === b.accs[acc]?.key);
/** Passwords to keep in mind. With a password manager it is only the one that opens the manager. */
export const headOf = (b: Board) => (b.manager ? 1 : new Set(open(b).map((a) => b.accs[a]!.key)).size);
/** A key that no door uses, best one that nobody has seen. */
export function freshKey(b: Board): string { const used = open(b).map((a) => b.accs[a]!.key), free = KEYS.filter((k) => !used.includes(k)); return free.find((k) => !b.known.includes(k)) ?? free[0]; }
/** Drops keys that no door uses any more. */
export const tidy = (b: Board, keys: Key[]): Key[] => keys.filter((k) => open(b).some((a) => b.accs[a]!.key === k.id));

const acc = (key: string, o: Partial<Account> = {}): Account => ({ key, two: false, codes: false, back: 'mine', guest: false, on: ['phone', 'laptop'], ...o });
/** Short way to write a board: accounts as [key, changes], and the make of every key. */
export function board(keys: Record<string, Make>, accs: Partial<Record<Acc, string | [string, Partial<Account>]>>, o: Partial<Board> = {}): Board {
  return {
    keys: Object.entries(keys).map(([id, make]) => ({ id, make })), accs: Object.fromEntries(ACCS.filter((a) => accs[a]).map((a) => { const x = accs[a]!; return [a, typeof x === 'string' ? acc(x) : acc(...x)]; })),
    closed: [], manager: false, devs: { phone: { lock: true, fresh: true, sick: false }, laptop: { lock: true, fresh: true, sick: false } }, photos: [], drive: null, wifi: null, apps: {}, post: null, mail: [], known: [], told: null, ...o,
  };
}
