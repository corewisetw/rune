// Service Worker：靜態資源瀏覽器端快取
// GitHub Pages 的 Cache-Control 固定只有 10 分鐘且不可自訂，
// 這支 SW 讓 JS/CSS/圖片在重複造訪時直接吃本地快取，不受那個限制。
//
// 部署新版本、想強制使用者拿到全新快取時，把下面版本號 +1 即可
// （activate 階段會自動清掉舊版本的快取）。
const CACHE_NAME = 'rune-static-v1';
const STATIC_RE = /\.(js|css|webp|jpg|jpeg|png|svg|ico|woff2?)$/i;

self.addEventListener('install', () => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((names) => Promise.all(
                names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET') return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return; // 只處理同源請求，不碰第三方（ko-fi 等）

    // 導覽（HTML）：network-first，確保使用者優先拿到最新頁面，離線時退回快取
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    if (response.ok) {
                        const copy = response.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                    }
                    return response;
                })
                .catch(() => caches.match(request))
        );
        return;
    }

    // 靜態資源（JS/CSS/圖片/字體）：cache-first，命中就直接回傳、不打網路
    if (STATIC_RE.test(url.pathname)) {
        event.respondWith(
            caches.match(request).then((cached) => {
                if (cached) return cached;
                return fetch(request).then((response) => {
                    if (response.ok) {
                        const copy = response.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                    }
                    return response;
                });
            })
        );
    }
});
