// 트립로그 Service Worker - 오프라인 캐시 담당
const CACHE_NAME = 'triplog-v1';

// 설치 시 캐시할 파일 목록 (경로는 sw.js 기준 상대경로)
const urlsToCache = [
  './travel_log2026.html',
  './manifest.json'
];

// ① 설치 단계: 지정한 파일들을 캐시에 저장
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
  );
  self.skipWaiting(); // 새 버전 즉시 활성화
});

// ② 활성화 단계: 이전 버전 캐시 정리
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// ③ 요청 가로채기: 캐시 우선, 없으면 네트워크
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => {
      return cached || fetch(event.request).catch(() => {
        // 오프라인이고 캐시에도 없으면 HTML로 폴백
        return caches.match('./travel_log2026.html');
      });
    })
  );
});