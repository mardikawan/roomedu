/* =========================================================================
   MY SIDE HUSTLE — UI PROGRES SISWA, KALENDER CENTANG, & RENDER REKAP A4
   - Tampilan awal: Progress bar per siswa + notifikasi pertemuan habis
   - Kalender interaktif centang tanggal + catatan agenda tersinkron target
   - Render dokumen rekap A4 per siswa siap Cetak/PDF, Salin WA, & Export CSV
   ========================================================================= */

window._shUiState = {
    showStudentForm: false,
    editStudentId: '',
    selectedStudentId: '',
    selectedCycleNo: null,
    selectedDateISO: '',
    editSessionId: '',
    sessionTime: '16:00',
    sessionAgenda: '',
    sessionNote: '',
    rekapStudentId: '',
    rekapCycleMode: 'ACTIVE', // 'ACTIVE' | number | 'ALL'
    searchStudent: ''
};

window.shNamaBulanID = function(ym) {
    if (!ym || ym.length < 7) return ym || '-';
    let p = ym.split('-');
    let dt = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, 1);
    try { return dt.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }); }
    catch (e) { return ym; }
};

window.shFormatTglPanjang = function(iso) {
    if (!iso || iso.length < 10) return '-';
    let p = iso.slice(0, 10).split('-');
    let dt = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
    try { return dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); }
    catch (e) { return iso; }
};

window.shGeserBulan = function(delta) {
    window.shInitDefaultState();
    let ym = window.SH_STATE.selectedMonth || window.pgTodayISO().slice(0, 7);
    let p = ym.split('-');
    let dt = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1 + delta, 1);
    window.SH_STATE.selectedMonth = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0');
    window.pgRenderActiveView();
};

window.shPilihBulan = function(ym) {
    if (!ym || ym.length < 7) return;
    window.SH_STATE.selectedMonth = ym.slice(0, 7);
    window.pgRenderActiveView();
};

/* =========================================================================
   DIALOG & TOAST KUSTOM (PENGGANTI ALERT / CONFIRM "WEB SAYS" BROWSER)
   ========================================================================= */
window.shTampilkanToast = function(pesan, isWarn) {
    let old = document.getElementById('sh-toast-notif');
    if (old) old.remove();
    let el = document.createElement('div');
    el.id = 'sh-toast-notif';
    el.className = 'sh-toast' + (isWarn ? ' is-warn' : '');
    el.innerText = String(pesan || '');
    document.body.appendChild(el);
    setTimeout(function() { el.classList.add('is-show'); }, 15);
    clearTimeout(window._shToastTimer);
    window._shToastTimer = setTimeout(function() {
        el.classList.remove('is-show');
        setTimeout(function() { if (el.parentNode) el.remove(); }, 250);
    }, 3200);
};

window.shTutupDialog = function() {
    let ov = document.getElementById('sh-custom-dialog');
    if (ov) ov.style.display = 'none';
    window._shDialogOnConfirm = null;
};

window.shTampilkanDialog = function(opts) {
    let o = opts || {};
    let ov = document.getElementById('sh-custom-dialog');
    if (!ov) {
        ov = document.createElement('div');
        ov.id = 'sh-custom-dialog';
        ov.className = 'pg-modal-overlay';
        ov.style.zIndex = '10020';
        ov.onclick = function(e) {
            if (e.target === ov) window.shTutupDialog();
        };
        document.body.appendChild(ov);
    }
    window._shDialogOnConfirm = (typeof o.onConfirm === 'function') ? o.onConfirm : null;

    let icon = o.icon || '🔔';
    let title = o.title || 'Konfirmasi';
    let msgHtml = window.pgEsc(o.message || '').replace(/\n/g, '<br>');
    let confirmTxt = o.confirmText || 'Ya, Lanjutkan';
    let cancelTxt = o.cancelText || 'Batal';
    let isAlertOnly = Boolean(o.alertOnly);
    let btnCls = o.danger ? 'pg-btn is-danger' : 'pg-btn is-primary';

    ov.innerHTML =
        '<div class="sh-dialog-box">' +
            '<div class="sh-dialog-head">' +
                '<span class="sh-dialog-ico">' + icon + '</span>' +
                '<div style="font-size:15px; font-weight:900; color:#0f172a;">' + window.pgEsc(title) + '</div>' +
            '</div>' +
            '<div class="sh-dialog-msg">' + msgHtml + '</div>' +
            '<div class="sh-dialog-actions">' +
                (!isAlertOnly ? '<button type="button" class="pg-btn" onclick="window.shTutupDialog()">' + window.pgEsc(cancelTxt) + '</button>' : '') +
                '<button type="button" class="' + btnCls + '" onclick="window.shEksekusiDialogConfirm()">' + window.pgEsc(confirmTxt) + '</button>' +
            '</div>' +
        '</div>';
    ov.style.display = 'flex';
};

window.shEksekusiDialogConfirm = function() {
    let cb = window._shDialogOnConfirm;
    window.shTutupDialog();
    if (typeof cb === 'function') cb();
};

window.shBangunLogoKopHtml = function(cfg) {
    let styleMode = (cfg && cfg.logoStyle === 'light') ? 'light' : 'dark';
    let cls = 'sh-rep-logo' + (styleMode === 'dark' ? ' is-dark' : '');
    if (cfg && cfg.logoDataUrl) {
        return '<div class="' + cls + '"><img src="' + cfg.logoDataUrl + '" alt="Logo"></div>';
    }
    let defaultSvg =
        '<svg viewBox="0 0 64 64" width="38" height="38" xmlns="http://www.w3.org/2000/svg">' +
            '<path d="M12 22 C16 14, 24 16, 28 28 L31 39 L44 13 L51 17 L34 49 C32 54, 25 55, 24 49 C23 44, 25 38, 26 35 L23 25 C21 20, 17 20, 15 24 Z" fill="#e8c36e"/>' +
            '<rect x="46" y="10" width="3" height="9" rx="1" transform="rotate(-32 46 10)" fill="#e8c36e"/>' +
            '<rect x="51" y="13" width="3" height="9" rx="1" transform="rotate(-32 51 13)" fill="#e8c36e"/>' +
        '</svg>';
    return '<div class="' + cls + '">' + defaultSvg + '</div>';
};

window.shProsesUploadLogo = function(inputEl) {
    if (!inputEl || !inputEl.files || !inputEl.files[0]) return;
    let file = inputEl.files[0];
    if (!file.type || file.type.indexOf('image/') !== 0) {
        return window.shTampilkanToast('⚠️ Pilih file gambar (PNG / JPG / WEBP).', true);
    }
    let reader = new FileReader();
    reader.onload = function() {
        let img = new Image();
        img.onload = function() {
            let maxW = 420;
            let maxH = 180;
            let ratio = Math.min(1, maxW / img.width, maxH / img.height);
            let w = Math.max(1, Math.round(img.width * ratio));
            let h = Math.max(1, Math.round(img.height * ratio));
            let cv = document.createElement('canvas');
            cv.width = w;
            cv.height = h;
            let ctx = cv.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            let isPng = (file.type === 'image/png' || file.type === 'image/webp');
            let dataUrl = isPng ? cv.toDataURL('image/png') : cv.toDataURL('image/jpeg', 0.9);
            window.SH_STATE.settings.logoDataUrl = dataUrl;
            window.shSimpanSemuaData(true);
            window.pgRenderActiveView();
            window.shTampilkanToast('✅ Logo kop laporan berhasil dipasang!');
        };
        img.src = reader.result;
    };
    reader.readAsDataURL(file);
};

window.shHapusLogoKop = function() {
    window.SH_STATE.settings.logoDataUrl = '';
    window.shSimpanSemuaData(true);
    window.pgRenderActiveView();
    window.shTampilkanToast('Logo dikembalikan ke ikon bawaan.');
};

/* =========================================================================
   ROUTER UTAMA TAMPILAN MY SIDE HUSTLE
   ========================================================================= */
window.shRenderView = function(stage, menuKey) {
    window.shInitDefaultState();
    if (menuKey === 'sh_progres') window.shRenderProgres(stage);
    else if (menuKey === 'sh_kalender') window.shRenderKalender(stage);
    else if (menuKey === 'sh_rekap') window.shRenderRekap(stage);
    else if (menuKey === 'sh_pengaturan') window.shRenderPengaturan(stage);
    else window.shRenderProgres(stage);
};

/* =========================================================================
   MENU 1: PROGRES & TARGET KEHADIRAN SETIAP SISWA (TAMPILAN AWAL)
   ========================================================================= */
window.shBangunFormMuridHtml = function() {
    let ui = window._shUiState;
    let editSt = ui.editStudentId ? window.shGetStudent(ui.editStudentId) : null;
    let today = window.pgTodayISO();

    return '<section class="pg-card" style="border:1.5px solid #14b8a6; background:#f0fdfa;">' +
        '<div class="pg-card-head">' +
            '<div class="pg-card-title">' + (editSt ? ('✏️ Edit Data Murid: ' + window.pgEsc(editSt.nama)) : '➕ Tambah Murid Les Privat Baru') + '</div>' +
            '<button type="button" class="pg-btn" onclick="window.shTutupFormMurid()">Batal</button>' +
        '</div>' +
        '<div class="pg-grid-3" style="margin-bottom:9px;">' +
            '<div><label class="pg-lbl">Nama Lengkap Siswa *</label><input type="text" id="sh-st-nama" class="pg-inp" placeholder="Mis: Alya Putri Ramadhani" value="' + window.pgEsc(editSt ? editSt.nama : '') + '"></div>' +
            '<div><label class="pg-lbl">Kelas / Program Les</label><input type="text" id="sh-st-prog" class="pg-inp" placeholder="Mis: Biologi Kelas XI / IPA SMP" value="' + window.pgEsc(editSt ? editSt.kelasProgram : '') + '"></div>' +
            '<div><label class="pg-lbl">Orang Tua / No. WA</label><input type="text" id="sh-st-wa" class="pg-inp" placeholder="Mis: Ibu Rina (0812xxxx)" value="' + window.pgEsc(editSt ? editSt.ortuWa : '') + '"></div>' +
        '</div>' +
        '<div class="pg-grid-3" style="margin-bottom:10px;">' +
            '<div><label class="pg-lbl">Target Kehadiran (Pertemuan/Periode) *</label><input type="number" id="sh-st-target" class="pg-inp" min="1" max="100" value="' + (editSt ? editSt.targetPertemuan : 8) + '"></div>' +
            '<div><label class="pg-lbl">Tarif Les (Rp, Opsional)</label><input type="number" id="sh-st-tarif" class="pg-inp" min="0" step="10000" placeholder="Mis: 800000" value="' + (editSt ? (editSt.tarifPaket || 0) : 0) + '"></div>' +
            '<div><label class="pg-lbl">Tanggal Mulai</label><input type="date" id="sh-st-mulai" class="pg-inp" value="' + window.pgEsc(editSt ? (editSt.tglMulai || today) : today) + '"></div>' +
        '</div>' +
        '<div style="display:grid; grid-template-columns:1fr auto; gap:8px; align-items:end;">' +
            '<div><label class="pg-lbl">Jadwal Rutin (Catatan Pengingat)</label><input type="text" id="sh-st-rutin" class="pg-inp" placeholder="Mis: Senin & Kamis jam 16.00" value="' + window.pgEsc(editSt ? (editSt.jadwalRutin || '') : '') + '"></div>' +
            '<button type="button" class="pg-btn is-primary" style="padding:8px 18px;" onclick="window.shSubmitFormMurid()">💾 ' + (editSt ? 'Simpan Perubahan' : 'Simpan Murid') + '</button>' +
        '</div>' +
    '</section>';
};

window.shRenderProgres = function(stage) {
    let ui = window._shUiState;
    let ym = window.SH_STATE.selectedMonth || window.pgTodayISO().slice(0, 7);
    let students = window.SH_STATE.students || [];
    let habisList = window.shDaftarSiswaPertemuanHabis();
    let sesiBulanIni = (window.SH_STATE.sessions || []).filter(function(x) {
        return x && String(x.date || '').slice(0, 7) === ym;
    }).length;

    let q = String(ui.searchStudent || '').trim().toLowerCase();
    let filtered = students.filter(function(s) {
        if (!s) return false;
        if (!q) return true;
        return ((s.nama || '') + ' ' + (s.kelasProgram || '') + ' ' + (s.ortuWa || '')).toLowerCase().indexOf(q) !== -1;
    });

    // Notifikasi jika ada siswa yang pertemuannya sudah habis (termasuk habis di tengah bulan)
    let notifHabisHtml = '';
    if (habisList.length > 0) {
        let namaChips = habisList.map(function(h) {
            let sid = window.pgEsc(h.student.id).replace(/'/g, "\\'");
            return '<span style="display:inline-flex; align-items:center; gap:5px; background:#ffffff; border:1px solid #fdba74; border-radius:999px; padding:3px 10px; font-size:11.5px; font-weight:800; color:#9a3412;">' +
                '🔔 ' + window.pgEsc(h.student.nama) + ' (' + h.prog.hadir + '/' + h.prog.target + ')' +
                ' <button type="button" class="pg-chip-btn is-teal" style="padding:1px 7px; font-size:10px;" onclick="window.shBukaRekapSiswa(\'' + sid + '\')">📄 Rekap</button>' +
            '</span>';
        }).join(' ');

        notifHabisHtml =
            '<div class="sh-alert-banner">' +
                '<div style="flex:1; min-width:240px;">' +
                    '<div style="font-size:13px; font-weight:900; color:#c2410c;">🔔 Notifikasi: ' + habisList.length + ' Siswa Pertemuannya Telah Habis!</div>' +
                    '<div style="font-size:11.5px; color:#7c2d12; margin-top:2px;">Target paket pertemuan sudah terpenuhi (bisa di tengah bulan). Segera render rekap untuk orang tua atau mulai paket baru:</div>' +
                    '<div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:7px;">' + namaChips + '</div>' +
                '</div>' +
            '</div>';
    }

    let cardsHtml = '';
    if (filtered.length === 0) {
        cardsHtml =
            '<div class="pg-card" style="text-align:center; padding:38px 20px;">' +
                '<div style="font-size:44px; margin-bottom:8px;">💼</div>' +
                '<div style="font-size:15px; font-weight:800; color:#0f172a; margin-bottom:5px;">' + (students.length === 0 ? 'Belum Ada Murid Les Privat' : 'Murid Tidak Ditemukan') + '</div>' +
                '<div style="font-size:12px; color:#64748b; margin-bottom:14px;">Tambahkan data murid beserta target pertemuannya, lalu centang kehadiran di kalender.</div>' +
                '<button type="button" class="pg-btn is-primary" onclick="window.shBukaFormTambahMurid()">➕ Tambah Murid Pertama</button>' +
            '</div>';
    } else {
        cardsHtml = '<div class="sh-student-grid">' + filtered.map(function(st) {
            let prog = window.shHitungProgresSiswa(st);
            let safeId = window.pgEsc(st.id).replace(/'/g, "\\'");
            let statusPill = prog.isHabis
                ? '<span class="pg-pill red">🔔 Pertemuan Habis (' + prog.hadir + '/' + prog.target + ')</span>'
                : '<span class="pg-pill teal">Sisa ' + prog.sisa + ' Pertemuan</span>';

            let rentangTgl = prog.firstDate
                ? ('📅 ' + window.shFormatTglPanjang(prog.firstDate) + (prog.lastDate && prog.lastDate !== prog.firstDate ? (' – ' + window.shFormatTglPanjang(prog.lastDate)) : ''))
                : ('Belum ada pertemuan dicentang (' + prog.periodLabel + ')');

            let notifCardBox = prog.isHabis
                ? '<div style="background:#fff7ed; border:1px dashed #fb923c; color:#9a3412; border-radius:9px; padding:7px 10px; font-size:11px; font-weight:700; display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">' +
                      '<span>✅ Pertemuan ' + window.pgEsc(prog.periodLabel) + ' selesai!</span>' +
                      '<button type="button" class="pg-chip-btn is-teal" onclick="window.shKonfirmasiPaketBaru(\'' + safeId + '\')">🔄 Mulai Periode Baru</button>' +
                  '</div>'
                : '';

            return '<div class="sh-student-card ' + (prog.isHabis ? 'is-habis' : '') + '">' +
                '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">' +
                    '<div style="min-width:0;">' +
                        '<div style="font-size:15px; font-weight:900; color:#0f172a; line-height:1.25;">' + window.pgEsc(st.nama) + '</div>' +
                        '<div style="font-size:11.5px; color:#64748b; margin-top:2px;">' + window.pgEsc(st.kelasProgram || 'Les Privat') + ' • <b style="color:#0f766e;">📅 ' + window.pgEsc(prog.periodLabel) + '</b></div>' +
                    '</div>' +
                    statusPill +
                '</div>' +

                '<div>' +
                    '<div style="display:flex; justify-content:space-between; align-items:center; font-size:11.5px; font-weight:800; color:#0f172a; margin-bottom:5px;">' +
                        '<span>Progres Kehadiran: <b style="color:' + (prog.isHabis ? '#ea580c' : '#0f766e') + ';">' + prog.hadir + ' / ' + prog.target + ' Sesi</b></span>' +
                        '<span>' + prog.pct + '%</span>' +
                    '</div>' +
                    '<div class="sh-prog-track"><div class="sh-prog-fill ' + (prog.isHabis ? 'is-habis' : '') + '" style="width:' + prog.pct + '%;"></div></div>' +
                    '<div style="font-size:10.5px; color:#64748b; margin-top:5px;">' + rentangTgl + (st.jadwalRutin ? (' • 🕒 ' + window.pgEsc(st.jadwalRutin)) : '') + '</div>' +
                '</div>' +

                notifCardBox +

                '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; padding-top:8px; border-top:1px dashed #e2e8f0;">' +
                    '<div style="display:flex; gap:5px; flex-wrap:wrap;">' +
                        '<button type="button" class="pg-btn is-primary" style="padding:6px 10px; font-size:11px;" onclick="window.shBukaKalenderSiswa(\'' + safeId + '\')">✅ Isi Presensi</button>' +
                        '<button type="button" class="pg-btn is-blue" style="padding:6px 10px; font-size:11px;" onclick="window.shBukaRekapSiswa(\'' + safeId + '\')">📄 Rekap</button>' +
                    '</div>' +
                    '<div style="display:flex; gap:4px;">' +
                        '<button type="button" class="pg-chip-btn" title="Edit murid" onclick="window.shBukaFormEditMurid(\'' + safeId + '\')">✏️</button>' +
                        '<button type="button" class="pg-chip-btn" style="color:#dc2626;" title="Hapus murid" onclick="window.shKonfirmasiHapusMurid(\'' + safeId + '\')">🗑️</button>' +
                    '</div>' +
                '</div>' +
            '</div>';
        }).join('') + '</div>';
    }

    stage.innerHTML =
        '<div class="pg-date-bar">' +
            '<div>' +
                '<div style="font-size:15px; font-weight:800;">💼 Dashboard Progres Les Privat</div>' +
                '<div style="font-size:11px; color:#cbd5e1; margin-top:2px;">Pantau target pertemuan setiap siswa secara real-time (sinkron lintas bulan)</div>' +
            '</div>' +
            '<div class="pg-date-controls">' +
                '<button type="button" class="pg-date-btn is-progres" onclick="window.shBukaKalenderSiswa()">✅ Isi Presensi</button>' +
                '<button type="button" class="pg-date-btn" onclick="window.shBukaFormTambahMurid()">➕ Tambah Murid</button>' +
            '</div>' +
        '</div>' +

        notifHabisHtml +

        '<div class="pg-kpi-grid">' +
            '<div class="pg-kpi-box is-teal"><div class="pg-kpi-lbl">👨‍🎓 Total Murid Les</div><div class="pg-kpi-val">' + students.length + '</div><div class="pg-kpi-sub">Murid terdaftar aktif</div></div>' +
            '<div class="pg-kpi-box"><div class="pg-kpi-lbl">📅 Mengajar Bulan Ini</div><div class="pg-kpi-val">' + sesiBulanIni + ' <span style="font-size:11px;">sesi</span></div><div class="pg-kpi-sub">' + window.pgEsc(window.shNamaBulanID(ym)) + '</div></div>' +
            '<div class="pg-kpi-box ' + (habisList.length > 0 ? 'is-red' : 'is-teal') + '"><div class="pg-kpi-lbl">🔔 Pertemuan Habis</div><div class="pg-kpi-val" style="color:' + (habisList.length > 0 ? '#ea580c' : '#0f766e') + ';">' + habisList.length + '</div><div class="pg-kpi-sub">Siap rekap / perpanjang paket</div></div>' +
            '<div class="pg-kpi-box is-purple"><div class="pg-kpi-lbl">📝 Total Riwayat Sesi</div><div class="pg-kpi-val">' + (window.SH_STATE.sessions || []).length + '</div><div class="pg-kpi-sub">Tersimpan &amp; tersinkron cloud</div></div>' +
        '</div>' +

        (ui.showStudentForm ? window.shBangunFormMuridHtml() : '') +

        '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">' +
            '<input type="text" class="pg-inp" style="max-width:340px;" placeholder="🔍 Cari nama murid / kelas / orang tua..." value="' + window.pgEsc(ui.searchStudent) + '" oninput="window._shUiState.searchStudent=this.value; window.pgRenderActiveView();">' +
            '<button type="button" class="pg-btn is-primary" onclick="window.shBukaFormTambahMurid()">➕ Tambah Murid Baru</button>' +
        '</div>' +

        cardsHtml;
};

window.shBukaFormTambahMurid = function() {
    window._shUiState.showStudentForm = true;
    window._shUiState.editStudentId = '';
    window.pgRenderActiveView();
};

window.shBukaFormEditMurid = function(studentId) {
    window._shUiState.showStudentForm = true;
    window._shUiState.editStudentId = studentId;
    window.pgRenderActiveView();
};

window.shTutupFormMurid = function() {
    window._shUiState.showStudentForm = false;
    window._shUiState.editStudentId = '';
    window.pgRenderActiveView();
};

window.shSubmitFormMurid = function() {
    let res = window.shSimpanMurid({
        id: window._shUiState.editStudentId || '',
        nama: (document.getElementById('sh-st-nama') || {}).value,
        kelasProgram: (document.getElementById('sh-st-prog') || {}).value,
        ortuWa: (document.getElementById('sh-st-wa') || {}).value,
        targetPertemuan: (document.getElementById('sh-st-target') || {}).value,
        tarifPaket: (document.getElementById('sh-st-tarif') || {}).value,
        tglMulai: (document.getElementById('sh-st-mulai') || {}).value,
        jadwalRutin: (document.getElementById('sh-st-rutin') || {}).value
    });
    if (!res.ok) return window.shTampilkanToast('⚠️ ' + res.err, true);

    window._shUiState.showStudentForm = false;
    window._shUiState.editStudentId = '';
    if (!window._shUiState.selectedStudentId) window._shUiState.selectedStudentId = res.student.id;
    window.pgRenderActiveView();
    window.shTampilkanToast('✅ Data murid berhasil disimpan.');
};

window.shKonfirmasiHapusMurid = function(studentId) {
    let st = window.shGetStudent(studentId);
    if (!st) return;
    window.shTampilkanDialog({
        icon: '🗑️',
        title: 'Hapus Data Murid?',
        message: 'Hapus murid "' + st.nama + '" beserta seluruh riwayat jadwal dan agendanya?',
        confirmText: 'Hapus Murid',
        cancelText: 'Batal',
        danger: true,
        onConfirm: function() {
            window.shHapusMurid(studentId);
            if (window._shUiState.selectedStudentId === studentId) window._shUiState.selectedStudentId = '';
            if (window._shUiState.rekapStudentId === studentId) window._shUiState.rekapStudentId = '';
            window.pgRenderActiveView();
            window.shTampilkanToast('Murid "' + st.nama + '" berhasil dihapus.');
        }
    });
};

window.shKonfirmasiPaketBaru = function(studentId) {
    let st = window.shGetStudent(studentId);
    if (!st) return;
    let curLabel = window.shFormatLabelBulanPeriode(st, st.activeCycleNo, true);
    window.shTampilkanDialog({
        icon: '🔄',
        title: 'Mulai Periode Belajar Baru?',
        message: 'Progress bar untuk "' + st.nama + '" akan dimulai dari 0/' + st.targetPertemuan + ' pertemuan.\n\nRiwayat periode ' + curLabel + ' tetap tersimpan aman dan bisa direkap kapan saja.',
        confirmText: 'Mulai Periode Baru',
        cancelText: 'Batal',
        onConfirm: function() {
            window.shMulaiPaketBaruSiswa(studentId);
            window._shUiState.selectedCycleNo = null;
            window.pgRenderActiveView();
            window.shTampilkanToast('✅ Periode belajar baru dimulai untuk ' + st.nama + '.');
        }
    });
};

window.shBukaKalenderSiswa = function(studentId) {
    if (studentId) window._shUiState.selectedStudentId = studentId;
    window._shUiState.selectedCycleNo = null;
    window._shUiState.editSessionId = '';
    window._shUiState.selectedDateISO = window.pgTodayISO();
    window.pgPindahMenu('sh_kalender');
};

window.shBukaRekapSiswa = function(studentId) {
    if (studentId) window._shUiState.rekapStudentId = studentId;
    window._shUiState.rekapCycleMode = 'ACTIVE';
    window.pgPindahMenu('sh_rekap');
};

/* =========================================================================
   MENU 2: KALENDER CENTANG JADWAL & CATATAN AGENDA PER SISWA
   ========================================================================= */
window.shRenderKalender = function(stage) {
    let students = window.SH_STATE.students || [];
    if (students.length === 0) {
        stage.innerHTML =
            '<div class="pg-card" style="text-align:center; padding:42px 20px;">' +
                '<div style="font-size:46px; margin-bottom:8px;">📅</div>' +
                '<div style="font-size:15px; font-weight:800; color:#0f172a; margin-bottom:6px;">Belum Ada Data Murid</div>' +
                '<div style="font-size:12px; color:#64748b; margin-bottom:14px;">Tambahkan murid terlebih dahulu agar kamu bisa mencentang jadwal &amp; mengisi agenda di kalender.</div>' +
                '<button type="button" class="pg-btn is-primary" onclick="window._shUiState.showStudentForm=true; window.pgPindahMenu(\'sh_progres\');">➕ Tambah Murid Les</button>' +
            '</div>';
        return;
    }

    let ui = window._shUiState;
    if (!ui.selectedStudentId || !window.shGetStudent(ui.selectedStudentId)) {
        ui.selectedStudentId = students[0].id;
    }
    let st = window.shGetStudent(ui.selectedStudentId);
    let activeCycle = Math.max(1, Number(st.activeCycleNo) || 1);
    let viewCycle = ui.selectedCycleNo ? Number(ui.selectedCycleNo) : activeCycle;
    let prog = window.shHitungProgresSiswa(st, viewCycle);

    let ym = window.SH_STATE.selectedMonth || window.pgTodayISO().slice(0, 7);
    let thisYm = window.pgTodayISO().slice(0, 7);
    if (!ui.selectedDateISO || ui.selectedDateISO.slice(0, 7) !== ym) {
        ui.selectedDateISO = (ym === thisYm) ? window.pgTodayISO() : (ym + '-01');
    }

    // Semua sesi murid ini pada bulan terpilih (dipetakan per tanggal)
    let allStSessions = window.shGetSessionsByStudent(st.id, 'ALL');
    let byDateMap = {};
    allStSessions.forEach(function(s) {
        if (!byDateMap[s.date]) byDateMap[s.date] = [];
        byDateMap[s.date].push(s);
    });

    // Bangun Grid Kalender Bulanan
    let p = ym.split('-');
    let year = parseInt(p[0], 10);
    let monthIdx = parseInt(p[1], 10) - 1;
    let firstDay = new Date(year, monthIdx, 1);
    let daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    let startOffset = (firstDay.getDay() + 6) % 7; // Senin = 0

    let cellsHtml = '';
    for (let b = 0; b < startOffset; b++) {
        cellsHtml += '<div class="sh-cal-cell is-empty"></div>';
    }
    for (let d = 1; d <= daysInMonth; d++) {
        let iso = year + '-' + String(monthIdx + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        let dayList = byDateMap[iso] || [];
        let curCycleList = dayList.filter(function(x) { return (Number(x.cycleNo) || 1) === viewCycle; });
        let otherCycleList = dayList.filter(function(x) { return (Number(x.cycleNo) || 1) !== viewCycle; });

        let isSel = (iso === ui.selectedDateISO);
        let cls = 'sh-cal-cell';
        if (curCycleList.length > 0) cls += ' is-checked';
        else if (otherCycleList.length > 0) cls += ' is-prev-cycle';
        if (isSel) cls += ' is-selected';

        let badgeChk = '';
        if (curCycleList.length > 0) {
            badgeChk = '<span class="sh-cal-chk">✓' + (curCycleList.length > 1 ? (' ' + curCycleList.length + 'x') : '') + '</span>';
        } else if (otherCycleList.length > 0) {
            let oldLbl = window.shFormatLabelBulanPeriode(st, otherCycleList[0].cycleNo || 1, false);
            badgeChk = '<span class="sh-cal-chk is-old" title="Riwayat ' + window.pgEsc(oldLbl) + '">' + window.pgEsc(oldLbl) + '</span>';
        }

        let previewAgenda = '';
        let firstSesi = curCycleList[0] || otherCycleList[0];
        if (firstSesi) {
            previewAgenda = '<div class="sh-cal-agenda">' + window.pgEsc(firstSesi.agenda || 'Hadir') + '</div>';
        }

        cellsHtml +=
            '<button type="button" class="' + cls + '" onclick="window.shPilihTanggalKalender(\'' + iso + '\')">' +
                '<div class="sh-cal-top"><span>' + d + '</span>' + badgeChk + '</div>' +
                previewAgenda +
            '</button>';
    }

    // Sesi pada tanggal terpilih
    let selDayList = (byDateMap[ui.selectedDateISO] || []).filter(function(x) {
        return (Number(x.cycleNo) || 1) === viewCycle;
    });
    let editObj = ui.editSessionId ? (window.SH_STATE.sessions || []).find(function(x) { return x && x.id === ui.editSessionId; }) : null;

    let selDayListHtml = selDayList.length > 0
        ? selDayList.map(function(s) {
            let sid = window.pgEsc(s.id).replace(/'/g, "\\'");
            return '<div style="background:#ecfdf5; border:1px solid #6ee7b7; border-radius:10px; padding:9px 11px; margin-bottom:7px;">' +
                '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">' +
                    '<span style="font-size:12px; font-weight:800; color:#065f46;">✅ Hadir • 🕒 ' + window.pgEsc(s.time || '-') + '</span>' +
                    '<div style="display:flex; gap:5px;">' +
                        '<button type="button" class="pg-chip-btn" onclick="window.shMuatEditSesi(\'' + sid + '\')">✏️ Edit</button>' +
                        '<button type="button" class="pg-chip-btn" style="color:#dc2626;" onclick="window.shHapusCentangSesi(\'' + sid + '\')">🗑️ Batal Centang</button>' +
                    '</div>' +
                '</div>' +
                '<div style="font-size:12px; font-weight:700; color:#0f172a; margin-top:4px;">📌 ' + window.pgEsc(s.agenda) + '</div>' +
                (s.catatan ? '<div style="font-size:11px; color:#475569; margin-top:2px;">📝 ' + window.pgEsc(s.catatan) + '</div>' : '') +
            '</div>';
        }).join('')
        : '<div style="font-size:11.5px; color:#64748b; background:#f8fafc; border:1px dashed #cbd5e1; border-radius:9px; padding:10px; margin-bottom:10px;">Tanggal ini belum dicentang hadir untuk periode <b>' + window.pgEsc(prog.periodLabel) + '</b>. Isi agenda di bawah lalu klik <b>Centang Hadir</b>.</div>';

    // Dropdown bulan belajar siswa
    let cycleOpts = '';
    for (let c = activeCycle; c >= 1; c--) {
        let lblBln = window.shFormatLabelBulanPeriode(st, c, true);
        cycleOpts += '<option value="' + c + '"' + (viewCycle === c ? ' selected' : '') + '>📅 ' + window.pgEsc(lblBln) + (c === activeCycle ? ' (Aktif)' : ' (Riwayat)') + '</option>';
    }

    let notifHabisStrip = prog.isHabis
        ? '<div class="sh-alert-banner">' +
              '<div>' +
                  '<div style="font-size:13px; font-weight:900; color:#c2410c;">🔔 Pertemuan ' + window.pgEsc(st.nama) + ' (' + window.pgEsc(prog.periodLabel) + ') Telah Habis (' + prog.hadir + '/' + prog.target + ' Sesi)!</div>' +
                  '<div style="font-size:11.5px; color:#7c2d12;">Target pertemuan periode ini sudah terpenuhi. Klik <b>Render Rekap</b> untuk kirim laporan ke orang tua atau <b>Mulai Periode Baru</b> jika lanjut belajar.</div>' +
              '</div>' +
              '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
                  '<button type="button" class="pg-btn is-blue" onclick="window.shBukaRekapSiswa(\'' + window.pgEsc(st.id).replace(/'/g, "\\'") + '\')">📄 Render Rekap</button>' +
                  (viewCycle === activeCycle ? '<button type="button" class="pg-btn is-primary" onclick="window.shKonfirmasiPaketBaru(\'' + window.pgEsc(st.id).replace(/'/g, "\\'") + '\')">🔄 Mulai Periode Baru</button>' : '') +
              '</div>' +
          '</div>'
        : '';

    // Tabel daftar pertemuan pada periode yang sedang dilihat
    let cycleRowsHtml = prog.sessions.length > 0
        ? prog.sessions.map(function(s, idx) {
            let sid = window.pgEsc(s.id).replace(/'/g, "\\'");
            return '<tr>' +
                '<td style="font-weight:800; color:#64748b; text-align:center;">' + (idx + 1) + '</td>' +
                '<td style="white-space:nowrap; font-weight:700;">' + window.shFormatTglPanjang(s.date) + '<div style="font-size:10px; color:#64748b;">🕒 ' + window.pgEsc(s.time || '-') + '</div></td>' +
                '<td style="font-weight:700; color:#0f172a;">' + window.pgEsc(s.agenda) + '</td>' +
                '<td style="color:#475569;">' + window.pgEsc(s.catatan || '-') + '</td>' +
                '<td style="text-align:right; white-space:nowrap;">' +
                    '<button type="button" class="pg-chip-btn" onclick="window.shMuatEditSesi(\'' + sid + '\')">✏️</button> ' +
                    '<button type="button" class="pg-chip-btn" style="color:#dc2626;" onclick="window.shHapusCentangSesi(\'' + sid + '\')">🗑️</button>' +
                '</td>' +
            '</tr>';
        }).join('')
        : '<tr><td colspan="5" style="text-align:center; color:#94a3b8; padding:18px;">Belum ada pertemuan dicentang pada periode ' + window.pgEsc(prog.periodLabel) + '.</td></tr>';

    stage.innerHTML =
        '<div class="pg-date-bar">' +
            '<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">' +
                '<select class="pg-date-input" style="min-width:210px;" onchange="window._shUiState.selectedStudentId=this.value; window._shUiState.selectedCycleNo=null; window._shUiState.editSessionId=\'\'; window.pgRenderActiveView();">' +
                    students.map(function(s) {
                        let pS = window.shHitungProgresSiswa(s);
                        return '<option value="' + window.pgEsc(s.id) + '"' + (s.id === st.id ? ' selected' : '') + '>' +
                            (pS.isHabis ? '🔔 ' : '👤 ') + window.pgEsc(s.nama + ' (' + pS.hadir + '/' + pS.target + ')') +
                        '</option>';
                    }).join('') +
                '</select>' +
                '<select class="pg-date-input" onchange="window._shUiState.selectedCycleNo=Number(this.value); window._shUiState.editSessionId=\'\'; window.pgRenderActiveView();">' + cycleOpts + '</select>' +
            '</div>' +
            '<div class="pg-date-controls">' +
                '<button type="button" class="pg-date-btn" onclick="window.shGeserBulan(-1)">‹ Bulan Lalu</button>' +
                '<button type="button" class="pg-date-btn" onclick="window.shPilihBulan(\'' + thisYm + '\')">Bulan Ini</button>' +
                '<button type="button" class="pg-date-btn" onclick="window.shGeserBulan(1)">Bulan Depan ›</button>' +
                '<input type="month" class="pg-date-input" value="' + window.pgEsc(ym) + '" onchange="window.shPilihBulan(this.value)">' +
            '</div>' +
        '</div>' +

        notifHabisStrip +

        // Strip Progress Bar Siswa Aktif
        '<section class="pg-card" style="padding:12px 16px;">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">' +
                '<div style="font-size:13px; font-weight:800; color:#0f172a;">👤 ' + window.pgEsc(st.nama) + ' <span style="font-weight:600; color:#64748b;">(' + window.pgEsc(st.kelasProgram || 'Les Privat') + ' • <b>' + window.pgEsc(prog.periodLabel) + '</b>)</span></div>' +
                '<div style="font-size:12.5px; font-weight:900; color:' + (prog.isHabis ? '#ea580c' : '#0f766e') + ';">' + prog.hadir + ' / ' + prog.target + ' Pertemuan (' + prog.pct + '%)</div>' +
            '</div>' +
            '<div class="sh-prog-track"><div class="sh-prog-fill ' + (prog.isHabis ? 'is-habis' : '') + '" style="width:' + prog.pct + '%;"></div></div>' +
        '</section>' +

        '<div class="pg-split-2">' +
            // KIRI: KALENDER CENTANG
            '<section class="pg-card">' +
                '<div class="pg-card-head">' +
                    '<div class="pg-card-title" style="text-transform:capitalize;">📅 Kalender ' + window.pgEsc(window.shNamaBulanID(ym)) + '</div>' +
                    '<span class="pg-pill teal">Klik tanggal untuk centang &amp; isi agenda</span>' +
                '</div>' +
                '<div class="pg-cal-weekdays" style="margin-bottom:6px;"><span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span>Sab</span><span>Min</span></div>' +
                '<div class="sh-cal-grid">' + cellsHtml + '</div>' +
                '<div style="font-size:10.5px; color:#64748b; margin-top:10px;">💡 Kotak hijau (<b>✓</b>) = hadir periode <b>' + window.pgEsc(prog.periodLabel) + '</b> • Kotak putus-putus = riwayat pertemuan periode sebelumnya.</div>' +
            '</section>' +

            // KANAN: FORM CENTANG TANGGAL & AGENDA
            '<section class="pg-card">' +
                '<div class="pg-card-head">' +
                    '<div class="pg-card-title">📌 ' + window.pgFormatTglID(ui.selectedDateISO, false) + '</div>' +
                    (editObj ? '<button type="button" class="pg-btn" onclick="window._shUiState.editSessionId=\'\'; window.pgRenderActiveView();">Batal Edit</button>' : '') +
                '</div>' +

                selDayListHtml +

                '<div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:11px 12px;">' +
                    '<div style="font-size:12px; font-weight:800; color:#0f766e; margin-bottom:8px;">' + (editObj ? '✏️ Edit Agenda Pertemuan' : '✅ Centang Hadir &amp; Isi Agenda Materi') + '</div>' +
                    '<div class="pg-grid-2" style="margin-bottom:8px;">' +
                        '<div><label class="pg-lbl">Tanggal</label><input type="date" id="sh-ses-date" class="pg-inp" value="' + window.pgEsc(editObj ? editObj.date : ui.selectedDateISO) + '"></div>' +
                        '<div><label class="pg-lbl">Jam Mengajar</label><input type="time" id="sh-ses-time" class="pg-inp" value="' + window.pgEsc(editObj ? (editObj.time || '16:00') : ui.sessionTime) + '" oninput="window._shUiState.sessionTime=this.value"></div>' +
                    '</div>' +
                    '<div style="margin-bottom:8px;">' +
                        '<label class="pg-lbl">Agenda / Materi yang Diajarkan *</label>' +
                        '<textarea id="sh-ses-agenda" class="pg-inp" rows="2" placeholder="Mis: Pembahasan Metabolisme Enzim + Latihan 15 soal UTBK..." oninput="window._shUiState.sessionAgenda=this.value">' + window.pgEsc(editObj ? editObj.agenda : ui.sessionAgenda) + '</textarea>' +
                    '</div>' +
                    '<div style="margin-bottom:10px;">' +
                        '<label class="pg-lbl">Keterangan (Opsional — ikut masuk ke Rekap)</label>' +
                        '<textarea id="sh-ses-note" class="pg-inp" rows="2" placeholder="Mis: Ganti jadwal, PR halaman 42, tambahan waktu..." oninput="window._shUiState.sessionNote=this.value">' + window.pgEsc(editObj ? (editObj.catatan || '') : ui.sessionNote) + '</textarea>' +
                    '</div>' +
                    '<button type="button" class="pg-btn is-primary" style="width:100%; padding:9px;" onclick="window.shSubmitSesiKalender()">' +
                        (editObj ? '💾 Simpan Perubahan Agenda' : '✅ Centang Hadir &amp; Sinkronkan Target') +
                    '</button>' +
                '</div>' +
            '</section>' +
        '</div>' +

        // TABEL RINGKAS PERTEMUAN PAKET AKTIF
        '<section class="pg-card">' +
            '<div class="pg-card-head">' +
                '<div class="pg-card-title">📋 Daftar Pertemuan &amp; Agenda — ' + window.pgEsc(prog.periodLabelFull) + ' (' + prog.hadir + '/' + prog.target + ')</div>' +
                '<button type="button" class="pg-btn is-blue" onclick="window.shBukaRekapSiswa(\'' + window.pgEsc(st.id).replace(/'/g, "\\'") + '\')">📄 Render Rekap A4</button>' +
            '</div>' +
            '<div class="mb-tbl-wrap"><table class="mb-tbl">' +
                '<thead><tr><th style="width:45px; text-align:center;">No</th><th style="width:130px;">Tanggal &amp; Jam</th><th>Agenda / Materi</th><th>Keterangan</th><th style="width:85px;"></th></tr></thead>' +
                '<tbody>' + cycleRowsHtml + '</tbody>' +
            '</table></div>' +
        '</section>';
};

window.shPilihTanggalKalender = function(iso) {
    window._shUiState.selectedDateISO = iso;
    window._shUiState.editSessionId = '';
    window._shUiState.sessionAgenda = '';
    window._shUiState.sessionNote = '';
    window.pgRenderActiveView();
};

window.shMuatEditSesi = function(sessionId) {
    let s = (window.SH_STATE.sessions || []).find(function(x) { return x && x.id === sessionId; });
    if (!s) return;
    window._shUiState.editSessionId = s.id;
    window._shUiState.selectedDateISO = s.date;
    window._shUiState.sessionTime = s.time || '16:00';
    window._shUiState.sessionAgenda = s.agenda || '';
    window._shUiState.sessionNote = s.catatan || '';
    window.SH_STATE.selectedMonth = s.date.slice(0, 7);
    window.pgRenderActiveView();
};

window.shSubmitSesiKalender = function() {
    let ui = window._shUiState;
    let st = window.shGetStudent(ui.selectedStudentId);
    if (!st) return;

    let activeCycle = Math.max(1, Number(st.activeCycleNo) || 1);
    let viewCycle = ui.selectedCycleNo ? Number(ui.selectedCycleNo) : activeCycle;
    let dateISO = (document.getElementById('sh-ses-date') || {}).value || ui.selectedDateISO || window.pgTodayISO();
    let timeStr = (document.getElementById('sh-ses-time') || {}).value || '16:00';
    let agenda = String((document.getElementById('sh-ses-agenda') || {}).value || '').trim();
    let catatan = String((document.getElementById('sh-ses-note') || {}).value || '').trim();

    if (!agenda) return window.shTampilkanToast('⚠️ Isi agenda / materi yang diajarkan terlebih dahulu.', true);

    let res = window.shSimpanSesiPertemuan({
        id: ui.editSessionId || '',
        studentId: st.id,
        cycleNo: viewCycle,
        date: dateISO,
        time: timeStr,
        agenda: agenda,
        catatan: catatan
    });
    if (!res.ok) return window.shTampilkanToast('⚠️ ' + res.err, true);

    ui.editSessionId = '';
    ui.sessionAgenda = '';
    ui.sessionNote = '';
    ui.selectedDateISO = dateISO;
    window.SH_STATE.selectedMonth = dateISO.slice(0, 7);
    window.pgRenderActiveView();

    if (res.newlyCompleted) {
        window.shTampilkanDialog({
            icon: '🔔',
            title: 'Pertemuan Telah Habis!',
            message: 'Pertemuan untuk "' + st.nama + '" periode ' + res.prog.periodLabel + ' sudah lengkap (' + res.prog.hadir + '/' + res.prog.target + ' sesi).\n\nBuka halaman Render Rekap sekarang untuk export / cetak laporan?',
            confirmText: '📄 Buka Render Rekap',
            cancelText: 'Nanti Saja',
            onConfirm: function() {
                window.shBukaRekapSiswa(st.id);
            }
        });
    } else {
        window.shTampilkanToast('✅ Presensi & agenda berhasil disimpan.');
    }
};

window.shHapusCentangSesi = function(sessionId) {
    window.shTampilkanDialog({
        icon: '🗑️',
        title: 'Batalkan Presensi?',
        message: 'Hapus centang kehadiran beserta keterangan pertemuan pada tanggal ini?',
        confirmText: 'Ya, Hapus',
        cancelText: 'Batal',
        danger: true,
        onConfirm: function() {
            window.shHapusSesiPertemuan(sessionId);
            if (window._shUiState.editSessionId === sessionId) window._shUiState.editSessionId = '';
            window.pgRenderActiveView();
            window.shTampilkanToast('Presensi pertemuan dibatalkan.');
        }
    });
};

/* =========================================================================
   MENU 3: RENDER REKAP RESMI A4 PER SISWA (EXPORT PDF / CETAK / WA / CSV)
   ========================================================================= */
window.shBangunHtmlDokumenRekap = function(st, cycleMode) {
    let cfg = window.SH_STATE.settings || window.SH_DEFAULT_SETTINGS;
    let activeCycle = Math.max(1, Number(st.activeCycleNo) || 1);
    let isAll = (cycleMode === 'ALL');
    let targetCycle = isAll ? 'ALL' : (cycleMode === 'ACTIVE' ? activeCycle : Number(cycleMode) || activeCycle);

    let listSesi = window.shGetSessionsByStudent(st.id, targetCycle);
    let targetNum = Math.max(1, parseInt(st.targetPertemuan, 10) || 8);
    let hadirNum = listSesi.length;
    let sisaNum = isAll ? 0 : Math.max(0, targetNum - hadirNum);
    let periodShort = isAll ? 'Semua Bulan' : window.shFormatLabelBulanPeriode(st, targetCycle, false);
    let periodFull = isAll ? 'Seluruh Riwayat Pertemuan' : window.shFormatLabelBulanPeriode(st, targetCycle, true);
    let statusPaketTxt = isAll
        ? (activeCycle + ' Periode')
        : (hadirNum >= targetNum ? 'SELESAI (HABIS)' : ('Sisa ' + sisaNum + ' Sesi'));

    let periodeStr = listSesi.length > 0
        ? (window.shFormatTglPanjang(listSesi[0].date) + ' s.d. ' + window.shFormatTglPanjang(listSesi[listSesi.length - 1].date))
        : (st.tglMulai ? window.shFormatTglPanjang(st.tglMulai) : '-');

    let todayStr = window.shFormatTglPanjang(window.pgTodayISO());

    let rowsHtml = listSesi.length > 0
        ? listSesi.map(function(s, idx) {
            let blnTag = isAll ? (' <span style="font-size:10px; color:#64748b;">(' + window.pgEsc(window.shFormatLabelBulanPeriode(st, s.cycleNo || 1, false)) + ')</span>') : '';
            return '<tr>' +
                '<td style="text-align:center; font-weight:700;">' + (idx + 1) + '</td>' +
                '<td style="white-space:nowrap; font-weight:700;">' + window.shFormatTglPanjang(s.date) + '</td>' +
                '<td style="white-space:nowrap;">' + window.pgEsc(s.time || '-') + '</td>' +
                '<td style="font-weight:700; color:#1f2937;">' + window.pgEsc(s.agenda || '-') + blnTag + '</td>' +
                '<td>' + window.pgEsc(s.catatan || '-') + '</td>' +
                '<td style="text-align:center; font-weight:800; color:#0f766e;">HADIR</td>' +
            '</tr>';
        }).join('')
        : '<tr><td colspan="6" style="text-align:center; padding:20px; color:#94a3b8;">Belum ada pertemuan tercatat pada periode ini.</td></tr>';

    let tarifDisplay = (Number(st.tarifPaket) || 0) > 0 ? window.shFormatRp(st.tarifPaket) : periodShort;

    return '<div id="sh-report-sheet" class="sh-report-sheet">' +
        '<div class="sh-rep-kop">' +
            '<div style="display:flex; align-items:center; gap:12px;">' +
                window.shBangunLogoKopHtml(cfg) +
                '<div>' +
                    '<div style="font-size:18px; font-weight:900; color:#5c3a21; line-height:1.2;">' + window.pgEsc(cfg.brandTitle) + '</div>' +
                    '<div style="font-size:11.5px; font-weight:700; color:#d97706; margin-top:1px;">' + window.pgEsc(cfg.brandTagline) + '</div>' +
                    '<div style="font-size:10.5px; color:#6b7280; margin-top:2px;">📍 ' + window.pgEsc(cfg.brandAddress) + (cfg.brandContact ? (' • 📞 ' + window.pgEsc(cfg.brandContact)) : '') + '</div>' +
                '</div>' +
            '</div>' +
            '<div class="sh-rep-badge">' + window.pgEsc(cfg.badgeLabel || 'REKAP LES PRIVAT') + '</div>' +
        '</div>' +

        '<div style="text-align:center; margin-bottom:14px;">' +
            '<div style="font-size:15px; font-weight:900; color:#4a2e19; letter-spacing:0.4px;">LAPORAN REKAP PERTEMUAN &amp; AGENDA LES PRIVAT</div>' +
            '<div style="font-size:11.5px; color:#6b7280; margin-top:2px;">' + (isAll ? 'Seluruh Riwayat Pertemuan' : ('Periode Belajar: ' + window.pgEsc(periodFull))) + ' • Dicetak pada: ' + todayStr + '</div>' +
        '</div>' +

        '<table class="sh-rep-meta-tbl">' +
            '<tr>' +
                '<td class="lbl">Nama Siswa</td><td style="font-weight:800;">' + window.pgEsc(st.nama) + '</td>' +
                '<td class="lbl">Program / Kelas</td><td>' + window.pgEsc(st.kelasProgram || 'Les Privat') + '</td>' +
            '</tr>' +
            '<tr>' +
                '<td class="lbl">Orang Tua / WA</td><td>' + window.pgEsc(st.ortuWa || '-') + '</td>' +
                '<td class="lbl">Bulan &amp; Tanggal</td><td><b>' + window.pgEsc(periodShort) + '</b> (' + window.pgEsc(periodeStr) + ')</td>' +
            '</tr>' +
        '</table>' +

        '<div class="sh-rep-kpi-row">' +
            '<div class="sh-rep-kpi green">' +
                '<small>Pertemuan Terlaksana</small>' +
                '<strong>' + hadirNum + (isAll ? ' Sesi' : (' / ' + targetNum + ' Sesi')) + '</strong>' +
            '</div>' +
            '<div class="sh-rep-kpi ' + (hadirNum >= targetNum && !isAll ? 'pink' : 'cream') + '">' +
                '<small>Status Pertemuan</small>' +
                '<strong>' + statusPaketTxt + '</strong>' +
            '</div>' +
            '<div class="sh-rep-kpi cream">' +
                '<small>' + ((Number(st.tarifPaket) || 0) > 0 ? 'Tarif Les' : 'Bulan Belajar') + '</small>' +
                '<strong>' + window.pgEsc(tarifDisplay) + '</strong>' +
            '</div>' +
        '</div>' +

        '<table class="sh-rep-tbl">' +
            '<thead><tr>' +
                '<th style="width:36px; text-align:center;">No</th>' +
                '<th style="width:110px;">Tanggal</th>' +
                '<th style="width:65px;">Jam</th>' +
                '<th>Agenda / Materi Pembelajaran</th>' +
                '<th>Keterangan</th>' +
                '<th style="width:74px; text-align:center;">Status</th>' +
            '</tr></thead>' +
            '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +

        '<div style="font-size:10.5px; color:#6b7280; font-style:italic; margin-top:6px;">' +
            '*Dokumen ini memuat rekap kehadiran serta agenda materi pembelajaran les privat yang telah terlaksana sesuai jadwal.' +
        '</div>' +

        '<div class="sh-rep-sign">' +
            '<div>' +
                '<div>Mengetahui,</div>' +
                '<div style="font-weight:800;">Orang Tua / Wali Siswa</div>' +
                '<div style="height:56px;"></div>' +
                '<div style="font-weight:800;">' + window.pgEsc(st.ortuWa ? st.ortuWa.split('(')[0].trim() : '( ................................ )') + '</div>' +
            '</div>' +
            '<div>' +
                '<div>' + window.pgEsc((cfg.brandAddress || 'Batam').split(',')[0].trim()) + ', ' + todayStr + '</div>' +
                '<div style="font-weight:800;">' + window.pgEsc(cfg.tutorRole || 'Pengajar / Pembimbing') + '</div>' +
                '<div style="height:56px;"></div>' +
                '<div style="font-weight:800;">' + window.pgEsc(cfg.tutorName || 'Mahardika Wiryawan, S.Pd') + '</div>' +
            '</div>' +
        '</div>' +
    '</div>';
};

window.shRenderRekap = function(stage) {
    let students = window.SH_STATE.students || [];
    if (students.length === 0) {
        stage.innerHTML =
            '<div class="pg-card" style="text-align:center; padding:42px 20px;">' +
                '<div style="font-size:46px; margin-bottom:8px;">📄</div>' +
                '<div style="font-size:15px; font-weight:800; color:#0f172a; margin-bottom:6px;">Belum Ada Data Murid untuk Direkap</div>' +
                '<button type="button" class="pg-btn is-primary" onclick="window._shUiState.showStudentForm=true; window.pgPindahMenu(\'sh_progres\');">➕ Tambah Murid Les</button>' +
            '</div>';
        return;
    }

    let ui = window._shUiState;
    if (!ui.rekapStudentId || !window.shGetStudent(ui.rekapStudentId)) {
        ui.rekapStudentId = ui.selectedStudentId || students[0].id;
    }
    let st = window.shGetStudent(ui.rekapStudentId);
    let activeCycle = Math.max(1, Number(st.activeCycleNo) || 1);

    let activeLbl = window.shFormatLabelBulanPeriode(st, activeCycle, true);
    let cycleOpts = '<option value="ACTIVE"' + (ui.rekapCycleMode === 'ACTIVE' ? ' selected' : '') + '>📅 ' + window.pgEsc(activeLbl) + ' (Aktif)</option>';
    for (let c = activeCycle - 1; c >= 1; c--) {
        let oldLbl = window.shFormatLabelBulanPeriode(st, c, true);
        cycleOpts += '<option value="' + c + '"' + (String(ui.rekapCycleMode) === String(c) ? ' selected' : '') + '>📅 ' + window.pgEsc(oldLbl) + ' (Riwayat)</option>';
    }
    cycleOpts += '<option value="ALL"' + (ui.rekapCycleMode === 'ALL' ? ' selected' : '') + '>Semua Riwayat Pertemuan</option>';

    stage.innerHTML =
        '<div class="pg-card" style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">' +
            '<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">' +
                '<select class="pg-sel" style="width:auto; min-width:210px;" onchange="window._shUiState.rekapStudentId=this.value; window._shUiState.rekapCycleMode=\'ACTIVE\'; window.pgRenderActiveView();">' +
                    students.map(function(s) {
                        let pS = window.shHitungProgresSiswa(s);
                        return '<option value="' + window.pgEsc(s.id) + '"' + (s.id === st.id ? ' selected' : '') + '>' +
                            (pS.isHabis ? '🔔 ' : '👤 ') + window.pgEsc(s.nama + ' (' + pS.hadir + '/' + pS.target + ')') +
                        '</option>';
                    }).join('') +
                '</select>' +
                '<select class="pg-sel" style="width:auto;" onchange="window._shUiState.rekapCycleMode=this.value; window.pgRenderActiveView();">' + cycleOpts + '</select>' +
            '</div>' +
            '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
                '<button type="button" class="pg-btn is-primary" onclick="window.shCetakRekapPDF()">🖨️ Cetak / Simpan PDF</button>' +
                '<button type="button" class="pg-btn is-blue" onclick="window.shSalinRingkasanWA()">📋 Salin Teks WA</button>' +
                '<button type="button" class="pg-btn" onclick="window.shExportCsvSiswa()">📥 CSV</button>' +
                '<button type="button" class="pg-btn" onclick="window.pgPindahMenu(\'sh_pengaturan\')">⚙️ Kop</button>' +
            '</div>' +
        '</div>' +
        window.shBangunHtmlDokumenRekap(st, ui.rekapCycleMode);
};

window.shCetakRekapPDF = function() {
    let sheet = document.getElementById('sh-report-sheet');
    if (!sheet) return;
    let st = window.shGetStudent(window._shUiState.rekapStudentId);
    let titleDoc = 'Rekap_Les_' + (st ? st.nama.replace(/[^a-zA-Z0-9_-]/g, '_') : 'Siswa');

    let w = window.open('', '_blank', 'width=920,height=780');
    if (!w) return window.shTampilkanToast('⚠️ Pop-up diblokir browser. Izinkan pop-up untuk cetak PDF.', true);

    w.document.open();
    w.document.write(
        '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>' + titleDoc + '</title>' +
        '<style>' +
            '@page { size: A4 portrait; margin: 14mm; }' +
            'body { font-family: "Segoe UI", Arial, sans-serif; color: #1f2937; margin: 0; padding: 0; background: #ffffff; }' +
            '.sh-report-sheet { max-width: 100%; border: none; box-shadow: none; padding: 0; }' +
            '.sh-rep-kop { display: flex; justify-content: space-between; align-items: center; padding-bottom: 12px; border-bottom: 3px solid #6b4226; margin-bottom: 16px; }' +
            '.sh-rep-logo { min-width: 52px; height: 52px; max-width: 185px; padding: 5px 9px; border-radius: 10px; background: #faf5ef; border: 1.5px solid #e7d5be; display: flex; align-items: center; justify-content: center; overflow: hidden; -webkit-print-color-adjust: exact; print-color-adjust: exact; }' +
            '.sh-rep-logo.is-dark { background: #0a0c10; border-color: #d4af37; }' +
            '.sh-rep-logo img { max-height: 42px; max-width: 165px; width: auto; height: auto; object-fit: contain; display: block; }' +
            '.sh-rep-badge { background: #6b4226; color: #ffffff; font-size: 11px; font-weight: 800; padding: 7px 14px; border-radius: 8px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }' +
            '.sh-rep-meta-tbl { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 12px; }' +
            '.sh-rep-meta-tbl td { border: 1px solid #d6c7b2; padding: 7px 10px; }' +
            '.sh-rep-meta-tbl td.lbl { background: #faf5ef; color: #5c3a21; font-weight: 800; width: 18%; -webkit-print-color-adjust: exact; print-color-adjust: exact; }' +
            '.sh-rep-kpi-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 14px; }' +
            '.sh-rep-kpi { border-radius: 10px; padding: 10px; text-align: center; -webkit-print-color-adjust: exact; print-color-adjust: exact; }' +
            '.sh-rep-kpi.green { background: #e8f8f0; border: 1px solid #a7e3c5; color: #0f766e; }' +
            '.sh-rep-kpi.pink { background: #fdecec; border: 1px solid #f7c4c4; color: #b91c1c; }' +
            '.sh-rep-kpi.cream { background: #fef6e4; border: 1px solid #f4d69c; color: #b45309; }' +
            '.sh-rep-kpi small { display: block; font-size: 10.5px; font-weight: 700; }' +
            '.sh-rep-kpi strong { display: block; font-size: 17px; font-weight: 900; margin-top: 2px; }' +
            '.sh-rep-tbl { width: 100%; border-collapse: collapse; font-size: 11.5px; margin-bottom: 10px; }' +
            '.sh-rep-tbl th { background: #f5ebe0; color: #4a2e19; font-weight: 800; padding: 8px; border: 1px solid #d6c7b2; text-align: left; -webkit-print-color-adjust: exact; print-color-adjust: exact; }' +
            '.sh-rep-tbl td { border: 1px solid #e2d6c5; padding: 7px 8px; vertical-align: top; }' +
            '.sh-rep-tbl tbody tr:nth-child(even) td { background: #fdfbf7; -webkit-print-color-adjust: exact; print-color-adjust: exact; }' +
            '.sh-rep-sign { display: flex; justify-content: space-between; margin-top: 26px; padding: 0 24px; font-size: 12px; text-align: center; }' +
        '</style></head><body>' + sheet.outerHTML + '</body></html>'
    );
    w.document.close();
    setTimeout(function() {
        w.focus();
        w.print();
    }, 350);
};

window.shSalinRingkasanWA = function() {
    let st = window.shGetStudent(window._shUiState.rekapStudentId);
    if (!st) return;
    let mode = window._shUiState.rekapCycleMode;
    let activeCycle = Math.max(1, Number(st.activeCycleNo) || 1);
    let targetCycle = (mode === 'ALL') ? 'ALL' : (mode === 'ACTIVE' ? activeCycle : Number(mode) || activeCycle);
    let list = window.shGetSessionsByStudent(st.id, targetCycle);

    let blnLabelWA = (targetCycle === 'ALL') ? 'Semua Bulan' : window.shFormatLabelBulanPeriode(st, targetCycle, false);
    let lines = [
        '*REKAP PERTEMUAN LES PRIVAT*',
        'Nama Siswa: *' + st.nama + '*',
        'Program: ' + (st.kelasProgram || 'Les Privat'),
        'Periode: *' + blnLabelWA + '*',
        'Progress: *' + list.length + (targetCycle === 'ALL' ? ' Sesi Total' : (' / ' + st.targetPertemuan + ' Pertemuan')) + '*',
        ''
    ];
    list.forEach(function(s, i) {
        lines.push((i + 1) + '. ' + window.shFormatTglPanjang(s.date) + ' (' + (s.time || '-') + ') — ' + s.agenda + (s.catatan ? (' [' + s.catatan + ']') : ''));
    });
    if (targetCycle !== 'ALL' && list.length >= st.targetPertemuan) {
        lines.push('');
        lines.push('_Kuota pertemuan periode ' + blnLabelWA + ' telah selesai._');
    }

    let teks = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(teks).then(function() {
            window.shTampilkanToast('✅ Ringkasan rekap disalin! Tinggal Paste di WhatsApp.');
        }).catch(function() {
            window.shTampilkanDialog({ icon: '📋', title: 'Ringkasan Teks WhatsApp', message: teks, confirmText: 'Tutup', alertOnly: true });
        });
    } else {
        window.shTampilkanDialog({ icon: '📋', title: 'Ringkasan Teks WhatsApp', message: teks, confirmText: 'Tutup', alertOnly: true });
    }
};

window.shExportCsvSiswa = function() {
    let st = window.shGetStudent(window._shUiState.rekapStudentId);
    if (!st) return;
    let mode = window._shUiState.rekapCycleMode;
    let activeCycle = Math.max(1, Number(st.activeCycleNo) || 1);
    let targetCycle = (mode === 'ALL') ? 'ALL' : (mode === 'ACTIVE' ? activeCycle : Number(mode) || activeCycle);
    let list = window.shGetSessionsByStudent(st.id, targetCycle);

    let rows = ['No,Nama Siswa,Bulan Belajar,Tanggal,Jam,Agenda Materi,Keterangan,Status'];
    list.forEach(function(s, idx) {
        rows.push([
            idx + 1,
            '"' + String(st.nama).replace(/"/g, '""') + '"',
            '"' + window.shFormatLabelBulanPeriode(st, s.cycleNo || 1, true) + '"',
            s.date,
            s.time || '',
            '"' + String(s.agenda || '').replace(/"/g, '""') + '"',
            '"' + String(s.catatan || '').replace(/"/g, '""') + '"',
            'HADIR'
        ].join(','));
    });

    let blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    let url = URL.createObjectURL(blob);
    let a = document.createElement('a');
    a.href = url;
    a.download = 'Rekap_Les_' + st.nama.replace(/[^a-zA-Z0-9_-]/g, '_') + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function() { URL.revokeObjectURL(url); }, 2000);
};

/* =========================================================================
   MENU 4: PENGATURAN KOP & IDENTITAS DOKUMEN REKAP
   ========================================================================= */
window.shRenderPengaturan = function(stage) {
    let cfg = window.SH_STATE.settings || window.SH_DEFAULT_SETTINGS;

    stage.innerHTML =
        '<section class="pg-card">' +
            '<div class="pg-card-head">' +
                '<div class="pg-card-title">⚙️ Pengaturan Kop &amp; Logo Dokumen Export</div>' +
                '<button type="button" class="pg-btn is-primary" onclick="window.shSimpanPengaturanKop()">💾 Simpan Pengaturan</button>' +
            '</div>' +

            '<div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:12px 14px; margin-bottom:14px; display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap;">' +
                '<div style="display:flex; align-items:center; gap:12px;">' +
                    window.shBangunLogoKopHtml(cfg) +
                    '<div>' +
                        '<div style="font-size:12.5px; font-weight:800; color:#0f172a;">Logo Kop Laporan (Export PDF)</div>' +
                        '<div style="font-size:11px; color:#64748b;">Unggah gambar logo (mis. Aset Gamma Tara Learning Centre) agar tampil di dokumen rekap.</div>' +
                    '</div>' +
                '</div>' +
                '<div style="display:flex; gap:7px; align-items:center; flex-wrap:wrap;">' +
                    '<select id="sh-cfg-logostyle" class="pg-sel" style="width:auto; font-size:11.5px;" onchange="window.SH_STATE.settings.logoStyle=this.value; window.shSimpanSemuaData(true); window.pgRenderActiveView();">' +
                        '<option value="dark"' + (cfg.logoStyle !== 'light' ? ' selected' : '') + '>Kotak Gelap (Logo Latar Hitam)</option>' +
                        '<option value="light"' + (cfg.logoStyle === 'light' ? ' selected' : '') + '>Kotak Terang (Logo PNG Transparan)</option>' +
                    '</select>' +
                    '<input type="file" id="sh-cfg-logo-file" accept="image/*" style="display:none;" onchange="window.shProsesUploadLogo(this); this.value=\'\';">' +
                    '<button type="button" class="pg-btn is-blue" onclick="document.getElementById(\'sh-cfg-logo-file\').click()">📷 Pilih Logo</button>' +
                    (cfg.logoDataUrl ? '<button type="button" class="pg-btn is-danger" onclick="window.shHapusLogoKop()">🗑️ Reset</button>' : '') +
                '</div>' +
            '</div>' +

            '<div class="pg-grid-2" style="margin-bottom:10px;">' +
                '<div><label class="pg-lbl">Nama Lembaga / Brand Les Privat</label><input type="text" id="sh-cfg-title" class="pg-inp" value="' + window.pgEsc(cfg.brandTitle) + '"></div>' +
                '<div><label class="pg-lbl">Tagline / Slogan</label><input type="text" id="sh-cfg-tag" class="pg-inp" value="' + window.pgEsc(cfg.brandTagline) + '"></div>' +
            '</div>' +
            '<div class="pg-grid-2" style="margin-bottom:10px;">' +
                '<div><label class="pg-lbl">Alamat / Kota</label><input type="text" id="sh-cfg-addr" class="pg-inp" value="' + window.pgEsc(cfg.brandAddress) + '"></div>' +
                '<div><label class="pg-lbl">Kontak WA / IG (Opsional)</label><input type="text" id="sh-cfg-contact" class="pg-inp" placeholder="Mis: WA: 0812-xxxx-xxxx" value="' + window.pgEsc(cfg.brandContact) + '"></div>' +
            '</div>' +
            '<div class="pg-grid-3">' +
                '<div><label class="pg-lbl">Nama Pengajar (Tanda Tangan)</label><input type="text" id="sh-cfg-tutor" class="pg-inp" value="' + window.pgEsc(cfg.tutorName) + '"></div>' +
                '<div><label class="pg-lbl">Jabatan Pengajar</label><input type="text" id="sh-cfg-role" class="pg-inp" value="' + window.pgEsc(cfg.tutorRole) + '"></div>' +
                '<div><label class="pg-lbl">Teks Badge Kanan Atas</label><input type="text" id="sh-cfg-badge" class="pg-inp" value="' + window.pgEsc(cfg.badgeLabel) + '"></div>' +
            '</div>' +
        '</section>';
};

window.shSimpanPengaturanKop = function() {
    let prev = window.SH_STATE.settings || {};
    window.SH_STATE.settings = {
        brandTitle: String((document.getElementById('sh-cfg-title') || {}).value || '').trim() || window.SH_DEFAULT_SETTINGS.brandTitle,
        brandTagline: String((document.getElementById('sh-cfg-tag') || {}).value || '').trim(),
        brandAddress: String((document.getElementById('sh-cfg-addr') || {}).value || '').trim(),
        brandContact: String((document.getElementById('sh-cfg-contact') || {}).value || '').trim(),
        tutorName: String((document.getElementById('sh-cfg-tutor') || {}).value || '').trim() || window.SH_DEFAULT_SETTINGS.tutorName,
        tutorRole: String((document.getElementById('sh-cfg-role') || {}).value || '').trim() || window.SH_DEFAULT_SETTINGS.tutorRole,
        badgeLabel: String((document.getElementById('sh-cfg-badge') || {}).value || '').trim() || 'REKAP LES PRIVAT',
        logoDataUrl: prev.logoDataUrl || '',
        logoStyle: (document.getElementById('sh-cfg-logostyle') || {}).value || prev.logoStyle || 'dark'
    };
    window.shSimpanSemuaData(true);
    window.shTampilkanToast('✅ Pengaturan kop & logo berhasil disimpan!');
    window.pgPindahMenu('sh_rekap');
};