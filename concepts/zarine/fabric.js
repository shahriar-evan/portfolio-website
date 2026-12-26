// Draws a saree onto canvases: one picture for colour, one for where the metal thread is.
const TAU = Math.PI * 2;
export const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export function pair(w, h) { const m = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, a = m(), b = m(), x = a.getContext('2d'), y = b.getContext('2d'); return { w, h, a, b, x, y }; }
// every shape is drawn twice: its colour, and white where it is gold
function ink(P, col, zari, fn) { P.x.fillStyle = P.x.strokeStyle = col; P.y.fillStyle = P.y.strokeStyle = zari ? '#fff' : '#000'; fn(P.x); fn(P.y); }
const GOLD = '#d9a441';
function paisley(g, x, y, s, f = 1) { g.save(); g.translate(x, y); g.scale(s * f, s); g.beginPath(); g.moveTo(0, 1); g.bezierCurveTo(-1, .9, -1, -.3, -.2, -.6); g.bezierCurveTo(.2, -.8, .5, -1.1, .3, -1.35); g.bezierCurveTo(1, -1.1, .9, -.4, .75, .1); g.bezierCurveTo(.65, .7, .4, 1, 0, 1); g.fill(); g.restore(); }
function flower(g, x, y, r, n = 6) { for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate(i / n * TAU); g.beginPath(); g.ellipse(r * .6, 0, r * .42, r * .24, 0, 0, TAU); g.fill(); g.restore(); } }
function stepped(g, x, y, s, n = 4) { for (let i = -n; i <= n; i++) { const w = (n + 1 - Math.abs(i)) * s; g.fillRect(x - w, y + i * s - s / 2, w * 2, s * 1.02); } }
const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
// small figures over the field. u is the size of one repeat in pixels
export const MOTIF = {
  plain() {},
  buti(P, d, u, X, Y, W, H) { for (let r = 0, y = Y + u / 2; y < Y + H; y += u * .8, r++) for (let x = X + (r % 2 ? u / 2 : 0); x < X + W + u; x += u) { ink(P, d.zari, 1, (g) => paisley(g, x, y, u * .15)); ink(P, d.body, 0, (g) => dot(g, x - u * .02, y + u * .03, u * .045)); } },
  jamdani(P, d, u, X, Y, W, H) { u *= 1.15; for (let r = 0, y = Y + u / 2; y < Y + H + u; y += u / 2, r++) for (let x = X + (r % 2 ? u / 2 : 0); x < X + W + u; x += u) { ink(P, d.thread, 0, (g) => { stepped(g, x, y, u * .027, 4); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) stepped(g, x + a * u * .21, y + b * u * .21, u * .02, 2); }); ink(P, d.body, 0, (g) => stepped(g, x, y, u * .02, 1)); } },
  lotus(P, d, u, X, Y, W, H) { u *= 1.3; for (let r = 0, y = Y + u / 2; y < Y + H + u; y += u * .75, r++) for (let x = X + (r % 2 ? u / 2 : 0); x < X + W + u; x += u) { ink(P, d.thread, 0, (g) => flower(g, x, y, u * .16, 7)); ink(P, d.zari, 1, (g) => { dot(g, x, y, u * .045); for (let i = 0; i < 3; i++) dot(g, x + Math.cos(i * 2.1 + 1) * u * .27, y + Math.sin(i * 2.1 + 1) * u * .27, u * .014); }); } },
  check(P, d, u, X, Y, W, H) { P.x.globalAlpha = .55; for (let x = X; x < X + W; x += u) ink(P, d.thread, 0, (g) => { g.fillRect(x, Y, u * .26, H); }); for (let y = Y; y < Y + H; y += u) ink(P, d.thread, 0, (g) => g.fillRect(X, y, W, u * .26)); P.x.globalAlpha = 1; for (let y = Y; y < Y + H; y += u) ink(P, d.zari, 1, (g) => g.fillRect(X, y + u * .6, W, u * .03)); },
  stripe(P, d, u, X, Y, W, H) { for (let y = Y, i = 0; y < Y + H; y += u * .5, i++) { P.x.globalAlpha = .8; ink(P, d.thread, 0, (g) => g.fillRect(X, y, W, u * (i % 3 ? .035 : .12))); P.x.globalAlpha = 1; if (!(i % 3)) ink(P, d.zari, 1, (g) => g.fillRect(X, y + u * .16, W, u * .025)); } },
  temple(P, d, u, X, Y, W, H) { for (let r = 0, y = Y; y < Y + H; y += u * .55, r++) { ink(P, d.thread, 0, (g) => { for (let x = X - u; x < X + W + u; x += u * .5) { g.beginPath(); g.moveTo(x, y + u * .2); g.lineTo(x + u * .25, y - u * .08); g.lineTo(x + u * .5, y + u * .2); g.lineTo(x + u * .25, y + u * .06); g.fill(); } }); if (!(r % 3)) ink(P, d.zari, 1, (g) => g.fillRect(X, y + u * .27, W, u * .035)); } },
  leaf(P, d, u, X, Y, W, H) { for (let c = 0, x = X + u * .4; x < X + W + u; x += u * .85, c++) { ink(P, d.zari, 1, (g) => { g.lineWidth = u * .018; g.beginPath(); for (let y = Y; y < Y + H; y += 4) g.lineTo(x + Math.sin(y / u * 2.4 + c) * u * .16, y); g.stroke(); }); for (let y = Y, i = 0; y < Y + H; y += u * .3, i++) { const s = i % 2 ? 1 : -1, a = x + Math.sin(y / u * 2.4 + c) * u * .16; ink(P, i % 4 === 1 ? d.zari : d.thread, i % 4 === 1, (g) => { g.save(); g.translate(a + s * u * .13, y); g.rotate(s * .7); g.beginPath(); g.ellipse(0, 0, u * .06, u * .14, 0, 0, TAU); g.fill(); g.restore(); }); } } },
  wave(P, d, u, X, Y, W, H) { for (let y = Y, i = 0; y < Y + H + u; y += u * .24, i++) ink(P, i % 4 ? d.thread : d.zari, !(i % 4), (g) => { g.lineWidth = u * (i % 4 ? .05 : .03); g.beginPath(); for (let x = X; x <= X + W; x += 5) g.lineTo(x, y + Math.abs(Math.sin(x / u * Math.PI * 1.5 + (i % 2) * Math.PI / 2)) * u * .16); g.stroke(); }); },
  star(P, d, u, X, Y, W, H) { let i = 0; for (let y = Y; y < Y + H; y += u * .5) for (let x = X; x < X + W; x += u * .5) { i++; const a = x + hash(i) * u * .5, b = y + hash(i + .5) * u * .5, r = u * (.012 + hash(i + .2) ** 4 * .05); ink(P, d.zari, 1, (g) => { g.beginPath(); for (let k = 0; k < 8; k++) { const q = k % 2 ? r * .35 : r * 1.6; g.lineTo(a + Math.cos(k * TAU / 8) * q, b + Math.sin(k * TAU / 8) * q); } g.fill(); }); } },
};
function weave(P) { const g = P.x; g.save(); g.globalAlpha = .05; g.fillStyle = '#000'; for (let y = 0; y < P.h; y += 3) g.fillRect(0, y, P.w, 1); g.fillStyle = '#fff'; for (let x = 0; x < P.w; x += 3) g.fillRect(x, 0, 1, P.h); g.globalAlpha = .06; for (let i = 0; i < P.h / 5; i++) { g.fillStyle = i % 2 ? '#fff' : '#000'; g.fillRect(hash(i) * P.w, hash(i + .3) * P.h, 40 + hash(i + .7) * 260, 1.4); } g.restore(); }
const base = (P, c) => { P.x.fillStyle = c; P.x.fillRect(0, 0, P.w, P.h); P.y.fillStyle = '#000'; P.y.fillRect(0, 0, P.w, P.h); };
// a border band. Runs along x, from y0 to y0 + h. up = 1 when the field lies above it
export function border(P, d, y0, h, up = 1, x0 = 0, w = P.w) {
  const Y = (t) => up ? y0 + h * t : y0 + h * (1 - t);
  const bar = (a, b, c, z) => ink(P, c, z, (g) => g.fillRect(x0, Math.min(Y(a), Y(b)), w, Math.abs(Y(b) - Y(a)) + .5));
  bar(.12, 1, d.border, 0); bar(.12, .16, d.zari, 1); bar(.2, .22, d.zari, 1); bar(.8, .84, d.zari, 1); bar(.9, 1, d.zari, 1);
  const n = Math.round(w / (h * .3)), s = w / n;
  for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * s, k = up ? 1 : -1; ink(P, d.zari, 1, (g) => { g.beginPath(); g.moveTo(x - s * .5, Y(.13)); g.lineTo(x, Y(-.02)); g.lineTo(x + s * .5, Y(.13)); g.fill(); dot(g, x, Y(.87), s * .07); }); ink(P, d.zari, 1, (g) => i % 2 ? paisley(g, x, Y(.5), h * .16 * k, i % 4 > 1 ? 1 : -1) : flower(g, x, Y(.5), h * .17, 8)); ink(P, d.border, 0, (g) => dot(g, x, Y(i % 2 ? .53 : .5), h * .035)); }
}
export function skirt(P, d) { base(P, d.body); MOTIF[d.motif](P, d, P.w / 15, 0, 0, P.w, P.h * .87); border(P, d, P.h * .87, P.h * .13, 1); weave(P); }
// the loose end, worn over the shoulder: field first, then the rich part at the tip
export function pallu(P, d) {
  const { w, h } = P, b = w * .13; base(P, d.body); MOTIF[d.motif](P, d, w / 4.4, 0, 0, w, h);
  const t = h * .66; ink(P, d.border, 0, (g) => g.fillRect(0, t, w, h)); for (const y of [t, t + h * .012, h * .8, h * .905, h * .985]) ink(P, d.zari, 1, (g) => g.fillRect(0, y, w, h * .005));
  const rows = [[.695, .03], [.765, .024], [.845, .034], [.94, .024]]; rows.forEach(([y, s], j) => { const n = [6, 9, 5, 9][j], q = (w - b * 2) / n; for (let i = 0; i < n; i++) { const x = b + (i + .5) * q; ink(P, d.zari, 1, (g) => { if (j === 0) paisley(g, x, y * h, h * s * .75, i % 2 ? 1 : -1); else if (j === 2) { flower(g, x, y * h, h * s, 10); } else stepped(g, x, y * h, h * s * .17, 3); }); ink(P, d.border, 0, (g) => j === 2 ? dot(g, x, y * h, h * .006) : j === 0 && dot(g, x, y * h + h * .004, h * .006)); if (j === 2) ink(P, d.zari, 1, (g) => dot(g, x, y * h, h * .003)); } });
  for (const s of [0, 1]) { P.x.save(); P.y.save(); for (const g of [P.x, P.y]) { g.translate(s ? w : 0, s ? 0 : h); g.rotate(s ? Math.PI / 2 : -Math.PI / 2); } border(P, d, -0 + 0, b, 0, 0, h); P.x.restore(); P.y.restore(); }
  weave(P);
}
// the whole cloth laid flat, plain end on the left and the loose end on the right
export function flat(P, d) { const { w, h } = P; base(P, d.body); MOTIF[d.motif](P, d, h / 4, 0, h * .12, w * .8, h * .76); const q = pair(Math.round(h), Math.round(w * .3)); pallu(q, d); for (const [g, s] of [[P.x, q.a], [P.y, q.b]]) { g.save(); g.translate(w * .7, h); g.rotate(-Math.PI / 2); g.drawImage(s, 0, 0, h, w * .3); g.restore(); } border(P, d, h * .87, h * .13, 1, 0, w * .7); border(P, d, 0, h * .13, 0, 0, w * .7); weave(P); }
