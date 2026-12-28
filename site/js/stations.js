// Seven stops. Each builds a small set on the platform and may move it: update(t, poke), poke runs 1 to 0 after a tap.
import { THREE, rbox, ball, cyl, cone, ring, lathe, tube, box, part, mesh, group, at, print, fit, rng } from './kit.js';
export const NAMES = ['Upper Yawning', 'Lost Umbrellas', 'Odd Sock Halt', 'Soup Junction', 'Herring Central', 'Moon Repairs', 'Done'];
export const NOTES = [
  'The station master is awake. In principle.',
  'Every umbrella ever left on a train lives here now. They seem happier.',
  'Platform 1 for left socks. Platform 2 is also for left socks.',
  'Change here for tomato. The duck is not for sale.',
  'The 02:14 is delayed. Nobody here can blink about it.',
  'Closed for polishing. Please use the stars until further notice.',
  'End of the line. The sun has been waiting up for you.',
];
export const POKES = ['Knock on the headboard', 'Shake the umbrellas', 'Pull the washing line', 'Poke the duck', 'Wave at the herring', 'Try the light switch', 'Congratulate the sun'];
const UMB = ['#f05a43', '#ffd05c', '#4bb8a9', '#f7efe0', '#3b7fa8', '#f59ab0'];
const canopy = (r, c, o = {}) => part(new THREE.SphereGeometry(r, 8, 6, 0, Math.PI * 2, 0, Math.PI * .42), c, { s: [1, .85, 1], dark: .3, ...o });
function umbrella(mat, c, r = .5) { const h = r * 2.1; return mesh(mat, canopy(r, c, { p: [0, h - r * .85, 0] }), part(cyl(.022, .022, h, 8), '#e9dfc6', { p: [0, h / 2 + .06, 0] }), part(ring(.075, .024, Math.PI, 12), '#8a4a2c', { p: [.075, .08, 0], r: [0, 0, Math.PI] }), part(cone(.03, .12, 8), '#e9dfc6', { p: [0, h + .05, 0] })); }
function sockShape(k = 1) { const s = new THREE.Shape(); s.moveTo(-.14, 0); s.lineTo(.14, 0); s.lineTo(.15, -.46); s.quadraticCurveTo(.18, -.56, .36, -.6); s.quadraticCurveTo(.52, -.68, .42, -.82); s.quadraticCurveTo(.3, -.9, .05, -.86); s.quadraticCurveTo(-.17, -.82, -.16, -.55); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .08 * k, bevelEnabled: true, bevelSize: .035, bevelThickness: .04, bevelSegments: 3 }); }
function sock(mat, c, d) { const st = [-.14, -.27, -.4].map((y) => part(rbox(.345, .055, .2, .02, 1), d, { p: [0, y, .04], dark: 0 })); return mesh(mat, part(sockShape(), c, { dark: .15 }), part(rbox(.36, .1, .21, .04), d, { p: [0, -.02, .04], dark: 0 }), ...st); }
const duckParts = (y = 0, s = 1) => [part(ball(1), '#ffc93c', { p: [0, y + .16 * s, 0], s: [.26 * s, .18 * s, .2 * s] }), part(ball(.13 * s), '#ffc93c', { p: [.16 * s, y + .38 * s, 0] }), part(ball(1), '#f2612e', { p: [.3 * s, y + .36 * s, 0], s: [.08 * s, .03 * s, .06 * s] }), part(ball(.02 * s), '#1b1b1b', { p: [.23 * s, y + .43 * s, .085 * s] }), part(cone(.08 * s, .16 * s, 12), '#ffc93c', { p: [-.26 * s, y + .24 * s, 0], r: [0, 0, .9] })];
const hatParts = (x, y, z, s = 1) => [part(new THREE.SphereGeometry(.2 * s, 20, 10, 0, 7, 0, Math.PI / 2), '#22353a', { p: [x, y, z], s: [1, 1.05, 1] }), part(cyl(.31 * s, .3 * s, .03 * s, 24), '#22353a', { p: [x, y, z] }), part(cyl(.205 * s, .205 * s, .05 * s, 24, true), '#cf4332', { p: [x, y + .035 * s, z], dark: 0 })];

export function souvenir(i, mat) {
  if (i === 1) { const u = umbrella(mat, UMB[0], .17); return group(u); }
  if (i === 2) { const s = sock(mat, '#4bb8a9', '#ffd05c'); s.scale.setScalar(.36); s.position.y = .32; return group(s); }
  if (i === 3) return group(mesh(mat, ...duckParts(0, .5)));
  if (i === 4) return group(mesh(mat, ...hatParts(0, .02, 0, .5)));
  const g = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: i === 5 ? '#fff0c0' : '#ff9a3a', emissiveIntensity: .55, roughness: .7 });
  if (i === 5) { const s = new THREE.Shape(); s.absarc(0, 0, .13, .6, Math.PI * 2 - .6, false); s.quadraticCurveTo(-.03, 0, .13 * Math.cos(.6), .13 * Math.sin(.6)); return group(mesh(g, part(new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, curveSegments: 20 }), '#ffeec2', { p: [0, .145, 0] }))); }
  return group(mesh(g, part(ball(.1), '#ffc44d', { p: [0, .16, 0] }), ...Array.from({ length: 10 }, (_, k) => part(cone(.022, .07, 8), '#ff9a3a', { p: [Math.cos(k / 5 * Math.PI) * .145, .16 + Math.sin(k / 5 * Math.PI) * .145, 0], r: [0, 0, k / 5 * Math.PI - Math.PI / 2] }))));
}

export function buildStation(i, M) { // M: { solid, glow, shine(color, size, plain) }
  const g = group(), m = M.solid, R = rng(40 + i), kit = [], lampG = [];
  const PLAT = ['#7f9a90', '#7c97a0', '#9a8f86', '#a08a78', '#6f93a4', '#7787a8', '#d9b48f'][i];
  kit.push(part(rbox(24, .7, 5.2, .08), PLAT, { p: [0, -.36, -7.1], dark: .5 }), part(rbox(24, .02, .14, .005, 1), '#ffd98a', { p: [0, 0, -4.85], dark: 0 }));
  for (let x = -11.5; x < 12; x += 1) kit.push(part(box(.02, .012, 5), '#000', { p: [x, -.004, -7.1], dark: 0 }));
  for (const x of [-9, -4.3, 4.3, 9]) { kit.push(part(cyl(.045, .07, 2.6, 10), '#17332d', { p: [x, 1.3, -5.6] }), part(cone(.3, .2, 20), '#17332d', { p: [x, 2.72, -5.6] })); lampG.push(part(ball(.13), '#fff', { p: [x, 2.56, -5.6], dark: 0 })); }
  g.add(mesh(m, ...kit), mesh(M.glow, ...lampG));
  for (const x of [-4.3, 4.3]) { const s = M.shine('#ffb765', 2.6); s.position.set(x, 2.5, -5.5); g.add(s); }
  const last = i === 6, sw = last ? 2.6 : 3, sign = print(sw, .62, 1024, (c, w, h) => { c.fillStyle = last ? '#cf4332' : '#f6ecd2'; c.beginPath(); c.roundRect(0, 0, w, h, 26); c.fill(); c.lineWidth = 9; c.strokeStyle = last ? '#f6ecd2' : '#12302b'; c.beginPath(); c.roundRect(16, 16, w - 32, h - 32, 16); c.stroke(); c.fillStyle = last ? '#fff6e0' : '#12302b'; fit(c, NAMES[i], w / 2, h * .55, w * .86, h * .64, 800); }, (map) => new THREE.MeshBasicMaterial({ map, transparent: true, color: '#dcd2bd' }));
  sign.position.set(-2.55, 1.5, -5.15); g.add(sign, mesh(m, part(cyl(.05, .05, 1.8, 8), '#17332d', { p: [-3.8, .9, -5.27] }), part(cyl(.05, .05, 1.8, 8), '#17332d', { p: [-1.3, .9, -5.27] })));
  const set = group(); set.position.set(1.15, 0, -6.9); g.add(set); let update = () => {};

  if (i === 0) { // the station master's bed
    const quilt = []; for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) quilt.push(part(rbox(.55, .34, .52, .13), ['#f05a43', '#f7e3b0', '#2f8f7c', '#ffb14a'][(a + b * 3) % 4], { p: [-1.05 + a * .53, 0, -.78 + b * .52], dark: .1 }));
    const q = mesh(m, ...quilt); q.position.y = .95; const face = [part(ball(.4), '#f6c7a4', { s: [1, .92, .95] }), part(ball(.1), '#ee9d80', { p: [0, -.02, .4] }), part(cone(.36, .85, 20), '#2f8f7c', { p: [-.22, .55, 0], r: [0, 0, .55] }), part(ball(.12), '#f7efe0', { p: [-.47, .92, 0] }), part(ring(.35, .07), '#f7efe0', { p: [-.05, .24, 0], r: [Math.PI / 2, .25, 0] }), ...[-1, 1].map((s) => part(tube([[0, 0, 0], [s * .16, .03, 0], [s * .3, -.04, 0]], .05, 10), '#f7efe0', { p: [0, -.13, .4], dark: 0 }))];
    const head = mesh(m, ...face), lid = mesh(m, ...[-1, 1].map((s) => part(ring(.07, .014, Math.PI, 12), '#4a2413', { p: [s * .16, .07, .36], r: [0, 0, Math.PI], dark: 0 }))), eye = mesh(m, part(ball(.075), '#fff', { p: [.16, .08, .34] }), part(ball(.035), '#1b1b1b', { p: [.17, .08, .41] })); const h = group(head, lid, eye); h.position.set(-1.62, 1.42, .1);
    set.add(q, h, mesh(m, part(rbox(3.7, .32, 2.3, .12), '#8a4a2c', { p: [0, .5, 0] }), part(rbox(.2, 2.3, 2.4, .1), '#a85e36', { p: [-2.1, 1.05, 0] }), part(rbox(.2, 1.4, 2.4, .1), '#a85e36', { p: [1.95, .65, 0] }), part(rbox(1, .35, 1.7, .17), '#fff4dd', { p: [-1.5, .95, 0] }), part(ball(.17), '#f0b95a', { p: [-2.1, 2.32, 1.05] }), part(ball(.17), '#f0b95a', { p: [-2.1, 2.32, -1.05] }), part(ball(.15), '#f0b95a', { p: [1.95, 1.45, 1.05] })));
    const zs = [0, 1, 2].map(() => { const z = print(.5, .5, 128, (c, w) => { c.fillStyle = '#fff3d4'; c.font = '800 120px "Sofia Sans Condensed",sans-serif'; c.fillText('Z', w / 2, w / 2); }, (map) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false })); set.add(z); return z; });
    update = (t, p) => { q.scale.y = 1 + Math.sin(t * 1.3) * .13; eye.visible = p > .02; lid.visible = p <= .02; h.rotation.z = Math.sin(t * 1.3) * .03; zs.forEach((z, k) => { const f = (t * .16 + k / 3) % 1; z.position.set(-1.2 + f * .9 + Math.sin(f * 7) * .12, 2 + f * 1.4, .3); z.scale.setScalar(.35 + f * .8); z.material.opacity = Math.sin(f * Math.PI) * (p > .02 ? 0 : .9); }); };
  }
  if (i === 1) {
    const u = []; for (let k = 0; k < 26; k++) { const o = umbrella(m, UMB[k % 6], .36 + R() * .28); const row = k % 3; at(o, -3.6 + (k / 26) * 8 + R() * .3, 0, .8 - row * .95 + R() * .3, R() * 6); o.userData = { z: (R() - .5) * .22, f: R() * 6 }; u.push(o); } set.add(...u);
    set.add(at(mesh(m, part(rbox(2.2, .1, .5, .04), '#a85e36', { p: [0, .5, 0] }), part(rbox(2.2, .5, .08, .04), '#a85e36', { p: [0, .85, -.22] }), part(rbox(.08, .5, .4, .03), '#17332d', { p: [-.9, .25, 0] }), part(rbox(.08, .5, .4, .03), '#17332d', { p: [.9, .25, 0] })), 1, 0, 1.25)); const sit = umbrella(m, '#ffd05c', .4); sit.position.set(1.3, .55, 1.25); set.add(sit);
    update = (t, p) => { u.forEach((o, k) => { const w = Math.max(0, Math.sin(t * .9 + o.userData.f * 1.7) - .86) * 1.8, j = p * Math.abs(Math.sin((1 - p) * 13 + k * .5)) * .9; o.position.y = w + j; o.rotation.z = o.userData.z + Math.sin(t * .8 + o.userData.f) * .05 + p * Math.sin(t * 9 + k) * .2; }); sit.rotation.z = Math.sin(t * .5) * .08; };
  }
  if (i === 2) {
    const C = [['#4bb8a9', '#f7efe0'], ['#f05a43', '#ffd05c'], ['#f7efe0', '#cf4332'], ['#3b7fa8', '#f59ab0'], ['#ffd05c', '#2f8f7c'], ['#f59ab0', '#f05a43'], ['#2f8f7c', '#ffb14a'], ['#c9d8d0', '#3b7fa8']];
    const s = C.map((c, k) => { const o = sock(m, ...c), x = -2.9 + k * .86; o.scale.setScalar(1.35); o.position.set(x, 2.95 - .35 * (1 - (x / 3.4) ** 2), 0); set.add(o); return o; });
    set.add(mesh(m, part(tube([[-3.5, 2.95, .05], [-1.7, 2.68, .05], [0, 2.6, .05], [1.7, 2.68, .05], [3.5, 2.95, .05]], .018, 30), '#f7efe0', { dark: 0 }), part(cyl(.07, .09, 3.1, 10), '#a85e36', { p: [-3.5, 1.5, .05] }), part(cyl(.07, .09, 3.1, 10), '#a85e36', { p: [3.5, 1.5, .05] })));
    const wait = sock(m, '#ffd05c', '#cf4332'); wait.scale.setScalar(1.15); wait.position.y = 1.02; const w = group(wait, mesh(m, part(ball(.06), '#1b1b1b', { p: [-.07, .72, .19] }), part(ball(.06), '#1b1b1b', { p: [.12, .72, .19] }), part(cyl(.02, .02, .4, 6), '#2f8f7c', { p: [.42, .55, .2], r: [0, 0, -.2] }), part(ball(.12), '#f59ab0', { p: [.47, .82, .2] }), part(ball(.05), '#ffd05c', { p: [.48, .83, .31] }))); w.position.set(-.35, 0, 1.2); set.add(w);
    update = (t, p) => { s.forEach((o, k) => { o.rotation.z = Math.sin(t * 1.1 + k * .7) * .09 + p * Math.sin(t * 9 + k * .6) * .75; }); w.rotation.y = Math.sin(t * .4) * .5; w.position.y = p * Math.abs(Math.sin(t * 8)) * .3; };
  }
  if (i === 3) {
    const bowl = mesh(m, part(lathe([[0, 0], [.75, 0], [.8, .16], [.7, .22], [1.5, .7], [1.92, 1.35], [1.98, 1.42], [1.86, 1.42], [1.4, 1.1], [0, 1.1]], 48), '#f7efe0', { dark: .05 }), part(cyl(1.955, 1.89, .1, 48, true), '#3b7fa8', { p: [0, 1.3, 0], dark: 0 })), soup = mesh(m, part(cyl(1.76, 1.7, .06, 48), '#ee6a2c', { p: [0, 1.24, 0], dark: 0 }), ...Array.from({ length: 9 }, (_, k) => part(cyl(.17, .17, .05, 16), k % 2 ? '#ffb14a' : '#5fae6b', { p: [Math.cos(k * 2.4) * (.5 + k * .11), 1.285, Math.sin(k * 2.4) * (.5 + k * .11)], dark: 0 })));
    const duck = mesh(m, ...duckParts(0, 1.45)), spoon = mesh(m, part(cyl(.06, .08, 2.9, 12), '#c9d8d0', { p: [0, 1.1, 0] }), part(ball(1), '#c9d8d0', { p: [0, -.5, 0], s: [.33, .45, .13] })); spoon.position.set(1.05, 1.75, -.3); spoon.rotation.z = -.5; const st = [0, 1, 2, 3, 4].map(() => { const s = M.shine('#cfe6df', 1.6, true); set.add(s); return s; });
    set.add(bowl, soup, duck, spoon); update = (t, p) => { const a = t * .25, dive = Math.sin(Math.min(1, (1 - p) * 1.3) * Math.PI) * (p > 0 ? 1 : 0); duck.position.set(Math.cos(a) * .75, 1.2 + Math.sin(t * 1.4) * .025 - dive * .62, .45 + Math.sin(a) * .35); duck.rotation.set(0, -a * .6 + .3, Math.sin(t * 1.1) * .06 - dive * 1.1); spoon.rotation.z = -.5 + Math.sin(t * .3) * .04; st.forEach((s, k) => { const f = (t * .1 + k / 5) % 1; s.position.set(Math.sin(k * 2 + f * 3) * .8, 1.6 + f * 2.2, 0); s.scale.setScalar(1 + f * 1.8); s.material.opacity = Math.sin(f * Math.PI) * .13; }); };
  }
  if (i === 4) {
    const fish = [[-2.7, .5, 1, '#8fc3cf'], [-1.35, -.4, 1.18, '#6fb0c4'], [0, .35, .95, '#a9d0cf'], [1.35, -.3, 1.25, '#7db7cc'], [2.7, .45, .85, '#9ccbd2']].map(([x, z, s, c], k) => {
      const b = [part(ball(1, 28, 20), c, { p: [0, 1.05, 0], s: [.42, .85, .34] }), part(ball(1), '#e9f1e6', { p: [0, .95, .1], s: [.3, .7, .28] }), part(cone(.42, .5, 4), c, { p: [0, .22, 0], r: [0, 0, 0], s: [1, 1, .3] }), ...[-1, 1].flatMap((d) => [part(ball(.13), '#fff', { p: [d * .2, 1.52, .22] }), part(ball(.06), '#14232a', { p: [d * .21, 1.52, .335] }), part(ball(1), c, { p: [d * .46, .95, .05], r: [0, 0, d * .7], s: [.2, .08, .05] })]), part(ring(.09, .032), '#e58a74', { p: [0, 1.29, .32], dark: 0 }), ...hatParts(0, 1.8, 0, 1.15)];
      if (k % 2) b.push(part(rbox(.5, .36, .14, .05), '#8a4a2c', { p: [.62, .5, .1] }), part(ring(.09, .02, Math.PI, 12), '#f0b95a', { p: [.62, .69, .1] })); else if (k < 4) b.push(part(rbox(.75, .52, .03, .01), '#f6ecd2', { p: [.1, .8, .42], r: [-.2, 0, 0] }), ...[0, 1, 2].map((q) => part(box(.55, .03, .01), '#5a6b66', { p: [.1, .93 - q * .1, .425 + q * .02], dark: 0, r: [-.2, 0, 0] })));
      const o = mesh(m, ...b); o.scale.setScalar(s); o.position.set(x, 0, z); set.add(o); return o; });
    update = (t, p) => { fish.forEach((o, k) => { o.position.y = Math.max(0, Math.sin(t * .7 + k * 1.3) - .8) * .12; const r = p > 0 ? 0 : -.75 + Math.sin(t * .23 + k) * .12; o.rotation.y += (r - o.rotation.y) * (p > 0 ? .16 : .04); o.rotation.z = p * Math.sin(t * 10 + k) * .05; }); };
  }
  if (i === 5) {
    const mm = new THREE.MeshBasicMaterial({ vertexColors: true }), moon = mesh(mm, part(ball(1.5, 40, 30), '#fff1c9', { dark: .28 }), ...[[-.5, .5, 1.28, .3], [.45, .1, 1.38, .2], [.1, .85, 1.17, .16], [-.35, -.35, 1.38, .22], [.75, -.5, 1.13, .26]].map(([x, y, z, r]) => part(ball(1, 20, 12), '#e3cf9c', { p: [x, y, z], s: [r, r, .07], dark: 0 }))); moon.position.y = 1.95; const halo = M.shine('#ffe9b0', 8); halo.position.set(0, 1.95, -.6);
    const sc = []; for (const x of [-1.95, 1.95]) for (const z of [-.5, .9]) sc.push(part(cyl(.045, .045, 3.6, 8), '#c98a4b', { p: [x, 1.8, z] })); for (const y of [.9, 2.1, 3.3]) sc.push(part(cyl(.035, .035, 3.9, 8), '#c98a4b', { p: [0, y, -.5], r: [0, 0, Math.PI / 2] })); sc.push(part(rbox(1.1, .07, 1.5, .02), '#e0aa6a', { p: [2.1, 2.1, .2] }), part(rbox(3, .5, 1, .1), '#5a4a3a', { p: [0, .2, 0] }));
    for (const x of [-1.32, -.92]) sc.push(part(cyl(.03, .03, 3.3, 8), '#f05a43', { p: [x, 1.55, 1.62], r: [-.12, 0, 0] })); for (let k = 0; k < 9; k++) sc.push(part(cyl(.022, .022, .42, 6), '#f05a43', { p: [-1.12, .3 + k * .34, 1.77 - k * .041], r: [0, 0, Math.PI / 2] }));
    const man = mesh(m, part(rbox(.42, .62, .34, .16), '#3b7fa8', { p: [0, .62, 0] }), part(ball(.23), '#f6c7a4', { p: [0, 1.1, 0] }), part(new THREE.SphereGeometry(.25, 18, 9, 0, 7, 0, 1.6), '#ffd05c', { p: [0, 1.14, 0] }), part(cyl(.29, .29, .03, 20), '#ffd05c', { p: [0, 1.15, .04] }), part(rbox(.14, .36, .15, .05), '#22353a', { p: [-.11, .18, 0] }), part(rbox(.14, .36, .15, .05), '#22353a', { p: [.11, .18, 0] }), part(cyl(.05, .05, .5, 8), '#3b7fa8', { p: [-.32, .82, .06], r: [0, 0, 1.1] }), part(rbox(.12, .26, .2, .05), '#f7efe0', { p: [-.56, .95, .06] })); man.position.set(2.0, 2.13, .3); man.rotation.y = -.35;
    set.add(moon, halo, mesh(m, ...sc), man); update = (t, p) => { const o = p > 0 && Math.sin((1 - p) * 26) > -.2 && p > .25 ? .16 : 1; mm.color.setScalar(o); halo.material.opacity = .42 * o; man.position.x = 2 + Math.sin(t * 3) * .03; man.rotation.z = Math.sin(t * 6) * .05; };
  }
  if (i === 6) {
    const mm = new THREE.MeshBasicMaterial({ vertexColors: true }), rays = mesh(mm, ...Array.from({ length: 16 }, (_, k) => part(cone(.26, .8, 4), k % 2 ? '#ff9a3a' : '#ffd05c', { p: [Math.cos(k / 8 * Math.PI) * 2.35, Math.sin(k / 8 * Math.PI) * 2.35, -.1], r: [0, 0, k / 8 * Math.PI - Math.PI / 2], s: [1, 1, .3], dark: 0 }))), sun = mesh(mm, part(ball(1.75, 40, 30), '#ffc44d', { dark: .22 }), part(ball(.19), '#ff8a4a', { p: [-.85, -.12, 1.42], s: [1.3, .8, .4] }), part(ball(.19), '#ff8a4a', { p: [.85, -.12, 1.42], s: [1.3, .8, .4] }), part(ring(.36, .06, Math.PI), '#7a3012', { p: [0, .08, 1.7], r: [0, 0, Math.PI], dark: 0 }), ...[-1, 1].map((s) => part(ring(.17, .05, Math.PI, 14), '#7a3012', { p: [s * .55, .36, 1.6], dark: 0 }))), halo = M.shine('#ffb35e', 11); const s = group(halo, rays, sun); set.add(s); halo.position.z = -1; s.position.y = 1.5; s.position.z = -.6;
    const flags = []; for (let k = 0; k < 17; k++) { const x = -4.4 + k * .52, y = 3.3 - .7 * (1 - ((k - 8) / 8.5) ** 2); flags.push(part(cone(.18, .34, 3), UMB[k % 6], { p: [x, y - .15, 1.4], r: [Math.PI, 0, 0], s: [1, 1, .15], dark: 0 })); } set.add(mesh(m, ...flags));
    const bits = new THREE.InstancedMesh(new THREE.PlaneGeometry(.1, .16), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 120), c = new THREE.Color(), o = new THREE.Object3D(); for (let k = 0; k < 120; k++) bits.setColorAt(k, c.set(UMB[k % 6])); bits.frustumCulled = false; set.add(bits);
    update = (t, p) => { s.position.y = 1.45 + Math.sin(t * .8) * .08 + p * Math.abs(Math.sin(t * 7)) * .3; rays.rotation.z = t * .12; bits.visible = p > 0; if (p > 0) for (let k = 0; k < 120; k++) { const f = (1 - p) * 4; o.position.set(Math.sin(k * 7.1) * (1 + f) * 1.3, 1.2 + (2.6 + Math.sin(k * 3.3) * 1.4) * f - 1.25 * f * f, 1.8 + Math.cos(k * 5) * .8); o.rotation.set(t * 5 + k, k, t * 3); o.updateMatrix(); bits.setMatrixAt(k, o.matrix); } bits.instanceMatrix.needsUpdate = true; };
  }
  if (i > 4) set.scale.setScalar(i === 5 ? .8 : .84);
  g.traverse((o) => { o.castShadow = o.receiveShadow = false; }); g.name = NAMES[i];
  return { g, update };
}
