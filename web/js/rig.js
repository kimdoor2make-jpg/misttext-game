// 캐릭터 리그: 마스터 원본 픽셀(실루엣·코·귀·안경·리본)은 그대로 두고
// 눈·입·눈썹·볼·팔만 손그림 엔진으로 다시 그려 표정과 자세를 만든다.
// 눈의 위치·간격, 안경, 머리 비율은 리그 실측값에 고정(Identity Lock).
import { HD, drawStroke, shape, ellipse, quad, chaikin, xform, mulberry, hash } from './hd.js';
import { drawDef, DEFS, drop } from './shapes.js';
import { S, img, assetUrl, variationUrl } from './store.js';

const D2R = Math.PI / 180;
export const MARGIN = 320;   // 팔·감정 기호가 몸 밖으로 나갈 여유(에셋 px)

// ---------- 표정 30종: 눈/눈썹/입/볼/기호의 조합 (k = 감정 강도 0..1) ----------
// 눈: dash short up down dot in out gt half side wide sparkle   입: neutral smile arc open o frown flat wavy zig pout tongue cry drool
export const EXPR = {
  neutral: () => ({ orig: true }),
  smile: (k) => ({ eyes: 'dash', mouth: 'arc' }),
  grin: (k) => ({ eyes: 'up', mouth: 'open', blush: k > 0.6 }),
  laugh: (k) => ({ eyes: 'gt', mouth: 'open', tongue: true, big: true, fx: [['ha_lines', 'top', 0.7 + k * 0.4]], bounce: 1 }),
  happy: (k) => ({ eyes: 'up', mouth: 'smile', blush: true, fx: k > 0.5 ? [['flower', 'topR', 0.6 + k * 0.3]] : [] }),
  flutter: (k) => ({ eyes: 'sparkle', mouth: 'arc', blush: true, fx: [['heart_small', 'topR', 0.6 + k * 0.5], ...(k > 0.6 ? [['heart_small', 'topR2', 0.5]] : [])] }),
  moved: (k) => ({ eyes: 'sparkle', mouth: 'wavy', blush: true, tears: 'bead', fx: [['sparkle', 'topR', 0.7 + k * 0.4]] }),
  lovely: (k) => ({ eyes: 'up', mouth: 'smile', blush: true, blushStrong: true, fx: [['heart', 'topR', 0.6 + k * 0.5], ...(k > 0.55 ? [['heart_small', 'topL', 0.7]] : [])] }),
  shy: (k) => ({ eyes: 'down', mouth: 'wavy', blush: true, blushStrong: k > 0.4, tilt: -3 * k }),
  flustered: (k) => ({ eyes: 'dot', brows: 'sad', mouth: 'wavy', fx: [['sweat_drops', 'topR', 0.8 + k * 0.5]] }),
  surprised: (k) => ({ eyes: 'dot', eyeBig: true, mouth: 'o', fx: [['@fx_lines_b', 'topL', 0.9 + k * 0.4]] }),
  absurd: (k) => ({ eyes: 'wide', mouth: 'flat', fx: [['question', 'topR', 0.8 + k * 0.3], ['sweat', 'sweat', 0.9]] }),
  dumbfounded: (k) => ({ eyes: 'half', mouth: 'flat', fx: [['sweat', 'sweat', 0.9 + k * 0.4], ...(k > 0.5 ? [['bubble_dots', 'top', 0.8]] : [])] }),
  suspicious: (k) => ({ eyes: 'half', look: 0.8, brows: 'oneup', mouth: 'flat', mouthSkew: 0.5 }),
  wronged: (k) => ({ eyes: 'out', mouth: 'wavy', tears: 'bead', fx: [['sweat_drops', 'topR', 0.8]] }),
  sulky: (k) => ({ eyes: 'in', mouth: 'pout', blush: k > 0.5, fx: [['puff', 'sideR', 0.8 + k * 0.5], ...(k > 0.7 ? [['anger', 'forehead', 0.6]] : [])], tilt: -4 * k }),
  jealous: (k) => ({ eyes: 'half', look: 0.9, brows: 'angry', mouth: 'zig', fx: [['gloom', 'top', 0.9]] }),
  annoyed: (k) => ({ eyes: 'in', mouth: 'zig', fx: [['anger', 'forehead', 0.6 + k * 0.4]] }),
  angry: (k) => ({ eyes: 'in', strong: true, mouth: k > 0.6 ? 'cry' : 'frown', fx: [['anger', 'forehead', 0.8 + k * 0.5], ...(k > 0.5 ? [['puff', 'sideR', 1]] : [])] }),
  sad: (k) => ({ eyes: 'out', mouth: 'frown', fx: k > 0.4 ? [['gloom', 'top', 0.8 + k * 0.4]] : [], squash: 0.02 * k }),
  teary: (k) => ({ eyes: 'out', mouth: 'wavy', tears: 'bead', tearBig: k > 0.6 }),
  crying: (k) => ({ eyes: 'gt', mouth: 'cry', tears: 'stream', bounce: 1 }),
  tired: (k) => ({ eyes: 'half', droop: true, mouth: 'flat', fx: [['gloom', 'top', 0.7 + k * 0.5], ...(k > 0.5 ? [['puff', 'sideR', 0.7]] : [])], squash: 0.03 * k }),
  sleepy: (k) => ({ eyes: 'down', mouth: k > 0.6 ? 'drool' : 'o', small: true, fx: [['@fx_zzz', 'topR', 0.9 + k * 0.4]], tilt: 3 * k }),
  listless: (k) => ({ eyes: 'out', mild: true, mouth: 'flat', fx: [['gloom', 'top', 0.7 + k * 0.4]], squash: 0.05 * k }),
  hungry: (k) => ({ eyes: 'half', mouth: 'drool', fx: k > 0.5 ? [['bubble_dots', 'top', 0.7]] : [] }),
  satisfied: (k) => ({ eyes: 'up', mouth: 'smile', blush: k > 0.5, fx: k > 0.6 ? [['sparkle', 'topR', 0.6]] : [] }),
  playful: (k) => ({ eyes: 'side', look: 0.8, mouth: 'smile', tongue: true }),
  nervous: (k) => ({ eyes: 'dot', small: true, brows: 'sad', mouth: 'zig', fx: [['sweat', 'sweat', 0.9], ...(k > 0.4 ? [['shiver', 'sideL', 0.9]] : [])] }),
  blank: (k) => ({ eyes: 'dot', small: true, mouth: 'flat' }),
};
const OPEN_EYES = new Set(['dot', 'side', 'wide', 'sparkle', 'half']);
export const canBlink = (expr) => { const sp = EXPR[expr]?.(0.6); return !!sp && OPEN_EYES.has(sp.eyes); };

function eyeFrame(e) { const c = Math.cos(e.ang * D2R), s = Math.sin(e.ang * D2R); return (pts) => pts.map(([x, y]) => [e.c[0] + x * c - y * s, e.c[1] + x * s + y * c]); }

function drawEyes(ctx, rig, sp, k, seed, pal) {
  const T = rig.eyeThick; const ink = pal.outline; const o = { size: T, color: ink, wob: 0.25, gaps: false };
  ['L', 'R'].forEach((side, si) => {
    const e = rig.eyes[side], F = eyeFrame(e), hl = e.len / 2, inner = side === 'L' ? 1 : -1, sd = seed + si * 57;
    const lens = rig.lens?.[side]; const maxH = lens ? (lens[3] - lens[1]) * 0.26 : hl * 0.6;
    const st = (pts, extra = {}) => drawStroke(ctx, F(pts), { ...o, seed: sd, ...extra });
    const dot = (x, y, r, col = ink) => shape(ctx, F(ellipse(x, y, r, r, 18)), { fill: col, stroke: col, size: Math.max(2, r * 0.25), seed: sd + 3, wob: 0.2, texture: false });
    const look = (sp.look || 0);
    switch (sp.eyes) {
      case 'dash': st([[-hl, 0], [hl, 0]]); break;
      case 'short': st([[-hl * 0.55, 0], [hl * 0.55, 0]]); break;
      case 'up': { const h = Math.min(maxH, hl * (0.3 + 0.3 * k)); st(quad([-hl, h * 0.6], [0, -h * 1.3], [hl, h * 0.6])); break; }
      case 'down': { const h = Math.min(maxH, hl * (0.25 + 0.3 * k)); st(quad([-hl, -h * 0.5], [0, h * 1.3], [hl, -h * 0.5])); break; }
      case 'in': { const d = Math.min(maxH, hl * ((sp.strong ? 0.3 : 0.18) + 0.3 * k)); st([[-hl, -d * inner], [hl, d * inner]]); break; }
      case 'out': { const d = Math.min(maxH, hl * ((sp.mild ? 0.1 : 0.18) + 0.25 * k)); st([[-hl, d * inner], [hl, -d * inner]]); break; }
      case 'gt': { const h = Math.min(maxH * 1.2, hl * 0.5), w = hl * 0.75; st(inner > 0 ? [[-w, -h], [w * 0.7, 0], [-w, h]] : [[w, -h], [-w * 0.7, 0], [w, h]]); break; }
      case 'dot': { const r = T * (sp.small ? 0.5 : sp.eyeBig ? 0.72 + 0.14 * k : 0.62); dot(0, 0, r); break; }
      case 'half': { st([[-hl, sp.droop ? 3 : 0], [hl, sp.droop ? -3 * inner : 0]]); const r = T * 0.72; shape(ctx, F(ellipse(look * hl * 0.45, T * 0.35, r, r, 14, 0, Math.PI)), { fill: ink, stroke: ink, size: 3, seed: sd + 4, wob: 0.2, texture: false }); break; }
      case 'side': if (lens) dot(look * hl * 0.5, 0, T * 0.6); else { shape(ctx, F(ellipse(0, 0, hl * 0.78, T * 1.15, 26)), { fill: '#fffaf2', stroke: ink, size: T * 0.5, seed: sd, wob: 0.3, texture: false }); dot(look * hl * 0.42, 0, T * 0.5); } break;
      case 'wide': if (lens) dot(0, 0, T * 0.42); else { shape(ctx, F(ellipse(0, 0, T * 1.35, T * 1.35, 22)), { fill: '#fffaf2', stroke: ink, size: T * 0.45, seed: sd, wob: 0.3, texture: false }); dot(0, 0, T * 0.36); } break;
      case 'sparkle': { const r = T * (0.85 + 0.15 * k); dot(0, 0, r); dot(-r * 0.3, -r * 0.3, r * 0.3, '#fffaf2'); break; }
    }
    // 눈물
    if (sp.tears === 'bead') { const s = T * (sp.tearBig ? 1.0 : 0.7); shape(ctx, F(drop(inner * -hl * 0.55, T * 1.7 + s, s)), { fill: pal.tearBlue, stroke: ink, size: T * 0.4, seed: sd + 9, wob: 0.3, texture: false }); }
    if (sp.tears === 'stream') { const w = T * 1.1, len = T * (3 + 4 * k); shape(ctx, F(chaikin([[-w, T], [-w * 1.1, len], [0, len + w * 0.8], [w * 1.1, len], [w, T]], 2)), { fill: pal.tearBlue, stroke: ink, size: T * 0.4, seed: sd + 9, closed: true, wob: 0.4, texture: false }); }
    // 눈썹
    if (sp.brows) {
      const b = rig.brow[side], bl = Math.min(e.len * 0.36, 52), d = bl * (0.3 + 0.4 * k); let pts;
      if (sp.brows === 'angry') pts = [[-bl, -d * inner], [bl, d * inner]]; else if (sp.brows === 'sad') pts = [[-bl, d * inner * 0.8], [bl, -d * inner * 0.8]];
      else if (sp.brows === 'oneup') pts = side === 'R' ? quad([-bl, 0], [0, -d * 1.6], [bl, -d * 0.4]) : [[-bl, 0], [bl, 0]]; else pts = quad([-bl, 0], [0, -d], [bl, 0]);
      const c = Math.cos(e.ang * D2R), s = Math.sin(e.ang * D2R);
      drawStroke(ctx, pts.map(([x, y]) => [b[0] + x * c - y * s, b[1] + x * s + y * c]), { size: T * 0.6, color: ink, seed: sd + 21, wob: 0.3, gaps: false });
    }
  });
}

function drawMouth(ctx, rig, sp, k, seed, pal) {
  const [mx, my] = rig.mouth.anchor, w = rig.mouth.w * 1.22, h = rig.mouth.h * 1.22, T = rig.eyeThick * 0.95, ink = pal.outline; const P = (pts) => pts.map(([x, y]) => [mx + x, my + y]);
  const st = (pts, i = 0) => drawStroke(ctx, P(pts), { size: T, color: ink, seed: seed + 300 + i, wob: 0.3, gaps: false });
  const red = '#c9675b', sk = (sp.mouthSkew || 0) * h * 0.4;
  const tongue = (yy, s = 1) => shape(ctx, P(chaikin([[-w * 0.2 * s, yy], [-w * 0.2 * s, yy + h * (0.8 + 0.5 * k)], [0, yy + h * (1.15 + 0.6 * k)], [w * 0.2 * s, yy + h * (0.8 + 0.5 * k)], [w * 0.2 * s, yy]], 2)), { fill: pal.ribbonPink, stroke: ink, size: T * 0.75, seed: seed + 320, wob: 0.3, texture: false });
  switch (sp.mouth) {
    case 'neutral': st([[0, 0], [-w / 2, h]]); st([[0, 0], [w / 2, h]], 1); break;
    case 'arc': st(quad([-w * 0.55, h * 0.15], [0, h * (1.1 + 0.7 * k)], [w * 0.55, h * 0.15])); break;
    case 'smile': if (sp.tongue) tongue(h * 0.55); st(quad([-w * 0.66, h * 0.1], [-w * 0.34, h * (1.1 + 0.5 * k)], [0, 0])); st(quad([0, 0], [w * 0.34, h * (1.1 + 0.5 * k)], [w * 0.66, h * 0.1]), 1); break;
    case 'open': { const ww = w * ((sp.big ? 0.5 : 0.36) + 0.18 * k), dh = h * ((sp.big ? 1.5 : 0.9) + 1.3 * k), y0 = 8;
      shape(ctx, P([[-ww, y0], [ww, y0]].concat(ellipse(0, y0, ww, dh, 18, 0, Math.PI))), { fill: red, stroke: ink, size: T * 0.8, seed: seed + 310, wob: 0.3, texture: false });
      if (sp.tongue) shape(ctx, P(ellipse(0, y0 + dh * 0.68, ww * 0.5, dh * 0.24, 16)), { fill: pal.ribbonPink, stroke: null, seed: seed + 311, texture: false }); break; }
    case 'o': { const rx = w * ((sp.small ? 0.1 : 0.15) + 0.08 * k), ry = h * ((sp.small ? 0.3 : 0.45) + 0.4 * k); shape(ctx, P(ellipse(0, ry + 6, rx, ry, 20)), { fill: red, stroke: ink, size: T * 0.8, seed: seed + 312, wob: 0.3, texture: false }); break; }
    case 'frown': st(quad([-w * 0.5, h * 1.0], [0, h * (0.05 - 0.35 * k)], [w * 0.5, h * 1.0])); break;
    case 'flat': st([[-w * 0.42, h * 0.55 + sk], [w * 0.42, h * 0.55 - sk]]); break;
    case 'wavy': { const a = h * (0.16 + 0.22 * k); st(chaikin([[-w * 0.5, h * 0.55], [-w * 0.25, h * 0.55 - a], [0, h * 0.55 + a], [w * 0.25, h * 0.55 - a], [w * 0.5, h * 0.55]], 2)); break; }
    case 'zig': { const a = h * (0.2 + 0.2 * k); st([[-w * 0.5, h * 0.6 + a], [-w * 0.3, h * 0.6 - a], [-w * 0.1, h * 0.6 + a], [w * 0.1, h * 0.6 - a], [w * 0.3, h * 0.6 + a], [w * 0.5, h * 0.6 - a]]); break; }
    case 'pout': st(quad([-w * 0.28, h * 0.95], [0, h * 0.05], [w * 0.28, h * 0.95])); break;
    case 'cry': { const ww = w * (0.42 + 0.2 * k), dh = h * (1.1 + 1.1 * k), y0 = 10; shape(ctx, P(ellipse(0, y0 + dh, ww, dh, 18, Math.PI, Math.PI * 2).concat([[ww, y0 + dh], [ww * 0.5, y0 + dh * 1.12], [0, y0 + dh], [-ww * 0.5, y0 + dh * 1.12], [-ww, y0 + dh]])), { fill: red, stroke: ink, size: T * 0.8, seed: seed + 313, wob: 0.3, texture: false }); break; }
    case 'drool': st([[0, 0], [-w / 2, h]]); st([[0, 0], [w / 2, h]], 1); shape(ctx, P(drop(w * 0.46, h * (1.7 + 0.6 * k), T * (0.6 + 0.4 * k))), { fill: pal.tearBlue, stroke: ink, size: T * 0.4, seed: seed + 314, wob: 0.3, texture: false }); break;
  }
}

function drawBlush(ctx, rig, sp, k, seed, pal, cid) {
  const T = rig.eyeThick * 0.85; const one = (c, n, i) => { for (let j = 0; j < n; j++) { const x = c[0] + (j - (n - 1) / 2) * 46; drawStroke(ctx, [[x + 20, c[1] - 26], [x - 14, c[1] + 26]], { size: T, color: pal.blush, seed: seed + 400 + i * 10 + j, wob: 0.4, gaps: false }); } };
  if (cid !== 'wife') one(rig.cheek.L, sp.blushStrong ? 4 : 3, 0);          // 아내는 원본 볼터치를 그대로 사용
  if (sp.blushStrong || k > 0.75) one(rig.cheek.R, 2, 1);
}

// ---------- 팔 ----------
function origArmPts(a) { const [p0, pm, p2] = a.orig; const horiz = Math.abs(p0[0] - p2[0]) > Math.abs(p0[1] - p2[1]); const c1 = horiz ? [p0[0], pm[1]] : [pm[0], p0[1]], c2 = horiz ? [p2[0], pm[1]] : [pm[0], p2[1]]; return chaikin([p0, c1, c2, p2], 3); }
// 뭉툭한 팔(외곽선 있는 캡슐). 몸 안쪽 끝은 선을 긋지 않아 몸과 자연스럽게 이어진다.
function stubGeom(rig, a) {
  const base = Array.isArray(a.base) ? a.base : rig.armBase[a.base || 'R']; const b = [base[0] + (a.dx || 0), base[1] + (a.dy || 0)];
  const ang = (a.ang || 0) * D2R, len = a.len || 280, w = a.w || rig.armThick * 6.6, bend = a.bend || 0;
  const tip = [b[0] + Math.cos(ang) * len, b[1] + Math.sin(ang) * len]; const mid = [(b[0] + tip[0]) / 2 - Math.sin(ang) * bend, (b[1] + tip[1]) / 2 + Math.cos(ang) * bend];
  const cl = quad(b, mid, tip, 14); const A = [], B = [];
  for (let i = 0; i < cl.length; i++) { const p = cl[i], q = cl[Math.min(i + 1, cl.length - 1)], o = cl[Math.max(i - 1, 0)]; let tx = q[0] - o[0], ty = q[1] - o[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; A.push([p[0] - ty * w / 2, p[1] + tx * w / 2]); B.push([p[0] + ty * w / 2, p[1] - tx * w / 2]); }
  const n = cl.length, dx = cl[n - 1][0] - cl[n - 2][0], dy = cl[n - 1][1] - cl[n - 2][1], ta = Math.atan2(dy, dx); const cap = [];
  for (let i = 1; i < 8; i++) { const t = ta + Math.PI / 2 - Math.PI * (i / 8); cap.push([tip[0] + Math.cos(t) * w / 2, tip[1] + Math.sin(t) * w / 2]); }
  return { fill: A.concat(cap, B.slice().reverse()), line: A.slice(3).concat(cap, B.slice(3).reverse()), tip, ang: ta, w };
}
function drawHeld(ctx, rig, a, g, seed, pal, front) {
  const hld = a.hold; if (!hld || !!hld.front !== front) return;
  const size = hld.size || 200; const px = g.tip[0] + (hld.dx || 0), py = g.tip[1] + (hld.dy || 0);
  ctx.save(); ctx.translate(px, py); ctx.rotate((hld.rot || 0) * D2R);
  if (hld.asset) { const im = img(assetUrl(hld.asset)); if (im) { const hh = size * im.height / im.width; ctx.drawImage(im, -size / 2, -hh / 2, size, hh); } }
  else { const d = DEFS[hld.def]; if (d) { const u = size / d.w; drawDef(ctx, hld.def, { u, line: rig.armThick * 0.9, seed: seed + 700, pal, ox: -size / 2, oy: -d.h * u / 2 }); } }
  ctx.restore();
}
function drawArm(ctx, rig, a, seed, pal, fur, pass) {
  if (!a || a === 'none' || a === 'orig') return;
  if (a.t === 'line') { if (pass === 'arm') drawStroke(ctx, a.pts.length === 3 ? origArmPts({ orig: a.pts }) : chaikin(a.pts, 2), { size: rig.armThick, color: pal.outline, seed, wob: 0.5, gaps: false }); return; }
  const g = stubGeom(rig, a);
  if (pass === 'back') { drawHeld(ctx, rig, a, g, seed, pal, false); if (!a.behind) return; }   // behind: 몸 뒤에서 나오는 팔
  else if (a.behind && pass === 'arm') return;
  if (pass === 'front') return drawHeld(ctx, rig, a, g, seed, pal, true);
  shape(ctx, g.fill, { fill: fur, stroke: null, seed: seed + 1, wob: 0, texture: false });
  drawStroke(ctx, g.line, { size: rig.armThick, color: pal.outline, seed, wob: 0.45, gaps: false });
}

const FX_POS = (rig, W, H) => ({
  top: [rig.headCenter[0], -90], topR: [W * 0.86, 20], topR2: [W * 0.98, 190], topL: [W * 0.1, 40],
  forehead: rig.foreheadMark, sweat: rig.sweat, sideR: [W + 90, rig.headCenter[1] + 120], sideL: [-70, rig.headCenter[1] + 100],
});

const _cache = new Map();
function cacheGet(key) { const v = _cache.get(key); if (v) { _cache.delete(key); _cache.set(key, v); } return v; }
function cacheSet(key, v) { _cache.set(key, v); while (_cache.size > 70) _cache.delete(_cache.keys().next().value); }
export function clearRigCache() { _cache.clear(); }

// o: { char, expr, intensity(0-100), arms:{L,R}, view, variation(0-100), seed, hd(bool) }  pxH: 화면에 그려질 몸 높이(px)
// 반환: { canvas, rs(캔버스px/에셋px), ax, ay(몸 중심의 캔버스 좌표), bw, bh(몸 크기, 캔버스 px), ready, tilt, squash, bounce }
export function renderChar(o, pxH = 600, blink = false) {
  const prof = S.characters[o.char]; if (!prof) return null; const rig = prof.rig; const asset = S.library[rig.asset]; const pal = S.pal;
  const [AW, AH] = [asset.w, asset.h]; const k = Math.max(0, Math.min(1, (o.intensity ?? 60) / 100));
  const back = o.view === 'back';
  let sp = back ? { none: true } : (EXPR[o.expr] || EXPR.neutral)(k);
  if (blink && OPEN_EYES.has(sp.eyes)) sp = { ...sp, eyes: 'dash', tears: sp.tears };
  const arms = o.arms || {}; const custArms = back || ['L', 'R'].some(s => arms[s] && arms[s] !== 'orig');
  const faceOff = back || !sp.orig; const variant = (faceOff ? 'noface' : '') + (custArms ? 'arms' : '');
  const vkey = variant ? (faceOff && custArms ? 'nofacearms' : faceOff ? 'noface' : 'noarms') : '';
  const rs = Math.min(1, Math.max(0.2, Math.ceil(pxH / AH * 10) / 10)); const I = o.hd === false ? 0 : HD.intensity;
  const vs = Math.round(o.variation || 0); const seed = (o.seed ?? hash(o.id || o.char)) >>> 0;
  const url = vs > 0 ? variationUrl(rig.asset, vkey, vs, seed % 9973) : assetUrl(rig.asset, vkey);
  const base = img(url); const fxImgs = (sp.fx || []).filter(f => f[0][0] === '@').map(f => img(assetUrl(f[0].slice(1))));
  const held = ['L', 'R'].map(s => arms[s]?.hold?.asset).filter(Boolean).map(a => img(assetUrl(a)));
  const ready = !!base && fxImgs.every(Boolean) && held.every(Boolean);
  const key = JSON.stringify([o.char, o.expr, Math.round(k * 20), arms, o.view, !!o.noFx, vs, seed, rs, I, blink, ready, S.style?.history?.length, url]);
  const hit = cacheGet(key); if (hit) return hit;
  const cv = document.createElement('canvas'); cv.width = Math.ceil((AW + MARGIN * 2) * rs); cv.height = Math.ceil((AH + MARGIN * 2) * rs);
  const ctx = cv.getContext('2d'); ctx.setTransform(rs, 0, 0, rs, MARGIN * rs, MARGIN * rs);
  const fur = prof.measured.furColor; const saveI = HD.intensity; HD.intensity = I;
  try {
    for (const s of ['L', 'R']) drawArm(ctx, rig, arms[s], seed + (s === 'L' ? 11 : 23), pal, fur, 'back');
    if (base) ctx.drawImage(base, 0, 0, AW, AH);
    if (back && base) {   // 후면 자동 추정: 주둥이·코를 털색으로 덮는다(실루엣·귀·리본은 원본)
      const m = rig.muzzle; ctx.save(); ctx.globalCompositeOperation = 'source-atop';
      shape(ctx, ellipse(m.c[0], m.c[1], m.r[0] * 1.08, m.r[1] * 1.08, 40), { fill: fur, stroke: null, seed: seed + 5, wob: 0, texture: false });
      for (const lz of Object.values(rig.lens || {})) shape(ctx, [[lz[0] - 46, lz[1] - 46], [lz[2] + 46, lz[1] - 46], [lz[2] + 46, lz[3] + 46], [lz[0] - 46, lz[3] + 46]], { fill: fur, stroke: null, seed: seed + 6, wob: 0, texture: false });
      ctx.restore();
    }
    if (!sp.orig && !sp.none) {
      if (sp.blush) drawBlush(ctx, rig, sp, k, seed, pal, o.char);
      drawEyes(ctx, rig, sp, k, seed, pal); drawMouth(ctx, rig, sp, k, seed, pal);
    }
    if (custArms && !back) for (const s of ['L', 'R']) { const a = arms[s]; if (!a || a === 'orig') drawStroke(ctx, origArmPts(rig.arms[s]), { size: rig.armThick, color: pal.outline, seed: seed + (s === 'L' ? 11 : 23), wob: 0.3, gaps: false }); }
    for (const s of ['L', 'R']) drawArm(ctx, rig, arms[s], seed + (s === 'L' ? 11 : 23), pal, fur, 'arm');
    for (const s of ['L', 'R']) drawArm(ctx, rig, arms[s], seed + (s === 'L' ? 11 : 23), pal, fur, 'front');
    const pos = FX_POS(rig, AW, AH);
    (o.noFx ? [] : (sp.fx || [])).forEach((f, i) => {
      const [id, where, sc] = f; const p = pos[where] || pos.top;
      if (id[0] === '@') { const im = img(assetUrl(id.slice(1))); if (im) { const w = im.width * sc * 0.9, h = im.height * sc * 0.9; /* 글자 모양 기호(zzz 등)는 캐릭터를 좌우 반전해도 뒤집지 않는다 */ if (o.flipX) { ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); } else ctx.drawImage(im, p[0] - w / 2, p[1] - h / 2, w, h); } }
      else { const d = DEFS[id]; const u = (240 * sc) / Math.max(d.w, d.h); drawDef(ctx, id, { u, line: rig.eyeThick * 0.8, seed: seed + 900 + i * 31, pal, ox: p[0] - d.w * u / 2, oy: p[1] - d.h * u / 2 }); }
    });
  } finally { HD.intensity = saveI; }
  const res = { canvas: cv, rs, ax: (MARGIN + AW / 2) * rs, ay: (MARGIN + AH / 2) * rs, bw: AW * rs, bh: AH * rs, ready, tilt: sp.tilt || 0, squash: sp.squash || 0, bounce: sp.bounce || 0,
    estimated: back ? 'auto_estimate' : (o.flipX ? 'auto_flip' : null), feet: (rig.feetY - AH / 2) * rs };
  cacheSet(key, res); return res;
}
export function charAssetH(cid) { const p = S.characters[cid]; return p ? S.library[p.rig.asset].h : 1300; }
export function charAssetW(cid) { const p = S.characters[cid]; return p ? S.library[p.rig.asset].w : 1200; }
