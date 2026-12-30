import { describe, expect, it } from 'vitest';
import type { Acc, Action, Board, Week } from '../src/engine/types';
import { apply, build, changes } from '../src/engine/board';
import { board, headOf, KEYS, twins } from '../src/engine/parts';
import { play } from '../src/engine/sim';
import { advance, clue, finish, judge, missing, solve } from '../src/engine/goals';
import { BRIEFS, EXAMPLES, FAULTS, MISSIONS, WEEKS } from '../src/engine/content';
import { examScore, stars } from '../src/engine/score';
import { bits, grade, LENGTHS, RECIPES, seconds, span, wordsFor, YEAR } from '../src/engine/guess';
import { LETTERS } from '../src/engine/letters';

const codes = (b: Board, week: Week) => play(b, week).flatMap((d) => d.lines.map((l) => `${l.ok ? '+' : '-'}${l.code}:${l.at.join()}`)), last = (b: Board, week: Week) => play(b, week).at(-1)!;
const three = (o: Partial<Board> = {}) => board({ a: 'phrase', b: 'phrase' }, { mail: 'a', chat: 'b', game: 'b' }, o), run = (b: Board, ...a: Action[]) => build(b, a);

describe('the week', () => {
  it('opens every door with the stolen key, and only those', () => {
    expect(last(three(), [{ e: 'leak', at: 'game' }]).open).toEqual(['chat', 'game']); expect(codes(three(), [{ e: 'leak', at: 'game' }])).toEqual(['-leaked:game', '-sameKey:chat']);
    expect(last(run(three(), { t: 'key', acc: 'chat', make: 'phrase' }), [{ e: 'leak', at: 'game' }]).open).toEqual(['game']);
  });
  it('lets the mailbox open the other accounts, except behind a second step', () => {
    expect(last(three(), [{ e: 'leak', at: 'mail' }]).open).toEqual(['mail', 'chat', 'game']);
    expect(last(run(three(), { t: 'two', acc: 'chat', on: true }), [{ e: 'leak', at: 'mail' }]).open).toEqual(['mail', 'game']);
    expect(last(run(three(), { t: 'two', acc: 'mail', on: true }), [{ e: 'leak', at: 'mail' }]).open).toEqual([]);
  });
  it('guesses digits, names and years, but no words that were drawn by chance', () => {
    for (const [make, n] of [['digits', 1], ['personal', 1], ['phrase', 0], ['random', 0]] as const) expect(last(board({ a: 'phrase', b: make }, { mail: 'a', chat: 'b' }), [{ e: 'guess', at: 'chat' }]).open.length).toBe(n);
  });
  it('makes a lost phone harmless with a screen lock, a copy and printed codes', () => {
    const b = board({ a: 'phrase', b: 'phrase' }, { mail: ['a', { two: true }], cloud: 'b' }, { photos: ['phone'], devs: { phone: { lock: false, fresh: true, sick: false }, laptop: { lock: true, fresh: true, sick: false } } }), week: Week = [{ e: 'lost', at: 'phone' }];
    expect(codes(b, week)).toEqual(['-seen:phone', '-unlocked:mail,cloud', '-noCode:mail', '-gone:phone']);
    expect(codes(run(b, { t: 'lock', dev: 'phone', on: true }, { t: 'codes', acc: 'mail', on: true }, { t: 'copy', at: 'cloud' }), week)).toEqual(['+locked:phone', '+codes:mail', '+copy:cloud']);
  });
  it('takes a drive that stays plugged in together with the laptop', () => {
    const b = board({ a: 'phrase', b: 'phrase' }, { mail: 'a', cloud: 'b' }, { photos: ['laptop', 'drive'], drive: 'in', devs: { phone: { lock: true, fresh: true, sick: false }, laptop: { lock: true, fresh: false, sick: false } } }), bad: Week = [{ e: 'bad', at: 'laptop' }], off = run(b, { t: 'drive', v: 'out' });
    expect(last(b, bad).photos).toEqual([]); expect(last(off, bad).photos).toEqual(['drive']); expect(last(off, [...bad, { e: 'flood' }]).photos).toEqual([]); expect(last(run(off, { t: 'copy', at: 'cloud' }), [...bad, { e: 'flood' }]).photos).toEqual(['cloud']);
    expect(last(run(b, { t: 'fresh', dev: 'laptop' }), bad).photos).toEqual(['laptop', 'drive']);
  });
  it('keeps a visitor away from the devices only in the guest network, or if there is no hole left', () => {
    const b = board({ a: 'phrase' }, { mail: 'a' }, { wifi: { own: false, guest: false }, devs: { phone: { lock: true, fresh: true, sick: false }, laptop: { lock: true, fresh: false, sick: false } } });
    expect(codes(b, [{ e: 'visit' }])).toEqual(['-harmed:laptop']); expect(codes(run(b, { t: 'guest', on: true }), [{ e: 'visit' }])).toEqual(['+guest:']); expect(codes(b, [{ e: 'passer' }])[0]).toBe('-inside:'); expect(codes(run(b, { t: 'wifi' }), [{ e: 'passer' }])).toEqual(['+wifi:']);
  });
  it('shows a post to the circle it was made for', () => {
    const b = (to: 'all' | 'friends' | 'family') => board({ a: 'phrase' }, { mail: 'a' }, { post: { to, shows: ['dates'] } }), told = (to: 'all' | 'friends' | 'family') => codes(b(to), [{ e: 'reader' }, { e: 'contact' }]);
    expect(told('all')).toEqual(['-told:dates', '-told:dates']); expect(told('friends')).toEqual(['+circle:', '-told:dates']); expect(told('family')).toEqual(['+circle:', '+circle:']);
  });
  it('asks an app for no more and no less than it needs', () => {
    const b = board({ a: 'phrase' }, { mail: 'a' }, { apps: { torch: ['contacts'], map: [] } }); expect(codes(b, [{ e: 'app', at: 'torch' }, { e: 'app', at: 'map' }])).toEqual(['-took:contacts', '-idle:map']);
    expect(codes(run(b, { t: 'perm', app: 'torch', perm: 'contacts', on: false }, { t: 'perm', app: 'map', perm: 'place', on: true }), [{ e: 'app', at: 'torch' }, { e: 'app', at: 'map' }])).toEqual(['+modest:torch', '+modest:map']);
  });
  it('does what a false message wants only if the player says so', () => {
    const b = (id: string, say?: 'open' | 'check' | 'report') => board({ a: 'phrase', b: 'phrase' }, { mail: 'a', chat: ['b', { two: true }] }, { mail: [{ id, ...(say ? { say } : {}) }], photos: ['laptop'] }), week: Week = [{ e: 'letters' }];
    for (const id of Object.keys(LETTERS)) for (const say of LETTERS[id].fit) expect(play(b(id, say), week)[0].lines.every((l) => l.ok), `${id} ${say}`).toBe(true);
    expect(last(b('code', 'open'), week).open).toEqual(['chat']); expect(last(b('full', 'open'), week).open).toEqual(['mail']); expect(last(b('parcel', 'open'), week).photos).toEqual([]);
    expect(codes(b('lesson', 'report'), week)).toEqual(['-missed:lesson']); expect(codes(b('friend', 'open'), week)).toEqual(['-paid:friend']); expect(codes(b('secret', 'open'), week)).toEqual(['-trusted:secret']); expect(codes(b('prize'), week)).toEqual(['-waits:prize']);
  });
  it('is over as many passwords as a person can remember', () => {
    const b = board({ a: 'phrase', b: 'phrase', c: 'phrase', d: 'phrase' }, { mail: 'a', chat: 'b', school: 'c', game: 'd' }); expect(headOf(b)).toBe(4); expect(last(b, [{ e: 'busy' }]).out).toEqual(['game']); const m = run(b, { t: 'manager', on: true }); expect(headOf(m)).toBe(1); expect(last(m, [{ e: 'busy' }]).out).toEqual([]);
  });
  it('gives the same result every time and never changes the board', () => { const b = EXAMPLES.usual(), copy = JSON.stringify(b); expect(play(b, WEEKS.usual)).toEqual(play(b, WEEKS.usual)); expect(JSON.stringify(b)).toBe(copy); });
  it('ends badly for the usual home, and well for the safe one', () => { const bad = (b: Board, w: Week) => play(b, w).flatMap((d) => d.lines).filter((l) => !l.ok).map((l) => l.code); expect(bad(EXAMPLES.usual(), WEEKS.usual).length).toBeGreaterThan(8); expect(bad(EXAMPLES.safe(), WEEKS.safe)).toEqual(['leaked']); });
});

describe('changes', () => {
  const code = (b: Board, a: Action) => { const r = apply(b, a); return r.ok ? 'ok' : r.code; }, b = () => three({ drive: 'out', photos: ['laptop'] });
  it('are refused with a reason', () => {
    expect(code(b(), { t: 'key', acc: 'mail', make: 'random' })).toBe('noManager'); expect(code(b(), { t: 'codes', acc: 'mail', on: true })).toBe('noTwo'); expect(code(b(), { t: 'copy', at: 'drive' })).toBe('driveOut'); expect(code(b(), { t: 'copy', at: 'cloud' })).toBe('noCloud'); expect(code(b(), { t: 'wipe', at: 'laptop' })).toBe('last');
    expect(code(b(), { t: 'close', acc: 'mail' })).toBe('base'); expect(code(b(), { t: 'two', acc: 'forum', on: true })).toBe('noAccount'); expect(code(b(), { t: 'tell' })).toBe('already'); expect(code(run(b(), { t: 'manager', on: true }, { t: 'key', acc: 'chat', make: 'random' }), { t: 'manager', on: false })).toBe('needsManager');
  });
  it('sign strangers out only after the password has changed', () => {
    const t = MISSIONS.find((m) => m.id === 'taken')!.start(); expect(code(t, { t: 'out', acc: 'mail' })).toBe('keyFirst'); expect(run(t, { t: 'key', acc: 'mail', make: 'phrase' }).known).toHaveLength(2); // Something on the laptop reads along.
    const clean = run(t, { t: 'clean', dev: 'laptop' }, { t: 'key', acc: 'mail', make: 'phrase' }); expect(clean.known).toEqual(['a']); expect(code(clean, { t: 'out', acc: 'mail' })).toBe('ok');
  });
  it('always give a new key that no other door uses', () => { let x = run(EXAMPLES.usual(), { t: 'manager', on: true }); for (let i = 0; i < 40; i++) { const acc = (['mail', 'chat', 'school', 'cloud', 'game', 'forum'] as Acc[])[i % 6]; x = run(x, { t: 'key', acc, make: i % 2 ? 'random' : 'phrase' }); expect(twins(x, acc)).toEqual([]); expect(KEYS).toContain(x.accs[acc]!.key); expect(x.keys.every((k) => Object.values(x.accs).some((a) => a.key === k.id))).toBe(true); } });
  it('are counted one by one', () => { const f = BRIEFS[0]; expect(changes(f.make(), f.make())).toEqual([]); for (const e of BRIEFS) expect(changes(e.make(), build(e.make(), e.answer)).length, e.id).toBe(e.work); });
});

describe('missions', () => {
  for (const m of MISSIONS) it(`${m.id}: goes wrong at first and well at the end`, () => {
    const b = m.start(), end = finish(b, m); expect(missing(end, m.week, m.needs)).toBeNull(); if (m.steps.some((g) => g.g === 'week' && g.bad)) expect(missing(m.id === 'album' ? build(b, solve(b, m, 0)) : b, m.week, m.needs)).not.toBeNull(); expect(m.week.length).toBeLessThanOrEqual(7);
    let step = 0, x = b; for (let n = 0; n < 60 && step < m.steps.length; n++) { const c = clue(x, m, step); expect(c.c, `${step}`).not.toBe('none'); if (c.c === 'act') { const r = apply(x, c.a); expect(r.ok, JSON.stringify(c.a)).toBe(true); if (r.ok) x = r.board; step = advance(x, m, step, false); } else step = advance(x, m, step, true); } expect(step).toBe(m.steps.length);
    for (const [i, g] of m.steps.entries()) if (g.g === 'do') expect(judge(end, m.week, g.needs).every((f) => f.ok), `${i}`).toBe(true);
  });
  it('bring a step back when its work is undone', () => { const m = MISSIONS.find((x) => x.id === 'bus')!, b = finish(m.start(), m); expect(advance(b, m, 3, false)).toBe(3); expect(advance(build(b, [{ t: 'lock', dev: 'phone', on: false }]), m, 3, false)).toBe(1); });
  it('do not accept a password that the visitor on the laptop has read', () => { const m = MISSIONS.find((x) => x.id === 'taken')!, b = build(m.start(), [{ t: 'tell' }, { t: 'key', acc: 'mail', make: 'phrase' }]); expect(advance(b, m, 0, false)).toBe(1); expect(advance(build(b, [{ t: 'clean', dev: 'laptop' }]), m, 1, false)).toBe(2); });
});
describe('repairs', () => {
  for (const f of FAULTS) it(`${f.id}: fails first, passes after the cure, and needs every part of it`, () => {
    const ok = (l: Action[]) => { try { const b = build(f.make(), l); return f.checks.every((c) => !missing(b, f.week, c.needs)); } catch { return false; } }; expect(ok([])).toBe(false); expect(ok(f.cure)).toBe(true); for (const a of f.cure) expect(ok(f.cure.filter((x) => x !== a)), JSON.stringify(a)).toBe(false);
  });
  it('accept another good way', () => { const good = (id: string, ...l: Action[]) => { const f = FAULTS.find((x) => x.id === id)!, b = build(f.make(), l); return f.checks.every((c) => !missing(b, f.week, c.needs)); }; expect(good('twin', { t: 'key', acc: 'chat', make: 'phrase' })).toBe(false); expect(good('twin', { t: 'manager', on: true }, { t: 'key', acc: 'chat', make: 'random' })).toBe(true); expect(good('plugged', { t: 'fresh', dev: 'laptop' })).toBe(true); expect(good('trip', { t: 'aud', to: 'family' })).toBe(true); expect(good('birthday', { t: 'two', acc: 'chat', on: true })).toBe(true); });
});
describe('exams', () => {
  for (const e of BRIEFS) it(`${e.id}: the answer gets full marks and nothing gets few`, () => { expect(examScore(build(e.make(), e.answer), e, e.par * 0.9)).toMatchObject({ total: 100, grade: 'A' }); expect(examScore(e.make(), e, 10).total).toBeLessThan(60); expect(e.checks.filter((c) => !missing(e.make(), e.week, c.needs)).length).toBeLessThan(e.checks.length / 2); });
  it('take points for needless work and for time', () => { const e = BRIEFS[1], b = build(e.make(), [...e.answer, { t: 'guest', on: true }, { t: 'two', acc: 'school', on: true }, { t: 'codes', acc: 'school', on: true }]); expect(examScore(b, e, 0).total).toBeLessThan(100); expect(examScore(build(e.make(), e.answer), e, e.par * 3).total).toBe(85); });
  it('give stars', () => { expect(stars({ mistakes: 0, hints: 0, seconds: 10, par: 60 })).toBe(3); expect(stars({ mistakes: 3, hints: 0, seconds: 10, par: 60 })).toBe(2); expect(stars({ mistakes: 9, hints: 9, seconds: 999, par: 60 })).toBe(1); });
});
describe('guessing', () => {
  it('takes longer with every digit, letter and word', () => { for (const r of RECIPES) { const [min, max] = LENGTHS[r]; for (let n = min; n < max; n++) expect(bits(r, n + 1)).toBeGreaterThan(bits(r, n)); } });
  it('is over in seconds for six digits, and not in a life for four words', () => { expect(seconds(bits('digits', 6))).toBeCloseTo(5, 3); expect(seconds(bits('name', 1))).toBeLessThan(2); expect(seconds(bits('words', 3)) / 86400).toBeGreaterThan(20); expect(seconds(bits('words', 4)) / YEAR).toBeGreaterThan(500); expect(seconds(bits('letters', 8)) / YEAR).toBeLessThan(100); });
  it('is graded from 0 to 3, never lower for a longer time', () => { let was = 0; for (let x = 0; x < 40; x++) { const g = grade(10 ** (x / 2 - 2)); expect([0, 1, 2, 3]).toContain(g); expect(g).toBeGreaterThanOrEqual(was); was = g; } expect(was).toBe(3); });
  it('is told in a unit that fits', () => { expect(span(0.2).unit).toBe('now'); expect(span(5)).toEqual({ unit: 'sec', n: 5 }); expect(span(7200)).toEqual({ unit: 'hour', n: 2 }); expect(span(579 * YEAR)).toEqual({ unit: 'year', n: 580 }); expect(span(1e9 * YEAR).unit).toBe('ages'); });
  it('draws four different words, the same ones for the same key', () => { const l = Array.from({ length: 40 }, (_, i) => `w${i}`); for (const k of KEYS) { const w = wordsFor(l, k); expect(new Set(w).size).toBe(4); expect(wordsFor(l, k)).toEqual(w); } expect(wordsFor(l, 'a')).not.toEqual(wordsFor(l, 'b')); });
});
it('uses only names that are set aside for examples', () => { for (const l of Object.values(LETTERS)) for (const x of [l.from, l.link]) if (x) expect(x.split('@').at(-1)!.split('/')[0]).toMatch(/\.example$/); });
