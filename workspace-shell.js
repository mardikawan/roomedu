/* =========================================================================
   MODUL KERANGKA MY WORKSPACE (ADMIN FULLSCREEN WORKSPACE SHELL):
   - Pemasangan (Docking) Modul Dashboard, Administrasi, Latihan, Ujian,
     Rekap Nilai, Ekstrakurikuler, & Catatan Guru
   - Sinkronisasi Sub-Tab di Topbar Atas & Badge Notifikasi Sidebar Kiri
   - Switch Mode Daftar Soal vs Editor Teks pada Bank Ujian
   ========================================================================= */

window._adminWsActive = false;
window._adminWsCurrentMenu = 'dashboard';
window._isSyncingAdminWS = false;
window._isClosingAdminWS = false;

window._ADMIN_WS_MAP = {
    'dashboard':       { modalId: 'modal-ws-dashboard',    icon: '🏠', title: 'Dashboard' },
    'administrasi':    { modalId: 'modal-administrasi',    icon: '📁', title: 'Administrasi Kelas' },
    'manajer-soal':    { modalId: 'modal-manajer-soal',    icon: '🗂️', title: 'Manajer Latihan' },
    'manajer-ujian':   { modalId: 'modal-manajer-ujian',   icon: '🎯', title: 'Manajer Ujian' },
    'rekap-nilai':     { modalId: 'modal-rekap-nilai',     icon: '📊', title: 'Rekap Nilai' },
    'ekstrakurikuler': { modalId: 'modal-ekstrakurikuler', icon: '🏕️', title: 'Ekstrakurikuler' },
    'ruang-praktikum': { modalId: 'modal-ruang-praktikum', icon: '🧪', title: 'Ruang Praktikum' },
    'catatan-guru':    { modalId: 'modal-catatan-guru',    icon: '📝', title: 'Catatan Guru' }
};

window.cariKeyMenuAdminWSByModalId = function(modalId) {
    let keys = Object.keys(window._ADMIN_WS_MAP);
    for (let i = 0; i < keys.length; i++) {
        if (window._ADMIN_WS_MAP[keys[i]].modalId === modalId) return keys[i];
    }
    return null;
};

window.pastikanModulTerpasangDiAdminWS = function() {
    let stage = document.getElementById('admin-ws-stage');
    if (!stage) return;
    Object.keys(window._ADMIN_WS_MAP).forEach(function(key) {
        let mId = window._ADMIN_WS_MAP[key].modalId;
        let el = document.getElementById(mId);
        if (el && el.parentElement !== stage) {
            stage.appendChild(el);
        }
        if (el) {
            el.classList.add('admin-ws-docked');
        }
    });
};

window.sinkronkanSubTabsTopbarWS = function(menuKey) {
    let host = document.getElementById('admin-ws-topbar-tabs');
    if (!host) return;

    let tabDash   = document.getElementById('aws-dashboard-subtabs');
    let tabAdmin  = document.getElementById('aws-admin-subtabs');
    let tabUjian  = document.getElementById('aws-ujian-subtabs');
    let tabEkskul = document.getElementById('aws-ekskul-subtabs');

    if (tabDash   && tabDash.parentElement   !== host) host.appendChild(tabDash);
    if (tabAdmin  && tabAdmin.parentElement  !== host) host.appendChild(tabAdmin);
    if (tabUjian  && tabUjian.parentElement  !== host) host.appendChild(tabUjian);
    if (tabEkskul && tabEkskul.parentElement !== host) host.appendChild(tabEkskul);

    if (tabDash)   tabDash.style.display   = (menuKey === 'dashboard')       ? 'flex' : 'none';
    if (tabAdmin)  tabAdmin.style.display  = (menuKey === 'administrasi')    ? 'flex' : 'none';
    if (tabUjian)  tabUjian.style.display  = (menuKey === 'manajer-ujian')   ? 'flex' : 'none';
    if (tabEkskul) tabEkskul.style.display = (menuKey === 'ekstrakurikuler') ? 'flex' : 'none';

    let hasSub = (menuKey === 'dashboard' || menuKey === 'administrasi' || menuKey === 'manajer-ujian' || menuKey === 'ekstrakurikuler');
    host.style.display = hasSub ? 'flex' : 'none';
};

window.perbaruiHeaderAdminWS = function(menuKey) {
    let cfg = window._ADMIN_WS_MAP[menuKey] || window._ADMIN_WS_MAP['dashboard'];
    let icoEl = document.getElementById('ws-topbar-icon');
    let ttlEl = document.getElementById('ws-topbar-title');
    let subEl = document.getElementById('ws-topbar-subtitle');

    if (icoEl) icoEl.innerText = cfg.icon;
    if (ttlEl) ttlEl.innerText = cfg.title;

    let tglStr = '';
    try {
        tglStr = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
        tglStr = '';
    }
    if (subEl) subEl.innerText = 'My Workspace' + (tglStr ? ' • ' + tglStr : '');

    document.querySelectorAll('#admin-ws-sidebar .admin-ws-nav-item[data-ws-menu]').forEach(function(btn) {
        btn.classList.toggle('active', btn.getAttribute('data-ws-menu') === menuKey);
    });

    window.sinkronkanSubTabsTopbarWS(menuKey);

    if (typeof window.sinkronkanBadgeUjianSidebarWS === 'function') {
        window.sinkronkanBadgeUjianSidebarWS();
    }
};

window.toggleSidebarAdminWS = function(forceState) {
    let sb = document.getElementById('admin-ws-sidebar');
    let bd = document.getElementById('admin-ws-sidebar-backdrop');
    if (!sb) return;
    let willOpen = (typeof forceState === 'boolean') ? forceState : !sb.classList.contains('is-open');
    sb.classList.toggle('is-open', willOpen);
    if (bd) bd.classList.toggle('is-open', willOpen);
};

window.bukaModeAdministrasiPenuh = function(defaultMenu) {
    let shell = document.getElementById('admin-workspace-shell');
    if (!shell) {
        if (typeof window.bukaModalAdministrasi === 'function') window.bukaModalAdministrasi();
        return;
    }

    window.pastikanModulTerpasangDiAdminWS();
    window._adminWsActive = true;
    shell.style.display = 'flex';
    document.body.classList.add('admin-ws-mode-active');

    let targetMenu = (defaultMenu && window._ADMIN_WS_MAP[defaultMenu]) ? defaultMenu : 'dashboard';
    window.pindahMenuAdminWS(targetMenu);
};

window.pindahMenuAdminWS = function(menuKey) {
    if (!window._ADMIN_WS_MAP[menuKey]) menuKey = 'dashboard';
    window.pastikanModulTerpasangDiAdminWS();
    window._adminWsCurrentMenu = menuKey;
    window.perbaruiHeaderAdminWS(menuKey);
    window.toggleSidebarAdminWS(false);

    let targetModalId = window._ADMIN_WS_MAP[menuKey].modalId;

    Object.keys(window._ADMIN_WS_MAP).forEach(function(k) {
        let mId = window._ADMIN_WS_MAP[k].modalId;
        let el = document.getElementById(mId);
        if (!el) return;
        if (mId !== targetModalId) {
            el.style.display = 'none';
            el.classList.remove('admin-ws-active-view');
        } else {
            el.classList.add('admin-ws-active-view');
        }
    });

    window._isSyncingAdminWS = true;
    try {
        if (menuKey === 'dashboard') {
            window.bukaModal(targetModalId);
            if (typeof window.bukaRuangDashboardWS === 'function') {
                window.bukaRuangDashboardWS();
            }
        } else if (menuKey === 'catatan-guru') {
            window.bukaModal(targetModalId);
            if (typeof window.muatCatatanGuruDiWorkspace === 'function') {
                window.muatCatatanGuruDiWorkspace();
            }
        } else if (menuKey === 'administrasi' && typeof window.bukaModalAdministrasi === 'function') {
            window.bukaModalAdministrasi();
        } else if (menuKey === 'ekstrakurikuler') {
            window.bukaModal(targetModalId);
            if (typeof window.bukaRuangEkstrakurikuler === 'function') {
                window.bukaRuangEkstrakurikuler();
            }
        } else if (menuKey === 'ruang-praktikum') {
            if (typeof window.pastikanDOMRuangPraktikumAda === 'function') {
                window.pastikanDOMRuangPraktikumAda();
            }
            window.bukaModal(targetModalId);
            if (typeof window.bukaRuangPraktikumWS === 'function') {
                window.bukaRuangPraktikumWS();
            }
        } else {
            window.bukaModal(targetModalId);
        }
    } finally {
        window._isSyncingAdminWS = false;
    }

    let stage = document.getElementById('admin-ws-stage');
    if (stage) stage.scrollTop = 0;
};

window.tutupModeAdministrasiPenuh = function() {
    let shell = document.getElementById('admin-workspace-shell');
    window._isClosingAdminWS = true;
    window._adminWsActive = false;

    Object.keys(window._ADMIN_WS_MAP).forEach(function(k) {
        let el = document.getElementById(window._ADMIN_WS_MAP[k].modalId);
        if (el) {
            el.style.display = 'none';
            el.classList.remove('admin-ws-active-view');
        }
    });

    window.toggleSidebarAdminWS(false);
    if (shell) shell.style.display = 'none';
    document.body.classList.remove('admin-ws-mode-active');

    window._isClosingAdminWS = false;
    if (typeof window.sinkronkanKunciScrollModal === 'function') {
        window.sinkronkanKunciScrollModal();
    }
};

window.perbaruiPillStatusKelasWS = function() {
    let pill = document.getElementById('ws-status-pill');
    if (!pill) return;

    let menu = window._adminWsCurrentMenu || 'administrasi';
    if (menu === 'administrasi') {
        let sel = document.getElementById('admin-select-kelas');
        let kls = (sel && sel.value) ? sel.value : (window.kelasAktifAdmin || '');
        pill.innerText = kls ? ('🏫 Kelas Aktif: ' + kls) : '● Mode Administrasi Aktif';
    } else if (menu === 'manajer-soal') {
        let selLat = document.getElementById('filter-manajer-kelas');
        let klsLat = (selLat && selLat.value) ? selLat.value : 'Semua';
        pill.innerText = '🗂️ Filter Latihan: ' + klsLat;
    } else if (menu === 'manajer-ujian') {
        let aktifEl = document.getElementById('info-total-ujian-aktif');
        let jmlAktif = aktifEl ? (aktifEl.innerText || '0') : '0';
        pill.innerText = '🎯 Ujian Aktif: ' + jmlAktif;
    } else if (menu === 'rekap-nilai') {
        let selRek = document.getElementById('filter-rekap-kelas');
        let klsRek = (selRek && selRek.value) ? selRek.value : 'Semua';
        pill.innerText = '📊 Rekap Kelas: ' + klsRek;
    } else {
        pill.innerText = '● Mode Administrasi Aktif';
    }
};

window.sinkronkanBadgeUjianSidebarWS = function() {
    let srcBadge = document.getElementById('badge-notif');
    let dstBadge = document.getElementById('ws-badge-ujian-notif');
    if (!srcBadge || !dstBadge) return;
    let isVis = (srcBadge.style.display && srcBadge.style.display !== 'none');
    dstBadge.style.display = isVis ? 'inline-flex' : 'none';
    dstBadge.innerText = srcBadge.innerText || '!';
};

window.sinkronkanEmptyPreviewBankUjianWS = function() {
    let wrap = document.getElementById('preview-bank-ujian-wrapper');
    let empty = document.getElementById('aws-bu-preview-empty');
    if (!wrap || !empty) return;
    let adaIsi = (wrap.style.display !== 'none');
    empty.style.display = adaIsi ? 'none' : 'flex';
};

window.gantiModeBankUjianWS = function(mode) {
    let panePrev = document.getElementById('aws-bu-pane-preview');
    let paneEdit = document.getElementById('aws-bu-pane-editor');
    let btnPrev  = document.getElementById('btn-bu-mode-preview');
    let btnEdit  = document.getElementById('btn-bu-mode-editor');

    let isPreview = (mode === 'preview');
    if (panePrev) panePrev.style.display = isPreview ? 'flex' : 'none';
    if (paneEdit) paneEdit.style.display = isPreview ? 'none' : 'flex';
    if (btnPrev) btnPrev.classList.toggle('active', isPreview);
    if (btnEdit) btnEdit.classList.toggle('active', !isPreview);

    if (isPreview) {
        window.sinkronkanEmptyPreviewBankUjianWS();
    } else {
        let ta = document.getElementById('admin-bu-text');
        if (ta) setTimeout(function() { ta.focus(); }, 60);
    }
};

window.onUbahBankUjianWS = function(val) {
    if (val && String(val).trim() !== '') {
        window.gantiModeBankUjianWS('preview');
    } else {
        window.gantiModeBankUjianWS('editor');
    }
};

window.buatPaketUjianBaruWS = function() {
    let sel = document.getElementById('select-bank-ujian-tersimpan');
    let inpNama = document.getElementById('admin-bu-nama');
    let ta = document.getElementById('admin-bu-text');

    if (sel) sel.value = '';
    if (typeof window.pilihBankUjianTersimpan === 'function') {
        window.pilihBankUjianTersimpan('');
    }
    if (inpNama) inpNama.value = '';
    if (ta) ta.value = '';
    if (typeof window.analisisSoalOtomatis === 'function') {
        window.analisisSoalOtomatis();
    }
    window.gantiModeBankUjianWS('editor');
    if (inpNama) setTimeout(function() { inpNama.focus(); }, 60);
};

document.addEventListener('DOMContentLoaded', function() {
    let subTabs = document.getElementById('aws-admin-subtabs');
    if (subTabs) {
        subTabs.addEventListener('click', function(e) {
            let btn = e.target.closest ? e.target.closest('.tab-admin-btn') : null;
            if (!btn) return;
            subTabs.querySelectorAll('.tab-admin-btn').forEach(function(b) {
                b.classList.remove('active');
            });
            btn.classList.add('active');
        });
    }

    let ujianTabs = document.getElementById('aws-ujian-subtabs');
    if (ujianTabs) {
        ujianTabs.addEventListener('click', function(e) {
            let btn = e.target.closest ? e.target.closest('.tab-ujian-btn') : null;
            if (!btn) return;
            ujianTabs.querySelectorAll('.tab-ujian-btn').forEach(function(b) {
                b.classList.remove('active');
            });
            btn.classList.add('active');
        });
    }

    ['admin-select-kelas', 'filter-manajer-kelas', 'filter-rekap-kelas', 'filter-rekap-paket'].forEach(function(idSel) {
        let el = document.getElementById(idSel);
        if (!el) return;
        el.addEventListener('change', function() {
            setTimeout(window.perbaruiPillStatusKelasWS, 60);
        });
        let obs = new MutationObserver(function() {
            window.perbaruiPillStatusKelasWS();
        });
        obs.observe(el, { childList: true });
    });

    let srcNotif = document.getElementById('badge-notif');
    if (srcNotif) {
        let obsNotif = new MutationObserver(window.sinkronkanBadgeUjianSidebarWS);
        obsNotif.observe(srcNotif, { attributes: true, childList: true, characterData: true, subtree: true });
    }

    let infoAktif = document.getElementById('info-total-ujian-aktif');
    if (infoAktif) {
        let obsAktif = new MutationObserver(window.perbaruiPillStatusKelasWS);
        obsAktif.observe(infoAktif, { childList: true, characterData: true, subtree: true });
    }

    document.addEventListener('keydown', function(e) {
        if (e.key !== 'Escape' || !window._adminWsActive) return;

        let dlg = document.getElementById('modal-custom-dialog');
        if (dlg && dlg.style.display === 'flex') {
            window.tutupCustomDialog(false);
            return;
        }

        let subModals = Array.from(document.querySelectorAll('.modal-overlay:not(.admin-ws-docked)')).filter(function(m) {
            return m.id !== 'modal-custom-dialog' && window.getComputedStyle(m).display !== 'none';
        });

        if (subModals.length > 0) {
            subModals.sort(function(a, b) {
                let za = parseInt(window.getComputedStyle(a).zIndex, 10) || 0;
                let zb = parseInt(window.getComputedStyle(b).zIndex, 10) || 0;
                return zb - za;
            });
            window.tutupModal(subModals[0].id);
            return;
        }

        let sb = document.getElementById('admin-ws-sidebar');
        if (sb && sb.classList.contains('is-open')) {
            window.toggleSidebarAdminWS(false);
        }
    });

    window.addEventListener('resize', function() {
        if (window.innerWidth > 960) {
            window.toggleSidebarAdminWS(false);
        }
    });

    let prevWrap = document.getElementById('preview-bank-ujian-wrapper');
    let prevList = document.getElementById('preview-bank-ujian-list');
    if (prevWrap) {
        let obsPrev = new MutationObserver(function() {
            window.sinkronkanEmptyPreviewBankUjianWS();
        });
        obsPrev.observe(prevWrap, { attributes: true, attributeFilter: ['style'] });
        if (prevList) {
            obsPrev.observe(prevList, { childList: true });
        }
        window.sinkronkanEmptyPreviewBankUjianWS();
    }
});