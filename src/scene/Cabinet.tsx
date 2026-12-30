import { useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { Acc, Board, Make } from '../engine/types';
import { ACCS, makeOf } from '../engine/parts';
import { dicts, type Lang } from '../i18n';
import { ACC, BOW, THING } from '../ui/symbols';
import { B, C, G, geo, M, mat, Many, R, row, tex } from './kitlib';
import { badge, bowGeo, holeAt, plate, rounded, shankGeo } from './draw';
import { CASE, COLOR, DOOR, doorAt, FACE, SAFE, type Now, type V3 } from './layout';

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** What the pointer does with a thing */
export interface Hands { down: (id: string, e: ThreeEvent<PointerEvent>) => void; over: (id: string | null) => void }
export const grip = (hands: Hands | undefined, id: string) => (hands ? { onPointerDown: (e: ThreeEvent<PointerEvent>) => hands.down(id, e), onPointerOver: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); hands.over(id); }, onPointerOut: () => hands.over(null) } : {});
/** A drawn picture on a flat plane */
export const Sheet = ({ t, s, p, r, clear = false }: { t: THREE.Texture; s: [number, number]; p?: V3; r?: V3; clear?: boolean }) => <mesh position={p} rotation={r} scale={[s[0], s[1], 1]} geometry={geo('plane', () => new THREE.PlaneGeometry(1, 1))} material={mat('#ffffff', { map: t, rough: 0.7, ...(clear ? { opacity: 1 } : {}) })} receiveShadow />;

const enamel = mat(COLOR.pink, { rough: 0.34 }), shade = mat(COLOR.deep, { rough: 0.45 }), dark = mat('#123a47', { rough: 0.9 }), shelf = mat('#1d5060', { rough: 0.8 }), paper = mat('#fdfcf7', { rough: 0.9 }), pupil = mat('#101820', { rough: 0.3 }), white = mat('#ffffff', { rough: 0.35, emissive: '#ffffff', glow: 0.35 });
export function Key3({ id, make, p, k = 0.0195 }: { id: string; make: Make; p?: V3; k?: number }) {
  const m = mat(BOW[id].c, { rough: 0.38, metal: 0.08 });
  return <group position={p} scale={k}><mesh geometry={shankGeo(make)} material={m} castShadow /><mesh geometry={bowGeo(id)} material={m} castShadow /><mesh geometry={geo('hole', () => new THREE.CircleGeometry(2.6, 24))} material={dark} position={[0, holeAt(id), 3.2]} /></group>;
}
const slip = () => tex('codes', 150, 210, (c, w, h) => { c.fillStyle = '#fffef8'; c.fillRect(0, 0, w, h); c.fillStyle = COLOR.ink; c.fillRect(18, 18, 70, 14); for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) c.fillRect(20 + x * 19 + (x > 2 ? 8 : 0), 56 + y * 29, 12, 12); });
/** A door with everything that belongs to its account. It hangs on the right, so that its key can still be seen when it stands open. */
function Door({ a, b, now, lang, hands }: { a: Acc; b: Board; now: Now; lang: Lang; hands?: Hands }) {
  const x = b.accs[a]!, at = doorAt(a), wide = now.open.includes(a), ref = useRef<THREE.Group>(null), first = useRef(true), [w, h] = DOOR;
  useFrame((_, dt) => { const g = ref.current; if (!g) return; const to = wide ? 1.12 : 0; g.rotation.y = calm || first.current ? to : THREE.MathUtils.damp(g.rotation.y, to, 5, Math.min(dt, 0.05)); first.current = false; });
  return <group position={[at[0] + w / 2, at[1], FACE]} {...grip(hands, `acc:${a}`)}>
    {wide && <G p={[-w + 0.3, 0.12, -0.42]}>{[-0.13, 0.13].map((d) => <G key={d} p={[d, 0, 0]}><mesh geometry={geo('eye', () => new THREE.SphereGeometry(0.115, 20, 14).scale(1, 1.25, 0.6))} material={white} /><mesh position={[0.02, -0.01, 0.06]} geometry={geo('pupil', () => new THREE.SphereGeometry(0.052, 14, 10))} material={pupil} /></G>)}</G>}
    <group ref={ref}><G p={[-w / 2, 0, 0]}>
      <R s={[w, h, 0.07]} m={enamel} q={0.025} /><Sheet t={plate(dicts[lang].acc[a], ACC[a])} s={[1.02, 0.558]} p={[0, 0.58, 0.038]} />
      <Many at={row(3, [0, -0.72, 0.036], [0, -0.075, 0])} s={[0.62, 0.028, 0.012]} m={shade} />
      <Key3 id={x.key} make={makeOf(b, x.key)} p={[0.06, -0.18, 0.05]} />
      {b.known.includes(x.key) && <Sheet t={badge(THING.eye, '#ffd21f', COLOR.ink)} s={[0.27, 0.27]} p={[0.44, 0.1, 0.05]} clear />}
      {x.codes && <Sheet t={slip()} s={[0.27, 0.38]} p={[0.44, -0.3, 0.045]} r={[0, 0, -0.07]} />}
      {x.two ? <G p={[-0.47, -0.2, 0.075]}><B s={[0.09, 0.26, 0.09]} p={[0.13, 0, 0]} m={M.darkSteel} /><C a={0.042} h={0.56} p={[-0.06, 0, 0.012]} r={[0, 0, Math.PI / 2]} m={M.steel} /><C a={0.034} h={0.13} p={[0.02, 0.07, 0.04]} r={[0, 0, 0]} m={M.steel} /></G> : <R s={[0.07, 0.24, 0.05]} p={[-0.52, -0.2, 0.05]} m={shade} q={0.02} />}
    </G></group>
    {x.two && <R s={[0.1, 0.26, 0.12]} p={[-w - 0.045, -0.2, 0.05]} m={M.darkSteel} q={0.02} />}
  </group>;
}
/** Six lockers. A door that no account uses has no name, and one that was closed for good says so. */
export function Cabinet({ b, now, lang, hands }: { b: Board; now: Now; lang: Lang; hands?: Hands }) {
  const [cx, cy, cz] = CASE.c, [w, h, d] = CASE.s, T = dicts[lang], cells = useMemo(() => ACCS.map(doorAt), []);
  return <><B s={[w, h, 0.05]} p={[cx, cy, cz - d / 2 + 0.03]} m={dark} /><B s={[w, 0.1, d]} p={[cx, cy + h / 2 - 0.05, cz]} m={enamel} /><B s={[w, 0.1, d]} p={[cx, cy - h / 2 + 0.05, cz]} m={enamel} /><B s={[w - 0.2, 0.32, d - 0.16]} p={[cx, 0.16, cz]} m={dark} />
    {[-2.1, -0.675, 0.675, 2.1].map((x) => <B key={x} s={[0.1, h, d]} p={[cx + x - Math.sign(x) * (Math.abs(x) > 2 ? 0.05 : 0), cy, cz]} m={enamel} />)}<B s={[w, 0.13, d]} p={[cx, cy, cz]} m={enamel} />
    {cells.map((c, i) => <G key={i} p={[c[0], c[1], cz]}><B s={[1.24, 0.03, 1]} p={[0, -0.32, -0.05]} m={shelf} noShadow /><B s={[0.5, 0.36, 0.05]} p={[-0.2, -0.13, -0.3]} r={[-0.15, 0, 0.05]} m={paper} noShadow /><B s={[0.6, 0.12, 0.4]} p={[-0.1, -0.82, 0]} m={paper} noShadow /></G>)}
    {ACCS.map((a) => (b.accs[a] ? <Door key={a} a={a} b={b} now={now} lang={lang} hands={hands} /> : <G key={a} p={doorAt(a)}><R s={[DOOR[0], DOOR[1], 0.07]} m={enamel} q={0.025} /><Many at={row(3, [0, -0.72, 0.036], [0, -0.075, 0])} s={[0.62, 0.028, 0.012]} m={shade} />{b.closed.includes(a) && <Sheet t={plate(`${T.acc[a]}: ${T.ui.closed}`, '', true)} s={[1.02, 0.558]} p={[0, 0.58, 0.038]} />}</G>))}
    {b.manager && <group position={SAFE.c} {...grip(hands, 'manager')}><R s={SAFE.s} m={mat('#17556a', { rough: 0.4, metal: 0.15 })} q={0.06} /><R s={[0.95, 0.7, 0.05]} p={[0, 0, 0.42]} m={mat('#1f6d86', { rough: 0.4, metal: 0.15 })} q={0.02} /><C a={0.2} h={0.08} p={[-0.1, 0, 0.48]} m={M.steel} /><B s={[0.03, 0.15, 0.02]} p={[-0.1, 0.09, 0.53]} m={M.dark} /><B s={[0.34, 0.06, 0.05]} p={[0.27, 0, 0.5]} m={M.steel} />{[-0.4, 0.4].map((x) => <B key={x} s={[0.14, 0.06, 0.6]} p={[x, -0.46, 0]} m={M.darkSteel} />)}</group>}
  </>;
}
/** Paper with a rounded frame, for screens and cards */
export const card = (key: string, w: number, h: number, back: string, more: (c: CanvasRenderingContext2D) => void, r = 0) => tex(key, w, h, (c) => { rounded(c, 0, 0, w, h, r, back); more(c); });
