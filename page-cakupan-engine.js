/* =========================================================================
   MODUL SINKRONISASI TP BERNOMOR OTOMATIS (4.1, 4.2, dst.) BAB <-> SUB BAB
   - Nomor otomatis (mis. 4.1, 4.2, dst.) di kiri tiap TP: bisa di-copy,
     tidak bisa diedit manual, dan unik di seluruh Bab
   - Sinkron 2 arah antara Halaman Bab & Halaman Sub Bab
   - Menyediakan daftar TP untuk dropdown Content Block & pencarian Daftar Isi
   ========================================================================= */

(function() {
    const CK_STORAGE_KEY = 'mahardika_cakupan_halaman_v2';

    window.CAKUPAN_HALAMAN_DATA = window.CAKUPAN_HALAMAN_DATA || {};
    window.CK_STATE = {
        activePageKey: '',
        activeRenderSig: '',
        firebaseLoaded: false,
        saveTimers: {},
        draftBullets: {},
        metaByKey: {}
    };

    function ckEsc(str) {
        return String(str === undefined || str === null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function ckEscJs(str) {
        return String(str === undefined || str === null ? '' : str)
            .replace(/\\/g, '\\\\')
            .replace(/'/g, "\\'");
    }

    function ckBersihJudul(teks) {
        return String(teks || '')
            .replace(/\uFE0F/g, '')
            .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ')
            .replace(/[▸▾▼▶◀◄►⌄⌃❯›»→➔➜➡➤]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function ckParseKelas(teks) {
        let up = ckBersihJudul(teks).toUpperCase();
        if (!up || up.length > 28 || /\bBAB\b/.test(up)) return null;
        if (/\b(?:XII|12)\b/.test(up)) return { kelas: 'XII (Dua Belas)', fase: 'F' };
        if (/\b(?:XI|11)\b/.test(up)) return { kelas: 'XI (Sebelas)', fase: 'F' };
        if (/\b(?:X|10)\b/.test(up)) return { kelas: 'X (Sepuluh)', fase: 'E' };
        return null;
    }

    function ckEkstrakNomorBab(judulBab, urutanFallback) {
        let m = String(judulBab || '').match(/\bbab\s*(\d+)/i) || String(judulBab || '').match(/^(\d+)[\.\s\-]/);
        if (m && m[1]) return parseInt(m[1], 10);
        return urutanFallback || 1;
    }

    window.ckSanitasiKey = function(raw) {
        let s = String(raw || '').trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '_');
        while (s.startsWith('_')) s = s.slice(1);
        while (s.endsWith('_')) s = s.slice(0, -1);
        return s || 'halaman_materi';
    };

    window.ckToast = function(pesan, isErr) {
        let old = document.getElementById('ck-toast-box');
        if (old) old.remove();
        let el = document.createElement('div');
        el.id = 'ck-toast-box';
        el.innerText = pesan;
        el.style.cssText = 'position:fixed; top:18px; left:50%; transform:translateX(-50%); z-index:10000999; padding:9px 18px; border-radius:30px; font-family:Poppins,sans-serif; font-size:12px; font-weight:700; color:#fff; box-shadow:0 8px 24px rgba(0,0,0,0.28); background:' + (isErr ? '#c0392b' : '#16a085') + ';';
        document.body.appendChild(el);
        setTimeout(function() { if (el.parentNode) el.remove(); }, 2000);
    };

    window.ckSalinKodeTP = function(kode) {
        if (!kode) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(kode).then(function() {
                window.ckToast('📋 Kode "' + kode + '" disalin!');
            }).catch(function() {});
        }
    };

    // =========================================================================
    // 1. PARSER & HELPER BULLETS TP + PENOMORAN OTOMATIS (4.1, 4.2, dst.)
    // =========================================================================
    window.ckBersihkanBarisBullet = function(line) {
        return String(line === undefined || line === null ? '' : line)
            .replace(/^[\s•·▪▫◦●○▸◆\-–—*]+/, '')
            .trim();
    };

    window.ckAmbilBulletsTersimpan = function(pageKey) {
        let rec = window.CAKUPAN_HALAMAN_DATA && window.CAKUPAN_HALAMAN_DATA[pageKey];
        if (!rec) return [];

        if (Array.isArray(rec.tpBullets) && rec.tpBullets.length > 0) {
            return rec.tpBullets.map(window.ckBersihkanBarisBullet).filter(Boolean);
        }

        let raw = (rec.tp !== undefined && rec.tp !== null && String(rec.tp).trim() !== '')
            ? String(rec.tp)
            : String(rec.iktp || '');
        if (!raw.trim()) return [];

        return raw.split(/\r?\n/).map(window.ckBersihkanBarisBullet).filter(Boolean);
    };

    window.ckAmbilBulletsEditor = function(pageKey) {
        if (Array.isArray(window.CK_STATE.draftBullets[pageKey]) && window.CK_STATE.draftBullets[pageKey].length > 0) {
            return window.CK_STATE.draftBullets[pageKey];
        }
        let saved = window.ckAmbilBulletsTersimpan(pageKey);
        window.CK_STATE.draftBullets[pageKey] = saved.length > 0 ? saved.slice() : [''];
        return window.CK_STATE.draftBullets[pageKey];
    };

    // Hitung peta kode otomatis (mis. 4.1, 4.2, ...) untuk 1 Bab utuh secara konsisten
    window.ckHitungPetaKodeBab = function(babIdx) {
        let pages = Array.isArray(window.pagesData) ? window.pagesData : [];
        let babPage = pages[babIdx];
        if (!babPage) return { babNo: 1, byKey: {}, semuaItem: [] };

        // Hitung urutan bab di bawah kelasnya (fallback jika judul bab tidak punya angka)
        let urutanBab = 1;
        for (let k = babIdx - 1; k >= 0; k--) {
            let lv = Number(pages[k] && pages[k].level) || 0;
            if (lv === 0) break;
            if (lv === 1) urutanBab++;
        }
        let babNo = ckEkstrakNomorBab(ckBersihJudul(babPage.title), urutanBab);

        let subNodes = [];
        let hiddenCutoff = null;
        for (let j = babIdx + 1; j < pages.length; j++) {
            let p = pages[j];
            if (!p) continue;
            let lvl = Number(p.level) || 0;
            if (lvl <= 1) break;
            if (hiddenCutoff !== null) {
                if (lvl > hiddenCutoff) continue;
                hiddenCutoff = null;
            }
            if (p.isLockedHidden) {
                hiddenCutoff = lvl;
                continue;
            }
            subNodes.push({
                slug: String(p.slug || '').trim(),
                pageKey: window.ckSanitasiKey(p.slug || p.title),
                title: ckBersihJudul(p.title),
                level: lvl,
                hidden: Boolean(p.hidden)
            });
        }

        let byKey = {};
        let semuaItem = [];
        let counter = 1;

        if (subNodes.length === 0) {
            let bKey = window.ckSanitasiKey(babPage.slug || babPage.title);
            let list = window.ckAmbilBulletsEditor(bKey);
            byKey[bKey] = { startNo: 1, codes: [] };
            list.forEach(function(txt) {
                let kode = babNo + '.' + (counter++);
                byKey[bKey].codes.push(kode);
                let cleanTxt = window.ckBersihkanBarisBullet(txt);
                if (cleanTxt) {
                    semuaItem.push({
                        kode: kode,
                        teks: cleanTxt,
                        pageKey: bKey,
                        slug: String(babPage.slug || '').trim(),
                        subTitle: ckBersihJudul(babPage.title),
                        babTitle: ckBersihJudul(babPage.title),
                        hidden: Boolean(babPage.hidden)
                    });
                }
            });
        } else {
            subNodes.forEach(function(sb) {
                let list = window.ckAmbilBulletsEditor(sb.pageKey);
                let startNo = counter;
                let codes = [];
                list.forEach(function(txt) {
                    let kode = babNo + '.' + (counter++);
                    codes.push(kode);
                    let cleanTxt = window.ckBersihkanBarisBullet(txt);
                    if (cleanTxt) {
                        semuaItem.push({
                            kode: kode,
                            teks: cleanTxt,
                            pageKey: sb.pageKey,
                            slug: sb.slug,
                            subTitle: sb.title,
                            babTitle: ckBersihJudul(babPage.title),
                            hidden: sb.hidden
                        });
                    }
                });
                byKey[sb.pageKey] = { startNo: startNo, codes: codes };
            });
        }

        return { babNo: babNo, byKey: byKey, semuaItem: semuaItem, subNodes: subNodes };
    };

    // Helper untuk dropdown kiri atas Content Block di halaman aktif
    window.ckAmbilDaftarTPHalamanAktif = function() {
        let info = window.ckDeteksiStrukturHalamanAktif();
        if (info.tipe !== 'bab' && info.tipe !== 'subbab') return [];

        let babIdx = (info.tipe === 'bab') ? info.pageIdx : info.babIdx;
        if (typeof babIdx !== 'number' || babIdx < 0) return [];

        let peta = window.ckHitungPetaKodeBab(babIdx);
        if (info.tipe === 'subbab') {
            return peta.semuaItem.filter(function(it) {
                return it.pageKey === info.pageKey;
            }).map(function(it) {
                return Object.assign({}, it, { kelas: info.kelas, fase: info.fase });
            });
        }
        return peta.semuaItem.map(function(it) {
            return Object.assign({}, it, { kelas: info.kelas, fase: info.fase });
        });
    };

    // Helper global untuk kolom pencarian Daftar Isi di sidebar kiri
    window.ckAmbilIndeksSemuaTPGlobal = function(isAdminEdit) {
        let pages = Array.isArray(window.pagesData) ? window.pagesData : [];
        let hasil = [];
        let curKelas = null;
        let curKelasTitle = '';
        let hiddenCutoff = null;

        for (let i = 0; i < pages.length; i++) {
            let p = pages[i];
            if (!p) continue;
            let lvl = Number(p.level) || 0;

            if (hiddenCutoff !== null) {
                if (lvl > hiddenCutoff) continue;
                hiddenCutoff = null;
            }
            if (p.isLockedHidden || (!isAdminEdit && p.hidden)) {
                hiddenCutoff = lvl;
                if (lvl === 0) { curKelas = null; curKelasTitle = ''; }
                continue;
            }

            if (lvl === 0) {
                curKelas = ckParseKelas(p.title);
                curKelasTitle = curKelas ? ckBersihJudul(p.title) : '';
                continue;
            }

            if (lvl === 1 && curKelas) {
                let peta = window.ckHitungPetaKodeBab(i);
                peta.semuaItem.forEach(function(it) {
                    if (!isAdminEdit && it.hidden) return;
                    hasil.push({
                        kode: it.kode,
                        teks: it.teks,
                        slug: it.slug,
                        pageKey: it.pageKey,
                        subTitle: it.subTitle,
                        babTitle: it.babTitle,
                        kelasTitle: curKelasTitle,
                        hidden: Boolean(it.hidden)
                    });
                });
            }
        }
        return hasil;
    };

    // =========================================================================
    // 2. PENYIMPANAN LOCALSTORAGE + FIREBASE REST
    // =========================================================================
    function ckHydrateRecord(rec) {
        if (!rec || typeof rec !== 'object') return rec;
        if (Array.isArray(rec.tpBullets) && rec.tpBullets.length > 0) {
            let joined = rec.tpBullets.join('\n');
            if (!rec.tp) rec.tp = joined;
            if (!rec.iktp) rec.iktp = joined;
        }
        return rec;
    }

    window.ckMuatLokal = function() {
        try {
            let raw = localStorage.getItem(CK_STORAGE_KEY);
            if (raw) {
                let obj = JSON.parse(raw);
                if (obj && typeof obj === 'object') {
                    Object.keys(obj).forEach(function(k) { ckHydrateRecord(obj[k]); });
                    window.CAKUPAN_HALAMAN_DATA = Object.assign({}, window.CAKUPAN_HALAMAN_DATA, obj);
                }
            }
        } catch (e) {}
    };

    window.ckSimpanLokal = function() {
        try {
            localStorage.setItem(CK_STORAGE_KEY, JSON.stringify(window.CAKUPAN_HALAMAN_DATA || {}));
        } catch (e) {}
    };

    window.ckSinkronDariFirebase = function(onDone) {
        let guruAktif = (window.guruAktif || sessionStorage.getItem('guruTarget') || 'mahardika').trim().toLowerCase();
        if (typeof window.bacaDataRestFirebase !== 'function') {
            window.CK_STATE.firebaseLoaded = true;
            if (onDone) onDone();
            return;
        }
        window.bacaDataRestFirebase('data_guru/' + guruAktif + '/cakupan_halaman_data', function(data) {
            if (data && typeof data === 'object') {
                Object.keys(data).forEach(function(k) {
                    if (k === 'home') return;
                    let remote = ckHydrateRecord(data[k]);
                    let lokal = window.CAKUPAN_HALAMAN_DATA[k];
                    if (remote && typeof remote === 'object') {
                        if ((Number(remote.updatedAt) || 0) >= (lokal ? (Number(lokal.updatedAt) || 0) : -1)) {
                            window.CAKUPAN_HALAMAN_DATA[k] = remote;
                            delete window.CK_STATE.draftBullets[k];
                        }
                    }
                });
                window.ckSimpanLokal();
            }
            window.CK_STATE.firebaseLoaded = true;
            if (onDone) onDone();
        }, function() {
            window.CK_STATE.firebaseLoaded = true;
            if (onDone) onDone();
        }, { ttlMs: 120000 });
    };

    window.ckSimpanHalamanKeCloud = function(pageKey, isSilent) {
        let rec = window.CAKUPAN_HALAMAN_DATA[pageKey];
        if (!rec) return;
        rec.updatedAt = Date.now();
        window.ckSimpanLokal();

        // Rampingkan payload ke Firebase (simpan tpBullets sekali saja tanpa duplikat tp & iktp)
        let cloudPayload = Object.assign({}, rec);
        if (Array.isArray(cloudPayload.tpBullets)) {
            delete cloudPayload.tp;
            delete cloudPayload.iktp;
        }

        let statusEl = document.getElementById('ck-tp-save-badge');
        if (statusEl) {
            statusEl.innerText = '✅ Tersimpan';
            statusEl.style.color = '#86efac';
        }

        if (typeof window.kirimNilaiUjianAmanKeDB === 'function') {
            window.kirimNilaiUjianAmanKeDB('cakupan_halaman_data/' + pageKey, cloudPayload, function() {
                if (!isSilent) window.ckToast('💾 Tujuan Pembelajaran tersimpan ke Cloud!');
            }, function() {
                if (!isSilent) window.ckToast('💾 Tersimpan di perangkat (offline).');
            });
        } else if (!isSilent) {
            window.ckToast('💾 Tujuan Pembelajaran tersimpan!');
        }
    };

    window.ckCommitBullets = function(pageKey) {
        let arr = window.CK_STATE.draftBullets[pageKey] || [];
        let bersih = arr.map(window.ckBersihkanBarisBullet).filter(Boolean);
        let teks = bersih.join('\n');
        let meta = window.CK_STATE.metaByKey[pageKey] || {};

        if (!window.CAKUPAN_HALAMAN_DATA) window.CAKUPAN_HALAMAN_DATA = {};
        let existing = window.CAKUPAN_HALAMAN_DATA[pageKey] || {};
        window.CAKUPAN_HALAMAN_DATA[pageKey] = Object.assign({}, existing, {
            pageKey: pageKey,
            judulHalaman: meta.title || existing.judulHalaman || pageKey,
            isSubHalaman: Boolean(meta.isSub),
            indukKey: meta.babKey || existing.indukKey || '',
            indukBab: meta.babTitle || existing.indukBab || '',
            kelas: meta.kelas || existing.kelas || '',
            fase: meta.fase || existing.fase || '',
            tpBullets: bersih,
            tp: teks,
            iktp: teks,
            updatedAt: Date.now()
        });

        window.ckSimpanLokal();
        if (typeof window.a4JadwalkanRefresh === 'function') {
            window.a4JadwalkanRefresh(120);
        }

        let badge = document.getElementById('ck-tp-save-badge');
        if (badge) {
            badge.innerText = '⏳ Menyimpan...';
            badge.style.color = '#fde047';
        }

        clearTimeout(window.CK_STATE.saveTimers[pageKey]);
        window.CK_STATE.saveTimers[pageKey] = setTimeout(function() {
            window.ckSimpanHalamanKeCloud(pageKey, true);
        }, 700);
    };

    // =========================================================================
    // 3. AKSI INTERAKTIF EDITOR TP BERNOMOR (4.1, 4.2, dst.)
    // =========================================================================
    window.ckBangunHtmlEditorBullets = function(pageKey, placeholderTxt, codesArr) {
        let bullets = window.ckAmbilBulletsEditor(pageKey);
        let sk = ckEscJs(pageKey);
        let ph = ckEsc(placeholderTxt || 'Tulis poin TP singkat (Enter untuk tambah poin)...');
        let codes = Array.isArray(codesArr) ? codesArr : [];
        let meta = window.CK_STATE.metaByKey[pageKey] || {};
        let klsBank = (typeof window.ckKonversiKelasUntukBankSoal === 'function')
            ? window.ckKonversiKelasUntukBankSoal(meta.kelas || '')
            : 'Kelas 10';
        let mplBank = (typeof window.ckDeteksiMapelAktifTP === 'function')
            ? window.ckDeteksiMapelAktifTP()
            : 'Biologi';
        let babBank = meta.babTitle || '';

        let rows = bullets.map(function(txt, idx) {
            let kode = codes[idx] || String(idx + 1);
            let safeKode = ckEscJs(kode);
            let topikSingkat = (typeof window.ckRingkasTopikDariTP === 'function')
                ? window.ckRingkasTopikDariTP(txt)
                : '';
            let stok = (topikSingkat && babBank && typeof window.ckHitungStokSoalTP === 'function')
                ? window.ckHitungStokSoalTP(klsBank, mplBank, babBank, topikSingkat)
                : { total: 0 };
            let btnSoalLbl = stok.total > 0 ? ('📝 ' + stok.total) : '📝';
            let btnSoalTip = stok.total > 0
                ? ('Bank Soal TP ' + kode + ' (' + topikSingkat + '): ' + stok.total + ' soal tersimpan — Klik untuk tambah/edit')
                : ('Input Soal Bank Latihan untuk TP ' + kode + (topikSingkat ? (' — Topik: ' + topikSingkat) : ''));

            return '<div class="ck-b-row">' +
                '<span class="ck-b-code" title="Klik untuk salin kode ' + ckEsc(kode) + ' (otomatis, tidak dapat diedit)" onclick="window.ckSalinKodeTP(\'' + safeKode + '\')">' + ckEsc(kode) + '</span>' +
                '<input type="text" class="ck-b-inp" data-bkey="' + ckEsc(pageKey) + '" data-bidx="' + idx + '" value="' + ckEsc(txt) + '" placeholder="' + ph + '" ' +
                    'oninput="window.ckEditBullet(\'' + sk + '\',' + idx + ',this.value)" ' +
                    'onkeydown="window.ckKeyBullet(event,\'' + sk + '\',' + idx + ')" ' +
                    'onpaste="window.ckPasteBullet(event,\'' + sk + '\',' + idx + ')">' +
                '<button type="button" class="ck-b-soal' + (stok.total > 0 ? ' is-has' : '') + '" tabindex="-1" title="' + ckEsc(btnSoalTip) + '" onclick="window.ckBukaInputSoalTP(\'' + sk + '\',' + idx + ',\'' + safeKode + '\')">' + btnSoalLbl + '</button>' +
                '<button type="button" class="ck-b-del" tabindex="-1" title="Hapus poin ini" onclick="window.ckHapusBullet(\'' + sk + '\',' + idx + ')">✕</button>' +
            '</div>';
        }).join('');

        return rows +
            '<div class="ck-b-foot">' +
                '<button type="button" class="ck-b-add" onclick="window.ckTambahBullet(\'' + sk + '\')">+ Tambah Poin TP</button>' +
            '</div>';
    };

    window.ckSegarkanSemuaNomorPanelAktif = function(targetKey, focusIdx, cursorAtEnd) {
        let info = window.ckDeteksiStrukturHalamanAktif();
        let babIdx = (info.tipe === 'bab') ? info.pageIdx : info.babIdx;
        let peta = (typeof babIdx === 'number' && babIdx >= 0) ? window.ckHitungPetaKodeBab(babIdx) : { byKey: {} };

        Object.keys(peta.byKey || {}).forEach(function(k) {
            let host = document.getElementById('ck-blist-' + k);
            if (!host) return;
            let meta = window.CK_STATE.metaByKey[k] || {};
            let ph = meta.placeholder || 'Tulis poin TP singkat (Enter untuk tambah poin)...';
            host.innerHTML = window.ckBangunHtmlEditorBullets(k, ph, peta.byKey[k].codes);
        });

        if (targetKey && typeof focusIdx === 'number' && focusIdx >= 0) {
            let hostTarget = document.getElementById('ck-blist-' + targetKey);
            let inp = hostTarget ? hostTarget.querySelector('input.ck-b-inp[data-bidx="' + focusIdx + '"]') : null;
            if (inp) {
                inp.focus();
                if (cursorAtEnd) {
                    let len = inp.value.length;
                    try { inp.setSelectionRange(len, len); } catch (e) {}
                }
            }
        }
        if (typeof window.a4JadwalkanRefresh === 'function') {
            window.a4JadwalkanRefresh(80);
        }
    };

    window.ckEditBullet = function(pageKey, idx, val) {
        let arr = window.ckAmbilBulletsEditor(pageKey);
        arr[idx] = val;
        window.ckCommitBullets(pageKey);
    };

    window.ckTambahBullet = function(pageKey, afterIdx) {
        let arr = window.ckAmbilBulletsEditor(pageKey);
        let pos = (typeof afterIdx === 'number') ? (afterIdx + 1) : arr.length;
        arr.splice(pos, 0, '');
        window.ckSegarkanSemuaNomorPanelAktif(pageKey, pos, false);
    };

    window.ckHapusBullet = function(pageKey, idx) {
        let arr = window.ckAmbilBulletsEditor(pageKey);
        if (arr.length <= 1) {
            arr[0] = '';
            window.ckCommitBullets(pageKey);
            window.ckSegarkanSemuaNomorPanelAktif(pageKey, 0, false);
            return;
        }
        arr.splice(idx, 1);
        window.ckCommitBullets(pageKey);
        window.ckSegarkanSemuaNomorPanelAktif(pageKey, Math.max(0, idx - 1), true);
    };

    window.ckKeyBullet = function(e, pageKey, idx) {
        if (e.key === 'Enter') {
            e.preventDefault();
            window.ckTambahBullet(pageKey, idx);
        } else if (e.key === 'Backspace' && e.target && e.target.value === '') {
            let arr = window.ckAmbilBulletsEditor(pageKey);
            if (arr.length > 1) {
                e.preventDefault();
                window.ckHapusBullet(pageKey, idx);
            }
        } else if (e.key === 'ArrowDown') {
            let host = document.getElementById('ck-blist-' + pageKey);
            let nextInp = host ? host.querySelector('input.ck-b-inp[data-bidx="' + (idx + 1) + '"]') : null;
            if (nextInp) { e.preventDefault(); nextInp.focus(); }
        } else if (e.key === 'ArrowUp') {
            let host = document.getElementById('ck-blist-' + pageKey);
            let prevInp = host ? host.querySelector('input.ck-b-inp[data-bidx="' + (idx - 1) + '"]') : null;
            if (prevInp) { e.preventDefault(); prevInp.focus(); }
        }
    };

    window.ckPasteBullet = function(e, pageKey, idx) {
        let clip = (e.clipboardData || window.clipboardData);
        let text = clip ? clip.getData('text') : '';
        if (!text || text.indexOf('\n') === -1) return;

        let lines = text.split(/\r?\n/).map(window.ckBersihkanBarisBullet).filter(Boolean);
        if (lines.length <= 1) return;

        e.preventDefault();
        let arr = window.ckAmbilBulletsEditor(pageKey);
        let curVal = String(arr[idx] || '').trim();
        if (curVal === '') {
            arr.splice(idx, 1, ...lines);
            window.ckCommitBullets(pageKey);
            window.ckSegarkanSemuaNomorPanelAktif(pageKey, idx + lines.length - 1, true);
        } else {
            arr.splice(idx + 1, 0, ...lines);
            window.ckCommitBullets(pageKey);
            window.ckSegarkanSemuaNomorPanelAktif(pageKey, idx + lines.length, true);
        }
    };

    window.ckSimpanSemuaTPBabSekarang = function() {
        let info = window.ckDeteksiStrukturHalamanAktif();
        if (info.tipe === 'bab') {
            let keys = (info.subList && info.subList.length > 0)
                ? info.subList.map(function(sb) { return sb.pageKey; })
                : [info.pageKey];
            keys.forEach(function(k) {
                window.ckCommitBullets(k);
                window.ckSimpanHalamanKeCloud(k, true);
            });
            window.ckToast('💾 Semua poin TP berhasil disinkronkan ke Cloud!');
        } else if (info.tipe === 'subbab') {
            window.ckCommitBullets(info.pageKey);
            window.ckSimpanHalamanKeCloud(info.pageKey, false);
        }
    };

    // =========================================================================
    // 3B. PERINGKAS TOPIK DARI TP (HAPUS KATA KERJA & ISI DALAM KURUNG ())
    //     + TOMBOL INPUT SOAL PER-TP TERSINKRON KE BANK SOAL LATIHAN
    // =========================================================================
    const CK_KKO_LIST = [
        'menjelaskan', 'mengidentifikasi', 'membedakan', 'mengurutkan', 'mengaitkan',
        'merumuskan', 'menarik', 'menerapkan', 'memberikan', 'menguraikan', 'menganalisis',
        'merancang', 'mengelompokkan', 'menentukan', 'menggunakan', 'menyusun', 'membaca',
        'mengklasifikasikan', 'membandingkan', 'menunjukkan', 'menyebutkan', 'memahami',
        'mendeskripsikan', 'mengevaluasi', 'menyimpulkan', 'menghitung', 'menggambarkan',
        'menginterpretasikan', 'mengamati', 'membuat', 'menyajikan', 'mengomunikasikan',
        'mengkomunikasikan', 'memecahkan', 'membuktikan', 'memprediksi', 'mengukur',
        'menelaah', 'mengkritisi', 'menciptakan', 'menemukan', 'menghubungkan', 'menguji',
        'mempraktikkan', 'mensimulasikan', 'memetakan', 'menggolongkan', 'melakukan',
        'mengetahui', 'mengenal', 'mengenali', 'mencirikan', 'menggali', 'merangkum'
    ];
    const CK_KKO_REGEX = new RegExp(
        '^(?:' + CK_KKO_LIST.join('|') + ')(?:\\s+(?:dan|serta|atau)\\s+(?:' + CK_KKO_LIST.join('|') + '))?\\s+',
        'i'
    );

    window.ckRingkasTopikDariTP = function(teksTP) {
        let s = String(teksTP || '').trim();
        if (!s) return '';
        // 1. Hapus nomor TP di depan jika ada (mis. "1.1 — ")
        s = s.replace(/^\d+(?:\.\d+)+\s*[\-–—:\.]?\s*/, '');
        // 2. Hapus seluruh isi dalam tanda kurung () termasuk tanda kurungnya
        s = s.replace(/\s*\([^)]*\)/g, '');
        // 3. Hapus subjek pembuka standar jika ada
        s = s.replace(/^(?:peserta\s+didik|siswa|murid)\s+(?:diharapkan\s+)?(?:mampu|dapat)\s+/i, '');
        // 4. Hapus kata kerja operasional (KKO) di awal kalimat
        s = s.replace(CK_KKO_REGEX, '');
        // 5. Rapikan spasi dan tanda baca sisa di ujung
        s = s.replace(/\s+/g, ' ').replace(/^[\s,;:\-\.]+|[\s,;:\-\.]+$/g, '');
        return s;
    };

    window.ckKonversiKelasUntukBankSoal = function(kelasRaw) {
        let up = String(kelasRaw || '').toUpperCase();
        if (/\b(?:XII|12)\b/.test(up)) return 'Kelas 12';
        if (/\b(?:XI|11)\b/.test(up)) return 'Kelas 11';
        if (/\b(?:X|10)\b/.test(up)) return 'Kelas 10';
        if (/\bSMP\b/.test(up)) return 'SMP';
        if (/\bSD\b/.test(up)) return 'SD';
        return 'Umum';
    };

    window.ckDeteksiMapelAktifTP = function() {
        if (window.DOC_ADMIN_STATE && window.DOC_ADMIN_STATE.umum && window.DOC_ADMIN_STATE.umum.mapel) {
            return String(window.DOC_ADMIN_STATE.umum.mapel).trim();
        }
        return 'Biologi';
    };

    window.ckMuatBankLatihanUntukBadgeTP = function(onDone) {
        if (window._ckBankLatihanSyncing) return;
        let hasData = window.adminBankLatihanData && Object.keys(window.adminBankLatihanData).length > 0;
        if (hasData && window.bankLatihanLoaded) {
            if (onDone) onDone();
            return;
        }
        if (typeof window.bacaDataRestFirebase !== 'function') {
            if (onDone) onDone();
            return;
        }
        let guru = (window.guruAktif || sessionStorage.getItem('guruTarget') || 'mahardika').trim().toLowerCase();
        window._ckBankLatihanSyncing = true;
        window.bacaDataRestFirebase('data_guru/' + guru + '/admin_bank_latihan', function(data) {
            window._ckBankLatihanSyncing = false;
            if (data && typeof data === 'object') {
                window.adminBankLatihanData = Object.assign({}, window.adminBankLatihanData || {}, data);
                window.bankLatihanLoaded = true;
            }
            if (onDone) onDone();
        }, function() {
            window._ckBankLatihanSyncing = false;
            if (onDone) onDone();
        }, { ttlMs: 60000 });
    };

    window.ckHitungStokSoalTP = function(kelas, mapel, bab, topikRingkas) {
        let stok = { C1: 0, C2: 0, HOTS: 0, total: 0, keys: { C1: null, C2: null, HOTS: null } };
        let bank = window.adminBankLatihanData || {};
        let tLow = String(topikRingkas || '').trim().toLowerCase();
        let bLow = String(bab || '').trim().toLowerCase();
        let kLow = String(kelas || '').trim().toLowerCase();
        let mLow = String(mapel || '').trim().toLowerCase();
        if (!tLow || !bLow) return stok;

        Object.keys(bank).forEach(function(k) {
            let item = bank[k];
            if (!item) return;
            if (String(item.kelas || '').trim().toLowerCase() !== kLow) return;
            if (String(item.mapel || '').trim().toLowerCase() !== mLow) return;
            if (String(item.bab || '').trim().toLowerCase() !== bLow) return;
            if (String(item.topik || '').trim().toLowerCase() !== tLow) return;

            let lvl = String(item.kesulitan || 'C1').trim().toUpperCase();
            if (!['C1', 'C2', 'HOTS'].includes(lvl)) lvl = 'C1';
            let arr = Array.isArray(item.soal) ? item.soal : Object.values(item.soal || {});
            stok[lvl] += arr.length;
            stok.total += arr.length;
            if (!stok.keys[lvl]) stok.keys[lvl] = k;
        });
        return stok;
    };

    window._ckSoalTpState = {
        pageKey: '',
        idx: -1,
        kode: '',
        tpAsli: '',
        mode: 'append'
    };

    window.ckPastikanModalInputSoalTP = function() {
        let modal = document.getElementById('modal-ck-input-soal-tp');
        if (modal) return modal;

        modal = document.createElement('div');
        modal.id = 'modal-ck-input-soal-tp';
        modal.className = 'modal-overlay';
        modal.style.zIndex = '10000300';
        modal.onclick = function(e) {
            if (e.target === modal) window.ckTutupModalInputSoalTP();
        };

        modal.innerHTML =
            '<div class="modal-box" style="width:650px; max-width:95vw; max-height:92vh; display:flex; flex-direction:column; border-radius:14px; overflow:hidden;">' +
                '<div class="modal-header" style="background:linear-gradient(135deg,#0b3954,#6d28d9); color:#ffffff; padding:13px 18px;">' +
                    '<div style="min-width:0;">' +
                        '<h3 id="ck-stp-title" style="margin:0; font-size:15.5px;">📝 Input Soal Bank Latihan (TP)</h3>' +
                        '<div id="ck-stp-subtitle" style="font-size:11px; color:#ddd6fe; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:540px;"></div>' +
                    '</div>' +
                    '<button type="button" class="close-btn" style="color:#ffffff;" onclick="window.ckTutupModalInputSoalTP()">✕</button>' +
                '</div>' +
                '<div class="modal-body" style="padding:15px 18px; background:#f8fafc; display:flex; flex-direction:column; gap:10px; overflow-y:auto;">' +
                    '<div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px;">' +
                        '<div>' +
                            '<label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:3px;">Kelas</label>' +
                            '<select id="ck-stp-kelas" class="input-box" style="margin:0; padding:7px; font-weight:700;" onchange="window.ckSegarkanInfoStokModalTP()">' +
                                '<option value="Kelas 10">Kelas 10</option>' +
                                '<option value="Kelas 11">Kelas 11</option>' +
                                '<option value="Kelas 12">Kelas 12</option>' +
                                '<option value="SMP">SMP</option>' +
                                '<option value="SD">SD</option>' +
                                '<option value="Umum">Umum</option>' +
                            '</select>' +
                        '</div>' +
                        '<div>' +
                            '<label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:3px;">Mata Pelajaran</label>' +
                            '<select id="ck-stp-mapel" class="input-box" style="margin:0; padding:7px; font-weight:700;" onchange="window.ckSegarkanInfoStokModalTP()">' +
                                '<option value="Biologi">Biologi</option>' +
                                '<option value="Fisika">Fisika</option>' +
                                '<option value="Kimia">Kimia</option>' +
                                '<option value="Matematika">Matematika</option>' +
                                '<option value="MTK Lanjut">MTK Lanjut</option>' +
                                '<option value="IPA">IPA</option>' +
                                '<option value="Science">Science</option>' +
                                '<option value="English">English</option>' +
                                '<option value="Umum">Umum</option>' +
                            '</select>' +
                        '</div>' +
                        '<div>' +
                            '<label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:3px;">Tingkat Kesulitan</label>' +
                            '<select id="ck-stp-level" class="input-box" style="margin:0; padding:7px; font-weight:800; color:#6d28d9;" onchange="window.ckOnUbahLevelModalTP()">' +
                                '<option value="C1">Tingkat C1</option>' +
                                '<option value="C2">Tingkat C2</option>' +
                                '<option value="HOTS">Tingkat HOTS</option>' +
                            '</select>' +
                        '</div>' +
                    '</div>' +

                    '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">' +
                        '<div>' +
                            '<label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:3px;">Bab</label>' +
                            '<input type="text" id="ck-stp-bab" class="input-box" style="margin:0; padding:7px 9px; font-weight:700;" oninput="window.ckSegarkanInfoStokModalTP()">' +
                        '</div>' +
                        '<div>' +
                            '<label style="font-size:11px; font-weight:800; color:#047857; display:block; margin-bottom:3px;">Sub Bab / Topik (Otomatis Ringkas)</label>' +
                            '<input type="text" id="ck-stp-topik" class="input-box" style="margin:0; padding:7px 9px; font-weight:700; border:1.5px solid #10b981; color:#065f46;" oninput="window.ckSegarkanInfoStokModalTP()">' +
                        '</div>' +
                    '</div>' +

                    '<div id="ck-stp-stok-bar" style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; background:#f3e8ff; border:1px solid #d8b4fe; border-radius:9px; padding:8px 11px; font-size:11.5px; color:#581c87;"></div>' +

                    '<div style="display:flex; gap:6px; background:#e2e8f0; padding:3px; border-radius:9px;">' +
                        '<button type="button" id="ck-stp-mode-append" onclick="window.ckSetModeModalSoalTP(\'append\')" style="flex:1; border:none; border-radius:7px; padding:6px 10px; font-size:11.5px; font-weight:800; cursor:pointer; background:#6d28d9; color:#ffffff;">➕ Tambah Soal Baru</button>' +
                        '<button type="button" id="ck-stp-mode-replace" onclick="window.ckSetModeModalSoalTP(\'replace\')" style="flex:1; border:none; border-radius:7px; padding:6px 10px; font-size:11.5px; font-weight:800; cursor:pointer; background:transparent; color:#334155;">✏️ Edit Soal Tersimpan</button>' +
                    '</div>' +

                    '<div>' +
                        '<label style="font-size:11px; font-weight:700; color:#475569; display:block; margin-bottom:4px;">Paste / Ketik Soal (Mendukung PG, PGK (benar)/(salah), Tipe: IS, &amp; Tipe: Essay):</label>' +
                        '<textarea id="ck-stp-text" class="input-box" rows="9" style="margin:0; padding:10px; font-family:monospace; font-size:12px; line-height:1.45; resize:vertical;" placeholder="Soal: ...\nA. ...\nB. ...\nC. ...\nD. ...\nE. ...\nKunci: A\nPembahasan: ..."></textarea>' +
                    '</div>' +

                    '<div style="display:flex; justify-content:flex-end; gap:8px; margin-top:2px;">' +
                        '<button type="button" class="btn-action" style="background:#64748b; width:auto; padding:9px 16px; font-size:12px;" onclick="window.ckTutupModalInputSoalTP()">Batal</button>' +
                        '<button type="button" id="ck-stp-btn-save" class="btn-action" style="background:#16a34a; width:auto; padding:9px 20px; font-size:12.5px; font-weight:800;" onclick="window.ckSimpanSoalDariTPKeBank()">💾 Simpan ke Bank Soal</button>' +
                    '</div>' +
                '</div>' +
            '</div>';

        document.body.appendChild(modal);
        return modal;
    };

    window.ckTutupModalInputSoalTP = function() {
        let m = document.getElementById('modal-ck-input-soal-tp');
        if (m) m.style.display = 'none';
        if (typeof window.sinkronkanKunciScrollModal === 'function') window.sinkronkanKunciScrollModal();
    };

    window.ckSegarkanInfoStokModalTP = function() {
        let bar = document.getElementById('ck-stp-stok-bar');
        if (!bar) return;
        let kls = (document.getElementById('ck-stp-kelas') || {}).value || '';
        let mpl = (document.getElementById('ck-stp-mapel') || {}).value || '';
        let bab = ((document.getElementById('ck-stp-bab') || {}).value || '').trim();
        let top = ((document.getElementById('ck-stp-topik') || {}).value || '').trim();
        let st = window.ckHitungStokSoalTP(kls, mpl, bab, top);

        bar.innerHTML =
            '<span>📦 <b>Bank Soal Topik Ini:</b></span>' +
            '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
                '<button type="button" onclick="document.getElementById(\'ck-stp-level\').value=\'C1\'; window.ckOnUbahLevelModalTP();" style="border:1px solid #86efac; background:#dcfce7; color:#15803d; border-radius:999px; padding:2px 9px; font-size:11px; font-weight:800; cursor:pointer;">C1: ' + st.C1 + '</button>' +
                '<button type="button" onclick="document.getElementById(\'ck-stp-level\').value=\'C2\'; window.ckOnUbahLevelModalTP();" style="border:1px solid #fcd34d; background:#fef3c7; color:#b45309; border-radius:999px; padding:2px 9px; font-size:11px; font-weight:800; cursor:pointer;">C2: ' + st.C2 + '</button>' +
                '<button type="button" onclick="document.getElementById(\'ck-stp-level\').value=\'HOTS\'; window.ckOnUbahLevelModalTP();" style="border:1px solid #fca5a5; background:#fee2e2; color:#b91c1c; border-radius:999px; padding:2px 9px; font-size:11px; font-weight:800; cursor:pointer;">HOTS: ' + st.HOTS + '</button>' +
            '</div>';
    };

    window.ckSetModeModalSoalTP = function(mode) {
        window._ckSoalTpState.mode = (mode === 'replace') ? 'replace' : 'append';
        let bApp = document.getElementById('ck-stp-mode-append');
        let bRep = document.getElementById('ck-stp-mode-replace');
        let ta = document.getElementById('ck-stp-text');
        let btnSave = document.getElementById('ck-stp-btn-save');

        if (window._ckSoalTpState.mode === 'replace') {
            if (bRep) { bRep.style.background = '#d97706'; bRep.style.color = '#ffffff'; }
            if (bApp) { bApp.style.background = 'transparent'; bApp.style.color = '#334155'; }
            if (btnSave) btnSave.innerText = '💾 Simpan Perubahan Level Ini';

            let kls = (document.getElementById('ck-stp-kelas') || {}).value || '';
            let mpl = (document.getElementById('ck-stp-mapel') || {}).value || '';
            let bab = ((document.getElementById('ck-stp-bab') || {}).value || '').trim();
            let top = ((document.getElementById('ck-stp-topik') || {}).value || '').trim();
            let lvl = (document.getElementById('ck-stp-level') || {}).value || 'C1';
            let st = window.ckHitungStokSoalTP(kls, mpl, bab, top);
            let existingKey = st.keys[lvl];
            let existingItem = existingKey && window.adminBankLatihanData ? window.adminBankLatihanData[existingKey] : null;
            if (ta) {
                if (existingItem && Array.isArray(existingItem.soal) && existingItem.soal.length > 0 && typeof window.konversiSoalKeTeksMentah === 'function') {
                    ta.value = window.konversiSoalKeTeksMentah(existingItem.soal);
                } else {
                    ta.value = '';
                }
            }
        } else {
            if (bApp) { bApp.style.background = '#6d28d9'; bApp.style.color = '#ffffff'; }
            if (bRep) { bRep.style.background = 'transparent'; bRep.style.color = '#334155'; }
            if (btnSave) btnSave.innerText = '💾 Tambahkan ke Bank Soal';
            if (ta) ta.value = '';
        }
    };

    window.ckOnUbahLevelModalTP = function() {
        window.ckSegarkanInfoStokModalTP();
        if (window._ckSoalTpState.mode === 'replace') {
            window.ckSetModeModalSoalTP('replace');
        }
    };

    window.ckBukaInputSoalTP = function(pageKey, idx, kode) {
        let arr = window.ckAmbilBulletsEditor(pageKey);
        let teksTP = window.ckBersihkanBarisBullet(arr[idx] || '');
        if (!teksTP) {
            return window.ckToast('⚠️ Isi teks TP terlebih dahulu sebelum menginput soal.', true);
        }

        let meta = window.CK_STATE.metaByKey[pageKey] || {};
        let infoAktif = window.ckDeteksiStrukturHalamanAktif();
        let kelasVal = window.ckKonversiKelasUntukBankSoal(meta.kelas || infoAktif.kelas || '');
        let mapelVal = window.ckDeteksiMapelAktifTP();
        let babVal = meta.babTitle || (infoAktif.tipe === 'subbab' ? infoAktif.babTitle : infoAktif.title) || '';
        let topikRingkas = window.ckRingkasTopikDariTP(teksTP) || teksTP;

        window._ckSoalTpState = {
            pageKey: pageKey,
            idx: idx,
            kode: kode || '',
            tpAsli: teksTP,
            mode: 'append'
        };

        let modal = window.ckPastikanModalInputSoalTP();
        document.getElementById('ck-stp-title').innerText = '📝 Input Soal Bank Latihan — TP ' + (kode || '');
        document.getElementById('ck-stp-subtitle').innerText = 'TP: ' + teksTP;

        let selKls = document.getElementById('ck-stp-kelas');
        if (selKls) selKls.value = kelasVal;

        let selMpl = document.getElementById('ck-stp-mapel');
        if (selMpl) {
            let adaMpl = Array.from(selMpl.options).some(function(o) { return o.value === mapelVal; });
            if (!adaMpl && mapelVal) {
                let opt = document.createElement('option');
                opt.value = mapelVal;
                opt.textContent = mapelVal;
                selMpl.appendChild(opt);
            }
            selMpl.value = mapelVal;
        }

        document.getElementById('ck-stp-bab').value = babVal;
        document.getElementById('ck-stp-topik').value = topikRingkas;
        document.getElementById('ck-stp-level').value = 'C1';
        window.ckSetModeModalSoalTP('append');

        modal.style.display = 'flex';
        if (typeof window.sinkronkanKunciScrollModal === 'function') window.sinkronkanKunciScrollModal();

        window.ckSegarkanInfoStokModalTP();
        window.ckMuatBankLatihanUntukBadgeTP(function() {
            window.ckSegarkanInfoStokModalTP();
        });
        setTimeout(function() {
            let ta = document.getElementById('ck-stp-text');
            if (ta) ta.focus();
        }, 80);
    };

    window.ckParseTeksSoalBankTP = function(rawText) {
        let blocks = String(rawText || '').split(/\n\s*\n|\n---\n/);
        let questions = [];
        let reBenarAkhir = /[\(\[]\s*benar\s*[\)\]][\.\;\,\s]*(?![\s\S])/i;
        let reSalahAkhir = /[\(\[]\s*salah\s*[\)\]][\.\;\,\s]*(?![\s\S])/i;

        blocks.forEach(function(block) {
            let lines = block.trim().split('\n').map(function(l) { return l.trim(); }).filter(function(l) { return l.length > 0 && l !== '---'; });
            if (lines.length === 0) return;

            let qObj = { type: 'PG', question: '', options: [], correct: [], explanation: '' };
            let isParsingOptions = false;
            let isParsingExp = false;

            lines.forEach(function(line) {
                let low = line.toLowerCase();
                if (low.startsWith('soal:')) {
                    isParsingOptions = false;
                    isParsingExp = false;
                    qObj.question = line.substring(5).trim();
                } else if (low.startsWith('tipe:')) {
                    let t = low.substring(5).trim();
                    if (t === 'is' || t === 'isian singkat' || t === 'isian') qObj.type = 'IS';
                    else if (t === 'essay' || t === 'esai' || t === 'uraian') qObj.type = 'Essay';
                    else if (t === 'pgk' || t.indexOf('kompleks') !== -1) qObj.type = 'PGK';
                } else if (low.startsWith('kunci:')) {
                    isParsingOptions = false;
                    isParsingExp = false;
                    let kStr = line.substring(6).trim();
                    if (qObj.type === 'IS') {
                        qObj.correct = kStr.split('|').map(function(s) { return s.trim(); }).filter(Boolean);
                    } else if (qObj.type === 'Essay') {
                        qObj.correct = [kStr];
                    } else {
                        let normH = (typeof window.normalisasiKunciPGK === 'function')
                            ? window.normalisasiKunciPGK(kStr, qObj.options)
                            : kStr.toUpperCase().replace(/[^A-E]/g, '').split('');
                        if (qObj.type === 'PGK' || normH.length > 1) {
                            qObj.type = 'PGK';
                            qObj.correct = Array.from(new Set(qObj.correct.concat(normH))).sort();
                        } else if (normH.length === 1) {
                            qObj.correct = [normH[0]];
                        } else {
                            let cK = kStr.toUpperCase();
                            qObj.correct = [cK.replace(/[^A-E]/g, '').charAt(0) || cK];
                        }
                    }
                } else if (low.startsWith('pembahasan:')) {
                    isParsingOptions = false;
                    isParsingExp = true;
                    qObj.explanation = line.substring(11).trim();
                } else if (/^[a-eA-E][\.\)]/.test(line)) {
                    isParsingOptions = true;
                    isParsingExp = false;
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
                    if (isParsingExp) {
                        qObj.explanation += ' ' + line;
                    } else if (isParsingOptions && qObj.options.length > 0) {
                        let lastOpt = qObj.options[qObj.options.length - 1];
                        let gab = lastOpt.text + ' ' + line;
                        if (reBenarAkhir.test(gab)) {
                            qObj.type = 'PGK';
                            gab = gab.replace(reBenarAkhir, '').trim();
                            qObj.correct.push(lastOpt.label);
                        } else if (reSalahAkhir.test(gab)) {
                            qObj.type = 'PGK';
                            gab = gab.replace(reSalahAkhir, '').trim();
                        }
                        lastOpt.text = gab;
                    } else if (qObj.question && qObj.options.length === 0) {
                        qObj.question += '<br>' + line;
                    }
                }
            });

            if (qObj.type === 'PGK' && typeof window.normalisasiKunciPGK === 'function') {
                qObj.correct = window.normalisasiKunciPGK(qObj.correct, qObj.options);
            }
            if (qObj.question) questions.push(qObj);
        });

        return questions;
    };

    window.ckSimpanSoalDariTPKeBank = function() {
        let kelas = (document.getElementById('ck-stp-kelas') || {}).value || 'Kelas 10';
        let mapel = (document.getElementById('ck-stp-mapel') || {}).value || 'Biologi';
        let bab = ((document.getElementById('ck-stp-bab') || {}).value || '').trim();
        let topik = ((document.getElementById('ck-stp-topik') || {}).value || '').trim();
        let kesulitan = (document.getElementById('ck-stp-level') || {}).value || 'C1';
        let rawText = ((document.getElementById('ck-stp-text') || {}).value || '').trim();

        if (!bab) return alert('⚠️ Nama Bab wajib diisi!');
        if (!topik) return alert('⚠️ Sub Bab / Topik wajib diisi!');
        if (!rawText && window._ckSoalTpState.mode === 'append') {
            return alert('⚠️ Masukkan teks soal terlebih dahulu!');
        }

        let questions = rawText ? window.ckParseTeksSoalBankTP(rawText) : [];
        if (rawText && questions.length === 0) {
            return alert('⚠️ Format soal tidak dikenali. Pastikan ada baris Soal:, opsi A. B., dan Kunci:.');
        }

        if (!window.adminBankLatihanData) window.adminBankLatihanData = {};
        let st = window.ckHitungStokSoalTP(kelas, mapel, bab, topik);
        let targetKey = st.keys[kesulitan];

        if (!targetKey) {
            targetKey = 'tp_' + window.ckSanitasiKey(kelas + '_' + mapel + '_' + bab + '_' + topik + '_' + kesulitan).slice(0, 72);
        }

        let finalSoal = questions;
        if (window._ckSoalTpState.mode === 'append' && window.adminBankLatihanData[targetKey]) {
            let lama = Array.isArray(window.adminBankLatihanData[targetKey].soal)
                ? window.adminBankLatihanData[targetKey].soal
                : Object.values(window.adminBankLatihanData[targetKey].soal || {});
            finalSoal = lama.concat(questions);
        }

        let guru = (window.guruAktif || sessionStorage.getItem('guruTarget') || 'mahardika').trim().toLowerCase();
        let payload = null;

        if (finalSoal.length === 0) {
            delete window.adminBankLatihanData[targetKey];
        } else {
            payload = {
                kelas: kelas,
                mapel: mapel,
                bab: bab,
                topik: topik,
                tpKode: window._ckSoalTpState.kode || '',
                kesulitan: kesulitan,
                updatedAt: Date.now(),
                soal: finalSoal
            };
            window.adminBankLatihanData[targetKey] = payload;
        }

        try {
            let cacheKey = 'cache_bank_latihan_' + guru;
            if (window.bankLatihanLoaded || localStorage.getItem(cacheKey)) {
                localStorage.setItem(cacheKey, JSON.stringify(window.adminBankLatihanData));
            }
        } catch (e) {}

        // Simpan spesifik 1 key ke Firebase agar tidak menimpa data Bank Latihan lain
        if (typeof window.tulisDataRestFirebase === 'function') {
            window.tulisDataRestFirebase('data_guru/' + guru + '/admin_bank_latihan/' + targetKey, payload, 'PUT');
        } else if (typeof window.simpanBankLatihanKeDB === 'function') {
            window.simpanBankLatihanKeDB();
        }
        if (typeof window.hapusCachePathDB === 'function') {
            window.hapusCachePathDB('data_guru/' + guru + '/admin_bank_latihan');
        }

        if (typeof window.renderManajerSoal === 'function' && document.getElementById('modal-manajer-soal') && document.getElementById('modal-manajer-soal').style.display === 'flex') {
            window.renderManajerSoal();
        }
        if (typeof window.renderDropdownLatihan === 'function' && document.getElementById('modal-enter-latihan') && document.getElementById('modal-enter-latihan').style.display === 'flex') {
            window.renderDropdownLatihan();
        }

        window.ckTutupModalInputSoalTP();
        window.ckSegarkanSemuaNomorPanelAktif(null, -1, false);
        window.ckToast('✅ ' + (payload ? (finalSoal.length + ' soal tersinkron ke Bank Soal (' + kesulitan + ' • ' + topik + ')!') : 'Soal pada level ' + kesulitan + ' dihapus.'));
    };

    // =========================================================================
    // 4. DETEKSI HIERARKI BAB <-> SUB BAB DARI window.pagesData
    // =========================================================================
    window.ckApakahHome = function() {
        let slug = String((new URLSearchParams(window.location.search).get('bab')) || window.babAktif || 'home').trim().toLowerCase();
        return !slug || slug === 'home';
    };

    window.ckApakahAdminEditAktif = function() {
        let isAdmin = (typeof window.isAdminSession === 'function')
            ? window.isAdminSession()
            : (sessionStorage.getItem('statusLogin') === 'admin');
        if (!isAdmin) return false;
        if (sessionStorage.getItem('previewMode') === 'true') return false;
        return document.body.classList.contains('mode-edit-aktif') || document.documentElement.classList.contains('force-edit-mode');
    };

    window.ckDeteksiStrukturHalamanAktif = function() {
        let slugAktif = String((new URLSearchParams(window.location.search).get('bab')) || window.babAktif || '').trim();
        let pages = Array.isArray(window.pagesData) ? window.pagesData : [];
        if (!slugAktif || slugAktif.toLowerCase() === 'home' || pages.length === 0) {
            return { tipe: 'lainnya', slug: slugAktif };
        }

        let targetIdx = pages.findIndex(function(p) {
            return p && String(p.slug || '').trim().toLowerCase() === slugAktif.toLowerCase();
        });
        if (targetIdx === -1) return { tipe: 'lainnya', slug: slugAktif };

        let target = pages[targetIdx];
        let targetLvl = Number(target.level) || 0;
        if (targetLvl === 0) return { tipe: 'kelas', slug: slugAktif };

        let rantai = [{ idx: targetIdx, page: target }];
        let curLvl = targetLvl;
        for (let i = targetIdx - 1; i >= 0; i--) {
            let p = pages[i];
            if (!p) continue;
            let pLvl = Number(p.level) || 0;
            if (pLvl < curLvl) {
                rantai.unshift({ idx: i, page: p });
                curLvl = pLvl;
            }
            if (curLvl === 0) break;
        }

        let rootInfo = rantai[0] ? ckParseKelas(rantai[0].page.title) : null;
        if (!rootInfo) return { tipe: 'lainnya', slug: slugAktif };

        if (targetLvl === 1) {
            let subList = [];
            let hiddenCutoff = null;
            for (let j = targetIdx + 1; j < pages.length; j++) {
                let p = pages[j];
                if (!p) continue;
                let lvl = Number(p.level) || 0;
                if (lvl <= 1) break;
                if (hiddenCutoff !== null) {
                    if (lvl > hiddenCutoff) continue;
                    hiddenCutoff = null;
                }
                if (p.isLockedHidden) {
                    hiddenCutoff = lvl;
                    continue;
                }
                subList.push({
                    slug: String(p.slug || '').trim(),
                    pageKey: window.ckSanitasiKey(p.slug || p.title),
                    title: ckBersihJudul(p.title),
                    level: lvl,
                    hidden: Boolean(p.hidden)
                });
            }

            return {
                tipe: 'bab',
                pageIdx: targetIdx,
                slug: String(target.slug || '').trim(),
                pageKey: window.ckSanitasiKey(target.slug || target.title),
                title: ckBersihJudul(target.title),
                kelas: rootInfo.kelas,
                fase: rootInfo.fase,
                subList: subList
            };
        }

        let babEntry = rantai[1] || rantai[0];
        return {
            tipe: 'subbab',
            pageIdx: targetIdx,
            babIdx: babEntry.idx,
            slug: String(target.slug || '').trim(),
            pageKey: window.ckSanitasiKey(target.slug || target.title),
            title: ckBersihJudul(target.title),
            kelas: rootInfo.kelas,
            fase: rootInfo.fase,
            babSlug: String(babEntry.page.slug || '').trim(),
            babKey: window.ckSanitasiKey(babEntry.page.slug || babEntry.page.title),
            babTitle: ckBersihJudul(babEntry.page.title)
        };
    };

    // =========================================================================
    // 5. LEBAR SEJAJAR LEMBAR A4 & RENDER PANEL TP
    // =========================================================================
    window.ckSamakanLebarDenganContentBlock = function() {
        let wrap = document.getElementById('page-cakupan-panel-wrap');
        if (!wrap || !wrap.firstChild) return;

        let vw = document.documentElement.clientWidth || window.innerWidth || 1200;
        if (vw <= 768) {
            wrap.style.width = '100%';
            wrap.style.maxWidth = '100%';
            return;
        }

        let targetEl = document.querySelector('#blocks-container .a4-paper-wrapper, #blocks-container .dynamic-block-shell, #blocks-container .content-block');
        if (targetEl) {
            let rect = targetEl.getBoundingClientRect();
            let userZoom = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--user-page-zoom')) || 1;
            if (!isFinite(userZoom) || userZoom <= 0.1) userZoom = 1;
            if (rect && rect.width > 200) {
                let px = Math.round(rect.width / userZoom) + 'px';
                wrap.style.width = px;
                wrap.style.maxWidth = px;
                return;
            }
        }

        let a4Scale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--a4-screen-scale')) || 1;
        let fallbackPx = Math.round(1123 * a4Scale) + 'px';
        wrap.style.width = fallbackPx;
        wrap.style.maxWidth = fallbackPx;
    };

    window.ckPastikanWadahAda = function() {
        let wrap = document.getElementById('page-cakupan-panel-wrap');
        if (wrap) return wrap;
        let editor = document.getElementById('main-editor-wrapper');
        if (!editor) return null;

        wrap = document.createElement('div');
        wrap.id = 'page-cakupan-panel-wrap';
        wrap.className = 'ck-tp-outer';

        let threeCol = editor.querySelector('.home-three-col-layout');
        if (threeCol) editor.insertBefore(wrap, threeCol);
        else editor.insertBefore(wrap, editor.firstChild);
        return wrap;
    };

    window.ckSembunyikanPanel = function(wrap) {
        if (!wrap) return;
        wrap.style.display = 'none';
        wrap.innerHTML = '';
    };

    function ckBangunListReadOnly(arr, codesArr) {
        if (!Array.isArray(arr) || arr.length === 0) return '';
        let codes = Array.isArray(codesArr) ? codesArr : [];
        return '<div class="ck-tp-ro-list">' +
            arr.map(function(item, i) {
                let kode = codes[i] || String(i + 1);
                let safeKode = ckEscJs(kode);
                return '<div class="ck-tp-ro-item">' +
                    '<span class="ck-b-code" title="Klik untuk salin kode ' + ckEsc(kode) + '" onclick="window.ckSalinKodeTP(\'' + safeKode + '\')">' + ckEsc(kode) + '</span>' +
                    '<span class="ck-tp-ro-txt">' + ckEsc(item) + '</span>' +
                '</div>';
            }).join('') +
        '</div>';
    }

    window.ckRenderPanel = function() {
        let wrap = window.ckPastikanWadahAda();
        if (!wrap) return;

        if (window.ckApakahHome() || document.body.classList.contains('drawing-mode-active') || document.body.classList.contains('strict-mode-active')) {
            window.ckSembunyikanPanel(wrap);
            return;
        }

        let info = window.ckDeteksiStrukturHalamanAktif();
        let isEdit = window.ckApakahAdminEditAktif();

        if (info.tipe !== 'bab' && info.tipe !== 'subbab') {
            window.ckSembunyikanPanel(wrap);
            window.CK_STATE.activePageKey = '';
            return;
        }

        window.CK_STATE.activePageKey = info.pageKey;
        let babIdx = (info.tipe === 'bab') ? info.pageIdx : info.babIdx;
        let peta = window.ckHitungPetaKodeBab(babIdx);

        // A. HALAMAN BAB
        if (info.tipe === 'bab') {
            let subTampil = (info.subList || []).filter(function(sb) {
                return isEdit || !sb.hidden;
            });

            if (subTampil.length === 0) {
                let bulletsBab = window.ckAmbilBulletsTersimpan(info.pageKey);
                let kodeBab = (peta.byKey[info.pageKey] && peta.byKey[info.pageKey].codes) || [];

                if (!isEdit) {
                    if (bulletsBab.length === 0) {
                        window.ckSembunyikanPanel(wrap);
                        return;
                    }
                    wrap.innerHTML =
                        '<div class="ck-tp-card">' +
                            '<div class="ck-tp-head">' +
                                '<div class="ck-tp-head-title">🎯 Tujuan Pembelajaran — <span>' + ckEsc(info.title) + '</span></div>' +
                                '<span class="ck-tp-pill">' + ckEsc(info.kelas) + '</span>' +
                            '</div>' +
                            '<div class="ck-tp-body is-sub">' + ckBangunListReadOnly(bulletsBab, kodeBab) + '</div>' +
                        '</div>';
                } else {
                    window.CK_STATE.metaByKey[info.pageKey] = {
                        title: info.title, isSub: false, babKey: info.pageKey, babTitle: info.title,
                        kelas: info.kelas, fase: info.fase,
                        placeholder: 'Tulis poin TP singkat (Enter untuk tambah poin)...'
                    };
                    wrap.innerHTML =
                        '<div class="ck-tp-card">' +
                            '<div class="ck-tp-head">' +
                                '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
                                    '<span class="ck-tp-head-title">🎯 Tujuan Pembelajaran (TP) — <span>' + ckEsc(info.title) + '</span></span>' +
                                    '<span class="ck-tp-pill">' + ckEsc(info.kelas) + '</span>' +
                                '</div>' +
                                '<div style="display:flex; align-items:center; gap:8px;">' +
                                    '<span id="ck-tp-save-badge" style="font-size:11px; font-weight:700; color:#bae6fd;">Kode Otomatis ' + peta.babNo + '.x</span>' +
                                    '<button type="button" class="ck-tp-btn" onclick="window.ckSimpanSemuaTPBabSekarang()">💾 Simpan</button>' +
                                '</div>' +
                            '</div>' +
                            '<div class="ck-tp-body is-sub">' +
                                '<div id="ck-blist-' + ckEsc(info.pageKey) + '" class="ck-b-list">' +
                                    window.ckBangunHtmlEditorBullets(info.pageKey, window.CK_STATE.metaByKey[info.pageKey].placeholder, kodeBab) +
                                '</div>' +
                            '</div>' +
                        '</div>';
                }

                wrap.style.display = 'block';
                requestAnimationFrame(window.ckSamakanLebarDenganContentBlock);
                setTimeout(window.ckSamakanLebarDenganContentBlock, 180);
                if (typeof window.a4JadwalkanRefresh === 'function') window.a4JadwalkanRefresh(100);
                return;
            }

            if (!isEdit) {
                let blocksSiswa = subTampil.map(function(sb, idx) {
                    let bList = window.ckAmbilBulletsTersimpan(sb.pageKey);
                    if (bList.length === 0) return '';
                    let kodes = (peta.byKey[sb.pageKey] && peta.byKey[sb.pageKey].codes) || [];
                    let safeSlug = ckEscJs(sb.slug);
                    return '<div class="ck-tp-read-row">' +
                        '<span class="ck-tp-num">' + (idx + 1) + '</span>' +
                        '<div class="ck-tp-read-body">' +
                            '<a href="index.html?bab=' + encodeURIComponent(sb.slug) + '" class="ck-tp-sublink" onclick="window.navigasiHalaman(event, \'' + safeSlug + '\')">' + ckEsc(sb.title) + ' ➔</a>' +
                            ckBangunListReadOnly(bList, kodes) +
                        '</div>' +
                    '</div>';
                }).filter(Boolean).join('');

                if (!blocksSiswa) {
                    window.ckSembunyikanPanel(wrap);
                    return;
                }

                wrap.innerHTML =
                    '<div class="ck-tp-card">' +
                        '<div class="ck-tp-head">' +
                            '<div class="ck-tp-head-title">🎯 Tujuan Pembelajaran — <span>' + ckEsc(info.title) + '</span></div>' +
                            '<span class="ck-tp-pill">' + ckEsc(info.kelas) + '</span>' +
                        '</div>' +
                        '<div class="ck-tp-body">' + blocksSiswa + '</div>' +
                    '</div>';
            } else {
                let rowsAdmin = subTampil.map(function(sb, idx) {
                    let safeSlug = ckEscJs(sb.slug);
                    let indent = sb.level > 2 ? ' margin-left:18px;' : '';
                    let ph = 'Tulis poin TP singkat untuk ' + sb.title + ' (Enter untuk tambah poin)...';
                    let kodes = (peta.byKey[sb.pageKey] && peta.byKey[sb.pageKey].codes) || [];

                    window.CK_STATE.metaByKey[sb.pageKey] = {
                        title: sb.title, isSub: true, babKey: info.pageKey, babTitle: info.title,
                        kelas: info.kelas, fase: info.fase, placeholder: ph
                    };

                    return '<div class="ck-tp-edit-row" style="' + indent + '">' +
                        '<span class="ck-tp-num">' + (idx + 1) + '</span>' +
                        '<div class="ck-tp-edit-col">' +
                            '<div class="ck-tp-edit-top">' +
                                '<a href="index.html?bab=' + encodeURIComponent(sb.slug) + '" class="ck-tp-sublink" title="Buka halaman Sub Bab ini" onclick="window.navigasiHalaman(event, \'' + safeSlug + '\')">' +
                                    ckEsc(sb.title) + (sb.hidden ? ' 🔒' : '') + ' <span class="ck-tp-go">Buka Sub Bab ➔</span>' +
                                '</a>' +
                            '</div>' +
                            '<div id="ck-blist-' + ckEsc(sb.pageKey) + '" class="ck-b-list">' +
                                window.ckBangunHtmlEditorBullets(sb.pageKey, ph, kodes) +
                            '</div>' +
                        '</div>' +
                    '</div>';
                }).join('');

                wrap.innerHTML =
                    '<div class="ck-tp-card">' +
                        '<div class="ck-tp-head">' +
                            '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
                                '<span class="ck-tp-head-title">🎯 Kumpulan TP Sub Bab — <span>' + ckEsc(info.title) + '</span></span>' +
                                '<span class="ck-tp-pill">' + subTampil.length + ' Sub Bab</span>' +
                            '</div>' +
                            '<div style="display:flex; align-items:center; gap:8px;">' +
                                '<span id="ck-tp-save-badge" style="font-size:11px; font-weight:700; color:#bae6fd;">🔗 Terlink ke Sub Bab</span>' +
                                '<button type="button" class="ck-tp-btn" onclick="window.ckSimpanSemuaTPBabSekarang()">💾 Simpan</button>' +
                            '</div>' +
                        '</div>' +
                        '<div class="ck-tp-body">' + rowsAdmin + '</div>' +
                    '</div>';
            }

            wrap.style.display = 'block';
            requestAnimationFrame(window.ckSamakanLebarDenganContentBlock);
            setTimeout(window.ckSamakanLebarDenganContentBlock, 180);
            if (typeof window.a4JadwalkanRefresh === 'function') window.a4JadwalkanRefresh(100);
            return;
        }

        // B. HALAMAN SUB BAB
        let bulletsSub = window.ckAmbilBulletsTersimpan(info.pageKey);
        let kodesSub = (peta.byKey[info.pageKey] && peta.byKey[info.pageKey].codes) || [];
        let safeBabSlug = ckEscJs(info.babSlug);

        if (!isEdit) {
            if (bulletsSub.length === 0) {
                window.ckSembunyikanPanel(wrap);
                return;
            }
            wrap.innerHTML =
                '<div class="ck-tp-card is-sub-banner">' +
                    '<div class="ck-tp-head is-sub">' +
                        '<div class="ck-tp-head-title">🎯 Tujuan Pembelajaran</div>' +
                        '<a href="index.html?bab=' + encodeURIComponent(info.babSlug) + '" class="ck-tp-bab-link" onclick="window.navigasiHalaman(event, \'' + safeBabSlug + '\')">📘 ' + ckEsc(info.babTitle) + '</a>' +
                    '</div>' +
                    '<div class="ck-tp-body is-sub">' + ckBangunListReadOnly(bulletsSub, kodesSub) + '</div>' +
                '</div>';
        } else {
            let phSub = 'Tulis poin TP singkat (Enter untuk tambah poin, otomatis sinkron ke ' + info.babTitle + ')...';
            window.CK_STATE.metaByKey[info.pageKey] = {
                title: info.title, isSub: true, babKey: info.babKey, babTitle: info.babTitle,
                kelas: info.kelas, fase: info.fase, placeholder: phSub
            };

            wrap.innerHTML =
                '<div class="ck-tp-card is-sub-banner">' +
                    '<div class="ck-tp-head is-sub">' +
                        '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
                            '<span class="ck-tp-head-title">🎯 Tujuan Pembelajaran (TP)</span>' +
                            '<a href="index.html?bab=' + encodeURIComponent(info.babSlug) + '" class="ck-tp-bab-link" title="Kembali ke kumpulan TP di Halaman Bab" onclick="window.navigasiHalaman(event, \'' + safeBabSlug + '\')">📘 ' + ckEsc(info.babTitle) + '</a>' +
                        '</div>' +
                        '<div style="display:flex; align-items:center; gap:8px;">' +
                            '<span id="ck-tp-save-badge" style="font-size:11px; font-weight:700; color:#bae6fd;">🔗 Sinkron dgn Bab</span>' +
                            '<button type="button" class="ck-tp-btn" onclick="window.ckSimpanSemuaTPBabSekarang()">💾 Simpan</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="ck-tp-body is-sub">' +
                        '<div id="ck-blist-' + ckEsc(info.pageKey) + '" class="ck-b-list">' +
                            window.ckBangunHtmlEditorBullets(info.pageKey, phSub, kodesSub) +
                        '</div>' +
                    '</div>' +
                '</div>';
        }

        wrap.style.display = 'block';
        requestAnimationFrame(window.ckSamakanLebarDenganContentBlock);
        setTimeout(window.ckSamakanLebarDenganContentBlock, 180);
        if (typeof window.a4JadwalkanRefresh === 'function') window.a4JadwalkanRefresh(100);
    };

    // =========================================================================
    // 6. CSS BERSIH (KODE 4.1 / 4.2 COPYABLE & READ-ONLY)
    // =========================================================================
    window.ckPasangCSS = function() {
        let oldCss = document.getElementById('page-cakupan-engine-css');
        if (oldCss) oldCss.remove();
        let st = document.createElement('style');
        st.id = 'page-cakupan-engine-css';
        st.textContent =
            '.ck-tp-outer{display:none;margin:0 auto 16px auto;box-sizing:border-box;font-family:Poppins,Quicksand,sans-serif;z-index:25;}' +
            'body.drawing-mode-active .ck-tp-outer,body.strict-mode-active .ck-tp-outer,body.a4-present-mode-active .ck-tp-outer{display:none !important;}' +
            '.ck-tp-card{background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 4px 14px rgba(15,23,42,0.08);overflow:hidden;}' +
            '.ck-tp-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 14px;background:linear-gradient(135deg,#0b3954 0%,#145374 100%);color:#ffffff;}' +
            '.ck-tp-head.is-sub{background:linear-gradient(135deg,#0369a1 0%,#0b3954 100%);}' +
            '.ck-tp-head-title{font-size:13px;font-weight:800;color:#fde047;}' +
            '.ck-tp-head-title span{color:#ffffff;}' +
            '.ck-tp-pill{font-size:10.5px;font-weight:700;padding:2px 9px;border-radius:999px;background:rgba(255,255,255,0.16);color:#f1f5f9;}' +
            '.ck-tp-bab-link{font-size:11px;font-weight:700;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,0.16);color:#ffffff;text-decoration:none;border:1px solid rgba(255,255,255,0.28);}' +
            '.ck-tp-bab-link:hover{background:#fde047;color:#0b3954;border-color:#fde047;}' +
            '.ck-tp-btn{border:none;border-radius:8px;padding:5px 11px;background:#16a34a;color:#ffffff;font-family:Poppins,sans-serif;font-size:11px;font-weight:800;cursor:pointer;}' +
            '.ck-tp-btn:hover{filter:brightness(1.08);}' +
            '.ck-tp-body{padding:12px 14px;display:flex;flex-direction:column;gap:9px;background:#f8fafc;}' +
            '.ck-tp-body.is-sub{background:#ffffff;padding:11px 14px;}' +
            '.ck-tp-edit-row,.ck-tp-read-row{display:flex;align-items:flex-start;gap:10px;background:#ffffff;border:1px solid #e2e8f0;border-radius:9px;padding:9px 11px;}' +
            '.ck-tp-num{min-width:24px;height:24px;border-radius:7px;background:#0b3954;color:#fde047;font-size:11px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px;}' +
            '.ck-tp-edit-col,.ck-tp-read-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;}' +
            '.ck-tp-sublink{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12.5px;font-weight:800;color:#0b3954;text-decoration:none;}' +
            '.ck-tp-sublink:hover{color:#0284c7;text-decoration:underline;}' +
            '.ck-tp-go{font-size:10.5px;font-weight:700;color:#0284c7;background:#e0f2fe;padding:1px 7px;border-radius:999px;text-decoration:none;}' +
            '.ck-b-list,.ck-tp-ro-list{display:flex;flex-direction:column;gap:5px;}' +
            '.ck-b-row,.ck-tp-ro-item{display:flex;align-items:center;gap:8px;}' +
            '.ck-tp-ro-item{align-items:flex-start;}' +
            /* Lencana Nomor Otomatis 4.1, 4.2 — Bisa Di-Copy, Tidak Bisa Diedit */
            '.ck-b-code{min-width:38px;padding:3px 7px;border-radius:6px;background:#e0f2fe;border:1px solid #7dd3fc;color:#0369a1;font-family:Poppins,monospace;font-size:11.5px;font-weight:800;text-align:center;flex-shrink:0;cursor:copy;user-select:all;-webkit-user-select:all;}' +
            '.ck-b-code:hover{background:#0284c7;color:#ffffff;border-color:#0284c7;}' +
            '.ck-b-inp{flex:1;min-width:0;box-sizing:border-box;padding:6px 10px;border:1px solid #cbd5e1;border-radius:7px;font-family:Quicksand,Poppins,sans-serif;font-size:12.5px;font-weight:600;color:#0f172a;background:#ffffff;outline:none;}' +
            '.ck-b-inp:focus{border-color:#0284c7;box-shadow:0 0 0 2px rgba(2,132,199,0.16);}' +
            '.ck-b-soal{border:1px solid #c4b5fd;background:#f3e8ff;color:#6d28d9;border-radius:6px;height:24px;padding:0 7px;font-family:Poppins,sans-serif;font-size:11px;font-weight:800;cursor:pointer;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;gap:3px;white-space:nowrap;}' +
            '.ck-b-soal:hover{background:#6d28d9;color:#ffffff;border-color:#6d28d9;}' +
            '.ck-b-soal.is-has{background:#dcfce7;color:#15803d;border-color:#86efac;}' +
            '.ck-b-soal.is-has:hover{background:#16a34a;color:#ffffff;border-color:#16a34a;}' +
            '.ck-b-del{border:none;background:#fee2e2;color:#dc2626;border-radius:6px;width:24px;height:24px;font-size:11px;font-weight:800;cursor:pointer;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;}' +
            '.ck-b-del:hover{background:#fecaca;}' +
            '.ck-b-foot{padding-left:46px;margin-top:2px;}' +
            '.ck-b-add{border:1px dashed #38bdf8;background:#f0f9ff;color:#0369a1;border-radius:7px;padding:3px 10px;font-family:Poppins,sans-serif;font-size:11px;font-weight:700;cursor:pointer;}' +
            '.ck-b-add:hover{background:#e0f2fe;}' +
            '.ck-tp-ro-txt{font-size:13px;font-weight:600;color:#1e293b;line-height:1.5;padding-top:1px;}' +
            'body.dark-mode-active .ck-tp-card,body.dark-mode-active .ck-tp-body.is-sub,body.dark-mode-active .ck-tp-edit-row,body.dark-mode-active .ck-tp-read-row{background:#1e293b !important;border-color:#334155 !important;}' +
            'body.dark-mode-active .ck-tp-body{background:#0f172a !important;}' +
            'body.dark-mode-active .ck-tp-sublink,body.dark-mode-active .ck-tp-ro-txt{color:#f1f5f9 !important;}' +
            'body.dark-mode-active .ck-b-inp{background:#0f172a !important;border-color:#475569 !important;color:#f8fafc !important;}' +
            'body.dark-mode-active .ck-b-code{background:#0c4a6e !important;border-color:#38bdf8 !important;color:#e0f2fe !important;}' +
            'body.dark-mode-active .ck-b-add{background:#0f172a !important;border-color:#0284c7 !important;color:#7dd3fc !important;}' +
            '@media print{.ck-tp-outer{display:none !important;}}';
        document.head.appendChild(st);
    };

    // =========================================================================
    // 7. PEMANTAU PERPINDAHAN HALAMAN & MODE PREVIEW
    // =========================================================================
    let _ckNavTimer = null;
    function ckPantauHalaman() {
        clearTimeout(_ckNavTimer);
        _ckNavTimer = setTimeout(function() {
            let wrap = document.getElementById('page-cakupan-panel-wrap');
            let info = window.ckDeteksiStrukturHalamanAktif();
            let isEdit = window.ckApakahAdminEditAktif();
            let subSig = (info.subList || []).map(function(s) { return s.slug + ':' + (s.hidden ? '1' : '0'); }).join(',');
            let sigBaru = info.tipe + '|' + (info.pageKey || '') + '|' + (isEdit ? 'E' : 'S') + '|' + subSig;

            if (wrap && wrap.contains(document.activeElement) && sigBaru === window.CK_STATE.activeRenderSig) {
                window.ckSamakanLebarDenganContentBlock();
                return;
            }

            if (sigBaru !== window.CK_STATE.activeRenderSig) {
                window.CK_STATE.activeRenderSig = sigBaru;
                window.ckRenderPanel();
            } else {
                window.ckSamakanLebarDenganContentBlock();
            }
        }, 120);
    }

    function ckPasangHookNavigasi() {
        if (!window._ckBreadcrumbHooked && typeof window.updateBreadcrumb === 'function') {
            window._ckBreadcrumbHooked = true;
            let origUB = window.updateBreadcrumb;
            window.updateBreadcrumb = function() {
                let ret = origUB.apply(this, arguments);
                ckPantauHalaman();
                return ret;
            };
        }
        if (!window._ckHistoryHooked) {
            window._ckHistoryHooked = true;
            ['pushState', 'replaceState'].forEach(function(fnName) {
                let orig = history[fnName];
                if (typeof orig === 'function') {
                    history[fnName] = function() {
                        let ret = orig.apply(this, arguments);
                        ckPantauHalaman();
                        return ret;
                    };
                }
            });
            window.addEventListener('popstate', ckPantauHalaman);
        }
    }

    function ckInit() {
        window.ckPasangCSS();
        window.ckMuatLokal();
        ckPasangHookNavigasi();
        window.ckSinkronDariFirebase(function() {
            window.CK_STATE.activeRenderSig = '';
            ckPantauHalaman();
            if (window.ckApakahAdminEditAktif()) {
                window.ckMuatBankLatihanUntukBadgeTP(function() {
                    window.CK_STATE.activeRenderSig = '';
                    ckPantauHalaman();
                });
            }
        });

        window.addEventListener('resize', window.ckSamakanLebarDenganContentBlock);
        window.addEventListener('mrd:blocks-updated', function() {
            setTimeout(window.ckSamakanLebarDenganContentBlock, 120);
        });
        new MutationObserver(ckPantauHalaman).observe(document.body, { attributes: true, attributeFilter: ['class'] });
        new MutationObserver(ckPantauHalaman).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

        let poll = 0;
        let t = setInterval(function() {
            poll++;
            ckPantauHalaman();
            if (poll >= 4) clearInterval(t);
        }, 500);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ckInit);
    else ckInit();
})();