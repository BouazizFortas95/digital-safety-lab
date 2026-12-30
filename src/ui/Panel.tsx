import { useEffect, useState, type ReactNode } from 'react';
import type { Acc, Action, App, Board, Dev, Spot } from '../engine/types';
import { ACCS, APPS, AUDS, DETAILS, HEAD, headOf, makeOf, open, PERMS, SAYS, SPOTS, twins } from '../engine/parts';
import { LETTERS } from '../engine/letters';
import { grade, holds, wordsFor } from '../engine/guess';
import { offers, type Tool } from '../engine/tiers';
import { useGame, wanted } from '../store/game';
import { listOf, nameOf, say, spanText } from '../i18n';
import { ACC, APP, AUD, DETAIL, DEV, PERM, SAY, SPOT, THING } from './symbols';
import { Bars, Icon, KeyPic, Sign, useLanding, useT } from './common';

const Title = ({ children, className = '' }: { children: ReactNode; className?: string }) => { const ref = useLanding<HTMLHeadingElement>(); return <h2 ref={ref} tabIndex={-1} className={className}>{children}</h2>; };
/** Whether the open level already shows a part of the panel. Outside the ladder everything is there. */
const useOffer = () => { const s = useGame((g) => g.s); return (x: Tool) => !s || offers(s, x); };
const H3 = ({ children }: { children: ReactNode }) => <h3 className="mb-1.5 text-sm font-semibold text-mute">{children}</h3>;
export const Alarm = ({ children }: { children: ReactNode }) => <p className="flex items-start gap-2 rounded-lg bg-warm px-3 py-2 leading-snug font-semibold text-bad"><Icon n="warn" className="mt-0.5 size-5" /><span>{children}</span></p>;

/** A setting that is on or off, with one line about what it does */
function Switch({ d, name, text, on, a, off }: { d: string; name: string; text?: string; on: boolean; a: Action; off?: ReactNode }) {
  const act = useGame((g) => g.act);
  return <label className="flex cursor-pointer items-start gap-3 rounded-lg py-1"><Sign d={d} className="mt-0.5 size-6 text-use" /><span className="min-w-0 flex-1"><span className="block leading-snug font-semibold">{name}</span>{text && <span className="mt-0.5 block text-sm leading-snug text-mute">{text}</span>}{off}</span>
    <span className="relative mt-0.5 h-7 w-12 shrink-0"><input type="checkbox" role="switch" className="peer absolute inset-0 size-full cursor-pointer opacity-0" checked={on} onChange={() => act(a)} /><span className="pointer-events-none absolute inset-0 rounded-full border-2 border-mute bg-card transition-colors peer-checked:border-ok peer-checked:bg-ok peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-use" /><span className={`pointer-events-none absolute top-1 grid size-5 place-items-center rounded-full transition-[inset-inline-start] ${on ? 'start-6 bg-card text-ok' : 'start-1 bg-mute'}`}>{on && <Icon n="check" className="size-4 [stroke-width:3]" />}</span></span></label>;
}
function Frame({ d, name, text, children }: { d: ReactNode; name: string; text?: string; children: ReactNode }) {
  const T = useT(), set = useGame((g) => g.set);
  return <div className="grid gap-4 px-4 py-4"><div className="flex items-start gap-3">{d}<div className="flex-1"><Title className="text-lg leading-tight">{name}</Title>{text && <p className="mt-1 text-sm leading-relaxed text-mute">{text}</p>}</div><button className="icon-btn -me-2 -mt-1.5" aria-label={T.ui.close} onClick={() => set({ sel: null })}><Icon n="close" /></button></div>{children}</div>;
}
const Do = ({ a, children, main = false }: { a: Action; children: ReactNode; main?: boolean }) => { const act = useGame((g) => g.act); return <button className={main ? 'btn-main justify-self-start' : 'btn justify-self-start'} onClick={() => act(a)}>{children}</button>; };

function AccBox({ a, b }: { a: Acc; b: Board }) {
  const T = useT(), has = useOffer(), { lang, act } = useGame(), x = b.accs[a]!, make = makeOf(b, x.key), same = twins(b, a), known = b.known.includes(x.key), others = open(b).filter((o) => o !== a && b.accs[o]!.key !== x.key), secs = holds(make);
  return <Frame d={<Sign d={ACC[a]} className="mt-0.5 size-8 text-use" />} name={T.acc[a]} text={T.accNote[a]}>
    {x.guest && has('rescue') && <div className="grid gap-2"><Alarm>{T.ui.guest}</Alarm><Do a={{ t: 'out', acc: a }} main>{T.ui.signOut}</Do></div>}
    <section className="grid gap-2.5 rounded-xl bg-rose px-3.5 py-3"><div className="flex items-center gap-3"><KeyPic id={x.key} make={make} lying className="h-9 w-16" /><div className="min-w-0"><h3 className="text-sm font-semibold text-mute">{T.ui.key}</h3><p className="leading-snug font-bold">{T.make[make]}</p></div></div>
      {known && <Alarm>{T.ui.known}</Alarm>}
      <p className={`leading-snug ${same.length ? 'font-semibold text-bad' : ''}`}>{same.length ? say(lang, T.ui.sharedWith, { list: listOf(lang, same.map((s) => nameOf(lang, 'acc', s))) }) : T.ui.alone}</p>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[15px]"><span className="text-mute">{T.ui.resists}</span><Bars n={grade(secs)} /></div><p className="-mt-1.5 text-end text-sm text-mute">{spanText(lang, secs)}</p>
      {make === 'phrase' && <div><p className="flex flex-wrap gap-1.5" lang={lang}>{wordsFor(T.words.split(' '), x.key).map((w) => <span key={w} className="plate px-2.5 py-0.5 font-semibold">{w}</span>)}</p><p className="mt-1.5 text-[13px] leading-snug text-mute">{T.ui.example}</p></div>}
      {make === 'random' && <p className="text-sm leading-snug text-mute">{T.ui.inVault}</p>}
      <div className="grid gap-2 border-t border-door/60 pt-3"><button className="btn-main" onClick={() => act({ t: 'key', acc: a, make: 'phrase' })}><Sign d={THING.phrase} className="size-5" />{T.ui.words4}</button>{b.manager && has('manager') && <button className="btn" onClick={() => act({ t: 'key', acc: a, make: 'random' })}><Sign d={THING.manager} className="size-5" />{T.ui.fromManager}</button>}
        {others.length > 0 && <select className="slot w-full font-medium" aria-label={T.ui.sameAs} value="" onChange={(e) => { if (e.target.value) act({ t: 'same', acc: a, from: e.target.value as Acc }); }}><option value="">{T.ui.sameAs}</option>{others.map((o) => <option key={o} value={o}>{T.acc[o]}</option>)}</select>}</div></section>
    {has('two') && <Switch d={THING.two} name={T.ui.second} text={T.ui.secondText} on={x.two} a={{ t: 'two', acc: a, on: !x.two }} />}
    {has('codes') && (x.two || x.codes) && <Switch d={THING.codes} name={T.ui.codes} text={T.ui.codesText} on={x.codes} a={{ t: 'codes', acc: a, on: !x.codes }} />}
    {has('rescue') && <div><H3>{T.ui.recovery}</H3>{x.back === 'strange' ? <div className="grid gap-2"><Alarm>{T.ui.strange}</Alarm><Do a={{ t: 'back', acc: a }} main>{T.ui.takeBack}</Do></div> : <p className="font-semibold">{T.ui.mine}</p>}</div>}
    {has('close') && a !== 'mail' && <div className="border-t border-line pt-3"><p className="mb-2 text-sm leading-snug text-mute">{T.ui.closeText}</p><Do a={{ t: 'close', acc: a }}>{T.ui.closeAcc}</Do></div>}
  </Frame>;
}
/** The photos at one place, and whether there is a copy anywhere else */
function Copy({ at, b }: { at: Spot; b: Board }) {
  const T = useT(), act = useGame((g) => g.act), has = b.photos.includes(at), places = SPOTS.filter((s) => (s === 'drive' ? b.drive : s === 'cloud' ? b.accs.cloud : b.devs[s]));
  return <section className="grid gap-2.5"><p className="flex items-center gap-2 font-semibold"><Sign d={THING.copy} className="size-6 text-use" />{has ? T.ui.photosOn : T.ui.noPhotosOn}</p>{has ? <button className="btn justify-self-start" onClick={() => act({ t: 'wipe', at })}>{T.ui.wipe}</button> : <button className="btn-main justify-self-start" onClick={() => act({ t: 'copy', at })}>{T.ui.copyTo}</button>}
    <div className="mt-1"><H3>{T.ui.copies}</H3><ul className="flex flex-wrap gap-1.5">{places.map((s) => { const on = b.photos.includes(s); return <li key={s} className={`flex min-h-8.5 items-center gap-1.5 rounded-lg border-2 px-2.5 text-sm font-semibold ${on ? 'border-ok text-ok' : 'border-dashed border-line text-mute'}`}><Icon n={on ? 'check' : 'minus'} className="size-4" />{T.spot[s]}</li>; })}</ul></div></section>;
}
function DevBox({ d, b }: { d: Dev; b: Board }) {
  const T = useT(), has = useOffer(), x = b.devs[d]!, on = open(b).filter((a) => b.accs[a]!.on.includes(d));
  return <Frame d={<Sign d={DEV[d]} className="mt-0.5 size-8 text-use" />} name={T.dev[d]}>
    {x.sick && has('rescue') && <div className="grid gap-2"><Alarm>{T.ui.sick}</Alarm><Do a={{ t: 'clean', dev: d }} main>{T.ui.clean}</Do></div>}
    {has('lock') && <Switch d={THING.lock} name={T.ui.lock} text={T.ui.lockText} on={x.lock} a={{ t: 'lock', dev: d, on: !x.lock }} />}
    {has('fresh') && (x.fresh ? <p className="flex items-center gap-3 font-semibold"><Sign d={THING.update} className="size-6 text-use" />{T.ui.updated}<Icon n="check" className="size-5 text-ok" /></p> : <div className="grid gap-2"><Alarm>{T.ui.old}</Alarm><Do a={{ t: 'fresh', dev: d }} main>{T.ui.update}</Do></div>)}
    {has('photos') && d !== 'tablet' && (b.photos.length > 0) && <Copy at={d} b={b} />}
    {on.length > 0 && <div><H3>{T.ui.signedIn}</H3><ul className="flex flex-wrap gap-1.5">{on.map((a) => <li key={a} className="flex min-h-8.5 items-center gap-1.5 rounded-lg bg-wash px-2.5 text-sm font-semibold"><Sign d={ACC[a]} className="size-4.5" />{T.acc[a]}</li>)}</ul></div>}
  </Frame>;
}
function SpotBox({ at, b }: { at: Spot; b: Board }) {
  const T = useT(), act = useGame((g) => g.act);
  return <Frame d={<Sign d={SPOT[at]} className="mt-0.5 size-8 text-use" />} name={T.spot[at]} text={T.spotNote[at]}>
    {at === 'drive' && b.drive && <div><div className="flex gap-1.5">{(['in', 'out'] as const).map((v) => <button key={v} className="chip flex-1" aria-pressed={b.drive === v} onClick={() => b.drive !== v && act({ t: 'drive', v })}>{v === 'in' ? T.ui.plugged : T.ui.drawer}</button>)}</div><p className="mt-2 text-sm leading-snug text-mute">{T.ui.driveText}</p></div>}
    <Copy at={at} b={b} /></Frame>;
}
function PostBox({ b }: { b: Board }) {
  const T = useT(), act = useGame((g) => g.act), p = b.post!;
  return <Frame d={<Sign d={THING.post} className="mt-0.5 size-8 text-use" />} name={T.ui.post}>
    <div><H3>{T.ui.shows}</H3><ul className="grid">{DETAILS.map((d) => <li key={d}><Switch d={DETAIL[d]} name={T.detail[d]} on={p.shows.includes(d)} a={{ t: 'show', what: d, on: !p.shows.includes(d) }} /></li>)}</ul></div>
    <div><H3>{T.ui.seenBy}</H3><div className="grid gap-1.5">{AUDS.map((a) => <button key={a} className="chip justify-start" aria-pressed={p.to === a} onClick={() => p.to !== a && act({ t: 'aud', to: a })}><Sign d={AUD[a]} className="size-5" />{T.aud[a]}</button>)}</div></div></Frame>;
}
function WifiBox({ b }: { b: Board }) {
  const T = useT(), w = b.wifi!;
  return <Frame d={<Sign d={THING.wifi} className="mt-0.5 size-8 text-use" />} name={T.ui.router}>
    <div className="grid gap-2"><H3>{T.ui.wifiKey}</H3>{w.own ? <p className="-mt-1.5 flex items-center gap-2 font-semibold">{T.ui.ownWifi}<Icon n="check" className="size-5 text-ok" /></p> : <><Alarm>{T.ui.sticker}</Alarm><Do a={{ t: 'wifi' }} main>{T.ui.setWifi}</Do></>}</div>
    <Switch d={THING.guest} name={T.ui.guestNet} text={T.ui.guestNetText} on={w.guest} a={{ t: 'guest', on: !w.guest }} /></Frame>;
}
function AppsBox({ b }: { b: Board }) {
  const T = useT(), act = useGame((g) => g.act);
  return <Frame d={<Sign d={THING.apps} className="mt-0.5 size-8 text-use" />} name={T.ui.apps}>{APPS.filter((k) => b.apps[k]).map((k: App) => <section key={k}><div className="flex items-start gap-2.5"><Sign d={APP[k]} className="size-6 text-use" /><div><h3 className="leading-tight font-bold">{T.app[k]}</h3><p className="text-sm leading-snug text-mute">{T.appNote[k]}</p></div></div>
    <div className="mt-2 grid grid-cols-2 gap-1.5">{PERMS.map((p) => { const on = b.apps[k]!.includes(p); return <button key={p} className="chip justify-start !px-2.5" aria-pressed={on} aria-label={`${T.app[k]}: ${T.perm[p]}`} onClick={() => act({ t: 'perm', app: k, perm: p, on: !on })}><Sign d={PERM[p]} className="size-5" /><span className="flex-1 text-start">{T.perm[p]}</span>{on && <Icon n="check" className="size-4" />}</button>; })}</div></section>)}</Frame>;
}
/** How many passwords a person has to know by heart, shown as the keys themselves */
function Head({ b }: { b: Board }) {
  const T = useT(), lang = useGame((g) => g.lang), n = headOf(b), keys = [...new Set(open(b).map((a) => b.accs[a]!.key))]; if (!keys.length) return null;
  return <section className="rounded-xl bg-rose px-3.5 py-2.5"><div className="flex items-baseline justify-between gap-2"><h3 className="leading-tight font-semibold">{T.ui.inHead}</h3><span className={`text-2xl leading-none font-extrabold tabular-nums ${n > HEAD ? 'text-bad' : ''}`}>{n}</span></div><div className="mt-1.5 flex flex-wrap items-center gap-2">{b.manager ? <Sign d={THING.manager} className="size-8" /> : keys.map((k) => <KeyPic key={k} id={k} make={makeOf(b, k)} className="h-9 w-5" />)}{n > HEAD && <p className="flex items-center gap-1.5 text-sm leading-snug font-semibold text-bad"><Icon n="warn" className="size-4.5" />{say(lang, T.ui.headNote, { n: HEAD })}</p>}</div></section>;
}
function ManagerBox({ b }: { b: Board }) { const T = useT(); return <Frame d={<Sign d={THING.manager} className="mt-0.5 size-8 text-use" />} name={T.ui.manager}><Switch d={THING.key} name={T.ui.manager} text={T.ui.managerText} on={b.manager} a={{ t: 'manager', on: !b.manager }} /><Head b={b} /></Frame>; }
const TellBox = ({ b }: { b: Board }) => { const T = useT(); return <Frame d={<Sign d={THING.tell} className="mt-0.5 size-8 text-use" />} name={T.ui.tell} text={T.ui.tellText}>{b.told ? <p className="flex items-center gap-2 font-semibold"><Icon n="check" className="size-5 text-ok" />{T.ui.told}</p> : <Do a={{ t: 'tell' }} main>{T.ui.tell}</Do>}</Frame>; };

/** A message on paper. The name of the sender is what everybody sees first, so the full address has to be asked for. */
function LetterBox({ id, b }: { id: string; b: Board }) {
  const T = useT(), { act, s } = useGame(), L = T.letter[id], D = LETTERS[id], said = b.mail.find((l) => l.id === id)?.say, [full, setFull] = useState(false), [where, setWhere] = useState(false), ask = 'text-start text-sm font-semibold text-use underline underline-offset-4 hover:text-ink min-h-8';
  return <Frame d={<Sign d={THING.letter} className="mt-0.5 size-8 text-use" />} name={L.head}>
    <article className="grid gap-2 rounded-md border border-line bg-[#fffdf6] px-4 py-3 shadow-[0_2px_6px_rgb(15_52_66/0.12)]"><p className="leading-snug"><span className="text-sm text-mute">{T.ui.from} </span><span className="font-bold">{L.who}</span></p>{full ? <p className="text-sm break-all"><bdi dir="ltr">{D.from}</bdi></p> : <button className={ask} onClick={() => setFull(true)}>{T.ui.fullFrom}</button>}<p className="border-t border-line pt-2 leading-relaxed">{L.text}</p>{D.link && (where ? <p className="text-sm break-all"><bdi dir="ltr">{D.link}</bdi></p> : <button className={ask} onClick={() => setWhere(true)}>{T.ui.where}</button>)}</article>
    <div><H3>{T.ui.whatDo}</H3><div className="grid gap-1.5">{SAYS.map((x) => <button key={x} className="chip min-h-11 justify-start text-start" aria-pressed={said === x} onClick={() => said !== x && act({ t: 'sort', id, say: x })}><Sign d={SAY[x]} className="size-5" />{T.say[x]}</button>)}</div></div>
    {said && s?.mode === 'mission' && <div role="status"><H3>{T.ui.signs}</H3><ul className="grid gap-1.5 text-[15px] leading-snug">{D.tells.map((t) => <li key={t} className="flex gap-2"><Icon n={t === 'known' ? 'check' : 'warn'} className={`mt-0.5 size-4.5 ${t === 'known' ? 'text-ok' : 'text-bad'}`} />{T.sign[t]}</li>)}</ul></div>}
  </Frame>;
}

/** Everything in the room as a list, so that all of it can be reached without the picture. */
/* Row and Group stay out here: made inside Overview they would be new components with every tick of the clock, and the list would lose its focus. */
function Row({ id, d, name, more, bad }: { id: string; d: ReactNode; name: string; more?: ReactNode; bad?: boolean }) {
  const due = useGame((g) => wanted(g.s).includes(id)), set = useGame((g) => g.set);
  return <li><button className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-2.5 text-start font-semibold hover:bg-wash ${due ? 'shadow-[inset_0_0_0_3px_var(--color-want)]' : ''}`} onClick={() => set({ sel: id })}>{d}<span className="min-w-0 flex-1 leading-tight">{name}</span>{bad && <Icon n="warn" className="size-5 text-bad" />}{more}</button></li>;
}
const Group = ({ name, children }: { name: string; children: ReactNode }) => <section><H3>{name}</H3><ul className="-mx-2.5">{children}</ul></section>;
function Overview({ b }: { b: Board }) {
  const T = useT(), has = useOffer();
  const sign = (d: string) => <Sign d={d} className="size-6 text-use" />, devs = Object.keys(b.devs) as Dev[], apps = Object.keys(b.apps).length > 0, photos = b.photos.length > 0 && has('photos');
  const more = [b.post && has('post') && <Row key="post" id="post" d={sign(THING.post)} name={T.ui.post} />, b.wifi && has('wifi') && <Row key="wifi" id="wifi" d={sign(THING.wifi)} name={T.ui.router} />, apps && has('apps') && <Row key="apps" id="apps" d={sign(THING.apps)} name={T.ui.apps} />, open(b).length > 1 && has('manager') && <Row key="manager" id="manager" d={sign(THING.manager)} name={T.ui.manager} more={b.manager && <Icon n="check" className="size-5 text-ok" />} />, b.told !== null && has('rescue') && <Row key="tell" id="tell" d={sign(THING.tell)} name={T.ui.tell} more={b.told && <Icon n="check" className="size-5 text-ok" />} />].filter(Boolean);
  return <div className="grid gap-4 px-4 py-4"><div><h2 className="text-lg leading-tight">{T.ui.overview}</h2><p className="mt-0.5 text-sm text-mute">{T.ui.pick}</p></div><Head b={b} />
    {b.mail.length > 0 && has('letters') && <Group name={T.ui.gLetters}>{b.mail.map((l) => <Row key={l.id} id={`letter:${l.id}`} d={sign(l.say ? SAY[l.say] : THING.letter)} name={T.letter[l.id].head} more={<span className={`text-sm ${l.say ? 'text-ok' : 'text-mute'}`}>{l.say ? T.ui.answered : T.ui.open}</span>} />)}</Group>}
    <Group name={T.ui.gDoors}>{ACCS.filter((a) => b.accs[a]).map((a) => { const x = b.accs[a]!; return <Row key={a} id={`acc:${a}`} d={sign(ACC[a])} name={T.acc[a]} bad={b.known.includes(x.key) || x.guest || x.back === 'strange'} more={<span className="flex items-center gap-2">{x.two && <span title={T.ui.second}><Sign d={THING.two} className="size-5" /><span className="sr-only">{T.ui.second}</span></span>}<KeyPic id={x.key} make={makeOf(b, x.key)} lying className="h-6 w-11" /></span>} />; })}</Group>
    {devs.length > 0 && <Group name={T.ui.gDevs}>{devs.map((d) => <Row key={d} id={`dev:${d}`} d={sign(DEV[d])} name={T.dev[d]} bad={(b.devs[d]!.sick && has('rescue')) || (!b.devs[d]!.fresh && has('fresh')) || (!b.devs[d]!.lock && has('lock'))} />)}</Group>}
    {photos && <Group name={T.ui.gPhotos}>{SPOTS.filter((x) => (x === 'drive' ? b.drive : x === 'cloud' ? b.accs.cloud : b.devs[x])).map((x) => <Row key={x} id={`spot:${x}`} d={sign(SPOT[x])} name={T.spot[x]} more={b.photos.includes(x) && <span title={T.ui.photosOn} className="text-ok"><Sign d={THING.copy} className="size-5.5" /><span className="sr-only">{T.ui.photosOn}</span></span>} />)}</Group>}
    {more.length > 0 && <Group name={T.ui.gMore}>{more}</Group>}
  </div>;
}
/** The settings of whatever is picked, or the list if nothing is. */
export function ThingsPanel() {
  const { s, sel } = useGame(); if (!s) return null; const b = s.board, [kind, name] = (sel ?? '').split(':');
  if (kind === 'acc' && b.accs[name as Acc]) return <AccBox a={name as Acc} b={b} />; if (kind === 'dev' && b.devs[name as Dev]) return <DevBox d={name as Dev} b={b} />; if (kind === 'spot') return <SpotBox at={name as Spot} b={b} />; if (kind === 'letter') return <LetterBox id={name} b={b} />;
  if (kind === 'post' && b.post) return <PostBox b={b} />; if (kind === 'wifi' && b.wifi) return <WifiBox b={b} />; if (kind === 'apps') return <AppsBox b={b} />; if (kind === 'manager') return <ManagerBox b={b} />; if (kind === 'tell') return <TellBox b={b} />;
  return <Overview b={b} />;
}
/** Escape lets go, Ctrl and Z undoes. Dialogs catch their own keys. */
export function useKeys() {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { const G = useGame.getState(); if (document.querySelector('[role="dialog"]') || !G.s) return; if (e.key === 'Escape' && G.sel) G.set({ sel: null }); if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') { e.preventDefault(); G.undo(); } };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, []);
}
