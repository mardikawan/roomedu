/* =========================================================================
   MY BANK V2 — ANTARMUKA KEUANGAN PRIBADI MULTI-PLATFORM & BUKU BESAR
   Ruang Terpisah: Ringkasan & Akun, Pengeluaran (Kategori & Sub-Kategori),
   Pemasukan, Transfer Antar Platform, Buku Besar (Debit–Kredit Sederhana),
   Kelola Akun/Kategori, & Pop-up "Dimakan" Terintegrasi ke My Food
   ========================================================================= */

window._mbUiState = {
    hideBalance: true,
    exp: {
        date: '', time: '', accountId: 'acc_cash',
        categoryId: 'cat_makan', subChoice: '', subCustom: '',
        amount: '', desc: '', search: '', filterCat: 'ALL', filterAcc: 'ALL'
    },
    inc: {
        date: '', time: '', accountId: 'acc_bni',
        categoryId: 'inc_gaji', subChoice: '', subCustom: '',
        amount: '', desc: '', search: ''
    },
    trf: {
        date: '', time: '', fromAccountId: 'acc_bni', toAccountId: 'acc_gopay',
        amount: '', adminFee: '0', desc: ''
    },
    ledger: {
        accountFilter: 'ALL',
        showTransfersInAll: true,
        search: ''
    },
    kelola: {
        newAccGroup: 'bank',
        catTab: 'expense'
    },
    eatModal: {
        txId: '', txDesc: '', txTotal: 0,
        date: '', time: '', mealCategory: 'Makan',
        searchQuery: '', selectedFoodId: '', qty: 1, unitMode: 'satuan', cart: []
    }
};

window.mbNamaBulanID = function(ym) {
    if (!ym || ym.length < 7) return ym || '-';
    let p = ym.split('-');
    let dt = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, 1);
    try { return dt.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }); }
    catch (e) { return ym; }
};

window.mbGeserBulan = function(delta) {
    window.mbInitDefaultState();
    let ym = window.MB_STATE.selectedMonth || window.pgTodayISO().slice(0, 7);
    let p = ym.split('-');
    let dt = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1 + delta, 1);
    window.MB_STATE.selectedMonth = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0');
    window.pgRenderActiveView();
};

window.mbPilihBulan = function(ym) {
    if (!ym || ym.length < 7) return;
    window.MB_STATE.selectedMonth = ym.slice(0, 7);
    window.pgRenderActiveView();
};

window.mbToggleSaldo = function() {
    window._mbUiState.hideBalance = !window._mbUiState.hideBalance;
    window.pgRenderActiveView();
};

window.mbTampilRp = function(num, besar) {
    if (window._mbUiState.hideBalance) {
        return besar ? 'Rp ●●●●●●●●' : 'Rp ●●●●●●';
    }
    return window.mbFormatRp(num);
};

window.mbIkonMataSvg = function(isHidden) {
    if (isHidden) {
        return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"></path>' +
            '<circle cx="12" cy="12" r="3"></circle>' +
        '</svg>';
    }
    return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.77 21.77 0 0 1 5.06-5.94"></path>' +
        '<path d="M9.9 4.24A10.94 10.94 0 0 1 12 5c7 0 11 7 11 7a21.77 21.77 0 0 1-2.16 3.19"></path>' +
        '<path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"></path>' +
        '<line x1="1" y1="1" x2="23" y2="23"></line>' +
    '</svg>';
};

window.mbBangunBarPeriodeHtml = function() {
    window.mbInitDefaultState();
    let ym = window.MB_STATE.selectedMonth || window.pgTodayISO().slice(0, 7);
    let thisYm = window.pgTodayISO().slice(0, 7);
    let sum = window.mbHitungRingkasanBulan(ym);
    let isHide = Boolean(window._mbUiState.hideBalance);
    let netBadge = isHide
        ? '<span class="pg-pill teal">Saldo Tersembunyi</span>'
        : (sum.netCashflow >= 0
            ? '<span class="pg-pill teal">Surplus +' + window.mbFormatRp(sum.netCashflow) + '</span>'
            : '<span class="pg-pill red">Defisit ' + window.mbFormatRp(sum.netCashflow) + '</span>');

    return '<div class="pg-date-bar">' +
        '<div>' +
            '<div style="font-size:15px;font-weight:800;text-transform:capitalize;">🏦 Periode ' + window.pgEsc(window.mbNamaBulanID(ym)) + ' ' + netBadge + '</div>' +
            '<div style="font-size:11px;color:#cbd5e1;margin-top:2px;">Masuk: <b>' + window.mbTampilRp(sum.totalIncome) + '</b> • Keluar: <b>' + window.mbTampilRp(sum.totalExpense) + '</b> • Transfer: <b>' + window.mbTampilRp(sum.totalTransfer) + '</b></div>' +
        '</div>' +
        '<div class="pg-date-controls">' +
            '<button type="button" class="pg-date-btn is-progres" onclick="window.mbToggleSaldo()" title="' + (isHide ? 'Tampilkan Saldo' : 'Sembunyikan Saldo') + '">' + (isHide ? '👁️ Lihat Saldo' : '🙈 Sembunyikan') + '</button>' +
            '<button type="button" class="pg-date-btn" onclick="window.mbGeserBulan(-1)">‹ Bulan Lalu</button>' +
            '<button type="button" class="pg-date-btn" onclick="window.mbPilihBulan(\'' + thisYm + '\')">Bulan Ini</button>' +
            '<button type="button" class="pg-date-btn" onclick="window.mbGeserBulan(1)">Bulan Depan ›</button>' +
            '<input type="month" class="pg-date-input" value="' + window.pgEsc(ym) + '" onchange="window.mbPilihBulan(this.value)">' +
        '</div>' +
    '</div>';
};

window.mbBangunOpsiAkunHtml = function(selectedId, includeAllOption) {
    window.mbInitDefaultState();
    let balMap = window.mbHitungSaldoSemuaAkun();
    let html = includeAllOption ? '<option value="ALL"' + (selectedId === 'ALL' ? ' selected' : '') + '>🌐 Semua Akun (Gabungan)</option>' : '';

    ['bank', 'ewallet', 'investasi', 'cash'].forEach(function(gKey) {
        let gMeta = window.MB_ACCOUNT_GROUPS[gKey] || { label: gKey, ico: '💳' };
        let list = window.MB_STATE.accounts.filter(function(a) { return a && a.group === gKey; });
        if (list.length === 0) return;
        html += '<optgroup label="' + window.pgEsc(gMeta.ico + ' ' + gMeta.label) + '">';
        list.forEach(function(a) {
            let bal = balMap[a.id] ? balMap[a.id].balance : 0;
            html += '<option value="' + window.pgEsc(a.id) + '"' + (selectedId === a.id ? ' selected' : '') + '>' +
                window.pgEsc((a.icon || '💳') + ' ' + a.name + ' (' + window.mbTampilRp(bal) + ')') +
            '</option>';
        });
        html += '</optgroup>';
    });
    return html;
};

window.mbBangunOpsiKategoriHtml = function(kind, selectedId, includeAll) {
    window.mbInitDefaultState();
    let list = (kind === 'income') ? window.MB_STATE.categories.income : window.MB_STATE.categories.expense;
    let html = includeAll ? '<option value="ALL"' + (selectedId === 'ALL' ? ' selected' : '') + '>Semua Kategori</option>' : '';
    list.forEach(function(c) {
        let tag = c.isFood ? ' [🍽️]' : '';
        html += '<option value="' + window.pgEsc(c.id) + '"' + (selectedId === c.id ? ' selected' : '') + '>' +
            window.pgEsc((c.ico || '🏷️') + ' ' + c.name + tag) +
        '</option>';
    });
    return html;
};

window.mbBangunOpsiSubKategoriHtml = function(kind, catId, selectedSub) {
    let cat = window.mbGetCategory(kind, catId);
    let subs = (cat && Array.isArray(cat.subs)) ? cat.subs : [];
    let html = '<option value=""' + (!selectedSub ? ' selected' : '') + '>— Tanpa Sub-Kategori —</option>';
    subs.forEach(function(s) {
        html += '<option value="' + window.pgEsc(s) + '"' + (selectedSub === s ? ' selected' : '') + '>' + window.pgEsc(s) + '</option>';
    });
    html += '<option value="__NEW__"' + (selectedSub === '__NEW__' ? ' selected' : '') + '>+ Ketik Sub-Kategori Baru...</option>';
    return html;
};

window.mbBangunTombolDimakanHtml = function(tx) {
    if (!window.mbApakahTxMakanan(tx)) return '';
    let safeId = window.pgEsc(tx.id).replace(/'/g, "\\'");
    if (tx.foodSync && tx.foodSync.count > 0) {
        return '<button type="button" class="mb-eat-btn is-done" onclick="window.mbBukaModalDimakan(\'' + safeId + '\')" title="Sudah dicatat di My Food. Klik untuk tambah porsi lagi.">✅ Dimakan (+' + Math.round(tx.foodSync.totalKcal || 0) + ' kkal)</button>';
    }
    return '<button type="button" class="mb-eat-btn" onclick="window.mbBukaModalDimakan(\'' + safeId + '\')" title="Kirim makanan ini ke Jurnal Kalori My Growth">🍽️ Dimakan</button>';
};

/* =========================================================================
   ROUTER UTAMA TAMPILAN MY BANK V2
   ========================================================================= */
window.mbRenderView = function(stage, menuKey) {
    window.mbInitDefaultState();
    if (menuKey === 'mb_ringkasan') window.mbRenderRingkasan(stage);
    else if (menuKey === 'mb_pengeluaran') window.mbRenderPengeluaran(stage);
    else if (menuKey === 'mb_pemasukan') window.mbRenderPemasukan(stage);
    else if (menuKey === 'mb_transfer') window.mbRenderTransfer(stage);
    else if (menuKey === 'mb_bukubesar') window.mbRenderBukuBesar(stage);
    else if (menuKey === 'mb_kelola') window.mbRenderKelola(stage);
    else window.mbRenderKeluargaSoon(stage);
};

/* =========================================================================
   MENU 1: RINGKASAN KEUANGAN & SALDO SEMUA PLATFORM
   ========================================================================= */
window.mbRenderRingkasan = function(stage) {
    let ym = window.MB_STATE.selectedMonth || window.pgTodayISO().slice(0, 7);
    let endISO = window.mbAkhirBulanISO(ym);
    let balMap = window.mbHitungSaldoSemuaAkun(endISO);
    let sum = window.mbHitungRingkasanBulan(ym);

    let groupTotals = { bank: 0, ewallet: 0, investasi: 0, cash: 0 };
    let totalAll = 0;

    window.MB_STATE.accounts.forEach(function(a) {
        let b = balMap[a.id] ? balMap[a.id].balance : 0;
        totalAll += b;
        if (groupTotals[a.group] !== undefined) groupTotals[a.group] += b;
    });

    let groupSectionsHtml = ['bank', 'ewallet', 'investasi', 'cash'].map(function(gKey) {
        let gMeta = window.MB_ACCOUNT_GROUPS[gKey];
        let accs = window.MB_STATE.accounts.filter(function(a) { return a && a.group === gKey; });
        if (accs.length === 0) return '';
        let isHide = Boolean(window._mbUiState.hideBalance);
        let cards = accs.map(function(a) {
            let bal = balMap[a.id] ? balMap[a.id].balance : 0;
            let safeId = window.pgEsc(a.id).replace(/'/g, "\\'");
            let balCol = isHide ? '#334155' : (bal < 0 ? '#dc2626' : '#0f766e');
            return '<div class="mb-wallet-card" style="border-top-color:' + window.pgEsc(a.color || '#0284c7') + ';">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                    '<span style="font-size:12.5px;font-weight:800;color:#0f172a;">' + (a.icon || '💳') + ' ' + window.pgEsc(a.name) + '</span>' +
                '</div>' +
                '<div style="font-size:16px;font-weight:900;color:' + balCol + ';margin-top:6px;">' + window.mbTampilRp(bal) + '</div>' +
                '<div style="margin-top:7px;display:flex;gap:5px;flex-wrap:wrap;">' +
                    '<button type="button" class="pg-chip-btn" onclick="window._mbUiState.ledger.accountFilter=\'' + safeId + '\'; window.pgPindahMenu(\'mb_bukubesar\');">📖 Mutasi</button>' +
                    '<button type="button" class="pg-chip-btn is-teal" onclick="window._mbUiState.exp.accountId=\'' + safeId + '\'; window.pgPindahMenu(\'mb_pengeluaran\');">💸 Pakai</button>' +
                '</div>' +
            '</div>';
        }).join('');

        return '<div style="margin-bottom:12px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
                '<span style="font-size:11.5px;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:0.4px;">' + gMeta.ico + ' ' + gMeta.label + '</span>' +
                '<span class="pg-pill blue">' + window.mbTampilRp(groupTotals[gKey]) + '</span>' +
            '</div>' +
            '<div class="mb-wallet-grid">' + cards + '</div>' +
        '</div>';
    }).join('');

    let expBreakHtml = sum.expByCat.length > 0
        ? sum.expByCat.slice(0, 7).map(function(c) {
            let pct = Math.min(100, Math.round((c.total / Math.max(1, sum.totalExpense)) * 100));
            return '<div style="margin-bottom:9px;">' +
                '<div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;color:#0f172a;">' +
                    '<span>' + window.pgEsc(c.name) + (c.isFood ? ' 🍽️' : '') + '</span>' +
                    '<span>' + window.mbFormatRp(c.total) + ' (' + pct + '%)</span>' +
                '</div>' +
                '<div class="pg-prog-track"><div class="pg-prog-fill" style="width:' + pct + '%;background:' + (c.isFood ? '#0d9488' : '#3b82f6') + ';"></div></div>' +
            '</div>';
        }).join('')
        : '<div style="font-size:11.5px;color:#94a3b8;text-align:center;padding:18px;">Belum ada pengeluaran bulan ini.</div>';

    let recentTx = window.mbUrutkanTxKronologis(window.MB_STATE.transactions).filter(function(t) {
        return t && String(t.date || '').slice(0, 7) === ym;
    }).reverse().slice(0, 8);

    let recentHtml = recentTx.length > 0
        ? recentTx.map(function(tx) {
            let ico = tx.type === 'income' ? '💰' : (tx.type === 'transfer' ? '🔄' : '💸');
            let amtCls = tx.type === 'income' ? 'teal' : (tx.type === 'transfer' ? 'blue' : 'red');
            let sign = tx.type === 'income' ? '+' : (tx.type === 'expense' ? '-' : '');
            let subInfo = tx.type === 'transfer'
                ? ((tx.fromAccountName || '-') + ' ➔ ' + (tx.toAccountName || '-') + (tx.adminFee > 0 ? (' • Admin ' + window.mbFormatRp(tx.adminFee)) : ''))
                : ((tx.accountName || '-') + ' • ' + (tx.categoryName || '') + (tx.subCategory ? (' › ' + tx.subCategory) : ''));

            return '<div class="pg-meal-row" style="border:1px solid #e2e8f0;border-radius:10px;margin-bottom:7px;">' +
                '<div style="min-width:0;">' +
                    '<div style="font-size:12.5px;font-weight:800;color:#0f172a;">' + ico + ' ' + window.pgEsc(tx.desc) + '</div>' +
                    '<div style="font-size:10.5px;color:#64748b;margin-top:2px;">' + window.pgFormatTglID(tx.date, true) + (tx.time ? (' • ' + tx.time) : '') + ' • ' + window.pgEsc(subInfo) + '</div>' +
                '</div>' +
                '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;">' +
                    window.mbBangunTombolDimakanHtml(tx) +
                    '<span class="pg-pill ' + amtCls + '">' + sign + window.mbFormatRp(tx.amount) + '</span>' +
                '</div>' +
            '</div>';
        }).join('')
        : '<div style="padding:20px;text-align:center;color:#94a3b8;font-size:12px;">Belum ada transaksi bulan ini. Mulai atur saldo awal di <b>⚙️ Akun &amp; Kategori</b> atau langsung catat transaksi.</div>';

    stage.innerHTML =
        window.mbBangunBarPeriodeHtml() +

        '<div class="mb-hero-banner">' +
            '<div>' +
                '<div style="font-size:11px;font-weight:700;color:#93c5fd;text-transform:uppercase;letter-spacing:0.6px;">Total Saldo Semua Platform (s.d. ' + window.pgFormatTglID(endISO, true) + ')</div>' +
                '<div class="mb-hero-bal-row">' +
                    '<span class="mb-hero-bal-val">' + window.mbTampilRp(totalAll, true) + '</span>' +
                    '<button type="button" class="mb-eye-toggle-btn" onclick="window.mbToggleSaldo()" title="' + (window._mbUiState.hideBalance ? 'Tampilkan Saldo' : 'Sembunyikan Saldo') + '">' + window.mbIkonMataSvg(window._mbUiState.hideBalance) + '</button>' +
                '</div>' +
                '<div style="font-size:11.5px;color:#cbd5e1;margin-top:4px;">Bank <b>' + window.mbTampilRp(groupTotals.bank) + '</b> • E-Wallet <b>' + window.mbTampilRp(groupTotals.ewallet) + '</b> • Investasi <b>' + window.mbTampilRp(groupTotals.investasi) + '</b> • Cash <b>' + window.mbTampilRp(groupTotals.cash) + '</b></div>' +
            '</div>' +
            '<div style="display:flex;gap:7px;flex-wrap:wrap;">' +
                '<button type="button" class="pg-btn is-primary" style="background:#ef4444;border-color:#fca5a5;" onclick="window.pgPindahMenu(\'mb_pengeluaran\')">💸 + Pengeluaran</button>' +
                '<button type="button" class="pg-btn is-primary" style="background:#10b981;border-color:#6ee7b7;" onclick="window.pgPindahMenu(\'mb_pemasukan\')">💰 + Pemasukan</button>' +
                '<button type="button" class="pg-btn" onclick="window.pgPindahMenu(\'mb_transfer\')">🔄 Transfer</button>' +
            '</div>' +
        '</div>' +

        '<div class="pg-kpi-grid">' +
            '<div class="pg-kpi-box is-teal"><div class="pg-kpi-lbl">💰 Pemasukan Bulan Ini</div><div class="pg-kpi-val" style="font-size:17px;color:#047857;">' + window.mbTampilRp(sum.totalIncome) + '</div><div class="pg-kpi-sub">Total dana masuk</div></div>' +
            '<div class="pg-kpi-box is-red"><div class="pg-kpi-lbl">💸 Pengeluaran Bulan Ini</div><div class="pg-kpi-val" style="font-size:17px;color:#b91c1c;">' + window.mbTampilRp(sum.totalExpense) + '</div><div class="pg-kpi-sub">' + (sum.totalAdminFee > 0 ? ('Termasuk admin ' + window.mbTampilRp(sum.totalAdminFee)) : 'Semua kategori belanja') + '</div></div>' +
            '<div class="pg-kpi-box"><div class="pg-kpi-lbl">📈 Aset Investasi</div><div class="pg-kpi-val" style="font-size:17px;color:#4f46e5;">' + window.mbTampilRp(groupTotals.investasi) + '</div><div class="pg-kpi-sub">Bibit &amp; Nanovest</div></div>' +
            '<div class="pg-kpi-box is-amber"><div class="pg-kpi-lbl">💵 Likuid (Bank+App+Cash)</div><div class="pg-kpi-val" style="font-size:17px;">' + window.mbTampilRp(groupTotals.bank + groupTotals.ewallet + groupTotals.cash) + '</div><div class="pg-kpi-sub">Siap pakai harian</div></div>' +
        '</div>' +

        '<section class="pg-card">' +
            '<div class="pg-card-head">' +
                '<div class="pg-card-title">👛 Saldo Per Platform (' + window.MB_STATE.accounts.length + ' Akun)</div>' +
                '<button type="button" class="pg-btn" onclick="window.pgPindahMenu(\'mb_kelola\')">⚙️ Atur Saldo Awal / Tambah Akun</button>' +
            '</div>' +
            groupSectionsHtml +
        '</section>' +

        '<div class="pg-split-2">' +
            '<section class="pg-card">' +
                '<div class="pg-card-head"><div class="pg-card-title">🧾 Aktivitas Terbaru</div><button type="button" class="pg-btn is-primary" onclick="window.pgPindahMenu(\'mb_bukubesar\')">📖 Buka Buku Besar</button></div>' +
                recentHtml +
            '</section>' +
            '<section class="pg-card">' +
                '<div class="pg-card-head"><div class="pg-card-title">📊 Pengeluaran Per Kategori</div><button type="button" class="pg-btn" onclick="window.pgPindahMenu(\'mb_pengeluaran\')">💸 Detail</button></div>' +
                expBreakHtml +
            '</section>' +
        '</div>';
};

/* =========================================================================
   MENU 2: RUANG PENGELUARAN (KATEGORI, SUB-KATEGORI OPSIONAL, & SYNC MY FOOD)
   ========================================================================= */
window.mbBangunTabelPengeluaranHtml = function() {
    let ym = window.MB_STATE.selectedMonth || window.pgTodayISO().slice(0, 7);
    let st = window._mbUiState.exp;
    let q = String(st.search || '').trim().toLowerCase();

    let list = window.mbUrutkanTxKronologis(window.MB_STATE.transactions).filter(function(t) {
        if (!t || t.type !== 'expense') return false;
        if (String(t.date || '').slice(0, 7) !== ym) return false;
        if (st.filterCat && st.filterCat !== 'ALL' && t.categoryId !== st.filterCat) return false;
        if (st.filterAcc && st.filterAcc !== 'ALL' && t.accountId !== st.filterAcc) return false;
        if (q) {
            let hay = (t.desc || '') + ' ' + (t.categoryName || '') + ' ' + (t.subCategory || '') + ' ' + (t.accountName || '');
            if (hay.toLowerCase().indexOf(q) === -1) return false;
        }
        return true;
    }).reverse();

    if (list.length === 0) {
        return '<div style="padding:24px;text-align:center;color:#94a3b8;font-size:12px;">Belum ada catatan pengeluaran yang sesuai filter pada periode ini.</div>';
    }

    let tot = 0;
    let rows = list.map(function(tx) {
        tot += (Number(tx.amount) || 0);
        let safeId = window.pgEsc(tx.id).replace(/'/g, "\\'");
        let catObj = window.mbGetCategory('expense', tx.categoryId);
        let subBadge = tx.subCategory ? ' <span class="pg-time-badge">' + window.pgEsc(tx.subCategory) + '</span>' : '';

        return '<tr>' +
            '<td style="white-space:nowrap;">' + window.pgFormatTglID(tx.date, true) + '<div style="font-size:10px;color:#64748b;">🕒 ' + window.pgEsc(tx.time || '-') + '</div></td>' +
            '<td><span class="pg-pill blue">' + window.pgEsc(tx.accountName || '-') + '</span></td>' +
            '<td><b>' + (catObj ? (catObj.ico + ' ') : '') + window.pgEsc(tx.categoryName || '-') + '</b>' + subBadge + '</td>' +
            '<td>' + window.pgEsc(tx.desc) + '</td>' +
            '<td class="r" style="font-weight:800;color:#b91c1c;">-' + window.mbFormatRp(tx.amount) + '</td>' +
            '<td style="text-align:right;white-space:nowrap;">' +
                window.mbBangunTombolDimakanHtml(tx) +
                ' <button type="button" onclick="window.mbKonfirmasiHapusTx(\'' + safeId + '\')" style="border:none;background:none;color:#94a3b8;cursor:pointer;font-size:13px;" title="Hapus">🗑️</button>' +
            '</td>' +
        '</tr>';
    }).join('');

    return '<div class="mb-tbl-wrap"><table class="mb-tbl">' +
        '<thead><tr><th>Tanggal</th><th>Dari Akun</th><th>Kategori &amp; Sub</th><th>Keterangan</th><th class="r">Nominal</th><th style="text-align:right;">Aksi</th></tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
        '<tfoot><tr><td colspan="4">Total Pengeluaran Ditampilkan (' + list.length + ' Transaksi)</td><td class="r" style="color:#b91c1c;">-' + window.mbFormatRp(tot) + '</td><td></td></tr></tfoot>' +
    '</table></div>';
};

window.mbRenderPengeluaran = function(stage) {
    let st = window._mbUiState.exp;
    let today = window.pgTodayISO();
    let nowTime = window.pgJamSekarangHHMM();
    if (!window.mbGetAccount(st.accountId) && window.MB_STATE.accounts[0]) st.accountId = window.MB_STATE.accounts[0].id;
    if (!window.mbGetCategory('expense', st.categoryId) && window.MB_STATE.categories.expense[0]) st.categoryId = window.MB_STATE.categories.expense[0].id;

    let selCat = window.mbGetCategory('expense', st.categoryId);

    stage.innerHTML =
        window.mbBangunBarPeriodeHtml() +

        '<section class="pg-card" style="border-top:3px solid #ef4444;">' +
            '<div class="pg-card-head">' +
                '<div class="pg-card-title">💸 Catat Pengeluaran Baru</div>' +
                (selCat && selCat.isFood ? '<span class="pg-pill teal">🍽️ Kategori Makanan — Tombol Dimakan aktif otomatis</span>' : '<span class="pg-pill amber">Saldo akun asal otomatis terpotong</span>') +
            '</div>' +

            '<div class="pg-grid-3" style="margin-bottom:9px;">' +
                '<div><label class="pg-lbl">Tanggal</label><input type="date" id="mb-exp-date" class="pg-inp" value="' + window.pgEsc(st.date || today) + '" onchange="window._mbUiState.exp.date=this.value"></div>' +
                '<div><label class="pg-lbl">Jam</label><input type="time" id="mb-exp-time" class="pg-inp" value="' + window.pgEsc(st.time || nowTime) + '" onchange="window._mbUiState.exp.time=this.value"></div>' +
                '<div><label class="pg-lbl">Nominal Pengeluaran (Rp)</label><input type="number" id="mb-exp-amt" class="pg-inp" min="0" step="500" placeholder="Mis: 22000" value="' + window.pgEsc(st.amount) + '" oninput="window._mbUiState.exp.amount=this.value"></div>' +
            '</div>' +

            '<div class="pg-grid-3" style="margin-bottom:9px;">' +
                '<div><label class="pg-lbl">Dari Akun / Platform</label><select id="mb-exp-acc" class="pg-sel" onchange="window._mbUiState.exp.accountId=this.value">' + window.mbBangunOpsiAkunHtml(st.accountId, false) + '</select></div>' +
                '<div><label class="pg-lbl">Kategori Pengeluaran</label><select id="mb-exp-cat" class="pg-sel" onchange="window._mbUiState.exp.categoryId=this.value; window._mbUiState.exp.subChoice=\'\'; window._mbUiState.exp.subCustom=\'\'; window.pgRenderActiveView();">' + window.mbBangunOpsiKategoriHtml('expense', st.categoryId, false) + '</select></div>' +
                '<div>' +
                    '<label class="pg-lbl">Sub-Kategori (Opsional)</label>' +
                    '<select id="mb-exp-sub" class="pg-sel" onchange="window._mbUiState.exp.subChoice=this.value; window.pgRenderActiveView();">' + window.mbBangunOpsiSubKategoriHtml('expense', st.categoryId, st.subChoice) + '</select>' +
                    (st.subChoice === '__NEW__' ? '<input type="text" id="mb-exp-subnew" class="pg-inp" style="margin-top:5px;" placeholder="Ketik nama sub-kategori baru..." value="' + window.pgEsc(st.subCustom) + '" oninput="window._mbUiState.exp.subCustom=this.value">' : '') +
                '</div>' +
            '</div>' +

            '<div style="display:grid;grid-template-columns:1fr auto;gap:8px;align-items:end;">' +
                '<div><label class="pg-lbl">Keterangan / Nama Item</label><input type="text" id="mb-exp-desc" class="pg-inp" placeholder="Mis: Ayam geprek + es teh, Pertalite 30rb, Kopi susu..." value="' + window.pgEsc(st.desc) + '" oninput="window._mbUiState.exp.desc=this.value" onkeydown="if(event.key===\'Enter\') window.mbSubmitPengeluaran()"></div>' +
                '<button type="button" class="pg-btn is-primary" style="background:#dc2626;border-color:#dc2626;padding:8px 16px;" onclick="window.mbSubmitPengeluaran()">💾 Simpan Pengeluaran</button>' +
            '</div>' +
        '</section>' +

        '<section class="pg-card">' +
            '<div class="pg-card-head">' +
                '<div class="pg-card-title">📋 Riwayat Pengeluaran</div>' +
                '<button type="button" class="pg-btn is-blue" onclick="window.mbExportCsvTipe(\'expense\')">📥 Export CSV</button>' +
            '</div>' +
            '<div class="pg-grid-3" style="margin-bottom:10px;">' +
                '<input type="text" class="pg-inp" placeholder="🔍 Cari keterangan / sub-kategori..." value="' + window.pgEsc(st.search) + '" oninput="window._mbUiState.exp.search=this.value; window.mbRefreshTabelPengeluaran();">' +
                '<select class="pg-sel" onchange="window._mbUiState.exp.filterCat=this.value; window.mbRefreshTabelPengeluaran();">' + window.mbBangunOpsiKategoriHtml('expense', st.filterCat, true) + '</select>' +
                '<select class="pg-sel" onchange="window._mbUiState.exp.filterAcc=this.value; window.mbRefreshTabelPengeluaran();">' + window.mbBangunOpsiAkunHtml(st.filterAcc, true) + '</select>' +
            '</div>' +
            '<div id="mb-exp-tbl-host">' + window.mbBangunTabelPengeluaranHtml() + '</div>' +
        '</section>';
};

window.mbRefreshTabelPengeluaran = function() {
    let el = document.getElementById('mb-exp-tbl-host');
    if (el) el.innerHTML = window.mbBangunTabelPengeluaranHtml();
};

window.mbSubmitPengeluaran = function() {
    let st = window._mbUiState.exp;
    let subFinal = (st.subChoice === '__NEW__')
        ? String((document.getElementById('mb-exp-subnew') || {}).value || st.subCustom || '').trim()
        : String((document.getElementById('mb-exp-sub') || {}).value || st.subChoice || '').trim();

    let res = window.mbTambahPengeluaran({
        date: (document.getElementById('mb-exp-date') || {}).value || window.pgTodayISO(),
        time: (document.getElementById('mb-exp-time') || {}).value || window.pgJamSekarangHHMM(),
        accountId: (document.getElementById('mb-exp-acc') || {}).value || st.accountId,
        categoryId: (document.getElementById('mb-exp-cat') || {}).value || st.categoryId,
        subCategory: subFinal,
        amount: (document.getElementById('mb-exp-amt') || {}).value,
        desc: (document.getElementById('mb-exp-desc') || {}).value
    });
    if (!res.ok) return alert('⚠️ ' + res.err);

    st.amount = '';
    st.desc = '';
    st.time = '';
    if (st.subChoice === '__NEW__') { st.subChoice = subFinal; st.subCustom = ''; }
    window.MB_STATE.selectedMonth = res.tx.date.slice(0, 7);
    window.pgRenderActiveView();
};

/* =========================================================================
   MENU 3: RUANG PEMASUKAN (TERPISAH DARI PENGELUARAN)
   ========================================================================= */
window.mbBangunTabelPemasukanHtml = function() {
    let ym = window.MB_STATE.selectedMonth || window.pgTodayISO().slice(0, 7);
    let q = String(window._mbUiState.inc.search || '').trim().toLowerCase();

    let list = window.mbUrutkanTxKronologis(window.MB_STATE.transactions).filter(function(t) {
        if (!t || t.type !== 'income') return false;
        if (String(t.date || '').slice(0, 7) !== ym) return false;
        if (q) {
            let hay = (t.desc || '') + ' ' + (t.categoryName || '') + ' ' + (t.subCategory || '') + ' ' + (t.accountName || '');
            if (hay.toLowerCase().indexOf(q) === -1) return false;
        }
        return true;
    }).reverse();

    if (list.length === 0) {
        return '<div style="padding:24px;text-align:center;color:#94a3b8;font-size:12px;">Belum ada catatan pemasukan pada periode ini.</div>';
    }

    let tot = 0;
    let rows = list.map(function(tx) {
        tot += (Number(tx.amount) || 0);
        let safeId = window.pgEsc(tx.id).replace(/'/g, "\\'");
        let catObj = window.mbGetCategory('income', tx.categoryId);
        let subBadge = tx.subCategory ? ' <span class="pg-time-badge">' + window.pgEsc(tx.subCategory) + '</span>' : '';
        return '<tr>' +
            '<td style="white-space:nowrap;">' + window.pgFormatTglID(tx.date, true) + '<div style="font-size:10px;color:#64748b;">🕒 ' + window.pgEsc(tx.time || '-') + '</div></td>' +
            '<td><span class="pg-pill teal">' + window.pgEsc(tx.accountName || '-') + '</span></td>' +
            '<td><b>' + (catObj ? (catObj.ico + ' ') : '') + window.pgEsc(tx.categoryName || '-') + '</b>' + subBadge + '</td>' +
            '<td>' + window.pgEsc(tx.desc) + '</td>' +
            '<td class="r" style="font-weight:800;color:#047857;">+' + window.mbFormatRp(tx.amount) + '</td>' +
            '<td style="text-align:right;"><button type="button" onclick="window.mbKonfirmasiHapusTx(\'' + safeId + '\')" style="border:none;background:none;color:#94a3b8;cursor:pointer;font-size:13px;" title="Hapus">🗑️</button></td>' +
        '</tr>';
    }).join('');

    return '<div class="mb-tbl-wrap"><table class="mb-tbl">' +
        '<thead><tr><th>Tanggal</th><th>Masuk ke Akun</th><th>Kategori &amp; Sub</th><th>Keterangan</th><th class="r">Nominal</th><th style="width:45px;"></th></tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
        '<tfoot><tr><td colspan="4">Total Pemasukan (' + list.length + ' Transaksi)</td><td class="r" style="color:#047857;">+' + window.mbFormatRp(tot) + '</td><td></td></tr></tfoot>' +
    '</table></div>';
};

window.mbRenderPemasukan = function(stage) {
    let st = window._mbUiState.inc;
    let today = window.pgTodayISO();
    let nowTime = window.pgJamSekarangHHMM();
    if (!window.mbGetAccount(st.accountId) && window.MB_STATE.accounts[0]) st.accountId = window.MB_STATE.accounts[0].id;
    if (!window.mbGetCategory('income', st.categoryId) && window.MB_STATE.categories.income[0]) st.categoryId = window.MB_STATE.categories.income[0].id;

    stage.innerHTML =
        window.mbBangunBarPeriodeHtml() +

        '<section class="pg-card" style="border-top:3px solid #10b981;">' +
            '<div class="pg-card-head">' +
                '<div class="pg-card-title">💰 Catat Pemasukan Baru</div>' +
                '<span class="pg-pill teal">Saldo akun tujuan otomatis bertambah</span>' +
            '</div>' +

            '<div class="pg-grid-3" style="margin-bottom:9px;">' +
                '<div><label class="pg-lbl">Tanggal</label><input type="date" id="mb-inc-date" class="pg-inp" value="' + window.pgEsc(st.date || today) + '" onchange="window._mbUiState.inc.date=this.value"></div>' +
                '<div><label class="pg-lbl">Jam</label><input type="time" id="mb-inc-time" class="pg-inp" value="' + window.pgEsc(st.time || nowTime) + '" onchange="window._mbUiState.inc.time=this.value"></div>' +
                '<div><label class="pg-lbl">Nominal Pemasukan (Rp)</label><input type="number" id="mb-inc-amt" class="pg-inp" min="0" step="1000" placeholder="Mis: 5000000" value="' + window.pgEsc(st.amount) + '" oninput="window._mbUiState.inc.amount=this.value"></div>' +
            '</div>' +

            '<div class="pg-grid-3" style="margin-bottom:9px;">' +
                '<div><label class="pg-lbl">Masuk ke Akun / Platform</label><select id="mb-inc-acc" class="pg-sel" onchange="window._mbUiState.inc.accountId=this.value">' + window.mbBangunOpsiAkunHtml(st.accountId, false) + '</select></div>' +
                '<div><label class="pg-lbl">Kategori Pemasukan</label><select id="mb-inc-cat" class="pg-sel" onchange="window._mbUiState.inc.categoryId=this.value; window._mbUiState.inc.subChoice=\'\'; window._mbUiState.inc.subCustom=\'\'; window.pgRenderActiveView();">' + window.mbBangunOpsiKategoriHtml('income', st.categoryId, false) + '</select></div>' +
                '<div>' +
                    '<label class="pg-lbl">Sub-Kategori (Opsional)</label>' +
                    '<select id="mb-inc-sub" class="pg-sel" onchange="window._mbUiState.inc.subChoice=this.value; window.pgRenderActiveView();">' + window.mbBangunOpsiSubKategoriHtml('income', st.categoryId, st.subChoice) + '</select>' +
                    (st.subChoice === '__NEW__' ? '<input type="text" id="mb-inc-subnew" class="pg-inp" style="margin-top:5px;" placeholder="Ketik sub-kategori baru..." value="' + window.pgEsc(st.subCustom) + '" oninput="window._mbUiState.inc.subCustom=this.value">' : '') +
                '</div>' +
            '</div>' +

            '<div style="display:grid;grid-template-columns:1fr auto;gap:8px;align-items:end;">' +
                '<div><label class="pg-lbl">Keterangan Pemasukan</label><input type="text" id="mb-inc-desc" class="pg-inp" placeholder="Mis: Gaji bulan ini, Honor les privat, Dividen Nanovest..." value="' + window.pgEsc(st.desc) + '" oninput="window._mbUiState.inc.desc=this.value" onkeydown="if(event.key===\'Enter\') window.mbSubmitPemasukan()"></div>' +
                '<button type="button" class="pg-btn is-primary" style="padding:8px 16px;" onclick="window.mbSubmitPemasukan()">💾 Simpan Pemasukan</button>' +
            '</div>' +
        '</section>' +

        '<section class="pg-card">' +
            '<div class="pg-card-head">' +
                '<div class="pg-card-title">📋 Riwayat Pemasukan</div>' +
                '<button type="button" class="pg-btn is-blue" onclick="window.mbExportCsvTipe(\'income\')">📥 Export CSV</button>' +
            '</div>' +
            '<input type="text" class="pg-inp" style="margin-bottom:10px;" placeholder="🔍 Cari keterangan / kategori / akun..." value="' + window.pgEsc(st.search) + '" oninput="window._mbUiState.inc.search=this.value; window.mbRefreshTabelPemasukan();">' +
            '<div id="mb-inc-tbl-host">' + window.mbBangunTabelPemasukanHtml() + '</div>' +
        '</section>';
};

window.mbRefreshTabelPemasukan = function() {
    let el = document.getElementById('mb-inc-tbl-host');
    if (el) el.innerHTML = window.mbBangunTabelPemasukanHtml();
};

window.mbSubmitPemasukan = function() {
    let st = window._mbUiState.inc;
    let subFinal = (st.subChoice === '__NEW__')
        ? String((document.getElementById('mb-inc-subnew') || {}).value || st.subCustom || '').trim()
        : String((document.getElementById('mb-inc-sub') || {}).value || st.subChoice || '').trim();

    let res = window.mbTambahPemasukan({
        date: (document.getElementById('mb-inc-date') || {}).value || window.pgTodayISO(),
        time: (document.getElementById('mb-inc-time') || {}).value || window.pgJamSekarangHHMM(),
        accountId: (document.getElementById('mb-inc-acc') || {}).value || st.accountId,
        categoryId: (document.getElementById('mb-inc-cat') || {}).value || st.categoryId,
        subCategory: subFinal,
        amount: (document.getElementById('mb-inc-amt') || {}).value,
        desc: (document.getElementById('mb-inc-desc') || {}).value
    });
    if (!res.ok) return alert('⚠️ ' + res.err);

    st.amount = '';
    st.desc = '';
    st.time = '';
    if (st.subChoice === '__NEW__') { st.subChoice = subFinal; st.subCustom = ''; }
    window.MB_STATE.selectedMonth = res.tx.date.slice(0, 7);
    window.pgRenderActiveView();
};

/* =========================================================================
   MENU 4: TRANSFER ANTAR PLATFORM (SINKRON OTOMATIS DUA AKUN)
   ========================================================================= */
window.mbRenderTransfer = function(stage) {
    let ym = window.MB_STATE.selectedMonth || window.pgTodayISO().slice(0, 7);
    let st = window._mbUiState.trf;
    let today = window.pgTodayISO();
    let nowTime = window.pgJamSekarangHHMM();
    if (!window.mbGetAccount(st.fromAccountId) && window.MB_STATE.accounts[0]) st.fromAccountId = window.MB_STATE.accounts[0].id;
    if (!window.mbGetAccount(st.toAccountId) && window.MB_STATE.accounts[1]) st.toAccountId = window.MB_STATE.accounts[1].id;

    let fromAcc = window.mbGetAccount(st.fromAccountId);
    let toAcc = window.mbGetAccount(st.toAccountId);
    let amt = Math.round(Number(st.amount) || 0);
    let fee = Math.round(Math.max(0, Number(st.adminFee) || 0));

    let list = window.mbUrutkanTxKronologis(window.MB_STATE.transactions).filter(function(t) {
        return t && t.type === 'transfer' && String(t.date || '').slice(0, 7) === ym;
    }).reverse();

    let totTrf = 0, totFee = 0;
    let rowsHtml = list.length > 0
        ? list.map(function(tx) {
            totTrf += (Number(tx.amount) || 0);
            totFee += (Number(tx.adminFee) || 0);
            let safeId = window.pgEsc(tx.id).replace(/'/g, "\\'");
            return '<tr>' +
                '<td style="white-space:nowrap;">' + window.pgFormatTglID(tx.date, true) + '<div style="font-size:10px;color:#64748b;">🕒 ' + window.pgEsc(tx.time || '-') + '</div></td>' +
                '<td><span class="pg-pill red">' + window.pgEsc(tx.fromAccountName || '-') + '</span> ➔ <span class="pg-pill teal">' + window.pgEsc(tx.toAccountName || '-') + '</span></td>' +
                '<td>' + window.pgEsc(tx.desc) + '</td>' +
                '<td class="r" style="font-weight:800;color:#0284c7;">' + window.mbFormatRp(tx.amount) + '</td>' +
                '<td class="r" style="color:#b45309;">' + (tx.adminFee > 0 ? window.mbFormatRp(tx.adminFee) : 'Gratis') + '</td>' +
                '<td style="text-align:right;"><button type="button" onclick="window.mbKonfirmasiHapusTx(\'' + safeId + '\')" style="border:none;background:none;color:#94a3b8;cursor:pointer;font-size:13px;" title="Hapus">🗑️</button></td>' +
            '</tr>';
        }).join('')
        : '<tr><td colspan="6" style="text-align:center;color:#94a3b8;padding:22px;">Belum ada transfer antar platform pada periode ini.</td></tr>';

    stage.innerHTML =
        window.mbBangunBarPeriodeHtml() +

        '<section class="pg-card" style="border-top:3px solid #0284c7;">' +
            '<div class="pg-card-head">' +
                '<div class="pg-card-title">🔄 Transfer / Top Up / Tarik Tunai Antar Platform</div>' +
                '<span class="pg-pill blue">Tidak dihitung sebagai pengeluaran ganda</span>' +
            '</div>' +

            '<div class="pg-grid-3" style="margin-bottom:9px;">' +
                '<div><label class="pg-lbl">Tanggal</label><input type="date" id="mb-trf-date" class="pg-inp" value="' + window.pgEsc(st.date || today) + '" onchange="window._mbUiState.trf.date=this.value"></div>' +
                '<div><label class="pg-lbl">Jam</label><input type="time" id="mb-trf-time" class="pg-inp" value="' + window.pgEsc(st.time || nowTime) + '" onchange="window._mbUiState.trf.time=this.value"></div>' +
                '<div><label class="pg-lbl">Nominal Transfer (Rp)</label><input type="number" id="mb-trf-amt" class="pg-inp" min="0" step="1000" placeholder="Mis: 500000" value="' + window.pgEsc(st.amount) + '" oninput="window._mbUiState.trf.amount=this.value; window.mbUpdatePreviewTransfer();"></div>' +
            '</div>' +

            '<div class="pg-grid-3" style="margin-bottom:9px;">' +
                '<div><label class="pg-lbl">Dari Akun (Saldo Berkurang)</label><select id="mb-trf-from" class="pg-sel" onchange="window._mbUiState.trf.fromAccountId=this.value; window.mbUpdatePreviewTransfer();">' + window.mbBangunOpsiAkunHtml(st.fromAccountId, false) + '</select></div>' +
                '<div><label class="pg-lbl">Ke Akun (Saldo Bertambah)</label><select id="mb-trf-to" class="pg-sel" onchange="window._mbUiState.trf.toAccountId=this.value; window.mbUpdatePreviewTransfer();">' + window.mbBangunOpsiAkunHtml(st.toAccountId, false) + '</select></div>' +
                '<div><label class="pg-lbl">Biaya Admin (Opsional, Rp)</label><input type="number" id="mb-trf-fee" class="pg-inp" min="0" step="500" placeholder="0" value="' + window.pgEsc(st.adminFee) + '" oninput="window._mbUiState.trf.adminFee=this.value; window.mbUpdatePreviewTransfer();"></div>' +
            '</div>' +

            '<div style="display:grid;grid-template-columns:1fr auto;gap:8px;align-items:end;margin-bottom:9px;">' +
                '<div><label class="pg-lbl">Catatan Transfer</label><input type="text" id="mb-trf-desc" class="pg-inp" placeholder="Mis: Top up GoPay via Flip, Nabung Bibit, Tarik tunai ATM BCA..." value="' + window.pgEsc(st.desc) + '" oninput="window._mbUiState.trf.desc=this.value" onkeydown="if(event.key===\'Enter\') window.mbSubmitTransfer()"></div>' +
                '<button type="button" class="pg-btn is-blue" style="padding:8px 16px;" onclick="window.mbSubmitTransfer()">🔄 Proses Transfer</button>' +
            '</div>' +

            '<div id="mb-trf-preview" style="background:#f0f9ff;border:1px dashed #7dd3fc;border-radius:10px;padding:8px 11px;font-size:11.5px;color:#0c4a6e;">' +
                '<b>Sinkronisasi Saldo:</b> ' +
                '<span style="color:#b91c1c;font-weight:800;">' + window.pgEsc(fromAcc ? fromAcc.name : '-') + ' −' + window.mbFormatRp(amt + fee) + '</span>' +
                ' &nbsp;➔&nbsp; ' +
                '<span style="color:#047857;font-weight:800;">' + window.pgEsc(toAcc ? toAcc.name : '-') + ' +' + window.mbFormatRp(amt) + '</span>' +
                (fee > 0 ? (' &nbsp;(Biaya admin <b>' + window.mbFormatRp(fee) + '</b> otomatis tercatat sebagai beban admin)') : '') +
            '</div>' +
        '</section>' +

        '<section class="pg-card">' +
            '<div class="pg-card-head"><div class="pg-card-title">📋 Riwayat Transfer Antar Platform (' + list.length + ')</div></div>' +
            '<div class="mb-tbl-wrap"><table class="mb-tbl">' +
                '<thead><tr><th>Tanggal</th><th>Alur Platform</th><th>Catatan</th><th class="r">Nominal</th><th class="r">Admin</th><th style="width:45px;"></th></tr></thead>' +
                '<tbody>' + rowsHtml + '</tbody>' +
                '<tfoot><tr><td colspan="3">Total Transfer Bulan Ini</td><td class="r">' + window.mbFormatRp(totTrf) + '</td><td class="r">' + window.mbFormatRp(totFee) + '</td><td></td></tr></tfoot>' +
            '</table></div>' +
        '</section>';
};

window.mbUpdatePreviewTransfer = function() {
    let st = window._mbUiState.trf;
    let fromAcc = window.mbGetAccount(st.fromAccountId);
    let toAcc = window.mbGetAccount(st.toAccountId);
    let amt = Math.round(Number(st.amount) || 0);
    let fee = Math.round(Math.max(0, Number(st.adminFee) || 0));
    let el = document.getElementById('mb-trf-preview');
    if (!el) return;
    el.innerHTML =
        '<b>Sinkronisasi Saldo:</b> ' +
        '<span style="color:#b91c1c;font-weight:800;">' + window.pgEsc(fromAcc ? fromAcc.name : '-') + ' −' + window.mbFormatRp(amt + fee) + '</span>' +
        ' &nbsp;➔&nbsp; ' +
        '<span style="color:#047857;font-weight:800;">' + window.pgEsc(toAcc ? toAcc.name : '-') + ' +' + window.mbFormatRp(amt) + '</span>' +
        (fee > 0 ? (' &nbsp;(Biaya admin <b>' + window.mbFormatRp(fee) + '</b> otomatis tercatat sebagai beban admin)') : '');
};

window.mbSubmitTransfer = function() {
    let st = window._mbUiState.trf;
    let res = window.mbTambahTransfer({
        date: (document.getElementById('mb-trf-date') || {}).value || window.pgTodayISO(),
        time: (document.getElementById('mb-trf-time') || {}).value || window.pgJamSekarangHHMM(),
        fromAccountId: (document.getElementById('mb-trf-from') || {}).value || st.fromAccountId,
        toAccountId: (document.getElementById('mb-trf-to') || {}).value || st.toAccountId,
        amount: (document.getElementById('mb-trf-amt') || {}).value,
        adminFee: (document.getElementById('mb-trf-fee') || {}).value,
        desc: (document.getElementById('mb-trf-desc') || {}).value
    });
    if (!res.ok) return alert('⚠️ ' + res.err);

    st.amount = '';
    st.adminFee = '0';
    st.desc = '';
    st.time = '';
    window.MB_STATE.selectedMonth = res.tx.date.slice(0, 7);
    window.pgRenderActiveView();
};

/* =========================================================================
   MENU 5: BUKU BESAR (DEBIT–KREDIT SEDERHANA • SINKRON OTOMATIS)
   ========================================================================= */
window.mbBangunTabelBukuBesarHtml = function() {
    let ym = window.MB_STATE.selectedMonth || window.pgTodayISO().slice(0, 7);
    let lg = window._mbUiState.ledger;
    let gl = window.mbBangunBukuBesarSederhana(ym, lg.accountFilter, lg.showTransfersInAll);
    let q = String(lg.search || '').trim().toLowerCase();

    let rowsFiltered = gl.rows.filter(function(r) {
        if (!q) return true;
        let hay = (r.desc || '') + ' ' + (r.kategoriLabel || '') + ' ' + (r.accountLabel || '') + ' ' + (r.date || '');
        return hay.toLowerCase().indexOf(q) !== -1;
    });

    let bodyHtml =
        '<tr style="background:#f8fafc;font-weight:800;">' +
            '<td>' + ym + '-01</td><td>—</td><td>Saldo Awal Periode</td><td>Saldo bawaan s.d. akhir bulan lalu</td>' +
            '<td class="r">—</td><td class="r">—</td><td class="r" style="color:#0f172a;">' + window.mbTampilRp(gl.openingBalance) + '</td><td></td>' +
        '</tr>' +
        (rowsFiltered.length > 0
            ? rowsFiltered.map(function(r) {
                let eatBtn = (r.txRef && r.type === 'expense') ? window.mbBangunTombolDimakanHtml(r.txRef) : '';
                return '<tr>' +
                    '<td style="white-space:nowrap;">' + window.pgFormatTglID(r.date, true) + '<div style="font-size:10px;color:#64748b;">🕒 ' + window.pgEsc(r.time || '-') + '</div></td>' +
                    '<td><span class="pg-pill ' + (r.type === 'income' ? 'teal' : (r.type === 'transfer' ? 'blue' : 'amber')) + '">' + window.pgEsc(r.accountLabel) + '</span></td>' +
                    '<td style="font-weight:700;">' + window.pgEsc(r.kategoriLabel) + '</td>' +
                    '<td>' + window.pgEsc(r.desc) + '</td>' +
                    '<td class="r" style="color:#047857;font-weight:800;">' + (r.debit > 0 ? window.mbFormatRp(r.debit) : '') + '</td>' +
                    '<td class="r" style="color:#b91c1c;font-weight:800;">' + (r.kredit > 0 ? window.mbFormatRp(r.kredit) : '') + '</td>' +
                    '<td class="r" style="font-weight:900;color:' + (window._mbUiState.hideBalance ? '#334155' : (r.saldo < 0 ? '#dc2626' : '#0f172a')) + ';">' + window.mbTampilRp(r.saldo) + '</td>' +
                    '<td style="text-align:right;white-space:nowrap;">' + eatBtn + '</td>' +
                '</tr>';
            }).join('')
            : '<tr><td colspan="8" style="text-align:center;color:#94a3b8;padding:20px;">Belum ada mutasi pada periode &amp; filter ini.</td></tr>');

    return '<div class="mb-tbl-wrap"><table class="mb-tbl">' +
        '<thead><tr>' +
            '<th>Tanggal</th><th>Akun</th><th>Kategori</th><th>Keterangan</th>' +
            '<th class="r">Debit (Masuk)</th><th class="r">Kredit (Keluar)</th><th class="r">Saldo</th><th style="width:90px;"></th>' +
        '</tr></thead>' +
        '<tbody>' + bodyHtml + '</tbody>' +
        '<tfoot><tr>' +
            '<td colspan="4">TOTAL MUTASI &amp; SALDO AKHIR (' + window.pgEsc(window.mbNamaBulanID(ym)) + ')</td>' +
            '<td class="r" style="color:#047857;">' + window.mbFormatRp(gl.totalDebit) + '</td>' +
            '<td class="r" style="color:#b91c1c;">' + window.mbFormatRp(gl.totalKredit) + '</td>' +
            '<td class="r">' + window.mbTampilRp(gl.closingBalance) + '</td>' +
            '<td></td>' +
        '</tr></tfoot>' +
    '</table></div>';
};

window.mbRenderBukuBesar = function(stage) {
    let ym = window.MB_STATE.selectedMonth || window.pgTodayISO().slice(0, 7);
    let lg = window._mbUiState.ledger;
    let gl = window.mbBangunBukuBesarSederhana(ym, lg.accountFilter, lg.showTransfersInAll);

    stage.innerHTML =
        window.mbBangunBarPeriodeHtml() +

        '<div class="pg-kpi-grid">' +
            '<div class="pg-kpi-box"><div class="pg-kpi-lbl">🏁 Saldo Awal Bulan</div><div class="pg-kpi-val" style="font-size:17px;">' + window.mbTampilRp(gl.openingBalance) + '</div><div class="pg-kpi-sub">Posisi awal periode</div></div>' +
            '<div class="pg-kpi-box is-teal"><div class="pg-kpi-lbl">⬇️ Total Debit (Masuk)</div><div class="pg-kpi-val" style="font-size:17px;color:#047857;">' + window.mbTampilRp(gl.totalDebit) + '</div><div class="pg-kpi-sub">Pemasukan / transfer masuk</div></div>' +
            '<div class="pg-kpi-box is-red"><div class="pg-kpi-lbl">⬆️ Total Kredit (Keluar)</div><div class="pg-kpi-val" style="font-size:17px;color:#b91c1c;">' + window.mbTampilRp(gl.totalKredit) + '</div><div class="pg-kpi-sub">Pengeluaran / transfer keluar</div></div>' +
            '<div class="pg-kpi-box is-purple"><div class="pg-kpi-lbl">💼 Saldo Akhir</div><div class="pg-kpi-val" style="font-size:17px;">' + window.mbTampilRp(gl.closingBalance) + '</div><div class="pg-kpi-sub">Saldo berjalan akhir periode</div></div>' +
        '</div>' +

        '<section class="pg-card">' +
            '<div class="pg-card-head">' +
                '<div class="pg-card-title">📖 Buku Besar Debit–Kredit Sederhana</div>' +
                '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
                    '<select class="pg-sel" style="width:auto;min-width:230px;" onchange="window._mbUiState.ledger.accountFilter=this.value; window.pgRenderActiveView();">' + window.mbBangunOpsiAkunHtml(lg.accountFilter, true) + '</select>' +
                    '<button type="button" class="pg-btn is-blue" onclick="window.mbExportCsvBukuBesar()">📥 Export CSV</button>' +
                '</div>' +
            '</div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">' +
                '<input type="text" class="pg-inp" style="max-width:340px;" placeholder="🔍 Cari keterangan, kategori, atau akun..." value="' + window.pgEsc(lg.search) + '" oninput="window._mbUiState.ledger.search=this.value; window.mbRefreshTabelBukuBesar();">' +
                (lg.accountFilter === 'ALL'
                    ? '<label style="font-size:11.5px;font-weight:700;color:#475569;cursor:pointer;"><input type="checkbox" ' + (lg.showTransfersInAll ? 'checked' : '') + ' onchange="window._mbUiState.ledger.showTransfersInAll=this.checked; window.mbRefreshTabelBukuBesar();"> Tampilkan catatan transfer antar platform</label>'
                    : '<span class="pg-pill blue">Menampilkan mutasi masuk &amp; keluar khusus akun terpilih</span>') +
            '</div>' +
            '<div id="mb-gl-tbl-host">' + window.mbBangunTabelBukuBesarHtml() + '</div>' +
        '</section>';
};

window.mbRefreshTabelBukuBesar = function() {
    let el = document.getElementById('mb-gl-tbl-host');
    if (el) el.innerHTML = window.mbBangunTabelBukuBesarHtml();
};

/* =========================================================================
   MENU 6: KELOLA AKUN (SALDO AWAL) & KATEGORI / SUB-KATEGORI
   ========================================================================= */
window.mbRenderKelola = function(stage) {
    let balMap = window.mbHitungSaldoSemuaAkun();
    let kl = window._mbUiState.kelola;

    let accRows = window.MB_STATE.accounts.map(function(a) {
        let curBal = balMap[a.id] ? balMap[a.id].balance : 0;
        let gMeta = window.MB_ACCOUNT_GROUPS[a.group] || { label: a.group };
        let safeId = window.pgEsc(a.id).replace(/'/g, "\\'");
        return '<tr>' +
            '<td style="font-weight:800;color:#0f172a;">' + (a.icon || '💳') + ' ' + window.pgEsc(a.name) + '</td>' +
            '<td>' + window.pgEsc(gMeta.label) + '</td>' +
            '<td style="width:170px;"><input type="number" id="mb-init-' + window.pgEsc(a.id) + '" class="pg-inp" step="1000" value="' + Math.round(Number(a.initialBalance) || 0) + '"></td>' +
            '<td class="r" style="font-weight:800;color:' + (window._mbUiState.hideBalance ? '#334155' : (curBal < 0 ? '#dc2626' : '#0f766e')) + ';">' + window.mbTampilRp(curBal) + '</td>' +
            '<td style="text-align:right;white-space:nowrap;">' +
                '<button type="button" class="pg-chip-btn is-teal" onclick="window.mbSimpanSaldoAwalAkun(\'' + safeId + '\')">💾 Simpan</button>' +
                (!a.isSystem ? ' <button type="button" onclick="window.mbHapusAkun(\'' + safeId + '\')" style="border:none;background:none;color:#ef4444;cursor:pointer;">🗑️</button>' : '') +
            '</td>' +
        '</tr>';
    }).join('');

    let catKind = (kl.catTab === 'income') ? 'income' : 'expense';
    let cats = (catKind === 'income') ? window.MB_STATE.categories.income : window.MB_STATE.categories.expense;

    let catsHtml = cats.map(function(c) {
        let safeCid = window.pgEsc(c.id).replace(/'/g, "\\'");
        let subTags = (c.subs || []).map(function(s) {
            let safeSub = window.pgEsc(s).replace(/'/g, "\\'");
            return '<span class="pg-time-badge" style="padding:2px 7px;margin:2px;">' + window.pgEsc(s) +
                ' <button type="button" onclick="window.mbHapusSubKategori(\'' + catKind + '\',\'' + safeCid + '\',\'' + safeSub + '\')" style="border:none;background:none;color:#ef4444;cursor:pointer;font-weight:800;">×</button></span>';
        }).join('') || '<span style="font-size:10.5px;color:#94a3b8;">Belum ada sub-kategori (opsional)</span>';

        return '<div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;margin-bottom:8px;background:#fcfdfe;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">' +
                '<div style="font-size:12.5px;font-weight:800;color:#0f172a;">' + (c.ico || '🏷️') + ' ' + window.pgEsc(c.name) + (c.isFood ? ' <span class="pg-pill teal">🍽️ Sync My Food</span>' : '') + '</div>' +
                '<div style="display:flex;gap:5px;align-items:center;">' +
                    '<input type="text" id="mb-addsub-' + window.pgEsc(c.id) + '" class="pg-inp" style="width:170px;padding:4px 8px;font-size:11px;" placeholder="+ Tambah sub-kategori" onkeydown="if(event.key===\'Enter\') window.mbTambahSubKategori(\'' + catKind + '\',\'' + safeCid + '\')">' +
                    '<button type="button" class="pg-chip-btn is-teal" onclick="window.mbTambahSubKategori(\'' + catKind + '\',\'' + safeCid + '\')">+ Sub</button>' +
                    '<button type="button" onclick="window.mbHapusKategori(\'' + catKind + '\',\'' + safeCid + '\')" style="border:none;background:none;color:#94a3b8;cursor:pointer;" title="Hapus kategori">🗑️</button>' +
                '</div>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:3px;">' + subTags + '</div>' +
        '</div>';
    }).join('');

    stage.innerHTML =
        '<section class="pg-card">' +
            '<div class="pg-card-head">' +
                '<div class="pg-card-title">🏦 Daftar Akun &amp; Pengaturan Saldo Awal</div>' +
                '<span class="pg-pill blue">Isi saldo awal saat mulai memakai My Bank</span>' +
            '</div>' +
            '<div class="mb-tbl-wrap" style="margin-bottom:12px;"><table class="mb-tbl">' +
                '<thead><tr><th>Nama Platform / Akun</th><th>Kelompok</th><th>Saldo Awal (Rp)</th><th class="r">Saldo Sekarang</th><th style="text-align:right;">Aksi</th></tr></thead>' +
                '<tbody>' + accRows + '</tbody>' +
            '</table></div>' +

            '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;">' +
                '<div style="font-size:11.5px;font-weight:800;color:#0f172a;margin-bottom:7px;">➕ Tambah Platform / Akun Baru</div>' +
                '<div style="display:grid;grid-template-columns:1.2fr 1fr 0.9fr auto;gap:7px;align-items:end;">' +
                    '<div><label class="pg-lbl">Nama Akun</label><input type="text" id="mb-newacc-name" class="pg-inp" placeholder="Mis: Bank Mandiri, OVO, DANA, Emas"></div>' +
                    '<div><label class="pg-lbl">Kelompok</label><select id="mb-newacc-group" class="pg-sel">' +
                        '<option value="bank">🏦 Bank &amp; Transfer</option>' +
                        '<option value="ewallet">📱 Aplikasi &amp; E-Wallet</option>' +
                        '<option value="investasi">📈 Investasi</option>' +
                        '<option value="cash">💵 Tunai (Cash)</option>' +
                    '</select></div>' +
                    '<div><label class="pg-lbl">Saldo Awal (Rp)</label><input type="number" id="mb-newacc-init" class="pg-inp" value="0" step="1000"></div>' +
                    '<button type="button" class="pg-btn is-primary" style="padding:8px 14px;" onclick="window.mbTambahAkunBaru()">+ Tambah</button>' +
                '</div>' +
            '</div>' +
        '</section>' +

        '<section class="pg-card">' +
            '<div class="pg-card-head">' +
                '<div class="pg-card-title">🏷️ Kelola Kategori &amp; Sub-Kategori</div>' +
                '<div class="mb-mode-tabs">' +
                    '<button type="button" class="mb-mode-tab ' + (catKind === 'expense' ? 'active' : '') + '" onclick="window._mbUiState.kelola.catTab=\'expense\'; window.pgRenderActiveView();">💸 Kategori Pengeluaran</button>' +
                    '<button type="button" class="mb-mode-tab ' + (catKind === 'income' ? 'active' : '') + '" onclick="window._mbUiState.kelola.catTab=\'income\'; window.pgRenderActiveView();">💰 Kategori Pemasukan</button>' +
                '</div>' +
            '</div>' +

            '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;margin-bottom:12px;">' +
                '<div style="display:grid;grid-template-columns:1.4fr auto auto;gap:8px;align-items:center;">' +
                    '<input type="text" id="mb-newcat-name" class="pg-inp" placeholder="Nama kategori baru (mis: Hobi, Kucing, Tanaman, Parkir...)">' +
                    (catKind === 'expense' ? '<label style="font-size:11.5px;font-weight:700;color:#0f766e;cursor:pointer;white-space:nowrap;"><input type="checkbox" id="mb-newcat-food"> 🍽️ Sync My Food</label>' : '<span></span>') +
                    '<button type="button" class="pg-btn is-primary" onclick="window.mbTambahKategoriBaru(\'' + catKind + '\')">+ Tambah Kategori</button>' +
                '</div>' +
            '</div>' +

            catsHtml +
        '</section>';
};

window.mbSimpanSaldoAwalAkun = function(accId) {
    let acc = window.mbGetAccount(accId);
    if (!acc) return;
    let val = Math.round(Number((document.getElementById('mb-init-' + accId) || {}).value) || 0);
    acc.initialBalance = val;
    window.mbSimpanSemuaData(true);
    window.pgRenderActiveView();
};

window.mbTambahAkunBaru = function() {
    let name = String((document.getElementById('mb-newacc-name') || {}).value || '').trim();
    let group = (document.getElementById('mb-newacc-group') || {}).value || 'bank';
    let initBal = Math.round(Number((document.getElementById('mb-newacc-init') || {}).value) || 0);
    if (!name) return alert('⚠️ Isi nama platform / akun terlebih dahulu.');

    let icoMap = { bank: '🏦', ewallet: '📱', investasi: '📈', cash: '💵' };
    let colMap = { bank: '#0284c7', ewallet: '#0d9488', investasi: '#6366f1', cash: '#0f766e' };
    window.MB_STATE.accounts.push({
        id: 'acc_' + Date.now(),
        name: name,
        group: group,
        icon: icoMap[group] || '💳',
        color: colMap[group] || '#0284c7',
        initialBalance: initBal,
        isSystem: false
    });
    window.mbSimpanSemuaData(true);
    window.pgRenderActiveView();
};

window.mbHapusAkun = function(accId) {
    let dipakai = (window.MB_STATE.transactions || []).some(function(t) {
        return t && (t.accountId === accId || t.fromAccountId === accId || t.toAccountId === accId);
    });
    if (dipakai) return alert('⚠️ Akun ini sudah memiliki riwayat transaksi sehingga tidak dapat dihapus.');
    if (!confirm('Hapus akun ini dari daftar?')) return;
    window.MB_STATE.accounts = window.MB_STATE.accounts.filter(function(a) { return a && a.id !== accId; });
    window.mbSimpanSemuaData(true);
    window.pgRenderActiveView();
};

window.mbTambahKategoriBaru = function(kind) {
    let name = String((document.getElementById('mb-newcat-name') || {}).value || '').trim();
    if (!name) return alert('⚠️ Isi nama kategori terlebih dahulu.');
    let isFood = (kind === 'expense') && Boolean((document.getElementById('mb-newcat-food') || {}).checked);
    let arr = (kind === 'income') ? window.MB_STATE.categories.income : window.MB_STATE.categories.expense;
    arr.push({
        id: (kind === 'income' ? 'inc_' : 'cat_') + Date.now(),
        name: name,
        ico: isFood ? '🍽️' : (kind === 'income' ? '💰' : '🏷️'),
        isFood: isFood,
        subs: []
    });
    window.mbSimpanSemuaData(true);
    window.pgRenderActiveView();
};

window.mbHapusKategori = function(kind, catId) {
    let arr = (kind === 'income') ? window.MB_STATE.categories.income : window.MB_STATE.categories.expense;
    if (arr.length <= 1) return alert('⚠️ Minimal harus tersisa 1 kategori.');
    if (!confirm('Hapus kategori ini? (Transaksi lama tetap tersimpan)')) return;
    if (kind === 'income') window.MB_STATE.categories.income = arr.filter(function(c) { return c.id !== catId; });
    else window.MB_STATE.categories.expense = arr.filter(function(c) { return c.id !== catId; });
    window.mbSimpanSemuaData(true);
    window.pgRenderActiveView();
};

window.mbTambahSubKategori = function(kind, catId) {
    let inp = document.getElementById('mb-addsub-' + catId);
    let val = String(inp ? inp.value : '').trim();
    if (!val) return;
    let cat = window.mbGetCategory(kind, catId);
    if (!cat) return;
    if (!Array.isArray(cat.subs)) cat.subs = [];
    if (cat.subs.indexOf(val) === -1) cat.subs.push(val);
    window.mbSimpanSemuaData(true);
    window.pgRenderActiveView();
};

window.mbHapusSubKategori = function(kind, catId, subName) {
    let cat = window.mbGetCategory(kind, catId);
    if (!cat || !Array.isArray(cat.subs)) return;
    cat.subs = cat.subs.filter(function(s) { return s !== subName; });
    window.mbSimpanSemuaData(true);
    window.pgRenderActiveView();
};

window.mbKonfirmasiHapusTx = function(txId) {
    if (!confirm('Hapus transaksi ini? Saldo akun & Buku Besar akan otomatis diperbarui.')) return;
    window.mbHapusTransaksi(txId);
    window.pgRenderActiveView();
};

/* =========================================================================
   MENU 7: GRUP KELUARGA (DISIAPKAN UNTUK TAHAP BERIKUTNYA)
   ========================================================================= */
window.mbRenderKeluargaSoon = function(stage) {
    stage.innerHTML =
        '<div class="pg-card" style="text-align:center;padding:42px 20px;">' +
            '<div style="font-size:48px;margin-bottom:10px;">👨‍👩‍👧‍👦</div>' +
            '<h3 style="margin:0 0 8px 0;color:#0f172a;">Konsolidasi Grup Keluarga (Tahap Berikutnya)</h3>' +
            '<p style="margin:0 auto 18px auto;max-width:500px;font-size:12.5px;color:#64748b;line-height:1.6;">Catatan pemasukan, pengeluaran, &amp; saldo akun pribadi Anda sudah siap digabungkan dengan akun anggota keluarga lain nanti tanpa perlu migrasi data.</p>' +
            '<button type="button" class="pg-btn is-primary" onclick="window.pgPindahMenu(\'mb_ringkasan\')">📊 Kembali ke Ringkasan</button>' +
        '</div>';
};

/* =========================================================================
   POP-UP SINKRONISASI "🍽️ DIMAKAN" (MY BANK ➔ MY FOOD 2.003 MENU)
   ========================================================================= */
window.mbTebakKataKunciMakanan = function(desc) {
    let raw = String(desc || '').toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\b(beli|makan|jajan|bayar|di|ke|warung|resto|gofood|grabfood|shopeefood|porsi|bungkus|paket|dan|dengan|untuk|siang|malam|pagi|sarapan|camilan)\b/g, ' ')
        .replace(/\s+/g, ' ').trim();
    return raw.split(' ').slice(0, 2).join(' ');
};

window.mbBukaModalDimakan = function(txId) {
    let tx = (window.MB_STATE.transactions || []).find(function(t) { return t && t.id === txId; });
    if (!tx) return;

    let guess = window.mbTebakKataKunciMakanan(tx.desc || tx.subCategory || '');
    let allFoods = window.pgGetAllFoods();
    let firstMatch = allFoods.find(function(f) {
        return guess && (f.nama || '').toLowerCase().indexOf(guess) !== -1;
    }) || allFoods[0];

    let defaultMealCat = (tx.categoryId === 'cat_jajan') ? 'Camilan' : 'Makan';

    window._mbUiState.eatModal = {
        txId: tx.id, txDesc: tx.desc, txTotal: tx.amount,
        date: tx.date || window.pgTodayISO(),
        time: tx.time || window.pgJamSekarangHHMM(),
        mealCategory: defaultMealCat,
        searchQuery: guess,
        selectedFoodId: firstMatch ? firstMatch.id : '',
        qty: 1, unitMode: 'satuan', cart: []
    };

    let modal = document.getElementById('mb-eat-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'mb-eat-modal';
        modal.className = 'pg-modal-overlay';
        modal.onclick = function(e) { if (e.target === modal) window.mbTutupModalDimakan(); };
        document.body.appendChild(modal);
    }
    modal.style.display = 'flex';
    window.mbRenderIsiModalDimakan();
};

window.mbTutupModalDimakan = function() {
    let modal = document.getElementById('mb-eat-modal');
    if (modal) modal.style.display = 'none';
};

window.mbBangunHasilCariEatHtml = function() {
    let em = window._mbUiState.eatModal;
    let q = String(em.searchQuery || '').trim().toLowerCase();
    let list = window.pgGetAllFoods().filter(function(f) {
        if (!q) return true;
        return (f.nama + ' ' + (f.kat || '')).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 20);

    if (list.length === 0) {
        return '<div style="padding:10px;text-align:center;font-size:11px;color:#64748b;">Tidak ditemukan. Coba kata kunci lain (nasi, ayam, dimsum, kopi).</div>';
    }
    return list.map(function(f) {
        let isPicked = (f.id === em.selectedFoodId);
        let safeId = window.pgEsc(f.id).replace(/'/g, "\\'");
        let p1 = window.pgHitungNutrisiPorsi(f, 1, 'satuan');
        return '<div role="button" tabindex="0" class="pg-food-opt' + (isPicked ? ' is-picked' : '') + '" onclick="window.mbPilihMenuEat(\'' + safeId + '\')">' +
            '<div><div class="pg-food-opt-name">' + window.pgEsc(f.nama) + '</div>' +
            '<div class="pg-food-opt-meta">1 ' + window.pgEsc(f.satuan) + ' (' + f.gramPerSatuan + 'g): <b>' + p1.kcal + ' kkal</b> • P ' + p1.p + 'g • C ' + p1.c + 'g • F ' + p1.f + 'g</div></div>' +
            '<span class="pg-pill teal">' + window.pgEsc(f.kat || '') + '</span>' +
        '</div>';
    }).join('');
};

window.mbRenderIsiModalDimakan = function() {
    let modal = document.getElementById('mb-eat-modal');
    if (!modal) return;
    let em = window._mbUiState.eatModal;
    let food = window.pgFindFoodById(em.selectedFoodId) || window.pgGetAllFoods()[0];
    if (food) em.selectedFoodId = food.id;
    let calc = window.pgHitungNutrisiPorsi(food, em.qty, em.unitMode);

    let cartKcal = 0;
    let cartHtml = em.cart.length > 0
        ? em.cart.map(function(c, idx) {
            cartKcal += c.kcal;
            return '<div class="pg-meal-row" style="border:1px solid #e2e8f0;border-radius:8px;margin-bottom:5px;padding:6px 10px;">' +
                '<div><b style="font-size:12px;">' + window.pgEsc(c.nama) + '</b> <span style="font-size:10.5px;color:#64748b;">(' + window.pgEsc(c.labelPorsi) + ')</span></div>' +
                '<div style="display:flex;align-items:center;gap:6px;"><span class="pg-pill teal">' + c.kcal + ' kkal</span><button type="button" onclick="window.mbHapusItemKeranjangEat(' + idx + ')" style="border:none;background:none;color:#ef4444;cursor:pointer;">✕</button></div>' +
            '</div>';
        }).join('')
        : '<div style="font-size:11px;color:#64748b;padding:4px 0;">Langsung klik <b>Catat ke My Food</b> atau tekan <b>+ Tambah ke Daftar</b> jika 1 pembelian memuat beberapa menu.</div>';

    modal.innerHTML =
        '<div class="pg-modal-box" style="max-width:650px;">' +
            '<div class="pg-modal-head">' +
                '<div><div style="font-size:15px;font-weight:800;color:#0f172a;">🍽️ Sinkronkan Makanan ke My Food</div>' +
                '<div style="font-size:11px;color:#64748b;">Dari belanja: <b>' + window.pgEsc(em.txDesc) + '</b> (' + window.mbFormatRp(em.txTotal) + ')</div></div>' +
                '<button type="button" class="pg-close-x" onclick="window.mbTutupModalDimakan()">✕</button>' +
            '</div>' +
            '<div class="pg-grid-3">' +
                '<div><label class="pg-lbl">Tanggal Dimakan</label><input type="date" class="pg-inp" value="' + window.pgEsc(em.date) + '" onchange="window._mbUiState.eatModal.date=this.value"></div>' +
                '<div><label class="pg-lbl">Jam Makan</label><input type="time" class="pg-inp" value="' + window.pgEsc(em.time) + '" onchange="window._mbUiState.eatModal.time=this.value"></div>' +
                '<div><label class="pg-lbl">Kategori Jurnal</label><select class="pg-sel" onchange="window._mbUiState.eatModal.mealCategory=this.value">' +
                    '<option value="Makan"' + (em.mealCategory === 'Makan' ? ' selected' : '') + '>🍽️ Makan</option>' +
                    '<option value="Camilan"' + (em.mealCategory === 'Camilan' ? ' selected' : '') + '>🍎 Camilan</option>' +
                '</select></div>' +
            '</div>' +
            '<div>' +
                '<label class="pg-lbl">Cari Katalog Gizi (' + window.pgGetAllFoods().length + ' Menu)</label>' +
                '<input type="text" class="pg-inp" placeholder="Ketik nama makanan/minuman..." value="' + window.pgEsc(em.searchQuery) + '" oninput="window._mbUiState.eatModal.searchQuery=this.value; window.mbRefreshHasilCariEat();">' +
                '<div id="mb-eat-results" class="pg-food-results" style="max-height:150px;">' + window.mbBangunHasilCariEatHtml() + '</div>' +
            '</div>' +
            '<div class="pg-food-preview-box" style="margin-top:0;">' +
                '<div style="font-size:12px;font-weight:800;color:#0f766e;margin-bottom:6px;">Terpilih: ' + window.pgEsc(food ? food.nama : '-') + ' • <span id="mb-eat-prev-kcal">' + calc.kcal + ' kkal</span></div>' +
                '<div style="display:grid;grid-template-columns:0.8fr 1.2fr auto;gap:7px;align-items:end;">' +
                    '<div><label class="pg-lbl">Jumlah</label><input type="number" id="mb-eat-qty" class="pg-inp" min="0.1" step="0.5" value="' + em.qty + '" oninput="window.mbUpdatePreviewEat()"></div>' +
                    '<div><label class="pg-lbl">Satuan</label><select id="mb-eat-unit" class="pg-sel" onchange="window.mbUbahUnitEat(this.value)">' +
                        '<option value="satuan"' + (em.unitMode === 'satuan' ? ' selected' : '') + '>' + window.pgEsc(food ? (food.satuan + ' (' + food.gramPerSatuan + 'g)') : 'porsi') + '</option>' +
                        '<option value="gram"' + (em.unitMode === 'gram' ? ' selected' : '') + '>Gram (g)</option>' +
                    '</select></div>' +
                    '<button type="button" class="pg-btn is-blue" onclick="window.mbTambahKeKeranjangEat()">+ Tambah ke Daftar</button>' +
                '</div>' +
                '<div id="mb-eat-prev-macro" style="margin-top:6px;font-size:11px;color:#0f172a;font-weight:700;">⚖️ ' + calc.labelPorsi + ' • 🔥 ' + calc.kcal + ' kkal • P ' + calc.p + 'g • C ' + calc.c + 'g • F ' + calc.f + 'g</div>' +
            '</div>' +
            '<div>' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">' +
                    '<span style="font-size:11.5px;font-weight:800;color:#0f172a;">📦 Daftar Item Dikirim (' + em.cart.length + ')</span>' +
                    (cartKcal > 0 ? '<span class="pg-pill teal">Total: ' + cartKcal + ' kkal</span>' : '') +
                '</div>' + cartHtml +
            '</div>' +
            '<div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;border-top:1px solid #e2e8f0;padding-top:10px;">' +
                '<button type="button" class="pg-btn" onclick="window.mbTutupModalDimakan()">Batal</button>' +
                '<button type="button" class="pg-btn is-primary" onclick="window.mbKonfirmasiKirimEat()">✅ Catat ke My Food' + (em.cart.length > 0 ? (' (' + em.cart.length + ' Item)') : ' (Menu Terpilih)') + '</button>' +
            '</div>' +
        '</div>';
};

window.mbRefreshHasilCariEat = function() {
    let el = document.getElementById('mb-eat-results');
    if (el) el.innerHTML = window.mbBangunHasilCariEatHtml();
};

window.mbPilihMenuEat = function(foodId) {
    window._mbUiState.eatModal.selectedFoodId = foodId;
    window._mbUiState.eatModal.unitMode = 'satuan';
    window._mbUiState.eatModal.qty = 1;
    window.mbRenderIsiModalDimakan();
};

window.mbUbahUnitEat = function(mode) {
    let em = window._mbUiState.eatModal;
    let food = window.pgFindFoodById(em.selectedFoodId);
    em.unitMode = mode;
    em.qty = (mode === 'gram') ? (food ? food.gramPerSatuan : 100) : 1;
    window.mbRenderIsiModalDimakan();
};

window.mbUpdatePreviewEat = function() {
    let em = window._mbUiState.eatModal;
    em.qty = parseFloat((document.getElementById('mb-eat-qty') || {}).value) || 0;
    let food = window.pgFindFoodById(em.selectedFoodId);
    let calc = window.pgHitungNutrisiPorsi(food, em.qty, em.unitMode);
    let kEl = document.getElementById('mb-eat-prev-kcal');
    let mEl = document.getElementById('mb-eat-prev-macro');
    if (kEl) kEl.innerText = calc.kcal + ' kkal';
    if (mEl) mEl.innerText = '⚖️ ' + calc.labelPorsi + ' • 🔥 ' + calc.kcal + ' kkal • P ' + calc.p + 'g • C ' + calc.c + 'g • F ' + calc.f + 'g';
};

window.mbTambahKeKeranjangEat = function() {
    let em = window._mbUiState.eatModal;
    let food = window.pgFindFoodById(em.selectedFoodId);
    if (!food) return;
    let qty = parseFloat((document.getElementById('mb-eat-qty') || {}).value) || em.qty;
    if (qty <= 0) return alert('⚠️ Isi jumlah porsi yang valid.');
    let calc = window.pgHitungNutrisiPorsi(food, qty, em.unitMode);
    em.cart.push({ foodId: food.id, nama: food.nama, qty: qty, unitMode: em.unitMode, labelPorsi: calc.labelPorsi, kcal: calc.kcal });
    em.qty = 1;
    em.unitMode = 'satuan';
    window.mbRenderIsiModalDimakan();
};

window.mbHapusItemKeranjangEat = function(idx) {
    window._mbUiState.eatModal.cart.splice(idx, 1);
    window.mbRenderIsiModalDimakan();
};

window.mbKonfirmasiKirimEat = function() {
    let em = window._mbUiState.eatModal;
    let itemsToSend = em.cart.slice();
    if (itemsToSend.length === 0) {
        let qty = parseFloat((document.getElementById('mb-eat-qty') || {}).value) || em.qty;
        if (!em.selectedFoodId || qty <= 0) return alert('⚠️ Pilih makanan & jumlah porsi yang valid.');
        itemsToSend.push({ foodId: em.selectedFoodId, qty: qty, unitMode: em.unitMode });
    }
    let res = window.mbKirimMakananKeMyFood(em.txId, em.date, em.time, em.mealCategory, itemsToSend);
    if (!res.ok) return alert('⚠️ ' + res.err);

    window.mbTutupModalDimakan();
    window.pgRenderActiveView();

    if (confirm('✅ Berhasil mencatat ' + res.count + ' item (+' + res.addedKcal + ' kkal) ke Jurnal Makanan My Growth tanggal ' + window.pgFormatTglID(res.date, true) + '!\n\nBuka My Growth sekarang?')) {
        window.PG_STATE.selectedDate = res.date;
        window.pgPindahApp('growth', 'nutrisi');
    }
};

/* =========================================================================
   EXPORT CSV (PENGELUARAN, PEMASUKAN, & BUKU BESAR)
   ========================================================================= */
window.mbUnduhCsv = function(filename, lines) {
    let blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    let url = URL.createObjectURL(blob);
    let a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function() { URL.revokeObjectURL(url); }, 2000);
};

window.mbExportCsvTipe = function(txType) {
    let ym = window.MB_STATE.selectedMonth || window.pgTodayISO().slice(0, 7);
    let label = (txType === 'income') ? 'Pemasukan' : 'Pengeluaran';
    let rows = ['Tanggal,Jam,Akun,Kategori,Sub-Kategori,Keterangan,Nominal'];
    window.mbUrutkanTxKronologis(window.MB_STATE.transactions).filter(function(t) {
        return t && t.type === txType && String(t.date || '').slice(0, 7) === ym;
    }).forEach(function(t) {
        rows.push([
            t.date, t.time || '',
            '"' + String(t.accountName || '').replace(/"/g, '""') + '"',
            '"' + String(t.categoryName || '').replace(/"/g, '""') + '"',
            '"' + String(t.subCategory || '').replace(/"/g, '""') + '"',
            '"' + String(t.desc || '').replace(/"/g, '""') + '"',
            t.amount || 0
        ].join(','));
    });
    window.mbUnduhCsv('MyBank_' + label + '_' + ym + '.csv', rows);
};

window.mbExportCsvBukuBesar = function() {
    let ym = window.MB_STATE.selectedMonth || window.pgTodayISO().slice(0, 7);
    let lg = window._mbUiState.ledger;
    let gl = window.mbBangunBukuBesarSederhana(ym, lg.accountFilter, lg.showTransfersInAll);
    let rows = ['Tanggal,Jam,Akun,Kategori,Keterangan,Debit (Masuk),Kredit (Keluar),Saldo'];
    rows.push([ym + '-01', '', 'Saldo Awal', 'Saldo Awal Periode', 'Saldo bawaan', 0, 0, gl.openingBalance].join(','));
    gl.rows.forEach(function(r) {
        rows.push([
            r.date, r.time || '',
            '"' + String(r.accountLabel || '').replace(/"/g, '""') + '"',
            '"' + String(r.kategoriLabel || '').replace(/"/g, '""') + '"',
            '"' + String(r.desc || '').replace(/"/g, '""') + '"',
            r.debit || 0, r.kredit || 0, r.saldo || 0
        ].join(','));
    });
    window.mbUnduhCsv('MyBank_BukuBesar_' + ym + '.csv', rows);
};

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        let eatModal = document.getElementById('mb-eat-modal');
        if (eatModal && eatModal.style.display === 'flex') {
            window.mbTutupModalDimakan();
            e.stopImmediatePropagation();
        }
    }
}, true);