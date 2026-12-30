import { useEffect, useRef } from 'react';
import type { Board, Happening, Week } from '../engine/types';
import type { Day } from '../engine/sim';
import { APPS, open } from '../engine/parts';
import { daysOf, goalOf, PACE, useGame } from '../store/game';
import { dicts, happenText, lineText, listOf, nameOf, say, type Lang } from '../i18n';
import { EVENT, THING } from './symbols';
import { Alarm } from './Panel';
import { Icon, Sign, useT } from './common';

const fine = (d: Day) => d.lines.every((l) => l.ok);
const eventName = (lang: Lang, h: Happening) => `${dicts[lang].happen[h.e][0]}${'at' in h ? `: ${nameOf(lang, h.e === 'app' ? 'app' : h.e === 'leak' || h.e === 'guess' ? 'acc' : 'dev', h.at)}` : ''}`;
/** Lets the days pass one after another, as long as nothing else has to be read. */
function useClock() {
  const { s, ready, day, cards, topic } = useGame(), run = !!s?.run && ready && !cards.length && !topic, at = s?.at ?? 0;
  useEffect(() => { if (!run || !s) return; const was = at ? daysOf(s)[at - 1] : null, t = setTimeout(day, !was ? 500 : was.h || was.lines.length ? PACE.full : PACE.quiet); return () => clearTimeout(t); }, [run, at]);
}
/** Seven days in a row. What a day brings can only be seen once it has come, except in the free lab, where the player makes it up. */
export function WeekBand() {
  useClock(); const T = useT(), { s, lang, play, day, rewind, set } = useGame(); if (!s) return null;
  const days = daysOf(s), over = s.status !== 'play', due = goalOf(s)?.g === 'week' && !s.run, lab = s.mode === 'lab', look = (i: number) => { set({ tab: 'week' }); setTimeout(() => document.querySelector(`[data-day="${i}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 30); };
  return <section aria-label={T.ui.week} className="flex items-center gap-2 border-t border-line bg-card px-2 py-2 [grid-area:week] sm:gap-3 sm:px-3">
    <button className={`grid size-12 shrink-0 place-items-center rounded-full transition-colors disabled:opacity-40 sm:size-14 ${due ? 'bg-want text-ink shadow-[0_0_0_5px_var(--color-warm)]' : 'bg-ink text-white hover:bg-[#1d5267]'}`} disabled={over} aria-label={s.run ? T.ui.pause : T.ui.play} title={s.run ? T.ui.pause : T.ui.play} onClick={() => (s.run ? useGame.setState({ s: { ...s, run: false } }) : play())}><Icon n={s.run ? 'pause' : 'play'} className="size-7 fill-current" /></button>
    <ol className="flex min-w-0 flex-1 gap-1 sm:gap-1.5">{days.map((d, i) => { const past = i < s.at, now = i === s.at - 1, h = past || lab ? s.week[i] : null, ok = fine(d), name = !past && !lab ? T.ui.notYetDay : h ? eventName(lang, h) : T.ui.quietDay; return <li key={i} className="@container min-w-0 flex-1"><button className={`relative flex h-13 w-full items-center justify-center gap-1.5 rounded-lg px-1 leading-tight @[96px]:justify-start @[96px]:px-2 ${past ? (ok ? 'bg-[#dff3ea]' : 'bg-want') : 'border-2 border-dashed border-line text-mute'} ${now ? 'shadow-[inset_0_-4px_0_var(--color-ink)]' : ''}`} onClick={() => look(i)} aria-label={`${say(lang, T.ui.day, { n: i + 1 })}: ${name}${past ? `. ${d.lines.length ? (ok ? T.ui.held : T.ui.broke) : ''}` : ''}`} title={name}>
      <span className="absolute start-1 top-0.5 text-[11px] font-semibold tabular-nums @[96px]:hidden">{i + 1}</span>{h ? <Sign d={EVENT[h.e]} className="mt-2 size-6 @[96px]:mt-0 @[96px]:size-5 @[120px]:size-6" /> : <span className="mt-2 text-lg font-bold @[96px]:mt-0" aria-hidden>{past || lab ? '–' : '?'}</span>}
      <span className="hidden min-w-0 text-start @[96px]:block"><span className="block text-xs">{say(lang, T.ui.day, { n: i + 1 })}</span><span className="line-clamp-2 text-xs leading-[1.15] font-semibold 2xl:text-[13px]">{past || lab ? (h ? T.happen[h.e][0] : T.ui.nothing) : ''}</span></span>
      {past && d.lines.length > 0 && <span className={`absolute -end-1 -top-1.5 grid size-5 place-items-center rounded-full text-white ${ok ? 'bg-ok' : 'bg-bad'}`}><Icon n={ok ? 'check' : 'close'} className="size-3.5 [stroke-width:3]" /></span>}</button></li>; })}</ol>
    <div className="flex shrink-0"><button className="day-btn max-sm:hidden" disabled={over || s.at >= days.length || s.run} aria-label={T.ui.nextDay} title={T.ui.nextDay} onClick={() => { set({ tab: 'week' }); day(); }}><Icon n="ahead" className="size-5 fill-current" /></button><button className="day-btn" disabled={over || !s.at} aria-label={T.ui.rewind} title={T.ui.rewind} onClick={rewind}><Icon n="first" className="size-5 fill-current" /></button></div>
  </section>;
}
/** Everything that can happen in this home, for the week that the player makes up */
const choices = (b: Board): Happening[] => {
  const devs = Object.keys(b.devs) as 'phone'[], accs = open(b);
  return [...accs.map((at) => ({ e: 'leak' as const, at })), ...accs.map((at) => ({ e: 'guess' as const, at })), ...devs.map((at) => ({ e: 'lost' as const, at })), ...devs.map((at) => ({ e: 'broken' as const, at })), ...devs.map((at) => ({ e: 'bad' as const, at })), ...APPS.filter((k) => b.apps[k]).map((at) => ({ e: 'app' as const, at })),
    ...([...(b.wifi ? ['visit', 'passer'] : []), ...(b.post ? ['reader', 'contact'] : []), ...(b.mail.length ? ['letters'] : []), 'busy', 'back', ...(b.told !== null ? ['beg'] : []), 'flood'] as 'busy'[]).map((e) => ({ e }))];
};
/** The report: what each day brought, what held and what did not. */
export function WeekPanel() {
  const T = useT(), { s, lang, past, plan } = useGame(), end = useRef<HTMLLIElement>(null), at = s?.at ?? 0; useEffect(() => { end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [at]); if (!s) return null;
  const days = daysOf(s), last = at ? days[at - 1] : null, lab = s.mode === 'lab', put = (i: number, v: string) => plan(s.week.map((h, k) => (k === i ? (v ? (JSON.parse(v) as Happening) : null) : h)) as Week), list = lab ? choices(s.board) : [], names = (l: string[]) => listOf(lang, l.map((a) => T.acc[a]));
  return <div className="grid gap-3 px-4 py-4"><div><h2 className="text-lg leading-tight">{T.ui.week}</h2><p className="mt-0.5 text-sm leading-snug text-mute">{at ? T.ui.weekHint : past.length ? T.ui.changed : lab ? T.ui.weekHint : T.ui.weekEmpty}</p></div>
    {last && (last.open.length > 0 || last.out.length > 0) && <div className="grid gap-1.5">{last.open.length > 0 && <Alarm>{T.ui.strangersIn}: {names(last.open)}</Alarm>}{last.out.length > 0 && <Alarm>{T.ui.lockedOut}: {names(last.out)}</Alarm>}</div>}
    <ol className="grid">{days.map((d, i) => { const seen = i < at, h = s.week[i]; if (!seen && !lab) return null; return <li key={i} data-day={i} ref={i === at - 1 ? end : undefined} className="border-t border-line py-3 first:border-t-0 first:pt-0">
      <div className="flex items-start gap-3">{seen && h ? <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${fine(d) ? 'bg-[#dff3ea]' : 'bg-want'}`}><Sign d={EVENT[h.e]} /></span> : <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-wash font-bold text-mute tabular-nums">{i + 1}</span>}
        <div className="min-w-0 flex-1"><h3 className="text-sm font-semibold text-mute">{say(lang, T.ui.day, { n: i + 1 })}</h3>{lab && <select className="slot mt-0.5 w-full" aria-label={`${say(lang, T.ui.day, { n: i + 1 })}: ${T.ui.plan}`} value={h ? JSON.stringify(h) : ''} onChange={(e) => put(i, e.target.value)}><option value="">{T.ui.nothing}</option>{(h && !list.some((x) => JSON.stringify(x) === JSON.stringify(h)) ? [h, ...list] : list).map((x) => <option key={JSON.stringify(x)} value={JSON.stringify(x)}>{eventName(lang, x)}</option>)}</select>}
          {seen && <p className={`leading-snug ${lab ? 'mt-1.5 text-[15px]' : 'font-semibold'}`}>{h ? happenText(lang, h) : T.ui.quietDay}</p>}
          {seen && d.lines.length > 0 && <ul className="mt-2 grid gap-1.5 text-[15px] leading-snug">{d.lines.map((l, k) => <li key={k} className="flex gap-2"><Icon n={l.ok ? 'check' : 'warn'} className={`mt-0.5 size-4.5 ${l.ok ? 'text-ok' : 'text-bad'}`} /><span className={l.ok ? '' : 'font-semibold text-bad'}><span className="sr-only">{l.ok ? T.ui.held : T.ui.broke}: </span>{lineText(lang, l)}</span></li>)}</ul>}</div></div></li>; })}</ol>
    {at === days.length && !last?.open.length && !last?.out.length && open(s.board).length > 0 && <p className="flex items-center gap-2 rounded-lg bg-[#dff3ea] px-3 py-2 font-semibold text-ok"><Sign d={THING.lock} className="size-5" />{T.ui.noTrouble}</p>}
  </div>;
}
