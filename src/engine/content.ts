import type { Action, Board, Week } from './types';
import type { Check, Course, Need } from './goals';
import { board } from './parts';

/** `par`: seconds in which it can be done without hurry. `view`: the part of the room it takes place in. */
export type View = 'all' | 'doors' | 'desk' | 'wall';
export interface Mission extends Course { id: string; par: number; view: View; start: () => Board }
export interface Fault { id: string; par: number; view: View; make: () => Board; week: Week; checks: Check[]; cure: Action[] }
/** `work`: how many changes a tidy solution takes. */
export interface Brief { id: string; par: number; make: () => Board; week: Week; checks: Check[]; work: number; answer: Action[] }

const on = { phone: { lock: true, fresh: true, sick: false }, laptop: { lock: true, fresh: true, sick: false } };
const need = (id: string, ...needs: Need[]): Check => ({ id, needs });

export const MISSIONS: Mission[] = [
  {
    id: 'keys', par: 90, view: 'doors', start: () => board({ a: 'phrase' }, { mail: 'a', chat: 'a', forum: 'a' }),
    week: [null, { e: 'leak', at: 'forum' }], needs: [{ n: 'shut', but: 'forum' }],
    steps: [{ g: 'week', bad: true }, { g: 'do', needs: [{ n: 'own', acc: 'mail' }], do: [{ t: 'key', acc: 'mail', make: 'phrase' }] }, { g: 'do', needs: [{ n: 'own', acc: 'chat' }], do: [{ t: 'key', acc: 'chat', make: 'phrase' }] }, { g: 'week' }],
  },
  {
    id: 'words', par: 90, view: 'doors', start: () => board({ a: 'digits', b: 'personal', c: 'phrase' }, { mail: 'a', chat: 'b', school: 'c' }),
    week: [{ e: 'guess', at: 'mail' }, null, { e: 'guess', at: 'chat' }, { e: 'guess', at: 'school' }], needs: [{ n: 'shut' }],
    steps: [{ g: 'week', bad: true }, { g: 'do', needs: [{ n: 'strong', acc: 'mail' }], do: [{ t: 'key', acc: 'mail', make: 'phrase' }] }, { g: 'do', needs: [{ n: 'strong', acc: 'chat' }], do: [{ t: 'key', acc: 'chat', make: 'phrase' }] }, { g: 'week' }],
  },
  {
    id: 'second', par: 110, view: 'doors', start: () => board({ a: 'phrase', b: 'phrase', c: 'phrase' }, { mail: 'a', chat: 'b', game: 'c' }),
    week: [null, { e: 'leak', at: 'mail' }, null, { e: 'leak', at: 'chat' }], needs: [{ n: 'shut' }],
    steps: [{ g: 'week', bad: true }, { g: 'do', needs: [{ n: 'two', acc: 'mail' }], do: [{ t: 'two', acc: 'mail', on: true }] }, { g: 'do', needs: [{ n: 'two', acc: 'chat' }], do: [{ t: 'two', acc: 'chat', on: true }] }, { g: 'week' }],
  },
  {
    id: 'bus', par: 110, view: 'all', start: () => board({ a: 'phrase', b: 'phrase' }, { mail: ['a', { two: true }], chat: 'b' }, { devs: { ...on, phone: { lock: false, fresh: true, sick: false } } }),
    week: [null, null, { e: 'lost', at: 'phone' }], needs: [{ n: 'shut' }, { n: 'mine' }],
    steps: [{ g: 'week', bad: true }, { g: 'do', needs: [{ n: 'lock', dev: 'phone' }], do: [{ t: 'lock', dev: 'phone', on: true }] }, { g: 'do', needs: [{ n: 'codes', acc: 'mail' }], do: [{ t: 'codes', acc: 'mail', on: true }] }, { g: 'week' }],
  },
  {
    id: 'album', par: 150, view: 'desk', start: () => board({ a: 'phrase', b: 'phrase' }, { mail: 'a', cloud: ['b', { two: true, codes: true }] }, { photos: ['laptop'], drive: 'in', devs: { ...on, laptop: { lock: true, fresh: false, sick: false } } }),
    week: [null, { e: 'bad', at: 'laptop' }, null, null, { e: 'flood' }], needs: [{ n: 'kept' }],
    steps: [{ g: 'do', needs: [{ n: 'at', spot: 'drive' }], do: [{ t: 'drive', v: 'in' }, { t: 'copy', at: 'drive' }] }, { g: 'week', bad: true }, { g: 'do', needs: [{ n: 'apart' }], do: [{ t: 'drive', v: 'out' }] }, { g: 'do', needs: [{ n: 'at', spot: 'cloud' }], do: [{ t: 'copy', at: 'cloud' }] }, { g: 'week' }],
  },
  {
    id: 'photo', par: 150, view: 'wall', start: () => board({ a: 'phrase', b: 'phrase' }, { mail: 'a', chat: ['b', { two: true, codes: true }] }, { post: { to: 'all', shows: ['school', 'street', 'place', 'dates'] }, apps: { torch: ['contacts', 'place'], map: ['place'], puzzle: [] } }),
    week: [{ e: 'reader' }, null, { e: 'app', at: 'torch' }, { e: 'app', at: 'map' }, null, { e: 'contact' }], needs: [{ n: 'quiet' }],
    steps: [{ g: 'week', bad: true }, { g: 'do', needs: [{ n: 'hide', what: ['school', 'street', 'place', 'dates'] }], do: (['school', 'street', 'place', 'dates'] as const).map((what) => ({ t: 'show', what, on: false })) }, { g: 'do', needs: [{ n: 'aud' }], do: [{ t: 'aud', to: 'friends' }] }, { g: 'do', needs: [{ n: 'app', app: 'torch' }, { n: 'app', app: 'map' }], do: [{ t: 'perm', app: 'torch', perm: 'contacts', on: false }, { t: 'perm', app: 'torch', perm: 'place', on: false }, { t: 'perm', app: 'map', perm: 'place', on: true }] }, { g: 'week' }],
  },
  {
    id: 'letters', par: 210, view: 'wall', start: () => board({ a: 'phrase', b: 'phrase', c: 'phrase', d: 'phrase' }, { mail: 'a', chat: 'b', school: 'c', game: 'd' }, { mail: ['prize', 'lesson', 'full', 'signin', 'friend', 'code'].map((id) => ({ id })) }),
    week: [null, { e: 'letters' }], needs: [{ n: 'shut' }, { n: 'mail' }],
    steps: [
      { g: 'do', needs: [{ n: 'mail', ids: ['prize', 'lesson'] }], do: [{ t: 'sort', id: 'prize', say: 'report' }, { t: 'sort', id: 'lesson', say: 'open' }] },
      { g: 'do', needs: [{ n: 'mail', ids: ['full', 'signin'] }], do: [{ t: 'sort', id: 'full', say: 'report' }, { t: 'sort', id: 'signin', say: 'open' }] },
      { g: 'do', needs: [{ n: 'mail', ids: ['friend'] }], do: [{ t: 'sort', id: 'friend', say: 'check' }] },
      { g: 'do', needs: [{ n: 'mail', ids: ['code'] }], do: [{ t: 'sort', id: 'code', say: 'report' }] },
      { g: 'week' },
    ],
  },
  {
    id: 'visit', par: 130, view: 'all', start: () => board({ a: 'phrase', b: 'phrase' }, { mail: 'a', chat: 'b' }, { photos: ['laptop'], wifi: { own: false, guest: false }, devs: { ...on, laptop: { lock: true, fresh: false, sick: false }, tablet: { lock: true, fresh: false, sick: false } } }),
    week: [{ e: 'passer' }, null, null, { e: 'visit' }, null, { e: 'bad', at: 'laptop' }], needs: [{ n: 'unharmed' }, { n: 'kept' }],
    steps: [{ g: 'week', bad: true }, { g: 'do', needs: [{ n: 'wifi' }], do: [{ t: 'wifi' }] }, { g: 'do', needs: [{ n: 'guest' }], do: [{ t: 'guest', on: true }] }, { g: 'do', needs: [{ n: 'fresh', dev: 'laptop' }, { n: 'fresh', dev: 'tablet' }], do: [{ t: 'fresh', dev: 'laptop' }, { t: 'fresh', dev: 'tablet' }] }, { g: 'week' }],
  },
  {
    id: 'vault', par: 170, view: 'doors', start: () => board({ a: 'phrase', b: 'phrase', c: 'phrase' }, { mail: ['a', { two: true, codes: true }], chat: 'b', school: 'c', cloud: 'b', game: 'c', forum: 'b' }),
    week: [{ e: 'leak', at: 'game' }, null, { e: 'leak', at: 'forum' }, null, null, { e: 'busy' }], needs: [{ n: 'shut', but: 'game' }, { n: 'mine' }],
    steps: [{ g: 'week', bad: true }, { g: 'do', needs: [{ n: 'closed', acc: 'forum' }], do: [{ t: 'close', acc: 'forum' }] }, { g: 'do', needs: [{ n: 'manager' }], do: [{ t: 'manager', on: true }] }, { g: 'do', needs: (['chat', 'school', 'cloud', 'game'] as const).map((acc) => ({ n: 'own', acc })), do: [{ t: 'key', acc: 'cloud', make: 'random' }, { t: 'key', acc: 'game', make: 'random' }] }, { g: 'week' }],
  },
  {
    id: 'taken', par: 170, view: 'doors', start: () => board({ a: 'phrase', b: 'phrase' }, { mail: ['a', { guest: true, back: 'strange' }], chat: 'b' }, { devs: { ...on, laptop: { lock: true, fresh: true, sick: true } }, known: ['a'], told: false }),
    week: [{ e: 'back' }, null, { e: 'beg' }, null, { e: 'back' }], needs: [{ n: 'shut' }, { n: 'friends' }],
    steps: [
      { g: 'do', needs: [{ n: 'told' }], do: [{ t: 'tell' }] }, { g: 'do', needs: [{ n: 'clean', dev: 'laptop' }], do: [{ t: 'clean', dev: 'laptop' }] }, { g: 'do', needs: [{ n: 'own', acc: 'mail' }], do: [{ t: 'key', acc: 'mail', make: 'phrase' }] },
      { g: 'do', needs: [{ n: 'out', acc: 'mail' }], do: [{ t: 'out', acc: 'mail' }] }, { g: 'do', needs: [{ n: 'back', acc: 'mail' }], do: [{ t: 'back', acc: 'mail' }] }, { g: 'do', needs: [{ n: 'two', acc: 'mail' }], do: [{ t: 'two', acc: 'mail', on: true }] }, { g: 'week' },
    ],
  },
];

export const FAULTS: Fault[] = [
  { id: 'birthday', par: 60, view: 'doors', make: () => board({ a: 'phrase', b: 'personal', c: 'phrase' }, { mail: 'a', chat: 'b', school: 'c' }), week: [null, { e: 'guess', at: 'mail' }, { e: 'guess', at: 'chat' }, { e: 'guess', at: 'school' }], checks: [need('noGuess', { n: 'shut' })], cure: [{ t: 'key', acc: 'chat', make: 'phrase' }] },
  { id: 'open', par: 60, view: 'all', make: () => board({ a: 'phrase', b: 'phrase' }, { mail: ['a', { on: ['phone', 'laptop', 'tablet'], two: true, codes: true }], school: ['b', { on: ['laptop', 'tablet'] }] }, { devs: { ...on, tablet: { lock: false, fresh: true, sick: false } } }), week: [null, { e: 'lost', at: 'tablet' }, null, { e: 'lost', at: 'phone' }], checks: [need('lostShut', { n: 'shut' }), need('stillIn', { n: 'mine' })], cure: [{ t: 'lock', dev: 'tablet', on: true }] },
  { id: 'twin', par: 90, view: 'doors', make: () => board({ a: 'phrase', b: 'phrase', c: 'phrase' }, { mail: 'a', chat: 'b', school: 'c', game: 'b' }), week: [{ e: 'leak', at: 'game' }, null, { e: 'busy' }], checks: [need('onlyGame', { n: 'shut', but: 'game' }), need('remember', { n: 'mine' })], cure: [{ t: 'two', acc: 'chat', on: true }] },
  { id: 'plugged', par: 80, view: 'desk', make: () => board({ a: 'phrase' }, { mail: 'a' }, { photos: ['laptop', 'drive'], drive: 'in', devs: { ...on, laptop: { lock: true, fresh: false, sick: false } } }), week: [null, null, { e: 'bad', at: 'laptop' }], checks: [need('photos', { n: 'kept' })], cure: [{ t: 'drive', v: 'out' }] },
  { id: 'torch', par: 70, view: 'desk', make: () => board({ a: 'phrase' }, { chat: 'a' }, { apps: { torch: ['contacts', 'mic'], map: ['place'], puzzle: ['photos'] } }), week: [{ e: 'app', at: 'torch' }, { e: 'app', at: 'map' }, null, { e: 'app', at: 'puzzle' }], checks: [need('apps', { n: 'quiet' })], cure: [{ t: 'perm', app: 'torch', perm: 'contacts', on: false }, { t: 'perm', app: 'torch', perm: 'mic', on: false }, { t: 'perm', app: 'puzzle', perm: 'photos', on: false }] },
  { id: 'trip', par: 70, view: 'wall', make: () => board({ a: 'phrase' }, { chat: 'a' }, { post: { to: 'friends', shows: ['street', 'dates'] } }), week: [{ e: 'reader' }, null, { e: 'contact' }], checks: [need('post', { n: 'quiet' })], cure: [{ t: 'show', what: 'street', on: false }, { t: 'show', what: 'dates', on: false }] },
  { id: 'codes', par: 80, view: 'doors', make: () => board({ a: 'phrase', b: 'phrase', c: 'phrase' }, { mail: ['a', { two: true }], school: ['b', { two: true, codes: true }], cloud: ['c', { two: true }] }), week: [null, { e: 'lost', at: 'phone' }], checks: [need('stillIn', { n: 'mine' }), need('twoStays', { n: 'two', acc: 'mail' }, { n: 'two', acc: 'cloud' })], cure: [{ t: 'codes', acc: 'mail', on: true }, { t: 'codes', acc: 'cloud', on: true }] },
  { id: 'cousin', par: 80, view: 'all', make: () => board({ a: 'phrase' }, { mail: 'a' }, { photos: ['laptop'], wifi: { own: true, guest: false }, devs: { ...on, tablet: { lock: true, fresh: false, sick: false } } }), week: [null, { e: 'visit' }, null, { e: 'bad', at: 'tablet' }], checks: [need('unharmed', { n: 'unharmed' })], cure: [{ t: 'fresh', dev: 'tablet' }] },
  { id: 'again', par: 110, view: 'doors', make: () => board({ a: 'phrase', b: 'phrase' }, { mail: 'a', chat: ['b', { guest: true, back: 'strange' }] }, { known: ['b'] }), week: [null, { e: 'back' }, null, { e: 'back' }], checks: [need('nobody', { n: 'shut' })], cure: [{ t: 'key', acc: 'chat', make: 'phrase' }, { t: 'out', acc: 'chat' }, { t: 'back', acc: 'chat' }] },
  { id: 'reader', par: 120, view: 'all', make: () => board({ a: 'phrase', b: 'phrase' }, { mail: 'a', school: 'b' }, { known: ['a', 'b'], devs: { ...on, laptop: { lock: true, fresh: false, sick: true } } }), week: [{ e: 'back' }, null, { e: 'bad', at: 'laptop' }, { e: 'back' }], checks: [need('nobody', { n: 'shut' }), need('unharmed', { n: 'unharmed' })], cure: [{ t: 'clean', dev: 'laptop' }, { t: 'fresh', dev: 'laptop' }, { t: 'key', acc: 'mail', make: 'phrase' }, { t: 'key', acc: 'school', make: 'phrase' }] },
];

export const BRIEFS: Brief[] = [
  {
    id: 'family', par: 240, make: () => board({ a: 'digits', b: 'personal' }, { mail: 'b', chat: 'a', cloud: 'b', game: 'a' }, { photos: ['phone'], drive: 'out', devs: { ...on, phone: { lock: false, fresh: true, sick: false } } }),
    week: [{ e: 'guess', at: 'mail' }, { e: 'leak', at: 'game' }, { e: 'guess', at: 'cloud' }, null, { e: 'lost', at: 'phone' }, { e: 'busy' }],
    checks: [need('onlyGame', { n: 'shut', but: 'game' }), need('photos', { n: 'kept' }), need('unseen', { n: 'unseen' }), need('remember', { n: 'mine' })], work: 6,
    answer: [{ t: 'lock', dev: 'phone', on: true }, { t: 'manager', on: true }, { t: 'key', acc: 'mail', make: 'phrase' }, { t: 'key', acc: 'cloud', make: 'random' }, { t: 'key', acc: 'chat', make: 'random' }, { t: 'copy', at: 'cloud' }],
  },
  {
    id: 'club', par: 270, make: () => board({ a: 'phrase', b: 'phrase' }, { mail: ['a', { two: true }], school: 'b', cloud: 'b', forum: 'a' }, { photos: ['laptop', 'drive'], drive: 'in', wifi: { own: false, guest: false }, apps: { torch: [], map: ['place', 'contacts'], puzzle: ['mic'] }, devs: { phone: { lock: true, fresh: true, sick: false }, laptop: { lock: true, fresh: false, sick: false }, tablet: { lock: true, fresh: true, sick: false } } }),
    week: [{ e: 'passer' }, { e: 'leak', at: 'forum' }, { e: 'bad', at: 'laptop' }, { e: 'visit' }, { e: 'app', at: 'map' }, { e: 'flood' }, { e: 'lost', at: 'phone' }],
    checks: [need('unharmed', { n: 'unharmed' }), need('onlyForum', { n: 'shut', but: 'forum' }), need('photos', { n: 'kept' }), need('apps', { n: 'app', app: 'map' }, { n: 'app', app: 'puzzle' }), need('stillIn', { n: 'mine' })], work: 6,
    answer: [{ t: 'wifi' }, { t: 'fresh', dev: 'laptop' }, { t: 'copy', at: 'cloud' }, { t: 'perm', app: 'map', perm: 'contacts', on: false }, { t: 'perm', app: 'puzzle', perm: 'mic', on: false }, { t: 'codes', acc: 'mail', on: true }],
  },
  {
    id: 'journey', par: 300, make: () => board({ a: 'phrase', b: 'personal', c: 'phrase' }, { mail: 'a', chat: 'b', school: 'c', game: 'a', forum: 'c' }, { photos: ['phone'], drive: 'in', post: { to: 'all', shows: ['street', 'dates'] }, mail: ['parcel', 'signin', 'secret'].map((id) => ({ id })) }),
    week: [{ e: 'letters' }, { e: 'reader' }, { e: 'leak', at: 'forum' }, { e: 'leak', at: 'game' }, { e: 'lost', at: 'phone' }, { e: 'guess', at: 'chat' }, { e: 'busy' }],
    checks: [need('letters', { n: 'mail' }), need('post', { n: 'quiet' }), need('mailShut', { n: 'own', acc: 'mail' }), need('noOther', { n: 'shut', but: 'game' }), need('photos', { n: 'kept' }), need('remember', { n: 'mine' })], work: 9,
    answer: [{ t: 'sort', id: 'parcel', say: 'report' }, { t: 'sort', id: 'signin', say: 'open' }, { t: 'sort', id: 'secret', say: 'report' }, { t: 'aud', to: 'family' }, { t: 'copy', at: 'drive' }, { t: 'close', acc: 'forum' }, { t: 'manager', on: true }, { t: 'key', acc: 'mail', make: 'random' }, { t: 'key', acc: 'chat', make: 'random' }],
  },
];

/** Beginnings for the free lab */
export const EXAMPLES = {
  usual: () => board({ a: 'personal', b: 'digits', c: 'phrase' }, { mail: 'a', chat: 'a', school: 'c', cloud: 'b', game: 'a', forum: 'b' }, { photos: ['phone'], drive: 'out', wifi: { own: false, guest: false }, apps: { torch: ['contacts', 'place'], map: ['place'], puzzle: ['photos'] }, post: { to: 'all', shows: ['school', 'street', 'place', 'dates'] }, devs: { phone: { lock: false, fresh: true, sick: false }, laptop: { lock: true, fresh: false, sick: false }, tablet: { lock: false, fresh: false, sick: false } } }),
  safe: () => board({ a: 'phrase', b: 'random', c: 'random', d: 'random', e: 'random' }, { mail: ['a', { two: true, codes: true }], chat: ['b', { two: true, codes: true }], school: 'c', cloud: ['d', { two: true, codes: true }], game: 'e' }, { closed: ['forum'], manager: true, photos: ['laptop', 'drive', 'cloud'], drive: 'out', wifi: { own: true, guest: true }, apps: { torch: [], map: ['place'], puzzle: [] }, post: { to: 'friends', shows: [] }, devs: { ...on, tablet: { lock: true, fresh: true, sick: false } } }),
} satisfies Record<string, () => Board>;
export const WEEKS: Record<keyof typeof EXAMPLES, Week> = {
  usual: [{ e: 'passer' }, { e: 'leak', at: 'forum' }, { e: 'app', at: 'torch' }, { e: 'lost', at: 'phone' }, { e: 'reader' }, { e: 'bad', at: 'laptop' }, { e: 'busy' }],
  safe: [{ e: 'visit' }, { e: 'leak', at: 'game' }, { e: 'bad', at: 'laptop' }, { e: 'lost', at: 'phone' }, { e: 'reader' }, { e: 'flood' }, { e: 'busy' }],
};
