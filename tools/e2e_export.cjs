// 내보내기·릴스를 실제 화면 버튼으로 실행.  사용: node tools/e2e_export.cjs <outDir> [projectId] [noreels]
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 950 } }); const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  const ready = () => p.waitForFunction(() => document.title === 'READY' || document.title === 'ERROR', null, { timeout: 30000 });
  await p.goto((process.env.CT_BASE || 'http://127.0.0.1:8765') + '/#home'); await ready();
  await p.evaluate(async (pid) => { const id = pid || (await (await fetch('/api/projects')).json()).projects[0].id; localStorage.setItem('ct.project', id); }, process.argv[3] && process.argv[3] !== '-' ? process.argv[3] : null);
  await p.evaluate(() => { document.title = 'x'; location.hash = '#export'; }); await ready();
  for (const id of ['#exStrip', '#exTr', '#exHi']) await p.check(id);
  await p.click('#exGo'); await p.waitForFunction(() => /완료/.test(document.querySelector('#exMsg').textContent), null, { timeout: 120000 });
  console.log('EXPORT:', await p.$eval('#exMsg', e => e.textContent)); console.log(await p.$$eval('#exPrev .tile', ts => ts.map(t => t.innerText.replace(/\n/g, ' ')).join('\n')));
  await p.waitForTimeout(800); await p.screenshot({ path: `${out}/export_page.png` });
  if (process.argv[4] !== 'noreels') {
    await p.evaluate(() => { document.title = 'x'; location.hash = '#reels'; }); await ready(); await p.waitForTimeout(1500);
    console.log('REELS total:', await p.$eval('#rlTotal', e => e.textContent)); await p.screenshot({ path: `${out}/reels_page.png` });
    const t0 = Date.now(); await p.click('#rlExport'); await p.waitForFunction(() => /완료|실패/.test(document.querySelector('#rlMsg').textContent), null, { timeout: 600000 });
    console.log('REELS:', await p.$eval('#rlMsg', e => e.textContent), ((Date.now() - t0) / 1000).toFixed(1) + 's'); console.log(await p.$eval('#rlOut', e => e.innerText));
  }
  console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'NO CONSOLE ERRORS'); await b.close();
})();
