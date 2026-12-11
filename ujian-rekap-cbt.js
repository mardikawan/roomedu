/* =========================================================================
   MODUL GERBANG UJIAN, RUANG UJIAN KETAT (ANTI-CHEAT & WAKE LOCK),
   NAVIGASI CBT MELAYANG, REKAP NILAI, SPREADSHEET, OCR LJK, & KOREKSI MANUAL
   ========================================================================= */

window.adminRekapNilaiData = window.adminRekapNilaiData || {};
window.adminUjianAktifData = window.adminUjianAktifData || {};
window.adminLiveMonitorData = window.adminLiveMonitorData || {};
window.koreksiDataBuffer = {};
window.sedangDialogSistem = false;
window.graceOrientationTime = 0;
window.graceKeyboardTime = 0;
window.graceZoomTime = 0;
window.lastDPRUjian = window.devicePixelRatio || 1;
window.screenGuardInterval = null;
window.ujianWakeLock = null;
window.ujianWakeLockTimer = null;
window.ujianEntryShieldUntil = 0;
window.timerIntervalUjian = null;
window.lastViolationTime = window.lastViolationTime || 0;
window.blurCheckTimer = null;

// =========================================================================
// 0. HELPER SINKRONISASI KUNCI FIREBASE, REKAP NILAI, & KUNCI SOAL CBT
// =========================================================================
window.sanitasiKeyRekapFirebase = window.sanitasiKeyRekapFirebase || function(str) {
    return String(str || "").trim().replace(/[.#\[\]\/]/g, "_");
};

window.ambilObjekRekapKelas = function(kls) {
    if (!kls || !window.adminRekapNilaiData) return {};
    let safeKls = window.sanitasiKeyRekapFirebase(kls);
    let hasil = {};

    let sumber = [];
    if (window.adminRekapNilaiData[kls]) sumber.push(window.adminRekapNilaiData[kls]);
    if (safeKls !== kls && window.adminRekapNilaiData[safeKls]) sumber.push(window.adminRekapNilaiData[safeKls]);

    Object.keys(window.adminRekapNilaiData).forEach(function(kKey) {
        if (kKey !== kls && kKey !== safeKls && window.sanitasiKeyRekapFirebase(kKey).toLowerCase() === safeKls.toLowerCase()) {
            sumber.push(window.adminRekapNilaiData[kKey]);
        }
    });

    sumber.forEach(function(objKls) {
        Object.keys(objKls || {}).forEach(function(pktKey) {
            if (!hasil[pktKey]) hasil[pktKey] = {};
            Object.assign(hasil[pktKey], objKls[pktKey] || {});
        });
    });
    return hasil;
};

window.ambilObjekRekapPaket = function(kls, paket) {
    if (!kls || !paket) return {};
    let rekapKls = window.ambilObjekRekapKelas(kls);
    let safePkt = window.sanitasiKeyRekapFirebase(paket).toLowerCase();
    let targetPktLow = String(paket).trim().toLowerCase();
    let gabunganSiswa = {};

    Object.keys(rekapKls).forEach(function(pKey) {
        let pKeyLow = String(pKey).trim().toLowerCase();
        let pKeySafe = window.sanitasiKeyRekapFirebase(pKey).toLowerCase();
        let mapSiswa = rekapKls[pKey] || {};
        let sampel = Object.values(mapSiswa)[0];
        let paketAsliLow = (sampel && sampel.paketAsli) ? String(sampel.paketAsli).trim().toLowerCase() : "";

        if (pKeyLow === targetPktLow || pKeySafe === safePkt || paketAsliLow === targetPktLow) {
            Object.assign(gabunganSiswa, mapSiswa);
        }
    });
    return gabunganSiswa;
};

window.ambilDataSiswaDiObjekRekap = function(rekapPaketObj, namaSiswa) {
    if (!rekapPaketObj || !namaSiswa) return null;
    if (rekapPaketObj[namaSiswa]) return rekapPaketObj[namaSiswa];

    let safeNama = window.sanitasiKeyRekapFirebase(namaSiswa);
    if (rekapPaketObj[safeNama]) return rekapPaketObj[safeNama];

    let targetLow = String(namaSiswa).trim().toLowerCase();
    let safeLow = safeNama.toLowerCase();

    let foundKey = Object.keys(rekapPaketObj).find(function(k) {
        let item = rekapPaketObj[k];
        let namaAsliLow = (item && item.namaAsli) ? String(item.namaAsli).trim().toLowerCase() : "";
        return k.toLowerCase() === targetLow || window.sanitasiKeyRekapFirebase(k).toLowerCase() === safeLow || namaAsliLow === targetLow;
    });
    return foundKey ? rekapPaketObj[foundKey] : null;
};

window.normalisasiKunciPGK = window.normalisasiKunciPGK || function(ans, options) {
    if (ans === undefined || ans === null || ans === "") return [];
    let rawArr = Array.isArray(ans) ? ans : [ans];
    let opts = Array.isArray(options) ? options : [];
    let hasil = [];

    rawArr.forEach(function(item) {
        let s = String(item || "").trim();
        if (!s) return;
        let upper = s.toUpperCase();
        if (/^[A-F]$/.test(upper)) {
            if (!hasil.includes(upper)) hasil.push(upper);
            return;
        }
        let matchOpt = opts.find(function(o) {
            return String(o.label || "").toUpperCase() === upper || String(o.text || "").trim().toLowerCase() === s.toLowerCase();
        });
        if (matchOpt && matchOpt.label) {
            let lbl = String(matchOpt.label).toUpperCase();
            if (!hasil.includes(lbl)) hasil.push(lbl);
        } else if (!hasil.includes(upper)) {
            hasil.push(upper);
        }
    });
    return hasil.sort();
};

window.apakahJawabanPGKBenar = window.apakahJawabanPGKBenar || function(ans, correct, options) {
    let normAns = window.normalisasiKunciPGK(ans, options);
    let normKey = window.normalisasiKunciPGK(correct, options);
    if (normAns.length === 0 || normAns.length !== normKey.length) return false;
    return normAns.every(function(val, idx) { return val === normKey[idx]; });
};

window.dapatkanPoinXPPerSoal = window.dapatkanPoinXPPerSoal || function(tipe) {
    let t = String(tipe || "PG").toUpperCase();
    if (t === "ESSAY" || t === "ESAI") return 15;
    if (t === "IS" || t === "ISIAN" || t === "PGK") return 10;
    return 5;
};

// =========================================================================
// 1. GERBANG MASUK UJIAN SISWA & DETEKSI LAYAR PENUH PRA-UJIAN
// =========================================================================
window.ambilAkunSiswaAktifUjian = function() {
    let stat = sessionStorage.getItem("statusLogin");
    let rawUser = (sessionStorage.getItem("username") || "").trim();
    let userKey = rawUser.toLowerCase();
    if (stat !== "siswa" || !userKey || userKey === "sbd" || userKey === "tamu") return null;

    let mapAkun = window.akunSiswaData || {};
    if (mapAkun[userKey]) return mapAkun[userKey];
    if (mapAkun[rawUser]) return mapAkun[rawUser];

    let foundKey = Object.keys(mapAkun).find(function(k) {
        return k.toLowerCase() === userKey;
    });
    if (foundKey) return mapAkun[foundKey];

    let mapLB = window.leaderboardSiswaData || {};
    let lbData = mapLB[userKey] || mapLB[rawUser];
    if (lbData && lbData.namaLengkap && lbData.kelas) {
        return {
            username: userKey,
            namaLengkap: lbData.namaLengkap,
            kelas: lbData.kelas
        };
    }
    return null;
};

window.bukaModalMasukUjianSiswa = function() {
    let stat = sessionStorage.getItem("statusLogin");
    if (!stat || stat === "tamu") {
        alert("🔒 Akses Ditolak: Mode Ujian terkunci. Anda wajib LOGIN menggunakan akun Siswa terlebih dahulu!");
        if (typeof window.bukaModalLoginSistem === "function") window.bukaModalLoginSistem();
        return;
    }
    if (typeof window.pastikanListenerBankUjianAktif === "function") {
        window.pastikanListenerBankUjianAktif();
    }
    window.bukaModal('modal-enter-ujian');
    window.renderDropdownKelasUjian();
};

window.renderDropdownKelasUjian = function() {
    let stat = sessionStorage.getItem("statusLogin");
    let rawUser = (sessionStorage.getItem("username") || "").trim();
    let userKey = rawUser.toLowerCase();

    if (!stat || stat === "tamu") {
        window.tutupModal('modal-enter-ujian');
        alert("🔒 Akses Ditolak: Mode Ujian terkunci. Anda harus LOGIN menggunakan akun Siswa resmi.");
        if (typeof window.bukaModalLoginSistem === "function") window.bukaModalLoginSistem();
        return;
    }

    let selKelas = document.getElementById('ujian-select-kelas');
    let selNama = document.getElementById('ujian-select-nama');
    let inpNamaManual = document.getElementById('ujian-input-nama-manual');
    let inpKode = document.getElementById('input-kode-ujian');
    if (!selKelas || !selNama) return;

    if (inpKode) inpKode.value = "";

    // JIKA LOGIN SEBAGAI SISWA RESMI: KUNCI OTOMATIS KELAS & NAMA SESUAI AKUNNYA
    if (stat === "siswa" && userKey !== "sbd") {
        let akun = window.ambilAkunSiswaAktifUjian();
        if (akun && akun.kelas && akun.namaLengkap) {
            let safeKls = akun.kelas.replace(/"/g, '&quot;');
            let safeNama = akun.namaLengkap.replace(/"/g, '&quot;');

            selKelas.innerHTML = '<option value="' + safeKls + '" selected>🔒 ' + akun.kelas + ' (Terkunci Sesuai Akun)</option>';
            selKelas.value = akun.kelas;
            selKelas.disabled = true;
            selKelas.style.background = '#eef2f7';
            selKelas.style.color = '#0b3954';
            selKelas.style.cursor = 'not-allowed';

            selNama.style.display = 'block';
            selNama.innerHTML = '<option value="' + safeNama + '" selected>🔒 ' + akun.namaLengkap + '</option>';
            selNama.value = akun.namaLengkap;
            selNama.disabled = true;
            selNama.style.background = '#eef2f7';
            selNama.style.color = '#0b3954';
            selNama.style.cursor = 'not-allowed';

            if (inpNamaManual) {
                inpNamaManual.style.display = 'none';
                inpNamaManual.value = "";
            }
            return;
        }
    }

    // JIKA LOGIN SEBAGAI ADMIN / AKUN TESTING SBD: BUKA PILIHAN KELAS & NAMA
    selKelas.disabled = false;
    selKelas.style.background = '';
    selKelas.style.color = '';
    selKelas.style.cursor = 'pointer';

    selNama.disabled = false;
    selNama.style.background = '';
    selNama.style.color = '';
    selNama.style.cursor = 'pointer';

    let htmlOpt = '<option value="">-- Pilih Kelas Anda --</option>';
    Object.keys(window.adminData || {}).sort().forEach(function(k) {
        htmlOpt += '<option value="' + k + '">' + k + '</option>';
    });

    if (rawUser.toUpperCase() === "SBD") {
        htmlOpt += '<option value="Umum">🌍 Kelas Umum (Akun SBD)</option>';
    }

    selKelas.innerHTML = htmlOpt;
    selNama.innerHTML = '<option value="">-- Pilih Kelas Terlebih Dahulu --</option>';
    if (inpNamaManual) {
        inpNamaManual.style.display = 'none';
        inpNamaManual.value = "";
    }
};

window.updateDropdownNamaUjian = function() {
    let stat = sessionStorage.getItem("statusLogin");
    let userKey = (sessionStorage.getItem("username") || "").trim().toLowerCase();

    if (stat === "siswa" && userKey !== "sbd") {
        window.renderDropdownKelasUjian();
        return;
    }

    let kelas = document.getElementById('ujian-select-kelas').value;
    let selNama = document.getElementById('ujian-select-nama');
    let inpNamaManual = document.getElementById('ujian-input-nama-manual');

    if (!kelas) {
        selNama.innerHTML = '<option value="">-- Pilih Kelas Terlebih Dahulu --</option>';
        selNama.style.display = 'block';
        inpNamaManual.style.display = 'none';
        return;
    }

    if (kelas === "Umum") {
        selNama.style.display = 'none';
        inpNamaManual.style.display = 'block';
        inpNamaManual.value = "";
    } else {
        selNama.style.display = 'block';
        inpNamaManual.style.display = 'none';
        let htmlOpt = '<option value="">-- Pilih Nama Anda --</option>';
        (window.adminData[kelas] || []).slice().sort().forEach(function(s) {
            htmlOpt += '<option value="' + s + '">' + s + '</option>';
        });
        selNama.innerHTML = htmlOpt;
    }
};

window.isVirtualKeyboardOpenUjian = false;
window.unfocusedStartTimeUjian = 0;

// Mesin Anti-Sleep Berlapis: Web Wake Lock API + Silent Audio Keep-Alive (Untuk iOS & Android)
window.aktifkanWakeLockUjian = async function() {
    try {
        if ('wakeLock' in navigator && !window.ujianWakeLock) {
            window.ujianWakeLock = await navigator.wakeLock.request('screen');
            window.ujianWakeLock.addEventListener('release', function() {
                window.ujianWakeLock = null;
            });
        }
    } catch (e) {}

    // Fallback Audio Hening (Mencegah layar sleep di iOS Safari & Android lama)
    try {
        let AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx && !window._ujianKeepAwakeAudioCtx) {
            let ctx = new AudioCtx();
            let osc = ctx.createOscillator();
            let gain = ctx.createGain();
            gain.gain.value = 0.00001; // 100% Hening
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            window._ujianKeepAwakeAudioCtx = ctx;
        } else if (window._ujianKeepAwakeAudioCtx && window._ujianKeepAwakeAudioCtx.state === 'suspended') {
            window._ujianKeepAwakeAudioCtx.resume().catch(function() {});
        }
    } catch (e) {}

    clearInterval(window.ujianWakeLockTimer);
    window.ujianWakeLockTimer = setInterval(async function() {
        if (!window.isStrictUjianActive) {
            clearInterval(window.ujianWakeLockTimer);
            return;
        }
        if ('wakeLock' in navigator && !window.ujianWakeLock && document.visibilityState === 'visible') {
            try {
                window.ujianWakeLock = await navigator.wakeLock.request('screen');
            } catch (e) {}
        }
        if (window._ujianKeepAwakeAudioCtx && window._ujianKeepAwakeAudioCtx.state === 'suspended') {
            window._ujianKeepAwakeAudioCtx.resume().catch(function() {});
        }
    }, 8000);
};

window.matikanWakeLockUjian = function() {
    clearInterval(window.ujianWakeLockTimer);
    window.ujianWakeLockTimer = null;
    if (window.ujianWakeLock) {
        try { window.ujianWakeLock.release(); } catch (e) {}
        window.ujianWakeLock = null;
    }
    if (window._ujianKeepAwakeAudioCtx) {
        try { window._ujianKeepAwakeAudioCtx.close(); } catch (e) {}
        window._ujianKeepAwakeAudioCtx = null;
    }
};

window.setTiraiPrivasiUjian = function(isBlur) {
    let cont = document.getElementById('ujian-strict-container');
    if (!cont) return;

    let isAdmin = sessionStorage.getItem("statusLogin") === "admin";
    let harusBlur = Boolean(isBlur && window.isPenaltyActive && !isAdmin);

    cont.style.filter = harusBlur ? 'blur(25px)' : 'none';
    cont.style.pointerEvents = harusBlur ? 'none' : 'auto';
    cont.style.transition = 'none';
};

window.pasangWatermarkIdentitasUjian = function() {
    let oldWm = document.getElementById('ujian-security-watermark');
    if (oldWm) oldWm.remove();
    if (!window.sesiUjianSiswa) return;

    let wm = document.createElement('div');
    wm.id = 'ujian-security-watermark';
    wm.style.cssText = 'position:fixed; inset:0; pointer-events:none; z-index:100000; overflow:hidden; display:grid; grid-template-columns:repeat(2, 1fr); align-content:space-around; gap:140px 80px; padding:60px 40px; opacity:0.05; user-select:none;';

    let teksWm = (window.sesiUjianSiswa.nama || 'SISWA') + ' • ' + (window.sesiUjianSiswa.kelas || '') + ' • ' + (window.sesiUjianSiswa.kode || '');
    let itemHtml = '';
    for (let i = 0; i < 6; i++) {
        itemHtml += '<div style="transform:rotate(-22deg); font-family:\'Montserrat\',sans-serif; font-size:14px; font-weight:900; color:#0b3954; white-space:nowrap; text-align:center;">' + teksWm + '</div>';
    }
    wm.innerHTML = itemHtml;
    let room = document.getElementById('ujian-strict-room');
    if (room) room.appendChild(wm);
};

window.apakahPerangkatIPhone = function() {
    let ua = navigator.userAgent || '';
    return /iPhone|iPod/i.test(ua);
};

window.apakahTransisiKeyboardAktif = function() {
    if (Date.now() < (window.graceKeyboardTime || 0)) return true;
    // Deteksi Geometri Keyboard Virtual: Tinggi visualViewport menyusut drastis tapi lebar layar tetap penuh
    if (window.visualViewport && window.initUjianHeight) {
        let vw = window.visualViewport.width * (window.visualViewport.scale || 1);
        let vh = window.visualViewport.height * (window.visualViewport.scale || 1);
        let lebarTetapPenuh = Math.abs(vw - window.innerWidth) < 40;
        let tinggiMenyusutKeyboard = vh < (window.initUjianHeight * 0.78);
        if (lebarTetapPenuh && tinggiMenyusutKeyboard) {
            window.isVirtualKeyboardOpenUjian = true;
            return true;
        }
    }
    window.isVirtualKeyboardOpenUjian = false;
    return false;
};

window.apakahTransisiZoomAktif = function() {
    return Date.now() < (window.graceZoomTime || 0);
};

// Banner Peringatan Fokus Lembut (Menangkal Floating AI Tanpa Menghukum Siswa yang Kena Notifikasi Lewat / Keyboard)
window.tampilkanSoftWarningFokusUjian = function(tampil, sisaDetik) {
    let banner = document.getElementById('ujian-soft-focus-banner');
    if (!tampil) {
        if (banner) banner.style.display = 'none';
        return;
    }
    if (!banner) {
        banner = document.createElement('div');
        banner.id = 'ujian-soft-focus-banner';
        banner.style.cssText = 'position:fixed; top:70px; left:50%; transform:translateX(-50%); background:#f39c12; color:#fff; border:2px solid #fff; padding:10px 18px; border-radius:12px; font-family:\'Poppins\',sans-serif; font-size:12.5px; font-weight:800; z-index:1000002; box-shadow:0 8px 25px rgba(0,0,0,0.35); text-align:center; max-width:90vw; cursor:pointer;';
        banner.onclick = function() {
            window.unfocusedStartTimeUjian = 0;
            banner.style.display = 'none';
            window.focus();
        };
        document.body.appendChild(banner);
    }
    banner.style.display = 'block';
    banner.innerHTML = '⚠️ Fokus Layar Terlepas! Ketuk layar ujian sekarang (' + Math.max(1, sisaDetik) + ' dtk) atau tutup aplikasi mengambang di atas layar!';
};

window.cekKondisiLayarPenuhDanBersih = function() {
    // 1. Pelanggaran mutlak jika halaman disembunyikan (pindah tab, tekan Home, pindah aplikasi, layar mati)
    if (document.visibilityState === 'hidden' || document.hidden) {
        return { aman: false, alasan: "Keluar dari ruang ujian atau membuka tab/aplikasi lain!" };
    }

    // 2. Masa transisi masuk ujian, putar orientasi, keyboard virtual terbuka, atau mencubit zoom -> 100% AMAN
    if (
        Date.now() < (window.ujianEntryShieldUntil || 0) ||
        Date.now() < (window.graceOrientationTime || 0) ||
        window.apakahTransisiKeyboardAktif() ||
        window.apakahTransisiZoomAktif()
    ) {
        return { aman: true, alasan: "" };
    }

    // 3. Khusus iPhone (iOS): iPhone tidak memiliki Split-Screen
    if (window.apakahPerangkatIPhone()) {
        return { aman: true, alasan: "" };
    }

    let rawSW = window.screen.availWidth || window.screen.width || window.innerWidth;
    let rawSH = window.screen.availHeight || window.screen.height || window.innerHeight;
    let iw = window.innerWidth;
    let ih = window.innerHeight;
    let uw = window.outerWidth || iw;
    let uh = window.outerHeight || ih;

    let vScale = (window.visualViewport && window.visualViewport.scale) ? window.visualViewport.scale : 1;
    let vWidth = (window.visualViewport && window.visualViewport.width) ? window.visualViewport.width : iw;
    let effectiveWidth = Math.max(iw, vWidth * vScale);

    let isLandscape = iw > ih;
    let sw = isLandscape ? Math.max(rawSW, rawSH) : Math.min(rawSW, rawSH);
    let sh = isLandscape ? Math.min(rawSW, rawSH) : Math.max(rawSW, rawSH);

    let isMobileOrTablet = /Android|iPad|iPhone|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints && navigator.maxTouchPoints > 1);

    if (isMobileOrTablet) {
        // Deteksi Split-Screen Samping jika lebar menyempit di bawah 65% lebar layar fisik
        if (effectiveWidth < sw * 0.65) {
            return { aman: false, alasan: "Terdeteksi mode Layar Terbelah (Split-Screen) atau Jendela Mengambang!" };
        }
        // Deteksi Split-Screen Atas-Bawah HANYA jika window.innerHeight sendiri menyusut ekstrem (< 42% layar fisik)
        // dan BUKAN karena keyboard virtual
        let activeEl = document.activeElement;
        let activeTag = (activeEl && activeEl.tagName) ? activeEl.tagName.toUpperCase() : '';
        let sedangFokusKetik = (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT');
        if (!sedangFokusKetik && !window.isVirtualKeyboardOpenUjian && ih < sh * 0.42) {
            return { aman: false, alasan: "Ukuran layar terlalu pendek (Terdeteksi Split-Screen Atas-Bawah)!" };
        }
    } else {
        if (uw > 0 && uw < sw * 0.70) {
            return { aman: false, alasan: "Jendela browser diperkecil (Terdeteksi Split-Screen Samping). Maksimalkan jendela Anda!" };
        }
        if (uh > 0 && uh < sh * 0.65) {
            return { aman: false, alasan: "Tinggi jendela browser diperkecil (Terdeteksi Split-Screen Atas-Bawah)!" };
        }
    }

    return { aman: true, alasan: "" };
};

window.aktifkanFullscreenUjian = function() {
    if (window.apakahPerangkatIPhone()) return;

    let elem = document.documentElement;
    let opsiImmersive = { navigationUI: "hide" };
    try {
        if (elem.requestFullscreen) {
            elem.requestFullscreen(opsiImmersive).catch(function() {
                elem.requestFullscreen().catch(function() {});
            });
        } else if (elem.webkitRequestFullscreen) {
            elem.webkitRequestFullscreen();
        } else if (elem.msRequestFullscreen) {
            elem.msRequestFullscreen();
        }
        if (navigator.keyboard && typeof navigator.keyboard.lock === "function") {
            navigator.keyboard.lock(["Escape", "MetaLeft", "MetaRight", "AltLeft", "Tab"]).catch(function() {});
        }
    } catch (e) {}
};

// Pengunci Mati Tombol Back (20 Lapis Buffer)
window.pasangKunciMatiTombolBack = function() {
    if (sessionStorage.getItem("statusLogin") === "admin") return;
    try {
        for (let i = 0; i < 20; i++) {
            window.history.pushState({ inExamLocked: true, step: i }, "", window.location.href);
        }
    } catch (e) {}
};

window.normalisasiSoalUjianCBT = function(rawSoal) {
    let arr = Array.isArray(rawSoal) ? rawSoal : Object.values(rawSoal || {});
    return arr.filter(Boolean).map(function(q, idx) {
        if (typeof window.normalisasiSatuButirSoalBank === "function") {
            let normQ = window.normalisasiSatuButirSoalBank(q, idx);
            if (normQ) return normQ;
        }
        let copyQ = Object.assign({}, q);
        copyQ.originalIndex = (typeof copyQ.originalIndex === 'number') ? copyQ.originalIndex : idx;
        copyQ.question = copyQ.question || copyQ.soal || "";

        let rawOpts = Array.isArray(copyQ.options) ? copyQ.options : Object.values(copyQ.options || {});
        copyQ.options = rawOpts.map(function(opt, oIdx) {
            if (typeof opt === 'object' && opt !== null) {
                return {
                    label: String(opt.label || String.fromCharCode(65 + oIdx)).toUpperCase().trim(),
                    text: opt.text !== undefined ? String(opt.text) : ""
                };
            }
            return {
                label: String.fromCharCode(65 + oIdx),
                text: String(opt || "")
            };
        });

        let rawType = String(copyQ.type || copyQ.tipe || 'PG').trim().toUpperCase();
        if (rawType === 'SHORT_ANSWER' || rawType === 'ISIAN' || rawType === 'ISIAN SINGKAT' || rawType === 'IS') {
            copyQ.type = 'IS';
        } else if (rawType === 'ESSAY' || rawType === 'ESAI' || rawType === 'URAIAN') {
            copyQ.type = 'Essay';
        } else if (rawType === 'PGK' || rawType.indexOf('KOMPLEKS') !== -1) {
            copyQ.type = 'PGK';
        } else {
            copyQ.type = (copyQ.options.length === 0) ? 'IS' : 'PG';
        }

        let rawCorrect = copyQ.correct || copyQ.correctAnswers || copyQ.kunci || [];
        if (typeof rawCorrect === 'string') rawCorrect = [rawCorrect];
        else if (!Array.isArray(rawCorrect)) rawCorrect = Object.values(rawCorrect);
        copyQ.correct = rawCorrect;

        return copyQ;
    });
};

window.hitungBobotIdealUjian = function(paketData, soalArr) {
    let jml = (soalArr && soalArr.length) ? soalArr.length : 1;
    let rataPerSoal = 100 / jml;
    let rawBobot = (paketData && paketData.bobot) ? paketData.bobot : {};
    return {
        PG: Number(rawBobot.PG) > 0 ? Number(rawBobot.PG) : rataPerSoal,
        PGK: Number(rawBobot.PGK) > 0 ? Number(rawBobot.PGK) : rataPerSoal,
        IS: Number(rawBobot.IS) > 0 ? Number(rawBobot.IS) : rataPerSoal,
        Essay: Number(rawBobot.Essay) > 0 ? Number(rawBobot.Essay) : rataPerSoal
    };
};

window.ambilDataMonitorSiswaSinkron = function(namaPaket, kelas, namaLengkap) {
    if (!window.adminLiveMonitorData) return null;
    let safePkt = window.sanitasiKeyRekapFirebase(namaPaket);
    let safeKls = window.sanitasiKeyRekapFirebase(kelas);
    let safeNama = window.sanitasiKeyRekapFirebase(namaLengkap);

    let pktObj = window.adminLiveMonitorData[namaPaket] || window.adminLiveMonitorData[safePkt] || null;
    if (!pktObj) {
        let foundPktKey = Object.keys(window.adminLiveMonitorData).find(function(k) {
            return window.sanitasiKeyRekapFirebase(k).toLowerCase() === safePkt.toLowerCase();
        });
        if (foundPktKey) pktObj = window.adminLiveMonitorData[foundPktKey];
    }
    if (!pktObj) return null;

    let klsObj = pktObj[kelas] || pktObj[safeKls] || null;
    if (!klsObj) {
        let foundKlsKey = Object.keys(pktObj).find(function(k) {
            return window.sanitasiKeyRekapFirebase(k).toLowerCase() === safeKls.toLowerCase();
        });
        if (foundKlsKey) klsObj = pktObj[foundKlsKey];
    }
    if (!klsObj) return null;

    if (klsObj[namaLengkap]) return klsObj[namaLengkap];
    if (klsObj[safeNama]) return klsObj[safeNama];

    let foundNamaKey = Object.keys(klsObj).find(function(k) {
        let item = klsObj[k];
        let namaItem = (item && item.nama) ? String(item.nama).trim().toLowerCase() : "";
        return k.toLowerCase() === namaLengkap.toLowerCase() || window.sanitasiKeyRekapFirebase(k).toLowerCase() === safeNama.toLowerCase() || namaItem === namaLengkap.toLowerCase();
    });
    return foundNamaKey ? klsObj[foundNamaKey] : null;
};

// Verifikasi Masuk Ujian EKSTREM HEMAT (Hanya unduh 1 data spesifik! Siap untuk 200-500 Siswa Serentak)
window.verifikasiMasukUjian = async function() {
    let statLogin = sessionStorage.getItem("statusLogin");
    let userLogin = (sessionStorage.getItem("username") || "").trim().toLowerCase();
    if (!statLogin || statLogin === "tamu") {
        window.tutupModal('modal-enter-ujian');
        alert("🔒 Akses Ditolak: Anda wajib login menggunakan akun Siswa resmi!");
        if (typeof window.bukaModalLoginSistem === "function") window.bukaModalLoginSistem();
        return;
    }

    let kelas = document.getElementById('ujian-select-kelas').value;
    let namaLengkap = kelas === "Umum" ? document.getElementById('ujian-input-nama-manual').value.trim() : document.getElementById('ujian-select-nama').value;
    let kode = document.getElementById('input-kode-ujian').value.trim().toUpperCase();

    if (statLogin === "siswa" && userLogin !== "sbd") {
        let akunResmi = window.ambilAkunSiswaAktifUjian();
        if (!akunResmi || !akunResmi.kelas || !akunResmi.namaLengkap) {
            return alert("⏳ Data akun siswa Anda sedang disinkronkan. Silakan tunggu 2 detik lalu klik Mulai Ujian kembali.");
        }
        kelas = akunResmi.kelas;
        namaLengkap = akunResmi.namaLengkap;
    }

    if (!kelas) return alert("Pilih kelas Anda terlebih dahulu!");
    if (!namaLengkap) return alert("Pilih (atau isi) nama lengkap Anda terlebih dahulu!");
    if (!kode) return alert("Masukkan Kode Ujian!");

    let btnMulai = document.querySelector('#modal-enter-ujian .btn-action');
    let oldBtnTxt = btnMulai ? btnMulai.innerText : "🚀 Mulai Ujian 🔒";
    if (btnMulai) {
        btnMulai.disabled = true;
        btnMulai.innerText = "⏳ Menyiapkan Ujian (Hemat Kuota)...";
    }

    try {
        // 1. Cek & Tarik Kode Ujian Aktif
        if (!window.adminUjianAktifData || !window.adminUjianAktifData[kode]) {
            if (typeof window.tarikDataRinganBerkalaRest === "function") {
                await new Promise(function(resolve) {
                    window.tarikDataRinganBerkalaRest(resolve, true);
                    setTimeout(resolve, 3500);
                });
            }
        }

        let ujianAktif = window.adminUjianAktifData ? window.adminUjianAktifData[kode] : null;
        if (!ujianAktif) return alert("❌ Kode Ujian tidak valid atau ujian belum diaktifkan oleh guru!");
        if (ujianAktif.kelas && ujianAktif.kelas !== kelas && kelas !== "Umum") return alert("⚠️ Kode ujian ini khusus untuk kelas " + ujianAktif.kelas + "!");

        let namaPaket = ujianAktif.paket;
        let isRemedialExam = Boolean(ujianAktif.isRemedial);
        let targetPaketNilai = (isRemedialExam && ujianAktif.targetPaket) ? ujianAktif.targetPaket : namaPaket;
        let safePaketLM = window.sanitasiKeyRekapFirebase(namaPaket);
        let safeTargetPaketLM = window.sanitasiKeyRekapFirebase(targetPaketNilai);
        let safeKelasLM = window.sanitasiKeyRekapFirebase(kelas);
        let safeNamaLM = window.sanitasiKeyRekapFirebase(namaLengkap);
        let basePathServer = "data_guru/" + (window.guruAktif || "mahardika");

        let maxScoreRemedial = Number(ujianAktif.maxScore) || 0;
        let isResumeMode = false;
        let prevPelanggaran = 0;

        let monitorPaketKey = (typeof window.buatKeyPaketLiveMonitor === "function") ? window.buatKeyPaketLiveMonitor(namaPaket, isRemedialExam) : (isRemedialExam ? (namaPaket + " (Remedial)") : namaPaket);
        let safeMonPkt = window.sanitasiKeyRekapFirebase(monitorPaketKey);

        // 2. CEK STATUS LIVE MONITOR & REKAP NILAI SPESIFIK SISWA INI (Pada Paket Target jika Remedial Silang)
        let [dataMonitorSiswa, dataNilaiLama] = await Promise.all([
            new Promise(function(resolve) {
                window.bacaDataRestFirebase(basePathServer + "/admin_live_monitor/" + safeMonPkt + "/" + safeKelasLM + "/" + safeNamaLM, function(val) {
                    resolve(val);
                }, function() { resolve(null); }, { forceRefresh: true, ttlMs: 0 });
            }),
            new Promise(function(resolve) {
                window.bacaDataRestFirebase(basePathServer + "/admin_rekap_nilai/" + safeKelasLM + "/" + safeTargetPaketLM + "/" + safeNamaLM, function(val) {
                    resolve(val);
                }, function() { resolve(null); }, { forceRefresh: true, ttlMs: 0 });
            })
        ]);

        // 3. BLOKIR MUTLAK JIKA DIKELUARKAN, SELESAI, ATAU PELANGGARAN MENCAPAI 6x
        if (dataMonitorSiswa) {
            let statusLM = String(dataMonitorSiswa.status || "").trim();
            prevPelanggaran = Number(dataMonitorSiswa.pelanggaran) || 0;

            if (statusLM === "Selesai" || statusLM === "Dikeluarkan" || prevPelanggaran >= 6) {
                let ketStatus = (statusLM === "Dikeluarkan" || prevPelanggaran >= 6) ? "DIKELUARKAN KARENA MELANGGAR (6x)" : "SUDAH SELESAI";
                return alert("🚫 AKSES DITOLAK MUTLAK!\n\nStatus ujian Anda pada sesi \"" + monitorPaketKey + "\" tercatat: " + ketStatus + ".\nAnda tidak dapat masuk kembali tanpa izin Guru.");
            } else if (statusLM === "Sedang Mengerjakan") {
                // Jika sebelumnya sudah 5x melanggar lalu keluar/refresh, pelanggaran menjadi 6 -> langsung kunci jadi Dikeluarkan!
                if (prevPelanggaran + 1 >= 6 && statLogin !== "admin") {
                    let payloadKick = {
                        kelas: kelas,
                        nama: namaLengkap,
                        paket: monitorPaketKey,
                        isRemedial: isRemedialExam,
                        status: "Dikeluarkan",
                        pelanggaran: prevPelanggaran + 1,
                        waktuUpdate: new Date().toISOString()
                    };
                    if (typeof window.simpanStatusLiveMonitorKeDB === "function") {
                        window.simpanStatusLiveMonitorKeDB(monitorPaketKey, kelas, namaLengkap, payloadKick);
                    }
                    return alert("🚫 AKSES DIBLOKIR!\n\nTotal pelanggaran Anda telah mencapai batas maksimal (6x) karena keluar dari ruang ujian.\nStatus Anda otomatis dikunci menjadi DIKELUARKAN!");
                }

                let lanjut = confirm("⚠️ TERDETEKSI TERKELUAR DARI UJIAN!\n\nSistem menemukan sesi Anda sebelumnya terputus di tengah jalan.\nAnda dapat masuk kembali untuk melanjutkannya (waktu & jawaban tersimpan), NAMUN pelanggaran Anda akan bertambah +1.\n\nKlik OK untuk meneruskan ujian.");
                if (!lanjut) return;
                isResumeMode = true;
            }
        }

        // 4. BLOKIR JIKA NILAI SUDAH TERCATAT / SUDAH TUNTAS KKM PADA PAKET TARGET
        if (dataNilaiLama && dataNilaiLama.nilaiAkhir !== undefined) {
            if (!isRemedialExam) {
                return alert("🚫 AKSES DITOLAK!\n\nNilai Anda untuk ujian \"" + namaPaket + "\" sudah tercatat di Rekap Nilai Guru (" + dataNilaiLama.nilaiAkhir + ").\nAnda tidak dapat mengikuti ujian yang sama dua kali.");
            } else {
                let targetKkmCek = maxScoreRemedial || (typeof window.dapatkanKKMKelas === "function" ? window.dapatkanKKMKelas(kelas) : 75);
                if (parseFloat(dataNilaiLama.nilaiAkhir) >= targetKkmCek) {
                    return alert("✅ Nilai Anda pada evaluasi \"" + targetPaketNilai + "\" sudah mencapai batas KKM (" + dataNilaiLama.nilaiAkhir + "). Anda tidak perlu mengikuti ujian remedial ini.");
                }
            }
        }

        // 5. Tarik SPESIFIK 1 PAKET SOAL SAJA (Hanya diunduh jika siswa lolos verifikasi di atas!)
        let paketData = (window.adminBankUjianData && (window.adminBankUjianData[namaPaket] || window.adminBankUjianData[safePaketLM])) || null;
        if (!paketData || (!paketData.soal && !paketData.questions)) {
            paketData = await new Promise(function(resolve) {
                window.bacaDataRestFirebase(basePathServer + "/admin_bank_ujian/" + safePaketLM, function(val) {
                    resolve(val);
                }, function() { resolve(null); }, { forceRefresh: false, ttlMs: 300000 });
            });
            if (paketData) {
                if (!window.adminBankUjianData) window.adminBankUjianData = {};
                window.adminBankUjianData[safePaketLM] = paketData;
            }
        }

        if (!paketData || (!paketData.soal && !paketData.questions)) {
            return alert("❌ Paket Bank Soal untuk ujian \"" + namaPaket + "\" tidak ditemukan. Pastikan Guru sudah menyimpan Bank Soal tersebut.");
        }

        // Normalisasi & Pengacakan Soal
        let rawSoalList = Array.isArray(paketData.soal) ? paketData.soal : (Array.isArray(paketData.questions) ? paketData.questions : Object.values(paketData.soal || {}));
        let soalDisiapkan = window.normalisasiSoalUjianCBT(rawSoalList);
        
        if (soalDisiapkan.length === 0) return alert("❌ Paket ujian ini belum memiliki daftar soal yang valid.");
        soalDisiapkan.sort(function() { return Math.random() - 0.5; });

        if (document.activeElement && typeof document.activeElement.blur === "function") document.activeElement.blur();
        
        let cekLayar = window.cekKondisiLayarPenuhDanBersih();
        if (!cekLayar.aman && statLogin !== "admin") {
            return alert("⚠️ TIDAK DAPAT MEMULAI UJIAN!\n\n" + cekLayar.alasan + "\n\nPastikan layar bersih, penuh (Full Screen), dan tidak membuka aplikasi tambahan.");
        }

        window.ujianEntryShieldUntil = Date.now() + 5000;
        window.graceOrientationTime = Date.now() + 5000;
        window.graceKeyboardTime = Date.now() + 5000;
        window.graceZoomTime = Date.now() + 5000;

        window.sesiUjianSiswa = {
            kelas: kelas,
            nama: namaLengkap,
            kode: kode,
            paket: namaPaket,
            targetPaket: targetPaketNilai,
            monitorPaket: monitorPaketKey,
            durasi: Number(ujianAktif.durasi) || 90,
            soal: soalDisiapkan,
            bobot: window.hitungBobotIdealUjian(paketData, soalDisiapkan),
            jawaban: {},
            isResumeMode: isResumeMode,
            prevPelanggaran: prevPelanggaran,
            isRemedial: isRemedialExam,
            maxScore: maxScoreRemedial,
            dataNilaiTargetLama: dataNilaiLama || null
        };

        window.tutupModal('modal-enter-ujian');
        window.bukaModal('modal-persiapan-ujian');
    } catch (err) {
        console.error("Error Verifikasi Ujian:", err);
        alert("Terjadi kesalahan saat memeriksa server. Periksa koneksi internet Anda.");
    } finally {
        if (btnMulai) {
            btnMulai.disabled = false;
            btnMulai.innerText = oldBtnTxt;
        }
    }
};

window.tampilkanPersiapanUjian = function() {
    window.bukaModal('modal-persiapan-ujian');
};

// Saat Siswa Klik "OKE, SAYA MENGERTI & SIAP!" -> Langsung Kunci Wake Lock, Fullscreen, & Tombol Back di Dalam User Gesture!
window.mulaiLoadingMasukUjian = function() {
    window.tutupModal('modal-persiapan-ujian');

    // Aktifkan kunci ujian, Wake Lock, Fullscreen, dan penahan tombol Back SEKARANG JUGA (di dalam event klik langsung)
    window.ujianEntryShieldUntil = Date.now() + 5000;
    window.graceOrientationTime = Date.now() + 5000;
    window.graceKeyboardTime = Date.now() + 5000;
    window.graceZoomTime = Date.now() + 5000;
    window.isStrictUjianActive = true;

    window.aktifkanFullscreenUjian();
    window.aktifkanWakeLockUjian();
    window.pasangKunciMatiTombolBack();

    let loading = document.getElementById("loading-masuk-ujian");
    if (loading) loading.style.display = "flex";

    setTimeout(function() {
        if (loading) loading.style.display = "none";
        window.bukaRuangUjianStrict();
    }, 1500);
};

// =========================================================================
// 2. RUANG UJIAN KETAT (STRICT MODE, TIMER, & PENGUMPULAN JAWABAN)
// =========================================================================
window.alertAmanUjian = function(pesan, onDone) {
    window.sedangDialogSistem = true;
    if (typeof window.tampilkanCustomDialog === "function") {
        window.tampilkanCustomDialog("alert", String(pesan || ""), null, function() {
            setTimeout(function() { window.sedangDialogSistem = false; }, 400);
            if (onDone) onDone();
        });
        let mdl = document.getElementById("modal-custom-dialog");
        if (mdl) mdl.style.zIndex = "10000005";
    } else {
        alert(pesan);
        setTimeout(function() { window.sedangDialogSistem = false; }, 800);
        if (onDone) onDone();
    }
};

window.confirmAmanUjian = function(pesan, onResult) {
    window.sedangDialogSistem = true;
    if (typeof window.tampilkanCustomDialog === "function" && typeof onResult === "function") {
        window.tampilkanCustomDialog("confirm", String(pesan || ""), null, function(isYes) {
            setTimeout(function() { window.sedangDialogSistem = false; }, 400);
            onResult(Boolean(isYes));
        });
        let mdl = document.getElementById("modal-custom-dialog");
        if (mdl) mdl.style.zIndex = "10000005";
        return;
    }
    let hasil = window._originalConfirm ? window._originalConfirm(pesan) : confirm(pesan);
    setTimeout(function() { window.sedangDialogSistem = false; }, 800);
    if (onResult) onResult(hasil);
    return hasil;
};

window.simpanCadanganLokalUjian = function() {
    if (!window.sesiUjianSiswa) return;
    try {
        let keyCadangan = 'cadangan_ujian_' + window.sesiUjianSiswa.kode + '_' + window.sesiUjianSiswa.kelas + '_' + window.sesiUjianSiswa.nama;
        localStorage.setItem(keyCadangan, JSON.stringify({
            jawaban: window.sesiUjianSiswa.jawaban || {},
            violationCount: window.violationCount || 0,
            sisaDetik: window.sisaDetikUjian || (window.sesiUjianSiswa.durasi * 60),
            urutanSoal: window.sesiUjianSiswa.soal // Kunci urutan soal hasil pengacakan pertama
        }));
    } catch (e) {}
};

window.hapusCadanganLokalUjian = function() {
    if (!window.sesiUjianSiswa) return;
    try {
        let keyCadangan = 'cadangan_ujian_' + window.sesiUjianSiswa.kode + '_' + window.sesiUjianSiswa.kelas + '_' + window.sesiUjianSiswa.nama;
        localStorage.removeItem(keyCadangan);
    } catch (e) {}
};

window.bukaRuangUjianStrict = function() {
    let header = document.getElementById('header-wrap');
    let nav = document.getElementById('main-nav');
    let breadcrumb = document.querySelector('.bottom-breadcrumb-bar');
    let editorWrap = document.getElementById('main-editor-wrapper');
    if (header) header.style.display = 'none';
    if (nav) nav.style.display = 'none';
    if (breadcrumb) breadcrumb.style.display = 'none';
    if (editorWrap) editorWrap.style.display = 'none';

    document.body.style.overflow = 'auto';
    document.body.classList.add('strict-mode-active');

    let overlayWarn = document.getElementById('strict-warning-overlay');
    if (overlayWarn) overlayWarn.style.display = 'none';

    let room = document.getElementById('ujian-strict-room');
    if (room) {
        room.style.display = 'block';
        room.style.touchAction = 'pan-x pan-y pinch-zoom';
        room.scrollTop = 0;
    }
    window.scrollTo(0, 0);

    let judulUI = document.getElementById('ujian-judul-ui');
    if (judulUI) {
        judulUI.style.color = '#c0392b';
        judulUI.innerText = "🎯 " + window.sesiUjianSiswa.paket + (window.sesiUjianSiswa.isRemedial ? " (REMEDIAL)" : "");
    }
    let subUI = document.getElementById('ujian-strict-subtitle');
    if (subUI) subUI.innerText = "Mode Ketat: Dilarang Keluar atau Membuka Aplikasi Lain! (Layar Anti-Sleep Aktif)";

    let isAdmin = sessionStorage.getItem("statusLogin") === "admin";
    let btnCloseStrict = document.getElementById('btn-close-strict');
    if (btnCloseStrict) {
        btnCloseStrict.style.display = isAdmin ? 'block' : 'none';
    }

    let pkt = window.sesiUjianSiswa;
    let keyCadangan = 'cadangan_ujian_' + pkt.kode + '_' + pkt.kelas + '_' + pkt.nama;
    let dataLokal = null;
    try {
        let rawLokal = localStorage.getItem(keyCadangan);
        if (rawLokal) dataLokal = JSON.parse(rawLokal);
    } catch (e) {}

    if (dataLokal && dataLokal.jawaban) {
        window.sesiUjianSiswa.jawaban = dataLokal.jawaban;
        let serverViolation = Number(pkt.prevPelanggaran) || 0;
        let prevLokalViolation = Math.max(Number(dataLokal.violationCount) || 0, serverViolation);
        
        // PASTI KENA PENALTI: Jika masuk lewat mode resume (refresh/terkeluar), pastikan pelanggaran bertambah minimal +1.
        // Logika ini mencegah hukuman ganda tapi memastikan siswa yang nge-refresh tetap dihukum.
        if (pkt.isResumeMode && prevLokalViolation <= serverViolation) {
            prevLokalViolation = serverViolation + 1;
        }
        window.violationCount = prevLokalViolation; 
        window.sisaDetikUjian = dataLokal.sisaDetik || (pkt.durasi * 60);
        
        // Pulihkan urutan soal persis seperti saat ujian baru dimulai agar jawaban tidak tertukar
        if (dataLokal.urutanSoal && dataLokal.urutanSoal.length > 0) {
            window.sesiUjianSiswa.soal = dataLokal.urutanSoal;
        }
    } else {
        window.sesiUjianSiswa.jawaban = {};
        window.violationCount = pkt.isResumeMode ? (Number(pkt.prevPelanggaran) || 0) + 1 : (Number(pkt.prevPelanggaran) || 0);
        window.sisaDetikUjian = pkt.durasi * 60;
    }
    window.simpanCadanganLokalUjian();

    if (window.violationCount >= 6 && !isAdmin) {
        window.isStrictUjianActive = false;
        window.alertAmanUjian("❌ AKSES DIBLOKIR!\n\nTotal pelanggaran Anda telah mencapai batas maksimal (6x).\n\nUjian dihentikan paksa dan hasil Anda akan otomatis dikumpulkan!");
        window.kumpulkanUjianSiswa(true, true);
        return;
    }

    window.isPenaltyActive = false;
    clearInterval(window.penaltyInterval);
    window.penaltyInterval = null;

    window.setTiraiPrivasiUjian(false);
    window.renderSoalUjianSiswa();
    window.mulaiTimerUjian();

    window.lastOrientation = window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
    window.initUjianWidth = window.innerWidth;
    window.initUjianHeight = window.innerHeight;
    window.ujianEntryShieldUntil = Date.now() + 4000;
    window.graceOrientationTime = Date.now() + 4000;
    window.graceKeyboardTime = Date.now() + 3000;
    window.graceZoomTime = Date.now() + 3000;
    window.isStrictUjianActive = true;

    window.aktifkanWakeLockUjian();
    window.pasangWatermarkIdentitasUjian();
    window.pasangKunciMatiTombolBack();

    if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
        navigator.mediaDevices.getDisplayMedia = function() {
            window.triggerPelanggaran("Terdeteksi percobaan merekam layar (Screen Recording)!");
            return Promise.reject(new Error("Screen recording dilarang selama ujian."));
        };
    }

    window.unfocusedStartTimeUjian = 0;
    window.tampilkanSoftWarningFokusUjian(false, 0);

    clearInterval(window.screenGuardInterval);
    window.screenGuardInterval = setInterval(function() {
        if (!window.isStrictUjianActive || window.isPenaltyActive || window.sedangDialogSistem) {
            window.tampilkanSoftWarningFokusUjian(false, 0);
            return;
        }
        if (sessionStorage.getItem("statusLogin") === "admin") return;

        // 1. Pengecekan Mutlak: Hormati masa tenggang 3 detik dari mode-fokus-ujian.js
        if (document.visibilityState === 'hidden' || document.hidden) {
            if (typeof window.mfuSedangDalamMasaTenggang === "function" && window.mfuSedangDalamMasaTenggang()) {
                return;
            }
            window.tampilkanSoftWarningFokusUjian(false, 0);
            window.triggerPelanggaran("Keluar dari ruang ujian atau membuka aplikasi lain!");
            return;
        }

        if (Date.now() < (window.ujianEntryShieldUntil || 0) || Date.now() < (window.graceOrientationTime || 0)) return;

        // 2. Pengecekan Split-Screen (Lebar/Tinggi Jendela Fisik)
        let statusLayar = window.cekKondisiLayarPenuhDanBersih();
        if (!statusLayar.aman) {
            window.tampilkanSoftWarningFokusUjian(false, 0);
            window.triggerPelanggaran(statusLayar.alasan);
            return;
        }

        // 3. Pengecekan Fokus Cerdas (Membedakan Keyboard/Notifikasi Lewat vs Floating AI di Atas Layar)
        let activeTag = document.activeElement ? document.activeElement.tagName.toUpperCase() : '';
        let isTypingInput = (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT');
        if (isTypingInput || window.apakahTransisiKeyboardAktif() || window.apakahTransisiZoomAktif()) {
            window.unfocusedStartTimeUjian = 0;
            window.tampilkanSoftWarningFokusUjian(false, 0);
            return;
        }

        if (!document.hasFocus()) {
            if (!window.unfocusedStartTimeUjian) {
                window.unfocusedStartTimeUjian = Date.now();
            }
            let durasiUnfocused = Date.now() - window.unfocusedStartTimeUjian;
            // Beri peringatan kuning setelah 2 detik tanpa fokus; jatuhkan pelanggaran jika > 6,5 detik tetap di Floating App
            if (durasiUnfocused >= 6500) {
                window.unfocusedStartTimeUjian = 0;
                window.tampilkanSoftWarningFokusUjian(false, 0);
                window.triggerPelanggaran("Berinteraksi terlalu lama di aplikasi mengambang (Floating App/AI) di luar ruang ujian!");
                return;
            } else if (durasiUnfocused >= 2000) {
                let sisaDtk = Math.ceil((6500 - durasiUnfocused) / 1000);
                window.tampilkanSoftWarningFokusUjian(true, sisaDtk);
            }
        } else {
            window.unfocusedStartTimeUjian = 0;
            window.tampilkanSoftWarningFokusUjian(false, 0);
            window.setTiraiPrivasiUjian(false);
        }
    }, 1000);

    // Simpan ke memori lokal & kirim ke Firebase Live Monitor via REST PUT (0 Koneksi WebSocket)
    let monPkt = pkt.monitorPaket || window.buatKeyPaketLiveMonitor(pkt.paket, pkt.isRemedial);
    if (!window.adminLiveMonitorData) window.adminLiveMonitorData = {};
    if (!window.adminLiveMonitorData[monPkt]) window.adminLiveMonitorData[monPkt] = {};
    if (!window.adminLiveMonitorData[monPkt][pkt.kelas]) window.adminLiveMonitorData[monPkt][pkt.kelas] = {};
    let payloadMonitorAwal = {
        kelas: pkt.kelas,
        nama: pkt.nama,
        paket: monPkt,
        isRemedial: Boolean(pkt.isRemedial),
        status: "Sedang Mengerjakan",
        pelanggaran: window.violationCount || 0,
        waktuUpdate: new Date().toISOString()
    };
    window.adminLiveMonitorData[monPkt][pkt.kelas][pkt.nama] = payloadMonitorAwal;

    if (typeof window.simpanStatusLiveMonitorKeDB === "function") {
        window.simpanStatusLiveMonitorKeDB(monPkt, pkt.kelas, pkt.nama, payloadMonitorAwal);
    }
};

window.tutupUjianStrict = function() {
    clearInterval(window.timerIntervalUjian);
    clearInterval(window.penaltyInterval);
    clearInterval(window.screenGuardInterval);
    window.isStrictUjianActive = false;
    window.isPenaltyActive = false;
    window.setTiraiPrivasiUjian(false);
    if (typeof window.matikanWakeLockUjian === "function") window.matikanWakeLockUjian();
    document.body.classList.remove("strict-mode-active");
    document.body.style.overflow = "";

    let room = document.getElementById("ujian-strict-room");
    let header = document.getElementById("header-wrap");
    let nav = document.getElementById("main-nav");
    let bc = document.querySelector(".bottom-breadcrumb-bar");
    let editorWrap = document.getElementById("main-editor-wrapper");

    if (room) room.style.display = "none";
    if (header) header.style.display = "flex";
    if (nav) nav.style.display = "block";
    if (bc) bc.style.display = "flex";
    if (editorWrap) editorWrap.style.display = "flex";

    let bNav = document.getElementById("btn-toggle-cbt-nav");
    if (bNav) bNav.style.display = "none";
    let dNav = document.getElementById("cbt-nav-drawer");
    if (dNav) dNav.classList.remove("show-nav");
};

window.inlineEditSoal = function(tipe, soalIdx, field, optLabel, newText) {
    let isAdmin = sessionStorage.getItem("statusLogin") === "admin";
    if (!isAdmin) return;

    let sesi = tipe === 'latihan' ? window.sesiLatihanSiswa : window.sesiUjianSiswa;
    if (!sesi || !sesi.soal || !sesi.soal[soalIdx]) return;
    let q = sesi.soal[soalIdx];

    if (field === 'question') q.question = newText;
    if (field === 'explanation') q.explanation = newText;
    if (field === 'option' && Array.isArray(q.options)) {
        let opt = q.options.find(function(o) { return o.label === optLabel; });
        if (opt) opt.text = newText;
    }

    let origIdx = (typeof q.originalIndex === 'number') ? q.originalIndex : soalIdx;

    if (tipe === 'latihan') {
        let key = sesi.paketKey;
        if (key && window.adminBankLatihanData && window.adminBankLatihanData[key] && Array.isArray(window.adminBankLatihanData[key].soal)) {
            let masterQ = window.adminBankLatihanData[key].soal[origIdx];
            if (masterQ) {
                if (field === 'question') masterQ.question = newText;
                if (field === 'explanation') masterQ.explanation = newText;
                if (field === 'option' && Array.isArray(masterQ.options)) {
                    let mOpt = masterQ.options.find(function(o) { return o.label === optLabel; });
                    if (mOpt) mOpt.text = newText;
                }
            }
            if (typeof window.simpanBankLatihanKeDB === "function") window.simpanBankLatihanKeDB();
        }
    } else {
        let key = sesi.paket;
        if (key && window.adminBankUjianData && window.adminBankUjianData[key] && Array.isArray(window.adminBankUjianData[key].soal)) {
            let masterQ = window.adminBankUjianData[key].soal[origIdx];
            if (masterQ) {
                if (field === 'question') masterQ.question = newText;
                if (field === 'explanation') masterQ.explanation = newText;
                if (field === 'option' && Array.isArray(masterQ.options)) {
                    let mOpt = masterQ.options.find(function(o) { return o.label === optLabel; });
                    if (mOpt) mOpt.text = newText;
                }
            }
            if (typeof window.simpanBankUjianKeDB === "function") window.simpanBankUjianKeDB();
        }
    }
};

window.renderSoalUjianSiswa = function() {
    let container = document.getElementById('ujian-strict-container');
    if (!container || !window.sesiUjianSiswa) return;

    container.style.display = 'block';
    container.style.filter = 'none';
    container.style.pointerEvents = 'auto';

    let isAdmin = sessionStorage.getItem("statusLogin") === "admin";
    let soalArr = window.normalisasiSoalUjianCBT(window.sesiUjianSiswa.soal || []);
    window.sesiUjianSiswa.soal = soalArr;
    let jawabanTersimpan = window.sesiUjianSiswa.jawaban || {};
    let html = '<div style="max-width:800px; margin:0 auto;">';

    html += '<div id="banner-status-koneksi-ujian" style="margin:0 auto 15px auto; padding:8px 15px; border-radius:8px; background:#eafaf1; border:1px solid #a9dfbf; color:#1e8449; font-size:12px; font-weight:bold; text-align:center;">🛡️ Mode Ujian Mandiri & Layar Anti-Sleep Aktif: Jawaban Anda tersimpan otomatis di perangkat.</div>';

    soalArr.forEach(function(q, idx) {
        let qEditAttr = isAdmin ? 'contenteditable="true" style="border-bottom:1px dashed #e67e22; outline:none; cursor:text;" onblur="window.inlineEditSoal(\'ujian\', ' + idx + ', \'question\', null, this.innerText)"' : '';
        let ansLama = jawabanTersimpan[idx];
        let opsiArr = Array.isArray(q.options) ? q.options : [];

        // Paksa content-visibility: visible agar tidak pernah putih kosong di Safari iPhone maupun Chrome
        html += '<div class="quiz-question-card" id="soal-ujian-' + idx + '" style="margin-bottom:25px; box-shadow:0 4px 10px rgba(0,0,0,0.05); content-visibility:visible !important; contain:none !important; opacity:1 !important; background:#ffffff;">';
        html += '<div class="quiz-question-text" style="font-size:16px;" ' + qEditAttr + '>' + (idx + 1) + '. ' + (q.question || '') + '</div>';

        if (q.type === 'IS' || q.type === 'Essay' || opsiArr.length === 0) {
            let valLama = (typeof ansLama === 'string') ? ansLama.replace(/"/g, '&quot;') : '';
            if (q.type === 'Essay') {
                html += '<textarea class="input-box" placeholder="Ketik jawaban uraian/essay Anda di sini..." style="font-size:14px; font-weight:normal; border:2px solid #3498db; width:100%; box-sizing:border-box; min-height:120px; resize:vertical; line-height:1.5;" oninput="window.simpanJawabanUjian(' + idx + ', this.value, \'' + q.type + '\', this)">' + valLama + '</textarea>';
            } else {
                html += '<input type="text" class="input-box" value="' + valLama + '" placeholder="Ketik jawaban singkat Anda..." style="font-size:15px; font-weight:600; border:2px solid #3498db; width:100%; box-sizing:border-box;" oninput="window.simpanJawabanUjian(' + idx + ', this.value, \'' + q.type + '\', this)">';
            }
        } else {
            html += '<div class="quiz-options">';
            opsiArr.forEach(function(opt) {
                let optEditAttr = isAdmin ? 'contenteditable="true" style="border-bottom:1px dashed #e67e22; outline:none; cursor:text; padding:2px;" onclick="event.stopPropagation()" onblur="window.inlineEditSoal(\'ujian\', ' + idx + ', \'option\', \'' + opt.label + '\', this.innerText)"' : '';

                if (q.type === 'PG') {
                    let isSelected = (ansLama === opt.label);
                    let stylePG = isSelected ? 'background:#3498db; color:white; border-color:#2980b9; font-weight:bold;' : '';
                    html += '<button type="button" class="quiz-option-btn opsi-ujian-' + idx + '" style="' + stylePG + '" onclick="window.pilihJawabanUjianPG(' + idx + ', \'' + opt.label + '\', this)">' + opt.label + '. <span ' + optEditAttr + '>' + opt.text + '</span></button>';
                } else {
                    let isChecked = Array.isArray(ansLama) && ansLama.includes(opt.label);
                    let stylePGK = isChecked ? 'background:#ebf5fb; border-color:#2980b9; font-weight:bold;' : '';
                    html += '<label id="lbl-ujian-pgk-' + idx + '-' + opt.label + '" class="quiz-option-btn" style="display:flex; align-items:center; gap:10px; cursor:pointer; ' + stylePGK + '">' +
                                '<input type="checkbox" ' + (isChecked ? 'checked' : '') + ' style="width:18px; height:18px; cursor:pointer;" onchange="window.pilihJawabanUjianPGK(' + idx + ', \'' + opt.label + '\', this.checked)">' +
                                '<span ' + optEditAttr + '>' + opt.label + '. ' + opt.text + '</span>' +
                             '</label>';
                }
            });
            html += '</div>';
        }
        html += '</div>';
    });

    html += '<div id="box-status-kumpul-offline" style="display:none; max-width:500px; margin:20px auto; padding:15px; border-radius:10px; background:#fef9e7; border:2px solid #f39c12; text-align:center; color:#d35400; font-weight:bold;"></div>';
    html += '<div style="text-align:center; margin-top:30px; margin-bottom:60px;">' +
                '<button id="btn-kumpul-ujian-utama" class="btn-action" style="background:#27ae60; width:100%; max-width:400px; font-size:18px; padding:15px; border-radius:30px;" onclick="window.kumpulkanUjianSiswa()">📥 Kumpulkan Jawaban</button>' +
             '</div>';
    html += '</div>';

    container.innerHTML = html;
    if (typeof window.renderMathJax === "function") window.renderMathJax();
    window.renderCbtNavigation(soalArr.length, 'ujian');
};

window.pilihJawabanUjianPG = function(soalIdx, labelPilihan, btnEl) {
    document.querySelectorAll('.opsi-ujian-' + soalIdx).forEach(function(b) {
        b.style.background = 'white'; b.style.color = '#495057';
        b.style.borderColor = '#ced4da'; b.style.fontWeight = 'normal';
    });
    btnEl.style.background = '#3498db'; btnEl.style.color = 'white';
    btnEl.style.borderColor = '#2980b9'; btnEl.style.fontWeight = 'bold';

    window.sesiUjianSiswa.jawaban[soalIdx] = labelPilihan;
    window.simpanCadanganLokalUjian();
    window.updateCbtNavInfo('ujian');
};

window.pilihJawabanUjianPGK = function(soalIdx, labelPilihan, isChecked) {
    if (!Array.isArray(window.sesiUjianSiswa.jawaban[soalIdx])) {
        window.sesiUjianSiswa.jawaban[soalIdx] = [];
    }
    let arr = window.sesiUjianSiswa.jawaban[soalIdx];

    if (isChecked) {
        if (!arr.includes(labelPilihan)) arr.push(labelPilihan);
    } else {
        window.sesiUjianSiswa.jawaban[soalIdx] = arr.filter(function(l) { return l !== labelPilihan; });
    }

    let lblEl = document.getElementById('lbl-ujian-pgk-' + soalIdx + '-' + labelPilihan);
    if (lblEl) {
        lblEl.style.background = isChecked ? '#ebf5fb' : 'white';
        lblEl.style.borderColor = isChecked ? '#2980b9' : '#ced4da';
        lblEl.style.fontWeight = isChecked ? 'bold' : 'normal';
    }
    window.simpanCadanganLokalUjian();
    window.updateCbtNavInfo('ujian');
};

window.simpanJawabanUjian = function(soalIdx, nilaiText, tipe, inputEl) {
    if (tipe === 'IS') {
        let trimmed = nilaiText.trim();
        let words = trimmed ? trimmed.split(/\s+/) : [];
        if (words.length > 3) {
            window.alertAmanUjian("⚠️ Isian singkat dibatasi maksimal 3 kata!");
            nilaiText = words.slice(0, 3).join(" ");
            if (inputEl) inputEl.value = nilaiText;
        }
    }
    window.sesiUjianSiswa.jawaban[soalIdx] = nilaiText;
    window.simpanCadanganLokalUjian();
    window.updateCbtNavInfo('ujian');
};

window.mulaiTimerUjian = function() {
    let timerEl = document.getElementById('ujian-timer-fixed');
    if (timerEl) timerEl.style.display = 'block';

    if (typeof window.sisaDetikUjian !== 'number' || window.sisaDetikUjian <= 0) {
        window.sisaDetikUjian = window.sesiUjianSiswa.durasi * 60;
    }
    
    // Tentukan waktu target selesai berdasarkan waktu jam perangkat (anti-throttle)
    window.targetWaktuSelesaiUjian = Date.now() + (window.sisaDetikUjian * 1000);

    clearInterval(window.timerIntervalUjian);
    window.timerIntervalUjian = setInterval(function() {
        // Hitung sisa detik berdasarkan selisih waktu nyata
        window.sisaDetikUjian = Math.max(0, Math.floor((window.targetWaktuSelesaiUjian - Date.now()) / 1000));
        if (window.sisaDetikUjian % 10 === 0) {
            window.simpanCadanganLokalUjian();
        }

        if (window.sisaDetikUjian <= 0) {
            clearInterval(window.timerIntervalUjian);
            if (timerEl) timerEl.innerText = "00:00:00";
            window.isStrictUjianActive = false;
            window.alertAmanUjian("⌛ WAKTU HABIS! Jawaban Anda akan dikumpulkan secara otomatis.");
            window.kumpulkanUjianSiswa(true);
            return;
        }

        let jam = Math.floor(window.sisaDetikUjian / 3600);
        let mnt = Math.floor((window.sisaDetikUjian % 3600) / 60);
        let dtk = window.sisaDetikUjian % 60;

        if (timerEl) {
            timerEl.innerText = String(jam).padStart(2, '0') + ":" + String(mnt).padStart(2, '0') + ":" + String(dtk).padStart(2, '0');
            if (window.sisaDetikUjian < 300) timerEl.style.background = '#c0392b';
            else timerEl.style.background = '#2c3e50';
        }
    }, 1000);
};

window.kumpulkanUjianSiswa = function(isForce, isKicked) {
    try {
        let forceSubmit = isForce === true;
        let kickedSubmit = isKicked === true;

        if (!forceSubmit) {
            window.confirmAmanUjian("Yakin ingin mengumpulkan jawaban sekarang?\nPastikan semua jawaban sudah Anda periksa.", function(isYes) {
                if (isYes) {
                    window.kumpulkanUjianSiswa(true, false);
                }
            });
            return;
        }

        if (window._sedangMengirimUjian) return;
        window._sedangMengirimUjian = true;

        let btnKumpul = document.getElementById("btn-kumpul-ujian-utama");
        if (btnKumpul) {
            btnKumpul.disabled = true;
            btnKumpul.style.background = "#f39c12";
            btnKumpul.innerText = "⏳ Memproses...";
        }

        // TAMPILKAN OVERLAY LOADING KUMPUL UJIAN
        let loadingKumpul = document.getElementById("loading-kumpul-ujian");
        if (!loadingKumpul) {
            loadingKumpul = document.createElement("div");
            loadingKumpul.id = "loading-kumpul-ujian";
            loadingKumpul.style.cssText = "position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(11, 57, 84, 0.95); backdrop-filter:blur(6px); z-index:20000000; display:flex; flex-direction:column; justify-content:center; align-items:center; color:white; font-family:'Poppins', sans-serif;";
            loadingKumpul.innerHTML = 
                '<div style="width:60px; height:60px; border:6px solid rgba(255,255,255,0.2); border-top-color:#27ae60; border-radius:50%; animation:spinKumpulCBT 1s linear infinite; margin-bottom:20px;"></div>' +
                '<h2 style="margin:0; font-size:24px; letter-spacing:1px; font-weight:900; text-align:center;">Mengirim Jawaban...</h2>' +
                '<p style="font-size:14px; opacity:0.9; margin-top:10px; font-weight:600; text-align:center; padding:0 20px;">Mohon tunggu, sedang menyinkronkan nilai Anda ke server Guru.</p>' +
                '<style>@keyframes spinKumpulCBT { to { transform: rotate(360deg); } }</style>';
            document.body.appendChild(loadingKumpul);
        }
        loadingKumpul.style.display = "flex";

        clearInterval(window.timerIntervalUjian);
        clearInterval(window.penaltyInterval);
        clearInterval(window.screenGuardInterval);
        window.isStrictUjianActive = false;
        window.isPenaltyActive = false;
        window.setTiraiPrivasiUjian(false);
        if (typeof window.matikanWakeLockUjian === "function") window.matikanWakeLockUjian();
        document.body.classList.remove("strict-mode-active");

        try {
            if (document.fullscreenElement && document.exitFullscreen) {
                document.exitFullscreen().catch(function() {});
            }
        } catch (e) {}

        let pkt = window.sesiUjianSiswa;
        if (!pkt || !pkt.soal) {
            window._sedangMengirimUjian = false;
            window.alertAmanUjian("❌ Sesi ujian tidak ditemukan. Anda akan dikembalikan ke beranda.");
            window.location.href = "index.html?bab=home";
            return;
        }

        document.querySelectorAll('#ujian-strict-container input[type="text"]').forEach(function(inp) {
            let oninputAttr = inp.getAttribute("oninput") || "";
            let matchIdx = oninputAttr.match(/simpanJawabanUjian\((\d+)/);
            if (matchIdx && matchIdx[1] !== undefined) {
                let sIdx = parseInt(matchIdx[1], 10);
                if (inp.value && (!pkt.jawaban[sIdx] || pkt.jawaban[sIdx] !== inp.value)) {
                    pkt.jawaban[sIdx] = inp.value.trim();
                }
            }
        });

        let bobotPG = (pkt.bobot && pkt.bobot.PG) ? Number(pkt.bobot.PG) : 0;
        let bobotPGK = (pkt.bobot && pkt.bobot.PGK) ? Number(pkt.bobot.PGK) : 0;
        let bobotIS = (pkt.bobot && pkt.bobot.IS) ? Number(pkt.bobot.IS) : 0;
        let bobotES = (pkt.bobot && pkt.bobot.Essay) ? Number(pkt.bobot.Essay) : 0;

        let totalNilai = 0;
        let totalMax = 0;
        let hasilDetail = [];
        let soalBenarUjian = [];
        let totalXPUjian = 0;

        pkt.soal.forEach(function(q, idx) {
            let ans = (pkt.jawaban && pkt.jawaban[idx] !== undefined) ? pkt.jawaban[idx] : "";
            let poin = 0;
            let maxPoin = 0;
            let statusJawab = "Salah";
            let isCorrect = false;

            if (q.type === "PG") {
                maxPoin = bobotPG;
                let normAns = window.normalisasiKunciPGK(ans, q.options);
                let normKey = window.normalisasiKunciPGK(q.correct, q.options);
                if (normAns.length === 1 && normKey.length > 0 && normAns[0] === normKey[0]) {
                    poin = bobotPG;
                    statusJawab = "Benar";
                    isCorrect = true;
                }
            } else if (q.type === "PGK") {
                maxPoin = bobotPGK;
                if (window.apakahJawabanPGKBenar(ans, q.correct, q.options)) {
                    poin = bobotPGK;
                    statusJawab = "Benar Sempurna";
                    isCorrect = true;
                }
            } else if (q.type === "IS") {
                maxPoin = bobotIS;
                let ansClean = (typeof ans === "string") ? ans.trim().toLowerCase() : "";
                if (ansClean && q.correct && q.correct.some(function(k) { return String(k).trim().toLowerCase() === ansClean; })) {
                    poin = bobotIS;
                    statusJawab = "Benar";
                    isCorrect = true;
                }
            } else if (q.type === "Essay") {
                maxPoin = bobotES;
                poin = 0;
                statusJawab = "Menunggu Guru";
            }

            if (isCorrect) {
                let xpItem = window.dapatkanPoinXPPerSoal(q.type);
                totalXPUjian += xpItem;
                soalBenarUjian.push({ type: q.type || "PG", sudahBenar: true });
            }

            totalNilai += poin;
            totalMax += maxPoin;

            let tampilanJawab = Array.isArray(ans) ? window.normalisasiKunciPGK(ans, q.options).join(", ") : (ans || "-");

            hasilDetail.push({
                nomor: (typeof q.originalIndex === "number" ? q.originalIndex : idx) + 1,
                soal: q.question || "",
                tipe: q.type || "PG",
                jawabSiswa: tampilanJawab || "-",
                jawabanSiswa: tampilanJawab || "-",
                kunci: q.correct || [],
                pembahasan: q.explanation || "Tidak ada pembahasan.",
                poin: poin,
                poinDidapat: poin,
                maxPoin: maxPoin,
                status: statusJawab
            });
        });

        hasilDetail.sort(function(a, b) { return a.nomor - b.nomor; });

        let nAkhirHitung = totalMax > 0 ? (totalNilai / totalMax) * 100 : 0;
        let nilaiAkhir = isNaN(nAkhirHitung) ? 0 : Number(nAkhirHitung.toFixed(2));

        let paketTujuanNilai = (pkt.isRemedial && pkt.targetPaket) ? pkt.targetPaket : pkt.paket;
        let safeKelas = window.sanitasiKeyRekapFirebase(pkt.kelas);
        let safePaket = window.sanitasiKeyRekapFirebase(paketTujuanNilai);
        let safeNama = window.sanitasiKeyRekapFirebase(pkt.nama);

        let rekapPaketLama = (typeof window.ambilObjekRekapPaket === "function") ? window.ambilObjekRekapPaket(pkt.kelas, paketTujuanNilai) : {};
        let dataSiswaLama = (typeof window.ambilDataSiswaDiObjekRekap === "function") ? window.ambilDataSiswaDiObjekRekap(rekapPaketLama, pkt.nama) : null;
        if (!dataSiswaLama && pkt.dataNilaiTargetLama) dataSiswaLama = pkt.dataNilaiTargetLama;
        let nilaiSebelumRemedial = (dataSiswaLama && dataSiswaLama.nilaiAkhir !== undefined) ? parseFloat(dataSiswaLama.nilaiAkhir) : null;

        let nilaiMentahRemedial = nilaiAkhir;
        let batasKkmRemedial = 0;
        let adaSoalMenungguGuru = hasilDetail.some(function(h) { return h.status === "Menunggu Guru"; });
        let skipTimpaNilaiRekap = false;
        let pesanHasilAkhir = "✅ Ujian Berhasil Dikumpulkan!\n\nNilai sementara Anda: " + nilaiAkhir + "\nBonus Soal Benar: +" + totalXPUjian + " XP";

        if (pkt.isRemedial) {
            batasKkmRemedial = Number(pkt.maxScore) || (typeof window.dapatkanKKMKelas === "function" ? window.dapatkanKKMKelas(pkt.kelas) : 75);
            let tuntasKKM = (nilaiMentahRemedial >= batasKkmRemedial);

            if (tuntasKKM) {
                nilaiAkhir = batasKkmRemedial;
                if (nilaiSebelumRemedial !== null && !isNaN(nilaiSebelumRemedial)) {
                    nilaiAkhir = Math.max(nilaiSebelumRemedial, nilaiAkhir);
                }
                pesanHasilAkhir = "🎉 REMEDIAL TUNTAS!\n\nSkor Remedial (" + pkt.paket + "): " + nilaiMentahRemedial + "\nNilai Anda pada \"" + paketTujuanNilai + "\" berhasil dinaikkan ke KKM: " + nilaiAkhir + "\nBonus Soal Benar: +" + totalXPUjian + " XP";
            } else if (!adaSoalMenungguGuru && dataSiswaLama) {
                // Belum mencapai KKM dan tidak ada Essay: jangan merusak/menimpa arsip Ujian A
                skipTimpaNilaiRekap = true;
                pesanHasilAkhir = "⚠️ REMEDIAL BELUM TUNTAS\n\nSkor Remedial (" + pkt.paket + "): " + nilaiMentahRemedial + " (KKM: " + batasKkmRemedial + ").\nNilai pada \"" + paketTujuanNilai + "\" tetap: " + nilaiSebelumRemedial + ".";
            } else {
                if (nilaiSebelumRemedial !== null && !isNaN(nilaiSebelumRemedial)) {
                    nilaiAkhir = Math.max(nilaiSebelumRemedial, nilaiMentahRemedial);
                }
                pesanHasilAkhir = "✅ Remedial Berhasil Dikumpulkan!\n\nSkor sementara (" + pkt.paket + "): " + nilaiMentahRemedial + " (menunggu koreksi Essay Guru).\nJika tuntas ≥ KKM (" + batasKkmRemedial + "), nilai akan otomatis masuk ke \"" + paketTujuanNilai + "\".";
            }
        }

        let pathRekap = "admin_rekap_nilai/" + safeKelas + "/" + safePaket + "/" + safeNama;
        let payloadRekap = {
            namaAsli: pkt.nama,
            kelasAsli: pkt.kelas,
            paketAsli: paketTujuanNilai,
            remedialDariPaket: pkt.isRemedial ? pkt.paket : "",
            nilaiMentahRemedial: pkt.isRemedial ? nilaiMentahRemedial : null,
            usernameSiswa: sessionStorage.getItem("username") || "",
            nilaiAkhir: nilaiAkhir,
            xpSudahDiberikan: totalXPUjian,
            pelanggaran: window.violationCount || 0,
            waktuKumpul: new Date().toISOString(),
            isRemedial: Boolean(pkt.isRemedial),
            maxScore: batasKkmRemedial || 100,
            nilaiSebelumRemedial: nilaiSebelumRemedial,
            detail: hasilDetail
        };

        if (!skipTimpaNilaiRekap) {
            if (!window.adminRekapNilaiData) window.adminRekapNilaiData = {};
            if (!window.adminRekapNilaiData[safeKelas]) window.adminRekapNilaiData[safeKelas] = {};
            if (!window.adminRekapNilaiData[safeKelas][safePaket]) window.adminRekapNilaiData[safeKelas][safePaket] = {};
            window.adminRekapNilaiData[safeKelas][safePaket][safeNama] = payloadRekap;
        }

        function selesaikanKeluarRuangUjian() {
            let loadingKumpul = document.getElementById("loading-kumpul-ujian");
            if (loadingKumpul) loadingKumpul.style.display = "none";
            try {
                if (sessionStorage.getItem("statusLogin") === "siswa" && typeof window.tambahXPSiswa === "function" && totalXPUjian > 0) {
                    window.tambahXPSiswa(totalXPUjian, "ujian", soalBenarUjian);
                }
            } catch (xpErr) {
                console.warn("Isolasi XP:", xpErr);
            }

            try {
                if (sessionStorage.getItem("statusLogin") === "siswa" && typeof window.catatRiwayatAktivitasSiswa === "function") {
                    let jmlSoalUjian = pkt.soal ? pkt.soal.length : hasilDetail.length;
                    let jmlBenarUjian = soalBenarUjian.length;
                    let jmlMenungguUjian = hasilDetail.filter(function(h) { return h.status === "Menunggu Guru"; }).length;
                    let jmlSalahUjian = Math.max(0, jmlSoalUjian - jmlBenarUjian - jmlMenungguUjian);
                    let detailUjian = "Jumlah: " + jmlSoalUjian + " Soal | Benar: " + jmlBenarUjian + " | Salah: " + jmlSalahUjian +
                        (jmlMenungguUjian > 0 ? " | Menunggu Koreksi: " + jmlMenungguUjian : "") +
                        " | Nilai: " + nilaiAkhir;
                    let labelUjianHist = pkt.isRemedial ? ("Remedial " + paketTujuanNilai + " (Soal: " + pkt.paket + ")") : ("Ujian: " + (pkt.paket || "Ujian Kelas"));
                    window.catatRiwayatAktivitasSiswa("soal", labelUjianHist, detailUjian);
                }
            } catch (histErr) {
                console.warn("Isolasi History Ujian:", histErr);
            }

            window._sedangMengirimUjian = false;
            if (typeof window.hapusCadanganLokalUjian === "function") window.hapusCadanganLokalUjian();
            window.sesiUjianSiswa = null;

            window.tutupUjianStrict();
            window.alertAmanUjian(pesanHasilAkhir);

            if (typeof window.navigasiHalaman === "function") {
                window.navigasiHalaman(null, "home");
            } else {
                window.location.href = "index.html?bab=home";
            }
        }

        let jalankanKirimServer = function() {
            let monPkt = pkt.monitorPaket || window.buatKeyPaketLiveMonitor(pkt.paket, pkt.isRemedial);
            if (typeof window.simpanStatusLiveMonitorKeDB === "function") {
                let finalStatus = kickedSubmit ? "Dikeluarkan" : "Selesai";
                let payloadSelesaiMon = {
                    kelas: pkt.kelas,
                    nama: pkt.nama,
                    paket: monPkt,
                    isRemedial: Boolean(pkt.isRemedial),
                    status: finalStatus,
                    pelanggaran: window.violationCount || 0,
                    waktuUpdate: new Date().toISOString()
                };
                if (!window.adminLiveMonitorData) window.adminLiveMonitorData = {};
                if (!window.adminLiveMonitorData[monPkt]) window.adminLiveMonitorData[monPkt] = {};
                if (!window.adminLiveMonitorData[monPkt][pkt.kelas]) window.adminLiveMonitorData[monPkt][pkt.kelas] = {};
                window.adminLiveMonitorData[monPkt][pkt.kelas][pkt.nama] = payloadSelesaiMon;
                window.simpanStatusLiveMonitorKeDB(monPkt, pkt.kelas, pkt.nama, payloadSelesaiMon);
            }

            if (skipTimpaNilaiRekap) {
                setTimeout(selesaikanKeluarRuangUjian, 600);
                return;
            }

            let attemptKirim = function(retryCount) {
                if (typeof window.kirimNilaiUjianAmanKeDB === "function") {
                    window.kirimNilaiUjianAmanKeDB(pathRekap, payloadRekap, function() {
                        selesaikanKeluarRuangUjian();
                    }, function() {
                        if (retryCount > 0) {
                            setTimeout(function() { attemptKirim(retryCount - 1); }, 3000);
                        } else {
                            // JANGAN HAPUS LOCAL STORAGE. Beri peringatan dan kembalikan tombol.
                            window._sedangMengirimUjian = false;
                            let loadingKumpul = document.getElementById("loading-kumpul-ujian");
                            if (loadingKumpul) loadingKumpul.style.display = "none";
                            
                            let btnKumpul = document.getElementById("btn-kumpul-ujian-utama");
                            if (btnKumpul) {
                                btnKumpul.disabled = false;
                                btnKumpul.style.background = "#27ae60";
                                btnKumpul.innerText = "📥 Coba Kumpulkan Lagi";
                            }
                            window.alertAmanUjian("❌ GAGAL MENGIRIM JAWABAN!\n\nKoneksi internet Anda mungkin terputus. Jawaban Anda MASIH AMAN di perangkat ini.\nSilakan periksa koneksi internet Anda, lalu tekan tombol 'Coba Kumpulkan Lagi'.");
                        }
                    });
                } else if (typeof window.simpanNilaiUjianKeDB === "function") {
                    window.simpanNilaiUjianKeDB(pathRekap, payloadRekap);
                    setTimeout(selesaikanKeluarRuangUjian, 1500);
                } else {
                    selesaikanKeluarRuangUjian();
                }
            };
            
            attemptKirim(3); // Coba 3 kali dengan jeda 3 detik, jika gagal total jangan hapus jawaban
        };

        if (typeof window.pastikanAuthFirebaseSiswaAktif === "function") {
            window.pastikanAuthFirebaseSiswaAktif(jalankanKirimServer);
        } else {
            jalankanKirimServer();
        }
    } catch (err) {
        window._sedangMengirimUjian = false;
        console.error("Kesalahan saat mengumpulkan ujian:", err);
        window.alertAmanUjian("Terjadi kesalahan saat memproses pengumpulan ujian. Silakan tekan tombol Kumpulkan sekali lagi.");
    }
};

// =========================================================================
// 3. SENSOR ANTI-CHEAT PRESISI (SAFARI IPHONE ZOOM AMAN & DETEKSI KELUAR MUTLAK)
// =========================================================================
document.addEventListener('contextmenu', function(e) {
    if (sessionStorage.getItem("statusLogin") !== "admin") {
        let isImgMateri = !window.isStrictUjianActive && e.target && e.target.tagName === 'IMG' && e.target.closest('.content-block, .fb-content, #popup-content-box');
        if (isImgMateri) return;
        e.preventDefault();
    }
});

document.addEventListener('copy', function(e) {
    if (window.isStrictUjianActive && sessionStorage.getItem("statusLogin") !== "admin") {
        e.preventDefault();
        window.alertAmanUjian("⚠️ Dilarang menyalin (copy) soal ujian!");
    }
});
document.addEventListener('cut', function(e) {
    if (window.isStrictUjianActive && sessionStorage.getItem("statusLogin") !== "admin") {
        e.preventDefault();
    }
});
document.addEventListener('paste', function(e) {
    if (window.isStrictUjianActive && sessionStorage.getItem("statusLogin") !== "admin") {
        e.preventDefault();
        window.alertAmanUjian("⚠️ Dilarang menempel (paste) contekan dari luar!");
    }
});
document.addEventListener('selectstart', function(e) {
    let activeTag = e.target ? e.target.tagName : '';
    let isInput = (activeTag === 'INPUT' || activeTag === 'TEXTAREA');
    if (window.isStrictUjianActive && sessionStorage.getItem("statusLogin") !== "admin" && !isInput) {
        e.preventDefault();
    }
});

// 1. Kunci Mati Tombol Kembali (Hardware Back / Swipe Back) Tanpa Pop-up & Tanpa Ruang Palsu
window.addEventListener('popstate', function(e) {
    if (window.isStrictUjianActive && sessionStorage.getItem("statusLogin") !== "admin") {
        try {
            for (let i = 0; i < 5; i++) {
                window.history.pushState({ inExamLocked: true, t: Date.now() }, "", window.location.href);
            }
        } catch (err) {}
    }
});

// 2. Blokir Tarikan Jari dari Tepi Bawah (Home Bar), Tepi Atas (Notifikasi), & Tepi Samping (Swipe Back)
document.addEventListener('touchstart', function(e) {
    if (!window.isStrictUjianActive || sessionStorage.getItem("statusLogin") === "admin") return;

    // Paksa kembali ke Immersive Fullscreen & WakeLock setiap kali layar disentuh
    if (!window.apakahPerangkatIPhone() && !document.fullscreenElement && !document.webkitFullscreenElement) {
        window.aktifkanFullscreenUjian();
    }
    if (!window.ujianWakeLock) {
        window.aktifkanWakeLockUjian();
    }

    if (e.touches && e.touches.length === 1) {
        let touch = e.touches[0];
        let x = touch.clientX;
        let y = touch.clientY;
        let w = window.innerWidth;
        let h = window.innerHeight;

        // Matikan tarikan dari tepi kiri/kanan (<= 28px) dan tepi bawah/atas (<= 28px)
        let isEdgeSwipeBack = (x <= 28 || x >= w - 28);
        let isBottomHomeSwipe = (y >= h - 32);
        let isTopBarSwipe = (y <= 24);

        if (isEdgeSwipeBack || isBottomHomeSwipe || isTopBarSwipe) {
            e.preventDefault();
            e.stopPropagation();
        }
    }
}, { passive: false, capture: true });

// 3. Cegah Penutupan Tab / Refresh Paksa Selama Ujian
window.addEventListener('beforeunload', function(e) {
    if (window.isStrictUjianActive && !window._sedangMengirimUjian && sessionStorage.getItem("statusLogin") !== "admin") {
        e.preventDefault();
        e.returnValue = '';
        return '';
    }
});

// 4. Jika Siswa Menarik Bilah Navigasi Keluar dari Fullscreen, Kunci Kembali Saat Menyentuh Layar
document.addEventListener('fullscreenchange', function() {
    if (window.isStrictUjianActive && sessionStorage.getItem("statusLogin") !== "admin") {
        if (!document.fullscreenElement && !window.sedangDialogSistem) {
            window.graceOrientationTime = Date.now() + 1200;
        }
    }
});

// 1. Pelacak Transisi Keyboard Virtual (Memberi jeda 2 detik saat animasi buka/tutup keyboard)
document.addEventListener('focusin', function(e) {
    let t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) {
        window.graceKeyboardTime = Date.now() + 2000;
        clearTimeout(window.blurCheckTimer);
    }
}, true);

document.addEventListener('focusout', function(e) {
    let t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) {
        window.graceKeyboardTime = Date.now() + 2000;
        clearTimeout(window.blurCheckTimer);
    }
}, true);

// 2. Pelacak Gestur Pinch-to-Zoom (Termasuk Event Khusus Safari iOS: gesturestart, gesturechange, gestureend)
window.tandaiGesturZoomAktif = function() {
    if (!window.isStrictUjianActive) return;
    window.graceZoomTime = Date.now() + 2500;
    clearTimeout(window.blurCheckTimer);
};

document.addEventListener('gesturestart', window.tandaiGesturZoomAktif, { passive: true });
document.addEventListener('gesturechange', window.tandaiGesturZoomAktif, { passive: true });
document.addEventListener('gestureend', window.tandaiGesturZoomAktif, { passive: true });

document.addEventListener('touchstart', function(e) {
    if (!window.isStrictUjianActive) return;
    if (e.touches && e.touches.length >= 2) {
        window.tandaiGesturZoomAktif();
    }
    let t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) {
        window.graceKeyboardTime = Date.now() + 2000;
    }
}, { passive: true });

document.addEventListener('touchmove', function(e) {
    if (!window.isStrictUjianActive) return;
    if (e.touches && e.touches.length >= 2) {
        window.tandaiGesturZoomAktif();
    }
}, { passive: true });

if (window.visualViewport) {
    window.lastVVScale = window.visualViewport.scale || 1;
    window.visualViewport.addEventListener('resize', function() {
        if (!window.isStrictUjianActive) return;
        let curScale = window.visualViewport.scale || 1;
        if (Math.abs(curScale - (window.lastVVScale || 1)) > 0.01) {
            window.lastVVScale = curScale;
            window.graceZoomTime = Date.now() + 2500;
            return;
        }
        if (Math.abs(window.visualViewport.width - window.innerWidth) < 35) {
            window.graceKeyboardTime = Date.now() + 2000;
        }
    });
}

document.addEventListener('keydown', function(e) {
    if (e.key === 'AudioVolumeUp' || e.key === 'AudioVolumeDown' || e.key === 'AudioVolumeMute' || e.keyCode === 174 || e.keyCode === 175 || e.keyCode === 173) {
        return;
    }

    let keyUpper = (e.key || '').toUpperCase();

    if (window.isStrictUjianActive && sessionStorage.getItem("statusLogin") !== "admin") {
        if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '-' || e.key === '=' || e.key === '0')) {
            window.graceZoomTime = Date.now() + 2500;
            return;
        }

        let isPrintScreen = (e.key === 'PrintScreen' || e.keyCode === 44);
        let isMacShot = (e.metaKey && e.shiftKey && (keyUpper === '3' || keyUpper === '4' || keyUpper === '5' || keyUpper === '6'));
        let isWinSnip = (e.metaKey && e.shiftKey && keyUpper === 'S');
        let isGameBarRecord = (e.metaKey && keyUpper === 'G') || (e.metaKey && e.altKey && keyUpper === 'R');
        let isNewTabOrWin = ((e.ctrlKey || e.metaKey) && (keyUpper === 'T' || keyUpper === 'N' || keyUpper === 'W'));

        if (isPrintScreen || isMacShot || isWinSnip || isGameBarRecord) {
            e.preventDefault();
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText("Screenshot & perekaman layar dilarang selama ujian berlangsung!");
            }
            window.triggerPelanggaran("Terdeteksi menekan pintasan Tangkapan Layar / Perekam Layar!");
            return false;
        }

        if (isNewTabOrWin) {
            e.preventDefault();
            window.triggerPelanggaran("Terdeteksi mencoba membuka Tab atau Jendela Peramban baru!");
            return false;
        }
    }

    if (sessionStorage.getItem("statusLogin") === "admin") return;

    if (e.key === 'F12' || e.keyCode === 123) {
        e.preventDefault();
        return false;
    }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (keyUpper === 'I' || keyUpper === 'J' || keyUpper === 'C')) {
        e.preventDefault();
        return false;
    }
    if ((e.ctrlKey || e.metaKey) && (keyUpper === 'U' || keyUpper === 'S')) {
        e.preventDefault();
        return false;
    }
});

document.addEventListener('keyup', function(e) {
    if (window.isStrictUjianActive && (e.key === 'PrintScreen' || e.keyCode === 44)) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText("Screenshot dilarang selama ujian berlangsung!");
        }
        window.triggerPelanggaran("Terdeteksi menekan tombol Screenshot!");
    }
});

window.triggerPelanggaran = function(alasanKhusus) {
    if (!window.isStrictUjianActive || window.sedangDialogSistem) return;
    if (sessionStorage.getItem("statusLogin") === "admin") {
        window.setTiraiPrivasiUjian(false);
        return;
    }

    let now = Date.now();
    if (now - window.lastViolationTime < 1400) return;
    window.lastViolationTime = now;

    window.violationCount++;
    window.simpanCadanganLokalUjian();
    clearInterval(window.penaltyInterval);

    if (window.sesiUjianSiswa) {
        let pkt = window.sesiUjianSiswa;
        let monPkt = pkt.monitorPaket || window.buatKeyPaketLiveMonitor(pkt.paket, pkt.isRemedial);
        let payloadPelanggaran = {
            kelas: pkt.kelas,
            nama: pkt.nama,
            paket: monPkt,
            isRemedial: Boolean(pkt.isRemedial),
            status: window.violationCount >= 6 ? "Dikeluarkan" : "Sedang Mengerjakan",
            pelanggaran: window.violationCount,
            waktuUpdate: new Date().toISOString()
        };
        if (!window.adminLiveMonitorData) window.adminLiveMonitorData = {};
        if (!window.adminLiveMonitorData[monPkt]) window.adminLiveMonitorData[monPkt] = {};
        if (!window.adminLiveMonitorData[monPkt][pkt.kelas]) window.adminLiveMonitorData[monPkt][pkt.kelas] = {};
        window.adminLiveMonitorData[monPkt][pkt.kelas][pkt.nama] = payloadPelanggaran;

        if (typeof window.perbaruiBadgeNotifMonitor === "function") {
            window.perbaruiBadgeNotifMonitor();
        }

        if (typeof window.simpanStatusLiveMonitorKeDB === "function") {
            if (typeof window.modeHematServerUjian === "function") window.modeHematServerUjian(false);
            window.simpanStatusLiveMonitorKeDB(monPkt, pkt.kelas, pkt.nama, payloadPelanggaran);
            if (window.violationCount < 6) {
                setTimeout(function() {
                    if (window.isStrictUjianActive && typeof window.modeHematServerUjian === "function") {
                        window.modeHematServerUjian(true);
                    }
                }, 3000);
            }
        }
    }

    let overlay = document.getElementById('strict-warning-overlay');
    let info = document.getElementById('strict-warning-info');
    let countdownEl = document.getElementById('strict-countdown');

    if (window.violationCount === 1) window.penaltyWaitTime = 30;
    else if (window.violationCount === 2) window.penaltyWaitTime = 300;
    else if (window.violationCount === 3) window.penaltyWaitTime = 1200;
    else if (window.violationCount === 4) window.penaltyWaitTime = 2400;
    else if (window.violationCount === 5) window.penaltyWaitTime = 3600;
    else if (window.violationCount >= 6) {
        if (overlay) overlay.style.display = 'none';
        window.isPenaltyActive = false;
        window.isStrictUjianActive = false;
        window.setTiraiPrivasiUjian(false);
        window.alertAmanUjian("❌ PELANGGARAN MAKSIMAL (6x)!\n\nSistem mendeteksi aktivitas mencurigakan berulang kali. Ujian dihentikan paksa dan hasil pekerjaan Anda telah dikirim ke Rekap Nilai Guru!");
        window.kumpulkanUjianSiswa(true, true);
        return;
    }

    window.isPenaltyActive = true;
    window.setTiraiPrivasiUjian(true);
    if (overlay) overlay.style.display = 'flex';

    let teksAlasan = alasanKhusus ? ' (' + alasanKhusus + ')' : '';
    if (info) info.innerText = 'Pelanggaran ke-' + window.violationCount + '/6!' + teksAlasan + ' ' + (window.violationCount === 5 ? '(PERINGATAN TERAKHIR!)' : '');
    if (countdownEl) countdownEl.innerText = window.penaltyWaitTime;

    window.penaltyInterval = setInterval(function() {
        window.penaltyWaitTime--;
        if (countdownEl) countdownEl.innerText = window.penaltyWaitTime;

        if (window.penaltyWaitTime <= 0) {
            clearInterval(window.penaltyInterval);
            if (overlay) overlay.style.display = 'none';
            window.isPenaltyActive = false;
            window.setTiraiPrivasiUjian(false);
        }
    }, 1000);
};

window.cancelHukuman = function() {
    clearInterval(window.penaltyInterval);
    let overlay = document.getElementById('strict-warning-overlay');
    if (overlay) overlay.style.display = 'none';
    window.isPenaltyActive = false;
    window.setTiraiPrivasiUjian(false);
    window.alertAmanUjian("Kunci penalti berhasil dibuka oleh Guru.");
};

// 3. DETEKSI KELUAR RUANG UJIAN (TERSINKRON MASA TENGGANG 3 DETIK MODE FOKUS)
document.addEventListener("visibilitychange", function() {
    if (!window.isStrictUjianActive || window.sedangDialogSistem) return;
    if (document.visibilityState === 'hidden' || document.hidden) {
        if (typeof window.mfuTanganiVisibilityHidden === "function" && window.mfuTanganiVisibilityHidden()) {
            return;
        }
        window.triggerPelanggaran("Keluar dari ruang ujian atau membuka tab/aplikasi lain!");
    } else if (document.visibilityState === 'visible') {
        if (typeof window.mfuTanganiVisibilityKembali === "function") {
            window.mfuTanganiVisibilityKembali();
        }
        if (!window.isPenaltyActive) window.setTiraiPrivasiUjian(false);
        window.aktifkanWakeLockUjian();
    }
});

window.addEventListener("pagehide", function() {
    if (window.isStrictUjianActive && !window.sedangDialogSistem) {
        if (typeof window.mfuTanganiVisibilityHidden === "function" && window.mfuTanganiVisibilityHidden()) {
            return;
        }
        window.triggerPelanggaran("Meninggalkan atau menutup halaman ujian!");
    }
});

// 4. DETEKSI KEHILANGAN FOKUS TANPA FALSE-POSITIVE KEYBOARD / NOTIFIKASI LEWAT
window.addEventListener("blur", function() {
    if (!window.isStrictUjianActive || window.sedangDialogSistem) return;
    if (Date.now() < (window.ujianEntryShieldUntil || 0) || Date.now() < (window.graceOrientationTime || 0)) return;

    clearTimeout(window.blurCheckTimer);
    window.blurCheckTimer = setTimeout(function() {
        if (!window.isStrictUjianActive || window.sedangDialogSistem) return;
        // Hormati masa tenggang 3 detik dari mode-fokus-ujian.js
        if (document.visibilityState === 'hidden' || document.hidden) {
            if (typeof window.mfuSedangDalamMasaTenggang === "function" && window.mfuSedangDalamMasaTenggang()) {
                return;
            }
            window.tampilkanSoftWarningFokusUjian(false, 0);
            window.triggerPelanggaran("Keluar dari aplikasi ujian / membuka tab peramban lain!");
            return;
        }
        // Jika layar masih visible, biarkan screenGuardInterval yang memantau dengan Soft Warning 6,5 detik
        if (!window.unfocusedStartTimeUjian && !window.apakahTransisiKeyboardAktif()) {
            window.unfocusedStartTimeUjian = Date.now();
        }
    }, 600);
});

window.addEventListener("focus", function() {
    clearTimeout(window.blurCheckTimer);
    window.unfocusedStartTimeUjian = 0;
    if (typeof window.tampilkanSoftWarningFokusUjian === "function") {
        window.tampilkanSoftWarningFokusUjian(false, 0);
    }
    if (window.isStrictUjianActive && !window.isPenaltyActive) {
        window.setTiraiPrivasiUjian(false);
    }
});

// Reset timer unfocused setiap kali siswa menyentuh atau mengetik di dalam ruang ujian
['pointerdown', 'touchstart', 'keydown', 'scroll'].forEach(function(evtName) {
    document.addEventListener(evtName, function() {
        if (window.isStrictUjianActive) {
            window.unfocusedStartTimeUjian = 0;
            if (typeof window.tampilkanSoftWarningFokusUjian === "function") {
                window.tampilkanSoftWarningFokusUjian(false, 0);
            }
        }
    }, { passive: true, capture: true });
});

window.tandaiPerubahanOrientasiAman = function() {
    window.graceOrientationTime = Date.now() + 3000;
    clearTimeout(window.blurCheckTimer);
    setTimeout(function() {
        window.lastOrientation = window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
        window.initUjianWidth = window.innerWidth;
        window.initUjianHeight = window.innerHeight;
    }, 500);
};

window.addEventListener("orientationchange", window.tandaiPerubahanOrientasiAman);
if (window.screen && window.screen.orientation && window.screen.orientation.addEventListener) {
    window.screen.orientation.addEventListener("change", window.tandaiPerubahanOrientasiAman);
}

window.addEventListener("resize", function() {
    if (!window.isStrictUjianActive || window.sedangDialogSistem) return;

    // 1. Jika di iPhone (iOS), resize murni berasal dari Zoom Safari ('aA' / Pinch) atau Address Bar -> 100% Aman
    if (window.apakahPerangkatIPhone()) {
        window.graceZoomTime = Date.now() + 2000;
        return;
    }

    // 2. Cek apakah terjadi perubahan Zoom Browser (devicePixelRatio)
    let curDPR = window.devicePixelRatio || 1;
    if (Math.abs(curDPR - (window.lastDPRUjian || 1)) > 0.01) {
        window.lastDPRUjian = curDPR;
        window.graceZoomTime = Date.now() + 2500;
        return;
    }

    // 3. Cek apakah orientasi Portrait <-> Landscape berubah
    let currentOrientation = window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
    if (currentOrientation !== window.lastOrientation) {
        window.lastOrientation = currentOrientation;
        window.tandaiPerubahanOrientasiAman();
        return;
    }

    // 4. Jika lebar layar tetap sama namun hanya tinggi yang berubah di HP/Tablet, itu adalah Keyboard Virtual / Address Bar
    if (window.initUjianWidth && Math.abs(window.innerWidth - window.initUjianWidth) < 30) {
        window.graceKeyboardTime = Date.now() + 1500;
        return;
    }

    if (
        Date.now() < (window.ujianEntryShieldUntil || 0) ||
        Date.now() < (window.graceOrientationTime || 0) ||
        window.apakahTransisiKeyboardAktif() ||
        window.apakahTransisiZoomAktif()
    ) {
        return;
    }

    let cek = window.cekKondisiLayarPenuhDanBersih();
    if (!cek.aman) {
        window.triggerPelanggaran(cek.alasan);
    }
});

// =========================================================================
// 4. NAVIGASI CBT MELAYANG (AUTO-TRACKING JAWABAN UJIAN & LATIHAN)
// =========================================================================
window.toggleCbtNav = function(forceOpen) {
    let drawer = document.getElementById('cbt-nav-drawer');
    if (!drawer) return;
    if (typeof forceOpen === 'boolean') {
        if (forceOpen) drawer.classList.add('show-nav');
        else drawer.classList.remove('show-nav');
    } else {
        drawer.classList.toggle('show-nav');
    }
};

window.lompatKeSoalCBT = function(targetId) {
    window.toggleCbtNav(false);
    setTimeout(function() {
        let el = document.getElementById(targetId);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, 120);
};

window.renderCbtNavigation = function(total, tipe) {
    let grid = document.getElementById('cbt-nav-grid');
    let btn = document.getElementById('btn-toggle-cbt-nav');
    if (!grid || !btn) return;

    let html = '';
    for (let i = 0; i < total; i++) {
        let prefix = tipe === 'ujian' ? 'soal-ujian-' : 'card-latihan-';
        html += '<button type="button" class="quiz-nav-btn" id="nav-cbt-' + i + '" onclick="window.lompatKeSoalCBT(\'' + prefix + i + '\')">' + (i + 1) + '</button>';
    }
    grid.innerHTML = html;
    btn.style.display = 'flex';
    window.updateCbtNavInfo(tipe);
};

window.updateCbtNavInfo = function(tipe) {
    let info = document.getElementById('cbt-nav-info');
    if (!info) return;

    let dijawab = 0;
    let total = 0;

    if (tipe === 'ujian' && window.sesiUjianSiswa) {
        total = window.sesiUjianSiswa.soal.length;
        let ansObj = window.sesiUjianSiswa.jawaban || {};
        for (let i = 0; i < total; i++) {
            let btn = document.getElementById('nav-cbt-' + i);
            let ans = ansObj[i];
            let isAnswered = ans !== undefined && ans !== null && ans !== "" && (!Array.isArray(ans) || ans.length > 0);
            if (isAnswered) dijawab++;

            if (btn) {
                if (isAnswered) btn.classList.add('nav-answered');
                else btn.classList.remove('nav-answered');
            }
        }
    } else if (tipe === 'latihan' && window.sesiLatihanSiswa) {
        total = window.sesiLatihanSiswa.soal.length;
        dijawab = (window.sesiLatihanSiswa.statusJawab || []).filter(Boolean).length;
        for (let i = 0; i < total; i++) {
            let btn = document.getElementById('nav-cbt-' + i);
            if (btn) {
                if (window.sesiLatihanSiswa.statusJawab[i]) btn.classList.add('nav-answered');
                else btn.classList.remove('nav-answered');
            }
        }
    }
    info.innerText = dijawab + '/' + total + ' Terjawab';
};




// =========================================================================
// 8. OBSERVER MODAL GERBANG UJIAN, REKAP NILAI, & MANAJER UJIAN
// =========================================================================
document.addEventListener("DOMContentLoaded", function() {
    let modalEU = document.getElementById('modal-enter-ujian');
    if (modalEU) {
        let obsEU = new MutationObserver(function(mutations) {
            mutations.forEach(function(m) {
                if (m.target.id === 'modal-enter-ujian' && m.target.style.display === 'flex') {
                    if (typeof window.pastikanListenerBankUjianAktif === "function") {
                        window.pastikanListenerBankUjianAktif();
                    }
                    window.renderDropdownKelasUjian();
                }
            });
        });
        obsEU.observe(modalEU, { attributes: true, attributeFilter: ['style'] });
    }

    let modalRN = document.getElementById('modal-rekap-nilai');
    if (modalRN) {
        let obsRN = new MutationObserver(function(mutations) {
            mutations.forEach(function(m) {
                if (m.target.id === 'modal-rekap-nilai' && m.target.style.display === 'flex') {
                    window.renderDropdownRekap();
                }
            });
        });
        obsRN.observe(modalRN, { attributes: true, attributeFilter: ['style'] });
    }

    let modalMU = document.getElementById('modal-manajer-ujian');
    if (modalMU) {
        let obsMU = new MutationObserver(function(mutations) {
            mutations.forEach(function(m) {
                if (m.target.id === 'modal-manajer-ujian' && m.target.style.display === 'flex') {
                    if (typeof window.pastikanListenerBankUjianAktif === "function") {
                        let kosong = !window.adminBankUjianData || Object.keys(window.adminBankUjianData).length === 0;
                        window.pastikanListenerBankUjianAktif(kosong);
                    }
                    if (typeof window.renderDropdownBankUjianTersimpan === "function") {
                        window.renderDropdownBankUjianTersimpan();
                    }
                    window.renderKontrolUjian();
                    window.muatDropdownLiveMonitor();
                    window.renderIsiLiveMonitor();
                }
            });
        });
        obsMU.observe(modalMU, { attributes: true, attributeFilter: ['style'] });
    }
});


/* =========================================================================
   10. SISTEM FORCE REFRESH GLOBAL & INTEGRITAS DATA ISOLASI
   ========================================================================= */
window.pantauDanEksekusiForceRefresh = function() {
    let statLogin = sessionStorage.getItem("statusLogin");
    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
    
    // 1. Tombol Khusus Admin (Muncul di Menu Bar Atas)
    if (statLogin === "admin") {
        let adminBar = document.getElementById('admin-menu-bar');
        if (adminBar && !document.getElementById('btn-force-refresh-global')) {
            let btn = document.createElement('span');
            btn.id = 'btn-force-refresh-global';
            btn.innerHTML = '🔄 Refresh Paksa Siswa';
            btn.title = 'Paksa seluruh HP siswa memuat ulang versi web terbaru saat ini juga.';
            btn.style.color = '#e74c3c';
            btn.onclick = function() {
                if (confirm("🚨 Yakin ingin MEMAKSA seluruh HP siswa me-refresh web ke versi terbaru saat ini juga?\n\nSiswa yang sedang di dalam ruang ujian ketat tidak akan terganggu, namun siswa yang berada di Lobi/Materi akan langsung dimuat ulang.")) {
                    let newVersion = Date.now();
                    if (typeof window.tulisDataRestFirebase === "function") {
                        window.tulisDataRestFirebase("data_guru/" + guru + "/global_app_version", newVersion, "PUT", function() {
                            localStorage.setItem("local_app_version", newVersion);
                            alert("✅ Sinyal Force Refresh berhasil dikirim! HP siswa yang sedang aktif akan otomatis termuat ulang dalam maksimal 10 detik.");
                        });
                    }
                }
            };
            adminBar.appendChild(btn);
        }
    }

    // 2. Listener Khusus Siswa (Cek Sinyal Update) & Pengaman Integritas Akun
    if (statLogin === "siswa") {
        // A. Pengaman Integritas Data (Anti Data Tertukar/Saling Menimpa di HP yang sama)
        let loggedInUser = sessionStorage.getItem("username");
        let localCacheUser = localStorage.getItem("last_active_user");
        
        if (loggedInUser && localCacheUser && loggedInUser !== localCacheUser) {
            // Ada pergantian akun (login siswa lain), bersihkan cache data sensitif yang rawan tertukar
            Object.keys(localStorage).forEach(function(k) {
                if (k.indexOf("cadangan_ujian") > -1 || k.indexOf("pg_personal_growth") > -1) {
                    localStorage.removeItem(k);
                }
            });
        }
        if (loggedInUser) localStorage.setItem("last_active_user", loggedInUser);

        // B. Pemantau Sinyal Refresh Paksa dari Guru (Cek Tiap 10 Detik)
        if (typeof window.bacaDataRestFirebase === "function") {
            setInterval(function() {
                // JANGAN paksa refresh jika siswa sedang di tengah ujian ketat agar data ujiannya tidak hilang!
                if (window.isStrictUjianActive) return;
                
                window.bacaDataRestFirebase("data_guru/" + guru + "/global_app_version", function(val) {
                    let cloudVersion = Number(val) || 0;
                    let localVersion = Number(localStorage.getItem("local_app_version")) || 0;
                    
                    if (cloudVersion > localVersion) {
                        localStorage.setItem("local_app_version", cloudVersion);
                        
                        // Eksekusi Pembersihan Cache Service Worker
                        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
                            navigator.serviceWorker.controller.postMessage({ type: 'SKIP_WAITING' });
                        }
                        if ('caches' in window) {
                            caches.keys().then(function(names) {
                                names.forEach(function(name) { caches.delete(name); });
                            });
                        }
                        
                        // Reload Halaman Paksa (Hard Reload)
                        setTimeout(function() {
                            window.location.reload(true);
                        }, 800);
                    }
                }, null, { forceRefresh: true, ttlMs: 0 });
            }, 10000); 
        }
    }
};

// Pancing jalannya sistem 2.5 detik setelah web termuat sempurna
document.addEventListener("DOMContentLoaded", function() {
    setTimeout(window.pantauDanEksekusiForceRefresh, 2500);
});