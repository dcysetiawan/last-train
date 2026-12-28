import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };
const C = new THREE.Color(), X = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
export const rbox = (w, h, d, r = .04, n = 3) => new RoundedBoxGeometry(w, h, d, n, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001));
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const ball = (r, w = 24, h = 16) => new THREE.SphereGeometry(r, w, h);
export const cyl = (a, b, h, n = 24, open) => new THREE.CylinderGeometry(a, b, h, n, 1, open);
export const cone = (r, h, n = 16) => new THREE.ConeGeometry(r, h, n);
export const ring = (r, t, arc = Math.PI * 2, n = 28) => new THREE.TorusGeometry(r, t, 10, n, arc);
export const lathe = (pts, n = 32) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), n);
export const tube = (pts, r, n = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, 8);
// Paint a shape, shade its foot, and place it. o: p position, r rotation, s scale, dark 0..1
export function part(geo, color, o = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  g.computeBoundingBox(); const b = g.boundingBox, n = g.attributes.position.count, a = new Float32Array(n * 3), dark = o.dark ?? .22; C.set(color);
  for (let i = 0; i < n; i++) { const k = 1 - dark * (1 - (g.attributes.position.getY(i) - b.min.y) / (b.max.y - b.min.y || 1)); a[i * 3] = C.r * k; a[i * 3 + 1] = C.g * k; a[i * 3 + 2] = C.b * k; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); const s = o.s ?? 1;
  return g.applyMatrix4(X.compose(P.set(...(o.p || [0, 0, 0])), Q.setFromEuler(E.set(...(o.r || [0, 0, 0]))), Array.isArray(s) ? S.set(...s) : S.set(s, s, s)));
}
export const join = (parts) => parts.length > 1 ? mergeGeometries(parts) : parts[0];
export function mesh(mat, ...parts) { const m = new THREE.Mesh(join(parts), mat); m.castShadow = m.receiveShadow = true; return m; }
export const group = (...kids) => { const g = new THREE.Group(); if (kids.length) g.add(...kids); return g; };
export const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
// A canvas on a plane. draw(g, w, h)
export function print(w, h, px, draw, mat) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(t));
  m.redraw = (f) => { g.clearRect(0, 0, c.width, c.height); g.textAlign = 'center'; g.textBaseline = 'middle'; f(g, c.width, c.height); t.needsUpdate = true; }; m.redraw(draw); return m;
}
export const FONT = '"Sofia Sans Condensed", "Arial Narrow", sans-serif';
export function fit(g, text, x, y, max, size, weight = 700) { do g.font = `${weight} ${size}px ${FONT}`; while (g.measureText(text).width > max && (size -= 2) > 12); g.fillText(text, x, y); return size; }
// A value that glides to its goal. step() says whether it still moves.
export const glide = (v, rate = 6) => ({ v, to: v, rate, step(dt) { if (this.v === this.to) return false; this.v += (this.to - this.v) * (1 - Math.exp(-dt * this.rate)); if (Math.abs(this.v - this.to) < .0008) this.v = this.to; return true; } });
export function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
