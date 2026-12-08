'use strict';
const rsvpSec = $('#rsvp'), doneCard = $('#rsvp-done'), glassEl = $('.glass', rsvpSec);
const roundRectPath = (ctx, x, y, w, h, r) => {
ctx.moveTo(x + r, y);
ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
ctx.closePath();
};
const RS = { snow: [], flakes: [], bok: [], fw: makeFireworks(.85), conf: [], bits: Pool(500), kick: orn('side', 74), stars: null, run: 0, fire: [], nextFire: 0 };
const rrPoint = (x, y, w, h, r, d) => {
const sw = w - 2 * r, sh = h - 2 * r, q = (Math.PI * r) / 2, P = 2 * (sw + sh) + 4 * q;
d = ((d % P) + P) % P;
const segs = [[sw, (u) => [x + r + u, y]], [q, (u) => { const a = -Math.PI / 2 + (u / q) * Math.PI / 2; return [x + w - r + Math.cos(a) * r, y + r + Math.sin(a) * r]; }],
[sh, (u) => [x + w, y + r + u]], [q, (u) => { const a = (u / q) * Math.PI / 2; return [x + w - r + Math.cos(a) * r, y + h - r + Math.sin(a) * r]; }],
[sw, (u) => [x + w - r - u, y + h]], [q, (u) => { const a = Math.PI / 2 + (u / q) * Math.PI / 2; return [x + r + Math.cos(a) * r, y + h - r + Math.sin(a) * r]; }],
[sh, (u) => [x, y + h - r - u]], [q, (u) => { const a = Math.PI + (u / q) * Math.PI / 2; return [x + r + Math.cos(a) * r, y + r + Math.sin(a) * r]; }]];
for (const [L, f] of segs) { if (d <= L) return f(d); d -= L; }
return [x + r, y];
};
const rsvpStage = makeStage($('#fx-rsvp'), {
layout(s) {
const rng = mulberry(9);
RS.snow = makeSnow(220, s.w, s.h, rng);
RS.flakes = makeSnow(22, s.w, s.h, rng);
RS.bok = makeBokeh(7, s.w, s.h, rng, [SPR.bokIce, SPR.bokBlue, SPR.bokGold]);
RS.stars = makeStars(500, s.w, s.h, rng);
kickAt(RS.kick, $('#rsvp-h'), s);
},
frame(s, dt) {
const { ctx } = s, t = s.t;
clearBand(s);
ctx.globalCompositeOperation = 'lighter';
stepBokeh(ctx, RS.bok, s.w, s.h, t, dt, .9);
ornDraw(ctx, RS.kick, s, dt);
PB.begin(s);
drawStars(RS.stars, t, Q);
stepSnow(ctx, RS.snow, s.w, s.h, t, dt, .7, true);
RS.bits.step(dt, (i) => { const c = PAL[RS.bits.col[i]], v = RS.bits.life[i] * (.4 + .6 * Math.abs(Math.sin(t * 16 + RS.bits.ph[i]))) * 1.2; PB.dot(RS.bits.x[i], RS.bits.y[i], c[0] * v, c[1] * v, c[2] * v); });
RS.fw.step(ctx, dt);
PB.flush(ctx);
const g = relRect(glassEl, s), ox = g.x - 8, oy = g.y - 8, ow = g.w + 16, oh = g.h + 16, R = 29;
ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1;
ctx.beginPath(); roundRectPath(ctx, ox, oy, ow, oh, R); ctx.strokeStyle = 'rgba(190,220,255,.4)'; ctx.lineWidth = 1; ctx.stroke();
ctx.beginPath(); roundRectPath(ctx, g.x - 3.5, g.y - 3.5, g.w + 7, g.h + 7, 25); ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = .6; ctx.stroke();
ctx.strokeStyle = 'rgba(220,236,255,.32)'; ctx.lineWidth = .7;
ctx.beginPath();
for (const [cx, cy, a0] of [[ox + R, oy + R, Math.PI], [ox + ow - R, oy + R, -Math.PI / 2], [ox + ow - R, oy + oh - R, 0], [ox + R, oy + oh - R, Math.PI / 2]]) {
for (const f of [.2, .5, .8]) { const a = a0 + f * Math.PI / 2; ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.lineTo(cx + Math.cos(a) * (R - 4.5), cy + Math.sin(a) * (R - 4.5)); }
}
ctx.stroke();
const P = 2 * (ow + oh) - 8 * R + TAU * R;
if (!reduce) RS.run = (RS.run + dt * 130) % P;
for (let k = 0; k < 10; k++) {
const [px, py] = rrPoint(ox, oy, ow, oh, R, RS.run - k * 6);
put(ctx, k ? SPR.ice : SPR.white, px, py, k ? 12 - k : 9, k ? .6 - k * .05 : 1);
}
if (!reduce && t > RS.nextFire) { RS.nextFire = t + rnd(.25, .6); RS.fire.push({ d: Math.random() * P, life: 0 }); }
for (let i = RS.fire.length - 1; i >= 0; i--) {
const f = RS.fire[i];
f.life += dt / .8;
if (f.life >= 1) { RS.fire.splice(i, 1); continue; }
const [px, py] = rrPoint(ox, oy, ow, oh, R, f.d), a = Math.sin(Math.PI * f.life), sz = 22 * a;
put(ctx, SPR.glintR, px - 1.8, py, sz, a * .8); put(ctx, SPR.glintG, px, py, sz, a * .8); put(ctx, SPR.glintB, px + 1.8, py, sz, a * .8);
}
stepSnow(ctx, RS.flakes, s.w, s.h, t, dt, .6);
ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
for (let i = RS.conf.length - 1; i >= 0; i--) {
const q = RS.conf[i];
q.vy += 60 * dt; q.vx *= .99; q.vy *= .975;
q.x += (q.vx + Math.sin(t * 2.6 + q.ph) * 16) * dt; q.y += q.vy * dt; q.rot += q.vr * dt; q.fl += q.vf * dt;
if (q.y > s.h + 20) { RS.conf.splice(i, 1); continue; }
const cf = Math.cos(q.fl), hx = (q.w / 2) * cf, hy = q.h / 2, cr = Math.cos(q.rot), sr = Math.sin(q.rot);
ctx.fillStyle = CONF[q.c][Math.min(7, Math.floor(Math.abs(cf) * 8))];
ctx.beginPath();
ctx.moveTo(q.x + hx * cr - hy * sr, q.y + hx * sr + hy * cr); ctx.lineTo(q.x - hx * cr - hy * sr, q.y - hx * sr + hy * cr);
ctx.lineTo(q.x - hx * cr + hy * sr, q.y - hx * sr - hy * cr); ctx.lineTo(q.x + hx * cr + hy * sr, q.y + hx * sr - hy * cr);
ctx.closePath(); ctx.fill();
}
},
still(s) {
clearBand(s);
RS.kick.p = 1;
ornDraw(s.ctx, RS.kick, s, 0, true);
PB.begin(s); drawStars(RS.stars, 1, 1); stepSnow(s.ctx, RS.snow, s.w, s.h, 0, 0, .7, true); PB.flush(s.ctx);
},
});
$$('input[name="attendance"]', rsvpSec).forEach((inp) => inp.addEventListener('change', () => {
if (reduce || !rsvpStage.ready) return;
const r = relRect(inp, rsvpStage), x = r.x + r.w / 2, y = r.y + r.h / 2;
for (let i = 0; i < 36; i++) { const a = Math.random() * TAU, v = rnd(30, 120); RS.bits.emit(x, y, Math.cos(a) * v, Math.sin(a) * v - 20, rnd(.7, 1.2), .95, 60, i % 3 ? 0 : 2, 1); }
kick();
}));
const celebrate = () => {
if (reduce || !rsvpStage.ready) return;
[.22, .78, .5].forEach((fx, i) => setTimeout(() => {
const g = relRect(glassEl, rsvpStage);
const x = g.x + g.w * fx;
RS.fw.launch(x + rnd(-14, 14), g.y + 30, x, Math.max(24, g.y - rnd(30, 90)), FW_TYPES[Math.floor(Math.random() * FW_TYPES.length)]);
kick();
}, 350 + i * 420));
setTimeout(() => {
const g = relRect(glassEl, rsvpStage);
for (let i = 0; i < 120; i++) RS.conf.push({ x: g.x + Math.random() * g.w, y: g.y - rnd(20, 260), vx: rnd(-20, 20), vy: rnd(0, 40), rot: rnd(0, TAU), vr: rnd(-6, 6), fl: rnd(0, TAU), vf: rnd(5, 11), w: rnd(4, 7), h: rnd(7, 11), c: Math.random() < .55 ? 0 : Math.random() < .6 ? 1 : 2, ph: rnd(0, TAU) });
kick();
}, 900);
};
let doneWasHidden = doneCard.hidden;
new MutationObserver(() => {
const shown = !doneCard.hidden;
if (shown && doneWasHidden) {
const fresh = $('[data-rsvp-fresh]', doneCard), yes = $('[data-rsvp-if="yes"]', doneCard);
if (fresh && !fresh.hidden && yes && !yes.hidden) celebrate();
}
doneWasHidden = !shown;
}).observe(doneCard, { attributes: true, attributeFilter: ['hidden', 'style'] });
const flakeSpec = (seed) => {
const rng = mulberry(seed), n = 2 + Math.floor(rng() * 3);
const br = Array.from({ length: n }, () => ({ at: .2 + rng() * .6, len: .14 + rng() * .3, ang: ((46 + rng() * 22) * Math.PI) / 180, sub: rng() < .45 }))
.sort((a, b) => a.at - b.at);
return { br, tip: Math.floor(rng() * 3), core: rng() < .55, coreR: .1 + rng() * .12, seed };
};
const flakeSegs = (spec, R) => {
const out = [];
for (let k = 0; k < 6; k++) {
const a = (k * Math.PI) / 3 - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
const P = (u, v) => [ca * u - sa * v, sa * u + ca * v];
out.push([...P(0, 0), ...P(R, 0)]);
for (const b of spec.br) {
const u0 = b.at * R, l = b.len * R;
for (const sg of [1, -1]) {
const ex = u0 + Math.cos(b.ang) * l, ey = sg * Math.sin(b.ang) * l;
out.push([...P(u0, 0), ...P(ex, ey)]);
if (b.sub) { const mx = u0 + Math.cos(b.ang) * l * .55, my = sg * Math.sin(b.ang) * l * .55; out.push([...P(mx, my), ...P(mx + l * .32, my)]); }
}
}
}
return out;
};
const drawFlake = (ctx, spec, cx, cy, R, p) => {
const arm = R * out3(clamp(p / .7, 0, 1));
const path = () => {
ctx.beginPath();
for (let k = 0; k < 6; k++) {
const a = (k * Math.PI) / 3 - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
const mv = (u, v) => ctx.moveTo(cx + ca * u - sa * v, cy + sa * u + ca * v);
const ln = (u, v) => ctx.lineTo(cx + ca * u - sa * v, cy + sa * u + ca * v);
mv(0, 0); ln(arm, 0);
for (const b of spec.br) {
const g = clamp((p - b.at * .7) / .3, 0, 1);
if (g <= 0) continue;
const u0 = b.at * R, l = b.len * R * out3(g);
for (const sg of [1, -1]) {
const ex = u0 + Math.cos(b.ang) * l, ey = sg * Math.sin(b.ang) * l;
mv(u0, 0); ln(ex, ey);
if (b.sub && g > .6) { const mx = u0 + Math.cos(b.ang) * l * .55, my = sg * Math.sin(b.ang) * l * .55; mv(mx, my); ln(mx + l * .32, my); }
}
}
if (p > .85) {
const tl = (R * .13 * (p - .85)) / .15;
if (spec.tip === 0) for (const sg of [1, -1]) { mv(arm, 0); ln(arm - tl * .8, sg * tl * .6); }
else if (spec.tip === 1) { mv(arm - tl, -tl * .5); ln(arm - tl, tl * .5); }
}
}
if (spec.core) {
const cr = spec.coreR * R * clamp(p / .5, 0, 1);
for (let k = 0; k <= 6; k++) {
const a = (k * Math.PI) / 3 - Math.PI / 3, x = cx + Math.cos(a) * cr, y = cy + Math.sin(a) * cr;
if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
}
}
};
ctx.save();
ctx.globalAlpha = 1;
ctx.globalCompositeOperation = 'lighter';
ctx.lineCap = 'round'; ctx.lineJoin = 'round';
path();
ctx.strokeStyle = 'rgba(120,175,240,.22)'; ctx.lineWidth = Math.max(3, R * .09); ctx.stroke();
ctx.strokeStyle = 'rgba(190,220,255,.5)'; ctx.lineWidth = Math.max(1.6, R * .04); ctx.stroke();
ctx.strokeStyle = 'rgba(245,250,255,.95)'; ctx.lineWidth = Math.max(.8, R * .014); ctx.stroke();
put(ctx, SPR.ice, cx, cy, R * .9 * p, .35 * p);
if (p > .9) {
const rng = mulberry((spec.seed || 1) ^ 0x5bd1e995), segs = flakeSegs(spec, R), g = (p - .9) * 10;
for (let k = 0; k < 54; k++) {
const sg = segs[Math.floor(rng() * segs.length)], u = rng();
put(ctx, SPR.white, cx + lerp(sg[0], sg[2], u), cy + lerp(sg[1], sg[3], u), Math.max(2, R * .045), (.35 + rng() * .6) * g);
}
for (let k = 0; k < 2; k++) { const a = (Math.floor(rng() * 6) * Math.PI) / 3 - Math.PI / 2; put(ctx, SPR.glintWhite, cx + Math.cos(a) * R, cy + Math.sin(a) * R, R * .45, .85 * g); }
}
ctx.restore();
};
const wishSeed = (w) => fnv1a(`${w.name}|${w.message}`);
const FLAKE = 112;
const flakeOn = (cv, p) => {
if (cv.width !== FLAKE * DPR) { cv.width = cv.height = FLAKE * DPR; }
const c = cv.getContext('2d');
c.setTransform(DPR, 0, 0, DPR, 0, 0);
c.clearRect(0, 0, FLAKE, FLAKE);
drawFlake(c, flakeSpec(Number(cv.dataset.seed)), FLAKE / 2, FLAKE / 2, FLAKE * .44, p);
};
let flakeRaf = 0;
const growFlake = (cv) => {
cancelAnimationFrame(flakeRaf);
if (!cv) return;
if (reduce) { flakeOn(cv, 1); return; }
const t0 = performance.now();
const step = (now) => { const p = Math.min(1, (now - t0) / 1600); flakeOn(cv, p); if (p < 1) flakeRaf = requestAnimationFrame(step); };
flakeRaf = requestAnimationFrame(step);
};
const WS = { snow: [], flakes: [], bok: [], kick: orn('side', 74) };
const drawWishes = (s, dt) => {
const { ctx } = s, t = s.t;
clearBand(s);
ctx.globalCompositeOperation = 'lighter';
stepBokeh(ctx, WS.bok, s.w, s.h, t, dt, .9);
ornDraw(ctx, WS.kick, s, dt);
PB.begin(s);
stepSnow(ctx, WS.snow, s.w, s.h, t, dt, .75, true);
for (const f of WS.flakes) {
if (!reduce) { f.y += f.vy * dt; f.rot += f.vr * dt; if (f.y > s.h + f.R) { f.y = -f.R; f.x = Math.random() * s.w; } }
const cr = Math.cos(f.rot), sr = Math.sin(f.rot), P = f.pts;
for (let i = 0; i < P.length; i += 3) {
const x = P[i], y = P[i + 1], v = f.a * (.45 + .55 * Math.abs(Math.sin(t * 2.2 + P[i + 2]))) * 210;
PB.dot(f.x + x * cr - y * sr, f.y + x * sr + y * cr, v * .8, v * .9, v);
}
}
PB.flush(ctx);
for (const f of WS.flakes) {
put(ctx, SPR.washIce, f.x, f.y, f.R * 2.2, f.a * .25);
if (Math.sin(t * .9 + f.ph) > .985) { const a = f.rot + Math.floor(f.ph * 3) * Math.PI / 3; put(ctx, SPR.glintWhite, f.x + Math.cos(a) * f.R, f.y + Math.sin(a) * f.R, 22, f.a); }
}
};
makeStage($('#fx-wishes'), {
layout(s) {
const rng = mulberry(10);
WS.snow = makeSnow(200, s.w, s.h, rng);
WS.bok = makeBokeh(7, s.w, s.h, rng, [SPR.bokIce, SPR.bokBlue, SPR.bokGold]);
WS.flakes = Array.from({ length: 6 }, (_, i) => {
const R = 38 + rng() * 52, spec = flakeSpec(1000 + i * 77), pts = [];
for (const sg of flakeSegs(spec, R)) { const l = Math.hypot(sg[2] - sg[0], sg[3] - sg[1]), n = Math.max(1, Math.round(l / 2.4)); for (let j = 0; j <= n; j++) pts.push(lerp(sg[0], sg[2], j / n), lerp(sg[1], sg[3], j / n), rng() * TAU); }
return { x: (i % 2 ? .78 : .2) * s.w + (rng() - .5) * 60, y: rng() * s.h, R, rot: rng() * TAU, vr: (rng() - .5) * .3, vy: 5 + rng() * 9, a: .3 + rng() * .45, ph: rng() * TAU, pts: Float32Array.from(pts) };
});
kickAt(WS.kick, $('#wish-h'), s);
},
frame: drawWishes,
still(s) { WS.kick.p = 1; drawWishes(s, 0); },
});
const openDlg = (d) => { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); };
const closeDlg = (d) => { if (d.close) d.close(); else { d.removeAttribute('open'); d.dispatchEvent(new Event('close')); } };
(() => {
const wallEl = $('#wishes-carousel'), stageEl = $('#wishes-stage');
const prevB = $('#wish-prev'), nextB = $('#wish-next'), dotsEl = $('#wishes-dots');
const dialog = $('#wish-dialog'), viewer = $('#wish-viewer');
let wishes = [], curW = 0, timer = 0, onScreen = false, hover = false, swiped = false;
const esc = (s) => { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
const cardHTML = (w) => {
const src = w.has_photo ? `${BASE}/api/wish/${w.id}/photo` : (w._localPhoto || '');
return `<figure class="wish-card"><canvas class="wish-flake" data-seed="${wishSeed(w)}" aria-hidden="true"></canvas>`
+ `${src ? `<img class="wish-card-img" src="${src}" alt="">` : ''}`
+ `<blockquote class="wish-card-msg"><span>${esc(w.message)}</span></blockquote>`
+ `<figcaption class="wish-card-name">${esc(w.name)}</figcaption>`
+ '<span class="wish-card-more" aria-hidden="true">Бүтэн унших ›</span></figure>';
};
const markLong = () => {
for (const m of stageEl.querySelectorAll('.wish-card-msg')) m.parentNode.classList.toggle('is-long', m.scrollHeight > m.clientHeight + 2);
};
const show = (i) => {
if (!wishes.length) return;
curW = ((i % wishes.length) + wishes.length) % wishes.length;
[...stageEl.children].forEach((s, k) => s.classList.toggle('is-active', k === curW));
if (wishes.length > 8) dotsEl.textContent = `${curW + 1} / ${wishes.length}`;
else [...dotsEl.children].forEach((d, k) => d.classList.toggle('is-active', k === curW));
growFlake($('.wish-flake', stageEl.children[curW]));
};
const stop = () => { clearInterval(timer); timer = 0; };
const start = () => {
stop();
if (onScreen && !hover && !reduce && wishes.length > 1 && !dialog.hasAttribute('open') && !viewer.hasAttribute('open')) timer = setInterval(() => show(curW + 1), 6500);
};
const render = () => {
stop();
dotsEl.replaceChildren();
if (!wishes.length) {
stageEl.innerHTML = '<p class="wishes-empty">Хамгийн түрүүнд сэтгэлийн үгээ үлдээгээрэй</p>';
prevB.hidden = nextB.hidden = true;
return;
}
stageEl.innerHTML = wishes.map((w) => `<div class="wish-slide">${cardHTML(w)}</div>`).join('');
for (const cv of stageEl.querySelectorAll('.wish-flake')) flakeOn(cv, 1);
for (const img of stageEl.querySelectorAll('img')) img.addEventListener('load', markLong, { once: true });
prevB.hidden = nextB.hidden = wishes.length < 2;
if (wishes.length > 1 && wishes.length <= 8) {
for (let i = 0; i < wishes.length; i++) { const d = document.createElement('span'); d.className = 'wishes-dot'; dotsEl.append(d); }
}
show(0);
markLong();
start();
};
fetch(`${BASE}/api/wishes`)
.then((r) => r.json())
.then((d) => { wishes = Array.isArray(d.wishes) ? d.wishes : []; render(); })
.catch(() => { wishes = []; render(); });
if ('IntersectionObserver' in window) {
new IntersectionObserver((es) => {
onScreen = es[0].isIntersecting;
if (onScreen) { markLong(); show(curW); start(); } else stop();
}, { threshold: .3 }).observe(wallEl);
}
prevB.addEventListener('click', () => { show(curW - 1); start(); });
nextB.addEventListener('click', () => { show(curW + 1); start(); });
wallEl.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; stop(); } });
wallEl.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hover = false; start(); } });
addEventListener('resize', markLong);
let tx = 0, ty = 0;
stageEl.addEventListener('touchstart', (e) => { if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } }, { passive: true });
stageEl.addEventListener('touchend', (e) => {
const t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
if (wishes.length < 2 || Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
swiped = true;
setTimeout(() => { swiped = false; }, 400);
show(curW + (dx < 0 ? 1 : -1));
start();
}, { passive: true });
const vStage = $('#wish-viewer-stage'), vPrev = $('#wish-viewer-prev'), vNext = $('#wish-viewer-next'), vCount = $('#wish-viewer-count');
let vCur = 0;
const renderViewer = () => {
vCur = ((vCur % wishes.length) + wishes.length) % wishes.length;
vStage.innerHTML = cardHTML(wishes[vCur]);
const cv = $('.wish-flake', vStage);
if (cv) flakeOn(cv, 1);
vCount.textContent = `${vCur + 1} / ${wishes.length}`;
vPrev.hidden = vNext.hidden = wishes.length < 2;
};
vPrev.addEventListener('click', () => { vCur -= 1; renderViewer(); });
vNext.addEventListener('click', () => { vCur += 1; renderViewer(); });
$('#wish-viewer-close').addEventListener('click', () => closeDlg(viewer));
viewer.addEventListener('click', (e) => { if (e.target === viewer) closeDlg(viewer); });
viewer.addEventListener('keydown', (e) => {
if (e.key === 'ArrowLeft') { vCur -= 1; renderViewer(); }
else if (e.key === 'ArrowRight') { vCur += 1; renderViewer(); }
});
let vx = 0, vy = 0;
vStage.addEventListener('touchstart', (e) => { if (e.touches.length === 1) { vx = e.touches[0].clientX; vy = e.touches[0].clientY; } }, { passive: true });
vStage.addEventListener('touchend', (e) => {
const t = e.changedTouches[0], dx = t.clientX - vx, dy = t.clientY - vy;
if (wishes.length < 2 || Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
vCur += dx < 0 ? 1 : -1;
renderViewer();
}, { passive: true });
viewer.addEventListener('close', () => { show(vCur); start(); });
const form = $('#wish-form');
const fileInput = $('#wish-file'), photoAdd = $('#wish-photo-add'), photoPrev = $('#wish-photo-prev'), photoImg = $('#wish-photo-img');
const sendB = $('#wish-send'), spinner = sendB.querySelector('.btn-spinner'), msg = $('#wish-msg');
const result = $('#wish-result'), mount = $('#wish-card-mount'), dlB = $('#wish-download'), shareB = $('#wish-share');
const T = {
need: 'Нэр болон сэтгэлийн үгээ бичнэ үү',
ok: 'Баярлалаа! Сэтгэлийн үг хүлээн авлаа',
tooMany: 'Хэт олон удаа илгээгдлээ. Дараа дахин оролдоно уу.',
err: 'Алдаа гарлаа. Дахин оролдоно уу.',
net: 'Сервертэй холбогдсонгүй. Дахин оролдоно уу.',
badPhoto: 'Зураг тохирохгүй байна. Өөр зураг сонгоно уу.',
photoBig: 'Зураг хэт том байна. Багасгаж үзнэ үү.',
};
let photoData = null, lastCanvas = null;
const say = (cls, text) => { msg.className = 'form-msg' + (cls ? ' ' + cls : ''); msg.textContent = text || ''; };
const openForm = () => { say(); stop(); openDlg(dialog); };
const openViewer = () => {
if (swiped) return;
if (!wishes.length) { openForm(); return; }
stop();
vCur = curW;
renderViewer();
openDlg(viewer);
};
stageEl.setAttribute('role', 'button');
stageEl.tabIndex = 0;
stageEl.setAttribute('aria-label', 'Сэтгэлийн үгийг бүтэн унших');
stageEl.addEventListener('click', openViewer);
stageEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openViewer(); } });
$('#wish-open').addEventListener('click', openForm);
$('#wish-close').addEventListener('click', () => closeDlg(dialog));
$('#wish-result-close').addEventListener('click', () => closeDlg(dialog));
dialog.addEventListener('click', (e) => { if (e.target === dialog) closeDlg(dialog); });
dialog.addEventListener('close', () => {
result.hidden = true;
form.hidden = false;
mount.replaceChildren();
lastCanvas = null;
say();
start();
});
const clearPhoto = () => { photoData = null; fileInput.value = ''; photoImg.removeAttribute('src'); photoPrev.hidden = true; photoAdd.hidden = false; };
photoAdd.addEventListener('click', () => fileInput.click());
$('#wish-photo-del').addEventListener('click', clearPhoto);
fileInput.addEventListener('change', () => {
const file = fileInput.files && fileInput.files[0];
if (!file) return;
const rd = new FileReader();
rd.onload = () => {
const img = new Image();
img.onload = () => {
const MAX = 1280;
let w = img.naturalWidth, h = img.naturalHeight;
if (!w || !h) { say('is-err', T.badPhoto); return; }
if (w > MAX || h > MAX) { const k = MAX / Math.max(w, h); w = Math.round(w * k); h = Math.round(h * k); }
const c = document.createElement('canvas');
c.width = w; c.height = h;
c.getContext('2d').drawImage(img, 0, 0, w, h);
let q = .82, data = c.toDataURL('image/jpeg', q);
while (data.length > 1000000 && q > .4) { q -= .12; data = c.toDataURL('image/jpeg', q); }
if (data.length > 1150000) { say('is-err', T.photoBig); return; }
photoData = data;
photoImg.src = data;
photoPrev.hidden = false;
photoAdd.hidden = true;
say();
};
img.onerror = () => say('is-err', T.badPhoto);
img.src = rd.result;
};
rd.onerror = () => say('is-err', T.badPhoto);
rd.readAsDataURL(file);
});
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
const ensureFonts = async () => {
if (!document.fonts || !document.fonts.load) return;
try {
await Promise.all([
document.fonts.load('800 240px "Noto Serif Display"', '2027'),
document.fonts.load('400 44px "Noto Serif Display"', 'Сэтгэлийн үг Өө Үү'),
document.fonts.load('600 34px Manrope', 'МӨНГӨН САРНАЙ Өө Үү'),
document.fonts.load('400 96px "Great Vibes"', 'Шинэ оны мэнд!'),
]);
} catch (_) {  }
};
const wrap = (ctx, text, maxW) => {
const out = [];
for (const para of String(text).split('\n')) {
let line = '';
for (const word of para.split(/\s+/)) {
const t2 = line ? `${line} ${word}` : word;
if (ctx.measureText(t2).width > maxW && line) { out.push(line); line = word; } else line = t2;
}
out.push(line);
}
return out;
};
const roundRect = (ctx, x, y, w, h, r) => {
ctx.beginPath();
ctx.moveTo(x + r, y);
ctx.arcTo(x + w, y, x + w, y + h, r);
ctx.arcTo(x + w, y + h, x, y + h, r);
ctx.arcTo(x, y + h, x, y, r);
ctx.arcTo(x, y, x + w, y, r);
ctx.closePath();
};
const goldFill = (ctx, y0, y1) => {
const g = ctx.createLinearGradient(0, y0, 0, y1);
g.addColorStop(0, '#FFFCEB'); g.addColorStop(.22, '#F7E9AE'); g.addColorStop(.45, '#D9BC68'); g.addColorStop(.53, '#A88C42');
g.addColorStop(.62, '#F5E2A0'); g.addColorStop(.75, '#FFF6D2'); g.addColorStop(1, '#9C8238');
return g;
};
const DISP = '"Noto Serif Display", Georgia, serif', UI = 'Manrope, Arial, sans-serif', SCRIPT = '"Great Vibes", Georgia, serif';
const buildWishCard = async ({ name, message, photoDataUrl }) => {
await ensureFonts();
const photo = photoDataUrl ? await loadImg(photoDataUrl).catch(() => null) : null;
const W = 1080, H = 1920, CX = W / 2;
const c = document.createElement('canvas');
c.width = W; c.height = H;
const ctx = c.getContext('2d');
const ls = (px) => { if ('letterSpacing' in ctx) ctx.letterSpacing = `${px}px`; };
let g = ctx.createLinearGradient(0, 0, 0, H);
g.addColorStop(0, '#060917'); g.addColorStop(.45, '#0F1A3C'); g.addColorStop(1, '#04060D');
ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
g = ctx.createRadialGradient(CX, 700, 40, CX, 700, 780);
g.addColorStop(0, 'rgba(90,140,230,.32)'); g.addColorStop(1, 'rgba(90,140,230,0)');
ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
const rng = mulberry(fnv1a(name + message));
ctx.globalCompositeOperation = 'lighter';
for (let i = 0; i < 170; i++) put(ctx, SPR.white, rng() * W, rng() * H, 4 + rng() * 12, .12 + rng() * .4);
ctx.globalCompositeOperation = 'source-over';
ctx.globalAlpha = 1;
ctx.globalCompositeOperation = 'lighter';
put(ctx, SPR.gold, CX, 122, 190, .55);
ctx.globalCompositeOperation = 'source-over';
ctx.globalAlpha = 1;
drawMark(ctx, CX, 122, 80, 0, goldFill(ctx, 82, 162));
ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
ctx.fillStyle = '#AFC7DC'; ctx.font = `600 32px ${UI}`; ls(12);
ctx.fillText('МӨНГӨН САРНАЙ', CX + 6, 236); ls(0);
ctx.font = `800 250px ${DISP}`;
ctx.font = `extra-condensed 800 250px ${DISP}`;
if ('fontStretch' in ctx) ctx.fontStretch = 'extra-condensed';
ctx.fillStyle = '#3E3417'; ctx.fillText('2027', CX, 494);
ctx.fillStyle = goldFill(ctx, 300, 490); ctx.fillText('2027', CX, 490);
if ('fontStretch' in ctx) ctx.fontStretch = 'normal';
const fy = photo ? 690 : 760, fr = photo ? 112 : 190;
drawFlake(ctx, flakeSpec(wishSeed({ name, message })), CX, fy, fr, 1);
const PX = 96, PW = W - PX * 2, PY = photo ? 840 : 1000, PH = photo ? 760 : 600;
ctx.save();
ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24;
g = ctx.createLinearGradient(0, PY, 0, PY + PH);
g.addColorStop(0, 'rgba(38,58,108,.92)'); g.addColorStop(1, 'rgba(10,16,38,.95)');
ctx.fillStyle = g; roundRect(ctx, PX, PY, PW, PH, 40); ctx.fill();
ctx.restore();
ctx.strokeStyle = 'rgba(175,199,220,.42)'; ctx.lineWidth = 2; roundRect(ctx, PX, PY, PW, PH, 40); ctx.stroke();
ctx.strokeStyle = 'rgba(216,190,106,.4)'; ctx.lineWidth = 2; roundRect(ctx, PX + 14, PY + 14, PW - 28, PH - 28, 30); ctx.stroke();
const IW = PW - 130, top = PY + 64, bottom = PY + PH - 56;
ctx.font = `400 44px ${DISP}`;
const maxLines = photo ? 4 : 6;
let lines = wrap(ctx, `«${message}»`, IW);
if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = `${lines[maxLines - 1].replace(/\s*\S*$/, '')}…»`; }
const LH = 62, textH = lines.length * LH, nameH = 70, dateH = 34, gp = 28;
let pw = 0, ph = 0;
if (photo) {
const room = Math.max(180, Math.min(bottom - top - textH - nameH - dateH - gp * 2, 320));
const k = Math.min(IW / photo.width, room / photo.height);
pw = photo.width * k; ph = photo.height * k;
}
const tot = (photo ? ph + gp : 0) + textH + gp + nameH + dateH;
let y = top + Math.max(0, (bottom - top - tot) / 2);
if (photo) {
ctx.save(); roundRect(ctx, CX - pw / 2, y, pw, ph, 14); ctx.clip();
ctx.drawImage(photo, CX - pw / 2, y, pw, ph);
ctx.restore();
y += ph + gp;
}
ctx.fillStyle = '#E9EFF7';
for (const ln of lines) { ctx.fillText(ln, CX, y + 46); y += LH; }
y += gp;
ctx.fillStyle = '#D8BE6A'; ctx.fillRect(CX - 50, y, 100, 3);
let nfs = 34;
const NAME = String(name).toUpperCase();
ctx.font = `700 ${nfs}px ${UI}`; ls(6);
while (ctx.measureText(NAME).width > IW && nfs > 22) { nfs -= 2; ctx.font = `700 ${nfs}px ${UI}`; }
ctx.fillStyle = '#F1E3A0'; ctx.fillText(NAME, CX + 3, y + 56); ls(0);
y += nameH;
const now = new Date(), p2 = (n) => String(n).padStart(2, '0');
ctx.fillStyle = '#AFC7DC'; ctx.font = `500 26px ${UI}`;
ctx.fillText(`${now.getFullYear()}.${p2(now.getMonth() + 1)}.${p2(now.getDate())}`, CX, y + 28);
ctx.font = `400 104px ${SCRIPT}`;
ctx.fillStyle = goldFill(ctx, 1640, 1730); ctx.fillText('Шинэ оны мэнд!', CX, 1722);
ctx.fillStyle = '#DCE7FF'; ctx.font = `500 28px ${UI}`;
ctx.fillText('made with ♡ for «Мөнгөн Сарнай» хамт олон', CX, 1790);
const label = 'urilga.online', chip = 50;
ctx.font = `600 27px ${UI}`; ls(2);
const lw2 = ctx.measureText(label).width; ls(0);
const cw = chip + 8 + lw2 + 26, cx0 = CX - cw / 2, cy = 1824;
ctx.lineWidth = 2; ctx.strokeStyle = '#D8BE6A'; ctx.fillStyle = 'rgba(4,7,18,.9)';
roundRect(ctx, cx0, cy, cw, chip, chip / 2); ctx.fill(); ctx.stroke();
ctx.textAlign = 'left';
ctx.fillStyle = '#F0A9BE'; ctx.font = '700 23px Georgia, serif';
ctx.fillText('♡', cx0 + chip / 2 - 7, cy + chip - 16);
ctx.fillStyle = '#F1E3A0'; ctx.font = `600 27px ${UI}`; ls(2);
ctx.fillText(label, cx0 + chip + 4, cy + chip - 16); ls(0);
ctx.textAlign = 'center';
return c;
};
const canSharePng = !!(navigator.canShare && (() => {
try { return navigator.canShare({ files: [new File([new Blob([''])], 'a.png', { type: 'image/png' })] }); } catch (_) { return false; }
})());
const showResult = async (data) => {
let canvas;
try { canvas = await buildWishCard(data); } catch (_) { return false; }
lastCanvas = canvas;
mount.replaceChildren(canvas);
shareB.hidden = !canSharePng;
form.hidden = true;
result.hidden = false;
return true;
};
let sending = false;
form.addEventListener('submit', async (e) => {
e.preventDefault();
if (sending) return;
say();
const fd = new FormData(form);
const name = String(fd.get('name') || '').trim();
const message = String(fd.get('message') || '').trim();
if (!name || !message) { say('is-err', T.need); return; }
sending = true;
sendB.disabled = true;
spinner.hidden = false;
try {
const payload = { name, message };
if (photoData) payload.photo = photoData;
const r = await fetch(`${BASE}/api/wish`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
if (r.ok) {
const d = await r.json().catch(() => ({}));
const cardData = { name, message, photoDataUrl: photoData };
if (!d.pending) { wishes.unshift({ id: 0, name, message, has_photo: false, _localPhoto: photoData }); render(); }
form.reset();
clearPhoto();
if (!(await showResult(cardData))) { say('is-ok', T.ok); setTimeout(() => closeDlg(dialog), 1200); }
} else if (r.status === 429) say('is-err', T.tooMany);
else if (r.status === 400) say('is-err', T.badPhoto);
else say('is-err', T.err);
} catch (_) {
say('is-err', T.net);
} finally {
sending = false;
sendB.disabled = false;
spinner.hidden = true;
}
});
const toBlob = (canvas) => new Promise((res) => canvas.toBlob(res, 'image/png'));
dlB.addEventListener('click', async () => {
if (!lastCanvas) return;
const blob = await toBlob(lastCanvas);
if (!blob) return;
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = 'tsenkher-och-setgeliin-ug.png';
document.body.appendChild(a);
a.click();
a.remove();
setTimeout(() => URL.revokeObjectURL(url), 4000);
});
shareB.addEventListener('click', async () => {
if (!lastCanvas) return;
const blob = await toBlob(lastCanvas);
if (!blob) return;
try {
await navigator.share({
files: [new File([blob], 'tsenkher-och-setgeliin-ug.png', { type: 'image/png' })],
title: 'Мөнгөн Сарнай — Шинэ жилийн баяр 2027',
text: 'Сэтгэлийн үг',
});
} catch (_) {  }
});
})();
const finSec = $('#finale');
const FN = { fw: makeFireworks(1), stars: null, go: false, next: 0, auto: 0, lakeY: 0, lakeH: 0, glit: null, refl: null, rctx: null, txt: null, mark: null };
const finLaunch = (s, x, y, type) => FN.fw.launch(x + rnd(-30, 30), s.h + 10, x, y, type);
const finShape = (s, which) => {
const top = layRect($('.fin-in', finSec), s).y, room = top - 24;
if (room < 70) { finLaunch(s, rnd(.2, .8) * s.w, rnd(.08, .3) * s.h); return; }
if (which === 'text' && !FN.txt) {
const size = Math.round(Math.min(s.w * .4, 170, room * 1.25));
FN.txt = sampleText('2027', `800 ${size}px "Noto Serif Display", Georgia, serif`, Math.max(2.6, size / 50), 'extra-condensed');
if (FN.txt.length > 900) FN.txt = FN.txt.filter(() => Math.random() < 900 / FN.txt.length);
}
if (which === 'mark' && !FN.mark) FN.mark = sampleMark(Math.min(s.w * .44, 170, room * .95), 4.2);
const pts = which === 'text' ? FN.txt : FN.mark;
if (!pts || !pts.length) { finLaunch(s, s.w / 2, s.h * .25); return; }
const y = Math.max(40, top / 2 + 4);
FN.fw.launch(s.w / 2 + rnd(-20, 20), s.h + 10, s.w / 2, y, null, null, (x, yy) => FN.fw.shape(x, yy, pts, which === 'text' ? FWC.gold : FWC.ice));
};
const drawFinale = (s, dt, still) => {
const { ctx } = s, t = s.t;
clearBand(s);
if (FN.go && !reduce && !still && t >= FN.next && FN.auto < 70) {
FN.auto++;
const special = FN.auto === 4 || FN.auto % 17 === 0 ? 'text' : FN.auto % 11 === 0 ? 'mark' : null;
if (special && fontsReady) finShape(s, special);
else finLaunch(s, rnd(.15, .85) * s.w, rnd(.08, .42) * s.h);
FN.next = t + (FN.auto < 3 ? .45 : special ? 3 : rnd(.8, 1.6));
}
ctx.globalCompositeOperation = 'lighter';
PB.begin(s);
drawStars(FN.stars, t, Q);
const G = FN.glit, ng = Math.floor((G.length / 3) * Q);
for (let i = 0; i < ng; i++) { const j = i * 3, v = 170 * Math.max(0, Math.sin(t * 1.4 + G[j + 2])) ** 4; if (v > 10) PB.px(G[j], G[j + 1], v * .8, v * .9, v); }
FN.fw.step(ctx, still ? 0 : dt, still);
PB.flush(ctx);
const ly = FN.lakeY, lh = FN.lakeH;
if (FN.refl && ly < s.y1 && !LOW) {
const R = FN.refl, x = FN.rctx, src = Math.min(ly, lh * 2.6);
x.setTransform(1, 0, 0, 1, 0, 0);
x.globalCompositeOperation = 'copy';
x.save(); x.translate(0, R.height); x.scale(1, -1);
x.drawImage(s.c, 0, Math.max(0, (ly - src) * DPR), s.c.width, src * DPR, 0, 0, R.width, R.height);
x.restore();
const strips = Math.ceil(lh / 2), sh = R.height / strips;
ctx.globalCompositeOperation = 'lighter';
for (let j = 0; j < strips; j++) {
const off = Math.sin(t * 1.7 + j * .5) * (1 + j * .06);
ctx.globalAlpha = .4 * (1 - j / strips);
ctx.drawImage(R, 0, j * sh, R.width, sh, off, ly + j * 2, s.w, 2.2);
}
ctx.globalAlpha = 1;
}
put2(ctx, SPR.streakIce, s.w / 2, ly, s.w * 1.5, 7, .3);
};
const finStage = makeStage($('#fx-finale'), {
layout(s) {
const rng = mulberry(2026);
FN.lakeH = Math.round(Math.min(150, s.h * .17));
FN.lakeY = s.h - FN.lakeH;
FN.stars = makeStars(900, s.w, FN.lakeY * .9, rng);
const g = [];
for (let i = 0; i < 1300; i++) g.push(rng() * s.w, FN.lakeY + 2 + Math.pow(rng(), 1.3) * (FN.lakeH - 4), rng() * TAU);
FN.glit = Float32Array.from(g);
FN.refl = mk(Math.max(1, Math.round(s.w * DPR)), Math.max(1, Math.round(FN.lakeH * DPR)));
FN.rctx = FN.refl.getContext('2d');
FN.txt = null; FN.mark = null;
},
reveal(s) { FN.go = true; FN.next = s.t + .3; FN.auto = 0; },
frame: (s, dt) => drawFinale(s, dt, false),
still(s) {
const st = FN.fw;
st.burst(s.w * .24, s.h * .22, 'peony', FW_PALS[0]);
st.burst(s.w * .76, s.h * .3, 'ring', FW_PALS[1]);
st.burst(s.w * .5, s.h * .12, 'willow', FW_PALS[2]);
for (let i = 0; i < 18; i++) { PB.begin(s); st.step(s.ctx, 1 / 30, false); PB.flush(s.ctx, 0); }
drawFinale(s, 0, true);
},
});
finSec.addEventListener('pointerdown', (e) => {
if (reduce || !finStage.ready) return;
const c = finStage.c.getBoundingClientRect();
finLaunch(finStage, e.clientX - c.left, clamp(e.clientY - c.top, finStage.h * .08, finStage.h * .62), FW_TYPES[Math.floor(Math.random() * FW_TYPES.length)]);
kick();
});
{
const isIn = (sec) => () => sec.classList.contains('is-in');
MG.word($('.fin-script'), isIn(finSec), 1.4);
MG.word($('.done-title'), () => !doneCard.hidden, .5);
}
if (revIO) $$('.sec').forEach((sec) => { if (sec !== heroSec) revIO.observe(sec); });
else $$('.sec').forEach(arrive);
