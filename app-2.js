'use strict';
const gateEl = $('#gate'), gateCv = $('#fx-gate'), gateHint = $('#gate-hint');
const gateMark = $('.gate-head .mark'), gateScript = $('.gate-script');
const gate = { x: 0, y: 0, dx: 0, dy: 0, stars: null, snow: [], bok: [], motes: Pool(400), shards: Pool(900), dia: null, glit: null, orn: orn('divider', 92), mc: [0, 0, 64], orbit: null, ring: null, run: -1, nextRun: 2.6, tip: 0 };
let gateStage = null;
const heroSec = $('#hero'), treeBox = $('#hero-tree'), heroDate = $('.hero-date');
const TURNS = 5.4, ROT0 = -Math.PI / 2;
const tree = { g: null, grow: reduce ? 1 : 0, begun: reduce, landed: reduce, t0: 0, flash: 0, head: null, rot: reduce ? .6 : 0, spin: 0,
stars: null, snow: [], flakes: [], bok: [], dust: Pool(700), sparks: Pool(500), run: -1, nextRun: 3, img: reduce ? 1 : 0, gar: reduce ? .3 : 1, orn: orn('divider', 66), kick: orn('side', 66) };
{
const rng = mulberry(2027), NN = 8000;
const N = { n: NN, h: new Float32Array(NN), ca: new Float32Array(NN), sa: new Float32Array(NN), r: new Float32Array(NN), tp: new Float32Array(NN), ph: new Float32Array(NN), sp: new Float32Array(NN), c: new Uint8Array(NN) };
for (let i = 0; i < NN; i++) {
const h = Math.pow(rng(), 1.08) * .985, a = rng() * TAU;
N.h[i] = h; N.ca[i] = Math.cos(a); N.sa[i] = Math.sin(a);
N.r[i] = 1 - Math.pow(rng(), 2.4) * .72;
N.tp[i] = Math.pow(1 - h, 1.05);
N.ph[i] = rng() * TAU; N.sp[i] = .8 + rng() * 3.4;
const q = rng(); N.c[i] = q < .09 ? 2 : q < .27 ? 1 : 0;
}
tree.N = N;
const GS = 760;
tree.G = { n: GS, jr: Float32Array.from({ length: GS * 2 }, () => .97 + rng() * .08), ph: Float32Array.from({ length: GS * 2 }, () => rng() * TAU) };
tree.O = Array.from({ length: 54 }, () => {
const h = .05 + rng() * .86, a = rng() * TAU, q = rng();
return { h, ca: Math.cos(a), sa: Math.sin(a), tp: Math.pow(1 - h, 1.05), c: q < .45 ? 0 : q < .75 ? 1 : 2, s: 6 + rng() * 6, ph: rng() * TAU };
});
const BN = 1000;
tree.B = { n: BN, a: Float32Array.from({ length: BN }, () => rng() * TAU), rr: Float32Array.from({ length: BN }, () => .15 + Math.pow(rng(), .7) * 1.45), ph: Float32Array.from({ length: BN }, () => rng() * TAU) };
}
const NCOL = [[150 * .95, 198 * .95, 248 * .95], [236 * .95, 243 * .95, 255 * .95], [255, 212, 136]];
const ROSE_IMG = new Image(), ROSE_AR = 659 / 900;
const ROSEP = { ready: false, n: 0, nx: null, ny: null, lum: null, ph: null, sp: null, c: null, prof: new Float32Array(65).fill(.3) };
ROSE_IMG.onload = () => {
const W = 180, H = Math.round(W / ROSE_AR), c = mk(W, H), x = c.getContext('2d');
x.drawImage(ROSE_IMG, 0, 0, W, H);
const d = x.getImageData(0, 0, W, H).data, rng = mulberry(77), pts = [];
const prof = new Float32Array(65);
for (let y = 0; y < H; y++) {
const row = Math.min(64, Math.round((1 - y / H) * 64));
for (let i = 0; i < W; i++) {
const k = (y * W + i) * 4, a = d[k + 3] / 255;
if (a < .3) continue;
prof[row] = Math.max(prof[row], Math.abs(i / W - .5));
const l = (d[k] + d[k + 1] + d[k + 2]) / 765;
const w = a * (.25 + Math.pow(l, 1.6));
for (let r = 0; r < 2; r++) if (rng() < w * .42) pts.push((i + rng()) / W, (y + rng()) / H, l);
}
}
for (let k = 0; k < 65; k++) { let m = 0; for (let j = Math.max(0, k - 3); j <= Math.min(64, k + 3); j++) m = Math.max(m, prof[j]); ROSEP.prof[k] = Math.max(.05, m); }
const n = pts.length / 3;
ROSEP.nx = new Float32Array(n); ROSEP.ny = new Float32Array(n); ROSEP.lum = new Float32Array(n); ROSEP.ph = new Float32Array(n); ROSEP.sp = new Float32Array(n); ROSEP.c = new Uint8Array(n);
for (let i = 0; i < n; i++) {
ROSEP.nx[i] = pts[i * 3]; ROSEP.ny[i] = pts[i * 3 + 1]; ROSEP.lum[i] = pts[i * 3 + 2];
ROSEP.ph[i] = rng() * TAU; ROSEP.sp[i] = .8 + rng() * 3.4;
const q = rng(); ROSEP.c[i] = q < .06 ? 2 : q < .55 ? 1 : 0;
}
ROSEP.n = n; ROSEP.ready = true;
};
ROSE_IMG.src = 'assets/rose.png?v=2';
const roseRad = (h) => { const f = clamp(h, 0, 1) * 64, i = Math.floor(f), j = Math.min(64, i + 1); return ROSEP.prof[i] + (ROSEP.prof[j] - ROSEP.prof[i]) * (f - i); };
const treePt = (h, a, r, rot) => {
const g = tree.g, rr = (roseRad(h) * g.W + 14) * r, an = a + rot;
const x = rr * Math.cos(an), z = rr * Math.sin(an), k = 1 / (1 + z / (g.R * 4.2));
return { x: g.cx + x * k, y: g.baseY - h * g.H + z * .14, f: .5 - .5 * Math.sin(an) };
};
const drawTree = (s, dt) => {
const { ctx } = s, g = tree.g, t = s.t;
clearBand(s);
if (!tree.begun || !g) return;
if (!reduce && tree.grow < 1) {
tree.grow = inOut3(clamp((s.t - tree.t0) / 2.9, 0, 1));
if (tree.grow >= 1) {
tree.landed = true; tree.flash = 1; tree.nextRun = s.t + 1.8;
for (let i = 0; i < 90; i++) { const a = Math.random() * TAU, v = rnd(40, 190); tree.sparks.emit(g.cx, g.topY - 4, Math.cos(a) * v, Math.sin(a) * v, rnd(.55, 1), .965, 50, Math.random() < .6 ? 0 : 2, rnd(2, 4)); }
arrive(heroSec);
}
}
tree.spin *= Math.pow(.3, dt);
if (!reduce) tree.rot += dt * (.3 + tree.spin);
const grow = tree.grow, rot = ROT0 + tree.rot, cr = Math.cos(rot), sr = Math.sin(rot);
const { cx, baseY, H, R } = g, R42 = R * 4.2, mirror = Q > .55 && !LOW;
put(ctx, SPR.washIce, cx, baseY - H * .45, H * 1.5, .32 * grow);
ctx.save();
ctx.translate(cx, baseY + 6); ctx.scale(1, .2);
const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.7);
pool.addColorStop(0, `rgba(120,170,240,${(.4 * grow).toFixed(3)})`); pool.addColorStop(1, 'rgba(110,160,235,0)');
ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1; ctx.fillStyle = pool;
ctx.beginPath(); ctx.arc(0, 0, R * 1.7, 0, TAU); ctx.fill();
ctx.restore();
if (tree.landed) { tree.img = Math.min(1, tree.img + dt * .7); tree.gar = Math.max(.3, tree.gar - dt * .5); }
if (ROSE_IMG.complete && ROSE_IMG.naturalWidth && tree.img > 0) {
ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = inOut3(tree.img) * .95;
ctx.drawImage(ROSE_IMG, cx - g.W / 2, baseY - H, g.W, H); ctx.restore();
}
PB.begin(s);
drawStars(tree.stars, t, (.5 + .5 * grow) * Q);
stepSnow(ctx, tree.snow, s.w, s.h, t, reduce ? 0 : dt, .75, true);
const B = tree.B, nb = Math.floor(B.n * Q);
for (let i = 0; i < nb; i++) {
const a = B.a[i] + tree.rot * .5, rr = B.rr[i], v = (1 - rr / 1.65) * (.45 + .55 * Math.sin(t * 1.7 + B.ph[i])) * 150 * grow;
if (v < 6) continue;
PB.dot(cx + Math.cos(a) * R * 1.15 * rr, baseY + 6 + Math.sin(a) * R * .2 * rr, v * .6, v * .8, v);
}
if (ROSEP.ready) {
const nn = Math.floor(ROSEP.n * (.55 + .45 * Q)), rx = cx - g.W / 2, ry = baseY - H, fade = 1 - .55 * tree.img;
for (let i = 0; i < nn; i++) {
const ny = ROSEP.ny[i], h = 1 - ny;
if (h > grow) continue;
const X = rx + ROSEP.nx[i] * g.W, Y = ry + ny * H;
let v = (.25 + .75 * ROSEP.lum[i]) * (.35 + .65 * Math.sin(t * ROSEP.sp[i] + ROSEP.ph[i])) * fade;
if (grow < 1) v += clamp(1 - (grow - h) * 14, 0, 1) * .9;
if (v < .04) continue;
const col = NCOL[ROSEP.c[i]];
PB.dot(X, Y, col[0] * v, col[1] * v, col[2] * v);
if (mirror && h < .35) { const yr = baseY + 8 + (baseY - Y) * .3; PB.dot(X, yr, col[0] * v * .1, col[1] * v * .11, col[2] * v * .14); }
}
}
const G = tree.G, flow = reduce ? 0 : t * .016, ng = Math.floor(G.n * (.5 + .5 * Q));
for (let kk = 0; kk < 2; kk++) for (let i = 0; i < ng; i++) {
const j = kk * G.n + i, h = (i / G.n + flow) % 1;
if (h > grow) continue;
const an = h * TURNS * TAU + kk * Math.PI + rot, rr = (roseRad(h) * g.W + 14) * G.jr[j];
const z1 = Math.sin(an), x3 = rr * Math.cos(an), z3 = rr * z1, k = 1 / (1 + z3 / R42);
const X = cx + x3 * k, Y = baseY - h * H + z3 * .14, f = .5 - .5 * z1;
const v = (.25 + .75 * f) * (.7 + .3 * Math.sin(t * 2.6 + G.ph[j])) * (kk ? 190 : 230) * tree.gar;
if (kk) PB.dot(X, Y, v, v * 1.02, v * 1.05); else PB.dot(X, Y, v * .72, v * .9, v * 1.08);
if (mirror) PB.dot(X, baseY + 8 + (baseY - Y) * .3, v * .1, v * .12, v * .16);
}
const dust = tree.dust;
if (tree.landed && !reduce && Math.random() < dt * 16 * Q) dust.emit(cx + rnd(-8, 8), g.topY + rnd(-4, 8), rnd(-24, 24), rnd(4, 24), rnd(.2, .34), .992, 9, 0, rnd(.8, 1.4));
dust.step(reduce ? 0 : dt, (i) => {
const l = dust.life[i], v = Math.min(1, l * 3) * (.5 + .5 * Math.sin(t * 9 + dust.ph[i])) * 230 * dust.sz[i];
PB.dot(dust.x[i], dust.y[i], v, v * .82, v * .52);
});
tree.sparks.step(reduce ? 0 : dt, (i) => {
const l = tree.sparks.life[i], c = PAL[tree.sparks.col[i]], v = l * 1.2;
PB.dot(tree.sparks.x[i], tree.sparks.y[i], c[0] * v, c[1] * v, c[2] * v);
});
PB.flush(ctx);
ctx.globalCompositeOperation = 'lighter';
tree.head = null;
if (grow < 1) {
const q = treePt(grow, grow * TURNS * TAU, 1, rot);
tree.head = q;
put(ctx, SPR.gold, q.x, q.y, 36 + Math.random() * 10, .95);
put(ctx, SPR.white, q.x, q.y, 12, 1);
put2(ctx, SPR.streakGold, q.x, q.y, 120, 8, .7);
for (let k = 0; k < 5; k++) tree.sparks.emit(q.x, q.y, rnd(-36, 36), rnd(-30, 30), rnd(.9, 1.6), .97, 40, 0, 1);
}
if (tree.landed && !reduce) {
if (tree.run < 0 && s.t > tree.nextRun) tree.run = 0;
if (tree.run >= 0) {
tree.run += dt / 2.3;
for (let k = 0; k < 9; k++) {
const h = inOut3(clamp(tree.run, 0, 1)) - k * .012;
if (h < 0 || h > 1) continue;
const q = treePt(h, h * TURNS * TAU, 1, rot);
put(ctx, k ? SPR.ice : SPR.white, q.x, q.y, k ? 14 - k : 12, (k ? .7 - k * .07 : 1) * (.4 + .6 * q.f));
}
if (tree.run >= 1) { tree.run = -1; tree.nextRun = s.t + 3.4 + Math.random() * 2; tree.flash = Math.max(tree.flash, .45); }
}
}
if (tree.landed) {
tree.flash = Math.max(0, tree.flash - dt * 1.1);
const fl = tree.flash, pulse = .88 + .12 * Math.sin(t * 2.4), sx = cx, sy = g.topY + 6;
putRot(ctx, SPR.raysGold, sx, sy, (230 + fl * 160) * pulse, .3 + fl * .3, t * .06);
putRot(ctx, SPR.raysIce, sx, sy, 300 * pulse, .16, -t * .04);
put(ctx, SPR.gold, sx, sy, (64 + fl * 150) * pulse, .5 + fl * .5);
put(ctx, SPR.flareGold, sx, sy, (110 + fl * 170) * pulse, .5 + fl * .45);
put2(ctx, SPR.streakGold, sx, sy, (190 + fl * 200) * pulse, 10, .55 + fl * .4);
ctx.globalCompositeOperation = 'source-over';
ctx.globalAlpha = 1;
drawMark(ctx, sx, sy, 30 + fl * 10, Math.sin(t * .6) * .14, goldGrad(ctx, sy - 16, sy + 16));
ctx.globalCompositeOperation = 'lighter';
put(ctx, SPR.white, sx, sy, 10, .9);
}
stepSnow(ctx, tree.flakes, s.w, s.h, t, reduce ? 0 : dt, .8);
stepBokeh(ctx, tree.bok, s.w, s.h, t, reduce ? 0 : dt, grow);
if (tree.landed) { ornDraw(ctx, tree.orn, s, dt); ornDraw(ctx, tree.kick, s, dt); }
};
const heroStage = makeStage($('#fx-hero'), {
layout(s) {
const sec = heroSec.getBoundingClientRect(), b = treeBox.getBoundingClientRect();
const top = b.top - sec.top, bh = b.height;
const H = Math.min(bh * .86, s.w * 1.3);
const baseY = top + bh * .5 + H * .5 - 2;
const ROSE_H = Math.min(H, s.w * .86 / ROSE_AR);
tree.g = { cx: s.w / 2, baseY, topY: baseY - ROSE_H, H: ROSE_H, W: ROSE_H * ROSE_AR, R: Math.min(s.w * .34, ROSE_H * .37) };
const rng = mulberry(31);
tree.stars = makeStars(620, s.w, baseY, rng);
tree.snow = makeSnow(240, s.w, s.h, rng);
tree.flakes = makeSnow(22, s.w, s.h, rng);
tree.bok = makeBokeh(7, s.w, s.h, rng, [SPR.bokIce, SPR.bokBlue, SPR.bokGold]);
const d = layRect(heroDate, s);
ornAt(tree.orn, s.w / 2, d.y - 17);
kickAt(tree.kick, $('.hero-top .kicker'), s);
placeGateSpark();
},
frame: drawTree,
still: (s) => { tree.orn.p = tree.kick.p = 1; drawTree(s, 0); },
});
{
let px = null;
treeBox.addEventListener('pointerdown', (e) => { px = e.clientX; if (tree.landed && tree.run < 0) tree.nextRun = 0; });
addEventListener('pointermove', (e) => { if (px == null) return; const dx = e.clientX - px; px = e.clientX; tree.spin = clamp(tree.spin + dx * .02, -5, 5); }, { passive: true });
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { px = null; }, { passive: true });
}
function placeGateSpark() {
if (!tree.g || !gateStage || !gateStage.w) return;
const hc = heroStage.c.getBoundingClientRect(), gc = gateCv.getBoundingClientRect();
const q = { x: tree.g.cx, y: tree.g.baseY - tree.g.R * .14 };
gate.dx = hc.left - gc.left; gate.dy = hc.top - gc.top;
gate.x = q.x + gate.dx; gate.y = q.y + gate.dy;
gateEl.style.setProperty('--hint-y', `${Math.round(Math.min(gate.y + 40, gateStage.h - 74))}px`);
layoutDiamond(gateStage);
}
function layoutDiamond(s) {
if (!gateMark || !gateScript || !s.w) return;
const m = relRect(gateMark, s), sc = relRect(gateScript, s);
const cx = s.w / 2, top = m.y - 26, ym = sc.y + sc.h * .5, hw = Math.min(s.w * .47, Math.max(sc.w / 2 + 20, 150));
const foot = [gate.x, gate.y - 12];
const side = (sx, inset) => {
const pts = [[foot[0], foot[1] - inset * 1.6], [cx + sx * (hw - inset), ym], [cx, top + inset * 1.6]], len = [0];
for (let i = 1; i < 3; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
return { pts, len, total: len[2] };
};
gate.dia = { cx, top, ym, hw, sides: [side(1, 0), side(-1, 0)], inner: [side(1, 9), side(-1, 9)] };
const rng = mulberry(4);
gate.glit = Array.from({ length: 300 }, () => { const sd = gate.dia.sides[rng() < .5 ? 0 : 1], d = rng() * sd.total, p = runAt(sd, d); return [p[0] + rnd(-2.2, 2.2), p[1] + rnd(-2.2, 2.2), d / sd.total, rng() * TAU, 1 + rng() * 3]; });
gate.mc = [m.x + m.w / 2, m.y + m.h / 2, m.w];
ornAt(gate.orn, cx, sc.y + sc.h + 22);
}
const strokeUpTo = (ctx, sd, d) => {
ctx.beginPath(); ctx.moveTo(sd.pts[0][0], sd.pts[0][1]);
for (let i = 1; i < sd.pts.length; i++) {
if (sd.len[i] <= d) { ctx.lineTo(sd.pts[i][0], sd.pts[i][1]); continue; }
const p = runAt(sd, d); ctx.lineTo(p[0], p[1]); break;
}
ctx.stroke();
};
const drawGate = (s, dt) => {
const { ctx } = s, t = s.t;
clearBand(s);
const D = gate.dia, intro = reduce ? 1 : clamp((t - .35) / 1.9, 0, 1), k = inOut3(intro);
const alive = opened ? Math.max(0, 1 - (t - gate.opened) * 3) : 1;
ctx.globalCompositeOperation = 'lighter';
stepBokeh(ctx, gate.bok, s.w, s.h, t, reduce ? 0 : dt, .9);
PB.begin(s);
drawStars(gate.stars, t, Q);
stepSnow(ctx, gate.snow, s.w, s.h, t, reduce ? 0 : dt, .7, true);
if (D && alive > 0) {
for (const [x, y, u, ph, sp] of gate.glit) {
if (u > k) continue;
const v = (.35 + .65 * Math.sin(t * sp + ph)) * 210 * alive;
if (v > 10) PB.px(x, y, v, v * .86, v * .58);
}
const [mx, my, mw] = gate.mc;
for (let i = 0; i < 160; i++) {
const a = (i / 160) * TAU + t * .55, z = Math.sin(a), wob = Math.sin(i * 7.3) * .08;
const x = mx + Math.cos(a) * mw * (.95 + wob), y = my + z * mw * .26 + Math.cos(a) * mw * .12;
const v = (.25 + .75 * (.5 + .5 * z)) * (.5 + .5 * Math.sin(t * 5 + i)) * 200 * k * alive;
if (v > 8) PB.dot(x, y, v, v * .84, v * .55);
}
}
gate.motes.step(reduce ? 0 : dt, (i) => { const v = gate.motes.life[i] * 220; PB.dot(gate.motes.x[i], gate.motes.y[i], v, v * .82, v * .5); });
gate.shards.step(reduce ? 0 : dt, (i) => { const l = gate.shards.life[i], v = l * 255; PB.dot(gate.shards.x[i], gate.shards.y[i], v, v * .86, v * .6); });
if (gate.ring) {
const rt = t - gate.ring.t;
if (rt > 1) gate.ring = null;
else for (let i = 0; i < 90; i++) { const a = (i / 90) * TAU, r = out3(rt) * 260, v = (1 - rt) * 230; PB.dot(gate.ring.x + Math.cos(a) * r, gate.ring.y + Math.sin(a) * r, v, v * .9, v * .7); }
}
PB.flush(ctx);
if (D && alive > 0) {
ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
for (const [list, wid, col, glowA] of [[D.sides, 1.1, 'rgba(255,224,160,.62)', .09], [D.inner, .6, 'rgba(255,224,160,.3)', 0]]) {
for (const sd of list) {
const d = sd.total * k;
if (glowA) { ctx.globalAlpha = alive; ctx.strokeStyle = `rgba(255,196,110,${glowA})`; ctx.lineWidth = 6; strokeUpTo(ctx, sd, d); }
ctx.globalAlpha = alive; ctx.strokeStyle = col; ctx.lineWidth = wid; strokeUpTo(ctx, sd, d);
}
}
ctx.globalAlpha = 1;
if (k < 1) for (const sd of D.sides) { const p = runAt(sd, sd.total * k); put(ctx, SPR.gold, p[0], p[1], 22, .9); put(ctx, SPR.white, p[0], p[1], 7, 1); }
else {
if (!reduce && !opened && t > gate.nextRun) { gate.run = 0; gate.nextRun = t + 3.6; }
if (gate.run >= 0 && gate.run <= 1.15) {
gate.run += dt / 1.6;
for (const sd of D.sides) for (let j = 0; j < 7; j++) {
const u = inOut3(clamp(gate.run - j * .018, 0, 1)), p = runAt(sd, sd.total * u);
put(ctx, j ? SPR.gold : SPR.white, p[0], p[1], j ? 12 - j : 8, (j ? .6 - j * .07 : 1) * alive);
}
if (gate.run > 1 && gate.run - dt / 1.6 <= 1) gate.tip = 1;
}
gate.tip = Math.max(0, gate.tip - dt * 1.4);
put(ctx, SPR.glintGold, D.cx, D.top, 30 + gate.tip * 60, (.35 + .2 * Math.sin(t * 2) + gate.tip) * alive);
for (const sx of [1, -1]) put(ctx, SPR.glintGold, D.cx + sx * D.hw, D.ym, 18 + 4 * Math.sin(t * 1.7 + sx), .45 * alive);
}
const [mx, my, mw] = gate.mc, kk = Math.floor(t / .42) % 8, ph = (t % .42) / .42, an = (kk * Math.PI) / 4 - Math.PI / 2;
if (k >= 1) put(ctx, SPR.glintWhite, mx + Math.cos(an) * mw * .47, my + Math.sin(an) * mw * .47, 22, Math.sin(ph * Math.PI) * .8 * alive);
}
let x = gate.x, y = gate.y;
if (opened) {
if (!tree.head) return;
x = tree.head.x + gate.dx; y = tree.head.y + gate.dy;
}
const b = 1 + .18 * Math.sin(t * 2.2);
putRot(ctx, SPR.raysGold, x, y, 300 * b, .28 * alive, t * .05);
put(ctx, SPR.washGold, x, y, 220 * b, .35 * alive);
put(ctx, SPR.gold, x, y, 46 * b, .9);
put(ctx, SPR.flareGold, x, y, 86 * b, .55);
put2(ctx, SPR.streakGold, x, y, 170 * b, 9, .6);
put(ctx, SPR.white, x, y, 12, 1);
if (!opened && !reduce && Math.random() < dt * 26) gate.motes.emit(x + rnd(-6, 6), y, rnd(-12, 12), rnd(-38, -14), rnd(.7, 1.1), .99, -4, 0, 1);
if (!reduce) ornDraw(ctx, gate.orn, s, dt, t > .9);
};
gateStage = makeStage(gateCv, {
layout(s) {
const rng = mulberry(19);
gate.stars = makeStars(1200, s.w, s.h, rng);
gate.snow = makeSnow(70, s.w, s.h, rng);
gate.bok = makeBokeh(12, s.w, s.h, rng, [SPR.bokIce, SPR.bokGold, SPR.bokBlue]);
placeGateSpark();
},
frame: drawGate,
still(s) { gate.orn.p = 1; drawGate(s, 0); ornDraw(s.ctx, gate.orn, s, 0, true); },
});
placeGateSpark();
for (const ev of ['wheel', 'touchmove']) gateEl.addEventListener(ev, (e) => { if (!opened) e.preventDefault(); }, { passive: false });
const openGate = (e) => {
if (opened) return;
opened = true;
startBed();
window.scrollTo(0, 0);
gateEl.classList.add('is-opening');
root.classList.remove('is-gated');
setTimeout(() => { if (typeof refitAll === "function") refitAll(); }, 1600);
gate.opened = gateStage.t;
if (!reduce && gate.dia) {
const gc = gateCv.getBoundingClientRect();
const tx = e && e.clientX != null && e.clientX > 0 ? e.clientX - gc.left : gate.x, ty = e && e.clientY != null && e.clientY > 0 ? e.clientY - gc.top : gate.y;
gate.ring = { x: tx, y: ty, t: gateStage.t };
for (const sd of gate.dia.sides) for (let i = 0; i < 160; i++) {
const p = runAt(sd, Math.random() * sd.total), a = Math.atan2(p[1] - gate.dia.ym, p[0] - gate.dia.cx) + rnd(-.6, .6), v = rnd(30, 150);
gate.shards.emit(p[0], p[1], Math.cos(a) * v, Math.sin(a) * v - 30, rnd(.9, 1.5), .95, 60, 0, 1);
}
}
if (reduce) arrive(heroSec);
else { tree.begun = true; tree.t0 = heroStage.t; }
MG.on = !reduce;
setTimeout(() => {
gateEl.hidden = true;
gateStage.vis = false;
if (visIO) visIO.unobserve(gateCv);
}, 1450);
armAuto();
};
if (reduce) { tree.begun = true; }
gateEl.addEventListener('click', openGate);
gateEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGate(); } });
if (gateHint) gateHint.setAttribute('aria-hidden', 'true');
const bandSec = $('#band'), bandText = $('.band-script');
const band = { pts: [], pts2: [], glv: null, p: 0, lastP: 0, hw: 18, cut: -1, glit: Pool(2600), conf: [], bok: [], dust: null };
const RIB = {
gold: [[120, 92, 30], [255, 236, 160], [70, 54, 18], [196, 158, 72]],
silver: [[96, 108, 132], [246, 250, 255], [52, 60, 80], [176, 188, 210]],
};
RIB.gold.lut = []; RIB.silver.lut = [];
const CONF = [[255, 214, 120], [232, 238, 250], [150, 196, 245]].map(([r, g, b]) => Array.from({ length: 8 }, (_, i) => { const k = .3 + .7 * (i / 7); return `rgb(${(r * k) | 0},${(g * k) | 0},${(b * k) | 0})`; }));
const ribbonPts = (P0, P1, P2, P3, M) => {
const pts = [];
for (let i = 0; i <= M; i++) {
const u = i / M, v = 1 - u;
pts.push({ x: v * v * v * P0[0] + 3 * v * v * u * P1[0] + 3 * v * u * u * P2[0] + u * u * u * P3[0], y: v * v * v * P0[1] + 3 * v * v * u * P1[1] + 3 * v * u * u * P2[1] + u * u * u * P3[1] });
}
for (let i = 0; i <= M; i++) {
const a = pts[Math.max(0, i - 1)], b = pts[Math.min(M, i + 1)], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
pts[i].nx = -dy / l; pts[i].ny = dx / l;
}
return pts;
};
const drawRibbon = (ctx, P, headI, hw, freq, ph, t, pal, glit) => {
const M = P.length - 1, tw = (i) => (i / M) * freq * Math.PI + t * .7 + ph;
ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.lineWidth = .9;
const edge = new Path2D();
for (let i = 0; i < headI; i++) {
const a = P[i], b = P[i + 1];
const ea = Math.min(1, i / 8, (headI - i) / 6), eb = Math.min(1, (i + 1) / 8, (headI - i - 1) / 6);
const ta = tw(i), wa = hw * Math.cos(ta) * ea, wb = hw * Math.cos(tw(i + 1)) * eb;
const c = Math.cos(ta), face = Math.pow(Math.abs(c), .7), spec = Math.pow(Math.max(0, Math.cos(ta - .55)), 30);
const fi = Math.min(31, (face * 31 + .5) | 0), si = Math.min(7, (spec * 7 + .5) | 0), key = (c >= 0 ? 0 : 256) + fi * 8 + si;
let col = pal.lut[key];
if (!col) {
const lo = c >= 0 ? pal[0] : pal[2], hi = c >= 0 ? pal[1] : pal[3], f = fi / 31, sp = si / 7;
col = pal.lut[key] = `rgb(${Math.min(255, lerp(lo[0], hi[0], f) + sp * 60) | 0},${Math.min(255, lerp(lo[1], hi[1], f) + sp * 60) | 0},${Math.min(255, lerp(lo[2], hi[2], f) + sp * 90) | 0})`;
}
ctx.fillStyle = col; ctx.strokeStyle = col;
ctx.beginPath();
ctx.moveTo(a.x + a.nx * wa, a.y + a.ny * wa); ctx.lineTo(b.x + b.nx * wb, b.y + b.ny * wb);
ctx.lineTo(b.x - b.nx * wb, b.y - b.ny * wb); ctx.lineTo(a.x - a.nx * wa, a.y - a.ny * wa);
ctx.closePath(); ctx.fill(); ctx.stroke();
if (face > .55 && c > 0) { edge.moveTo(a.x + a.nx * wa, a.y + a.ny * wa); edge.lineTo(b.x + b.nx * wb, b.y + b.ny * wb); edge.moveTo(a.x - a.nx * wa, a.y - a.ny * wa); edge.lineTo(b.x - b.nx * wb, b.y - b.ny * wb); }
if (glit && c > .3) {
const gv = band.glv;
for (let j = 0; j < 3; j++) {
const v = gv[(i * 3 + j) * 2], q = gv[(i * 3 + j) * 2 + 1], br = Math.pow(face, 3) * (.3 + .7 * Math.max(0, Math.sin(t * 6 + q))) * 255;
if (br > 30) PB.px(a.x + a.nx * wa * v, a.y + a.ny * wa * v, br, br * .95, br * .8);
}
}
}
ctx.globalCompositeOperation = 'lighter';
ctx.strokeStyle = 'rgba(255,250,228,.5)'; ctx.lineWidth = .8; ctx.stroke(edge);
};
const drawBand = (s, dt) => {
const { ctx } = s, t = s.t, M = band.pts.length - 1;
if (M < 2) return;
if (!reduce) {
const r = bandSec.getBoundingClientRect(), vh = innerHeight;
const target = clamp((vh * .96 - r.top) / (vh * .72), 0, 1);
band.p += (target - band.p) * Math.min(1, dt * 5);
}
const moving = Math.abs(band.p - band.lastP) > .0004;
band.lastP = band.p;
const headI = Math.min(M, Math.round(band.p * M)), head2 = Math.max(0, headI - 5);
clearBand(s);
ctx.globalCompositeOperation = 'lighter';
stepBokeh(ctx, band.bok, s.w, s.h, t, reduce ? 0 : dt, 1);
PB.begin(s);
drawStars(band.dust, t, Q);
drawRibbon(ctx, band.pts2, head2, band.hw * .42, 4.6, 1.3, t * 1.3, RIB.silver, false);
drawRibbon(ctx, band.pts, headI, band.hw, 3.2, 0, t, RIB.gold, true);
const hp = band.pts[headI];
if (!reduce) {
const n = Math.round((moving && headI < M ? 28 : 3) * Q);
for (let k = 0; k < n; k++) {
const at = moving && headI < M ? hp : band.pts[Math.floor(Math.random() * Math.max(1, headI))];
band.glit.emit(at.x + rnd(-10, 10), at.y + rnd(-9, 9), rnd(-42, 42), rnd(-34, 18), rnd(.42, .8), .985, 46, Math.random() < .78 ? 0 : 2, rnd(.8, 1.3));
}
if (moving && headI > 0 && headI < M && band.conf.length < 90 && Math.random() < .55) {
band.conf.push({ x: hp.x + rnd(-8, 8), y: hp.y + rnd(-8, 8), vx: rnd(-40, 40), vy: rnd(-60, -10), rot: rnd(0, TAU), vr: rnd(-5, 5), fl: rnd(0, TAU), vf: rnd(5, 11), w: rnd(4, 7), h: rnd(7, 11), c: Math.random() < .6 ? 0 : Math.random() < .6 ? 1 : 2, ph: rnd(0, TAU) });
}
}
band.glit.step(reduce ? 0 : dt, (i) => {
const l = band.glit.life[i], c = PAL[band.glit.col[i]], v = Math.min(1, l * 2.2) * (.35 + .65 * Math.abs(Math.sin(t * 17 + band.glit.ph[i]))) * band.glit.sz[i];
PB.dot(band.glit.x[i], band.glit.y[i], c[0] * v, c[1] * v, c[2] * v);
});
PB.flush(ctx);
ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
const flashes = [];
for (let i = band.conf.length - 1; i >= 0; i--) {
const q = band.conf[i];
if (!reduce) {
q.vy += 38 * dt; q.vx *= .99; q.vy *= .985;
q.x += (q.vx + Math.sin(t * 2.4 + q.ph) * 14) * dt; q.y += q.vy * dt; q.rot += q.vr * dt; q.fl += q.vf * dt;
}
if (q.y > s.h + 12) { band.conf.splice(i, 1); continue; }
const cf = Math.cos(q.fl), hx = (q.w / 2) * cf, hy = q.h / 2, cr = Math.cos(q.rot), sr = Math.sin(q.rot);
ctx.fillStyle = CONF[q.c][Math.min(7, Math.floor(Math.abs(cf) * 8))];
ctx.beginPath();
ctx.moveTo(q.x + hx * cr - hy * sr, q.y + hx * sr + hy * cr); ctx.lineTo(q.x - hx * cr - hy * sr, q.y - hx * sr + hy * cr);
ctx.lineTo(q.x - hx * cr + hy * sr, q.y - hx * sr - hy * cr); ctx.lineTo(q.x + hx * cr + hy * sr, q.y + hx * sr - hy * cr);
ctx.closePath(); ctx.fill();
if (Math.abs(cf) > .97) flashes.push(q);
}
ctx.globalCompositeOperation = 'lighter';
for (const q of flashes) put(ctx, q.c === 2 ? SPR.glintIce : SPR.glintGold, q.x, q.y, 16, .8);
if (headI > 0 && headI < M) {
put2(ctx, SPR.streakGold, hp.x, hp.y, 220, 11, .75);
put(ctx, SPR.gold, hp.x, hp.y, 40, .7);
put(ctx, SPR.glintWhite, hp.x, hp.y, 34, .9);
}
const cut = reduce ? band.tw : clamp(hp.x - band.tx + 6, 0, band.tw);
if (Math.abs(cut - band.cut) > .5) {
band.cut = cut;
bandText.style.clipPath = cut >= band.tw ? 'none' : `inset(-40% ${(band.tw - cut).toFixed(1)}px -40% 0)`;
}
};
makeStage($('#fx-band'), {
layout(s) {
const w = s.w, M = 200, tr = relRect(bandText, s), yb = tr.y + tr.h + 30;
band.pts = ribbonPts([-.18 * w, yb + 46], [.26 * w, yb - 34], [.7 * w, yb + 54], [1.18 * w, yb - 44], M);
band.pts2 = ribbonPts([-.18 * w, yb + 18], [.3 * w, yb + 44], [.64 * w, yb - 30], [1.18 * w, yb - 8], M);
band.hw = clamp(w * .045, 14, 22);
band.tx = tr.x; band.tw = tr.w; band.cut = -1;
const rng = mulberry(12);
band.glv = Float32Array.from({ length: (M + 1) * 6 }, (_, i) => (i % 2 ? rng() * TAU : rng() * 2 - 1));
band.dust = makeStars(420, w, s.h, rng, 0, 1);
band.bok = makeBokeh(8, w, s.h, rng, [SPR.bokGold, SPR.bokBlue, SPR.bokGold]);
},
frame: drawBand,
still(s) { band.p = 1; drawBand(s, 0); },
});
const letterSec = $('#letter'), salEl = $('#sal'), letterIn = $('.letter-in');
const L = { parts: [], go: false, sampled: false, formed: false, done: false, t0: 0, frost: [], fr: null, fp: 0, ft: -1, motes: [], snow: [], bok: [],
top: orn('divider', 70, 'mark'), bot: orn('divider', 44), corners: [] };
const sampleSal = (s) => {
L.sampled = true;
let parts = [];
for (const line of $$('.sal-line', salEl)) {
const r = relRect(line, s), text = line.innerText.trim();
if (!r.w || !text) continue;
const cs = getComputedStyle(line), fs = parseFloat(cs.fontSize) || 27;
const W = Math.ceil(r.w) + 40, H = Math.ceil(r.h) + 24;
const oc = mk(W, H), o = oc.getContext('2d');
o.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#fff';
o.fillText(text, W / 2, H / 2 + fs * .04);
let data;
try { data = o.getImageData(0, 0, W, H).data; } catch (_) { continue; }
const step = fs > 34 ? 1.8 : 1.4;
for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
if (data[((y | 0) * W + (x | 0)) * 4 + 3] > 120) parts.push({ tx: r.x + r.w / 2 - W / 2 + x, ty: r.y + r.h / 2 - H / 2 + y });
}
}
const cap = Math.round(4200 * Q);
if (parts.length > cap) parts = parts.filter(() => Math.random() < cap / parts.length);
if (!parts.length) { L.formed = L.done = true; salEl.classList.add('is-formed'); return; }
let minX = Infinity, maxX = -Infinity;
for (const p of parts) { if (p.tx < minX) minX = p.tx; if (p.tx > maxX) maxX = p.tx; }
for (const p of parts) {
p.a0 = Math.random() * TAU; p.r0 = rnd(60, 230); p.spin = (Math.random() < .5 ? -1 : 1) * rnd(1.4, 2.6);
p.d = .1 + ((p.tx - minX) / (maxX - minX || 1)) * .85 + Math.random() * .35;
p.ph = Math.random() * TAU; p.b = rnd(.6, 1.1); p.big = Math.random() < .06;
}
L.parts = parts;
L.t0 = s.t;
};
const layoutFrame = (s) => {
const fr = layRect(letterIn, s), x0 = fr.x, y0 = fr.y, x1 = fr.x + fr.w, y1 = fr.y + fr.h, cx = fr.x + fr.w / 2;
const gT = L.top.o ? L.top.o.W / 2 - 14 : 70, gB = L.bot.o ? L.bot.o.W / 2 - 12 : 50, r = 9, ins = 6;
const arc = (pts, ax, ay, a0, a1) => { for (let k = 1; k <= 6; k++) { const a = lerp(a0, a1, k / 6); pts.push([ax + Math.cos(a) * r, ay + Math.sin(a) * r]); } };
const half = (sx) => {
const X = (x) => cx + (x - cx) * sx;
const outer = [[X(cx + gT), y0], [X(x1), y0], [X(x1), y1], [X(cx + gB), y1]];
const inner = [[X(cx + gT), y0 + ins], [X(x1 - ins - r), y0 + ins]];
arc(inner, X(x1 - ins), y0 + ins, sx > 0 ? Math.PI : 0, Math.PI / 2);
inner.push([X(x1 - ins), y1 - ins - r]);
arc(inner, X(x1 - ins), y1 - ins, sx > 0 ? -Math.PI / 2 : -Math.PI / 2, sx > 0 ? -Math.PI : 0);
inner.push([X(cx + gB), y1 - ins]);
const mkRun = (pts) => { const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, len, total: len[len.length - 1] }; };
return { outer: mkRun(outer), inner: mkRun(inner) };
};
L.fr = { x0, y0, x1, y1, cx, halves: [half(1), half(-1)] };
L.corners = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]];
const rng = mulberry(fnv1a(`frost${Math.round(fr.w)}`));
L.frost = [];
for (const [cx0, cy0] of L.corners) {
const ang = Math.atan2(cy0 === y0 ? 1 : -1, cx0 === x0 ? 1 : -1);
for (let i = 0; i < 4; i++) frostBranch(rng, cx0 + (cx0 === x0 ? 2 : -2), cy0 + (cy0 === y0 ? 2 : -2), ang + (i / 3 - .5) * 1.25 + (rng() - .5) * .2, 40 + rng() * 34, 2, L.frost, rng() * .3);
}
L.frostEnd = L.frost.reduce((m, g) => Math.max(m, g[4]), 0);
ornAt(L.top, cx, y0);
ornAt(L.bot, cx, y1);
};
const drawLetter = (s, dt, still) => {
const { ctx } = s, t = s.t;
clearBand(s);
ctx.globalCompositeOperation = 'lighter';
stepBokeh(ctx, L.bok, s.w, s.h, t, reduce ? 0 : dt, .9);
if (L.go && !still) L.fp = Math.min(1, L.fp + dt / 2.1);
if (still) L.fp = 1;
const fe = inOut3(L.fp);
PB.begin(s);
for (const m of L.motes) {
if (!reduce) { m.y -= dt * (6 + m.z * 10); if (m.y < -6) { m.y = s.h + 6; m.x = Math.random() * s.w; } }
const v = (60 + 150 * m.z) * (.55 + .45 * Math.sin(t * 2 + m.ph));
PB.dot(m.x + Math.sin(t * .5 + m.ph) * 8, m.y, v, v * .84, v * .52);
}
stepSnow(ctx, L.snow, s.w, s.h, t, reduce ? 0 : dt, .6, true);
if (L.go && !L.done && L.sampled && !still) {
const rt = s.t - L.t0;
if (rt > 2.55 && !L.formed) { L.formed = true; salEl.classList.add('is-formed'); }
const fade = clamp((rt - 2.7) / 1.1, 0, 1);
if (fade >= 1) { L.done = true; L.parts = []; }
for (const p of L.parts) {
const k = clamp((rt - p.d) / 1.4, 0, 1);
if (k <= 0) continue;
const e = out3(k), rr = p.r0 * (1 - e), an = p.a0 + p.spin * (1 - e);
const x = p.tx + Math.cos(an) * rr, y = p.ty + Math.sin(an) * rr * .7;
const a = (.3 + .7 * k) * (1 - fade) * (k < 1 ? 1 : .75 + .25 * Math.sin(t * 7 + p.ph)) * p.b * 255;
PB.dot(x, y, a, a * .84, a * .5);
if (k < 1) PB.dot(x + Math.cos(an) * 2, y + Math.sin(an) * 2, a * .3, a * .25, a * .15);
}
}
PB.flush(ctx);
if (L.go && !L.done && L.sampled && !still) {
const rt = s.t - L.t0, fade = clamp((rt - 2.7) / 1.1, 0, 1);
for (const p of L.parts) {
if (!p.big) continue;
const k = clamp((rt - p.d) / 1.4, 0, 1);
if (k <= 0) continue;
const e = out3(k), rr = p.r0 * (1 - e), an = p.a0 + p.spin * (1 - e);
put(ctx, k < 1 ? SPR.gold : SPR.glintGold, p.tx + Math.cos(an) * rr, p.ty + Math.sin(an) * rr * .7, k < 1 ? 7 : 12, (1 - fade) * (k < 1 ? .6 : .5 + .5 * Math.sin(t * 5 + p.ph)));
}
}
const F = L.fr;
if (F && fe > 0) {
ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
for (const hf of F.halves) {
ctx.strokeStyle = 'rgba(216,190,106,.62)'; ctx.lineWidth = 1.1; strokeUpTo(ctx, hf.outer, hf.outer.total * fe);
ctx.strokeStyle = 'rgba(216,190,106,.3)'; ctx.lineWidth = .7; strokeUpTo(ctx, hf.inner, hf.inner.total * fe);
}
ctx.globalCompositeOperation = 'lighter';
for (const hf of F.halves) {
ctx.strokeStyle = 'rgba(255,200,110,.07)'; ctx.lineWidth = 5; strokeUpTo(ctx, hf.outer, hf.outer.total * fe);
if (fe < 1) { const p = runAt(hf.outer, hf.outer.total * fe); put(ctx, SPR.gold, p[0], p[1], 20, .9); put(ctx, SPR.white, p[0], p[1], 6, 1); }
}
if (fe >= 1) {
ctx.globalCompositeOperation = 'source-over';
ctx.fillStyle = goldGrad(ctx, F.y0 - 5, F.y0 + 5);
for (const [x, y] of L.corners) { ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x + 3.4, y); ctx.lineTo(x, y + 5); ctx.lineTo(x - 3.4, y); ctx.closePath(); ctx.fill(); }
ctx.globalCompositeOperation = 'lighter';
L.corners.forEach(([x, y], i) => put(ctx, SPR.glintGold, x, y, 24 + 8 * Math.sin(t * 1.6 + i * 1.7), .35 + .3 * Math.sin(t * 1.6 + i * 1.7)));
if (L.ft < 0 && !still) L.ft = 0;
}
ornDraw(ctx, L.top, s, dt, fe > .15);
ornDraw(ctx, L.bot, s, dt, fe > .85);
}
if (still) L.ft = 99;
if (L.ft >= 0) {
if (L.ft < L.frostEnd + 1) L.ft += dt;
if (F) { ctx.save(); ctx.beginPath(); ctx.rect(F.x0 + 1, F.y0 + 1, F.x1 - F.x0 - 2, F.y1 - F.y0 - 2); ctx.clip(); }
drawFrost(ctx, L.frost, L.ft);
if (F) ctx.restore();
if (L.ft > L.frostEnd && Math.random() < dt * 3) {
const g = L.frost[Math.floor(Math.random() * L.frost.length)];
if (g[5] === 0) L.sparkle = { x: g[2], y: g[3], t: 0 };
}
if (L.sparkle) { L.sparkle.t += dt / .6; if (L.sparkle.t >= 1) L.sparkle = null; else put(ctx, SPR.glintIce, L.sparkle.x, L.sparkle.y, 16, Math.sin(Math.PI * L.sparkle.t)); }
}
if (L.go && !L.sampled && fontsReady && !still) sampleSal(s);
};
makeStage($('#fx-letter'), {
layout(s) {
const rng = mulberry(3);
L.motes = makeSnow(300, s.w, s.h, rng);
L.snow = makeSnow(160, s.w, s.h, rng);
L.bok = makeBokeh(7, s.w, s.h, rng, [SPR.bokGold, SPR.bokIce, SPR.bokBlue]);
L.top.o = makeOrn('divider', 70, 'mark'); L.bot.o = makeOrn('divider', 44);
layoutFrame(s);
if (L.sampled && !L.done) { L.sampled = false; L.parts = []; }
},
reveal() { L.go = true; },
frame: (s, dt) => drawLetter(s, dt, false),
still(s) {
salEl.classList.add('is-formed');
L.top.p = L.bot.p = 1;
drawLetter(s, 0, true);
},
});
{
const isIn = (sec) => () => sec.classList.contains('is-in');
MG.word($('.hero .script'), isIn(heroSec), .9);
MG.word($('.hero .year'), isIn(heroSec), 1.6);
MG.word(bandText, () => band.cut >= band.tw - 1, 1.3);
$$('.sal-line', salEl).forEach((el) => MG.word(el, () => L.formed, .8));
MG.word($('.letter-last'), isIn(letterSec), .4);
MG.word($('.sign-name'), isIn(letterSec), .35);
}
