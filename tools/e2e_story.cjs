// 실제 화면 조작으로: 이야기 입력 → 컷 구성 → (테스트용) 대사 확정 → 만화 만들기 → 편집기.  사용: node tools/e2e_story.cjs <outDir> [story text] [name]
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.'; const text = process.argv[3]; const tag = process.argv[4] || 'story';
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 950 } }); const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  const ready = () => p.waitForFunction(() => document.title === 'READY' || document.title === 'ERROR', null, { timeout: 20000 });
  await p.goto((process.env.CT_BASE || 'http://127.0.0.1:8765') + '/#story'); await ready();
  if (text) await p.fill('#stText', text); else await p.click('#stEx');
  if (process.argv[5]) await p.selectOption('#stCuts', process.argv[5]);
  await p.click('#stGo'); await p.waitForSelector('#stMake'); 
  for (let i = 0; i < 12; i++) { const c = await p.$('input[data-d$=":confirmed"]:not(:checked)'); if (!c) break; await c.click(); await p.waitForTimeout(400); }
  await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/${tag}_1_story.png`, fullPage: false });
  const gaps = await p.$eval('#stGaps', e => e.innerText.slice(0, 600)); console.log('GAPS:', gaps.replace(/\n+/g, ' | '));
  await p.evaluate(() => { document.title = 'x'; }); await p.click('#stMake'); await ready(); await p.waitForTimeout(3000);
  await p.screenshot({ path: `${out}/${tag}_2_editor.png` });
  const info = await p.evaluate(() => ({ id: CT.E.pj.id, name: CT.E.pj.name, cuts: CT.E.pj.cuts.map(c => c.objects.map(o => o.type + ':' + (o.char || o.def || o.asset || o.text || '')).join(', ')) }));
  console.log(JSON.stringify(info, null, 1)); console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'NO ERRORS'); await b.close();
})();
