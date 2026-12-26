// Every part of the burger is made here, from code. No models and no photos.
import { THREE } from './lib/stage.js';
const { sin, cos, PI, hypot, max, min, abs, pow, sqrt, floor } = Math;
const hash = (x, y, z) => { const n = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - floor(n); };
const mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function noise(x, y, z) {
  const X = floor(x), Y = floor(y), Z = floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z), h = (a, b, c) => hash(X + a, Y + b, Z + c);
  return mix(mix(mix(h(0, 0, 0), h(1, 0, 0), u), mix(h(0, 1, 0), h(1, 1, 0), u), v), mix(mix(h(0, 0, 1), h(1, 0, 1), u), mix(h(0, 1, 1), h(1, 1, 1), u), v), w);
}
const fbm = (x, y, z) => noise(x, y, z) * .55 + noise(x * 2.1, y * 2.1, z * 2.1) * .3 + noise(x * 4.3, y * 4.3, z * 4.3) * .15;
const C = (h) => new THREE.Color(h), tmp = new THREE.Color();
function shape(geo, move, paint) { // move every point, then colour it
  const p = geo.attributes.position, c = new Float32Array(p.count * 3), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const o = v.clone(); move(v); p.setXYZ(i, v.x, v.y, v.z); paint(o, v, tmp); tmp.toArray(c, i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.computeVertexNormals(); return weld(geo);
}
// points that share a place also share a normal, so no seam shows where a round shape closes
function weld(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal, m = new Map(), key = (i) => Math.round(p.getX(i) * 1e4) + ',' + Math.round(p.getY(i) * 1e4) + ',' + Math.round(p.getZ(i) * 1e4);
  for (let i = 0; i < p.count; i++) { const k = key(i), a = m.get(k) || m.set(k, [0, 0, 0]).get(k); a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); }
  for (let i = 0; i < p.count; i++) { const a = m.get(key(i)), l = hypot(...a) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
  return geo;
}
const mat = (o) => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .6, ...o });
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
const lathe = (pts, seg = 96) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(...p))).getPoints(48).map((p) => (p.x = max(0, p.x), p)), seg);

function crumb(tone) { // fine bread skin
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const a = hash(i, 1, 2), b = hash(i, 3, 4), s = hash(i, 5, 6); g.fillStyle = `rgba(${s > .5 ? 255 : 0},${s > .5 ? 255 : 0},${s > .5 ? 255 : 0},${.05 + s * tone})`; g.beginPath(); g.arc(a * 256, b * 256, .6 + s * 2.2, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 2); return t;
}
const M = {};
function bunMat() { return M.bun || (M.bun = mat({ roughness: .42, clearcoat: .35, clearcoatRoughness: .45, bumpMap: crumb(.1), bumpScale: .6 })); }
function crown() {
  const swell = (v) => { const a = Math.atan2(v.z, v.x), n = fbm(v.x * 1.4 + 4, v.y * 1.4, v.z * 1.4) - .5, k = 1 + n * .06 + sin(a * 2 + 1) * .012; v.x *= k; v.z *= k; v.y += n * .07 * sm(.1, .5, v.y); return v; };
  const g = new THREE.Group(), prof = [[0, .02], [.7, .0], [1.13, .03], [1.21, .15], [1.16, .36], [.95, .58], [.6, .73], [.25, .79], [0, .8]], R = 1.2;
  const pale = C('#f3cf92'), gold = C('#d98a35'), deep = C('#a9561a');
  g.add(mesh(shape(lathe(prof), swell,
    (o, v, c) => { const n = fbm(v.x * 2.3, v.y * 2.3, v.z * 2.3); c.copy(pale).lerp(gold, sm(.06, .3, v.y + (n - .5) * .12)).lerp(deep, sm(.42, .95, v.y * .85 + n * .45) * .85); }), bunMat()));
  const s = new THREE.SphereGeometry(1, 10, 8); s.scale(.052, .022, .032); const N = 150, I = new THREE.InstancedMesh(s, new THREE.MeshPhysicalMaterial({ color: '#f7e3b4', roughness: .45, clearcoat: .3 }), N), d = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0);
  const top = new THREE.SplineCurve(prof.map((p) => new THREE.Vector2(...p))).getPoints(200).filter((p) => p.y > .3), at = (q) => top.reduce((m, p) => abs(p.x - q) < abs(m.x - q) ? p : m).y;
  for (let i = 0; i < N; i++) {
    const q = sqrt((i + .5) / N) * 1.06, a = i * 2.39996 + hash(i, 2, 1) * .7, P = (r, b) => swell(new THREE.Vector3(cos(b) * r, at(r), sin(b) * r)), o = P(q, a), n = P(q + .03, a).sub(o).cross(P(q, a + .03).sub(o)).normalize(); if (n.y < 0) n.negate();
    d.position.copy(o).addScaledVector(n, .008); d.quaternion.setFromUnitVectors(up, n); d.rotateY(hash(i, 8, 3) * 6); d.scale.setScalar(.95 + hash(i, 4, 9) * .4); d.updateMatrix(); I.setMatrixAt(i, d.matrix); I.setColorAt(i, tmp.set('#fff1cf').lerp(C('#dfb673'), hash(i, 7, 7) * .7));
  }
  I.castShadow = true; g.add(I); return g;
}
function heel() {
  const prof = [[0, 0], [.8, 0], [1.08, .03], [1.17, .15], [1.15, .28], [1.09, .33], [.7, .33], [0, .33]], pale = C('#f5dba6'), gold = C('#d08b3c'), toast = C('#c98d45');
  return mesh(shape(lathe(prof), (v) => { const n = fbm(v.x * 2, v.y * 2 + 7, v.z * 2) - .5; v.x *= 1 + n * .05; v.z *= 1 + n * .05; if (v.y > .3) v.y += n * .05; }, (o, v, c) => { const n = fbm(v.x * 5, v.y * 5, v.z * 5), r = hypot(v.x, v.z); if (o.y > .315) c.copy(pale).lerp(toast, sm(.4, .75, n) * .7); else c.copy(gold).lerp(C('#a85d20'), sm(.3, .8, n) * .5).lerp(pale, sm(.2, .32, v.y) * .75); }), bunMat());
}
function patty(seed = 0) {
  const prof = [[0, 0], [.9, 0], [1.14, .05], [1.2, .17], [1.15, .3], [.95, .35], [0, .35]], a = C('#5a2c18'), b = C('#2a120b'), r2 = C('#8a4526');
  const g = new THREE.LatheGeometry(new THREE.SplineCurve(prof.map((p) => new THREE.Vector2(...p))).getPoints(64).map((p) => (p.x = max(0, p.x), p)), 190);
  return mesh(shape(g, (v) => { const n = fbm(v.x * 5 + seed, v.y * 7, v.z * 5), m = noise(v.x * 13 + seed, v.y * 14, v.z * 13), rr = hypot(v.x, v.z) || 1, k = 1 + (n - .5) * .16 + (m - .5) * .05; v.x *= k; v.z *= k; v.y += (n - .5) * .1 * (v.y > .02 ? 1 : 0) + (m - .5) * .035; v.x += v.x / rr * noise(v.x * 2 + seed, 1, v.z * 2) * .04; },
    (o, v, c) => { const n = fbm(v.x * 5 + seed, v.y * 7, v.z * 5), m = noise(v.x * 16, v.y * 16 + seed, v.z * 16); c.copy(b).lerp(a, sm(.3, .62, n)).lerp(r2, sm(.6, .95, m) * .55); }), M.patty || (M.patty = mat({ roughness: .5, clearcoat: .55, clearcoatRoughness: .35 })));
}
// a sheet that lies flat on the burger and falls over its edge
function sheet(geo, edge, fall, thick) {
  return shape(geo, (v) => { const r = hypot(v.x, v.z), a = Math.atan2(v.z, v.x), over = max(0, r - edge), k = over > 0 ? (edge + over * .42) / r : 1; v.y = v.y * thick - pow(over, 1.25) * fall * (1 + .14 * sin(a * 5)) + (noise(v.x * 2.2, 3, v.z * 2.2) - .5) * .025; v.x *= k; v.z *= k; }, geo.userData.paint);
}
function cheese(rot = .3) {
  const g = new THREE.BoxGeometry(2.14, 1, 2.14, 44, 1, 44), a = C('#ffb21c'), b = C('#ff9a0a'); g.userData.paint = (o, v, c) => c.copy(a).lerp(b, noise(v.x * 3, v.y * 3, v.z * 3));
  const m = mesh(sheet(g, 1.1, 1.15, .055), M.cheese || (M.cheese = mat({ roughness: .3, clearcoat: .5, clearcoatRoughness: .3, sheen: .2, side: 2 }))); m.rotation.y = rot; m.position.y = .03; const w = new THREE.Group(); w.add(m); return w;
}
function sauce(hex = '#c81e12', seed = 0) {
  const edge = [[0, 0], [.9, 0], [.97, .01], [1, .045], [.96, .08], [.86, .095], [.5, .09], [0, .085]], g = new THREE.LatheGeometry(new THREE.SplineCurve(edge.map((p) => new THREE.Vector2(...p))).getPoints(60).map((p) => (p.x = max(0, p.x), p)), 220);
  shape(g, (v) => { const r = hypot(v.x, v.z), a = Math.atan2(v.z, v.x), drip = pow(max(0, sin(a * 4 + seed)), 6) * .2 + pow(max(0, sin(a * 7 + seed * 2)), 8) * .13, R = r * (1.1 + .05 * sin(a * 3 + seed) + drip), o = max(0, R - 1.1), k = r ? (min(R, 1.1) + o * .55) / r : 1; v.y -= pow(o, 1.15) * .85; v.x *= k; v.z *= k; }, (o, v, c) => c.set(hex));
  return mesh(g, mat({ roughness: .14, clearcoat: 1, clearcoatRoughness: .08 }));
}
function lettuce(seed = 0) {
  const g = new THREE.Group(), lo = C('#e3efa0'), hi = C('#7fbb2c'), dk = C('#3f8a1c');
  for (let l = 0; l < 2; l++) { const q = new THREE.RingGeometry(.25, 1, 420, 20); q.rotateX(-PI / 2); const s = seed + l * 7.3;
    shape(q, (v) => { const r = hypot(v.x, v.z), a = Math.atan2(v.z, v.x), t = sm(.6, 1, r), R = r * (1.27 + .1 * sin(a * 3 + s) + .05 * sin(a * 7 + s)), w = sin(a * 11 + s + sin(a * 4) * 1.6) * .62 + sin(a * 23 + s * 2 + sin(a * 3) * 2) * .38; v.x = cos(a) * (R + w * .035 * t); v.z = sin(a) * (R + w * .035 * t); v.y = .05 + l * .05 + w * .13 * t - pow(t, 2) * (.13 - l * .05) + (noise(v.x * 6, s, v.z * 6) - .5) * .05; },
      (o, v, c) => { const r = hypot(o.x, o.z), n = noise(v.x * 7, v.y * 7, v.z * 7); c.copy(lo).lerp(hi, sm(.55, .9, r + (n - .5) * .2)).lerp(dk, sm(.93, 1, r) * .6); });
    g.add(mesh(q, M.leaf || (M.leaf = mat({ side: 2, roughness: .5, clearcoat: .25 })))); }
  return g;
}
function face(draw, s = 256) { const c = document.createElement('canvas'); c.width = c.height = s; draw(c.getContext('2d'), s); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function tomato() {
  const g = new THREE.Group(), T = M.tom || (M.tom = [new THREE.MeshPhysicalMaterial({ color: '#c9160f', roughness: .18, clearcoat: 1 }), new THREE.MeshPhysicalMaterial({ roughness: .22, clearcoat: .8, map: face((x, s) => { const h = s / 2; x.fillStyle = '#d92a1c'; x.fillRect(0, 0, s, s); x.fillStyle = '#ef5a41'; x.beginPath(); x.arc(h, h, h * .86, 0, 7); x.fill(); for (let i = 0; i < 6; i++) { x.save(); x.translate(h, h); x.rotate(i * PI / 3); x.fillStyle = '#b81f14'; x.beginPath(); x.ellipse(h * .5, 0, h * .27, h * .19, 0, 0, 7); x.fill(); x.fillStyle = '#f7c76a'; for (let k = 0; k < 7; k++) { x.beginPath(); x.ellipse(h * (.34 + hash(i, k, 1) * .32), h * (hash(i, k, 2) - .5) * .25, 5, 3, hash(i, k, 3) * 3, 0, 7); x.fill(); } x.restore(); } x.fillStyle = '#f58a6c'; x.beginPath(); x.arc(h, h, h * .16, 0, 7); x.fill(); }) })]);
  for (let i = 0; i < 4; i++) { const q = new THREE.LatheGeometry([[0, -.055], [.54, -.055], [.585, -.04], [.6, 0], [.585, .04], [.54, .055], [0, .055]].map((p) => new THREE.Vector2(...p)), 56), uv = q.attributes.uv, qp = q.attributes.position; for (let j = 0; j < uv.count; j++) uv.setXY(j, .5 + qp.getX(j) / 1.2, .5 + qp.getZ(j) / 1.2); const m = new THREE.Mesh(q, T[1]), a = i * PI / 2 + .5; m.castShadow = m.receiveShadow = true; m.position.set(cos(a) * .58, .07 + (i % 2) * .045, sin(a) * .58); m.rotation.set((i % 2 ? .05 : -.05), i, .06 * (i - 1.5)); g.add(m); }
  return g;
}
function onion() {
  const g = new THREE.Group(), m = M.on || (M.on = new THREE.MeshPhysicalMaterial({ color: '#fbf3f6', roughness: .25, clearcoat: .7, transmission: 0 })), rim = M.onr || (M.onr = new THREE.MeshPhysicalMaterial({ color: '#9a2f6b', roughness: .3, clearcoat: .7 }));
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + .3, c = i ? .55 : 0, R = [.62, .5, .56, .46, .52][i]; for (let k = 0; k < 2; k++) { const r = R - k * .17, pts = [[r - .055, 0], [r, 0], [r, .09], [r - .055, .09], [r - .055, 0]].map((p) => new THREE.Vector2(...p)), o = mesh(new THREE.LatheGeometry(pts, 56), k ? m : m), z = new THREE.Mesh(new THREE.TorusGeometry(r, .014, 8, 56), rim); z.rotation.x = PI / 2; z.position.y = .045; o.add(z); o.position.set(cos(a) * c, .01 + i * .018, sin(a) * c); o.rotation.set(sin(i) * .07, 0, cos(i * 2) * .07); g.add(o); } }
  return g;
}
function pickle() {
  const g = new THREE.Group(), side = M.pks || (M.pks = new THREE.MeshPhysicalMaterial({ color: '#4d7a18', roughness: .25, clearcoat: .8 })), top = M.pkt || (M.pkt = new THREE.MeshPhysicalMaterial({ roughness: .3, clearcoat: .7, map: face((x, s) => { const h = s / 2; x.fillStyle = '#5f8c1e'; x.fillRect(0, 0, s, s); x.fillStyle = '#a9c24a'; x.beginPath(); x.arc(h, h, h * .88, 0, 7); x.fill(); x.fillStyle = '#c3d56d'; x.beginPath(); x.arc(h, h, h * .52, 0, 7); x.fill(); x.fillStyle = '#eaf0b0'; for (let i = 0; i < 14; i++) { const a = i * .45, r = h * (.2 + .22 * hash(i, 1, 1)); x.beginPath(); x.ellipse(h + cos(a) * r, h + sin(a) * r, 9, 4, a, 0, 7); x.fill(); } }) }));
  for (let i = 0; i < 7; i++) { const n = 60, q = new THREE.CylinderGeometry(.33, .33, .07, n), p = q.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), z = p.getZ(j), r = hypot(x, z); if (r > .2) { const k = 1 + .05 * sin(Math.atan2(z, x) * 15); p.setX(j, x * k); p.setZ(j, z * k); } } q.computeVertexNormals(); const m = new THREE.Mesh(q, [side, top, top]), a = i * 1.047; m.castShadow = m.receiveShadow = true; m.position.set(i ? cos(a) * .72 : 0, .045 + (i % 2) * .03, i ? sin(a) * .72 : 0); m.rotation.set(sin(i * 3) * .1, i, cos(i * 2) * .1); g.add(m); }
  return g;
}
function egg() {
  const g = new THREE.Group(), q = new THREE.BoxGeometry(2.3, 1, 2.3, 40, 1, 40); shape(q, (v) => { const a = Math.atan2(v.z, v.x), r0 = hypot(v.x, v.z), sq = max(abs(v.x), abs(v.z)), r = sq * (1.0 + .1 * sin(a * 3) + .07 * sin(a * 5 + 1)); if (r0 > 0) { v.x *= r / r0; v.z *= r / r0; } const o = max(0, r - 1.02); v.y = v.y * .06 - pow(o, 1.2) * 1.1 + .03 * noise(v.x * 4, 1, v.z * 4); }, (o, v, c) => c.set('#fffaf0').lerp(C('#c98238'), sm(1.05, 1.2, hypot(v.x, v.z)) * .6));
  g.add(mesh(q, mat({ roughness: .25, clearcoat: .7, side: 2 }))); const y = mesh(new THREE.SphereGeometry(.4, 40, 20, 0, 7, 0, PI / 2), new THREE.MeshPhysicalMaterial({ color: '#ff9d0a', roughness: .1, clearcoat: 1 })); y.scale.y = .5; y.position.set(.1, .03, .05); g.add(y); g.position.y = .02; const w = new THREE.Group(); w.add(g); return w;
}
// h: how much height the layer adds. g: grams. p: price in taka.
export const PARTS = {
  heel: { n: 'Toasted heel', h: .32, g: 52, p: 25, s: 'Dry side out, buttered side in.', make: heel },
  sauce: { n: 'Smoked tomato', h: .045, g: 12, p: 15, s: 'Three hours over jackfruit wood.', make: () => sauce('#b3170d', 1) },
  mayo: { n: 'Garlic mayo', h: .045, g: 12, p: 15, s: 'White, sharp, a little too much.', make: () => sauce('#fff2d2', 4) },
  lettuce: { n: 'Cold lettuce', h: .14, g: 18, p: 20, s: 'Torn, never sliced.', make: () => lettuce(1) },
  patty: { n: 'Beef patty', h: .33, g: 120, p: 170, s: 'Pressed once. Left alone after that.', make: () => patty(3) },
  cheese: { n: 'Cheddar', h: .06, g: 22, p: 40, s: 'Goes on while the pan still spits.', make: () => cheese(.4) },
  tomato: { n: 'Tomato', h: .17, g: 44, p: 20, s: 'Salted ten minutes early.', make: tomato },
  onion: { n: 'Red onion', h: .12, g: 16, p: 15, s: 'Rinsed cold, so it is kind to your friends.', make: onion },
  pickle: { n: 'Pickles', h: .1, g: 14, p: 20, s: 'Mustard oil and green chilli.', make: pickle },
  egg: { n: 'Fried egg', h: .12, g: 48, p: 35, s: 'Soft in the middle. Lean forward.', make: egg },
  crown: { n: 'Sesame crown', h: .8, g: 56, p: 25, s: 'One hundred and fifty seeds. We counted once.', make: crown },
};
const CACHE = {}; let turn = 0; // each part is built once, later ones are turned copies
export const make = (k) => { const o = (CACHE[k] ||= PARTS[k].make()).clone(), w = new THREE.Group(); o.rotation.y += (turn = (turn + 2.1) % 6.28) * (k === 'cheese' ? .3 : 1); w.add(o); w.userData.k = k; return w; };
export const LIGHTS = [[-5, 5, 5, 5, 6, '#fff1dc', 5], [6, 3, 3, 3, 6, '#ffd9b0', 3], [0, 8, 0, 8, 8, '#ffffff', 2.4], [-3, 2, -7, 6, 4, '#ffffff', 3], [0, -5, 4, 9, 3, '#ffb070', .7]];
export function key(scene, size = 1024) { const k = new THREE.DirectionalLight('#fff2df', 2.6); k.position.set(-3, 9, 4.5); k.castShadow = true; k.shadow.mapSize.set(size, size); k.shadow.bias = -.0006; k.shadow.normalBias = .02; k.shadow.radius = 6; Object.assign(k.shadow.camera, { left: -3.5, right: 3.5, top: 4.5, bottom: -3.5, near: 1, far: 20 }); scene.add(k); return k; }
