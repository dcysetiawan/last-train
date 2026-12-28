// The timer knows nothing about 3D. It works from timestamps, so a sleeping laptop or a background tab can't make it drift.
// Phases: 'station' (waiting to depart) -> 'ride' (focus) -> 'break' (stopped at the next station) -> 'station'.
export const STOPS = 7;
export const clock = { now: () => Date.now() };
const KEY = 'last-train', bus = new EventTarget();
const fresh = () => ({
  phase: 'station', stop: 0, nights: 0, mins: 25, open: false, started: 0, held: 0, paused: 0, rideMins: 25, rideOpen: false, breakEnd: 0,
  tasks: [], log: [], mix: { rails: .5, rain: .35, radio: .4 }, chime: true, awake: false, notify: false, blind: false,
});
const num = (v, lo, hi, d) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
// Saved data can be old, edited or pasted in, so every field is checked.
export function clean(o) {
  const f = fresh(); if (!o || typeof o !== 'object') return f;
  const phase = ['station', 'ride', 'break'].includes(o.phase) ? o.phase : 'station';
  const s = { ...f, phase, stop: Math.round(num(o.stop, 0, STOPS - 1, 0)), nights: Math.round(num(o.nights, 0, 1e5, 0)), mins: Math.round(num(o.mins, 1, 180, 25)), rideMins: Math.round(num(o.rideMins, 1, 180, 25)) };
  for (const k of ['started', 'held', 'paused', 'breakEnd']) s[k] = num(o[k], 0, 1e15, 0);
  for (const k of ['open', 'rideOpen', 'chime', 'awake', 'notify', 'blind']) if (typeof o[k] === 'boolean') s[k] = o[k];
  for (const k of ['rails', 'rain', 'radio']) s.mix = { ...s.mix, [k]: num(o.mix?.[k], 0, 1, f.mix[k]) };
  if (Array.isArray(o.tasks)) s.tasks = o.tasks.slice(0, 3).filter((t) => t && typeof t.text === 'string' && t.text.trim()).map((t) => ({ text: t.text.slice(0, 60), done: !!t.done }));
  if (Array.isArray(o.log)) s.log = o.log.filter((r) => r && Number.isFinite(r.at) && Number.isFinite(r.mins)).slice(-3000).map((r) => ({ at: r.at, mins: num(r.mins, 0, 1440, 0), to: Math.round(num(r.to, 0, STOPS - 1, 0)), task: String(r.task || '').slice(0, 60) }));
  return s;
}
export let S = fresh();
try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch {}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
export const on = (name, fn) => bus.addEventListener(name, (e) => fn(e.detail || {}));
const emit = (name, detail) => { save(); bus.dispatchEvent(new CustomEvent(name, { detail })); };

export const elapsed = () => S.phase === 'ride' ? Math.max(0, (S.paused || clock.now()) - S.started - S.held) : 0;
export const left = () => S.phase === 'ride' ? (S.rideOpen ? Infinity : S.rideMins * 6e4 - elapsed()) : S.phase === 'break' ? S.breakEnd - clock.now() : 0;
export const task = () => S.tasks.find((t) => !t.done)?.text || '';

export function depart() {
  if (S.phase === 'ride') return;
  if (S.stop === STOPS - 1) { S.stop = 0; S.nights++; } // past Done, a new night begins
  Object.assign(S, { phase: 'ride', started: clock.now(), held: 0, paused: 0, rideMins: S.mins, rideOpen: S.open }); emit('depart');
}
export function pause() {
  if (S.phase !== 'ride') return;
  if (S.paused) { S.held += clock.now() - S.paused; S.paused = 0; emit('resume'); } else { S.paused = clock.now(); emit('pause'); }
}
function arrive(at, mins, early) {
  S.stop = Math.min(STOPS - 1, S.stop + 1);
  if (mins >= 1) S.log.push({ at, mins: Math.floor(mins), to: S.stop, task: task() });
  Object.assign(S, { phase: 'break', paused: 0, breakEnd: at + Math.min(20, Math.max(1, Math.round((S.rideOpen ? mins : S.rideMins) / 5))) * 6e4 });
  emit('arrive', { early, mins: Math.floor(mins), late: clock.now() - at });
}
export function getOff() { if (S.phase === 'ride') arrive(clock.now(), elapsed() / 6e4, true); }
export function tick() {
  if (S.phase === 'ride' && !S.paused && left() <= 0) arrive(S.started + S.held + S.rideMins * 6e4, S.rideMins, false);
  if (S.phase === 'break' && left() <= 0) { const late = -left(); S.phase = 'station'; emit('ready', { late }); }
  bus.dispatchEvent(new CustomEvent('tick'));
}
export function restore(text) { const o = JSON.parse(text); if (!Array.isArray(o?.log)) throw Error('not a backup'); S = clean(o); emit('restore'); }

const day = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d; };
export function stats() {
  const by = new Map(); for (const r of S.log) { const k = +day(r.at); by.set(k, (by.get(k) || 0) + r.mins); }
  const today = day(clock.now()), week = [];
  for (let i = 13; i >= 0; i--) { const d = new Date(today); d.setDate(d.getDate() - i); week.push({ d, mins: by.get(+d) || 0 }); }
  let streak = 0; const d = new Date(today); if (!by.get(+d)) d.setDate(d.getDate() - 1);
  while (by.get(+d)) { streak++; d.setDate(d.getDate() - 1); }
  return { today: by.get(+today) || 0, total: S.log.reduce((a, r) => a + r.mins, 0), rides: S.log.length, streak, week };
}
// Browsers slow down timers in hidden tabs, but not inside a worker.
export function run() {
  try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),500)']))); w.onmessage = tick; w.onerror = () => setInterval(tick, 500); } catch { setInterval(tick, 500); }
  document.addEventListener('visibilitychange', () => document.hidden || tick());
}
