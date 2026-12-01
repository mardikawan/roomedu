/* =========================================================================
   MY SIDE HUSTLE — CORE ENGINE (REKAP LES PRIVAT, TARGET, KALENDER, AGENDA)
   Mendukung target kehadiran berbeda per siswa, siklus paket lintas bulan
   (habis di tengah bulan), notifikasi paket habis, & sinkronisasi Firebase
   ========================================================================= */

window.SH_DEFAULT_SETTINGS = {
    brandTitle: 'Les Privat Mahardika',
    brandTagline: 'Belajar Sepenuh Hati, Bertumbuh Setiap Hari.',
    brandAddress: 'Batam, Kepulauan Riau',
    brandContact: '',
    tutorName: 'Mahardika Wiryawan, S.Pd',
    tutorRole: 'Pengajar / Pembimbing',
    badgeLabel: 'REKAP LES PRIVAT',
    logoDataUrl: '',
    logoStyle: 'dark'
};

window.SH_STATE = {
    loadedFromServer: false,
    selectedMonth: '',
    settings: Object.assign({}, window.SH_DEFAULT_SETTINGS),
    students: [],
    sessions: []
};

window.shInitDefaultState = function() {
    if (!window.SH_STATE.selectedMonth) {
        window.SH_STATE.selectedMonth = window.pgTodayISO().slice(0, 7);
    }
    if (!window.SH_STATE.settings || typeof window.SH_STATE.settings !== 'object') {
        window.SH_STATE.settings = Object.assign({}, window.SH_DEFAULT_SETTINGS);
    } else {
        window.SH_STATE.settings = Object.assign({}, window.SH_DEFAULT_SETTINGS, window.SH_STATE.settings);
    }
    if (!Array.isArray(window.SH_STATE.students)) window.SH_STATE.students = [];
    if (!Array.isArray(window.SH_STATE.sessions)) window.SH_STATE.sessions = [];
};

window.shLocalKey = function() {
    return 'pg_my_side_hustle_' + window.pgGetGuruKey();
};

window.shFormatRp = function(num) {
    let n = Math.round(Number(num) || 0);
    return 'Rp ' + Math.abs(n).toLocaleString('id-ID');
};

window.shGetStudent = function(studentId) {
    window.shInitDefaultState();
    return window.SH_STATE.students.find(function(s) { return s && s.id === studentId; }) || null;
};

window.shUrutkanSesi = function(list) {
    return (list || []).slice().sort(function(a, b) {
        let cD = String(a.date || '').localeCompare(String(b.date || ''));
        if (cD !== 0) return cD;
        let cT = String(a.time || '').localeCompare(String(b.time || ''));
        if (cT !== 0) return cT;
        return (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0);
    });
};

window.shGetSessionsByStudent = function(studentId, cycleNo) {
    window.shInitDefaultState();
    let list = window.SH_STATE.sessions.filter(function(x) {
        if (!x || x.studentId !== studentId) return false;
        if (cycleNo !== undefined && cycleNo !== null && cycleNo !== 'ALL') {
            return (Number(x.cycleNo) || 1) === Number(cycleNo);
        }
        return true;
    });
    return window.shUrutkanSesi(list);
};

window.SH_BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

window.shFormatLabelBulanPeriode = function(student, cycleOverride, withYear) {
    if (!student) return '-';
    let cycleNo = (cycleOverride !== undefined && cycleOverride !== null)
        ? Number(cycleOverride)
        : Math.max(1, Number(student.activeCycleNo) || 1);
    let list = window.shGetSessionsByStudent(student.id, cycleNo);

    let parseYM = function(iso) {
        let p = String(iso || '').slice(0, 10).split('-');
        return {
            y: parseInt(p[0], 10) || new Date().getFullYear(),
            m: Math.max(0, Math.min(11, (parseInt(p[1], 10) || (new Date().getMonth() + 1)) - 1))
        };
    };

    if (list.length === 0) {
        let fallbackIso = (cycleNo === 1 && student.tglMulai)
            ? student.tglMulai
            : (window.SH_STATE.selectedMonth ? (window.SH_STATE.selectedMonth + '-01') : window.pgTodayISO());
        let f = parseYM(fallbackIso);
        return window.SH_BULAN_PENDEK[f.m] + (withYear ? (' ' + f.y) : '');
    }

    let a = parseYM(list[0].date);
    let b = parseYM(list[list.length - 1].date);
    let mA = window.SH_BULAN_PENDEK[a.m];
    let mB = window.SH_BULAN_PENDEK[b.m];

    if (a.y === b.y && a.m === b.m) {
        return mA + (withYear ? (' ' + a.y) : '');
    }
    if (a.y === b.y) {
        return mA + '-' + mB + (withYear ? (' ' + a.y) : '');
    }
    return withYear ? (mA + ' ' + a.y + '-' + mB + ' ' + b.y) : (mA + '-' + mB);
};

window.shHitungProgresSiswa = function(student, cycleOverride) {
    if (!student) {
        return {
            cycleNo: 1, target: 8, hadir: 0, sisa: 8, pct: 0,
            isHabis: false, isOver: false, sessions: [], firstDate: '', lastDate: '',
            periodLabel: '-', periodLabelFull: '-'
        };
    }
    let cycleNo = (cycleOverride !== undefined && cycleOverride !== null)
        ? Number(cycleOverride)
        : Math.max(1, Number(student.activeCycleNo) || 1);
    let target = Math.max(1, parseInt(student.targetPertemuan, 10) || 8);
    let list = window.shGetSessionsByStudent(student.id, cycleNo);
    let hadir = list.length;
    let sisa = Math.max(0, target - hadir);
    let pct = Math.min(100, Math.round((hadir / target) * 100));
    let firstDate = list.length > 0 ? list[0].date : '';
    let lastDate = list.length > 0 ? list[list.length - 1].date : '';
    let periodLabel = window.shFormatLabelBulanPeriode(student, cycleNo, false);
    let periodLabelFull = window.shFormatLabelBulanPeriode(student, cycleNo, true);

    return {
        cycleNo: cycleNo,
        target: target,
        hadir: hadir,
        sisa: sisa,
        pct: pct,
        isHabis: (hadir >= target),
        isOver: (hadir > target),
        sessions: list,
        firstDate: firstDate,
        lastDate: lastDate,
        periodLabel: periodLabel,
        periodLabelFull: periodLabelFull
    };
};

window.shDaftarSiswaPertemuanHabis = function() {
    window.shInitDefaultState();
    let res = [];
    window.SH_STATE.students.forEach(function(st) {
        if (!st || st.status === 'nonaktif') return;
        let prog = window.shHitungProgresSiswa(st);
        if (prog.isHabis) {
            res.push({ student: st, prog: prog });
        }
    });
    return res;
};

/* =========================================================================
   CRUD MURID, SIKLUS PAKET BARU, & CENTANG JADWAL + AGENDA KALENDER
   ========================================================================= */
window.shSimpanMurid = function(data) {
    window.shInitDefaultState();
    let nama = String(data.nama || '').trim();
    let target = parseInt(data.targetPertemuan, 10);
    if (!nama) return { ok: false, err: 'Nama siswa wajib diisi.' };
    if (isNaN(target) || target < 1 || target > 100) return { ok: false, err: 'Target kehadiran harus antara 1 sampai 100 pertemuan.' };

    let existing = data.id ? window.shGetStudent(data.id) : null;
    if (existing) {
        existing.nama = nama;
        existing.kelasProgram = String(data.kelasProgram || '').trim();
        existing.ortuWa = String(data.ortuWa || '').trim();
        existing.targetPertemuan = target;
        existing.tarifPaket = Math.max(0, Math.round(Number(data.tarifPaket) || 0));
        existing.jadwalRutin = String(data.jadwalRutin || '').trim();
        existing.tglMulai = data.tglMulai || existing.tglMulai || window.pgTodayISO();
        existing.status = (data.status === 'nonaktif') ? 'nonaktif' : 'aktif';
        existing.updatedAt = Date.now();
        window.shSimpanSemuaData(true);
        return { ok: true, student: existing, isEdit: true };
    }

    let newStudent = {
        id: 'shs_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        nama: nama,
        kelasProgram: String(data.kelasProgram || 'Les Privat').trim(),
        ortuWa: String(data.ortuWa || '').trim(),
        targetPertemuan: target,
        tarifPaket: Math.max(0, Math.round(Number(data.tarifPaket) || 0)),
        jadwalRutin: String(data.jadwalRutin || '').trim(),
        tglMulai: data.tglMulai || window.pgTodayISO(),
        activeCycleNo: 1,
        status: 'aktif',
        createdAt: Date.now(),
        updatedAt: Date.now()
    };
    window.SH_STATE.students.push(newStudent);
    window.shSimpanSemuaData(true);
    return { ok: true, student: newStudent, isEdit: false };
};

window.shHapusMurid = function(studentId) {
    window.shInitDefaultState();
    window.SH_STATE.students = window.SH_STATE.students.filter(function(s) { return s && s.id !== studentId; });
    window.SH_STATE.sessions = window.SH_STATE.sessions.filter(function(x) { return x && x.studentId !== studentId; });
    window.shSimpanSemuaData(true);
};

window.shMulaiPaketBaruSiswa = function(studentId) {
    let st = window.shGetStudent(studentId);
    if (!st) return { ok: false, err: 'Siswa tidak ditemukan.' };
    st.activeCycleNo = (Number(st.activeCycleNo) || 1) + 1;
    st.updatedAt = Date.now();
    window.shSimpanSemuaData(true);
    return { ok: true, cycleNo: st.activeCycleNo };
};

window.shSimpanSesiPertemuan = function(data) {
    window.shInitDefaultState();
    let st = window.shGetStudent(data.studentId);
    if (!st) return { ok: false, err: 'Pilih siswa terlebih dahulu.' };

    let dateISO = String(data.date || '').slice(0, 10);
    if (!dateISO || dateISO.length !== 10) return { ok: false, err: 'Tanggal pertemuan tidak valid.' };

    let timeStr = String(data.time || '16:00').trim();
    let agenda = String(data.agenda || '').trim();
    let catatan = String(data.catatan || '').trim();
    let cycleNo = Math.max(1, Number(data.cycleNo) || Number(st.activeCycleNo) || 1);

    if (data.id) {
        let old = window.SH_STATE.sessions.find(function(x) { return x && x.id === data.id; });
        if (old) {
            old.date = dateISO;
            old.time = timeStr;
            old.agenda = agenda;
            old.catatan = catatan;
            old.updatedAt = Date.now();
            window.shSimpanSemuaData(false);
            return { ok: true, session: old, prog: window.shHitungProgresSiswa(st, cycleNo), newlyCompleted: false };
        }
    }

    let beforeProg = window.shHitungProgresSiswa(st, cycleNo);
    let sesiBaru = {
        id: 'shj_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        studentId: st.id,
        cycleNo: cycleNo,
        date: dateISO,
        time: timeStr,
        agenda: agenda || 'Pertemuan Les Privat',
        catatan: catatan,
        createdAt: Date.now()
    };
    window.SH_STATE.sessions.push(sesiBaru);
    window.shSimpanSemuaData(false);

    let afterProg = window.shHitungProgresSiswa(st, cycleNo);
    let newlyCompleted = (!beforeProg.isHabis && afterProg.isHabis);
    return { ok: true, session: sesiBaru, prog: afterProg, newlyCompleted: newlyCompleted };
};

window.shHapusSesiPertemuan = function(sessionId) {
    window.shInitDefaultState();
    window.SH_STATE.sessions = window.SH_STATE.sessions.filter(function(x) { return x && x.id !== sessionId; });
    window.shSimpanSemuaData(false);
};

/* =========================================================================
   STORAGE LOCAL + FIREBASE REST SYNC (MY SIDE HUSTLE)
   ========================================================================= */
window.shSimpanSemuaData = function(langsung) {
    window.shInitDefaultState();
    let payload = {
        settings: window.SH_STATE.settings,
        students: window.SH_STATE.students,
        sessions: window.SH_STATE.sessions,
        updatedAt: Date.now()
    };

    try { localStorage.setItem(window.shLocalKey(), JSON.stringify(payload)); } catch (e) {}
    if (typeof window.pgUpdateSyncStatus === 'function') window.pgUpdateSyncStatus('⏳ Menyimpan...', true);

    let eksekusi = function() {
        let path = 'data_guru/' + window.pgGetGuruKey() + '/my_side_hustle';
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

    clearTimeout(window._shSaveTimer);
    if (langsung) eksekusi();
    else window._shSaveTimer = setTimeout(eksekusi, 450);
};

window.shMuatSemuaData = function(forceRefresh, onDone) {
    window.shInitDefaultState();

    if (!window.SH_STATE.loadedFromServer) {
        try {
            let raw = localStorage.getItem(window.shLocalKey());
            if (raw) {
                let d = JSON.parse(raw);
                if (d && d.settings && typeof d.settings === 'object') {
                    window.SH_STATE.settings = Object.assign({}, window.SH_DEFAULT_SETTINGS, d.settings);
                }
                if (d && Array.isArray(d.students)) window.SH_STATE.students = d.students;
                if (d && Array.isArray(d.sessions)) window.SH_STATE.sessions = d.sessions;
            }
        } catch (e) {}
    }

    let path = 'data_guru/' + window.pgGetGuruKey() + '/my_side_hustle';
    if (typeof window.bacaDataRestFirebase !== 'function') {
        if (onDone) onDone();
        return;
    }

    if (typeof window.pgUpdateSyncStatus === 'function') window.pgUpdateSyncStatus('🔄 Sinkronisasi...', true);

    window.bacaDataRestFirebase(path, function(val) {
        if (val && typeof val === 'object') {
            if (val.settings && typeof val.settings === 'object') {
                window.SH_STATE.settings = Object.assign({}, window.SH_DEFAULT_SETTINGS, val.settings);
            }
            if (val.students) {
                window.SH_STATE.students = Array.isArray(val.students)
                    ? val.students.filter(Boolean)
                    : Object.values(val.students).filter(Boolean);
            }
            if (val.sessions) {
                window.SH_STATE.sessions = Array.isArray(val.sessions)
                    ? val.sessions.filter(Boolean)
                    : Object.values(val.sessions).filter(Boolean);
            }
            try {
                localStorage.setItem(window.shLocalKey(), JSON.stringify({
                    settings: window.SH_STATE.settings,
                    students: window.SH_STATE.students,
                    sessions: window.SH_STATE.sessions,
                    updatedAt: val.updatedAt || Date.now()
                }));
            } catch (e) {}
        }
        window.SH_STATE.loadedFromServer = true;
        if (typeof window.pgUpdateSyncStatus === 'function') window.pgUpdateSyncStatus('☁️ Tersinkron', false);
        if (onDone) onDone();
    }, function() {
        if (typeof window.pgUpdateSyncStatus === 'function') window.pgUpdateSyncStatus('💾 Mode Lokal', true);
        if (onDone) onDone();
    }, { forceRefresh: Boolean(forceRefresh), ttlMs: forceRefresh ? 0 : 45000 });
};