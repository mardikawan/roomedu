const CACHE_NAME = 'mahardika-pwa-v37';

// Daftar file inti aplikasi (sudah mencakup My World, My Castle, Dashboard, & My Growth)
const CORE_ASSETS = [
    './',
    './index.html',
    './style.css',
    './personal-growth.css',
    './kumpul-tugas.css',
    './kumpul-tugas-core.js',
    './kumpul-tugas-ui.js',
    './main.js',
    './modul-interaktif.js',
    './canvas-draw.js',
    './administrasi-guru.js',
    './bank-soal-manajer.js',
    './ujian-rekap-cbt.js',
    './ekstrakurikuler.js',
    './flashcards.js',
    './ruang-latihan.js',
    './fitur-afektif-games.js',
    './my-pet-engine.js',
    './my-garden-engine.js',
    './my-farm-engine.js',
    './my-lab-engine.js',
    './my-arcade-engine.js',
    './my-world-hub.js',
    './my-world-expansion.js',
    './my-castle-engine.js',
    './a4-layout-engine.js',
    './page-cakupan-engine.js',
    './modul-ajar-engine.js',
    './modul-ajar-export.js',
    './workspace-dashboard.js',
    './personal-growth-foods.js',
    './personal-growth-core.js',
    './my-bank-core.js',
    './my-bank-ui.js',
    './my-side-hustle-core.js',
    './my-side-hustle-ui.js',
    './personal-growth-ui.js',
    './firebase-db.js'
    
];

// 1. Saat versi baru diinstal: simpan aset inti lalu langsung aktifkan
self.addEventListener('install', function(event) {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(function(cache) {
            return Promise.allSettled(
                CORE_ASSETS.map(function(url) {
                    return cache.add(new Request(url, { cache: 'no-cache' }));
                })
            );
        })
    );
});

// Dengarkan perintah dari tombol "Perbarui" (mendukung sinyal baru & lama)
self.addEventListener('message', function(event) {
    if (event.data && (event.data.type === 'APPLY_UPDATE_SAFE' || event.data.type === 'SKIP_WAITING')) {
        self.skipWaiting();
    }
});

// 2. Saat versi baru aktif: bersihkan semua cache versi lama secara otomatis
self.addEventListener('activate', function(event) {
    event.waitUntil(
        caches.keys().then(function(keyList) {
            return Promise.all(
                keyList.map(function(key) {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );
        }).then(function() {
            return self.clients.claim();
        })
    );
});

// 3. Pengaturan Lalu Lintas Data (Bypass Domain Luar & Network-First Tanpa HTTP Cache Basi)
self.addEventListener('fetch', function(event) {
    let req = event.request;
    if (req.method !== 'GET') return;

    let urlObj;
    try {
        urlObj = new URL(req.url);
    } catch (e) {
        return;
    }

    // WAJIB BYPASS: Semua koneksi ke luar domain sendiri (Firebase, Cloudinary, Google Drive Script, Ping, Font, CDN)
    if (urlObj.origin !== self.location.origin) {
        return;
    }

    // Strategi Network-First: Paksa cek file terbaru ke GitHub Pages (cache: 'no-cache'), offline baru ambil dari cache HP
    event.respondWith(
        fetch(new Request(req, { cache: 'no-cache' })).then(function(networkResponse) {
            if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
                let responseClone = networkResponse.clone();
                caches.open(CACHE_NAME).then(function(cache) {
                    cache.put(req, responseClone);
                });
            }
            return networkResponse;
        }).catch(function() {
            return caches.match(req).then(function(cachedResponse) {
                if (cachedResponse) return cachedResponse;
                if (req.mode === 'navigate') {
                    return caches.match('./index.html');
                }
            });
        })
    );
});

// Menangani klik pada Notifikasi Sistem Operasi (PWA)
self.addEventListener('notificationclick', function(event) {
    event.notification.close();
    const targetUrl = (event.notification.data && event.notification.data.url)
        ? event.notification.data.url
        : './index.html?openNotif=1';

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
            for (let i = 0; i < clientList.length; i++) {
                let client = clientList[i];
                if ('focus' in client) {
                    client.focus();
                    client.postMessage({ type: 'OPEN_NOTIF_MODAL' });
                    return;
                }
            }
            if (clients.openWindow) {
                return clients.openWindow(targetUrl);
            }
        })
    );
});