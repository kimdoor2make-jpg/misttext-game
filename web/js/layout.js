// 스토리 구조 → 컷 자동 배치. 결과는 평범한 물체 목록이므로 만화 편집기에서 전부 고칠 수 있다.
import { S, uid } from './store.js';
import { buildPose, isCouple, hasPose } from './poses.js';
import { FORMATS, drawHandText } from './render.js';
import { hash } from './hd.js';

export const LAYOUT = { '1080x1350': { s: 0.93, ground: 1180, top: 150 }, '1080x1080': { s: 0.8, ground: 950, top: 105 }, '1080x1920': { s: 1.0, ground: 1420, top: 330 } };
const WIDE = new Set(['lie', 'lie_sofa', 'prone', 'sleep', 'blanket', 'tv', 'cook', 'dishes', 'drive', 'eat', 'computer', 'game', 'laundry', 'shopping', 'come_home', 'commute', 'stroll']);
const HAS_DOOR = new Set(['come_home', 'commute']);
const SFX_KIND = { '철컥': 'thud', '털썩': 'thud', '흥!': 'blip', '깜짝!': 'boing', '냠냠': 'blip', '쿨쿨': 'whoosh', '하하': 'ding', '꼬옥': 'pop', '부글부글': 'boing', '토닥토닥': 'pop', '쓰담쓰담': 'pop' };

export function newProject(name = '새 만화', format = '1080x1350') {
  return { id: `pj-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, name, format, cuts: [newCut()], createdAt: new Date().toISOString(), reels: defaultReels(name) };
}
export const newCut = () => ({ id: uid('c'), objects: [], bg: null, bgPreset: 'plain', duration: 3, caption: '' });
export const defaultReels = (title = '') => ({ title, showTitle: true, showCaption: true, hideNarration: true, transition: 'fade', zoom: 0.04, fps: 24, intro: 1.0, outro: 0.8, audio: { enabled: true, bgm: { kind: 'warm', volume: 0.55 }, autoSfx: true } });

// 배경 프리셋: 분위기만 주는 소품 몇 개(창문·액자·바닥선…). 포즈에 이미 들어 있는 가구와 겹치지 않게 최소한으로.
export function bgObjects(preset, format, { hasDoor = false, noFloor = false, night = false } = {}) {
  const [W] = FORMATS[format] || FORMATS['1080x1350']; const L = LAYOUT[format] || LAYOUT['1080x1350']; const g = L.ground, top = L.top;
  const P = (def, x, y, size, extra = {}) => ({ id: uid('bg'), type: 'prop', def, x, y, size, group: 'bg', bgItem: true, opacity: 0.92, ...extra });
  const floor = P('floor', W / 2, g + 8, W * 0.94);
  const list = (() => { switch (preset) {
    case 'living': return [P(night ? 'window_night' : 'window', 190, top + 250, 250), P('frame', W - 170, top + 230, 130), floor];
    case 'entrance': return [P('frame', W - 200, top + 240, 120), floor, ...(hasDoor ? [] : [P('door', 150, g - 262, 290)])];
    case 'kitchen': return [P(night ? 'window_night' : 'window', 220, top + 240, 240), P('clock', W - 190, top + 220, 110), floor];
    case 'dining': return [P('frame', 200, top + 230, 130), P('clock', W - 190, top + 220, 110), floor];
    case 'bedroom': return [P('window_night', 200, top + 250, 240), P('moon', W - 170, top + 210, 100), floor, P('lamp', W - 90, g - 150, 110)];
    case 'outdoor': return [P('sun', W - 170, top + 190, 150), P('cloud', 220, top + 200, 230), floor];
    default: return [];
  } })();
  return noFloor ? list.filter(o => o.def !== 'floor' && o.def !== 'lamp' && o.def !== 'door') : list;
}

function mirror(objs, cx) { for (const o of objs) { o.x = cx - (o.x - cx); o.flipX = !o.flipX; if (o.rot) o.rot = -o.rot; } return objs; }
const seedIds = (objs) => { objs.forEach(o => { o.seed = hash(o.id) % 100000; }); return objs; };
const hasDoodle = (cut) => cut.objects.some(o => o.type === 'doodle');

export function bubbleFor(text, sx, headY, W, top, idx = 0, extra = {}) {
  const len = [...String(text)].length; const w = Math.min(W * 0.62, Math.max(300, 150 + len * 34)), h = len > 14 ? 230 : 180;
  const x = Math.min(W - w / 2 - 30, Math.max(w / 2 + 30, sx + (idx % 2 ? 60 : -40))); const y = Math.max(top + h / 2 + idx * (h * 0.9), headY - h / 2 - 150);
  const tx = Math.max(-w * 0.28, Math.min(w * 0.28, sx - x)); return { id: uid('b'), type: 'bubble', shape: 'round', x, y, w, h, text, tail: { x: tx * 1.15, y: h / 2 + 62 }, fontSize: 50, ...extra };
}
export const narration = (text, W, top) => ({ id: uid('n'), type: 'bubble', shape: 'box', x: W / 2, y: top, w: W * 0.86, h: [...text].length > 46 ? 205 : [...text].length > 23 ? 156 : 104, text, fontSize: 42, narration: true, anim: { in: 'fade', at: 0.1 } });
export const sfxText = (text, x, y, i = 0) => ({ id: uid('s'), type: 'text', sfx: true, sfxKind: SFX_KIND[text] || 'pop', text, x, y, font: 'Gaegu Bold', fontSize: 78, color: ['#a3483c', '#3f7fa3'][i % 2], outline: '#fffdf8', rot: i % 2 ? 9 : -10 });

// 한 장면 → 컷. opts: { narration: 상황 설명 상자, unconfirmed: 추정 대사도 넣을지 }
export function sceneToCut(scene, format, opts = {}) {
  const [W, H] = FORMATS[format] || FORMATS['1080x1350']; const L = LAYOUT[format] || LAYOUT['1080x1350']; const s = L.s, g = L.ground; let bust = false;
  const cut = newCut(); cut.duration = scene.duration || 3; cut.caption = scene.situation || scene.caption || ''; cut.bgPreset = scene.background || 'plain';
  const people = scene.characters || []; const heads = {}; let objs = []; let hasDoor = false; const notes = [];
  const place = (pose, o) => { const r = buildPose(pose, o); if (!r) return null; if (r.quality !== 'master') notes.push({ pose, quality: r.quality }); return r; };
  if (scene.interaction && isCouple(scene.interaction)) {
    let r = place(scene.interaction, { lead: scene.lead || undefined, at: [W / 2, g - 380 * s], scale: s, group: uid('g') });
    if (r?.bust) { bust = true; const sb = s * 1.2; r = buildPose(scene.interaction, { lead: scene.lead || undefined, at: [W / 2, H + 4 - 380 * sb], scale: sb, group: uid('g') }); }   // 상반신 그림 쌍 → 화면 아래에 걸친 클로즈업
    if (r) { objs = r.objects; for (const o of objs) if (o.type === 'char') { const p = people.find(p => p.char === o.char); heads[o.char] = [o.x, o.y - o.h / 2]; if (p && p.expr && p.expr !== 'neutral') o.expr = p.expr; } }
    for (const c of ['husband', 'wife']) heads[c] ??= [c === 'husband' ? W * 0.36 : W * 0.66, g - 520 * s];
  } else if (people.length >= 2) {
    const wide = people.some(p => WIDE.has(p.pose)); const sc = s * (wide ? 0.7 : 0.86); const xs = wide && WIDE.has(people[0].pose) ? [W * 0.33, W * 0.79] : wide ? [W * 0.24, W * 0.68] : [W * 0.29, W * 0.72];
    people.slice(0, 2).forEach((p, i) => {
      let pose = hasPose(p.pose) && !isCouple(p.pose) ? p.pose : 'stand'; if (pose === 'lie' && (scene.props || []).includes('sofa')) pose = 'lie_sofa';
      const r = place(pose, { char: p.char, expr: p.expr, at: [xs[i], g - 380 * sc], scale: sc, group: uid('g') }); if (!r) return;
      if (i === 1) mirror(r.objects, xs[i]); if (HAS_DOOR.has(pose)) hasDoor = true;
      const ch = r.objects.find(o => o.type === 'char' || o.type === 'image'); heads[p.char] = ch ? [ch.x, ch.y - (ch.h || 300) / 2] : [xs[i], g - 500 * sc]; objs.push(...r.objects);
    });
  } else if (people.length === 1) {
    const p = people[0]; let pose = hasPose(p.pose) && !isCouple(p.pose) ? p.pose : 'stand'; if (pose === 'lie' && (scene.props || []).includes('sofa')) pose = 'lie_sofa';
    const r = place(pose, { char: p.char, expr: p.expr, at: [W / 2, g - 380 * s], scale: s, group: uid('g') });
    if (r) { objs = r.objects; if (HAS_DOOR.has(pose)) hasDoor = true; const ch = objs.find(o => o.type === 'char' || o.type === 'image'); heads[p.char] = ch ? [ch.x, ch.y - (ch.h || 300) / 2] : [W / 2, g - 520 * s]; }
  }
  const bg = bgObjects(cut.bgPreset, format, { hasDoor, noFloor: bust, night: !!scene.night }); if (scene.night) cut.night = true;
  const out = [...bg, ...objs]; let top = L.top;
  const nar = scene.situation || cut.caption; if (opts.narration !== false && nar) { const n = narration(nar, W, top + 20); out.push(n); top += n.h / 2 + 50; }
  let bi = 0; const skipped = [];
  for (const d of scene.dialogue || []) {
    if (!d.confirmed && !opts.unconfirmed) { skipped.push(d); continue; }
    const hd = heads[d.speaker] || [W / 2, g - 520 * s]; out.push(bubbleFor(d.text, hd[0], hd[1], W, top + 20, bi++, d.confirmed ? {} : { draft: true }));
  }
  // 효과음 글자: 말풍선·얼굴과 겹치지 않는 빈 자리를 고른다
  const busy = out.filter(o => o.type === 'bubble').map(o => [o.x, o.y, o.w / 2 + 120, o.h / 2 + 70]).concat(Object.values(heads).map(h => [h[0], h[1] + 150 * s, 190 * s, 230 * s]), out.filter(o => (o.bgItem && o.def !== 'floor') || (o.type === 'image' && S.library[o.asset]?.category === 'effect')).map(o => [o.x, o.y, (o.size || o.h || 100) / 2, (o.size || o.h || 100) / 2]));
  const spots = [[0.82, 600], [0.18, 600], [0.5, 640], [0.82, 760], [0.18, 760], [0.5, 800], [0.84, 420], [0.16, 420], [0.5, 470]].map(([fx, dy]) => [W * fx, g - dy * s]);
  (scene.sfx || []).slice(0, 2).forEach((t, i) => { const k = spots.findIndex(([x, y]) => !busy.some(([bx, by, hw, hh]) => Math.abs(x - bx) < hw + 90 && Math.abs(y - by) < hh + 50)); const [x, y] = k >= 0 ? spots.splice(k, 1)[0] : spots.shift(); busy.push([x, y, 130, 60]); out.push(sfxText(t, x, y, i)); });
  cut.objects = seedIds(out); cut.auto = { notes, skippedDialogue: skipped };
  return cut;
}
export function storyToProject(story, { format = '1080x1350', name, narration: nar = true, unconfirmed = false } = {}) {
  const pj = newProject(name || story.title || '새 만화', format);
  pj.story = story; pj.cuts = story.scenes.map(sc => sceneToCut(sc, format, { narration: nar, unconfirmed })); pj.reels = defaultReels(pj.name);
  return pj;
}
// 다른 규격으로 복사: 물체 위치·크기를 새 캔버스에 맞춰 비례 이동(가운데 기준, 바닥선 맞춤).
export function convertFormat(pj, format) {
  const [W0, H0] = FORMATS[pj.format], [W1, H1] = FORMATS[format]; const L0 = LAYOUT[pj.format], L1 = LAYOUT[format]; const k = L1.s / L0.s;
  const n = JSON.parse(JSON.stringify(pj)); n.id = `pj-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`; n.name = `${pj.name} (${format})`; n.format = format;
  for (const cut of n.cuts) for (const o of cut.objects) {
    if (o.type === 'doodle') { o.scale = (o.scale || 1) * k; continue; }
    const upper = o.type === 'bubble' || o.bgItem && o.y < L0.ground - 500;
    o.x = W1 / 2 + (o.x - W0 / 2) * (upper ? W1 / W0 : k); o.y = upper ? L1.top + (o.y - L0.top) * k : L1.ground + (o.y - L0.ground) * k;
    if (o.h) o.h *= k; if (o.size) o.size *= k; if (o.w) o.w *= k; if (o.fontSize) o.fontSize *= k; if (o.tail) { o.tail.x *= k; o.tail.y *= k; }
  }
  return n;
}
void drawHandText; void S;
