// 편집기 실제 조작 검증: 선택·끌어 이동·크기·표정 변경·스티커 추가·연필·지우개·실행 취소/다시 실행·저장·새로 고침 후 복원.  사용: node tools/e2e_editor.cjs <outDir>
const { chromium } = require('playwright'); const assert = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1500, height: 950 } }); const p = await ctx.newPage(); const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  const ready = () => p.waitForFunction(() => document.title === 'READY' || document.title === 'ERROR', null, { timeout: 20000 });
  await p.goto((process.env.CT_BASE || 'http://127.0.0.1:8765') + '/#home'); await ready();
  const pid = await p.evaluate(async () => { const id = (await (await fetch('/api/projects')).json()).projects[0].id; localStorage.setItem('ct.project', id); return id; });
  await p.evaluate(() => { document.title = 'x'; location.hash = '#editor'; }); await ready(); await p.waitForTimeout(2500);
  const st = () => p.evaluate(() => { const E = CT.E; const c = E.pj.cuts[E.ci]; const o = c.objects.find(x => x.id === E.sel); return { ci: E.ci, n: c.objects.length, sel: o ? { type: o.type, x: Math.round(o.x), y: Math.round(o.y), h: o.h && Math.round(o.h), expr: o.expr, char: o.char } : null, strokes: c.objects.filter(x => x.type === 'doodle').reduce((a, d) => a + d.strokes.length, 0), undo: E.undo.length, status: document.querySelector('#edStatus').textContent }; });
  const toScreen = async (x, y) => { const r = await p.$eval('#edCv', c => { const b = c.getBoundingClientRect(); return [b.left, b.top, b.width / c.width]; }); return [r[0] + x * r[2], r[1] + y * r[2]]; };
  // 2컷으로 이동(아내 혼자 있는 컷)
  await p.click('#edCuts .cut[data-i="1"]'); await p.waitForTimeout(600);
  const wife = await p.evaluate(() => { const o = CT.E.pj.cuts[1].objects.find(x => x.type === 'char'); return [o.x, o.y]; });
  let [sx, sy] = await toScreen(wife[0], wife[1]); await p.mouse.click(sx, sy); await p.waitForTimeout(300); let s1 = await st(); assert(s1.sel && s1.sel.type === 'char' && s1.sel.char === 'wife', '클릭으로 캐릭터 선택: ' + JSON.stringify(s1.sel));
  // 끌어서 이동
  await p.mouse.move(sx, sy); await p.mouse.down(); await p.mouse.move(sx + 40, sy - 10, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(300); let s2 = await st(); assert(s2.sel.x > s1.sel.x + 30, `끌어서 이동: x ${s1.sel.x} → ${s2.sel.x}`);
  // 속성 패널에서 표정 변경
  await p.selectOption('#edRight select[data-k="expr"]', 'happy'); await p.waitForTimeout(500); let s3 = await st(); assert(s3.sel.expr === 'happy', '표정 변경(평상시 → 행복)');
  // 크기 핸들(분홍 점) 끌기
  const hb = await p.evaluate(() => { const o = CT.E.pj.cuts[1].objects.find(x => x.id === CT.E.sel); const b = CT.render.boxes.get(o.id); return [b.cx + b.w / 2 + 8, b.cy + b.h / 2 + 8]; }); let [hx, hy] = await toScreen(hb[0], hb[1]);
  await p.mouse.move(hx, hy); await p.mouse.down(); await p.mouse.move(hx + 30, hy + 30, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(300); let s4 = await st(); assert(s4.sel.h > s3.sel.h + 5, `크기 조절: 높이 ${s3.sel.h} → ${s4.sel.h}`);
  await p.screenshot({ path: `${out}/ed_1_select.png` });
  // 스티커 추가(추가 탭 → 감정·효과 → 하트 클릭)
  await p.click('#edRight [data-tab="add"]'); await p.click('#edRight [data-at="sticker"]'); await p.click('#edRight .tile[data-spec*="\\"heart\\""]'); await p.waitForTimeout(400); let s5 = await st(); assert(s5.n === s4.n + 1 && s5.sel.type === 'sticker', `스티커 추가: 물체 ${s4.n} → ${s5.n}`);
  // 연필로 직접 그리기 (동그라미 + 선)
  await p.click('#ed [data-tool="pencil"]'); const c0 = await toScreen(250, 820);
  await p.mouse.move(c0[0], c0[1]); await p.mouse.down(); for (let i = 1; i <= 24; i++) { const a = i / 24 * Math.PI * 2; const q = await toScreen(250 + 60 * Math.sin(a), 760 + 60 - 60 * Math.cos(a)); await p.mouse.move(q[0], q[1]); } await p.mouse.up();
  const l0 = await toScreen(140, 930), l1 = await toScreen(400, 915); await p.mouse.move(l0[0], l0[1]); await p.mouse.down(); await p.mouse.move(l1[0], l1[1], { steps: 14 }); await p.mouse.up(); await p.waitForTimeout(400);
  let s6 = await st(); assert(s6.strokes === 2, `연필 낙서 2획: ${s6.strokes}`); await p.screenshot({ path: `${out}/ed_2_pencil.png` });
  // 지우개 (낙서만 지움)
  await p.click('#ed [data-tool="eraser"]'); const e0 = await toScreen(200, 925), e1 = await toScreen(300, 920); await p.mouse.move(e0[0], e0[1]); await p.mouse.down(); await p.mouse.move(e1[0], e1[1], { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(300);
  let s7 = await st(); assert(s7.strokes === 3, `지우개 획 기록: ${s7.strokes}`); await p.screenshot({ path: `${out}/ed_3_eraser.png` });
  // 실행 취소 ×2 / 다시 실행 ×1
  await p.click('#edUndo'); await p.click('#edUndo'); await p.waitForTimeout(300); let s8 = await st(); assert(s8.strokes === 1, `실행 취소 2번 → 획 ${s8.strokes}`);
  await p.click('#edRedo'); await p.waitForTimeout(300); let s9 = await st(); assert(s9.strokes === 2, `다시 실행 → 획 ${s9.strokes}`);
  // 컷 복사, 순서 바꾸기, 삭제
  await p.click('#ed [data-tool="select"]'); const n0 = await p.evaluate(() => CT.E.pj.cuts.length); await p.click('#edCuts [data-a="dup"]'); await p.waitForTimeout(300); const n1 = await p.evaluate(() => CT.E.pj.cuts.length); assert(n1 === n0 + 1, `컷 복사: ${n0} → ${n1}`);
  await p.click('#edCuts [data-a="del"]'); await p.waitForTimeout(300); const n2 = await p.evaluate(() => CT.E.pj.cuts.length); assert(n2 === n0, `컷 삭제: ${n1} → ${n2}`);
  // 저장 → 새 탭(새로 고침)에서 다시 열기
  await p.click('#edSave'); await p.waitForTimeout(1200); const before = await p.evaluate((() => { const canon = (v) => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v; return JSON.stringify(canon(CT.E.pj.cuts)); }));
  const p2 = await ctx.newPage(); await p2.goto((process.env.CT_BASE || 'http://127.0.0.1:8765') + '/#editor'); await p2.waitForFunction(() => document.title === 'READY', null, { timeout: 20000 }); await p2.waitForTimeout(1500);
  const after = await p2.evaluate((() => { const canon = (v) => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v; return JSON.stringify(canon(CT.E.pj.cuts)); })); assert(before === after, `저장 후 새 탭에서 다시 열기: 컷 데이터 동일(키 정렬 후 비교) (${before.length}자)`);
  await p2.click('#edCuts .cut[data-i="1"]'); await p2.waitForTimeout(1200); await p2.screenshot({ path: `${out}/ed_4_reloaded.png` });
  const snaps = await p2.evaluate(async (id) => (await (await fetch('/api/projects/' + id)).json()).snapshots.length, pid); assert(snaps >= 1, `버전 스냅샷 ${snaps}개`);
  console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'NO CONSOLE ERRORS'); await b.close();
})();
