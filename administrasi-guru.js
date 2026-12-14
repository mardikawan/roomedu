/* =========================================================================
   MODUL RUANG ADMINISTRASI GURU, KELOLA AKUN MULTI-GURU, DATA KELAS & SISWA,
   LEDGER AKADEMIK, REMEDIAL TERPADU, ABSENSI PERTEMUAN, & AGENDA MENGAJAR
   ========================================================================= */

window.adminData = window.adminData || {};
window.kelasAktifAdmin = window.kelasAktifAdmin || "";
window.adminAbsensiData = window.adminAbsensiData || {};
window.adminAgendaData = window.adminAgendaData || {};
window.targetCatatanSiswa = { kls: "", nama: "" };

window.adminKelasGabunganData = window.adminKelasGabunganData || {};
window.subKelasAktifAdmin = window.subKelasAktifAdmin || "";
window._filterSubKelasInputAdmin = "SEMUA";
window._filterSubKelasLedger = "SEMUA";

window.parsePilihanKelasAdmin = function(rawVal) {
    let raw = String(rawVal || "").trim();
    let idx = raw.indexOf("::SUB::");
    if (idx !== -1) {
        let parentKls = raw.slice(0, idx).trim();
        let subKls = raw.slice(idx + 7).trim();
        return { raw: raw, parentKls: parentKls, subKls: subKls, isSub: true, label: subKls + " (Kelompok " + parentKls + ")" };
    }
    return { raw: raw, parentKls: raw, subKls: "", isSub: false, label: raw };
};

window.ambilValueDropdownKelasAdmin = function() {
    let kls = window.kelasAktifAdmin || "";
    let sub = window.subKelasAktifAdmin || "";
    if (!kls) return "";
    if (sub) {
        let cfg = window.ambilKonfigKelasGabungan(kls);
        if (cfg.subKelas.indexOf(sub) !== -1) return kls + "::SUB::" + sub;
        window.subKelasAktifAdmin = "";
    }
    return kls;
};

window.ambilSiswaAktifAdmin = function(kls, subKls) {
    let all = (window.adminData && window.adminData[kls]) ? window.adminData[kls].slice().sort() : [];
    if (!subKls) return all;
    return all.filter(function(nm) {
        return window.ambilSubKelasSiswa(kls, nm) === subKls;
    });
};

window.ambilKonfigKelasGabungan = function(kls) {
    if (!kls) return { subKelas: [], siswaMap: {} };
    if (!window.adminKelasGabunganData || typeof window.adminKelasGabunganData !== "object") {
        window.adminKelasGabunganData = {};
    }
    let raw = window.adminKelasGabunganData[kls];
    if (!raw || typeof raw !== "object") return { subKelas: [], siswaMap: {} };
    let subArr = Array.isArray(raw.subKelas) ? raw.subKelas : Object.values(raw.subKelas || {});
    subArr = subArr.map(function(x) { return String(x || "").trim(); }).filter(Boolean);
    let sMap = (raw.siswaMap && typeof raw.siswaMap === "object") ? raw.siswaMap : {};
    return { subKelas: subArr, siswaMap: sMap };
};

window.pastikanKonfigKelasGabungan = function(kls) {
    if (!window.adminKelasGabunganData || typeof window.adminKelasGabunganData !== "object") {
        window.adminKelasGabunganData = {};
    }
    let cur = window.ambilKonfigKelasGabungan(kls);
    window.adminKelasGabunganData[kls] = { subKelas: cur.subKelas, siswaMap: cur.siswaMap };
    return window.adminKelasGabunganData[kls];
};

window.ambilSubKelasSiswa = function(kls, namaSiswa) {
    if (!kls || !namaSiswa) return "";
    let cfg = window.ambilKonfigKelasGabungan(kls);
    if (cfg.siswaMap[namaSiswa]) return cfg.siswaMap[namaSiswa];
    let targetLow = String(namaSiswa).trim().toLowerCase();
    let foundKey = Object.keys(cfg.siswaMap).find(function(k) {
        return String(k).trim().toLowerCase() === targetLow;
    });
    return foundKey ? (cfg.siswaMap[foundKey] || "") : "";
};

window.setSubKelasSiswaAdmin = function(kls, namaSiswa, subKelasBaru, skipRender) {
    if (!kls || !namaSiswa) return;
    let cfg = window.pastikanKonfigKelasGabungan(kls);
    let targetLow = String(namaSiswa).trim().toLowerCase();
    Object.keys(cfg.siswaMap).forEach(function(k) {
        if (String(k).trim().toLowerCase() === targetLow) delete cfg.siswaMap[k];
    });
    let bersih = String(subKelasBaru || "").trim();
    if (bersih) cfg.siswaMap[namaSiswa] = bersih;

    if (!skipRender) {
        window.renderListSiswaAdmin();
        if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
        if (typeof window.simpanKelasGabunganKeDB === "function") window.simpanKelasGabunganKeDB();
    }
};

window.tambahSubKelasGabungan = function() {
    let kls = window.kelasAktifAdmin;
    if (!kls) return alert("Pilih kelas utama di sebelah kiri terlebih dahulu!");
    let inp = document.getElementById('input-subkelas-baru-admin');
    let namaSub = inp ? inp.value.trim() : "";
    if (!namaSub) return alert("⚠️ Ketik nama sub-kelas asal terlebih dahulu (misal: XI Adhitthana)!");

    let cfg = window.pastikanKonfigKelasGabungan(kls);
    let sudahAda = cfg.subKelas.some(function(x) { return x.toLowerCase() === namaSub.toLowerCase(); });
    if (sudahAda) return alert("⚠️ Sub-kelas \"" + namaSub + "\" sudah ada di kelas " + kls + "!");

    cfg.subKelas.push(namaSub);
    if (inp) inp.value = "";
    if (typeof window.simpanKelasGabunganKeDB === "function") window.simpanKelasGabunganKeDB();
    window.renderAdminData();
    if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
};

window.ubahNamaSubKelasGabungan = function(idx) {
    let kls = window.kelasAktifAdmin;
    if (!kls) return;
    let cfg = window.pastikanKonfigKelasGabungan(kls);
    let lama = cfg.subKelas[idx];
    if (!lama) return;

    let baru = prompt('Ubah nama sub-kelas "' + lama + '" di dalam ' + kls + ':', lama);
    if (!baru || !baru.trim() || baru.trim() === lama) return;
    baru = baru.trim();
    if (cfg.subKelas.some(function(x, i) { return i !== idx && x.toLowerCase() === baru.toLowerCase(); })) {
        return alert("⚠️ Nama sub-kelas \"" + baru + "\" sudah ada!");
    }

    cfg.subKelas[idx] = baru;
    Object.keys(cfg.siswaMap).forEach(function(nm) {
        if (cfg.siswaMap[nm] === lama) cfg.siswaMap[nm] = baru;
    });
    if (window._filterSubKelasInputAdmin === lama) window._filterSubKelasInputAdmin = baru;
    if (window._filterSubKelasLedger === lama) window._filterSubKelasLedger = baru;

    if (typeof window.simpanKelasGabunganKeDB === "function") window.simpanKelasGabunganKeDB();
    window.renderAdminData();
    if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
};

window.hapusSubKelasGabungan = function(idx) {
    let kls = window.kelasAktifAdmin;
    if (!kls) return;
    let cfg = window.pastikanKonfigKelasGabungan(kls);
    let lama = cfg.subKelas[idx];
    if (!lama) return;

    if (!confirm('Hapus label sub-kelas "' + lama + '" dari ' + kls + '?\n\n(Data siswa & nilainya TIDAK terhapus, hanya status sub-kelasnya kembali menjadi Belum Diatur.)')) return;

    cfg.subKelas.splice(idx, 1);
    Object.keys(cfg.siswaMap).forEach(function(nm) {
        if (cfg.siswaMap[nm] === lama) delete cfg.siswaMap[nm];
    });
    if (window._filterSubKelasInputAdmin === lama) window._filterSubKelasInputAdmin = "SEMUA";
    if (window._filterSubKelasLedger === lama) window._filterSubKelasLedger = "SEMUA";

    if (typeof window.simpanKelasGabunganKeDB === "function") window.simpanKelasGabunganKeDB();
    window.renderAdminData();
    if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
};

window.gabungkanKelasLainKeAktif = function() {
    let targetKls = window.kelasAktifAdmin;
    let selSrc = document.getElementById('select-gabung-kelas-lama');
    let srcKls = selSrc ? selSrc.value : "";
    if (!targetKls || !srcKls || srcKls === targetKls) {
        return alert("⚠️ Pilih kelas lain yang ingin digabungkan ke dalam " + (targetKls || "kelas aktif") + "!");
    }

    let srcSiswa = (window.adminData[srcKls] || []).slice();
    let msg = 'Gabungkan seluruh ' + srcSiswa.length + ' siswa dari kelas "' + srcKls + '" ke dalam kelompok "' + targetKls + '"?\n\n' +
        '• "' + srcKls + '" otomatis menjadi Sub-Kelas Asal di dalam "' + targetKls + '".\n' +
        '• Akun siswa, XP, & rekap nilai dari "' + srcKls + '" otomatis dipindahkan ke "' + targetKls + '".\n' +
        '• Saat ujian CBT, seluruhnya terkumpul dalam 1 kelas "' + targetKls + '".';
    if (!confirm(msg)) return;

    let cfg = window.pastikanKonfigKelasGabungan(targetKls);
    if (!cfg.subKelas.some(function(x) { return x.toLowerCase() === srcKls.toLowerCase(); })) {
        cfg.subKelas.push(srcKls);
    }

    if (!Array.isArray(window.adminData[targetKls])) window.adminData[targetKls] = [];
    let existingMap = {};
    window.adminData[targetKls].forEach(function(n) { existingMap[String(n).trim().toLowerCase()] = n; });

    srcSiswa.forEach(function(nama) {
        let low = String(nama || "").trim().toLowerCase();
        if (!low) return;
        let namaFinal = existingMap[low] || nama.trim();
        if (!existingMap[low]) {
            window.adminData[targetKls].push(namaFinal);
            existingMap[low] = namaFinal;
        }
        cfg.siswaMap[namaFinal] = srcKls;
    });

    // Pindahkan kelas pada akun siswa & leaderboard agar ujian terkumpul di targetKls
    let akunChanged = false;
    Object.keys(window.akunSiswaData || {}).forEach(function(u) {
        let ak = window.akunSiswaData[u];
        if (ak && ak.kelas === srcKls) {
            ak.kelas = targetKls;
            akunChanged = true;
        }
    });
    Object.keys(window.leaderboardSiswaData || {}).forEach(function(u) {
        let lb = window.leaderboardSiswaData[u];
        if (lb && lb.kelas === srcKls) {
            lb.kelas = targetKls;
            if (typeof window.simpanLeaderboardSiswaKeDB === "function") window.simpanLeaderboardSiswaKeDB(u, lb);
        }
    });

    // Pindahkan rekap nilai yang ada dari kelas lama ke kelas gabungan
    let rekapSrc = (typeof window.ambilObjekRekapKelas === "function") ? window.ambilObjekRekapKelas(srcKls) : {};
    let safeTargetKls = (typeof window.sanitasiKeyRekapFirebase === "function") ? window.sanitasiKeyRekapFirebase(targetKls) : targetKls;
    let rekapMoved = false;
    if (rekapSrc && Object.keys(rekapSrc).length > 0) {
        if (!window.adminRekapNilaiData) window.adminRekapNilaiData = {};
        if (!window.adminRekapNilaiData[safeTargetKls]) window.adminRekapNilaiData[safeTargetKls] = {};
        Object.keys(rekapSrc).forEach(function(pktKey) {
            let safePkt = (typeof window.sanitasiKeyRekapFirebase === "function") ? window.sanitasiKeyRekapFirebase(pktKey) : pktKey;
            if (!window.adminRekapNilaiData[safeTargetKls][safePkt]) window.adminRekapNilaiData[safeTargetKls][safePkt] = {};
            let siswaMapPkt = rekapSrc[pktKey] || {};
            Object.keys(siswaMapPkt).forEach(function(sKey) {
                if (!window.adminRekapNilaiData[safeTargetKls][safePkt][sKey]) {
                    let salinan = Object.assign({}, siswaMapPkt[sKey], { kelasAsli: targetKls });
                    window.adminRekapNilaiData[safeTargetKls][safePkt][sKey] = salinan;
                    rekapMoved = true;
                }
            });
        });
    }

    if (confirm('Hapus kelas lama "' + srcKls + '" dari daftar kelas utama agar tidak muncul ganda saat ujian? (Disarankan: OK)')) {
        delete window.adminData[srcKls];
        if (window.adminKelasGabunganData && window.adminKelasGabunganData[srcKls]) {
            delete window.adminKelasGabunganData[srcKls];
        }
    }

    if (typeof window.simpanAdminKeDB === "function") window.simpanAdminKeDB();
    if (typeof window.simpanKelasGabunganKeDB === "function") window.simpanKelasGabunganKeDB();
    if (akunChanged && typeof window.simpanSemuaAkunSiswaKeDB === "function") window.simpanSemuaAkunSiswaKeDB();
    if (rekapMoved && typeof window.simpanRekapNilaiPenuhKeDB === "function") window.simpanRekapNilaiPenuhKeDB();

    window.renderAdminData();
    if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
    alert('✅ Berhasil menggabungkan "' + srcKls + '" (' + srcSiswa.length + ' siswa) ke dalam kelompok "' + targetKls + '"!');
};

window.renderPanelKelasGabunganAdmin = function(kls) {
    let listSiswa = document.getElementById('list-admin-siswa');
    if (!listSiswa || !listSiswa.parentElement) return;

    let panel = document.getElementById('panel-kelas-gabungan-admin');
    if (!panel) {
        panel = document.createElement('div');
        panel.id = 'panel-kelas-gabungan-admin';
        panel.style.cssText = 'background:#f0f9ff; border:1.5px solid #7dd3fc; border-radius:10px; padding:10px 12px; margin:10px 0 12px 0; display:flex; flex-direction:column; gap:8px;';
        listSiswa.parentElement.insertBefore(panel, listSiswa);
    }

    let inpMassal = document.getElementById('input-nama-siswa-massal');
    let wrapInputSub = document.getElementById('wrap-pilih-subkelas-input');
    if (inpMassal && inpMassal.parentElement && !wrapInputSub) {
        wrapInputSub = document.createElement('div');
        wrapInputSub.id = 'wrap-pilih-subkelas-input';
        wrapInputSub.style.cssText = 'display:none; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:8px; padding:6px 10px;';
        inpMassal.parentElement.insertBefore(wrapInputSub, inpMassal);
    }

    if (!kls || !window.adminData[kls]) {
        panel.style.display = 'none';
        if (wrapInputSub) wrapInputSub.style.display = 'none';
        return;
    }

    panel.style.display = 'flex';
    let cfg = window.ambilKonfigKelasGabungan(kls);
    let siswaArr = window.adminData[kls] || [];

    let countMap = {};
    let belumCount = 0;
    cfg.subKelas.forEach(function(sk) { countMap[sk] = 0; });
    siswaArr.forEach(function(nm) {
        let sk = window.ambilSubKelasSiswa(kls, nm);
        if (sk && countMap[sk] !== undefined) countMap[sk]++;
        else belumCount++;
    });

    if (wrapInputSub) {
        if (cfg.subKelas.length > 0) {
            let prevSel = document.getElementById('select-subkelas-input-massal') ? document.getElementById('select-subkelas-input-massal').value : '';
            let optSub = '<option value="">-- Tanpa Sub-Kelas / Atur Nanti --</option>' + cfg.subKelas.map(function(sk) {
                let s = (sk === prevSel) ? ' selected' : '';
                return '<option value="' + sk.replace(/"/g, '&quot;') + '"' + s + '>🏫 ' + sk + '</option>';
            }).join('');
            wrapInputSub.style.display = 'flex';
            wrapInputSub.innerHTML =
                '<span style="font-size:11.5px; font-weight:800; color:#1e3a8a;">🏷️ Masukkan siswa ke Sub-Kelas Asal:</span>' +
                '<select id="select-subkelas-input-massal" class="input-box" style="margin:0; width:auto; min-width:190px; padding:5px 8px; font-size:12px; font-weight:700;">' + optSub + '</select>' +
                '<span style="font-size:10.5px; color:#475569;">(Nama yang sudah ada di ' + kls + ' otomatis dipetakan ke sub-kelas ini)</span>';
        } else {
            wrapInputSub.style.display = 'none';
        }
    }

    let chipsHtml = cfg.subKelas.length === 0
        ? '<span style="font-size:11.5px; color:#64748b;">Kelas reguler (belum memiliki sub-kelas gabungan). Tambahkan sub-kelas asal jika <b>' + kls + '</b> adalah kelas gabungan.</span>'
        : cfg.subKelas.map(function(sk, idx) {
            return '<span style="display:inline-flex; align-items:center; gap:5px; background:#ffffff; border:1px solid #38bdf8; color:#0c4a6e; border-radius:999px; padding:3px 9px; font-size:11px; font-weight:800;">' +
                '🏫 ' + sk + ' <small style="color:#0284c7;">(' + (countMap[sk] || 0) + ')</small>' +
                '<button type="button" onclick="window.ubahNamaSubKelasGabungan(' + idx + ')" style="background:none; border:none; cursor:pointer; font-size:11px; padding:0;" title="Ubah nama">✏️</button>' +
                '<button type="button" onclick="window.hapusSubKelasGabungan(' + idx + ')" style="background:none; border:none; color:#dc2626; cursor:pointer; font-size:11px; font-weight:900; padding:0;" title="Hapus sub-kelas">✕</button>' +
            '</span>';
        }).join('');

    let kelasLain = Object.keys(window.adminData || {}).sort().filter(function(x) { return x !== kls; });
    let gabungBarHtml = kelasLain.length > 0
        ? '<div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; padding-top:6px; border-top:1px dashed #bae6fd;">' +
              '<span style="font-size:11px; font-weight:800; color:#0369a1;">📥 Gabungkan kelas yang sudah terlanjur terpisah:</span>' +
              '<select id="select-gabung-kelas-lama" class="input-box" style="margin:0; width:auto; min-width:155px; padding:4px 8px; font-size:11.5px; font-weight:700;">' +
                  '<option value="">-- Pilih Kelas Lama --</option>' +
                  kelasLain.map(function(kl) {
                      return '<option value="' + kl.replace(/"/g, '&quot;') + '">' + kl + ' (' + (window.adminData[kl] || []).length + ' siswa)</option>';
                  }).join('') +
              '</select>' +
              '<button type="button" onclick="window.gabungkanKelasLainKeAktif()" style="background:#0284c7; color:#ffffff; border:none; border-radius:6px; padding:5px 10px; font-size:11px; font-weight:800; cursor:pointer;">🔗 Gabungkan ke ' + kls + '</button>' +
          '</div>'
        : '';

    let filterHtml = '';
    if (cfg.subKelas.length > 0) {
        let curF = window._filterSubKelasInputAdmin || "SEMUA";
        let mkBtn = function(val, lbl) {
            let act = (curF === val);
            let safeV = val.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            return '<button type="button" onclick="window._filterSubKelasInputAdmin=\'' + safeV + '\'; window.renderListSiswaAdmin();" style="border:1px solid ' + (act ? '#0b3954' : '#cbd5e1') + '; background:' + (act ? '#0b3954' : '#ffffff') + '; color:' + (act ? '#ffffff' : '#334155') + '; border-radius:999px; padding:3px 10px; font-size:10.5px; font-weight:800; cursor:pointer;">' + lbl + '</button>';
        };
        filterHtml = '<div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center; padding-top:6px; border-top:1px dashed #bae6fd;">' +
            '<span style="font-size:11px; font-weight:800; color:#334155;">🔍 Filter:</span>' +
            mkBtn("SEMUA", "Semua (" + siswaArr.length + ")") +
            cfg.subKelas.map(function(sk) { return mkBtn(sk, sk + " (" + (countMap[sk] || 0) + ")"); }).join('') +
            (belumCount > 0 ? mkBtn("__BELUM__", "Belum Diatur (" + belumCount + ")") : '') +
        '</div>';
    }

    panel.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">' +
            '<div style="font-size:12px; font-weight:900; color:#0b3954;">🔗 Sistem Kelas Gabungan untuk <span style="color:#0284c7;">' + kls + '</span> <small style="font-weight:600; color:#475569;">(Ujian tetap 1 kelas, Ledger bisa diekspor per sub-kelas)</small></div>' +
        '</div>' +
        '<div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">' +
            '<input type="text" id="input-subkelas-baru-admin" class="input-box" style="margin:0; flex:1; min-width:180px; padding:6px 10px; font-size:12px;" placeholder="Nama sub-kelas asal (misal: XI Adhitthana, XI Udaya)..." onkeydown="if(event.key===\'Enter\'){event.preventDefault(); window.tambahSubKelasGabungan();}">' +
            '<button type="button" onclick="window.tambahSubKelasGabungan()" style="background:#0b3954; color:#ffffff; border:none; border-radius:6px; padding:7px 12px; font-size:11.5px; font-weight:800; cursor:pointer; white-space:nowrap;">+ Tambah Sub-Kelas</button>' +
        '</div>' +
        '<div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">' + chipsHtml + '</div>' +
        gabungBarHtml +
        filterHtml;
};

// =========================================================================
// 1. RUANG ADMINISTRASI GURU & KELOLA AKUN MULTI-GURU (SUPER ADMIN)
// =========================================================================
window.bukaModalAdministrasi = function() {
    window.bukaModal('modal-administrasi');

    let username = (sessionStorage.getItem("username") || "mahardika").toLowerCase();
    let btnAkun = document.getElementById('btn-kelola-akun');
    let badgeGuru = document.getElementById('badge-ruang-guru-aktif');

    if (badgeGuru) {
        badgeGuru.innerText = "👤 Ruang Guru: " + username;
    }

    if (username === "mahardika" && btnAkun) {
        btnAkun.style.display = 'block';
        window.renderDaftarAkunGuru();
    } else if (btnAkun) {
        btnAkun.style.display = 'none';
    }
};

window.bukaTabAdmin = function(tabId, btnElement) {
    document.querySelectorAll('.admin-tab-content').forEach(function(el) {
        el.style.display = 'none';
    });

    let targetTab = document.getElementById(tabId);
    if (targetTab) targetTab.style.display = 'block';

    document.querySelectorAll('.tab-admin-btn').forEach(function(btn) {
        if (btn.id !== 'btn-kelola-akun') {
            btn.style.background = '#ffffff';
            let isRemed = btn.innerText.indexOf('Remedial') !== -1;
            let isArsip = btn.innerText.indexOf('Backup') !== -1;
            btn.style.color = isRemed ? '#c0392b' : (isArsip ? '#16a085' : '#333');
            btn.style.border = isRemed ? '1px solid #f5b7b1' : (isArsip ? '1px solid #a3e4d7' : '1px solid #ccc');
            btn.style.boxShadow = 'none';
        }
    });

    if (btnElement && btnElement.id !== 'btn-kelola-akun') {
        btnElement.style.background = '#0b3954';
        btnElement.style.color = 'white';
        btnElement.style.border = 'none';
    }

    if (tabId === 'tab-ledger' && typeof window.renderLedgerSiswa === "function") {
        window.renderLedgerSiswa();
    } else if (tabId === 'tab-remedial-admin' && typeof window.renderRemedialTabAdmin === "function") {
        window.renderRemedialTabAdmin();
    } else if (tabId === 'tab-notifikasi-admin') {
        if (typeof window.renderDaftarNotifAdmin === "function") {
            window.renderDaftarNotifAdmin();
        }
        if (typeof window.tarikDataRinganBerkalaRest === "function") {
            window.tarikDataRinganBerkalaRest(null, true);
        }
    } else if (tabId === 'tab-kelola-akun' && typeof window.renderDaftarAkunGuru === "function") {
        window.renderDaftarAkunGuru();
    } else if (tabId === 'tab-backup-arsip' && typeof window.renderTabBackupArsipAdmin === "function") {
        window.renderTabBackupArsipAdmin();
    }
};

window.salinLinkSiswaGuru = function(targetUsername) {
    let guruUser = (targetUsername || sessionStorage.getItem("username") || window.guruAktif || "mahardika").toLowerCase();
    let baseUrl = window.location.origin + window.location.pathname;
    let linkSiswa = guruUser === "mahardika"
        ? baseUrl + "?bab=home"
        : baseUrl + "?guru=" + encodeURIComponent(guruUser) + "&bab=home";

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(linkSiswa).then(function() {
            alert("🔗 Link Siswa berhasil disalin!\n\n" + linkSiswa + "\n\nBagikan link ini kepada siswa agar mereka langsung masuk ke ruang belajar \"" + guruUser + "\".");
        }).catch(function() {
            prompt("Salin link khusus siswa di bawah ini:", linkSiswa);
        });
    } else {
        prompt("Salin link khusus siswa di bawah ini:", linkSiswa);
    }
};

window.simpanAkunGuruBaru = function() {
    if (sessionStorage.getItem("username") !== "mahardika") return alert("Hanya Admin Utama yang dapat mengelola akun guru!");

    let nama = document.getElementById('input-guru-nama').value.trim();
    let userRaw = document.getElementById('input-guru-user').value.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    let pass = document.getElementById('input-guru-pass').value.trim();

    if (!nama || !userRaw || !pass) return alert("Nama Guru, Username, dan Password wajib diisi lengkap!");
    if (userRaw === "mahardika" || userRaw === "sbd") return alert("Username tersebut tidak bisa digunakan!");
    if (pass.length < 6) return alert("Password minimal 6 karakter untuk keamanan Firebase!");

    let emailBaru = userRaw + "@guru.com";
    let btn = document.querySelector('#tab-kelola-akun .btn-action');
    let oldText = btn.innerText;

    btn.innerText = "⏳ Mengamankan di Firebase...";
    btn.disabled = true;

    window.buatAkunAuthGuru(emailBaru, pass, function() {
        if (!window.daftarAkunGuru) window.daftarAkunGuru = {};
        window.daftarAkunGuru[userRaw] = {
            nama: nama, username: userRaw, password: pass, dibuat: new Date().toISOString()
        };

        document.getElementById('input-guru-nama').value = "";
        document.getElementById('input-guru-user').value = "";
        document.getElementById('input-guru-pass').value = "";

        window.renderDaftarAkunGuru();
        if (typeof window.simpanDaftarAkunGuruKeDB === "function") window.simpanDaftarAkunGuruKeDB();

        btn.innerText = oldText;
        btn.disabled = false;
        alert("✅ Akun guru berhasil dibuat dan dilindungi Firebase Auth tingkat tinggi!");
    }, function() {
        btn.innerText = oldText;
        btn.disabled = false;
        alert("❌ Gagal membuat akun: Username sudah dipakai atau koneksi terputus.");
    });
};

window.renderDaftarAkunGuru = function() {
    let tbody = document.getElementById('body-daftar-akun-guru');
    if (!tbody) return;

    let daftar = window.daftarAkunGuru || {};
    let keys = Object.keys(daftar).sort();

    if (keys.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:20px; color:#7f8c8d;">Belum ada akun guru tambahan yang terdaftar.</td></tr>';
        return;
    }

    let html = '';
    keys.forEach(function(uKey, idx) {
        let g = daftar[uKey];
        html += '<tr>' +
            '<td style="font-weight:bold; color:#7f8c8d;">' + (idx + 1) + '</td>' +
            '<td style="text-align:left; font-weight:bold; color:#2c3e50;">' + (g.nama || uKey) + '</td>' +
            '<td><span style="background:#eaf2f8; color:#2980b9; padding:3px 8px; border-radius:4px; font-weight:bold;">' + uKey + '</span></td>' +
            '<td style="font-family:monospace; font-weight:bold; color:#333;">' + (g.password || '') + '</td>' +
            '<td>' +
                '<div style="display:flex; gap:6px; justify-content:center;">' +
                    '<button style="background:#2980b9; color:white; border:none; padding:5px 10px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;" onclick="window.salinLinkSiswaGuru(\'' + uKey + '\')">🔗 Link Siswa</button>' +
                    '<button style="background:#e74c3c; color:white; border:none; padding:5px 10px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;" onclick="window.hapusAkunGuru(\'' + uKey + '\')">🗑️ Hapus</button>' +
                '</div>' +
            '</td>' +
        '</tr>';
    });

    tbody.innerHTML = html;
};

window.hapusAkunGuru = function(uKey) {
    if (!window.daftarAkunGuru || !window.daftarAkunGuru[uKey]) return;
    if (confirm('Hapus akses login untuk akun guru "' + uKey + '"?')) {
        delete window.daftarAkunGuru[uKey];
        window.renderDaftarAkunGuru();
        if (typeof window.simpanDaftarAkunGuruKeDB === "function") {
            window.simpanDaftarAkunGuruKeDB();
        }
    }
};

// =========================================================================
// 2. KELOLA DATA KELAS, SISWA, & SINKRONISASI AKUN OTOMATIS
// =========================================================================
window.sinkronkanAkunSiswaDariAdminData = function() {
    if (!window.akunSiswaLoaded || !window.adminDataLoaded) return;

    if (!window.akunSiswaData) window.akunSiswaData = {};
    if (!window.adminData) return;

    let isModified = false;
    let usernamesUsed = Object.keys(window.akunSiswaData);

    Object.keys(window.adminData).forEach(function(kls) {
        let siswaArr = window.adminData[kls] || [];
        siswaArr.forEach(function(namaLengkap) {
            let cleanNama = String(namaLengkap || "").trim().toLowerCase();
            if (!cleanNama) return;

            let alreadyHasAccount = usernamesUsed.some(function(u) {
                let ak = window.akunSiswaData[u];
                return ak && String(ak.namaLengkap || "").trim().toLowerCase() === cleanNama && ak.kelas === kls;
            });

            if (!alreadyHasAccount) {
                // Cek apakah siswa ini sudah punya data di Leaderboard sebelumnya agar username-nya tetap nyambung ke XP lamanya!
                let existingLbUser = null;
                if (window.leaderboardSiswaData) {
                    existingLbUser = Object.keys(window.leaderboardSiswaData).find(function(uKey) {
                        let lb = window.leaderboardSiswaData[uKey];
                        return lb && String(lb.namaLengkap || "").trim().toLowerCase() === cleanNama && lb.kelas === kls;
                    });
                }

                let newUser = existingLbUser;
                if (!newUser || usernamesUsed.includes(newUser)) {
                    let baseUser = namaLengkap.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
                    if (!baseUser) baseUser = "siswa";
                    newUser = baseUser;
                    let counter = 2;
                    while (usernamesUsed.includes(newUser)) {
                        newUser = baseUser + counter;
                        counter++;
                    }
                }

                window.akunSiswaData[newUser] = {
                    kelas: kls,
                    namaLengkap: namaLengkap,
                    username: newUser,
                    gmail: "",
                    password: "123456",
                    dibuat: new Date().toISOString(),
                    isAutoGenerated: true
                };
                usernamesUsed.push(newUser);
                isModified = true;

                // Hanya inisialisasi leaderboard jika leaderboard sudah dimuat dari server dan siswa ini benar-benar belum ada datanya
                if (window.leaderboardLoaded && typeof window.simpanLeaderboardSiswaKeDB === "function") {
                    let sudahAdaLB = window.leaderboardSiswaData && (window.leaderboardSiswaData[newUser] || existingLbUser);
                    if (!sudahAdaLB) {
                        window.simpanLeaderboardSiswaKeDB(newUser, {
                            kelas: kls, namaLengkap: namaLengkap, xp: 0, xpTotal: 0, coin: 0, xpTersedia: 0, loginTerakhir: "", statSoal: { PG: 0, PGK: 0, IS: 0, Essay: 0 }
                        });
                    }
                }
            }
        });
    });

    if (isModified && typeof window.simpanSemuaAkunSiswaKeDB === "function") {
        window.simpanSemuaAkunSiswaKeDB();
    }
};

window.renderAdminData = function() {
    let htmlDropdown = '<option value="">-- Pilih Kelas --</option>';
    let htmlListKelas = '';
    let totalSiswaSemua = 0;

    let kelasArray = Object.keys(window.adminData || {}).sort();

    kelasArray.forEach(function(k) {
        let jml = (window.adminData[k] || []).length;
        totalSiswaSemua += jml;
        let cfgGab = window.ambilKonfigKelasGabungan(k);
        let subList = cfgGab.subKelas || [];
        let jmlSub = subList.length;
        let subBadge = jmlSub > 0
            ? ' <span style="background:#e0f2fe; color:#0369a1; border:1px solid #7dd3fc; padding:1px 6px; border-radius:999px; font-size:10px; font-weight:800; margin-left:4px;">🔗 ' + jmlSub + ' Sub-Kelas</span>'
            : '';

        let safeKAttr = k.replace(/"/g, '&quot;');
        htmlDropdown += '<option value="' + safeKAttr + '">' + k + (jmlSub > 0 ? (' (Gabungan ' + jmlSub + ' Kelas)') : '') + '</option>';
        subList.forEach(function(sk) {
            let valSub = (k + '::SUB::' + sk).replace(/"/g, '&quot;');
            htmlDropdown += '<option value="' + valSub + '">&nbsp;&nbsp;&nbsp;↳ ' + sk + ' (' + k + ')</option>';
        });

        let isAktif = (k === window.kelasAktifAdmin) ? 'background:#e8f4f8; border-color:#3498db; border-left:4px solid #2980b9;' : 'background:#f8f9fa; border-color:#eee;';
        let safeK = k.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        htmlListKelas +=
            '<li style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:10px 12px; border:1px solid transparent; border-radius:6px; cursor:pointer; transition:0.2s; ' + isAktif + '" onclick="pilihKelasAdmin(\'' + safeK + '\')">' +
                '<span style="font-weight:bold; color:#2c3e50; flex:1; min-width:0;">🏫 ' + k + ' <span style="font-size:11px; color:#7f8c8d; font-weight:normal;">(' + jml + ' Siswa)</span>' + subBadge + '</span>' +
                '<div style="display:flex; gap:4px; align-items:center; flex-shrink:0;">' +
                    '<button type="button" style="background:#fef3c7; border:1px solid #fcd34d; color:#b45309; border-radius:4px; padding:4px 7px; font-size:11px; font-weight:bold; cursor:pointer;" onclick="window.editNamaKelasAdmin(\'' + safeK + '\', event)" title="Ubah Nama Kelas">✏️</button>' +
                    '<button type="button" style="background:#fadbd8; border:none; color:#c0392b; border-radius:4px; padding:4px 8px; font-size:11px; font-weight:bold; cursor:pointer;" onclick="hapusKelasAdmin(\'' + safeK + '\', event)" title="Hapus Kelas">🗑️</button>' +
                '</div>' +
            '</li>';
    });

    let selKls = document.getElementById('admin-select-kelas');
    if (selKls) {
        selKls.innerHTML = htmlDropdown;
        let valAktif = window.ambilValueDropdownKelasAdmin();
        if (valAktif) selKls.value = valAktif;
    }

    let listKls = document.getElementById('list-admin-kelas');
    if (listKls) listKls.innerHTML = htmlListKelas || '<p style="color:#7f8c8d; font-size:12px; text-align:center;">Belum ada kelas yang dibuat.</p>';

    let infoTotal = document.getElementById('admin-info-total-siswa');
    if (infoTotal) infoTotal.innerText = totalSiswaSemua;

    window.renderListSiswaAdmin();
};

window.editNamaKelasAdmin = function(namaLama, e) {
    if (e) e.stopPropagation();
    if (!namaLama || !window.adminData || !window.adminData[namaLama]) return;

    let jalankanRename = function(inputBaru) {
        if (inputBaru === null) return;
        let namaBaru = String(inputBaru || "").trim();
        if (!namaBaru || namaBaru === namaLama) return;

        let sudahAda = Object.keys(window.adminData || {}).some(function(k) {
            return k.toLowerCase() === namaBaru.toLowerCase() && k !== namaLama;
        });
        if (sudahAda) {
            return alert('⚠️ Nama kelas "' + namaBaru + '" sudah ada! Gunakan nama lain.');
        }

        // 1. Pindahkan daftar siswa utama
        window.adminData[namaBaru] = window.adminData[namaLama];
        delete window.adminData[namaLama];
        if (window.kelasAktifAdmin === namaLama) {
            window.kelasAktifAdmin = namaBaru;
        }

        // 2. Pindahkan konfigurasi Kelas Gabungan (jika ada)
        let adaKG = false;
        if (window.adminKelasGabunganData && window.adminKelasGabunganData[namaLama]) {
            window.adminKelasGabunganData[namaBaru] = window.adminKelasGabunganData[namaLama];
            delete window.adminKelasGabunganData[namaLama];
            adaKG = true;
        }

        // 3. Pindahkan data Absensi
        let adaAbs = false;
        if (window.adminAbsensiData && window.adminAbsensiData[namaLama]) {
            window.adminAbsensiData[namaBaru] = window.adminAbsensiData[namaLama];
            delete window.adminAbsensiData[namaLama];
            adaAbs = true;
        }

        // 4. Pindahkan data Agenda Mengajar
        let adaAgd = false;
        if (window.adminAgendaData && window.adminAgendaData[namaLama]) {
            window.adminAgendaData[namaBaru] = window.adminAgendaData[namaLama];
            delete window.adminAgendaData[namaLama];
            adaAgd = true;
        }

        // 5. Pindahkan metadata kolom Ledger
        let adaMeta = false;
        if (window.adminLedgerMetaData && window.adminLedgerMetaData[namaLama]) {
            window.adminLedgerMetaData[namaBaru] = window.adminLedgerMetaData[namaLama];
            delete window.adminLedgerMetaData[namaLama];
            adaMeta = true;
        }

        // 6. Pindahkan Rekap Nilai & perbarui kelasAsli pada setiap entri siswa
        let safeLama = (typeof window.sanitasiKeyRekapFirebase === "function") ? window.sanitasiKeyRekapFirebase(namaLama) : namaLama;
        let safeBaru = (typeof window.sanitasiKeyRekapFirebase === "function") ? window.sanitasiKeyRekapFirebase(namaBaru) : namaBaru;
        let rekapLama = (typeof window.ambilObjekRekapKelas === "function") ? window.ambilObjekRekapKelas(namaLama) : null;
        let adaRekap = false;
        if (rekapLama && Object.keys(rekapLama).length > 0) {
            let rekapBaruObj = {};
            Object.keys(rekapLama).forEach(function(pktKey) {
                let pktMap = rekapLama[pktKey] || {};
                let pktBaruMap = {};
                Object.keys(pktMap).forEach(function(sKey) {
                    pktBaruMap[sKey] = Object.assign({}, pktMap[sKey], { kelasAsli: namaBaru });
                });
                rekapBaruObj[pktKey] = pktBaruMap;
            });
            if (!window.adminRekapNilaiData) window.adminRekapNilaiData = {};
            window.adminRekapNilaiData[safeBaru] = rekapBaruObj;
            if (safeLama !== safeBaru) delete window.adminRekapNilaiData[safeLama];
            if (namaLama !== safeBaru) delete window.adminRekapNilaiData[namaLama];
            adaRekap = true;
        }

        // 7. Perbarui kelas pada Akun Siswa & Leaderboard
        let adaAkun = false;
        Object.keys(window.akunSiswaData || {}).forEach(function(u) {
            let ak = window.akunSiswaData[u];
            if (ak && ak.kelas === namaLama) {
                ak.kelas = namaBaru;
                adaAkun = true;
            }
        });
        Object.keys(window.leaderboardSiswaData || {}).forEach(function(u) {
            let lb = window.leaderboardSiswaData[u];
            if (lb && lb.kelas === namaLama) {
                lb.kelas = namaBaru;
                if (typeof window.simpanLeaderboardSiswaKeDB === "function") {
                    window.simpanLeaderboardSiswaKeDB(u, lb);
                }
            }
        });

        // 8. Perbarui Ujian Aktif, Catatan Kelas, & Ekstrakurikuler bila terkait kelas ini
        let adaUjian = false;
        Object.keys(window.adminUjianAktifData || {}).forEach(function(kode) {
            let u = window.adminUjianAktifData[kode];
            if (u && u.kelas === namaLama) {
                u.kelas = namaBaru;
                adaUjian = true;
            }
        });

        let adaCatKls = false;
        if (window.adminCatatanKelasData && window.adminCatatanKelasData[namaLama]) {
            window.adminCatatanKelasData[namaBaru] = window.adminCatatanKelasData[namaLama];
            delete window.adminCatatanKelasData[namaLama];
            adaCatKls = true;
        }

        let adaEkskul = false;
        Object.keys(window.adminEkskulData || {}).forEach(function(ekId) {
            let ek = window.adminEkskulData[ekId];
            if (ek && Array.isArray(ek.anggota)) {
                ek.anggota.forEach(function(ang) {
                    if (ang && ang.kelas === namaLama) {
                        ang.kelas = namaBaru;
                        if (typeof window.buatKeyAnggotaEkskul === "function") {
                            ang.key = window.buatKeyAnggotaEkskul(namaBaru, ang.nama);
                        }
                        adaEkskul = true;
                    }
                });
            }
        });

        // 9. Sinkronkan seluruh perubahan ke Firebase secara aman (tunggu simpan baru sukses sebelum hapus key lama)
        if (typeof window.simpanAdminKeDB === "function") window.simpanAdminKeDB();
        if (adaKG && typeof window.simpanKelasGabunganKeDB === "function") window.simpanKelasGabunganKeDB();
        if (adaAbs && typeof window.tulisAtauHapusNodeAdminRest === "function") {
            window.tulisAtauHapusNodeAdminRest('admin_absensi/' + namaBaru, window.adminAbsensiData[namaBaru]).then(function() {
                window.tulisAtauHapusNodeAdminRest('admin_absensi/' + namaLama, null);
            }).catch(function(err) { console.error("Gagal pindah absensi:", err); });
        } else if (adaAbs && typeof window.simpanAbsensiKeDB === "function") {
            window.simpanAbsensiKeDB();
        }
        if (adaAgd && typeof window.tulisAtauHapusNodeAdminRest === "function") {
            window.tulisAtauHapusNodeAdminRest('admin_agenda/' + namaBaru, window.adminAgendaData[namaBaru]).then(function() {
                window.tulisAtauHapusNodeAdminRest('admin_agenda/' + namaLama, null);
            }).catch(function(err) { console.error("Gagal pindah agenda:", err); });
        } else if (adaAgd && typeof window.simpanAgendaKeDB === "function") {
            window.simpanAgendaKeDB();
        }
        if (adaMeta && typeof window.simpanLedgerMetaKeDB === "function") window.simpanLedgerMetaKeDB();
        if (adaRekap) {
            let payloadRekapBaru = (window.adminRekapNilaiData && window.adminRekapNilaiData[safeBaru]) ? window.adminRekapNilaiData[safeBaru] : null;
            if (payloadRekapBaru && typeof window.kirimNilaiUjianAmanKeDB === "function") {
                window.kirimNilaiUjianAmanKeDB('admin_rekap_nilai/' + safeBaru, payloadRekapBaru, function() {
                    if (safeLama !== safeBaru) {
                        window.kirimNilaiUjianAmanKeDB('admin_rekap_nilai/' + safeLama, null);
                    }
                }, function(err) {
                    console.error("Gagal memindahkan rekap nilai (data lama tetap aman):", err);
                });
            } else if (typeof window.simpanRekapNilaiPenuhKeDB === "function") {
                window.simpanRekapNilaiPenuhKeDB();
            }
        }
        if (adaAkun && typeof window.simpanSemuaAkunSiswaKeDB === "function") window.simpanSemuaAkunSiswaKeDB();
        if (adaUjian && typeof window.simpanUjianAktifKeDB === "function") window.simpanUjianAktifKeDB();
        if (adaCatKls && typeof window.simpanCatatanKelasKeDB === "function") window.simpanCatatanKelasKeDB();
        if (adaEkskul && typeof window.simpanDataEkskulKeServer === "function") window.simpanDataEkskulKeServer(true);

        window.renderAdminData();
        if (typeof window.renderAbsensiAdmin === "function") window.renderAbsensiAdmin();
        if (typeof window.renderAgendaAdmin === "function") window.renderAgendaAdmin();
        if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
        if (typeof window.renderRemedialTabAdmin === "function") window.renderRemedialTabAdmin();
        if (typeof window.perbaruiPillStatusKelasWS === "function") window.perbaruiPillStatusKelasWS();

        alert('✅ Nama kelas berhasil diubah dari "' + namaLama + '" menjadi "' + namaBaru + '" beserta seluruh data siswa, nilai, absensi, & agenda di dalamnya!');
    };

    if (typeof window.tampilkanCustomDialog === "function") {
        window.tampilkanCustomDialog("prompt", 'Ubah nama kelas "' + namaLama + '" menjadi:', namaLama, jalankanRename);
    } else {
        jalankanRename(prompt('Ubah nama kelas "' + namaLama + '" menjadi:', namaLama));
    }
};

window.pilihKelasAdmin = function(namaKelas) {
    if (!namaKelas) {
        window.kelasAktifAdmin = "";
        window.subKelasAktifAdmin = "";
        window._filterSubKelasInputAdmin = "SEMUA";
        window._filterSubKelasLedger = "SEMUA";
        window.renderAdminData();
        if (typeof window.renderAbsensiAdmin === "function") window.renderAbsensiAdmin();
        if (typeof window.renderAgendaAdmin === "function") window.renderAgendaAdmin();
        if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
        if (typeof window.renderRemedialTabAdmin === "function") window.renderRemedialTabAdmin();
        return;
    }

    let info = window.parsePilihanKelasAdmin(namaKelas);
    window.kelasAktifAdmin = info.parentKls;
    window.subKelasAktifAdmin = info.subKls;
    window._filterSubKelasInputAdmin = info.subKls || "SEMUA";
    window._filterSubKelasLedger = info.subKls || "SEMUA";

    let inpKkmTab = document.getElementById('input-kkm-remedial-admin');
    if (inpKkmTab) inpKkmTab.value = window.dapatkanKKMKelas(info.parentKls);

    window.renderAdminData();
    if (typeof window.renderAbsensiAdmin === "function") window.renderAbsensiAdmin();
    if (typeof window.renderAgendaAdmin === "function") window.renderAgendaAdmin();
    if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
    if (typeof window.renderRemedialTabAdmin === "function") window.renderRemedialTabAdmin();
};

window.importDataSiswaLokal = async function(inputElem) {
    let file = inputElem.files[0];
    if (!file) return;
    let btn = inputElem.nextElementSibling;
    let oldTxt = btn.innerText;
    btn.innerText = "⏳ Mengekstrak...";
    btn.disabled = true;

    try {
        let extractedText = "";
        let ext = file.name.split('.').pop().toLowerCase();

        if (ext === "pdf") {
            if (!window.pdfjsLib) throw new Error("Mesin PDF.js belum dimuat.");
            let arrayBuffer = await file.arrayBuffer();
            let pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            for (let i = 1; i <= pdf.numPages; i++) {
                let page = await pdf.getPage(i);
                let content = await page.getTextContent();
                extractedText += content.items.map(function(item) { return item.str; }).join("\n") + "\n";
            }
        } else if (ext === "docx") {
            if (!window.mammoth) throw new Error("Mesin Mammoth.js belum dimuat.");
            let arrayBuffer = await file.arrayBuffer();
            let result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });
            extractedText = result.value;
        } else if (ext === "csv" || ext === "txt") {
            extractedText = await file.text();
        } else {
            throw new Error("Format file tidak didukung.");
        }

        let lines = extractedText.split('\n').map(function(l) { return l.trim(); }).filter(function(l) { return l.length > 2; });
        let namaBersih = lines.map(function(line) {
            let cleanLine = line.replace(/^\d+[\.\)\,\s]+/, '').trim();
            cleanLine = cleanLine.replace(/[,;]+$/, '').trim();
            return cleanLine;
        }).filter(function(l) { return l.length > 2 && isNaN(l); });

        let textArea = document.getElementById('input-nama-siswa-massal');
        if (textArea.value.trim() !== "") textArea.value += "\n" + namaBersih.join('\n');
        else textArea.value = namaBersih.join('\n');

        alert("✅ Berhasil mengimpor " + namaBersih.length + " nama siswa.\n\nKlik tombol '+ Tambahkan Siswa ke Kelas Ini' untuk menyimpannya.");
    } catch (err) {
        console.error(err);
        alert("❌ Gagal membaca file: " + err.message);
    } finally {
        btn.innerText = oldTxt;
        btn.disabled = false;
        inputElem.value = "";
    }
};

window.renderListSiswaAdmin = function() {
    let labelKelas = document.getElementById('label-kelas-aktif');
    let labelTotal = document.getElementById('label-total-siswa-kelas');
    let listSiswa = document.getElementById('list-admin-siswa');
    if (!labelKelas || !labelTotal || !listSiswa) return;

    window.renderPanelKelasGabunganAdmin(window.kelasAktifAdmin);

    if (!window.kelasAktifAdmin || !window.adminData[window.kelasAktifAdmin]) {
        labelKelas.innerText = "Belum Dipilih"; labelKelas.style.color = "#e74c3c";
        labelTotal.innerText = "0";
        listSiswa.innerHTML = '<p style="color:#7f8c8d; font-size:12px; text-align:center; padding:20px; background:#f9f9f9; border-radius:6px;">Pilih kelas di sebelah kiri terlebih dahulu.</p>';
        return;
    }

    let kls = window.kelasAktifAdmin;
    labelKelas.innerText = kls; labelKelas.style.color = "#2980b9";
    let siswaArr = window.adminData[kls];
    labelTotal.innerText = siswaArr.length;

    let cfgGab = window.ambilKonfigKelasGabungan(kls);
    let adaSub = cfgGab.subKelas.length > 0;
    let curFilter = adaSub ? (window._filterSubKelasInputAdmin || "SEMUA") : "SEMUA";
    if (curFilter !== "SEMUA" && curFilter !== "__BELUM__" && cfgGab.subKelas.indexOf(curFilter) === -1) {
        curFilter = "SEMUA";
        window._filterSubKelasInputAdmin = "SEMUA";
    }

    let akunTerdaftar = Object.values(window.akunSiswaData || {}).filter(function(ak) { return ak.kelas === kls; });
    let daftarTampil = siswaArr.slice().sort().filter(function(s) {
        if (!adaSub || curFilter === "SEMUA") return true;
        let sk = window.ambilSubKelasSiswa(kls, s);
        if (curFilter === "__BELUM__") return !sk || cfgGab.subKelas.indexOf(sk) === -1;
        return sk === curFilter;
    });

    let safeKlsJS = kls.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    let htmlSiswa = '';
    daftarTampil.forEach(function(s, idx) {
        let cariAkun = akunTerdaftar.filter(function(ak) { return ak.namaLengkap.toLowerCase() === s.toLowerCase(); });
        let infoAkun = '';
        if (cariAkun.length > 1) {
            infoAkun = '<span style="background:#e74c3c; color:white; padding:2px 6px; border-radius:4px; font-size:9px; margin-left:6px;">⚠️ ' + cariAkun.length + ' Akun Ganda!</span>';
        } else if (cariAkun.length === 1) {
            infoAkun = '<span style="background:#2ecc71; color:white; padding:2px 6px; border-radius:4px; font-size:9px; margin-left:6px;">✓ Aktif (User: ' + cariAkun[0].username + ')</span>';
        } else {
            infoAkun = '<span style="background:#f1c40f; color:#0b3954; padding:2px 6px; border-radius:4px; font-size:9px; margin-left:6px;">⏳ Belum Registrasi</span>';
        }

        let safeS = s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        let subSelectorHtml = '';
        if (adaSub) {
            let curSk = window.ambilSubKelasSiswa(kls, s);
            let optHtml = '<option value="">-- Sub-Kelas --</option>' + cfgGab.subKelas.map(function(sk) {
                let sel = (sk === curSk) ? ' selected' : '';
                return '<option value="' + sk.replace(/"/g, '&quot;') + '"' + sel + '>' + sk + '</option>';
            }).join('');
            subSelectorHtml = '<select onchange="window.setSubKelasSiswaAdmin(\'' + safeKlsJS + '\', \'' + safeS + '\', this.value)" style="padding:3px 6px; font-size:10.5px; font-weight:700; border-radius:5px; border:1px solid ' + (curSk ? '#38bdf8' : '#f59e0b') + '; background:' + (curSk ? '#e0f2fe' : '#fffbeb') + '; color:' + (curSk ? '#0c4a6e' : '#92400e') + '; cursor:pointer;">' + optHtml + '</select>';
        }

        htmlSiswa +=
            '<li style="display:flex; justify-content:space-between; align-items:center; padding:8px 12px; border-bottom:1px dashed #eee; background:#fcfcfc; gap:8px; flex-wrap:wrap;">' +
                '<div style="font-size:13px; font-weight:bold; color:#333;">' +
                    '<span style="display:inline-block; width:20px; height:20px; background:#2c3e50; color:white; text-align:center; border-radius:50%; line-height:20px; font-size:10px; margin-right:10px;">' + (idx + 1) + '</span>' +
                    s + ' ' + infoAkun +
                '</div>' +
                '<div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">' +
                    subSelectorHtml +
                    (cariAkun.length > 1 ? '<button style="background:#e67e22; color:white; border:none; padding:4px 8px; font-size:10px; border-radius:4px; cursor:pointer; font-weight:bold;" onclick="window.bersihkanAkunGandaSiswa(\'' + safeS + '\')">🧹 Sortir Akun</button>' : '') +
                    '<button style="background:#2980b9; color:white; border:none; padding:4px 8px; font-size:10px; border-radius:4px; cursor:pointer; font-weight:bold;" title="Lihat Username & Reset Password Siswa (XP/Coin Tetap Aman)" onclick="window.resetPasswordSiswaAdmin(\'' + safeS + '\')">🔑 Reset Pass</button>' +
                    '<button style="background:none; color:#c0392b; border:none; font-size:11px; cursor:pointer; font-weight:bold;" onclick="hapusSiswaAdmin(\'' + safeS + '\')">🗑️ Hapus</button>' +
                '</div>' +
            '</li>';
    });

    listSiswa.innerHTML = htmlSiswa || '<p style="color:#7f8c8d; font-size:12px; text-align:center; padding:16px;">Tidak ada siswa untuk tampilan/filter ini.</p>';
};

window.resetPasswordSiswaAdmin = function(namaLengkap) {
    let kls = window.kelasAktifAdmin;
    if (!kls) return alert("Pilih kelas terlebih dahulu!");

    let cleanNama = String(namaLengkap || "").trim().toLowerCase();
    let userKey = Object.keys(window.akunSiswaData || {}).find(function(k) {
        let ak = window.akunSiswaData[k];
        return ak && ak.kelas === kls && String(ak.namaLengkap || "").trim().toLowerCase() === cleanNama;
    });

    if (!userKey) {
        window.sinkronkanAkunSiswaDariAdminData();
        userKey = Object.keys(window.akunSiswaData || {}).find(function(k) {
            let ak = window.akunSiswaData[k];
            return ak && ak.kelas === kls && String(ak.namaLengkap || "").trim().toLowerCase() === cleanNama;
        });
    }

    if (!userKey || !window.akunSiswaData[userKey]) {
        return alert("⚠️ Data akun siswa belum ditemukan.");
    }

    let akun = window.akunSiswaData[userKey];
    let lb = (window.leaderboardSiswaData && (window.leaderboardSiswaData[userKey] || window.leaderboardSiswaData[userKey.toLowerCase()])) || null;
    let infoXP = lb ? ((Number(lb.xpTotal !== undefined ? lb.xpTotal : lb.xp) || 0).toLocaleString('id-ID') + " XP") : "Tetap Aman";

    let pesanKonfirmasi =
        "🔑 RESET PASSWORD SISWA KE 123456\n" +
        "----------------------------------------\n" +
        "Nama : " + akun.namaLengkap + "\n" +
        "Kelas : " + akun.kelas + "\n" +
        "Username Login : " + userKey + "\n" +
        "Password Saat Ini : " + (akun.password || "123456") + "\n" +
        "Data XP / Coin : " + infoXP + " (100% Terlindungi)\n" +
        "----------------------------------------\n" +
        "Yakin reset password siswa ini kembali menjadi 123456?";

    let eksekusiReset = async function() {
        let passDefault = "123456";
        akun.password = passDefault;
        akun.resetAt = new Date().toISOString();
        window.akunSiswaData[userKey] = akun;

        let guruAktif = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
        let tasks = [];

        if (typeof window.tulisDataRestFirebase === "function") {
            tasks.push(Promise.resolve(window.tulisDataRestFirebase("data_guru/" + guruAktif + "/akun_siswa/" + userKey, akun, "PUT")));
        }
        if (typeof window.simpanAkunSiswaKeDB === "function") {
            tasks.push(new Promise(function(res) {
                try { window.simpanAkunSiswaKeDB(userKey, akun, res); setTimeout(res, 1000); } catch (e) { res(); }
            }));
        } else if (typeof window.simpanSemuaAkunSiswaKeDB === "function") {
            try { window.simpanSemuaAkunSiswaKeDB(); } catch (e) {}
        }

        await Promise.all(tasks);
        window.renderListSiswaAdmin();
        alert("✅ Password untuk " + akun.namaLengkap + " berhasil direset!\n\nUsername: " + userKey + "\nPassword Baru: 123456\n\nSeluruh data XP, Coin, dan progres siswa tetap utuh.");
    };

    if (typeof window.tampilkanCustomDialog === "function") {
        window.tampilkanCustomDialog("confirm", pesanKonfirmasi, null, function(isYes) {
            if (isYes) eksekusiReset();
        });
    } else if (confirm(pesanKonfirmasi)) {
        eksekusiReset();
    }
};

window.bersihkanAkunGandaSiswa = function(namaLengkap) {
    let akunGanda = Object.values(window.akunSiswaData || {}).filter(function(ak) {
        return ak.kelas === window.kelasAktifAdmin && ak.namaLengkap.toLowerCase() === namaLengkap.toLowerCase();
    });
    if (akunGanda.length <= 1) return;

    let pesan = "Ditemukan " + akunGanda.length + " akun untuk " + namaLengkap + ":\n\n";
    akunGanda.forEach(function(ak, i) {
        pesan += (i + 1) + ". Username: " + ak.username + " (Dibuat: " + (ak.dibuat ? ak.dibuat.split('T')[0] : 'Akun Lama') + ")\n";
    });
    pesan += "\nKetik angka nomor akun yang ingin DIHAPUS (Atau kosongkan untuk batal):";

    let pil = prompt(pesan);
    if (!pil || isNaN(pil)) return;

    let no = parseInt(pil) - 1;
    if (no >= 0 && no < akunGanda.length) {
        let userHapus = akunGanda[no].username;
        if (confirm("Yakin HAPUS permanen akses login untuk Username '" + userHapus + "'?")) {
            delete window.akunSiswaData[userHapus];
            if (window.leaderboardSiswaData && window.leaderboardSiswaData[userHapus]) {
                delete window.leaderboardSiswaData[userHapus];
            }
            window.renderListSiswaAdmin();
            if (typeof window.simpanSemuaAkunSiswaKeDB === "function") window.simpanSemuaAkunSiswaKeDB();
            alert("Akun ganda berhasil dihapus!");
        }
    }
};

window.tambahKelasAdmin = function() {
    let input = document.getElementById('input-nama-kelas-baru');
    let val = input.value.trim();
    if (!val) return;
    if (window.adminData[val]) return alert("Nama kelas sudah ada!");

    window.adminData[val] = [];
    window.kelasAktifAdmin = val;
    input.value = "";
    window.renderAdminData();
    if (typeof window.simpanAdminKeDB === "function") window.simpanAdminKeDB();
};

window.hapusKelasAdmin = function(namaKelas, e) {
    if (e) e.stopPropagation();
    if (confirm('Yakin ingin menghapus kelas ' + namaKelas + ' beserta seluruh siswanya?')) {
        delete window.adminData[namaKelas];
        if (window.adminKelasGabunganData && window.adminKelasGabunganData[namaKelas]) {
            delete window.adminKelasGabunganData[namaKelas];
            if (typeof window.simpanKelasGabunganKeDB === "function") window.simpanKelasGabunganKeDB();
        }
        if (window.kelasAktifAdmin === namaKelas) window.kelasAktifAdmin = "";
        window.renderAdminData();
        if (typeof window.simpanAdminKeDB === "function") window.simpanAdminKeDB();
    }
};

window.tambahSiswaAdmin = function() {
    if (!window.kelasAktifAdmin) return alert("Pilih kelas di daftar sebelah kiri terlebih dahulu!");
    let input = document.getElementById('input-nama-siswa-massal');
    let val = input.value.trim();
    if (!val) return;

    let kls = window.kelasAktifAdmin;
    let selSub = document.getElementById('select-subkelas-input-massal');
    let subTerpilih = selSub ? selSub.value.trim() : "";

    let existingMap = {};
    (window.adminData[kls] || []).forEach(function(nm) {
        existingMap[String(nm).trim().toLowerCase()] = nm;
    });

    let baris = val.split('\n');
    let jmlBaru = 0;
    let jmlDipetakan = 0;

    baris.forEach(function(b) {
        let nama = b.trim();
        if (!nama) return;
        let low = nama.toLowerCase();
        if (!existingMap[low]) {
            window.adminData[kls].push(nama);
            existingMap[low] = nama;
            jmlBaru++;
            if (subTerpilih) {
                window.setSubKelasSiswaAdmin(kls, nama, subTerpilih, true);
                jmlDipetakan++;
            }
        } else if (subTerpilih) {
            window.setSubKelasSiswaAdmin(kls, existingMap[low], subTerpilih, true);
            jmlDipetakan++;
        }
    });

    if (jmlBaru > 0 || jmlDipetakan > 0) {
        input.value = "";
        window.renderAdminData();
        if (jmlBaru > 0 && typeof window.simpanAdminKeDB === "function") window.simpanAdminKeDB();
        if (jmlDipetakan > 0 && typeof window.simpanKelasGabunganKeDB === "function") window.simpanKelasGabunganKeDB();
        if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
        if (subTerpilih && jmlBaru === 0 && jmlDipetakan > 0) {
            alert("✅ " + jmlDipetakan + " siswa yang sudah ada di " + kls + " berhasil dikelompokkan ke sub-kelas " + subTerpilih + "!");
        }
    } else {
        alert("Siswa tersebut sudah ada di kelas ini.");
    }
};

window.hapusSiswaAdmin = function(namaSiswa) {
    if (confirm('Hapus ' + namaSiswa + ' dari kelas ' + window.kelasAktifAdmin + '?')) {
        let kls = window.kelasAktifAdmin;
        window.adminData[kls] = window.adminData[kls].filter(function(s) { return s !== namaSiswa; });
        window.setSubKelasSiswaAdmin(kls, namaSiswa, "", true);
        window.renderAdminData();
        if (typeof window.simpanAdminKeDB === "function") window.simpanAdminKeDB();
        if (typeof window.simpanKelasGabunganKeDB === "function") window.simpanKelasGabunganKeDB();
    }
};

// =========================================================================
// 3. LEDGER AKADEMIK SISWA & MANAJEMEN REMEDIAL TERPADU
// =========================================================================
window.dapatkanKKMKelas = function(namaKelas) {
    let n = (namaKelas || "").toUpperCase();
    if (n.includes('XII') || n.includes('12')) return 75;
    if (n.includes('XI') || n.includes('11')) return 73;
    if (n.includes('X') || n.includes('10')) return 71;
    return 70;
};

window.ambilKolomLedgerKelas = function(kls) {
    if (!kls) return [];
    let rekapData = window.ambilObjekRekapKelas(kls);
    if (!window.adminLedgerMetaData) window.adminLedgerMetaData = {};
    if (!window.adminLedgerMetaData[kls]) {
        window.adminLedgerMetaData[kls] = { kolom: [], dihapus: [] };
    }
    if (!Array.isArray(window.adminLedgerMetaData[kls].kolom)) {
        window.adminLedgerMetaData[kls].kolom = Object.values(window.adminLedgerMetaData[kls].kolom || {});
    }
    if (!Array.isArray(window.adminLedgerMetaData[kls].dihapus)) {
        window.adminLedgerMetaData[kls].dihapus = Object.values(window.adminLedgerMetaData[kls].dihapus || {});
    }

    let kolomAdaSafe = window.adminLedgerMetaData[kls].kolom.map(function(x) {
        return window.sanitasiKeyRekapFirebase(x).toLowerCase();
    });
    let dihapusSafe = window.adminLedgerMetaData[kls].dihapus.map(function(x) {
        return window.sanitasiKeyRekapFirebase(x).toLowerCase();
    });

    Object.keys(rekapData).forEach(function(pktKey) {
        let safeKey = window.sanitasiKeyRekapFirebase(pktKey).toLowerCase();
        if (!kolomAdaSafe.includes(safeKey) && !dihapusSafe.includes(safeKey)) {
            let sampelSiswa = Object.values(rekapData[pktKey] || {})[0];
            let labelPaket = (sampelSiswa && sampelSiswa.paketAsli) ? sampelSiswa.paketAsli : pktKey;
            window.adminLedgerMetaData[kls].kolom.push(labelPaket);
            kolomAdaSafe.push(safeKey);
        }
    });
    return window.adminLedgerMetaData[kls].kolom || [];
};

window.deteksiKategoriKolomLedger = function(namaKolom) {
    let low = (namaKolom || "").toLowerCase();
    if (/\b(sas|pas|pat|uas|akhir\s*semester|sumatif\s*akhir)\b/.test(low)) return 'SAS';
    if (/\b(kuis|quiz|tugas|latihan|praktikum)\b/.test(low)) return 'KUIS';
    return 'PH';
};

window.hitungNilaiAkhirRumusLedger = function(kls, namaSiswa, kolomUjian) {
    let sumKuis = 0, cntKuis = 0;
    let sumPH = 0, cntPH = 0;
    let sumSAS = 0, cntSAS = 0;
    let adaKolomKuis = false, adaKolomPH = false, adaKolomSAS = false;

    (kolomUjian || []).forEach(function(kol) {
        let kat = window.deteksiKategoriKolomLedger(kol);
        if (kat === 'KUIS') adaKolomKuis = true;
        else if (kat === 'SAS') adaKolomSAS = true;
        else adaKolomPH = true;

        let rekapPaket = window.ambilObjekRekapPaket(kls, kol);
        let dataSiswa = window.ambilDataSiswaDiObjekRekap(rekapPaket, namaSiswa);

        if (dataSiswa && dataSiswa.nilaiAkhir !== undefined) {
            let n = parseFloat(dataSiswa.nilaiAkhir);
            if (!isNaN(n)) {
                if (kat === 'KUIS') { sumKuis += n; cntKuis++; }
                else if (kat === 'SAS') { sumSAS += n; cntSAS++; }
                else { sumPH += n; cntPH++; }
            }
        }
    });

    let totalDiikuti = cntKuis + cntPH + cntSAS;
    if (totalDiikuti === 0) return { adaNilai: false, nilaiAkhir: 0 };

    let avgKuis = cntKuis > 0 ? (sumKuis / cntKuis) : 0;
    let avgPH = cntPH > 0 ? (sumPH / cntPH) : 0;
    let avgSAS = cntSAS > 0 ? (sumSAS / cntSAS) : 0;

    if (adaKolomKuis && adaKolomPH && adaKolomSAS) {
        let na = (avgKuis * 0.40) + (avgPH * 0.30) + (avgSAS * 0.30);
        return { adaNilai: true, nilaiAkhir: na };
    }

    let bobotAktif = 0;
    let totalTerbobot = 0;
    if (adaKolomKuis && cntKuis > 0) { totalTerbobot += (avgKuis * 40); bobotAktif += 40; }
    if (adaKolomPH && cntPH > 0) { totalTerbobot += (avgPH * 30); bobotAktif += 30; }
    if (adaKolomSAS && cntSAS > 0) { totalTerbobot += (avgSAS * 30); bobotAktif += 30; }

    let nilaiFinal = bobotAktif > 0 ? (totalTerbobot / bobotAktif) : 0;
    return { adaNilai: true, nilaiAkhir: nilaiFinal };
};

window.renderLedgerSiswa = function() {
    let thead = document.getElementById('head-ledger-siswa');
    let tbody = document.getElementById('body-ledger-siswa');
    let label = document.getElementById('label-ledger-kelas');
    if (!tbody || !label || !thead) return;

    let kls = window.kelasAktifAdmin;
    let oldFilterBar = document.getElementById('bar-filter-subkelas-ledger');

    if (!kls) {
        if (oldFilterBar) oldFilterBar.style.display = 'none';
        label.innerHTML = '<span style="color:#e74c3c;">Belum Dipilih</span>';
        tbody.innerHTML = '<tr><td colspan="10" style="padding:20px; color:#7f8c8d; font-weight:bold;">Pilih kelas di header atas terlebih dahulu.</td></tr>';
        return;
    }

    let cfgGab = window.ambilKonfigKelasGabungan(kls);
    let adaSub = cfgGab.subKelas.length > 0;
    let allSiswa = (window.adminData[kls] || []).slice().sort();

    if (!adaSub) {
        window._filterSubKelasLedger = "SEMUA";
        if (oldFilterBar) oldFilterBar.style.display = 'none';
    } else {
        if (window._filterSubKelasLedger !== "SEMUA" && window._filterSubKelasLedger !== "__BELUM__" && cfgGab.subKelas.indexOf(window._filterSubKelasLedger) === -1) {
            window._filterSubKelasLedger = "SEMUA";
        }
        let tableWrap = thead.closest('table') ? thead.closest('table').parentElement : null;
        if (tableWrap && tableWrap.parentElement) {
            if (!oldFilterBar) {
                oldFilterBar = document.createElement('div');
                oldFilterBar.id = 'bar-filter-subkelas-ledger';
                oldFilterBar.style.cssText = 'display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; background:#f0f9ff; border:1px solid #7dd3fc; border-radius:8px; padding:7px 12px; margin-bottom:10px;';
                tableWrap.parentElement.insertBefore(oldFilterBar, tableWrap);
            }
            let belumCnt = allSiswa.filter(function(nm) {
                let sk = window.ambilSubKelasSiswa(kls, nm);
                return !sk || cfgGab.subKelas.indexOf(sk) === -1;
            }).length;

            let optHtml = '<option value="SEMUA">📚 Semua Kelompok ' + kls + ' (' + allSiswa.length + ' Siswa)</option>' +
                cfgGab.subKelas.map(function(sk) {
                    let c = allSiswa.filter(function(nm) { return window.ambilSubKelasSiswa(kls, nm) === sk; }).length;
                    let sel = (window._filterSubKelasLedger === sk) ? ' selected' : '';
                    return '<option value="' + sk.replace(/"/g, '&quot;') + '"' + sel + '>🏫 Kelas Spesifik: ' + sk + ' (' + c + ' Siswa)</option>';
                }).join('') +
                (belumCnt > 0 ? ('<option value="__BELUM__"' + (window._filterSubKelasLedger === "__BELUM__" ? ' selected' : '') + '>❓ Belum Diatur Sub-Kelas (' + belumCnt + ' Siswa)</option>') : '');

            oldFilterBar.style.display = 'flex';
            oldFilterBar.innerHTML =
                '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
                    '<span style="font-size:12px; font-weight:800; color:#0b3954;">🔗 Tampilan Kelas Gabungan:</span>' +
                    '<select id="select-filter-subkelas-ledger" class="input-box" style="margin:0; width:auto; min-width:220px; padding:5px 9px; font-size:12px; font-weight:700;" onchange="window._filterSubKelasLedger=this.value; if(this.value!==\'__BELUM__\'){ window.subKelasAktifAdmin=(this.value===\'SEMUA\'?\'\':this.value); var sK=document.getElementById(\'admin-select-kelas\'); if(sK) sK.value=window.ambilValueDropdownKelasAdmin(); } window.renderLedgerSiswa();">' + optHtml + '</select>' +
                '</div>' +
                '<span style="font-size:11px; color:#0369a1; font-weight:700;">💡 Tombol Export Excel mendukung pilih Kelompok atau per Sub-Kelas spesifik</span>';
        }
    }

    let filterSub = adaSub ? (window._filterSubKelasLedger || "SEMUA") : "SEMUA";
    let siswaArr = allSiswa.filter(function(nama) {
        if (!adaSub || filterSub === "SEMUA") return true;
        let sk = window.ambilSubKelasSiswa(kls, nama);
        if (filterSub === "__BELUM__") return !sk || cfgGab.subKelas.indexOf(sk) === -1;
        return sk === filterSub;
    });

    let labelTampil = (adaSub && filterSub !== "SEMUA")
        ? (filterSub === "__BELUM__" ? (kls + ' • Belum Diatur') : (filterSub + ' (Kelompok ' + kls + ')'))
        : kls;

    label.innerHTML = '<span style="color:#2980b9;">' + labelTampil + '</span> <span style="font-size:11px; color:#16a085; font-weight:normal;">(Rumus NA: Rata-rata Kuis 40% + Rata-rata PH 30% + SAS 30%)</span>';
    let kkm = window.dapatkanKKMKelas(kls);

    let absData = (window.adminAbsensiData && window.adminAbsensiData[kls]) ? window.adminAbsensiData[kls] : { status: {} };
    let kolomUjian = window.ambilKolomLedgerKelas(kls);

    let theadHTML =
        '<tr>' +
            '<th rowspan="2" style="width:40px; background:#2c3e50; position:sticky; left:0; z-index:4;">No</th>' +
            '<th rowspan="2" style="text-align:left; background:#2c3e50; min-width:180px; position:sticky; left:40px; z-index:4;">Nama Siswa</th>' +
            (adaSub ? '<th rowspan="2" style="background:#1e3a5f; min-width:115px; color:#bae6fd;">Kelas Asal</th>' : '');

    kolomUjian.forEach(function(kol, i) {
        let kat = window.deteksiKategoriKolomLedger(kol);
        let badgeKat = kat === 'KUIS' ? 'Kuis 40%' : (kat === 'SAS' ? 'SAS 30%' : 'PH 30%');
        theadHTML +=
            '<th rowspan="2" style="background:#34495e; min-width:105px; color:#f1c40f; padding:6px 8px;">' +
                '<div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">' +
                    '<span style="cursor:pointer; flex:1; text-align:center;" title="Klik untuk ubah nama kolom" onclick="window.editKolomUjianLedger(' + i + ')">✏️ ' + kol + '</span>' +
                    '<button type="button" style="background:rgba(231,76,60,0.25); color:#ff7675; border:1px solid rgba(231,76,60,0.5); border-radius:4px; padding:1px 5px; font-size:10px; cursor:pointer; font-weight:bold;" title="Hapus kolom ujian ini dari Ledger" onclick="event.stopPropagation(); window.hapusKolomUjianLedgerLangsung(' + i + ')">✕</button>' +
                '</div>' +
                '<div style="font-size:9px; color:#ecf0f1; font-weight:normal; margin-top:2px; opacity:0.85;">[' + badgeKat + ']</div>' +
            '</th>';
    });

    theadHTML +=
            '<th rowspan="2" style="background:#2c3e50; min-width:90px;" title="Rata-rata Kuis (40%) + Rata-rata PH (30%) + SAS (30%)">Nilai Akhir</th>' +
            '<th colspan="4" style="background:#2c3e50;">Kehadiran</th>' +
            '<th rowspan="2" style="background:#2c3e50; width:90px;">Aksi</th>' +
        '</tr>' +
        '<tr>' +
            '<th style="background:#27ae60; width:45px;">H</th>' +
            '<th style="background:#f39c12; width:45px;">S</th>' +
            '<th style="background:#2980b9; width:45px;">I</th>' +
            '<th style="background:#c0392b; width:45px;">A</th>' +
        '</tr>';
    thead.innerHTML = theadHTML;

    if (siswaArr.length === 0) {
        tbody.innerHTML = '<tr><td colspan="' + ((adaSub ? 9 : 8) + kolomUjian.length) + '" style="padding:20px; color:#e67e22; font-weight:bold;">Belum ada siswa pada tampilan kelas ini.</td></tr>';
        return;
    }

    let html = '';
    let totalNilaiPerKolom = new Array(kolomUjian.length).fill(0);
    let countSiswaPerKolom = new Array(kolomUjian.length).fill(0);
    let totalNilaiAkhir = 0;
    let countSiswaAkhir = 0;

    siswaArr.forEach(function(nama, idx) {
        let statArr = (absData.status && absData.status[nama]) ? absData.status[nama] : [];
        let cH = 0, cS = 0, cI = 0, cA = 0;
        statArr.forEach(function(s) { if (s === 'H') cH++; else if (s === 'S') cS++; else if (s === 'I') cI++; else if (s === 'A') cA++; });

        let barisNilai = '';
        let safeNama = nama.replace(/\\/g, "\\\\").replace(/'/g, "\\'");

        kolomUjian.forEach(function(kol, i) {
            let rekapPaket = window.ambilObjekRekapPaket(kls, kol);
            let dataSiswa = window.ambilDataSiswaDiObjekRekap(rekapPaket, nama);
            let hasEntry = Boolean(dataSiswa && dataSiswa.nilaiAkhir !== undefined);
            let n = hasEntry ? parseFloat(dataSiswa.nilaiAkhir) : 0;
            if (isNaN(n)) n = 0;

            if (hasEntry) {
                totalNilaiPerKolom[i] += n;
                countSiswaPerKolom[i]++;
            }

            let isDiBawahKKM = hasEntry && n < kkm;
            let safeKol = kol.replace(/\\/g, "\\\\").replace(/'/g, "\\'");

            barisNilai += '<td style="font-weight:bold; color:' + (isDiBawahKKM ? '#c0392b' : '#2c3e50') + '; background:' + (isDiBawahKKM ? '#fadbd8' : 'transparent') + '; cursor:pointer;" onclick="window.editNilaiSiswaLedger(\'' + safeKol + '\', \'' + safeNama + '\', ' + (hasEntry ? n : 0) + ')" title="Klik untuk mengedit nilai manual">' + (hasEntry ? Number(n.toFixed(1)) : '-') + '</td>';
        });

        let hasilNA = window.hitungNilaiAkhirRumusLedger(kls, nama, kolomUjian);
        let nilaiAkhir = hasilNA.nilaiAkhir;
        if (hasilNA.adaNilai) {
            totalNilaiAkhir += nilaiAkhir;
            countSiswaAkhir++;
        }

        let isNA_KKM = hasilNA.adaNilai && nilaiAkhir < kkm;
        let safeKlsAttr = kls.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        let bgRow = isNA_KKM ? '#fdf2f2' : '#ffffff';
        let skSiswa = adaSub ? window.ambilSubKelasSiswa(kls, nama) : '';
        let tdSubKelas = adaSub
            ? '<td style="font-size:11px; font-weight:700; color:' + (skSiswa ? '#0369a1' : '#94a3b8') + '; white-space:nowrap;">' + (skSiswa || '-') + '</td>'
            : '';

        html +=
        '<tr style="border-bottom:1px solid #eee; background:' + bgRow + '">' +
            '<td style="color:#7f8c8d; font-weight:bold; position:sticky; left:0; background:' + bgRow + '; z-index:2;">' + (idx + 1) + '</td>' +
            '<td style="text-align:left; font-weight:bold; color:#2c3e50; position:sticky; left:40px; background:' + bgRow + '; z-index:2;">' + nama + '</td>' +
            tdSubKelas +
            barisNilai +
            '<td style="font-size:15px; font-weight:900; color:' + (isNA_KKM ? '#c0392b' : '#16a085') + ';">' + (hasilNA.adaNilai ? nilaiAkhir.toFixed(1) : '-') + '</td>' +
            '<td style="font-weight:bold; color:#27ae60;">' + cH + '</td>' +
            '<td style="font-weight:bold; color:#f39c12;">' + cS + '</td>' +
            '<td style="font-weight:bold; color:#2980b9;">' + cI + '</td>' +
            '<td style="font-weight:bold; color:#c0392b;">' + cA + '</td>' +
            '<td>' +
                '<button style="background:#f1c40f; color:#2c3e50; border:none; padding:5px 10px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;" onclick="window.catatanSiswaBuka(\'' + safeKlsAttr + '\', \'' + safeNama + '\')">📝 Catatan</button>' +
            '</td>' +
        '</tr>';
    });

    html += '<tr style="background:#ecf0f1; font-weight:bold; border-top:2px solid #bdc3c7;">' +
        '<td colspan="' + (adaSub ? 3 : 2) + '" style="text-align:right; color:#2c3e50; position:sticky; left:0; background:#ecf0f1; z-index:2; padding-right:12px;">' + (adaSub && filterSub === "SEMUA" ? 'Rata-rata Kelompok :' : 'Rata-rata Kelas :') + '</td>';

    kolomUjian.forEach(function(kol, i) {
        let rata = countSiswaPerKolom[i] > 0 ? (totalNilaiPerKolom[i] / countSiswaPerKolom[i]) : 0;
        html += '<td style="color:#2980b9; font-size:14px; font-weight:800;">' + (countSiswaPerKolom[i] > 0 ? rata.toFixed(1) : '-') + '</td>';
    });

    let rataAkhir = countSiswaAkhir > 0 ? (totalNilaiAkhir / countSiswaAkhir) : 0;
    html +=
        '<td style="font-size:16px; color:#27ae60; font-weight:900;">' + (countSiswaAkhir > 0 ? rataAkhir.toFixed(1) : '-') + '</td>' +
        '<td colspan="5"></td>' +
    '</tr>';

    tbody.innerHTML = html;
    if (typeof window.renderRemedialTabAdmin === "function") {
        window.renderRemedialTabAdmin();
    }
};

window.tambahKolomUjianLedger = function() {
    let kls = window.kelasAktifAdmin;
    if (!kls) return alert("Pilih kelas di bagian atas terlebih dahulu!");
    let namaKolom = prompt("Masukkan nama kolom ujian/evaluasi baru:\n• Awali/beri kata 'Kuis' untuk bobot Kuis (40%)\n• Awali/beri kata 'PH' atau 'UH' untuk bobot PH (30%)\n• Awali/beri kata 'SAS' atau 'PAS' untuk bobot SAS (30%)");
    if (!namaKolom || !namaKolom.trim()) return;
    namaKolom = namaKolom.trim();

    let kolomArr = window.ambilKolomLedgerKelas(kls);
    let safeBaru = window.sanitasiKeyRekapFirebase(namaKolom).toLowerCase();
    let sudahAda = kolomArr.some(function(x) { return window.sanitasiKeyRekapFirebase(x).toLowerCase() === safeBaru; });
    if (sudahAda) return alert("Nama kolom ujian tersebut sudah ada di Ledger kelas ini!");

    if (Array.isArray(window.adminLedgerMetaData[kls].dihapus)) {
        window.adminLedgerMetaData[kls].dihapus = window.adminLedgerMetaData[kls].dihapus.filter(function(x) {
            return window.sanitasiKeyRekapFirebase(x).toLowerCase() !== safeBaru;
        });
    }
    window.adminLedgerMetaData[kls].kolom.push(namaKolom);
    window.renderLedgerSiswa();
    if (typeof window.simpanLedgerMetaKeDB === "function") window.simpanLedgerMetaKeDB();
};

window.hapusKolomUjianLedgerLangsung = function(idx) {
    let kls = window.kelasAktifAdmin;
    if (!kls || !window.adminLedgerMetaData || !window.adminLedgerMetaData[kls]) return;
    let oldName = window.adminLedgerMetaData[kls].kolom[idx];
    if (!oldName) return;

    if (confirm('Hapus kolom ujian "' + oldName + '" dari Ledger kelas ' + kls + ' beserta seluruh nilai di dalamnya?')) {
        window.adminLedgerMetaData[kls].kolom.splice(idx, 1);
        if (!Array.isArray(window.adminLedgerMetaData[kls].dihapus)) window.adminLedgerMetaData[kls].dihapus = [];
        if (!window.adminLedgerMetaData[kls].dihapus.includes(oldName)) {
            window.adminLedgerMetaData[kls].dihapus.push(oldName);
        }

        let safeKls = window.sanitasiKeyRekapFirebase(kls);
        let safeOld = window.sanitasiKeyRekapFirebase(oldName);
        if (window.adminRekapNilaiData) {
            if (window.adminRekapNilaiData[kls]) {
                delete window.adminRekapNilaiData[kls][oldName];
                delete window.adminRekapNilaiData[kls][safeOld];
            }
            if (window.adminRekapNilaiData[safeKls]) {
                delete window.adminRekapNilaiData[safeKls][oldName];
                delete window.adminRekapNilaiData[safeKls][safeOld];
            }
        }
        window.renderLedgerSiswa();
        if (typeof window.simpanLedgerMetaKeDB === "function") window.simpanLedgerMetaKeDB();
        if (typeof window.kirimNilaiUjianAmanKeDB === "function") {
            window.kirimNilaiUjianAmanKeDB('admin_rekap_nilai/' + safeKls + '/' + safeOld, null);
        }
    }
};

window.editKolomUjianLedger = function(idx) {
    let kls = window.kelasAktifAdmin;
    if (!kls || !window.adminLedgerMetaData || !window.adminLedgerMetaData[kls]) return;
    let oldName = window.adminLedgerMetaData[kls].kolom[idx];
    if (!oldName) return;

    let action = prompt('Ubah nama kolom ujian "' + oldName + '":\n\n(Atau ketik HAPUS untuk menghapus kolom ini)', oldName);
    if (action === null) return;
    action = action.trim();

    if (action.toUpperCase() === "HAPUS") {
        window.hapusKolomUjianLedgerLangsung(idx);
    } else if (action !== "" && action !== oldName) {
        window.adminLedgerMetaData[kls].kolom[idx] = action;
        let safeKls = window.sanitasiKeyRekapFirebase(kls);
        let safeOld = window.sanitasiKeyRekapFirebase(oldName);
        let safeNew = window.sanitasiKeyRekapFirebase(action);

        let rekapKelas = window.ambilObjekRekapKelas(kls);
        let dataLama = rekapKelas[oldName] || rekapKelas[safeOld];
        if (dataLama) {
            Object.keys(dataLama).forEach(function(sKey) {
                if (dataLama[sKey]) {
                    dataLama[sKey].paketAsli = action;
                }
            });
            if (!window.adminRekapNilaiData[safeKls]) window.adminRekapNilaiData[safeKls] = {};
            window.adminRekapNilaiData[safeKls][safeNew] = dataLama;
            if (safeOld !== safeNew) delete window.adminRekapNilaiData[safeKls][safeOld];
            if (oldName !== safeNew) delete window.adminRekapNilaiData[safeKls][oldName];
            if (window.adminRekapNilaiData[kls] && kls !== safeKls) {
                delete window.adminRekapNilaiData[kls][oldName];
                delete window.adminRekapNilaiData[kls][safeOld];
            }
            if (typeof window.kirimNilaiUjianAmanKeDB === "function") {
                window.kirimNilaiUjianAmanKeDB('admin_rekap_nilai/' + safeKls + '/' + safeNew, dataLama, function() {
                    if (safeOld !== safeNew) {
                        window.kirimNilaiUjianAmanKeDB('admin_rekap_nilai/' + safeKls + '/' + safeOld, null);
                    }
                });
            }
        }
        window.renderLedgerSiswa();
        if (typeof window.simpanLedgerMetaKeDB === "function") window.simpanLedgerMetaKeDB();
    }
};

window.editNilaiSiswaLedger = function(kolom, nama, nilaiLama) {
    let kls = window.kelasAktifAdmin;
    if (!kls) return;
    let n = prompt('Input / Edit Nilai Manual\nSiswa: ' + nama + '\nEvaluasi: ' + kolom + '\n\n(Kosongkan lalu klik OK jika ingin mengosongkan nilai)', nilaiLama > 0 ? nilaiLama : "");
    if (n === null) return;
    n = n.trim().replace(",", ".");

    let safeKls = window.sanitasiKeyRekapFirebase(kls);
    let safeKol = window.sanitasiKeyRekapFirebase(kolom);
    let safeNama = window.sanitasiKeyRekapFirebase(nama);
    let pathItem = 'admin_rekap_nilai/' + safeKls + '/' + safeKol + '/' + safeNama;

    if (!window.adminRekapNilaiData) window.adminRekapNilaiData = {};
    if (!window.adminRekapNilaiData[safeKls]) window.adminRekapNilaiData[safeKls] = {};
    if (!window.adminRekapNilaiData[safeKls][safeKol]) window.adminRekapNilaiData[safeKls][safeKol] = {};

    let rekapPaket = window.ambilObjekRekapPaket(kls, kolom);
    let existingObj = window.ambilDataSiswaDiObjekRekap(rekapPaket, nama);

    if (n === "") {
        delete window.adminRekapNilaiData[safeKls][safeKol][safeNama];
        delete window.adminRekapNilaiData[safeKls][safeKol][nama];
        window.renderLedgerSiswa();
        if (typeof window.kirimNilaiUjianAmanKeDB === "function") {
            window.kirimNilaiUjianAmanKeDB(pathItem, null);
        }
    } else {
        let num = parseFloat(n);
        if (!isNaN(num) && num >= 0 && num <= 100) {
            let record = existingObj ? Object.assign({}, existingObj) : {
                namaAsli: nama,
                kelasAsli: kls,
                paketAsli: kolom,
                waktuKumpul: new Date().toISOString(),
                pelanggaran: 0
            };
            record.nilaiAkhir = num;
            window.adminRekapNilaiData[safeKls][safeKol][safeNama] = record;
            if (nama !== safeNama) delete window.adminRekapNilaiData[safeKls][safeKol][nama];
            window.renderLedgerSiswa();
            if (typeof window.kirimNilaiUjianAmanKeDB === "function") {
                window.kirimNilaiUjianAmanKeDB(pathItem, record);
            } else if (typeof window.simpanRekapNilaiPenuhKeDB === "function") {
                window.simpanRekapNilaiPenuhKeDB();
            }
        } else {
            return alert("⚠️ Masukkan angka nilai yang valid (0 - 100)!");
        }
    }
};

window.exportExcelLedgerSiswa = function() {
    if (!window.kelasAktifAdmin) return alert("Pilih kelas terlebih dahulu!");
    let kls = window.kelasAktifAdmin;
    let siswaArr = (window.adminData[kls] || []).slice().sort();
    if (siswaArr.length === 0) return alert("Belum ada siswa di kelas ini!");

    let cfg = window.ambilKonfigKelasGabungan(kls);
    if (cfg.subKelas.length === 0) {
        window.eksekusiExportLedgerSiswa(kls, "SEMUA");
        return;
    }

    // Jika kelas gabungan -> buka modal pilih export (Kelompok Gabungan atau Per Kelas Spesifik)
    let modal = document.getElementById('modal-pilih-export-ledger');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-pilih-export-ledger';
        modal.className = 'modal-overlay';
        modal.onclick = function(e) { if (e.target === modal) window.tutupModal('modal-pilih-export-ledger'); };
        modal.innerHTML =
            '<div class="modal-box" style="width:480px; max-width:94vw; border-radius:14px; overflow:hidden;">' +
                '<div class="modal-header" style="background:linear-gradient(135deg,#0b3954,#0284c7); color:#ffffff;">' +
                    '<div>' +
                        '<h3 style="margin:0; font-size:15.5px;">📊 Pilih Cakupan Export Ledger</h3>' +
                        '<div id="sub-pilih-export-ledger" style="font-size:11px; color:#bae6fd; margin-top:2px;"></div>' +
                    '</div>' +
                    '<button type="button" class="close-btn" style="color:#ffffff;" onclick="window.tutupModal(\'modal-pilih-export-ledger\')">✕</button>' +
                '</div>' +
                '<div id="body-pilih-export-ledger" class="modal-body" style="padding:16px; background:#f8fafc; display:flex; flex-direction:column; gap:10px;"></div>' +
            '</div>';
        document.body.appendChild(modal);
    }

    let safeKlsJS = kls.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    let belumCnt = siswaArr.filter(function(nm) {
        let sk = window.ambilSubKelasSiswa(kls, nm);
        return !sk || cfg.subKelas.indexOf(sk) === -1;
    }).length;

    let subBtns = cfg.subKelas.map(function(sk) {
        let cnt = siswaArr.filter(function(nm) { return window.ambilSubKelasSiswa(kls, nm) === sk; }).length;
        let safeSkJS = sk.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        return '<button type="button" onclick="window.tutupModal(\'modal-pilih-export-ledger\'); window.eksekusiExportLedgerSiswa(\'' + safeKlsJS + '\', \'' + safeSkJS + '\')" ' +
            'style="display:flex; justify-content:space-between; align-items:center; width:100%; background:#ffffff; border:1.5px solid #7dd3fc; border-radius:10px; padding:10px 13px; cursor:pointer; font-weight:800; color:#0c4a6e; font-size:13px;">' +
            '<span>🏫 Kelas Spesifik: ' + sk + '</span>' +
            '<span style="background:#e0f2fe; color:#0369a1; padding:2px 9px; border-radius:999px; font-size:11px;">' + cnt + ' Siswa ➔</span>' +
        '</button>';
    }).join('');

    let subEl = document.getElementById('sub-pilih-export-ledger');
    if (subEl) subEl.innerText = 'Kelompok ' + kls + ' (' + cfg.subKelas.length + ' Sub-Kelas • ' + siswaArr.length + ' Siswa)';

    let bodyEl = document.getElementById('body-pilih-export-ledger');
    if (bodyEl) {
        bodyEl.innerHTML =
            '<div style="font-size:11.5px; font-weight:800; color:#475569;">1. Export Gabungan (Semua Sub-Kelas dalam 1 Tabel):</div>' +
            '<button type="button" onclick="window.tutupModal(\'modal-pilih-export-ledger\'); window.eksekusiExportLedgerSiswa(\'' + safeKlsJS + '\', \'SEMUA\')" ' +
                'style="display:flex; justify-content:space-between; align-items:center; width:100%; background:linear-gradient(135deg,#0b3954,#145374); border:none; border-radius:10px; padding:12px 14px; cursor:pointer; font-weight:800; color:#ffffff; font-size:13px;">' +
                '<span>📚 Kelompok Kelas: ' + kls + ' (Semua)</span>' +
                '<span style="background:rgba(255,255,255,0.2); padding:2px 9px; border-radius:999px; font-size:11px;">' + siswaArr.length + ' Siswa ➔</span>' +
            '</button>' +
            '<div style="font-size:11.5px; font-weight:800; color:#475569; margin-top:4px;">2. Export Per Kelas Spesifik (Hanya Siswa Kelas Tersebut):</div>' +
            subBtns +
            (belumCnt > 0
                ? '<button type="button" onclick="window.tutupModal(\'modal-pilih-export-ledger\'); window.eksekusiExportLedgerSiswa(\'' + safeKlsJS + '\', \'__BELUM__\')" ' +
                      'style="display:flex; justify-content:space-between; align-items:center; width:100%; background:#fffbeb; border:1.5px dashed #f59e0b; border-radius:10px; padding:9px 13px; cursor:pointer; font-weight:800; color:#92400e; font-size:12px;">' +
                      '<span>❓ Siswa Belum Diatur Sub-Kelas</span>' +
                      '<span style="font-size:11px;">' + belumCnt + ' Siswa ➔</span>' +
                  '</button>'
                : '');
    }

    window.bukaModal('modal-pilih-export-ledger');
};

window.eksekusiExportLedgerSiswa = function(kls, modeSubKelas) {
    let allSiswa = (window.adminData[kls] || []).slice().sort();
    let cfg = window.ambilKonfigKelasGabungan(kls);
    let adaSub = cfg.subKelas.length > 0;
    let targetMode = modeSubKelas || "SEMUA";

    let siswaArr = allSiswa.filter(function(nama) {
        if (!adaSub || targetMode === "SEMUA") return true;
        let sk = window.ambilSubKelasSiswa(kls, nama);
        if (targetMode === "__BELUM__") return !sk || cfg.subKelas.indexOf(sk) === -1;
        return sk === targetMode;
    });

    if (siswaArr.length === 0) {
        return alert("⚠️ Tidak ada siswa pada pilihan kelas tersebut!");
    }

    let absData = (window.adminAbsensiData && window.adminAbsensiData[kls]) ? window.adminAbsensiData[kls] : { status: {} };
    let kolomUjian = window.ambilKolomLedgerKelas(kls);
    let sertakanKolomAsal = Boolean(adaSub && targetMode === "SEMUA");

    let headers = sertakanKolomAsal ? ["No", "Nama Siswa", "Kelas Asal"] : ["No", "Nama Siswa"];
    kolomUjian.forEach(function(k) { headers.push(k); });
    headers.push("Nilai Akhir", "H", "S", "I", "A");

    let totalNilaiPerKolom = new Array(kolomUjian.length).fill(0);
    let countSiswaPerKolom = new Array(kolomUjian.length).fill(0);
    let totalNilaiAkhir = 0;
    let countSiswaAkhir = 0;

    let rows = [];
    siswaArr.forEach(function(nama, idx) {
        let statArr = (absData.status && absData.status[nama]) ? absData.status[nama] : [];
        let cH = 0, cS = 0, cI = 0, cA = 0;
        statArr.forEach(function(s) { if (s === 'H') cH++; else if (s === 'S') cS++; else if (s === 'I') cI++; else if (s === 'A') cA++; });

        let row = sertakanKolomAsal
            ? [idx + 1, nama, window.ambilSubKelasSiswa(kls, nama) || "-"]
            : [idx + 1, nama];

        kolomUjian.forEach(function(kol, i) {
            let rekapPaket = window.ambilObjekRekapPaket(kls, kol);
            let dataSiswa = window.ambilDataSiswaDiObjekRekap(rekapPaket, nama);
            let hasEntry = Boolean(dataSiswa && dataSiswa.nilaiAkhir !== undefined);
            let n = hasEntry ? parseFloat(dataSiswa.nilaiAkhir) : 0;
            row.push(hasEntry ? n.toFixed(1) : "-");
            if (hasEntry) {
                totalNilaiPerKolom[i] += n;
                countSiswaPerKolom[i]++;
            }
        });

        let hasilNA = window.hitungNilaiAkhirRumusLedger(kls, nama, kolomUjian);
        if (hasilNA.adaNilai) {
            totalNilaiAkhir += hasilNA.nilaiAkhir;
            countSiswaAkhir++;
        }
        row.push(hasilNA.adaNilai ? hasilNA.nilaiAkhir.toFixed(1) : "-", cH, cS, cI, cA);
        rows.push(row);
    });

    let footerRow = sertakanKolomAsal ? ["", "RATA-RATA KELOMPOK", ""] : ["", "RATA-RATA KELAS"];
    kolomUjian.forEach(function(kol, i) {
        footerRow.push(countSiswaPerKolom[i] > 0 ? (totalNilaiPerKolom[i] / countSiswaPerKolom[i]).toFixed(1) : "-");
    });
    footerRow.push(countSiswaAkhir > 0 ? (totalNilaiAkhir / countSiswaAkhir).toFixed(1) : "-", "", "", "", "");

    let labelExport = (targetMode === "SEMUA")
        ? kls
        : (targetMode === "__BELUM__" ? (kls + " (Belum Diatur Sub-Kelas)") : targetMode);
    let subLabel = (targetMode === "SEMUA")
        ? ("Kelompok " + kls + " • Rumus NA (40% Kuis + 30% PH + 30% SAS)")
        : ("Kelas " + labelExport + " (Kelompok " + kls + ") • Rumus NA (40% Kuis + 30% PH + 30% SAS)");

    window.bukaPreviewSpreadsheetUniversal({
        title: "Ledger Akademik – " + labelExport,
        subtitle: subLabel,
        filenameBase: "Ledger_" + labelExport.replace(/\s+/g, "_"),
        headers: headers,
        rows: rows,
        footerRow: footerRow
    });
};

window._filterUjianRemedialAdmin = "SEMUA";

window.renderRemedialTabAdmin = function() {
    let tbody = document.getElementById('body-remedial-tab-admin');
    let lblKls = document.getElementById('label-remedial-admin-kelas');
    let inpKkm = document.getElementById('input-kkm-remedial-admin');
    let badge = document.getElementById('badge-remedial-admin');
    if (!tbody) return;

    let tableEl = tbody.closest('table');
    let thead = tableEl ? tableEl.querySelector('thead') : null;
    if (thead) {
        thead.innerHTML =
            '<tr>' +
                '<th style="width:42px; text-align:center;">No</th>' +
                '<th style="width:200px; text-align:left;">Nama Siswa</th>' +
                '<th style="text-align:left;">Evaluasi di Bawah KKM (Nilai &amp; Aksi Cepat)</th>' +
                '<th style="width:92px; text-align:center;">Catatan</th>' +
            '</tr>';
    }

    let kls = window.kelasAktifAdmin;
    let subKls = window.subKelasAktifAdmin || "";
    if (!kls) {
        if (lblKls) lblKls.innerHTML = '<span style="color:#e74c3c;">Belum Dipilih</span>';
        if (badge) { badge.innerText = "0"; badge.style.background = "#95a5a6"; }
        tbody.innerHTML = '<tr><td colspan="4" style="padding:20px; color:#7f8c8d; font-weight:bold;">Pilih kelas di header atas terlebih dahulu.</td></tr>';
        return;
    }

    let labelTampil = subKls ? (subKls + ' (Kelompok ' + kls + ')') : kls;
    if (lblKls) lblKls.innerHTML = '<span style="color:#2980b9;">' + labelTampil + '</span>';
    let defaultKkm = window.dapatkanKKMKelas(kls);
    if (inpKkm && !inpKkm.value) inpKkm.value = defaultKkm;
    let kkm = (inpKkm && parseFloat(inpKkm.value)) ? parseFloat(inpKkm.value) : defaultKkm;

    let siswaArr = window.ambilSiswaAktifAdmin(kls, subKls);
    let kolomUjian = window.ambilKolomLedgerKelas(kls);

    // Pasang toolbar filter ujian & tombol preview spreadsheet tepat di samping KKM
    if (inpKkm && inpKkm.parentElement && inpKkm.parentElement.parentElement) {
        let hostBar = inpKkm.parentElement.parentElement;
        let selFilter = document.getElementById('filter-ujian-remedial-admin');
        if (!selFilter) {
            let wrapCtrl = document.createElement('div');
            wrapCtrl.style.cssText = 'display:flex; align-items:center; gap:8px; flex-wrap:wrap;';
            wrapCtrl.innerHTML =
                '<select id="filter-ujian-remedial-admin" class="input-box" style="margin:0; padding:6px 10px; font-size:12px; font-weight:700; width:auto; min-width:170px;" onchange="window._filterUjianRemedialAdmin=this.value; window.renderRemedialTabAdmin();"></select>' +
                '<button type="button" class="aws-quick-btn is-primary" style="padding:6px 12px; font-size:11.5px;" onclick="window.exportExcelRemedialAdmin()">📊 Export</button>';
            hostBar.insertBefore(wrapCtrl, inpKkm.parentElement);
            selFilter = document.getElementById('filter-ujian-remedial-admin');
        }
        if (selFilter) {
            let curVal = window._filterUjianRemedialAdmin || "SEMUA";
            let optHtml = '<option value="SEMUA">📋 Semua Ujian (' + kolomUjian.length + ')</option>';
            kolomUjian.forEach(function(kol) {
                let s = (kol === curVal) ? ' selected' : '';
                optHtml += '<option value="' + kol.replace(/"/g, '&quot;') + '"' + s + '>📝 ' + kol + '</option>';
            });
            selFilter.innerHTML = optHtml;
            if (curVal !== "SEMUA" && kolomUjian.indexOf(curVal) === -1) {
                window._filterUjianRemedialAdmin = "SEMUA";
                selFilter.value = "SEMUA";
            }
        }
    }

    let filterUjian = window._filterUjianRemedialAdmin || "SEMUA";
    let totalItemSemua = 0;
    let grupSiswa = [];

    siswaArr.forEach(function(nama) {
        let itemsSiswa = [];
        kolomUjian.forEach(function(kol) {
            let rekapPaket = window.ambilObjekRekapPaket(kls, kol);
            let dataSiswa = window.ambilDataSiswaDiObjekRekap(rekapPaket, nama);
            if (dataSiswa && dataSiswa.nilaiAkhir !== undefined) {
                let n = parseFloat(dataSiswa.nilaiAkhir);
                if (!isNaN(n) && n < kkm) {
                    totalItemSemua++;
                    if (filterUjian === "SEMUA" || filterUjian === kol) {
                        itemsSiswa.push({ ujian: kol, nilai: n });
                    }
                }
            }
        });
        if (itemsSiswa.length > 0) {
            grupSiswa.push({ nama: nama, items: itemsSiswa });
        }
    });

    if (badge) {
        badge.innerText = String(totalItemSemua);
        badge.style.background = totalItemSemua > 0 ? "#e74c3c" : "#27ae60";
    }

    if (grupSiswa.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="padding:25px; color:#27ae60; font-weight:bold; background:#e8f8f5;">🎉 Luar biasa! Tidak ada siswa yang berada di bawah KKM (' + kkm + ') untuk filter ini.</td></tr>';
        return;
    }

    let html = '';
    grupSiswa.forEach(function(g, idx) {
        let safeKlsAttr = kls.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        let safeNamaAttr = g.nama.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        let skTag = !subKls ? window.ambilSubKelasSiswa(kls, g.nama) : "";
        let badgeSk = skTag ? ' <span style="background:#e0f2fe; color:#0369a1; padding:1px 6px; border-radius:8px; font-size:9.5px; font-weight:700;">' + skTag + '</span>' : '';

        let chipsHtml = g.items.map(function(it) {
            let safeUjianAttr = it.ujian.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
            let selisih = (kkm - it.nilai).toFixed(1);
            return '<div class="remed-inline-chip">' +
                '<span class="remed-chip-exam" title="' + it.ujian.replace(/"/g, '&quot;') + '">' + it.ujian + '</span>' +
                '<span class="remed-chip-score" title="Kurang ' + selisih + ' poin dari KKM ' + kkm + '">' + it.nilai.toFixed(1) + '</span>' +
                '<div class="remed-chip-actions">' +
                    '<button type="button" class="remed-mini-btn is-start" title="Mulai Sesi Ujian Remedial CBT" onclick="window.aktifkanUjianRemedial(\'' + safeKlsAttr + '\', \'' + safeUjianAttr + '\', \'' + safeNamaAttr + '\', ' + kkm + ')">🚀 Remedial</button>' +
                    '<button type="button" class="remed-mini-btn is-pass" title="Tandai Tuntas (Naikkan ke KKM ' + kkm + ')" onclick="window.tuntasRemedialSiswa(\'' + safeKlsAttr + '\', \'' + safeUjianAttr + '\', \'' + safeNamaAttr + '\', ' + kkm + ')">✅ Tuntas</button>' +
                '</div>' +
            '</div>';
        }).join('');

        html +=
        '<tr class="remed-compact-row">' +
            '<td style="text-align:center; font-weight:800; color:#b91c1c;">' + (idx + 1) + '</td>' +
            '<td style="text-align:left; font-weight:800; color:#0f172a;">' +
                '<div>' + g.nama + badgeSk + '</div>' +
                '<span class="remed-count-sub">' + g.items.length + ' evaluasi di bawah KKM ' + kkm + '</span>' +
            '</td>' +
            '<td style="text-align:left; padding:6px 8px !important;">' +
                '<div class="remed-chip-stack">' + chipsHtml + '</div>' +
            '</td>' +
            '<td style="text-align:center;">' +
                '<button type="button" class="remed-mini-btn is-note" onclick="window.catatanSiswaBuka(\'' + safeKlsAttr + '\', \'' + safeNamaAttr + '\')">📝 Catatan</button>' +
            '</td>' +
        '</tr>';
    });

    tbody.innerHTML = html;
};

window.exportExcelRemedialAdmin = function() {
    let kls = window.kelasAktifAdmin;
    let subKls = window.subKelasAktifAdmin || "";
    if (!kls) return alert("Pilih kelas terlebih dahulu!");
    let inpKkm = document.getElementById('input-kkm-remedial-admin');
    let kkm = (inpKkm && parseFloat(inpKkm.value)) ? parseFloat(inpKkm.value) : window.dapatkanKKMKelas(kls);
    let siswaArr = window.ambilSiswaAktifAdmin(kls, subKls);
    let kolomUjian = window.ambilKolomLedgerKelas(kls);
    let filterUjian = window._filterUjianRemedialAdmin || "SEMUA";
    let adaSub = !subKls && (window.ambilKonfigKelasGabungan(kls).subKelas.length > 0);

    let rows = [];
    let no = 1;
    siswaArr.forEach(function(nama) {
        kolomUjian.forEach(function(kol) {
            if (filterUjian !== "SEMUA" && filterUjian !== kol) return;
            let rekapPaket = window.ambilObjekRekapPaket(kls, kol);
            let dataSiswa = window.ambilDataSiswaDiObjekRekap(rekapPaket, nama);
            if (dataSiswa && dataSiswa.nilaiAkhir !== undefined) {
                let n = parseFloat(dataSiswa.nilaiAkhir);
                if (!isNaN(n) && n < kkm) {
                    if (adaSub) rows.push([no++, nama, window.ambilSubKelasSiswa(kls, nama) || "-", kol, n.toFixed(1), kkm, (kkm - n).toFixed(1)]);
                    else rows.push([no++, nama, kol, n.toFixed(1), kkm, (kkm - n).toFixed(1)]);
                }
            }
        });
    });

    if (rows.length === 0) return alert("Tidak ada data remedial untuk ditampilkan.");
    let labelExp = subKls || kls;
    window.bukaPreviewSpreadsheetUniversal({
        title: "Daftar Remedial Siswa – " + labelExp,
        subtitle: (subKls ? ("Kelas " + subKls + " (Kelompok " + kls + ")") : ("Kelas " + kls)) + " • KKM " + kkm,
        filenameBase: "Remedial_" + labelExp.replace(/\s+/g, "_"),
        headers: adaSub ? ["No", "Nama Siswa", "Kelas Asal", "Nama Evaluasi", "Nilai Awal", "KKM", "Kekurangan"] : ["No", "Nama Siswa", "Nama Evaluasi", "Nilai Awal", "KKM", "Kekurangan"],
        rows: rows
    });
};

window.updateModalRemedial = function() {
    let selKelas = document.getElementById('rem-select-kelas');
    let selPaket = document.getElementById('rem-select-paket');
    let kkmInput = document.getElementById('rem-input-kkm');
    if (!selKelas || !selPaket || !kkmInput) return;

    let info = window.parsePilihanKelasAdmin(selKelas.value);
    let kls = info.parentKls;
    if (!kls) {
        selPaket.innerHTML = '<option value="">-- Pilih Kelas Dahulu --</option>';
        window.renderDaftarRemedial();
        return;
    }

    kkmInput.value = window.dapatkanKKMKelas(kls);
    let kolomUjian = window.ambilKolomLedgerKelas(kls);
    let htmlOpt = '<option value="SEMUA">-- Semua Ujian di Kelas Ini --</option>';
    kolomUjian.forEach(function(k) { htmlOpt += '<option value="' + k + '">' + k + '</option>'; });

    selPaket.innerHTML = htmlOpt;
    window.renderDaftarRemedial();
};

window.renderDaftarRemedial = function() {
    let container = document.getElementById('rem-list-container');
    if (!container) return;

    let selKelas = document.getElementById('rem-select-kelas');
    let selPaket = document.getElementById('rem-select-paket');
    let inpKkm = document.getElementById('rem-input-kkm');

    let rawSel = (selKelas && selKelas.value) ? selKelas.value : window.ambilValueDropdownKelasAdmin();
    let info = window.parsePilihanKelasAdmin(rawSel);
    let kls = info.parentKls;
    let subKls = info.subKls;
    let pkt = (selPaket && selPaket.value) ? selPaket.value : "SEMUA";
    let kkm = (inpKkm && parseFloat(inpKkm.value)) ? parseFloat(inpKkm.value) : window.dapatkanKKMKelas(kls);

    if (!kls) {
        container.innerHTML = '<div style="text-align:center; padding:20px; color:#7f8c8d;">Pilih kelas terlebih dahulu.</div>';
        return;
    }

    let siswaArr = window.ambilSiswaAktifAdmin(kls, subKls);
    let kolomUjian = window.ambilKolomLedgerKelas(kls);

    let daftarRemed = [];
    siswaArr.forEach(function(nama) {
        kolomUjian.forEach(function(kol) {
            if (pkt !== "SEMUA" && pkt !== kol) return;
            let rekapPaket = window.ambilObjekRekapPaket(kls, kol);
            let dataSiswa = window.ambilDataSiswaDiObjekRekap(rekapPaket, nama);
            if (dataSiswa && dataSiswa.nilaiAkhir !== undefined) {
                let n = parseFloat(dataSiswa.nilaiAkhir);
                if (!isNaN(n) && n < kkm) daftarRemed.push({ nama: nama, ujian: kol, nilai: n });
            }
        });
    });

    if (daftarRemed.length === 0) {
        container.innerHTML = '<div style="text-align:center; padding:20px; color:#27ae60; border:1px dashed #27ae60; background:#e8f8f5; border-radius:8px; font-weight:bold;">🎉 Luar biasa! Tidak ada siswa yang perlu diremedial.</div>';
        return;
    }

    let htmlCards = '';
    daftarRemed.forEach(function(item) {
        let safeKlsAttr = kls.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        let safeNamaAttr = item.nama.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        let safeUjianAttr = item.ujian.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        let skTag = !subKls ? window.ambilSubKelasSiswa(kls, item.nama) : "";
        let badgeSk = skTag ? ' <span style="background:#e0f2fe; color:#0369a1; padding:1px 6px; border-radius:8px; font-size:10px; font-weight:700;">' + skTag + '</span>' : '';

        htmlCards +=
        '<div style="display:flex; justify-content:space-between; align-items:center; background:#fdf2f2; border:1px solid #fadbd8; border-left:4px solid #c0392b; padding:12px 15px; border-radius:8px;">' +
            '<div>' +
                '<div style="font-size:11px; color:#7f8c8d; margin-bottom:2px;"><span style="background:#34495e; color:white; padding:1px 5px; border-radius:3px;">' + item.ujian + '</span>' + badgeSk + '</div>' +
                '<div style="font-size:14px; font-weight:bold; color:#c0392b; margin-bottom:2px;">' + item.nama + '</div>' +
                '<div style="font-size:12px; color:#2c3e50;">Nilai Awal: <b style="color:#c0392b; font-size:14px;">' + item.nilai.toFixed(1) + '</b> &nbsp;|&nbsp; KKM: <b>' + kkm + '</b></div>' +
            '</div>' +
            '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
                '<button style="background:#0b3954; color:white; border:none; padding:6px 12px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;" title="Buka ruang ujian (Kontrol Ujian) khusus siswa ini agar bisa remedial" onclick="window.aktifkanUjianRemedial(\'' + safeKlsAttr + '\', \'' + safeUjianAttr + '\', \'' + safeNamaAttr + '\', ' + kkm + ')">🚀 Mulai Remedial</button>' +
                '<button style="background:#27ae60; color:white; border:none; padding:6px 12px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;" title="Luluskan paksa tanpa ujian ulang" onclick="window.tuntasRemedialSiswa(\'' + safeKlsAttr + '\', \'' + safeUjianAttr + '\', \'' + safeNamaAttr + '\', ' + kkm + ')">✅ Bypass KKM</button>' +
                '<button style="background:#f1c40f; color:#2c3e50; border:none; padding:6px 12px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;" onclick="window.catatanSiswaBuka(\'' + safeKlsAttr + '\', \'' + safeNamaAttr + '\')">📝 Catatan</button>' +
            '</div>' +
        '</div>';
    });

    container.innerHTML = htmlCards;
};

window.tuntasRemedialSiswa = function(kls, ujian, nama, nilaiKkm) {
    if (confirm('Tandai TUNTAS REMEDIAL untuk ' + nama + ' pada evaluasi "' + ujian + '"?\n\nNilai di Ledger akan otomatis dinaikkan menjadi KKM (' + nilaiKkm + ').')) {
        let safeKls = window.sanitasiKeyRekapFirebase(kls);
        let safeUjian = window.sanitasiKeyRekapFirebase(ujian);
        let safeNama = window.sanitasiKeyRekapFirebase(nama);

        if (!window.adminRekapNilaiData) window.adminRekapNilaiData = {};
        if (!window.adminRekapNilaiData[safeKls]) window.adminRekapNilaiData[safeKls] = {};
        if (!window.adminRekapNilaiData[safeKls][safeUjian]) window.adminRekapNilaiData[safeKls][safeUjian] = {};

        let rekapPaket = window.ambilObjekRekapPaket(kls, ujian);
        let existingObj = window.ambilDataSiswaDiObjekRekap(rekapPaket, nama);

        let record = existingObj || {
            namaAsli: nama,
            kelasAsli: kls,
            paketAsli: ujian,
            waktuKumpul: "Remedial Tuntas",
            pelanggaran: 0
        };
        record.nilaiAkhir = parseFloat(nilaiKkm);
        window.adminRekapNilaiData[safeKls][safeUjian][safeNama] = record;

        window.renderLedgerSiswa();
        window.renderRemedialTabAdmin();
        window.renderDaftarRemedial();
        if (typeof window.simpanRekapNilaiPenuhKeDB === "function") window.simpanRekapNilaiPenuhKeDB();
    }
};

window.aktifkanUjianRemedial = function(kls, paketTarget, nama, maxKkm) {
    if (typeof window.pastikanListenerBankUjianAktif === "function") {
        window.pastikanListenerBankUjianAktif();
    }

    let bankKeys = Object.keys(window.adminBankUjianData || {}).sort();
    if (bankKeys.length === 0) {
        return window.tampilkanCustomDialog("alert", "Belum ada paket Bank Soal di Manajer Ujian. Buat paket soal remedial terlebih dahulu atau gunakan tombol '✅ Tuntas'.", null, null);
    }

    let safeTarget = window.sanitasiKeyRekapFirebase(paketTarget);
    let defaultSoalKey = bankKeys.find(function(k) {
        return k === paketTarget || window.sanitasiKeyRekapFirebase(k).toLowerCase() === safeTarget.toLowerCase();
    }) || bankKeys[0];

    let oldM = document.getElementById("modal-setup-remedial-silang");
    if (oldM) oldM.remove();

    let escH = function(s) {
        return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    };

    let optSoalHtml = bankKeys.map(function(k) {
        let pkt = window.adminBankUjianData[k];
        let jml = (pkt && Array.isArray(pkt.soal)) ? pkt.soal.length : Object.keys((pkt && pkt.soal) || {}).length;
        let sel = (k === defaultSoalKey) ? " selected" : "";
        return '<option value="' + escH(k) + '"' + sel + '>' + escH(k) + ' (' + jml + ' Soal)</option>';
    }).join("");

    let kodeDefault = "REM" + Math.floor(1000 + Math.random() * 9000);
    let modal = document.createElement("div");
    modal.id = "modal-setup-remedial-silang";
    modal.className = "modal-overlay";
    modal.style.cssText = "display:flex; z-index:10000200;";

    let tutup = function() {
        modal.remove();
        if (typeof window.sinkronkanKunciScrollModal === "function") window.sinkronkanKunciScrollModal();
    };
    modal.onclick = function(e) { if (e.target === modal) tutup(); };

    modal.innerHTML =
        '<div class="modal-box" style="width:480px; max-width:94vw; border-radius:14px; overflow:hidden; box-shadow:0 18px 40px rgba(0,0,0,0.35);">' +
            '<div class="modal-header" style="background:linear-gradient(135deg,#991b1b,#dc2626); color:#ffffff; padding:14px 18px;">' +
                '<div>' +
                    '<h3 style="margin:0; font-size:15.5px;">🔥 Aktifkan Ujian Remedial</h3>' +
                    '<div style="font-size:11px; color:#fecaca; margin-top:2px;">Kelas ' + escH(kls) + ' • Target Nilai: ' + escH(paketTarget) + '</div>' +
                '</div>' +
                '<button type="button" id="btn-x-rem-silang" class="close-btn" style="color:#ffffff;">✕</button>' +
            '</div>' +
            '<div class="modal-body" style="padding:16px 18px; background:#f8fafc; display:flex; flex-direction:column; gap:11px;">' +
                '<div style="background:#fef2f2; border:1px solid #fecaca; border-radius:8px; padding:9px 11px; font-size:11.5px; color:#7f1d1d; line-height:1.45;">' +
                    '🎯 Nilai hasil remedial yang <b>tuntas (≥ KKM)</b> akan otomatis masuk menimpa nilai pada ujian <b>' + escH(paketTarget) + '</b> sebesar nilai KKM.' +
                '</div>' +

                '<div>' +
                    '<label style="font-size:11.5px; font-weight:800; color:#334155; display:block; margin-bottom:4px;">1. Paket Soal yang Dikerjakan Siswa (Bisa Pilih Paket Lain):</label>' +
                    '<select id="inp-rem-silang-soal" class="input-box" style="margin:0; font-weight:700; border:2px solid #dc2626;">' + optSoalHtml + '</select>' +
                '</div>' +

                '<div style="display:grid; grid-template-columns:1.2fr 0.8fr 0.8fr; gap:8px;">' +
                    '<div>' +
                        '<label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:4px;">2. Kode Akses:</label>' +
                        '<input type="text" id="inp-rem-silang-kode" class="input-box" value="' + kodeDefault + '" style="margin:0; font-weight:800; text-transform:uppercase; text-align:center;">' +
                    '</div>' +
                    '<div>' +
                        '<label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:4px;">3. Durasi (Mnt):</label>' +
                        '<input type="number" id="inp-rem-silang-durasi" class="input-box" value="90" min="5" style="margin:0; font-weight:800; text-align:center;">' +
                    '</div>' +
                    '<div>' +
                        '<label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:4px;">4. KKM:</label>' +
                        '<input type="number" id="inp-rem-silang-kkm" class="input-box" value="' + (Number(maxKkm) || 75) + '" min="1" max="100" style="margin:0; font-weight:800; text-align:center; color:#dc2626;">' +
                    '</div>' +
                '</div>' +

                '<div style="display:flex; justify-content:flex-end; gap:8px; margin-top:4px;">' +
                    '<button type="button" id="btn-batal-rem-silang" class="btn-action" style="background:#64748b; width:auto; padding:9px 16px; font-size:12px;">Batal</button>' +
                    '<button type="button" id="btn-ok-rem-silang" class="btn-action" style="background:#16a34a; width:auto; padding:9px 18px; font-size:12.5px; font-weight:800;">🚀 Aktifkan Remedial</button>' +
                '</div>' +
            '</div>' +
        '</div>';

    document.body.appendChild(modal);
    if (typeof window.sinkronkanKunciScrollModal === "function") window.sinkronkanKunciScrollModal();

    document.getElementById("btn-x-rem-silang").onclick = tutup;
    document.getElementById("btn-batal-rem-silang").onclick = tutup;
    document.getElementById("btn-ok-rem-silang").onclick = function() {
        let paketSoalDipilih = document.getElementById("inp-rem-silang-soal").value;
        let kodeUnik = (document.getElementById("inp-rem-silang-kode").value || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
        let durasi = parseInt(document.getElementById("inp-rem-silang-durasi").value, 10) || 90;
        let kkmFinal = parseFloat(document.getElementById("inp-rem-silang-kkm").value) || Number(maxKkm) || 75;

        if (!paketSoalDipilih) return alert("⚠️ Pilih paket soal remedial terlebih dahulu!");
        if (!kodeUnik) return alert("⚠️ Kode akses tidak boleh kosong!");
        if (window.adminUjianAktifData && window.adminUjianAktifData[kodeUnik]) {
            return alert("⚠️ Kode akses \"" + kodeUnik + "\" sudah dipakai ujian aktif lain. Ganti kode lainnya.");
        }

        if (!window.adminUjianAktifData) window.adminUjianAktifData = {};
        window.adminUjianAktifData[kodeUnik] = {
            paket: paketSoalDipilih,
            targetPaket: paketTarget,
            kelas: kls,
            durasi: durasi,
            waktuAktif: new Date().toISOString(),
            isRemedial: true,
            maxScore: kkmFinal
        };

        if (typeof window.simpanUjianAktifKeDB === "function") window.simpanUjianAktifKeDB();

        tutup();
        window.tutupModal('modal-remedial');
        window.tutupModal('modal-administrasi');
        window.bukaModal('modal-manajer-ujian');
        window.bukaTabManajerUjian('tab-ujian-kontrol');

        setTimeout(function() {
            let infoSilang = (paketSoalDipilih !== paketTarget)
                ? ("\n• Paket Soal Remedial: " + paketSoalDipilih + "\n• Nilai Tuntas Masuk ke: " + paketTarget + " (KKM " + kkmFinal + ")")
                : ("\n• Paket Ujian: " + paketTarget + " (KKM " + kkmFinal + ")");
            window.tampilkanCustomDialog("alert", "✅ Ujian Remedial BERHASIL DIAKTIFKAN!\n\n• Kode Ujian: " + kodeUnik + infoSilang + "\n\nBagikan kode ini kepada " + nama + " (atau siswa lain di kelas " + kls + " yang remedial).", null, null);
        }, 350);
    };
};

window.bukaModalRemedial = function() {
    let selRekapKls = document.getElementById("filter-rekap-kelas");
    let targetVal = (selRekapKls && selRekapKls.value) ? selRekapKls.value : window.ambilValueDropdownKelasAdmin();
    let selKelas = document.getElementById("rem-select-kelas");

    let htmlOpt = '<option value="">-- Pilih Kelas --</option>';
    Object.keys(window.adminData || {}).sort().forEach(function(k) {
        let cfgGab = window.ambilKonfigKelasGabungan(k);
        let subList = cfgGab.subKelas || [];
        let safeK = k.replace(/"/g, '&quot;');
        htmlOpt += '<option value="' + safeK + '"' + (k === targetVal ? ' selected' : '') + '>' + k + (subList.length > 0 ? (' (Gabungan ' + subList.length + ' Kelas)') : '') + '</option>';
        subList.forEach(function(sk) {
            let valSub = k + '::SUB::' + sk;
            htmlOpt += '<option value="' + valSub.replace(/"/g, '&quot;') + '"' + (valSub === targetVal ? ' selected' : '') + '>&nbsp;&nbsp;&nbsp;↳ ' + sk + ' (' + k + ')</option>';
        });
    });
    if (selKelas) selKelas.innerHTML = htmlOpt;

    window.updateModalRemedial();
    window.bukaModal("modal-remedial");
};

// =========================================================================
// 4. ABSENSI PERTEMUAN, CATATAN CHECKLIST SISWA, & AGENDA MENGAJAR
// =========================================================================
window.getTanggalHariIniAbsen = function() {
    let today = new Date();
    let dd = String(today.getDate()).padStart(2, '0');
    let mm = String(today.getMonth() + 1).padStart(2, '0');
    let yyyy = today.getFullYear();
    return dd + '/' + mm + '/' + yyyy;
};

window.pastikanDataAbsensiKelas = function(kls) {
    if (!kls) return null;
    if (!window.adminAbsensiData[kls]) {
        window.adminAbsensiData[kls] = { tgl: [window.getTanggalHariIniAbsen()], status: {}, catatan: {} };
    }
    if (!Array.isArray(window.adminAbsensiData[kls].tgl)) {
        window.adminAbsensiData[kls].tgl = window.adminAbsensiData[kls].tgl ? Object.values(window.adminAbsensiData[kls].tgl) : [];
    }
    if (window.adminAbsensiData[kls].tgl.length === 0) {
        window.adminAbsensiData[kls].tgl.push(window.getTanggalHariIniAbsen());
    }
    if (!window.adminAbsensiData[kls].status) window.adminAbsensiData[kls].status = {};
    if (!window.adminAbsensiData[kls].catatan) window.adminAbsensiData[kls].catatan = {};

    let jmlPertemuan = window.adminAbsensiData[kls].tgl.length;
    let siswaArr = window.adminData[kls] || [];
    siswaArr.forEach(function(nama) {
        if (!Array.isArray(window.adminAbsensiData[kls].status[nama])) {
            window.adminAbsensiData[kls].status[nama] = window.adminAbsensiData[kls].status[nama]
                ? Object.values(window.adminAbsensiData[kls].status[nama])
                : [];
        }
        while (window.adminAbsensiData[kls].status[nama].length < jmlPertemuan) {
            window.adminAbsensiData[kls].status[nama].push('-');
        }
        if (!Array.isArray(window.adminAbsensiData[kls].catatan[nama])) {
            window.adminAbsensiData[kls].catatan[nama] = window.adminAbsensiData[kls].catatan[nama]
                ? Object.values(window.adminAbsensiData[kls].catatan[nama])
                : [];
        }
    });

    return window.adminAbsensiData[kls];
};

window.tambahPertemuanAbsensi = function() {
    let kls = window.kelasAktifAdmin;
    if (!kls) return alert("Pilih kelas terlebih dahulu!");

    let absData = window.pastikanDataAbsensiKelas(kls);
    absData.tgl.push(window.getTanggalHariIniAbsen());

    let siswaArr = window.adminData[kls] || [];
    siswaArr.forEach(function(nama) {
        if (!Array.isArray(absData.status[nama])) {
            absData.status[nama] = new Array(absData.tgl.length - 1).fill('-');
        }
        absData.status[nama].push('-');
    });

    window.renderAbsensiAdmin();
    if (typeof window.simpanAbsensiKeDB === "function") window.simpanAbsensiKeDB();

    setTimeout(function() {
        let headTr = document.getElementById('head-absensi-pertemuan');
        let wrapScroll = headTr ? headTr.closest('div') : null;
        if (wrapScroll) {
            wrapScroll.scrollTo({ left: wrapScroll.scrollWidth, behavior: 'smooth' });
        }
    }, 60);
};

window.editTanggalAbsensi = function(pIndex) {
    let kls = window.kelasAktifAdmin;
    if (!kls || !window.adminAbsensiData[kls] || !window.adminAbsensiData[kls].tgl) return;

    let oldTgl = window.adminAbsensiData[kls].tgl[pIndex];

    window.tampilkanCustomDialog("prompt", "Ubah tanggal Pertemuan " + (pIndex + 1) + " (ketik HAPUS jika ingin menghapus kolom pertemuan ini):", oldTgl, function(newTgl) {
        if (newTgl === null) return;
        let bersih = newTgl.trim();
        if (bersih.toUpperCase() === "HAPUS") {
            window.hapusPertemuanAbsensi(pIndex);
            return;
        }
        if (bersih !== "") {
            window.adminAbsensiData[kls].tgl[pIndex] = bersih;
            window.renderAbsensiAdmin();
            if (typeof window.simpanAbsensiKeDB === "function") window.simpanAbsensiKeDB();
        }
    });
};

window.hapusPertemuanAbsensi = function(pIndex) {
    let kls = window.kelasAktifAdmin;
    if (!kls || !window.adminAbsensiData[kls] || !window.adminAbsensiData[kls].tgl) return;

    window.tampilkanCustomDialog("confirm", "Hapus kolom Pertemuan " + (pIndex + 1) + " (" + window.adminAbsensiData[kls].tgl[pIndex] + ")?", null, function(isYes) {
        if (!isYes) return;
        window.adminAbsensiData[kls].tgl.splice(pIndex, 1);
        let statusMap = window.adminAbsensiData[kls].status || {};
        Object.keys(statusMap).forEach(function(nama) {
            if (Array.isArray(statusMap[nama])) {
                statusMap[nama].splice(pIndex, 1);
            }
        });

        window.renderAbsensiAdmin();
        if (typeof window.simpanAbsensiKeDB === "function") window.simpanAbsensiKeDB();
    });
};

window.toggleStatusAbsensi = function(kls, nama, pIndex, el) {
    let absData = window.pastikanDataAbsensiKelas(kls);
    if (!absData || !absData.status[nama]) return;

    let statArr = ['-', 'H', 'S', 'I', 'A'];
    let current = absData.status[nama][pIndex] || '-';
    let nextIdx = (statArr.indexOf(current) + 1) % statArr.length;
    let nextStat = statArr[nextIdx];

    absData.status[nama][pIndex] = nextStat;

    let bgCol = nextStat === 'H' ? '#d5f5e3' : (nextStat === 'A' ? '#fadbd8' : (nextStat === 'S' ? '#fdebd0' : (nextStat === 'I' ? '#d6eaf8' : '#ffffff')));
    let txtCol = nextStat === 'H' ? '#1e8449' : (nextStat === 'A' ? '#c0392b' : (nextStat === 'S' ? '#d35400' : (nextStat === 'I' ? '#2980b9' : '#7f8c8d')));
    el.innerText = nextStat;
    el.style.background = bgCol;
    el.style.color = txtCol;

    let row = el.closest('tr');
    if (row) {
        let count = { H: 0, S: 0, I: 0, A: 0 };
        absData.status[nama].forEach(function(v) {
            if (count[v] !== undefined) count[v]++;
        });
        let cEls = row.querySelectorAll('.rekap-H, .rekap-S, .rekap-I, .rekap-A');
        if (cEls.length === 4) {
            cEls[0].innerText = count.H;
            cEls[1].innerText = count.S;
            cEls[2].innerText = count.I;
            cEls[3].innerText = count.A;
        }
    }

    clearTimeout(window.absenSaveTimer);
    window.absenSaveTimer = setTimeout(function() {
        if (typeof window.simpanAbsensiKeDB === "function") window.simpanAbsensiKeDB();
    }, 600);
};

window.setSemuaHadirAbsensi = function(pIndex) {
    let kls = window.kelasAktifAdmin;
    let subKls = window.subKelasAktifAdmin || "";
    if (!kls || !window.adminAbsensiData[kls] || !window.adminAbsensiData[kls].tgl) return;

    let tgl = window.adminAbsensiData[kls].tgl[pIndex];
    let siswaArr = window.ambilSiswaAktifAdmin(kls, subKls);
    if (siswaArr.length === 0) return;

    let labelTarget = subKls ? ("SEMUA SISWA " + subKls) : "SEMUA SISWA";
    window.tampilkanCustomDialog("confirm", "Set status 'Hadir (H)' untuk " + labelTarget + " pada Pertemuan " + (pIndex + 1) + " (" + tgl + ")?", null, function(isYes) {
        if (!isYes) return;
        let absData = window.pastikanDataAbsensiKelas(kls);
        siswaArr.forEach(function(nama) {
            absData.status[nama][pIndex] = "H";
        });
        window.renderAbsensiAdmin();
        if (typeof window.simpanAbsensiKeDB === "function") window.simpanAbsensiKeDB();
    });
};

window.pastikanModalCatatanSiswaAda = function() {
    if (document.getElementById('modal-catatan-siswa')) return;

    let modalEl = document.createElement('div');
    modalEl.id = 'modal-catatan-siswa';
    modalEl.className = 'modal-overlay';
    modalEl.onclick = function(e) {
        if (e.target === modalEl) window.tutupModal('modal-catatan-siswa');
    };

    modalEl.innerHTML =
        '<div class="modal-box" style="width: 460px; max-width: 94vw; max-height: 85vh; display: flex; flex-direction: column;">' +
            '<div class="modal-header" style="background:#fef9e7; border-bottom:1px solid #f9e79f; padding:14px 20px;">' +
                '<div>' +
                    '<h3 style="color:#d35400; margin:0; font-size:16px;">📝 Catatan Siswa</h3>' +
                    '<div id="subtitle-catatan-siswa" style="font-size:12px; color:#7f8c8d; font-weight:bold; margin-top:2px;"></div>' +
                '</div>' +
                '<button class="close-btn" onclick="window.tutupModal(\'modal-catatan-siswa\')">✕</button>' +
            '</div>' +
            '<div class="modal-body" style="padding:18px; display:flex; flex-direction:column; gap:12px; flex:1; overflow-y:auto;">' +
                '<div style="display:flex; gap:8px;">' +
                    '<input type="text" id="input-catatan-siswa-baru" class="input-box" placeholder="Tulis catatan baru lalu tekan Enter..." style="margin:0; flex:1;" onkeydown="if(event.key===\'Enter\'){event.preventDefault(); window.tambahItemCatatanSiswa();}">' +
                    '<button class="btn-action" style="background:#f39c12; width:auto; padding:8px 16px; white-space:nowrap;" onclick="window.tambahItemCatatanSiswa()">+ Tambah</button>' +
                '</div>' +
                '<div id="list-catatan-siswa-container" style="display:flex; flex-direction:column; gap:8px; margin-top:4px;"></div>' +
            '</div>' +
        '</div>';

    document.body.appendChild(modalEl);
};

window.catatanSiswaBuka = function(kls, nama) {
    window.pastikanModalCatatanSiswaAda();
    window.pastikanDataAbsensiKelas(kls);
    window.targetCatatanSiswa = { kls: kls, nama: nama };

    let subEl = document.getElementById('subtitle-catatan-siswa');
    if (subEl) subEl.innerText = nama + " (" + kls + ")";

    let inp = document.getElementById('input-catatan-siswa-baru');
    if (inp) inp.value = "";

    window.renderListCatatanSiswa();
    window.bukaModal('modal-catatan-siswa');
    setTimeout(function() { if (inp) inp.focus(); }, 120);
};

window.renderListCatatanSiswa = function() {
    let container = document.getElementById('list-catatan-siswa-container');
    if (!container) return;

    let kls = window.targetCatatanSiswa.kls;
    let nama = window.targetCatatanSiswa.nama;
    if (!kls || !nama) return;

    let absData = window.pastikanDataAbsensiKelas(kls);
    let listCatatan = (absData.catatan && absData.catatan[nama]) ? absData.catatan[nama] : [];

    if (listCatatan.length === 0) {
        container.innerHTML = '<div style="text-align:center; padding:25px 15px; color:#95a5a6; font-size:12px; background:#f8f9fa; border:1px dashed #dcdde1; border-radius:8px;">Belum ada catatan untuk siswa ini.</div>';
        return;
    }

    let html = '';
    listCatatan.forEach(function(item, idx) {
        let isDone = Boolean(item.done);
        let textStyle = isDone ? 'text-decoration: line-through; color: #95a5a6;' : 'text-decoration: none; color: #2c3e50;';
        let bgStyle = isDone ? '#f8f9fa' : '#ffffff';
        let borderStyle = isDone ? '#e1e8ed' : '#f9e79f';
        let safeText = String(item.teks || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');

        html +=
            '<div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 12px; background:' + bgStyle + '; border:1px solid ' + borderStyle + '; border-left:4px solid ' + (isDone ? '#95a5a6' : '#f1c40f') + '; border-radius:6px; transition:0.2s;">' +
                '<label style="display:flex; align-items:center; gap:10px; flex:1; cursor:pointer; font-size:13px; font-weight:600; word-break:break-word;">' +
                    '<input type="checkbox" ' + (isDone ? 'checked' : '') + ' style="width:17px; height:17px; cursor:pointer; accent-color:#27ae60; flex-shrink:0;" onchange="window.toggleCentangCatatanSiswa(' + idx + ')">' +
                    '<span style="' + textStyle + ' transition:0.15s;">' + safeText + '</span>' +
                '</label>' +
                '<button type="button" style="background:#fadbd8; color:#c0392b; border:none; border-radius:6px; width:28px; height:28px; cursor:pointer; font-size:12px; font-weight:bold; flex-shrink:0; display:flex; align-items:center; justify-content:center;" title="Hapus Catatan" onclick="window.hapusItemCatatanSiswa(' + idx + ')">🗑️</button>' +
            '</div>';
    });

    container.innerHTML = html;
};

window.tambahItemCatatanSiswa = function() {
    let inp = document.getElementById('input-catatan-siswa-baru');
    if (!inp) return;
    let teks = inp.value.trim();
    if (!teks) return;

    let kls = window.targetCatatanSiswa.kls;
    let nama = window.targetCatatanSiswa.nama;
    if (!kls || !nama) return;

    let absData = window.pastikanDataAbsensiKelas(kls);
    absData.catatan[nama].push({
        teks: teks,
        done: false,
        waktu: new Date().toISOString()
    });

    inp.value = "";
    window.renderListCatatanSiswa();
    window.renderAbsensiAdmin();
    if (typeof window.simpanAbsensiKeDB === "function") window.simpanAbsensiKeDB();
};

window.toggleCentangCatatanSiswa = function(idx) {
    let kls = window.targetCatatanSiswa.kls;
    let nama = window.targetCatatanSiswa.nama;
    if (!kls || !nama) return;

    let absData = window.pastikanDataAbsensiKelas(kls);
    if (!absData.catatan[nama] || !absData.catatan[nama][idx]) return;

    absData.catatan[nama][idx].done = !absData.catatan[nama][idx].done;
    window.renderListCatatanSiswa();
    window.renderAbsensiAdmin();
    if (typeof window.simpanAbsensiKeDB === "function") window.simpanAbsensiKeDB();
};

window.hapusItemCatatanSiswa = function(idx) {
    let kls = window.targetCatatanSiswa.kls;
    let nama = window.targetCatatanSiswa.nama;
    if (!kls || !nama) return;

    let absData = window.pastikanDataAbsensiKelas(kls);
    if (!absData.catatan[nama] || !absData.catatan[nama][idx]) return;

    absData.catatan[nama].splice(idx, 1);
    window.renderListCatatanSiswa();
    window.renderAbsensiAdmin();
    if (typeof window.simpanAbsensiKeDB === "function") window.simpanAbsensiKeDB();
};

window.renderAbsensiAdmin = function() {
    let tbody = document.getElementById('body-absensi-siswa');
    let thead = document.getElementById('head-absensi-pertemuan');
    let selKelas = document.getElementById('admin-select-kelas');

    if (!tbody || !thead || !selKelas) return;

    let tableEl = thead.closest('table');
    let scrollWrap = tableEl ? tableEl.parentElement : null;
    if (scrollWrap) {
        scrollWrap.style.overflowX = 'auto';
        scrollWrap.style.maxWidth = '100%';
        scrollWrap.style.webkitOverflowScrolling = 'touch';
    }
    if (tableEl) {
        tableEl.style.width = 'max-content';
        tableEl.style.minWidth = '100%';
        tableEl.style.borderCollapse = 'separate';
        tableEl.style.borderSpacing = '0';
    }

    let kls = window.kelasAktifAdmin;
    let subKls = window.subKelasAktifAdmin || "";
    let valDropdown = window.ambilValueDropdownKelasAdmin();
    if (valDropdown && selKelas.value !== valDropdown) selKelas.value = valDropdown;

    let baseHeadHTML =
        '<th style="width:42px; min-width:42px; background:#2c3e50; color:white; text-align:center; position:sticky; left:0; z-index:6; border-right:1px solid #3e5871;">No</th>' +
        '<th style="text-align:left; background:#2c3e50; color:white; min-width:260px; position:sticky; left:42px; z-index:6; border-right:2px solid #bdc3c7;">Nama Siswa</th>';

    let endHeadHTML =
        '<th style="background:#27ae60; color:white; width:45px; min-width:45px; text-align:center;">H</th>' +
        '<th style="background:#f39c12; color:white; width:45px; min-width:45px; text-align:center;">S</th>' +
        '<th style="background:#2980b9; color:white; width:45px; min-width:45px; text-align:center;">I</th>' +
        '<th style="background:#c0392b; color:white; width:45px; min-width:45px; text-align:center;">A</th>';

    if (!kls) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:18px; color:#7f8c8d;">Pilih kelas terlebih dahulu.</td></tr>';
        thead.innerHTML = baseHeadHTML + endHeadHTML;
        document.getElementById('label-absensi-kelas').innerHTML = '<span style="color:#e74c3c;">Belum Dipilih</span>';
        return;
    }

    let labelTampil = subKls ? (subKls + ' (Kelompok ' + kls + ')') : kls;
    document.getElementById('label-absensi-kelas').innerHTML = '<span style="color:#2980b9;">' + labelTampil + '</span>';

    let siswaArr = window.ambilSiswaAktifAdmin(kls, subKls);
    if (siswaArr.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:18px; color:#e67e22;">Belum ada siswa untuk tampilan kelas ini. Silakan atur di tab Input Data Siswa &amp; Kelas.</td></tr>';
        thead.innerHTML = baseHeadHTML + endHeadHTML;
        return;
    }

    let absData = window.pastikanDataAbsensiKelas(kls);
    let arrTgl = absData.tgl || [];

    let safeKlsHead = kls.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
    let htmlHead = baseHeadHTML;
    arrTgl.forEach(function(t, pIndex) {
        let safeTglHead = String(t || '').replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        let sudahAgenda = window.cariIndeksAgendaPadaTanggal(kls, t, subKls) >= 0;
        let clsAgenda = sudahAgenda ? 'is-agenda-done' : 'is-agenda-miss';
        let tipAgenda = sudahAgenda
            ? 'Agenda tanggal ' + t + ' sudah diisi — Klik untuk buka & edit'
            : 'Belum ada Agenda pada tanggal ' + t + ' — Klik untuk buat sekarang';

        htmlHead +=
            '<th class="abs-date-col-th" onclick="window.editTanggalAbsensi(' + pIndex + ')" oncontextmenu="event.preventDefault(); window.hapusPertemuanAbsensi(' + pIndex + ');" title="Klik tanggal untuk edit | Klik kanan untuk hapus">' +
                '<div class="abs-th-stack">' +
                    '<div class="abs-th-date-lbl">' + window.formatTanggalRingkasAbsen(t) + '</div>' +
                    '<div class="abs-th-btn-row">' +
                        '<button type="button" class="abs-th-ico-btn is-hadir-all" onclick="event.stopPropagation(); window.setSemuaHadirAbsensi(' + pIndex + ')" title="Tandai Hadir (H) Semua Siswa">✓</button>' +
                        '<button type="button" class="abs-th-ico-btn ' + clsAgenda + '" onclick="event.stopPropagation(); window.bukaAgendaDariTanggalAbsensi(\'' + safeKlsHead + '\', \'' + safeTglHead + '\')" title="' + tipAgenda + '">📋</button>' +
                    '</div>' +
                '</div>' +
            '</th>';
    });
    htmlHead += endHeadHTML;
    thead.innerHTML = htmlHead;

    let htmlBody = '';
    siswaArr.forEach(function(nama, idx) {
        let count = { H: 0, S: 0, I: 0, A: 0 };
        let cellsTgl = '';
        let safeNamaAttr = nama.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        let safeKlsAttr = kls.replace(/\\/g, "\\\\").replace(/'/g, "\\'");

        arrTgl.forEach(function(t, pIndex) {
            let statArray = absData.status[nama] || [];
            let val = statArray[pIndex] || '-';
            if (val === 'H') count.H++;
            else if (val === 'S') count.S++;
            else if (val === 'I') count.I++;
            else if (val === 'A') count.A++;

            let bgCol = val === 'H' ? '#d5f5e3' : (val === 'A' ? '#fadbd8' : (val === 'S' ? '#fdebd0' : (val === 'I' ? '#d6eaf8' : '#ffffff')));
            let txtCol = val === 'H' ? '#1e8449' : (val === 'A' ? '#c0392b' : (val === 'S' ? '#d35400' : (val === 'I' ? '#2980b9' : '#7f8c8d')));

            cellsTgl += '<td style="background:' + bgCol + '; color:' + txtCol + '; font-weight:bold; cursor:pointer; font-size:13px; transition:0.15s; text-align:center; min-width:86px; user-select:none;" onclick="window.toggleStatusAbsensi(\'' + safeKlsAttr + '\', \'' + safeNamaAttr + '\', ' + pIndex + ', this)">' + val + '</td>';
        });

        let catatanArr = (absData.catatan && absData.catatan[nama]) ? absData.catatan[nama] : [];
        let totalCatatan = catatanArr.length;
        let belumSelesai = catatanArr.filter(function(c) { return !c.done; }).length;
        let badgeCatatan = '';
        if (totalCatatan > 0) {
            let badgeBg = belumSelesai > 0 ? '#e74c3c' : '#27ae60';
            let badgeTxt = belumSelesai > 0 ? belumSelesai : '✓';
            badgeCatatan = ' <span style="background:' + badgeBg + '; color:white; padding:1px 5px; border-radius:10px; font-size:9px; margin-left:3px;">' + badgeTxt + '</span>';
        }

        let skTag = !subKls ? window.ambilSubKelasSiswa(kls, nama) : "";
        let badgeSk = skTag ? ' <span style="background:#e0f2fe; color:#0369a1; padding:1px 6px; border-radius:8px; font-size:9.5px; font-weight:700; margin-left:4px;">' + skTag + '</span>' : '';
        let rowBg = (idx % 2 === 1) ? '#f8f9fa' : '#ffffff';

        htmlBody +=
            '<tr>' +
                '<td style="color:#7f8c8d; font-weight:bold; text-align:center; background:' + rowBg + '; position:sticky; left:0; z-index:4;">' + (idx + 1) + '</td>' +
                '<td style="text-align:left; font-weight:bold; color:#2c3e50; background:' + rowBg + '; position:sticky; left:42px; z-index:4; border-right:2px solid #e1e8ed; min-width:260px;">' +
                    '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; width:100%;">' +
                        '<span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + nama + badgeSk + '</span>' +
                        '<button type="button" style="background:#f1c40f; color:#2c3e50; border:none; padding:4px 10px; border-radius:5px; font-size:11px; font-weight:bold; cursor:pointer; flex-shrink:0; display:inline-flex; align-items:center; gap:4px; box-shadow:0 1px 3px rgba(0,0,0,0.12);" onclick="window.catatanSiswaBuka(\'' + safeKlsAttr + '\', \'' + safeNamaAttr + '\')">📝 Catatan' + badgeCatatan + '</button>' +
                    '</div>' +
                '</td>' +
                cellsTgl +
                '<td class="rekap-H" style="text-align:center; font-weight:bold; color:#27ae60;">' + count.H + '</td>' +
                '<td class="rekap-S" style="text-align:center; font-weight:bold; color:#f39c12;">' + count.S + '</td>' +
                '<td class="rekap-I" style="text-align:center; font-weight:bold; color:#2980b9;">' + count.I + '</td>' +
                '<td class="rekap-A" style="text-align:center; font-weight:bold; color:#c0392b;">' + count.A + '</td>' +
            '</tr>';
    });

    tbody.innerHTML = htmlBody;
};

window.renderAgendaAdmin = function() {
    let label = document.getElementById('label-agenda-kelas');
    let tbody = document.getElementById('body-agenda-mengajar');
    if (!label || !tbody) return;

    let kls = window.kelasAktifAdmin;
    let subKls = window.subKelasAktifAdmin || "";

    if (!kls) {
        label.innerText = "Belum Dipilih"; label.style.color = "#e74c3c";
        tbody.innerHTML = "<tr><td colspan='7' style='text-align:center; color:#7f8c8d; font-weight:bold; padding:20px;'>Pilih kelas terlebih dahulu.</td></tr>";
        return;
    }

    label.innerText = subKls ? (subKls + " (Kelompok " + kls + ")") : kls;
    label.style.color = "#2980b9";
    if (!window.adminAgendaData[kls]) window.adminAgendaData[kls] = [];

    let totalAgendaSemua = 0;
    Object.values(window.adminAgendaData).forEach(function(arr) { totalAgendaSemua += (arr || []).length; });
    let infoAgenda = document.getElementById('admin-info-total-agenda');
    if (infoAgenda) infoAgenda.innerText = totalAgendaSemua;

    let agendaList = [];
    window.adminAgendaData[kls].forEach(function(item, origIdx) {
        if (!item) return;
        let skItem = item.subKelas || "";
        if (!subKls || !skItem || skItem === subKls) {
            agendaList.push({ item: item, origIdx: origIdx });
        }
    });

    if (agendaList.length === 0) {
        tbody.innerHTML = "<tr><td colspan='7' style='text-align:center; color:#7f8c8d; padding:20px;'>Belum ada catatan agenda untuk " + (subKls || "kelas ini") + ".</td></tr>";
        return;
    }

    let adaSub = window.ambilKonfigKelasGabungan(kls).subKelas.length > 0;
    let bHTML = '';
    agendaList.forEach(function(entry, idx) {
        let item = entry.item;
        let badgeSub = (adaSub && !subKls)
            ? ('<div style="margin-top:2px;"><span style="background:' + (item.subKelas ? '#e0f2fe' : '#f1f5f9') + '; color:' + (item.subKelas ? '#0369a1' : '#475569') + '; font-size:10px; font-weight:800; padding:1px 6px; border-radius:8px;">' + (item.subKelas ? ('🏫 ' + item.subKelas) : '📚 Gabungan') + '</span></div>')
            : '';

        bHTML += '<tr>' +
            '<td style="text-align:center; font-weight:bold; color:#7f8c8d;">' + (idx + 1) + '</td>' +
            '<td style="font-weight:600;">' + item.tgl + badgeSub + '</td>' +
            '<td style="text-align:center; font-weight:bold;">' + item.jp + '</td>' +
            '<td>' + item.materi + '</td>' +
            '<td>' + item.ket + '</td>' +
            '<td style="color:#16a085; font-weight:600;">' + item.rencana + '</td>' +
            '<td style="text-align:center;"><button style="background:none; color:#c0392b; border:none; cursor:pointer; font-size:14px;" onclick="hapusAgendaAdmin(' + entry.origIdx + ')" title="Hapus Jurnal">🗑️</button></td>' +
        '</tr>';
    });
    tbody.innerHTML = bHTML;
};

window.normalisasiTanggalISOAbsen = function(rawStr) {
    let s = String(rawStr || '').trim();
    if (!s) return '';

    let pDash = s.split('-');
    if (pDash.length === 3 && pDash[0].length === 4) {
        return pDash[0] + '-' + String(pDash[1]).padStart(2, '0') + '-' + String(pDash[2]).padStart(2, '0');
    }

    let pSlash = s.indexOf('/') !== -1 ? s.split('/') : pDash;
    if (pSlash.length === 3 && pSlash[2].length === 4) {
        return pSlash[2] + '-' + String(pSlash[1]).padStart(2, '0') + '-' + String(pSlash[0]).padStart(2, '0');
    }

    let blnMap = {
        jan: '01', feb: '02', mar: '03', apr: '04', mei: '05', may: '05',
        jun: '06', jul: '07', agu: '08', aug: '08', sep: '09', okt: '10', oct: '10', nov: '11', des: '12', dec: '12'
    };
    let parts = s.toLowerCase().split(/\s+/);
    if (parts.length >= 3) {
        let dNum = parseInt(parts[0], 10);
        let mKey = parts[1].substring(0, 3);
        let yNum = parseInt(parts[2], 10);
        if (!isNaN(dNum) && blnMap[mKey] && !isNaN(yNum)) {
            return String(yNum) + '-' + blnMap[mKey] + '-' + String(dNum).padStart(2, '0');
        }
    }
    return s.toLowerCase();
};

window.formatTanggalRingkasAbsen = function(rawStr) {
    let iso = window.normalisasiTanggalISOAbsen(rawStr);
    let parts = iso.split('-');
    if (parts.length === 3 && parts[0].length === 4) {
        let bln = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        let mIdx = parseInt(parts[1], 10) - 1;
        return parseInt(parts[2], 10) + ' ' + (bln[mIdx] || parts[1]) + ' ' + parts[0].slice(-2);
    }
    return String(rawStr || '-');
};

window.cariIndeksAgendaPadaTanggal = function(kls, rawTgl, subKlsOpt) {
    if (!kls || !rawTgl) return -1;
    let targetIso = window.normalisasiTanggalISOAbsen(rawTgl);
    if (!targetIso) return -1;
    let subKls = (subKlsOpt !== undefined) ? subKlsOpt : (window.subKelasAktifAdmin || "");
    let arr = (window.adminAgendaData && Array.isArray(window.adminAgendaData[kls])) ? window.adminAgendaData[kls] : [];
    for (let i = 0; i < arr.length; i++) {
        let item = arr[i];
        if (!item) continue;
        if (subKls && item.subKelas && item.subKelas !== subKls) continue;
        let itemIso = window.normalisasiTanggalISOAbsen(item.tgl || item.tanggal);
        if (itemIso === targetIso) return i;
    }
    return -1;
};

window.bukaAgendaDariTanggalAbsensi = function(kls, rawTgl) {
    if (!kls) return;
    window.kelasAktifAdmin = kls;
    let subKls = window.subKelasAktifAdmin || "";
    let btnTabAgenda = document.querySelector('#aws-admin-subtabs .tab-admin-btn[onclick*="tab-agenda"]') ||
                       document.querySelector('.tab-admin-btn[onclick*="tab-agenda"]');
    window.bukaTabAdmin('tab-agenda', btnTabAgenda);
    window.renderAgendaAdmin();

    let isoTgl = window.normalisasiTanggalISOAbsen(rawTgl);
    let idxAgenda = window.cariIndeksAgendaPadaTanggal(kls, rawTgl, subKls);

    setTimeout(function() {
        if (idxAgenda >= 0) {
            let tbodyAg = document.getElementById('body-agenda-mengajar');
            let targetRow = tbodyAg && tbodyAg.rows ? tbodyAg.rows[0] : null;
            if (tbodyAg && tbodyAg.rows) {
                let targetIso = window.normalisasiTanggalISOAbsen(rawTgl);
                for (let r = 0; r < tbodyAg.rows.length; r++) {
                    let rowTxt = (tbodyAg.rows[r].cells[1] && tbodyAg.rows[r].cells[1].innerText) ? tbodyAg.rows[r].cells[1].innerText.split('\n')[0].trim() : '';
                    if (window.normalisasiTanggalISOAbsen(rowTxt) === targetIso) {
                        targetRow = tbodyAg.rows[r];
                        break;
                    }
                }
            }
            if (targetRow) {
                targetRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
                targetRow.classList.add('agenda-row-flash');
                setTimeout(function() { targetRow.classList.remove('agenda-row-flash'); }, 2400);
            }
        } else {
            let inpTgl = document.getElementById('agenda-tanggal');
            let inpMat = document.getElementById('agenda-materi');
            if (inpTgl && isoTgl.length === 10 && isoTgl.indexOf('-') === 4) {
                inpTgl.value = isoTgl;
            }
            if (inpMat) {
                inpMat.scrollIntoView({ behavior: 'smooth', block: 'center' });
                inpMat.focus();
            }
            let toast = document.createElement('div');
            toast.innerText = '📋 Agenda tanggal ' + rawTgl + ' belum dibuat — tanggal sudah diisi otomatis!';
            toast.style.cssText = "position:fixed; top:20px; left:50%; transform:translateX(-50%); background:#060608; color:#00E1FF; border:1.5px solid #00E1FF; padding:9px 18px; border-radius:24px; font-family:'Poppins',sans-serif; font-size:12px; font-weight:700; z-index:9999999;";
            document.body.appendChild(toast);
            setTimeout(function() { toast.remove(); }, 2500);
        }
    }, 120);
};

window.tambahAgendaAdmin = function() {
    if (!window.kelasAktifAdmin) return alert("Pilih kelas di sebelah kiri terlebih dahulu!");
    let tgl = document.getElementById('agenda-tanggal').value;
    let jp = document.getElementById('agenda-jp').value;
    let materi = document.getElementById('agenda-materi').value.trim();
    let ket = document.getElementById('agenda-keterangan').value.trim();
    let rencana = document.getElementById('agenda-rencana').value.trim();

    if (!tgl || !jp || !materi) return alert("Tanggal, JP, dan Materi wajib diisi!");

    if (!window.adminAgendaData[window.kelasAktifAdmin]) window.adminAgendaData[window.kelasAktifAdmin] = [];

    let itemBaru = {
        tgl: tgl, jp: jp, materi: materi, ket: ket, rencana: rencana
    };
    if (window.subKelasAktifAdmin) {
        itemBaru.subKelas = window.subKelasAktifAdmin;
    }
    window.adminAgendaData[window.kelasAktifAdmin].push(itemBaru);

    document.getElementById('agenda-materi').value = "";
    document.getElementById('agenda-keterangan').value = "";
    document.getElementById('agenda-rencana').value = "";

    window.renderAgendaAdmin();
    window.renderAbsensiAdmin();
    if (typeof window.simpanAgendaKeDB === "function") window.simpanAgendaKeDB();
};

window.hapusAgendaAdmin = function(idx) {
    if (confirm("Hapus catatan agenda ini?")) {
        window.adminAgendaData[window.kelasAktifAdmin].splice(idx, 1);
        window.renderAgendaAdmin();
        window.renderAbsensiAdmin();
        if (typeof window.simpanAgendaKeDB === "function") window.simpanAgendaKeDB();
    }
};

window.exportExcelAbsensi = function() {
    let kls = window.kelasAktifAdmin;
    let subKls = window.subKelasAktifAdmin || "";
    let siswaArr = window.ambilSiswaAktifAdmin(kls, subKls);
    if (!kls || siswaArr.length === 0) {
        return alert("Pilih kelas yang memiliki data absensi terlebih dahulu!");
    }

    let absData = window.adminAbsensiData[kls] || { tgl: [], status: {} };
    let adaSub = !subKls && (window.ambilKonfigKelasGabungan(kls).subKelas.length > 0);

    let headers = adaSub ? ["No", "Nama Siswa", "Kelas Asal"] : ["No", "Nama Siswa"];
    (absData.tgl || []).forEach(function(t) { headers.push(t); });
    headers.push("H", "S", "I", "A");

    let rows = siswaArr.map(function(s, idx) {
        let row = adaSub ? [idx + 1, s, window.ambilSubKelasSiswa(kls, s) || "-"] : [idx + 1, s];
        let rekap = { 'H': 0, 'S': 0, 'I': 0, 'A': 0 };
        (absData.tgl || []).forEach(function(t, i) {
            let stat = (absData.status[s] && absData.status[s][i]) ? absData.status[s][i] : '-';
            if (rekap[stat] !== undefined) rekap[stat]++;
            row.push(stat);
        });
        row.push(rekap['H'], rekap['S'], rekap['I'], rekap['A']);
        return row;
    });

    let labelExp = subKls || kls;
    window.bukaPreviewSpreadsheetUniversal({
        title: "Absensi Kelas – " + labelExp,
        subtitle: (subKls ? ("Kelas " + subKls + " (Kelompok " + kls + ")") : ("Kelas " + kls)) + " • " + (absData.tgl || []).length + " Pertemuan",
        filenameBase: "Absensi_Kelas_" + labelExp.replace(/\s+/g, "_"),
        headers: headers,
        rows: rows
    });
};

window.exportExcelAgenda = function() {
    let kls = window.kelasAktifAdmin;
    let subKls = window.subKelasAktifAdmin || "";
    if (!kls || !window.adminAgendaData[kls] || window.adminAgendaData[kls].length === 0) {
        return alert("Pilih kelas yang memiliki catatan agenda terlebih dahulu!");
    }

    let agendaArr = window.adminAgendaData[kls].filter(function(item) {
        if (!item) return false;
        return !subKls || !item.subKelas || item.subKelas === subKls;
    });
    if (agendaArr.length === 0) {
        return alert("Belum ada catatan agenda untuk " + (subKls || kls) + "!");
    }

    let adaSub = !subKls && (window.ambilKonfigKelasGabungan(kls).subKelas.length > 0);
    let headers = adaSub
        ? ["No", "Sub-Kelas", "Tanggal", "JP", "Materi Pembelajaran", "Keterangan", "Rencana Berikutnya"]
        : ["No", "Tanggal", "JP", "Materi Pembelajaran", "Keterangan", "Rencana Berikutnya"];

    let rows = agendaArr.map(function(item, idx) {
        return adaSub
            ? [idx + 1, item.subKelas || "Gabungan", item.tgl || "-", item.jp || "-", item.materi || "-", item.ket || "-", item.rencana || "-"]
            : [idx + 1, item.tgl || "-", item.jp || "-", item.materi || "-", item.ket || "-", item.rencana || "-"];
    });

    let labelExp = subKls || kls;
    window.bukaPreviewSpreadsheetUniversal({
        title: "Agenda Mengajar – " + labelExp,
        subtitle: subKls ? ("Kelas " + subKls + " (Kelompok " + kls + ")") : ("Kelas " + kls),
        filenameBase: "Agenda_Mengajar_" + labelExp.replace(/\s+/g, "_"),
        headers: headers,
        rows: rows
    });
};

// =========================================================================
// 5. OBSERVER MODAL ADMINISTRASI GURU
// =========================================================================
document.addEventListener("DOMContentLoaded", function() {
    let modalAdm = document.getElementById('modal-administrasi');
    if (modalAdm) {
        let obsAdm = new MutationObserver(function(mutations) {
            mutations.forEach(function(m) {
                if (m.target.id === 'modal-administrasi' && m.target.style.display === 'flex') {
                    window.renderAdminData();
                    window.renderAbsensiAdmin();
                    window.renderAgendaAdmin();
                    if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
                    if (typeof window.renderRemedialTabAdmin === "function") window.renderRemedialTabAdmin();
                }
            });
        });
        obsAdm.observe(modalAdm, { attributes: true, attributeFilter: ['style'] });
    }
});

// =========================================================================
// 6. MODUL BACKUP JSON, RESTORE CADANGAN, & ARSIP TUTUP SEMESTER
// =========================================================================
window.NODE_BACKUP_SEMESTER = [
    "admin_data",
    "admin_rekap_nilai",
    "admin_ledger_meta",
    "admin_absensi",
    "admin_agenda",
    "admin_afektif_siswa",
    "admin_notifikasi",
    "admin_live_monitor",
    "admin_jadwal_kalender",
    "admin_catatan_guru",
    "admin_catatan_kelas",
    "admin_kelas_gabungan"
];

window.NODE_BACKUP_PENUH = window.NODE_BACKUP_SEMESTER.concat([
    "admin_bank_ujian",
    "admin_bank_latihan",
    "akun_siswa",
    "leaderboard_siswa",
    "pages_struktur",
    "theme_settings",
    "popup_pengumuman",
    "materi_koleksi"
]);

window.OPSI_BERSIHKAN_SEMESTER = [
    {
        id: "rekap_nilai",
        nodes: ["admin_rekap_nilai", "admin_ledger_meta"],
        judul: "Rekap Nilai Ujian & Kolom Ledger",
        ket: "Menghapus seluruh hasil ujian semester lama & kolom evaluasi Ledger agar kuota download turun drastis.",
        checkedDefault: true
    },
    {
        id: "absensi",
        nodes: ["admin_absensi"],
        judul: "Data Absensi Pertemuan & Catatan Harian",
        ket: "Mereset tabel kehadiran pertemuan semester lalu (daftar nama kelas & siswa tetap utuh).",
        checkedDefault: true
    },
    {
        id: "agenda",
        nodes: ["admin_agenda"],
        judul: "Jurnal & Agenda Mengajar",
        ket: "Mengosongkan catatan jurnal pertemuan kelas semester sebelumnya.",
        checkedDefault: true
    },
    {
        id: "afektif",
        nodes: ["admin_afektif_siswa"],
        judul: "Rekaman Check-in Afektif Siswa",
        ket: "Membersihkan riwayat cerita refleksi harian siswa dari semester lalu.",
        checkedDefault: true
    },
    {
        id: "monitor_notif",
        nodes: ["admin_live_monitor", "admin_notifikasi"],
        judul: "Riwayat Live Monitor & Notifikasi Lama",
        ket: "Membersihkan sisa pantauan ujian lama dan pengumuman lonceng yang sudah lewat.",
        checkedDefault: true
    }
];

window.formatUkuranMemoriArsip = function(dataObj) {
    try {
        let str = JSON.stringify(dataObj || {});
        let bytes = str.length * 2;
        if (bytes < 1024) return bytes + " B";
        let kb = bytes / 1024;
        if (kb < 1024) return kb.toFixed(1) + " KB";
        return (kb / 1024).toFixed(2) + " MB";
    } catch (e) {
        return "0 KB";
    }
};

window.sinkronkanMemoriLokalDariNodeArsip = function(nodeName, val) {
    if (nodeName === "admin_data") window.adminData = val || {};
    else if (nodeName === "admin_rekap_nilai") window.adminRekapNilaiData = val || {};
    else if (nodeName === "admin_ledger_meta") window.adminLedgerMetaData = val || {};
    else if (nodeName === "admin_absensi") window.adminAbsensiData = val || {};
    else if (nodeName === "admin_agenda") window.adminAgendaData = val || {};
    else if (nodeName === "admin_afektif_siswa") window.adminAfektifData = Array.isArray(val) ? val : Object.values(val || {});
    else if (nodeName === "admin_notifikasi") window.adminNotifikasiData = Array.isArray(val) ? val : Object.values(val || {});
    else if (nodeName === "admin_live_monitor") window.adminLiveMonitorData = val || {};
    else if (nodeName === "admin_bank_ujian") window.adminBankUjianData = val || {};
    else if (nodeName === "admin_bank_latihan") window.adminBankLatihanData = val || {};
    else if (nodeName === "akun_siswa") window.akunSiswaData = val || {};
    else if (nodeName === "leaderboard_siswa") window.leaderboardSiswaData = val || {};
    else if (nodeName === "admin_jadwal_kalender") window.adminJadwalKalenderData = val || { excelHtml: "", events: {} };
    else if (nodeName === "admin_catatan_guru") window.adminCatatanGuruData = Array.isArray(val) ? val : Object.values(val || {});
    else if (nodeName === "admin_catatan_kelas") window.adminCatatanKelasData = val || {};
    else if (nodeName === "admin_kelas_gabungan") window.adminKelasGabunganData = val || {};
    else if (nodeName === "pages_struktur" && Array.isArray(val)) window.pagesData = val;
};

window.segarkanSemuaTabelSetelahArsip = function() {
    if (typeof window.renderAdminData === "function") window.renderAdminData();
    if (typeof window.renderAbsensiAdmin === "function") window.renderAbsensiAdmin();
    if (typeof window.renderAgendaAdmin === "function") window.renderAgendaAdmin();
    if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
    if (typeof window.renderRemedialTabAdmin === "function") window.renderRemedialTabAdmin();
    if (typeof window.renderDaftarNotifAdmin === "function") window.renderDaftarNotifAdmin();
    if (typeof window.renderRekapNilai === "function") window.renderRekapNilai();
    if (typeof window.renderTabBackupArsipAdmin === "function") window.renderTabBackupArsipAdmin();
};

window.renderTabBackupArsipAdmin = function() {
    let container = document.getElementById("tab-backup-arsip");
    if (!container) return;

    let guruAktif = (window.guruAktif || sessionStorage.getItem("username") || "mahardika").toLowerCase();
    let lastBackupInfo = localStorage.getItem("last_backup_mahardika_" + guruAktif) || "Belum pernah backup di perangkat ini";

    // Hitung ringkasan beban data saat ini
    let jmlKelas = Object.keys(window.adminData || {}).length;
    let jmlSiswa = 0;
    Object.values(window.adminData || {}).forEach(function(arr) { jmlSiswa += (arr || []).length; });

    let jmlEntriNilai = 0;
    Object.values(window.adminRekapNilaiData || {}).forEach(function(klsObj) {
        Object.values(klsObj || {}).forEach(function(pktObj) {
            jmlEntriNilai += Object.keys(pktObj || {}).length;
        });
    });

    let jmlAgenda = 0;
    Object.values(window.adminAgendaData || {}).forEach(function(arr) { jmlAgenda += (arr || []).length; });

    let jmlAfektif = Array.isArray(window.adminAfektifData) ? window.adminAfektifData.length : 0;
    let jmlBankUjian = Object.keys(window.adminBankUjianData || {}).length;

    let statsCards =
        '<div class="arsip-stat-grid">' +
            '<div class="arsip-stat-box">' +
                '<div class="arsip-stat-label">📊 Rekap Nilai Ujian</div>' +
                '<div class="arsip-stat-val">' + jmlEntriNilai + ' Entri</div>' +
                '<div class="arsip-stat-size">~ ' + window.formatUkuranMemoriArsip(window.adminRekapNilaiData) + '</div>' +
            '</div>' +
            '<div class="arsip-stat-box">' +
                '<div class="arsip-stat-label">📋 Absensi & Agenda</div>' +
                '<div class="arsip-stat-val">' + jmlKelas + ' Kls / ' + jmlAgenda + ' Agd</div>' +
                '<div class="arsip-stat-size">~ ' + window.formatUkuranMemoriArsip({ a: window.adminAbsensiData, b: window.adminAgendaData }) + '</div>' +
            '</div>' +
            '<div class="arsip-stat-box">' +
                '<div class="arsip-stat-label">💚 Check-in Afektif</div>' +
                '<div class="arsip-stat-val">' + jmlAfektif + ' Catatan</div>' +
                '<div class="arsip-stat-size">~ ' + window.formatUkuranMemoriArsip(window.adminAfektifData) + '</div>' +
            '</div>' +
            '<div class="arsip-stat-box">' +
                '<div class="arsip-stat-label">📦 Bank Ujian & Siswa</div>' +
                '<div class="arsip-stat-val">' + jmlBankUjian + ' Paket / ' + jmlSiswa + ' Siswa</div>' +
                '<div class="arsip-stat-size">~ ' + window.formatUkuranMemoriArsip(window.adminBankUjianData) + '</div>' +
            '</div>' +
        '</div>';

    let cekListHtml = "";
    window.OPSI_BERSIHKAN_SEMESTER.forEach(function(item) {
        cekListHtml +=
            '<label class="arsip-check-row">' +
                '<input type="checkbox" class="chk-arsip-wipe" value="' + item.id + '" ' + (item.checkedDefault ? 'checked' : '') + '>' +
                '<div>' +
                    '<div class="arsip-check-title">' + item.judul + '</div>' +
                    '<div class="arsip-check-desc">' + item.ket + '</div>' +
                '</div>' +
            '</label>';
    });

    let defaultLabelSem = "Semester_" + new Date().getFullYear();

    container.innerHTML =
        '<div class="arsip-header-strip">' +
            '<div>' +
                '<h4 style="margin:0; color:#0b3954; font-size:15px;">💾 Pusat Backup, Restore, & Arsip Semester</h4>' +
                '<div style="font-size:11.5px; color:#64748b; margin-top:2px;">Cadangkan seluruh data semester ke file JSON sebelum membersihkan database agar kuota Firebase tetap ringan.</div>' +
            '</div>' +
            '<div class="arsip-last-badge">🕒 Backup Terakhir: <b>' + lastBackupInfo + '</b></div>' +
        '</div>' +

        statsCards +

        '<div class="arsip-main-grid">' +
            '<!-- KARTU 1: EXPORT BACKUP JSON -->' +
            '<div class="arsip-card">' +
                '<h5 class="arsip-card-title" style="color:#0b3954;">📥 1. Unduh Cadangan Data (Backup .JSON)</h5>' +
                '<p class="arsip-card-desc">Beri nama label semester (misal: <b>Ganjil_2026_2027</b>) agar file arsip mudah ditemukan kembali di komputer atau Google Drive Anda.</p>' +
                '<label style="font-size:11.5px; font-weight:700; color:#334155; display:block; margin-bottom:4px;">Label Nama Arsip Semester:</label>' +
                '<input type="text" id="input-label-arsip-semester" class="input-box" value="' + defaultLabelSem + '" placeholder="Contoh: Ganjil_2026_2027" style="margin-bottom:12px; font-weight:700;">' +
                '<div id="status-progres-backup" class="arsip-progress-box" style="display:none;"></div>' +
                '<div style="display:flex; flex-direction:column; gap:8px;">' +
                    '<button type="button" id="btn-backup-semester-ringan" class="btn-action" style="background:#16a085; padding:10px; font-size:12.5px;" onclick="window.eksekusiBackupSemesterJSON(false)">📦 Backup Data Semester (Nilai, Absensi, Agenda, Afektif)</button>' +
                    '<button type="button" id="btn-backup-penuh-sistem" class="btn-action" style="background:#0b3954; padding:10px; font-size:12.5px;" onclick="window.eksekusiBackupSemesterJSON(true)">🗄️ Backup Penuh Seluruh Ruang Guru (+ Bank Soal & Materi)</button>' +
                '</div>' +
            '</div>' +

            '<!-- KARTU 2: RESTORE / PULIHKAN CADANGAN -->' +
            '<div class="arsip-card">' +
                '<h5 class="arsip-card-title" style="color:#2980b9;">♻️ 2. Pulihkan Data dari File Backup (Restore)</h5>' +
                '<p class="arsip-card-desc">Pilih file <b>.json</b> hasil backup sebelumnya untuk mengembalikan data nilai, absensi, agenda, bank soal, atau struktur kelas ke server Firebase.</p>' +
                '<div class="arsip-restore-drop">' +
                    '<div style="font-size:32px; margin-bottom:6px;">📂</div>' +
                    '<div style="font-size:12px; color:#475569; margin-bottom:10px;">Format didukung: File arsip <b>.json</b> resmi dari Sistem Belajar Mahardika.</div>' +
                    '<input type="file" id="input-file-restore-json" accept=".json,application/json" style="display:none;" onchange="window.prosesRestoreBackupJSON(this)">' +
                    '<button type="button" id="btn-pilih-file-restore" class="btn-action" style="background:#2980b9; width:auto; padding:9px 18px; font-size:12px; border-radius:20px;" onclick="document.getElementById(\'input-file-restore-json\').click()">📤 Pilih File Backup (.JSON)</button>' +
                '</div>' +
                '<div id="status-progres-restore" class="arsip-progress-box" style="display:none; margin-top:10px;"></div>' +
            '</div>' +
        '</div>' +

        '<!-- KARTU 3: TUTUP & BERSIHKAN SEMESTER LAMA -->' +
        '<div class="arsip-card arsip-danger-card">' +
            '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap; margin-bottom:10px;">' +
                '<div>' +
                    '<h5 class="arsip-card-title" style="color:#c0392b; margin-bottom:4px;">🧹 3. Tutup Semester & Bersihkan Data Lama (Hemat Kuota Firebase)</h5>' +
                    '<p class="arsip-card-desc" style="margin:0;">Pilih data transaksi semester lalu yang ingin dikosongkan. <b>Bank Soal, Materi Pelajaran, Daftar Kelas, Akun Siswa, XP Leaderboard, & My Pet 100% AMAN dan tidak akan dihapus.</b></p>' +
                '</div>' +
            '</div>' +
            '<div class="arsip-check-list">' + cekListHtml + '</div>' +
            '<div id="status-progres-wipe" class="arsip-progress-box" style="display:none; margin-bottom:10px;"></div>' +
            '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-top:12px; padding-top:12px; border-top:1px dashed #f5b7b1;">' +
                '<span style="font-size:11.5px; color:#991b1b; font-weight:700;">🛡️ Sistem otomatis mengunduh file backup pengaman sebelum membersihkan data.</span>' +
                '<button type="button" id="btn-eksekusi-tutup-semester" class="btn-action" style="background:#c0392b; width:auto; padding:10px 18px; font-size:12px; border-radius:8px;" onclick="window.eksekusiBersihkanSemesterLama()">🧹 Backup Otomatis & Bersihkan Data Terpilih</button>' +
            '</div>' +
        '</div>';
};

window.unduhObjekSebagaiFileJSON = function(objData, namaFile) {
    let jsonStr = JSON.stringify(objData, null, 2);
    let blob = new Blob([jsonStr], { type: "application/json;charset=utf-8;" });
    let url = URL.createObjectURL(blob);
    let a = document.createElement("a");
    a.href = url;
    a.download = namaFile;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function() { URL.revokeObjectURL(url); }, 2000);
    return Math.max(1, Math.round(blob.size / 1024));
};

window.eksekusiBackupSemesterJSON = async function(modePenuh, silentOnSuccess) {
    if (typeof window.tarikDataBackupGuruRest !== "function") {
        alert("⚠️ Mesin backup REST Firebase belum termuat. Silakan muat ulang halaman.");
        return false;
    }

    let guruAktif = (window.guruAktif || sessionStorage.getItem("username") || "mahardika").toLowerCase();
    let inpLabel = document.getElementById("input-label-arsip-semester");
    let rawLabel = (inpLabel && inpLabel.value.trim()) ? inpLabel.value.trim() : ("Semester_" + new Date().getFullYear());
    let safeLabel = rawLabel.replace(/[^a-zA-Z0-9_-]/g, "_");

    let statusEl = document.getElementById("status-progres-backup");
    let btn1 = document.getElementById("btn-backup-semester-ringan");
    let btn2 = document.getElementById("btn-backup-penuh-sistem");

    if (btn1) btn1.disabled = true;
    if (btn2) btn2.disabled = true;
    if (statusEl) {
        statusEl.style.display = "block";
        statusEl.innerText = "⏳ Menyiapkan koneksi backup...";
    }

    try {
        let daftarNode = modePenuh ? window.NODE_BACKUP_PENUH : window.NODE_BACKUP_SEMESTER;
        let dataTerambil = await window.tarikDataBackupGuruRest(daftarNode, function(curr, total, namaNode) {
            if (statusEl) {
                statusEl.innerText = "⏳ Mengunduh data (" + curr + "/" + total + "): " + namaNode + "...";
            }
        });

        let now = new Date();
        let tglFile = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
        let waktuIndo = String(now.getDate()).padStart(2, "0") + "/" + String(now.getMonth() + 1).padStart(2, "0") + "/" + now.getFullYear() + " " +
                        String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");

        let paketBackup = {
            meta: {
                app: "Mahardika",
                version: "1.0",
                mode: modePenuh ? "FULL_BACKUP" : "SEMESTER_ARCHIVE",
                guru: guruAktif,
                labelSemester: rawLabel,
                exportedAt: now.toISOString(),
                exportedLocal: waktuIndo
            },
            data: dataTerambil
        };

        let prefix = modePenuh ? "Backup_PENUH_Mahardika_" : "Arsip_Semester_Mahardika_";
        let namaFile = prefix + guruAktif + "_" + safeLabel + "_" + tglFile + ".json";
        let sizeKB = window.unduhObjekSebagaiFileJSON(paketBackup, namaFile);

        localStorage.setItem("last_backup_mahardika_" + guruAktif, waktuIndo + " (" + sizeKB + " KB)");

        if (statusEl) {
            statusEl.innerText = "✅ File arsip selesai diunduh: " + namaFile + " (" + sizeKB + " KB)";
        }
        if (!silentOnSuccess) {
            alert("✅ Backup berhasil diunduh!\n\nNama File: " + namaFile + "\nUkuran: " + sizeKB + " KB\n\nSimpan file JSON ini di folder arsip laptop atau Google Drive Anda.");
            window.renderTabBackupArsipAdmin();
        }
        return true;
    } catch (err) {
        console.error("Backup error:", err);
        if (statusEl) statusEl.innerText = "❌ Gagal membuat backup: " + (err ? err.message : "Koneksi terputus");
        alert("❌ Gagal membuat backup: " + (err ? err.message : "Periksa koneksi internet Anda."));
        return false;
    } finally {
        if (btn1) btn1.disabled = false;
        if (btn2) btn2.disabled = false;
    }
};

window.prosesRestoreBackupJSON = async function(inputElem) {
    let file = inputElem.files && inputElem.files[0];
    inputElem.value = "";
    if (!file) return;

    if (typeof window.tulisAtauHapusNodeAdminRest !== "function") {
        return alert("⚠️ Mesin restore Firebase belum termuat. Silakan muat ulang halaman.");
    }

    let statusEl = document.getElementById("status-progres-restore");
    let parsed = null;

    try {
        let teks = await file.text();
        parsed = JSON.parse(teks);
    } catch (e) {
        return alert("❌ File tidak valid! Pastikan Anda memilih file .JSON hasil backup Sistem Belajar Mahardika.");
    }

    if (!parsed || !parsed.meta || parsed.meta.app !== "Mahardika" || !parsed.data || typeof parsed.data !== "object") {
        return alert("❌ Format JSON tidak dikenali sebagai file cadangan Sistem Belajar Mahardika.");
    }

    let daftarNodeValid = Object.keys(parsed.data).filter(function(k) {
        return window.NODE_BACKUP_PENUH.indexOf(k) !== -1 && parsed.data[k] !== undefined;
    });

    if (daftarNodeValid.length === 0) {
        return alert("⚠️ File backup ini tidak mengandung data yang dapat dipulihkan.");
    }

    let pesanKonfirm =
        "Pulihkan data dari file cadangan berikut?\n\n" +
        "• Label Arsip: " + (parsed.meta.labelSemester || "-") + "\n" +
        "• Tanggal Backup: " + (parsed.meta.exportedLocal || parsed.meta.exportedAt || "-") + "\n" +
        "• Mode: " + (parsed.meta.mode || "-") + "\n" +
        "• Jumlah Modul Data: " + daftarNodeValid.length + " kategori (" + daftarNodeValid.join(", ") + ")\n\n" +
        "Data saat ini pada kategori tersebut akan ditimpa sesuai isi file backup.";

    let jalankanRestore = async function() {
        let btn = document.getElementById("btn-pilih-file-restore");
        if (btn) btn.disabled = true;
        if (statusEl) {
            statusEl.style.display = "block";
            statusEl.innerText = "⏳ Memulai pemulihan data...";
        }

        let sukses = 0;
        let gagal = 0;

        for (let i = 0; i < daftarNodeValid.length; i++) {
            let nodeName = daftarNodeValid[i];
            if (statusEl) {
                statusEl.innerText = "⏳ Memulihkan (" + (i + 1) + "/" + daftarNodeValid.length + "): " + nodeName + "...";
            }
            try {
                let val = parsed.data[nodeName];
                await window.tulisAtauHapusNodeAdminRest(nodeName, val);
                window.sinkronkanMemoriLokalDariNodeArsip(nodeName, val);
                sukses++;
            } catch (errNode) {
                console.error("Gagal restore node " + nodeName + ":", errNode);
                gagal++;
            }
        }

        if (btn) btn.disabled = false;
        window.segarkanSemuaTabelSetelahArsip();

        if (statusEl) {
            statusEl.innerText = "✅ Pemulihan selesai (" + sukses + " berhasil" + (gagal > 0 ? ", " + gagal + " gagal" : "") + ").";
        }
        alert("✅ Pemulihan data selesai!\n\nBerhasil dipulihkan: " + sukses + " kategori data" + (gagal > 0 ? "\nGagal: " + gagal : "") + ".");
    };

    if (typeof window.tampilkanCustomDialog === "function") {
        window.tampilkanCustomDialog("confirm", pesanKonfirm, null, function(isYes) {
            if (isYes) jalankanRestore();
        });
    } else if (confirm(pesanKonfirm)) {
        jalankanRestore();
    }
};

window.eksekusiBersihkanSemesterLama = function() {
    let checkedIds = Array.from(document.querySelectorAll(".chk-arsip-wipe:checked")).map(function(el) {
        return el.value;
    });

    if (checkedIds.length === 0) {
        return alert("⚠️ Centang minimal 1 kategori data semester lama yang ingin dibersihkan.");
    }

    let nodesTarget = [];
    let labelTarget = [];
    window.OPSI_BERSIHKAN_SEMESTER.forEach(function(item) {
        if (checkedIds.indexOf(item.id) !== -1) {
            labelTarget.push("• " + item.judul);
            item.nodes.forEach(function(n) {
                if (nodesTarget.indexOf(n) === -1) nodesTarget.push(n);
            });
        }
    });

    let pesanPrompt =
        "⚠️ KONFIRMASI TUTUP SEMESTER\n\n" +
        "Data yang akan dibersihkan dari Firebase:\n" + labelTarget.join("\n") + "\n\n" +
        "(Bank Soal, Materi, Daftar Kelas, Akun Siswa, XP, & My Pet TETAP AMAN).\n" +
        "Sistem akan otomatis mengunduh file Backup Pengaman terlebih dahulu.\n\n" +
        "Ketik kata ARSIP di bawah ini untuk melanjutkan:";

    let lanjutSetelahKetik = async function(jawaban) {
        if (jawaban === null) return;
        if (String(jawaban).trim().toUpperCase() !== "ARSIP") {
            return alert("❌ Konfirmasi dibatalkan. Anda harus mengetik kata ARSIP persis untuk membersihkan data semester.");
        }

        let btnWipe = document.getElementById("btn-eksekusi-tutup-semester");
        let statusWipe = document.getElementById("status-progres-wipe");
        if (btnWipe) btnWipe.disabled = true;
        if (statusWipe) {
            statusWipe.style.display = "block";
            statusWipe.innerText = "⏳ Langkah 1/2: Mengunduh Backup Pengaman otomatis...";
        }

        // Langkah 1: Wajib backup pengaman terlebih dahulu
        let backupOk = await window.eksekusiBackupSemesterJSON(false, true);
        if (!backupOk) {
            if (btnWipe) btnWipe.disabled = false;
            if (statusWipe) statusWipe.innerText = "❌ Pembersihan dibatalkan karena backup pengaman gagal diunduh.";
            return;
        }

        // Langkah 2: Kosongkan node semester terpilih di Firebase & memori lokal
        let terhapus = 0;
        for (let i = 0; i < nodesTarget.length; i++) {
            let nName = nodesTarget[i];
            if (statusWipe) {
                statusWipe.innerText = "⏳ Langkah 2/2: Membersihkan (" + (i + 1) + "/" + nodesTarget.length + "): " + nName + "...";
            }
            try {
                await window.tulisAtauHapusNodeAdminRest(nName, null);
                window.sinkronkanMemoriLokalDariNodeArsip(nName, null);
                terhapus++;
            } catch (errWipe) {
                console.error("Gagal membersihkan node " + nName + ":", errWipe);
            }
        }

        if (btnWipe) btnWipe.disabled = false;
        window.segarkanSemuaTabelSetelahArsip();

        alert(
            "✅ TUTUP SEMESTER SELESAI!\n\n" +
            "• File Backup Pengaman (.JSON) sudah tersimpan di perangkat Anda.\n" +
            "• " + terhapus + " kategori data semester lama telah dibersihkan dari Firebase.\n\n" +
            "Database kini jauh lebih ringan dan siap untuk semester baru!"
        );
    };

    if (typeof window.tampilkanCustomDialog === "function") {
        window.tampilkanCustomDialog("prompt", pesanPrompt, "", lanjutSetelahKetik);
    } else {
        lanjutSetelahKetik(prompt(pesanPrompt));
    }
};
// =========================================================================
// 7. MODAL PREVIEW SPREADSHEET UNIVERSAL (BERGAYA EXCEL A-B-C / 1-2-3)
// =========================================================================
window._spPreviewState = null;

window.kodeKolomExcel = function(index) {
    let label = "";
    let n = index;
    while (n >= 0) {
        label = String.fromCharCode(65 + (n % 26)) + label;
        n = Math.floor(n / 26) - 1;
    }
    return label;
};

window.ekstrakMatrixDariHtmlTables = function(rawHtml) {
    let wrap = document.createElement('div');
    wrap.innerHTML = rawHtml || '';
    let tables = wrap.querySelectorAll('table');
    let allRows = [];
    let maxCols = 0;

    tables.forEach(function(tbl, tIdx) {
        if (tIdx > 0 && allRows.length > 0) {
            allRows.push([]);
        }
        tbl.querySelectorAll('tr').forEach(function(tr) {
            let cells = Array.from(tr.querySelectorAll('th, td'));
            if (cells.length === 0) return;
            let rowArr = [];
            cells.forEach(function(c) {
                let txt = String(c.innerText || c.textContent || '').replace(/\s+/g, ' ').trim();
                let span = Math.max(1, parseInt(c.getAttribute('colspan'), 10) || 1);
                rowArr.push(txt);
                for (let k = 1; k < span; k++) rowArr.push('');
            });
            if (rowArr.length > maxCols) maxCols = rowArr.length;
            allRows.push(rowArr);
        });
    });

    allRows.forEach(function(r) {
        while (r.length < maxCols) r.push('');
    });
    return { matrix: allRows, maxCols: maxCols };
};

window.bukaPreviewSpreadsheetUniversal = function(opts) {
    if (!opts) return;
    let esc = function(s) {
        return String(s === undefined || s === null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };

    let matrix = [];
    let headerRowCount = 0;
    let footerIndex = -1;
    let maxCols = 0;
    let rawExcelHtml = opts.rawHtmlExcel || '';

    if (opts.rawHtmlExcel && (!opts.headers || opts.headers.length === 0)) {
        let parsed = window.ekstrakMatrixDariHtmlTables(opts.rawHtmlExcel);
        matrix = parsed.matrix;
        maxCols = parsed.maxCols;
    } else {
        let hdrs = Array.isArray(opts.headers) ? opts.headers : [];
        let rows = Array.isArray(opts.rows) ? opts.rows : [];
        if (hdrs.length > 0) {
            matrix.push(hdrs.slice());
            headerRowCount = 1;
            maxCols = Math.max(maxCols, hdrs.length);
        }
        rows.forEach(function(r) {
            let arr = Array.isArray(r) ? r.slice() : [r];
            maxCols = Math.max(maxCols, arr.length);
            matrix.push(arr);
        });
        if (Array.isArray(opts.footerRow) && opts.footerRow.length > 0) {
            footerIndex = matrix.length;
            maxCols = Math.max(maxCols, opts.footerRow.length);
            matrix.push(opts.footerRow.slice());
        }
        matrix.forEach(function(r) {
            while (r.length < maxCols) r.push('');
        });
    }

    let jumlahBarisData = headerRowCount > 0 ? Math.max(0, matrix.length - headerRowCount - (footerIndex >= 0 ? 1 : 0)) : matrix.length;
    let fnameBase = String(opts.filenameBase || 'Spreadsheet_Mardikawan').replace(/[^a-zA-Z0-9_-]/g, '_');

    window._spPreviewState = {
        title: opts.title || 'Preview Spreadsheet',
        subtitle: opts.subtitle || '',
        filenameBase: fnameBase,
        matrix: matrix,
        maxCols: maxCols,
        headerRowCount: headerRowCount,
        footerIndex: footerIndex,
        rawExcelHtml: rawExcelHtml
    };

    let modal = document.getElementById('modal-preview-spreadsheet-univ');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-preview-spreadsheet-univ';
        modal.className = 'modal-overlay';
        modal.onclick = function(e) {
            if (e.target === modal) window.tutupModal('modal-preview-spreadsheet-univ');
        };
        modal.innerHTML =
            '<div class="modal-box sp-prev-modal-box">' +
                '<div class="modal-header sp-prev-header">' +
                    '<h3 id="sp-prev-title" style="margin:0;">📊 Preview Spreadsheet</h3>' +
                    '<button type="button" class="sp-prev-close" onclick="window.tutupModal(\'modal-preview-spreadsheet-univ\')">✕</button>' +
                '</div>' +
                '<div class="modal-body sp-prev-body">' +
                    '<div class="sp-prev-bar">' +
                        '<div id="sp-prev-info" class="sp-prev-info"></div>' +
                        '<div class="sp-prev-actions">' +
                            '<button type="button" class="sp-prev-btn is-csv" onclick="window.eksekusiUnduhPreviewSpreadsheet(\'csv\')">📥 Download CSV (.csv)</button>' +
                            '<button type="button" class="sp-prev-btn is-xls" onclick="window.eksekusiUnduhPreviewSpreadsheet(\'xls\')">📗 Download Excel (.xls)</button>' +
                            '<button type="button" class="sp-prev-btn is-print" onclick="window.eksekusiUnduhPreviewSpreadsheet(\'print\')">🖨️ Cetak / PDF</button>' +
                            '<button type="button" class="sp-prev-btn is-close" onclick="window.tutupModal(\'modal-preview-spreadsheet-univ\')">Tutup</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="sp-prev-sheet-wrap">' +
                        '<table id="sp-prev-table" class="sp-prev-table"></table>' +
                    '</div>' +
                '</div>' +
            '</div>';
        document.body.appendChild(modal);
    }

    document.getElementById('sp-prev-title').innerText = '📊 Preview Spreadsheet – ' + (opts.title || 'Data');
    document.getElementById('sp-prev-info').innerHTML =
        '📗 <b>Preview Excel:</b> ' + esc(opts.subtitle || opts.title || 'Data') + ' • <b>' + jumlahBarisData + '</b> baris data siap diunduh.';

    let tblHtml = '<thead><tr class="sp-col-letters"><th class="sp-corner-cell"></th>';
    for (let c = 0; c < maxCols; c++) {
        tblHtml += '<th>' + window.kodeKolomExcel(c) + '</th>';
    }
    tblHtml += '</tr></thead><tbody>';

    matrix.forEach(function(row, rIdx) {
        let isHdr = (rIdx < headerRowCount);
        let isFtr = (rIdx === footerIndex);
        let trCls = isHdr ? 'sp-row-header' : (isFtr ? 'sp-row-footer' : '');
        tblHtml += '<tr class="' + trCls + '"><td class="sp-row-num">' + (rIdx + 1) + '</td>';
        row.forEach(function(cellVal) {
            let cellStr = String(cellVal === undefined || cellVal === null ? '' : cellVal);
            let extraCls = '';
            if (!isHdr && !isFtr) {
                if (cellStr === 'H' || cellStr === '1') extraCls = ' is-good';
                else if (cellStr === 'A' || cellStr === '0') extraCls = ' is-bad';
            }
            tblHtml += '<td class="' + extraCls + '">' + esc(cellStr) + '</td>';
        });
        tblHtml += '</tr>';
    });
    tblHtml += '</tbody>';

    document.getElementById('sp-prev-table').innerHTML = tblHtml;
    window.bukaModal('modal-preview-spreadsheet-univ');
};

window.eksekusiUnduhPreviewSpreadsheet = function(mode) {
    let st = window._spPreviewState;
    if (!st) return;

    let esc = function(s) {
        return String(s === undefined || s === null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    };

    if (mode === 'csv') {
        let csvLines = st.matrix.map(function(row) {
            return row.map(function(cell) {
                return '"' + String(cell === undefined || cell === null ? '' : cell).replace(/"/g, '""') + '"';
            }).join(',');
        });
        let blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        let url = URL.createObjectURL(blob);
        let a = document.createElement('a');
        a.href = url;
        a.download = st.filenameBase + '.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return;
    }

    let htmlDoc = st.rawExcelHtml;
    if (!htmlDoc) {
        let bodyTbl = '<table>';
        st.matrix.forEach(function(row, rIdx) {
            let isHdr = (rIdx < st.headerRowCount);
            let isFtr = (rIdx === st.footerIndex);
            bodyTbl += '<tr>';
            row.forEach(function(c) {
                if (isHdr) bodyTbl += '<th style="background:#166534;color:#ffffff;font-weight:bold;">' + esc(c) + '</th>';
                else if (isFtr) bodyTbl += '<td style="background:#f0fdf4;font-weight:bold;">' + esc(c) + '</td>';
                else bodyTbl += '<td>' + esc(c) + '</td>';
            });
            bodyTbl += '</tr>';
        });
        bodyTbl += '</table>';
        htmlDoc =
            '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">' +
            '<head><meta charset="utf-8"><title>' + esc(st.title) + '</title>' +
            '<style>body{font-family:Calibri,Arial,sans-serif;font-size:12px;}table{border-collapse:collapse;width:100%;}th,td{border:1px solid #1e293b;padding:6px 8px;text-align:left;}h3{margin:0 0 4px 0;}</style></head>' +
            '<body><h3>' + esc(st.title) + '</h3><p style="margin:0 0 10px 0;color:#475569;">' + esc(st.subtitle) + '</p>' + bodyTbl + '</body></html>';
    }

    if (mode === 'xls') {
        let blob = new Blob([htmlDoc], { type: 'application/vnd.ms-excel' });
        let url = URL.createObjectURL(blob);
        let a = document.createElement('a');
        a.href = url;
        a.download = st.filenameBase + '.xls';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    } else if (mode === 'print') {
        let win = window.open('', '_blank', 'width=980,height=720');
        if (!win) return alert('⚠️ Pop-up diblokir browser. Izinkan pop-up untuk mencetak.');
        win.document.open();
        win.document.write(htmlDoc);
        win.document.close();
        setTimeout(function() { win.print(); }, 300);
    }
};
// =========================================================================
// 8. PEMULIH & EDITOR DAFTAR NOTIFIKASI AKTIF (TAMPIL, EDIT, & HAPUS)
// =========================================================================
window._editingNotifAdminIdx = -1;

window.cariWadahDaftarNotifAdmin = function() {
    let ids = ['list-notif-admin', 'daftar-notif-admin', 'admin-notif-list', 'list-notifikasi-admin', 'container-notif-admin'];
    for (let i = 0; i < ids.length; i++) {
        let el = document.getElementById(ids[i]);
        if (el) return el;
    }

    let tab = document.getElementById('tab-notifikasi-admin');
    if (!tab) return null;

    // Cari panel kanan berdasarkan judul "Daftar Notifikasi Aktif"
    let headings = tab.querySelectorAll('h3, h4, h5, div, strong');
    for (let j = 0; j < headings.length; j++) {
        let h = headings[j];
        if (h.children.length === 0 && (h.textContent || '').trim().toLowerCase().indexOf('daftar notifikasi aktif') !== -1) {
            let panel = h.closest('div[style], section, .card') || h.parentElement;
            if (!panel) continue;
            let wadah = panel.querySelector('#auto-list-notif-admin');
            if (!wadah) {
                // Jika sudah ada div kosong tepat setelah heading, gunakan div itu
                let nextEl = h.nextElementSibling;
                if (nextEl && nextEl.tagName === 'DIV') {
                    nextEl.id = nextEl.id || 'auto-list-notif-admin';
                    return nextEl;
                }
                wadah = document.createElement('div');
                wadah.id = 'auto-list-notif-admin';
                wadah.style.cssText = 'display:flex; flex-direction:column; gap:10px; margin-top:12px;';
                panel.appendChild(wadah);
            }
            return wadah;
        }
    }
    return null;
};

window.ambilElemenFormNotifAdmin = function() {
    let tab = document.getElementById('tab-notifikasi-admin');
    if (!tab) return {};
    let selTarget = tab.querySelector('select');
    let inpJudul = tab.querySelector('input[type="text"], input:not([type])');
    let editor = document.getElementById('notif-admin-editor') || tab.querySelector('[contenteditable="true"]');
    let btnTerbit = Array.from(tab.querySelectorAll('button')).find(function(b) {
        return (b.textContent || '').toLowerCase().indexOf('terbitkan') !== -1;
    });
    return { tab: tab, selTarget: selTarget, inpJudul: inpJudul, editor: editor, btnTerbit: btnTerbit };
};

window.renderDaftarNotifAdmin = function() {
    let wadah = window.cariWadahDaftarNotifAdmin();
    if (!wadah) return;

    let list = Array.isArray(window.adminNotifikasiData)
        ? window.adminNotifikasiData
        : (window.adminNotifikasiData ? Object.values(window.adminNotifikasiData) : []);

    if (list.length === 0) {
        wadah.innerHTML =
            '<div style="text-align:center; padding:28px 16px; color:#64748b; background:#f8fafc; border:1px dashed #cbd5e1; border-radius:10px;">' +
                '<div style="font-size:28px; margin-bottom:6px;">🔔</div>' +
                '<div style="font-weight:700; font-size:13px; color:#334155;">Belum ada notifikasi aktif.</div>' +
                '<div style="font-size:11.5px; margin:4px 0 12px 0;">Buat pengumuman di sebelah kiri atau muat ulang dari server.</div>' +
                '<button type="button" onclick="window.tarikDataRinganBerkalaRest(null, true)" style="background:#0b3954; color:#ffffff; border:none; padding:6px 14px; border-radius:8px; font-size:11.5px; font-weight:700; cursor:pointer;">🔄 Muat Ulang</button>' +
            '</div>';
        return;
    }

    let html = '';
    list.forEach(function(item, idx) {
        if (!item) return;
        let judul = item.judul || item.title || '(Tanpa Judul)';
        let isiHtml = item.isi || item.pesan || item.html || item.konten || item.content || '';
        let target = item.target || item.kelas || item.penerima || 'Semua Kelas & Angkatan';
        let waktu = item.waktu || item.tanggal || item.createdAt || '';
        if (waktu && String(waktu).indexOf('T') !== -1) {
            try {
                let d = new Date(waktu);
                if (!isNaN(d.getTime())) {
                    waktu = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
                }
            } catch (e) {}
        }

        let isEditing = (window._editingNotifAdminIdx === idx);
        let safeJudul = String(judul).replace(/</g, '&lt;').replace(/>/g, '&gt;');
        let safeTarget = String(target).replace(/</g, '&lt;').replace(/>/g, '&gt;');

        html +=
            '<div style="background:' + (isEditing ? '#eff6ff' : '#ffffff') + '; border:' + (isEditing ? '2px solid #0284c7' : '1px solid #cbd5e1') + '; border-left:4px solid #0b3954; border-radius:10px; padding:12px 14px; margin-bottom:10px; box-shadow:0 2px 6px rgba(15,23,42,0.04);">' +
                '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:6px;">' +
                    '<div style="min-width:0; flex:1;">' +
                        '<div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:4px;">' +
                            '<span style="background:#e0f2fe; color:#0369a1; font-size:10.5px; font-weight:800; padding:2px 8px; border-radius:999px;">🎯 ' + safeTarget + '</span>' +
                            (waktu ? '<span style="font-size:10.5px; color:#64748b;">🕒 ' + waktu + '</span>' : '') +
                        '</div>' +
                        '<div style="font-size:13.5px; font-weight:800; color:#0f172a; word-break:break-word;">' + safeJudul + '</div>' +
                    '</div>' +
                    '<div style="display:flex; gap:5px; flex-shrink:0;">' +
                        '<button type="button" onclick="window.mulaiEditNotifAdmin(' + idx + ')" style="background:#fef3c7; color:#b45309; border:1px solid #fcd34d; border-radius:6px; padding:4px 9px; font-size:11px; font-weight:800; cursor:pointer;">✏️ Edit</button>' +
                        '<button type="button" onclick="window.hapusNotifAdmin(' + idx + ')" style="background:#fee2e2; color:#dc2626; border:1px solid #fca5a5; border-radius:6px; padding:4px 9px; font-size:11px; font-weight:800; cursor:pointer;">🗑️ Hapus</button>' +
                    '</div>' +
                '</div>' +
                '<div style="font-size:12.5px; color:#334155; line-height:1.5; max-height:140px; overflow-y:auto; padding-top:6px; border-top:1px dashed #e2e8f0;">' + isiHtml + '</div>' +
            '</div>';
    });

    wadah.innerHTML = html;
};

window.mulaiEditNotifAdmin = function(idx) {
    let list = Array.isArray(window.adminNotifikasiData) ? window.adminNotifikasiData : [];
    let item = list[idx];
    if (!item) return;

    let form = window.ambilElemenFormNotifAdmin();
    window._editingNotifAdminIdx = idx;

    if (form.selTarget) {
        let valTarget = item.target || item.kelas || item.penerima || 'Semua';
        let matchOpt = Array.from(form.selTarget.options).find(function(o) {
            return o.value === valTarget || o.text.trim() === valTarget;
        });
        if (matchOpt) form.selTarget.value = matchOpt.value;
    }
    if (form.inpJudul) {
        form.inpJudul.value = item.judul || item.title || '';
    }
    if (form.editor) {
        form.editor.innerHTML = item.isi || item.pesan || item.html || item.konten || item.content || '';
    }

    if (form.btnTerbit) {
        form.btnTerbit.style.display = 'none';
        let barEdit = document.getElementById('bar-aksi-edit-notif-admin');
        if (!barEdit) {
            barEdit = document.createElement('div');
            barEdit.id = 'bar-aksi-edit-notif-admin';
            barEdit.style.cssText = 'display:flex; gap:8px; margin-top:8px;';
            barEdit.innerHTML =
                '<button type="button" onclick="window.simpanPerubahanEditNotifAdmin()" style="flex:1; background:#0284c7; color:#ffffff; border:none; padding:11px 14px; border-radius:10px; font-weight:800; font-size:13px; cursor:pointer;">💾 Simpan Perubahan Notifikasi</button>' +
                '<button type="button" onclick="window.batalEditNotifAdmin()" style="background:#64748b; color:#ffffff; border:none; padding:11px 16px; border-radius:10px; font-weight:800; font-size:13px; cursor:pointer;">Batal</button>';
            form.btnTerbit.parentElement.insertBefore(barEdit, form.btnTerbit.nextSibling);
        }
        barEdit.style.display = 'flex';
    }

    window.renderDaftarNotifAdmin();
    if (form.inpJudul) form.inpJudul.focus();
};

window.batalEditNotifAdmin = function() {
    window._editingNotifAdminIdx = -1;
    let form = window.ambilElemenFormNotifAdmin();
    if (form.inpJudul) form.inpJudul.value = '';
    if (form.editor) form.editor.innerHTML = '';
    if (form.btnTerbit) form.btnTerbit.style.display = '';
    let barEdit = document.getElementById('bar-aksi-edit-notif-admin');
    if (barEdit) barEdit.style.display = 'none';
    window.renderDaftarNotifAdmin();
};

window.simpanPerubahanEditNotifAdmin = function() {
    let idx = window._editingNotifAdminIdx;
    if (idx < 0 || !Array.isArray(window.adminNotifikasiData) || !window.adminNotifikasiData[idx]) return;

    let form = window.ambilElemenFormNotifAdmin();
    let judulBaru = form.inpJudul ? form.inpJudul.value.trim() : '';
    let isiBaru = form.editor ? form.editor.innerHTML.trim() : '';
    let targetBaru = form.selTarget ? form.selTarget.value : 'Semua';

    if (!judulBaru) return alert('⚠️ Judul notifikasi tidak boleh kosong!');

    let item = window.adminNotifikasiData[idx];
    item.judul = judulBaru;
    if (item.title !== undefined) item.title = judulBaru;
    item.isi = isiBaru;
    if (item.pesan !== undefined) item.pesan = isiBaru;
    if (item.html !== undefined) item.html = isiBaru;
    item.target = targetBaru;
    if (item.kelas !== undefined) item.kelas = targetBaru;
    item.diubah = new Date().toISOString();

    if (typeof window.simpanNotifikasiAdminKeDB === 'function') {
        window.simpanNotifikasiAdminKeDB();
    }
    window.batalEditNotifAdmin();
};

window.hapusNotifAdmin = function(idx) {
    if (!Array.isArray(window.adminNotifikasiData) || !window.adminNotifikasiData[idx]) return;
    let judul = window.adminNotifikasiData[idx].judul || window.adminNotifikasiData[idx].title || 'notifikasi ini';

    let eksekusi = function() {
        window.adminNotifikasiData.splice(idx, 1);
        if (window._editingNotifAdminIdx === idx) {
            window.batalEditNotifAdmin();
        } else if (window._editingNotifAdminIdx > idx) {
            window._editingNotifAdminIdx -= 1;
        }
        window.renderDaftarNotifAdmin();
        if (typeof window.simpanNotifikasiAdminKeDB === 'function') {
            window.simpanNotifikasiAdminKeDB();
        }
    };

    if (typeof window.tampilkanCustomDialog === 'function') {
        window.tampilkanCustomDialog('confirm', 'Hapus notifikasi "' + judul + '"?', null, function(isYes) {
            if (isYes) eksekusi();
        });
    } else if (confirm('Hapus notifikasi "' + judul + '"?')) {
        eksekusi();
    }
};