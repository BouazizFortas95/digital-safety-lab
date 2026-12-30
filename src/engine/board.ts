import type { Acc, Account, Action, Board, Dev, Device, Params, Result } from './types';
import { freshKey, open, tidy } from './parts';
import { LETTERS } from './letters';

const no = (code: string, p: Params = {}): Result => ({ ok: false, code, p });
const yes = (board: Board, code: string, p: Params = {}): Result => ({ ok: true, board, code, p });
const put = (b: Board, acc: Acc, x: Partial<Account>): Board => ({ ...b, accs: { ...b.accs, [acc]: { ...b.accs[acc]!, ...x } } });
const dev = (b: Board, d: Dev, x: Partial<Device>): Board => ({ ...b, devs: { ...b.devs, [d]: { ...b.devs[d]!, ...x } } });
const flip = <T>(l: T[], x: T, on: boolean, order: T[] = l) => { const s = new Set(l); if (on) s.add(x); else s.delete(x); const all = [...new Set([...order, ...l, x])]; return all.filter((y) => s.has(y)); };

/** Carries out one change, or says why it cannot be done. The old board stays as it was. */
export function apply(b: Board, a: Action): Result {
  if ('acc' in a) {
    const x = b.accs[a.acc]; if (!x) return no('noAccount');
    switch (a.t) {
      case 'key': {
        if (a.make === 'random' && !b.manager) return no('noManager');
        const id = freshKey(b), next = put(b, a.acc, { key: id }), sick = !!b.devs.laptop?.sick;
        // New passwords are typed on the laptop. If something on it reads along, the new one is known at once.
        return yes({ ...next, keys: tidy(next, [...b.keys.filter((k) => k.id !== id), { id, make: a.make }]), known: flip(b.known, id, sick) }, a.make === 'random' ? 'keyRandom' : 'keyPhrase', { acc: a.acc });
      }
      case 'same': { const y = b.accs[a.from]; if (!y || a.from === a.acc) return no('noAccount'); if (y.key === x.key) return no('already'); const next = put(b, a.acc, { key: y.key }); return yes({ ...next, keys: tidy(next, b.keys) }, 'same', { acc: a.acc, from: a.from }); }
      case 'two': if (x.two === a.on) return no('already'); if (a.on && !b.devs.phone) return no('noPhone'); return yes(put(b, a.acc, a.on ? { two: true } : { two: false, codes: false }), a.on ? 'twoOn' : 'twoOff', { acc: a.acc });
      case 'codes': if (x.codes === a.on) return no('already'); if (a.on && !x.two) return no('noTwo'); return yes(put(b, a.acc, { codes: a.on }), a.on ? 'codesOn' : 'codesOff', { acc: a.acc });
      case 'back': return x.back === 'mine' ? no('already') : yes(put(b, a.acc, { back: 'mine' }), 'back', { acc: a.acc });
      case 'out':
        // Whoever knows the password walks straight in again, so signing out comes after the new key.
        if (!x.guest) return no('noGuest'); if (b.known.includes(x.key)) return no('keyFirst', { acc: a.acc }); return yes(put(b, a.acc, { guest: false }), 'out', { acc: a.acc });
      case 'close': { if (a.acc === 'mail') return no('base'); if (a.acc === 'cloud' && b.photos.includes('cloud')) return no('photosIn'); const { [a.acc]: _, ...accs } = b.accs, next = { ...b, accs, closed: [...b.closed, a.acc] }; return yes({ ...next, keys: tidy(next, b.keys) }, 'close', { acc: a.acc }); }
    }
  }
  switch (a.t) {
    case 'manager': {
      if (b.manager === a.on) return no('already'); if (!a.on && b.keys.some((k) => k.make === 'random')) return no('needsManager'); return yes({ ...b, manager: a.on }, a.on ? 'managerOn' : 'managerOff');
    }
    case 'lock': case 'fresh': case 'clean': {
      const d = b.devs[a.dev]; if (!d) return no('noDevice'); if (a.t === 'lock') return d.lock === a.on ? no('already') : yes(dev(b, a.dev, { lock: a.on }), a.on ? 'lockOn' : 'lockOff', { dev: a.dev });
      if (a.t === 'fresh') return d.fresh ? no('already') : yes(dev(b, a.dev, { fresh: true }), 'fresh', { dev: a.dev }); return d.sick ? yes(dev(b, a.dev, { sick: false }), 'clean', { dev: a.dev }) : no('already');
    }
    case 'copy': {
      if (b.photos.includes(a.at)) return no('already'); if (!b.photos.length) return no('noPhotos'); if (a.at === 'cloud' && !b.accs.cloud) return no('noCloud');
      if (a.at === 'drive' && b.drive !== 'in') return no(b.drive ? 'driveOut' : 'noDevice'); if (a.at !== 'cloud' && a.at !== 'drive' && !b.devs[a.at]) return no('noDevice');
      return yes({ ...b, photos: flip(b.photos, a.at, true, ['phone', 'laptop', 'drive', 'cloud']) }, 'copy', { spot: a.at });
    }
    case 'wipe': if (!b.photos.includes(a.at)) return no('already'); if (b.photos.length < 2) return no('last'); return yes({ ...b, photos: flip(b.photos, a.at, false) }, 'wipe', { spot: a.at });
    case 'drive': return !b.drive ? no('noDevice') : b.drive === a.v ? no('already') : yes({ ...b, drive: a.v }, a.v === 'in' ? 'driveIn' : 'driveOut');
    case 'wifi': return !b.wifi ? no('noDevice') : b.wifi.own ? no('already') : yes({ ...b, wifi: { ...b.wifi, own: true } }, 'wifi');
    case 'guest': return !b.wifi ? no('noDevice') : b.wifi.guest === a.on ? no('already') : yes({ ...b, wifi: { ...b.wifi, guest: a.on } }, a.on ? 'guestOn' : 'guestOff');
    case 'perm': { const l = b.apps[a.app]; if (!l) return no('noApp'); return l.includes(a.perm) === a.on ? no('already') : yes({ ...b, apps: { ...b.apps, [a.app]: flip(l, a.perm, a.on, ['place', 'contacts', 'mic', 'photos']) } }, a.on ? 'permOn' : 'permOff', { app: a.app, perm: a.perm }); }
    case 'show': return !b.post ? no('noPost') : b.post.shows.includes(a.what) === a.on ? no('already') : yes({ ...b, post: { ...b.post, shows: flip(b.post.shows, a.what, a.on, ['school', 'street', 'place', 'dates']) } }, a.on ? 'shown' : 'hidden', { detail: a.what });
    case 'aud': return !b.post ? no('noPost') : b.post.to === a.to ? no('already') : yes({ ...b, post: { ...b.post, to: a.to } }, 'aud', { aud: a.to });
    case 'sort': { const l = b.mail.find((x) => x.id === a.id); if (!l || !LETTERS[a.id]) return no('noLetter'); return l.say === a.say ? no('already') : yes({ ...b, mail: b.mail.map((x) => (x.id === a.id ? { ...x, say: a.say } : x)) }, `said_${a.say}`); }
    case 'tell': return b.told === null || b.told ? no('already') : yes({ ...b, told: true }, 'tell');
  }
  return no('already');
}
export function build(b: Board, list: Action[]): Board { for (const a of list) { const r = apply(b, a); if (!r.ok) throw new Error(`${a.t}: ${r.code}`); b = r.board; } return b; }

/** Everything that was changed between two boards, one by one. It tells how much work a solution was. */
export function changes(from: Board, to: Board): string[] {
  const out: string[] = [], diff = (k: string, x: unknown, y: unknown) => { if (JSON.stringify(x) !== JSON.stringify(y)) out.push(k); };
  for (const a of open(from)) { const x = from.accs[a]!, y = to.accs[a]; if (!y) { out.push(`${a}.close`); continue; } for (const k of ['key', 'two', 'codes', 'back', 'guest'] as const) diff(`${a}.${k}`, x[k], y[k]); }
  for (const d of Object.keys(from.devs) as Dev[]) for (const k of ['lock', 'fresh', 'sick'] as const) diff(`${d}.${k}`, from.devs[d]![k], to.devs[d]?.[k]);
  for (const s of ['phone', 'laptop', 'drive', 'cloud'] as const) diff(`photos.${s}`, from.photos.includes(s), to.photos.includes(s));
  diff('drive', from.drive, to.drive); diff('manager', from.manager, to.manager); diff('wifi.own', from.wifi?.own, to.wifi?.own); diff('wifi.guest', from.wifi?.guest, to.wifi?.guest); diff('told', from.told, to.told);
  for (const [k, l] of Object.entries(from.apps)) for (const p of ['place', 'contacts', 'mic', 'photos'] as const) diff(`${k}.${p}`, l.includes(p), to.apps[k as 'map']?.includes(p));
  if (from.post && to.post) { diff('post.to', from.post.to, to.post.to); for (const w of ['school', 'street', 'place', 'dates'] as const) diff(`post.${w}`, from.post.shows.includes(w), to.post.shows.includes(w)); }
  from.mail.forEach((l, i) => diff(`mail.${l.id}`, l.say, to.mail[i]?.say)); return out;
}
