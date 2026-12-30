import { create } from 'zustand';
import type { Action, Board, Params, Week } from '../engine/types';
import { apply } from '../engine/board';
import { advance, clue, missing, solve, weekOf, type Clue, type Found, type Goal } from '../engine/goals';
import { BRIEFS, EXAMPLES, FAULTS, MISSIONS, WEEKS, type Mission, type View } from '../engine/content';
import { examScore, stars, type Score } from '../engine/score';
import { cardsFor, guided, LOOK, nextIn, QUESTIONS, type Card, type Play, type Rules, type Seen, type Tier, type Topic } from '../engine/tiers';
import type { Lang } from '../i18n';
import { sfx } from '../audio/audio';
import { isTier, upgradeSave, type Lab, type Saved } from './save';

export type { View };
export type Mode = 'mission' | 'fault' | 'exam' | 'lab';
export type Screen = 'home' | 'list' | 'game' | 'academy' | 'tiers' | 'look';
export type Tab = 'things' | 'week';
/**
 * `at`: days of the week that have passed. `run`: the week is running, up to the day `to`. `failed`: what each check of a
 * repair found, or null where it passed. `clue`: the hint for the next move is shown. `tried`: answers to the question at the end.
 */
export interface Session extends Rules { mode: Mode; ref: string; board: Board; week: Week; at: number; run: boolean; to: number; step: number; mistakes: number; hints: number; seconds: number; status: 'play' | 'done'; clue: boolean; tried: string[]; failed?: (Found | null)[]; stars?: number; score?: Score }
export interface Note { id: number; ok: boolean; code: string; p: Params }
const KEY = 'digital-safety-lab';
const load = (): unknown => { try { return JSON.parse(localStorage.getItem(KEY) ?? '{}'); } catch { return {}; } };
const old = upgradeSave(load());
/** A teacher can hand out "?tier=2": the page then opens with that tier. */
const asked = new URLSearchParams(globalThis.location?.search ?? '').get('tier'), linked = asked ? Number(asked) : null;
const firstLang = (): Lang => (navigator.languages?.some((l) => l.startsWith('ar')) ? 'ar' : 'en');
/** Milliseconds that a day of the week is shown for: a day on which nothing happens, and one with something to read. */
export const PACE = { quiet: 700, full: 2100 };

interface Game extends Saved {
  lang: Lang; /** New things to read about, and the open subject of the academy */ cards: Card[]; topic: Topic | null;
  screen: Screen; list: Mode; s: Session | null; past: Board[];
  /** What is picked in the room: "acc:mail", "dev:phone", "spot:drive", "post", "wifi", "apps", "manager" or "letter:prize" */ sel: string | null;
  tab: Tab; view: View; /** Goes up when the camera should turn to the view again */ face: number; zoom: number; note: Note | null; hintsShown: number; ready: boolean;
  set: (p: Partial<Game>) => void;
  go: (screen: Screen, list?: Mode) => void;
  start: (mode: Mode, ref?: string, tier?: Tier | null) => void;
  act: (...a: Action[]) => boolean;
  undo: () => void;
  /** Lets the week run, up to a day if one is given. */ play: (to?: number) => void;
  /** One day passes. */ day: () => void;
  /** Back to the morning of the first day. */ rewind: () => void;
  plan: (week: Week) => void;
  showMe: () => void; hint: () => void; test: () => void; submit: () => void; tick: () => void; reset: () => void;
  /** An answer to the question at the end of a mission. */ answer: (option: string) => void;
  /** Tier 0: what the player sees or says at the moment. */ seen: (x: Seen) => void;
  /** Shows everything that the tier hides. */ showAll: () => void;
}

export const missionOf = (s: Session | null): Mission | undefined => (s?.mode === 'mission' ? MISSIONS.find((m) => m.id === s.ref) : undefined);
export const goalOf = (s: Session | null): Goal | undefined => (s?.status === 'play' ? missionOf(s)?.steps[s.step] : undefined);
export const daysOf = (s: Session) => weekOf(s.board, s.week);
/** How things stand on the present day. Null before the week begins. */
export const today = (s: Session | null) => (s?.at ? daysOf(s)[s.at - 1] : null);
const listOf = (m: Mode) => (m === 'mission' ? MISSIONS : m === 'fault' ? FAULTS : BRIEFS).map((x) => x.id);
/** The tiers below 5 only explain. */
export const calm = (s: Session) => guided(s.tier);
/** The next job: in the same tier, or in the same list. */
export const nextOf = (s: Session): Play | undefined => { if (s.tier !== null) return nextIn(s.tier, s); const l = listOf(s.mode), ref = l[l.indexOf(s.ref) + 1]; return ref ? { mode: s.mode, ref } : undefined; };
/** Whether the question after a mission still waits for its answer. */
export const asks = (s: Session) => s.tier !== null && s.mode === 'mission' && !s.tried.includes(QUESTIONS[s.ref].right);
export const clueOf = (s: Session): Clue | null => { const m = missionOf(s); return m && s.status === 'play' && s.clue && calm(s) ? clue(s.board, m, s.step) : null; };
export const checksOf = (s: Session) => (s.mode === 'fault' ? FAULTS.find((f) => f.id === s.ref)!.checks : s.mode === 'exam' ? BRIEFS.find((b) => b.id === s.ref)!.checks : []);
/** The thing in the room that a change is made with */
export function thingOf(a: Action): string {
  if ('acc' in a) return `acc:${a.acc}`; if ('dev' in a) return `dev:${a.dev}`; if (a.t === 'copy' || a.t === 'wipe') return `spot:${a.at}`;
  return a.t === 'drive' ? 'spot:drive' : a.t === 'wifi' || a.t === 'guest' ? 'wifi' : a.t === 'perm' ? 'apps' : a.t === 'show' || a.t === 'aud' ? 'post' : a.t === 'sort' ? `letter:${a.id}` : a.t === 'manager' ? 'manager' : 'tell';
}
/** Things that have to change in the present step. They are marked in the room. */
export const wanted = (s: Session | null): string[] => { const g = goalOf(s), m = missionOf(s); if (!s || !m || g?.g !== 'do') return []; return [...new Set(solve(s.board, m, s.step).map(thingOf))]; };

const SOUND: Partial<Record<Action['t'], Parameters<typeof sfx>[0]>> = { key: 'key', same: 'key', two: 'bolt', codes: 'paper', lock: 'bolt', copy: 'place', wipe: 'paper', drive: 'plug', close: 'door', show: 'paper', sort: 'paper' };
let ids = 0;

export const useGame = create<Game>((set, get) => {
  const save = () => { const { lang, sound, best, lab, tier, look, met } = get(); try { localStorage.setItem(KEY, JSON.stringify({ lang, sound, best, lab, tier, look, met })); } catch { /* private mode: play without saving */ } };
  const record = (key: string, n: number) => set((g) => ({ best: { ...g.best, [key]: Math.max(g.best[key] ?? 0, n) } }));
  const tell = (ok: boolean, code: string, p: Params = {}) => set({ note: { id: ++ids, ok, code, p } });
  const rate = (s: Session, par: number) => stars({ mistakes: s.mistakes, hints: s.hints, seconds: s.seconds, par });
  /** New things of the ladder introduce themselves once, when a step first needs them. */
  const meet = () => { const { s, met } = get(); if (!s || s.tier === null || s.status !== 'play') return; const cards = cardsFor(s, s.step).filter((c) => !met.includes(c)); if (cards.length) { set({ cards, met: [...met, ...cards] }); save(); } };
  /** Moves a mission on, or back if something was undone. */
  const progress = (seen: boolean) => {
    const { s } = get(), m = missionOf(s); if (!s || !m || s.status !== 'play') return; const step = advance(s.board, m, s.step, seen);
    if (step >= m.steps.length) { const n = rate(s, m.par); record(`mission:${s.ref}`, n); set({ s: { ...s, step, run: false, status: 'done', stars: n } }); save(); sfx('win'); return; }
    if (step === s.step) { if (seen && m.steps[step].g === 'week') tell(false, 'notYet'); return; }
    if (step > s.step) sfx('step'); set({ s: { ...s, step, clue: false }, ...(seen ? {} : { sel: null }) }); meet();
  };
  /** Takes over a changed board. The week begins again, because it would now go differently. */
  const commit = (board: Board, more: Partial<Session> = {}) => { const { s } = get(); if (!s) return; set({ s: { ...s, board, at: 0, run: false, failed: undefined, ...more } }); if (s.mode === 'lab') set({ lab: { board, week: s.week } }); save(); progress(false); };
  return {
    ...old, lang: old.lang ?? firstLang(), ...(isTier(linked) ? { tier: linked } : {}), cards: [], topic: null,
    screen: isTier(linked) ? 'tiers' : 'home', list: 'mission', s: null, past: [], sel: null, tab: 'things', view: 'all', face: 0, zoom: 0, note: null, hintsShown: 0, ready: false,
    set: (p) => { set(p); save(); },
    go: (screen, list) => set({ screen, ...(list ? { list } : {}), s: null, sel: null, note: null, cards: [], topic: null, ready: false }),
    start: (mode, ref = '', tier = null) => {
      const m = MISSIONS.find((x) => x.id === ref), f = FAULTS.find((x) => x.id === ref), e = BRIEFS.find((x) => x.id === ref), lab: Lab = get().lab ?? { board: EXAMPLES.usual(), week: WEEKS.usual };
      const [board, week] = mode === 'mission' ? [m!.start(), m!.week] : mode === 'fault' ? [f!.make(), f!.week] : mode === 'exam' ? [e!.make(), e!.week] : [lab.board, lab.week];
      set({ screen: 'game', ...(tier !== null ? { tier } : {}), cards: [], topic: null, ready: get().screen === 'game' && get().ready, past: [], sel: null, tab: 'things', note: null, hintsShown: 0, view: mode === 'mission' ? m!.view : mode === 'fault' ? f!.view : 'all', face: get().face + 1,
        s: { mode, ref, tier, strict: guided(tier), board, week, at: 0, run: false, to: 0, step: 0, mistakes: 0, hints: 0, seconds: 0, status: 'play', clue: false, tried: [] } }); meet();
    },
    act: (...list) => {
      const { s, past } = get(); if (!s || s.status !== 'play' || !list.length) return false; let board = s.board, last = { code: '', p: {} as Params };
      for (const a of list) { const r = apply(board, a); if (!r.ok) { set({ s: calm(s) ? s : { ...s, mistakes: s.mistakes + 1 } }); tell(false, r.code, r.p); sfx('error'); return false; } board = r.board; last = r; }
      sfx(SOUND[list.at(-1)!.t] ?? 'switch'); tell(true, last.code, last.p); set({ past: [...past.slice(-60), s.board] }); const sel = get().sel; if (sel?.startsWith('acc:') && !board.accs[sel.slice(4) as 'mail']) set({ sel: null }); commit(board, { clue: false }); return true;
    },
    undo: () => { const { s, past } = get(), was = past.at(-1); if (!s || !was || s.status !== 'play') return; set({ past: past.slice(0, -1), note: null }); sfx('paper'); commit(was, { clue: false }); },
    play: (to) => { const { s } = get(); if (!s || s.status !== 'play') return; const end = to ?? s.week.length, at = s.at >= end ? 0 : s.at; sfx('page'); set({ s: { ...s, at, run: true, to: end }, tab: 'week', note: null }); },
    day: () => {
      const { s } = get(); if (!s || s.at >= s.week.length) return; const at = s.at + 1, d = daysOf(s)[at - 1], over = at >= s.week.length; set({ s: { ...s, at, run: s.run && at < s.to } });
      if (d.lines.some((l) => !l.ok)) sfx('lost'); else if (d.h) sfx('held'); else sfx('page'); if (over) progress(true);
    },
    rewind: () => { const { s } = get(); if (s?.status === 'play') set({ s: { ...s, at: 0, run: false } }); },
    plan: (week) => { const { s } = get(); if (!s || s.mode !== 'lab') return; set({ s: { ...s, week, at: 0, run: false }, lab: { board: s.board, week } }); save(); },
    showMe: () => {
      const { s, act, play } = get(), m = missionOf(s), g = goalOf(s); if (!s || !m || !g) return;
      if (calm(s) && !s.clue) { set({ s: { ...s, clue: true }, note: null }); return; } // First a hint, and only then the move itself.
      if (s.run) return; const c = clue(s.board, m, s.step); if (c.c === 'week') { play(); return; } // Letting the week pass gives nothing away, so it costs nothing.
      set({ s: { ...s, hints: s.hints + 1 }, note: null }); const todo = calm(s) ? (c.c === 'act' ? [c.a] : []) : solve(s.board, m, s.step); if (todo[0]) set({ sel: thingOf(todo[0]), tab: 'things' }); if (!todo.length || !act(...todo)) tell(false, 'stuck');
    },
    hint: () => set((g) => (g.s && g.hintsShown < 2 ? { hintsShown: g.hintsShown + 1, s: { ...g.s, hints: g.s.hints + (calm(g.s) && !g.hintsShown ? 0 : 1) } } : {})),
    /** Repairs: looks at the week as it will go, and shows it up to the day on which something still goes wrong. */
    test: () => {
      const { s } = get(); if (!s || s.mode !== 'fault' || s.status !== 'play') return; set({ note: null }); const failed = checksOf(s).map((c) => missing(s.board, s.week, c.needs));
      if (failed.every((x) => !x)) { const n = rate(s, FAULTS.find((f) => f.id === s.ref)!.par); record(`fault:${s.ref}`, n); set({ s: { ...s, failed, at: s.week.length, run: false, status: 'done', stars: n } }); save(); sfx('win'); return; }
      const day = failed.find((x) => x?.day !== undefined)?.day; set({ s: { ...s, failed, at: day === undefined ? 0 : day + 1, run: false }, ...(day === undefined ? {} : { tab: 'week' as const }) }); sfx('lost');
    },
    submit: () => {
      const { s } = get(); if (!s || s.mode !== 'exam' || s.status !== 'play') return; const score = examScore(s.board, BRIEFS.find((b) => b.id === s.ref)!, s.seconds);
      record(`exam:${s.ref}`, score.total); set({ s: { ...s, status: 'done', score, run: false, at: s.week.length }, note: null }); save(); sfx(score.total >= 60 ? 'win' : 'lost');
    },
    tick: () => set((g) => (g.s?.status === 'play' && g.ready && !calm(g.s) ? { s: { ...g.s, seconds: g.s.seconds + 1 } } : {})),
    answer: (option) => { const { s } = get(); if (!s || s.status !== 'done' || !asks(s) || s.tried.includes(option)) return; sfx(option === QUESTIONS[s.ref].right ? 'step' : 'error'); set({ s: { ...s, tried: [...s.tried, option] } }); },
    seen: (x) => { const { look } = get(), next = LOOK.find((l) => !look.includes(l.id)); if (next?.tool !== x.tool || !next.ok(x)) return; const all = [...look, next.id]; set({ look: all }); save(); sfx(all.length === LOOK.length ? 'win' : 'step'); },
    showAll: () => set((g) => (g.s ? { s: { ...g.s, strict: false } } : {})),
    reset: () => { set({ best: {}, lab: null, tier: 0, look: [], met: [] }); save(); },
  };
});
if (import.meta.env.DEV) Object.assign(globalThis, { __game: useGame });
