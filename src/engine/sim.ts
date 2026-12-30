import type { Acc, App, Board, Dev, Detail, Happening, Perm, Spot, Week } from './types';
import { DETAILS, easy, headOf, HEAD, NEEDS, open, twins } from './parts';
import { fits, LETTERS } from './letters';

/** One thing that a day did, or that something prevented. `at` names what it is about. */
export interface Line { ok: boolean; code: string; at: string[] }
/** A day, and how things stand when it is over. `out`: accounts the owner cannot get into. */
export interface Day { h: Happening | null; lines: Line[]; open: Acc[]; photos: Spot[]; gone: Dev[]; hurt: Dev[]; out: Acc[]; drive: boolean }

/**
 * Lets a week pass and writes down what happened. The same board and the same week always give the same result: nothing is
 * left to chance, so that a pupil can compare two weeks that differ in one single setting.
 */
export function play(b: Board, week: Week): Day[] {
  const inside = new Set<Acc>(), photos = new Set(b.photos), gone = new Set<Dev>(), hurt = new Set<Dev>(), out = new Set<Acc>(), known = new Set(b.known); let drive = true, lines: Line[] = [];
  const bad = (code: string, ...at: string[]) => { lines.push({ ok: false, code, at }); }, good = (code: string, ...at: string[]) => { lines.push({ ok: true, code, at }); };
  /** A stranger stands at a door with something that opens it. The second step still stops them, unless it was handed over. */
  const enter = (acc: Acc, code: string, past = false) => {
    const x = b.accs[acc]; if (!x || inside.has(acc)) return; if (x.two && !past) { good('two', acc); return; }
    inside.add(acc); bad(code, acc); if (acc === 'mail') reset();
  };
  /** Other sites send new passwords to the mailbox. Whoever reads it can have one sent for every account. */
  const reset = () => { const rest = open(b).filter((a) => !inside.has(a)), through = rest.filter((a) => !b.accs[a]!.two), held = rest.filter((a) => b.accs[a]!.two); if (held.length) good('two', ...held); through.forEach((a) => inside.add(a)); if (through.length) bad('reset', ...through); };
  /** The key of a door is known: every door with the same key is tried. */
  const spread = (acc: Acc) => { known.add(b.accs[acc]!.key); const same = twins(b, acc); if (!same.length) { good('ownKey', acc); return; } const held = same.filter((a) => b.accs[a]!.two), through = same.filter((a) => !b.accs[a]!.two && !inside.has(a)); if (held.length) good('two', ...held); through.forEach((a) => inside.add(a)); if (through.length) bad('sameKey', ...through); if (through.includes('mail')) reset(); };
  const lose = (...spots: Spot[]) => { const had = photos.size, l = spots.filter((s) => photos.delete(s)); if (!had || !l.length) return; if (photos.size) good('copy', ...photos); else bad('gone', ...l); };
  const holds = (d: Dev) => photos.has(d as Spot);
  const harm = (d: Dev, code = 'harmed') => {
    if (!b.devs[d] || gone.has(d)) return; hurt.add(d); bad(code, d); const too = d === 'laptop' && b.drive === 'in' && drive && photos.has('drive'); if (too) bad('driveToo'); lose(...([d, ...(too ? ['drive'] : [])] as Spot[]));
  };
  /** Something harmful is in the home network and looks for devices with old holes. */
  const roam = () => { const l = (Object.keys(b.devs) as Dev[]).filter((d) => !gone.has(d)), weak = l.filter((d) => !b.devs[d]!.fresh); if (weak.length) weak.forEach((d) => harm(d)); else good('allFresh'); };
  const told = () => { const l = DETAILS.filter((d) => b.post!.shows.includes(d)) as Detail[]; if (l.length) bad('told', ...l); else good('plain'); };

  const run = (h: Happening) => {
    switch (h.e) {
      case 'leak': if (!b.accs[h.at]) good('closed', h.at); else { enter(h.at, 'leaked'); spread(h.at); } break;
      case 'guess': { const x = b.accs[h.at]; if (!x) good('closed', h.at); else if (easy(b, x.key)) { enter(h.at, 'guessed'); spread(h.at); } else good('hard', h.at); break; }
      case 'lost': {
        const d = b.devs[h.at]; if (!d || gone.has(h.at)) break; gone.add(h.at);
        if (d.lock) good('locked', h.at); else { if (holds(h.at)) bad('seen', h.at); const l = open(b).filter((a) => b.accs[a]!.on.includes(h.at) && !inside.has(a)); l.forEach((a) => inside.add(a)); if (l.length) bad('unlocked', ...l); if (l.includes('mail')) reset(); }
        if (h.at === 'phone') { const two = open(b).filter((a) => b.accs[a]!.two), l = two.filter((a) => !b.accs[a]!.codes); l.forEach((a) => out.add(a)); if (l.length) bad('noCode', ...l); else if (two.length) good('codes', ...two); }
        lose(h.at as Spot); break;
      }
      case 'broken': if (!b.devs[h.at] || gone.has(h.at)) break; hurt.add(h.at); if (holds(h.at)) lose(h.at as Spot); else good('empty', h.at); break;
      case 'bad': if (!b.devs[h.at] || gone.has(h.at)) break; if (b.devs[h.at]!.fresh) good('fresh', h.at); else harm(h.at); break;
      case 'flood': { const l = (['laptop', 'tablet'] as const).filter((d) => b.devs[d] && !gone.has(d)); l.forEach((d) => hurt.add(d)); if (b.drive) drive = false; lose('laptop', 'drive'); break; }
      case 'visit': if (b.wifi?.guest) good('guest'); else roam(); break;
      case 'passer': if (!b.wifi || b.wifi.own) good('wifi'); else { bad('inside'); roam(); } break;
      case 'reader': if (!b.post) break; if (b.post.to === 'all') told(); else good('circle'); break;
      case 'contact': if (!b.post) break; if (b.post.to !== 'family') told(); else good('circle'); break;
      case 'app': { const has = b.apps[h.at]; if (!has) break; const more = has.filter((p) => !NEEDS[h.at].includes(p)) as Perm[], less = NEEDS[h.at].filter((p) => !has.includes(p)); if (more.length) bad('took', ...more); if (less.length) bad('idle', h.at); if (!more.length && !less.length) good('modest', h.at as App); break; }
      case 'letters': {
        const well = b.mail.filter((l) => fits(l.id, l.say)), waits = b.mail.filter((l) => !l.say); if (well.length) good('sorted', ...well.map((l) => l.id)); if (waits.length) bad('waits', ...waits.map((l) => l.id));
        for (const l of b.mail) { if (!l.say || fits(l.id, l.say)) continue; const L = LETTERS[l.id]; if (l.say !== 'open') { bad(L.asks === 'fine' ? 'missed' : 'alone', l.id); continue; }
          if (L.asks === 'money' || L.asks === 'secret') bad(L.asks === 'money' ? 'paid' : 'trusted', l.id); else if (L.asks === 'file') harm('laptop', 'gaveFile'); else if (L.acc && b.accs[L.acc]) { enter(L.acc, L.asks === 'code' ? 'gaveCode' : 'gaveKey', L.asks === 'code'); if (L.asks === 'key') spread(L.acc); } }
        break;
      }
      case 'busy': { const n = headOf(b); if (n <= HEAD) { good(b.manager ? 'manager' : 'remember'); break; } const seen = new Set<string>(), l = open(b).filter((a) => { const k = b.accs[a]!.key; if (!seen.has(k) && seen.size < HEAD) seen.add(k); return !seen.has(k); }); l.forEach((a) => out.add(a)); bad('forgot', ...l); break; }
      case 'back': {
        const l = open(b), still = l.filter((a) => b.accs[a]!.guest), again = l.filter((a) => !still.includes(a) && b.accs[a]!.back === 'strange'); let quiet = !still.length && !again.length;
        for (const [code, list] of [['stillIn', still], ['cameBack', again]] as const) if (list.length) { list.forEach((a) => inside.add(a)); bad(code, ...list); } if ([...still, ...again].includes('mail')) reset();
        for (const a of l) { const x = b.accs[a]!, sick = !!b.devs.laptop?.sick; if (inside.has(a) || (!known.has(x.key) && !sick)) continue; quiet = false; enter(a, sick ? 'watched' : 'oldKey'); } if (quiet) good('shutOut'); break;
      }
      case 'beg': if (b.told) good('warned'); else bad('fooled'); break;
    }
  };
  return week.map((h) => { lines = []; if (h) run(h); return { h, lines, open: open(b).filter((a) => inside.has(a)), photos: [...photos], gone: [...gone], hurt: [...hurt], out: [...out], drive }; });
}
