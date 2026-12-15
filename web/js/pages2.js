// 화면: 배경 및 소품 · 그림체 설정 · 손그림 편집기 · 스토리 제작 · 결과 검수 · 내보내기 · 프로젝트 관리
import { $, $$, esc, toast, modal, confirmBox, badge, opt, download, STATUS } from './ui.js';
import { S, api, form, refresh, assetUrl, variationUrl, canvasBlob, clone, imgReady } from './store.js';
import { HD, shape, rrect } from './hd.js';
import { DEFS, drawDef } from './shapes.js';
import { renderCut, renderCutReady, cutToCanvas, cutSize, clearRenderCache, FORMATS, FONTS, fontsReady, drawHandText } from './render.js';
import { clearRigCache } from './rig.js';
import { buildPose, isCouple } from './poses.js';
import { bgObjects, sceneToCut, storyToProject, convertFormat, newProject, LAYOUT } from './layout.js';
import { E, ensureProject, useProject, openProject, save } from './editor.js';
import { liveCanvases, openDrawModal, qcTable, exprLabel, poseLabel, charName, QUALITY } from './common.js';

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const getPath = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const setPath = (o, p, v) => { const ks = p.split('.'); let a = o; ks.slice(0, -1).forEach(k => { a[k] ??= {}; a = a[k]; }); a[ks[ks.length - 1]] = v; };
const restyle = () => { HD.setStyle(S.style); clearRenderCache(); clearRigCache(); };

// ---------- 배경 및 소품 라이브러리 ----------
export async function pageProps(root) {
  const sec = (title, kind) => `<h3>${title}</h3><div class="grid" style="--cell:130px;--th:96px">${Object.entries(DEFS).filter(([, d]) => d.kind === kind && !d.part).map(([id, d]) => `<div class="tile"><canvas data-def="${id}" width="220" height="170"></canvas><div>${esc(d.label)}</div></div>`).join('')}</div>`;
  const fx = Object.values(S.library).filter(a => ['effect', 'text', 'prop', 'background'].includes(a.category));
  root.innerHTML = `<h2>배경 및 소품 라이브러리</h2><p class="sub">소품과 감정 기호는 캐릭터와 같은 선·색·색연필 결로 그때그때 그려집니다(벡터 손그림 엔진). 만화 편집의 ‘추가’ 탭에서 끌어다 쓰세요.</p>
  <h3>배경 프리셋</h3><div class="grid" style="--cell:210px;--th:250px">${S.catalog.backgrounds.map(b => `<div class="tile"><canvas data-bg="${b.id}" width="432" height="540" style="height:250px"></canvas><div>${esc(b.label)}</div></div>`).join('')}</div>
  ${sec('소품', 'prop')}${sec('감정·효과 기호', 'sticker')}
  <h3>마스터에서 가져온 효과·글자</h3><div class="grid" style="--cell:130px;--th:96px">${fx.map(a => `<div class="tile"><img src="${assetUrl(a.id)}"><div>${esc(a.label)}</div>${badge(a.status)}</div>`).join('')}</div>`;
  $$('canvas[data-def]', root).forEach(c => { const d = DEFS[c.dataset.def]; const u = Math.min(180 / d.w, 130 / d.h); drawDef(c.getContext('2d'), c.dataset.def, { u, line: 6, seed: 7, pal: S.pal, ox: (220 - d.w * u) / 2, oy: (170 - d.h * u) / 2 }); });
  $$('canvas[data-bg]', root).forEach(c => { const objs = bgObjects(c.dataset.bg, '1080x1350').map((o, i) => ({ ...o, id: 'bgp' + c.dataset.bg + i, seed: 50 + i })); renderCut(c.getContext('2d'), { format: '1080x1350' }, { objects: objs }, { scale: 0.4 }); });
}

// ---------- 그림체 설정 (Style DNA) ----------
const STYLE_CTL = [
  ['전체', [['render.intensity', '손그림 강도(전체)', 0, 1.2, 0.05, 0.75]]],
  ['연필 선', [['line.irregularity', '선의 삐뚤함', 0, 1, 0.05], ['line.tremor', '손떨림', 0, 1, 0.05], ['line.pressureVariation', '필압 변화', 0, 0.6, 0.02], ['line.taper', '선 끝 가늘어짐', 0, 1, 0.05], ['line.gapChance', '선 끊김', 0, 0.3, 0.01], ['line.overshoot', '선 겹침·삐져나옴', 0, 1, 0.05], ['line.pencilGrain', '연필 입자', 0, 0.8, 0.02]]],
  ['색연필 채색', [['coloring.crayonGrain', '색연필 결', 0, 0.8, 0.02], ['coloring.strokeDirectionDeg', '칠하는 방향(도)', -90, 90, 1], ['coloring.directionJitterDeg', '방향 흔들림(도)', 0, 45, 1], ['coloring.paperGap', '덜 칠해진 틈', 0, 0.3, 0.01], ['coloring.edgeMiss', '테두리 근처 빈 곳', 0, 1, 0.05]]],
  ['종이·소품', [['paper.textureStrength', '종이 질감', 0, 0.4, 0.01], ['props.lineScale', '소품 선 굵기 비율', 0.4, 1.2, 0.05], ['bubble.lineScale', '말풍선 선 굵기 비율', 0.4, 1.2, 0.05]]],
  ['손글씨', [['handwriting.sizeJitter', '글자 크기 흔들림', 0, 0.2, 0.01], ['handwriting.baselineJitter', '줄 높이 흔들림', 0, 0.15, 0.01], ['handwriting.rotationJitterDeg', '글자 기울기(도)', 0, 8, 0.5], ['handwriting.spacingJitter', '자간 흔들림', 0, 0.15, 0.01]]],
  ['변형(Variation)', [['variation.default', '기본 변형 강도', 0, 100, 5]]],
];
const WARN = [['line.tremor', 0.6, '손떨림이 크면 원본보다 지저분해 보여요.'], ['line.irregularity', 0.7, '선이 너무 삐뚤하면 캐릭터 형태가 달라 보여요.'], ['paper.textureStrength', 0.25, '종이 질감이 과하면 얼룩처럼 보여요.'], ['coloring.paperGap', 0.18, '칠 누락이 많으면 미완성처럼 보여요.'], ['line.gapChance', 0.18, '선 끊김이 많으면 형태가 흐려져요.']];
export async function pageStyle(root) {
  const hb = await api('/api/habits'); const st = S.style; const pal = st.palette; let dirty = false;
  const sample = { objects: [{ id: 'sp1', type: 'prop', def: 'sofa', x: 250, y: 400, size: 380, seed: 3 }, { id: 'sc1', type: 'char', char: 'wife', expr: 'happy', intensity: 70, h: 300, x: 520, y: 360, seed: 5, arms: { R: { t: 'stub', base: 'R', ang: -22, len: 230, hold: { def: 'mug', size: 340, front: true, dx: 90, dy: -20 } } } },
    { id: 'sh1', type: 'sticker', def: 'heart', x: 660, y: 150, size: 90, seed: 9 }, { id: 'sb1', type: 'bubble', shape: 'round', x: 210, y: 130, w: 330, h: 150, text: '오늘도 수고했어!', tail: { x: 60, y: 120 }, fontSize: 42, seed: 11 }, { id: 'sf1', type: 'prop', def: 'floor', x: 380, y: 520, size: 700, seed: 13 }] };
  root.innerHTML = `<h2>그림체 설정 <span class="sub" style="font-size:18px">Style DNA</span></h2><p class="sub">마스터 레퍼런스를 측정해 만든 초안이에요. 여기서 바꾸는 값은 새로 그리는 선·채색·소품·말풍선에만 적용되고, 마스터 원본 그림은 바뀌지 않습니다.</p>
  <div class="row"><div class="col" style="width:470px"><div class="card" style="position:sticky;top:0"><canvas id="stCv" width="760" height="580" style="width:100%;border-radius:10px"></canvas>
    <div class="row" style="margin-top:6px"><button class="btn pri" id="stSave">저장</button><button class="btn" id="stRevert">바꾸기 전으로</button><button class="btn danger" id="stReset">마스터 측정값으로 초기화</button></div><div id="stWarn"></div></div>
    <div class="card"><h3 style="margin:0 0 4px">색 팔레트 (마스터에서 측정)</h3><div class="row" style="gap:6px">${Object.entries({ 종이: pal.paper, 외곽선: pal.outline, ...pal.roles, ...pal.extra }).map(([k, v]) => `<span title="${esc(k)} ${v}" style="display:inline-flex;flex-direction:column;align-items:center;font-size:12px;width:54px"><i style="width:34px;height:34px;border-radius:9px;background:${v};border:1.5px solid #0002"></i>${esc(k)}</span>`).join('')}</div><p class="sub" style="margin:4px 0 0;font-size:15px">${esc(pal.rule || '')}</p></div></div>
  <div class="col grow" style="min-width:360px">${STYLE_CTL.map(([title, items]) => `<div class="card"><h3 style="margin:0 0 4px">${title}</h3>${items.map(([p, l, mn, mx, stp, df]) => { const v = getPath(st, p) ?? df ?? 0; return `<label class="f"><span style="min-width:150px">${l}</span><input type="range" data-p="${p}" min="${mn}" max="${mx}" step="${stp}" value="${v}" style="flex:1"><em data-pv="${p}" style="font-style:normal;min-width:40px">${v}</em></label>`; }).join('')}
      ${title === '연필 선' ? `<label class="f"><span style="min-width:150px">선 굵기 범위(px, 1080 기준)</span><input type="number" id="stW0" value="${st.line.widthRangePx_at1080[0]}" step="0.5" style="width:70px"> ~ <input type="number" id="stW1" value="${st.line.widthRangePx_at1080[1]}" step="0.5" style="width:70px"></label>` : ''}
      ${title === '손글씨' ? `<label class="f"><span style="min-width:150px">기본 글씨체</span><select id="stFont">${opt(FONTS, st.handwriting.font)}</select></label><p class="note">기본 글씨체는 상업적 사용이 가능한 OFL 손글씨 폰트예요. 내 글씨 이미지는 ‘이미지 가져오기 → 손글씨’로 등록해 그림처럼 붙일 수 있지만, 내 필체를 자동으로 똑같이 재현하지는 못합니다.</p>` : ''}</div>`).join('')}
    <div class="card"><h3 style="margin:0 0 4px">내 수정 습관 <span class="sub" style="font-size:15px">(${esc(hb.info.kind)})</span></h3><p class="sub" style="margin:0">직접 수정한 기록 ${hb.info.totalRecords}건 · 승인 ${hb.info.approvedRecords}건. 승인한 기록이 ${hb.info.minForSuggestion}건 이상 모이면 설정 개선안을 제안해요. 제안도 승인해야만 반영됩니다.</p>
      <div id="stRecs">${hb.records.map(r => `<div class="row" style="align-items:center;border-top:1.5px solid var(--line);padding:6px 0"><img src="/files/${r.files.before}" style="height:70px;background:var(--paper);border-radius:8px"><img src="/files/${r.files.after}" style="height:70px;background:var(--paper);border-radius:8px"><img src="/files/${r.files.diff}" style="height:70px;border-radius:8px" title="바뀐 부분(빨강)">
        <div class="grow" style="font-size:15px">${esc(r.target)} · ${esc(r.createdAt.slice(5, 16))}<br>이유: ${esc(r.reason || '(적지 않음)')}<br>바뀐 면적 ${(r.changedRatio * 100).toFixed(1)}% · 선 굵기 ${r.lineWidthPx ?? '-'}px · 색 ${(r.colorsUsed || []).map(c => `<i style="display:inline-block;width:13px;height:13px;border-radius:3px;background:${c.hex}"></i>`).join(' ')}</div>
        <label class="f"><input type="checkbox" data-rec="${r.id}" ${r.approved ? 'checked' : ''}>내 그림체로 승인</label></div>`).join('') || '<p class="sub">아직 수정 기록이 없어요. 쇼케이스에서 에셋을 열어 ‘직접 수정’을 해 보세요.</p>'}</div>
      <div id="stSug">${hb.suggestions.map(s => `<div class="note" style="margin-top:6px"><b>${esc(s.id)}</b>: ${esc(JSON.stringify(s.current))} → <b>${esc(JSON.stringify(s.proposed))}</b><br>${esc(s.why)} <button class="btn sm" data-sug="${esc(s.id)}">반영 (승인)</button></div>`).join('')}</div>
      <details style="margin-top:6px"><summary>추가 학습(LoRA)용 데이터셋 내보내기</summary><p class="note">이 프로그램은 모델 학습을 실행하지 않아요. 위의 ‘제안’은 설정값을 바꾸는 것일 뿐입니다. 나중에 별도 도구로 추가 학습을 하고 싶을 때 쓸 수 있도록, 마스터·승인 그림과 설명글을 한 폴더로 모아 주기만 합니다.</p><button class="btn sm" id="stLora">데이터셋 폴더 만들기</button> <span id="stLoraOut" class="sub"></span></details></div>
    <div class="card"><details><summary>Style DNA 원본(JSON) · 변경 이력 ${st.history?.length || 0}건</summary><pre class="code">${esc(JSON.stringify(st, null, 1))}</pre></details></div></div></div>`;
  const cv = $('#stCv', root); const drawS = () => { if (!document.body.contains(cv)) return; renderCut(cv.getContext('2d'), { size: [760, 580] }, sample); $('#stWarn', root).innerHTML = WARN.filter(([p, lim]) => (getPath(S.style, p) ?? 0) > lim).map(([, , m]) => `<p class="note">⚠ ${m}</p>`).join(''); };
  const off = liveCanvases(root, () => {}); const iv = setInterval(drawS, 700); drawS();
  $$('[data-p]', root).forEach(n => n.oninput = () => { setPath(S.style, n.dataset.p, +n.value); $(`[data-pv="${n.dataset.p}"]`, root).textContent = n.value; dirty = true; restyle(); drawS(); });
  const wr = () => { S.style.line.widthRangePx_at1080 = [+$('#stW0', root).value, +$('#stW1', root).value].sort((a, b) => a - b); dirty = true; restyle(); drawS(); }; $('#stW0', root).onchange = wr; $('#stW1', root).onchange = wr;
  $('#stFont', root).onchange = (e) => { S.style.handwriting.font = e.target.value; dirty = true; restyle(); drawS(); };
  $('#stSave', root).onclick = async () => { const r = await api('/api/style', { method: 'PUT', json: { style: S.style, what: '그림체 설정 화면에서 직접 편집' } }); S.style = r.style; dirty = false; restyle(); toast('그림체 설정을 저장했어요 (이전 값은 백업됨)'); };
  $('#stRevert', root).onclick = async () => { await refresh(); restyle(); window.CT.route(); };
  $('#stReset', root).onclick = async () => { if (!await confirmBox('직접 바꾼 값을 버리고 마스터 측정값으로 되돌릴까요? (지금 값은 백업됩니다)')) return; await api('/api/style/reset', { method: 'POST' }); await refresh(); restyle(); window.CT.route(); };
  $$('[data-rec]', root).forEach(n => n.onchange = async () => { await api(`/api/habits/${n.dataset.rec}`, { method: 'PATCH', json: { approved: n.checked } }); toast(n.checked ? '이 수정을 내 그림체로 승인했어요' : '승인을 취소했어요'); window.CT.route(); });
  $$('[data-sug]', root).forEach(n => n.onclick = async () => { if (!await confirmBox('이 제안을 Style DNA에 반영할까요? 마스터 원본은 바뀌지 않고, 이전 설정은 백업됩니다.')) return; await api('/api/habits/apply', { json: { id: n.dataset.sug, confirm: 'yes' } }); await refresh(); restyle(); toast('반영했어요'); window.CT.route(); });
  $('#stLora', root).onclick = async () => { const r = await api('/api/habits/lora-dataset', { method: 'POST' }); $('#stLoraOut', root).textContent = `${r.manifest.items?.length ?? 0}장 · ${r.manifest.dir || ''} · 학습 실행: ${r.manifest.trainingExecuted ? '예' : '아니오'}`; };
  return () => { off(); clearInterval(iv); if (dirty) { refresh().then(restyle); } };
}

// ---------- 손그림 편집기 ----------
const H = { tab: 'vec', I: null, asset: 'husband_stand', str: 50, seed: 3, rp: { strength: 0.6, lineWobble: 0.5, edgeRough: 0.4, pencilGrain: 0.5, crayonGrain: 0.5, paperGap: 0.3, edgeMiss: 0.3, desaturate: 0.15, auto: true }, file: null };
function vecScene(cv, I) {     // 같은 도형을 손그림 강도만 달리해 그린다(I=0 이면 매끈한 벡터)
  const ctx = cv.getContext('2d'); ctx.fillStyle = S.pal.paper; ctx.fillRect(0, 0, cv.width, cv.height); const keep = HD.intensity; HD.intensity = I;
  try { const put = (id, x, y, w, seed) => { const d = DEFS[id]; const u = w / d.w; drawDef(ctx, id, { u, line: 9, seed, pal: S.pal, ox: x, oy: y, I }); };
    put('sofa', 30, 250, 330, 3); put('mug', 420, 330, 110, 5); put('heart', 420, 60, 110, 7); put('plant', 560, 220, 120, 9); put('window', 60, 30, 210, 11); put('gift', 300, 110, 90, 13);
    shape(ctx, rrect(380, 470, 300, 90, 30), { fill: '#fffdf8', stroke: S.pal.outline, size: 7, seed: 15, I, texture: false }); const kj = S.style.handwriting; const sv = { ...kj }; if (I === 0) Object.assign(S.style.handwriting, { sizeJitter: 0, baselineJitter: 0, rotationJitterDeg: 0, spacingJitter: 0 });
    drawHandText(ctx, '오늘도 수고했어', 530, 515, { size: 40, maxW: 280, seed: 5 }); Object.assign(S.style.handwriting, sv);
  } finally { HD.intensity = keep; }
}
export async function pageHanddrawn(root) {
  H.I ??= HD.intensity; await fontsReady(); const poses = Object.values(S.library).filter(a => a.category === 'pose' && a.status !== 'rejected');
  const tabs = [['vec', '① 깨끗한 선 → 손그림 (전후 비교)'], ['ras', '② 가져온 그림 손그림 보정'], ['var', '③ 손그림 변형(Variation)'], ['edit', '④ 직접 수정']];
  root.innerHTML = `<h2>손그림 편집기</h2><p class="sub">컴퓨터가 그린 매끈한 선을 연필·색연필 느낌으로 바꾸는 엔진을 직접 확인하고 조절해요. 이미 손그림인 그림에는 보정을 거의 하지 않습니다.</p><div class="tabs">${tabs.map(([k, l]) => `<button class="btn ${H.tab === k ? 'on' : ''}" data-ht="${k}">${l}</button>`).join('')}</div><div id="hdBody"></div>`;
  const body = $('#hdBody', root); $$('[data-ht]', root).forEach(b => b.onclick = () => { H.tab = b.dataset.ht; pageHanddrawn(root); });
  const asel = (id) => `<select id="${id}">${opt(poses.map(a => [a.id, `${a.label} (${STATUS[a.status]})`]), H.asset)}</select>`;
  if (H.tab === 'vec') {
    body.innerHTML = `<div class="card"><label class="f"><span>손그림 강도</span><input type="range" id="hdI" min="0" max="1.2" step="0.05" value="${H.I}" style="width:300px"><b id="hdIv">${H.I}</b><button class="btn sm" id="hdApply">이 강도를 전체 기본값으로 저장</button><button class="btn sm" id="hdExport">비교 이미지 저장</button></label></div>
      <div class="cmp" style="margin-top:8px"><div><b>변환 전 — 매끈한 벡터 선·단색 채움</b><br><canvas id="hdA" width="720" height="600"></canvas></div><div><b>변환 후 — 연필 선·색연필 채색</b><br><canvas id="hdB" width="720" height="600"></canvas></div></div>
      <p class="note">선마다 떨림·굵기·끊김이 다르고(같은 값 반복 금지), 시드가 고정돼 있어 다시 그려도 모양이 바뀌지 않아요(영상에서 깜빡이지 않음). 명암·그라데이션·3D 효과는 넣지 않습니다.</p>`;
    const d = () => { vecScene($('#hdA', body), 0); vecScene($('#hdB', body), H.I); }; d();
    $('#hdI', body).oninput = (e) => { H.I = +e.target.value; $('#hdIv', body).textContent = H.I; vecScene($('#hdB', body), H.I); };
    $('#hdApply', body).onclick = async () => { setPath(S.style, 'render.intensity', H.I); const r = await api('/api/style', { method: 'PUT', json: { style: S.style, what: `손그림 강도 ${H.I}` } }); S.style = r.style; restyle(); toast('전체 손그림 강도를 저장했어요'); };
    $('#hdExport', body).onclick = async () => { const c = mk(1500, 690), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1500, 690); x.drawImage($('#hdA', body), 20, 70); x.drawImage($('#hdB', body), 760, 70); x.fillStyle = '#2c1a0e'; x.font = '34px Gaegu'; x.fillText('변환 전 (매끈한 벡터)', 24, 46); x.fillText(`변환 후 (손그림 강도 ${H.I})`, 764, 46);
      const r = await api('/api/export/image', { form: form({ image: await canvasBlob(c), project: 'compare', name: 'handdrawn-before-after' }) }); toast('저장: ' + r.path); };
  } else if (H.tab === 'ras') {
    const P = [['strength', '전체 강도'], ['lineWobble', '선 흔들림'], ['edgeRough', '선 가장자리 거칠기'], ['pencilGrain', '연필 입자'], ['crayonGrain', '색연필 결'], ['paperGap', '칠 누락'], ['edgeMiss', '테두리 근처 빈 곳'], ['desaturate', '채도 낮춤']];
    body.innerHTML = `<div class="row"><div class="card col" style="width:330px"><label class="f"><span>그림</span>${asel('hdAsset')}</label><label class="f"><span>또는 파일</span><input type="file" id="hdFile" accept="image/*" style="width:190px"></label>
      ${P.map(([k, l]) => `<label class="f"><span style="min-width:130px">${l}</span><input type="range" data-rp="${k}" min="0" max="1" step="0.05" value="${H.rp[k]}" style="flex:1"></label>`).join('')}
      <label class="f"><input type="checkbox" id="hdAuto" ${H.rp.auto ? 'checked' : ''}><span style="min-width:0">이미 손그림이면 보정 최소화(권장)</span></label><div class="row"><button class="btn pri" id="hdRun">적용해 보기</button><button class="btn" id="hdDl">결과 내려받기</button></div><div id="hdInfo" class="note"></div></div>
      <div class="cmp grow"><div><b>보정 전</b><br><img id="hdSrc"></div><div><b>보정 후</b><br><img id="hdOut"></div></div></div>`;
    let blob = null; const src = () => { if (H.file) $('#hdSrc', body).src = URL.createObjectURL(H.file); else $('#hdSrc', body).src = assetUrl(H.asset); };
    const run = async () => { const r = await api('/api/handdrawn/preview', { form: form({ ...(H.file ? { image: H.file } : { asset: H.asset }), params: H.rp, seed: H.seed }), raw: true }); const info = JSON.parse(r.headers.get('X-HD-Info') || '{}'); blob = await r.blob(); $('#hdOut', body).src = URL.createObjectURL(blob);
      $('#hdInfo', body).innerHTML = info.handdrawnScore != null ? `이미 손그림인 정도: <b>${info.handdrawnScore}</b> (0 매끈함 ~ 1 손그림)<br>실제 적용 강도: <b>${info.effectiveStrength}</b>${info.handdrawnScore > 0.7 ? '<br>이미 손그림이라 거의 손대지 않았어요.' : ''}` : '자동 최소화 꺼짐: 설정한 강도 그대로 적용'; };
    $('#hdAsset', body).onchange = (e) => { H.asset = e.target.value; H.file = null; src(); run(); }; $('#hdFile', body).onchange = (e) => { H.file = e.target.files[0] || null; src(); run(); };
    $$('[data-rp]', body).forEach(n => n.onchange = () => { H.rp[n.dataset.rp] = +n.value; run(); }); $('#hdAuto', body).onchange = (e) => { H.rp.auto = e.target.checked; run(); };
    $('#hdRun', body).onclick = run; $('#hdDl', body).onclick = () => blob && download(blob, 'handdrawn.png'); src(); run();
  } else if (H.tab === 'var') {
    body.innerHTML = `<div class="card row" style="align-items:center"><label class="f"><span style="min-width:0">그림</span>${asel('hdAsset')}</label><label class="f"><span style="min-width:0">변형 강도</span><input type="range" id="hdStr" min="0" max="100" step="5" value="${H.str}"><b id="hdSv">${H.str}</b></label><label class="f"><span style="min-width:0">시드</span><input type="number" id="hdSeed" value="${H.seed}" style="width:80px"></label><button class="btn sm" id="hdNew">다른 손맛으로</button></div>
      <div class="cmp" style="margin-top:8px"><div><b>원본</b><br><img id="hdSrc" src="${assetUrl(H.asset)}"></div><div><b>변형 (강도 <span id="hdSv2">${H.str}</span>)</b><br><img id="hdOut"></div></div>
      <p class="note">같은 포즈를 여러 번 써도 복사·붙여넣기처럼 보이지 않도록 외곽선 위치와 곡선을 아주 조금 바꿉니다. <b>눈 위치·안경·주둥이·리본·머리 비율은 보호</b>되어 움직이지 않아요. 같은 시드는 항상 같은 결과라서, 한 컷 안에서는 프레임마다 흔들리지 않습니다.</p>`;
    const run = () => { const o = $('#hdOut', body); o.style.opacity = 0.25; o.alt = '계산 중… (처음 한 번은 몇 초 걸려요)'; o.onload = () => { o.style.opacity = 1; }; o.src = variationUrl(H.asset, '', H.str, H.seed); $('#hdSv', body).textContent = H.str; $('#hdSv2', body).textContent = H.str; };
    $('#hdAsset', body).onchange = (e) => { H.asset = e.target.value; $('#hdSrc', body).src = assetUrl(H.asset); run(); }; $('#hdStr', body).onchange = (e) => { H.str = +e.target.value; run(); }; $('#hdSeed', body).onchange = (e) => { H.seed = +e.target.value || 1; run(); }; $('#hdNew', body).onclick = () => { H.seed = (Math.random() * 9000 | 0) + 1; $('#hdSeed', body).value = H.seed; run(); }; run();
  } else {
    body.innerHTML = `<div class="card row" style="align-items:center"><label class="f"><span style="min-width:0">고칠 그림</span>${asel('hdAsset')}</label><button class="btn pri" id="hdOpen">연필·지우개로 직접 수정</button></div><p class="note" style="margin-top:8px">마스터 기준 그림은 덮어쓰지 않고 수정본(임시)으로 따로 저장돼요. 수정 전·후 이미지와 바뀐 영역·색·선 굵기·이유가 기록되고, ‘그림체 설정 → 내 수정 습관’에서 승인한 것만 그림체 제안에 쓰입니다.</p><div style="text-align:center"><img id="hdSrc" src="${assetUrl(H.asset)}" style="max-height:52vh;background:var(--paper);border-radius:12px;border:2px solid var(--line)"></div>`;
    $('#hdAsset', body).onchange = (e) => { H.asset = e.target.value; $('#hdSrc', body).src = assetUrl(H.asset); }; $('#hdOpen', body).onclick = () => openDrawModal(H.asset, (a) => { H.asset = a.id; pageHanddrawn(root); });
  }
}

// ---------- 스토리 제작 + Asset Gap Detector ----------
const ST = { text: '', cuts: 0, format: '1080x1350', story: null, gaps: null, narration: true };
const EXAMPLE = '오늘 남편이 퇴근하고 집에 왔는데 아내가 하루 종일 기다렸다고 말했다. 남편은 피곤해서 소파에 누웠고, 아내는 삐졌다. 결국 둘은 같이 간식을 먹었다.';
export async function pageStory(root) {
  root.innerHTML = `<h2>스토리 제작</h2><p class="sub">있었던 일을 평소 말투로 적어 주세요. 문장 속 단어로 컷·표정·행동·배경을 <b>추정한 초안</b>을 만들고, 전부 직접 고칠 수 있어요. 이야기는 이 컴퓨터 밖으로 나가지 않습니다.</p>
  <div class="card"><textarea id="stText" rows="4" placeholder="${esc(EXAMPLE)}">${esc(ST.text)}</textarea>
    <div class="row" style="align-items:center;margin-top:6px"><label class="f"><span style="min-width:0">컷 수</span><select id="stCuts">${opt([[0, '자동(3~4컷)'], [3, '3컷'], [4, '4컷'], [5, '5컷'], [6, '6컷']], ST.cuts)}</select></label><label class="f"><span style="min-width:0">규격</span><select id="stFmt">${opt(Object.entries(FORMATS).map(([k, v]) => [k, v[2]]), ST.format)}</select></label>
      <label class="f"><input type="checkbox" id="stNar" ${ST.narration ? 'checked' : ''}><span style="min-width:0">상황 설명 상자 넣기</span></label><button class="btn pri" id="stGo">컷 구성하기</button><button class="btn sm" id="stEx">예시 넣기</button></div></div><div id="stOut"></div>`;
  const out = $('#stOut', root); let pvT = 0;
  const regaps = async () => { ST.gaps = (await api('/api/story/gaps', { json: { story: ST.story } })).gaps; gapPanel(); };
  const previews = () => { clearTimeout(pvT); pvT = setTimeout(() => $$('canvas[data-sc]', out).forEach(c => { const cut = sceneToCut(ST.story.scenes[+c.dataset.sc], ST.format, { narration: ST.narration }); cut.objects.forEach((o, i) => { o.id = `pvs${c.dataset.sc}_${i}`; o.seed = 100 + i * 3; }); const [W, H] = FORMATS[ST.format]; c.width = 300; c.height = Math.round(300 * H / W); renderCut(c.getContext('2d'), { format: ST.format }, cut, { scale: 300 / W }); }), 150); };
  function gapPanel() { const g = ST.gaps; const el = $('#stGaps', out); if (!el || !g) return; const sm = g.summary;
    el.innerHTML = `<h3 style="margin:0 0 4px">필요한 그림 확인 <span class="sub" style="font-size:15px">Asset Gap Detector</span></h3><div class="row" style="gap:6px">${badge('master', `마스터 ${sm.master}`)}${badge('approved', `승인 ${sm.approved}`)}${badge('provisional', `임시 조합 ${sm.provisional}`)}${badge('builtin', `기본 소품·배경 ${sm.builtin}`)}${badge('missing', `없음 ${sm.missing}`)}</div><p class="note">${esc(g.note)}</p>
      <table class="t"><tr><th>컷</th><th>필요한 것</th><th>상태</th><th>어떻게 채우나</th><th></th></tr>${g.needs.map((n, i) => `<tr><td>${n.cut}</td><td>${esc(n.type === 'character' ? n.what : n.type === 'background' ? '배경: ' + n.what : n.type === 'prop' ? '소품: ' + (DEFS[n.what]?.label || n.what) : n.what)}</td><td>${badge(n.status)}</td><td>${esc(n.label)}${n.note ? ' — ' + esc(n.note) : ''}</td><td>${n.type === 'character' && n.status !== 'master' && n.status !== 'approved' ? `<button class="btn sm" data-pr="${i}">생성용 프롬프트</button> <button class="btn sm" data-imp="${i}">그림 가져오기</button>` : ''}</td></tr>`).join('')}</table>`;
    $$('[data-pr]', el).forEach(b => b.onclick = async () => { const n = g.needs[+b.dataset.pr]; const p = n.prompt || (await api('/api/story/prompt', { json: { need: n } })).prompt; modal(`<h3 style="margin:0">이미지 생성용 프롬프트 — ${esc(n.what)}</h3><p class="note">이 프로그램은 외부 이미지 생성 서비스에 연결돼 있지 않아서 그림을 자동으로 만들지 않아요. 아래 글과 <b>마스터 레퍼런스 이미지</b>를 원하는 서비스에 직접 넣어 그린 뒤, ‘그림 가져오기’로 등록해 주세요.</p><textarea id="prT" rows="14" style="font-size:15px">${esc(p)}</textarea><div class="row" style="justify-content:flex-end"><button class="btn" id="prC">복사</button><button class="btn pri" id="prX">닫기</button></div>`, (m, close) => { $('#prX', m).onclick = close; $('#prC', m).onclick = async () => { try { await navigator.clipboard.writeText($('#prT', m).value); } catch (e) { $('#prT', m).select(); document.execCommand('copy'); } toast('복사했어요'); }; }); });
    $$('[data-imp]', el).forEach(b => b.onclick = () => { const n = g.needs[+b.dataset.imp]; sessionStorage.setItem('ct.importPreset', JSON.stringify({ label: n.what, category: 'pose', chars: n.char ? [n.char] : [], expr: n.expr || '', pose: n.pose || '', view: n.view || 'r45' })); location.hash = '#import'; }); }
  function sceneCards() { const s = ST.story; if (!s) { out.innerHTML = ''; return; } const singles = S.catalog.poses.filter(p => p.kind !== 'couple'), couples = S.catalog.poses.filter(p => p.kind === 'couple');
    out.innerHTML = `<div class="card" style="margin-top:10px"><div class="row" style="align-items:center"><label class="f"><span style="min-width:0">제목</span><input type="text" id="stTitle" value="${esc(s.title)}" style="width:300px"></label><span class="sub" style="margin:0">${esc(s.titleNote || '')} · 분위기: ${esc(s.mood)}</span></div><p class="note" style="margin:6px 0 0">${esc(s.disclaimer)}</p></div>
    ${s.scenes.map((sc, i) => `<div class="card row" style="margin-top:10px" data-scene="${i}"><div style="width:156px;text-align:center"><b>${i + 1}컷</b><canvas data-sc="${i}" style="width:150px;border:2px solid var(--line);border-radius:8px"></canvas></div><div class="col grow" style="min-width:300px">
      <textarea data-s="situation" rows="2">${esc(sc.situation)}</textarea>
      <div class="row"><label class="f"><span style="min-width:0">배경</span><select data-s="background">${opt(S.catalog.backgrounds.map(b => [b.id, b.label]), sc.background)}</select>${sc.backgroundInferred ? badge('auto', '추정') : ''}</label><label class="f"><span style="min-width:0">길이</span><input type="number" data-s="duration" value="${sc.duration}" min="1" max="10" step="0.1" style="width:70px">초</label><label class="f"><span style="min-width:0">효과음 글자</span><input type="text" data-s="sfx" value="${esc((sc.sfx || []).join(', '))}" style="width:150px"></label></div>
      <div class="row"><label class="f"><span style="min-width:0">둘이 함께 하는 행동</span><select data-s="interaction"><option value="">없음(각자)</option>${opt(couples.map(p => [p.id, p.label]), sc.interaction || '')}</select></label>${sc.interaction ? `<label class="f"><span style="min-width:0">먼저 하는 쪽</span><select data-s="lead">${opt([['husband', '남편'], ['wife', '아내']], sc.lead || 'husband')}</select></label>` : ''}</div>
      ${sc.characters.map((p, j) => `<div class="row" style="align-items:center"><b style="min-width:44px">${charName(p.char)}</b><label class="f"><span style="min-width:0">표정</span><select data-c="${j}:expr">${opt(S.catalog.expressions.map(x => [x.id, x.label]), p.expr)}</select>${p.exprInferred ? badge('auto', '추정') : ''}</label>${sc.interaction ? '' : `<label class="f"><span style="min-width:0">행동</span><select data-c="${j}:pose">${opt(singles.map(x => [x.id, x.label]), p.pose)}</select></label>`}<button class="btn sm danger" data-rmc="${j}">빼기</button></div>`).join('')}
      <div class="row">${['husband', 'wife'].filter(c => !sc.characters.some(p => p.char === c)).map(c => `<button class="btn sm" data-addc="${c}">+ ${charName(c)} 넣기</button>`).join('')}<button class="btn sm" data-addd>+ 대사 추가</button></div>
      ${(sc.dialogue || []).map((d, j) => `<div class="row" style="align-items:center"><select data-d="${j}:speaker">${opt([['husband', '남편'], ['wife', '아내']], d.speaker || 'husband')}</select><input type="text" data-d="${j}:text" value="${esc(d.text)}" style="flex:1;min-width:160px"><label class="f" title="실제로 한 말일 때만 체크하세요"><input type="checkbox" data-d="${j}:confirmed" ${d.confirmed ? 'checked' : ''}><span style="min-width:0">실제로 한 말</span></label>${d.confirmed ? '' : badge('approx', '추정 — 확정 전엔 말풍선에 안 넣음')}<button class="btn sm danger" data-rmd="${j}">✕</button></div>`).join('')}</div></div>`).join('')}
    <div class="card" style="margin-top:10px" id="stGaps"></div>
    <div class="row" style="margin-top:12px;align-items:center"><button class="btn pri" id="stMake" style="font-size:22px">이 구성으로 만화 만들기 →</button><span class="sub" style="margin:0">자동 배치한 뒤 만화 편집기로 넘어가요. 거기서 무엇이든 고칠 수 있습니다.</span></div>`;
    const upd = (full) => { if (full) sceneCards(); else previews(); regaps(); };
    $('#stTitle', out).onchange = (e) => { s.title = e.target.value; };
    $$('[data-scene]', out).forEach(card => { const sc = s.scenes[+card.dataset.scene];
      $$('[data-s]', card).forEach(n => n.onchange = () => { const k = n.dataset.s; if (k === 'sfx') sc.sfx = n.value.split(',').map(x => x.trim()).filter(Boolean); else if (k === 'duration') sc.duration = +n.value || 3; else if (k === 'interaction') { sc.interaction = n.value || null; if (sc.interaction) { sc.lead ??= sc.characters[0]?.char || 'husband'; for (const c of ['husband', 'wife']) if (!sc.characters.some(p => p.char === c)) sc.characters.push({ char: c, expr: 'neutral', pose: 'stand', view: 'r45' }); } } else { sc[k] = n.value; if (k === 'situation') sc.caption = n.value.length <= 34 ? n.value : n.value.slice(0, 33) + '…'; if (k === 'background') { sc.backgroundInferred = false; } } upd(['interaction', 'background'].includes(k)); });
      $$('[data-c]', card).forEach(n => n.onchange = () => { const [j, k] = n.dataset.c.split(':'); sc.characters[+j][k] = n.value; if (k === 'expr') sc.characters[+j].exprInferred = false; upd(k === 'expr'); });
      $$('[data-rmc]', card).forEach(n => n.onclick = () => { sc.characters.splice(+n.dataset.rmc, 1); sc.interaction = null; upd(true); }); $$('[data-addc]', card).forEach(n => n.onclick = () => { sc.characters.push({ char: n.dataset.addc, expr: 'neutral', pose: 'stand', view: 'r45' }); upd(true); });
      $$('[data-addd]', card).forEach(n => n.onclick = () => { (sc.dialogue ??= []).push({ speaker: sc.characters[0]?.char || 'husband', text: '', confirmed: true, source: '직접 입력' }); sceneCards(); });
      $$('[data-d]', card).forEach(n => n.onchange = () => { const [j, k] = n.dataset.d.split(':'); const d = sc.dialogue[+j]; if (k === 'confirmed') { d.confirmed = n.checked; if (n.checked) d.source = '사용자 확정'; } else { d[k] = n.value; } upd(k === 'confirmed'); });
      $$('[data-rmd]', card).forEach(n => n.onclick = () => { sc.dialogue.splice(+n.dataset.rmd, 1); upd(true); }); });
    $('#stMake', out).onclick = async () => { const pj = storyToProject(ST.story, { format: ST.format, name: s.title, narration: ST.narration }); await useProject(pj); toast('컷을 자동으로 배치했어요'); location.hash = '#editor'; };
    previews(); gapPanel(); }
  $('#stEx', root).onclick = () => { $('#stText', root).value = EXAMPLE; };
  $('#stGo', root).onclick = async () => { ST.text = $('#stText', root).value.trim(); ST.cuts = +$('#stCuts', root).value; ST.format = $('#stFmt', root).value; ST.narration = $('#stNar', root).checked; if (!ST.text) { toast('이야기를 먼저 적어 주세요'); return; } const r = await api('/api/story/structure', { json: { text: ST.text, cuts: ST.cuts } }); ST.story = r.story; ST.gaps = r.gaps; sceneCards(); };
  $('#stFmt', root).onchange = (e) => { ST.format = e.target.value; if (ST.story) previews(); }; $('#stNar', root).onchange = (e) => { ST.narration = e.target.checked; if (ST.story) previews(); };
  await fontsReady(); sceneCards(); const off = liveCanvases(root, () => {}); const iv = setInterval(() => { if (ST.story && $$('canvas[data-sc]', out).length) previews(); }, 1500);
  return () => { off(); clearInterval(iv); clearTimeout(pvT); };
}

// ---------- 결과 검수 ----------
export function cutIssues(pj, cut) {
  const [W, H] = cutSize(pj); const out = [];
  for (const o of cut.objects) {
    if (o.visible === false) continue;
    if (o.type === 'bubble' && o.draft) out.push(['warn', `추정 대사가 남아 있어요: “${o.text}” — 실제로 한 말인지 확인`]);
    if (o.type === 'bubble' && !String(o.text || '').trim()) out.push(['warn', '빈 말풍선이 있어요']);
    if (o.type === 'bubble' && o.text === '대사를 입력하세요') out.push(['warn', '말풍선에 기본 문구가 그대로 있어요']);
    if (o.type === 'char' && o.view === 'back' && S.characters[o.char]?.views.back !== 'user_approved') out.push(['info', `${charName(o.char)} 뒷모습은 자동 추정(미승인)`]);
    if (o.type === 'char' && o.flipX && o.char === 'wife' && S.characters.wife?.views.l45 !== 'user_approved') out.push(['info', '아내 좌우 반전: 리본이 반대편에 그려짐(미승인 시점)']);
    if (o.type === 'char' && (o.sx || o.sy) && (Math.abs((o.sx || 1) - 1) > 0.12 || Math.abs((o.sy || 1) - 1) > 0.22)) out.push(['warn', `${charName(o.char)}의 몸 비율이 원본과 많이 달라요`]);
    if (o.type === 'image') { const a = S.library[o.asset]; if (!a) out.push(['fail', `없는 에셋: ${o.asset}`]); else if (a.status === 'rejected') out.push(['fail', `반려한 에셋 사용: ${a.label}`]); else if (a.status === 'provisional') out.push(['info', `임시(미승인) 에셋 사용: ${a.label}`]); }
    if (['char', 'image', 'bubble', 'text'].includes(o.type) && (o.x < -20 || o.x > W + 20 || o.y < -20 || o.y > H + 20)) out.push(['warn', `화면 밖에 있는 물체: ${o.type === 'bubble' ? o.text : o.type}`]);
  }
  for (const n of cut.auto?.notes || []) if (n.quality === 'approx') out.push(['info', `근사 포즈: ${poseLabel(n.pose)} — 완성형 그림 권장`]);
  return out;
}
export async function pageQc(root) {
  const pj = await ensureProject(); const poses = Object.values(S.library).filter(a => a.category === 'pose');
  root.innerHTML = `<h2>결과 검수</h2><p class="sub">마스터와 얼마나 같은지 자동으로 재 봅니다. 참고용이며 최종 판단은 사용자 승인이 우선이에요. 점수를 올리려고 기준을 낮추지 않습니다.</p>
  <div class="card"><h3 style="margin:0 0 4px">에셋 검수</h3><div class="row" style="align-items:center"><select id="qcA">${opt(poses.map(a => [a.id, `${a.label} (${STATUS[a.status]})`]), 'husband_stand')}</select><button class="btn pri" id="qcRun">검수</button><button class="btn" id="qcAll">임시 에셋 전체 검수</button></div><div id="qcOut"></div></div>
  <div class="card" style="margin-top:10px"><h3 style="margin:0 0 4px">현재 만화 검수 ${pj ? `— ${esc(pj.name)}` : ''}</h3>${pj ? '<button class="btn pri" id="qcPj">컷 전체 검수</button><div id="qcPjOut"></div>' : '<p class="sub">열려 있는 프로젝트가 없어요.</p>'}</div>`;
  const one = async (aid, save = '1') => { const a = S.library[aid]; const c = (a.chars || []).length === 1 ? a.chars[0] : ''; return (await api('/api/qc', { form: form({ asset: aid, char: c, fullBody: a.fullBody && c ? '1' : '0', save }) })).report; };
  $('#qcRun', root).onclick = async () => { const aid = $('#qcA', root).value; const rep = await one(aid); $('#qcOut', root).innerHTML = `<div class="row" style="margin-top:8px"><img src="${assetUrl(aid)}" style="height:200px;background:var(--paper);border-radius:10px"><div class="grow">${qcTable(rep)}</div></div>`; };
  $('#qcAll', root).onclick = async () => { const list = Object.values(S.library).filter(a => a.status === 'provisional' && a.category === 'pose'); if (!list.length) { toast('임시 에셋이 없어요'); return; } $('#qcOut', root).innerHTML = '<p class="sub">검수 중…</p>'; const rows = []; for (const a of list) { const r = await one(a.id); rows.push(`<tr><td>${esc(a.label)}</td><td class="st-pass">${r.counts.pass}</td><td class="st-warn">${r.counts.warn}</td><td class="st-fail">${r.counts.fail}</td><td>${r.checks.filter(c => c.status === 'fail' || c.status === 'warn').map(c => esc(c.label)).join(', ') || '-'}</td></tr>`); }
    $('#qcOut', root).innerHTML = `<table class="t" style="margin-top:8px"><tr><th>에셋</th><th>통과</th><th>주의</th><th>차이 큼</th><th>살펴볼 항목</th></tr>${rows.join('')}</table><p class="note">둘이 함께 있는 그림·소품을 든 포즈는 한 캐릭터의 전신 비율과 다르게 재어져 ‘주의’가 나올 수 있어요.</p>`; };
  if (pj) $('#qcPj', root).onclick = async () => { const o = $('#qcPjOut', root); o.innerHTML = '<p class="sub">검수 중…</p>'; let h = '';
    for (let i = 0; i < pj.cuts.length; i++) { const cv = await cutToCanvas(pj, pj.cuts[i], { transparent: true, only: (x) => ['char', 'image', 'prop', 'sticker'].includes(x.type) }); const rep = (await api('/api/qc', { form: form({ image: await canvasBlob(cv) }) })).report; const iss = cutIssues(pj, pj.cuts[i]); const th = await cutToCanvas(pj, pj.cuts[i], { scale: 0.2 });
      h += `<div class="row" style="border-top:1.5px solid var(--line);padding:8px 0"><div style="text-align:center"><b>${i + 1}컷</b><br><img src="${th.toDataURL('image/jpeg', 0.85)}" style="width:150px;border-radius:8px;border:2px solid var(--line)"><br><label class="f" style="justify-content:center"><input type="checkbox" data-ok="${i}" ${pj.cuts[i].approved ? 'checked' : ''}>내가 확인함</label></div><div class="grow">${iss.length ? `<ul style="margin:0 0 6px 18px;padding:0">${iss.map(([s, m]) => `<li class="st-${s}">${esc(m)}</li>`).join('')}</ul>` : '<p class="st-pass" style="margin:0 0 6px">구성 점검: 걸리는 것 없음</p>'}
        <details><summary>그림체 측정 (통과 ${rep.counts.pass} · 주의 ${rep.counts.warn} · 차이 큼 ${rep.counts.fail})</summary>${qcTable(rep)}</details></div></div>`; }
    o.innerHTML = h; $$('[data-ok]', o).forEach(n => n.onchange = () => { pj.cuts[+n.dataset.ok].approved = n.checked; save(false); }); };
}

// ---------- 내보내기 ----------
export async function sheetCanvas(pj, mode = 'grid') {
  const [W, H] = cutSize(pj); const n = pj.cuts.length; await fontsReady();
  if (mode === 'strip') { const g = 24; const c = mk(W, n * H + (n + 1) * g); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); for (let i = 0; i < n; i++) x.drawImage(await cutToCanvas(pj, pj.cuts[i]), 0, g + i * (H + g)); return c; }
  const cols = n <= 1 ? 1 : 2, rows = Math.ceil(n / cols), g = 22; const k = Math.min((W - g * (cols + 1)) / (cols * W), (H - g * (rows + 1)) / (rows * H)); const cw = W * k, ch = H * k; const ox = (W - cols * cw - (cols - 1) * g) / 2, oy = (H - rows * ch - (rows - 1) * g) / 2;
  const c = mk(W, H), x = c.getContext('2d'); x.fillStyle = S.pal.paper; x.fillRect(0, 0, W, H);
  for (let i = 0; i < n; i++) { const cx = ox + (i % cols) * (cw + g), cy = oy + Math.floor(i / cols) * (ch + g); const cc = await cutToCanvas(pj, pj.cuts[i], { scale: Math.min(1, k * 2) }); x.drawImage(cc, cx, cy, cw, ch); shape(x, rrect(cx, cy, cw, ch, 10), { fill: null, stroke: S.pal.outline, size: 6, seed: 700 + i }); }
  return c;
}
export async function exportProject(pj, { png = true, transparent = false, hires = false, sheet = true, strip = false } = {}, onStep = () => {}) {
  const files = []; const put = async (cv, name, type = 'image/png') => { const r = await api('/api/export/image', { form: form({ image: await canvasBlob(cv, type, 0.93), project: pj.id, name }) }); files.push(r); onStep(r); };
  const base = pj.name.replace(/[\\/:*?"<>|]/g, '_');
  for (let i = 0; i < pj.cuts.length; i++) { const nn = String(i + 1).padStart(2, '0');
    if (png) await put(await cutToCanvas(pj, pj.cuts[i]), `${base}-${nn}`);
    if (transparent) await put(await cutToCanvas(pj, pj.cuts[i], { transparent: true }), `${base}-${nn}-transparent`);
    if (hires) await put(await cutToCanvas(pj, pj.cuts[i], { scale: 2 }), `${base}-${nn}-2x`); }
  if (sheet) await put(await sheetCanvas(pj, 'grid'), `${base}-sheet`); if (strip) await put(await sheetCanvas(pj, 'strip'), `${base}-strip`);
  return files;
}
export async function pageExport(root) {
  const pj = await ensureProject(); const ex = await api('/api/exports');
  const list = (files) => files.length ? `<table class="t"><tr><th>프로젝트</th><th>파일</th><th>크기</th></tr>${files.map(f => `<tr><td>${esc(f.project)}</td><td><a href="/files/${f.file}" target="_blank">${esc(f.name)}</a></td><td>${(f.size / 1024).toFixed(0)} KB</td></tr>`).join('')}</table>` : '<p class="sub">아직 내보낸 파일이 없어요.</p>';
  root.innerHTML = `<h2>내보내기</h2>${pj ? `<p class="sub">‘${esc(pj.name)}’ · ${pj.cuts.length}컷 · ${esc(FORMATS[pj.format]?.[2] || pj.format)}</p>
  <div class="card col"><div class="row"><label class="f"><input type="checkbox" id="exPng" checked>컷별 PNG</label><label class="f"><input type="checkbox" id="exSheet" checked>한 장 모아보기(격자)</label><label class="f"><input type="checkbox" id="exStrip">세로로 이어 붙이기</label><label class="f"><input type="checkbox" id="exTr">투명 배경 PNG</label><label class="f"><input type="checkbox" id="exHi">고해상도 2배</label></div>
    <div class="row" style="align-items:center"><button class="btn pri" id="exGo">이미지 내보내기</button><a class="btn" href="/api/projects/${pj.id}/export">프로젝트 파일(.ctoon) 저장</a><a class="btn" href="#reels">릴스 영상(MP4) 만들기 →</a><button class="btn" id="exOpen">내보내기 폴더 열기</button><span id="exMsg" class="sub" style="margin:0"></span></div><div id="exWarn"></div>
    <div class="row" style="align-items:center"><span class="sub" style="margin:0">다른 규격으로 복사본 만들기:</span>${Object.entries(FORMATS).filter(([k]) => k !== pj.format).map(([k, v]) => `<button class="btn sm" data-conv="${k}">${esc(v[2])}</button>`).join('')}</div></div><div id="exPrev" class="grid" style="margin-top:10px;--cell:190px;--th:240px"></div>` : '<p class="sub">열려 있는 프로젝트가 없어요.</p>'}
  <h3>내보낸 파일 <span class="sub" style="font-size:15px">${esc(ex.dir)}</span></h3><div id="exList">${list(ex.exports)}</div>`;
  if (!pj) return;
  const warn = pj.cuts.flatMap((c, i) => cutIssues(pj, c).filter(([s]) => s !== 'info').map(([, m]) => `${i + 1}컷: ${m}`)); $('#exWarn', root).innerHTML = warn.length ? `<p class="note">내보내기 전에 확인해 보세요 — ${warn.map(esc).join(' / ')}</p>` : '';
  $('#exGo', root).onclick = async () => { const b = $('#exGo', root); b.disabled = true; let n = 0; try { const fs = await exportProject(pj, { png: $('#exPng', root).checked, sheet: $('#exSheet', root).checked, strip: $('#exStrip', root).checked, transparent: $('#exTr', root).checked, hires: $('#exHi', root).checked }, () => { $('#exMsg', root).textContent = `${++n}개 저장…`; });
      $('#exMsg', root).textContent = `${fs.length}개 저장 완료`; $('#exPrev', root).innerHTML = fs.map(f => `<a class="tile" href="/files/${f.file}" target="_blank"><img src="/files/${f.file}?t=${Date.now()}"><div>${esc(f.file.split('/').pop())}</div><div class="sub" style="margin:0;font-size:14px">${f.size.join('×')}</div></a>`).join(''); $('#exList', root).innerHTML = list((await api('/api/exports')).exports); toast('내보냈어요'); } catch (e) { toast('실패: ' + e.message); } b.disabled = false; };
  $('#exOpen', root).onclick = async () => { const r = await api('/api/open-folder', { method: 'POST' }); toast(r.dir); };
  $$('[data-conv]', root).forEach(b => b.onclick = async () => { const n = convertFormat(pj, b.dataset.conv); await useProject(n); toast('복사본을 만들었어요. 편집기에서 위치를 다듬어 주세요.'); location.hash = '#editor'; });
}

// ---------- 프로젝트 관리 ----------
export async function pageProjects(root) {
  const pr = (await api('/api/projects')).projects; const cur = localStorage.getItem('ct.project');
  root.innerHTML = `<h2>프로젝트 관리</h2><div class="card row" style="align-items:center"><input type="text" id="pjName" placeholder="새 만화 이름" style="width:220px"><select id="pjFmt">${opt(Object.entries(FORMATS).map(([k, v]) => [k, v[2]]), '1080x1350')}</select><button class="btn pri" id="pjNew">새 프로젝트</button><label class="btn">프로젝트 파일(.ctoon) 불러오기<input type="file" id="pjImp" accept=".ctoon,.zip" hidden></label><span class="sub" style="margin:0">편집 중에는 자동 저장되고, ‘저장’을 누를 때마다 되돌릴 수 있는 버전이 남아요.</span></div>
  <div class="grid" style="margin-top:10px;--cell:230px;--th:240px">${pr.map(p => `<div class="tile ${p.id === cur ? 'sel' : ''}" style="cursor:default">${p.thumb ? `<img src="/files/${p.thumb}?t=${encodeURIComponent(p.updatedAt)}">` : '<div style="height:240px"></div>'}<div><b>${esc(p.name)}</b></div><div class="sub" style="margin:0;font-size:14px">${p.cuts}컷 · ${esc(p.format || '')} · ${esc((p.updatedAt || '').replace('T', ' ').slice(0, 16))}</div>
    <div class="row" style="justify-content:center;gap:4px;margin-top:4px"><button class="btn sm pri" data-o="${p.id}">열기</button><button class="btn sm" data-d="${p.id}">복제</button><button class="btn sm" data-v="${p.id}">버전</button><a class="btn sm" href="/api/projects/${p.id}/export">파일로</a><button class="btn sm danger" data-x="${p.id}">삭제</button></div></div>`).join('') || '<p class="sub">프로젝트가 없어요.</p>'}</div>`;
  $('#pjNew', root).onclick = async () => { await useProject(newProject($('#pjName', root).value || '새 만화', $('#pjFmt', root).value)); location.hash = '#editor'; };
  $('#pjImp', root).onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { const r = await api('/api/projects/import', { form: form({ file: f }) }); await refresh(); toast(`불러왔어요: ${r.project.name}`); pageProjects(root); } catch (er) { toast('불러오기 실패: ' + er.message); } };
  $$('[data-o]', root).forEach(b => b.onclick = async () => { await openProject(b.dataset.o); location.hash = '#editor'; });
  $$('[data-d]', root).forEach(b => b.onclick = async () => { await api(`/api/projects/${b.dataset.d}/duplicate`, { method: 'POST' }); pageProjects(root); });
  $$('[data-x]', root).forEach(b => b.onclick = async () => { if (!await confirmBox('이 프로젝트를 지울까요? (휴지통 폴더로 옮겨져서 되살릴 수 있어요)')) return; await api(`/api/projects/${b.dataset.x}`, { method: 'DELETE' }); if (E.pj?.id === b.dataset.x) { E.pj = null; localStorage.removeItem('ct.project'); } pageProjects(root); });
  $$('[data-v]', root).forEach(b => b.onclick = async () => { const r = await api(`/api/projects/${b.dataset.v}`); modal(`<h3 style="margin:0">저장된 버전 — ${esc(r.project.name)}</h3><table class="t">${r.snapshots.map(s => `<tr><td>${esc(s.file)}</td><td>${(s.size / 1024).toFixed(0)} KB</td><td><button class="btn sm" data-rs="${esc(s.file)}">이 버전으로 되돌리기</button></td></tr>`).join('') || '<tr><td>버전이 없어요</td></tr>'}</table><div class="row" style="justify-content:flex-end"><button class="btn" data-c>닫기</button></div>`, (m, close) => { $('[data-c]', m).onclick = close;
    $$('[data-rs]', m).forEach(x => x.onclick = async () => { if (!await confirmBox('이 버전으로 되돌릴까요? 지금 상태도 버전으로 남겨 둡니다.')) return; await api(`/api/projects/${b.dataset.v}/restore`, { json: { snapshot: x.dataset.rs } }); if (E.pj?.id === b.dataset.v) await openProject(b.dataset.v); toast('되돌렸어요'); close(); pageProjects(root); }); }); });
}
void imgReady; void clone; void buildPose; void isCouple; void LAYOUT; void renderCutReady; void exprLabel; void QUALITY;
