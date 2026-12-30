/** All sound is synthesised with Web Audio, so the game ships no audio files. */
let ctx: AudioContext | null = null, out: GainNode, on = true;
export const setSound = (v: boolean) => { on = v; if (ctx) out.gain.setTargetAtTime(v ? 0.45 : 0, ctx.currentTime, 0.05); };
/** Browsers only allow sound after a user gesture, so this runs from clicks. */
function ac() {
  if (!ctx) try { ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0.45; out.connect(ctx.destination); } catch { return null; }
  void ctx!.resume(); return ctx;
}
function tone(f: number, at: number, len: number, type: OscillatorType, vol: number, slide = f) {
  const t = ctx!.currentTime + at, o = ctx!.createOscillator(), g = ctx!.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(slide, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len);
}
function click(at: number, len: number, freq: number, vol: number) {
  const buf = ctx!.createBuffer(1, Math.ceil(ctx!.sampleRate * len), ctx!.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const s = ctx!.createBufferSource(), f = ctx!.createBiquadFilter(), g = ctx!.createGain();
  s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.6; g.gain.value = vol;
  s.connect(f).connect(g).connect(out); s.start(ctx!.currentTime + at);
}
export type Sfx = 'place' | 'plug' | 'key' | 'bolt' | 'door' | 'paper' | 'page' | 'held' | 'error' | 'step' | 'lost' | 'win' | 'switch';
export function sfx(n: Sfx) {
  if (!on || !ac()) return;
  if (n === 'place') { click(0, 0.06, 420, 1); tone(110, 0, 0.14, 'sine', 0.4, 58); }
  if (n === 'plug') { click(0, 0.04, 1100, 0.8); click(0.05, 0.03, 1900, 0.35); }
  if (n === 'key') { click(0, 0.03, 3200, 0.6); click(0.07, 0.03, 2500, 0.5); click(0.16, 0.05, 900, 0.7); }
  if (n === 'bolt') { click(0, 0.03, 1300, 0.7); click(0.09, 0.06, 520, 1); }
  if (n === 'door') { click(0, 0.05, 700, 0.6); tone(95, 0.04, 0.2, 'sine', 0.45, 52); }
  if (n === 'paper') for (let i = 0; i < 2; i++) click(i * 0.06, 0.08, 4600, 0.26);
  if (n === 'page') click(0, 0.09, 3400, 0.3);
  if (n === 'held') { click(0, 0.05, 480, 0.8); tone(523, 0.05, 0.16, 'sine', 0.16); }
  if (n === 'switch') { click(0, 0.03, 1500, 0.8); click(0.035, 0.025, 800, 0.5); }
  if (n === 'error') { tone(210, 0, 0.16, 'triangle', 0.35, 150); tone(150, 0.14, 0.2, 'triangle', 0.35, 105); }
  if (n === 'step') { tone(740, 0, 0.09, 'sine', 0.2); tone(1109, 0.08, 0.18, 'sine', 0.2); }
  if (n === 'lost') tone(420, 0, 0.35, 'sine', 0.3, 140);
  if (n === 'win') [440, 554, 659, 880].forEach((f, i) => tone(f, i * 0.11, 0.5, 'triangle', 0.22));
}
