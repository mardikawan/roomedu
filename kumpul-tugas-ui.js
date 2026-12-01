/* =========================================================================
   KUMPUL TUGAS — UI SISWA, PANEL ADMIN MY WORKSPACE, & AUTO-MOUNT TOMBOL
   - Tombol "KUMPUL TUGAS" otomatis di bawah FLASHCARDS (Sidebar Kiri)
   - Tombol "Kumpul Tugas" otomatis di My Workspace (antara Rekap Nilai & Ekstrakurikuler)
   - Multi-file (PDF, Foto, Video maks 100 MB) + Link, revisi mengganti kiriman lama
   - Cek manual guru per Angkatan -> per Kelas -> per Tugas (tanpa integrasi nilai/XP)
   ========================================================================= */

window._ktUiState = {
    siswa: {
        activeRoomId: '',
        activeInputTab: 'file',
        queuedFiles: [],   // [{ id, file, tipe, name, size }]
        queuedLinks: [],   // [{ id, label, url }]
        note: '',
        isUploading: false,
        progressPct: 0,
        progressText: ''
    },
    admin: {
        activeTab: 'monitor', // 'monitor' | 'rooms' | 'drive'
        filterAngkatan: 'Semua',
        filterKelas: 'Semua',
        filterRoomId: '',
        filterStatus: 'Semua', // 'Semua' | 'Sudah' | 'Belum' | 'Terlambat'
        searchSiswa: '',
        editRoomId: '',
        formAngkatan: 'Kelas X',
        formAllKelas: true,
        formSelectedKelas: [],
        formTitle: '',
        formDesc: '',
        formDeadline: '',
        formAllowed: ['pdf', 'foto', 'video', 'link'],
        driveTestMsg: ''
    }
};

/* =========================================================================
   1. AUTO-MOUNT TOMBOL DI SIDEBAR (BAWAH FLASHCARDS) & MY WORKSPACE
   ========================================================================= */
window.ktPasangTombolSidebar = function() {
    if (document.getElementById('btn-sidebar-kumpul-tugas')) {
        window.ktPerbaruiBadgeSidebar();
        return;
    }

    let anchor = document.getElementById('btn-nav-flashcards') ||
                 document.getElementById('btn-menu-flashcards') ||
                 document.querySelector('[onclick*="bukaModalFlashcards"], [onclick*="bukaFlashcards"], [data-menu="flashcards"]');

    if (!anchor) {
        let candidates = document.querySelectorAll('aside button, aside a, aside li, .sidebar button, .sidebar a, .sidebar-item, .nav-item, [id*="sidebar"] button, [id*="sidebar"] a, [id*="sidebar"] div');
        for (let i = 0; i < candidates.length; i++) {
            let el = candidates[i];
            if (!el || el.children.length > 3) continue;
            let txt = String(el.textContent || '').trim().toUpperCase();
            if (txt === 'FLASHCARDS' || txt.indexOf('FLASHCARDS') !== -1) {
                if (el.offsetParent !== null || el.tagName === 'BUTTON' || el.tagName === 'A' || el.getAttribute('onclick')) {
                    anchor = el;
                    break;
                }
            }
        }
    }

    if (!anchor || !anchor.parentNode) return;
    anchor = anchor.closest('a, button, li, [onclick]') || anchor;

    let tag = anchor.tagName.toLowerCase();
    let btn = document.createElement(tag);
    btn.id = 'btn-sidebar-kumpul-tugas';
    if (tag === 'button') btn.type = 'button';
    if (tag === 'a') btn.href = 'javascript:void(0)';
    btn.className = anchor.className || '';
    btn.classList.remove('active', 'is-active');
    if (anchor.getAttribute('style')) {
        btn.setAttribute('style', anchor.getAttribute('style'));
    }
    btn.style.cursor = 'pointer';
    btn.title = 'Kumpul Tugas (PDF, Foto, Video, atau Link ke Google Drive)';
    btn.innerHTML = '📤 KUMPUL TUGAS <span id="kt-sidebar-badge" class="kt-nav-badge" style="display:none;">0</span>';
    btn.onclick = function(e) {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        window.bukaModalKumpulTugasSiswa();
    };

    if (anchor.nextSibling) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    else anchor.parentNode.appendChild(btn);

    window.ktPerbaruiBadgeSidebar();
};

window.ktPasangTombolWorkspace = function() {
    if (document.getElementById('btn-workspace-kumpul-tugas')) return;

    let rekapBtn = null;
    let ekskulBtn = null;

    let allBtns = document.querySelectorAll('button, a, span[onclick], div[onclick]');
    for (let i = 0; i < allBtns.length; i++) {
        let el = allBtns[i];
        if (!el || el.children.length > 4) continue;
        let txt = String(el.textContent || '').trim().toLowerCase();
        let onc = String(el.getAttribute('onclick') || '').toLowerCase();

        if (!rekapBtn && (txt.indexOf('rekap nilai') !== -1 || onc.indexOf('rekapnilai') !== -1 || onc.indexOf('rekap_nilai') !== -1)) {
            rekapBtn = el;
        }
        if (!ekskulBtn && (txt.indexOf('ekstrakurikuler') !== -1 || onc.indexOf('ekskul') !== -1 || onc.indexOf('ekstrakurikuler') !== -1)) {
            ekskulBtn = el;
        }
    }

    let targetParent = null;
    let insertBeforeEl = null;
    let refBtn = null;

    if (rekapBtn && ekskulBtn && rekapBtn.parentNode === ekskulBtn.parentNode) {
        targetParent = rekapBtn.parentNode;
        insertBeforeEl = ekskulBtn;
        refBtn = rekapBtn;
    } else if (ekskulBtn && ekskulBtn.parentNode) {
        targetParent = ekskulBtn.parentNode;
        insertBeforeEl = ekskulBtn;
        refBtn = ekskulBtn;
    } else if (rekapBtn && rekapBtn.parentNode) {
        targetParent = rekapBtn.parentNode;
        insertBeforeEl = rekapBtn.nextSibling;
        refBtn = rekapBtn;
    }

    if (!targetParent || !refBtn) return;

    let wsTag = refBtn.tagName.toLowerCase();
    let wsBtn = document.createElement(wsTag);
    wsBtn.id = 'btn-workspace-kumpul-tugas';
    if (wsTag === 'button') wsBtn.type = 'button';
    if (wsTag === 'a') wsBtn.href = 'javascript:void(0)';
    wsBtn.className = refBtn.className || '';
    if (refBtn.getAttribute('style')) {
        wsBtn.setAttribute('style', refBtn.getAttribute('style'));
    }
    wsBtn.title = 'Buat & Cek Room Kumpul Tugas per Angkatan, Kelas, & Tugas (Google Drive)';
    wsBtn.innerHTML = '📂 Kumpul Tugas';
    wsBtn.onclick = function(e) {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        window.bukaModalAdminKumpulTugas();
    };

    if (insertBeforeEl) targetParent.insertBefore(wsBtn, insertBeforeEl);
    else targetParent.appendChild(wsBtn);
};

window.ktPerbaruiBadgeSidebar = function() {
    let badge = document.getElementById('kt-sidebar-badge');
    if (!badge) return;
    let info = window.ktAmbilInfoSiswaAktif();
    if (!info.isSiswa) {
        badge.style.display = 'none';
        return;
    }

    let belum = 0;
    Object.values(window.KT_STATE.rooms || {}).forEach(function(r) {
        if (!r || r.isOpen === false) return;
        if (!window.ktApakahRoomUntukSiswa(r, info)) return;
        let subMap = (window.KT_STATE.submissions && window.KT_STATE.submissions[r.id]) || {};
        if (!subMap[info.userKey]) belum++;
    });

    if (belum > 0) {
        badge.innerText = String(belum);
        badge.style.display = 'inline-block';
    } else {
        badge.style.display = 'none';
    }
};

/* =========================================================================
   2. MODAL KUMPUL TUGAS SISWA (MULTI-FILE PDF/FOTO/VIDEO <= 100 MB + LINK)
   ========================================================================= */
window.ktPastikanModalSiswaAda = function() {
    let modal = document.getElementById('modal-kumpul-tugas-siswa');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'modal-kumpul-tugas-siswa';
    modal.className = 'modal-overlay';
    modal.style.zIndex = '9900';
    modal.onclick = function(e) {
        if (e.target === modal && !window._ktUiState.siswa.isUploading) {
            window.ktTutupModalSiswa();
        }
    };
    modal.innerHTML =
        '<div class="modal-box kt-modal-box">' +
            '<div class="kt-modal-head">' +
                '<div>' +
                    '<h3 style="margin:0; font-size:17px;">📤 Ruang Kumpul Tugas</h3>' +
                    '<div id="kt-siswa-head-sub" style="font-size:11.5px; color:#ccfbf1; margin-top:2px;">Kirim PDF, Foto, Video (maks 100 MB/file), atau Link</div>' +
                '</div>' +
                '<div style="display:flex; gap:8px; align-items:center;">' +
                    '<button type="button" class="kt-btn" style="padding:5px 10px; font-size:11px;" onclick="window.ktMuatSemuaData(true, window.ktRenderModalSiswa)">🔄 Segarkan</button>' +
                    '<button type="button" class="close-btn" style="color:#ffffff;" onclick="window.ktTutupModalSiswa()">✕</button>' +
                '</div>' +
            '</div>' +
            '<div id="kt-siswa-modal-body" class="kt-modal-body"></div>' +
        '</div>';

    document.body.appendChild(modal);
    return modal;
};

window.bukaModalKumpulTugasSiswa = function() {
    let info = window.ktAmbilInfoSiswaAktif();
    if (!info.isSiswa && !info.isAdmin) {
        alert('🔒 Silakan LOGIN menggunakan akun Siswa terlebih dahulu untuk mengumpulkan tugas!');
        if (typeof window.bukaModalLoginSistem === 'function') window.bukaModalLoginSistem();
        return;
    }

    window.ktPastikanModalSiswaAda();
    window._ktUiState.siswa.activeRoomId = '';
    window._ktUiState.siswa.queuedFiles = [];
    window._ktUiState.siswa.queuedLinks = [];
    window._ktUiState.siswa.note = '';
    window._ktUiState.siswa.isUploading = false;

    if (typeof window.bukaModal === 'function') window.bukaModal('modal-kumpul-tugas-siswa');
    else document.getElementById('modal-kumpul-tugas-siswa').style.display = 'flex';

    let body = document.getElementById('kt-siswa-modal-body');
    if (body && !window.KT_STATE.loaded) {
        body.innerHTML = '<div style="text-align:center; padding:34px; color:#64748b; font-weight:700;">⏳ Memuat daftar ruang tugas...</div>';
    } else {
        window.ktRenderModalSiswa();
    }

    window.ktMuatSemuaData(true, function() {
        window.ktPerbaruiBadgeSidebar();
        window.ktRenderModalSiswa();
    });
};

window.ktTutupModalSiswa = function() {
    if (window._ktUiState.siswa.isUploading) {
        return alert('⏳ Sedang mengunggah file ke Google Drive. Mohon tunggu hingga selesai.');
    }
    if (typeof window.tutupModal === 'function') window.tutupModal('modal-kumpul-tugas-siswa');
    else {
        let m = document.getElementById('modal-kumpul-tugas-siswa');
        if (m) m.style.display = 'none';
    }
};

window.ktRenderModalSiswa = function() {
    let body = document.getElementById('kt-siswa-modal-body');
    let subEl = document.getElementById('kt-siswa-head-sub');
    if (!body) return;

    let info = window.ktAmbilInfoSiswaAktif();
    if (subEl) {
        subEl.innerText = info.isAdmin
            ? '👁️ Mode Pratinjau Admin • Gunakan tombol Kumpul Tugas di My Workspace untuk mengelola room'
            : ('👤 ' + info.nama + ' • ' + (info.kelas || 'Tanpa Kelas') + ' (' + (info.angkatan || '-') + ')');
    }

    let st = window._ktUiState.siswa;
    if (st.activeRoomId && window.KT_STATE.rooms[st.activeRoomId]) {
        window.ktRenderFormKirimSiswa(body, window.KT_STATE.rooms[st.activeRoomId], info);
        return;
    }

    let rooms = Object.values(window.KT_STATE.rooms || {}).filter(function(r) {
        return r && window.ktApakahRoomUntukSiswa(r, info);
    }).sort(function(a, b) {
        return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
    });

    if (rooms.length === 0) {
        body.innerHTML =
            '<div class="kt-card" style="text-align:center; padding:40px 20px;">' +
                '<div style="font-size:44px; margin-bottom:8px;">📭</div>' +
                '<div style="font-size:15px; font-weight:800; color:#0f172a; margin-bottom:6px;">Belum Ada Ruang Tugas untuk Kelasmu</div>' +
                '<div style="font-size:12.5px; color:#64748b;">Jika guru sudah membuka room tugas baru, klik tombol <b>🔄 Segarkan</b> di pojok kanan atas.</div>' +
            '</div>';
        return;
    }

    let adminNotice = info.isAdmin
        ? '<div class="kt-warn-box" style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">' +
              '<span>👁️ Anda sedang melihat tampilan <b>Siswa</b> (semua angkatan tampil). Untuk membuat room &amp; cek tugas masuk, buka panel Admin.</span>' +
              '<button type="button" class="kt-btn is-primary" onclick="window.ktTutupModalSiswa(); window.bukaModalAdminKumpulTugas();">📂 Buka Panel Admin</button>' +
          '</div>'
        : '';

    let cardsHtml = rooms.map(function(r) {
        let subMap = (window.KT_STATE.submissions && window.KT_STATE.submissions[r.id]) || {};
        let mySub = info.isSiswa ? (subMap[info.userKey] || null) : null;
        let isClosed = (r.isOpen === false);
        let isLateNow = r.deadline && (Date.now() > new Date(r.deadline).getTime());
        let allowed = Array.isArray(r.allowedTypes) ? r.allowedTypes : ['pdf', 'foto', 'video', 'link'];

        let badgeStatus = '';
        if (mySub) {
            let itemCount = Array.isArray(mySub.items) ? mySub.items.length : 0;
            badgeStatus = '<span class="kt-pill teal">✅ Terkumpul (' + itemCount + ' lampiran)</span>';
            if (mySub.isLate) badgeStatus += ' <span class="kt-pill amber">⏰ Terlambat</span>';
            if (mySub.checkedByAdmin) badgeStatus += ' <span class="kt-pill blue">👀 Sudah Dicek Guru</span>';
        } else if (isClosed) {
            badgeStatus = '<span class="kt-pill gray">🔒 Ditutup</span>';
        } else if (isLateNow) {
            badgeStatus = '<span class="kt-pill red">⚠️ Melewati Deadline</span>';
        } else {
            badgeStatus = '<span class="kt-pill amber">⏳ Belum Dikumpulkan</span>';
        }

        let targetLabel = (!Array.isArray(r.targetKelas) || r.targetKelas.length === 0 || r.targetKelas.indexOf('SEMUA') !== -1)
            ? ('Semua ' + (r.angkatan || 'Kelas'))
            : r.targetKelas.join(', ');

        let allowedBadges = allowed.map(function(t) {
            let ico = t === 'pdf' ? '📄 PDF' : (t === 'foto' ? '🖼️ Foto' : (t === 'video' ? '🎬 Video (≤100MB)' : '🔗 Link'));
            return '<span class="kt-pill gray">' + ico + '</span>';
        }).join(' ');

        let safeRid = window.ktEsc(r.id).replace(/'/g, "\\'");
        let aksiBtn = isClosed && !mySub
            ? '<button type="button" class="kt-btn" disabled>🔒 Pengumpulan Ditutup</button>'
            : '<button type="button" class="kt-btn ' + (mySub ? 'is-blue' : 'is-primary') + '" onclick="window.ktBukaFormRoomSiswa(\'' + safeRid + '\')">' +
                  (mySub ? (isClosed ? '👁️ Lihat Kiriman Saya' : '🔁 Lihat / Ganti Kiriman') : '📤 Kumpulkan Tugas') +
              '</button>';

        let myFilesHtml = '';
        if (mySub && Array.isArray(mySub.items) && mySub.items.length > 0) {
            myFilesHtml = '<div style="margin-top:4px; padding-top:6px; border-top:1px dashed #e2e8f0;">' +
                '<div style="font-size:10.5px; color:#64748b; font-weight:700; margin-bottom:4px;">Kiriman terakhir (' + window.ktFormatWaktuID(mySub.submittedAt) + '):</div>' +
                mySub.items.map(function(it) {
                    let ico = it.kind === 'link' ? '🔗' : (it.kind === 'video' ? '🎬' : (it.kind === 'foto' ? '🖼️' : '📄'));
                    return '<a class="kt-file-chip" href="' + window.ktEsc(it.url) + '" target="_blank" rel="noopener">' + ico + ' ' + window.ktEsc(it.name || it.url) + '</a>';
                }).join('') +
                (mySub.adminNote ? '<div style="margin-top:5px; font-size:11px; color:#0369a1; font-weight:700;">💬 Catatan Guru: ' + window.ktEsc(mySub.adminNote) + '</div>' : '') +
            '</div>';
        }

        return '<div class="kt-room-card ' + (mySub ? 'is-done' : (isClosed ? 'is-closed' : '')) + '">' +
            '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">' +
                '<div>' +
                    '<div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:4px;">' +
                        '<span class="kt-pill blue">' + window.ktEsc(r.angkatan || 'Umum') + '</span>' +
                        '<span class="kt-pill purple">🏫 ' + window.ktEsc(targetLabel) + '</span>' +
                        badgeStatus +
                    '</div>' +
                    '<div style="font-size:15px; font-weight:800; color:#0f172a;">' + window.ktEsc(r.title) + '</div>' +
                '</div>' +
                aksiBtn +
            '</div>' +
            (r.desc ? '<div style="font-size:12.5px; color:#334155; line-height:1.5; white-space:pre-line;">' + window.ktEsc(r.desc) + '</div>' : '') +
            '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; font-size:11px; color:#64748b;">' +
                '<div>Format: ' + allowedBadges + '</div>' +
                '<div>' + (r.deadline ? ('⏰ Batas waktu: <b style="color:' + (isLateNow ? '#dc2626' : '#0f172a') + ';">' + window.ktFormatWaktuID(r.deadline) + '</b>') : '⏰ Tanpa batas waktu') + '</div>' +
            '</div>' +
            myFilesHtml +
        '</div>';
    }).join('');

    body.innerHTML = adminNotice + cardsHtml;
};

window.ktBukaFormRoomSiswa = function(roomId) {
    let st = window._ktUiState.siswa;
    st.activeRoomId = roomId;
    st.activeInputTab = 'file';
    st.queuedFiles = [];
    st.queuedLinks = [];
    st.note = '';
    st.isUploading = false;
    st.progressPct = 0;
    st.progressText = '';
    window.ktRenderModalSiswa();
};

window.ktRenderFormKirimSiswa = function(body, room, info) {
    let st = window._ktUiState.siswa;
    let subMap = (window.KT_STATE.submissions && window.KT_STATE.submissions[room.id]) || {};
    let oldSub = info.isSiswa ? (subMap[info.userKey] || null) : null;
    let isClosed = (room.isOpen === false);
    let allowed = Array.isArray(room.allowedTypes) ? room.allowedTypes : ['pdf', 'foto', 'video', 'link'];
    let allowFile = allowed.some(function(t) { return t === 'pdf' || t === 'foto' || t === 'video'; });
    let allowLink = allowed.indexOf('link') !== -1;

    let acceptList = [];
    if (allowed.indexOf('pdf') !== -1) acceptList.push('.pdf,application/pdf');
    if (allowed.indexOf('foto') !== -1) acceptList.push('image/*');
    if (allowed.indexOf('video') !== -1) acceptList.push('video/*');

    let oldHtml = '';
    if (oldSub && Array.isArray(oldSub.items) && oldSub.items.length > 0) {
        oldHtml =
            '<div class="kt-card" style="background:#f0fdf4; border-color:#86efac;">' +
                '<div style="font-size:12.5px; font-weight:800; color:#166534; margin-bottom:6px;">✅ Kiriman Kamu Saat Ini (' + window.ktFormatWaktuID(oldSub.submittedAt) + ')</div>' +
                '<div>' + oldSub.items.map(function(it) {
                    let ico = it.kind === 'link' ? '🔗' : (it.kind === 'video' ? '🎬' : (it.kind === 'foto' ? '🖼️' : '📄'));
                    return '<a class="kt-file-chip" href="' + window.ktEsc(it.url) + '" target="_blank" rel="noopener">' + ico + ' ' + window.ktEsc(it.name || it.url) + '</a>';
                }).join('') + '</div>' +
                (oldSub.note ? '<div style="font-size:11.5px; color:#334155; margin-top:6px;">📝 Catatanmu: ' + window.ktEsc(oldSub.note) + '</div>' : '') +
                (oldSub.adminNote ? '<div style="font-size:11.5px; color:#0369a1; font-weight:700; margin-top:4px;">💬 Catatan Guru: ' + window.ktEsc(oldSub.adminNote) + '</div>' : '') +
                (!isClosed ? '<div style="font-size:11px; color:#b45309; font-weight:700; margin-top:8px;">⚠️ Jika kamu mengirim tugas baru di bawah ini, kiriman baru akan <b>MENGGANTIKAN</b> seluruh kiriman lama di atas.</div>' : '') +
            '</div>';
    }

    let queueHtml = '';
    let totalAntrean = st.queuedFiles.length + st.queuedLinks.length;
    if (totalAntrean > 0) {
        let fItems = st.queuedFiles.map(function(qf, idx) {
            let ico = qf.tipe === 'video' ? '🎬' : (qf.tipe === 'foto' ? '🖼️' : '📄');
            return '<div class="kt-queue-item">' +
                '<div style="min-width:0;"><b>' + ico + ' ' + window.ktEsc(qf.name) + '</b> <span class="kt-pill gray">' + window.ktFormatUkuran(qf.size) + '</span></div>' +
                '<button type="button" class="kt-btn is-danger" style="padding:3px 8px; font-size:11px;" ' + (st.isUploading ? 'disabled' : '') + ' onclick="window.ktHapusAntreanFile(' + idx + ')">✕</button>' +
            '</div>';
        }).join('');

        let lItems = st.queuedLinks.map(function(ql, idx) {
            return '<div class="kt-queue-item">' +
                '<div style="min-width:0; word-break:break-all;"><b>🔗 ' + window.ktEsc(ql.label || ql.url) + '</b> <div style="font-size:10.5px; color:#64748b;">' + window.ktEsc(ql.url) + '</div></div>' +
                '<button type="button" class="kt-btn is-danger" style="padding:3px 8px; font-size:11px;" ' + (st.isUploading ? 'disabled' : '') + ' onclick="window.ktHapusAntreanLink(' + idx + ')">✕</button>' +
            '</div>';
        }).join('');

        queueHtml = '<div style="display:flex; flex-direction:column; gap:6px; margin-top:10px;">' +
            '<div style="font-size:11.5px; font-weight:800; color:#0f172a;">📦 Daftar Lampiran Siap Dikirim (' + totalAntrean + ' item):</div>' +
            fItems + lItems +
        '</div>';
    } else {
        queueHtml = '<div style="font-size:11.5px; color:#94a3b8; text-align:center; padding:10px;">Belum ada file atau link yang ditambahkan. Kamu bisa melampirkan lebih dari 1 file/link sekaligus.</div>';
    }

    let formUploadHtml = '';
    if (isClosed) {
        formUploadHtml = '<div class="kt-warn-box">🔒 Ruang tugas ini sudah ditutup oleh Guru. Pengumpulan baru atau penggantian kiriman tidak dapat dilakukan lagi.</div>';
    } else if (info.isAdmin) {
        formUploadHtml = '<div class="kt-warn-box">👁️ Anda masuk sebagai <b>Admin</b>. Pengiriman tugas hanya aktif pada akun Siswa.</div>';
    } else {
        let driveReady = Boolean(window.KT_STATE.config && window.KT_STATE.config.gasUrl);
        let warnDrive = (!driveReady && allowFile)
            ? '<div class="kt-warn-box" style="background:#fef2f2; border-color:#fca5a5; color:#991b1b; margin-bottom:10px;">⚠️ URL Google Drive (Apps Script) belum diatur oleh Guru. Pengiriman file belum aktif, namun kamu tetap bisa mengirim lewat <b>🔗 Tambah Link</b> jika diizinkan.</div>'
            : '';

        let filePickerHtml = allowFile
            ? '<div class="kt-dropzone" style="margin-bottom:10px;">' +
                  '<div style="font-size:26px;">📁</div>' +
                  '<div style="font-size:12.5px; font-weight:800; color:#0f172a;">Pilih 1 atau Beberapa File Sekaligus</div>' +
                  '<div style="font-size:11px; color:#64748b; max-width:520px; line-height:1.45;">' +
                      'Format diizinkan: <b>' + allowed.filter(function(t) { return t !== 'link'; }).join(', ').toUpperCase() + '</b>. ' +
                      (allowed.indexOf('video') !== -1 ? 'Batas Video: <b>maksimal 100 MB/file</b> (jika lebih dari 100 MB, kompres videomu dulu atau upload ke YouTube/Google Drive lalu kirimkan link-nya di bawah).' : '') +
                  '</div>' +
                  '<input type="file" id="kt-file-input" multiple accept="' + window.ktEsc(acceptList.join(',')) + '" style="display:none;" onchange="window.ktTambahFileKeAntrean(this.files); this.value=\'\';">' +
                  '<button type="button" class="kt-btn is-blue" ' + (st.isUploading || !driveReady ? 'disabled' : '') + ' onclick="document.getElementById(\'kt-file-input\').click()">➕ Pilih File dari Perangkat</button>' +
              '</div>'
            : '';

        let linkBoxHtml = allowLink
            ? '<div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:10px 12px; margin-bottom:10px;">' +
                  '<div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-bottom:6px;">🔗 Tambah Link (Google Drive / YouTube / Canva / Website)</div>' +
                  '<div style="display:grid; grid-template-columns:1fr 1.4fr auto; gap:7px; align-items:end;">' +
                      '<div><label class="kt-lbl">Label Link (Opsional)</label><input type="text" id="kt-link-label" class="kt-inp" placeholder="Mis: Video Praktikum YT"></div>' +
                      '<div><label class="kt-lbl">URL / Alamat Link</label><input type="url" id="kt-link-url" class="kt-inp" placeholder="https://drive.google.com/... atau https://youtu.be/..." onkeydown="if(event.key===\'Enter\') window.ktTambahLinkKeAntrean()"></div>' +
                      '<button type="button" class="kt-btn is-primary" ' + (st.isUploading ? 'disabled' : '') + ' onclick="window.ktTambahLinkKeAntrean()">+ Tambah Link</button>' +
                  '</div>' +
              '</div>'
            : '';

        let progHtml = st.isUploading
            ? '<div style="background:#f0fdfa; border:1.5px solid #5eead4; border-radius:10px; padding:10px 12px; margin-top:10px;">' +
                  '<div style="display:flex; justify-content:space-between; font-size:11.5px; font-weight:800; color:#0f766e;">' +
                      '<span id="kt-up-text">' + window.ktEsc(st.progressText || 'Mengunggah ke Google Drive...') + '</span>' +
                      '<span id="kt-up-pct">' + st.progressPct + '%</span>' +
                  '</div>' +
                  '<div class="kt-prog-wrap"><div id="kt-up-bar" class="kt-prog-bar" style="width:' + st.progressPct + '%;"></div></div>' +
              '</div>'
            : '';

        formUploadHtml =
            '<div class="kt-card">' +
                '<div class="kt-card-head">' +
                    '<div class="kt-title">' + (oldSub ? '🔁 Ganti Kiriman Tugas' : '📤 Form Pengumpulan Tugas') + '</div>' +
                    '<span class="kt-pill teal">Boleh lebih dari 1 file / link</span>' +
                '</div>' +
                warnDrive +
                filePickerHtml +
                linkBoxHtml +
                queueHtml +
                '<div style="margin-top:12px;">' +
                    '<label class="kt-lbl">Catatan Tambahan untuk Guru (Opsional)</label>' +
                    '<textarea id="kt-siswa-note" class="kt-ta" rows="2" placeholder="Mis: Tugas kelompok bersama ..., atau keterangan halaman..." ' + (st.isUploading ? 'disabled' : '') + ' oninput="window._ktUiState.siswa.note=this.value">' + window.ktEsc(st.note) + '</textarea>' +
                '</div>' +
                progHtml +
                '<div style="display:flex; justify-content:flex-end; gap:8px; margin-top:12px; flex-wrap:wrap;">' +
                    '<button type="button" class="kt-btn" ' + (st.isUploading ? 'disabled' : '') + ' onclick="window._ktUiState.siswa.activeRoomId=\'\'; window.ktRenderModalSiswa();">⬅️ Kembali</button>' +
                    '<button type="button" class="kt-btn is-primary" style="padding:9px 18px;" ' + (st.isUploading || totalAntrean === 0 ? 'disabled' : '') + ' onclick="window.ktKirimTugasSiswaSekarang()">' +
                        (st.isUploading ? '⏳ Mengunggah...' : (oldSub ? '🔁 Kirim & Gantikan Kiriman Lama' : '🚀 Kirim Tugas Sekarang')) +
                    '</button>' +
                '</div>' +
            '</div>';
    }

    body.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">' +
            '<button type="button" class="kt-btn" ' + (st.isUploading ? 'disabled' : '') + ' onclick="window._ktUiState.siswa.activeRoomId=\'\'; window.ktRenderModalSiswa();">⬅️ Daftar Ruang Tugas</button>' +
            (room.deadline ? '<span class="kt-pill amber">⏰ Deadline: ' + window.ktFormatWaktuID(room.deadline) + '</span>' : '<span class="kt-pill gray">Tanpa deadline</span>') +
        '</div>' +
        '<div class="kt-card">' +
            '<div style="font-size:16px; font-weight:900; color:#0f172a; margin-bottom:4px;">' + window.ktEsc(room.title) + '</div>' +
            '<div style="font-size:12.5px; color:#334155; line-height:1.55; white-space:pre-line;">' + window.ktEsc(room.desc || 'Ikuti instruksi tugas dari guru.') + '</div>' +
        '</div>' +
        oldHtml +
        formUploadHtml;
};

window.ktTambahFileKeAntrean = function(fileList) {
    let st = window._ktUiState.siswa;
    let room = window.KT_STATE.rooms[st.activeRoomId];
    if (!room || !fileList || fileList.length === 0) return;

    for (let i = 0; i < fileList.length; i++) {
        let f = fileList[i];
        let cek = window.ktValidasiFileUntukRoom(f, room);
        if (!cek.ok) {
            alert(cek.err);
            continue;
        }
        st.queuedFiles.push({
            id: 'qf_' + Date.now() + '_' + i,
            file: f,
            tipe: cek.tipe,
            name: f.name,
            size: f.size
        });
    }
    window.ktRenderModalSiswa();
};

window.ktHapusAntreanFile = function(idx) {
    window._ktUiState.siswa.queuedFiles.splice(idx, 1);
    window.ktRenderModalSiswa();
};

window.ktTambahLinkKeAntrean = function() {
    let urlInp = document.getElementById('kt-link-url');
    let lblInp = document.getElementById('kt-link-label');
    let rawUrl = String(urlInp ? urlInp.value : '').trim();
    let label = String(lblInp ? lblInp.value : '').trim();

    if (!rawUrl) return alert('⚠️ Masukkan alamat link terlebih dahulu.');
    if (!/^https?:\/\//i.test(rawUrl)) rawUrl = 'https://' + rawUrl;

    window._ktUiState.siswa.queuedLinks.push({
        id: 'ql_' + Date.now(),
        label: label || rawUrl,
        url: rawUrl
    });
    window.ktRenderModalSiswa();
};

window.ktHapusAntreanLink = function(idx) {
    window._ktUiState.siswa.queuedLinks.splice(idx, 1);
    window.ktRenderModalSiswa();
};

window.ktUpdateProgressBarUpload = function(pct, text) {
    window._ktUiState.siswa.progressPct = pct;
    window._ktUiState.siswa.progressText = text;
    let tEl = document.getElementById('kt-up-text');
    let pEl = document.getElementById('kt-up-pct');
    let bEl = document.getElementById('kt-up-bar');
    if (tEl) tEl.innerText = text;
    if (pEl) pEl.innerText = pct + '%';
    if (bEl) bEl.style.width = pct + '%';
};

window.ktKirimTugasSiswaSekarang = async function() {
    let st = window._ktUiState.siswa;
    let room = window.KT_STATE.rooms[st.activeRoomId];
    let info = window.ktAmbilInfoSiswaAktif();
    if (!room || !info.isSiswa) return;
    if (room.isOpen === false) return alert('🔒 Ruang tugas ini sudah ditutup oleh Guru.');

    let totalItems = st.queuedFiles.length + st.queuedLinks.length;
    if (totalItems === 0) return alert('⚠️ Tambahkan minimal 1 file atau 1 link terlebih dahulu.');

    let subMap = (window.KT_STATE.submissions && window.KT_STATE.submissions[room.id]) || {};
    let oldSub = subMap[info.userKey] || null;
    if (oldSub) {
        if (!confirm('⚠️ Kamu sudah pernah mengumpulkan tugas ini.\n\nKiriman baru akan MENGGANTIKAN seluruh kiriman lama (file lama di Drive akan dibersihkan). Lanjutkan?')) {
            return;
        }
    }

    st.isUploading = true;
    st.progressPct = 2;
    st.progressText = 'Menyiapkan pengiriman...';
    window.ktRenderModalSiswa();

    let uploadedItems = [];
    let folderUrlFinal = '';

    try {
        let totalFiles = st.queuedFiles.length;
        for (let i = 0; i < totalFiles; i++) {
            let qf = st.queuedFiles[i];
            let basePct = Math.round((i / Math.max(1, totalFiles)) * 90);
            let spanPct = Math.round(90 / Math.max(1, totalFiles));

            let resUp = await window.ktUploadSatuFileKeDrive(qf.file, {
                angkatan: room.angkatan || info.angkatan || 'Umum',
                kelas: info.kelas || 'Umum',
                roomTitle: room.title || 'Tugas',
                namaSiswa: info.nama || info.userKey
            }, function(filePct) {
                let overall = Math.min(95, basePct + Math.round((filePct / 100) * spanPct));
                window.ktUpdateProgressBarUpload(overall, 'Mengunggah file ' + (i + 1) + '/' + totalFiles + ': ' + qf.name + ' (' + filePct + '%)');
            });

            if (resUp.folderUrl) folderUrlFinal = resUp.folderUrl;
            uploadedItems.push({
                kind: qf.tipe,
                name: qf.name,
                storedName: resUp.storedName || qf.name,
                size: qf.size,
                driveFileId: resUp.driveFileId || '',
                url: resUp.url
            });
        }

        st.queuedLinks.forEach(function(ql) {
            uploadedItems.push({
                kind: 'link',
                name: ql.label || ql.url,
                url: ql.url,
                size: 0,
                driveFileId: ''
            });
        });

        window.ktUpdateProgressBarUpload(97, 'Menyimpan data kiriman...');

        // Hapus file lama di Drive jika siswa sedang mengganti kiriman lama
        if (oldSub && Array.isArray(oldSub.items)) {
            let oldDriveIds = oldSub.items.map(function(x) { return x.driveFileId; }).filter(Boolean);
            if (oldDriveIds.length > 0) window.ktTrashFileLamaDiDrive(oldDriveIds);
        }

        let nowMs = Date.now();
        let isLate = Boolean(room.deadline && nowMs > new Date(room.deadline).getTime());

        let subObj = {
            roomId: room.id,
            userKey: info.userKey,
            nama: info.nama,
            kelas: info.kelas || 'Umum',
            angkatan: info.angkatan || room.angkatan || 'Umum',
            submittedAt: nowMs,
            isLate: isLate,
            replacedCount: oldSub ? ((Number(oldSub.replacedCount) || 0) + 1) : 0,
            note: String(st.note || '').trim(),
            folderUrl: folderUrlFinal || (oldSub && oldSub.folderUrl) || '',
            items: uploadedItems,
            checkedByAdmin: false,
            adminNote: ''
        };

        await new Promise(function(resolve) {
            window.ktSimpanKirimanSiswaKeDB(room.id, info.userKey, subObj, function() { resolve(); });
        });

        st.isUploading = false;
        st.queuedFiles = [];
        st.queuedLinks = [];
        st.note = '';
        st.activeRoomId = '';
        window.ktPerbaruiBadgeSidebar();
        window.ktRenderModalSiswa();
        alert('🎉 Tugas berhasil dikumpulkan (' + uploadedItems.length + ' lampiran) dan tersimpan di Google Drive!');
    } catch (err) {
        st.isUploading = false;
        window.ktRenderModalSiswa();
        alert('❌ Pengumpulan gagal:\n' + (err && err.message ? err.message : String(err)) + '\n\nPastikan koneksi stabil atau jika video besar, kompres dulu / upload ke YouTube/Google Drive lalu kirim link-nya.');
    }
};

/* =========================================================================
   3. MODAL ADMIN MY WORKSPACE (ANGKATAN -> KELAS -> TUGAS + PENGATURAN DRIVE)
   ========================================================================= */
window.ktPastikanModalAdminAda = function() {
    let modal = document.getElementById('modal-admin-kumpul-tugas');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'modal-admin-kumpul-tugas';
    modal.className = 'modal-overlay';
    modal.style.zIndex = '9910';
    modal.onclick = function(e) {
        if (e.target === modal) window.ktTutupModalAdmin();
    };
    modal.innerHTML =
        '<div class="modal-box kt-modal-box" style="width:1040px;">' +
            '<div class="kt-modal-head">' +
                '<div>' +
                    '<h3 style="margin:0; font-size:17px;">📂 Manajemen Room Kumpul Tugas (Google Drive)</h3>' +
                    '<div style="font-size:11.5px; color:#ccfbf1; margin-top:2px;">Buat room per angkatan, pantau per kelas &amp; per tugas, dan cek kiriman siswa secara manual</div>' +
                '</div>' +
                '<div style="display:flex; gap:8px; align-items:center;">' +
                    '<button type="button" class="kt-btn" style="padding:5px 10px; font-size:11px;" onclick="window.ktMuatSemuaData(true, window.ktRenderModalAdmin)">🔄 Segarkan</button>' +
                    '<button type="button" class="close-btn" style="color:#ffffff;" onclick="window.ktTutupModalAdmin()">✕</button>' +
                '</div>' +
            '</div>' +
            '<div id="kt-admin-modal-body" class="kt-modal-body"></div>' +
        '</div>';

    document.body.appendChild(modal);
    return modal;
};

window.bukaModalAdminKumpulTugas = function() {
    if (sessionStorage.getItem('statusLogin') !== 'admin') {
        return alert('🔒 Fitur ini khusus untuk mode Admin / Guru.');
    }
    window.ktPastikanModalAdminAda();
    if (typeof window.bukaModal === 'function') window.bukaModal('modal-admin-kumpul-tugas');
    else document.getElementById('modal-admin-kumpul-tugas').style.display = 'flex';

    window.ktRenderModalAdmin();
    window.ktMuatSemuaData(true, function() {
        window.ktRenderModalAdmin();
    });
};

window.ktTutupModalAdmin = function() {
    if (typeof window.tutupModal === 'function') window.tutupModal('modal-admin-kumpul-tugas');
    else {
        let m = document.getElementById('modal-admin-kumpul-tugas');
        if (m) m.style.display = 'none';
    }
};

window.ktRenderModalAdmin = function() {
    let body = document.getElementById('kt-admin-modal-body');
    if (!body) return;
    let ad = window._ktUiState.admin;
    let driveOk = Boolean(window.KT_STATE.config && window.KT_STATE.config.gasUrl);

    let navHtml =
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">' +
            '<div class="kt-tabs">' +
                '<button type="button" class="kt-tab-btn ' + (ad.activeTab === 'monitor' ? 'active' : '') + '" onclick="window._ktUiState.admin.activeTab=\'monitor\'; window.ktRenderModalAdmin();">👀 Pantau &amp; Cek Tugas</button>' +
                '<button type="button" class="kt-tab-btn ' + (ad.activeTab === 'rooms' ? 'active' : '') + '" onclick="window._ktUiState.admin.activeTab=\'rooms\'; window.ktRenderModalAdmin();">➕ Buat &amp; Kelola Room</button>' +
                '<button type="button" class="kt-tab-btn ' + (ad.activeTab === 'drive' ? 'active' : '') + '" onclick="window._ktUiState.admin.activeTab=\'drive\'; window.ktRenderModalAdmin();">⚙️ Pengaturan Google Drive ' + (driveOk ? '✅' : '⚠️') + '</button>' +
            '</div>' +
            '<span class="kt-pill ' + (driveOk ? 'teal' : 'red') + '">' + (driveOk ? '☁️ Google Drive Terhubung' : '⚠️ Drive Belum Diatur') + '</span>' +
        '</div>';

    let contentHtml = '';
    if (ad.activeTab === 'monitor') contentHtml = window.ktBangunTabMonitorAdminHtml();
    else if (ad.activeTab === 'rooms') contentHtml = window.ktBangunTabKelolaRoomHtml();
    else contentHtml = window.ktBangunTabPengaturanDriveHtml();

    body.innerHTML = navHtml + contentHtml;
};

/* --- TAB 1 ADMIN: PANTAU PER ANGKATAN -> PER KELAS -> PER TUGAS --- */
window.ktKumpulkanDaftarSiswaKelas = function(kelasTarget, angkatanTarget, subMap) {
    let rosterMap = {};
    let addEntry = function(nama, kelas, userKey) {
        let n = String(nama || '').trim();
        let k = String(kelas || '').trim();
        if (!n) return;
        if (kelasTarget && kelasTarget !== 'Semua' && k.toUpperCase() !== kelasTarget.toUpperCase()) return;
        if (angkatanTarget && angkatanTarget !== 'Semua' && window.ktDeteksiAngkatanDariKelas(k) !== angkatanTarget) return;

        let keyNorm = (k + '|' + n).toLowerCase();
        if (!rosterMap[keyNorm]) {
            rosterMap[keyNorm] = { nama: n, kelas: k || 'Umum', userKey: userKey || '' };
        } else if (userKey && !rosterMap[keyNorm].userKey) {
            rosterMap[keyNorm].userKey = userKey;
        }
    };

    Object.keys(window.adminData || {}).forEach(function(kls) {
        let arr = Array.isArray(window.adminData[kls]) ? window.adminData[kls] : Object.values(window.adminData[kls] || {});
        arr.forEach(function(item) {
            let nm = (typeof item === 'object' && item) ? (item.nama || item.namaLengkap || '') : String(item || '');
            addEntry(nm, kls, '');
        });
    });

    Object.keys(window.akunSiswaData || {}).forEach(function(uKey) {
        let ak = window.akunSiswaData[uKey];
        if (ak && ak.namaLengkap && ak.kelas) addEntry(ak.namaLengkap, ak.kelas, uKey);
    });

    Object.keys(subMap || {}).forEach(function(uKey) {
        let sb = subMap[uKey];
        if (sb && sb.nama) addEntry(sb.nama, sb.kelas, uKey);
    });

    return Object.values(rosterMap).sort(function(a, b) {
        let cK = a.kelas.localeCompare(b.kelas);
        return cK !== 0 ? cK : a.nama.localeCompare(b.nama);
    });
};

window.ktBangunTabMonitorAdminHtml = function() {
    let ad = window._ktUiState.admin;
    let allRooms = Object.values(window.KT_STATE.rooms || {}).sort(function(a, b) {
        return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
    });

    let roomsByAngk = allRooms.filter(function(r) {
        if (!r) return false;
        if (ad.filterAngkatan !== 'Semua' && r.angkatan !== ad.filterAngkatan) return false;
        return true;
    });

    let kelasOpts = window.ktDaftarKelasPerAngkatan(ad.filterAngkatan);
    if (ad.filterKelas !== 'Semua' && kelasOpts.indexOf(ad.filterKelas) === -1) {
        ad.filterKelas = 'Semua';
    }

    let roomsFiltered = roomsByAngk.filter(function(r) {
        if (ad.filterKelas === 'Semua') return true;
        let tArr = Array.isArray(r.targetKelas) ? r.targetKelas : [];
        return tArr.length === 0 || tArr.indexOf('SEMUA') !== -1 || tArr.indexOf(ad.filterKelas) !== -1;
    });

    if (roomsFiltered.length > 0 && !roomsFiltered.some(function(r) { return r.id === ad.filterRoomId; })) {
        ad.filterRoomId = roomsFiltered[0].id;
    } else if (roomsFiltered.length === 0) {
        ad.filterRoomId = '';
    }

    let selRoom = ad.filterRoomId ? window.KT_STATE.rooms[ad.filterRoomId] : null;
    let filterBarHtml =
        '<div class="kt-card">' +
            '<div class="kt-grid-3" style="margin-bottom:9px;">' +
                '<div>' +
                    '<label class="kt-lbl">1. Pilih Angkatan</label>' +
                    '<select class="kt-sel" onchange="window._ktUiState.admin.filterAngkatan=this.value; window._ktUiState.admin.filterKelas=\'Semua\'; window.ktRenderModalAdmin();">' +
                        ['Semua', 'Kelas X', 'Kelas XI', 'Kelas XII'].map(function(a) {
                            return '<option value="' + a + '"' + (ad.filterAngkatan === a ? ' selected' : '') + '>' + (a === 'Semua' ? '🌍 Semua Angkatan' : ('🎓 ' + a)) + '</option>';
                        }).join('') +
                    '</select>' +
                '</div>' +
                '<div>' +
                    '<label class="kt-lbl">2. Filter Per Kelas</label>' +
                    '<select class="kt-sel" onchange="window._ktUiState.admin.filterKelas=this.value; window.ktRenderModalAdmin();">' +
                        '<option value="Semua">🏫 Semua Kelas</option>' +
                        kelasOpts.map(function(k) {
                            return '<option value="' + window.ktEsc(k) + '"' + (ad.filterKelas === k ? ' selected' : '') + '>🏫 ' + window.ktEsc(k) + '</option>';
                        }).join('') +
                    '</select>' +
                '</div>' +
                '<div>' +
                    '<label class="kt-lbl">3. Pilih Room Tugas</label>' +
                    '<select class="kt-sel" onchange="window._ktUiState.admin.filterRoomId=this.value; window.ktRenderModalAdmin();">' +
                        (roomsFiltered.length > 0
                            ? roomsFiltered.map(function(r) {
                                return '<option value="' + window.ktEsc(r.id) + '"' + (ad.filterRoomId === r.id ? ' selected' : '') + '>' +
                                    (r.isOpen === false ? '🔒 ' : '🟢 ') + window.ktEsc(r.title + ' (' + (r.angkatan || 'Umum') + ')') +
                                '</option>';
                            }).join('')
                            : '<option value="">— Belum ada room tugas —</option>') +
                    '</select>' +
                '</div>' +
            '</div>' +
            '<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; justify-content:space-between;">' +
                '<div style="display:flex; gap:7px; flex-wrap:wrap; align-items:center; flex:1;">' +
                    '<input type="text" class="kt-inp" style="max-width:260px;" placeholder="🔍 Cari nama siswa..." value="' + window.ktEsc(ad.searchSiswa) + '" oninput="window._ktUiState.admin.searchSiswa=this.value; window.ktRenderModalAdmin();">' +
                    '<select class="kt-sel" style="width:auto;" onchange="window._ktUiState.admin.filterStatus=this.value; window.ktRenderModalAdmin();">' +
                        '<option value="Semua"' + (ad.filterStatus === 'Semua' ? ' selected' : '') + '>Semua Status</option>' +
                        '<option value="Sudah"' + (ad.filterStatus === 'Sudah' ? ' selected' : '') + '>✅ Sudah Kumpul</option>' +
                        '<option value="Belum"' + (ad.filterStatus === 'Belum' ? ' selected' : '') + '>⏳ Belum Kumpul</option>' +
                        '<option value="Terlambat"' + (ad.filterStatus === 'Terlambat' ? ' selected' : '') + '>⏰ Terlambat</option>' +
                    '</select>' +
                '</div>' +
                (selRoom ? '<button type="button" class="kt-btn is-blue" onclick="window.ktExportCsvRoomAdmin(\'' + window.ktEsc(selRoom.id).replace(/'/g, "\\'") + '\')">📥 Export CSV</button>' : '') +
            '</div>' +
        '</div>';

    if (!selRoom) {
        return filterBarHtml +
            '<div class="kt-card" style="text-align:center; padding:34px 16px;">' +
                '<div style="font-size:40px; margin-bottom:8px;">📂</div>' +
                '<div style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:6px;">Belum Ada Room Tugas pada Filter Ini</div>' +
                '<button type="button" class="kt-btn is-primary" onclick="window._ktUiState.admin.activeTab=\'rooms\'; window.ktRenderModalAdmin();">➕ Buat Room Tugas Baru</button>' +
            '</div>';
    }

    let subMap = (window.KT_STATE.submissions && window.KT_STATE.submissions[selRoom.id]) || {};
    let subListAll = Object.values(subMap).filter(Boolean);

    let targetKlsFilter = ad.filterKelas;
    let roster = window.ktKumpulkanDaftarSiswaKelas(targetKlsFilter, selRoom.angkatan || ad.filterAngkatan, subMap);

    if (Array.isArray(selRoom.targetKelas) && selRoom.targetKelas.length > 0 && selRoom.targetKelas.indexOf('SEMUA') === -1) {
        let allowedSet = selRoom.targetKelas.map(function(x) { return x.toUpperCase(); });
        roster = roster.filter(function(r) { return allowedSet.indexOf(r.kelas.toUpperCase()) !== -1; });
    }

    let rowsData = roster.map(function(stObj) {
        let matchedSub = null;
        if (stObj.userKey && subMap[stObj.userKey]) {
            matchedSub = subMap[stObj.userKey];
        } else {
            matchedSub = subListAll.find(function(sb) {
                return String(sb.nama || '').trim().toLowerCase() === stObj.nama.toLowerCase() &&
                       String(sb.kelas || '').trim().toUpperCase() === stObj.kelas.toUpperCase();
            }) || null;
        }
        return { nama: stObj.nama, kelas: stObj.kelas, sub: matchedSub };
    });

    let cntSudah = 0, cntBelum = 0, cntLate = 0, cntChecked = 0;
    let anyFolderUrl = '';
    rowsData.forEach(function(r) {
        if (r.sub) {
            cntSudah++;
            if (r.sub.isLate) cntLate++;
            if (r.sub.checkedByAdmin) cntChecked++;
            if (!anyFolderUrl && r.sub.folderUrl) anyFolderUrl = r.sub.folderUrl;
        } else {
            cntBelum++;
        }
    });

    let qCari = String(ad.searchSiswa || '').trim().toLowerCase();
    let rowsFiltered = rowsData.filter(function(r) {
        if (qCari && r.nama.toLowerCase().indexOf(qCari) === -1 && r.kelas.toLowerCase().indexOf(qCari) === -1) return false;
        if (ad.filterStatus === 'Sudah' && !r.sub) return false;
        if (ad.filterStatus === 'Belum' && r.sub) return false;
        if (ad.filterStatus === 'Terlambat' && (!r.sub || !r.sub.isLate)) return false;
        return true;
    });

    let safeRid = window.ktEsc(selRoom.id).replace(/'/g, "\\'");
    let tbodyHtml = rowsFiltered.length > 0
        ? rowsFiltered.map(function(r, idx) {
            if (!r.sub) {
                return '<tr>' +
                    '<td style="color:#94a3b8; font-weight:700;">' + (idx + 1) + '</td>' +
                    '<td style="font-weight:700; color:#334155;">' + window.ktEsc(r.nama) + '</td>' +
                    '<td><span class="kt-pill gray">' + window.ktEsc(r.kelas) + '</span></td>' +
                    '<td><span class="kt-pill amber">⏳ Belum Kumpul</span></td>' +
                    '<td style="color:#94a3b8;">—</td>' +
                    '<td style="color:#94a3b8;">—</td>' +
                '</tr>';
            }

            let sb = r.sub;
            let safeUkey = window.ktEsc(sb.userKey).replace(/'/g, "\\'");
            let filesHtml = (Array.isArray(sb.items) ? sb.items : []).map(function(it) {
                let ico = it.kind === 'link' ? '🔗' : (it.kind === 'video' ? '🎬' : (it.kind === 'foto' ? '🖼️' : '📄'));
                let sz = it.size ? (' (' + window.ktFormatUkuran(it.size) + ')') : '';
                return '<a class="kt-file-chip" href="' + window.ktEsc(it.url) + '" target="_blank" rel="noopener">' + ico + ' ' + window.ktEsc(it.name || 'Buka') + sz + '</a>';
            }).join('');

            return '<tr style="' + (sb.checkedByAdmin ? 'background:#f0fdf4;' : '') + '">' +
                '<td style="color:#64748b; font-weight:700;">' + (idx + 1) + '</td>' +
                '<td><div style="font-weight:800; color:#0f172a;">' + window.ktEsc(sb.nama) + '</div>' +
                    '<div style="font-size:10px; color:#64748b;">🕒 ' + window.ktFormatWaktuID(sb.submittedAt) + (sb.replacedCount > 0 ? (' • Revisi ' + sb.replacedCount + 'x') : '') + '</div></td>' +
                '<td><span class="kt-pill blue">' + window.ktEsc(sb.kelas) + '</span></td>' +
                '<td>' +
                    (sb.isLate ? '<span class="kt-pill red">⏰ Terlambat</span>' : '<span class="kt-pill teal">✅ Tepat Waktu</span>') +
                    (sb.checkedByAdmin ? '<div style="margin-top:4px;"><span class="kt-pill blue">👀 Dicek</span></div>' : '') +
                '</td>' +
                '<td>' +
                    '<div>' + filesHtml + '</div>' +
                    (sb.note ? '<div style="font-size:11px; color:#475569; margin-top:4px;">📝 Siswa: ' + window.ktEsc(sb.note) + '</div>' : '') +
                    (sb.adminNote ? '<div style="font-size:11px; color:#0369a1; font-weight:700; margin-top:3px;">💬 Guru: ' + window.ktEsc(sb.adminNote) + '</div>' : '') +
                '</td>' +
                '<td style="white-space:nowrap;">' +
                    '<button type="button" class="kt-btn ' + (sb.checkedByAdmin ? '' : 'is-primary') + '" style="padding:4px 8px; font-size:11px;" onclick="window.ktToggleCekManualAdmin(\'' + safeRid + '\',\'' + safeUkey + '\')">' + (sb.checkedByAdmin ? '↩️ Batal Cek' : '✅ Tandai Dicek') + '</button> ' +
                    '<button type="button" class="kt-btn" style="padding:4px 8px; font-size:11px;" title="Tambah catatan manual untuk siswa" onclick="window.ktBeriCatatanManualAdmin(\'' + safeRid + '\',\'' + safeUkey + '\')">💬</button> ' +
                    '<button type="button" class="kt-btn is-danger" style="padding:4px 8px; font-size:11px;" title="Hapus kiriman siswa" onclick="window.ktAdminHapusKiriman(\'' + safeRid + '\',\'' + safeUkey + '\')">🗑️</button>' +
                '</td>' +
            '</tr>';
        }).join('')
        : '<tr><td colspan="6" style="text-align:center; padding:22px; color:#94a3b8;">Tidak ada siswa yang sesuai filter.</td></tr>';

    return filterBarHtml +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:10px 14px;">' +
            '<div style="display:flex; gap:7px; flex-wrap:wrap; align-items:center;">' +
                '<span class="kt-pill teal">✅ Sudah Kumpul: ' + cntSudah + '</span>' +
                '<span class="kt-pill amber">⏳ Belum Kumpul: ' + cntBelum + '</span>' +
                '<span class="kt-pill red">⏰ Terlambat: ' + cntLate + '</span>' +
                '<span class="kt-pill blue">👀 Sudah Dicek Manual: ' + cntChecked + '/' + cntSudah + '</span>' +
            '</div>' +
            (anyFolderUrl ? '<a class="kt-btn is-blue" href="' + window.ktEsc(anyFolderUrl) + '" target="_blank" rel="noopener" style="text-decoration:none;">📁 Buka Folder Drive Tugas Ini</a>' : '') +
        '</div>' +
        '<div class="kt-tbl-wrap"><table class="kt-tbl">' +
            '<thead><tr><th style="width:36px;">No</th><th>Nama Siswa</th><th style="width:82px;">Kelas</th><th style="width:115px;">Status</th><th>Lampiran File / Link (Google Drive)</th><th style="width:165px;">Cek Manual</th></tr></thead>' +
            '<tbody>' + tbodyHtml + '</tbody>' +
        '</table></div>';
};

/* --- TAB 2 ADMIN: BUAT & KELOLA ROOM TUGAS PER ANGKATAN --- */
window.ktBangunTabKelolaRoomHtml = function() {
    let ad = window._ktUiState.admin;
    let kelasAngk = window.ktDaftarKelasPerAngkatan(ad.formAngkatan);

    let chkKelasHtml = '';
    if (!ad.formAllKelas) {
        chkKelasHtml = kelasAngk.length > 0
            ? '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">' +
                  kelasAngk.map(function(k) {
                      let checked = ad.formSelectedKelas.indexOf(k) !== -1;
                      return '<label style="font-size:11.5px; font-weight:700; background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:4px 9px; cursor:pointer;">' +
                          '<input type="checkbox" ' + (checked ? 'checked' : '') + ' onchange="window.ktToggleTargetKelasForm(\'' + window.ktEsc(k).replace(/'/g, "\\'") + '\', this.checked)"> ' + window.ktEsc(k) +
                      '</label>';
                  }).join('') +
              '</div>'
            : '<div style="font-size:11px; color:#64748b; margin-top:4px;">Belum ada daftar kelas untuk ' + window.ktEsc(ad.formAngkatan) + ' di Data Siswa. Pilih "Semua Kelas di Angkatan Ini".</div>';
    }

    let allowedTypesHtml = [
        { k: 'pdf',   l: '📄 PDF (maks 25 MB)' },
        { k: 'foto',  l: '🖼️ Foto (maks 15 MB)' },
        { k: 'video', l: '🎬 Video (maks 100 MB)' },
        { k: 'link',  l: '🔗 Link (Drive/YT/dll)' }
    ].map(function(t) {
        let chk = ad.formAllowed.indexOf(t.k) !== -1;
        return '<label style="font-size:11.5px; font-weight:700; background:#f0fdfa; border:1px solid #99f6e4; color:#0f766e; border-radius:8px; padding:5px 10px; cursor:pointer;">' +
            '<input type="checkbox" ' + (chk ? 'checked' : '') + ' onchange="window.ktToggleAllowedTypeForm(\'' + t.k + '\', this.checked)"> ' + t.l +
        '</label>';
    }).join('');

    let allRooms = Object.values(window.KT_STATE.rooms || {}).sort(function(a, b) {
        return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
    });

    let listRoomsHtml = allRooms.length > 0
        ? allRooms.map(function(r) {
            let safeId = window.ktEsc(r.id).replace(/'/g, "\\'");
            let subCnt = Object.keys((window.KT_STATE.submissions && window.KT_STATE.submissions[r.id]) || {}).length;
            let klsTxt = (!Array.isArray(r.targetKelas) || r.targetKelas.length === 0 || r.targetKelas.indexOf('SEMUA') !== -1)
                ? ('Semua ' + (r.angkatan || 'Kelas'))
                : r.targetKelas.join(', ');

            return '<div class="kt-room-card ' + (r.isOpen === false ? 'is-closed' : '') + '">' +
                '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">' +
                    '<div>' +
                        '<div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:4px;">' +
                            '<span class="kt-pill blue">' + window.ktEsc(r.angkatan || 'Umum') + '</span>' +
                            '<span class="kt-pill purple">🏫 ' + window.ktEsc(klsTxt) + '</span>' +
                            '<span class="kt-pill ' + (r.isOpen === false ? 'gray' : 'teal') + '">' + (r.isOpen === false ? '🔒 Ditutup' : '🟢 Dibuka') + '</span>' +
                            '<span class="kt-pill amber">📥 ' + subCnt + ' Pengumpul</span>' +
                        '</div>' +
                        '<div style="font-size:14.5px; font-weight:800; color:#0f172a;">' + window.ktEsc(r.title) + '</div>' +
                        (r.deadline ? '<div style="font-size:11px; color:#64748b; margin-top:2px;">⏰ Deadline: ' + window.ktFormatWaktuID(r.deadline) + '</div>' : '') +
                    '</div>' +
                    '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
                        '<button type="button" class="kt-btn is-blue" onclick="window._ktUiState.admin.filterAngkatan=\'' + window.ktEsc(r.angkatan || 'Semua').replace(/'/g, "\\'") + '\'; window._ktUiState.admin.filterKelas=\'Semua\'; window._ktUiState.admin.filterRoomId=\'' + safeId + '\'; window._ktUiState.admin.activeTab=\'monitor\'; window.ktRenderModalAdmin();">👀 Lihat Kiriman</button>' +
                        '<button type="button" class="kt-btn" onclick="window.ktMuatEditRoomForm(\'' + safeId + '\')">✏️ Edit</button>' +
                        '<button type="button" class="kt-btn is-amber" onclick="window.ktToggleBukaTutupRoom(\'' + safeId + '\')">' + (r.isOpen === false ? '🔓 Buka' : '🔒 Tutup') + '</button>' +
                        '<button type="button" class="kt-btn is-danger" onclick="window.ktKonfirmasiHapusRoom(\'' + safeId + '\')">🗑️</button>' +
                    '</div>' +
                '</div>' +
            '</div>';
        }).join('')
        : '<div style="text-align:center; padding:22px; color:#94a3b8; font-size:12px;">Belum ada room tugas yang dibuat.</div>';

    return '<div class="kt-card">' +
            '<div class="kt-card-head">' +
                '<div class="kt-title">' + (ad.editRoomId ? '✏️ Edit Room Kumpul Tugas' : '➕ Buat Room Kumpul Tugas Baru') + '</div>' +
                (ad.editRoomId ? '<button type="button" class="kt-btn" onclick="window.ktResetFormRoom()">Batal Edit</button>' : '') +
            '</div>' +
            '<div class="kt-grid-3" style="margin-bottom:10px;">' +
                '<div>' +
                    '<label class="kt-lbl">Angkatan Tujuan</label>' +
                    '<select class="kt-sel" onchange="window._ktUiState.admin.formAngkatan=this.value; window._ktUiState.admin.formSelectedKelas=[]; window.ktRenderModalAdmin();">' +
                        ['Kelas X', 'Kelas XI', 'Kelas XII', 'Semua'].map(function(a) {
                            return '<option value="' + a + '"' + (ad.formAngkatan === a ? ' selected' : '') + '>' + (a === 'Semua' ? '🌍 Semua Angkatan' : ('🎓 ' + a)) + '</option>';
                        }).join('') +
                    '</select>' +
                '</div>' +
                '<div>' +
                    '<label class="kt-lbl">Judul Tugas</label>' +
                    '<input type="text" id="kt-rm-title" class="kt-inp" placeholder="Mis: Laporan Praktikum Uji Sachs" value="' + window.ktEsc(ad.formTitle) + '" oninput="window._ktUiState.admin.formTitle=this.value">' +
                '</div>' +
                '<div>' +
                    '<label class="kt-lbl">Batas Waktu / Deadline (Opsional)</label>' +
                    '<input type="datetime-local" id="kt-rm-deadline" class="kt-inp" value="' + window.ktEsc(ad.formDeadline) + '" onchange="window._ktUiState.admin.formDeadline=this.value">' +
                '</div>' +
            '</div>' +
            '<div style="margin-bottom:10px;">' +
                '<label class="kt-lbl">Cakupan Kelas</label>' +
                '<div style="display:flex; gap:12px; flex-wrap:wrap; font-size:12px; font-weight:700;">' +
                    '<label style="cursor:pointer;"><input type="radio" name="kt-scope-kls" ' + (ad.formAllKelas ? 'checked' : '') + ' onchange="window._ktUiState.admin.formAllKelas=true; window.ktRenderModalAdmin();"> Semua Kelas di ' + window.ktEsc(ad.formAngkatan) + '</label>' +
                    '<label style="cursor:pointer;"><input type="radio" name="kt-scope-kls" ' + (!ad.formAllKelas ? 'checked' : '') + ' onchange="window._ktUiState.admin.formAllKelas=false; window.ktRenderModalAdmin();"> Pilih Kelas Tertentu Saja</label>' +
                '</div>' +
                chkKelasHtml +
            '</div>' +
            '<div style="margin-bottom:10px;">' +
                '<label class="kt-lbl">Jenis Kiriman yang Diizinkan</label>' +
                '<div style="display:flex; gap:8px; flex-wrap:wrap;">' + allowedTypesHtml + '</div>' +
            '</div>' +
            '<div style="margin-bottom:10px;">' +
                '<label class="kt-lbl">Instruksi Tugas (Opsional)</label>' +
                '<textarea id="kt-rm-desc" class="kt-ta" rows="2" placeholder="Tuliskan ketentuan file, format penamaan, atau petunjuk pengerjaan..." oninput="window._ktUiState.admin.formDesc=this.value">' + window.ktEsc(ad.formDesc) + '</textarea>' +
            '</div>' +
            '<div style="display:flex; justify-content:flex-end;">' +
                '<button type="button" class="kt-btn is-primary" style="padding:9px 18px;" onclick="window.ktSimpanFormRoomAdmin()">' + (ad.editRoomId ? '💾 Simpan Perubahan Room' : '🚀 Terbitkan Room Tugas') + '</button>' +
            '</div>' +
        '</div>' +
        '<div class="kt-card">' +
            '<div class="kt-card-head"><div class="kt-title">📋 Semua Room Tugas (' + allRooms.length + ')</div></div>' +
            '<div style="display:flex; flex-direction:column; gap:10px;">' + listRoomsHtml + '</div>' +
        '</div>';
};

/* --- TAB 3 ADMIN: PENGATURAN GOOGLE DRIVE (APPS SCRIPT) --- */
window.ktBangunTabPengaturanDriveHtml = function() {
    let cfg = window.KT_STATE.config || {};
    let ad = window._ktUiState.admin;
    return '<div class="kt-card">' +
        '<div class="kt-card-head"><div class="kt-title">⚙️ Koneksi Google Drive (Google Apps Script)</div></div>' +
        '<div style="margin-bottom:10px;">' +
            '<label class="kt-lbl">URL Web App Google Apps Script (Wajib untuk Upload PDF/Foto/Video)</label>' +
            '<input type="url" id="kt-cfg-gas" class="kt-inp" placeholder="https://script.google.com/macros/s/.../exec" value="' + window.ktEsc(cfg.gasUrl || '') + '">' +
        '</div>' +
        '<div style="margin-bottom:12px;">' +
            '<label class="kt-lbl">ID Folder Induk Google Drive (Opsional — kosongkan agar otomatis dibuatkan folder "Kumpul Tugas Mardikawan")</label>' +
            '<input type="text" id="kt-cfg-folder" class="kt-inp" placeholder="Contoh: 1AbCdEfGhIjKlMnOpQrStUvWxYz" value="' + window.ktEsc(cfg.rootFolderId || '') + '">' +
        '</div>' +
        '<div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">' +
            '<button type="button" class="kt-btn is-primary" onclick="window.ktSimpanPengaturanDriveAdmin()">💾 Simpan Pengaturan Drive</button>' +
            '<button type="button" class="kt-btn is-blue" onclick="window.ktTesKoneksiDriveAdmin()">🧪 Tes Koneksi Google Drive</button>' +
        '</div>' +
        (ad.driveTestMsg ? '<div style="margin-top:10px; font-size:12px; font-weight:700; padding:9px 12px; border-radius:9px; background:#f0fdfa; border:1px solid #5eead4; color:#0f766e;">' + ad.driveTestMsg + '</div>' : '') +
        '<div class="kt-warn-box" style="margin-top:12px;">' +
            '<b>📌 Struktur Folder Otomatis di Google Drive:</b><br>' +
            '<code>Folder Induk / Kelas X / X-1 / Judul Tugas / X-1_NamaSiswa_NamaFile</code><br>' +
            'File video dibatasi maksimal <b>100 MB/file</b>. Jika lebih besar, siswa otomatis diminta mengompres videonya atau mengirim link YouTube/Google Drive.' +
        '</div>' +
    '</div>';
};

/* --- AKSI-AKSI ADMIN --- */
window.ktToggleTargetKelasForm = function(kls, isChecked) {
    let arr = window._ktUiState.admin.formSelectedKelas;
    if (isChecked && arr.indexOf(kls) === -1) arr.push(kls);
    if (!isChecked) window._ktUiState.admin.formSelectedKelas = arr.filter(function(x) { return x !== kls; });
};

window.ktToggleAllowedTypeForm = function(tipe, isChecked) {
    let arr = window._ktUiState.admin.formAllowed;
    if (isChecked && arr.indexOf(tipe) === -1) arr.push(tipe);
    if (!isChecked) window._ktUiState.admin.formAllowed = arr.filter(function(x) { return x !== tipe; });
};

window.ktResetFormRoom = function() {
    let ad = window._ktUiState.admin;
    ad.editRoomId = '';
    ad.formTitle = '';
    ad.formDesc = '';
    ad.formDeadline = '';
    ad.formAllKelas = true;
    ad.formSelectedKelas = [];
    ad.formAllowed = ['pdf', 'foto', 'video', 'link'];
    window.ktRenderModalAdmin();
};

window.ktMuatEditRoomForm = function(roomId) {
    let r = window.KT_STATE.rooms[roomId];
    if (!r) return;
    let ad = window._ktUiState.admin;
    ad.editRoomId = r.id;
    ad.formAngkatan = r.angkatan || 'Kelas X';
    ad.formTitle = r.title || '';
    ad.formDesc = r.desc || '';
    ad.formDeadline = r.deadline || '';
    let tk = Array.isArray(r.targetKelas) ? r.targetKelas : ['SEMUA'];
    ad.formAllKelas = (tk.length === 0 || tk.indexOf('SEMUA') !== -1);
    ad.formSelectedKelas = ad.formAllKelas ? [] : tk.slice();
    ad.formAllowed = Array.isArray(r.allowedTypes) && r.allowedTypes.length > 0 ? r.allowedTypes.slice() : ['pdf', 'foto', 'video', 'link'];
    window.ktRenderModalAdmin();
};

window.ktSimpanFormRoomAdmin = function() {
    let ad = window._ktUiState.admin;
    let title = String(ad.formTitle || '').trim();
    if (!title) return alert('⚠️ Judul room tugas wajib diisi!');
    if (!Array.isArray(ad.formAllowed) || ad.formAllowed.length === 0) {
        return alert('⚠️ Pilih minimal 1 jenis kiriman yang diizinkan (PDF/Foto/Video/Link).');
    }
    if (!ad.formAllKelas && ad.formSelectedKelas.length === 0) {
        return alert('⚠️ Centang minimal 1 kelas tujuan atau pilih "Semua Kelas".');
    }

    let existing = ad.editRoomId ? window.KT_STATE.rooms[ad.editRoomId] : null;
    let roomObj = {
        id: existing ? existing.id : ('kt_' + Date.now()),
        title: title,
        desc: String(ad.formDesc || '').trim(),
        angkatan: ad.formAngkatan || 'Kelas X',
        targetKelas: ad.formAllKelas ? ['SEMUA'] : ad.formSelectedKelas.slice(),
        allowedTypes: ad.formAllowed.slice(),
        deadline: ad.formDeadline || '',
        isOpen: existing ? (existing.isOpen !== false) : true,
        createdAt: existing ? (existing.createdAt || Date.now()) : Date.now(),
        updatedAt: Date.now()
    };

    window.ktSimpanRoomTugas(roomObj, function() {
        ad.filterRoomId = roomObj.id;
        window.ktResetFormRoom();
        alert('✅ Room tugas "' + roomObj.title + '" berhasil disimpan!');
    });
};

window.ktToggleBukaTutupRoom = function(roomId) {
    let r = window.KT_STATE.rooms[roomId];
    if (!r) return;
    r.isOpen = (r.isOpen === false);
    r.updatedAt = Date.now();
    window.ktSimpanRoomTugas(r, function() { window.ktRenderModalAdmin(); });
};

window.ktKonfirmasiHapusRoom = function(roomId) {
    let r = window.KT_STATE.rooms[roomId];
    if (!r) return;
    if (!confirm('Hapus room tugas "' + r.title + '" beserta daftar catatannya dari web?\n(File yang sudah masuk ke Google Drive tetap aman di Drive Anda)')) return;
    window.ktHapusRoomTugas(roomId, function() { window.ktRenderModalAdmin(); });
};

window.ktToggleCekManualAdmin = function(roomId, userKey) {
    let sb = window.KT_STATE.submissions[roomId] && window.KT_STATE.submissions[roomId][userKey];
    if (!sb) return;
    sb.checkedByAdmin = !sb.checkedByAdmin;
    window.ktSimpanKirimanSiswaKeDB(roomId, userKey, sb, function() { window.ktRenderModalAdmin(); });
};

window.ktBeriCatatanManualAdmin = function(roomId, userKey) {
    let sb = window.KT_STATE.submissions[roomId] && window.KT_STATE.submissions[roomId][userKey];
    if (!sb) return;
    let note = prompt('Tulis catatan pengecekan manual untuk ' + sb.nama + ' (kosongkan untuk hapus catatan):', sb.adminNote || '');
    if (note === null) return;
    sb.adminNote = String(note).trim();
    if (sb.adminNote) sb.checkedByAdmin = true;
    window.ktSimpanKirimanSiswaKeDB(roomId, userKey, sb, function() { window.ktRenderModalAdmin(); });
};

window.ktAdminHapusKiriman = function(roomId, userKey) {
    let sb = window.KT_STATE.submissions[roomId] && window.KT_STATE.submissions[roomId][userKey];
    if (!sb) return;
    if (!confirm('Hapus kiriman milik ' + sb.nama + ' agar siswa bisa mengirim ulang dari awal?')) return;
    window.ktHapusKirimanSiswa(roomId, userKey, function() { window.ktRenderModalAdmin(); });
};

window.ktSimpanPengaturanDriveAdmin = function() {
    let gasUrl = (document.getElementById('kt-cfg-gas') || {}).value || '';
    let folderId = (document.getElementById('kt-cfg-folder') || {}).value || '';
    window.ktSimpanConfigDrive(gasUrl, folderId, function() {
        window._ktUiState.admin.driveTestMsg = '✅ Pengaturan Google Drive berhasil disimpan ke Firebase!';
        window.ktRenderModalAdmin();
    });
};

window.ktTesKoneksiDriveAdmin = async function() {
    let gasUrl = String((document.getElementById('kt-cfg-gas') || {}).value || '').trim();
    let folderId = String((document.getElementById('kt-cfg-folder') || {}).value || '').trim();
    if (!gasUrl) return alert('⚠️ Tempelkan URL Web App Google Apps Script terlebih dahulu.');

    window.ktSimpanConfigDrive(gasUrl, folderId);
    window._ktUiState.admin.driveTestMsg = '⏳ Menguji koneksi ke Google Drive...';
    window.ktRenderModalAdmin();

    try {
        let res = await window.ktPanggilGas({ action: 'ping', rootFolderId: folderId });
        window._ktUiState.admin.driveTestMsg = '✅ Koneksi berhasil! Folder Induk: <b>' + window.ktEsc(res.folderName) + '</b> (<a href="' + window.ktEsc(res.folderUrl) + '" target="_blank" rel="noopener">Buka Folder Drive</a>)';
    } catch (err) {
        window._ktUiState.admin.driveTestMsg = '❌ Gagal terhubung: ' + window.ktEsc(err && err.message ? err.message : String(err));
    }
    window.ktRenderModalAdmin();
};

window.ktExportCsvRoomAdmin = function(roomId) {
    let room = window.KT_STATE.rooms[roomId];
    if (!room) return;
    let ad = window._ktUiState.admin;
    let subMap = (window.KT_STATE.submissions && window.KT_STATE.submissions[roomId]) || {};
    let subListAll = Object.values(subMap).filter(Boolean);
    let roster = window.ktKumpulkanDaftarSiswaKelas(ad.filterKelas, room.angkatan || ad.filterAngkatan, subMap);

    let lines = ['No,Nama Siswa,Kelas,Status,Waktu Kumpul,Sudah Dicek,Catatan Guru,Link Lampiran'];
    roster.forEach(function(stObj, idx) {
        let sb = (stObj.userKey && subMap[stObj.userKey]) || subListAll.find(function(x) {
            return String(x.nama || '').trim().toLowerCase() === stObj.nama.toLowerCase() &&
                   String(x.kelas || '').trim().toUpperCase() === stObj.kelas.toUpperCase();
        }) || null;
        let links = sb && Array.isArray(sb.items) ? sb.items.map(function(it) { return it.url; }).join(' | ') : '';
        lines.push([
            idx + 1,
            '"' + String(stObj.nama).replace(/"/g, '""') + '"',
            '"' + String(stObj.kelas).replace(/"/g, '""') + '"',
            sb ? (sb.isLate ? 'Terlambat' : 'Tepat Waktu') : 'Belum Kumpul',
            sb ? ('"' + window.ktFormatWaktuID(sb.submittedAt) + '"') : '-',
            sb && sb.checkedByAdmin ? 'Ya' : 'Belum',
            sb && sb.adminNote ? ('"' + String(sb.adminNote).replace(/"/g, '""') + '"') : '',
            '"' + links.replace(/"/g, '""') + '"'
        ].join(','));
    });

    let blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    let url = URL.createObjectURL(blob);
    let a = document.createElement('a');
    a.href = url;
    a.download = 'KumpulTugas_' + String(room.title || 'Room').replace(/[^a-zA-Z0-9_-]/g, '_') + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function() { URL.revokeObjectURL(url); }, 2000);
};

/* =========================================================================
   4. INISIALISASI OTOMATIS & PEMANTAUAN TOMBOL (SIDEBAR + MY WORKSPACE)
   ========================================================================= */
window.ktInisialisasiOtomatis = function() {
    window.ktPasangTombolSidebar();
    window.ktPasangTombolWorkspace();
    if (!window._ktInitialFetchDone) {
        window._ktInitialFetchDone = true;
        window.ktMuatSemuaData(false, function() {
            window.ktPerbaruiBadgeSidebar();
        });
    }
};

document.addEventListener('DOMContentLoaded', function() {
    window.ktInisialisasiOtomatis();
    setTimeout(window.ktInisialisasiOtomatis, 800);
    setTimeout(window.ktInisialisasiOtomatis, 2200);

    let obs = new MutationObserver(function() {
        if (!document.getElementById('btn-sidebar-kumpul-tugas')) window.ktPasangTombolSidebar();
        if (!document.getElementById('btn-workspace-kumpul-tugas')) window.ktPasangTombolWorkspace();
    });
    if (document.body) obs.observe(document.body, { childList: true, subtree: true });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            let mAdm = document.getElementById('modal-admin-kumpul-tugas');
            if (mAdm && mAdm.style.display === 'flex') { window.ktTutupModalAdmin(); return; }
            let mSis = document.getElementById('modal-kumpul-tugas-siswa');
            if (mSis && mSis.style.display === 'flex') { window.ktTutupModalSiswa(); }
        }
    });
});