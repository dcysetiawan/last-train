// Everything on the far side of the glass. Scenery rolls past in the vertex shader, so a frame costs very little.
import { THREE, rbox, ball, cyl, cone, box, part, mesh, group, join, rng } from './kit.js';
import { buildStation, NAMES } from './stations.js';
export const SPEED = 4.6, STOP = 10; // units a second, and seconds of braking
const U = { uS: { value: 0 } };
// top of sky, horizon, ground, ambient, moon in the sky
const SKY = [
  ['#13505c', '#f0936b', '#1f5a4a', .95, .9], ['#0d3a4b', '#6fa39a', '#1c4f45', .8, 1], ['#0a2c3f', '#4c9096', '#16433f', .72, 1], ['#071f33', '#34788c', '#123b45', .66, 1],
  ['#061629', '#2a5f7d', '#123442', .62, 1], ['#0a1f38', '#4f7f98', '#1c3f4c', .72, 0], ['#3a93a8', '#ffb887', '#5a9a62', 1.5, 0],
].map(([a, b, c, d, e]) => ({ top: new THREE.Color(a), hor: new THREE.Color(b), ground: new THREE.Color(c), amb: d, moon: e }));
// what grows beside each leg: [kind, how many]; water 0 or 1
const LEGS = [
  { pole: 5, pine: 46, hill: 9 }, { pole: 5, round: 26, house: 11, hill: 9 }, { pole: 5, boat: 9, hill: 9, water: 1 }, { pole: 5, light: 2, boat: 5, cloud: 7, water: 1 },
  { pole: 5, peak: 9, boat: 4, cloud: 7, water: 1 }, { pole: 5, hay: 14, round: 14, cow: 3, hill: 9 }, { pole: 5, hay: 10, round: 18, cow: 3, hill: 9 },
];

export function buildOutside(scene) {
  const roll = (m, L) => { m.onBeforeCompile = (s) => { s.uniforms.uS = U.uS; s.vertexShader = 'uniform float uS;\n' + s.vertexShader.replace('#include <project_vertex>', `vec4 mvPosition = instanceMatrix * vec4(transformed, 1.); { float ox = instanceMatrix[3].x; mvPosition.x += mod(ox + uS + ${(L / 2).toFixed(1)}, ${L.toFixed(1)}) - ${(L / 2).toFixed(1)} - ox; } mvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;`); }; m.customProgramCacheKey = () => 'roll' + L; return m; };
  scene.fog = new THREE.Fog('#4c9096', 14, 74);
  const hemi = new THREE.HemisphereLight('#a9d4d8', '#1f4a44', 1.4), moonLight = new THREE.DirectionalLight('#dff3ff', 1.5), lamps = new THREE.PointLight('#ffb765', 0, 14, 1.4), lamps2 = lamps.clone(); moonLight.position.set(5, 7, 4); lamps.position.set(-3.4, 2.2, -2.8); lamps2.position.set(3.6, 2.2, -2.8); scene.add(hemi, moonLight, lamps, lamps2);
  // sky and ground ------------------------------------------------------------
  const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, moon: { value: 1 }, stars: { value: 1 }, ar: { value: 1.6 } };
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: skyU, depthTest: false, depthWrite: false, fog: false,
    vertexShader: 'uniform mat4 pinv; varying vec3 d; void main(){ gl_Position = vec4(position.xy, 1., 1.); vec4 v = inverse(projectionMatrix) * vec4(position.xy, 1., 1.); d = transpose(mat3(viewMatrix)) * v.xyz; }',
    fragmentShader: `uniform vec3 top, hor; uniform float moon, stars; varying vec3 d;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      void main(){ vec3 n = normalize(d); vec2 s = n.xy / max(.05, -n.z); vec3 c = mix(hor, top, pow(smoothstep(-.05, .17, s.y), .8));
        vec2 g = s * 62., i = floor(g), f = fract(g) - .5; float r = h(i); vec2 o = vec2(h(i + 3.), h(i + 7.)) * .7 - .35;
        c += stars * step(.86, r) * smoothstep(.09 * (.4 + h(i + 9.)), 0., length(f - o)) * smoothstep(.0, .12, s.y) * vec3(1., .95, .82);
        vec2 m = s - vec2(.17, .038); float q = length(m); c = mix(c, vec3(1., .91, .68), moon * smoothstep(.0285, .0272, q)); c += moon * vec3(.9, .85, .6) * .16 * exp(-q * 16.); c -= moon * step(q, .0272) * vec3(.12, .13, .14) * (smoothstep(.0085, .0075, length(m - vec2(.008, .006))) + smoothstep(.006, .005, length(m - vec2(-.011, -.008))) + smoothstep(.0045, .0035, length(m - vec2(-.008, .012))));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  const gU = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), col: { value: new THREE.Color() }, hor: skyU.hor, water: { value: 0 }, uS: U.uS, t: { value: 0 }, moon: skyU.moon };
  const land = new THREE.Mesh(new THREE.PlaneGeometry(260, 90).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: gU, fog: true,
    vertexShader: '#include <fog_pars_vertex>\nvarying vec3 w; void main(){ vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; vec4 mvPosition = viewMatrix * q; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <fog_pars_fragment>
      uniform vec3 col, hor; uniform float water, uS, t, moon; varying vec3 w;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      void main(){ vec2 p = vec2(w.x - uS, w.z); vec3 c = col * (.72 + .5 * smoothstep(.35, .65, n(p * vec2(.16, .5)))) ; c *= .9 + .2 * n(p * 3.);
        float near = smoothstep(-11., -8., w.z); vec3 s = mix(col * .75, hor * .8, smoothstep(-6., -60., w.z)); float rip = n(vec2(p.x * .9, w.z * 5. + t * .25)); s += hor * .22 * smoothstep(.62, .8, rip);
        float path = exp(-pow((w.x - (6. - w.z) * .17) / (1.2 + -w.z * .035), 2.)); s += moon * vec3(1., .86, .55) * path * smoothstep(.5, .78, rip) * .75;
        c = mix(c, mix(s, c, near), water); gl_FragColor = vec4(c, 1.);
        #include <fog_fragment>
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); land.position.set(0, -.55, -48); scene.add(land);

  // things that roll past -------------------------------------------------------
  const L = 130, solidRoll = roll(new THREE.MeshLambertMaterial({ vertexColors: true }), L), glowRoll = roll(new THREE.MeshBasicMaterial({ vertexColors: true }), L), cloudRoll = roll(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .5, depthWrite: false }), L);
  const pine = (c) => [part(cyl(.09, .13, .6, 7), '#5a3a2a', { p: [0, .3, 0] }), ...[0, 1, 2].map((k) => part(cone(.78 - k * .19, 1.15, 9), c, { p: [0, 1 + k * .66, 0], dark: .5 }))];
  const KINDS = {
    pole: { g: [part(cyl(.05, .07, 4.6, 8), '#33302a', { p: [0, 2.3, 0] }), part(rbox(1.0, .07, .07, .02), '#33302a', { p: [0, 4.2, 0] }), ...[-.42, .42].map((x) => part(ball(.055), '#cfe0d4', { p: [x, 4.29, 0] }))], z: [-5.2, -5.2], s: [1, 1], even: 1 },
    pine: { g: pine('#2e7a5e'), z: [-8, -30], s: [.9, 1.8] },
    round: { g: [part(cyl(.1, .15, .8, 7), '#5a3a2a', { p: [0, .4, 0] }), part(ball(.72, 14, 10), '#3f8f62', { p: [0, 1.3, 0], dark: .5 }), part(ball(.5, 12, 8), '#4a9d6a', { p: [.42, 1.0, .2], dark: .5 }), part(ball(.45, 12, 8), '#357f58', { p: [-.42, 1.05, .1], dark: .5 })], z: [-8, -28], s: [.9, 1.8] },
    house: { g: [part(rbox(1.7, 1.1, 1.3, .06), '#e6d3b0', { p: [0, .55, 0] }), part(cone(1.35, .95, 4), '#c24a3a', { p: [0, 1.55, 0], r: [0, Math.PI / 4, 0], s: [1, 1, .8] }), part(box(.2, .5, .2), '#8a4a2c', { p: [.45, 1.7, 0] })], lights: [part(rbox(.3, .36, .03, .02), '#ffd68a', { p: [-.42, .62, .66], dark: 0 }), part(rbox(.3, .36, .03, .02), '#ffb95e', { p: [.42, .62, .66], dark: 0 })], z: [-10, -26], s: [1, 1.5], y: 0 },
    hill: { g: [part(ball(1, 24, 14), '#2a7363', { s: [11, 4.2, 5], dark: .1 })], z: [-36, -56], s: [.7, 1.5], y: -1 },
    peak: { g: [part(cone(7, 11, 6), '#41728a', { p: [0, 4.2, 0], dark: .45 }), part(cone(2.35, 3.7, 6), '#e6f1ee', { p: [0, 7.9, 0], dark: .1 })], z: [-38, -58], s: [.7, 1.4], y: -1 },
    boat: { g: [part(ball(1, 14, 8), '#7a3f2a', { p: [0, .12, 0], s: [.9, .28, .32] }), part(cyl(.03, .03, 1.6, 6), '#e9dfc6', { p: [0, 1, 0] }), part(cone(.62, 1.35, 3), '#f7efe0', { p: [.2, 1.1, 0], s: [1, 1, .08], dark: .1 })], lights: [part(ball(.1), '#ffc97a', { p: [-.55, .55, .1], dark: 0 }), part(rbox(.5, .03, .9, .01), '#e8a04e', { p: [-.5, -.1, .7], dark: 0 })], z: [-14, -34], s: [.9, 1.5], y: 0 },
    light: { g: [part(ball(1, 14, 8), '#3a4a48', { s: [2.6, .7, 1.4] }), part(cyl(.42, .62, 4, 20), '#f1e6cf', { p: [0, 2.4, 0] }), part(cyl(.5, .54, .8, 20), '#cf4332', { p: [0, 2, 0] }), part(cyl(.44, .47, .8, 20), '#cf4332', { p: [0, 3.6, 0] }), part(cone(.6, .6, 20), '#cf4332', { p: [0, 5.3, 0] })], lights: [part(cyl(.34, .34, .6, 16), '#ffe6a3', { p: [0, 4.7, 0], dark: 0 })], z: [-20, -26], s: [1, 1.3], y: 0 },
    cloud: { g: [part(ball(1, 14, 8), '#cfe3e6', { s: [2.8, .5, .8] }), part(ball(1, 14, 8), '#cfe3e6', { p: [1.2, .28, 0], s: [1.5, .5, .7] }), part(ball(1, 14, 8), '#cfe3e6', { p: [-1, .2, 0], s: [1.3, .4, .7] })], z: [-40, -60], s: [1, 2.2], y: [10, 19], mat: cloudRoll },
    hay: { g: [part(cyl(.6, .6, .8, 18), '#e0b154', { p: [0, .6, 0], r: [Math.PI / 2, 0, 0] }), part(cyl(.4, .4, .83, 18), '#c4913c', { p: [0, .6, 0], r: [Math.PI / 2, 0, 0] })], z: [-9, -30], s: [.8, 1.3] },
    cow: { g: [part(rbox(1.2, .66, .5, .2), '#f7efe0', { p: [0, .85, 0] }), part(ball(1), '#2a2a2a', { p: [-.25, 1, .2], s: [.25, .2, .1], dark: 0 }), part(ball(1), '#2a2a2a', { p: [.3, .8, .22], s: [.17, .14, .08], dark: 0 }), part(rbox(.36, .36, .34, .1), '#f7efe0', { p: [.78, 1.15, .05] }), part(rbox(.16, .2, .3, .07), '#f2a59a', { p: [.96, 1.08, .05] }), ...[-.42, .42].flatMap((x) => [-.15, .15].map((z) => part(cyl(.07, .06, .55, 8), '#f7efe0', { p: [x, .3, z] })))], z: [-8, -14], s: [.9, 1.2] },
  };
  const sets = {};
  for (const [k, d] of Object.entries(KINDS)) {
    const n = Math.max(...LEGS.map((l) => l[k] || 0)), R = rng(k.length * 77 + n), O = new THREE.Object3D(), geos = [[join(d.g), d.mat || solidRoll]]; if (d.lights) geos.push([join(d.lights), glowRoll]);
    const ms = geos.map(([g, m]) => { const i = new THREE.InstancedMesh(g, m, n); i.frustumCulled = false; scene.add(i); return i; });
    for (let i = 0; i < n; i++) { const z = d.z[0] + (d.z[1] - d.z[0]) * R(); O.position.set(((d.even ? i / 5 : (i * .618) % 1) - .5) * L, Array.isArray(d.y) ? d.y[0] + R() * (d.y[1] - d.y[0]) : -.55 + (d.y || 0), z); O.scale.setScalar(d.s[0] + R() * (d.s[1] - d.s[0])); O.rotation.y = d.even ? 0 : k === 'cow' ? (R() < .5 ? 0 : Math.PI) : (R() - .5) * (k === 'house' || k === 'boat' ? .7 : 1.4); O.updateMatrix(); ms.forEach((m) => m.setMatrixAt(i, O.matrix)); }
    sets[k] = ms;
  }
  let leg = -1; function setLeg(n) { if (n === leg) return; leg = n; for (const k in sets) sets[k].forEach((m) => { m.count = LEGS[n][k] || 0; m.visible = m.count > 0; }); gU.water.value = LEGS[n].water || 0; }

  // stations: built when first needed ---------------------------------------------
  const cg = document.createElement('canvas'); cg.width = cg.height = 128; { const g = cg.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.4)'); r.addColorStop(.6, 'rgba(255,255,255,.08)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); } const dot = new THREE.CanvasTexture(cg);
  const M = { solid: new THREE.MeshLambertMaterial({ vertexColors: true }), glow: new THREE.MeshBasicMaterial({ vertexColors: true, color: '#ffe2a0' }), shine: (color, size, plain) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color, transparent: true, opacity: .5, depthWrite: false, fog: false, blending: plain ? THREE.NormalBlending : THREE.AdditiveBlending })); s.scale.setScalar(size); return s; } };
  const built = []; let stop = -1; const get = (i) => built[i] ||= (() => { const s = buildStation(i, M); scene.add(s.g); s.g.visible = false; return s; })();

  // the glass: rain, the lamp's reflection, and tunnel walls --------------------------
  const glassU = { t: { value: 0 }, rain: { value: 0 }, a: { value: 2 }, b: { value: 3 }, uS: U.uS, ar: { value: 2 }, lamp: { value: new THREE.Vector2(.1, .3) }, glow: { value: 1 } };
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: glassU, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float t, rain, a, b, uS, ar, glow; uniform vec2 lamp; varying vec2 u;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      vec4 over(vec4 x, vec4 y){ float k = y.a + x.a * (1. - y.a); return vec4((y.rgb * y.a + x.rgb * x.a * (1. - y.a)) / max(k, .001), k); }
      void main(){ vec4 c = vec4(0.);
        float e = u.y * .03, in1 = smoothstep(a - .015, a + .015, u.x + e) * (1. - smoothstep(b - .015, b + .015, u.x + e));
        float bx = u.x * ar - uS * .55; vec3 wall = vec3(.018, .035, .034) * (1. + .5 * step(.94, fract(bx * .8)) + .35 * step(.9, fract(u.y * 5.)));
        float lx = abs(fract(bx * .16) - .5) * 6.2; wall += vec3(1., .62, .27) * (.9 * smoothstep(.16, .1, lx) * smoothstep(.035, .02, abs(u.y - .7)) + .2 * exp(-lx * lx * 1.6 - pow((u.y - .66) * 3., 2.)));
        c = over(c, vec4(wall, in1));
        c = over(c, vec4(1., .55, .25, glow * .2 * exp(-length((u - lamp) * vec2(ar, 1.)) * 5.5)));
        float dg = (u.x * .7 + u.y) ; c = over(c, vec4(.8, .95, .95, .035 * smoothstep(.02, .0, abs(dg - 1.02) - .07) + .025 * smoothstep(.02, .0, abs(dg - 1.22) - .02)));
        if (rain > .01) for (int L = 0; L < 2; L++) { float s = L == 0 ? 11. : 19.; vec2 g = u * vec2(ar * s, s * .42); float col = floor(g.x), r = h(vec2(col, float(L))); g.y += t * (.12 + r * .32) + r * 9.; vec2 i = vec2(col, floor(g.y)), f = fract(g); if (h(i + 4.) < rain * .62 * (1. - in1)) {
            vec2 q = vec2(f.x - .5 - (h(i) - .5) * .5, (f.y - .32) * 2.4); float drop = smoothstep(.15, .07, length(q)), trail = smoothstep(.055, .0, abs(q.x)) * smoothstep(0., .2, q.y) * smoothstep(1.4, .2, q.y);
            c = over(c, vec4(.72, .92, .95, trail * .13)); c = over(c, vec4(mix(vec3(.05, .16, .2), vec3(.95, 1., .96), smoothstep(-.08, .12, -q.y * .0 + q.x + .02)), drop * .5)); } }
        gl_FragColor = c;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); glass.position.z = -1.1; glass.renderOrder = 50; scene.add(glass);

  let shift = 0; const A = new THREE.Color(), B = new THREE.Color();
  return {
    glass: glassU, sky: skyU,
    layout(W, lampX, tall) { shift = tall ? -1.05 : 0; glass.scale.set(W.w, W.y1 - W.y0, 1); glass.position.y = (W.y1 + W.y0) / 2; glassU.ar.value = W.w / (W.y1 - W.y0); glassU.lamp.value.set((lampX * 1.18 + W.w / 2) / W.w, .3); },
    warm: (i) => { get(i); },
    // roll: how far the train has come. from/k: where on the line. stop/x: which station stands where. leg: which scenery.
    set({ roll, sky: s, leg: l, stop: n, x, t, poke, rain }) {
      U.uS.value = -(roll % (L * 50)); setLeg(l); gU.t.value = glassU.t.value = t; glassU.rain.value = rain;
      const i = Math.min(SKY.length - 1, Math.floor(s)), j = Math.min(SKY.length - 1, i + 1), f = s - i, a = SKY[i], b = SKY[j], amb = a.amb + (b.amb - a.amb) * f; skyU.top.value.lerpColors(a.top, b.top, f); skyU.hor.value.lerpColors(a.hor, b.hor, f); skyU.moon.value = a.moon + (b.moon - a.moon) * f; skyU.stars.value = Math.max(0, Math.min(1, 6 - s)) * (.4 + .6 * Math.min(1, s)); gU.col.value.lerpColors(a.ground, b.ground, f); scene.fog.color.copy(skyU.hor.value); hemi.intensity = amb * 1.35; moonLight.intensity = amb * 1.25; hemi.color.copy(A.set('#bfe6e4').lerp(B.copy(skyU.hor.value), .35));
      const show = n >= 0 && Math.abs(x) < 17; if (stop >= 0 && (stop !== n || !show) && built[stop]) built[stop].g.visible = false; stop = n; lamps.intensity = lamps2.intensity = show ? 16 : 0;
      if (show) { const q = get(n); q.g.visible = true; q.g.position.x = x + (n ? shift : shift * .55); lamps.position.x = -3.4 + x; lamps2.position.x = 3.6 + x; q.update(t, poke); }
    },
  };
}
