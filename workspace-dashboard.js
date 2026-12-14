/* =========================================================================
   WORKSPACE DASHBOARD ENGINE V2 (MY WORKSPACE -> RUANG DASHBOARD)
   - Kiri Atas  : Rencana Pembelajaran Hari Ini (Versi Informasi / Read-Only)
   - Kanan      : To-Do List Harian (Centang, Ganti Tiap Hari, & History Tanggal)
   - Kiri Bawah : Tugas & Agenda Mendatang + Pengingat Praktikum
   - Paling Bawah: Ujian Aktif (Pause/Lanjutkan/Monitor) & Pengingat Remedial
   - Catatan Guru: Terpasang Utuh di Ruang Kanan My Workspace (Non-Floating)
   ========================================================================= */

window._wsDashboardState = {
    tasks: [],
    todosByDate: {},
    selectedTodoDate: '',
    lastKnownToday: '',
    rangeDays: 21,
    loadedFromServer: false
};

window.wsDashGetGuru = function() {
    return (window.guruAktif || sessionStorage.getItem('guruTarget') || sessionStorage.getItem('username') || 'mahardika')
        .toString().trim().toLowerCase();
};

window.wsDashEsc = function(str) {
    return String(str === undefined || str === null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
};

window.wsDashTodayISO = function() {
    let d = new Date();
    let y = d.getFullYear();
    let m = String(d.getMonth() + 1).padStart(2, '0');
    let day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
};

window.wsDashOffsetISO = function(daysOffset, baseIso) {
    let d;
    if (baseIso && /^\d{4}-\d{2}-\d{2}/.test(baseIso)) {
        let p = baseIso.slice(0, 10).split('-');
        d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
    } else {
        d = new Date();
    }
    d.setDate(d.getDate() + (parseInt(daysOffset, 10) || 0));
    let y = d.getFullYear();
    let m = String(d.getMonth() + 1).padStart(2, '0');
    let day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
};

window.wsDashDiffDays = function(isoStr) {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}/.test(String(isoStr))) return null;
    let parts = String(isoStr).slice(0, 10).split('-');
    let target = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    let now = new Date();
    let today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((target.getTime() - today.getTime()) / 86400000);
};

window.wsDashFormatTglID = function(isoStr) {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}/.test(String(isoStr))) return isoStr || '-';
    let parts = String(isoStr).slice(0, 10).split('-');
    let dt = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    try {
        return dt.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
        return isoStr;
    }
};

window.wsDashFormatTglPendek = function(isoStr) {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}/.test(String(isoStr))) return isoStr || '-';
    let parts = String(isoStr).slice(0, 10).split('-');
    let dt = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    try {
        return dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    } catch (e) {
        return isoStr.slice(5);
    }
};

window.wsDashLabelCountdown = function(diff) {
    if (diff === null || isNaN(diff)) return '';
    if (diff < 0) return 'Terlewat ' + Math.abs(diff) + ' hr';
    if (diff === 0) return 'Hari Ini';
    if (diff === 1) return 'Besok';
    if (diff < 7) return diff + ' hari lagi';
    let minggu = Math.floor(diff / 7);
    let sisa = diff % 7;
    return sisa === 0 ? (minggu + ' minggu lagi') : (minggu + ' mgg ' + sisa + ' hr');
};

window.wsDashGreeting = function() {
    let jam = new Date().getHours();
    if (jam < 11) return 'Selamat Pagi';
    if (jam < 15) return 'Selamat Siang';
    if (jam < 18) return 'Selamat Sore';
    return 'Selamat Malam';
};

/* =========================================================================
   PENYIMPANAN & SINKRONISASI DATA DASHBOARD (FIREBASE + LOCALSTORAGE)
   ========================================================================= */
window.wsDashLocalKey = function() {
    return 'ws_dashboard_tasks_' + window.wsDashGetGuru();
};

window.wsDashPastikanTanggalAktif = function() {
    let today = window.wsDashTodayISO();
    let st = window._wsDashboardState;
    // Otomatis pindah ke tanggal baru saat pergantian hari
    if (!st.lastKnownToday || st.lastKnownToday !== today) {
        if (!st.selectedTodoDate || st.selectedTodoDate === st.lastKnownToday) {
            st.selectedTodoDate = today;
        }
        st.lastKnownToday = today;
    }
    if (!st.selectedTodoDate) st.selectedTodoDate = today;
    if (!st.todosByDate || typeof st.todosByDate !== 'object') st.todosByDate = {};
};

window.simpanDataDashboardWS = function() {
    let payload = {
        tasks: Array.isArray(window._wsDashboardState.tasks) ? window._wsDashboardState.tasks : [],
        todosByDate: (window._wsDashboardState.todosByDate && typeof window._wsDashboardState.todosByDate === 'object')
            ? window._wsDashboardState.todosByDate
            : {},
        updatedAt: Date.now()
    };

    try {
        localStorage.setItem(window.wsDashLocalKey(), JSON.stringify(payload));
    } catch (e) {}

    let path = 'data_guru/' + window.wsDashGetGuru() + '/dashboard_workspace';
    if (typeof window.tulisDataRestFirebase === 'function') {
        window.tulisDataRestFirebase(path, payload, 'PUT', function() {}, function() {});
    }
};

window.bacaNodeRestAman = function(path, forceRefresh) {
    return new Promise(function(resolve) {
        if (typeof window.bacaDataRestFirebase !== 'function') return resolve(null);
        window.bacaDataRestFirebase(path, function(val) {
            resolve(val || null);
        }, function() {
            resolve(null);
        }, { forceRefresh: Boolean(forceRefresh), ttlMs: forceRefresh ? 0 : 30000 });
    });
};

window.normalisasiTodosByDate = function(rawMap) {
    let hasil = {};
    if (!rawMap || typeof rawMap !== 'object') return hasil;
    Object.keys(rawMap).forEach(function(tgl) {
        if (!/^\d{4}-\d{2}-\d{2}/.test(tgl)) return;
        let arr = Array.isArray(rawMap[tgl]) ? rawMap[tgl] : Object.values(rawMap[tgl] || {});
        let bersih = arr.filter(function(item) { return item && item.text; });
        if (bersih.length > 0) hasil[tgl] = bersih;
    });
    return hasil;
};

window.muatDataDashboardWS = async function(forceRefresh) {
    window.wsDashPastikanTanggalAktif();
    let guru = window.wsDashGetGuru();
    let base = 'data_guru/' + guru;

    // 1. Muat cepat dari localStorage dulu
    try {
        let localRaw = localStorage.getItem(window.wsDashLocalKey());
        if (localRaw && !window._wsDashboardState.loadedFromServer) {
            let parsed = JSON.parse(localRaw);
            if (parsed && Array.isArray(parsed.tasks)) window._wsDashboardState.tasks = parsed.tasks;
            if (parsed && parsed.todosByDate) window._wsDashboardState.todosByDate = window.normalisasiTodosByDate(parsed.todosByDate);
        }
    } catch (e) {}

    // 2. Tarik paralel dari node Firebase ASLI proyek Mahardika
    let needAdminData  = forceRefresh || !window.adminData || Object.keys(window.adminData).length === 0;
    let needRekap      = forceRefresh || !window.adminRekapNilaiData || Object.keys(window.adminRekapNilaiData).length === 0;
    let needLedgerMeta = forceRefresh || !window.adminLedgerMetaData || Object.keys(window.adminLedgerMetaData).length === 0;
    let needAgenda     = forceRefresh || !window.adminAgendaData || Object.keys(window.adminAgendaData).length === 0;
    let needKalender   = forceRefresh || !window.adminJadwalKalenderData || !window.adminJadwalKalenderData.events;
    let needEkskul     = forceRefresh || !window._ekskulServerLoaded;

    let results = await Promise.all([
        window.bacaNodeRestAman(base + '/dashboard_workspace', forceRefresh),
        needAdminData  ? window.bacaNodeRestAman(base + '/admin_data', forceRefresh) : Promise.resolve(null),
        needRekap      ? window.bacaNodeRestAman(base + '/admin_rekap_nilai', forceRefresh) : Promise.resolve(null),
        needLedgerMeta ? window.bacaNodeRestAman(base + '/admin_ledger_meta', forceRefresh) : Promise.resolve(null),
        needAgenda     ? window.bacaNodeRestAman(base + '/admin_agenda', forceRefresh) : Promise.resolve(null),
        needKalender   ? window.bacaNodeRestAman(base + '/admin_jadwal_kalender', forceRefresh) : Promise.resolve(null),
        needEkskul     ? window.bacaNodeRestAman(base + '/admin_ekskul_data', forceRefresh) : Promise.resolve(null)
    ]);

    if (results[0] && typeof results[0] === 'object') {
        if (Array.isArray(results[0].tasks)) {
            window._wsDashboardState.tasks = results[0].tasks;
        } else if (results[0].tasks && typeof results[0].tasks === 'object') {
            window._wsDashboardState.tasks = Object.values(results[0].tasks).filter(Boolean);
        }
        if (results[0].todosByDate && typeof results[0].todosByDate === 'object') {
            window._wsDashboardState.todosByDate = window.normalisasiTodosByDate(results[0].todosByDate);
        }
        window._wsDashboardState.loadedFromServer = true;
        try { localStorage.setItem(window.wsDashLocalKey(), JSON.stringify(results[0])); } catch (e) {}
    }
    if (results[1] && typeof results[1] === 'object') window.adminData = results[1];
    if (results[2] && typeof results[2] === 'object') window.adminRekapNilaiData = results[2];
    if (results[3] && typeof results[3] === 'object') window.adminLedgerMetaData = results[3];
    if (results[4] && typeof results[4] === 'object') window.adminAgendaData = results[4];
    if (results[5] && typeof results[5] === 'object') window.adminJadwalKalenderData = results[5];
    if (results[6] && typeof results[6] === 'object') {
        if (typeof window.normalisasiSatuObjekEkskul === 'function') {
            let cleanedEk = {};
            Object.keys(results[6]).forEach(function(k) {
                if (results[6][k]) cleanedEk[k] = window.normalisasiSatuObjekEkskul(k, results[6][k]);
            });
            if (Object.keys(cleanedEk).length > 0) window.adminEkskulData = cleanedEk;
        } else {
            window.adminEkskulData = results[6];
        }
        window._ekskulServerLoaded = true;
    }

    // Sinkronkan Rencana Pembelajaran di balik layar agar versi informasi di Dashboard selalu terisi
    if (typeof window.sinkronkanDanRenderRencana === 'function') {
        try { window.sinkronkanDanRenderRencana(false); } catch (e) {}
    }

    window.renderDashboardWS();

    // Cek ulang sekali setelah 450ms apabila sinkronkanDanRenderRencana bersifat asinkron
    setTimeout(function() {
        if (window._adminWsActive && window._adminWsCurrentMenu === 'dashboard') {
            window.renderDashboardWS();
        }
    }, 450);
};

/* =========================================================================
   PEMBACA RENCANA PEMBELAJARAN VERSI INFORMASI (READ-ONLY) & DATA TERHUBUNG
   ========================================================================= */
window.wsDashEkstrakTeksSelRencana = function(td) {
    if (!td) return { main: '', sub: '' };
    let inp = td.querySelector('textarea, input');
    if (inp) {
        let val = String(inp.value || '').trim();
        let klon = td.cloneNode(true);
        klon.querySelectorAll('textarea, input').forEach(function(el) { el.remove(); });
        let subTxt = String(klon.innerText || klon.textContent || '').replace(/\s+/g, ' ').trim();
        return { main: val, sub: subTxt };
    }
    return { main: String(td.innerText || td.textContent || '').replace(/\s+/g, ' ').trim(), sub: '' };
};

window.wsDashKumpulkanDataTerhubung = function() {
    window.wsDashPastikanTanggalAktif();
    let todayISO = window.wsDashTodayISO();
    let rangeDays = window._wsDashboardState.rangeDays || 21;
    let tasks = Array.isArray(window._wsDashboardState.tasks) ? window._wsDashboardState.tasks : [];

    let rencanaHariIni = [];
    let tugasMendatang = [];
    let pengingatRemedial = [];
    let pengingatPraktikum = [];
    let prakUnikSet = new Set();

    let regexPrak = /praktikum|praktik|lab\b|mikroskop|eksperimen|reagen|lugol|biuret|osmosis|katalase|fermentasi|lkpd|preparat|alat\s*(&|dan)?\s*bahan/i;

    function tambahPraktikumUnik(obj) {
        let keyU = (String(obj.kelas || '') + '|' + String(obj.title || '') + '|' + String(obj.date || obj.dateText || '')).toLowerCase();
        if (prakUnikSet.has(keyU)) return;
        prakUnikSet.add(keyU);
        pengingatPraktikum.push(obj);
    }

    // A. BACA RENCANA PEMBELAJARAN HARI INI (VERSI INFORMASI READ-ONLY)
    let rowsToday = document.querySelectorAll('#tbody-rencana-hari-ini tr');
    rowsToday.forEach(function(tr) {
        let tds = tr.querySelectorAll('td');
        if (tds.length >= 4) {
            let jamObj    = window.wsDashEkstrakTeksSelRencana(tds[0]);
            let kelasRaw  = String(tds[1].innerText || '').replace(/HARI INI/gi, '').replace(/\s+/g, ' ').trim();
            let jpObj     = window.wsDashEkstrakTeksSelRencana(tds[2]);
            let agendaObj = window.wsDashEkstrakTeksSelRencana(tds[3]);
            let siapObj   = tds[4] ? window.wsDashEkstrakTeksSelRencana(tds[4]) : { main: '', sub: '' };
            let ketObj    = tds[5] ? window.wsDashEkstrakTeksSelRencana(tds[5]) : { main: '', sub: '' };

            let lowKls = kelasRaw.toLowerCase();
            if (kelasRaw && lowKls.indexOf('tidak ada') === -1 && lowKls.indexOf('belum') === -1 && lowKls.indexOf('libur') === -1) {
                rencanaHariIni.push({
                    jam: jamObj.main || '-',
                    kelas: kelasRaw,
                    jp: jpObj.main || '-',
                    agenda: agendaObj.main || '-',
                    agendaSub: agendaObj.sub || '',
                    persiapan: siapObj.main || '-',
                    keterangan: ketObj.main || '-'
                });

                if (regexPrak.test((agendaObj.main || '') + ' ' + (siapObj.main || '') + ' ' + (ketObj.main || ''))) {
                    tambahPraktikumUnik({
                        source: 'auto',
                        title: agendaObj.main || ('Praktikum ' + kelasRaw),
                        kelas: kelasRaw,
                        date: todayISO,
                        diff: 0,
                        alatBahan: siapObj.main || 'Cek persiapan alat & bahan di Rencana Pembelajaran'
                    });
                }
            }
        }
    });

    // Ambil juga banner kalender hari ini bila ada (mis. hari libur/acara)
    let bannerCalEl = document.getElementById('banner-kalender-hari-ini');
    let bannerHariIniTxt = (bannerCalEl && bannerCalEl.style.display !== 'none') ? String(bannerCalEl.innerText || '').trim() : '';

    // B. BACA RENCANA PEMBELAJARAN MENDATANG & AGENDA MENGAJAR TERAKHIR (DETEKSI PRAKTIKUM)
    let rowsNext = document.querySelectorAll('#tbody-rencana-pembelajaran tr');
    rowsNext.forEach(function(tr) {
        let tds = tr.querySelectorAll('td');
        if (tds.length >= 4) {
            let kelas = String(tds[0].innerText || '').replace(/\s+/g, ' ').trim();
            let jadwalTxt = String(tds[1].innerText || '').replace(/\s+/g, ' ').trim();
            let rencanaObj = window.wsDashEkstrakTeksSelRencana(tds[3]);
            let siapObj = tds[4] ? window.wsDashEkstrakTeksSelRencana(tds[4]) : { main: '' };

            if (kelas && rencanaObj.main && rencanaObj.main !== '-' && regexPrak.test(rencanaObj.main + ' ' + siapObj.main)) {
                tambahPraktikumUnik({
                    source: 'auto',
                    title: rencanaObj.main,
                    kelas: kelas,
                    dateText: jadwalTxt,
                    diff: 1,
                    alatBahan: siapObj.main || 'Siapkan alat/bahan praktikum sebelum pertemuan'
                });
            }
        }
    });

    if (window.adminAgendaData && typeof window.adminAgendaData === 'object') {
        Object.keys(window.adminAgendaData).sort().forEach(function(kls) {
            let arrAg = Array.isArray(window.adminAgendaData[kls]) ? window.adminAgendaData[kls] : Object.values(window.adminAgendaData[kls] || {});
            if (arrAg.length === 0) return;
            let terakhir = arrAg[arrAg.length - 1];
            if (terakhir && terakhir.rencana && regexPrak.test(terakhir.rencana + ' ' + (terakhir.ket || ''))) {
                tambahPraktikumUnik({
                    source: 'auto',
                    title: terakhir.rencana,
                    kelas: kls,
                    dateText: 'Rencana pertemuan berikutnya',
                    diff: 2,
                    alatBahan: terakhir.ket || 'Tercatat pada Rencana Berikutnya di Agenda Mengajar'
                });
            }
        });
    }

    // C. BACA KALENDER GURU (window.adminJadwalKalenderData.events)
    let calEvents = (window.adminJadwalKalenderData && window.adminJadwalKalenderData.events)
        ? window.adminJadwalKalenderData.events
        : null;
    if (calEvents && typeof calEvents === 'object') {
        Object.keys(calEvents).forEach(function(tglKey) {
            if (!/^\d{4}-\d{2}-\d{2}/.test(tglKey)) return;
            let diff = window.wsDashDiffDays(tglKey);
            if (diff === null || diff < 0 || diff > rangeDays) return;

            let rawVal = calEvents[tglKey];
            let items = Array.isArray(rawVal) ? rawVal : (typeof rawVal === 'string' ? [rawVal] : Object.values(rawVal || {}));
            items.forEach(function(ev) {
                let txt = typeof ev === 'string' ? ev : (ev && (ev.title || ev.text || ev.nama) ? (ev.title || ev.text || ev.nama) : '');
                if (!txt) return;
                tugasMendatang.push({
                    source: 'kalender',
                    title: txt,
                    date: tglKey,
                    diff: diff,
                    category: txt.toLowerCase().indexOf('libur/') === 0 ? 'libur' : (regexPrak.test(txt) ? 'praktikum' : 'kalender')
                });
                if (regexPrak.test(txt)) {
                    tambahPraktikumUnik({
                        source: 'kalender',
                        title: txt,
                        kelas: 'Kalender',
                        date: tglKey,
                        diff: diff,
                        alatBahan: 'Agenda praktikum tercatat di Kalender Guru'
                    });
                }
            });
        });
    }

    // D. BACA RENCANA MINGGUAN & UJIAN AKTIF EKSTRAKURIKULER
    let daftarUjianAktif = [];
    if (window.adminEkskulData && typeof window.adminEkskulData === 'object') {
        Object.keys(window.adminEkskulData).forEach(function(ekId) {
            let ek = window.adminEkskulData[ekId];
            if (!ek) return;
            let namaEk = ek.nama || 'Ekstrakurikuler';

            let renArr = Array.isArray(ek.rencana) ? ek.rencana : Object.values(ek.rencana || {});
            renArr.forEach(function(r) {
                if (!r || !r.tanggal) return;
                let diff = window.wsDashDiffDays(r.tanggal);
                if (diff === null || diff < 0 || diff > rangeDays) return;

                let judulRen = (r.minggu ? (r.minggu + ': ') : '') + (r.materi || r.aktivitas || 'Kegiatan Ekskul');
                tugasMendatang.push({
                    source: 'ekskul',
                    title: judulRen,
                    kelas: namaEk,
                    date: r.tanggal,
                    diff: diff,
                    notes: r.keterangan || r.aktivitas || '',
                    category: 'ekskul'
                });

                if (regexPrak.test((r.materi || '') + ' ' + (r.aktivitas || '') + ' ' + (r.keterangan || ''))) {
                    tambahPraktikumUnik({
                        source: 'ekskul',
                        title: judulRen,
                        kelas: namaEk,
                        date: r.tanggal,
                        diff: diff,
                        alatBahan: r.keterangan || r.aktivitas || 'Cek rincian alat di Rencana Mingguan Ekskul'
                    });
                }
            });

            if (ek.ujianAktif && typeof ek.ujianAktif === 'object') {
                Object.keys(ek.ujianAktif).forEach(function(kode) {
                    let u = ek.ujianAktif[kode];
                    if (u && u.paket) {
                        daftarUjianAktif.push({
                            kode: kode,
                            nama: '[Ekskul ' + namaEk + '] ' + u.paket,
                            durasi: Number(u.durasi) || 60,
                            isRemedial: false,
                            isPaused: Boolean(u.isPaused),
                            isEkskul: true
                        });
                    }
                });
            }
        });
    }

    // E. BACA UJIAN CBT REGULER / REMEDIAL AKTIF (TERMASUK STATUS PAUSE)
    if (window.adminUjianAktifData && typeof window.adminUjianAktifData === 'object') {
        Object.keys(window.adminUjianAktifData).forEach(function(kode) {
            let u = window.adminUjianAktifData[kode];
            if (u && u.paket) {
                daftarUjianAktif.push({
                    kode: kode,
                    nama: u.paket + (u.kelas ? (' (' + u.kelas + ')') : ''),
                    durasi: Number(u.durasi) || 90,
                    isRemedial: Boolean(u.isRemedial),
                    isPaused: Boolean(u.isPaused),
                    isEkskul: false
                });
            }
        });
    }

    // F. BACA REMEDIAL OTOMATIS (100% SINKRON DENGAN TAB REMEDIAL)
    let daftarKelas = Object.keys(window.adminData || {}).sort();
    daftarKelas.forEach(function(kls) {
        let siswaArr = (Array.isArray(window.adminData[kls]) ? window.adminData[kls] : Object.values(window.adminData[kls] || {})).slice().sort();
        if (siswaArr.length === 0) return;

        let kkm = (typeof window.dapatkanKKMKelas === 'function') ? window.dapatkanKKMKelas(kls) : 75;
        let kolomUjian = (typeof window.ambilKolomLedgerKelas === 'function')
            ? window.ambilKolomLedgerKelas(kls)
            : Object.keys((typeof window.ambilObjekRekapKelas === 'function' ? window.ambilObjekRekapKelas(kls) : (window.adminRekapNilaiData && window.adminRekapNilaiData[kls])) || {});

        kolomUjian.forEach(function(kol) {
            let rekapPaket = (typeof window.ambilObjekRekapPaket === 'function')
                ? window.ambilObjekRekapPaket(kls, kol)
                : ((window.adminRekapNilaiData && window.adminRekapNilaiData[kls] && window.adminRekapNilaiData[kls][kol]) || {});

            let siswaBelumTuntas = [];
            siswaArr.forEach(function(nama) {
                let dataSiswa = (typeof window.ambilDataSiswaDiObjekRekap === 'function')
                    ? window.ambilDataSiswaDiObjekRekap(rekapPaket, nama)
                    : rekapPaket[nama];

                if (dataSiswa && dataSiswa.nilaiAkhir !== undefined) {
                    let n = parseFloat(dataSiswa.nilaiAkhir);
                    if (!isNaN(n) && n < kkm) {
                        siswaBelumTuntas.push(nama + ' (' + n.toFixed(1) + ')');
                    }
                }
            });

            if (siswaBelumTuntas.length > 0) {
                pengingatRemedial.push({
                    source: 'auto',
                    kelas: kls,
                    paket: kol,
                    kkm: kkm,
                    count: siswaBelumTuntas.length,
                    preview: siswaBelumTuntas.slice(0, 3).join(', ') + (siswaBelumTuntas.length > 3 ? (', +' + (siswaBelumTuntas.length - 3) + ' lainnya') : '')
                });
            }
        });
    });

    // G. TUGAS MENDATANG & PRAKTIKUM MANUAL
    tasks.forEach(function(t) {
        if (!t || !t.id) return;
        let diff = window.wsDashDiffDays(t.date || todayISO);
        let item = Object.assign({}, t, { source: 'manual', diff: diff });

        if (!t.done && t.category === 'praktikum') {
            tambahPraktikumUnik({
                source: 'manual',
                id: t.id,
                title: t.title,
                kelas: t.kelas || '-',
                date: t.date,
                diff: diff,
                alatBahan: t.alatBahan || t.notes || 'Belum ada daftar alat/bahan'
            });
        }

        if (diff !== null && ((diff >= 0 && diff <= rangeDays) || (diff < 0 && !t.done))) {
            tugasMendatang.push(item);
        }
    });

    tugasMendatang.sort(function(a, b) {
        let dA = a.done ? 1 : 0;
        let dB = b.done ? 1 : 0;
        if (dA !== dB) return dA - dB;
        return (a.diff !== null ? a.diff : 999) - (b.diff !== null ? b.diff : 999);
    });

    pengingatPraktikum.sort(function(a, b) {
        return (a.diff !== undefined ? a.diff : 999) - (b.diff !== undefined ? b.diff : 999);
    });

    return {
        todayISO: todayISO,
        rangeDays: rangeDays,
        rencanaHariIni: rencanaHariIni,
        bannerHariIniTxt: bannerHariIniTxt,
        tugasMendatang: tugasMendatang,
        pengingatRemedial: pengingatRemedial,
        pengingatPraktikum: pengingatPraktikum,
        daftarUjianAktif: daftarUjianAktif
    };
};

/* =========================================================================
   RENDER UI DASHBOARD MY WORKSPACE V2
   ========================================================================= */
window.wsDashBadgeKategori = function(cat) {
    let map = {
        tugas:     { lbl: 'Tugas',     cls: 'blue' },
        mengajar:  { lbl: 'Mengajar',  cls: 'green' },
        praktikum: { lbl: 'Praktikum', cls: 'purple' },
        remedial:  { lbl: 'Remedial',  cls: 'red' },
        koreksi:   { lbl: 'Koreksi',   cls: 'amber' },
        ekskul:    { lbl: 'Ekskul',    cls: 'green' },
        kalender:  { lbl: 'Kalender',  cls: 'amber' },
        libur:     { lbl: 'Libur',     cls: 'red' }
    };
    return map[cat] || map.tugas;
};

window.renderDashboardWS = function() {
    window.wsDashPastikanTanggalAktif();
    let root = document.getElementById('ws-dashboard-root');
    let data = window.wsDashKumpulkanDataTerhubung();
    let st = window._wsDashboardState;

    let selectedDate = st.selectedTodoDate || data.todayISO;
    let isViewingToday = (selectedDate === data.todayISO);
    let todoTodayList = Array.isArray(st.todosByDate[data.todayISO]) ? st.todosByDate[data.todayISO] : [];
    let todoViewList  = Array.isArray(st.todosByDate[selectedDate]) ? st.todosByDate[selectedDate] : [];

    let todoTodaySisa = todoTodayList.filter(function(t) { return !t.done; }).length;
    let todoViewDone  = todoViewList.filter(function(t) { return t.done; }).length;
    let todoViewTotal = todoViewList.length;
    let todoPct = todoViewTotal > 0 ? Math.round((todoViewDone / todoViewTotal) * 100) : 0;

    let isNonEfektif = (typeof window.apakahPembelajaranTidakEfektif === 'function') && window.apakahPembelajaranTidakEfektif();

    // Update Badge Sidebar Dashboard
    let totalPenting = isNonEfektif ? 0 : (data.rencanaHariIni.length + todoTodaySisa);
    let sbBadge = document.getElementById('ws-badge-dashboard-notif');
    if (sbBadge) {
        sbBadge.style.display = totalPenting > 0 ? 'inline-flex' : 'none';
        sbBadge.innerText = totalPenting > 99 ? '99+' : String(totalPenting);
    }

    if (!root) return;

    if (isNonEfektif) {
        root.innerHTML =
            '<div class="wsd-wrap">' +
                '<div class="wsd-hero" style="padding:14px 18px; background:linear-gradient(135deg,#451a03,#78350f);">' +
                    '<div>' +
                        '<h2>⏸️ Mode Pembelajaran Tidak Efektif Aktif</h2>' +
                        '<p>Sekolah sedang libur atau ujian telah selesai — pengingat harian, push notifikasi, &amp; ringkasan aktif dijeda sementara.</p>' +
                    '</div>' +
                    '<div class="wsd-hero-actions">' +
                        '<button type="button" class="wsd-hero-btn" style="background:#16a34a; border-color:#86efac; color:#ffffff;" onclick="window.togglePembelajaranTidakEfektif(false)">▶️ Aktifkan Kembali Pembelajaran</button>' +
                    '</div>' +
                '</div>' +
                '<div class="wsd-card" style="text-align:center; padding:28px 18px;">' +
                    '<div style="font-size:40px; margin-bottom:8px;">🏖️</div>' +
                    '<div style="font-size:15px; font-weight:800; color:#0f172a;">Seluruh Pengingat &amp; Push Notifikasi Guru Dimatikan</div>' +
                    '<p style="font-size:12.5px; color:#64748b; max-width:520px; margin:6px auto 16px auto; line-height:1.5;">Anda tetap dapat mengakses <b>Administrasi Kelas</b>, <b>Manajer Ujian</b>, <b>Rekap Nilai</b>, <b>Ekstrakurikuler</b>, dan <b>Catatan Guru</b> melalui menu di sebelah kiri.</p>' +
                    '<div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">' +
                        '<button type="button" class="wsd-link-btn" onclick="window.pintasanBukaKalenderWS()">🗓️ Lihat Kalender Sekolah</button>' +
                        '<button type="button" class="wsd-link-btn" onclick="window.pindahMenuAdminWS(\'catatan-guru\')">📝 Buka Catatan Guru</button>' +
                    '</div>' +
                '</div>' +
            '</div>';
        return;
    }

    let tglLengkap = '';
    try {
        tglLengkap = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    } catch (e) {
        tglLengkap = data.todayISO;
    }

    let totalJP = 0;
    data.rencanaHariIni.forEach(function(r) {
        let m = String(r.jp || '').match(/\d+/);
        if (m) totalJP += parseInt(m[0], 10);
    });
    let totalRemCount = data.pengingatRemedial.reduce(function(acc, r) { return acc + (r.count || 1); }, 0);

    // ---------------------------------------------------------------------
    // 1. KIRI ATAS: RENCANA PEMBELAJARAN HARI INI (VERSI INFORMASI READ-ONLY)
    // ---------------------------------------------------------------------
    let htmlRencanaInfo = '';
    if (data.bannerHariIniTxt) {
        htmlRencanaInfo += '<div style="background:#fef3c7; border:1px solid #fcd34d; color:#92400e; padding:8px 12px; border-radius:8px; font-size:11.5px; font-weight:700; margin-bottom:10px;">📌 ' + window.wsDashEsc(data.bannerHariIniTxt) + '</div>';
    }

    if (data.rencanaHariIni.length === 0) {
        htmlRencanaInfo += '<div class="wsd-empty">📅 Tidak ada jadwal mengajar terdaftar untuk hari ini.<br>Klik <b>✏️ Edit di Rencana</b> untuk mengatur jadwal mingguan Anda.</div>';
    } else {
        let rowsHtml = '';
        data.rencanaHariIni.forEach(function(r) {
            let safeKelasJS = window.wsDashEsc(r.kelas).replace(/'/g, "\\'");
            rowsHtml +=
                '<tr>' +
                    '<td style="white-space:nowrap; font-weight:700; color:#334155;">' + window.wsDashEsc(r.jam) + '</td>' +
                    '<td style="white-space:nowrap;">' +
                        '<div class="wsd-rp-kelas-tag">' + window.wsDashEsc(r.kelas) + '</div><br>' +
                        '<span class="wsd-rp-today-chip">HARI INI</span>' +
                    '</td>' +
                    '<td style="text-align:center;"><span class="wsd-rp-jp-chip">' + window.wsDashEsc(r.jp) + '</span></td>' +
                    '<td>' +
                        '<div style="font-weight:700; color:#0f172a;">' + window.wsDashEsc(r.agenda) + '</div>' +
                        (r.agendaSub ? ('<div class="wsd-rp-sub-hint">' + window.wsDashEsc(r.agendaSub) + '</div>') : '') +
                    '</td>' +
                    '<td>' + window.wsDashEsc(r.persiapan) + '</td>' +
                    '<td style="color:#475569;">' + window.wsDashEsc(r.keterangan) + '</td>' +
                    '<td style="text-align:center; white-space:nowrap;">' +
                        '<button type="button" class="wsd-link-btn" style="background:#0b3954; color:#ffffff; border-color:#0b3954; padding:5px 10px;" onclick="window.pintasanBukaAgendaKelasWS(\'' + safeKelasJS + '\')" title="Langsung buka Agenda Mengajar kelas ' + window.wsDashEsc(r.kelas) + '">📅 Go to Agenda ➔</button>' +
                    '</td>' +
                '</tr>';
        });

        htmlRencanaInfo +=
            '<div style="overflow-x:auto; border-radius:10px; border:1px solid #cbd5e1;">' +
                '<table class="wsd-rp-info-table">' +
                    '<thead>' +
                        '<tr>' +
                            '<th>Jam</th>' +
                            '<th>Kelas</th>' +
                            '<th style="text-align:center;">JP</th>' +
                            '<th>Agenda / Rencana Hari Ini</th>' +
                            '<th>Hal Dipersiapkan</th>' +
                            '<th>Keterangan</th>' +
                            '<th style="text-align:center; width:130px;">Go to Agenda</th>' +
                        '</tr>' +
                    '</thead>' +
                    '<tbody>' + rowsHtml + '</tbody>' +
                '</table>' +
            '</div>';
    }

    // ---------------------------------------------------------------------
    // 2. KIRI BAWAH: TUGAS & AGENDA MENDATANG + PENGINGAT PRAKTIKUM
    // ---------------------------------------------------------------------
    let htmlMendatang = '';
    data.tugasMendatang.forEach(function(m) {
        let bdg = window.wsDashBadgeKategori(m.category);
        let cd = window.wsDashLabelCountdown(m.diff);
        let pillCountdownCls = (m.diff <= 1) ? 'red' : (m.diff <= 7 ? 'amber' : 'blue');
        let safeId = m.id ? window.wsDashEsc(m.id).replace(/'/g, "\\'") : '';

        htmlMendatang +=
            '<div class="wsd-row-item' + (m.done ? ' is-done' : '') + '">' +
                (m.source === 'manual'
                    ? '<input type="checkbox" ' + (m.done ? 'checked' : '') + ' style="width:15px; height:15px; margin-top:3px; accent-color:#0284c7; cursor:pointer;" onchange="window.toggleDoneItemDashboardWS(\'' + safeId + '\')">'
                    : '<span style="font-size:13px; margin-top:1px;">📅</span>') +
                '<div class="wsd-row-main">' +
                    '<div class="wsd-row-title">' + window.wsDashEsc(m.title) + '</div>' +
                    '<div class="wsd-row-meta">' +
                        '📆 ' + window.wsDashFormatTglID(m.date) +
                        (m.kelas ? (' • 🏫 ' + window.wsDashEsc(m.kelas)) : '') +
                        (m.notes ? (' • ' + window.wsDashEsc(m.notes)) : '') +
                    '</div>' +
                '</div>' +
                '<div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px; flex-shrink:0;">' +
                    '<span class="wsd-pill ' + pillCountdownCls + '">' + cd + '</span>' +
                    '<div style="display:flex; align-items:center; gap:4px;">' +
                        '<span class="wsd-pill ' + bdg.cls + '">' + bdg.lbl + '</span>' +
                        (m.source === 'manual'
                            ? '<button type="button" onclick="window.hapusItemDashboardWS(\'' + safeId + '\')" style="background:none; border:none; color:#94a3b8; cursor:pointer; font-size:11px;" title="Hapus">🗑️</button>'
                            : '') +
                    '</div>' +
                '</div>' +
            '</div>';
    });
    if (!htmlMendatang) {
        htmlMendatang = '<div class="wsd-empty">📭 Belum ada tugas atau agenda mendatang dalam ' + data.rangeDays + ' hari ke depan.</div>';
    }

    let htmlPraktikum = '';
    data.pengingatPraktikum.forEach(function(p) {
        let safeId = p.id ? window.wsDashEsc(p.id).replace(/'/g, "\\'") : '';
        let tglInfo = p.date ? (window.wsDashFormatTglID(p.date) + ' (' + window.wsDashLabelCountdown(p.diff) + ')') : (p.dateText || 'Pertemuan berikutnya');

        htmlPraktikum +=
            '<div class="wsd-row-item is-prak">' +
                (p.source === 'manual'
                    ? '<input type="checkbox" style="width:15px; height:15px; margin-top:3px; accent-color:#7c3aed; cursor:pointer;" onchange="window.toggleDoneItemDashboardWS(\'' + safeId + '\')">'
                    : '<span style="font-size:15px;">🔬</span>') +
                '<div class="wsd-row-main">' +
                    '<div class="wsd-row-title">' + window.wsDashEsc(p.title) + '</div>' +
                    '<div class="wsd-row-meta">🏫 ' + window.wsDashEsc(p.kelas || '-') + ' • 📆 ' + window.wsDashEsc(tglInfo) +
                        '<br>🧪 Alat/Bahan: <b>' + window.wsDashEsc(p.alatBahan || '-') + '</b>' +
                    '</div>' +
                '</div>' +
                (p.source === 'manual'
                    ? '<button type="button" onclick="window.hapusItemDashboardWS(\'' + safeId + '\')" style="background:none; border:none; color:#94a3b8; cursor:pointer; font-size:12px;" title="Hapus">🗑️</button>'
                    : '<span class="wsd-pill purple">Auto</span>') +
            '</div>';
    });
    if (!htmlPraktikum) {
        htmlPraktikum = '<div class="wsd-empty">🧪 Belum ada pengingat praktikum mendatang. Klik <b>+ Praktikum</b> untuk mencatat alat &amp; bahan.</div>';
    }

    // ---------------------------------------------------------------------
    // 3. KANAN: TO-DO LIST HARIAN (CENTANG + GANTI TIAP HARI + HISTORY TANGGAL)
    // ---------------------------------------------------------------------
    let htmlTodoItems = '';
    todoViewList.forEach(function(td) {
        let safeId = window.wsDashEsc(td.id).replace(/'/g, "\\'");
        htmlTodoItems +=
            '<div class="wsd-row-item' + (td.done ? ' is-done' : '') + '">' +
                '<input type="checkbox" ' + (td.done ? 'checked' : '') + ' style="width:17px; height:17px; margin-top:2px; accent-color:#16a34a; cursor:pointer; flex-shrink:0;" onchange="window.toggleTodoHarianWS(\'' + safeId + '\')">' +
                '<div class="wsd-row-main">' +
                    '<div class="wsd-row-title" style="font-weight:700;">' + window.wsDashEsc(td.text) + '</div>' +
                    (td.time ? '<div class="wsd-row-meta">🕒 ' + window.wsDashEsc(td.time) + '</div>' : '') +
                '</div>' +
                '<button type="button" onclick="window.hapusTodoHarianWS(\'' + safeId + '\')" style="background:none; border:none; color:#94a3b8; cursor:pointer; font-size:12px; flex-shrink:0;" title="Hapus item">🗑️</button>' +
            '</div>';
    });

    if (!htmlTodoItems) {
        htmlTodoItems = '<div class="wsd-empty">' +
            (isViewingToday
                ? '✅ To-Do List hari ini masih kosong.<br>Tulis hal yang ingin diselesaikan hari ini di kotak atas!'
                : '📜 Tidak ada catatan To-Do List pada tanggal <b>' + window.wsDashFormatTglID(selectedDate) + '</b>.') +
        '</div>';
    }

    // Daftar tanggal history yang memiliki catatan To-Do
    let allHistoryDates = Object.keys(st.todosByDate || {})
        .filter(function(tgl) { return Array.isArray(st.todosByDate[tgl]) && st.todosByDate[tgl].length > 0; })
        .sort()
        .reverse()
        .slice(0, 10);

    let htmlHistoryChips = '';
    allHistoryDates.forEach(function(tgl) {
        let listTgl = st.todosByDate[tgl] || [];
        let doneCnt = listTgl.filter(function(x) { return x.done; }).length;
        let isCur = (tgl === selectedDate);
        let lbl = (tgl === data.todayISO) ? 'Hari Ini' : window.wsDashFormatTglPendek(tgl);
        htmlHistoryChips += '<button type="button" class="wsd-hist-chip' + (isCur ? ' active' : '') + '" onclick="window.pilihTanggalTodoWS(\'' + tgl + '\')">' +
            lbl + ' (' + doneCnt + '/' + listTgl.length + ')' +
        '</button>';
    });

    // Cek apakah kemarin ada to-do yang belum selesai agar mudah disalin ke hari ini
    let yesterdayISO = window.wsDashOffsetISO(-1, data.todayISO);
    let unfinishedYesterday = (st.todosByDate[yesterdayISO] || []).filter(function(x) { return !x.done; }).length;
    let btnSalinKemarin = (isViewingToday && unfinishedYesterday > 0)
        ? '<button type="button" class="wsd-link-btn" style="background:#fef3c7; color:#b45309; border-color:#fcd34d;" onclick="window.salinTodoBelumSelesaiKemarinWS()">↪️ Bawa ' + unfinishedYesterday + ' dari Kemarin</button>'
        : '';

    // ---------------------------------------------------------------------
    // 4. PALING BAWAH: UJIAN AKTIF (DENGAN PAUSE/LANJUTKAN) & PENGINGAT REMEDIAL
    // ---------------------------------------------------------------------
    let htmlUjianAktif = '';
    data.daftarUjianAktif.forEach(function(u) {
        let safeKode = window.wsDashEsc(u.kode).replace(/'/g, "\\'");
        let statusTag = u.isPaused
            ? '<span class="wsd-pill amber">⏸️ Paused</span>'
            : '<span class="wsd-pill red">🔴 Aktif</span>';

        let btnPauseDash = !u.isEkskul
            ? (u.isPaused
                ? '<button type="button" class="wsd-link-btn" style="background:#16a34a; color:#fff; border-color:#16a34a;" onclick="window.togglePauseUjianAktif(\'' + safeKode + '\')">▶️ Lanjut</button>'
                : '<button type="button" class="wsd-link-btn" style="background:#f59e0b; color:#fff; border-color:#f59e0b;" onclick="window.togglePauseUjianAktif(\'' + safeKode + '\')">⏸️ Pause</button>')
            : '';

        htmlUjianAktif +=
            '<div class="wsd-row-item ' + (u.isPaused ? '' : 'is-urgent') + '">' +
                '<div class="wsd-row-main">' +
                    '<div class="wsd-row-title">🎯 ' + window.wsDashEsc(u.nama) + (u.isRemedial ? ' (Remedial)' : '') + '</div>' +
                    '<div class="wsd-row-meta">Kode: <b>' + window.wsDashEsc(u.kode) + '</b> • Durasi: ' + u.durasi + ' Menit</div>' +
                '</div>' +
                '<div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap; flex-shrink:0;">' +
                    statusTag +
                    btnPauseDash +
                    '<button type="button" class="wsd-link-btn" onclick="window.pintasanBukaLiveMonitorWS()">📡 Monitor</button>' +
                '</div>' +
            '</div>';
    });
    if (!htmlUjianAktif) {
        htmlUjianAktif = '<div class="wsd-empty">🟢 Tidak ada sesi ujian CBT yang sedang dibuka saat ini.</div>';
    }

    let htmlRemedial = '';
    data.pengingatRemedial.forEach(function(r) {
        let safeKelas = window.wsDashEsc(r.kelas).replace(/'/g, "\\'");
        htmlRemedial +=
            '<div class="wsd-row-item is-urgent">' +
                '<div class="wsd-row-main">' +
                    '<div class="wsd-row-title">🔥 ' + window.wsDashEsc(r.kelas) + ' — ' + window.wsDashEsc(r.paket) + '</div>' +
                    '<div class="wsd-row-meta">KKM ' + r.kkm + ' • <b>' + r.count + ' siswa belum tuntas</b>' +
                        (r.preview ? ('<br>' + window.wsDashEsc(r.preview)) : '') +
                    '</div>' +
                '</div>' +
                '<button type="button" class="wsd-link-btn" onclick="window.pintasanBukaRemedialWS(\'' + safeKelas + '\')">Buka ➔</button>' +
            '</div>';
    });
    if (!htmlRemedial) {
        htmlRemedial = '<div class="wsd-empty">✅ Tidak ada siswa yang berada di bawah KKM saat ini.</div>';
    }

    // ---------------------------------------------------------------------
    // RAKIT LAYOUT KESELURUHAN DASHBOARD
    // ---------------------------------------------------------------------
    let rDays = data.rangeDays;
    root.innerHTML =
        '<div class="wsd-wrap">' +

            // HERO PAGI HARI (Ramping karena 4 tombol pintasan sudah di bar putih paling atas)
            '<div class="wsd-hero" style="padding:12px 18px;">' +
                '<div>' +
                    '<h2>☀️ ' + window.wsDashGreeting() + '! Briefing Hari Ini</h2>' +
                    '<p>📅 ' + window.wsDashEsc(tglLengkap) + ' • Jadwal mengajar, To-Do harian, agenda mendatang, ujian, &amp; remedial</p>' +
                '</div>' +
            '</div>' +

            // 4 KARTU KPI RINGKAS
            '<div class="wsd-kpi-row">' +
                '<div class="wsd-kpi-card" onclick="document.getElementById(\'wsd-card-rencana\').scrollIntoView({behavior:\'smooth\'})">' +
                    '<div class="wsd-kpi-lbl">🏫 Mengajar Hari Ini</div>' +
                    '<div class="wsd-kpi-val">' + data.rencanaHariIni.length + ' <span style="font-size:13px; color:#64748b;">Kelas</span></div>' +
                    '<div class="wsd-kpi-sub">Total ' + totalJP + ' JP terjadwal hari ini</div>' +
                '</div>' +
                '<div class="wsd-kpi-card is-upcoming" onclick="document.getElementById(\'wsd-card-todo\').scrollIntoView({behavior:\'smooth\'})">' +
                    '<div class="wsd-kpi-lbl">✅ To-Do Hari Ini</div>' +
                    '<div class="wsd-kpi-val">' + todoTodaySisa + ' <span style="font-size:13px; color:#64748b;">Tersisa</span></div>' +
                    '<div class="wsd-kpi-sub">' + (todoTodayList.length - todoTodaySisa) + ' dari ' + todoTodayList.length + ' selesai</div>' +
                '</div>' +
                '<div class="wsd-kpi-card is-prak" onclick="document.getElementById(\'wsd-card-prak\').scrollIntoView({behavior:\'smooth\'})">' +
                    '<div class="wsd-kpi-lbl">🧪 Pengingat Praktikum</div>' +
                    '<div class="wsd-kpi-val">' + data.pengingatPraktikum.length + '</div>' +
                    '<div class="wsd-kpi-sub">' + data.tugasMendatang.length + ' agenda mendatang (' + rDays + ' hr)</div>' +
                '</div>' +
                '<div class="wsd-kpi-card is-remedial" onclick="document.getElementById(\'wsd-bottom-ujian-remedial\').scrollIntoView({behavior:\'smooth\'})">' +
                    '<div class="wsd-kpi-lbl">🎯 Ujian &amp; Remedial</div>' +
                    '<div class="wsd-kpi-val">' + data.daftarUjianAktif.length + ' <span style="font-size:12px; color:#dc2626;">• ' + totalRemCount + ' Rem</span></div>' +
                    '<div class="wsd-kpi-sub">Klik untuk lompat ke panel bawah</div>' +
                '</div>' +
            '</div>' +

            // BARIS 1 (FULL WIDTH): RENCANA PEMBELAJARAN HARI INI + KOLOM GO TO AGENDA
            '<section id="wsd-card-rencana" class="wsd-card">' +
                '<div class="wsd-card-head">' +
                    '<div class="wsd-card-title">📋 Rencana Pembelajaran Hari Ini <span class="wsd-pill blue">' + data.rencanaHariIni.length + ' Kelas • ' + totalJP + ' JP</span></div>' +
                    '<button type="button" class="wsd-link-btn" onclick="window.pintasanBukaRencanaHariIniWS()">✏️ Edit di Rencana ➔</button>' +
                '</div>' +
                htmlRencanaInfo +
            '</section>' +

            // BARIS 2 (FULL WIDTH): TO-DO LIST HARIAN + HISTORY TANGGAL
            '<section id="wsd-card-todo" class="wsd-card">' +
                '<div class="wsd-card-head">' +
                    '<div class="wsd-card-title">✅ To-Do List Harian ' + (isViewingToday ? '<span class="wsd-pill green">Hari Ini</span>' : '<span class="wsd-pill amber">History</span>') + '</div>' +
                    btnSalinKemarin +
                '</div>' +

                '<div class="wsd-todo-datebar">' +
                    '<div class="wsd-todo-nav-group">' +
                        '<button type="button" class="wsd-todo-nav-btn" onclick="window.geserTanggalTodoWS(-1)" title="Hari Sebelumnya">‹</button>' +
                        '<button type="button" class="wsd-todo-nav-btn" onclick="window.pilihTanggalTodoWS(\'' + data.todayISO + '\')">Hari Ini</button>' +
                        '<button type="button" class="wsd-todo-nav-btn" onclick="window.geserTanggalTodoWS(1)" title="Hari Berikutnya">›</button>' +
                    '</div>' +
                    '<input type="date" class="wsd-todo-date-input" value="' + selectedDate + '" onchange="window.pilihTanggalTodoWS(this.value)" title="Pilih tanggal history To-Do List">' +
                '</div>' +

                '<div class="wsd-todo-progress-wrap">' +
                    '<div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700; color:#475569;">' +
                        '<span>📆 ' + window.wsDashFormatTglID(selectedDate) + '</span>' +
                        '<span>' + todoViewDone + '/' + todoViewTotal + ' selesai (' + todoPct + '%)</span>' +
                    '</div>' +
                    '<div class="wsd-todo-progress-track"><div class="wsd-todo-progress-fill" style="width:' + todoPct + '%;"></div></div>' +
                '</div>' +

                '<div class="wsd-quick-form">' +
                    '<input type="text" id="wsd-todo-input" placeholder="+ Tulis to-do untuk ' + (isViewingToday ? 'hari ini' : window.wsDashFormatTglPendek(selectedDate)) + '..." style="flex:1; min-width:150px;" onkeydown="if(event.key===\'Enter\') window.tambahTodoHarianWS()">' +
                    '<button type="button" class="wsd-link-btn" style="background:#16a34a; color:#ffffff; border-color:#16a34a; padding:7px 13px;" onclick="window.tambahTodoHarianWS()">+ Tambah</button>' +
                '</div>' +

                '<div class="wsd-item-list" style="max-height:320px; overflow-y:auto;">' + htmlTodoItems + '</div>' +

                (htmlHistoryChips
                    ? '<div class="wsd-todo-history-strip">' +
                        '<span style="font-size:10px; font-weight:800; color:#64748b;">🕒 History:</span>' +
                        htmlHistoryChips +
                      '</div>'
                    : '') +
            '</section>' +

            // BARIS 3 (2 KOLOM): TUGAS & AGENDA MENDATANG (KIRI) + PENGINGAT PRAKTIKUM (KANAN)
            '<div class="wsd-main-grid">' +

                '<section id="wsd-card-upcoming" class="wsd-card">' +
                    '<div class="wsd-card-head">' +
                        '<div class="wsd-card-title">📆 Tugas &amp; Agenda Mendatang</div>' +
                        '<div style="display:flex; gap:4px; align-items:center; flex-wrap:wrap;">' +
                            '<button type="button" class="wsd-link-btn" style="' + (rDays === 7 ? 'background:#0284c7;color:#fff;border-color:#0284c7;' : '') + '" onclick="window.ubahRentangMendatangWS(7)">7 Hr</button>' +
                            '<button type="button" class="wsd-link-btn" style="' + (rDays === 21 ? 'background:#0284c7;color:#fff;border-color:#0284c7;' : '') + '" onclick="window.ubahRentangMendatangWS(21)">3 Mgg</button>' +
                            '<button type="button" class="wsd-link-btn" style="' + (rDays === 45 ? 'background:#0284c7;color:#fff;border-color:#0284c7;' : '') + '" onclick="window.ubahRentangMendatangWS(45)">6 Mgg</button>' +
                            '<button type="button" class="wsd-link-btn" onclick="window.toggleFormAgendaMendatangWS()">+ Tambah</button>' +
                        '</div>' +
                    '</div>' +
                    '<div id="wsd-form-upcoming-wrap" style="display:none; background:#f0f9ff; border:1px solid #bae6fd; border-radius:10px; padding:10px; margin-bottom:10px;">' +
                        '<div class="wsd-quick-form" style="margin-bottom:0;">' +
                            '<input type="text" id="wsd-in-title" placeholder="Agenda / tugas mendatang..." style="flex:2; min-width:150px;" onkeydown="if(event.key===\'Enter\') window.tambahItemDashboardWS(\'umum\')">' +
                            '<input type="date" id="wsd-in-date" value="' + window.wsDashOffsetISO(2) + '" style="width:130px;">' +
                            '<select id="wsd-in-cat" style="width:108px;">' +
                                '<option value="tugas">📌 Tugas</option>' +
                                '<option value="mengajar">🏫 Mengajar</option>' +
                                '<option value="praktikum">🧪 Praktikum</option>' +
                                '<option value="koreksi">📝 Koreksi</option>' +
                                '<option value="ekskul">🏕️ Ekskul</option>' +
                            '</select>' +
                            '<input type="text" id="wsd-in-kelas" placeholder="Kelas" style="width:95px;">' +
                            '<button type="button" class="wsd-link-btn" style="background:#0b3954; color:#fff; border-color:#0b3954; padding:7px 12px;" onclick="window.tambahItemDashboardWS(\'umum\')">💾 Simpan</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="wsd-item-list">' + htmlMendatang + '</div>' +
                '</section>' +

                '<section id="wsd-card-prak" class="wsd-card">' +
                    '<div class="wsd-card-head">' +
                        '<div class="wsd-card-title">🧪 Pengingat Praktikum &amp; Persiapan Lab</div>' +
                        '<button type="button" class="wsd-link-btn" onclick="window.bukaFormTambahPraktikumWS()">+ Praktikum</button>' +
                    '</div>' +
                    '<div id="wsd-form-prak-wrap" style="display:none; background:#f5f3ff; border:1px solid #ddd6fe; border-radius:10px; padding:10px; margin-bottom:10px;">' +
                        '<div class="wsd-quick-form" style="margin-bottom:6px;">' +
                            '<input type="text" id="wsd-prak-title" placeholder="Judul Praktikum (mis: Uji Sachs / Osmosis)" style="flex:2; min-width:150px;">' +
                            '<input type="text" id="wsd-prak-kelas" placeholder="Kelas (mis: XI IPA 1)" style="width:110px;">' +
                            '<input type="date" id="wsd-prak-date" value="' + window.wsDashOffsetISO(2) + '" style="width:130px;">' +
                        '</div>' +
                        '<div class="wsd-quick-form" style="margin-bottom:0;">' +
                            '<input type="text" id="wsd-prak-alat" placeholder="Alat &amp; bahan yang harus disiapkan..." style="flex:1; min-width:180px;">' +
                            '<button type="button" class="wsd-link-btn" style="background:#6d28d9; color:#ffffff; border-color:#6d28d9; padding:7px 12px;" onclick="window.tambahItemDashboardWS(\'praktikum\')">💾 Simpan Lab</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="wsd-item-list">' + htmlPraktikum + '</div>' +
                '</section>' +

            '</div>' +

            // BARIS PALING BAWAH: UJIAN AKTIF (DENGAN PAUSE) & PENGINGAT REMEDIAL
            '<div id="wsd-bottom-ujian-remedial" class="wsd-bottom-grid">' +

                '<section class="wsd-card">' +
                    '<div class="wsd-card-head">' +
                        '<div class="wsd-card-title">🎯 Ujian Aktif &amp; Kontrol Cepat <span class="wsd-pill red">' + data.daftarUjianAktif.length + '</span></div>' +
                        '<button type="button" class="wsd-link-btn" onclick="window.pintasanBukaKontrolUjianWS()">⚙️ Kontrol Ujian</button>' +
                    '</div>' +
                    '<div class="wsd-item-list">' + htmlUjianAktif + '</div>' +
                '</section>' +

                '<section id="wsd-card-remedial" class="wsd-card">' +
                    '<div class="wsd-card-head">' +
                        '<div class="wsd-card-title">🔥 Pengingat Remedial <span class="wsd-pill red">' + totalRemCount + ' Siswa</span></div>' +
                        '<div style="display:flex; gap:5px;">' +
                            '<button type="button" class="wsd-link-btn" onclick="window.pintasanBukaRemedialWS(\'\')">Tab Remedial</button>' +
                            '<button type="button" class="wsd-link-btn" onclick="window.pintasanBukaKontrolUjianWS()">Buat CBT</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="wsd-item-list" style="max-height:360px; overflow-y:auto;">' + htmlRemedial + '</div>' +
                '</section>' +

            '</div>' +

        '</div>';
};

/* =========================================================================
   AKSI TO-DO LIST HARIAN & HISTORY TANGGAL
   ========================================================================= */
window.pilihTanggalTodoWS = function(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}/.test(isoDate)) return;
    window._wsDashboardState.selectedTodoDate = isoDate.slice(0, 10);
    window.renderDashboardWS();
};

window.geserTanggalTodoWS = function(deltaHari) {
    window.wsDashPastikanTanggalAktif();
    let cur = window._wsDashboardState.selectedTodoDate || window.wsDashTodayISO();
    window._wsDashboardState.selectedTodoDate = window.wsDashOffsetISO(deltaHari, cur);
    window.renderDashboardWS();
};

window.tambahTodoHarianWS = function() {
    window.wsDashPastikanTanggalAktif();
    let inp = document.getElementById('wsd-todo-input');
    let teks = inp ? inp.value.trim() : '';
    if (!teks) return;

    let tgl = window._wsDashboardState.selectedTodoDate || window.wsDashTodayISO();
    if (!window._wsDashboardState.todosByDate[tgl]) window._wsDashboardState.todosByDate[tgl] = [];

    let now = new Date();
    let jamStr = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

    window._wsDashboardState.todosByDate[tgl].push({
        id: 'td_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        text: teks,
        done: false,
        time: jamStr
    });

    window.simpanDataDashboardWS();
    window.renderDashboardWS();

    setTimeout(function() {
        let inpBaru = document.getElementById('wsd-todo-input');
        if (inpBaru) inpBaru.focus();
    }, 30);
};

window.toggleTodoHarianWS = function(todoId) {
    let tgl = window._wsDashboardState.selectedTodoDate || window.wsDashTodayISO();
    let list = window._wsDashboardState.todosByDate[tgl] || [];
    let item = list.find(function(x) { return x && x.id === todoId; });
    if (!item) return;
    item.done = !item.done;
    window.simpanDataDashboardWS();
    window.renderDashboardWS();
};

window.hapusTodoHarianWS = function(todoId) {
    let tgl = window._wsDashboardState.selectedTodoDate || window.wsDashTodayISO();
    let list = window._wsDashboardState.todosByDate[tgl] || [];
    window._wsDashboardState.todosByDate[tgl] = list.filter(function(x) { return x && x.id !== todoId; });
    if (window._wsDashboardState.todosByDate[tgl].length === 0) {
        delete window._wsDashboardState.todosByDate[tgl];
    }
    window.simpanDataDashboardWS();
    window.renderDashboardWS();
};

window.salinTodoBelumSelesaiKemarinWS = function() {
    let todayISO = window.wsDashTodayISO();
    let yesterdayISO = window.wsDashOffsetISO(-1, todayISO);
    let listKemarin = (window._wsDashboardState.todosByDate[yesterdayISO] || []).filter(function(x) { return x && !x.done; });
    if (listKemarin.length === 0) return;

    if (!window._wsDashboardState.todosByDate[todayISO]) window._wsDashboardState.todosByDate[todayISO] = [];
    let existingTexts = new Set(window._wsDashboardState.todosByDate[todayISO].map(function(x) { return String(x.text || '').toLowerCase(); }));

    listKemarin.forEach(function(item, i) {
        if (!existingTexts.has(String(item.text || '').toLowerCase())) {
            window._wsDashboardState.todosByDate[todayISO].push({
                id: 'td_' + Date.now() + '_' + i,
                text: item.text,
                done: false,
                time: 'Lanjutan kemarin'
            });
        }
    });

    window.simpanDataDashboardWS();
    window.renderDashboardWS();
};

/* =========================================================================
   AKSI AGENDA MENDATANG, PRAKTIKUM, & PINTASAN MODUL
   ========================================================================= */
window.toggleFormAgendaMendatangWS = function() {
    let wrap = document.getElementById('wsd-form-upcoming-wrap');
    if (!wrap) return;
    let buka = (wrap.style.display === 'none');
    wrap.style.display = buka ? 'block' : 'none';
    if (buka) {
        let inp = document.getElementById('wsd-in-title');
        if (inp) inp.focus();
    }
};

window.bukaFormTambahPraktikumWS = function() {
    let wrap = document.getElementById('wsd-form-prak-wrap');
    if (!wrap) return;
    let isOpen = (wrap.style.display !== 'none');
    wrap.style.display = isOpen ? 'none' : 'block';
    if (!isOpen) {
        let inp = document.getElementById('wsd-prak-title');
        if (inp) inp.focus();
    }
};

window.tambahItemDashboardWS = function(mode) {
    let itemBaru = null;

    if (mode === 'praktikum') {
        let judul = (document.getElementById('wsd-prak-title') || {}).value || '';
        let kelas = (document.getElementById('wsd-prak-kelas') || {}).value || '';
        let tgl = (document.getElementById('wsd-prak-date') || {}).value || window.wsDashTodayISO();
        let alat = (document.getElementById('wsd-prak-alat') || {}).value || '';
        if (!judul.trim()) return alert('⚠️ Isi judul praktikum terlebih dahulu!');

        itemBaru = {
            id: 'wsd_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
            title: judul.trim(),
            date: tgl,
            category: 'praktikum',
            kelas: kelas.trim(),
            alatBahan: alat.trim(),
            notes: alat.trim(),
            done: false,
            createdAt: Date.now()
        };
    } else {
        let judul = (document.getElementById('wsd-in-title') || {}).value || '';
        let tgl = (document.getElementById('wsd-in-date') || {}).value || window.wsDashTodayISO();
        let cat = (document.getElementById('wsd-in-cat') || {}).value || 'tugas';
        let kelas = (document.getElementById('wsd-in-kelas') || {}).value || '';
        if (!judul.trim()) return alert('⚠️ Ketik nama agenda atau tugas terlebih dahulu!');

        itemBaru = {
            id: 'wsd_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
            title: judul.trim(),
            date: tgl,
            category: cat,
            kelas: kelas.trim(),
            alatBahan: '',
            notes: '',
            done: false,
            createdAt: Date.now()
        };
    }

    if (!Array.isArray(window._wsDashboardState.tasks)) window._wsDashboardState.tasks = [];
    window._wsDashboardState.tasks.unshift(itemBaru);
    window.simpanDataDashboardWS();
    window.renderDashboardWS();
};

window.toggleDoneItemDashboardWS = function(id) {
    let tasks = window._wsDashboardState.tasks || [];
    let found = tasks.find(function(t) { return t && t.id === id; });
    if (!found) return;
    found.done = !found.done;
    window.simpanDataDashboardWS();
    window.renderDashboardWS();
};

window.hapusItemDashboardWS = function(id) {
    window._wsDashboardState.tasks = (window._wsDashboardState.tasks || []).filter(function(t) {
        return t && t.id !== id;
    });
    window.simpanDataDashboardWS();
    window.renderDashboardWS();
};

window.ubahRentangMendatangWS = function(days) {
    window._wsDashboardState.rangeDays = parseInt(days, 10) || 21;
    window.renderDashboardWS();
};

window.pintasanBukaAgendaKelasWS = function(kelasTarget) {
    window.pindahMenuAdminWS('administrasi');
    setTimeout(function() {
        let daftarKls = Object.keys(window.adminData || {});
        let targetLow = String(kelasTarget || '').trim().toLowerCase();
        let kelasCocok = daftarKls.find(function(k) {
            return String(k).trim().toLowerCase() === targetLow;
        }) || kelasTarget;

        if (kelasCocok && typeof window.pilihKelasAdmin === 'function') {
            let sel = document.getElementById('admin-select-kelas');
            if (sel) sel.value = kelasCocok;
            window.pilihKelasAdmin(kelasCocok);
        }

        let subTabs = document.getElementById('aws-admin-subtabs');
        let btnAgenda = document.querySelector('#aws-admin-subtabs .tab-admin-btn[onclick*="tab-agenda"]') ||
                        document.querySelector('.tab-admin-btn[onclick*="tab-agenda"]');
        if (subTabs && btnAgenda) {
            subTabs.querySelectorAll('.tab-admin-btn').forEach(function(b) {
                b.classList.remove('active');
            });
            btnAgenda.classList.add('active');
        }
        if (typeof window.bukaTabAdmin === 'function') {
            window.bukaTabAdmin('tab-agenda', btnAgenda || null);
        }
        if (typeof window.renderAgendaAdmin === 'function') {
            window.renderAgendaAdmin();
        }

        let inpTgl = document.getElementById('agenda-tanggal');
        if (inpTgl && !inpTgl.value) {
            inpTgl.value = window.wsDashTodayISO();
        }
    }, 150);
};

window.pintasanBukaRemedialWS = function(kelasTarget) {
    window.pindahMenuAdminWS('administrasi');
    setTimeout(function() {
        if (kelasTarget && typeof window.pilihKelasAdmin === 'function') {
            let sel = document.getElementById('admin-select-kelas');
            if (sel) sel.value = kelasTarget;
            window.pilihKelasAdmin(kelasTarget);
        }
        let btnRem = document.querySelector('#aws-admin-subtabs .is-remedial-tab');
        if (typeof window.bukaTabAdmin === 'function') {
            window.bukaTabAdmin('tab-remedial-admin', btnRem || null);
        }
    }, 150);
};

window.pintasanBukaRencanaHariIniWS = function() {
    window.bukaModal('modal-jadwal-guru');
    if (typeof window.gantiTabJadwalGuru === 'function') {
        window.gantiTabJadwalGuru('rencana');
    }
};

window.pintasanBukaKalenderWS = function() {
    window.bukaModal('modal-jadwal-guru');
    if (typeof window.gantiTabJadwalGuru === 'function') {
        window.gantiTabJadwalGuru('kalender');
    }
};

window.pintasanBukaKontrolUjianWS = function() {
    window.pindahMenuAdminWS('manajer-ujian');
    setTimeout(function() {
        let btnKon = document.getElementById('tab-btn-ujian-kontrol');
        if (typeof window.bukaTabManajerUjian === 'function') {
            window.bukaTabManajerUjian('tab-ujian-kontrol', btnKon || null);
        }
    }, 150);
};

window.pintasanBukaLiveMonitorWS = function() {
    window.pindahMenuAdminWS('manajer-ujian');
    setTimeout(function() {
        let btnMon = document.getElementById('tab-btn-ujian-monitor');
        if (typeof window.bukaTabManajerUjian === 'function') {
            window.bukaTabManajerUjian('tab-ujian-monitor', btnMon || null);
        }
    }, 150);
};

/* =========================================================================
   PENGALIHAN CATATAN GURU KE RUANG KANAN UTUH MY WORKSPACE (ANTI-FLOATING)
   ========================================================================= */
window.muatCatatanGuruDiWorkspace = function() {
    let el = document.getElementById('modal-catatan-guru');
    let stage = document.getElementById('admin-ws-stage');

    // Panggil fungsi pemuat asli Catatan Guru agar seluruh sheet & data Firebase termuat
    if (typeof window._origBukaCatatanGuru === 'function') {
        try { window._origBukaCatatanGuru(); } catch (e) {}
    } else if (typeof window.renderSheetCatatanGuru === 'function') {
        try { window.renderSheetCatatanGuru(); } catch (e) {}
    }

    if (el) {
        if (stage && el.parentElement !== stage) stage.appendChild(el);
        el.classList.add('admin-ws-docked', 'admin-ws-active-view');
        el.classList.remove('cg-maximized');
        el.style.display = 'flex';
        el.style.position = '';
        el.style.top = '';
        el.style.left = '';
        el.style.right = '';
        el.style.bottom = '';
        el.style.width = '';
        el.style.height = '';
        el.style.zIndex = '1';
    }
};

window.pasangPengalihanCatatanGuruKeWS = function() {
    if (typeof window.bukaCatatanGuru === 'function' && !window.bukaCatatanGuru._wsRedirected) {
        window._origBukaCatatanGuru = window.bukaCatatanGuru;
    }

    let redirectedFn = function() {
        if (typeof window.bukaModeAdministrasiPenuh === 'function') {
            if (window._adminWsActive) {
                window.pindahMenuAdminWS('catatan-guru');
            } else {
                window.bukaModeAdministrasiPenuh('catatan-guru');
            }
        } else if (typeof window._origBukaCatatanGuru === 'function') {
            window._origBukaCatatanGuru();
        }
    };
    redirectedFn._wsRedirected = true;
    window.bukaCatatanGuru = redirectedFn;

    // Matikan seret (drag) header Catatan Guru saat sudah terpasang di ruang kanan
    let cgHdr = document.getElementById('cg-header');
    if (cgHdr && !cgHdr.getAttribute('data-ws-nodrag')) {
        cgHdr.setAttribute('data-ws-nodrag', '1');
        cgHdr.addEventListener('pointerdown', function(e) {
            let box = document.getElementById('modal-catatan-guru');
            if (box && box.classList.contains('admin-ws-docked')) {
                e.stopImmediatePropagation();
            }
        }, true);
    }
};

/* FUNGSI PEMBUKA UTAMA RUANG DASHBOARD */
window.bukaRuangDashboardWS = function() {
    window.wsDashPastikanTanggalAktif();
    window.renderDashboardWS();
    window.muatDataDashboardWS(false);
};

// Otomatis segarkan tampilan Rencana Pembelajaran di Dashboard begitu modal Jadwal ditutup
document.addEventListener('DOMContentLoaded', function() {
    window.pasangPengalihanCatatanGuruKeWS();
    setTimeout(window.pasangPengalihanCatatanGuruKeWS, 1200);

    let modalJadwal = document.getElementById('modal-jadwal-guru');
    if (modalJadwal) {
        let obsJadwal = new MutationObserver(function() {
            if (modalJadwal.style.display === 'none' && window._adminWsActive && window._adminWsCurrentMenu === 'dashboard') {
                window.renderDashboardWS();
            }
        });
        obsJadwal.observe(modalJadwal, { attributes: true, attributeFilter: ['style'] });
    }

    if (typeof window.isAdminSession === 'function' && window.isAdminSession()) {
        setTimeout(function() {
            window.muatDataDashboardWS(false);
        }, 1200);
    }
});

window.addEventListener('load', window.pasangPengalihanCatatanGuruKeWS);

/* =========================================================================
   SINKRONISASI PAUSE UJIAN (DASHBOARD + KONTROL UJIAN + LIVE MONITOR)
   ========================================================================= */
window.wsCariKodeUjianDariLiveMonitor = function() {
    let aktifMap = window.adminUjianAktifData || {};
    let keys = Object.keys(aktifMap);
    if (keys.length === 0) return "";

    let selEl = document.getElementById('monitor-pilih-paket') ||
                document.getElementById('select-live-monitor-paket') ||
                document.querySelector('#tab-ujian-monitor select');
    let selVal = selEl ? String(selEl.value || '').trim() : '';

    if (selVal) {
        let lowSel = selVal.toLowerCase();
        let cocok = keys.find(function(k) {
            let u = aktifMap[k];
            if (!u || !u.paket) return false;
            let monKey = (typeof window.buatKeyPaketLiveMonitor === 'function')
                ? window.buatKeyPaketLiveMonitor(u.paket, u.isRemedial)
                : (u.isRemedial ? (u.paket + ' (Remedial)') : u.paket);
            return k.toLowerCase() === lowSel ||
                   String(u.paket).toLowerCase() === lowSel ||
                   String(monKey).toLowerCase() === lowSel ||
                   (lowSel.indexOf(String(u.paket).toLowerCase()) !== -1 && Boolean(u.isRemedial) === (lowSel.indexOf('remedial') !== -1));
        });
        if (cocok) return cocok;
    }
    return keys[0];
};

window.perbaruiBarPauseDiLiveMonitor = function() {
    let tabMon = document.getElementById('tab-ujian-monitor');
    if (!tabMon) return;

    let bar = document.getElementById('ws-livemonitor-pause-bar');
    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'ws-livemonitor-pause-bar';
        bar.style.cssText = 'display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:9px 12px; margin-bottom:10px; font-family:"Poppins",sans-serif;';
        tabMon.insertBefore(bar, tabMon.firstChild);
    }

    let aktifMap = window.adminUjianAktifData || {};
    let keys = Object.keys(aktifMap);
    if (keys.length === 0) {
        bar.style.display = 'none';
        return;
    }

    bar.style.display = 'flex';
    let kodeAktif = window.wsCariKodeUjianDariLiveMonitor();
    let u = aktifMap[kodeAktif] || {};
    let isPaused = Boolean(u.isPaused);
    let safeKode = String(kodeAktif).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

    let optKodeHtml = keys.map(function(k) {
        let item = aktifMap[k] || {};
        let lbl = (item.paket || k) + (item.isRemedial ? ' [Remedial]' : '') + ' (' + k + ')' + (item.isPaused ? ' ⏸️' : ' 🔴');
        return '<option value="' + window.wsDashEsc(k) + '"' + (k === kodeAktif ? ' selected' : '') + '>' + window.wsDashEsc(lbl) + '</option>';
    }).join('');

    bar.style.background = isPaused ? '#fffbeb' : '#f0fdf4';
    bar.style.borderColor = isPaused ? '#f59e0b' : '#86efac';
    bar.innerHTML =
        '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; flex:1; min-width:200px;">' +
            '<span style="font-size:12px; font-weight:800; color:' + (isPaused ? '#b45309' : '#15803d') + ';">' +
                (isPaused ? '⏸️ STATUS: UJIAN DIJEDA (PAUSED)' : '🔴 STATUS: UJIAN BERJALAN') +
            '</span>' +
            (keys.length > 1
                ? '<select id="ws-lm-pause-select" class="input-box" style="margin:0; width:auto; max-width:260px; padding:4px 8px; font-size:11.5px; font-weight:700;" onchange="window.wsSimpanPilihanPauseLM(this.value)">' + optKodeHtml + '</select>'
                : '<span style="font-size:11.5px; font-weight:700; color:#334155;">• ' + window.wsDashEsc(u.paket || kodeAktif) + ' (Kode: <b>' + window.wsDashEsc(kodeAktif) + '</b>)</span>') +
        '</div>' +
        '<div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">' +
            '<button type="button" onclick="window.togglePauseUjianAktif(\'' + safeKode + '\')" style="background:' + (isPaused ? '#16a34a' : '#f59e0b') + '; color:#ffffff; border:none; border-radius:7px; padding:6px 14px; font-size:12px; font-weight:800; cursor:pointer; box-shadow:0 2px 6px rgba(0,0,0,0.15);">' +
                (isPaused ? '▶️ Lanjutkan Ujian' : '⏸️ Pause Ujian') +
            '</button>' +
        '</div>';
};

window.wsSimpanPilihanPauseLM = function(kode) {
    window._wsManualPauseKodeLM = kode;
    let bar = document.getElementById('ws-livemonitor-pause-bar');
    if (!bar || !window.adminUjianAktifData || !window.adminUjianAktifData[kode]) return;
    let u = window.adminUjianAktifData[kode];
    let isPaused = Boolean(u.isPaused);
    let safeKode = String(kode).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    let btn = bar.querySelector('button');
    let lbl = bar.querySelector('span');
    bar.style.background = isPaused ? '#fffbeb' : '#f0fdf4';
    bar.style.borderColor = isPaused ? '#f59e0b' : '#86efac';
    if (lbl) {
        lbl.style.color = isPaused ? '#b45309' : '#15803d';
        lbl.innerText = isPaused ? '⏸️ STATUS: UJIAN DIJEDA (PAUSED)' : '🔴 STATUS: UJIAN BERJALAN';
    }
    if (btn) {
        btn.style.background = isPaused ? '#16a34a' : '#f59e0b';
        btn.innerText = isPaused ? '▶️ Lanjutkan Ujian' : '⏸️ Pause Ujian';
        btn.setAttribute('onclick', "window.togglePauseUjianAktif('" + safeKode + "')");
    }
};

window.sisipkanTombolPauseDiKontrolUjian = function() {
    let cont = document.getElementById('container-ujian-aktif');
    if (!cont || !window.adminUjianAktifData) return;

    Object.keys(window.adminUjianAktifData).forEach(function(kode) {
        let u = window.adminUjianAktifData[kode];
        if (!u) return;
        let isPaused = Boolean(u.isPaused);
        let safeKode = kode.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        let btnEdit = cont.querySelector('button[onclick*="bukaEditUjianAktif(\'' + safeKode + '\')"]');
        if (!btnEdit || !btnEdit.parentElement) return;

        let wrap = btnEdit.parentElement;
        let oldBtn = wrap.querySelector('.btn-ws-pause-kontrol');
        if (oldBtn) oldBtn.remove();

        let btnP = document.createElement('button');
        btnP.type = 'button';
        btnP.className = 'btn-ws-pause-kontrol';
        btnP.style.cssText = 'background:' + (isPaused ? '#16a34a' : '#f59e0b') + '; color:#ffffff; border:none; padding:6px 11px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;';
        btnP.innerText = isPaused ? '▶️ Lanjut' : '⏸️ Pause';
        btnP.title = isPaused ? 'Lanjutkan sesi ujian ini' : 'Jeda sementara sesi ujian ini';
        btnP.onclick = function() { window.togglePauseUjianAktif(kode); };
        wrap.insertBefore(btnP, btnEdit);
    });
};

(function sinkronkanMesinPauseUjianUniversal() {
    let origTogglePause = (typeof window.togglePauseUjianAktif === 'function') ? window.togglePauseUjianAktif : null;

    window.togglePauseUjianAktif = function(kode) {
        if (!window.adminUjianAktifData || !window.adminUjianAktifData[kode]) return;
        if (origTogglePause && origTogglePause !== window.togglePauseUjianAktif) {
            try { origTogglePause(kode); } catch (e) {}
        } else {
            let u = window.adminUjianAktifData[kode];
            u.isPaused = !Boolean(u.isPaused);
            u.pausedAt = u.isPaused ? Date.now() : null;
            if (typeof window.simpanUjianAktifKeDB === 'function') window.simpanUjianAktifKeDB();
        }

        if (typeof window.renderKontrolUjian === 'function') window.renderKontrolUjian();
        window.sisipkanTombolPauseDiKontrolUjian();
        window.perbaruiBarPauseDiLiveMonitor();
        if (typeof window.renderDashboardWS === 'function') window.renderDashboardWS();
    };

    function pasangHookUIUjianPause() {
        if (typeof window.renderKontrolUjian === 'function' && !window.renderKontrolUjian._pauseHooked) {
            let origRK = window.renderKontrolUjian;
            window.renderKontrolUjian = function() {
                let r = origRK.apply(this, arguments);
                window.sisipkanTombolPauseDiKontrolUjian();
                window.perbaruiBarPauseDiLiveMonitor();
                return r;
            };
            window.renderKontrolUjian._pauseHooked = true;
        }
        if (typeof window.muatDropdownLiveMonitor === 'function' && !window.muatDropdownLiveMonitor._pauseHooked) {
            let origLM = window.muatDropdownLiveMonitor;
            window.muatDropdownLiveMonitor = function() {
                let r = origLM.apply(this, arguments);
                window.perbaruiBarPauseDiLiveMonitor();
                return r;
            };
            window.muatDropdownLiveMonitor._pauseHooked = true;
        }
        if (typeof window.bukaTabManajerUjian === 'function' && !window.bukaTabManajerUjian._pauseHooked) {
            let origTab = window.bukaTabManajerUjian;
            window.bukaTabManajerUjian = function() {
                let r = origTab.apply(this, arguments);
                setTimeout(function() {
                    window.sisipkanTombolPauseDiKontrolUjian();
                    window.perbaruiBarPauseDiLiveMonitor();
                }, 40);
                return r;
            };
            window.bukaTabManajerUjian._pauseHooked = true;
        }
        let tabMon = document.getElementById('tab-ujian-monitor');
        if (tabMon && !tabMon.getAttribute('data-pause-bound')) {
            tabMon.setAttribute('data-pause-bound', '1');
            tabMon.addEventListener('change', function(e) {
                if (e.target && e.target.id !== 'ws-lm-pause-select') {
                    setTimeout(window.perbaruiBarPauseDiLiveMonitor, 40);
                }
            });
        }
    }

    document.addEventListener('DOMContentLoaded', pasangHookUIUjianPause);
    window.addEventListener('load', pasangHookUIUjianPause);
    setTimeout(pasangHookUIUjianPause, 300);
})();