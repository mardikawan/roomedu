/* =========================================================================
   MY BANK V2 — KEUANGAN PRIBADI MULTI-PLATFORM & BUKU BESAR SEDERHANA
   Akun: Bank (BNI, BCA, Nobu, Flip, SeaBank), App (Shopee, GoPay),
   Investasi (Bibit, Nanovest), Cash | Transfer Tersinkron | Sub-Kategori |
   Sinkronisasi Tombol "Dimakan" ke My Food & Firebase Cloud
   ========================================================================= */

window.MB_DEFAULT_ACCOUNTS = [
    // Bank & Aplikasi Keuangan
    { id: 'acc_bni',      name: 'Bank BNI',   group: 'bank',      icon: '🏦', color: '#f97316', initialBalance: 0, isSystem: true },
    { id: 'acc_bca',      name: 'Bank BCA',   group: 'bank',      icon: '🏦', color: '#0284c7', initialBalance: 0, isSystem: true },
    { id: 'acc_nobu',     name: 'Bank Nobu',  group: 'bank',      icon: '🏦', color: '#2563eb', initialBalance: 0, isSystem: true },
    { id: 'acc_flip',     name: 'Flip',       group: 'bank',      icon: '⚡', color: '#ea580c', initialBalance: 0, isSystem: true },
    { id: 'acc_seabank',  name: 'SeaBank',    group: 'bank',      icon: '🌊', color: '#f59e0b', initialBalance: 0, isSystem: true },

    // Aplikasi Lain / E-Wallet
    { id: 'acc_shopee',   name: 'Shopee',     group: 'ewallet',   icon: '🛒', color: '#ee4d2d', initialBalance: 0, isSystem: true },
    { id: 'acc_gopay',    name: 'GoPay',      group: 'ewallet',   icon: '📱', color: '#00aa13', initialBalance: 0, isSystem: true },

    // Investasi
    { id: 'acc_bibit',    name: 'Bibit',      group: 'investasi', icon: '🌱', color: '#10b981', initialBalance: 0, isSystem: true },
    { id: 'acc_nanovest', name: 'Nanovest',   group: 'investasi', icon: '📈', color: '#6366f1', initialBalance: 0, isSystem: true },

    // Tunai
    { id: 'acc_cash',     name: 'Cash',       group: 'cash',      icon: '💵', color: '#0f766e', initialBalance: 0, isSystem: true }
];

window.MB_ACCOUNT_GROUPS = {
    bank:      { label: 'Bank & Transfer',     ico: '🏦', order: 1 },
    ewallet:   { label: 'Aplikasi & E-Wallet', ico: '📱', order: 2 },
    investasi: { label: 'Investasi',           ico: '📈', order: 3 },
    cash:      { label: 'Tunai (Cash)',        ico: '💵', order: 4 }
};

window.MB_DEFAULT_CATEGORIES = {
    expense: [
        { id: 'cat_makan',   name: 'Makanan & Minuman',    ico: '🍽️', isFood: true,  subs: ['Makan Berat', 'Kopi / Teh', 'Bahan Masak', 'Minuman'] },
        { id: 'cat_bensin',  name: 'Bensin',               ico: '⛽', isFood: false, subs: ['BBM Motor', 'Servis & Oli'] },
        { id: 'cat_jajan',   name: 'Jajan',                ico: '🍩', isFood: true,  subs: ['Camilan / Snack', 'Gorengan & Kue', 'Minuman Manis'] },
        { id: 'cat_tagihan', name: 'Tagihan & Utilitas',   ico: '⚡', isFood: false, subs: ['Listrik', 'Internet / Kuota', 'Air', 'Langganan App'] },
        { id: 'cat_belanja', name: 'Belanja & Kebutuhan',  ico: '🛍️', isFood: false, subs: ['Kebutuhan Harian', 'Perawatan Diri', 'Perlengkapan Kerja'] },
        { id: 'cat_sehat',   name: 'Olahraga & Kesehatan', ico: '🏋️', isFood: false, subs: ['Gym', 'Badminton', 'Obat & Vitamin'] },
        { id: 'cat_trans',   name: 'Transportasi',         ico: '🛵', isFood: false, subs: ['Parkir', 'Ojek Online', 'Perjalanan'] },
        { id: 'cat_admin',   name: 'Biaya Admin',          ico: '🧾', isFood: false, subs: ['Admin Transfer', 'Admin Bank'] },
        { id: 'cat_lain',    name: 'Lainnya',              ico: '📦', isFood: false, subs: ['Sosial / Hadiah', 'Tak Terduga'] }
    ],
    income: [
        { id: 'inc_gaji',    name: 'Gaji Utama',        ico: '💼', subs: ['Gaji Bulanan', 'Tunjangan'] },
        { id: 'inc_honor',   name: 'Honor / Mengajar',  ico: '📚', subs: ['Les / Privat', 'Proyek / Tambahan'] },
        { id: 'inc_invest',  name: 'Hasil Investasi',   ico: '📈', subs: ['Dividen', 'Profit Jual', 'Bunga / Bagi Hasil'] },
        { id: 'inc_bonus',   name: 'Bonus & Cashback',  ico: '🎁', subs: ['Bonus / THR', 'Cashback / Promo'] },
        { id: 'inc_lain',    name: 'Pemasukan Lainnya', ico: '✨', subs: ['Pengembalian Dana', 'Lain-lain'] }
    ]
};

window.MB_STATE = {
    version: 2,
    loadedFromServer: false,
    ownerKey: '',
    familyId: null,
    selectedMonth: '',
    accounts: [],
    categories: { expense: [], income: [] },
    transactions: []
};

window.mbInitDefaultState = function() {
    if (!window.MB_STATE.selectedMonth) {
        window.MB_STATE.selectedMonth = window.pgTodayISO().slice(0, 7);
    }
    if (!Array.isArray(window.MB_STATE.accounts) || window.MB_STATE.accounts.length === 0) {
        window.MB_STATE.accounts = window.MB_DEFAULT_ACCOUNTS.map(function(a) { return Object.assign({}, a); });
    }
    if (!window.MB_STATE.categories || typeof window.MB_STATE.categories !== 'object') {
        window.MB_STATE.categories = { expense: [], income: [] };
    }
    if (!Array.isArray(window.MB_STATE.categories.expense) || window.MB_STATE.categories.expense.length === 0) {
        window.MB_STATE.categories.expense = window.MB_DEFAULT_CATEGORIES.expense.map(function(c) {
            return Object.assign({}, c, { subs: (c.subs || []).slice() });
        });
    }
    if (!Array.isArray(window.MB_STATE.categories.income) || window.MB_STATE.categories.income.length === 0) {
        window.MB_STATE.categories.income = window.MB_DEFAULT_CATEGORIES.income.map(function(c) {
            return Object.assign({}, c, { subs: (c.subs || []).slice() });
        });
    }
    if (!Array.isArray(window.MB_STATE.transactions)) {
        window.MB_STATE.transactions = [];
    }
};

window.mbLocalKey = function() {
    return 'pg_my_bank_v2_' + window.pgGetGuruKey();
};

window.mbFormatRp = function(num) {
    let n = Math.round(Number(num) || 0);
    return (n < 0 ? '-' : '') + 'Rp ' + Math.abs(n).toLocaleString('id-ID');
};

window.mbGetAccount = function(accId) {
    window.mbInitDefaultState();
    return window.MB_STATE.accounts.find(function(a) { return a && a.id === accId; }) || null;
};

window.mbGetCategory = function(kind, catId) {
    window.mbInitDefaultState();
    let list = (kind === 'income') ? window.MB_STATE.categories.income : window.MB_STATE.categories.expense;
    return list.find(function(c) { return c && c.id === catId; }) || null;
};

window.mbAkhirBulanISO = function(monthYm) {
    let ym = (monthYm && monthYm.length >= 7) ? monthYm.slice(0, 7) : window.pgTodayISO().slice(0, 7);
    let p = ym.split('-');
    let lastDay = new Date(parseInt(p[0], 10), parseInt(p[1], 10), 0).getDate();
    return ym + '-' + String(lastDay).padStart(2, '0');
};

window.mbUrutkanTxKronologis = function(list) {
    return (list || []).slice().sort(function(a, b) {
        let cD = String(a.date || '').localeCompare(String(b.date || ''));
        if (cD !== 0) return cD;
        let cT = String(a.time || '').localeCompare(String(b.time || ''));
        if (cT !== 0) return cT;
        return (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0);
    });
};

window.mbApakahTxMakanan = function(tx) {
    if (!tx || tx.type !== 'expense') return false;
    let cat = window.mbGetCategory('expense', tx.categoryId);
    if (cat && cat.isFood) return true;
    return Boolean(tx.isFood);
};

/* =========================================================================
   TAMBAH & HAPUS TRANSAKSI (PENGELUARAN, PEMASUKAN, TRANSFER ANTAR PLATFORM)
   ========================================================================= */
window.mbTambahPengeluaran = function(data) {
    window.mbInitDefaultState();
    let acc = window.mbGetAccount(data.accountId);
    let cat = window.mbGetCategory('expense', data.categoryId);
    let amt = Math.round(Number(data.amount) || 0);

    if (!acc) return { ok: false, err: 'Pilih akun sumber dana terlebih dahulu.' };
    if (!cat) return { ok: false, err: 'Pilih kategori pengeluaran.' };
    if (amt <= 0) return { ok: false, err: 'Nominal pengeluaran harus lebih dari 0.' };

    let sub = String(data.subCategory || '').trim();
    if (sub && cat.subs.indexOf(sub) === -1) {
        cat.subs.push(sub);
    }

    let desc = String(data.desc || '').trim() || (sub ? (cat.name + ' - ' + sub) : cat.name);
    let tx = {
        id: 'tx_exp_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        type: 'expense',
        date: (data.date && data.date.length === 10) ? data.date : window.pgTodayISO(),
        time: data.time || window.pgJamSekarangHHMM(),
        accountId: acc.id,
        accountName: acc.name,
        categoryId: cat.id,
        categoryName: cat.name,
        subCategory: sub,
        isFood: Boolean(cat.isFood),
        amount: amt,
        desc: desc,
        foodSync: null,
        ownerKey: window.pgGetGuruKey(),
        createdAt: Date.now()
    };

    window.MB_STATE.transactions.unshift(tx);
    window.mbSimpanSemuaData(false);
    return { ok: true, tx: tx };
};

window.mbTambahPemasukan = function(data) {
    window.mbInitDefaultState();
    let acc = window.mbGetAccount(data.accountId);
    let cat = window.mbGetCategory('income', data.categoryId);
    let amt = Math.round(Number(data.amount) || 0);

    if (!acc) return { ok: false, err: 'Pilih akun tujuan dana terlebih dahulu.' };
    if (!cat) return { ok: false, err: 'Pilih kategori pemasukan.' };
    if (amt <= 0) return { ok: false, err: 'Nominal pemasukan harus lebih dari 0.' };

    let sub = String(data.subCategory || '').trim();
    if (sub && cat.subs.indexOf(sub) === -1) {
        cat.subs.push(sub);
    }

    let desc = String(data.desc || '').trim() || (sub ? (cat.name + ' - ' + sub) : cat.name);
    let tx = {
        id: 'tx_inc_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        type: 'income',
        date: (data.date && data.date.length === 10) ? data.date : window.pgTodayISO(),
        time: data.time || window.pgJamSekarangHHMM(),
        accountId: acc.id,
        accountName: acc.name,
        categoryId: cat.id,
        categoryName: cat.name,
        subCategory: sub,
        amount: amt,
        desc: desc,
        ownerKey: window.pgGetGuruKey(),
        createdAt: Date.now()
    };

    window.MB_STATE.transactions.unshift(tx);
    window.mbSimpanSemuaData(false);
    return { ok: true, tx: tx };
};

window.mbTambahTransfer = function(data) {
    window.mbInitDefaultState();
    let fromAcc = window.mbGetAccount(data.fromAccountId);
    let toAcc = window.mbGetAccount(data.toAccountId);
    let amt = Math.round(Number(data.amount) || 0);
    let fee = Math.round(Math.max(0, Number(data.adminFee) || 0));

    if (!fromAcc || !toAcc) return { ok: false, err: 'Pilih akun asal dan akun tujuan.' };
    if (fromAcc.id === toAcc.id) return { ok: false, err: 'Akun asal dan akun tujuan tidak boleh sama.' };
    if (amt <= 0) return { ok: false, err: 'Nominal transfer harus lebih dari 0.' };

    let desc = String(data.desc || '').trim() || ('Transfer ' + fromAcc.name + ' ➔ ' + toAcc.name);
    let tx = {
        id: 'tx_trf_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        type: 'transfer',
        date: (data.date && data.date.length === 10) ? data.date : window.pgTodayISO(),
        time: data.time || window.pgJamSekarangHHMM(),
        fromAccountId: fromAcc.id,
        fromAccountName: fromAcc.name,
        toAccountId: toAcc.id,
        toAccountName: toAcc.name,
        amount: amt,
        adminFee: fee,
        desc: desc,
        ownerKey: window.pgGetGuruKey(),
        createdAt: Date.now()
    };

    window.MB_STATE.transactions.unshift(tx);
    window.mbSimpanSemuaData(false);
    return { ok: true, tx: tx };
};

window.mbHapusTransaksi = function(txId) {
    window.mbInitDefaultState();
    window.MB_STATE.transactions = window.MB_STATE.transactions.filter(function(t) { return t && t.id !== txId; });
    window.mbSimpanSemuaData(false);
};

/* =========================================================================
   KALKULATOR SALDO AKUN & BUKU BESAR DEBIT–KREDIT SEDERHANA
   ========================================================================= */
window.mbHitungSaldoSemuaAkun = function(uptoDateISO) {
    window.mbInitDefaultState();
    let map = {};
    window.MB_STATE.accounts.forEach(function(a) {
        map[a.id] = {
            id: a.id,
            name: a.name,
            group: a.group,
            icon: a.icon || '💳',
            color: a.color || '#0284c7',
            initialBalance: Math.round(Number(a.initialBalance) || 0),
            totalIn: 0,
            totalOut: 0,
            balance: Math.round(Number(a.initialBalance) || 0)
        };
    });

    (window.MB_STATE.transactions || []).forEach(function(tx) {
        if (!tx) return;
        if (uptoDateISO && String(tx.date || '') > uptoDateISO) return;
        let amt = Math.round(Number(tx.amount) || 0);
        let fee = Math.round(Number(tx.adminFee) || 0);

        if (tx.type === 'income' && map[tx.accountId]) {
            map[tx.accountId].totalIn += amt;
            map[tx.accountId].balance += amt;
        } else if (tx.type === 'expense' && map[tx.accountId]) {
            map[tx.accountId].totalOut += amt;
            map[tx.accountId].balance -= amt;
        } else if (tx.type === 'transfer') {
            if (map[tx.fromAccountId]) {
                map[tx.fromAccountId].totalOut += (amt + fee);
                map[tx.fromAccountId].balance -= (amt + fee);
            }
            if (map[tx.toAccountId]) {
                map[tx.toAccountId].totalIn += amt;
                map[tx.toAccountId].balance += amt;
            }
        }
    });

    return map;
};

window.mbHitungRingkasanBulan = function(monthYm) {
    window.mbInitDefaultState();
    let ym = (monthYm && monthYm.length >= 7) ? monthYm.slice(0, 7) : window.pgTodayISO().slice(0, 7);
    let totInc = 0, totExp = 0, totTrf = 0, totAdminFee = 0;
    let expByCat = {};
    let incByCat = {};

    (window.MB_STATE.transactions || []).forEach(function(tx) {
        if (!tx || String(tx.date || '').slice(0, 7) !== ym) return;
        let amt = Math.round(Number(tx.amount) || 0);
        let fee = Math.round(Number(tx.adminFee) || 0);

        if (tx.type === 'income') {
            totInc += amt;
            let k = tx.categoryName || 'Pemasukan';
            incByCat[k] = (incByCat[k] || 0) + amt;
        } else if (tx.type === 'expense') {
            totExp += amt;
            let k = tx.categoryName || 'Pengeluaran';
            if (!expByCat[k]) expByCat[k] = { name: k, total: 0, isFood: window.mbApakahTxMakanan(tx) };
            expByCat[k].total += amt;
        } else if (tx.type === 'transfer') {
            totTrf += amt;
            if (fee > 0) {
                totExp += fee;
                totAdminFee += fee;
                if (!expByCat['Biaya Admin']) expByCat['Biaya Admin'] = { name: 'Biaya Admin', total: 0, isFood: false };
                expByCat['Biaya Admin'].total += fee;
            }
        }
    });

    return {
        monthYm: ym,
        totalIncome: totInc,
        totalExpense: totExp,
        totalTransfer: totTrf,
        totalAdminFee: totAdminFee,
        netCashflow: totInc - totExp,
        expByCat: Object.values(expByCat).sort(function(a, b) { return b.total - a.total; }),
        incByCat: incByCat
    };
};

// Buku Besar Sederhana (Debit = Masuk, Kredit = Keluar, Saldo Berjalan)
// accountFilter: 'ALL' (gabungan semua akun) atau accId spesifik (mis. 'acc_bca')
window.mbBangunBukuBesarSederhana = function(monthYm, accountFilter, includeTransferAll) {
    window.mbInitDefaultState();
    let ym = (monthYm && monthYm.length >= 7) ? monthYm.slice(0, 7) : window.pgTodayISO().slice(0, 7);
    let isAll = (!accountFilter || accountFilter === 'ALL');
    let startISO = ym + '-01';

    let opening = 0;
    if (isAll) {
        window.MB_STATE.accounts.forEach(function(a) {
            opening += Math.round(Number(a.initialBalance) || 0);
        });
    } else {
        let accObj = window.mbGetAccount(accountFilter);
        opening = accObj ? Math.round(Number(accObj.initialBalance) || 0) : 0;
    }

    let sorted = window.mbUrutkanTxKronologis(window.MB_STATE.transactions);

    sorted.forEach(function(tx) {
        if (!tx || String(tx.date || '') >= startISO) return;
        let amt = Math.round(Number(tx.amount) || 0);
        let fee = Math.round(Number(tx.adminFee) || 0);

        if (isAll) {
            if (tx.type === 'income') opening += amt;
            else if (tx.type === 'expense') opening -= amt;
            else if (tx.type === 'transfer' && fee > 0) opening -= fee;
        } else {
            if (tx.type === 'income' && tx.accountId === accountFilter) opening += amt;
            else if (tx.type === 'expense' && tx.accountId === accountFilter) opening -= amt;
            else if (tx.type === 'transfer') {
                if (tx.fromAccountId === accountFilter) opening -= (amt + fee);
                if (tx.toAccountId === accountFilter) opening += amt;
            }
        }
    });

    let running = opening;
    let totDebit = 0, totKredit = 0;
    let rows = [];

    sorted.forEach(function(tx) {
        if (!tx || String(tx.date || '').slice(0, 7) !== ym) return;
        let amt = Math.round(Number(tx.amount) || 0);
        let fee = Math.round(Number(tx.adminFee) || 0);

        if (isAll) {
            if (tx.type === 'income') {
                running += amt;
                totDebit += amt;
                rows.push({
                    txId: tx.id, date: tx.date, time: tx.time || '',
                    type: 'income',
                    accountLabel: tx.accountName || '-',
                    kategoriLabel: tx.categoryName + (tx.subCategory ? (' › ' + tx.subCategory) : ''),
                    desc: tx.desc,
                    debit: amt, kredit: 0, saldo: running, txRef: tx
                });
            } else if (tx.type === 'expense') {
                running -= amt;
                totKredit += amt;
                rows.push({
                    txId: tx.id, date: tx.date, time: tx.time || '',
                    type: 'expense',
                    accountLabel: tx.accountName || '-',
                    kategoriLabel: tx.categoryName + (tx.subCategory ? (' › ' + tx.subCategory) : ''),
                    desc: tx.desc,
                    debit: 0, kredit: amt, saldo: running, txRef: tx
                });
            } else if (tx.type === 'transfer') {
                if (includeTransferAll) {
                    rows.push({
                        txId: tx.id, date: tx.date, time: tx.time || '',
                        type: 'transfer',
                        accountLabel: (tx.fromAccountName || '-') + ' ➔ ' + (tx.toAccountName || '-'),
                        kategoriLabel: 'Transfer Antar Platform',
                        desc: tx.desc + ' (' + window.mbFormatRp(amt) + ')',
                        debit: 0, kredit: 0, saldo: running, txRef: tx
                    });
                }
                if (fee > 0) {
                    running -= fee;
                    totKredit += fee;
                    rows.push({
                        txId: tx.id, date: tx.date, time: tx.time || '',
                        type: 'expense',
                        accountLabel: tx.fromAccountName || '-',
                        kategoriLabel: 'Biaya Admin › Transfer',
                        desc: 'Biaya admin transfer ke ' + (tx.toAccountName || '-'),
                        debit: 0, kredit: fee, saldo: running, txRef: tx
                    });
                }
            }
        } else {
            if (tx.type === 'income' && tx.accountId === accountFilter) {
                running += amt;
                totDebit += amt;
                rows.push({
                    txId: tx.id, date: tx.date, time: tx.time || '',
                    type: 'income',
                    accountLabel: tx.accountName || '-',
                    kategoriLabel: tx.categoryName + (tx.subCategory ? (' › ' + tx.subCategory) : ''),
                    desc: tx.desc,
                    debit: amt, kredit: 0, saldo: running, txRef: tx
                });
            } else if (tx.type === 'expense' && tx.accountId === accountFilter) {
                running -= amt;
                totKredit += amt;
                rows.push({
                    txId: tx.id, date: tx.date, time: tx.time || '',
                    type: 'expense',
                    accountLabel: tx.accountName || '-',
                    kategoriLabel: tx.categoryName + (tx.subCategory ? (' › ' + tx.subCategory) : ''),
                    desc: tx.desc,
                    debit: 0, kredit: amt, saldo: running, txRef: tx
                });
            } else if (tx.type === 'transfer') {
                if (tx.fromAccountId === accountFilter) {
                    let keluar = amt + fee;
                    running -= keluar;
                    totKredit += keluar;
                    rows.push({
                        txId: tx.id, date: tx.date, time: tx.time || '',
                        type: 'transfer',
                        accountLabel: 'Ke ' + (tx.toAccountName || '-'),
                        kategoriLabel: 'Transfer Keluar' + (fee > 0 ? (' (+Admin ' + window.mbFormatRp(fee) + ')') : ''),
                        desc: tx.desc,
                        debit: 0, kredit: keluar, saldo: running, txRef: tx
                    });
                }
                if (tx.toAccountId === accountFilter) {
                    running += amt;
                    totDebit += amt;
                    rows.push({
                        txId: tx.id, date: tx.date, time: tx.time || '',
                        type: 'transfer',
                        accountLabel: 'Dari ' + (tx.fromAccountName || '-'),
                        kategoriLabel: 'Transfer Masuk',
                        desc: tx.desc,
                        debit: amt, kredit: 0, saldo: running, txRef: tx
                    });
                }
            }
        }
    });

    return {
        monthYm: ym,
        accountFilter: isAll ? 'ALL' : accountFilter,
        openingBalance: opening,
        totalDebit: totDebit,
        totalKredit: totKredit,
        closingBalance: running,
        rows: rows
    };
};

/* =========================================================================
   SINKRONISASI MY BANK ➔ MY FOOD ("🍽️ DIMAKAN")
   ========================================================================= */
window.mbKirimMakananKeMyFood = function(txId, dateISO, eatTime, mealCategory, itemsArr) {
    if (!Array.isArray(itemsArr) || itemsArr.length === 0) {
        return { ok: false, err: 'Pilih minimal 1 item makanan untuk dikirim ke My Food.' };
    }
    let tx = (window.MB_STATE.transactions || []).find(function(t) { return t && t.id === txId; });
    if (!tx) return { ok: false, err: 'Transaksi pengeluaran tidak ditemukan.' };

    let tgl = (dateISO && dateISO.length === 10) ? dateISO : (tx.date || window.pgTodayISO());
    let jam = eatTime || tx.time || window.pgJamSekarangHHMM();
    let katMakan = (typeof window.pgNormalisasiKategoriMakan === 'function')
        ? window.pgNormalisasiKategoriMakan(mealCategory)
        : (mealCategory === 'Camilan' ? 'Camilan' : 'Makan');

    let dayLog = window.pgEnsureDayLog(tgl);
    let addedKcal = 0;
    let addedIds = [];

    itemsArr.forEach(function(it, idx) {
        let food = window.pgFindFoodById(it.foodId);
        if (!food) return;
        let calc = window.pgHitungNutrisiPorsi(food, it.qty, it.unitMode || 'satuan');
        if (calc.grams <= 0) return;

        let mealId = 'ml_mb_' + Date.now() + '_' + idx + '_' + Math.floor(Math.random() * 100);
        dayLog.meals.push({
            id: mealId,
            foodId: food.id,
            nama: food.nama,
            mealTime: katMakan,
            time: jam,
            grams: calc.grams,
            porsiText: calc.labelPorsi,
            kcal: calc.kcal,
            p: calc.p,
            c: calc.c,
            f: calc.f,
            fromMyBank: true,
            bankTxId: tx.id
        });
        addedKcal += calc.kcal;
        addedIds.push(mealId);
    });

    if (addedIds.length === 0) return { ok: false, err: 'Jumlah porsi tidak valid.' };

    if (!tx.foodSync || typeof tx.foodSync !== 'object') {
        tx.foodSync = { count: 0, totalKcal: 0, mealIds: [], lastDate: tgl };
    }
    if (!Array.isArray(tx.foodSync.mealIds)) tx.foodSync.mealIds = [];
    tx.foodSync.count += addedIds.length;
    tx.foodSync.totalKcal += addedKcal;
    tx.foodSync.mealIds = tx.foodSync.mealIds.concat(addedIds);
    tx.foodSync.lastDate = tgl;
    tx.foodSync.lastSyncedAt = Date.now();

    window.pgSimpanSemuaData(false);
    window.mbSimpanSemuaData(false);
    return { ok: true, count: addedIds.length, addedKcal: addedKcal, date: tgl };
};

/* =========================================================================
   STORAGE LOCAL + FIREBASE REST SYNC (MY BANK V2 PRIBADI)
   ========================================================================= */
window.mbSimpanSemuaData = function(langsung) {
    window.mbInitDefaultState();
    let payload = {
        version: 2,
        ownerKey: window.pgGetGuruKey(),
        familyId: window.MB_STATE.familyId || null,
        accounts: window.MB_STATE.accounts,
        categories: window.MB_STATE.categories,
        transactions: window.MB_STATE.transactions,
        updatedAt: Date.now()
    };

    try { localStorage.setItem(window.mbLocalKey(), JSON.stringify(payload)); } catch (e) {}
    if (typeof window.pgUpdateSyncStatus === 'function') window.pgUpdateSyncStatus('⏳ Menyimpan...', true);

    let eksekusi = function() {
        let path = 'data_guru/' + window.pgGetGuruKey() + '/my_bank_personal_v2';
        if (typeof window.tulisDataRestFirebase === 'function') {
            Promise.resolve(window.tulisDataRestFirebase(path, payload, 'PUT')).then(function() {
                if (typeof window.pgUpdateSyncStatus === 'function') window.pgUpdateSyncStatus('☁️ Tersimpan', false);
            }).catch(function() {
                if (typeof window.pgUpdateSyncStatus === 'function') window.pgUpdateSyncStatus('💾 Tersimpan Lokal', true);
            });
        } else if (typeof window.pgUpdateSyncStatus === 'function') {
            window.pgUpdateSyncStatus('💾 Tersimpan Lokal', false);
        }
    };

    clearTimeout(window._mbSaveTimer);
    if (langsung) eksekusi();
    else window._mbSaveTimer = setTimeout(eksekusi, 450);
};

window.mbNormalisasiKategoriArr = function(raw) {
    let arr = Array.isArray(raw) ? raw.filter(Boolean) : (raw && typeof raw === 'object' ? Object.values(raw).filter(Boolean) : []);
    arr.forEach(function(c) {
        if (!Array.isArray(c.subs)) {
            c.subs = (c.subs && typeof c.subs === 'object') ? Object.values(c.subs).filter(Boolean) : [];
        }
    });
    return arr;
};

window.mbMuatSemuaData = function(forceRefresh, onDone) {
    window.mbInitDefaultState();

    if (!window.MB_STATE.loadedFromServer) {
        try {
            let raw = localStorage.getItem(window.mbLocalKey());
            if (raw) {
                let d = JSON.parse(raw);
                if (d && Array.isArray(d.accounts) && d.accounts.length > 0) window.MB_STATE.accounts = d.accounts;
                if (d && d.categories) {
                    let exp = window.mbNormalisasiKategoriArr(d.categories.expense);
                    let inc = window.mbNormalisasiKategoriArr(d.categories.income);
                    if (exp.length > 0) window.MB_STATE.categories.expense = exp;
                    if (inc.length > 0) window.MB_STATE.categories.income = inc;
                }
                if (d && Array.isArray(d.transactions)) window.MB_STATE.transactions = d.transactions;
                if (d && d.familyId) window.MB_STATE.familyId = d.familyId;
            }
        } catch (e) {}
    }

    let path = 'data_guru/' + window.pgGetGuruKey() + '/my_bank_personal_v2';
    if (typeof window.bacaDataRestFirebase !== 'function') {
        if (onDone) onDone();
        return;
    }

    if (typeof window.pgUpdateSyncStatus === 'function') window.pgUpdateSyncStatus('🔄 Sinkronisasi...', true);

    window.bacaDataRestFirebase(path, function(val) {
        if (val && typeof val === 'object') {
            if (val.accounts) {
                let accArr = Array.isArray(val.accounts) ? val.accounts.filter(Boolean) : Object.values(val.accounts).filter(Boolean);
                if (accArr.length > 0) window.MB_STATE.accounts = accArr;
            }
            if (val.categories && typeof val.categories === 'object') {
                let exp = window.mbNormalisasiKategoriArr(val.categories.expense);
                let inc = window.mbNormalisasiKategoriArr(val.categories.income);
                if (exp.length > 0) window.MB_STATE.categories.expense = exp;
                if (inc.length > 0) window.MB_STATE.categories.income = inc;
            }
            if (val.transactions) {
                let tArr = Array.isArray(val.transactions) ? val.transactions.filter(Boolean) : Object.values(val.transactions).filter(Boolean);
                tArr.forEach(function(t) {
                    if (t && t.foodSync && t.foodSync.mealIds && !Array.isArray(t.foodSync.mealIds)) {
                        t.foodSync.mealIds = Object.values(t.foodSync.mealIds).filter(Boolean);
                    }
                });
                window.MB_STATE.transactions = tArr;
            }
            if (val.familyId) window.MB_STATE.familyId = val.familyId;

            try {
                localStorage.setItem(window.mbLocalKey(), JSON.stringify({
                    version: 2,
                    ownerKey: window.pgGetGuruKey(),
                    familyId: window.MB_STATE.familyId || null,
                    accounts: window.MB_STATE.accounts,
                    categories: window.MB_STATE.categories,
                    transactions: window.MB_STATE.transactions,
                    updatedAt: val.updatedAt || Date.now()
                }));
            } catch (e) {}
        }
        window.MB_STATE.loadedFromServer = true;
        if (typeof window.pgUpdateSyncStatus === 'function') window.pgUpdateSyncStatus('☁️ Tersinkron', false);
        if (onDone) onDone();
    }, function() {
        if (typeof window.pgUpdateSyncStatus === 'function') window.pgUpdateSyncStatus('💾 Mode Lokal', true);
        if (onDone) onDone();
    }, { forceRefresh: Boolean(forceRefresh), ttlMs: forceRefresh ? 0 : 45000 });
};