import * as THREE from 'three';
import type { Board, Detail } from '../engine/types';
import { SAYS } from '../engine/parts';
import { dicts, type Lang } from '../i18n';
import { AUD, DETAIL, SAY } from '../ui/symbols';
import { B, G, geo, mat, R } from './kitlib';
import { badge, disc, rounded, sign, strip } from './draw';
import { card, grip, Sheet, type Hands } from './Cabinet';
import { CLOUD, COLOR, CORK, letterBox, RACK, SHELF, WALL, WINDOW, type V3 } from './layout';

const frame = mat('#f7f5ef', { rough: 0.5 }), cork = mat('#d9a86c', { rough: 0.95 }), rail = mat('#f58aa7', { rough: 0.4 }), back = mat('#0f4a5e', { rough: 0.7 }), puff = mat('#ffffff', { rough: 0.95, emissive: '#dff1f8', glow: 0.18 }), letter = mat('#fffdf6', { rough: 0.8 });
/** The room itself: one painted wall and a floor. Wide enough that no window shows an end of it. */
export const Room = () => <><mesh position={[0, 8, WALL - 0.02]} material={mat('#cbe5e8', { rough: 0.95 })} receiveShadow><planeGeometry args={[60, 16]} /></mesh><mesh position={[0, 0.62, WALL - 0.01]} material={mat('#a9d0d6', { rough: 0.9 })} receiveShadow><planeGeometry args={[60, 1.24]} /></mesh><B s={[60, 0.05, 0.04]} p={[0, 1.26, WALL]} m={frame} noShadow /><B s={[60, 0.16, 0.05]} p={[0, 0.08, WALL]} m={frame} noShadow /><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 6]} material={mat('#e9dfcf', { rough: 0.9 })} receiveShadow><planeGeometry args={[60, 16]} /></mesh></>;

/** The posted picture: a house, a child with a school badge, and what the phone added. Whatever is hidden lies under a strip. */
const picture = (shows: Detail[]) => card(`post${shows}`, 720, 560, '#ffffff', (c) => {
  c.save(); c.beginPath(); c.rect(18, 18, 684, 524); c.clip(); c.fillStyle = '#9ed7ee'; c.fillRect(0, 0, 720, 380); c.fillStyle = '#86bf6a'; c.fillRect(0, 380, 720, 180); disc(c, 620, 96, 44, '#ffd21f');
  c.fillStyle = '#f3e3c8'; c.fillRect(60, 190, 330, 230); c.fillStyle = '#c0533f'; c.beginPath(); c.moveTo(34, 196); c.lineTo(225, 66); c.lineTo(416, 196); c.fill(); rounded(c, 100, 236, 78, 78, 6, '#5ea7c9'); rounded(c, 206, 262, 84, 158, 6, '#7a4f2c');
  rounded(c, 470, 296, 130, 190, 34, '#2f6fd0'); disc(c, 535, 232, 62, '#b8764a'); c.fillStyle = '#3a241a'; c.beginPath(); c.arc(535, 222, 64, Math.PI, 0); c.fill(); disc(c, 513, 236, 7, '#1b2125'); disc(c, 557, 236, 7, '#1b2125'); c.strokeStyle = '#1b2125'; c.lineWidth = 5; c.beginPath(); c.arc(535, 248, 20, 0.3, Math.PI - 0.3); c.stroke();
  const spot: Record<Detail, [number, number, number, number, () => void]> = {
    school: [482, 322, 106, 84, () => { rounded(c, 486, 326, 98, 76, 12, '#ffffff'); sign(c, DETAIL.school, 535, 364, 70, COLOR.ink, 2); }], street: [304, 214, 106, 66, () => { rounded(c, 306, 216, 102, 62, 8, '#24357f'); c.fillStyle = '#fff'; c.font = '700 48px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('12', 357, 249); }],
    place: [30, 452, 220, 78, () => { rounded(c, 32, 454, 216, 74, 37, 'rgba(15,52,66,0.9)'); sign(c, DETAIL.place, 74, 490, 50, '#ffffff', 2.2); c.fillStyle = '#ffffff'; c.fillRect(110, 474, 104, 10); c.fillRect(110, 496, 72, 10); }], dates: [470, 28, 226, 74, () => { rounded(c, 472, 30, 222, 70, 12, '#ffffff'); sign(c, DETAIL.dates, 514, 65, 50, COLOR.ink, 2); c.fillStyle = COLOR.ink; c.font = '700 34px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('12–26', 616, 67); }],
  };
  for (const [k, [x, y, w, h, show]] of Object.entries(spot)) if (shows.includes(k as Detail)) show(); else { rounded(c, x - 4, y - 4, w + 8, h + 8, 6, '#6d7f86'); c.save(); c.beginPath(); c.rect(x - 4, y - 4, w + 8, h + 8); c.clip(); c.strokeStyle = '#82949b'; c.lineWidth = 12; for (let i = -h; i < w + h; i += 34) { c.beginPath(); c.moveTo(x + i, y + h + 8); c.lineTo(x + i + h + 16, y - 8); c.stroke(); } c.restore(); } c.restore();
});
const STAMP: Record<string, string> = { prize: '#ee7f1a', lesson: '#2f9a55', full: '#8a4fc7', signin: '#0b6e8f', friend: '#2f6fd0', code: '#d8372f', parcel: '#96602f', secret: '#24357f' };
const cover = (id: string) => card(`env${id}`, 300, 210, '#fffdf6', (c) => { c.strokeStyle = '#b9b09a'; c.lineWidth = 5; c.strokeRect(3, 3, 294, 204); c.beginPath(); c.moveTo(4, 6); c.lineTo(150, 122); c.lineTo(296, 6); c.stroke(); disc(c, 42, 160, 26, STAMP[id]); });
export const Envelope = ({ id, p, hands }: { id: string; p: V3; hands?: Hands }) => <group position={p} {...grip(hands, `letter:${id}`)}><B s={[0.6, 0.42, 0.014]} m={letter} /><Sheet t={cover(id)} s={[0.6, 0.42]} p={[0, 0, 0.0085]} /></group>;

export function Wall({ b, lang, hands, held }: { b: Board; lang: Lang; hands?: Hands; held: string | null }) {
  const [wx, wy, wz] = WINDOW.c, [w, h] = WINDOW.s;
  return <><G p={[wx, wy, wz]}><mesh position={[0, 0, -0.02]} geometry={geo('plane', () => new THREE.PlaneGeometry(1, 1))} scale={[w, h, 1]} material={mat('#8fd0ee', { emissive: '#8fd0ee', glow: 0.35, rough: 1 })} />{[[0, h / 2, w + 0.12, 0.1], [0, -h / 2, w + 0.24, 0.12], [-w / 2, 0, 0.1, h], [w / 2, 0, 0.1, h], [0, 0, 0.06, h]].map(([x, y, a, e], i) => <B key={i} s={[a, e, 0.1]} p={[x, y, 0.02]} m={frame} />)}</G>
    {b.accs.cloud && <group position={CLOUD.c} {...grip(hands, 'spot:cloud')}>{([[-0.42, -0.12, 0.3], [0.42, -0.12, 0.28], [-0.12, 0.14, 0.38], [0.24, 0.08, 0.3], [0, -0.16, 0.32]] as V3[]).map(([x, y, r], i) => <mesh key={i} position={[x, y, 0]} scale={[r, r, r * 0.62]} geometry={geo('puff', () => new THREE.SphereGeometry(1, 28, 20))} material={puff} castShadow />)}</group>}
    {b.post && <group position={CORK.c} {...grip(hands, 'post')}><R s={[CORK.s[0], CORK.s[1], 0.08]} m={frame} q={0.03} /><B s={[CORK.s[0] - 0.14, CORK.s[1] - 0.14, 0.02]} p={[0, 0, 0.04]} m={cork} /><Sheet t={picture(b.post.shows)} s={[1.62, 1.26]} p={[0, 0.15, 0.056]} r={[0, 0, 0.012]} /><Sheet t={strip(dicts[lang].aud[b.post.to], AUD[b.post.to])} s={[1.4, 0.24]} p={[0, -0.67, 0.056]} />{[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.74, 0.08]} geometry={geo('pinhead', () => new THREE.SphereGeometry(0.045, 14, 10))} material={rail} castShadow />)}</group>}
    {b.mail.length > 0 && <><G p={RACK.c}><R s={[RACK.s[0], RACK.s[1], 0.08]} p={[0, 0, -0.06]} m={back} q={0.03} /></G>{SHELF.map((y, i) => <G key={y} p={[RACK.c[0], y, WALL]}><B s={[RACK.s[0] - 0.1, 0.12, 0.05]} p={[0, -0.21, 0.36]} m={rail} /><B s={[RACK.s[0] - 0.1, 0.04, 0.3]} p={[0, -0.25, 0.2]} m={rail} />{i > 0 && <Sheet t={badge(SAY[SAYS[i - 1]], COLOR.cream, COLOR.ink)} s={[0.3, 0.3]} p={[-0.84, 0.03, 0.2]} clear />}</G>)}
      {b.mail.map((l) => held !== `letter:${l.id}` && <Envelope key={l.id} id={l.id} p={letterBox(b, l.id).c} hands={hands} />)}</>}</>;
}
