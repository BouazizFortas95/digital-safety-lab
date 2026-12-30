import type { Clue } from '../engine/goals';
import type { Params } from '../engine/types';
import { dicts, nameOf, say, type Lang } from './index';

/** What to do next, in one sentence. It names the thing and the button. About a message it only says where to look. */
export function clueText(lang: Lang, c: Clue): string {
  const T = dicts[lang], U = T.ui, C = T.clue; if (c.c === 'none') return ''; if (c.c === 'week') return C.week;
  const a = c.a, words = { words: U.words4, manager: U.fromManager, two: U.second, codes: U.codes, back: U.takeBack, out: U.signOut, close: U.closeAcc, name: U.manager, lock: U.lock, update: U.update, clean: U.clean, copy: U.copyTo, drawer: U.drawer, wifi: U.setWifi, guest: U.guestNet, apps: U.apps, shows: U.shows, seen: U.seenBy, tell: U.tell };
  const at: Params = 'acc' in a ? { acc: nameOf(lang, 'acc', a.acc) } : 'dev' in a ? { dev: nameOf(lang, 'dev', a.dev) } : a.t === 'copy' || a.t === 'wipe' ? { spot: nameOf(lang, 'spot', a.at) } : a.t === 'perm' ? { app: T.app[a.app], perm: T.perm[a.perm] } : a.t === 'show' ? { detail: T.detail[a.what] } : a.t === 'sort' ? { letter: T.letter[a.id].head } : {};
  return say(lang, C[a.t === 'key' && a.make === 'random' ? 'random' : a.t] ?? '', { ...words, ...at });
}
