/* =========================================================================
   MESIN RUANG LATIHAN & RUANG UJIAN MODE FOKUS (1 SOAL / HALAMAN)
   - Fullscreen 1 Soal per Layar + Navigasi Keyboard (← / →)
   - Ruang Latihan: Koreksi langsung (Hijau/Merah) + Pembahasan + Bonus XP
   - Ruang Ujian: Mode Ketat murni (tanpa koreksi & tanpa pembahasan)
   - Admin: Toggle [👁️ Mode Preview] vs [✏️ Mode Edit (Daftar Semua Soal)]
   - Layar HP & Desktop: Bar Navigasi Bawah kompak (stay di bawah) & bisa digelar
   ========================================================================= */

(function() {
    window._cbtFocus = {
        activeMode: null,       // 'latihan' | 'ujian' | null
        adminViewMode: 'preview', // 'preview' | 'edit'
        latIdx: 0,
        ujianIdx: 0,
        drawerOpen: false
    };

    window.cbtFocusEsc = function(str) {
        return String(str === undefined || str === null ? '' : str)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };

    window.cbtFocusPasangCSS = function() {
        if (document.getElementById('cbt-focus-mode-css')) return;
        let st = document.createElement('style');
        st.id = 'cbt-focus-mode-css';
        st.textContent =
            /* Panggung Utama Mode 1 Soal/Halaman */
            'body.cbt-focus-active #ujian-strict-room { padding: 12px 12px 92px 12px !important; background: #0f172a !important; color: #f8fafc; }' +
            'body.cbt-focus-active #ujian-strict-room > div:has(#ujian-judul-ui) { max-width: 820px !important; margin: 0 auto 8px auto !important; padding-top: 0 !important; }' +
            'body.cbt-focus-active #ujian-judul-ui { font-size: 16px !important; line-height: 1.3 !important; color: #f8fafc !important; margin: 0 0 2px 0 !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }' +
            'body.cbt-focus-active #ujian-strict-subtitle { font-size: 11px !important; color: #94a3b8 !important; margin: 0 !important; font-weight: 600 !important; }' +
            'body.cbt-focus-active #btn-toggle-cbt-nav, body.cbt-focus-active #cbt-nav-drawer { display: none !important; }' +
            'body.cbt-focus-active #ujian-timer-fixed { top: 10px !important; left: auto !important; right: 14px !important; transform: none !important; font-size: 16px !important; padding: 6px 14px !important; z-index: 100020 !important; }' +

            '.cf-wrap { max-width: 820px; margin: 0 auto; font-family: "Poppins", sans-serif; display: flex; flex-direction: column; gap: 12px; }' +
            '.cf-topbar { background: linear-gradient(135deg, #0b3954, #145374); color: #ffffff; border-radius: 14px; padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; border: 1px solid rgba(56,189,248,0.3); box-shadow: 0 8px 24px rgba(0,0,0,0.28); }' +
            '.cf-topbar.is-ujian { background: linear-gradient(135deg, #7f1d1d, #b91c1c); border-color: rgba(252,165,165,0.35); padding-right: 112px; }' +
            '.cf-title-col { min-width: 0; flex: 1; }' +
            '.cf-title { margin: 0; font-size: 15px; font-weight: 800; color: #ffffff; line-height: 1.3; word-break: break-word; }' +
            '.cf-sub { font-size: 11px; color: #bae6fd; margin-top: 2px; }' +
            '.cf-topbar.is-ujian .cf-sub { color: #fecaca; }' +
            '.cf-top-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }' +
            '.cf-top-btn { border: 1px solid rgba(255,255,255,0.28); background: rgba(255,255,255,0.14); color: #ffffff; border-radius: 999px; padding: 5px 12px; font-family: "Poppins", sans-serif; font-size: 11px; font-weight: 700; cursor: pointer; white-space: nowrap; }' +
            '.cf-top-btn:hover { background: rgba(255,255,255,0.26); }' +
            '.cf-top-btn.is-exit { background: #dc2626; border-color: #f87171; }' +

            /* Bar Toggle Admin Preview / Edit */
            '.cf-admin-bar { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 8px 12px; display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }' +
            '.cf-admin-tabs { display: inline-flex; background: #0f172a; padding: 3px; border-radius: 9px; border: 1px solid #334155; gap: 3px; }' +
            '.cf-admin-tab { border: none; background: transparent; color: #cbd5e1; padding: 6px 13px; border-radius: 7px; font-family: "Poppins", sans-serif; font-size: 11.5px; font-weight: 800; cursor: pointer; }' +
            '.cf-admin-tab.is-active { background: #38bdf8; color: #0b3954; }' +

            /* Kartu 1 Soal Penuh */
            '.cf-card { background: #ffffff; color: #0f172a; border-radius: 16px; padding: 22px 24px; box-shadow: 0 14px 36px rgba(0,0,0,0.32); border: 1px solid #e2e8f0; }' +
            '.cf-qhead { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding-bottom: 10px; margin-bottom: 14px; border-bottom: 1.5px dashed #e2e8f0; }' +
            '.cf-qnum-pill { font-size: 13px; font-weight: 800; color: #0b3954; }' +
            '.cf-qbadges { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }' +
            '.cf-badge { font-size: 10.5px; font-weight: 800; padding: 3px 10px; border-radius: 999px; background: #e0f2fe; color: #0369a1; border: 1px solid #7dd3fc; }' +
            '.cf-badge.is-ok { background: #dcfce7; color: #15803d; border-color: #86efac; }' +
            '.cf-badge.is-err { background: #fee2e2; color: #dc2626; border-color: #fca5a5; }' +
            '.cf-qtext { font-size: 16px; font-weight: 600; color: #0f172a; line-height: 1.65; margin-bottom: 18px; word-break: break-word; }' +
            '.cf-qtext img { max-width: 100%; height: auto; border-radius: 8px; margin: 8px 0; }' +

            /* Opsi Jawaban */
            '.cf-opts { display: flex; flex-direction: column; gap: 9px; }' +
            '.cf-opt { width: 100%; text-align: left; background: #f8fafc; border: 2px solid #cbd5e1; border-radius: 11px; padding: 12px 15px; font-family: "Poppins", sans-serif; font-size: 14px; font-weight: 600; color: #1e293b; cursor: pointer; display: flex; align-items: flex-start; gap: 10px; transition: 0.14s; box-sizing: border-box; }' +
            '.cf-opt:hover:not(:disabled) { border-color: #38bdf8; background: #f0f9ff; }' +
            '.cf-opt:disabled { cursor: not-allowed; }' +
            '.cf-opt-key { min-width: 27px; height: 27px; border-radius: 8px; background: #e2e8f0; color: #334155; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; flex-shrink: 0; }' +
            '.cf-opt.is-picked { border-color: #0284c7; background: #e0f2fe; color: #0b3954; font-weight: 700; }' +
            '.cf-opt.is-picked .cf-opt-key { background: #0284c7; color: #ffffff; }' +
            '.cf-opt.is-correct { border-color: #16a34a !important; background: #dcfce7 !important; color: #14532d !important; font-weight: 700; }' +
            '.cf-opt.is-correct .cf-opt-key { background: #16a34a !important; color: #ffffff !important; }' +
            '.cf-opt.is-wrong { border-color: #dc2626 !important; background: #fee2e2 !important; color: #7f1d1d !important; font-weight: 700; }' +
            '.cf-opt.is-wrong .cf-opt-key { background: #dc2626 !important; color: #ffffff !important; }' +
            '.cf-opt.is-dim { opacity: 0.58; }' +

            '.cf-input { width: 100%; padding: 13px 15px; border: 2px solid #0284c7; border-radius: 11px; font-family: "Poppins", sans-serif; font-size: 15px; font-weight: 600; color: #0f172a; box-sizing: border-box; outline: none; background: #ffffff; }' +
            '.cf-input.is-correct { background: #dcfce7; border-color: #16a34a; color: #14532d; }' +
            '.cf-input.is-wrong { background: #fee2e2; border-color: #dc2626; color: #7f1d1d; }' +
            '.cf-action-btn { border: none; border-radius: 10px; padding: 10px 18px; background: #16a34a; color: #ffffff; font-family: "Poppins", sans-serif; font-size: 13px; font-weight: 800; cursor: pointer; margin-top: 10px; }' +
            '.cf-bahas { margin-top: 16px; padding: 14px 16px; background: #eff6ff; border: 1px solid #bfdbfe; border-left: 5px solid #0284c7; border-radius: 10px; font-size: 13px; color: #1e293b; line-height: 1.55; }' +

            /* Dock Navigasi Bawah Kompak (Stay di Bawah, Mode Kecil, Bisa Digelar) */
            '#cbt-focus-nav-backdrop { display: none; position: fixed; inset: 0; background: rgba(15,23,42,0.58); backdrop-filter: blur(2px); z-index: 100030; }' +
            '#cbt-focus-nav-backdrop.is-open { display: block; }' +
            '#cbt-focus-nav-sheet { position: fixed; left: 50%; bottom: 58px; transform: translate(-50%, 125%); width: min(680px, 96vw); max-height: 62dvh; background: #1e293b; color: #f8fafc; border: 1.5px solid #38bdf8; border-radius: 16px 16px 12px 12px; box-shadow: 0 -10px 34px rgba(0,0,0,0.5); z-index: 100040; display: flex; flex-direction: column; transition: transform 0.24s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s; opacity: 0; pointer-events: none; overflow: hidden; font-family: "Poppins", sans-serif; }' +
            '#cbt-focus-nav-sheet.is-open { transform: translate(-50%, 0); opacity: 1; pointer-events: auto; }' +
            '.cf-sheet-head { padding: 10px 14px; background: #0f172a; border-bottom: 1px solid #334155; display: flex; align-items: center; justify-content: space-between; gap: 8px; }' +
            '.cf-sheet-legend { display: flex; gap: 10px; flex-wrap: wrap; font-size: 10.5px; color: #cbd5e1; padding: 7px 14px; background: rgba(15,23,42,0.55); border-bottom: 1px solid #334155; }' +
            '.cf-sheet-grid { padding: 12px 14px; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(40px, 1fr)); gap: 7px; -webkit-overflow-scrolling: touch; }' +
            '.cf-num-btn { height: 38px; border-radius: 9px; border: 1.5px solid #475569; background: #0f172a; color: #e2e8f0; font-family: "Poppins", sans-serif; font-size: 12px; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; }' +
            '.cf-num-btn.is-answered { background: #0284c7; border-color: #38bdf8; color: #ffffff; }' +
            '.cf-num-btn.is-ok { background: #16a34a; border-color: #4ade80; color: #ffffff; }' +
            '.cf-num-btn.is-err { background: #dc2626; border-color: #f87171; color: #ffffff; }' +
            '.cf-num-btn.is-current { box-shadow: 0 0 0 2.5px #facc15; border-color: #facc15; transform: scale(1.06); }' +
            '.cf-sheet-foot { padding: 10px 14px; background: #0f172a; border-top: 1px solid #334155; display: flex; justify-content: center; }' +

            '#cbt-focus-bottom-dock { position: fixed; left: 0; right: 0; bottom: 0; z-index: 100045; background: rgba(15,23,42,0.96); backdrop-filter: blur(10px); border-top: 1.5px solid rgba(56,189,248,0.38); padding: 7px 10px max(7px, env(safe-area-inset-bottom)) 10px; display: flex; justify-content: center; font-family: "Poppins", sans-serif; box-shadow: 0 -4px 18px rgba(0,0,0,0.4); }' +
            '.cf-dock-inner { width: 100%; max-width: 820px; display: flex; align-items: center; justify-content: space-between; gap: 8px; }' +
            '.cf-dock-navbtn { border: 1px solid rgba(255,255,255,0.22); background: rgba(255,255,255,0.12); color: #ffffff; border-radius: 10px; padding: 8px 13px; font-family: "Poppins", sans-serif; font-size: 12px; font-weight: 800; cursor: pointer; white-space: nowrap; }' +
            '.cf-dock-navbtn:disabled { opacity: 0.35; cursor: not-allowed; }' +
            '.cf-dock-navbtn.is-next { background: #38bdf8; color: #0b3954; border-color: #38bdf8; }' +
            '.cf-dock-navbtn.is-submit { background: linear-gradient(135deg, #16a34a, #22c55e); color: #ffffff; border-color: #4ade80; }' +
            '.cf-dock-center { flex: 1; min-width: 0; border: 1px solid rgba(148,163,184,0.38); background: #1e293b; color: #f8fafc; border-radius: 10px; padding: 7px 10px; font-family: "Poppins", sans-serif; font-size: 11.5px; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }' +
            '.cf-dock-center:hover { border-color: #38bdf8; background: #26354d; }' +

            '@media (max-width: 640px) {' +
                'body.cbt-focus-active #ujian-strict-room { padding: 10px 8px 82px 8px !important; }' +
                '.cf-card { padding: 15px 14px; border-radius: 13px; }' +
                '.cf-qtext { font-size: 14.5px; margin-bottom: 14px; }' +
                '.cf-opt { font-size: 13px; padding: 10px 12px; }' +
                '.cf-topbar { padding: 10px 12px; }' +
                '.cf-topbar.is-ujian { padding-right: 104px; }' +
                '.cf-title { font-size: 13.5px; }' +
                '.cf-dock-navbtn { padding: 8px 10px; font-size: 11.5px; }' +
                '.cf-dock-center { font-size: 11px; padding: 7px 8px; }' +
            '}';
        document.head.appendChild(st);
    };

    window.cbtFocusHapusDock = function() {
        document.body.classList.remove('cbt-focus-active');
        window._cbtFocus.activeMode = null;
        window._cbtFocus.drawerOpen = false;
        ['cbt-focus-bottom-dock', 'cbt-focus-nav-sheet', 'cbt-focus-nav-backdrop'].forEach(function(id) {
            let el = document.getElementById(id);
            if (el) el.remove();
        });
    };

    window.cbtFocusToggleDrawer = function(forceOpen) {
        let next = (typeof forceOpen === 'boolean') ? forceOpen : !window._cbtFocus.drawerOpen;
        window._cbtFocus.drawerOpen = next;
        let bd = document.getElementById('cbt-focus-nav-backdrop');
        let sh = document.getElementById('cbt-focus-nav-sheet');
        let arr = document.getElementById('cf-dock-arrow');
        if (bd) bd.classList.toggle('is-open', next);
        if (sh) sh.classList.toggle('is-open', next);
        if (arr) arr.innerText = next ? '▾' : '▴';
    };

    window.cbtFocusSetAdminView = function(modeBaru) {
        window._cbtFocus.adminViewMode = (modeBaru === 'edit') ? 'edit' : 'preview';
        window._cbtFocus.drawerOpen = false;
        if (window._cbtFocus.activeMode === 'latihan') {
            window.cbtFocusRenderLatihan(false);
        } else if (window._cbtFocus.activeMode === 'ujian') {
            window.cbtFocusRenderUjian(false);
        }
    };

    window.cbtFocusLompatSoal = function(idx) {
        let mode = window._cbtFocus.activeMode;
        if (mode === 'latihan' && window.sesiLatihanSiswa) {
            let total = (window.sesiLatihanSiswa.soal || []).length;
            if (idx < 0 || idx >= total) return;
            window._cbtFocus.latIdx = idx;
            window._cbtFocus.drawerOpen = false;
            window.cbtFocusRenderLatihan(false);
        } else if (mode === 'ujian' && window.sesiUjianSiswa) {
            let total = (window.sesiUjianSiswa.soal || []).length;
            if (idx < 0 || idx >= total) return;
            window._cbtFocus.ujianIdx = idx;
            window._cbtFocus.drawerOpen = false;
            window.cbtFocusRenderUjian(false);
        }
        let room = document.getElementById('ujian-strict-room');
        if (room) room.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.cbtFocusRenderDock = function(mode, total, curIdx) {
        let isLat = (mode === 'latihan');
        let terjawab = 0;
        let numsHtml = '';

        for (let i = 0; i < total; i++) {
            let cls = 'cf-num-btn';
            if (isLat && window.sesiLatihanSiswa) {
                let done = Boolean(window.sesiLatihanSiswa.statusJawab && window.sesiLatihanSiswa.statusJawab[i]);
                let ok = Boolean(window.sesiLatihanSiswa.hasilBenar && window.sesiLatihanSiswa.hasilBenar[i]);
                if (done) {
                    terjawab++;
                    cls += ok ? ' is-ok' : ' is-err';
                }
            } else if (!isLat && window.sesiUjianSiswa) {
                let ans = (window.sesiUjianSiswa.jawaban || {})[i];
                let done = ans !== undefined && ans !== null && String(ans).trim() !== '' && (!Array.isArray(ans) || ans.length > 0);
                if (done) {
                    terjawab++;
                    cls += ' is-answered';
                }
            }
            if (i === curIdx) cls += ' is-current';
            numsHtml += '<button type="button" class="' + cls + '" onclick="window.cbtFocusLompatSoal(' + i + ')">' + (i + 1) + '</button>';
        }

        let bd = document.getElementById('cbt-focus-nav-backdrop');
        if (!bd) {
            bd = document.createElement('div');
            bd.id = 'cbt-focus-nav-backdrop';
            bd.onclick = function() { window.cbtFocusToggleDrawer(false); };
            document.body.appendChild(bd);
        }

        let sh = document.getElementById('cbt-focus-nav-sheet');
        if (!sh) {
            sh = document.createElement('div');
            sh.id = 'cbt-focus-nav-sheet';
            document.body.appendChild(sh);
        }

        let legendHtml = isLat
            ? '<span>🟢 Benar</span><span>🔴 Salah</span><span>⬜ Belum</span><span>🟡 Aktif</span>'
            : '<span>🔵 Terjawab</span><span>⬜ Belum</span><span>🟡 Aktif</span>';

        let sheetFootHtml = !isLat
            ? '<div class="cf-sheet-foot"><button type="button" class="cf-dock-navbtn is-submit" style="width:100%; max-width:340px; padding:10px;" onclick="window.cbtFocusToggleDrawer(false); window.kumpulkanUjianSiswa();">📥 Kumpulkan Jawaban Sekarang (' + terjawab + '/' + total + ')</button></div>'
            : (terjawab === total && total > 0
                ? '<div class="cf-sheet-foot"><button type="button" class="cf-dock-navbtn is-submit" style="width:100%; max-width:340px; padding:10px;" onclick="window.cbtFocusToggleDrawer(false); window.bukaModal(\'modal-quiz-result\');">📊 Lihat Skor &amp; Lanjut Level</button></div>'
                : '');

        sh.innerHTML =
            '<div class="cf-sheet-head">' +
                '<strong style="font-size:12.5px;">🔢 Navigasi Nomor Soal (' + terjawab + '/' + total + ' Terjawab)</strong>' +
                '<button type="button" style="background:#334155; color:#fff; border:none; border-radius:7px; padding:4px 10px; font-size:11px; font-weight:800; cursor:pointer;" onclick="window.cbtFocusToggleDrawer(false)">✕ Tutup</button>' +
            '</div>' +
            '<div class="cf-sheet-legend">' + legendHtml + '</div>' +
            '<div class="cf-sheet-grid">' + numsHtml + '</div>' +
            sheetFootHtml;

        let dock = document.getElementById('cbt-focus-bottom-dock');
        if (!dock) {
            dock = document.createElement('div');
            dock.id = 'cbt-focus-bottom-dock';
            document.body.appendChild(dock);
        }

        let isFirst = (curIdx <= 0);
        let isLast = (curIdx >= total - 1);
        let rightBtnHtml = '';
        if (!isLast) {
            rightBtnHtml = '<button type="button" class="cf-dock-navbtn is-next" onclick="window.cbtFocusLompatSoal(' + (curIdx + 1) + ')">Next ▶</button>';
        } else if (!isLat) {
            rightBtnHtml = '<button type="button" class="cf-dock-navbtn is-submit" onclick="window.kumpulkanUjianSiswa()">📥 Kumpul</button>';
        } else if (terjawab === total && total > 0) {
            rightBtnHtml = '<button type="button" class="cf-dock-navbtn is-submit" onclick="window.bukaModal(\'modal-quiz-result\')">📊 Hasil</button>';
        } else {
            rightBtnHtml = '<button type="button" class="cf-dock-navbtn" disabled>Selesai</button>';
        }

        dock.innerHTML =
            '<div class="cf-dock-inner">' +
                '<button type="button" class="cf-dock-navbtn" onclick="window.cbtFocusLompatSoal(' + (curIdx - 1) + ')" ' + (isFirst ? 'disabled' : '') + '>◀ Prev</button>' +
                '<button type="button" class="cf-dock-center" onclick="window.cbtFocusToggleDrawer()">' +
                    '<span>📋 ' + (curIdx + 1) + '/' + total + '</span>' +
                    '<span style="opacity:0.45;">•</span>' +
                    '<span style="color:#7dd3fc;">' + terjawab + ' dijawab</span>' +
                    '<span id="cf-dock-arrow" style="color:#facc15;">' + (window._cbtFocus.drawerOpen ? '▾' : '▴') + '</span>' +
                '</button>' +
                rightBtnHtml +
            '</div>';

        bd.classList.toggle('is-open', window._cbtFocus.drawerOpen);
        sh.classList.toggle('is-open', window._cbtFocus.drawerOpen);
    };

    window.cbtFocusTypeset = function() {
        let cont = document.getElementById('ujian-strict-container');
        if (cont && window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
            window.MathJax.typesetPromise([cont]).catch(function() {});
        }
    };

    // =========================================================================
    // 1. RENDER RUANG LATIHAN (1 SOAL/HALAMAN + KOREKSI & PEMBAHASAN LANGSUNG)
    // =========================================================================
    window.cbtFocusRenderLatihan = function(isFreshSession) {
        let sesi = window.sesiLatihanSiswa;
        let container = document.getElementById('ujian-strict-container');
        if (!sesi || !container) return;

        window.cbtFocusPasangCSS();
        window._cbtFocus.activeMode = 'latihan';
        let isAdmin = (sessionStorage.getItem('statusLogin') === 'admin');
        let soalArr = sesi.soal || [];

        if (isFreshSession || !Array.isArray(sesi.statusJawab) || sesi.statusJawab.length !== soalArr.length) {
            sesi.statusJawab = new Array(soalArr.length).fill(false);
            sesi.hasilBenar = new Array(soalArr.length).fill(false);
            sesi.skorTotal = 0;
            sesi.hasilSudahTampil = false;
            sesi.minigameTriggeredMap = {};
            window._cbtFocus.latIdx = 0;
            window._cbtFocus.drawerOpen = false;
            if (!isAdmin) window._cbtFocus.adminViewMode = 'preview';
        }

        let useEditList = (isAdmin && window._cbtFocus.adminViewMode === 'edit');
        if (useEditList && typeof window._origRenderSoalLatihanSiswa === 'function') {
            window.cbtFocusHapusDock();
            window._cbtFocus.activeMode = 'latihan';
            window._origRenderSoalLatihanSiswa();
            let adminStrip =
                '<div class="cf-admin-bar" style="max-width:800px; margin:0 auto 14px auto;">' +
                    '<div class="cf-admin-tabs">' +
                        '<button type="button" class="cf-admin-tab" onclick="window.cbtFocusSetAdminView(\'preview\')">👁️ Mode Preview (1 Soal/Hal)</button>' +
                        '<button type="button" class="cf-admin-tab is-active" onclick="window.cbtFocusSetAdminView(\'edit\')">✏️ Mode Edit (Semua Soal)</button>' +
                    '</div>' +
                    '<span style="font-size:11px; color:#cbd5e1;">Klik teks soal/opsi untuk mengedit langsung</span>' +
                '</div>';
            container.insertAdjacentHTML('afterbegin', adminStrip);
            return;
        }

        document.body.classList.add('cbt-focus-active');
        let total = soalArr.length;
        if (window._cbtFocus.latIdx >= total) window._cbtFocus.latIdx = Math.max(0, total - 1);
        let idx = window._cbtFocus.latIdx;
        let q = soalArr[idx];
        if (!q) return;

        let judulCetak = ((sesi.bab || 'LATIHAN') + ' ' + (sesi.mapel || '') + ' ' + (sesi.kelas || '')).trim().replace(/'/g, "\\'");
        let done = Boolean(sesi.statusJawab[idx]);
        let isOk = Boolean(sesi.hasilBenar[idx]);
        let ans = sesi.jawaban ? sesi.jawaban[idx] : undefined;
        let opsiArr = Array.isArray(q.options) ? q.options : [];
        let kunciArr = Array.isArray(q.correct) ? q.correct : [];
        let kunciUpper = (typeof window.normalisasiKunciPGK === 'function')
            ? window.normalisasiKunciPGK(kunciArr, opsiArr)
            : kunciArr.map(function(k) { return String(k).toUpperCase().trim().charAt(0); });

        let adminBarHtml = isAdmin
            ? '<div class="cf-admin-bar">' +
                  '<div class="cf-admin-tabs">' +
                      '<button type="button" class="cf-admin-tab is-active" onclick="window.cbtFocusSetAdminView(\'preview\')">👁️ Mode Preview (1 Soal/Hal)</button>' +
                      '<button type="button" class="cf-admin-tab" onclick="window.cbtFocusSetAdminView(\'edit\')">✏️ Mode Edit (Semua Soal)</button>' +
                  '</div>' +
                  '<span style="font-size:11px; color:#7dd3fc;">Pratinjau tampilan siswa</span>' +
              '</div>'
            : '';

        let bodyInputHtml = '';
        if (q.type === 'IS' || q.type === 'Essay' || opsiArr.length === 0) {
            let valStr = window.cbtFocusEsc(typeof ans === 'string' ? ans : '');
            let inpCls = 'cf-input' + (done ? (isOk ? ' is-correct' : ' is-wrong') : '');
            bodyInputHtml =
                '<input type="text" id="cf-lat-input-' + idx + '" class="' + inpCls + '" value="' + valStr + '" ' + (done ? 'disabled' : '') + ' placeholder="Ketik jawaban singkat lalu tekan Enter atau klik Cek..." onkeydown="if(event.key===\'Enter\'){event.preventDefault(); window.cbtFocusJawabLatihanIS(' + idx + ');}">' +
                (!done ? '<button type="button" class="cf-action-btn" onclick="window.cbtFocusJawabLatihanIS(' + idx + ')">✅ Cek Jawaban</button>' : '');
        } else if (q.type === 'PGK') {
            let pickedArr = Array.isArray(ans) ? ans : [];
            bodyInputHtml = '<div style="font-size:11.5px; font-weight:700; color:#6d28d9; margin-bottom:8px;">☑️ Pilih semua jawaban yang benar lalu klik Kunci Jawaban:</div><div class="cf-opts">';
            opsiArr.forEach(function(opt) {
                let lbl = String(opt.label || '').toUpperCase().trim().charAt(0);
                let isSel = pickedArr.indexOf(lbl) !== -1;
                let cls = 'cf-opt';
                if (done) {
                    if (kunciUpper.indexOf(lbl) !== -1) cls += ' is-correct';
                    else if (isSel) cls += ' is-wrong';
                    else cls += ' is-dim';
                } else if (isSel) {
                    cls += ' is-picked';
                }
                bodyInputHtml +=
                    '<button type="button" class="' + cls + '" ' + (done ? 'disabled' : '') + ' onclick="window.cbtFocusToggleLatihanPGK(' + idx + ',\'' + lbl + '\')">' +
                        '<span class="cf-opt-key">' + (isSel ? '✓' : lbl) + '</span>' +
                        '<span style="flex:1;"><b>' + lbl + '.</b> ' + (opt.text || '') + '</span>' +
                    '</button>';
            });
            bodyInputHtml += '</div>';
            if (!done) {
                bodyInputHtml += '<button type="button" id="cf-btn-oke-pgk-' + idx + '" class="cf-action-btn" onclick="window.cbtFocusKunciLatihanPGK(' + idx + ')">✅ Oke / Kunci Jawaban</button>';
            }
        } else {
            bodyInputHtml = '<div class="cf-opts">';
            opsiArr.forEach(function(opt) {
                let lbl = String(opt.label || '').toUpperCase().trim().charAt(0);
                let isSel = (ans === lbl);
                let cls = 'cf-opt';
                if (done) {
                    if (kunciUpper.indexOf(lbl) !== -1) cls += ' is-correct';
                    else if (isSel && !isOk) cls += ' is-wrong';
                    else cls += ' is-dim';
                }
                bodyInputHtml +=
                    '<button type="button" class="' + cls + '" ' + (done ? 'disabled' : '') + ' onclick="window.cbtFocusJawabLatihanPG(' + idx + ',\'' + lbl + '\',this)">' +
                        '<span class="cf-opt-key">' + lbl + '</span>' +
                        '<span style="flex:1;">' + (opt.text || '') + '</span>' +
                    '</button>';
            });
            bodyInputHtml += '</div>';
        }

        let bahasHtml = '';
        if (done) {
            let statusBahas = isOk
                ? '<div style="color:#15803d; font-weight:800; margin-bottom:6px;">✅ Jawaban Kamu Benar!</div>'
                : '<div style="color:#dc2626; font-weight:800; margin-bottom:6px;">❌ Jawaban Belum Tepat</div>';
            bahasHtml =
                '<div class="cf-bahas">' +
                    statusBahas +
                    '<div><strong style="color:#0369a1;">🔑 Kunci Jawaban:</strong> ' + window.cbtFocusEsc(kunciArr.join(' | ') || '-') + '</div>' +
                    '<div style="margin-top:6px;"><strong>💡 Pembahasan:</strong> ' + (q.explanation || 'Tidak ada pembahasan.') + '</div>' +
                '</div>';
        }

        let dijawabTotal = sesi.statusJawab.filter(Boolean).length;
        let salahTotal = dijawabTotal - (sesi.skorTotal || 0);

        container.innerHTML =
            '<div class="cf-wrap">' +
                '<div class="cf-topbar">' +
                    '<div class="cf-title-col">' +
                        '<h3 class="cf-title">🚀 Latihan: ' + window.cbtFocusEsc(sesi.bab || 'Mandiri') + ' (' + window.cbtFocusEsc(sesi.kesulitan || 'C1') + ')</h3>' +
                        '<div class="cf-sub">✅ Benar: ' + (sesi.skorTotal || 0) + ' • ❌ Salah: ' + Math.max(0, salahTotal) + ' • Progres: ' + dijawabTotal + '/' + total + '</div>' +
                    '</div>' +
                    '<div class="cf-top-actions">' +
                        '<button type="button" class="cf-top-btn is-exit" onclick="window.keluarRuangLatihanSiswa()">✕ Keluar</button>' +
                    '</div>' +
                '</div>' +
                adminBarHtml +
                '<div class="cf-card">' +
                    '<div class="cf-qhead">' +
                        '<span class="cf-qnum-pill">Soal ' + (idx + 1) + ' dari ' + total + '</span>' +
                        '<div class="cf-qbadges">' +
                            '<span class="cf-badge">' + window.cbtFocusEsc(q.type || 'PG') + '</span>' +
                            (done ? ('<span class="cf-badge ' + (isOk ? 'is-ok' : 'is-err') + '">' + (isOk ? '✅ Benar' : '❌ Salah') + '</span>') : '') +
                        '</div>' +
                    '</div>' +
                    '<div class="cf-qtext">' + (q.question || '') + '</div>' +
                    bodyInputHtml +
                    bahasHtml +
                '</div>' +
                '<div id="panel-adaptif-bawah-ruang" style="display:none; background:#ffffff; border:2px solid #38bdf8; border-radius:14px; padding:16px 18px; color:#0f172a;">' +
                    '<div id="teks-adaptif-bawah-ruang" style="text-align:center; font-weight:bold; font-size:13.5px; margin-bottom:12px;"></div>' +
                    '<div id="bar-tombol-adaptif-bawah-ruang" style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px; align-items:center;"></div>' +
                '</div>' +
            '</div>';

        if (sesi.hasilSudahTampil && typeof window.bangunHTMLTombolAdaptif === 'function') {
            let nilaiAkhir = Math.round((sesi.skorTotal / Math.max(1, total)) * 100);
            let navAd = window.bangunHTMLTombolAdaptif(sesi.kesulitan, nilaiAkhir, total - sesi.skorTotal);
            let pB = document.getElementById('panel-adaptif-bawah-ruang');
            let tB = document.getElementById('teks-adaptif-bawah-ruang');
            let bB = document.getElementById('bar-tombol-adaptif-bawah-ruang');
            if (pB && tB && bB) {
                pB.style.display = 'block';
                tB.innerHTML = '📊 Skor Akhir ' + navAd.levelLabel + ': <span style="color:#0284c7; font-size:18px;">' + nilaiAkhir + '</span> (Benar ' + sesi.skorTotal + '/' + total + ')';
                bB.innerHTML = navAd.gridHTML;
            }
        }

        window.cbtFocusRenderDock('latihan', total, idx);
        window.cbtFocusTypeset();
    };

    window.cbtFocusJawabLatihanPG = function(idx, labelPilihan, btnEl) {
        let sesi = window.sesiLatihanSiswa;
        if (!sesi || sesi.statusJawab[idx]) return;
        let q = sesi.soal[idx];
        let kunciArr = Array.isArray(q.correct) ? q.correct.map(function(k) { return String(k).toUpperCase().trim().charAt(0); }) : [];
        let pil = String(labelPilihan || '').toUpperCase().trim().charAt(0);

        sesi.statusJawab[idx] = true;
        sesi.jawaban[idx] = pil;
        let isCorrect = kunciArr.indexOf(pil) !== -1;
        sesi.hasilBenar[idx] = isCorrect;

        if (isCorrect) {
            sesi.skorTotal += 1;
            if (typeof window.berikanHadiahLangsungPerSoalLatihan === 'function') window.berikanHadiahLangsungPerSoalLatihan('PG', btnEl);
            if (typeof window.catatPGBenarEventCastle === 'function') window.catatPGBenarEventCastle(1);
        }

        window.cbtFocusRenderLatihan(false);
        if (typeof window.cekSelesaiLatihan === 'function') window.cekSelesaiLatihan();
    };

    window.cbtFocusToggleLatihanPGK = function(idx, lbl) {
        let sesi = window.sesiLatihanSiswa;
        if (!sesi || sesi.statusJawab[idx]) return;
        if (!Array.isArray(sesi.jawaban[idx])) sesi.jawaban[idx] = [];
        let arr = sesi.jawaban[idx];
        let pos = arr.indexOf(lbl);
        if (pos === -1) arr.push(lbl);
        else arr.splice(pos, 1);
        arr.sort();
        window.cbtFocusRenderLatihan(false);
    };

    window.cbtFocusKunciLatihanPGK = function(idx) {
        let sesi = window.sesiLatihanSiswa;
        if (!sesi || sesi.statusJawab[idx]) return;
        let q = sesi.soal[idx];
        let dipilih = Array.isArray(sesi.jawaban[idx]) ? sesi.jawaban[idx] : [];
        if (dipilih.length === 0) return alert('Centang minimal 1 jawaban terlebih dahulu!');

        let opsiArr = Array.isArray(q.options) ? q.options : [];
        let kunciArr = (typeof window.normalisasiKunciPGK === 'function')
            ? window.normalisasiKunciPGK(q.correct, opsiArr)
            : (Array.isArray(q.correct) ? q.correct.map(function(k) { return String(k).toUpperCase().trim().charAt(0); }) : []);

        sesi.statusJawab[idx] = true;
        let isAllCorrect = (dipilih.length === kunciArr.length) && dipilih.every(function(l) { return kunciArr.indexOf(l) !== -1; });
        sesi.hasilBenar[idx] = isAllCorrect;
        if (isAllCorrect) {
            sesi.skorTotal += 1;
            let anchor = document.getElementById('cf-btn-oke-pgk-' + idx);
            if (typeof window.berikanHadiahLangsungPerSoalLatihan === 'function') window.berikanHadiahLangsungPerSoalLatihan('PGK', anchor);
        }

        window.cbtFocusRenderLatihan(false);
        if (typeof window.cekSelesaiLatihan === 'function') window.cekSelesaiLatihan();
    };

    window.cbtFocusJawabLatihanIS = function(idx) {
        let sesi = window.sesiLatihanSiswa;
        if (!sesi || sesi.statusJawab[idx]) return;
        let inp = document.getElementById('cf-lat-input-' + idx);
        let val = inp ? inp.value.trim() : '';
        if (!val) return;

        let q = sesi.soal[idx];
        let kunciArr = Array.isArray(q.correct) ? q.correct : [];
        sesi.statusJawab[idx] = true;
        sesi.jawaban[idx] = val;

        if (q.type === 'IS' || !q.options || q.options.length === 0) {
            let keys = kunciArr.map(function(k) { return String(k).toLowerCase().trim(); });
            let isCorrect = keys.indexOf(val.toLowerCase()) !== -1;
            sesi.hasilBenar[idx] = isCorrect;
            if (isCorrect) {
                sesi.skorTotal += 1;
                if (typeof window.berikanHadiahLangsungPerSoalLatihan === 'function') window.berikanHadiahLangsungPerSoalLatihan('IS', inp);
            }
        } else {
            sesi.hasilBenar[idx] = true;
            sesi.skorTotal += 1;
            if (typeof window.berikanHadiahLangsungPerSoalLatihan === 'function') window.berikanHadiahLangsungPerSoalLatihan('Essay', inp);
        }

        window.cbtFocusRenderLatihan(false);
        if (typeof window.cekSelesaiLatihan === 'function') window.cekSelesaiLatihan();
    };

    // =========================================================================
    // 2. RENDER RUANG UJIAN (1 SOAL/HALAMAN • TANPA KOREKSI & TANPA PEMBAHASAN)
    // =========================================================================
    window.cbtFocusRenderUjian = function(isFreshSession) {
        let pkt = window.sesiUjianSiswa;
        let container = document.getElementById('ujian-strict-container');
        if (!pkt || !container) return;

        window.cbtFocusPasangCSS();
        window._cbtFocus.activeMode = 'ujian';
        let isAdmin = (sessionStorage.getItem('statusLogin') === 'admin');
        let soalArr = window.normalisasiSoalUjianCBT(pkt.soal || []);
        pkt.soal = soalArr;

        if (isFreshSession) {
            window._cbtFocus.ujianIdx = 0;
            window._cbtFocus.drawerOpen = false;
            if (!isAdmin) window._cbtFocus.adminViewMode = 'preview';
        }

        let useEditList = (isAdmin && window._cbtFocus.adminViewMode === 'edit');
        if (useEditList && typeof window._origRenderSoalUjianSiswa === 'function') {
            window.cbtFocusHapusDock();
            window._cbtFocus.activeMode = 'ujian';
            window._origRenderSoalUjianSiswa();
            let adminStrip =
                '<div class="cf-admin-bar" style="max-width:800px; margin:0 auto 14px auto;">' +
                    '<div class="cf-admin-tabs">' +
                        '<button type="button" class="cf-admin-tab" onclick="window.cbtFocusSetAdminView(\'preview\')">👁️ Mode Preview (1 Soal/Hal)</button>' +
                        '<button type="button" class="cf-admin-tab is-active" onclick="window.cbtFocusSetAdminView(\'edit\')">✏️ Mode Edit (Semua Soal)</button>' +
                    '</div>' +
                    '<span style="font-size:11px; color:#cbd5e1;">Mode edit cepat bank soal ujian</span>' +
                '</div>';
            container.insertAdjacentHTML('afterbegin', adminStrip);
            return;
        }

        document.body.classList.add('cbt-focus-active');
        let total = soalArr.length;
        if (window._cbtFocus.ujianIdx >= total) window._cbtFocus.ujianIdx = Math.max(0, total - 1);
        let idx = window._cbtFocus.ujianIdx;
        let q = soalArr[idx];
        if (!q) return;

        let ans = (pkt.jawaban || {})[idx];
        let opsiArr = Array.isArray(q.options) ? q.options : [];

        let adminBarHtml = isAdmin
            ? '<div class="cf-admin-bar">' +
                  '<div class="cf-admin-tabs">' +
                      '<button type="button" class="cf-admin-tab is-active" onclick="window.cbtFocusSetAdminView(\'preview\')">👁️ Mode Preview (1 Soal/Hal)</button>' +
                      '<button type="button" class="cf-admin-tab" onclick="window.cbtFocusSetAdminView(\'edit\')">✏️ Mode Edit (Semua Soal)</button>' +
                  '</div>' +
                  '<button type="button" class="cf-top-btn is-exit" onclick="window.tutupUjianStrict()">✕ Keluar (Admin)</button>' +
              '</div>'
            : '';

        let bodyInputHtml = '';
        if (q.type === 'IS' || q.type === 'Essay' || opsiArr.length === 0) {
            let valStr = window.cbtFocusEsc(typeof ans === 'string' ? ans : '');
            if (q.type === 'Essay') {
                bodyInputHtml =
                    '<textarea class="cf-input" rows="6" style="resize:vertical; line-height:1.55;" placeholder="Ketik jawaban uraian Anda di sini..." oninput="window.cbtFocusSimpanUjianTeks(' + idx + ', this.value, \'Essay\', this)">' + valStr + '</textarea>';
            } else {
                bodyInputHtml =
                    '<input type="text" class="cf-input" value="' + valStr + '" placeholder="Ketik jawaban singkat Anda (maks. 3 kata)..." oninput="window.cbtFocusSimpanUjianTeks(' + idx + ', this.value, \'IS\', this)">';
            }
            bodyInputHtml += '<div style="font-size:11px; color:#64748b; margin-top:6px;">💾 Jawaban tersimpan otomatis di perangkat.</div>';
        } else if (q.type === 'PGK') {
            let pickedArr = Array.isArray(ans) ? ans : [];
            bodyInputHtml = '<div style="font-size:11.5px; font-weight:700; color:#6d28d9; margin-bottom:8px;">☑️ Pilihan Ganda Kompleks — pilih semua pernyataan yang benar:</div><div class="cf-opts">';
            opsiArr.forEach(function(opt) {
                let lbl = String(opt.label || '').toUpperCase().trim().charAt(0);
                let isSel = pickedArr.indexOf(lbl) !== -1;
                bodyInputHtml +=
                    '<button type="button" class="cf-opt' + (isSel ? ' is-picked' : '') + '" onclick="window.cbtFocusToggleUjianPGK(' + idx + ',\'' + lbl + '\')">' +
                        '<span class="cf-opt-key">' + (isSel ? '✓' : lbl) + '</span>' +
                        '<span style="flex:1;"><b>' + lbl + '.</b> ' + (opt.text || '') + '</span>' +
                    '</button>';
            });
            bodyInputHtml += '</div>';
        } else {
            bodyInputHtml = '<div class="cf-opts">';
            opsiArr.forEach(function(opt) {
                let lbl = String(opt.label || '').toUpperCase().trim().charAt(0);
                let isSel = (ans === lbl);
                bodyInputHtml +=
                    '<button type="button" class="cf-opt' + (isSel ? ' is-picked' : '') + '" onclick="window.cbtFocusPilihUjianPG(' + idx + ',\'' + lbl + '\')">' +
                        '<span class="cf-opt-key">' + lbl + '</span>' +
                        '<span style="flex:1;">' + (opt.text || '') + '</span>' +
                    '</button>';
            });
            bodyInputHtml += '</div>';
        }

        let isLast = (idx === total - 1);
        let kumpulBoxHtml = isLast
            ? '<div style="text-align:center; margin-top:6px;">' +
                  '<button id="btn-kumpul-ujian-utama" type="button" class="cf-dock-navbtn is-submit" style="width:100%; max-width:380px; padding:13px 20px; font-size:14.5px; border-radius:999px;" onclick="window.kumpulkanUjianSiswa()">📥 Kumpulkan Jawaban Sekarang</button>' +
              '</div>'
            : '';

        container.innerHTML =
            '<div class="cf-wrap">' +
                '<div class="cf-topbar is-ujian">' +
                    '<div class="cf-title-col">' +
                        '<h3 class="cf-title">🎯 ' + window.cbtFocusEsc(pkt.paket) + (pkt.isRemedial ? ' (REMEDIAL)' : '') + '</h3>' +
                        '<div class="cf-sub">👤 ' + window.cbtFocusEsc(pkt.nama) + ' (' + window.cbtFocusEsc(pkt.kelas) + ') • 🛡️ Mode Ketat Aktif</div>' +
                    '</div>' +
                '</div>' +
                adminBarHtml +
                '<div class="cf-card" id="soal-ujian-' + idx + '" style="content-visibility:visible !important;">' +
                    '<div class="cf-qhead">' +
                        '<span class="cf-qnum-pill">Soal ' + (idx + 1) + ' dari ' + total + '</span>' +
                        '<span class="cf-badge">' + window.cbtFocusEsc(q.type || 'PG') + '</span>' +
                    '</div>' +
                    '<div class="cf-qtext">' + (q.question || '') + '</div>' +
                    bodyInputHtml +
                '</div>' +
                kumpulBoxHtml +
            '</div>';

        window.cbtFocusRenderDock('ujian', total, idx);
        window.cbtFocusTypeset();
    };

    window.cbtFocusPilihUjianPG = function(idx, lbl) {
        if (!window.sesiUjianSiswa) return;
        window.sesiUjianSiswa.jawaban[idx] = lbl;
        if (typeof window.simpanCadanganLokalUjian === 'function') window.simpanCadanganLokalUjian();
        window.cbtFocusRenderUjian(false);
    };

    window.cbtFocusToggleUjianPGK = function(idx, lbl) {
        if (!window.sesiUjianSiswa) return;
        if (!Array.isArray(window.sesiUjianSiswa.jawaban[idx])) window.sesiUjianSiswa.jawaban[idx] = [];
        let arr = window.sesiUjianSiswa.jawaban[idx];
        let pos = arr.indexOf(lbl);
        if (pos === -1) arr.push(lbl);
        else arr.splice(pos, 1);
        arr.sort();
        if (typeof window.simpanCadanganLokalUjian === 'function') window.simpanCadanganLokalUjian();
        window.cbtFocusRenderUjian(false);
    };

    window.cbtFocusSimpanUjianTeks = function(idx, val, tipe, inputEl) {
        if (!window.sesiUjianSiswa) return;
        if (typeof window.simpanJawabanUjian === 'function') {
            window.simpanJawabanUjian(idx, val, tipe, inputEl);
        } else {
            window.sesiUjianSiswa.jawaban[idx] = val;
        }
        // Perbarui indikator dock tanpa merender ulang kotak ketik agar kursor tidak loncat
        window.cbtFocusRenderDock('ujian', (window.sesiUjianSiswa.soal || []).length, idx);
    };

    // =========================================================================
    // 3. HOOK OTOMATIS KE RUANG LATIHAN, RUANG UJIAN, & NAVIGASI KEYBOARD ←/→
    // =========================================================================
    window.cbtFocusPasangHook = function() {
        if (typeof window.renderSoalLatihanSiswa === 'function' && !window._origRenderSoalLatihanSiswa) {
            window._origRenderSoalLatihanSiswa = window.renderSoalLatihanSiswa;
            window.renderSoalLatihanSiswa = function() {
                window.cbtFocusRenderLatihan(true);
            };
        }
        if (typeof window.renderSoalUjianSiswa === 'function' && !window._origRenderSoalUjianSiswa) {
            window._origRenderSoalUjianSiswa = window.renderSoalUjianSiswa;
            window.renderSoalUjianSiswa = function() {
                window.cbtFocusRenderUjian(true);
            };
        }
        if (typeof window.keluarRuangLatihanSiswa === 'function' && !window._origKeluarLatihanCF) {
            window._origKeluarLatihanCF = window.keluarRuangLatihanSiswa;
            window.keluarRuangLatihanSiswa = function() {
                window.cbtFocusHapusDock();
                return window._origKeluarLatihanCF.apply(this, arguments);
            };
        }
        if (typeof window.tutupUjianStrict === 'function' && !window._origTutupUjianCF) {
            window._origTutupUjianCF = window.tutupUjianStrict;
            window.tutupUjianStrict = function() {
                window.cbtFocusHapusDock();
                return window._origTutupUjianCF.apply(this, arguments);
            };
        }
    };

    document.addEventListener('keydown', function(e) {
        let mode = window._cbtFocus.activeMode;
        if (!mode || window._cbtFocus.adminViewMode === 'edit') return;

        let activeEl = document.activeElement;
        let isTyping = activeEl && (
            activeEl.tagName === 'INPUT' ||
            activeEl.tagName === 'TEXTAREA' ||
            activeEl.tagName === 'SELECT' ||
            activeEl.isContentEditable
        );
        if (isTyping) return;

        let cur = (mode === 'latihan') ? window._cbtFocus.latIdx : window._cbtFocus.ujianIdx;
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            window.cbtFocusLompatSoal(cur + 1);
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            window.cbtFocusLompatSoal(cur - 1);
        }
    });

    document.addEventListener('DOMContentLoaded', window.cbtFocusPasangHook);
    setTimeout(window.cbtFocusPasangHook, 150);
})();