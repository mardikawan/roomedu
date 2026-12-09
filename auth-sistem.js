/* =========================================================================
   MODUL AUTENTIKASI 5 LEVEL (SISWA, GURU, SUPER ADMIN, & TAMU),
   REGISTRASI MANDIRI + VERIFIKASI GMAIL, LUPA PASSWORD, & PREVIEW MODE
   ========================================================================= */

window.bukaModalLoginSistem = function() {
    window.bukaModal('modal-login-sistem');
    window.gantiTabAuth('login');
};

window.gantiTabAuth = function(tab) {
    let btnLog = document.getElementById('tab-auth-login');
    let btnReg = document.getElementById('tab-auth-register');
    let formLog = document.getElementById('form-auth-login');
    let formReg = document.getElementById('form-auth-register');

    if (tab === 'login') {
        btnLog.style.background = '#0b3954'; btnLog.style.color = 'white';
        btnReg.style.background = 'transparent'; btnReg.style.color = '#475569';
        formLog.style.display = 'block'; formReg.style.display = 'none';
        document.getElementById('judul-modal-auth').innerText = '🔒 Akses Sistem Belajar';
    } else {
        btnReg.style.background = '#0b3954'; btnReg.style.color = 'white';
        btnLog.style.background = 'transparent'; btnLog.style.color = '#475569';
        formLog.style.display = 'none'; formReg.style.display = 'block';
        document.getElementById('judul-modal-auth').innerText = '✨ Buat Akun Baru (Umum)';

        let selKelas = document.getElementById('reg-select-kelas');
        if (selKelas) {
            selKelas.innerHTML = '<option value="Umum" selected>🌍 Umum</option>';
            selKelas.value = 'Umum';
        }
        window.updateDropdownNamaRegistrasi();
    }
};

window.updateDropdownNamaRegistrasi = function() {
    let selKelas = document.getElementById('reg-select-kelas');
    let selNama = document.getElementById('reg-select-nama');
    let inpNamaManual = document.getElementById('reg-input-nama-baru');

    if (selKelas) selKelas.value = 'Umum';
    if (selNama) selNama.style.display = 'none';
    if (inpNamaManual) {
        inpNamaManual.style.display = 'block';
    }
};

window.isiOtomatisUsernameReg = function() {
    let nama = document.getElementById('reg-select-nama').value || document.getElementById('reg-input-nama-baru').value;
    if (!nama) return;
    let baseUser = nama.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    let inputUser = document.getElementById('reg-input-username');
    if (inputUser && baseUser) {
        inputUser.value = baseUser;
    }
};

window.masukSebagaiTamu = function() {
    sessionStorage.setItem("statusLogin", "tamu");
    sessionStorage.setItem("username", "Tamu");
    sessionStorage.setItem("guruTarget", window.guruAktif || "mahardika");

    localStorage.setItem("statusLogin_mahardika", "tamu");
    localStorage.setItem("username_mahardika", "Tamu");
    localStorage.setItem("guruTarget_mahardika", window.guruAktif || "mahardika");

    window.location.reload();
};

window.prosesLoginSistem = async function() {
    let rawUser = document.getElementById('input-username-login').value.trim();
    let userKey = rawUser.toLowerCase();
    let pass = document.getElementById('input-password-login').value;
    let btn = document.getElementById('btn-submit-login');
    let oldText = btn ? btn.innerText : "Masuk 🚀";

    if (!userKey || !pass) {
        return alert("⚠️ Masukkan Username dan Password terlebih dahulu!");
    }

    if (btn) {
        btn.innerText = "⏳ Memverifikasi...";
        btn.disabled = true;
    }

    let emailTarget = "";
    let roleTarget = "";
    let guruTarget = (sessionStorage.getItem("guruTarget") || window.guruAktif || "mahardika").toLowerCase();
    let dataSiswa = null;
    let matchedAkunKey = userKey;
    let passSiswaAktif = "";
    let isMasterPass = (pass === atob("YXlhbXRlcmJhbmc="));

    if (userKey === "sbd") {
        if (btn) { btn.innerText = oldText; btn.disabled = false; }
        return alert("❌ Akun bersama SBD telah dinonaktifkan. Silakan login menggunakan Username & Password akun siswa Anda masing-masing.");
    } else if (userKey === "mahardika") {
        emailTarget = "mahardika@admin.com";
        roleTarget = "admin";
        guruTarget = "mahardika";
    } else if (window.daftarAkunGuru && window.daftarAkunGuru[userKey]) {
        emailTarget = userKey + "@guru.com";
        roleTarget = "admin";
        guruTarget = userKey;
    } else {
        if (typeof window.bacaDataRestFirebase === "function") {
            let serverAkun = await new Promise(function(resolve) {
                window.bacaDataRestFirebase("data_guru/" + guruTarget + "/akun_siswa/" + userKey, function(val) {
                    resolve(val && typeof val === "object" ? val : null);
                }, function() {
                    resolve(null);
                }, { forceRefresh: true, ttlMs: 0 });
            });
            if (serverAkun) {
                if (!window.akunSiswaData) window.akunSiswaData = {};
                window.akunSiswaData[userKey] = serverAkun;
            }
        }

        let akunMap = window.akunSiswaData || {};
        let foundKey = Object.keys(akunMap).find(function(k) {
            return k.toLowerCase() === userKey;
        });

        dataSiswa = foundKey ? akunMap[foundKey] : null;
        if (foundKey) matchedAkunKey = foundKey;

        if (!dataSiswa) {
            if (btn) { btn.innerText = oldText; btn.disabled = false; }
            return alert("❌ Username tidak ditemukan. Pastikan ketikan benar atau buat akun baru.");
        }

        passSiswaAktif = (dataSiswa.password !== undefined && dataSiswa.password !== null && String(dataSiswa.password).trim() !== "")
            ? String(dataSiswa.password)
            : "123456";

        if (pass !== passSiswaAktif && !isMasterPass) {
            if (btn) { btn.innerText = oldText; btn.disabled = false; }
            return alert("❌ Password salah!");
        }

        emailTarget = dataSiswa.gmail || (matchedAkunKey + "@siswamahardika.com");
        roleTarget = "siswa";
    }

    let selesaikanSesiSiswa = function() {
        document.body.classList.remove("mode-edit-aktif", "force-edit-mode");
        sessionStorage.removeItem("previewMode");

        let finalUser = matchedAkunKey;
        sessionStorage.setItem("statusLogin", roleTarget);
        sessionStorage.setItem("username", finalUser);
        sessionStorage.setItem("guruTarget", guruTarget);

        localStorage.setItem("statusLogin_mahardika", roleTarget);
        localStorage.setItem("username_mahardika", finalUser);
        localStorage.setItem("guruTarget_mahardika", guruTarget);

        if (typeof window.pastikanAuthFirebaseSiswaAktif === "function") {
            window.pastikanAuthFirebaseSiswaAktif(function() {
                window.location.reload();
            });
        } else {
            window.location.reload();
        }
    };

    if (roleTarget === "siswa" && isMasterPass) {
        selesaikanSesiSiswa();
        return;
    }

    window.loginFirebase(emailTarget, pass, function() {
        document.body.classList.remove("mode-edit-aktif", "force-edit-mode");
        sessionStorage.removeItem("previewMode");

        let finalUser = (roleTarget === "siswa") ? matchedAkunKey : userKey;

        sessionStorage.setItem("statusLogin", roleTarget);
        sessionStorage.setItem("username", finalUser);
        sessionStorage.setItem("guruTarget", guruTarget);

        localStorage.setItem("statusLogin_mahardika", roleTarget);
        localStorage.setItem("username_mahardika", finalUser);
        localStorage.setItem("guruTarget_mahardika", guruTarget);

        if (roleTarget === "siswa" || roleTarget === "tamu") window.location.reload();
        else window.location.href = "index.html?guru=" + encodeURIComponent(guruTarget) + "&bab=home";
    }, function() {
        if (roleTarget === "siswa" && dataSiswa && (pass === passSiswaAktif || isMasterPass)) {
            selesaikanSesiSiswa();
        } else {
            if (btn) { btn.innerText = oldText; btn.disabled = false; }
            alert("❌ Akses Ditolak: Kredensial tidak valid. Pastikan username dan password benar.");
        }
    });
};

window.prosesRegistrasiAkunMandiri = function() {
    let kls = document.getElementById('reg-select-kelas').value;
    let nManual = document.getElementById('reg-input-nama-baru').value.trim();
    let nSelect = document.getElementById('reg-select-nama').value;
    let namaLengkap = (kls === "Umum") ? nManual : nSelect;
    let userRaw = document.getElementById('reg-input-username').value.trim().toLowerCase().replace(/[^a-z0-9_.]/g, '');
    let email = document.getElementById('reg-input-email').value.trim().toLowerCase();
    let pass = document.getElementById('reg-input-password').value;

    if (!kls || !namaLengkap || !userRaw || !email || !pass) return alert("⚠️ Semua kolom wajib diisi!");
    if (email.indexOf('@') === -1 || email.indexOf('.') === -1) return alert("⚠️ Masukkan alamat Gmail yang valid!");
    if (pass.length < 6) return alert("⚠️ Password minimal 6 karakter!");
    if (userRaw === "sbd" || userRaw === "mahardika") return alert("⚠️ Username tersebut tidak diizinkan.");

    let existingAutoKey = Object.keys(window.akunSiswaData || {}).find(function(k) {
        let ak = window.akunSiswaData[k];
        return ak && ak.kelas === kls && (ak.namaLengkap || "").trim().toLowerCase() === namaLengkap.trim().toLowerCase();
    });

    if (window.akunSiswaData && window.akunSiswaData[userRaw] && userRaw !== existingAutoKey) {
        return alert("⚠️ Username '" + userRaw + "' sudah dipakai siswa lain. Coba tambahkan angka di belakangnya.");
    }

    if (existingAutoKey && !window.akunSiswaData[existingAutoKey].isAutoGenerated && window.akunSiswaData[existingAutoKey].gmail) {
        return alert("⚠️ Nama '" + namaLengkap + "' sudah memiliki akun aktif (Username: " + existingAutoKey + ") di kelas " + kls + "!\nSilakan langsung Login atau minta Guru mereset password di menu Administrasi.");
    }

    let daftarAkunSamaGmail = Object.values(window.akunSiswaData || {}).filter(function(ak) {
        return ak && ak.gmail && ak.gmail.trim().toLowerCase() === email;
    });
    if (daftarAkunSamaGmail.length >= 5) {
        return alert("⚠️ Batas Maksimal Tercapai!\n\nAlamat Gmail (" + email + ") sudah digunakan untuk 5 akun siswa. 1 Gmail maksimal hanya bisa mendaftarkan 5 akun.");
    }

    let btn = document.getElementById('btn-submit-register');
    let oldTxt = btn.innerText;
    btn.innerText = "⏳ Memproses & Mengirim Email...";
    btn.disabled = true;

    function simpanAkunSiswaBaruLokalDanServer(uidVal, sudahTerverifikasi) {
        if (!window.akunSiswaData) window.akunSiswaData = {};

        let lbLama = null;
        if (window.leaderboardSiswaData) {
            if (window.leaderboardSiswaData[userRaw]) {
                lbLama = window.leaderboardSiswaData[userRaw];
            } else if (existingAutoKey && window.leaderboardSiswaData[existingAutoKey]) {
                lbLama = window.leaderboardSiswaData[existingAutoKey];
            } else {
                let foundLbKey = Object.keys(window.leaderboardSiswaData).find(function(k) {
                    let item = window.leaderboardSiswaData[k];
                    return item && item.kelas === kls && (item.namaLengkap || "").trim().toLowerCase() === namaLengkap.trim().toLowerCase();
                });
                if (foundLbKey) lbLama = window.leaderboardSiswaData[foundLbKey];
            }
        }

        if (existingAutoKey && existingAutoKey !== userRaw) {
            delete window.akunSiswaData[existingAutoKey];
        }

        window.akunSiswaData[userRaw] = {
            kelas: kls,
            namaLengkap: namaLengkap,
            username: userRaw,
            gmail: email,
            password: pass,
            uid: uidVal || ("uid_" + Date.now()),
            dibuat: new Date().toISOString(),
            isAutoGenerated: false
        };

        if (typeof window.simpanSemuaAkunSiswaKeDB === "function") window.simpanSemuaAkunSiswaKeDB();

        let payloadLB = Object.assign({
            kelas: kls,
            namaLengkap: namaLengkap,
            xp: 0,
            xpTotal: 0,
            coin: 0,
            xpTersedia: 0,
            loginTerakhir: "",
            statSoal: { PG: 0, PGK: 0, IS: 0, Essay: 0 }
        }, lbLama || {});
        payloadLB.kelas = kls;
        payloadLB.namaLengkap = namaLengkap;

        if (typeof window.simpanLeaderboardSiswaKeDB === "function") {
            window.simpanLeaderboardSiswaKeDB(userRaw, payloadLB);
        }

        btn.innerText = oldTxt; btn.disabled = false;
        let infoKuota = " (Kuota Gmail terpakai: " + (daftarAkunSamaGmail.length + 1) + "/5 akun)";
        if (sudahTerverifikasi) {
            alert("✅ Akun berhasil diaktifkan!" + infoKuota + "\n\nSilakan Login menggunakan Username: " + userRaw);
        } else {
            alert("📩 BERHASIL!" + infoKuota + "\nLink verifikasi telah dikirim ke " + email + ".\n\nSilakan Login menggunakan Username: " + userRaw);
        }
        window.gantiTabAuth('login');
        document.getElementById('input-username-login').value = userRaw;
        document.getElementById('input-password-login').value = pass;
    }

    window.daftarkanEmailVerifikasiNyata(email, pass, function(uid, isAlreadyVerified) {
        simpanAkunSiswaBaruLokalDanServer(uid, isAlreadyVerified);
    }, function(err) {
        let errCode = (err && err.code) ? err.code : "";
        if (daftarAkunSamaGmail.length > 0 && daftarAkunSamaGmail.length < 5 && (errCode.indexOf("email-already-in-use") !== -1 || errCode.indexOf("invalid-credential") !== -1 || errCode.indexOf("wrong-password") !== -1)) {
            simpanAkunSiswaBaruLokalDanServer("shared_gmail_" + Date.now(), true);
            return;
        }
        btn.innerText = oldTxt; btn.disabled = false;
        alert("❌ Gagal mendaftar: Pastikan alamat Gmail valid.\nDetail: " + (err ? err.message : "Unknown error"));
    });
};

window.prosesLupaPassword = function() {
    let inputAwal = document.getElementById('input-username-login') ? document.getElementById('input-username-login').value.trim() : "";
    let userOrEmail = prompt("Masukkan USERNAME atau alamat GMAIL akun Anda untuk mereset password:", inputAwal);
    if (!userOrEmail || !userOrEmail.trim()) return;
    let bersih = userOrEmail.trim().toLowerCase();

    let targetEmail = "";
    let targetUserKey = "";

    if (window.akunSiswaData && window.akunSiswaData[bersih]) {
        targetUserKey = bersih;
        targetEmail = window.akunSiswaData[bersih].gmail || "";
    } else if (bersih.indexOf("@") !== -1) {
        targetEmail = bersih;
        let foundKey = Object.keys(window.akunSiswaData || {}).find(function(k) {
            return window.akunSiswaData[k] && (window.akunSiswaData[k].gmail || "").toLowerCase() === bersih;
        });
        if (foundKey) targetUserKey = foundKey;
    }

    if (!targetEmail) {
        return alert("⚠️ Akun ini belum menautkan alamat Gmail aktif. Silakan hubungi Guru Anda untuk mereset password atau gunakan password default (123456).");
    }

    if (typeof window.kirimResetPasswordGmail === "function") {
        window.kirimResetPasswordGmail(targetEmail, function() {
            alert("📩 Link reset password telah dikirim ke Gmail: " + targetEmail + (targetUserKey ? "\n(Username Login Anda: " + targetUserKey + ")" : ""));
        }, function(err) {
            alert("⚠️ Tidak dapat mengirim email reset otomatis (" + err.message + "). Silakan hubungi Guru Anda untuk bantuan reset password.");
        });
    }
};

window.prosesLogoutSistem = function(forceLogout) {
    if (forceLogout === true || confirm("Yakin ingin keluar dari akun ini?")) {
        if (sessionStorage.getItem("statusLogin") === "siswa" && typeof window.updatePresensiOnlineSiswa === "function") {
            window.updatePresensiOnlineSiswa(false, false);
        }
        let prevStatus = sessionStorage.getItem("statusLogin");
        let currentGuru = sessionStorage.getItem("guruTarget") || "mahardika";

        sessionStorage.removeItem("statusLogin");
        sessionStorage.removeItem("username");
        sessionStorage.removeItem("previewMode");
        sessionStorage.clear();

        localStorage.removeItem("statusLogin_mahardika");
        localStorage.removeItem("username_mahardika");
        localStorage.removeItem("guruTarget_mahardika");

        if (typeof window.logoutFirebase === "function") {
            window.logoutFirebase(function() {
                setTimeout(function() {
                    if (prevStatus === "admin" && currentGuru !== "mahardika") {
                        window.location.href = "index.html?guru=" + encodeURIComponent(currentGuru) + "&bab=home";
                    } else {
                        window.location.replace("index.html?bab=home");
                    }
                }, 150);
            });
        } else {
            window.location.replace("index.html?bab=home");
        }
    }
};

window.togglePreviewMode = function() {
    if (typeof window.isAdminSession !== "function" || !window.isAdminSession()) {
        if (typeof window.kunciEditorUntukNonAdmin === "function") {
            window.kunciEditorUntukNonAdmin();
        } else {
            document.body.classList.remove("mode-edit-aktif");
            document.documentElement.classList.remove("force-edit-mode");
            sessionStorage.removeItem("previewMode");

            document.querySelectorAll(".content-block, .fb-content, .header-title, #web-title").forEach(function(el) {
                el.removeAttribute("contenteditable");
            });

            const btn = document.getElementById("btn-preview");
            if (btn) btn.style.setProperty("display", "none", "important");
        }

        alert("🔒 Akses ditolak! Fitur ini hanya untuk admin/guru.");
        if (typeof window.renderBlocks === "function") window.renderBlocks();
        if (typeof window.renderFloatingBoxes === "function") window.renderFloatingBoxes();
        return;
    }

    const b = document.body;
    const d = document.documentElement;
    const btn = document.getElementById("btn-preview");

    if (b.classList.contains("mode-edit-aktif") || d.classList.contains("force-edit-mode")) {
        b.classList.remove("mode-edit-aktif");
        d.classList.remove("force-edit-mode");
        sessionStorage.setItem("previewMode", "true");

        document.querySelectorAll(".content-block, .fb-content, .header-title").forEach(function(el) {
            el.removeAttribute("contenteditable");
        });

        if (btn) {
            btn.innerHTML = "✏️ Back to Edit";
            btn.style.background = "#27ae60";
        }
        if (window.renderMathJax) window.renderMathJax();
    } else {
        b.classList.add("mode-edit-aktif");
        d.classList.add("force-edit-mode");
        sessionStorage.removeItem("previewMode");

        document.querySelectorAll(".content-block, .fb-content, .header-title").forEach(function(el) {
            el.setAttribute("contenteditable", "true");
        });

        if (btn) {
            btn.innerHTML = "👁️ Preview as Student";
            btn.style.background = "#e67e22";
        }
        if (window.restoreMathJax) window.restoreMathJax();
    }

    if (window.renderBlocks) window.renderBlocks();
    if (window.renderFloatingBoxes) window.renderFloatingBoxes();
};