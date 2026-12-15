// Pose Studio / Smart Pose Composer: 포즈 42종의 조합 레시피.
// 원칙: (1) 마스터에 완성형 포즈가 있으면 그것을 그대로 쓴다. (2) 없으면 마스터 바탕(서 있는 원본)에
// 기울임·눕힘·뭉툭한 팔·소품을 조합한다. 2등신이라 사람 관절(뼈대·IK)은 쓰지 않는다.
// 무대 좌표: 1000×1000, 바닥선 y=880.  quality: master(마스터 그대로) / auto(조합) / approx(근사 — 완성형 에셋 권장)
import { S } from './store.js';
import { charAssetH, charAssetW } from './rig.js';

export const G = 880;
const A = {
  fwd: (o = {}) => ({ t: 'stub', base: 'R', ang: -8, len: 300, ...o }),
  bk: (o = {}) => ({ t: 'stub', base: 'L', ang: 188, len: 260, ...o }),
  up: (o = {}) => ({ t: 'stub', base: 'R', dy: -150, ang: -62, len: 300, ...o }),
  upL: (o = {}) => ({ t: 'stub', base: 'L', dy: -150, ang: -118, len: 300, ...o }),
};
const other = (c) => (c === 'husband' ? 'wife' : 'husband');
function C(char, o = {}) {
  const sc = o.sc ?? 0.4, h = charAssetH(char) * sc, w = charAssetW(char) * sc; const lying = Math.abs(o.rot || 0) > 45;
  const y = (o.g ?? G) - (lying ? w / 2 : h / 2 * (o.sy || 1));
  const out = { type: 'char', char, expr: o.expr || 'neutral', intensity: o.k ?? 65, h, x: o.x ?? 500, y: o.y ?? y, rot: o.rot || 0 };
  if (o.arms) out.arms = o.arms; if (o.flip) out.flipX = true; if (o.sx) out.sx = o.sx; if (o.sy) out.sy = o.sy; if (o.clip) out.clipBottom = o.clip; if (o.noFx) out.noFx = true; if (o.view) out.view = o.view; if (o.anim) out.anim = o.anim;
  return out;
}
function I(asset, o = {}) { const a = S.library[asset]; const h = o.h ?? 400; const out = { type: 'image', asset, h, x: o.x ?? 500, y: o.y ?? ((o.g ?? G) - h / 2) }; if (o.flip) out.flipX = true; if (o.rot) out.rot = o.rot; if (o.anim) out.anim = o.anim; return out; }
const P = (def, x, y, size, o = {}) => ({ type: 'prop', def, x, y, size, ...o });
const ST = (def, x, y, size, o = {}) => ({ type: 'sticker', def, x, y, size, ...o });
const shadow = (x, size = 380) => ST('shadow', x, G - 6, size, { anim: { in: 'none', motion: 'none' } });
const hold = (def, size, o = {}) => ({ def, size, front: true, ...o });
const MASTER_H = { husband_goingout: 470, wife_goingout: 398, husband_coffee: 400, wife_eating: 420, husband_surprised: 410, wife_teasing: 400 };

// 한 캐릭터 포즈. c: 'husband' | 'wife', opt.compose=true 면 마스터 에셋 대신 조합을 쓴다.
const SINGLE = {
  stand: (c) => ({ q: 'master', o: [shadow(500), C(c)] }),
  sit: (c) => ({ q: 'approx', o: [shadow(500, 420), C(c, { sy: 0.9, sx: 1.03 })] }),
  walk: (c, opt) => (opt.compose ? { q: 'auto', o: [ST('dust', 250, G - 40, 150), C(c, { rot: 4, anim: { motion: 'walk' } })] }
    : { q: 'master', o: [ST('dust', 270, G - 36, 130), I(`${c}_goingout`, { h: MASTER_H[`${c}_goingout`], anim: { motion: 'walk' } })] }),
  run: (c) => ({ q: 'auto', o: [ST('speed_lines', 170, 560, 190), ST('dust', 210, G - 40, 170), C(c, { rot: 12, x: 540, arms: { R: A.fwd({ ang: -28, len: 250 }), L: A.bk({ ang: 208, len: 230 }) }, anim: { motion: 'walk' } }), ST('sweat_drops', 760, 300, 110)] }),
  lie: (c) => ({ q: 'approx', o: [P('pillow', 250, G - 150, 230), C(c, { rot: -90, x: 520, noFx: true })] }),
  lie_sofa: (c) => ({ q: 'approx', o: [P('sofa_back', 500, G - 200, 900), C(c, { rot: -90, x: 500, sc: 0.35, g: G - 112, noFx: true }), P('sofa_front', 500, G - 200, 900)] }),
  prone: (c) => ({ q: 'approx', o: [C(c, { rot: 90, x: 500 })] }),
  lean: (c) => ({ q: 'auto', o: [shadow(520, 360), C(c, { rot: 13 })] }),
  curl: (c) => ({ q: 'approx', o: [shadow(500, 440), C(c, { sy: 0.8, sx: 1.07, expr: 'listless' })] }),
  stretch: (c) => ({ q: 'auto', o: [shadow(500), C(c, { sy: 1.05, sx: 0.97, expr: 'satisfied', arms: { R: A.up(), L: A.upL() } }), ST('sparkle', 800, 250, 110)] }),
  turn_head: (c) => ({ q: 'approx', flip: true, o: [shadow(500), C(c, { flip: true })] }),
  eat: (c) => ({ q: 'auto', o: [C(c, { x: 420, expr: 'satisfied', arms: { R: A.fwd({ ang: -24, len: 250, hold: hold('chopsticks', 300, { rot: 42, dx: 70, dy: 60 }) }) } }), P('table', 610, G - 84, 520), P('rice', 700, G - 212, 150)] }),
  coffee: (c, opt) => (c === 'husband' && !opt.compose ? { q: 'master', o: [I('husband_coffee', { h: 400, g: G - 196 }), I('fx_steam', { h: 100, x: 690, y: 366 }), P('table', 500, G - 118, 560)] }
    : { q: 'auto', o: [shadow(500), C(c, { arms: { R: A.fwd({ ang: -22, len: 230, hold: hold('mug', 340, { dx: 90, dy: -20 }) }) }, expr: 'satisfied' }), I('fx_steam', { h: 110, x: 800, y: 470 })] }),
  cook: (c) => ({ q: 'auto', o: [C(c, { x: 400, arms: { R: A.fwd({ ang: -5, len: 250, hold: hold('ladle', 110, { rot: 20, dx: 40, dy: 150 }) }) } }), P('counter', 520, G - 100, 760), P('pot', 700, G - 265, 230), I('fx_steam', { h: 110, x: 720, y: 440 })] }),
  dishes: (c) => ({ q: 'auto', o: [C(c, { x: 400, arms: { R: A.fwd({ ang: -12, len: 240, hold: hold('dish', 270, { dx: 90, dy: -20 }) }) } }), P('sink', 560, G - 90, 640), ST('sparkle', 800, 470, 90)] }),
  clean: (c) => ({ q: 'auto', o: [shadow(470), C(c, { x: 470, arms: { R: A.fwd({ ang: 20, len: 250, hold: hold('broom', 200, { rot: -14, dx: 60, dy: 150 }) }) } }), ST('dust', 800, G - 40, 130)] }),
  laundry: (c) => ({ q: 'auto', o: [shadow(440), C(c, { x: 440, arms: { R: A.up({ ang: -40, len: 300, hold: hold('shirt', 380, { dx: 60, dy: -120 }) }) } }), P('basket', 800, G - 90, 260)] }),
  phone: (c) => ({ q: 'auto', o: [shadow(500), C(c, { arms: { R: A.fwd({ ang: -38, len: 250, hold: hold('phone', 190, { rot: -8, dx: 50, dy: -80 }) }) } })] }),
  computer: (c) => ({ q: 'auto', o: [C(c, { x: 460 }), P('laptop', 560, G - 120, 400)] }),
  commute: (c) => ({ q: 'master', o: [P('door', 800, G - 290, 320), ST('dust', 240, G - 36, 130), I(`${c}_goingout`, { h: MASTER_H[`${c}_goingout`], x: 440, anim: { motion: 'walk' } })] }),
  come_home: (c) => ({ q: 'master', o: [P('door', 210, G - 290, 320), I(`${c}_goingout`, { h: MASTER_H[`${c}_goingout`], x: 580, anim: { motion: 'walk' } }), I('fx_lines_f', { h: 70, x: 780, y: 420 })] }),
  drive: (c) => ({ q: 'approx', o: [ST('speed_lines', 110, 600, 170), P('car_back', 520, G - 235, 720), C(c, { sc: 0.27, x: 520, g: G - 90 }), P('car_front', 520, G - 235, 720)] }),
  shopping: (c) => ({ q: 'auto', o: [shadow(470), C(c, { x: 470, expr: 'happy', arms: { R: A.fwd({ ang: 38, len: 230, hold: hold('shopping_bag', 320, { dx: 40, dy: 190 }) }) } }), P('wheel_cart', 810, G - 110, 250)] }),
  tv: (c) => ({ q: 'auto', o: [P('tv', 810, G - 170, 300), P('sofa_back', 360, G - 190, 620), C(c, { sc: 0.34, x: 360, g: G - 60, arms: { R: A.fwd({ ang: -4, len: 240, hold: hold('remote', 110, { rot: 70, dx: 70 }) }) } }), P('sofa_front', 360, G - 190, 620)] }),
  game: (c) => ({ q: 'auto', o: [P('tv', 820, G - 170, 280), shadow(400), C(c, { x: 400, expr: 'grin', arms: { R: A.fwd({ ang: 6, len: 250, hold: hold('gamepad', 330, { dx: 70, dy: 10 }) }) } })] }),
  sleep: (c) => ({ q: 'auto', o: [P('pillow', 250, G - 150, 230), C(c, { rot: -90, x: 520, expr: 'sleepy', noFx: true }), P('blanket', 620, G - 140, 600), I('fx_zzz', { h: 120, x: 300, y: 330, anim: { in: 'pop', at: 0.4, motion: 'float' } })] }),
  blanket: (c) => ({ q: 'auto', o: [P('pillow', 250, G - 150, 230), C(c, { rot: -90, x: 520, expr: 'satisfied', noFx: true }), P('blanket', 620, G - 140, 600)] }),
  stroll: (c) => ({ q: 'master', o: [P('tree', 800, G - 230, 320), P('cloud', 300, 260, 220), ST('dust', 240, G - 36, 120), I(`${c}_goingout`, { h: MASTER_H[`${c}_goingout`], x: 430, anim: { motion: 'walk' } })] }),
  snack: (c, opt) => (c === 'wife' && !opt.compose ? { q: 'master', o: [I('wife_eating', { h: 420, g: G - 196 }), I('fx_lines_c', { h: 80, x: 760, y: 236 }), P('table', 500, G - 118, 560)] }     // 상반신 그림이라 식탁 뒤에 앉힌다
    : { q: 'auto', o: [shadow(500), C(c, { expr: 'satisfied', arms: { R: A.fwd({ ang: -52, len: 270, hold: hold('cookie', 230, { dx: 30, dy: -70 }) }) } })] }),
};
// 부부 상호작용. 남편=왼쪽, 아내=오른쪽이 기본. lead: 주도하는 쪽(달래는 사람 등)
const sc2 = 0.33;
const COUPLE = {
  hold_hands: () => ({ q: 'auto', o: [shadow(330, 330), shadow(690, 330), C('husband', { sc: sc2, x: 330, expr: 'smile', arms: { R: A.fwd({ ang: 4, len: 360 }) } }), C('wife', { sc: sc2, x: 690, expr: 'smile', arms: { L: A.bk({ ang: 176, len: 330 }) } }), ST('heart_small', 510, 380, 90)] }),
  hug: () => ({ q: 'approx', flip: true, o: [shadow(500, 560), C('wife', { sc: sc2, x: 610, flip: true, expr: 'lovely', noFx: true }), C('husband', { sc: sc2, x: 400, expr: 'lovely', noFx: true, arms: { R: A.fwd({ ang: 2, len: 300 }) } }), ST('heart', 500, 300, 120), ST('heart_small', 640, 250, 70)] }),
  lean_on: () => ({ q: 'auto', o: [shadow(360, 330), shadow(640, 330), C('husband', { sc: sc2, x: 370, expr: 'smile' }), C('wife', { sc: sc2, x: 650, rot: -11, expr: 'satisfied' }), ST('heart_small', 520, 340, 80)] }),
  walk_together: () => ({ q: 'master', o: [ST('dust', 160, G - 34, 120), I('husband_goingout', { h: 400, x: 360, anim: { motion: 'walk' } }), I('wife_goingout', { h: 336, x: 680, anim: { motion: 'walk' } }), I('fx_lines_f', { h: 70, x: 850, y: 440 })] }),
  eat_together: () => ({ q: 'master', o: [I('couple_ramen', { h: 380 }), I('fx_lines_e', { h: 50, x: 660, y: 440 })] }),
  sleep_together: () => ({ q: 'master', o: [I('couple_sleeping', { h: 340 }), I('fx_zzz', { h: 120, x: 250, y: 450, anim: { in: 'pop', at: 0.4, motion: 'float' } })] }),
  look_at: () => ({ q: 'auto', flip: true, o: [shadow(320, 330), shadow(690, 330), C('husband', { sc: sc2, x: 320, expr: 'smile' }), C('wife', { sc: sc2, x: 690, flip: true, expr: 'smile' }), ST('heart_small', 505, 400, 90)] }),
  tease: () => ({ q: 'master', flip: true, bust: true, o: [I('wife_teasing', { h: 380, x: 320 }), I('husband_surprised', { h: 390, x: 700, flip: true }), I('fx_lines_b', { h: 90, x: 880, y: 440, flip: true })] }),
  soothe: (opt = {}) => { const lead = opt.lead || 'husband', sulk = other(lead);
    return { q: 'auto', o: [shadow(330, 330), shadow(690, 330), C(sulk, { sc: sc2, x: 690, expr: 'sulky', k: 75 }), C(lead, { sc: sc2, x: 330, expr: 'flustered', arms: { R: A.fwd({ ang: -10, len: 360 }) } })] }; },
  gift: (opt = {}) => { const lead = opt.lead || 'husband';
    return { q: 'auto', flip: true, o: [shadow(310, 330), shadow(720, 330), C(other(lead), { sc: sc2, x: 720, flip: true, expr: 'moved' }), C(lead, { sc: sc2, x: 310, expr: 'shy', arms: { R: A.fwd({ ang: -6, len: 300, hold: hold('gift', 400, { dx: 120, dy: -40 }) }) } })] }; },
  pat: (opt = {}) => { const lead = opt.lead || 'husband';
    return { q: 'auto', flip: true, o: [shadow(320, 330), shadow(680, 330), C(other(lead), { sc: sc2, x: 660, flip: true, expr: 'shy' }), C(lead, { sc: sc2, x: 320, expr: 'smile', arms: { R: { t: 'stub', base: [1050, 600], ang: -40, len: 430, behind: true } } })] }; },
  sit_side: (opt = {}) => (opt.compose ? { q: 'approx', o: [P('rug', 500, G - 20, 760), C('husband', { sc: sc2, x: 350, sy: 0.92 }), C('wife', { sc: sc2, x: 650, sy: 0.92 })] } : { q: 'master', o: [I('couple_laptop', { h: 400 }), I('fx_lines_d', { h: 56, x: 520, y: 430 })] }),
  look_away: () => ({ q: 'auto', flip: true, o: [shadow(330, 330), shadow(680, 330), C('husband', { sc: sc2, x: 330, flip: true, expr: 'sulky', k: 60 }), C('wife', { sc: sc2, x: 680, expr: 'sulky', k: 60 }), ST('gloom', 505, 380, 110)] }),
  sofa_rest: () => ({ q: 'auto', o: [P('sofa_back', 500, G - 220, 860), C('husband', { sc: 0.31, x: 370, g: G - 70, expr: 'satisfied' }), C('wife', { sc: 0.31, x: 640, g: G - 70, expr: 'smile' }), P('sofa_front', 500, G - 220, 860)] }),
};
export const isCouple = (id) => id in COUPLE;
export const hasPose = (id) => id in SINGLE || id in COUPLE;

// 레시피 → 장면 물체 목록. at: 무대 중심이 놓일 장면 좌표, scale: 무대 1000 → 장면 px 배율
export function buildPose(id, { char = 'husband', compose = false, lead, expr, intensity, at = [540, 700], scale = 0.9, group } = {}) {
  const fn = COUPLE[id] || SINGLE[id]; if (!fn) return null;
  const r = COUPLE[id] ? fn({ compose, lead }) : fn(char, { compose });
  const objs = r.o.filter(o => !(o.type === 'image' && !S.library[o.asset])).map((o, i) => {
    const n = { ...o, id: `${group || 'g'}_${i}_${Math.random().toString(36).slice(2, 7)}`, x: at[0] + (o.x - 500) * scale, y: at[1] + (o.y - 500) * scale };
    if (n.h) n.h *= scale; if (n.size) n.size *= scale; if (group) n.group = group;
    if (n.type === 'char') { if (expr && !COUPLE[id]) n.expr = expr; if (intensity != null) n.intensity = intensity; }
    return n;
  });
  return { objects: objs, quality: r.q, usesFlip: !!r.flip || objs.some(o => o.type === 'char' && o.flip), bust: !!r.bust, id };
}
