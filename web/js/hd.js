// Hand-Drawn Rendering Engine (벡터): 연필선 + 색연필 채색.
// - 모든 난수는 seed 고정 → 같은 물체는 항상 같은 그림(프레임 깜빡임 없음).
// - I(강도 0..1)=0 이면 깨끗한 벡터, 1 이면 Style DNA 설정대로의 손그림.
// - perfect-freehand(MIT)로 필압이 있는 획의 윤곽을 만든다.
import { getStroke } from '../vendor/perfect-freehand.mjs';

export const HD = {
  intensity: 0.75,
  style: {
    line: { pressureVariation: 0.18, irregularity: 0.35, tremor: 0.25, gapChance: 0.06, overshoot: 0.5, taper: 0.25, pencilGrain: 0.22 },
    coloring: { crayonGrain: 0.28, strokeDirectionDeg: -32, directionJitterDeg: 14, paperGap: 0.05, edgeMiss: 0.25 },
    paper: '#fdf6ed', outline: '#2c1a0e',
  },
  setStyle(profile) {
    if (!profile) return;
    Object.assign(this.style.line, profile.line || {});
    Object.assign(this.style.coloring, profile.coloring || {});
    this.style.paper = profile.palette?.paper || this.style.paper;
    this.style.outline = profile.palette?.outline || this.style.outline;
    if (profile.render?.intensity != null) this.intensity = profile.render.intensity;
  },
};

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function vnoise(seed) {
  const r = mulberry(seed); const tab = new Float32Array(256); for (let i = 0; i < 256; i++) tab[i] = r() * 2 - 1;
  return (t) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); const a = tab[i & 255], b = tab[(i + 1) & 255]; return a + (b - a) * u; };
}

// ---------- 기하 ----------
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function pathLen(p) { let s = 0; for (let i = 1; i < p.length; i++) s += dist(p[i - 1], p[i]); return s; }
export function resample(pts, step, closed = false) {
  const p = closed ? pts.concat([pts[0]]) : pts; if (p.length < 2) return pts.slice();
  const out = [p[0].slice(0, 2)]; let acc = 0;
  for (let i = 1; i < p.length; i++) {
    let a = p[i - 1], b = p[i], d = dist(a, b); if (d === 0) continue;
    while (acc + d >= step) { const t = (step - acc) / d; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; out.push(a); d = dist(a, b); acc = 0; }
    acc += d;
  }
  if (!closed) { const l = p[p.length - 1]; if (dist(out[out.length - 1], l) > step * 0.3) out.push(l.slice(0, 2)); }
  return out;
}
export function chaikin(pts, it = 2, closed = false) {
  let p = pts;
  for (let k = 0; k < it; k++) {
    const q = []; const n = p.length;
    if (!closed) q.push(p[0]);
    for (let i = 0; i < (closed ? n : n - 1); i++) { const a = p[i], b = p[(i + 1) % n]; q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }
    if (!closed) q.push(p[n - 1]); p = q;
  }
  return p;
}
export function ellipse(cx, cy, rx, ry, n = 40, a0 = 0, a1 = Math.PI * 2) { const o = []; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i / (a1 - a0 >= Math.PI * 2 - 1e-6 ? n : n - 1)); o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return o; }
export function rrect(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2); const o = []; const q = (cx, cy, a0) => { for (let i = 0; i <= 5; i++) { const a = a0 + (Math.PI / 2) * (i / 5); o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  q(x + w - r, y + r, -Math.PI / 2); q(x + w - r, y + h - r, 0); q(x + r, y + h - r, Math.PI / 2); q(x + r, y + r, Math.PI); return o;
}
export function quad(p0, p1, p2, n = 14) { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]); } return o; }
export function bbox(pts) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1]; } return [x0, y0, x1, y1]; }
export function xform(pts, { tx = 0, ty = 0, s = 1, sx, sy, rot = 0, cx = 0, cy = 0 } = {}) {
  const c = Math.cos(rot), n = Math.sin(rot); sx = sx ?? s; sy = sy ?? s;
  return pts.map(([x, y]) => { x = (x - cx) * sx; y = (y - cy) * sy; return [x * c - y * n + cx + tx, x * n + y * c + cy + ty]; });
}
export function mix(c1, c2, t) { const a = hex(c1), b = hex(c2); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`; }
export function hex(c) { if (c.startsWith('rgb')) return c.match(/\d+/g).slice(0, 3).map(Number); c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); }

// ---------- 스크래치 캔버스 & 입자 ----------
let _scratch = null;
function scratch(w, h) {
  if (!_scratch || _scratch.width < w || _scratch.height < h) { _scratch = document.createElement('canvas'); _scratch.width = Math.max(w, _scratch?.width || 0); _scratch.height = Math.max(h, _scratch?.height || 0); }
  const c = _scratch.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, w, h); return c;
}
const _grain = new Map();
function grainTile(kind) {   // kind: 'pencil'(선의 빈 입자) | 'paper'(채색면 종이 여백)
  if (_grain.has(kind)) return _grain.get(kind);
  const n = 192, cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'); const im = c.createImageData(n, n); const r = mulberry(kind === 'pencil' ? 77 : 1234);
  const base = new Float32Array(n * n); for (let i = 0; i < n * n; i++) base[i] = r();
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x; // 이웃과 살짝 섞어 덩어리진 입자
    const v = (base[i] * 2 + base[y * n + ((x + 1) % n)] + base[((y + 1) % n) * n + x]) / 4;
    const a = kind === 'pencil' ? Math.max(0, v - 0.52) * 4.2 : Math.max(0, v - 0.58) * 5;
    im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = Math.min(255, a * 255);
  }
  c.putImageData(im, 0, 0); _grain.set(kind, cv); return cv;
}
const _ptile = new Map();
function paperTile(paper) { if (_ptile.has(paper)) return _ptile.get(paper); const t = document.createElement('canvas'); t.width = t.height = 192; const tc = t.getContext('2d'); tc.fillStyle = paper; tc.fillRect(0, 0, 192, 192); tc.globalCompositeOperation = 'destination-in'; tc.drawImage(grainTile('paper'), 0, 0); _ptile.set(paper, t); return t; }
// fn(sctx)로 그린 것에 입자를 입혀 ctx에 합성한다(대상 ctx의 변환을 그대로 따른다).
export function paint(ctx, fn, { grain = 0, seed = 1 } = {}) {
  const W = ctx.canvas.width, H = ctx.canvas.height; const s = scratch(W, H);
  s.setTransform(ctx.getTransform()); fn(s);
  if (grain > 0.005) {
    s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'destination-out'; s.globalAlpha = Math.min(1, grain);
    const r = mulberry(seed); const pat = s.createPattern(grainTile('pencil'), 'repeat'); s.translate(Math.floor(r() * 192), Math.floor(r() * 192)); s.fillStyle = pat; s.fillRect(-192, -192, W + 384, H + 384);
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(_scratch, 0, 0, W, H, 0, 0, W, H); ctx.restore();
}

// ---------- 연필선 ----------
// 선의 중심선을 손으로 그은 것처럼 느리게 흔든다. wob: 흔들림 배율(정체성 보호 부위는 작게).
export function wobble(pts, { size = 10, seed = 1, closed = false, I = HD.intensity, wob = 1 } = {}) {
  const st = HD.style.line; const P = resample(pts, Math.max(2.5, size * 0.55), closed); const n = P.length;
  if (I <= 0 || wob <= 0 || n < 3) return P;
  const n1 = vnoise(seed), n2 = vnoise(seed + 101); const A1 = st.irregularity * size * 0.42 * I * wob, A2 = st.tremor * size * 0.11 * I * wob, L1 = size * 13, L2 = size * 2.2;
  const out = []; let s = 0; let off0 = null;
  for (let i = 0; i < n; i++) {
    const a = P[(i - 1 + n) % n], b = P[(i + 1) % n], p = P[i]; const pa = closed || i > 0 ? a : p, pb = closed || i < n - 1 ? b : p;
    let tx = pb[0] - pa[0], ty = pb[1] - pa[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const v1 = [p[0] - pa[0], p[1] - pa[1]], v2 = [pb[0] - p[0], pb[1] - p[1]]; const turn = Math.abs(Math.atan2(v1[0] * v2[1] - v1[1] * v2[0], v1[0] * v2[0] + v1[1] * v2[1])) || 0;
    let off = A1 * n1(s / L1) + A2 * (0.4 + Math.min(1, turn * 5)) * n2(s / L2);
    if (off0 === null) off0 = off;
    if (closed && i > n * 0.9) { const u = (i - n * 0.9) / (n * 0.1); off = off + (off0 - off) * u * 0.6; }  // 끝이 시작점과 '거의' 만나도록
    out.push([p[0] - ty * off, p[1] + tx * off]); if (i > 0) s += dist(P[i - 1], p);
  }
  return out;
}
function strokePath(P, size, seed, open, I) {
  const st = HD.style.line; const n3 = vnoise(seed + 7); let s = 0;
  const pts = P.map((p, i) => { if (i > 0) s += dist(P[i - 1], p); const pr = 0.5 + st.pressureVariation * I * 1.1 * n3(s / (size * 9)); return [p[0], p[1], Math.max(0.22, Math.min(0.85, pr))]; });
  const tp = open ? size * st.taper * 2.2 * I : 0;
  const poly = getStroke(pts, { size, thinning: 0.55, smoothing: 0.5, streamline: 0.32, simulatePressure: false, last: true, start: { taper: tp, cap: true }, end: { taper: tp, cap: true } });
  const path = new Path2D(); if (!poly.length) return path; path.moveTo(poly[0][0], poly[0][1]); for (let i = 1; i < poly.length; i++) path.lineTo(poly[i][0], poly[i][1]); path.closePath(); return path;
}
// pts: 중심선. opts.pre=true 면 이미 흔들린 점(추가 흔들림 없음).
export function drawStroke(ctx, pts, { size = 10, color = HD.style.outline, seed = 1, closed = false, I = HD.intensity, wob = 1, pre = false, grain = true, gaps = true } = {}) {
  if (!pts || pts.length < 2) return;
  let P = pre ? pts.slice() : wobble(pts, { size, seed, closed, I, wob });
  const st = HD.style.line; const r = mulberry(seed + 31);
  if (closed) { const k = Math.max(2, Math.round(st.overshoot * I * 2.2 + 1)); P = P.concat(P.slice(0, k)); }   // 시작점을 살짝 지나치는 겹침
  const segs = []; const len = pathLen(P);
  if (gaps && I > 0 && len > size * 14 && r() < st.gapChance * I * (len / (size * 30) + 1)) {   // 가끔 선이 살짝 끊김
    const cut = Math.floor(P.length * (0.25 + r() * 0.5)), g = Math.max(1, Math.round(1 + r() * 1.5)); segs.push(P.slice(0, cut), P.slice(cut + g));
  } else segs.push(P);
  paint(ctx, (s) => { s.fillStyle = color; for (const sg of segs) if (sg.length > 1) s.fill(strokePath(sg, size, seed, !closed || segs.length > 1, I)); },
    { grain: grain ? st.pencilGrain * I * 0.9 : 0, seed });
}

// ---------- 색연필 채색 ----------
export function drawFill(ctx, pts, { color, seed = 1, I = HD.intensity, lineSize = 10, texture = true } = {}) {
  if (!pts || pts.length < 3) return;
  const c = HD.style.coloring, paper = HD.style.paper; const r = mulberry(seed + 5);
  paint(ctx, (s) => {
    const path = new Path2D(); path.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) path.lineTo(pts[i][0], pts[i][1]); path.closePath();
    s.fillStyle = color; s.fill(path);
    if (!texture || I <= 0.01) return;
    s.globalCompositeOperation = 'source-atop'; s.lineCap = 'round';
    const [x0, y0, x1, y1] = bbox(pts); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, diag = Math.hypot(x1 - x0, y1 - y0);
    const ang = (c.strokeDirectionDeg + (r() - 0.5) * 2 * c.directionJitterDeg) * Math.PI / 180; const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
    const sp = Math.max(4, lineSize * 0.85); const cnt = Math.min(220, Math.ceil(diag / sp)); const light = mix(color, paper, 0.55), dark = mix(color, '#3a2416', 0.16);
    for (let i = 0; i < cnt; i++) {      // 한 방향으로 겹쳐 칠한 결
      const o = (i / cnt - 0.5) * diag + (r() - 0.5) * sp; const a0 = -diag / 2 * (0.55 + r() * 0.5), a1 = diag / 2 * (0.55 + r() * 0.5); const bend = (r() - 0.5) * sp * 1.6;
      s.beginPath(); s.moveTo(cx + nx * o + dx * a0, cy + ny * o + dy * a0); s.quadraticCurveTo(cx + nx * (o + bend), cy + ny * (o + bend), cx + nx * o + dx * a1, cy + ny * o + dy * a1);
      s.strokeStyle = r() < 0.72 ? light : dark; s.globalAlpha = Math.min(0.5, (0.05 + r() * 0.16) * c.crayonGrain * I * 2.4); s.lineWidth = sp * (0.5 + r() * 1.1); s.stroke();
    }
    s.globalAlpha = Math.min(0.9, c.paperGap * I * 6); s.fillStyle = s.createPattern(paperTile(paper), 'repeat');
    s.save(); s.translate(Math.floor(r() * 192), Math.floor(r() * 192)); s.fillRect(x0 - 400, y0 - 400, x1 - x0 + 800, y1 - y0 + 800); s.restore();
    const per = pathLen(pts); const miss = Math.round(per / (lineSize * 9) * c.edgeMiss * I * 2);    // 외곽선 안쪽의 덜 칠한 자리
    s.fillStyle = paper;
    for (let i = 0; i < miss; i++) { const p = pts[Math.floor(r() * pts.length)]; const vx = cx - p[0], vy = cy - p[1], vl = Math.hypot(vx, vy) || 1; const rad = lineSize * (0.5 + r() * 0.9); s.globalAlpha = 0.35 + r() * 0.35; s.beginPath(); s.ellipse(p[0] + vx / vl * lineSize * 0.9, p[1] + vy / vl * lineSize * 0.9, rad * 1.6, rad * 0.7, Math.atan2(vy, vx) + Math.PI / 2, 0, 7); s.fill(); }
  });
}

// 닫힌 도형 한 번에: 같은 흔들림으로 채색 + 외곽선.
export function shape(ctx, pts, { fill, stroke = HD.style.outline, size = 10, seed = 1, closed = true, I = HD.intensity, wob = 1, texture = true } = {}) {
  const W = wobble(pts, { size, seed, closed, I, wob });
  if (fill && closed) drawFill(ctx, W, { color: fill, seed, I, lineSize: size, texture });
  if (stroke && size > 0) drawStroke(ctx, W, { size, color: stroke, seed, closed, I, pre: true });
  return W;
}
export { getStroke };
