import type { Acc, App, Aud, Detail, Dev, Happening, Make, Perm, Say, Spot } from '../engine/types';

/** Line drawings on a field of 24 by 24. The picture draws them on doors and screens, the panel beside the names. */
const pin = 'M12 21c-4-5-6.500-8-6.500-11.500a6.500 6.500 0 0 1 13 0C18.500 13 16 16 12 21zM12 7.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', people = 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.300a3.500 3.500 0 0 1 0 6.500M18 14.300c2.200.8 3.500 2.700 3.500 5.700', mail = 'M3.500 6h17v12h-17zM3.500 6.500l8.500 6.500 8.500-6.500', cap = 'M12 5L2.500 9.500 12 14l9.500-4.500zM6.500 11.500V16c3 2.500 8 2.500 11 0v-4.500M21.500 9.500V15', photo = 'M4 5h16v14H4zM4 16l5-5 4 4 2.500-2.500L20 17M15.500 9v.01', person = 'M12 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM5 20.500c0-4.500 3-7 7-7s7 2.500 7 7', drop = 'M12 3.500c3.500 4.300 5.500 7 5.500 10a5.500 5.500 0 0 1-11 0c0-3 2-5.700 5.500-10z', cloud = 'M7 18.500a4.300 4.300 0 0 1 .4-8.600 5.600 5.600 0 0 1 10.700 1.300 3.700 3.700 0 0 1-.4 7.300z', phone = 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18.500h2', laptop = 'M5 5h14v10H5zM2.500 18.500h19l-2.500-3.500H5z';
export const ACC: Record<Acc, string> = {
  mail, chat: 'M4 5h16v11h-8l-4.500 4v-4H4zM8 9h8M8 12h5', school: cap, cloud,
  game: 'M7.500 7.500h9a5 5 0 0 1 4.900 4l.9 4.500a2.300 2.300 0 0 1-4 1.900L16 15.500H8l-2.300 2.400a2.300 2.300 0 0 1-4-1.900l.9-4.500a5 5 0 0 1 4.900-4zM8 10v3M6.500 11.500h3M15.500 10.500v.01M17.500 12.500v.01', forum: 'M3 4.500h12v8H9l-3.500 3v-3H3zM18 8.500h3v8h-2v3.500l-3.500-3.500H11',
};
export const DEV: Record<Dev, string> = { phone, laptop, tablet: 'M5.500 3h13a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM12 18.500v.01' };
export const SPOT: Record<Spot, string> = { phone, laptop, drive: 'M7 3h10v14H7zM10 13.500h4M12 17v4M10 7h4', cloud };
export const APP: Record<App, string> = { torch: 'M8 3h8v4l-2 3v11h-4V10L8 7zM8 7h8M12 12.500v2.500', map: pin, puzzle: 'M5 8.500h4.200a2.500 2.500 0 1 1 4.600 0H18v4.200a2.500 2.500 0 1 1 0 4.600V20.500H5z' };
export const PERM: Record<Perm, string> = { place: pin, contacts: people, mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21', photos: photo };
export const DETAIL: Record<Detail, string> = { school: cap, street: 'M4 11l8-6.500 8 6.500M6.500 9.500V19.500h11V9.500M10.500 19.500V14h3v5.500', place: pin, dates: 'M4 6h16v14H4zM4 10.500h16M8 3.500v4M16 3.500v4' };
export const AUD: Record<Aud, string> = { all: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3.500 3.500 3.500 14.500 0 18M12 3c-3.500 3.500-3.500 14.500 0 18', friends: people, family: 'M4 11l8-6.500 8 6.500M6 9.500V20h12V9.500M12 17.300c-4-2.600-2.800-5.300-1-5.300.5 0 1 .5 1 1 0-.5.500-1 1-1 1.800 0 3 2.700-1 5.300z' };
export const SAY: Record<Say, string> = { open: 'M5 12.500l4.500 4.500L19 7.500', check: 'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a1.500 1.500 0 0 1-1.500 1.500A15.500 15.500 0 0 1 3.500 5.500 1.500 1.500 0 0 1 5 4z', report: 'M6 21V4M6 4.500h12l-2.500 4 2.500 4H6' };
export const EVENT: Record<Happening['e'], string> = {
  leak: 'M6 3h9l4 4v14H6zM9 10h7M9 13.500h7M9 17h4', guess: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.300 9.500a2.700 2.700 0 1 1 3.900 2.500c-.9.400-1.200 1-1.200 2M12 16.800v.01', lost: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L21 21', broken: 'M7 3h10v18H7zM10.500 3l3 6-4 3.500 4 8.500',
  bad: 'M8.500 9a3.500 3.500 0 0 1 7 0M7.500 9h9v5.500a4.500 4.500 0 0 1-9 0zM12 9v10M3.500 8l4 2.500M20.500 8l-4 2.500M3 14.500h4.500M16.500 14.500H21M4.500 20.500l3.500-3M19.500 20.500l-3.500-3', app: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z', visit: person, passer: 'M3.500 9.500a12 12 0 0 1 17 0M6.500 13a8 8 0 0 1 11 0M9.500 16.200a4 4 0 0 1 5 0M12 19.500v.01',
  reader: 'M2.500 12c5-8 14-8 19 0-5 8-14 8-19 0zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', contact: people, letters: mail, busy: 'M10 4h9v16h-9M3.500 12H14M10.500 8.500L14 12l-3.500 3.500', back: 'M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3', beg: 'M4 5h16v11h-8l-4.500 4v-4H4zM12 7.500v3.500M12 13.500v.01', flood: drop,
};
export const THING = {
  post: photo, wifi: 'M4 14h16v5H4zM7.500 16.500v.01M11 16.500h5.500M17 14V8M8 8.500a6 6 0 0 1 8 0M10 11a3 3 0 0 1 4 0', apps: EVENT.app, manager: 'M4 4h16v14H4zM6.500 18v2.500M17.500 18v2.500M12 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 5.800V8M12 14v2.200M6.800 11H9M15 11h2.200', tell: 'M4 10v4h3l8 4.500v-13L7 10zM18 9.500a4 4 0 0 1 0 5M8 14.500l1.500 5h2.500', letter: mail,
  two: 'M3 9.500h4v5H3zM17 9.500h4v5h-4zM5 12h13M12 12V8.500', codes: EVENT.leak, lock: 'M5.500 11h13v9h-13zM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 14.500v2', update: 'M12 20V5M6.500 10.500L12 5l5.500 5.500', clean: 'M14 3l-3.500 8.500M7 11l8.500 3.500L13 21H4.500zM8.500 16.500l-1 4M17.500 5v3M16 6.500h3M20 10.500v2M19 11.500h2', guest: person, eye: EVENT.reader, back: EVENT.back, key: 'M8 4a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM11.200 11.700L20 20.500M16.500 17l2.500-2.500', phrase: 'M3 8h7v3.500H3zM13 8h8v3.500h-8zM3 14.500h9V18H3zM15 14.500h6V18h-6z', check: SAY.check, copy: photo, drive: SPOT.drive, perm: EVENT.app,
} as const;

/* ---------- keys: one colour and one shape for each password ---------- */
const poly = (n: number, r: number, inner = 0, cy = 12) => { const m = inner ? n * 2 : n; return `M${Array.from({ length: m }, (_, i) => { const a = (i / m) * Math.PI * 2 - Math.PI / 2, k = inner && i % 2 ? inner : r; return `${(12 + Math.cos(a) * k).toFixed(2)} ${(cy + Math.sin(a) * k).toFixed(2)}`; }).join('L')}z`; };
/** The head of each key. Colours never stand alone: each has a shape of its own. No key is a yellow triangle, which means danger. */
export const BOW: Record<string, { c: string; d: string }> = {
  a: { c: '#d8372f', d: 'M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 0 0 0-21z' }, b: { c: '#2f6fd0', d: 'M2.500 2.500h19v19h-19z' }, c: { c: '#f2b705', d: poly(5, 12.5, 6, 13) }, d: { c: '#2f9a55', d: 'M12 0L24 12 12 24 0 12z' },
  e: { c: '#8a4fc7', d: 'M7.030 7.030A5 5 0 1 1 16.970 7.030A5 5 0 1 1 16.970 16.970A5 5 0 1 1 7.030 16.970A5 5 0 1 1 7.030 7.030z' }, f: { c: '#ee7f1a', d: poly(6, 12) }, g: { c: '#1fb0c2', d: 'M12 23C4 16.500 0.500 13 0.500 8.500A5.900 5.900 0 0 1 12 6A5.900 5.900 0 0 1 23.500 8.500C23.500 13 20 16.500 12 23z' }, h: { c: '#96602f', d: 'M12 1L23.500 22.500H0.500z' },
  i: { c: '#24357f', d: 'M8 1h8v7h7v8h-7v7H8v-7H1V8h7z' }, j: { c: '#96c62c', d: 'M12 0C16.500 6 21 9.500 21 14.500A9 9 0 0 1 3 14.500C3 9.500 7.500 6 12 0z' }, k: { c: '#ffffff', d: poly(5, 12, 0, 13) }, l: { c: '#262a30', d: 'M1 3L12 9 23 3V21L12 15 1 21z' },
};
/** Where the hole in the head sits */
export const HOLE: Record<string, number> = { c: 13, h: 15, j: 14.5, g: 10.5, k: 13 };
/** The shank, on the same field continued down to 46. Its teeth tell what the password is made of: the more of them, the harder to copy. */
const SHANK = 'M10 19h4v26h-4z';
export const TEETH: Record<Make, string> = { digits: 'M14 40h4.500v4H14z', personal: 'M14 34h4v3.500h-4zM14 40h5v4h-5z', phrase: 'M14 26h5v3h-5zM14 31h5v3h-5zM14 36h5v3h-5zM14 41h5v3h-5z', random: 'M14 25h6v2.500h-6zM14 30h3.500v2.500H14zM14 35h7v2.500h-7zM14 41h5v3h-5zM10 27.500H5.500v2.500H10zM10 33H3.500v2.500H10zM10 38.500H6v4h4z' };
export const shankOf = (m: Make) => `${SHANK}${TEETH[m]}`;
