import { createPortal } from 'react-dom';
import { useEffect, useRef, type ReactNode } from 'react';
import type { Make } from '../engine/types';
import { useGame } from '../store/game';
import { dicts } from '../i18n';
import { BOW, HOLE, shankOf } from './symbols';

export const useT = () => dicts[useGame((s) => s.lang)];
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const PATHS = {
  back: 'M15 5l-7 7 7 7', close: 'M6 6l12 12M18 6L6 18', more: 'M12 5.500v.01M12 12v.01M12 18.500v.01', sound: 'M4 9v6h4l5 4V5L8 9H4M16.500 8.500a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12', mute: 'M4 9v6h4l5 4V5L8 9H4M17 9l5 6M22 9l-5 6', check: 'M5 12.500l4.500 4.500L19 7.500', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', warn: 'M12 4l9.500 16h-19zM12 10v4.500M12 17.300v.01',
  play: 'M8 5.500v13l10.500-6.500z', pause: 'M8.500 6v12M15.500 6v12', ahead: 'M5.500 6v12l8.500-6zM18 6v12', first: 'M18.500 6v12L10 12zM6 6v12', undo: 'M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3',
  all: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', doors: 'M4 4h16v16H4zM12 4v16M9 11.500v1.500M15 11.500v1.500M6.500 7h3M14.500 7h3', desk: 'M3 13h18M5 13v7M19 13v7M8 5.500h8V13H8z', wall: 'M4 5h16v11H4zM4 13.500l4.500-4 4 3.500 2.500-2 5 4M12 16v3.500',
};
export type IconName = keyof typeof PATHS;
/** Arrows that point along the text turn round in Arabic, and so do the buttons of the week, whose days run in the same direction. */
const FLIP = new Set<IconName>(['back', 'undo', 'play', 'ahead', 'first']);
export const Icon = ({ n, className = 'size-5' }: { n: IconName; className?: string }) => <svg viewBox="0 0 24 24" className={`shrink-0 ${className} ${FLIP.has(n) ? 'rtl:-scale-x-100' : ''}`} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={PATHS[n]} /></svg>;
/** Digits of equal width, so that running numbers stand still. This font would widen spaces, colons and points as well, so only the digits get it. */
export const N = ({ children }: { children: string | number }) => <>{String(children).split(/(\d+)/).map((x, i) => (i % 2 ? <span key={i} className="tabular-nums">{x}</span> : x))}</>;
/** One of the shared line drawings */
export const Sign = ({ d, className = 'size-6' }: { d: string; className?: string }) => <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
/** A key, the same drawing as on the doors. Lying down it has its head on the left. */
export const KeyPic = ({ id, make, lying = false, className = '' }: { id: string; make: Make; lying?: boolean; className?: string }) => <svg viewBox={lying ? '-1 -1 48 26' : '-1 -1 26 48'} className={`shrink-0 ${className}`} aria-hidden><g transform={lying ? 'translate(0 24) rotate(-90)' : undefined} fill={BOW[id].c} stroke="#0f3442" strokeWidth={1.3} strokeLinejoin="round"><path d={shankOf(make)} /><path d={BOW[id].d} /><circle cx={12} cy={HOLE[id] ?? 12} r={2.700} fill="#fff" /></g></svg>;
/** Three bars for how long a password holds, with the word for it */
export const Bars = ({ n, className = '' }: { n: 0 | 1 | 2 | 3; className?: string }) => { const T = useT(); return <span className={`inline-flex items-center gap-2 ${className}`}><span className="flex items-end gap-0.5" aria-hidden>{[1, 2, 3].map((i) => <span key={i} className={`w-2 rounded-[2px] border-2 ${i <= n ? 'border-ok bg-ok' : 'border-mute/60'}`} style={{ height: 5 + i * 4 }} />)}</span><span className={`font-bold ${n < 2 ? 'text-bad' : 'text-ok'}`}>{T.bars[n]}</span></span>; };
export function Stars({ n, big = false }: { n: number; big?: boolean }) {
  const T = useT();
  return <span role="img" aria-label={T.ui.stars.replace('{n}', String(n))} className="inline-flex gap-0.5">{[1, 2, 3].map((i) => <svg key={i} viewBox="0 0 24 24" className={big ? 'size-10' : 'size-4.5'} fill={i <= n ? '#ffd21f' : '#e6eff0'} stroke={i <= n ? '#8a6a00' : '#9db4ba'} strokeWidth={1.2} aria-hidden><path d="M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z" /></svg>)}</span>;
}
export const LangSwitch = ({ bare = false }: { bare?: boolean }) => { const { lang, set } = useGame(); return <button className={bare ? 'btn-bare' : 'btn'} lang={lang === 'en' ? 'ar' : 'en'} onClick={() => set({ lang: lang === 'en' ? 'ar' : 'en' })}>{lang === 'en' ? 'العربية' : 'English'}</button>; };
export const SoundSwitch = () => { const { sound, set } = useGame(), T = useT(); return <button className="icon-btn" aria-label={sound ? T.ui.mute : T.ui.sound} title={sound ? T.ui.mute : T.ui.sound} onClick={() => set({ sound: !sound })}><Icon n={sound ? 'sound' : 'mute'} /></button>; };

/** Focus for a panel that replaced the button that opened it. Leaves the focus alone if it is still somewhere. */
export function useLanding<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => { if (document.activeElement === document.body) ref.current?.focus({ preventScroll: true }); }, []);
  return ref;
}

/** Dialog that takes focus, keeps it inside, closes on Escape and gives focus back. */
export function Modal({ title, onClose, children, wide = false }: { title: string; onClose?: () => void; children: ReactNode; wide?: boolean }) {
  const T = useT(), ref = useRef<HTMLDivElement>(null), close = useRef(onClose); close.current = onClose;
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null; ref.current?.focus();
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && close.current) { e.stopPropagation(); close.current(); }
      if (e.key !== 'Tab') return;
      const f = [...ref.current!.querySelectorAll<HTMLElement>('button:not(:disabled),input,select,summary,a[href]')], a = document.activeElement;
      if (!f.length) { e.preventDefault(); return; }
      if (e.shiftKey ? a === f[0] || a === ref.current : a === f[f.length - 1]) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    };
    window.addEventListener('keydown', k, true);
    return () => { window.removeEventListener('keydown', k, true); before?.focus?.(); };
  }, []);
  // Drawn in the page body, so a dialog opened from the dark bar does not take over its light text.
  return createPortal(<div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/55 p-3">
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={`rise max-h-[calc(100dvh-1.5rem)] w-full overflow-y-auto rounded-xl bg-card p-5 shadow-2xl outline-none sm:p-6 ${wide ? 'max-w-3xl' : 'max-w-md'}`}>
      <div className="mb-3 flex items-start justify-between gap-4"><h2 className="text-2xl leading-snug font-bold">{title}</h2>{onClose && <button className="icon-btn -me-2 -mt-1" onClick={onClose} aria-label={T.ui.close}><Icon n="close" /></button>}</div>
      {children}
    </div>
  </div>, document.body);
}
