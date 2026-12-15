// 소품·배경 요소·감정 스티커: 깨끗한 도형 정의 → 손그림 엔진으로 렌더.
// 단위 좌표(대략 100 = 손바닥만 한 소품). 세부 묘사는 최소(Style DNA: 무늬 1개 이하).
import { HD, shape, drawStroke, ellipse as E, rrect as R, quad as Q, chaikin, xform } from './hd.js';

const L = (...p) => p;                               // 꺾은선
const C = (pts, closed = false) => chaikin(pts, 2, closed);   // 부드러운 곡선
const heartPts = (cx, cy, s) => { const o = []; for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 2; o.push([cx + s * 16 * Math.pow(Math.sin(t), 3) / 16, cy - s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16]); } return o; };
const drop = (cx, cy, s) => C([[cx, cy - s * 1.25], [cx + s * 0.55, cy - s * 0.2], [cx + s * 0.72, cy + s * 0.45], [cx, cy + s], [cx - s * 0.72, cy + s * 0.45], [cx - s * 0.55, cy - s * 0.2]], true);
const star4 = (cx, cy, s) => [[cx, cy - s], [cx + s * 0.22, cy - s * 0.22], [cx + s, cy], [cx + s * 0.22, cy + s * 0.22], [cx, cy + s], [cx - s * 0.22, cy + s * 0.22], [cx - s, cy], [cx - s * 0.22, cy - s * 0.22]];
const cloudPts = (cx, cy, rx, ry, bumps = 7) => { const o = []; for (let i = 0; i < bumps * 6; i++) { const a = i / (bumps * 6) * Math.PI * 2; const b = 1 + 0.13 * Math.abs(Math.sin(a * bumps / 2)); o.push([cx + Math.cos(a) * rx * b, cy + Math.sin(a) * ry * b]); } return o; };

// 각 정의: { w, h, label, kind:'prop'|'bg'|'sticker', draw(g) }
export const DEFS = {
  // ----- 가구·배경 요소 -----
  sofa: { w: 320, h: 170, label: '소파', kind: 'prop', draw(g) {
    g.shape(R(26, 6, 268, 120, 34), { fill: 'sofa' }); g.shape(R(0, 62, 62, 96, 26), { fill: 'sofa' }); g.shape(R(258, 62, 62, 96, 26), { fill: 'sofa' });
    g.shape(R(50, 96, 220, 58, 18), { fill: 'sofaShade' }); g.line(L([160, 100], [160, 150]), { sw: 0.7 }); g.line(L([30, 160], [30, 170]), { sw: 0.8 }); g.line(L([290, 160], [290, 170]), { sw: 0.8 }); } },
  sofa_back: { w: 320, h: 170, label: '소파(뒤)', kind: 'prop', part: true, draw(g) { g.shape(R(26, 6, 268, 120, 34), { fill: 'sofa' }); } },
  sofa_front: { w: 320, h: 170, label: '소파(앞)', kind: 'prop', part: true, draw(g) { g.shape(R(0, 62, 62, 96, 26), { fill: 'sofa' }); g.shape(R(258, 62, 62, 96, 26), { fill: 'sofa' }); g.shape(R(50, 104, 220, 52, 18), { fill: 'sofaShade' }); g.line(L([30, 160], [30, 170]), { sw: 0.8 }); g.line(L([290, 160], [290, 170]), { sw: 0.8 }); } },
  table: { w: 260, h: 120, label: '식탁', kind: 'prop', draw(g) { g.shape(R(18, 26, 18, 92, 6), { fill: 'wood' }); g.shape(R(224, 26, 18, 92, 6), { fill: 'wood' }); g.shape(R(0, 0, 260, 30, 12), { fill: 'wood' }); } },
  door: { w: 160, h: 290, label: '현관문', kind: 'prop', draw(g) { g.shape(R(0, 0, 160, 290, 8), { fill: 'wood' }); g.shape(R(22, 24, 116, 104, 8), { fill: 'cream', sw: 0.7 }); g.shape(R(22, 150, 116, 116, 8), { fill: 'cream', sw: 0.7 }); g.shape(E(132, 150, 9, 9, 16), { fill: 'hatYellow', sw: 0.7 }); } },
  window: { w: 190, h: 160, label: '창문', kind: 'prop', draw(g) { g.shape(R(0, 0, 190, 160, 10), { fill: 'sky' }); g.line(L([95, 4], [95, 156]), { sw: 0.8 }); g.line(L([4, 80], [186, 80]), { sw: 0.8 }); g.shape(cloudPts(52, 42, 22, 11, 5), { fill: 'white', sw: 0.5 }); } },
  window_night: { w: 190, h: 160, label: '밤 창문', kind: 'prop', draw(g) { g.shape(R(0, 0, 190, 160, 10), { fill: 'night' }); g.line(L([95, 4], [95, 156]), { sw: 0.8 }); g.line(L([4, 80], [186, 80]), { sw: 0.8 }); g.shape(E(140, 40, 16, 16, 20), { fill: 'hatYellow', sw: 0.5 }); g.shape(star4(48, 38, 9), { fill: 'cream', sw: 0.4 }); } },
  bed: { w: 420, h: 190, label: '침대', kind: 'prop', draw(g) { g.shape(R(0, 0, 420, 120, 26), { fill: 'wood' }); g.shape(R(10, 70, 400, 110, 20), { fill: 'white' }); } },
  pillow: { w: 130, h: 80, label: '베개', kind: 'prop', draw(g) { g.shape(R(0, 0, 130, 80, 30), { fill: 'white' }); } },
  blanket: { w: 380, h: 150, label: '이불', kind: 'prop', draw(g) {
    const W = g.shape(C([[0, 150], [6, 60], [40, 22], [120, 6], [200, 14], [280, 4], [345, 24], [374, 66], [380, 150]], false).concat([[380, 150], [0, 150]]), { fill: 'white', stroke: false });
    g.clip(W, () => { for (let x = 30; x < 380; x += 62) g.line(L([x, 0], [x - 14, 150]), { sw: 1.5, color: 'blanketBlue', noGap: true }); for (let y = 46; y < 150; y += 42) g.line(C([[0, y + 10], [120, y - 6], [260, y - 4], [380, y + 12]]), { sw: 1.5, color: 'blanketBlue', noGap: true }); });
    g.line(C([[0, 150], [6, 60], [40, 22], [120, 6], [200, 14], [280, 4], [345, 24], [374, 66], [380, 150]])); } },
  tv: { w: 240, h: 180, label: 'TV', kind: 'prop', draw(g) { g.shape(R(96, 140, 48, 26, 4), { fill: 'gray' }); g.shape(R(50, 162, 140, 14, 6), { fill: 'gray' }); g.shape(R(0, 0, 240, 146, 14), { fill: 'gray' }); g.shape(R(16, 14, 208, 116, 8), { fill: 'sky', sw: 0.7 }); } },
  lamp: { w: 90, h: 230, label: '스탠드', kind: 'prop', draw(g) { g.line(L([45, 70], [45, 218]), { sw: 0.9 }); g.shape(E(45, 220, 30, 8, 18), { fill: 'wood', sw: 0.8 }); g.shape(L([18, 0], [72, 0], [90, 72], [0, 72]), { fill: 'hatYellow' }); } },
  plant: { w: 110, h: 190, label: '화분', kind: 'prop', draw(g) { g.shape(E(34, 60, 22, 44, 22), { fill: 'leaf' }); g.shape(E(76, 56, 22, 46, 22), { fill: 'leaf' }); g.shape(E(55, 40, 20, 42, 22), { fill: 'leaf' }); g.shape(L([18, 104], [92, 104], [82, 188], [28, 188]), { fill: 'wood' }); } },
  rug: { w: 360, h: 80, label: '러그', kind: 'prop', draw(g) { g.shape(E(180, 40, 178, 38, 44), { fill: 'labelPink', sw: 0.8 }); } },
  clock: { w: 90, h: 90, label: '시계', kind: 'prop', draw(g) { g.shape(E(45, 45, 43, 43, 30), { fill: 'white' }); g.line(L([45, 45], [45, 20]), { sw: 0.7 }); g.line(L([45, 45], [62, 52]), { sw: 0.7 }); } },
  frame: { w: 100, h: 84, label: '액자', kind: 'prop', draw(g) { g.shape(R(0, 0, 100, 84, 6), { fill: 'cream' }); g.shape(heartPts(50, 42, 20), { fill: 'heartFill', color: 'heartLine', sw: 0.6 }); } },
  floor: { w: 600, h: 10, label: '바닥선', kind: 'prop', draw(g) { g.line(C([[0, 5], [150, 3], [320, 7], [470, 4], [600, 6]]), { sw: 0.9 }); } },
  counter: { w: 420, h: 170, label: '주방 조리대', kind: 'prop', draw(g) { g.shape(R(0, 28, 420, 142, 8), { fill: 'cream' }); g.shape(R(-6, 0, 432, 32, 8), { fill: 'wood' }); g.line(L([140, 40], [140, 164]), { sw: 0.7 }); g.line(L([280, 40], [280, 164]), { sw: 0.7 }); g.shape(E(118, 100, 5, 5, 10), { fill: 'gray', sw: 0.5 }); g.shape(E(258, 100, 5, 5, 10), { fill: 'gray', sw: 0.5 }); } },
  tree: { w: 180, h: 260, label: '나무', kind: 'prop', draw(g) { g.shape(R(74, 150, 32, 108, 8), { fill: 'wood' }); g.shape(cloudPts(90, 88, 80, 76, 7), { fill: 'leaf' }); } },
  cloud: { w: 160, h: 80, label: '구름', kind: 'prop', draw(g) { g.shape(cloudPts(80, 42, 66, 28, 6), { fill: 'white', sw: 0.8 }); } },
  moon: { w: 90, h: 90, label: '달', kind: 'prop', draw(g) { g.shape(C([[58, 6], [24, 14], [10, 46], [26, 78], [62, 84], [44, 62], [40, 38]], true), { fill: 'hatYellow' }); } },
  sun: { w: 130, h: 130, label: '해', kind: 'prop', draw(g) { g.shape(E(65, 65, 30, 30, 26), { fill: 'hatYellow' }); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.line(L([65 + Math.cos(a) * 42, 65 + Math.sin(a) * 42], [65 + Math.cos(a) * 58, 65 + Math.sin(a) * 58]), { sw: 0.8, color: 'hatYellow' }); } } },
  car: { w: 460, h: 300, label: '자동차', kind: 'prop', draw(g) { DEFS.car_back.draw(g); DEFS.car_front.draw(g); } },
  car_back: { w: 460, h: 300, label: '자동차(뒤)', kind: 'prop', part: true, draw(g) { g.shape(C([[96, 170], [124, 24], [330, 18], [380, 170]], false).concat([[380, 170], [96, 170]]), { fill: 'lens' }); } },
  car_front: { w: 460, h: 300, label: '자동차(앞)', kind: 'prop', part: true, draw(g) { g.shape(C([[14, 262], [6, 178], [70, 150], [400, 150], [450, 180], [454, 262]], true), { fill: 'blanketBlue' }); g.line(L([236, 156], [236, 256]), { sw: 0.6 }); g.shape(E(120, 262, 36, 36, 26), { fill: 'gray' }); g.shape(E(350, 262, 36, 36, 26), { fill: 'gray' }); g.shape(E(430, 200, 10, 9, 12), { fill: 'hatYellow', sw: 0.6 }); } },
  // ----- 손에 드는 소품 -----
  mug: { w: 90, h: 70, label: '머그컵', kind: 'prop', draw(g) { g.line(C([[66, 18], [90, 22], [88, 48], [66, 52]]), { sw: 0.9 }); g.shape(R(0, 0, 70, 70, 10), { fill: 'mugWhite' }); g.shape(E(35, 8, 26, 6, 16), { fill: 'husbandMuzzle', sw: 0.5 }); } },
  bowl: { w: 130, h: 80, label: '그릇', kind: 'prop', draw(g) { g.shape(C([[0, 14], [10, 56], [44, 78], [86, 78], [120, 56], [130, 14]], false).concat([[130, 14], [0, 14]]), { fill: 'white' }); g.shape(E(65, 14, 65, 12, 26), { fill: 'cream', sw: 0.8 }); } },
  rice: { w: 120, h: 90, label: '밥그릇', kind: 'prop', draw(g) { g.shape(C([[14, 34], [30, 6], [60, 0], [90, 6], [106, 34]], false).concat([[106, 34], [14, 34]]), { fill: 'white', sw: 0.8 }); g.shape(C([[0, 30], [10, 66], [40, 88], [80, 88], [110, 66], [120, 30]], false).concat([[120, 30], [0, 30]]), { fill: 'blanketBlue' }); } },
  chopsticks: { w: 120, h: 30, label: '젓가락', kind: 'prop', draw(g) { g.line(L([0, 4], [120, 14]), { sw: 0.6, color: 'wood' }); g.line(L([0, 24], [120, 18]), { sw: 0.6, color: 'wood' }); } },
  plate: { w: 150, h: 46, label: '접시', kind: 'prop', draw(g) { g.shape(E(75, 23, 74, 21, 30), { fill: 'white' }); g.shape(E(75, 22, 46, 11, 24), { fill: 'cream', sw: 0.5 }); } },
  cookie: { w: 70, h: 70, label: '쿠키', kind: 'prop', draw(g) { g.shape(E(35, 35, 33, 33, 26), { fill: 'hatYellow' }); g.shape(E(24, 26, 4, 4, 8), { fill: 'husbandMuzzle', sw: 0.4 }); g.shape(E(44, 40, 4, 4, 8), { fill: 'husbandMuzzle', sw: 0.4 }); g.shape(E(30, 48, 3.5, 3.5, 8), { fill: 'husbandMuzzle', sw: 0.4 }); } },
  snack_plate: { w: 170, h: 90, label: '간식 접시', kind: 'prop', draw(g) { g.shape(E(85, 66, 84, 22, 30), { fill: 'white' }); g.shape(E(56, 44, 28, 26, 22), { fill: 'hatYellow' }); g.shape(E(108, 46, 28, 26, 22), { fill: 'hatYellow' }); g.shape(E(82, 26, 26, 24, 22), { fill: 'hatYellow' }); g.shape(E(76, 22, 3.5, 3.5, 8), { fill: 'husbandMuzzle', sw: 0.4 }); g.shape(E(92, 32, 3.5, 3.5, 8), { fill: 'husbandMuzzle', sw: 0.4 }); } },
  snack_bag: { w: 100, h: 130, label: '과자 봉지', kind: 'prop', draw(g) { g.shape(L([8, 14], [22, 0], [36, 12], [50, 0], [64, 12], [78, 0], [92, 14], [100, 124], [0, 124]), { fill: 'ribbonPink' }); g.shape(E(50, 70, 26, 22, 20), { fill: 'hatYellow', sw: 0.6 }); } },
  phone: { w: 60, h: 100, label: '스마트폰', kind: 'prop', draw(g) { g.shape(R(0, 0, 60, 100, 12), { fill: 'gray' }); g.shape(R(8, 12, 44, 72, 5), { fill: 'sky', sw: 0.5 }); } },
  laptop: { w: 230, h: 150, label: '노트북', kind: 'prop', draw(g) { g.shape(R(10, 0, 210, 138, 14), { fill: 'laptopGray' }); g.shape(heartPts(115, 70, 18), { fill: 'white', sw: 0.5 }); g.line(L([0, 146], [230, 146])); } },
  pot: { w: 170, h: 120, label: '냄비', kind: 'prop', draw(g) { g.line(C([[0, 52], [-14, 56], [-12, 70], [2, 70]]), { sw: 0.9 }); g.line(C([[170, 52], [184, 56], [182, 70], [168, 70]]), { sw: 0.9 }); g.shape(R(0, 34, 170, 86, 16), { fill: 'gray' }); g.shape(R(-6, 22, 182, 22, 10), { fill: 'gray' }); g.shape(E(85, 16, 14, 9, 14), { fill: 'wood', sw: 0.6 }); } },
  ladle: { w: 40, h: 150, label: '국자', kind: 'prop', draw(g) { g.line(L([20, 0], [20, 112]), { sw: 0.9, color: 'wood' }); g.shape(E(20, 128, 20, 18, 18), { fill: 'gray', sw: 0.8 }); } },
  sink: { w: 300, h: 120, label: '싱크대', kind: 'prop', draw(g) { g.line(C([[150, 30], [150, 0], [186, 0], [188, 18]]), { sw: 1 }); g.shape(R(0, 30, 300, 90, 12), { fill: 'gray' }); g.shape(R(26, 44, 248, 56, 14), { fill: 'sky', sw: 0.7 }); g.shape(E(70, 58, 16, 14, 14), { fill: 'white', sw: 0.5 }); g.shape(E(104, 66, 12, 11, 14), { fill: 'white', sw: 0.5 }); g.shape(E(230, 60, 13, 12, 14), { fill: 'white', sw: 0.5 }); } },
  sponge: { w: 70, h: 44, label: '수세미', kind: 'prop', draw(g) { g.shape(R(0, 0, 70, 44, 12), { fill: 'hatYellow' }); } },
  dish: { w: 90, h: 90, label: '접시(세로)', kind: 'prop', draw(g) { g.shape(E(45, 45, 43, 43, 30), { fill: 'white' }); g.shape(E(45, 45, 26, 26, 22), { fill: 'cream', sw: 0.5 }); } },
  broom: { w: 80, h: 330, label: '빗자루', kind: 'prop', draw(g) { g.line(L([40, 0], [40, 230]), { sw: 1, color: 'wood' }); g.shape(L([18, 224], [62, 224], [80, 326], [0, 326]), { fill: 'hatYellow' }); g.line(L([28, 250], [22, 318]), { sw: 0.5 }); g.line(L([52, 250], [58, 318]), { sw: 0.5 }); } },
  basket: { w: 190, h: 150, label: '빨래 바구니', kind: 'prop', draw(g) { g.shape(cloudPts(64, 40, 44, 30, 5), { fill: 'white', sw: 0.8 }); g.shape(cloudPts(126, 36, 44, 28, 5), { fill: 'blanketBlue', sw: 0.8 }); g.shape(L([0, 46], [190, 46], [170, 148], [20, 148]), { fill: 'wood' }); g.line(L([14, 80], [176, 80]), { sw: 0.6 }); g.line(L([20, 114], [170, 114]), { sw: 0.6 }); } },
  shirt: { w: 120, h: 110, label: '빨래(옷)', kind: 'prop', draw(g) { g.shape(L([30, 0], [46, 10], [74, 10], [90, 0], [120, 26], [102, 46], [92, 38], [92, 110], [28, 110], [28, 38], [18, 46], [0, 26]), { fill: 'white' }); } },
  shopping_bag: { w: 110, h: 140, label: '쇼핑백', kind: 'prop', draw(g) { g.line(C([[30, 40], [34, 6], [76, 6], [80, 40]]), { sw: 0.8 }); g.shape(L([6, 38], [104, 38], [110, 138], [0, 138]), { fill: 'ribbonPink' }); g.shape(heartPts(55, 90, 16), { fill: 'white', sw: 0.5 }); } },
  gamepad: { w: 130, h: 80, label: '게임 패드', kind: 'prop', draw(g) { g.shape(C([[20, 8], [110, 8], [128, 40], [116, 76], [92, 56], [38, 56], [14, 76], [2, 40]], true), { fill: 'gray' }); g.line(L([28, 32], [48, 32]), { sw: 0.6 }); g.line(L([38, 22], [38, 42]), { sw: 0.6 }); g.shape(E(92, 26, 6, 6, 10), { fill: 'angerRed', sw: 0.4 }); g.shape(E(106, 38, 6, 6, 10), { fill: 'hatYellow', sw: 0.4 }); } },
  remote: { w: 46, h: 110, label: '리모컨', kind: 'prop', draw(g) { g.shape(R(0, 0, 46, 110, 12), { fill: 'gray' }); g.shape(E(23, 22, 8, 8, 10), { fill: 'angerRed', sw: 0.4 }); g.shape(E(23, 52, 5, 5, 8), { fill: 'white', sw: 0.4 }); g.shape(E(23, 74, 5, 5, 8), { fill: 'white', sw: 0.4 }); } },
  gift: { w: 110, h: 120, label: '선물 상자', kind: 'prop', draw(g) { g.shape(E(38, 16, 20, 14, 16), { fill: 'angerRed', sw: 0.8 }); g.shape(E(72, 16, 20, 14, 16), { fill: 'angerRed', sw: 0.8 }); g.shape(R(6, 44, 98, 76, 6), { fill: 'ribbonPink' }); g.shape(R(0, 28, 110, 24, 6), { fill: 'ribbonPink' }); g.line(L([55, 30], [55, 118]), { sw: 1.2, color: 'angerRed' }); } },
  steering: { w: 120, h: 120, label: '운전대', kind: 'prop', draw(g) { g.shape(E(60, 60, 56, 56, 34), { fill: 'gray' }); g.shape(E(60, 60, 34, 34, 26), { fill: 'lens', sw: 0.7 }); g.shape(E(60, 60, 12, 12, 14), { fill: 'gray', sw: 0.6 }); } },
  wheel_cart: { w: 200, h: 180, label: '쇼핑 카트', kind: 'prop', draw(g) { g.line(L([0, 6], [30, 10], [50, 110], [176, 110])); g.shape(L([36, 30], [196, 30], [176, 106], [52, 106]), { fill: 'cream' }); g.line(L([82, 34], [88, 104]), { sw: 0.5 }); g.line(L([130, 34], [128, 104]), { sw: 0.5 }); g.shape(E(70, 150, 14, 14, 16), { fill: 'gray' }); g.shape(E(160, 150, 14, 14, 16), { fill: 'gray' }); } },
  // ----- 감정 스티커 -----
  heart: { w: 100, h: 96, label: '하트', kind: 'sticker', draw(g) { g.shape(heartPts(50, 46, 44), { fill: 'heartFill', color: 'heartLine' }); } },
  heart_small: { w: 60, h: 58, label: '작은 하트', kind: 'sticker', draw(g) { g.shape(heartPts(30, 28, 26), { fill: 'ribbonPink', color: 'heartLine', sw: 0.8 }); } },
  sweat: { w: 46, h: 70, label: '땀방울', kind: 'sticker', draw(g) { g.shape(drop(23, 40, 22), { fill: 'tearBlue', sw: 0.75 }); } },
  sweat_drops: { w: 110, h: 80, label: '땀 삐질', kind: 'sticker', draw(g) { g.shape(xform(drop(0, 0, 13), { rot: -0.5, tx: 24, ty: 54 }), { fill: 'tearBlue', sw: 0.6 }); g.shape(xform(drop(0, 0, 15), { rot: -0.15, tx: 58, ty: 30 }), { fill: 'tearBlue', sw: 0.6 }); g.shape(xform(drop(0, 0, 12), { rot: 0.35, tx: 92, ty: 50 }), { fill: 'tearBlue', sw: 0.6 }); } },
  tear: { w: 40, h: 60, label: '눈물', kind: 'sticker', draw(g) { g.shape(drop(20, 34, 18), { fill: 'tearBlue', sw: 0.7 }); } },
  anger: { w: 90, h: 90, label: '화남 표시', kind: 'sticker', draw(g) { const q = (r) => g.line(xform(C([[-30, -10], [-12, -12], [-10, -30]]), { rot: r, tx: 45, ty: 45 }), { color: 'angerRed', sw: 1.5 }); q(0); q(Math.PI / 2); q(Math.PI); q(-Math.PI / 2); } },
  sparkle: { w: 100, h: 100, label: '반짝', kind: 'sticker', draw(g) { g.shape(star4(40, 54, 34), { fill: 'hatYellow', sw: 0.7 }); g.shape(star4(80, 22, 16), { fill: 'hatYellow', sw: 0.5 }); } },
  gloom: { w: 120, h: 80, label: '우울선', kind: 'sticker', draw(g) { [10, 34, 58, 82, 106].forEach((x, i) => g.line(L([x, 0], [x + (i % 2 ? 3 : -2), 50 + (i % 3) * 12]), { sw: 0.7, color: 'night' })); } },
  puff: { w: 110, h: 70, label: '흥(콧김)', kind: 'sticker', draw(g) { g.shape(cloudPts(70, 34, 32, 22, 5), { fill: 'white', sw: 0.8 }); g.line(L([4, 22], [26, 28]), { sw: 0.8 }); g.line(L([0, 44], [24, 42]), { sw: 0.8 }); } },
  question: { w: 60, h: 100, label: '물음표', kind: 'sticker', draw(g) { g.line(C([[10, 26], [16, 6], [44, 4], [50, 26], [34, 44], [30, 64]]), { sw: 1.1 }); g.shape(E(30, 88, 6, 6, 10), { fill: 'outline', sw: 0.3 }); } },
  exclaim: { w: 40, h: 100, label: '느낌표', kind: 'sticker', draw(g) { g.line(L([20, 4], [20, 62]), { sw: 1.4 }); g.shape(E(20, 88, 6.5, 6.5, 10), { fill: 'outline', sw: 0.3 }); } },
  note: { w: 70, h: 90, label: '음표', kind: 'sticker', draw(g) { g.line(L([28, 70], [28, 8], [62, 18], [62, 34]), { sw: 0.9 }); g.shape(E(18, 72, 14, 10, 14), { fill: 'outline', sw: 0.3 }); } },
  speed_lines: { w: 120, h: 70, label: '속도선', kind: 'sticker', draw(g) { g.line(L([0, 10], [100, 10]), { sw: 0.8 }); g.line(L([24, 36], [120, 36]), { sw: 0.8 }); g.line(L([6, 62], [90, 62]), { sw: 0.8 }); } },
  dust: { w: 130, h: 70, label: '먼지(총총)', kind: 'sticker', draw(g) { g.shape(cloudPts(36, 44, 28, 18, 5), { fill: 'cream', sw: 0.7 }); g.shape(cloudPts(86, 34, 20, 14, 5), { fill: 'cream', sw: 0.6 }); g.shape(cloudPts(116, 52, 10, 8, 4), { fill: 'cream', sw: 0.5 }); } },
  blush: { w: 90, h: 50, label: '볼터치', kind: 'sticker', draw(g) { [8, 34, 60].forEach(x => g.line(L([x + 20, 4], [x, 44]), { sw: 0.9, color: 'blush', noGap: true })); } },
  flower: { w: 80, h: 80, label: '꽃', kind: 'sticker', draw(g) { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; g.shape(E(40 + Math.cos(a) * 20, 40 + Math.sin(a) * 20, 14, 14, 14), { fill: 'ribbonPink', sw: 0.6 }); } g.shape(E(40, 40, 10, 10, 12), { fill: 'hatYellow', sw: 0.5 }); } },
  star: { w: 80, h: 80, label: '별', kind: 'sticker', draw(g) { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 16 : 38; p.push([40 + Math.cos(a) * r, 40 + Math.sin(a) * r]); } g.shape(p, { fill: 'hatYellow', sw: 0.8 }); } },
  bubble_dots: { w: 110, h: 30, label: '말줄임(…)', kind: 'sticker', draw(g) { [16, 55, 94].forEach(x => g.shape(E(x, 15, 8, 8, 12), { fill: 'outline', sw: 0.3 })); } },
  shiver: { w: 50, h: 120, label: '덜덜(긴장)', kind: 'sticker', draw(g) { g.line(C([[14, 0], [4, 18], [16, 36], [4, 54], [14, 72]]), { sw: 0.7 }); g.line(C([[40, 40], [30, 58], [42, 76], [30, 94], [40, 112]]), { sw: 0.7 }); } },
  ha_lines: { w: 110, h: 80, label: '웃음선', kind: 'sticker', draw(g) { g.line(L([10, 60], [30, 30]), { sw: 0.8 }); g.line(L([52, 46], [58, 8]), { sw: 0.8 }); g.line(L([92, 60], [104, 28]), { sw: 0.8 }); } },
  shadow: { w: 300, h: 44, label: '바닥 그림자', kind: 'sticker', draw(g) { g.shape(E(150, 22, 148, 20, 40), { fill: 'shadow', stroke: false, flat: true }); } },
};

export function palette(profile) {
  const p = profile?.palette || {};
  return { paper: p.paper || '#fdf6ed', outline: p.outline || '#2c1a0e', ...(p.roles || {}), ...(p.extra || {}) };
}

// def를 ctx에 그린다. u: 단위→픽셀 배율, line: 선 굵기(px).
export function drawDef(ctx, id, { u = 1, line = 10, seed = 1, pal, I = HD.intensity, ox = 0, oy = 0, flat = false } = {}) {
  const def = DEFS[id]; if (!def) return;
  let k = 0; const S = (pts) => pts.map(p => [p[0] * u + ox, p[1] * u + oy]); const col = (c, d) => (c && (pal[c] || c)) || d;
  const g = {
    shape(pts, o = {}) { k++; return shape(ctx, S(pts), { fill: col(o.fill), stroke: o.stroke === false ? null : col(o.color, pal.outline), size: line * (o.sw ?? 1), seed: seed + k * 131, I, texture: !(o.flat || flat) }); },
    line(pts, o = {}) { k++; drawStroke(ctx, S(pts), { size: line * (o.sw ?? 1), color: col(o.color, pal.outline), seed: seed + k * 131, I, gaps: !o.noGap }); },
    clip(W, fn) { ctx.save(); ctx.beginPath(); W.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.clip(); fn(); ctx.restore(); },
  };
  def.draw(g);
}
export { heartPts, drop, star4, cloudPts };
