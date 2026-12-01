/* =========================================================================
   KUMPUL TUGAS — CORE ENGINE (FIREBASE METADATA + GOOGLE DRIVE UPLOADER)
   Mendukung multi-lampiran (PDF, Foto, Video maks 100 MB, Link), revisi
   menggantikan kiriman lama, filter Angkatan/Kelas/Tugas, & cek manual guru
   ========================================================================= */

window.KT_LIMITS = {
    videoMaxBytes: 100 * 1024 * 1024, // 100 MB
    pdfMaxBytes:   25 * 1024 * 1024,  // 25 MB
    fotoMaxBytes:  15 * 1024 * 1024,  // 15 MB
    directBase64Threshold: 12 * 1024 * 1024 // <= 12 MB lewat GAS langsung, > 12 MB pakai Resumable Drive
};

window.KT_DEFAULT_CONFIG = {
    gasUrl: 'https://script.google.com/macros/s/AKfycby8-F6ypIg6_2AZMli3zl2i4mWK2Ym9eXMjpqzySLEA4lBjsnLINh3YgiJoY6Ri9wuyFw/exec',
    rootFolderId: '199hBz43hFR8S-Ks_Sa0MslFzMRP7Lwqn'
};

window.ktEkstrakFolderId = function(val) {
    let s = String(val || '').trim();
    let m = s.match(/\/folders\/([a-zA-Z0-9_-]+)/);
    return m ? m[1] : s;
};

window.KT_STATE = {
    loaded: false,
    config: Object.assign({}, window.KT_DEFAULT_CONFIG),
    rooms: {},       // map roomId -> roomObj
    submissions: {}  // map roomId -> { userKey -> submissionObj }
};

window.ktGetGuruKey = function() {
    return String(window.guruAktif || sessionStorage.getItem('guruTarget') || 'mahardika').trim().toLowerCase();
};

window.ktBasePath = function() {
    return 'data_guru/' + window.ktGetGuruKey();
};

window.ktEsc = function(str) {
    return String(str === undefined || str === null ? '' : str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
};

window.ktFormatUkuran = function(bytes) {
    let b = Number(bytes) || 0;
    if (b >= 1024 * 1024) return (b / (1024 * 1024)).toFixed(1) + ' MB';
    if (b >= 1024) return Math.round(b / 1024) + ' KB';
    return b + ' B';
};

window.ktFormatWaktuID = function(isoOrMs) {
    if (!isoOrMs) return '-';
    let d = new Date(isoOrMs);
    if (isNaN(d.getTime())) return String(isoOrMs);
    return String(d.getDate()).padStart(2, '0') + '/' +
           String(d.getMonth() + 1).padStart(2, '0') + '/' +
           d.getFullYear() + ' ' +
           String(d.getHours()).padStart(2, '0') + ':' +
           String(d.getMinutes()).padStart(2, '0');
};

window.ktDeteksiAngkatanDariKelas = function(namaKelas) {
    let k = String(namaKelas || '').replace(/^kelas\s+/i, '').trim().toUpperCase();
    if (!k) return '';
    if (k === 'XII' || k.indexOf('XII ') === 0 || k.indexOf('XII-') === 0 || k.indexOf('12') === 0) return 'Kelas XII';
    if (k === 'XI'  || k.indexOf('XI ') === 0  || k.indexOf('XI-') === 0  || k.indexOf('11') === 0) return 'Kelas XI';
    if (k === 'X'   || k.indexOf('X ') === 0   || k.indexOf('X-') === 0   || k.indexOf('10') === 0) return 'Kelas X';
    return 'Umum';
};

window.ktAmbilInfoSiswaAktif = function() {
    let stat = sessionStorage.getItem('statusLogin') || '';
    let rawU = String(sessionStorage.getItem('username') || '').trim();
    let cleanKey = (typeof window.normalisasiUsernameSiswa === 'function')
        ? window.normalisasiUsernameSiswa(rawU)
        : rawU.toLowerCase().replace(/[^a-z0-9_-]/g, '_');

    let nama = rawU;
    let kelas = '';

    if (window.akunSiswaData) {
        let ak = window.akunSiswaData[cleanKey] || window.akunSiswaData[rawU] || null;
        if (!ak) {
            let kFound = Object.keys(window.akunSiswaData).find(function(k) { return k.toLowerCase() === cleanKey; });
            if (kFound) ak = window.akunSiswaData[kFound];
        }
        if (ak) {
            nama = ak.namaLengkap || nama;
            kelas = ak.kelas || kelas;
        }
    }
    if ((!kelas || !nama) && window.leaderboardSiswaData) {
        let lb = window.leaderboardSiswaData[cleanKey] || window.leaderboardSiswaData[rawU] || null;
        if (lb) {
            nama = nama || lb.namaLengkap || rawU;
            kelas = kelas || lb.kelas || '';
        }
    }

    return {
        isAdmin: (stat === 'admin'),
        isSiswa: (stat === 'siswa' && Boolean(cleanKey)),
        userKey: cleanKey,
        nama: nama || rawU,
        kelas: String(kelas || '').trim(),
        angkatan: window.ktDeteksiAngkatanDariKelas(kelas)
    };
};

window.ktDaftarKelasPerAngkatan = function(angkatan) {
    let setKls = new Set();
    Object.keys(window.adminData || {}).forEach(function(k) {
        if (!k) return;
        if (!angkatan || angkatan === 'Semua' || window.ktDeteksiAngkatanDariKelas(k) === angkatan) {
            setKls.add(String(k).trim());
        }
    });
    Object.values(window.akunSiswaData || {}).forEach(function(ak) {
        if (ak && ak.kelas) {
            if (!angkatan || angkatan === 'Semua' || window.ktDeteksiAngkatanDariKelas(ak.kelas) === angkatan) {
                setKls.add(String(ak.kelas).trim());
            }
        }
    });
    return Array.from(setKls).sort();
};

window.ktApakahRoomUntukSiswa = function(room, infoSiswa) {
    if (!room) return false;
    if (infoSiswa && infoSiswa.isAdmin) return true;
    if (!infoSiswa || !infoSiswa.kelas) return false;

    let klsNorm = infoSiswa.kelas.toUpperCase();
    let angkNorm = String(infoSiswa.angkatan || '').toUpperCase();
    let rAngk = String(room.angkatan || '').toUpperCase();

    if (rAngk && rAngk !== 'SEMUA' && rAngk !== angkNorm) return false;

    let targetList = Array.isArray(room.targetKelas) ? room.targetKelas : [];
    if (targetList.length === 0 || targetList.indexOf('SEMUA') !== -1) return true;

    return targetList.some(function(tk) {
        return String(tk || '').trim().toUpperCase() === klsNorm;
    });
};

/* =========================================================================
   VALIDASI FILE (TERMASUK BATAS VIDEO 100 MB DENGAN PESAN KOMPRES / LINK)
   ========================================================================= */
window.ktDeteksiTipeFile = function(file) {
    if (!file) return 'lain';
    let mime = String(file.type || '').toLowerCase();
    let name = String(file.name || '').toLowerCase();

    if (mime === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
    if (mime.indexOf('image/') === 0 || name.endsWith('.jpg') || name.endsWith('.jpeg') || name.endsWith('.png') || name.endsWith('.webp') || name.endsWith('.heic')) return 'foto';
    if (mime.indexOf('video/') === 0 || name.endsWith('.mp4') || name.endsWith('.mov') || name.endsWith('.mkv') || name.endsWith('.webm') || name.endsWith('.avi') || name.endsWith('.3gp')) return 'video';
    return 'lain';
};

window.ktValidasiFileUntukRoom = function(file, room) {
    if (!file) return { ok: false, err: 'File tidak valid.' };
    let tipe = window.ktDeteksiTipeFile(file);
    let allowed = (room && Array.isArray(room.allowedTypes)) ? room.allowedTypes : ['pdf', 'foto', 'video', 'link'];

    if (tipe === 'lain') {
        return { ok: false, err: 'Format file "' + file.name + '" tidak didukung. Gunakan PDF, Foto (JPG/PNG/WEBP), atau Video (MP4/MOV).' };
    }
    if (allowed.indexOf(tipe) === -1) {
        return { ok: false, err: 'Room tugas ini tidak menerima format ' + tipe.toUpperCase() + ' (file: ' + file.name + ').' };
    }

    if (tipe === 'video' && file.size > window.KT_LIMITS.videoMaxBytes) {
        return {
            ok: false,
            err: '❌ Video "' + file.name + '" berukuran ' + window.ktFormatUkuran(file.size) + ' (melebihi batas maksimal 100 MB/file).\n\nSilakan kompres videonya terlebih dahulu agar di bawah 100 MB, atau upload videomu ke YouTube (Unlisted) / Google Drive lalu kirimkan link-nya saja melalui tab "🔗 Tambah Link"!'
        };
    }
    if (tipe === 'pdf' && file.size > window.KT_LIMITS.pdfMaxBytes) {
        return {
            ok: false,
            err: '⚠️ File PDF "' + file.name + '" terlalu besar (' + window.ktFormatUkuran(file.size) + '). Batas PDF adalah 25 MB. Kompres PDF dulu atau kirim lewat Link Google Drive.'
        };
    }
    if (tipe === 'foto' && file.size > window.KT_LIMITS.fotoMaxBytes) {
        return {
            ok: false,
            err: '⚠️ File Foto "' + file.name + '" terlalu besar (' + window.ktFormatUkuran(file.size) + '). Batas Foto adalah 15 MB per file.'
        };
    }

    return { ok: true, tipe: tipe };
};

/* =========================================================================
   SINKRONISASI FIREBASE REST (CONFIG, ROOMS, & SUBMISSIONS)
   ========================================================================= */
window.ktMuatSemuaData = function(forceRefresh, onDone) {
    let base = window.ktBasePath();
    let cfgKey = 'kt_cfg_' + window.ktGetGuruKey();

    try {
        let rawCfg = localStorage.getItem(cfgKey);
        if (rawCfg) {
            let parsed = JSON.parse(rawCfg);
            if (parsed && typeof parsed === 'object') {
                window.KT_STATE.config = {
                    gasUrl: String(parsed.gasUrl || window.KT_DEFAULT_CONFIG.gasUrl).trim(),
                    rootFolderId: window.ktEkstrakFolderId(parsed.rootFolderId || window.KT_DEFAULT_CONFIG.rootFolderId)
                };
            }
        }
    } catch (e) {}

    if (typeof window.bacaDataRestFirebase !== 'function') {
        window.KT_STATE.loaded = true;
        if (onDone) onDone();
        return;
    }

    let baca = function(subPath, ttl) {
        return new Promise(function(resolve) {
            window.bacaDataRestFirebase(base + '/' + subPath, function(val) {
                resolve(val);
            }, function() {
                resolve(null);
            }, { forceRefresh: Boolean(forceRefresh), ttlMs: forceRefresh ? 0 : ttl });
        });
    };

    Promise.all([
        baca('kumpul_tugas_config', 60000),
        baca('kumpul_tugas_rooms', 20000),
        baca('kumpul_tugas_submissions', 15000)
    ]).then(function(res) {
        if (res[0] && typeof res[0] === 'object') {
            window.KT_STATE.config = {
                gasUrl: String(res[0].gasUrl || window.KT_DEFAULT_CONFIG.gasUrl).trim(),
                rootFolderId: window.ktEkstrakFolderId(res[0].rootFolderId || window.KT_DEFAULT_CONFIG.rootFolderId)
            };
            try { localStorage.setItem(cfgKey, JSON.stringify(window.KT_STATE.config)); } catch (e) {}
        }
        window.KT_STATE.rooms = (res[1] && typeof res[1] === 'object') ? res[1] : {};
        window.KT_STATE.submissions = (res[2] && typeof res[2] === 'object') ? res[2] : {};
        window.KT_STATE.loaded = true;
        if (onDone) onDone();
    });
};

window.ktSimpanConfigDrive = function(gasUrl, rootFolderId, onDone) {
    let cfg = {
        gasUrl: String(gasUrl || window.KT_DEFAULT_CONFIG.gasUrl).trim(),
        rootFolderId: window.ktEkstrakFolderId(rootFolderId || window.KT_DEFAULT_CONFIG.rootFolderId),
        updatedAt: Date.now()
    };
    window.KT_STATE.config = cfg;
    try { localStorage.setItem('kt_cfg_' + window.ktGetGuruKey(), JSON.stringify(cfg)); } catch (e) {}

    if (typeof window.tulisDataRestFirebase === 'function') {
        Promise.resolve(window.tulisDataRestFirebase(window.ktBasePath() + '/kumpul_tugas_config', cfg, 'PUT')).then(function() {
            if (onDone) onDone(true);
        }).catch(function() {
            if (onDone) onDone(false);
        });
    } else if (onDone) {
        onDone(true);
    }
};

window.ktSimpanRoomTugas = function(roomObj, onDone) {
    if (!roomObj || !roomObj.id) return;
    window.KT_STATE.rooms[roomObj.id] = roomObj;
    if (typeof window.tulisDataRestFirebase === 'function') {
        Promise.resolve(window.tulisDataRestFirebase(window.ktBasePath() + '/kumpul_tugas_rooms/' + roomObj.id, roomObj, 'PUT')).then(function() {
            if (onDone) onDone(true);
        }).catch(function() {
            if (onDone) onDone(false);
        });
    } else if (onDone) {
        onDone(true);
    }
};

window.ktHapusRoomTugas = function(roomId, onDone) {
    delete window.KT_STATE.rooms[roomId];
    delete window.KT_STATE.submissions[roomId];
    if (typeof window.tulisDataRestFirebase === 'function') {
        Promise.all([
            Promise.resolve(window.tulisDataRestFirebase(window.ktBasePath() + '/kumpul_tugas_rooms/' + roomId, null, 'PUT')),
            Promise.resolve(window.tulisDataRestFirebase(window.ktBasePath() + '/kumpul_tugas_submissions/' + roomId, null, 'PUT'))
        ]).then(function() {
            if (onDone) onDone(true);
        }).catch(function() {
            if (onDone) onDone(false);
        });
    } else if (onDone) {
        onDone(true);
    }
};

window.ktSimpanKirimanSiswaKeDB = function(roomId, userKey, subObj, onDone) {
    if (!window.KT_STATE.submissions[roomId]) window.KT_STATE.submissions[roomId] = {};
    window.KT_STATE.submissions[roomId][userKey] = subObj;

    let path = window.ktBasePath() + '/kumpul_tugas_submissions/' + roomId + '/' + userKey;
    let jalankan = function() {
        if (typeof window.tulisDataRestFirebase === 'function') {
            Promise.resolve(window.tulisDataRestFirebase(path, subObj, 'PUT')).then(function() {
                if (onDone) onDone(true);
            }).catch(function() {
                if (onDone) onDone(false);
            });
        } else if (onDone) {
            onDone(true);
        }
    };

    if (sessionStorage.getItem('statusLogin') === 'siswa' && typeof window.pastikanAuthFirebaseSiswaAktif === 'function') {
        window.pastikanAuthFirebaseSiswaAktif(jalankan);
    } else {
        jalankan();
    }
};

window.ktHapusKirimanSiswa = function(roomId, userKey, onDone) {
    let oldSub = (window.KT_STATE.submissions[roomId] && window.KT_STATE.submissions[roomId][userKey]) || null;
    if (oldSub && Array.isArray(oldSub.items)) {
        let oldIds = oldSub.items.map(function(x) { return x.driveFileId; }).filter(Boolean);
        if (oldIds.length > 0) window.ktTrashFileLamaDiDrive(oldIds);
    }
    if (window.KT_STATE.submissions[roomId]) {
        delete window.KT_STATE.submissions[roomId][userKey];
    }
    let path = window.ktBasePath() + '/kumpul_tugas_submissions/' + roomId + '/' + userKey;
    if (typeof window.tulisDataRestFirebase === 'function') {
        Promise.resolve(window.tulisDataRestFirebase(path, null, 'PUT')).then(function() {
            if (onDone) onDone(true);
        }).catch(function() {
            if (onDone) onDone(false);
        });
    } else if (onDone) {
        onDone(true);
    }
};

/* =========================================================================
   MESIN UPLOAD GOOGLE DRIVE (BASE64 LANGSUNG & RESUMABLE HINGGA 100 MB)
   ========================================================================= */
window.ktPanggilGas = async function(payloadObj) {
    let url = String((window.KT_STATE.config && window.KT_STATE.config.gasUrl) || '').trim();
    if (!url) throw new Error('URL Google Apps Script belum diatur oleh Guru di Pengaturan Drive.');

    let resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payloadObj)
    });
    let txt = await resp.text();
    let json = null;
    try { json = JSON.parse(txt); } catch (e) {
        throw new Error('Respon Google Drive tidak valid. Pastikan Web App Apps Script di-deploy dengan akses "Anyone / Siapa saja".');
    }
    if (!json || json.ok === false) {
        throw new Error((json && json.err) ? json.err : 'Gagal terhubung ke Google Drive.');
    }
    return json;
};

window.ktFileKeBase64 = function(file) {
    return new Promise(function(resolve, reject) {
        let reader = new FileReader();
        reader.onload = function() {
            let res = String(reader.result || '');
            let idx = res.indexOf(',');
            resolve(idx !== -1 ? res.slice(idx + 1) : res);
        };
        reader.onerror = function() { reject(new Error('Gagal membaca file dari perangkat.')); };
        reader.readAsDataURL(file);
    });
};

window.ktUploadResumableXhr = function(uploadUrl, file, onProgress) {
    return new Promise(function(resolve, reject) {
        let xhr = new XMLHttpRequest();
        xhr.open('PUT', uploadUrl, true);
        xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');

        xhr.upload.onprogress = function(evt) {
            if (evt.lengthComputable && typeof onProgress === 'function') {
                onProgress(Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
            }
        };
        xhr.onload = function() {
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    let parsed = JSON.parse(xhr.responseText || '{}');
                    if (parsed && parsed.id) return resolve(parsed);
                } catch (e) {}
                reject(new Error('Upload selesai tetapi ID file Drive tidak terbaca.'));
            } else {
                reject(new Error('Gagal unggah ke Drive (HTTP ' + xhr.status + ').'));
            }
        };
        xhr.onerror = function() {
            reject(new Error('Koneksi ke Google Drive terputus saat mengunggah.'));
        };
        xhr.send(file);
    });
};

window.ktUploadSatuFileKeDrive = async function(file, meta, onProgress) {
    let prefixNama = (meta.kelas ? (meta.kelas + '_') : '') + (meta.namaSiswa || 'Siswa') + '_' + file.name;
    let cleanFileName = prefixNama.replace(/[\\/:*?"<>|]/g, '_').replace(/\s+/g, '_');
    let rootFolderId = String((window.KT_STATE.config && window.KT_STATE.config.rootFolderId) || '').trim();

    // Jalur 1: File > 12 MB (misal Video sampai 100 MB) -> Google Drive Resumable Upload
    if (file.size > window.KT_LIMITS.directBase64Threshold) {
        if (onProgress) onProgress(5);
        let initRes = await window.ktPanggilGas({
            action: 'init_resumable',
            rootFolderId: rootFolderId,
            angkatan: meta.angkatan || 'Umum',
            kelas: meta.kelas || 'Umum',
            roomTitle: meta.roomTitle || 'Tugas',
            fileName: cleanFileName,
            mimeType: file.type || 'application/octet-stream',
            origin: window.location.origin
        });

        let uploaded = await window.ktUploadResumableXhr(initRes.uploadUrl, file, onProgress);
        if (onProgress) onProgress(98);

        let fin = await window.ktPanggilGas({
            action: 'finalize_file',
            fileId: uploaded.id
        });
        if (onProgress) onProgress(100);

        return {
            driveFileId: fin.fileId || uploaded.id,
            name: file.name,
            storedName: fin.fileName || cleanFileName,
            url: fin.fileUrl || ('https://drive.google.com/file/d/' + uploaded.id + '/view'),
            folderUrl: initRes.folderUrl || ''
        };
    }

    // Jalur 2: File <= 12 MB (PDF, Foto, Video pendek) -> Direct GAS Base64 (paling anti-CORS)
    if (onProgress) onProgress(15);
    let b64 = await window.ktFileKeBase64(file);
    if (onProgress) onProgress(50);

    let res = await window.ktPanggilGas({
        action: 'upload_base64',
        rootFolderId: rootFolderId,
        angkatan: meta.angkatan || 'Umum',
        kelas: meta.kelas || 'Umum',
        roomTitle: meta.roomTitle || 'Tugas',
        fileName: cleanFileName,
        mimeType: file.type || 'application/octet-stream',
        base64Data: b64
    });
    if (onProgress) onProgress(100);

    return {
        driveFileId: res.fileId || '',
        name: file.name,
        storedName: res.fileName || cleanFileName,
        url: res.fileUrl || '',
        folderUrl: res.folderUrl || ''
    };
};

window.ktTrashFileLamaDiDrive = function(fileIds) {
    if (!Array.isArray(fileIds) || fileIds.length === 0) return;
    if (!window.KT_STATE.config || !window.KT_STATE.config.gasUrl) return;
    window.ktPanggilGas({ action: 'trash_files', fileIds: fileIds }).catch(function() {});
};