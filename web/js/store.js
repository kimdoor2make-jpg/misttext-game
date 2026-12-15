// 앱 상태 + 서버 통신 + 이미지 로더(캐시).
import { HD } from './hd.js';
import { palette } from './shapes.js';

export const S = { ready: false, library: {}, style: null, characters: {}, catalog: null, analysis: null, env: {}, counts: {}, master: null, pal: {} };
const listeners = new Set();
export const onImageLoad = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

export async function api(path, opts = {}) {
  const o = { method: opts.method || 'GET', headers: {} };
  if (opts.json !== undefined) { o.method = opts.method || 'POST'; o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(opts.json); }
  if (opts.form) { o.method = opts.method || 'POST'; o.body = opts.form; }
  if (opts.body) { o.method = opts.method || 'POST'; o.body = opts.body; }
  const r = await fetch(path, o);
  if (opts.raw) return r;
  const j = await r.json().catch(() => ({ ok: false, error: `HTTP ${r.status}` }));
  if (!j.ok) throw new Error(j.error || `HTTP ${r.status}`);
  return j;
}
export async function refresh() {
  const s = await api('/api/state'); Object.assign(S, s, { ready: true });
  HD.setStyle(S.style); S.pal = palette(S.style); return S;
}
export function form(obj) { const f = new FormData(); for (const [k, v] of Object.entries(obj)) { if (v === undefined || v === null) continue; if (v instanceof Blob) f.append(k, v, v.name || `${k}.png`); else f.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v)); } return f; }

const _img = new Map();
export function img(url) {      // 동기 접근: 아직 안 왔으면 null, 도착하면 리스너 호출
  let e = _img.get(url);
  if (!e) {
    e = { im: new Image(), ok: false, fail: false, p: null }; _img.set(url, e);
    e.p = new Promise((res) => { e.im.onload = () => { e.ok = true; listeners.forEach(f => f(url)); res(e.im); }; e.im.onerror = () => { e.fail = true; res(null); }; });
    e.im.src = url;
  }
  return e.ok ? e.im : null;
}
export function imgReady(url) { img(url); return _img.get(url).p; }
export function assetUrl(id, variant) {
  const a = S.library[id]; if (!a) return null;
  const rel = (variant && a.rigVariants?.[variant]) || a.files.processed;
  return `/files/assets/${rel}?v=${encodeURIComponent(a.updatedAt || '')}`;
}
export function variationUrl(id, variant, strength, seed) { return `/api/variation/${id}?variant=${variant || ''}&strength=${strength}&seed=${seed}`; }
export const canvasBlob = (cv, type = 'image/png', q) => new Promise(r => cv.toBlob(r, type, q));
export const uid = (p = 'o') => p + Math.random().toString(36).slice(2, 9);
export const clone = (o) => JSON.parse(JSON.stringify(o));
