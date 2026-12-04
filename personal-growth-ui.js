/* =========================================================================
   PERSONAL GROWTH HUB — UI & INTERAKSI PENUH (MY GROWTH)
   Tombol Kanan Atas Admin Bar, Kalkulator Kalori Harian, Tidur, Air,
   Olahraga (METs), Kalkulator BMR/TDEE/Body Fat/Target BB, & Rekap Tren
   ========================================================================= */

window._pgUiState = {
    foodQuery: '',
    selectedFoodId: 'f_nasi_putih',
    qty: 1,
    unitMode: 'satuan',
    mealTime: 'Makan',
    eatTime: '',
    progresMonthIso: '',
    showCustomFoodForm: false,
    showWeightInput: false,
    editingSleep: false,
    selectedWorkoutId: 'gym_chest',
    workoutMin: 30
};

window.PG_APPS_CONFIG = {
    growth: {
        key: 'growth',
        ico: '🌱',
        label: 'My Growth',
        defaultMenu: 'nutrisi',
        sections: [
            {
                heading: 'KESEHATAN & NUTRISI',
                items: [
                    { key: 'nutrisi', ico: '🥗', label: 'Kalori & Harian' },
                    { key: 'metrik',  ico: '📐', label: 'Metrik & Target BB' },
                    { key: 'rekap',   ico: '📊', label: 'Rekap & Tren' }
                ]
            }
        ]
    },
    workout: {
        key: 'workout',
        ico: '🏋️',
        label: 'My Workout',
        defaultMenu: 'mwk_jadwal',
        sections: [
            {
                heading: 'MANAJEMEN OLAHRAGA',
                items: [
                    { key: 'mwk_jadwal', ico: '📅', label: 'Jadwal & Log Harian' },
                    { key: 'mwk_katalog', ico: '📖', label: 'Katalog Latihan' }
                ]
            }
        ]
    },
    bank: {
        key: 'bank',
        ico: '🏦',
        label: 'My Bank',
        defaultMenu: 'mb_ringkasan',
        sections: [
            {
                heading: 'KEUANGAN PRIBADI',
                items: [
                    { key: 'mb_ringkasan',   ico: '📊', label: 'Ringkasan & Akun' },
                    { key: 'mb_pengeluaran', ico: '💸', label: 'Pengeluaran' },
                    { key: 'mb_pemasukan',   ico: '💰', label: 'Pemasukan' },
                    { key: 'mb_transfer',    ico: '🔄', label: 'Transfer Platform' },
                    { key: 'mb_bukubesar',   ico: '📖', label: 'Buku Besar' },
                    { key: 'mb_kelola',      ico: '⚙️', label: 'Akun & Kategori' }
                ]
            },
            {
                heading: 'EKSPANSI BERIKUTNYA',
                items: [
                    { key: 'mb_keluarga', ico: '👨‍👩‍👧‍👦', label: 'Grup Keluarga', soon: true }
                ]
            }
        ]
    },
    sidehustle: {
        key: 'sidehustle',
        ico: '💼',
        label: 'My Side Hustle',
        defaultMenu: 'sh_progres',
        sections: [
            {
                heading: 'LES PRIVAT',
                items: [
                    { key: 'sh_progres',    ico: '📊', label: 'Progres Siswa' },
                    { key: 'sh_kalender',   ico: '📅', label: 'Jadwal & Kalender' },
                    { key: 'sh_rekap',      ico: '📄', label: 'Rekap & Export' },
                    { key: 'sh_pengaturan', ico: '⚙️', label: 'Kop & Pengaturan' }
                ]
            }
        ]
    },
    habit: {
        key: 'habit',
        ico: '🎯',
        label: 'My Habit',
        soon: true,
        defaultMenu: 'habit',
        sections: [
            {
                heading: 'KEBIASAAN HARIAN',
                items: [{ key: 'habit', ico: '🎯', label: 'Pelacak Rutinitas', soon: true }]
            }
        ]
    },
    skill: {
        key: 'skill',
        ico: '📚',
        label: 'Skill & Bacaan',
        soon: true,
        defaultMenu: 'skill',
        sections: [
            {
                heading: 'PEMBELAJARAN PRIBADI',
                items: [{ key: 'skill', ico: '📚', label: 'Daftar Buku & Skill', soon: true }]
            }
        ]
    },
    jurnal: {
        key: 'jurnal',
        ico: '🧠',
        label: 'Jurnal Refleksi',
        soon: true,
        defaultMenu: 'jurnal',
        sections: [
            {
                heading: 'EVALUASI DIRI',
                items: [{ key: 'jurnal', ico: '🧠', label: 'Refleksi Mingguan', soon: true }]
            }
        ]
    }
};

window.PG_MENU_META = {
    nutrisi:      { app: 'growth', ico: '🥗', title: 'Catatan Kalori & Harian', sub: 'Log makanan detail, makro, tidur, air, BB, & olahraga' },
    metrik:       { app: 'growth', ico: '📐', title: 'Metrik Tubuh & Target BB', sub: 'Kalkulator BMI, BMR, TDEE, Body Fat (US Navy), & proyeksi target' },
    rekap:        { app: 'growth', ico: '📊', title: 'Rekap Makanan & Tren Progres', sub: 'Analisis 7–30 hari, kepatuhan kalori, tren BB, & export CSV' },
    mwk_jadwal:   { app: 'workout', ico: '📅', title: 'Jadwal & Log Latihan Harian', sub: 'Catat sesi latihan beban (gym), kardio, olahraga permainan, & kalori terbakar' },
    mwk_katalog:  { app: 'workout', ico: '📖', title: 'Katalog Latihan & Intensitas (METs)', sub: 'Daftar referensi latihan gym, kardio, & olahraga beserta nilai METs' },
    mb_ringkasan:   { app: 'bank', ico: '📊', title: 'Ringkasan Keuangan & Saldo Akun', sub: 'Pantau saldo Bank, E-Wallet, Investasi, Cash, & arus kas bulanan' },
    mb_pengeluaran: { app: 'bank', ico: '💸', title: 'Catatan Pengeluaran', sub: 'Catat belanja per akun, kategori/sub-kategori, & sinkron ke My Food' },
    mb_pemasukan:   { app: 'bank', ico: '💰', title: 'Catatan Pemasukan', sub: 'Catat gaji, honor, hasil investasi, & dana masuk ke akun tujuan' },
    mb_transfer:    { app: 'bank', ico: '🔄', title: 'Transfer Antar Platform', sub: 'Pindah saldo antar Bank, Flip, E-Wallet, Investasi, & Cash tersinkron' },
    mb_bukubesar:   { app: 'bank', ico: '📖', title: 'Buku Besar (Debit–Kredit Sederhana)', sub: 'Mutasi otomatis pemasukan (Debit), pengeluaran (Kredit), & saldo berjalan' },
    mb_kelola:      { app: 'bank', ico: '⚙️', title: 'Kelola Akun, Saldo Awal & Kategori', sub: 'Atur saldo awal platform serta tambah/ubah kategori & sub-kategori' },
    mb_keluarga:   { app: 'bank',       ico: '👨‍👩‍👧‍👦', title: 'Grup Keluarga (Disiapkan)', sub: 'Konsolidasi keuangan keluarga multi-akun akan diaktifkan berikutnya' },
    sh_progres:    { app: 'sidehustle', ico: '📊', title: 'Progres & Target Les Privat', sub: 'Pantau progress bar kehadiran tiap siswa & notifikasi pertemuan habis' },
    sh_kalender:   { app: 'sidehustle', ico: '📅', title: 'Kalender Jadwal & Agenda Mengajar', sub: 'Centang tanggal mengajar & catat agenda materi tersinkron ke target' },
    sh_rekap:      { app: 'sidehustle', ico: '📄', title: 'Render Rekap & Export Per Siswa', sub: 'Pratinjau laporan resmi A4 siap cetak PDF, salin WA, & export CSV' },
    sh_pengaturan: { app: 'sidehustle', ico: '⚙️', title: 'Pengaturan Kop Laporan Les Privat', sub: 'Atur nama lembaga/pengajar, alamat, kontak, & tanda tangan dokumen rekap' },
    habit:         { app: 'habit',      ico: '🎯', title: 'My Habit & Rutinitas', sub: 'Modul pelacak kebiasaan harian (siap dikembangkan)' },
    skill:        { app: 'skill',  ico: '📚', title: 'Skill & Bacaan', sub: 'Modul progres buku, kursus, & keahlian pribadi (siap dikembangkan)' },
    jurnal:       { app: 'jurnal', ico: '🧠', title: 'Jurnal Refleksi', sub: 'Modul evaluasi mingguan & refleksi diri (siap dikembangkan)' }
};

/* =========================================================================
   1. PEMASANGAN TOMBOL KANAN ATAS & SHELL LAYAR PENUH (MY DATA)
   ========================================================================= */
window.pgPasangTombolMenuBar = function() {
    let bar = document.getElementById('admin-menu-bar');
    if (!bar) return;

    let existing = document.getElementById('btn-admin-personal-growth');
    if (existing) {
        existing.innerHTML = '🗂️ My Data';
        bar.appendChild(existing);
        return;
    }

    let btn = document.createElement('span');
    btn.id = 'btn-admin-personal-growth';
    btn.innerHTML = '🗂️ My Data';
    btn.title = 'My Data Hub: My Growth, My Bank (Akuntansi), My Habit, & Pengembangan Diri';
    btn.onclick = function() {
        window.bukaPersonalGrowthHub('nutrisi');
    };
    bar.appendChild(btn);
};

window.pgRenderAppSwitcherTopbar = function() {
    let host = document.getElementById('pg-app-switcher');
    if (!host) return;
    let activeApp = window.PG_STATE.activeApp || 'growth';
    let keys = ['growth', 'workout', 'bank', 'sidehustle', 'habit', 'skill', 'jurnal'];

    host.innerHTML = keys.map(function(k) {
        let cfg = window.PG_APPS_CONFIG[k];
        if (!cfg) return '';
        let cls = 'pg-app-tab' + (activeApp === k ? ' active' : '') + (cfg.soon ? ' is-soon' : '');
        let tag = cfg.soon ? '<span class="pg-app-soon-dot">Next</span>' : '';
        return '<button type="button" class="' + cls + '" onclick="window.pgPindahApp(\'' + k + '\')">' +
            '<span>' + cfg.ico + '</span><span>' + cfg.label + '</span>' + tag +
        '</button>';
    }).join('');
};

window.pgRenderSidebarNav = function() {
    let nav = document.getElementById('pg-nav-scroll');
    let brandSub = document.getElementById('pg-brand-app-sub');
    if (!nav) return;

    let activeApp = window.PG_STATE.activeApp || 'growth';
    let cfg = window.PG_APPS_CONFIG[activeApp] || window.PG_APPS_CONFIG.growth;
    let activeMenu = window.PG_STATE.activeMenu || cfg.defaultMenu;

    if (brandSub) {
        brandSub.innerText = cfg.ico + ' ' + cfg.label + ' • Privat';
    }

    let html = '';
    (cfg.sections || []).forEach(function(sec, sIdx) {
        html += '<div class="pg-nav-lbl"' + (sIdx > 0 ? ' style="margin-top:14px;"' : '') + '>' + sec.heading + '</div>';
        (sec.items || []).forEach(function(it) {
            let cls = 'pg-nav-btn' + (activeMenu === it.key ? ' active' : '') + (it.soon ? ' is-soon' : '');
            let badge = it.soon ? '<span class="pg-nav-tag">Next</span>' : '';
            html += '<button type="button" class="' + cls + '" data-pg-menu="' + it.key + '" onclick="window.pgPindahMenu(\'' + it.key + '\')">' +
                '<span>' + it.ico + '</span><span>' + it.label + '</span>' + badge +
            '</button>';
        });
    });

    nav.innerHTML = html;
};

window.pgSegarkanModulAktif = function() {
    let app = window.PG_STATE.activeApp || 'growth';
    if (app === 'bank' && typeof window.mbMuatSemuaData === 'function') {
        window.mbMuatSemuaData(true, window.pgRenderActiveView);
    } else if (app === 'sidehustle' && typeof window.shMuatSemuaData === 'function') {
        window.shMuatSemuaData(true, window.pgRenderActiveView);
    } else {
        window.pgMuatSemuaData(true, window.pgRenderActiveView);
    }
};

window.pgPastikanShellAda = function() {
    let shell = document.getElementById('pg-hub-shell');
    if (shell) return shell;

    shell = document.createElement('div');
    shell.id = 'pg-hub-shell';
    shell.innerHTML =
        '<div id="pg-sidebar-backdrop" class="pg-sidebar-backdrop" onclick="window.pgToggleSidebar(false)"></div>' +
        '<aside id="pg-sidebar" class="pg-sidebar">' +
            '<div class="pg-brand">' +
                '<div class="pg-brand-logo">🗂️</div>' +
                '<div class="pg-brand-txt">' +
                    '<strong>My Data</strong>' +
                    '<span id="pg-brand-app-sub">🌱 My Growth • Privat</span>' +
                '</div>' +
            '</div>' +
            '<div id="pg-nav-scroll" class="pg-nav-scroll"></div>' +
            '<div class="pg-sidebar-foot">' +
                '<button type="button" class="pg-exit-btn" onclick="window.tutupPersonalGrowthHub()">⬅️ Kembali ke Web</button>' +
            '</div>' +
        '</aside>' +
        '<div class="pg-main">' +
            '<header class="pg-topbar">' +
                '<div class="pg-topbar-left">' +
                    '<button type="button" class="pg-burger" onclick="window.pgToggleSidebar()" title="Menu">☰</button>' +
                    '<div id="pg-app-switcher" class="pg-app-switcher"></div>' +
                '</div>' +
                '<div class="pg-topbar-right">' +
                    '<span id="pg-sync-status" class="pg-sync-pill">☁️ Siap</span>' +
                    '<button type="button" class="pg-btn" onclick="window.pgSegarkanModulAktif()">🔄 Segarkan</button>' +
                    '<button type="button" class="pg-close-x" onclick="window.tutupPersonalGrowthHub()" title="Tutup My Data">✕</button>' +
                '</div>' +
            '</header>' +
            '<div id="pg-subbar" class="pg-subbar">' +
                '<strong id="pg-topbar-heading">🥗 Catatan Kalori &amp; Harian</strong>' +
                '<span id="pg-topbar-sub">Log makanan detail, makro, tidur, air, BB, &amp; olahraga</span>' +
            '</div>' +
            '<main id="pg-stage" class="pg-stage"></main>' +
        '</div>';

    document.body.appendChild(shell);
    return shell;
};

window.pgToggleSidebar = function(forceOpen) {
    let sb = document.getElementById('pg-sidebar');
    let bd = document.getElementById('pg-sidebar-backdrop');
    if (!sb) return;
    let open = (typeof forceOpen === 'boolean') ? forceOpen : !sb.classList.contains('is-open');
    sb.classList.toggle('is-open', open);
    if (bd) bd.classList.toggle('is-open', open);
};

window.bukaPersonalGrowthHub = function(menuAwal) {
    if (sessionStorage.getItem('statusLogin') !== 'admin') {
        return alert('🔒 Ruang My Data bersifat privat (hanya untuk mode Admin).');
    }
    let shell = window.pgPastikanShellAda();
    if (!window.PG_STATE.selectedDate) window.PG_STATE.selectedDate = window.pgTodayISO();
    if (!window.PG_STATE.activeApp) window.PG_STATE.activeApp = 'growth';
    if (menuAwal && window.PG_MENU_META[menuAwal]) {
        window.PG_STATE.activeMenu = menuAwal;
        window.PG_STATE.activeApp = window.PG_MENU_META[menuAwal].app || 'growth';
    }

    shell.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    window.pgPindahMenu(window.PG_STATE.activeMenu || 'nutrisi');
    window.pgMuatSemuaData(false, function() {
        if ((window.PG_STATE.activeApp || 'growth') === 'growth') window.pgRenderActiveView();
    });
    if (typeof window.mbMuatSemuaData === 'function') {
        window.mbMuatSemuaData(false, function() {
            if (window.PG_STATE.activeApp === 'bank') window.pgRenderActiveView();
        });
    }
    if (typeof window.shMuatSemuaData === 'function') {
        window.shMuatSemuaData(false, function() {
            if (window.PG_STATE.activeApp === 'sidehustle') window.pgRenderActiveView();
        });
    }
};

window.tutupPersonalGrowthHub = function() {
    let shell = document.getElementById('pg-hub-shell');
    if (shell) shell.style.display = 'none';
    window.pgToggleSidebar(false);
    document.body.style.overflow = '';
    if (typeof window.sinkronkanKunciScrollModal === 'function') {
        window.sinkronkanKunciScrollModal();
    }
};

window.pgPindahApp = function(appKey, subMenuKey) {
    let cfg = window.PG_APPS_CONFIG[appKey] || window.PG_APPS_CONFIG.growth;
    window.PG_STATE.activeApp = cfg.key;
    let targetMenu = (subMenuKey && window.PG_MENU_META[subMenuKey]) ? subMenuKey : cfg.defaultMenu;
    window.pgPindahMenu(targetMenu);

    if (cfg.key === 'bank' && typeof window.mbMuatSemuaData === 'function' && (!window.MB_STATE || !window.MB_STATE.loadedFromServer)) {
        window.mbMuatSemuaData(false, function() {
            if (window.PG_STATE.activeApp === 'bank') window.pgRenderActiveView();
        });
    }
    if (cfg.key === 'sidehustle' && typeof window.shMuatSemuaData === 'function' && (!window.SH_STATE || !window.SH_STATE.loadedFromServer)) {
        window.shMuatSemuaData(false, function() {
            if (window.PG_STATE.activeApp === 'sidehustle') window.pgRenderActiveView();
        });
    }
};

window.pgPindahMenu = function(menuKey) {
    if (!window.PG_MENU_META[menuKey]) menuKey = 'nutrisi';
    let meta = window.PG_MENU_META[menuKey];
    window.PG_STATE.activeMenu = menuKey;
    window.PG_STATE.activeApp = meta.app || 'growth';
    window.pgToggleSidebar(false);

    window.pgRenderAppSwitcherTopbar();
    window.pgRenderSidebarNav();

    let hEl = document.getElementById('pg-topbar-heading');
    let sEl = document.getElementById('pg-topbar-sub');
    if (hEl) hEl.innerText = meta.ico + ' ' + meta.title;
    if (sEl) sEl.innerText = meta.sub;

    window.pgRenderActiveView();
    let stage = document.getElementById('pg-stage');
    if (stage) stage.scrollTop = 0;
};

window.pgRenderActiveView = function() {
    let stage = document.getElementById('pg-stage');
    if (!stage) return;
    let menu = window.PG_STATE.activeMenu || 'nutrisi';

    if (menu === 'nutrisi') window.pgRenderViewNutrisi(stage);
    else if (menu === 'metrik') window.pgRenderViewMetrik(stage);
    else if (menu === 'rekap') window.pgRenderViewRekap(stage);
    else if (menu.indexOf('mwk_') === 0) window.mwkRenderView(stage, menu);
    else if (menu.indexOf('mb_') === 0) {
        if (typeof window.mbRenderView === 'function') window.mbRenderView(stage, menu);
        else window.pgRenderViewComingSoon(stage, menu);
    } else if (menu.indexOf('sh_') === 0) {
        if (typeof window.shRenderView === 'function') window.shRenderView(stage, menu);
        else window.pgRenderViewComingSoon(stage, menu);
    } else {
        window.pgRenderViewComingSoon(stage, menu);
    }
};

/* =========================================================================
   2. MENU 1: CATATAN KALORI HARIAN, KALKULATOR PORSI, TIDUR, AIR, & OLAHRAGA
   ========================================================================= */
window.pgHitungNutrisiPorsi = function(food, qty, unitMode) {
    if (!food) return { grams: 0, kcal: 0, p: 0, c: 0, f: 0, labelPorsi: '-' };
    let q = Math.max(0, Number(qty) || 0);
    let grams = (unitMode === 'gram') ? q : (q * (Number(food.gramPerSatuan) || 100));
    let factor = grams / 100;
    let labelPorsi = (unitMode === 'gram')
        ? (Math.round(grams) + ' g')
        : (q + ' ' + (food.satuan || 'porsi') + ' (' + Math.round(grams) + ' g)');

    return {
        grams: Math.round(grams),
        kcal: Math.round((Number(food.kcal100) || 0) * factor),
        p: Number(((Number(food.p100) || 0) * factor).toFixed(1)),
        c: Number(((Number(food.c100) || 0) * factor).toFixed(1)),
        f: Number(((Number(food.f100) || 0) * factor).toFixed(1)),
        labelPorsi: labelPorsi
    };
};

window.pgBangunDaftarCariMakananHtml = function() {
    let q = String(window._pgUiState.foodQuery || '').trim().toLowerCase();
    let all = window.pgGetAllFoods();
    let cocok = all.filter(function(f) {
        if (!q) return true;
        return (f.nama + ' ' + (f.kat || '')).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 28);

    if (cocok.length === 0) {
        return '<div style="padding:12px; text-align:center; font-size:11.5px; color:#64748b;">Makanan tidak ditemukan. Klik <b>+ Makanan Kustom</b> di atas untuk menambahkannya ke katalog pribadi.</div>';
    }

    return cocok.map(function(f) {
        let isPicked = (f.id === window._pgUiState.selectedFoodId);
        let safeId = window.pgEsc(f.id).replace(/'/g, "\\'");
        let porsi1 = window.pgHitungNutrisiPorsi(f, 1, 'satuan');
        let tagCustom = f.isCustom ? '<span class="pg-pill purple" style="margin-left:4px;">Kustom</span>' : '';
        let btnHapusCustom = f.isCustom
            ? '<button type="button" class="pg-del-custom-btn" title="Hapus makanan kustom" onclick="event.stopPropagation(); window.pgHapusMakananKustom(\'' + safeId + '\')">🗑️</button>'
            : '';

        return '<div role="button" tabindex="0" class="pg-food-opt' + (isPicked ? ' is-picked' : '') + '" onclick="window.pgPilihMakananCalc(\'' + safeId + '\')">' +
            '<div>' +
                '<div class="pg-food-opt-name">' + window.pgEsc(f.nama) + tagCustom + '</div>' +
                '<div class="pg-food-opt-meta">1 ' + window.pgEsc(f.satuan) + ' (' + f.gramPerSatuan + 'g): <b>' + porsi1.kcal + ' kkal</b> • P ' + porsi1.p + 'g • C ' + porsi1.c + 'g • F ' + porsi1.f + 'g</div>' +
            '</div>' +
            '<div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">' +
                '<span class="pg-pill teal">' + window.pgEsc(f.kat || 'Lainnya') + '</span>' +
                btnHapusCustom +
            '</div>' +
        '</div>';
    }).join('');
};

window.pgBangunPreviewKalkulatorHtml = function() {
    let ui = window._pgUiState;
    let food = window.pgFindFoodById(ui.selectedFoodId) || window.pgGetAllFoods()[0];
    if (!food) return '';
    ui.selectedFoodId = food.id;
    ui.mealTime = window.pgNormalisasiKategoriMakan(ui.mealTime);
    let jamDefault = ui.eatTime || window.pgJamSekarangHHMM();

    let calc = window.pgHitungNutrisiPorsi(food, ui.qty, ui.unitMode);

    return '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">' +
            '<div style="font-size:12.5px; font-weight:800; color:#0f766e;">🍽️ ' + window.pgEsc(food.nama) + '</div>' +
            '<span class="pg-pill teal" style="font-size:11px;">' + calc.kcal + ' kkal</span>' +
        '</div>' +
        '<div style="display:grid; grid-template-columns:0.95fr 0.85fr 0.65fr 1fr auto; gap:7px; align-items:end;">' +
            '<div>' +
                '<label class="pg-lbl">Kategori</label>' +
                '<select id="pg-calc-mealtime" class="pg-sel" onchange="window._pgUiState.mealTime=this.value;">' +
                    ['Makan', 'Camilan'].map(function(m) {
                        return '<option value="' + m + '"' + (ui.mealTime === m ? ' selected' : '') + '>' + m + '</option>';
                    }).join('') +
                '</select>' +
            '</div>' +
            '<div>' +
                '<label class="pg-lbl">Waktu</label>' +
                '<input type="time" id="pg-calc-time" class="pg-inp" value="' + window.pgEsc(jamDefault) + '" oninput="window._pgUiState.eatTime=this.value;">' +
            '</div>' +
            '<div>' +
                '<label class="pg-lbl">Jumlah</label>' +
                '<input type="number" id="pg-calc-qty" class="pg-inp" min="0.1" step="0.5" value="' + ui.qty + '" oninput="window.pgUpdateKalkulatorPreview()">' +
            '</div>' +
            '<div>' +
                '<label class="pg-lbl">Satuan</label>' +
                '<select id="pg-calc-unit" class="pg-sel" onchange="window.pgUbahUnitKalkulator(this.value)">' +
                    '<option value="satuan"' + (ui.unitMode === 'satuan' ? ' selected' : '') + '>' + window.pgEsc(food.satuan || 'porsi') + ' (' + food.gramPerSatuan + 'g)</option>' +
                    '<option value="gram"' + (ui.unitMode === 'gram' ? ' selected' : '') + '>Gram (g)</option>' +
                '</select>' +
            '</div>' +
            '<button type="button" class="pg-btn is-primary" style="padding:8px 14px;" onclick="window.pgTambahkanMakananKeLog()">+ Catat</button>' +
        '</div>' +
        '<div id="pg-calc-macro-line" style="margin-top:8px; font-size:11px; color:#0f172a; font-weight:700; display:flex; gap:10px; flex-wrap:wrap;">' +
            '<span>⚖️ ' + calc.labelPorsi + '</span>' +
            '<span>🔥 <b>' + calc.kcal + '</b> kkal</span>' +
            '<span style="color:#0284c7;">🥩 Protein: <b>' + calc.p + 'g</b></span>' +
            '<span style="color:#d97706;">🍚 Karbo: <b>' + calc.c + 'g</b></span>' +
            '<span style="color:#7c3aed;">🥑 Lemak: <b>' + calc.f + 'g</b></span>' +
        '</div>';
};

window.pgRenderViewNutrisi = function(stage) {
    let curDate = window.PG_STATE.selectedDate || window.pgTodayISO();
    let todayISO = window.pgTodayISO();
    let isToday = (curDate === todayISO);

    let log = window.pgEnsureDayLog(curDate);
    let sum = window.pgHitungRingkasanHari(curDate);
    let bbAktif = parseFloat(log.weightKg) || window.pgAmbilBeratTerkini();
    let met = window.pgHitungMetrikTubuh({ weightKg: bbAktif });

    // Hitungan Lingkaran Kalori (Target - Dimakan + Olahraga)
    let kuotaTotal = met.targetKcal + sum.burnedKcal;
    let sisaKcal = kuotaTotal - sum.kcalIn;
    let isOverKcal = sisaKcal < 0;
    let ratioUsed = Math.min(1, sum.kcalIn / Math.max(1, kuotaTotal));
    let ringCircum = 339.29;
    let ringOffset = Number((ringCircum * (1 - ratioUsed)).toFixed(1));

    let pctP = Math.min(100, Math.round((sum.p / Math.max(1, met.targetProteinG)) * 100));
    let pctF = Math.min(100, Math.round((sum.f / Math.max(1, met.targetFatG)) * 100));
    let pctC = Math.min(100, Math.round((sum.c / Math.max(1, met.targetCarbG)) * 100));
    let pctWater = Math.min(100, Math.round((sum.waterMl / Math.max(1, met.waterTargetMl)) * 100));

    // 1. JURNAL MAKANAN BERGAYA TABEL MODERN (MAKAN & CAMILAN + WAKTU + AKUMULASI)
    let mealSlots = [
        { key: 'Makan',   ico: '🍽️' },
        { key: 'Camilan', ico: '🍎' }
    ];

    let jtblBodyHtml = '';
    mealSlots.forEach(function(slot) {
        let items = (log.meals || []).filter(function(m) {
            return window.pgNormalisasiKategoriMakan(m.mealTime) === slot.key;
        }).sort(function(a, b) {
            return String(a.time || '99:99').localeCompare(String(b.time || '99:99'));
        });
        let slotKcal = items.reduce(function(a, b) { return a + (Number(b.kcal) || 0); }, 0);
        let slotProt = items.reduce(function(a, b) { return a + (Number(b.p) || 0); }, 0);
        let safeSlot = slot.key.replace(/'/g, "\\'");

        jtblBodyHtml +=
            '<tr class="pg-jtbl-group-row">' +
                '<td colspan="6">' +
                    '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">' +
                        '<span style="font-weight:800; color:#0f172a; font-size:12px;">' + slot.ico + ' ' + slot.key + ' <span style="font-weight:600; color:#64748b; font-size:11px;">(' + items.length + ' menu)</span></span>' +
                        '<div style="display:flex; align-items:center; gap:7px;">' +
                            (items.length > 0
                                ? '<span style="font-size:11px; font-weight:700; color:#0369a1;">P ' + slotProt.toFixed(1) + 'g</span><span class="pg-mpill k">' + Math.round(slotKcal) + ' kkal</span>'
                                : '<button type="button" class="pg-chip-btn is-teal" onclick="window.pgFokusInputWaktuMakan(\'' + safeSlot + '\')">+ Tambah ' + slot.key + '</button>') +
                        '</div>' +
                    '</div>' +
                '</td>' +
            '</tr>';

        items.forEach(function(m) {
            let safeId = window.pgEsc(m.id).replace(/'/g, "\\'");
            let timeHtml = m.time ? '<span class="pg-time-badge">🕒 ' + window.pgEsc(m.time) + '</span> ' : '';
            let bankBadge = m.fromMyBank ? ' <span class="pg-bank-src-badge" title="Tersinkron dari My Bank">🏦 My Bank</span>' : '';
            jtblBodyHtml +=
                '<tr class="pg-jtbl-item-row">' +
                    '<td>' +
                        '<div style="font-weight:700; color:#0f172a; line-height:1.3;">' + window.pgEsc(m.nama) + bankBadge + '</div>' +
                        '<div style="font-size:10.5px; color:#64748b; margin-top:2px;">' + timeHtml + window.pgEsc(m.porsiText || (m.grams + ' g')) + '</div>' +
                    '</td>' +
                    '<td class="num"><span class="pg-mpill p">' + m.p + 'g</span></td>' +
                    '<td class="num"><span class="pg-mpill c">' + m.c + 'g</span></td>' +
                    '<td class="num"><span class="pg-mpill f">' + m.f + 'g</span></td>' +
                    '<td class="num"><span class="pg-mpill k">' + m.kcal + '</span></td>' +
                    '<td class="num"><button type="button" onclick="window.pgHapusMakananLog(\'' + safeId + '\')" style="border:none; background:none; color:#94a3b8; cursor:pointer; font-size:13px;" title="Hapus">🗑️</button></td>' +
                '</tr>';
        });
    });

    let htmlJurnalTabel =
        '<div class="pg-jtbl-wrap">' +
            '<table class="pg-jtbl">' +
                '<thead>' +
                    '<tr>' +
                        '<th>Menu, Waktu &amp; Porsi</th>' +
                        '<th class="num" style="width:62px;">Prot</th>' +
                        '<th class="num" style="width:62px;">Karb</th>' +
                        '<th class="num" style="width:62px;">Lemak</th>' +
                        '<th class="num" style="width:70px;">Kalori</th>' +
                        '<th class="num" style="width:38px;"></th>' +
                    '</tr>' +
                '</thead>' +
                '<tbody>' + jtblBodyHtml + '</tbody>' +
                '<tfoot>' +
                    '<tr class="pg-jtbl-total-row">' +
                        '<td>Total Akumulasi (' + sum.mealCount + ' Item)</td>' +
                        '<td class="num"><span class="pg-mpill p">' + sum.p + 'g</span></td>' +
                        '<td class="num"><span class="pg-mpill c">' + sum.c + 'g</span></td>' +
                        '<td class="num"><span class="pg-mpill f">' + sum.f + 'g</span></td>' +
                        '<td class="num"><span class="pg-mpill k">' + sum.kcalIn + '</span></td>' +
                        '<td class="num"></td>' +
                    '</tr>' +
                '</tfoot>' +
            '</table>' +
        '</div>';

    // 2. FORM MAKANAN KUSTOM
    let customFormHtml = window._pgUiState.showCustomFoodForm
        ? '<div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:11px; margin-bottom:10px;">' +
              '<div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-bottom:8px;">✨ Tambah Makanan Kustom (Nilai per 1 Porsi / Satuan)</div>' +
              '<div class="pg-grid-3" style="margin-bottom:8px;">' +
                  '<div><label class="pg-lbl">Nama Makanan</label><input type="text" id="pg-cf-nama" class="pg-inp" placeholder="Mis: Telur Rebus Oles Minyak"></div>' +
                  '<div><label class="pg-lbl">Satuan (porsi/butir/g)</label><input type="text" id="pg-cf-satuan" class="pg-inp" value="porsi"></div>' +
                  '<div><label class="pg-lbl">Berat per 1 Satuan (g)</label><input type="number" id="pg-cf-gram" class="pg-inp" value="100" min="1"></div>' +
              '</div>' +
              '<div style="display:grid; grid-template-columns:repeat(4,1fr); gap:7px; margin-bottom:8px;">' +
                  '<div><label class="pg-lbl">Kalori (kkal)</label><input type="number" id="pg-cf-kcal" class="pg-inp" placeholder="200"></div>' +
                  '<div><label class="pg-lbl">Protein (g)</label><input type="number" id="pg-cf-p" class="pg-inp" step="0.1" value="0"></div>' +
                  '<div><label class="pg-lbl">Karbo (g)</label><input type="number" id="pg-cf-c" class="pg-inp" step="0.1" value="0"></div>' +
                  '<div><label class="pg-lbl">Lemak (g)</label><input type="number" id="pg-cf-f" class="pg-inp" step="0.1" value="0"></div>' +
              '</div>' +
              '<div style="display:flex; justify-content:flex-end; gap:6px;">' +
                  '<button type="button" class="pg-btn" onclick="window.pgToggleFormMakananKustom(false)">Batal</button>' +
                  '<button type="button" class="pg-btn is-primary" onclick="window.pgSimpanMakananKustom()">💾 Simpan ke Katalog</button>' +
              '</div>' +
          '</div>'
        : '';

    // 3. KARTU KONFIRMASI TIDUR HARIAN (TIDAK OTOMATIS TERISI)
    let bedDraft = log.sleep.bed || '23:00';
    let wakeDraft = log.sleep.wake || '06:00';
    let estDraftSleep = window.pgHitungDurasiTidur(bedDraft, wakeDraft);
    let showSleepForm = (!sum.sleepConfirmed || window._pgUiState.editingSleep);

    let htmlSleepBody = !showSleepForm
        ? '<div class="pg-sleep-confirmed-box">' +
              '<div>' +
                  '<div style="font-size:15px; font-weight:900; color:#5b21b6;">😴 ' + sum.sleepText + '</div>' +
                  '<div style="font-size:11px; color:#475569; margin-top:2px;">' +
                      (log.sleep.bed && log.sleep.wake ? ('🕒 ' + log.sleep.bed + ' – ' + log.sleep.wake + ' • ') : '⏱️ Input manual • ') +
                      'Kualitas: <b>' + window.pgEsc(log.sleep.quality || 'Baik') + '</b>' +
                  '</div>' +
              '</div>' +
              '<button type="button" class="pg-chip-btn" onclick="window._pgUiState.editingSleep=true; window.pgRenderActiveView();">✏️ Ubah</button>' +
          '</div>'
        : '<div class="pg-sleep-pending-box">' +
              '<div style="font-size:11px; font-weight:700; color:#92400e;">Pilih jam tidur &amp; bangun (atau ketik total jam jika lupa jam pastinya), lalu klik <b>Konfirmasi</b>:</div>' +
              '<div class="pg-grid-3">' +
                  '<div><label class="pg-lbl">Jam Tidur</label><input type="time" id="pg-sl-bed" class="pg-inp" value="' + window.pgEsc(bedDraft) + '" oninput="window.pgPreviewDurasiTidurDraft()"></div>' +
                  '<div><label class="pg-lbl">Jam Bangun</label><input type="time" id="pg-sl-wake" class="pg-inp" value="' + window.pgEsc(wakeDraft) + '" oninput="window.pgPreviewDurasiTidurDraft()"></div>' +
                  '<div><label class="pg-lbl">Atau Manual (jam)</label><input type="number" id="pg-sl-manual" step="0.25" min="0.5" max="18" class="pg-inp" placeholder="Auto: ' + estDraftSleep.hours + '" value="' + (log.sleep.durationHours ? window.pgEsc(log.sleep.durationHours) : '') + '" oninput="window.pgPreviewDurasiTidurDraft()"></div>' +
              '</div>' +
              '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-top:2px;">' +
                  '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
                      '<select id="pg-sl-quality" class="pg-sel" style="width:auto; padding:5px 8px; font-size:11.5px;">' +
                          ['Sangat Nyenyak', 'Baik', 'Cukup', 'Kurang / Terbangun'].map(function(q) {
                              return '<option value="' + q + '"' + ((log.sleep.quality || 'Baik') === q ? ' selected' : '') + '>' + q + '</option>';
                          }).join('') +
                      '</select>' +
                      '<span id="pg-sl-draft-preview" style="font-size:11.5px; font-weight:800; color:#6d28d9;">⏱️ ' + estDraftSleep.text + '</span>' +
                  '</div>' +
                  '<div style="display:flex; gap:5px;">' +
                      (sum.sleepConfirmed ? '<button type="button" class="pg-btn" style="padding:6px 10px;" onclick="window._pgUiState.editingSleep=false; window.pgRenderActiveView();">Batal</button>' : '') +
                      '<button type="button" class="pg-btn is-primary" style="background:#7c3aed; border-color:#7c3aed; padding:6px 13px;" onclick="window.pgKonfirmasiTidurHarian()">✅ Konfirmasi Tidur</button>' +
                  '</div>' +
              '</div>' +
          '</div>';

    // (Panel Olahraga telah dihapus dan dipindahkan ke My Workout)

    // 5. STRIP RINGKAS BB (INPUT HANYA MUNCUL SAAT MAU MENIMBANG)
    let htmlWeightAction = window._pgUiState.showWeightInput
        ? '<div style="display:flex; gap:5px; align-items:center;">' +
              '<input type="number" id="pg-inline-bb-inp" step="0.1" min="25" max="250" class="pg-inp" style="padding:4px 8px; font-size:11.5px;" placeholder="' + bbAktif + '" value="' + window.pgEsc(log.weightKg || '') + '" onkeydown="if(event.key===\'Enter\') window.pgSimpanBeratDariInline()">' +
              '<button type="button" class="pg-chip-btn is-teal" onclick="window.pgSimpanBeratDariInline()">Simpan</button>' +
              '<button type="button" class="pg-chip-btn" onclick="window._pgUiState.showWeightInput=false; window.pgRenderActiveView();">✕</button>' +
          '</div>'
        : '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">' +
              '<span style="font-size:10.5px; color:#64748b;">Target: <b>' + window.PG_STATE.profile.targetWeightKg + ' kg</b> (' + (met.selisihBB > 0 ? '+' : '') + met.selisihBB + ' kg)</span>' +
              '<button type="button" class="pg-chip-btn is-teal" onclick="window._pgUiState.showWeightInput=true; window.pgRenderActiveView();">⚖️ Timbang</button>' +
          '</div>';

    stage.innerHTML =
        // BAR TANGGAL
        '<div class="pg-date-bar">' +
            '<div>' +
                '<div style="font-size:15px; font-weight:800;">📅 ' + window.pgFormatTglID(curDate, false) + (isToday ? ' <span class="pg-pill teal" style="margin-left:6px;">Hari Ini</span>' : '') + '</div>' +
                '<div style="font-size:11px; color:#cbd5e1; margin-top:2px;">BMR: <b>' + met.bmrUtama + '</b> • TDEE: <b>' + met.tdee + '</b>' + (met.bodyFatPct !== null ? (' • Body Fat: <b>' + met.bodyFatPct + '%</b>') : '') + ' • <a href="javascript:void(0)" onclick="window.pgPindahMenu(\'metrik\')" style="color:#5eead4; font-weight:700; text-decoration:underline;">Atur Target</a></div>' +
            '</div>' +
            '<div class="pg-date-controls">' +
                '<button type="button" class="pg-date-btn is-progres" onclick="window.pgBukaModalProgres()">📈 Progres</button>' +
                '<button type="button" class="pg-date-btn" onclick="window.pgGeserTanggal(-1)">‹ Kemarin</button>' +
                '<button type="button" class="pg-date-btn" onclick="window.pgPilihTanggal(\'' + todayISO + '\')">Hari Ini</button>' +
                '<button type="button" class="pg-date-btn" onclick="window.pgGeserTanggal(1)">Besok ›</button>' +
                '<input type="date" class="pg-date-input" value="' + curDate + '" onchange="window.pgPilihTanggal(this.value)">' +
            '</div>' +
        '</div>' +

        // KARTU RINGKASAN KALORI & MAKRO HIJAU MELINGKAR (GAYA REFERENSI)
        '<div class="pg-cal-hero-card">' +
            '<div class="pg-cal-hero-top">' +
                '<div class="pg-ring-wrap">' +
                    '<svg class="pg-ring-svg" viewBox="0 0 132 132">' +
                        '<circle class="pg-ring-bg" cx="66" cy="66" r="54"></circle>' +
                        '<circle class="pg-ring-fg' + (isOverKcal ? ' is-over' : '') + '" cx="66" cy="66" r="54" stroke-dasharray="' + ringCircum + '" stroke-dashoffset="' + ringOffset + '"></circle>' +
                    '</svg>' +
                    '<div class="pg-ring-center">' +
                        '<div class="pg-ring-sub">' + (isOverKcal ? 'Lebih' : 'Tersisa') + '</div>' +
                        '<div class="pg-ring-num">' + Math.abs(sisaKcal).toLocaleString('id-ID') + '</div>' +
                        '<div class="pg-ring-sub">kkal</div>' +
                    '</div>' +
                '</div>' +
                '<div class="pg-cal-stats-list">' +
                    '<div class="pg-cal-stat-row">' +
                        '<span class="pg-cal-stat-lbl">🎯 Target</span>' +
                        '<span class="pg-cal-stat-val">' + met.targetKcal.toLocaleString('id-ID') + '</span>' +
                    '</div>' +
                    '<div class="pg-cal-stat-row">' +
                        '<span class="pg-cal-stat-lbl">🍽️ Dimakan</span>' +
                        '<span class="pg-cal-stat-val">' + sum.kcalIn.toLocaleString('id-ID') + '</span>' +
                    '</div>' +
                    '<div class="pg-cal-stat-row">' +
                        '<span class="pg-cal-stat-lbl">🔥 Olahraga</span>' +
                        '<span class="pg-cal-stat-val">+' + sum.burnedKcal.toLocaleString('id-ID') + '</span>' +
                    '</div>' +
                '</div>' +
            '</div>' +

            '<div class="pg-cal-macro-glass">' +
                '<div>' +
                    '<div class="pg-gm-lbl">Protein</div>' +
                    '<div class="pg-gm-val">' + sum.p + '<span>/' + met.targetProteinG + 'g</span></div>' +
                    '<div class="pg-gm-track"><div class="pg-gm-fill" style="width:' + pctP + '%; background:#fca5a5;"></div></div>' +
                '</div>' +
                '<div>' +
                    '<div class="pg-gm-lbl">Lemak</div>' +
                    '<div class="pg-gm-val">' + sum.f + '<span>/' + met.targetFatG + 'g</span></div>' +
                    '<div class="pg-gm-track"><div class="pg-gm-fill" style="width:' + pctF + '%; background:#fde047;"></div></div>' +
                '</div>' +
                '<div>' +
                    '<div class="pg-gm-lbl">Karbo</div>' +
                    '<div class="pg-gm-val">' + sum.c + '<span>/' + met.targetCarbG + 'g</span></div>' +
                    '<div class="pg-gm-track"><div class="pg-gm-fill" style="width:' + pctC + '%; background:#93c5fd;"></div></div>' +
                '</div>' +
            '</div>' +
        '</div>' +

        // 2 KOLOM UTAMA: KIRI (KALKULATOR + JURNAL TABEL MODERN) | KANAN (AIR & BB RINGKAS, TIDUR, OLAHRAGA, CATATAN)
        '<div class="pg-split-2">' +

            // KOLOM KIRI (JURNAL DI ATAS, KALKULATOR DI BAWAH)
            '<div class="pg-stack">' +
                '<section class="pg-card">' +
                    '<div class="pg-card-head">' +
                        '<div class="pg-card-title">🍽️ Jurnal Makanan (' + sum.mealCount + ' Item)</div>' +
                        '<span class="pg-pill teal">Total: ' + sum.kcalIn + ' kkal</span>' +
                    '</div>' +
                    htmlJurnalTabel +
                '</section>' +

                '<section class="pg-card">' +
                    '<div class="pg-card-head">' +
                        '<div class="pg-card-title">🧮 Kalkulator &amp; Input Makanan <span class="pg-pill teal">' + window.pgGetAllFoods().length + ' Menu</span></div>' +
                        '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
                            '<button type="button" class="pg-btn" onclick="window.pgSalinMenuKemarin()" title="Salin seluruh makanan kemarin">📋 Salin Kemarin</button>' +
                            '<button type="button" class="pg-btn is-blue" onclick="window.pgToggleFormMakananKustom()">+ Kustom</button>' +
                        '</div>' +
                    '</div>' +
                    customFormHtml +
                    '<input type="text" id="pg-food-search" class="pg-inp" placeholder="🔍 Cari makanan/minuman siap santap (dimsum, ayam geprek, kopi susu, tempe, bakso...)" value="' + window.pgEsc(window._pgUiState.foodQuery) + '" oninput="window.pgCariMakananInput(this.value)">' +
                    '<div id="pg-food-results-host" class="pg-food-results">' + window.pgBangunDaftarCariMakananHtml() + '</div>' +
                    '<div id="pg-food-preview-host" class="pg-food-preview-box">' + window.pgBangunPreviewKalkulatorHtml() + '</div>' +
                '</section>' +
            '</div>' +

            // KOLOM KANAN
            '<div class="pg-stack">' +
                // STRIP RINGKAS AIR & BB (SEDERHANA)
                '<div class="pg-mini-utility-grid">' +
                    '<div class="pg-mini-util-box">' +
                        '<div class="pg-mini-util-top">' +
                            '<span style="font-size:11.5px; font-weight:800; color:#0369a1;">💧 Air Minum</span>' +
                            '<span style="font-size:11.5px; font-weight:800; color:#0f172a;">' + sum.waterMl + ' <span style="font-weight:600; color:#64748b;">/ ' + met.waterTargetMl + ' ml</span></span>' +
                        '</div>' +
                        '<div class="pg-prog-track" style="margin-top:0; height:6px;"><div class="pg-prog-fill" style="width:' + pctWater + '%; background:#0284c7;"></div></div>' +
                        '<div style="display:flex; gap:5px; align-items:center;">' +
                            '<button type="button" class="pg-chip-btn" onclick="window.pgTambahAir(-250)" title="Kurangi 250 ml">−</button>' +
                            '<button type="button" class="pg-chip-btn is-water" style="flex:1;" onclick="window.pgTambahAir(250)">+ 1 Gelas (250 ml)</button>' +
                            (sum.waterMl > 0 ? '<button type="button" class="pg-chip-btn" onclick="window.pgResetAir()" title="Reset air">↺</button>' : '') +
                        '</div>' +
                    '</div>' +

                    '<div class="pg-mini-util-box">' +
                        '<div class="pg-mini-util-top">' +
                            '<span style="font-size:11.5px; font-weight:800; color:#0f766e;">⚖️ Berat Badan</span>' +
                            '<span style="font-size:12.5px; font-weight:900; color:#0f172a;">' + (log.weightKg ? (log.weightKg + ' kg') : (bbAktif + ' kg*')) + '</span>' +
                        '</div>' +
                        '<div style="font-size:10px; color:#94a3b8;">' + (log.weightKg ? 'Tercatat hari ini' : '*Mengikuti timbangan terakhir') + '</div>' +
                        htmlWeightAction +
                    '</div>' +
                '</div>' +

                // KONFIRMASI TIDUR HARIAN
                '<section class="pg-card">' +
                    '<div class="pg-card-head">' +
                        '<div class="pg-card-title">😴 Tidur Harian</div>' +
                        (sum.sleepConfirmed
                            ? '<span class="pg-pill teal">✅ Terkonfirmasi</span>'
                            : '<span class="pg-pill amber">⏳ Belum Dikonfirmasi</span>') +
                    '</div>' +
                    htmlSleepBody +
                '</section>' +

                // INFO PINDAH KE MY WORKOUT
                '<section class="pg-card" style="background:linear-gradient(135deg, #fef3c7, #fefce8); border-color:#fde047;">' +
                    '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">' +
                        '<div>' +
                            '<div class="pg-card-title" style="color:#92400e;">🏋️ Kalori Olahraga (' + sum.burnedKcal + ' kkal)</div>' +
                            '<div style="font-size:11px; color:#b45309; margin-top:2px;">Kini pencatatan aktivitas olahraga &amp; gym dipindahkan ke modul <b>My Workout</b>.</div>' +
                        '</div>' +
                        '<button type="button" class="pg-btn" style="background:#f59e0b; color:#fff; border-color:#d97706;" onclick="window.pgPindahApp(\'workout\')">Buka My Workout ➔</button>' +
                    '</div>' +
                '</section>' +

                // CATATAN SINGKAT HARIAN
                '<section class="pg-card">' +
                    '<div class="pg-card-head">' +
                        '<div class="pg-card-title">📝 Catatan Kondisi / Energi Hari Ini</div>' +
                    '</div>' +
                    '<textarea class="pg-inp" rows="2" style="resize:vertical;" placeholder="Catat level energi, mood latihan, rasa lapar, atau evaluasi menu hari ini..." onchange="window.pgSimpanCatatanHarian(this.value)">' + window.pgEsc(log.note || '') + '</textarea>' +
                '</section>' +
            '</div>' +

        '</div>';
};

/* =========================================================================
   3. AKSI INTERAKTIF MENU 1 (NUTRISI, TIDUR, AIR, BB, & WORKOUT)
   ========================================================================= */
window.pgGeserTanggal = function(delta) {
    let cur = window.PG_STATE.selectedDate || window.pgTodayISO();
    window.PG_STATE.selectedDate = window.pgOffsetISO(delta, cur);
    window._pgUiState.showWeightInput = false;
    window._pgUiState.editingSleep = false;
    window.pgRenderActiveView();
};

window.pgPilihTanggal = function(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return;
    window.PG_STATE.selectedDate = iso.slice(0, 10);
    window._pgUiState.showWeightInput = false;
    window._pgUiState.editingSleep = false;
    window.pgRenderActiveView();
};

window.pgCariMakananInput = function(val) {
    window._pgUiState.foodQuery = val;
    let host = document.getElementById('pg-food-results-host');
    if (host) host.innerHTML = window.pgBangunDaftarCariMakananHtml();
};

window.pgPilihMakananCalc = function(foodId) {
    window._pgUiState.selectedFoodId = foodId;
    window._pgUiState.unitMode = 'satuan';
    window._pgUiState.qty = 1;
    let resHost = document.getElementById('pg-food-results-host');
    let prevHost = document.getElementById('pg-food-preview-host');
    if (resHost) resHost.innerHTML = window.pgBangunDaftarCariMakananHtml();
    if (prevHost) prevHost.innerHTML = window.pgBangunPreviewKalkulatorHtml();
};

window.pgUbahUnitKalkulator = function(mode) {
    let food = window.pgFindFoodById(window._pgUiState.selectedFoodId);
    window._pgUiState.unitMode = mode;
    window._pgUiState.qty = (mode === 'gram') ? (food ? food.gramPerSatuan : 100) : 1;
    let prevHost = document.getElementById('pg-food-preview-host');
    if (prevHost) prevHost.innerHTML = window.pgBangunPreviewKalkulatorHtml();
};

window.pgUpdateKalkulatorPreview = function() {
    let inpQty = document.getElementById('pg-calc-qty');
    let selUnit = document.getElementById('pg-calc-unit');
    window._pgUiState.qty = inpQty ? (parseFloat(inpQty.value) || 0) : 1;
    if (selUnit) window._pgUiState.unitMode = selUnit.value;

    let food = window.pgFindFoodById(window._pgUiState.selectedFoodId);
    let calc = window.pgHitungNutrisiPorsi(food, window._pgUiState.qty, window._pgUiState.unitMode);
    let lineEl = document.getElementById('pg-calc-macro-line');
    if (lineEl) {
        lineEl.innerHTML =
            '<span>⚖️ ' + calc.labelPorsi + '</span>' +
            '<span>🔥 <b>' + calc.kcal + '</b> kkal</span>' +
            '<span style="color:#0284c7;">🥩 Protein: <b>' + calc.p + 'g</b></span>' +
            '<span style="color:#d97706;">🍚 Karbo: <b>' + calc.c + 'g</b></span>' +
            '<span style="color:#7c3aed;">🥑 Lemak: <b>' + calc.f + 'g</b></span>';
    }
};

window.pgTambahkanMakananKeLog = function() {
    let food = window.pgFindFoodById(window._pgUiState.selectedFoodId);
    if (!food) return;

    let inpQty = document.getElementById('pg-calc-qty');
    let selUnit = document.getElementById('pg-calc-unit');
    let selMeal = document.getElementById('pg-calc-mealtime');
    let inpTime = document.getElementById('pg-calc-time');

    let qty = inpQty ? (parseFloat(inpQty.value) || 0) : window._pgUiState.qty;
    let unitMode = selUnit ? selUnit.value : window._pgUiState.unitMode;
    let mealTime = window.pgNormalisasiKategoriMakan(selMeal ? selMeal.value : window._pgUiState.mealTime);
    let eatTime = (inpTime && inpTime.value) ? inpTime.value : window.pgJamSekarangHHMM();
    if (qty <= 0) return alert('⚠️ Masukkan jumlah porsi atau gram yang valid.');

    let calc = window.pgHitungNutrisiPorsi(food, qty, unitMode);
    let log = window.pgEnsureDayLog(window.PG_STATE.selectedDate);

    log.meals.push({
        id: 'ml_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        foodId: food.id,
        nama: food.nama,
        mealTime: mealTime,
        time: eatTime,
        grams: calc.grams,
        porsiText: calc.labelPorsi,
        kcal: calc.kcal,
        p: calc.p,
        c: calc.c,
        f: calc.f
    });

    window._pgUiState.eatTime = '';
    window.pgSimpanSemuaData(false);
    window.pgRenderActiveView();
};

window.pgHapusMakananKustom = function(foodId) {
    let list = Array.isArray(window.PG_STATE.customFoods) ? window.PG_STATE.customFoods : [];
    let target = list.find(function(f) { return f && f.id === foodId; });
    if (!target) return;
    if (!confirm('Hapus makanan kustom "' + target.nama + '" dari kalkulator?')) return;

    window.PG_STATE.customFoods = list.filter(function(f) { return f && f.id !== foodId; });
    if (window._pgUiState.selectedFoodId === foodId) {
        let semua = window.pgGetAllFoods();
        window._pgUiState.selectedFoodId = semua[0] ? semua[0].id : '';
        window._pgUiState.qty = 1;
        window._pgUiState.unitMode = 'satuan';
    }
    window.pgSimpanSemuaData(true);
    window.pgRenderActiveView();
};

window.pgHapusMakananLog = function(mealId) {
    let log = window.pgEnsureDayLog(window.PG_STATE.selectedDate);
    log.meals = log.meals.filter(function(m) { return m && m.id !== mealId; });
    window.pgSimpanSemuaData(false);
    window.pgRenderActiveView();
};

window.pgToggleFormMakananKustom = function(force) {
    window._pgUiState.showCustomFoodForm = (typeof force === 'boolean') ? force : !window._pgUiState.showCustomFoodForm;
    window.pgRenderActiveView();
};

window.pgSimpanMakananKustom = function() {
    let nama = (document.getElementById('pg-cf-nama') || {}).value || '';
    let satuan = (document.getElementById('pg-cf-satuan') || {}).value || 'porsi';
    let gram = parseFloat((document.getElementById('pg-cf-gram') || {}).value) || 100;
    let kcal = parseFloat((document.getElementById('pg-cf-kcal') || {}).value);
    let p = parseFloat((document.getElementById('pg-cf-p') || {}).value) || 0;
    let c = parseFloat((document.getElementById('pg-cf-c') || {}).value) || 0;
    let f = parseFloat((document.getElementById('pg-cf-f') || {}).value) || 0;

    if (!nama.trim()) return alert('⚠️ Isi nama makanan terlebih dahulu.');
    if (isNaN(kcal) || kcal < 0) return alert('⚠️ Isi estimasi kalori (kkal) per 1 satuan.');

    let factor100 = 100 / Math.max(1, gram);
    let newFood = {
        id: 'fc_' + Date.now(),
        nama: nama.trim(),
        kat: 'Kustom',
        satuan: satuan.trim() || 'porsi',
        gramPerSatuan: Math.round(gram),
        kcal100: Number((kcal * factor100).toFixed(1)),
        p100: Number((p * factor100).toFixed(1)),
        c100: Number((c * factor100).toFixed(1)),
        f100: Number((f * factor100).toFixed(1)),
        isCustom: true
    };

    if (!Array.isArray(window.PG_STATE.customFoods)) window.PG_STATE.customFoods = [];
    window.PG_STATE.customFoods.unshift(newFood);
    window._pgUiState.selectedFoodId = newFood.id;
    window._pgUiState.foodQuery = '';
    window._pgUiState.showCustomFoodForm = false;
    window._pgUiState.qty = 1;
    window._pgUiState.unitMode = 'satuan';

    window.pgSimpanSemuaData(true);
    window.pgRenderActiveView();
};

window.pgSalinMenuKemarin = function() {
    let cur = window.PG_STATE.selectedDate || window.pgTodayISO();
    let prev = window.pgOffsetISO(-1, cur);
    let prevLog = window.PG_STATE.dailyLogs && window.PG_STATE.dailyLogs[prev];
    if (!prevLog || !Array.isArray(prevLog.meals) || prevLog.meals.length === 0) {
        return alert('ℹ️ Belum ada catatan makanan pada hari kemarin (' + window.pgFormatTglID(prev, true) + ').');
    }
    let curLog = window.pgEnsureDayLog(cur);
    prevLog.meals.forEach(function(m, i) {
        curLog.meals.push(Object.assign({}, m, { id: 'ml_' + Date.now() + '_' + i }));
    });
    window.pgSimpanSemuaData(false);
    window.pgRenderActiveView();
};

window.pgFokusInputWaktuMakan = function(slotKey) {
    window._pgUiState.mealTime = slotKey;
    let sel = document.getElementById('pg-calc-mealtime');
    if (sel) sel.value = slotKey;
    let srch = document.getElementById('pg-food-search');
    if (srch) {
        srch.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(function() { srch.focus(); }, 250);
    }
};

window.pgSimpanBeratDariInline = function() {
    let inp = document.getElementById('pg-inline-bb-inp');
    window._pgUiState.showWeightInput = false;
    window.pgSimpanBeratHarian(inp ? inp.value : '');
};

window.pgPreviewDurasiTidurDraft = function() {
    let bed = (document.getElementById('pg-sl-bed') || {}).value || '';
    let wake = (document.getElementById('pg-sl-wake') || {}).value || '';
    let manStr = (document.getElementById('pg-sl-manual') || {}).value || '';
    let prev = document.getElementById('pg-sl-draft-preview');
    if (!prev) return;

    let man = parseFloat(manStr);
    if (!isNaN(man) && man > 0) {
        let j = Math.floor(man);
        let m = Math.round((man - j) * 60);
        prev.innerText = '⏱️ ' + j + ' jam' + (m > 0 ? (' ' + m + ' mnt') : '') + ' (Manual)';
    } else {
        let calc = window.pgHitungDurasiTidur(bed, wake);
        prev.innerText = '⏱️ ' + calc.text;
    }
};

window.pgKonfirmasiTidurHarian = function() {
    let bed = (document.getElementById('pg-sl-bed') || {}).value || '';
    let wake = (document.getElementById('pg-sl-wake') || {}).value || '';
    let manStr = (document.getElementById('pg-sl-manual') || {}).value || '';
    let qual = (document.getElementById('pg-sl-quality') || {}).value || 'Baik';

    let log = window.pgEnsureDayLog(window.PG_STATE.selectedDate);
    let man = parseFloat(manStr);

    if (!isNaN(man) && man > 0) {
        log.sleep.bed = '';
        log.sleep.wake = '';
        log.sleep.durationHours = Number(man.toFixed(2));
    } else {
        if (!bed || !wake) return alert('⚠️ Isi Jam Tidur & Jam Bangun, atau isi Manual (jam) terlebih dahulu.');
        let calc = window.pgHitungDurasiTidur(bed, wake);
        log.sleep.bed = bed;
        log.sleep.wake = wake;
        log.sleep.durationHours = calc.hours;
    }
    log.sleep.quality = qual;
    log.sleep.confirmed = true;
    window._pgUiState.editingSleep = false;

    window.pgSimpanSemuaData(false);
    window.pgRenderActiveView();
};

window.pgTambahAir = function(deltaMl) {
    let log = window.pgEnsureDayLog(window.PG_STATE.selectedDate);
    log.waterMl = Math.max(0, (Number(log.waterMl) || 0) + (Number(deltaMl) || 0));
    window.pgSimpanSemuaData(false);
    window.pgRenderActiveView();
};

window.pgResetAir = function() {
    let log = window.pgEnsureDayLog(window.PG_STATE.selectedDate);
    log.waterMl = 0;
    window.pgSimpanSemuaData(false);
    window.pgRenderActiveView();
};

window.pgSimpanBeratHarian = function(val) {
    let log = window.pgEnsureDayLog(window.PG_STATE.selectedDate);
    let num = parseFloat(val);
    if (val === '' || isNaN(num)) {
        log.weightKg = '';
    } else {
        log.weightKg = Number(num.toFixed(1));
        if (window.PG_STATE.selectedDate === window.pgTodayISO()) {
            window.PG_STATE.profile.weightKg = log.weightKg;
        }
    }
    window.pgSimpanSemuaData(false);
    window.pgRenderActiveView();
};

window.pgUpdatePreviewWorkout = function() {
    let sel = window.PG_WORKOUT_PRESETS.find(function(x) { return x.id === window._pgUiState.selectedWorkoutId; }) || window.PG_WORKOUT_PRESETS[0];
    let log = window.pgEnsureDayLog(window.PG_STATE.selectedDate);
    let bb = parseFloat(log.weightKg) || window.pgAmbilBeratTerkini();
    let est = window.pgHitungKaloriOlahraga(sel.mets, window._pgUiState.workoutMin, bb);
    let el = document.getElementById('pg-wo-est-line');
    if (el) el.innerHTML = '🔥 Estimasi terbakar (BB ' + bb + ' kg): <b>-' + est + ' kkal</b>';
};

window.pgTambahWorkout = function() {
    let sel = window.PG_WORKOUT_PRESETS.find(function(x) { return x.id === window._pgUiState.selectedWorkoutId; }) || window.PG_WORKOUT_PRESETS[0];
    let mins = Math.max(1, parseInt(window._pgUiState.workoutMin, 10) || 0);
    let log = window.pgEnsureDayLog(window.PG_STATE.selectedDate);
    let bb = parseFloat(log.weightKg) || window.pgAmbilBeratTerkini();
    let kcal = window.pgHitungKaloriOlahraga(sel.mets, mins, bb);

    log.workouts.push({
        id: 'wo_' + Date.now(),
        nama: sel.nama,
        minutes: mins,
        kcal: kcal
    });
    window.pgSimpanSemuaData(false);
    window.pgRenderActiveView();
};

window.pgHapusWorkout = function(woId) {
    let log = window.pgEnsureDayLog(window.PG_STATE.selectedDate);
    log.workouts = log.workouts.filter(function(w) { return w && w.id !== woId; });
    window.pgSimpanSemuaData(false);
    window.pgRenderActiveView();
};

window.pgSimpanCatatanHarian = function(val) {
    let log = window.pgEnsureDayLog(window.PG_STATE.selectedDate);
    log.note = String(val || '').trim();
    window.pgSimpanSemuaData(false);
};

/* =========================================================================
   4. MENU 2: KALKULATOR METRIK TUBUH (BMR, TDEE, BODY FAT, LBM, TARGET BB)
   ========================================================================= */
window.pgBangunHtmlHasilMetrik = function() {
    let p = window.PG_STATE.profile;
    let m = window.pgHitungMetrikTubuh(p);

    let infoProyeksi = m.estHari
        ? 'Dengan selisih <b>' + (p.goalDeltaKcal > 0 ? '+' : '') + p.goalDeltaKcal + ' kkal/hari</b>, target <b>' + p.targetWeightKg + ' kg</b> diperkirakan tercapai sekitar <b>' + m.estTanggal + '</b> (~' + m.estHari + ' hari).'
        : (Math.abs(m.selisihBB) < 0.1
            ? '🎉 Berat badan saat ini sudah tepat berada pada Target BB!'
            : 'ℹ️ Sesuaikan Defisit/Surplus Kalori agar searah dengan Target BB (' + (m.selisihBB < 0 ? 'gunakan defisit minus' : 'gunakan surplus plus') + ').');

    return '<div class="pg-kpi-grid" style="grid-template-columns:repeat(2,minmax(0,1fr)); margin-bottom:12px;">' +
            '<div class="pg-kpi-box is-teal">' +
                '<div class="pg-kpi-lbl">🔥 BMR (Kalori Istirahat)</div>' +
                '<div class="pg-kpi-val">' + m.bmrUtama + ' <span style="font-size:11px; color:#64748b;">kkal/hr</span></div>' +
                '<div class="pg-kpi-sub">Mifflin: ' + m.bmrMifflin + (m.bmrKatch ? (' • Katch: ' + m.bmrKatch) : '') + '</div>' +
            '</div>' +
            '<div class="pg-kpi-box">' +
                '<div class="pg-kpi-lbl">⚡ TDEE (Maintenance)</div>' +
                '<div class="pg-kpi-val">' + m.tdee + ' <span style="font-size:11px; color:#64748b;">kkal/hr</span></div>' +
                '<div class="pg-kpi-sub">Faktor aktivitas ×' + p.activityFactor + '</div>' +
            '</div>' +
            '<div class="pg-kpi-box is-amber">' +
                '<div class="pg-kpi-lbl">🎯 Target Kalori Harian</div>' +
                '<div class="pg-kpi-val" style="color:#0f766e;">' + m.targetKcal + ' <span style="font-size:11px; color:#64748b;">kkal</span></div>' +
                '<div class="pg-kpi-sub">Penyesuaian: ' + (p.goalDeltaKcal > 0 ? '+' : '') + p.goalDeltaKcal + ' kkal dari TDEE</div>' +
            '</div>' +
            '<div class="pg-kpi-box is-purple">' +
                '<div class="pg-kpi-lbl">📊 BMI &amp; Body Fat (US Navy)</div>' +
                '<div class="pg-kpi-val">' + m.bmi + ' <span style="font-size:13px; color:#7c3aed;">• ' + (m.bodyFatPct !== null ? (m.bodyFatPct + '%') : '-') + '</span></div>' +
                '<div class="pg-kpi-sub">' + m.bmiKat + ' • ' + m.bfKat + '</div>' +
            '</div>' +
        '</div>' +

        '<div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px; margin-bottom:12px;">' +
            '<div style="font-size:12px; font-weight:800; color:#0f172a; margin-bottom:6px;">💪 Komposisi Tubuh &amp; Target Makro Harian</div>' +
            '<div style="font-size:11.5px; color:#334155; line-height:1.7;">' +
                '• <b>Massa Bebas Lemak (LBM):</b> ' + (m.lbmKg !== null ? (m.lbmKg + ' kg') : 'Isi lingkar leher &amp; pinggang') +
                ' &nbsp;|&nbsp; <b>Massa Lemak:</b> ' + (m.fatMassKg !== null ? (m.fatMassKg + ' kg') : '-') + '<br>' +
                '• <b>Target Makro:</b> <b style="color:#0284c7;">Protein ' + m.targetProteinG + 'g</b> (' + (m.targetProteinG * 4) + ' kkal) • ' +
                '<b style="color:#d97706;">Karbo ' + m.targetCarbG + 'g</b> (' + (m.targetCarbG * 4) + ' kkal) • ' +
                '<b style="color:#7c3aed;">Lemak ' + m.targetFatG + 'g</b> (' + (m.targetFatG * 9) + ' kkal)' +
            '</div>' +
        '</div>' +

        '<div style="background:#ecfdf5; border:1px solid #6ee7b7; color:#065f46; border-radius:10px; padding:11px 13px; font-size:12px; line-height:1.5;">' +
            '🗓️ <b>Proyeksi Target BB:</b> ' + infoProyeksi +
        '</div>';
};

window.pgRenderViewMetrik = function(stage) {
    let p = window.PG_STATE.profile;

    stage.innerHTML =
        '<div class="pg-split-2">' +
            '<section class="pg-card">' +
                '<div class="pg-card-head">' +
                    '<div class="pg-card-title">📏 Data Antropometri &amp; Pengaturan Target</div>' +
                    '<button type="button" class="pg-btn is-primary" onclick="window.pgSimpanSemuaData(true)">💾 Simpan Profil</button>' +
                '</div>' +

                '<div class="pg-grid-3" style="margin-bottom:10px;">' +
                    '<div><label class="pg-lbl">Jenis Kelamin</label><select class="pg-sel" onchange="window.pgUpdateProfilField(\'gender\', this.value)"><option value="L"' + (p.gender !== 'P' ? ' selected' : '') + '>Laki-laki</option><option value="P"' + (p.gender === 'P' ? ' selected' : '') + '>Perempuan</option></select></div>' +
                    '<div><label class="pg-lbl">Usia (Tahun)</label><input type="number" class="pg-inp" min="12" max="95" value="' + p.age + '" oninput="window.pgUpdateProfilField(\'age\', Number(this.value))"></div>' +
                    '<div><label class="pg-lbl">Tinggi Badan (cm)</label><input type="number" class="pg-inp" min="120" max="220" value="' + p.heightCm + '" oninput="window.pgUpdateProfilField(\'heightCm\', Number(this.value))"></div>' +
                '</div>' +

                '<div class="pg-grid-2" style="margin-bottom:10px;">' +
                    '<div><label class="pg-lbl">Berat Badan Saat Ini (kg)</label><input type="number" step="0.1" class="pg-inp" value="' + p.weightKg + '" oninput="window.pgUpdateProfilField(\'weightKg\', Number(this.value))"></div>' +
                    '<div><label class="pg-lbl">Target Berat Badan (kg)</label><input type="number" step="0.1" class="pg-inp" value="' + p.targetWeightKg + '" oninput="window.pgUpdateProfilField(\'targetWeightKg\', Number(this.value))"></div>' +
                '</div>' +

                '<div style="font-size:11.5px; font-weight:800; color:#0f766e; margin:12px 0 6px 0;">📐 Lingkar Tubuh (Untuk Hitung Body Fat % Metode US Navy)</div>' +
                '<div class="pg-grid-3" style="margin-bottom:12px;">' +
                    '<div><label class="pg-lbl">Lingkar Leher (cm)</label><input type="number" step="0.5" class="pg-inp" value="' + p.neckCm + '" oninput="window.pgUpdateProfilField(\'neckCm\', Number(this.value))"></div>' +
                    '<div><label class="pg-lbl">Lingkar Pinggang (cm)</label><input type="number" step="0.5" class="pg-inp" value="' + p.waistCm + '" oninput="window.pgUpdateProfilField(\'waistCm\', Number(this.value))"></div>' +
                    '<div><label class="pg-lbl">Lingkar Pinggul (cm — wajib P)</label><input type="number" step="0.5" class="pg-inp" value="' + p.hipCm + '" oninput="window.pgUpdateProfilField(\'hipCm\', Number(this.value))"></div>' +
                '</div>' +

                '<div style="margin-bottom:10px;">' +
                    '<label class="pg-lbl">Tingkat Aktivitas Mingguan (Pengali TDEE)</label>' +
                    '<select class="pg-sel" onchange="window.pgUpdateProfilField(\'activityFactor\', Number(this.value))">' +
                        '<option value="1.2"'   + (p.activityFactor === 1.2   ? ' selected' : '') + '>1.2 — Sedentari (Sangat jarang olahraga)</option>' +
                        '<option value="1.375"' + (p.activityFactor === 1.375 ? ' selected' : '') + '>1.375 — Ringan (Olahraga 1–3 hari/minggu)</option>' +
                        '<option value="1.55"'  + (p.activityFactor === 1.55  ? ' selected' : '') + '>1.55 — Sedang (Gym / Badminton 3–5 hari/minggu)</option>' +
                        '<option value="1.725"' + (p.activityFactor === 1.725 ? ' selected' : '') + '>1.725 — Aktif (Latihan intens 6–7 hari/minggu)</option>' +
                        '<option value="1.9"'   + (p.activityFactor === 1.9   ? ' selected' : '') + '>1.9 — Sangat Aktif (Atlet / kerja fisik berat)</option>' +
                    '</select>' +
                '</div>' +

                '<div style="margin-bottom:10px;">' +
                    '<label class="pg-lbl">Strategi Kalori Harian (Defisit / Maintenance / Surplus)</label>' +
                    '<div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:6px;">' +
                        '<button type="button" class="pg-btn" onclick="window.pgSetPresetGoal(-500)">Cutting -500</button>' +
                        '<button type="button" class="pg-btn" onclick="window.pgSetPresetGoal(-300)">Cutting Santai -300</button>' +
                        '<button type="button" class="pg-btn" onclick="window.pgSetPresetGoal(0)">Maintain 0</button>' +
                        '<button type="button" class="pg-btn" onclick="window.pgSetPresetGoal(300)">Lean Bulk +300</button>' +
                    '</div>' +
                    '<input type="number" id="pg-prof-delta" step="50" class="pg-inp" value="' + p.goalDeltaKcal + '" oninput="window.pgUpdateProfilField(\'goalDeltaKcal\', Number(this.value))">' +
                '</div>' +

                '<div class="pg-grid-3">' +
                    '<div><label class="pg-lbl">Protein (g / kg BB)</label><input type="number" step="0.1" min="0.8" max="3" class="pg-inp" value="' + p.proteinPerKg + '" oninput="window.pgUpdateProfilField(\'proteinPerKg\', Number(this.value))"></div>' +
                    '<div><label class="pg-lbl">Target Air (ml/hr)</label><input type="number" step="100" min="1000" max="6000" class="pg-inp" value="' + p.waterTargetMl + '" oninput="window.pgUpdateProfilField(\'waterTargetMl\', Number(this.value))"></div>' +
                    '<div><label class="pg-lbl">Target Tidur (jam)</label><input type="number" step="0.5" min="4" max="12" class="pg-inp" value="' + p.sleepTargetHours + '" oninput="window.pgUpdateProfilField(\'sleepTargetHours\', Number(this.value))"></div>' +
                '</div>' +
            '</section>' +

            '<section class="pg-card">' +
                '<div class="pg-card-head">' +
                    '<div class="pg-card-title">📈 Hasil Kalkulasi Tubuh &amp; Target Real-Time</div>' +
                '</div>' +
                '<div id="pg-metrik-readout-host">' + window.pgBangunHtmlHasilMetrik() + '</div>' +
            '</section>' +
        '</div>';
};

window.pgUpdateProfilField = function(field, val) {
    if (val === undefined || (typeof val === 'number' && isNaN(val))) return;
    window.PG_STATE.profile[field] = val;
    window.pgSimpanSemuaData(false);
    let host = document.getElementById('pg-metrik-readout-host');
    if (host) host.innerHTML = window.pgBangunHtmlHasilMetrik();
};

window.pgSetPresetGoal = function(deltaVal) {
    window.PG_STATE.profile.goalDeltaKcal = deltaVal;
    let inp = document.getElementById('pg-prof-delta');
    if (inp) inp.value = String(deltaVal);
    window.pgSimpanSemuaData(false);
    let host = document.getElementById('pg-metrik-readout-host');
    if (host) host.innerHTML = window.pgBangunHtmlHasilMetrik();
};

/* =========================================================================
   5. MENU 3: REKAP MAKANAN, GRAFIK KALORI/BB, & EXPORT CSV
   ========================================================================= */
window.pgRenderViewRekap = function(stage) {
    let range = window.PG_STATE.rekapRange || 7;
    let today = window.pgTodayISO();
    let met = window.pgHitungMetrikTubuh();

    let series = [];
    let foodFreqMap = {};
    let sumKcal = 0, cntKcal = 0;
    let sumProt = 0, cntProt = 0;
    let sumSleep = 0, cntSleep = 0;
    let daysOnTarget = 0;

    for (let i = range - 1; i >= 0; i--) {
        let iso = window.pgOffsetISO(-i, today);
        let rawLog = window.PG_STATE.dailyLogs && window.PG_STATE.dailyLogs[iso];
        let s = rawLog ? window.pgHitungRingkasanHari(iso) : { kcalIn: 0, p: 0, c: 0, f: 0, burnedKcal: 0, netKcal: 0, waterMl: 0, sleepHours: 0, sleepText: '-', mealCount: 0 };
        let bb = rawLog && rawLog.weightKg ? parseFloat(rawLog.weightKg) : null;

        if (s.kcalIn > 0) {
            sumKcal += s.kcalIn; cntKcal++;
            sumProt += s.p; cntProt++;
            if (Math.abs(s.kcalIn - met.targetKcal) <= 180) daysOnTarget++;
        }
        if (s.sleepHours > 0) {
            sumSleep += s.sleepHours; cntSleep++;
        }

        if (rawLog && Array.isArray(rawLog.meals)) {
            rawLog.meals.forEach(function(m) {
                if (!m || !m.nama) return;
                let k = m.nama.trim();
                if (!foodFreqMap[k]) foodFreqMap[k] = { nama: k, count: 0, totalKcal: 0 };
                foodFreqMap[k].count++;
                foodFreqMap[k].totalKcal += (Number(m.kcal) || 0);
            });
        }

        series.push({ iso: iso, label: window.pgFormatTglID(iso, true), sum: s, bb: bb });
    }

    let avgKcal = cntKcal > 0 ? Math.round(sumKcal / cntKcal) : 0;
    let avgProt = cntProt > 0 ? (sumProt / cntProt).toFixed(1) : '0.0';
    let avgSleep = cntSleep > 0 ? (sumSleep / cntSleep).toFixed(1) : '0.0';
    let maxBarKcal = Math.max(met.targetKcal * 1.15, Math.max.apply(null, series.map(function(x) { return x.sum.kcalIn; }).concat([1500])));

    let barsHtml = series.map(function(d) {
        let hPct = Math.max(3, Math.round((d.sum.kcalIn / maxBarKcal) * 100));
        let col = d.sum.kcalIn === 0 ? '#cbd5e1' : (d.sum.kcalIn > met.targetKcal + 150 ? '#ef4444' : '#14b8a6');
        return '<div class="pg-bar-col" onclick="window.pgPilihTanggal(\'' + d.iso + '\'); window.pgPindahMenu(\'nutrisi\');" title="' + d.label + ': ' + d.sum.kcalIn + ' kkal (Klik untuk buka)">' +
            '<div class="pg-bar-val">' + (d.sum.kcalIn > 0 ? d.sum.kcalIn : '') + '</div>' +
            '<div class="pg-bar-stick" style="height:' + hPct + '%; background:' + col + ';"></div>' +
            '<div class="pg-bar-lbl">' + d.label.split(' ')[0] + '</div>' +
        '</div>';
    }).join('');

    let topFoods = Object.values(foodFreqMap).sort(function(a, b) { return b.count - a.count; }).slice(0, 10);
    let topFoodsHtml = topFoods.length > 0
        ? topFoods.map(function(f, idx) {
            return '<div class="pg-meal-row">' +
                '<div style="font-size:12px; font-weight:700; color:#0f172a;">' + (idx + 1) + '. ' + window.pgEsc(f.nama) + '</div>' +
                '<div style="display:flex; gap:6px; align-items:center;">' +
                    '<span class="pg-pill blue">' + f.count + '× dimakan</span>' +
                    '<span class="pg-pill teal">' + Math.round(f.totalKcal) + ' kkal</span>' +
                '</div>' +
            '</div>';
        }).join('')
        : '<div style="padding:18px; text-align:center; color:#94a3b8; font-size:12px;">Belum ada makanan yang dicatat pada rentang ' + range + ' hari ini.</div>';

    let tableRowsHtml = series.slice().reverse().map(function(d) {
        return '<tr>' +
            '<td style="font-weight:700;">' + d.label + '</td>' +
            '<td style="text-align:center; font-weight:800; color:#0f766e;">' + (d.sum.kcalIn || '-') + '</td>' +
            '<td style="text-align:center;">' + (d.sum.p ? (d.sum.p + 'g') : '-') + '</td>' +
            '<td style="text-align:center;">' + (d.sum.burnedKcal ? ('-' + d.sum.burnedKcal) : '-') + '</td>' +
            '<td style="text-align:center;">' + (d.sum.waterMl ? (d.sum.waterMl + ' ml') : '-') + '</td>' +
            '<td style="text-align:center;">' + d.sum.sleepText + '</td>' +
            '<td style="text-align:center; font-weight:800; color:#0284c7;">' + (d.bb ? (d.bb + ' kg') : '-') + '</td>' +
        '</tr>';
    }).join('');

    stage.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">' +
            '<div style="display:flex; gap:6px;">' +
                [7, 14, 30].map(function(r) {
                    return '<button type="button" class="pg-btn ' + (range === r ? 'is-primary' : '') + '" onclick="window.PG_STATE.rekapRange=' + r + '; window.pgRenderActiveView();">' + r + ' Hari Terakhir</button>';
                }).join('') +
            '</div>' +
            '<button type="button" class="pg-btn is-blue" onclick="window.pgExportCsvRekap()">📥 Export Rekap (.CSV)</button>' +
        '</div>' +

        '<div class="pg-kpi-grid">' +
            '<div class="pg-kpi-box is-teal"><div class="pg-kpi-lbl">🔥 Rata-rata Kalori</div><div class="pg-kpi-val">' + avgKcal + ' <span style="font-size:11px;">kkal</span></div><div class="pg-kpi-sub">Target: ' + met.targetKcal + ' kkal/hr</div></div>' +
            '<div class="pg-kpi-box"><div class="pg-kpi-lbl">🥩 Rata-rata Protein</div><div class="pg-kpi-val">' + avgProt + ' <span style="font-size:11px;">gram</span></div><div class="pg-kpi-sub">Target: ' + met.targetProteinG + ' g/hr</div></div>' +
            '<div class="pg-kpi-box is-purple"><div class="pg-kpi-lbl">😴 Rata-rata Tidur</div><div class="pg-kpi-val">' + avgSleep + ' <span style="font-size:11px;">jam</span></div><div class="pg-kpi-sub">Target: ' + met.sleepTargetHours + ' jam/malam</div></div>' +
            '<div class="pg-kpi-box is-amber"><div class="pg-kpi-lbl">🎯 Konsistensi Target</div><div class="pg-kpi-val">' + daysOnTarget + ' / ' + cntKcal + '</div><div class="pg-kpi-sub">Hari sesuai rentang target (±180 kkal)</div></div>' +
        '</div>' +

        '<div class="pg-split-2">' +
            '<section class="pg-card">' +
                '<div class="pg-card-head"><div class="pg-card-title">📊 Grafik Kalori Harian (' + range + ' Hari)</div><span class="pg-pill teal">Target: ' + met.targetKcal + ' kkal</span></div>' +
                '<div class="pg-bar-chart">' + barsHtml + '</div>' +
                '<div style="font-size:10.5px; color:#64748b; margin-top:6px;">💡 Klik batang tanggal mana saja untuk langsung membuka &amp; melengkapi catatan hari tersebut.</div>' +
            '</section>' +

            '<section class="pg-card">' +
                '<div class="pg-card-head"><div class="pg-card-title">🏆 Makanan Paling Sering Dikonsumsi</div></div>' +
                topFoodsHtml +
            '</section>' +
        '</div>' +

        '<section class="pg-card">' +
            '<div class="pg-card-head"><div class="pg-card-title">📋 Tabel Rekap Harian Lengkap</div></div>' +
            '<div style="overflow-x:auto;"><table class="excel-table" style="min-width:650px;"><thead><tr>' +
                '<th>Tanggal</th><th style="text-align:center;">Kalori Masuk</th><th style="text-align:center;">Protein</th><th style="text-align:center;">Olahraga</th><th style="text-align:center;">Air Minum</th><th style="text-align:center;">Tidur</th><th style="text-align:center;">Berat Badan</th>' +
            '</tr></thead><tbody>' + tableRowsHtml + '</tbody></table></div>' +
        '</section>';
};

window.pgExportCsvRekap = function() {
    let range = window.PG_STATE.rekapRange || 7;
    let today = window.pgTodayISO();
    let lines = ['Tanggal,Kalori Masuk,Protein (g),Karbo (g),Lemak (g),Olahraga (kkal),Net Kalori,Air (ml),Tidur (jam),Berat Badan (kg),Catatan'];

    for (let i = range - 1; i >= 0; i--) {
        let iso = window.pgOffsetISO(-i, today);
        let rawLog = window.PG_STATE.dailyLogs && window.PG_STATE.dailyLogs[iso];
        let s = rawLog ? window.pgHitungRingkasanHari(iso) : { kcalIn: 0, p: 0, c: 0, f: 0, burnedKcal: 0, netKcal: 0, waterMl: 0, sleepHours: 0 };
        let bb = rawLog && rawLog.weightKg ? rawLog.weightKg : '';
        let note = rawLog && rawLog.note ? ('"' + String(rawLog.note).replace(/"/g, '""') + '"') : '';
        lines.push([iso, s.kcalIn, s.p, s.c, s.f, s.burnedKcal, s.netKcal, s.waterMl, s.sleepHours, bb, note].join(','));
    }

    let blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    let url = URL.createObjectURL(blob);
    let a = document.createElement('a');
    a.href = url;
    a.download = 'MyGrowth_Rekap_' + range + 'Hari_' + today + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function() { URL.revokeObjectURL(url); }, 2000);
};

/* =========================================================================
   6. KERANGKA MENU LANJUTAN (SIAP DIKEMBANGKAN)
   ========================================================================= */
window.pgRenderViewComingSoon = function(stage, menuKey) {
    let meta = window.PG_MENU_META[menuKey] || { ico: '🌱', title: 'Modul Pengembangan Diri', sub: '' };
    stage.innerHTML =
        '<div class="pg-card" style="text-align:center; padding:42px 20px;">' +
            '<div style="font-size:46px; margin-bottom:10px;">' + meta.ico + '</div>' +
            '<h3 style="margin:0 0 6px 0; color:#0f172a;">' + window.pgEsc(meta.title) + '</h3>' +
            '<p style="margin:0 auto 18px auto; max-width:440px; font-size:12.5px; color:#64748b; line-height:1.55;">' + window.pgEsc(meta.sub) + '. Slot ruang ini sudah terhubung dengan arsitektur My Growth sehingga tinggal diisi modulnya kapan saja.</p>' +
            '<button type="button" class="pg-btn is-primary" onclick="window.pgPindahMenu(\'nutrisi\')">🥗 Kembali ke Catatan Kalori Harian</button>' +
        '</div>';
};

/* =========================================================================
   6.5. MY WORKOUT ENGINE (JADWAL HARIAN & KATALOG LATIHAN)
   ========================================================================= */
window.mwkRenderView = function(stage, menuKey) {
    let curDate = window.PG_STATE.selectedDate || window.pgTodayISO();
    let todayISO = window.pgTodayISO();
    let isToday = (curDate === todayISO);
    let log = window.pgEnsureDayLog(curDate);
    let bbAktif = window.pgAmbilBeratTerkini();
    
    // Inisialisasi state UI default untuk My Workout
    if (!window._pgUiState.workoutCat) window._pgUiState.workoutCat = 'gym';
    if (!window._pgUiState.gymSets) window._pgUiState.gymSets = [{reps:10, weight:0}];
    if (!window._pgUiState.sportIntensity) window._pgUiState.sportIntensity = 'sedang';
    if (!window._pgUiState.gymPart) window._pgUiState.gymPart = 'dada';
    if (!window._pgUiState.gymMove) window._pgUiState.gymMove = window.PG_WORKOUT_DB.gym['dada'].moves[0];

    window.pgUbahKategoriWorkout = function(kat) {
        window._pgUiState.workoutCat = kat;
        if (kat === 'cardio') window._pgUiState.selectedWorkoutId = window.PG_WORKOUT_DB.cardio[0].id;
        else if (kat === 'sport') window._pgUiState.selectedWorkoutId = window.PG_WORKOUT_DB.sports[0].id;
        window.pgRenderActiveView();
    };

    window.pgUbahGymPart = function(part) {
        window._pgUiState.gymPart = part;
        window._pgUiState.gymMove = window.PG_WORKOUT_DB.gym[part].moves[0];
        window.pgRenderActiveView();
    };

    window.pgTambahSetGym = function() {
        window._pgUiState.gymSets.push({reps: 10, weight: 0});
        window.pgRenderActiveView();
    };

    window.pgHapusSetGym = function(idx) {
        window._pgUiState.gymSets.splice(idx, 1);
        window.pgRenderActiveView();
    };

    window.pgUpdateSetGym = function(idx, field, val) {
        if (window._pgUiState.gymSets[idx]) {
            window._pgUiState.gymSets[idx][field] = Number(val) || 0;
            // Langsung update preview saat ngetik beban/reps
            window.pgUpdatePreviewWorkout();
        }
    };

    window.pgUpdatePreviewWorkout = function() {
        let cat = window._pgUiState.workoutCat;
        let est = 0;
        let mins = Number(window._pgUiState.workoutMin) || 0;
        
        // Pengali konservatif untuk Cardo & Sports agar estimasi kalori tidak berlebihan (terendah)
        let konsvCardioSport = 0.8; 
        
        if (cat === 'gym') {
            // Estimasi Gym berdasarkan akumulasi Set, Beban, Repetisi, & Otot (Sangat Konservatif)
            let pengaliOtot = {
                'kaki': 1.2, 'punggung': 1.1, 'dada': 1.0, 'core': 0.9, 'bahu': 0.8, 'lengan': 0.7
            }[window._pgUiState.gymPart] || 1.0;
            
            let totalKcalGym = 0;
            window._pgUiState.gymSets.forEach(s => {
                let reps = Number(s.reps) || 0;
                let weight = Number(s.weight) || 0;
                // Jika beban diisi 0 (Bodyweight), asumsikan berat yang diangkat adalah 40% dari Berat Badan
                let bebanAktif = weight > 0 ? weight : (bbAktif * 0.4); 
                
                // Rumus Konservatif: (Beban x Repetisi x 0.003 kkal) + Base Movement 1.5 kkal per set
                let setKcal = ((bebanAktif * reps) * 0.003) + 1.5;
                totalKcalGym += setKcal;
            });
            est = Math.round(totalKcalGym * pengaliOtot);
            
        } else if (cat === 'cardio') {
            let selId = window._pgUiState.selectedWorkoutId || 'cd_treadmill';
            let sel = window.PG_WORKOUT_DB.cardio.find(x => x.id === selId) || window.PG_WORKOUT_DB.cardio[0];
            est = Math.round(window.pgHitungKaloriOlahraga(sel.mets, mins, bbAktif) * konsvCardioSport);
        } else {
            let selId = window._pgUiState.selectedWorkoutId || 'sp_badminton';
            let sel = window.PG_WORKOUT_DB.sports.find(x => x.id === selId) || window.PG_WORKOUT_DB.sports[0];
            let multiplier = { 'santai': 0.6, 'ringan': 0.75, 'sedang': 0.9, 'berat': 1.0, 'maksimal': 1.2 }[window._pgUiState.sportIntensity] || 0.9;
            est = Math.round(window.pgHitungKaloriOlahraga(sel.mets * multiplier, mins, bbAktif) * konsvCardioSport);
        }
        let el = document.getElementById('mwk-est-line');
        if (el) el.innerHTML = '🔥 Estimasi Kalori Terbakar: <b>' + est + ' kkal</b>';
    };

    window.pgTambahWorkout = function() {
        let cat = window._pgUiState.workoutCat;
        let mins = Math.max(1, parseInt(window._pgUiState.workoutMin, 10) || 0);
        let logTarget = window.pgEnsureDayLog(window.PG_STATE.selectedDate);
        let konsvCardioSport = 0.8;
        
        let woData = {
            id: 'wo_' + Date.now(),
            minutes: mins,
            cat: cat,
            isGym: (cat === 'gym')
        };

        if (cat === 'gym') {
            woData.nama = window._pgUiState.gymMove + ' (' + window.PG_WORKOUT_DB.gym[window._pgUiState.gymPart].label + ')';
            woData.sets = JSON.parse(JSON.stringify(window._pgUiState.gymSets));
            
            let pengaliOtot = {
                'kaki': 1.2, 'punggung': 1.1, 'dada': 1.0, 'core': 0.9, 'bahu': 0.8, 'lengan': 0.7
            }[window._pgUiState.gymPart] || 1.0;
            
            let totalKcalGym = 0;
            window._pgUiState.gymSets.forEach(s => {
                let reps = Number(s.reps) || 0;
                let weight = Number(s.weight) || 0;
                let bebanAktif = weight > 0 ? weight : (bbAktif * 0.4); 
                let setKcal = ((bebanAktif * reps) * 0.003) + 1.5;
                totalKcalGym += setKcal;
            });
            woData.kcal = Math.round(totalKcalGym * pengaliOtot);
            
        } else if (cat === 'cardio') {
            let sel = window.PG_WORKOUT_DB.cardio.find(x => x.id === window._pgUiState.selectedWorkoutId) || window.PG_WORKOUT_DB.cardio[0];
            woData.nama = sel.nama;
            woData.kcal = Math.round(window.pgHitungKaloriOlahraga(sel.mets, mins, bbAktif) * konsvCardioSport);
        } else {
            let sel = window.PG_WORKOUT_DB.sports.find(x => x.id === window._pgUiState.selectedWorkoutId) || window.PG_WORKOUT_DB.sports[0];
            let multiplier = { 'santai': 0.6, 'ringan': 0.75, 'sedang': 0.9, 'berat': 1.0, 'maksimal': 1.2 }[window._pgUiState.sportIntensity] || 0.9;
            woData.nama = sel.nama + ' (Intensitas: ' + window._pgUiState.sportIntensity + ')';
            woData.kcal = Math.round(window.pgHitungKaloriOlahraga(sel.mets * multiplier, mins, bbAktif) * konsvCardioSport);
        }
        
        logTarget.workouts.push(woData);
        window.pgSimpanSemuaData(false);
        window.pgRenderActiveView();
    };

    if (menuKey === 'mwk_jadwal') {
        let sum = window.pgHitungRingkasanHari(curDate);
        
        let htmlLog = (log.workouts || []).length > 0
            ? log.workouts.map(function(w) {
                let safeId = window.pgEsc(w.id).replace(/'/g, "\\'");
                let ico = w.isGym ? '💪' : (w.cat === 'sport' ? '🏀' : '🏃');
                let details = '';
                if (w.isGym && w.sets) {
                    details = '<div style="font-size:11px; color:#64748b; margin-top:4px;">' + w.sets.map((s, i) => 'Set ' + (i+1) + ': ' + s.reps + ' reps x ' + s.weight + ' kg').join('<br>') + '</div>';
                }
                return '<div class="pg-meal-row" style="border:1px solid #cbd5e1; border-radius:10px; margin-bottom:8px; padding:10px 14px;">' +
                    '<div><div style="font-size:13px; font-weight:800; color:#0f172a;">' + ico + ' ' + window.pgEsc(w.nama) + '</div>' +
                    '<div style="font-size:11px; color:#64748b; font-weight:700; margin-top:2px;">⏱️ ' + w.minutes + ' Menit</div>' + details + '</div>' +
                    '<div style="display:flex; align-items:center; gap:10px;">' +
                        '<span class="pg-pill amber" style="font-size:11.5px; padding:4px 10px;">🔥 ' + w.kcal + ' kkal</span>' +
                        '<button type="button" onclick="window.pgHapusWorkout(\'' + safeId + '\')" style="background:#fee2e2; border:1px solid #fca5a5; color:#dc2626; border-radius:6px; padding:4px 8px; cursor:pointer;" title="Hapus">✕</button>' +
                    '</div>' +
                '</div>';
            }).join('')
            : '<div style="text-align:center; padding:30px; border:2px dashed #cbd5e1; border-radius:12px; color:#64748b; font-size:12.5px; font-weight:700;">Belum ada sesi olahraga yang dicatat pada hari ini.<br>Pilih aktivitas di atas dan klik <b>+ Catat Sesi</b>.</div>';

        let btnStyle = "flex:1; padding:8px; font-size:11.5px; font-weight:bold; border-radius:8px; border:1px solid #cbd5e1; cursor:pointer; text-align:center;";
        let activeStyle = "background:#0f766e; color:#fff; border-color:#0f766e;";
        let inactiveStyle = "background:#f8fafc; color:#475569;";
        
        let htmlCatButtons = '<div style="display:flex; gap:8px; margin-bottom:12px; flex-wrap:wrap;">' +
            '<button type="button" style="' + btnStyle + (window._pgUiState.workoutCat==='gym' ? activeStyle : inactiveStyle) + '" onclick="window.pgUbahKategoriWorkout(\'gym\')">💪 Gym (Latihan Beban)</button>' +
            '<button type="button" style="' + btnStyle + (window._pgUiState.workoutCat==='cardio' ? activeStyle : inactiveStyle) + '" onclick="window.pgUbahKategoriWorkout(\'cardio\')">🏃 Kardio & Atletik</button>' +
            '<button type="button" style="' + btnStyle + (window._pgUiState.workoutCat==='sport' ? activeStyle : inactiveStyle) + '" onclick="window.pgUbahKategoriWorkout(\'sport\')">🏀 Olahraga Permainan</button>' +
        '</div>';

        let htmlInputMateri = '';
        if (window._pgUiState.workoutCat === 'gym') {
            let partOpts = Object.keys(window.PG_WORKOUT_DB.gym).map(k => '<option value="' + k + '"' + (window._pgUiState.gymPart === k ? ' selected' : '') + '>' + window.PG_WORKOUT_DB.gym[k].label + '</option>').join('');
            let moveOpts = (window.PG_WORKOUT_DB.gym[window._pgUiState.gymPart] || window.PG_WORKOUT_DB.gym['dada']).moves.map(m => '<option value="' + m + '"' + (window._pgUiState.gymMove === m ? ' selected' : '') + '>' + m + '</option>').join('');
            
            let setsHtml = window._pgUiState.gymSets.map((s, i) => 
                '<div style="display:flex; gap:8px; align-items:center; margin-bottom:6px;">' +
                    '<span style="font-size:12px; font-weight:bold; color:#475569; width:45px;">Set ' + (i+1) + '</span>' +
                    '<input type="number" class="pg-inp" placeholder="Reps" value="' + s.reps + '" oninput="window.pgUpdateSetGym(' + i + ', \'reps\', this.value)" style="flex:1;">' +
                    '<input type="number" class="pg-inp" placeholder="Berat (kg)" value="' + s.weight + '" oninput="window.pgUpdateSetGym(' + i + ', \'weight\', this.value)" style="flex:1;">' +
                    '<button type="button" onclick="window.pgHapusSetGym(' + i + ')" style="background:#fee2e2; border:1px solid #fca5a5; color:#dc2626; border-radius:6px; padding:6px 10px; cursor:pointer;" title="Hapus Set">✕</button>' +
                '</div>'
            ).join('');

            htmlInputMateri = 
                '<div style="display:flex; gap:10px; margin-bottom:10px; flex-wrap:wrap;">' +
                    '<div style="flex:1; min-width:150px;"><label class="pg-lbl">Bagian Otot</label><select class="pg-sel" onchange="window.pgUbahGymPart(this.value)">' + partOpts + '</select></div>' +
                    '<div style="flex:1.5; min-width:200px;"><label class="pg-lbl">Jenis Gerakan</label><select class="pg-sel" onchange="window._pgUiState.gymMove=this.value; window.pgUpdatePreviewWorkout();">' + moveOpts + '</select></div>' +
                '</div>' +
                '<div style="background:#f1f5f9; padding:10px; border-radius:8px; margin-bottom:10px; border:1px solid #e2e8f0;">' +
                    '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">' +
                        '<label class="pg-lbl" style="margin:0;">Target Set, Repetisi & Beban</label>' +
                        '<button type="button" class="pg-btn is-blue" style="padding:4px 8px; font-size:11px;" onclick="window.pgTambahSetGym()">+ Tambah Set</button>' +
                    '</div>' +
                    setsHtml +
                '</div>';
        } else if (window._pgUiState.workoutCat === 'cardio') {
            let cardioOpts = window.PG_WORKOUT_DB.cardio.map(c => '<option value="' + c.id + '"' + (window._pgUiState.selectedWorkoutId === c.id ? ' selected' : '') + '>' + c.nama + '</option>').join('');
            htmlInputMateri = 
                '<div style="margin-bottom:10px;">' +
                    '<label class="pg-lbl">Jenis Kardio & Atletik</label>' +
                    '<select class="pg-sel" onchange="window._pgUiState.selectedWorkoutId=this.value; window.pgUpdatePreviewWorkout();">' + cardioOpts + '</select>' +
                '</div>';
        } else {
            let sportOpts = window.PG_WORKOUT_DB.sports.map(s => '<option value="' + s.id + '"' + (window._pgUiState.selectedWorkoutId === s.id ? ' selected' : '') + '>' + s.nama + '</option>').join('');
            let intOpts = ['santai', 'ringan', 'sedang', 'berat', 'maksimal'].map(i => '<option value="' + i + '"' + (window._pgUiState.sportIntensity === i ? ' selected' : '') + '>' + i.charAt(0).toUpperCase() + i.slice(1) + '</option>').join('');
            htmlInputMateri = 
                '<div style="display:flex; gap:10px; margin-bottom:10px; flex-wrap:wrap;">' +
                    '<div style="flex:1.5; min-width:180px;"><label class="pg-lbl">Jenis Olahraga Permainan</label><select class="pg-sel" onchange="window._pgUiState.selectedWorkoutId=this.value; window.pgUpdatePreviewWorkout();">' + sportOpts + '</select></div>' +
                    '<div style="flex:1; min-width:120px;"><label class="pg-lbl">Intensitas Bermain</label><select class="pg-sel" onchange="window._pgUiState.sportIntensity=this.value; window.pgUpdatePreviewWorkout();">' + intOpts + '</select></div>' +
                '</div>';
        }

        stage.innerHTML =
            '<div class="pg-date-bar" style="background:linear-gradient(135deg, #1e3a8a, #0f766e);">' +
                '<div>' +
                    '<div style="font-size:15px; font-weight:800;">📅 ' + window.pgFormatTglID(curDate, false) + (isToday ? ' <span class="pg-pill teal" style="margin-left:6px;">Hari Ini</span>' : '') + '</div>' +
                    '<div style="font-size:11px; color:#cbd5e1; margin-top:2px;">Total Menit Latihan: <b>' + sum.workoutMin + ' Menit</b> • Total Kalori Terbakar: <b>' + sum.burnedKcal + ' kkal</b></div>' +
                '</div>' +
                '<div class="pg-date-controls">' +
                    '<button type="button" class="pg-date-btn" onclick="window.pgGeserTanggal(-1)">‹ Kemarin</button>' +
                    '<button type="button" class="pg-date-btn" onclick="window.pgPilihTanggal(\'' + todayISO + '\')">Hari Ini</button>' +
                    '<button type="button" class="pg-date-btn" onclick="window.pgGeserTanggal(1)">Besok ›</button>' +
                    '<input type="date" class="pg-date-input" value="' + curDate + '" onchange="window.pgPilihTanggal(this.value)">' +
                '</div>' +
            '</div>' +
            '<div class="pg-split-2">' +
                '<div class="pg-stack">' +
                    '<section class="pg-card">' +
                        '<div class="pg-card-head"><div class="pg-card-title">📝 Tambah Log Olahraga / Latihan</div></div>' +
                        '<div style="display:flex; flex-direction:column;">' +
                            htmlCatButtons +
                            htmlInputMateri +
                            '<div style="display:flex; gap:10px; align-items:flex-end;">' +
                                '<div style="flex:1;">' +
                                    '<label class="pg-lbl">Durasi (Menit)</label>' +
                                    '<input type="number" id="pg-wo-min" class="pg-inp" min="5" max="300" value="' + window._pgUiState.workoutMin + '" oninput="window._pgUiState.workoutMin=Number(this.value)||0; window.pgUpdatePreviewWorkout();">' +
                                '</div>' +
                                '<button type="button" class="pg-btn is-primary" style="padding:9px 18px; font-size:13px;" onclick="window.pgTambahWorkout()">+ Catat Sesi</button>' +
                            '</div>' +
                            '<div id="mwk-est-line" style="background:#fffbeb; border:1px solid #fde047; padding:8px 12px; border-radius:8px; font-size:11.5px; color:#b45309; font-weight:700; margin-top:12px;">🔥 Estimasi Kalori Terbakar (Pilih aktivitas & ubah durasi di atas)</div>' +
                        '</div>' +
                    '</section>' +
                '</div>' +
                '<div class="pg-stack">' +
                    '<section class="pg-card">' +
                        '<div class="pg-card-head"><div class="pg-card-title">🏋️ Sesi Latihan Hari Ini</div></div>' +
                        '<div>' + htmlLog + '</div>' +
                    '</section>' +
                '</div>' +
            '</div>';
        
        setTimeout(window.pgUpdatePreviewWorkout, 50);

    } else {
        let buildCard = function(w) {
            return '<div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:12px; display:flex; justify-content:space-between; align-items:center;">' +
                '<div style="font-size:12.5px; font-weight:800; color:#0f172a;">' + w.nama + '</div>' +
                '<div class="pg-pill blue">METs: ' + w.mets.toFixed(1) + '</div>' +
            '</div>';
        };
        stage.innerHTML =
            '<div class="pg-card">' +
                '<div class="pg-card-head"><div class="pg-card-title">📖 Katalog Modul &amp; Intensitas Olahraga (METs)</div></div>' +
                '<div style="font-size:11.5px; color:#64748b; margin-bottom:15px; line-height:1.5;">METs (Metabolic Equivalent of Task) adalah rasio tingkat metabolisme saat berolahraga dibandingkan saat istirahat. Semakin tinggi METs, semakin banyak kalori yang dibakar per menitnya.</div>' +
                
                '<h4 style="margin:0 0 10px 0; color:#1d4ed8;">💪 Latihan Beban &amp; Gym (Hipertrofi)</h4>' +
                '<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:10px; margin-bottom:20px;">' + window.pgAmbilSemuaWorkout().filter(x=>x.isGym).map(buildCard).join('') + '</div>' +
                
                '<h4 style="margin:0 0 10px 0; color:#b91c1c;">🏃 Kardio &amp; Ketahanan</h4>' +
                '<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:10px; margin-bottom:20px;">' + window.PG_WORKOUT_DB.cardio.map(buildCard).join('') + '</div>' +
                
                '<h4 style="margin:0 0 10px 0; color:#047857;">🏸 Olahraga Permainan &amp; Bela Diri</h4>' +
                '<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:10px;">' + window.PG_WORKOUT_DB.sports.map(buildCard).join('') + '</div>' +
            '</div>';
    }
};

/* =========================================================================
   7. INISIALISASI OTOMATIS SAAT HALAMAN DIMUAT
   ========================================================================= */
/* =========================================================================
   6B. MODAL KALENDER PROGRES KALORI (READ-ONLY • AUTO-GENERATE 00.00)
   ========================================================================= */
window.pgBukaModalProgres = function() {
    window.pgSinkronKalenderProgres(true);
    let baseIso = window.PG_STATE.selectedDate || window.pgTodayISO();
    window._pgUiState.progresMonthIso = baseIso.slice(0, 7) + '-01';

    let modal = document.getElementById('pg-progres-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'pg-progres-modal';
        modal.className = 'pg-modal-overlay';
        modal.onclick = function(e) {
            if (e.target === modal) window.pgTutupModalProgres();
        };
        document.body.appendChild(modal);
    }
    modal.style.display = 'flex';
    window.pgRenderIsiModalProgres();
};

window.pgTutupModalProgres = function() {
    let modal = document.getElementById('pg-progres-modal');
    if (modal) modal.style.display = 'none';
};

window.pgGeserBulanProgres = function(deltaBulan) {
    let cur = window._pgUiState.progresMonthIso || (window.pgTodayISO().slice(0, 7) + '-01');
    let p = cur.split('-');
    let dt = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1 + deltaBulan, 1);
    window._pgUiState.progresMonthIso = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-01';
    window.pgRenderIsiModalProgres();
};

window.pgRenderIsiModalProgres = function() {
    let modal = document.getElementById('pg-progres-modal');
    if (!modal) return;

    let monthIso = window._pgUiState.progresMonthIso || (window.pgTodayISO().slice(0, 7) + '-01');
    let p = monthIso.split('-');
    let year = parseInt(p[0], 10);
    let monthIdx = parseInt(p[1], 10) - 1;
    let firstDay = new Date(year, monthIdx, 1);
    let daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    let startOffset = (firstDay.getDay() + 6) % 7; // Senin = 0
    let todayISO = window.pgTodayISO();

    let namaBulan = firstDay.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    let calMap = window.PG_STATE.progressCalendar || {};

    let totDefisitHari = 0, totSurplusHari = 0, netBulan = 0;
    let cellsHtml = '';

    for (let b = 0; b < startOffset; b++) {
        cellsHtml += '<div class="pg-cal-cell is-empty"></div>';
    }

    for (let d = 1; d <= daysInMonth; d++) {
        let iso = year + '-' + String(monthIdx + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        let rec = calMap[iso];
        let isToday = (iso === todayISO);

        if (rec) {
            let delta = Math.round(Number(rec.delta) || 0);
            netBulan += delta;
            let cls = delta < 0 ? 'is-deficit' : (delta > 0 ? 'is-surplus' : 'is-neutral');
            if (delta < 0) totDefisitHari++;
            else if (delta > 0) totSurplusHari++;

            let signTxt = (delta > 0 ? '+' : '') + delta.toLocaleString('id-ID');
            let tip = 'Tanggal ' + iso + ' | Masuk: ' + rec.kcalIn + ' kkal | Keluar (TDEE ' + rec.tdee + ' + Olahraga ' + rec.burnedKcal + '): ' + rec.kcalOut + ' kkal';

            cellsHtml +=
                '<div class="pg-cal-cell ' + cls + '" title="' + window.pgEsc(tip) + '">' +
                    '<div class="pg-cal-day">' + d + '</div>' +
                    '<div class="pg-cal-val">' + signTxt + '</div>' +
                    '<div class="pg-cal-sub">' + (delta < 0 ? 'Defisit' : (delta > 0 ? 'Surplus' : 'Seimbang')) + '</div>' +
                '</div>';
        } else if (isToday) {
            cellsHtml +=
                '<div class="pg-cal-cell is-today" title="Akan di-generate otomatis pukul 00:00 malam">' +
                    '<div class="pg-cal-day">' + d + '</div>' +
                    '<div class="pg-cal-sub" style="color:#0f766e; font-weight:800;">00:00</div>' +
                '</div>';
        } else {
            cellsHtml +=
                '<div class="pg-cal-cell">' +
                    '<div class="pg-cal-day">' + d + '</div>' +
                    '<div class="pg-cal-sub">—</div>' +
                '</div>';
        }
    }

    let netTxt = (netBulan > 0 ? '+' : '') + netBulan.toLocaleString('id-ID') + ' kkal';

    modal.innerHTML =
        '<div class="pg-modal-box">' +
            '<div class="pg-modal-head">' +
                '<div>' +
                    '<div style="font-size:15px; font-weight:800; color:#0f172a;">📈 Kalender Progres Kalori</div>' +
                    '<div style="font-size:11px; color:#64748b;">Sinkron otomatis pukul 00.00 • Tidak dapat diedit manual</div>' +
                '</div>' +
                '<button type="button" class="pg-close-x" onclick="window.pgTutupModalProgres()" title="Tutup">✕</button>' +
            '</div>' +

            '<div class="pg-cal-nav">' +
                '<button type="button" class="pg-btn" onclick="window.pgGeserBulanProgres(-1)">‹ Bulan Lalu</button>' +
                '<strong style="font-size:14px; color:#0f172a; text-transform:capitalize;">' + window.pgEsc(namaBulan) + '</strong>' +
                '<button type="button" class="pg-btn" onclick="window.pgGeserBulanProgres(1)">Bulan Depan ›</button>' +
            '</div>' +

            '<div class="pg-cal-summary">' +
                '<span class="pg-pill teal">(-) Defisit: ' + totDefisitHari + ' hari</span>' +
                '<span class="pg-pill red">(+) Surplus: ' + totSurplusHari + ' hari</span>' +
                '<span class="pg-pill ' + (netBulan <= 0 ? 'teal' : 'amber') + '">Akumulasi Bulan: ' + netTxt + '</span>' +
            '</div>' +

            '<div class="pg-cal-weekdays">' +
                '<span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span>Sab</span><span>Min</span>' +
            '</div>' +
            '<div class="pg-cal-grid">' + cellsHtml + '</div>' +

            '<div class="pg-cal-foot">' +
                '🔒 Rumus: <b>Kalori Masuk − (TDEE + Olahraga)</b>. Nilai <b>(-)</b> berarti defisit kalori, <b>(+)</b> berarti surplus kalori. Arahkan kursor ke tanggal untuk detail in/out.' +
            '</div>' +
        '</div>';
};

document.addEventListener('DOMContentLoaded', function() {
    window.pgPasangTombolMenuBar();
    setTimeout(window.pgPasangTombolMenuBar, 950);
    if (typeof window.pgJadwalkanAutoProgresTengahMalam === 'function') {
        window.pgJadwalkanAutoProgresTengahMalam();
    }

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            let pModal = document.getElementById('pg-progres-modal');
            if (pModal && pModal.style.display === 'flex') {
                window.pgTutupModalProgres();
                return;
            }
            let shell = document.getElementById('pg-hub-shell');
            if (shell && shell.style.display === 'flex') {
                window.tutupPersonalGrowthHub();
            }
        }
    });
});