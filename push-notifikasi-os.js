/* =========================================================================
   MODUL PUSH NOTIFIKASI SISTEM OPERASI (PWA NATIVE OS NOTIFICATION):
   - Izin Manual oleh Pengguna (Tombol Aktifkan / Matikan / Tes Notif)
   - Deteksi Khusus iPhone/iPad (Wajib Install ke Layar Utama / Home Screen)
   - Otomatis Mendorong Pengumuman Baru Guru ke Notification Bar Perangkat
   - Klik Notifikasi OS Langsung Membuka Aplikasi & Modal Pengumuman
   ========================================================================= */

(function() {
    const STORAGE_ENABLED_KEY = 'sbd_os_notif_enabled';
    const STORAGE_SEEN_KEY = 'sbd_os_notif_seen_ids';

    window.osNotifDeteksiIOS = function() {
        let ua = navigator.userAgent || '';
        return /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    };

    window.osNotifApakahModePWA = function() {
        return Boolean(
            window.navigator.standalone === true ||
            (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
        );
    };

    window.osNotifAmbilSeenSet = function() {
        try {
            let raw = localStorage.getItem(STORAGE_SEEN_KEY);
            let arr = raw ? JSON.parse(raw) : [];
            return new Set(Array.isArray(arr) ? arr : []);
        } catch (e) {
            return new Set();
        }
    };

    window.osNotifSimpanSeenSet = function(seenSet) {
        try {
            let arr = Array.from(seenSet).slice(-150);
            localStorage.setItem(STORAGE_SEEN_KEY, JSON.stringify(arr));
        } catch (e) {}
    };

    window.osNotifStatusAktif = function() {
        if (!('Notification' in window)) return false;
        return Notification.permission === 'granted' && localStorage.getItem(STORAGE_ENABLED_KEY) === '1';
    };

    window.osNotifBersihkanHTML = function(htmlStr) {
        let tmp = document.createElement('div');
        tmp.innerHTML = String(htmlStr || '');
        return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
    };

    // =========================================================================
    // 1. MESIN PENGIRIM NOTIFIKASI KE SISTEM OPERASI (VIA SERVICE WORKER)
    // =========================================================================
    window.kirimNotifikasiKeOS = async function(judul, pesan, opsiTambahan) {
        if (!('Notification' in window) || Notification.permission !== 'granted') return false;

        let extra = opsiTambahan || {};
        let titleFinal = String(judul || 'Pengumuman Baru');
        let bodyFinal = String(pesan || 'Buka aplikasi untuk melihat detailnya.').slice(0, 180);

        let notifOptions = {
            body: bodyFinal,
            icon: './icon-192.png',
            badge: './icon-192.png',
            tag: extra.tag || ('sbd-notif-' + Date.now()),
            renotify: Boolean(extra.renotify),
            vibrate: [180, 80, 180],
            data: {
                url: extra.url || './index.html?openNotif=1',
                notifId: extra.notifId || ''
            }
        };

        try {
            if ('serviceWorker' in navigator) {
                let reg = await navigator.serviceWorker.getRegistration();
                if (!reg) {
                    reg = await navigator.serviceWorker.ready;
                }
                if (reg && typeof reg.showNotification === 'function') {
                    await reg.showNotification(titleFinal, notifOptions);
                    return true;
                }
            }
        } catch (e) {
            console.warn('Fallback ke Notification API langsung:', e);
        }

        try {
            let n = new Notification(titleFinal, notifOptions);
            n.onclick = function() {
                window.focus();
                if (typeof window.bukaModalNotifikasiSiswa === 'function') {
                    window.bukaModalNotifikasiSiswa();
                }
                n.close();
            };
            return true;
        } catch (err) {
            console.error('Gagal menampilkan notifikasi OS:', err);
            return false;
        }
    };

    // =========================================================================
    // 2. AKSI MANUAL PENGGUNA (AKTIFKAN / MATIKAN / TES NOTIFIKASI)
    // =========================================================================
    window.tandaiSemuaNotifSaatIniSudahTerkirimOS = function() {
        if (typeof window.ambilDaftarNotifSiswaAktif !== 'function') return;
        let seen = window.osNotifAmbilSeenSet();
        window.ambilDaftarNotifSiswaAktif().forEach(function(n, idx) {
            let nId = n.id || ('notif_' + (n.judul || '') + '_' + idx);
            seen.add(nId);
        });
        window.osNotifSimpanSeenSet(seen);
    };

    window.aktifkanNotifikasiOSManual = async function() {
        // Peringatan khusus iOS jika dibuka lewat Safari biasa (bukan PWA Home Screen)
        if (window.osNotifDeteksiIOS() && !window.osNotifApakahModePWA()) {
            return alert(
                '📱 Khusus iPhone / iPad (iOS):\n\n' +
                'Apple mewajibkan aplikasi dipasang ke Layar Utama terlebih dahulu agar Notifikasi OS aktif.\n\n' +
                'Cara mengaktifkan:\n' +
                '1. Tekan tombol Share (ikon kotak panah ke atas) di Safari.\n' +
                '2. Pilih "Add to Home Screen / Tambah ke Layar Utama".\n' +
                '3. Buka aplikasi dari ikon di Layar Utama, lalu klik tombol ini lagi.'
            );
        }

        if (!('Notification' in window)) {
            return alert('⚠️ Browser atau perangkat ini belum mendukung Notifikasi Sistem Operasi.');
        }

        if (Notification.permission === 'denied') {
            return alert(
                '🚫 Izin Notifikasi sedang diblokir oleh perangkat/browser Anda.\n\n' +
                'Cara membukanya kembali:\n' +
                '• HP/Laptop Chrome: Klik ikon gembok/setelan di sebelah alamat web ➔ Izin (Permissions) ➔ Notifikasi ➔ Izinkan.\n' +
                '• Setelah itu muat ulang halaman dan tekan tombol ini lagi.'
            );
        }

        try {
            let hasil = await Notification.requestPermission();
            if (hasil === 'granted') {
                localStorage.setItem(STORAGE_ENABLED_KEY, '1');
                window.tandaiSemuaNotifSaatIniSudahTerkirimOS();
                window.renderPanelIzinNotifOS();
                if (typeof window.tutupPopupPromptNotifOS === 'function') {
                    window.tutupPopupPromptNotifOS();
                }

                await window.kirimNotifikasiKeOS(
                    '🔔 Notifikasi Perangkat Aktif!',
                    'Pengumuman dan tugas terbaru dari Guru kini akan langsung masuk ke layar perangkatmu.',
                    { tag: 'sbd-notif-welcome', renotify: true }
                );
            } else if (hasil === 'denied') {
                localStorage.setItem(STORAGE_ENABLED_KEY, '0');
                window.renderPanelIzinNotifOS();
                alert('ℹ️ Izin notifikasi ditolak. Anda dapat mengaktifkannya kapan saja melalui pengaturan situs di browser.');
            }
        } catch (err) {
            console.error('Error meminta izin notifikasi:', err);
            alert('⚠️ Gagal meminta izin notifikasi. Pastikan situs diakses melalui HTTPS atau localhost.');
        }
    };

    window.matikanNotifikasiOSManual = function() {
        localStorage.setItem(STORAGE_ENABLED_KEY, '0');
        window.renderPanelIzinNotifOS();
    };

    window.tesNotifikasiOSManual = async function() {
        if (!window.osNotifStatusAktif()) {
            return window.aktifkanNotifikasiOSManual();
        }
        let ok = await window.kirimNotifikasiKeOS(
            '🧪 Tes Notifikasi Perangkat',
            'Berhasil! Notifikasi sistem operasi di perangkat Anda berjalan normal.',
            { tag: 'sbd-notif-test', renotify: true }
        );
        if (!ok) {
            alert('⚠️ Notifikasi gagal muncul. Cek pengaturan Do Not Disturb / Focus Mode pada perangkat Anda.');
        }
    };

    // =========================================================================
    // 3. PANEL KONTROL IZIN MANUAL DI DALAM MODAL NOTIFIKASI SISWA
    // =========================================================================
    window.renderPanelIzinNotifOS = function() {
        let modal = document.getElementById('modal-notifikasi-siswa');
        let listCont = document.getElementById('list-notifikasi-siswa-container');
        if (!modal || !listCont) return;

        let panel = document.getElementById('panel-izin-notif-os');
        if (!panel) {
            panel = document.createElement('div');
            panel.id = 'panel-izin-notif-os';
            panel.style.cssText = 'margin-bottom:14px; border-radius:12px; padding:12px 14px; font-family:Poppins,sans-serif; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;';
            listCont.parentElement.insertBefore(panel, listCont);
        }

        let supported = ('Notification' in window);
        let isIosBrowser = window.osNotifDeteksiIOS() && !window.osNotifApakahModePWA();
        let perm = supported ? Notification.permission : 'unsupported';
        let isOn = window.osNotifStatusAktif();

        if (isIosBrowser) {
            panel.style.background = '#fffbeb';
            panel.style.border = '1.5px solid #f59e0b';
            panel.innerHTML =
                '<div style="flex:1; min-width:200px;">' +
                    '<div style="font-size:12.5px; font-weight:800; color:#92400e;">📱 Notifikasi HP (Khusus iPhone/iPad)</div>' +
                    '<div style="font-size:11px; color:#78350f; margin-top:2px;">Pasang aplikasi ke Layar Utama (Add to Home Screen) lalu buka dari ikonnya untuk mengaktifkan notifikasi OS.</div>' +
                '</div>' +
                '<button type="button" onclick="window.aktifkanNotifikasiOSManual()" style="background:#d97706; color:#fff; border:none; border-radius:20px; padding:7px 14px; font-size:11.5px; font-weight:800; cursor:pointer;">ℹ️ Lihat Cara</button>';
            return;
        }

        if (!supported) {
            panel.style.background = '#f1f5f9';
            panel.style.border = '1.5px solid #cbd5e1';
            panel.innerHTML =
                '<div style="font-size:11.5px; font-weight:700; color:#475569;">ℹ️ Browser ini tidak mendukung notifikasi sistem operasi.</div>';
            return;
        }

        if (perm === 'denied') {
            panel.style.background = '#fef2f2';
            panel.style.border = '1.5px solid #fca5a5';
            panel.innerHTML =
                '<div style="flex:1; min-width:200px;">' +
                    '<div style="font-size:12.5px; font-weight:800; color:#b91c1c;">🚫 Notifikasi Perangkat Diblokir</div>' +
                    '<div style="font-size:11px; color:#7f1d1d; margin-top:2px;">Buka izin Notifikasi di ikon setelan alamat web browser Anda untuk mengaktifkannya kembali.</div>' +
                '</div>' +
                '<button type="button" onclick="window.aktifkanNotifikasiOSManual()" style="background:#dc2626; color:#fff; border:none; border-radius:20px; padding:7px 13px; font-size:11.5px; font-weight:800; cursor:pointer;">⚙️ Petunjuk</button>';
            return;
        }

        if (isOn) {
            panel.style.background = '#f0fdf4';
            panel.style.border = '1.5px solid #86efac';
            panel.innerHTML =
                '<div style="flex:1; min-width:190px;">' +
                    '<div style="font-size:12.5px; font-weight:800; color:#15803d;">✅ Notifikasi Perangkat Aktif</div>' +
                    '<div style="font-size:11px; color:#166534; margin-top:2px;">Pengumuman baru dari Guru akan otomatis muncul di layar perangkatmu.</div>' +
                '</div>' +
                '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
                    '<button type="button" onclick="window.tesNotifikasiOSManual()" style="background:#0284c7; color:#fff; border:none; border-radius:20px; padding:6px 12px; font-size:11px; font-weight:800; cursor:pointer;">🧪 Tes</button>' +
                    '<button type="button" onclick="window.matikanNotifikasiOSManual()" style="background:#64748b; color:#fff; border:none; border-radius:20px; padding:6px 12px; font-size:11px; font-weight:800; cursor:pointer;">🔕 Matikan</button>' +
                '</div>';
            return;
        }

        panel.style.background = '#eff6ff';
        panel.style.border = '1.5px solid #93c5fd';
        panel.innerHTML =
            '<div style="flex:1; min-width:200px;">' +
                '<div style="font-size:12.5px; font-weight:800; color:#0b3954;">🔔 Aktifkan Notifikasi ke Perangkat</div>' +
                '<div style="font-size:11px; color:#334155; margin-top:2px;">Terima pemberitahuan pengumuman &amp; tugas langsung di bar notifikasi HP/Laptop.</div>' +
            '</div>' +
            '<button type="button" onclick="window.aktifkanNotifikasiOSManual()" style="background:linear-gradient(135deg,#0b3954,#0284c7); color:#fff; border:none; border-radius:20px; padding:7px 15px; font-size:11.5px; font-weight:800; cursor:pointer; box-shadow:0 3px 10px rgba(2,132,199,0.28);">🔔 Izinkan Notifikasi</button>';
    };

    // =========================================================================
    // 4. PEMANTAU PENGUMUMAN BARU -> PUSH OTOMATIS KE OS
    // =========================================================================
    window.cekDanDorongNotifBaruKeOS = function() {
        if (!window.osNotifStatusAktif()) return;
        if (typeof window.ambilDaftarNotifSiswaAktif !== 'function') return;

        let daftar = window.ambilDaftarNotifSiswaAktif();
        if (!Array.isArray(daftar) || daftar.length === 0) return;

        let seen = window.osNotifAmbilSeenSet();
        let adaBaru = false;

        daftar.forEach(function(n, idx) {
            let nId = n.id || ('notif_' + (n.judul || '') + '_' + idx);
            if (seen.has(nId)) return;

            seen.add(nId);
            adaBaru = true;

            let judul = '📢 ' + (n.judul || 'Pengumuman Baru');
            let isi = window.osNotifBersihkanHTML(n.html || n.isi || 'Ada pengumuman baru dari Guru.');
            window.kirimNotifikasiKeOS(judul, isi, {
                tag: 'sbd-pengumuman-' + nId,
                notifId: nId,
                url: './index.html?openNotif=1'
            });
        });

        if (adaBaru) {
            window.osNotifSimpanSeenSet(seen);
        }
    };

    // =========================================================================
    // 5. POP-UP IZIN NOTIFIKASI GAYA WELCOME (SEPERTI POP-UP PERTAMA MASUK WEB)
    //    - Otomatis antre jika ada modal Login / Check-in yang terbuka lebih dulu
    //    - Terus muncul setiap kali masuk web hingga notifikasi resmi diizinkan
    // =========================================================================
    window._osNotifPromptShownThisLoad = false;
    window._osNotifPromptWatcher = null;

    window.osNotifPasangCssPopupWelcome = function() {
        if (document.getElementById('css-os-notif-welcome-popup')) return;
        let st = document.createElement('style');
        st.id = 'css-os-notif-welcome-popup';
        st.textContent =
            '@keyframes osNotifPopIn { from { opacity: 0; transform: scale(0.92) translateY(14px); } to { opacity: 1; transform: scale(1) translateY(0); } }' +
            '@keyframes osNotifBellRing { 0%,100% { transform: rotate(0deg); } 15% { transform: rotate(14deg); } 30% { transform: rotate(-12deg); } 45% { transform: rotate(8deg); } 60% { transform: rotate(-6deg); } 75% { transform: rotate(0deg); } }' +
            '#modal-prompt-izin-notif-os {' +
                'position: fixed; inset: 0; z-index: 1000090; display: flex; align-items: center; justify-content: center;' +
                'padding: 16px; background: rgba(7, 24, 41, 0.76); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);' +
                'box-sizing: border-box; font-family: Poppins, sans-serif;' +
            '}' +
            '.os-notif-welcome-card {' +
                'width: 420px; max-width: 94vw; background: #ffffff; border-radius: 20px; overflow: hidden;' +
                'box-shadow: 0 24px 60px rgba(0, 0, 0, 0.42); border: 2px solid rgba(56, 189, 248, 0.35);' +
                'animation: osNotifPopIn 0.28s cubic-bezier(0.22, 1, 0.36, 1); text-align: center;' +
            '}' +
            '.os-notif-welcome-hero {' +
                'background: linear-gradient(135deg, #0b3954 0%, #145374 58%, #0284c7 100%);' +
                'padding: 24px 22px 20px 22px; color: #ffffff; position: relative;' +
            '}' +
            '.os-notif-welcome-pill {' +
                'display: inline-block; background: rgba(254, 240, 138, 0.2); color: #fef08a;' +
                'border: 1px solid rgba(254, 240, 138, 0.45); border-radius: 999px; padding: 3px 12px;' +
                'font-size: 10.5px; font-weight: 800; letter-spacing: 0.4px; margin-bottom: 10px;' +
            '}' +
            '.os-notif-welcome-icon {' +
                'width: 68px; height: 68px; margin: 0 auto 10px auto; border-radius: 50%;' +
                'background: rgba(255, 255, 255, 0.16); border: 2px solid rgba(255, 255, 255, 0.35);' +
                'display: flex; align-items: center; justify-content: center; font-size: 34px;' +
                'box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);' +
            '}' +
            '.os-notif-welcome-icon span { display: inline-block; animation: osNotifBellRing 2.4s ease-in-out infinite; }' +
            '.os-notif-welcome-title { margin: 0; font-size: 18px; font-weight: 800; line-height: 1.3; color: #ffffff; }' +
            '.os-notif-welcome-sub { margin: 5px 0 0 0; font-size: 12px; color: #dbeafe; line-height: 1.45; }' +
            '.os-notif-welcome-body { padding: 18px 22px 20px 22px; background: #ffffff; }' +
            '.os-notif-welcome-list {' +
                'background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 11px 13px;' +
                'margin: 0 0 16px 0; text-align: left; display: flex; flex-direction: column; gap: 7px;' +
                'font-size: 12px; color: #334155; font-weight: 600;' +
            '}' +
            '.os-notif-welcome-btn-primary {' +
                'width: 100%; border: none; border-radius: 12px; padding: 12px 16px; cursor: pointer;' +
                'background: linear-gradient(135deg, #0b3954, #0284c7); color: #ffffff;' +
                'font-family: Poppins, sans-serif; font-size: 13.5px; font-weight: 800;' +
                'box-shadow: 0 8px 20px rgba(2, 132, 199, 0.34); transition: transform 0.15s, opacity 0.15s;' +
            '}' +
            '.os-notif-welcome-btn-primary:hover:not(:disabled) { transform: translateY(-1px); }' +
            '.os-notif-welcome-btn-primary:disabled { opacity: 0.7; cursor: wait; }' +
            '.os-notif-welcome-btn-secondary {' +
                'width: 100%; margin-top: 8px; border: 1px solid #cbd5e1; border-radius: 12px; padding: 9px 14px;' +
                'background: #f8fafc; color: #64748b; font-family: Poppins, sans-serif; font-size: 12px;' +
                'font-weight: 700; cursor: pointer; transition: background 0.15s;' +
            '}' +
            '.os-notif-welcome-btn-secondary:hover { background: #e2e8f0; color: #334155; }';
        document.head.appendChild(st);
    };

    window.osNotifAdaModalLainTerbuka = function() {
        let modals = document.querySelectorAll('.modal-overlay');
        for (let i = 0; i < modals.length; i++) {
            let m = modals[i];
            if (m.id === 'modal-prompt-izin-notif-os') continue;
            let st = window.getComputedStyle(m);
            if (st && st.display !== 'none' && st.visibility !== 'hidden') {
                return true;
            }
        }
        return false;
    };

    window.tutupPopupPromptNotifOS = function() {
        let modal = document.getElementById('modal-prompt-izin-notif-os');
        if (modal) modal.remove();
        if (typeof window.sinkronkanKunciScrollModal === 'function') {
            window.sinkronkanKunciScrollModal();
        }
    };

    window.tampilkanPopupPromptNotifOS = function(forceShow) {
        if (!forceShow) {
            let statLogin = sessionStorage.getItem('statusLogin') || localStorage.getItem('statusLogin_mahardika') || '';
            let isPreviewStudent = (sessionStorage.getItem('previewMode') === 'true');
            let isAdminEditMode = (statLogin === 'admin' && !isPreviewStudent);

            // Jangan mengganggu Admin saat sedang di Mode Edit; tampilkan untuk Siswa, Tamu, & Preview as Student
            if (isAdminEditMode) return;
            if (window.isStrictUjianActive) return;
            if (window.osNotifStatusAktif()) return;
            if (window.osNotifAdaModalLainTerbuka()) return;
            if (window._osNotifPromptShownThisLoad) return;
        }

        if (document.getElementById('modal-prompt-izin-notif-os')) return;

        let supported = ('Notification' in window);
        let isIosBrowser = window.osNotifDeteksiIOS() && !window.osNotifApakahModePWA();
        if (!supported && !isIosBrowser) return;

        window._osNotifPromptShownThisLoad = true;
        if (window._osNotifPromptWatcher) {
            clearInterval(window._osNotifPromptWatcher);
            window._osNotifPromptWatcher = null;
        }

        window.osNotifPasangCssPopupWelcome();
        let perm = supported ? Notification.permission : 'default';

        let pillText = '✨ PEMBERITAHUAN PENTING';
        let judul = 'Aktifkan Notifikasi Belajar';
        let subjudul = 'Supaya info penting dari Guru langsung masuk ke layar HP atau Laptop kamu.';
        let isiKartuHtml =
            '<div class="os-notif-welcome-list">' +
                '<div>📢 Pengumuman kelas &amp; tugas terbaru langsung tampil di layar</div>' +
                '<div>🎯 Pengingat jadwal ujian &amp; kegiatan belajar</div>' +
                '<div>⚡ Sekali klik notifikasi, langsung terbuka ke halaman tujuan</div>' +
            '</div>';

        let tombolHtml =
            '<button type="button" id="btn-os-prompt-izinkan" class="os-notif-welcome-btn-primary">🔔 Izinkan Notifikasi Sekarang</button>' +
            '<button type="button" id="btn-os-prompt-tolak" class="os-notif-welcome-btn-secondary">Tolak / Nanti Saja</button>';

        if (isIosBrowser) {
            pillText = '📱 KHUSUS IPHONE / IPAD';
            judul = 'Pasang ke Layar Utama';
            subjudul = 'Apple mewajibkan aplikasi dipasang di Layar Utama agar notifikasi perangkat dapat aktif.';
            isiKartuHtml =
                '<div class="os-notif-welcome-list">' +
                    '<div>1️⃣ Tekan tombol <b>Share (ikon kotak panah ↑)</b> di Safari</div>' +
                    '<div>2️⃣ Pilih <b>Add to Home Screen / Tambah ke Layar Utama</b></div>' +
                    '<div>3️⃣ Buka aplikasi dari ikon tersebut lalu klik <b>Izinkan</b></div>' +
                '</div>';
            tombolHtml =
                '<button type="button" id="btn-os-prompt-tolak" class="os-notif-welcome-btn-primary">Mengerti (Ingatkan Lagi Nanti)</button>';
        } else if (perm === 'denied') {
            pillText = '🚫 IZIN NOTIFIKASI DIBLOKIR';
            judul = 'Buka Blokir Notifikasi';
            subjudul = 'Notifikasi saat ini sedang diblokir oleh browser perangkat kamu.';
            isiKartuHtml =
                '<div class="os-notif-welcome-list">' +
                    '<div>1️⃣ Klik ikon <b>Setelan / Gembok</b> di sebelah alamat web</div>' +
                    '<div>2️⃣ Buka menu <b>Izin (Permissions) ➔ Notifikasi</b></div>' +
                    '<div>3️⃣ Ubah menjadi <b>Izinkan (Allow)</b> lalu muat ulang halaman</div>' +
                '</div>';
            tombolHtml =
                '<button type="button" id="btn-os-prompt-tolak" class="os-notif-welcome-btn-secondary">Tutup (Ingatkan Lagi Nanti)</button>';
        }

        let modal = document.createElement('div');
        modal.id = 'modal-prompt-izin-notif-os';
        modal.className = 'modal-overlay';
        modal.innerHTML =
            '<div class="os-notif-welcome-card">' +
                '<div class="os-notif-welcome-hero">' +
                    '<div class="os-notif-welcome-pill">' + pillText + '</div>' +
                    '<div class="os-notif-welcome-icon"><span>🔔</span></div>' +
                    '<h3 class="os-notif-welcome-title">' + judul + '</h3>' +
                    '<p class="os-notif-welcome-sub">' + subjudul + '</p>' +
                '</div>' +
                '<div class="os-notif-welcome-body">' +
                    isiKartuHtml +
                    tombolHtml +
                '</div>' +
            '</div>';

        document.body.appendChild(modal);
        if (typeof window.sinkronkanKunciScrollModal === 'function') {
            window.sinkronkanKunciScrollModal();
        }

        let btnTolak = document.getElementById('btn-os-prompt-tolak');
        let btnIzin = document.getElementById('btn-os-prompt-izinkan');

        if (btnTolak) btnTolak.onclick = window.tutupPopupPromptNotifOS;
        if (btnIzin) {
            btnIzin.onclick = async function() {
                btnIzin.disabled = true;
                btnIzin.innerText = '⏳ Meminta Izin Perangkat...';
                await window.aktifkanNotifikasiOSManual();
                window.tutupPopupPromptNotifOS();
            };
        }
    };

    window.jadwalkanPopupPromptNotifOS = function() {
        if (window.osNotifStatusAktif() || window._osNotifPromptShownThisLoad) return;

        // Coba tampilkan cepat setelah halaman selesai dimuat; jika terhalang modal Login/Check-in, antre hingga modal lain tutup
        let cekDanMunculkan = function() {
            if (window.osNotifStatusAktif() || window._osNotifPromptShownThisLoad) {
                if (window._osNotifPromptWatcher) {
                    clearInterval(window._osNotifPromptWatcher);
                    window._osNotifPromptWatcher = null;
                }
                return;
            }
            if (!window.osNotifAdaModalLainTerbuka() && !window.isStrictUjianActive) {
                window.tampilkanPopupPromptNotifOS(false);
            }
        };

        setTimeout(cekDanMunculkan, 900);
        if (!window._osNotifPromptWatcher) {
            window._osNotifPromptWatcher = setInterval(cekDanMunculkan, 1200);
        }
    };

    // Kaitkan otomatis ke pembukaan Modal Notifikasi & respon klik notifikasi dari Service Worker
    function pasangHookNotifOS() {
        if (typeof window.bukaModalNotifikasiSiswa === 'function' && !window.bukaModalNotifikasiSiswa._osNotifHooked) {
            let origBuka = window.bukaModalNotifikasiSiswa;
            let wrapped = function() {
                let res = origBuka.apply(this, arguments);
                window.renderPanelIzinNotifOS();
                return res;
            };
            wrapped._osNotifHooked = true;
            window.bukaModalNotifikasiSiswa = wrapped;
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        pasangHookNotifOS();
        setTimeout(pasangHookNotifOS, 800);

        let params = new URLSearchParams(window.location.search);
        if (params.get('openNotif') === '1') {
            setTimeout(function() {
                if (typeof window.bukaModalNotifikasiSiswa === 'function') {
                    window.bukaModalNotifikasiSiswa();
                }
            }, 900);
        } else {
            window.jadwalkanPopupPromptNotifOS();
        }

        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.addEventListener('message', function(ev) {
                if (ev.data && ev.data.type === 'OPEN_NOTIF_MODAL') {
                    if (typeof window.bukaModalNotifikasiSiswa === 'function') {
                        window.bukaModalNotifikasiSiswa();
                    }
                }
            });
        }

        // Cek pengumuman baru tiap 5 detik untuk didorong ke bar notifikasi OS
        setInterval(window.cekDanDorongNotifBaruKeOS, 5000);
    });
})();