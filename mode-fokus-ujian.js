/* =========================================================================
   MODUL MODE FOKUS UJIAN — VERSI SINKRON PENUH
   Tersinkron 1 pintu dengan ujian-rekap-cbt.js & cbt-focus-mode.js:
   - Persetujuan 1-Klik terpadu di #modal-persiapan-ujian (tidak ada pop-up ganda)
   - Masa Tenggang (Grace Period) 3 Detik untuk gangguan singkat tak sengaja
   - Keluar >= 3 detik otomatis masuk ke window.triggerPelanggaran() resmi
     (sinkron violationCount, penalti bertingkat, localStorage, & Live Monitor)
   - Tombol 1-Tap "Kembali Fullscreen" yang tidak menabrak Timer maupun Dock Bawah
   - Menggunakan Wake Lock & deteksi Split-Screen bawaan ujian-rekap-cbt.js (0 duplikasi)
   ========================================================================= */

(function() {
    const GRACE_PERIOD_MS = 3000; // Toleransi gangguan singkat: 3 detik

    window._mfuState = {
        hiddenAt: 0,
        hiddenTimer: null,
        violationFired: false
    };

    window.mfuPasangCSS = function() {
        if (document.getElementById('css-mode-fokus-ujian')) return;
        let st = document.createElement('style');
        st.id = 'css-mode-fokus-ujian';
        st.textContent =
            'body.strict-mode-active:not(.mode-edit-aktif) #ujian-strict-room .close-btn,' +
            'body.strict-mode-active:not(.mode-edit-aktif) #ujian-strict-room button[onclick*="keluarUjian"],' +
            'body.strict-mode-active:not(.mode-edit-aktif) #ujian-strict-room button[onclick*="batalUjian"] {' +
                'display: none !important; pointer-events: none !important;' +
            '}' +
            '#mfu-fs-reenter-bar {' +
                'position: fixed; top: 56px; left: 50%; transform: translateX(-50%); z-index: 10000480;' +
                'background: rgba(11, 57, 84, 0.96); color: #ffffff; border: 1.5px solid #38bdf8;' +
                'border-radius: 999px; padding: 6px 14px; display: none; align-items: center; gap: 10px;' +
                'font-family: "Poppins", sans-serif; font-size: 11.5px; font-weight: 700;' +
                'box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35); white-space: nowrap;' +
            '}' +
            '#mfu-fs-reenter-bar button {' +
                'background: #38bdf8; color: #0b3954; border: none; border-radius: 999px;' +
                'padding: 4px 12px; font-family: inherit; font-size: 11px; font-weight: 800; cursor: pointer;' +
            '}';
        document.head.appendChild(st);
    };

    window.mfuToast = function(msg, bgColor) {
        let old = document.getElementById('mfu-toast-el');
        if (old) old.remove();
        let el = document.createElement('div');
        el.id = 'mfu-toast-el';
        el.innerText = msg;
        el.style.cssText = 'position:fixed; top:58px; left:50%; transform:translateX(-50%); z-index:10000600; background:' + (bgColor || '#0b3954') + '; color:#ffffff; border:1.5px solid rgba(255,255,255,0.35); padding:9px 18px; border-radius:999px; font-family:"Poppins",sans-serif; font-size:12px; font-weight:700; box-shadow:0 8px 22px rgba(0,0,0,0.3); text-align:center; max-width:90vw;';
        document.body.appendChild(el);
        setTimeout(function() { if (el.parentNode) el.remove(); }, 3400);
    };

    function sedangUjianKetatSiswa() {
        return Boolean(
            window.isStrictUjianActive &&
            !window.sesiLatihanSiswa &&
            !window.sedangDialogSistem &&
            sessionStorage.getItem('statusLogin') !== 'admin'
        );
    }

    // 1. CEK MASA TENGGANG (DIPANGGIL OLEH screenGuardInterval & blurCheckTimer di ujian-rekap-cbt.js)
    window.mfuSedangDalamMasaTenggang = function() {
        if (!sedangUjianKetatSiswa()) return false;
        if (window._mfuState.hiddenAt <= 0) {
            window._mfuState.hiddenAt = Date.now();
            return true;
        }
        return (Date.now() - window._mfuState.hiddenAt) < GRACE_PERIOD_MS;
    };

    // 2. SAAT LAYAR TERSEMBUNYI / KELUAR APLIKASI (DIPANGGIL OLEH visibilitychange & pagehide)
    window.mfuTanganiVisibilityHidden = function() {
        if (!sedangUjianKetatSiswa()) return false;

        // Jika masih dalam transisi masuk ujian / orientasi, abaikan tanpa pelanggaran
        if (Date.now() < (window.ujianEntryShieldUntil || 0)) return true;

        if (window._mfuState.hiddenAt <= 0) {
            window._mfuState.hiddenAt = Date.now();
            window._mfuState.violationFired = false;
        }

        clearTimeout(window._mfuState.hiddenTimer);
        window._mfuState.hiddenTimer = setTimeout(function() {
            if (!sedangUjianKetatSiswa()) return;
            if ((document.hidden || document.visibilityState === 'hidden') && !window._mfuState.violationFired) {
                window._mfuState.violationFired = true;
                if (typeof window.triggerPelanggaran === 'function') {
                    window.triggerPelanggaran('Keluar dari layar ujian (≥ ' + Math.round(GRACE_PERIOD_MS / 1000) + ' detik)');
                }
            }
        }, GRACE_PERIOD_MS);

        return true; // Tahan pelanggaran instan di ujian-rekap-cbt.js
    };

    // 3. SAAT SISWA KEMBALI KE LAYAR UJIAN
    window.mfuTanganiVisibilityKembali = function() {
        clearTimeout(window._mfuState.hiddenTimer);
        window._mfuState.hiddenTimer = null;

        if (!sedangUjianKetatSiswa() || window._mfuState.hiddenAt <= 0) {
            window._mfuState.hiddenAt = 0;
            window._mfuState.violationFired = false;
            return;
        }

        let elapsedMs = Date.now() - window._mfuState.hiddenAt;
        let elapsedSec = Math.max(1, Math.round(elapsedMs / 1000));
        let sudahDihukum = window._mfuState.violationFired;

        window._mfuState.hiddenAt = 0;
        window._mfuState.violationFired = false;

        if (elapsedMs < GRACE_PERIOD_MS) {
            window.mfuToast('⏳ Gangguan singkat (' + elapsedSec + ' dtk) ditoleransi. Tetap fokus di soal ya!', '#d97706');
        } else if (!sudahDihukum && typeof window.triggerPelanggaran === 'function') {
            window.triggerPelanggaran('Keluar dari layar ujian selama ' + elapsedSec + ' detik');
        }
    };

    // 4. BAR 1-TAP KEMBALI FULLSCREEN (NON-IPHONE)
    window.mfuAturBarFullscreen = function(tampil) {
        let bar = document.getElementById('mfu-fs-reenter-bar');
        if (!tampil) {
            if (bar) bar.style.display = 'none';
            return;
        }
        if (!bar) {
            bar = document.createElement('div');
            bar.id = 'mfu-fs-reenter-bar';
            bar.innerHTML =
                '<span>⛶ Layar penuh terlepas</span>' +
                '<button type="button" onclick="if(typeof window.aktifkanFullscreenUjian===\'function\') window.aktifkanFullscreenUjian();">Kembali Fullscreen</button>';
            document.body.appendChild(bar);
        }
        bar.style.display = 'flex';
    };

    document.addEventListener('fullscreenchange', function() {
        let isIphone = typeof window.apakahPerangkatIPhone === 'function' && window.apakahPerangkatIPhone();
        if (!sedangUjianKetatSiswa() || isIphone || window.isPenaltyActive) {
            window.mfuAturBarFullscreen(false);
            return;
        }
        let isFS = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
        window.mfuAturBarFullscreen(!isFS);
    });

    // 5. PERBARUI MODAL PERSIAPAN UJIAN (SATU PINTU PERSETUJUAN — TANPA POP-UP GANDA)
    window.mfuSempurnakanModalPersiapan = function() {
        let modal = document.getElementById('modal-persiapan-ujian');
        if (!modal || modal.getAttribute('data-mfu-upgraded') === '1') return;
        modal.setAttribute('data-mfu-upgraded', '1');

        let h3 = modal.querySelector('.modal-header h3');
        if (h3) h3.innerText = '🛡️ Persetujuan Mode Fokus Ujian';

        let ul = modal.querySelector('.modal-body ul');
        if (ul) {
            ul.innerHTML =
                '<li style="margin-bottom:6px;"><b>Layar Penuh &amp; Tetap Menyala:</b> Layar otomatis masuk <i>Fullscreen</i> dan tidak redup/mati sendiri saat berpikir lama.</li>' +
                '<li style="margin-bottom:6px;"><b>Toleransi Notifikasi (3 Detik):</b> Notifikasi yang numpang lewat tidak langsung dihitung pelanggaran. Disarankan tetap aktifkan <b style="color:#e67e22;">Jangan Ganggu (DND)</b>.</li>' +
                '<li><b>Kunci Navigasi:</b> Tombol kembali/keluar ditahan sampai ujian dikumpulkan. <b style="color:#c0392b;">Keluar aplikasi ≥ 3 detik atau split-screen tercatat sebagai pelanggaran.</b></li>';
        }

        let btn = modal.querySelector('.modal-body button.btn-action');
        if (btn) btn.innerText = '🛡️ IZINKAN & MASUK MODE FOKUS';
    };

    // 6. BERSIHKAN STATE SAAT UJIAN SELESAI / DITUTUP
    function pasangHookTutupUjianMFU() {
        if (typeof window.tutupUjianStrict === 'function' && !window.tutupUjianStrict._mfuHooked) {
            let origTutup = window.tutupUjianStrict;
            window.tutupUjianStrict = function() {
                clearTimeout(window._mfuState.hiddenTimer);
                window._mfuState.hiddenAt = 0;
                window._mfuState.violationFired = false;
                window.mfuAturBarFullscreen(false);
                return origTutup.apply(this, arguments);
            };
            window.tutupUjianStrict._mfuHooked = true;
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        window.mfuPasangCSS();
        window.mfuSempurnakanModalPersiapan();
        pasangHookTutupUjianMFU();
        setTimeout(pasangHookTutupUjianMFU, 300);
    });
})();