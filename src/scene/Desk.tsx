import * as THREE from 'three';
import type { App, Board, Dev, Spot } from '../engine/types';
import { APP, DEV, SPOT, THING } from '../ui/symbols';
import { B, C, G, geo, M, mat, R } from './kitlib';
import { disc, rounded, sign } from './draw';
import { card, grip, Sheet, type Hands } from './Cabinet';
import { COLOR, DESK, DEVICE, driveBox, photoAt, ROUTER, TOP, type Now, type V3 } from './layout';

const birch = mat('#ecd3a8', { rough: 0.6 }), edge = mat('#d4b27f', { rough: 0.7 }), legs = mat('#f4f1ea', { rough: 0.5 }), body = mat('#17343f', { rough: 0.35, metal: 0.2 }), silver = mat('#d6dde1', { rough: 0.35, metal: 0.45 }), shell = mat('#fbfaf6', { rough: 0.4 }), cable = mat('#0f3442', { rough: 0.5 }), box = mat('#0b6e8f', { rough: 0.4 }), water = mat('#4fa8d8', { rough: 0.08, opacity: 0.55 }), led = mat('#58e08a', { emissive: '#58e08a', glow: 1.4 });
const TILE: Record<App, string> = { torch: '#f0a62b', map: '#2f9a55', puzzle: '#8a4fc7' };
/** What a screen shows: a lock or the open device, and in its corners what is wrong with it. */
function screen(d: Dev, o: { lock: boolean; fresh: boolean; sick: boolean; hurt: boolean; apps: App[] }) {
  const [w, h] = d === 'phone' ? [280, 560] : d === 'laptop' ? [660, 416] : [440, 580];
  return card(`screen${d}${JSON.stringify(o)}`, w, h, o.hurt ? '#1b2125' : o.lock ? '#0b6e8f' : '#dff2f4', (c) => {
    if (o.hurt) { c.strokeStyle = '#56646b'; c.lineWidth = 5; c.beginPath(); c.moveTo(w * 0.7, 0); c.lineTo(w * 0.45, h * 0.24); c.lineTo(w * 0.62, h * 0.4); c.moveTo(w * 0.45, h * 0.24); c.lineTo(w * 0.1, h * 0.3); c.stroke(); sign(c, 'M12 3.500l10 17.500H2zM12 9.500v5.500M12 18v.01', w / 2, h * 0.6, 170, '#ffd21f', 1.8); return; }
    if (o.lock) { c.fillStyle = '#0f7fa4'; c.beginPath(); c.arc(w * 0.85, h * 0.95, w * 0.62, 0, 7); c.fill(); disc(c, w / 2, h / 2, 82, '#ffffff'); sign(c, THING.lock, w / 2, h / 2 - 4, 108, COLOR.ink, 1.9); }
    else if (d === 'laptop') { rounded(c, 40, 36, 420, 300, 14, '#ffffff'); c.fillStyle = COLOR.pink; c.fillRect(40, 60, 420, 34); c.fillStyle = '#a9c3ca'; [130, 170, 210, 250].forEach((y, i) => c.fillRect(70, y, [330, 280, 350, 190][i], 16)); rounded(c, 490, 70, 130, 170, 14, '#ffffff'); disc(c, 555, 130, 34, '#a9c3ca'); }
    else { (o.apps.length ? o.apps : (['', '', '', ''] as const)).forEach((a, i) => { const n = 90, x = w / 2 + (i % 2 ? 62 : -62), y = h * 0.28 + Math.floor(i / 2) * 126; rounded(c, x - n / 2, y - n / 2, n, n, 22, a ? TILE[a] : ['#f58aa7', '#2f6fd0', '#2f9a55', '#f0a62b'][i]); if (a) sign(c, APP[a], x, y, 66, '#ffffff', 1.9); }); rounded(c, w / 2 - 70, h - 40, 140, 12, 6, '#8fb0b8'); }
    if (!o.fresh) { disc(c, w - 56, 56, 42, '#ffd21f'); sign(c, THING.update, w - 56, 56, 60, COLOR.ink, 2.4); } if (o.sick) { disc(c, 66, h - 66, 54, '#ffd21f'); sign(c, THING.eye, 66, h - 66, 80, COLOR.ink, 2.1); }
  }, 10);
}
const missing = (d: Dev) => card(`gone${d}`, 280, 420, 'rgba(255,255,255,0.35)', (c) => { c.strokeStyle = COLOR.ink; c.lineWidth = 7; c.setLineDash([24, 18]); c.strokeRect(10, 10, 260, 400); c.setLineDash([]); sign(c, DEV[d], 140, 210, 170, COLOR.ink, 1.3); }, 0);
function Device({ d, b, now, hands }: { d: Dev; b: Board; now: Now; hands?: Hands }) {
  const x = b.devs[d]!, { c, s } = DEVICE[d], hurt = now.hurt.includes(d), t = screen(d, { ...x, hurt, apps: d === 'phone' ? (Object.keys(b.apps) as App[]) : [] });
  if (now.gone.includes(d)) return <group {...grip(hands, `dev:${d}`)}><Sheet t={missing(d)} s={[s[0], s[1]]} p={[c[0], TOP + s[1] / 2 + 0.02, c[2]]} clear /></group>;
  if (d === 'laptop') return <group position={[c[0], TOP, c[2]]} {...grip(hands, 'dev:laptop')}><R s={[1.42, 0.06, 0.95]} p={[0, 0.04, 0.12]} m={silver} q={0.025} /><B s={[1.22, 0.01, 0.4]} p={[0, 0.073, 0.06]} m={body} noShadow /><B s={[0.4, 0.008, 0.24]} p={[0, 0.073, 0.42]} m={M.steel} noShadow /><G p={[0, 0.06, -0.34]} r={[-0.16, 0, 0]}><R s={[1.42, 0.94, 0.045]} p={[0, 0.48, 0]} m={body} q={0.02} /><Sheet t={t} s={[1.32, 0.83]} p={[0, 0.49, 0.025]} /></G></group>;
  const [w, h] = d === 'phone' ? [0.56, 1.08] : [0.92, 1.18];
  return <group position={[c[0], TOP, c[2]]} {...grip(hands, `dev:${d}`)}><B s={[w * 0.6, 0.05, 0.36]} p={[0, 0.025, -0.02]} m={legs} /><B s={[w * 0.6, 0.12, 0.05]} p={[0, 0.07, 0.15]} m={legs} /><G p={[0, 0.06, 0.06]} r={[-0.17, 0, 0]}><R s={[w, h, 0.06]} p={[0, h / 2, 0]} m={body} q={0.03} /><Sheet t={t} s={[w - 0.08, h - 0.09]} p={[0, h / 2, 0.033]} /></G></group>;
}
function Router({ b, hands }: { b: Board; hands?: Hands }) {
  const { c } = ROUTER, w = b.wifi!, note = w.own ? card('own', 160, 100, COLOR.cream, (k) => sign(k, THING.lock, 80, 50, 80, COLOR.ink, 2.2), 12) : card('sticker', 260, 130, '#ffd21f', (k) => { sign(k, 'M3.500 9.500a12 12 0 0 1 17 0M6.500 13a8 8 0 0 1 11 0M9.500 16.200a4 4 0 0 1 5 0M12 19.500v.01', 62, 60, 92, COLOR.ink, 2.4); k.fillStyle = COLOR.ink; for (let i = 0; i < 6; i++) k.fillRect(122 + i * 21, 56, 13, 22); }, 8);
  return <group position={[c[0], TOP, c[2]]} {...grip(hands, 'wifi')}><R s={[0.92, 0.3, 0.36]} p={[0, 0.17, 0]} m={shell} q={0.06} />{[-0.36, 0.36].map((x) => <C key={x} a={0.022} h={0.52} p={[x, 0.54, -0.1]} r={[0, 0, x > 0 ? -0.12 : 0.12]} m={body} />)}{[-0.36, -0.29, -0.22].map((x) => <B key={x} s={[0.035, 0.035, 0.01]} p={[x, 0.25, 0.182]} m={led} noShadow />)}<Sheet t={note} s={w.own ? [0.3, 0.19] : [0.48, 0.24]} p={[0.14, 0.16, 0.184]} />
    {w.guest && <G p={[0, 0.32, 0.02]}><B s={[0.02, 0.1, 0.02]} p={[0, 0.03, 0]} m={M.steel} /><R s={[0.4, 0.4, 0.03]} p={[0, 0.27, 0]} m={box} q={0.012} /><Sheet t={card('guest', 128, 128, '#0b6e8f', (k) => sign(k, THING.guest, 64, 64, 104, '#ffffff', 2.2))} s={[0.36, 0.36]} p={[0, 0.27, 0.018]} /></G>}</group>;
}
const wire = () => geo('wire', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[4.22, 1.58, -0.36], [4.1, 1.53, 0.1], [3.3, 1.53, 0.26], [2.62, 1.53, 0.16], [2.33, 1.545, -0.12]].map((p) => new THREE.Vector3(...(p as V3)))), 40, 0.022, 8));
const snap = () => card('snap', 210, 250, '#ffffff', (c) => { c.fillStyle = '#8fd0ea'; c.fillRect(14, 14, 182, 178); c.fillStyle = '#f7dc9a'; c.fillRect(14, 140, 182, 52); c.fillStyle = '#3c93bd'; c.fillRect(14, 112, 182, 30); disc(c, 158, 52, 20, '#ffd21f'); disc(c, 84, 112, 21, '#b8764a'); rounded(c, 58, 132, 52, 60, 14, '#d8372f'); });
/** A photo on a card. It lies wherever there is a copy. */
export const Photo = ({ at, p, hands }: { at: Spot; p: V3; hands?: Hands }) => <group position={p} rotation={[at === 'cloud' ? 0 : -0.1, 0, at === 'cloud' ? -0.06 : 0]} {...grip(hands, `photo:${at}`)}><R s={[0.42, 0.5, 0.025]} m={shell} q={0.01} /><Sheet t={snap()} s={[0.42, 0.5]} p={[0, 0, 0.0135]} /></group>;
export function Desk({ b, now, hands, held }: { b: Board; now: Now; hands?: Hands; held: string | null }) {
  const out = b.drive === 'out', dx = driveBox(b), [cx, cy, cz] = DESK.c, [w, h, d] = DESK.s;
  return <><R s={[w, h, d]} p={[cx, cy, cz]} m={birch} q={0.04} />{[-1.2, 3.35].map((x) => <B key={x} s={[0.1, TOP - 0.12, 1.7]} p={[x, (TOP - 0.12) / 2, cz]} m={legs} />)}<B s={[4.5, 0.5, 0.05]} p={[1.08, 1.1, -1.4]} m={legs} />
    <G p={[4.4, 0, cz]}><B s={[1.7, 0.06, 1.7]} p={[0, 0.03, 0]} m={legs} /><B s={[0.06, TOP - 0.12, 1.7]} p={[-0.82, 0.69, 0]} m={legs} /><B s={[0.06, TOP - 0.12, 1.7]} p={[0.82, 0.69, 0]} m={legs} /><B s={[1.7, TOP - 0.12, 0.05]} p={[0, 0.69, -0.82]} m={legs} /><R s={[1.56, 0.84, 0.05]} p={[0, 0.5, 0.86]} m={birch} q={0.015} /><C a={0.05} h={0.06} p={[0, 0.72, 0.91]} m={edge} />
      <G p={[0, 1.16, out ? 0.84 : 0]}><R s={[1.56, 0.36, 0.05]} p={[0, 0, 0.86]} m={birch} q={0.015} /><C a={0.05} h={0.06} p={[0, 0, 0.91]} m={edge} />{out && <><B s={[1.5, 0.03, 1.1]} p={[0, -0.15, 0.3]} m={edge} />{[-0.75, 0.75].map((x) => <B key={x} s={[0.03, 0.26, 1.1]} p={[x, -0.02, 0.3]} m={edge} />)}</>}</G></G>
    {(Object.keys(b.devs) as Dev[]).map((k) => <Device key={k} d={k} b={b} now={now} hands={hands} />)}{b.wifi && <Router b={b} hands={hands} />}
    {b.drive && <group position={dx.c} {...grip(hands, 'spot:drive')} visible={held !== 'spot:drive'}><R s={[dx.s[0], dx.s[1], 0.15]} m={now.drive ? box : mat('#5d6b70')} q={0.04} /><Sheet t={card('drive', 140, 200, '#0b6e8f', (c) => { sign(c, SPOT.drive, 70, 82, 104, '#ffffff', 1.7); disc(c, 70, 172, 9, out ? '#0f3442' : '#58e08a'); })} s={[0.38, 0.54]} p={[0, 0, 0.077]} /></group>}
    {b.drive === 'in' && held !== 'spot:drive' && <mesh geometry={wire()} material={cable} castShadow />}
    {now.photos.map((at) => (at === 'phone' && now.gone.includes('phone') ? null : <Photo key={at} at={at} p={photoAt(b, at)} hands={hands} />))}
    {now.flood && <mesh position={[2.9, TOP + 0.012, -0.2]} scale={[2, 1, 0.68]} geometry={geo('pool', () => new THREE.CylinderGeometry(1, 1.02, 0.02, 48))} material={water} />}</>;
}
