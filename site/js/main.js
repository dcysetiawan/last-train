import { THREE, glide } from './kit.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildCabin } from './cabin.js';
import { buildOutside, SPEED, STOP } from './outside.js';
import { NAMES, NOTES, POKES } from './stations.js';
import * as T from './timer.js';
import * as A from './audio.js';

const $ = (id) => document.getElementById(id), S = () => T.S, calm = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = $('view'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
renderer.autoClear = false; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
const cam = new THREE.PerspectiveCamera(36, 1, .1, 200), inScene = new THREE.Scene(), outScene = new THREE.Scene();
{ const p = new THREE.PMREMGenerator(renderer); inScene.environment = p.fromScene(new RoomEnvironment(), .04).texture; inScene.environmentIntensity = .3; p.dispose(); }
await Promise.race([Promise.all(['800 40px "Sofia Sans Condensed"', '700 40px "Sofia Sans Condensed"', '600 40px "Sofia Sans Condensed"', '16px "Sofia Sans"'].map((f) => document.fonts.load(f))).catch(() => {}), new Promise((r) => setTimeout(r, 2500))]);
loader.set(.78);
const cabin = buildCabin(inScene), out = buildOutside(outScene);

// The compartment is kept as a picture and laid over the moving view.
const shot = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
const lay = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { m: { value: shot.texture } }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `uniform sampler2D m; varying vec2 u; void main(){ vec4 c = texture2D(m, u); float a = min(c.a, 1.); vec2 q = u - vec2(.5, .52); gl_FragColor = vec4(c.rgb / max(a, .001) * (1. - .85 * dot(q, q)), 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * a, a); }` })); lay.frustumCulled = false;
const layScene = new THREE.Scene(); layScene.add(lay);

// Layout -------------------------------------------------------------------------
let vw = 1, vh = 1, tall = null, view, near, lean = glide(0, 1.5), rect = [0, 0, 1, 1], relayout = true; const look = new THREE.Vector3(), v3 = new THREE.Vector3();
function size() {
  vw = innerWidth; vh = innerHeight; const r = vw / vh, t = r < .95; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(vw, vh, false); const d = renderer.getDrawingBufferSize(new THREE.Vector2()); shot.setSize(d.x, d.y);
  if (t !== tall) { tall = t; cabin.layout(t); out.layout(cabin.window(), cabin.P.lamp.position.x, t); }
  cam.aspect = r;
  if (t) { cam.fov = 40; const k = Math.max(1, .47 / r * 1); view = { p: [0, 3.2, 8.7 * Math.min(1.25, k) * (r > .6 ? .84 : 1)], l: [0, 1.17, 0] }; near = { p: [0, 3, 8.0 * Math.min(1.25, k)], l: [0, 1.3, 0] }; }
  else { cam.fov = 36; const k = Math.max(1, 1.62 / r); view = { p: [0, 2.25, 6.5 * k], l: [0, 1.13, 0] }; near = { p: [0, 2.35, 5.9 * k], l: [0, 1.32, 0] }; }
  aim(); cabin.busy(.2); document.body.classList.toggle('tall', t);
}
function aim() {
  const k = lean.v; cam.position.set(0, 1, 2).fromArray(view.p).lerp(v3.fromArray(near.p), k); look.fromArray(view.l).lerp(v3.fromArray(near.l), k); cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const W = cabin.window(), b = [1e9, 1e9, -1e9, -1e9]; for (const x of [-W.w / 2, W.w / 2]) for (const y of [W.y0, W.y1]) for (const z of [-1.22, -.95]) { v3.set(x, y, z).project(cam); b[0] = Math.min(b[0], v3.x); b[1] = Math.min(b[1], v3.y); b[2] = Math.max(b[2], v3.x); b[3] = Math.max(b[3], v3.y); }
  const px = (n, s) => Math.max(0, Math.min(s, (n * .5 + .5) * s)); rect = [px(b[0], vw) - 1, px(b[1], vh) - 1, px(b[2], vw) - px(b[0], vw) + 2, px(b[3], vh) - px(b[1], vh) + 2]; relayout = true;
}
addEventListener('resize', size);

// Where the train is ---------------------------------------------------------------
const Trav = { roll: 0, dep: 0, v: 0, pull: 0, came: 0, poke: 0, t: 0 }, TUN = [17.5, 14.6, 12.2]; // seconds before the stop: tunnel mouth, scenery change, daylight
function place(dt) {
  const s = S(), ride = s.phase === 'ride', left = ride && !s.rideOpen ? T.left() / 1000 : Infinity; Trav.t += dt;
  const r = opening.r > 0 ? opening.r : ride ? left : Trav.pull, near = r <= STOP;
  if (opening.r > 0) opening.r = Math.max(0, opening.r - dt); else if (!ride && Trav.pull > 0) Trav.pull = Math.max(0, Trav.pull - dt);
  const go = ride && !s.paused || opening.r > 0 || Trav.pull > 0, want = !go ? 0 : near ? SPEED * r / STOP : SPEED; Trav.v = near && go ? want : Trav.v + Math.max(-dt * 2.2, Math.min(dt * 1.0, want - Trav.v)); if (!ride && r <= 0) Trav.v = 0;
  Trav.roll += Trav.v * dt; Trav.dep = ride ? Math.min(99, Trav.dep + Trav.v * dt) : Trav.dep; Trav.poke = Math.max(0, Trav.poke - dt / 2.6);
  const coming = opening.r > 0 || !ride || r < TUN[1], here = ride ? s.stop + (r < TUN[1] ? 1 : 0) : s.stop, prog = ride ? (s.rideOpen ? Math.min(.92, T.elapsed() / 36e5) : Math.min(1, T.elapsed() / (s.rideMins * 6e4))) : 0;
  const dist = (q) => q <= STOP ? SPEED * STOP / 2 * (q / STOP) ** 2 : SPEED * STOP / 2 + SPEED * (q - STOP), arriving = r > 0 && r < TUN[1] && (coming);
  let a = 2, b = 3; const q = r; if (q < TUN[0] && q > TUN[2] - .7) { a = Math.max(-.2, 1.1 - (TUN[0] - q) * 1.9); b = q > TUN[2] + .0 ? 3 : 1.1 - (TUN[2] - q) * 1.9; } out.glass.a.value = a; out.glass.b.value = b;
  out.set({ roll: Trav.roll, sky: Math.min(6, ride ? s.stop + prog : s.stop), leg: Math.min(6, here), stop: Math.min(6, here), x: arriving ? dist(r) : ride ? -Trav.dep : 0, t: calm.matches ? 2 : Trav.t, poke: Trav.poke, rain: s.stop >= 6 && !ride ? 0 : s.mix.rain });
}

// Drawing ----------------------------------------------------------------------------
let last = performance.now(), awake = 0, drawn = 0, dead = false; const count = { cabin: 0, view: 0 };
const opening = { r: 0, on: true };
function drawCabin() { count.cabin++; renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(shot); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(inScene, cam); renderer.setRenderTarget(null); }
function drawView() { count.view++; renderer.setClearColor(0, 1); renderer.clear(); if (!cabin.closed()) { renderer.setScissor(...rect); renderer.setScissorTest(true); renderer.render(outScene, cam); renderer.setScissorTest(false); } renderer.render(layScene, cam); }
const resting = () => S().phase === 'ride' && !S().paused;
function frame(now, force) {
  const dt = Math.min(.1, (now - last) / 1000); last = now; awake -= dt;
  const mv = lean.step(dt); if (mv) aim();
  place(dt); const c = cabin.update(dt, !resting() && !calm.matches && !cabin.closed()) || mv; if (c || force) drawCabin();
  if (c || force || !cabin.closed()) drawView(); if (relayout) { relayout = false; spots(); }
}
let acc = 0; function loop(now) {
  if (dead) return; requestAnimationFrame(loop); const fast = opening.r > 0 || awake > 0 || lean.v !== lean.to, step = fast ? 0 : 31; // about 30 frames a second when nobody is touching it
  if (now - acc < step) return; acc = now; frame(now);
}
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); }); canvas.addEventListener('webglcontextrestored', () => { cabin.busy(1); });

// Things you can press ------------------------------------------------------------------
const SPOTS = {
  lever: { b: [[-.32, 0, -.36], [.32, .98, .45]], say: () => S().phase === 'ride' ? (S().paused ? 'Carry on' : 'Pause') : 'Depart', act: () => main() },
  knob: { b: [[-.12, -.26, -.26], [.14, .26, .26]], say: () => 'Ride length', act: () => { A.cue('click'); if (S().phase === 'ride') return open('length'); const i = PRESETS.findIndex(([m, o]) => o === S().open && (o || m === S().mins)), n = PRESETS[(i + 1) % PRESETS.length]; setLength(n[0], n[1]); } },
  clock: { b: [[-.8, .06, -.2], [.78, 1.24, .25]], say: () => 'Timer', act: () => { A.cue('click'); open('length'); } },
  ticket: { b: [[-.6, 0, -.3], [.6, .62, .3]], say: () => 'Your tasks', act: () => { A.cue('click'); open('tasks'); } },
  radio: { b: [[-.48, 0, -.2], [.5, 1.05, .22]], say: () => 'Sounds', act: () => { A.cue('click'); open('mixer'); } },
  cat: { b: [[-.46, 0, -.6], [.5, 1.05, .6]], say: () => 'Biscuit, ticket inspector', act: () => { A.cue('purr'); cabin.P.cat.pet(); } },
  window: { say: () => S().phase === 'ride' || cabin.closed() ? 'Blind' : POKES[S().stop], act: () => { if (S().phase === 'ride' || S().blind) return blind(); if (Trav.pull <= 0 && opening.r <= 0) { Trav.poke = 1; A.cue('click'); } } },
};
const box = $('spots'), btn = {}; for (const k in SPOTS) { const b = document.createElement('button'); b.id = 'spot-' + k; b.innerHTML = '<span></span>'; b.onclick = () => { wake(); SPOTS[k].act(); label(); }; box.append(b); btn[k] = b; }
box.prepend(btn.window);
function spots() {
  for (const k in SPOTS) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const hit = (x, y, z, o) => { v3.set(x, y, z); if (o) o.localToWorld(v3); v3.project(cam); a = Math.min(a, v3.x); b = Math.min(b, -v3.y); c = Math.max(c, v3.x); d = Math.max(d, -v3.y); };
    if (k === 'window') { const W = cabin.window(); for (const x of [-W.w / 2, W.w / 2]) for (const y of [W.y0 + .12, W.y1]) hit(x, y, -1); }
    else { cabin.P[k].updateWorldMatrix(true, false); for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) hit(SPOTS[k].b[x][0], SPOTS[k].b[y][1], SPOTS[k].b[z][2], cabin.P[k]); }
    a = Math.max(-1, a); c = Math.min(1, c); b = Math.max(-1, b); d = Math.min(1, d); const st = btn[k].style; btn[k].hidden = c - a < .01 || d - b < .01; st.left = (a + 1) * 50 + '%'; st.top = (b + 1) * 50 + '%'; st.width = (c - a) * 50 + '%'; st.height = (d - b) * 50 + '%'; }
}
function label() { for (const k in SPOTS) { const t = SPOTS[k].say(); btn[k].firstChild.textContent = t; btn[k].setAttribute('aria-label', t); } }

// Words and buttons --------------------------------------------------------------------------
const PRESETS = [[1, false], [25, false], [50, false], [25, true]], mins = (n) => n + (n === 1 ? ' minute' : ' minutes'), two = (n) => String(n).padStart(2, '0'), clockText = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + two(s % 60); }, hm = (n) => n < 60 ? n + ' min' : Math.floor(n / 60) + ' h ' + (n % 60 ? n % 60 + ' min' : ''), nextStop = () => S().stop === T.STOPS - 1 ? 1 : S().stop + 1;
let hush, asked = null;
function wake(sec = 4) { awake = Math.max(awake, 1.2); document.body.classList.remove('quiet'); clearTimeout(hush); hush = setTimeout(() => { if (resting() && !document.querySelector('dialog[open]')) document.body.classList.add('quiet'); }, sec * 1000); }
for (const e of ['pointermove', 'pointerdown', 'keydown']) addEventListener(e, () => wake(), { passive: true });
function text(id, s) { const e = $(id); if (e.textContent !== s) e.textContent = s; }
function show() {
  const s = S(), ride = s.phase === 'ride', left = T.left(), b = document.body; b.dataset.phase = s.phase; b.classList.toggle('paused', !!s.paused && ride);
  if (s.phase === 'station') { text('line1', s.stop === 6 ? 'You made it to Done' : ''); text('line2', s.stop === 6 ? 'Night ' + (s.nights + 1) + ' is finished. Another train leaves whenever you like.' : NOTES[s.stop]); text('main', 'Depart'); text('note', `Next stop ${NAMES[nextStop()]}, ${s.open ? 'open ticket' : mins(s.mins)}`); cabin.P.clock.show(s.open ? '0' : s.mins); cabin.P.clock.say(s.open ? 'minutes, open ticket' : s.mins === 1 ? 'minute to the next stop' : 'minutes to the next stop'); document.title = 'Last Train to Done'; }
  if (s.phase === 'break') { text('line1', ''); text('line2', NOTES[s.stop]); text('main', 'Depart now'); text('note', `The train waits here for ${clockText(left)}`); cabin.P.clock.show(left > 6e4 ? Math.ceil(left / 6e4) : Math.max(0, Math.ceil(left / 1000))); cabin.P.clock.say(left > 6e4 ? 'minutes of break left' : 'seconds of break left'); document.title = clockText(left) + ' Break at ' + NAMES[s.stop]; }
  if (ride) { const e = T.elapsed(), k = s.rideOpen ? e : left, nm = T.task(); text('line1', s.paused ? 'Waiting at a red signal' : ''); text('line2', s.paused ? 'No rush. The train holds until you carry on.' : ''); text('main', s.paused ? 'Carry on' : 'Pause'); text('note', (s.rideOpen ? clockText(Math.floor(e / 1000) * 1000) + ' so far' : clockText(left) + ' to ' + NAMES[nextStop()]) + (nm ? ' · ' + nm : ''));
    cabin.P.clock.show(s.rideOpen ? Math.floor(e / 6e4) : k > 6e4 ? Math.ceil(k / 6e4) : Math.max(0, Math.ceil(k / 1000))); cabin.P.clock.say(s.rideOpen ? 'minutes so far' : k > 6e4 ? 'minutes to the next stop' : 'seconds to the next stop'); document.title = (s.paused ? 'Paused ' : '') + (s.rideOpen ? clockText(Math.floor(e / 1000) * 1000) : clockText(left)) + ' ' + (nm || 'to ' + NAMES[nextStop()]); }
  const p = ride ? (s.rideOpen ? Math.min(.92, T.elapsed() / 36e5) : T.elapsed() / (s.rideMins * 6e4)) : 0; cabin.line(s.stop, Math.min(1, p)); cabin.fill(ride ? 1 - Math.min(1, p) * .97 : 1);
  $('off').hidden = !ride; $('ask').hidden = !(asked && s.phase === 'break'); label();
}
function dress() { // things that change only with the phase
  const s = S(), ride = s.phase === 'ride'; cabin.lever(ride && !s.paused); cabin.dim(ride && !s.paused ? .25 : 1); lean.to = s.phase === 'break' && !s.blind ? 1 : 0; if (calm.matches) { lean.v = lean.to; aim(); }
  cabin.P.cat.mood(ride ? (s.paused ? 'look' : 'nap') : s.phase === 'break' ? 'window' : 'look'); cabin.P.ticket.draw(s.tasks, s.nights); cabin.P.souvenirs(s.stop); sounds(); show(); keepAwake(); wake();
}
function sounds() { const s = S(), go = s.phase === 'ride' && !s.paused; A.level('rails', go ? s.mix.rails : s.mix.rails * .0, go ? 2.5 : 1.8); A.level('rain', s.mix.rain, .4); A.level('radio', s.mix.radio * .8, .4); }
function main() {
  A.start(); const s = S(); if (opening.r > 0) opening.r = Math.min(opening.r, .01);
  if (s.phase === 'ride') { A.cue('lever'); T.pause(); } else { asked = null; Trav.dep = 0; Trav.pull = 0; A.cue('lever'); setTimeout(() => A.cue('depart'), 250); T.depart(); }
}
function setLength(m, o) { S().mins = m; S().open = o; T.save(); cabin.P.clock.turn(1); document.querySelectorAll('#presets button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.open === '1') === o && (o || +b.dataset.m === m)))); $('own').value = o ? '' : m; show(); }
function blind(v = !S().blind) { S().blind = v; T.save(); A.cue('blind'); cabin.drop(v); $('blind').setAttribute('aria-pressed', String(v)); if (S().phase === 'break') lean.to = v ? 0 : 1; }
$('main').onclick = main; $('off').onclick = () => { T.getOff(); }; $('blind').onclick = () => blind();
$('mute').onclick = () => { A.start(); mute(); }; function mute() { const m = A.mute(); text('mute', m ? 'Sound off' : 'Sound on'); $('mute').setAttribute('aria-pressed', String(!m)); }
addEventListener('pointerdown', () => A.start(), { once: true });
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || document.querySelector('dialog[open]') || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.code === 'Space' && !(e.target.tagName === 'BUTTON' && e.target.matches(':focus-visible'))) { e.preventDefault(); main(); } else if (e.key === 'm') { A.start(); mute(); } else if (e.key === 'b') blind();
});
addEventListener('keyup', (e) => { if (e.code === 'Space' && e.target.tagName === 'BUTTON' && !e.target.matches(':focus-visible')) e.preventDefault(); });

// Panels -----------------------------------------------------------------------------------------
function open(id) { A.start(); if (id === 'book') book(); if (id === 'tasks') tasks(); $(id).showModal(); }
document.querySelectorAll('dialog').forEach((d) => { d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); d.addEventListener('close', () => wake()); }); document.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => b.closest('dialog').close(); }); $('openBook').onclick = () => open('book');
$('presets').onclick = (e) => { const b = e.target.closest('button'); if (b) { A.cue('click'); setLength(+b.dataset.m, b.dataset.open === '1'); } };
$('own').onchange = () => { const v = Math.round(+$('own').value); if (v >= 1) setLength(Math.min(180, v), false); };
function tasks() { for (let i = 0; i < 3; i++) { const t = S().tasks[i]; $('task' + i).value = t?.text || ''; $('done' + i).checked = !!t?.done; } }
$('tasks').addEventListener('input', () => { S().tasks = [0, 1, 2].map((i) => ({ text: $('task' + i).value.trim().slice(0, 60), done: $('done' + i).checked })).filter((t) => t.text); T.save(); cabin.P.ticket.draw(S().tasks, S().nights); });
$('taskForm').onsubmit = (e) => { e.preventDefault(); $('tasks').close(); };
for (const k of ['rails', 'rain', 'radio']) $(k).oninput = (e) => { S().mix[k] = +e.target.value; T.save(); if (k === 'rails') A.level('rails', S().mix.rails, .1); else sounds(); }; $('rails').onchange = sounds;
$('chime').onchange = (e) => { S().chime = e.target.checked; T.save(); if (S().chime) A.cue('arrive'); };
let lock; async function keepAwake() { try { if (S().awake && S().phase === 'ride' && !lock && !document.hidden) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } else if (lock && !(S().awake && S().phase === 'ride')) { const l = lock; lock = null; await l.release(); } } catch { lock = null; } }
$('awakeRow').hidden = !navigator.wakeLock; $('awake').onchange = (e) => { S().awake = e.target.checked; T.save(); keepAwake(); };
$('notifyRow').hidden = !('Notification' in window) || Notification.permission === 'denied' || window.top !== window; $('notify').onchange = async (e) => { let ok = e.target.checked; if (ok) try { ok = await Notification.requestPermission() === 'granted'; } catch { ok = false; } e.target.checked = S().notify = ok; T.save(); };
function tell(t, body) { if (!S().notify || !document.hidden) return; try { new Notification(t, { body, tag: 'last-train' }); } catch {} }
function book() {
  const s = T.stats(), top = Math.max(25, ...s.week.map((d) => d.mins)); text('bToday', hm(s.today)); text('bTotal', hm(s.total)); text('bStreak', s.streak + (s.streak === 1 ? ' day' : ' days')); text('bRides', String(s.rides));
  $('bars').replaceChildren(...s.week.map(({ d, mins: m }, i) => { const e = document.createElement('div'), bar = document.createElement('i'), n = document.createElement('span'); bar.style.height = m ? Math.max(4, m / top * 100) + '%' : '2px'; n.textContent = d.toLocaleDateString(undefined, { weekday: 'narrow' }); e.title = d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }) + ': ' + hm(m); e.setAttribute('aria-label', e.title); if (i === 13) e.className = 'now'; e.append(bar, n); return e; }));
  const list = S().log.slice(-12).reverse(); $('rides').replaceChildren(...(list.length ? list.map((r) => { const li = document.createElement('li'), a = document.createElement('b'), b = document.createElement('span'); a.textContent = r.task || 'A quiet ride'; b.textContent = `${hm(r.mins)} to ${NAMES[r.to]}, ${new Date(r.at).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })}`; li.append(a, b); return li; }) : [Object.assign(document.createElement('li'), { textContent: 'No rides yet. The first one goes to Lost Umbrellas.' })])); text('backNote', 'Everything stays in this browser.');
}
$('copy').onclick = async () => { const j = JSON.stringify(S()); try { await navigator.clipboard.writeText(j); text('backNote', 'Backup copied. Paste it somewhere safe.'); } catch { $('paste').value = j; $('pasteBox').open = true; $('paste').select(); text('backNote', 'Copy the text below and keep it somewhere safe.'); } };
$('restore').onclick = () => { try { T.restore($('paste').value); $('paste').value = ''; $('pasteBox').open = false; book(); text('backNote', 'Restored.'); } catch { text('backNote', 'That does not look like a backup. Paste the whole text, from { to }.'); } };

// What the timer says -----------------------------------------------------------------------------
T.on('depart', () => { dress(); }); T.on('pause', dress); T.on('resume', () => { A.cue('lever'); dress(); });
T.on('arrive', (d) => {
  Trav.pull = d.early && !document.hidden ? TUN[0] : 0; Trav.v = Math.max(Trav.v, d.early ? SPEED : 0); asked = T.task() || null; if (asked) text('askText', `Did you finish “${asked}”?`);
  if (d.late < 6e4 && S().chime) A.cue('arrive'); tell(NAMES[S().stop], NOTES[S().stop]); dress(); $('live').textContent = `Arrived at ${NAMES[S().stop]}. Break time.`;
});
T.on('ready', (d) => { if (d.late < 6e4 && S().chime) A.cue('ready'); tell('The train is ready', 'Next stop ' + NAMES[nextStop()]); asked = null; dress(); $('live').textContent = 'Break over. The train is ready when you are.'; });
T.on('tick', show); T.on('restore', () => { sync(); dress(); });
$('askYes').onclick = () => { const t = S().tasks.find((q) => !q.done); if (t) t.done = true; T.save(); asked = null; A.cue('punch'); cabin.P.ticket.draw(S().tasks, S().nights); cabin.P.cat.pet(); show(); }; $('askNo').onclick = () => { asked = null; show(); };
document.addEventListener('visibilitychange', () => { last = performance.now(); if (!document.hidden) { keepAwake(); if (resting()) { cabin.P.cat.mood('look'); cabin.busy(1); setTimeout(() => resting() && cabin.P.cat.mood('nap'), 2600); } } });
function sync() { const s = S(); for (const k of ['rails', 'rain', 'radio']) $(k).value = s.mix[k]; for (const k of ['chime', 'awake', 'notify']) $(k).checked = s[k]; if ($('notifyRow').hidden) s.notify = false; cabin.drop(s.blind, true); $('blind').setAttribute('aria-pressed', String(s.blind)); setLength(s.mins, s.open); }

// Start ---------------------------------------------------------------------------------------------
size(); sync(); if (S().phase === 'ride') Trav.dep = 99; T.tick(); dress(); lean.v = lean.to; aim(); cabin.fonts();
renderer.compile(outScene, cam); frame(performance.now(), true); loader.set(.94); frame(performance.now(), true);
const test = /[?&]test/.test(location.search);
if (test) window.NT = { T, A, S, cabin, out, Trav, opening, lean, count, cam, renderer, stop: () => { dead = true; loader.skip(); opening.r = 0; document.body.classList.remove('opening'); }, draw: (sec = .03, n = 1) => { for (let i = 0; i < n; i++) { last = 0; const f = performance.now; frame(sec * 1000, i === n - 1); } }, loop: () => { dead = false; requestAnimationFrame(loop); } };
else {
  requestAnimationFrame(loop); await loader.full();
  if (S().phase !== 'ride' && !calm.matches && !S().blind) { opening.r = TUN[2] + 1.5; Trav.v = SPEED; }
  loader.open(calm.matches); document.body.classList.remove('opening'); wake();
}
T.run();
