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

window.renderDropdownRekap = function() {
    let selKelas = document.getElementById('filter-rekap-kelas');
    let selPaket = document.getElementById('filter-rekap-paket');
    if (!selKelas || !selPaket) return;

    let kelasAktif = selKelas.value || window.kelasAktifAdmin || "";
    let kelasSet = new Set(Object.keys(window.adminData || {}));

    Object.keys(window.adminRekapNilaiData || {}).forEach(function(k) {
        if (k && String(k).trim()) kelasSet.add(String(k).trim());
    });

    Object.values(window.akunSiswaData || {}).forEach(function(ak) {
        if (ak && ak.kelas && String(ak.kelas).trim()) kelasSet.add(String(ak.kelas).trim());
    });

    kelasSet.add("Umum");

    let kelasArr = Array.from(kelasSet).filter(function(k) {
        return k.toLowerCase() !== "umum";
    }).sort();

    let htmlK = '<option value="">-- Pilih Kelas --</option>';
    kelasArr.forEach(function(k) {
        htmlK += '<option value="' + k + '" ' + (k === kelasAktif ? 'selected' : '') + '>' + k + '</option>';
    });
    htmlK += '<option value="Umum" ' + (kelasAktif === "Umum" ? 'selected' : '') + '>🌍 Umum (Akun Baru / Mandiri)</option>';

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
    let semuaSiswaKelas = (typeof window.ambilSemuaSiswaKelasRekap === "function") ? window.ambilSemuaSiswaKelasRekap(selKelas) : (window.adminData[selKelas] || []);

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

window.triggerUploadLJK = function(kelas, paket, nama) {
    window.targetUploadLJK = { kelas: kelas, paket: paket, nama: nama };
    let inputLJK = document.getElementById('input-file-ljk');
    if (inputLJK) inputLJK.click();
};

// --- MESIN PENGOLAH CITRA & OMR LOKAL KHUSUS LEMBAR KUNCI JAWABAN ---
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
    let c = offsetC || 16;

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

window.deteksiGridLJK = function(bin, w, h) {
    let yBand1 = Math.round(h * 0.22);
    let yBand2 = Math.round(h * 0.84);
    let bandH = Math.max(1, yBand2 - yBand1);

    let vProj = new Float32Array(w);
    for (let x = 0; x < w; x++) {
        let cnt = 0;
        for (let y = yBand1; y < yBand2; y++) {
            if (bin[y * w + x]) cnt++;
        }
        vProj[x] = cnt / bandH;
    }

    let pgPeaksV = window.cariPuncakProyeksi(vProj, Math.round(w * 0.015), Math.round(w * 0.46), 0.34, Math.max(6, Math.round(w * 0.012)));
    let pgLeft = Math.round(w * 0.06);
    let pgRight = Math.round(w * 0.40);

    if (pgPeaksV.length >= 2) {
        let validL = pgPeaksV.filter(function(p) { return p.idx >= w * 0.02 && p.idx <= w * 0.44; });
        if (validL.length >= 2) {
            let candL = validL[0].idx;
            let candR = validL[validL.length - 1].idx;
            if ((candR - candL) >= w * 0.24 && (candR - candL) <= w * 0.43) {
                pgLeft = candL;
                pgRight = candR;
            }
        }
    }

    let pgW = Math.max(60, pgRight - pgLeft);
    let pgColFrac = [0, 0.142, 0.314, 0.486, 0.657, 0.829, 1.0];
    let pgColX = pgColFrac.map(function(fr) {
        return window.snapGarisKePuncak(pgPeaksV, pgLeft + fr * pgW, pgW * 0.065);
    });

    let cariBatasKiriRentang = function(yA, yB, xCenter) {
        let bestX = xCenter, bestV = -1;
        let rX = Math.max(8, Math.round(w * 0.025));
        for (let x = Math.max(0, xCenter - rX); x <= Math.min(w - 1, xCenter + rX); x++) {
            let c = 0;
            for (let y = yA; y < yB; y++) if (bin[y * w + x]) c++;
            if (c > bestV) { bestV = c; bestX = x; }
        }
        return bestX;
    };
    let pgTopX = cariBatasKiriRentang(Math.round(h * 0.20), Math.round(h * 0.40), pgColX[0]);
    let pgBotX = cariBatasKiriRentang(Math.round(h * 0.65), Math.round(h * 0.85), pgColX[0]);
    let pgSlantPerY = (pgBotX - pgTopX) / Math.max(1, h * 0.45);
    if (Math.abs(pgSlantPerY) > 0.08) pgSlantPerY = 0;
    let pgRefY = h * 0.52;

    let hProjPG = new Float32Array(h);
    for (let y = Math.round(h * 0.08); y < Math.round(h * 0.98); y++) {
        let shift = Math.round((y - pgRefY) * pgSlantPerY);
        let x1 = Math.max(0, pgLeft + shift + 4);
        let x2 = Math.min(w - 1, pgRight + shift - 4);
        let cnt = 0;
        for (let x = x1; x <= x2; x++) if (bin[y * w + x]) cnt++;
        hProjPG[y] = cnt / Math.max(1, x2 - x1);
    }

    let pgPeaksH = window.cariPuncakProyeksi(hProjPG, Math.round(h * 0.09), Math.round(h * 0.97), 0.46, Math.max(5, Math.round(h * 0.008)));
    let pgTop = Math.round(h * 0.14);
    let pgBottom = Math.round(h * 0.92);
    if (pgPeaksH.length >= 10) {
        pgTop = pgPeaksH[0].idx;
        pgBottom = pgPeaksH[pgPeaksH.length - 1].idx;
    }

    let pgRowY = [];
    let pgStep = (pgBottom - pgTop) / 40;
    for (let r = 0; r <= 40; r++) {
        pgRowY.push(window.snapGarisKePuncak(pgPeaksH, pgTop + r * pgStep, pgStep * 0.30));
    }

    let isSearchLeft = Math.min(w - 40, pgRight + Math.round(w * 0.015));
    let isPeaksV = window.cariPuncakProyeksi(vProj, isSearchLeft, Math.round(w * 0.985), 0.32, Math.max(6, Math.round(w * 0.012)));

    let isLeft = Math.min(w - 100, pgRight + Math.round(w * 0.03));
    let isRight = Math.round(w * 0.94);
    if (isPeaksV.length >= 2) {
        let candIL = isPeaksV[0].idx;
        let candIR = isPeaksV[isPeaksV.length - 1].idx;
        if ((candIR - candIL) >= w * 0.35) {
            isLeft = candIL;
            isRight = candIR;
        }
    }
    let isW = Math.max(120, isRight - isLeft);
    let isColSplit = window.snapGarisKePuncak(isPeaksV, isLeft + isW * 0.10, isW * 0.06);

    let isTopX = cariBatasKiriRentang(Math.round(h * 0.20), Math.round(h * 0.40), isLeft);
    let isBotX = cariBatasKiriRentang(Math.round(h * 0.65), Math.round(h * 0.85), isLeft);
    let isSlantPerY = (isBotX - isTopX) / Math.max(1, h * 0.45);
    if (Math.abs(isSlantPerY) > 0.08) isSlantPerY = pgSlantPerY;

    let hProjIS = new Float32Array(h);
    for (let y = Math.round(h * 0.08); y < Math.round(h * 0.98); y++) {
        let shift = Math.round((y - pgRefY) * isSlantPerY);
        let x1 = Math.max(0, isLeft + shift + 4);
        let x2 = Math.min(w - 1, isRight + shift - 4);
        let cnt = 0;
        for (let x = x1; x <= x2; x++) if (bin[y * w + x]) cnt++;
        hProjIS[y] = cnt / Math.max(1, x2 - x1);
    }

    let isPeaksH = window.cariPuncakProyeksi(hProjIS, Math.round(h * 0.09), Math.round(h * 0.975), 0.46, Math.max(5, Math.round(h * 0.008)));
    let isTop = pgTop;
    let isBottom = Math.min(h - 4, Math.round(pgBottom + pgStep * 1.1));
    if (isPeaksH.length >= 10) {
        isTop = isPeaksH[0].idx;
        isBottom = isPeaksH[isPeaksH.length - 1].idx;
    }

    let isRow1Top = isTop + (isBottom - isTop) / 41.3;
    if (isPeaksH.length >= 2) {
        let firstGap = isPeaksH[1].idx - isPeaksH[0].idx;
        let expectedH = (isBottom - isTop) / 41;
        if (firstGap >= expectedH * 0.7 && firstGap <= expectedH * 2.1) {
            isRow1Top = isPeaksH[1].idx;
        }
    }

    let isRowY = [];
    let isStep = (isBottom - isRow1Top) / 40;
    for (let r = 0; r <= 40; r++) {
        isRowY.push(window.snapGarisKePuncak(isPeaksH, isRow1Top + r * isStep, isStep * 0.30));
    }

    return {
        pgColX: pgColX,
        pgRowY: pgRowY,
        pgSlantPerY: pgSlantPerY,
        pgRefY: pgRefY,
        isLeft: isLeft,
        isColSplit: isColSplit,
        isRight: isRight,
        isRowY: isRowY,
        isSlantPerY: isSlantPerY
    };
};

window.deteksiSilangPGRow = function(bin, w, h, grid, rowIdx, isPGK) {
    if (rowIdx < 0 || rowIdx >= 40) return isPGK ? [] : "-";
    let y0 = grid.pgRowY[rowIdx];
    let y1 = grid.pgRowY[rowIdx + 1];
    let rowH = Math.max(8, y1 - y0);
    let yMid = (y0 + y1) / 2;
    let slantShift = Math.round((yMid - grid.pgRefY) * grid.pgSlantPerY);

    let padY = Math.max(2, Math.round(rowH * 0.16));
    let cy1 = Math.max(0, y0 + padY);
    let cy2 = Math.min(h - 1, y1 - padY);
    let huruf = ["A", "B", "C", "D", "E"];
    let stats = [];

    for (let c = 0; c < 5; c++) {
        let x0 = grid.pgColX[c + 1] + slantShift;
        let x1 = grid.pgColX[c + 2] + slantShift;
        let colW = Math.max(10, x1 - x0);
        let padX = Math.max(2, Math.round(colW * 0.12));
        let cx1 = Math.max(0, x0 + padX);
        let cx2 = Math.min(w - 1, x1 - padX);

        let innerW = Math.max(1, cx2 - cx1 + 1);
        let innerH = Math.max(1, cy2 - cy1 + 1);
        let centerX1 = cx1 + Math.round(innerW * 0.33);
        let centerX2 = cx1 + Math.round(innerW * 0.67);
        let centerY1 = cy1 + Math.round(innerH * 0.16);
        let centerY2 = cy1 + Math.round(innerH * 0.84);

        let totalPx = 0, totalDark = 0;
        let outerPx = 0, outerDark = 0;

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
        s.score = s.excessTotal + (1.35 * s.excessOuter);
    });

    let kandidat = stats.filter(function(s) {
        return s.score >= 0.032 && (s.excessTotal >= 0.022 || s.excessOuter >= 0.022);
    }).sort(function(a, b) { return b.score - a.score; });

    if (kandidat.length === 0) {
        return { jawaban: isPGK ? [] : "-", boxes: [] };
    }

    if (kandidat.length >= 2) {
        let nonScribble = kandidat.filter(function(s) { return s.totalInk <= 0.36; });
        let heavyScribble = kandidat.filter(function(s) { return s.totalInk > 0.36; });
        if (heavyScribble.length > 0 && nonScribble.length > 0) {
            kandidat = nonScribble;
        }
    }

    if (isPGK) {
        let dipilih = kandidat.filter(function(s) { return s.score >= 0.038; });
        let labels = dipilih.map(function(s) { return s.label; }).sort();
        return { jawaban: labels, boxes: dipilih };
    }

    return { jawaban: kandidat[0].label, boxes: [kandidat[0]] };
};

window.siapkanKanvasBarisIsian = function(gray, bin, w, h, grid, rowIdx) {
    if (rowIdx < 0 || rowIdx >= 40) return { kosong: true };
    let y0 = grid.isRowY[rowIdx];
    let y1 = grid.isRowY[rowIdx + 1];
    let rowH = Math.max(10, y1 - y0);
    let yMid = (y0 + y1) / 2;
    let slantShift = Math.round((yMid - grid.pgRefY) * grid.isSlantPerY);

    let xStart = Math.max(0, grid.isColSplit + slantShift + 6);
    let xRightBorder = grid.isRight + slantShift;
    let xEnd = Math.min(w - 2, xRightBorder + Math.round(w * 0.03));
    let yStart = Math.max(0, y0 + Math.max(2, Math.round(rowH * 0.12)));
    let yEnd = Math.min(h - 1, y1 - Math.max(2, Math.round(rowH * 0.12)));

    let cw = xEnd - xStart + 1;
    let ch = yEnd - yStart + 1;
    if (cw < 20 || ch < 8) return { kosong: true };

    let localBin = new Uint8Array(cw * ch);
    let localBorderX = xRightBorder - xStart;

    for (let y = 0; y < ch; y++) {
        let srcRow = (yStart + y) * w;
        let dstRow = y * cw;
        for (let x = 0; x < cw; x++) {
            if (Math.abs(x - localBorderX) <= 2) {
                localBin[dstRow + x] = 0;
            } else {
                localBin[dstRow + x] = bin[srcRow + xStart + x];
            }
        }
    }

    let colDensity = new Float32Array(cw);
    for (let x = 0; x < cw; x++) {
        let c = 0;
        for (let y = 0; y < ch; y++) if (localBin[y * cw + x]) c++;
        colDensity[x] = c / ch;
    }

    let runStart = -1;
    let denseRanges = [];
    for (let x = 0; x < cw; x++) {
        if (colDensity[x] >= 0.46) {
            if (runStart === -1) runStart = x;
        } else {
            if (runStart !== -1 && (x - runStart) >= Math.max(16, Math.round(ch * 0.85))) {
                denseRanges.push([runStart, x - 1]);
            }
            runStart = -1;
        }
    }
    if (runStart !== -1 && (cw - runStart) >= Math.max(16, Math.round(ch * 0.85))) {
        denseRanges.push([runStart, cw - 1]);
    }

    if (denseRanges.length > 0) {
        let nonDenseDark = 0;
        for (let x = 0; x < cw; x++) {
            let inDense = denseRanges.some(function(rg) { return x >= rg[0] - 2 && x <= rg[1] + 2; });
            if (!inDense) {
                for (let y = 0; y < ch; y++) if (localBin[y * cw + x]) nonDenseDark++;
            }
        }
        if (nonDenseDark >= 24) {
            denseRanges.forEach(function(rg) {
                let a = Math.max(0, rg[0] - 2);
                let b = Math.min(cw - 1, rg[1] + 2);
                for (let y = 0; y < ch; y++) {
                    for (let x = a; x <= b; x++) localBin[y * cw + x] = 0;
                }
            });
        }
    }

    let darkCount = 0;
    let minX = cw, maxX = -1, minY = ch, maxY = -1;
    for (let y = 1; y < ch - 1; y++) {
        for (let x = 1; x < cw - 1; x++) {
            if (localBin[y * cw + x]) {
                darkCount++;
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }

    if (darkCount < 24 || (maxX - minX) < 8 || (maxY - minY) < 4) {
        return { kosong: true, box: { x1: xStart, y1: yStart, x2: xRightBorder, y2: yEnd } };
    }

    let cropW = maxX - minX + 1;
    let cropH = maxY - minY + 1;

    let rawCanv = document.createElement('canvas');
    rawCanv.width = cropW;
    rawCanv.height = cropH;
    let rCtx = rawCanv.getContext('2d');
    let imgData = rCtx.createImageData(cropW, cropH);
    for (let y = 0; y < cropH; y++) {
        for (let x = 0; x < cropW; x++) {
            let v = localBin[(minY + y) * cw + (minX + x)] ? 15 : 255;
            let p = (y * cropW + x) * 4;
            imgData.data[p] = v;
            imgData.data[p + 1] = v;
            imgData.data[p + 2] = v;
            imgData.data[p + 3] = 255;
        }
    }
    rCtx.putImageData(imgData, 0, 0);

    let scale = Math.min(3.0, Math.max(1.8, 56 / Math.max(10, cropH)));
    let pad = 22;
    let outCanv = document.createElement('canvas');
    outCanv.width = Math.round(cropW * scale) + pad * 2;
    outCanv.height = Math.round(cropH * scale) + pad * 2;
    let oCtx = outCanv.getContext('2d');
    oCtx.fillStyle = '#ffffff';
    oCtx.fillRect(0, 0, outCanv.width, outCanv.height);
    oCtx.imageSmoothingEnabled = true;
    oCtx.drawImage(rawCanv, pad, pad, Math.round(cropW * scale), Math.round(cropH * scale));

    return {
        kosong: false,
        canvas: outCanv,
        box: { x1: xStart, y1: yStart, x2: xRightBorder, y2: yEnd }
    };
};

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

window.bersihkanDanValidasiTeksOCRLJK = function(rawText, confidence, kunciArr) {
    let cleaned = String(rawText || '')
        .replace(/[\r\n]+/g, ' ')
        .replace(/[|_~=`{}\[\]<>\\^]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    while (cleaned.length > 0 && /^[\.\-\:\;\,\!\?\'\"]/.test(cleaned)) {
        cleaned = cleaned.slice(1).trim();
    }
    while (cleaned.length > 0 && /[\-\:\;\,\'\"]$/.test(cleaned.slice(-1))) {
        cleaned = cleaned.slice(0, -1).trim();
    }

    if (!cleaned) return '';

    let nonSpace = cleaned.replace(/\s+/g, '');
    let alnumOnly = cleaned.replace(/[^a-zA-Z0-9]/g, '');
    if (alnumOnly.length === 0) return '';

    let alphaRatio = alnumOnly.length / Math.max(1, nonSpace.length);
    let cocokKunci = window.cocokkanJawabanIsianLJK(cleaned, kunciArr);

    if (cocokKunci) return cleaned;

    let hanyaSatuHurufBukanAngka = (alnumOnly.length < 2 && !/^\d$/.test(alnumOnly));
    if (hanyaSatuHurufBukanAngka || alphaRatio < 0.65 || (Number(confidence) || 0) < 42) {
        return '';
    }

    return cleaned;
};

window.prosesUploadLJK = async function(inputElem) {
    let file = inputElem.files[0];
    if (!file) return;

    let t = window.targetUploadLJK;
    inputElem.value = "";
    if (!t) return;

    let toast = document.createElement('div');
    toast.style.cssText = "position:fixed; top:20px; left:50%; transform:translateX(-50%); background:#e67e22; color:white; padding:12px 24px; border-radius:26px; font-family:'Poppins', sans-serif; font-size:13px; font-weight:bold; box-shadow:0 6px 20px rgba(0,0,0,0.28); z-index:9999999; text-align:center; max-width:92vw;";
    toast.innerHTML = "⏳ Menyiapkan Mesin Scanner Lokal...<br><span style='font-size:11px; font-weight:normal;'>Memindai LJK: " + t.nama + "</span>";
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

        toast.innerHTML = "🖼️ Menganalisis Garis Tabel & Pencahayaan...<br><span style='font-size:11px; font-weight:normal;'>Mendeteksi kolom PG & Isian</span>";
        let imgObj = await new Promise(function(resolve, reject) {
            let reader = new FileReader();
            reader.onload = function(ev) {
                let im = new Image();
                im.onload = function() { resolve(im); };
                im.onerror = function() { reject(new Error("Gagal membaca file gambar.")); };
                im.src = ev.target.result;
            };
            reader.onerror = function() { reject(new Error("Gagal membuka file.")); };
            reader.readAsDataURL(file);
        });

        let maxW = 1500;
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
        let bin = window.binarisasiAdaptifLJK(gray, sat, cw, ch, Math.max(14, Math.round(cw * 0.014)), 15);
        let grid = window.deteksiGridLJK(bin, cw, ch);

        let annotCanv = document.createElement('canvas');
        annotCanv.width = cw;
        annotCanv.height = ch;
        let aCtx = annotCanv.getContext('2d');
        aCtx.drawImage(mainCanv, 0, 0);

        let adaIsianAtauEssay = soalArr.some(function(q) { return q.type === 'IS' || q.type === 'Essay'; });
        if (adaIsianAtauEssay) {
            if (!window.Tesseract && typeof window.pastikanMesinDokumenSiap === 'function') {
                toast.innerHTML = "⏳ Memuat Mesin Tesseract Lokal...<br><span style='font-size:11px; font-weight:normal;'>Hanya sekali muat pada sesi ini</span>";
                await window.pastikanMesinDokumenSiap('ocr');
            }
            if (window.Tesseract) {
                worker = await window.Tesseract.createWorker('ind');
                if (typeof worker.setParameters === 'function') {
                    await worker.setParameters({ tessedit_pageseg_mode: '7' });
                }
            }
        }

        let totalNilai = 0;
        let totalMax = 0;
        let hasilDetail = [];
        let pgRowCursor = 0;
        let isRowCursor = 0;
        let totalISCount = soalArr.filter(function(q) { return q.type === 'IS' || q.type === 'Essay'; }).length;
        let isDiproses = 0;

        for (let idx = 0; idx < soalArr.length; idx++) {
            let q = soalArr[idx];
            let noSoal = idx + 1;
            let ansSiswa = "";
            let poin = 0;
            let maxP = bobot[q.type] || 0;
            let status = "Salah";

            if (q.type === 'PG' || q.type === 'PGK') {
                let det = window.deteksiSilangPGRow(bin, cw, ch, grid, pgRowCursor, q.type === 'PGK');
                pgRowCursor++;

                aCtx.strokeStyle = '#16a34a';
                aCtx.lineWidth = 3;
                (det.boxes || []).forEach(function(bx) {
                    aCtx.strokeRect(bx.cx1, bx.cy1, bx.cx2 - bx.cx1, bx.cy2 - bx.cy1);
                });

                if (q.type === 'PG') {
                    ansSiswa = det.jawaban || "-";
                    let normKey = window.normalisasiKunciPGK(q.correct, q.options);
                    if (ansSiswa !== "-" && normKey.length > 0 && ansSiswa === normKey[0]) {
                        poin = maxP;
                        status = "Benar";
                    }
                } else {
                    let ansArr = Array.isArray(det.jawaban) ? det.jawaban : [];
                    ansSiswa = ansArr.length > 0 ? ansArr.join(", ") : "-";
                    if (window.apakahJawabanPGKBenar(ansArr, q.correct, q.options)) {
                        poin = maxP;
                        status = "Benar Sempurna";
                    }
                }
            } else {
                isDiproses++;
                toast.innerHTML = "🔍 Membaca Tulisan Tangan (" + isDiproses + "/" + totalISCount + ")...<br><span style='font-size:11px; font-weight:normal;'>Baris Isian #" + (isRowCursor + 1) + " • Yang buram otomatis dikosongkan</span>";
                let prep = window.siapkanKanvasBarisIsian(gray, bin, cw, ch, grid, isRowCursor);
                isRowCursor++;

                if (prep.box) {
                    aCtx.strokeStyle = prep.kosong ? 'rgba(148,163,184,0.45)' : '#f59e0b';
                    aCtx.lineWidth = 2;
                    aCtx.strokeRect(prep.box.x1, prep.box.y1, prep.box.x2 - prep.box.x1, prep.box.y2 - prep.box.y1);
                }

                if (prep.kosong || !worker) {
                    ansSiswa = "";
                } else {
                    let ocrRes = await worker.recognize(prep.canvas);
                    let rawTxt = (ocrRes && ocrRes.data && ocrRes.data.text) ? ocrRes.data.text : "";
                    let conf = (ocrRes && ocrRes.data && typeof ocrRes.data.confidence === 'number') ? ocrRes.data.confidence : 0;
                    ansSiswa = window.bersihkanDanValidasiTeksOCRLJK(rawTxt, conf, q.correct);
                }

                if (q.type === 'IS') {
                    if (ansSiswa && window.cocokkanJawabanIsianLJK(ansSiswa, q.correct)) {
                        poin = maxP;
                        status = "Benar";
                    } else {
                        poin = 0;
                        status = ansSiswa ? "Salah" : "Menunggu Guru";
                    }
                } else {
                    poin = 0;
                    status = "Menunggu Guru";
                }
            }

            totalNilai += poin;
            totalMax += maxP;
            hasilDetail.push({
                nomor: noSoal,
                soal: q.question || "",
                tipe: q.type,
                kunci: q.correct || [],
                jawabSiswa: ansSiswa,
                jawabanSiswa: ansSiswa,
                pembahasan: q.explanation || "Tidak ada pembahasan.",
                poin: poin,
                poinDidapat: poin,
                maxPoin: maxP,
                status: status
            });
        }

        if (worker) {
            await worker.terminate();
            worker = null;
        }

        let previewKey = safeKelas + "__" + safePaket + "__" + safeNama;
        try {
            window._ljkPreviewPhotoMap[previewKey] = annotCanv.toDataURL('image/jpeg', 0.72);
        } catch (e) {}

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
            if (typeof window.renderLedgerSiswa === "function") window.renderLedgerSiswa();
            if (typeof window.renderRemedialTabAdmin === "function") window.renderRemedialTabAdmin();

            toast.style.background = "#27ae60";
            toast.innerHTML = "✅ LJK Selesai Dipindai! Nilai Sementara: <b>" + payload.nilaiAkhir + "</b><br><span style='font-size:11px; font-weight:normal;'>Membuka Detail & Koreksi agar Anda bisa memeriksa/mengedit...</span>";
            setTimeout(function() { toast.remove(); }, 3200);

            window.tempKoreksiTarget = { kelas: t.kelas, paket: t.paket };
            window.modeTampilanKoreksiPG = false;
            window.muatDataKoreksi(safeNama);
        }, function(err) {
            throw new Error(err ? err.message : "Gagal menyimpan hasil scan ke server.");
        });

    } catch (err) {
        if (worker) {
            try { await worker.terminate(); } catch (e) {}
        }
        console.error(err);
        toast.style.background = "#c0392b";
        toast.innerHTML = "❌ Gagal memindai LJK: " + (err ? err.message : "Error");
        setTimeout(function() { toast.remove(); }, 4200);
    }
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

    htmlSpreadsheet += '<tr style="background:#f8fafc;"><td style="text-align:left; font-weight:800; color:#16a085;">📊 SKOR ANALISIS (0/1)</td>';
    gabunganItems.forEach(function(entry) {
        let bg = entry.isBenar ? "#d4edda" : "#f8d7da";
        let col = entry.isBenar ? "#155724" : "#721c24";
        htmlSpreadsheet += '<td style="background:' + bg + '; color:' + col + '; font-weight:900; font-size:13px;">' + entry.isBenar + '</td>';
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