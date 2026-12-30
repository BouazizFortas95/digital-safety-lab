import { lazy, Suspense, useEffect, useState } from 'react';
import { useGame, type Mode } from '../store/game';
import { BRIEFS, EXAMPLES, FAULTS, MISSIONS, WEEKS } from '../engine/content';
import { weekOf } from '../engine/goals';
import { say } from '../i18n';
import { sfx } from '../audio/audio';
import { passed, TIERS } from '../engine/tiers';
import { Ladder } from './Ladder';
import { Icon, LangSwitch, Modal, SoundSwitch, Stars, useT } from './common';

const Scene = lazy(() => document.fonts.load('600 24px "Fustat Variable"').catch(() => undefined).then(() => import('../scene/Scene')));
/** The five ways to play as locker doors */
function Lockers() {
  const T = useT(), { go, start, best } = useGame(), count = (m: Mode, of: number) => { const n = Object.keys(best).filter((k) => k.startsWith(m + ':')).length; return n ? `${n}/${of}` : ''; };
  const list: [string, string, string, () => void][] = [[T.ui.missions, T.ui.missionsText, count('mission', MISSIONS.length), () => go('list', 'mission')], [T.ui.faults, T.ui.faultsText, count('fault', FAULTS.length), () => go('list', 'fault')], [T.ui.exam, T.ui.examText, count('exam', BRIEFS.length), () => go('list', 'exam')], [T.ui.lab, T.ui.labText, '', () => start('lab')], [T.ui.academy, T.ui.academyText, '', () => go('academy')]];
  return <nav className="lockers" data-bars>{list.map(([name, text, note, run]) => <div key={name} className="bay grid"><button className="locker flex flex-col px-3 py-3 lg:pb-4" onClick={() => { sfx('door'); run(); }}>
    <span className="plate flex w-full items-baseline justify-between gap-2 px-3 py-1"><span className="text-xl leading-snug font-bold">{name}</span>{note && <span className="font-semibold" dir="ltr">{note}</span>}</span><span className="px-1 pt-2 text-[15px] leading-snug lg:pb-4">{text}</span><span className="slits mt-auto w-1/2 self-center max-lg:hidden" aria-hidden /></button></div>)}</nav>;
}
/** The same week in two homes, one after the other: first an ordinary one, then one that is well protected. Then the picture rests. */
const FILMS = [{ board: EXAMPLES.usual(), text: 'labUsual' }, { board: EXAMPLES.safe(), text: 'labSafe' }] as const;
function useFilm() {
  const ready = useGame((s) => s.ready), still = matchMedia('(prefers-reduced-motion: reduce)').matches, [[k, at], set] = useState<[0 | 1, number]>([0, still ? 2 : 0]), days = weekOf(FILMS[k].board, WEEKS.usual), over = still || (k === 1 && at === days.length);
  useEffect(() => { if (!ready || over) return; const t = setTimeout(() => set(at === days.length ? [1, 0] : [k, at + 1]), at === 0 ? 2600 : at === days.length ? 4000 : 2300); return () => clearTimeout(t); }, [ready, over, k, at, days.length]);
  return { board: FILMS[k].board, day: at ? days[at - 1] : null, at, text: FILMS[k].text };
}
export function Home() {
  const T = useT(), { best, look, reset, ready, set, go, lang } = useGame(), [ask, setAsk] = useState(false), { board, day, at, text } = useFilm();
  return <main className="relative grid min-h-dvh grid-rows-[auto_auto_auto_auto] content-start bg-air lg:h-dvh lg:grid-rows-[1fr_auto] lg:overflow-hidden">
    <div className="relative min-h-0 max-lg:order-2 max-lg:h-[42dvh] max-lg:min-h-64 lg:absolute lg:inset-0" aria-hidden dir="ltr"><Suspense fallback={null}><div className="absolute inset-0"><Scene board={board} day={day} demo /></div></Suspense>{!ready && <span className="absolute inset-0 m-auto size-8 animate-spin rounded-full border-4 border-ink/20 border-t-use" />}</div>
    <header data-head className="relative z-10 flex flex-wrap items-start justify-between gap-x-10 gap-y-4 px-4 pt-3 max-lg:order-1 sm:px-6 lg:absolute lg:inset-x-0 lg:top-0 lg:flex-nowrap lg:px-10 lg:pt-6">
      <div className="max-w-2xl"><h1 className="text-[2.2rem] leading-[1.1] font-extrabold tracking-tight sm:text-5xl lg:text-6xl rtl:leading-[1.3] rtl:tracking-normal">{T.ui.title}</h1><p className="mt-2 max-w-[46ch] text-[15px] leading-relaxed lg:text-lg lg:leading-relaxed">{T.ui.subtitle}</p>
        <div className="-ms-1 mt-2 flex items-center gap-1.5"><LangSwitch bare /><SoundSwitch />{(Object.keys(best).length > 0 || look.length > 0) && <button className="ms-2 text-sm underline underline-offset-4" onClick={() => setAsk(true)}>{T.ui.reset}</button>}</div></div>
      <section className="w-full shrink-0 lg:w-[31rem]"><Ladder at={TIERS.find((t) => !passed(t, best, look)) ?? 5} onPick={(tier) => { set({ tier }); go('tiers'); }}><div className="px-1 pb-1.5"><h2 className="text-lg leading-tight">{T.ui.levels}</h2><p className="text-sm leading-snug text-white/85">{T.ui.levelsText}</p></div></Ladder></section>
    </header>
    <div className="relative z-10 px-3 pb-3 max-lg:order-3 max-lg:pt-2 sm:px-6 lg:row-start-2 lg:px-10 lg:pb-6"><p className="mb-2 text-sm font-semibold max-lg:text-center" aria-hidden>{T.ui[text]}{at > 0 && `${lang === 'ar' ? '،' : ','} ${say(lang, T.ui.day, { n: at })}`}</p><Lockers /></div>
    {ask && <Modal title={T.ui.reset} onClose={() => setAsk(false)}><p className="leading-relaxed text-mute">{T.ui.resetAsk}</p><div className="mt-5 flex justify-end gap-2"><button className="btn" onClick={() => setAsk(false)}>{T.ui.cancel}</button><button className="btn-main" onClick={() => { reset(); setAsk(false); }}>{T.ui.eraseAll}</button></div></Modal>}
  </main>;
}

/** The missions as a column of lockers. A finished one has its key hung on the door. */
function Course() {
  const T = useT(), { start, best } = useGame();
  return <ol className="mt-5 mb-8 overflow-hidden rounded-xl bg-card">{MISSIONS.map((m, i) => { const n = best[`mission:${m.id}`], done = n !== undefined; return <li key={m.id}><button className="group grid w-full grid-cols-[4.5rem_1fr] items-stretch text-start sm:grid-cols-[6rem_1fr]" onClick={() => start('mission', m.id)}>
    <span className="grid content-center justify-items-center gap-1.5 bg-door py-2 shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.35),inset_0_-2px_0_var(--color-deep)]"><span className={`plate grid h-9 min-w-11 place-items-center px-2 text-lg font-bold tabular-nums ${done ? '!bg-ink text-white' : ''}`}>{done ? <Icon n="check" className="size-6" /> : i + 1}</span><span className="slits w-9 !h-[11px]" aria-hidden /></span>
    <span className={`grid min-w-0 grid-cols-[1fr_auto] items-center gap-x-4 px-4 py-3.5 group-hover:bg-rose sm:px-6 ${i ? 'border-t border-line' : ''}`}><span className="text-lg leading-snug font-bold">{T.mission[m.id].name}</span>{done && <Stars n={n} />}<span className="col-span-2 mt-0.5 leading-snug text-mute">{T.mission[m.id].text}</span></span></button></li>; })}</ol>;
}
export function List() {
  const T = useT(), { list, go, start, best } = useGame(), items = list === 'fault' ? FAULTS.map((f) => ({ id: f.id, name: T.fault[f.id].name, text: T.fault[f.id].say, par: 0 })) : BRIEFS.map((b) => ({ id: b.id, ...T.exam[b.id], par: b.par }));
  return <div className="min-h-dvh"><header className="on-door bg-door"><div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2"><button className="icon-btn" aria-label={T.ui.home} onClick={() => go('home')}><Icon n="back" /></button><h1 className="text-2xl leading-tight">{list === 'mission' ? T.ui.missions : list === 'fault' ? T.ui.faults : T.ui.exam}</h1></div></header>
    <main className="mx-auto max-w-3xl px-3 sm:px-4">{list === 'mission' ? <Course /> : <ul className="mt-5 mb-8 overflow-hidden rounded-xl bg-card">{items.map((x, i) => { const b = best[`${list}:${x.id}`], ok = list === 'exam' ? (b ?? 0) >= 60 : b !== undefined; return <li key={x.id} className={i ? 'border-t border-line' : ''}><button className="flex w-full items-center gap-4 px-4 py-4 text-start hover:bg-rose sm:gap-5 sm:px-6" onClick={() => start(list, x.id)}>
      <span className={`grid size-9 shrink-0 place-items-center rounded-full ${ok ? 'bg-want' : 'border-2 border-line text-mute'}`}>{ok ? <Icon n="check" /> : <span className="font-bold tabular-nums">{i + 1}</span>}</span><span className="min-w-0 flex-1"><span className="block text-lg leading-snug font-bold">{x.name}</span><span className="mt-0.5 block leading-relaxed text-mute">{x.text}</span></span>
      <span className="shrink-0 text-end text-sm font-semibold">{list === 'exam' ? (b !== undefined ? T.ui.best.replace('{n}', String(b)) : T.ui.par.replace('{t}', String(Math.round(x.par / 60)))) : b !== undefined && <Stars n={b} />}</span></button></li>; })}</ul>}</main></div>;
}
