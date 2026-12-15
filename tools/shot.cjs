// 개발/검증용: 페이지를 열어 title이 READY가 되면 스크린샷. node tools/shot.cjs <url> <out.png> [w] [h]
const { chromium } = require('playwright');
(async () => {
  const [url, out, w = 1400, h = 900] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url); try { await p.waitForFunction(() => document.title === 'READY', null, { timeout: 30000 }); } catch (e) { errs.push('timeout waiting READY'); }
  await p.waitForTimeout(300); await p.screenshot({ path: out, fullPage: true }); console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'ok ' + out);
  await b.close();
})();
