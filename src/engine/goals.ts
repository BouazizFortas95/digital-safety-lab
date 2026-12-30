import type { Acc, Action, App, Board, Detail, Dev, Spot, Week } from './types';
import { DETAILS, easy, headOf, NEEDS, twins } from './parts';
import { apply } from './board';
import { play, type Day } from './sim';
import { fits } from './letters';

/** One thing that must be true. The first group looks at the end of the week, the second at the settings. */
export type Need =
  | { n: 'shut'; /** The door of the place that was robbed itself may be open */ but?: Acc } | { n: 'kept' | 'unseen' | 'mine' | 'quiet' | 'friends' | 'unharmed' }
  | { n: 'own' | 'strong' | 'two' | 'codes' | 'out' | 'back'; acc: Acc } | { n: 'closed'; acc: Acc } | { n: 'lock' | 'fresh' | 'clean'; dev: Dev }
  | { n: 'copies'; v: number } | { n: 'at'; spot: Spot } | { n: 'apart' | 'wifi' | 'guest' | 'manager' | 'told' }
  | { n: 'app'; app: App } | { n: 'hide'; what: Detail[] } | { n: 'aud' } | { n: 'mail'; ids?: string[] } | { n: 'checks'; v: number } | { n: 'head'; v: number };
export interface Check { id: string; needs: Need[] }
/** `day`: the day of the week on which it went wrong, counted from 0. `at`: what it is about. */
export interface Found { need: Need; ok: boolean; got: number; day?: number; code?: string; at: string[] }

const known = new WeakMap<Board, Map<string, Day[]>>();
/** The week for this board. Boards never change, so once is enough. */
export function weekOf(b: Board, week: Week): Day[] { const key = JSON.stringify(week); let m = known.get(b); if (!m) known.set(b, (m = new Map())); let d = m.get(key); if (!d) m.set(key, (d = play(b, week))); return d; }

/** What went wrong first, among the lines of the given kinds */
const first = (days: Day[], codes: string[], but?: string) => { for (const [day, d] of days.entries()) for (const l of d.lines) { const at = l.at.filter((x) => x !== but); if (!l.ok && codes.includes(l.code) && (at.length || !l.at.length)) return { day, code: l.code, at }; } return null; };
const ENTERED = ['leaked', 'sameKey', 'reset', 'guessed', 'unlocked', 'gaveKey', 'gaveCode', 'stillIn', 'cameBack', 'watched', 'oldKey'];
function find(b: Board, week: Week, need: Need): Found {
  const is = (ok: boolean, got = 0, at: string[] = []): Found => ({ need, ok, got, at }), days = weekOf(b, week), from = (codes: string[], but?: string): Found => { const x = first(days, codes, but); return x ? { need, ok: false, got: 0, ...x } : is(true); };
  switch (need.n) {
    case 'shut': return from(ENTERED, need.but);
    case 'kept': return from(['gone']);
    case 'unseen': return from(['seen', 'unlocked']);
    case 'mine': return from(['noCode', 'forgot']);
    case 'quiet': return from(['told', 'took', 'idle']);
    case 'friends': return from(['fooled']);
    case 'unharmed': return from(['harmed', 'gaveFile', 'inside']);
    case 'own': { const x = b.accs[need.acc]; return is(!x || (!twins(b, need.acc).length && !b.known.includes(x.key)), 0, x && b.known.includes(x.key) ? [need.acc] : twins(b, need.acc)); }
    case 'strong': { const x = b.accs[need.acc]; return is(!x || !easy(b, x.key), 0, [need.acc]); }
    case 'two': case 'codes': return is(!b.accs[need.acc] || b.accs[need.acc]![need.n], 0, [need.acc]);
    case 'out': return is(!b.accs[need.acc]?.guest, 0, [need.acc]);
    case 'back': return is(b.accs[need.acc]?.back !== 'strange', 0, [need.acc]);
    case 'closed': return is(!b.accs[need.acc], 0, [need.acc]);
    case 'lock': case 'fresh': return is(!!b.devs[need.dev]?.[need.n], 0, [need.dev]);
    case 'clean': return is(!b.devs[need.dev]?.sick, 0, [need.dev]);
    case 'copies': return is(b.photos.length >= need.v, b.photos.length);
    case 'at': return is(b.photos.includes(need.spot), 0, [need.spot]);
    case 'apart': return is(b.drive !== 'in');
    case 'wifi': return is(!!b.wifi?.own);
    case 'guest': return is(!!b.wifi?.guest);
    case 'manager': return is(b.manager);
    case 'told': return is(b.told !== false);
    case 'app': { const has = b.apps[need.app] ?? [], want = NEEDS[need.app], off = [...has.filter((p) => !want.includes(p)), ...want.filter((p) => !has.includes(p))]; return is(!off.length, off.length, [need.app]); }
    case 'hide': { const l = DETAILS.filter((d) => need.what.includes(d) && b.post?.shows.includes(d)); return is(!l.length, l.length, l); }
    case 'aud': return is(b.post?.to !== 'all');
    case 'mail': { const l = b.mail.filter((x) => (!need.ids || need.ids.includes(x.id)) && !fits(x.id, x.say)); return is(!l.length, l.length, l.map((x) => x.id)); }
    case 'checks': { const n = b.mail.filter((x) => x.say === 'check').length; return is(n <= need.v, n); }
    case 'head': return is(headOf(b) <= need.v, headOf(b));
  }
}
export const judge = (b: Board, week: Week, needs: Need[]): Found[] => needs.map((n) => find(b, week, n));
/** The first need that is not met, or null */
export const missing = (b: Board, week: Week, needs: Need[]): Found | null => judge(b, week, needs).find((f) => !f.ok) ?? null;

/* ---------- steps of a mission ---------- */
/** `do` lists what "Show me" does. A week that is `bad` shows what goes wrong, every other one has to go well. */
export type Goal = { g: 'do'; needs: Need[]; do: Action[] } | { g: 'week'; bad?: true };
export interface Course { steps: Goal[]; week: Week; /** What a good week looks like */ needs: Need[] }

const reached = (b: Board, m: Course, i: number) => { const g = m.steps[i]; return g.g === 'do' && !missing(b, m.week, g.needs); };
/** The step the player is on. Undoing something that is needed brings its step back. Weeks that were seen stay done. */
export function advance(b: Board, m: Course, step: number, seen: boolean): number {
  const back = m.steps.findIndex((g, i) => i < step && g.g === 'do' && !reached(b, m, i)); if (back >= 0) return back;
  const g = m.steps[step]; if (seen && g?.g === 'week' && (g.bad || !missing(b, m.week, m.needs))) step++;
  while (step < m.steps.length && reached(b, m, step)) step++; return step;
}
/** Changes that are left for step `i`, without those that would change nothing. */
export function solve(b: Board, m: Course, i: number): Action[] {
  const g = m.steps[i], out: Action[] = []; if (!g || g.g === 'week' || reached(b, m, i)) return out;
  for (const a of g.do) { if (a.t === 'key' && !missing(b, m.week, [{ n: 'own', acc: a.acc }, { n: 'strong', acc: a.acc }]) ) continue; const r = apply(b, a); if (r.ok) { b = r.board; out.push(a); } } return out;
}
/** The next small move towards a step. */
export type Clue = { c: 'act'; a: Action } | { c: 'week' } | { c: 'none' };
export function clue(b: Board, m: Course, i: number): Clue { const g = m.steps[i]; if (!g) return { c: 'none' }; if (g.g === 'week') return { c: 'week' }; const a = solve(b, m, i)[0]; return a ? { c: 'act', a } : { c: 'none' }; }
/** Carries a mission through to its end, for tests. */
export function finish(b: Board, m: Course): Board { m.steps.forEach((_, i) => { for (const a of solve(b, m, i)) { const r = apply(b, a); if (!r.ok) throw new Error(r.code); b = r.board; } }); return b; }
