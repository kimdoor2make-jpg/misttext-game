// 장면(컷) 렌더러: 편집기·내보내기·릴스가 모두 이 한 벌의 코드로 그린다(미리보기 = 결과물).
import { HD, drawStroke, shape, ellipse, rrect, mulberry, hash, vnoise, paint, getStroke } from './hd.js';
import { DEFS, drawDef, cloudPts } from './shapes.js';
import { S, img, assetUrl, variationUrl } from './store.js';
import { renderChar, canBlink } from './rig.js';

export const FORMATS = { '1080x1350': [1080, 1350, '세로형 인스타툰 (4:5)'], '1080x1080': [1080, 1080, '정사각형 만화 (1:1)'], '1080x1920': [1080, 1920, '릴스·스토리 (9:16)'] };
export const FONTS = [['Gaegu', '개구체 (OFL)'], ['Gaegu Bold', '개구체 굵게 (OFL)'], ['Nanum Pen Script', '나눔손글씨 펜 (OFL)'], ['Hi Melody', '하이멜로디 (OFL)']];
const D2R = Math.PI / 180;
export const boxes = new Map();    // id → {cx, cy, w, h, rot} (선택·히트 테스트용)
let pending = 0;
let Q = 1;                         // 출력 배율(고해상도 내보내기·썸네일)                   // 아직 도착하지 않은 이미지 수(내보내기 전 대기용)
export const lineBase = () => { const r = S.style?.line?.widthRangePx_at1080 || [9, 14]; return (r[0] + r[1]) / 2; };

const _oc = new Map();
function cached(key, make) { let v = _oc.get(key); if (v) { _oc.delete(key); _oc.set(key, v); return v; } v = make(); _oc.set(key, v); while (_oc.size > 160) _oc.delete(_oc.keys().next().value); return v; }
export function clearRenderCache() { _oc.clear(); }
const styleRev = () => `${S.style?.history?.length || 0}|${HD.intensity}`;
const seedOf = (o) => (o.seed ?? hash(o.id || 'x')) >>> 0;

// ---------- 손글씨 텍스트 ----------
function fontStr(font, size) { const bold = /Bold$/.test(font); return `${bold ? '700 ' : ''}${size}px "${font.replace(/ Bold$/, '')}", "Gaegu", sans-serif`; }
function wrapText(ctx, text, maxW) {
  const lines = [];
  for (const para of String(text).split('\n')) {
    let cur = '';
    for (const word of para.split(/(\s+)/)) {
      if (ctx.measureText(cur + word).width <= maxW || !cur) { if (ctx.measureText(cur + word).width > maxW && !cur) { for (const ch of word) { if (ctx.measureText(cur + ch).width > maxW && cur) { lines.push(cur); cur = ''; } cur += ch; } } else cur += word; }
      else { lines.push(cur.trimEnd()); cur = word.trimStart(); }
    }
    lines.push(cur.trimEnd());
  }
  return lines;
}
// 글자마다 크기·기준선·기울기·간격을 아주 조금씩 다르게(시드 고정). 사용자의 필체를 흉내 내는 것은 아니다.
export function drawHandText(ctx, text, cx, cy, { font = 'Gaegu', size = 44, color = '#2c1a0e', maxW = 600, seed = 1, lineH = 1.18, align = 'center', outline = null, measureOnly = false } = {}) {
  const hw = S.style?.handwriting || {}; const J = HD.intensity > 0 ? 1 : 0; const r = mulberry(seed);
  ctx.save(); ctx.font = fontStr(font, size); ctx.textBaseline = 'middle';
  const lines = wrapText(ctx, text, maxW); const widths = lines.map(l => ctx.measureText(l).width * (1 + (hw.spacingJitter ?? 0.04) * 0.5)); const W = Math.max(1, ...widths), H = lines.length * size * lineH;
  if (measureOnly) { ctx.restore(); return { w: W, h: H, lines: lines.length }; }
  lines.forEach((ln, li) => {
    let x = align === 'center' ? cx - widths[li] / 2 : align === 'right' ? cx + W / 2 - widths[li] : cx - W / 2; const y = cy - H / 2 + size * lineH * (li + 0.5);
    for (const ch of ln) {
      const w = ctx.measureText(ch).width; const js = 1 + (r() - 0.5) * 2 * (hw.sizeJitter ?? 0.05) * J, dy = (r() - 0.5) * 2 * (hw.baselineJitter ?? 0.04) * size * J, rot = (r() - 0.5) * 2 * (hw.rotationJitterDeg ?? 2) * D2R * J, sp = 1 + (r() - 0.5) * 2 * (hw.spacingJitter ?? 0.04) * J;
      if (ch.trim()) { ctx.save(); ctx.translate(x + w / 2, y + dy); ctx.rotate(rot); ctx.scale(js, js); ctx.textAlign = 'center';
        if (outline) { ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.22; ctx.strokeStyle = outline; ctx.strokeText(ch, 0, 0); }
        ctx.fillStyle = color; ctx.fillText(ch, 0, 0); ctx.restore(); }
      x += w * sp;
    }
  });
  ctx.restore(); return { w: W, h: H, lines: lines.length };
}

// ---------- 물체별 캔버스 ----------
function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(2, Math.ceil(w)); c.height = Math.max(2, Math.ceil(h)); return c; }

function propCanvas(o) {
  const def = DEFS[o.def]; if (!def) return null; const size = Math.max(8, o.size || 200); const q = Math.max(4, Math.round(size / 4) * 4); const QQ = Q;
  return cached(`p|${QQ}|${o.def}|${q}|${seedOf(o)}|${o.hd === false}|${styleRev()}`, () => {
    const u = q / def.w, line = lineBase() * (S.style?.props?.lineScale ?? 0.8) * (o.lineScale || 1), m = line * 2 + 8; const cv = mk((def.w * u + m * 2) * QQ, (def.h * u + m * 2) * QQ); const ctx = cv.getContext('2d'); ctx.scale(QQ, QQ);
    drawDef(ctx, o.def, { u, line, seed: seedOf(o), pal: S.pal, ox: m, oy: m, I: o.hd === false ? 0 : HD.intensity });
    return { canvas: cv, ax: cv.width / 2, ay: cv.height / 2, w: def.w * u, h: def.h * u, k: 1 / QQ };
  });
}
function bubblePts(o) {
  const w = o.w, h = o.h; let pts;
  if (o.shape === 'box') return rrect(-w / 2, -h / 2, w, h, 26);
  if (o.shape === 'shout') { pts = []; const n = 22; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = i % 2 ? 1 : 0.8; pts.push([Math.cos(a) * w / 2 * rr, Math.sin(a) * h / 2 * rr]); } return pts; }
  if (o.shape === 'cloud') return cloudPts(0, 0, w / 2 * 0.9, h / 2 * 0.88, 9);
  pts = ellipse(0, 0, w / 2, h / 2, 56);
  if (o.tail) {   // 꼬리를 한 도형으로 이어 붙인다
    const ta = Math.atan2(o.tail.y / h, o.tail.x / w); const n = pts.length; let bi = 0, bd = 9;
    pts.forEach((p, i) => { const a = Math.atan2(p[1] / h, p[0] / w); let d = Math.abs(a - ta); if (d > Math.PI) d = Math.PI * 2 - d; if (d < bd) { bd = d; bi = i; } });
    const span = 3; const out = [];
    for (let i = 0; i < n; i++) { const d = ((i - bi + n) % n); if (d === 0) out.push([o.tail.x, o.tail.y]); else if (d < span || d > n - span) continue; else out.push(pts[i]); }
    return out;
  }
  return pts;
}
function bubbleCanvas(o) {
  const b = S.style?.bubble || {}; const tx = o.tail ? Math.abs(o.tail.x) : 0, ty = o.tail ? Math.abs(o.tail.y) : 0; const W = Math.max(o.w / 2, tx) * 2 + 60, H = Math.max(o.h / 2, ty) * 2 + 60;
  const QQ = Q; return cached(`b|${QQ}|${JSON.stringify([o.w, o.h, o.shape, o.tail, o.text, o.font, o.fontSize, o.color, o.fill, o.confirmed])}|${seedOf(o)}|${styleRev()}`, () => {
    const cv = mk(W * QQ, H * QQ), ctx = cv.getContext('2d'); ctx.scale(QQ, QQ); ctx.translate(W / 2, H / 2); const line = lineBase() * (b.lineScale ?? 0.75);
    shape(ctx, bubblePts(o), { fill: o.fill || b.fill || '#fffdf8', stroke: S.pal.outline, size: line, seed: seedOf(o), texture: false });
    if (o.shape === 'cloud' && o.tail) { const d = Math.hypot(o.tail.x, o.tail.y); [0.72, 0.9].forEach((t, i) => shape(ctx, ellipse(o.tail.x * t, o.tail.y * t, 16 - i * 6, 13 - i * 5, 14), { fill: o.fill || '#fffdf8', size: line * 0.8, seed: seedOf(o) + 5 + i, texture: false })); }
    const maxW = o.w * (o.shape === 'box' ? 0.86 : 0.72), maxH = o.h * (o.shape === 'box' ? 0.8 : 0.66); let fs = o.fontSize || 46; const font = o.font || S.style?.handwriting?.font || 'Gaegu';
    for (let i = 0; i < 24; i++) { const m = drawHandText(ctx, o.text || '', 0, 0, { font, size: fs, maxW, measureOnly: true }); if (m.h <= maxH && m.w <= maxW + 2) break; fs *= 0.93; }
    drawHandText(ctx, o.text || '', 0, 0, { font, size: fs, maxW, color: o.color || S.pal.outline, seed: seedOf(o) + 99 });
    return { canvas: cv, ax: cv.width / 2, ay: cv.height / 2, w: o.w, h: o.h, k: 1 / QQ };
  });
}
function textCanvas(o) {
  const QQ = Q; return cached(`t|${QQ}|${JSON.stringify([o.text, o.font, o.fontSize, o.color, o.outline, o.maxW])}|${seedOf(o)}|${styleRev()}`, () => {
    const fs = o.fontSize || 60, font = o.font || 'Gaegu'; const probe = mk(4, 4).getContext('2d'); const m = drawHandText(probe, o.text || '', 0, 0, { font, size: fs, maxW: o.maxW || 900, measureOnly: true });
    const W = m.w + fs * 1.2, H = m.h + fs * 0.9; const cv = mk(W * QQ, H * QQ), ctx = cv.getContext('2d'); ctx.scale(QQ, QQ);
    drawHandText(ctx, o.text || '', W / 2, H / 2, { font, size: fs, maxW: o.maxW || 900, color: o.color || S.pal.outline, outline: o.outline || null, seed: seedOf(o) });
    return { canvas: cv, ax: cv.width / 2, ay: cv.height / 2, w: m.w, h: m.h, k: 1 / QQ };
  });
}
function imageCanvas(o) {
  const a = S.library[o.asset]; if (!a) return null; const v = Math.round(o.variation || 0);
  const url = v > 0 ? variationUrl(o.asset, '', v, seedOf(o) % 9973) : assetUrl(o.asset); const im = img(url); if (!im) { pending++; return null; }
  return { canvas: im, ax: im.width / 2, ay: im.height / 2, w: o.h * im.width / im.height, h: o.h, k: o.h / im.height };
}
// 직접 그린 낙서(연필·지우개). 지우개는 이 낙서 레이어 안에서만 지운다(아래 캐릭터는 지워지지 않음).
const _doodle = new Map();
export function resetDoodles() { _doodle.clear(); }
function strokeOutline(st) {
  const real = st.pts.some(p => p[2] != null && p[2] !== 0.5);
  const poly = getStroke(st.pts, { size: st.size, thinning: st.erase ? 0 : 0.55, smoothing: 0.55, streamline: 0.4, simulatePressure: !real, last: true });
  const p = new Path2D(); if (poly.length) { p.moveTo(poly[0][0], poly[0][1]); for (let i = 1; i < poly.length; i++) p.lineTo(poly[i][0], poly[i][1]); p.closePath(); } return p;
}
export const getStrokeOutline = (st) => strokeOutline(st);
function drawOneStroke(ctx, st, i) {
  if (st.erase) { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fill(strokeOutline(st)); ctx.restore(); return; }
  paint(ctx, (s) => { s.fillStyle = st.color || S.pal.outline; s.fill(strokeOutline(st)); }, { grain: HD.style.line.pencilGrain * HD.intensity * 0.9, seed: (st.seed || i) + 3 });
}
function doodleCanvas(o, W, H) {
  let c = _doodle.get(o.id); const n = o.strokes.length; const lastLen = n ? o.strokes[n - 1].pts.length : 0; const sig = `${n}|${lastLen}|${o.rev || 0}|${styleRev()}`;
  if (c && c.sig === sig) return c.out;
  if (!c || c.W !== W || c.H !== H || c.rev !== (o.rev || 0) || c.n > n - 1 || c.sr !== styleRev()) { c = { base: mk(W, H), live: mk(W, H), n: 0, W, H, rev: o.rev || 0, sr: styleRev() }; _doodle.set(o.id, c); }
  const bctx = c.base.getContext('2d'); while (c.n < n - 1) { drawOneStroke(bctx, o.strokes[c.n], c.n); c.n++; }      // 확정된 획
  const lctx = c.live.getContext('2d'); lctx.clearRect(0, 0, W, H); lctx.drawImage(c.base, 0, 0); if (n) drawOneStroke(lctx, o.strokes[n - 1], n - 1);
  c.sig = sig; c.out = { canvas: c.live, ax: W / 2, ay: H / 2, w: W, h: H, k: 1, full: true }; return c.out;
}

function paperTile() {
  return cached(`paper|${S.pal.paper}`, () => { const n = 256, cv = mk(n, n), c = cv.getContext('2d'), im = c.createImageData(n, n), r = mulberry(4242), nz = vnoise(9);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, v = (r() - 0.5) * 0.9 + nz(x / 7 + y / 31) * 0.25; const a = Math.max(0, Math.min(1, Math.abs(v))) * 60; const d = v > 0 ? 255 : 80; im.data[i] = d; im.data[i + 1] = d - 6; im.data[i + 2] = d - 14; im.data[i + 3] = a; }
    c.putImageData(im, 0, 0); return cv; });
}

// ---------- 애니메이션 ----------
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const outBack = (u) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
export function animPlan(cut) {     // 말풍선·효과가 순서대로 등장하는 시각을 정한다(직접 지정한 값 우선)
  const plan = new Map(); let nb = 0, ns = 0; const dur = cut.duration || 3;
  for (const o of cut.objects) {
    const a = { ...(o.anim || {}) };
    if (o.type === 'bubble') { a.in ??= 'pop'; a.at ??= Math.min(0.45 + nb * 0.85, Math.max(0.2, dur - 1.0)); nb++; }
    else if (o.type === 'sticker' && o.def !== 'shadow') { a.in ??= 'pop'; a.at ??= Math.min(0.25 + ns * 0.3, Math.max(0.1, dur - 1.2)); a.motion ??= 'float'; ns++; }
    else if (o.type === 'text') { a.in ??= 'pop'; a.at ??= Math.min(0.3 + ns * 0.3, Math.max(0.1, dur - 1.2)); a.motion ??= o.sfx ? 'shake' : 'none'; ns++; }
    else if (o.type === 'char' || (o.type === 'image' && S.library[o.asset]?.category === 'pose')) { a.motion ??= 'breathe'; }
    else if (o.type === 'image' && S.library[o.asset]?.category === 'effect') { a.in ??= 'pop'; a.at ??= Math.min(0.25 + ns * 0.3, Math.max(0.1, dur - 1.2)); a.motion ??= 'float'; ns++; }
    plan.set(o.id, a);
  }
  return plan;
}
function animXf(o, a, t, h) {
  const x = { dx: 0, dy: 0, sx: 1, sy: 1, rot: 0, alpha: 1, vis: true }; if (t == null || !a) return x; const ph = (hash(o.id) % 1000) / 1000;
  if (a.in && a.in !== 'none') { const u = clamp01((t - (a.at || 0)) / 0.3); if (t < (a.at || 0)) { x.vis = false; return x; } if (a.in === 'pop') { const s = outBack(u); x.sx *= s; x.sy *= s; } else if (a.in === 'fade') x.alpha = u; else if (a.in === 'slide') { x.dx += (1 - u) * -60; x.alpha = u; } }
  const tt = t - (a.at || 0);
  switch (a.motion) {
    case 'breathe': { const s = 0.012 * Math.sin(2 * Math.PI * (t / 2.6 + ph)); x.sy *= 1 + s; x.sx *= 1 - s * 0.4; x.dy -= s * h / 2; break; }
    case 'bob': x.dy += 5 * Math.sin(2 * Math.PI * (t / 1.3 + ph)); break;
    case 'float': x.dy += 5 * Math.sin(2 * Math.PI * (t / 2.2 + ph)); x.rot += 2 * D2R * Math.sin(2 * Math.PI * (t / 3.1 + ph)); break;
    case 'wiggle': x.rot += 4 * D2R * Math.sin(2 * Math.PI * t / 0.55); break;
    case 'shake': if (tt < 0.6) x.dx += 4 * Math.sin(tt * 46) * (1 - tt / 0.6); break;
    case 'walk': x.dy -= 7 * Math.abs(Math.sin(2 * Math.PI * t / 0.7)); x.rot += 2.5 * D2R * Math.sin(2 * Math.PI * t / 1.4); break;
  }
  return x;
}

// ---------- 컷 그리기 ----------
export function cutSize(pj) { if (pj.size) return pj.size; const f = FORMATS[pj.format] || FORMATS['1080x1350']; return [f[0], f[1]]; }
export function renderCut(ctx, pj, cut, { t = null, transparent = false, only = null, scale = 1 } = {}) {
  const [W, H] = cutSize(pj); pending = 0; Q = scale; ctx.save(); if (scale !== 1) ctx.scale(scale, scale);
  if (!transparent) { ctx.fillStyle = cut.bg || S.pal.paper; ctx.fillRect(0, 0, W, H); const ts = S.style?.paper?.textureStrength ?? 0.12; if (ts > 0 && HD.intensity > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, ts * 1.5 * HD.intensity); ctx.fillStyle = ctx.createPattern(paperTile(), 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore(); } }
  const plan = t != null ? animPlan(cut) : null;
  for (const o of cut.objects) {
    if (o.visible === false || (only && !only(o))) continue;
    let c = null, tilt = 0, squash = 0, bounce = 0;
    if (o.type === 'char') {
      const blink = t != null && canBlink(o.expr) && ((t + (hash(o.id) % 97) / 40) % 2.9) < 0.13;
      const r = renderChar(o, o.h * (o.scale || 1) * Q, blink); if (!r) continue; if (!r.ready) pending++;
      c = { canvas: r.canvas, ax: r.ax, ay: r.ay, w: r.bw * (o.h / r.bh), h: o.h, k: o.h / r.bh }; tilt = r.tilt; squash = r.squash; bounce = t != null ? r.bounce : 0;
    } else if (o.type === 'image') c = imageCanvas(o);
    else if (o.type === 'prop' || o.type === 'sticker') c = propCanvas(o);
    else if (o.type === 'bubble') c = bubbleCanvas(o);
    else if (o.type === 'text') c = textCanvas(o);
    else if (o.type === 'doodle') c = doodleCanvas(o, W, H);
    if (!c) continue;
    const a = animXf(o, plan?.get(o.id), t, c.h); if (!a.vis) { continue; }
    const sx = (o.flipX ? -1 : 1) * (o.sx || 1) * (o.scale || 1), sy = (o.sy || 1) * (o.scale || 1) * (1 - squash);
    const cx = c.full ? W / 2 + (o.x || 0) : o.x, cy = c.full ? H / 2 + (o.y || 0) : o.y;
    ctx.save(); ctx.globalAlpha = (o.opacity ?? 1) * a.alpha;
    ctx.translate(cx + a.dx, cy + a.dy + (squash ? squash * c.h / 2 : 0) - (bounce ? 7 * Math.abs(Math.sin(2 * Math.PI * t / 0.5)) : 0));
    ctx.rotate(((o.rot || 0) + tilt * (o.flipX ? -1 : 1)) * D2R + a.rot); ctx.scale(sx * a.sx, sy * a.sy);
    if (o.clipBottom) { ctx.beginPath(); ctx.rect(-c.w, -c.h, c.w * 2, c.h * (1.5 - o.clipBottom)); ctx.clip(); }
    ctx.drawImage(c.canvas, -c.ax * c.k, -c.ay * c.k, c.canvas.width * c.k, c.canvas.height * c.k);
    ctx.restore();
    boxes.set(o.id, { cx, cy, w: c.w * Math.abs(o.sx || 1) * (o.scale || 1), h: c.h * (o.sy || 1) * (o.scale || 1), rot: (o.rot || 0) * D2R, full: !!c.full });
  }
  ctx.restore(); Q = 1;
  return pending;
}
// 모든 이미지가 도착할 때까지 기다렸다가 그린다(내보내기·릴스용).
export async function renderCutReady(ctx, pj, cut, opts = {}) {
  for (let i = 0; i < 200; i++) { const p = renderCut(ctx, pj, cut, opts); if (!p) return true; await new Promise(r => setTimeout(r, 60)); }
  return false;
}
export async function fontsReady() { try { await Promise.all(FONTS.map(([f]) => document.fonts.load(fontStr(f, 40), '가나다 abc'))); } catch (e) { /* 폰트 없으면 대체 글꼴 */ } }
export async function cutToCanvas(pj, cut, opts = {}) { const [W, H] = cutSize(pj); const sc = opts.scale || 1; const cv = mk(Math.round(W * sc), Math.round(H * sc)); await fontsReady(); await renderCutReady(cv.getContext('2d'), pj, cut, opts); return cv; }
