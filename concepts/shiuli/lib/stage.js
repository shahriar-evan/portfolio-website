// Small shared helper: renderer, studio lighting from light panels, resize, and a loop that sleeps off screen.
import * as THREE from './three.module.min.js';
export { THREE };
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export function panels(renderer, list, ambient = 0x000000) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(ambient);
  for (const [x, y, z, w, h, color, power] of list) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  }
  const g = new THREE.PMREMGenerator(renderer);
  const t = g.fromScene(s, 0.015).texture; g.dispose(); return t;
}

export function stage(canvas, { fov = 30, pos = [0, 0, 8], alpha = true, exposure = 1, maxDpr = 2 } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance' }); }
  catch (e) { document.documentElement.classList.add('nogl'); return null; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 2000);
  camera.position.set(...pos);
  const o = { renderer, scene, camera, onsize: null };
  const size = () => {
    const r = canvas.parentElement.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height);
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 760 ? 1.6 : maxDpr));
    renderer.setSize(w, h, false); camera.aspect = w / h; o.onsize && o.onsize(w, h); camera.updateProjectionMatrix();
  };
  o.run = (fn) => {
    size(); new ResizeObserver(size).observe(canvas.parentElement);
    let on = true, last = performance.now(), t = 0;
    new IntersectionObserver((e) => { on = e[0].isIntersecting; }).observe(canvas);
    const tick = (now) => {
      requestAnimationFrame(tick);
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!on || document.hidden || (o.hold && o.hold())) return;
      t += dt; fn(t, dt); renderer.render(scene, camera);
    };
    requestAnimationFrame(tick);
  };
  return o;
}

export function drag(el, cb) {
  let x = 0, y = 0, id = null;
  el.addEventListener('pointerdown', (e) => { id = e.pointerId; x = e.clientX; y = e.clientY; });
  addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; cb(e.clientX - x, e.clientY - y); x = e.clientX; y = e.clientY; });
  addEventListener('pointerup', () => { id = null; }); addEventListener('pointercancel', () => { id = null; });
}
