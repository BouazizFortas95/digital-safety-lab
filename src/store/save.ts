import type { Board, Happening, Week } from '../engine/types';
import { ACCS, APPS, AUDS, DETAILS, DEVS, KEYS, MAKES, PERMS, SPOTS } from '../engine/parts';
import { LETTERS } from '../engine/letters';
import { CARDS, LOOK, TIERS, type Card, type Tier } from '../engine/tiers';
import type { Lang } from '../i18n';

export interface Lab { board: Board; week: Week }
export interface Saved { lang?: Lang; sound: boolean; best: Record<string, number>; lab: Lab | null; /** Tier that is open in the ladder */ tier: Tier; /** Tasks of tier 0 that are done */ look: string[]; /** Cards of new things that were read */ met: Card[] }
export const isTier = (t: unknown): t is Tier => TIERS.includes(t as Tier);
const only = <T extends string>(x: unknown, known: readonly T[]): T[] => (Array.isArray(x) ? known.filter((k) => x.includes(k)) : []);
const all = (x: unknown, known: readonly string[]) => Array.isArray(x) && x.every((k) => known.includes(k)) && new Set(x).size === x.length, yes = (...l: unknown[]) => l.every((x) => typeof x === 'boolean');
const keysIn = (x: unknown, known: readonly string[]) => !!x && typeof x === 'object' && Object.keys(x).every((k) => known.includes(k));
/** A home is only taken back if every part of it is one that the game knows. */
const isBoard = (x: unknown): x is Board => {
  const b = x as Board | null; if (!b || typeof b !== 'object') return false;
  try {
    return all(b.keys.map((k) => k.id), KEYS) && b.keys.every((k) => MAKES.includes(k.make)) && keysIn(b.accs, ACCS) && !!b.accs.mail && Object.values(b.accs).every((a) => b.keys.some((k) => k.id === a.key) && yes(a.two, a.codes, a.guest) && (a.back === 'mine' || a.back === 'strange') && all(a.on, DEVS))
      && all(b.closed, ACCS) && yes(b.manager) && keysIn(b.devs, DEVS) && !!b.devs.phone && !!b.devs.laptop && Object.values(b.devs).every((d) => yes(d.lock, d.fresh, d.sick)) && all(b.photos, SPOTS) && [null, 'in', 'out'].includes(b.drive)
      && (b.wifi === null || yes(b.wifi.own, b.wifi.guest)) && keysIn(b.apps, APPS) && Object.values(b.apps).every((l) => all(l, PERMS)) && (b.post === null || (AUDS.includes(b.post.to) && all(b.post.shows, DETAILS)))
      && b.mail.every((l) => l.id in LETTERS) && all(b.known, KEYS) && (b.told === null || yes(b.told));
  } catch { return false; }
};
const PLAIN = ['visit', 'passer', 'reader', 'contact', 'busy', 'back', 'beg', 'flood', 'letters'];
const isHappening = (x: unknown) => { if (x === null) return true; const h = x as Happening & { at?: string }; return typeof h === 'object' && (PLAIN.includes(h.e) || ((h.e === 'leak' || h.e === 'guess') && ACCS.includes(h.at)) || (['lost', 'broken', 'bad'].includes(h.e) && (DEVS as string[]).includes(h.at!)) || (h.e === 'app' && APPS.includes(h.at))); };
const isLab = (x: unknown): x is Lab => { const l = x as Lab | null; return !!l && typeof l === 'object' && isBoard(l.board) && Array.isArray(l.week) && l.week.length === 7 && l.week.every(isHappening); };

/** Reads a saved game of any release. A save may be damaged: whatever is missing or makes no sense gets a safe default, and the rest is kept. */
export function upgradeSave(raw: unknown): Saved {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    ...(s.lang === 'ar' || s.lang === 'en' ? { lang: s.lang } : {}),
    sound: typeof s.sound === 'boolean' ? s.sound : true,
    best: Object.fromEntries(Object.entries(s.best && typeof s.best === 'object' ? s.best : {}).filter((x): x is [string, number] => Number.isFinite(x[1]))),
    lab: isLab(s.lab) ? s.lab : null, tier: isTier(s.tier) ? s.tier : 0, look: only(s.look, LOOK.map((l) => l.id)), met: only(s.met, CARDS),
  };
}
