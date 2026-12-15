// 작은 UI 도우미
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let _tt;
export function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(_tt); _tt = setTimeout(() => (t.style.display = 'none'), ms); }
export function modal(html, onMount) {
  const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div>${html}</div>`; document.body.appendChild(m);
  const close = () => m.remove(); m.addEventListener('mousedown', (e) => { if (e.target === m) close(); }); onMount?.(m.firstElementChild, close); return close;
}
export const confirmBox = (msg) => new Promise((res) => { const close = modal(`<h3>확인</h3><p>${esc(msg)}</p><div class="row" style="justify-content:flex-end"><button class="btn" data-n>취소</button><button class="btn pri" data-y>승인</button></div>`, (el) => { $('[data-y]', el).onclick = () => { close(); res(true); }; $('[data-n]', el).onclick = () => { close(); res(false); }; }); });
export const STATUS = { master: '마스터 기준', approved: '승인됨', provisional: '임시(승인 대기)', rejected: '반려', missing: '없음', builtin: '기본 제공' };
export const badge = (st, text) => `<span class="badge b-${st}">${esc(text || STATUS[st] || st)}</span>`;
export const opt = (list, cur) => list.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(l)}</option>`).join('');
export function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }
export const fileToBlob = (inp) => inp.files?.[0] || null;
