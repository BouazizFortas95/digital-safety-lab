/** Accounts. Each is a door in the locker cabinet. */
export type Acc = 'mail' | 'chat' | 'school' | 'cloud' | 'game' | 'forum';
export type Dev = 'phone' | 'laptop' | 'tablet';
/** What a password is made of: a few digits, a name and a year, words drawn by chance, or letters drawn by chance. */
export type Make = 'digits' | 'personal' | 'phrase' | 'random';
/** Where photos can lie */
export type Spot = 'phone' | 'laptop' | 'drive' | 'cloud';
export type App = 'torch' | 'map' | 'puzzle';
export type Perm = 'place' | 'contacts' | 'mic' | 'photos';
/** What a posted picture gives away */
export type Detail = 'school' | 'street' | 'place' | 'dates';
export type Aud = 'all' | 'friends' | 'family';
/** What the player does with a message: what it asks for, asking the sender in another way, or reporting it */
export type Say = 'open' | 'check' | 'report';

export interface Key { id: string; make: Make }
/** `back`: the address that gets a new password. `guest`: somebody else is still signed in. `on`: devices that are signed in. */
export interface Account { key: string; two: boolean; codes: boolean; back: 'mine' | 'strange'; guest: boolean; on: Dev[] }
export interface Device { lock: boolean; fresh: boolean; sick: boolean }
export interface Letter { id: string; say?: Say }
/** Everything the player can change. Parts that a task does not need are missing or empty. A board is never changed, only replaced. */
export interface Board {
  keys: Key[]; accs: Partial<Record<Acc, Account>>; closed: Acc[]; manager: boolean;
  devs: Partial<Record<Dev, Device>>;
  photos: Spot[]; /** The outer drive is plugged in, or lies in the drawer. */ drive: 'in' | 'out' | null;
  wifi: { own: boolean; guest: boolean } | null;
  apps: Partial<Record<App, Perm[]>>;
  post: { to: Aud; shows: Detail[] } | null;
  mail: Letter[];
  /** Keys that strangers have seen */ known: string[];
  /** Friends and an adult know about the trouble. Null if there is none. */ told: boolean | null;
}
export type Params = Record<string, string | number>;
export type Action =
  | { t: 'key'; acc: Acc; make: 'phrase' | 'random' } | { t: 'same'; acc: Acc; from: Acc }
  | { t: 'two' | 'codes'; acc: Acc; on: boolean } | { t: 'back' | 'out' | 'close'; acc: Acc } | { t: 'manager'; on: boolean }
  | { t: 'lock'; dev: Dev; on: boolean } | { t: 'fresh' | 'clean'; dev: Dev }
  | { t: 'copy' | 'wipe'; at: Spot } | { t: 'drive'; v: 'in' | 'out' }
  | { t: 'wifi' } | { t: 'guest'; on: boolean }
  | { t: 'perm'; app: App; perm: Perm; on: boolean } | { t: 'show'; what: Detail; on: boolean } | { t: 'aud'; to: Aud }
  | { t: 'sort'; id: string; say: Say } | { t: 'tell' };
export type Result = { ok: true; board: Board; code: string; p: Params } | { ok: false; code: string; p: Params };

/** Something that happens on one day of the week */
export type Happening =
  | { e: 'leak' | 'guess'; at: Acc } | { e: 'lost' | 'broken' | 'bad'; at: Dev } | { e: 'app'; at: App }
  | { e: 'visit' | 'passer' | 'reader' | 'contact' | 'letters' | 'busy' | 'back' | 'beg' | 'flood' };
export type Week = (Happening | null)[];
