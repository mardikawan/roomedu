/* =========================================================================
   MODUL PEMBELAJARAN ADAPTIF & EDITOR LIST KUIS (kuis-adaptif-engine.js)
   - Toggle Mode di Atas Blok: [✏️ Edit] & [👁️ Preview]
   - Mode Edit: Toolbar lengkap + Daftar Soal ringkas + Tombol "+ Alternatif"
     (maks. 2 soal remedi per soal) + Generator Prompt AI & Import Cepat
   - Mode Preview / Siswa: Kartu Masuk Kuis -> Ruang Kuis Fokus (1 Soal/Layar)
     + Analisis Salah + Kartu Pengingat + Remediasi Maks. 2 Putaran
   ========================================================================= */

(function() {
    window._kaBlockModeMap = window._kaBlockModeMap || {};
    window._kaAltFormState = {
        blockIdx: -1,
        qIdx: -1,
        altIdx: -1,
        options: ["", "", "", "", ""],
        correctIndex: 0,
        correctIndices: [0]
    };

    // =========================================================================
    // 1. HELPER UMUM & CSS MANDIRI
    // =========================================================================
    window.kaEscHtml = function(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    };

    window.kaStripHtml = function(html) {
        let tmp = document.createElement("div");
        tmp.innerHTML = String(html || "").replace(/<br\s*\/?>/gi, " ");
        return (tmp.textContent || tmp.innerText || "").replace(/\s+/g, " ").trim();
    };

    window.kaLabelTipe = function(q) {
        let t = (q && q.type) ? String(q.type).toLowerCase() : "mc";
        if (t === "pgk") return { code: "PGK", bg: "#f3e8ff", col: "#6b21a8", bd: "#d8b4fe" };
        if (t === "short_answer" || (!q.options && q.correctAnswers)) return { code: "IS", bg: "#fef3c7", col: "#92400e", bd: "#fcd34d" };
        if (t === "essay") return { code: "Essay", bg: "#fee2e2", col: "#991b1b", bd: "#fca5a5" };
        return { code: "PG", bg: "#e0f2fe", col: "#0369a1", bd: "#7dd3fc" };
    };

    // Dialog Kustom Milik Web Sendiri (Menggantikan alert/confirm bawaan browser)
    window.kaShowDialog = function(mode, pesan, onConfirmCallback, judulOpt) {
        let old = document.getElementById("modal-ka-custom-dialog");
        if (old) old.remove();

        let isConfirm = (mode === "confirm");
        let judul = judulOpt || (isConfirm ? "Konfirmasi" : "Pemberitahuan");
        let modal = document.createElement("div");
        modal.id = "modal-ka-custom-dialog";
        modal.style.cssText = "position:fixed; inset:0; z-index:1000500; background:rgba(15,23,42,0.72); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; padding:16px; font-family:'Poppins',sans-serif; box-sizing:border-box;";

        let tutup = function() { modal.remove(); };
        modal.onclick = function(e) { if (e.target === modal && !isConfirm) tutup(); };

        modal.innerHTML =
            '<div style="width:400px; max-width:94vw; background:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 20px 50px rgba(0,0,0,0.42); border:1.5px solid #cbd5e1;">' +
                '<div style="background:linear-gradient(135deg,#0b3954,#145374); color:#ffffff; padding:13px 16px; display:flex; align-items:center; justify-content:space-between;">' +
                    '<div style="font-size:14.5px; font-weight:800;">' + (isConfirm ? '❓ ' : '🔔 ') + window.kaEscHtml(judul) + '</div>' +
                    '<button type="button" id="ka-dlg-x" style="background:none; border:none; color:#ffffff; font-size:17px; cursor:pointer; line-height:1;">✕</button>' +
                '</div>' +
                '<div style="padding:18px 18px 16px 18px; color:#1e293b; font-size:13px; line-height:1.55;">' +
                    '<div style="white-space:pre-line; margin-bottom:18px;">' + window.kaEscHtml(pesan) + '</div>' +
                    '<div style="display:flex; justify-content:flex-end; gap:8px;">' +
                        (isConfirm ? '<button type="button" id="ka-dlg-cancel" style="border:1px solid #cbd5e1; background:#f1f5f9; color:#475569; border-radius:10px; padding:8px 16px; font-family:inherit; font-size:12.5px; font-weight:700; cursor:pointer;">Batal</button>' : '') +
                        '<button type="button" id="ka-dlg-ok" style="border:none; background:linear-gradient(135deg,#0b3954,#0284c7); color:#ffffff; border-radius:10px; padding:8px 20px; font-family:inherit; font-size:12.5px; font-weight:800; cursor:pointer;">' + (isConfirm ? 'Ya, Lanjutkan' : 'Oke') + '</button>' +
                    '</div>' +
                '</div>' +
            '</div>';

        document.body.appendChild(modal);
        let btnX = document.getElementById("ka-dlg-x");
        let btnCancel = document.getElementById("ka-dlg-cancel");
        let btnOk = document.getElementById("ka-dlg-ok");

        if (btnX) btnX.onclick = tutup;
        if (btnCancel) btnCancel.onclick = tutup;
        if (btnOk) {
            btnOk.onclick = function() {
                tutup();
                if (typeof onConfirmCallback === "function") onConfirmCallback();
            };
            btnOk.focus();
        }
    };

    window.kaAlert = function(pesan, judulOpt) {
        window.kaShowDialog("alert", pesan, null, judulOpt || "Informasi");
    };

    window.kaConfirm = function(pesan, onYes, judulOpt) {
        window.kaShowDialog("confirm", pesan, onYes, judulOpt || "Konfirmasi");
    };

    window.kaRingkasKunci = function(q) {
        if (!q) return "-";
        let t = String(q.type || "mc").toLowerCase();
        if (t === "pgk") {
            let idxs = Array.isArray(q.correctIndices) ? q.correctIndices : [];
            if (!idxs.length) return "-";
            return idxs.map(function(i) {
                let n = Number(i);
                let huruf = String.fromCharCode(65 + n);
                let optTxt = (Array.isArray(q.options) && q.options[n] !== undefined) ? window.kaStripHtml(q.options[n]) : "";
                return optTxt ? (huruf + ". " + optTxt) : huruf;
            }).join("  |  ");
        }
        if (t === "short_answer" || t === "essay" || (!q.options && q.correctAnswers)) {
            let arr = Array.isArray(q.correctAnswers) ? q.correctAnswers : [];
            let txt = arr.join(" | ");
            return txt.length > 95 ? (txt.slice(0, 95) + "…") : (txt || "-");
        }
        let idx = (typeof q.correctIndex === "number") ? q.correctIndex : 0;
        let huruf = String.fromCharCode(65 + idx);
        let optTxt = (Array.isArray(q.options) && q.options[idx] !== undefined) ? window.kaStripHtml(q.options[idx]) : "";
        return optTxt ? (huruf + ". " + optTxt) : huruf;
    };

    window.kaPasangCSS = function() {
        if (document.getElementById("ka-adaptif-css")) return;
        let st = document.createElement("style");
        st.id = "ka-adaptif-css";
        st.textContent =
            ".ka-shell { background:#ffffff; border-radius:12px; padding:18px 20px; font-family:'Poppins',sans-serif; box-sizing:border-box; }" +
            ".ka-top-modebar { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; padding-bottom:12px; margin-bottom:14px; border-bottom:2px solid #e2e8f0; }" +
            ".ka-mode-tabs { display:inline-flex; background:#f1f5f9; padding:3px; border-radius:10px; border:1px solid #cbd5e1; gap:3px; }" +
            ".ka-mode-tab { border:none; background:transparent; color:#475569; padding:6px 14px; border-radius:8px; font-family:'Poppins',sans-serif; font-size:12px; font-weight:800; cursor:pointer; transition:0.15s; }" +
            ".ka-mode-tab.is-active { background:#0b3954; color:#ffffff; box-shadow:0 2px 6px rgba(11,57,84,0.28); }" +
            ".ka-edit-toolbar { display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-bottom:16px; }" +
            ".ka-tool-btn { border:none; border-radius:8px; padding:7px 12px; color:#ffffff; font-family:'Poppins',sans-serif; font-size:11px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:4px; transition:opacity 0.15s, transform 0.12s; }" +
            ".ka-tool-btn:hover { opacity:0.92; transform:translateY(-1px); }" +

            /* List Soal Editor (Kebal terhadap padding-top:0 !important bawaan style.css) */
            ".ka-list-wrap { display:flex; flex-direction:column; gap:14px; }" +
            "#main-editor-wrapper .ka-q-row { background:#f8fafc; border:1.5px solid #cbd5e1; border-left:5px solid #0284c7; border-radius:12px; padding:18px 20px !important; min-height:112px; box-sizing:border-box; display:flex; flex-direction:column; justify-content:center; transition:border-color 0.15s; }" +
            "#main-editor-wrapper .ka-q-row:hover { border-color:#94a3b8; border-left-color:#0284c7; }" +
            ".ka-q-main { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; flex-wrap:wrap; }" +
            ".ka-q-info { flex:1; min-width:220px; }" +
            ".ka-q-meta { display:flex; align-items:center; gap:7px; flex-wrap:wrap; margin-bottom:8px; }" +
            ".ka-q-num { background:#0b3954; color:#ffffff; font-size:11.5px; font-weight:800; padding:2px 9px; border-radius:6px; }" +
            ".ka-badge { font-size:10.5px; font-weight:800; padding:2px 9px; border-radius:999px; border:1px solid; }" +
            ".ka-q-preview { font-size:13.5px; font-weight:600; color:#1e293b; line-height:1.55; word-break:break-word; }" +
            "#main-editor-wrapper .ka-q-keyline { font-size:12px; color:#0f766e; background:#f0fdfa; border:1px solid #ccfbf1; border-radius:7px; padding:7px 11px !important; margin-top:9px !important; line-height:1.45; }" +
            ".ka-q-actions { display:flex; gap:5px; align-items:center; flex-wrap:wrap; flex-shrink:0; }" +
            ".ka-mini-btn { border:1px solid #cbd5e1; background:#ffffff; color:#334155; border-radius:7px; padding:5px 9px; font-family:'Poppins',sans-serif; font-size:11px; font-weight:700; cursor:pointer; transition:0.12s; }" +
            ".ka-mini-btn:hover:not(:disabled) { background:#e2e8f0; }" +
            ".ka-mini-btn:disabled { opacity:0.38; cursor:not-allowed; }" +
            ".ka-mini-btn.is-alt { background:#f5f3ff; color:#6d28d9; border-color:#c4b5fd; }" +
            ".ka-mini-btn.is-alt:hover { background:#7c3aed; color:#ffffff; border-color:#7c3aed; }" +
            ".ka-mini-btn.is-edit { background:#fef3c7; color:#b45309; border-color:#fcd34d; }" +
            ".ka-mini-btn.is-img { background:#e0f2fe; color:#0369a1; border-color:#7dd3fc; }" +
            ".ka-mini-btn.is-del { background:#fee2e2; color:#dc2626; border-color:#fca5a5; }" +

            /* Sub-Daftar Soal Alternatif */
            "#main-editor-wrapper .ka-alt-sublist { margin-top:12px !important; padding-top:11px !important; border-top:1px dashed #cbd5e1; display:flex; flex-direction:column; gap:8px; }" +
            "#main-editor-wrapper .ka-alt-item { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; background:#ffffff; border:1px solid #ddd6fe; border-left:4px solid #7c3aed; border-radius:9px; padding:10px 12px !important; }" +
            ".ka-alt-left { flex:1; min-width:190px; font-size:12px; color:#334155; line-height:1.5; }" +
            ".ka-alt-pill { display:inline-block; background:#7c3aed; color:#ffffff; font-size:10px; font-weight:800; padding:2px 8px; border-radius:999px; margin-right:6px; }" +

            /* Kartu Preview / Start Screen Siswa (Tinggi Proporsional & Tombol Tepat di Tengah) */
            "#main-editor-wrapper .ka-start-card { background:linear-gradient(135deg,#0b3954 0%,#145374 58%,#0284c7 100%); border-radius:16px; min-height:195px !important; padding:32px 24px !important; color:#ffffff; display:flex; align-items:center; justify-content:center; text-align:center; box-shadow:0 12px 28px rgba(11,57,84,0.22); box-sizing:border-box; }" +
            ".ka-btn-mulai { border:none; border-radius:999px; padding:16px 42px; background:linear-gradient(135deg,#facc15,#f59e0b); color:#0b3954; font-family:'Poppins',sans-serif; font-size:16.5px; font-weight:900; cursor:pointer; box-shadow:0 8px 22px rgba(245,158,11,0.42); transition:transform 0.15s, box-shadow 0.15s; }" +
            ".ka-btn-mulai:hover { transform:translateY(-2px); box-shadow:0 12px 26px rgba(245,158,11,0.55); }" +

            /* Dark Mode */
            "body.dark-mode-active .ka-shell { background:#1e293b; color:#f1f5f9; }" +
            "body.dark-mode-active .ka-top-modebar { border-bottom-color:#334155; }" +
            "body.dark-mode-active .ka-mode-tabs { background:#0f172a; border-color:#334155; }" +
            "body.dark-mode-active .ka-mode-tab { color:#cbd5e1; }" +
            "body.dark-mode-active .ka-q-row { background:#0f172a; border-color:#334155; border-left-color:#38bdf8; }" +
            "body.dark-mode-active .ka-q-preview { color:#f8fafc; }" +
            "body.dark-mode-active .ka-q-keyline { background:#134e4a; border-color:#0f766e; color:#ccfbf1; }" +
            "body.dark-mode-active .ka-alt-item { background:#1e293b; border-color:#4c1d95; }" +
            "body.dark-mode-active .ka-alt-left { color:#e2e8f0; }" +
            "body.dark-mode-active .ka-mini-btn { background:#1e293b; color:#e2e8f0; border-color:#475569; }" +
            "body.a4-present-mode-active .block-wrapper.a4-present-current .ka-top-modebar, body.a4-present-mode-active .block-wrapper.a4-present-current .ka-edit-toolbar { display:none !important; }";
        document.head.appendChild(st);
    };

    // =========================================================================
    // 2. RENDER BLOK KUIS BARU (TOGGLE EDIT / PREVIEW + LIST SOAL EDITOR)
    // =========================================================================
    window.kaSetModeBlok = function(blockIdx, modeBaru) {
        window._kaBlockModeMap[blockIdx] = (modeBaru === "preview") ? "preview" : "edit";
        if (typeof window.renderBlocks === "function") {
            window.renderBlocks();
        }
    };

    window.kaHapusSoalUtama = function(blockIdx, qIdx) {
        let blok = window.contentBlocksData && window.contentBlocksData[blockIdx];
        if (!blok || !Array.isArray(blok.questions) || !blok.questions[qIdx]) return;
        window.kaConfirm("Hapus soal nomor " + (qIdx + 1) + " beserta seluruh soal alternatifnya?", function() {
            blok.questions.splice(qIdx, 1);
            if (typeof window.simpanDaftarSoalKuisInline === "function") {
                window.simpanDaftarSoalKuisInline(blockIdx);
            }
        }, "Hapus Soal");
    };

    window.kaBangunHTMLBlokKuisAdaptif = function(blok, index, titleStr, isEdit) {
        window.kaPasangCSS();
        let questions = Array.isArray(blok.questions) ? blok.questions : [];
        let judulRaw = String(titleStr || blok.quizTitle || "Uji Pemahaman").replace(/🧩/g, "").trim() || "Uji Pemahaman";
        let judulEscAttr = judulRaw.replace(/'/g, "\\'");
        let activeTab = isEdit ? (window._kaBlockModeMap[index] || "edit") : "preview";

        let totalSoal = questions.length;
        let totalPunyaAlt = questions.filter(function(q) {
            return Array.isArray(q.alternatives) && q.alternatives.length > 0;
        }).length;

        let html = '<div class="quiz-container ka-shell" id="inline-kuis-' + index + '" style="margin:0; border:none; box-shadow:none;">';

        if (isEdit) {
            html +=
                '<div class="ka-top-modebar">' +
                    '<div class="ka-mode-tabs">' +
                        '<button type="button" class="ka-mode-tab' + (activeTab === "edit" ? " is-active" : "") + '" onclick="window.kaSetModeBlok(' + index + ',\'edit\')">✏️ Edit (' + totalSoal + ')</button>' +
                        '<button type="button" class="ka-mode-tab' + (activeTab === "preview" ? " is-active" : "") + '" onclick="window.kaSetModeBlok(' + index + ',\'preview\')">👁️ Preview</button>' +
                    '</div>' +
                    '<div style="font-size:11px; font-weight:700; color:#64748b;">' +
                        '🎯 Adaptif: <b style="color:#6d28d9;">' + totalPunyaAlt + '/' + totalSoal + '</b> soal punya alternatif' +
                    '</div>' +
                '</div>';
        }

        // === TAMPILAN 1: MODE PREVIEW / SISWA (RINGKAS & LANGSUNG MULAI) ===
        if (activeTab === "preview") {
            html +=
                '<div class="ka-start-card">' +
                    (totalSoal > 0
                        ? '<button type="button" class="ka-btn-mulai" onclick="window.kaBukaRuangKuisFokus(' + index + ',\'' + judulEscAttr + '\')">🚀 Mulai Kuis Sekarang (' + totalSoal + ' Soal)</button>'
                        : '<div style="font-size:12.5px; color:#fde047; font-weight:700;">⚠️ Belum ada soal. Pindah ke tab <b>✏️ Edit</b> untuk menambahkan soal.</div>') +
                '</div>' +
                '</div>';
            return html;
        }

        // === TAMPILAN 2: MODE EDIT (TOOLBAR + LIST SOAL EDITOR + SOAL ALTERNATIF) ===
        html +=
            '<div class="ka-edit-toolbar">' +
                '<button type="button" class="ka-tool-btn" style="background:#2c3e50;" onclick="cetakKuisPDF(\'inline-kuis-' + index + '\',\'' + judulEscAttr + '\')">🖨️ PDF</button>' +
                '<button type="button" class="ka-tool-btn" style="background:#2980b9;" onclick="exportWordKuis(\'inline-kuis-' + index + '\',\'' + judulEscAttr + '\')">📄 Word</button>' +
                '<button type="button" class="ka-tool-btn" style="background:#0284c7;" onclick="window.bukaModalFormSoalInline(' + index + ', -1)">➕ Tambah</button>' +
                '<button type="button" class="ka-tool-btn" style="background:#d97706;" onclick="window.bukaModalEditMassalKuisInline(' + index + ')">✏️ Edit Semua</button>' +
                '<button type="button" class="ka-tool-btn" style="background:#2e7d32;" onclick="bukaAIQuizModal(' + index + ')">🤖 Ekstrak</button>' +
                '<button type="button" class="ka-tool-btn" style="background:#0f766e;" onclick="window.tarikBankLatihanKeKuisInline(' + index + ')">📥 Bank Latihan</button>' +
                '<button type="button" class="ka-tool-btn" style="background:#7c3aed;" onclick="window.kaBukaModalAutoAlternatifAI(' + index + ')">✨ Prompt &amp; Import Alternatif AI</button>' +
            '</div>';

        if (totalSoal === 0) {
            html +=
                '<div style="text-align:center; padding:28px 14px; border:2px dashed #cbd5e1; border-radius:12px; color:#64748b; font-size:13px;">' +
                    '<div style="font-size:28px; margin-bottom:6px;">🧩</div>' +
                    '<b>Belum ada soal di blok ini.</b><br>' +
                    '<span style="font-size:11.5px;">Gunakan tombol <b>➕ Tambah</b>, <b>🤖 Ekstrak</b>, atau <b>📥 Bank Latihan</b> di atas.</span>' +
                '</div></div>';
            return html;
        }

        html += '<div class="ka-list-wrap">';
        questions.forEach(function(q, qIdx) {
            let tInfo = window.kaLabelTipe(q);
            let teksRingkas = window.kaStripHtml(q.question || "(Pertanyaan kosong)");
            if (teksRingkas.length > 175) teksRingkas = teksRingkas.slice(0, 175) + "…";
            let adaImg = /<img\s/i.test(String(q.question || ""));
            let alts = Array.isArray(q.alternatives) ? q.alternatives : [];
            let kunciRingkas = window.kaRingkasKunci(q);

            let altBadgeStyle = alts.length > 0
                ? "background:#f5f3ff; color:#6d28d9; border-color:#c4b5fd;"
                : "background:#f1f5f9; color:#64748b; border-color:#cbd5e1;";

            html +=
                '<div class="ka-q-row" id="inline-q-' + index + '-' + qIdx + '">' +
                    '<div class="ka-q-main">' +
                        '<div class="ka-q-info">' +
                            '<div class="ka-q-meta">' +
                                '<span class="ka-q-num">#' + (qIdx + 1) + '</span>' +
                                '<span class="ka-badge" style="background:' + tInfo.bg + '; color:' + tInfo.col + '; border-color:' + tInfo.bd + ';">' + tInfo.code + '</span>' +
                                '<span class="ka-badge" style="' + altBadgeStyle + '">🔁 ' + alts.length + '/2 Alternatif</span>' +
                                (adaImg ? '<span class="ka-badge" style="background:#ecfeff; color:#0e7490; border-color:#67e8f9;">🖼️ Gambar</span>' : '') +
                            '</div>' +
                            '<div class="ka-q-preview">' + window.kaEscHtml(teksRingkas) + '</div>' +
                            '<div class="ka-q-keyline"><b>Kunci:</b> ' + window.kaEscHtml(kunciRingkas) + '</div>' +
                        '</div>' +
                        '<div class="ka-q-actions">' +
                            '<button type="button" class="ka-mini-btn" onclick="window.geserSoalInline(' + index + ',' + qIdx + ',-1)" ' + (qIdx === 0 ? 'disabled' : '') + ' title="Naik">▲</button>' +
                            '<button type="button" class="ka-mini-btn" onclick="window.geserSoalInline(' + index + ',' + qIdx + ',1)" ' + (qIdx === totalSoal - 1 ? 'disabled' : '') + ' title="Turun">▼</button>' +
                            '<button type="button" class="ka-mini-btn is-alt" onclick="window.kaBukaModalFormAlternatif(' + index + ',' + qIdx + ',-1)" title="Tambah Soal Alternatif untuk Remediasi (Maks. 2)">+ Alternatif</button>' +
                            '<button type="button" class="ka-mini-btn is-edit" onclick="window.bukaModalFormSoalInline(' + index + ',' + qIdx + ')" title="Edit Soal Utama">✏️ Edit</button>' +
                            '<button type="button" class="ka-mini-btn is-img" onclick="window.kaUploadGambarKeSoalUtama(' + index + ',' + qIdx + ')" title="Sisipkan Gambar ke Soal Utama">🖼️</button>' +
                            '<button type="button" class="ka-mini-btn is-del" onclick="window.kaHapusSoalUtama(' + index + ',' + qIdx + ')" title="Hapus Soal">🗑️</button>' +
                        '</div>' +
                    '</div>';

            if (alts.length > 0) {
                html += '<div class="ka-alt-sublist">';
                alts.forEach(function(alt, aIdx) {
                    let aTipe = window.kaLabelTipe(alt);
                    let aTeks = window.kaStripHtml(alt.question || "(Kosong)");
                    if (aTeks.length > 130) aTeks = aTeks.slice(0, 130) + "…";
                    let adaHint = Boolean(alt.hint && String(alt.hint).trim());
                    html +=
                        '<div class="ka-alt-item">' +
                            '<div class="ka-alt-left">' +
                                '<span class="ka-alt-pill">Remedi Putaran ' + (aIdx + 1) + ' • ' + aTipe.code + '</span>' +
                                (adaHint ? '<span style="font-size:10px; color:#0f766e; font-weight:800; margin-right:5px;">💡 Kartu Materi</span>' : '') +
                                '<span>' + window.kaEscHtml(aTeks) + '</span>' +
                                '<div style="color:#0f766e; font-size:11px; margin-top:3px;"><b>Kunci:</b> ' + window.kaEscHtml(window.kaRingkasKunci(alt)) + '</div>' +
                            '</div>' +
                            '<div style="display:flex; gap:4px; flex-shrink:0;">' +
                                '<button type="button" class="ka-mini-btn is-edit" onclick="window.kaBukaModalFormAlternatif(' + index + ',' + qIdx + ',' + aIdx + ')" title="Edit Soal Alternatif">✏️</button>' +
                                '<button type="button" class="ka-mini-btn is-del" onclick="window.kaHapusSoalAlternatif(' + index + ',' + qIdx + ',' + aIdx + ')" title="Hapus Soal Alternatif">🗑️</button>' +
                            '</div>' +
                        '</div>';
                });
                html += '</div>';
            }

            html += '</div>';
        });
        html += '</div></div>';
        return html;
    };

    window.kaUploadGambarKeSoalUtama = function(blockIdx, qIdx) {
        let blok = window.contentBlocksData && window.contentBlocksData[blockIdx];
        if (!blok || !blok.questions || !blok.questions[qIdx]) return;
        let inp = document.getElementById("ka-upload-img-input");
        if (!inp) {
            inp = document.createElement("input");
            inp.type = "file";
            inp.id = "ka-upload-img-input";
            inp.accept = "image/*";
            inp.style.display = "none";
            document.body.appendChild(inp);
        }
        inp.onchange = async function() {
            let f = this.files && this.files[0];
            this.value = "";
            if (!f || typeof window.siapkanUrlGambarKuis !== "function") return;
            let statusBar = document.getElementById("save-status-bar");
            if (statusBar) statusBar.innerHTML = "<span style='color:#e67e22;'>⏳ Mengunggah gambar soal...</span>";
            let res = await window.siapkanUrlGambarKuis(f);
            if (!res || !res.url) return window.kaAlert("⚠️ Gagal mengunggah gambar.");
            let imgTag = '<br><img src="' + res.url + '" alt="Gambar Soal" style="max-width:100%; height:auto; border-radius:6px; margin:6px 0;">';
            blok.questions[qIdx].question = String(blok.questions[qIdx].question || "") + imgTag;
            if (typeof window.simpanDaftarSoalKuisInline === "function") {
                window.simpanDaftarSoalKuisInline(blockIdx);
            }
            if (statusBar) statusBar.innerHTML = "<span style='color:#2ecc71;'>☁️ Gambar ditambahkan ke Soal #" + (qIdx + 1) + "!</span>";
        };
        inp.click();
    };

    // =========================================================================
    // 3. MODAL TAMBAH / EDIT SOAL ALTERNATIF (FORM MANUAL & FORMAT TEKS BIASA)
    // =========================================================================
    window._kaAltInputTab = "manual";

    window.kaPastikanModalAlternatifAda = function() {
        let modal = document.getElementById("modal-ka-form-alternatif");
        if (modal) return modal;

        modal = document.createElement("div");
        modal.id = "modal-ka-form-alternatif";
        modal.className = "modal-overlay";
        modal.style.zIndex = "1000220";
        modal.onclick = function(e) {
            if (e.target === modal) window.tutupModal("modal-ka-form-alternatif");
        };

        modal.innerHTML =
            '<div class="modal-box" style="width:640px; max-width:95vw; max-height:92vh; display:flex; flex-direction:column; border-radius:14px; overflow:hidden;">' +
                '<div class="modal-header" style="background:linear-gradient(135deg,#5b21b6,#7c3aed); color:#ffffff; padding:13px 16px;">' +
                    '<div>' +
                        '<h3 id="ka-alt-modal-title" style="margin:0; font-size:15.5px;">🔁 Tambah Soal Alternatif (Remediasi)</h3>' +
                        '<div id="ka-alt-parent-preview" style="font-size:11px; color:#ede9fe; margin-top:2px; max-width:520px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;"></div>' +
                    '</div>' +
                    '<button type="button" class="close-btn" style="color:#ffffff;" onclick="window.tutupModal(\'modal-ka-form-alternatif\')">✕</button>' +
                '</div>' +
                '<div class="modal-body" style="padding:15px 16px; background:#f8fafc; display:flex; flex-direction:column; gap:11px; overflow-y:auto;">' +
                    '<div style="display:flex; gap:6px; background:#ede9fe; padding:4px; border-radius:10px; border:1px solid #c4b5fd;">' +
                        '<button type="button" id="ka-alt-tab-manual" onclick="window.kaSetTabModalAlt(\'manual\')" style="flex:1; border:none; border-radius:8px; padding:7px 10px; font-family:Poppins,sans-serif; font-size:12px; font-weight:800; cursor:pointer;">📝 Form Manual</button>' +
                        '<button type="button" id="ka-alt-tab-teks" onclick="window.kaSetTabModalAlt(\'teks\')" style="flex:1; border:none; border-radius:8px; padding:7px 10px; font-family:Poppins,sans-serif; font-size:12px; font-weight:800; cursor:pointer;">📋 Upload / Paste Format Teks</button>' +
                    '</div>' +

                    '<div id="ka-alt-panel-manual" style="display:flex; flex-direction:column; gap:11px;">' +
                        '<div style="background:#f0fdfa; border:1.5px solid #5eead4; border-radius:10px; padding:10px 12px;">' +
                            '<label style="font-size:11.5px; font-weight:800; color:#0f766e; display:block; margin-bottom:4px;">💡 Kartu Pengingat Materi Sebelum Soal Remedi (Opsional)</label>' +
                            '<textarea id="ka-alt-hint" class="input-box" rows="2" style="margin:0; padding:8px; font-size:12.5px; resize:vertical;" placeholder="Contoh: Kingdom Monera = organisme bersel satu (uniseluler) dan prokariotik."></textarea>' +
                        '</div>' +

                        '<div>' +
                            '<label style="font-size:11.5px; font-weight:800; color:#334155; display:block; margin-bottom:4px;">Tipe Soal Alternatif</label>' +
                            '<select id="ka-alt-tipe" class="input-box" style="margin:0; padding:8px; font-weight:700;" onchange="window.kaOnUbahTipeAlt()">' +
                                '<option value="mc">Pilihan Ganda (PG - 1 Jawaban Benar)</option>' +
                                '<option value="pgk">Pilihan Ganda Kompleks (PGK - Multi Jawaban)</option>' +
                                '<option value="short_answer">Isian Singkat (IS)</option>' +
                            '</select>' +
                        '</div>' +

                        '<div>' +
                            '<label style="font-size:11.5px; font-weight:800; color:#334155; display:block; margin-bottom:4px;">Pertanyaan Alternatif (Serupa tapi tak sama)</label>' +
                            '<textarea id="ka-alt-question" class="input-box" rows="3" style="margin:0; padding:9px; font-size:13px; resize:vertical;" placeholder="Ketik soal paralel dengan redaksi berbeda..."></textarea>' +
                        '</div>' +

                        '<div id="ka-alt-opsi-wrap" style="background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:11px; display:flex; flex-direction:column; gap:7px;">' +
                            '<div style="display:flex; justify-content:space-between; align-items:center;">' +
                                '<span id="ka-alt-opsi-label" style="font-size:11.5px; font-weight:800; color:#0b3954;">Opsi Jawaban</span>' +
                                '<button type="button" onclick="window.kaTambahOpsiAlt()" style="background:#ede9fe; color:#6d28d9; border:1px solid #c4b5fd; border-radius:6px; padding:3px 9px; font-size:11px; font-weight:800; cursor:pointer;">+ Tambah Opsi</button>' +
                            '</div>' +
                            '<div id="ka-alt-opsi-list" style="display:flex; flex-direction:column; gap:6px;"></div>' +
                        '</div>' +

                        '<div id="ka-alt-kunci-wrap" style="display:none;">' +
                            '<label style="font-size:11.5px; font-weight:800; color:#334155; display:block; margin-bottom:4px;">Kunci Jawaban Isian (Pisahkan variasi dengan tanda | )</label>' +
                            '<input type="text" id="ka-alt-kunci-teks" class="input-box" style="margin:0; padding:8px; font-size:13px;" placeholder="Contoh: uniseluler | bersel satu">' +
                        '</div>' +

                        '<div>' +
                            '<label style="font-size:11.5px; font-weight:800; color:#334155; display:block; margin-bottom:4px;">Pembahasan Singkat (Opsional)</label>' +
                            '<textarea id="ka-alt-explanation" class="input-box" rows="2" style="margin:0; padding:8px; font-size:12.5px; resize:vertical;" placeholder="Penjelasan singkat jika siswa masih keliru..."></textarea>' +
                        '</div>' +
                    '</div>' +

                    '<div id="ka-alt-panel-teks" style="display:none; flex-direction:column; gap:8px;">' +
                        '<div style="background:#eff6ff; border:1px dashed #93c5fd; border-radius:9px; padding:9px 11px; font-size:11px; color:#1e3a8a; line-height:1.45;">' +
                            '<b>Format Teks Biasa:</b> Gunakan format seperti Ekstrak Soal (<code>Soal:</code>, opsi <code>A. B. C. D. E.</code>, <code>Kunci:</code>, <code>Pembahasan:</code>, plus opsional <code>Pengingat:</code>). ' +
                            'Untuk menambah 2 putaran sekaligus, pisahkan antar soal dengan <code>---</code> atau baris kosong.' +
                        '</div>' +
                        '<textarea id="ka-alt-raw-text" class="input-box" rows="11" style="margin:0; padding:10px; font-family:monospace; font-size:12.5px; line-height:1.5; resize:vertical;" placeholder="Pengingat: Kingdom Monera tersusun atas 1 sel (uniseluler).\nSoal: Kingdom Monera disebut juga uniseluler yang artinya...\nA. Bersel satu\nB. Bersel banyak\nC. Tidak memiliki sel\nD. Hidup berkoloni\nE. Bersel majemuk\nKunci: A\nPembahasan: Uni berarti satu, seluler berarti sel."></textarea>' +
                    '</div>' +

                    '<div style="display:flex; justify-content:flex-end; gap:8px; padding-top:2px;">' +
                        '<button type="button" class="btn-action" style="background:#64748b; width:auto; padding:9px 16px; font-size:12.5px;" onclick="window.tutupModal(\'modal-ka-form-alternatif\')">Batal</button>' +
                        '<button type="button" class="btn-action" style="background:#7c3aed; width:auto; padding:9px 20px; font-size:12.5px; font-weight:800;" onclick="window.kaSimpanFormAlternatif()">💾 Simpan Soal Alternatif</button>' +
                    '</div>' +
                '</div>' +
            '</div>';

        document.body.appendChild(modal);
        return modal;
    };

    window.kaSetTabModalAlt = function(tabName) {
        window._kaAltInputTab = (tabName === "teks") ? "teks" : "manual";
        let isTeks = (window._kaAltInputTab === "teks");
        let pMan = document.getElementById("ka-alt-panel-manual");
        let pTks = document.getElementById("ka-alt-panel-teks");
        let bMan = document.getElementById("ka-alt-tab-manual");
        let bTks = document.getElementById("ka-alt-tab-teks");

        if (pMan) pMan.style.display = isTeks ? "none" : "flex";
        if (pTks) pTks.style.display = isTeks ? "flex" : "none";
        if (bMan) {
            bMan.style.background = isTeks ? "transparent" : "#6d28d9";
            bMan.style.color = isTeks ? "#5b21b6" : "#ffffff";
        }
        if (bTks) {
            bTks.style.background = isTeks ? "#6d28d9" : "transparent";
            bTks.style.color = isTeks ? "#ffffff" : "#5b21b6";
        }
    };

    window.kaParseFormatTeksAlternatif = function(rawText) {
        let blocks = String(rawText || "").trim().split(/\n\s*\n|\n---\n/);
        let hasil = [];
        let reBenarAkhir = /[\(\[]\s*benar\s*[\)\]][\.\;\,\s]*$/i;
        let reSalahAkhir = /[\(\[]\s*salah\s*[\)\]][\.\;\,\s]*$/i;

        blocks.forEach(function(b) {
            let lines = b.trim().split("\n").map(function(l) { return l.trim(); }).filter(function(l) { return l.length > 0 && l !== "---"; });
            if (lines.length === 0) return;

            let qObj = { type: "mc", hint: "", question: "", options: [], correctIndex: 0, correctIndices: [], correctAnswers: [], explanation: "" };
            let isOpts = false;
            let isExp = false;

            lines.forEach(function(line) {
                let low = line.toLowerCase();
                if (low.indexOf("pengingat:") === 0 || low.indexOf("hint:") === 0 || low.indexOf("kartu:") === 0) {
                    isOpts = false; isExp = false;
                    qObj.hint = line.substring(line.indexOf(":") + 1).trim();
                } else if (low.indexOf("soal:") === 0) {
                    isOpts = false; isExp = false;
                    qObj.question = line.substring(5).trim();
                } else if (low.indexOf("tipe:") === 0) {
                    let t = low.substring(5).trim();
                    if (t === "is" || t === "isian singkat" || t === "isian") qObj.type = "short_answer";
                    else if (t === "pgk" || t.indexOf("kompleks") !== -1) qObj.type = "pgk";
                } else if (low.indexOf("kunci:") === 0) {
                    isOpts = false; isExp = false;
                    let k = line.substring(6).trim();
                    if (qObj.type === "short_answer" || qObj.options.length === 0) {
                        qObj.type = "short_answer";
                        qObj.correctAnswers = k.split("|").map(function(s) { return s.trim(); }).filter(Boolean);
                    } else {
                        let normHuruf = (typeof window.normalisasiKunciPGK === "function")
                            ? window.normalisasiKunciPGK(k, qObj.options)
                            : k.toUpperCase().replace(/[^A-H]/g, "").split("");
                        if (qObj.type === "pgk" || normHuruf.length > 1) {
                            qObj.type = "pgk";
                            qObj.correctIndices = normHuruf.map(function(ch) { return ch.charCodeAt(0) - 65; }).filter(function(i) { return i >= 0 && i < qObj.options.length; });
                        } else if (normHuruf.length === 1) {
                            let code = normHuruf[0].charCodeAt(0) - 65;
                            if (code >= 0 && code < qObj.options.length) qObj.correctIndex = code;
                        }
                    }
                } else if (low.indexOf("pembahasan:") === 0) {
                    isOpts = false; isExp = true;
                    qObj.explanation = line.substring(11).trim();
                } else if (/^[a-hA-H][\.\)]/.test(line)) {
                    isOpts = true; isExp = false;
                    let optIdx = line.charAt(0).toUpperCase().charCodeAt(0) - 65;
                    let optText = line.substring(2).trim();
                    if (reBenarAkhir.test(optText)) {
                        qObj.type = "pgk";
                        optText = optText.replace(reBenarAkhir, "").trim();
                        qObj.correctIndices.push(optIdx);
                    } else if (reSalahAkhir.test(optText)) {
                        qObj.type = "pgk";
                        optText = optText.replace(reSalahAkhir, "").trim();
                    }
                    qObj.options.push(optText);
                } else {
                    if (isExp) qObj.explanation += (qObj.explanation ? "<br>" : "") + line;
                    else if (isOpts && qObj.options.length > 0) qObj.options[qObj.options.length - 1] += " " + line;
                    else if (qObj.question && qObj.options.length === 0) qObj.question += "<br>" + line;
                }
            });

            if (qObj.type === "pgk") {
                qObj.correctIndices = Array.from(new Set(qObj.correctIndices)).sort(function(a, b) { return a - b; });
                if (qObj.correctIndices.length === 0) qObj.correctIndices = [0];
            }
            if (qObj.question) hasil.push(qObj);
        });

        return hasil;
    };

    window.kaBacaOpsiSementaraAlt = function() {
        let st = window._kaAltFormState;
        let inputs = document.querySelectorAll("#ka-alt-opsi-list .ka-alt-opt-inp");
        if (inputs.length > 0) st.options = Array.from(inputs).map(function(inp) { return inp.value; });
        let tipe = (document.getElementById("ka-alt-tipe") || {}).value || "mc";
        if (tipe === "mc") {
            let ck = document.querySelector("#ka-alt-opsi-list input[name='ka-alt-radio']:checked");
            if (ck) st.correctIndex = parseInt(ck.value, 10) || 0;
        } else if (tipe === "pgk") {
            let cks = document.querySelectorAll("#ka-alt-opsi-list .ka-alt-chk:checked");
            st.correctIndices = Array.from(cks).map(function(cb) { return parseInt(cb.value, 10); });
        }
    };

    window.kaRenderOpsiAlt = function() {
        let st = window._kaAltFormState;
        let tipe = (document.getElementById("ka-alt-tipe") || {}).value || "mc";
        let listEl = document.getElementById("ka-alt-opsi-list");
        let lblEl = document.getElementById("ka-alt-opsi-label");
        if (!listEl) return;
        if (lblEl) lblEl.innerText = tipe === "pgk" ? "Opsi Jawaban (Centang semua yang benar)" : "Opsi Jawaban (Pilih 1 kunci benar)";

        listEl.innerHTML = st.options.map(function(val, i) {
            let huruf = String.fromCharCode(65 + i);
            let safeVal = window.kaEscHtml(val);
            let ctrl = tipe === "pgk"
                ? '<input type="checkbox" class="ka-alt-chk" value="' + i + '" ' + (st.correctIndices.indexOf(i) !== -1 ? "checked" : "") + ' style="width:17px;height:17px;accent-color:#7c3aed;cursor:pointer;">'
                : '<input type="radio" name="ka-alt-radio" value="' + i + '" ' + (st.correctIndex === i ? "checked" : "") + ' style="width:17px;height:17px;accent-color:#7c3aed;cursor:pointer;">';
            return '<div style="display:flex; align-items:center; gap:7px;">' +
                ctrl +
                '<span style="font-weight:800; color:#5b21b6; width:18px;">' + huruf + '.</span>' +
                '<input type="text" class="input-box ka-alt-opt-inp" value="' + safeVal + '" placeholder="Isi opsi ' + huruf + '..." style="margin:0; padding:7px 9px; flex:1; font-size:12.5px;">' +
                (st.options.length > 2 ? '<button type="button" onclick="window.kaHapusOpsiAlt(' + i + ')" style="background:#fee2e2; color:#dc2626; border:1px solid #fca5a5; border-radius:6px; width:28px; height:30px; cursor:pointer; font-weight:800;">✕</button>' : '') +
            '</div>';
        }).join("");
    };

    window.kaOnUbahTipeAlt = function() {
        window.kaBacaOpsiSementaraAlt();
        let tipe = (document.getElementById("ka-alt-tipe") || {}).value || "mc";
        let isOpsi = (tipe === "mc" || tipe === "pgk");
        document.getElementById("ka-alt-opsi-wrap").style.display = isOpsi ? "flex" : "none";
        document.getElementById("ka-alt-kunci-wrap").style.display = isOpsi ? "none" : "block";
        if (isOpsi) {
            if (!window._kaAltFormState.options || window._kaAltFormState.options.length < 2) {
                window._kaAltFormState.options = ["", "", "", "", ""];
            }
            window.kaRenderOpsiAlt();
        }
    };

    window.kaTambahOpsiAlt = function() {
        window.kaBacaOpsiSementaraAlt();
        if (window._kaAltFormState.options.length >= 6) return window.kaAlert("Maksimal 6 opsi jawaban.");
        window._kaAltFormState.options.push("");
        window.kaRenderOpsiAlt();
    };

    window.kaHapusOpsiAlt = function(optIdx) {
        window.kaBacaOpsiSementaraAlt();
        let st = window._kaAltFormState;
        if (st.options.length <= 2) return;
        st.options.splice(optIdx, 1);
        if (st.correctIndex >= st.options.length) st.correctIndex = 0;
        st.correctIndices = st.correctIndices.filter(function(i) { return i !== optIdx; }).map(function(i) { return i > optIdx ? i - 1 : i; });
        window.kaRenderOpsiAlt();
    };

    window.kaBukaModalFormAlternatif = function(blockIdx, qIdx, altIdx) {
        let blok = window.contentBlocksData && window.contentBlocksData[blockIdx];
        if (!blok || !Array.isArray(blok.questions) || !blok.questions[qIdx]) return;
        let qInduk = blok.questions[qIdx];
        if (!Array.isArray(qInduk.alternatives)) qInduk.alternatives = [];

        let isEditExisting = (typeof altIdx === "number" && altIdx >= 0 && qInduk.alternatives[altIdx]);
        if (!isEditExisting && qInduk.alternatives.length >= 2) {
            return window.kaAlert("Maksimal 2 soal alternatif (untuk maks. 2 putaran remediasi) pada setiap soal. Klik ✏️ pada alternatif yang ada jika ingin mengubahnya.");
        }

        window.kaPastikanModalAlternatifAda();
        let altObj = isEditExisting ? qInduk.alternatives[altIdx] : null;
        let st = window._kaAltFormState;
        st.blockIdx = blockIdx;
        st.qIdx = qIdx;
        st.altIdx = isEditExisting ? altIdx : -1;

        let putaranKe = isEditExisting ? (altIdx + 1) : (qInduk.alternatives.length + 1);
        let tipeAwal = altObj ? (altObj.type || "mc") : (qInduk.type === "essay" ? "short_answer" : (qInduk.type || "mc"));
        st.options = (altObj && Array.isArray(altObj.options) && altObj.options.length >= 2) ? altObj.options.slice() : ["", "", "", "", ""];
        st.correctIndex = (altObj && typeof altObj.correctIndex === "number") ? altObj.correctIndex : 0;
        st.correctIndices = (altObj && Array.isArray(altObj.correctIndices)) ? altObj.correctIndices.slice() : [0];

        document.getElementById("ka-alt-modal-title").innerText = (isEditExisting ? "✏️ Edit " : "➕ Tambah ") + "Soal Alternatif (Remedi Putaran " + putaranKe + ")";
        document.getElementById("ka-alt-parent-preview").innerText = "Induk #" + (qIdx + 1) + ": " + window.kaStripHtml(qInduk.question || "");
        document.getElementById("ka-alt-hint").value = altObj ? String(altObj.hint || "").replace(/<br\s*\/?>/gi, "\n") : "";
        document.getElementById("ka-alt-tipe").value = tipeAwal;
        document.getElementById("ka-alt-question").value = altObj ? String(altObj.question || "").replace(/<br\s*\/?>/gi, "\n") : "";
        document.getElementById("ka-alt-kunci-teks").value = (altObj && Array.isArray(altObj.correctAnswers)) ? altObj.correctAnswers.join(" | ") : "";
        document.getElementById("ka-alt-explanation").value = altObj ? String(altObj.explanation || "").replace(/<br\s*\/?>/gi, "\n") : "";
        document.getElementById("ka-alt-raw-text").value = (altObj && typeof window.konversiKuisInlineKeTeks === "function")
            ? ((altObj.hint ? ("Pengingat: " + String(altObj.hint).replace(/<br\s*\/?>/gi, " ") + "\n") : "") + window.konversiKuisInlineKeTeks([altObj]))
            : "";

        let isOpsi = (tipeAwal === "mc" || tipeAwal === "pgk");
        document.getElementById("ka-alt-opsi-wrap").style.display = isOpsi ? "flex" : "none";
        document.getElementById("ka-alt-kunci-wrap").style.display = isOpsi ? "none" : "block";
        if (isOpsi) window.kaRenderOpsiAlt();

        window.kaSetTabModalAlt("manual");
        window.bukaModal("modal-ka-form-alternatif");
    };

    window.kaSimpanFormAlternatif = function() {
        let st = window._kaAltFormState;
        let blok = window.contentBlocksData && window.contentBlocksData[st.blockIdx];
        if (!blok || !blok.questions || !blok.questions[st.qIdx]) return;
        let qInduk = blok.questions[st.qIdx];
        if (!Array.isArray(qInduk.alternatives)) qInduk.alternatives = [];

        if (window._kaAltInputTab === "teks") {
            let raw = (document.getElementById("ka-alt-raw-text").value || "").trim();
            if (!raw) return window.kaAlert("⚠️ Paste teks soal dengan format biasa (Soal:, A., B., Kunci:) terlebih dahulu.");
            let parsed = window.kaParseFormatTeksAlternatif(raw);
            if (parsed.length === 0) return window.kaAlert("⚠️ Format soal tidak dikenali. Pastikan diawali baris 'Soal:' dan disertai 'Kunci:'.");

            if (st.altIdx >= 0 && qInduk.alternatives[st.altIdx]) {
                qInduk.alternatives[st.altIdx] = parsed[0];
            } else {
                let sisaSlot = Math.max(0, 2 - qInduk.alternatives.length);
                parsed.slice(0, sisaSlot).forEach(function(item) { qInduk.alternatives.push(item); });
            }

            window.tutupModal("modal-ka-form-alternatif");
            if (typeof window.simpanDaftarSoalKuisInline === "function") {
                window.simpanDaftarSoalKuisInline(st.blockIdx);
            }
            return;
        }

        window.kaBacaOpsiSementaraAlt();
        let tipe = (document.getElementById("ka-alt-tipe") || {}).value || "mc";
        let hintText = ((document.getElementById("ka-alt-hint") || {}).value || "").trim().replace(/\r?\n/g, "<br>");
        let qText = ((document.getElementById("ka-alt-question") || {}).value || "").trim().replace(/\r?\n/g, "<br>");
        let expText = ((document.getElementById("ka-alt-explanation") || {}).value || "").trim().replace(/\r?\n/g, "<br>");
        if (!qText) return window.kaAlert("⚠️ Pertanyaan alternatif wajib diisi!");

        let newAlt = {
            type: tipe,
            hint: hintText,
            question: qText,
            options: [],
            correctIndex: 0,
            correctIndices: [],
            correctAnswers: [],
            explanation: expText
        };

        if (tipe === "mc" || tipe === "pgk") {
            let opsiBersih = st.options.map(function(s) { return String(s || "").trim(); }).filter(Boolean);
            if (opsiBersih.length < 2) return window.kaAlert("⚠️ Isi minimal 2 opsi jawaban!");
            newAlt.options = opsiBersih;
            if (tipe === "mc") {
                newAlt.correctIndex = Math.max(0, Math.min(opsiBersih.length - 1, st.correctIndex || 0));
            } else {
                let valid = st.correctIndices.filter(function(i) { return i >= 0 && i < opsiBersih.length; });
                if (valid.length === 0) return window.kaAlert("⚠️ Centang minimal 1 kunci jawaban benar!");
                newAlt.correctIndices = Array.from(new Set(valid)).sort(function(a, b) { return a - b; });
            }
        } else {
            let rawK = ((document.getElementById("ka-alt-kunci-teks") || {}).value || "").trim();
            if (!rawK) return window.kaAlert("⚠️ Isi kunci jawaban isian singkat!");
            newAlt.correctAnswers = rawK.split("|").map(function(s) { return s.trim(); }).filter(Boolean);
        }

        if (st.altIdx >= 0 && qInduk.alternatives[st.altIdx]) {
            qInduk.alternatives[st.altIdx] = newAlt;
        } else {
            qInduk.alternatives.push(newAlt);
        }

        window.tutupModal("modal-ka-form-alternatif");
        if (typeof window.simpanDaftarSoalKuisInline === "function") {
            window.simpanDaftarSoalKuisInline(st.blockIdx);
        }
    };

    window.kaHapusSoalAlternatif = function(blockIdx, qIdx, altIdx) {
        let blok = window.contentBlocksData && window.contentBlocksData[blockIdx];
        if (!blok || !blok.questions || !blok.questions[qIdx]) return;
        window.kaConfirm("Hapus soal alternatif Putaran " + (altIdx + 1) + " pada soal #" + (qIdx + 1) + "?", function() {
            blok.questions[qIdx].alternatives.splice(altIdx, 1);
            if (typeof window.simpanDaftarSoalKuisInline === "function") {
                window.simpanDaftarSoalKuisInline(blockIdx);
            }
        }, "Hapus Alternatif");
    };

    // =========================================================================
    // 4. MODAL GENERATOR PROMPT AI & IMPORT MASSAL SOAL ALTERNATIF
    // =========================================================================
    window._kaAiAltTargetBlock = -1;

    window.kaBangunPromptAIAlternatif = function(blockIdx, jumlahPutaran) {
        let blok = window.contentBlocksData && window.contentBlocksData[blockIdx];
        let questions = (blok && Array.isArray(blok.questions)) ? blok.questions : [];
        let nPutaran = (jumlahPutaran === 1) ? 1 : 2;

        let daftarSoalTeks = questions.map(function(q, i) {
            let t = window.kaLabelTipe(q).code;
            let teks = window.kaStripHtml(q.question || "");
            let kunci = window.kaRingkasKunci(q);
            return (i + 1) + ". [" + t + "] " + teks + " (Kunci: " + kunci + ")";
        }).join("\n");

        return "Berperanlah sebagai Guru Biologi SMA ahli Kurikulum Merdeka.\n" +
            "Buatkan SOAL ALTERNATIF (REMEDIASI) dalam format JSON MURNI (tanpa teks apa pun di luar blok JSON) untuk daftar soal berikut:\n\n" +
            daftarSoalTeks + "\n\n" +
            "ATURAN WAJIB:\n" +
            "1. Untuk setiap nomor soal di atas, buatkan TEPAT " + nPutaran + " soal alternatif di dalam array \"alternatif\".\n" +
            "2. Soal alternatif HARUS menguji konsep yang SAMA persis dengan soal induknya, tetapi redaksi kalimat/istilah/sudut pandangnya BERBEDA (serupa tapi tak sama).\n" +
            "3. Sertakan \"hint\" singkat (1-2 kalimat pengingat konsep inti) untuk dibaca siswa sebelum menjawab soal alternatif.\n" +
            "4. Format \"type\": \"mc\" (PG, 5 opsi tanpa awalan A/B/C, \"correct\": [\"A\"]), \"pgk\" (PGK, \"correct\": [\"A\",\"C\"]), atau \"short_answer\" (IS, \"options\": [], \"correct\": [\"jawaban1\", \"jawaban2\"]).\n" +
            "5. Output WAJIB berupa JSON Array valid seperti contoh berikut:\n" +
            "[\n" +
            "  {\n" +
            "    \"nomor\": 1,\n" +
            "    \"alternatif\": [\n" +
            "      {\n" +
            "        \"type\": \"mc\",\n" +
            "        \"hint\": \"Ringkasan konsep inti 1-2 kalimat...\",\n" +
            "        \"question\": \"Pertanyaan paralel putaran 1...\",\n" +
            "        \"options\": [\"Opsi A\", \"Opsi B\", \"Opsi C\", \"Opsi D\", \"Opsi E\"],\n" +
            "        \"correct\": [\"A\"],\n" +
            "        \"explanation\": \"Pembahasan singkat.\"\n" +
            "      }\n" +
            "    ]\n" +
            "  }\n" +
            "]";
    };

    window.kaBukaModalAutoAlternatifAI = function(blockIdx) {
        let blok = window.contentBlocksData && window.contentBlocksData[blockIdx];
        if (!blok || !Array.isArray(blok.questions) || blok.questions.length === 0) {
            return window.kaAlert("⚠️ Tambahkan minimal 1 soal utama terlebih dahulu sebelum membuat soal alternatif.");
        }
        window._kaAiAltTargetBlock = blockIdx;

        let modal = document.getElementById("modal-ka-ai-alternatif");
        if (!modal) {
            modal = document.createElement("div");
            modal.id = "modal-ka-ai-alternatif";
            modal.className = "modal-overlay";
            modal.style.zIndex = "1000225";
            modal.onclick = function(e) {
                if (e.target === modal) window.tutupModal("modal-ka-ai-alternatif");
            };
            modal.innerHTML =
                '<div class="modal-box" style="width:650px; max-width:95vw; max-height:90vh; display:flex; flex-direction:column; border-radius:14px; overflow:hidden;">' +
                    '<div class="modal-header" style="background:linear-gradient(135deg,#4c1d95,#7c3aed); color:#ffffff; padding:13px 16px;">' +
                        '<div>' +
                            '<h3 style="margin:0; font-size:15.5px;">✨ Prompt AI &amp; Import Massal Soal Alternatif</h3>' +
                            '<div style="font-size:11px; color:#ddd6fe; margin-top:2px;">Salin prompt otomatis (sudah berisi soal di blok ini) ➔ tempel hasil JSON dari AI di bawah</div>' +
                        '</div>' +
                        '<button type="button" class="close-btn" style="color:#ffffff;" onclick="window.tutupModal(\'modal-ka-ai-alternatif\')">✕</button>' +
                    '</div>' +
                    '<div class="modal-body" style="padding:15px 16px; background:#f8fafc; display:flex; flex-direction:column; gap:12px; overflow-y:auto;">' +
                        '<div style="background:#f5f3ff; border:1.5px solid #c4b5fd; border-radius:10px; padding:11px 12px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">' +
                            '<div>' +
                                '<div style="font-size:12px; font-weight:800; color:#4c1d95;">Langkah 1: Salin Prompt Siap Pakai</div>' +
                                '<div style="font-size:11px; color:#6b21a8;">Pilih jumlah putaran remediasi lalu kirim prompt ke ChatGPT / Gemini.</div>' +
                            '</div>' +
                            '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
                                '<button type="button" class="ka-tool-btn" style="background:#6d28d9;" onclick="window.kaSalinPromptAIAlt(1)">📋 Salin (1 Alternatif/Soal)</button>' +
                                '<button type="button" class="ka-tool-btn" style="background:#4c1d95;" onclick="window.kaSalinPromptAIAlt(2)">📋 Salin (2 Alternatif/Soal)</button>' +
                            '</div>' +
                        '</div>' +

                        '<div>' +
                            '<label style="font-size:12px; font-weight:800; color:#334155; display:block; margin-bottom:5px;">Langkah 2: Tempel JSON Hasil AI di Sini</label>' +
                            '<textarea id="ka-ta-import-alt-json" class="input-box" rows="11" style="margin:0; padding:10px; font-family:monospace; font-size:12px; resize:vertical;" placeholder="Tempel JSON array dari AI di sini..."></textarea>' +
                        '</div>' +

                        '<div style="display:flex; justify-content:flex-end; gap:8px;">' +
                            '<button type="button" class="btn-action" style="background:#64748b; width:auto; padding:9px 16px; font-size:12.5px;" onclick="window.tutupModal(\'modal-ka-ai-alternatif\')">Batal</button>' +
                            '<button type="button" class="btn-action" style="background:#16a34a; width:auto; padding:9px 20px; font-size:12.5px; font-weight:800;" onclick="window.kaProsesImportAlternatifJSON()">⚡ Pasang ke Semua Soal</button>' +
                        '</div>' +
                    '</div>' +
                '</div>';
            document.body.appendChild(modal);
        }

        document.getElementById("ka-ta-import-alt-json").value = "";
        window.bukaModal("modal-ka-ai-alternatif");
    };

    window.kaSalinPromptAIAlt = function(nPutaran) {
        let promptTxt = window.kaBangunPromptAIAlternatif(window._kaAiAltTargetBlock, nPutaran);
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(promptTxt).then(function() {
                window.kaAlert("✅ Prompt AI (" + nPutaran + " alternatif/soal) berhasil disalin! Silakan paste ke AI lalu tempel hasil JSON-nya di Langkah 2.", "Prompt Disalin");
            }).catch(function() {
                window.kaAlert("⚠️ Browser menolak salin otomatis. Pastikan halaman dibuka lewat HTTPS/localhost.");
            });
        } else {
            window.kaAlert("⚠️ Clipboard tidak tersedia di browser ini.");
        }
    };

    window.kaProsesImportAlternatifJSON = function() {
        let blockIdx = window._kaAiAltTargetBlock;
        let blok = window.contentBlocksData && window.contentBlocksData[blockIdx];
        if (!blok || !Array.isArray(blok.questions)) return;

        let raw = (document.getElementById("ka-ta-import-alt-json").value || "").trim();
        if (!raw) return window.kaAlert("⚠️ Tempel hasil JSON dari AI terlebih dahulu.");

        raw = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();

        let parsed;
        try {
            parsed = JSON.parse(raw);
        } catch (e) {
            return window.kaAlert("❌ Format JSON tidak valid: " + e.message);
        }

        if (!Array.isArray(parsed)) {
            return window.kaAlert("❌ JSON harus berupa Array [ { \"nomor\": 1, \"alternatif\": [...] } ].");
        }

        let terpasang = 0;
        parsed.forEach(function(item) {
            let idx = (parseInt(item.nomor, 10) || 0) - 1;
            if (idx < 0 || idx >= blok.questions.length) return;
            let listAlt = Array.isArray(item.alternatif) ? item.alternatif : (Array.isArray(item.remedi) ? item.remedi : []);
            if (listAlt.length === 0) return;

            let bersih = listAlt.slice(0, 2).map(function(a) {
                let rawT = String(a.type || "mc").toLowerCase();
                let tipe = (rawT === "pgk") ? "pgk" : ((rawT === "is" || rawT === "short_answer") ? "short_answer" : "mc");
                let opts = Array.isArray(a.options) ? a.options.map(function(o) { return String(o || "").replace(/^[A-Ea-e][\.\)]\s*/, "").trim(); }).filter(Boolean) : [];
                let rawCorr = Array.isArray(a.correct) ? a.correct : (a.correct ? [a.correct] : []);

                let obj = {
                    type: tipe,
                    hint: String(a.hint || "").trim(),
                    question: String(a.question || "").trim(),
                    options: opts,
                    correctIndex: 0,
                    correctIndices: [],
                    correctAnswers: [],
                    explanation: String(a.explanation || "").trim()
                };

                if (tipe === "short_answer" || opts.length === 0) {
                    obj.type = "short_answer";
                    obj.correctAnswers = rawCorr.map(function(c) { return String(c || "").trim(); }).filter(Boolean);
                } else if (tipe === "pgk") {
                    obj.correctIndices = rawCorr.map(function(c) {
                        let ch = String(c || "").trim().toUpperCase().charCodeAt(0) - 65;
                        return (ch >= 0 && ch < opts.length) ? ch : -1;
                    }).filter(function(n) { return n >= 0; });
                    if (obj.correctIndices.length === 0) obj.correctIndices = [0];
                } else {
                    let ch = rawCorr.length > 0 ? (String(rawCorr[0]).trim().toUpperCase().charCodeAt(0) - 65) : 0;
                    obj.correctIndex = (ch >= 0 && ch < opts.length) ? ch : 0;
                }
                return obj;
            }).filter(function(a) { return a.question.length > 0; });

            if (bersih.length > 0) {
                blok.questions[idx].alternatives = bersih;
                terpasang++;
            }
        });

        if (terpasang === 0) return window.kaAlert("⚠️ Tidak ada soal alternatif yang cocok dengan nomor soal di blok ini.");

        window.tutupModal("modal-ka-ai-alternatif");
        if (typeof window.simpanDaftarSoalKuisInline === "function") {
            window.simpanDaftarSoalKuisInline(blockIdx);
        }
        window.kaAlert("✅ Berhasil memasang soal alternatif untuk " + terpasang + " soal!", "Berhasil");
    };

    // =========================================================================
    // 5. RUANG KUIS FOKUS (1 SOAL/LAYAR) + KARTU PENGINGAT + REMEDIASI 2 PUTARAN
    // =========================================================================
    window._kaSession = null;
    window._kaRewardedBlocks = window._kaRewardedBlocks || {};

    window.kaPasangCSSFocusRoom = function() {
        if (document.getElementById("ka-focus-room-css")) return;
        let st = document.createElement("style");
        st.id = "ka-focus-room-css";
        st.textContent =
            "#ka-focus-overlay { position:fixed; inset:0; z-index:1000250; background:#0f172a; display:flex; flex-direction:column; font-family:'Poppins',sans-serif; color:#0f172a; overflow:hidden; }" +
            ".ka-fr-topbar { background:linear-gradient(135deg,#0b3954,#145374); color:#ffffff; padding:12px 18px; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; border-bottom:2px solid rgba(56,189,248,0.35); flex-shrink:0; }" +
            ".ka-fr-title { font-size:15px; font-weight:800; margin:0; display:flex; align-items:center; gap:8px; flex-wrap:wrap; }" +
            ".ka-fr-phase-pill { font-size:10.5px; font-weight:800; padding:3px 10px; border-radius:999px; background:#fef08a; color:#0b3954; }" +
            ".ka-fr-phase-pill.is-remedi { background:#c084fc; color:#ffffff; }" +
            ".ka-fr-top-actions { display:flex; align-items:center; gap:8px; flex-shrink:0; }" +
            ".ka-fr-fsbtn { border:1px solid rgba(255,255,255,0.35); background:rgba(255,255,255,0.14); color:#ffffff; border-radius:999px; padding:6px 13px; font-family:'Poppins',sans-serif; font-size:12px; font-weight:700; cursor:pointer; }" +
            ".ka-fr-fsbtn:hover { background:#38bdf8; color:#0b3954; border-color:#38bdf8; }" +
            ".ka-fr-close { border:1px solid rgba(255,255,255,0.35); background:rgba(220,38,38,0.88); color:#ffffff; border-radius:999px; padding:6px 14px; font-family:'Poppins',sans-serif; font-size:12px; font-weight:800; cursor:pointer; }" +
            ".ka-fr-close:hover { background:#b91c1c; }" +

            /* Area Scroll Utama Ruang Fokus (Fullscreen Penuh) */
            ".ka-fr-main { flex:1; overflow-y:auto; padding:16px 28px 22px 28px; display:flex; flex-direction:column; align-items:stretch; -webkit-overflow-scrolling:touch; box-sizing:border-box; }" +
            ".ka-fr-stage { width:100%; max-width:100%; min-height:100%; display:flex; flex-direction:column; gap:14px; box-sizing:border-box; }" +

            /* Bar Nomor Soal Lompat Bebas */
            ".ka-fr-navstrip { background:rgba(255,255,255,0.08); border:1px solid rgba(148,163,184,0.28); border-radius:14px; padding:10px 14px; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; flex-shrink:0; }" +
            ".ka-fr-nums { display:flex; gap:6px; flex-wrap:wrap; align-items:center; }" +
            ".ka-fr-numbtn { width:34px; height:34px; border-radius:9px; border:1.5px solid rgba(255,255,255,0.28); background:rgba(255,255,255,0.1); color:#e2e8f0; font-family:'Poppins',sans-serif; font-size:12px; font-weight:800; cursor:pointer; transition:0.15s; }" +
            ".ka-fr-numbtn:hover { background:rgba(56,189,248,0.28); color:#ffffff; }" +
            ".ka-fr-numbtn.is-answered { background:#16a34a; border-color:#4ade80; color:#ffffff; }" +
            ".ka-fr-numbtn.is-current { background:#38bdf8; border-color:#ffffff; color:#0b3954; transform:scale(1.08); box-shadow:0 0 0 3px rgba(56,189,248,0.35); }" +
            ".ka-fr-progtext { font-size:12px; font-weight:700; color:#bae6fd; white-space:nowrap; }" +

            /* Kartu Soal 1 per Layar — Mengisi Penuh Area Layar */
            ".ka-fr-card { flex:1; display:flex; flex-direction:column; background:#ffffff; border-radius:16px; padding:26px 32px; box-shadow:0 16px 40px rgba(0,0,0,0.32); border:1px solid #e2e8f0; box-sizing:border-box; }" +
            ".ka-fr-qhead { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:16px; padding-bottom:12px; border-bottom:1.5px dashed #e2e8f0; flex-wrap:wrap; }" +
            ".ka-fr-qtext { font-size:20px; font-weight:600; color:#0f172a; line-height:1.6; margin-bottom:20px; word-break:break-word; }" +
            ".ka-fr-qtext img { max-width:100%; height:auto; border-radius:8px; margin:8px 0; }" +
            ".ka-fr-opts { display:flex; flex-direction:column; gap:11px; }" +
            ".ka-fr-opt { width:100%; text-align:left; background:#f8fafc; border:2px solid #cbd5e1; border-radius:12px; padding:15px 18px; font-family:'Poppins',sans-serif; font-size:16px; font-weight:600; color:#1e293b; cursor:pointer; display:flex; align-items:flex-start; gap:12px; transition:0.15s; box-sizing:border-box; }" +
            ".ka-fr-opt:hover { border-color:#38bdf8; background:#f0f9ff; }" +
            ".ka-fr-opt.is-picked { border-color:#0284c7; background:#e0f2fe; color:#0b3954; font-weight:700; box-shadow:0 0 0 2px rgba(2,132,199,0.2); }" +
            ".ka-fr-opt-key { min-width:26px; height:26px; border-radius:7px; background:#e2e8f0; color:#334155; display:inline-flex; align-items:center; justify-content:center; font-size:12px; font-weight:800; flex-shrink:0; }" +
            ".ka-fr-opt.is-picked .ka-fr-opt-key { background:#0284c7; color:#ffffff; }" +
            ".ka-fr-input { width:100%; padding:13px 15px; border:2px solid #0284c7; border-radius:11px; font-family:'Poppins',sans-serif; font-size:15px; font-weight:600; color:#0f172a; box-sizing:border-box; outline:none; }" +
            ".ka-fr-input:focus { box-shadow:0 0 0 3px rgba(2,132,199,0.2); }" +

            /* Bar Navigasi Bawah Soal */
            ".ka-fr-foot { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }" +
            ".ka-fr-btn { border:none; border-radius:11px; padding:11px 20px; font-family:'Poppins',sans-serif; font-size:13px; font-weight:800; cursor:pointer; transition:0.15s; }" +
            ".ka-fr-btn:disabled { opacity:0.38; cursor:not-allowed; }" +
            ".ka-fr-btn.prev { background:rgba(255,255,255,0.14); color:#ffffff; border:1px solid rgba(255,255,255,0.25); }" +
            ".ka-fr-btn.next { background:#38bdf8; color:#0b3954; }" +
            ".ka-fr-btn.submit { background:linear-gradient(135deg,#16a34a,#22c55e); color:#ffffff; box-shadow:0 6px 18px rgba(22,163,74,0.35); }" +

            /* Kartu Materi Pengingat Sebelum Remediasi */
            ".ka-study-card { background:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 16px 40px rgba(0,0,0,0.35); border:2px solid #a855f7; }" +
            ".ka-study-head { background:linear-gradient(135deg,#5b21b6,#7c3aed); color:#ffffff; padding:16px 20px; }" +
            ".ka-study-body { padding:20px 22px; }" +
            ".ka-study-micro { background:#f5f3ff; border:1.5px solid #c4b5fd; border-left:5px solid #7c3aed; border-radius:12px; padding:16px 18px; margin-bottom:14px; font-size:14.5px; color:#1e1b4b; line-height:1.6; }" +
            ".ka-study-counter { font-size:11.5px; font-weight:800; color:#6d28d9; margin-bottom:6px; }" +

            /* Layar Hasil & Pembahasan Akhir */
            ".ka-sum-hero { background:linear-gradient(135deg,#0b3954,#0284c7); color:#ffffff; border-radius:16px; padding:22px 24px; text-align:center; box-shadow:0 14px 36px rgba(0,0,0,0.3); }" +
            ".ka-sum-hero.is-mastered { background:linear-gradient(135deg,#14532d,#16a34a); }" +
            ".ka-sum-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(145px,1fr)); gap:10px; margin-top:16px; }" +
            ".ka-sum-stat { background:rgba(255,255,255,0.14); border:1px solid rgba(255,255,255,0.26); border-radius:12px; padding:10px; }" +
            ".ka-sum-stat b { display:block; font-size:20px; color:#fef08a; }" +
            ".ka-sum-stat span { font-size:11px; color:#f1f5f9; }" +
            ".ka-rev-item { background:#ffffff; border-radius:12px; padding:14px 16px; border-left:5px solid #16a34a; box-shadow:0 4px 14px rgba(0,0,0,0.12); }" +
            ".ka-rev-item.is-wrong { border-left-color:#dc2626; }" +
            ".ka-rev-item.is-remedi-ok { border-left-color:#7c3aed; }" +
            ".ka-rev-bahas { margin-top:8px; padding:9px 12px; background:#f8fafc; border-radius:8px; border:1px solid #e2e8f0; font-size:12.5px; color:#334155; line-height:1.5; }" +

            "@media (max-width:640px) { .ka-fr-main { padding:12px 10px 18px 10px; } .ka-fr-card { padding:16px 14px; } .ka-fr-qtext { font-size:15px; margin-bottom:14px; } .ka-fr-opt { font-size:13.5px; padding:11px 12px; } }";
        document.head.appendChild(st);
    };

    window.kaCekSudahDijawab = function(q, ans) {
        let t = String((q && q.type) || "mc").toLowerCase();
        if (t === "pgk") return Array.isArray(ans) && ans.length > 0;
        if (t === "short_answer" || t === "essay" || (!q.options && q.correctAnswers)) {
            return typeof ans === "string" && ans.trim().length > 0;
        }
        return typeof ans === "number" && !isNaN(ans);
    };

    window.kaEvaluasiSatuSoal = function(q, ans) {
        let t = String((q && q.type) || "mc").toLowerCase();
        if (t === "essay") {
            return { status: "essay", isCorrect: true, ansText: String(ans || "").trim() || "-" };
        }

        if (t === "short_answer" || (!q.options && q.correctAnswers)) {
            let val = String(ans || "").trim();
            let normVal = val.toLowerCase().replace(/\s+/g, " ");
            let kunciArr = (Array.isArray(q.correctAnswers) ? q.correctAnswers : (Array.isArray(q.correct) ? q.correct : []))
                .map(function(k) { return String(k || "").trim().toLowerCase().replace(/\s+/g, " "); })
                .filter(Boolean);
            let ok = Boolean(normVal && kunciArr.indexOf(normVal) !== -1);
            return { status: ok ? "correct" : "wrong", isCorrect: ok, ansText: val || "(Kosong)" };
        }

        if (t === "pgk") {
            let picked = Array.isArray(ans) ? Array.from(new Set(ans.map(Number))).sort(function(a, b) { return a - b; }) : [];
            let keyIdx = Array.isArray(q.correctIndices) ? Array.from(new Set(q.correctIndices.map(Number))).sort(function(a, b) { return a - b; }) : [];
            let ok = picked.length > 0 && picked.length === keyIdx.length && picked.every(function(v, i) { return v === keyIdx[i]; });
            let txt = picked.length ? picked.map(function(i) { return String.fromCharCode(65 + i); }).join(", ") : "(Kosong)";
            return { status: ok ? "correct" : "wrong", isCorrect: ok, ansText: txt };
        }

        let keySingle = (typeof q.correctIndex === "number") ? q.correctIndex : 0;
        let ok = (typeof ans === "number" && ans === keySingle);
        let txt = (typeof ans === "number") ? String.fromCharCode(65 + ans) : "(Kosong)";
        return { status: ok ? "correct" : "wrong", isCorrect: ok, ansText: txt };
    };

    window.kaTypesetMathRuangFokus = function() {
        let ov = document.getElementById("ka-focus-overlay");
        if (ov && window.MathJax && typeof window.MathJax.typesetPromise === "function") {
            window.MathJax.typesetPromise([ov]).catch(function() {});
        }
    };

    window.kaBukaRuangKuisFokus = function(blockIdx, judulKuis) {
        let blok = window.contentBlocksData && window.contentBlocksData[blockIdx];
        if (!blok || !Array.isArray(blok.questions) || blok.questions.length === 0) {
            return window.kaAlert("⚠️ Belum ada soal pada blok kuis ini.");
        }

        window.kaPasangCSS();
        window.kaPasangCSSFocusRoom();

        let itemsUtama = blok.questions.map(function(q, idx) {
            return { parentIdx: idx, qData: q, round: 0 };
        });

        window._kaSession = {
            blockIdx: blockIdx,
            judul: String(judulKuis || blok.quizTitle || "Uji Pemahaman").replace(/🧩/g, "").trim(),
            allQuestions: blok.questions,
            stage: "quiz",         // "quiz" | "cards" | "summary"
            round: 0,              // 0 = Utama, 1 = Remedi Putaran 1, 2 = Remedi Putaran 2
            activeItems: itemsUtama,
            answers: {},
            curIdx: 0,
            initialResults: {},    // { parentIdx: { status, isCorrect, ansText } }
            masteredMap: {},       // { parentIdx: true/false }
            remediHistory: [],     // [{ round, parentIdx, qData, evalRes }]
            pendingCards: [],      // [{ parentIdx, hintHtml, qDataAlt }]
            cardIdx: 0,
            nextRoundNumber: 1,
            rewardGiven: false
        };

        let old = document.getElementById("ka-focus-overlay");
        if (old) old.remove();

        let ov = document.createElement("div");
        ov.id = "ka-focus-overlay";
        document.body.appendChild(ov);
        document.body.classList.add("modal-open-lock");

        // Otomatis masuk layar penuh browser (tidak mengganggu jika sudah fullscreen dari Mode Slides)
        window._kaSession.enteredNativeFS = false;
        try {
            let rootEl = document.documentElement;
            if (!document.fullscreenElement && !document.webkitFullscreenElement) {
                if (rootEl.requestFullscreen) {
                    rootEl.requestFullscreen().then(function() {
                        if (window._kaSession) window._kaSession.enteredNativeFS = true;
                    }).catch(function() {});
                } else if (rootEl.webkitRequestFullscreen) {
                    rootEl.webkitRequestFullscreen();
                    window._kaSession.enteredNativeFS = true;
                }
            }
        } catch (e) {}

        window.kaRenderRuangFokus();
    };

    window.kaToggleFullscreenRuangKuis = function() {
        try {
            if (document.fullscreenElement || document.webkitFullscreenElement) {
                if (document.exitFullscreen) document.exitFullscreen().catch(function() {});
                else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
            } else {
                let rootEl = document.documentElement;
                if (rootEl.requestFullscreen) rootEl.requestFullscreen().catch(function() {});
                else if (rootEl.webkitRequestFullscreen) rootEl.webkitRequestFullscreen();
            }
        } catch (e) {}
    };

    window.kaTutupRuangKuisFokus = function(forceClose) {
        let s = window._kaSession;
        if (!forceClose && s && s.stage !== "summary") {
            window.kaConfirm("Keluar dari ruang kuis sekarang? Progres pengerjaan sesi ini akan direset.", function() {
                window.kaTutupRuangKuisFokus(true);
            }, "Keluar Ruang Kuis");
            return;
        }
        let shouldExitFS = Boolean(s && s.enteredNativeFS);
        let ov = document.getElementById("ka-focus-overlay");
        if (ov) ov.remove();
        window._kaSession = null;
        document.body.classList.remove("modal-open-lock");
        if (shouldExitFS) {
            try {
                if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function() {});
                else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
            } catch (e) {}
        }
        if (typeof window.sinkronkanKunciScrollModal === "function") {
            window.sinkronkanKunciScrollModal();
        }
    };

    window.kaRenderRuangFokus = function() {
        let ov = document.getElementById("ka-focus-overlay");
        let s = window._kaSession;
        if (!ov || !s) return;

        let badgePhase = s.stage === "summary"
            ? '<span class="ka-fr-phase-pill">📊 Hasil &amp; Analisis</span>'
            : (s.round === 0
                ? '<span class="ka-fr-phase-pill">📝 Kuis Utama</span>'
                : '<span class="ka-fr-phase-pill is-remedi">🔁 Remediasi Putaran ' + s.round + ' / 2</span>');

        let topbarHtml =
            '<div class="ka-fr-topbar">' +
                '<h3 class="ka-fr-title">🧩 ' + window.kaEscHtml(s.judul) + ' ' + badgePhase + '</h3>' +
                '<div class="ka-fr-top-actions">' +
                    '<button type="button" class="ka-fr-fsbtn" onclick="window.kaToggleFullscreenRuangKuis()" title="Toggle Layar Penuh">⛶ Layar Penuh</button>' +
                    '<button type="button" class="ka-fr-close" onclick="window.kaTutupRuangKuisFokus(false)">✕ Keluar</button>' +
                '</div>' +
            '</div>';

        let bodyHtml = "";
        if (s.stage === "quiz") bodyHtml = window.kaBangunBodySoalFokus(s);
        else if (s.stage === "cards") bodyHtml = window.kaBangunBodyKartuPengingat(s);
        else bodyHtml = window.kaBangunBodyHasilAkhir(s);

        ov.innerHTML = topbarHtml + '<div class="ka-fr-main"><div class="ka-fr-stage">' + bodyHtml + '</div></div>';
        window.kaTypesetMathRuangFokus();
    };

    // --- LAYAR A: 1 SOAL PER LAYAR + NAVIGASI BEBAS ---
    window.kaBangunBodySoalFokus = function(s) {
        let item = s.activeItems[s.curIdx];
        if (!item) return "";
        let q = item.qData;
        let t = String(q.type || "mc").toLowerCase();
        let tInfo = window.kaLabelTipe(q);
        let curAns = s.answers[s.curIdx];
        let total = s.activeItems.length;

        let terjawabCnt = 0;
        let navBtnsHtml = s.activeItems.map(function(it, idx) {
            let done = window.kaCekSudahDijawab(it.qData, s.answers[idx]);
            if (done) terjawabCnt++;
            let cls = "ka-fr-numbtn" + (idx === s.curIdx ? " is-current" : (done ? " is-answered" : ""));
            let labelNo = s.round === 0 ? (idx + 1) : ("#" + (it.parentIdx + 1));
            return '<button type="button" class="' + cls + '" onclick="window.kaLompatKeSoal(' + idx + ')" title="Buka soal ' + labelNo + '">' + labelNo + '</button>';
        }).join("");

        let inputHtml = "";
        if (t === "short_answer" || (!q.options && q.correctAnswers)) {
            let safeVal = window.kaEscHtml(typeof curAns === "string" ? curAns : "");
            inputHtml =
                '<input type="text" id="ka-fr-input-text" class="ka-fr-input" value="' + safeVal + '" placeholder="Ketik jawaban singkat kamu di sini..." oninput="window.kaSimpanJawabanTeks(this.value)">' +
                '<div style="font-size:11px; color:#64748b; margin-top:6px;">💡 Jawaban tersimpan otomatis. Kamu bisa lanjut ke soal lain kapan saja.</div>';
        } else if (t === "essay") {
            let safeVal = window.kaEscHtml(typeof curAns === "string" ? curAns : "");
            inputHtml =
                '<textarea id="ka-fr-input-text" class="ka-fr-input" rows="5" style="resize:vertical;" placeholder="Ketik jawaban uraian kamu di sini..." oninput="window.kaSimpanJawabanTeks(this.value)">' + safeVal + '</textarea>';
        } else if (t === "pgk") {
            let pickedArr = Array.isArray(curAns) ? curAns : [];
            inputHtml = '<div style="font-size:11.5px; font-weight:700; color:#6d28d9; margin-bottom:8px;">☑️ Pilihan Ganda Kompleks — pilih semua pernyataan yang benar:</div><div class="ka-fr-opts">';
            (q.options || []).forEach(function(opt, oIdx) {
                let isSel = pickedArr.indexOf(oIdx) !== -1;
                let huruf = String.fromCharCode(65 + oIdx);
                inputHtml +=
                    '<button type="button" class="ka-fr-opt' + (isSel ? ' is-picked' : '') + '" onclick="window.kaToggleOpsiPGK(' + oIdx + ')">' +
                        '<span class="ka-fr-opt-key">' + (isSel ? '✓' : huruf) + '</span>' +
                        '<span style="flex:1;"><b>' + huruf + '.</b> ' + (opt || '') + '</span>' +
                    '</button>';
            });
            inputHtml += '</div>';
        } else {
            inputHtml = '<div class="ka-fr-opts">';
            (q.options || []).forEach(function(opt, oIdx) {
                let isSel = (curAns === oIdx);
                let huruf = String.fromCharCode(65 + oIdx);
                inputHtml +=
                    '<button type="button" class="ka-fr-opt' + (isSel ? ' is-picked' : '') + '" onclick="window.kaPilihOpsiPG(' + oIdx + ')">' +
                        '<span class="ka-fr-opt-key">' + huruf + '</span>' +
                        '<span style="flex:1;">' + (opt || '') + '</span>' +
                    '</button>';
            });
            inputHtml += '</div>';
        }

        let isFirst = (s.curIdx === 0);
        let isLast = (s.curIdx === total - 1);
        let judulSoal = s.round === 0
            ? ('Soal ' + (s.curIdx + 1) + ' dari ' + total)
            : ('Soal Perbaikan #' + (item.parentIdx + 1) + ' (' + (s.curIdx + 1) + ' dari ' + total + ')');

        return '<div class="ka-fr-navstrip">' +
                '<div class="ka-fr-nums">' + navBtnsHtml + '</div>' +
                '<div class="ka-fr-progtext">Terjawab: <b>' + terjawabCnt + ' / ' + total + '</b></div>' +
            '</div>' +
            '<div class="ka-fr-card">' +
                '<div class="ka-fr-qhead">' +
                    '<span style="font-size:13px; font-weight:800; color:#0b3954;">' + judulSoal + '</span>' +
                    '<span class="ka-badge" style="background:' + tInfo.bg + '; color:' + tInfo.col + '; border-color:' + tInfo.bd + ';">' + tInfo.code + '</span>' +
                '</div>' +
                '<div class="ka-fr-qtext">' + (q.question || '') + '</div>' +
                inputHtml +
            '</div>' +
            '<div class="ka-fr-foot">' +
                '<button type="button" class="ka-fr-btn prev" onclick="window.kaLompatKeSoal(' + (s.curIdx - 1) + ')" ' + (isFirst ? 'disabled' : '') + '>◀ Sebelumnya</button>' +
                '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
                    (!isLast ? '<button type="button" class="ka-fr-btn next" onclick="window.kaLompatKeSoal(' + (s.curIdx + 1) + ')">Selanjutnya ▶</button>' : '') +
                    (isLast || terjawabCnt === total
                        ? '<button type="button" class="ka-fr-btn submit" onclick="window.kaSelesaikanPutaranAktif()">✅ ' + (s.round === 0 ? 'Selesai &amp; Analisis' : 'Kirim Jawaban Perbaikan') + '</button>'
                        : '') +
                '</div>' +
            '</div>';
    };

    window.kaLompatKeSoal = function(targetIdx) {
        let s = window._kaSession;
        if (!s || s.stage !== "quiz") return;
        if (targetIdx < 0 || targetIdx >= s.activeItems.length) return;
        s.curIdx = targetIdx;
        window.kaRenderRuangFokus();
    };

    window.kaPilihOpsiPG = function(optIdx) {
        let s = window._kaSession;
        if (!s || s.stage !== "quiz") return;
        s.answers[s.curIdx] = optIdx;
        window.kaRenderRuangFokus();
    };

    window.kaToggleOpsiPGK = function(optIdx) {
        let s = window._kaSession;
        if (!s || s.stage !== "quiz") return;
        let arr = Array.isArray(s.answers[s.curIdx]) ? s.answers[s.curIdx].slice() : [];
        let pos = arr.indexOf(optIdx);
        if (pos === -1) arr.push(optIdx);
        else arr.splice(pos, 1);
        arr.sort(function(a, b) { return a - b; });
        s.answers[s.curIdx] = arr;
        window.kaRenderRuangFokus();
    };

    window.kaSimpanJawabanTeks = function(val) {
        let s = window._kaSession;
        if (!s || s.stage !== "quiz") return;
        s.answers[s.curIdx] = String(val || "");
        let numBtns = document.querySelectorAll("#ka-focus-overlay .ka-fr-numbtn");
        let curBtn = numBtns[s.curIdx];
        if (curBtn) {
            let filled = s.answers[s.curIdx].trim().length > 0;
            curBtn.classList.toggle("is-answered", filled);
        }
    };

    // --- ANALISIS OTOMATIS SETELAH 1 PUTARAN SELESAI ---
    window.kaSelesaikanPutaranAktif = function(skipConfirm) {
        let s = window._kaSession;
        if (!s || s.stage !== "quiz") return;

        let belumIdx = [];
        s.activeItems.forEach(function(it, idx) {
            if (!window.kaCekSudahDijawab(it.qData, s.answers[idx])) belumIdx.push(idx + 1);
        });
        if (!skipConfirm && belumIdx.length > 0) {
            window.kaConfirm("Masih ada " + belumIdx.length + " soal belum dijawab. Tetap kumpulkan dan analisis sekarang?", function() {
                window.kaSelesaikanPutaranAktif(true);
            }, "Soal Belum Lengkap");
            return;
        }

        let salahPutaranIni = [];
        s.activeItems.forEach(function(it, idx) {
            let evalRes = window.kaEvaluasiSatuSoal(it.qData, s.answers[idx]);
            if (s.round === 0) {
                s.initialResults[it.parentIdx] = evalRes;
                if (evalRes.isCorrect) s.masteredMap[it.parentIdx] = true;
                else {
                    s.masteredMap[it.parentIdx] = false;
                    salahPutaranIni.push(it.parentIdx);
                }
            } else {
                s.remediHistory.push({
                    round: s.round,
                    parentIdx: it.parentIdx,
                    qData: it.qData,
                    evalRes: evalRes
                });
                if (evalRes.isCorrect) s.masteredMap[it.parentIdx] = true;
                else salahPutaranIni.push(it.parentIdx);
            }
        });

        // Cek apakah masih boleh masuk Putaran Remediasi berikutnya (Maks. 2 putaran)
        let nextRound = s.round + 1;
        let nextAltSlot = nextRound - 1; // Putaran 1 -> alternatives[0], Putaran 2 -> alternatives[1]
        let kartuUntukDibaca = [];

        if (salahPutaranIni.length > 0 && nextRound <= 2) {
            salahPutaranIni.forEach(function(pIdx) {
                let qInduk = s.allQuestions[pIdx];
                let alts = (qInduk && Array.isArray(qInduk.alternatives)) ? qInduk.alternatives : [];
                let altQ = alts[nextAltSlot];
                if (altQ && altQ.question) {
                    let hintTeks = (altQ.hint && String(altQ.hint).trim())
                        ? altQ.hint
                        : ((qInduk.explanation && String(qInduk.explanation).trim() && qInduk.explanation !== "Ketik pembahasan lengkap di sini...")
                            ? qInduk.explanation
                            : "Perhatikan kembali konsep inti dari soal #" + (pIdx + 1) + " sebelum mengerjakan soal perbaikan serupa.");
                    kartuUntukDibaca.push({
                        parentIdx: pIdx,
                        hintHtml: hintTeks,
                        qDataAlt: altQ
                    });
                }
            });
        }

        if (kartuUntukDibaca.length > 0) {
            s.stage = "cards";
            s.pendingCards = kartuUntukDibaca;
            s.cardIdx = 0;
            s.nextRoundNumber = nextRound;
            window.kaRenderRuangFokus();
        } else {
            s.stage = "summary";
            window.kaProsesRewardAkhir(s);
            window.kaRenderRuangFokus();
        }
    };

    // --- LAYAR B: KARTU MATERI PENGINGAT SEBELUM SOAL REMEDI ---
    window.kaBangunBodyKartuPengingat = function(s) {
        let totalKartu = s.pendingCards.length;
        let card = s.pendingCards[s.cardIdx];
        if (!card) return "";
        let isFirst = (s.cardIdx === 0);
        let isLast = (s.cardIdx === totalKartu - 1);

        return '<div class="ka-study-card">' +
                '<div class="ka-study-head">' +
                    '<div style="font-size:11px; font-weight:800; color:#fef08a; letter-spacing:0.4px;">🔁 REMEDIASI PUTARAN ' + s.nextRoundNumber + ' DARI 2</div>' +
                    '<h3 style="margin:3px 0 4px 0; font-size:18px;">💡 Pahami Konsep yang Masih Keliru</h3>' +
                    '<div style="font-size:12px; color:#ede9fe;">Ada <b>' + totalKartu + ' soal</b> yang perlu diperbaiki. Baca kartu pengingat singkat ini, lalu kerjakan 1 soal perbaikan untuk tiap nomor yang salah.</div>' +
                '</div>' +
                '<div class="ka-study-body">' +
                    '<div class="ka-study-counter">Kartu Materi ' + (s.cardIdx + 1) + ' / ' + totalKartu + ' — Untuk Perbaikan Soal #' + (card.parentIdx + 1) + '</div>' +
                    '<div class="ka-study-micro">' + card.hintHtml + '</div>' +
                    '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">' +
                        '<button type="button" class="ka-fr-btn" style="background:#e2e8f0; color:#334155;" onclick="window.kaGeserKartuPengingat(-1)" ' + (isFirst ? 'disabled' : '') + '>◀ Kartu Sebelumnya</button>' +
                        (!isLast
                            ? '<button type="button" class="ka-fr-btn" style="background:#7c3aed; color:#ffffff;" onclick="window.kaGeserKartuPengingat(1)">Kartu Berikutnya ▶</button>'
                            : '<button type="button" class="ka-fr-btn submit" onclick="window.kaMulaiPutaranRemediasi()">🚀 Mulai Soal Perbaikan (' + totalKartu + ' Soal)</button>') +
                    '</div>' +
                '</div>' +
            '</div>';
    };

    window.kaGeserKartuPengingat = function(arah) {
        let s = window._kaSession;
        if (!s || s.stage !== "cards") return;
        let next = s.cardIdx + arah;
        if (next < 0 || next >= s.pendingCards.length) return;
        s.cardIdx = next;
        window.kaRenderRuangFokus();
    };

    window.kaMulaiPutaranRemediasi = function() {
        let s = window._kaSession;
        if (!s || s.stage !== "cards") return;
        s.round = s.nextRoundNumber;
        s.activeItems = s.pendingCards.map(function(c) {
            return { parentIdx: c.parentIdx, qData: c.qDataAlt, round: s.round };
        });
        s.answers = {};
        s.curIdx = 0;
        s.stage = "quiz";
        window.kaRenderRuangFokus();
    };

    // --- LAYAR C: HASIL AKHIR, REWARD XP/COIN, & PEMBAHASAN LENGKAP ---
    window.kaProsesRewardAkhir = function(s) {
        if (s.rewardGiven) return;
        s.rewardGiven = true;

        let isEditAdmin = document.body.classList.contains("mode-edit-aktif") || document.body.classList.contains("force-edit-mode");
        let blockKey = (window.babAktif || "home") + "_" + s.blockIdx;
        if (isEditAdmin || window._kaRewardedBlocks[blockKey]) {
            s.xpEarned = 0;
            return;
        }

        let benarTuntas = 0;
        let detailXp = [];
        s.allQuestions.forEach(function(q, idx) {
            if (q.type === "essay") return;
            if (s.masteredMap[idx]) {
                benarTuntas++;
                detailXp.push({ type: window.kaLabelTipe(q).code, sudahBenar: true });
            }
        });

        let xpTotal = benarTuntas * 5;
        if (s.remediHistory.length > 0 && benarTuntas === s.allQuestions.filter(function(q) { return q.type !== "essay"; }).length && benarTuntas > 0) {
            xpTotal += 10; // Bonus tuntas setelah remediasi
        }

        s.xpEarned = xpTotal;
        if (xpTotal > 0) {
            window._kaRewardedBlocks[blockKey] = true;
            if (typeof window.tambahXPSiswa === "function") {
                window.tambahXPSiswa(xpTotal, "kuis_adaptif", detailXp);
            }
        }
    };

    window.kaBangunBodyHasilAkhir = function(s) {
        let nonEssay = s.allQuestions.filter(function(q) { return q.type !== "essay"; });
        let totalDinilai = nonEssay.length;
        let benarAwal = 0;
        let tuntasAkhir = 0;

        s.allQuestions.forEach(function(q, idx) {
            if (q.type === "essay") return;
            if (s.initialResults[idx] && s.initialResults[idx].isCorrect) benarAwal++;
            if (s.masteredMap[idx]) tuntasAkhir++;
        });

        let skorAwal = totalDinilai > 0 ? Math.round((benarAwal / totalDinilai) * 100) : 100;
        let isSemuaTuntas = (totalDinilai > 0 && tuntasAkhir === totalDinilai);

        let heroTitle = isSemuaTuntas ? "🏆 Hebat! Semua Konsep Tuntas!" : "📘 Kuis Selesai — Pelajari Pembahasannya";
        let heroSub = s.remediHistory.length > 0
            ? ("Kamu menyelesaikan hingga Remediasi Putaran " + s.round + " dan menuntaskan " + tuntasAkhir + " dari " + totalDinilai + " soal.")
            : ("Kamu menjawab benar " + benarAwal + " dari " + totalDinilai + " soal pada percobaan pertama.");

        let rewardBanner = (s.xpEarned > 0)
            ? '<div style="margin-top:12px; display:inline-block; background:#fef08a; color:#0b3954; padding:5px 14px; border-radius:999px; font-size:12px; font-weight:900;">🎉 Hadiah Belajar: +' + s.xpEarned + ' XP &amp; +' + s.xpEarned + ' Coin</div>'
            : '';

        let reviewHtml = s.allQuestions.map(function(q, idx) {
            let init = s.initialResults[idx] || { isCorrect: false, ansText: "-" };
            let mastered = Boolean(s.masteredMap[idx]);
            let remList = s.remediHistory.filter(function(r) { return r.parentIdx === idx; });

            let clsCard = "ka-rev-item" + (init.isCorrect ? "" : (mastered ? " is-remedi-ok" : " is-wrong"));
            let badgeStatus = q.type === "essay"
                ? '<span class="ka-badge" style="background:#e0f2fe; color:#0369a1; border-color:#7dd3fc;">✍️ Uraian</span>'
                : (init.isCorrect
                    ? '<span class="ka-badge" style="background:#dcfce7; color:#15803d; border-color:#86efac;">✅ Benar di Awal</span>'
                    : (mastered
                        ? '<span class="ka-badge" style="background:#f3e8ff; color:#6d28d9; border-color:#c4b5fd;">🔁 Tuntas di Remedi</span>'
                        : '<span class="ka-badge" style="background:#fee2e2; color:#dc2626; border-color:#fca5a5;">⚠️ Perlu Pendalaman</span>'));

            let remTraceHtml = remList.map(function(r) {
                return '<div style="margin-top:6px; padding:7px 10px; background:#f5f3ff; border:1px solid #ddd6fe; border-radius:8px; font-size:11.5px; color:#4c1d95;">' +
                    '<b>Remedi Putaran ' + r.round + ':</b> ' + window.kaEscHtml(window.kaStripHtml(r.qData.question || "")) +
                    '<br>Jawabanmu: <b>' + window.kaEscHtml(r.evalRes.ansText) + '</b> • Kunci: <b>' + window.kaEscHtml(window.kaRingkasKunci(r.qData)) + '</b> ' +
                    (r.evalRes.isCorrect ? '✅' : '❌') +
                '</div>';
            }).join("");

            let bahasTxt = (q.explanation && q.explanation !== "Ketik pembahasan lengkap di sini...") ? q.explanation : "";

            return '<div class="' + clsCard + '">' +
                '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">' +
                    '<b style="font-size:13px; color:#0b3954;">Soal #' + (idx + 1) + ' (' + window.kaLabelTipe(q).code + ')</b>' +
                    badgeStatus +
                '</div>' +
                '<div style="font-size:13px; color:#1e293b; line-height:1.5;">' + (q.question || '') + '</div>' +
                '<div style="font-size:12px; color:#475569; margin-top:6px;">Jawaban Awal: <b>' + window.kaEscHtml(init.ansText) + '</b> &nbsp;|&nbsp; Kunci: <b style="color:#15803d;">' + window.kaEscHtml(window.kaRingkasKunci(q)) + '</b></div>' +
                remTraceHtml +
                (bahasTxt ? '<div class="ka-rev-bahas"><b>💡 Pembahasan:</b> ' + bahasTxt + '</div>' : '') +
            '</div>';
        }).join("");

        return '<div class="ka-sum-hero' + (isSemuaTuntas ? ' is-mastered' : '') + '">' +
                '<h2 style="margin:0 0 6px 0; font-size:21px;">' + heroTitle + '</h2>' +
                '<div style="font-size:13px; color:#e0f2fe;">' + heroSub + '</div>' +
                rewardBanner +
                '<div class="ka-sum-grid">' +
                    '<div class="ka-sum-stat"><b>' + skorAwal + '</b><span>Skor Awal</span></div>' +
                    '<div class="ka-sum-stat"><b>' + tuntasAkhir + ' / ' + totalDinilai + '</b><span>Penguasaan Akhir</span></div>' +
                    '<div class="ka-sum-stat"><b>' + s.round + '×</b><span>Putaran Remediasi</span></div>' +
                '</div>' +
            '</div>' +
            '<div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">' +
                '<button type="button" class="ka-fr-btn next" onclick="window.kaBukaRuangKuisFokus(' + s.blockIdx + ',\'' + s.judul.replace(/'/g, "\\'") + '\')">🔄 Ulangi Kuis</button>' +
                '<button type="button" class="ka-fr-btn submit" onclick="window.kaTutupRuangKuisFokus(true)">✓ Kembali ke Materi</button>' +
            '</div>' +
            '<div style="display:flex; flex-direction:column; gap:10px;">' + reviewHtml + '</div>';
    };

    document.addEventListener("keydown", function(e) {
        let kaDlg = document.getElementById("modal-ka-custom-dialog");
        if (kaDlg) {
            if (e.key === "Escape") {
                e.preventDefault();
                e.stopImmediatePropagation();
                kaDlg.remove();
            }
            return;
        }

        let s = window._kaSession;
        if (!s) return;

        let activeEl = document.activeElement;
        let isTyping = activeEl && (
            activeEl.tagName === "INPUT" ||
            activeEl.tagName === "TEXTAREA" ||
            activeEl.tagName === "SELECT" ||
            activeEl.isContentEditable
        );

        if (e.key === "Escape") {
            e.preventDefault();
            e.stopImmediatePropagation();
            window.kaTutupRuangKuisFokus(false);
            return;
        }

        if (isTyping) return;

        if (s.stage === "quiz") {
            if (e.key === "ArrowRight") {
                e.preventDefault();
                e.stopImmediatePropagation();
                window.kaLompatKeSoal(s.curIdx + 1);
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                e.stopImmediatePropagation();
                window.kaLompatKeSoal(s.curIdx - 1);
            }
        } else if (s.stage === "cards") {
            if (e.key === "ArrowRight") {
                e.preventDefault();
                e.stopImmediatePropagation();
                window.kaGeserKartuPengingat(1);
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                e.stopImmediatePropagation();
                window.kaGeserKartuPengingat(-1);
            }
        }
    }, true);
})();