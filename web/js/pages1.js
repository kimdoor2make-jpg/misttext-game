// 화면: 홈 · 캐릭터 스튜디오 · 표정 및 포즈 라이브러리(쇼케이스/표정/포즈) · 이미지 가져오기
import { $, $$, esc, toast, modal, confirmBox, badge, opt, STATUS } from './ui.js';
import { S, api, form, refresh, assetUrl, variationUrl, img, imgReady } from './store.js';
import { drawExpr, drawPose, liveCanvases, registerComposed, openDrawModal, qcTable, exprLabel, poseLabel, charName, VIEW_SRC, QUALITY } from './common.js';
import { isCouple, buildPose } from './poses.js';
import { EXPR } from './rig.js';

const P = { libTab: 'show', f: { char: '', cat: 'pose', status: '', view: '', expr: '', pose: '', fav: false, q: '' }, ex: { char: 'husband', k: 65 }, po: { char: 'husband', compose: false, kind: 'basic' } };
export function assetStats() {
  const lib = Object.values(S.library); const c = { master: 0, approved: 0, provisional: 0, rejected: 0 }; lib.forEach(a => { c[a.status] = (c[a.status] || 0) + 1; });
  const views = []; for (const [cid, ch] of Object.entries(S.characters)) for (const [v, st] of Object.entries(ch.views)) views.push({ char: cid, view: v, status: st });
  const approx = []; for (const p of S.catalog.poses) { const q = buildPose(p.id, { char: 'husband' })?.quality; if (q === 'approx') approx.push(p); }
  return { ...c, total: lib.length, viewsMissing: views.filter(v => v.status === 'missing'), viewsAuto: views.filter(v => v.status.startsWith('auto')), approxPoses: approx };
}

// ---------- 홈 ----------
export async function pageHome(root) {
  const st = assetStats(); const pr = (await api('/api/projects')).projects; const v = S.masterVerify;
  root.innerHTML = `<h2>CoupleToon Studio</h2><p class="sub">우리 부부의 일상을, 우리 캐릭터 그림체 그대로 — 인스타툰과 릴스로.</p>
  <div class="row"><div class="card" style="width:340px"><img src="/files/master/master_view.png" style="width:100%;border-radius:10px"><div style="margin-top:4px">${v?.ok ? '<b class="st-pass">✔ 마스터 원본 보존 확인</b>' : '<b class="st-fail">✖ 마스터 원본 확인 실패</b>'}<br><span class="sub" style="font-size:14px">SHA-256 ${esc((S.master?.sha256 || '').slice(0, 16))}… · 원본은 읽기 전용으로 보관</span></div></div>
  <div class="col grow"><div class="card"><h3 style="margin:0 0 6px">바로 시작</h3><div class="row"><a class="btn pri" href="#story">① 이야기로 만화 만들기</a><a class="btn" href="#editor">② 만화 편집 이어하기</a><a class="btn" href="#reels">③ 릴스 만들기</a><a class="btn" href="#import">그림 가져오기</a></div>
    <p class="note" style="margin-top:8px">순서: 이야기 입력 → 컷 구성 → 캐릭터·배경 자동 배치 → 부족한 그림 확인 → 직접 수정 → 검수 → 내보내기. 모든 단계는 인터넷 없이 이 컴퓨터 안에서만 돌아갑니다.</p></div>
  <div class="card"><h3 style="margin:0 0 6px">에셋 현황</h3><div class="kv"><b>마스터 기준(원본에서 그대로 잘라 낸 것)</b><span>${st.master}개</span><b>사용자 승인</b><span>${st.approved}개</span><b>임시(자동 조합·가져오기, 승인 대기)</b><span>${st.provisional}개</span><b>반려</b><span>${st.rejected}개</span>
    <b>미완성 — 없는 시점</b><span>${st.viewsMissing.length}개 (정면·옆면·위 등)</span><b>미완성 — 근사로만 표현되는 포즈</b><span>${st.approxPoses.length}개 (${st.approxPoses.map(p => esc(p.label)).join(', ')})</span></div></div>
  <div class="card"><h3 style="margin:0 0 6px">이 컴퓨터</h3><div class="kv"><b>영상 인코더(FFmpeg)</b><span>${S.env.ffmpeg ? '<span class="st-pass">사용 가능</span>' : '<span class="st-fail">없음 — 릴스 MP4 불가</span>'}</span><b>외부 AI 서비스</b><span>연결 안 됨 (이야기·그림을 밖으로 보내지 않아요)</span><b>자료 폴더</b><span style="font-size:14px">${esc(S.env.dataDir)}</span><b>버전</b><span>${esc(S.version)}</span></div></div></div></div>
  <h3>최근 프로젝트</h3><div class="grid" style="--cell:190px;--th:200px">${pr.slice(0, 8).map(p => `<a class="tile" href="#editor" data-open="${p.id}" style="text-decoration:none;color:inherit">${p.thumb ? `<img src="/files/${p.thumb}?t=${encodeURIComponent(p.updatedAt)}">` : '<div style="height:200px"></div>'}<div>${esc(p.name)}</div><div class="sub" style="font-size:14px;margin:0">${p.cuts}컷 · ${esc((p.updatedAt || '').replace('T', ' ').slice(5, 16))}</div></a>`).join('') || '<p class="sub">아직 없어요. ‘이야기로 만화 만들기’부터 시작해 보세요.</p>'}</div>`;
  $$('[data-open]', root).forEach(a => a.onclick = () => localStorage.setItem('ct.project', a.dataset.open));
}

// ---------- 캐릭터 스튜디오 (Identity Lock · 시점) ----------
export async function pageCharacter(root) {
  const m = S.master, v = S.masterVerify; const VL = Object.fromEntries(S.catalog.views.map(x => [x.id, x.label]));
  const card = (cid, ch) => `<div class="card grow" style="min-width:430px"><div class="row" style="align-items:center"><canvas data-live data-char="${cid}" data-view="r45" width="220" height="220" style="width:110px;height:110px"></canvas><div><h3 style="margin:0">${esc(ch.name)} <span class="sub" style="font-size:16px">(${esc(ch.nickname || '')})</span></h3><div class="sub" style="margin:0;font-size:14px">고유 ID ${esc(ch.uid)}</div><div>${(ch.traits || []).map(t => `<span class="badge b-auto">${esc(t)}</span>`).join(' ')}</div></div></div>
    <h3>정체성 잠금 (Identity Lock)</h3><p class="sub" style="margin:0">${esc(ch.identity.policy)}</p>
    <table class="t"><tr><th>항목</th><th>마스터 실측값</th><th>허용 오차</th></tr>${Object.entries(ch.identity.locked).map(([k, x]) => `<tr><td>${esc(x.label)}</td><td>${typeof x.value === 'string' && x.value[0] === '#' ? `<span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:${x.value};border:1px solid #0003;vertical-align:middle"></span> ${x.value}` : esc(x.value)}</td><td><input type="number" data-tol="${cid}:${k}" step="${x.tolDeltaE != null ? 1 : 0.01}" min="0" value="${x.tolDeltaE ?? x.tol}" style="width:76px"> ${x.tolDeltaE != null ? 'ΔE' : '(비율)'}</td></tr>`).join('')}</table>
    <div class="row" style="margin:6px 0"><button class="btn sm" data-savetol="${cid}">허용 오차 저장 (승인 필요)</button></div>
    ${ch.identity.fixedParts ? `<p class="sub" style="margin:0">고정 부품: ${esc((ch.identity.fixedParts || []).join(', '))} · 좌우 반전 주의: ${esc((ch.identity.asymmetricParts || []).join(', ') || '없음')}</p>` : ''}
    <h3>시점</h3><table class="t"><tr><th>시점</th><th>상태</th><th>미리보기</th><th></th></tr>${Object.entries(ch.views).map(([vw, stt]) => { const [b, l] = VIEW_SRC[stt] || ['missing', stt]; const can = ['r45', 'l45', 'back'].includes(vw);
      return `<tr><td>${esc(VL[vw] || vw)}</td><td>${badge(b, l)}</td><td>${can ? `<canvas data-live data-char="${cid}" data-view="${vw}" width="150" height="150" style="width:75px;height:75px"></canvas>` : '<span class="sub">그림 필요 — ‘이미지 가져오기’로 등록</span>'}</td><td>${stt.startsWith('auto') ? `<button class="btn sm" data-appview="${cid}:${vw}">이대로 승인</button>` : stt === 'user_approved' ? `<button class="btn sm" data-unview="${cid}:${vw}">승인 취소</button>` : ''}</td></tr>`; }).join('')}</table>
    ${cid === 'wife' ? '<p class="note">아내의 리본은 한쪽에만 있어서, 좌우 반전(왼쪽 45°)하면 리본이 반대편으로 갑니다. 그대로 써도 되는지 직접 보고 승인해 주세요.</p>' : '<p class="note">뒷모습은 주둥이·안경을 털색으로 덮은 자동 추정입니다. 실제 뒷모습 그림을 가져오면 교체할 수 있어요.</p>'}</div>`;
  root.innerHTML = `<h2>캐릭터 스튜디오</h2><p class="sub">마스터 레퍼런스가 모든 그림의 기준입니다. 프로그램은 이 원본을 다시 해석하거나 ‘개선’하지 않습니다.</p>
  <div class="row"><div class="card" style="width:520px"><img src="/files/master/master_view.png" style="width:100%;border-radius:10px">
    <div class="kv" style="margin-top:6px"><b>원본 파일</b><span>${esc(m.file)} (${m.width}×${m.height}, ${esc(m.format)})</span><b>등록</b><span>${esc(m.registeredAt)}</span><b>무결성</b><span>${v.ok ? '<span class="st-pass">✔ 등록 당시와 동일 (SHA-256 일치)</span>' : '<span class="st-fail">✖ 원본이 달라졌어요</span>'}</span><b>보관</b><span>읽기 전용 · ${esc(m.policy)}</span></div>
    <details style="margin-top:6px"><summary>마스터 레퍼런스 교체…</summary><p class="note">교체는 그림체 기준 전체를 바꾸는 일이에요. 이전 원본은 지워지지 않고 보관됩니다. 사용자 승인 없이는 절대 바뀌지 않습니다.</p><input type="file" id="mFile" accept="image/*"> <button class="btn sm danger" id="mReplace">교체 (승인 필요)</button></details></div>
  <div class="card grow" style="min-width:320px"><h3 style="margin:0">분석 결과 (JSON)</h3><p class="sub" style="margin:0">픽셀 측정값이며 추정이 섞인 항목은 한계(limitations)에 적었습니다.</p><pre class="code" style="max-height:470px">${esc(JSON.stringify(S.analysis, null, 1))}</pre></div></div>
  <div class="row" style="margin-top:12px">${Object.entries(S.characters).map(([cid, ch]) => card(cid, ch)).join('')}</div>`;
  const off = liveCanvases(root, c => drawExpr(c, { char: c.dataset.char, expr: 'neutral', view: c.dataset.view === 'back' ? 'back' : undefined, flipX: c.dataset.view === 'l45' }));
  $$('[data-savetol]', root).forEach(b => b.onclick = async () => { const cid = b.dataset.savetol; const tol = {}; $$(`[data-tol^="${cid}:"]`, root).forEach(i => { tol[i.dataset.tol.split(':')[1]] = +i.value; });
    if (!await confirmBox(`${charName(cid)}의 정체성 허용 오차를 바꿀까요? 실측값 자체는 바뀌지 않습니다.`)) return; await api(`/api/characters/${cid}`, { method: 'PUT', json: { confirm: 'yes', tolerances: tol } }); await refresh(); toast('저장했어요'); });
  const setView = async (key, s, msg) => { const [cid, vw] = key.split(':'); if (!await confirmBox(msg)) return; await api(`/api/characters/${cid}`, { method: 'PUT', json: { confirm: 'yes', views: { [vw]: s } } }); await refresh(); window.CT.route(); };
  $$('[data-appview]', root).forEach(b => b.onclick = () => setView(b.dataset.appview, 'user_approved', '자동으로 만든 이 시점을 그대로 써도 된다고 승인할까요?'));
  $$('[data-unview]', root).forEach(b => b.onclick = () => { const [, vw] = b.dataset.unview.split(':'); setView(b.dataset.unview, vw === 'back' ? 'auto_estimate' : 'auto_flip', '승인을 취소하고 ‘자동’ 상태로 되돌릴까요?'); });
  $('#mReplace', root).onclick = async () => { const f = $('#mFile', root).files[0]; if (!f) { toast('새 원본 이미지를 골라 주세요'); return; } if (!await confirmBox('마스터 레퍼런스를 교체하면 그림체의 기준이 바뀝니다. 정말 교체할까요?')) return; await api('/api/master/register', { form: form({ image: f, confirm: 'yes', note: '사용자 교체' }) }); await refresh(); toast('교체했어요. 에셋을 다시 추출하려면 프로그램을 다시 실행하세요.'); window.CT.route(); };
  return off;
}

// ---------- 표정 및 포즈 라이브러리 ----------
export async function pageLibrary(root) {
  const tabs = [['show', '캐릭터 쇼케이스'], ['expr', '표정 스튜디오 (30종)'], ['pose', '포즈 스튜디오 (42종)']];
  root.innerHTML = `<h2>표정 및 포즈 라이브러리</h2><div class="tabs">${tabs.map(([k, l]) => `<button class="btn ${P.libTab === k ? 'on' : ''}" data-lt="${k}">${l}</button>`).join('')}<a class="btn" href="#import">+ 이미지 가져오기</a></div><div id="libBody"></div>`;
  let off = null; const body = $('#libBody', root); const go = () => { off?.(); off = (P.libTab === 'show' ? showcase : P.libTab === 'expr' ? exprStudio : poseStudio)(body); };
  $$('[data-lt]', root).forEach(b => b.onclick = () => { P.libTab = b.dataset.lt; $$('[data-lt]', root).forEach(x => x.classList.toggle('on', x === b)); go(); }); go();
  return () => off?.();
}
function showcase(body) {
  const f = P.f; const lib = Object.values(S.library);
  const list = lib.filter(a => (!f.cat || a.category === f.cat) && (!f.status || a.status === f.status) && (!f.char || (f.char === 'couple' ? (a.chars || []).length > 1 : (a.chars || []).includes(f.char))) && (!f.view || a.view === f.view) && (!f.expr || (a.expr || []).includes(f.expr)) && (!f.pose || (a.pose || []).includes(f.pose)) && (!f.fav || a.favorite) && (!f.q || (a.label + a.id + (a.tags || []).join(' ')).includes(f.q)));
  const st = assetStats();
  body.innerHTML = `<div class="card row" style="align-items:center;gap:8px">
    <select data-f="char">${opt([['', '캐릭터 전체'], ['husband', '남편'], ['wife', '아내'], ['couple', '둘이 함께']], f.char)}</select><select data-f="cat">${opt([['', '종류 전체'], ['pose', '캐릭터'], ['effect', '효과'], ['prop', '소품'], ['text', '글자'], ['background', '배경']], f.cat)}</select>
    <select data-f="expr">${opt([['', '표정 전체'], ...S.catalog.expressions.map(x => [x.id, x.label])], f.expr)}</select><select data-f="pose">${opt([['', '행동 전체'], ...S.catalog.poses.map(x => [x.id, x.label])], f.pose)}</select>
    <select data-f="view">${opt([['', '시점 전체'], ...S.catalog.views.map(x => [x.id, x.label])], f.view)}</select><select data-f="status">${opt([['', '상태 전체'], ...Object.entries(STATUS).filter(([k]) => !['missing', 'builtin'].includes(k))], f.status)}</select>
    <label class="f" style="font-size:16px"><input type="checkbox" data-f="fav" ${f.fav ? 'checked' : ''}>즐겨찾기만</label><input type="text" data-f="q" placeholder="이름·태그 검색" value="${esc(f.q)}" style="width:130px">
    <span class="sub" style="margin:0">${list.length}개 표시 · 마스터 ${st.master} / 승인 ${st.approved} / 임시 ${st.provisional} / 반려 ${st.rejected}</span></div>
  <div class="grid" style="margin-top:10px;--th:150px">${list.map(a => `<div class="tile" data-a="${a.id}"><img src="${assetUrl(a.id)}" loading="lazy"><span class="fav">${a.favorite ? '★' : ''}</span><div>${esc(a.label)}</div>${badge(a.status)}${a.viewSource && a.viewSource !== 'master' ? ' ' + badge(...(VIEW_SRC[a.viewSource] || ['auto', a.viewSource])) : ''}</div>`).join('') || '<p class="sub">조건에 맞는 에셋이 없어요.</p>'}</div>`;
  $$('[data-f]', body).forEach(n => n.onchange = () => { f[n.dataset.f] = n.type === 'checkbox' ? n.checked : n.value; showcase(body); });
  $$('.tile[data-a]', body).forEach(t => t.onclick = () => assetDetail(t.dataset.a, () => showcase(body)));
  return null;
}
export function assetDetail(aid, onChange) {
  const a = S.library[aid]; if (!a) return; const an = a.analysis || {}; const isMaster = a.source === 'master'; const rigChar = (a.chars || []).length === 1 ? a.chars[0] : null;
  modal(`<div class="row" style="align-items:center"><h3 style="margin:0">${esc(a.label)}</h3>${badge(a.status)} <span class="sub" style="margin:0">${esc(a.id)}</span><span style="flex:1"></span><button class="btn sm" id="adClose">닫기</button></div>
  <div class="cmp" style="margin-top:8px"><div><b>마스터 기준</b><br><canvas id="adRef" style="max-width:100%;max-height:52vh"></canvas><div class="sub" style="margin:0;font-size:14px" id="adRefNote"></div></div><div><b>이 에셋</b> <span class="sub" id="adMode" style="margin:0;font-size:14px"></span><br><div style="overflow:auto;max-height:52vh;border:2px solid var(--line);border-radius:12px;background:var(--paper)"><img id="adImg" src="${assetUrl(aid)}" style="width:100%;display:block;border:0;border-radius:0"></div></div></div>
  <div class="row" style="margin-top:8px;align-items:center"><label class="f"><span style="min-width:0">확대</span><input type="range" id="adZoom" min="100" max="400" value="100"></label>
    <label class="f"><span style="min-width:0">보기</span><select id="adView"><option value="asset">현재</option><option value="hd">손그림 보정 켜기</option><option value="var">손그림 변형(Variation)</option><option value="orig">가공 전 원본 파일</option>${(a.versions || []).map((v, i) => `<option value="ver:${i}">이전 버전 ${i + 1} (${esc((v.at || '').slice(5, 16))})</option>`).join('')}</select></label>
    <label class="f"><span style="min-width:0">강도</span><input type="range" id="adStr" min="0" max="100" value="40"></label></div>
  <div class="row" style="margin-top:6px"><div class="card grow"><div class="kv"><b>출처</b><span>${esc({ master: '마스터에서 그대로 추출', composed: '부품 조합(자동)', import: '가져온 이미지', edit: '직접 수정본' }[a.source] || a.source)}</span><b>캐릭터</b><span>${(a.chars || []).map(charName).join(', ') || '-'}</span><b>표정 / 행동</b><span>${(a.expr || []).map(exprLabel).join(', ') || '-'} / ${(a.pose || []).map(poseLabel).join(', ') || '-'}</span>
      <b>시점</b><span>${esc(S.catalog.views.find(v => v.id === a.view)?.label || a.view || '-')} ${a.viewSource ? badge(...(VIEW_SRC[a.viewSource] || ['auto', a.viewSource])) : ''}</span><b>크기</b><span>${a.w}×${a.h}px</span><b>선 굵기</b><span>${an.lineWidth ? `중앙값 ${an.lineWidth.median.toFixed(0)}px (키의 ${(an.lineWidthRel * 100).toFixed(2)}%), 불균일 ${an.lineWidth.cv.toFixed(2)}` : '-'}</span>
      <b>색</b><span>${(an.palette || []).slice(0, 6).map(p => `<span title="${p.hex}" style="display:inline-block;width:18px;height:18px;border-radius:5px;background:${p.hex};border:1px solid #0002"></span>`).join(' ')}</span><b>태그</b><span><input type="text" id="adTags" value="${esc((a.tags || []).join(', '))}" style="width:100%"></span></div></div>
    <div class="col" style="min-width:230px">${isMaster ? '<p class="note" style="margin:0">마스터 기준 에셋은 상태를 바꾸거나 지울 수 없어요.</p>' : `<div class="row"><button class="btn sm pri" data-st="approved">✔ 승인</button><button class="btn sm" data-st="provisional">임시로</button><button class="btn sm danger" data-st="rejected">✖ 반려</button></div>`}
      <div class="row"><button class="btn sm" id="adFav">${a.favorite ? '★ 즐겨찾기 해제' : '☆ 즐겨찾기'}</button><button class="btn sm" id="adEdit">✎ 직접 수정</button><button class="btn sm" id="adQc">검수 실행</button>${isMaster ? '' : '<button class="btn sm danger" id="adDel">삭제</button>'}</div></div></div><div id="adQcOut"></div>`, async (el, close) => {
    $('#adClose', el).onclick = close; const im = $('#adImg', el);
    // 마스터 비교: 마스터 에셋이면 원본 시트에서 같은 영역을, 아니면 해당 캐릭터의 마스터 기본 그림을 보여 준다.
    const ref = $('#adRef', el), rctx = ref.getContext('2d'); const mv = await imgReady('/files/master/master_view.png');
    if (a.masterBBox) { const [x0, y0, x1, y1] = a.masterBBox; ref.width = (x1 - x0) * 2; ref.height = (y1 - y0) * 2; rctx.imageSmoothingQuality = 'high'; rctx.drawImage(mv, x0, y0, x1 - x0, y1 - y0, 0, 0, ref.width, ref.height); $('#adRefNote', el).textContent = '마스터 시트의 같은 위치(수정 없는 원본 픽셀)'; }
    else { const base = rigChar ? S.characters[rigChar]?.rig.asset : null; const bi = base ? await imgReady(assetUrl(base)) : mv; ref.width = bi.width; ref.height = bi.height; rctx.fillStyle = S.pal.paper; rctx.fillRect(0, 0, ref.width, ref.height); rctx.drawImage(bi, 0, 0); $('#adRefNote', el).textContent = base ? `${charName(rigChar)}의 마스터 기본 그림` : '마스터 시트 전체'; }
    const upd = async () => { const mode = $('#adView', el).value, s = +$('#adStr', el).value; let url = assetUrl(aid), note = '';
      if (mode === 'hd') { const r = await api('/api/handdrawn/preview', { form: form({ asset: aid, params: { strength: s / 100, auto: true }, seed: 7 }), raw: true }); const info = JSON.parse(r.headers.get('X-HD-Info') || '{}'); url = URL.createObjectURL(await r.blob()); note = info.handdrawnScore != null ? `이미 손그림인 정도 ${info.handdrawnScore} → 실제 적용 강도 ${info.effectiveStrength} (손그림일수록 자동으로 최소화)` : ''; }
      else if (mode === 'var') { url = variationUrl(aid, '', s, 11); note = `변형 강도 ${s} · 눈·안경·주둥이·리본은 보호`; }
      else if (mode === 'orig') url = `/files/assets/${a.files.original}`; else if (mode.startsWith('ver:')) url = `/files/assets/${a.versions[+mode.slice(4)].file}`;
      im.src = url; $('#adMode', el).textContent = note; };
    $('#adView', el).onchange = upd; $('#adStr', el).onchange = upd; $('#adZoom', el).oninput = (e) => { im.style.width = e.target.value + '%'; };
    const patch = async (p, msg) => { const r = await api(`/api/assets/${aid}`, { method: 'PATCH', json: p }); S.library[aid] = r.asset; S.counts = r.counts; toast(msg); close(); onChange?.(); };
    $$('[data-st]', el).forEach(b => b.onclick = () => patch({ status: b.dataset.st }, `상태: ${STATUS[b.dataset.st]}`));
    $('#adFav', el).onclick = () => patch({ favorite: !a.favorite }, a.favorite ? '즐겨찾기 해제' : '즐겨찾기에 추가'); $('#adTags', el).onchange = async (e) => { const r = await api(`/api/assets/${aid}`, { method: 'PATCH', json: { tags: e.target.value.split(',').map(s => s.trim()).filter(Boolean) } }); S.library[aid] = r.asset; toast('태그 저장'); };
    $('#adEdit', el).onclick = () => { close(); openDrawModal(aid, () => onChange?.()); };
    $('#adQc', el).onclick = async () => { const r = await api('/api/qc', { form: form({ asset: aid, char: rigChar || '', fullBody: a.fullBody && rigChar ? '1' : '0', save: '1' }) }); $('#adQcOut', el).innerHTML = qcTable(r.report); };
    const del = $('#adDel', el); if (del) del.onclick = async () => { if (!await confirmBox('이 에셋을 지울까요? (휴지통 폴더로 옮겨져서 되살릴 수 있어요)')) return; await api(`/api/assets/${aid}`, { method: 'DELETE' }); await refresh(); toast('지웠어요'); close(); onChange?.(); };
  });
}
function exprStudio(body) {
  const x = P.ex; const reg = (id) => S.library[`${x.char}_expr_${id}`];
  body.innerHTML = `<div class="card row" style="align-items:center"><label class="f"><span style="min-width:0">캐릭터</span><select id="exChar">${opt([['husband', '남편'], ['wife', '아내']], x.char)}</select></label><label class="f"><span style="min-width:0">감정 강도</span><input type="range" id="exK" min="0" max="100" step="5" value="${x.k}"><b id="exKv">${x.k}</b></label>
    <button class="btn sm" id="exAll">30종 모두 임시 에셋으로 등록</button><span class="sub" style="margin:0">눈·입·눈썹·볼·감정 기호만 바꿔요. 눈 위치·안경·리본·몸은 마스터 그대로입니다.</span></div>
  <div class="grid" style="margin-top:10px;--cell:150px;--th:140px">${S.catalog.expressions.map(e => `<div class="tile" data-e="${e.id}"><canvas data-live data-expr="${e.id}" width="300" height="280"></canvas><div>${esc(e.label)}</div>${e.id === 'neutral' ? badge('master', '마스터 원본') : reg(e.id) ? badge(reg(e.id).status) : badge('auto', '조합(미등록)')}</div>`).join('')}</div>`;
  const off = liveCanvases(body, c => drawExpr(c, { char: x.char, expr: c.dataset.expr, intensity: x.k }));
  $('#exChar', body).onchange = (e) => { x.char = e.target.value; off(); exprStudio(body); }; $('#exK', body).oninput = (e) => { x.k = +e.target.value; $('#exKv', body).textContent = x.k; $$('canvas[data-live]', body).forEach(c => drawExpr(c, { char: x.char, expr: c.dataset.expr, intensity: x.k })); };
  $$('.tile[data-e]', body).forEach(t => t.onclick = () => { const id = t.dataset.e; const sp = EXPR[id](x.k / 100);
    modal(`<h3 style="margin:0">${charName(x.char)} · ${exprLabel(id)}</h3><div class="cmp"><div><b>마스터 원본(평상시)</b><br><canvas id="exA" width="560" height="520" style="width:100%"></canvas></div><div><b>${exprLabel(id)} (강도 ${x.k})</b><br><canvas id="exB" width="560" height="520" style="width:100%"></canvas></div></div>
      <p class="sub">조합: 눈 ${esc(sp.eyes || '원본')} · 입 ${esc(sp.mouth || '원본')}${sp.brows ? ' · 눈썹 ' + esc(sp.brows) : ''}${sp.blush ? ' · 볼터치' : ''}${sp.fx?.length ? ' · 기호 ' + sp.fx.map(f => esc(f[0])).join(', ') : ''}</p>
      <div class="row" style="justify-content:flex-end"><button class="btn" data-x>닫기</button>${id === 'neutral' ? '' : '<button class="btn pri" data-r>임시 에셋으로 등록</button>'}</div>`, (el, close) => { const d = () => { drawExpr($('#exA', el), { char: x.char, expr: 'neutral' }); return drawExpr($('#exB', el), { char: x.char, expr: id, intensity: x.k }); }; if (!d()) setTimeout(d, 500);
      $('[data-x]', el).onclick = close; const r = $('[data-r]', el); if (r) r.onclick = async () => { const a = await registerComposed('expr', { char: x.char, expr: id, intensity: x.k }); toast(`등록: ${a.label} (임시 · 승인 대기)`); close(); off(); exprStudio(body); }; }); });
  $('#exAll', body).onclick = async () => { const b = $('#exAll', body); b.disabled = true; let n = 0; for (const e of S.catalog.expressions) { if (e.id === 'neutral' || reg(e.id)) continue; b.textContent = `등록 중… ${++n}`; await registerComposed('expr', { char: x.char, expr: e.id, intensity: x.k }); } toast(`${charName(x.char)} 표정 ${n}개를 임시 에셋으로 등록했어요`); off(); exprStudio(body); };
  return off;
}
function poseStudio(body) {
  const x = P.po; const list = S.catalog.poses.filter(p => p.kind === x.kind); const rid = (p) => `${isCouple(p.id) ? 'couple' : x.char}_pose_${p.id}`;
  body.innerHTML = `<div class="card row" style="align-items:center"><div class="tabs" style="margin:0">${[['basic', '기본 10'], ['daily', '생활 18'], ['couple', '부부 14']].map(([k, l]) => `<button class="btn sm ${x.kind === k ? 'on' : ''}" data-pk="${k}">${l}</button>`).join('')}</div>
    <label class="f"><span style="min-width:0">${x.kind === 'couple' ? '주도하는 쪽' : '캐릭터'}</span><select id="poChar">${opt([['husband', '남편'], ['wife', '아내']], x.char)}</select></label><label class="f"><input type="checkbox" id="poCompose" ${x.compose ? 'checked' : ''}><span style="min-width:0">마스터 완성 포즈 대신 조합으로 보기</span></label>
    <button class="btn sm" id="poAll">이 목록 모두 임시 에셋으로 등록</button></div>
  <p class="note" style="margin:8px 0">2등신 캐릭터라 사람 같은 관절(뼈대·IK)은 쓰지 않아요. 마스터에 완성 포즈가 있으면 그대로 쓰고, 없으면 마스터 몸에 기울임·눕힘·뭉툭한 팔·소품을 조합합니다. <b>근사</b> 표시는 조합으로는 어색할 수 있어 완성형 그림을 가져오길 권하는 포즈예요.</p>
  <div class="grid" style="--cell:230px;--th:220px">${list.map(p => `<div class="tile" data-p="${p.id}"><canvas data-live data-pose="${p.id}" width="460" height="460" style="height:220px"></canvas><div>${esc(p.label)}</div><span data-q="${p.id}"></span> ${S.library[rid(p)] ? badge(S.library[rid(p)].status, '등록됨·' + STATUS[S.library[rid(p)].status]) : ''}</div>`).join('')}</div>`;
  const o = () => ({ char: x.char, lead: x.char, compose: x.compose });
  const off = liveCanvases(body, c => { const r = drawPose(c, c.dataset.pose, o(), { transparent: false }); const q = $(`[data-q="${c.dataset.pose}"]`, body); if (q && r.quality) q.innerHTML = badge(...QUALITY[r.quality]) + (r.usesFlip ? ' ' + badge('auto', '좌우 반전 포함') : ''); });
  $$('[data-pk]', body).forEach(b => b.onclick = () => { x.kind = b.dataset.pk; off(); poseStudio(body); }); $('#poChar', body).onchange = (e) => { x.char = e.target.value; off(); poseStudio(body); }; $('#poCompose', body).onchange = (e) => { x.compose = e.target.checked; off(); poseStudio(body); };
  const regOne = async (id) => registerComposed('pose', { pose: id, ...o() });
  $$('.tile[data-p]', body).forEach(t => t.onclick = async () => { const id = t.dataset.p; if (!await confirmBox(`‘${poseLabel(id)}’ 포즈를 임시 에셋으로 등록할까요? (만화 편집기의 ‘포즈’ 탭에서는 등록 없이도 바로 쓸 수 있어요)`)) return; const a = await regOne(id); toast(`등록: ${a.label} (임시)`); off(); poseStudio(body); });
  $('#poAll', body).onclick = async () => { const b = $('#poAll', body); b.disabled = true; let n = 0; for (const p of list) { if (S.library[rid(p)]) continue; b.textContent = `등록 중… ${++n}`; await regOne(p.id); } toast(`${n}개 포즈를 임시 에셋으로 등록했어요`); off(); poseStudio(body); };
  return off;
}

// ---------- 이미지 가져오기 (Image Import Studio) ----------
export async function pageImport(root, preset = {}) {
  const st = { file: null, opts: { removeBg: 'auto', removeShadow: true, trim: true, normalize: true, targetHeight: 1300, keepLargestOnly: false }, meta: { label: '', category: 'pose', chars: [], expr: '', pose: '', view: 'r45', tags: '', fullBody: true, ...preset }, rep: null };
  root.innerHTML = `<h2>이미지 가져오기</h2><p class="sub">직접 그렸거나 다른 곳(ChatGPT 등)에서 만든 그림을 에셋으로 등록해요. 원본 파일은 그대로 보관하고, 배경 제거·여백 정리는 사본에만 적용합니다. 선과 색연필 질감에는 손대지 않아요.</p>
  <div class="row"><div class="card col" style="width:360px"><input type="file" id="imFile" accept="image/png,image/jpeg,image/webp,image/svg+xml">
    <h3 style="margin:6px 0 0">가공 옵션</h3><label class="f"><span>배경 제거</span><select id="imBg">${opt([['auto', '자동(단색 배경이면 제거)'], ['none', '하지 않음(이미 투명)'], ['force', '항상 제거']], 'auto')}</select></label>
    <label class="f"><input type="checkbox" id="imShadow" checked><span style="min-width:0">바닥 그림자도 제거</span></label><label class="f"><input type="checkbox" id="imTrim" checked><span style="min-width:0">여백 잘라 내기</span></label>
    <label class="f"><input type="checkbox" id="imNorm" checked><span style="min-width:0">크기 맞추기 (높이 <input type="number" id="imH" value="1300" style="width:74px">px)</span></label><label class="f"><input type="checkbox" id="imLargest"><span style="min-width:0">가장 큰 덩어리만 남기기</span></label>
    <h3 style="margin:6px 0 0">분류</h3><label class="f"><span>이름</span><input type="text" id="imLabel" value="${esc(st.meta.label)}" style="flex:1"></label><label class="f"><span>종류</span><select id="imCat">${opt([['pose', '캐릭터(표정·포즈)'], ['prop', '소품'], ['effect', '효과'], ['background', '배경'], ['text', '손글씨']], st.meta.category)}</select></label>
    <label class="f"><span>캐릭터</span><select id="imChar">${opt([['', '없음'], ['husband', '남편'], ['wife', '아내'], ['both', '둘이 함께']], (st.meta.chars || []).length > 1 ? 'both' : st.meta.chars?.[0] || '')}</select></label>
    <label class="f"><span>표정</span><select id="imExpr">${opt([['', '-'], ...S.catalog.expressions.map(x => [x.id, x.label])], st.meta.expr)}</select></label><label class="f"><span>행동</span><select id="imPose">${opt([['', '-'], ...S.catalog.poses.map(x => [x.id, x.label])], st.meta.pose)}</select></label>
    <label class="f"><span>시점</span><select id="imView">${opt(S.catalog.views.map(x => [x.id, x.label]), st.meta.view)}</select></label><label class="f"><span>태그</span><input type="text" id="imTags" placeholder="쉼표로 구분" style="flex:1"></label>
    <div class="row"><button class="btn" id="imPrev">미리 보기·검사</button><button class="btn pri" id="imSave" disabled>임시 에셋으로 등록</button></div><p class="note">등록 직후 상태는 ‘임시(승인 대기)’예요. 쇼케이스에서 마스터와 나란히 보고 승인하면 ‘승인됨’이 됩니다.</p></div>
  <div class="col grow" style="min-width:380px"><div class="cmp"><div><b>원본(그대로 보관)</b><br><img id="imA" style="min-height:120px"></div><div><b>가공본</b><br><img id="imB" style="min-height:120px"></div></div><div id="imRep"></div></div></div>`;
  const g = (id) => $('#' + id, root); const opts = () => ({ removeBg: { auto: 'auto', none: false, force: true }[g('imBg').value], removeShadow: g('imShadow').checked, trim: g('imTrim').checked, normalize: g('imNorm').checked, targetHeight: +g('imH').value || 1300, keepLargestOnly: g('imLargest').checked });
  const ch = () => { const v = g('imChar').value; return v === 'both' ? ['husband', 'wife'] : v ? [v] : []; };
  g('imFile').onchange = () => { st.file = g('imFile').files[0]; if (st.file) { g('imA').src = URL.createObjectURL(st.file); if (!g('imLabel').value) g('imLabel').value = st.file.name.replace(/\.[^.]+$/, ''); g('imSave').disabled = true; } };
  g('imPrev').onclick = async () => { if (!st.file) { toast('이미지를 먼저 골라 주세요'); return; } const c = ch();
    try { const r = await api('/api/assets/import/preview', { form: form({ image: st.file, opts: opts(), char: c.length === 1 ? c[0] : '', fullBody: c.length === 1 ? '1' : '0' }) }); st.rep = r.report; g('imB').src = `/files/${r.preview}?t=${Date.now()}`; const rp = r.report;
      g('imRep').innerHTML = `<div class="card" style="margin-top:8px"><b>가공 내역</b>: ${(rp.steps || []).map(s => esc(typeof s === 'string' ? s : s.label || s.step || JSON.stringify(s))).join(' → ') || '변경 없음'}<br><b>크기</b>: ${rp.inputSize?.join('×')} → ${rp.outputSize?.join('×') || ''} · <b>선 굵기</b>: ${rp.analysis?.lineWidth ? rp.analysis.lineWidth.median.toFixed(0) + 'px (키의 ' + (rp.analysis.lineWidthRel * 100).toFixed(2) + '%)' : '-'} · <b>색</b>: ${(rp.analysis?.palette || []).slice(0, 6).map(p => `<span title="${p.hex}" style="display:inline-block;width:16px;height:16px;border-radius:4px;background:${p.hex};border:1px solid #0002"></span>`).join(' ')}
        ${rp.duplicates?.length ? `<p class="note">비슷한 에셋이 이미 있어요: ${rp.duplicates.map(d => `<b>${esc(S.library[d.id]?.label || d.id)}</b>(차이 ${d.distance})`).join(', ')}. 그래도 등록할 수 있어요.</p>` : ''}</div>${qcTable(rp.qc)}`; g('imSave').disabled = false; } catch (e) { toast('미리 보기 실패: ' + e.message); } };
  g('imSave').onclick = async () => { const c = ch(); const meta = { label: g('imLabel').value || '가져온 그림', category: g('imCat').value, chars: c, expr: g('imExpr').value ? [g('imExpr').value] : [], pose: g('imPose').value ? [g('imPose').value] : [], view: g('imView').value, tags: g('imTags').value.split(',').map(s => s.trim()).filter(Boolean), fullBody: c.length === 1 };
    try { const r = await api('/api/assets/import', { form: form({ image: st.file, meta, opts: opts() }) }); await refresh(); toast(`등록했어요: ${r.asset.label} (임시)`); assetDetail(r.asset.id); g('imSave').disabled = true; } catch (e) { toast('등록 실패: ' + e.message); } };
}
void img; void isCouple;
