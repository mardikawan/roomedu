/* =========================================================================
   MODUL NOTIFIKASI GURU TERPADU & MODE PEMBELAJARAN TIDAK EFEKTIF
   - Tombol Lonceng Guru di sebelah kiri tombol Pengaturan (⚙️) Topbar
   - 7 Kategori Terintegrasi My Workspace:
     1. Rencana Pembelajaran Hari Ini (Push 06.30 & 15 mnt sebelum jam masuk)
     2. To-Do Harian (Push sore 15.00 bila belum selesai)
     3. Jadwal & Kalender Sekolah (Push H-1 16.00 & Hari-H 06.30)
     4. Remedial Siswa Akumulatif (Kartu ringkas -> klik bentangkan detail)
     5. Agenda Mengajar Belum Diisi (Push sore 15.00)
     6. Pengingat Backup & Arsip > 14 Hari (Panel saja)
     7. Ekstrakurikuler: Rencana H-1/Hari-H, Kehadiran Hari Ini, Ujian Aktif
   - Sakelar "⏸️ Pembelajaran Tidak Efektif" di My Workspace -> Akses Cepat
   ========================================================================= */

(function() {
    window._guruNotifState = {
        nonEfektif: false,
        nonEfektifLoaded: false,
        remedialExpanded: false,
        showPushSettings: false,
        items: [],
        remedialSummary: null,
        pushPrefs: {
            rencana: true,
            todo: true,
            kalender: true,
            remedial: true,
            agenda: true,
            ekskul: true
        }
    };

    function gnGetGuru() {
        return (window.guruAktif || sessionStorage.getItem('guruTarget') || sessionStorage.getItem('username') || 'mahardika')
            .toString().trim().toLowerCase();
    }

    function gnIsAdmin() {
        let stat = sessionStorage.getItem('statusLogin') || localStorage.getItem('statusLogin_mahardika') || '';
        return stat === 'admin' || (typeof window.isAdminSession === 'function' && window.isAdminSession());
    }

    function gnEsc(str) {
        return String(str === undefined || str === null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function gnTodayISO() {
        let d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function gnDiffDays(isoStr) {
        if (!isoStr || !/^\d{4}-\d{2}-\d{2}/.test(String(isoStr))) return null;
        let p = String(isoStr).slice(0, 10).split('-');
        let target = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
        let now = new Date();
        let today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        return Math.round((target.getTime() - today.getTime()) / 86400000);
    }

    function gnFormatTglID(isoStr) {
        if (!isoStr || !/^\d{4}-\d{2}-\d{2}/.test(String(isoStr))) return isoStr || '-';
        let p = String(isoStr).slice(0, 10).split('-');
        let dt = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
        try {
            return dt.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
        } catch (e) {
            return isoStr;
        }
    }

    function gnMenitSekarang() {
        let now = new Date();
        return now.getHours() * 60 + now.getMinutes();
    }

    function gnParseMenitMulaiJam(jamStr) {
        let m = String(jamStr || '').match(/(\d{1,2})[:.](\d{2})/);
        if (!m) return null;
        let h = parseInt(m[1], 10);
        let min = parseInt(m[2], 10);
        if (isNaN(h) || isNaN(min) || h > 23 || min > 59) return null;
        return h * 60 + min;
    }

    // =========================================================================
    // 1. STATUS PEMBELAJARAN TIDAK EFEKTIF & PREFERENSI PUSH (SYNC FIREBASE)
    // =========================================================================
    function gnNonEfektifLocalKey() {
        return 'guru_non_efektif_' + gnGetGuru();
    }

    function gnPushPrefsLocalKey() {
        return 'guru_notif_push_prefs_' + gnGetGuru();
    }

    function gnPushSentLocalKey() {
        return 'guru_notif_push_sent_' + gnGetGuru();
    }

    window.apakahPembelajaranTidakEfektif = function() {
        if (!window._guruNotifState.nonEfektifLoaded) {
            window._guruNotifState.nonEfektifLoaded = true;
            try {
                window._guruNotifState.nonEfektif = (localStorage.getItem(gnNonEfektifLocalKey()) === '1');
                let rawPrefs = localStorage.getItem(gnPushPrefsLocalKey());
                if (rawPrefs) {
                    Object.assign(window._guruNotifState.pushPrefs, JSON.parse(rawPrefs));
                }
            } catch (e) {}
        }
        return Boolean(window._guruNotifState.nonEfektif);
    };

    window.muatStatusNonEfektifDariServer = function() {
        if (!gnIsAdmin()) return;
        window.apakahPembelajaranTidakEfektif();
        if (typeof window.bacaDataRestFirebase !== 'function') return;

        let path = 'data_guru/' + gnGetGuru() + '/admin_notif_config';
        window.bacaDataRestFirebase(path, function(val) {
            if (val && typeof val === 'object') {
                if (typeof val.nonEfektif === 'boolean') {
                    window._guruNotifState.nonEfektif = val.nonEfektif;
                    try { localStorage.setItem(gnNonEfektifLocalKey(), val.nonEfektif ? '1' : '0'); } catch (e) {}
                }
                if (val.pushPrefs && typeof val.pushPrefs === 'object') {
                    Object.assign(window._guruNotifState.pushPrefs, val.pushPrefs);
                    try { localStorage.setItem(gnPushPrefsLocalKey(), JSON.stringify(window._guruNotifState.pushPrefs)); } catch (e) {}
                }
            }
            window.perbaruiTombolNonEfektifSidebarWS();
            window.segarkanNotifikasiGuru(false);
            if (typeof window.renderDashboardWS === 'function' && window._adminWsActive && window._adminWsCurrentMenu === 'dashboard') {
                window.renderDashboardWS();
            }
        }, null, { ttlMs: 30000 });
    };

    window.simpanConfigNotifGuruKeServer = function() {
        let payload = {
            nonEfektif: Boolean(window._guruNotifState.nonEfektif),
            pushPrefs: Object.assign({}, window._guruNotifState.pushPrefs),
            updatedAt: Date.now()
        };
        try {
            localStorage.setItem(gnNonEfektifLocalKey(), payload.nonEfektif ? '1' : '0');
            localStorage.setItem(gnPushPrefsLocalKey(), JSON.stringify(payload.pushPrefs));
        } catch (e) {}

        if (typeof window.tulisDataRestFirebase === 'function') {
            window.tulisDataRestFirebase('data_guru/' + gnGetGuru() + '/admin_notif_config', payload, 'PUT');
        }
    };

    window.togglePembelajaranTidakEfektif = function(forceVal) {
        let cur = window.apakahPembelajaranTidakEfektif();
        let next = (typeof forceVal === 'boolean') ? forceVal : !cur;
        window._guruNotifState.nonEfektif = next;
        window.simpanConfigNotifGuruKeServer();
        window.perbaruiTombolNonEfektifSidebarWS();
        window.segarkanNotifikasiGuru(false);

        let modal = document.getElementById('modal-notifikasi-guru');
        if (modal && modal.style.display === 'flex') {
            window.renderIsiModalNotifGuru();
        }
        if (typeof window.renderDashboardWS === 'function' && window._adminWsActive && window._adminWsCurrentMenu === 'dashboard') {
            window.renderDashboardWS();
        }
    };

    window.togglePrefKategoriPushGuru = function(katKey, isChecked) {
        if (!window._guruNotifState.pushPrefs) window._guruNotifState.pushPrefs = {};
        window._guruNotifState.pushPrefs[katKey] = Boolean(isChecked);
        window.simpanConfigNotifGuruKeServer();
    };

    // =========================================================================
    // 2. INJEKSI TOMBOL LONCENG GURU (KIRI TOMBOL ⚙️) & SAKELAR SIDEBAR WS
    // =========================================================================
    window.pastikanTombolNotifGuruTerpasang = function() {
        if (!gnIsAdmin()) return;

        // A. Tombol Lonceng Guru di Topbar Kanan (tepat di sebelah kiri tombol ⚙️)
        let actionsRight = document.querySelector('.topbar-actions-right') || document.querySelector('.header-right-actions');
        let settingsBtn = actionsRight ? actionsRight.querySelector('.header-settings-btn') : null;

        if (actionsRight && !document.getElementById('btn-admin-notif-guru')) {
            let btn = document.createElement('button');
            btn.type = 'button';
            btn.id = 'btn-admin-notif-guru';
            btn.className = 'header-pill-btn';
            btn.style.cssText = 'position:relative; background:rgba(250,204,21,0.16); border:1.5px solid rgba(250,204,21,0.55); color:#fef08a; padding:6px 11px; font-size:12px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:5px;';
            btn.title = 'Notifikasi & Pengingat Guru (My Workspace)';
            btn.onclick = function(e) {
                e.stopPropagation();
                window.bukaModalNotifikasiGuru();
            };
            btn.innerHTML =
                '<span>🔔</span><span class="gn-btn-lbl">Guru</span>' +
                '<b id="badge-admin-notif-guru" class="header-notif-badge" style="display:none; background:#ef4444; color:#fff;">0</b>';

            if (settingsBtn && settingsBtn.parentElement === actionsRight) {
                actionsRight.insertBefore(btn, settingsBtn);
            } else {
                actionsRight.insertBefore(btn, actionsRight.firstChild);
            }
        }

        // B. Tombol "⏸️ Pembelajaran Tidak Efektif" di My Workspace -> AKSES CEPAT
        let navScroll = document.querySelector('#admin-ws-sidebar .admin-ws-nav-scroll');
        if (navScroll && !document.getElementById('btn-ws-non-efektif')) {
            let btnNE = document.createElement('button');
            btnNE.type = 'button';
            btnNE.id = 'btn-ws-non-efektif';
            btnNE.className = 'admin-ws-nav-item is-shortcut';
            btnNE.title = 'Matikan semua pengingat notifikasi & dashboard saat sekolah libur atau pasca-ujian';
            btnNE.onclick = function() {
                window.togglePembelajaranTidakEfektif();
            };
            btnNE.innerHTML =
                '<span class="aws-nav-ico" id="ico-ws-non-efektif">⏸️</span>' +
                '<span class="aws-nav-txt" id="txt-ws-non-efektif">Pembelajaran Tidak Efektif</span>' +
                '<span id="pill-ws-non-efektif" style="font-size:9px; font-weight:900; padding:2px 6px; border-radius:999px; background:#334155; color:#cbd5e1;">OFF</span>';
            navScroll.appendChild(btnNE);
        }

        window.perbaruiTombolNonEfektifSidebarWS();
    };

    window.perbaruiTombolNonEfektifSidebarWS = function() {
        let isOff = window.apakahPembelajaranTidakEfektif();
        let btnNE = document.getElementById('btn-ws-non-efektif');
        let pillNE = document.getElementById('pill-ws-non-efektif');
        if (btnNE && pillNE) {
            if (isOff) {
                btnNE.style.background = 'rgba(245, 158, 11, 0.22)';
                btnNE.style.borderColor = 'rgba(251, 191, 36, 0.6)';
                btnNE.style.color = '#fde047';
                pillNE.style.background = '#f59e0b';
                pillNE.style.color = '#060608';
                pillNE.innerText = 'AKTIF';
            } else {
                btnNE.style.background = '';
                btnNE.style.borderColor = '';
                btnNE.style.color = '';
                pillNE.style.background = '#334155';
                pillNE.style.color = '#cbd5e1';
                pillNE.innerText = 'OFF';
            }
        }
    };

    // =========================================================================
    // 3. KUMPULKAN 7 SUMBER NOTIFIKASI GURU DARI SELURUH MY WORKSPACE
    // =========================================================================
    window.kumpulkanNotifikasiGuruTerpadu = function() {
        if (window.apakahPembelajaranTidakEfektif()) {
            return { items: [], remedialSummary: null, totalCount: 0 };
        }

        let todayISO = gnTodayISO();
        let nowMin = gnMenitSekarang();
        let items = [];
        let remedialGroups = [];
        let totalRemedialSiswa = 0;

        let dashData = (typeof window.wsDashKumpulkanDataTerhubung === 'function')
            ? window.wsDashKumpulkanDataTerhubung()
            : { rencanaHariIni: [], pengingatRemedial: [] };

        // -----------------------------------------------------------------
        // 1. RENCANA PEMBELAJARAN HARI INI (Dashboard)
        // -----------------------------------------------------------------
        let rHariIni = Array.isArray(dashData.rencanaHariIni) ? dashData.rencanaHariIni : [];
        if (rHariIni.length > 0) {
            let totalJP = 0;
            let earliestStartMin = null;
            let earliestKelas = '';
            let earliestJam = '';
            let listKelas = [];

            rHariIni.forEach(function(r) {
                listKelas.push(r.kelas + ' (' + r.jam + ')');
                let mJp = String(r.jp || '').match(/\d+/);
                if (mJp) totalJP += parseInt(mJp[0], 10);

                let startM = gnParseMenitMulaiJam(r.jam);
                if (startM !== null && (earliestStartMin === null || startM < earliestStartMin)) {
                    earliestStartMin = startM;
                    earliestKelas = r.kelas;
                    earliestJam = r.jam;
                }
            });

            let persiapanAda = rHariIni.filter(function(r) {
                return r.persiapan && r.persiapan !== '-' && r.persiapan.trim() !== '';
            }).map(function(r) {
                return r.kelas + ': ' + r.persiapan;
            });

            items.push({
                id: 'rencana_hari_ini_' + todayISO,
                kategori: 'rencana',
                ikon: '📋',
                badge: 'Mengajar Hari Ini',
                badgeCol: '#0284c7',
                judul: 'Jadwal Mengajar Hari Ini: ' + rHariIni.length + ' Kelas (' + totalJP + ' JP)',
                detail: listKelas.join(' • ') + (persiapanAda.length > 0 ? ('\n🎒 Persiapan: ' + persiapanAda.join(' | ')) : ''),
                aksiLabel: 'Buka Dashboard ➔',
                aksiFn: "window.tutupModalNotifikasiGuru(); window.bukaModeAdministrasiPenuh('dashboard');",
                pushEligible: (nowMin >= 390), // Push pagi mulai 06:30 WIB
                pushKey: 'push_rencana_pagi_' + todayISO,
                pushTitle: '📋 Jadwal Mengajar Hari Ini (' + rHariIni.length + ' Kelas • ' + totalJP + ' JP)',
                pushBody: listKelas.join(', ') + (persiapanAda.length > 0 ? (' | Siapkan: ' + persiapanAda[0]) : '')
            });

            // Pengingat 15 menit sebelum jam masuk kelas pertama
            if (earliestStartMin !== null) {
                let diffToStart = earliestStartMin - nowMin;
                if (diffToStart >= 0 && diffToStart <= 15) {
                    items.push({
                        id: 'rencana_pre15_' + todayISO + '_' + earliestStartMin,
                        kategori: 'rencana',
                        ikon: '⏰',
                        badge: '15 Menit Lagi',
                        badgeCol: '#d97706',
                        judul: 'Sebentar Lagi Masuk Kelas ' + earliestKelas + ' (' + earliestJam + ')',
                        detail: 'Persiapkan materi & peralatan mengajar sebelum jam pelajaran dimulai.',
                        aksiLabel: 'Lihat Rencana ➔',
                        aksiFn: "window.tutupModalNotifikasiGuru(); window.bukaModeAdministrasiPenuh('dashboard');",
                        pushEligible: true,
                        pushKey: 'push_rencana_pre15_' + todayISO + '_' + earliestStartMin,
                        pushTitle: '⏰ 15 Menit Lagi: Kelas ' + earliestKelas,
                        pushBody: 'Jadwal mengajar pukul ' + earliestJam + '. Cek Rencana Pembelajaran hari ini.'
                    });
                }
            }
        }

        // -----------------------------------------------------------------
        // 2. TO-DO HARIAN BELUM SELESAI (Dashboard)
        // -----------------------------------------------------------------
        let stDash = window._wsDashboardState || {};
        let todosToday = (stDash.todosByDate && Array.isArray(stDash.todosByDate[todayISO])) ? stDash.todosByDate[todayISO] : [];
        let todoBelum = todosToday.filter(function(t) { return t && !t.done; });
        if (todoBelum.length > 0) {
            let contohTodo = todoBelum.slice(0, 3).map(function(t) { return '• ' + t.text; }).join('\n');
            items.push({
                id: 'todo_harian_' + todayISO,
                kategori: 'todo',
                ikon: '✅',
                badge: 'To-Do Harian',
                badgeCol: '#16a34a',
                judul: todoBelum.length + ' To-Do Hari Ini Belum Selesai',
                detail: contohTodo + (todoBelum.length > 3 ? ('\n...dan ' + (todoBelum.length - 3) + ' tugas lainnya') : ''),
                aksiLabel: 'Buka To-Do ➔',
                aksiFn: "window.tutupModalNotifikasiGuru(); window.bukaModeAdministrasiPenuh('dashboard'); setTimeout(function(){ var el=document.getElementById('wsd-card-todo'); if(el) el.scrollIntoView({behavior:'smooth'}); }, 250);",
                pushEligible: (nowMin >= 900), // Push sore mulai 15:00 WIB
                pushKey: 'push_todo_sore_' + todayISO,
                pushTitle: '✅ Pengingat Sore: ' + todoBelum.length + ' To-Do Belum Selesai',
                pushBody: todoBelum.slice(0, 2).map(function(t) { return t.text; }).join(', ')
            });
        }

        // -----------------------------------------------------------------
        // 3. JADWAL & KALENDER SEKOLAH (H-1 & Hari-H)
        // -----------------------------------------------------------------
        let calEvents = (window.adminJadwalKalenderData && window.adminJadwalKalenderData.events)
            ? window.adminJadwalKalenderData.events
            : {};
        Object.keys(calEvents).forEach(function(tglKey) {
            if (!/^\d{4}-\d{2}-\d{2}/.test(tglKey)) return;
            let diff = gnDiffDays(tglKey);
            if (diff !== 0 && diff !== 1) return;

            let rawVal = calEvents[tglKey];
            let arrEv = Array.isArray(rawVal) ? rawVal : (typeof rawVal === 'string' ? [rawVal] : Object.values(rawVal || {}));
            arrEv.forEach(function(ev, eIdx) {
                let txt = typeof ev === 'string' ? ev : (ev && (ev.title || ev.text || ev.nama) ? (ev.title || ev.text || ev.nama) : '');
                if (!txt) return;

                let isToday = (diff === 0);
                let labelWaktu = isToday ? 'HARI INI' : 'BESOK (H-1)';
                items.push({
                    id: 'kal_' + tglKey + '_' + eIdx + '_' + txt.slice(0, 20),
                    kategori: 'kalender',
                    ikon: isToday ? '📅' : '🗓️',
                    badge: labelWaktu,
                    badgeCol: isToday ? '#dc2626' : '#7c3aed',
                    judul: '[' + labelWaktu + '] ' + txt,
                    detail: 'Tanggal: ' + gnFormatTglID(tglKey) + ' (Kalender Sekolah)',
                    aksiLabel: 'Buka Kalender ➔',
                    aksiFn: "window.tutupModalNotifikasiGuru(); if(typeof window.pintasanBukaKalenderWS==='function'){ window.pintasanBukaKalenderWS(); } else { window.bukaModal('modal-jadwal-guru'); }",
                    pushEligible: isToday ? (nowMin >= 390) : (nowMin >= 960), // Hari-H 06:30 | H-1 16:00
                    pushKey: 'push_kal_' + (isToday ? 'h0_' : 'h1_') + tglKey + '_' + txt.slice(0, 24),
                    pushTitle: (isToday ? '📅 Agenda Hari Ini: ' : '🗓️ Pengingat Besok: ') + txt,
                    pushBody: 'Terjadwal pada ' + gnFormatTglID(tglKey) + ' di Kalender Sekolah.'
                });
            });
        });

        // -----------------------------------------------------------------
        // 4. REMEDIAL SISWA (AKUMULATIF LINTAS KELAS & UJIAN)
        // -----------------------------------------------------------------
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

                let cntBelum = 0;
                siswaArr.forEach(function(nama) {
                    let dataSiswa = (typeof window.ambilDataSiswaDiObjekRekap === 'function')
                        ? window.ambilDataSiswaDiObjekRekap(rekapPaket, nama)
                        : rekapPaket[nama];
                    if (dataSiswa && dataSiswa.nilaiAkhir !== undefined) {
                        let n = parseFloat(dataSiswa.nilaiAkhir);
                        if (!isNaN(n) && n < kkm) cntBelum++;
                    }
                });

                if (cntBelum > 0) {
                    totalRemedialSiswa += cntBelum;
                    remedialGroups.push({
                        kelas: kls,
                        ujian: kol,
                        kkm: kkm,
                        count: cntBelum
                    });
                }
            });
        });

        let remedialSummary = null;
        if (remedialGroups.length > 0) {
            let kelasUnik = Array.from(new Set(remedialGroups.map(function(g) { return g.kelas; })));
            remedialSummary = {
                totalKelas: kelasUnik.length,
                totalUjian: remedialGroups.length,
                totalSiswa: totalRemedialSiswa,
                groups: remedialGroups
            };
            items.push({
                id: 'remedial_akumulatif',
                kategori: 'remedial',
                isRemedialCard: true,
                ikon: '🔥',
                badge: 'Akumulatif',
                badgeCol: '#dc2626',
                judul: 'Remedial Siswa: ' + kelasUnik.length + ' Kelas (' + totalRemedialSiswa + ' Siswa Belum Tuntas)',
                detail: 'Klik kartu ini untuk melihat rincian Kelas, Nama Ujian, dan Jumlah Siswa.',
                pushEligible: true,
                pushKey: 'push_remedial_' + todayISO + '_cnt_' + totalRemedialSiswa,
                pushTitle: '🔥 Pengingat Remedial (' + kelasUnik.length + ' Kelas • ' + totalRemedialSiswa + ' Siswa)',
                pushBody: remedialGroups.slice(0, 3).map(function(g) { return g.kelas + ' (' + g.ujian + ': ' + g.count + ' siswa)'; }).join(', ')
            });
        }

        // -----------------------------------------------------------------
        // 5. AGENDA MENGAJAR BELUM DIISI (Pertemuan Absensi Sudah Diisi)
        // -----------------------------------------------------------------
        let belumAgendaList = [];
        daftarKelas.forEach(function(kls) {
            let absObj = window.adminAbsensiData && window.adminAbsensiData[kls];
            if (!absObj || !absObj.tgl) return;
            let arrTgl = Array.isArray(absObj.tgl) ? absObj.tgl : Object.values(absObj.tgl || {});
            let statusMap = absObj.status || {};

            arrTgl.forEach(function(tglStr, pIdx) {
                if (!tglStr) return;
                let sudahDiabsen = Object.keys(statusMap).some(function(nama) {
                    let stArr = statusMap[nama];
                    return Array.isArray(stArr) && stArr[pIdx] && stArr[pIdx] !== '-';
                });
                if (!sudahDiabsen) return;

                let sudahAdaAgenda = (typeof window.cariIndeksAgendaPadaTanggal === 'function')
                    ? (window.cariIndeksAgendaPadaTanggal(kls, tglStr) >= 0)
                    : false;
                if (!sudahAdaAgenda) {
                    belumAgendaList.push({ kelas: kls, tanggal: tglStr });
                }
            });
        });

        if (belumAgendaList.length > 0) {
            let firstAg = belumAgendaList[0];
            let safeKlsFirst = firstAg.kelas.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            let safeTglFirst = String(firstAg.tanggal).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            let ringkasAg = belumAgendaList.slice(0, 4).map(function(x) { return x.kelas + ' (' + x.tanggal + ')'; }).join(', ');

            items.push({
                id: 'agenda_belum_diisi_' + todayISO,
                kategori: 'agenda',
                ikon: '📝',
                badge: 'Jurnal Mengajar',
                badgeCol: '#ea580c',
                judul: belumAgendaList.length + ' Pertemuan Absensi Belum Diisi Agenda Mengajar',
                detail: 'Kelas & tanggal: ' + ringkasAg + (belumAgendaList.length > 4 ? (' +' + (belumAgendaList.length - 4) + ' lainnya') : ''),
                aksiLabel: 'Isi Agenda Sekarang ➔',
                aksiFn: "window.tutupModalNotifikasiGuru(); window.bukaModeAdministrasiPenuh('administrasi'); setTimeout(function(){ if(typeof window.bukaAgendaDariTanggalAbsensi==='function') window.bukaAgendaDariTanggalAbsensi('" + safeKlsFirst + "', '" + safeTglFirst + "'); }, 220);",
                pushEligible: (nowMin >= 900), // Push sore mulai 15:00 WIB
                pushKey: 'push_agenda_sore_' + todayISO,
                pushTitle: '📝 ' + belumAgendaList.length + ' Agenda Mengajar Belum Diisi',
                pushBody: 'Pertemuan sudah diabsen: ' + ringkasAg
            });
        }

        // -----------------------------------------------------------------
        // 6. PENGINGAT BACKUP & ARSIP (> 14 HARI) — PANEL SAJA
        // -----------------------------------------------------------------
        let lastBakRaw = localStorage.getItem('last_backup_mahardika_' + gnGetGuru()) || '';
        let perluBackup = false;
        let ketBackup = 'Belum pernah melakukan backup data semester di perangkat ini.';
        let mBak = lastBakRaw.match(/(\d{2})\/(\d{2})\/(\d{4})/);
        if (mBak) {
            let dtBak = new Date(parseInt(mBak[3], 10), parseInt(mBak[2], 10) - 1, parseInt(mBak[1], 10));
            let selisihHari = Math.floor((Date.now() - dtBak.getTime()) / 86400000);
            if (selisihHari >= 14) {
                perluBackup = true;
                ketBackup = 'Backup terakhir tercatat ' + selisihHari + ' hari lalu (' + lastBakRaw + ').';
            }
        } else {
            perluBackup = true;
        }

        if (perluBackup) {
            items.push({
                id: 'backup_reminder_' + todayISO,
                kategori: 'backup',
                ikon: '💾',
                badge: 'Panel Saja',
                badgeCol: '#0f766e',
                judul: 'Pengingat Backup & Arsip Data Semester',
                detail: ketBackup,
                aksiLabel: 'Buka Backup & Arsip ➔',
                aksiFn: "window.tutupModalNotifikasiGuru(); window.bukaModeAdministrasiPenuh('administrasi'); setTimeout(function(){ var btnB=document.querySelector('#aws-admin-subtabs .tab-admin-btn[onclick*=\"tab-backup-arsip\"]'); if(typeof window.bukaTabAdmin==='function') window.bukaTabAdmin('tab-backup-arsip', btnB||null); }, 200);",
                pushEligible: false // Khusus panel saja
            });
        }

        // -----------------------------------------------------------------
        // 7. EKSTRAKURIKULER (Rencana H-1/Hari-H, Kehadiran Hari Ini, Ujian Aktif)
        // -----------------------------------------------------------------
        let ekskulMap = window.adminEkskulData || {};
        Object.keys(ekskulMap).forEach(function(ekId) {
            let ek = ekskulMap[ekId];
            if (!ek) return;
            let namaEk = ek.nama || 'Ekstrakurikuler';
            let safeEkId = String(ekId).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

            // (a) Rencana Mingguan Ekskul H-1 & Hari-H
            let renArr = Array.isArray(ek.rencana) ? ek.rencana : Object.values(ek.rencana || {});
            renArr.forEach(function(r, rIdx) {
                if (!r || !r.tanggal) return;
                let diff = gnDiffDays(r.tanggal);
                if (diff !== 0 && diff !== 1) return;

                let isToday = (diff === 0);
                let topik = (r.minggu ? (r.minggu + ': ') : '') + (r.materi || r.aktivitas || 'Kegiatan Ekskul');
                items.push({
                    id: 'ekskul_ren_' + ekId + '_' + r.tanggal + '_' + rIdx,
                    kategori: 'ekskul',
                    ikon: '🏕️',
                    badge: 'Ekskul ' + (isToday ? 'Hari Ini' : 'Besok'),
                    badgeCol: '#15803d',
                    judul: '[' + namaEk + '] ' + topik,
                    detail: 'Jadwal: ' + gnFormatTglID(r.tanggal) + (r.keterangan ? (' • Ket: ' + r.keterangan) : ''),
                    aksiLabel: 'Buka Ekskul ➔',
                    aksiFn: "window.tutupModalNotifikasiGuru(); window.bukaModeAdministrasiPenuh('ekstrakurikuler'); setTimeout(function(){ if(typeof window.pilihEkskulAktif==='function') window.pilihEkskulAktif('" + safeEkId + "'); if(typeof window.bukaTabEkskul==='function') window.bukaTabEkskul('tab-ekskul-rencana'); }, 200);",
                    pushEligible: isToday ? (nowMin >= 420) : (nowMin >= 960), // Hari-H 07:00 | H-1 16:00
                    pushKey: 'push_ek_ren_' + ekId + '_' + (isToday ? 'h0_' : 'h1_') + r.tanggal + '_' + rIdx,
                    pushTitle: '🏕️ Ekskul ' + namaEk + (isToday ? ' (Hari Ini)' : ' (Besok)'),
                    pushBody: topik + ' — ' + gnFormatTglID(r.tanggal)
                });
            });

            // (b) Pertemuan Ekskul Hari Ini yang Kehadirannya Belum Diisi
            let ptArr = Array.isArray(ek.pertemuan) ? ek.pertemuan : Object.values(ek.pertemuan || {});
            ptArr.forEach(function(pt) {
                if (!pt || pt.tanggal !== todayISO) return;
                let absMap = (ek.absensi && ek.absensi[pt.id]) ? ek.absensi[pt.id] : {};
                let adaTerisi = Object.values(absMap).some(function(v) { return v && v !== '-'; });
                if (!adaTerisi && Array.isArray(ek.anggota) && ek.anggota.length > 0) {
                    items.push({
                        id: 'ekskul_abs_' + ekId + '_' + pt.id,
                        kategori: 'ekskul',
                        ikon: '✅',
                        badge: 'Absen Ekskul',
                        badgeCol: '#0284c7',
                        judul: '[' + namaEk + '] Kehadiran Hari Ini Belum Diisi',
                        detail: 'Pertemuan tanggal ' + gnFormatTglID(todayISO) + ' belum memiliki catatan kehadiran anggota.',
                        aksiLabel: 'Isi Kehadiran ➔',
                        aksiFn: "window.tutupModalNotifikasiGuru(); window.bukaModeAdministrasiPenuh('ekstrakurikuler'); setTimeout(function(){ if(typeof window.pilihEkskulAktif==='function') window.pilihEkskulAktif('" + safeEkId + "'); if(typeof window.bukaTabEkskul==='function') window.bukaTabEkskul('tab-ekskul-absensi'); }, 200);",
                        pushEligible: (nowMin >= 960), // Pengingat sore 16:00
                        pushKey: 'push_ek_abs_' + ekId + '_' + todayISO,
                        pushTitle: '✅ Absensi Ekskul ' + namaEk + ' Belum Diisi',
                        pushBody: 'Jangan lupa isi kehadiran pertemuan hari ini (' + gnFormatTglID(todayISO) + ').'
                    });
                }
            });

            // (c) Ujian Ekskul Masih Aktif
            let uAktif = ek.ujianAktif || {};
            Object.keys(uAktif).forEach(function(kode) {
                let u = uAktif[kode];
                if (!u) return;
                items.push({
                    id: 'ekskul_ujian_' + ekId + '_' + kode,
                    kategori: 'ekskul',
                    ikon: '🎯',
                    badge: 'Ujian Ekskul Aktif',
                    badgeCol: '#dc2626',
                    judul: '[' + namaEk + '] Ujian Aktif: ' + (u.paket || kode),
                    detail: 'Kode Akses: ' + kode + ' • Durasi: ' + (u.durasi || 60) + ' Menit',
                    aksiLabel: 'Kelola Ujian ➔',
                    aksiFn: "window.tutupModalNotifikasiGuru(); window.bukaModeAdministrasiPenuh('ekstrakurikuler'); setTimeout(function(){ if(typeof window.pilihEkskulAktif==='function') window.pilihEkskulAktif('" + safeEkId + "'); if(typeof window.bukaTabEkskul==='function') window.bukaTabEkskul('tab-ekskul-ujian'); }, 200);",
                    pushEligible: (nowMin >= 960), // Pengingat sore 16:00 jika lupa ditutup
                    pushKey: 'push_ek_ujian_' + ekId + '_' + kode + '_' + todayISO,
                    pushTitle: '🎯 Ujian Ekskul ' + namaEk + ' Masih Aktif',
                    pushBody: (u.paket || kode) + ' (Kode: ' + kode + ') masih terbuka.'
                });
            });
        });

        window._guruNotifState.items = items;
        window._guruNotifState.remedialSummary = remedialSummary;

        return {
            items: items,
            remedialSummary: remedialSummary,
            totalCount: items.length
        };
    };

    // =========================================================================
    // 4. DORONG PUSH NOTIFIKASI KE PERANGKAT (ANTI-SPAM DEDUPLIKASI)
    // =========================================================================
    window.dorongPushNotifGuruKeOS = function(items) {
        if (!gnIsAdmin()) return;
        if (window.apakahPembelajaranTidakEfektif()) return;
        if (typeof window.osNotifStatusAktif === 'function' && !window.osNotifStatusAktif()) return;
        if (typeof window.kirimNotifikasiKeOS !== 'function') return;

        let sentMap = {};
        try {
            let raw = localStorage.getItem(gnPushSentLocalKey());
            if (raw) sentMap = JSON.parse(raw) || {};
        } catch (e) {}

        let prefs = window._guruNotifState.pushPrefs || {};
        let adaTerkirim = false;

        (items || []).forEach(function(it) {
            if (!it.pushEligible || !it.pushKey) return;
            if (prefs[it.kategori] === false) return;
            if (sentMap[it.pushKey]) return;

            sentMap[it.pushKey] = Date.now();
            adaTerkirim = true;

            window.kirimNotifikasiKeOS(
                it.pushTitle || it.judul,
                it.pushBody || it.detail,
                {
                    tag: 'guru-' + it.pushKey,
                    notifId: it.id,
                    url: './index.html?bab=home'
                }
            );
        });

        if (adaTerkirim) {
            let cutoff = Date.now() - (14 * 86400000);
            Object.keys(sentMap).forEach(function(k) {
                if ((Number(sentMap[k]) || 0) < cutoff) delete sentMap[k];
            });
            try { localStorage.setItem(gnPushSentLocalKey(), JSON.stringify(sentMap)); } catch (e) {}
        }
    };

    window.segarkanNotifikasiGuru = function(kirimPush) {
        if (!gnIsAdmin()) return;
        window.pastikanTombolNotifGuruTerpasang();

        let badge = document.getElementById('badge-admin-notif-guru');
        let btn = document.getElementById('btn-admin-notif-guru');
        let isNonEfektif = window.apakahPembelajaranTidakEfektif();

        if (isNonEfektif) {
            if (badge) {
                badge.style.display = 'inline-flex';
                badge.style.background = '#f59e0b';
                badge.style.color = '#060608';
                badge.innerText = '⏸';
            }
            if (btn) btn.title = 'Notifikasi Guru Dijeda (Mode Pembelajaran Tidak Efektif Aktif)';
            return;
        }

        let res = window.kumpulkanNotifikasiGuruTerpadu();
        if (badge) {
            badge.style.background = '#ef4444';
            badge.style.color = '#ffffff';
            if (res.totalCount > 0) {
                badge.style.display = 'inline-flex';
                badge.innerText = res.totalCount > 99 ? '99+' : String(res.totalCount);
            } else {
                badge.style.display = 'none';
            }
        }
        if (btn) btn.title = 'Notifikasi Guru (' + res.totalCount + ' pengingat aktif)';

        if (kirimPush) {
            window.dorongPushNotifGuruKeOS(res.items);
        }
    };

    // =========================================================================
    // 5. MODAL PANEL NOTIFIKASI GURU (TERMASUK DETAIL REMEDIAL AKUMULATIF)
    // =========================================================================
    window.bukaModalNotifikasiGuru = function() {
        if (!gnIsAdmin()) return;
        let modal = document.getElementById('modal-notifikasi-guru');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'modal-notifikasi-guru';
            modal.className = 'modal-overlay';
            modal.onclick = function(e) {
                if (e.target === modal) window.tutupModalNotifikasiGuru();
            };
            modal.innerHTML =
                '<div class="modal-box" style="width:620px; max-width:95vw; max-height:88dvh; display:flex; flex-direction:column; border-radius:16px; overflow:hidden;">' +
                    '<div class="modal-header" style="background:linear-gradient(135deg,#060608,#2370A1); color:#ffffff; border-bottom:2px solid #00E1FF;">' +
                        '<div>' +
                            '<h3 style="margin:0; font-size:16px; color:#00E1FF;">🔔 Pusat Notifikasi &amp; Pengingat Guru</h3>' +
                            '<div style="font-size:11px; color:#A7FFF3; margin-top:2px;">Tersinkron ke My Workspace • Push Perangkat Otomatis</div>' +
                        '</div>' +
                        '<button type="button" class="close-btn" style="color:#ffffff;" onclick="window.tutupModalNotifikasiGuru()">✕</button>' +
                    '</div>' +
                    '<div id="body-modal-notifikasi-guru" class="modal-body" style="background:#f4fbf8; padding:14px 16px; flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:10px;"></div>' +
                '</div>';
            document.body.appendChild(modal);
        }

        window.segarkanNotifikasiGuru(false);
        window.renderIsiModalNotifGuru();
        if (typeof window.bukaModal === 'function') window.bukaModal('modal-notifikasi-guru');
        else modal.style.display = 'flex';
    };

    window.tutupModalNotifikasiGuru = function() {
        if (typeof window.tutupModal === 'function') window.tutupModal('modal-notifikasi-guru');
        else {
            let m = document.getElementById('modal-notifikasi-guru');
            if (m) m.style.display = 'none';
        }
    };

    window.toggleExpandRemedialNotifGuru = function() {
        window._guruNotifState.remedialExpanded = !window._guruNotifState.remedialExpanded;
        window.renderIsiModalNotifGuru();
    };

    window.toggleSettingsPushNotifGuru = function() {
        window._guruNotifState.showPushSettings = !window._guruNotifState.showPushSettings;
        window.renderIsiModalNotifGuru();
    };

    window.bukaDetailRemedialDariNotifGuru = function(kelasTarget, ujianTarget) {
        window.tutupModalNotifikasiGuru();
        if (ujianTarget) window._filterUjianRemedialAdmin = ujianTarget;
        if (typeof window.pintasanBukaRemedialWS === 'function') {
            window.pintasanBukaRemedialWS(kelasTarget);
        } else if (typeof window.bukaModeAdministrasiPenuh === 'function') {
            window.bukaModeAdministrasiPenuh('administrasi');
            setTimeout(function() {
                if (kelasTarget && typeof window.pilihKelasAdmin === 'function') window.pilihKelasAdmin(kelasTarget);
                let btnRem = document.querySelector('#aws-admin-subtabs .is-remedial-tab');
                if (typeof window.bukaTabAdmin === 'function') window.bukaTabAdmin('tab-remedial-admin', btnRem || null);
            }, 200);
        }
    };

    window.renderIsiModalNotifGuru = function() {
        let body = document.getElementById('body-modal-notifikasi-guru');
        if (!body) return;

        let isNonEfektif = window.apakahPembelajaranTidakEfektif();
        let osOn = (typeof window.osNotifStatusAktif === 'function') && window.osNotifStatusAktif();
        let prefs = window._guruNotifState.pushPrefs || {};

        let topControlsHtml =
            '<div style="background:#ffffff; border:1.5px solid #cdebe5; border-radius:12px; padding:11px 13px; display:flex; flex-direction:column; gap:8px;">' +
                '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">' +
                    '<div style="font-size:12px; font-weight:800; color:#0b3954;">' +
                        (osOn ? '✅ Push Perangkat: <span style="color:#16a34a;">AKTIF</span>' : '🔕 Push Perangkat: <span style="color:#d97706;">BELUM AKTIF</span>') +
                    '</div>' +
                    '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
                        (!osOn
                            ? '<button type="button" onclick="window.aktifkanNotifikasiOSManual().then(function(){ window.renderIsiModalNotifGuru(); })" style="background:#0284c7; color:#fff; border:none; border-radius:999px; padding:5px 12px; font-size:11px; font-weight:800; cursor:pointer;">🔔 Izinkan Push</button>'
                            : '<button type="button" onclick="window.tesNotifikasiOSManual()" style="background:#0284c7; color:#fff; border:none; border-radius:999px; padding:5px 11px; font-size:11px; font-weight:800; cursor:pointer;">🧪 Tes Push</button>') +
                        '<button type="button" onclick="window.toggleSettingsPushNotifGuru()" style="background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; border-radius:999px; padding:5px 11px; font-size:11px; font-weight:800; cursor:pointer;">⚙️ Filter Push</button>' +
                    '</div>' +
                '</div>' +

                '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; padding-top:8px; border-top:1px dashed #e2e8f0;">' +
                    '<div style="font-size:11.5px; color:#334155;">' +
                        '<b>⏸️ Pembelajaran Tidak Efektif</b> (Libur / Pasca-Ujian)' +
                    '</div>' +
                    '<button type="button" onclick="window.togglePembelajaranTidakEfektif()" style="border:none; border-radius:999px; padding:5px 13px; font-size:11px; font-weight:800; cursor:pointer; background:' + (isNonEfektif ? '#f59e0b' : '#e2e8f0') + '; color:' + (isNonEfektif ? '#060608' : '#334155') + ';">' +
                        (isNonEfektif ? '⏸️ AKTIF (Klik untuk Matikan)' : 'OFF (Klik untuk Aktifkan)') +
                    '</button>' +
                '</div>' +
            '</div>';

        if (window._guruNotifState.showPushSettings) {
            let katOpts = [
                { k: 'rencana',  lbl: '1. Rencana Pembelajaran Hari Ini (06.30 & -15 mnt)' },
                { k: 'todo',     lbl: '2. To-Do List Harian Belum Selesai (Sore 15.00)' },
                { k: 'kalender', lbl: '3. Jadwal & Kalender Sekolah (H-1 16.00 & Hari-H 06.30)' },
                { k: 'remedial', lbl: '4. Remedial Siswa (Saat Jumlah Bertambah)' },
                { k: 'agenda',   lbl: '5. Agenda Mengajar Belum Diisi (Sore 15.00)' },
                { k: 'ekskul',   lbl: '7. Ekstrakurikuler (Rencana H-1/Hari-H & Absen/Ujian)' }
            ];
            topControlsHtml +=
                '<div style="background:#fffbeb; border:1.5px solid #fde047; border-radius:12px; padding:11px 13px; font-size:11.5px;">' +
                    '<div style="font-weight:800; color:#854d0e; margin-bottom:6px;">⚙️ Pilih Kategori yang Diizinkan Mengirim Push ke Perangkat:</div>' +
                    '<div style="display:flex; flex-direction:column; gap:5px;">' +
                        katOpts.map(function(o) {
                            let chk = (prefs[o.k] !== false) ? ' checked' : '';
                            return '<label style="display:flex; align-items:center; gap:7px; cursor:pointer; color:#334155; font-weight:600;">' +
                                '<input type="checkbox"' + chk + ' style="accent-color:#0284c7; width:15px; height:15px;" onchange="window.togglePrefKategoriPushGuru(\'' + o.k + '\', this.checked)">' +
                                '<span>' + gnEsc(o.lbl) + '</span>' +
                            '</label>';
                        }).join('') +
                    '</div>' +
                    '<div style="font-size:10.5px; color:#78350f; margin-top:6px;">*Kategori #6 (Pengingat Backup &amp; Arsip) khusus tampil di panel ini (tanpa push perangkat).</div>' +
                '</div>';
        }

        if (isNonEfektif) {
            body.innerHTML = topControlsHtml +
                '<div style="background:#fffbeb; border:2px dashed #f59e0b; border-radius:14px; padding:26px 18px; text-align:center; color:#78350f;">' +
                    '<div style="font-size:38px; margin-bottom:6px;">⏸️</div>' +
                    '<div style="font-size:15px; font-weight:800; color:#451a03;">Mode Pembelajaran Tidak Efektif Sedang Aktif</div>' +
                    '<p style="font-size:12px; margin:6px auto 14px auto; max-width:440px; line-height:1.5;">Seluruh pengingat notifikasi guru, push perangkat, dan pengingat aktif di Dashboard sementara dimatikan karena sekolah sedang libur atau ujian telah selesai.</p>' +
                    '<button type="button" onclick="window.togglePembelajaranTidakEfektif(false)" style="background:#16a34a; color:#ffffff; border:none; border-radius:999px; padding:9px 18px; font-size:12px; font-weight:800; cursor:pointer;">▶️ Aktifkan Kembali Pembelajaran</button>' +
                '</div>';
            return;
        }

        let items = window._guruNotifState.items || [];
        let remSum = window._guruNotifState.remedialSummary;

        if (items.length === 0) {
            body.innerHTML = topControlsHtml +
                '<div style="background:#ffffff; border:1.5px dashed #cbd5e1; border-radius:14px; padding:30px 18px; text-align:center; color:#64748b;">' +
                    '<div style="font-size:34px; margin-bottom:6px;">🎉</div>' +
                    '<div style="font-size:14px; font-weight:800; color:#0f172a;">Semua Tugas &amp; Jadwal Terkendali!</div>' +
                    '<div style="font-size:12px; margin-top:3px;">Tidak ada pengingat mendesak saat ini.</div>' +
                '</div>';
            return;
        }

        let cardsHtml = items.map(function(it) {
            if (it.isRemedialCard && remSum) {
                let isExp = Boolean(window._guruNotifState.remedialExpanded);
                let detailRowsHtml = '';
                if (isExp) {
                    detailRowsHtml =
                        '<div style="margin-top:10px; padding-top:10px; border-top:1.5px dashed #fecaca; display:flex; flex-direction:column; gap:7px;">' +
                            remSum.groups.map(function(g) {
                                let safeK = gnEsc(g.kelas).replace(/'/g, "\\'");
                                let safeU = gnEsc(g.ujian).replace(/'/g, "\\'");
                                return '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; background:#fff5f5; border:1px solid #fecaca; border-radius:9px; padding:8px 10px;">' +
                                    '<div style="min-width:0; flex:1;">' +
                                        '<div style="font-size:12px; font-weight:800; color:#0f172a;">🏫 ' + gnEsc(g.kelas) + ' — <span style="color:#b91c1c;">' + gnEsc(g.ujian) + '</span></div>' +
                                        '<div style="font-size:11px; color:#64748b; margin-top:1px;">KKM ' + g.kkm + ' • <b>' + g.count + ' siswa</b> belum tuntas</div>' +
                                    '</div>' +
                                    '<button type="button" onclick="event.stopPropagation(); window.bukaDetailRemedialDariNotifGuru(\'' + safeK + '\', \'' + safeU + '\')" style="background:#dc2626; color:#ffffff; border:none; border-radius:999px; padding:5px 11px; font-size:11px; font-weight:800; cursor:pointer; white-space:nowrap;">Buka Kelas ➔</button>' +
                                '</div>';
                            }).join('') +
                        '</div>';
                }

                return '<div onclick="window.toggleExpandRemedialNotifGuru()" style="background:#ffffff; border:1.5px solid #fca5a5; border-left:5px solid #dc2626; border-radius:12px; padding:12px 14px; cursor:pointer; box-shadow:0 3px 10px rgba(220,38,38,0.08);">' +
                    '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">' +
                        '<div style="flex:1; min-width:0;">' +
                            '<div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:4px;">' +
                                '<span style="background:#dc2626; color:#ffffff; font-size:10px; font-weight:800; padding:2px 8px; border-radius:999px;">🔥 REMEDIAL AKUMULATIF</span>' +
                                '<span style="font-size:11px; font-weight:700; color:#b91c1c;">' + remSum.totalKelas + ' Kelas • ' + remSum.totalUjian + ' Ujian</span>' +
                            '</div>' +
                            '<div style="font-size:13.5px; font-weight:800; color:#0f172a;">' + gnEsc(it.judul) + '</div>' +
                            '<div style="font-size:11.5px; color:#64748b; margin-top:2px;">' + (isExp ? 'Klik untuk menyembunyikan rincian ▲' : 'Klik kartu ini untuk melihat detail kelas, nama ujian, &amp; jumlah siswa ▼') + '</div>' +
                        '</div>' +
                        '<span style="background:#fee2e2; color:#b91c1c; font-weight:900; font-size:12px; padding:4px 10px; border-radius:999px; flex-shrink:0;">' + (isExp ? '▲' : '▼ ' + remSum.totalSiswa) + '</span>' +
                    '</div>' +
                    detailRowsHtml +
                '</div>';
            }

            return '<div style="background:#ffffff; border:1.5px solid #cdebe5; border-left:5px solid ' + (it.badgeCol || '#2370A1') + '; border-radius:12px; padding:12px 14px; box-shadow:0 2px 8px rgba(15,23,42,0.04);">' +
                '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">' +
                    '<div style="flex:1; min-width:200px;">' +
                        '<div style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">' +
                            '<span style="background:' + (it.badgeCol || '#2370A1') + '; color:#ffffff; font-size:10px; font-weight:800; padding:2px 8px; border-radius:999px;">' + it.ikon + ' ' + gnEsc(it.badge) + '</span>' +
                        '</div>' +
                        '<div style="font-size:13px; font-weight:800; color:#0f172a; line-height:1.35;">' + gnEsc(it.judul) + '</div>' +
                        '<div style="font-size:11.5px; color:#475569; margin-top:4px; line-height:1.45; white-space:pre-line;">' + gnEsc(it.detail) + '</div>' +
                    '</div>' +
                    (it.aksiFn
                        ? '<button type="button" onclick="' + gnEsc(it.aksiFn) + '" style="background:#0b3954; color:#ffffff; border:none; border-radius:999px; padding:6px 12px; font-size:11px; font-weight:800; cursor:pointer; white-space:nowrap; flex-shrink:0;">' + gnEsc(it.aksiLabel || 'Buka ➔') + '</button>'
                        : '') +
                '</div>' +
            '</div>';
        }).join('');

        body.innerHTML = topControlsHtml + cardsHtml;
    };

    // =========================================================================
    // 6. INISIALISASI & PEMANTAU BERKALA KHUSUS GURU/ADMIN
    // =========================================================================
    function initNotifikasiGuru() {
        if (!gnIsAdmin()) return;
        window.pastikanTombolNotifGuruTerpasang();
        window.muatStatusNonEfektifDariServer();

        if (typeof window.muatDataEkskulDariServer === 'function' && !window._ekskulServerLoaded) {
            window.muatDataEkskulDariServer(false, function() {
                window.segarkanNotifikasiGuru(true);
            });
        }

        setTimeout(function() {
            window.pastikanTombolNotifGuruTerpasang();
            window.segarkanNotifikasiGuru(true);
        }, 2500);

        setInterval(function() {
            if (!gnIsAdmin() || document.hidden) return;
            window.pastikanTombolNotifGuruTerpasang();
            window.segarkanNotifikasiGuru(true);
        }, 60000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initNotifikasiGuru);
    } else {
        initNotifikasiGuru();
    }
})();