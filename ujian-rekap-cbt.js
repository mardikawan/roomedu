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
    if (typeof window.muatDataEkskulDariServer === "function") {
        window.muatDataEkskulDariServer(false);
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

window._lastExamTouchTime = Date.now();
window._unfocusedSinceTime = 0;

window.tampilkanToastAmanUjian = function(teks, warnaBg) {
    let old = document.getElementById('ujian-safe-toast-banner');
    if (old) old.remove();
    let t = document.createElement('div');
    t.id = 'ujian-safe-toast-banner';
    t.style.cssText = 'position:fixed; top:68px; left:50%; transform:translateX(-50%); background:' + (warnaBg || '#0b3954') + '; color:#ffffff; border:2px solid #f1c40f; padding:9px 18px; border-radius:25px; font-family:\'Poppins\',sans-serif; font-size:12.5px; font-weight:800; z-index:10000002; box-shadow:0 6px 20px rgba(0,0,0,0.35); text-align:center; max-width:90vw; pointer-events:none;';
    t.innerText = teks;
    document.body.appendChild(t);
    setTimeout(function() { if (t.parentNode) t.remove(); }, 3200);
};

window.aktifkanWakeLockUjian = async function() {
    window._lastExamTouchTime = Date.now();
    try {
        if ('wakeLock' in navigator && window.isStrictUjianActive && !window.ujianWakeLock) {
            window.ujianWakeLock = await navigator.wakeLock.request('screen');
            window.ujianWakeLock.addEventListener('release', function() {
                window.ujianWakeLock = null;
            });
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
        // Fallback Anti-Sleep untuk HP dengan Mode Hemat Baterai: ingatkan sentuh layar jika 45 detik pasif
        if (document.visibilityState === 'visible' && !window.isPenaltyActive && (Date.now() - (window._lastExamTouchTime || 0) > 45000)) {
            window._lastExamTouchTime = Date.now();
            window.tampilkanToastAmanUjian("💡 Sentuh atau geser layar sesekali agar layar HP Anda tidak mati/sleep otomatis.", "#16a085");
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
};

// PENGAMAN TIRAI PRIVASI: Hanya buramkan soal saat penalti benar-benar aktif & bukan Admin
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
    return Date.now() < (window.graceKeyboardTime || 0);
};

window.apakahTransisiZoomAktif = function() {
    return Date.now() < (window.graceZoomTime || 0);
};

// DETEKTOR CERDAS: MEMBEDAKAN KEYBOARD VIRTUAL VS FLOATING AI / SPLIT-SCREEN
window.apakahKeyboardVirtualSedangTerbuka = function() {
    let activeEl = document.activeElement;
    let activeTag = (activeEl && activeEl.tagName) ? activeEl.tagName.toUpperCase() : '';
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT' || (activeEl && activeEl.isContentEditable)) {
        return true;
    }
    if (window.apakahTransisiKeyboardAktif()) {
        return true;
    }
    // Cek tanda geometri fisik Keyboard Virtual di Android/iOS:
    // Lebar viewport tetap 100% utuh, dokumen tetap fokus, namun tinggi visualViewport menyusut dibanding tinggi awal ujian
    if (window.visualViewport && document.hasFocus()) {
        let vvW = window.visualViewport.width * (window.visualViewport.scale || 1);
        let vvH = window.visualViewport.height * (window.visualViewport.scale || 1);
        let refW = window.initUjianWidth || window.innerWidth;
        let refH = window.initUjianHeight || window.screen.availHeight || window.innerHeight;
        if (Math.abs(vvW - refW) <= 35 && vvH < refH * 0.78) {
            return true;
        }
    }
    return false;
};

window.cekKondisiLayarPenuhDanBersih = function() {
    // 1. Pelanggaran mutlak jika halaman disembunyikan (pindah tab, tekan Home, pindah aplikasi)
    if (document.visibilityState === 'hidden' || document.hidden) {
        return { aman: false, alasan: "Keluar dari ruang ujian atau membuka tab/aplikasi lain!" };
    }

    // 2. Masa transisi masuk ujian, putar orientasi, keyboard aktif, atau sedang mencubit zoom -> AMAN
    if (
        Date.now() < (window.ujianEntryShieldUntil || 0) ||
        Date.now() < (window.graceOrientationTime || 0) ||
        window.apakahKeyboardVirtualSedangTerbuka() ||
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
        // Split-Screen Samping: lebar layar menyempit drastis (< 68% lebar layar fisik)
        if (effectiveWidth < sw * 0.68) {
            return { aman: false, alasan: "Terdeteksi mode Layar Terbelah (Split-Screen) atau Jendela Mengambang!" };
        }
        // Split-Screen Atas-Bawah: tinggi layar menyempit (< 46% tinggi layar) DAN bukan karena keyboard
        let effectiveHeight = (window.visualViewport && window.visualViewport.height) ? (window.visualViewport.height * vScale) : ih;
        if (!window.apakahKeyboardVirtualSedangTerbuka() && effectiveHeight < sh * 0.46) {
            return { aman: false, alasan: "Ukuran layar terlalu pendek (Terdeteksi Split-Screen Atas-Bawah)!" };
        }
    } else {
        if (uw > 0 && uw < sw * 0.72) {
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

// Pengunci Tombol Back (2 State Bersih: Anti-Skip History Flood Chrome & Safari)
window.pasangKunciMatiTombolBack = function() {
    if (sessionStorage.getItem("statusLogin") === "admin") return;
    try {
        window.history.pushState({ inExamLocked: true, step: 1 }, "", window.location.href);
        window.history.pushState({ inExamLocked: true, step: 2 }, "", window.location.href);
    } catch (e) {}
};

// Normalisasi struktur soal ujian agar tidak pernah gagal dirender walaupun format di DB beragam
window.normalisasiSoalUjianCBT = function(rawSoal) {
    let arr = Array.isArray(rawSoal) ? rawSoal : Object.values(rawSoal || {});
    return arr.filter(Boolean).map(function(q, idx) {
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

window.verifikasiMasukUjian = function() {
    let statLogin = sessionStorage.getItem("statusLogin");
    let userLogin = (sessionStorage.getItem("username") || "").trim().toLowerCase();
    if (!statLogin || statLogin === "tamu") {
        window.tutupModal('modal-enter-ujian');
        alert("🔒 Akses Ditolak: Anda wajib login menggunakan akun Siswa resmi!");
        if (typeof window.bukaModalLoginSistem === "function") window.bukaModalLoginSistem();
        return;
    }

    if (typeof window.pastikanListenerBankUjianAktif === "function") {
        window.pastikanListenerBankUjianAktif();
    }

    let kelas = document.getElementById('ujian-select-kelas').value;
    let namaLengkap = kelas === "Umum" ? document.getElementById('ujian-input-nama-manual').value.trim() : document.getElementById('ujian-select-nama').value;
    let kode = document.getElementById('input-kode-ujian').value.trim().toUpperCase();

    if (statLogin === "siswa" && userLogin !== "sbd") {
        let akunResmi = window.ambilAkunSiswaAktifUjian();
        if (!akunResmi || !akunResmi.kelas || !akunResmi.namaLengkap) {
            return alert("⏳ Data akun siswa Anda sedang disinkronkan dari server. Silakan tunggu 2 detik lalu klik Mulai Ujian kembali.");
        }
        kelas = akunResmi.kelas;
        namaLengkap = akunResmi.namaLengkap;
    }

    if (!kelas) return alert("Pilih kelas Anda terlebih dahulu!");
    if (!namaLengkap) return alert("Pilih (atau isi) nama lengkap Anda terlebih dahulu!");
    if (!kode) return alert("Masukkan Kode Ujian!");

    let ujianAktif = window.adminUjianAktifData ? window.adminUjianAktifData[kode] : null;
    let isEkskulExam = false;
    let ekskulMeta = null;

    if (!ujianAktif && typeof window.cariUjianAktifEkskulByKode === "function") {
        let foundEk = window.cariUjianAktifEkskulByKode(kode);
        if (foundEk) {
            isEkskulExam = true;
            ekskulMeta = foundEk;
            ujianAktif = foundEk.ujian;
        }
    }

    if (!ujianAktif) return alert("❌ Kode Ujian tidak valid atau ujian belum diaktifkan oleh guru!");

    if (ujianAktif.isPaused && statLogin !== "admin") {
        return alert("⏸️ Ujian ini sedang DIJEDA (Paused) sementara oleh Guru.\n\nSilakan tunggu hingga Guru melanjutkannya kembali.");
    }

    if (isEkskulExam && ekskulMeta && statLogin !== "admin") {
        if (typeof window.apakahSiswaAnggotaEkskul === "function" && !window.apakahSiswaAnggotaEkskul(ekskulMeta.ekskul, kelas, namaLengkap)) {
            return alert('🔒 Akses Ditolak!\n\nKode ujian ini khusus untuk anggota Ekstrakurikuler "' + ekskulMeta.ekskul.nama + '". Nama Anda belum terdaftar sebagai anggota ekskul tersebut.');
        }
    }

    if (!isEkskulExam && ujianAktif.kelas && ujianAktif.kelas !== kelas && kelas !== "Umum") {
        return alert("⚠️ Kode ujian ini dikhususkan untuk kelas " + ujianAktif.kelas + "!");
    }

    let namaPaket = ujianAktif.paket;
    let isRemedialExam = !isEkskulExam && Boolean(ujianAktif.isRemedial);
    let maxScoreRemedial = Number(ujianAktif.maxScore) || 0;
    let isResumeMode = false;
    let prevPelanggaran = 0;

    let safePaketLM = window.sanitasiKeyRekapFirebase(namaPaket);

    if (isEkskulExam && ekskulMeta && statLogin !== "admin") {
        let angKeyCek = window.buatKeyAnggotaEkskul(kelas, namaLengkap);
        let rekapEk = (ekskulMeta.ekskul.rekapNilai && ekskulMeta.ekskul.rekapNilai[safePaketLM]) ? ekskulMeta.ekskul.rekapNilai[safePaketLM] : null;
        if (rekapEk && rekapEk[angKeyCek]) {
            return alert('✅ Anda sudah menyelesaikan ujian Ekstrakurikuler "' + namaPaket + '" (Nilai: ' + rekapEk[angKeyCek].nilaiAkhir + ').');
        }
    }

    if (isRemedialExam) {
        let rekapPaketCek = window.ambilObjekRekapPaket(kelas, namaPaket);
        let dataNilaiLama = window.ambilDataSiswaDiObjekRekap(rekapPaketCek, namaLengkap);
        let targetKkmCek = maxScoreRemedial || (typeof window.dapatkanKKMKelas === "function" ? window.dapatkanKKMKelas(kelas) : 75);
        if (dataNilaiLama && dataNilaiLama.nilaiAkhir !== undefined && parseFloat(dataNilaiLama.nilaiAkhir) >= targetKkmCek) {
            return alert("✅ Nilai Anda pada evaluasi \"" + namaPaket + "\" sudah mencapai batas KKM (" + dataNilaiLama.nilaiAkhir + "). Anda tidak perlu mengikuti ujian remedial ini.");
        }
    }

    let monitorPaketKey = isEkskulExam
        ? ("[Ekskul: " + ekskulMeta.ekskul.nama + "] " + namaPaket)
        : ((typeof window.buatKeyPaketLiveMonitor === "function")
            ? window.buatKeyPaketLiveMonitor(namaPaket, isRemedialExam)
            : (isRemedialExam ? (namaPaket + " (Remedial)") : namaPaket));

    let dataMonitorSiswa = window.ambilDataMonitorSiswaSinkron(monitorPaketKey, kelas, namaLengkap);

    if (dataMonitorSiswa) {
        let statusLM = dataMonitorSiswa.status || "";
        prevPelanggaran = dataMonitorSiswa.pelanggaran || 0;

        if (statusLM === "Selesai" || statusLM === "Dikeluarkan") {
            return alert("⚠️ AKSES DITOLAK MUTLAK!\n\nStatus ujian Anda pada sesi \"" + monitorPaketKey + "\" tercatat: " + statusLM.toUpperCase() + ".\nAnda tidak dapat masuk kembali tanpa izin Guru (Guru harus mereset nama Anda dari Live Monitor).");
        } else if (statusLM === "Sedang Mengerjakan") {
            let lanjut = confirm("⚠️ TERDETEKSI TERKELUAR DARI UJIAN!\n\nSistem menemukan sesi Anda sebelumnya terputus di tengah jalan.\nAnda dapat masuk kembali untuk melanjutkannya (waktu & jawaban tersimpan), NAMUN pelanggaran Anda akan bertambah +1.\n\nKlik OK untuk meneruskan ujian.");
            if (!lanjut) return;
            isResumeMode = true;
        }
    }

    let paketData = (window.adminBankUjianData && (window.adminBankUjianData[namaPaket] || window.adminBankUjianData[safePaketLM])) || null;
    if (!paketData || !paketData.soal) {
        if (typeof window.muatSatuPaketBankUjianRest === "function") {
            let btnMulai = document.querySelector('#modal-enter-ujian .btn-action');
            let oldLabel = btnMulai ? btnMulai.innerText : "🚀 Mulai Ujian 🔒";
            if (btnMulai) { btnMulai.disabled = true; btnMulai.innerText = "⏳ Menyiapkan Soal Ujian..."; }
            window.muatSatuPaketBankUjianRest(namaPaket, function(hasilPaket) {
                if (btnMulai) { btnMulai.disabled = false; btnMulai.innerText = oldLabel; }
                if (hasilPaket && hasilPaket.soal) {
                    window.verifikasiMasukUjian();
                } else {
                    alert("❌ Gagal memuat soal ujian \"" + namaPaket + "\". Periksa koneksi internet Anda lalu klik Mulai Ujian sekali lagi.");
                }
            });
            return;
        }
        return alert("⏳ Bank Soal untuk ujian \"" + namaPaket + "\" sedang dimuat dari server. Silakan tunggu 2 detik lalu tekan tombol Mulai Ujian sekali lagi!");
    }

    let soalDisiapkan = window.normalisasiSoalUjianCBT(paketData.soal);
    if (soalDisiapkan.length === 0) {
        return alert("❌ Paket ujian ini belum memiliki daftar soal yang valid.");
    }
    soalDisiapkan.sort(function() { return Math.random() - 0.5; });

    // Cek kondisi layar penuh dan bersih SEBELUM shield transisi diaktifkan
    if (document.activeElement && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
    }
    let cekLayar = window.cekKondisiLayarPenuhDanBersih();
    if (!cekLayar.aman && statLogin !== "admin") {
        return alert("⚠️ TIDAK DAPAT MEMULAI UJIAN!\n\n" + cekLayar.alasan + "\n\nPastikan layar bersih, penuh (Full Screen), dan tidak membuka aplikasi tambahan.");
    }

    // Pasang Shield Transisi 4 Detik untuk Android Fullscreen & Virtual Keyboard
    window.ujianEntryShieldUntil = Date.now() + 4000;
    window.graceOrientationTime = Date.now() + 4000;
    window.graceKeyboardTime = Date.now() + 4000;
    window.graceZoomTime = Date.now() + 4000;
    window.aktifkanFullscreenUjian();

    window.sesiUjianSiswa = {
        kelas: kelas,
        nama: namaLengkap,
        kode: kode,
        paket: namaPaket,
        monitorPaket: monitorPaketKey,
        durasi: Number(ujianAktif.durasi) || 90,
        soal: soalDisiapkan,
        bobot: window.hitungBobotIdealUjian(paketData, soalDisiapkan),
        jawaban: {},
        isResumeMode: isResumeMode,
        prevPelanggaran: prevPelanggaran,
        isRemedial: isRemedialExam,
        maxScore: maxScoreRemedial,
        isEkskul: isEkskulExam,
        ekskulId: ekskulMeta ? ekskulMeta.ekskulId : '',
        ekskulNama: ekskulMeta ? ekskulMeta.ekskul.nama : ''
    };

    window.tutupModal('modal-enter-ujian');
    
    // Panggil modal persiapan menggunakan fungsi bawaan agar Z-Index aman
    window.bukaModal('modal-persiapan-ujian');
};

/* =========================================
   FUNGSI ANIMASI LOADING MASUK UJIAN
   ========================================= */
window.mulaiLoadingMasukUjian = function() {
    window.tutupModal('modal-persiapan-ujian');
    
    let loading = document.getElementById("loading-masuk-ujian");
    if (loading) loading.style.display = "flex";

    // Jeda 2 detik untuk animasi loading sebelum layar berubah ke ruang ujian ketat
    setTimeout(function() {
        if (loading) loading.style.display = "none";
        window.bukaRuangUjianStrict();
    }, 2000);
};

/* =========================================
   MODAL PERSIAPAN & ANIMASI LOADING UJIAN
   ========================================= */
window.tampilkanPersiapanUjian = function() {
    let modal = document.getElementById("modal-persiapan-ujian");
    if (!modal) {
        modal = document.createElement("div");
        modal.id = "modal-persiapan-ujian";
        modal.className = "modal-overlay";
        modal.style.zIndex = "10000000";
        modal.innerHTML = 
            '<div class="modal-box" style="width:450px; max-width:92vw; text-align:center; border-radius:14px; overflow:hidden; box-shadow:0 15px 35px rgba(0,0,0,0.3);">' +
                '<div class="modal-header" style="background:#0b3954; color:white; padding:16px;">' +
                    '<h3 style="margin:0; font-size:18px;">⚠️ Persiapan Sebelum Ujian</h3>' +
                '</div>' +
                '<div class="modal-body" style="padding:25px; text-align:left;">' +
                    '<div style="font-size:50px; text-align:center; margin-bottom:12px;">📱</div>' +
                    '<p style="font-size:14px; font-weight:bold; color:#c0392b; margin-top:0;">Mohon pastikan hal berikut sebelum menekan tombol Oke:</p>' +
                    '<ul style="font-size:13px; color:#2c3e50; line-height:1.6; padding-left:20px; margin-bottom:20px; font-weight:600;">' +
                        '<li style="margin-bottom:6px;">Matikan notifikasi (WhatsApp, IG, dll) atau aktifkan fitur <b style="color:#e67e22;">Jangan Ganggu (Do Not Disturb)</b> di HP Anda.</li>' +
                        '<li style="margin-bottom:6px;">Atur kecerahan layar senyaman mungkin karena layar akan menyala terus.</li>' +
                        '<li>Ujian ini dilindungi sensor keamanan. <b style="color:#c0392b;">Menutup browser, me-refresh halaman, atau membuka aplikasi lain akan menambah poin pelanggaran secara otomatis!</b></li>' +
                    '</ul>' +
                    '<button type="button" class="btn-action" style="background:#27ae60; width:100%; padding:14px; font-size:15px; border-radius:30px; font-weight:900; box-shadow:0 4px 10px rgba(39,174,96,0.3);" onclick="window.mulaiLoadingMasukUjian()">✅ OKE, SAYA MENGERTI & SIAP!</button>' +
                '</div>' +
            '</div>';
        document.body.appendChild(modal);
    }
    modal.style.display = "flex";
};

window.mulaiLoadingMasukUjian = function() {
    let modal = document.getElementById("modal-persiapan-ujian");
    if (modal) modal.style.display = "none";

    let loading = document.getElementById("loading-masuk-ujian");
    if (!loading) {
        loading = document.createElement("div");
        loading.id = "loading-masuk-ujian";
        loading.style.cssText = "position:fixed; top:0; left:0; width:100vw; height:100vh; background:#0b3954; z-index:20000000; display:flex; flex-direction:column; justify-content:center; align-items:center; color:white; font-family:'Poppins', sans-serif;";
        loading.innerHTML = 
            '<div style="width:50px; height:50px; border:5px solid rgba(255,255,255,0.2); border-top-color:#f1c40f; border-radius:50%; animation:spinLoadingCBT 1s linear infinite; margin-bottom:25px;"></div>' +
            '<h2 style="margin:0; font-size:24px; letter-spacing:1px; font-weight:800;">Memasuki Ruang Ujian...</h2>' +
            '<p style="font-size:13px; opacity:0.8; margin-top:8px; font-weight:600;">Menyiapkan soal dan mengaktifkan sensor keamanan...</p>' +
            '<style>@keyframes spinLoadingCBT { to { transform: rotate(360deg); } }</style>';
        document.body.appendChild(loading);
    }
    loading.style.display = "flex";

    // Jeda 2 detik lalu masuk ke ruang ujian sebenarnya
    setTimeout(function() {
        loading.style.display = "none";
        window.bukaRuangUjianStrict();
    }, 2000);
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

    window._unfocusedSinceTime = 0;
    clearInterval(window.screenGuardInterval);
    window.screenGuardInterval = setInterval(function() {
        if (!window.isStrictUjianActive || window.isPenaltyActive || window.sedangDialogSistem) return;
        if (sessionStorage.getItem("statusLogin") === "admin") return;

        // 1. Pengecekan Mutlak: Jika tab/aplikasi berada di latar belakang (keluar ujian / tekan Home)
        if (document.visibilityState === 'hidden' || document.hidden) {
            window._unfocusedSinceTime = 0;
            window.triggerPelanggaran("Keluar dari ruang ujian atau membuka aplikasi lain!");
            return;
        }

        if (Date.now() < (window.ujianEntryShieldUntil || 0) || Date.now() < (window.graceOrientationTime || 0)) {
            window._unfocusedSinceTime = 0;
            return;
        }

        // Abaikan pengecekan fokus/split-screen saat siswa sedang membuka Keyboard Virtual atau Zoom
        if (window.apakahKeyboardVirtualSedangTerbuka() || window.apakahTransisiZoomAktif()) {
            window._unfocusedSinceTime = 0;
            return;
        }

        // 2. Pembeda AI Mengambang (Floating App) vs Gangguan Notifikasi Sesaat:
        // Jika fokus hilang, tunggu hingga 3.8 detik berturut-turut sebelum menjatuhkan pelanggaran!
        if (!document.hasFocus()) {
            if (!window._unfocusedSinceTime) {
                window._unfocusedSinceTime = Date.now();
                window.tampilkanToastAmanUjian("⚠️ Fokus layar terdeteksi keluar! Sentuh layar ujian sekarang agar tidak terkena pelanggaran.", "#d35400");
            } else if (Date.now() - window._unfocusedSinceTime >= 3800) {
                window._unfocusedSinceTime = 0;
                window.triggerPelanggaran("Terdeteksi berinteraksi dengan aplikasi mengambang (Floating AI / Pop-up) di atas layar ujian!");
            }
            return;
        } else {
            window._unfocusedSinceTime = 0;
        }

        // 3. Pengecekan Split-Screen
        let statusLayar = window.cekKondisiLayarPenuhDanBersih();
        if (!statusLayar.aman) {
            window.triggerPelanggaran(statusLayar.alasan);
        } else {
            window.setTiraiPrivasiUjian(false);
        }
    }, 1200);

    // Simpan ke memori lokal & kirim ke Firebase Live Monitor (Terpisah antara Reguler & Remedial)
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
        if (typeof window.modeHematServerUjian === "function") window.modeHematServerUjian(false);
        window.simpanStatusLiveMonitorKeDB(monPkt, pkt.kelas, pkt.nama, payloadMonitorAwal);
        setTimeout(function() {
            if (window.isStrictUjianActive && typeof window.modeHematServerUjian === "function") {
                window.modeHematServerUjian(true);
            }
        }, 3000);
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
        let qEditAttr = isAdmin ? 'class="latihan-editable-field" contenteditable="true" style="border-bottom:1px dashed #e67e22; outline:none; cursor:text;" onblur="window.inlineEditSoal(\'ujian\', ' + idx + ', \'question\', null, this.innerHTML.replace(/^\\d+\\.\\s*/, \'\'))"' : '';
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
                let optEditAttr = isAdmin ? 'class="latihan-editable-field" contenteditable="true" style="border-bottom:1px dashed #e67e22; outline:none; cursor:text; padding:2px;" onclick="event.stopPropagation()" onblur="window.inlineEditSoal(\'ujian\', ' + idx + ', \'option\', \'' + opt.label + '\', this.innerHTML)"' : '';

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
            // Jeda acak 0 - 3.5 detik agar 200 siswa yang habis waktu serentak tidak menabrak server di milidetik yang sama
            let jedaAcakKumpul = Math.floor(Math.random() * 3500);
            let btnKumpul = document.getElementById("btn-kumpul-ujian-utama");
            if (btnKumpul) {
                btnKumpul.disabled = true;
                btnKumpul.innerText = "⏳ Waktu Habis! Mengumpulkan...";
            }
            setTimeout(function() {
                window.kumpulkanUjianSiswa(true);
            }, jedaAcakKumpul);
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

        let safeKelas = window.sanitasiKeyRekapFirebase(pkt.kelas);
        let safePaket = window.sanitasiKeyRekapFirebase(pkt.paket);
        let safeNama = window.sanitasiKeyRekapFirebase(pkt.nama);

        let rekapPaketLama = (typeof window.ambilObjekRekapPaket === "function") ? window.ambilObjekRekapPaket(pkt.kelas, pkt.paket) : {};
        let dataSiswaLama = (typeof window.ambilDataSiswaDiObjekRekap === "function") ? window.ambilDataSiswaDiObjekRekap(rekapPaketLama, pkt.nama) : null;
        let nilaiSebelumRemedial = (dataSiswaLama && dataSiswaLama.nilaiAkhir !== undefined) ? parseFloat(dataSiswaLama.nilaiAkhir) : null;

        let batasKkmRemedial = 0;
        if (pkt.isRemedial) {
            batasKkmRemedial = Number(pkt.maxScore) || (typeof window.dapatkanKKMKelas === "function" ? window.dapatkanKKMKelas(pkt.kelas) : 75);
            if (nilaiAkhir > batasKkmRemedial) {
                nilaiAkhir = batasKkmRemedial;
            }
            if (nilaiSebelumRemedial !== null && !isNaN(nilaiSebelumRemedial)) {
                nilaiAkhir = Math.max(nilaiSebelumRemedial, nilaiAkhir);
            }
        }

        let isEkskulSubmit = Boolean(pkt.isEkskul && pkt.ekskulId);
        let pathRekap = isEkskulSubmit
            ? ("admin_ekskul_data/" + pkt.ekskulId + "/rekapNilai/" + safePaket + "/" + (typeof window.buatKeyAnggotaEkskul === "function" ? window.buatKeyAnggotaEkskul(pkt.kelas, pkt.nama) : (safeKelas + "__" + safeNama)))
            : ("admin_rekap_nilai/" + safeKelas + "/" + safePaket + "/" + safeNama);

        let payloadRekap = {
            namaAsli: pkt.nama,
            kelasAsli: pkt.kelas,
            paketAsli: pkt.paket,
            ekskulId: pkt.ekskulId || "",
            ekskulNama: pkt.ekskulNama || "",
            isEkskul: isEkskulSubmit,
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

        // Nilai ujian Ekstrakurikuler disimpan terpisah di adminEkskulData, TIDAK masuk ke Rekap Nilai kelas reguler
        if (isEkskulSubmit) {
            if (window.adminEkskulData && window.adminEkskulData[pkt.ekskulId]) {
                let ekTarget = window.adminEkskulData[pkt.ekskulId];
                let angKeySub = (typeof window.buatKeyAnggotaEkskul === "function") ? window.buatKeyAnggotaEkskul(pkt.kelas, pkt.nama) : (safeKelas + "__" + safeNama);
                if (!ekTarget.rekapNilai) ekTarget.rekapNilai = {};
                if (!ekTarget.rekapNilai[safePaket]) ekTarget.rekapNilai[safePaket] = {};
                ekTarget.rekapNilai[safePaket][angKeySub] = payloadRekap;
            }
        } else {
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
                    window.catatRiwayatAktivitasSiswa("soal", "Ujian: " + (pkt.paket || "Ujian Kelas"), detailUjian);
                }
            } catch (histErr) {
                console.warn("Isolasi History Ujian:", histErr);
            }

            window._sedangMengirimUjian = false;
            if (typeof window.hapusCadanganLokalUjian === "function") window.hapusCadanganLokalUjian();
            window.sesiUjianSiswa = null;

            window.tutupUjianStrict();
            window.alertAmanUjian("✅ Ujian Berhasil Dikumpulkan!\n\nNilai sementara Anda: " + nilaiAkhir + "\nBonus Soal Benar: +" + totalXPUjian + " XP");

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

// 1. Kunci Mati Tombol Kembali (1 PushState per Popstate — Aman dari History Flood Protection Chrome)
window.addEventListener('popstate', function(e) {
    if (window.isStrictUjianActive && sessionStorage.getItem("statusLogin") !== "admin") {
        try {
            window.history.pushState({ inExamLocked: true, t: Date.now() }, "", window.location.href);
        } catch (err) {}
    }
});

// 2. Catat Sentuhan Aktif Siswa (Reset Timer Anti-Sleep & Reset Ghost-Blur)
window._edgeTouchStart = false;
document.addEventListener('touchstart', function(e) {
    if (!window.isStrictUjianActive || sessionStorage.getItem("statusLogin") === "admin") return;

    window._lastExamTouchTime = Date.now();
    window._unfocusedSinceTime = 0;
    clearTimeout(window.blurCheckTimer);

    if (!window.apakahPerangkatIPhone() && !document.fullscreenElement && !document.webkitFullscreenElement) {
        window.aktifkanFullscreenUjian();
    }
    if (!window.ujianWakeLock) {
        window.aktifkanWakeLockUjian();
    }

    if (e.touches && e.touches.length === 1) {
        let touch = e.touches[0];
        let x = touch.clientX;
        let w = window.innerWidth;
        // Tandai hanya jika jari mulai tepat di bibir layar (<= 14px) untuk mencegah gestur swipe-back OS
        window._edgeTouchStart = (x <= 14 || x >= w - 14);
    } else {
        window._edgeTouchStart = false;
    }
}, { passive: true, capture: true });

document.addEventListener('touchmove', function(e) {
    if (window.isStrictUjianActive && window._edgeTouchStart && e.touches && e.touches.length === 1) {
        e.preventDefault();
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

// 3. DETEKSI MUTLAK KELUAR RUANG UJIAN (Pindah Tab, Home Screen, Pindah Aplikasi, Kunci Layar)
document.addEventListener("visibilitychange", function() {
    if (!window.isStrictUjianActive || window.sedangDialogSistem) return;
    if (document.visibilityState === 'hidden' || document.hidden) {
        window.triggerPelanggaran("Keluar dari ruang ujian atau membuka tab/aplikasi lain!");
    } else if (document.visibilityState === 'visible') {
        if (!window.isPenaltyActive) window.setTiraiPrivasiUjian(false);
        window.aktifkanWakeLockUjian();
    }
});

window.addEventListener("pagehide", function() {
    if (window.isStrictUjianActive && !window.sedangDialogSistem) {
        window.triggerPelanggaran("Meninggalkan atau menutup halaman ujian!");
    }
});

// 4. DETEKSI KEHILANGAN FOKUS (Bebas False-Positive Keyboard & Tangkap Floating AI > 3.8 Detik)
window.addEventListener("blur", function() {
    if (!window.isStrictUjianActive || window.sedangDialogSistem) return;
    if (Date.now() < (window.ujianEntryShieldUntil || 0) || Date.now() < (window.graceOrientationTime || 0)) return;

    clearTimeout(window.blurCheckTimer);
    if (window.apakahKeyboardVirtualSedangTerbuka() || window.apakahTransisiZoomAktif()) return;

    if (!window._unfocusedSinceTime) {
        window._unfocusedSinceTime = Date.now();
    }

    window.blurCheckTimer = setTimeout(function() {
        if (!window.isStrictUjianActive || window.sedangDialogSistem) return;
        if (Date.now() < (window.ujianEntryShieldUntil || 0)) return;

        if (document.visibilityState === 'hidden' || document.hidden) {
            window._unfocusedSinceTime = 0;
            window.triggerPelanggaran("Keluar dari aplikasi ujian / membuka tab peramban lain!");
            return;
        }

        if (
            Date.now() < (window.graceOrientationTime || 0) ||
            window.apakahKeyboardVirtualSedangTerbuka() ||
            window.apakahTransisiZoomAktif()
        ) {
            window._unfocusedSinceTime = 0;
            return;
        }

        // Hanya hukum jika fokus benar-benar hilang terus-menerus selama >= 3.8 detik (Floating AI aktif)
        if (!document.hasFocus() && window._unfocusedSinceTime && (Date.now() - window._unfocusedSinceTime >= 3700)) {
            window._unfocusedSinceTime = 0;
            window.triggerPelanggaran("Fokus layar berpindah ke aplikasi mengambang (Floating AI / Pop-up) di atas layar ujian!");
        }
    }, 3800);
});

window.addEventListener("focus", function() {
    window._unfocusedSinceTime = 0;
    clearTimeout(window.blurCheckTimer);
    if (window.isStrictUjianActive && !window.isPenaltyActive) {
        window.setTiraiPrivasiUjian(false);
    }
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
// 5. REKAP NILAI HISTORY, SPREADSHEET ANALISIS (0-1), & SCANNER LJK OCR
// =========================================================================
window.ambilDaftarPaketUjianKelas = function(namaKelas) {
    if (!namaKelas) return [];
    let safeKelas = window.sanitasiKeyRekapFirebase(namaKelas);
    let paketMap = {};

    function daftarkanPaket(rawKey, labelAsli) {
        if (!rawKey) return;
        let safeP = window.sanitasiKeyRekapFirebase(rawKey).toLowerCase();
        if (!paketMap[safeP]) {
            paketMap[safeP] = labelAsli || rawKey;
        }
    }

    let rekapKls = window.ambilObjekRekapKelas(namaKelas);
    Object.keys(rekapKls).forEach(function(p) {
        let mapSiswa = rekapKls[p] || {};
        if (Object.keys(mapSiswa).length > 0) {
            let sampel = Object.values(mapSiswa)[0];
            daftarkanPaket(p, (sampel && sampel.paketAsli) ? sampel.paketAsli : p);
        }
    });

    if (window.adminLiveMonitorData) {
        Object.keys(window.adminLiveMonitorData).forEach(function(p) {
            let monPaket = window.adminLiveMonitorData[p] || {};
            let monKelas = monPaket[namaKelas] || monPaket[safeKelas];
            if (monKelas && Object.keys(monKelas).length > 0) {
                let sampel = Object.values(monKelas)[0];
                daftarkanPaket(p, (sampel && sampel.paket) ? sampel.paket : p);
            }
        });
    }

    if (window.adminLedgerMetaData && window.adminLedgerMetaData[namaKelas] && Array.isArray(window.adminLedgerMetaData[namaKelas].kolom)) {
        window.adminLedgerMetaData[namaKelas].kolom.forEach(function(p) {
            let safeP = window.sanitasiKeyRekapFirebase(p);
            let adaBank = window.adminBankUjianData && (window.adminBankUjianData[p] || window.adminBankUjianData[safeP]);
            let adaRekap = Object.keys(window.ambilObjekRekapPaket(namaKelas, p)).length > 0;
            if (adaBank || adaRekap) {
                daftarkanPaket(p, p);
            }
        });
    }

    return Object.values(paketMap).sort();
};

window.ubahKelasRekapNilai = function(isFromInit) {
    let selKelas = document.getElementById('filter-rekap-kelas');
    let selPaket = document.getElementById('filter-rekap-paket');
    if (!selKelas || !selPaket) return;

    let kls = selKelas.value;
    let prevPaket = selPaket.value;

    if (!kls) {
        selPaket.innerHTML = '<option value="">-- Pilih Kelas Terlebih Dahulu --</option>';
        selPaket.disabled = true;
        window.renderRekapNilai();
        return;
    }

    let rekapKls = window.ambilObjekRekapKelas(kls);
    let paketUnikMap = {};

    Object.keys(rekapKls).forEach(function(pKey) {
        let mapSiswa = rekapKls[pKey] || {};
        if (Object.keys(mapSiswa).length === 0) return;
        let safeP = window.sanitasiKeyRekapFirebase(pKey).toLowerCase();
        let sampel = Object.values(mapSiswa)[0];
        let labelPkt = (sampel && sampel.paketAsli) ? sampel.paketAsli : pKey;
        if (!paketUnikMap[safeP]) {
            paketUnikMap[safeP] = { key: pKey, label: labelPkt };
        }
    });

    let daftarPaketKelas = Object.values(paketUnikMap).sort(function(a, b) {
        return a.label.localeCompare(b.label);
    });

    selPaket.disabled = false;

    if (daftarPaketKelas.length === 0) {
        selPaket.innerHTML = '<option value="">-- Belum Ada Ujian di Kelas Ini --</option>';
        window.renderRekapNilai();
        return;
    }

    let prevSafe = window.sanitasiKeyRekapFirebase(prevPaket).toLowerCase();
    let htmlP = '<option value="">-- History Semua Ujian (' + daftarPaketKelas.length + ' Ujian) --</option>';
    let masihAdaPrev = false;

    daftarPaketKelas.forEach(function(item) {
        let itemSafe = window.sanitasiKeyRekapFirebase(item.key).toLowerCase();
        let isSel = (prevPaket !== "" && (item.key === prevPaket || item.label === prevPaket || itemSafe === prevSafe));
        if (isSel) masihAdaPrev = true;
        htmlP += '<option value="' + item.key.replace(/"/g, '&quot;') + '" ' + (isSel ? 'selected' : '') + '>' + item.label + '</option>';
    });
    selPaket.innerHTML = htmlP;

    if (!masihAdaPrev && !isFromInit && prevPaket !== "") {
        selPaket.focus();
    }

    window.renderRekapNilai();
};

window.renderDropdownRekap = function() {
    let selKelas = document.getElementById('filter-rekap-kelas');
    let selPaket = document.getElementById('filter-rekap-paket');
    if (!selKelas || !selPaket) return;

    let kelasAktif = selKelas.value || window.kelasAktifAdmin || "";
    let kelasArr = Object.keys(window.adminData || {}).sort();

    let htmlK = '<option value="">-- Pilih Kelas --</option>';
    kelasArr.forEach(function(k) { htmlK += '<option value="' + k + '" ' + (k === kelasAktif ? 'selected' : '') + '>' + k + '</option>'; });
    selKelas.innerHTML = htmlK;

    window.ubahKelasRekapNilai(true);
};

window.renderRekapNilai = function() {
    let selKelas = document.getElementById('filter-rekap-kelas').value;
    let selPaket = document.getElementById('filter-rekap-paket').value;
    let tbody = document.getElementById('body-rekap-nilai');
    let thead = document.getElementById('head-rekap-nilai');
    if (!tbody) return;

    let btnHapusSemua = document.getElementById('btn-hapus-semua-rekap');
    if (btnHapusSemua) {
        btnHapusSemua.style.display = (selKelas && selPaket) ? 'inline-block' : 'none';
    }

    if (!selKelas) {
        tbody.innerHTML = '<tr><td colspan="7" style="padding:20px; color:#7f8c8d; font-weight:bold;">Pilih Kelas di atas untuk melihat rekap nilai.</td></tr>';
        return;
    }

    let rekapKls = (typeof window.ambilObjekRekapKelas === "function") ? window.ambilObjekRekapKelas(selKelas) : (window.adminRekapNilaiData[selKelas] || {});
    let semuaSiswaKelas = window.adminData[selKelas] || [];

    if (!selPaket) {
        if (thead) thead.innerHTML = '<tr><th style="width:40px; background:#2c3e50;">No</th><th style="text-align:left; background:#2c3e50; min-width:150px;">Nama Siswa</th><th style="background:#2c3e50; width:140px;">Waktu Kumpul</th><th style="background:#2c3e50; width:160px;">Nama Ujian</th><th style="background:#2c3e50; width:90px;">Pelanggaran</th><th style="background:#2c3e50; width:80px;">Nilai Akhir</th><th style="background:#2c3e50; width:120px;">Aksi Guru</th></tr>';

        let daftarRiwayat = [];
        Object.keys(rekapKls).forEach(function(namaPkt) {
            let pktMap = rekapKls[namaPkt] || {};
            Object.keys(pktMap).forEach(function(namaSiswa) {
                let d = pktMap[namaSiswa];
                if (!d) return;
                d._keySiswa = namaSiswa;
                d._namaSiswa = d.namaAsli || namaSiswa;
                d._keyPaket = namaPkt;
                d._namaPaket = d.paketAsli || namaPkt;
                daftarRiwayat.push(d);
            });
        });

        if (daftarRiwayat.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="padding:20px; color:#e67e22; font-weight:bold;">Belum ada riwayat pengerjaan ujian di kelas ini.</td></tr>';
            return;
        }

        daftarRiwayat.sort(function(a, b) {
            let timeA = new Date(a.waktuKumpul || 0).getTime();
            let timeB = new Date(b.waktuKumpul || 0).getTime();
            return timeB - timeA;
        });

        let html = '';
        daftarRiwayat.forEach(function(d, idx) {
            let dDateObj = d.waktuKumpul ? new Date(d.waktuKumpul) : null;
            let dDate = (dDateObj && !isNaN(dDateObj.getTime()))
                ? (dDateObj.getHours().toString().padStart(2, '0') + ':' + dDateObj.getMinutes().toString().padStart(2, '0') + ' - ' + dDateObj.getDate().toString().padStart(2, '0') + '/' + (dDateObj.getMonth() + 1).toString().padStart(2, '0'))
                : (d.waktu || 'Input Manual');
            if (d.waktuKumpul === "Remedial Tuntas") dDate = "Remedial";

            let badgePelanggaran = d.pelanggaran >= 5 ? '<span style="background:#c0392b; color:white; padding:3px 8px; border-radius:12px; font-size:10px; font-weight:bold;">KICKED (' + d.pelanggaran + 'x)</span>' : (d.pelanggaran > 0 ? '<span style="background:#f39c12; color:white; padding:3px 8px; border-radius:12px; font-size:10px; font-weight:bold;">' + d.pelanggaran + 'x</span>' : '<span style="color:#27ae60; font-weight:bold;">Aman</span>');

            let btnKoreksi = '<button style="background:#8e44ad; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; font-size:11px; font-weight:bold;" data-k="' + selKelas.replace(/"/g, '&quot;') + '" data-p="' + d._keyPaket.replace(/"/g, '&quot;') + '" data-n="' + d._keySiswa.replace(/"/g, '&quot;') + '" onclick="window.bukaKoreksiUjian(this)">🔍 Detail</button>';

            html += '<tr style="border-bottom:1px solid #eee;">' +
                '<td style="color:#7f8c8d; font-weight:bold;">' + (idx + 1) + '</td>' +
                '<td style="text-align:left; font-weight:bold; color:#2c3e50;">' + d._namaSiswa + '</td>' +
                '<td style="font-size:11px; color:#7f8c8d; font-weight:bold;">' + dDate + '</td>' +
                '<td style="font-weight:bold; color:#8e44ad; font-size:11px;">' + d._namaPaket + '</td>' +
                '<td>' + badgePelanggaran + '</td>' +
                '<td style="font-size:18px; font-weight:900; color:#16a085;">' + (d.nilaiAkhir !== undefined ? Number(d.nilaiAkhir).toFixed(1) : '-') + '</td>' +
                '<td>' + btnKoreksi + '</td>' +
            '</tr>';
        });
        tbody.innerHTML = html;
        return;
    }

    if (thead) thead.innerHTML = '<tr><th style="width:40px; background:#2c3e50;">No</th><th style="text-align:left; background:#2c3e50; min-width:150px;">Nama Siswa</th><th style="background:#2c3e50; width:140px;">Waktu Kumpul</th><th style="display:none;">Nama Ujian</th><th style="background:#2c3e50; width:90px;">Pelanggaran</th><th style="background:#2c3e50; width:80px;">Nilai Akhir</th><th style="background:#2c3e50; width:120px;">Aksi Guru</th></tr>';

    let dataSiswa = (typeof window.ambilObjekRekapPaket === "function") ? window.ambilObjekRekapPaket(selKelas, selPaket) : (rekapKls[selPaket] || {});
    let namaSiswaArr = Object.keys(dataSiswa);

    let listSiswaTerurut = namaSiswaArr.map(function(keyNama) {
        let d = dataSiswa[keyNama];
        let namaTampil = (d && d.namaAsli) ? d.namaAsli : keyNama;
        let detailArr = d.detail || d.rincian || [];
        let perluPeriksa = false;
        if (!d.sudahDikoreksi && detailArr.length > 0) {
            perluPeriksa = detailArr.some(function(x) {
                let pDidapat = x.poinDidapat !== undefined ? x.poinDidapat : (x.poin || 0);
                return x.status === 'Menunggu Guru' || ((x.tipe === 'IS' || x.tipe === 'Isian' || x.tipe === 'Essay') && pDidapat <= 0);
            });
        }
        return { keyNama: keyNama, nama: namaTampil, data: d, perluPeriksa: perluPeriksa };
    });

    listSiswaTerurut.sort(function(a, b) {
        if (a.perluPeriksa && !b.perluPeriksa) return -1;
        if (!a.perluPeriksa && b.perluPeriksa) return 1;
        return a.nama.localeCompare(b.nama);
    });

    let html = '';
    let noUrut = 1;

    if (namaSiswaArr.length === 0) {
        html += '<tr><td colspan="7" style="padding:20px; color:#e67e22; font-weight:bold;">Belum ada siswa dari kelas ' + selKelas + ' yang mengumpulkan ujian ' + selPaket + '.</td></tr>';
    }

    listSiswaTerurut.forEach(function(item) {
        let nama = item.nama;
        let keyNama = item.keyNama;
        let d = item.data;
        let perluPeriksa = item.perluPeriksa;

        let dDateObj = d.waktuKumpul ? new Date(d.waktuKumpul) : null;
        let dDate = (dDateObj && !isNaN(dDateObj.getTime()))
            ? (dDateObj.getHours().toString().padStart(2, '0') + ':' + dDateObj.getMinutes().toString().padStart(2, '0') + ' - ' + dDateObj.getDate().toString().padStart(2, '0') + '/' + (dDateObj.getMonth() + 1).toString().padStart(2, '0'))
            : (d.waktu || 'Input Manual');
        if (d.waktuKumpul === "Remedial Tuntas") dDate = "Remedial";

        let badgePelanggaran = d.pelanggaran >= 5 ? '<span style="background:#c0392b; color:white; padding:3px 8px; border-radius:12px; font-size:10px; font-weight:bold;">KICKED (' + d.pelanggaran + 'x)</span>' : (d.pelanggaran > 0 ? '<span style="background:#f39c12; color:white; padding:3px 8px; border-radius:12px; font-size:10px; font-weight:bold;">' + d.pelanggaran + 'x</span>' : '<span style="color:#27ae60; font-weight:bold;">Aman</span>');

        let btnKoreksi = perluPeriksa
            ? '<button style="background:#8e44ad; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; font-size:11px; font-weight:bold;" data-k="' + selKelas.replace(/"/g, '&quot;') + '" data-p="' + selPaket.replace(/"/g, '&quot;') + '" data-n="' + keyNama.replace(/"/g, '&quot;') + '" onclick="window.bukaKoreksiUjian(this)">✏️ Periksa / Koreksi</button>'
            : '<button style="background:#27ae60; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; font-size:11px; font-weight:bold;" data-k="' + selKelas.replace(/"/g, '&quot;') + '" data-p="' + selPaket.replace(/"/g, '&quot;') + '" data-n="' + keyNama.replace(/"/g, '&quot;') + '" onclick="window.bukaKoreksiUjian(this)">✅ Lihat Detail</button>';

        let safeKlsJS = selKelas.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        let safePaketJS = selPaket.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        let safeNamaJS = keyNama.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        
        let btnHapus = '<button style="background:#e74c3c; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; font-size:11px; font-weight:bold; margin-left:5px;" onclick="window.hapusNilaiSiswaTunggal(\'' + safeKlsJS + '\', \'' + safePaketJS + '\', \'' + safeNamaJS + '\')" title="Hapus Riwayat Ujian Siswa Ini">✕</button>';

        html += '<tr style="border-bottom:1px solid #eee;">' +
            '<td style="color:#7f8c8d; font-weight:bold;">' + (noUrut++) + '</td>' +
            '<td style="text-align:left; font-weight:bold; color:#2c3e50;">' + nama + '</td>' +
            '<td style="font-size:11px; color:#7f8c8d; font-weight:bold;">' + dDate + '</td>' +
            '<td style="display:none;"></td>' +
            '<td>' + badgePelanggaran + '</td>' +
            '<td style="font-size:18px; font-weight:900; color:#16a085;">' + (d.nilaiAkhir !== undefined ? Number(d.nilaiAkhir).toFixed(1) : '-') + '</td>' +
            '<td>' + btnKoreksi + btnHapus + '</td>' +
        '</tr>';
    });

    let siswaBelumUjian = semuaSiswaKelas.filter(function(n) {
        if (typeof window.ambilDataSiswaDiObjekRekap === "function") {
            return !window.ambilDataSiswaDiObjekRekap(dataSiswa, n);
        }
        return !namaSiswaArr.includes(n);
    }).sort();

    if (siswaBelumUjian.length > 0) {
        html += '<tr><td colspan="7" style="background:#f4f6f6; padding:8px; font-size:11px; font-weight:bold; color:#7f8c8d; text-transform:uppercase; letter-spacing:1px; border-top:2px dashed #cbd5e1; border-bottom:2px dashed #cbd5e1;">Belum Ujian / Input Manual (' + siswaBelumUjian.length + ' Siswa)</td></tr>';

        siswaBelumUjian.forEach(function(namaBelum) {
            let safeNama = namaBelum.replace(/'/g, "\\'");
            let safeKelas = selKelas.replace(/'/g, "\\'");
            let safePaket = selPaket.replace(/'/g, "\\'");
            let idInput = 'input-manual-' + namaBelum.replace(/[^a-zA-Z0-9]/g, '');

            html += '<tr style="border-bottom:1px solid #eee; background:#fdfdfd;">' +
                '<td style="color:#7f8c8d; font-weight:bold;">' + (noUrut++) + '</td>' +
                '<td style="text-align:left; font-weight:bold; color:#7f8c8d;">' + namaBelum + ' <span style="font-size:10px; color:#e74c3c; font-style:italic;">(Belum Ujian)</span></td>' +
                '<td style="font-weight:bold; color:#bdc3c7;">-</td>' +
                '<td style="display:none;"></td>' +
                '<td style="font-weight:bold; color:#bdc3c7;">-</td>' +
                '<td>' +
                    '<input type="number" id="' + idInput + '" min="0" max="100" class="input-box" placeholder="Skor" style="width:70px; margin:0; padding:6px; text-align:center; font-weight:bold; color:#2980b9; border:2px solid #3498db;" onchange="window.simpanNilaiManual(\'' + safeKelas + '\', \'' + safePaket + '\', \'' + safeNama + '\', this.value, \'' + idInput + '\')">' +
                '</td>' +
                '<td>' +
                    '<button style="background:#8e44ad; color:white; border:none; padding:6px 10px; border-radius:4px; cursor:pointer; font-size:11px; font-weight:bold; display:flex; align-items:center; gap:5px; margin:0 auto; box-shadow:0 2px 4px rgba(0,0,0,0.15);" onclick="window.triggerUploadLJK(\'' + safeKelas + '\', \'' + safePaket + '\', \'' + safeNama + '\')">📷 Kamera / Upload</button>' +
                '</td>' +
            '</tr>';
        });
    }

    tbody.innerHTML = html;
};

// MESIN SINKRONISASI JAWABAN SISWA KE URUTAN ASLI BANK UJIAN
window.normalisasiTeksSoalSinkron = function(teks) {
    return String(teks || "")
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
};

window.sinkronkanDetailSiswaKeBankUjian = function(detailSiswa, bankSoal) {
    let arrDetail = Array.isArray(detailSiswa) ? detailSiswa : Object.values(detailSiswa || {});
    if (!Array.isArray(bankSoal) || bankSoal.length === 0) return arrDetail;
    if (arrDetail.length === 0) return [];

    let terpakai = new Array(arrDetail.length).fill(false);
    let hasilSinkron = new Array(bankSoal.length).fill(null);

    bankSoal.forEach(function(qBank, bIdx) {
        let targetQ = window.normalisasiTeksSoalSinkron(qBank.question || qBank.soal);
        if (!targetQ) return;

        if (arrDetail[bIdx] && !terpakai[bIdx] && window.normalisasiTeksSoalSinkron(arrDetail[bIdx].soal) === targetQ) {
            hasilSinkron[bIdx] = arrDetail[bIdx];
            terpakai[bIdx] = true;
            return;
        }
        for (let i = 0; i < arrDetail.length; i++) {
            if (!terpakai[i] && arrDetail[i] && window.normalisasiTeksSoalSinkron(arrDetail[i].soal) === targetQ) {
                hasilSinkron[bIdx] = arrDetail[i];
                terpakai[i] = true;
                break;
            }
        }
    });

    bankSoal.forEach(function(qBank, bIdx) {
        if (hasilSinkron[bIdx]) return;
        let targetNomor = bIdx + 1;
        for (let i = 0; i < arrDetail.length; i++) {
            if (!terpakai[i] && arrDetail[i] && Number(arrDetail[i].nomor) === targetNomor) {
                hasilSinkron[bIdx] = arrDetail[i];
                terpakai[i] = true;
                break;
            }
        }
    });

    bankSoal.forEach(function(qBank, bIdx) {
        if (hasilSinkron[bIdx]) return;
        let tipeBank = String(qBank.type || qBank.tipe || 'PG').toUpperCase();
        for (let i = 0; i < arrDetail.length; i++) {
            if (!terpakai[i] && arrDetail[i]) {
                let tipeDet = String(arrDetail[i].tipe || arrDetail[i].type || 'PG').toUpperCase();
                if (tipeDet === tipeBank) {
                    hasilSinkron[bIdx] = arrDetail[i];
                    terpakai[i] = true;
                    break;
                }
            }
        }
    });

    return hasilSinkron;
};

window.bukaModalSpreadsheetNilai = function() {
    let selKelas = document.getElementById('filter-rekap-kelas');
    if (!selKelas || !selKelas.value) return alert("Pilih kelas terlebih dahulu di Rekap Nilai!");
    window.bukaModal('modal-spreadsheet-nilai');

    let kls = selKelas.value;
    let rekapKls = (typeof window.ambilObjekRekapKelas === "function") ? window.ambilObjekRekapKelas(kls) : (window.adminRekapNilaiData[kls] || {});
    let selSpr = document.getElementById('filter-spreadsheet-paket');
    let daftarKeyPaket = Object.keys(rekapKls).sort();

    let htmlPkt = '';
    daftarKeyPaket.forEach(function(p) {
        let sampel = Object.values(rekapKls[p] || {})[0];
        let labelPkt = (sampel && sampel.paketAsli) ? sampel.paketAsli : p;
        htmlPkt += '<option value="' + p.replace(/"/g, '&quot;') + '">📝 ' + labelPkt + '</option>';
    });
    if (daftarKeyPaket.length > 1) {
        htmlPkt += '<option value="SEMUA_GABUNGAN">📚 Tampilkan Semua Paket Ujian (Per Bagian)</option>';
    }
    selSpr.innerHTML = htmlPkt || '<option value="">Belum Ada Paket Ujian</option>';

    let pktRekap = document.getElementById('filter-rekap-paket').value;
    if (pktRekap && rekapKls[pktRekap]) {
        selSpr.value = pktRekap;
    } else if (daftarKeyPaket.length > 0) {
        selSpr.value = daftarKeyPaket[0];
    }

    window.renderTabelSpreadsheet();
};

window.bangunBlokTabelSatuPaketSpreadsheet = function(kls, pktKey, paketObj, tampilkanJudulPaket) {
    let daftarSiswa = [];
    Object.keys(paketObj || {}).forEach(function(namaKey) {
        let d = paketObj[namaKey];
        if (!d) return;
        let copyD = Object.assign({}, d);
        copyD._namaSiswa = d.namaAsli || namaKey;
        copyD._namaPaket = d.paketAsli || pktKey;
        daftarSiswa.push(copyD);
    });

    daftarSiswa.sort(function(a, b) { return a._namaSiswa.localeCompare(b._namaSiswa); });
    if (daftarSiswa.length === 0) return { headHtml: '', bodyHtml: '' };

    let namaPaketAsli = daftarSiswa[0]._namaPaket || pktKey;
    let safePkt = (typeof window.sanitasiKeyRekapFirebase === "function") ? window.sanitasiKeyRekapFirebase(namaPaketAsli) : namaPaketAsli;
    let bankPaket = (window.adminBankUjianData && (window.adminBankUjianData[namaPaketAsli] || window.adminBankUjianData[pktKey] || window.adminBankUjianData[safePkt])) || null;
    let bankSoal = (bankPaket && Array.isArray(bankPaket.soal) && bankPaket.soal.length > 0) ? bankPaket.soal : [];

    if (bankSoal.length === 0) {
        let refDetail = [];
        daftarSiswa.forEach(function(r) {
            let arrD = r.detail || r.rincian || [];
            if (arrD.length > refDetail.length) refDetail = arrD;
        });
        bankSoal = refDetail.slice().sort(function(a, b) { return (Number(a.nomor) || 0) - (Number(b.nomor) || 0); }).map(function(x) {
            return {
                question: x.soal || '',
                type: x.tipe || x.type || 'PG',
                correct: x.kunci || []
            };
        });
    }

    let pgIndices = [];
    let isIndices = [];
    let kunciPG = [];
    let kunciIS = [];

    bankSoal.forEach(function(q, idx) {
        let t = String(q.type || q.tipe || 'PG').toUpperCase();
        let isPG = (t === 'PG' || t === 'MC' || t === 'PGK');
        let rawKunci = q.correct || q.kunci || [];
        if (!Array.isArray(rawKunci)) rawKunci = [rawKunci];
        let teksKunci = rawKunci.filter(Boolean).join(', ') || '-';

        if (isPG) {
            pgIndices.push(idx);
            kunciPG.push(teksKunci.toLowerCase());
        } else {
            isIndices.push(idx);
            kunciIS.push(teksKunci);
        }
    });

    let pgCount = pgIndices.length;
    let isCount = isIndices.length;
    let maxSoal = pgCount + isCount;
    let totalKolom = 3 + maxSoal;

    let barisHeaderAtas =
        '<tr>' +
            '<th rowspan="2" style="background:#2c3e50; color:white; padding:8px 12px; position:sticky; left:0; z-index:4;">No</th>' +
            '<th rowspan="2" style="background:#2c3e50; color:white; padding:8px 12px; position:sticky; left:40px; z-index:4; min-width:180px;">Nama Siswa</th>' +
            (pgCount > 0 ? '<th colspan="' + pgCount + '" style="background:#34495e; color:white; padding:4px;">Pilihan Ganda (Urutan Bank Soal)</th>' : '') +
            (isCount > 0 ? '<th colspan="' + isCount + '" style="background:#8e44ad; color:white; padding:4px;">Isian / Essay</th>' : '') +
            '<th rowspan="2" style="background:#2c3e50; color:white; padding:8px 12px;">Nilai Akhir</th>' +
        '</tr><tr>';

    for (let i = 1; i <= pgCount; i++) {
        barisHeaderAtas += '<th style="background:#bdc3c7; color:#2c3e50; min-width:28px; font-size:11px;">' + i + '</th>';
    }
    for (let i = 1; i <= isCount; i++) {
        barisHeaderAtas += '<th style="background:#d2b4de; color:#4a235a; min-width:55px; font-size:11px;">' + i + '</th>';
    }
    barisHeaderAtas += '</tr>';

    let htmlBarisKunci =
        '<tr style="background:#fef9e7; border-bottom:2px solid #f39c12;">' +
            '<td style="background:#fef9e7; color:#d35400; font-weight:900; position:sticky; left:0; z-index:4; border-right:1px solid #f9e79f;">🔑</td>' +
            '<td style="background:#fef9e7; color:#d35400; font-weight:900; text-align:left; position:sticky; left:40px; z-index:4; border-right:2px solid #f39c12;">KUNCI JAWABAN</td>';

    kunciPG.forEach(function(k) {
        htmlBarisKunci += '<td style="background:#fef9e7; color:#d35400; font-weight:900; font-size:12px;">' + k + '</td>';
    });
    kunciIS.forEach(function(k) {
        let shortK = k.length > 14 ? (k.substring(0, 14) + '...') : k;
        let safeTitle = k.replace(/"/g, '&quot;');
        htmlBarisKunci += '<td style="background:#fef5e7; color:#b9770e; font-weight:800; font-size:11px; white-space:nowrap;" title="Kunci: ' + safeTitle + '">' + shortK + '</td>';
    });
    htmlBarisKunci += '<td style="background:#fef9e7; color:#d35400; font-weight:900; font-size:13px;">100</td></tr>';

    let bodyHtml = '';
    if (tampilkanJudulPaket) {
        bodyHtml += '<tr><td colspan="' + totalKolom + '" style="background:#0b3954; color:#f1c40f; font-weight:900; font-size:14px; padding:10px 14px; text-align:left;">🎯 PAKET UJIAN: ' + namaPaketAsli + ' (' + daftarSiswa.length + ' Siswa)</td></tr>';
        bodyHtml += barisHeaderAtas + htmlBarisKunci;
    }

    let siswaTersinkron = daftarSiswa.map(function(s) {
        let rawDetail = s.detail || s.rincian || [];
        return {
            siswa: s,
            detailUrut: window.sinkronkanDetailSiswaKeBankUjian(rawDetail, bankSoal)
        };
    });

    siswaTersinkron.forEach(function(entry, idx) {
        let s = entry.siswa;
        let d = entry.detailUrut;
        let n = parseFloat(s.nilaiAkhir);

        bodyHtml += '<tr>' +
            '<td style="font-weight:bold; color:#7f8c8d; position:sticky; left:0; background:white; z-index:2; border-right:1px solid #cbd5e1;">' + (idx + 1) + '</td>' +
            '<td style="font-weight:bold; color:#1e293b; text-align:left; position:sticky; left:40px; background:white; z-index:2; border-right:2px solid #cbd5e1;">' + s._namaSiswa + '</td>';

        pgIndices.forEach(function(origIdx) {
            let item = d[origIdx];
            let ansStr = "-";
            if (item) {
                let rawJwb = item.jawabanSiswa !== undefined ? item.jawabanSiswa : (item.jawabSiswa !== undefined ? item.jawabSiswa : item.answer);
                if (Array.isArray(rawJwb)) rawJwb = rawJwb.join(',');
                let numAns = parseInt(rawJwb, 10);
                if (!isNaN(numAns) && String(rawJwb).trim() === String(numAns)) {
                    ansStr = String.fromCharCode(65 + numAns).toLowerCase();
                } else if (rawJwb) {
                    ansStr = String(rawJwb).toLowerCase();
                }
            }
            bodyHtml += '<td style="font-size:12px; color:#334155; font-weight:bold;">' + ansStr + '</td>';
        });

        isIndices.forEach(function(origIdx) {
            let item = d[origIdx];
            let fullAns = item ? String(item.jawabanSiswa || item.jawabSiswa || item.answer || "-") : "-";
            let ansStr = fullAns.length > 12 ? (fullAns.substring(0, 12) + '...') : fullAns;
            let safeTitle = fullAns.replace(/"/g, '&quot;');
            bodyHtml += '<td style="font-size:12px; color:#4a235a; white-space:nowrap;" title="' + safeTitle + '">' + ansStr + '</td>';
        });

        bodyHtml += '<td style="font-weight:900; font-size:14px; color:' + ((!isNaN(n) && n >= 70) ? '#27ae60' : '#c0392b') + ';">' + (!isNaN(n) ? n.toFixed(0) : '-') + '</td></tr>';
    });

    bodyHtml += '<tr><td colspan="' + totalKolom + '" style="height:24px; background:#f4f6f8; border:none;"></td></tr>';
    bodyHtml += '<tr><td colspan="' + totalKolom + '" style="background:#e8f8f5; color:#16a085; font-weight:bold; font-size:14px; padding:10px;">📊 Analisis Jawaban Siswa — ' + namaPaketAsli + ' (Benar = 1, Salah = 0)</td></tr>';
    bodyHtml += barisHeaderAtas + htmlBarisKunci;

    let urutanIndeksGabungan = pgIndices.concat(isIndices);
    siswaTersinkron.forEach(function(entry, idx) {
        let s = entry.siswa;
        let d = entry.detailUrut;
        let n = parseFloat(s.nilaiAkhir);

        bodyHtml += '<tr>' +
            '<td style="font-weight:bold; color:#7f8c8d; position:sticky; left:0; background:white; z-index:2; border-right:1px solid #cbd5e1;">' + (idx + 1) + '</td>' +
            '<td style="font-weight:bold; color:#1e293b; text-align:left; position:sticky; left:40px; background:white; z-index:2; border-right:2px solid #cbd5e1;">' + s._namaSiswa + '</td>';

        urutanIndeksGabungan.forEach(function(origIdx) {
            let item = d[origIdx];
            let isBenar = 0;
            let bg = '#f8d7da', col = '#721c24';

            if (item) {
                let pDidapat = item.poinDidapat !== undefined ? item.poinDidapat : (item.poin || 0);
                if (item.isCorrect || item.benar || Number(pDidapat) > 0 || item.status === "Benar" || item.status === "Benar Sempurna") {
                    isBenar = 1;
                    bg = '#d4edda'; col = '#155724';
                }
            }
            bodyHtml += '<td style="background:' + bg + '; color:' + col + '; font-weight:bold; font-size:13px;">' + isBenar + '</td>';
        });

        bodyHtml += '<td style="font-weight:900; font-size:14px;">' + (!isNaN(n) ? n.toFixed(0) : '-') + '</td></tr>';
    });

    return {
        headHtml: tampilkanJudulPaket ? '' : (barisHeaderAtas + htmlBarisKunci),
        bodyHtml: bodyHtml
    };
};

window.renderTabelSpreadsheet = function() {
    let selKelas = document.getElementById('filter-rekap-kelas');
    let selSpr = document.getElementById('filter-spreadsheet-paket');
    let thead = document.getElementById('head-spreadsheet-nilai');
    let tbody = document.getElementById('body-spreadsheet-nilai');

    if (!selKelas || !selSpr || !thead || !tbody) return;

    let kls = selKelas.value;
    let pkt = selSpr.value;
    let rekapKls = (typeof window.ambilObjekRekapKelas === "function") ? window.ambilObjekRekapKelas(kls) : (window.adminRekapNilaiData[kls] || {});
    let semuaKeyPaket = Object.keys(rekapKls).sort();

    if (semuaKeyPaket.length === 0) {
        thead.innerHTML = '';
        tbody.innerHTML = '<tr><td style="padding:20px; color:#e67e22; font-weight:bold;">Tidak ada data ujian untuk ditampilkan.</td></tr>';
        return;
    }

    if (!pkt || pkt === "SEMUA_GABUNGAN") {
        thead.innerHTML = '';
        let gabunganBody = '';
        semuaKeyPaket.forEach(function(namaPkt, idx) {
            let paketObj = rekapKls[namaPkt] || {};
            let blok = window.bangunBlokTabelSatuPaketSpreadsheet(kls, namaPkt, paketObj, true);
            if (blok.bodyHtml) {
                if (idx > 0) {
                    gabunganBody += '<tr><td colspan="30" style="height:40px; background:#e2e8f0; border:none;"></td></tr>';
                }
                gabunganBody += blok.bodyHtml;
            }
        });
        tbody.innerHTML = gabunganBody || '<tr><td style="padding:20px; color:#e67e22; font-weight:bold;">Tidak ada data ujian untuk ditampilkan.</td></tr>';
    } else {
        let paketObj = (typeof window.ambilObjekRekapPaket === "function") ? window.ambilObjekRekapPaket(kls, pkt) : (rekapKls[pkt] || {});
        let blok = window.bangunBlokTabelSatuPaketSpreadsheet(kls, pkt, paketObj, false);
        thead.innerHTML = blok.headHtml;
        tbody.innerHTML = blok.bodyHtml || '<tr><td style="padding:20px; color:#e67e22; font-weight:bold;">Tidak ada data ujian untuk ditampilkan.</td></tr>';
    }
};

window.exportCSVSpreadsheet = function() {
    let kls = document.getElementById('filter-rekap-kelas').value;
    let pkt = document.getElementById('filter-spreadsheet-paket').value;
    let table = document.getElementById('tabel-spreadsheet-excel');
    if (!table || !kls) return;

    let csv = [];
    let rows = table.querySelectorAll('tr');
    for (let i = 0; i < rows.length; i++) {
        let row = [], cols = rows[i].querySelectorAll('td, th');
        for (let j = 0; j < cols.length; j++) {
            let data = cols[j].innerText.replace(/"/g, '""');
            row.push('"' + data + '"');
        }
        csv.push(row.join(','));
    }

    if (typeof window.bukaPreviewSpreadsheetUniversal === "function") {
        window.bukaPreviewSpreadsheetUniversal({
            title: "Spreadsheet Nilai – " + kls,
            subtitle: "Kelas " + kls + (pkt ? (" • " + pkt) : " • Semua Paket"),
            filenameBase: "Spreadsheet_Nilai_" + kls + (pkt ? "_" + pkt : "_Semua"),
            rawHtmlExcel: "<html><head><meta charset='utf-8'><style>table{border-collapse:collapse;font-family:Calibri,sans-serif;font-size:12px;}th,td{border:1px solid #000;padding:5px;text-align:center;}</style></head><body>" + table.outerHTML + "</body></html>"
        });
        return;
    }
    let csvString = csv.join('\n');
    let blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    let url = URL.createObjectURL(blob);
    let link = document.createElement("a");
    link.href = url;
    link.download = 'Spreadsheet_Nilai_' + kls + (pkt ? '_' + pkt : '_Semua') + '.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

window.clearDataSpreadsheet = function() {
    let kls = document.getElementById('filter-rekap-kelas').value;
    let pkt = document.getElementById('filter-spreadsheet-paket').value;
    if (!kls) return;

    let isSemua = (!pkt || pkt === "SEMUA_GABUNGAN");
    let safeKls = (typeof window.sanitasiKeyRekapFirebase === "function") ? window.sanitasiKeyRekapFirebase(kls) : kls;
    let safePkt = (!isSemua && typeof window.sanitasiKeyRekapFirebase === "function") ? window.sanitasiKeyRekapFirebase(pkt) : pkt;

    let msg = !isSemua ? 'Hapus SELURUH history nilai untuk ujian "' + pkt + '" di kelas ' + kls + '?' : 'PERINGATAN! Hapus TOTAL semua history nilai untuk kelas ' + kls + '?';
    if (confirm(msg)) {
        if (!isSemua) {
            if (window.adminRekapNilaiData && window.adminRekapNilaiData[kls]) {
                delete window.adminRekapNilaiData[kls][pkt];
                delete window.adminRekapNilaiData[kls][safePkt];
            }
            if (window.adminRekapNilaiData && window.adminRekapNilaiData[safeKls]) {
                delete window.adminRekapNilaiData[safeKls][pkt];
                delete window.adminRekapNilaiData[safeKls][safePkt];
            }
        } else {
            if (window.adminRekapNilaiData) {
                delete window.adminRekapNilaiData[kls];
                delete window.adminRekapNilaiData[safeKls];
            }
        }
        if (typeof window.simpanRekapNilaiPenuhKeDB === 'function') window.simpanRekapNilaiPenuhKeDB();
        window.bukaModalSpreadsheetNilai();
        window.renderRekapNilai();
        if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
    }
};

window.exportExcelRekapNilai = function() {
    let selKelas = document.getElementById('filter-rekap-kelas').value;
    let selPaket = document.getElementById('filter-rekap-paket').value;

    if (!selKelas || !selPaket) return alert("Pilih Kelas dan Spesifik 1 Paket Ujian terlebih dahulu untuk mengekspor Analisis 0-1!");

    let rekapPaket = (typeof window.ambilObjekRekapPaket === "function")
        ? window.ambilObjekRekapPaket(selKelas, selPaket)
        : (window.adminRekapNilaiData[selKelas] ? window.adminRekapNilaiData[selKelas][selPaket] : {});
    let siswaArr = Object.keys(rekapPaket || {}).map(function(k) {
        let item = Object.assign({}, rekapPaket[k]);
        if (!item.namaAsli) item.namaAsli = k;
        return item;
    });

    if (siswaArr.length === 0) return alert("Tidak ada data nilai untuk diekspor!");

    let namaPaketAsli = (siswaArr[0] && siswaArr[0].paketAsli) ? siswaArr[0].paketAsli : selPaket;
    let bankPaket = (window.adminBankUjianData && (window.adminBankUjianData[selPaket] || window.adminBankUjianData[namaPaketAsli])) || {};
    let bankSoal = Array.isArray(bankPaket.soal) ? bankPaket.soal : [];
    if (bankSoal.length === 0 && siswaArr.length > 0) {
        let refD = siswaArr[0].detail || siswaArr[0].rincian || [];
        bankSoal = refD.slice().sort(function(a, b) { return (Number(a.nomor) || 0) - (Number(b.nomor) || 0); }).map(function(x) {
            return { question: x.soal || '', type: x.tipe || x.type || 'PG', correct: x.kunci || [] };
        });
    }

    let pgIndices = [], isIndices = [], kunciPG = [], kunciIS = [];
    bankSoal.forEach(function(q, idx) {
        let t = (q.type || q.tipe || 'PG').toUpperCase();
        let isPG = (t === 'PG' || t === 'PGK' || t === 'MC');
        let rawK = q.correct || q.kunci || [];
        if (!Array.isArray(rawK)) rawK = [rawK];
        let teksK = rawK.filter(Boolean).join(', ') || '-';
        if (isPG) { pgIndices.push(idx); kunciPG.push(teksK.toLowerCase()); }
        else { isIndices.push(idx); kunciIS.push(teksK); }
    });

    let pgCount = pgIndices.length;
    let isCount = isIndices.length;
    let totalSoal = pgCount + isCount;
    let colspanJawaban = Math.max(1, totalSoal);
    let topColspan = 2 + colspanJawaban + 1;
    let urutanIndeksGabungan = pgIndices.concat(isIndices);

    let html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">';
    html += '<head><meta charset="utf-8"><style>' +
        'table { border-collapse: collapse; font-family: Calibri, sans-serif; font-size: 12px; }' +
        'th, td { border: 1px solid #000000; padding: 6px; text-align: center; vertical-align: middle; }' +
        '.text-left { text-align: left; }' +
        '.bg-header { background-color: #f2f2f2; font-weight: bold; text-align: center; }' +
        '.bg-title { font-size: 16px; font-weight: bold; border: none; text-align: center; }' +
        '.no-border { border: none; }' +
    '</style></head><body>';

    html += '<table>';
    html += '<tr><td colspan="' + topColspan + '" class="bg-title">Rekapitulasi Ujian Siswa</td></tr>';
    html += '<tr><td colspan="' + topColspan + '" class="no-border"></td></tr>';
    html += '<tr><td colspan="2" class="text-left bg-header">Kelas: ' + selKelas + '</td><td colspan="' + colspanJawaban + '" class="bg-header">Ujian: ' + namaPaketAsli + '</td><td class="bg-header">Total: ' + totalSoal + ' Soal</td></tr>';
    html += '<tr><td colspan="' + topColspan + '" class="no-border"></td></tr>';

    html += '<tr><td rowspan="2" class="bg-header" style="width:40px;">No</td><td rowspan="2" class="bg-header text-left" style="width:200px;">Nama Siswa</td>';
    if (pgCount > 0) html += '<td colspan="' + pgCount + '" class="bg-header">Pilihan Ganda / PGK</td>';
    if (isCount > 0) html += '<td colspan="' + isCount + '" class="bg-header">Isian / Essay</td>';
    html += '<td rowspan="2" class="bg-header" style="width:80px;">Nilai Akhir</td></tr><tr>';

    for (let i = 1; i <= pgCount; i++) html += '<td class="bg-header">' + i + '</td>';
    for (let i = 1; i <= isCount; i++) html += '<td class="bg-header">' + i + '</td>';
    html += '</tr>';

    html += '<tr><td class="bg-header">🔑</td><td class="bg-header text-left">KUNCI JAWABAN</td>';
    kunciPG.forEach(function(k) { html += '<td class="bg-header" style="color:#d35400;">' + k + '</td>'; });
    kunciIS.forEach(function(k) { html += '<td class="bg-header" style="color:#d35400;">' + k + '</td>'; });
    html += '<td class="bg-header">100</td></tr>';

    siswaArr.sort(function(a, b) { return String(a.namaAsli || '').localeCompare(String(b.namaAsli || '')); });
    let siswaTersinkron = siswaArr.map(function(s) {
        return {
            siswa: s,
            detailUrut: window.sinkronkanDetailSiswaKeBankUjian(s.detail || s.rincian || [], bankSoal)
        };
    });

    siswaTersinkron.forEach(function(entry, idx) {
        let s = entry.siswa;
        let d = entry.detailUrut;
        let n = parseFloat(s.nilaiAkhir);
        html += '<tr><td>' + (idx + 1) + '</td><td class="text-left">' + s.namaAsli + '</td>';
        urutanIndeksGabungan.forEach(function(origIdx) {
            let itemJwb = d[origIdx];
            let ansStr = itemJwb ? (itemJwb.jawabSiswa !== undefined ? itemJwb.jawabSiswa : (itemJwb.jawabanSiswa || '-')) : '-';
            if (Array.isArray(ansStr)) ansStr = ansStr.join(',');
            html += '<td>' + String(ansStr).toLowerCase() + '</td>';
        });
        html += '<td style="font-weight:bold;">' + (!isNaN(n) ? n.toFixed(1) : '-') + '</td></tr>';
    });
    html += '</table><br><br>';

    html += '<table>';
    html += '<tr><td colspan="' + topColspan + '" class="no-border" style="font-size:14px; font-weight:bold; text-align:center;">Analisis Jawaban Siswa (Skala 0 - 1)</td></tr>';
    html += '<tr><td rowspan="2" class="bg-header" style="width:40px;">No</td><td rowspan="2" class="bg-header text-left" style="width:200px;">Nama Siswa</td>';
    if (pgCount > 0) html += '<td colspan="' + pgCount + '" class="bg-header">Pilihan Ganda / PGK</td>';
    if (isCount > 0) html += '<td colspan="' + isCount + '" class="bg-header">Isian / Essay</td>';
    html += '<td rowspan="2" class="bg-header" style="width:80px;">Nilai Akhir</td></tr><tr>';

    for (let i = 1; i <= pgCount; i++) html += '<td class="bg-header">' + i + '</td>';
    for (let i = 1; i <= isCount; i++) html += '<td class="bg-header">' + i + '</td>';
    html += '</tr>';

    siswaTersinkron.forEach(function(entry, idx) {
        let s = entry.siswa;
        let d = entry.detailUrut;
        let n = parseFloat(s.nilaiAkhir);
        html += '<tr><td>' + (idx + 1) + '</td><td class="text-left">' + s.namaAsli + '</td>';
        urutanIndeksGabungan.forEach(function(origIdx) {
            let item = d[origIdx];
            let isBenar = 0;
            if (item) {
                let pDidapat = item.poinDidapat !== undefined ? item.poinDidapat : (item.poin || 0);
                if (item.status === "Benar" || item.status === "Benar Sempurna" || item.isCorrect || Number(pDidapat) > 0) isBenar = 1;
            }
            html += '<td style="font-weight:bold; color:' + (isBenar ? '#155724' : '#721c24') + ';">' + isBenar + '</td>';
        });
        html += '<td style="font-weight:bold;">' + (!isNaN(n) ? n.toFixed(1) : '-') + '</td></tr>';
    });
    html += '</table></body></html>';

    if (typeof window.bukaPreviewSpreadsheetUniversal === "function") {
        window.bukaPreviewSpreadsheetUniversal({
            title: "Analisis Rekap (0-1) – " + namaPaketAsli,
            subtitle: "Kelas " + selKelas + " • " + namaPaketAsli,
            filenameBase: "Analisis_01_Ujian_" + selKelas + "_" + namaPaketAsli.replace(/\s+/g, "_"),
            rawHtmlExcel: html
        });
        return;
    }

    let blob = new Blob([html], { type: 'application/vnd.ms-excel' });
    let url = URL.createObjectURL(blob);
    let link = document.createElement("a");
    link.href = url;
    link.download = 'Analisis_01_Ujian_' + selKelas + '_' + namaPaketAsli.replace(/\s+/g, '_') + '.xls';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
window.hapusSemuaNilaiKelasUjian = function() {
    let elKelas = document.getElementById('filter-rekap-kelas');
    let elPaket = document.getElementById('filter-rekap-paket');
    let selKelas = elKelas ? elKelas.value : '';
    let selPaket = elPaket ? elPaket.value : '';

    if (!selKelas || !selPaket) {
        return alert("⚠️ Pilih Kelas dan Nama Ujian terlebih dahulu untuk menghapus datanya!");
    }

    let pesanKonfirmasi = 'PERINGATAN BAHAYA!\n\nYakin ingin MENGHAPUS SEMUA DATA NILAI ujian "' + selPaket + '" untuk seluruh siswa di kelas "' + selKelas + '"?\n\nData yang dihapus akan hilang permanen dan seluruh status siswa akan kembali menjadi "Belum Ujian"!';

    let eksekusiHapusSemua = function() {
        let safeKelas1 = window.sanitasiKeyRekapFirebase(selKelas);
        let safePaket1 = window.sanitasiKeyRekapFirebase(selPaket);
        let safeKelas2 = String(selKelas).trim().replace(/[.#\[\]\/]/g, "_");
        let safePaket2 = String(selPaket).trim().replace(/[.#\[\]\/]/g, "_");

        let kandidatKelas = Array.from(new Set([selKelas, safeKelas1, safeKelas2])).filter(Boolean);
        let kandidatPaket = Array.from(new Set([selPaket, safePaket1, safePaket2])).filter(Boolean);

        // Lacak semua variasi kunci kelas & paket yang cocok di memori lokal
        if (window.adminRekapNilaiData) {
            Object.keys(window.adminRekapNilaiData).forEach(function(kKey) {
                if (kKey.toLowerCase() === selKelas.toLowerCase() || window.sanitasiKeyRekapFirebase(kKey).toLowerCase() === safeKelas1.toLowerCase()) {
                    if (!kandidatKelas.includes(kKey)) kandidatKelas.push(kKey);
                    let objKls = window.adminRekapNilaiData[kKey] || {};
                    Object.keys(objKls).forEach(function(pKey) {
                        let sampel = Object.values(objKls[pKey] || {})[0];
                        let pktAsli = (sampel && sampel.paketAsli) ? String(sampel.paketAsli) : '';
                        if (
                            pKey.toLowerCase() === selPaket.toLowerCase() ||
                            window.sanitasiKeyRekapFirebase(pKey).toLowerCase() === safePaket1.toLowerCase() ||
                            pktAsli.toLowerCase() === selPaket.toLowerCase()
                        ) {
                            if (!kandidatPaket.includes(pKey)) kandidatPaket.push(pKey);
                        }
                    });
                }
            });

            // Hapus dari memori lokal
            kandidatKelas.forEach(function(kKey) {
                if (window.adminRekapNilaiData[kKey]) {
                    kandidatPaket.forEach(function(pKey) {
                        delete window.adminRekapNilaiData[kKey][pKey];
                    });
                }
            });
        }

        // Bersihkan juga riwayat kelas tersebut di Live Monitor agar siswa bisa ujian ulang
        if (window.adminLiveMonitorData) {
            kandidatPaket.forEach(function(pKey) {
                if (window.adminLiveMonitorData[pKey]) {
                    kandidatKelas.forEach(function(kKey) {
                        delete window.adminLiveMonitorData[pKey][kKey];
                    });
                }
            });
        }
        if (typeof window.hapusDataLiveMonitorDiDB === "function") {
            window.hapusDataLiveMonitorDiDB(safePaket1, safeKelas1, null);
        }

        let btn = document.getElementById('btn-hapus-semua-rekap');
        let oldTxt = btn ? btn.innerHTML : '🗑️ Hapus Data Ujian Ini';
        if (btn) {
            btn.innerHTML = "⏳ Menghapus...";
            btn.disabled = true;
        }

        let selesaiHapusUI = function() {
            if (btn) {
                btn.innerHTML = oldTxt;
                btn.disabled = false;
            }
            if (elPaket) elPaket.value = "";
            window.ubahKelasRekapNilai(true);
            if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
            if (typeof window.renderRemedialTabAdmin === "function") window.renderRemedialTabAdmin();
            alert('✅ Seluruh data nilai ujian "' + selPaket + '" di kelas "' + selKelas + '" berhasil dihapus!');
        };

        // Hapus permanen dari Firebase Database melalui REST API
        if (typeof window.kirimNilaiUjianAmanKeDB === "function") {
            let pathsToDelete = [];
            kandidatKelas.forEach(function(kKey) {
                let sK = window.sanitasiKeyRekapFirebase(kKey);
                kandidatPaket.forEach(function(pKey) {
                    let sP = window.sanitasiKeyRekapFirebase(pKey);
                    if (sK && sP) {
                        let p = 'admin_rekap_nilai/' + sK + '/' + sP;
                        if (!pathsToDelete.includes(p)) pathsToDelete.push(p);
                    }
                });
            });
            if (pathsToDelete.length === 0) {
                pathsToDelete.push('admin_rekap_nilai/' + safeKelas1 + '/' + safePaket1);
            }

            let sisa = pathsToDelete.length;
            pathsToDelete.forEach(function(pathItem) {
                window.kirimNilaiUjianAmanKeDB(pathItem, null, function() {
                    sisa--;
                    if (sisa <= 0) selesaiHapusUI();
                }, function() {
                    sisa--;
                    if (sisa <= 0) selesaiHapusUI();
                });
            });
        } else {
            selesaiHapusUI();
        }
    };

    if (typeof window.tampilkanCustomDialog === "function") {
        window.tampilkanCustomDialog("confirm", pesanKonfirmasi, null, function(isYes) {
            if (isYes) eksekusiHapusSemua();
        });
    } else if (confirm(pesanKonfirmasi)) {
        eksekusiHapusSemua();
    }
};

window.hapusNilaiSiswaTunggal = function(kelas, paket, nama) {
    let pesanKonfirmasi = 'PERINGATAN!\n\nYakin ingin MENGHAPUS SELURUH data dan riwayat ujian "' + paket + '" untuk siswa "' + nama + '"?\nData yang dihapus tidak dapat dikembalikan, dan status siswa akan berubah kembali menjadi "Belum Ujian".';

    let eksekusiHapusTunggal = function() {
        let safeKelas = window.sanitasiKeyRekapFirebase(kelas);
        let safePaket = window.sanitasiKeyRekapFirebase(paket);
        let safeNama = window.sanitasiKeyRekapFirebase(nama);
        let safeKelas2 = String(kelas).trim().replace(/[.#\[\]\/]/g, "_");
        let safePaket2 = String(paket).trim().replace(/[.#\[\]\/]/g, "_");
        let safeNama2 = String(nama).trim().replace(/[.#\[\]\/]/g, "_");

        // Hapus dari data memori lokal secara sinkron
        [kelas, safeKelas, safeKelas2].forEach(function(kKey) {
            if (window.adminRekapNilaiData && window.adminRekapNilaiData[kKey]) {
                [paket, safePaket, safePaket2].forEach(function(pKey) {
                    if (window.adminRekapNilaiData[kKey][pKey]) {
                        delete window.adminRekapNilaiData[kKey][pKey][nama];
                        delete window.adminRekapNilaiData[kKey][pKey][safeNama];
                        delete window.adminRekapNilaiData[kKey][pKey][safeNama2];
                    }
                });
            }
        });

        // Reset juga status siswa tersebut di Live Monitor agar bisa masuk ujian lagi
        [paket, safePaket, safePaket2].forEach(function(pKey) {
            if (window.adminLiveMonitorData && window.adminLiveMonitorData[pKey]) {
                [kelas, safeKelas, safeKelas2].forEach(function(kKey) {
                    if (window.adminLiveMonitorData[pKey][kKey]) {
                        delete window.adminLiveMonitorData[pKey][kKey][nama];
                        delete window.adminLiveMonitorData[pKey][kKey][safeNama];
                    }
                });
            }
        });
        if (typeof window.hapusDataLiveMonitorDiDB === "function") {
            window.hapusDataLiveMonitorDiDB(safePaket, safeKelas, safeNama);
        }

        // Hapus permanen dari Firebase Database melalui REST API
        let pathItem = 'admin_rekap_nilai/' + safeKelas + '/' + safePaket + '/' + safeNama;
        if (typeof window.kirimNilaiUjianAmanKeDB === "function") {
            window.kirimNilaiUjianAmanKeDB(pathItem, null, function() {
                window.renderRekapNilai();
                if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
                if (typeof window.renderRemedialTabAdmin === "function") window.renderRemedialTabAdmin();
            });
        } else {
            window.renderRekapNilai();
        }
    };

    if (typeof window.tampilkanCustomDialog === "function") {
        window.tampilkanCustomDialog("confirm", pesanKonfirmasi, null, function(isYes) {
            if (isYes) eksekusiHapusTunggal();
        });
    } else if (confirm(pesanKonfirmasi)) {
        eksekusiHapusTunggal();
    }
};
window.simpanNilaiManual = function(kelas, paket, nama, nilaiRaw, inputId) {
    let nilai = parseFloat(nilaiRaw);
    if (isNaN(nilai) || nilai < 0 || nilai > 100) {
        alert("Masukkan angka yang valid antara 0 - 100.");
        document.getElementById(inputId).value = "";
        return;
    }

    if (!confirm("Simpan nilai akhir " + nilai + " untuk " + nama + "?")) {
        document.getElementById(inputId).value = "";
        return;
    }

    let safeKelas = window.sanitasiKeyRekapFirebase(kelas);
    let safePaket = window.sanitasiKeyRekapFirebase(paket);
    let safeNama = window.sanitasiKeyRekapFirebase(nama);

    let rekapPaket = (typeof window.ambilObjekRekapPaket === "function") ? window.ambilObjekRekapPaket(kelas, paket) : {};
    let sampel = Object.values(rekapPaket || {})[0];
    let paketAsliLabel = (sampel && sampel.paketAsli) ? sampel.paketAsli : paket;

    let payload = {
        namaAsli: nama,
        kelasAsli: kelas,
        paketAsli: paketAsliLabel,
        nilaiAkhir: nilai,
        waktuKumpul: new Date().toISOString(),
        detail: [],
        pelanggaran: 0,
        sudahDikoreksi: true
    };

    let pathDB = 'admin_rekap_nilai/' + safeKelas + '/' + safePaket + '/' + safeNama;

    if (typeof window.kirimNilaiUjianAmanKeDB === "function") {
        window.kirimNilaiUjianAmanKeDB(pathDB, payload, function() {
            if (!window.adminRekapNilaiData[safeKelas]) window.adminRekapNilaiData[safeKelas] = {};
            if (!window.adminRekapNilaiData[safeKelas][safePaket]) window.adminRekapNilaiData[safeKelas][safePaket] = {};
            window.adminRekapNilaiData[safeKelas][safePaket][safeNama] = payload;

            window.renderRekapNilai();
            if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
            if (typeof window.renderRemedialTabAdmin === "function") window.renderRemedialTabAdmin();
        }, function(err) {
            alert("❌ Gagal menyimpan nilai: " + err.message);
        });
    }
};

window._ljkPreviewPhotoMap = window._ljkPreviewPhotoMap || {};

// Tetap dipertahankan untuk pengecekan otomatis saat edit manual Isian di Modal Koreksi
window.hitungJarakLevenshtein = function(a, b) {
    let s1 = String(a || '').toLowerCase();
    let s2 = String(b || '').toLowerCase();
    let m = s1.length, n = s2.length;
    if (m === 0) return n;
    if (n === 0) return m;
    let dp = new Array(n + 1);
    for (let j = 0; j <= n; j++) dp[j] = j;
    for (let i = 1; i <= m; i++) {
        let prev = dp[0];
        dp[0] = i;
        for (let j = 1; j <= n; j++) {
            let temp = dp[j];
            let cost = (s1[i - 1] === s2[j - 1]) ? 0 : 1;
            dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
            prev = temp;
        }
    }
    return dp[n];
};

window.cocokkanJawabanIsianLJK = function(ansSiswa, kunciArr) {
    let bersih = String(ansSiswa || '').trim().toLowerCase();
    if (!bersih || bersih === '-') return false;
    let listKunci = (Array.isArray(kunciArr) ? kunciArr : [kunciArr]).map(function(k) {
        return String(k || '').trim().toLowerCase();
    }).filter(Boolean);
    if (listKunci.length === 0) return false;

    let bagianSiswa = bersih.split(/[\/,;]+/).map(function(s) { return s.trim(); }).filter(Boolean);
    if (bagianSiswa.indexOf(bersih) === -1) bagianSiswa.push(bersih);

    for (let i = 0; i < bagianSiswa.length; i++) {
        let seg = bagianSiswa[i];
        let segAlnum = seg.replace(/[^a-z0-9]/g, '');
        for (let j = 0; j < listKunci.length; j++) {
            let k = listKunci[j];
            let kAlnum = k.replace(/[^a-z0-9]/g, '');
            if (!kAlnum) continue;
            if (seg === k || segAlnum === kAlnum) return true;
            if (kAlnum.length >= 4 && segAlnum.indexOf(kAlnum) !== -1) return true;

            let maxTypo = kAlnum.length >= 11 ? 2 : (kAlnum.length >= 6 ? 1 : 0);
            if (maxTypo > 0 && Math.abs(segAlnum.length - kAlnum.length) <= maxTypo) {
                if (window.hitungJarakLevenshtein(segAlnum, kAlnum) <= maxTypo) return true;
            }
        }
    }
    return false;
};

/* =========================================================================
   MESIN SCANNER OMR LOKAL AUTO-DETECT (LJK 1: PG 1-40 & LJK 2: PG 1-80)
   - Mendukung deteksi otomatis 1 tabel (LJK 1) & 2 tabel kiri-kanan (LJK 2)
   - Jumlah PG (1-80) & Jumlah Isian (0-40) dapat ditetapkan & diisi sendiri
   ========================================================================= */
window._omrState = {
    kelas: '',
    paket: '',
    nama: '',
    jenisLjk: 'ljk1',
    soalArr: [],
    basePgItems: [],
    baseIsItems: [],
    pgItems: [],
    isItems: [],
    jumlahPgAktif: 40,
    jumlahIsianAktif: 0,
    bobot: {},
    baseCanvas: null,
    cornersLeft: null,
    cornersRight: null,
    snappedColLeft: null,
    snappedRowLeft: null,
    snappedColRight: null,
    snappedRowRight: null,
    autoDetected: false,
    manualEditMode: false,
    modeBarisLjk: 'auto',
    rowsPerCol: 40,
    sensitivitas: 3,
    detectedAns: {},
    customPgKeys: {},
    manualIsianData: {},
    dragTarget: null
};

window._OMR_PG_COL_FRAC = [0.0, 0.155, 0.324, 0.493, 0.662, 0.831, 1.0];
window.hitungBarisTabelOMR = function() {
    let st = window._omrState;
    let maxPerCol = Math.max(5, Math.min(50, Number(st.rowsPerCol) || 40));
    let jmlPg = Math.max(1, Number(st.jumlahPgAktif) || 1);

    if (st.modeBarisLjk === 'fixed') {
        return {
            rowsLeft: maxPerCol,
            rowsRight: (st.jenisLjk === 'ljk2') ? maxPerCol : 0
        };
    }

    if (st.jenisLjk === 'ljk2') {
        let rLeft = Math.min(maxPerCol, jmlPg);
        let rRight = Math.max(0, Math.min(maxPerCol, jmlPg - maxPerCol));
        return { rowsLeft: rLeft, rowsRight: rRight };
    }
    return { rowsLeft: Math.min(maxPerCol, jmlPg), rowsRight: 0 };
};

window.ambilPaketDanKunciRekapOMR = function(kelas, paket) {
    let safePkt = window.sanitasiKeyRekapFirebase(paket);
    let bankMap = window.adminBankUjianData || {};
    let paketData = bankMap[paket] || bankMap[safePkt] || null;

    if (!paketData) {
        let targetLow = String(paket || '').trim().toLowerCase();
        let safeLow = safePkt.toLowerCase();
        let foundKey = Object.keys(bankMap).find(function(k) {
            return k.trim().toLowerCase() === targetLow || window.sanitasiKeyRekapFirebase(k).toLowerCase() === safeLow;
        });
        if (foundKey) paketData = bankMap[foundKey];
    }

    if (!paketData || !paketData.soal || paketData.soal.length === 0) {
        let rekapPaket = window.ambilObjekRekapPaket(kelas, paket);
        let siswaList = Object.values(rekapPaket || {});
        let refDetail = [];
        let paketAsliRef = '';

        for (let i = 0; i < siswaList.length; i++) {
            let s = siswaList[i];
            if (!s) continue;
            if (!paketAsliRef && s.paketAsli) paketAsliRef = s.paketAsli;
            let det = Array.isArray(s.detail) ? s.detail : (Array.isArray(s.rincian) ? s.rincian : []);
            if (det.length > refDetail.length) refDetail = det;
        }

        if (paketAsliRef && bankMap[paketAsliRef] && bankMap[paketAsliRef].soal) {
            paketData = bankMap[paketAsliRef];
        } else if (refDetail.length > 0) {
            let urut = refDetail.slice().sort(function(a, b) {
                return (Number(a.nomor) || 0) - (Number(b.nomor) || 0);
            });
            let bobotRef = { PG: 0, PGK: 0, IS: 0, Essay: 0 };
            let soalRef = urut.map(function(item, idx) {
                let tRaw = String(item.tipe || item.type || 'PG').toUpperCase();
                let tNorm = (tRaw === 'PGK') ? 'PGK' : ((tRaw === 'IS' || tRaw === 'ISIAN' || tRaw === 'SHORT_ANSWER') ? 'IS' : ((tRaw === 'ESSAY' || tRaw === 'ESAI') ? 'Essay' : 'PG'));
                if (Number(item.maxPoin) > 0 && !bobotRef[tNorm]) bobotRef[tNorm] = Number(item.maxPoin);
                return {
                    originalIndex: idx,
                    question: item.soal || ('Soal ' + (idx + 1)),
                    type: tNorm,
                    options: ['A', 'B', 'C', 'D', 'E'].map(function(l) { return { label: l, text: '' }; }),
                    correct: Array.isArray(item.kunci) ? item.kunci : [item.kunci || ''],
                    explanation: item.pembahasan || ''
                };
            });
            paketData = { soal: soalRef, bobot: bobotRef };
        }
    }

    if (!paketData || !paketData.soal) return null;

    let soalArr = window.normalisasiSoalUjianCBT(paketData.soal);
    let bobot = window.hitungBobotIdealUjian(paketData, soalArr);
    let hurufValid = ['A', 'B', 'C', 'D', 'E'];
    let pgItemsRaw = [];
    let isItemsRaw = [];

    soalArr.forEach(function(q, idx) {
        if (q.type === 'PG' || q.type === 'PGK') {
            let kunciValid = window.normalisasiKunciPGK(q.correct, q.options).filter(function(k) {
                return hurufValid.indexOf(String(k || '').toUpperCase().trim()) !== -1;
            });
            pgItemsRaw.push({
                soalIdx: idx,
                nomorPG: pgItemsRaw.length + 1,
                nomorAsli: idx + 1,
                type: q.type,
                question: q.question || '',
                kunci: kunciValid,
                maxPoin: bobot[q.type] || 0,
                isCustom: false
            });
        } else {
            isItemsRaw.push({
                soalIdx: idx,
                nomorIS: isItemsRaw.length + 1,
                nomorAsli: idx + 1,
                type: q.type,
                question: q.question || '',
                kunci: Array.isArray(q.correct) ? q.correct : [q.correct || ''],
                maxPoin: bobot[q.type] || 0,
                isCustom: false
            });
        }
    });

    let lastKeyedIdx = -1;
    for (let i = pgItemsRaw.length - 1; i >= 0; i--) {
        if (pgItemsRaw[i].kunci && pgItemsRaw[i].kunci.length > 0) {
            lastKeyedIdx = i;
            break;
        }
    }
    let pgItems = (lastKeyedIdx >= 0) ? pgItemsRaw.slice(0, lastKeyedIdx + 1) : pgItemsRaw;

    return { soalArr: soalArr, pgItems: pgItems, isItems: isItemsRaw, bobot: bobot };
};

window.sesuaikanDaftarItemAktifOMR = function() {
    let st = window._omrState;
    let rowsPerCol = Math.max(5, Math.min(50, Number(st.rowsPerCol) || 40));
    let maxPg = (st.jenisLjk === 'ljk2') ? (rowsPerCol * 2) : rowsPerCol;
    let targetPg = Math.max(1, Math.min(maxPg, Number(st.jumlahPgAktif) || 1));
    let targetIs = Math.max(0, Math.min(40, Number(st.jumlahIsianAktif) || 0));

    st.rowsPerCol = rowsPerCol;
    st.jumlahPgAktif = targetPg;
    st.jumlahIsianAktif = targetIs;

    let defBobotPG = (st.bobot && Number(st.bobot.PG) > 0) ? Number(st.bobot.PG) : (100 / Math.max(1, targetPg + targetIs));
    let defBobotIS = (st.bobot && Number(st.bobot.IS) > 0) ? Number(st.bobot.IS) : (100 / Math.max(1, targetPg + targetIs));

    let nextPg = [];
    for (let i = 0; i < targetPg; i++) {
        let src = st.basePgItems[i];
        let customK = st.customPgKeys[i];
        if (src) {
            let kList = (customK && customK !== '') ? [customK] : (src.kunci || []);
            nextPg.push(Object.assign({}, src, { nomorPG: i + 1, kunci: kList }));
        } else {
            nextPg.push({
                soalIdx: -1,
                nomorPG: i + 1,
                nomorAsli: i + 1,
                type: 'PG',
                question: 'Soal PG Tambahan No. ' + (i + 1),
                kunci: (customK && customK !== '' && customK !== '-') ? [customK] : [],
                maxPoin: defBobotPG,
                isCustom: true
            });
        }
    }
    st.pgItems = nextPg;

    let nextIs = [];
    for (let j = 0; j < targetIs; j++) {
        let srcIs = st.baseIsItems[j];
        if (srcIs) {
            nextIs.push(Object.assign({}, srcIs, { nomorIS: j + 1 }));
        } else {
            nextIs.push({
                soalIdx: -1,
                nomorIS: j + 1,
                nomorAsli: targetPg + j + 1,
                type: 'IS',
                question: 'Isian Tambahan No. ' + (j + 1),
                kunci: [],
                maxPoin: defBobotIS,
                isCustom: true
            });
        }
    }
    st.isItems = nextIs;
};

window.pastikanModalScannerOMRAda = function() {
    let modal = document.getElementById('modal-scanner-omr');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'modal-scanner-omr';
    modal.className = 'modal-overlay';
    modal.onclick = function(e) {
        if (e.target === modal) window.tutupModal('modal-scanner-omr');
    };

    modal.innerHTML =
        '<div class="modal-box omr-modal-box">' +
            '<div class="modal-header omr-modal-header">' +
                '<div>' +
                    '<h3 style="margin:0;">📷 Scanner Foto LJK (Versi 1 &amp; Versi 2)</h3>' +
                    '<div id="omr-subtitle-paket" class="omr-subtitle">Kunci otomatis mengikuti paket Rekap Nilai yang sedang dipilih</div>' +
                '</div>' +
                '<button type="button" class="close-btn" onclick="window.tutupModal(\'modal-scanner-omr\')">✕</button>' +
            '</div>' +
            '<div class="modal-body omr-modal-body">' +
                '<div class="omr-toolbar" style="gap:8px;">' +
                    '<div class="omr-tool-group" style="flex-wrap:wrap;">' +
                        '<label for="omr-select-siswa">👤 Siswa:</label>' +
                        '<select id="omr-select-siswa" class="input-box omr-input-sm" style="min-width:175px;" onchange="window.ubahSiswaScannerOMR(this.value)"></select>' +
                        '<label for="omr-select-jenis-ljk">📑 LJK:</label>' +
                        '<select id="omr-select-jenis-ljk" class="input-box omr-input-sm" style="min-width:195px; font-weight:700;" onchange="window.ubahJenisLjkScannerOMR(this.value)">' +
                            '<option value="ljk1">LJK 1 (PG 1–40 + Isian)</option>' +
                            '<option value="ljk2">LJK 2 (PG 1–80: Kiri &amp; Kanan)</option>' +
                        '</select>' +
                        '<button type="button" class="aws-quick-btn is-primary" onclick="document.getElementById(\'input-file-ljk\').click()">📁 Pilih Foto</button>' +
                    '</div>' +
                    '<div class="omr-tool-group" style="flex-wrap:wrap;">' +
                        '<label for="omr-input-jml-pg" title="Jumlah soal PG yang dibaca dari foto">Jml PG:</label>' +
                        '<input type="number" id="omr-input-jml-pg" class="input-box omr-input-sm" style="width:56px; text-align:center; font-weight:800;" min="1" max="80" value="40" onchange="window.ubahPengaturanOMR()">' +
                        '<label for="omr-input-jml-isian" title="Tetapkan jumlah soal Isian untuk diisi sendiri di panel kanan">Jml Isian:</label>' +
                        '<input type="number" id="omr-input-jml-isian" class="input-box omr-input-sm" style="width:56px; text-align:center; font-weight:800;" min="0" max="40" value="0" onchange="window.ubahPengaturanOMR()">' +
                        '<label for="omr-select-mode-baris" title="Otomatis mengikuti jumlah soal cetak, atau Tetap 40 untuk LJK lama">Baris Cetak:</label>' +
                        '<select id="omr-select-mode-baris" class="input-box omr-input-sm" style="width:auto; font-weight:700;" onchange="window.ubahPengaturanOMR()">' +
                            '<option value="auto" selected>Otomatis (Sesuai Soal)</option>' +
                            '<option value="fixed">Tetap 40 Baris (LJK Lama)</option>' +
                        '</select>' +
                        '<input type="hidden" id="omr-input-rows" value="40">' +
                        '<label for="omr-input-sens">Sens:</label>' +
                        '<input type="range" id="omr-input-sens" min="1" max="5" step="1" value="3" style="width:72px; accent-color:#2370A1;" oninput="window.ubahPengaturanOMR()">' +
                        '<button type="button" class="aws-quick-btn" onclick="window.putarFotoOMR()" title="Putar Foto 90 Derajat">🔄 Putar</button>' +
                        '<button type="button" id="btn-omr-toggle-manual" class="aws-quick-btn" onclick="window.toggleModeSudutManualOMR()" title="Geser titik sudut manual jika perlu">🔧 Sudut</button>' +
                    '</div>' +
                '</div>' +

                '<div class="omr-split-grid">' +
                    '<div class="omr-canvas-pane">' +
                        '<div id="omr-canvas-hint" class="omr-canvas-hint">✨ Unggah foto LJK — mesin otomatis mendeteksi tabel <b>PILIHAN GANDA</b> sesuai versi LJK yang dipilih.</div>' +
                        '<div id="omr-canvas-stage" class="omr-canvas-stage">' +
                            '<div id="omr-empty-photo" class="omr-empty-photo">' +
                                '<div style="font-size:40px; margin-bottom:8px;">📷</div>' +
                                '<strong>Belum ada foto lembar jawaban</strong>' +
                                '<p>Pilih versi LJK (<b>LJK 1</b> untuk PG 1–40 + Isian, atau <b>LJK 2</b> untuk PG 1–80 Kiri &amp; Kanan), lalu unggah foto.</p>' +
                                '<button type="button" class="aws-quick-btn is-primary" onclick="document.getElementById(\'input-file-ljk\').click()">📁 Pilih Foto LJK</button>' +
                            '</div>' +
                            '<canvas id="omr-photo-canvas" class="omr-photo-canvas" style="display:none;"></canvas>' +
                        '</div>' +
                    '</div>' +

                    '<div class="omr-result-pane">' +
                        '<div class="omr-score-summary">' +
                            '<div class="omr-stat-card"><span>PG Terbaca</span><b id="omr-stat-terbaca">0/0</b></div>' +
                            '<div class="omr-stat-card is-ok"><span>Benar</span><b id="omr-stat-benar">0</b></div>' +
                            '<div class="omr-stat-card is-err"><span>Salah</span><b id="omr-stat-salah">0</b></div>' +
                            '<div class="omr-stat-card is-score"><span id="omr-stat-skor-lbl">Skor</span><b id="omr-stat-skor">0</b></div>' +
                        '</div>' +
                        '<div id="omr-result-list" class="omr-result-list"></div>' +
                        '<div class="omr-result-footer">' +
                            '<button type="button" class="aws-quick-btn" onclick="window.resetSudutOMR()">🔍 Deteksi Ulang</button>' +
                            '<button type="button" id="btn-simpan-omr-rekap" class="aws-quick-btn is-primary" style="flex:1; justify-content:center;" onclick="window.simpanHasilOMRKeRekap()">💾 Simpan ke Rekap Nilai</button>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</div>' +
        '</div>';

    document.body.appendChild(modal);
    window.pasangEventDragSudutOMR();
    return modal;
};

window.perbaruiInfoBatasBacaOMR = function() {
    let st = window._omrState;
    let subEl = document.getElementById('omr-subtitle-paket');
    let hintEl = document.getElementById('omr-canvas-hint');
    let btnMan = document.getElementById('btn-omr-toggle-manual');
    let jmlPg = st.pgItems ? st.pgItems.length : 0;
    let jmlIs = st.isItems ? st.isItems.length : 0;
    let isLjk2 = (st.jenisLjk === 'ljk2');
    let labelVersi = isLjk2 ? 'LJK 2 (PG Kiri 1–' + st.rowsPerCol + ' & Kanan ' + (st.rowsPerCol + 1) + '–' + (st.rowsPerCol * 2) + ')' : 'LJK 1 (PG 1–' + st.rowsPerCol + ' + Isian)';

    if (subEl) {
        subEl.innerText = '🏫 ' + st.kelas + ' • 📝 ' + st.paket + ' • ' + labelVersi + ' • Baca PG 1–' + jmlPg + (jmlIs > 0 ? (' + ' + jmlIs + ' Isian') : '');
    }

    if (btnMan) {
        btnMan.style.background = st.manualEditMode ? '#060608' : '';
        btnMan.style.color = st.manualEditMode ? '#00E1FF' : '';
        btnMan.innerText = st.manualEditMode ? '🔒 Kunci Sudut' : '🔧 Sudut';
    }

    if (hintEl) {
        if (!st.baseCanvas) {
            hintEl.innerHTML = '✨ Mode aktif: <b>' + labelVersi + '</b>. Membaca PG <b>No. 1–' + jmlPg + '</b>' + (jmlIs > 0 ? (' + <b>' + jmlIs + ' Isian</b> (isi manual di kanan)') : '') + '.';
        } else if (st.manualEditMode) {
            hintEl.innerHTML = isLjk2
                ? '🔧 <b>Mode Sudut Manual (LJK 2):</b> Geser titik <b style="color:#0284c7;">L1–L4</b> ke sudut tabel kiri (1–' + st.rowsPerCol + ') dan <b style="color:#d97706;">R1–R4</b> ke sudut tabel kanan (' + (st.rowsPerCol + 1) + '–' + (st.rowsPerCol * 2) + ').'
                : '🔧 <b>Mode Sudut Manual (LJK 1):</b> Geser 4 titik (L1–L4) ke 4 sudut tabel <b>PILIHAN GANDA (1–' + st.rowsPerCol + ')</b>.';
        } else if (st.autoDetected) {
            hintEl.innerHTML = '✅ <b>' + (isLjk2 ? '2 Tabel PG (Kiri &amp; Kanan)' : 'Tabel PG') + ' Terdeteksi Otomatis!</b> Membaca <b>No. 1–' + jmlPg + '</b>. Klik <b>🔧 Sudut</b> bila garis perlu digeser.';
        } else {
            hintEl.innerHTML = '⚠️ Sebagian sudut tabel belum terdeteksi otomatis — geser titik sudut ke ujung tabel <b>PILIHAN GANDA</b> agar akurat.';
        }
    }
};

window.toggleModeSudutManualOMR = function(forceVal) {
    let st = window._omrState;
    st.manualEditMode = (typeof forceVal === 'boolean') ? forceVal : !st.manualEditMode;
    window.perbaruiInfoBatasBacaOMR();
    if (st.baseCanvas) window.gambarKanvasOMR();
};

window.muatIsianTersimpanSiswaOMR = function() {
    let st = window._omrState;
    st.manualIsianData = {};
    if (!st.kelas || !st.paket || !st.nama) return;

    let rekapPaketObj = window.ambilObjekRekapPaket(st.kelas, st.paket);
    let dataLama = window.ambilDataSiswaDiObjekRekap(rekapPaketObj, st.nama);
    if (!dataLama) return;

    let arrDetail = Array.isArray(dataLama.detail) ? dataLama.detail : (Array.isArray(dataLama.rincian) ? dataLama.rincian : []);
    let isDet = arrDetail.filter(function(x) {
        let t = String(x && (x.tipe || x.type) || '').toUpperCase();
        return t === 'IS' || t === 'ISIAN' || t === 'SHORT_ANSWER' || t === 'ESSAY' || t === 'ESAI';
    });

    isDet.forEach(function(item, idx) {
        let maxP = Number(item.maxPoin) || 1;
        let pGot = Number(item.poinDidapat !== undefined ? item.poinDidapat : (item.poin || 0)) || 0;
        let frak = maxP > 0 ? Math.max(0, Math.min(1, pGot / maxP)) : 0;
        st.manualIsianData[idx] = {
            jawaban: String(item.jawabSiswa !== undefined ? item.jawabSiswa : (item.jawabanSiswa || '')),
            benar: pGot > 0,
            fraksi: frak
        };
    });
};

window.bukaModalScannerOMR = function(kelasParam, paketParam, namaParam, autoTriggerFile) {
    let selKls = document.getElementById('filter-rekap-kelas');
    let selPkt = document.getElementById('filter-rekap-paket');

    let kelas = kelasParam || (selKls ? selKls.value : '');
    let paket = paketParam || (selPkt ? selPkt.value : '');

    if (!kelas || !paket) {
        return alert("⚠️ Pilih Kelas dan Spesifik 1 Paket Ujian di Rekap Nilai terlebih dahulu agar kunci jawaban sesuai!");
    }

    let dataKunci = window.ambilPaketDanKunciRekapOMR(kelas, paket);
    if (!dataKunci) {
        return alert("⚠️ Tidak ditemukan Bank Soal / kunci jawaban untuk paket \"" + paket + "\".");
    }

    window.pastikanModalScannerOMRAda();

    let st = window._omrState;
    let paketBerubah = (st.kelas !== kelas || st.paket !== paket);
    st.kelas = kelas;
    st.paket = paket;
    st.soalArr = dataKunci.soalArr;
    st.basePgItems = dataKunci.pgItems;
    st.baseIsItems = dataKunci.isItems || [];
    st.bobot = dataKunci.bobot;

    if (paketBerubah) {
        st.customPgKeys = {};
        st.rowsPerCol = 40;
        st.jenisLjk = (st.basePgItems.length > 40) ? 'ljk2' : 'ljk1';
        st.jumlahPgAktif = Math.max(1, Math.min(st.jenisLjk === 'ljk2' ? 80 : 40, st.basePgItems.length || 40));
        st.jumlahIsianAktif = st.baseIsItems.length;
    }

    let selJenis = document.getElementById('omr-select-jenis-ljk');
    let inpJmlPg = document.getElementById('omr-input-jml-pg');
    let inpJmlIs = document.getElementById('omr-input-jml-isian');
    let inpRows = document.getElementById('omr-input-rows');

    if (selJenis) selJenis.value = st.jenisLjk;
    if (inpRows) inpRows.value = String(st.rowsPerCol);
    if (inpJmlPg) {
        inpJmlPg.max = String(st.jenisLjk === 'ljk2' ? (st.rowsPerCol * 2) : st.rowsPerCol);
        inpJmlPg.value = String(st.jumlahPgAktif);
    }
    if (inpJmlIs) inpJmlIs.value = String(st.jumlahIsianAktif);

    window.sesuaikanDaftarItemAktifOMR();

    let selSiswa = document.getElementById('omr-select-siswa');
    let daftarSiswa = (window.adminData && Array.isArray(window.adminData[kelas])) ? window.adminData[kelas].slice().sort() : [];
    let rekapPaketObj = window.ambilObjekRekapPaket(kelas, paket);

    if (namaParam && daftarSiswa.indexOf(namaParam) === -1) {
        daftarSiswa.unshift(namaParam);
    }

    let targetNama = namaParam || st.nama || '';
    if (!targetNama && daftarSiswa.length > 0) {
        let belum = daftarSiswa.find(function(n) { return !window.ambilDataSiswaDiObjekRekap(rekapPaketObj, n); });
        targetNama = belum || daftarSiswa[0];
    }
    st.nama = targetNama;
    window.muatIsianTersimpanSiswaOMR();

    if (selSiswa) {
        let htmlS = '';
        daftarSiswa.forEach(function(n) {
            let sudah = Boolean(window.ambilDataSiswaDiObjekRekap(rekapPaketObj, n));
            let selAttr = (n === targetNama) ? ' selected' : '';
            htmlS += '<option value="' + n.replace(/"/g, '&quot;') + '"' + selAttr + '>' + n + (sudah ? ' (Sudah Ada Nilai)' : '') + '</option>';
        });
        selSiswa.innerHTML = htmlS || '<option value="">-- Tidak ada siswa --</option>';
    }

    window.targetUploadLJK = { kelas: kelas, paket: paket, nama: targetNama };
    window.perbaruiInfoBatasBacaOMR();
    window.bukaModal('modal-scanner-omr');
    window.renderDaftarHasilOMR();

    if (st.baseCanvas) {
        window.gambarKanvasOMR();
    }

    if (autoTriggerFile) {
        let inputLJK = document.getElementById('input-file-ljk');
        if (inputLJK) inputLJK.click();
    }
};

window.triggerUploadLJK = function(kelas, paket, nama) {
    let st = window._omrState;
    st.baseCanvas = null;
    st.cornersLeft = null;
    st.cornersRight = null;
    st.snappedColLeft = null;
    st.snappedRowLeft = null;
    st.snappedColRight = null;
    st.snappedRowRight = null;
    st.detectedAns = {};
    st.autoDetected = false;
    st.manualEditMode = false;

    let emptyEl = document.getElementById('omr-empty-photo');
    let canvEl = document.getElementById('omr-photo-canvas');
    if (emptyEl) emptyEl.style.display = 'flex';
    if (canvEl) canvEl.style.display = 'none';

    window.bukaModalScannerOMR(kelas, paket, nama, true);
};

window.ubahSiswaScannerOMR = function(namaBaru) {
    window._omrState.nama = namaBaru;
    window.targetUploadLJK = {
        kelas: window._omrState.kelas,
        paket: window._omrState.paket,
        nama: namaBaru
    };
    window.muatIsianTersimpanSiswaOMR();
    window.renderDaftarHasilOMR();
};

window.ubahJenisLjkScannerOMR = function(jenisBaru) {
    let st = window._omrState;
    st.jenisLjk = (jenisBaru === 'ljk2') ? 'ljk2' : 'ljk1';

    let maxPg = (st.jenisLjk === 'ljk2') ? (st.rowsPerCol * 2) : st.rowsPerCol;
    let inpJmlPg = document.getElementById('omr-input-jml-pg');
    if (inpJmlPg) {
        inpJmlPg.max = String(maxPg);
        if (st.jenisLjk === 'ljk2' && st.basePgItems.length > 40) {
            st.jumlahPgAktif = Math.min(maxPg, st.basePgItems.length);
            inpJmlPg.value = String(st.jumlahPgAktif);
        } else if (st.jumlahPgAktif > maxPg) {
            st.jumlahPgAktif = maxPg;
            inpJmlPg.value = String(maxPg);
        }
    }

    window.sesuaikanDaftarItemAktifOMR();
    window.perbaruiInfoBatasBacaOMR();

    if (st.baseCanvas) {
        window.resetSudutOMR();
    } else {
        window.renderDaftarHasilOMR();
    }
};

window.ubahPengaturanOMR = function() {
    let st = window._omrState;
    let inpRows = document.getElementById('omr-input-rows');
    let inpSens = document.getElementById('omr-input-sens');
    let inpJmlPg = document.getElementById('omr-input-jml-pg');
    let inpJmlIs = document.getElementById('omr-input-jml-isian');

    let selModeBaris = document.getElementById('omr-select-mode-baris');
    if (selModeBaris) st.modeBarisLjk = (selModeBaris.value === 'fixed') ? 'fixed' : 'auto';

    let rVal = inpRows ? parseInt(inpRows.value, 10) : 40;
    if (isNaN(rVal) || rVal < 5) rVal = 40;
    if (rVal > 50) rVal = 50;
    st.rowsPerCol = rVal;

    let maxPg = (st.jenisLjk === 'ljk2') ? (rVal * 2) : rVal;
    let pgVal = inpJmlPg ? parseInt(inpJmlPg.value, 10) : st.jumlahPgAktif;
    if (isNaN(pgVal) || pgVal < 1) pgVal = 1;
    if (pgVal > maxPg) pgVal = maxPg;
    st.jumlahPgAktif = pgVal;
    if (inpJmlPg) {
        inpJmlPg.max = String(maxPg);
        inpJmlPg.value = String(pgVal);
    }

    let isVal = inpJmlIs ? parseInt(inpJmlIs.value, 10) : st.jumlahIsianAktif;
    if (isNaN(isVal) || isVal < 0) isVal = 0;
    if (isVal > 40) isVal = 40;
    st.jumlahIsianAktif = isVal;
    if (inpJmlIs) inpJmlIs.value = String(isVal);

    st.sensitivitas = inpSens ? (parseInt(inpSens.value, 10) || 3) : 3;

    window.sesuaikanDaftarItemAktifOMR();
    window.perbaruiInfoBatasBacaOMR();

    if (st.baseCanvas) {
        window.jalankanScanOMRPilihanGanda();
    } else {
        window.renderDaftarHasilOMR();
    }
};

window.hitungHomografiUnitKeQuad = function(pts) {
    let x0 = pts[0].x, y0 = pts[0].y;
    let x1 = pts[1].x, y1 = pts[1].y;
    let x2 = pts[2].x, y2 = pts[2].y;
    let x3 = pts[3].x, y3 = pts[3].y;

    let dx1 = x1 - x2, dy1 = y1 - y2;
    let dx2 = x3 - x2, dy2 = y3 - y2;
    let sx = x0 - x1 + x2 - x3;
    let sy = y0 - y1 + y2 - y3;
    let det = dx1 * dy2 - dx2 * dy1;
    let g = 0, h = 0;
    if (Math.abs(det) > 1e-6) {
        g = (sx * dy2 - dx2 * sy) / det;
        h = (dx1 * sy - sx * dy1) / det;
    }

    return {
        a: x1 - x0 + g * x1, b: x3 - x0 + h * x3, c: x0,
        d: y1 - y0 + g * y1, e: y3 - y0 + h * y3, f: y0,
        g: g, h: h
    };
};

window.terapkanHomografiUV = function(H, u, v) {
    let denom = (H.g * u) + (H.h * v) + 1;
    if (Math.abs(denom) < 1e-6) denom = 1;
    return {
        x: (H.a * u + H.b * v + H.c) / denom,
        y: (H.d * u + H.e * v + H.f) / denom
    };
};

// DETEKSI OTOMATIS 1 TABEL (LJK 1) ATAU 2 TABEL KIRI-KANAN (LJK 2)
window.deteksiOtomatisTabelPGGanda = function(canvas, jenisLjk) {
    let w = canvas.width;
    let h = canvas.height;
    let sw = 500;
    let sh = Math.max(250, Math.round((h / w) * sw));

    try {
        let tmp = document.createElement('canvas');
        tmp.width = sw;
        tmp.height = sh;
        let tCtx = tmp.getContext('2d', { willReadFrequently: true });
        tCtx.drawImage(canvas, 0, 0, sw, sh);
        let rgba = tCtx.getImageData(0, 0, sw, sh).data;

        let gray = new Uint8Array(sw * sh);
        let stride = sw + 1;
        let sat = new Int32Array(stride * (sh + 1));

        for (let y = 0; y < sh; y++) {
            let rs = 0, yOff = y * sw, sCur = (y + 1) * stride, sPrv = y * stride;
            for (let x = 0; x < sw; x++) {
                let p = (yOff + x) * 4;
                let gVal = Math.round(0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2]);
                gray[yOff + x] = gVal;
                rs += gVal;
                sat[sCur + x + 1] = sat[sPrv + x + 1] + rs;
            }
        }

        let rad = 11, offC = 11;
        let bin = new Uint8Array(sw * sh);
        for (let y = 0; y < sh; y++) {
            let y1 = Math.max(0, y - rad), y2 = Math.min(sh - 1, y + rad);
            let dy = y2 - y1 + 1, r1 = y1 * stride, r2 = (y2 + 1) * stride, yOff = y * sw;
            for (let x = 0; x < sw; x++) {
                let x1 = Math.max(0, x - rad), x2 = Math.min(sw - 1, x + rad);
                let sum = sat[r2 + x2 + 1] - sat[r1 + x2 + 1] - sat[r2 + x1] + sat[r1 + x1];
                bin[yOff + x] = (gray[yOff + x] < (sum / (dy * (x2 - x1 + 1))) - offC) ? 1 : 0;
            }
        }

        let dil = new Uint8Array(sw * sh);
        for (let y = 1; y < sh - 1; y++) {
            let rP = (y - 1) * sw, rC = y * sw, rN = (y + 1) * sw;
            for (let x = 1; x < sw - 1; x++) {
                if (bin[rC + x] || bin[rC + x - 1] || bin[rC + x + 1] || bin[rP + x] || bin[rN + x] || bin[rP + x - 1] || bin[rP + x + 1] || bin[rN + x - 1] || bin[rN + x + 1]) {
                    dil[rC + x] = 1;
                }
            }
        }

        let visited = new Uint8Array(sw * sh);
        let queue = new Int32Array(sw * sh);
        let candidates = [];

        for (let startIdx = 0; startIdx < sw * sh; startIdx++) {
            if (!dil[startIdx] || visited[startIdx]) continue;
            let head = 0, tail = 0;
            queue[tail++] = startIdx;
            visited[startIdx] = 1;

            let count = 0, minX = sw, maxX = 0, minY = sh, maxY = 0;
            let minSum = 999999, maxSum = -999999, maxDiff = -999999, minDiff = 999999;
            let tlX = 0, tlY = 0, trX = 0, trY = 0, brX = 0, brY = 0, blX = 0, blY = 0;
            let touchesEdge = false;

            while (head < tail) {
                let cur = queue[head++];
                let cx = cur % sw, cy = (cur - cx) / sw;
                count++;
                if (cx < minX) minX = cx; if (cx > maxX) maxX = cx;
                if (cy < minY) minY = cy; if (cy > maxY) maxY = cy;
                if (cx <= 2 || cx >= sw - 3 || cy <= 2 || cy >= sh - 3) touchesEdge = true;

                let s = cx + cy, d = cx - cy;
                if (s < minSum) { minSum = s; tlX = cx; tlY = cy; }
                if (s > maxSum) { maxSum = s; brX = cx; brY = cy; }
                if (d > maxDiff) { maxDiff = d; trX = cx; trY = cy; }
                if (d < minDiff) { minDiff = d; blX = cx; blY = cy; }

                if (cx > 0 && dil[cur - 1] && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
                if (cx < sw - 1 && dil[cur + 1] && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
                if (cy > 0 && dil[cur - sw] && !visited[cur - sw]) { visited[cur - sw] = 1; queue[tail++] = cur - sw; }
                if (cy < sh - 1 && dil[cur + sw] && !visited[cur + sw]) { visited[cur + sw] = 1; queue[tail++] = cur + sw; }
            }

            let bw = maxX - minX, bh = maxY - minY;
            if (bw < sw * 0.15 || bh < sh * 0.07) continue;
            let area = bw * bh;
            let fillRatio = count / Math.max(1, area);
            if (fillRatio < 0.04 || fillRatio > 0.75) continue;
            let aspect = bh / Math.max(1, bw);
            if (aspect < 0.22 || aspect > 4.4) continue;

            let centerXNorm = (minX + maxX) / (2 * sw);
            let widthNorm = bw / sw;
            let baseScore = (area / (sw * sh)) * 100 + (!touchesEdge ? 600 : 0) + (aspect >= 1.5 && aspect <= 3.3 ? 350 : 0);

            let midX = (tlX + trX + brX + blX) / 4;
            let midY = (tlY + trY + brY + blY) / 4;
            let shrink = function(px, py) {
                let dx = midX - px, dy = midY - py, len = Math.sqrt(dx * dx + dy * dy) || 1;
                return {
                    x: Math.max(0.005, Math.min(0.995, (px + dx / len) / sw)),
                    y: Math.max(0.005, Math.min(0.995, (py + dy / len) / sh))
                };
            };

            candidates.push({
                centerXNorm: centerXNorm,
                widthNorm: widthNorm,
                baseScore: baseScore,
                corners: [shrink(tlX, tlY), shrink(trX, trY), shrink(brX, brY), shrink(blX, blY)]
            });
        }

        let bestLeft = null, bestLeftScore = -1;
        let bestRight = null, bestRightScore = -1;

        candidates.forEach(function(c) {
            if (c.centerXNorm >= 0.06 && c.centerXNorm <= 0.49 && c.widthNorm <= 0.50) {
                let sc = c.baseScore + (c.widthNorm >= 0.22 && c.widthNorm <= 0.48 ? 300 : 0);
                if (sc > bestLeftScore) { bestLeftScore = sc; bestLeft = c.corners; }
            }
            if (jenisLjk === 'ljk2' && c.centerXNorm >= 0.51 && c.centerXNorm <= 0.94 && c.widthNorm <= 0.50) {
                let scR = c.baseScore + (c.widthNorm >= 0.22 && c.widthNorm <= 0.48 ? 300 : 0);
                if (scR > bestRightScore) { bestRightScore = scR; bestRight = c.corners; }
            }
        });

        if (jenisLjk === 'ljk2') {
            return {
                left: bestLeft,
                right: bestRight,
                autoDetected: Boolean(bestLeft && bestRight)
            };
        }
        return {
            left: bestLeft,
            right: null,
            autoDetected: Boolean(bestLeft)
        };
    } catch (e) {
        console.warn('Auto-detect tabel PG fallback:', e);
        return { left: null, right: null, autoDetected: false };
    }
};

window.deteksiOtomatisTabelPG = function(canvas) {
    return window.deteksiOtomatisTabelPGGanda(canvas, 'ljk1').left;
};

window.estimasiSudutAwalTabelPG = function(jenisLjk) {
    let b = window.hitungBarisTabelOMR();
    let botL = Math.min(0.92, 0.215 + (0.685 * Math.max(4, b.rowsLeft) / 40));
    if (jenisLjk === 'ljk2') {
        let botR = Math.min(0.92, 0.215 + (0.685 * Math.max(4, b.rowsRight) / 40));
        return {
            left:  [{ x: 0.065, y: 0.215 }, { x: 0.475, y: 0.215 }, { x: 0.475, y: botL }, { x: 0.065, y: botL }],
            right: b.rowsRight > 0 ? [{ x: 0.525, y: 0.215 }, { x: 0.935, y: 0.215 }, { x: 0.935, y: botR }, { x: 0.525, y: botR }] : null
        };
    }
    return {
        left:  [{ x: 0.085, y: 0.215 }, { x: 0.415, y: 0.215 }, { x: 0.415, y: botL }, { x: 0.085, y: botL }],
        right: null
    };
};

window.resetSudutOMR = function() {
    let st = window._omrState;
    if (!st.baseCanvas) return;
    let b = window.hitungBarisTabelOMR();
    let butuhKanan = (st.jenisLjk === 'ljk2' && b.rowsRight > 0);
    let res = window.deteksiOtomatisTabelPGGanda(st.baseCanvas, butuhKanan ? 'ljk2' : 'ljk1');
    let est = window.estimasiSudutAwalTabelPG(butuhKanan ? 'ljk2' : 'ljk1');

    st.cornersLeft = res.left || est.left;
    st.cornersRight = butuhKanan ? (res.right || est.right) : null;
    st.autoDetected = butuhKanan ? Boolean(res.left && res.right) : Boolean(res.left);
    st.manualEditMode = !st.autoDetected;

    window.perbaruiInfoBatasBacaOMR();
    window.jalankanScanOMRPilihanGanda();
};

window.putarFotoOMR = function() {
    let st = window._omrState;
    if (!st.baseCanvas) return;
    let oldC = st.baseCanvas;
    let rotC = document.createElement('canvas');
    rotC.width = oldC.height;
    rotC.height = oldC.width;
    let rCtx = rotC.getContext('2d', { willReadFrequently: true });
    rCtx.translate(rotC.width / 2, rotC.height / 2);
    rCtx.rotate(Math.PI / 2);
    rCtx.drawImage(oldC, -oldC.width / 2, -oldC.height / 2);

    st.baseCanvas = rotC;
    window.resetSudutOMR();
};

window.prosesUploadLJK = function(inputElem) {
    let file = inputElem && inputElem.files ? inputElem.files[0] : null;
    if (inputElem) inputElem.value = "";
    if (!file) return;

    let st = window._omrState;
    if (!st.kelas || !st.paket) {
        let t = window.targetUploadLJK || {};
        window.bukaModalScannerOMR(t.kelas, t.paket, t.nama, false);
    }

    let reader = new FileReader();
    reader.onload = function(ev) {
        let img = new Image();
        img.onload = function() {
            let maxDim = 1500;
            let scale = Math.max(img.naturalWidth, img.naturalHeight) > maxDim
                ? (maxDim / Math.max(img.naturalWidth, img.naturalHeight))
                : 1;
            let cw = Math.max(300, Math.round(img.naturalWidth * scale));
            let ch = Math.max(300, Math.round(img.naturalHeight * scale));

            let baseC = document.createElement('canvas');
            baseC.width = cw;
            baseC.height = ch;
            baseC.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0, cw, ch);

            st.baseCanvas = baseC;

            let emptyEl = document.getElementById('omr-empty-photo');
            let canvEl = document.getElementById('omr-photo-canvas');
            if (emptyEl) emptyEl.style.display = 'none';
            if (canvEl) canvEl.style.display = 'block';

            window.resetSudutOMR();
        };
        img.onerror = function() {
            alert("❌ Gagal membaca file gambar foto LJK.");
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
};

// PEMINDAI 1 TABEL PG (DIPAKAI OLEH LJK 1 DAN SISI KIRI/KANAN LJK 2)
window.scanSatuTabelOMR = function(srcData, sw, sh, corners, rowsPerCol, startPgIdx, pgItems, sens, detectedAnsOut) {
    let ptsPx = corners.map(function(p) { return { x: p.x * sw, y: p.y * sh }; });
    let H = window.hitungHomografiUnitKeQuad(ptsPx);

    let warpW = 480;
    let rowH = 36;
    let warpH = rowsPerCol * rowH;

    let gray = new Uint8Array(warpW * warpH);
    for (let y = 0; y < warpH; y++) {
        let v = (y + 0.5) / warpH;
        let rowOff = y * warpW;
        for (let x = 0; x < warpW; x++) {
            let u = (x + 0.5) / warpW;
            let pt = window.terapkanHomografiUV(H, u, v);
            let sx = Math.round(pt.x), sy = Math.round(pt.y);
            if (sx >= 0 && sx < sw && sy >= 0 && sy < sh) {
                let pIdx = (sy * sw + sx) * 4;
                gray[rowOff + x] = Math.round(0.299 * srcData[pIdx] + 0.587 * srcData[pIdx + 1] + 0.114 * srcData[pIdx + 2]);
            } else {
                gray[rowOff + x] = 255;
            }
        }
    }

    let stride = warpW + 1;
    let sat = new Int32Array(stride * (warpH + 1));
    for (let y = 0; y < warpH; y++) {
        let rSum = 0, gOff = y * warpW, sCur = (y + 1) * stride, sPrv = y * stride;
        for (let x = 0; x < warpW; x++) {
            rSum += gray[gOff + x];
            sat[sCur + x + 1] = sat[sPrv + x + 1] + rSum;
        }
    }

    let offsetC = 21 - (sens * 3);
    let rad = 14;
    let bin = new Uint8Array(warpW * warpH);
    for (let y = 0; y < warpH; y++) {
        let y1 = Math.max(0, y - rad), y2 = Math.min(warpH - 1, y + rad);
        let dy = y2 - y1 + 1, r1 = y1 * stride, r2 = (y2 + 1) * stride, outRow = y * warpW;
        for (let x = 0; x < warpW; x++) {
            let x1 = Math.max(0, x - rad), x2 = Math.min(warpW - 1, x + rad);
            let sum = sat[r2 + x2 + 1] - sat[r1 + x2 + 1] - sat[r2 + x1] + sat[r1 + x1];
            bin[outRow + x] = (gray[outRow + x] < (sum / (dy * (x2 - x1 + 1))) - offsetC) ? 1 : 0;
        }
    }

    let vProj = new Float32Array(warpW);
    for (let x = 0; x < warpW; x++) {
        let cnt = 0;
        for (let y = 0; y < warpH; y += 2) if (bin[y * warpW + x]) cnt++;
        vProj[x] = cnt / (warpH / 2);
    }

    let baseColFrac = window._OMR_PG_COL_FRAC;
    let colX = [0];
    let colTol = Math.round(warpW * 0.055);
    for (let c = 1; c < 6; c++) {
        let expX = Math.round(baseColFrac[c] * warpW);
        let bestX = expX, bestVal = -1;
        let xA = Math.max(colX[c - 1] + 24, expX - colTol);
        let xB = Math.min(warpW - 24, expX + colTol);
        for (let x = xA; x <= xB; x++) {
            let vScore = vProj[x] + 0.5 * (vProj[Math.max(0, x - 1)] + vProj[Math.min(warpW - 1, x + 1)]);
            if (vProj[x] >= 0.34 && vScore > bestVal) { bestVal = vScore; bestX = x; }
        }
        colX.push(bestX);
    }
    colX.push(warpW);

    let hProj = new Float32Array(warpH);
    for (let y = 0; y < warpH; y++) {
        let cnt = 0, rOff = y * warpW;
        for (let x = 4; x < warpW - 4; x += 2) if (bin[rOff + x]) cnt++;
        hProj[y] = cnt / ((warpW - 8) / 2);
    }

    let rowY = [0];
    let rowTol = Math.round(rowH * 0.34);
    for (let r = 1; r < rowsPerCol; r++) {
        let expY = Math.round(r * rowH);
        let bestY = expY, bestVal = -1;
        let yA = Math.max(rowY[r - 1] + Math.round(rowH * 0.55), expY - rowTol);
        let yB = Math.min(warpH - Math.round(rowH * 0.55), expY + rowTol);
        for (let y = yA; y <= yB; y++) {
            let hScore = hProj[y] + 0.5 * (hProj[Math.max(0, y - 1)] + hProj[Math.min(warpH - 1, y + 1)]);
            if (hProj[y] >= 0.40 && hScore > bestVal) { bestVal = hScore; bestY = y; }
        }
        rowY.push(bestY);
    }
    rowY.push(warpH);

    let huruf = ['A', 'B', 'C', 'D', 'E'];
    let thresholdScore = 0.092 - (sens * 0.013);

    for (let r = 0; r < rowsPerCol; r++) {
        let globalIdx = startPgIdx + r;
        if (globalIdx >= pgItems.length) break;
        let item = pgItems[globalIdx];

        let y0 = rowY[r], y1 = rowY[r + 1];
        let padY = Math.max(3, Math.round(Math.max(10, y1 - y0) * 0.17));
        let cy1 = y0 + padY, cy2 = y1 - padY;
        let innerH = Math.max(1, cy2 - cy1 + 1);

        let stats = [];
        for (let c = 0; c < 5; c++) {
            let x0 = colX[c + 1], x1 = colX[c + 2];
            let padX = Math.max(3, Math.round(Math.max(12, x1 - x0) * 0.13));
            let cx1 = x0 + padX, cx2 = x1 - padX;
            let innerW = Math.max(1, cx2 - cx1 + 1);

            let totalPx = 0, totalDark = 0, outerPx = 0, outerDark = 0;
            for (let y = cy1; y <= cy2; y++) {
                let ny = (y - cy1) / innerH;
                let inCoreY = (ny >= 0.24 && ny <= 0.76);
                let rowOff = y * warpW;
                for (let x = cx1; x <= cx2; x++) {
                    let nx = (x - cx1) / innerW;
                    let isDark = bin[rowOff + x];
                    totalPx++;
                    if (isDark) totalDark++;
                    if (!(inCoreY && nx >= 0.37 && nx <= 0.63)) {
                        outerPx++;
                        if (isDark) outerDark++;
                    }
                }
            }
            stats.push({
                label: huruf[c],
                totalInk: totalDark / Math.max(1, totalPx),
                outerInk: outerDark / Math.max(1, outerPx)
            });
        }

        let sTot = stats.map(function(s) { return s.totalInk; }).sort(function(a, b) { return a - b; });
        let sOut = stats.map(function(s) { return s.outerInk; }).sort(function(a, b) { return a - b; });
        let baseTot = (sTot[0] + sTot[1]) / 2;
        let baseOut = (sOut[0] + sOut[1]) / 2;

        stats.forEach(function(s) {
            s.score = (Math.max(0, s.totalInk - baseTot) * 1.4) + (Math.max(0, s.outerInk - baseOut) * 1.4);
        });

        let kandidat = stats.filter(function(s) { return s.score >= thresholdScore; }).sort(function(a, b) { return b.score - a.score; });
        if (kandidat.length >= 2) {
            let bukanArsir = kandidat.filter(function(s) { return s.totalInk <= 0.38; });
            let arsirPenuh = kandidat.filter(function(s) { return s.totalInk > 0.38; });
            if (arsirPenuh.length > 0 && bukanArsir.length > 0) kandidat = bukanArsir;
        }

        detectedAnsOut[globalIdx] = (item.type === 'PGK')
            ? kandidat.map(function(k) { return k.label; }).sort()
            : (kandidat.length > 0 ? kandidat[0].label : '-');
    }

    return {
        colFrac: colX.map(function(x) { return x / warpW; }),
        rowFrac: rowY.map(function(y) { return y / warpH; })
    };
};

window.jalankanScanOMRPilihanGanda = function() {
    let st = window._omrState;
    if (!st.baseCanvas || !st.cornersLeft || !st.pgItems) return;

    let srcC = st.baseCanvas;
    let sw = srcC.width, sh = srcC.height;
    let srcData = srcC.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, sw, sh).data;
    let sens = Number(st.sensitivitas) || 3;
    let b = window.hitungBarisTabelOMR();

    st.detectedAns = {};

    let resLeft = window.scanSatuTabelOMR(srcData, sw, sh, st.cornersLeft, b.rowsLeft, 0, st.pgItems, sens, st.detectedAns);
    st.snappedColLeft = resLeft.colFrac;
    st.snappedRowLeft = resLeft.rowFrac;

    if (st.jenisLjk === 'ljk2' && b.rowsRight > 0 && st.cornersRight) {
        let resRight = window.scanSatuTabelOMR(srcData, sw, sh, st.cornersRight, b.rowsRight, b.rowsLeft, st.pgItems, sens, st.detectedAns);
        st.snappedColRight = resRight.colFrac;
        st.snappedRowRight = resRight.rowFrac;
    } else {
        st.snappedColRight = null;
        st.snappedRowRight = null;
    }

    window.gambarKanvasOMR();
    window.renderDaftarHasilOMR();
};

window.gambarSatuTabelOverlayOMR = function(ctx, w, h, corners, snappedCol, snappedRow, rowsPerCol, startPgIdx, sideKey) {
    let st = window._omrState;
    let pts = corners.map(function(p) { return { x: p.x * w, y: p.y * h }; });
    let H = window.hitungHomografiUnitKeQuad(pts);
    let colFrac = (snappedCol && snappedCol.length === 7) ? snappedCol : window._OMR_PG_COL_FRAC;
    let rowFrac = (snappedRow && snappedRow.length === rowsPerCol + 1) ? snappedRow : null;
    let getRowV = function(r) { return rowFrac ? rowFrac[r] : (r / rowsPerCol); };

    let totalPgAktif = st.pgItems ? st.pgItems.length : 0;
    let activeInTable = Math.max(0, Math.min(rowsPerCol, totalPgAktif - startPgIdx));
    let vCut = Math.min(1, getRowV(activeInTable));
    let huruf = ['A', 'B', 'C', 'D', 'E'];
    let accentColor = (sideKey === 'right') ? '#f59e0b' : '#00E1FF';

    // 1. Sorot kotak jawaban terdeteksi (Hijau = Benar, Merah = Salah, Biru = Belum ada kunci)
    for (let r = 0; r < activeInTable; r++) {
        let globalIdx = startPgIdx + r;
        let item = st.pgItems[globalIdx];
        if (!item) continue;
        let ans = st.detectedAns[globalIdx];
        let pickedList = Array.isArray(ans) ? ans : ((ans && ans !== '-') ? [ans] : []);
        if (pickedList.length === 0) continue;

        let hasKey = item.kunci && item.kunci.length > 0;
        let isBenar = hasKey && ((item.type === 'PGK')
            ? window.apakahJawabanPGKBenar(pickedList, item.kunci, [])
            : (pickedList[0] === item.kunci[0]));

        let v0 = getRowV(r), v1 = getRowV(r + 1);
        pickedList.forEach(function(lbl) {
            let cIdx = huruf.indexOf(lbl);
            if (cIdx === -1) return;
            let p0 = window.terapkanHomografiUV(H, colFrac[cIdx + 1], v0);
            let p1 = window.terapkanHomografiUV(H, colFrac[cIdx + 2], v0);
            let p2 = window.terapkanHomografiUV(H, colFrac[cIdx + 2], v1);
            let p3 = window.terapkanHomografiUV(H, colFrac[cIdx + 1], v1);

            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y);
            ctx.closePath();
            ctx.fillStyle = !hasKey ? 'rgba(56, 189, 248, 0.35)' : (isBenar ? 'rgba(34, 197, 94, 0.36)' : 'rgba(239, 68, 68, 0.36)');
            ctx.fill();
            ctx.strokeStyle = !hasKey ? '#0284c7' : (isBenar ? '#16a34a' : '#dc2626');
            ctx.lineWidth = Math.max(2, w * 0.0024);
            ctx.stroke();
        });
    }

    // 2. Garis kisi zona aktif
    if (activeInTable > 0) {
        ctx.strokeStyle = (sideKey === 'right') ? 'rgba(245, 158, 11, 0.6)' : 'rgba(0, 225, 255, 0.6)';
        ctx.lineWidth = Math.max(1.1, w * 0.0013);
        for (let c = 1; c < colFrac.length - 1; c++) {
            let pT = window.terapkanHomografiUV(H, colFrac[c], 0);
            let pB = window.terapkanHomografiUV(H, colFrac[c], vCut);
            ctx.beginPath(); ctx.moveTo(pT.x, pT.y); ctx.lineTo(pB.x, pB.y); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(35, 112, 161, 0.42)';
        ctx.lineWidth = Math.max(0.9, w * 0.001);
        for (let r = 1; r < activeInTable; r++) {
            let v = getRowV(r);
            let pL = window.terapkanHomografiUV(H, 0, v), pR = window.terapkanHomografiUV(H, 1, v);
            ctx.beginPath(); ctx.moveTo(pL.x, pL.y); ctx.lineTo(pR.x, pR.y); ctx.stroke();
        }
    }

    // 3. Masker gelap baris diabaikan
    let pCutL = window.terapkanHomografiUV(H, 0, vCut);
    let pCutR = window.terapkanHomografiUV(H, 1, vCut);
    if (activeInTable < rowsPerCol) {
        ctx.beginPath();
        ctx.moveTo(pCutL.x, pCutL.y); ctx.lineTo(pCutR.x, pCutR.y);
        ctx.lineTo(pts[2].x, pts[2].y); ctx.lineTo(pts[3].x, pts[3].y);
        ctx.closePath();
        ctx.fillStyle = 'rgba(6, 6, 8, 0.56)';
        ctx.fill();

        if (activeInTable > 0) {
            ctx.save();
            ctx.setLineDash([10, 6]);
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = Math.max(2.2, w * 0.0028);
            ctx.beginPath(); ctx.moveTo(pCutL.x, pCutL.y); ctx.lineTo(pCutR.x, pCutR.y); ctx.stroke();
            ctx.restore();
        }

        let noMulaiAbai = startPgIdx + activeInTable + 1;
        let noAkhirAbai = startPgIdx + rowsPerCol;
        let pCtr = window.terapkanHomografiUV(H, 0.5, (vCut + 1) / 2);
        let lbl = '⛔ DIABAIKAN (' + noMulaiAbai + '–' + noAkhirAbai + ')';
        let fSz = Math.max(11, Math.round(w * 0.013));
        ctx.font = 'bold ' + fSz + 'px Poppins, sans-serif';
        let tw = ctx.measureText(lbl).width, px = Math.round(fSz * 0.6), bh = Math.round(fSz * 1.85);
        ctx.fillStyle = 'rgba(6, 6, 8, 0.86)';
        ctx.fillRect(pCtr.x - tw / 2 - px, pCtr.y - bh / 2, tw + px * 2, bh);
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.5;
        ctx.strokeRect(pCtr.x - tw / 2 - px, pCtr.y - bh / 2, tw + px * 2, bh);
        ctx.fillStyle = '#fef08a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(lbl, pCtr.x, pCtr.y);
    }

    // 4. Bingkai luar tabel
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[1].x, pts[1].y);
    ctx.lineTo(pts[2].x, pts[2].y); ctx.lineTo(pts[3].x, pts[3].y);
    ctx.closePath();
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = Math.max(2.2, w * 0.0026);
    ctx.stroke();

    // 5. Titik sudut manual jika mode penyesuaian aktif
    if (st.manualEditMode) {
        let prefix = (sideKey === 'right') ? 'R' : 'L';
        let handleR = Math.max(13, Math.round(w * 0.016));
        pts.forEach(function(pt, i) {
            let isDrag = st.dragTarget && st.dragTarget.side === sideKey && st.dragTarget.idx === i;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, handleR, 0, Math.PI * 2);
            ctx.fillStyle = isDrag ? '#060608' : accentColor;
            ctx.fill();
            ctx.lineWidth = Math.max(2.2, w * 0.0028);
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();

            ctx.fillStyle = isDrag ? accentColor : '#060608';
            ctx.font = 'bold ' + Math.round(handleR * 0.85) + 'px Poppins, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(prefix + (i + 1), pt.x, pt.y);
        });
    }
};

window.gambarKanvasOMR = function() {
    let st = window._omrState;
    let canv = document.getElementById('omr-photo-canvas');
    if (!canv || !st.baseCanvas || !st.cornersLeft) return;

    let srcC = st.baseCanvas;
    let w = srcC.width, h = srcC.height;
    if (canv.width !== w || canv.height !== h) { canv.width = w; canv.height = h; }

    let ctx = canv.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(srcC, 0, 0);

    let b = window.hitungBarisTabelOMR();
    window.gambarSatuTabelOverlayOMR(ctx, w, h, st.cornersLeft, st.snappedColLeft, st.snappedRowLeft, b.rowsLeft, 0, 'left');

    if (st.jenisLjk === 'ljk2' && b.rowsRight > 0 && st.cornersRight) {
        window.gambarSatuTabelOverlayOMR(ctx, w, h, st.cornersRight, st.snappedColRight, st.snappedRowRight, b.rowsRight, b.rowsLeft, 'right');
    }
};

window.pasangEventDragSudutOMR = function() {
    let canv = document.getElementById('omr-photo-canvas');
    if (!canv || canv.getAttribute('data-omr-bound') === '1') return;
    canv.setAttribute('data-omr-bound', '1');

    function ambilNormXY(ev) {
        let rect = canv.getBoundingClientRect();
        return {
            x: Math.max(0.005, Math.min(0.995, (ev.clientX - rect.left) / Math.max(1, rect.width))),
            y: Math.max(0.005, Math.min(0.995, (ev.clientY - rect.top) / Math.max(1, rect.height))),
            rectW: rect.width,
            rectH: rect.height
        };
    }

    canv.addEventListener('pointerdown', function(ev) {
        let st = window._omrState;
        if (!st.cornersLeft || !st.manualEditMode) return;
        let pt = ambilNormXY(ev);
        let best = null, bestDist = 9999;

        function cekSet(arr, side) {
            if (!arr) return;
            arr.forEach(function(c, i) {
                let d = Math.hypot((c.x - pt.x) * pt.rectW, (c.y - pt.y) * pt.rectH);
                if (d < 36 && d < bestDist) { bestDist = d; best = { side: side, idx: i }; }
            });
        }
        cekSet(st.cornersLeft, 'left');
        if (st.jenisLjk === 'ljk2') cekSet(st.cornersRight, 'right');

        if (best) {
            ev.preventDefault();
            st.dragTarget = best;
            try { canv.setPointerCapture(ev.pointerId); } catch (e) {}
            window.gambarKanvasOMR();
        }
    });

    canv.addEventListener('pointermove', function(ev) {
        let st = window._omrState;
        if (!st.dragTarget) return;
        ev.preventDefault();
        let pt = ambilNormXY(ev);
        let arr = (st.dragTarget.side === 'right') ? st.cornersRight : st.cornersLeft;
        if (arr && arr[st.dragTarget.idx]) {
            arr[st.dragTarget.idx].x = pt.x;
            arr[st.dragTarget.idx].y = pt.y;
            window.gambarKanvasOMR();
        }
    });

    function selesaiDrag(ev) {
        let st = window._omrState;
        if (!st.dragTarget) return;
        st.dragTarget = null;
        try { canv.releasePointerCapture(ev.pointerId); } catch (e) {}
        window.jalankanScanOMRPilihanGanda();
    }

    canv.addEventListener('pointerup', selesaiDrag);
    canv.addEventListener('pointercancel', selesaiDrag);
};

window.koreksiManualSatuOMR = function(rowIdx, hurufBaru) {
    let st = window._omrState;
    if (!st.pgItems || !st.pgItems[rowIdx]) return;
    let item = st.pgItems[rowIdx];

    if (item.type === 'PGK') {
        let cur = Array.isArray(st.detectedAns[rowIdx]) ? st.detectedAns[rowIdx].slice() : [];
        if (hurufBaru === '-') cur = [];
        else {
            let pos = cur.indexOf(hurufBaru);
            if (pos === -1) cur.push(hurufBaru); else cur.splice(pos, 1);
            cur.sort();
        }
        st.detectedAns[rowIdx] = cur;
    } else {
        st.detectedAns[rowIdx] = hurufBaru;
    }

    window.gambarKanvasOMR();
    window.renderDaftarHasilOMR();
};

window.ubahKunciCustomOMR = function(rowIdx, hurufKunci) {
    let st = window._omrState;
    st.customPgKeys[rowIdx] = hurufKunci;
    window.sesuaikanDaftarItemAktifOMR();
    window.gambarKanvasOMR();
    window.renderDaftarHasilOMR();
};

window.ubahInputIsianOMR = function(isIdx, field, val) {
    let st = window._omrState;
    if (!st.manualIsianData[isIdx]) st.manualIsianData[isIdx] = { jawaban: '', benar: false, fraksi: 0 };
    let entry = st.manualIsianData[isIdx];
    let item = st.isItems && st.isItems[isIdx];

    if (field === 'jawaban') {
        entry.jawaban = String(val || '');
        if (item && item.type !== 'Essay' && item.kunci && item.kunci.length > 0) {
            let cocok = window.cocokkanJawabanIsianLJK(entry.jawaban, item.kunci);
            entry.benar = cocok;
            entry.fraksi = cocok ? 1 : 0;
            let chkEl = document.getElementById('omr-is-chk-' + isIdx);
            if (chkEl) chkEl.checked = cocok;
        }
    } else if (field === 'benar') {
        entry.benar = Boolean(val);
        entry.fraksi = entry.benar ? 1 : 0;
    } else if (field === 'fraksi') {
        let num = Math.max(0, Math.min(1, parseFloat(val) || 0));
        entry.fraksi = num;
        entry.benar = num > 0;
    }

    window.perbaruiStatistikSkorOMR();
};

window.perbaruiStatistikSkorOMR = function() {
    let st = window._omrState;
    let totalPG = st.pgItems.length;
    let terbaca = 0, benar = 0, salah = 0;
    let poinTotal = 0, maxTotal = 0;

    st.pgItems.forEach(function(item, idx) {
        let ans = st.detectedAns[idx];
        let isPGK = (item.type === 'PGK');
        let ansList = isPGK ? (Array.isArray(ans) ? ans : []) : ((ans && ans !== '-') ? [ans] : []);
        let adaJawab = ansList.length > 0;
        if (adaJawab) terbaca++;

        let isBenar = isPGK
            ? window.apakahJawabanPGKBenar(ansList, item.kunci, [])
            : (adaJawab && item.kunci.length > 0 && ansList[0] === item.kunci[0]);

        maxTotal += Number(item.maxPoin) || 0;
        if (isBenar) { benar++; poinTotal += Number(item.maxPoin) || 0; }
        else { salah++; }
    });

    st.isItems.forEach(function(item, idx) {
        let entry = st.manualIsianData[idx] || { benar: false, fraksi: 0 };
        let mp = Number(item.maxPoin) || 0;
        maxTotal += mp;
        if (item.type === 'Essay') {
            let frak = Math.max(0, Math.min(1, Number(entry.fraksi) || 0));
            poinTotal += frak * mp;
            if (frak > 0) benar++; else salah++;
        } else {
            if (entry.benar) { benar++; poinTotal += mp; } else { salah++; }
        }
    });

    let skorSkala = maxTotal > 0 ? ((poinTotal / maxTotal) * 100) : 0;
    let elT = document.getElementById('omr-stat-terbaca');
    let elB = document.getElementById('omr-stat-benar');
    let elS = document.getElementById('omr-stat-salah');
    let elSk = document.getElementById('omr-stat-skor');
    let elLbl = document.getElementById('omr-stat-skor-lbl');

    if (elT) elT.innerText = terbaca + '/' + totalPG;
    if (elB) elB.innerText = String(benar);
    if (elS) elS.innerText = String(salah);
    if (elSk) elSk.innerText = skorSkala.toFixed(1);
    if (elLbl) elLbl.innerText = (st.isItems.length > 0) ? 'Skor Total' : 'Skor PG';
};

window.renderDaftarHasilOMR = function() {
    let st = window._omrState;
    let listEl = document.getElementById('omr-result-list');
    if (!listEl) return;

    let html = '';
    let opsiList = ['A', 'B', 'C', 'D', 'E', '-'];

    st.pgItems.forEach(function(item, idx) {
        if (st.jenisLjk === 'ljk2' && idx === st.rowsPerCol) {
            html += '<div style="font-size:11px; font-weight:800; color:#b45309; background:#fef3c7; border:1px solid #fcd34d; padding:5px 10px; border-radius:7px; margin:6px 0;">📑 Kolom Kanan (No. ' + (st.rowsPerCol + 1) + ' – ' + st.pgItems.length + ')</div>';
        }

        let ans = st.detectedAns[idx];
        let isPGK = (item.type === 'PGK');
        let ansList = isPGK ? (Array.isArray(ans) ? ans : []) : ((ans && ans !== '-') ? [ans] : []);
        let adaJawab = ansList.length > 0;

        let isBenar = isPGK
            ? window.apakahJawabanPGKBenar(ansList, item.kunci, [])
            : (adaJawab && item.kunci.length > 0 && ansList[0] === item.kunci[0]);

        let kunciStr = item.kunci.length > 0 ? item.kunci.join(',') : '-';
        let btnsHtml = opsiList.map(function(opt) {
            let isPicked = (opt === '-') ? !adaJawab : (ansList.indexOf(opt) !== -1);
            let cls = 'omr-opt-btn';
            if (isPicked) cls += (opt === '-') ? ' is-empty-pick' : (isBenar ? ' is-right' : ' is-wrong');
            return '<button type="button" class="' + cls + '" onclick="window.koreksiManualSatuOMR(' + idx + ', \'' + opt + '\')">' + opt + '</button>';
        }).join('');

        let kunciElHtml = item.isCustom
            ? '<select title="Pilih Kunci PG Tambahan" onchange="window.ubahKunciCustomOMR(' + idx + ', this.value)" style="padding:2px 4px; font-size:11px; font-weight:800; border:1px solid #f59e0b; border-radius:5px; background:#fffbeb; color:#b45309;">' +
                  ['-', 'A', 'B', 'C', 'D', 'E'].map(function(k) {
                      return '<option value="' + k + '"' + (kunciStr === k ? ' selected' : '') + '>🔑 ' + k + '</option>';
                  }).join('') +
              '</select>'
            : '<div class="omr-row-key" title="Kunci Rekap Nilai">🔑 ' + kunciStr + '</div>';

        html +=
            '<div class="omr-row-item ' + (isBenar ? 'is-ok' : (adaJawab ? 'is-err' : 'is-blank')) + '">' +
                '<div class="omr-row-no">' + item.nomorPG + '</div>' +
                '<div class="omr-row-opts">' + btnsHtml + '</div>' +
                kunciElHtml +
                '<div class="omr-row-stat">' + (isBenar ? '✅' : '❌') + '</div>' +
            '</div>';
    });

    if (st.isItems && st.isItems.length > 0) {
        html += '<div style="font-size:11.5px; font-weight:800; color:#0b3954; background:#e0f2fe; border:1px solid #7dd3fc; padding:6px 10px; border-radius:8px; margin:10px 0 4px 0;">✍️ Isian / Essay (Input Manual Guru — ' + st.isItems.length + ' Soal)</div>';

        st.isItems.forEach(function(item, idx) {
            let entry = st.manualIsianData[idx] || { jawaban: '', benar: false, fraksi: 0 };
            let safeJwb = String(entry.jawaban || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;');
            let kunciHint = (item.kunci && item.kunci.length > 0) ? item.kunci.join(' | ') : '-';
            let safeHint = String(kunciHint).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

            let ctrlNilai = (item.type === 'Essay')
                ? '<input type="number" step="0.1" min="0" max="1" value="' + (Number(entry.fraksi) || 0).toFixed(1) + '" title="Skor fraksi 0.0 - 1.0" onchange="window.ubahInputIsianOMR(' + idx + ', \'fraksi\', this.value)" style="width:52px; padding:4px; text-align:center; border:1.5px solid #d97706; border-radius:6px; font-weight:800; font-size:11.5px;">'
                : '<label style="display:inline-flex; align-items:center; gap:4px; background:#ecfdf5; border:1px solid #6ee7b7; padding:4px 8px; border-radius:6px; font-size:11px; font-weight:800; color:#047857; cursor:pointer; flex-shrink:0;">' +
                      '<input type="checkbox" id="omr-is-chk-' + idx + '" ' + (entry.benar ? 'checked' : '') + ' onchange="window.ubahInputIsianOMR(' + idx + ', \'benar\', this.checked)" style="width:15px; height:15px; accent-color:#16a34a; cursor:pointer;"> Benar' +
                  '</label>';

            html +=
                '<div style="display:flex; flex-direction:column; gap:4px; background:#ffffff; border:1px solid #cbd5e1; border-left:3.5px solid #0284c7; border-radius:8px; padding:7px 9px; margin-bottom:6px;">' +
                    '<div style="display:flex; align-items:center; gap:6px;">' +
                        '<span style="font-weight:800; font-size:11.5px; color:#0b3954; min-width:34px;">IS ' + item.nomorIS + '</span>' +
                        '<input type="text" value="' + safeJwb + '" placeholder="Ketik jawaban isian siswa..." oninput="window.ubahInputIsianOMR(' + idx + ', \'jawaban\', this.value)" style="flex:1; min-width:0; padding:5px 8px; border:1px solid #cbd5e1; border-radius:6px; font-size:12px; font-weight:600;">' +
                        ctrlNilai +
                    '</div>' +
                    (kunciHint !== '-' ? '<div style="font-size:10px; color:#64748b; padding-left:40px;">🔑 Kunci: <b>' + safeHint + '</b></div>' : '') +
                '</div>';
        });
    }

    listEl.innerHTML = html || '<div style="text-align:center; padding:24px; color:#64748b;">Tidak ada item soal aktif. Atur Jml PG atau Jml Isian di atas.</div>';
    window.perbaruiStatistikSkorOMR();
};

window.simpanHasilOMRKeRekap = function() {
    let st = window._omrState;
    if (!st.kelas || !st.paket || !st.nama) {
        return alert("⚠️ Pilih nama siswa terlebih dahulu!");
    }
    if ((!st.pgItems || st.pgItems.length === 0) && (!st.isItems || st.isItems.length === 0)) {
        return alert("⚠️ Tidak ada item soal untuk disimpan.");
    }

    let safeKelas = window.sanitasiKeyRekapFirebase(st.kelas);
    let safePaket = window.sanitasiKeyRekapFirebase(st.paket);
    let safeNama = window.sanitasiKeyRekapFirebase(st.nama);

    let rekapPaketObj = window.ambilObjekRekapPaket(st.kelas, st.paket);
    let dataLama = window.ambilDataSiswaDiObjekRekap(rekapPaketObj, st.nama);

    let totalNilai = 0, totalMax = 0;
    let hasilDetail = [];
    let noUrut = 1;

    st.pgItems.forEach(function(item, idx) {
        let maxP = Number(item.maxPoin) || 0;
        let detVal = st.detectedAns[idx];
        let poin = 0, ansStr = '-', status = 'Salah';

        if (item.type === 'PGK') {
            let arrAns = Array.isArray(detVal) ? detVal : [];
            ansStr = arrAns.length > 0 ? arrAns.join(', ') : '-';
            if (window.apakahJawabanPGKBenar(arrAns, item.kunci, [])) {
                poin = maxP; status = 'Benar Sempurna';
            }
        } else {
            ansStr = (detVal && detVal !== '-') ? String(detVal) : '-';
            if (ansStr !== '-' && item.kunci.length > 0 && ansStr === item.kunci[0]) {
                poin = maxP; status = 'Benar';
            }
        }

        totalNilai += poin;
        totalMax += maxP;
        hasilDetail.push({
            nomor: noUrut++,
            soal: item.question || ('Soal PG ' + item.nomorPG),
            tipe: item.type,
            kunci: item.kunci || [],
            jawabSiswa: ansStr,
            jawabanSiswa: ansStr,
            pembahasan: 'Hasil Scan OMR (' + (st.jenisLjk === 'ljk2' ? 'LJK 2' : 'LJK 1') + ').',
            poin: poin,
            poinDidapat: poin,
            maxPoin: maxP,
            status: status
        });
    });

    st.isItems.forEach(function(item, idx) {
        let maxP = Number(item.maxPoin) || 0;
        let entry = st.manualIsianData[idx] || { jawaban: '', benar: false, fraksi: 0 };
        let ansStr = String(entry.jawaban || '').trim() || '-';
        let poin = 0, status = 'Salah';

        if (item.type === 'Essay') {
            let frak = Math.max(0, Math.min(1, Number(entry.fraksi) || 0));
            poin = frak * maxP;
            status = frak >= 1 ? 'Benar Sempurna' : (frak > 0 ? 'Benar Parsial' : 'Salah');
        } else {
            poin = entry.benar ? maxP : 0;
            status = entry.benar ? 'Benar' : 'Salah';
        }

        totalNilai += poin;
        totalMax += maxP;
        hasilDetail.push({
            nomor: noUrut++,
            soal: item.question || ('Isian ' + item.nomorIS),
            tipe: item.type,
            kunci: item.kunci || [],
            jawabSiswa: ansStr,
            jawabanSiswa: ansStr,
            pembahasan: 'Input Manual Scanner LJK.',
            poin: poin,
            poinDidapat: poin,
            maxPoin: maxP,
            status: status
        });
    });

    let canv = document.getElementById('omr-photo-canvas');
    if (canv && st.baseCanvas) {
        try {
            window._ljkPreviewPhotoMap[safeKelas + '__' + safePaket + '__' + safeNama] = canv.toDataURL('image/jpeg', 0.72);
        } catch (e) {}
    }

    let nilaiSkala = totalMax > 0 ? ((totalNilai / totalMax) * 100) : 0;
    let sampelPaket = Object.values(rekapPaketObj || {})[0];
    let paketAsliLabel = (sampelPaket && sampelPaket.paketAsli) ? sampelPaket.paketAsli : st.paket;

    let payload = {
        namaAsli: st.nama,
        kelasAsli: st.kelas,
        paketAsli: paketAsliLabel,
        nilaiAkhir: parseFloat(nilaiSkala.toFixed(2)),
        waktuKumpul: new Date().toISOString(),
        detail: hasilDetail,
        rincian: hasilDetail,
        pelanggaran: (dataLama && dataLama.pelanggaran) ? dataLama.pelanggaran : 0,
        sudahDikoreksi: true
    };

    let btnSimpan = document.getElementById('btn-simpan-omr-rekap');
    let oldTxt = btnSimpan ? btnSimpan.innerHTML : '💾 Simpan ke Rekap Nilai';
    if (btnSimpan) { btnSimpan.disabled = true; btnSimpan.innerHTML = '⏳ Menyimpan...'; }

    let pathDB = 'admin_rekap_nilai/' + safeKelas + '/' + safePaket + '/' + safeNama;

    let selesaiSimpan = function() {
        if (!window.adminRekapNilaiData[safeKelas]) window.adminRekapNilaiData[safeKelas] = {};
        if (!window.adminRekapNilaiData[safeKelas][safePaket]) window.adminRekapNilaiData[safeKelas][safePaket] = {};
        window.adminRekapNilaiData[safeKelas][safePaket][safeNama] = payload;

        if (btnSimpan) { btnSimpan.disabled = false; btnSimpan.innerHTML = oldTxt; }
        window.renderRekapNilai();
        if (typeof window.renderLedgerSiswa === 'function') window.renderLedgerSiswa();
        if (typeof window.renderRemedialTabAdmin === 'function') window.renderRemedialTabAdmin();

        let daftarSiswa = (window.adminData && Array.isArray(window.adminData[st.kelas])) ? window.adminData[st.kelas].slice().sort() : [];
        let rekapTerbaru = window.ambilObjekRekapPaket(st.kelas, st.paket);
        let siswaBerikut = daftarSiswa.find(function(n) {
            return n !== st.nama && !window.ambilDataSiswaDiObjekRekap(rekapTerbaru, n);
        });

        let toast = document.createElement('div');
        toast.innerText = '✅ Skor ' + st.nama + ' (' + payload.nilaiAkhir + ') tersimpan ke Rekap Nilai!';
        toast.style.cssText = "position:fixed; top:20px; left:50%; transform:translateX(-50%); background:#060608; color:#00E1FF; border:1.5px solid #00E1FF; padding:10px 20px; border-radius:30px; font-family:'Poppins', sans-serif; font-size:12.5px; font-weight:700; box-shadow:0 6px 20px rgba(0,0,0,0.28); z-index:9999999;";
        document.body.appendChild(toast);
        setTimeout(function() { toast.remove(); }, 2400);

        if (siswaBerikut) {
            st.baseCanvas = null;
            st.cornersLeft = null;
            st.cornersRight = null;
            st.snappedColLeft = null;
            st.snappedRowLeft = null;
            st.snappedColRight = null;
            st.snappedRowRight = null;
            st.detectedAns = {};
            st.autoDetected = false;
            st.manualEditMode = false;
            let emptyEl = document.getElementById('omr-empty-photo');
            let canvEl = document.getElementById('omr-photo-canvas');
            if (emptyEl) emptyEl.style.display = 'flex';
            if (canvEl) canvEl.style.display = 'none';
            window.bukaModalScannerOMR(st.kelas, st.paket, siswaBerikut, false);
        } else {
            window.tutupModal('modal-scanner-omr');
        }
    };

    if (typeof window.kirimNilaiUjianAmanKeDB === 'function') {
        window.kirimNilaiUjianAmanKeDB(pathDB, payload, selesaiSimpan, function(err) {
            if (btnSimpan) { btnSimpan.disabled = false; btnSimpan.innerHTML = oldTxt; }
            alert('❌ Gagal menyimpan hasil scan OMR: ' + (err ? err.message : 'Periksa koneksi internet.'));
        });
    } else {
        selesaiSimpan();
    }
};

// =========================================================================
// 6. KOREKSI & EDIT JAWABAN SISWA LENGKAP (PG, PGK, IS, ESSAY, & FOTO LJK)
// =========================================================================
window.modeTampilanKoreksiPG = false;
window._tampilFotoLJKKoreksi = false;

window.bukaKoreksiUjian = function(btnElement) {
    let k = btnElement.getAttribute('data-k');
    let p = btnElement.getAttribute('data-p');
    let n = btnElement.getAttribute('data-n');
    window.tempKoreksiTarget = { kelas: k, paket: p };
    window.modeTampilanKoreksiPG = false;
    window._tampilFotoLJKKoreksi = false;
    window.muatDataKoreksi(n);
};

window.gantiSiswaKoreksi = function() {
    let n = document.getElementById('koreksi-select-siswa').value;
    window._tampilFotoLJKKoreksi = false;
    window.muatDataKoreksi(n);
};

window.centangSemuaKoreksi = function() {
    if (window.modeTampilanKoreksiPG) {
        document.querySelectorAll('#koreksi-section-pg-pgk input[type="checkbox"][id^="chk-koreksi-pg-"]').forEach(function(chk) {
            chk.checked = true;
        });
        document.querySelectorAll('#koreksi-section-pg-pgk input[type="number"][id^="input-koreksi-pgk-"]').forEach(function(inp) {
            inp.value = "1.00";
        });
    } else {
        document.querySelectorAll('#koreksi-section-is-essay input[type="checkbox"][id^="chk-koreksi-"]').forEach(function(chk) {
            chk.checked = true;
        });
        document.querySelectorAll('#koreksi-section-is-essay input[type="number"][id^="input-koreksi-"]').forEach(function(inp) {
            inp.value = "1.00";
        });
    }
    window.hitungSkorLiveKoreksi();
};

window.pastikanTombolPGKoreksiAda = function() {
    let btnExisting = document.getElementById('btn-toggle-koreksi-pg');
    if (btnExisting) return btnExisting;

    let btnCentang = document.querySelector('#modal-koreksi-ujian button[onclick*="centangSemuaKoreksi"]');
    if (!btnCentang || !btnCentang.parentElement) return null;

    let barKontrol = btnCentang.parentElement;
    let grupKanan = document.createElement('div');
    grupKanan.style.cssText = 'display:flex; align-items:center; gap:6px; flex-wrap:wrap;';

    let btnFoto = document.createElement('button');
    btnFoto.type = 'button';
    btnFoto.id = 'btn-toggle-foto-ljk';
    btnFoto.className = 'btn-action';
    btnFoto.style.cssText = 'display:none; background:#16a085; width:auto; padding:6px 12px; font-size:11.5px; border-radius:6px; color:white; cursor:pointer;';
    btnFoto.innerHTML = '🖼️ Foto LJK';
    btnFoto.onclick = function() { window.togglePreviewFotoLJKKoreksi(); };

    let btnScanUlang = document.createElement('button');
    btnScanUlang.type = 'button';
    btnScanUlang.id = 'btn-rescan-ljk-koreksi';
    btnScanUlang.className = 'btn-action';
    btnScanUlang.style.cssText = 'background:#8e44ad; width:auto; padding:6px 12px; font-size:11.5px; border-radius:6px; color:white; cursor:pointer;';
    btnScanUlang.innerHTML = '📷 Scan LJK';
    btnScanUlang.title = 'Scan / Upload ulang foto LJK untuk siswa ini';
    btnScanUlang.onclick = function() {
        let t = window.tempKoreksiTarget;
        if (!t || !t.data) return;
        window.triggerUploadLJK(t.data.kelasAsli || t.kelas, t.data.paketAsli || t.paket, t.data.namaAsli || t.nama);
    };

    let btnPG = document.createElement('button');
    btnPG.type = 'button';
    btnPG.id = 'btn-toggle-koreksi-pg';
    btnPG.className = 'btn-action';
    btnPG.style.cssText = 'background:#2980b9; width:auto; padding:6px 14px; font-size:12px; border-radius:6px; display:flex; align-items:center; gap:6px; color:white; box-shadow:0 2px 5px rgba(41,128,185,0.3); cursor:pointer;';
    btnPG.innerHTML = '📋 PG & PGK';
    btnPG.onclick = function() {
        window.toggleTampilanPGKoreksi();
    };

    barKontrol.insertBefore(grupKanan, btnCentang);
    grupKanan.appendChild(btnFoto);
    grupKanan.appendChild(btnScanUlang);
    grupKanan.appendChild(btnPG);
    grupKanan.appendChild(btnCentang);
    return btnPG;
};

window.togglePreviewFotoLJKKoreksi = function() {
    let box = document.getElementById('koreksi-foto-ljk-box');
    if (!box) return;
    window._tampilFotoLJKKoreksi = !window._tampilFotoLJKKoreksi;
    box.style.display = window._tampilFotoLJKKoreksi ? 'block' : 'none';
};

window.toggleTampilanPGKoreksi = function(forceModePG) {
    if (typeof forceModePG === "boolean") {
        window.modeTampilanKoreksiPG = forceModePG;
    } else {
        window.modeTampilanKoreksiPG = !window.modeTampilanKoreksiPG;
    }

    let secISEssay = document.getElementById('koreksi-section-is-essay');
    let secPG = document.getElementById('koreksi-section-pg-pgk');
    let btnPG = document.getElementById('btn-toggle-koreksi-pg');
    let jmlPG = btnPG ? (btnPG.getAttribute('data-jml-pg') || '0') : '0';

    if (window.modeTampilanKoreksiPG) {
        if (secISEssay) secISEssay.style.display = 'none';
        if (secPG) secPG.style.display = 'flex';
        if (btnPG) {
            btnPG.style.background = '#0b3954';
            btnPG.style.border = '2px solid #f1c40f';
            btnPG.innerHTML = '✍️ Edit IS & Essay';
        }
    } else {
        if (secISEssay) secISEssay.style.display = 'flex';
        if (secPG) secPG.style.display = 'none';
        if (btnPG) {
            btnPG.style.background = '#2980b9';
            btnPG.style.border = 'none';
            btnPG.innerHTML = '📋 Edit PG & PGK (' + jmlPG + ')';
        }
    }

    let grid = document.getElementById('koreksi-grid-container');
    if (grid && grid.parentElement) {
        grid.parentElement.scrollTo({ top: 0, behavior: 'smooth' });
    }
};

// --- HANDLER EDIT LANGSUNG JAWABAN SISWA OLEH ADMIN (PG, PGK, IS, ESSAY) ---
window.ubahJawabanSiswaKoreksiPG = function(idx, hurufBaru) {
    let t = window.tempKoreksiTarget;
    if (!t || !t.data || !t.data.detail || !t.data.detail[idx]) return;
    let h = t.data.detail[idx];

    h.jawabSiswa = hurufBaru;
    h.jawabanSiswa = hurufBaru;

    let normKey = window.normalisasiKunciPGK(h.kunci, []);
    let isBenar = (hurufBaru !== '-' && normKey.length > 0 && hurufBaru === normKey[0]);

    let chk = document.getElementById('chk-koreksi-pg-' + idx);
    if (chk) chk.checked = isBenar;

    document.querySelectorAll('.btn-edit-pg-' + idx).forEach(function(b) {
        let valB = b.getAttribute('data-opt');
        let aktif = (valB === hurufBaru);
        b.style.background = aktif ? (isBenar ? '#16a34a' : (hurufBaru === '-' ? '#64748b' : '#dc2626')) : '#ffffff';
        b.style.color = aktif ? '#ffffff' : '#334155';
        b.style.borderColor = aktif ? '#0f172a' : '#cbd5e1';
    });

    window.segarkanBadgeKartuPGKoreksi(idx);
    window.hitungSkorLiveKoreksi();
};

window.ubahJawabanSiswaKoreksiPGK = function(idx) {
    let t = window.tempKoreksiTarget;
    if (!t || !t.data || !t.data.detail || !t.data.detail[idx]) return;
    let h = t.data.detail[idx];

    let picked = [];
    document.querySelectorAll('.chk-edit-pgk-' + idx).forEach(function(cb) {
        if (cb.checked) picked.push(cb.value);
    });
    picked.sort();

    let strVal = picked.length > 0 ? picked.join(', ') : '-';
    h.jawabSiswa = strVal;
    h.jawabanSiswa = strVal;

    let isBenarSempurna = window.apakahJawabanPGKBenar(picked, h.kunci, []);
    let inpFrak = document.getElementById('input-koreksi-pgk-' + idx);
    if (inpFrak) {
        inpFrak.value = isBenarSempurna ? '1.00' : '0.00';
    }

    window.segarkanBadgeKartuPGKoreksi(idx);
    window.hitungSkorLiveKoreksi();
};

window.segarkanBadgeKartuPGKoreksi = function(idx) {
    let t = window.tempKoreksiTarget;
    if (!t || !t.data || !t.data.detail || !t.data.detail[idx]) return;
    let h = t.data.detail[idx];
    let tipeUpper = String(h.tipe || h.type || 'PG').toUpperCase();
    let maxP = Number(h.maxPoin) || 0;
    let pDidapat = 0;

    if (tipeUpper === 'PGK') {
        let inp = document.getElementById('input-koreksi-pgk-' + idx);
        let val = inp ? Math.max(0, Math.min(1, parseFloat(inp.value) || 0)) : 0;
        pDidapat = val * maxP;
    } else {
        let chk = document.getElementById('chk-koreksi-pg-' + idx);
        pDidapat = (chk && chk.checked) ? maxP : 0;
    }

    let isBenar = pDidapat > 0;
    let card = document.getElementById('card-koreksi-pg-' + idx);
    if (card) card.style.borderLeftColor = isBenar ? '#27ae60' : '#e74c3c';

    let badge = document.getElementById('badge-koreksi-pg-' + idx);
    if (badge) {
        if (isBenar) {
            badge.style.background = '#d4edda';
            badge.style.color = '#155724';
            badge.innerText = '✅ Benar (+' + pDidapat.toFixed(2) + ' / ' + maxP.toFixed(2) + ' pt)';
        } else {
            badge.style.background = '#f8d7da';
            badge.style.color = '#721c24';
            badge.innerText = '❌ Salah (0 / ' + maxP.toFixed(2) + ' pt)';
        }
    }
};

window.ubahTeksJawabanSiswaKoreksi = function(idx, teksBaru, tipe) {
    let t = window.tempKoreksiTarget;
    if (!t || !t.data || !t.data.detail || !t.data.detail[idx]) return;
    let h = t.data.detail[idx];
    h.jawabSiswa = teksBaru;
    h.jawabanSiswa = teksBaru;

    // Jika soal Isian Singkat, otomatis centang BENAR bila ketikan admin cocok dengan kunci
    if (tipe === 'IS') {
        let chk = document.getElementById('chk-koreksi-' + idx);
        if (chk) {
            let cocok = window.cocokkanJawabanIsianLJK(teksBaru, h.kunci);
            if (cocok) chk.checked = true;
            else if (!String(teksBaru || '').trim()) chk.checked = false;
        }
        window.hitungSkorLiveKoreksi();
    }
};

window.inisialisasiDetailKosongDariBankSoal = function() {
    let t = window.tempKoreksiTarget;
    if (!t || !t.data) return;

    let labelPaketTampil = t.data.paketAsli || t.paket;
    let safePkt = window.sanitasiKeyRekapFirebase(labelPaketTampil);
    let bankData = (window.adminBankUjianData && (window.adminBankUjianData[t.paket] || window.adminBankUjianData[labelPaketTampil] || window.adminBankUjianData[safePkt])) || null;
    if (!bankData || !bankData.soal) {
        return alert("⚠️ Bank Soal tidak ditemukan untuk paket ujian ini.");
    }

    let soalArr = window.normalisasiSoalUjianCBT(bankData.soal);
    let bobot = window.hitungBobotIdealUjian(bankData, soalArr);
    t.data.detail = soalArr.map(function(q, idx) {
        return {
            nomor: idx + 1,
            soal: q.question || "",
            tipe: q.type,
            kunci: q.correct || [],
            jawabSiswa: (q.type === 'PG' || q.type === 'PGK') ? '-' : '',
            jawabanSiswa: (q.type === 'PG' || q.type === 'PGK') ? '-' : '',
            pembahasan: q.explanation || "Tidak ada pembahasan.",
            poin: 0,
            poinDidapat: 0,
            maxPoin: bobot[q.type] || 0,
            status: (q.type === 'Essay' || q.type === 'IS') ? 'Menunggu Guru' : 'Salah'
        };
    });
    t.data.rincian = t.data.detail;
    window.muatDataKoreksi(t.nama);
};

window.muatDataKoreksi = function(namaSiswa) {
    let t = window.tempKoreksiTarget;
    if (!t || !t.kelas || !t.paket) return;

    let paketMap = window.ambilObjekRekapPaket(t.kelas, t.paket);
    let dataSiswa = paketMap[namaSiswa] || window.ambilDataSiswaDiObjekRekap(paketMap, namaSiswa);
    if (!dataSiswa) return;

    let matchedKey = Object.keys(paketMap).find(function(k) {
        return paketMap[k] === dataSiswa;
    }) || namaSiswa;

    if (!dataSiswa.detail && dataSiswa.rincian) dataSiswa.detail = dataSiswa.rincian;
    if (!Array.isArray(dataSiswa.detail)) dataSiswa.detail = Object.values(dataSiswa.detail || {});

    let labelKelasTampil = dataSiswa.kelasAsli || t.kelas;
    let labelPaketTampil = dataSiswa.paketAsli || t.paket;
    let safeKls = window.sanitasiKeyRekapFirebase(labelKelasTampil);
    let safePkt = window.sanitasiKeyRekapFirebase(labelPaketTampil);
    let safeNama = window.sanitasiKeyRekapFirebase(dataSiswa.namaAsli || matchedKey);

    let bankData = (window.adminBankUjianData && (window.adminBankUjianData[t.paket] || window.adminBankUjianData[labelPaketTampil] || window.adminBankUjianData[safePkt])) || null;
    let bankSoal = (bankData && Array.isArray(bankData.soal) && bankData.soal.length > 0) ? bankData.soal : [];

    if (bankSoal.length > 0 && dataSiswa.detail.length > 0 && typeof window.sinkronkanDetailSiswaKeBankUjian === "function") {
        let tersinkron = window.sinkronkanDetailSiswaKeBankUjian(dataSiswa.detail, bankSoal);
        let hasilUrut = [];
        tersinkron.forEach(function(item, bIdx) {
            let qBank = bankSoal[bIdx] || {};
            if (item) {
                item.nomor = bIdx + 1;
                if (!item.soal && (qBank.question || qBank.soal)) item.soal = qBank.question || qBank.soal;
                if ((!item.pembahasan || item.pembahasan === "Tidak ada pembahasan.") && qBank.explanation) item.pembahasan = qBank.explanation;
                if ((!item.kunci || item.kunci.length === 0) && (qBank.correct || qBank.kunci)) item.kunci = qBank.correct || qBank.kunci;
                hasilUrut.push(item);
            }
        });
        if (hasilUrut.length > 0) {
            dataSiswa.detail = hasilUrut;
        }
    } else {
        dataSiswa.detail.sort(function(a, b) {
            return (Number(a.nomor) || 0) - (Number(b.nomor) || 0);
        });
    }

    t.nama = matchedKey;
    t.data = dataSiswa;

    let sel = document.getElementById('koreksi-select-siswa');
    let allStudents = Object.keys(paketMap).sort(function(a, b) {
        let namaA = (paketMap[a] && paketMap[a].namaAsli) ? paketMap[a].namaAsli : a;
        let namaB = (paketMap[b] && paketMap[b].namaAsli) ? paketMap[b].namaAsli : b;
        return namaA.localeCompare(namaB);
    });
    let opt = '';
    allStudents.forEach(function(s) {
        let lblSiswa = (paketMap[s] && paketMap[s].namaAsli) ? paketMap[s].namaAsli : s;
        opt += '<option value="' + s.replace(/"/g, '&quot;') + '" ' + (s === matchedKey ? 'selected' : '') + '>' + lblSiswa + '</option>';
    });
    if (sel) sel.innerHTML = opt;

    let badgePelanggaran = dataSiswa.pelanggaran > 0
        ? '<span style="background:#e74c3c; color:white; padding:2px 8px; border-radius:12px; font-size:10px; font-weight:bold;">⚠️ ' + dataSiswa.pelanggaran + 'x Pelanggaran</span>'
        : '<span style="background:#27ae60; color:white; padding:2px 8px; border-radius:12px; font-size:10px; font-weight:bold;">✅ Aman</span>';
    let badgeEl = document.getElementById('koreksi-info-badges');
    if (badgeEl) {
        badgeEl.innerHTML = '<span style="background:#2980b9; color:white; padding:2px 8px; border-radius:12px; font-size:10px; font-weight:bold;">' + labelKelasTampil + '</span> <span style="background:#8e44ad; color:white; padding:2px 8px; border-radius:12px; font-size:10px; font-weight:bold;">' + labelPaketTampil + '</span> ' + badgePelanggaran;
    }

    let grid = document.getElementById('koreksi-grid-container');
    let bobotIdeal = window.hitungBobotIdealUjian(bankData, dataSiswa.detail);
    let maxPoinPG = bobotIdeal.PG;
    let maxPoinPGK = bobotIdeal.PGK;
    let maxPoinIS = bobotIdeal.IS;
    let maxPoinEssay = bobotIdeal.Essay;

    let escAttr = function(s) {
        return String(s === undefined || s === null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    };

    let grupBelumBenar = [];
    let grupSudahBenar = [];
    let grupPGdanPGK = [];

    dataSiswa.detail.forEach(function(h, idx) {
        if (h.poinDidapat === undefined && h.poin !== undefined) h.poinDidapat = h.poin;
        if (h.jawabSiswa === undefined && h.jawabanSiswa !== undefined) h.jawabSiswa = h.jawabanSiswa;
        let tipeNorm = String(h.tipe || h.type || 'PG').trim();
        let tipeUpper = tipeNorm.toUpperCase();
        let isEssay = (tipeUpper === 'ESSAY' || tipeUpper === 'ESAI' || tipeUpper === 'URAIAN');
        let isIS = (tipeUpper === 'IS' || tipeUpper === 'ISIAN' || tipeUpper === 'SHORT_ANSWER');
        let nomorUrut = h.nomor || (idx + 1);

        if (isIS || isEssay) {
            let defaultMaxP = isEssay ? maxPoinEssay : maxPoinIS;
            let maxP = (h.maxPoin !== undefined && Number(h.maxPoin) > 0) ? Number(h.maxPoin) : defaultMaxP;
            h.maxPoin = maxP;
            let fraksiSkor = maxP > 0 ? ((Number(h.poinDidapat) || 0) / maxP) : 0;
            if (fraksiSkor > 1) fraksiSkor = 1;
            if (fraksiSkor < 0) fraksiSkor = 0;

            let sudahBenar = isEssay ? (fraksiSkor >= 1 && h.status !== 'Menunggu Guru') : ((Number(h.poinDidapat) || 0) > 0);
            let rawAnsTeks = (h.jawabSiswa === '-' || h.jawabSiswa === undefined || h.jawabSiswa === null) ? '' : String(h.jawabSiswa);

            let inputJawabanHtml = isEssay
                ? '<textarea id="edit-jwb-koreksi-' + idx + '" rows="3" placeholder="(Kosong / tidak terbaca — ketik atau edit jawaban siswa di sini...)" style="width:100%; box-sizing:border-box; padding:8px; font-size:13px; font-weight:600; color:#1e293b; border:1.5px solid #cbd5e1; border-radius:6px; font-family:inherit; resize:vertical;" oninput="window.ubahTeksJawabanSiswaKoreksi(' + idx + ', this.value, \'Essay\')">' + escAttr(rawAnsTeks) + '</textarea>'
                : '<input type="text" id="edit-jwb-koreksi-' + idx + '" value="' + escAttr(rawAnsTeks) + '" placeholder="(Kosong / tidak terbaca — ketik di sini...)" style="width:100%; box-sizing:border-box; padding:8px; font-size:13.5px; font-weight:700; color:#c0392b; border:1.5px solid #cbd5e1; border-radius:6px;" oninput="window.ubahTeksJawabanSiswaKoreksi(' + idx + ', this.value, \'IS\')">';

            let uiKoreksiGuru = '';
            if (isEssay) {
                uiKoreksiGuru = '<div style="flex:0.85; min-width:210px; background:#fdf2e9; border:1px solid #edbb99; border-radius:6px; padding:10px; display:flex; justify-content:space-between; align-items:center;">' +
                    '<div><div style="font-size:10px; font-weight:bold; color:#d35400; margin-bottom:3px; text-transform:uppercase;">Koreksi Essay</div><div style="font-size:11px; color:#ba4a00;">Skor fraksi (0.0 - 1.0)</div></div>' +
                    '<input type="number" id="input-koreksi-' + idx + '" step="0.1" min="0" max="1" value="' + fraksiSkor.toFixed(2) + '" style="width:64px; padding:5px; text-align:center; font-weight:bold; border:2px solid #d35400; border-radius:4px; color:#d35400; background:white; font-size:14px;" oninput="window.hitungSkorLiveKoreksi()">' +
                '</div>';
            } else {
                let isChecked = ((Number(h.poinDidapat) || 0) > 0) ? 'checked' : '';
                uiKoreksiGuru = '<div style="flex:0.85; min-width:210px; background:#eafaf1; border:1px solid #a9dfbf; border-radius:6px; padding:10px; display:flex; justify-content:space-between; align-items:center;">' +
                    '<div><div style="font-size:10px; font-weight:bold; color:#27ae60; margin-bottom:3px; text-transform:uppercase;">Koreksi Guru</div><div style="font-size:11px; color:#1e8449;">Centang jika benar</div></div>' +
                    '<label style="cursor:pointer; display:flex; align-items:center; gap:8px; background:white; padding:6px 10px; border-radius:6px; border:1px solid #27ae60;">' +
                        '<span style="font-size:12px; font-weight:bold; color:#27ae60;">BENAR</span>' +
                        '<input type="checkbox" id="chk-koreksi-' + idx + '" style="width:20px; height:20px; cursor:pointer; accent-color:#16a085;" onchange="window.hitungSkorLiveKoreksi()" ' + isChecked + '>' +
                    '</label>' +
                '</div>';
            }

            let kunciArr = Array.isArray(h.kunci) ? h.kunci : [h.kunci || '-'];
            let borderLeftColor = sudahBenar ? '#27ae60' : '#e67e22';
            let cardHTML = '<div style="background:#ffffff; border:1px solid #e1e8ed; border-left:5px solid ' + borderLeftColor + '; border-radius:8px; overflow:hidden; box-shadow:0 2px 4px rgba(0,0,0,0.02);">' +
                '<div style="background:#f8f9fa; padding:8px 15px; border-bottom:1px solid #e1e8ed; display:flex; justify-content:space-between; align-items:center;">' +
                    '<span style="font-weight:bold; color:#2c3e50; font-size:13px;">Soal ' + nomorUrut + ' <span style="font-size:11px; color:#7f8c8d; font-weight:normal; margin-left:5px;">(' + (isEssay ? 'Essay' : 'IS') + ')</span></span>' +
                    '<span style="background:#ecf0f1; color:#34495e; padding:3px 10px; border-radius:12px; font-size:11px; font-weight:bold;">Maks: ' + maxP.toFixed(2) + ' pt</span>' +
                '</div>' +
                '<div style="padding:12px 15px;">' +
                    '<div style="font-size:14px; color:#2c3e50; margin-bottom:12px; line-height:1.4;">' + (h.soal || '') + '</div>' +
                    '<div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:12px;">' +
                        '<div style="flex:1.25; min-width:220px; background:#fdfefe; border:1px solid #d5dbdb; border-radius:6px; padding:10px;">' +
                            '<div style="font-size:10px; font-weight:bold; color:#7f8c8d; margin-bottom:5px; text-transform:uppercase;">✏️ Jawaban Siswa (Bisa Diedit Admin)</div>' +
                            inputJawabanHtml +
                        '</div>' +
                        uiKoreksiGuru +
                    '</div>' +
                    '<div style="background:#f4f6f6; border-radius:6px; padding:10px 12px; font-size:12px; color:#34495e; border-left:3px solid #3498db;">' +
                        '<strong style="color:#2980b9;">💡 Kunci: ' + kunciArr.join(' | ') + '</strong> <br>' +
                        '<div style="margin-top:4px; line-height:1.4;">' + (h.pembahasan || '') + '</div>' +
                    '</div>' +
                '</div>' +
            '</div>';

            if (sudahBenar) grupSudahBenar.push(cardHTML);
            else grupBelumBenar.push(cardHTML);
        } else {
            // KARTU PG & PGK (SEKARANG BISA DIEDIT LANGSUNG OLEH ADMIN)
            let isPGK = (tipeUpper === 'PGK');
            let labelTipePG = isPGK ? 'PGK' : 'PG';
            let defaultMaxPG = isPGK ? maxPoinPGK : maxPoinPG;
            let pMax = (h.maxPoin !== undefined && Number(h.maxPoin) > 0) ? Number(h.maxPoin) : defaultMaxPG;
            h.maxPoin = pMax;
            let pDidapat = Number(h.poinDidapat !== undefined ? h.poinDidapat : (h.poin || 0)) || 0;
            let isBenarPG = pDidapat > 0 || h.status === "Benar" || h.status === "Benar Sempurna";
            let borderColPG = isBenarPG ? "#27ae60" : "#e74c3c";

            let badgeStatusPG = isBenarPG
                ? '<span id="badge-koreksi-pg-' + idx + '" style="background:#d4edda; color:#155724; padding:3px 10px; border-radius:12px; font-size:11px; font-weight:800;">✅ Benar (+' + pDidapat.toFixed(2) + ' / ' + pMax.toFixed(2) + ' pt)</span>'
                : '<span id="badge-koreksi-pg-' + idx + '" style="background:#f8d7da; color:#721c24; padding:3px 10px; border-radius:12px; font-size:11px; font-weight:800;">❌ Salah (0 / ' + pMax.toFixed(2) + ' pt)</span>';

            let rawJwbPG = h.jawabSiswa !== undefined ? h.jawabSiswa : (h.jawabanSiswa || "-");
            let normJwbArr = window.normalisasiKunciPGK(rawJwbPG, []);
            let jwbHurufPG = normJwbArr.length > 0 ? normJwbArr[0] : '-';
            let rawKunciPG = h.kunci || [];
            let strKunciPG = Array.isArray(rawKunciPG) ? rawKunciPG.join(", ") : String(rawKunciPG || "-");

            let kontrolEditPG = '';
            if (!isPGK) {
                let btns = ['-', 'A', 'B', 'C', 'D', 'E'].map(function(optL) {
                    let aktif = (jwbHurufPG === optL);
                    let bgBtn = aktif ? (isBenarPG ? '#16a34a' : (optL === '-' ? '#64748b' : '#dc2626')) : '#ffffff';
                    let colBtn = aktif ? '#ffffff' : '#334155';
                    let brdBtn = aktif ? '#0f172a' : '#cbd5e1';
                    return '<button type="button" class="btn-edit-pg-' + idx + '" data-opt="' + optL + '" onclick="window.ubahJawabanSiswaKoreksiPG(' + idx + ', \'' + optL + '\')" style="width:32px; height:30px; border-radius:6px; border:1.5px solid ' + brdBtn + '; background:' + bgBtn + '; color:' + colBtn + '; font-weight:800; font-size:12px; cursor:pointer;">' + optL + '</button>';
                }).join('');

                kontrolEditPG =
                    '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">' +
                        '<div style="display:flex; gap:5px; flex-wrap:wrap;">' + btns + '</div>' +
                        '<label style="cursor:pointer; display:inline-flex; align-items:center; gap:5px; background:#ffffff; padding:4px 8px; border-radius:6px; border:1px solid #27ae60; font-size:11px; font-weight:800; color:#15803d;">' +
                            '<input type="checkbox" id="chk-koreksi-pg-' + idx + '" ' + (isBenarPG ? 'checked' : '') + ' style="width:16px; height:16px; accent-color:#16a085; cursor:pointer;" onchange="window.segarkanBadgeKartuPGKoreksi(' + idx + '); window.hitungSkorLiveKoreksi();"> BENAR' +
                        '</label>' +
                    '</div>';
            } else {
                let frakPGK = pMax > 0 ? Math.max(0, Math.min(1, pDidapat / pMax)) : 0;
                let checks = ['A', 'B', 'C', 'D', 'E'].map(function(optL) {
                    let isCk = normJwbArr.indexOf(optL) !== -1;
                    return '<label style="display:inline-flex; align-items:center; gap:4px; background:#ffffff; border:1.5px solid #cbd5e1; border-radius:6px; padding:4px 8px; font-size:12px; font-weight:800; color:#1e293b; cursor:pointer;">' +
                        '<input type="checkbox" class="chk-edit-pgk-' + idx + '" value="' + optL + '" ' + (isCk ? 'checked' : '') + ' style="accent-color:#8e44ad; cursor:pointer;" onchange="window.ubahJawabanSiswaKoreksiPGK(' + idx + ')"> ' + optL +
                    '</label>';
                }).join('');

                kontrolEditPG =
                    '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">' +
                        '<div style="display:flex; gap:5px; flex-wrap:wrap;">' + checks + '</div>' +
                        '<div style="display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:800; color:#7e22ce;">' +
                            '<span>Skor (0-1):</span>' +
                            '<input type="number" id="input-koreksi-pgk-' + idx + '" step="0.1" min="0" max="1" value="' + frakPGK.toFixed(2) + '" style="width:58px; padding:4px; text-align:center; font-weight:800; border:1.5px solid #8e44ad; border-radius:6px;" oninput="window.segarkanBadgeKartuPGKoreksi(' + idx + '); window.hitungSkorLiveKoreksi();">' +
                        '</div>' +
                    '</div>';
            }

            let cardPGHTML =
                '<div id="card-koreksi-pg-' + idx + '" style="background:white; border:1px solid #cbd5e1; border-left:5px solid ' + borderColPG + '; border-radius:10px; padding:14px 16px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">' +
                    '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1px solid #f1f5f9; padding-bottom:8px; margin-bottom:10px;">' +
                        '<span style="font-weight:800; color:#0b3954; font-size:13px;">Soal Nomor ' + nomorUrut + ' <span style="background:#eef2f7; color:#475569; padding:2px 8px; border-radius:6px; font-size:11px; margin-left:6px;">Tipe: ' + labelTipePG + '</span></span>' +
                        badgeStatusPG +
                    '</div>' +
                    '<div style="font-size:14px; color:#1e293b; line-height:1.5; margin-bottom:12px; font-weight:600;">' + (h.soal || "-") + '</div>' +
                    '<div style="display:grid; grid-template-columns:1.5fr 1fr; gap:10px; margin-bottom:10px;">' +
                        '<div style="background:#f8fafc; border:1px solid #cbd5e1; padding:10px 12px; border-radius:8px;">' +
                            '<div style="font-size:10px; font-weight:800; color:#475569; text-transform:uppercase; margin-bottom:6px;">✏️ EDIT JAWABAN SISWA</div>' +
                            kontrolEditPG +
                        '</div>' +
                        '<div style="background:#fef9e7; border:1px solid #fde68a; padding:10px 12px; border-radius:8px;">' +
                            '<div style="font-size:10px; font-weight:800; color:#b45309; text-transform:uppercase; margin-bottom:3px;">🔑 KUNCI JAWABAN</div>' +
                            '<div style="font-size:15px; font-weight:900; color:#92400e;">' + strKunciPG + '</div>' +
                        '</div>' +
                    '</div>' +
                    '<div style="background:#f8fafc; border-left:3px solid #3498db; padding:8px 12px; border-radius:6px; font-size:12px; color:#334155;">' +
                        '<strong style="color:#2980b9;">💡 Pembahasan:</strong> ' + (h.pembahasan || "Tidak ada pembahasan.") +
                    '</div>' +
                '</div>';

            grupPGdanPGK.push(cardPGHTML);
        }
    });

    let htmlISEssay = '';
    if (dataSiswa.detail.length === 0 && bankSoal.length > 0) {
        htmlISEssay =
            '<div style="text-align:center; padding:28px; background:#ffffff; border:1px dashed #cbd5e1; border-radius:10px;">' +
                '<div style="font-weight:800; color:#334155; margin-bottom:8px;">Belum ada rincian jawaban per soal untuk siswa ini (nilai diinput manual).</div>' +
                '<button type="button" class="btn-action" style="background:#2980b9; width:auto; padding:8px 16px; font-size:12px;" onclick="window.inisialisasiDetailKosongDariBankSoal()">📝 Buat Lembar Jawaban Manual dari Bank Soal</button>' +
            '</div>';
    } else {
        if (grupBelumBenar.length > 0) {
            htmlISEssay += '<div style="background:#fef9e7; border:1px solid #f9e79f; color:#d35400; padding:8px 14px; border-radius:6px; font-size:12px; font-weight:bold;">🔍 Perlu Diperiksa Manual / Belum Tercentang Benar (' + grupBelumBenar.length + ' Soal)</div>';
            htmlISEssay += grupBelumBenar.join('');
        }
        if (grupSudahBenar.length > 0) {
            htmlISEssay += '<div style="background:#eafaf1; border:1px solid #a9dfbf; color:#1e8449; padding:8px 14px; border-radius:6px; font-size:12px; font-weight:bold; margin-top:10px;">✅ Sudah Terdeteksi / Tercentang Benar (' + grupSudahBenar.length + ' Soal)</div>';
            htmlISEssay += grupSudahBenar.join('');
        }
        if (grupBelumBenar.length === 0 && grupSudahBenar.length === 0) {
            htmlISEssay = '<div style="text-align:center; padding:30px; color:#7f8c8d; font-weight:bold;">Tidak ada soal Isian Singkat atau Essay pada paket ujian ini. Klik tombol <b>📋 Edit PG & PGK</b> di atas untuk melihat atau mengedit jawaban PG/PGK siswa.</div>';
        }
    }

    let htmlPGSection = grupPGdanPGK.length > 0
        ? grupPGdanPGK.join('')
        : '<div style="text-align:center; padding:30px; color:#7f8c8d; font-weight:bold;">Tidak ada soal Pilihan Ganda (PG) atau PGK pada paket ujian ini.</div>';

    let btnPG = window.pastikanTombolPGKoreksiAda();
    if (btnPG) {
        btnPG.setAttribute('data-jml-pg', String(grupPGdanPGK.length));
    }

    let previewKey = safeKls + "__" + safePkt + "__" + safeNama;
    let previewFotoSrc = (window._ljkPreviewPhotoMap && window._ljkPreviewPhotoMap[previewKey]) ? window._ljkPreviewPhotoMap[previewKey] : "";
    let btnFoto = document.getElementById('btn-toggle-foto-ljk');
    if (btnFoto) btnFoto.style.display = previewFotoSrc ? 'inline-flex' : 'none';

    let fotoPreviewBoxHtml = previewFotoSrc
        ? '<div id="koreksi-foto-ljk-box" style="display:' + (window._tampilFotoLJKKoreksi ? 'block' : 'none') + '; background:#0f172a; padding:10px; border-radius:10px; text-align:center; border:2px solid #16a085;">' +
              '<div style="color:#a7f3d0; font-size:11px; font-weight:700; margin-bottom:6px;">🖼️ Pratinjau Foto LJK (Hijau = Silang PG Terdeteksi • Oranye = Baris Isian Terisi)</div>' +
              '<img src="' + previewFotoSrc + '" style="max-width:100%; max-height:420px; border-radius:6px; object-fit:contain; background:#fff;">' +
          '</div>'
        : '';

    if (grid) {
        grid.innerHTML =
            fotoPreviewBoxHtml +
            '<div id="koreksi-section-is-essay" style="display:flex; flex-direction:column; gap:15px;">' + htmlISEssay + '</div>' +
            '<div id="koreksi-section-pg-pgk" style="display:none; flex-direction:column; gap:14px;">' + htmlPGSection + '</div>';
    }

    window.toggleTampilanPGKoreksi(Boolean(window.modeTampilanKoreksiPG));
    window.hitungSkorLiveKoreksi();
    window.bukaModal('modal-koreksi-ujian');
};

window.hitungSkorLiveKoreksi = function() {
    let t = window.tempKoreksiTarget;
    if (!t || !t.data) return;

    let labelPaketAsli = t.data.paketAsli || t.paket;
    let safePkt = window.sanitasiKeyRekapFirebase(labelPaketAsli);
    let bankData = (window.adminBankUjianData && (window.adminBankUjianData[t.paket] || window.adminBankUjianData[labelPaketAsli] || window.adminBankUjianData[safePkt])) || null;
    let detailArr = t.data.detail || [];
    let bobotIdeal = window.hitungBobotIdealUjian(bankData, detailArr);

    let totalPoin = 0;
    let totalMax = 0;

    detailArr.forEach(function(h, idx) {
        let tipeUpper = String(h.tipe || h.type || 'PG').trim().toUpperCase();

        if (tipeUpper === 'PG') {
            let maxP = (h.maxPoin !== undefined && Number(h.maxPoin) > 0) ? Number(h.maxPoin) : bobotIdeal.PG;
            let chkPG = document.getElementById('chk-koreksi-pg-' + idx);
            if (chkPG) {
                if (chkPG.checked) totalPoin += maxP;
            } else {
                totalPoin += (Number(h.poinDidapat !== undefined ? h.poinDidapat : (h.poin || 0)) || 0);
            }
            totalMax += maxP;
        } else if (tipeUpper === 'PGK') {
            let maxP = (h.maxPoin !== undefined && Number(h.maxPoin) > 0) ? Number(h.maxPoin) : bobotIdeal.PGK;
            let inpPGK = document.getElementById('input-koreksi-pgk-' + idx);
            if (inpPGK) {
                let val = Math.max(0, Math.min(1, parseFloat(inpPGK.value) || 0));
                totalPoin += (val * maxP);
            } else {
                totalPoin += (Number(h.poinDidapat !== undefined ? h.poinDidapat : (h.poin || 0)) || 0);
            }
            totalMax += maxP;
        } else if (tipeUpper === 'IS' || tipeUpper === 'ISIAN' || tipeUpper === 'SHORT_ANSWER') {
            let maxP = (h.maxPoin !== undefined && Number(h.maxPoin) > 0) ? Number(h.maxPoin) : bobotIdeal.IS;
            let chk = document.getElementById('chk-koreksi-' + idx);
            if (chk && chk.checked) totalPoin += maxP;
            totalMax += maxP;
        } else if (tipeUpper === 'ESSAY' || tipeUpper === 'ESAI' || tipeUpper === 'URAIAN') {
            let maxP = (h.maxPoin !== undefined && Number(h.maxPoin) > 0) ? Number(h.maxPoin) : bobotIdeal.Essay;
            let inp = document.getElementById('input-koreksi-' + idx);
            if (inp) {
                let val = Math.max(0, Math.min(1, parseFloat(inp.value) || 0));
                totalPoin += (val * maxP);
            }
            totalMax += maxP;
        }
    });

    let nilaiSkala100 = totalMax > 0 ? ((totalPoin / totalMax) * 100) : (Number(t.data.nilaiAkhir) || 0);

    if (t.data.isRemedial) {
        let batasKkm = Number(t.data.maxScore) || (typeof window.dapatkanKKMKelas === "function" ? window.dapatkanKKMKelas(t.kelas) : 75);
        if (nilaiSkala100 > batasKkm) nilaiSkala100 = batasKkm;
        if (t.data.nilaiSebelumRemedial !== undefined && t.data.nilaiSebelumRemedial !== null && !isNaN(Number(t.data.nilaiSebelumRemedial))) {
            nilaiSkala100 = Math.max(Number(t.data.nilaiSebelumRemedial), nilaiSkala100);
        }
    }

    let liveEl = document.getElementById('koreksi-nilai-live');
    if (liveEl) liveEl.innerText = nilaiSkala100.toFixed(2);
};

window.simpanKoreksiManual = function() {
    let t = window.tempKoreksiTarget;
    if (!t || !t.data) return;

    let kelasAsli = t.data.kelasAsli || t.kelas;
    let paketAsli = t.data.paketAsli || t.paket;
    let namaAsli = t.data.namaAsli || t.nama;

    let safeKls = window.sanitasiKeyRekapFirebase(kelasAsli);
    let safePkt = window.sanitasiKeyRekapFirebase(paketAsli);
    let safeNama = window.sanitasiKeyRekapFirebase(namaAsli);

    let bankData = (window.adminBankUjianData && (window.adminBankUjianData[t.paket] || window.adminBankUjianData[safePkt] || window.adminBankUjianData[paketAsli])) || null;
    let updateDetail = (t.data.detail || []).slice();
    let bobotIdeal = window.hitungBobotIdealUjian(bankData, updateDetail);

    let totalPoinBaru = 0;
    let totalMaxBaru = 0;
    let xpTambahanSiswa = 0;

    updateDetail.forEach(function(h, idx) {
        let tipeUpper = String(h.tipe || h.type || 'PG').trim().toUpperCase();
        let pAwal = Number(h.poinDidapat !== undefined ? h.poinDidapat : (h.poin || 0)) || 0;
        let wasCorrect = pAwal > 0;

        // Ambil teks jawaban terbaru bila diedit oleh admin (IS / Essay)
        let inpTeks = document.getElementById('edit-jwb-koreksi-' + idx);
        if (inpTeks) {
            let txtBaru = inpTeks.value.trim();
            h.jawabSiswa = txtBaru;
            h.jawabanSiswa = txtBaru;
        }

        if (tipeUpper === 'PG') {
            let maxP = (h.maxPoin !== undefined && Number(h.maxPoin) > 0) ? Number(h.maxPoin) : bobotIdeal.PG;
            let chkPG = document.getElementById('chk-koreksi-pg-' + idx);
            let isChecked = chkPG ? chkPG.checked : wasCorrect;
            h.poinDidapat = isChecked ? maxP : 0;
            h.poin = h.poinDidapat;
            h.maxPoin = maxP;
            h.status = isChecked ? "Benar" : "Salah";
            totalPoinBaru += h.poinDidapat;
            totalMaxBaru += maxP;

            if (!wasCorrect && isChecked) xpTambahanSiswa += window.dapatkanPoinXPPerSoal('PG');
            else if (wasCorrect && !isChecked) xpTambahanSiswa -= window.dapatkanPoinXPPerSoal('PG');
        } else if (tipeUpper === 'PGK') {
            let maxP = (h.maxPoin !== undefined && Number(h.maxPoin) > 0) ? Number(h.maxPoin) : bobotIdeal.PGK;
            let inpPGK = document.getElementById('input-koreksi-pgk-' + idx);
            let val = inpPGK ? Math.max(0, Math.min(1, parseFloat(inpPGK.value) || 0)) : (maxP > 0 ? (pAwal / maxP) : 0);
            h.poinDidapat = val * maxP;
            h.poin = h.poinDidapat;
            h.maxPoin = maxP;
            h.status = val >= 1 ? "Benar Sempurna" : (val > 0 ? "Benar Parsial" : "Salah");
            totalPoinBaru += h.poinDidapat;
            totalMaxBaru += maxP;

            let isCorrectNow = val > 0;
            if (!wasCorrect && isCorrectNow) xpTambahanSiswa += window.dapatkanPoinXPPerSoal('PGK');
            else if (wasCorrect && !isCorrectNow) xpTambahanSiswa -= window.dapatkanPoinXPPerSoal('PGK');
        } else if (tipeUpper === 'IS' || tipeUpper === 'ISIAN' || tipeUpper === 'SHORT_ANSWER') {
            let maxP = (h.maxPoin !== undefined && Number(h.maxPoin) > 0) ? Number(h.maxPoin) : bobotIdeal.IS;
            let chk = document.getElementById('chk-koreksi-' + idx);
            let isChecked = chk ? chk.checked : false;
            h.poinDidapat = isChecked ? maxP : 0;
            h.poin = h.poinDidapat;
            h.maxPoin = maxP;
            h.status = isChecked ? "Benar" : "Salah";
            totalPoinBaru += h.poinDidapat;
            totalMaxBaru += maxP;

            if (!wasCorrect && isChecked) xpTambahanSiswa += window.dapatkanPoinXPPerSoal('IS');
            else if (wasCorrect && !isChecked) xpTambahanSiswa -= window.dapatkanPoinXPPerSoal('IS');
        } else if (tipeUpper === 'ESSAY' || tipeUpper === 'ESAI' || tipeUpper === 'URAIAN') {
            let maxP = (h.maxPoin !== undefined && Number(h.maxPoin) > 0) ? Number(h.maxPoin) : bobotIdeal.Essay;
            let inp = document.getElementById('input-koreksi-' + idx);
            let val = inp ? Math.max(0, Math.min(1, parseFloat(inp.value) || 0)) : 0;

            h.poinDidapat = (val * maxP);
            h.poin = h.poinDidapat;
            h.maxPoin = maxP;
            h.status = val === 1 ? "Benar Sempurna" : (val > 0 ? "Benar Parsial" : "Salah");
            totalPoinBaru += h.poinDidapat;
            totalMaxBaru += maxP;

            let isCorrectNow = val > 0;
            if (!wasCorrect && isCorrectNow) xpTambahanSiswa += window.dapatkanPoinXPPerSoal('Essay');
            else if (wasCorrect && !isCorrectNow) xpTambahanSiswa -= window.dapatkanPoinXPPerSoal('Essay');
        }
    });

    let nilaiSkala100 = totalMaxBaru > 0 ? ((totalPoinBaru / totalMaxBaru) * 100) : (Number(t.data.nilaiAkhir) || 0);

    if (t.data.isRemedial) {
        let batasKkm = Number(t.data.maxScore) || (typeof window.dapatkanKKMKelas === "function" ? window.dapatkanKKMKelas(kelasAsli) : 75);
        if (nilaiSkala100 > batasKkm) nilaiSkala100 = batasKkm;
        if (t.data.nilaiSebelumRemedial !== undefined && t.data.nilaiSebelumRemedial !== null && !isNaN(Number(t.data.nilaiSebelumRemedial))) {
            nilaiSkala100 = Math.max(Number(t.data.nilaiSebelumRemedial), nilaiSkala100);
        }
    }

    t.data.nilaiAkhir = parseFloat(nilaiSkala100.toFixed(2));
    t.data.xpSudahDiberikan = Math.max(0, (Number(t.data.xpSudahDiberikan) || 0) + xpTambahanSiswa);
    t.data.detail = updateDetail;
    t.data.rincian = updateDetail;
    t.data.sudahDikoreksi = true;

    if (!window.adminRekapNilaiData[safeKls]) window.adminRekapNilaiData[safeKls] = {};
    if (!window.adminRekapNilaiData[safeKls][safePkt]) window.adminRekapNilaiData[safeKls][safePkt] = {};
    window.adminRekapNilaiData[safeKls][safePkt][safeNama] = t.data;

    if (window.adminRekapNilaiData[kelasAsli] && window.adminRekapNilaiData[kelasAsli][paketAsli] && namaAsli !== safeNama) {
        delete window.adminRekapNilaiData[kelasAsli][paketAsli][namaAsli];
    }

    let pathDB = 'admin_rekap_nilai/' + safeKls + '/' + safePkt + '/' + safeNama;
    if (typeof window.simpanNilaiUjianKeDB === "function") {
        window.simpanNilaiUjianKeDB(pathDB, t.data);
    } else if (typeof window.kirimNilaiUjianAmanKeDB === "function") {
        window.kirimNilaiUjianAmanKeDB(pathDB, t.data, function() {}, function() {});
    }

    if (xpTambahanSiswa !== 0) {
        let usernameSiswa = t.data.usernameSiswa || safeNama;
        let cleanUserKey = window.sanitasiKeyRekapFirebase(usernameSiswa).toLowerCase();

        if (window.leaderboardSiswaData && window.leaderboardSiswaData[cleanUserKey]) {
            let lb = window.leaderboardSiswaData[cleanUserKey];
            let curTotal = Number(lb.xpTotal !== undefined ? lb.xpTotal : lb.xp) || 0;
            let curCoin = Number(lb.coin !== undefined ? lb.coin : (lb.xpTersedia !== undefined ? lb.xpTersedia : lb.xp)) || 0;
            lb.xpTotal = Math.max(0, curTotal + xpTambahanSiswa);
            lb.xp = lb.xpTotal;
            lb.coin = Math.max(0, curCoin + xpTambahanSiswa);
            lb.xpTersedia = lb.coin;
            if (typeof window.simpanLeaderboardSiswaKeDB === "function") {
                window.simpanLeaderboardSiswaKeDB(cleanUserKey, lb);
            }
        }
    }

    let msg = xpTambahanSiswa > 0 ? "✅ Jawaban & nilai disimpan (+" + xpTambahanSiswa + " XP)" : "✅ Jawaban & nilai diperbarui";
    let toast = document.createElement('div');
    toast.innerText = msg;
    toast.style.cssText = "position:fixed; top:20px; left:50%; transform:translateX(-50%); background:#27ae60; color:white; padding:10px 20px; border-radius:30px; font-family:'Poppins', sans-serif; font-size:13px; font-weight:bold; box-shadow:0 4px 12px rgba(0,0,0,0.15); z-index:9999999; opacity:0; transition:opacity 0.3s;";
    document.body.appendChild(toast);
    setTimeout(function() { toast.style.opacity = '1'; }, 10);
    setTimeout(function() { toast.style.opacity = '0'; setTimeout(function() { toast.remove(); }, 300); }, 2000);

    window.muatDataKoreksi(safeNama);
    window.renderRekapNilai();
    if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
    if (typeof window.renderRemedialTabAdmin === "function") window.renderRemedialTabAdmin();
};

// =========================================================================
// 7. LOGIKA KONTROL UJIAN (EDIT KODE/DURASI/REMEDIAL) & LIVE MONITOR TERPISAH
// =========================================================================
window.editingUjianAktifKode = null;

window.buatKeyPaketLiveMonitor = function(namaPaket, isRemedial) {
    let base = String(namaPaket || "").replace(/\s*\(Remedial\)\s*$/i, "").trim();
    return isRemedial ? (base + " (Remedial)") : base;
};

window.bukaModalKontrolUjian = function() {
    window.bukaModal('modal-manajer-ujian');
    if (typeof window.bukaTabManajerUjian === "function") {
        window.bukaTabManajerUjian('tab-ujian-kontrol');
    }
    window.renderKontrolUjian();
};

window.renderKontrolUjian = function() {
    let selectEl = document.getElementById('admin-pilih-ujian');
    let prevSelected = selectEl ? selectEl.value : "";
    let htmlOpt = '<option value="">-- Pilih Paket Ujian --</option>';

    let aktifValues = Object.values(window.adminUjianAktifData || {});
    let bankKeys = Object.keys(window.adminBankUjianData || {}).sort();

    // Tampilkan semua paket di Bank Ujian agar guru bisa mengaktifkan versi Reguler maupun versi Remedial sekaligus
    bankKeys.forEach(function(k) {
        let adaReguler = aktifValues.some(function(u) { return u && u.paket === k && !u.isRemedial; });
        let adaRemedial = aktifValues.some(function(u) { return u && u.paket === k && u.isRemedial; });
        let statusTag = '';
        if (adaReguler && adaRemedial) statusTag = ' [Aktif + Remedial]';
        else if (adaReguler) statusTag = ' [Aktif]';
        else if (adaRemedial) statusTag = ' [Remedial Aktif]';

        let isSel = (k === prevSelected) ? ' selected' : '';
        htmlOpt += '<option value="' + k.replace(/"/g, '&quot;') + '"' + isSel + '>' + k + statusTag + '</option>';
    });

    if (selectEl) {
        selectEl.innerHTML = htmlOpt;
        if (prevSelected && bankKeys.includes(prevSelected)) {
            selectEl.value = prevSelected;
        }
    }

    let container = document.getElementById('container-ujian-aktif');
    let aktifKeys = Object.keys(window.adminUjianAktifData || {});
    if (typeof window.updateHeaderInfoManajerUjian === "function") {
        window.updateHeaderInfoManajerUjian();
    }

    if (aktifKeys.length === 0) {
        if (container) container.innerHTML = '<p style="color:#7f8c8d; font-size:12px; text-align:center; padding:20px; background:#f8f9fa; border-radius:6px; border:1px dashed #ccc;">Belum ada ujian yang diaktifkan.</p>';
        return;
    }

    let htmlAktif = '';
    aktifKeys.forEach(function(kode) {
        let u = window.adminUjianAktifData[kode] || {};
        let isRem = Boolean(u.isRemedial);
        let isPaused = Boolean(u.isPaused);
        let badgeRemed = isRem
            ? ' <span style="background:#e74c3c; color:white; padding:2px 7px; border-radius:4px; font-size:10px; font-weight:800;">🔥 REMEDIAL' + (u.kelas ? ' (' + u.kelas + ')' : ' (Maks. KKM)') + '</span>'
            : '';
        let badgePause = isPaused
            ? ' <span style="background:#f59e0b; color:#ffffff; padding:2px 7px; border-radius:4px; font-size:10px; font-weight:800;">⏸️ PAUSED</span>'
            : '';
        let safeKode = kode.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        let isEditing = (window.editingUjianAktifKode === kode);

        if (isEditing) {
            let safeId = kode.replace(/[^a-zA-Z0-9_-]/g, '_');
            htmlAktif +=
                '<div style="background:#fef9e7; border:2px solid #f39c12; padding:14px; border-radius:8px; margin-bottom:10px; box-shadow:0 3px 8px rgba(243,156,18,0.15);">' +
                    '<div style="font-weight:800; color:#0b3954; font-size:14px; margin-bottom:10px;">✏️ Edit Ujian Aktif: ' + (u.paket || kode) + '</div>' +
                    '<div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:10px;">' +
                        '<div style="flex:1; min-width:130px;">' +
                            '<label style="font-size:11px; font-weight:bold; color:#334155; display:block; margin-bottom:4px;">Kode Akses Baru:</label>' +
                            '<input type="text" id="edit-kode-ujian-' + safeId + '" class="input-box" value="' + kode.replace(/"/g, '&quot;') + '" style="margin:0; font-weight:bold; text-transform:uppercase; padding:7px;">' +
                        '</div>' +
                        '<div style="width:120px;">' +
                            '<label style="font-size:11px; font-weight:bold; color:#334155; display:block; margin-bottom:4px;">Durasi (Menit):</label>' +
                            '<input type="number" id="edit-durasi-ujian-' + safeId + '" class="input-box" min="1" value="' + (Number(u.durasi) || 90) + '" style="margin:0; font-weight:bold; padding:7px;">' +
                        '</div>' +
                    '</div>' +
                    '<label style="display:flex; align-items:center; gap:8px; background:#ffffff; border:1px solid #f5b7b1; padding:8px 10px; border-radius:6px; margin-bottom:10px; cursor:pointer; font-size:12px; color:#922b21; font-weight:bold;">' +
                        '<input type="checkbox" id="edit-remedial-ujian-' + safeId + '" ' + (isRem ? 'checked' : '') + ' style="width:16px; height:16px; accent-color:#c0392b; cursor:pointer;">' +
                        '<span>🔥 Remedial (Menimpa nilai sebelumnya, maksimal nilai KKM, &amp; pisah di Live Monitor)</span>' +
                    '</label>' +
                    '<div style="display:flex; gap:8px; justify-content:flex-end;">' +
                        '<button type="button" style="background:#94a3b8; color:white; border:none; padding:6px 14px; border-radius:5px; font-size:11px; font-weight:bold; cursor:pointer;" onclick="window.batalEditUjianAktif()">Batal</button>' +
                        '<button type="button" style="background:#27ae60; color:white; border:none; padding:6px 16px; border-radius:5px; font-size:11px; font-weight:bold; cursor:pointer;" onclick="window.simpanEditUjianAktif(\'' + safeKode + '\', \'' + safeId + '\')">💾 Simpan Perubahan</button>' +
                    '</div>' +
                '</div>';
        } else {
            let borderKiri = isPaused ? '#f59e0b' : (isRem ? '#e74c3c' : '#27ae60');
            let bgCard = isPaused ? '#fffbeb' : '#ffffff';
            let btnPauseHtml = isPaused
                ? '<button type="button" style="background:#16a34a; color:white; border:none; padding:6px 11px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;" onclick="window.togglePauseUjianAktif(\'' + safeKode + '\')" title="Lanjutkan akses ujian ini">▶️ Lanjutkan</button>'
                : '<button type="button" style="background:#f59e0b; color:white; border:none; padding:6px 11px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;" onclick="window.togglePauseUjianAktif(\'' + safeKode + '\')" title="Jeda sementara akses masuk ujian">⏸️ Pause</button>';

            htmlAktif += '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; background:' + bgCard + '; border:1px solid #e1e8ed; padding:12px; border-radius:6px; margin-bottom:8px; border-left:4px solid ' + borderKiri + '; box-shadow:0 2px 5px rgba(0,0,0,0.02);">' +
                '<div>' +
                    '<div style="font-weight:bold; color:#2c3e50; font-size:14px; margin-bottom:4px;">🎯 ' + (u.paket || kode) + badgeRemed + badgePause + '</div>' +
                    '<div style="font-size:11px; color:#7f8c8d;">' +
                        'Kode Akses: <span style="background:#f1c40f; color:#333; padding:2px 6px; border-radius:4px; font-weight:bold; font-size:12px; letter-spacing:1px;">' + kode + '</span> | Waktu: <span style="font-weight:bold;">' + (u.durasi || 90) + ' Menit</span>' +
                    '</div>' +
                '</div>' +
                '<div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">' +
                    btnPauseHtml +
                    '<button type="button" style="background:#2980b9; color:white; border:none; padding:6px 11px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;" onclick="window.bukaEditUjianAktif(\'' + safeKode + '\')" title="Ubah Kode Akses, Durasi, atau Mode Remedial">✏️ Edit</button>' +
                    '<button type="button" style="background:#c0392b; color:white; border:none; padding:6px 12px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer; transition:0.2s;" onclick="window.nonaktifkanUjian(\'' + safeKode + '\')" onmouseover="this.style.background=\'#a93226\'" onmouseout="this.style.background=\'#c0392b\'">🛑 Tutup Akses</button>' +
                '</div>' +
            '</div>';
        }
    });
    if (container) container.innerHTML = htmlAktif;
};

window.togglePauseUjianAktif = function(kode) {
    if (!window.adminUjianAktifData || !window.adminUjianAktifData[kode]) return;
    window.adminUjianAktifData[kode].isPaused = !Boolean(window.adminUjianAktifData[kode].isPaused);
    window.renderKontrolUjian();
    if (typeof window.simpanUjianAktifKeDB === "function") window.simpanUjianAktifKeDB();
    if (typeof window.renderDashboardWS === "function") window.renderDashboardWS();
};

window.bukaEditUjianAktif = function(kode) {
    window.editingUjianAktifKode = kode;
    window.renderKontrolUjian();
};

window.batalEditUjianAktif = function() {
    window.editingUjianAktifKode = null;
    window.renderKontrolUjian();
};

window.simpanEditUjianAktif = function(kodeLama, safeId) {
    if (!window.adminUjianAktifData || !window.adminUjianAktifData[kodeLama]) return;

    let inpKode = document.getElementById('edit-kode-ujian-' + safeId);
    let inpDurasi = document.getElementById('edit-durasi-ujian-' + safeId);
    let chkRem = document.getElementById('edit-remedial-ujian-' + safeId);

    let kodeBaru = inpKode ? inpKode.value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '') : '';
    let durasiBaru = inpDurasi ? parseInt(inpDurasi.value, 10) : 0;
    let isRemedialBaru = chkRem ? Boolean(chkRem.checked) : false;

    if (!kodeBaru) return alert("⚠️ Kode akses ujian tidak boleh kosong!");
    if (kodeBaru !== kodeLama && window.adminUjianAktifData[kodeBaru]) {
        return alert("⚠️ Kode akses \"" + kodeBaru + "\" sudah dipakai oleh ujian aktif lain. Gunakan kode yang berbeda!");
    }
    if (!durasiBaru || durasiBaru <= 0) return alert("⚠️ Durasi ujian harus lebih dari 0 menit!");

    let dataUjian = Object.assign({}, window.adminUjianAktifData[kodeLama]);
    dataUjian.durasi = durasiBaru;
    dataUjian.isRemedial = isRemedialBaru;
    if (!isRemedialBaru) {
        delete dataUjian.maxScore;
        delete dataUjian.kelas;
    }

    if (kodeBaru !== kodeLama) {
        delete window.adminUjianAktifData[kodeLama];
    }
    window.adminUjianAktifData[kodeBaru] = dataUjian;
    window.editingUjianAktifKode = null;

    window.renderKontrolUjian();
    window.muatDropdownLiveMonitor();
    if (typeof window.simpanUjianAktifKeDB === "function") window.simpanUjianAktifKeDB();
};

window.simpanKontrolUjian = function() {
    let elPilih = document.getElementById('admin-pilih-ujian');
    let elKode = document.getElementById('admin-kode-ujian');
    let elDurasi = document.getElementById('admin-durasi-ujian');
    let elRemedial = document.getElementById('admin-remedial-ujian');
    if (!elPilih || !elKode || !elDurasi) return;

    let paket = elPilih.value;
    let kode = elKode.value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    let durasi = parseInt(elDurasi.value, 10);
    let isRemedial = elRemedial ? Boolean(elRemedial.checked) : false;

    if (!paket) return alert("Pilih paket ujian terlebih dahulu!");
    if (!kode) return alert("Kode akses ujian tidak boleh kosong!");
    if (window.adminUjianAktifData && window.adminUjianAktifData[kode]) return alert("Kode ujian ini sudah dipakai/sedang aktif. Gunakan kode lain!");
    if (!durasi || durasi <= 0) return alert("Durasi ujian tidak valid!");

    if (!window.adminUjianAktifData) window.adminUjianAktifData = {};
    window.adminUjianAktifData[kode] = {
        paket: paket,
        durasi: durasi,
        isRemedial: isRemedial,
        dibuat: new Date().toISOString()
    };

    elKode.value = "";
    elDurasi.value = "90";
    if (elRemedial) elRemedial.checked = false;

    window.renderKontrolUjian();
    window.muatDropdownLiveMonitor();
    if (typeof window.simpanUjianAktifKeDB === "function") window.simpanUjianAktifKeDB();
};

window.nonaktifkanUjian = function(kode) {
    if (confirm('Yakin ingin menutup akses ujian (Kode: ' + kode + ')? Siswa yang belum masuk tidak akan bisa mengaksesnya lagi.')) {
        if (window.editingUjianAktifKode === kode) window.editingUjianAktifKode = null;
        if (window.adminUjianAktifData) delete window.adminUjianAktifData[kode];
        window.renderKontrolUjian();
        window.muatDropdownLiveMonitor();
        if (typeof window.simpanUjianAktifKeDB === "function") window.simpanUjianAktifKeDB();
    }
};

// --- MESIN LIVE MONITOR UJIAN (TERPISAH ANTARA UJIAN REGULER & REMEDIAL) ---
window.ambilObjekLiveMonitorPaket = function(paket) {
    if (!paket || !window.adminLiveMonitorData) return {};
    let safePkt = window.sanitasiKeyRekapFirebase(paket).toLowerCase();
    let targetLow = String(paket).trim().toLowerCase();
    let gabunganKelas = {};

    Object.keys(window.adminLiveMonitorData).forEach(function(pKey) {
        let pKeyLow = String(pKey).trim().toLowerCase();
        let pKeySafe = window.sanitasiKeyRekapFirebase(pKey).toLowerCase();
        if (pKeyLow === targetLow || pKeySafe === safePkt) {
            let mapKelas = window.adminLiveMonitorData[pKey] || {};
            Object.keys(mapKelas).forEach(function(kKey) {
                let siswaMap = mapKelas[kKey] || {};
                Object.keys(siswaMap).forEach(function(sKey) {
                    let item = siswaMap[sKey];
                    if (!item) return;
                    let klsAsli = item.kelas || kKey;
                    let namaAsli = item.nama || sKey;
                    if (!gabunganKelas[klsAsli]) gabunganKelas[klsAsli] = {};
                    gabunganKelas[klsAsli][namaAsli] = item;
                });
            });
        }
    });
    return gabunganKelas;
};

window.perbaruiBadgeNotifMonitor = function() {
    let badge = document.getElementById('badge-notif');
    if (!badge) return;
    let adaPelanggaran = false;
    let allPaket = window.adminLiveMonitorData || {};
    Object.keys(allPaket).forEach(function(p) {
        let kelasObj = allPaket[p] || {};
        Object.keys(kelasObj).forEach(function(k) {
            let siswaObj = kelasObj[k] || {};
            Object.keys(siswaObj).forEach(function(s) {
                if (siswaObj[s] && (Number(siswaObj[s].pelanggaran) || 0) > 0) adaPelanggaran = true;
            });
        });
    });
    badge.style.display = adaPelanggaran ? 'inline-block' : 'none';
};

window.bukaModalLiveMonitor = function() {
    window.bukaModal('modal-manajer-ujian');
    if (typeof window.bukaTabManajerUjian === "function") {
        window.bukaTabManajerUjian('tab-ujian-monitor');
    }
    window.muatDropdownLiveMonitor();
    window.renderIsiLiveMonitor();
};

window.tutupLiveMonitor = function() {
    window.tutupModal('modal-manajer-ujian');
};

window.muatDropdownLiveMonitor = function() {
    let selPaket = document.getElementById('live-monitor-paket');
    let selKelas = document.getElementById('live-monitor-kelas');
    if (!selPaket) return;

    let prevPaket = selPaket.value;
    let prevSafe = window.sanitasiKeyRekapFirebase(prevPaket).toLowerCase();
    let prevKelas = selKelas ? selKelas.value : 'Semua';

    let paketMap = {};
    function tambahPaketMonitor(rawName, labelName) {
        if (!rawName) return;
        let sKey = window.sanitasiKeyRekapFirebase(rawName).toLowerCase();
        if (!paketMap[sKey]) {
            paketMap[sKey] = labelName || rawName;
        }
    }

    // 1. Semua paket reguler di Bank Ujian
    Object.keys(window.adminBankUjianData || {}).forEach(function(p) {
        tambahPaketMonitor(p, p);
    });

    // 2. Semua ujian yang sedang aktif (memisahkan Reguler vs "(Remedial)")
    Object.values(window.adminUjianAktifData || {}).forEach(function(u) {
        if (u && u.paket) {
            let monKey = window.buatKeyPaketLiveMonitor(u.paket, Boolean(u.isRemedial));
            tambahPaketMonitor(monKey, monKey);
        }
    });

    // 3. Semua riwayat Live Monitor yang sudah tercatat (Reguler maupun Remedial)
    Object.keys(window.adminLiveMonitorData || {}).forEach(function(p) {
        let klsMap = window.adminLiveMonitorData[p] || {};
        let firstKls = Object.values(klsMap)[0] || {};
        let firstSiswa = Object.values(firstKls)[0];
        let labelAsli = (firstSiswa && firstSiswa.paket) ? firstSiswa.paket : p;
        tambahPaketMonitor(p, labelAsli);
    });

    let daftarPaket = Object.values(paketMap).sort();
    let htmlPaket = '<option value="">-- Pilih Ujian --</option>';
    daftarPaket.forEach(function(p) {
        let isSel = (prevPaket !== "" && (p === prevPaket || window.sanitasiKeyRekapFirebase(p).toLowerCase() === prevSafe));
        htmlPaket += '<option value="' + p.replace(/"/g, '&quot;') + '" ' + (isSel ? 'selected' : '') + '>' + p + '</option>';
    });
    selPaket.innerHTML = htmlPaket;

    if (!selPaket.value) {
        let aktifValues = Object.values(window.adminUjianAktifData || {});
        if (aktifValues.length === 1 && aktifValues[0].paket) {
            selPaket.value = window.buatKeyPaketLiveMonitor(aktifValues[0].paket, Boolean(aktifValues[0].isRemedial));
        } else if (daftarPaket.length === 1) {
            selPaket.value = daftarPaket[0];
        }
    }

    window.perbaruiDropdownKelasMonitor(prevKelas);
};

window.perbaruiDropdownKelasMonitor = function(prevKelas) {
    let selPaket = document.getElementById('live-monitor-paket');
    let selKelas = document.getElementById('live-monitor-kelas');
    if (!selKelas) return;

    let paketDipilih = selPaket ? selPaket.value : '';
    let kelasMap = {};

    Object.keys(window.adminData || {}).forEach(function(k) {
        kelasMap[window.sanitasiKeyRekapFirebase(k).toLowerCase()] = k;
    });

    if (paketDipilih) {
        let dataPaket = window.ambilObjekLiveMonitorPaket(paketDipilih);
        Object.keys(dataPaket).forEach(function(k) {
            let sKey = window.sanitasiKeyRekapFirebase(k).toLowerCase();
            if (!kelasMap[sKey]) kelasMap[sKey] = k;
        });
    }

    let htmlKelas = '<option value="Semua">Semua Kelas</option>';
    Object.values(kelasMap).sort().forEach(function(k) {
        let selected = (k === prevKelas) ? 'selected' : '';
        htmlKelas += '<option value="' + k.replace(/"/g, '&quot;') + '" ' + selected + '>' + k + '</option>';
    });
    selKelas.innerHTML = htmlKelas;
};

window.loadLiveMonitor = function() {
    let selKelas = document.getElementById('live-monitor-kelas');
    window.perbaruiDropdownKelasMonitor(selKelas ? selKelas.value : 'Semua');
    window.renderIsiLiveMonitor();
};

window.renderIsiLiveMonitor = function() {
    let selPaket = document.getElementById('live-monitor-paket');
    let selKelas = document.getElementById('live-monitor-kelas');
    let listEl = document.getElementById('live-monitor-list');
    if (!listEl || !selPaket) return;

    let paket = selPaket.value;
    let filterKelas = selKelas ? selKelas.value : 'Semua';
    let safeFilterKls = window.sanitasiKeyRekapFirebase(filterKelas).toLowerCase();

    if (!paket) {
        listEl.innerHTML = '<div style="text-align:center; padding:25px; color:#7f8c8d; background:#f8f9fa; border-radius:8px; border:1px dashed #ccc;">Pilih paket ujian di atas untuk melihat pantauan siswa secara langsung.</div>';
        return;
    }

    let dataPaket = window.ambilObjekLiveMonitorPaket(paket);
    let daftarBaris = [];

    Object.keys(dataPaket).sort().forEach(function(kls) {
        if (filterKelas !== 'Semua' && kls !== filterKelas && window.sanitasiKeyRekapFirebase(kls).toLowerCase() !== safeFilterKls) return;
        let siswaMap = dataPaket[kls] || {};
        Object.keys(siswaMap).sort().forEach(function(nama) {
            let item = siswaMap[nama];
            if (!item) return;
            daftarBaris.push({
                kelas: item.kelas || kls,
                nama: item.nama || nama,
                status: item.status || 'Sedang Mengerjakan',
                pelanggaran: Number(item.pelanggaran) || 0
            });
        });
    });

    if (daftarBaris.length === 0) {
        listEl.innerHTML = '<div style="text-align:center; padding:25px; color:#7f8c8d; background:#f8f9fa; border-radius:8px; border:1px dashed #ccc;">Belum ada aktivitas siswa pada ujian <b>' + paket + '</b>' + (filterKelas !== 'Semua' ? ' di kelas <b>' + filterKelas + '</b>' : '') + '.</div>';
        return;
    }

    let html = '';
    daftarBaris.forEach(function(row) {
        let isAman = row.pelanggaran === 0;
        let isKicked = row.pelanggaran >= 5 || row.status === 'Dikeluarkan';

        let bgCard = isAman ? '#d5f5e3' : (isKicked ? '#fadbd8' : '#fef5d1');
        let borderCard = isAman ? '#a9dfbf' : (isKicked ? '#f5b7b1' : '#f5cba7');
        let statusRight = isAman
            ? '<span style="color:#1e3729; font-weight:700;">✅ Aman</span>'
            : (isKicked
                ? '<span style="color:#c0392b; font-weight:700;">❌ Dikeluarkan (' + row.pelanggaran + 'x)</span>'
                : '<span style="color:#2c3e50; font-weight:700;">⚠️ Melanggar (' + row.pelanggaran + 'x)</span>');

        let safePktJS = paket.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        let safeKlsJS = row.kelas.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        let safeNamaJS = row.nama.replace(/\\/g, "\\\\").replace(/'/g, "\\'");

        let btnHapusSiswa = '<button type="button" style="background:none; border:none; color:#e74c3c; cursor:pointer; font-size:16px; margin-left:12px; font-weight:bold; transition:0.2s;" title="Hapus dari Live Monitor (Izinkan Ujian Ulang)" onclick="window.hapusSiswaLiveMonitor(\'' + safePktJS + '\', \'' + safeKlsJS + '\', \'' + safeNamaJS + '\')" onmouseover="this.style.transform=\'scale(1.2)\'" onmouseout="this.style.transform=\'scale(1)\'">✕</button>';

        html += '<div style="display:flex; justify-content:space-between; align-items:center; background:' + bgCard + '; border:1px solid ' + borderCard + '; padding:12px 16px; border-radius:8px; margin-bottom:8px;">' +
            '<div>' +
                '<div style="font-weight:700; font-size:15px; color:#1e272e; margin-bottom:2px;">' + row.kelas + ' - ' + row.nama + '</div>' +
                '<div style="font-size:12px; color:#485460;">' + row.status + '</div>' +
            '</div>' +
            '<div style="font-size:14px; display:flex; align-items:center;">' + statusRight + btnHapusSiswa + '</div>' +
        '</div>';
    });

    listEl.innerHTML = html;
};

window.hapusSiswaLiveMonitor = function(paket, kelas, nama) {
    if (confirm('Hapus siswa "' + nama + '" dari pantauan ujian "' + paket + '"?\n\nIni akan mereset statusnya dan MENGIZINKAN siswa tersebut untuk masuk/login ulang ke dalam ujian.')) {
        let safePkt = window.sanitasiKeyRekapFirebase(paket);
        let safeKls = window.sanitasiKeyRekapFirebase(kelas);
        let safeNama = window.sanitasiKeyRekapFirebase(nama);

        [paket, safePkt].forEach(function(pKey) {
            if (window.adminLiveMonitorData && window.adminLiveMonitorData[pKey]) {
                [kelas, safeKls].forEach(function(kKey) {
                    if (window.adminLiveMonitorData[pKey][kKey]) {
                        delete window.adminLiveMonitorData[pKey][kKey][nama];
                        delete window.adminLiveMonitorData[pKey][kKey][safeNama];
                        if (Object.keys(window.adminLiveMonitorData[pKey][kKey]).length === 0) {
                            delete window.adminLiveMonitorData[pKey][kKey];
                        }
                    }
                });
                if (Object.keys(window.adminLiveMonitorData[pKey]).length === 0) {
                    delete window.adminLiveMonitorData[pKey];
                }
            }
        });

        if (typeof window.hapusDataLiveMonitorDiDB === "function") {
            window.hapusDataLiveMonitorDiDB(paket, kelas, nama);
            if (safePkt !== paket || safeKls !== kelas || safeNama !== nama) {
                window.hapusDataLiveMonitorDiDB(safePkt, safeKls, safeNama);
            }
        }
        window.renderIsiLiveMonitor();
        window.perbaruiBadgeNotifMonitor();
    }
};

window.hapusLiveMonitorData = function() {
    let selPaket = document.getElementById('live-monitor-paket');
    let selKelas = document.getElementById('live-monitor-kelas');
    let paket = selPaket ? selPaket.value : '';
    let kelas = selKelas ? selKelas.value : 'Semua';

    if (!paket) {
        return alert("Pilih ujian yang ingin dihapus history-nya terlebih dahulu!");
    }

    let pesanKonfirmasi = (kelas && kelas !== 'Semua')
        ? 'Hapus riwayat Live Monitor untuk ujian "' + paket + '" khusus kelas "' + kelas + '"?'
        : 'Hapus seluruh riwayat Live Monitor untuk ujian "' + paket + '" (Semua Kelas)?';

    if (confirm(pesanKonfirmasi)) {
        let safePkt = window.sanitasiKeyRekapFirebase(paket);
        let safeKls = window.sanitasiKeyRekapFirebase(kelas);

        [paket, safePkt].forEach(function(pKey) {
            if (window.adminLiveMonitorData && window.adminLiveMonitorData[pKey]) {
                if (kelas && kelas !== 'Semua') {
                    delete window.adminLiveMonitorData[pKey][kelas];
                    delete window.adminLiveMonitorData[pKey][safeKls];
                } else {
                    delete window.adminLiveMonitorData[pKey];
                }
            }
        });

        if (typeof window.hapusDataLiveMonitorDiDB === "function") {
            window.hapusDataLiveMonitorDiDB(paket, kelas, null);
            if (safePkt !== paket || (kelas !== 'Semua' && safeKls !== kelas)) {
                window.hapusDataLiveMonitorDiDB(safePkt, (kelas !== 'Semua' ? safeKls : 'Semua'), null);
            }
        }
        window.renderIsiLiveMonitor();
        window.perbaruiBadgeNotifMonitor();
    }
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
                    window.renderKontrolUjian();
                    window.muatDropdownLiveMonitor();
                    window.renderIsiLiveMonitor();
                }
            });
        });
        obsMU.observe(modalMU, { attributes: true, attributeFilter: ['style'] });
    }
});

// =========================================================================
// 9. FITUR "NILAI SAYA" KHUSUS AKUN SISWA (ISOLASI KETAT & HEMAT KUOTA)
// =========================================================================
window._cachePaketNilaiSayaMap = {};
window._dataAktifNilaiSaya = null;

window.bukaModalNilaiSaya = function() {
    let stat = sessionStorage.getItem("statusLogin");
    let rawUser = (sessionStorage.getItem("username") || "").trim().toLowerCase();

    if (stat !== "siswa" || !rawUser || rawUser === "sbd" || rawUser === "tamu") {
        if (stat === "admin") {
            return alert("ℹ️ Fitur 'Nilai Saya' dikhususkan untuk akun Siswa. Sebagai Guru/Admin, silakan buka menu '📊 Rekap Nilai' atau '📁 Administrasi ➔ Ledger' untuk melihat seluruh nilai siswa.");
        }
        alert("🔒 Silakan LOGIN menggunakan akun Siswa Anda terlebih dahulu untuk melihat riwayat nilai ujian Anda!");
        if (typeof window.bukaModalLoginSistem === "function") window.bukaModalLoginSistem();
        return;
    }

    window.bukaModal("modal-nilai-saya");
    window.muatDaftarUjianNilaiSaya(false);
};

window.muatDaftarUjianNilaiSaya = function(forceRefresh) {
    let akun = window.ambilAkunSiswaAktifUjian();
    let subEl = document.getElementById("subtitle-nilai-saya");
    let selPaket = document.getElementById("select-nilai-saya-paket");
    let boxBaris = document.getElementById("box-baris-nilai-saya");
    let areaDetail = document.getElementById("area-detail-nilai-saya");

    if (boxBaris) boxBaris.style.display = "none";
    if (areaDetail) {
        areaDetail.style.display = "none";
        areaDetail.innerHTML = "";
    }

    if (!akun || !akun.kelas || !akun.namaLengkap) {
        if (subEl) subEl.innerText = "⏳ Menyinkronkan profil akun siswa...";
        if (typeof window.muatDataAkunSiswaSekali === "function") {
            window.muatDataAkunSiswaSekali(false);
        }
        setTimeout(function() {
            let retryAkun = window.ambilAkunSiswaAktifUjian();
            if (retryAkun && retryAkun.kelas && retryAkun.namaLengkap) {
                window.muatDaftarUjianNilaiSaya(forceRefresh);
            } else if (subEl) {
                subEl.innerText = "⚠️ Profil kelas siswa belum ditemukan.";
            }
        }, 700);
        return;
    }

    let namaResmi = akun.namaLengkap;
    let kelasResmi = akun.kelas;
    if (subEl) {
        subEl.innerText = "🔒 Akun Terkunci: " + namaResmi + " (" + kelasResmi + ")";
    }

    if (selPaket) {
        selPaket.innerHTML = '<option value="">⏳ Memeriksa riwayat ujian Anda...</option>';
    }

    let guruAktif = window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika";
    let basePath = "data_guru/" + guruAktif;
    let safeKelas = window.sanitasiKeyRekapFirebase(kelasResmi);
    let safeNamaTarget = window.sanitasiKeyRekapFirebase(namaResmi).toLowerCase();
    let trimNamaTarget = String(namaResmi).trim().toLowerCase();

    if (typeof window.bacaKeysShallowRestFirebase !== "function") return;

    // 1. Cek daftar paket ujian di kelas siswa menggunakan ?shallow=true (~0.1 KB)
    window.bacaKeysShallowRestFirebase(basePath + "/admin_rekap_nilai/" + safeKelas, function(paketKeysObj) {
        let semuaPaketKey = paketKeysObj ? Object.keys(paketKeysObj).sort() : [];
        if (semuaPaketKey.length === 0) {
            if (selPaket) selPaket.innerHTML = '<option value="">-- Belum Ada Riwayat Ujian yang Diikuti --</option>';
            return;
        }

        window._cachePaketNilaiSayaMap = {};
        let ditemukanList = [];
        let sisaCek = semuaPaketKey.length;

        semuaPaketKey.forEach(function(pktKey) {
            // 2. Cek apakah nama siswa ini ada di dalam paket tersebut secara shallow (~0.2 KB)
            window.bacaKeysShallowRestFirebase(basePath + "/admin_rekap_nilai/" + safeKelas + "/" + pktKey, function(siswaKeysObj) {
                if (siswaKeysObj) {
                    let matchedSiswaKey = Object.keys(siswaKeysObj).find(function(sKey) {
                        let sLow = String(sKey).trim().toLowerCase();
                        let sSafe = window.sanitasiKeyRekapFirebase(sKey).toLowerCase();
                        return sLow === trimNamaTarget || sSafe === safeNamaTarget;
                    });
                    if (matchedSiswaKey) {
                        window._cachePaketNilaiSayaMap[pktKey] = {
                            safeKelas: safeKelas,
                            safePaket: pktKey,
                            siswaKey: matchedSiswaKey,
                            namaResmi: namaResmi,
                            kelasResmi: kelasResmi
                        };
                        ditemukanList.push(pktKey);
                    }
                }
                sisaCek--;
                if (sisaCek <= 0) {
                    ditemukanList.sort();
                    if (ditemukanList.length === 0) {
                        if (selPaket) selPaket.innerHTML = '<option value="">-- Belum Ada Ujian yang Anda Ikuti --</option>';
                    } else {
                        let htmlOpt = '<option value="">-- Pilih Jenis Ujian (' + ditemukanList.length + ' Ujian Diikuti) --</option>';
                        ditemukanList.forEach(function(pKey) {
                            htmlOpt += '<option value="' + pKey.replace(/"/g, '&quot;') + '">🎯 ' + pKey + '</option>';
                        });
                        if (selPaket) selPaket.innerHTML = htmlOpt;
                    }
                }
            }, function() {
                sisaCek--;
            }, { ttlMs: 180000, forceRefresh: Boolean(forceRefresh) });
        });
    }, function() {
        if (selPaket) selPaket.innerHTML = '<option value="">⚠️ Gagal memuat daftar ujian. Klik Segarkan.</option>';
    }, { ttlMs: 180000, forceRefresh: Boolean(forceRefresh) });
};

window.pilihUjianNilaiSaya = function(pktKey) {
    let boxBaris = document.getElementById("box-baris-nilai-saya");
    let tbodyBaris = document.getElementById("tbody-nilai-saya-baris");
    let areaDetail = document.getElementById("area-detail-nilai-saya");

    if (areaDetail) {
        areaDetail.style.display = "none";
        areaDetail.innerHTML = "";
    }

    if (!pktKey || !window._cachePaketNilaiSayaMap || !window._cachePaketNilaiSayaMap[pktKey]) {
        if (boxBaris) boxBaris.style.display = "none";
        return;
    }

    let info = window._cachePaketNilaiSayaMap[pktKey];
    let akun = window.ambilAkunSiswaAktifUjian();
    if (!akun || String(akun.namaLengkap).trim().toLowerCase() !== String(info.namaResmi).trim().toLowerCase()) {
        alert("🔒 Akses ditolak: Anda hanya dapat melihat nilai milik akun Anda sendiri.");
        return;
    }

    if (boxBaris) boxBaris.style.display = "block";
    if (tbodyBaris) {
        tbodyBaris.innerHTML = (typeof window.buatHTMLSkeleton === "function")
            ? window.buatHTMLSkeleton("table-row", 6)
            : '<tr><td colspan="6" style="padding:18px; color:#2980b9; font-weight:bold;">⏳ Memuat data nilai ujian Anda...</td></tr>';
    }

    let guruAktif = window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika";
    let pathIndividu = "data_guru/" + guruAktif + "/admin_rekap_nilai/" + info.safeKelas + "/" + info.safePaket + "/" + info.siswaKey;

    // 3. Unduh HANYA 1 objek milik siswa ini saja (~3 KB) & simpan di cache sesi 5 menit
    window.bacaDataRestFirebase(pathIndividu, function(dataRekap) {
        if (!dataRekap) {
            if (tbodyBaris) tbodyBaris.innerHTML = '<tr><td colspan="6" style="padding:18px; color:#e74c3c; font-weight:bold;">Data nilai tidak ditemukan.</td></tr>';
            return;
        }

        // Validasi Keamanan Berlapis: Pastikan nama pada data cocok dengan akun yang sedang login
        let namaRecord = String(dataRekap.namaAsli || info.siswaKey || "").trim().toLowerCase();
        let namaAkun = String(akun.namaLengkap || "").trim().toLowerCase();
        if (namaRecord !== namaAkun && window.sanitasiKeyRekapFirebase(namaRecord) !== window.sanitasiKeyRekapFirebase(namaAkun)) {
            if (tbodyBaris) tbodyBaris.innerHTML = '<tr><td colspan="6" style="padding:18px; color:#e74c3c; font-weight:bold;">🔒 Akses Ditolak: Data tidak sesuai dengan identitas akun Anda.</td></tr>';
            return;
        }

        window._dataAktifNilaiSaya = dataRekap;

        let dDateObj = dataRekap.waktuKumpul ? new Date(dataRekap.waktuKumpul) : null;
        let waktuStr = (dDateObj && !isNaN(dDateObj.getTime()))
            ? (String(dDateObj.getDate()).padStart(2, '0') + '/' + String(dDateObj.getMonth() + 1).padStart(2, '0') + '/' + dDateObj.getFullYear() + ' ' + String(dDateObj.getHours()).padStart(2, '0') + ':' + String(dDateObj.getMinutes()).padStart(2, '0'))
            : (dataRekap.waktuKumpul || "-");

        let nilaiAkhir = dataRekap.nilaiAkhir !== undefined ? Number(dataRekap.nilaiAkhir).toFixed(1) : "-";
        let kkm = (typeof window.dapatkanKKMKelas === "function") ? window.dapatkanKKMKelas(info.kelasResmi) : 75;
        let warnaNilai = (parseFloat(nilaiAkhir) >= kkm) ? "#16a085" : "#c0392b";

        if (tbodyBaris) {
            tbodyBaris.innerHTML =
                '<tr style="background:#ffffff;">' +
                    '<td style="text-align:left; font-weight:800; color:#1e293b;">👤 ' + (dataRekap.namaAsli || info.namaResmi) + '</td>' +
                    '<td style="font-weight:bold; color:#2980b9;">' + (dataRekap.kelasAsli || info.kelasResmi) + '</td>' +
                    '<td style="font-weight:bold; color:#8e44ad;">' + (dataRekap.paketAsli || info.safePaket) + '</td>' +
                    '<td style="font-size:12px; color:#64748b; font-weight:600;">' + waktuStr + '</td>' +
                    '<td style="font-size:20px; font-weight:900; color:' + warnaNilai + ';">' + nilaiAkhir + '</td>' +
                    '<td>' +
                        '<button type="button" class="btn-action" style="background:#0b3954; width:auto; padding:6px 14px; font-size:12px; border-radius:20px;" onclick="window.bukaDetailNilaiSaya()">🔍 Lihat Detail</button>' +
                    '</td>' +
                '</tr>';
        }
    }, function() {
        if (tbodyBaris) tbodyBaris.innerHTML = '<tr><td colspan="6" style="padding:18px; color:#e74c3c; font-weight:bold;">Gagal mengambil data nilai. Periksa koneksi internet Anda.</td></tr>';
    }, { ttlMs: 300000 });
};

window.bukaDetailNilaiSaya = function() {
    let d = window._dataAktifNilaiSaya;
    let area = document.getElementById("area-detail-nilai-saya");
    if (!d || !area) return;

    let rawDetail = d.detail || d.rincian || [];
    let detailArr = Array.isArray(rawDetail) ? rawDetail.slice() : Object.values(rawDetail);

    if (detailArr.length === 0) {
        area.style.display = "flex";
        area.innerHTML = '<div style="background:white; padding:20px; border-radius:10px; border:1px solid #cbd5e1; text-align:center; color:#7f8c8d; font-weight:bold;">Nilai ujian ini diinput secara manual oleh Guru sehingga tidak memiliki rincian butir soal.</div>';
        return;
    }

    detailArr.sort(function(a, b) { return (Number(a.nomor) || 0) - (Number(b.nomor) || 0); });

    // 1. HITUNG REKAP NILAI PER JENIS SOAL (PG, PGK, IS, ESSAY)
    let statTipe = {
        PG:    { label: "Pilihan Ganda (PG)", jml: 0, benar: 0, poin: 0, max: 0, warna: "#2980b9", bg: "#ebf5fb" },
        PGK:   { label: "PG Kompleks (PGK)",  jml: 0, benar: 0, poin: 0, max: 0, warna: "#8e44ad", bg: "#f5eef8" },
        IS:    { label: "Isian Singkat (IS)", jml: 0, benar: 0, poin: 0, max: 0, warna: "#d35400", bg: "#fef9e7" },
        Essay: { label: "Uraian / Essay",     jml: 0, benar: 0, poin: 0, max: 0, warna: "#16a085", bg: "#e8f8f5" }
    };

    let pgItems = [];
    let isItems = [];

    detailArr.forEach(function(item, idx) {
        let rawT = String(item.tipe || item.type || "PG").toUpperCase();
        let kat = "PG";
        if (rawT === "PGK") kat = "PGK";
        else if (rawT === "IS" || rawT === "ISIAN" || rawT === "SHORT_ANSWER") kat = "IS";
        else if (rawT === "ESSAY" || rawT === "ESAI" || rawT === "URAIAN") kat = "Essay";

        let pDidapat = Number(item.poinDidapat !== undefined ? item.poinDidapat : (item.poin || 0)) || 0;
        let pMax = Number(item.maxPoin) || (100 / detailArr.length);
        let isBenar = pDidapat > 0 || item.status === "Benar" || item.status === "Benar Sempurna";

        statTipe[kat].jml++;
        if (isBenar) statTipe[kat].benar++;
        statTipe[kat].poin += pDidapat;
        statTipe[kat].max += pMax;

        if (kat === "PG" || kat === "PGK") {
            pgItems.push({ idxAsli: idx + 1, item: item, isBenar: isBenar ? 1 : 0 });
        } else {
            isItems.push({ idxAsli: idx + 1, item: item, isBenar: isBenar ? 1 : 0 });
        }
    });

    let htmlRekapTipe = '<div style="background:white; padding:16px; border-radius:10px; border:1px solid #cbd5e1;">' +
        '<h4 style="margin:0 0 12px 0; color:#0b3954; font-size:14px;">📌 1. Rincian Nilai Per Jenis Soal</h4>' +
        '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:10px;">';

    Object.keys(statTipe).forEach(function(k) {
        let st = statTipe[k];
        if (st.jml === 0) return;
        htmlRekapTipe +=
            '<div style="background:' + st.bg + '; border:1px solid ' + st.warna + '; border-left:4px solid ' + st.warna + '; padding:10px 12px; border-radius:8px;">' +
                '<div style="font-size:11px; font-weight:800; color:' + st.warna + ';">' + st.label + '</div>' +
                '<div style="font-size:18px; font-weight:900; color:#1e293b; margin:4px 0;">' + st.poin.toFixed(1) + ' <span style="font-size:12px; font-weight:normal; color:#64748b;">/ ' + st.max.toFixed(1) + ' pt</span></div>' +
                '<div style="font-size:11px; color:#334155; font-weight:bold;">✅ terjawab benar: ' + st.benar + ' dari ' + st.jml + ' soal</div>' +
            '</div>';
    });
    htmlRekapTipe += '</div></div>';

    // 2. TABEL SPREADSHEET RINGKASAN JAWABAN, KUNCI, & SKALA 0-1 (PERSIS SPREADSHEET GURU)
    let pgCount = pgItems.length;
    let isCount = isItems.length;
    let gabunganItems = pgItems.concat(isItems);

    let htmlSpreadsheet =
        '<div style="background:white; padding:16px; border-radius:10px; border:1px solid #cbd5e1; overflow-x:auto;">' +
            '<h4 style="margin:0 0 10px 0; color:#0b3954; font-size:14px;">📊 2. Tabel Spreadsheet Jawaban, Kunci, & Skor (Benar = 1, Salah = 0)</h4>' +
            '<table class="excel-table" style="width:max-content; min-width:100%; text-align:center;">' +
                '<thead>' +
                    '<tr>' +
                        '<th rowspan="2" style="background:#2c3e50; color:white; min-width:150px; text-align:left;">Komponen</th>' +
                        (pgCount > 0 ? '<th colspan="' + pgCount + '" style="background:#34495e; color:white;">Pilihan Ganda / PGK</th>' : '') +
                        (isCount > 0 ? '<th colspan="' + isCount + '" style="background:#8e44ad; color:white;">Isian / Essay</th>' : '') +
                        '<th rowspan="2" style="background:#2c3e50; color:white; width:90px;">Total Nilai</th>' +
                    '</tr>' +
                    '<tr>';

    for (let i = 1; i <= pgCount; i++) {
        htmlSpreadsheet += '<th style="background:#bdc3c7; color:#2c3e50; min-width:32px; font-size:11px;">' + i + '</th>';
    }
    for (let i = 1; i <= isCount; i++) {
        htmlSpreadsheet += '<th style="background:#d2b4de; color:#4a235a; min-width:55px; font-size:11px;">' + i + '</th>';
    }
    htmlSpreadsheet += '</tr></thead><tbody>';

    // Baris 1: Kunci Jawaban
    htmlSpreadsheet += '<tr style="background:#fef9e7;"><td style="text-align:left; font-weight:900; color:#d35400;">🔑 KUNCI JAWABAN</td>';
    gabunganItems.forEach(function(entry) {
        let rawK = entry.item.kunci || [];
        let kStr = Array.isArray(rawK) ? rawK.join(", ") : String(rawK || "-");
        let shortK = kStr.length > 14 ? (kStr.substring(0, 14) + "...") : kStr;
        htmlSpreadsheet += '<td style="font-weight:800; color:#d35400; font-size:12px;" title="' + kStr.replace(/"/g, '&quot;') + '">' + shortK + '</td>';
    });
    htmlSpreadsheet += '<td style="font-weight:900; color:#d35400;">100</td></tr>';

    // Baris 2: Jawaban Siswa
    htmlSpreadsheet += '<tr style="background:#ffffff;"><td style="text-align:left; font-weight:800; color:#1e293b;">✍️ JAWABAN SAYA</td>';
    gabunganItems.forEach(function(entry) {
        let rawJ = entry.item.jawabSiswa !== undefined ? entry.item.jawabSiswa : (entry.item.jawabanSiswa || "-");
        let jStr = Array.isArray(rawJ) ? rawJ.join(", ") : String(rawJ || "-");
        let shortJ = jStr.length > 14 ? (jStr.substring(0, 14) + "...") : jStr;
        htmlSpreadsheet += '<td style="font-weight:bold; color:#334155; font-size:12px;" title="' + jStr.replace(/"/g, '&quot;') + '">' + shortJ + '</td>';
    });
    htmlSpreadsheet += '<td style="font-weight:900; color:#0b3954;">' + (d.nilaiAkhir !== undefined ? Number(d.nilaiAkhir).toFixed(1) : "-") + '</td></tr>';

    // Baris 3: Analisis Skala 0 - 1
    htmlSpreadsheet += '<tr style="background:#f8fafc;"><td style="text-align:left; font-weight:800; color:#16a085;">📊 SKOR ANALISIS (0/1)</td>';
    gabunganItems.forEach(function(entry) {
        let bg = entry.isBenar ? "#d4edda" : "#f8d7da";
        let col = entry.isBenar ? "#155724" : "#721c24";
        htmlSpreadsheet += '<td style="background:' + bg + '; color:' + col + '; font-weight:900; font-size:13px;">' + entry.isBenar + '</td>';
    });
    htmlSpreadsheet += '<td style="font-weight:900; color:#16a085;">' + (d.nilaiAkhir !== undefined ? Number(d.nilaiAkhir).toFixed(1) : "-") + '</td></tr>';
    htmlSpreadsheet += '</tbody></table></div>';

    // 3. DAFTAR LENGKAP SOAL, JAWABAN SISWA, KUNCI JAWABAN, & PEMBAHASAN
    let htmlButirSoal = '<div style="display:flex; flex-direction:column; gap:12px;">' +
        '<h4 style="margin:0; color:#0b3954; font-size:14px;">📖 3. Detail Soal, Jawaban Anda, Kunci Jawaban, & Pembahasan</h4>';

    detailArr.forEach(function(h, idx) {
        let pDidapat = Number(h.poinDidapat !== undefined ? h.poinDidapat : (h.poin || 0)) || 0;
        let pMax = Number(h.maxPoin) || (100 / detailArr.length);
        let isBenar = pDidapat > 0 || h.status === "Benar" || h.status === "Benar Sempurna";
        let borderCol = isBenar ? "#27ae60" : (h.status === "Menunggu Guru" ? "#f39c12" : "#e74c3c");
        let badgeStatus = isBenar
            ? '<span style="background:#d4edda; color:#155724; padding:3px 10px; border-radius:12px; font-size:11px; font-weight:800;">✅ Benar (+' + pDidapat.toFixed(2) + ' / ' + pMax.toFixed(2) + ' pt)</span>'
            : (h.status === "Menunggu Guru"
                ? '<span style="background:#fef9e7; color:#d35400; padding:3px 10px; border-radius:12px; font-size:11px; font-weight:800;">⏳ Menunggu Koreksi Guru (Maks: ' + pMax.toFixed(2) + ' pt)</span>'
                : '<span style="background:#f8d7da; color:#721c24; padding:3px 10px; border-radius:12px; font-size:11px; font-weight:800;">❌ Salah (0 / ' + pMax.toFixed(2) + ' pt)</span>');

        let rawJwb = h.jawabSiswa !== undefined ? h.jawabSiswa : (h.jawabanSiswa || "-");
        let strJwb = Array.isArray(rawJwb) ? rawJwb.join(", ") : String(rawJwb || "-");
        let rawKunci = h.kunci || [];
        let strKunci = Array.isArray(rawKunci) ? rawKunci.join(" | ") : String(rawKunci || "-");

        htmlButirSoal +=
            '<div style="background:white; border:1px solid #cbd5e1; border-left:5px solid ' + borderCol + '; border-radius:10px; padding:14px 16px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">' +
                '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1px solid #f1f5f9; padding-bottom:8px; margin-bottom:10px;">' +
                    '<span style="font-weight:800; color:#0b3954; font-size:13px;">Soal Nomor ' + (h.nomor || (idx + 1)) + ' <span style="background:#eef2f7; color:#475569; padding:2px 8px; border-radius:6px; font-size:11px; margin-left:6px;">Tipe: ' + (h.tipe || h.type || "PG") + '</span></span>' +
                    badgeStatus +
                '</div>' +
                '<div style="font-size:14px; color:#1e293b; line-height:1.5; margin-bottom:12px; font-weight:600;">' + (h.soal || "-") + '</div>' +
                '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px; margin-bottom:10px;">' +
                    '<div style="background:' + (isBenar ? "#f0fdf4" : "#fef2f2") + '; border:1px solid ' + (isBenar ? "#bbf7d0" : "#fecaca") + '; padding:10px 12px; border-radius:8px;">' +
                        '<div style="font-size:10px; font-weight:800; color:#64748b; text-transform:uppercase; margin-bottom:3px;">Jawaban Anda</div>' +
                        '<div style="font-size:14px; font-weight:800; color:' + (isBenar ? "#15803d" : "#b91c1c") + ';">' + strJwb + '</div>' +
                    '</div>' +
                    '<div style="background:#fef9e7; border:1px solid #fde68a; padding:10px 12px; border-radius:8px;">' +
                        '<div style="font-size:10px; font-weight:800; color:#b45309; text-transform:uppercase; margin-bottom:3px;">🔑 Kunci Jawaban</div>' +
                        '<div style="font-size:14px; font-weight:800; color:#92400e;">' + strKunci + '</div>' +
                    '</div>' +
                '</div>' +
                '<div style="background:#f8fafc; border-left:3px solid #3498db; padding:8px 12px; border-radius:6px; font-size:12px; color:#334155;">' +
                    '<strong style="color:#2980b9;">💡 Pembahasan:</strong> ' + (h.pembahasan || "Tidak ada pembahasan.") +
                '</div>' +
            '</div>';
    });
    htmlButirSoal += '</div>';

    area.style.display = "flex";
    area.innerHTML = htmlRekapTipe + htmlSpreadsheet + htmlButirSoal;
    area.scrollIntoView({ behavior: "smooth", block: "start" });
};