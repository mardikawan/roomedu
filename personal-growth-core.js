/* =========================================================================
   PERSONAL GROWTH HUB — CORE ENGINE (DATA, KATALOG MAKANAN, & KALKULATOR)
   Menghitung BMR (Mifflin-St Jeor & Katch-McArdle), TDEE, Body Fat US Navy,
   LBM, BMI, Target BB, Durasi Tidur, Kalori Olahraga, & Sinkronisasi Cloud
   ========================================================================= */

window.PG_STATE = {
    activeMenu: 'nutrisi',
    selectedDate: '',
    rekapRange: 7,
    loadedFromServer: false,
    profile: {
        gender: 'L',
        age: 25,
        heightCm: 170,
        weightKg: 70,
        targetWeightKg: 65,
        neckCm: 37,
        waistCm: 84,
        hipCm: 95,
        activityFactor: 1.55,
        goalDeltaKcal: -400,
        proteinPerKg: 1.8,
        fatPct: 25,
        waterTargetMl: 2500,
        sleepTargetHours: 7.5
    },
    customFoods: [],
    dailyLogs: {},
    progressCalendar: {}
};

// Menggunakan database gabungan 1.590 makanan dari personal-growth-foods.js
window.PG_DEFAULT_FOODS = Array.isArray(window.PG_DEFAULT_FOODS) ? window.PG_DEFAULT_FOODS : [];

// Katalog Ekstensif My Workout & Nilai METs
window.PG_WORKOUT_DB = {
    gym: {
        dada: { label: 'Dada (Chest)', moves: ['Barbell Bench Press', 'Dumbbell Bench Press', 'Incline Press', 'Chest Fly', 'Push Up', 'Cable Crossover'] },
        punggung: { label: 'Punggung (Back)', moves: ['Lat Pulldown', 'Barbell Row', 'Pull Up', 'Deadlift', 'Seated Cable Row', 'T-Bar Row'] },
        kaki: { label: 'Kaki (Legs)', moves: ['Barbell Squat', 'Leg Press', 'Romanian Deadlift', 'Leg Extension', 'Leg Curl', 'Calf Raise', 'Lunges'] },
        bahu: { label: 'Bahu (Shoulders)', moves: ['Overhead Press', 'Lateral Raise', 'Front Raise', 'Face Pull', 'Shrugs'] },
        lengan: { label: 'Lengan (Arms)', moves: ['Barbell Bicep Curl', 'Dumbbell Curl', 'Tricep Pushdown', 'Skull Crusher', 'Hammer Curl'] },
        core: { label: 'Perut (Core)', moves: ['Crunch', 'Plank', 'Hanging Leg Raise', 'Russian Twist', 'Ab Roller'] }
    },
    sports: [
        { id: 'sp_badminton', nama: 'Badminton', mets: 7.0 },
        { id: 'sp_padel', nama: 'Padel / Tenis Lapangan', mets: 7.5 },
        { id: 'sp_pingpong', nama: 'Tenis Meja / Pingpong', mets: 4.5 },
        { id: 'sp_basketball', nama: 'Bola Basket', mets: 8.0 },
        { id: 'sp_futsal', nama: 'Futsal / Sepak Bola', mets: 8.5 },
        { id: 'sp_volleyball', nama: 'Bola Voli', mets: 6.0 },
        { id: 'sp_martialarts', nama: 'Muay Thai / Tinju / Bela Diri', mets: 9.5 }
    ],
    cardio: [
        { id: 'cd_treadmill', nama: 'Treadmill', mets: 5.5 },
        { id: 'cd_jogging', nama: 'Jogging / Lari Santai', mets: 7.5 },
        { id: 'cd_running', nama: 'Lari Cepat (> 10 km/h)', mets: 9.8 },
        { id: 'cd_swimming', nama: 'Berenang', mets: 6.0 },
        { id: 'cd_cycling_out', nama: 'Bersepeda', mets: 6.5 },
        { id: 'cd_cycling_stat', nama: 'Sepeda Statis', mets: 5.5 },
        { id: 'cd_hiit', nama: 'HIIT / Crossfit', mets: 9.0 },
        { id: 'cd_walking', nama: 'Jalan Kaki', mets: 3.5 },
        { id: 'cd_yoga', nama: 'Yoga / Pilates', mets: 2.5 }
    ]
};

window.pgAmbilSemuaWorkout = function() {
    let gabung = [];
    if (window.PG_WORKOUT_DB.gym) {
        Object.keys(window.PG_WORKOUT_DB.gym).forEach(k => {
            let part = window.PG_WORKOUT_DB.gym[k];
            part.moves.forEach(m => {
                gabung.push({ id: 'gym_' + k + '_' + m.replace(/\s+/g, '_').toLowerCase(), nama: m + ' (' + part.label + ')', mets: 5.0, isGym: true });
            });
        });
    }
    gabung = gabung.concat(window.PG_WORKOUT_DB.sports).concat(window.PG_WORKOUT_DB.cardio);
    return gabung;
};

window.pgGetGuruKey = function() {
    return (window.guruAktif || sessionStorage.getItem('guruTarget') || sessionStorage.getItem('username') || 'mahardika')
        .toString().trim().toLowerCase();
};

window.pgLocalKey = function() {
    return 'pg_personal_growth_hub_' + window.pgGetGuruKey();
};

window.pgEsc = function(str) {
    return String(str === undefined || str === null ? '' : str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
};

window.pgTodayISO = function() {
    let d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

window.pgOffsetISO = function(daysOffset, baseIso) {
    let d;
    if (baseIso && /^\d{4}-\d{2}-\d{2}/.test(baseIso)) {
        let p = baseIso.slice(0, 10).split('-');
        d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
    } else {
        d = new Date();
    }
    d.setDate(d.getDate() + (parseInt(daysOffset, 10) || 0));
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

window.pgFormatTglID = function(isoStr, pendek) {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}/.test(isoStr)) return isoStr || '-';
    let p = isoStr.slice(0, 10).split('-');
    let dt = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
    try {
        if (pendek) return dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
        return dt.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
        return isoStr;
    }
};

window.pgGetAllFoods = function() {
    let custom = Array.isArray(window.PG_STATE.customFoods) ? window.PG_STATE.customFoods : [];
    return custom.concat(window.PG_DEFAULT_FOODS);
};

window.pgFindFoodById = function(foodId) {
    return window.pgGetAllFoods().find(function(f) { return f && f.id === foodId; }) || null;
};

window.pgEnsureDayLog = function(isoDate) {
    let key = (isoDate && /^\d{4}-\d{2}-\d{2}/.test(isoDate)) ? isoDate.slice(0, 10) : window.pgTodayISO();
    if (!window.PG_STATE.dailyLogs || typeof window.PG_STATE.dailyLogs !== 'object') {
        window.PG_STATE.dailyLogs = {};
    }
    if (!window.PG_STATE.dailyLogs[key]) {
        window.PG_STATE.dailyLogs[key] = {
            date: key,
            meals: [],
            workouts: [],
            waterMl: 0,
            weightKg: '',
            sleep: { bed: '', wake: '', durationHours: null, quality: 'Baik', confirmed: false, note: '' },
            note: ''
        };
    }
    let log = window.PG_STATE.dailyLogs[key];
    if (!Array.isArray(log.meals)) log.meals = log.meals ? Object.values(log.meals).filter(Boolean) : [];
    if (!Array.isArray(log.workouts)) log.workouts = log.workouts ? Object.values(log.workouts).filter(Boolean) : [];
    if (!log.sleep || typeof log.sleep !== 'object') {
        log.sleep = { bed: '', wake: '', durationHours: null, quality: 'Baik', confirmed: false, note: '' };
    }
    if (typeof log.sleep.confirmed !== 'boolean') {
        log.sleep.confirmed = false;
    }
    if (typeof log.waterMl !== 'number' || isNaN(log.waterMl)) log.waterMl = Number(log.waterMl) || 0;
    return log;
};

/* =========================================================================
   KALKULATOR METRIK TUBUH: BMI, BMR, TDEE, BODY FAT (US NAVY), LBM, TARGET
   ========================================================================= */
window.pgHitungDurasiTidur = function(bedStr, wakeStr) {
    if (!bedStr || !wakeStr || bedStr.indexOf(':') === -1 || wakeStr.indexOf(':') === -1) {
        return { hours: 0, text: '-' };
    }
    let bP = bedStr.split(':').map(Number);
    let wP = wakeStr.split(':').map(Number);
    if (isNaN(bP[0]) || isNaN(bP[1]) || isNaN(wP[0]) || isNaN(wP[1])) return { hours: 0, text: '-' };

    let bMin = (bP[0] * 60) + bP[1];
    let wMin = (wP[0] * 60) + wP[1];
    if (wMin <= bMin) wMin += 1440;
    let diff = wMin - bMin;
    let jam = Math.floor(diff / 60);
    let mnt = diff % 60;
    return {
        hours: Number((diff / 60).toFixed(2)),
        text: jam + ' jam ' + (mnt > 0 ? (mnt + ' mnt') : '')
    };
};

window.pgHitungKaloriOlahraga = function(mets, durasiMenit, beratKg) {
    let m = Number(mets) || 4;
    let d = Number(durasiMenit) || 0;
    let bb = Number(beratKg) || Number(window.PG_STATE.profile.weightKg) || 70;
    if (d <= 0) return 0;
    return Math.round((m * 3.5 * bb / 200) * d);
};

window.pgAmbilBeratTerkini = function() {
    let logs = window.PG_STATE.dailyLogs || {};
    let dates = Object.keys(logs).sort().reverse();
    for (let i = 0; i < dates.length; i++) {
        let w = parseFloat(logs[dates[i]] && logs[dates[i]].weightKg);
        if (!isNaN(w) && w >= 25 && w <= 250) return w;
    }
    return Number(window.PG_STATE.profile.weightKg) || 70;
};

window.pgHitungMetrikTubuh = function(profOverride) {
    let p = Object.assign({}, window.PG_STATE.profile, profOverride || {});
    let gender = (p.gender === 'P') ? 'P' : 'L';
    let age = Math.max(10, Math.min(100, Number(p.age) || 25));
    let h = Math.max(100, Math.min(230, Number(p.heightCm) || 170));
    let w = Math.max(25, Math.min(250, Number(p.weightKg) || 70));
    let targetW = Math.max(25, Math.min(250, Number(p.targetWeightKg) || w));
    let neck = Number(p.neckCm) || 0;
    let waist = Number(p.waistCm) || 0;
    let hip = Number(p.hipCm) || 0;
    let act = Number(p.activityFactor) || 1.55;
    let delta = Number(p.goalDeltaKcal);
    if (isNaN(delta)) delta = -400;

    // 1. BMI & Kategori (Standar Asia-Pasifik & WHO)
    let hMeter = h / 100;
    let bmi = w / (hMeter * hMeter);
    let bmiKat = 'Normal';
    let bmiCls = 'teal';
    if (bmi < 18.5) { bmiKat = 'Kurus (Underweight)'; bmiCls = 'blue'; }
    else if (bmi < 23.0) { bmiKat = 'Normal Ideal'; bmiCls = 'teal'; }
    else if (bmi < 25.0) { bmiKat = 'Berlebih Ringan (Asia)'; bmiCls = 'amber'; }
    else if (bmi < 30.0) { bmiKat = 'Overweight / Pra-Obes'; bmiCls = 'amber'; }
    else { bmiKat = 'Obesitas'; bmiCls = 'red'; }

    // 2. US Navy Body Fat %
    let bodyFatPct = null;
    if (gender === 'L' && neck > 0 && waist > neck + 2) {
        let den = 1.0324 - (0.19077 * Math.log10(waist - neck)) + (0.15456 * Math.log10(h));
        if (den > 0) bodyFatPct = (495 / den) - 450;
    } else if (gender === 'P' && neck > 0 && hip > 0 && (waist + hip) > neck + 2) {
        let den = 1.29579 - (0.35004 * Math.log10(waist + hip - neck)) + (0.22100 * Math.log10(h));
        if (den > 0) bodyFatPct = (495 / den) - 450;
    }
    if (bodyFatPct !== null && (isNaN(bodyFatPct) || bodyFatPct < 3 || bodyFatPct > 65)) {
        bodyFatPct = null;
    }

    let bfKat = 'Belum diukur';
    if (bodyFatPct !== null) {
        if (gender === 'L') {
            if (bodyFatPct < 6) bfKat = 'Lemak Esensial';
            else if (bodyFatPct < 14) bfKat = 'Atletis';
            else if (bodyFatPct < 18) bfKat = 'Bugar (Fitness)';
            else if (bodyFatPct < 25) bfKat = 'Rata-rata';
            else bfKat = 'Tinggi';
        } else {
            if (bodyFatPct < 14) bfKat = 'Lemak Esensial';
            else if (bodyFatPct < 21) bfKat = 'Atletis';
            else if (bodyFatPct < 25) bfKat = 'Bugar (Fitness)';
            else if (bodyFatPct < 32) bfKat = 'Rata-rata';
            else bfKat = 'Tinggi';
        }
    }

    // 3. Lean Body Mass & Fat Mass
    let fatMassKg = bodyFatPct !== null ? (w * (bodyFatPct / 100)) : null;
    let lbmKg = fatMassKg !== null ? (w - fatMassKg) : null;

    // 4. BMR (Mifflin-St Jeor + Katch-McArdle)
    let bmrMifflin = (10 * w) + (6.25 * h) - (5 * age) + (gender === 'L' ? 5 : -161);
    let bmrKatch = lbmKg !== null ? (370 + (21.6 * lbmKg)) : null;
    let bmrUtama = bmrKatch !== null ? Math.round((bmrMifflin + bmrKatch) / 2) : Math.round(bmrMifflin);

    // 5. TDEE & Target Kalori Harian
    let tdee = Math.round(bmrUtama * act);
    let minSafe = gender === 'L' ? 1400 : 1200;
    let targetKcal = Math.max(minSafe, Math.round(tdee + delta));

    // 6. Target Makronutrien (Gram)
    let protPerKg = Math.max(0.8, Math.min(3.0, Number(p.proteinPerKg) || 1.8));
    let fatPct = Math.max(15, Math.min(45, Number(p.fatPct) || 25));
    let targetProteinG = Math.round(w * protPerKg);
    let targetFatG = Math.round((targetKcal * (fatPct / 100)) / 9);
    let sisaKcalCarbs = Math.max(0, targetKcal - (targetProteinG * 4) - (targetFatG * 9));
    let targetCarbG = Math.round(sisaKcalCarbs / 4);

    // 7. Estimasi Mencapai Target BB (1 kg lemak tubuh ~ 7.700 kkal)
    let selisihBB = Number((targetW - w).toFixed(1));
    let estHari = null;
    let estTanggal = '-';
    if (Math.abs(selisihBB) >= 0.1 && delta !== 0) {
        let arahCocok = (selisihBB < 0 && delta < 0) || (selisihBB > 0 && delta > 0);
        if (arahCocok) {
            estHari = Math.ceil((Math.abs(selisihBB) * 7700) / Math.abs(delta));
            estTanggal = window.pgFormatTglID(window.pgOffsetISO(estHari, window.pgTodayISO()), true) + ' (' + Math.ceil(estHari / 7) + ' mgg)';
        }
    }

    return {
        bmi: Number(bmi.toFixed(1)),
        bmiKat: bmiKat,
        bmiCls: bmiCls,
        bodyFatPct: bodyFatPct !== null ? Number(bodyFatPct.toFixed(1)) : null,
        bfKat: bfKat,
        lbmKg: lbmKg !== null ? Number(lbmKg.toFixed(1)) : null,
        fatMassKg: fatMassKg !== null ? Number(fatMassKg.toFixed(1)) : null,
        bmrMifflin: Math.round(bmrMifflin),
        bmrKatch: bmrKatch !== null ? Math.round(bmrKatch) : null,
        bmrUtama: bmrUtama,
        tdee: tdee,
        targetKcal: targetKcal,
        targetProteinG: targetProteinG,
        targetCarbG: targetCarbG,
        targetFatG: targetFatG,
        selisihBB: selisihBB,
        estHari: estHari,
        estTanggal: estTanggal,
        waterTargetMl: Number(p.waterTargetMl) || 2500,
        sleepTargetHours: Number(p.sleepTargetHours) || 7.5
    };
};

window.pgNormalisasiKategoriMakan = function(val) {
    return (String(val || '').trim().toLowerCase() === 'camilan') ? 'Camilan' : 'Makan';
};

window.pgJamSekarangHHMM = function() {
    let d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
};

window.pgHitungRingkasanHari = function(isoDate) {
    let log = window.pgEnsureDayLog(isoDate);
    let totKcal = 0, totP = 0, totC = 0, totF = 0;
    let perMeal = { Makan: 0, Camilan: 0 };

    (log.meals || []).forEach(function(m) {
        let k = Number(m.kcal) || 0;
        totKcal += k;
        totP += Number(m.p) || 0;
        totC += Number(m.c) || 0;
        totF += Number(m.f) || 0;
        let slot = window.pgNormalisasiKategoriMakan(m.mealTime);
        perMeal[slot] = (perMeal[slot] || 0) + k;
    });

    let burnedKcal = 0;
    let totalWorkoutMin = 0;
    (log.workouts || []).forEach(function(w) {
        burnedKcal += Number(w.kcal) || 0;
        totalWorkoutMin += Number(w.minutes) || 0;
    });

    let sleepConfirmed = Boolean(log.sleep && log.sleep.confirmed);
    let sleepHours = 0;
    let sleepText = 'Belum dikonfirmasi';

    if (sleepConfirmed) {
        let manualHrs = parseFloat(log.sleep.durationHours);
        if (!isNaN(manualHrs) && manualHrs > 0) {
            sleepHours = Number(manualHrs.toFixed(2));
            let jamM = Math.floor(sleepHours);
            let mntM = Math.round((sleepHours - jamM) * 60);
            sleepText = jamM + ' jam' + (mntM > 0 ? (' ' + mntM + ' mnt') : '');
        } else {
            let calcSl = window.pgHitungDurasiTidur(log.sleep.bed, log.sleep.wake);
            sleepHours = calcSl.hours;
            sleepText = calcSl.text;
        }
    }

    return {
        kcalIn: Math.round(totKcal),
        p: Number(totP.toFixed(1)),
        c: Number(totC.toFixed(1)),
        f: Number(totF.toFixed(1)),
        burnedKcal: Math.round(burnedKcal),
        netKcal: Math.round(totKcal - burnedKcal),
        workoutMin: totalWorkoutMin,
        waterMl: Number(log.waterMl) || 0,
        sleepConfirmed: sleepConfirmed,
        sleepHours: sleepHours,
        sleepText: sleepText,
        perMeal: perMeal,
        mealCount: (log.meals || []).length
    };
};

/* =========================================================================
   STORAGE LOCAL + FIREBASE REST SYNC (PRIVAT KHUSUS ADMIN)
   ========================================================================= */
window.pgUpdateSyncStatus = function(txt, isWarn) {
    let el = document.getElementById('pg-sync-status');
    if (!el) return;
    el.innerText = txt;
    el.style.background = isWarn ? '#fef3c7' : '#ecfdf5';
    el.style.color = isWarn ? '#b45309' : '#047857';
    el.style.borderColor = isWarn ? '#fcd34d' : '#a7f3d0';
};

window.pgSinkronKalenderProgres = function(autoSave) {
    if (!window.PG_STATE.progressCalendar || typeof window.PG_STATE.progressCalendar !== 'object') {
        window.PG_STATE.progressCalendar = {};
    }
    let todayISO = window.pgTodayISO();
    let logs = window.PG_STATE.dailyLogs || {};
    let adaPerubahan = false;

    Object.keys(logs).sort().forEach(function(iso) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;
        // Hanya kunci hari yang sudah melewati pukul 00.00 (sebelum hari ini)
        if (iso >= todayISO) return;
        // Read-only: jika sudah pernah di-generate, tidak ditimpa/diedit lagi
        if (window.PG_STATE.progressCalendar[iso] && window.PG_STATE.progressCalendar[iso].locked) return;

        let rawLog = logs[iso];
        if (!rawLog) return;
        let sum = window.pgHitungRingkasanHari(iso);
        if (sum.kcalIn <= 0 && sum.burnedKcal <= 0) return;

        let bb = parseFloat(rawLog.weightKg) || window.pgAmbilBeratTerkini();
        let met = window.pgHitungMetrikTubuh({ weightKg: bb });
        let kcalIn = sum.kcalIn;
        let kcalOut = met.tdee + sum.burnedKcal;
        let delta = Math.round(kcalIn - kcalOut);

        window.PG_STATE.progressCalendar[iso] = {
            date: iso,
            kcalIn: kcalIn,
            tdee: met.tdee,
            burnedKcal: sum.burnedKcal,
            kcalOut: kcalOut,
            delta: delta,
            locked: true,
            generatedAt: Date.now()
        };
        adaPerubahan = true;
    });

    if (adaPerubahan && autoSave) {
        window.pgSimpanSemuaData(false);
    }
    return adaPerubahan;
};

window.pgJadwalkanAutoProgresTengahMalam = function() {
    clearTimeout(window._pgMidnightTimer);
    let now = new Date();
    let nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 2, 0);
    let waitMs = Math.max(1000, nextMidnight.getTime() - now.getTime());

    window._pgMidnightTimer = setTimeout(function() {
        let berubah = window.pgSinkronKalenderProgres(true);
        if (berubah && typeof window.pgRenderActiveView === 'function') {
            window.pgRenderActiveView();
        }
        if (document.getElementById('pg-progres-modal') && typeof window.pgRenderIsiModalProgres === 'function') {
            window.pgRenderIsiModalProgres();
        }
        window.pgJadwalkanAutoProgresTengahMalam();
    }, waitMs);
};

window.pgSimpanSemuaData = function(langsung) {
    let payload = {
        profile: window.PG_STATE.profile,
        customFoods: window.PG_STATE.customFoods || [],
        dailyLogs: window.PG_STATE.dailyLogs || {},
        progressCalendar: window.PG_STATE.progressCalendar || {},
        updatedAt: Date.now()
    };

    try {
        localStorage.setItem(window.pgLocalKey(), JSON.stringify(payload));
    } catch (e) {}

    window.pgUpdateSyncStatus('⏳ Menyimpan...', true);

    let eksekusi = function() {
        let path = 'data_guru/' + window.pgGetGuruKey() + '/personal_growth_hub';
        if (typeof window.tulisDataRestFirebase === 'function') {
            Promise.resolve(window.tulisDataRestFirebase(path, payload, 'PUT')).then(function() {
                window.pgUpdateSyncStatus('☁️ Tersimpan', false);
            }).catch(function() {
                window.pgUpdateSyncStatus('💾 Tersimpan Lokal', true);
            });
        } else {
            window.pgUpdateSyncStatus('💾 Tersimpan Lokal', false);
        }
    };

    clearTimeout(window._pgSaveTimer);
    if (langsung) eksekusi();
    else window._pgSaveTimer = setTimeout(eksekusi, 450);
};

window.pgMuatSemuaData = function(forceRefresh, onDone) {
    if (!window.PG_STATE.selectedDate) window.PG_STATE.selectedDate = window.pgTodayISO();

    // 1. Muat cepat dari localStorage dulu
    if (!window.PG_STATE.loadedFromServer) {
        try {
            let raw = localStorage.getItem(window.pgLocalKey());
            if (raw) {
                let d = JSON.parse(raw);
                if (d && d.profile) window.PG_STATE.profile = Object.assign({}, window.PG_STATE.profile, d.profile);
                if (d && Array.isArray(d.customFoods)) window.PG_STATE.customFoods = d.customFoods;
                if (d && d.dailyLogs && typeof d.dailyLogs === 'object') window.PG_STATE.dailyLogs = d.dailyLogs;
                if (d && d.progressCalendar && typeof d.progressCalendar === 'object') window.PG_STATE.progressCalendar = d.progressCalendar;
            }
        } catch (e) {}
    }

    // 2. Tarik dari Firebase REST
    let path = 'data_guru/' + window.pgGetGuruKey() + '/personal_growth_hub';
    if (typeof window.bacaDataRestFirebase !== 'function') {
        window.pgSinkronKalenderProgres(true);
        if (onDone) onDone();
        return;
    }

    window.pgUpdateSyncStatus('🔄 Sinkronisasi...', true);
    window.bacaDataRestFirebase(path, function(val) {
        if (val && typeof val === 'object') {
            if (val.profile && typeof val.profile === 'object') {
                window.PG_STATE.profile = Object.assign({}, window.PG_STATE.profile, val.profile);
            }
            if (val.customFoods) {
                window.PG_STATE.customFoods = Array.isArray(val.customFoods)
                    ? val.customFoods.filter(Boolean)
                    : Object.values(val.customFoods).filter(Boolean);
            }
            if (val.dailyLogs && typeof val.dailyLogs === 'object') {
                window.PG_STATE.dailyLogs = val.dailyLogs;
            }
            if (val.progressCalendar && typeof val.progressCalendar === 'object') {
                window.PG_STATE.progressCalendar = Object.assign({}, window.PG_STATE.progressCalendar || {}, val.progressCalendar);
            }
            window.pgSinkronKalenderProgres(true);
            try {
                localStorage.setItem(window.pgLocalKey(), JSON.stringify({
                    profile: window.PG_STATE.profile,
                    customFoods: window.PG_STATE.customFoods,
                    dailyLogs: window.PG_STATE.dailyLogs,
                    progressCalendar: window.PG_STATE.progressCalendar || {},
                    updatedAt: val.updatedAt || Date.now()
                }));
            } catch (e) {}
        } else {
            window.pgSinkronKalenderProgres(true);
        }
        window.PG_STATE.loadedFromServer = true;
        window.pgUpdateSyncStatus('☁️ Tersinkron', false);
        if (onDone) onDone();
    }, function() {
        window.pgSinkronKalenderProgres(true);
        window.pgUpdateSyncStatus('💾 Mode Lokal', true);
        if (onDone) onDone();
    }, { forceRefresh: Boolean(forceRefresh), ttlMs: forceRefresh ? 0 : 45000 });
};