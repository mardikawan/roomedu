/* =========================================================================
   MODUL REKAPITULASI NILAI UJIAN, SPREADSHEET ANALISIS (0-1),
   SCANNER KAMERA LJK (OMR + TESSERACT OCR), KOREKSI MANUAL GURU,
   & FITUR "NILAI SAYA" (KHUSUS AKUN SISWA)
   ========================================================================= */

// =========================================================================
// 1. REKAP NILAI HISTORY, SPREADSHEET ANALISIS (0-1), & SCANNER LJK OCR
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

    let infoKls = (typeof window.parsePilihanKelasRekap === "function")
        ? window.parsePilihanKelasRekap(selKelas.value)
        : { parentKls: selKelas.value, subKls: "" };
    let kls = infoKls.parentKls;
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

window.ambilSemuaSiswaKelasRekap = function(namaKelas) {
    if (!namaKelas) return [];
    let setNama = new Set();
    let targetLow = String(namaKelas).trim().toLowerCase();

    let dariAdmin = (window.adminData && window.adminData[namaKelas]) ? window.adminData[namaKelas] : [];
    dariAdmin.forEach(function(n) {
        if (n && String(n).trim()) setNama.add(String(n).trim());
    });

    Object.values(window.akunSiswaData || {}).forEach(function(ak) {
        if (ak && ak.namaLengkap && String(ak.kelas || "").trim().toLowerCase() === targetLow) {
            setNama.add(String(ak.namaLengkap).trim());
        }
    });

    Object.values(window.leaderboardSiswaData || {}).forEach(function(lb) {
        if (lb && lb.namaLengkap && String(lb.kelas || "").trim().toLowerCase() === targetLow) {
            setNama.add(String(lb.namaLengkap).trim());
        }
    });

    return Array.from(setNama).sort();
};

window.parsePilihanKelasRekap = function(rawVal) {
    let raw = String(rawVal || "").trim();
    let idx = raw.indexOf("::SUB::");
    if (idx !== -1) {
        let parentKls = raw.slice(0, idx).trim();
        let subKls = raw.slice(idx + 7).trim();
        return { raw: raw, parentKls: parentKls, subKls: subKls, isSub: true, label: subKls + " (" + parentKls + ")" };
    }
    return { raw: raw, parentKls: raw, subKls: "", isSub: false, label: raw };
};

window.renderDropdownRekap = function() {
    let selKelas = document.getElementById('filter-rekap-kelas');
    let selPaket = document.getElementById('filter-rekap-paket');
    if (!selKelas || !selPaket) return;

    let kelasAktif = selKelas.value || window.kelasAktifAdmin || "";
    let kelasSet = new Set(Object.keys(window.adminData || {}));

    // Kumpulkan semua nama sub-kelas agar tidak tampil ganda di tingkat atas
    let semuaSubSet = new Set();
    Object.keys(window.adminData || {}).forEach(function(k) {
        if (typeof window.ambilKonfigKelasGabungan === "function") {
            let cfg = window.ambilKonfigKelasGabungan(k);
            (cfg.subKelas || []).forEach(function(sk) {
                if (sk) semuaSubSet.add(sk.toLowerCase());
            });
        }
    });

    Object.keys(window.adminRekapNilaiData || {}).forEach(function(k) {
        let kb = String(k || "").trim();
        if (kb && !semuaSubSet.has(kb.toLowerCase())) kelasSet.add(kb);
    });

    Object.values(window.akunSiswaData || {}).forEach(function(ak) {
        let kb = (ak && ak.kelas) ? String(ak.kelas).trim() : "";
        if (kb && !semuaSubSet.has(kb.toLowerCase())) kelasSet.add(kb);
    });

    kelasSet.add("Umum");

    let kelasArr = Array.from(kelasSet).filter(function(k) {
        return k.toLowerCase() !== "umum";
    }).sort();

    let htmlK = '<option value="">-- Pilih Kelas --</option>';
    kelasArr.forEach(function(k) {
        let cfgGab = (typeof window.ambilKonfigKelasGabungan === "function") ? window.ambilKonfigKelasGabungan(k) : { subKelas: [] };
        let subList = cfgGab.subKelas || [];
        let safeK = k.replace(/"/g, '&quot;');

        htmlK += '<option value="' + safeK + '" ' + (k === kelasAktif ? 'selected' : '') + '>' + k + (subList.length > 0 ? (' (Gabungan ' + subList.length + ' Kelas)') : '') + '</option>';

        subList.forEach(function(sk) {
            let valSub = k + '::SUB::' + sk;
            let safeValSub = valSub.replace(/"/g, '&quot;');
            htmlK += '<option value="' + safeValSub + '" ' + (valSub === kelasAktif ? 'selected' : '') + '>&nbsp;&nbsp;&nbsp;↳ ' + sk + ' (' + k + ')</option>';
        });
    });
    htmlK += '<option value="Umum" ' + (kelasAktif === "Umum" ? 'selected' : '') + '>🌍 Umum (Akun Baru / Mandiri)</option>';

    selKelas.innerHTML = htmlK;
    if (typeof window.ubahKelasRekapNilai === "function") {
        window.ubahKelasRekapNilai(true);
    }
};

window.renderRekapNilai = function() {
    let rawSelKelas = document.getElementById('filter-rekap-kelas').value;
    let infoKls = window.parsePilihanKelasRekap(rawSelKelas);
    let selKelas = infoKls.parentKls;
    let subKelasAktif = infoKls.subKls;

    let selPaket = document.getElementById('filter-rekap-paket').value;
    let tbody = document.getElementById('body-rekap-nilai');
    let thead = document.getElementById('head-rekap-nilai');
    if (!tbody) return;

    let btnHapusSemua = document.getElementById('btn-hapus-semua-rekap');
    if (btnHapusSemua) {
        btnHapusSemua.style.display = (selKelas && selPaket && !subKelasAktif) ? 'inline-block' : 'none';
    }

    if (!selKelas) {
        tbody.innerHTML = '<tr><td colspan="7" style="padding:20px; color:#7f8c8d; font-weight:bold;">Pilih Kelas di atas untuk melihat rekap nilai.</td></tr>';
        return;
    }

    let cocokSubKelas = function(namaSiswa) {
        if (!subKelasAktif) return true;
        if (typeof window.ambilSubKelasSiswa !== "function") return true;
        return window.ambilSubKelasSiswa(selKelas, namaSiswa) === subKelasAktif;
    };

    let rekapKls = (typeof window.ambilObjekRekapKelas === "function") ? window.ambilObjekRekapKelas(selKelas) : (window.adminRekapNilaiData[selKelas] || {});
    let semuaSiswaKelasRaw = (typeof window.ambilSemuaSiswaKelasRekap === "function") ? window.ambilSemuaSiswaKelasRekap(selKelas) : (window.adminData[selKelas] || []);
    let semuaSiswaKelas = semuaSiswaKelasRaw.filter(cocokSubKelas);

    if (!selPaket) {
        if (thead) thead.innerHTML = '<tr><th style="width:40px; background:#2c3e50;">No</th><th style="text-align:left; background:#2c3e50; min-width:150px;">Nama Siswa</th><th style="background:#2c3e50; width:140px;">Waktu Kumpul</th><th style="background:#2c3e50; width:160px;">Nama Ujian</th><th style="background:#2c3e50; width:90px;">Pelanggaran</th><th style="background:#2c3e50; width:80px;">Nilai Akhir</th><th style="background:#2c3e50; width:120px;">Aksi Guru</th></tr>';

        let daftarRiwayat = [];
        Object.keys(rekapKls).forEach(function(namaPkt) {
            let pktMap = rekapKls[namaPkt] || {};
            Object.keys(pktMap).forEach(function(namaSiswa) {
                let d = pktMap[namaSiswa];
                if (!d) return;
                let namaAsli = d.namaAsli || namaSiswa;
                if (!cocokSubKelas(namaAsli)) return;
                d._keySiswa = namaSiswa;
                d._namaSiswa = namaAsli;
                d._keyPaket = namaPkt;
                d._namaPaket = d.paketAsli || namaPkt;
                daftarRiwayat.push(d);
            });
        });

        if (daftarRiwayat.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="padding:20px; color:#e67e22; font-weight:bold;">Belum ada riwayat pengerjaan ujian di ' + (subKelasAktif || 'kelas ini') + '.</td></tr>';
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

            let subTag = (!subKelasAktif && typeof window.ambilSubKelasSiswa === "function") ? window.ambilSubKelasSiswa(selKelas, d._namaSiswa) : "";
            let badgeSub = subTag ? ' <span style="background:#e0f2fe; color:#0369a1; padding:1px 6px; border-radius:8px; font-size:10px; font-weight:700; margin-left:4px;">' + subTag + '</span>' : '';

            html += '<tr style="border-bottom:1px solid #eee;">' +
                '<td style="color:#7f8c8d; font-weight:bold;">' + (idx + 1) + '</td>' +
                '<td style="text-align:left; font-weight:bold; color:#2c3e50;">' + d._namaSiswa + badgeSub + '</td>' +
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

    let dataSiswaRaw = (typeof window.ambilObjekRekapPaket === "function") ? window.ambilObjekRekapPaket(selKelas, selPaket) : (rekapKls[selPaket] || {});
    let dataSiswa = {};
    Object.keys(dataSiswaRaw).forEach(function(keyNama) {
        let d = dataSiswaRaw[keyNama];
        let namaTampil = (d && d.namaAsli) ? d.namaAsli : keyNama;
        if (cocokSubKelas(namaTampil)) dataSiswa[keyNama] = d;
    });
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
        html += '<tr><td colspan="7" style="padding:20px; color:#e67e22; font-weight:bold;">Belum ada siswa dari ' + (subKelasAktif || ('kelas ' + selKelas)) + ' yang mengumpulkan ujian ' + selPaket + '.</td></tr>';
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

        let subTag = (!subKelasAktif && typeof window.ambilSubKelasSiswa === "function") ? window.ambilSubKelasSiswa(selKelas, nama) : "";
        let badgeSub = subTag ? ' <span style="background:#e0f2fe; color:#0369a1; padding:1px 6px; border-radius:8px; font-size:10px; font-weight:700; margin-left:4px;">' + subTag + '</span>' : '';

        html += '<tr style="border-bottom:1px solid #eee;">' +
            '<td style="color:#7f8c8d; font-weight:bold;">' + (noUrut++) + '</td>' +
            '<td style="text-align:left; font-weight:bold; color:#2c3e50;">' + nama + badgeSub + '</td>' +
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

    let infoKls = window.parsePilihanKelasRekap(selKelas.value);
    let kls = infoKls.parentKls;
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

// Helper: Ambil skor fraksi skala 0.00 - 1.00 untuk soal Essay / PGK
window.hitungFraksiSkorButir = function(item) {
    if (!item) return 0;
    let pDidapat = Number(item.poinDidapat !== undefined ? item.poinDidapat : (item.poin || 0)) || 0;
    let pMax = Number(item.maxPoin) || 0;
    if (pMax > 0) {
        let rasio = Math.max(0, Math.min(1, pDidapat / pMax));
        return Math.round(rasio * 100) / 100;
    }
    if (item.status === "Benar" || item.status === "Benar Sempurna" || item.isCorrect || pDidapat > 0) return 1;
    return 0;
};

// Format angka fraksi (0, 0.25, 0.5, 0.75, 1) — jika pakaiKoma = true tampil 0,25
window.formatSkorFraksiRekap = function(val, pakaiKoma) {
    let n = Math.max(0, Math.min(1, Math.round((Number(val) || 0) * 100) / 100));
    let str = Number.isInteger(n) ? String(n) : String(parseFloat(n.toFixed(2)));
    return pakaiKoma ? str.replace('.', ',') : str;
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

    let pgIndices = [], isIndices = [], essayIndices = [];
    let kunciPG = [], kunciIS = [], kunciEssay = [];

    bankSoal.forEach(function(q, idx) {
        let t = String(q.type || q.tipe || 'PG').trim().toUpperCase();
        let rawKunci = q.correct || q.kunci || [];
        if (!Array.isArray(rawKunci)) rawKunci = [rawKunci];
        let teksKunci = rawKunci.filter(Boolean).join(', ') || '-';

        if (t === 'PG' || t === 'MC' || t === 'PGK') {
            pgIndices.push(idx);
            kunciPG.push(teksKunci.toLowerCase());
        } else if (t === 'ESSAY' || t === 'ESAI' || t === 'URAIAN') {
            essayIndices.push(idx);
            kunciEssay.push(teksKunci);
        } else {
            isIndices.push(idx);
            kunciIS.push(teksKunci);
        }
    });

    let pgCount = pgIndices.length;
    let isCount = isIndices.length;
    let essayCount = essayIndices.length;
    let totalKolom = 3 + pgCount + isCount + essayCount;

    let barisHeaderAtas =
        '<tr>' +
            '<th rowspan="2" style="background:#2c3e50; color:white; padding:8px 12px; position:sticky; left:0; z-index:4;">No</th>' +
            '<th rowspan="2" style="background:#2c3e50; color:white; padding:8px 12px; position:sticky; left:40px; z-index:4; min-width:180px;">Nama Siswa</th>' +
            (pgCount > 0 ? '<th colspan="' + pgCount + '" style="background:#34495e; color:white; padding:4px;">Pilihan Ganda / PGK</th>' : '') +
            (isCount > 0 ? '<th colspan="' + isCount + '" style="background:#8e44ad; color:white; padding:4px;">Isian</th>' : '') +
            (essayCount > 0 ? '<th colspan="' + essayCount + '" style="background:#d35400; color:white; padding:4px;">Essay</th>' : '') +
            '<th rowspan="2" style="background:#2c3e50; color:white; padding:8px 12px;">Nilai Akhir</th>' +
        '</tr><tr>';

    for (let i = 1; i <= pgCount; i++) {
        barisHeaderAtas += '<th style="background:#bdc3c7; color:#2c3e50; min-width:28px; font-size:11px;">' + i + '</th>';
    }
    for (let i = 1; i <= isCount; i++) {
        barisHeaderAtas += '<th style="background:#d2b4de; color:#4a235a; min-width:44px; font-size:11px;">' + i + '</th>';
    }
    for (let i = 1; i <= essayCount; i++) {
        barisHeaderAtas += '<th style="background:#f5cba7; color:#784212; min-width:54px; font-size:11px;">' + (isCount + i) + '</th>';
    }
    barisHeaderAtas += '</tr>';

    let htmlBarisKunci =
        '<tr style="background:#fef9e7; border-bottom:2px solid #f39c12;">' +
            '<td style="background:#fef9e7; color:#d35400; font-weight:900; position:sticky; left:0; z-index:4; border-right:1px solid #f9e79f;">🔑</td>' +
            '<td style="background:#fef9e7; color:#d35400; font-weight:900; text-align:left; position:sticky; left:40px; z-index:4; border-right:2px solid #f39c12;">KUNCI JAWABAN</td>';

    kunciPG.forEach(function(k) {
        htmlBarisKunci += '<td style="background:#fef9e7; color:#d35400; font-weight:900; font-size:12px;">' + k + '</td>';
    });
    kunciIS.concat(kunciEssay).forEach(function(k) {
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
        let nStr = !isNaN(n) ? String(parseFloat(n.toFixed(1))) : '-';

        bodyHtml += '<tr>' +
            '<td style="font-weight:bold; color:#7f8c8d; position:sticky; left:0; background:white; z-index:2; border-right:1px solid #cbd5e1;">' + (idx + 1) + '</td>' +
            '<td style="font-weight:bold; color:#1e293b; text-align:left; position:sticky; left:40px; background:white; z-index:2; border-right:2px solid #cbd5e1;">' + s._namaSiswa + '</td>';

        // 1. Pilihan Ganda / PGK -> Huruf jawaban siswa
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

        // 2. Isian -> Skor 0 / 1
        isIndices.forEach(function(origIdx) {
            let item = d[origIdx];
            let skorIs = window.hitungFraksiSkorButir(item) > 0 ? 1 : 0;
            let fullAns = item ? String(item.jawabanSiswa || item.jawabSiswa || item.answer || "-") : "-";
            bodyHtml += '<td style="font-size:12.5px; font-weight:800; color:' + (skorIs ? '#155724' : '#721c24') + '; background:' + (skorIs ? '#eafaf1' : '#fdf2f2') + ';" title="Jawaban: ' + fullAns.replace(/"/g, '&quot;') + '">' + skorIs + '</td>';
        });

        // 3. Essay -> Skor fraksi skala 0,00 - 1,00
        essayIndices.forEach(function(origIdx) {
            let item = d[origIdx];
            let frak = window.hitungFraksiSkorButir(item);
            let frakStr = window.formatSkorFraksiRekap(frak, true);
            let fullAns = item ? String(item.jawabanSiswa || item.jawabSiswa || item.answer || "-") : "-";
            let bgE = frak >= 1 ? '#eafaf1' : (frak > 0 ? '#fef9e7' : '#fdf2f2');
            let colE = frak >= 1 ? '#155724' : (frak > 0 ? '#b45309' : '#721c24');
            bodyHtml += '<td style="font-size:12.5px; font-weight:800; color:' + colE + '; background:' + bgE + ';" title="Jawaban: ' + fullAns.replace(/"/g, '&quot;') + '">' + frakStr + '</td>';
        });

        bodyHtml += '<td style="font-weight:900; font-size:14px; color:' + ((!isNaN(n) && n >= 70) ? '#27ae60' : '#c0392b') + ';">' + nStr + '</td></tr>';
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

    let infoKls = window.parsePilihanKelasRekap(selKelas.value);
    let kls = infoKls.parentKls;
    let subKls = infoKls.subKls;
    let pkt = selSpr.value;
    let rekapKls = (typeof window.ambilObjekRekapKelas === "function") ? window.ambilObjekRekapKelas(kls) : (window.adminRekapNilaiData[kls] || {});
    let semuaKeyPaket = Object.keys(rekapKls).sort();

    let saringSubObj = function(paketObj) {
        if (!subKls || typeof window.ambilSubKelasSiswa !== "function") return paketObj || {};
        let out = {};
        Object.keys(paketObj || {}).forEach(function(nmKey) {
            let item = paketObj[nmKey];
            let nmAsli = (item && item.namaAsli) ? item.namaAsli : nmKey;
            if (window.ambilSubKelasSiswa(kls, nmAsli) === subKls) out[nmKey] = item;
        });
        return out;
    };

    if (semuaKeyPaket.length === 0) {
        thead.innerHTML = '';
        tbody.innerHTML = '<tr><td style="padding:20px; color:#e67e22; font-weight:bold;">Tidak ada data ujian untuk ditampilkan.</td></tr>';
        return;
    }

    if (!pkt || pkt === "SEMUA_GABUNGAN") {
        thead.innerHTML = '';
        let gabunganBody = '';
        semuaKeyPaket.forEach(function(namaPkt, idx) {
            let paketObj = saringSubObj(rekapKls[namaPkt] || {});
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
        let paketObjRaw = (typeof window.ambilObjekRekapPaket === "function") ? window.ambilObjekRekapPaket(kls, pkt) : (rekapKls[pkt] || {});
        let paketObj = saringSubObj(paketObjRaw);
        let blok = window.bangunBlokTabelSatuPaketSpreadsheet(kls, pkt, paketObj, false);
        thead.innerHTML = blok.headHtml;
        tbody.innerHTML = blok.bodyHtml || '<tr><td style="padding:20px; color:#e67e22; font-weight:bold;">Tidak ada data ujian untuk ditampilkan.</td></tr>';
    }
};

window.exportCSVSpreadsheet = function() {
    let rawKls = document.getElementById('filter-rekap-kelas').value;
    let infoKls = window.parsePilihanKelasRekap(rawKls);
    let labelFile = infoKls.isSub ? infoKls.subKls : infoKls.parentKls;
    let pkt = document.getElementById('filter-spreadsheet-paket').value;
    let table = document.getElementById('tabel-spreadsheet-excel');
    if (!table || !labelFile) return;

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

    let csvString = csv.join('\n');
    let blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    let url = URL.createObjectURL(blob);
    let link = document.createElement("a");
    link.href = url;
    link.download = 'Spreadsheet_Nilai_' + labelFile.replace(/\s+/g, '_') + (pkt ? '_' + pkt : '_Semua') + '.csv';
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
    let rawSelKelas = document.getElementById('filter-rekap-kelas').value;
    let infoKls = window.parsePilihanKelasRekap(rawSelKelas);
    let selKelas = infoKls.parentKls;
    let subKls = infoKls.subKls;
    let selPaket = document.getElementById('filter-rekap-paket').value;

    if (!selKelas || !selPaket) return alert("Pilih Kelas dan Spesifik 1 Paket Ujian terlebih dahulu untuk mengekspor Rekap Ujian!");

    let rekapPaket = (typeof window.ambilObjekRekapPaket === "function")
        ? window.ambilObjekRekapPaket(selKelas, selPaket)
        : (window.adminRekapNilaiData[selKelas] ? window.adminRekapNilaiData[selKelas][selPaket] : {});
    let siswaArr = Object.keys(rekapPaket || {}).map(function(k) {
        let item = Object.assign({}, rekapPaket[k]);
        if (!item.namaAsli) item.namaAsli = k;
        return item;
    }).filter(function(item) {
        if (!subKls || typeof window.ambilSubKelasSiswa !== "function") return true;
        return window.ambilSubKelasSiswa(selKelas, item.namaAsli) === subKls;
    });

    if (siswaArr.length === 0) return alert("Tidak ada data nilai untuk diekspor!");

    let namaPaketAsli = (siswaArr[0] && siswaArr[0].paketAsli) ? siswaArr[0].paketAsli : selPaket;
    let safePkt = (typeof window.sanitasiKeyRekapFirebase === "function") ? window.sanitasiKeyRekapFirebase(namaPaketAsli) : namaPaketAsli;
    let bankPaket = (window.adminBankUjianData && (window.adminBankUjianData[selPaket] || window.adminBankUjianData[namaPaketAsli] || window.adminBankUjianData[safePkt])) || {};
    let bankSoal = Array.isArray(bankPaket.soal) ? bankPaket.soal : [];
    if (bankSoal.length === 0 && siswaArr.length > 0) {
        let refD = siswaArr[0].detail || siswaArr[0].rincian || [];
        bankSoal = refD.slice().sort(function(a, b) { return (Number(a.nomor) || 0) - (Number(b.nomor) || 0); }).map(function(x) {
            return { question: x.soal || '', type: x.tipe || x.type || 'PG', correct: x.kunci || [] };
        });
    }

    let pgIndices = [], isIndices = [], essayIndices = [];
    let kunciPG = [], kunciIS = [], kunciEssay = [];

    bankSoal.forEach(function(q, idx) {
        let t = String(q.type || q.tipe || 'PG').trim().toUpperCase();
        let rawK = q.correct || q.kunci || [];
        if (!Array.isArray(rawK)) rawK = [rawK];
        let teksK = rawK.filter(Boolean).join(', ') || '-';
        if (t === 'PG' || t === 'PGK' || t === 'MC') {
            pgIndices.push(idx);
            kunciPG.push(teksK.toLowerCase());
        } else if (t === 'ESSAY' || t === 'ESAI' || t === 'URAIAN') {
            essayIndices.push(idx);
            kunciEssay.push(teksK);
        } else {
            isIndices.push(idx);
            kunciIS.push(teksK);
        }
    });

    let pgCount = pgIndices.length;
    let isCount = isIndices.length;
    let essayCount = essayIndices.length;
    let totalSoal = pgCount + isCount + essayCount;
    let colspanJawaban = Math.max(1, totalSoal);
    let topColspan = 2 + colspanJawaban + 1;

    let esc = function(s) {
        return String(s === undefined || s === null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    };

    let html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">';
    html += '<head><meta charset="utf-8"><style>' +
        'table { border-collapse: collapse; font-family: Calibri, sans-serif; font-size: 11pt; }' +
        'th, td { border: 1px solid #000000; padding: 5px 6px; text-align: center; vertical-align: middle; }' +
        '.text-left { text-align: left; }' +
        '.bg-header { background-color: #f2f2f2; font-weight: bold; text-align: center; }' +
        '.bg-title { font-size: 15pt; font-weight: bold; border: none; text-align: center; }' +
        '.no-border { border: none; }' +
    '</style></head><body>';

    html += '<table>';
    html += '<tr><td colspan="' + topColspan + '" class="bg-title">Rekapitulasi Ujian Siswa</td></tr>';
    html += '<tr><td colspan="' + topColspan + '" class="no-border"></td></tr>';
    html += '<tr><td colspan="2" class="text-left bg-header">Kelas: ' + esc(selKelas) + '</td><td colspan="' + colspanJawaban + '" class="bg-header">Ujian: ' + esc(namaPaketAsli) + '</td><td class="bg-header">Total: ' + totalSoal + ' Soal</td></tr>';
    html += '<tr><td colspan="' + topColspan + '" class="no-border"></td></tr>';

    html += '<tr><td rowspan="2" class="bg-header" style="width:40px;">No</td><td rowspan="2" class="bg-header text-left" style="width:200px;">Nama Siswa</td>';
    if (pgCount > 0) html += '<td colspan="' + pgCount + '" class="bg-header">Pilihan Ganda / PGK</td>';
    if (isCount > 0) html += '<td colspan="' + isCount + '" class="bg-header">Isian</td>';
    if (essayCount > 0) html += '<td colspan="' + essayCount + '" class="bg-header">Essay</td>';
    html += '<td rowspan="2" class="bg-header" style="width:80px;">Nilai Akhir</td></tr><tr>';

    for (let i = 1; i <= pgCount; i++) html += '<td class="bg-header">' + i + '</td>';
    for (let i = 1; i <= isCount; i++) html += '<td class="bg-header">' + i + '</td>';
    for (let i = 1; i <= essayCount; i++) html += '<td class="bg-header">' + (isCount + i) + '</td>';
    html += '</tr>';

    html += '<tr><td class="bg-header">🔑</td><td class="bg-header text-left">KUNCI JAWABAN</td>';
    kunciPG.forEach(function(k) { html += '<td class="bg-header" style="color:#d35400;">' + esc(k) + '</td>'; });
    kunciIS.forEach(function(k) { html += '<td class="bg-header" style="color:#d35400;">' + esc(k) + '</td>'; });
    kunciEssay.forEach(function(k) { html += '<td class="bg-header" style="color:#d35400;">' + esc(k) + '</td>'; });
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
        let nilaiStr = !isNaN(n) ? String(parseFloat(n.toFixed(1))) : '-';

        html += '<tr><td>' + (idx + 1) + '</td><td class="text-left">' + esc(s.namaAsli) + '</td>';

        // 1. Pilihan Ganda / PGK -> Huruf jawaban siswa
        pgIndices.forEach(function(origIdx) {
            let itemJwb = d[origIdx];
            let ansStr = itemJwb ? (itemJwb.jawabSiswa !== undefined ? itemJwb.jawabSiswa : (itemJwb.jawabanSiswa || '-')) : '-';
            if (Array.isArray(ansStr)) ansStr = ansStr.join(',');
            html += '<td>' + esc(String(ansStr).toLowerCase()) + '</td>';
        });

        // 2. Isian -> Skor 0 / 1
        isIndices.forEach(function(origIdx) {
            let skorIs = window.hitungFraksiSkorButir(d[origIdx]) > 0 ? 1 : 0;
            html += '<td>' + skorIs + '</td>';
        });

        // 3. Essay -> Skor skala 0.00 - 1.00 (format numerik agar bisa langsung diolah di Excel)
        essayIndices.forEach(function(origIdx) {
            let frak = window.hitungFraksiSkorButir(d[origIdx]);
            let frakNum = window.formatSkorFraksiRekap(frak, false);
            html += '<td style="mso-number-format:\'General\';">' + frakNum + '</td>';
        });

        html += '<td style="font-weight:bold; mso-number-format:\'General\';">' + nilaiStr + '</td></tr>';
    });

    html += '</table></body></html>';

    let blob = new Blob(['\ufeff', html], { type: 'application/vnd.ms-excel' });
    let url = URL.createObjectURL(blob);
    let link = document.createElement("a");
    link.href = url;
    link.download = 'Rekap_Ujian_' + (subKls || selKelas).replace(/\s+/g, '_') + '_' + namaPaketAsli.replace(/\s+/g, '_') + '.xls';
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

            kandidatKelas.forEach(function(kKey) {
                if (window.adminRekapNilaiData[kKey]) {
                    kandidatPaket.forEach(function(pKey) {
                        delete window.adminRekapNilaiData[kKey][pKey];
                    });
                }
            });
        }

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
window._ljkScannerV2Files = {};

window.ambilKonfigLayoutLJKSinkron = function(jmlPG, jmlIS) {
    if (typeof window.hitungKonfigurasiLayoutLJK === 'function') {
        return window.hitungKonfigurasiLayoutLJK(jmlPG, jmlIS);
    }
    let pg = Math.max(0, parseInt(jmlPG, 10) || 0);
    let is = Math.max(0, parseInt(jmlIS, 10) || 0);
    let pages = [];
    if (pg > 0 && pg <= 40 && is <= 20) {
        pages.push({
            mode: is > 0 ? 'split' : 'pg-single',
            pgLeft: { start: 1, end: pg, count: pg },
            pgRight: null,
            isBlock: is > 0 ? { start: pg + 1, end: pg + is, count: is, boxes: 20 } : null
        });
        return { pg: pg, is: is, pages: pages };
    }
    let offP = 0;
    while (offP < pg) {
        let lS = offP + 1, lE = Math.min(pg, offP + 40);
        let rS = offP + 41, rE = Math.min(pg, offP + 80);
        let hasR = rE >= rS;
        pages.push({
            mode: hasR ? 'pg-double' : 'pg-single',
            pgLeft: { start: lS, end: lE, count: lE - lS + 1 },
            pgRight: hasR ? { start: rS, end: rE, count: rE - rS + 1 } : null,
            isBlock: null
        });
        offP += 80;
    }
    let offI = 0;
    while (offI < is) {
        let chunk = Math.min(30, is - offI);
        pages.push({
            mode: 'is-full',
            pgLeft: null,
            pgRight: null,
            isBlock: { start: pg + 1 + offI, end: pg + offI + chunk, count: chunk, boxes: 20 }
        });
        offI += chunk;
    }
    return { pg: pg, is: is, pages: pages };
};

// Membuka Modal Scanner LJK Sinkron (Otomatis Menyesuaikan Jumlah Nomor PG & IS + Multi-Halaman)
window.triggerUploadLJK = function(kelas, paket, nama) {
    window.targetUploadLJK = { kelas: kelas, paket: paket, nama: nama };
    window._ljkScannerV2Files = {};

    let safePaket = window.sanitasiKeyRekapFirebase(paket);
    let paketData = (window.adminBankUjianData && (window.adminBankUjianData[paket] || window.adminBankUjianData[safePaket])) || null;
    if (!paketData || !paketData.soal) {
        return alert('⚠️ Bank soal tidak ditemukan untuk paket "' + paket + '".');
    }

    let soalArr = window.normalisasiSoalUjianCBT(paketData.soal);
    let defPG = soalArr.filter(function(q) { return q.type === 'PG' || q.type === 'PGK'; }).length;
    let defIS = soalArr.filter(function(q) { return q.type === 'IS'; }).length;
    let defEssay = soalArr.filter(function(q) { return q.type === 'Essay'; }).length;

    let oldM = document.getElementById('modal-scanner-ljk-v2');
    if (oldM) oldM.remove();

    let modal = document.createElement('div');
    modal.id = 'modal-scanner-ljk-v2';
    modal.className = 'modal-overlay';
    modal.style.cssText = 'display:flex; z-index:10000150;';

    function tutupModalScan() {
        modal.remove();
        if (typeof window.sinkronkanKunciScrollModal === 'function') window.sinkronkanKunciScrollModal();
    }
    modal.onclick = function(e) { if (e.target === modal) tutupModalScan(); };

    let escH = function(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

    modal.innerHTML =
        '<div class="modal-box" style="width:510px; max-width:95vw; border-radius:14px; overflow:hidden; box-shadow:0 20px 44px rgba(0,0,0,0.35);">' +
            '<div class="modal-header" style="background:linear-gradient(135deg,#0b3954,#6d28d9); color:#ffffff; padding:14px 18px;">' +
                '<div>' +
                    '<h3 style="margin:0; font-size:15.5px;">📷 Scanner LJK Sinkron (PG + IS Kotak Huruf)</h3>' +
                    '<div style="font-size:11px; color:#ddd6fe; margin-top:2px;">👤 ' + escH(nama) + ' (' + escH(kelas) + ') • ' + escH(paket) + '</div>' +
                '</div>' +
                '<button type="button" id="btn-x-scan-ljk-v2" class="close-btn" style="color:#ffffff;">✕</button>' +
            '</div>' +
            '<div class="modal-body" style="padding:16px 18px; background:#f8fafc; display:flex; flex-direction:column; gap:12px;">' +
                '<div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:10px; padding:11px 12px;">' +
                    '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">' +
                        '<span style="font-size:11.5px; font-weight:800; color:#0b3954;">1. Jumlah Nomor pada Kertas LJK</span>' +
                        '<div style="display:flex; gap:5px;">' +
                            '<button type="button" id="btn-scan-preset-soal" style="border:1px solid #cbd5e1; background:#f1f5f9; color:#334155; border-radius:6px; padding:2px 8px; font-size:10px; font-weight:700; cursor:pointer;">↺ Sesuai Soal (' + defPG + ' PG, ' + defIS + ' IS' + (defEssay > 0 ? ', ' + defEssay + ' Essay' : '') + ')</button>' +
                            '<button type="button" id="btn-scan-preset-40" style="border:1px solid #cbd5e1; background:#f1f5f9; color:#334155; border-radius:6px; padding:2px 8px; font-size:10px; font-weight:700; cursor:pointer;">40 PG + 20 IS</button>' +
                        '</div>' +
                    '</div>' +
                    '<div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">' +
                        '<label style="font-size:11.5px; font-weight:700; color:#334155; display:inline-flex; align-items:center; gap:5px;">Baris PG: <input type="number" id="scan-ljk-pg" min="0" max="120" value="' + defPG + '" style="width:58px; padding:4px 6px; border:1.5px solid #0284c7; border-radius:6px; text-align:center; font-weight:800;"></label>' +
                        '<label style="font-size:11.5px; font-weight:700; color:#334155; display:inline-flex; align-items:center; gap:5px;">Baris IS: <input type="number" id="scan-ljk-is" min="0" max="80" value="' + defIS + '" style="width:58px; padding:4px 6px; border:1.5px solid #0284c7; border-radius:6px; text-align:center; font-weight:800;"></label>' +
                        '<label style="font-size:11.5px; font-weight:700; color:#334155; display:inline-flex; align-items:center; gap:5px;">Kotak/Baris IS: <input type="number" id="scan-ljk-boxes" min="8" max="26" value="20" style="width:54px; padding:4px 6px; border:1.5px solid #7c3aed; border-radius:6px; text-align:center; font-weight:800;"></label>' +
                    '</div>' +
                    '<div id="scan-ljk-layout-info" style="margin-top:8px; background:#eff6ff; border:1px dashed #93c5fd; border-radius:7px; padding:6px 9px; font-size:11px; color:#1d4ed8; font-weight:700; line-height:1.4;"></div>' +
                '</div>' +

                '<div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:10px; padding:11px 12px;">' +
                    '<div style="font-size:11.5px; font-weight:800; color:#0b3954; margin-bottom:8px;">2. Ambil Foto / Upload Lembar LJK</div>' +
                    '<div id="scan-ljk-slots-container" style="display:flex; flex-direction:column; gap:8px;"></div>' +
                    '<div style="font-size:10.5px; color:#64748b; margin-top:7px;">💡 Tips: Foto tegak lurus dari atas, terang merata, seluruh bingkai hitam tabel terlihat utuh.</div>' +
                '</div>' +

                '<div style="display:flex; justify-content:flex-end; gap:8px;">' +
                    '<button type="button" id="btn-batal-scan-ljk-v2" class="btn-action" style="background:#64748b; width:auto; padding:9px 16px; font-size:12px;">Batal</button>' +
                    '<button type="button" id="btn-mulai-scan-ljk-v2" class="btn-action" style="background:#16a34a; width:auto; padding:9px 20px; font-size:12.5px; font-weight:800;">🚀 Pindai LJK Sekarang</button>' +
                '</div>' +
            '</div>' +
        '</div>';

    document.body.appendChild(modal);
    if (typeof window.sinkronkanKunciScrollModal === 'function') window.sinkronkanKunciScrollModal();

    let inpPg = document.getElementById('scan-ljk-pg');
    let inpIs = document.getElementById('scan-ljk-is');
    let inpBoxes = document.getElementById('scan-ljk-boxes');
    let infoBox = document.getElementById('scan-ljk-layout-info');
    let slotsBox = document.getElementById('scan-ljk-slots-container');

    function renderSlotsScan(autoUpdateBoxes) {
        let pgVal = Math.max(0, Math.min(120, parseInt(inpPg.value, 10) || 0));
        let isVal = Math.max(0, Math.min(80, parseInt(inpIs.value, 10) || 0));
        let cfg = window.ambilKonfigLayoutLJKSinkron(pgVal, isVal);

        let firstIsPage = cfg.pages.find(function(p) { return Boolean(p.isBlock); });
        if (autoUpdateBoxes && firstIsPage) {
            inpBoxes.value = String(firstIsPage.isBlock.boxes);
        }
        let customBoxes = Math.max(8, Math.min(26, parseInt(inpBoxes.value, 10) || 16));
        cfg.pages.forEach(function(p) {
            if (p.isBlock) p.isBlock.boxes = customBoxes;
        });

        if (infoBox) {
            infoBox.innerText = cfg.pages.length > 0
                ? cfg.pages.map(function(p, idx) {
                    if (p.mode === 'split') return 'Hal ' + (idx + 1) + ': Kiri PG 1–' + p.pgLeft.end + ' • Kanan IS ' + p.isBlock.start + '–' + p.isBlock.end + ' (' + p.isBlock.boxes + ' kotak)';
                    if (p.mode === 'pg-double') return 'Hal ' + (idx + 1) + ': PG Kiri ' + p.pgLeft.start + '–' + p.pgLeft.end + ' & Kanan ' + p.pgRight.start + '–' + p.pgRight.end;
                    if (p.mode === 'pg-single') return 'Hal ' + (idx + 1) + ': PG ' + p.pgLeft.start + '–' + p.pgLeft.end;
                    return 'Hal ' + (idx + 1) + ': IS Penuh ' + p.isBlock.start + '–' + p.isBlock.end + ' (' + p.isBlock.boxes + ' kotak)';
                }).join(' | ')
                : 'Masukkan jumlah PG atau IS minimal 1.';
        }

        if (slotsBox) {
            let htmlS = '';
            cfg.pages.forEach(function(p, idx) {
                let labelHal = p.mode === 'split'
                    ? ('Halaman ' + (idx + 1) + ' (PG + IS Kotak)')
                    : (p.mode === 'is-full' ? ('Halaman ' + (idx + 1) + ' (IS Kotak No. ' + p.isBlock.start + '–' + p.isBlock.end + ')') : ('Halaman ' + (idx + 1) + ' (PG No. ' + p.pgLeft.start + '–' + (p.pgRight ? p.pgRight.end : p.pgLeft.end) + ')'));
                let fileExist = window._ljkScannerV2Files[idx];
                htmlS +=
                    '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:8px 10px;">' +
                        '<div style="min-width:0; flex:1;">' +
                            '<div style="font-size:12px; font-weight:800; color:#1e293b;">📄 ' + labelHal + '</div>' +
                            '<div id="scan-slot-status-' + idx + '" style="font-size:10.5px; color:' + (fileExist ? '#15803d' : '#64748b') + '; font-weight:700; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' +
                                (fileExist ? ('✅ ' + escH(fileExist.name)) : 'Belum ada foto dipilih') +
                            '</div>' +
                        '</div>' +
                        '<label style="background:#7c3aed; color:#fff; padding:6px 12px; border-radius:16px; font-size:11px; font-weight:800; cursor:pointer; white-space:nowrap;">' +
                            '📷 Pilih Foto' +
                            '<input type="file" accept="image/*" data-slot="' + idx + '" class="inp-scan-slot-file" style="display:none;">' +
                        '</label>' +
                    '</div>';
            });
            slotsBox.innerHTML = htmlS;

            slotsBox.querySelectorAll('.inp-scan-slot-file').forEach(function(inpFile) {
                inpFile.onchange = function() {
                    let sIdx = parseInt(this.getAttribute('data-slot'), 10);
                    let f = this.files && this.files[0];
                    if (!f) return;
                    window._ljkScannerV2Files[sIdx] = f;
                    let stEl = document.getElementById('scan-slot-status-' + sIdx);
                    if (stEl) {
                        stEl.style.color = '#15803d';
                        stEl.innerText = '✅ ' + f.name;
                    }
                    // Jika LJK hanya 1 halaman, langsung pindai otomatis begitu foto dipilih agar cepat
                    if (cfg.pages.length === 1) {
                        let pgN = Math.max(0, parseInt(inpPg.value, 10) || 0);
                        let isN = Math.max(0, parseInt(inpIs.value, 10) || 0);
                        let bxN = Math.max(8, Math.min(26, parseInt(inpBoxes.value, 10) || 16));
                        tutupModalScan();
                        window.jalankanScanLJKSinkron([f], pgN, isN, bxN);
                    }
                };
            });
        }
    }

    inpPg.addEventListener('input', function() { renderSlotsScan(true); });
    inpIs.addEventListener('input', function() { renderSlotsScan(true); });
    inpBoxes.addEventListener('input', function() { renderSlotsScan(false); });
    document.getElementById('btn-scan-preset-soal').onclick = function() {
        inpPg.value = String(defPG); inpIs.value = String(defIS); renderSlotsScan(true);
    };
    document.getElementById('btn-scan-preset-40').onclick = function() {
        inpPg.value = '40'; inpIs.value = '20'; renderSlotsScan(true);
    };
    document.getElementById('btn-x-scan-ljk-v2').onclick = tutupModalScan;
    document.getElementById('btn-batal-scan-ljk-v2').onclick = tutupModalScan;
    document.getElementById('btn-mulai-scan-ljk-v2').onclick = function() {
        let pgN = Math.max(0, parseInt(inpPg.value, 10) || 0);
        let isN = Math.max(0, parseInt(inpIs.value, 10) || 0);
        let bxN = Math.max(8, Math.min(26, parseInt(inpBoxes.value, 10) || 16));
        let cfg = window.ambilKonfigLayoutLJKSinkron(pgN, isN);
        let filesArr = cfg.pages.map(function(p, idx) { return window._ljkScannerV2Files[idx] || null; });
        if (!filesArr.some(Boolean)) {
            return alert('⚠️ Pilih minimal 1 foto LJK terlebih dahulu!');
        }
        tutupModalScan();
        window.jalankanScanLJKSinkron(filesArr, pgN, isN, bxN);
    };

    renderSlotsScan(true);
};

// --- MESIN PENGOLAH CITRA, DETEKSI TABEL DINAMIS, OMR PG, & OCR IS KOTAK PER HURUF ---
window.buatIntegralImageGray = function(gray, w, h) {
    let stride = w + 1;
    let sat = new Int32Array(stride * (h + 1));
    for (let y = 0; y < h; y++) {
        let rowSum = 0;
        let yOff = y * w;
        let satRow = (y + 1) * stride;
        let satPrev = y * stride;
        for (let x = 0; x < w; x++) {
            rowSum += gray[yOff + x];
            sat[satRow + x + 1] = sat[satPrev + x + 1] + rowSum;
        }
    }
    return sat;
};

window.binarisasiAdaptifLJK = function(gray, sat, w, h, radius, offsetC) {
    let stride = w + 1;
    let bin = new Uint8Array(w * h);
    let r = radius || 18;
    let c = offsetC || 14;

    for (let y = 0; y < h; y++) {
        let y1 = y - r; if (y1 < 0) y1 = 0;
        let y2 = y + r; if (y2 >= h) y2 = h - 1;
        let rowY1 = y1 * stride;
        let rowY2 = (y2 + 1) * stride;
        let dy = y2 - y1 + 1;
        let outRow = y * w;

        for (let x = 0; x < w; x++) {
            let x1 = x - r; if (x1 < 0) x1 = 0;
            let x2 = x + r; if (x2 >= w) x2 = w - 1;
            let sum = sat[rowY2 + x2 + 1] - sat[rowY1 + x2 + 1] - sat[rowY2 + x1] + sat[rowY1 + x1];
            let mean = sum / (dy * (x2 - x1 + 1));
            bin[outRow + x] = (gray[outRow + x] < (mean - c)) ? 1 : 0;
        }
    }
    return bin;
};

window.cariPuncakProyeksi = function(arr, startIdx, endIdx, threshold, minGap) {
    let peaks = [];
    let s = Math.max(0, startIdx);
    let e = Math.min(arr.length - 1, endIdx);
    let i = s;
    while (i <= e) {
        if (arr[i] >= threshold) {
            let bestIdx = i;
            let bestVal = arr[i];
            let j = i + 1;
            while (j <= e && (j - bestIdx) <= minGap) {
                if (arr[j] > bestVal) {
                    bestVal = arr[j];
                    bestIdx = j;
                }
                j++;
            }
            peaks.push({ idx: bestIdx, val: bestVal });
            i = bestIdx + minGap;
        } else {
            i++;
        }
    }
    return peaks;
};

window.snapGarisKePuncak = function(peaks, expected, tol) {
    let best = expected;
    let bestScore = -1;
    for (let i = 0; i < peaks.length; i++) {
        let dist = Math.abs(peaks[i].idx - expected);
        if (dist <= tol && peaks[i].val > bestScore) {
            bestScore = peaks[i].val;
            best = peaks[i].idx;
        }
    }
    return Math.round(best);
};

// Detektor Tabel Universal: Menemukan batas [left, right, top, bottom] secara dinamis untuk jumlah baris berapa pun (1..40)
window.deteksiSatuTabelLJK = function(bin, w, h, xMinFrac, xMaxFrac, numDataRows, minTableWidthFrac, isRectified) {
    let xMin = Math.max(2, Math.round(w * xMinFrac));
    let xMax = Math.min(w - 3, Math.round(w * xMaxFrac));
    let yScanTop = isRectified ? Math.round(h * 0.01) : Math.round(h * 0.10);
    let yScanBot = Math.round(h * 0.985);
    // Gunakan lebar kanvas (w) sebagai patokan proporsi agar akurat meski jumlah baris PG & IS sangat berbeda
    let minRunLen = isRectified
        ? Math.max(34, Math.round(w * Math.min(0.28, (numDataRows + 1) * 0.015)))
        : Math.max(46, Math.round(h * Math.min(0.18, Math.max(0.045, (numDataRows + 1) * 0.011))));

    let borderCandidates = [];
    for (let x = xMin; x <= xMax; x++) {
        let bestLen = 0, bestStart = 0, bestEnd = 0;
        let curStart = -1, gap = 0;

        for (let y = yScanTop; y <= yScanBot; y++) {
            let yOff = y * w;
            let hit = bin[yOff + x] || bin[yOff + x - 1] || bin[yOff + x + 1];
            if (hit) {
                if (curStart === -1) curStart = y;
                gap = 0;
            } else if (curStart !== -1) {
                gap++;
                if (gap > 4) {
                    let runEnd = y - gap;
                    let len = runEnd - curStart;
                    if (len > bestLen) { bestLen = len; bestStart = curStart; bestEnd = runEnd; }
                    curStart = -1;
                    gap = 0;
                }
            }
        }
        if (curStart !== -1) {
            let runEnd = yScanBot - gap;
            let len = runEnd - curStart;
            if (len > bestLen) { bestLen = len; bestStart = curStart; bestEnd = runEnd; }
        }
        if (bestLen >= minRunLen) {
            borderCandidates.push({ x: x, len: bestLen, top: bestStart, bot: bestEnd });
        }
    }

    let tLeft = Math.round(w * (xMinFrac + 0.02));
    let tRight = Math.round(w * (xMaxFrac - 0.02));
    let tTop = Math.round(h * 0.18);
    let tBot = Math.round(h * 0.85);

    if (borderCandidates.length >= 2) {
        let maxLenFound = borderCandidates.reduce(function(m, c) { return Math.max(m, c.len); }, 0);
        let strongLines = borderCandidates.filter(function(c) { return c.len >= maxLenFound * 0.68; });
        if (strongLines.length >= 2) {
            let first = strongLines[0];
            let last = strongLines[strongLines.length - 1];
            if ((last.x - first.x) >= w * (minTableWidthFrac || 0.16)) {
                tLeft = first.x;
                tRight = last.x;
                tTop = Math.min(first.top, last.top);
                tBot = Math.max(first.bot, last.bot);
            }
        }
    }

    // Hitung kemiringan (slant) tepi kiri tabel
    let tH = Math.max(30, tBot - tTop);
    let cariBatasKiriSub = function(yA, yB, xCenter) {
        let bestX = xCenter, bestV = -1;
        let rX = Math.max(6, Math.round(w * 0.018));
        for (let x = Math.max(0, xCenter - rX); x <= Math.min(w - 1, xCenter + rX); x++) {
            let c = 0;
            for (let y = yA; y < yB; y++) if (bin[y * w + x]) c++;
            if (c > bestV) { bestV = c; bestX = x; }
        }
        return bestX;
    };
    let topX = cariBatasKiriSub(tTop + Math.round(tH * 0.05), tTop + Math.round(tH * 0.30), tLeft);
    let botX = cariBatasKiriSub(tTop + Math.round(tH * 0.70), tTop + Math.round(tH * 0.95), tLeft);
    let slantPerY = (botX - topX) / Math.max(1, tH * 0.65);
    if (Math.abs(slantPerY) > 0.07) slantPerY = 0;
    let refY = (tTop + tBot) / 2;

    // Proyeksi horizontal di dalam tabel untuk menangkap batas setiap baris secara presisi
    let yLo = Math.max(2, tTop - 12);
    let yHi = Math.min(h - 3, tBot + 12);
    let hProj = new Float32Array(h);
    for (let y = yLo; y <= yHi; y++) {
        let shift = Math.round((y - refY) * slantPerY);
        let x1 = Math.max(0, tLeft + shift + 3);
        let x2 = Math.min(w - 1, tRight + shift - 3);
        let cnt = 0;
        for (let x = x1; x <= x2; x++) if (bin[y * w + x]) cnt++;
        hProj[y] = cnt / Math.max(1, x2 - x1);
    }

    let estRowH = tH / Math.max(1, numDataRows + 1);
    let minGapH = Math.max(4, Math.round(estRowH * 0.45));
    let hPeaks = window.cariPuncakProyeksi(hProj, yLo, yHi, 0.42, minGapH);

    if (hPeaks.length >= 2) {
        tTop = hPeaks[0].idx;
        tBot = hPeaks[hPeaks.length - 1].idx;
    }

    // Lewati 1 baris header ("NO | A B C D E" atau "NO | JAWABAN")
    let dataTop = tTop + ((tBot - tTop) / (numDataRows + 1));
    if (hPeaks.length >= 2) {
        let firstGap = hPeaks[1].idx - hPeaks[0].idx;
        let expectedH = (tBot - tTop) / (numDataRows + 1);
        if (firstGap >= expectedH * 0.55 && firstGap <= expectedH * 1.9) {
            dataTop = hPeaks[1].idx;
        }
    }

    let rowY = [];
    let step = (tBot - dataTop) / Math.max(1, numDataRows);
    for (let r = 0; r <= numDataRows; r++) {
        rowY.push(window.snapGarisKePuncak(hPeaks, dataTop + r * step, step * 0.32));
    }

    // Proyeksi vertikal di dalam area data (di bawah baris header) untuk snapping garis kolom & kotak huruf
    let vProj = new Float32Array(w);
    let vy1 = Math.min(h - 2, Math.round(dataTop + 3));
    let vy2 = Math.min(h - 1, Math.round(tBot - 3));
    let vSpan = Math.max(1, vy2 - vy1);
    let vxLo = Math.max(0, tLeft - 10);
    let vxHi = Math.min(w - 1, tRight + 10);
    for (let x = vxLo; x <= vxHi; x++) {
        let cnt = 0;
        for (let y = vy1; y <= vy2; y++) {
            let sx = x + Math.round((y - refY) * slantPerY);
            if (sx >= 0 && sx < w && bin[y * w + sx]) cnt++;
        }
        vProj[x] = cnt / vSpan;
    }

    return {
        left: tLeft,
        right: tRight,
        top: tTop,
        dataTop: dataTop,
        bottom: tBot,
        width: Math.max(40, tRight - tLeft),
        slantPerY: slantPerY,
        refY: refY,
        rowY: rowY,
        vProj: vProj,
        numRows: numDataRows
    };
};

// Deteksi tanda silang (X) di 5 kotak A-E pada tabel PG dinamis
window.deteksiSilangPGRowV2 = function(bin, w, h, pgTable, rowIdx, isPGK) {
    if (!pgTable || rowIdx < 0 || rowIdx >= pgTable.numRows) return { jawaban: isPGK ? [] : '-', boxes: [] };
    let y0 = pgTable.rowY[rowIdx];
    let y1 = pgTable.rowY[rowIdx + 1];
    let rowH = Math.max(8, y1 - y0);
    let yMid = (y0 + y1) / 2;
    let slantShift = Math.round((yMid - pgTable.refY) * pgTable.slantPerY);

    let vPeaks = pgTable.colPeaksV || [];
    let pgColFrac = [0, 0.16, 0.328, 0.496, 0.664, 0.832, 1.0];
    let colX = pgColFrac.map(function(fr) {
        return window.snapGarisKePuncak(vPeaks, pgTable.left + fr * pgTable.width, pgTable.width * 0.055);
    });

    let padY = Math.max(2, Math.round(rowH * 0.16));
    let cy1 = Math.max(0, y0 + padY);
    let cy2 = Math.min(h - 1, y1 - padY);
    let huruf = ['A', 'B', 'C', 'D', 'E'];
    let stats = [];

    for (let c = 0; c < 5; c++) {
        let x0 = colX[c + 1] + slantShift;
        let x1 = colX[c + 2] + slantShift;
        let colW = Math.max(10, x1 - x0);
        let padX = Math.max(2, Math.round(colW * 0.13));
        let cx1 = Math.max(0, x0 + padX);
        let cx2 = Math.min(w - 1, x1 - padX);

        let innerW = Math.max(1, cx2 - cx1 + 1);
        let innerH = Math.max(1, cy2 - cy1 + 1);
        let centerX1 = cx1 + Math.round(innerW * 0.33);
        let centerX2 = cx1 + Math.round(innerW * 0.67);
        let centerY1 = cy1 + Math.round(innerH * 0.16);
        let centerY2 = cy1 + Math.round(innerH * 0.84);

        let totalPx = 0, totalDark = 0, outerPx = 0, outerDark = 0;
        for (let y = cy1; y <= cy2; y++) {
            let yOff = y * w;
            let inCenterY = (y >= centerY1 && y <= centerY2);
            for (let x = cx1; x <= cx2; x++) {
                totalPx++;
                let isDark = bin[yOff + x];
                if (isDark) totalDark++;
                if (!(inCenterY && x >= centerX1 && x <= centerX2)) {
                    outerPx++;
                    if (isDark) outerDark++;
                }
            }
        }

        stats.push({
            label: huruf[c],
            cx1: cx1, cy1: cy1, cx2: cx2, cy2: cy2,
            totalInk: totalDark / Math.max(1, totalPx),
            outerInk: outerDark / Math.max(1, outerPx)
        });
    }

    let sortedTotal = stats.map(function(s) { return s.totalInk; }).sort(function(a, b) { return a - b; });
    let sortedOuter = stats.map(function(s) { return s.outerInk; }).sort(function(a, b) { return a - b; });
    let baseTotal = (sortedTotal[1] + sortedTotal[2]) / 2;
    let baseOuter = (sortedOuter[1] + sortedOuter[2]) / 2;

    stats.forEach(function(s) {
        s.excessTotal = Math.max(0, s.totalInk - baseTotal);
        s.excessOuter = Math.max(0, s.outerInk - baseOuter);
        // Prioritaskan kepadatan tinta menyeluruh untuk kotak PG yang dihitamkan penuh
        s.score = (1.6 * s.excessTotal) + s.excessOuter;
    });

    let kandidat = stats.filter(function(s) {
        return s.score >= 0.055 && s.excessTotal >= 0.04;
    }).sort(function(a, b) { return b.score - a.score; });

    if (kandidat.length === 0) return { jawaban: isPGK ? [] : '-', boxes: [] };

    if (isPGK) {
        let dipilih = kandidat.filter(function(s) { return s.score >= 0.065 && s.excessTotal >= 0.045; });
        return { jawaban: dipilih.map(function(s) { return s.label; }).sort(), boxes: dipilih };
    }
    return { jawaban: kandidat[0].label, boxes: [kandidat[0]] };
};

// Ekstrak & Bersihkan 1 Kotak Huruf IS -> Kembalikan kanvas 84x84 bersih siap dibaca Tesseract PSM 10
window.ekstrakSatuKotakHurufIS = function(bin, w, h, x0, y0, x1, y1) {
    let bw = x1 - x0;
    let bh = y1 - y0;
    if (bw < 8 || bh < 8) return { kosong: true };

    // Potong 14% dari tiap tepi agar garis batas kotak 100% tidak terbawa
    let padX = Math.max(2, Math.round(bw * 0.14));
    let padY = Math.max(2, Math.round(bh * 0.14));
    let ix1 = Math.max(0, Math.round(x0 + padX));
    let ix2 = Math.min(w - 1, Math.round(x1 - padX));
    let iy1 = Math.max(0, Math.round(y0 + padY));
    let iy2 = Math.min(h - 1, Math.round(y1 - padY));

    let cw = ix2 - ix1 + 1;
    let ch = iy2 - iy1 + 1;
    if (cw < 5 || ch < 5) return { kosong: true };

    let local = new Uint8Array(cw * ch);
    for (let y = 0; y < ch; y++) {
        let srcRow = (iy1 + y) * w;
        let dstRow = y * cw;
        for (let x = 0; x < cw; x++) {
            local[dstRow + x] = bin[srcRow + ix1 + x];
        }
    }

    // Hapus sisa garis border jika foto sedikit miring (baris/kolom tepi dengan kepadatan >= 78%)
    for (let edge = 0; edge < 2; edge++) {
        let topCnt = 0, botCnt = 0;
        for (let x = 0; x < cw; x++) {
            if (local[edge * cw + x]) topCnt++;
            if (local[(ch - 1 - edge) * cw + x]) botCnt++;
        }
        if (topCnt / cw >= 0.78) for (let x = 0; x < cw; x++) local[edge * cw + x] = 0;
        if (botCnt / cw >= 0.78) for (let x = 0; x < cw; x++) local[(ch - 1 - edge) * cw + x] = 0;

        let leftCnt = 0, rightCnt = 0;
        for (let y = 0; y < ch; y++) {
            if (local[y * cw + edge]) leftCnt++;
            if (local[y * cw + (cw - 1 - edge)]) rightCnt++;
        }
        if (leftCnt / ch >= 0.78) for (let y = 0; y < ch; y++) local[y * cw + edge] = 0;
        if (rightCnt / ch >= 0.78) for (let y = 0; y < ch; y++) local[y * cw + (cw - 1 - edge)] = 0;
    }

    // Hapus bintik noise 1 piksel yang terisolasi
    let clean = new Uint8Array(local);
    let darkCount = 0;
    let minX = cw, maxX = -1, minY = ch, maxY = -1;

    for (let y = 0; y < ch; y++) {
        for (let x = 0; x < cw; x++) {
            if (!local[y * cw + x]) continue;
            let nb = 0;
            for (let dy = -1; dy <= 1; dy++) {
                let ny = y + dy;
                if (ny < 0 || ny >= ch) continue;
                for (let dx = -1; dx <= 1; dx++) {
                    if (dx === 0 && dy === 0) continue;
                    let nx = x + dx;
                    if (nx >= 0 && nx < cw && local[ny * cw + nx]) nb++;
                }
            }
            if (nb === 0) {
                clean[y * cw + x] = 0;
            } else {
                darkCount++;
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }

    let inkRatio = darkCount / Math.max(1, cw * ch);
    // Kotak kosong atau kotak ralat yang dicoret penuh (> 62% hitam)
    if (darkCount < 9 || inkRatio < 0.022 || inkRatio > 0.62 || maxX < minX || maxY < minY) {
        return { kosong: true, box: { x1: ix1, y1: iy1, x2: ix2, y2: iy2 } };
    }

    let cropW = maxX - minX + 1;
    let cropH = maxY - minY + 1;
    let terlaluKecil = (cropW < cw * 0.14 && cropH < ch * 0.28);
    if (terlaluKecil) {
        return { kosong: true, box: { x1: ix1, y1: iy1, x2: ix2, y2: iy2 } };
    }

    // Render huruf ke kanvas mentah lalu pusatkan di kanvas 84x84 putih bersih untuk Tesseract PSM 10
    let rawC = document.createElement('canvas');
    rawC.width = cropW;
    rawC.height = cropH;
    let rCtx = rawC.getContext('2d');
    let imgD = rCtx.createImageData(cropW, cropH);
    for (let y = 0; y < cropH; y++) {
        for (let x = 0; x < cropW; x++) {
            let v = clean[(minY + y) * cw + (minX + x)] ? 10 : 255;
            let p = (y * cropW + x) * 4;
            imgD.data[p] = v; imgD.data[p + 1] = v; imgD.data[p + 2] = v; imgD.data[p + 3] = 255;
        }
    }
    rCtx.putImageData(imgD, 0, 0);

    let outSize = 84;
    let maxCharBox = 44;
    let scale = Math.min(maxCharBox / cropW, maxCharBox / cropH);
    let drawW = Math.max(4, Math.round(cropW * scale));
    let drawH = Math.max(4, Math.round(cropH * scale));
    let dx = Math.round((outSize - drawW) / 2);
    let dy = Math.round((outSize - drawH) / 2);

    let outC = document.createElement('canvas');
    outC.width = outSize;
    outC.height = outSize;
    let oCtx = outC.getContext('2d');
    oCtx.fillStyle = '#ffffff';
    oCtx.fillRect(0, 0, outSize, outSize);
    oCtx.imageSmoothingEnabled = true;
    oCtx.drawImage(rawC, dx, dy, drawW, drawH);

    return {
        kosong: false,
        canvas: outC,
        cropW: cropW,
        cropH: cropH,
        innerH: ch,
        innerW: cw,
        box: { x1: ix1, y1: iy1, x2: ix2, y2: iy2 }
    };
};

// Koreksi karakter ambigu berbasis konteks kata (100% adil, tanpa mengintip kunci soal)
window.perbaikiKarakterAmbiguKotak = function(rawWord) {
    let teks = String(rawWord || '').trim().toUpperCase().replace(/\s+/g, ' ');
    if (!teks) return '';

    return teks.split(' ').map(function(kata) {
        let hurufCnt = (kata.match(/[A-Z]/g) || []).length;
        let angkaCnt = (kata.match(/[0-9]/g) || []).length;
        let tot = hurufCnt + angkaCnt;
        if (tot === 0) return kata;

        // Jika mayoritas huruf (kata istilah), ubah angka mirip huruf -> huruf
        if (hurufCnt >= 2 && (hurufCnt / tot) >= 0.6) {
            return kata
                .replace(/0/g, 'O')
                .replace(/1/g, 'I')
                .replace(/5/g, 'S')
                .replace(/8/g, 'B')
                .replace(/2/g, 'Z')
                .replace(/6/g, 'G');
        }
        // Jika mayoritas angka (jawaban numerik), ubah huruf mirip angka -> angka
        if (angkaCnt >= 2 && (angkaCnt / tot) >= 0.6) {
            return kata
                .replace(/O/g, '0')
                .replace(/[IL]/g, '1')
                .replace(/S/g, '5')
                .replace(/B/g, '8')
                .replace(/Z/g, '2');
        }
        return kata;
    }).join(' ');
};

// Membaca 1 baris IS kotak demi kotak (kotak kosong dilewati, kotak kosong di tengah = spasi)
window.bacaSatuBarisISKotakPerHuruf = async function(bin, w, h, isTable, rowIdx, jmlKotak, isFullPage, worker, aCtx) {
    if (!isTable || rowIdx < 0 || rowIdx >= isTable.numRows) return '';

    let y0 = isTable.rowY[rowIdx];
    let y1 = isTable.rowY[rowIdx + 1];
    let yMid = (y0 + y1) / 2;
    let slantShift = Math.round((yMid - isTable.refY) * isTable.slantPerY);

    let noColFrac = isFullPage ? 0.06 : 0.07;
    let vPeaks = isTable.colPeaksV || [];
    let colSplitX = window.snapGarisKePuncak(vPeaks, isTable.left + isTable.width * noColFrac, isTable.width * 0.045);

    let boxAreaLeft = colSplitX;
    let boxAreaW = Math.max(40, isTable.right - boxAreaLeft);
    let estBoxW = boxAreaW / jmlKotak;

    // Hitung koordinat X batas tiap kotak huruf dengan snapping ke garis vertikal kotak
    let boxEdgesX = [];
    for (let k = 0; k <= jmlKotak; k++) {
        let expX = boxAreaLeft + (k / jmlKotak) * boxAreaW;
        let snapped = (k === 0) ? boxAreaLeft : (k === jmlKotak ? isTable.right : window.snapGarisKePuncak(vPeaks, expX, estBoxW * 0.24));
        boxEdgesX.push(snapped + slantShift);
    }

    let chars = [];
    for (let k = 0; k < jmlKotak; k++) {
        let bx0 = boxEdgesX[k];
        let bx1 = boxEdgesX[k + 1];
        let cell = window.ekstrakSatuKotakHurufIS(bin, w, h, bx0, y0, bx1, y1);

        if (cell.kosong) {
            chars.push('');
            continue;
        }

        let ch = '';
        if (worker && cell.canvas) {
            let res = await worker.recognize(cell.canvas);
            let txt = (res && res.data && res.data.text) ? res.data.text : '';
            let conf = (res && res.data && typeof res.data.confidence === 'number') ? res.data.confidence : 0;
            let cleanCh = String(txt).toUpperCase().replace(/[^A-Z0-9\-]/g, '').charAt(0) || '';

            // Fallback geometri untuk huruf/tanda yang sangat ramping ('I' atau '-') bila Tesseract ragu
            if (!cleanCh || conf < 20) {
                if (cell.cropH >= cell.cropW * 2.5 && cell.cropH >= cell.innerH * 0.38) {
                    cleanCh = 'I';
                } else if (cell.cropW >= cell.cropH * 2.4 && cell.cropW >= cell.innerW * 0.30) {
                    cleanCh = '-';
                } else if (conf < 16) {
                    cleanCh = '';
                }
            }
            ch = cleanCh;
        }

        chars.push(ch);

        // Gambar kotak oranye + huruf hasil baca di kanvas anotasi agar guru mudah memverifikasi
        if (aCtx && cell.box) {
            aCtx.strokeStyle = ch ? '#f59e0b' : '#ef4444';
            aCtx.lineWidth = 1.8;
            aCtx.strokeRect(cell.box.x1, cell.box.y1, cell.box.x2 - cell.box.x1, cell.box.y2 - cell.box.y1);
            if (ch) {
                aCtx.fillStyle = 'rgba(11, 57, 84, 0.85)';
                aCtx.fillRect(cell.box.x1, Math.max(0, cell.box.y1 - 13), 13, 13);
                aCtx.fillStyle = '#fde047';
                aCtx.font = 'bold 11px sans-serif';
                aCtx.fillText(ch, cell.box.x1 + 2, Math.max(10, cell.box.y1 - 2));
            }
        }
    }

    // Rakit huruf menjadi kata: buang kosong di awal & akhir, kosong di tengah menjadi 1 spasi
    let firstFilled = chars.findIndex(function(c) { return c !== ''; });
    if (firstFilled === -1) return '';
    let lastFilled = chars.length - 1;
    while (lastFilled > firstFilled && chars[lastFilled] === '') lastFilled--;

    let assembled = '';
    let prevWasEmpty = false;
    for (let i = firstFilled; i <= lastFilled; i++) {
        if (chars[i] === '') {
            if (!prevWasEmpty) {
                assembled += ' ';
                prevWasEmpty = true;
            }
        } else {
            assembled += chars[i];
            prevWasEmpty = false;
        }
    }

    return window.perbaikiKarakterAmbiguKotak(assembled);
};

// Jarak Levenshtein untuk toleransi typo ringan istilah Biologi pada IS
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

// Penyelesai Matriks Homografi 4 Titik (Pelurusan Perspektif Foto Miring)
window.selesaikanHomografi4Titik = function(dstPts, srcPts) {
    let A = [];
    let b = [];
    for (let i = 0; i < 4; i++) {
        let u = dstPts[i].x, v = dstPts[i].y;
        let x = srcPts[i].x, y = srcPts[i].y;
        A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]);
        b.push(x);
        A.push([0, 0, 0, u, v, 1, -u * y, -v * y]);
        b.push(y);
    }

    let n = 8;
    for (let col = 0; col < n; col++) {
        let maxRow = col;
        for (let r = col + 1; r < n; r++) {
            if (Math.abs(A[r][col]) > Math.abs(A[maxRow][col])) maxRow = r;
        }
        let tmpA = A[col]; A[col] = A[maxRow]; A[maxRow] = tmpA;
        let tmpB = b[col]; b[col] = b[maxRow]; b[maxRow] = tmpB;

        let piv = A[col][col];
        if (Math.abs(piv) < 1e-10) return null;
        for (let c = col; c < n; c++) A[col][c] /= piv;
        b[col] /= piv;

        for (let r = 0; r < n; r++) {
            if (r === col) continue;
            let f = A[r][col];
            for (let c = col; c < n; c++) A[r][c] -= f * A[col][c];
            b[r] -= f * b[col];
        }
    }
    return [b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], 1];
};

// Deteksi 4 Kotak Hitam Sudut (Fiducial Markers) & Luruskan Kanvas Jawaban secara Otomatis
window.deteksiDanLuruskanMarkerKalibrasiLJK = function(mainCanv, bin, w, h) {
    // Downsample 2x untuk pencarian komponen kotak hitam yang super cepat
    let dw = Math.floor(w / 2);
    let dh = Math.floor(h / 2);
    let dBin = new Uint8Array(dw * dh);
    for (let y = 0; y < dh; y++) {
        let r0 = (y * 2) * w;
        let r1 = (y * 2 + 1) * w;
        let outR = y * dw;
        for (let x = 0; x < dw; x++) {
            let x2 = x * 2;
            let s = bin[r0 + x2] + bin[r0 + x2 + 1] + bin[r1 + x2] + bin[r1 + x2 + 1];
            dBin[outR + x] = (s >= 2) ? 1 : 0;
        }
    }

    let visited = new Uint8Array(dw * dh);
    let stack = new Int32Array(dw * dh);
    let minDim = Math.max(6, Math.round(dw * 0.009));
    let maxDim = Math.round(dw * 0.048);
    let candidates = [];

    for (let y = Math.round(dh * 0.08); y < Math.round(dh * 0.98); y++) {
        let rowOff = y * dw;
        for (let x = 2; x < dw - 2; x++) {
            let idx = rowOff + x;
            if (!dBin[idx] || visited[idx]) continue;

            let sp = 0;
            stack[sp++] = idx;
            visited[idx] = 1;
            let area = 0, minX = x, maxX = x, minY = y, maxY = y;

            while (sp > 0) {
                let cur = stack[--sp];
                let cy = Math.floor(cur / dw);
                let cx = cur - cy * dw;
                area++;
                if (cx < minX) minX = cx;
                if (cx > maxX) maxX = cx;
                if (cy < minY) minY = cy;
                if (cy > maxY) maxY = cy;

                if (cx > 0 && dBin[cur - 1] && !visited[cur - 1]) { visited[cur - 1] = 1; stack[sp++] = cur - 1; }
                if (cx < dw - 1 && dBin[cur + 1] && !visited[cur + 1]) { visited[cur + 1] = 1; stack[sp++] = cur + 1; }
                if (cy > 0 && dBin[cur - dw] && !visited[cur - dw]) { visited[cur - dw] = 1; stack[sp++] = cur - dw; }
                if (cy < dh - 1 && dBin[cur + dw] && !visited[cur + dw]) { visited[cur + dw] = 1; stack[sp++] = cur + dw; }
            }

            let bw = maxX - minX + 1;
            let bh = maxY - minY + 1;
            if (bw < minDim || bh < minDim || bw > maxDim || bh > maxDim) continue;
            let ratio = bw / bh;
            if (ratio < 0.62 || ratio > 1.62) continue;
            let fill = area / (bw * bh);
            if (fill < 0.72) continue;

            candidates.push({
                cx: ((minX + maxX) / 2) * 2,
                cy: ((minY + maxY) / 2) * 2,
                size: (bw + bh),
                fill: fill
            });
        }
    }

    if (candidates.length < 4) return null;

    let leftCands = candidates.filter(function(c) { return c.cx < w * 0.42; });
    let rightCands = candidates.filter(function(c) { return c.cx > w * 0.58; });
    if (leftCands.length < 2 || rightCands.length < 2) return null;

    // Cari pasangan 4 sudut (TL, TR, BL, BR) yang membentuk bingkai persegi panjang paling ideal
    let bestQuad = null;
    let bestScore = -1;

    for (let i = 0; i < leftCands.length; i++) {
        for (let j = 0; j < leftCands.length; j++) {
            let tl = leftCands[i], bl = leftCands[j];
            if (bl.cy <= tl.cy + w * 0.08) continue;
            if (Math.abs(bl.cx - tl.cx) > w * 0.14) continue;

            for (let k = 0; k < rightCands.length; k++) {
                let tr = rightCands[k];
                if (tr.cx - tl.cx < w * 0.48) continue;
                if (Math.abs(tr.cy - tl.cy) > h * 0.14) continue;

                for (let m = 0; m < rightCands.length; m++) {
                    let br = rightCands[m];
                    if (br.cy <= tr.cy + w * 0.08) continue;
                    if (Math.abs(br.cx - tr.cx) > w * 0.14) continue;
                    if (Math.abs(br.cy - bl.cy) > h * 0.14) continue;

                    let sizes = [tl.size, tr.size, bl.size, br.size];
                    let minS = Math.min.apply(null, sizes);
                    let maxS = Math.max.apply(null, sizes);
                    if (maxS / Math.max(1, minS) > 1.75) continue;

                    let topW = Math.hypot(tr.cx - tl.cx, tr.cy - tl.cy);
                    let botW = Math.hypot(br.cx - bl.cx, br.cy - bl.cy);
                    let leftH = Math.hypot(bl.cx - tl.cx, bl.cy - tl.cy);
                    let rightH = Math.hypot(br.cx - tr.cx, br.cy - tr.cy);
                    let wDiff = Math.abs(topW - botW) / Math.max(topW, botW);
                    let hDiff = Math.abs(leftH - rightH) / Math.max(leftH, rightH);
                    if (wDiff > 0.16 || hDiff > 0.16) continue;

                    let avgFill = (tl.fill + tr.fill + bl.fill + br.fill) / 4;
                    let score = (topW / w) * 3.0 + avgFill * 2.0 - (wDiff + hDiff) * 3.5 - ((maxS - minS) / maxS);
                    if (score > bestScore) {
                        bestScore = score;
                        bestQuad = { tl: tl, tr: tr, br: br, bl: bl };
                    }
                }
            }
        }
    }

    if (!bestQuad) return null;

    let topW = Math.hypot(bestQuad.tr.cx - bestQuad.tl.cx, bestQuad.tr.cy - bestQuad.tl.cy);
    let botW = Math.hypot(bestQuad.br.cx - bestQuad.bl.cx, bestQuad.br.cy - bestQuad.bl.cy);
    let leftH = Math.hypot(bestQuad.bl.cx - bestQuad.tl.cx, bestQuad.bl.cy - bestQuad.tl.cy);
    let rightH = Math.hypot(bestQuad.br.cx - bestQuad.tr.cx, bestQuad.br.cy - bestQuad.tr.cy);
    let avgW = (topW + botW) / 2;
    let avgH = (leftH + rightH) / 2;

    let outW = 1400;
    let outH = Math.max(220, Math.min(2200, Math.round(outW * (avgH / Math.max(1, avgW)))));

    let H = window.selesaikanHomografi4Titik(
        [{ x: 0, y: 0 }, { x: outW, y: 0 }, { x: outW, y: outH }, { x: 0, y: outH }],
        [
            { x: bestQuad.tl.cx, y: bestQuad.tl.cy },
            { x: bestQuad.tr.cx, y: bestQuad.tr.cy },
            { x: bestQuad.br.cx, y: bestQuad.br.cy },
            { x: bestQuad.bl.cx, y: bestQuad.bl.cy }
        ]
    );
    if (!H) return null;

    let srcCtx = mainCanv.getContext('2d');
    let srcData = srcCtx.getImageData(0, 0, w, h).data;

    let rectCanv = document.createElement('canvas');
    rectCanv.width = outW;
    rectCanv.height = outH;
    let rCtx = rectCanv.getContext('2d');
    let dstImg = rCtx.createImageData(outW, outH);
    let dst = dstImg.data;
    let gray = new Uint8Array(outW * outH);

    for (let v = 0; v < outH; v++) {
        let rowDst = v * outW;
        for (let u = 0; u < outW; u++) {
            let denom = H[6] * u + H[7] * v + 1;
            let sx = (H[0] * u + H[1] * v + H[2]) / denom;
            let sy = (H[3] * u + H[4] * v + H[5]) / denom;

            let x0 = Math.floor(sx), y0 = Math.floor(sy);
            let pOut = (rowDst + u) * 4;
            if (x0 < 0 || y0 < 0 || x0 >= w - 1 || y0 >= h - 1) {
                dst[pOut] = 255; dst[pOut + 1] = 255; dst[pOut + 2] = 255; dst[pOut + 3] = 255;
                gray[rowDst + u] = 255;
                continue;
            }
            let fx = sx - x0, fy = sy - y0;
            let w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
            let i00 = (y0 * w + x0) * 4;
            let i10 = i00 + 4;
            let i01 = i00 + w * 4;
            let i11 = i01 + 4;

            let r = Math.round(srcData[i00] * w00 + srcData[i10] * w10 + srcData[i01] * w01 + srcData[i11] * w11);
            let g = Math.round(srcData[i00 + 1] * w00 + srcData[i10 + 1] * w10 + srcData[i01 + 1] * w01 + srcData[i11 + 1] * w11);
            let b = Math.round(srcData[i00 + 2] * w00 + srcData[i10 + 2] * w10 + srcData[i01 + 2] * w01 + srcData[i11 + 2] * w11);

            dst[pOut] = r; dst[pOut + 1] = g; dst[pOut + 2] = b; dst[pOut + 3] = 255;
            gray[rowDst + u] = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        }
    }
    rCtx.putImageData(dstImg, 0, 0);

    let sat = window.buatIntegralImageGray(gray, outW, outH);
    let rectBin = window.binarisasiAdaptifLJK(gray, sat, outW, outH, Math.max(14, Math.round(outW * 0.013)), 14);

    // Bersihkan 4 pojok marker kalibrasi dari biner agar tidak mengganggu deteksi border tabel
    let maskSz = 22;
    for (let y = 0; y < maskSz; y++) {
        for (let x = 0; x < maskSz; x++) {
            rectBin[y * outW + x] = 0;
            rectBin[y * outW + (outW - 1 - x)] = 0;
            rectBin[(outH - 1 - y) * outW + x] = 0;
            rectBin[(outH - 1 - y) * outW + (outW - 1 - x)] = 0;
        }
    }

    let annotCanv = document.createElement('canvas');
    annotCanv.width = outW;
    annotCanv.height = outH;
    let aCtx = annotCanv.getContext('2d');
    aCtx.drawImage(rectCanv, 0, 0);

    // Tandai 4 sudut kalibrasi terkunci di pratinjau anotasi
    aCtx.strokeStyle = '#06b6d4';
    aCtx.lineWidth = 4;
    aCtx.strokeRect(2, 2, outW - 4, outH - 4);
    aCtx.fillStyle = 'rgba(6, 182, 212, 0.9)';
    aCtx.fillRect(10, 6, 210, 20);
    aCtx.fillStyle = '#ffffff';
    aCtx.font = 'bold 12px sans-serif';
    aCtx.fillText('🎯 Kalibrasi 4 Sudut Terkunci', 16, 20);

    return {
        cw: outW,
        ch: outH,
        bin: rectBin,
        annotCanv: annotCanv,
        aCtx: aCtx,
        isRectified: true
    };
};

// Pembantu memuat File Gambar -> Kanvas + Biner Adaptif + Auto-Kalibrasi 4 Sudut
window.muatDanBinarisasiFotoLJK = async function(file) {
    let imgObj = await new Promise(function(resolve, reject) {
        let reader = new FileReader();
        reader.onload = function(ev) {
            let im = new Image();
            im.onload = function() { resolve(im); };
            im.onerror = function() { reject(new Error('Gagal membaca file gambar.')); };
            im.src = ev.target.result;
        };
        reader.onerror = function() { reject(new Error('Gagal membuka file.')); };
        reader.readAsDataURL(file);
    });

    let maxW = 1600;
    let scaleImg = imgObj.naturalWidth > maxW ? (maxW / imgObj.naturalWidth) : 1;
    let cw = Math.max(400, Math.round(imgObj.naturalWidth * scaleImg));
    let ch = Math.max(400, Math.round(imgObj.naturalHeight * scaleImg));

    let mainCanv = document.createElement('canvas');
    mainCanv.width = cw;
    mainCanv.height = ch;
    let mCtx = mainCanv.getContext('2d');
    mCtx.drawImage(imgObj, 0, 0, cw, ch);

    let rawRGBA = mCtx.getImageData(0, 0, cw, ch).data;
    let gray = new Uint8Array(cw * ch);
    for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
        gray[i] = Math.round(0.299 * rawRGBA[p] + 0.587 * rawRGBA[p + 1] + 0.114 * rawRGBA[p + 2]);
    }

    let sat = window.buatIntegralImageGray(gray, cw, ch);
    let bin = window.binarisasiAdaptifLJK(gray, sat, cw, ch, Math.max(14, Math.round(cw * 0.013)), 14);

    // Coba kunci 4 kotak hitam kalibrasi sudut & luruskan perspektif otomatis
    let rectified = window.deteksiDanLuruskanMarkerKalibrasiLJK(mainCanv, bin, cw, ch);
    if (rectified) {
        return rectified;
    }

    // Fallback aman jika memindai LJK lama tanpa kotak kalibrasi
    let annotCanv = document.createElement('canvas');
    annotCanv.width = cw;
    annotCanv.height = ch;
    let aCtx = annotCanv.getContext('2d');
    aCtx.drawImage(mainCanv, 0, 0);

    return { cw: cw, ch: ch, bin: bin, annotCanv: annotCanv, aCtx: aCtx, isRectified: false };
};

// Eksekusi Scan LJK Sinkron (Mendukung 1 Halaman Gabungan maupun Multi-Halaman PG + IS Kotak Huruf)
window.jalankanScanLJKSinkron = async function(filesPerPage, barisPGKertas, barisISKertas, kotakPerBarisIS) {
    let t = window.targetUploadLJK;
    if (!t) return;

    let toast = document.createElement('div');
    toast.style.cssText = "position:fixed; top:20px; left:50%; transform:translateX(-50%); background:#0b3954; color:white; padding:12px 24px; border-radius:26px; font-family:'Poppins', sans-serif; font-size:13px; font-weight:bold; box-shadow:0 6px 20px rgba(0,0,0,0.3); z-index:9999999; text-align:center; max-width:92vw; border:1.5px solid #38bdf8;";
    toast.innerHTML = "⏳ Menyiapkan Scanner LJK Sinkron...<br><span style='font-size:11px; font-weight:normal;'>Siswa: " + t.nama + "</span>";
    document.body.appendChild(toast);

    let worker = null;
    try {
        let safeKelas = window.sanitasiKeyRekapFirebase(t.kelas);
        let safePaket = window.sanitasiKeyRekapFirebase(t.paket);
        let safeNama = window.sanitasiKeyRekapFirebase(t.nama);

        let paketData = (window.adminBankUjianData && (window.adminBankUjianData[t.paket] || window.adminBankUjianData[safePaket])) || null;
        if (!paketData || !paketData.soal) throw new Error("Data bank soal tidak ditemukan untuk paket ini.");

        let soalArr = window.normalisasiSoalUjianCBT(paketData.soal);
        let bobot = window.hitungBobotIdealUjian(paketData, soalArr);

        let pgIndices = [];
        let isIndices = [];
        soalArr.forEach(function(q, idx) {
            if (q.type === 'PG' || q.type === 'PGK') pgIndices.push(idx);
            else if (q.type === 'IS') isIndices.push(idx);
        });

        let cfg = window.ambilKonfigLayoutLJKSinkron(barisPGKertas, barisISKertas);
        let adaHalamanIS = cfg.pages.some(function(p, idx) { return Boolean(p.isBlock && filesPerPage[idx]); });

        // Siapkan Tesseract PSM 10 (Single Character) hanya jika ada halaman IS yang diunggah
        if (adaHalamanIS && isIndices.length > 0) {
            if (!window.Tesseract && typeof window.pastikanMesinDokumenSiap === 'function') {
                toast.innerHTML = "⏳ Memuat Mesin Pembaca Huruf (Tesseract)...<br><span style='font-size:11px; font-weight:normal;'>Hanya sekali muat di sesi ini</span>";
                await window.pastikanMesinDokumenSiap('ocr');
            }
            if (window.Tesseract) {
                worker = await window.Tesseract.createWorker('ind');
                if (typeof worker.setParameters === 'function') {
                    await worker.setParameters({
                        tessedit_pageseg_mode: '10',
                        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-'
                    });
                }
            }
        }

        let jawabanMapBySoalIdx = {};
        let annotCanvases = [];

        for (let pIdx = 0; pIdx < cfg.pages.length; pIdx++) {
            let pageCfg = cfg.pages[pIdx];
            let file = filesPerPage[pIdx];
            if (!file) continue;

            toast.innerHTML = "🖼️ Mendeteksi Grid LJK Halaman " + (pIdx + 1) + "...<br><span style='font-size:11px; font-weight:normal;'>Menyelaraskan baris &amp; kotak huruf</span>";
            let img = await window.muatDanBinarisasiFotoLJK(file);
            let bin = img.bin, cw = img.cw, ch = img.ch, aCtx = img.aCtx;
            let isRect = Boolean(img.isRectified);

            // 1. Proses PG pada halaman ini (wilayah dikunci rapat saat kalibrasi 4 sudut aktif agar tidak menyentuh IS)
            let pgBlocks = [];
            if (pageCfg.mode === 'split' && pageCfg.pgLeft) {
                pgBlocks.push({ block: pageCfg.pgLeft, xMin: 0.012, xMax: isRect ? 0.278 : 0.32, minW: 0.14 });
            } else if (pageCfg.mode === 'pg-single' && pageCfg.pgLeft) {
                pgBlocks.push({ block: pageCfg.pgLeft, xMin: 0.012, xMax: 0.62, minW: 0.18 });
            } else if (pageCfg.mode === 'pg-double') {
                if (pageCfg.pgLeft) pgBlocks.push({ block: pageCfg.pgLeft, xMin: 0.012, xMax: 0.50, minW: 0.22 });
                if (pageCfg.pgRight) pgBlocks.push({ block: pageCfg.pgRight, xMin: 0.49, xMax: 0.99, minW: 0.22 });
            }

            let pgRightBoundaryFrac = 0.275;
            pgBlocks.forEach(function(pb) {
                let tblPG = window.deteksiSatuTabelLJK(bin, cw, ch, pb.xMin, pb.xMax, pb.block.count, pb.minW, isRect);
                tblPG.colPeaksV = window.cariPuncakProyeksi(tblPG.vProj, Math.max(0, tblPG.left - 8), Math.min(cw - 1, tblPG.right + 8), 0.35, Math.max(5, Math.round(tblPG.width * 0.08)));
                pgRightBoundaryFrac = (tblPG.right / cw);

                aCtx.strokeStyle = '#0284c7';
                aCtx.lineWidth = 2;
                aCtx.strokeRect(tblPG.left, tblPG.top, tblPG.width, tblPG.bottom - tblPG.top);

                for (let r = 0; r < pb.block.count; r++) {
                    let pgGlobalPos = (pb.block.start - 1) + r;
                    if (pgGlobalPos >= pgIndices.length) break;
                    let soalIdx = pgIndices[pgGlobalPos];
                    let q = soalArr[soalIdx];
                    let det = window.deteksiSilangPGRowV2(bin, cw, ch, tblPG, r, q.type === 'PGK');

                    aCtx.strokeStyle = '#16a34a';
                    aCtx.lineWidth = 2.8;
                    (det.boxes || []).forEach(function(bx) {
                        aCtx.strokeRect(bx.cx1, bx.cy1, bx.cx2 - bx.cx1, bx.cy2 - bx.cy1);
                    });

                    jawabanMapBySoalIdx[soalIdx] = det.jawaban;
                }
            });

            // 2. Proses IS Kotak-Kotak Per Huruf pada halaman ini (jika ada)
            if (pageCfg.isBlock) {
                let isBlk = pageCfg.isBlock;
                let isFull = (pageCfg.mode === 'is-full');
                let jmlKotak = kotakPerBarisIS || isBlk.boxes || 20;
                let isXMin = isFull ? 0.012 : (isRect ? 0.282 : Math.min(0.42, Math.max(0.22, pgRightBoundaryFrac + 0.006)));
                let tblIS = window.deteksiSatuTabelLJK(bin, cw, ch, isXMin, 0.99, isBlk.count, isFull ? 0.55 : 0.45, isRect);

                let estBoxW = (tblIS.width * (isFull ? 0.94 : 0.93)) / jmlKotak;
                tblIS.colPeaksV = window.cariPuncakProyeksi(tblIS.vProj, Math.max(0, tblIS.left - 8), Math.min(cw - 1, tblIS.right + 8), 0.30, Math.max(4, Math.round(estBoxW * 0.45)));

                aCtx.strokeStyle = '#7c3aed';
                aCtx.lineWidth = 2;
                aCtx.strokeRect(tblIS.left, tblIS.top, tblIS.width, tblIS.bottom - tblIS.top);

                for (let r = 0; r < isBlk.count; r++) {
                    let isGlobalPos = (isBlk.start - (barisPGKertas + 1)) + r;
                    if (isGlobalPos < 0 || isGlobalPos >= isIndices.length) continue;
                    let soalIdx = isIndices[isGlobalPos];

                    toast.innerHTML = "🔤 Membaca IS Kotak No. " + (isBlk.start + r) + " (" + (r + 1) + "/" + isBlk.count + ")...<br><span style='font-size:11px; font-weight:normal;'>Membaca satu per satu huruf kapital</span>";
                    let teksIS = await window.bacaSatuBarisISKotakPerHuruf(bin, cw, ch, tblIS, r, jmlKotak, isFull, worker, aCtx);
                    jawabanMapBySoalIdx[soalIdx] = teksIS;
                }
            }

            annotCanvases.push(img.annotCanv);
        }

        if (worker) {
            await worker.terminate();
            worker = null;
        }

        // Hitung nilai & susun detail seluruh soal (PG + PGK + IS + Essay)
        let totalNilai = 0;
        let totalMax = 0;
        let hasilDetail = [];

        soalArr.forEach(function(q, idx) {
            let noSoal = idx + 1;
            let rawAns = jawabanMapBySoalIdx[idx];
            let ansSiswa = '';
            let poin = 0;
            let maxP = bobot[q.type] || 0;
            let status = 'Salah';

            if (q.type === 'PG') {
                ansSiswa = (typeof rawAns === 'string' && rawAns) ? rawAns : '-';
                let normKey = window.normalisasiKunciPGK(q.correct, q.options);
                if (ansSiswa !== '-' && normKey.length > 0 && ansSiswa === normKey[0]) {
                    poin = maxP;
                    status = 'Benar';
                }
            } else if (q.type === 'PGK') {
                let ansArr = Array.isArray(rawAns) ? rawAns : [];
                ansSiswa = ansArr.length > 0 ? ansArr.join(', ') : '-';
                if (window.apakahJawabanPGKBenar(ansArr, q.correct, q.options)) {
                    poin = maxP;
                    status = 'Benar Sempurna';
                }
            } else if (q.type === 'IS') {
                ansSiswa = (typeof rawAns === 'string') ? rawAns.trim() : '';
                if (ansSiswa && window.cocokkanJawabanIsianLJK(ansSiswa, q.correct)) {
                    poin = maxP;
                    status = 'Benar';
                } else {
                    poin = 0;
                    status = ansSiswa ? 'Salah' : 'Menunggu Guru';
                }
            } else {
                ansSiswa = (typeof rawAns === 'string') ? rawAns.trim() : '';
                poin = 0;
                status = 'Menunggu Guru';
            }

            totalNilai += poin;
            totalMax += maxP;
            hasilDetail.push({
                nomor: noSoal,
                soal: q.question || '',
                tipe: q.type,
                kunci: q.correct || [],
                jawabSiswa: ansSiswa,
                jawabanSiswa: ansSiswa,
                pembahasan: q.explanation || 'Tidak ada pembahasan.',
                poin: poin,
                poinDidapat: poin,
                maxPoin: maxP,
                status: status
            });
        });

        // Gabungkan pratinjau anotasi (1 atau 2 halaman) agar bisa dilihat di jendela Koreksi
        if (annotCanvases.length > 0) {
            let previewKey = safeKelas + '__' + safePaket + '__' + safeNama;
            try {
                if (annotCanvases.length === 1) {
                    window._ljkPreviewPhotoMap[previewKey] = annotCanvases[0].toDataURL('image/jpeg', 0.72);
                } else {
                    let maxW = annotCanvases.reduce(function(m, c) { return Math.max(m, c.width); }, 0);
                    let sumH = annotCanvases.reduce(function(s, c) { return s + c.height + 12; }, 0);
                    let comb = document.createElement('canvas');
                    comb.width = maxW;
                    comb.height = sumH;
                    let cCtx = comb.getContext('2d');
                    cCtx.fillStyle = '#0f172a';
                    cCtx.fillRect(0, 0, maxW, sumH);
                    let curY = 0;
                    annotCanvases.forEach(function(c) {
                        cCtx.drawImage(c, 0, curY);
                        curY += c.height + 12;
                    });
                    window._ljkPreviewPhotoMap[previewKey] = comb.toDataURL('image/jpeg', 0.68);
                }
            } catch (e) {}
        }

        let nilaiAkhirSkala = totalMax > 0 ? ((totalNilai / totalMax) * 100) : totalNilai;
        let payload = {
            namaAsli: t.nama,
            kelasAsli: t.kelas,
            paketAsli: t.paket,
            nilaiAkhir: parseFloat(nilaiAkhirSkala.toFixed(2)),
            waktuKumpul: new Date().toISOString(),
            detail: hasilDetail,
            rincian: hasilDetail,
            pelanggaran: 0,
            sudahDikoreksi: false
        };

        let pathDB = 'admin_rekap_nilai/' + safeKelas + '/' + safePaket + '/' + safeNama;
        window.kirimNilaiUjianAmanKeDB(pathDB, payload, function() {
            if (!window.adminRekapNilaiData[safeKelas]) window.adminRekapNilaiData[safeKelas] = {};
            if (!window.adminRekapNilaiData[safeKelas][safePaket]) window.adminRekapNilaiData[safeKelas][safePaket] = {};
            window.adminRekapNilaiData[safeKelas][safePaket][safeNama] = payload;

            window.renderRekapNilai();
            if (typeof window.renderLedgerSiswa === 'function') window.renderLedgerSiswa();
            if (typeof window.renderRemedialTabAdmin === 'function') window.renderRemedialTabAdmin();

            toast.style.background = '#16a34a';
            toast.innerHTML = '✅ LJK Selesai Dipindai! Nilai Sementara: <b>' + payload.nilaiAkhir + '</b><br><span style="font-size:11px; font-weight:normal;">Membuka jendela Koreksi &amp; Pratinjau Foto LJK...</span>';
            setTimeout(function() { toast.remove(); }, 3200);

            window.tempKoreksiTarget = { kelas: t.kelas, paket: t.paket };
            window.modeTampilanKoreksiPG = (isIndices.length === 0);
            window._tampilFotoLJKKoreksi = false;
            window.muatDataKoreksi(safeNama);
        }, function(err) {
            throw new Error(err ? err.message : 'Gagal menyimpan hasil scan ke server.');
        });

    } catch (err) {
        if (worker) {
            try { await worker.terminate(); } catch (e) {}
        }
        console.error(err);
        toast.style.background = '#c0392b';
        toast.innerHTML = '❌ Gagal memindai LJK: ' + (err ? err.message : 'Error');
        setTimeout(function() { toast.remove(); }, 4200);
    }
};

// Fallback kompatibilitas jika input #input-file-ljk dipicu secara langsung
window.prosesUploadLJK = function(inputElem) {
    let file = inputElem && inputElem.files ? inputElem.files[0] : null;
    if (inputElem) inputElem.value = '';
    if (!file || !window.targetUploadLJK) return;

    let t = window.targetUploadLJK;
    let safePaket = window.sanitasiKeyRekapFirebase(t.paket);
    let paketData = (window.adminBankUjianData && (window.adminBankUjianData[t.paket] || window.adminBankUjianData[safePaket])) || null;
    let soalArr = (paketData && paketData.soal) ? window.normalisasiSoalUjianCBT(paketData.soal) : [];
    let jmlPG = soalArr.filter(function(q) { return q.type === 'PG' || q.type === 'PGK'; }).length;
    let jmlIS = soalArr.filter(function(q) { return q.type === 'IS'; }).length;
    let cfg = window.ambilKonfigLayoutLJKSinkron(jmlPG, jmlIS);
    let boxDef = (cfg.pages[0] && cfg.pages[0].isBlock) ? cfg.pages[0].isBlock.boxes : 16;

    window.jalankanScanLJKSinkron([file], jmlPG, jmlIS, boxDef);
};

// =========================================================================
// 2. KOREKSI & EDIT JAWABAN SISWA LENGKAP (PG, PGK, IS, ESSAY, & FOTO LJK)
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
    let paketSoalAsal = (dataSiswa.isRemedial && dataSiswa.remedialDariPaket) ? dataSiswa.remedialDariPaket : labelPaketTampil;
    let safePktAsal = window.sanitasiKeyRekapFirebase(paketSoalAsal);
    let bankData = (window.adminBankUjianData && (window.adminBankUjianData[paketSoalAsal] || window.adminBankUjianData[safePktAsal] || window.adminBankUjianData[t.paket] || window.adminBankUjianData[labelPaketTampil] || window.adminBankUjianData[safePkt])) || null;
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
                    '<div><div style="font-size:10px; font-weight:bold; color:#d35400; margin-bottom:3px; text-transform:uppercase;">Koreksi Essay</div><div style="font-size:11px; color:#ba4a00;">Skala 0,00 – 1,00</div></div>' +
                    '<input type="number" id="input-koreksi-' + idx + '" step="0.01" min="0" max="1" value="' + fraksiSkor.toFixed(2) + '" style="width:68px; padding:5px; text-align:center; font-weight:bold; border:2px solid #d35400; border-radius:4px; color:#d35400; background:white; font-size:14px;" oninput="window.hitungSkorLiveKoreksi()">' +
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

    if (grupBelumBenar.length === 0 && grupSudahBenar.length === 0 && grupPGdanPGK.length > 0) {
        window.modeTampilanKoreksiPG = true;
    }

    window.toggleTampilanPGKoreksi(Boolean(window.modeTampilanKoreksiPG));
    window.hitungSkorLiveKoreksi();
    window.bukaModal('modal-koreksi-ujian');
};

window.hitungSkorLiveKoreksi = function() {
    let t = window.tempKoreksiTarget;
    if (!t || !t.data) return;

    let labelPaketAsli = (t.data.isRemedial && t.data.remedialDariPaket) ? t.data.remedialDariPaket : (t.data.paketAsli || t.paket);
    let safePkt = window.sanitasiKeyRekapFirebase(labelPaketAsli);
    let bankData = (window.adminBankUjianData && (window.adminBankUjianData[labelPaketAsli] || window.adminBankUjianData[safePkt] || window.adminBankUjianData[t.paket])) || null;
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

    let sumberSoalRem = (t.data.isRemedial && t.data.remedialDariPaket) ? t.data.remedialDariPaket : paketAsli;
    let safeSumberRem = window.sanitasiKeyRekapFirebase(sumberSoalRem);
    let bankData = (window.adminBankUjianData && (window.adminBankUjianData[sumberSoalRem] || window.adminBankUjianData[safeSumberRem] || window.adminBankUjianData[t.paket] || window.adminBankUjianData[safePkt] || window.adminBankUjianData[paketAsli])) || null;
    let updateDetail = (t.data.detail || []).slice();
    let bobotIdeal = window.hitungBobotIdealUjian(bankData, updateDetail);

    let totalPoinBaru = 0;
    let totalMaxBaru = 0;
    let xpTambahanSiswa = 0;

    updateDetail.forEach(function(h, idx) {
        let tipeUpper = String(h.tipe || h.type || 'PG').trim().toUpperCase();
        let pAwal = Number(h.poinDidapat !== undefined ? h.poinDidapat : (h.poin || 0)) || 0;
        let wasCorrect = pAwal > 0;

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
// 3. FITUR "NILAI SAYA" KHUSUS AKUN SISWA (ISOLASI KETAT & HEMAT KUOTA)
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

    window.bacaDataRestFirebase(pathIndividu, function(dataRekap) {
        if (!dataRekap) {
            if (tbodyBaris) tbodyBaris.innerHTML = '<tr><td colspan="6" style="padding:18px; color:#e74c3c; font-weight:bold;">Data nilai tidak ditemukan.</td></tr>';
            return;
        }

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

        let skorTampil = (kat === "Essay") ? window.hitungFraksiSkorButir(item) : (isBenar ? 1 : 0);
        if (kat === "PG" || kat === "PGK") {
            pgItems.push({ idxAsli: idx + 1, item: item, isBenar: skorTampil });
        } else {
            isItems.push({ idxAsli: idx + 1, item: item, isBenar: skorTampil });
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

    htmlSpreadsheet += '<tr style="background:#fef9e7;"><td style="text-align:left; font-weight:900; color:#d35400;">🔑 KUNCI JAWABAN</td>';
    gabunganItems.forEach(function(entry) {
        let rawK = entry.item.kunci || [];
        let kStr = Array.isArray(rawK) ? rawK.join(", ") : String(rawK || "-");
        let shortK = kStr.length > 14 ? (kStr.substring(0, 14) + "...") : kStr;
        htmlSpreadsheet += '<td style="font-weight:800; color:#d35400; font-size:12px;" title="' + kStr.replace(/"/g, '&quot;') + '">' + shortK + '</td>';
    });
    htmlSpreadsheet += '<td style="font-weight:900; color:#d35400;">100</td></tr>';

    htmlSpreadsheet += '<tr style="background:#ffffff;"><td style="text-align:left; font-weight:800; color:#1e293b;">✍️ JAWABAN SAYA</td>';
    gabunganItems.forEach(function(entry) {
        let rawJ = entry.item.jawabSiswa !== undefined ? entry.item.jawabSiswa : (entry.item.jawabanSiswa || "-");
        let jStr = Array.isArray(rawJ) ? rawJ.join(", ") : String(rawJ || "-");
        let shortJ = jStr.length > 14 ? (jStr.substring(0, 14) + "...") : jStr;
        htmlSpreadsheet += '<td style="font-weight:bold; color:#334155; font-size:12px;" title="' + jStr.replace(/"/g, '&quot;') + '">' + shortJ + '</td>';
    });
    htmlSpreadsheet += '<td style="font-weight:900; color:#0b3954;">' + (d.nilaiAkhir !== undefined ? Number(d.nilaiAkhir).toFixed(1) : "-") + '</td></tr>';

    htmlSpreadsheet += '<tr style="background:#f8fafc;"><td style="text-align:left; font-weight:800; color:#16a085;">📊 SKOR (0–1)</td>';
    gabunganItems.forEach(function(entry) {
        let v = Number(entry.isBenar) || 0;
        let bg = v >= 1 ? "#d4edda" : (v > 0 ? "#fef9e7" : "#f8d7da");
        let col = v >= 1 ? "#155724" : (v > 0 ? "#b45309" : "#721c24");
        let lbl = window.formatSkorFraksiRekap(v, true);
        htmlSpreadsheet += '<td style="background:' + bg + '; color:' + col + '; font-weight:900; font-size:13px;">' + lbl + '</td>';
    });
    htmlSpreadsheet += '<td style="font-weight:900; color:#16a085;">' + (d.nilaiAkhir !== undefined ? Number(d.nilaiAkhir).toFixed(1) : "-") + '</td></tr>';
    htmlSpreadsheet += '</tbody></table></div>';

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