// 릴스 제작: 만화 컷을 1080×1920 세로 영상으로. 프레임은 브라우저(같은 렌더러)에서 그리고,
// 서버가 FFmpeg으로 MP4(H.264 + AAC)로 묶는다. 과한 애니메이션 없이 대부분 정지 화면 + 작은 움직임.
import { $, $$, esc, toast, opt } from './ui.js';
import { S, api, canvasBlob, form } from './store.js';
import { renderCut, renderCutReady, cutSize, drawHandText, animPlan, fontsReady } from './render.js';
import { shape, rrect, ellipse, HD } from './hd.js';
import { E, ensureProject, save } from './editor.js';
import { defaultReels } from './layout.js';

export const RW = 1080, RH = 1920, TR = 0.38;
const clamp01 = (x) => Math.max(0, Math.min(1, x)); const ease = (u) => u * u * (3 - 2 * u);
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function timeline(pj) { const R = pj.reels; let t = 0; const segs = pj.cuts.map((c, i) => { const d = (c.duration || 3) + (i === pj.cuts.length - 1 ? (R.outro ?? 0.8) : 0); const s = { i, start: t, dur: d }; t += d; return s; }); return { segs, total: t }; }
function frameRect(pj) { const [W, H] = cutSize(pj); if (H / W > 1.6) return { x: 0, y: 0, w: RW, h: RH, full: true }; const w = 1000, h = Math.round(w * H / W); const y = Math.round((RH - h) / 2 - 20); return { x: 40, y, w, h, full: false }; }
const _buf = new Map();
function buf(key, w, h) { let c = _buf.get(key); if (!c || c.width !== w || c.height !== h) { c = mk(w, h); _buf.set(key, c); } return c; }
let _paper = null;
function paperBg(ctx) { ctx.fillStyle = S.pal.paper; ctx.fillRect(0, 0, RW, RH); }

// t초의 프레임을 그린다. q: 미리보기용 축소 배율(1 = 실제 1080×1920)
export function drawReelFrame(ctx, pj, t, q = 1) {
  const R = pj.reels, { segs, total } = timeline(pj); t = Math.max(0, Math.min(total - 1e-3, t)); const seg = segs.find(s => t < s.start + s.dur) || segs[segs.length - 1]; const lt = t - seg.start; const cut = pj.cuts[seg.i];
  const [W, H] = cutSize(pj); const fr = frameRect(pj); const cw = Math.round(W * q * fr.w / W), chh = Math.round(H * q * fr.w / W); const ks = cw / W;
  const only = R.showCaption && R.hideNarration !== false ? (o) => !o.narration : null;      // 자막을 아래에 쓰면 컷 안의 설명 상자는 숨김(중복 방지)
  const cur = buf('cur', cw, chh); let pending = renderCut(cur.getContext('2d'), pj, cut, { t: lt, scale: ks, only });
  let prev = null; const u = seg.i > 0 && R.transition !== 'none' ? clamp01(lt / TR) : 1;
  if (u < 1) { const pc = pj.cuts[seg.i - 1]; prev = buf('prev', cw, chh); pending += renderCut(prev.getContext('2d'), pj, pc, { t: segs[seg.i - 1].dur, scale: ks, only }); }
  ctx.save(); ctx.scale(q, q); paperBg(ctx);
  const z = 1 + (R.zoom ?? 0.04) * clamp01(lt / seg.dur);
  ctx.save(); ctx.beginPath(); if (fr.full) ctx.rect(0, 0, RW, RH); else ctx.roundRect(fr.x, fr.y, fr.w, fr.h, 36); ctx.clip();
  const put = (c, dx, a, zz) => { ctx.save(); ctx.globalAlpha = a; ctx.translate(fr.x + fr.w / 2 + dx, fr.y + fr.h / 2); ctx.scale(zz, zz); ctx.drawImage(c, -fr.w / 2, -fr.h / 2, fr.w, fr.h); ctx.restore(); };
  if (prev) { const e = ease(u); if (R.transition === 'slide') { put(prev, -e * fr.w, 1, 1 + (R.zoom ?? 0.04)); put(cur, (1 - e) * fr.w, 1, z); } else { put(prev, 0, 1, 1 + (R.zoom ?? 0.04)); put(cur, 0, e, z); } } else put(cur, 0, 1, z);
  ctx.restore();
  if (!fr.full) shape(ctx, rrect(fr.x, fr.y, fr.w, fr.h, 36), { fill: null, stroke: S.pal.outline, size: 9, seed: 4141 });
  const font = S.style?.handwriting?.font || 'Gaegu';
  if (R.showTitle && R.title) drawHandText(ctx, R.title, RW / 2, fr.full ? 190 : Math.max(110, fr.y - 96), { font: 'Gaegu Bold', size: 78, maxW: 960, color: S.pal.outline, outline: fr.full ? '#fffdf8' : null, seed: 77 });
  if (R.showCaption && cut.caption) { const a = clamp01((lt - 0.15) / 0.3) * (seg.i < segs.length - 1 ? clamp01((seg.dur - lt) / 0.2 + 0.2) : 1); ctx.save(); ctx.globalAlpha = a; drawHandText(ctx, cut.caption, RW / 2, fr.full ? RH - 250 : Math.min(RH - 150, fr.y + fr.h + 120), { font, size: 54, maxW: 940, color: S.pal.outline, outline: fr.full ? '#fffdf8' : null, seed: 300 + seg.i }); ctx.restore(); }
  const n = segs.length, dy = fr.full ? RH - 90 : RH - 64; for (let i = 0; i < n; i++) shape(ctx, ellipse(RW / 2 + (i - (n - 1) / 2) * 44, dy, 11, 11, 16), { fill: i === seg.i ? S.pal.blush || '#fb8e7b' : '#fffdf8', stroke: S.pal.outline, size: 4, seed: 900 + i, texture: false });
  ctx.restore(); void _paper; void HD;
  return pending;
}
export function sfxSchedule(pj) {
  const { segs } = timeline(pj); const out = []; if (!pj.reels.audio?.autoSfx) return out;
  segs.forEach(s => { const cut = pj.cuts[s.i]; const plan = animPlan(cut); if (s.i > 0 && pj.reels.transition !== 'none') out.push({ t: +s.start.toFixed(2), kind: 'whoosh', volume: 0.22 });
    for (const o of cut.objects) { const a = plan.get(o.id) || {}; if (o.type === 'text' && o.sfx && o.sfxKind) out.push({ t: +(s.start + (a.at || 0.3)).toFixed(2), kind: o.sfxKind, volume: 0.6 }); else if (o.type === 'bubble' && !o.narration) out.push({ t: +(s.start + (a.at || 0.4)).toFixed(2), kind: 'pop', volume: 0.3 }); } });
  return out;
}
export const audioSpec = (pj) => ({ enabled: pj.reels.audio?.enabled !== false, bgm: pj.reels.audio?.bgm || { kind: 'warm', volume: 0.55 }, sfx: sfxSchedule(pj) });

export async function exportReels(pj, onProgress = () => {}, name) {
  await fontsReady(); const fps = pj.reels.fps || 24; const { total } = timeline(pj); const N = Math.round(total * fps);
  const probe = mk(8, 8).getContext('2d'); for (const c of pj.cuts) { await renderCutReady(probe, { ...pj, size: cutSize(pj) }, c, { t: 0, scale: 0.01 }); await renderCutReady(probe, pj, c, { t: 0.2, scale: 0.01 }); }
  const cv = mk(RW, RH), ctx = cv.getContext('2d'); for (let k = 0; k < 40 && drawReelFrame(ctx, pj, 0); k++) await new Promise(r => setTimeout(r, 80));
  const job = (await api('/api/reels/start', { json: { fps, project: pj.id } })).job;
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < 30 && drawReelFrame(ctx, pj, i / fps); k++) await new Promise(r => setTimeout(r, 60));
    const blob = await canvasBlob(cv, 'image/jpeg', 0.92); const r = await fetch(`/api/reels/${job}/frame/${i}`, { method: 'POST', body: blob }); if (!r.ok) throw new Error('프레임 전송 실패');
    if (i % 6 === 0) { onProgress(i / N); await new Promise(r => setTimeout(r, 0)); }
  }
  onProgress(1); return api(`/api/reels/${job}/finish`, { json: { name: name || `${pj.name}-reels`, audio: audioSpec(pj) } });
}

// ---------- 화면 ----------
export async function mountReels(root) {
  const pj = await ensureProject(); if (!pj) { root.innerHTML = `<h2>릴스 제작</h2><p class="sub">먼저 만화를 만들어 주세요.</p><a class="btn pri" href="#story">이야기로 시작하기</a>`; return; }
  pj.reels ??= defaultReels(pj.name); const R = pj.reels; R.audio ??= { enabled: true, bgm: { kind: 'warm', volume: 0.55 }, autoSfx: true }; await fontsReady();
  let playing = false, t = 0, last = 0, raf = 0, dead = false; const Q = 0.4;
  root.innerHTML = `<h2>릴스 제작</h2><p class="sub">‘${esc(pj.name)}’의 컷을 1080×1920 세로 영상으로 만들어요. 따뜻하고 조용한 정지 화면 위주입니다.</p>
  <div class="row"><div class="card" style="text-align:center"><canvas id="rlCv" width="${RW * Q}" height="${RH * Q}" style="width:300px;border-radius:14px;border:2px solid var(--line)"></canvas>
    <div class="row" style="justify-content:center;margin-top:6px"><button class="btn pri" id="rlPlay">▶ 미리보기</button><input type="range" id="rlSeek" min="0" max="1000" value="0" style="width:150px"><span id="rlTime" class="sub" style="margin:0"></span></div></div>
  <div class="col grow" style="min-width:330px"><div class="card col">
    <label class="f"><span>제목</span><input type="text" id="rlTitle" value="${esc(R.title || '')}" style="flex:1"><input type="checkbox" id="rlShowTitle" ${R.showTitle ? 'checked' : ''} title="제목 보이기"></label>
    <label class="f"><span>자막</span><input type="checkbox" id="rlCap" ${R.showCaption ? 'checked' : ''}><span style="min-width:0">컷마다 적은 자막을 아래에 표시 (컷 안의 설명 상자는 숨김)</span></label>
    <label class="f"><span>컷 전환</span><select id="rlTr">${opt([['fade', '서서히'], ['slide', '옆으로 넘기기'], ['none', '바로']], R.transition)}</select></label>
    <label class="f"><span>가벼운 줌</span><input type="range" id="rlZoom" min="0" max="0.1" step="0.005" value="${R.zoom ?? 0.04}" style="flex:1"></label>
    <label class="f"><span>배경음악</span><select id="rlBgm">${opt([['warm', '따뜻한 멜로디(내장 합성)'], ['calm', '잔잔한 멜로디(내장 합성)'], ['none', '없음'], ...(S.env.audioFiles || []).map(f => ['file:' + f, '내 파일: ' + f])], R.audio.bgm.kind === 'file' ? 'file:' + R.audio.bgm.file : R.audio.bgm.kind)}</select><input type="range" id="rlVol" min="0" max="1" step="0.05" value="${R.audio.bgm.volume ?? 0.55}" style="width:80px" title="음량"></label>
    <label class="f"><span>효과음</span><input type="checkbox" id="rlSfx" ${R.audio.autoSfx ? 'checked' : ''}><span style="min-width:0">말풍선·효과음 글자에 맞춰 자동</span></label>
    <div class="row"><button class="btn sm" id="rlAudio">♪ 소리만 미리 듣기</button><label class="btn sm">내 음악 파일 넣기<input type="file" id="rlUp" accept=".mp3,.wav,.m4a,.ogg" hidden></label></div>
    <p class="note">내장 음악·효과음은 이 프로그램이 직접 합성한 소리라 저작권 걱정 없이 쓸 수 있어요. 직접 넣는 음악 파일의 사용 권리는 사용자가 확인해 주세요.</p></div>
  <div class="card"><h3 style="margin:0 0 4px">컷 길이</h3><div id="rlCuts" class="row"></div><div class="row" style="align-items:center;margin-top:6px"><b id="rlTotal"></b><button class="btn sm" id="rlFit">10~15초에 맞추기</button></div></div>
  <div class="card"><div class="row" style="align-items:center"><button class="btn pri" id="rlExport">MP4로 내보내기</button><progress id="rlProg" max="1" value="0" style="flex:1;display:none"></progress><span id="rlMsg" class="sub" style="margin:0"></span></div><div id="rlOut"></div></div></div></div>`;
  const cv = $('#rlCv'), ctx = cv.getContext('2d');
  const show = () => { const { total } = timeline(pj); drawReelFrame(ctx, pj, t, Q); $('#rlSeek').value = Math.round(t / total * 1000); $('#rlTime').textContent = `${t.toFixed(1)} / ${total.toFixed(1)}초`; };
  const cuts = () => { const { total } = timeline(pj); $('#rlCuts').innerHTML = pj.cuts.map((c, i) => `<label class="f"><span style="min-width:0">${i + 1}컷</span><input type="number" data-ci="${i}" min="1" max="10" step="0.1" value="${c.duration || 3}" style="width:70px">초</label>`).join(''); $('#rlTotal').textContent = `전체 ${total.toFixed(1)}초 (마지막 여운 ${R.outro ?? 0.8}초 포함)`; $('#rlTotal').style.color = total >= 10 && total <= 15 ? 'var(--ok)' : 'var(--warn)';
    $$('#rlCuts input').forEach(n => n.onchange = () => { pj.cuts[+n.dataset.ci].duration = Math.max(1, Math.min(10, +n.value || 3)); touch(); cuts(); }); };
  let st = 0; const touch = () => { clearTimeout(st); st = setTimeout(() => save(false), 800); show(); };
  const loop = (now) => { if (dead) return; if (playing) { const { total } = timeline(pj); t += Math.min(0.1, (now - last) / 1000); if (t >= total) { t = 0; playing = false; $('#rlPlay').textContent = '▶ 미리보기'; } show(); } last = now; raf = requestAnimationFrame(loop); };
  $('#rlPlay').onclick = () => { playing = !playing; $('#rlPlay').textContent = playing ? '❚❚ 멈춤' : '▶ 미리보기'; };
  $('#rlSeek').oninput = (e) => { playing = false; $('#rlPlay').textContent = '▶ 미리보기'; t = e.target.value / 1000 * timeline(pj).total; show(); };
  $('#rlTitle').oninput = (e) => { R.title = e.target.value; touch(); }; $('#rlShowTitle').onchange = (e) => { R.showTitle = e.target.checked; touch(); }; $('#rlCap').onchange = (e) => { R.showCaption = e.target.checked; touch(); };
  $('#rlTr').onchange = (e) => { R.transition = e.target.value; touch(); }; $('#rlZoom').oninput = (e) => { R.zoom = +e.target.value; touch(); };
  $('#rlBgm').onchange = (e) => { const v = e.target.value; R.audio.bgm = v.startsWith('file:') ? { kind: 'file', file: v.slice(5), volume: R.audio.bgm.volume } : { kind: v, volume: R.audio.bgm.volume }; touch(); };
  $('#rlVol').oninput = (e) => { R.audio.bgm.volume = +e.target.value; touch(); }; $('#rlSfx').onchange = (e) => { R.audio.autoSfx = e.target.checked; touch(); };
  $('#rlAudio').onclick = async () => { const r = await api('/api/audio/preview', { json: { duration: timeline(pj).total, audio: audioSpec(pj) }, raw: true }); const a = new Audio(URL.createObjectURL(await r.blob())); a.play(); toast('소리를 재생해요'); };
  $('#rlUp').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; const r = await api('/api/audio/upload', { form: form({ file: f }) }); S.env.audioFiles = [...new Set([...(S.env.audioFiles || []), r.name])]; R.audio.bgm = { kind: 'file', file: r.name, volume: R.audio.bgm.volume }; toast('음악 파일을 넣었어요'); window.CT.route(); };
  $('#rlFit').onclick = () => { const { total } = timeline(pj); const body = total - (R.outro ?? 0.8); const target = Math.max(10, Math.min(15, total)); if (target === total) { toast('이미 10~15초예요'); return; } const k = (target - (R.outro ?? 0.8)) / body; pj.cuts.forEach(c => { c.duration = Math.round(Math.max(1, (c.duration || 3) * k) * 10) / 10; }); touch(); cuts(); };
  $('#rlExport').onclick = async () => { const b = $('#rlExport'); b.disabled = true; playing = false; $('#rlProg').style.display = ''; $('#rlMsg').textContent = '프레임을 그리는 중…';
    try { await save(false); const r = await exportReels(pj, (p) => { $('#rlProg').value = p; }); $('#rlMsg').textContent = '완료'; $('#rlOut').innerHTML = `<p><b>${esc(r.path)}</b><br>${r.duration.toFixed(1)}초 · ${r.frames}프레임 · ${esc((r.probe?.streams || []).map(x => x.codec_name + (x.width ? ` ${x.width}×${x.height}` : '')).join(' + '))}</p><video src="/files/${r.file}?t=${Date.now()}" controls style="width:240px;border-radius:12px;border:2px solid var(--line)"></video>`; toast('릴스 영상을 만들었어요'); }
    catch (e) { $('#rlMsg').textContent = '실패: ' + e.message; } b.disabled = false; $('#rlProg').style.display = 'none'; };
  cuts(); show(); const iv = setInterval(() => { if (!playing) show(); }, 500); raf = requestAnimationFrame(loop);
  return () => { dead = true; cancelAnimationFrame(raf); clearInterval(iv); clearTimeout(st); };
}
void E;
