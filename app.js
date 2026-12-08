'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const body = document.body, root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BASE = body.dataset.base || '';
root.classList.add('js');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);
const guestEl = $('.letter .guest-name');
const named = !!(guestEl && guestEl.textContent.trim());
body.classList.toggle('is-named', named);
$$(named ? '.only-plain' : '.only-named').forEach((el) => el.remove());
const fitName = () => {
for (const line of $$('#sal .sal-line')) {
const max = line.classList.contains('sal-name') ? 40 : 27;
for (let gs = max; gs >= 18; gs -= 1) {
line.style.setProperty('--gs', gs);
if (line.scrollWidth <= line.clientWidth + 1) break;
}
}
};
fitName();
const fnv1a = (s) => [...String(s)].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const music = $('#bg-music'), soundBtn = $('#sound-btn');
const BED = .9;
let wantSound = false;
const syncSoundBtn = () => soundBtn.setAttribute('aria-pressed', String(wantSound && !music.paused));
music.addEventListener('playing', syncSoundBtn);
music.addEventListener('pause', syncSoundBtn);
let retryGesture = null;
const armGesture = () => {
if (retryGesture) return;
retryGesture = () => {
document.removeEventListener('pointerdown', retryGesture, true);
document.removeEventListener('keydown', retryGesture, true);
retryGesture = null;
if (wantSound && music.paused && !document.hidden) playBed();
};
document.addEventListener('pointerdown', retryGesture, true);
document.addEventListener('keydown', retryGesture, true);
};
const playBed = () => {
if (document.hidden) return;
const p = music.play();
if (p && p.catch) p.catch(() => { syncSoundBtn(); if (wantSound && music.paused) armGesture(); });
};
const START_AT = 26;
const seekStart = () => { if (music.dataset.st) return; music.dataset.st = '1'; const fix = () => { if (music.currentTime < START_AT - 1) { try { music.currentTime = START_AT; } catch (_) {} } }; try { music.currentTime = START_AT; } catch (_) {} music.addEventListener('loadedmetadata', fix, { once: true }); music.addEventListener('playing', fix, { once: true }); };
const startBed = () => { wantSound = true; music.volume = BED; seekStart(); playBed(); };
soundBtn.addEventListener('click', () => {
wantSound = soundBtn.getAttribute('aria-pressed') !== 'true';
if (!wantSound) music.pause(); else playBed();
syncSoundBtn();
});
document.addEventListener('visibilitychange', () => {
if (document.hidden) music.pause();
else if (wantSound) playBed();
});
const UA = navigator.userAgent || '';
const IOS = /iP(hone|ad|od)/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
const LOW = !IOS && ((navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4);
const DPR = Math.min(LOW ? 1.5 : 2, window.devicePixelRatio || 1);
const QMAX = LOW ? .8 : 1;
let Q = LOW ? .55 : 1;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const out3 = (t) => 1 - Math.pow(1 - t, 3);
const inOut3 = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rnd = (a, b) => a + Math.random() * (b - a);
const mulberry = (seed) => () => {
seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const gauss = (rng) => { let u = 0; for (let i = 0; i < 4; i++) u += rng(); return (u - 2) / .58; };
const mk = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const glow = (r, g, b, core = .16) => {
const S = 64, c = mk(S), x = c.getContext('2d'), gr = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
gr.addColorStop(0, 'rgba(255,255,255,1)');
gr.addColorStop(core, `rgba(${r},${g},${b},.92)`);
gr.addColorStop(.42, `rgba(${r},${g},${b},.24)`);
gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
x.fillStyle = gr; x.fillRect(0, 0, S, S);
return c;
};
const wash = (r, g, b, a = .6) => {
const S = 64, c = mk(S), x = c.getContext('2d'), gr = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
gr.addColorStop(0, `rgba(${r},${g},${b},${a})`); gr.addColorStop(.45, `rgba(${r},${g},${b},${a * .3})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
x.fillStyle = gr; x.fillRect(0, 0, S, S);
return c;
};
const flare = (r, g, b) => {
const S = 128, c = mk(S), x = c.getContext('2d');
for (const [sx, sy] of [[1, .045], [.045, 1]]) {
x.save(); x.translate(S / 2, S / 2); x.scale(sx, sy);
const gr = x.createRadialGradient(0, 0, 0, 0, 0, S / 2);
gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, `rgba(${r},${g},${b},.55)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
x.fillStyle = gr; x.beginPath(); x.arc(0, 0, S / 2, 0, TAU); x.fill();
x.restore();
}
return c;
};
const glint = (r, g, b) => {
const S = 128, c = mk(S), x = c.getContext('2d');
x.translate(S / 2, S / 2);
x.globalCompositeOperation = 'lighter';
const ray = (len, wid, rot, a) => {
x.save(); x.rotate(rot);
const gr = x.createLinearGradient(-len, 0, len, 0);
gr.addColorStop(0, `rgba(${r},${g},${b},0)`); gr.addColorStop(.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
x.fillStyle = gr;
x.beginPath(); x.moveTo(-len, 0); x.quadraticCurveTo(0, -wid, len, 0); x.quadraticCurveTo(0, wid, -len, 0); x.fill();
x.restore();
};
ray(S * .5, S * .05, 0, 1); ray(S * .5, S * .05, Math.PI / 2, 1);
ray(S * .21, S * .03, Math.PI / 4, .55); ray(S * .21, S * .03, -Math.PI / 4, .55);
const cg = x.createRadialGradient(0, 0, 0, 0, 0, S * .17);
cg.addColorStop(0, 'rgba(255,255,255,1)'); cg.addColorStop(.35, `rgba(${r},${g},${b},.55)`); cg.addColorStop(1, `rgba(${r},${g},${b},0)`);
x.fillStyle = cg; x.beginPath(); x.arc(0, 0, S * .17, 0, TAU); x.fill();
return c;
};
const hexB = (r, g, b) => {
const s0 = mk(28), y = s0.getContext('2d');
y.translate(14, 14);
y.beginPath();
for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3 + Math.PI / 6; y.lineTo(Math.cos(a) * 11.5, Math.sin(a) * 11.5); }
y.closePath();
const gr = y.createRadialGradient(0, 0, 0, 0, 0, 12);
gr.addColorStop(0, `rgba(${r},${g},${b},.4)`); gr.addColorStop(.72, `rgba(${r},${g},${b},.5)`); gr.addColorStop(1, `rgba(${r},${g},${b},.95)`);
y.fillStyle = gr; y.fill();
const c = mk(72), x = c.getContext('2d');
x.drawImage(s0, 0, 0, 72, 72);
return c;
};
const streak = (r, g, b) => {
const c = mk(256, 16), x = c.getContext('2d');
x.translate(128, 8); x.scale(1, 8 / 128);
const gr = x.createRadialGradient(0, 0, 0, 0, 0, 128);
gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.16, `rgba(${r},${g},${b},.55)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
x.fillStyle = gr; x.beginPath(); x.arc(0, 0, 128, 0, TAU); x.fill();
return c;
};
const rays = (r, g, b, n, seed) => {
const S = 512, c = mk(S), x = c.getContext('2d'), rng = mulberry(seed);
x.translate(S / 2, S / 2);
x.globalCompositeOperation = 'lighter';
for (let i = 0; i < n; i++) {
const a = (i / n) * TAU + rng() * .2, L = S * (.28 + rng() * .22), w = .012 + rng() * .022;
const gr = x.createLinearGradient(0, 0, Math.cos(a) * L, Math.sin(a) * L);
gr.addColorStop(0, `rgba(${r},${g},${b},${.3 + rng() * .4})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
x.fillStyle = gr;
x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L); x.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L); x.closePath(); x.fill();
}
return c;
};
const SPR = {
ice: glow(140, 192, 238), white: glow(222, 234, 255, .22), gold: glow(244, 206, 118), amber: glow(255, 168, 72, .2),
blue: glow(70, 120, 235), silver: glow(196, 208, 230, .2), flareGold: flare(244, 214, 140), flareIce: flare(170, 205, 240),
glintGold: glint(255, 214, 140), glintIce: glint(170, 210, 255), glintWhite: glint(235, 242, 255),
glintR: glint(255, 110, 140), glintG: glint(120, 255, 170), glintB: glint(110, 160, 255),
bokIce: hexB(150, 196, 245), bokGold: hexB(255, 210, 130), bokBlue: hexB(80, 120, 235),
streakIce: streak(150, 196, 255), streakGold: streak(255, 206, 120),
washGold: wash(255, 196, 110), washIce: wash(120, 170, 245), washAmber: wash(255, 150, 60), smoke: wash(120, 140, 190, .5),
raysGold: rays(255, 214, 140, 30, 3), raysIce: rays(170, 210, 255, 22, 9),
};
const put = (ctx, spr, x, y, s, a) => {
if (a <= .004 || s <= .2) return;
ctx.globalAlpha = a > 1 ? 1 : a;
ctx.drawImage(spr, x - s / 2, y - s / 2, s, s);
};
const put2 = (ctx, spr, x, y, w, h, a) => {
if (a <= .004) return;
ctx.globalAlpha = a > 1 ? 1 : a;
ctx.drawImage(spr, x - w / 2, y - h / 2, w, h);
};
const putRot = (ctx, spr, x, y, s, a, rot) => {
if (a <= .004) return;
ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
ctx.globalAlpha = a > 1 ? 1 : a;
ctx.drawImage(spr, -s / 2, -s / 2, s, s);
ctx.restore();
};
const C = { ice: [150, 198, 248], white: [236, 243, 255], gold: [255, 212, 136], amber: [255, 158, 66], blue: [86, 132, 250], silver: [206, 216, 236], warm: [255, 236, 196] };
const PAL = [C.gold, C.ice, C.white, C.amber, C.blue, C.silver, C.warm];
const PSPR = [SPR.gold, SPR.ice, SPR.white, SPR.amber, SPR.blue, SPR.silver, SPR.gold];
const PB = (() => {
const c = mk(1), x = c.getContext('2d');
let W = 0, H = 0, img = null, d = null, u32 = null, T = null, nT = 0, bw = 0, bh = 0, oy = 0;
return {
begin(s) {
oy = Math.floor(s.y0); bw = Math.max(1, Math.ceil(s.w)); bh = Math.max(1, Math.ceil(s.y1 - oy));
if (bw > W || bh > H) {
W = Math.max(W, bw); H = Math.max(H, bh);
c.width = W; c.height = H; img = x.createImageData(W, H); d = img.data; u32 = new Uint32Array(d.buffer); T = new Int32Array(W * H); nT = 0;
} else { for (let k = 0; k < nT; k++) u32[T[k] >> 2] = 0; nT = 0; }
},
dot(px, py, r, g, b) {
px -= .5; py -= oy + .5;
if (px < 0 || py < 0 || px >= bw - 1 || py >= bh - 1) return;
const xi = px | 0, yi = py | 0, fx = px - xi, fy = py - yi;
const w0 = (1 - fx) * (1 - fy), w1 = fx * (1 - fy), w2 = (1 - fx) * fy, w3 = fx * fy;
let i = (yi * W + xi) << 2;
if (!d[i + 3]) { d[i + 3] = 255; T[nT++] = i; }
if (!d[i + 7]) { d[i + 7] = 255; T[nT++] = i + 4; }
d[i] += r * w0; d[i + 1] += g * w0; d[i + 2] += b * w0;
d[i + 4] += r * w1; d[i + 5] += g * w1; d[i + 6] += b * w1;
i += W << 2;
if (!d[i + 3]) { d[i + 3] = 255; T[nT++] = i; }
if (!d[i + 7]) { d[i + 7] = 255; T[nT++] = i + 4; }
d[i] += r * w2; d[i + 1] += g * w2; d[i + 2] += b * w2;
d[i + 4] += r * w3; d[i + 5] += g * w3; d[i + 6] += b * w3;
},
px(px, py, r, g, b) {
py -= oy;
if (px < 0 || py < 0 || px >= bw || py >= bh) return;
const i = ((py | 0) * W + (px | 0)) << 2;
if (!d[i + 3]) { d[i + 3] = 255; T[nT++] = i; }
d[i] += r; d[i + 1] += g; d[i + 2] += b;
},
flush(ctx, alpha = 1) {
for (let k = 0; k < nT; k++) {
const j = T[k], r = d[j], g = d[j + 1], b = d[j + 2], m = r > g ? (r > b ? r : b) : (g > b ? g : b);
if (m === 0) { d[j + 3] = 0; continue; }
const q = 255 / m;
d[j] = r * q; d[j + 1] = g * q; d[j + 2] = b * q; d[j + 3] = m;
}
x.putImageData(img, 0, 0, 0, 0, bw, bh);
ctx.globalCompositeOperation = 'lighter';
ctx.globalAlpha = alpha;
ctx.drawImage(c, 0, 0, bw, bh, 0, oy, bw, bh);
ctx.globalAlpha = 1;
},
};
})();
const Pool = (N) => {
const x = new Float32Array(N), y = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N);
const life = new Float32Array(N), dec = new Float32Array(N), drag = new Float32Array(N), grav = new Float32Array(N);
const sz = new Float32Array(N), ph = new Float32Array(N), col = new Uint8Array(N);
let head = 0;
return {
N, x, y, vx, vy, life, dec, sz, ph, col,
emit(px, py, pvx, pvy, pdec, pdrag, pgrav, pcol, psz) {
const i = head; head = (head + 1) % N;
x[i] = px; y[i] = py; vx[i] = pvx; vy[i] = pvy; life[i] = 1; dec[i] = pdec; drag[i] = pdrag; grav[i] = pgrav;
col[i] = pcol; sz[i] = psz; ph[i] = Math.random() * TAU;
return i;
},
step(dt, draw) {
for (let i = 0; i < N; i++) {
if (life[i] <= 0) continue;
life[i] -= dec[i] * dt;
if (life[i] <= 0) continue;
const k = 1 - (1 - drag[i]) * dt * 60;
vx[i] *= k; vy[i] = vy[i] * k + grav[i] * dt;
x[i] += vx[i] * dt; y[i] += vy[i] * dt;
if (draw) draw(i);
}
},
each(draw) { for (let i = 0; i < N; i++) if (life[i] > 0) draw(i); },
clear() { life.fill(0); },
};
};
const STAR_PATH = 'M50 2 Q51.91 45.38 65.56 34.44 Q54.62 48.09 98 50 Q54.62 51.91 65.56 65.56 Q51.91 54.62 50 98 Q48.09 54.62 34.44 65.56 Q45.38 51.91 2 50 Q45.38 48.09 34.44 34.44 Q48.09 45.38 50 2Z';
const starP = typeof Path2D === 'function' ? new Path2D(STAR_PATH) : null;
const drawMark = (ctx, x, y, size, rot, fill) => {
if (!starP) return;
ctx.save();
ctx.translate(x, y); ctx.rotate(rot); ctx.scale(size / 100, size / 100); ctx.translate(-50, -50);
ctx.fillStyle = fill; ctx.fill(starP);
ctx.restore();
};
const relRect = (el, s) => {
const a = el.getBoundingClientRect(), b = s.c.getBoundingClientRect();
return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
};
const layRect = (el, s) => {
let x = 0, y = 0, n = el;
const stop = s.c.offsetParent;
while (n && n !== stop) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
if (!n) { const r = relRect(el, s); return r; }
return { x: x - s.c.offsetLeft, y: y - s.c.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
};
const goldGrad = (ctx, y0, y1) => {
const g = ctx.createLinearGradient(0, y0, 0, y1);
g.addColorStop(0, '#FFF8DA'); g.addColorStop(.28, '#F4DD92'); g.addColorStop(.48, '#B5923E'); g.addColorStop(.6, '#F8E8AC');
g.addColorStop(.8, '#D6B662'); g.addColorStop(1, '#8A7032');
return g;
};
const sampleText = (text, font, step, stretch) => {
const o = mk(8), x = o.getContext('2d');
x.font = font;
if (stretch && 'fontStretch' in x) x.fontStretch = stretch;
const m = x.measureText(text), fs = parseFloat(font.replace(/^.*?(\d+(\.\d+)?)px.*$/, '$1')) || 40;
const asc = m.actualBoundingBoxAscent || fs * .8, desc = m.actualBoundingBoxDescent || fs * .2;
const W = Math.ceil(m.width) + 16, H = Math.ceil(asc + desc) + 16;
o.width = W; o.height = H;
x.font = font;
if (stretch && 'fontStretch' in x) x.fontStretch = stretch;
x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
x.fillText(text, 8, 8 + asc);
let data;
try { data = x.getImageData(0, 0, W, H).data; } catch (_) { return []; }
const pts = [], keep = 1 / (step * step);
for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) if (data[(y * W + xx) * 4 + 3] > 130 && Math.random() < keep) pts.push([xx - W / 2 + rnd(-.5, .5), y - H / 2 + rnd(-.5, .5)]);
return pts;
};
const sampleMark = (size, step) => {
const S = Math.ceil(size) + 4, o = mk(S), x = o.getContext('2d');
drawMark(x, S / 2, S / 2, size, 0, '#fff');
let data;
try { data = x.getImageData(0, 0, S, S).data; } catch (_) { return []; }
const pts = [];
for (let y = 0; y < S; y += step) for (let xx = 0; xx < S; xx += step) if (data[((y | 0) * S + (xx | 0)) * 4 + 3] > 130) pts.push([xx - S / 2, y - S / 2]);
return pts;
};
const makeStars = (n, w, h, rng, y0 = 0, warm = .12) => {
const S = new Float32Array(n * 5);
for (let i = 0; i < n; i++) {
const j = i * 5, b = Math.pow(rng(), 2.6);
S[j] = rng() * w; S[j + 1] = y0 + rng() * h; S[j + 2] = 40 + b * 215; S[j + 3] = rng() * TAU; S[j + 4] = (rng() < warm ? 10 : 0) + .6 + rng() * 2.4;
}
return S;
};
const drawStars = (S, t, share = 1) => {
const n = Math.floor((S.length / 5) * share);
for (let i = 0; i < n; i++) {
const j = i * 5, sp = S[j + 4], warm = sp > 9, v = S[j + 2] * (.45 + .55 * Math.sin(t * (warm ? sp - 10 : sp) + S[j + 3]));
if (v < 8) continue;
if (warm) PB.px(S[j], S[j + 1], v, v * .86, v * .62); else PB.px(S[j], S[j + 1], v * .8, v * .9, v);
}
};
const makeSnow = (n, w, h, rng = Math.random) => Array.from({ length: n }, () => ({ x: rng() * w, y: rng() * h, z: .3 + rng() * .7, ph: rng() * TAU }));
const stepSnow = (ctx, snow, w, h, t, dt, alpha = 1, plotted = false) => {
for (const f of snow) {
f.y += dt * (10 + f.z * 26);
if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
const x = f.x + Math.sin(t * .7 + f.ph) * 9 * f.z;
if (plotted) { const v = (70 + 150 * f.z) * alpha; PB.dot(x, f.y, v * .9, v * .95, v); }
else put(ctx, SPR.white, x, f.y, 3 + f.z * 5.5, (.18 + .42 * f.z) * alpha);
}
};
const makeBokeh = (n, w, h, rng, sprs) => Array.from({ length: n }, () => ({
x: rng() * w, y: rng() * h, s: 18 + Math.pow(rng(), 1.6) * 70, a: .05 + rng() * .11, vx: (rng() - .5) * 6, vy: -2 - rng() * 6,
ph: rng() * TAU, spr: sprs[Math.floor(rng() * sprs.length)],
}));
const stepBokeh = (ctx, B, w, h, t, dt, alpha = 1) => {
for (const b of B) {
b.x += b.vx * dt; b.y += b.vy * dt;
if (b.y < -b.s) { b.y = h + b.s; b.x = Math.random() * w; }
if (b.x < -b.s) b.x = w + b.s; else if (b.x > w + b.s) b.x = -b.s;
put(ctx, b.spr, b.x, b.y, b.s, b.a * alpha * (.75 + .25 * Math.sin(t * .6 + b.ph)));
}
};
const bez = (p0, p1, p2, p3, n) => {
const out = [];
for (let i = 0; i <= n; i++) {
const t = i / n, u = 1 - t;
out.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]);
}
return out;
};
const curl = (pts, r0, turns, dir, n, end = .2) => {
const [x, y] = pts[pts.length - 1], p = pts[pts.length - 2], ang = Math.atan2(y - p[1], x - p[0]);
const cx = x + Math.cos(ang + dir * Math.PI / 2) * r0, cy = y + Math.sin(ang + dir * Math.PI / 2) * r0;
const phi0 = Math.atan2(y - cy, x - cx), b = Math.log(1 / end) / (turns * TAU);
for (let i = 1; i <= n; i++) { const th = (i / n) * turns * TAU, r = r0 * Math.exp(-b * th); pts.push([cx + Math.cos(phi0 + dir * th) * r, cy + Math.sin(phi0 + dir * th) * r]); }
return pts;
};
const PROF = {
arm: (u) => ss(0, .07, u) * (.3 + .7 * Math.sin(Math.PI * clamp(u * 1.15, 0, 1))) * (1 - .55 * ss(.5, 1, u)) + .16 * ss(.55, 1, u),
tail: (u) => ss(0, .1, u) * (.25 + .75 * Math.pow(1 - u, .9)),
};
const DESIGNS = {
divider() {
const S = [];
const arm = curl(bez([.07, 0], [.2, -.17], [.42, .16], [.63, .015], 40), .085, 1.3, -1, 46, .22);
S.push({ pts: arm, w: .024, prof: 'arm', ball: .016 });
const a0 = arm[22], a1 = arm[23];
const low = curl(bez(a0, [a0[0] + (a1[0] - a0[0]) * 3, a0[1] + .06], [.5, .135], [.555, .075], 20), .034, 1.05, -1, 22, .3);
S.push({ pts: low, w: .012, prof: 'tail', ball: .009 });
S.push({ pts: bez([.655, -.005], [.74, .06], [.86, .025], [.97, -.005], 20), w: .009, prof: 'tail', dot: .011 });
S.push({ pts: curl(bez([.075, .012], [.095, .06], [.15, .078], [.175, .045], 12), .02, .95, -1, 14, .35), w: .009, prof: 'tail', ball: .007 });
return { S, leaves: [[.18, -.055, -1.05, .1], [.27, .055, .95, .06]], dots: [[.115, -.085, .008], [.8, -.045, .006], [.88, -.035, .005]], h: .24 };
},
side() {
const S = [];
const arm = curl(bez([0, 0], [.26, -.035], [.5, .06], [.74, 0], 34), .085, 1.25, -1, 40, .22);
S.push({ pts: arm, w: .02, prof: 'arm', ball: .016 });
const a0 = arm[18], a1 = arm[19];
S.push({ pts: curl(bez(a0, [a0[0] + (a1[0] - a0[0]) * 3, a0[1] + .05], [.62, .1], [.66, .055], 16), .032, 1, -1, 18, .3), w: .011, prof: 'tail', ball: .009 });
return { S, leaves: [[.3, -.025, -.9, .085]], dots: [[.97, -.03, .016]], h: .24, side: true };
},
};
const fillStroke = (ctx, pts, w, prof, k, ox, oy, sx) => {
const n = pts.length, L = [], R = [];
for (let i = 0; i < n; i++) {
const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
let dx = (b[0] - a[0]) * sx, dy = b[1] - a[1];
const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
const hw = Math.max(.32, w * k * prof(i / (n - 1)));
const X = ox + pts[i][0] * k * sx, Y = oy + pts[i][1] * k;
L.push(X - dy * hw, Y + dx * hw); R.push(X + dy * hw, Y - dx * hw);
}
ctx.beginPath();
ctx.moveTo(L[0], L[1]);
for (let i = 2; i < L.length; i += 2) ctx.lineTo(L[i], L[i + 1]);
for (let i = R.length - 2; i >= 0; i -= 2) ctx.lineTo(R[i], R[i + 1]);
ctx.closePath();
ctx.fill();
};
const leafAt = (ctx, x, y, ang, len, k, ox, oy, sx) => {
const L = len * k, W = L * .34;
ctx.save();
ctx.translate(ox + x * k * sx, oy + y * k);
ctx.rotate(sx > 0 ? ang : Math.PI - ang);
ctx.beginPath(); ctx.moveTo(0, 0);
ctx.bezierCurveTo(L * .28, -W, L * .72, -W * .72, L, 0);
ctx.bezierCurveTo(L * .72, W * .42, L * .28, W * .7, 0, 0);
ctx.fill(); ctx.restore();
};
const ORN_CACHE = new Map();
const makeOrn = (name, hw, jewel = 'diamond') => {
const key = `${name}|${hw}|${jewel}`;
if (ORN_CACHE.has(key)) return ORN_CACHE.get(key);
const d = DESIGNS[name](), k = hw, pad = 16;
const W = Math.ceil(k * (d.side ? 1.05 : 2.02)) + pad * 2, H = Math.ceil(k * d.h * 2) + pad * 2;
const c = mk(Math.ceil(W * DPR), Math.ceil(H * DPR)), x = c.getContext('2d');
x.scale(DPR, DPR);
const ox = d.side ? pad : W / 2, oy = H / 2;
const sides = d.side ? [1] : [1, -1];
const paint = () => {
for (const sx of sides) {
for (const s of d.S) {
fillStroke(x, s.pts, s.w, PROF[s.prof], k, ox, oy, sx);
const e = s.pts[s.pts.length - 1];
if (s.ball) { x.beginPath(); x.arc(ox + e[0] * k * sx, oy + e[1] * k, s.ball * k, 0, TAU); x.fill(); }
if (s.dot) { x.beginPath(); x.arc(ox + (e[0] + s.dot * 1.6) * k * sx, oy + e[1] * k, s.dot * k, 0, TAU); x.fill(); }
}
for (const [lx, ly, la, ll] of d.leaves) leafAt(x, lx, ly, la, ll, k, ox, oy, sx);
for (const [dx, dy, dr] of d.dots) { x.beginPath(); x.arc(ox + dx * k * sx, oy + dy * k, dr * k, 0, TAU); x.fill(); }
}
if (!d.side && jewel === 'diamond') {
x.beginPath(); x.moveTo(ox, oy - .075 * k); x.lineTo(ox + .042 * k, oy); x.lineTo(ox, oy + .075 * k); x.lineTo(ox - .042 * k, oy); x.closePath(); x.fill();
}
if (!d.side && jewel === 'mark') drawMark(x, ox, oy, k * .2, 0, x.fillStyle);
};
x.save();
x.shadowColor = 'rgba(255, 206, 120, .7)'; x.shadowBlur = 7;
x.fillStyle = goldGrad(x, oy - k * d.h, oy + k * d.h);
paint();
x.restore();
x.fillStyle = goldGrad(x, oy - k * d.h, oy + k * d.h);
paint();
const runs = [];
for (const sx of sides) {
const pts = d.S[0].pts.map(([px, py]) => [px * k * sx, py * k]), len = [0];
for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
runs.push({ pts, len, total: len[len.length - 1] });
}
const o = { c, W, H, ox, oy, runs, side: !!d.side, ext: k * (d.side ? 1 : 1) };
ORN_CACHE.set(key, o);
return o;
};
const runAt = (r, dist) => {
const L = r.len;
let lo = 0, hi = L.length - 1;
while (lo < hi - 1) { const m = (lo + hi) >> 1; if (L[m] <= dist) lo = m; else hi = m; }
const u = (dist - L[lo]) / ((L[hi] - L[lo]) || 1), a = r.pts[lo], b = r.pts[hi];
return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
};
const orn = (name, hw, jewel) => ({ name, hw, hw0: hw, jewel, o: null, x: 0, y: 0, gap: 0, p: reduce ? 1 : 0, run: null, next: 1 + Math.random() * 3, delay: 0 });
const ornAt = (po, x, y, gap = 0) => { po.o = makeOrn(po.name, po.hw, po.jewel); po.x = x; po.y = y; po.gap = gap; };
const ornDraw = (ctx, po, s, dt, go = s.revealed) => {
const o = po.o;
if (!o) return;
if (go && po.p < 1) { if (po.delay > 0) po.delay -= dt; else po.p = Math.min(1, po.p + dt / 1.35); }
const e = out3(po.p);
if (e <= .002) return;
ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
const sides = o.side ? [1, -1] : [1];
for (const sx of sides) {
ctx.save();
ctx.translate(po.x + sx * po.gap, po.y);
if (o.side) ctx.scale(sx, 1);
if (e < 1) {
ctx.beginPath();
if (o.side) ctx.rect(-4, -o.oy, (o.W - 12) * e + 4, o.H); else ctx.rect(-(o.W / 2) * e - 2, -o.oy, o.W * e + 4, o.H);
ctx.clip();
}
ctx.drawImage(o.c, -o.ox, -o.oy, o.W, o.H);
ctx.restore();
}
ctx.globalCompositeOperation = 'lighter';
if (e < 1) {
for (const sx of sides) for (const r of o.runs) {
const edge = (o.side ? (o.W - 12) : o.W / 2) * e;
let i = 0;
while (i < r.pts.length - 1 && Math.abs(r.pts[i][0]) < edge) i++;
const X = po.x + sx * po.gap + r.pts[i][0] * (o.side ? sx : 1), Y = po.y + r.pts[i][1];
put(ctx, SPR.gold, X, Y, 16, .9);
put(ctx, SPR.white, X, Y, 6, 1);
}
return;
}
if (reduce) return;
if (!po.run && s.t > po.next) {
const ri = Math.floor(Math.random() * o.runs.length);
po.run = { r: o.runs[ri], d: 0, sx: o.side ? (Math.random() < .5 ? 1 : -1) : 1 };
}
if (po.run) {
const R = po.run;
R.d += dt * 150;
for (let k = 0; k < 6; k++) {
const dd = R.d - k * 5;
if (dd < 0 || dd > R.r.total) continue;
const [px, py] = runAt(R.r, dd);
const X = po.x + R.sx * po.gap + px * (o.side ? R.sx : 1), Y = po.y + py;
put(ctx, k ? SPR.gold : SPR.white, X, Y, k ? 9 - k : 7, k ? .5 - k * .07 : 1);
if (!k) put(ctx, SPR.gold, X, Y, 18, .55);
}
if (R.d - 30 > R.r.total) { po.run = null; po.next = s.t + 3 + Math.random() * 4; }
}
};
const kickAt = (po, el, s) => {
if (!el) return;
const lr = layRect(el, s), rg = document.createRange();
rg.selectNodeContents(el);
const tr = rg.getBoundingClientRect(), cr = s.c.getBoundingClientRect();
if (!tr.width) return;
const room = s.w / 2 - (tr.width / 2 + 12) - 8;
if (room < 34) { po.o = null; return; }
po.hw = Math.min(po.hw0, Math.floor(room / 1.1));
ornAt(po, (tr.left + tr.right) / 2 - cr.left + 2, lr.y + lr.h / 2, tr.width / 2 + 12);
};
const frostBranch = (rng, x, y, a, len, depth, out, t0) => {
const n = Math.max(2, Math.round(len / 5));
let px = x, py = y;
for (let i = 1; i <= n; i++) {
a += (rng() - .5) * .22;
const sl = len / n, nx = px + Math.cos(a) * sl, ny = py + Math.sin(a) * sl, t = t0 + (i * sl) / 52;
out.push([px, py, nx, ny, t, depth]);
if (depth > 0 && i < n && rng() < (depth === 2 ? .72 : .5)) {
const side = (i + depth) % 2 ? 1 : -1;
frostBranch(rng, nx, ny, a + side * (1.05 + (rng() - .5) * .3), len * (1 - i / n) * (.38 + rng() * .3), depth - 1, out, t);
}
px = nx; py = ny;
}
return out;
};
const FROST_STYLE = [['rgba(170,205,255,.32)', .55], ['rgba(195,222,255,.42)', .75], ['rgba(225,240,255,.55)', 1.05]];
const drawFrost = (ctx, segs, ft) => {
ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1; ctx.lineCap = 'round';
for (let dep = 0; dep < 3; dep++) {
ctx.beginPath();
for (const g of segs) {
if (g[5] !== dep || g[4] > ft) continue;
ctx.moveTo(g[0], g[1]); ctx.lineTo(g[2], g[3]);
}
ctx.strokeStyle = 'rgba(120,170,245,.1)'; ctx.lineWidth = FROST_STYLE[dep][1] * 4; ctx.stroke();
ctx.strokeStyle = FROST_STYLE[dep][0]; ctx.lineWidth = FROST_STYLE[dep][1]; ctx.stroke();
}
};
const FWC = { gold: [255, 208, 128], white: [255, 246, 228], ice: [140, 196, 255], blue: [96, 140, 255], silver: [212, 222, 242], amber: [255, 156, 64] };
const FW_PALS = [['gold', 'white'], ['ice', 'white'], ['gold', 'amber'], ['ice', 'blue'], ['silver', 'ice'], ['gold', 'ice']];
const FW_TYPES = ['peony', 'chrys', 'willow', 'ring', 'crossette', 'palm', 'strobe', 'ice'];
const makeFireworks = (scale = 1) => {
const rockets = [], P = [], E = Pool(5200), flashes = [], smoke = [];
const ECOL = [FWC.gold, FWC.white, FWC.ice, FWC.amber, FWC.blue, FWC.silver];
const ecol = (c) => (c === FWC.gold ? 0 : c === FWC.white ? 1 : c === FWC.ice ? 2 : c === FWC.amber ? 3 : c === FWC.blue ? 4 : 5);
const add = (x, y, vx, vy, c, o) => P.push({ x, y, vx, vy, life: 1, decay: o.decay, drag: o.drag, g: o.g, c, s: o.s || 1, tr: o.tr || 0, k: o.k || 0, tx: 0, ty: 0, age: 0 });
const burst = (x, y, type = FW_TYPES[Math.floor(Math.random() * FW_TYPES.length)], pal = FW_PALS[Math.floor(Math.random() * FW_PALS.length)]) => {
const V = rnd(115, 160) * scale, c1 = FWC[pal[0]], c2 = FWC[pal[1]], n = Math.round(rnd(150, 210) * (.45 + .55 * Q) * (.6 + .4 * scale));
const sph = (k) => { const u = Math.random() * 2 - 1, a = Math.random() * TAU, sp = Math.sqrt(1 - u * u) * k; return [Math.cos(a) * sp, Math.sin(a) * sp]; };
if (type === 'peony' || type === 'chrys' || type === 'strobe') {
for (let i = 0; i < n; i++) { const [vx, vy] = sph(V * rnd(.92, 1.05)); add(x, y, vx, vy, i % 3 ? c1 : c2, { decay: rnd(.5, .72), drag: .975, g: 60, tr: type === 'chrys' ? 6 : 2, k: type === 'strobe' ? 1 : type === 'chrys' ? 7 : 0 }); }
} else if (type === 'willow') {
for (let i = 0; i < n; i++) { const [vx, vy] = sph(V * .78 * rnd(.9, 1.05)); add(x, y, vx, vy, FWC.gold, { decay: rnd(.24, .32), drag: .958, g: 30, tr: 3, s: 1.05, k: 2 }); }
} else if (type === 'ring') {
const tilt = rnd(.3, .7), rot = rnd(0, TAU), cr = Math.cos(rot), sr = Math.sin(rot), m = Math.round(n * .55);
for (let i = 0; i < m; i++) { const a = (i / m) * TAU, vx = Math.cos(a) * V, vy = Math.sin(a) * V * tilt; add(x, y, vx * cr - vy * sr, vx * sr + vy * cr, c1, { decay: rnd(.6, .72), drag: .975, g: 45, tr: 3 }); }
for (let i = 0; i < n * .3; i++) { const [vx, vy] = sph(V * .38); add(x, y, vx, vy, c2, { decay: rnd(.7, .9), drag: .97, g: 45, tr: 1 }); }
} else if (type === 'crossette') {
for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + rnd(-.12, .12); add(x, y, Math.cos(a) * V * .85, Math.sin(a) * V * .85, c1, { decay: 1.1, drag: .98, g: 40, tr: 4, k: 3, s: 1.35 }); }
} else if (type === 'palm') {
for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU - Math.PI / 2 + rnd(-.15, .15); add(x, y, Math.cos(a) * V * .95, Math.sin(a) * V * .95 - 15, FWC.gold, { decay: .42, drag: .972, g: 52, tr: 2, k: 4, s: 1.9 }); }
} else {
for (let i = 0; i < n * .85; i++) { const a = Math.random() * TAU, sp = V * 1.35 * (Math.random() < .55 ? rnd(.95, 1.05) : rnd(.45, .9)); add(x, y, Math.cos(a) * sp, Math.sin(a) * sp, i % 4 ? FWC.ice : FWC.white, { decay: rnd(1.05, 1.4), drag: .955, g: 22, tr: 9, s: .95 }); }
}
flashes.push({ x, y, life: 1, c: c1 === FWC.ice || c1 === FWC.blue ? SPR.washIce : SPR.washGold, s: 260 * scale });
for (let i = 0; i < 4; i++) smoke.push({ x: x + rnd(-40, 40) * scale, y: y + rnd(-30, 30) * scale, r: rnd(50, 90) * scale, life: 1, vx: rnd(-6, 6), vy: rnd(-3, 3) });
};
const shape = (x, y, pts, c = FWC.gold) => {
for (const [px, py] of pts) {
const a = Math.random() * TAU;
P.push({ x, y, vx: Math.cos(a) * 30, vy: Math.sin(a) * 30, life: 1, decay: 0, drag: 1, g: 0, c, s: 1, tr: 0, k: 6, tx: x + px, ty: y + py, age: 0, sx: x, sy: y, sw: rnd(-40, 40) });
}
flashes.push({ x, y, life: 1, c: SPR.washGold, s: 420 * scale });
};
return {
launch(x0, y0, x1, y1, type, pal, onBurst) { rockets.push({ x0, y0, x1, y1, x: x0, y: y0, t: 0, dur: rnd(.85, 1.15), type, pal, onBurst }); },
burst, shape,
get busy() { return rockets.length + P.length > 0 || flashes.length > 0; },
step(ctx, dt, still) {
ctx.globalCompositeOperation = 'lighter';
for (let i = smoke.length - 1; i >= 0; i--) {
const m = smoke[i];
m.life -= dt * .22;
if (m.life <= 0) { smoke.splice(i, 1); continue; }
m.x += m.vx * dt; m.y += m.vy * dt; m.r += dt * 9;
put(ctx, SPR.smoke, m.x, m.y, m.r * 2, m.life * .09);
}
for (let i = flashes.length - 1; i >= 0; i--) {
const f = flashes[i];
f.life -= dt * 2.6;
if (f.life <= 0) { flashes.splice(i, 1); continue; }
put(ctx, f.c, f.x, f.y, f.s * (1.2 - f.life * .2), f.life * .55);
put(ctx, SPR.white, f.x, f.y, 60 * scale * f.life, f.life * .9);
}
for (let i = rockets.length - 1; i >= 0; i--) {
const r = rockets[i];
r.t += dt / r.dur;
const e = out3(Math.min(1, r.t));
r.x = lerp(r.x0, r.x1, e); r.y = lerp(r.y0, r.y1, e);
put(ctx, SPR.gold, r.x, r.y, 14 * scale, .95);
put(ctx, SPR.white, r.x, r.y, 5, 1);
for (let k = 0; k < 2; k++) E.emit(r.x + rnd(-1.5, 1.5), r.y, rnd(-14, 14), rnd(20, 60), rnd(1.6, 2.6), .96, 40, Math.random() < .3 ? 1 : 3, 1);
if (r.t >= 1) {
rockets.splice(i, 1);
if (r.onBurst) r.onBurst(r.x, r.y); else burst(r.x, r.y, r.type, r.pal);
}
}
for (let i = P.length - 1; i >= 0; i--) {
const p = P[i];
p.age += dt;
if (p.k === 6) {
const k = Math.min(1, p.age / .95), e = out3(k);
if (p.age < 2.65) {
p.x = lerp(p.sx, p.tx, e) + Math.sin(e * Math.PI) * p.sw * .4; p.y = lerp(p.sy, p.ty, e) + Math.sin(e * Math.PI) * -18;
if (p.age >= 2.6) { p.vx = rnd(-8, 8); p.vy = rnd(-4, 10); p.decay = rnd(.55, .8); p.g = 26; p.drag = .985; p.tr = 2; }
}
}
p.life -= p.decay * dt;
if (p.life <= 0) {
if (p.k === 1) for (let j = 0; j < 3; j++) E.emit(p.x, p.y, rnd(-50, 50), rnd(-50, 50), rnd(5, 8), .9, 0, 1, 1);
P[i] = P[P.length - 1]; P.pop();
continue;
}
if (p.k === 3 && p.life < .5 && !p.split) {
p.split = true;
const a0 = Math.atan2(p.vy, p.vx) + Math.PI / 4, v = Math.hypot(p.vx, p.vy) * .9 + 40;
for (let j = 0; j < 4; j++) { const a = a0 + (j * Math.PI) / 2; add(p.x, p.y, Math.cos(a) * v, Math.sin(a) * v, p.c, { decay: rnd(1.1, 1.5), drag: .965, g: 50, tr: 3 }); }
P[i] = P[P.length - 1]; P.pop();
continue;
}
if (p.k !== 6 || p.age >= 2.65) {
const k = 1 - (1 - p.drag) * dt * 60;
p.vx *= k; p.vy = p.vy * k + p.g * dt;
p.x += p.vx * dt; p.y += p.vy * dt;
}
let a = p.life < .32 ? p.life / .32 : 1, c = p.c;
if (p.k === 1 && p.life < .62) a *= Math.random() < .45 ? 1.3 : .08;
if (p.k === 2) { c = p.life > .7 ? FWC.white : FWC.gold; if (Math.random() < dt * 9) E.emit(p.x, p.y, rnd(-4, 4), rnd(0, 10), rnd(.9, 1.4), .97, 26, p.life > .45 ? 0 : 3, 1); }
if (p.k === 4 && Math.random() < dt * 40) E.emit(p.x + rnd(-1, 1), p.y + rnd(-1, 1), rnd(-6, 6), rnd(0, 12), rnd(1.2, 1.9), .97, 30, 0, 1.2);
if (p.k === 7 && Math.random() < dt * 14) E.emit(p.x, p.y, p.vx * .1, p.vy * .1, rnd(2.2, 3), .95, 30, ecol(c), 1);
if (p.k === 6) a = p.age < 2.65 ? (.65 + .35 * Math.sin(p.age * 18 + i)) : a;
const R = c[0] * a, G = c[1] * a, B = c[2] * a, s = p.s;
PB.dot(p.x, p.y, R * 1.25 * s, G * 1.25 * s, B * 1.25 * s);
for (let j = 1; j <= p.tr; j++) {
const f = j * .011, fa = (1 - j / (p.tr + 1)) * .62;
PB.dot(p.x - p.vx * f, p.y - p.vy * f, R * fa, G * fa, B * fa);
}
if (s > 1.2 || (i % 9) === 0) put(ctx, s > 1.2 ? SPR.gold : (c === FWC.ice || c === FWC.blue ? SPR.ice : SPR.gold), p.x, p.y, 6 * s, a * .55);
}
E.step(still ? 0 : dt, (i) => {
const c = ECOL[E.col[i]], l = E.life[i], v = (l < .4 ? l / .4 : 1) * (E.sz[i] > 1.1 ? 1.15 : .8);
PB.dot(E.x[i], E.y[i], c[0] * v, c[1] * v, c[2] * v);
});
},
};
};
const stages = [];
let raf = 0, lastNow = 0, gN = 0, gS = 0;
const clearBand = (s) => { s.ctx.globalCompositeOperation = 'source-over'; s.ctx.globalAlpha = 1; s.ctx.clearRect(0, 0, s.w, s.h); };
const loop = (now) => {
raf = 0;
const raw = Math.max(0, (now - lastNow) / 1000), dt = Math.min(.05, raw);
lastNow = now;
let any = false;
const vh = innerHeight;
for (const s of stages) {
if (!s.vis || !s.ready) continue;
const r = s.c.getBoundingClientRect();
s.y0 = clamp(-r.top - 140, 0, s.h); s.y1 = clamp(vh - r.top + 140, 0, s.h);
s.t += dt;
s.ctx.globalCompositeOperation = 'source-over';
s.ctx.globalAlpha = 1;
s.fn.frame(s, dt);
any = true;
}
if (MG.on) { MG.frame(dt); any = true; }
if (raw > 0 && raw < .25) { gS += raw; gN++; }
if (gN >= 30) {
const avg = gS / gN;
if (avg > 1 / 45) Q = Math.max(.3, Q * .85);
else if (avg < 1 / 56 && Q < QMAX) Q = Math.min(QMAX, Q * 1.05);
gS = gN = 0;
}
if (any && !document.hidden) raf = requestAnimationFrame(loop);
};
const kick = () => { if (!raf && !reduce && !document.hidden) { lastNow = performance.now(); gS = gN = 0; raf = requestAnimationFrame(loop); } };
document.addEventListener('visibilitychange', kick);
const visIO = 'IntersectionObserver' in window ? new IntersectionObserver((es) => {
for (const e of es) {
const s = e.target._stage;
if (!s) continue;
s.vis = e.isIntersecting;
if (s.vis) { s.fit(); kick(); }
}
}, { rootMargin: '160px 0px' }) : null;
const makeStage = (canvas, fn) => {
const s = { c: canvas, ctx: canvas.getContext('2d'), fn, w: 0, h: 0, t: 0, vis: false, ready: false, revealed: false, r0: 0, y0: 0, y1: 0 };
s.fit = () => {
const w = canvas.clientWidth, h = canvas.clientHeight;
if (!w || !h || (w === s.w && h === s.h)) return false;
s.w = w; s.h = h; s.y0 = 0; s.y1 = h;
canvas.width = Math.round(w * DPR); canvas.height = Math.round(h * DPR);
s.ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
if (fn.layout) fn.layout(s);
s.ready = true;
if (reduce && fn.still) { s.ctx.globalCompositeOperation = 'source-over'; s.ctx.globalAlpha = 1; fn.still(s); }
return true;
};
s.reveal = () => {
if (s.revealed) return;
s.revealed = true; s.r0 = s.t;
if (fn.reveal) fn.reveal(s);
if (reduce && fn.still && s.ready) fn.still(s);
};
canvas._stage = s;
stages.push(s);
if ('ResizeObserver' in window) new ResizeObserver(() => s.fit()).observe(canvas);
else addEventListener('resize', () => s.fit());
s.fit();
if (visIO) visIO.observe(canvas); else { s.vis = true; kick(); }
return s;
};
const arrive = (sec) => {
sec.classList.add('is-in');
const cv = $('.fx', sec);
if (cv && cv._stage) cv._stage.reveal();
};
const revIO = 'IntersectionObserver' in window ? new IntersectionObserver((es) => {
for (const e of es) if (e.isIntersecting) { revIO.unobserve(e.target); arrive(e.target); }
}, { rootMargin: '0px 0px -22% 0px' }) : null;
$$('.sec').forEach((sec) => $$('.rise', sec).forEach((el, i) => el.style.setProperty('--d', `${(i * .12).toFixed(2)}s`)));
let fontsReady = false;
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => {
fontsReady = true;
fitName();
for (const s of stages) { s.w = 0; s.fit(); }
MG.refit();
});
addEventListener('resize', fitName, { passive: true });
const refitAll = () => { for (const s of stages) { s.w = 0; s.fit(); } };
addEventListener('load', refitAll);
addEventListener('orientationchange', () => setTimeout(refitAll, 300));
if (window.visualViewport) { let vvH = visualViewport.height; visualViewport.addEventListener('resize', () => { if (Math.abs(visualViewport.height - vvH) > 120) { vvH = visualViewport.height; refitAll(); } }); }
const MG = (() => {
const c = $('#fx-magic');
if (!c || reduce) return { on: false, frame() {}, refit() {}, word() {}, words: [] };
const ctx = c.getContext('2d'), dust = Pool(700), glints = [], words = [];
let w = 0, h = 0, t = 0, lx = null, ly = null, lt = 0, bok = [];
const fit = () => {
const W = c.clientWidth, H = c.clientHeight;
if (!W || !H || (W === w && H === h)) return;
w = W; h = H;
c.width = Math.round(w * DPR); c.height = Math.round(h * DPR);
ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
const rng = mulberry(77);
bok = Array.from({ length: 7 }, (_, i) => ({ x: (i % 2 ? .02 + rng() * .2 : .78 + rng() * .2) * w, y: rng() * (h + 240), s: 60 + rng() * 120, a: .035 + rng() * .05, par: .25 + rng() * .35, vx: (rng() - .5) * 5, ph: rng() * TAU, spr: [SPR.bokIce, SPR.bokGold, SPR.bokBlue][i % 3] }));
};
if ('ResizeObserver' in window) new ResizeObserver(fit).observe(c); else addEventListener('resize', fit);
fit();
const charRects = (el) => {
const out = [], base = el.getBoundingClientRect(), rg = document.createRange();
const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
for (let n = tw.nextNode(); n; n = tw.nextNode()) {
const s = n.textContent;
for (let i = 0; i < s.length; i++) {
if (/\s/.test(s[i])) continue;
rg.setStart(n, i); rg.setEnd(n, i + 1);
const r = rg.getBoundingClientRect();
if (r.width && r.height) out.push({ x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height });
}
}
return out;
};
const emit = (x, y, n, burst) => {
for (let i = 0; i < n; i++) {
const a = Math.random() * TAU, v = burst ? rnd(30, 110) : rnd(4, 26);
dust.emit(x + rnd(-3, 3), y + rnd(-3, 3), Math.cos(a) * v, Math.sin(a) * v + 6, rnd(.65, 1.25), burst ? .93 : .965, 20, Math.random() < .72 ? 0 : (Math.random() < .5 ? 1 : 2), rnd(2.4, 6));
}
};
const move = (cx, cy) => {
if (!MG.on) return;
const r = c.getBoundingClientRect(), x = cx - r.left, y = cy - r.top, now = performance.now();
if (lx != null && now - lt < 140) {
const d = Math.hypot(x - lx, y - ly), n = Math.min(12, Math.floor(d / 8));
for (let k = 1; k <= n; k++) emit(lerp(lx, x, k / n), lerp(ly, y, k / n), 1);
} else emit(x, y, 2);
lx = x; ly = y; lt = now;
kick();
};
const tap = (cx, cy) => {
if (!MG.on) return;
const r = c.getBoundingClientRect();
lx = null;
emit(cx - r.left, cy - r.top, 16, true);
kick();
};
addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') move(e.clientX, e.clientY); }, { passive: true });
addEventListener('touchmove', (e) => { const p = e.touches[0]; if (p) move(p.clientX, p.clientY); }, { passive: true });
addEventListener('pointerdown', (e) => tap(e.clientX, e.clientY), { passive: true });
const api = {
on: false, words,
refit() { for (const wd of words) wd.rects = null; fit(); },
word(el, ok, rate = .8, spr = SPR.glintGold) { if (el) words.push({ el, ok, rate, spr, rects: null }); },
frame(dt) {
if (!w) return;
t += dt;
ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
ctx.clearRect(0, 0, w, h);
ctx.globalCompositeOperation = 'lighter';
const sy = scrollY, cr = c.getBoundingClientRect();
for (const b of bok) {
b.x += b.vx * dt;
if (b.x < -b.s) b.x = w + b.s; else if (b.x > w + b.s) b.x = -b.s;
const y = (((b.y - sy * b.par) % (h + 240)) + h + 240) % (h + 240) - 120;
put(ctx, b.spr, b.x, y, b.s, b.a * (.7 + .3 * Math.sin(t * .5 + b.ph)));
}
for (const wd of words) {
if (Math.random() > dt * wd.rate) continue;
const r = wd.el.getBoundingClientRect();
if (r.bottom < 0 || r.top > h || !r.width || !wd.ok()) continue;
if (!wd.rects) wd.rects = charRects(wd.el);
if (!wd.rects.length) continue;
const q = wd.rects[Math.floor(Math.random() * wd.rects.length)];
glints.push({ el: wd.el, x: q.x + q.w * rnd(.2, .8), y: q.y + q.h * rnd(.22, .6), s: Math.min(52, q.h * rnd(.6, 1)), life: 0, dur: rnd(.5, .85), spr: wd.spr, rot: rnd(-.25, .25) });
}
for (let i = glints.length - 1; i >= 0; i--) {
const g = glints[i];
g.life += dt / g.dur;
if (g.life >= 1) { glints.splice(i, 1); continue; }
const r = g.el.getBoundingClientRect(), e = Math.sin(Math.PI * g.life);
putRot(ctx, g.spr, r.left - cr.left + g.x, r.top - cr.top + g.y, g.s * (.35 + .65 * e), e, g.rot + g.life * .5);
}
dust.step(dt, (i) => {
const l = dust.life[i], k = dust.col[i], tw = .55 + .45 * Math.sin(t * 22 + dust.ph[i]);
put(ctx, PSPR[k], dust.x[i], dust.y[i], dust.sz[i] * (.5 + .5 * l), l * tw * .95);
if (dust.sz[i] > 5.4 && l > .5) put(ctx, SPR.glintGold, dust.x[i], dust.y[i], 16 * l, (l - .5) * tw * 1.4);
});
},
};
return api;
})();
let opened = false;
const autoBtn = $('#auto-btn'), autoLabel = $('#auto-label');
const SPEED = 74, REST = 2800, FIRST = 5500;
let autoWanted = false, autoRun = false, autoOver = false, autoPos = 0, autoT = 0, autoRaf = 0, restTimer = 0;
const autoLimit = () => document.documentElement.scrollHeight - innerHeight;
const busy = () => !!$('dialog[open]')
|| (/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') && !/^(radio|checkbox)$/.test((document.activeElement || {}).type || ''));
const syncAuto = () => {
autoBtn.hidden = autoOver;
autoBtn.setAttribute('aria-pressed', String(autoWanted));
autoLabel.textContent = autoWanted ? 'Түр зогсоох' : 'Автоматаар үзэх';
};
const endAuto = () => { autoOver = true; autoRun = false; autoWanted = false; cancelAnimationFrame(autoRaf); clearTimeout(restTimer); syncAuto(); };
const autoStep = (now) => {
if (!autoRun) return;
const dt = Math.min(.05, (now - autoT) / 1000);
autoT = now;
if (!document.hidden && !busy()) {
if (scrollY >= autoLimit() - .5) { endAuto(); return; }
if (Math.abs(scrollY - autoPos) > 2) autoPos = scrollY;
autoPos += SPEED * dt;
window.scrollTo({ top: autoPos, behavior: 'instant' });
} else autoPos = scrollY;
autoRaf = requestAnimationFrame(autoStep);
};
const autoGo = () => {
if (autoOver || autoRun || !autoWanted) return;
if (scrollY >= autoLimit() - .5) { endAuto(); return; }
autoRun = true; autoPos = scrollY; autoT = performance.now();
autoRaf = requestAnimationFrame(autoStep);
};
const autoHold = (e) => {
if (autoOver || !autoWanted) return;
if (e && e.target && e.target.closest && e.target.closest('#auto-btn')) return;
if (e && e.type === 'keydown' && !['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) return;
autoRun = false; cancelAnimationFrame(autoRaf); clearTimeout(restTimer);
restTimer = setTimeout(autoGo, REST);
};
function armAuto() {
if (reduce) { autoOver = true; syncAuto(); return; }
autoWanted = true; syncAuto();
for (const t of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(t, autoHold, { passive: true });
restTimer = setTimeout(autoGo, FIRST);
}
autoBtn.addEventListener('click', () => {
if (autoOver) return;
autoWanted = !autoWanted;
clearTimeout(restTimer);
if (autoWanted) autoGo(); else { autoRun = false; cancelAnimationFrame(autoRaf); }
syncAuto();
});
addEventListener('scroll', () => { if (!autoOver && opened && scrollY >= autoLimit() - .5) endAuto(); }, { passive: true });

;document.documentElement.dataset.fiber='d953071a';
