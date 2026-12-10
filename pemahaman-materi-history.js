/* =========================================================================
   MODUL HISTORY "PEMAHAMAN MATERI" (RUANG LATIHAN + KUIS INLINE)
   - Otomatis menyisipkan item menu "📘 Pemahaman Materi" tepat di bawah
     "Nilai Saya" pada menu ⋮ (titik 3)
   - Merekam otomatis hasil pengerjaan dari:
     1. Ruang Latihan Mandiri (Bab, Level C1–C6, Benar/Salah, Skor %)
     2. Kuis Inline di dalam Halaman Materi (per Kuis / Bab)
   - Cloud Sync Firebase + LocalStorage + Ringkasan Penguasaan per Bab
   ========================================================================= */

(function() {
    window._pmHistoryCache = [];
    window._pmInlineSession = {};
    window._pmFilterSource = 'semua';

    window.pmGetUserKey = function() {
        let rawU = String(sessionStorage.getItem('username') || '').trim();
        return (typeof window.normalisasiUsernameSiswa === 'function')
            ? window.normalisasiUsernameSiswa(rawU)
            : rawU.toLowerCase();
    };

    window.pmGetGuru = function() {
        return (window.guruAktif || sessionStorage.getItem('guruTarget') || 'mahardika').toString().trim().toLowerCase();
    };

    window.pmLocalKey = function(uKey) {
        return 'pm_history_' + window.pmGetGuru() + '_' + (uKey || window.pmGetUserKey());
    };

    window.pmEsc = function(s) {
        return String(s === undefined || s === null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };

    window.pmFormatWaktu = function(ts) {
        let d = new Date(Number(ts) || Date.now());
        let p = function(n) { return String(n).padStart(2, '0'); };
        return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    };

    window.catatPemahamanMateriSiswa = function(entry) {
        let stat = sessionStorage.getItem('statusLogin');
        let uKey = window.pmGetUserKey();
        if ((stat !== 'siswa' && stat !== 'admin') || !uKey || uKey === 'tamu') return;

        let now = Date.now();
        let total = Math.max(1, Number(entry.total) || 1);
        let benar = Math.max(0, Math.min(total, Number(entry.benar) || 0));
        let salah = Math.max(0, total - benar);
        let skor = Math.round((benar / total) * 100);
        let recId = entry.id || ('pm_' + now + '_' + Math.floor(100 + Math.random() * 899));

        let rec = {
            id: recId,
            sumber: entry.sumber === 'inline' ? 'inline' : 'latihan',
            bab: String(entry.bab || 'Materi Umum').trim(),
            judul: String(entry.judul || entry.bab || 'Latihan Materi').trim(),
            level: String(entry.level || '').trim(),
            benar: benar,
            salah: salah,
            total: total,
            skor: skor,
            ts: now
        };

        let existingIdx = window._pmHistoryCache.findIndex(function(x) { return x && x.id === recId; });
        if (existingIdx !== -1) window._pmHistoryCache[existingIdx] = rec;
        else window._pmHistoryCache.unshift(rec);

        if (window._pmHistoryCache.length > 150) {
            window._pmHistoryCache = window._pmHistoryCache.slice(0, 150);
        }

        try { localStorage.setItem(window.pmLocalKey(uKey), JSON.stringify(window._pmHistoryCache)); } catch (e) {}

        if (stat === 'siswa' && uKey !== 'mahardika' && uKey !== 'sbd' && typeof window.tulisDataRestFirebase === 'function') {
            let path = 'data_guru/' + window.pmGetGuru() + '/pemahaman_materi/' + uKey + '/' + recId;
            window.tulisDataRestFirebase(path, rec, 'PUT');
        }
    };

    window.muatHistoryPemahamanMateri = function(forceRefresh, onDone) {
        let uKey = window.pmGetUserKey();
        if (!uKey) { if (onDone) onDone(); return; }

        try {
            let rawL = localStorage.getItem(window.pmLocalKey(uKey));
            if (rawL) {
                let arrL = JSON.parse(rawL);
                if (Array.isArray(arrL)) window._pmHistoryCache = arrL;
            }
        } catch (e) {}

        if (sessionStorage.getItem('statusLogin') === 'siswa' && typeof window.bacaDataRestFirebase === 'function') {
            let path = 'data_guru/' + window.pmGetGuru() + '/pemahaman_materi/' + uKey;
            window.bacaDataRestFirebase(path, function(val) {
                let serverArr = val ? (Array.isArray(val) ? val : Object.values(val)) : [];
                let map = {};
                serverArr.concat(window._pmHistoryCache || []).forEach(function(it) {
                    if (it && it.id) map[it.id] = it;
                });
                window._pmHistoryCache = Object.values(map).sort(function(a, b) {
                    return (Number(b.ts) || 0) - (Number(a.ts) || 0);
                }).slice(0, 150);
                try { localStorage.setItem(window.pmLocalKey(uKey), JSON.stringify(window._pmHistoryCache)); } catch (e) {}
                if (onDone) onDone();
            }, function() {
                if (onDone) onDone();
            }, { forceRefresh: Boolean(forceRefresh), ttlMs: forceRefresh ? 0 : 30000 });
        } else {
            if (onDone) onDone();
        }
    };

    window.pastikanModalPemahamanMateriAda = function() {
        if (document.getElementById('modal-pemahaman-materi')) return;
        let m = document.createElement('div');
        m.id = 'modal-pemahaman-materi';
        m.className = 'modal-overlay';
        m.onclick = function(e) { if (e.target === m) window.tutupModal('modal-pemahaman-materi'); };
        m.innerHTML =
            '<div class="modal-box" style="width:680px; max-width:95vw; max-height:88dvh; border-radius:14px; overflow:hidden;">' +
                '<div class="modal-header" style="background:linear-gradient(135deg,#0b3954,#0284c7); color:#ffffff;">' +
                    '<div>' +
                        '<h3 style="margin:0; font-size:16px;">📘 History Pemahaman Materi</h3>' +
                        '<div style="font-size:11px; color:#bae6fd; margin-top:2px;">Rekaman progres otomatis dari Ruang Latihan &amp; Kuis Inline di halaman materi.</div>' +
                    '</div>' +
                    '<button type="button" class="close-btn" style="color:#ffffff;" onclick="window.tutupModal(\'modal-pemahaman-materi\')">✕</button>' +
                '</div>' +
                '<div class="modal-body" id="pm-modal-body" style="background:#f8fafc; padding:14px;"></div>' +
            '</div>';
        document.body.appendChild(m);
    };

    window.bukaModalPemahamanMateri = function() {
        let stat = sessionStorage.getItem('statusLogin');
        if (stat !== 'siswa' && stat !== 'admin') {
            alert('🔒 Silakan login terlebih dahulu untuk melihat history Pemahaman Materi.');
            if (typeof window.bukaModalLoginSistem === 'function') window.bukaModalLoginSistem();
            return;
        }
        window.pastikanModalPemahamanMateriAda();
        if (typeof window.bukaModal === 'function') window.bukaModal('modal-pemahaman-materi');
        else document.getElementById('modal-pemahaman-materi').style.display = 'flex';
        window.renderModalPemahamanMateri();
        window.muatHistoryPemahamanMateri(false, function() {
            window.renderModalPemahamanMateri();
        });
    };

    window.renderModalPemahamanMateri = function() {
        let body = document.getElementById('pm-modal-body');
        if (!body) return;

        let all = Array.isArray(window._pmHistoryCache) ? window._pmHistoryCache : [];
        let filt = window._pmFilterSource || 'semua';
        let list = all.filter(function(x) {
            if (!x) return false;
            return filt === 'semua' || x.sumber === filt;
        });

        let totalSesi = all.length;
        let avgSkor = totalSesi > 0 ? Math.round(all.reduce(function(s, x) { return s + (Number(x.skor) || 0); }, 0) / totalSesi) : 0;

        // Ringkasan penguasaan per Bab
        let babMap = {};
        all.forEach(function(it) {
            let k = it.bab || 'Materi Umum';
            if (!babMap[k]) babMap[k] = { bab: k, sumSkor: 0, count: 0 };
            babMap[k].sumSkor += (Number(it.skor) || 0);
            babMap[k].count++;
        });
        let babArr = Object.values(babMap).map(function(b) {
            return { bab: b.bab, avg: Math.round(b.sumSkor / b.count), count: b.count };
        }).sort(function(a, b) { return b.avg - a.avg; });

        let babTerkuat = babArr[0] ? (babArr[0].bab + ' (' + babArr[0].avg + '%)') : '-';
        let babPerlu = (babArr.length > 0 && babArr[babArr.length - 1].avg < 75)
            ? (babArr[babArr.length - 1].bab + ' (' + babArr[babArr.length - 1].avg + '%)')
            : 'Semua Baik ✓';

        let tabBtn = function(key, label) {
            let act = (filt === key);
            return '<button type="button" onclick="window._pmFilterSource=\'' + key + '\'; window.renderModalPemahamanMateri();" style="border:1.5px solid ' + (act ? '#0284c7' : '#cbd5e1') + '; background:' + (act ? '#0284c7' : '#ffffff') + '; color:' + (act ? '#ffffff' : '#334155') + '; border-radius:999px; padding:5px 12px; font-size:11.5px; font-weight:800; cursor:pointer;">' + label + '</button>';
        };

        let itemsHtml = list.length === 0
            ? '<div style="text-align:center; padding:28px 14px; background:#ffffff; border:1.5px dashed #cbd5e1; border-radius:10px; color:#64748b; font-size:12.5px;">Belum ada riwayat pengerjaan untuk kategori ini.<br>Selesaikan soal di <b>Ruang Latihan</b> atau <b>Kuis Inline</b> pada halaman materi!</div>'
            : list.map(function(it) {
                let col = it.skor >= 75 ? '#16a34a' : (it.skor >= 50 ? '#d97706' : '#dc2626');
                let bgStatus = it.skor >= 75 ? '#dcfce7' : (it.skor >= 50 ? '#fef3c7' : '#fee2e2');
                let lblStatus = it.skor >= 75 ? '✅ Paham' : (it.skor >= 50 ? '⚡ Cukup' : '🔁 Perlu Ulang');
                let srcBadge = it.sumber === 'inline'
                    ? '<span style="background:#f3e8ff; color:#7e22ce; padding:2px 7px; border-radius:8px; font-size:10px; font-weight:800;">📝 Kuis Inline</span>'
                    : '<span style="background:#e0f2fe; color:#0369a1; padding:2px 7px; border-radius:8px; font-size:10px; font-weight:800;">🚀 Ruang Latihan' + (it.level ? (' • ' + window.pmEsc(it.level)) : '') + '</span>';

                return '<div style="background:#ffffff; border:1px solid #e2e8f0; border-left:4px solid ' + col + '; border-radius:10px; padding:10px 12px; display:flex; flex-direction:column; gap:6px;">' +
                    '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">' +
                        '<div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">' + srcBadge + '<span style="background:' + bgStatus + '; color:' + col + '; padding:2px 7px; border-radius:8px; font-size:10px; font-weight:800;">' + lblStatus + '</span></div>' +
                        '<span style="font-size:10.5px; color:#64748b; font-weight:600;">🕒 ' + window.pmFormatWaktu(it.ts) + '</span>' +
                    '</div>' +
                    '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">' +
                        '<div style="min-width:0;">' +
                            '<div style="font-size:13px; font-weight:800; color:#0f172a; word-break:break-word;">' + window.pmEsc(it.judul) + '</div>' +
                            '<div style="font-size:11px; color:#475569;">Bab: <b>' + window.pmEsc(it.bab) + '</b> • ✅ Benar: <b>' + it.benar + '</b> • ❌ Salah: <b>' + it.salah + '</b> (' + it.total + ' soal)</div>' +
                        '</div>' +
                        '<div style="font-size:18px; font-weight:900; color:' + col + '; flex-shrink:0;">' + it.skor + '%</div>' +
                    '</div>' +
                    '<div style="width:100%; height:7px; background:#e2e8f0; border-radius:999px; overflow:hidden;"><div style="width:' + it.skor + '%; height:100%; background:' + col + ';"></div></div>' +
                '</div>';
            }).join('');

        body.innerHTML =
            '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(135px,1fr)); gap:8px; margin-bottom:12px;">' +
                '<div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:9px 11px;"><div style="font-size:10.5px; color:#64748b; font-weight:700;">Total Sesi</div><div style="font-size:18px; font-weight:900; color:#0b3954;">' + totalSesi + '</div></div>' +
                '<div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:9px 11px;"><div style="font-size:10.5px; color:#64748b; font-weight:700;">Rata-rata Paham</div><div style="font-size:18px; font-weight:900; color:#0284c7;">' + avgSkor + '%</div></div>' +
                '<div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:9px 11px;"><div style="font-size:10.5px; color:#64748b; font-weight:700;">Bab Terkuat</div><div style="font-size:11.5px; font-weight:800; color:#15803d; margin-top:3px;">' + window.pmEsc(babTerkuat) + '</div></div>' +
                '<div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:9px 11px;"><div style="font-size:10.5px; color:#64748b; font-weight:700;">Fokus Ulang</div><div style="font-size:11.5px; font-weight:800; color:#d97706; margin-top:3px;">' + window.pmEsc(babPerlu) + '</div></div>' +
            '</div>' +
            '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">' +
                '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
                    tabBtn('semua', '📋 Semua (' + all.length + ')') +
                    tabBtn('latihan', '🚀 Ruang Latihan') +
                    tabBtn('inline', '📝 Kuis Inline') +
                '</div>' +
                '<button type="button" onclick="window.muatHistoryPemahamanMateri(true, window.renderModalPemahamanMateri)" style="border:1px solid #cbd5e1; background:#ffffff; color:#334155; border-radius:8px; padding:5px 10px; font-size:11px; font-weight:700; cursor:pointer;">🔄 Segarkan</button>' +
            '</div>' +
            '<div style="display:flex; flex-direction:column; gap:8px;">' + itemsHtml + '</div>';
    };

    // 1. SISIPKAN MENU "📘 Pemahaman Materi" TEPAT DI BAWAH "Nilai Saya" PADA MENU ⋮ (TITIK 3)
    window.sisipkanMenuPemahamanMateri = function() {
        if (document.getElementById('menu-item-pemahaman-materi')) return;

        let kandidat = Array.from(document.querySelectorAll('button, a, div, li')).filter(function(el) {
            if (!el || el.children.length > 2) return false;
            let oc = String(el.getAttribute('onclick') || '');
            let txt = String(el.textContent || '').trim();
            return oc.indexOf('bukaModalNilaiSaya') !== -1 || /^📊?\s*Nilai Saya$/i.test(txt);
        });

        let targetNilai = kandidat[0];
        if (!targetNilai || !targetNilai.parentNode) return;

        let btn = document.createElement(targetNilai.tagName === 'A' ? 'a' : 'button');
        btn.id = 'menu-item-pemahaman-materi';
        btn.className = targetNilai.className;
        if (targetNilai.getAttribute('style')) btn.setAttribute('style', targetNilai.getAttribute('style'));
        if (btn.tagName === 'BUTTON') btn.type = 'button';
        btn.innerHTML = '📘 Pemahaman Materi';
        btn.onclick = function(e) {
            if (e) e.preventDefault();
            // Tutup dropdown menu titik 3 jika sedang terbuka
            let dd = btn.closest('.dropdown-menu, [id*="menu"], [class*="dropdown"]');
            if (dd && dd.style && dd.style.display !== 'none' && dd !== document.body) {
                dd.style.display = 'none';
            }
            window.bukaModalPemahamanMateri();
        };
        targetNilai.parentNode.insertBefore(btn, targetNilai.nextSibling);
    };

    // 2. HOOK OTOMATIS RUANG LATIHAN
    function pasangHookRuangLatihanPM() {
        if (typeof window.cekSelesaiLatihan === 'function' && !window.cekSelesaiLatihan._pmHooked) {
            let origCek = window.cekSelesaiLatihan;
            window.cekSelesaiLatihan = function() {
                let sesi = window.sesiLatihanSiswa;
                let sudahSebelum = Boolean(sesi && sesi.hasilSudahTampil);
                let res = origCek.apply(this, arguments);
                if (sesi && sesi.hasilSudahTampil && !sudahSebelum) {
                    let total = Array.isArray(sesi.soal) ? sesi.soal.length : 0;
                    let benar = Number(sesi.skorTotal) || 0;
                    if (total > 0) {
                        window.catatPemahamanMateriSiswa({
                            sumber: 'latihan',
                            bab: sesi.bab || 'Latihan Mandiri',
                            judul: 'Latihan ' + (sesi.bab || 'Mandiri'),
                            level: sesi.kesulitan || '',
                            benar: benar,
                            total: total
                        });
                    }
                }
                return res;
            };
            window.cekSelesaiLatihan._pmHooked = true;
        }
    }

    // 3. PELACAK OTOMATIS KUIS INLINE DI HALAMAN MATERI
    document.addEventListener('click', function(e) {
        if (window.isStrictUjianActive || window.sesiLatihanSiswa) return;
        let opt = e.target && e.target.closest ? e.target.closest('.quiz-container .quiz-option-btn') : null;
        if (!opt) return;
        let qBox = opt.closest('.quiz-container');
        if (!qBox) return;

        setTimeout(function() {
            let cards = qBox.querySelectorAll('.quiz-question-card');
            if (cards.length === 0) return;

            let terjawab = 0, benar = 0;
            cards.forEach(function(c) {
                let okEl = c.querySelector('.quiz-option-btn.selected-correct');
                let errEl = c.querySelector('.quiz-option-btn.selected-wrong');
                if (okEl || errEl) {
                    terjawab++;
                    if (okEl && !errEl) benar++;
                }
            });
            if (terjawab === 0) return;

            let titleEl = qBox.querySelector('.quiz-title');
            let judulKuis = titleEl ? titleEl.textContent.trim() : 'Kuis Materi';
            let babJudul = (document.getElementById('header-title-text') && document.getElementById('header-title-text').textContent.trim()) ||
                           (window.activeBabId || 'Materi');

            if (!qBox.getAttribute('data-pm-session-id')) {
                qBox.setAttribute('data-pm-session-id', 'pm_inl_' + Date.now() + '_' + Math.floor(Math.random() * 999));
            }
            window.catatPemahamanMateriSiswa({
                id: qBox.getAttribute('data-pm-session-id'),
                sumber: 'inline',
                bab: babJudul,
                judul: judulKuis,
                benar: benar,
                total: cards.length
            });
        }, 180);
    }, false);

    document.addEventListener('DOMContentLoaded', function() {
        window.sisipkanMenuPemahamanMateri();
        pasangHookRuangLatihanPM();
        setTimeout(window.sisipkanMenuPemahamanMateri, 600);
        setTimeout(pasangHookRuangLatihanPM, 600);
    });
})();