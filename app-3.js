'use strict';
const whenSec = $('#when'), sdSvg = $('#sd-paths');
const W4 = { routes: [], sched: [], total: 0, drawn: [], sp: [], trail: null, tctx: null, map: null, go: false, done: false, t0: 0, hot: [],
smoke: Pool(140), emb: [], crk: 0, cells: [], kick: orn('side', 74), bok: [], stars: null, tick: Pool(240) };
const SD_SPEED = 420, SD_LIFT = .14;
try {
W4.routes = $$('path', sdSvg).map((p) => {
const len = p.getTotalLength(), n = Math.max(2, Math.ceil(len / 1.5)), pts = [];
for (let i = 0; i <= n; i++) { const q = p.getPointAtLength((len * i) / n); pts.push([q.x, q.y]); }
return { len, pts };
});
let tt = 0;
W4.sched = W4.routes.map((r) => { const a = tt; tt += r.len / SD_SPEED; const seg = { a, b: tt }; tt += SD_LIFT; return seg; });
W4.total = tt - SD_LIFT;
} catch (_) { W4.routes = []; }
W4.drawn = W4.routes.map(() => 0);
const sdShowSvg = () => { sdSvg.style.opacity = '1'; whenSec.classList.add('is-done'); W4.done = true; };
if (!W4.routes.length) sdShowSvg();
const sdPt = (q) => [W4.map.x + q[0] * W4.map.k, W4.map.y + q[1] * W4.map.k];
const sdPaint = (ri, from, to, t) => {
const r = W4.routes[ri];
for (let i = from; i < to; i++) {
const [x, y] = sdPt(r.pts[i]);
put(W4.tctx, SPR.amber, x, y, 11, .4);
put(W4.tctx, SPR.white, x, y, 4.4, .58);
if (t != null && i % 2 === 0) W4.hot.push([x, y, t]);
}
};
const SPK_W = [1.3, .9, .6], SPK_S = ['rgba(255,246,218,.95)', 'rgba(255,214,140,.85)', 'rgba(255,168,84,.75)'];
const sparkle = (x, y, n, sp0 = 140, sp1 = 420) => {
for (let k = 0; k < n && W4.sp.length < 1400; k++) {
const a = Math.random() * TAU, v = rnd(sp0, sp1);
W4.sp.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: rnd(.1, .26), gen: 0 });
}
};
const whenStage = makeStage($('#fx-when'), {
layout(s) {
const r = relRect($('#spark-date'), s);
W4.map = { x: r.x, y: r.y, k: r.w / 400 };
if (!W4.trail) { W4.trail = mk(1); W4.tctx = W4.trail.getContext('2d'); }
W4.trail.width = s.c.width; W4.trail.height = s.c.height;
W4.tctx.setTransform(DPR, 0, 0, DPR, 0, 0);
W4.tctx.globalCompositeOperation = 'lighter';
W4.routes.forEach((_, i) => sdPaint(i, 0, W4.drawn[i]));
const rng = mulberry(41);
W4.stars = makeStars(700, s.w, s.h, rng);
W4.bok = makeBokeh(8, s.w, s.h, rng, [SPR.bokGold, SPR.bokBlue, SPR.bokIce]);
W4.emb = Array.from({ length: 64 }, () => ({ ri: Math.floor(rng() * Math.max(1, W4.routes.length)), d: rng(), v: rnd(.04, .12) * (rng() < .5 ? 1 : -1), ph: rng() * TAU }));
W4.cells = $$('.countdown div', whenSec).map((el) => layRect(el, s));
kickAt(W4.kick, $('#when-h'), s);
},
reveal(s) { W4.go = true; W4.t0 = s.t; },
frame(s, dt) {
const { ctx } = s, t = s.t;
clearBand(s);
ctx.globalCompositeOperation = 'lighter';
stepBokeh(ctx, W4.bok, s.w, s.h, t, dt, .8);
ornDraw(ctx, W4.kick, s, dt);
ctx.globalCompositeOperation = 'lighter';
const rt = s.t - W4.t0 - .25;
let head = null;
if (W4.go && W4.routes.length) {
W4.routes.forEach((r, i) => {
const sc = W4.sched[i], k = clamp((rt - sc.a) / (sc.b - sc.a), 0, 1);
const want = k > 0 ? Math.min(r.pts.length, Math.floor(k * (r.pts.length - 1)) + 1) : 0;
if (want > W4.drawn[i]) { sdPaint(i, W4.drawn[i], want, t); W4.drawn[i] = want; }
if (k > 0 && k < 1) head = sdPt(r.pts[want - 1]);
});
}
if (head) {
put(ctx, SPR.washAmber, head[0], head[1], 320, .42);
sparkle(head[0], head[1], Math.round(24 * Q));
if (Math.random() < dt * 5) W4.smoke.emit(head[0] + rnd(-4, 4), head[1] - 6, rnd(-8, 8), rnd(-22, -12), rnd(.3, .42), .99, -5, 0, 0);
}
if (W4.done && !reduce) {
if (t > W4.crk) {
W4.crk = t + rnd(.45, .95);
const r = W4.routes[Math.floor(Math.random() * W4.routes.length)], q = sdPt(r.pts[Math.floor(Math.random() * r.pts.length)]);
sparkle(q[0], q[1], 10, 60, 190);
put(ctx, SPR.glintGold, q[0], q[1], 26, .8);
}
}
PB.begin(s);
drawStars(W4.stars, t, Q);
for (let i = W4.sp.length - 1; i >= 0; i--) {
const p = W4.sp[i];
p.vy += 240 * dt; p.vx *= .985; p.vy *= .985;
p.x += p.vx * dt; p.y += p.vy * dt;
p.life -= dt;
if (p.life <= 0) {
if (p.gen < 2 && Math.random() < (p.gen ? .5 : .8)) {
const n = 2 + (Math.random() < .4 ? 1 : 0), a0 = Math.atan2(p.vy, p.vx), v0 = Math.hypot(p.vx, p.vy);
for (let j = 0; j < n; j++) { const a = a0 + rnd(-1.2, 1.2), v = v0 * rnd(.45, .75); W4.sp.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(.05, .14), gen: p.gen + 1 }); }
}
W4.sp[i] = W4.sp[W4.sp.length - 1]; W4.sp.pop();
continue;
}
const v = p.gen ? 150 : 255;
PB.dot(p.x, p.y, v, v * .9, v * .7);
}
if (W4.done && W4.routes.length) {
for (const m of W4.emb) {
const r = W4.routes[m.ri];
if (!reduce) { m.d += m.v * dt; if (m.d > 1) m.d -= 1; else if (m.d < 0) m.d += 1; }
const q = sdPt(r.pts[Math.floor(m.d * (r.pts.length - 1))]), v = (.5 + .5 * Math.sin(t * 6 + m.ph)) * 255;
PB.dot(q[0] + Math.sin(t * 3 + m.ph) * .8, q[1], v, v * .78, v * .42);
}
}
W4.tick.step(dt, (i) => { const l = W4.tick.life[i], v = l * 255; PB.dot(W4.tick.x[i], W4.tick.y[i], v, v * .85, v * .55); });
PB.flush(ctx);
ctx.globalCompositeOperation = 'lighter';
ctx.globalAlpha = .9 + .1 * Math.sin(t * 7);
ctx.drawImage(W4.trail, 0, 0, s.w, s.h);
ctx.globalAlpha = 1;
while (W4.hot.length && t - W4.hot[0][2] > .55) W4.hot.shift();
for (const [x, y, t0] of W4.hot) put(ctx, SPR.white, x, y, 10, (1 - (t - t0) / .55) * .5);
ctx.lineCap = 'round';
for (let gen = 0; gen < 3; gen++) {
ctx.beginPath();
for (const p of W4.sp) { if (p.gen !== gen) continue; ctx.moveTo(p.x - p.vx * .018, p.y - p.vy * .018); ctx.lineTo(p.x, p.y); }
ctx.strokeStyle = SPK_S[gen]; ctx.lineWidth = SPK_W[gen]; ctx.stroke();
}
if (head) {
put(ctx, SPR.amber, head[0], head[1], 56 + Math.random() * 16, .6);
put(ctx, SPR.white, head[0], head[1], 20 + Math.random() * 8, 1);
put(ctx, SPR.glintWhite, head[0], head[1], 44 + Math.random() * 20, .8);
}
W4.smoke.step(dt, (i) => { const l = W4.smoke.life[i]; put(ctx, SPR.smoke, W4.smoke.x[i], W4.smoke.y[i], 18 + (1 - l) * 70, l * .12); });
if (!W4.done && rt > W4.total * .72) { W4.done = true; whenSec.classList.add('is-done'); }
if (W4.done && rt > W4.total + .1) {
for (let k = 0; k < 3; k++) {
const r = W4.routes[Math.floor(Math.random() * W4.routes.length)], q = sdPt(r.pts[Math.floor(Math.random() * r.pts.length)]);
put(ctx, SPR.white, q[0], q[1], rnd(5, 11), rnd(.2, .8));
}
}
},
still(s) {
if (!W4.routes.length) return;
W4.routes.forEach((r, i) => { if (W4.drawn[i] < r.pts.length) { sdPaint(i, W4.drawn[i], r.pts.length); W4.drawn[i] = r.pts.length; } });
clearBand(s);
W4.kick.p = 1;
ornDraw(s.ctx, W4.kick, s, 0, true);
PB.begin(s); drawStars(W4.stars, 1, 1); PB.flush(s.ctx);
s.ctx.globalCompositeOperation = 'lighter';
s.ctx.drawImage(W4.trail, 0, 0, s.w, s.h);
W4.done = true; whenSec.classList.add('is-done');
},
});
const cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
const partyAt = Date.parse(body.dataset.dateIso || '');
const tickCd = () => {
let left = Math.floor((partyAt - Date.now()) / 1000);
if (!(left > 0)) left = 0;
const p2 = (n) => String(n).padStart(2, '0');
cd.d.textContent = String(Math.floor(left / 86400));
cd.h.textContent = p2(Math.floor((left % 86400) / 3600));
cd.m.textContent = p2(Math.floor((left % 3600) / 60));
cd.s.textContent = p2(left % 60);
const c = W4.cells[3];
if (c && W4.done && whenStage.vis && !reduce) for (let k = 0; k < 9; k++) W4.tick.emit(c.x + c.w * rnd(.3, .7), c.y + 2, rnd(-40, 40), rnd(-90, -30), rnd(1.3, 2.2), .97, 160, 0, 1);
};
tickCd();
setInterval(tickCd, 1000);
const progSec = $('#prog'), starItems = $$('.star-item', progSec);
const PG = { pts: [], lit: [], go: false, t0: 0, done: false, start: [0, 0], stars: null, mw: null, neb: [], chart: null, cc: [0, 0, 0], tail: Pool(1200), burst: Pool(600),
shoot: null, nextShoot: 1.5, pulse: -1, nextPulse: 2, kick: orn('side', 74), bok: [], prev: null };
const PG_SEG = .55, PG_IN = .75;
SPR.washViolet = wash(150, 110, 235);
SPR.washTeal = wash(80, 200, 215);
const pgWay = () => [PG.start, ...PG.pts];
const pgLight = (i, s) => {
if (PG.lit[i] != null) return;
PG.lit[i] = s.t;
starItems[i].classList.add('is-lit');
if (reduce) return;
const [x, y] = PG.pts[i];
for (let k = 0; k < 64; k++) { const a = (k / 64) * TAU, v = rnd(80, 96); PG.burst.emit(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(1.1, 1.4), .94, 0, 0, 1); }
for (let k = 0; k < 26; k++) { const a = Math.random() * TAU, v = rnd(20, 110); PG.burst.emit(x, y, Math.cos(a) * v, Math.sin(a) * v - 20, rnd(.7, 1.2), .96, 60, Math.random() < .5 ? 2 : 0, 1.3); }
};
const makeChart = (R) => {
const S = Math.ceil(R * 2 + 40), c = mk(Math.ceil(S * DPR)), x = c.getContext('2d'), o = S / 2;
x.scale(DPR, DPR);
x.translate(o, o);
x.strokeStyle = 'rgba(216,190,106,.3)'; x.lineWidth = .8;
x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke();
x.beginPath(); x.arc(0, 0, R * .9, 0, TAU); x.stroke();
x.lineWidth = .6;
for (let d = 0; d < 360; d += 2) {
const a = (d * Math.PI) / 180, l = d % 30 === 0 ? R * .1 : d % 10 === 0 ? R * .06 : R * .03;
x.strokeStyle = d % 10 === 0 ? 'rgba(216,190,106,.32)' : 'rgba(216,190,106,.2)';
x.beginPath(); x.moveTo(Math.cos(a) * R * .9, Math.sin(a) * R * .9); x.lineTo(Math.cos(a) * (R * .9 + l * .5), Math.sin(a) * (R * .9 + l * .5)); x.stroke();
}
x.fillStyle = 'rgba(241,227,160,.45)';
for (let d = 0; d < 360; d += 30) {
const a = (d * Math.PI) / 180, px = Math.cos(a) * R * 1.05, py = Math.sin(a) * R * 1.05;
x.save(); x.translate(px, py); x.rotate(a);
x.beginPath(); x.moveTo(-4, 0); x.lineTo(0, -2.2); x.lineTo(4, 0); x.lineTo(0, 2.2); x.closePath(); x.fill();
x.restore();
}
x.fillStyle = 'rgba(216,190,106,.32)';
for (let d = 0; d < 360; d += 4) { const a = (d * Math.PI) / 180; x.beginPath(); x.arc(Math.cos(a) * R * .62, Math.sin(a) * R * .62, .8, 0, TAU); x.fill(); }
x.strokeStyle = 'rgba(216,190,106,.16)'; x.lineWidth = .7; x.setLineDash([2, 5]);
for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; x.beginPath(); x.moveTo(Math.cos(a) * R * .12, Math.sin(a) * R * .12); x.lineTo(Math.cos(a) * R * .9, Math.sin(a) * R * .9); x.stroke(); }
x.setLineDash([]);
x.strokeStyle = 'rgba(216,190,106,.2)'; x.lineWidth = .7;
for (const rot of [.42, -.42, Math.PI / 2]) { x.save(); x.rotate(rot); x.beginPath(); x.ellipse(0, 0, R * .9, R * .32, 0, 0, TAU); x.stroke(); x.restore(); }
return { c, S };
};
const drawProg = (s, dt, still) => {
const { ctx } = s, t = s.t;
clearBand(s);
const W = pgWay();
let seg = -1, k = 1;
if (still) { PG.pts.forEach((_, i) => pgLight(i, s)); PG.done = true; }
else if (PG.go && !PG.done) {
const rt = s.t - PG.t0;
if (rt < PG_IN) { seg = 0; k = rt / PG_IN; } else { seg = 1 + Math.floor((rt - PG_IN) / PG_SEG); k = ((rt - PG_IN) % PG_SEG) / PG_SEG; }
for (let i = 0; i < Math.min(seg, PG.pts.length); i++) pgLight(i, s);
if (seg >= W.length - 1) { PG.done = true; pgLight(PG.pts.length - 1, s); }
}
const rv = still ? 1 : PG.go ? clamp((s.t - PG.t0) / 1.6, 0, 1) : 0;
ctx.globalCompositeOperation = 'lighter';
stepBokeh(ctx, PG.bok, s.w, s.h, t, dt, .8);
for (const n of PG.neb) put(ctx, n.spr, n.x, n.y, n.s, n.a * (.8 + .2 * Math.sin(t * .3 + n.ph)));
if (PG.chart) putRot(ctx, PG.chart.c, PG.cc[0], PG.cc[1], PG.chart.S, .85 * (.35 + .65 * rv), t * .012);
let cx = null, cy = null;
if (PG.go && !PG.done && seg >= 0 && seg < W.length - 1) {
const a = W[seg], b = W[seg + 1], e = seg === 0 ? out3(k) : inOut3(k);
cx = lerp(a[0], b[0], e); cy = lerp(a[1], b[1], e);
if (PG.prev && !reduce) {
const dx = cx - PG.prev[0], dy = cy - PG.prev[1], l = Math.hypot(dx, dy) || 1, n = Math.round(22 * Q);
for (let j = 0; j < n; j++) {
const sp = rnd(10, 70), side = rnd(-26, 26), f = Math.random();
PG.tail.emit(cx - (dx * f), cy - (dy * f), (-dx / l) * sp - (dy / l) * side, (-dy / l) * sp + (dx / l) * side, rnd(.75, 1.4), .965, 0, Math.random() < .65 ? 0 : 1, 1);
}
}
PG.prev = [cx, cy];
} else PG.prev = null;
PB.begin(s);
drawStars(PG.stars, t, Q);
const M = PG.mw, nm = Math.floor((M.length / 4) * Q);
for (let i = 0; i < nm; i++) {
const j = i * 4, v = M[j + 2] * (.82 + .18 * Math.sin(t * .8 + M[j + 3]));
PB.px(M[j], M[j + 1], v * .78, v * .86, v);
}
const reached = PG.lit.filter((v) => v != null).length;
const dots = (a, b, upto, al) => {
const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor(d / 6));
for (let j = 1; j < n * upto; j++) { const v = al * 255; PB.dot(lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n), v, v * .85, v * .55); }
};
for (let i = 1; i < reached; i++) dots(PG.pts[i - 1], PG.pts[i], 1, .42);
if (PG.go && !PG.done && seg >= 1 && seg < W.length - 1) dots(W[seg], W[seg + 1], inOut3(k), .42);
PG.tail.step(dt, (i) => { const l = PG.tail.life[i], c = PAL[PG.tail.col[i]], v = l * l * 1.1; PB.dot(PG.tail.x[i], PG.tail.y[i], c[0] * v, c[1] * v, c[2] * v); });
PG.burst.step(dt, (i) => { const l = PG.burst.life[i], c = PAL[PG.burst.col[i]], v = l * 1.2; PB.dot(PG.burst.x[i], PG.burst.y[i], c[0] * v, c[1] * v, c[2] * v); });
PB.flush(ctx);
ctx.globalCompositeOperation = 'lighter';
if (PG.done && reached > 1 && !reduce) {
if (PG.pulse < 0 && t > PG.nextPulse) PG.pulse = 0;
if (PG.pulse >= 0) {
PG.pulse += dt * 1.6;
const seg2 = Math.floor(PG.pulse), f = PG.pulse - seg2;
if (seg2 >= reached - 1) { PG.pulse = -1; PG.nextPulse = t + 4 + Math.random() * 3; }
else { const a = PG.pts[seg2], b = PG.pts[seg2 + 1]; put(ctx, SPR.gold, lerp(a[0], b[0], f), lerp(a[1], b[1], f), 16, .8); put(ctx, SPR.white, lerp(a[0], b[0], f), lerp(a[1], b[1], f), 5, 1); }
}
}
PG.pts.forEach(([x, y], i) => {
if (PG.lit[i] == null) { put(ctx, SPR.ice, x, y, 9, .5); put(ctx, SPR.glintIce, x, y, 16, .35 + .15 * Math.sin(t * 2 + i)); return; }
const age = still ? 9 : s.t - PG.lit[i], fl = Math.max(0, 1 - age / .8), br = .5 + .5 * Math.sin(t * 2 + i * 1.3);
put(ctx, SPR.washGold, x, y, 90 + fl * 120, .3 + fl * .4);
put(ctx, SPR.gold, x, y, 20 + 8 * br + fl * 50, .7 + fl * .3);
putRot(ctx, SPR.glintGold, x, y, 46 + 12 * br + fl * 80, .75 + fl * .25, Math.sin(t * .4 + i) * .2);
if (fl > 0) put(ctx, SPR.white, x, y, 160 * fl, fl * .5);
});
if (cx != null) {
put(ctx, SPR.washGold, cx, cy, 110, .45);
put(ctx, SPR.gold, cx, cy, 34, .65);
put(ctx, SPR.white, cx, cy, 14, 1);
put2(ctx, SPR.streakIce, cx, cy, 120, 7, .55);
}
if (!reduce && !still) {
if (!PG.shoot && t > PG.nextShoot) { const a = rnd(2.4, 2.75), v = rnd(380, 520); PG.shoot = { x: rnd(.3, 1.05) * s.w, y: rnd(.02, .55) * s.h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1 }; PG.nextShoot = t + rnd(3, 6.5); }
const sh = PG.shoot;
if (sh) {
sh.life -= dt / .75; sh.x += sh.vx * dt; sh.y += sh.vy * dt;
if (sh.life <= 0) PG.shoot = null;
else {
const a = Math.sin(Math.PI * sh.life), l = Math.hypot(sh.vx, sh.vy), tx = sh.x - (sh.vx / l) * 90, ty = sh.y - (sh.vy / l) * 90;
const g = ctx.createLinearGradient(sh.x, sh.y, tx, ty);
g.addColorStop(0, `rgba(235,242,255,${(.85 * a).toFixed(3)})`); g.addColorStop(1, 'rgba(150,198,248,0)');
ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(tx, ty); ctx.stroke();
put(ctx, SPR.white, sh.x, sh.y, 9, a);
}
}
}
ornDraw(ctx, PG.kick, s, dt);
};
makeStage($('#fx-prog'), {
layout(s) {
PG.pts = starItems.map((li) => { const r = layRect($('.star-pt', li), s); return [r.x + r.w / 2, r.y + r.h / 2]; });
const rng = mulberry(7), w = s.w, h = s.h;
PG.stars = makeStars(1500, w, h, rng);
PG.start = [PG.pts[0][0] - 110, Math.max(10, PG.pts[0][1] - 150)];
const A = [w * 1.08, h * .02], B = [-w * .08, h * .98], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
const mw = [];
for (let i = 0; i < 2800; i++) {
const u = rng(), wid = 34 + 20 * Math.sin(u * 7.1) + 10 * Math.sin(u * 19.3), off = gauss(rng) * wid * .55;
if (Math.abs(off - 6 * Math.sin(u * 11)) < 5 + 4 * Math.sin(u * 23) && rng() < .75) continue;
const b = (1 - Math.min(1, Math.abs(off) / (wid * 1.4))) * (.4 + .6 * rng()) * 150;
mw.push(A[0] + dx * u + nx * off, A[1] + dy * u + ny * off, b, rng() * TAU);
}
PG.mw = Float32Array.from(mw);
PG.neb = Array.from({ length: 10 }, (_, i) => { const u = (i + rng() * .6) / 10; return { x: A[0] + dx * u + nx * gauss(rng) * 14, y: A[1] + dy * u + ny * gauss(rng) * 14, s: 110 + rng() * 130, a: .05 + rng() * .07, ph: rng() * TAU, spr: [SPR.washIce, SPR.washViolet, SPR.washTeal, SPR.washIce][i % 4] }; });
const ys = PG.pts.map((p) => p[1]), cyy = (Math.min(...ys) + Math.max(...ys)) / 2;
PG.cc = [w / 2, cyy];
PG.chart = makeChart(Math.min(w * .44, 200));
PG.bok = makeBokeh(6, w, h, rng, [SPR.bokIce, SPR.bokBlue]);
kickAt(PG.kick, $('#prog-h'), s);
},
reveal(s) { PG.go = true; PG.t0 = s.t; },
frame: (s, dt) => drawProg(s, dt, false),
still: (s) => { PG.kick.p = 1; drawProg(s, 0, true); },
});
const whereSec = $('#where'), skyBox = $('#where-sky');
const V = { ridge: null, rim: null, far: null, edge: null, win: null, tower: null, glit: null, cars: [], trails: Pool(1500), snow: [], flakes: [], stars: null, moon: null, mx: 0, my: 0,
tip: [0, 0], star0: [0, 0], gy: 0, TH: 0, go: false, t0: 0, hit: null, trail: [], sparks: Pool(400), fw: makeFireworks(.5), nextFw: 0, kick: orn('side', 74) };
const BEAM = (() => {
const c = mk(80, 512), x = c.getContext('2d');
let g = x.createLinearGradient(0, 0, 80, 0);
g.addColorStop(0, 'rgba(190,215,255,0)'); g.addColorStop(.5, 'rgba(215,232,255,.6)'); g.addColorStop(1, 'rgba(190,215,255,0)');
x.fillStyle = g; x.beginPath(); x.moveTo(37, 512); x.lineTo(0, 0); x.lineTo(80, 0); x.lineTo(43, 512); x.closePath(); x.fill();
x.globalCompositeOperation = 'destination-in';
g = x.createLinearGradient(0, 512, 0, 0); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
x.fillStyle = g; x.fillRect(0, 0, 80, 512);
return c;
})();
const makeMoon = (R) => {
const S = Math.ceil(R * 2 + 4), c = mk(Math.ceil(S * DPR)), x = c.getContext('2d'), o = S / 2;
x.scale(DPR, DPR);
const g = x.createRadialGradient(o - R * .3, o - R * .2, R * .1, o, o, R);
g.addColorStop(0, '#FFFDF2'); g.addColorStop(1, '#E9DDB4');
x.fillStyle = g; x.beginPath(); x.arc(o, o, R, 0, TAU); x.fill();
x.globalCompositeOperation = 'destination-out';
x.beginPath(); x.arc(o + R * .42, o - R * .16, R * .9, 0, TAU); x.fill();
return { c, S };
};
const drawWhere = (s, dt, still) => {
const { ctx } = s, t = s.t, rt = V.go ? s.t - V.t0 : -1;
clearBand(s);
if (still) V.hit = s.t - 9;
const age = V.hit == null ? -1 : s.t - V.hit, front = age < 0 ? 2 : 1 - age / 1.3;
ctx.globalCompositeOperation = 'lighter';
put(ctx, SPR.washIce, V.mx, V.my, 150, .3);
if (V.moon) { ctx.globalAlpha = .95; ctx.drawImage(V.moon.c, V.mx - V.moon.S / 2, V.my - V.moon.S / 2, V.moon.S, V.moon.S); ctx.globalAlpha = 1; }
if (age > .9) {
const k = clamp((age - .9) / 1.2, 0, 1), sc = Math.min(V.TH * 1.6, V.tip[1] - 8) / 512;
for (const [ph, off] of [[0, -.1], [2.3, .12]]) {
const an = off + .5 * Math.sin(t * .33 + ph);
ctx.save(); ctx.translate(V.tip[0], V.tip[1] + 6); ctx.rotate(an);
ctx.globalAlpha = .3 * k; ctx.drawImage(BEAM, -40 * sc * .6, -512 * sc, 80 * sc * .6, 512 * sc);
ctx.restore();
}
ctx.globalAlpha = 1;
}
PB.begin(s);
drawStars(V.stars, t, Q);
const sh = Q;
let n = Math.floor((V.ridge.length / 4) * sh);
for (let i = 0; i < n; i++) { const j = i * 4, v = V.ridge[j + 2] * (.55 + .45 * Math.sin(t * 1.1 + V.ridge[j + 3])); PB.px(V.ridge[j], V.ridge[j + 1], v * .7, v * .85, v); }
for (let i = 0; i < V.rim.length; i += 2) { const v = 150 + 60 * Math.sin(t * 2 + i); PB.dot(V.rim[i], V.rim[i + 1], v * .75, v * .88, v); }
for (let i = 0; i < V.far.length; i += 2) PB.px(V.far[i], V.far[i + 1], 34, 50, 82);
for (let i = 0; i < V.edge.length; i += 2) PB.dot(V.edge[i], V.edge[i + 1], 70, 104, 150);
n = V.win.length / 5;
for (let i = 0; i < n; i++) {
const j = i * 5, on = Math.sin(t * .23 + V.win[j + 3]) > -.75 ? 1 : .15, v = (.6 + .4 * Math.sin(t * .9 + V.win[j + 4])) * on;
if (V.win[j + 2]) PB.dot(V.win[j], V.win[j + 1], 255 * v, 196 * v, 120 * v); else PB.dot(V.win[j], V.win[j + 1], 200 * v, 222 * v, 255 * v);
}
const T = V.tower;
for (let i = 0; i < T.length; i += 4) {
const x = T[i], y = T[i + 1], e = T[i + 2], hf = T[i + 3];
const lit = hf >= front, edgeGlow = age >= 0 && Math.abs(hf - front) < .05 ? 1 : 0;
const tw = .75 + .25 * Math.sin(t * 2.2 + i);
if (lit) { const v = (e ? 240 : 120) * tw + edgeGlow * 200; PB.dot(x, y, v, v * .85, v * .55); }
else { const v = (e ? 190 : 80) * tw; PB.dot(x, y, v * .7, v * .86, v); }
if (edgeGlow) PB.dot(x, y, 255, 255, 255);
}
n = Math.floor((V.glit.length / 3) * sh);
for (let i = 0; i < n; i++) { const j = i * 3, v = 200 * Math.max(0, Math.sin(t * 1.6 + V.glit[j + 2])) ** 3; if (v > 12) PB.px(V.glit[j], V.glit[j + 1], v * .8, v * .9, v); }
for (const c of V.cars) {
if (!reduce) { c.x += c.dir * c.v * dt; if (c.x < -20) c.x = s.w + 20; else if (c.x > s.w + 20) c.x = -20; }
if (!reduce && Math.random() < .9) V.trails.emit(c.x, c.y + rnd(-.4, .4), 0, 0, rnd(1.6, 2.2), 1, 0, c.dir > 0 ? 2 : 3, 1);
const cc = c.dir > 0 ? C.white : C.amber;
PB.dot(c.x, c.y, cc[0], cc[1], cc[2]);
}
V.trails.step(dt, (i) => { const c = PAL[V.trails.col[i]], v = V.trails.life[i] * .7; PB.dot(V.trails.x[i], V.trails.y[i], c[0] * v, c[1] * v, c[2] * v); });
stepSnow(ctx, V.snow, s.w, s.h, t, reduce ? 0 : dt, .5, true);
V.sparks.step(dt, (i) => { const v = V.sparks.life[i] * 255; PB.dot(V.sparks.x[i], V.sparks.y[i], v, v * .85, v * .55); });
if (age > 2.2 && !reduce) {
if (t > V.nextFw) {
V.nextFw = t + rnd(2.4, 4.6);
const x = rnd(.12, .88) * s.w;
V.fw.launch(x + rnd(-10, 10), V.gy - 10, x, V.skyTop + rnd(.06, .4) * V.skyH, ['peony', 'chrys', 'ring', 'ice', 'willow', 'strobe'][Math.floor(Math.random() * 6)]);
}
}
V.fw.step(ctx, dt, still);
PB.flush(ctx);
ctx.globalCompositeOperation = 'lighter';
if (rt >= .4 && V.hit == null) {
const k = clamp((rt - .4) / 1.15, 0, 1), e = k * k;
const x = lerp(V.star0[0], V.tip[0], e), y = lerp(V.star0[1], V.tip[1], e) - Math.sin(k * Math.PI) * 18;
V.trail.push([x, y]);
if (V.trail.length > 30) V.trail.shift();
V.trail.forEach(([tx, ty], i) => put(ctx, SPR.gold, tx, ty, 3 + i * .55, (i / V.trail.length) * .75));
put(ctx, SPR.washGold, x, y, 90, .5);
put(ctx, SPR.gold, x, y, 30, .7);
put(ctx, SPR.white, x, y, 12, 1);
put2(ctx, SPR.streakGold, x, y, 110, 7, .6);
if (k >= 1) {
V.hit = s.t;
for (let i = 0; i < 70; i++) { const a = Math.random() * TAU, v = rnd(40, 170); V.sparks.emit(V.tip[0], V.tip[1], Math.cos(a) * v, Math.sin(a) * v - 40, rnd(.7, 1.2), .97, 160, 0, 1); }
}
}
if (V.hit != null) {
put(ctx, SPR.washGold, V.tip[0], V.tip[1], 130, .45);
put(ctx, SPR.gold, V.tip[0], V.tip[1], 26 + 6 * Math.sin(t * 3), .9);
putRot(ctx, SPR.glintGold, V.tip[0], V.tip[1], 64 + 12 * Math.sin(t * 3), .8, t * .2);
if (age < .7) put(ctx, SPR.white, V.tip[0], V.tip[1], 160 * (1 - age / .7) + 20, 1 - age / .7);
for (let k2 = 0; k2 < 2; k2++) {
const ra = ((age + k2 * 1.1) % 2.2) / 2.2, rx = 10 + ra * 76, ry = 3 + ra * 24, a = (1 - ra) * .7;
for (let j = 0; j < 32; j++) { const an = (j / 32) * TAU; put(ctx, SPR.gold, V.tip[0] + Math.cos(an) * rx, V.tip[1] + Math.sin(an) * ry, 3.2, a); }
}
put2(ctx, SPR.washGold, V.tip[0] - 6, V.gy + 14, 34, 26, .35 * clamp(age, 0, 1));
}
stepSnow(ctx, V.flakes, s.w, s.h, t, reduce ? 0 : dt, .55);
ornDraw(ctx, V.kick, s, dt);
};
makeStage($('#fx-where'), {
layout(s) {
const r = layRect(skyBox, s), W = s.w, rng = mulberry(1219);
const gy = r.y + r.h - 16;
V.gy = gy; V.skyTop = r.y; V.skyH = r.h;
const ridgeY = (x) => { const u = x / W; return gy - r.h * (.3 + .1 * Math.sin(u * 5.2 + .4) + .06 * Math.sin(u * 13.7 + 1.1) + .03 * Math.sin(u * 31 + 2)); };
const rim = [], ridge = [];
for (let x = 0; x <= W; x += 2.2) rim.push(x, ridgeY(x));
for (let i = 0; i < 2600; i++) { const x = rng() * W, ry = ridgeY(x), f = Math.pow(rng(), 2.2), y = ry + f * (gy - ry); ridge.push(x, y, (1 - f * .85) * (70 + rng() * 120), rng() * TAU); }
V.rim = Float32Array.from(rim); V.ridge = Float32Array.from(ridge);
V.stars = makeStars(800, W, Math.max(40, r.y + r.h * .5), rng);
V.moon = makeMoon(13); V.mx = W * .83; V.my = r.y + 30;
const tx = W * .6, TW = clamp(W * .13, 42, 58), TH = r.h * .86;
V.TH = TH;
const far = [];
for (let x = -4; x < W;) {
const bw = 8 + rng() * 12, bh = 10 + rng() * r.h * .14;
for (let yy = gy; yy > gy - bh; yy -= 3.4) far.push(x, yy, x + bw, yy);
for (let xx = x; xx <= x + bw; xx += 3.4) far.push(xx, gy - bh);
x += bw + 1 + rng() * 3;
}
V.far = Float32Array.from(far);
const edge = [], win = [];
for (let x = -6; x < W;) {
const bw = 14 + rng() * 22;
if (x + bw > tx - TW * 1.5 && x < tx + TW * 1.1) { x = tx + TW * 1.1; continue; }
const near = 1 - Math.min(1, Math.abs(x + bw / 2 - tx) / (W * .55));
const bh = 22 + rng() * r.h * .18 + near * r.h * .26 * rng(), top = gy - bh;
const kind = rng() < .12 ? 'spire' : rng() < .15 ? 'roof' : 'flat';
for (let wy = top + 6; wy < gy - 4; wy += 5.5) for (let wx = x + 3.5; wx < x + bw - 2.5; wx += 4.6) if (rng() < .38) win.push(wx, wy, rng() < .55 ? 1 : 0, rng() * TAU, rng() * TAU);
for (let yy = gy; yy > top; yy -= 3.6) edge.push(x, yy, x + bw, yy);
if (kind === 'roof') { const peak = top - bw * .35; for (let u = 0; u <= 1; u += .1) edge.push(x + (u * bw) / 2, lerp(top, peak, u), x + bw - (u * bw) / 2, lerp(top, peak, u)); }
else for (let xx = x; xx <= x + bw; xx += 3.6) edge.push(xx, top);
if (kind === 'spire') for (let yy = top; yy > top - 22; yy -= 3) edge.push(x + bw / 2, yy);
x += bw + 2 + rng() * 5;
}
V.edge = Float32Array.from(edge); V.win = Float32Array.from(win);
const xr = tx + TW * .5, top = gy - TH, tw = [];
for (let u = 0; u <= 1.0001; u += 1 / 110) {
const y = lerp(gy, top, u);
tw.push(xr, y, 1, u, xr - TW * (1 - Math.pow(u, 1.7)), y, 1, u);
}
for (let y = gy - 6; y > top + 8; y -= 4.6) {
const u = (gy - y) / TH, xl = xr - TW * (1 - Math.pow(u, 1.7));
for (let xx = xl + 3.4; xx < xr - 1.5; xx += 3.8) tw.push(xx, y, 0, u);
}
for (let xx = xr - TW * 1.7; xx <= xr + TW * .6; xx += 3.4) tw.push(xx, gy - 16, 1, 16 / TH);
for (let yy = gy; yy > gy - 16; yy -= 3.4) tw.push(xr - TW * 1.7, yy, 1, (gy - yy) / TH, xr + TW * .6, yy, 1, (gy - yy) / TH);
V.tower = Float32Array.from(tw);
V.tip = [xr, top];
const glit = [];
for (let i = 0; i < 2000; i++) glit.push(rng() * W, gy + 2 + Math.pow(rng(), 1.5) * 16, rng() * TAU);
V.glit = Float32Array.from(glit);
V.cars = Array.from({ length: 18 }, (_, i) => ({ x: rng() * W, dir: i % 2 ? 1 : -1, v: 30 + rng() * 40, y: gy + (i % 2 ? 4.5 : 9.5) }));
V.snow = makeSnow(150, s.w, s.h, rng);
V.flakes = makeSnow(16, s.w, s.h, rng);
V.star0 = [W * .06, Math.max(8, r.y - 50)];
kickAt(V.kick, $('#where-h'), s);
},
reveal(s) { V.go = true; V.t0 = s.t; },
frame: (s, dt) => drawWhere(s, dt, false),
still: (s) => { V.kick.p = 1; drawWhere(s, 0, true); },
});
const dressSec = $('#dress'), baubleBox = $('#baubles'), dressNames = $$('.dress-names li');
const fib = (n) => Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + .5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
const sphereGrid = (rows, per, latMax = 1.36) => {
const out = [];
for (let i = 0; i < rows; i++) {
const la = -latMax / 2 + (latMax * i) / (rows - 1), n = Math.max(6, Math.round(per * Math.cos(la)));
for (let j = 0; j < n; j++) { const a = (j / n) * TAU; out.push([Math.cos(a) * Math.cos(la), Math.sin(la), Math.sin(a) * Math.cos(la)]); }
}
return out;
};
const meshPts = () => {
const out = [];
for (let i = 1; i < 8; i++) { const la = -Math.PI / 2 + (i * Math.PI) / 8; for (let j = 0; j < 70; j++) { const a = (j / 70) * TAU; out.push([Math.cos(a) * Math.cos(la), Math.sin(la), Math.sin(a) * Math.cos(la)]); } }
for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; for (let j = 1; j < 40; j++) { const la = -Math.PI / 2 + (j * Math.PI) / 40; out.push([Math.cos(a) * Math.cos(la), Math.sin(la), Math.sin(a) * Math.cos(la)]); } }
return out;
};
const BAUBLES = [
{ body: ['#4C70DC', '#081136'], pts: fib(1000), kind: 0, col: [150, 186, 255], spr: SPR.blue, glint: SPR.glintIce },
{ body: ['#EEF3FB', '#4A5468'], pts: sphereGrid(15, 30), kind: 1, col: [236, 242, 255], spr: SPR.silver, glint: SPR.glintWhite },
{ body: ['#5A4418', '#120C03'], pts: meshPts(), kind: 2, col: [255, 214, 130], spr: SPR.gold, glint: SPR.glintGold },
];
BAUBLES.forEach((b) => { const rng = mulberry(b.kind * 97 + 5); b.tw = Float32Array.from(b.pts, () => rng() * TAU); b.gb = Float32Array.from(b.pts, () => .45 + rng() * .55); });
const LX = -.5, LY = -.62, LZ = .6, LN = Math.hypot(LX, LY, LZ), HX = LX / LN, HY = LY / LN, HZ = LZ / LN + 1, HN = Math.hypot(HX, HY, HZ);
const BB = { list: [], bits: Pool(900), go: false, chain: [], bow: null, wave: 0 };
const bbCenter = (b) => [b.ax + Math.sin(b.th) * (b.L + b.R), b.ay + Math.cos(b.th) * (b.L + b.R)];
const makeBow = () => {
const S = 34, c = mk(Math.ceil(S * DPR)), x = c.getContext('2d');
x.scale(DPR, DPR); x.translate(S / 2, S / 2 - 3);
x.fillStyle = goldGrad(x, -8, 14); x.strokeStyle = 'rgba(90,66,20,.6)'; x.lineWidth = .6;
for (const sx of [1, -1]) {
x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(sx * 6, -9, sx * 15, -8, sx * 13, -1); x.bezierCurveTo(sx * 12, 3, sx * 5, 3, 0, 0); x.fill(); x.stroke();
x.beginPath(); x.moveTo(0, 1); x.bezierCurveTo(sx * 3, 6, sx * 5, 11, sx * 8, 15); x.lineTo(sx * 5, 15.5); x.bezierCurveTo(sx * 3, 11, sx * 1.5, 6, 0, 2); x.fill();
}
x.beginPath(); x.ellipse(0, 0, 2.6, 2.2, 0, 0, TAU); x.fill(); x.stroke();
return { c, S };
};
const drawDress = (s, dt, still) => {
const { ctx } = s, t = s.t;
clearBand(s);
ctx.globalCompositeOperation = 'lighter';
if (!reduce) BB.wave = (BB.wave + dt * 120) % (s.w + 400);
for (const [x, y] of BB.chain) {
const near = Math.max(0, 1 - Math.abs(x - (BB.wave - 200)) / 60);
put(ctx, SPR.gold, x, y, 6.5 + near * 4, .55 + near * .45);
put(ctx, SPR.white, x - .8, y - .9, 2.2, .7);
}
PB.begin(s);
BB.list.forEach((b, i) => {
if (!still && !reduce) {
const acc = -(1400 / (b.L + b.R)) * Math.sin(b.th) - 1.1 * b.om + .25 * Math.sin(t * .9 + i * 2);
b.om += acc * dt; b.th += b.om * dt;
b.sv *= Math.pow(.4, dt);
b.spin += dt * (.32 + b.sv);
}
const [cx, cy] = bbCenter(b), R = b.R;
const cs = Math.cos(-b.th), sn = Math.sin(-b.th), cf = Math.cos(b.spin), sf = Math.sin(b.spin);
ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
ctx.strokeStyle = 'rgba(216,190,106,.6)'; ctx.lineWidth = 1;
ctx.beginPath(); ctx.moveTo(b.ax, b.ay + 4); ctx.lineTo(b.ax + Math.sin(b.th) * b.L, b.ay + Math.cos(b.th) * b.L); ctx.stroke();
const gr = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .08, cx, cy, R);
gr.addColorStop(0, b.body[0]); gr.addColorStop(1, b.body[1]);
ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
ctx.save();
ctx.translate(cx, cy); ctx.rotate(-b.th);
const capW = R * .44, capH = R * .28, cg = ctx.createLinearGradient(-capW / 2, 0, capW / 2, 0);
cg.addColorStop(0, '#6E5820'); cg.addColorStop(.45, '#FFF2BE'); cg.addColorStop(.6, '#E8CF84'); cg.addColorStop(1, '#7E6628');
ctx.fillStyle = cg; ctx.fillRect(-capW / 2, -R - capH + 3, capW, capH);
ctx.strokeStyle = 'rgba(80,60,16,.55)'; ctx.lineWidth = .7;
for (let g = 1; g < 4; g++) { const gx = -capW / 2 + (capW * g) / 4; ctx.beginPath(); ctx.moveTo(gx, -R - capH + 4); ctx.lineTo(gx, -R + 2); ctx.stroke(); }
ctx.strokeStyle = '#E8D08A'; ctx.lineWidth = 1.2;
ctx.beginPath(); ctx.arc(0, -R - capH - 1, 3.2, 0, TAU); ctx.stroke();
ctx.restore();
const P = b.pts, col = b.col, nP = Math.floor(P.length * (.55 + .45 * Q));
for (let j = 0; j < nP; j++) {
const p = P[j], x1 = p[0] * cf + p[2] * sf, z1 = -p[0] * sf + p[2] * cf, y1 = p[1];
if (z1 <= .02) continue;
const nx = x1 * cs - y1 * sn, ny = x1 * sn + y1 * cs;
const dif = Math.max(0, (nx * LX + ny * LY + z1 * LZ) / LN), hv = Math.max(0, (nx * HX + ny * HY + z1 * HZ) / HN);
let v;
if (b.kind === 1) v = .1 + .35 * dif + 2.4 * Math.pow(hv, 60) + (Math.sin(t * 3 + b.tw[j] + b.spin * 4) > .97 ? 1.2 : 0);
else if (b.kind === 2) v = (.18 + .7 * dif + 1.6 * Math.pow(hv, 22)) * (.7 + .3 * Math.sin(t * 4 + b.tw[j]));
else v = (.08 + .55 * dif + 1.8 * Math.pow(hv, 18)) * b.gb[j] * (.35 + .65 * Math.abs(Math.sin(t * 2.6 + b.tw[j] + b.spin * 3)));
v *= .35 + .65 * Math.min(1, z1 * 2.4);
const X = cx + nx * R * .97, Y = cy + ny * R * .97;
PB.dot(X, Y, col[0] * v, col[1] * v, col[2] * v);
if (v > 1.5 && Math.random() < .25) b.flash = [X, Y];
}
ctx.globalCompositeOperation = 'lighter';
put(ctx, SPR.white, cx - R * .36, cy - R * .42, R * .9, .3);
ctx.globalCompositeOperation = 'source-over';
ctx.fillStyle = 'rgba(255,255,255,.5)';
ctx.beginPath(); ctx.ellipse(cx - R * .42, cy - R * .48, R * .17, R * .08, -.62, 0, TAU); ctx.fill();
ctx.globalCompositeOperation = 'lighter';
if (b.flash) { put(ctx, b.glint, b.flash[0], b.flash[1], 20, .9); b.flash = null; }
put(ctx, b.spr, cx, cy + R * 1.25, R * 1.6, .12);
});
if (!reduce && !still && Math.random() < dt * 6) {
const b = BB.list[Math.floor(Math.random() * BB.list.length)];
if (b) { const [cx, cy] = bbCenter(b); BB.bits.emit(cx + rnd(-b.R * .5, b.R * .5), cy + b.R * .9, rnd(-8, 8), rnd(4, 18), rnd(.25, .4), .99, 12, b.kind === 0 ? 1 : b.kind === 1 ? 2 : 0, 1); }
}
BB.bits.step(dt, (i) => { const c = PAL[BB.bits.col[i]], v = BB.bits.life[i] * (.4 + .6 * Math.abs(Math.sin(t * 14 + BB.bits.ph[i]))) * 1.2; PB.dot(BB.bits.x[i], BB.bits.y[i], c[0] * v, c[1] * v, c[2] * v); });
PB.flush(ctx);
if (BB.bow) for (const b of BB.list) ctx.drawImage(BB.bow.c, b.ax - BB.bow.S / 2, b.ay - BB.bow.S / 2 + 2, BB.bow.S, BB.bow.S);
ornDraw(ctx, BB.kick, s, dt);
};
BB.kick = orn('side', 74);
const dressStage = makeStage($('#fx-dress'), {
layout(s) {
const r = layRect(baubleBox, s), R0 = clamp(s.w * .085, 28, 40);
const xs = dressNames.map((li) => { const q = layRect(li, s); return q.x + q.w / 2; });
BB.list = BAUBLES.map((b, i) => {
const prev = BB.list[i], R = i === 1 ? R0 * 1.12 : R0;
return { ...b, ax: xs[i], ay: r.y + 8, L: [50, 80, 61][i] * (r.h / 236), R, th: prev ? prev.th : 0, om: prev ? prev.om : 0, spin: prev ? prev.spin : i * 2, sv: 0, flash: null };
});
const anchors = [[-12, r.y + 2], ...xs.map((x) => [x, r.y + 8]), [s.w + 12, r.y + 2]];
BB.chain = [];
for (let k = 0; k < anchors.length - 1; k++) {
const [x0, y0] = anchors[k], [x1, y1] = anchors[k + 1], d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(d / 6.5)), sag = Math.min(26, d * .16);
for (let j = 1; j < n; j++) { const u = j / n; BB.chain.push([lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(Math.PI * u) * sag]); }
}
BB.bow = makeBow();
kickAt(BB.kick, $('#dress-h'), s);
},
reveal() { [.2, -.16, .18].forEach((th, i) => { if (BB.list[i]) { BB.list[i].th = th; BB.list[i].om = 0; } }); },
frame: (s, dt) => drawDress(s, dt, false),
still: (s) => { BB.kick.p = 1; drawDress(s, 0, true); },
});
dressSec.addEventListener('pointerdown', (e) => {
const s = dressStage;
if (reduce || !s.ready) return;
const c = s.c.getBoundingClientRect(), x = e.clientX - c.left, y = e.clientY - c.top;
for (const b of BB.list) {
const [cx, cy] = bbCenter(b);
if (Math.hypot(x - cx, y - cy) > b.R * 1.3) continue;
b.om = clamp(b.om + (x < cx ? 1 : -1) * .75, -.9, .9);
b.sv = Math.min(6, b.sv + 3.5);
for (let i = 0; i < 120; i++) {
const a = Math.random() * TAU, v = rnd(40, 160), sw = rnd(20, 60);
BB.bits.emit(cx + Math.cos(a) * b.R, cy + Math.sin(a) * b.R, Math.cos(a) * v - Math.sin(a) * sw, Math.sin(a) * v + Math.cos(a) * sw, rnd(.55, 1), .97, 50, b.kind === 0 ? (i % 2 ? 4 : 2) : b.kind === 1 ? (i % 2 ? 5 : 2) : (i % 2 ? 0 : 2), 1);
}
kick();
break;
}
});
{
const isIn = (sec) => () => sec.classList.contains('is-in');
MG.word($('.when-time'), () => W4.done, .6);
$$('.countdown b', whenSec).forEach((el) => MG.word(el, () => W4.done, .25, SPR.glintWhite));
starItems.forEach((li) => MG.word($('.st-text b', li), () => li.classList.contains('is-lit'), .3));
MG.word($('.venue'), isIn(whereSec), .7);
}
