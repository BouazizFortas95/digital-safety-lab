import type { Acc, Say } from './types';

/** Signs by which a message can be judged */
export type Tell = 'address' | 'link' | 'hurry' | 'gift' | 'code' | 'money' | 'file' | 'secret' | 'odd' | 'known';
/**
 * A message. `fit` lists the answers that do no harm, the best one first. `asks` is what happens if the player does what it
 * says. Addresses use the names that are set aside for examples (RFC 2606), so none of them belongs to anybody.
 */
export interface LetterDef { from: string; link?: string; acc?: Acc; asks: 'key' | 'code' | 'money' | 'file' | 'secret' | 'fine'; fit: Say[]; tells: Tell[] }
export const LETTERS: Record<string, LetterDef> = {
  prize: { from: 'winner@big-gifts.example', link: 'big-gifts.example/claim', acc: 'game', asks: 'key', fit: ['report', 'check'], tells: ['gift', 'hurry', 'address'] },
  lesson: { from: 'teacher@school.example', link: 'school.example/homework', asks: 'fine', fit: ['open', 'check'], tells: ['known'] },
  full: { from: 'help@mail-storage.example', link: 'mail-storage.example/login', acc: 'mail', asks: 'key', fit: ['report', 'check'], tells: ['address', 'link', 'hurry'] },
  signin: { from: 'news@mail.example', link: 'mail.example/devices', asks: 'fine', fit: ['open', 'check'], tells: ['known'] },
  friend: { from: 'sami@chat.example', asks: 'money', fit: ['check'], tells: ['odd', 'money', 'hurry'] },
  code: { from: 'support-team@chat-care.example', acc: 'chat', asks: 'code', fit: ['report', 'check'], tells: ['code', 'address'] },
  parcel: { from: 'post@parcel-office.example', asks: 'file', fit: ['report', 'check'], tells: ['file', 'address'] },
  secret: { from: 'new-friend@chat.example', asks: 'secret', fit: ['report'], tells: ['secret'] },
};
export const fits = (id: string, say: Say | undefined) => say !== undefined && LETTERS[id].fit.includes(say);
