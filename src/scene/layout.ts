import type { Acc, Action, Board, Dev, Happening, Say, Spot } from '../engine/types';
import { ACCS, open, SAYS, SPOTS } from '../engine/parts';
import type { Day } from '../engine/sim';

/** Where everything in the room stands. The wall is at the back, the player looks towards -z. */
export type V3 = [x: number, y: number, z: number];
export interface Box { c: V3; s: V3 }
export const WALL = -1.6, FACE = -0.36, TOP = 1.5;
export const COLOR = { pink: '#f58aa7', deep: '#d4577c', cream: '#fff7ea', ink: '#0f3442', want: '#ffd21f', pick: '#0b6e8f' };

/* ---------- the cabinet: three doors in each of two rows ---------- */
export const DOOR: [w: number, h: number] = [1.24, 1.86];
const COL = [-5.25, -3.9, -2.55], ROW = [3.36, 1.36];
export const CASE: Box = { c: [-3.9, 2.36, -0.97], s: [4.2, 4.1, 1.22] };
export const doorAt = (a: Acc): V3 => { const i = ACCS.indexOf(a); return [COL[i % 3], ROW[Math.floor(i / 3)], FACE]; };
export const SAFE: Box = { c: [-3.9, 4.86, -0.95], s: [1.15, 0.9, 0.85] };

/* ---------- the desk ---------- */
export const DESK: Box = { c: [2, TOP - 0.06, -0.55], s: [6.9, 0.12, 2.05] };
export const DEVICE: Record<Dev, Box> = { phone: { c: [0.3, 2.06, -0.55], s: [0.62, 1.12, 0.45] }, laptop: { c: [1.62, 2, -0.5], s: [1.5, 1.05, 1.2] }, tablet: { c: [3.02, 2.12, -0.6], s: [0.98, 1.25, 0.45] } };
export const ROUTER: Box = { c: [-0.86, 1.86, -0.65], s: [0.98, 0.76, 0.5] };
const DRIVE: Record<'in' | 'out', Box> = { in: { c: [4.22, 1.83, -0.45], s: [0.46, 0.66, 0.2] }, out: { c: [4.12, 1.42, 0.82], s: [0.46, 0.66, 0.2] } };
export const driveBox = (b: Board): Box => DRIVE[b.drive ?? 'in'];

/* ---------- the wall ---------- */
export const WINDOW: Box = { c: [0, 3.68, WALL + 0.05], s: [1.95, 1.7, 0.1] };
export const CLOUD: Box = { c: [-0.05, 3.72, WALL + 0.35], s: [1.5, 1, 0.5] };
export const CORK: Box = { c: [2.26, 3.68, WALL + 0.06], s: [1.95, 1.8, 0.12] };
export const RACK: Box = { c: [4.5, 3.5, WALL + 0.12], s: [2.1, 2.5, 0.24] };
/** Heights of the rack: on top what is still to be answered, below it one shelf for each answer */
export const SHELF = [4.36, 3.76, 3.16, 2.56];
export const shelfAt = (say?: Say): V3 => [4.55, SHELF[say ? SAYS.indexOf(say) + 1 : 0], WALL + 0.24];
export function letterBox(b: Board, id: string): Box { const x = b.mail.find((l) => l.id === id), row = b.mail.filter((l) => l.say === x?.say), i = row.findIndex((l) => l.id === id), [, y, z] = shelfAt(x?.say); return { c: [4.13 + i * 0.205, y, z + i * 0.014], s: [0.6, 0.42, 0.05] }; }

/** The strip of a letter that the next one in the row leaves uncovered */
export function letterEdge(b: Board, id: string): Box { const { c, s } = letterBox(b, id), row = b.mail.filter((l) => l.say === b.mail.find((x) => x.id === id)?.say), last = row.at(-1)?.id === id; return last ? { c, s } : { c: [c[0] - s[0] / 2 + 0.1, c[1], c[2]], s: [0.17, s[1], s[2]] }; }

/* ---------- photos: one card at every place that has a copy ---------- */
export function photoAt(b: Board, at: Spot): V3 { return at === 'phone' ? [0.78, TOP + 0.27, 0.1] : at === 'laptop' ? [2.24, TOP + 0.27, 0.28] : at === 'cloud' ? [0.5, 3.42, WALL + 0.72] : b.drive === 'out' ? [4.66, 1.45, 0.84] : [4.78, TOP + 0.27, -0.1]; }

/** The space that something takes up, or null if it is not in this room */
export function boxOf(b: Board, id: string): Box | null {
  const [kind, name] = id.split(':');
  switch (kind) {
    case 'acc': return b.accs[name as Acc] ? { c: doorAt(name as Acc), s: [DOOR[0], DOOR[1], 0.16] } : null;
    case 'dev': return b.devs[name as Dev] ? DEVICE[name as Dev] : null;
    case 'spot': return name === 'cloud' ? (b.accs.cloud ? CLOUD : null) : name === 'drive' ? (b.drive ? driveBox(b) : null) : b.devs[name as Dev] ? DEVICE[name as Dev] : null;
    case 'photo': return b.photos.includes(name as Spot) ? { c: photoAt(b, name as Spot), s: [0.42, 0.5, 0.1] } : null;
    case 'letter': return b.mail.some((l) => l.id === name) ? letterBox(b, name) : null;
    case 'post': return b.post ? CORK : null; case 'wifi': return b.wifi ? ROUTER : null; case 'manager': return b.manager ? SAFE : null;
    case 'apps': case 'tell': return DEVICE.phone; default: return null;
  }
}
/** Everything that this room really has, sorted by the part of the room it is in */
export function thingsOf(b: Board): { doors: string[]; desk: string[]; wall: string[] } {
  return {
    doors: [...open(b).map((a) => `acc:${a}`), ...(b.manager ? ['manager'] : [])], desk: [...(b.wifi ? ['wifi'] : []), ...Object.keys(b.devs).map((d) => `dev:${d}`), ...(b.drive ? ['spot:drive'] : [])],
    wall: [...(b.accs.cloud ? ['spot:cloud'] : []), ...(b.post ? ['post'] : []), ...b.mail.map((l) => `letter:${l.id}`)],
  };
}
/** Places to which something can be pulled, and what that would do */
export function targets(b: Board, id: string): { at: Box; a: Action }[] {
  const [kind, name] = id.split(':');
  if (kind === 'photo') return SPOTS.filter((s) => !b.photos.includes(s) && boxOf(b, `spot:${s}`)).map((s) => ({ at: { c: photoAt(b, s), s: [0.46, 0.54, 0.1] }, a: { t: 'copy', at: s } }));
  if (kind === 'letter') { const now = b.mail.find((l) => l.id === name)?.say; return SAYS.filter((s) => s !== now).map((say) => ({ at: { c: shelfAt(say), s: [1.75, 0.46, 0.1] }, a: { t: 'sort', id: name, say } })); }
  if (id === 'spot:drive' && b.drive) { const v = b.drive === 'in' ? 'out' : 'in'; return [{ at: DRIVE[v], a: { t: 'drive', v } }]; }
  return [];
}
/** Above which point the news of a day is shown */
export function newsAt(b: Board, h: Happening): V3 {
  const id = h.e === 'leak' || h.e === 'guess' ? `acc:${h.at}` : h.e === 'lost' || h.e === 'broken' || h.e === 'bad' ? `dev:${h.at}` : h.e === 'app' || h.e === 'beg' ? 'dev:phone' : h.e === 'visit' || h.e === 'passer' ? 'wifi' : h.e === 'reader' || h.e === 'contact' ? 'post' : h.e === 'flood' ? 'dev:laptop' : '', x = boxOf(b, id) ?? (h.e === 'letters' ? RACK : CASE); return [x.c[0], x.c[1] + x.s[1] / 2 + 0.06, x.c[2] + x.s[2] / 2];
}

/** How the room looks at the moment: before the week begins as it was set up, and after that as the day left it. */
export interface Now { open: Acc[]; photos: Spot[]; gone: Dev[]; hurt: Dev[]; out: Acc[]; drive: boolean; flood: boolean }
export function nowOf(b: Board, day: Day | null): Now {
  const guests = open(b).filter((a) => b.accs[a]!.guest); if (!day) return { open: guests, photos: b.photos, gone: [], hurt: [], out: [], drive: true, flood: false };
  return { open: [...new Set([...guests, ...day.open])], photos: day.photos, gone: day.gone, hurt: day.hurt, out: day.out, drive: day.drive, flood: day.h?.e === 'flood' || !day.drive };
}
