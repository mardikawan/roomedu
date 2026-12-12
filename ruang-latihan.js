/* =========================================================================
   MODUL RUANG LATIHAN MANDIRI, JALUR ADAPTIF (C1-C2-HOTS), PANEN XP,
   PRINTER SOAL UNIVERSAL, & 6 MINI-GAMES PENYEGAR OTAK
   ========================================================================= */

// =========================================================================
// 1. GERBANG PILIH TOPIK LATIHAN & DROPDOWN DINAMIS
// =========================================================================
window._latihanTopikState = {
    modeSpesifik: false,
    availableTopiks: [],
    selectedTopiks: []
};

window.resetPanelTopikOpsionalLatihan = function() {
    window._latihanTopikState = { modeSpesifik: false, availableTopiks: [], selectedTopiks: [] };
    let box = document.getElementById('latihan-topik-opsional-box');
    let wrap = document.getElementById('latihan-topik-chips-wrap');
    if (box) box.style.display = 'none';
    if (wrap) {
        wrap.style.display = 'none';
        wrap.innerHTML = '';
    }
};

window.renderDropdownLatihan = function() {
    let selKelas = document.getElementById('latihan-select-kelas');
    if (!selKelas) return;

    let prevKelas = selKelas.value;
    let bank = window.adminBankLatihanData || {};
    let kelasSet = new Set();
    Object.values(bank).forEach(function(item) {
        if (item && item.kelas) kelasSet.add(item.kelas);
    });

    let daftarKelas = Array.from(kelasSet).sort();
    if (daftarKelas.length === 0) {
        selKelas.innerHTML = '<option value="">-- Memuat Daftar Kelas... --</option>';
        return;
    }

    let html = '<option value="">-- Pilih Kelas Anda --</option>';
    daftarKelas.forEach(function(k) {
        let sel = (k === prevKelas) ? 'selected' : '';
        html += '<option value="' + k + '" ' + sel + '>' + k + '</option>';
    });
    selKelas.innerHTML = html;

    if (prevKelas && kelasSet.has(prevKelas)) {
        window.updateDropdownLatihanMapel();
    } else {
        document.getElementById('latihan-select-mapel').innerHTML = '<option value="">-- Pilih Kelas Dahulu --</option>';
        document.getElementById('latihan-select-bab').innerHTML = '<option value="">-- Pilih Mapel Dahulu --</option>';
        window.resetPanelTopikOpsionalLatihan();
        let selKes = document.getElementById('latihan-select-kesulitan');
        if (selKes) selKes.innerHTML = '<option value="">-- Pilih Bab Dahulu --</option>';
    }
};

window.inisialisasiDropdownLatihanSiswa = window.renderDropdownLatihan;

window.updateDropdownLatihanMapel = function() {
    let kelas = document.getElementById('latihan-select-kelas').value;
    let selMapel = document.getElementById('latihan-select-mapel');
    let selKes = document.getElementById('latihan-select-kesulitan');
    window.resetPanelTopikOpsionalLatihan();

    if (!kelas) {
        selMapel.innerHTML = '<option value="">-- Pilih Kelas Dahulu --</option>';
        document.getElementById('latihan-select-bab').innerHTML = '<option value="">-- Pilih Mapel Dahulu --</option>';
        if (selKes) selKes.innerHTML = '<option value="">-- Pilih Bab Dahulu --</option>';
        return;
    }

    let bank = window.adminBankLatihanData || {};
    let mapelSet = new Set();
    Object.values(bank).forEach(function(item) {
        if (item && item.kelas === kelas) mapelSet.add(item.mapel);
    });

    let html = '<option value="">-- Pilih Mata Pelajaran --</option>';
    Array.from(mapelSet).sort().forEach(function(m) {
        html += '<option value="' + m + '">' + m + '</option>';
    });
    selMapel.innerHTML = html;
    document.getElementById('latihan-select-bab').innerHTML = '<option value="">-- Pilih Mapel Dahulu --</option>';
    if (selKes) selKes.innerHTML = '<option value="">-- Pilih Bab Dahulu --</option>';
};

window.updateDropdownLatihanBab = function() {
    let kelas = document.getElementById('latihan-select-kelas').value;
    let mapel = document.getElementById('latihan-select-mapel').value;
    let selBab = document.getElementById('latihan-select-bab');
    let selKes = document.getElementById('latihan-select-kesulitan');
    window.resetPanelTopikOpsionalLatihan();

    if (!mapel) {
        selBab.innerHTML = '<option value="">-- Pilih Mapel Dahulu --</option>';
        if (selKes) selKes.innerHTML = '<option value="">-- Pilih Bab Dahulu --</option>';
        return;
    }

    let bank = window.adminBankLatihanData || {};
    let babSet = new Set();

    Object.keys(bank).forEach(function(k) {
        let item = bank[k];
        if (item && item.kelas === kelas && item.mapel === mapel && item.bab) {
            babSet.add(item.bab);
        }
    });

    let html = '<option value="">-- Pilih Bab Materi --</option>';
    Array.from(babSet).sort().forEach(function(b) {
        html += '<option value="' + b + '">' + b + '</option>';
    });
    selBab.innerHTML = html;
    if (selKes) selKes.innerHTML = '<option value="">-- Pilih Bab Dahulu --</option>';
};

window.onUbahBabLatihanSiswa = function() {
    let kelas = document.getElementById('latihan-select-kelas').value;
    let mapel = document.getElementById('latihan-select-mapel').value;
    let bab = document.getElementById('latihan-select-bab').value;

    window.resetPanelTopikOpsionalLatihan();
    if (!bab) {
        window.updateDropdownLatihanKesulitan();
        return;
    }

    let bank = window.adminBankLatihanData || {};
    let topikCountMap = {};
    Object.values(bank).forEach(function(item) {
        if (item && item.kelas === kelas && item.mapel === mapel && item.bab === bab) {
            let tName = (typeof window.normalisasiTopikLatihan === 'function')
                ? window.normalisasiTopikLatihan(item.topik)
                : (String(item.topik || '').trim() || 'Umum');
            let arrS = Array.isArray(item.soal) ? item.soal : Object.values(item.soal || {});
            topikCountMap[tName] = (topikCountMap[tName] || 0) + arrS.length;
        }
    });

    let daftarTopik = Object.keys(topikCountMap).sort(function(a, b) {
        if (a === 'Umum') return 1;
        if (b === 'Umum') return -1;
        return a.localeCompare(b, 'id', { numeric: true });
    }).map(function(nama) {
        return { nama: nama, count: topikCountMap[nama] };
    });

    window._latihanTopikState.availableTopiks = daftarTopik;
    let adaSubTopik = daftarTopik.length > 1 || (daftarTopik.length === 1 && daftarTopik[0].nama !== 'Umum');

    if (adaSubTopik) {
        window.renderPanelTopikOpsionalLatihan();
    }
    window.updateDropdownLatihanKesulitan();
};

window.renderPanelTopikOpsionalLatihan = function() {
    let box = document.getElementById('latihan-topik-opsional-box');
    let statusEl = document.getElementById('latihan-topik-status-txt');
    let btnToggle = document.getElementById('btn-toggle-pilih-topik-lat');
    let wrapChips = document.getElementById('latihan-topik-chips-wrap');
    if (!box || !wrapChips) return;

    let st = window._latihanTopikState;
    if (!st.availableTopiks || st.availableTopiks.length === 0) {
        box.style.display = 'none';
        return;
    }

    box.style.display = 'block';
    if (!st.modeSpesifik) {
        if (statusEl) statusEl.innerText = '📚 Semua Topik (' + st.availableTopiks.length + ' Topik • 1 Bab Penuh)';
        if (btnToggle) {
            btnToggle.innerText = '🎯 Pilih Topik';
            btnToggle.classList.remove('is-active');
        }
        wrapChips.style.display = 'none';
    } else {
        let jmlDipilih = st.selectedTopiks.length;
        if (statusEl) {
            statusEl.innerText = jmlDipilih > 0
                ? ('🎯 Fokus ' + jmlDipilih + ' Topik Dipilih')
                : '🎯 Centang minimal 1 topik di bawah:';
        }
        if (btnToggle) {
            btnToggle.innerText = '📚 Semua Topik';
            btnToggle.classList.add('is-active');
        }
        wrapChips.style.display = 'flex';
        wrapChips.innerHTML = st.availableTopiks.map(function(tp) {
            let isChecked = st.selectedTopiks.indexOf(tp.nama) !== -1;
            let safeNama = tp.nama.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            return '<button type="button" class="lat-topik-chip' + (isChecked ? ' is-picked' : '') + '" onclick="window.toggleSatuTopikLatihan(\'' + safeNama + '\')">' +
                (isChecked ? '✓ ' : '') + tp.nama + ' <span>(' + tp.count + ')</span>' +
            '</button>';
        }).join('');
    }
};

window.togglePilihTopikLatihan = function() {
    let st = window._latihanTopikState;
    st.modeSpesifik = !st.modeSpesifik;
    if (st.modeSpesifik && st.selectedTopiks.length === 0 && st.availableTopiks.length > 0) {
        st.selectedTopiks = [st.availableTopiks[0].nama];
    }
    if (!st.modeSpesifik) {
        st.selectedTopiks = [];
    }
    window.renderPanelTopikOpsionalLatihan();
    window.updateDropdownLatihanKesulitan();
};

window.toggleSatuTopikLatihan = function(namaTopik) {
    let st = window._latihanTopikState;
    let idx = st.selectedTopiks.indexOf(namaTopik);
    if (idx === -1) st.selectedTopiks.push(namaTopik);
    else st.selectedTopiks.splice(idx, 1);

    window.renderPanelTopikOpsionalLatihan();
    window.updateDropdownLatihanKesulitan();
};

window.updateDropdownLatihanKesulitan = function() {
    let kelas = document.getElementById('latihan-select-kelas').value;
    let mapel = document.getElementById('latihan-select-mapel').value;
    let bab = document.getElementById('latihan-select-bab').value;
    let selKes = document.getElementById('latihan-select-kesulitan');
    if (!selKes) return;

    if (!bab) {
        selKes.innerHTML = '<option value="">-- Pilih Bab Dahulu --</option>';
        return;
    }

    let st = window._latihanTopikState;
    let pakaiFilterTopik = Boolean(st && st.modeSpesifik);
    let filterList = pakaiFilterTopik ? (st.selectedTopiks || []) : [];

    if (pakaiFilterTopik && filterList.length === 0) {
        selKes.innerHTML = '<option value="">-- Pilih Minimal 1 Topik di Atas --</option>';
        return;
    }

    let bank = window.adminBankLatihanData || {};
    let levelCounts = { C1: 0, C2: 0, HOTS: 0 };

    Object.keys(bank).forEach(function(k) {
        let item = bank[k];
        if (!item || item.kelas !== kelas || item.mapel !== mapel || item.bab !== bab) return;
        let tName = (typeof window.normalisasiTopikLatihan === 'function')
            ? window.normalisasiTopikLatihan(item.topik)
            : (String(item.topik || '').trim() || 'Umum');
        if (pakaiFilterTopik && filterList.indexOf(tName) === -1) return;

        let lvl = String(item.kesulitan || 'C1').toUpperCase().trim();
        let arrSoal = Array.isArray(item.soal) ? item.soal : Object.values(item.soal || {});
        if (levelCounts[lvl] !== undefined) levelCounts[lvl] += arrSoal.length;
    });

    let html = '<option value="">-- Pilih Tingkat Kesulitan --</option>';
    ['C1', 'C2', 'HOTS'].forEach(function(lvl) {
        if (levelCounts[lvl] > 0) {
            html += '<option value="LEVEL_' + lvl + '">Tingkat ' + lvl + ' (' + levelCounts[lvl] + ' Soal)</option>';
        }
    });

    if (levelCounts.C1 > 0 && levelCounts.C2 > 0) {
        html += '<option value="COMBO_C1_C2">C1 + C2 (Proporsi 40% : 60%)</option>';
    }
    if (levelCounts.C1 > 0 && levelCounts.C2 > 0 && levelCounts.HOTS > 0) {
        html += '<option value="COMBO_CAMPURAN">Campuran (30% : 40% : 30%)</option>';
    }

    selKes.innerHTML = html;
};

// =========================================================================
// 2. PENGINGAT TANPA LOGIN, BANNER PANEN XP, & PERSIAPAN SOAL LATIHAN
// =========================================================================
window.tampilkanPopupPengingatLatihanTanpaLogin = function(onCloseCallback) {
    let oldModal = document.getElementById('modal-pengingat-poin-latihan');
    if (oldModal) oldModal.remove();

    let modal = document.createElement('div');
    modal.id = 'modal-pengingat-poin-latihan';
    modal.className = 'modal-overlay';
    modal.style.display = 'flex';
    modal.style.zIndex = '1000090';

    function tutupDanLanjut() {
        modal.remove();
        if (onCloseCallback) onCloseCallback();
    }

    modal.onclick = function(e) {
        if (e.target === modal) tutupDanLanjut();
    };

    modal.innerHTML =
        '<div class="modal-box" style="width:390px; max-width:92vw; text-align:center; border-radius:14px; overflow:hidden; box-shadow:0 15px 35px rgba(0,0,0,0.3);">' +
            '<div class="modal-header" style="background:#fef9e7; border-bottom:1px solid #f9e79f; padding:14px 18px;">' +
                '<h3 style="margin:0; color:#d35400; font-size:16px;">⚠️ Pengingat Poin Latihan</h3>' +
                '<button type="button" class="close-btn" id="btn-x-pengingat-latihan" style="color:#d35400;">✕</button>' +
            '</div>' +
            '<div class="modal-body" style="padding:22px 20px;">' +
                '<div style="font-size:44px; margin-bottom:8px;">💡</div>' +
                '<p style="margin:0 0 18px 0; font-size:15px; font-weight:700; color:#1e293b; line-height:1.5;">Jika belum login, Anda tidak akan mendapatkan poin.</p>' +
                '<button type="button" id="btn-ok-pengingat-latihan" class="btn-action" style="background:#0b3954; width:100%; padding:11px; border-radius:25px; font-size:14px;">Mengerti & Lanjut Latihan ➔</button>' +
            '</div>' +
        '</div>';

    document.body.appendChild(modal);
    document.getElementById('btn-x-pengingat-latihan').onclick = tutupDanLanjut;
    document.getElementById('btn-ok-pengingat-latihan').onclick = tutupDanLanjut;
};

window.normalisasiDaftarSoalLatihan = function(rawSoalArray) {
    return (rawSoalArray || []).filter(Boolean).map(function(q, origIndex) {
        let copyQ = Object.assign({}, q);
        if (typeof copyQ.origIdx !== 'number') copyQ.origIdx = origIndex;
        let opts = Array.isArray(copyQ.options) ? copyQ.options : Object.values(copyQ.options || {});

        if (opts.length === 0 && copyQ.question && /<br\s*\/?>\s*[A-Ea-e][\.\)]/.test(copyQ.question)) {
            let parts = copyQ.question.split(/<br\s*\/?>/i);
            let qClean = [];
            parts.forEach(function(p) {
                let line = p.trim();
                if (/^[A-Ea-e][\.\)]\s*/.test(line)) {
                    let lbl = line.charAt(0).toUpperCase();
                    let txt = line.substring(2).trim();
                    opts.push({ label: lbl, text: txt });
                } else {
                    qClean.push(line);
                }
            });
            copyQ.question = qClean.join('<br>');
        }
        copyQ.options = opts.map(function(o, idx) {
            if (typeof o === 'string') return { label: String.fromCharCode(65 + idx), text: o };
            return { label: o.label || String.fromCharCode(65 + idx), text: o.text || '' };
        });

        let rawCorrect = copyQ.correct || copyQ.correctAnswers || copyQ.kunci || [];
        if (typeof rawCorrect === 'string') rawCorrect = [rawCorrect];
        else if (!Array.isArray(rawCorrect)) rawCorrect = Object.values(rawCorrect);

        if (rawCorrect.length === 0) {
            if (Array.isArray(copyQ.correctIndices) && copyQ.correctIndices.length > 0) {
                rawCorrect = copyQ.correctIndices.map(function(idx) { return String.fromCharCode(65 + Number(idx)); });
            } else if (typeof copyQ.correctIndex === 'number') {
                rawCorrect = [String.fromCharCode(65 + copyQ.correctIndex)];
            }
        }

        if (copyQ.type === 'Essay' || copyQ.type === 'essay') {
            copyQ.type = 'Essay';
        } else if (copyQ.options.length === 0 || copyQ.type === 'IS' || copyQ.type === 'short_answer') {
            copyQ.type = 'IS';
            let splitKeys = [];
            rawCorrect.forEach(function(k) {
                String(k).split(/\||,/).forEach(function(sub) {
                    if (sub.trim()) splitKeys.push(sub.trim());
                });
            });
            rawCorrect = splitKeys;
        } else if (copyQ.type === 'PGK' || copyQ.type === 'pgk') {
            copyQ.type = 'PGK';
            rawCorrect = (typeof window.normalisasiKunciPGK === 'function')
                ? window.normalisasiKunciPGK(rawCorrect, copyQ.options)
                : rawCorrect.map(function(k) { return String(k).toUpperCase().trim().charAt(0); }).filter(Boolean);
        } else {
            copyQ.type = 'PG';
            rawCorrect = (typeof window.normalisasiKunciPGK === 'function')
                ? window.normalisasiKunciPGK(rawCorrect, copyQ.options)
                : rawCorrect.map(function(k) { return String(k).toUpperCase().trim().charAt(0); }).filter(Boolean);
        }

        copyQ.correct = rawCorrect;
        return copyQ;
    });
};

window.acakArrayLatihan = function(arr) {
    let copy = (arr || []).slice();
    for (let i = copy.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        let tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
    }
    return copy;
};

window.cariPaketLatihanByLevel = function(kelas, mapel, bab, targetKesulitan, topikFilterArr) {
    let bank = window.adminBankLatihanData || {};
    let targetUpper = (targetKesulitan || '').toUpperCase().trim();
    let pakaiFilter = Array.isArray(topikFilterArr) && topikFilterArr.length > 0;
    let firstKey = null;
    let gabunganSoal = [];

    Object.keys(bank).sort().forEach(function(k) {
        let item = bank[k];
        if (!item || item.kelas !== kelas || item.mapel !== mapel || item.bab !== bab) return;
        if (String(item.kesulitan || '').toUpperCase().trim() !== targetUpper) return;

        let tName = (typeof window.normalisasiTopikLatihan === 'function')
            ? window.normalisasiTopikLatihan(item.topik)
            : (String(item.topik || '').trim() || 'Umum');
        if (pakaiFilter && topikFilterArr.indexOf(tName) === -1) return;

        if (!firstKey) firstKey = k;
        let arrS = Array.isArray(item.soal) ? item.soal : Object.values(item.soal || {});
        arrS.forEach(function(q, qIdx) {
            if (!q) return;
            gabunganSoal.push(Object.assign({}, q, { _sourceKey: k, origIdx: qIdx, _topikNama: tName }));
        });
    });

    if (gabunganSoal.length === 0) return null;
    return { key: firstKey, soal: gabunganSoal, kesulitan: targetUpper };
};

window.eksekusiMulaiLatihanInti = function() {
    let selKes = document.getElementById('latihan-select-kesulitan');
    let keyVal = (selKes && selKes.value) ? selKes.value : '';
    let inpJumlah = document.getElementById('latihan-jumlah-soal');
    let jumlahTotal = parseInt(inpJumlah ? inpJumlah.value : 20, 10);

    if (isNaN(jumlahTotal) || jumlahTotal < 20) {
        alert("⚠️ Ditolak! Minimal soal untuk berlatih adalah 20 soal.");
        if (inpJumlah) inpJumlah.value = 20;
        return;
    }

    if (!keyVal) return alert("Pilih Bab dan Tingkat Kesulitan terlebih dahulu!");

    let stTopik = window._latihanTopikState || {};
    if (stTopik.modeSpesifik && (!stTopik.selectedTopiks || stTopik.selectedTopiks.length === 0)) {
        return alert("⚠️ Pilih minimal 1 topik terlebih dahulu, atau klik tombol Semua Topik!");
    }

    let kelas = document.getElementById('latihan-select-kelas').value;
    let mapel = document.getElementById('latihan-select-mapel').value;
    let bab = document.getElementById('latihan-select-bab').value;
    let filterTopikAktif = stTopik.modeSpesifik ? stTopik.selectedTopiks.slice() : [];
    let isAcakAktif = (typeof window.apakahAcakSoalLatihanAktif === 'function') && window.apakahAcakSoalLatihanAktif();

    let rawSoalKumpulan = [];
    let kesulitanTitel = 'C1';
    let paketKeyUtama = keyVal;

    function ambilSoalDariLevel(targetKesulitan, jumlahKebutuhan) {
        let ditemukan = window.cariPaketLatihanByLevel(kelas, mapel, bab, targetKesulitan, filterTopikAktif);
        if (!ditemukan || !Array.isArray(ditemukan.soal)) return [];
        let pool = isAcakAktif ? window.acakArrayLatihan(ditemukan.soal) : ditemukan.soal.slice();
        return pool.slice(0, jumlahKebutuhan);
    }

    if (keyVal === 'COMBO_C1_C2') {
        let pC1 = Math.round(jumlahTotal * 0.40);
        let pC2 = jumlahTotal - pC1;
        rawSoalKumpulan = [].concat(ambilSoalDariLevel('C1', pC1), ambilSoalDariLevel('C2', pC2));
        if (isAcakAktif) rawSoalKumpulan = window.acakArrayLatihan(rawSoalKumpulan);
        kesulitanTitel = 'C1';
    } else if (keyVal === 'COMBO_CAMPURAN') {
        let pC1 = Math.round(jumlahTotal * 0.30);
        let pHOTS = Math.round(jumlahTotal * 0.30);
        let pC2 = jumlahTotal - pC1 - pHOTS;
        rawSoalKumpulan = [].concat(ambilSoalDariLevel('C1', pC1), ambilSoalDariLevel('C2', pC2), ambilSoalDariLevel('HOTS', pHOTS));
        if (isAcakAktif) rawSoalKumpulan = window.acakArrayLatihan(rawSoalKumpulan);
        kesulitanTitel = 'C1';
    } else if (keyVal.indexOf('LEVEL_') === 0) {
        let lvl = keyVal.replace('LEVEL_', '');
        let ditemukan = window.cariPaketLatihanByLevel(kelas, mapel, bab, lvl, filterTopikAktif);
        if (!ditemukan) return alert("Paket latihan tidak ditemukan di arsip!");
        let pool = isAcakAktif ? window.acakArrayLatihan(ditemukan.soal) : ditemukan.soal.slice();
        rawSoalKumpulan = pool.slice(0, jumlahTotal);
        kesulitanTitel = lvl;
        paketKeyUtama = ditemukan.key || keyVal;
    } else {
        let bank = window.adminBankLatihanData || {};
        let paketData = bank[keyVal];
        if (!paketData) return alert("Paket latihan tidak ditemukan di arsip!");
        let allSoal = Array.isArray(paketData.soal) ? paketData.soal : Object.values(paketData.soal || {});
        let mapped = allSoal.map(function(q, qIdx) { return Object.assign({}, q, { _sourceKey: keyVal, origIdx: qIdx }); });
        let pool = isAcakAktif ? window.acakArrayLatihan(mapped) : mapped;
        rawSoalKumpulan = pool.slice(0, jumlahTotal);
        kesulitanTitel = (paketData.kesulitan || 'C1').toUpperCase().trim();
    }

    if (rawSoalKumpulan.length === 0) return alert("Soal tidak ditemukan untuk kombinasi ini, atau stok soal habis!");

    if (typeof window.resetAntiMacroSession === "function") window.resetAntiMacroSession();
    let normalizedSoal = window.normalisasiDaftarSoalLatihan(rawSoalKumpulan);

    window.sesiLatihanSiswa = {
        paketKey: paketKeyUtama,
        kelas: kelas,
        mapel: mapel,
        bab: bab,
        selectedTopiks: filterTopikAktif,
        kesulitan: kesulitanTitel,
        isShuffled: isAcakAktif,
        soal: normalizedSoal,
        jawaban: {},
        _startTimeMs: Date.now(),
        _panenClaimed: false
    };
    window.tutupModal('modal-enter-latihan');
    window.bukaRuangLatihan();
};

window.mulaiLatihanSiswa = function() {
    let selKes = document.getElementById('latihan-select-kesulitan');
    let keyVal = (selKes && selKes.value) ? selKes.value : document.getElementById('latihan-select-bab').value;
    if (!keyVal) return alert("Pilih Bab dan Tingkat Kesulitan terlebih dahulu!");

    let stat = sessionStorage.getItem("statusLogin");
    if (stat !== "siswa" && stat !== "admin") {
        window.tampilkanPopupPengingatLatihanTanpaLogin(function() {
            window.eksekusiMulaiLatihanInti();
        });
        return;
    }
    window.eksekusiMulaiLatihanInti();
};

// =========================================================================
// 3. JALUR BELAJAR ADAPTIF (C1 ➔ C2 ➔ HOTS) & RENDER SOAL LATIHAN
// =========================================================================
window.muatLevelAdaptifLatihan = function(targetLevel) {
    if (!window.sesiLatihanSiswa) return;
    let kls = window.sesiLatihanSiswa.kelas;
    let mpl = window.sesiLatihanSiswa.mapel;
    let bab = window.sesiLatihanSiswa.bab;
    let prevTopiks = Array.isArray(window.sesiLatihanSiswa.selectedTopiks) ? window.sesiLatihanSiswa.selectedTopiks : [];
    let prevDisableMG = Boolean(window.sesiLatihanSiswa.disableMiniGames);
    let isAcakAktif = (typeof window.apakahAcakSoalLatihanAktif === 'function') && window.apakahAcakSoalLatihanAktif();

    let paketTarget = window.cariPaketLatihanByLevel(kls, mpl, bab, targetLevel, prevTopiks);
    if (!paketTarget || !paketTarget.soal || paketTarget.soal.length === 0) {
        return alert("⚠️ Soal untuk tingkat " + targetLevel + " pada pilihan materi ini belum tersedia di Bank Latihan.");
    }

    window.tutupModalHasilQuiz();
    let pool = isAcakAktif ? window.acakArrayLatihan(paketTarget.soal) : paketTarget.soal.slice();
    let soalNormalized = window.normalisasiDaftarSoalLatihan(pool);

    window.sesiLatihanSiswa = {
        paketKey: paketTarget.key,
        kelas: kls,
        mapel: mpl,
        bab: bab,
        selectedTopiks: prevTopiks,
        kesulitan: targetLevel.toUpperCase(),
        isShuffled: isAcakAktif,
        soal: soalNormalized,
        jawaban: {},
        disableMiniGames: prevDisableMG,
        _startTimeMs: Date.now(),
        _panenClaimed: false
    };

    window.bukaRuangLatihan();
};

window.ulangSoalSalahLatihanC1 = function() {
    if (!window.sesiLatihanSiswa || !Array.isArray(window.sesiLatihanSiswa.soal)) return;
    let hasilBenarArr = window.sesiLatihanSiswa.hasilBenar || [];
    let soalSalahSaja = window.sesiLatihanSiswa.soal.filter(function(q, idx) {
        return !hasilBenarArr[idx];
    });

    if (soalSalahSaja.length === 0) {
        return alert("🎉 Semua soal sudah Anda jawab dengan benar!");
    }

    window.tutupModalHasilQuiz();
    window.sesiLatihanSiswa.soal = soalSalahSaja.map(function(q) {
        return Object.assign({}, q);
    });
    window.sesiLatihanSiswa.jawaban = {};
    window.sesiLatihanSiswa.hasilSudahTampil = false;

    window.bukaRuangLatihan();
};

window.selesaiAdaptifKeBeranda = function() {
    window.tutupModalHasilQuiz();
    window.keluarRuangLatihanSiswa();
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.bukaRuangLatihan = function() {
    let aiBox = document.getElementById("ai-tutor-box");
    if (aiBox) aiBox.style.display = "none";

    let header = document.getElementById('header-wrap');
    let nav = document.getElementById('main-nav');
    let breadcrumb = document.querySelector('.bottom-breadcrumb-bar');
    if (header) header.style.display = 'none';
    if (nav) nav.style.display = 'none';
    if (breadcrumb) breadcrumb.style.display = 'none';

    document.body.style.overflow = 'auto';
    document.body.classList.remove('strict-mode-active');

    let room = document.getElementById('ujian-strict-room');
    if (room) {
        room.style.display = 'block';
        room.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });

    let topikInfo = (Array.isArray(window.sesiLatihanSiswa.selectedTopiks) && window.sesiLatihanSiswa.selectedTopiks.length > 0)
        ? (' • Topik: ' + window.sesiLatihanSiswa.selectedTopiks.join(', '))
        : '';

    let judulUI = document.getElementById('ujian-judul-ui');
    if (judulUI) {
        judulUI.style.color = '#2c3e50';
        judulUI.innerText = '🚀 Latihan: ' + window.sesiLatihanSiswa.bab + ' (Tingkat ' + window.sesiLatihanSiswa.kesulitan + ')';
    }

    let isAdmin = sessionStorage.getItem("statusLogin") === "admin";
    let modeUrutTxt = window.sesiLatihanSiswa.isShuffled ? 'Soal diacak' : 'Soal berurutan sesuai Bank Soal';
    let subUI = document.getElementById('ujian-strict-subtitle');
    if (subUI) {
        subUI.innerText = isAdmin
            ? '🛠️ Mode Admin Aktif: Klik langsung pada teks soal, opsi, atau pembahasan untuk mengedit, atau klik 🗑️ untuk membuang soal.'
            : 'Jalur Belajar Adaptif (' + window.sesiLatihanSiswa.kesulitan + ')' + topikInfo + ' • ' + modeUrutTxt + '.';
    }

    let timerEl = document.getElementById('ujian-timer-fixed');
    if (timerEl) timerEl.style.display = 'none';

    window.isStrictUjianActive = false;
    window.renderSoalLatihanSiswa();
};

window.keluarRuangLatihanSiswa = function() {
    let room = document.getElementById('ujian-strict-room');
    if (room) room.style.display = 'none';

    let header = document.getElementById('header-wrap');
    let nav = document.getElementById('main-nav');
    let breadcrumb = document.querySelector('.bottom-breadcrumb-bar');
    if (header) header.style.display = 'block';
    if (nav) nav.style.display = 'flex';
    if (breadcrumb) breadcrumb.style.display = 'flex';

    let judulUI = document.getElementById('ujian-judul-ui');
    if (judulUI) judulUI.style.color = '#c0392b';
    let subUI = document.getElementById('ujian-strict-subtitle');
    if (subUI) subUI.innerText = 'Mode Ketat: Dilarang Keluar atau Membuka Aplikasi Lain!';

    let b = document.getElementById('btn-toggle-cbt-nav');
    if (b) b.style.display = 'none';
    let d = document.getElementById('cbt-nav-drawer');
    if (d) d.classList.remove('show-nav');
};

window.pilihGambarSoalLatihanAdmin = function(soalIdx) {
    let inp = document.getElementById("input-img-latihan-admin");
    if (!inp) {
        inp = document.createElement("input");
        inp.type = "file";
        inp.id = "input-img-latihan-admin";
        inp.accept = "image/*";
        inp.style.display = "none";
        document.body.appendChild(inp);
    }
    inp.onchange = function() {
        let f = this.files && this.files[0];
        this.value = "";
        if (!f) return;
        let targetEl = document.getElementById("latihan-edit-q-" + soalIdx);
        if (targetEl && typeof window.sisipkanGambarKeFieldSoal === "function") {
            window.sisipkanGambarKeFieldSoal(targetEl, f, null);
        }
    };
    inp.click();
};

window.simpanEditanLatihanAdmin = function(soalIdx, field, optIdx, newValue, onDone) {
    if (sessionStorage.getItem("statusLogin") !== "admin" || !window.sesiLatihanSiswa) {
        if (typeof onDone === "function") onDone(false);
        return;
    }
    let q = window.sesiLatihanSiswa.soal[soalIdx];
    if (!q) {
        if (typeof onDone === "function") onDone(false);
        return;
    }

    let cleanVal = (newValue || "").trim();
    if (field === 'question') {
        q.question = cleanVal;
    } else if (field === 'option' && q.options && q.options[optIdx]) {
        q.options[optIdx].text = cleanVal;
    } else if (field === 'explanation') {
        q.explanation = cleanVal;
    } else if (field === 'correct') {
        q.correct = cleanVal.split(/\||,/).map(function(s) { return s.trim(); }).filter(Boolean);
    }

    let key = q._sourceKey || window.sesiLatihanSiswa.paketKey;
    if (key && window.adminBankLatihanData && window.adminBankLatihanData[key]) {
        let bankSoalCol = window.adminBankLatihanData[key].soal;
        if (bankSoalCol && typeof q.origIdx === 'number' && bankSoalCol[q.origIdx]) {
            bankSoalCol[q.origIdx].question = q.question;
            bankSoalCol[q.origIdx].options = q.options;
            bankSoalCol[q.origIdx].explanation = q.explanation;
            bankSoalCol[q.origIdx].correct = q.correct;

            if (typeof window.simpanBankLatihanKeDB === "function") window.simpanBankLatihanKeDB();

            let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").trim().toLowerCase();
            try {
                Object.keys(sessionStorage).forEach(function(k) {
                    if (k.indexOf("rest_ttl_") === 0 && k.indexOf("admin_bank_latihan") !== -1) {
                        sessionStorage.removeItem(k);
                    }
                });
            } catch (e) {}

            if (typeof window.tulisDataRestFirebase === "function") {
                let pSoal = "data_guru/" + guru + "/admin_bank_latihan/" + key + "/soal/" + q.origIdx;
                window.tulisDataRestFirebase(pSoal, JSON.parse(JSON.stringify(bankSoalCol[q.origIdx])), "PUT", function() {
                    if (typeof onDone === "function") onDone(true);
                }, function() {
                    if (typeof onDone === "function") onDone(false);
                });
                return;
            }
            if (typeof onDone === "function") onDone(true);
            return;
        }
    }
    if (typeof onDone === "function") onDone(false);
};

window.buangSoalLatihanAdmin = function(soalIdx) {
    if (sessionStorage.getItem("statusLogin") !== "admin" || !window.sesiLatihanSiswa) return;
    let q = window.sesiLatihanSiswa.soal[soalIdx];
    if (!q) return;
    if (!confirm("Buang soal nomor " + (soalIdx + 1) + " ini secara permanen dari Bank Latihan?")) return;

    let key = q._sourceKey || window.sesiLatihanSiswa.paketKey;
    let origToDelete = q.origIdx;

    window.sesiLatihanSiswa.soal.splice(soalIdx, 1);

    if (key && window.adminBankLatihanData && window.adminBankLatihanData[key]) {
        let bankSoalArr = window.adminBankLatihanData[key].soal;
        if (Array.isArray(bankSoalArr) && typeof origToDelete === 'number') {
            bankSoalArr.splice(origToDelete, 1);
            window.sesiLatihanSiswa.soal.forEach(function(item) {
                let itemKey = item._sourceKey || window.sesiLatihanSiswa.paketKey;
                if (itemKey === key && item.origIdx > origToDelete) item.origIdx -= 1;
            });
            if (typeof window.simpanBankLatihanKeDB === "function") window.simpanBankLatihanKeDB();
        }
    }

    window.renderSoalLatihanSiswa();
};

window.renderSoalLatihanSiswa = function() {
    let container = document.getElementById('ujian-strict-container');
    if (!container) return;

    let isAdmin = sessionStorage.getItem("statusLogin") === "admin";
    let soalArr = (window.sesiLatihanSiswa && window.sesiLatihanSiswa.soal) ? window.sesiLatihanSiswa.soal : [];
    window.sesiLatihanSiswa.statusJawab = new Array(soalArr.length).fill(false);
    window.sesiLatihanSiswa.hasilBenar = new Array(soalArr.length).fill(false);
    window.sesiLatihanSiswa.skorTotal = 0;
    window.sesiLatihanSiswa.hasilSudahTampil = false;
    window.sesiLatihanSiswa.minigameTriggeredMap = {};

    let judulCetak = ((window.sesiLatihanSiswa.bab || 'LATIHAN') + ' ' + (window.sesiLatihanSiswa.mapel || '') + ' ' + (window.sesiLatihanSiswa.kelas || '')).trim().replace(/'/g, "\\'");

    let html = '<div style="max-width:800px; margin:0 auto;">';

    html += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:25px; background:white; padding:12px 16px; border-radius:10px; box-shadow:0 2px 8px rgba(0,0,0,0.06); border:1px solid #e1e8ed; flex-wrap:wrap; gap:10px;">' +
        '<div style="display:flex; gap:10px; flex-wrap:wrap;">' +
            '<button class="btn-action" style="background:#2c3e50; padding:8px 16px; font-size:12px; border-radius:30px; display:flex; align-items:center; gap:6px; width:auto;" onclick="window.cetakDokumenUniversal(\'pdf\', \'' + judulCetak + '\', window.sesiLatihanSiswa.soal)">🖨️ Print PDF</button>' +
            '<button class="btn-action" style="background:#2c3e50; padding:8px 16px; font-size:12px; border-radius:30px; display:flex; align-items:center; gap:6px; width:auto;" onclick="window.cetakDokumenUniversal(\'word\', \'' + judulCetak + '\', window.sesiLatihanSiswa.soal)">📄 Export Word</button>' +
        '</div>' +
        '<button class="btn-action" style="background:#e74c3c; padding:8px 18px; font-size:12px; border-radius:30px; display:flex; align-items:center; gap:6px; width:auto;" onclick="window.keluarRuangLatihanSiswa()">✕ Keluar Ruang</button>' +
    '</div>';

    soalArr.forEach(function(q, idx) {
        let kunciArr = Array.isArray(q.correct) ? q.correct : [];
        let opsiArr = Array.isArray(q.options) ? q.options : [];

        let btnBuangSoal = isAdmin
            ? '<div style="position:absolute; top:15px; right:15px; display:flex; gap:6px; z-index:10;">' +
                  '<button type="button" style="background:#0284c7; color:white; border:none; border-radius:4px; padding:6px 9px; font-size:11px; font-weight:bold; cursor:pointer; box-shadow:0 2px 4px rgba(0,0,0,0.2);" onclick="window.pilihGambarSoalLatihanAdmin(' + idx + ')" title="Sisipkan Gambar ke Soal">🖼️ Gambar</button>' +
                  '<button type="button" style="background:#e74c3c; color:white; border:none; border-radius:4px; padding:6px 10px; font-size:11px; font-weight:bold; cursor:pointer; box-shadow:0 2px 4px rgba(0,0,0,0.2);" onclick="window.buangSoalLatihanAdmin(' + idx + ')" title="Buang Soal Ini">🗑️ Buang Soal</button>' +
              '</div>'
            : '';

        let qEditAttr = isAdmin
            ? 'id="latihan-edit-q-' + idx + '" class="latihan-editable-field" contenteditable="true" style="display:inline-block; min-width:60%; outline:none; cursor:text; background:#fffdf9; padding:4px 6px; border-radius:4px; border-bottom:1px dashed #e67e22;" onblur="window.simpanEditanLatihanAdmin(' + idx + ', \'question\', null, this.innerHTML)"'
            : '';

        html += '<div class="quiz-question-card" id="card-latihan-' + idx + '" style="margin-bottom:25px; box-shadow:0 4px 12px rgba(0,0,0,0.05); border-radius:10px; background:white; padding:22px 20px 20px 20px; border:1px solid #e1e8ed; border-left:4px solid #3498db; position:relative;">' +
            btnBuangSoal +
            '<div class="quiz-question-text" style="font-size:15px; color:#2c3e50; margin-bottom:15px; line-height:1.5; padding-bottom:8px; padding-right:' + (isAdmin ? '100px' : '0') + ';">' +
                '<span>' + (idx + 1) + '. </span><span ' + qEditAttr + '>' + (q.question || '') + '</span>' +
            '</div>';

        if (q.type === 'IS' || q.type === 'Essay' || opsiArr.length === 0) {
            html += '<input type="text" id="input-latihan-' + idx + '" class="input-box" placeholder="Ketik jawaban Anda lalu tekan Enter..." style="font-size:14px; padding:11px 14px; border:1px solid #cbd5e1; border-radius:8px; width:100%; box-sizing:border-box; margin-bottom:0;" onchange="window.simpanJawabanLatihan(' + idx + ', this)" onkeydown="if(event.key===\'Enter\'){this.blur();}">';
        } else {
            html += '<div class="quiz-options" style="display:flex; flex-direction:column; gap:8px;">';
            opsiArr.forEach(function(opt, oIdx) {
                let optEditSpan = isAdmin
                    ? '<span class="latihan-editable-field" contenteditable="true" style="flex:1; outline:none; border-bottom:1px dashed #e67e22; background:#fffdf9; cursor:text; padding:2px 4px;" onclick="event.stopPropagation();" onblur="window.simpanEditanLatihanAdmin(' + idx + ', \'option\', ' + oIdx + ', this.innerHTML)">' + opt.text + '</span>'
                    : '<span>' + opt.text + '</span>';

                if (q.type === 'PGK') {
                    html += '<label id="opsi-lbl-' + idx + '-' + opt.label + '" class="quiz-option-btn opsi-latihan-' + idx + '" data-label="' + opt.label + '" style="display:flex; align-items:center; gap:10px; background:white; border:1px solid #e1e8ed; padding:12px 15px; border-radius:6px; cursor:pointer; font-size:14px; color:#34495e;">' +
                                '<input type="checkbox" id="chk-latihan-' + idx + '-' + opt.label + '" style="width:16px; height:16px; cursor:pointer; accent-color:#2980b9;" onchange="window.pilihJawabanLatihanPGK(' + idx + ', \'' + opt.label + '\', this.checked)">' +
                                '<b>' + opt.label + '.</b> ' + optEditSpan +
                             '</label>';
                } else {
                    html += '<div id="opsi-btn-' + idx + '-' + opt.label + '" class="quiz-option-btn opsi-latihan-' + idx + '" data-label="' + opt.label + '" style="display:flex; align-items:center; gap:6px; text-align:left; background:white; border:1px solid #e1e8ed; padding:12px 15px; border-radius:6px; cursor:pointer; font-size:14px; color:#34495e; transition:0.2s;" onclick="window.pilihJawabanLatihanPG(' + idx + ', \'' + opt.label + '\', this)">' +
                                '<b>' + opt.label + '.</b> ' + optEditSpan +
                             '</div>';
                }
            });
            if (q.type === 'PGK') {
                html += '<button type="button" id="btn-oke-pgk-latihan-' + idx + '" class="btn-action" style="background:#27ae60; width:auto; align-self:flex-start; padding:8px 18px; font-size:13px; margin-top:6px; border-radius:8px;" onclick="window.kunciJawabanLatihanPGK(' + idx + ')">✅ Oke / Kunci Jawaban</button>';
            }
            html += '</div>';
        }

        let bahasDisplay = isAdmin ? 'block' : 'none';
        let kunciEditAttr = isAdmin
            ? 'contenteditable="true" style="outline:none; border-bottom:1px dashed #e74c3c; padding:1px 4px; cursor:text; background:#fdf2e9; border-radius:3px;" onblur="window.simpanEditanLatihanAdmin(' + idx + ', \'correct\', null, this.innerText)"'
            : '';
        let bahasEditAttr = isAdmin
            ? 'class="latihan-editable-field" contenteditable="true" style="outline:none; border-bottom:1px dashed #e74c3c; padding:2px 4px; cursor:text; background:#fdf2e9; border-radius:3px; display:inline-block; min-width:60%;" onblur="window.simpanEditanLatihanAdmin(' + idx + ', \'explanation\', null, this.innerHTML)"'
            : '';

        html += '<div id="bahas-' + idx + '" style="display:' + bahasDisplay + '; margin-top:15px; padding:12px 15px; background:#ebf5fb; border-left:4px solid #2980b9; border-radius:6px; font-size:13px; color:#2c3e50;">' +
                    '<strong style="color:#2980b9;">Kunci: <span ' + kunciEditAttr + '>' + (kunciArr.join(', ') || '-') + '</span></strong><br>' +
                    '<div style="margin-top:6px; color:#34495e;"><strong>Pembahasan:</strong> <span ' + bahasEditAttr + '>' + (q.explanation || 'Tidak ada pembahasan.') + '</span></div>' +
                 '</div>';
        html += '</div>';
    });

    html += '<div id="panel-adaptif-bawah-ruang" style="display:none; background:white; border:2px solid #3498db; border-radius:12px; padding:18px 20px; margin-top:25px; margin-bottom:70px; box-shadow:0 8px 25px rgba(0,0,0,0.1);">' +
                '<div id="teks-adaptif-bawah-ruang" style="text-align:center; font-weight:bold; font-size:14px; color:#2c3e50; margin-bottom:14px;"></div>' +
                '<div id="bar-tombol-adaptif-bawah-ruang" style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px; align-items:center;"></div>' +
            '</div>';

    html += '</div>';
    container.innerHTML = html;

    if (typeof window.renderCbtNavigation === 'function') {
        window.renderCbtNavigation(soalArr.length, 'latihan');
    }
};

window.bangunHTMLTombolAdaptif = function(levelSekarang, nilaiAkhir, jmlSalah) {
    let lvl = (levelSekarang || 'C1').toUpperCase().trim();
    if (!['C1', 'C2', 'HOTS'].includes(lvl)) lvl = 'C1';

    let btnKiri = '<div></div>';
    let btnTengah = '<div></div>';
    let btnKanan = '<div></div>';
    let pesanAdaptif = '';

    if (lvl === 'C1') {
        if (nilaiAkhir < 100 && jmlSalah > 0) {
            btnKiri = '<button type="button" class="btn-action" style="background:#e67e22; width:100%; padding:10px 12px; font-size:12px; border-radius:8px; justify-self:start;" onclick="window.ulangSoalSalahLatihanC1()">🔄 Coba Lagi yang Salah (' + jmlSalah + ')</button>';
        }
        if (nilaiAkhir >= 80) {
            btnKanan = '<button type="button" class="btn-action" style="background:#27ae60; width:100%; padding:10px 12px; font-size:12px; border-radius:8px; justify-self:end;" onclick="window.muatLevelAdaptifLatihan(\'C2\')">🚀 Lanjut Soal C2 ➔</button>';
        }
        if (nilaiAkhir === 100) {
            pesanAdaptif = '🌟 Sempurna! Kamu menguasai penuh pondasi C1. Silakan lanjut ke soal tingkat C2 di kanan bawah!';
        } else if (nilaiAkhir >= 80) {
            pesanAdaptif = '👍 Nilai kamu sudah mencapai target (≥80)! Kamu bisa memperbaiki soal yang salah (kiri bawah) atau langsung lanjut ke soal C2 (kanan bawah).';
        } else {
            pesanAdaptif = '💪 Jangan menyerah! Tekan tombol di kiri bawah untuk mencoba kembali soal-soal yang masih salah hingga tuntas.';
        }
    } else if (lvl === 'C2') {
        if (nilaiAkhir < 60) {
            btnKiri = '<button type="button" class="btn-action" style="background:#e74c3c; width:100%; padding:10px 12px; font-size:12px; border-radius:8px; justify-self:start;" onclick="window.muatLevelAdaptifLatihan(\'C1\')">⬅️ Kerjakan C1</button>';
            pesanAdaptif = '📘 Nilai kamu masih di bawah 60. Mari perkuat kembali konsep dasar di tingkat C1 lewat tombol di kiri bawah.';
        } else if (nilaiAkhir >= 60 && nilaiAkhir < 75) {
            btnTengah = '<button type="button" class="btn-action" style="background:#f39c12; width:100%; padding:10px 12px; font-size:12px; border-radius:8px; justify-self:center;" onclick="window.muatLevelAdaptifLatihan(\'C2\')">🔄 Kerjakan Ulang</button>';
            pesanAdaptif = '🔥 Hampir berhasil! Raih minimal skor 75 untuk membuka tantangan HOTS. Klik Kerjakan Ulang di tengah bawah.';
        } else {
            btnKanan = '<button type="button" class="btn-action" style="background:#8e44ad; width:100%; padding:10px 12px; font-size:12px; border-radius:8px; justify-self:end;" onclick="window.muatLevelAdaptifLatihan(\'HOTS\')">🔥 Lanjut HOTS ➔</button>';
            pesanAdaptif = '🚀 Mantap! Kamu lulus tantangan C2. Saatnya menaklukkan level tertinggi (HOTS) lewat tombol di kanan bawah!';
        }
    } else if (lvl === 'HOTS') {
        if (nilaiAkhir < 60) {
            btnKiri = '<button type="button" class="btn-action" style="background:#e74c3c; width:100%; padding:10px 12px; font-size:12px; border-radius:8px; justify-self:start;" onclick="window.muatLevelAdaptifLatihan(\'C2\')">⬅️ Kerjakan C2</button>';
            pesanAdaptif = '📘 Soal analisis HOTS memang menantang! Mari matangkan kembali pemahaman konsep di tingkat C2 lewat tombol di kiri bawah.';
        } else if (nilaiAkhir >= 60 && nilaiAkhir < 75) {
            btnTengah = '<button type="button" class="btn-action" style="background:#f39c12; width:100%; padding:10px 12px; font-size:12px; border-radius:8px; justify-self:center;" onclick="window.muatLevelAdaptifLatihan(\'HOTS\')">🔄 Kerjakan Ulang</button>';
            pesanAdaptif = '⚡ Sedikit lagi mencapai batas kelulusan HOTS (75)! Yuk kerjakan ulang lewat tombol di tengah bawah.';
        } else {
            btnKanan = '<button type="button" class="btn-action" style="background:#16a085; width:100%; padding:10px 12px; font-size:12px; border-radius:8px; justify-self:end;" onclick="window.selesaiAdaptifKeBeranda()">🏆 Luar Biasa! ➔</button>';
            pesanAdaptif = '🏆 LUAR BIASA! Kamu telah menaklukkan puncak tertinggi (HOTS) pada bab ini dengan sangat gemilang!';
        }
    }

    return {
        gridHTML: btnKiri + btnTengah + btnKanan,
        pesan: pesanAdaptif,
        levelLabel: 'TINGKAT ' + lvl
    };
};

window.berikanHadiahLangsungPerSoalLatihan = function(tipeSoal, anchorEl) {
    let stat = sessionStorage.getItem("statusLogin");
    let rawU = (sessionStorage.getItem("username") || "").trim().toLowerCase();
    if (stat !== "siswa" || !rawU || rawU === "sbd" || rawU === "tamu" || rawU === "mahardika") return;

    if (window.sesiLatihanSiswa) window.sesiLatihanSiswa._xpPerSoalAktif = true;

    let t = String(tipeSoal || "PG").toUpperCase();
    let poin = (typeof window.dapatkanPoinXPPerSoal === "function")
        ? window.dapatkanPoinXPPerSoal(t)
        : (t === "PGK" ? 20 : (t === "IS" ? 50 : (t === "ESSAY" ? 100 : 10)));

    if (typeof window.rekamProgresEventSASDariLatihan === "function") {
        window.rekamProgresEventSASDariLatihan(t);
    }

    let fnTambahXP = window.masterTambahXPSiswa || window.tambahXPSiswa;
    if (typeof fnTambahXP === "function") {
        fnTambahXP(poin, "latihan_per_soal", [{ type: t, sudahBenar: true }]);
    }
    if (typeof window.tampilkanBadgeHadiahKuis === "function") {
        window.tampilkanBadgeHadiahKuis(anchorEl, "🎉 Jawaban Benar! +" + poin + " XP & +" + poin + " Coin");
    }
};

window.tampilkanModalHasilAkhirLatihan = function() {
    if (!window.sesiLatihanSiswa) return;
    let dijawab = window.sesiLatihanSiswa.statusJawab.filter(Boolean).length;
    let total = window.sesiLatihanSiswa.soal.length;

    if (total > 0 && dijawab === total && !window.sesiLatihanSiswa.hasilSudahTampil) {
        window.sesiLatihanSiswa.hasilSudahTampil = true;
        let nilaiAkhir = Math.round((window.sesiLatihanSiswa.skorTotal / total) * 100);
        let jmlSalah = total - window.sesiLatihanSiswa.skorTotal;

        if (sessionStorage.getItem("statusLogin") === "siswa" && typeof window.catatRiwayatAktivitasSiswa === "function") {
            let namaPaketLat = "Latihan: " + (window.sesiLatihanSiswa.bab || "Materi") + " (" + (window.sesiLatihanSiswa.mapel || "") + " - " + (window.sesiLatihanSiswa.kesulitan || "C1") + ")";
            let detailLat = "Jumlah: " + total + " Soal | Benar: " + window.sesiLatihanSiswa.skorTotal + " | Salah: " + jmlSalah + " | Skor: " + nilaiAkhir;
            window.catatRiwayatAktivitasSiswa("soal", namaPaketLat, detailLat);
        }

        // Jika belum diberikan per soal, berikan sekaligus di akhir
        if (sessionStorage.getItem("statusLogin") === "siswa" && !window.sesiLatihanSiswa._xpPerSoalAktif) {
            let rincianBenar = window.sesiLatihanSiswa.soal.map(function(q, i) {
                return { type: q.type || 'PG', sudahBenar: Boolean(window.sesiLatihanSiswa.hasilBenar[i]) };
            });
            if (typeof window.rekamProgresEventSASDariLatihan === "function") {
                rincianBenar.forEach(function(item) {
                    if (item.sudahBenar) window.rekamProgresEventSASDariLatihan(item.type);
                });
            }
            let fnTambahXP = window.masterTambahXPSiswa || window.tambahXPSiswa;
            if (typeof fnTambahXP === "function") {
                fnTambahXP(nilaiAkhir, 'latihan', rincianBenar);
            }
        }

        let navAdaptif = window.bangunHTMLTombolAdaptif(window.sesiLatihanSiswa.kesulitan, nilaiAkhir, jmlSalah);

        let panelBawah = document.getElementById('panel-adaptif-bawah-ruang');
        let teksBawah = document.getElementById('teks-adaptif-bawah-ruang');
        let barBawah = document.getElementById('bar-tombol-adaptif-bawah-ruang');
        if (panelBawah && teksBawah && barBawah) {
            panelBawah.style.display = 'block';
            teksBawah.innerHTML = '📊 Skor Akhir ' + navAdaptif.levelLabel + ': <span style="color:#2980b9; font-size:18px;">' + nilaiAkhir + '</span> (Benar ' + window.sesiLatihanSiswa.skorTotal + ' dari ' + total + ')<br><span style="font-size:12px; color:#64748b; font-weight:normal;">' + navAdaptif.pesan + '</span>';
            barBawah.innerHTML = navAdaptif.gridHTML;
        }

        let modal = document.getElementById('modal-quiz-result');
        if (modal) {
            let badgeEl = document.getElementById('quiz-result-level-badge');
            if (badgeEl) badgeEl.innerText = navAdaptif.levelLabel + ' • ' + (window.sesiLatihanSiswa.bab || '');

            let scoreEl = document.getElementById('quiz-result-score');
            if (scoreEl) {
                scoreEl.innerText = nilaiAkhir;
                scoreEl.style.color = nilaiAkhir >= 75 ? '#27ae60' : (nilaiAkhir >= 60 ? '#f39c12' : '#e74c3c');
            }

            let correctEl = document.getElementById('quiz-result-correct');
            if (correctEl) correctEl.innerText = window.sesiLatihanSiswa.skorTotal;

            let totalEl = document.getElementById('quiz-result-total');
            if (totalEl) totalEl.innerText = total;

            let msgEl = document.getElementById('quiz-result-adaptive-msg');
            if (msgEl) msgEl.innerText = navAdaptif.pesan;

            let actEl = document.getElementById('quiz-result-adaptive-actions');
            if (actEl) actEl.innerHTML = navAdaptif.gridHTML;

            window.bukaModal('modal-quiz-result');
            modal.style.zIndex = "999999";
            if (typeof window.tampilkanInfoProgresEventSASDiHasil === "function") {
                window.tampilkanInfoProgresEventSASDiHasil();
            }
        }
    }
};

window.cekSelesaiLatihan = function() {
    if (!window.sesiLatihanSiswa || !Array.isArray(window.sesiLatihanSiswa.statusJawab)) return;
    let dijawab = window.sesiLatihanSiswa.statusJawab.filter(Boolean).length;
    let total = window.sesiLatihanSiswa.soal.length;

    if (!window.sesiLatihanSiswa.minigameTriggeredMap) {
        window.sesiLatihanSiswa.minigameTriggeredMap = {};
    }

    if (total > 0 && dijawab === total) {
        window.tampilkanModalHasilAkhirLatihan();
        return;
    }

    if (dijawab > 0 && dijawab % 10 === 0 && !window.sesiLatihanSiswa.disableMiniGames && !window.sesiLatihanSiswa.minigameTriggeredMap[dijawab]) {
        window.sesiLatihanSiswa.minigameTriggeredMap[dijawab] = true;
        setTimeout(function() {
            window.bukaMiniGameLatihan(function() {
                window.tampilkanModalHasilAkhirLatihan();
            });
        }, 350);
    }
};

// =========================================================================
// 4. LOGIKA MENJAWAB SOAL LATIHAN (PG, PGK, ISIAN) & HADIAH XP REAL-TIME
// =========================================================================
window.pilihJawabanLatihanPG = function(soalIdx, labelPilihan, btnEl) {
    if (window.sesiLatihanSiswa.statusJawab[soalIdx]) return;

    let q = window.sesiLatihanSiswa.soal[soalIdx];
    let kunciArr = Array.isArray(q.correct)
        ? q.correct.map(function(k) { return String(k).toUpperCase().trim().charAt(0); })
        : [];
    let pilUpper = String(labelPilihan || "").toUpperCase().trim().charAt(0);

    window.sesiLatihanSiswa.statusJawab[soalIdx] = true;
    window.sesiLatihanSiswa.jawaban[soalIdx] = pilUpper;

    let isCorrect = kunciArr.includes(pilUpper);
    if (!Array.isArray(window.sesiLatihanSiswa.hasilBenar)) window.sesiLatihanSiswa.hasilBenar = [];
    window.sesiLatihanSiswa.hasilBenar[soalIdx] = isCorrect;
    if (isCorrect) {
        window.sesiLatihanSiswa.skorTotal += 1;
        window.berikanHadiahLangsungPerSoalLatihan('PG', btnEl);
        if (typeof window.catatPGBenarEventCastle === "function") {
            window.catatPGBenarEventCastle(1);
        }
    }

    document.querySelectorAll('.opsi-latihan-' + soalIdx).forEach(function(btn) {
        btn.style.cursor = 'not-allowed';
        btn.disabled = true;
        let lbl = String(btn.getAttribute('data-label') || '').toUpperCase().trim().charAt(0);
        if (kunciArr.includes(lbl)) {
            btn.style.background = '#d5f5e3'; btn.style.borderColor = '#27ae60'; btn.style.color = '#1e8449'; btn.style.fontWeight = 'bold';
        } else if (lbl === pilUpper && !isCorrect) {
            btn.style.background = '#fadbd8'; btn.style.borderColor = '#e74c3c'; btn.style.color = '#c0392b'; btn.style.fontWeight = 'bold';
        } else {
            btn.style.opacity = '0.6';
        }
    });

    document.getElementById('bahas-' + soalIdx).style.display = 'block';
    if (typeof window.updateCbtNavInfo === 'function') window.updateCbtNavInfo('latihan');
    window.cekSelesaiLatihan();
};

window.pilihJawabanLatihanPGK = function(soalIdx, labelPilihan, isChecked) {
    if (window.sesiLatihanSiswa.statusJawab[soalIdx]) {
        let chk = document.getElementById('chk-latihan-' + soalIdx + '-' + labelPilihan);
        if (chk) chk.checked = !isChecked;
        return;
    }
    let lblEl = document.getElementById('opsi-lbl-' + soalIdx + '-' + labelPilihan);
    if (lblEl) {
        lblEl.style.background = isChecked ? '#ebf5fb' : 'white';
        lblEl.style.borderColor = isChecked ? '#2980b9' : '#e1e8ed';
        lblEl.style.fontWeight = isChecked ? 'bold' : 'normal';
    }
};

window.kunciJawabanLatihanPGK = function(soalIdx) {
    if (window.sesiLatihanSiswa.statusJawab[soalIdx]) return;
    let q = window.sesiLatihanSiswa.soal[soalIdx];
    let opsiArr = Array.isArray(q.options) ? q.options : [];
    let kunciArr = (typeof window.normalisasiKunciPGK === "function")
        ? window.normalisasiKunciPGK(q.correct, opsiArr)
        : (Array.isArray(q.correct) ? q.correct.map(function(k) { return String(k).toUpperCase().trim().charAt(0); }) : []);

    let dipilih = [];
    opsiArr.forEach(function(opt) {
        let chk = document.getElementById('chk-latihan-' + soalIdx + '-' + opt.label);
        if (chk && chk.checked) dipilih.push(String(opt.label).toUpperCase().trim().charAt(0));
    });

    if (dipilih.length === 0) return alert("Centang minimal 1 jawaban terlebih dahulu sebelum menekan tombol Oke!");

    window.sesiLatihanSiswa.statusJawab[soalIdx] = true;
    window.sesiLatihanSiswa.jawaban[soalIdx] = dipilih;

    let isAllCorrect = (dipilih.length === kunciArr.length) && dipilih.every(function(lbl) { return kunciArr.includes(lbl); });
    if (!Array.isArray(window.sesiLatihanSiswa.hasilBenar)) window.sesiLatihanSiswa.hasilBenar = [];
    window.sesiLatihanSiswa.hasilBenar[soalIdx] = isAllCorrect;
    let btnOke = document.getElementById('btn-oke-pgk-latihan-' + soalIdx);
    if (isAllCorrect) {
        window.sesiLatihanSiswa.skorTotal += 1;
        window.berikanHadiahLangsungPerSoalLatihan('PGK', btnOke);
    }

    opsiArr.forEach(function(opt) {
        let lblUpper = String(opt.label).toUpperCase().trim().charAt(0);
        let chk = document.getElementById('chk-latihan-' + soalIdx + '-' + opt.label);
        let lblEl = document.getElementById('opsi-lbl-' + soalIdx + '-' + opt.label);
        if (chk) chk.disabled = true;
        if (lblEl) {
            lblEl.style.cursor = 'not-allowed';
            if (kunciArr.includes(lblUpper)) {
                lblEl.style.background = '#d5f5e3';
                lblEl.style.borderColor = '#27ae60';
                lblEl.style.color = '#1e8449';
                lblEl.style.fontWeight = 'bold';
            } else if (dipilih.includes(lblUpper)) {
                lblEl.style.background = '#fadbd8';
                lblEl.style.borderColor = '#e74c3c';
                lblEl.style.color = '#c0392b';
                lblEl.style.fontWeight = 'bold';
            } else {
                lblEl.style.opacity = '0.6';
            }
        }
    });

    if (btnOke) btnOke.style.display = 'none';

    document.getElementById('bahas-' + soalIdx).style.display = 'block';
    if (typeof window.updateCbtNavInfo === 'function') window.updateCbtNavInfo('latihan');
    window.cekSelesaiLatihan();
};

window.simpanJawabanLatihan = function(soalIdx, inputEl) {
    if (window.sesiLatihanSiswa.statusJawab[soalIdx]) return;
    let val = inputEl.value.trim();
    if (!val) return;

    let q = window.sesiLatihanSiswa.soal[soalIdx];
    let kunciArr = Array.isArray(q.correct) ? q.correct : [];
    window.sesiLatihanSiswa.statusJawab[soalIdx] = true;
    window.sesiLatihanSiswa.jawaban[soalIdx] = val;

    inputEl.disabled = true;
    inputEl.style.cursor = 'not-allowed';
    if (!Array.isArray(window.sesiLatihanSiswa.hasilBenar)) window.sesiLatihanSiswa.hasilBenar = [];

    if (q.type === 'IS' || !q.options || q.options.length === 0) {
        let keys = kunciArr.map(function(k) { return String(k).toLowerCase().trim(); });
        let isCorrect = keys.includes(val.toLowerCase());
        window.sesiLatihanSiswa.hasilBenar[soalIdx] = isCorrect;
        if (isCorrect) {
            inputEl.style.background = '#d5f5e3'; inputEl.style.borderColor = '#27ae60'; inputEl.style.color = '#1e8449'; inputEl.style.fontWeight = 'bold';
            window.sesiLatihanSiswa.skorTotal += 1;
            window.berikanHadiahLangsungPerSoalLatihan('IS', inputEl);
        } else {
            inputEl.style.background = '#fadbd8'; inputEl.style.borderColor = '#e74c3c'; inputEl.style.color = '#c0392b'; inputEl.style.fontWeight = 'bold';
        }
    } else {
        inputEl.style.background = '#eef2f7'; inputEl.style.borderColor = '#94a3b8';
        window.sesiLatihanSiswa.hasilBenar[soalIdx] = true;
        window.sesiLatihanSiswa.skorTotal += 1;
        window.berikanHadiahLangsungPerSoalLatihan('Essay', inputEl);
    }

    document.getElementById('bahas-' + soalIdx).style.display = 'block';
    if (typeof window.updateCbtNavInfo === 'function') window.updateCbtNavInfo('latihan');
    window.cekSelesaiLatihan();
};

window.pastikanBannerEventSASLatihanAda = function() {
    let modalLat = document.getElementById("modal-enter-latihan");
    if (!modalLat) return;
    let inpJml = document.getElementById("latihan-jumlah-soal");
    if (!inpJml) return;

    let banner = document.getElementById("banner-event-sas-latihan") || document.getElementById("banner-event-panen-xp");
    if (!banner) {
        banner = document.createElement("div");
        banner.id = "banner-event-sas-latihan";
        banner.style.marginTop = "4px";
        inpJml.parentElement.after(banner);
    } else {
        banner.id = "banner-event-sas-latihan";
        banner.style.cssText = "margin-top:4px;";
    }

    if (typeof window.bangunHtmlWidgetEventSAS === "function") {
        banner.innerHTML = window.bangunHtmlWidgetEventSAS();
    }

    let slotAtp = document.getElementById("mc2-event-pg-latihan-slot");
    if (!slotAtp) {
        slotAtp = document.createElement("div");
        slotAtp.id = "mc2-event-pg-latihan-slot";
        slotAtp.style.marginTop = "6px";
        banner.after(slotAtp);
    }
    if (typeof window.sinkronEventPGCastleDariCloud === "function") {
        window.sinkronEventPGCastleDariCloud();
    }
    if (typeof window.segarkanBannerEventPGCastle === "function") {
        window.segarkanBannerEventPGCastle();
    }
};

window.pastikanBannerPanenXPLatihanAda = window.pastikanBannerEventSASLatihanAda;

window.tampilkanInfoProgresEventSASDiHasil = function() {
    if (sessionStorage.getItem("statusLogin") !== "siswa") return;
    if (typeof window.dapatkanStatusEventSAS !== "function" || window.dapatkanStatusEventSAS() !== "aktif") return;
    if (typeof window.ambilObjekLbSiswaEventSAS !== "function") return;

    let msgBox = document.getElementById("quiz-result-adaptive-msg");
    if (!msgBox) return;

    let info = window.ambilObjekLbSiswaEventSAS();
    if (!info || !info.lb) return;

    let cfg = window.EVENT_SAS_CONFIG;
    let ev = window.pastikanDataEventSAS(info.lb);
    let siapList = cfg.tiers.filter(function(t) { return ev.pg >= t.pg && ev.is >= t.is && !ev.claimedTiers[t.id]; });
    let nextTier = cfg.tiers.find(function(t) { return !(ev.pg >= t.pg && ev.is >= t.is); });

    if (siapList.length > 0) {
        let totBonus = siapList.reduce(function(s, t) { return s + t.reward; }, 0);
        msgBox.innerHTML +=
            '<div style="margin-top:8px; padding:10px; background:linear-gradient(135deg,#fef9e7,#dcfce7); color:#15803d; border:2px solid #22c55e; border-radius:8px; font-weight:800; font-size:12px;">' +
                '🎁 CHECKPOINT EVENT UJIAN SAS SIAP DIKLAIM! (+' + totBonus.toLocaleString('id-ID') + ' XP &amp; Coin)<br>' +
                'Buka <b>Ruang Masuk Ujian</b>, <b>Ruang Latihan</b>, atau <b>Profil</b> untuk klaim sekarang.' +
            '</div>';
    } else if (nextTier) {
        msgBox.innerHTML +=
            '<div style="margin-top:8px; padding:8px 10px; background:#fffbeb; color:#92400e; border:1px solid #f59e0b; border-radius:8px; font-size:11.5px; font-weight:700;">' +
                '🎯 Progres Event Ujian SAS: <b style="color:#0284c7;">' + ev.pg + '/' + nextTier.pg + ' PG</b> • <b style="color:#d97706;">' + ev.is + '/' + nextTier.is + ' IS</b> (Hadiah berikutnya: +' + nextTier.reward.toLocaleString('id-ID') + ' XP &amp; Coin)' +
            '</div>';
    }
};




// =========================================================================
// 7. OBSERVER MODAL GERBANG LATIHAN & BANNER PANEN XP
// =========================================================================
document.addEventListener("DOMContentLoaded", function() {
    window.pastikanBannerEventSASLatihanAda();
    let modalEnterLat = document.getElementById('modal-enter-latihan');
    if (modalEnterLat) {
        let obsEnterLat = new MutationObserver(function(mutations) {
            mutations.forEach(function(m) {
                if (m.target.id === 'modal-enter-latihan' && m.target.style.display === 'flex') {
                    window.pastikanBannerEventSASLatihanAda();
                    window.renderDropdownLatihan();
                    if (typeof window.muatPengaturanLatihanDariServer === 'function') {
                        window.muatPengaturanLatihanDariServer(false);
                    }
                }
            });
        });
        obsEnterLat.observe(modalEnterLat, { attributes: true, attributeFilter: ['style'] });
    }
});

// =========================================================================
// 3. MANAJER BANK LATIHAN MANDIRI (GROUPING C1, C2, HOTS)
// =========================================================================
window.adminLatihanSettings = window.adminLatihanSettings || null;

window.normalisasiTopikLatihan = function(rawTopik) {
    let s = String(rawTopik || "").trim();
    return s ? s : "Umum";
};

window.kunciCachePengaturanLatihan = function() {
    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").trim().toLowerCase();
    return "pref_latihan_settings_" + guru;
};

window.apakahAcakSoalLatihanAktif = function() {
    if (window.adminLatihanSettings && typeof window.adminLatihanSettings.acakSoal === "boolean") {
        return window.adminLatihanSettings.acakSoal;
    }
    try {
        let raw = localStorage.getItem(window.kunciCachePengaturanLatihan());
        if (raw) {
            let parsed = JSON.parse(raw);
            if (parsed && typeof parsed.acakSoal === "boolean") {
                window.adminLatihanSettings = parsed;
                return parsed.acakSoal;
            }
        }
    } catch (e) {}
    return false;
};

window.perbaruiTombolAcakLatihanUI = function() {
    let btn = document.getElementById("btn-toggle-acak-latihan");
    let lbl = document.getElementById("lbl-toggle-acak-latihan");
    let aktif = window.apakahAcakSoalLatihanAktif();
    if (btn) {
        btn.classList.toggle("is-on", aktif);
        btn.classList.toggle("is-off", !aktif);
    }
    if (lbl) {
        lbl.innerText = aktif ? "🔀 Acak Soal: AKTIF" : "🔀 Acak Soal: MATI";
    }
};

window.muatPengaturanLatihanDariServer = function(forceRefresh, onDone) {
    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").trim().toLowerCase();
    let pathDB = "data_guru/" + guru + "/admin_latihan_settings";
    window.perbaruiTombolAcakLatihanUI();

    if (typeof window.bacaDataRestFirebase !== "function") {
        if (onDone) onDone();
        return;
    }

    window.bacaDataRestFirebase(pathDB, function(val) {
        if (val && typeof val === "object") {
            window.adminLatihanSettings = { acakSoal: Boolean(val.acakSoal) };
            try {
                localStorage.setItem(window.kunciCachePengaturanLatihan(), JSON.stringify(window.adminLatihanSettings));
            } catch (e) {}
        }
        window.perbaruiTombolAcakLatihanUI();
        if (onDone) onDone();
    }, function() {
        window.perbaruiTombolAcakLatihanUI();
        if (onDone) onDone();
    }, { forceRefresh: Boolean(forceRefresh), ttlMs: forceRefresh ? 0 : 60000 });
};

window.toggleAcakSoalLatihan = function() {
    let baru = !window.apakahAcakSoalLatihanAktif();
    window.adminLatihanSettings = { acakSoal: baru, updatedAt: new Date().toISOString() };
    try {
        localStorage.setItem(window.kunciCachePengaturanLatihan(), JSON.stringify(window.adminLatihanSettings));
    } catch (e) {}

    window.perbaruiTombolAcakLatihanUI();

    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").trim().toLowerCase();
    let pathDB = "data_guru/" + guru + "/admin_latihan_settings";
    if (typeof window.tulisDataRestFirebase === "function") {
        window.tulisDataRestFirebase(pathDB, window.adminLatihanSettings, "PUT");
    }

    let toast = document.createElement("div");
    toast.innerText = baru
        ? "🔀 Pengacakan Soal Latihan DIHIDUPKAN — soal siswa otomatis diacak."
        : "📋 Pengacakan Soal Latihan DIMATIKAN — urutan soal mengikuti Bank Soal.";
    toast.style.cssText = "position:fixed; top:20px; left:50%; transform:translateX(-50%); background:#060608; color:#00E1FF; border:1.5px solid #00E1FF; padding:9px 18px; border-radius:24px; font-family:'Poppins',sans-serif; font-size:12px; font-weight:700; z-index:9999999;";
    document.body.appendChild(toast);
    setTimeout(function() { toast.remove(); }, 2200);
};

window.isiSaranTopikUntukBab = function(kelas, mapel, bab) {
    let dl = document.getElementById("admin-topik-list");
    if (!dl) return;
    let topikSet = new Set();
    Object.values(window.adminBankLatihanData || {}).forEach(function(it) {
        if (!it) return;
        if ((!kelas || it.kelas === kelas) && (!mapel || it.mapel === mapel) && (!bab || it.bab === bab)) {
            let t = window.normalisasiTopikLatihan(it.topik);
            if (t !== "Umum") topikSet.add(t);
        }
    });
    let html = "";
    Array.from(topikSet).sort().forEach(function(t) {
        html += '<option value="' + t.replace(/"/g, "&quot;") + '"></option>';
    });
    dl.innerHTML = html;
};

window.bukaModalBankLatihanBaru = function() {
    document.getElementById("admin-bs-kelas").disabled = false;
    document.getElementById("admin-bs-mapel").disabled = false;
    document.getElementById("admin-bs-bab").disabled = false;
    document.getElementById("admin-bs-bab").value = "";
    let inpTopik = document.getElementById("admin-bs-topik");
    if (inpTopik) {
        inpTopik.disabled = false;
        inpTopik.value = "";
    }
    document.getElementById("admin-bs-kesulitan").disabled = false;
    document.getElementById("admin-bs-text").value = "";
    window.isiSaranTopikUntukBab("", "", "");

    window.modeSimpanBankLatihan = "new";
    window.kunciEditBankLatihan = null;

    document.querySelector("#modal-admin-bank-soal .modal-header h3").innerHTML = "📥 Arsip Latihan Mandiri";
    let btn = document.querySelector("#modal-admin-bank-soal .btn-action");
    btn.innerHTML = "Arsipkan 💾";
    btn.style.background = "#8e44ad";
    btn.style.color = "#ffffff";

    window.bukaModal("modal-admin-bank-soal");
};

window.editBankLatihan = function(key) {
    let item = window.adminBankLatihanData[key];
    if (!item) return;

    document.getElementById("admin-bs-kelas").value = item.kelas;
    document.getElementById("admin-bs-mapel").value = item.mapel;
    document.getElementById("admin-bs-bab").value = item.bab;
    document.getElementById("admin-bs-kesulitan").value = item.kesulitan;

    let topikAsli = window.normalisasiTopikLatihan(item.topik);
    let inpTopik = document.getElementById("admin-bs-topik");
    if (inpTopik) {
        inpTopik.disabled = false;
        inpTopik.value = (topikAsli === "Umum") ? "" : topikAsli;
    }
    window.isiSaranTopikUntukBab(item.kelas, item.mapel, item.bab);

    document.getElementById("admin-bs-kelas").disabled = true;
    document.getElementById("admin-bs-mapel").disabled = true;
    document.getElementById("admin-bs-bab").disabled = true;
    document.getElementById("admin-bs-kesulitan").disabled = true;

    if (typeof window.konversiSoalKeTeksMentah === "function") {
        document.getElementById("admin-bs-text").value = window.konversiSoalKeTeksMentah(item.soal || []);
    }

    window.modeSimpanBankLatihan = "edit";
    window.kunciEditBankLatihan = key;

    let labelTopik = (topikAsli !== "Umum") ? (" • " + topikAsli) : "";
    document.querySelector("#modal-admin-bank-soal .modal-header h3").innerHTML = "✏️ Edit Arsip Latihan (" + item.kesulitan + labelTopik + ")";
    let btn = document.querySelector("#modal-admin-bank-soal .btn-action");
    btn.innerHTML = "Simpan Perubahan 💾";
    btn.style.background = "#27ae60";
    btn.style.color = "#ffffff";

    window.bukaModal("modal-admin-bank-soal");
};

window.tambahSoalBankLatihan = function(key, presetTopik) {
    let item = window.adminBankLatihanData[key];
    if (!item) return;

    document.getElementById("admin-bs-kelas").value = item.kelas;
    document.getElementById("admin-bs-mapel").value = item.mapel;
    document.getElementById("admin-bs-bab").value = item.bab;
    document.getElementById("admin-bs-kesulitan").value = item.kesulitan || "C1";

    let inpTopik = document.getElementById("admin-bs-topik");
    if (inpTopik) {
        inpTopik.disabled = false;
        let tPrefill = presetTopik !== undefined ? presetTopik : "";
        inpTopik.value = (tPrefill === "Umum") ? "" : tPrefill;
    }
    window.isiSaranTopikUntukBab(item.kelas, item.mapel, item.bab);

    document.getElementById("admin-bs-kelas").disabled = true;
    document.getElementById("admin-bs-mapel").disabled = true;
    document.getElementById("admin-bs-bab").disabled = true;
    document.getElementById("admin-bs-kesulitan").disabled = false;

    document.getElementById("admin-bs-text").value = "";

    window.modeSimpanBankLatihan = "append_or_new";
    window.kunciEditBankLatihan = key;

    document.querySelector("#modal-admin-bank-soal .modal-header h3").innerHTML = "➕ Tambah Soal Baru (" + item.bab + ")";
    let btn = document.querySelector("#modal-admin-bank-soal .btn-action");
    btn.innerHTML = "Tambahkan Soal 💾";
    btn.style.background = "#f1c40f";
    btn.style.color = "#2c3e50";

    window.bukaModal("modal-admin-bank-soal");
};

window.simpanKeBankSoalPusat = function() {
    let kelas = document.getElementById('admin-bs-kelas').value;
    let mapel = document.getElementById('admin-bs-mapel').value;
    let bab = document.getElementById('admin-bs-bab').value.trim();
    let inpTopik = document.getElementById('admin-bs-topik');
    let topik = window.normalisasiTopikLatihan(inpTopik ? inpTopik.value : "");
    let kesulitan = document.getElementById('admin-bs-kesulitan').value;
    let rawText = document.getElementById('admin-bs-text').value;

    if (!bab) return alert("Nama Bab wajib diisi!");
    if (!rawText) return alert("Soal tidak boleh kosong!");

    let blocks = rawText.split(/\n\s*\n|\n---\n/);
    let questions = [];
    let reBenarAkhir = /[\(\[]\s*benar\s*[\)\]][\.\;\,\s]*(?![\s\S])/i;
    let reSalahAkhir = /[\(\[]\s*salah\s*[\)\]][\.\;\,\s]*(?![\s\S])/i;

    blocks.forEach(function(block) {
        let lines = block.trim().split('\n').map(function(l) { return l.trim(); }).filter(function(l) { return l.length > 0; });
        if (lines.length === 0) return;

        let qObj = { type: 'PG', question: '', options: [], correct: [], explanation: '' };
        let isParsingOptions = false;

        lines.forEach(function(line) {
            let lowerLine = line.toLowerCase();
            if (lowerLine.startsWith('soal:')) {
                qObj.question = line.substring(5).trim();
            } else if (lowerLine.startsWith('tipe:')) {
                let type = lowerLine.substring(5).trim();
                if (type === 'is' || type === 'isian singkat' || type === 'isian') qObj.type = 'IS';
                else if (type === 'essay' || type === 'esai' || type === 'uraian') qObj.type = 'Essay';
                else if (type === 'pgk' || type.indexOf('kompleks') !== -1) qObj.type = 'PGK';
            } else if (lowerLine.startsWith('kunci:')) {
                isParsingOptions = false;
                let kunciStr = line.substring(6).trim();
                if (qObj.type === 'IS') {
                    qObj.correct = kunciStr.split('|').map(function(s) { return s.trim(); });
                } else if (qObj.type === 'Essay') {
                    qObj.correct = [kunciStr];
                } else {
                    let normHuruf = window.normalisasiKunciPGK(kunciStr, qObj.options);
                    if (qObj.type === 'PGK' || normHuruf.length > 1) {
                        qObj.type = 'PGK';
                        if (normHuruf.length > 0) {
                            qObj.correct = Array.from(new Set(qObj.correct.concat(normHuruf))).sort();
                        }
                    } else if (normHuruf.length === 1) {
                        qObj.correct = [normHuruf[0]];
                    } else {
                        let cleanKunci = kunciStr.toUpperCase();
                        qObj.correct = [cleanKunci.replace(/[^A-E]/g, '').charAt(0) || cleanKunci];
                    }
                }
            } else if (lowerLine.startsWith('pembahasan:')) {
                isParsingOptions = false;
                qObj.explanation = line.substring(11).trim();
            } else if (/^[a-eA-E][\.\)]/.test(line)) {
                isParsingOptions = true;
                let optLabel = line.charAt(0).toUpperCase();
                let optText = line.substring(2).trim();
                if (reBenarAkhir.test(optText)) {
                    qObj.type = 'PGK';
                    optText = optText.replace(reBenarAkhir, '').trim();
                    qObj.correct.push(optLabel);
                } else if (reSalahAkhir.test(optText)) {
                    qObj.type = 'PGK';
                    optText = optText.replace(reSalahAkhir, '').trim();
                }

                qObj.options.push({ label: optLabel, text: optText });
            } else {
                if (isParsingOptions && qObj.options.length > 0) {
                    let lastOpt = qObj.options[qObj.options.length - 1];
                    let gabungan = lastOpt.text + ' ' + line;
                    if (reBenarAkhir.test(gabungan)) {
                        qObj.type = 'PGK';
                        gabungan = gabungan.replace(reBenarAkhir, '').trim();
                        qObj.correct.push(lastOpt.label);
                    } else if (reSalahAkhir.test(gabungan)) {
                        qObj.type = 'PGK';
                        gabungan = gabungan.replace(reSalahAkhir, '').trim();
                    }
                    lastOpt.text = gabungan;
                } else if (qObj.explanation) {
                    qObj.explanation += ' ' + line;
                } else if (qObj.question && qObj.options.length === 0) {
                    qObj.question += '<br>' + line;
                }
            }
        });

        if (qObj.type === 'PGK') qObj.correct = window.normalisasiKunciPGK(qObj.correct, qObj.options);
        if (qObj.question) questions.push(qObj);
    });

    if (questions.length === 0) return alert("Gagal mengekstrak soal. Pastikan format teks benar (ada kata 'Soal:', opsi 'A.', 'B.', dan 'Kunci:').");

    if (window.modeSimpanBankLatihan === 'edit' && window.kunciEditBankLatihan) {
        let targetEdit = window.adminBankLatihanData[window.kunciEditBankLatihan];
        if (targetEdit) {
            targetEdit.topik = topik;
            targetEdit.soal = questions;
        }
    } else {
        let existingKey = null;
        Object.keys(window.adminBankLatihanData).forEach(function(k) {
            let i = window.adminBankLatihanData[k];
            if (i && i.kelas === kelas && i.mapel === mapel && i.bab === bab &&
                window.normalisasiTopikLatihan(i.topik) === topik && i.kesulitan === kesulitan) {
                existingKey = k;
            }
        });

        if (existingKey) {
            let lama = Array.isArray(window.adminBankLatihanData[existingKey].soal) ? window.adminBankLatihanData[existingKey].soal : [];
            window.adminBankLatihanData[existingKey].topik = topik;
            window.adminBankLatihanData[existingKey].soal = lama.concat(questions);
        } else {
            let newKey = "bs_" + Date.now();
            window.adminBankLatihanData[newKey] = {
                kelas: kelas, mapel: mapel, bab: bab, topik: topik, kesulitan: kesulitan, soal: questions
            };
        }
    }

    window.renderManajerSoal();
    if (typeof window.simpanBankLatihanKeDB === "function") window.simpanBankLatihanKeDB();

    window.tutupModal('modal-admin-bank-soal');
    alert("Berhasil menyimpan ke Bank Soal Latihan!");
};

window.renderManajerSoal = function() {
    window.perbaruiTombolAcakLatihanUI();

    let listEl = document.getElementById('list-manajer-soal');
    let selKelas = document.getElementById('filter-manajer-kelas');
    if (!listEl || !selKelas) return;

    let klsAktif = selKelas.value;
    let data = window.adminBankLatihanData || {};
    let keys = Object.keys(data);
    let kelasSet = new Set();
    keys.forEach(function(k) { if (data[k] && data[k].kelas) kelasSet.add(data[k].kelas); });

    let filterHtml = '<option value="Semua">Semua Kelas</option>';
    Array.from(kelasSet).sort().forEach(function(k) {
        filterHtml += '<option value="' + k + '" ' + (k === klsAktif ? 'selected' : '') + '>' + k + '</option>';
    });
    selKelas.innerHTML = filterHtml;
    if (!klsAktif) klsAktif = "Semua";

    let groupedByBab = {};
    keys.forEach(function(key) {
        let item = data[key];
        if (!item) return;
        if (klsAktif !== "Semua" && item.kelas !== klsAktif) return;

        let groupKey = item.kelas + "_" + item.mapel + "_" + item.bab;
        let topikName = window.normalisasiTopikLatihan(item.topik);

        if (!groupedByBab[groupKey]) {
            groupedByBab[groupKey] = {
                kelas: item.kelas,
                mapel: item.mapel,
                bab: item.bab,
                repKey: key,
                topics: {},
                total: 0
            };
        }

        if (!groupedByBab[groupKey].topics[topikName]) {
            groupedByBab[groupKey].topics[topikName] = {
                nama: topikName,
                c1: { key: null, count: 0 },
                c2: { key: null, count: 0 },
                hots: { key: null, count: 0 },
                total: 0
            };
        }

        let arrS = Array.isArray(item.soal) ? item.soal : Object.values(item.soal || {});
        let jmlSoal = arrS.length;
        groupedByBab[groupKey].total += jmlSoal;
        groupedByBab[groupKey].topics[topikName].total += jmlSoal;

        let lvl = String(item.kesulitan || "").toUpperCase();
        if (lvl === "C1") {
            groupedByBab[groupKey].topics[topikName].c1.key = key;
            groupedByBab[groupKey].topics[topikName].c1.count += jmlSoal;
        } else if (lvl === "C2") {
            groupedByBab[groupKey].topics[topikName].c2.key = key;
            groupedByBab[groupKey].topics[topikName].c2.count += jmlSoal;
        } else if (lvl === "HOTS") {
            groupedByBab[groupKey].topics[topikName].hots.key = key;
            groupedByBab[groupKey].topics[topikName].hots.count += jmlSoal;
        }
    });

    let groupKeys = Object.keys(groupedByBab).sort();

    if (groupKeys.length === 0) {
        listEl.innerHTML = '<li style="text-align:center; padding:20px; color:#7f8c8d;">Belum ada soal latihan untuk kelas ini.</li>';
        return;
    }

    let buatBadgeLevel = function(slot, label, cls) {
        if (slot && slot.key) {
            return '<span class="ml-tier-badge ' + cls + '" onclick="window.editBankLatihan(\'' + slot.key + '\')" title="Edit Soal ' + label + '">' + label + ': ' + slot.count + ' ✏️</span>';
        }
        return '<span class="ml-tier-badge is-empty">' + label + ': 0</span>';
    };

    let html = '';
    groupKeys.forEach(function(gKey) {
        let g = groupedByBab[gKey];
        let topikNames = Object.keys(g.topics).sort(function(a, b) {
            if (a === "Umum") return 1;
            if (b === "Umum") return -1;
            return a.localeCompare(b, 'id', { numeric: true });
        });

        let hanyaUmum = (topikNames.length === 1 && topikNames[0] === "Umum");
        let repKey = g.repKey;
        let safeKls = String(g.kelas || '').replace(/'/g, "\\'");
        let safeMpl = String(g.mapel || '').replace(/'/g, "\\'");
        let safeBab = String(g.bab || '').replace(/'/g, "\\'");

        let bodyBadgesHtml = '';
        if (hanyaUmum) {
            let tp = g.topics["Umum"];
            bodyBadgesHtml =
                '<div class="ml-card-badges">' +
                    '<span class="ml-tier-badge is-kelas">' + g.kelas + '</span>' +
                    buatBadgeLevel(tp.c1, 'C1', 'is-c1') +
                    buatBadgeLevel(tp.c2, 'C2', 'is-c2') +
                    buatBadgeLevel(tp.hots, 'HOTS', 'is-hots') +
                '</div>';
        } else {
            let rowsTopik = topikNames.map(function(tNama) {
                let tp = g.topics[tNama];
                let safeTopik = tNama.replace(/'/g, "\\'");
                return '<div class="ml-topic-row">' +
                    '<div class="ml-topic-head">' +
                        '<span class="ml-topic-name">📌 ' + tNama + '</span>' +
                        '<button type="button" class="ml-topic-add-btn" onclick="window.tambahSoalBankLatihan(\'' + repKey + '\', \'' + safeTopik + '\')" title="Tambah soal ke topik ' + tNama + '">➕</button>' +
                    '</div>' +
                    '<div class="ml-card-badges">' +
                        buatBadgeLevel(tp.c1, 'C1', 'is-c1') +
                        buatBadgeLevel(tp.c2, 'C2', 'is-c2') +
                        buatBadgeLevel(tp.hots, 'HOTS', 'is-hots') +
                    '</div>' +
                '</div>';
            }).join('');

            bodyBadgesHtml =
                '<div class="ml-card-badges" style="margin-bottom:2px;">' +
                    '<span class="ml-tier-badge is-kelas">' + g.kelas + '</span>' +
                    '<span class="ml-tier-badge is-topic-cnt">📂 ' + topikNames.length + ' Topik</span>' +
                '</div>' +
                '<div class="ml-topic-list">' + rowsTopik + '</div>';
        }

        html += '<li class="soal-manager-item ml-card-compact">' +
            '<div class="ml-card-top">' +
                '<div class="ml-card-title-wrap">' +
                    '<strong class="ml-card-title">🚀 ' + g.bab + '</strong>' +
                    '<span class="ml-card-mapel">(' + g.mapel + ')</span>' +
                '</div>' +
                '<span class="ml-card-total-pill">' + g.total + ' Soal</span>' +
            '</div>' +
            bodyBadgesHtml +
            '<div class="ml-card-actions">' +
                '<button type="button" class="ml-act-btn is-pdf" title="Cetak PDF Bab Ini" onclick="window.cetakBankLatihanGroup(\'pdf\', \'' + safeKls + '\', \'' + safeMpl + '\', \'' + safeBab + '\')">🖨️ PDF</button>' +
                '<button type="button" class="ml-act-btn is-word" title="Export Word Bab Ini" onclick="window.cetakBankLatihanGroup(\'word\', \'' + safeKls + '\', \'' + safeMpl + '\', \'' + safeBab + '\')">📄 Word</button>' +
                '<button type="button" class="ml-act-btn is-add" title="Tambah Soal / Topik Baru di Bab Ini" onclick="window.tambahSoalBankLatihan(\'' + repKey + '\', \'\')">➕ Tambah</button>' +
                '<button type="button" class="ml-act-btn is-del" title="Hapus Semua Soal Bab Ini" onclick="window.hapusBankLatihanGroup(\'' + safeKls + '\', \'' + safeMpl + '\', \'' + safeBab + '\')">🗑️</button>' +
            '</div>' +
        '</li>';
    });

    listEl.innerHTML = html;
};

window.cetakBankLatihanGroup = function(format, kelas, mapel, bab) {
    let data = window.adminBankLatihanData || {};
    let urutan = { 'C1': 1, 'C2': 2, 'HOTS': 3 };
    let paketCocok = [];

    Object.keys(data).forEach(function(k) {
        let item = data[k];
        if (item && item.kelas === kelas && item.mapel === mapel && item.bab === bab) {
            paketCocok.push(item);
        }
    });

    paketCocok.sort(function(a, b) {
        let lvlA = urutan[(a.kesulitan || '').toUpperCase()] || 99;
        let lvlB = urutan[(b.kesulitan || '').toUpperCase()] || 99;
        return lvlA - lvlB;
    });

    let gabunganSoal = [];
    paketCocok.forEach(function(p) {
        let arr = Array.isArray(p.soal) ? p.soal : Object.values(p.soal || {});
        gabunganSoal = gabunganSoal.concat(arr);
    });

    if (gabunganSoal.length === 0) {
        return alert("Belum ada soal pada bab ini untuk dicetak!");
    }

    let judulCetak = (bab + ' ' + mapel + ' ' + kelas).toUpperCase();
    if (typeof window.cetakDokumenUniversal === "function") {
        window.cetakDokumenUniversal(format, judulCetak, gabunganSoal);
    }
};

window.hapusBankLatihanGroup = function(kelas, mapel, bab) {
    window.tampilkanCustomDialog("confirm", 'Hapus seluruh soal (C1, C2, HOTS) untuk bab "' + bab + '" (' + kelas + ')?', null, function(isYes) {
        if (!isYes) return;
        let data = window.adminBankLatihanData || {};
        Object.keys(data).forEach(function(key) {
            let item = data[key];
            if (item && item.kelas === kelas && item.mapel === mapel && item.bab === bab) {
                delete window.adminBankLatihanData[key];
            }
        });
        window.renderManajerSoal();
        if (typeof window.simpanBankLatihanKeDB === "function") window.simpanBankLatihanKeDB();
    });
};

window.hapusBankLatihan = function(key) {
    window.tampilkanCustomDialog("confirm", "Hapus kumpulan soal latihan ini?", null, function(isYes) {
        if (!isYes) return;
        delete window.adminBankLatihanData[key];
        window.renderManajerSoal();
        if (typeof window.simpanBankLatihanKeDB === "function") window.simpanBankLatihanKeDB();
    });
};