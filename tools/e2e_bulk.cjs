// 표정·포즈 '모두 임시 에셋으로 등록' 버튼과 전체 검수를 실제 화면으로 검증(임시 데이터 서버에서 실행).  사용: node tools/e2e_bulk.cjs <baseUrl> <outDir>
const { chromium } = require('playwright');
(async () => {
  const [base, out] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 950 } }); const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  const ready = () => p.waitForFunction(() => document.title === 'READY' || document.title === 'ERROR', null, { timeout: 30000 });
  const counts = () => p.evaluate(async () => (await (await fetch('/api/state')).json()).counts);
  const waitProv = async (n) => { for (let i = 0; i < 600; i++) { const c = await counts(); if (c.provisional >= n) return c; await p.waitForTimeout(1000); } throw new Error('timeout waiting provisional ' + n); };
  await p.goto(base + '/#library'); await ready();
  // 포즈 품질 통계(조합 방식별 개수)
  const stat = await p.evaluate(async () => { const P = await import('/web/js/poses.js'); const S = window.CT.S; const r = { single: {}, couple: {}, flip: 0, total: 0 };
    for (const po of S.catalog.poses) { const cp = P.isCouple(po.id); for (const ch of cp ? ['husband'] : ['husband', 'wife']) { const x = P.buildPose(po.id, { char: ch }); if (!x) { r.missing = (r.missing || 0) + 1; continue; } const k = cp ? 'couple' : 'single'; r[k][x.quality] = (r[k][x.quality] || 0) + 1; if (x.usesFlip) r.flip++; r.total++; } } return r; });
  console.log('POSE QUALITY:', JSON.stringify(stat));
  let t0 = Date.now(); await p.click('[data-lt="expr"]'); await p.waitForTimeout(1200); await p.selectOption('#exChar', 'wife'); await p.waitForTimeout(1200); await p.click('#exAll'); let c = await waitProv(29); console.log(`표정 일괄 등록(아내 29종): ${((Date.now() - t0) / 1000).toFixed(0)}초`, JSON.stringify(c));
  await p.waitForTimeout(2500); t0 = Date.now(); await p.click('[data-lt="pose"]'); await p.waitForTimeout(2000); await p.click('[data-pk="couple"]'); await p.waitForTimeout(3000); await p.click('#poAll'); c = await waitProv(29 + 14); console.log(`포즈 일괄 등록(부부 14종): ${((Date.now() - t0) / 1000).toFixed(0)}초`, JSON.stringify(c));
  await p.waitForTimeout(2500); await p.click('[data-lt="show"]'); await p.selectOption('[data-f="status"]', 'provisional'); await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/bulk_showcase.png`, fullPage: true });
  await p.evaluate(() => { document.title = 'x'; location.hash = '#qc'; }); await ready(); await p.waitForTimeout(600); await p.screenshot({ path: `${out}/bulk_qc_page.png` }); t0 = Date.now(); await p.click('#qcAll'); await p.waitForSelector('#qcOut table', { timeout: 300000 });
  const rows = await p.$$eval('#qcOut table tr', trs => trs.slice(1).map(tr => [...tr.children].map(td => td.innerText.trim())));
  const tot = rows.reduce((a, r) => [a[0] + (+r[1] || 0), a[1] + (+r[2] || 0), a[2] + (+r[3] || 0)], [0, 0, 0]); console.log(`전체 검수 ${rows.length}개 (${((Date.now() - t0) / 1000).toFixed(0)}초): 통과 ${tot[0]} / 주의 ${tot[1]} / 차이 큼 ${tot[2]}`); console.log('주의·차이 항목 있는 에셋:', rows.filter(r => +r[2] || +r[3]).map(r => `${r[0]}[${r[4]}]`).join(' ; ').slice(0, 1500));
  await p.screenshot({ path: `${out}/bulk_qc.png`, fullPage: true }); console.log(errs.length ? 'CONSOLE ERRORS:\n' + errs.slice(0, 8).join('\n') : 'NO CONSOLE ERRORS'); await b.close();
})();
