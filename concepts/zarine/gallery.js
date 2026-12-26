// The room: a brass rail, sarees over it, a wall that takes the window light.
import { THREE, stage, panels, damp, calm } from './lib/stage.js';
import { pair, pallu } from './fabric.js';
export const W = 1.75, L = 4.7, B = 1.25, GAP = 2.05;
const HANG = `
uniform float uT, uS, uW; uniform vec4 uP;
vec3 hang(vec2 u) {
  float s = u.y * ${(L + B).toFixed(2)} - ${B.toFixed(2)}, r = .055, q = r * 1.5708, a = abs(s), sg = s < 0. ? -1. : 1., f = smoothstep(q, 1.3, a), x = (u.x - .5) * ${W.toFixed(2)};
  vec3 p; if (a < q) p = vec3(0., r * cos(s / r), r * sin(s / r)); else p = vec3(0., q - a, r * sg);
  float am = mix(.012, .078, f), fo = sin(u.x * 19. + uS + sin(a * .8 + uS) * .5) + .5 * sin(u.x * 37. + uS * 2.3 + a * .5) + .22 * sin(u.x * 63. + uS * 5.);
  p.z += am * fo * (s < 0. ? .5 : 1.) + (s < 0. ? 0. : f * .07);
  p.x = x * mix(.9, .96, f) + am * .35 * cos(u.x * 19. + uS);
  float low = max(0., s) / ${L.toFixed(2)};
  p.z += (sin(uT * .9 + s * 1.1 + uS) * .05 + sin(uT * 1.7 + s * 2.3 + u.x * 3.) * .02) * low * uW; p.x += sin(uT * .7 + s * .6 + uS) * .05 * low * uW;
  float d = length((p.xy - uP.xy) * vec2(1., .55)); p.z -= uP.z * exp(-d * d * 2.4) * smoothstep(0., .8, max(s, 0.)); p.x += uP.w * exp(-d * d * 1.6) * low;
  return p;
}`;
const inject = (s, u, normals) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HANG).replace('#include <begin_vertex>', 'vec3 transformed = hang(uv);'); if (normals) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'float e_ = .004; vec3 objectNormal = normalize(cross(hang(uv + vec2(0., e_)) - hang(uv - vec2(0., e_)), hang(uv + vec2(e_, 0.)) - hang(uv - vec2(e_, 0.))));').replace('#include <uv_vertex>', `#include <uv_vertex>\n{ float s_ = uv.y * ${(L + B).toFixed(2)} - ${B.toFixed(2)}; vMapUv = vec2(uv.x, 1. - abs(s_) / ${L.toFixed(2)}); }`); };
export function gallery(canvas, list, small) {
  const S = stage(canvas, { fov: 30, pos: [0, -2.2, 10], alpha: false, maxDpr: 1.75 }); if (!S) return null; const { scene, renderer: R } = S;
  R.shadowMap.enabled = true; scene.environment = panels(R, [[-6, 4, 5, 5, 8, '#ffffff', 3.6], [7, 2, 3, 2, 7, '#e9f0ff', 1.6], [0, 8, 2, 8, 4, '#ffffff', 1.4]], '#4c4a44');
  const wallM = new THREE.MeshStandardMaterial({ color: '#d5d8cd', roughness: .95 }), floorM = new THREE.MeshStandardMaterial({ color: '#b7b4a4', roughness: .55 }), brass = new THREE.MeshStandardMaterial({ color: '#c79a4b', metalness: 1, roughness: .25 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(90, 30), wallM); wall.position.set(0, 4, -1.7); wall.receiveShadow = true; scene.add(wall);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), floorM); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -5.55, 18.3); floor.receiveShadow = true; scene.add(floor);
  const skirting = new THREE.Mesh(new THREE.BoxGeometry(90, .32, .08), wallM); skirting.position.set(0, -5.39, -1.66); skirting.receiveShadow = skirting.castShadow = true; scene.add(skirting);
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 90, 20), brass); rail.rotation.z = Math.PI / 2; rail.castShadow = true; scene.add(rail);
  for (let i = -20; i <= 20; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, 9, 8), brass); r.position.set((i + .5) * GAP * 2, 4.5, 0); scene.add(r); }
  const sun = new THREE.DirectionalLight('#fff3dd', 3); sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.normalBias = .05; sun.shadow.bias = -.0008; Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 8, bottom: -9, near: 1, far: 40 }); scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight('#f4f7ff', '#8c8168', .7); scene.add(hemi);
  // a tall window, out of sight: only its bars fall on the wall
  const win = new THREE.Group(), blk = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); for (let k = -3; k <= 3; k++) { const o = k * 7.2; for (const [x, y, w, h] of [[o - 3.1, 0, 2.3, 22], [o - .35, 0, .12, 22], [o + 1.6, 0, .12, 22], [o, 2.6, 7, .12], [o, -.4, 7, .12], [o, -3.6, 7, .12]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .1), blk); m.position.set(x, y, 0); m.castShadow = true; win.add(m); } } scene.add(win);
  const geo = new THREE.PlaneGeometry(1, 1, small ? 90 : 150, small ? 70 : 110); { const u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); } // y runs downwards
  const box = new THREE.BoxGeometry(W, L, .5), hid = new THREE.MeshBasicMaterial({ visible: false }), T = { value: 0 }, wind = { value: 1 };
  const tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = R.capabilities.getMaxAnisotropy(); return t; };
  const dress = (d, w) => { const P = pair(w, Math.round(w * L / W)); pallu(P, d); return [tex(P.a, 1), tex(P.b)]; };
  const items = list.map((d, i) => {
    const t = dress(d.d, small ? 340 : 520), u = { uT: T, uS: { value: i * 1.7 + .4 }, uW: wind, uP: { value: new THREE.Vector4(0, -2, 0, 0) } };
    const m = new THREE.MeshPhysicalMaterial({ map: t[0], metalnessMap: t[1], metalness: .0, roughness: d.r || .5, side: 2, sheen: d.sheen ?? .8, sheenRoughness: .4, sheenColor: d.d.shot || '#ffffff' }); m.metalness = .85; m.metalnessMap = t[1];
    m.onBeforeCompile = (s) => { inject(s, u, true); s.fragmentShader = s.fragmentShader.replace('#include <metalnessmap_fragment>', 'float zz = texture2D(metalnessMap, vMapUv).r; float metalnessFactor = metalness * zz; roughnessFactor = mix(roughnessFactor, .28, zz);'); }; m.customProgramCacheKey = () => 'cloth';
    const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: 2 }); dm.onBeforeCompile = (s) => { inject(s, u, false); s.vertexShader = s.vertexShader.includes('attribute vec2 uv') ? s.vertexShader : s.vertexShader; }; dm.defines = { USE_UV: '' }; dm.customProgramCacheKey = () => 'clothd';
    const g = new THREE.Group(), c = new THREE.Mesh(geo, m); c.customDepthMaterial = dm; c.castShadow = c.receiveShadow = true; c.frustumCulled = false; const hit = new THREE.Mesh(box, hid); hit.position.y = -L / 2; hit.userData.i = i; g.add(c, hit); g.position.x = i * GAP; scene.add(g);
    return { g, m, u, hit, t, fine: null, x: i * GAP, y: 0, tx: i * GAP, ty: 0, z: 0, tz: 0, r: 0, tr: 0, vx: 0 };
  });
  const LIGHT = { day: { sun: '#fff1d6', p: 3.1, hemi: .75, h1: '#f1f5ff', h2: '#8c8168', wall: '#d5d8cd', floor: '#b7b4a4', env: .62, exp: 1 }, lamp: { sun: '#ffb765', p: 2.5, hemi: .22, h1: '#6a5a8c', h2: '#3a1f14', wall: '#7a6a5d', floor: '#5c4836', env: .5, exp: .95 } };
  let L0 = { ...LIGHT.day }, to = LIGHT.day; const col = (a, b, k) => a.lerp(new THREE.Color(b), k);
  const cam = { x: 0, y: -2.3, z: 10, tx: 0, ty: -2.4 }, goal = { ...cam };
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  return { S, items, cam, goal, light(n) { to = LIGHT[n]; }, wind,
    fine(i) { const o = items[i]; if (!o.fine) { items.forEach((q) => { if (q.fine) { q.fine.forEach((t) => t.dispose()); q.fine = null; q.m.map = q.t[0]; q.m.metalnessMap = q.t[1]; } }); o.fine = dress(list[i].d, small ? 760 : 1240); } o.m.map = o.fine[0]; o.m.metalnessMap = o.fine[1]; },
    at(x, y) { v2.set(x / innerWidth * 2 - 1, 1 - y / canvas.clientHeight * 2); ray.setFromCamera(v2, S.camera); const h = ray.intersectObjects(items.map((o) => o.hit))[0]; return h ? { i: h.object.userData.i, p: h.object.parent.worldToLocal(h.point.clone()) } : null; },
    touch(h, dx) { const o = items[h.i]; o.u.uP.value.x = h.p.x; o.u.uP.value.y = h.p.y; o.push = Math.min(.42, (o.push || 0) + .1); o.vx = Math.max(-.4, Math.min(.4, o.vx + dx * .006)); },
    start(each) { S.run((t, dt) => {
      T.value = calm ? 0 : t; each(t, dt); const k = calm ? 60 : 4.2; for (const q in cam) cam[q] = damp(cam[q], goal[q], k, dt); S.camera.position.set(cam.x, cam.y, cam.z); S.camera.lookAt(cam.tx, cam.ty, 0);
      const c = 1 - Math.exp(-3 * dt); for (const q of ['p', 'hemi', 'env', 'exp']) L0[q] += (to[q] - L0[q]) * c; col(sun.color, to.sun, c); col(wallM.color, to.wall, c); col(floorM.color, to.floor, c); col(hemi.color, to.h1, c); col(hemi.groundColor, to.h2, c); sun.intensity = L0.p; hemi.intensity = L0.hemi; scene.environmentIntensity = L0.env; R.toneMappingExposure = L0.exp;
      const lamp = to === LIGHT.lamp, sx = Math.round(cam.tx * 4) / 4; sun.target.position.set(sx, -3, 0); sun.position.set(sx - 8, lamp ? 5 : 7, 11); win.visible = !lamp; win.position.set(Math.round((sx - 5) / 7.2) * 7.2, 1.4, 6.5);
      for (const o of items) { o.x = damp(o.x, o.tx, 4, dt); o.y = damp(o.y, o.ty, 3.4, dt); o.z = damp(o.z, o.tz, 4, dt); o.r = damp(o.r, o.tr, 4, dt); o.g.position.set(o.x, o.y, o.z); o.g.rotation.y = o.r; o.g.visible = o.y < 8.5; o.push = damp(o.push || 0, 0, 2.2, dt); o.vx = damp(o.vx, 0, 2, dt); o.u.uP.value.z = damp(o.u.uP.value.z, o.push, 8, dt); o.u.uP.value.w = damp(o.u.uP.value.w, o.vx, 7, dt); }
    }); } };
}
