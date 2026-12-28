// All sound is made here. Each layer is one long loop, so it keeps playing in a background tab without any timers.
let ctx, master, muted = false; const layers = {};
export const isMuted = () => muted;
const noiseInto = (d, a) => { for (let i = 0; i < d.length; i++) d[i] += (Math.random() * 2 - 1) * a; };
// Fold the tail over the head so a loop has no click.
function seamless(buf, tail) {
  const n = buf.length - Math.floor(tail * buf.sampleRate), out = ctx.createBuffer(buf.numberOfChannels, n, buf.sampleRate);
  for (let c = 0; c < buf.numberOfChannels; c++) { const a = buf.getChannelData(c), b = out.getChannelData(c), m = buf.length - n; for (let i = 0; i < n; i++) b[i] = i < m ? a[i] * Math.sqrt(i / m) + a[n + i] * Math.sqrt(1 - i / m) : a[i]; }
  return out;
}
async function offline(sec, make) { const o = new OfflineAudioContext(2, Math.ceil(sec * ctx.sampleRate), ctx.sampleRate); make(o); return o.startRendering(); }
function noise(o, sec) { const b = o.createBuffer(1, sec * o.sampleRate, o.sampleRate); noiseInto(b.getChannelData(0), 1); const s = o.createBufferSource(); s.buffer = b; return s; }
function chain(o, ...n) { n.reduce((a, b) => a.connect(b)).connect(o.destination); }
const filt = (o, type, f, q = .7) => { const x = o.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
const gain = (o, v) => { const g = o.createGain(); g.gain.value = v; return g; };

const rails = () => offline(12.8, (o) => {
  const r = noise(o, 13); chain(o, r, filt(o, 'lowpass', 190), gain(o, .55)); r.start();
  const h = noise(o, 13); chain(o, h, filt(o, 'bandpass', 620, .5), gain(o, .035)); h.start();
  for (let k = 0; k < 7; k++) for (const [off, v] of [[0, 1], [.17, .7], [.62, .5], [.79, .36]]) { // four wheels over one rail joint
    const t = .1 + k * 1.76 + off; if (t > 12.3) continue;
    const g = gain(o, 0), n = noise(o, .2); g.gain.setValueAtTime(.42 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + .13); chain(o, n, filt(o, 'bandpass', 340 + off * 200, 1.6), g); n.start(t); n.stop(t + .16);
    const b = o.createOscillator(), bg = gain(o, 0); b.frequency.setValueAtTime(92, t); b.frequency.exponentialRampToValueAtTime(48, t + .12); bg.gain.setValueAtTime(.26 * v, t); bg.gain.exponentialRampToValueAtTime(.001, t + .18); chain(o, b, bg); b.start(t); b.stop(t + .2);
  }
});
const rain = () => offline(11, (o) => {
  const a = noise(o, 11); chain(o, a, filt(o, 'highpass', 900), filt(o, 'lowpass', 6200), gain(o, .13)); a.start();
  for (let i = 0; i < 130; i++) { const t = .05 + Math.random() * 10.7, f = 1200 + Math.random() * 2600, s = o.createOscillator(), g = gain(o, 0), p = o.createStereoPanner(); p.pan.value = Math.random() * 1.6 - .8; s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(f * .6, t + .03); g.gain.setValueAtTime(.05 * Math.random(), t); g.gain.exponentialRampToValueAtTime(.0004, t + .045); chain(o, s, g, p); s.start(t); s.stop(t + .06); }
});
// Eight slow bars on an old electric piano, with a brush and a little dust.
const BEAT = 60 / 66, BARS = [[41, 57, 60, 64, 67], [40, 55, 59, 62, 67], [38, 57, 60, 65, 69], [43, 53, 59, 64, 69], [41, 57, 60, 64, 72], [45, 55, 60, 64, 71], [38, 53, 57, 60, 65], [43, 53, 58, 62, 65]];
const TUNE = [[0, 1.5, 76], [0, 3, 72], [1, 1, 74], [2, 1.5, 77], [2, 2.5, 76], [3, 2, 72], [4, 1.5, 79], [4, 3, 76], [5, 2, 74], [6, .5, 72], [6, 2, 69], [7, 2, 67]];
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const radio = () => offline(BEAT * 32 + 1.5, (o) => {
  const bus = filt(o, 'lowpass', 1500, .4), out = gain(o, .5); chain(o, bus, out);
  const wob = o.createOscillator(), wg = gain(o, 5); wob.frequency.value = .7; wob.connect(wg); wob.start();
  const key = (m, t, len, v) => { for (const [k, a] of [[1, 1], [2, .16], [4, .05]]) { const s = o.createOscillator(), g = gain(o, 0); s.type = k === 1 ? 'triangle' : 'sine'; s.frequency.value = hz(m) * k; wg.connect(s.detune); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .012); g.gain.exponentialRampToValueAtTime(.0006, t + len / Math.sqrt(k)); s.connect(g).connect(bus); s.start(t); s.stop(t + len + .1); } };
  BARS.forEach((c, i) => { const t = i * 4 * BEAT + .02; key(c[0], t, 3, .3); key(c[0], t + 2.5 * BEAT, 1.4, .18); c.slice(1).forEach((m, j) => { key(m, t + j * .02, 3.1, .11); key(m, t + 2 * BEAT + BEAT * .5 + j * .014, 1.7, .06); }); });
  for (const [b, q, m] of TUNE) key(m, (b * 4 + q) * BEAT + .03, 1.5, .1);
  for (let i = 0; i < 32; i++) { const t = i * BEAT + .02, g = gain(o, 0), n = noise(o, .3); g.gain.setValueAtTime(i % 2 ? .07 : .02, t); g.gain.exponentialRampToValueAtTime(.0006, t + .2); chain(o, n, filt(o, 'bandpass', 2600, .6), g); n.start(t); n.stop(t + .25); }
  for (let i = 0; i < 90; i++) { const t = Math.random() * BEAT * 32, g = gain(o, 0), n = noise(o, .02); g.gain.setValueAtTime(.05 * Math.random(), t); g.gain.exponentialRampToValueAtTime(.0004, t + .008); chain(o, n, filt(o, 'highpass', 2000), g); n.start(t); n.stop(t + .02); }
});
const want = { rails: 0, rain: 0, radio: 0 };
export async function start() {
  if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  ctx = new A(); const comp = ctx.createDynamicsCompressor(); master = gain(ctx, muted ? 0 : .9); master.connect(comp).connect(ctx.destination);
  for (const [name, make] of [['rails', rails], ['rain', rain], ['radio', radio]]) {
    const g = gain(ctx, 0); g.connect(master); layers[name] = g;
    make().then((b) => { const s = ctx.createBufferSource(); s.buffer = seamless(b, name === 'radio' ? 1.5 : .5); s.loop = true; s.connect(g); s.start(); level(name, want[name], 1.2); }).catch(() => {});
  }
}
export function level(name, v, slow = .15) { want[name] = v; if (ctx && layers[name]) layers[name].gain.setTargetAtTime(v * v * 3, ctx.currentTime, slow); }
export function mute(v = !muted) { muted = v; if (ctx) master.gain.setTargetAtTime(v ? 0 : .9, ctx.currentTime, .04); return muted; }

function tone(f, t, len, v, type = 'sine', to) { const s = ctx.createOscillator(), g = gain(ctx, 0); s.type = type; s.frequency.setValueAtTime(f, t); if (to) s.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0005, t + len); s.connect(g).connect(master); s.start(t); s.stop(t + len + .05); }
function puff(t, len, f, v, q = 1) { const n = noise(ctx, len + .1), g = gain(ctx, 0); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + len); n.connect(filt(ctx, 'bandpass', f, q)).connect(g).connect(master); n.start(t); n.stop(t + len + .05); }
const cues = {
  arrive(t) { [67, 72, 76, 79].forEach((m, i) => { tone(hz(m), t + i * .34, 2.2, .16); tone(hz(m) * 2, t + i * .34, 1.2, .04); }); },
  ready(t) { [76, 72].forEach((m, i) => { tone(hz(m), t + i * .4, 1.8, .15); tone(hz(m) * 2, t + i * .4, 1, .03); }); },
  depart(t) { for (const f of [311, 370, 466]) { const s = ctx.createOscillator(), g = gain(ctx, 0); s.type = 'triangle'; s.frequency.value = f; for (const [a, b] of [[0, .22], [.36, 1.1]]) { g.gain.setValueAtTime(0, t + a); g.gain.linearRampToValueAtTime(.05, t + a + .06); g.gain.setValueAtTime(.05, t + b); g.gain.linearRampToValueAtTime(0, t + b + .16); } s.connect(filt(ctx, 'lowpass', 1300)).connect(g).connect(master); s.start(t); s.stop(t + 1.5); } puff(t + 1.4, .9, 500, .12); },
  lever(t) { puff(t, .07, 1500, .25, 2); tone(150, t, .12, .2, 'triangle', 70); }, click(t) { puff(t, .035, 2600, .14, 3); },
  punch(t) { puff(t, .06, 1800, .35, 1.5); tone(210, t + .01, .09, .22, 'square', 90); puff(t + .09, .05, 2600, .12, 2); },
  purr(t) { for (let i = 0; i < 40; i++) puff(t + i * .042, .035, 130 + (i % 20) * 3, .5 * Math.sin((i + 1) / 41 * Math.PI), 1); },
  blind(t) { for (let i = 0; i < 9; i++) puff(t + i * .055, .04, 900 + i * 120, .09, 2); },
};
export function cue(name) { if (ctx) cues[name](ctx.currentTime + .02); }
