import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { CameraControls } from '@react-three/drei';
import * as THREE from 'three';
import type { Acc, Action, Board } from '../engine/types';
import type { Day } from '../engine/sim';
import { offers, toolOf } from '../engine/tiers';
import { useGame, wanted, type Session, type View } from '../store/game';
import { dicts, nameOf, type Lang } from '../i18n';
import { EVENT, THING } from '../ui/symbols';
import { geo } from './kitlib';
import { Cabinet, calm, type Hands } from './Cabinet';
import { Desk, Photo } from './Desk';
import { Envelope, Room, Wall } from './Wall';
import { boxOf, COLOR, letterEdge, newsAt, nowOf, targets, thingsOf, type Box, type Now, type V3 } from './layout';

const point = (v: string) => { document.body.style.cursor = v; };
const cube = () => geo('box', () => new THREE.BoxGeometry(1, 1, 1));
const flat = (color: string, more: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color, toneMapped: false, ...more });
/** Frames are drawn over everything, so that no neighbour hides a part of them. */
const wantM = flat(COLOR.want, { depthTest: false }), pickM = flat(COLOR.pick, { depthTest: false }), dropM = flat('#ffffff', { depthTest: false }), placeM = flat('#ffffff', { transparent: true, opacity: 0.4, depthWrite: false });
/** Four bars around the front of a thing */
function Frame({ at, m, more = 0.05 }: { at: Box; m: THREE.Material; more?: number }) {
  const { c, s } = at, w = s[0] / 2 + more, h = s[1] / 2 + more, z = c[2] + s[2] / 2 + 0.03, t = 0.045;
  return <>{([[0, h, 2 * w + t, t], [0, -h, 2 * w + t, t], [-w, 0, t, 2 * h], [w, 0, t, 2 * h]] as const).map(([x, y, a, b], i) => <mesh key={i} position={[c[0] + x, c[1] + y, z]} scale={[a, b, 0.03]} geometry={cube()} material={m} raycast={() => null} renderOrder={6} />)}</>;
}

/* ---------- camera ---------- */
const FOV = 30;
type Region = [V3, V3];
const HOME: Region = [[-6.2, 0, -1.4], [5.7, 5, 0.3]];
const join = (l: Region[]): Region => [[0, 1, 2].map((k) => Math.min(...l.map((r) => r[0][k]))) as V3, [0, 1, 2].map((k) => Math.max(...l.map((r) => r[1][k]))) as V3];
const around = ({ c, s }: Box, more = 0.16): Region => [c.map((v, k) => v - s[k] / 2 - more) as V3, c.map((v, k) => v + s[k] / 2 + more) as V3];
/** The part of the room that a task takes place in: only what is there, so that a small task is shown large. */
function regionOf(s: Session | null, view: View, b: Board): Region {
  if (!s) return HOME; const t = thingsOf(b), box = (l: string[]) => l.flatMap((id) => { const x = boxOf(b, id); return x ? [around(x)] : []; }), rack: Region[] = b.mail.length ? [[[3.4, 2.2, -1.6], [5.6, 4.8, -1.2]]] : [];
  const doors = box(t.doors), desk = [...box(t.desk), ...(t.desk.length ? [[[-0.2, 1.3, -1], [1, 2, 0.3]] as Region] : []), ...(b.drive === 'out' ? [[[3.6, 0.9, -1], [5.3, 1.6, 0.8]] as Region] : [])], wall = [...box(t.wall.filter((x) => !x.startsWith('letter'))), ...rack], pick = { all: [...doors, ...desk, ...wall], doors, desk, wall }[view];
  return join(pick.length ? pick : [...doors, ...desk, ...wall]);
}
/** Pixels above and below the scene that the task card and the controls cover. The card is as tall as its text, so it is measured. */
const covered = (demo: boolean, tall: number): [number, number] => {
  if (demo) { const top = (q: string) => document.querySelector<HTMLElement>(q)?.getBoundingClientRect(), bars = top('[data-bars]'), head = top('[data-head]'), at = top('canvas')?.top ?? 0; if (!bars) return [0, 0]; const foot = tall - (bars.top - at); return [head ? Math.max(14, head.bottom - at - 40) : tall * 0.1, foot > 0 ? foot + 12 : 14]; }
  const card = document.querySelector<HTMLElement>('[data-task]')?.offsetHeight ?? 0; return [Math.min(tall * 0.46, card ? card + 44 : 40), 16];
};
function Rig({ demo, board }: { demo: boolean; board: Board }) {
  const ref = useRef<CameraControls>(null), view = useGame((s) => s.view), face = useGame((s) => s.face), zoom = useGame((s) => s.zoom), size = useThree((s) => s.size), step = useGame((s) => `${demo && s.lang}${s.s?.ref}${s.s?.mode}${s.s?.step}${s.hintsShown}${!!s.s?.failed}${s.s?.clue}`), last = useRef(zoom), shown = useRef(-1), now = useRef(board); now.current = board;
  useEffect(() => {
    const c = ref.current; if (!c) return; const { width: W, height: H } = size, [top, foot] = covered(demo, H), hi = 1 - (2 * top) / H, lo = -1 + (2 * foot) / H, half = Math.tan((FOV * Math.PI) / 360), tilt = demo ? 0.06 : view === 'desk' ? 0.2 : 0.1, glide = shown.current === face && !demo && !calm; shown.current = face;
    const [a, b] = regionOf(demo ? null : useGame.getState().s, view, now.current), mid = [0, 1, 2].map((k) => (a[k] + b[k]) / 2) as V3, st = Math.sin(tilt), ct = Math.cos(tilt), pts: V3[] = []; for (const x of [a[0], b[0]]) for (const y of [a[1], b[1]]) for (const z of [a[2], b[2]]) { const p = [x - mid[0], y - mid[1], z - mid[2]]; pts.push([p[0], p[1] * ct - p[2] * st, p[1] * st + p[2] * ct]); }
    // Moves the camera step by step until the region just fills the free part of the picture.
    let D = 22, ox = 0, oy = 0; for (let k = 0; k < 40; k++) { const n = pts.map((p) => [(p[0] - ox) / ((D - p[2]) * half * (W / H)), (p[1] - oy) / ((D - p[2]) * half)]), xs = n.map((q) => q[0]), ys = n.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); ox += ((x0 + x1) / 2) * D * half * (W / H); oy += ((y0 + y1) / 2 - (hi + lo) / 2) * D * half; D = Math.max(6, D * (0.4 + 0.6 * Math.max((x1 - x0) / 1.92, (y1 - y0) / (hi - lo) / 0.98))); }
    const t: V3 = [mid[0] + ox, mid[1] + oy * ct, mid[2] - oy * st]; void c.setLookAt(t[0], t[1] + D * st, t[2] + D * ct, t[0], t[1], t[2], glide); c.setBoundary(new THREE.Box3(new THREE.Vector3(-8, -1, -2), new THREE.Vector3(8, 7, 2)));
  }, [view, face, size, demo, step]);
  useEffect(() => { const d = zoom - last.current; last.current = zoom; if (d) void ref.current?.dolly(d * ref.current.distance * 0.22, !calm); }, [zoom]);
  return <CameraControls ref={ref} makeDefault minDistance={4} maxDistance={56} minPolarAngle={0.95} maxPolarAngle={1.55} minAzimuthAngle={-0.6} maxAzimuthAngle={0.6} smoothTime={0.3} draggingSmoothTime={0.08} dollyToCursor mouseButtons={demo ? { left: 0, middle: 0, right: 0, wheel: 0 } : { left: 2, middle: 8, right: 1, wheel: 8 }} touches={demo ? { one: 0, two: 0, three: 0 } : { one: 64, two: 1024, three: 0 }} />;
}
function Ready() { const n = useRef(0); useFrame(() => { if (++n.current === 3) useGame.setState({ ready: true }); }); return null; }
/** Draws fewer points when the graphics card cannot keep up. The first pictures do not count, because everything is being loaded then, and neither do long gaps: that is a browser which holds back a covered window. */
let sharpest = 1.75;
function Spare({ less }: { less: (v: number) => void }) {
  const dpr = useThree((s) => s.viewport.dpr), n = useRef(0), sum = useRef(0);
  useFrame((_, dt) => { if (dpr <= 1) return; if (dt > 0.25) { n.current = 20; sum.current = 0; return; } if (++n.current <= 40) return; sum.current += dt; if (n.current < 100) return; if (sum.current / 60 > 0.03) less((sharpest = Math.max(1, dpr * 0.75))); n.current = 20; sum.current = 0; });
  return null;
}
/** Daylight from the upper left. The lamp follows no time of day: the week is shown on its own band. */
const Light = () => <><color attach="background" args={['#cbe5e8']} /><hemisphereLight args={['#f4fbff', '#e3cdb2', 1.25]} /><ambientLight intensity={0.35} /><directionalLight position={[-6, 11, 12]} intensity={2.3} color="#fff6e6" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={8} shadow-camera-bottom={-6} shadow-camera-near={2} shadow-camera-far={36} /></>;

/* ---------- names and news: plain HTML above the canvas ---------- */
interface Tag { el: HTMLElement; at: THREE.Vector3 }
const tags = new Map<string, Tag>();
const hang = (id: string, p: V3) => (el: HTMLElement | null) => { if (el) tags.set(id, { el, at: new THREE.Vector3(...p) }); else tags.delete(id); };
function Track() {
  const v = useRef(new THREE.Vector3());
  useFrame(({ camera, size }) => { for (const t of tags.values()) {
    const q = v.current.copy(t.at).project(camera), half = t.el.offsetWidth / 2 + 6, x = Math.min(size.width - half, Math.max(half, ((q.x + 1) / 2) * size.width)), y = Math.max(t.el.offsetHeight + 4, ((1 - q.y) / 2) * size.height); t.el.style.visibility = q.z < 1 && Math.abs(q.x) < 1.05 && Math.abs(q.y) < 1.15 ? 'visible' : 'hidden'; t.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
  } });
  return null;
}
const Mark = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden><path d={d} /></svg>;
/** The name of anything in the room, by its id */
export function titleOf(lang: Lang, id: string): string {
  const T = dicts[lang], U = T.ui, [kind, name] = id.split(':');
  return kind === 'acc' || kind === 'dev' || kind === 'letter' ? nameOf(lang, kind, name) : kind === 'spot' || kind === 'photo' ? T.spot[name] : ({ post: U.post, wifi: U.router, apps: U.apps, manager: U.manager, tell: U.tell } as Record<string, string>)[kind] ?? '';
}
const over = (b: Board, id: string): V3 | null => { const x = id.startsWith('letter:') && boxOf(b, id) ? letterEdge(b, id.slice(7)) : boxOf(b, id); return x && [x.c[0], x.c[1] + x.s[1] / 2 + 0.05, x.c[2] + x.s[2] / 2]; };
function Names({ board, now, day, hover }: { board: Board; now: Now; day: Day | null; hover: string | null }) {
  const { lang, sel } = useGame(), h = day?.h, /* The sign of the day hangs in the same place, so the name gives way to it. */ id = hover ?? (h ? null : sel), at = id && over(board, id);
  return <div className="pointer-events-none absolute inset-0 overflow-hidden" dir="ltr">
    {now.out.map((a: Acc) => { const p = over(board, `acc:${a}`); return p && <span key={a} className="bubble" ref={hang(`out${a}`, [p[0] - 0.42, p[1] - 1.45, p[2]])} title={dicts[lang].ui.lockedOut}><Mark d={THING.lock} /></span>; })}
    {h && <span key={JSON.stringify(h) + useGame.getState().s?.at} className="bubble" data-ok={day.lines.every((l) => l.ok)} ref={hang('news', newsAt(board, h))}><Mark d={EVENT[h.e]} /></span>}
    {at && <div className="tag-at" ref={hang('name', at)} aria-hidden><span dir="auto" className="tag" data-on={id === sel}>{titleOf(lang, id)}</span></div>}
  </div>;
}

interface Hold { id: string; cx: number; cy: number; moved: boolean }
interface Ghost { id: string; /** Number of the place that is closest, or -1 where it came from */ to: number }
const allowed = (s: Session | null, a: Action) => { const t = toolOf(a); return !!s && (!t || offers(s, t)); };
/** Places for something that is being pulled, as far as this tier has them */
const placesOf = (b: Board, id: string) => targets(b, id).filter((x) => allowed(useGame.getState().s, x.a));
function Actors({ board, now, demo, lang, setHover, ghost, setGhost }: { board: Board; now: Now; demo: boolean; lang: Lang; setHover: (id: string | null) => void; ghost: Ghost | null; setGhost: (g: Ghost | null) => void }) {
  const controls = useThree((s) => s.controls) as unknown as { enabled: boolean } | null, gl = useThree((s) => s.gl), camera = useThree((s) => s.camera), get = useThree((s) => s.get), hold = useRef<Hold | null>(null), last = useRef(ghost), want = wanted(useGame((g) => g.s)), sel = useGame((g) => g.sel); last.current = ghost;
  useEffect(() => { if (import.meta.env.DEV) Object.assign(window, { __three: get }); }, [get]);
  /** The place closest to the pointer, and -1 if that is where it lies already */
  const near = useCallback((id: string, x: number, y: number) => { const b = useGame.getState().s!.board, home = boxOf(b, id), r = gl.domElement.getBoundingClientRect(), v = new THREE.Vector3(); let best = -1, far = Infinity; [home!, ...placesOf(b, id).map((p) => p.at)].forEach((p, i) => { v.set(...p.c).project(camera); const d = Math.hypot(((v.x + 1) / 2) * r.width + r.left - x, ((1 - v.y) / 2) * r.height + r.top - y); if (d < far) { far = d; best = i - 1; } }); return best; }, [gl, camera]);
  useEffect(() => {
    if (demo) return;
    const move = (e: PointerEvent) => { const g = hold.current; if (!g || (!g.moved && Math.hypot(e.clientX - g.cx, e.clientY - g.cy) < 9)) return; const G = useGame.getState(); if (G.s?.status !== 'play' || !boxOf(G.s.board, g.id) || !placesOf(G.s.board, g.id).length) return; g.moved = true; const to = near(g.id, e.clientX, e.clientY); if (last.current?.to !== to || last.current.id !== g.id) setGhost({ id: g.id, to }); point('grabbing'); };
    const up = (e: PointerEvent) => {
      if (controls) controls.enabled = true; if (e.pointerType !== 'mouse') setHover(null); const g = hold.current; hold.current = null; if (!g) return; point(''); const G = useGame.getState(); if (!G.s) return;
      if (g.moved) { const to = last.current?.to ?? -1; setGhost(null); if (to >= 0) G.act(placesOf(G.s.board, g.id)[to].a); return; }
      G.set({ sel: g.id.replace('photo:', 'spot:'), tab: 'things' });
    };
    const stop = () => { if (controls) controls.enabled = true; hold.current = null; setGhost(null); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', stop); return () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', stop); };
  }, [demo, near, controls, setGhost, setHover]);
  const hands = useMemo<Hands>(() => ({
    down: (id, e) => { if (e.button) return; e.stopPropagation(); if (!useGame.getState().s) return; setHover(id); if (controls) controls.enabled = false; hold.current = { id, cx: e.nativeEvent.clientX, cy: e.nativeEvent.clientY, moved: false }; },
    over: (id) => { if (!hold.current) { setHover(id); point(id ? 'pointer' : ''); } },
  }), [controls, setHover]);
  const mine = demo ? undefined : hands, free = ghost ? placesOf(board, ghost.id) : [], to = ghost && ghost.to >= 0 ? free[ghost.to] : undefined, held = to ? ghost!.id : null, frame = (id: string) => (id.startsWith('letter:') ? letterEdge(board, id.slice(7)) : boxOf(board, id)), picked = sel && !ghost && !demo ? frame(sel) : null;
  return <><Room /><Light /><Cabinet b={board} now={now} lang={lang} hands={mine} /><Desk b={board} now={now} hands={mine} held={held} /><Wall b={board} lang={lang} hands={mine} held={held} />
    {!demo && !ghost && want.filter((id) => id !== sel).map((id) => { const x = frame(id); return x && <Frame key={id} at={x} m={wantM} />; })}{picked && <Frame at={picked} m={pickM} />}
    {free.map((p, i) => <mesh key={i} position={p.at.c} scale={p.at.s} geometry={cube()} material={placeM} raycast={() => null} />)}{to && <><Frame at={to.at} m={dropM} />{ghost!.id.startsWith('photo:') ? <Photo at={ghost!.id.slice(6) as 'phone'} p={[to.at.c[0], to.at.c[1], to.at.c[2] + 0.12]} /> : ghost!.id.startsWith('letter:') ? <Envelope id={ghost!.id.slice(7)} p={[to.at.c[0], to.at.c[1], to.at.c[2] + 0.12]} /> : null}</>}</>;
}
/** `at`: days of the week that have passed, for a room outside a job. In a job the day comes from there. */
export default function Scene({ board, day = null, demo = false }: { board: Board; day?: Day | null; demo?: boolean }) {
  const [hover, setHover] = useState<string | null>(null), [ghost, setGhost] = useState<Ghost | null>(null), down = useRef(0), [sharp, setSharp] = useState(sharpest), lang = useGame((s) => s.lang), now = useMemo(() => nowOf(board, day), [board, day]);
  useEffect(() => () => point(''), []);
  const shown = hover && boxOf(board, hover) ? hover : null;
  return <><Canvas shadows="percentage" dpr={[1, sharp]} gl={{ toneMapping: THREE.NeutralToneMapping }} camera={{ fov: FOV, near: 1, far: 160, position: [0, 4, 26] }} style={{ touchAction: demo ? 'auto' : 'none' }} onPointerLeave={() => setHover(null)} onPointerDown={() => { down.current = performance.now(); }} onPointerMissed={() => { if (!demo && performance.now() - down.current < 400) useGame.setState({ sel: null }); }}>
    <Actors board={board} now={now} demo={demo} lang={lang} setHover={setHover} ghost={ghost} setGhost={setGhost} /><Rig demo={demo} board={board} /><Ready /><Spare less={setSharp} /><Track />
  </Canvas>{!ghost && <Names board={board} now={now} day={day} hover={demo ? null : shown} />}</>;
}
