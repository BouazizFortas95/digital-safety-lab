import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { Acc } from '../engine/types';
import { ACCS, makeOf } from '../engine/parts';
import { BRIEFS } from '../engine/content';
import { weekOf } from '../engine/goals';
import { cabinet, evening, FILM, guided, LOOK, LOSER, newCards, PASS, passed, progress, TIER_PLAY, TIER_TOPICS, TIERS, TOPICS, WATCH, type Card, type Play, type Seen, type Tier, type Topic } from '../engine/tiers';
import { PACE, useGame } from '../store/game';
import { say } from '../i18n';
import { sfx } from '../audio/audio';
import { Guess, Sort } from './Academy';
import { Ladder } from './Ladder';
import { CardModal, CardName, Choice, TopicModal } from './Learn';
import { ACC } from './symbols';
import { Icon, KeyPic, LangSwitch, Sign, Stars, useT } from './common';

const Scene = lazy(() => document.fonts.load('600 24px "Fustat Variable"').catch(() => undefined).then(() => import('../scene/Scene')));
const Mark = ({ full, n }: { full: boolean; n: number }) => <span className={`grid size-9 shrink-0 place-items-center rounded-full ${full ? 'bg-want' : 'border-2 border-line text-mute'}`}>{full ? <Icon n="check" /> : <span className="font-bold tabular-nums">{n}</span>}</span>;
function Head({ title, back, onBack, wide }: { title: string; back: string; onBack: () => void; wide: string }) {
  return <header className="on-door bg-door"><div className={`mx-auto flex items-center gap-3 px-3 py-2 sm:px-6 ${wide}`}><button className="icon-btn" aria-label={back} onClick={onBack}><Icon n="back" /></button><h1 className="flex-1 text-xl leading-tight sm:text-2xl">{title}</h1><LangSwitch bare /></div></header>;
}
function Row({ p, tier, i }: { p: Play; tier: Tier; i: number }) {
  const T = useT(), { start, best } = useGame(), b = best[`${p.mode}:${p.ref}`], exam = p.mode === 'exam', x = p.mode === 'mission' ? T.mission[p.ref] : p.mode === 'fault' ? { name: T.fault[p.ref].name, text: T.fault[p.ref].say } : exam ? T.exam[p.ref] : { name: T.ui.lab, text: T.ui.labText };
  const kind = p.mode === 'fault' ? T.ui.aRepair : exam ? T.ui.exam : p.mode === 'mission' ? T.ui.aMission : '';
  return <li className={i ? 'border-t border-line' : ''}><button className="flex w-full items-center gap-4 px-4 py-3 text-start hover:bg-rose sm:px-5" onClick={() => start(p.mode, p.ref, tier)}>{p.mode === 'lab' ? <span className="grid size-9 shrink-0 place-items-center"><Icon n="plus" className="size-6 text-mute" /></span> : <Mark full={exam ? (b ?? 0) >= PASS : b !== undefined} n={i + 1} />}
    <span className="min-w-0 flex-1"><span className="flex flex-wrap items-baseline gap-x-2.5"><span className="text-lg leading-snug font-bold">{x.name}</span><span className="text-sm text-mute">{kind}</span></span><span className="mt-0.5 block text-[15px] leading-snug text-mute">{x.text}</span></span>
    <span className="shrink-0 text-end text-sm font-semibold">{b === undefined ? exam && T.ui.par.replace('{t}', String(Math.round(BRIEFS.find((e) => e.id === p.ref)!.par / 60))) : exam ? T.ui.best.replace('{n}', String(b)) : p.mode !== 'lab' && <Stars n={b} />}</span></button></li>;
}
function Link({ t }: { t: Tier }) {
  const T = useT(), [state, setState] = useState<'' | 'yes' | 'no'>(''), url = `${location.origin}${location.pathname}?tier=${t}`;
  return <div className="mt-3"><button className="btn-small min-h-10" onClick={() => { void (navigator.clipboard?.writeText(url) ?? Promise.reject()).then(() => setState('yes'), () => setState('no')); }}>{T.ui.link}</button><span role="status" className="ms-3 text-sm font-semibold text-ok">{state === 'yes' && T.ui.copied}</span>{state === 'no' && <label className="mt-2 grid gap-1 text-sm">{T.ui.noCopy}<input className="slot w-full" dir="ltr" readOnly value={url} onFocus={(e) => e.target.select()} /></label>}</div>;
}
export default function Tiers() {
  const T = useT(), { lang, tier: t, best, look, go, set, start } = useGame(), [topic, setTopic] = useState<Topic | null>(null), [card, setCard] = useState<Card | null>(null), X = T.tiers[t], p = progress(t, best, look), jobs = TIER_PLAY[t];
  const first = jobs.find((j) => j.mode !== 'lab' && best[`${j.mode}:${j.ref}`] === undefined) ?? jobs[0], next = TIERS.find((n) => !passed(n, best, look)), fresh = newCards(t), h3 = 'text-sm font-normal text-mute';
  return <div className="min-h-dvh"><Head title={T.ui.levels} back={T.ui.home} onBack={() => go('home')} wide="max-w-5xl" />
    <div className="mx-auto max-w-5xl px-3 pt-4 sm:px-8"><Ladder at={t} current onPick={(n) => set({ tier: n })} /></div>
    <main className="mx-auto grid max-w-5xl gap-x-10 px-3 pb-8 sm:px-8 md:grid-cols-[minmax(0,1fr)_330px]" key={t}>
      <section className="pt-4"><div className="max-md:px-2"><p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-mute"><span>{say(lang, T.ui.level, { n: t })}</span><span className={p.n === p.of ? 'font-semibold text-ok' : ''}>{p.n === p.of ? T.ui.levelDone : say(lang, T.ui.levelOf, p)}</span>{next === t && t > 0 && <span className="rounded-md bg-want px-2 py-0.5 font-semibold text-ink">{T.ui.startHere}</span>}</p>
        <div className="mt-0.5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3"><div><h2 className="text-3xl leading-tight">{X.name}</h2><p className="leading-relaxed text-mute">{X.text}</p></div><button className="btn-main min-h-11 px-8 text-lg" onClick={() => (t ? start(first.mode, first.ref, t) : go('look'))}>{T.ui.begin}</button></div></div>
        <ul className="mt-4 overflow-hidden rounded-xl bg-card">{t === 0 ? LOOK.map((l, i) => <li key={l.id} className={`flex items-center gap-4 px-4 py-3 leading-snug sm:px-5 ${i ? 'border-t border-line' : ''}`}><Mark full={look.includes(l.id)} n={i + 1} />{T.look[l.id][0]}</li>) : jobs.map((j, i) => <Row key={j.mode + j.ref} p={j} tier={t} i={i} />)}</ul>
        <p className="mt-3 text-sm leading-relaxed text-mute max-md:px-2">{guided(t) ? T.ui.calmRules : T.ui.fullRules} {T.ui.original}</p></section>
      <aside className="grid content-start gap-5 pt-6 text-[15px] leading-relaxed max-md:px-2">
        <div><h3 className={h3}>{T.ui.goal}</h3><p>{X.goal}</p></div><div><h3 className={h3}>{T.ui.know}</h3><p>{X.know}</p></div>
        {fresh.length > 0 && <div><h3 className={h3}>{T.ui.newThings}</h3><div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">{fresh.map((c) => <button key={c} className="min-h-10 rounded-lg px-1 font-semibold hover:bg-card" onClick={() => setCard(c)}><CardName c={c} /></button>)}</div></div>}
        <div><h3 className={h3}>{T.ui.explain}</h3><div className="mt-1.5 flex flex-wrap gap-1.5">{TIER_TOPICS[t].map((x) => <button key={x} className="chip min-h-10" onClick={() => setTopic(x)}>{T.topics[TOPICS.indexOf(x)][0]}</button>)}<button className="chip min-h-10" onClick={() => go('academy')}>{T.ui.academy}</button></div></div>
        <div className="rounded-xl bg-warm px-4 py-3"><h3 className="text-sm font-bold">{T.ui.lead}</h3><p>{X.lead}</p><Link t={t} /></div>
      </aside>
    </main>{topic && <TopicModal t={topic} onClose={() => setTopic(null)} />}{card && <CardModal cards={[card]} title={T.ui.newThings} onClose={() => setCard(null)} />}</div>;
}

/* ---------- tier 0 ---------- */
const ROOM = cabinet();
/** The cabinet as buttons. The key of one door was lost, and the player clicks the doors that it also opens. */
function Doors({ onSeen }: { onSeen: (x: Seen) => void }) {
  const T = useT(), [picked, setPicked] = useState<Acc[]>([]);
  useEffect(() => { const t = setTimeout(() => onSeen({ tool: 'doors', picked }), 1100); return () => clearTimeout(t); }, [picked, onSeen]);
  return <div className="mt-5 grid grid-cols-3 gap-1.5 rounded-lg bg-ink p-1.5 sm:gap-2 sm:p-2.5">{ACCS.map((a) => { const lost = a === LOSER, on = picked.includes(a), key = ROOM.accs[a]!.key; return <button key={a} className={`grid justify-items-center gap-2.5 rounded-[5px] p-2 pb-3 text-center disabled:!opacity-100 sm:p-3 ${lost ? 'bg-[#1d5267] text-white' : 'bg-door'} ${on ? 'outline-4 -outline-offset-4 outline-want' : ''}`} disabled={lost} aria-pressed={lost ? undefined : on} onClick={() => { sfx('key'); setPicked(on ? picked.filter((x) => x !== a) : [...picked, a]); }}>
    <span className="plate flex min-h-15 w-full flex-col items-center justify-center gap-0.5 px-1 text-[13px] leading-tight font-bold text-ink sm:min-h-10 sm:flex-row sm:gap-2 sm:text-base"><Sign d={ACC[a]} className="size-5" />{T.acc[a]}</span><KeyPic id={key} make={makeOf(ROOM, key)} className="h-24 w-13" /><span className="slits w-3/5" aria-hidden /></button>; })}</div>;
}
/** A week in which the phone gets lost. The room stays as it is on the last day, for as long as the question is open. */
function Watch({ onSeen }: { onSeen: (x: Seen) => void }) {
  const T = useT(), ready = useGame((s) => s.ready), [board] = useState(evening), [at, setAt] = useState(0), [tried, setTried] = useState<string[]>([]), days = weekOf(board, FILM);
  useEffect(() => { if (!ready || at >= days.length) return; const t = setTimeout(() => setAt(at + 1), at ? PACE.full : 1200); return () => clearTimeout(t); }, [ready, at, days.length]);
  return <section className="mt-5 overflow-hidden rounded-xl bg-card"><div className="relative isolate h-[40dvh] min-h-60 bg-air"><div className="absolute inset-0" aria-hidden dir="ltr"><Suspense fallback={null}><Scene board={board} day={at ? days[at - 1] : null} demo /></Suspense></div>{ready ? <button className="btn-small absolute end-3 bottom-3" onClick={() => setAt(0)}>{T.ui.watchAgain}</button> : <span className="absolute inset-0 m-auto size-8 animate-spin rounded-full border-4 border-ink/20 border-t-use" />}</div>
    <div className="px-5 pb-4 sm:px-7"><Choice options={WATCH.options.map((id) => ({ id, text: T.watch[id][0], reply: T.watch[id][1] }))} right={WATCH.right} tried={tried} onPick={(said) => { setTried([...tried, said]); if (said === WATCH.right) setTimeout(() => onSeen({ tool: 'watch', said }), 2600); }} /></div></section>;
}
/** Four small things to try before the first door is locked. */
export function Look() {
  const T = useT(), { lang, look, seen, go, set } = useGame(), at = LOOK.findIndex((l) => !look.includes(l.id)), now = at < 0 ? null : LOOK[at], was = useRef(look.length), last = look.length > was.current ? LOOK.filter((l) => look.includes(l.id)).at(-1) : undefined, tool = now?.tool ?? 'free';
  useEffect(() => { scrollTo({ top: 0 }); }, [tool]);
  return <div className="min-h-dvh"><Head title={T.tiers[0].name} back={T.ui.toLevel} onBack={() => { set({ tier: 0 }); go('tiers'); }} wide="max-w-4xl" />
    <main className="mx-auto max-w-4xl px-5 pb-8 sm:px-8"><section aria-live="polite" className="pt-4"><div className="flex items-center justify-between gap-4 text-sm text-mute"><span>{now ? say(lang, T.ui.look, { n: at + 1, of: LOOK.length }) : T.ui.levelDone}</span><span className="flex gap-1" aria-hidden>{LOOK.map((l) => <span key={l.id} className={`h-2.5 w-6 rounded-[3px] ${look.includes(l.id) ? 'bg-ok' : 'bg-line'}`} />)}</span></div>
        {last && <p className="rise mt-1.5 flex gap-2 text-[15px] leading-relaxed" key={last.id}><Icon n="check" className="mt-0.5 size-5 text-ok" />{T.look[last.id][1]}</p>}
        <h2 className="mt-1 text-xl leading-snug">{now ? T.look[now.id][0] : T.ui.lookDone}</h2>
        {!now && <button className="btn-main mt-3" onClick={() => { set({ tier: 1 }); go('tiers'); }}>{T.ui.nextLevel}</button>}</section>
      {tool === 'doors' ? <Doors onSeen={seen} /> : tool === 'sort' ? <Sort onSeen={seen} /> : tool === 'watch' ? <Watch onSeen={seen} /> : <Guess aim={!!now} onSeen={now ? seen : undefined} />}
    </main></div>;
}
