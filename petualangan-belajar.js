/* =========================================================================
   MODUL PETUALANGAN BELAJAR (GAYA RUANGGURU — KARTU BERTINGKAT HINGGA TP)
   - Menghapus & menonaktifkan Content Block Kiri & Kanan HOME (1 kolom rapi)
   - Banner "🧭 Petualangan Belajar" ditempatkan di luar grid 3-kolom, tepat
     sejajar di atas Content Block utama pada halaman HOME
   - Alur kartu: Kelas -> Mapel -> Bab -> Sub Bab (dst.) -> Kartu TP
   - Tanpa tombol "Selesai Membaca" & tanpa bar "Peta" di halaman materi
   - Deteksi tuntas otomatis 100% oleh sistem:
     1) Akumulasi waktu berada di halaman >= (Jumlah Pages Materi × 20 detik)
     2) Meraih nilai minimal 80 dari semua kuis di dalam TP tersebut
     -> Centang hijau (✓) otomatis muncul di samping kartu TP
   ========================================================================= */

(function() {
    const PB_SECONDS_PER_PAGE = 20;  // Minimal 20 detik per lembar materi (page)
    const PB_MIN_QUIZ_SCORE = 80;    // Nilai minimal 80 dari semua kuis di dalam TP

    window.PB_STATE = {
        open: false,
        pathStack: [],
        searchQuery: '',
        progress: {},                // { [tpUid]: { readSeconds, requiredSeconds, pagesCount, readDone, hasQuiz, quizScore, quizDone, completed, updatedAt } }
        progressLoaded: false,
        lastUserKey: '',
        activeTpUid: '',
        tickTimer: null,
        saveTimers: {},
        unsavedSecCounter: 0
    };

    // =========================================================================
    // 1. UTILITAS & IDENTITAS PENGGUNA
    // =========================================================================
    function pbEsc(str) {
        return String(str === undefined || str === null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function pbEscJs(str) {
        return String(str === undefined || str === null ? '' : str)
            .replace(/\\/g, '\\\\')
            .replace(/'/g, "\\'");
    }

    function pbBersihJudul(teks) {
        return String(teks || '')
            .replace(/\uFE0F/g, '')
            .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ')
            .replace(/[▸▾▼▶◀◄►⌄⌃❯›»→➔➜➡➤]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function pbSanitasiKey(raw) {
        if (typeof window.ckSanitasiKey === 'function') return window.ckSanitasiKey(raw);
        let s = String(raw || '').trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '_');
        return s.replace(/^_+|_+$/g, '') || 'item';
    }

    function pbGetGuru() {
        return String(window.guruAktif || sessionStorage.getItem('guruTarget') || 'mahardika').trim().toLowerCase();
    }

    function pbGetUserKey() {
        let stat = sessionStorage.getItem('statusLogin') || 'tamu';
        let uname = String(sessionStorage.getItem('username') || '').trim().toLowerCase();
        if ((stat === 'siswa' || stat === 'admin') && uname) {
            return pbSanitasiKey(stat + '_' + uname);
        }
        return 'tamu_lokal';
    }

    function pbLocalStorageKey() {
        return 'pb_progress_' + pbGetGuru() + '_' + pbGetUserKey();
    }

    function pbApakahAdminEdit() {
        let isAdmin = (typeof window.isAdminSession === 'function')
            ? window.isAdminSession()
            : (sessionStorage.getItem('statusLogin') === 'admin');
        if (!isAdmin) return false;
        if (sessionStorage.getItem('previewMode') === 'true') return false;
        return document.body.classList.contains('mode-edit-aktif') || document.documentElement.classList.contains('force-edit-mode');
    }

    function pbApakahHalamanHome() {
        let slug = String((new URLSearchParams(window.location.search).get('bab')) || window.babAktif || 'home').trim().toLowerCase();
        return !slug || slug === 'home';
    }

    function pbApakahHalamanSistem() {
        let slug = String((new URLSearchParams(window.location.search).get('bab')) || window.babAktif || 'home').trim().toLowerCase();
        return !slug || slug === 'home' || slug === 'daftar-isi';
    }

    function pbBuatTpUid(slug, kode) {
        return pbSanitasiKey(slug || 'page') + '__' + pbSanitasiKey(kode || 'materi');
    }

    function pbFormatDurasi(detik) {
        let d = Math.max(0, Math.floor(Number(detik) || 0));
        if (d < 60) return d + ' dtk';
        let m = Math.floor(d / 60);
        let s = d % 60;
        return s > 0 ? (m + 'm ' + s + 'd') : (m + ' mnt');
    }

    function pbToast(msg, bg) {
        let old = document.getElementById('pb-toast-el');
        if (old) old.remove();
        let el = document.createElement('div');
        el.id = 'pb-toast-el';
        el.innerText = msg;
        el.style.cssText = 'position:fixed; top:18px; left:50%; transform:translateX(-50%); z-index:10002000; background:' + (bg || '#15803d') + '; color:#ffffff; padding:10px 20px; border-radius:999px; font-family:"Poppins",sans-serif; font-size:12.5px; font-weight:700; box-shadow:0 10px 28px rgba(0,0,0,0.28); border:1.5px solid rgba(255,255,255,0.28); text-align:center; max-width:92vw;';
        document.body.appendChild(el);
        setTimeout(function() { if (el.parentNode) el.remove(); }, 3000);
    }

    // =========================================================================
    // 2. PENYIMPANAN PROGRES (LOCALSTORAGE + FIREBASE CLOUD PER SISWA)
    // =========================================================================
    window.pbMuatProgres = function(onDone) {
        let curUKey = pbGetUserKey();
        if (window.PB_STATE.lastUserKey && window.PB_STATE.lastUserKey !== curUKey) {
            window.PB_STATE.progress = {};
            window.PB_STATE.progressLoaded = false;
        }
        window.PB_STATE.lastUserKey = curUKey;

        try {
            let raw = localStorage.getItem(pbLocalStorageKey());
            if (raw) {
                let parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    window.PB_STATE.progress = Object.assign({}, parsed, window.PB_STATE.progress);
                }
            }
        } catch (e) {}

        let userKey = pbGetUserKey();
        if (userKey === 'tamu_lokal' || typeof window.bacaDataRestFirebase !== 'function') {
            window.PB_STATE.progressLoaded = true;
            if (onDone) onDone();
            return;
        }

        let path = 'data_guru/' + pbGetGuru() + '/petualangan_progress/' + userKey;
        window.bacaDataRestFirebase(path, function(remote) {
            if (remote && typeof remote === 'object') {
                Object.keys(remote).forEach(function(k) {
                    let rItem = remote[k];
                    let lItem = window.PB_STATE.progress[k];
                    if (rItem && typeof rItem === 'object') {
                        if (!lItem || (Number(rItem.updatedAt) || 0) >= (Number(lItem.updatedAt) || 0)) {
                            window.PB_STATE.progress[k] = Object.assign({}, lItem || {}, rItem, {
                                readSeconds: Math.max(Number(rItem.readSeconds) || 0, Number(lItem && lItem.readSeconds) || 0),
                                quizScore: Math.max(Number(rItem.quizScore) || 0, Number(lItem && lItem.quizScore) || 0),
                                completed: Boolean(rItem.completed || (lItem && lItem.completed))
                            });
                        }
                    }
                });
                try {
                    localStorage.setItem(pbLocalStorageKey(), JSON.stringify(window.PB_STATE.progress));
                } catch (e) {}
            }
            window.PB_STATE.progressLoaded = true;
            window.pbPerbaruiRingkasanTombolHome();
            if (window.PB_STATE.open) window.pbRenderKontenOverlay();
            if (onDone) onDone();
        }, function() {
            window.PB_STATE.progressLoaded = true;
            if (onDone) onDone();
        }, { ttlMs: 90000 });
    };

    window.pbSimpanProgres = function(tpUid, immediateCloud) {
        try {
            localStorage.setItem(pbLocalStorageKey(), JSON.stringify(window.PB_STATE.progress));
        } catch (e) {}

        window.pbPerbaruiRingkasanTombolHome();

        let userKey = pbGetUserKey();
        if (userKey === 'tamu_lokal' || !tpUid) return;

        let item = window.PB_STATE.progress[tpUid] || null;
        let pathRel = 'petualangan_progress/' + userKey + '/' + tpUid;
        let pathFull = 'data_guru/' + pbGetGuru() + '/' + pathRel;

        let kirim = function() {
            if (typeof window.kirimNilaiUjianAmanKeDB === 'function') {
                window.kirimNilaiUjianAmanKeDB(pathRel, item, function() {}, function() {});
            } else if (typeof window.tulisDataRestFirebase === 'function') {
                window.tulisDataRestFirebase(pathFull, item, 'PUT');
            }
        };

        clearTimeout(window.PB_STATE.saveTimers[tpUid]);
        if (immediateCloud) {
            kirim();
        } else {
            window.PB_STATE.saveTimers[tpUid] = setTimeout(kirim, 800);
        }
    };

    window.pbApakahTpSelesai = function(tpUid) {
        let p = window.PB_STATE.progress && window.PB_STATE.progress[tpUid];
        return Boolean(p && p.completed);
    };

    // =========================================================================
    // 3. PEMBANGUN POHON KURIKULUM OTOMATIS (KELAS -> MAPEL -> BAB -> SUB -> TP)
    // =========================================================================
    function pbDeteksiMapelDefault() {
        if (window.DOC_ADMIN_STATE && window.DOC_ADMIN_STATE.umum && window.DOC_ADMIN_STATE.umum.mapel) {
            return String(window.DOC_ADMIN_STATE.umum.mapel).trim();
        }
        return 'Biologi';
    }

    function pbIkonUntukKelas(judul) {
        let u = String(judul || '').toUpperCase();
        if (/\b(XII|12)\b/.test(u)) return { ico: '🎓', grad: 'linear-gradient(135deg,#7c3aed,#4f46e5)', accent: '#7c3aed' };
        if (/\b(XI|11)\b/.test(u)) return { ico: '🧬', grad: 'linear-gradient(135deg,#0284c7,#0369a1)', accent: '#0284c7' };
        if (/\b(X|10)\b/.test(u)) return { ico: '🌱', grad: 'linear-gradient(135deg,#059669,#0d9488)', accent: '#059669' };
        if (/OLIMPIADE|OSN/.test(u)) return { ico: '🏆', grad: 'linear-gradient(135deg,#d97706,#ea580c)', accent: '#d97706' };
        if (/TKA|UTBK|SNBT/.test(u)) return { ico: '🎯', grad: 'linear-gradient(135deg,#db2777,#9333ea)', accent: '#db2777' };
        return { ico: '📘', grad: 'linear-gradient(135deg,#0b3954,#1e40af)', accent: '#0b3954' };
    }

    function pbHitungStatNode(node) {
        let total = 0;
        let done = 0;

        if (Array.isArray(node.tps)) {
            node.tps.forEach(function(tp) {
                total++;
                if (window.pbApakahTpSelesai(tp.uid)) done++;
            });
        }
        if (Array.isArray(node.children)) {
            node.children.forEach(function(ch) {
                let st = pbHitungStatNode(ch);
                total += st.total;
                done += st.done;
            });
        }
        let pct = total > 0 ? Math.round((done / total) * 100) : 0;
        return { total: total, done: done, pct: pct };
    }

    window.pbBangunPohonKurikulum = function() {
        let pages = Array.isArray(window.pagesData) ? window.pagesData : [];
        let isAdminEdit = pbApakahAdminEdit();
        let defaultMapel = pbDeteksiMapelDefault();

        let roots = [];
        let stack = [];
        let hiddenCutoff = null;

        for (let i = 0; i < pages.length; i++) {
            let p = pages[i];
            if (!p || !p.slug) continue;
            let lvl = Math.max(0, Math.min(9, Number(p.level) || 0));
            let slugLow = String(p.slug).trim().toLowerCase();

            if (hiddenCutoff !== null) {
                if (lvl > hiddenCutoff) continue;
                hiddenCutoff = null;
            }

            let isLocked = Boolean(p.isLockedHidden) || slugLow === 'hidden';
            let isHidden = Boolean(p.hidden) || isLocked;

            if (slugLow === 'home' || slugLow === 'daftar-isi') {
                if (lvl === 0) stack = [];
                continue;
            }
            if (isLocked || (!isAdminEdit && isHidden)) {
                hiddenCutoff = lvl;
                continue;
            }

            let node = {
                idx: i,
                title: pbBersihJudul(p.title || p.slug),
                slug: String(p.slug).trim(),
                pageKey: pbSanitasiKey(p.slug || p.title),
                level: lvl,
                hidden: isHidden,
                children: [],
                tps: []
            };

            while (stack.length > 0 && stack[stack.length - 1].level >= lvl) {
                stack.pop();
            }
            if (stack.length === 0) {
                roots.push(node);
            } else {
                stack[stack.length - 1].children.push(node);
            }
            stack.push(node);
        }

        function isiTpDariBab(babNode, kelasTitle, mapelTitle) {
            let peta = (typeof window.ckHitungPetaKodeBab === 'function')
                ? window.ckHitungPetaKodeBab(babNode.idx)
                : { byKey: {}, semuaItem: [] };

            let byKey = {};
            (peta.semuaItem || []).forEach(function(it) {
                if (!byKey[it.pageKey]) byKey[it.pageKey] = [];
                byKey[it.pageKey].push({
                    uid: pbBuatTpUid(it.slug, it.kode),
                    kode: it.kode,
                    teks: it.teks,
                    slug: it.slug,
                    pageKey: it.pageKey,
                    subTitle: it.subTitle,
                    babTitle: babNode.title,
                    mapelTitle: mapelTitle,
                    kelasTitle: kelasTitle,
                    isFallback: false
                });
            });

            function tempelKeCabang(nd, isBabRoot) {
                let daftarTp = byKey[nd.pageKey] || [];
                if (daftarTp.length > 0) {
                    nd.tps = daftarTp;
                } else if (nd.children.length === 0) {
                    nd.tps = [{
                        uid: pbBuatTpUid(nd.slug, 'materi'),
                        kode: isBabRoot ? 'Materi' : 'Sub',
                        teks: 'Pelajari materi & kerjakan kuis pada ' + nd.title,
                        slug: nd.slug,
                        pageKey: nd.pageKey,
                        subTitle: nd.title,
                        babTitle: babNode.title,
                        mapelTitle: mapelTitle,
                        kelasTitle: kelasTitle,
                        isFallback: true
                    }];
                } else {
                    nd.tps = [];
                }
                nd.children.forEach(function(ch) {
                    tempelKeCabang(ch, false);
                });
            }

            tempelKeCabang(babNode, true);
        }

        let kelasNodes = roots.map(function(rootNode) {
            let visual = pbIkonUntukKelas(rootNode.title);
            let kids = rootNode.children || [];

            let semuaAnakAdalahMapel = kids.length > 0 && kids.every(function(ch) {
                let tUp = ch.title.toUpperCase();
                return !/\bBAB\b/.test(tUp) && ch.children.length > 0 && /^(BIOLOGI|FISIKA|KIMIA|MATEMATIKA|IPA|IPS|BAHASA|ENGLISH|SCIENCE|EKONOMI|GEOGRAFI|SEJARAH|SOSIOLOGI|INFORMATIKA)/i.test(tUp);
            });

            let mapelList = [];
            if (semuaAnakAdalahMapel) {
                mapelList = kids.map(function(mNode) {
                    mNode.nodeKind = 'mapel';
                    mNode.kelasTitle = rootNode.title;
                    (mNode.children || []).forEach(function(babNode) {
                        babNode.nodeKind = 'bab';
                        isiTpDariBab(babNode, rootNode.title, mNode.title);
                    });
                    return mNode;
                });
            } else {
                let mapelJudul = /OLIMPIADE|TKA|UTBK|SNBT/i.test(rootNode.title)
                    ? rootNode.title
                    : defaultMapel;

                if (kids.length === 0) {
                    isiTpDariBab(rootNode, rootNode.title, mapelJudul);
                    mapelList = [{
                        idx: rootNode.idx,
                        nodeKind: 'mapel',
                        title: mapelJudul,
                        slug: rootNode.slug,
                        pageKey: rootNode.pageKey,
                        kelasTitle: rootNode.title,
                        children: [],
                        tps: rootNode.tps
                    }];
                } else {
                    kids.forEach(function(babNode) {
                        babNode.nodeKind = 'bab';
                        isiTpDariBab(babNode, rootNode.title, mapelJudul);
                    });
                    mapelList = [{
                        idx: rootNode.idx,
                        nodeKind: 'mapel',
                        title: mapelJudul,
                        slug: rootNode.slug,
                        pageKey: rootNode.pageKey,
                        kelasTitle: rootNode.title,
                        children: kids,
                        tps: []
                    }];
                }
            }

            return {
                idx: rootNode.idx,
                nodeKind: 'kelas',
                title: rootNode.title,
                slug: rootNode.slug,
                pageKey: rootNode.pageKey,
                visual: visual,
                children: mapelList,
                tps: []
            };
        });

        return kelasNodes;
    };

    // =========================================================================
    // 3B. DETEKSI KELAS AKUN SISWA & PEMISAHAN PROGRES WAJIB VS EKSPLORASI
    // =========================================================================
    function pbEkstrakTingkatKelas(rawStr) {
        let u = String(rawStr || '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
        if (!u) return '';
        if (/\b(XII|12)\b/.test(u) || /^XII(?=[A-Z0-9]|$)/.test(u)) return 'XII';
        if (/\b(XI|11)\b/.test(u) || /^XI(?=[A-Z0-9]|$)/.test(u)) return 'XI';
        if (/\b(X|10)\b/.test(u) || /^X(?=[A-Z0-9]|$)/.test(u)) return 'X';
        return '';
    }

    function pbAmbilKelasSiswaAktif() {
        let stat = sessionStorage.getItem('statusLogin') || '';
        if (stat !== 'siswa') return { isSiswa: false, rawKelas: '', tingkat: '' };

        let rawU = String(sessionStorage.getItem('username') || '').trim().toLowerCase();
        let cleanU = (typeof window.sanitasiKeyRekapFirebase === 'function')
            ? window.sanitasiKeyRekapFirebase(rawU).toLowerCase()
            : rawU;

        let cekSumber = function(obj) {
            if (!obj || typeof obj !== 'object') return '';
            let rec = obj[rawU] || obj[cleanU];
            if (!rec) {
                let k = Object.keys(obj).find(function(key) {
                    return key.toLowerCase() === rawU || key.toLowerCase() === cleanU;
                });
                if (k) rec = obj[k];
            }
            return (rec && rec.kelas) ? String(rec.kelas).trim() : '';
        };

        let rawKelas = cekSumber(window.akunSiswaData)
            || cekSumber(window.leaderboardSiswaData)
            || String(sessionStorage.getItem('kelasSiswa') || '').trim();

        if (!rawKelas && window.adminData && typeof window.adminData === 'object') {
            let recAkun = (window.akunSiswaData && (window.akunSiswaData[rawU] || window.akunSiswaData[cleanU])) || null;
            let namaCari = (recAkun && recAkun.namaLengkap) ? String(recAkun.namaLengkap).trim().toLowerCase() : '';
            if (namaCari) {
                Object.keys(window.adminData).some(function(klsName) {
                    let arr = window.adminData[klsName];
                    if (Array.isArray(arr) && arr.some(function(nm) { return String(nm || '').trim().toLowerCase() === namaCari; })) {
                        rawKelas = String(klsName).trim();
                        return true;
                    }
                    return false;
                });
            }
        }

        let cacheKlsKey = 'pb_kelas_cache_' + pbGetGuru() + '_' + (cleanU || rawU);
        if (rawKelas) {
            try { sessionStorage.setItem(cacheKlsKey, rawKelas); } catch (e) {}
        } else {
            try { rawKelas = sessionStorage.getItem(cacheKlsKey) || ''; } catch (e) {}
        }

        if (!rawKelas || /^umum$/i.test(rawKelas)) {
            return { isSiswa: true, rawKelas: rawKelas, tingkat: '' };
        }

        return {
            isSiswa: true,
            rawKelas: rawKelas,
            tingkat: pbEkstrakTingkatKelas(rawKelas)
        };
    }

    function pbApakahRootPengayaan(judul) {
        return /\b(OLIMPIADE|OSN|TKA|UTBK|SNBT|EKSKUL|EKSTRAKURIKULER)\b/i.test(String(judul || ''));
    }

    function pbAnalisisKewajibanKelas(tree) {
        let infoSiswa = pbAmbilKelasSiswaAktif();
        let allEntries = (tree || []).map(function(node, idx) {
            return { node: node, idx: idx };
        });

        let totalSemua = 0, doneSemua = 0;
        allEntries.forEach(function(it) {
            let st = pbHitungStatNode(it.node);
            totalSemua += st.total;
            doneSemua += st.done;
        });

        if (!infoSiswa.isSiswa || !infoSiswa.tingkat) {
            return {
                hasFilter: false,
                infoSiswa: infoSiswa,
                label: 'Semua Kelas',
                wajibEntries: allEntries,
                opsionalEntries: [],
                wajibSlugs: new Set(allEntries.map(function(it) { return it.node.slug; })),
                total: totalSemua,
                done: doneSemua,
                pct: totalSemua > 0 ? Math.round((doneSemua / totalSemua) * 100) : 0,
                extraDone: 0,
                extraTotal: 0
            };
        }

        let targetTingkat = infoSiswa.tingkat;
        let defaultMapel = pbDeteksiMapelDefault().toLowerCase();

        let cocokTingkat = allEntries.filter(function(it) {
            let t = it.node.title || '';
            if (pbApakahRootPengayaan(t)) return false;
            return pbEkstrakTingkatKelas(t) === targetTingkat;
        });

        let wajibEntries = cocokTingkat;
        if (cocokTingkat.length > 1) {
            let spesifikUtama = cocokTingkat.filter(function(it) {
                let bersih = String(it.node.title || '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
                let hanyaKelas = (bersih === ('KELAS ' + targetTingkat) || bersih === targetTingkat);
                let adaMapelUtama = defaultMapel && String(it.node.title || '').toLowerCase().indexOf(defaultMapel) !== -1;
                return hanyaKelas || adaMapelUtama;
            });
            if (spesifikUtama.length > 0) wajibEntries = spesifikUtama;
        }

        if (wajibEntries.length === 0) {
            return {
                hasFilter: false,
                infoSiswa: infoSiswa,
                label: 'Semua Kelas',
                wajibEntries: allEntries,
                opsionalEntries: [],
                wajibSlugs: new Set(allEntries.map(function(it) { return it.node.slug; })),
                total: totalSemua,
                done: doneSemua,
                pct: totalSemua > 0 ? Math.round((doneSemua / totalSemua) * 100) : 0,
                extraDone: 0,
                extraTotal: 0
            };
        }

        let wajibIdxSet = new Set(wajibEntries.map(function(it) { return it.idx; }));
        let opsionalEntries = allEntries.filter(function(it) { return !wajibIdxSet.has(it.idx); });

        let wajibTotal = 0, wajibDone = 0, extraTotal = 0, extraDone = 0;

        wajibEntries.forEach(function(it) {
            let kids = it.node.children || [];
            if (kids.length > 1 && defaultMapel) {
                let mapelUtama = kids.filter(function(m) {
                    return String(m.title || '').toLowerCase().indexOf(defaultMapel) !== -1;
                });
                if (mapelUtama.length > 0 && mapelUtama.length < kids.length) {
                    kids.forEach(function(m) {
                        let stM = pbHitungStatNode(m);
                        if (mapelUtama.indexOf(m) !== -1) {
                            wajibTotal += stM.total;
                            wajibDone += stM.done;
                        } else {
                            extraTotal += stM.total;
                            extraDone += stM.done;
                        }
                    });
                    return;
                }
            }
            let st = pbHitungStatNode(it.node);
            wajibTotal += st.total;
            wajibDone += st.done;
        });

        opsionalEntries.forEach(function(it) {
            let st = pbHitungStatNode(it.node);
            extraTotal += st.total;
            extraDone += st.done;
        });

        return {
            hasFilter: true,
            infoSiswa: infoSiswa,
            label: 'Kelas ' + targetTingkat,
            wajibEntries: wajibEntries,
            opsionalEntries: opsionalEntries,
            wajibSlugs: new Set(wajibEntries.map(function(it) { return it.node.slug; })),
            total: wajibTotal,
            done: wajibDone,
            pct: wajibTotal > 0 ? Math.round((wajibDone / wajibTotal) * 100) : 0,
            extraDone: extraDone,
            extraTotal: extraTotal
        };
    }

    // =========================================================================
    // 4. HAPUS KOLOM KIRI & KANAN HOME + PASANG BANNER DI ATAS BLOK UTAMA HOME
    // =========================================================================
    window.pbBersihkanKolomSampingHome = function() {
        window.homeLeftBlocksData = [];
        window.homeRightBlocksData = [];

        document.querySelectorAll('.home-side-column, #home-left-col, #home-right-col, .home-left-column, .home-right-column').forEach(function(col) {
            col.remove();
        });

        let layoutGrid = document.getElementById('home-three-col-layout');
        if (layoutGrid) {
            layoutGrid.classList.remove('is-home-active');
            layoutGrid.style.setProperty('display', 'flex', 'important');
            layoutGrid.style.setProperty('flex-direction', 'column', 'important');
            layoutGrid.style.setProperty('align-items', 'center', 'important');
            layoutGrid.style.setProperty('grid-template-columns', 'none', 'important');
            layoutGrid.style.setProperty('width', '100%', 'important');
            layoutGrid.style.setProperty('max-width', '100%', 'important');
        }
    };

    window.pbPasangTombolDiHome = function() {
        window.pbBersihkanKolomSampingHome();

        let editor = document.getElementById('main-editor-wrapper');
        let layoutGrid = document.getElementById('home-three-col-layout');
        let blocks = document.getElementById('blocks-container');
        if (!editor || !blocks) return;

        let existing = document.getElementById('petualangan-home-banner');
        let isHome = pbApakahHalamanHome();

        if (!isHome) {
            if (existing) existing.style.display = 'none';
            return;
        }

        // Tempatkan di LUAR #home-three-col-layout (tepat di atas #home-three-col-layout / #blocks-container)
        let parentTarget = layoutGrid ? layoutGrid.parentElement : blocks.parentElement;
        let anchorTarget = layoutGrid || blocks;
        if (!parentTarget) return;

        if (!existing) {
            existing = document.createElement('div');
            existing.id = 'petualangan-home-banner';
            existing.className = 'pb-home-banner';
            existing.innerHTML =
                '<button type="button" class="pb-home-cta" onclick="window.pbBukaPetualanganDiPosisiAktif()">' +
                    '<div class="pb-home-cta-left">' +
                        '<div class="pb-home-ico">🧭</div>' +
                        '<div class="pb-home-txt">' +
                            '<div class="pb-home-title">Petualangan Belajar <span class="pb-home-tag">BARU</span></div>' +
                            '<div class="pb-home-sub" id="pb-home-progress-sub">Pilih kartu Kelas ➔ Mapel ➔ Bab ➔ TP &amp; kumpulkan centang selesai!</div>' +
                        '</div>' +
                    '</div>' +
                    '<div class="pb-home-cta-right">' +
                        '<span class="pb-home-pill" id="pb-home-progress-pill">Mulai ➔</span>' +
                    '</div>' +
                '</button>';
            parentTarget.insertBefore(existing, anchorTarget);
        } else {
            if (existing.parentElement !== parentTarget || existing.nextSibling !== anchorTarget) {
                parentTarget.insertBefore(existing, anchorTarget);
            }
            existing.style.display = 'block';
        }

        window.pbPerbaruiRingkasanTombolHome();
    };

    window.pbPerbaruiRingkasanTombolHome = function() {
        let pill = document.getElementById('pb-home-progress-pill');
        let sub = document.getElementById('pb-home-progress-sub');
        if (!pill && !sub) return;

        let tree = window.pbBangunPohonKurikulum();
        let wajib = pbAnalisisKewajibanKelas(tree);
        let total = wajib.total;
        let done = wajib.done;
        let pct = wajib.pct;

        if (wajib.hasFilter) {
            if (total > 0 && done > 0) {
                if (pill) pill.innerText = '✅ ' + done + '/' + total + ' TP ' + wajib.label + ' (' + pct + '%)';
                if (sub) {
                    sub.innerText = 'Target wajib ' + wajib.label + ' — sudah ' + done + ' dari ' + total + ' TP selesai!'
                        + (wajib.extraDone > 0 ? (' (+' + wajib.extraDone + ' TP eksplorasi)') : '');
                }
            } else if (total > 0) {
                if (pill) pill.innerText = 'Mulai ' + wajib.label + ' (' + total + ' TP) ➔';
                if (sub) {
                    sub.innerText = 'Target wajib ' + wajib.label + ': selesaikan ' + total + ' TP!'
                        + (wajib.extraDone > 0 ? (' (Eksplorasi: ' + wajib.extraDone + ' TP selesai)') : ' Kelas & mapel lain tetap bebas dikerjakan.');
                }
            }
            return;
        }

        if (total > 0 && done > 0) {
            if (pill) pill.innerText = '✅ ' + done + '/' + total + ' TP (' + pct + '%)';
            if (sub) sub.innerText = 'Lanjutkan petualangan belajarmu — sudah ' + done + ' dari ' + total + ' TP selesai!';
        } else if (total > 0) {
            if (pill) pill.innerText = 'Mulai (' + total + ' TP) ➔';
            if (sub) sub.innerText = 'Pilih kartu Kelas ➔ Mapel ➔ Bab ➔ Sub Bab ➔ TP dan raih centang selesai!';
        }
    };

    // =========================================================================
    // 4B. SIMPAN POSISI TERAKHIR, AUTO-SYNC LOKASI, SIDEBAR & STRIP KEMBALI TP
    // =========================================================================
    function pbPathStorageKey() {
        return 'pb_last_path_' + pbGetGuru() + '_' + pbGetUserKey();
    }

    function pbActiveTpStorageKey() {
        return 'pb_active_tp_' + pbGetGuru() + '_' + pbGetUserKey();
    }

    function pbSimpanPathStack() {
        try {
            sessionStorage.setItem(pbPathStorageKey(), JSON.stringify(window.PB_STATE.pathStack || []));
        } catch (e) {}
    }

    function pbMuatPathStack() {
        try {
            let raw = sessionStorage.getItem(pbPathStorageKey());
            if (raw) {
                let arr = JSON.parse(raw);
                if (Array.isArray(arr)) return arr;
            }
        } catch (e) {}
        return [];
    }

    function pbSetActiveTpUid(uid) {
        window.PB_STATE.activeTpUid = uid || '';
        try {
            if (uid) sessionStorage.setItem(pbActiveTpStorageKey(), uid);
            else sessionStorage.removeItem(pbActiveTpStorageKey());
        } catch (e) {}
    }

    function pbGetActiveTpUid() {
        if (window.PB_STATE.activeTpUid) return window.PB_STATE.activeTpUid;
        try {
            let v = sessionStorage.getItem(pbActiveTpStorageKey()) || '';
            window.PB_STATE.activeTpUid = v;
            return v;
        } catch (e) { return ''; }
    }

    // Susun pathStack [Kelas -> Mapel -> Bab -> ... -> Halaman Aktif] secara otomatis
    window.pbBangunStackDariSlug = function(targetSlug) {
        let slugLow = String(targetSlug || '').trim().toLowerCase();
        if (!slugLow || slugLow === 'home' || slugLow === 'daftar-isi') return [];

        let tree = window.pbBangunPohonKurikulum();
        let bestPath = null;

        function dfs(nodes, trail) {
            for (let i = 0; i < (nodes || []).length; i++) {
                let n = nodes[i];
                let nextTrail = trail.concat([{
                    type: n.nodeKind || 'sub',
                    slug: n.slug,
                    title: n.title
                }]);

                let matchSelf = String(n.slug || '').trim().toLowerCase() === slugLow;
                let hasTpMatch = Array.isArray(n.tps) && n.tps.some(function(tp) {
                    return String(tp.slug || '').trim().toLowerCase() === slugLow;
                });

                if (Array.isArray(n.children) && n.children.length > 0) {
                    dfs(n.children, nextTrail);
                }
                if (!bestPath && (hasTpMatch || (matchSelf && n.nodeKind !== 'kelas'))) {
                    bestPath = nextTrail;
                }
            }
        }

        dfs(tree, []);
        return bestPath || [];
    };

    function pbAmbilUrutanTpSatuBab(slugNow) {
        let stack = window.pbBangunStackDariSlug(slugNow);
        if (stack.length < 3) {
            return pbAmbilDaftarTpHalamanSekarang();
        }
        let tree = window.pbBangunPohonKurikulum();
        let list = tree;
        let babNode = null;
        for (let i = 0; i < 3; i++) {
            let st = stack[i];
            let found = (list || []).find(function(n) { return n.slug === st.slug && n.title === st.title; })
                || (list || []).find(function(n) { return n.slug === st.slug; });
            if (!found) break;
            if (i === 2) babNode = found;
            list = found.children || [];
        }
        if (!babNode) return pbAmbilDaftarTpHalamanSekarang();
        let semua = [];
        pbKumpulkanSemuaTpDalamNode(babNode, semua);
        return semua;
    }

    window.pbBukaPetualanganDiPosisiAktif = function() {
        if (!pbApakahHalamanSistem()) {
            let slugNow = String((new URLSearchParams(window.location.search).get('bab')) || window.babAktif || '').trim();
            let autoStack = window.pbBangunStackDariSlug(slugNow);
            if (autoStack.length > 0) {
                window.PB_STATE.pathStack = autoStack;
                pbSimpanPathStack();
                window.pbBukaPetualangan(true);
                return;
            }
        }
        let saved = pbMuatPathStack();
        if (saved.length > 0) {
            window.PB_STATE.pathStack = saved;
            window.pbBukaPetualangan(true);
        } else {
            window.pbBukaPetualangan(false);
        }
    };

    window.pbNavigasiTpSebelah = function(arah) {
        let slugNow = String((new URLSearchParams(window.location.search).get('bab')) || window.babAktif || '').trim();
        let allTps = pbAmbilUrutanTpSatuBab(slugNow);
        if (!allTps || allTps.length === 0) return;

        let curUid = pbGetActiveTpUid();
        let curIdx = allTps.findIndex(function(tp) { return tp.uid === curUid; });
        if (curIdx === -1) {
            curIdx = allTps.findIndex(function(tp) { return String(tp.slug || '').toLowerCase() === slugNow.toLowerCase(); });
        }
        if (curIdx === -1) curIdx = 0;

        let nextIdx = curIdx + arah;
        if (nextIdx < 0 || nextIdx >= allTps.length) return;
        let target = allTps[nextIdx];

        pbSetActiveTpUid(target.uid);
        let nextStack = window.pbBangunStackDariSlug(target.slug);
        if (nextStack.length > 0) {
            window.PB_STATE.pathStack = nextStack;
            pbSimpanPathStack();
        }

        if (String(window.babAktif || '').toLowerCase() !== String(target.slug || '').toLowerCase()) {
            if (typeof window.navigasiHalaman === 'function') {
                window.navigasiHalaman(null, target.slug);
            }
        } else {
            window.pbPasangStripKembaliMateri();
        }

        if (!target.isFallback && target.kode && typeof window.a4GulirKeBlokKodeTP === 'function') {
            setTimeout(function() {
                window.a4GulirKeBlokKodeTP(target.kode);
            }, 350);
        }
    };

    window.pbPasangStripKembaliMateri = function() {
        let editor = document.getElementById('main-editor-wrapper');
        if (!editor) return;

        let strip = document.getElementById('pb-study-strip');
        if (pbApakahHalamanSistem()) {
            if (strip) strip.style.display = 'none';
            return;
        }

        let slugNow = String((new URLSearchParams(window.location.search).get('bab')) || window.babAktif || '').trim();
        let allTps = pbAmbilUrutanTpSatuBab(slugNow);
        let curUid = pbGetActiveTpUid();
        let curIdx = allTps.findIndex(function(tp) { return tp.uid === curUid; });
        if (curIdx === -1) {
            curIdx = allTps.findIndex(function(tp) { return String(tp.slug || '').toLowerCase() === slugNow.toLowerCase(); });
        }

        let curTp = (curIdx >= 0 && allTps[curIdx]) ? allTps[curIdx] : null;
        let isDone = curTp ? window.pbApakahTpSelesai(curTp.uid) : false;
        let hasPrev = curIdx > 0;
        let hasNext = curIdx >= 0 && curIdx < allTps.length - 1;

        let labelInfo = curTp
            ? ('<span class="pb-strip-code' + (isDone ? ' is-done' : '') + '">' + (isDone ? '✓ ' : '') + pbEsc(curTp.kode) + '</span>' +
               '<span class="pb-strip-txt">' + pbEsc(curTp.teks || curTp.subTitle) + '</span>')
            : '<span class="pb-strip-txt">Mode Materi Pembelajaran</span>';

        if (!strip) {
            strip = document.createElement('div');
            strip.id = 'pb-study-strip';
            strip.className = 'pb-study-strip';
            editor.insertBefore(strip, editor.firstChild);
        } else if (strip.parentElement !== editor || strip !== editor.firstChild) {
            editor.insertBefore(strip, editor.firstChild);
        }

        let sig = slugNow + '|' + (curTp ? curTp.uid : '') + '|' + (isDone ? '1' : '0') + '|' + hasPrev + '|' + hasNext;
        if (strip.getAttribute('data-sig') !== sig) {
            strip.setAttribute('data-sig', sig);
            strip.innerHTML =
                '<div class="pb-strip-left">' +
                    '<button type="button" class="pb-strip-back" onclick="window.pbBukaPetualanganDiPosisiAktif()">← 🧭 Kartu TP</button>' +
                    labelInfo +
                '</div>' +
                '<div class="pb-strip-nav">' +
                    '<button type="button" class="pb-strip-step" ' + (!hasPrev ? 'disabled' : '') + ' onclick="window.pbNavigasiTpSebelah(-1)" title="TP Sebelumnya">◀ Prev</button>' +
                    '<button type="button" class="pb-strip-step is-next" ' + (!hasNext ? 'disabled' : '') + ' onclick="window.pbNavigasiTpSebelah(1)" title="TP Berikutnya">Next ▶</button>' +
                '</div>';
        }
        strip.style.display = 'flex';
    };

    window.pbPasangMenuSidebar = function() {
        let navUl = document.getElementById('dynamic-navbar');
        if (!navUl || document.getElementById('pb-sidebar-nav-item')) return;

        let li = document.createElement('li');
        li.id = 'pb-sidebar-nav-item';
        li.className = 'drawer-static-item is-petualangan';
        li.innerHTML =
            '<a href="javascript:void(0)" onclick="event.preventDefault(); if(typeof window.toggleMainSidebarNav===\'function\') window.toggleMainSidebarNav(false); window.pbBukaPetualanganDiPosisiAktif();">' +
                '<span>🧭 PETUALANGAN</span>' +
            '</a>';
        navUl.insertBefore(li, navUl.firstChild);
    };

    // =========================================================================
    // 5. OVERLAY PETUALANGAN BELAJAR (KARTU INTERAKTIF GAYA RUANGGURU)
    // =========================================================================
    window.pbBukaPetualangan = function(keepStack) {
        window.pbPasangCSS();

        let ov = document.getElementById('petualangan-belajar-overlay');
        if (!ov) {
            ov = document.createElement('div');
            ov.id = 'petualangan-belajar-overlay';
            ov.className = 'pb-overlay';
            document.body.appendChild(ov);
        }

        if (!keepStack) {
            window.PB_STATE.pathStack = [];
            window.PB_STATE.searchQuery = '';
        }

        window.PB_STATE.open = true;
        ov.style.display = 'flex';
        document.body.classList.add('pb-overlay-open');

        if (typeof window.ckSinkronDariFirebase === 'function' && (!window.CK_STATE || !window.CK_STATE.firebaseLoaded)) {
            window.ckSinkronDariFirebase(function() {
                if (window.PB_STATE.open) window.pbRenderKontenOverlay();
            });
        }
        if (!window.PB_STATE.progressLoaded || window.PB_STATE.lastUserKey !== pbGetUserKey()) {
            window.pbMuatProgres();
        }

        window.pbRenderKontenOverlay();
    };

    window.pbTutupPetualangan = function() {
        window.PB_STATE.open = false;
        let ov = document.getElementById('petualangan-belajar-overlay');
        if (ov) ov.style.display = 'none';
        document.body.classList.remove('pb-overlay-open');
        window.pbPerbaruiRingkasanTombolHome();
    };

    window.pbPilihNodeByPath = function(stepType, indexInCurrent) {
        let tree = window.pbBangunPohonKurikulum();
        let currentNode = pbAmbilNodeAktifDariStack(tree);
        let list = currentNode ? (currentNode.children || []) : tree;
        let target = list[indexInCurrent];
        if (!target) return;

        window.PB_STATE.searchQuery = '';
        window.PB_STATE.pathStack.push({
            type: stepType || target.nodeKind || 'sub',
            slug: target.slug,
            title: target.title
        });
        pbSimpanPathStack();
        window.pbRenderKontenOverlay();
        let scroller = document.querySelector('#petualangan-belajar-overlay .pb-stage-body');
        if (scroller) scroller.scrollTop = 0;
    };

    window.pbLompatBreadcrumb = function(depth) {
        window.PB_STATE.searchQuery = '';
        if (depth < 0) {
            window.PB_STATE.pathStack = [];
        } else {
            window.PB_STATE.pathStack = window.PB_STATE.pathStack.slice(0, depth + 1);
        }
        pbSimpanPathStack();
        window.pbRenderKontenOverlay();
    };

    window.pbCariKartu = function(val) {
        window.PB_STATE.searchQuery = String(val || '');
        window.pbRenderGridSaja();
    };

    function pbAmbilNodeAktifDariStack(tree) {
        let stack = window.PB_STATE.pathStack || [];
        if (stack.length === 0) return null;

        let list = tree;
        let cur = null;
        for (let i = 0; i < stack.length; i++) {
            let st = stack[i];
            let found = (list || []).find(function(n) {
                return n.slug === st.slug && n.title === st.title;
            }) || (list || []).find(function(n) {
                return n.slug === st.slug;
            });
            if (!found) break;
            cur = found;
            list = found.children || [];
        }
        return cur;
    }

    function pbKumpulkanSemuaTpDalamNode(node, acc) {
        if (!node) return acc;
        if (Array.isArray(node.tps)) {
            node.tps.forEach(function(tp) { acc.push(tp); });
        }
        if (Array.isArray(node.children)) {
            node.children.forEach(function(ch) { pbKumpulkanSemuaTpDalamNode(ch, acc); });
        }
        return acc;
    }

    window.pbRenderKontenOverlay = function() {
        let ov = document.getElementById('petualangan-belajar-overlay');
        if (!ov) return;

        let tree = window.pbBangunPohonKurikulum();
        let wajib = pbAnalisisKewajibanKelas(tree);
        let activeNode = pbAmbilNodeAktifDariStack(tree);
        let depth = window.PB_STATE.pathStack.length;

        let rootStep = window.PB_STATE.pathStack[0] || null;
        let sedangDiLuarWajib = Boolean(
            wajib.hasFilter &&
            depth >= 1 &&
            rootStep &&
            !wajib.wajibSlugs.has(rootStep.slug)
        );

        let statAktif = { total: 0, done: 0, pct: 0 };
        let labelProgres = 'Progres Tuntas';
        let catatanEkstra = '';

        if (activeNode) {
            statAktif = pbHitungStatNode(activeNode);
            if (sedangDiLuarWajib) {
                labelProgres = '✨ Eksplorasi (Di Luar Target Wajib)';
            } else if (wajib.hasFilter) {
                labelProgres = '🎯 Progres Wajib (' + wajib.label + ')';
            }
        } else if (wajib.hasFilter) {
            statAktif = { total: wajib.total, done: wajib.done, pct: wajib.pct };
            labelProgres = '🎯 Progres Wajib (' + wajib.label + ')';
            if (wajib.extraDone > 0) {
                catatanEkstra = '<div class="pb-stat-extra">✨ Eksplorasi kelas/mapel lain: +' + wajib.extraDone + ' TP selesai (di luar target wajib)</div>';
            }
        } else {
            statAktif = { total: wajib.total, done: wajib.done, pct: wajib.pct };
        }

        let judulTahap = wajib.hasFilter ? ('Petualangan Belajar ' + wajib.label) : 'Pilih Kelas Belajarmu';
        let subTahap = wajib.hasFilter
            ? ('Target wajibmu adalah ' + wajib.total + ' TP di ' + wajib.label + '. Kartu kelas & mapel lain tetap tersedia sebagai eksplorasi tambahan.')
            : 'Mulai dari pilih kelas, lanjut ke mapel, bab, sub bab, hingga kartu TP terkecil.';
        if (depth === 1) {
            judulTahap = 'Pilih Mata Pelajaran';
            subTahap = 'Pilih mata pelajaran di ' + (activeNode ? activeNode.title : '') + ' untuk membuka daftar Bab.';
        } else if (depth === 2) {
            judulTahap = 'Pilih Bab Materi';
            subTahap = 'Pilih Bab yang ingin kamu kuasai. Selesaikan semua TP di dalamnya untuk 100% tuntas!';
        } else if (depth >= 3) {
            let punyaAnak = activeNode && activeNode.children && activeNode.children.length > 0;
            let punyaTp = activeNode && activeNode.tps && activeNode.tps.length > 0;
            if (punyaTp && !punyaAnak) {
                judulTahap = 'Kartu Tujuan Pembelajaran (TP)';
                subTahap = 'Pelajari materi (min. 20 dtk/halaman) & raih nilai kuis minimal 80 untuk mendapat centang otomatis ✅.';
            } else if (punyaAnak && !punyaTp) {
                judulTahap = 'Pilih Sub Bab';
                subTahap = 'Pilih topik sub bab di bawah ' + (activeNode ? activeNode.title : '') + '.';
            } else {
                judulTahap = activeNode ? activeNode.title : 'Daftar Materi & TP';
                subTahap = 'Pilih kartu TP untuk langsung belajar atau buka sub topik di bawahnya.';
            }
        }

        let bcHtml = '<button type="button" class="pb-bc-btn' + (depth === 0 ? ' is-cur' : '') + '" onclick="window.pbLompatBreadcrumb(-1)">🧭 Semua Kelas</button>';
        window.PB_STATE.pathStack.forEach(function(step, i) {
            let isLast = (i === depth - 1);
            bcHtml += '<span class="pb-bc-sep">›</span>' +
                '<button type="button" class="pb-bc-btn' + (isLast ? ' is-cur' : '') + '" onclick="window.pbLompatBreadcrumb(' + i + ')">' + pbEsc(step.title) + '</button>';
        });

        let userInfo = sessionStorage.getItem('statusLogin') === 'siswa'
            ? ('👤 ' + pbEsc(sessionStorage.getItem('username') || 'Siswa') + (wajib.infoSiswa.rawKelas ? (' • ' + pbEsc(wajib.infoSiswa.rawKelas)) : ''))
            : (sessionStorage.getItem('statusLogin') === 'admin' ? '👨‍🏫 Mode Guru' : '👤 Mode Tamu (Progres lokal)');

        ov.innerHTML =
            '<div class="pb-shell">' +
                '<div class="pb-topbar">' +
                    '<div class="pb-topbar-left">' +
                        (depth > 0
                            ? '<button type="button" class="pb-back-btn" onclick="window.pbLompatBreadcrumb(' + (depth - 2) + ')">← Kembali</button>'
                            : '<span class="pb-brand-badge">🧭 Petualangan Belajar</span>') +
                        '<div class="pb-bc-trail">' + bcHtml + '</div>' +
                    '</div>' +
                    '<div class="pb-topbar-right">' +
                        '<span class="pb-user-chip">' + userInfo + '</span>' +
                        '<button type="button" class="pb-close-btn" onclick="window.pbTutupPetualangan()">✕ Tutup</button>' +
                    '</div>' +
                '</div>' +

                '<div class="pb-hero">' +
                    '<div class="pb-hero-info">' +
                        '<h2 class="pb-hero-title">' + pbEsc(judulTahap) + '</h2>' +
                        '<p class="pb-hero-sub">' + pbEsc(subTahap) + '</p>' +
                    '</div>' +
                    '<div class="pb-hero-right">' +
                        '<div class="pb-stat-card' + (sedangDiLuarWajib ? ' is-optional' : '') + '">' +
                            '<div class="pb-stat-row">' +
                                '<span>' + pbEsc(labelProgres) + '</span>' +
                                '<strong>' + statAktif.done + ' / ' + statAktif.total + ' TP (' + statAktif.pct + '%)</strong>' +
                            '</div>' +
                            '<div class="pb-prog-track"><div class="pb-prog-fill" style="width:' + statAktif.pct + '%;"></div></div>' +
                            catatanEkstra +
                        '</div>' +
                        '<input type="search" id="pb-search-input" class="pb-search-inp" value="' + pbEsc(window.PB_STATE.searchQuery) + '" placeholder="🔍 Cari bab, sub bab, atau kode TP (mis. 4.1)..." oninput="window.pbCariKartu(this.value)">' +
                    '</div>' +
                '</div>' +

                '<div class="pb-stage-body" id="pb-stage-body"></div>' +
            '</div>';

        window.pbRenderGridSaja();
    };

    window.pbRenderGridSaja = function() {
        let body = document.getElementById('pb-stage-body');
        if (!body) return;

        let tree = window.pbBangunPohonKurikulum();
        let activeNode = pbAmbilNodeAktifDariStack(tree);
        let depth = window.PB_STATE.pathStack.length;
        let q = String(window.PB_STATE.searchQuery || '').trim().toLowerCase();

        if (q) {
            let scopeTps = [];
            if (activeNode) pbKumpulkanSemuaTpDalamNode(activeNode, scopeTps);
            else tree.forEach(function(k) { pbKumpulkanSemuaTpDalamNode(k, scopeTps); });

            let tokens = q.split(/\s+/).filter(Boolean);
            let hasil = scopeTps.filter(function(tp) {
                let hay = (tp.kode + ' ' + tp.teks + ' ' + tp.subTitle + ' ' + tp.babTitle + ' ' + tp.kelasTitle).toLowerCase();
                return tokens.every(function(tok) { return hay.indexOf(tok) !== -1; });
            }).slice(0, 60);

            if (hasil.length === 0) {
                body.innerHTML = '<div class="pb-empty">🔍 Tidak ditemukan kartu materi atau TP dengan kata kunci "<b>' + pbEsc(q) + '</b>".</div>';
                return;
            }

            body.innerHTML =
                '<div class="pb-section-hdr">🔍 Hasil Pencarian (' + hasil.length + ' Kartu TP)</div>' +
                '<div class="pb-tp-list">' + hasil.map(function(tp) { return pbBangunKartuTP(tp, true); }).join('') + '</div>';
            return;
        }

        if (depth === 0) {
            if (tree.length === 0) {
                body.innerHTML = '<div class="pb-empty">⏳ Memuat struktur Kelas &amp; Materi dari Pages...</div>';
                return;
            }

            let wajib = pbAnalisisKewajibanKelas(tree);
            let bangunKartuKelas = function(entry, statusBadge) {
                let kNode = entry.node;
                let idx = entry.idx;
                let st = pbHitungStatNode(kNode);
                let jmlMapel = kNode.children.length;
                let jmlBab = kNode.children.reduce(function(sum, m) { return sum + (m.children ? m.children.length : 0); }, 0);
                let isDone = (st.total > 0 && st.done === st.total);
                let isOpsional = (statusBadge === 'opsional');

                let badgeHtml = '';
                if (statusBadge === 'wajib') {
                    badgeHtml = '<span class="pb-scope-pill is-wajib">🎯 Wajib</span>';
                } else if (isOpsional) {
                    badgeHtml = '<span class="pb-scope-pill is-opsional">✨ Eksplorasi</span>';
                }

                return '<button type="button" class="pb-card pb-card-kelas' + (isDone ? ' is-complete' : '') + (statusBadge === 'wajib' ? ' is-wajib-card' : '') + (isOpsional ? ' is-opsional-card' : '') + '" onclick="window.pbPilihNodeByPath(\'kelas\', ' + idx + ')">' +
                    '<div class="pb-card-banner" style="background:' + kNode.visual.grad + ';">' +
                        '<span class="pb-card-ico">' + kNode.visual.ico + '</span>' +
                        '<div class="pb-banner-ribbons">' +
                            badgeHtml +
                            (isDone ? '<span class="pb-done-ribbon">✅ Tuntas</span>' : '<span class="pb-pct-ribbon">' + st.pct + '%</span>') +
                        '</div>' +
                    '</div>' +
                    '<div class="pb-card-body">' +
                        '<div class="pb-card-title">' + pbEsc(kNode.title) + '</div>' +
                        '<div class="pb-card-meta">' + jmlMapel + ' Mapel • ' + jmlBab + ' Bab • ' + st.total + ' TP</div>' +
                        '<div class="pb-prog-track is-sm"><div class="pb-prog-fill" style="width:' + st.pct + '%; background:' + kNode.visual.accent + ';"></div></div>' +
                        '<div class="pb-card-foot">' +
                            '<span>' + st.done + '/' + st.total + ' TP selesai</span>' +
                            '<span class="pb-card-go">Pilih ➔</span>' +
                        '</div>' +
                    '</div>' +
                '</button>';
            };

            if (wajib.hasFilter) {
                let htmlKelas =
                    '<div class="pb-section-hdr">' +
                        '<span>🎯 Kewajiban Belajarmu — ' + pbEsc(wajib.label) + ' (' + wajib.done + '/' + wajib.total + ' TP • ' + wajib.pct + '%)</span>' +
                    '</div>' +
                    '<div class="pb-grid pb-grid-kelas">' +
                        wajib.wajibEntries.map(function(e) { return bangunKartuKelas(e, 'wajib'); }).join('') +
                    '</div>';

                if (wajib.opsionalEntries.length > 0) {
                    htmlKelas +=
                        '<div class="pb-section-hdr" style="margin-top:24px;">' +
                            '<span>✨ Kelas &amp; Mapel Lain (Opsional — Di Luar Target Wajib)</span>' +
                            (wajib.extraDone > 0 ? '<span class="pb-pct-badge">Eksplorasi: ' + wajib.extraDone + ' TP selesai</span>' : '') +
                        '</div>' +
                        '<div class="pb-grid pb-grid-kelas">' +
                            wajib.opsionalEntries.map(function(e) { return bangunKartuKelas(e, 'opsional'); }).join('') +
                        '</div>';
                }

                body.innerHTML = htmlKelas;
                return;
            }

            let cards = wajib.wajibEntries.map(function(e) { return bangunKartuKelas(e, ''); }).join('');
            body.innerHTML = '<div class="pb-grid pb-grid-kelas">' + cards + '</div>';
            return;
        }

        if (!activeNode) {
            window.PB_STATE.pathStack = [];
            window.pbRenderKontenOverlay();
            return;
        }

        let htmlOut = '';

        if (depth === 1) {
            let mapels = activeNode.children || [];
            let mCards = mapels.map(function(mNode, idx) {
                let st = pbHitungStatNode(mNode);
                let jmlBab = (mNode.children || []).length;
                let isDone = (st.total > 0 && st.done === st.total);
                return '<button type="button" class="pb-card pb-card-mapel' + (isDone ? ' is-complete' : '') + '" onclick="window.pbPilihNodeByPath(\'mapel\', ' + idx + ')">' +
                    '<div class="pb-mapel-top">' +
                        '<div class="pb-mapel-ico">🧬</div>' +
                        '<div class="pb-mapel-head">' +
                            '<div class="pb-card-title">' + pbEsc(mNode.title) + '</div>' +
                            '<div class="pb-card-meta">' + pbEsc(activeNode.title) + ' • ' + jmlBab + ' Bab • ' + st.total + ' TP</div>' +
                        '</div>' +
                        (isDone ? '<span class="pb-check-circle is-done">✓</span>' : '<span class="pb-pct-badge">' + st.pct + '%</span>') +
                    '</div>' +
                    '<div class="pb-prog-track is-sm"><div class="pb-prog-fill" style="width:' + st.pct + '%;"></div></div>' +
                    '<div class="pb-card-foot">' +
                        '<span>' + st.done + ' dari ' + st.total + ' TP selesai</span>' +
                        '<span class="pb-card-go">Buka Bab ➔</span>' +
                    '</div>' +
                '</button>';
            }).join('');

            body.innerHTML = '<div class="pb-grid pb-grid-mapel">' + mCards + '</div>';
            return;
        }

        let tpsHere = activeNode.tps || [];
        let childrenHere = activeNode.children || [];

        if (tpsHere.length > 0) {
            let doneHere = tpsHere.filter(function(tp) { return window.pbApakahTpSelesai(tp.uid); }).length;
            htmlOut +=
                '<div class="pb-section-hdr">' +
                    '<span>🎯 Tujuan Pembelajaran (TP) — ' + doneHere + '/' + tpsHere.length + ' Selesai</span>' +
                    '<button type="button" class="pb-open-page-mini" onclick="window.pbBukaHalamanLangsung(\'' + pbEscJs(activeNode.slug) + '\')">📖 Buka Halaman Penuh</button>' +
                '</div>' +
                '<div class="pb-tp-list">' +
                    tpsHere.map(function(tp) { return pbBangunKartuTP(tp, false); }).join('') +
                '</div>';
        }

        if (childrenHere.length > 0) {
            let isBabList = (depth === 2);
            let sectionLabel = isBabList
                ? ('📚 Daftar Bab (' + childrenHere.length + ' Bab)')
                : ('📂 Sub Topik / Sub Bab (' + childrenHere.length + ')');

            let childCards = childrenHere.map(function(ch, idx) {
                let st = pbHitungStatNode(ch);
                let isDone = (st.total > 0 && st.done === st.total);
                let subCount = (ch.children || []).length;
                let metaTxt = isBabList
                    ? ((subCount > 0 ? subCount + ' Sub Bab • ' : '') + st.total + ' TP')
                    : ((subCount > 0 ? subCount + ' Sub Topik • ' : '') + st.total + ' TP');

                return '<button type="button" class="pb-card pb-card-bab' + (isDone ? ' is-complete' : '') + '" onclick="window.pbPilihNodeByPath(\'' + (isBabList ? 'bab' : 'sub') + '\', ' + idx + ')">' +
                    '<div class="pb-bab-row">' +
                        '<div class="pb-bab-num' + (isDone ? ' is-done' : '') + '">' + (isDone ? '✓' : (idx + 1)) + '</div>' +
                        '<div class="pb-bab-info">' +
                            '<div class="pb-card-title">' + pbEsc(ch.title) + (ch.hidden ? ' <span class="pb-lock-pill">🔒</span>' : '') + '</div>' +
                            '<div class="pb-card-meta">' + metaTxt + ' • <b>' + st.done + '/' + st.total + ' selesai</b></div>' +
                            '<div class="pb-prog-track is-xs"><div class="pb-prog-fill" style="width:' + st.pct + '%;"></div></div>' +
                        '</div>' +
                        '<div class="pb-bab-right">' +
                            (isDone
                                ? '<span class="pb-done-chip">✅ Selesai</span>'
                                : '<span class="pb-pct-badge">' + st.pct + '%</span>') +
                            '<span class="pb-chevron">›</span>' +
                        '</div>' +
                    '</div>' +
                '</button>';
            }).join('');

            htmlOut +=
                '<div class="pb-section-hdr" style="' + (tpsHere.length > 0 ? 'margin-top:20px;' : '') + '">' + sectionLabel + '</div>' +
                '<div class="pb-grid ' + (isBabList ? 'pb-grid-bab' : 'pb-grid-sub') + '">' + childCards + '</div>';
        }

        if (!htmlOut) {
            htmlOut = '<div class="pb-empty">Belum ada sub bab atau poin TP pada bagian ini.</div>';
        }

        body.innerHTML = htmlOut;
    };

    function pbBangunKartuTP(tp, showPath) {
        let prog = window.PB_STATE.progress[tp.uid] || {};
        let isDone = Boolean(prog.completed);
        let readSec = Math.floor(Number(prog.readSeconds) || 0);
        let reqSec = Math.floor(Number(prog.requiredSeconds) || PB_SECONDS_PER_PAGE);
        let readDone = Boolean(prog.readDone) || (readSec >= reqSec && reqSec > 0 && readSec > 0);
        let hasQuiz = prog.hasQuiz === true;
        let bestQuiz = Math.round(Number(prog.quizScore) || 0);
        let quizDone = Boolean(prog.quizDone);
        let isAdmin = sessionStorage.getItem('statusLogin') === 'admin';

        let safePayload = pbEsc(JSON.stringify({
            tpUid: tp.uid,
            kode: tp.kode,
            slug: tp.slug,
            isFallback: Boolean(tp.isFallback)
        }));

        let statusPills = '';
        if (isDone) {
            statusPills = '<span class="pb-tp-chip is-done">✅ Selesai Dipelajari</span>' +
                (hasQuiz ? '<span class="pb-tp-chip is-ok">🏆 Nilai Kuis: ' + bestQuiz + '</span>' : '');
        } else {
            let lblBaca = readDone
                ? '✓ Baca Tuntas'
                : (readSec > 0 ? ('⏱️ Baca ' + pbFormatDurasi(readSec) + ' / ' + pbFormatDurasi(reqSec)) : '📖 Belum Dibaca');
            let lblKuis = hasQuiz
                ? (quizDone ? ('✓ Kuis ' + bestQuiz) : ('🧩 Kuis ' + bestQuiz + ' (Min. ' + PB_MIN_QUIZ_SCORE + ')'))
                : '🧩 Kuis Min. ' + PB_MIN_QUIZ_SCORE;
            statusPills =
                '<span class="pb-tp-chip' + (readDone ? ' is-ok' : '') + '">' + lblBaca + '</span>' +
                '<span class="pb-tp-chip' + (quizDone ? ' is-ok' : '') + '">' + lblKuis + '</span>';
        }

        return '<div class="pb-tp-card' + (isDone ? ' is-complete' : '') + '" data-tp-payload="' + safePayload + '" onclick="window.pbBukaKartuTP(this)">' +
            '<div class="pb-tp-code-box' + (isDone ? ' is-done' : '') + '">' + pbEsc(tp.kode) + '</div>' +
            '<div class="pb-tp-main">' +
                (showPath ? '<div class="pb-tp-path">' + pbEsc(tp.kelasTitle + ' › ' + tp.babTitle + ' › ' + tp.subTitle) + '</div>' : '') +
                '<div class="pb-tp-text">' + pbEsc(tp.teks) + '</div>' +
                '<div class="pb-tp-chips">' + statusPills + '</div>' +
            '</div>' +
            '<div class="pb-tp-right">' +
                (isDone
                    ? '<div class="pb-check-circle is-done" title="TP sudah selesai dipelajari">✓</div>'
                    : '<div class="pb-start-pill">Belajar ➔</div>') +
                (isAdmin
                    ? '<button type="button" class="pb-admin-toggle-chk" title="Toggle Centang (Preview Guru)" onclick="event.stopPropagation(); window.pbToggleCentangManual(\'' + pbEscJs(tp.uid) + '\')">' + (isDone ? '↺' : '✓') + '</button>'
                    : '') +
            '</div>' +
        '</div>';
    }

    window.pbToggleCentangManual = function(tpUid) {
        let cur = window.pbApakahTpSelesai(tpUid);
        let prev = window.PB_STATE.progress[tpUid] || {};
        window.PB_STATE.progress[tpUid] = Object.assign({}, prev, {
            readDone: !cur,
            quizDone: !cur,
            quizScore: !cur ? 100 : 0,
            completed: !cur,
            updatedAt: Date.now()
        });
        window.pbSimpanProgres(tpUid, true);
        window.pbRenderKontenOverlay();
    };

    window.pbBukaHalamanLangsung = function(slug) {
        if (!slug) return;
        window.pbTutupPetualangan();
        if (typeof window.navigasiHalaman === 'function') {
            window.navigasiHalaman(null, slug);
        }
    };

    window.pbBukaKartuTP = function(cardEl) {
        if (!cardEl) return;
        let payload = null;
        try {
            payload = JSON.parse(cardEl.getAttribute('data-tp-payload') || '{}');
        } catch (e) { return; }
        if (!payload || !payload.slug) return;

        pbSetActiveTpUid(payload.tpUid);
        pbSimpanPathStack();
        window.pbTutupPetualangan();

        if (window.babAktif !== payload.slug && typeof window.navigasiHalaman === 'function') {
            window.navigasiHalaman(null, payload.slug);
        } else {
            window.pbPasangStripKembaliMateri();
        }

        if (!payload.isFallback && payload.kode && typeof window.a4GulirKeBlokKodeTP === 'function') {
            setTimeout(function() {
                window.a4GulirKeBlokKodeTP(payload.kode);
            }, 420);
        }
    };

    // =========================================================================
    // 6. PELACAK OTOMATIS DI LATAR BELAKANG (TANPA TOMBOL SELESAI / BAR PETA)
    //    Syarat Tuntas TP:
    //    - Akumulasi waktu di halaman >= (Jumlah Pages Materi × 20 detik)
    //    - Nilai kuis minimal 80 dari semua kuis di dalam TP tersebut
    // =========================================================================
    function pbAmbilDaftarTpHalamanSekarang() {
        let slugNow = String((new URLSearchParams(window.location.search).get('bab')) || window.babAktif || '').trim();
        if (!slugNow || slugNow.toLowerCase() === 'home' || slugNow.toLowerCase() === 'daftar-isi') return [];

        let list = [];
        if (typeof window.ckAmbilDaftarTPHalamanAktif === 'function') {
            let info = typeof window.ckDeteksiStrukturHalamanAktif === 'function' ? window.ckDeteksiStrukturHalamanAktif() : null;
            let raw = window.ckAmbilDaftarTPHalamanAktif() || [];
            if (info && info.tipe === 'subbab') {
                list = raw.map(function(it) {
                    return {
                        uid: pbBuatTpUid(it.slug || slugNow, it.kode),
                        kode: it.kode,
                        teks: it.teks,
                        slug: it.slug || slugNow,
                        subTitle: it.subTitle || info.title,
                        isFallback: false
                    };
                });
            } else if (info && info.tipe === 'bab' && (!info.subList || info.subList.length === 0)) {
                list = raw.map(function(it) {
                    return {
                        uid: pbBuatTpUid(it.slug || slugNow, it.kode),
                        kode: it.kode,
                        teks: it.teks,
                        slug: it.slug || slugNow,
                        subTitle: info.title,
                        isFallback: false
                    };
                });
            }
        }

        if (list.length === 0) {
            let pages = Array.isArray(window.pagesData) ? window.pagesData : [];
            let pObj = pages.find(function(p) { return p && String(p.slug || '').toLowerCase() === slugNow.toLowerCase(); });
            list.push({
                uid: pbBuatTpUid(slugNow, 'materi'),
                kode: 'Materi',
                teks: pObj ? pbBersihJudul(pObj.title) : slugNow,
                slug: slugNow,
                subTitle: pObj ? pbBersihJudul(pObj.title) : slugNow,
                isFallback: true
            });
        }
        return list;
    }

    function pbKlasifikasiBlokUntukTP(tpItem) {
        let wrappers = Array.from(document.querySelectorAll('#blocks-container > .block-wrapper'));
        let blocksData = Array.isArray(window.contentBlocksData) ? window.contentBlocksData : [];
        let targetKode = (!tpItem.isFallback && tpItem.kode) ? String(tpItem.kode).trim() : '';

        let matched = [];
        if (targetKode) {
            wrappers.forEach(function(w, idx) {
                let dKode = (w.getAttribute('data-tp-kode') || (blocksData[idx] && blocksData[idx].tpKode) || '').trim();
                if (dKode === targetKode) matched.push({ w: w, idx: idx });
            });
        }

        let scope = matched.length > 0
            ? matched
            : wrappers.map(function(w, idx) { return { w: w, idx: idx }; });

        let materiEls = [];
        let quizEls = [];
        scope.forEach(function(entry) {
            let bData = blocksData[entry.idx];
            let isQuiz = Boolean(entry.w.querySelector('.quiz-container')) || Boolean(bData && bData.type === 'quiz');
            if (isQuiz) quizEls.push(entry);
            else materiEls.push(entry);
        });

        return {
            hasSpecificTag: matched.length > 0,
            materiEls: materiEls,
            quizEls: quizEls
        };
    }

    function pbEvaluasiSemuaKuisDiScope(quizEntries) {
        if (!Array.isArray(quizEntries) || quizEntries.length === 0) {
            return { hasQuiz: false, totalQuestions: 0, answered: 0, correct: 0, score: 100, allAnswered: true };
        }

        let totalQuestions = 0;
        let answered = 0;
        let correct = 0;
        let blocksData = Array.isArray(window.contentBlocksData) ? window.contentBlocksData : [];

        quizEntries.forEach(function(entry) {
            let w = entry.w;
            let bData = blocksData[entry.idx];
            let dataQCount = (bData && Array.isArray(bData.questions)) ? bData.questions.length : 0;

            let cards = Array.from(w.querySelectorAll('.quiz-question-card'));
            if (cards.length > 0) {
                totalQuestions += cards.length;
                cards.forEach(function(card) {
                    if (!card.classList.contains('answered')) return;
                    answered++;

                    let inpText = card.querySelector('.short-answer-box input[type="text"]');
                    let textArea = card.querySelector('.short-answer-box textarea');
                    let hasWrong = Boolean(card.querySelector('.selected-wrong'));
                    let hasNeutral = Boolean(card.querySelector('.selected-neutral'));
                    let correctEls = card.querySelectorAll('.selected-correct');

                    if (inpText) {
                        let bg = String(inpText.style.background || '').toLowerCase();
                        let isHijau = bg.indexOf('d4edda') !== -1 || bg.indexOf('212, 237, 218') !== -1;
                        if (isHijau) correct++;
                    } else if (textArea) {
                        if (String(textArea.value || '').trim().length > 0) correct++;
                    } else if (correctEls.length > 0 && !hasWrong && !hasNeutral) {
                        let chks = card.querySelectorAll('input[type="checkbox"]');
                        if (chks.length > 0) {
                            let semuaBenarDicentang = true;
                            correctEls.forEach(function(lbl) {
                                let cb = lbl.querySelector('input[type="checkbox"]');
                                if (cb && !cb.checked) semuaBenarDicentang = false;
                            });
                            if (semuaBenarDicentang) correct++;
                        } else {
                            correct++;
                        }
                    }
                });
                return;
            }

            let kaState = (window.KA_STATE && window.KA_STATE.sessions && window.KA_STATE.sessions[entry.idx])
                || (window._kaSessions && window._kaSessions[entry.idx])
                || null;
            if (kaState && Array.isArray(kaState.results)) {
                let qTot = Math.max(dataQCount, kaState.results.length);
                totalQuestions += qTot;
                kaState.results.forEach(function(r) {
                    if (r !== null && r !== undefined) {
                        answered++;
                        if (r === true || (typeof r === 'object' && r.correct)) correct++;
                    }
                });
                return;
            }

            let okDots = w.querySelectorAll('.ka-step-dot.is-ok, .ka-dot.is-ok, .ka-dot-ok, [data-ka-status="correct"]').length;
            let errDots = w.querySelectorAll('.ka-step-dot.is-err, .ka-dot.is-err, .ka-dot-err, [data-ka-status="wrong"]').length;
            let allDots = w.querySelectorAll('.ka-step-dot, .ka-dot, [data-ka-status]').length;
            let qCount = Math.max(dataQCount, allDots);

            if (qCount > 0) {
                totalQuestions += qCount;
                answered += (okDots + errDots);
                correct += okDots;
            }
        });

        let hasQuiz = totalQuestions > 0;
        let allAnswered = hasQuiz ? (answered >= totalQuestions) : true;
        let score = hasQuiz ? Math.round((correct / totalQuestions) * 100) : 100;

        return {
            hasQuiz: hasQuiz,
            totalQuestions: totalQuestions,
            answered: answered,
            correct: correct,
            score: score,
            allAnswered: allAnswered
        };
    }

    function pbTickPelacakOtomatis() {
        if (document.hidden || document.visibilityState === 'hidden') return;
        if (window.PB_STATE.open || pbApakahHalamanSistem() || pbApakahAdminEdit()) return;
        if (window.isStrictUjianActive || document.body.classList.contains('strict-mode-active')) return;
        if (window.isLoadingRoom) return;

        let container = document.getElementById('blocks-container');
        if (!container || container.children.length === 0) return;

        let tpList = pbAmbilDaftarTpHalamanSekarang();
        if (tpList.length === 0) return;

        window.PB_STATE.unsavedSecCounter++;
        let shouldFlushPeriodic = (window.PB_STATE.unsavedSecCounter % 5 === 0);

        tpList.forEach(function(tp) {
            let scope = pbKlasifikasiBlokUntukTP(tp);
            let jumlahPages = Math.max(1, scope.materiEls.length);
            let requiredSeconds = jumlahPages * PB_SECONDS_PER_PAGE;
            let quizEval = pbEvaluasiSemuaKuisDiScope(scope.quizEls);

            let prev = window.PB_STATE.progress[tp.uid] || {
                readSeconds: 0,
                requiredSeconds: requiredSeconds,
                readDone: false,
                hasQuiz: quizEval.hasQuiz,
                quizScore: 0,
                quizDone: false,
                completed: false,
                updatedAt: 0
            };

            let tambahDetik = 1;
            if (scope.hasSpecificTag && tpList.length > 1) {
                let anyVisible = scope.materiEls.concat(scope.quizEls).some(function(entry) {
                    let r = entry.w.getBoundingClientRect();
                    return r.bottom > 40 && r.top < (window.innerHeight - 40);
                });
                if (!anyVisible) tambahDetik = 0;
            }

            let newReadSeconds = (Number(prev.readSeconds) || 0) + tambahDetik;
            let newReadDone = Boolean(prev.readDone) || (newReadSeconds >= requiredSeconds);

            let bestQuizScore = Math.max(Number(prev.quizScore) || 0, quizEval.hasQuiz ? quizEval.score : 0);
            let newQuizDone = quizEval.hasQuiz
                ? (Boolean(prev.quizDone) || (quizEval.allAnswered && quizEval.score >= PB_MIN_QUIZ_SCORE))
                : true;

            let wasCompleted = Boolean(prev.completed);
            let nowCompleted = Boolean(wasCompleted || (newReadDone && newQuizDone));

            let changedImportant = (
                nowCompleted !== wasCompleted ||
                newReadDone !== Boolean(prev.readDone) ||
                newQuizDone !== Boolean(prev.quizDone) ||
                bestQuizScore !== (Number(prev.quizScore) || 0) ||
                requiredSeconds !== (Number(prev.requiredSeconds) || 0)
            );

            window.PB_STATE.progress[tp.uid] = {
                readSeconds: newReadSeconds,
                requiredSeconds: requiredSeconds,
                pagesCount: jumlahPages,
                readDone: newReadDone,
                hasQuiz: quizEval.hasQuiz,
                quizScore: bestQuizScore,
                quizDone: newQuizDone,
                completed: nowCompleted,
                updatedAt: Date.now()
            };

            if (changedImportant) {
                window.pbSimpanProgres(tp.uid, nowCompleted);
                window.pbPasangStripKembaliMateri();
                if (!wasCompleted && nowCompleted) {
                    let lbl = tp.isFallback ? tp.subTitle : ('TP ' + tp.kode);
                    // pbToast('🎉 ' + lbl + ' Selesai! (Baca tuntas' + (quizEval.hasQuiz ? ' & Kuis ' + bestQuizScore : '') + ')', '#15803d');
                    if (sessionStorage.getItem('statusLogin') === 'siswa' && typeof window.catatRiwayatAktivitasSiswa === 'function') {
                        try {
                            window.catatRiwayatAktivitasSiswa('materi', 'Petualangan ' + lbl, tp.teks || 'Selesai dipelajari');
                        } catch (e) {}
                    }
                }
            } else if (shouldFlushPeriodic && tambahDetik > 0) {
                window.pbSimpanProgres(tp.uid, false);
            }
        });
    }

    function pbFlushSemuaProgresAktif() {
        if (pbApakahHalamanSistem() || pbApakahAdminEdit()) return;
        let tpList = pbAmbilDaftarTpHalamanSekarang();
        tpList.forEach(function(tp) {
            if (window.PB_STATE.progress[tp.uid]) {
                window.pbSimpanProgres(tp.uid, true);
            }
        });
    }

    // =========================================================================
    // 7. CSS SPESIFISITAS TINGGI (HAPUS 3-KOLOM HOME + GAYA KARTU RUANGGURU)
    // =========================================================================
    window.pbPasangCSS = function() {
        let old = document.getElementById('css-petualangan-belajar');
        if (old) old.remove();
        let st = document.createElement('style');
        st.id = 'css-petualangan-belajar';
        st.textContent =
            /* Hapus total Content Block Kiri & Kanan HOME -> 1 Kolom Tengah Rapi */
            'body #main-editor-wrapper .home-side-column,' +
            'body #main-editor-wrapper #home-left-col,' +
            'body #main-editor-wrapper #home-right-col,' +
            'body #main-editor-wrapper .home-left-column,' +
            'body #main-editor-wrapper .home-right-column {' +
                'display: none !important;' +
            '}' +
            'body #main-editor-wrapper #home-three-col-layout,' +
            'body #main-editor-wrapper #home-three-col-layout.is-home-active {' +
                'display: flex !important; flex-direction: column !important; align-items: center !important;' +
                'grid-template-columns: none !important; width: 100% !important; max-width: 100% !important; gap: 0 !important;' +
            '}' +

            /* Banner Tombol Petualangan Belajar di Atas Content Block Utama HOME */
            '.pb-home-banner { width: 100%; max-width: 820px; margin: 10px auto 14px auto; padding: 0 8px; box-sizing: border-box; font-family: "Poppins", "Quicksand", sans-serif; }' +
            'body.drawing-mode-active .pb-home-banner, body.strict-mode-active .pb-home-banner, body.a4-present-mode-active .pb-home-banner { display: none !important; }' +
            '.pb-home-cta {' +
                'width: 100%; border: none; border-radius: 16px; padding: 14px 18px; cursor: pointer;' +
                'background: linear-gradient(135deg, #0b3954 0%, #0284c7 58%, #0ea5e9 100%);' +
                'color: #ffffff; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;' +
                'box-shadow: 0 10px 26px rgba(2, 132, 199, 0.28); text-align: left; transition: transform 0.16s ease, box-shadow 0.16s ease;' +
            '}' +
            '.pb-home-cta:hover { transform: translateY(-2px); box-shadow: 0 14px 30px rgba(2, 132, 199, 0.36); }' +
            '.pb-home-cta-left { display: flex; align-items: center; gap: 13px; flex: 1; min-width: 220px; }' +
            '.pb-home-ico { width: 46px; height: 46px; border-radius: 13px; background: rgba(255,255,255,0.18); display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0; box-shadow: inset 0 1px 0 rgba(255,255,255,0.28); }' +
            '.pb-home-txt { min-width: 0; }' +
            '.pb-home-title { font-size: 16px; font-weight: 800; letter-spacing: -0.2px; display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }' +
            '.pb-home-tag { background: #facc15; color: #0b3954; font-size: 10px; font-weight: 900; padding: 2px 7px; border-radius: 999px; letter-spacing: 0.4px; }' +
            '.pb-home-sub { font-size: 12px; color: #e0f2fe; margin-top: 2px; line-height: 1.35; }' +
            '.pb-home-cta-right { flex-shrink: 0; }' +
            '.pb-home-pill { display: inline-flex; align-items: center; gap: 5px; background: #ffffff; color: #0b3954; padding: 8px 16px; border-radius: 999px; font-size: 12.5px; font-weight: 800; box-shadow: 0 4px 12px rgba(0,0,0,0.16); white-space: nowrap; }' +

            /* Overlay Fullscreen Petualangan Belajar */
            'body.pb-overlay-open { overflow: hidden !important; }' +
            '.pb-overlay { position: fixed; inset: 0; z-index: 10001200; background: #f1f5f9; display: none; flex-direction: column; font-family: "Poppins", "Quicksand", sans-serif; }' +
            '.pb-shell { width: 100%; height: 100%; display: flex; flex-direction: column; overflow: hidden; }' +
            '.pb-topbar { background: #0b3954; color: #ffffff; padding: 10px 18px; display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; flex-shrink: 0; box-shadow: 0 4px 14px rgba(15,23,42,0.18); }' +
            '.pb-topbar-left { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; flex-wrap: wrap; }' +
            '.pb-topbar-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }' +
            '.pb-brand-badge { background: rgba(56,189,248,0.2); border: 1px solid rgba(125,211,252,0.45); color: #e0f2fe; padding: 5px 12px; border-radius: 999px; font-size: 12px; font-weight: 800; white-space: nowrap; }' +
            '.pb-back-btn { background: rgba(255,255,255,0.15); color: #ffffff; border: 1px solid rgba(255,255,255,0.28); border-radius: 999px; padding: 5px 13px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; white-space: nowrap; }' +
            '.pb-back-btn:hover { background: #38bdf8; color: #0b3954; border-color: #38bdf8; }' +
            '.pb-bc-trail { display: flex; align-items: center; gap: 4px; overflow-x: auto; max-width: 100%; scrollbar-width: none; }' +
            '.pb-bc-btn { background: transparent; border: none; color: #bae6fd; font-family: inherit; font-size: 12px; font-weight: 600; cursor: pointer; padding: 3px 7px; border-radius: 6px; white-space: nowrap; }' +
            '.pb-bc-btn:hover { background: rgba(255,255,255,0.14); color: #ffffff; }' +
            '.pb-bc-btn.is-cur { color: #fde047; font-weight: 800; }' +
            '.pb-bc-sep { color: rgba(255,255,255,0.45); font-size: 12px; }' +
            '.pb-user-chip { font-size: 11.5px; font-weight: 700; color: #cbd5e1; background: rgba(255,255,255,0.1); padding: 5px 11px; border-radius: 999px; white-space: nowrap; }' +
            '.pb-close-btn { background: #dc2626; color: #ffffff; border: none; border-radius: 999px; padding: 6px 14px; font-family: inherit; font-size: 12px; font-weight: 800; cursor: pointer; }' +
            '.pb-close-btn:hover { background: #b91c1c; }' +

            '.pb-hero { background: linear-gradient(135deg, #ffffff 0%, #eff6ff 100%); border-bottom: 1px solid #cbd5e1; padding: 16px 24px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; flex-shrink: 0; }' +
            '.pb-hero-info { flex: 1; min-width: 240px; }' +
            '.pb-hero-title { margin: 0; font-size: 20px; font-weight: 800; color: #0b3954; }' +
            '.pb-hero-sub { margin: 3px 0 0 0; font-size: 12.5px; color: #475569; }' +
            '.pb-hero-right { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }' +
            '.pb-stat-card { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 8px 14px; min-width: 220px; box-shadow: 0 2px 8px rgba(15,23,42,0.05); }' +
            '.pb-stat-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; font-size: 11.5px; color: #475569; margin-bottom: 5px; }' +
            '.pb-stat-row strong { color: #15803d; }' +
            '.pb-prog-track { width: 100%; height: 8px; border-radius: 999px; background: #e2e8f0; overflow: hidden; }' +
            '.pb-prog-track.is-sm { height: 7px; margin: 8px 0; }' +
            '.pb-prog-track.is-xs { height: 6px; margin-top: 6px; }' +
            '.pb-prog-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #16a34a, #22c55e); transition: width 0.25s ease; }' +
            '.pb-search-inp { width: 280px; max-width: 100%; padding: 9px 14px; border: 1.5px solid #cbd5e1; border-radius: 999px; font-family: inherit; font-size: 12.5px; background: #ffffff; color: #0f172a; outline: none; box-sizing: border-box; }' +
            '.pb-search-inp:focus { border-color: #0284c7; box-shadow: 0 0 0 3px rgba(2,132,199,0.16); }' +

            '.pb-stage-body { flex: 1; overflow-y: auto; padding: 20px 24px 44px 24px; max-width: 1120px; width: 100%; margin: 0 auto; box-sizing: border-box; }' +
            '.pb-section-hdr { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 14px; font-weight: 800; color: #0b3954; margin: 0 0 12px 0; }' +
            '.pb-open-page-mini { background: #e0f2fe; color: #0369a1; border: 1px solid #7dd3fc; border-radius: 999px; padding: 5px 12px; font-family: inherit; font-size: 11.5px; font-weight: 700; cursor: pointer; }' +
            '.pb-open-page-mini:hover { background: #0284c7; color: #ffffff; border-color: #0284c7; }' +

            '.pb-grid { display: grid; gap: 14px; }' +
            '.pb-grid-kelas { grid-template-columns: repeat(auto-fill, minmax(245px, 1fr)); }' +
            '.pb-grid-mapel { grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); }' +
            '.pb-grid-bab, .pb-grid-sub { grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); }' +

            '.pb-card { width: 100%; text-align: left; background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 15px; overflow: hidden; cursor: pointer; font-family: inherit; padding: 0; box-shadow: 0 4px 14px rgba(15,23,42,0.06); transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease; }' +
            '.pb-card:hover { transform: translateY(-3px); border-color: #38bdf8; box-shadow: 0 12px 26px rgba(2,132,199,0.16); }' +
            '.pb-card.is-complete { border-color: #86efac; background: #f0fdf4; }' +
            '.pb-card-banner { height: 86px; padding: 14px 16px; display: flex; align-items: flex-start; justify-content: space-between; position: relative; }' +
            '.pb-card-ico { font-size: 36px; line-height: 1; filter: drop-shadow(0 3px 6px rgba(0,0,0,0.2)); }' +
            '.pb-pct-ribbon, .pb-done-ribbon { background: rgba(255,255,255,0.22); backdrop-filter: blur(4px); color: #ffffff; font-size: 11.5px; font-weight: 800; padding: 4px 10px; border-radius: 999px; }' +
            '.pb-done-ribbon { background: #16a34a; }' +
            '.pb-card-body { padding: 14px 16px; }' +
            '.pb-card-title { font-size: 14.5px; font-weight: 800; color: #0f172a; line-height: 1.35; word-break: break-word; }' +
            '.pb-card-meta { font-size: 11.5px; color: #64748b; margin-top: 3px; }' +
            '.pb-card-foot { display: flex; justify-content: space-between; align-items: center; font-size: 11.5px; font-weight: 700; color: #475569; margin-top: 6px; }' +
            '.pb-card-go { color: #0284c7; font-weight: 800; }' +

            '.pb-card-mapel { padding: 16px; }' +
            '.pb-mapel-top { display: flex; align-items: center; gap: 12px; }' +
            '.pb-mapel-ico { width: 48px; height: 48px; border-radius: 13px; background: #e0f2fe; display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0; }' +
            '.pb-mapel-head { flex: 1; min-width: 0; }' +

            '.pb-card-bab { padding: 14px 15px; }' +
            '.pb-bab-row { display: flex; align-items: center; gap: 12px; }' +
            '.pb-bab-num { width: 34px; height: 34px; border-radius: 10px; background: #0b3954; color: #fde047; font-size: 13px; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }' +
            '.pb-bab-num.is-done { background: #16a34a; color: #ffffff; font-size: 16px; }' +
            '.pb-bab-info { flex: 1; min-width: 0; }' +
            '.pb-bab-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }' +
            '.pb-pct-badge { background: #e0f2fe; color: #0369a1; font-size: 11px; font-weight: 800; padding: 3px 9px; border-radius: 999px; }' +
            '.pb-done-chip { background: #dcfce7; color: #15803d; font-size: 11px; font-weight: 800; padding: 3px 9px; border-radius: 999px; border: 1px solid #86efac; }' +
            '.pb-chevron { font-size: 20px; color: #94a3b8; font-weight: 700; }' +
            '.pb-lock-pill { font-size: 11px; }' +

            '.pb-tp-list { display: flex; flex-direction: column; gap: 10px; }' +
            '.pb-tp-card { display: flex; align-items: center; gap: 13px; background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 13px; padding: 13px 15px; cursor: pointer; box-shadow: 0 3px 10px rgba(15,23,42,0.05); transition: transform 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease; }' +
            '.pb-tp-card:hover { transform: translateY(-2px); border-color: #0284c7; box-shadow: 0 8px 20px rgba(2,132,199,0.14); }' +
            '.pb-tp-card.is-complete { background: #f0fdf4; border-color: #4ade80; }' +
            '.pb-tp-code-box { min-width: 48px; padding: 6px 10px; border-radius: 10px; background: #e0f2fe; color: #0369a1; font-size: 13px; font-weight: 900; text-align: center; flex-shrink: 0; }' +
            '.pb-tp-code-box.is-done { background: #16a34a; color: #ffffff; }' +
            '.pb-tp-main { flex: 1; min-width: 0; }' +
            '.pb-tp-path { font-size: 10.5px; font-weight: 700; color: #0284c7; margin-bottom: 2px; }' +
            '.pb-tp-text { font-size: 13.5px; font-weight: 700; color: #0f172a; line-height: 1.45; }' +
            '.pb-tp-chips { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 6px; }' +
            '.pb-tp-chip { font-size: 10.5px; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }' +
            '.pb-tp-chip.is-ok { background: #e0f2fe; color: #0369a1; border-color: #7dd3fc; }' +
            '.pb-tp-chip.is-done { background: #dcfce7; color: #15803d; border-color: #86efac; }' +
            '.pb-tp-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }' +
            '.pb-check-circle { width: 34px; height: 34px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 900; flex-shrink: 0; }' +
            '.pb-check-circle.is-done { background: #16a34a; color: #ffffff; box-shadow: 0 4px 12px rgba(22,163,74,0.35); }' +
            '.pb-start-pill { background: #0284c7; color: #ffffff; padding: 6px 13px; border-radius: 999px; font-size: 11.5px; font-weight: 800; white-space: nowrap; }' +
            '.pb-admin-toggle-chk { width: 28px; height: 28px; border-radius: 8px; border: 1px solid #cbd5e1; background: #ffffff; color: #334155; font-size: 12px; font-weight: 800; cursor: pointer; }' +
            '.pb-admin-toggle-chk:hover { background: #0b3954; color: #ffffff; }' +
            '.pb-empty { text-align: center; padding: 40px 18px; color: #64748b; background: #ffffff; border: 1px dashed #cbd5e1; border-radius: 14px; font-size: 13.5px; font-weight: 600; }' +

            '.pb-stat-extra { font-size: 10.5px; font-weight: 700; color: #0369a1; margin-top: 5px; }' +
            '.pb-stat-card.is-optional { border-color: #c4b5fd; background: #faf5ff; }' +
            '.pb-banner-ribbons { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; justify-content: flex-end; }' +
            '.pb-scope-pill { font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: 999px; white-space: nowrap; }' +
            '.pb-scope-pill.is-wajib { background: #facc15; color: #0b3954; box-shadow: 0 2px 6px rgba(0,0,0,0.18); }' +
            '.pb-scope-pill.is-opsional { background: rgba(15,23,42,0.45); color: #f8fafc; border: 1px solid rgba(255,255,255,0.35); }' +
            '.pb-card.is-wajib-card { border-color: #0284c7; box-shadow: 0 6px 20px rgba(2,132,199,0.16); }' +
            '.pb-card.is-opsional-card { opacity: 0.94; }' +
            '.pb-card.is-opsional-card:hover { opacity: 1; }' +

            'body.dark-mode-active .pb-overlay { background: #0f172a; }' +
            'body.dark-mode-active .pb-stat-extra { color: #7dd3fc; }' +
            'body.dark-mode-active .pb-stat-card.is-optional { background: #1e1b4b; border-color: #6d28d9; }' +
            'body.dark-mode-active .pb-hero { background: linear-gradient(135deg, #0f172a, #1e293b); border-bottom-color: #334155; }' +
            'body.dark-mode-active .pb-hero-title, body.dark-mode-active .pb-section-hdr, body.dark-mode-active .pb-card-title, body.dark-mode-active .pb-tp-text { color: #f8fafc; }' +
            'body.dark-mode-active .pb-hero-sub, body.dark-mode-active .pb-card-meta, body.dark-mode-active .pb-card-foot { color: #94a3b8; }' +
            'body.dark-mode-active .pb-card, body.dark-mode-active .pb-tp-card, body.dark-mode-active .pb-stat-card, body.dark-mode-active .pb-search-inp, body.dark-mode-active .pb-empty { background: #1e293b; border-color: #334155; color: #f8fafc; }' +
            'body.dark-mode-active .pb-card.is-complete, body.dark-mode-active .pb-tp-card.is-complete { background: #052e16; border-color: #22c55e; }' +

            '@media (max-width: 640px) {' +
                '.pb-hero { padding: 12px 14px; }' +
                '.pb-hero-title { font-size: 17px; }' +
                '.pb-stage-body { padding: 14px 12px 36px 12px; }' +
                '.pb-grid-bab, .pb-grid-sub, .pb-grid-mapel, .pb-grid-kelas { grid-template-columns: 1fr; }' +
                '.pb-tp-card { flex-wrap: wrap; }' +
            '}' +
            /* Strip Navigasi Tipis di Atas Materi (Kembali ke Kartu TP + Prev/Next TP) */
            '.pb-study-strip {' +
                'display: none; width: var(--a4-visual-width, 84vw); max-width: 1123px; margin: 0 auto 10px auto;' +
                'padding: 6px 10px; box-sizing: border-box; background: #ffffff; border: 1px solid #cbd5e1;' +
                'border-radius: 11px; box-shadow: 0 3px 10px rgba(15,23,42,0.06); align-items: center;' +
                'justify-content: space-between; gap: 10px; flex-wrap: wrap; font-family: "Poppins", "Quicksand", sans-serif;' +
            '}' +
            'body.drawing-mode-active .pb-study-strip, body.strict-mode-active .pb-study-strip, body.a4-present-mode-active .pb-study-strip { display: none !important; }' +
            '.pb-strip-left { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 200px; overflow: hidden; }' +
            '.pb-strip-back {' +
                'border: none; border-radius: 8px; padding: 5px 11px; background: #0b3954; color: #ffffff;' +
                'font-family: inherit; font-size: 11.5px; font-weight: 800; cursor: pointer; white-space: nowrap; flex-shrink: 0;' +
            '}' +
            '.pb-strip-back:hover { background: #0284c7; }' +
            '.pb-strip-code { background: #e0f2fe; color: #0369a1; border: 1px solid #7dd3fc; padding: 3px 8px; border-radius: 7px; font-size: 11px; font-weight: 800; white-space: nowrap; flex-shrink: 0; }' +
            '.pb-strip-code.is-done { background: #16a34a; color: #ffffff; border-color: #16a34a; }' +
            '.pb-strip-txt { font-size: 12px; font-weight: 700; color: #334155; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }' +
            '.pb-strip-nav { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }' +
            '.pb-strip-step {' +
                'border: 1px solid #cbd5e1; background: #f8fafc; color: #0f172a; border-radius: 8px;' +
                'padding: 5px 10px; font-family: inherit; font-size: 11px; font-weight: 800; cursor: pointer; white-space: nowrap;' +
            '}' +
            '.pb-strip-step.is-next:not(:disabled) { background: #0284c7; border-color: #0284c7; color: #ffffff; }' +
            '.pb-strip-step:disabled { opacity: 0.4; cursor: not-allowed; }' +
            'body.dark-mode-active .pb-study-strip { background: #1e293b; border-color: #334155; }' +
            'body.dark-mode-active .pb-strip-txt { color: #e2e8f0; }' +
            'body.dark-mode-active .pb-strip-step { background: #0f172a; border-color: #475569; color: #f8fafc; }' +
            '@media (max-width: 768px) { .pb-study-strip { width: 100%; } }' +
            '@media print { .pb-home-banner, .pb-overlay, .pb-study-strip { display: none !important; } }';
        document.head.appendChild(st);
    };

    // =========================================================================
    // 8. INISIALISASI & HOOK NAVIGASI AMAN
    // =========================================================================
    function pbSinkronTampilanHome() {
        window.pbPasangTombolDiHome();
        window.pbPasangMenuSidebar();
        window.pbPasangStripKembaliMateri();
    }

    function pbInit() {
        window.pbPasangCSS();
        window.pbMuatProgres();
        pbSinkronTampilanHome();

        let oldBar = document.getElementById('pb-active-mission-bar');
        if (oldBar) oldBar.remove();

        if (typeof window.navigasiHalaman === 'function' && !window.navigasiHalaman._pbHooked) {
            let origNav = window.navigasiHalaman;
            window.navigasiHalaman = function() {
                pbFlushSemuaProgresAktif();
                let res = origNav.apply(this, arguments);
                setTimeout(pbSinkronTampilanHome, 120);
                return res;
            };
            window.navigasiHalaman._pbHooked = true;
        }
        if (typeof window.renderBlocks === 'function' && !window.renderBlocks._pbHomeHooked) {
            let origRenderBlocks = window.renderBlocks;
            window.renderBlocks = function() {
                let res = origRenderBlocks.apply(this, arguments);
                window.pbBersihkanKolomSampingHome();
                if (pbApakahHalamanHome()) window.pbPasangTombolDiHome();
                return res;
            };
            window.renderBlocks._pbHomeHooked = true;
        }
        if (typeof window.perbaruiUIHeaderProfilSiswa === 'function' && !window.perbaruiUIHeaderProfilSiswa._pbProfileHooked) {
            let origProfilUI = window.perbaruiUIHeaderProfilSiswa;
            window.perbaruiUIHeaderProfilSiswa = function() {
                let res = origProfilUI.apply(this, arguments);
                window.pbPerbaruiRingkasanTombolHome();
                if (window.PB_STATE.open) window.pbRenderKontenOverlay();
                return res;
            };
            window.perbaruiUIHeaderProfilSiswa._pbProfileHooked = true;
        }

        window.addEventListener('popstate', function() {
            pbFlushSemuaProgresAktif();
            setTimeout(pbSinkronTampilanHome, 120);
        });
        window.addEventListener('pagehide', pbFlushSemuaProgresAktif);
        document.addEventListener('visibilitychange', function() {
            if (document.hidden) pbFlushSemuaProgresAktif();
        });

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && window.PB_STATE.open) {
                window.pbTutupPetualangan();
            }
        });

        clearInterval(window.PB_STATE.tickTimer);
        window.PB_STATE.tickTimer = setInterval(pbTickPelacakOtomatis, 1000);

        let poll = 0;
        let t = setInterval(function() {
            poll++;
            pbSinkronTampilanHome();
            if (poll >= 12) clearInterval(t);
        }, 500);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pbInit);
    else pbInit();
})();