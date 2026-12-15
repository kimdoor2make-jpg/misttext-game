// 모든 메뉴를 실제 브라우저로 열어 콘솔 오류를 모으고 화면을 찍는다.  사용: node tools/visit.cjs <outDir> [page ...]
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.'; const pages = process.argv.slice(3);
  const all = pages.length ? pages : ['home', 'character', 'library', 'props', 'style', 'handdrawn', 'story', 'editor', 'reels', 'qc', 'export', 'projects', 'import'];
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 950 } }); const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(`[${p.url().split('#')[1]}] ${m.text()}`); }); p.on('pageerror', e => errs.push(`[${p.url().split('#')[1]}] PAGEERROR ${e.message}`));
  await p.goto((process.env.CT_BASE || 'http://127.0.0.1:8765') + '/#home'); await p.waitForFunction(() => document.title === 'READY' || document.title === 'ERROR', null, { timeout: 20000 });
  for (const k of all) {
    await p.evaluate((k) => { document.title = 'x'; if (location.hash === '#' + k) window.CT.route(); else location.hash = '#' + k; }, k);
    await p.waitForFunction(() => document.title === 'READY' || document.title === 'ERROR', null, { timeout: 20000 }).catch(() => errs.push(`[${k}] TIMEOUT`));
    await p.waitForTimeout(1800); const t = await p.title(); if (t === 'ERROR') errs.push(`[${k}] ERROR page: ` + (await p.$eval('#main', e => e.innerText.slice(0, 400))));
    await p.screenshot({ path: `${out}/page_${k}.png` });
  }
  console.log(errs.length ? errs.join('\n') : 'NO ERRORS'); await b.close();
})();
