import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import en from '../src/i18n/en';
import ar from '../src/i18n/ar';
import { dicts, foundText, happenText, lineText, listOf, noteText, say, spanText } from '../src/i18n';
import { clueText } from '../src/i18n/clue';
import { BRIEFS, EXAMPLES, FAULTS, MISSIONS, WEEKS } from '../src/engine/content';
import { clue, judge } from '../src/engine/goals';
import { apply } from '../src/engine/board';
import { play } from '../src/engine/sim';
import { ACCS, APPS, AUDS, DETAILS, DEVS, MAKES, PERMS, SAYS, SPOTS } from '../src/engine/parts';
import { LETTERS } from '../src/engine/letters';
import type { Action, Board, Say, Week } from '../src/engine/types';
import { CARDS, CIRCLES, LOOK, QUESTIONS, ROUNDS, TIERS, TOPICS, WATCH } from '../src/engine/tiers';
import { LIST, RATE, YEAR, bits, seconds } from '../src/engine/guess';

const LANGS = ['en', 'ar'] as const, broken = /undefined|NaN|[{}]/;
const flat = (o: object, at = ''): [string, string][] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'string' ? [[`${at}${k}`, v] as [string, string]] : flat(v, `${at}${k}.`)));
const E = new Map(flat(en)), A = new Map(flat(ar)), nums = (s: string) => (s.match(/\d+(?:[.:,]\d+)*/g) ?? []).sort(), ids = (l: { id: string }[]) => l.map((x) => x.id).sort();
const bare = (s: string) => s.replace(/[\u2066-\u2069]/g, ''), same = (a: string[], b: readonly string[], k: string) => expect([...a].sort(), k).toEqual([...b].sort()), read = (f: string) => readFileSync(f, 'utf8');

describe('translations', () => {
  test('have the same keys and the same placeholders', () => { expect([...A.keys()].sort()).toEqual([...E.keys()].sort()); for (const [k, v] of E) if (!k.startsWith('span.')) expect((A.get(k)!.match(/\{\w+\}/g) ?? []).sort(), k).toEqual((v.match(/\{\w+\}/g) ?? []).sort()); });
  test('say lengths of time with the right form of the word', () => {
    for (const l of LANGS) for (const [k, v] of Object.entries(dicts[l].span)) expect([1, l === 'en' ? 2 : 5], k).toContain(v.split('|').length);
    const D = 86400, day = (n: number) => bare(spanText('ar', n * D)); expect([1, 2, 3, 11, 100].map(day)).toEqual(['يوم', 'يومان', '3 أيام', '11 يوما', '100 يوم']); expect([1, 2, 300].map((n) => spanText('en', n * D))).toEqual(['1 day', '2 days', '300 days']); expect(spanText('en', 0.2)).toBe('less than a second');
    for (const l of LANGS) for (let e = -2; e < 40; e += 0.37) expect(bare(spanText(l, 10 ** e))).not.toMatch(broken);
  });
  test('cover every mission, repair, exam, check and thing', () => {
    for (const l of LANGS) {
      const D = dicts[l]; same(Object.keys(D.mission), ids(MISSIONS), 'mission'); same(Object.keys(D.fault), ids(FAULTS), 'fault'); same(Object.keys(D.exam), ids(BRIEFS), 'exam'); same(Object.keys(D.check), [...new Set([...FAULTS, ...BRIEFS].flatMap((x) => x.checks.map((c) => c.id)))], 'check');
      for (const m of MISSIONS) { expect(D.mission[m.id].say.length, m.id).toBe(m.steps.length); expect(D.mission[m.id].why.length, m.id).toBe(m.steps.length); } for (const f of FAULTS) expect(D.fault[f.id].hints.length, f.id).toBe(2);
      same(Object.keys(D.acc), ACCS, 'acc'); same(Object.keys(D.accNote), ACCS, 'accNote'); same(Object.keys(D.dev), DEVS, 'dev'); same(Object.keys(D.spot), SPOTS, 'spot'); same(Object.keys(D.app), APPS, 'app'); same(Object.keys(D.perm), PERMS, 'perm'); same(Object.keys(D.detail), DETAILS, 'detail'); same(Object.keys(D.aud), AUDS, 'aud'); same(Object.keys(D.say), SAYS, 'say'); same(Object.keys(D.make), MAKES, 'make'); same(Object.keys(D.letter), Object.keys(LETTERS), 'letter');
      for (const x of Object.values(LETTERS)) for (const s of x.tells) expect(D.sign[s], s).toBeTruthy(); const w = D.words.split(' '); expect(w.length).toBe(40); expect(new Set(w).size).toBe(40);
    }
  });
  test('explain the ladder: levels, first tasks, cards and questions', () => {
    for (const l of LANGS) { const D = dicts[l]; expect(D.tiers.length).toBe(TIERS.length); expect(D.topics.length).toBe(TOPICS.length); same(Object.keys(D.look), LOOK.map((x) => x.id), 'look'); same(Object.keys(D.watch), WATCH.options, 'watch'); same(Object.keys(D.circle), CIRCLES, 'circle'); same(Object.keys(D.round), ROUNDS.map((r) => r.id), 'round'); same(Object.keys(D.card), CARDS, 'card'); same(Object.keys(D.idea), CARDS, 'idea'); same(Object.keys(D.question), Object.keys(QUESTIONS), 'question'); for (const [k, q] of Object.entries(QUESTIONS)) same(Object.keys(D.question[k].options), q.options, k); }
  });
  test('mention the same numbers in both languages, and the ones the engine works with', () => {
    for (const [k, v] of E) if (!/^(ui\.(digitsN|title|webgl)|words|span)/.test(k)) expect(nums(A.get(k)!), k).toEqual(nums(v)); expect(nums(en.ui.guessText)).toContain(RATE.toLocaleString('en')); expect(nums(en.ui.honest)).toContain(RATE.toLocaleString('en')); expect(nums(en.topics[1][1])).toContain(String(LIST)); expect(Math.round(LIST ** 4 / 1e14) / 10).toBe(3.7); expect(seconds(bits('words', 4)) / YEAR).toBeGreaterThan(100);
  });
  test('explain every message the engine can produce', () => {
    const src = read('src/engine/board.ts'), codes = (f: string) => [...src.matchAll(new RegExp(`\\b${f}\\((.*?)\\)(?=[;: ]|$)`, 'gm'))].flatMap((m) => [...m[1].matchAll(/(?<![=:] )(?<=^|, |\? |: )'(\w+)'/g)].map((x) => x[1])), own = [...read('src/store/game.ts').matchAll(/tell\(false, '(\w+)'/g)].map((m) => m[1]);
    for (const c of [...codes('no'), ...own]) expect(en.err[c], c).toBeTruthy(); const known = new Set([...codes('no'), ...own]); for (const k of Object.keys(en.err)) expect(known.has(k), k).toBe(true); for (const k of Object.keys(en.okay)) expect(src.includes(`'${k}'`) || k.startsWith('said_'), k).toBe(true); for (const s of SAYS) expect(en.okay[`said_${s}`]).toBeTruthy();
    const sim = read('src/engine/sim.ts'), said = (f: string) => [...sim.matchAll(new RegExp(`\\b${f}\\(([^)]*)`, 'g'))].flatMap((m) => [...m[1].matchAll(/'(\w+)'/g)].map((x) => x[1])), lines = new Set([...said('bad'), ...said('enter'), ...said('harm'), 'harmed', 'stillIn', 'cameBack', 'paid', 'trusted', 'missed', 'alone', 'gaveCode', 'gaveKey', 'watched', 'oldKey']); for (const x of ['code', 'key', 'fine', 'money', ...DEVS, 'mail']) lines.delete(x);
    same(Object.keys(en.bad), [...lines], 'bad'); const good = new Set(said('good')); good.add('manager').add('remember'); same(Object.keys(en.good), [...good], 'good');
  });
  test('put every week, message and failed check into words without a gap', () => {
    const seen = new Set<string>(), check = (s: string, k: string) => { expect(bare(s), k).not.toMatch(broken); expect(s.length, k).toBeGreaterThan(8); };
    /** The board at the beginning, and after every change of the way to a solution */
    const way = (b: Board, l: Action[]) => l.reduce((all, a) => { const r = apply(all.at(-1)!, a); return r.ok ? [...all, r.board] : all; }, [b]), told = (id: string, w: string) => ({ ...MISSIONS.find((m) => m.id === 'letters')!.start(), mail: [{ id, say: w as Say }] });
    const weeks = [...MISSIONS.map((m) => ({ l: way(m.start(), m.steps.flatMap((g) => (g.g === 'do' ? g.do : []))), w: m.week })), ...FAULTS.map((f) => ({ l: way(f.make(), f.cure), w: f.week })), ...BRIEFS.map((e) => ({ l: way(e.make(), e.answer), w: e.week })), { l: [EXAMPLES.usual()], w: WEEKS.usual }, { l: [EXAMPLES.safe()], w: WEEKS.safe }, { l: Object.keys(LETTERS).flatMap((id) => SAYS.map((x) => told(id, x))), w: [{ e: 'letters' }] as Week }, { l: [EXAMPLES.usual()], w: [{ e: 'broken', at: 'laptop' }, { e: 'broken', at: 'phone' }, { e: 'contact' }] as Week }, { l: [{ ...MISSIONS.find((m) => m.id === 'letters')!.start(), apps: { map: [] } }], w: [{ e: 'busy' }, { e: 'app', at: 'map' }] as Week }];
    for (const { l: boards, w } of weeks) for (const b of boards) for (const d of play(b, w)) for (const l of LANGS) { if (d.h) check(happenText(l, d.h), d.h.e); for (const x of d.lines) { check(lineText(l, x), x.code); seen.add(x.code); } }
    expect([...Object.keys(en.bad), ...Object.keys(en.good)].filter((c) => !seen.has(c)).sort()).toEqual([]);
    for (const x of [...FAULTS, ...BRIEFS]) for (const c of x.checks) for (const f of judge(x.make(), x.week, c.needs)) if (!f.ok) for (const l of LANGS) check(foundText(l, f), `${x.id} ${c.id}`);
    let n = 0; for (const x of [...FAULTS.map((f) => ({ b: f.make(), l: f.cure })), ...BRIEFS.map((e) => ({ b: e.make(), l: e.answer }))]) { let b = x.b; for (const a of x.l) { const r = apply(b, a); if (r.ok) { for (const l of LANGS) check(noteText(l, true, r.code, r.p), r.code); b = r.board; n++; } } } expect(n).toBeGreaterThan(25);
    const t = MISSIONS.find((m) => m.id === 'taken')!.start(), r = apply(t, { t: 'out', acc: 'mail' }); expect(r.ok).toBe(false); expect(bare(noteText('en', false, r.code, r.p))).toMatch(/^Mailbox: /);
  });
  test('put every move of the help into a sentence without a gap', () => {
    const used = new Set<string>(); for (const m of MISSIONS) { let b = m.start(); m.steps.forEach((_, i) => { for (let n = 0; n < 20; n++) { const c = clue(b, m, i); if (c.c === 'none') break; for (const l of LANGS) { const s = bare(clueText(l, c)); expect(s, `${m.id} ${i}`).not.toMatch(broken); expect(s.length).toBeGreaterThan(20); } used.add(c.c === 'act' ? (c.a.t === 'key' && c.a.make === 'random' ? 'random' : c.a.t) : 'week'); if (c.c === 'week') break; const r = apply(b, c.a); if (!r.ok) break; b = r.board; } }); }
    same([...used], Object.keys(en.clue), 'clue');
  });
  test('join names as each language does', () => { expect(listOf('en', ['a', 'b', 'c'])).toBe('a, b and c'); expect(listOf('ar', ['البريد', 'اللعبة'])).toBe('البريد واللعبة'); expect(say('ar', '{v}', { v: 4 })).toBe('\u20664\u2069'); });
  test('put at most one vowel mark on an Arabic letter, and use no Latin comma or question mark', () => { for (const [k, v] of A) { expect(v, k).not.toMatch(/[\u064b-\u0652]{2}/); expect(v, k).not.toMatch(/[\u0600-\u06ff]\s?[,;?]/); } });
  test('have no empty text and no text that was left in English', () => { for (const [k, v] of A) { expect(v.trim(), k).toBeTruthy(); expect(v, k).toMatch(/[\u0600-\u06ff]/); } });
  test('accuse no real company', () => { for (const [k, v] of E) expect(v, k).not.toMatch(/google|facebook|whatsapp|instagram|tiktok|microsoft|apple|gmail|netflix|paypal|amazon|telegram|snapchat|youtube|roblox|fortnite/i); });
});
