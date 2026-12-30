import { useEffect, useState } from 'react';
import { bits, grade, LENGTHS, RECIPES, seconds, wordsFor, YEAR, type Recipe } from '../engine/guess';
import { CIRCLES, ENOUGH, LONG, ROUNDS, type Circle, type Seen } from '../engine/tiers';
import { useGame } from '../store/game';
import { say, spanText } from '../i18n';
import { sfx } from '../audio/audio';
import { Bars, Icon, LangSwitch, useT } from './common';

/** Times are spread by powers of ten, from a tenth of a second to ten million years. */
const FROM = -1, TO = Math.log10(YEAR * 1e7), place = (secs: number) => Math.max(0, Math.min(1, (Math.log10(Math.max(secs, 1e-9)) - FROM) / (TO - FROM))) * 100;
const MARKS = [1, 3600, YEAR, 100 * YEAR, YEAR * 1e6];
const LETTERS = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', NAMES = ['sara2011', 'yacine2009', 'lina2012', 'omar2010', 'nour2013'];
const draw = (from: string, n: number, seed: number) => { let x = 97 + seed * 7919; return Array.from({ length: n }, () => { x = (x * 48271) % 2147483647; return from[x % from.length]; }).join(''); };
const big = (b: number) => { const e = b * Math.log10(2); if (e < 9) return Math.round(2 ** b).toLocaleString('en-US').replace(/,/g, '\u202f'); const p = Math.floor(e); return `${(10 ** (e - p)).toFixed(1)} × 10^${p}`; };
/** How long somebody has to guess. With an aim it is a task of tier 0. The player chooses how a password is built and never types one. */
export function Guess({ aim = false, onSeen }: { aim?: boolean; onSeen?: (x: Seen) => void }) {
  const T = useT(), lang = useGame((s) => s.lang), [r, setR] = useState<Recipe>('digits'), [sizes, setSizes] = useState(() => Object.fromEntries(RECIPES.map((x) => [x, LENGTHS[x][2]])) as Record<Recipe, number>), [own, setOwn] = useState(false), [seed, setSeed] = useState(1), n = sizes[r], [min, max] = LENGTHS[r], known = r === 'words' && own, chance = r !== 'name' && !known, b = known ? 0 : bits(r, n), secs = known ? 0 : seconds(b);
  useEffect(() => { if (!onSeen) return; const t = setTimeout(() => onSeen({ tool: 'guess', secs, chance }), 1100); return () => clearTimeout(t); }, [secs, chance, onSeen]);
  const words = r === 'words' ? (own ? T.famousWords.split(' ').slice(0, n) : wordsFor(T.words.split(' '), `x${seed}`, n)) : [r === 'digits' ? draw('0123456789', n, seed) : r === 'name' ? NAMES[seed % NAMES.length] : draw(LETTERS, n, seed)], label = r === 'name' ? T.ui.nameN : say(lang, r === 'digits' ? T.ui.digitsN : r === 'letters' ? T.ui.lettersN : T.ui.wordsN, { n }), names: Record<Recipe, string> = { digits: T.make.digits, name: T.make.personal, letters: T.make.random, words: T.make.phrase };
  const [m, e] = big(b).split('^');
  return <section className={aim ? 'mt-3' : 'mt-6'}>{!aim && <h2 className="text-2xl">{T.ui.guess}</h2>}<p className="mt-1 max-w-[70ch] leading-relaxed text-mute">{T.ui.guessText}</p>
    <div className="mt-4 grid gap-x-10 gap-y-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"><div className="grid content-start gap-4"><div><h3 className="mb-1.5 text-sm font-semibold text-mute">{T.ui.kindOf}</h3><div className="grid gap-1.5">{RECIPES.map((x) => <button key={x} className="chip min-h-11 justify-start text-start text-[15px]" aria-pressed={r === x} onClick={() => { sfx('key'); setR(x); }}>{x === 'digits' ? say(lang, T.ui.digitsN, { n: sizes.digits }) : x === 'letters' ? say(lang, T.ui.lettersN, { n: sizes.letters }) : x === 'words' ? say(lang, T.ui.wordsN, { n: sizes.words }) : names.name}</button>)}</div></div>
        {max > min && <label className="grid"><span className="flex items-baseline justify-between gap-2 text-sm font-semibold text-mute">{T.ui.length}<span className="text-lg font-bold text-ink">{label}</span></span><input type="range" className="h-9 w-full" min={min} max={max} value={n} aria-valuetext={label} onChange={(ev) => setSizes({ ...sizes, [r]: Number(ev.target.value) })} /></label>}
        {r === 'words' && <div className="grid grid-cols-2 gap-1.5">{[false, true].map((x) => <button key={String(x)} className="chip min-h-11" aria-pressed={own === x} onClick={() => setOwn(x)}>{x ? T.ui.ownWords : T.ui.byChance}</button>)}</div>}</div>
      <div className="grid content-start gap-4 rounded-xl bg-card px-5 py-5"><div className="flex min-h-18 flex-wrap content-start items-start gap-1.5" dir={r === 'words' ? undefined : 'ltr'}>{words.map((w, i) => <span key={i} className="plate px-3 py-1 text-xl font-bold break-all">{w}</span>)}</div>
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="min-w-0 flex-1 basis-48 text-[13px] leading-snug text-mute">{T.ui.example}</p><button className="btn-small" disabled={known} onClick={() => { sfx('paper'); setSeed(seed + 1); }}>{T.ui.drawAgain}</button></div>
        <div role="status" className="border-t border-line pt-3"><p className="text-sm text-mute">{T.ui.average}</p><p className="flex flex-wrap items-center justify-between gap-x-4"><span className="text-3xl leading-tight font-extrabold">{spanText(lang, secs)}</span><Bars n={grade(secs)} /></p>{known && <p className="mt-1 leading-snug font-semibold text-bad">{T.ui.famous}</p>}</div>
        <div aria-hidden><div className="relative h-4 rounded-[3px] bg-wash"><span className={`absolute inset-y-0 start-0 rounded-[3px] transition-[width] duration-300 ${secs >= LONG ? 'bg-ok' : 'bg-door'}`} style={{ width: `${place(secs)}%` }} /><span className="absolute -inset-y-1 w-1 rounded bg-ink" style={{ insetInlineStart: `${place(LONG)}%` }} /></div><div className="relative mt-1 h-9 text-xs leading-tight text-mute">{MARKS.map((x, i) => <span key={x} className={`absolute w-16 text-center ${x === LONG ? 'font-bold text-ink' : ''}`} style={{ insetInlineStart: `calc(${place(x)}% - ${i === MARKS.length - 1 ? 3.2 : 2}rem)` }}>{x === YEAR * 1e6 ? '' : spanText(lang, x)}</span>)}</div></div>
        {aim ? <p className={`font-semibold ${secs >= LONG && chance ? 'text-ok' : 'text-mute'}`}>{T.ui.target}</p> : !known && <p className="flex items-baseline justify-between gap-3 text-[15px]"><span className="text-mute">{T.ui.ways}</span><span dir="ltr" className="font-bold">{m}{e && <sup>{e}</sup>}</span></p>}</div></div>
  </section>;
}
/** One thing after another: who may know it? Why is told after the answer. */
export function Sort({ onSeen }: { onSeen?: (x: Seen) => void }) {
  const T = useT(), lang = useGame((s) => s.lang), [i, setI] = useState(0), [said, setSaid] = useState<Circle | null>(null), [right, setRight] = useState(0), over = i === ROUNDS.length - 1 && said !== null, { id, who } = ROUNDS[i], good = said === who;
  // The answer stays on the screen for a moment before the next task takes its place.
  useEffect(() => { if (!onSeen) return; const t = setTimeout(() => onSeen({ tool: 'sort', right }), 2600); return () => clearTimeout(t); }, [right, onSeen]);
  return <section className="mt-5 rounded-xl bg-card px-5 py-5 sm:px-7"><div className="flex items-start justify-between gap-4"><h3 className="text-2xl leading-tight">{T.round[id][0]}</h3>{(said || i > 0) && <p className="text-sm whitespace-nowrap text-mute tabular-nums">{say(lang, T.ui.round, { n: right, of: i + (said ? 1 : 0) })}</p>}</div>
    <p className="mt-4 text-sm text-mute">{T.ui.sortText}</p><ul className="mt-1.5 grid gap-2 sm:grid-cols-3">{CIRCLES.map((w) => <li key={w}><button className={`min-h-12 w-full rounded-lg border-2 px-2 text-base leading-tight font-semibold ${said && w === who ? 'border-ok bg-ok/10 !opacity-100' : 'border-ink/20 enabled:hover:border-ink disabled:opacity-60'}`} disabled={said !== null} onClick={() => { sfx(w === who ? 'place' : 'error'); setSaid(w); if (w === who) setRight(right + 1); }}>{T.circle[w]}</button></li>)}</ul>
    <div className="mt-3 flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2"><p role="status" className="min-w-0 flex-1 basis-64 leading-relaxed">{said && <><span className={`font-bold ${good ? 'text-ok' : 'text-bad'}`}>{good ? T.ui.yes : T.ui.no}</span> {T.round[id][1]}</>}</p>{said && (right < ENOUGH || !onSeen) && <button className="btn-main" onClick={() => { setSaid(null); if (over) { setI(0); setRight(0); } else setI(i + 1); }}>{over ? T.ui.restartRound : T.ui.another}</button>}</div></section>;
}
export default function Academy() {
  const T = useT(), go = useGame((s) => s.go);
  return <div className="min-h-dvh"><header className="on-door bg-door"><div className="mx-auto flex max-w-5xl items-center gap-3 px-3 py-2 sm:px-6"><button className="icon-btn" aria-label={T.ui.home} onClick={() => go('home')}><Icon n="back" /></button><h1 className="flex-1 text-2xl leading-tight">{T.ui.academy}</h1><LangSwitch bare /></div></header>
    <main className="mx-auto max-w-5xl px-5 pb-6 sm:px-8"><Guess /><h2 className="mt-11 text-2xl">{T.ui.sortText}</h2><Sort />
      <dl className="mt-10 grid gap-x-12 md:grid-cols-2">{T.topics.map(([name, what, trap]) => <div key={name} className="border-t-2 border-line py-5"><dt className="text-lg leading-snug font-bold">{name}</dt><dd className="mt-1 leading-relaxed">{what}</dd><dd className="mt-2 flex gap-2 text-sm leading-relaxed text-mute"><Icon n="warn" className="mt-0.5 size-5 text-bad" />{trap}</dd></div>)}</dl>
      <p className="border-t-2 border-line py-5 text-sm leading-relaxed text-mute">{T.ui.honest}</p>
    </main></div>;
}
