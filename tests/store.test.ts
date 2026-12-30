import { beforeEach, describe, expect, it } from 'vitest';
import { asks, calm, clueOf, goalOf, nextOf, today, useGame, wanted } from '../src/store/game';
import { upgradeSave } from '../src/store/save';
import { BRIEFS, EXAMPLES, FAULTS, MISSIONS, WEEKS } from '../src/engine/content';
import { cardsFor, guided, QUESTIONS, TIER_PLAY, TIERS } from '../src/engine/tiers';

const G = () => useGame.getState(), S = () => G().s!, close = () => useGame.setState({ cards: [] });
/** Lets the week pass to its end. */
const pass = () => { G().play(); for (let i = 0; i < 9 && S().run; i++) G().day(); };
const helped = () => { for (let i = 0; i < 80 && S().status === 'play'; i++) { close(); G().showMe(); if (S().run) for (let k = 0; k < 9 && S().run; k++) G().day(); } };
const tierOf = (id: string) => TIERS.find((t) => TIER_PLAY[t].some((p) => p.mode === 'mission' && p.ref === id))!;
beforeEach(() => { G().reset(); G().go('home'); });

describe('missions', () => {
  for (const m of MISSIONS) it(`${m.id}: help leads to the end, with a tier and without`, () => { for (const t of [null, tierOf(m.id)]) { G().start('mission', m.id, t); helped(); expect(S().status, `${t}`).toBe('done'); } expect(G().best[`mission:${m.id}`]).toBeGreaterThan(0); });
  it('move on after the week, and begin the week again after a change', () => {
    G().start('mission', 'keys'); expect(goalOf(S())!.g).toBe('week'); expect(today(S())).toBeNull(); pass(); expect(S().step).toBe(1); expect(today(S())!.open).toContain('mail'); G().act({ t: 'key', acc: 'mail', make: 'phrase' }); expect([S().step, S().at]).toEqual([2, 0]); expect(wanted(S())).toEqual(['acc:chat']); G().undo(); expect(S().step).toBe(1);
    G().act({ t: 'key', acc: 'mail', make: 'phrase' }, { t: 'key', acc: 'chat', make: 'phrase' }); pass(); expect(S().status).toBe('done'); expect(S().stars).toBe(3);
  });
  it('count refused changes only outside of the guided tiers', () => { const wrong = () => G().act({ t: 'codes', acc: 'chat', on: true }); G().start('mission', 'bus', 2); useGame.setState({ ready: true }); G().tick(); expect(wrong()).toBe(false); expect([S().seconds, S().mistakes]).toEqual([0, 0]); expect(G().note!.code).toBe('noTwo'); G().start('mission', 'bus'); useGame.setState({ ready: true }); G().tick(); wrong(); expect([S().seconds, S().mistakes]).toEqual([1, 1]); });
  it('give a hint before the move in a guided tier', () => { G().start('mission', 'keys', 1); close(); pass(); G().showMe(); expect(clueOf(S())).toMatchObject({ c: 'act' }); expect(S().hints).toBe(0); G().showMe(); expect(S().hints).toBe(1); expect(S().step).toBe(2); });
  it('introduce new things once, and ask a question at the end', () => { G().start('mission', 'keys', 1); expect(G().cards).toEqual(cardsFor({ mode: 'mission', ref: 'keys' }, 0)); helped(); expect(asks(S())).toBe(true); G().answer('longer'); expect(asks(S())).toBe(true); G().answer(QUESTIONS.keys.right); expect(asks(S())).toBe(false); expect(nextOf(S())).toEqual({ mode: 'mission', ref: 'words' }); G().start('mission', 'keys', 1); expect(G().cards).toEqual([]); });
});
describe('repairs, exams and the lab', () => {
  for (const f of FAULTS) it(`${f.id}: shows the day on which it goes wrong, and is over after the cure`, () => { G().start('fault', f.id); G().test(); expect(S().status).toBe('play'); const x = S().failed!.find((y) => y)!; if (x.day !== undefined) expect(S().at).toBeGreaterThan(0); G().act(...f.cure); expect(S().failed).toBeUndefined(); G().test(); expect(S().status).toBe('done'); expect(G().best[`fault:${f.id}`]).toBe(3); });
  it('grade an exam once', () => { const e = BRIEFS[0]; G().start('exam', e.id); G().act(...e.answer); G().submit(); expect(S().score!.total).toBeGreaterThan(90); expect(G().act({ t: 'guest', on: true })).toBe(false); });
  it('keep the lab with its week', () => { G().start('lab'); const week = [{ e: 'flood' as const }, null, null, null, null, null, null]; G().plan(week); G().act({ t: 'lock', dev: 'phone', on: true }); G().go('home'); G().start('lab'); expect(S().week).toEqual(week); expect(S().board.devs.phone!.lock).toBe(true); });
  it('let go of an account that was closed', () => { G().start('lab'); useGame.setState({ sel: 'acc:forum' }); G().act({ t: 'close', acc: 'forum' }); expect(G().sel).toBeNull(); });
});
describe('saving', () => {
  it('takes back what it wrote', () => { const lab = { board: EXAMPLES.usual(), week: WEEKS.usual }, s = { lang: 'ar' as const, sound: false, best: { 'mission:keys': 3 }, lab, tier: 2 as const, look: ['doors'], met: ['key' as const] }; expect(upgradeSave(JSON.parse(JSON.stringify(s)))).toEqual(s); expect(upgradeSave({ lab: { board: EXAMPLES.safe(), week: WEEKS.safe } }).lab).not.toBeNull(); });
  it('survives a damaged save', () => { for (const x of [null, 5, 'x', [], { best: 3, tier: 9, look: 'a', met: [1], lab: {} }]) expect(upgradeSave(x)).toEqual({ sound: true, best: {}, lab: null, tier: 0, look: [], met: [] }); const b = EXAMPLES.usual(), lab = (o: object, week: unknown = WEEKS.usual) => upgradeSave({ lab: { board: { ...b, ...o }, week } }).lab; expect(lab({})).not.toBeNull(); for (const o of [{ keys: [] }, { photos: ['moon'] }, { accs: {} }, { devs: {} }, { post: { to: 'all', shows: ['x'] } }, { mail: [{ id: 'x' }] }, { wifi: {} }]) expect(lab(o), JSON.stringify(o)).toBeNull(); expect(lab({}, [])).toBeNull(); expect(lab({}, [{ e: 'x' }, null, null, null, null, null, null])).toBeNull(); });
  it('knows which tiers are guided', () => { G().start('mission', 'vault', 5); expect(calm(S())).toBe(guided(5)); });
});
