import type { ReactNode } from 'react';
import { progress, TIERS, type Tier } from '../engine/tiers';
import { useGame } from '../store/game';
import { say } from '../i18n';
import { BOW, shankOf } from './symbols';
import { useT } from './common';

/** Each tier has a key of its own: the higher the tier, the harder it is to copy. */
const KEY = [['a', 'digits'], ['b', 'personal'], ['d', 'personal'], ['e', 'phrase'], ['f', 'phrase'], ['g', 'random']] as const;
/** The six tiers as keys on a board. Each key takes on its colour, from the teeth up, as far as its tier is done. The yellow frame marks where to go on. */
export function Ladder({ at, onPick, current = false, children }: { at: Tier; onPick: (t: Tier) => void; /** The frame marks the open tier, not the next one to do */ current?: boolean; /** Text on the board */ children?: ReactNode }) {
  const T = useT(), { lang, best, look } = useGame();
  return <div className="rounded-xl bg-ink px-2 pt-2.5 pb-2 text-white sm:px-3">{children}<ol className="grid grid-cols-6 gap-0.5 sm:gap-1">{TIERS.map((t) => { const p = progress(t, best, look), full = p.n === p.of, here = at === t, [id, make] = KEY[t], shape = <><path d={shankOf(make)} /><path d={BOW[id].d} /></>; return <li key={t} className="min-w-0"><button className={`group grid w-full justify-items-center rounded-lg px-0.5 pt-1.5 pb-1.5 text-center transition-colors hover:bg-white/12 focus-visible:outline-white ${here ? 'outline-3 -outline-offset-3 outline-want' : ''}`} aria-current={current && here ? 'step' : undefined} aria-label={`${say(lang, T.ui.level, { n: t })}: ${T.tiers[t].name}. ${full ? T.ui.levelDone : say(lang, T.ui.levelOf, p)}`} onClick={() => onPick(t)}>
    <span className="relative grid h-17 w-10 place-items-center"><svg viewBox="-1 -1 26 48" className="absolute inset-0 size-full" aria-hidden><clipPath id={`tier${t}${current}`}><rect x="-1" width="26" height="48" y={47 - (p.n / p.of) * 48} /></clipPath><g fill="#5b7d8a">{shape}</g><g fill={BOW[id].c} clipPath={`url(#tier${t}${current})`}>{shape}</g><circle cx={12} cy={id === 'g' ? 10.5 : 12} r={6.8} fill="#fff7ea" /></svg><span className="absolute inset-x-0 text-lg leading-none font-extrabold text-ink tabular-nums" style={{ top: `${(((id === 'g' ? 10.5 : 12) + 1) / 48) * 100}%`, transform: 'translateY(-50%)' }}>{t}</span></span>
    <span className={`mt-1 text-[13px] leading-tight max-sm:text-xs ${here ? 'font-bold' : 'text-white/85'} ${current && !here ? 'max-sm:hidden' : ''}`}>{T.tiers[t].name}</span></button></li>; })}</ol></div>;
}
