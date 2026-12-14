/* =========================================================================
   SERVICE WORKER AUTO-UPDATE — MARDIKAWAN ROOM EDU
   - Otomatis cek versi terbaru tanpa perlu menaikkan angka versi manual
   - HTML, JS, CSS, JSON: Revalidasi ETag (no-cache) + fallback offline (3,2 detik)
   - Gambar, Font, CDN: Stale-While-Revalidate (0 ms instan)
   - Perintah darurat CLEAR_ALL_CACHES untuk tombol "Refresh Paksa Siswa"
   ========================================================================= */

const CACHE_NAME = 'mahardika-pwa-auto';
const STATIC_CACHE = 'mahardika-static-auto';
const NETWORK_TIMEOUT_MS = 3200;

const CORE_PRECACHE = [
    './',
    './index.html',
    './manifest.json',
    './icon-192.png',
    './style.css',
    './kumpul-tugas.css',
    './main.js',
    './app-lazy-loader.js'
];

self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return Promise.allSettled(
                CORE_PRECACHE.map((url) =>
                    fetch(new Request(url, { cache: 'no-cache' }))
                        .then((res) => { if (res && res.ok) return cache.put(url, res); })
                        .catch(() => {})
                )
            );
        })
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys.map((key) => {
                    if (key !== CACHE_NAME && key !== STATIC_CACHE) {
                        return caches.delete(key);
                    }
                })
            )
        ).then(() => self.clients.claim())
    );
});

// Jalur darurat dari tombol "Refresh Paksa Siswa"
self.addEventListener('message', (event) => {
    const data = event.data || {};
    if (data === 'SKIP_WAITING' || data.type === 'SKIP_WAITING') {
        self.skipWaiting();
        return;
    }
    if (data.type === 'CLEAR_ALL_CACHES') {
        event.waitUntil(
            caches.keys()
                .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
                .then(() => {
                    if (event.ports && event.ports[0]) {
                        event.ports[0].postMessage({ ok: true });
                    }
                })
        );
    }
});

function fetchWithTimeout(request, ms) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('timeout')), ms);
        fetch(request).then(
            (res) => { clearTimeout(timer); resolve(res); },
            (err) => { clearTimeout(timer); reject(err); }
        );
    });
}

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);

    // Jangan pernah cache API/Database dinamis
    if (
        url.hostname.includes('firebaseio.com') ||
        (url.hostname.includes('googleapis.com') && !url.hostname.includes('fonts.googleapis.com')) ||
        url.hostname.includes('cloudinary.com') ||
        url.hostname.includes('script.google.com') ||
        (url.hostname.includes('gstatic.com') && url.pathname.includes('generate_204'))
    ) {
        return;
    }

    const isSameOrigin = (url.origin === self.location.origin);
    const isCodeAsset = isSameOrigin && (
        req.mode === 'navigate' ||
        /\.(?:html|js|css|json)$/i.test(url.pathname) ||
        url.pathname === '/' ||
        url.pathname.endsWith('/')
    );

    // 1. File kode aplikasi -> selalu cek update otomatis (ETag/304), fallback cache jika offline
    if (isCodeAsset) {
        event.respondWith(
            (async () => {
                const cache = await caches.open(CACHE_NAME);
                try {
                    const netReq = new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' });
                    const netRes = await fetchWithTimeout(netReq, NETWORK_TIMEOUT_MS);
                    if (netRes && netRes.ok) {
                        cache.put(req, netRes.clone()).catch(() => {});
                        return netRes;
                    }
                } catch (e) {}

                const cached = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
                if (cached) return cached;
                if (req.mode === 'navigate') {
                    const fallbackHtml = await cache.match('./index.html') || await cache.match('./');
                    if (fallbackHtml) return fallbackHtml;
                }
                return fetch(req);
            })()
        );
        return;
    }

    // 2. Gambar, Font, Ikon, & Library CDN -> Stale-While-Revalidate (0 ms instan)
    event.respondWith(
        (async () => {
            const cache = await caches.open(STATIC_CACHE);
            const cached = await cache.match(req);
            const netPromise = fetch(req).then((res) => {
                if (res && (res.ok || res.type === 'opaque')) {
                    cache.put(req, res.clone()).catch(() => {});
                }
                return res;
            }).catch(() => null);

            return cached || (await netPromise) || new Response('', { status: 504 });
        })()
    );
});