// The compartment. It is drawn once and kept as a picture; update() says when it has to be drawn again.
import { THREE, rbox, ball, cyl, cone, ring, lathe, tube, box, part, mesh, group, at, print, fit, glide, FONT } from './kit.js';
import { NAMES, souvenir } from './stations.js';

export const matte = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 });
const lacquer = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .34 });
const cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
const brass = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: .95, envMapIntensity: 1.5 });
const paper = (map) => new THREE.MeshStandardMaterial({ map, roughness: .9, transparent: true });
const lit = (k) => (map) => new THREE.MeshStandardMaterial({ map, roughness: .8, emissive: '#fff', emissiveMap: map, emissiveIntensity: k });
const GOLD = '#f0b95a', GREEN = '#1d6353', DEEP = '#124438', RED = '#cf4332', INK = '#12302b', PINK = '#f9cdc4';

export function buildCabin(scene) {
  const P = {}, busy = { t: 1 };
  // light -----------------------------------------------------------------
  const hemi = new THREE.HemisphereLight('#ffe7cf', '#3c5a52', 1.0); scene.add(hemi);
  const key = new THREE.SpotLight('#ffd6a0', 95, 14, .72, .9, 2); key.position.set(-1.6, 5.1, 3.4); key.target.position.set(.2, .2, -.3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 7; key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.camera.near = 1; key.shadow.camera.far = 12; scene.add(key, key.target);
  const cold = new THREE.DirectionalLight('#6fb7c9', .9); cold.position.set(.6, 2.2, -4); scene.add(cold);
  const bulb = new THREE.PointLight('#ff9d4a', 5, 5, 1.7); scene.add(bulb);

  // room: rebuilt for wide and tall screens ---------------------------------
  const room = group(); scene.add(room); let W = { w: 4.9, y0: .5, y1: 2.78 };
  const round = (s, x0, y0, x1, y1, r) => { s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0); return s; };
  const frame = (a, b, d, r, bevel) => { const s = round(new THREE.Shape(), -W.w / 2 - a, W.y0 - a, W.w / 2 + a, W.y1 + a, r + a); s.holes.push(round(new THREE.Path(), -W.w / 2 + b, W.y0 + b, W.w / 2 - b, W.y1 - b, r - b)); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 12 }); };
  function buildRoom(tall) {
    room.traverse((o) => o.geometry?.dispose()); room.clear();
    const hw = tall ? 3 : 7, wall = new THREE.Shape([[-hw, -2], [hw, -2], [hw, 7], [-hw, 7]].map((p) => new THREE.Vector2(...p)));
    wall.holes.push(round(new THREE.Path(), -W.w / 2, W.y0, W.w / 2, W.y1, .3));
    const bits = [part(new THREE.ExtrudeGeometry(wall, { depth: .22, bevelEnabled: false, curveSegments: 12 }), GREEN, { p: [0, 0, -1.22], dark: 0 })];
    const mold = (x, y, w, h) => bits.push(part(rbox(w, h, .07, .03), '#2b7a67', { p: [x, y, -.98], dark: .1 }), part(rbox(w - .16, h - .16, .07, .03), '#185547', { p: [x, y, -.955], dark: .1 }));
    if (!tall) for (const s of [-1, 1]) { mold(s * 3.02, 1.75, .78, 2.3); mold(s * 3.02, .1, .78, .8); }
    room.add(mesh(lacquer, ...bits));
    room.add(mesh(cloth, part(box(hw * 2, 3.6, .1), '#e9d9b4', { p: [0, W.y1 + .72 + 1.8, -.99], dark: .05 }))); // cream above the rail
    room.add(mesh(brass, part(frame(.09, 0, .05, .3, .025), GOLD, { p: [0, 0, -1.0], dark: 0 }), part(rbox(hw * 2, .05, .1, .02), GOLD, { p: [0, W.y1 + .72, -.95] }), part(rbox(W.w + .5, .035, .06, .015), GOLD, { p: [0, W.y0 - .115, -.71] })));
    room.add(mesh(lacquer, part(rbox(W.w + .5, .09, .34, .04), '#8a4a2c', { p: [0, W.y0 - .11, -.87] })));
    // table
    const tw = tall ? 3.6 : 6.1, tz = tall ? 7 : 2.9;
    room.add(mesh(lacquer, part(rbox(tw, .16, tz, .075, 5), '#a85e36', { p: [0, -.08, -.98 + tz / 2], dark: .35 })));
    room.add(mesh(brass, part(rbox(tw + .03, .05, tz + .03, .025), GOLD, { p: [0, -.085, -.98 + tz / 2], dark: 0 })));
    const grain = []; for (let i = 0; i < 26; i++) { const x = Math.sin(i * 7.3) * tw * .45, z = -.85 + (i / 26) * (tz - .3); grain.push(part(rbox(.5 + (i * 37 % 9) * .14, .002, .012, .001, 1), i % 3 ? '#96502c' : '#ba6e44', { p: [x, .0012, z], dark: 0 })); }
    const gm = mesh(lacquer, ...grain); gm.castShadow = false; room.add(gm);
    // seats left and right
    if (!tall) for (const s of [-1, 1]) {
      const seat = [part(rbox(1.5, 3.1, .95, .3, 6), RED, { p: [0, .55, 0] }), part(rbox(1.15, .78, 1.12, .27, 6), '#de5a45', { p: [0, 1.95, .05] })];
      const g = group(mesh(cloth, ...seat), mesh(cloth, part(rbox(.95, .5, .05, .02), '#f3e6cb', { p: [0, 2.05, .62], r: [-.03, 0, 0] })), mesh(brass, ...[-.32, .32].flatMap((x) => [.55, 1.15].map((y) => part(ball(.045), GOLD, { p: [x, y, .49] })))));
      at(g, s * 4.95, 0, .1, -s * .35); room.add(g);
    }
    strip(tall);
  }
  // the line map above the window ---------------------------------------------
  let map, mapTall; const line = { stop: 0, k: 0 };
  function drawMap(g, w, h) {
    g.fillStyle = '#f6ecd2'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, h * .12); g.fill();
    const n = NAMES.length, x = (i) => w * (mapTall ? .09 + .82 * i / (n - 1) : .07 + .86 * i / (n - 1)), y = mapTall ? h * .72 : h * .36;
    g.lineCap = 'round'; g.lineWidth = h * .1; g.strokeStyle = '#c9bf9f'; g.beginPath(); g.moveTo(x(0), y); g.lineTo(x(n - 1), y); g.stroke();
    const here = line.stop + line.k; if (here > 0) { g.strokeStyle = '#cf4332'; g.beginPath(); g.moveTo(x(0), y); g.lineTo(x(here), y); g.stroke(); }
    NAMES.forEach((nm, i) => {
      g.fillStyle = i <= here ? '#cf4332' : '#f6ecd2'; g.strokeStyle = i <= here ? '#cf4332' : '#8f8a6c'; g.lineWidth = h * .035; g.beginPath(); g.arc(x(i), y, h * (mapTall ? .085 : .095), 0, 7); g.fill(); g.stroke();
      if (!mapTall) { g.fillStyle = i === line.stop + (line.k ? 1 : 0) ? '#b52f20' : '#12302b'; fit(g, nm, x(i), h * .74, w * .137, h * .235, 700); }
    });
    g.fillStyle = '#12302b'; g.beginPath(); g.arc(x(here), y, h * .15, 0, 7); g.fill(); g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(x(here), y, h * .075, 0, 7); g.fill();
    if (mapTall) { g.fillStyle = '#12302b'; fit(g, line.k ? 'Next stop: ' + NAMES[line.stop + 1] : NAMES[line.stop], w / 2, h * .31, w * .88, h * .32, 800); }
  }
  function strip(tall) {
    mapTall = tall; const w = tall ? 2.35 : 4.9, h = tall ? .44 : .46; map = print(w, h, 1600, drawMap, lit(.16)); map.position.set(0, W.y1 + .385, -.925); map.receiveShadow = true;
    room.add(mesh(brass, part(rbox(w + .07, h + .07, .06, .05), GOLD, { p: [0, W.y1 + .385, -.965], dark: 0 })), map);
  }
  // blind -------------------------------------------------------------------
  const blind = group(), sheet = mesh(cloth, part(box(1, 1, .02), '#e8a13e', { p: [0, -.5, 0], dark: .15 })), bar = mesh(brass, part(cyl(.028, .028, 1, 12), GOLD, { r: [0, 0, Math.PI / 2] })), pull = mesh(brass, part(cyl(.006, .006, .2, 6), GOLD, { p: [0, -.12, 0] }), part(ring(.05, .012), GOLD, { p: [0, -.27, 0] }));
  blind.add(sheet, bar, pull); scene.add(blind); const drop = glide(.05, 5);
  function setBlind() { const h = W.y1 - W.y0, y = drop.v * h; blind.position.set(0, W.y1, -1.07); sheet.scale.set(W.w, y, 1); bar.scale.x = W.w; bar.position.set(0, -y, .02); pull.position.set(W.w * .34, -y, .05); }

  // flip clock ----------------------------------------------------------------
  const clock = P.clock = group(); {
    const cw = 1.3, ch = .86, card = (g, w, h, txt) => { g.fillStyle = '#17241f'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff3da'; fit(g, txt, w / 2, h * .54, w * .9, h * .98, 800); g.fillStyle = 'rgba(255,255,255,.045)'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#060c0a'; g.fillRect(0, h / 2 - 3, w, 6); };
    const mk = () => { const c = document.createElement('canvas'); c.width = 768; c.height = Math.round(768 * ch / cw); const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffe9c4', emissiveIntensity: .42, roughness: .5, side: THREE.DoubleSide }); return { m, set(s) { this.s = s; g.clearRect(0, 0, c.width, c.height); card(g, c.width, c.height, s); t.needsUpdate = true; } }; };
    const half = (top, back) => { const g = new THREE.PlaneGeometry(cw, ch / 2), u = g.attributes.uv; for (let i = 0; i < 4; i++) { u.setY(i, u.getY(i) / 2 + (top ? .5 : 0)); if (back) u.setX(i, u.getX(i)); } g.translate(0, top ? ch / 4 : -ch / 4, 0); return g; };
    const A = mk(), B = mk(); A.set('25'); B.set('25');
    const top = new THREE.Mesh(half(true), B.m), bot = new THREE.Mesh(half(false), A.m), flapA = new THREE.Mesh(half(true), A.m), flapB = new THREE.Mesh(half(false), B.m), face = group(top, bot, flapA, flapB);
    face.position.set(0, .66, .215); flapA.position.z = flapB.position.z = .004; const flip = glide(1, 9);
    clock.show = (s) => { s = String(s); if (B.s === s) return; A.set(B.s); B.set(s); flip.v = 0; flip.to = 1; busy.t = 1; };
    clock.redraw = () => { A.set(A.s); B.set(B.s); busy.t = Math.max(busy.t, .1); };
    clock.step = (dt) => { const m = flip.step(dt), a = flip.v * Math.PI; flapA.visible = a < Math.PI / 2; flapB.visible = !flapA.visible; flapA.rotation.x = a; flapB.rotation.x = a - Math.PI; return m; };
    clock.step(0);
    clock.add(face, mesh(matte, part(rbox(1.62, 1.26, .4, .14, 6), '#f0e2c2', { p: [0, .61, 0], dark: .12 }), part(rbox(1.4, .95, .03, .06), '#0b1512', { p: [0, .66, .195], dark: 0 })), mesh(brass, part(cyl(.05, .07, .1), GOLD, { p: [-.5, -.02, 0] }), part(cyl(.05, .07, .1), GOLD, { p: [.5, -.02, 0] }), ...[-.655, .655].map((x) => part(cyl(.045, .045, .1), GOLD, { p: [x, .66, .19], r: [Math.PI / 2, 0, 0] }))));
    const label = clock.label = print(1.2, .13, 700, () => {}, (map) => new THREE.MeshStandardMaterial({ map, transparent: true, roughness: .8 })); label.position.set(0, .105, .205); clock.add(label); let said = '';
    clock.say = (s, force) => { if (s === said && !force) return; said = s; label.redraw((g, w, h) => { g.fillStyle = INK; fit(g, s, w / 2, h * .54, w, h * .95, 700); }); busy.t = Math.max(busy.t, .1); };
    // the knob on the side sets the length
    const knob = P.knob = group(mesh(brass, part(cyl(.2, .22, .17, 40), GOLD, { r: [0, 0, -Math.PI / 2] }), ...Array.from({ length: 16 }, (_, i) => part(rbox(.16, .035, .03, .01, 1), '#ffd98a', { p: [0, Math.cos(i / 8 * Math.PI) * .212, Math.sin(i / 8 * Math.PI) * .212], r: [i / 8 * Math.PI, 0, 0] }))), mesh(matte, part(ball(.055), RED, { p: [.09, .12, 0], s: [.4, 1, 1] })));
    knob.position.set(.91, .66, .02); clock.add(knob); const turn = glide(0, 9); clock.turn = (n) => { turn.to += n * .8; busy.t = 1; }; const s0 = clock.step; clock.step = (dt) => { const a = s0(dt), b = turn.step(dt); knob.rotation.x = turn.v; return a || b; };
  }
  // lamp ----------------------------------------------------------------------
  P.lamp = group(mesh(brass, part(lathe([[0, 0], [.26, 0], [.26, .04], [.08, .08], [.035, .14], [.035, .7], [0, .7]]), GOLD)), (() => { const m = new THREE.Mesh(lathe([[.13, .42], [.4, 0], [.41, 0], [.14, .43]], 40), new THREE.MeshStandardMaterial({ color: '#ff8f5e', emissive: '#ff7a38', emissiveIntensity: 1.25, roughness: .9, side: THREE.DoubleSide })); m.position.y = .66; return m; })(), mesh(brass, part(ring(.4, .012), GOLD, { p: [0, .665, 0], r: [Math.PI / 2, 0, 0] }), part(ball(.045), GOLD, { p: [0, 1.12, 0] })));
  // mug -----------------------------------------------------------------------
  const tea = new THREE.Mesh(new THREE.CircleGeometry(.155, 32), new THREE.MeshStandardMaterial({ color: '#b3561f', roughness: .15 })); tea.rotation.x = -Math.PI / 2; const fill = glide(1, 1.2);
  P.mug = group(mesh(lacquer, part(lathe([[0, .02], [.15, 0], [.175, .04], [.18, .36], [.165, .37], [.16, .34], [.155, .05], [0, .05]]), '#f7efe0'), part(ring(.1, .026, Math.PI * 1.2), '#f7efe0', { p: [.19, .19, 0], r: [0, 0, -Math.PI * .6] }), part(cyl(.182, .182, .07, 32, true), RED, { p: [0, .25, 0], dark: 0 })), tea);
  // ticket --------------------------------------------------------------------
  const ticket = P.ticket = group(), slip = print(1.16, .72, 1024, () => {}, paper); slip.rotation.x = -.72; slip.position.set(0, .3, .012); slip.receiveShadow = true;
  ticket.add(slip, mesh(lacquer, part(rbox(1.2, .76, .03, .012), DEEP, { p: [0, .285, -.014], r: [-.72, 0, 0], dark: 0 }), part(rbox(1.24, .05, .16, .02), DEEP, { p: [0, .025, .29] })), mesh(brass, part(rbox(.05, .5, .03, .01), GOLD, { p: [0, .24, -.27], r: [.35, 0, 0] })));
  ticket.draw = (tasks, night) => { slip.redraw((g, w, h) => {
    g.fillStyle = PINK; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 26); g.fill(); g.globalCompositeOperation = 'destination-out'; for (const y of [.5]) for (const x of [0, w]) { g.beginPath(); g.arc(x, h * y, 34, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over';
    g.fillStyle = INK; g.fillRect(44, 104, w - 88, 5); g.textAlign = 'left'; fit(g, 'Working on', 48, 62, 400, 58, 800); g.textAlign = 'right'; fit(g, 'Night ' + (night + 1), w - 48, 62, 300, 50, 600); g.textAlign = 'left';
    if (!tasks.length) { g.globalAlpha = .62; fit(g, 'Write your task here', 48, 210, w - 96, 92, 600); g.globalAlpha = 1; g.fillRect(48, 290, w - 96, 3); g.fillRect(48, 420, w - 96, 3); g.fillRect(48, 540, w - 96, 3); }
    else tasks.forEach((t, i) => { const y = 188 + i * 158, first = tasks.findIndex((q) => !q.done) === i; g.globalAlpha = t.done ? .5 : 1; if (t.done) { g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; g.beginPath(); g.arc(80, y, 27, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = .5; } else { g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.arc(80, y, 24, 0, 7); g.stroke(); } const s = fit(g, t.text, 136, y, w - 190, first ? 98 : 78, first ? 800 : 600); if (t.done) g.fillRect(136, y - 2, Math.min(w - 190, g.measureText(t.text).width), 5); g.globalAlpha = 1; });
  }); busy.t = Math.max(busy.t, .1); };
  // radio ---------------------------------------------------------------------
  P.radio = group(mesh(lacquer, part(rbox(.92, .56, .34, .13, 6), '#e2553f', { p: [0, .31, 0] })), mesh(matte, part(rbox(.42, .38, .02, .05), '#f6e6c4', { p: [-.18, .32, .172], dark: 0 }), ...Array.from({ length: 6 }, (_, i) => part(rbox(.34, .02, .02, .008, 1), '#8d3224', { p: [-.18, .2 + i * .05, .184], dark: 0 })), part(rbox(.22, .16, .02, .03), '#ffe09a', { p: [.22, .41, .172], dark: 0 })), mesh(brass, ...[.15, .29].map((x) => part(cyl(.05, .055, .06), GOLD, { p: [x, .23, .19], r: [Math.PI / 2, 0, 0] })), part(cyl(.008, .012, .6, 8), GOLD, { p: [.38, .82, -.08], r: [0, 0, -.22] }), part(ball(.022), GOLD, { p: [.445, 1.12, -.08] }), part(ring(.3, .018, Math.PI), GOLD, { p: [0, .56, 0], s: [1, .42, 1] }), ...[-.32, .32].map((x) => part(ball(.045), GOLD, { p: [x, .035, .05] }))));
  // departure lever -----------------------------------------------------------
  const arm = group(mesh(brass, part(cyl(.028, .034, .62, 12), GOLD, { p: [0, .31, 0] })), mesh(lacquer, part(ball(.115), RED, { p: [0, .66, 0], dark: .1 }))), pullv = glide(-.55, 7); arm.position.y = .17;
  P.lever = group(mesh(matte, part(rbox(.56, .14, .66, .06), DEEP, { p: [0, .07, 0] })), mesh(brass, part(cyl(.17, .17, .12, 32), GOLD, { p: [0, .16, 0], r: [0, 0, Math.PI / 2] }), ...[-.21, .21].flatMap((x) => [-.25, .25].map((z) => part(ball(.028), GOLD, { p: [x, .14, z] })))), arm);

  // the cat, who is also the ticket inspector -----------------------------------
  const cat = P.cat = group(), FUR = '#ef8a35', DARK = '#c65f1c', CREAM = '#ffe9c9'; const nod = glide(0, 4.5), look = glide(0, 4), tilt = glide(0, 4), ear = glide(0, 18), tail = glide(0, 3); let lids, eyes, head, ears, tailM, breath; {
    const fur = cloth; breath = mesh(fur, part(ball(1, 32, 24), FUR, { p: [0, .3, -.06], s: [.4, .33, .56], dark: .25 }), part(ball(1), FUR, { p: [-.2, .22, -.28], s: [.25, .24, .3] }), part(ball(1), FUR, { p: [.2, .22, -.28], s: [.25, .24, .3] }), part(ball(1), CREAM, { p: [0, .25, .3], s: [.25, .22, .24] }), ...[-1, 1].map((s) => part(ball(1), CREAM, { p: [s * .13, .07, .46], s: [.1, .07, .15] })), ...[-.34, -.16, .02].map((z, i) => part(ring(1, .07, Math.PI * .62), DARK, { p: [0, .31, z], r: [0, 0, Math.PI * .19], s: [[.36, .39, .385][i], [.28, .318, .325][i], .5], dark: 0 })));
    tailM = mesh(fur, part(tube([[0, 0, 0], [.22, 0, .02], [.4, 0, .2], [.44, .01, .48], [.32, .02, .68]], .075, 40), FUR, { dark: 0 }), part(ball(.082), CREAM, { p: [.31, .02, .69] })); tailM.position.set(.05, .085, -.5);
    head = group(); const skull = mesh(fur, part(ball(1, 32, 24), FUR, { s: [.285, .245, .245], dark: .1 }), part(ball(1), CREAM, { p: [-.065, -.075, .2], s: [.095, .075, .075] }), part(ball(1), CREAM, { p: [.065, -.075, .2], s: [.095, .075, .075] }), part(ball(1), '#d9544a', { p: [0, -.028, .268], s: [.034, .024, .02], dark: 0 }), ...[-1, 1].flatMap((s) => [part(rbox(.09, .022, .02, .01, 1), DARK, { p: [s * .235, .0, .125], r: [0, s * 1.05, s * .2], dark: 0 }), part(rbox(.09, .022, .02, .01, 1), DARK, { p: [s * .235, -.06, .12], r: [0, s * 1.05, 0], dark: 0 })]));
    ears = [-1, 1].map((s) => { const e = mesh(fur, part(cone(.1, .19, 20), FUR, { p: [0, .07, 0], s: [1, 1, .6] }), part(cone(.062, .125, 20), '#f7a59a', { p: [0, .055, .036], s: [1, 1, .4] })); e.position.set(s * .185, .165, .02); e.rotation.z = -s * .32; return e; });
    lids = mesh(matte, ...[-1, 1].map((s) => part(ring(.046, .0115, Math.PI), '#4a2413', { p: [s * .112, .042, .213], r: [-.1, s * .4, Math.PI], dark: 0 })));
    eyes = group(mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .12 }), ...[-1, 1].flatMap((s) => [part(ball(1), '#b9e08a', { p: [s * .112, .035, .2], s: [.056, .06, .034], dark: 0 }), part(ball(1), '#10201b', { p: [s * .11, .035, .226], s: [.03, .046, .015], dark: 0 })])), new THREE.Mesh(ball(.011), new THREE.MeshBasicMaterial({ color: '#fff' })), new THREE.Mesh(ball(.011), new THREE.MeshBasicMaterial({ color: '#fff' }))); eyes.children[1].position.set(-.1, .058, .243); eyes.children[2].position.set(.124, .058, .243);
    const cap = group(mesh(cloth, part(cyl(.17, .165, .09, 32), DEEP, { p: [0, .03, 0] }), part(cyl(.215, .175, .05, 32), GREEN, { p: [0, .1, 0] })), mesh(brass, part(cyl(.172, .17, .025, 32, true), GOLD, { p: [0, 0, 0] }), part(ball(.032), GOLD, { p: [0, .045, .17], s: [1, 1, .5] })), mesh(lacquer, part(cyl(.17, .18, .018, 32), '#0f231e', { p: [0, -.012, .07], s: [.9, 1, 1] }))); cap.position.set(.02, .235, .0); cap.rotation.set(-.06, 0, -.13);
    head.add(skull, ...ears, lids, eyes, cap); cat.add(breath, tailM, head);
  }
  let petted = 0, twitch = 20;
  // 'nap', 'look' at you, 'window'
  cat.mood = (m) => { const up = m !== 'nap'; nod.to = up ? 1 : 0; look.to = m === 'window' ? 1 : 0; tilt.to = m === 'look' ? 1 : 0; };
  cat.pet = () => { petted = 1.6; busy.t = 1.9; };
  const poseCat = (time) => {
    const n = nod.v, purr = petted > 0 ? Math.sin(time * 38) * .006 : 0;
    head.position.set(0, .4 + n * .23 + purr, .37 - n * .05); head.rotation.set(.5 * (1 - n) - look.v * .12, look.v * -1.75 + (1 - n) * .18, -tilt.v * .2 + (1 - n) * .14 + (petted > 0 ? Math.sin(time * 5) * .07 : 0));
    eyes.visible = n > .5 && petted <= 0; lids.visible = !eyes.visible; ears.forEach((e, i) => { e.rotation.x = i ? -ear.v * .5 : 0; e.rotation.z = (i ? -1 : 1) * (.32 + (i ? ear.v * .3 : 0)); }); tailM.rotation.y = Math.sin(time * 1.6) * .1 * tail.v;
  };
  // souvenirs hang from the window rail --------------------------------------------------------
  const sill = P.sill = group(), things = NAMES.map((_, i) => i ? souvenir(i, matte) : null), grow = things.map(() => glide(0, 6)); things.forEach((o) => o && (o.add(mesh(brass, part(cyl(.006, .006, .3, 6), GOLD, { p: [0, .5, 0] }), part(ball(.018), GOLD, { p: [0, .64, 0] }))), sill.add(o), o.visible = false));
  P.souvenirs = (n) => { grow.forEach((g, i) => { g.to = i && i <= n ? 1 : 0; }); busy.t = 1; };

  scene.add(...['clock', 'lamp', 'mug', 'ticket', 'radio', 'lever', 'cat', 'sill'].map((k) => P[k]));
  const dim = glide(1, 1.4); let time = 0;
  return {
    P, blind, window: () => W, busy: (s = .6) => { busy.t = Math.max(busy.t, s); }, dim: (v) => { dim.to = v; }, closed: () => drop.to === 1 && drop.v > .995,
    lever: (v) => { pullv.to = v ? .55 : -.55; }, fill: (v) => { if (Math.abs(fill.to - v) > .03) fill.to = v; }, drop: (v, now) => { drop.to = v ? 1 : .05; if (now) drop.v = drop.to; setBlind(); busy.t = .3; },
    line(stop, k) { if (stop === line.stop && Math.abs(k - line.k) < .012 && !(k === 0 && line.k)) return; line.stop = stop; line.k = k; map.redraw(drawMap); busy.t = Math.max(busy.t, .1); },
    fonts() { map.redraw(drawMap); clock.redraw(); },
    layout(tall) {
      W = tall ? { w: 2.5, y0: .5, y1: 3.15 } : { w: 4.9, y0: .5, y1: 2.72 }; buildRoom(tall); setBlind();
      const put = tall
        ? { clock: [-.3, .05, .5, .04], lamp: [-1.08, 0, -.35, 0], cat: [.86, 0, .1, -.45], mug: [-1.24, 0, .72, .6], ticket: [-.42, 0, 2.0, .1], radio: [.72, 0, 1.6, -.16], lever: [-9, -9, 0, 0], sill: [0, .44, -.84, 0] }
        : { clock: [-.2, .06, .1, .05], lamp: [-1.9, 0, -.4, 0], cat: [1.42, 0, 0, -.42], mug: [.74, 0, .82, .3], ticket: [-1.38, 0, .95, .16], radio: [-2.5, 0, .5, .45], lever: [2.3, 0, .62, -.3], sill: [0, .44, -.84, 0] };
      for (const k in put) at(P[k], ...put[k]); P.clock.scale.setScalar(tall ? .8 : 1); P.radio.scale.setScalar(tall ? .86 : 1); P.ticket.scale.setScalar(tall ? .88 : 1);
      bulb.position.set(put.lamp[0], .72, put.lamp[2] + .1); sill.position.y = W.y1 - .6; things.forEach((o, i) => o && o.position.set((i - 3.5) * (tall ? .39 : .8), 0, 0)); busy.t = 1;
    },
    // Returns true when the picture has to be drawn again. `awake` keeps the cat breathing.
    update(dt, awake) {
      time += dt; busy.t -= dt; petted -= dt; twitch -= dt; if (twitch < 0) { twitch = 25 + Math.random() * 30; ear.v = 1; ear.to = 0; }
      let m = busy.t > 0; const G = [nod, look, tilt, ear, pullv, fill, dim, drop, ...grow]; for (const g of G) m = g.step(dt) || m; m = P.clock.step(dt) || m;
      tail.v = awake ? 1 : 0; if (awake) { const b = Math.sin(time * 1.7) * .012; breath.scale.set(1 + b, 1 + b * 1.6, 1); m = true; }
      if (!m) return false;
      poseCat(time); arm.rotation.x = -pullv.v; tea.position.y = .07 + fill.v * .25; tea.scale.setScalar(.985); setBlind();
      grow.forEach((g, i) => { if (things[i]) { things[i].visible = g.v > .01; things[i].scale.setScalar(Math.max(.001, g.v)); } });
      hemi.intensity = .35 + .6 * dim.v; key.intensity = 30 + 65 * dim.v; bulb.intensity = 6.5 - dim.v * 1.5; return true;
    },
  };
}
