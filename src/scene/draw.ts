import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import type { Make } from '../engine/types';
import { BOW, HOLE, shankOf } from '../ui/symbols';
import { FONT, geo, tex } from './kitlib';
import { COLOR } from './layout';

type Ctx = CanvasRenderingContext2D;
/** Draws one of the shared line drawings with its middle at x, y. */
export function sign(c: Ctx, d: string, x: number, y: number, size: number, color: string, width = 1.7) { c.save(); c.translate(x - size / 2, y - size / 2); c.scale(size / 24, size / 24); c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); c.restore(); }
export const rounded = (c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
export function disc(c: Ctx, x: number, y: number, r: number, fill: string) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
/** One line of text, made smaller until it fits. */
export function word(c: Ctx, text: string, x: number, y: number, max: number, size: number, color: string, weight = 700) { c.font = `${weight} ${size}px ${FONT}`; const w = c.measureText(text).width; if (w > max) c.font = `${weight} ${(size * max) / w}px ${FONT}`; c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y); }
/** Name plate of a door: its drawing above its name */
export const plate = (name: string, d: string, faint = false) => tex(`plate|${name}|${faint}`, 512, 280, (c, w, h) => { c.fillStyle = faint ? '#f4a3ba' : COLOR.cream; c.fillRect(0, 0, w, h); const ink = faint ? '#8c3450' : COLOR.ink; if (!faint) sign(c, d, w / 2, 98, 150, ink, 1.6); word(c, name, w / 2, faint ? h / 2 : 222, w * 0.92, faint ? 72 : 84, ink); });
export const strip = (name: string, d: string) => tex(`strip|${name}`, 640, 110, (c, w, h) => { c.fillStyle = COLOR.cream; c.fillRect(0, 0, w, h); c.font = `700 58px ${FONT}`; const t = Math.min(c.measureText(name).width, w - 150), x = (w - t - 80) / 2; sign(c, d, x + 34, h / 2, 68, COLOR.ink, 2); word(c, name, x + 80 + t / 2, h / 2 + 3, w - 150, 58, COLOR.ink); });
export const badge = (d: string, back: string, ink: string) => tex(`badge|${d}|${back}`, 128, 128, (c) => { disc(c, 64, 64, 62, back); sign(c, d, 64, 64, 78, ink, 2.1); });

/* ---------- keys, cut out of the same drawings that the panel shows ---------- */
const loader = new SVGLoader();
/** The drawing is 24 wide and 46 high with y pointing down. Turned half round x it stands upright, with its face to the front. */
const cut = (key: string, list: string[], depth: number) => geo(key, () => { const shapes = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg">${list.map((d) => `<path d="${d}"/>`).join('')}</svg>`).paths.flatMap((p) => SVGLoader.createShapes(p)), g = new THREE.ExtrudeGeometry(shapes, { depth, bevelThickness: 0.5, bevelSize: 0.35, bevelSegments: 2, curveSegments: 16 }); g.translate(-12, -23, 0); g.rotateX(Math.PI); g.translate(0, 0, depth); return g; });
export const bowGeo = (id: string) => cut(`bow${id}`, [BOW[id].d], 2.6);
export const shankGeo = (m: Make) => cut(`shank${m}`, shankOf(m).split(/(?<=z)/), 1.8);
export const holeAt = (id: string) => 23 - (HOLE[id] ?? 12);
