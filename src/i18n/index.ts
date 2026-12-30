import en, { type Dict } from './en';
import ar from './ar';
import type { Happening, Params } from '../engine/types';
import type { Line } from '../engine/sim';
import type { Found } from '../engine/goals';
import { span } from '../engine/guess';

export type Lang = 'en' | 'ar';
export const dicts: Record<Lang, Dict> = { en, ar };
export const fill = (s: string, p: Params = {}) => s.replace(/\{(\w+)\}/g, (m, k) => (k in p ? String(p[k]) : m));
/**
 * Unicode isolates keep numbers and Latin names in one piece inside Arabic sentences. The direction is stated, not
 * guessed (U+2068), because the guess skips nested isolates.
 */
const iso = (lang: Lang, v: string | number) => (lang === 'ar' ? `${/[\u0600-\u06ff]/.test(String(v)) ? '\u2067' : '\u2066'}${v}\u2069` : String(v));
export const say = (lang: Lang, s: string, p: Params = {}) => fill(s, Object.fromEntries(Object.entries(p).map(([k, v]) => [k, iso(lang, v)])));

const FORMS = { en: ['one', 'other'], ar: ['one', 'two', 'few', 'many', 'other'] }, rules = { en: new Intl.PluralRules('en'), ar: new Intl.PluralRules('ar') };
/** A length of time in words: "3 days", «يومان» */
export function spanText(lang: Lang, secs: number): string {
  const { unit, n } = span(secs), forms = dicts[lang].span[unit].split('|'); return say(lang, forms[FORMS[lang].indexOf(rules[lang].select(n))] ?? forms[0], { n: n.toLocaleString('en-US').replace(/,/g, '\u202f') });
}

type Names = 'acc' | 'dev' | 'spot' | 'app' | 'perm' | 'detail' | 'letter';
/** What a line of the report is about. Everything that is not named here is about accounts. */
const ABOUT: Record<string, Names> = { told: 'detail', took: 'perm', seen: 'dev', harmed: 'dev', gaveFile: 'dev', locked: 'dev', fresh: 'dev', empty: 'dev', gone: 'spot', copy: 'spot', idle: 'app', modest: 'app', sorted: 'letter', waits: 'letter', missed: 'letter', alone: 'letter', paid: 'letter', trusted: 'letter' };
export const nameOf = (lang: Lang, kind: Names, id: string): string => (kind === 'letter' ? (lang === 'ar' ? `«${dicts.ar.letter[id].head}»` : `“${dicts.en.letter[id].head}”`) : dicts[lang][kind][id]);
/** "Mailbox, Chat and Game" */
export function listOf(lang: Lang, names: string[]): string {
  if (lang === 'ar') return names.join(' و'); return names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}
const about = (lang: Lang, kind: Names, at: string[]) => ({ list: listOf(lang, at.map((x) => nameOf(lang, kind, x))) });
export const lineText = (lang: Lang, l: Line) => say(lang, dicts[lang][l.ok ? 'good' : 'bad'][l.code], about(lang, ABOUT[l.code] ?? 'acc', l.at));
export const happenText = (lang: Lang, h: Happening) => say(lang, dicts[lang].happen[h.e][1], 'at' in h ? { at: nameOf(lang, h.e === 'app' ? 'app' : h.e === 'leak' || h.e === 'guess' ? 'acc' : 'dev', h.at) } : {});
/** The message after a change, with the names of what it is about */
export const noteText = (lang: Lang, ok: boolean, code: string, p: Params) => say(lang, dicts[lang][ok ? 'okay' : 'err'][code], Object.fromEntries(Object.entries(p).map(([k, v]) => [k, k === 'aud' ? dicts[lang].aud[v] : nameOf(lang, (k === 'from' ? 'acc' : k) as Names, String(v))])));
/** Why something that should hold does not: the day on which it went wrong, or the setting that is missing. */
export function foundText(lang: Lang, f: Found): string {
  const F = dicts[lang].found; if (f.code && f.day !== undefined) return fill(F.day, { day: iso(lang, f.day + 1), what: lineText(lang, { ok: false, code: f.code, at: f.at }) });
  return say(lang, F[f.need.n], about(lang, f.need.n === 'mail' ? 'letter' : f.need.n === 'app' ? 'app' : 'acc', f.at));
}
