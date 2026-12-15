// 앱 골격: 왼쪽 메뉴 + 화면 전환. 서버(127.0.0.1)와만 통신한다.
import { $, $$, esc, toast } from './ui.js';
import { S, refresh } from './store.js';
import { E, mountEditor, ensureProject } from './editor.js';
import { mountReels } from './reels.js';
import { pageHome, pageCharacter, pageLibrary, pageImport } from './pages1.js';
import { pageProps, pageStyle, pageHanddrawn, pageStory, pageQc, pageExport, pageProjects } from './pages2.js';
import * as store from './store.js'; import * as layout from './layout.js'; import * as render from './render.js'; import * as editor from './editor.js'; import * as reels from './reels.js'; import * as p2 from './pages2.js'; import * as common from './common.js';

const MENU = [['home', '홈', pageHome], ['character', '캐릭터 스튜디오', pageCharacter], ['library', '표정 및 포즈 라이브러리', pageLibrary], ['props', '배경 및 소품 라이브러리', pageProps], ['style', '그림체 설정', pageStyle], ['handdrawn', '손그림 편집기', pageHanddrawn],
  ['story', '스토리 제작', pageStory], ['editor', '만화 편집', mountEditor], ['reels', '릴스 제작', mountReels], ['qc', '결과 검수', pageQc], ['export', '내보내기', pageExport], ['projects', '프로젝트 관리', pageProjects], ['import', '이미지 가져오기', (root) => { let p = {}; try { p = JSON.parse(sessionStorage.getItem('ct.importPreset') || '{}'); sessionStorage.removeItem('ct.importPreset'); } catch (e) { /* 없음 */ } return pageImport(root, p); }]];
let cleanup = null, token = 0;
function side(cur) { $('#side').innerHTML = `<h1>CoupleToon<small>Studio · 우리 부부 만화</small></h1>${MENU.map(([k, l]) => `<a href="#${k}" class="${k === cur ? 'on' : ''}">${l}</a>`).join('')}<div class="proj">${E.pj ? `열린 만화: <b>${esc(E.pj.name)}</b>` : '열린 만화 없음'}<br>v${esc(S.version || '')} · 로컬 전용</div>`; }
async function route() {
  const key = (location.hash || '#home').slice(1).split('?')[0]; const m = MENU.find(x => x[0] === key) || MENU[0]; const my = ++token;
  try { cleanup?.(); } catch (e) { console.error(e); } cleanup = null; const main = $('#main'); main.innerHTML = '<p class="sub">불러오는 중…</p>'; main.scrollTop = 0; document.title = 'CoupleToon Studio';
  try { await ensureProject(); side(m[0]); const c = await m[2](main); if (my !== token) { try { c?.(); } catch (e) { /* 이미 떠난 화면 */ } return; } cleanup = typeof c === 'function' ? c : null; side(m[0]); document.title = 'READY'; setTimeout(() => { if (document.title === 'READY') document.title = `CoupleToon Studio — ${m[1]}`; }, 4000); }
  catch (e) { console.error(e); main.innerHTML = `<h2>문제가 생겼어요</h2><pre class="code">${esc(e.stack || e.message)}</pre>`; document.title = 'ERROR'; }
}
window.addEventListener('hashchange', route);
window.addEventListener('unhandledrejection', (e) => { console.error(e.reason); toast('오류: ' + (e.reason?.message || e.reason)); });
window.CT = { S, E, store, layout, render, editor, reels, p2, common, route };       // 개발·자동 검증용 손잡이(로컬 전용)
refresh().then(route).catch((e) => { $('#main').innerHTML = `<h2>서버에 연결할 수 없어요</h2><p>프로그램 창(검은 창)이 켜져 있는지 확인해 주세요.</p><pre class="code">${esc(e.message)}</pre>`; });
void $$;
