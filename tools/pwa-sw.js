/* 인터넷이 되면 항상 새 파일을 받고(새 버전이 바로 보이게), 인터넷이 없거나 사이트가 닫혔을 때는 저장해 둔 파일로 열어요.
   이 앱 경로 안의 같은 사이트 파일만 다뤄요. 입력한 내용(데이터)은 저장하지 않아요. */
'use strict';
const BASE = new URL('./', self.location.href).pathname;
const CACHE = 'pwa' + BASE;
const FILES = [/*__FILES__*/];   // 빌드 때 pwa.py가 지금 앱에 있는 파일 목록을 넣어요
// 저장하면서 같은 파일의 예전 버전(?v=)은 지워요
const put = (c, req, res) => c.keys(req, { ignoreSearch: true })
  .then(ks => Promise.all(ks.filter(k => k.url !== req.url).map(k => c.delete(k)))).then(() => c.put(req, res));
// 지금 앱에 없는 옛 이미지·옛 버전 파일은 저장분에서 지워요 (업데이트할수록 용량이 쌓이지 않게)
const prune = () => caches.open(CACHE).then(c => c.keys().then(ks => {
  if (!FILES.length) return;
  const keep = new Set(['', 'index.html', ...FILES.map(f => f.split('?')[0])]), last = new Map();
  const name = k => { try { return decodeURIComponent(new URL(k.url).pathname.slice(BASE.length)); } catch (e) { return ''; } };
  ks.forEach(k => last.set(name(k), k));
  return Promise.all(ks.filter(k => !keep.has(name(k)) || (name(k) && last.get(name(k)) !== k)).map(k => c.delete(k)));
})).catch(() => {});
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./'])).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(prune().then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE) || url.pathname.endsWith('pwa-sw.js')) return;
  const saved = () => caches.match(req).then(r => r || caches.match(req, { ignoreSearch: true })).then(r => r || (req.mode === 'navigate' ? caches.match('./') : undefined));
  e.respondWith(fetch(req).then(res => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => put(c, req, copy)).catch(() => {}); return res; }
    // 사이트가 닫히거나 오류(404·500 등)면 저장해 둔 화면으로 열어요 (휴대폰 데이터를 계속 볼 수 있게)
    return saved().then(r => r || res);
  }).catch(() => saved().then(r => r || Response.error())));
});
