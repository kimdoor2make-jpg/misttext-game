// 여러 화면이 함께 쓰는 그리기 도우미: 표정/포즈 미리보기, 조합 에셋 등록, 직접 수정 창.
import { $, $$, esc, toast, modal, badge } from './ui.js';
import { S, api, form, refresh, canvasBlob, assetUrl, imgReady, onImageLoad } from './store.js';
import { renderChar } from './rig.js';
import { renderCut, renderCutReady, getStrokeOutline } from './render.js';
import { buildPose, isCouple } from './poses.js';
import { paint, HD } from './hd.js';

export const exprLabel = (id) => S.catalog.expressions.find(e => e.id === id)?.label || id;
export const poseLabel = (id) => S.catalog.poses.find(e => e.id === id)?.label || id;
export const charName = (id) => ({ husband: '남편', wife: '아내' }[id] || id);
export const VIEW_SRC = { master: ['master', '마스터 기준'], user_approved: ['approved', '사용자 승인'], auto_flip: ['auto', '자동(좌우 반전)'], auto_estimate: ['approx', '자동 추정'], user: ['provisional', '가져온 그림'], missing: ['missing', '없음(미완성)'] };
export const QUALITY = { master: ['master', '마스터 그대로'], auto: ['auto', '부품 조합'], approx: ['approx', '근사(완성형 권장)'] };

// 캐릭터 한 명을 캔버스에 맞춰 그린다. 반환: 아직 이미지가 덜 왔으면 false
export function drawExpr(cv, o, { pad = 0.16 } = {}) {
  const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, cv.width, cv.height); const r = renderChar({ id: 'pv', ...o }, cv.height * 0.72); if (!r) return true;
  const sw = r.bw * (1 + pad * 2.6), sh = r.bh * (1 + pad * 2.4); const k = Math.min(cv.width / sw, cv.height / sh);
  ctx.save(); ctx.translate(cv.width / 2, cv.height / 2 + r.bh * 0.06 * k); if (o.flipX) ctx.scale(-1, 1); ctx.drawImage(r.canvas, -r.ax * k, -r.ay * k, r.canvas.width * k, r.canvas.height * k); ctx.restore();
  return r.ready;
}
// 포즈(물체 묶음)를 정사각 캔버스에 그린다.
export function drawPose(cv, id, opts = {}, { transparent = true } = {}) {
  const n = cv.width; const r = buildPose(id, { ...opts, at: [n / 2, n / 2], scale: n / 1000, group: 'pv' }); if (!r) return { ready: true };
  r.objects.forEach((o, i) => { o.id = `pv_${id}_${i}`; o.seed = 1000 + i * 7; });
  const pending = renderCut(cv.getContext('2d'), { size: [n, n] }, { objects: r.objects, duration: 3 }, { transparent });
  if (transparent && pending === 0) { /* 투명 배경 */ }
  return { ready: pending === 0, quality: r.quality, usesFlip: r.usesFlip, objects: r.objects };
}
// 화면에 있는 미리보기 캔버스들을 이미지가 도착할 때마다 다시 그린다. 반환값을 호출하면 해제.
export function liveCanvases(root, drawOne) {
  let t = 0; const run = () => { $$('canvas[data-live]', root).forEach(c => { if (c.clientWidth || c.width) drawOne(c); }); };
  const off = onImageLoad(() => { clearTimeout(t); t = setTimeout(run, 120); }); run(); return () => { off(); clearTimeout(t); };
}
export async function registerComposed(kind, spec) {     // kind: 'expr' | 'pose'
  const n = 1400; const cv = document.createElement('canvas'); cv.width = n; cv.height = n; let meta;
  if (kind === 'expr') {
    for (let i = 0; i < 80 && !drawExpr(cv, { char: spec.char, expr: spec.expr, intensity: spec.intensity }); i++) await new Promise(r => setTimeout(r, 60));
    meta = { id: `${spec.char}_expr_${spec.expr}`, label: `${charName(spec.char)} ${exprLabel(spec.expr)}`, chars: [spec.char], pose: ['stand'], expr: [spec.expr], view: 'r45', viewSource: 'master', fullBody: true, tags: ['expression'], recipe: { kind, ...spec } };
  } else {
    const r = buildPose(spec.pose, { char: spec.char, lead: spec.lead, compose: spec.compose, at: [n / 2, n / 2], scale: n / 1000, group: 'pv' }); r.objects.forEach((o, i) => { o.id = `reg_${spec.pose}_${i}`; o.seed = 1000 + i * 7; });
    await renderCutReady(cv.getContext('2d'), { size: [n, n] }, { objects: r.objects.filter(o => !(o.type === 'sticker' && o.def === 'shadow')), duration: 3 }, { transparent: true });
    const couple = isCouple(spec.pose); const chars = couple ? ['husband', 'wife'] : [spec.char];
    meta = { id: `${couple ? 'couple' : spec.char}_pose_${spec.pose}`, label: `${couple ? '부부' : charName(spec.char)} ${poseLabel(spec.pose)}`, chars, pose: [spec.pose], expr: [], view: 'r45', viewSource: r.usesFlip ? 'auto_flip' : 'master', fullBody: !couple, tags: ['pose', r.quality], recipe: { kind, ...spec, quality: r.quality } };
  }
  const res = await api('/api/assets/composed', { form: form({ image: await canvasBlob(cv), meta }) }); S.library[res.asset.id] = res.asset; S.counts = res.counts; return res.asset;
}

// 직접 수정 창: 에셋 위에 연필로 덧그리거나 지우개로 지운다. 원본은 그대로 두고 사본(임시)·새 버전으로 저장.
export function openDrawModal(aid, onSaved) {
  const a = S.library[aid]; if (!a) return;
  modal(`<h3 style="margin:0">직접 수정 — ${esc(a.label)}</h3><p class="sub" style="margin:0 0 6px">${a.source === 'master' ? '마스터 기준 에셋은 덮어쓰지 않고 <b>수정본(임시)</b>으로 따로 저장돼요.' : '저장하면 새 버전이 되고 이전 버전은 남아 있어요.'} 수정 기록은 ‘그림체 설정 → 내 수정 습관’에 쌓입니다.</p>
    <div class="row"><div><canvas id="dmCv" style="max-width:560px;max-height:62vh;background:var(--paper);border:2px solid var(--line);border-radius:12px;touch-action:none;cursor:crosshair"></canvas></div>
    <div class="col" style="min-width:230px"><div class="row"><button class="btn sm on" data-t="pencil">연필</button><button class="btn sm" data-t="eraser">지우개</button><button class="btn sm" id="dmUndo">↶ 취소</button></div>
      <label class="f"><span>굵기</span><input type="range" id="dmSize" min="4" max="90" value="${Math.round((a.analysis?.lineWidth?.median || 26))}"></label><label class="f"><span>색</span><input type="color" id="dmColor" value="${S.pal.outline}"></label>
      <div class="row">${[S.pal.outline, ...(a.analysis?.palette || []).slice(0, 5).map(p => p.hex)].map(c => `<button class="btn sm" data-c="${c}" style="background:${c};width:30px;height:30px;padding:0" title="${c}"></button>`).join('')}</div>
      <label class="f"><span>수정 이유</span></label><textarea id="dmWhy" rows="2" placeholder="예: 입을 조금 더 크게, 선을 덜 매끈하게"></textarea>
      <div class="row" style="justify-content:flex-end"><button class="btn" id="dmCancel">닫기</button><button class="btn pri" id="dmSave">저장</button></div></div></div>`, async (el, close) => {
    const cv = $('#dmCv', el), ctx = cv.getContext('2d'); const im = await imgReady(assetUrl(aid)); cv.width = im.width; cv.height = im.height; let tool = 'pencil', strokes = [], cur = null;
    const redraw = () => { ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(im, 0, 0); strokes.forEach((st, i) => { if (st.erase) { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fill(getStrokeOutline(st)); ctx.restore(); } else paint(ctx, (s) => { s.fillStyle = st.color; s.fill(getStrokeOutline(st)); }, { grain: HD.style.line.pencilGrain * HD.intensity * 0.9, seed: st.seed + i }); }); };
    const pt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height, e.pointerType === 'pen' ? e.pressure : 0.5]; };
    cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); cur = { pts: [pt(e)], size: +$('#dmSize', el).value * (tool === 'eraser' ? 1.6 : 1), color: $('#dmColor', el).value, erase: tool === 'eraser' || undefined, seed: (Math.random() * 1e5) | 0 }; strokes.push(cur); };
    cv.onpointermove = (e) => { if (!cur) return; cur.pts.push(pt(e)); redraw(); }; cv.onpointerup = () => { if (cur && cur.pts.length < 2) cur.pts.push([cur.pts[0][0] + 1, cur.pts[0][1] + 1, 0.5]); cur = null; redraw(); };
    $$('[data-t]', el).forEach(b => b.onclick = () => { tool = b.dataset.t; $$('[data-t]', el).forEach(x => x.classList.toggle('on', x === b)); });
    $$('[data-c]', el).forEach(b => b.onclick = () => { $('#dmColor', el).value = b.dataset.c; });
    $('#dmUndo', el).onclick = () => { strokes.pop(); redraw(); }; $('#dmCancel', el).onclick = close;
    $('#dmSave', el).onclick = async () => { if (!strokes.length) { toast('수정한 내용이 없어요'); return; } redraw();
      try { const r = await api(`/api/assets/${aid}/edit`, { form: form({ image: await canvasBlob(cv), meta: { reason: $('#dmWhy', el).value, strokes: strokes.filter(x => !x.erase).map(x => ({ size: x.size, pressure: x.pts.map(p => p[2]) })) } }) }); await refresh(); toast(`저장했어요: ${r.asset.label}`); close(); onSaved?.(r.asset, r.record); } catch (e) { toast('저장 실패: ' + e.message); } };
    redraw();
  });
}
export function qcTable(rep) {
  const ST = { pass: '통과', warn: '주의', fail: '차이 큼', info: '참고' };
  return `<table class="t"><tr><th>항목</th><th>결과</th><th>측정</th><th>기준</th><th>설명</th></tr>${rep.checks.map(c => `<tr><td>${esc(c.label || c.id)}</td><td class="st-${c.status}"><b>${ST[c.status] || c.status}</b></td><td>${esc(c.value ?? '')}</td><td>${esc(c.ref ?? '')}</td><td>${esc(c.detail || '')}</td></tr>`).join('')}</table>
  <p class="note">검수는 참고용이에요. 최종 판단은 사용자가 하며, 점수를 올리려고 기준을 낮추지 않습니다. (통과 ${rep.counts?.pass ?? 0} · 주의 ${rep.counts?.warn ?? 0} · 차이 큼 ${rep.counts?.fail ?? 0})</p>`;
}
void badge;
