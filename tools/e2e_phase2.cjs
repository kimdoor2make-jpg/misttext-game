// Phase 2 기능을 실제 화면 조작으로 검증(데이터를 바꾸므로 임시 데이터 서버에서 실행).  사용: node tools/e2e_phase2.cjs <baseUrl> <outDir> <importImage>
const { chromium } = require('playwright'); let fails = 0; const assert = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const [base, out, impFile] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 950 } }); const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  const ready = () => p.waitForFunction(() => document.title === 'READY' || document.title === 'ERROR', null, { timeout: 30000 });
  const go = async (k) => { await p.evaluate((k) => { document.title = 'x'; if (location.hash === '#' + k) CT.route(); else location.hash = '#' + k; }, k); await ready(); await p.waitForTimeout(700); };
  const api = (path) => p.evaluate(async (u) => (await fetch(u)).json(), path); const ok = async () => { await p.click('.modal [data-y]'); await p.waitForTimeout(700); };
  await p.goto(base + '/#home'); await ready();
  // A. Identity Lock / 시점
  await go('character'); await p.fill('[data-tol="husband:eyeSpacingRel"]', '0.12'); await p.click('[data-savetol="husband"]'); await ok();
  let s = await api('/api/state'); assert(s.characters.husband.identity.locked.eyeSpacingRel.tol === 0.12 && s.characters.husband.identity.locked.eyeSpacingRel.value === 0.2784, 'Identity Lock: 허용 오차만 바뀌고 실측값은 그대로');
  await p.click('[data-appview="wife:l45"]'); await ok(); await ready().catch(() => {}); s = await api('/api/state'); assert(s.characters.wife.views.l45 === 'user_approved' && s.characters.wife.views.r45 === 'master', '시점 승인: 아내 왼쪽45° auto_flip → user_approved');
  await p.waitForSelector('[data-unview="wife:l45"]'); await p.click('[data-unview="wife:l45"]'); await ok(); s = await api('/api/state'); assert(s.characters.wife.views.l45 === 'auto_flip', '시점 승인 취소 → auto_flip');
  await p.waitForTimeout(800); await p.screenshot({ path: `${out}/p2_character.png`, fullPage: false });
  // B. 표정 스튜디오
  await go('library'); await p.click('[data-lt="expr"]'); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/p2_expr_husband.png` });
  await p.selectOption('#exChar', 'wife'); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/p2_expr_wife.png` });
  await p.click('.tile[data-e="sulky"]'); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/p2_expr_modal.png` }); await p.click('.modal [data-r]'); await p.waitForTimeout(2500);
  s = await api('/api/state'); let a = s.library['wife_expr_sulky']; assert(a && a.status === 'provisional' && a.source === 'composed' && a.qc, `표정 조합 등록: wife_expr_sulky (${a && a.status}, QC 통과 ${a && a.qc.counts.pass}/주의 ${a && a.qc.counts.warn}/차이 ${a && a.qc.counts.fail})`);
  // C. 포즈 스튜디오
  await p.click('[data-lt="pose"]'); await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/p2_pose_basic.png` });
  await p.click('[data-pk="daily"]'); await p.waitForTimeout(3500); await p.screenshot({ path: `${out}/p2_pose_daily.png`, fullPage: true });
  await p.click('[data-pk="couple"]'); await p.waitForTimeout(3500); await p.screenshot({ path: `${out}/p2_pose_couple.png`, fullPage: true });
  await p.click('.tile[data-p="look_away"]'); await ok(); await p.waitForTimeout(3000); s = await api('/api/state'); a = s.library['couple_pose_look_away']; assert(a && a.status === 'provisional' && a.viewSource === 'auto_flip', `포즈 조합 등록: couple_pose_look_away (${a && a.status}, 시점 출처 ${a && a.viewSource})`);
  // D. 쇼케이스: 필터 → 상세 → 손그림 보정/변형 보기 → 검수 → 승인
  await p.click('[data-lt="show"]'); await p.selectOption('[data-f="status"]', 'provisional'); await p.waitForTimeout(600); const n = await p.$$eval('.tile[data-a]', t => t.length); assert(n === 2, `쇼케이스 필터(임시만): ${n}개`);
  await p.click('.tile[data-a="wife_expr_sulky"]'); await p.waitForSelector('#adView'); await p.waitForTimeout(800); await p.selectOption('#adView', 'hd'); await p.waitForTimeout(1500); const note = await p.$eval('#adMode', e => e.textContent); assert(/손그림인 정도/.test(note), '상세: 손그림 보정 켜기 → ' + note);
  await p.selectOption('#adView', 'var'); await p.waitForTimeout(1500); await p.click('#adQc'); await p.waitForSelector('#adQcOut table'); await p.screenshot({ path: `${out}/p2_showcase_detail.png` });
  await p.click('.modal [data-st="approved"]'); await p.waitForTimeout(800); s = await api('/api/state'); assert(s.library.wife_expr_sulky.status === 'approved' && s.counts.approved === 1, `승인: 승인 ${s.counts.approved} / 임시 ${s.counts.provisional} / 마스터 ${s.counts.master}`);
  // 마스터 에셋은 상태 변경·삭제 불가
  const r1 = await p.evaluate(async () => { const a = await fetch('/api/assets/husband_stand', { method: 'DELETE' }); const b = await fetch('/api/assets/husband_stand', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'rejected' }) }); return [a.status, (await b.json())]; });
  s = await api('/api/state'); assert(r1[0] >= 400 && s.library.husband_stand && s.library.husband_stand.status === 'master', `마스터 에셋 보호: 삭제 HTTP ${r1[0]}, 상태 ${s.library.husband_stand.status}`);
  // E. 직접 수정 2회 → 수정 기록 → 승인 → 제안
  for (let k = 0; k < 2; k++) { await p.selectOption('[data-f="status"]', ''); await p.selectOption('[data-f="cat"]', 'pose'); await p.waitForTimeout(400); await p.click('.tile[data-a="husband_stand"]'); await p.waitForSelector('#adEdit'); await p.click('#adEdit'); await p.waitForSelector('#dmCv'); await p.waitForTimeout(700);
    const bb = await p.$eval('#dmCv', c => { const r = c.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }); await p.$eval('#dmSize', (e) => { e.value = 40; }); await p.$eval('#dmColor', (e, v) => { e.value = v; }, k ? '#d94f6a' : '#d94f6a');
    for (const [x0, y0, x1, y1] of [[0.3, 0.86 + k * 0.02, 0.7, 0.88], [0.34, 0.92, 0.66, 0.9 + k * 0.02]]) { await p.mouse.move(bb[0] + bb[2] * x0, bb[1] + bb[3] * y0); await p.mouse.down(); await p.mouse.move(bb[0] + bb[2] * x1, bb[1] + bb[3] * y1, { steps: 10 }); await p.mouse.up(); }
    await p.fill('#dmWhy', '발그레한 줄무늬를 넣어 봄 (테스트)'); if (!k) await p.screenshot({ path: `${out}/p2_draw_modal.png` }); await p.click('#dmSave'); await p.waitForSelector('#dmCv', { state: 'detached', timeout: 30000 }); await p.waitForTimeout(1500); }
  s = await api('/api/state'); const hb = await api('/api/habits'); const edits = Object.values(s.library).filter(x => x.source === 'edit'); assert(edits.length === 2 && edits.every(x => x.status === 'provisional') && s.library.husband_stand.status === 'master', `직접 수정: 마스터는 그대로, 수정본 ${edits.length}개(임시)`); assert(hb.records.length === 2 && hb.records.every(r => !r.approved) && hb.suggestions.length === 0, `수정 기록 ${hb.records.length}건(미승인) → 제안 ${hb.suggestions.length}건`);
  console.log('   record:', JSON.stringify({ changedRatio: hb.records[0].changedRatio, colorsUsed: hb.records[0].colorsUsed, lineWidthPx: hb.records[0].lineWidthPx, strokeSizes: hb.records[0].strokeSizes, regions: hb.records[0].regions.length }));
  await go('style'); for (let k = 0; k < 2; k++) { await p.click('[data-rec]:not(:checked)'); await ready().catch(() => {}); await p.waitForTimeout(1200); }
  const hb2 = await api('/api/habits'); assert(hb2.info.approvedRecords === 2, `수정 기록 승인 2건 → 제안 ${hb2.suggestions.length}건: ${hb2.suggestions.map(x => x.id).join(', ')}`); await p.screenshot({ path: `${out}/p2_style_habits.png`, fullPage: true });
  const hist0 = (await api('/api/state')).style.history.length;
  if (hb2.suggestions.length) { await p.click('[data-sug]'); await ok(); await p.waitForTimeout(1200); s = await api('/api/state'); assert(s.style.history.length === hist0 + 1, `제안 반영(승인 후): Style DNA 이력 ${hist0} → ${s.style.history.length}, 마스터 무결성 ${s.masterVerify.ok}`); }
  const lr = await p.evaluate(async () => (await (await fetch('/api/habits/lora-dataset', { method: 'POST' })).json()).manifest); assert(lr.trainingExecuted === false, `LoRA 데이터셋 내보내기: ${lr.items.length}장, 학습 실행=${lr.trainingExecuted}`);
  // F. 이미지 가져오기
  await go('import'); await p.setInputFiles('#imFile', impFile); await p.selectOption('#imChar', 'wife'); await p.selectOption('#imPose', 'commute'); await p.fill('#imLabel', '아내 외출 (가져오기 테스트)'); await p.click('#imPrev'); await p.waitForSelector('#imRep table', { timeout: 30000 }); await p.waitForTimeout(800); await p.screenshot({ path: `${out}/p2_import.png`, fullPage: true });
  const rep = await p.$eval('#imRep .card', e => e.innerText.replace(/\n+/g, ' | ')); console.log('   import report:', rep.slice(0, 330));
  await p.click('#imSave'); await p.waitForSelector('#adView', { timeout: 20000 }); s = await api('/api/state'); const im = Object.values(s.library).find(x => x.source === 'import'); assert(im && im.status === 'provisional' && im.files.original !== im.files.processed, `가져오기 등록: ${im && im.label} (${im && im.status}), 원본 ${im && im.files.original} / 가공본 ${im && im.files.processed}, 비슷한 에셋 ${im && (im.duplicates || []).map(d => d.id + ':' + d.distance).join(',')}`);
  await p.click('#adClose');
  // G. 손그림 편집기 탭
  await go('handdrawn'); await p.click('[data-ht="ras"]'); await p.waitForTimeout(2500); const info = await p.$eval('#hdInfo', e => e.innerText.replace(/\n/g, ' ')); assert(/실제 적용 강도/.test(info), '래스터 보정(마스터 그림): ' + info); await p.screenshot({ path: `${out}/p2_hd_raster.png` });
  await p.click('[data-ht="var"]'); await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/p2_hd_variation.png` });
  // H. 검수 화면
  await go('qc'); await p.click('#qcAll'); await p.waitForSelector('#qcOut table', { timeout: 60000 }); console.log('   QC(임시 전체):', (await p.$eval('#qcOut table', e => e.innerText.replace(/\n/g, ' / '))).slice(0, 420));
  // I. 스토리 → 부족한 그림 → 프롬프트
  await go('story'); await p.click('#stEx'); await p.click('#stGo'); await p.waitForSelector('[data-pr]'); await p.click('[data-pr]'); await p.waitForSelector('#prT'); const pr = await p.$eval('#prT', e => e.value); assert(/마스터 레퍼런스/.test(pr) && /#e7a86e|#fed4ac/.test(pr), `생성용 프롬프트(${pr.length}자)에 마스터·Style DNA 포함`); await p.screenshot({ path: `${out}/p2_gap_prompt.png` }); await p.click('#prX');
  // K. 프로젝트: 복제·삭제(휴지통)·파일 내보내기/불러오기
  const pj0 = (await api('/api/projects')).projects; if (pj0.length) { const id = pj0[0].id; const dup = await p.evaluate(async (id) => (await (await fetch(`/api/projects/${id}/duplicate`, { method: 'POST' })).json()), id); const raw = await p.evaluate(async (id) => { const r = await fetch(`/api/projects/${id}/export`); const bl = await r.blob(); const f = new FormData(); f.append('file', bl, 'x.ctoon'); const j = await (await fetch('/api/projects/import', { method: 'POST', body: f })).json(); return [bl.size, j.ok, j.project && j.project.name]; }, id);
    const pj1 = (await api('/api/projects')).projects; assert(dup.ok && raw[1] && pj1.length === pj0.length + 2, `프로젝트 복제 + .ctoon(${raw[0]}바이트) 내보내기→불러오기: ${pj0.length} → ${pj1.length}개`); const del = await p.evaluate(async (id) => (await (await fetch(`/api/projects/${id}`, { method: 'DELETE' })).json()), pj1.find(x => !pj0.some(y => y.id === x.id)).id); assert(del.ok && (await api('/api/projects')).projects.length === pj1.length - 1, '프로젝트 삭제 → 휴지통'); }
  // J. 마스터 교체는 승인 없이는 거부
  const mr = await p.evaluate(async () => { const bl = await (await fetch('/files/assets/processed/wife_stand.png')).blob(); const f = new FormData(); f.append('image', bl, 'new.png'); const r = await fetch('/api/master/register', { method: 'POST', body: f }); return [r.status, (await r.json()).error]; }); s = await api('/api/state'); assert(mr[0] >= 400 && s.masterVerify.ok && s.master.sha256.startsWith('2d9c0915'), `승인 없는 마스터 교체 거부: HTTP ${mr[0]} “${mr[1]}”, 원본 무결성 ${s.masterVerify.ok}`);
  console.log('FINAL COUNTS:', JSON.stringify(s.counts)); console.log(errs.length ? 'CONSOLE ERRORS:\n' + errs.join('\n') : 'NO CONSOLE ERRORS'); console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
