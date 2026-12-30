import type { Acc, Action, Board, Week } from './types';
import { board, twins } from './parts';
import { BRIEFS, FAULTS, MISSIONS } from './content';
import { YEAR } from './guess';

/**
 * The learning ladder. It holds no lessons of its own: every tier is a choice from the missions, repairs and exams in
 * content.ts. Every job starts from its own board, so any tier can be opened first.
 */
export type Tier = 0 | 1 | 2 | 3 | 4 | 5;
export const TIERS: Tier[] = [0, 1, 2, 3, 4, 5];
export interface Play { mode: 'mission' | 'fault' | 'exam' | 'lab'; ref: string }
const jobs = (mode: Play['mode'], ...refs: string[]): Play[] => refs.map((ref) => ({ mode, ref }));
/** What can be started in each tier. Tier 0 has its own small tasks, see LOOK. */
export const TIER_PLAY: Record<Tier, Play[]> = {
  0: [],
  1: jobs('mission', 'keys', 'words'),
  2: [...jobs('mission', 'second', 'bus'), ...jobs('fault', 'birthday', 'open', 'twin')],
  3: [...jobs('mission', 'album', 'photo'), ...jobs('fault', 'plugged', 'torch', 'trip')],
  4: [...jobs('mission', 'letters', 'visit'), ...jobs('fault', 'codes', 'cousin')],
  5: [...jobs('mission', 'vault', 'taken'), ...jobs('fault', 'again', 'reader'), ...jobs('exam', ...BRIEFS.map((b) => b.id)), ...jobs('lab', '')],
};
/** Tiers below 5 only explain: no clock, no counted mistakes, and "Show me" comes after a hint. The original modes have no tier. */
export const guided = (t: Tier | null) => t !== null && t < 5;

/* ---------- what each tier shows ---------- */
/** Tier in which a part of the panel first appears. New keys are there from the beginning. */
const TOOL_FROM = { two: 2, codes: 2, lock: 2, photos: 3, post: 3, apps: 3, letters: 4, wifi: 4, fresh: 4, manager: 5, close: 5, rescue: 5 } as const;
export type Tool = keyof typeof TOOL_FROM;
/** `strict` is off once the player has asked for everything. */
export interface Rules { tier: Tier | null; strict: boolean }
export const offers = (r: Rules, x: Tool) => !r.strict || r.tier === null || TOOL_FROM[x] <= r.tier;
const TOOL: Partial<Record<Action['t'], Tool>> = { two: 'two', codes: 'codes', lock: 'lock', copy: 'photos', wipe: 'photos', drive: 'photos', show: 'post', aud: 'post', perm: 'apps', sort: 'letters', wifi: 'wifi', guest: 'wifi', fresh: 'fresh', manager: 'manager', close: 'close', back: 'rescue', out: 'rescue', clean: 'rescue', tell: 'rescue' };
/** The part of the panel with which a change is made */
export const toolOf = (a: Action): Tool | undefined => (a.t === 'key' && a.make === 'random' ? 'manager' : TOOL[a.t]);

/* ---------- cards for new things ---------- */
/** Things that introduce themselves once, at the step that first needs them. */
export const CARDS = ['key', 'phrase', 'two', 'lock', 'codes', 'copy', 'drive', 'post', 'perm', 'letter', 'check', 'wifi', 'guest', 'update', 'manager', 'clean', 'back'] as const;
export type Card = (typeof CARDS)[number];
const MEET: Record<string, Record<number, Card[]>> = {
  keys: { 0: ['key'] }, words: { 1: ['phrase'] }, second: { 1: ['two'] }, bus: { 1: ['lock'], 2: ['codes'] }, album: { 0: ['copy'], 2: ['drive'] }, photo: { 1: ['post'], 3: ['perm'] },
  letters: { 0: ['letter'], 2: ['check'] }, visit: { 1: ['wifi'], 2: ['guest'], 3: ['update'] }, vault: { 2: ['manager'] }, taken: { 1: ['clean'], 4: ['back'] },
};
const refsOf = (t: Tier) => TIER_PLAY[t].filter((p) => p.mode === 'mission').map((p) => p.ref);
export const newCards = (t: Tier): Card[] => refsOf(t).flatMap((r) => Object.values(MEET[r]).flat());
export const cardsFor = (p: Play, step: number): Card[] => (p.mode === 'mission' ? (MEET[p.ref]?.[step] ?? []) : []);

/* ---------- explanations ---------- */
/** The subjects of the academy, in the order of its texts. */
export const TOPICS = ['reuse', 'strong', 'mailbox', 'two', 'lock', 'copies', 'post', 'perm', 'letters', 'update', 'wifi', 'manager', 'taken', 'talk'] as const;
export type Topic = (typeof TOPICS)[number];
export const TIER_TOPICS: Record<Tier, Topic[]> = { 0: ['reuse', 'strong'], 1: ['reuse', 'strong', 'mailbox'], 2: ['mailbox', 'two', 'lock'], 3: ['copies', 'post', 'perm'], 4: ['letters', 'update', 'wifi', 'talk'], 5: ['manager', 'taken', 'talk'] };
/** The subject that belongs to a step, for reading more. Repairs have none, because its name would give the fault away. */
const READ: Record<string, [step: number, Topic][]> = {
  keys: [[0, 'reuse']], words: [[0, 'strong']], second: [[0, 'mailbox'], [1, 'two']], bus: [[0, 'lock'], [2, 'two']], album: [[0, 'copies']], photo: [[0, 'post'], [3, 'perm']],
  letters: [[0, 'letters'], [2, 'talk']], visit: [[0, 'wifi'], [3, 'update']], vault: [[0, 'reuse'], [2, 'manager']], taken: [[0, 'talk'], [1, 'taken']],
};
export const topicFor = (p: Play, step: number): Topic | undefined => (p.mode === 'mission' ? READ[p.ref]?.filter(([i]) => i <= step).at(-1)?.[1] : undefined);

/** One question after each mission. Answers in the order they are shown. */
export const QUESTIONS: Record<string, { options: string[]; right: string }> = {
  keys: { options: ['longer', 'every', 'own'], right: 'own' }, words: { options: ['year', 'chance', 'signs'], right: 'chance' }, second: { options: ['mail', 'game', 'none'], right: 'mail' }, bus: { options: ['photo', 'paper', 'phone'], right: 'paper' },
  album: { options: ['plugged', 'folder', 'away'], right: 'away' }, photo: { options: ['later', 'now', 'never'], right: 'later' }, letters: { options: ['answer', 'nobody', 'staff'], right: 'nobody' }, visit: { options: ['rude', 'fast', 'apart'], right: 'apart' },
  vault: { options: ['note', 'one', 'all'], right: 'one' }, taken: { options: ['key', 'clean', 'wait'], right: 'clean' },
};

/* ---------- tier 0: a first look ---------- */
/** What the player sees or says at the moment. */
export type Seen = { tool: 'doors'; picked: Acc[] } | { tool: 'guess'; secs: number; chance: boolean } | { tool: 'sort'; right: number } | { tool: 'watch'; said: string };
export type Circle = 'all' | 'near' | 'none';
export const CIRCLES: Circle[] = ['all', 'near', 'none'];
/** Things to sort by who may know them */
export const ROUNDS: { id: string; who: Circle }[] = [{ id: 'cat', who: 'all' }, { id: 'street', who: 'near' }, { id: 'code', who: 'none' }, { id: 'team', who: 'all' }, { id: 'number', who: 'near' }];
export const ENOUGH = 4;
/** The cabinet of the first task, and the door whose key was lost */
export const cabinet = (): Board => board({ a: 'phrase', b: 'phrase', c: 'phrase' }, { mail: 'b', chat: 'a', school: 'c', cloud: 'b', game: 'b', forum: 'a' }); export const LOSER: Acc = 'game';
export const WATCH = { options: ['luck', 'lock', 'copy'], right: 'copy' };
export const evening = (): Board => board({ a: 'phrase', b: 'phrase' }, { mail: ['a', { codes: true, two: true }], cloud: ['b', { codes: true, two: true }] }, { photos: ['phone', 'cloud'] });
export const FILM: Week = [null, { e: 'lost', at: 'phone' }, null];
export const LONG = 100 * YEAR;
/** Small tasks without a clock and without mistakes. */
export const LOOK: { id: string; tool: Seen['tool']; ok: (s: Seen) => boolean }[] = [
  { id: 'doors', tool: 'doors', ok: (s) => { if (s.tool !== 'doors') return false; const l = twins(cabinet(), LOSER); return s.picked.length === l.length && l.every((a) => s.picked.includes(a)); } },
  { id: 'guess', tool: 'guess', ok: (s) => s.tool === 'guess' && s.chance && s.secs >= LONG },
  { id: 'sort', tool: 'sort', ok: (s) => s.tool === 'sort' && s.right >= ENOUGH }, { id: 'watch', tool: 'watch', ok: (s) => s.tool === 'watch' && s.said === WATCH.right },
];

/* ---------- progress ---------- */
export const PASS = 60;
type Best = Record<string, number>;
/** How much of a tier is done. It is read from the results of the jobs themselves, so work from the original lists counts too. One exam is enough for tier 5. */
export function progress(t: Tier, best: Best, look: string[]): { n: number; of: number } {
  if (t === 0) return { n: LOOK.filter((l) => look.includes(l.id)).length, of: LOOK.length };
  const plain = TIER_PLAY[t].filter((p) => p.mode === 'mission' || p.mode === 'fault'), n = plain.filter((p) => best[`${p.mode}:${p.ref}`] !== undefined).length;
  return t < 5 ? { n, of: plain.length } : { n: n + (BRIEFS.some((b) => (best[`exam:${b.id}`] ?? 0) >= PASS) ? 1 : 0), of: plain.length + 1 };
}
export const passed = (t: Tier, best: Best, look: string[]) => { const { n, of } = progress(t, best, look); return n === of; };
/** The job after this one in the same tier. */
export const nextIn = (t: Tier, p: Play): Play | undefined => { const l = TIER_PLAY[t].filter((x) => x.mode !== 'lab'); return l[l.findIndex((x) => x.mode === p.mode && x.ref === p.ref) + 1]; };
/** Everything a job asks the player to change, for checking that no tier hides a tool it needs. */
export const changesOf = ({ mode, ref }: Play): Action[] => (mode === 'mission' ? MISSIONS.find((m) => m.id === ref)!.steps.flatMap((g) => (g.g === 'do' ? g.do : [])) : mode === 'fault' ? FAULTS.find((f) => f.id === ref)!.cure : []);
