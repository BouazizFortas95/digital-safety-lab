import { describe, expect, it } from 'vitest';
import { BRIEFS, FAULTS, MISSIONS } from '../src/engine/content';
import { cabinet, CARDS, cardsFor, changesOf, CIRCLES, ENOUGH, evening, FILM, guided, LONG, LOOK, LOSER, newCards, nextIn, offers, passed, progress, QUESTIONS, ROUNDS, TIER_PLAY, TIER_TOPICS, TIERS, toolOf, topicFor, TOPICS, WATCH } from '../src/engine/tiers';
import { twins } from '../src/engine/parts';
import { play } from '../src/engine/sim';
import { bits, LENGTHS, seconds } from '../src/engine/guess';

const all = TIERS.flatMap((t) => TIER_PLAY[t].map((p) => ({ t, ...p }))), best = (t: 1 | 2 | 3 | 4 | 5) => Object.fromEntries(TIER_PLAY[t].filter((p) => p.mode !== 'lab').map((p) => [`${p.mode}:${p.ref}`, 100]));
describe('the ladder', () => {
  it('holds every job exactly once', () => { for (const [mode, l] of [['mission', MISSIONS], ['fault', FAULTS], ['exam', BRIEFS]] as const) for (const { id } of l) expect(all.filter((p) => p.mode === mode && p.ref === id).length, id).toBe(1); expect(all.length).toBe(MISSIONS.length + FAULTS.length + BRIEFS.length + 1); });
  it('never hides a tool that a job needs', () => { for (const p of all) for (const a of changesOf(p)) { const tool = toolOf(a); if (tool) expect(offers({ tier: p.t, strict: true }, tool), `${p.t} ${p.ref} ${tool}`).toBe(true); } });
  it('shows more with every tier, and everything outside of it', () => { for (const x of ['two', 'photos', 'manager'] as const) { let was = false; for (const tier of TIERS) { const now = offers({ tier, strict: true }, x); expect(!was || now).toBe(true); was = now; } expect(offers({ tier: 1, strict: false }, x)).toBe(true); expect(offers({ tier: null, strict: true }, x)).toBe(true); } });
  it('introduces every new thing once, at a step that exists', () => { const l = TIERS.flatMap(newCards); expect([...l].sort()).toEqual([...CARDS].sort()); for (const m of MISSIONS) for (let i = m.steps.length; i < 12; i++) expect(cardsFor({ mode: 'mission', ref: m.id }, i)).toEqual([]); });
  it('explains with subjects that exist, and never in a repair', () => { for (const t of TIERS) for (const x of TIER_TOPICS[t]) expect(TOPICS).toContain(x); expect(new Set(TIERS.flatMap((t) => TIER_TOPICS[t])).size).toBe(TOPICS.length); for (const m of MISSIONS) m.steps.forEach((_, i) => expect(topicFor({ mode: 'mission', ref: m.id }, i)).toBeDefined()); expect(topicFor({ mode: 'fault', ref: 'twin' }, 0)).toBeUndefined(); });
  it('asks a question with one right answer after each mission', () => { expect(Object.keys(QUESTIONS).sort()).toEqual(MISSIONS.map((m) => m.id).sort()); for (const q of Object.values(QUESTIONS)) { expect(q.options).toHaveLength(3); expect(q.options).toContain(q.right); } expect(new Set(Object.values(QUESTIONS).map((q) => q.options.indexOf(q.right))).size).toBe(3); });
  it('measures progress by the results themselves', () => { expect(guided(0) && guided(4)).toBe(true); expect(guided(5) || guided(null)).toBe(false); for (const t of [1, 2, 3, 4, 5] as const) { expect(passed(t, {}, [])).toBe(false); expect(passed(t, best(t), [])).toBe(true); } expect(progress(5, { 'exam:club': 59 }, []).n).toBe(0); expect(progress(5, { 'exam:club': 60 }, []).n).toBe(1); expect(passed(0, {}, LOOK.map((l) => l.id))).toBe(true); });
  it('leads from one job to the next', () => { expect(nextIn(1, { mode: 'mission', ref: 'keys' })).toEqual({ mode: 'mission', ref: 'words' }); expect(nextIn(1, { mode: 'mission', ref: 'words' })).toBeUndefined(); });
});
describe('the first look', () => {
  const ok = (id: string, s: Parameters<(typeof LOOK)[0]['ok']>[0]) => LOOK.find((l) => l.id === id)!.ok(s);
  it('wants exactly the doors that the lost key opens', () => { const l = twins(cabinet(), LOSER); expect(l.length).toBe(2); expect(ok('doors', { tool: 'doors', picked: l })).toBe(true); expect(ok('doors', { tool: 'doors', picked: [l[0]] })).toBe(false); expect(ok('doors', { tool: 'doors', picked: [...l, 'chat'] })).toBe(false); });
  it('wants a password that lasts, and it can be made', () => { expect(seconds(bits('words', LENGTHS.words[1]))).toBeGreaterThan(LONG); expect(seconds(bits('words', LENGTHS.words[2]))).toBeLessThan(LONG); expect(ok('guess', { tool: 'guess', secs: LONG * 2, chance: true })).toBe(true); });
  it('can be sorted, with every circle used', () => { expect(new Set(ROUNDS.map((r) => r.who)).size).toBe(CIRCLES.length); expect(ENOUGH).toBeLessThan(ROUNDS.length); });
  it('shows a week in which the copy is what saves the photos', () => { const d = play(evening(), FILM)[1]; expect(d.gone).toEqual(['phone']); expect(d.photos).toEqual(['cloud']); expect(play({ ...evening(), photos: ['phone'] }, FILM)[1].photos).toEqual([]); expect(WATCH.options).toContain(WATCH.right); });
});
