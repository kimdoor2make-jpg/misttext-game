// 만화 편집기: 마우스만으로 배치·수정. 그리는 코드는 render.js 한 벌(미리보기 = 결과물).
import { $, $$, esc, toast, opt, badge, confirmBox } from './ui.js';
import { S, api, uid, clone, onImageLoad, assetUrl, canvasBlob, form } from './store.js';
import { renderCut, cutSize, boxes, FORMATS, FONTS, fontsReady, resetDoodles, animPlan } from './render.js';
import { DEFS, drawDef } from './shapes.js';
import { buildPose, isCouple } from './poses.js';
import { EXPR } from './rig.js';
import { LAYOUT, newCut, newProject, bgObjects, bubbleFor, sfxText, defaultReels } from './layout.js';
import { hash } from './hd.js';

export const E = { pj: null, ci: 0, sel: null, tool: 'select', pen: { size: 12, color: '#2c1a0e', eraser: 46 }, undo: [], redo: [], groupMove: true, tab: 'add', addTab: 'char', saved: '', drag: null, addChar: 'husband' };
let cv, ctx, raf = 0, saveTimer = 0, thumbTimer = 0, offImg = null, keyH = null;
const cut = () => E.pj.cuts[E.ci];
const obj = (id = E.sel) => cut().objects.find(o => o.id === id);
const ARMS = { orig: null, fwd: { t: 'stub', ang: -8, len: 300 }, up: { t: 'stub', dy: -150, ang: -62, len: 300 }, down: { t: 'stub', ang: 40, len: 240 }, back: { t: 'stub', ang: 188, len: 260 } };
const ARM_LABEL = [['orig', '원본 그대로'], ['fwd', '앞으로 내밀기'], ['up', '위로 들기'], ['down', '아래로'], ['back', '뒤로']];
const TYPE_LABEL = { char: '캐릭터', image: '에셋', prop: '소품', sticker: '감정·효과', bubble: '말풍선', text: '글자', doodle: '직접 그린 낙서' };
export function objLabel(o) {
  if (o.type === 'char') return `${S.characters[o.char]?.name || o.char} · ${S.catalog.expressions.find(e => e.id === o.expr)?.label || o.expr}`;
  if (o.type === 'image') return S.library[o.asset]?.label || o.asset; if (o.type === 'prop' || o.type === 'sticker') return DEFS[o.def]?.label || o.def;
  if (o.type === 'bubble') return `${o.narration ? '설명' : '말풍선'}: ${o.text || ''}`; if (o.type === 'text') return `글자: ${o.text}`; return TYPE_LABEL[o.type] || o.type;
}

// ---------- 저장·기록 ----------
function snap() { E.undo.push(JSON.stringify({ cuts: E.pj.cuts, ci: E.ci })); if (E.undo.length > 60) E.undo.shift(); E.redo = []; }
let lastInputSnap = 0;
function snapSoft() { const n = Date.now(); if (n - lastInputSnap > 700) snap(); lastInputSnap = n; }      // 슬라이더를 끄는 동안은 한 번만 기록
function restore(from, to) { if (!from.length) return; to.push(JSON.stringify({ cuts: E.pj.cuts, ci: E.ci })); const s = JSON.parse(from.pop()); E.pj.cuts = s.cuts; E.ci = Math.min(s.ci, s.cuts.length - 1); E.sel = null; resetDoodles(); changed(true); renderCuts(); renderRight(); }
export const undo = () => restore(E.undo, E.redo), redo = () => restore(E.redo, E.undo);
function changed(noSnap) { void noSnap; draw(); clearTimeout(saveTimer); saveTimer = setTimeout(() => save(false), 1200); clearTimeout(thumbTimer); thumbTimer = setTimeout(() => drawThumb(E.ci), 250); setStatus('수정됨…'); }
function setStatus(t) { const el = $('#edStatus'); if (el) el.textContent = t; }
export async function save(snapshot = true) {
  if (!E.pj) return; clearTimeout(saveTimer);
  try { const r = await api(`/api/projects/${E.pj.id}`, { method: 'PUT', json: { project: E.pj, snapshot, why: snapshot ? '직접 저장' : '' } }); E.pj.updatedAt = r.updatedAt; E.saved = r.updatedAt; setStatus(`${snapshot ? '저장됨(버전 기록)' : '자동 저장됨'} ${String(r.updatedAt).slice(11, 19)}`);
    const t = document.createElement('canvas'); const [W, H] = cutSize(E.pj); t.width = 360; t.height = Math.round(360 * H / W); renderCut(t.getContext('2d'), E.pj, E.pj.cuts[0], { scale: 360 / W });
    api(`/api/projects/${E.pj.id}/thumb`, { form: form({ image: await canvasBlob(t, 'image/jpeg', 0.85) }) }).catch(() => {});
  } catch (e) { setStatus('저장 실패: ' + e.message); }
}

// ---------- 그리기 ----------
export function draw() { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
  if (!cv || !E.pj) return; const [W, H] = cutSize(E.pj); if (cv.width !== W) { cv.width = W; cv.height = H; fit(); }
  renderCut(ctx, E.pj, cut()); const o = obj(); const b = o && boxes.get(o.id);
  if (b && E.tool === 'select') { ctx.save(); ctx.translate(b.cx, b.cy); ctx.rotate(b.rot); const w = b.full ? W : b.w + 16, h = b.full ? H : b.h + 16;
    ctx.setLineDash([14, 10]); ctx.lineWidth = 4; ctx.strokeStyle = '#fb8e7b'; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.setLineDash([]);
    if (!b.full) { ctx.fillStyle = '#fff'; ctx.lineWidth = 4; for (const [hx, hy, col] of [[w / 2, h / 2, '#fb8e7b'], [0, -h / 2 - 54, '#3f9bc3']]) { ctx.beginPath(); ctx.arc(hx, hy, 17, 0, 7); ctx.strokeStyle = col; ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(0, -h / 2 - 37); ctx.strokeStyle = '#3f9bc3'; ctx.stroke(); }
    ctx.restore(); }
}); }
function fit() { const st = $('#edStage'); if (!st || !cv) return; const [W, H] = cutSize(E.pj); const k = Math.min((st.clientWidth - 24) / W, (st.clientHeight - 24) / H); cv.style.width = Math.max(120, W * k) + 'px'; cv.style.height = Math.max(120, H * k) + 'px'; }
function drawThumb(i) { const el = $(`#edCuts canvas[data-i="${i}"]`); if (!el || !E.pj.cuts[i]) return; const [W, H] = cutSize(E.pj); el.width = 260; el.height = Math.round(260 * H / W); const keep = new Map(boxes); renderCut(el.getContext('2d'), E.pj, E.pj.cuts[i], { scale: 260 / W }); boxes.clear(); keep.forEach((v, k) => boxes.set(k, v)); }
function renderCuts() {
  $('#edCuts').innerHTML = E.pj.cuts.map((c, i) => `<div class="cut ${i === E.ci ? 'on' : ''}" data-i="${i}"><span>${i + 1}</span><canvas data-i="${i}"></canvas></div>`).join('') +
    `<div class="row" style="gap:4px"><button class="btn sm" data-a="add" title="빈 컷 추가">+ 컷</button><button class="btn sm" data-a="dup" title="지금 컷 복사">복사</button><button class="btn sm" data-a="up" title="앞으로">↑</button><button class="btn sm" data-a="down" title="뒤로">↓</button><button class="btn sm danger" data-a="del">삭제</button></div>`;
  $$('#edCuts .cut').forEach(el => el.onclick = () => { E.ci = +el.dataset.i; E.sel = null; renderCuts(); renderRight(); draw(); });
  $$('#edCuts [data-a]').forEach(b => b.onclick = () => cutAction(b.dataset.a));
  E.pj.cuts.forEach((_, i) => drawThumb(i));
}
function cutAction(a) {
  const cs = E.pj.cuts, i = E.ci; snap();
  if (a === 'add') { cs.splice(i + 1, 0, newCut()); E.ci = i + 1; }
  else if (a === 'dup') { const n = clone(cs[i]); n.id = uid('c'); n.objects.forEach(o => { o.id = uid(o.type[0]); }); cs.splice(i + 1, 0, n); E.ci = i + 1; }
  else if (a === 'up' && i > 0) { [cs[i - 1], cs[i]] = [cs[i], cs[i - 1]]; E.ci = i - 1; }
  else if (a === 'down' && i < cs.length - 1) { [cs[i + 1], cs[i]] = [cs[i], cs[i + 1]]; E.ci = i + 1; }
  else if (a === 'del') { if (cs.length < 2) { toast('컷이 하나뿐이라 지울 수 없어요'); E.undo.pop(); return; } cs.splice(i, 1); E.ci = Math.max(0, i - 1); }
  E.sel = null; resetDoodles(); renderCuts(); renderRight(); changed();
}

// ---------- 물체 추가 ----------
export function addSpec(sp, x, y) {
  const [W, H] = cutSize(E.pj); const L = LAYOUT[E.pj.format] || LAYOUT['1080x1350']; x ??= W / 2; y ??= H * 0.55; snap(); let made = [];
  if (sp.kind === 'char') made = [{ id: uid('ch'), type: 'char', char: sp.char, expr: sp.expr || 'neutral', intensity: 65, h: 520 * L.s, x, y }];
  else if (sp.kind === 'pose') { const r = buildPose(sp.pose, { char: sp.char, lead: sp.lead, compose: !!sp.compose, at: [x, Math.min(y, L.ground - 380 * L.s * 0.9)], scale: L.s * 0.9, group: uid('g') }); if (!r) return; made = r.objects; if (r.quality === 'approx') toast('이 포즈는 근사 표현이에요. 완성형 그림을 가져오면 더 자연스럽습니다.'); }
  else if (sp.kind === 'prop' || sp.kind === 'sticker') made = [{ id: uid('p'), type: sp.kind, def: sp.def, x, y, size: DEFS[sp.def].w * (sp.kind === 'prop' ? 1.5 : 1.3) }];
  else if (sp.kind === 'bubble') { const b = bubbleFor('대사를 입력하세요', x, y + 260, W, 60, 0); b.shape = sp.shape || 'round'; b.x = x; b.y = y; if (b.shape === 'box') delete b.tail; made = [b]; }
  else if (sp.kind === 'text') made = [{ id: uid('t'), type: 'text', text: '글자', x, y, font: S.style?.handwriting?.font || 'Gaegu', fontSize: 64 }];
  else if (sp.kind === 'sfx') made = [sfxText(sp.text || '두근', x, y, 0)];
  else if (sp.kind === 'asset') { const a = S.library[sp.asset]; if (!a) return; made = [{ id: uid('im'), type: 'image', asset: sp.asset, x, y, h: a.category === 'pose' ? 500 * L.s : a.category === 'effect' ? 130 : 150 }]; }
  made.forEach(o => { o.seed ??= hash(o.id) % 100000; });
  const objs = cut().objects; const di = objs.findIndex(o => o.type === 'doodle'); if (di >= 0 && !['bubble', 'text'].includes(made[0]?.type)) objs.splice(di, 0, ...made); else objs.push(...made);
  E.sel = (made.find(o => o.type === 'char' || o.type === 'image') || made[made.length - 1])?.id; E.tool = 'select'; E.tab = 'prop'; renderRight(); syncTools(); changed();
}
function setBg(preset) { snap(); const c = cut(); c.bgPreset = preset; c.objects = c.objects.filter(o => !o.bgItem); const hasDoor = c.objects.some(o => o.type === 'prop' && o.def === 'door'); c.objects.unshift(...bgObjects(preset, E.pj.format, { hasDoor, night: !!c.night }).map(o => ({ ...o, seed: hash(o.id) % 100000 }))); E.sel = null; changed(); renderRight(); }

// ---------- 마우스 ----------
const pt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
function local(b, x, y) { const dx = x - b.cx, dy = y - b.cy, c = Math.cos(-b.rot), s = Math.sin(-b.rot); return [dx * c - dy * s, dx * s + dy * c]; }
function hit(x, y) { const os = cut().objects; for (let i = os.length - 1; i >= 0; i--) { const o = os[i]; if (o.visible === false || o.locked) continue; const b = boxes.get(o.id); if (!b || b.full) continue; const [lx, ly] = local(b, x, y); if (Math.abs(lx) <= b.w / 2 + 6 && Math.abs(ly) <= b.h / 2 + 6) return o; } return null; }
const members = (o) => (E.groupMove && o.group && o.group !== 'bg' ? cut().objects.filter(m => m.group === o.group) : [o]);
function sizeOf(o) { return { h: o.h, size: o.size, w: o.w, fontSize: o.fontSize, scale: o.scale || 1, tail: o.tail && { ...o.tail }, x: o.x, y: o.y, rot: o.rot || 0 }; }
function applyScale(o, i, f, cx, cy) {
  if (o.type === 'doodle') o.scale = i.scale * f; else { if (i.h != null) o.h = i.h * f; if (i.size != null) o.size = i.size * f; if (i.w != null) o.w = i.w * f; if (i.fontSize != null) o.fontSize = Math.max(12, i.fontSize * f); if (i.tail) o.tail = { x: i.tail.x * f, y: i.tail.y * f }; }
  if (cx != null) { o.x = cx + (i.x - cx) * f; o.y = cy + (i.y - cy) * f; }
}
function doodleLayer() {
  let o = obj(); if (!o || o.type !== 'doodle' || (o.scale && o.scale !== 1) || o.rot) o = [...cut().objects].reverse().find(d => d.type === 'doodle' && !(d.scale && d.scale !== 1) && !d.rot && d.visible !== false);
  if (!o) { o = { id: uid('d'), type: 'doodle', strokes: [], x: 0, y: 0 }; cut().objects.push(o); }
  return o;
}
function down(e) {
  if (e.button) return; cv.setPointerCapture(e.pointerId); const [x, y] = pt(e);
  if (E.tool === 'pencil' || E.tool === 'eraser') { snap(); const d = doodleLayer(); const er = E.tool === 'eraser'; const st = { pts: [[x - (d.x || 0), y - (d.y || 0), e.pointerType === 'pen' ? e.pressure : 0.5]], size: er ? E.pen.eraser : E.pen.size, color: E.pen.color, erase: er || undefined, seed: (Math.random() * 1e5) | 0 }; d.strokes.push(st); E.drag = { mode: 'draw', d, st }; draw(); return; }
  const cur = obj(), cb = cur && boxes.get(cur.id);
  if (cb && !cb.full) { const [lx, ly] = local(cb, x, y); const w = cb.w + 16, h = cb.h + 16;
    if (Math.hypot(lx - w / 2, ly - h / 2) < 34) { E.drag = { mode: 'scale', o: cur, c: [cb.cx, cb.cy], d0: Math.hypot(x - cb.cx, y - cb.cy) || 1, init: members(cur).map(m => [m, sizeOf(m)]), moved: false }; return; }
    if (Math.hypot(lx, ly + h / 2 + 54) < 34) { E.drag = { mode: 'rot', o: cur, c: [cb.cx, cb.cy], a0: Math.atan2(y - cb.cy, x - cb.cx), r0: cur.rot || 0, moved: false }; return; } }
  const o = hit(x, y); const was = E.sel; E.sel = o ? o.id : null;
  if (o) E.drag = { mode: 'move', o, p0: [x, y], init: members(o).map(m => [m, m.x || 0, m.y || 0]), moved: false };
  if (was !== E.sel) { if (o) E.tab = 'prop'; renderRight(); } draw();
}
function move(e) {
  const d = E.drag; if (!d) return; const [x, y] = pt(e);
  if (d.mode === 'draw') { const es = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; for (const ce of es) { const [px, py] = pt(ce); const l = d.st.pts[d.st.pts.length - 1]; if (Math.hypot(px - (d.d.x || 0) - l[0], py - (d.d.y || 0) - l[1]) > 2.5) d.st.pts.push([px - (d.d.x || 0), py - (d.d.y || 0), ce.pointerType === 'pen' ? ce.pressure : 0.5]); } draw(); return; }
  if (!d.moved) { if (d.mode === 'move' && Math.hypot(x - d.p0[0], y - d.p0[1]) < 4) return; snap(); d.moved = true; }
  if (d.mode === 'move') for (const [m, x0, y0] of d.init) { m.x = x0 + x - d.p0[0]; m.y = y0 + y - d.p0[1]; }
  else if (d.mode === 'scale') { const f = Math.max(0.15, Math.hypot(x - d.c[0], y - d.c[1]) / d.d0); for (const [m, i] of d.init) applyScale(m, i, f, d.init.length > 1 ? d.c[0] : null, d.c[1]); }
  else if (d.mode === 'rot') { let a = d.r0 + (Math.atan2(y - d.c[1], x - d.c[0]) - d.a0) * 180 / Math.PI; if (e.shiftKey) a = Math.round(a / 15) * 15; d.o.rot = Math.round(a * 10) / 10; }
  draw();
}
function up() { const d = E.drag; E.drag = null; if (!d) return; if (d.mode === 'draw') { if (d.st.pts.length < 2) d.st.pts.push([d.st.pts[0][0] + 0.5, d.st.pts[0][1] + 0.5, 0.5]); changed(); renderLayersIfOpen(); } else if (d.moved) { changed(); if (E.tab === 'prop') renderRight(); } }
function onKey(e) {
  if (!cv || !document.body.contains(cv) || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return; const o = obj();
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(true); }
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && o) { e.preventDefault(); act('dup'); }
  else if ((e.key === 'Delete' || e.key === 'Backspace') && o) { e.preventDefault(); act('del'); }
  else if (e.key.startsWith('Arrow') && o) { e.preventDefault(); snapSoft(); const k = e.shiftKey ? 10 : 2; const dx = e.key === 'ArrowLeft' ? -k : e.key === 'ArrowRight' ? k : 0, dy = e.key === 'ArrowUp' ? -k : e.key === 'ArrowDown' ? k : 0; members(o).forEach(m => { m.x += dx; m.y += dy; }); changed(); }
}
function act(a, id = E.sel) {
  const os = cut().objects; const i = os.findIndex(o => o.id === id); if (i < 0) return; const o = os[i]; snap();
  if (a === 'del') { const ms = members(o); cut().objects = os.filter(m => !ms.includes(m)); E.sel = null; }
  else if (a === 'dup') { const ms = members(o); const g = uid('g'); const cp = ms.map(m => ({ ...clone(m), id: uid(m.type[0]), x: (m.x || 0) + 40, y: (m.y || 0) + 40, ...(m.group ? { group: g } : {}) })); os.splice(i + 1, 0, ...cp); E.sel = cp[ms.indexOf(o)].id; }
  else if (a === 'front' && i < os.length - 1) { os.splice(i, 1); os.splice(i + 1, 0, o); } else if (a === 'back' && i > 0) { os.splice(i, 1); os.splice(i - 1, 0, o); }
  else if (a === 'top') { os.splice(i, 1); os.push(o); } else if (a === 'bottom') { os.splice(i, 1); os.unshift(o); }
  else if (a === 'flip') { const ms = members(o); const cx = o.x; ms.forEach(m => { m.x = cx - (m.x - cx); m.flipX = !m.flipX; if (m.rot) m.rot = -m.rot; if (m.tail) m.tail.x = -m.tail.x; }); }
  else if (a === 'vis') o.visible = o.visible === false;
  else if (a === 'ungroup') members(o).forEach(m => delete m.group);
  resetDoodles(); renderRight(); changed();
}

// ---------- 오른쪽 패널 ----------
function tile(spec, label, inner, extra = '') { return `<div class="tile" draggable="true" data-spec='${esc(JSON.stringify(spec))}' title="클릭하거나 끌어다 놓으세요">${inner}<div>${esc(label)}</div>${extra}</div>`; }
function defThumbs(root) { $$('canvas[data-def]', root).forEach(c => { const d = DEFS[c.dataset.def]; c.width = 150; c.height = 110; const u = Math.min(120 / d.w, 84 / d.h); drawDef(c.getContext('2d'), c.dataset.def, { u, line: 4.5, seed: 7, pal: S.pal, ox: (150 - d.w * u) / 2, oy: (110 - d.h * u) / 2 }); }); }
function addPanel() {
  const t = E.addTab; const tabs = [['char', '캐릭터'], ['pose', '포즈'], ['prop', '소품'], ['sticker', '감정·효과'], ['bubble', '말풍선·글자'], ['asset', '에셋'], ['bg', '배경']];
  let h = `<div class="tabs" style="margin:0 0 6px">${tabs.map(([k, l]) => `<button class="btn sm ${t === k ? 'on' : ''}" data-at="${k}">${l}</button>`).join('')}</div>`;
  const who = `<label class="f"><span>누구</span><select id="adChar">${opt([['husband', '남편'], ['wife', '아내']], E.addChar)}</select></label>`;
  if (t === 'char') h += who + `<div class="pick">${S.catalog.expressions.map(x => tile({ kind: 'char', char: E.addChar, expr: x.id }, x.label, '')).join('')}</div><p class="note">표정은 넣은 뒤 ‘속성’에서 언제든 바꿀 수 있어요.</p>`;
  else if (t === 'pose') { const q = (id, c) => buildPose(id, { char: c })?.quality; const QL = { master: ['master', '마스터'], auto: ['auto', '조합'], approx: ['approx', '근사'] };
    h += who + `<label class="f"><input type="checkbox" id="adCompose" ${E.addCompose ? 'checked' : ''}><span style="min-width:0">마스터 완성 포즈 대신 조합으로</span></label>` + ['basic', 'daily', 'couple'].map(k => `<h3 style="margin:8px 0 4px;font-size:18px">${{ basic: '기본', daily: '생활', couple: '부부' }[k]}</h3><div class="pick">${S.catalog.poses.filter(p => p.kind === k).map(p => { const ql = QL[q(p.id, E.addChar)] || QL.auto; return tile({ kind: 'pose', pose: p.id, char: E.addChar, lead: E.addChar, compose: E.addCompose }, p.label, '', badge(ql[0], ql[1])); }).join('')}</div>`).join(''); }
  else if (t === 'prop' || t === 'sticker') h += `<div class="pick">${Object.entries(DEFS).filter(([, d]) => d.kind === t && !d.part).map(([id, d]) => tile({ kind: t, def: id }, d.label, `<canvas data-def="${id}"></canvas>`)).join('')}</div>`;
  else if (t === 'bubble') h += `<div class="pick">${[['round', '둥근 말풍선'], ['box', '설명 상자'], ['shout', '외침'], ['cloud', '생각']].map(([s, l]) => tile({ kind: 'bubble', shape: s }, l, '')).join('')}${tile({ kind: 'text' }, '손글씨 글자', '')}${['두근', '흥!', '털썩', '냠냠', '쿨쿨', '깜짝!', '하하', '꼬옥'].map(x => tile({ kind: 'sfx', text: x }, `효과음 “${x}”`, '')).join('')}</div>`;
  else if (t === 'asset') { const cat = E.assetCat || 'pose'; const list = Object.values(S.library).filter(a => a.status !== 'rejected' && a.category === cat);
    h += `<label class="f"><span>종류</span><select id="adCat">${opt([['pose', '캐릭터 포즈'], ['effect', '효과'], ['prop', '소품'], ['text', '글자'], ['background', '배경']], cat)}</select></label><div class="pick">${list.map(a => tile({ kind: 'asset', asset: a.id }, a.label, `<img src="${assetUrl(a.id)}" loading="lazy">`, badge(a.status))).join('') || '<p class="sub">이 종류의 에셋이 없어요.</p>'}</div>`; }
  else if (t === 'bg') h += `<label class="f"><span>배경</span><select id="adBg">${opt(S.catalog.backgrounds.map(b => [b.id, b.label]), cut().bgPreset || 'plain')}</select></label><label class="f"><span>종이 색</span><input type="color" id="adPaper" value="${cut().bg || S.pal.paper}"><button class="btn sm" id="adPaperReset">기본</button></label><p class="note">배경은 창문·액자·바닥선 같은 최소한의 손그림 소품으로만 구성돼요. 넣은 뒤 하나씩 옮기거나 지울 수 있어요.</p>`;
  return h;
}
function propPanel() {
  const o = obj(); if (!o) return `<p class="sub">캔버스에서 물체를 클릭해 선택하세요.<br>끌어서 이동 · <b style="color:#fb8e7b">분홍 점</b> 크기 · <b style="color:#3f9bc3">파란 점</b> 회전</p>`;
  const r = (k, label, min, max, step, val, suffix = '') => `<label class="f"><span>${label}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${val}" style="flex:1"><em data-v="${k}" style="min-width:38px;font-style:normal">${Math.round(val * 10) / 10}${suffix}</em></label>`;
  let h = `<h3 style="margin:0">${esc(TYPE_LABEL[o.type])}</h3><div class="sub" style="margin:0">${esc(objLabel(o))}</div>`;
  if (o.type === 'char') {
    const arm = (s) => { const a = o.arms?.[s]; const k = !a || a === 'orig' ? 'orig' : (a.preset || 'fwd'); return `<label class="f"><span>${s === 'R' ? '앞쪽 팔' : '뒤쪽 팔'}</span><select data-arm="${s}">${opt(ARM_LABEL, k)}</select></label>`; };
    const hold = o.arms?.R?.hold?.def || '';
    h += `<label class="f"><span>캐릭터</span><select data-k="char">${opt([['husband', '남편'], ['wife', '아내']], o.char)}</select></label>
      <label class="f"><span>표정</span><select data-k="expr">${opt(S.catalog.expressions.map(x => [x.id, x.label]), o.expr)}</select></label>${r('intensity', '표정 강도', 0, 100, 5, o.intensity ?? 65)}
      <label class="f"><span>시점</span><select data-view>${opt([['r45', '오른쪽 45° (마스터 기준)'], ['l45', '왼쪽 45° (좌우 반전·자동)'], ['back', '뒷모습 (자동 추정)']], o.view === 'back' ? 'back' : o.flipX ? 'l45' : 'r45')}</select></label>
      ${o.view === 'back' || (o.flipX && o.char === 'wife') ? `<p class="note">${o.view === 'back' ? '뒷모습은 자동 추정이에요(승인된 그림 아님).' : '좌우 반전하면 리본 위치가 반대가 돼요(비대칭 부품).'}</p>` : ''}
      ${arm('R')}${arm('L')}<label class="f"><span>손에 든 것</span><select data-hold><option value="">없음</option>${opt(Object.entries(DEFS).filter(([, d]) => d.kind === 'prop' && !d.part && d.w <= 240).map(([id, d]) => [id, d.label]), hold)}</select></label>
      ${r('variation', '손그림 변형', 0, 100, 5, o.variation || 0)}<label class="f"><span>손그림 효과</span><input type="checkbox" data-hd ${o.hd === false ? '' : 'checked'}></label>`;
  }
  if (o.type === 'image') h += r('variation', '손그림 변형', 0, 100, 5, o.variation || 0);
  if (o.type === 'prop' || o.type === 'sticker') h += `<label class="f"><span>모양</span><select data-k="def">${opt(Object.entries(DEFS).filter(([, d]) => d.kind === o.type).map(([id, d]) => [id, d.label]), o.def)}</select></label>`;
  if (o.type === 'bubble' || o.type === 'text') {
    h += `<textarea data-k="text" rows="2">${esc(o.text || '')}</textarea>${o.draft ? `<p class="note">자동 추정 대사예요. 실제로 한 말로 고친 뒤 <button class="btn sm" data-undraft>확정</button></p>` : ''}
      <label class="f"><span>글씨체</span><select data-k="font">${opt(FONTS, o.font || S.style?.handwriting?.font || 'Gaegu')}</select></label>${r('fontSize', '글자 크기', 16, 160, 2, Math.round(o.fontSize || 46))}
      <label class="f"><span>글자 색</span><input type="color" data-k="color" value="${o.color || S.pal.outline}"></label>`;
    if (o.type === 'bubble') h += `<label class="f"><span>모양</span><select data-k="shape">${opt([['round', '둥근'], ['box', '상자'], ['shout', '외침'], ['cloud', '생각']], o.shape)}</select></label>${r('w', '가로', 120, 1040, 10, Math.round(o.w))}${r('h', '세로', 70, 700, 10, Math.round(o.h))}
      ${o.shape !== 'box' ? `<label class="f"><span>꼬리</span><input type="checkbox" data-tail ${o.tail ? 'checked' : ''}> ${o.tail ? `<input type="range" data-tailx min="-1" max="1" step="0.05" value="${(o.tail.x / (o.w * 0.4)).toFixed(2)}" style="flex:1"><select data-taily>${opt([['1', '아래'], ['-1', '위']], o.tail.y > 0 ? '1' : '-1')}</select>` : ''}</label>` : ''}`;
    else h += `<label class="f"><span>흰 테두리</span><input type="checkbox" data-outline ${o.outline ? 'checked' : ''}></label><label class="f"><span>효과음</span><select data-k="sfxKind"><option value="">소리 없음</option>${opt((S.env.sfxKinds || []).map(k => [k, k]), o.sfx ? o.sfxKind : '')}</select></label>`;
  }
  if (o.type === 'doodle') h += `<div class="sub">${o.strokes.length}획</div><button class="btn sm danger" data-cleardoodle>낙서 모두 지우기</button>`;
  if (o.type !== 'doodle') h += r('_size', '크기', 20, 300, 1, 100, '%');
  h += r('rot', '회전', -180, 180, 1, o.rot || 0, '°') + r('opacity', '투명도', 0.1, 1, 0.05, o.opacity ?? 1);
  const pl = animPlan(cut()).get(o.id) || {};
  h += `<details><summary>릴스 움직임</summary><label class="f"><span>등장</span><select data-anim="in">${opt([['none', '처음부터'], ['pop', '뿅'], ['fade', '서서히'], ['slide', '옆에서']], pl.in || 'none')}</select></label>
    <label class="f"><span>움직임</span><select data-anim="motion">${opt([['none', '없음'], ['breathe', '숨쉬기'], ['bob', '까딱'], ['float', '둥실'], ['wiggle', '흔들'], ['shake', '부르르'], ['walk', '걷기']], pl.motion || 'none')}</select></label>
    <label class="f"><span>등장 시각</span><input type="number" data-anim="at" min="0" max="10" step="0.1" value="${(pl.at || 0).toFixed(1)}" style="width:80px">초</label></details>`;
  h += `<div class="row" style="gap:4px;margin-top:6px"><button class="btn sm" data-act="flip">좌우 뒤집기</button><button class="btn sm" data-act="dup">복제</button><button class="btn sm" data-act="front">앞으로</button><button class="btn sm" data-act="back">뒤로</button><button class="btn sm" data-act="top">맨 앞</button><button class="btn sm" data-act="bottom">맨 뒤</button>${o.group && o.group !== 'bg' ? '<button class="btn sm" data-act="ungroup">묶음 풀기</button>' : ''}<button class="btn sm danger" data-act="del">삭제</button></div>`;
  if (o.group && o.group !== 'bg') h += `<label class="f" style="margin-top:4px"><input type="checkbox" id="edGroup" ${E.groupMove ? 'checked' : ''}><span style="min-width:0">포즈 묶음 함께 움직이기</span></label>`;
  return h;
}
function layerPanel() { return `<div class="layers">${[...cut().objects].reverse().map(o => `<div class="l ${o.id === E.sel ? 'on' : ''}" data-id="${o.id}"><button class="btn sm" data-lv="${o.id}" title="보이기/숨기기">${o.visible === false ? '○' : '●'}</button><span class="n">${esc(objLabel(o))}</span><button class="btn sm" data-lu="${o.id}">↑</button><button class="btn sm" data-ld="${o.id}">↓</button></div>`).join('') || '<p class="sub">비어 있어요</p>'}</div><p class="sub">위에 있을수록 앞에 그려져요.</p>`; }
function cutPanel() { const c = cut(); return `<label class="f"><span>길이(릴스)</span><input type="number" id="cDur" min="1" max="10" step="0.1" value="${c.duration || 3}" style="width:80px">초</label><label class="f"><span>자막</span></label><textarea id="cCap" rows="2">${esc(c.caption || '')}</textarea>
  <label class="f"><span>규격</span><b>${esc(FORMATS[E.pj.format]?.[2] || E.pj.format)}</b></label>${c.auto?.skippedDialogue?.length ? `<p class="note">넣지 않은 추정 대사: ${c.auto.skippedDialogue.map(d => `“${esc(d.text)}”`).join(', ')}<br>실제로 한 말이면 말풍선을 추가해 직접 적어 주세요.</p>` : ''}${c.auto?.notes?.length ? `<p class="note">자동 조합 포즈: ${c.auto.notes.map(n => `${esc(S.catalog.poses.find(p => p.id === n.pose)?.label || n.pose)}(${n.quality === 'approx' ? '근사' : '조합'})`).join(', ')}</p>` : ''}`; }
function renderLayersIfOpen() { if (E.tab === 'layer') renderRight(); }
export function renderRight() {
  const el = $('#edRight'); if (!el) return; const tabs = [['add', '추가'], ['prop', '속성'], ['layer', '레이어'], ['cut', '컷']];
  el.innerHTML = `<div class="tabs" style="margin:0">${tabs.map(([k, l]) => `<button class="btn ${E.tab === k ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div><div class="card">${E.tab === 'add' ? addPanel() : E.tab === 'prop' ? propPanel() : E.tab === 'layer' ? layerPanel() : cutPanel()}</div>`;
  $$('[data-tab]', el).forEach(b => b.onclick = () => { E.tab = b.dataset.tab; renderRight(); });
  $$('[data-at]', el).forEach(b => b.onclick = () => { E.addTab = b.dataset.at; renderRight(); });
  defThumbs(el);
  $$('.tile[data-spec]', el).forEach(t => { t.onclick = () => addSpec(JSON.parse(t.dataset.spec)); t.ondragstart = (e) => e.dataTransfer.setData('text/plain', t.dataset.spec); });
  const on = (sel, ev, fn) => $$(sel, el).forEach(n => n.addEventListener(ev, (e) => fn(n, e)));
  on('#adChar', 'change', n => { E.addChar = n.value; renderRight(); }); on('#adCompose', 'change', n => { E.addCompose = n.checked; renderRight(); }); on('#adCat', 'change', n => { E.assetCat = n.value; renderRight(); });
  on('#adBg', 'change', n => setBg(n.value)); on('#adPaper', 'input', n => { snapSoft(); cut().bg = n.value; changed(); }); on('#adPaperReset', 'click', () => { snap(); cut().bg = null; changed(); renderRight(); });
  on('#cDur', 'change', n => { snap(); cut().duration = Math.max(1, Math.min(10, +n.value || 3)); changed(); }); on('#cCap', 'input', n => { snapSoft(); cut().caption = n.value; changed(); });
  on('#edGroup', 'change', n => { E.groupMove = n.checked; });
  const o = obj(); if (!o) { bindLayers(el); return; }
  const base = sizeOf(o); const grp = members(o).map(m => [m, sizeOf(m)]);
  on('[data-k]', 'input', (n) => { snapSoft(); const k = n.dataset.k; let v = n.type === 'range' || n.type === 'number' ? +n.value : n.value;
    if (k === '_size') { const f = v / 100; for (const [m, i] of grp) applyScale(m, i, f, grp.length > 1 ? base.x : null, base.y); }
    else if (k === 'sfxKind') { o.sfx = !!v; o.sfxKind = v || undefined; } else o[k] = v;
    const ev = $(`[data-v="${k}"]`, el); if (ev) ev.textContent = (Math.round(v * 10) / 10) + (k === 'rot' ? '°' : k === '_size' ? '%' : '');
    changed(); if (['char', 'shape', 'def'].includes(k)) renderRight(); });
  on('[data-view]', 'change', n => { snap(); o.view = n.value === 'back' ? 'back' : undefined; o.flipX = n.value === 'l45'; changed(); renderRight(); });
  on('[data-arm]', 'change', n => { snap(); o.arms = { ...(o.arms || {}) }; const s = n.dataset.arm; const p = ARMS[n.value]; if (!p) delete o.arms[s]; else { let a = { ...p, base: s, preset: n.value }; if (s === 'L') a.ang = 180 - a.ang; if (s === 'R' && o.arms.R?.hold) a.hold = o.arms.R.hold; o.arms[s] = a; } if (!Object.keys(o.arms).length) delete o.arms; changed(); });
  on('[data-hold]', 'change', n => { snap(); o.arms = { ...(o.arms || {}) }; if (!n.value) { if (o.arms.R) delete o.arms.R.hold; } else { if (!o.arms.R || o.arms.R === 'orig') o.arms.R = { ...ARMS.fwd, base: 'R', preset: 'fwd' }; const d = DEFS[n.value]; o.arms.R.hold = { def: n.value, size: Math.max(120, Math.min(360, d.w * 2)), front: true }; } changed(); renderRight(); });
  on('[data-hd]', 'change', n => { snap(); o.hd = n.checked ? undefined : false; changed(); });
  on('[data-undraft]', 'click', () => { snap(); delete o.draft; changed(); renderRight(); });
  on('[data-tail]', 'change', n => { snap(); if (n.checked) o.tail = { x: 0, y: o.h / 2 + 62 }; else delete o.tail; changed(); renderRight(); });
  on('[data-tailx]', 'input', n => { snapSoft(); o.tail.x = +n.value * o.w * 0.4; changed(); }); on('[data-taily]', 'change', n => { snap(); o.tail.y = +n.value * (o.h / 2 + 62); changed(); });
  on('[data-outline]', 'change', n => { snap(); o.outline = n.checked ? '#fffdf8' : null; changed(); });
  on('[data-cleardoodle]', 'click', async () => { if (await confirmBox('이 낙서 레이어의 선을 모두 지울까요? (실행 취소로 되돌릴 수 있어요)')) { snap(); o.strokes = []; resetDoodles(); changed(); renderRight(); } });
  on('[data-anim]', 'change', n => { snap(); o.anim = { ...(o.anim || {}) }; o.anim[n.dataset.anim] = n.dataset.anim === 'at' ? +n.value : n.value; changed(); });
  on('[data-act]', 'click', n => act(n.dataset.act));
  bindLayers(el);
}
function bindLayers(el) {
  $$('.layers .l', el).forEach(n => n.onclick = (e) => { if (e.target.tagName === 'BUTTON') return; E.sel = n.dataset.id; E.tool = 'select'; syncTools(); renderRight(); draw(); });
  $$('[data-lv]', el).forEach(n => n.onclick = () => act('vis', n.dataset.lv)); $$('[data-lu]', el).forEach(n => n.onclick = () => act('front', n.dataset.lu)); $$('[data-ld]', el).forEach(n => n.onclick = () => act('back', n.dataset.ld));
}
function syncTools() { $$('#ed [data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === E.tool)); if (cv) cv.style.cursor = E.tool === 'select' ? 'default' : 'crosshair'; const ps = $('#edPen'); if (ps) ps.value = E.tool === 'eraser' ? E.pen.eraser : E.pen.size; }

// ---------- 진입 ----------
export async function openProject(id) { const r = await api(`/api/projects/${id}`); E.pj = r.project; E.pj.reels ??= defaultReels(E.pj.name); E.ci = 0; E.sel = null; E.undo = []; E.redo = []; resetDoodles(); localStorage.setItem('ct.project', id); return E.pj; }
export async function useProject(pj) { E.pj = pj; E.ci = 0; E.sel = null; E.undo = []; E.redo = []; resetDoodles(); localStorage.setItem('ct.project', pj.id); await save(true); return pj; }
export async function ensureProject() { if (E.pj) return E.pj; const id = localStorage.getItem('ct.project'); if (id) { try { return await openProject(id); } catch (e) { /* 지워진 프로젝트 */ } } return null; }

export async function mountEditor(root) {
  await ensureProject();
  if (!E.pj) { root.innerHTML = `<h2>만화 편집</h2><p class="sub">열려 있는 프로젝트가 없어요.</p><div class="row"><button class="btn pri" id="edNew">빈 만화 새로 만들기</button><a class="btn" href="#story">이야기로 시작하기</a><a class="btn" href="#projects">프로젝트 열기</a></div>`; $('#edNew').onclick = async () => { await useProject(newProject()); mountEditor(root); }; return; }
  await fontsReady();
  root.innerHTML = `<div id="ed"><div class="cuts" id="edCuts"></div><div class="mid"><div class="tools">
      <input type="text" id="edName" value="${esc(E.pj.name)}" style="width:170px" title="프로젝트 이름">
      <button class="btn sm" data-tool="select" title="선택·이동">선택</button><button class="btn sm" data-tool="pencil" title="연필로 직접 그리기">연필</button><button class="btn sm" data-tool="eraser" title="낙서만 지워요(캐릭터는 안 지워짐)">지우개</button>
      <input type="range" id="edPen" min="3" max="80" value="${E.pen.size}" style="width:80px" title="굵기"><input type="color" id="edColor" value="${E.pen.color}" title="연필 색">
      <button class="btn sm" id="edUndo" title="Ctrl+Z">↶ 취소</button><button class="btn sm" id="edRedo" title="Ctrl+Y">↷ 다시</button><button class="btn sm pri" id="edSave" title="Ctrl+S">저장</button>
      <span id="edStatus" class="sub" style="margin:0;font-size:15px"></span></div>
    <div class="stage" id="edStage"><canvas id="edCv"></canvas></div></div><div class="right" id="edRight"></div></div>`;
  cv = $('#edCv'); ctx = cv.getContext('2d'); const [W, H] = cutSize(E.pj); cv.width = W; cv.height = H; fit();
  cv.onpointerdown = down; cv.onpointermove = move; cv.onpointerup = up; cv.onpointercancel = up;
  cv.ondragover = (e) => e.preventDefault(); cv.ondrop = (e) => { e.preventDefault(); try { const [x, y] = pt(e); addSpec(JSON.parse(e.dataTransfer.getData('text/plain')), x, y); } catch (err) { /* 다른 것을 끌어온 경우 */ } };
  $$('#ed [data-tool]').forEach(b => b.onclick = () => { E.tool = b.dataset.tool; syncTools(); draw(); });
  $('#edPen').oninput = (e) => { if (E.tool === 'eraser') E.pen.eraser = +e.target.value; else E.pen.size = +e.target.value; }; $('#edColor').oninput = (e) => { E.pen.color = e.target.value; };
  $('#edUndo').onclick = undo; $('#edRedo').onclick = redo; $('#edSave').onclick = () => save(true).then(() => toast('저장했어요'));
  $('#edName').onchange = (e) => { E.pj.name = e.target.value || '이름 없는 만화'; changed(); };
  keyH = onKey; document.addEventListener('keydown', keyH); const ro = new ResizeObserver(fit); ro.observe($('#edStage')); offImg = onImageLoad(() => { draw(); clearTimeout(thumbTimer); thumbTimer = setTimeout(() => E.pj && E.pj.cuts.forEach((_, i) => drawThumb(i)), 300); });
  syncTools(); renderCuts(); renderRight(); draw(); setStatus(E.saved ? `저장됨 ${String(E.saved).slice(11, 19)}` : '');
  return () => { document.removeEventListener('keydown', keyH); ro.disconnect(); offImg?.(); if (saveTimer) { clearTimeout(saveTimer); save(false); } cv = null; };
}
void isCouple; void EXPR;
