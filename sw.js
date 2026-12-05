// 여행일지 서비스 워커: 화면 파일은 네트워크 우선(최신 버전), 신호가 없으면 저장해 둔 것으로 열기
const CACHE_NAME = 'family-trip-v1';
const ASSETS = ['./', './index.html'];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(ASSETS)).catch(()=>{}));
  self.skipWaiting();
});
self.addEventListener('activate', e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e=>{
  const req = e.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  if(url.origin !== self.location.origin) return; // GitHub API 등은 앱이 직접 처리
  e.respondWith(
    fetch(req, {cache:'no-store'}).then(res=>{
      if(res.ok){ const copy = res.clone(); caches.open(CACHE_NAME).then(c=>c.put(req, copy)); }
      return res;
    }).catch(()=> caches.match(req, {ignoreSearch:true}).then(hit=> hit || caches.match('./index.html')))
  );
});
