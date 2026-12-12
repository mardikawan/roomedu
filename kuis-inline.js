/* =========================================================================
   MODUL KUIS INLINE CONTENT BLOCK (🧩 KUIS MATERI):
   1. PERAKIT HTML KARTU KUIS INLINE (PG, PGK, ISIAN SINGKAT, & ESSAY)
   2. EKSTRAK TEKS SOAL OTOMATIS & TARIK DARI BANK LATIHAN
   3. KOREKSI JAWABAN SISWA (+XP & +COIN) & PEMBAHASAN EXPANDABLE
   4. UPLOAD GAMBAR SOAL KE CLOUDINARY & AUTO-SYNC FIREBASE
   5. MODAL FORM TAMBAH/EDIT 1 SOAL & MODAL EDIT MASSAL FORMAT TEKS
   ========================================================================= */

window.targetQuizBlockIndex = -1;
window._quizInlineSaveTimer = null;
window._lastQuizFieldEl = null;

// =========================================================================
// 1. PERAKIT HTML KUIS INLINE UNTUK CONTENT BLOCK
// =========================================================================
window.bangunHTMLIsiKuisInline = function(blok, index, titleStr, isEdit) {
    if (typeof window.kaBangunHTMLBlokKuisAdaptif === 'function') {
        return window.kaBangunHTMLBlokKuisAdaptif(blok, index, titleStr, isEdit);
    }
    let judulBersihKuis = String(titleStr || 'Uji Pemahaman').replace(/🧩/g, '').trim().replace(/'/g, "\\'");

    let qi = '<div class="quiz-container" id="inline-kuis-' + index + '" style="margin:0; border:none; box-shadow:none; padding:20px;">' +
        '<div class="quiz-header" style="justify-content:flex-end; padding-bottom:0; border-bottom:none; margin-bottom:15px;">' +
            '<div style="display:flex; gap:5px; flex-wrap:wrap;">' +
                '<button type="button" class="btn-action" style="background:#2c3e50;width:auto;font-size:11px;padding:6px 12px;" onclick="cetakKuisPDF(\'inline-kuis-' + index + '\',\'' + judulBersihKuis + '\')">🖨️ PDF</button>' +
                '<button type="button" class="btn-action" style="background:#2980b9;width:auto;font-size:11px;padding:6px 12px;" onclick="exportWordKuis(\'inline-kuis-' + index + '\',\'' + judulBersihKuis + '\')">📄 Word</button>' +
                (isEdit ? '<button type="button" class="btn-action" style="background:#0284c7;width:auto;font-size:11px;padding:6px 12px;" onclick="window.bukaModalFormSoalInline(' + index + ', -1)">➕ Tambah</button>' : '') +
                (isEdit ? '<button type="button" class="btn-action" style="background:#d97706;width:auto;font-size:11px;padding:6px 12px;" onclick="window.bukaModalEditMassalKuisInline(' + index + ')">✏️ Edit Semua</button>' : '') +
                (isEdit ? '<button type="button" class="btn-action" style="background:#2e7d32;width:auto;font-size:11px;padding:6px 12px;" onclick="bukaAIQuizModal(' + index + ')">🤖 Ekstrak</button>' : '') +
            '</div>' +
        '</div>';

    if (blok.questions && blok.questions.length > 0) {
        blok.questions.forEach(function(q, qIdx) {
            if (q.drawing === undefined) q.drawing = "";
            let isBahasOpen = !!q.isBahasOpen;

            qi += '<div class="quiz-question-card" id="inline-q-' + index + '-' + qIdx + '">';
            if (isEdit) {
                qi += '<div class="quiz-question-text" style="display:flex; gap:8px; align-items:flex-start; justify-content:space-between;">' +
                      '<div style="display:flex; gap:6px; align-items:flex-start; flex:1; min-width:0;">' +
                          '<span style="font-weight:bold; flex-shrink:0;">' + (qIdx + 1) + '.</span>' +
                          '<div class="quiz-editable-field" contenteditable="true" data-quiz-block="' + index + '" data-quiz-q="' + qIdx + '" data-quiz-field="q" style="flex:1; min-width:0; outline:none;" oninput="updateSoalInline(' + index + ',' + qIdx + ',\'q\',this)" onblur="updateSoalInline(' + index + ',' + qIdx + ',\'q\',this,null,true)">' + (q.question || '') + '</div>' +
                      '</div>' +
                      '<div style="display:flex; gap:4px; align-items:center; flex-shrink:0;">' +
                          '<button type="button" onclick="window.geserSoalInline(' + index + ',' + qIdx + ',-1)" title="Geser Soal Naik" ' + (qIdx === 0 ? 'disabled' : '') + ' style="background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; border-radius:6px; padding:3px 6px; font-size:11px; cursor:pointer;' + (qIdx === 0 ? ' opacity:0.4;' : '') + '">▲</button>' +
                          '<button type="button" onclick="window.geserSoalInline(' + index + ',' + qIdx + ',1)" title="Geser Soal Turun" ' + (qIdx === blok.questions.length - 1 ? 'disabled' : '') + ' style="background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; border-radius:6px; padding:3px 6px; font-size:11px; cursor:pointer;' + (qIdx === blok.questions.length - 1 ? ' opacity:0.4;' : '') + '">▼</button>' +
                          '<button type="button" onclick="window.bukaModalFormSoalInline(' + index + ',' + qIdx + ')" title="Edit Tipe, Opsi, &amp; Detail Soal" style="background:#fef3c7; color:#b45309; border:1px solid #fcd34d; border-radius:6px; padding:3px 7px; font-size:11.5px; cursor:pointer; font-weight:700;">✏️</button>' +
                          '<button type="button" onclick="window.pilihGambarUntukSoalInline(' + index + ',' + qIdx + ',\'q\',null)" title="Sisipkan Gambar ke Soal" style="background:#e0f2fe; color:#0284c7; border:1px solid #7dd3fc; border-radius:6px; padding:3px 7px; font-size:11.5px; cursor:pointer;">🖼️</button>' +
                          '<button type="button" onclick="hapusSoalSistem(' + qIdx + ', \'inline\', ' + index + ')" title="Hapus Soal" style="background:#fee2e2; color:#dc2626; border:1px solid #fca5a5; border-radius:6px; padding:3px 7px; font-size:11.5px; cursor:pointer;">🗑️</button>' +
                      '</div>' +
                  '</div>';
            } else {
                qi += '<div class="quiz-question-text">' + (qIdx + 1) + '. ' + (q.question || '') + '</div>';
            }

            if (q.type === 'short_answer' || (!q.options && q.correctAnswers)) {
                let altStr = q.correctAnswers ? q.correctAnswers.join(' | ') : '';
                qi += '<div class="short-answer-box" style="margin-top:10px;">' +
                    '<input type="text" class="input-box" placeholder="Ketik jawaban singkat lalu tekan Enter..." style="font-size:15px; font-weight:600; padding:10px 12px; border:2px solid #3498db; border-radius:8px; width:100%; box-sizing:border-box;" onchange="jawabKuisInlineIsian(this, ' + index + ', ' + qIdx + ')">' +
                    (isEdit ? '<div style="font-size:11px; color:#c0392b; margin-top:8px; background:#fadbd8; padding:6px; border-radius:4px; border-left:4px solid #e74c3c;" contenteditable="true" oninput="updateKunciIsianInline(' + index + ',' + qIdx + ',this.innerText)"><b>🔒 Info Admin (Edit Kunci):</b> ' + altStr + '</div>' : '') +
                '</div>';
            } else if (q.type === 'essay') {
                let altStr = q.correctAnswers ? q.correctAnswers.join(' | ') : '';
                qi += '<div class="short-answer-box" style="margin-top:10px;">' +
                    '<textarea class="input-box" placeholder="Ketik jawaban uraian/essay di sini..." rows="4" style="font-size:14px; padding:10px 12px; border:2px solid #3498db; border-radius:8px; width:100%; box-sizing:border-box; resize:vertical;"></textarea>' +
                    (isEdit ? '<div style="font-size:11px; color:#c0392b; margin-top:8px; background:#fadbd8; padding:6px; border-radius:4px; border-left:4px solid #e74c3c;" contenteditable="true" oninput="updateKunciIsianInline(' + index + ',' + qIdx + ',this.innerText)"><b>🔒 Kunci/Poin Essay:</b> ' + altStr + '</div>' : '') +
                '</div>';
            } else if (q.type === 'pgk') {
                qi += '<div class="quiz-options">';
                (q.options || []).forEach(function(opt, oIdx) {
                    let isKunci = isEdit ? (q.correctIndices && q.correctIndices.includes(oIdx)) : false;
                    if (isEdit) {
                        qi += '<div style="display:flex; align-items:flex-start; gap:8px; margin-bottom:6px;">' +
                              '<input type="checkbox" ' + (isKunci ? 'checked' : '') + ' style="width:16px;height:16px;margin-top:10px;cursor:pointer;accent-color:#27ae60;" onchange="updateKunciInlinePGK(' + index + ',' + qIdx + ',' + oIdx + ', this.checked)" title="Jadikan Kunci Jawaban">' +
                              '<div class="quiz-option-btn" style="flex:1; margin:0; display:flex; align-items:flex-start; gap:6px;">' +
                                  '<span style="font-weight:bold; flex-shrink:0;">' + String.fromCharCode(65 + oIdx) + '.</span>' +
                                  '<div class="quiz-editable-field" contenteditable="true" data-quiz-block="' + index + '" data-quiz-q="' + qIdx + '" data-quiz-field="o" data-quiz-opt="' + oIdx + '" style="flex:1; min-width:0; outline:none;" oninput="updateSoalInline(' + index + ',' + qIdx + ',\'o\',this,' + oIdx + ')" onblur="updateSoalInline(' + index + ',' + qIdx + ',\'o\',this,' + oIdx + ',true)">' + (opt || '') + '</div>' +
                                  '<button type="button" onclick="event.stopPropagation(); window.pilihGambarUntukSoalInline(' + index + ',' + qIdx + ',\'o\',' + oIdx + ')" title="Sisipkan Gambar ke Opsi" style="background:#f1f5f9; border:1px solid #cbd5e1; border-radius:5px; padding:2px 6px; font-size:11px; cursor:pointer; flex-shrink:0;">🖼️</button>' +
                              '</div>' +
                              '</div>';
                    } else {
                        qi += '<label id="lbl-inline-pgk-' + index + '-' + qIdx + '-' + oIdx + '" class="quiz-option-btn" style="display:flex; align-items:center; gap:10px; cursor:pointer;">' +
                              '<input type="checkbox" style="width:18px; height:18px; cursor:pointer; accent-color:#27ae60;" class="chk-inline-pgk-' + index + '-' + qIdx + '" value="' + oIdx + '">' +
                              '<span>' + String.fromCharCode(65 + oIdx) + '. ' + opt + '</span>' +
                              '</label>';
                    }
                });
                if (!isEdit) {
                    qi += '<button class="btn-action" id="btn-submit-pgk-' + index + '-' + qIdx + '" style="background:#27ae60; width:100%; margin-top:10px; padding:10px;" onclick="koreksiKuisInlinePGK(' + index + ',' + qIdx + ')">Kirim Jawaban PGK</button>';
                }
                qi += '</div>';
            } else {
                qi += '<div class="quiz-options">';
                (q.options || []).forEach(function(opt, oIdx) {
                    let isKunci = isEdit ? (q.correctIndex === oIdx) : false;
                    if (isEdit) {
                        qi += '<div style="display:flex; align-items:flex-start; gap:8px; margin-bottom:6px;">' +
                              '<input type="radio" name="kunci-' + index + '-' + qIdx + '" ' + (isKunci ? 'checked' : '') + ' style="width:16px;height:16px;margin-top:10px;cursor:pointer;accent-color:#27ae60;" onchange="updateKunciInline(' + index + ',' + qIdx + ',' + oIdx + ')" title="Jadikan Kunci Jawaban">' +
                              '<div class="quiz-option-btn" style="flex:1; margin:0; display:flex; align-items:flex-start; gap:6px;">' +
                                  '<span style="font-weight:bold; flex-shrink:0;">' + String.fromCharCode(65 + oIdx) + '.</span>' +
                                  '<div class="quiz-editable-field" contenteditable="true" data-quiz-block="' + index + '" data-quiz-q="' + qIdx + '" data-quiz-field="o" data-quiz-opt="' + oIdx + '" style="flex:1; min-width:0; outline:none;" oninput="updateSoalInline(' + index + ',' + qIdx + ',\'o\',this,' + oIdx + ')" onblur="updateSoalInline(' + index + ',' + qIdx + ',\'o\',this,' + oIdx + ',true)">' + (opt || '') + '</div>' +
                                  '<button type="button" onclick="event.stopPropagation(); window.pilihGambarUntukSoalInline(' + index + ',' + qIdx + ',\'o\',' + oIdx + ')" title="Sisipkan Gambar ke Opsi" style="background:#f1f5f9; border:1px solid #cbd5e1; border-radius:5px; padding:2px 6px; font-size:11px; cursor:pointer; flex-shrink:0;">🖼️</button>' +
                              '</div>' +
                              '</div>';
                    } else {
                        qi += '<button class="quiz-option-btn" id="opt-inline-' + index + '-' + qIdx + '-' + oIdx + '" onclick="jawabKuisInline(this,' + index + ',' + qIdx + ',' + oIdx + ',' + q.correctIndex + ')">' + String.fromCharCode(65 + oIdx) + '. ' + opt + '</button>';
                    }
                });
                qi += '</div>';
            }

            let btnBahas = '<div style="margin-top:15px; border-top:1px dashed #ddd; padding-top:10px; display:flex; justify-content:space-between; align-items:center;">' +
                           '<button class="btn-action" style="background:#8e44ad; padding:6px 14px; font-size:12px; width:auto; border-radius:20px;" onclick="togglePembahasanInline(' + index + ',' + qIdx + ', ' + (!isEdit) + ')">' +
                           '<span id="icon-bahas-' + index + '-' + qIdx + '">' + (isBahasOpen ? '− Tutup' : '+ Buka') + '</span> Pembahasan</button></div>';
            qi += btnBahas;

            let displayBahas = isBahasOpen ? 'block' : 'none';
            let editBahasAttr = isEdit
                ? 'contenteditable="true" class="content-block quiz-editable-field" data-quiz-block="' + index + '" data-quiz-q="' + qIdx + '" data-quiz-field="e" onblur="updateSoalInline(' + index + ',' + qIdx + ',\'e\',this,null,true)"'
                : 'class="content-block"';

            qi += '<div id="bahas-box-' + index + '-' + qIdx + '" style="display:' + displayBahas + '; margin-top:12px; padding:15px; background:#fdfefe; border:1px solid #d5dbdb; border-left:4px solid #8e44ad; border-radius:8px; position:relative; min-height:80px; box-shadow:0 4px 10px rgba(0,0,0,0.05);">';
            qi += '<canvas class="drawing-layer" data-index="' + index + '" data-q-index="' + qIdx + '" style="z-index:3;"></canvas>';
            qi += '<div ' + editBahasAttr + ' data-index="' + index + '" style="position:relative; z-index:4; min-height:50px; background:transparent; border:none; outline:none; max-width:100% !important; padding:0 !important; box-shadow:none !important;" oninput="updateSoalInline(' + index + ',' + qIdx + ',\'e\',this)">' + (q.explanation || 'Ketik pembahasan lengkap di sini...') + '</div>';
            qi += '</div></div>';
        });

        qi += '<div class="quiz-nav-bar" style="margin-top:0;border-top:none;">';
        blok.questions.forEach(function(q, qIdx) {
            qi += '<button class="quiz-nav-btn" id="nav-btn-inline-' + index + '-' + qIdx + '" onclick="document.querySelector(\'#inline-q-' + index + '-' + qIdx + '\').scrollIntoView({behavior:\'smooth\',block:\'center\'})">' + (qIdx + 1) + '</button>';
        });
        qi += '</div>';
    } else {
        qi += '<p style="color:#888; text-align:center; padding:12px 0;">Belum ada soal. Klik tombol di bawah untuk menambah soal.</p>';
    }

    if (isEdit) {
        qi += '<div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:16px; padding-top:14px; border-top:1.5px dashed #cbd5e1;">' +
            '<button type="button" class="btn-action" style="background:#0284c7; width:auto; font-size:12px; padding:8px 15px; border-radius:8px;" onclick="window.bukaModalFormSoalInline(' + index + ', -1)">➕ Tambah 1 Soal</button>' +
            '<button type="button" class="btn-action" style="background:#8e44ad; width:auto; font-size:12px; padding:8px 15px; border-radius:8px;" onclick="window.tarikBankLatihanKeKuisInline(' + index + ')">📥 Tarik dari Bank Latihan</button>' +
            '<button type="button" class="btn-action" style="background:#d97706; width:auto; font-size:12px; padding:8px 15px; border-radius:8px;" onclick="window.bukaModalEditMassalKuisInline(' + index + ')">✏️ Edit Semua Soal</button>' +
        '</div>';
    }
    qi += '</div>';
    return qi;
};

// =========================================================================
// 2. SISIP BLOK KUIS & EKSTRAK SOAL OTOMATIS
// =========================================================================
window.sisipkanBlokKuis = function() {
    let prevIdx = window.ambilIndexBlokAktif();
    let prevBlok = (prevIdx >= 0 && window.contentBlocksData) ? window.contentBlocksData[prevIdx] : null;
    let inheritedKode = (prevBlok && prevBlok.tpKode) ? String(prevBlok.tpKode) : "";
    let inheritedText = (prevBlok && prevBlok.tpText) ? String(prevBlok.tpText) : "";

    let targetPos = prevIdx + 1;
    window.contentBlocksData.splice(targetPos, 0, {
        type: "quiz",
        questions: [],
        tpKode: inheritedKode,
        tpText: inheritedText,
        tpLevel: "C1",
        bg: "#ffffff",
        pattern: "",
        color: "#333333",
        width: "M",
        padTop: "0px",
        padBot: "0px",
        drawing: ""
    });
    window.lastFocusedBlockIndex = targetPos;
    window.renderBlocks();
    if (window.simpanKeDB) window.simpanKeDB();
    setTimeout(function() {
        let el = document.querySelector('#blocks-container > .block-wrapper[data-index="' + targetPos + '"]');
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
};

window.bukaAIQuizModal = function(blockIdx) {
    let resolved = Number(blockIdx);
    if (isNaN(resolved) || !window.contentBlocksData[resolved] || window.contentBlocksData[resolved].type !== 'quiz') {
        let idxKuis = (window.contentBlocksData || []).findIndex(function(b) { return b && b.type === 'quiz'; });
        if (idxKuis > -1) resolved = idxKuis;
    }
    window.targetQuizBlockIndex = resolved;
    let ta = document.getElementById("ai-quiz-topic");
    if (ta) ta.value = "";
    window.bukaModal("modal-ai-quiz");
};

window.prosesGenerateQuizAI = function() {
    let raw = document.getElementById("ai-quiz-topic").value.trim();
    if (!raw) return alert("Paste teks soal terlebih dahulu!");

    if (window.targetQuizBlockIndex < 0 || !window.contentBlocksData[window.targetQuizBlockIndex] || window.contentBlocksData[window.targetQuizBlockIndex].type !== 'quiz') {
        let idxKuis = (window.contentBlocksData || []).findIndex(function(b) { return b && b.type === 'quiz'; });
        if (idxKuis > -1) window.targetQuizBlockIndex = idxKuis;
        else return alert("⚠️ Blok Kuis tidak ditemukan. Klik tombol 🧩 Kuis di toolbar terlebih dahulu.");
    }

    let blocks = raw.split(/\n\s*\n|\n---\n/);
    let parsedQuestions = [];

    blocks.forEach(function(b) {
        let lines = b.trim().split("\n").map(function(l) { return l.trim(); }).filter(function(l) { return l.length > 0; });
        if (lines.length === 0) return;

        let qObj = { type: 'mc', question: '', options: [], correctIndex: 0, correctIndices: [], correctAnswers: [], explanation: '' };
        let isParsingOptions = false;

        lines.forEach(function(line) {
            let low = line.toLowerCase();
            if (low.startsWith("soal:")) {
                qObj.question = line.substring(5).trim();
            } else if (low.startsWith("tipe:")) {
                let t = low.substring(5).trim();
                if (t === "is" || t === "isian singkat" || t === "isian") qObj.type = "short_answer";
                else if (t === "essay" || t === "esai" || t === "uraian") qObj.type = "essay";
                else if (t === "pgk" || t.indexOf("kompleks") !== -1) qObj.type = "pgk";
            } else if (low.startsWith("kunci:")) {
                isParsingOptions = false;
                let k = line.substring(6).trim();
                if (qObj.type === "short_answer" || qObj.type === "essay" || qObj.options.length === 0) {
                    if (qObj.type === "mc") qObj.type = "short_answer";
                    qObj.correctAnswers = k.split("|").map(function(s) { return s.trim(); });
                } else {
                    let normHuruf = window.normalisasiKunciPGK(k, qObj.options);
                    if (qObj.type === "pgk" || normHuruf.length > 1) {
                        qObj.type = "pgk";
                        if (normHuruf.length > 0) {
                            qObj.correctIndices = normHuruf.map(function(ch) { return ch.charCodeAt(0) - 65; }).filter(function(idx) { return idx >= 0 && idx < 10; });
                        }
                    } else if (normHuruf.length === 1) {
                        let code = normHuruf[0].charCodeAt(0) - 65;
                        if (code >= 0 && code < 10) qObj.correctIndex = code;
                    }
                }
            } else if (low.startsWith("pembahasan:")) {
                isParsingOptions = false;
                qObj.explanation = line.substring(11).trim();
            } else if (/^[a-eA-E][\.\)]/.test(line)) {
                isParsingOptions = true;
                let optLabel = line.charAt(0).toUpperCase();
                let optText = line.substring(2).trim();
                let optIdx = optLabel.charCodeAt(0) - 65;

                if (/[\(\[]\s*benar\s*[\)\]][\.\;\,\s]*$/i.test(optText)) {
                    qObj.type = 'pgk';
                    optText = optText.replace(/[\(\[]\s*benar\s*[\)\]][\.\;\,\s]*$/i, '').trim();
                    qObj.correctIndices.push(optIdx);
                } else if (/[\(\[]\s*salah\s*[\)\]][\.\;\,\s]*$/i.test(optText)) {
                    qObj.type = 'pgk';
                    optText = optText.replace(/[\(\[]\s*salah\s*[\)\]][\.\;\,\s]*$/i, '').trim();
                }
                qObj.options.push(optText);
            } else {
                if (isParsingOptions && qObj.options.length > 0) {
                    let gabungan = qObj.options[qObj.options.length - 1] + ' ' + line;
                    let lastIdx = qObj.options.length - 1;
                    if (/[\(\[]\s*benar\s*[\)\]][\.\;\,\s]*$/i.test(gabungan)) {
                        qObj.type = 'pgk';
                        gabungan = gabungan.replace(/[\(\[]\s*benar\s*[\)\]][\.\;\,\s]*$/i, '').trim();
                        qObj.correctIndices.push(lastIdx);
                    } else if (/[\(\[]\s*salah\s*[\)\]][\.\;\,\s]*$/i.test(gabungan)) {
                        qObj.type = 'pgk';
                        gabungan = gabungan.replace(/[\(\[]\s*salah\s*[\)\]][\.\;\,\s]*$/i, '').trim();
                    }
                    qObj.options[lastIdx] = gabungan;
                } else if (qObj.explanation) {
                    qObj.explanation += ' ' + line;
                } else if (qObj.question && qObj.options.length === 0) {
                    qObj.question += '<br>' + line;
                }
            }
        });

        if (qObj.type === 'pgk') qObj.correctIndices = Array.from(new Set(qObj.correctIndices)).sort(function(a, b) { return a - b; });
        if (qObj.question) parsedQuestions.push(qObj);
    });

    if (parsedQuestions.length === 0) return alert("Format soal tidak dikenali. Pastikan ada baris Soal:, opsi A. B., dan Kunci:.");

    if (!window.contentBlocksData[window.targetQuizBlockIndex].questions) {
        window.contentBlocksData[window.targetQuizBlockIndex].questions = [];
    }
    window.contentBlocksData[window.targetQuizBlockIndex].questions.push.apply(window.contentBlocksData[window.targetQuizBlockIndex].questions, parsedQuestions);

    window.tutupModal("modal-ai-quiz");
    window.renderBlocks();
    if (window.simpanKeDB) window.simpanKeDB();
};

// =========================================================================
// 3. INTERAKSI JAWAB SOAL, PEMBAHASAN, & KUNCI JAWABAN
// =========================================================================
window.togglePembahasanInline = function(blockIdx, qIdx, isStudent) {
    let box = document.getElementById('bahas-box-' + blockIdx + '-' + qIdx);
    let icon = document.getElementById('icon-bahas-' + blockIdx + '-' + qIdx);
    if (!box) return;

    let blok = window.contentBlocksData[blockIdx];
    let q = blok.questions[qIdx];
    let isHidden = box.style.display === 'none';

    if (isHidden) {
        box.style.display = 'block';
        if (icon) icon.innerText = '− Tutup';
        q.isBahasOpen = true;

        if (isStudent) {
            let card = document.getElementById('inline-q-' + blockIdx + '-' + qIdx);
            if (card && !card.classList.contains('answered')) {
                card.classList.add('answered');
                let allBtns = card.querySelectorAll('.quiz-option-btn');
                allBtns.forEach(function(b, i) {
                    b.disabled = true;
                    b.style.cursor = 'not-allowed';
                    if (i === q.correctIndex) b.classList.add('selected-neutral');
                });
                let inpIsian = card.querySelector('input[type="text"]');
                if (inpIsian) {
                    inpIsian.disabled = true;
                    inpIsian.style.background = '#f8d7da';
                    inpIsian.style.borderColor = '#dc3545';
                    inpIsian.value = "Kunci: " + (q.correctAnswers ? q.correctAnswers.join(' | ') : '');
                }
                let navBtn = document.getElementById("nav-btn-inline-" + blockIdx + "-" + qIdx);
                if (navBtn) navBtn.classList.add("nav-answered");
            }
        }
        if (typeof window.inisialisasiSemuaCanvas === 'function') window.inisialisasiSemuaCanvas();
    } else {
        box.style.display = 'none';
        if (icon) icon.innerText = '+ Buka';
        q.isBahasOpen = false;
    }
    sessionStorage.setItem('cache_room_' + window.guruAktif + '_' + window.babAktif, JSON.stringify({ blocksObj: window.contentBlocksData, floatingBoxesObj: window.floatingBoxesData }));
};

window.jawabKuisInline = function(btnEl, blockIdx, qIdx, optIdx, correctIdx) {
    let card = document.getElementById("inline-q-" + blockIdx + "-" + qIdx);
    if (!card || card.classList.contains("answered")) return;

    card.classList.add("answered");
    let allBtns = card.querySelectorAll(".quiz-option-btn");
    allBtns.forEach(function(b, i) {
        b.disabled = true;
        b.style.cursor = "not-allowed";
        if (i === correctIdx) b.classList.add("selected-correct");
        else if (i === optIdx) b.classList.add("selected-wrong");
    });

    let navBtn = document.getElementById("nav-btn-inline-" + blockIdx + "-" + qIdx);
    if (navBtn) navBtn.classList.add("nav-answered");

    if (optIdx === correctIdx) {
        if (typeof window.tambahXPSiswa === "function") {
            window.tambahXPSiswa(5, "kuis_inline_pg", [{ type: "PG", sudahBenar: true }]);
        }
        if (typeof window.tampilkanBadgeHadiahKuis === "function") {
            window.tampilkanBadgeHadiahKuis(btnEl, "🎉 Benar! +5 XP & +5 Coin");
        }
    } else {
        let box = document.getElementById("bahas-box-" + blockIdx + "-" + qIdx);
        if (box && box.style.display === "none") {
            window.togglePembahasanInline(blockIdx, qIdx, true);
        }
    }
};

window.jawabKuisInlineIsian = function(inputEl, blockIdx, qIdx) {
    if (typeof window.verifikasiKlikManusiaAsli === "function" && !window.verifikasiKlikManusiaAsli(window.event, 2000)) return;

    let blok = window.contentBlocksData[blockIdx];
    if (!blok || !blok.questions || !blok.questions[qIdx]) return;
    let q = blok.questions[qIdx];
    let card = document.getElementById("inline-q-" + blockIdx + "-" + qIdx);
    if (card && card.classList.contains("answered")) return;

    let val = (inputEl.value || "").trim().toLowerCase();
    if (!val) return;

    let kunciArr = (q.correctAnswers || q.correct || []).map(function(k) { return String(k).toLowerCase().trim(); });

    if (kunciArr.indexOf(val) !== -1) {
        if (card) card.classList.add("answered");
        inputEl.style.borderColor = "#27ae60";
        inputEl.style.background = "#d4edda";
        inputEl.disabled = true;
        let navBtn = document.getElementById("nav-btn-inline-" + blockIdx + "-" + qIdx);
        if (navBtn) navBtn.classList.add("nav-answered");
        if (typeof window.tambahXPSiswa === "function") {
            window.tambahXPSiswa(10, "kuis_inline_is", [{ type: "IS", sudahBenar: true }]);
        }
        if (typeof window.tampilkanBadgeHadiahKuis === "function") {
            window.tampilkanBadgeHadiahKuis(inputEl, "🎉 Isian Benar! +10 XP & +10 Coin");
        }
    } else {
        inputEl.style.borderColor = "#e74c3c";
        inputEl.style.background = "#f8d7da";
    }
};

window.updateKunciInline = function(blockIdx, qIdx, optIdx) {
    let blok = window.contentBlocksData[blockIdx];
    if (blok && blok.questions && blok.questions[qIdx]) {
        blok.questions[qIdx].correctIndex = optIdx;
        if (window.simpanKeDB) window.simpanKeDB();
    }
};

window.updateKunciInlinePGK = function(blockIdx, qIdx, optIdx, isChecked) {
    let blok = window.contentBlocksData[blockIdx];
    if (blok && blok.questions && blok.questions[qIdx]) {
        let q = blok.questions[qIdx];
        if (!Array.isArray(q.correctIndices)) q.correctIndices = [];
        let numIdx = parseInt(optIdx, 10);
        if (isChecked) {
            if (!q.correctIndices.includes(numIdx)) q.correctIndices.push(numIdx);
        } else {
            q.correctIndices = q.correctIndices.filter(function(i) { return parseInt(i, 10) !== numIdx; });
        }
        q.correctIndices.sort(function(a, b) { return a - b; });
        if (window.simpanKeDB) window.simpanKeDB();
    }
};

window.koreksiKuisInlinePGK = function(blockIdx, qIdx) {
    if (typeof window.verifikasiKlikManusiaAsli === "function" && !window.verifikasiKlikManusiaAsli(window.event, 2000)) return;

    let blok = window.contentBlocksData[blockIdx];
    if (!blok || !blok.questions || !blok.questions[qIdx]) return;
    let q = blok.questions[qIdx];
    let card = document.getElementById("inline-q-" + blockIdx + "-" + qIdx);
    if (!card || card.classList.contains("answered")) return;

    let checkboxes = card.querySelectorAll(".chk-inline-pgk-" + blockIdx + "-" + qIdx);
    let dipilih = [];
    checkboxes.forEach(function(cb) {
        if (cb.checked) dipilih.push(parseInt(cb.value, 10));
    });

    if (dipilih.length === 0) return window.tampilkanCustomDialog("alert", "Pilih minimal satu jawaban terlebih dahulu!", null, null);

    card.classList.add("answered");
    let rawKunci = (Array.isArray(q.correctIndices) && q.correctIndices.length > 0) ? q.correctIndices : (q.correct || []);
    let isAllCorrect = (typeof window.apakahJawabanPGKBenar === "function")
        ? window.apakahJawabanPGKBenar(dipilih, rawKunci, q.options)
        : (dipilih.length === rawKunci.length && dipilih.every(function(v) { return rawKunci.includes(v); }));
    let normKunciHuruf = (typeof window.normalisasiKunciPGK === "function")
        ? window.normalisasiKunciPGK(rawKunci, q.options)
        : rawKunci.map(function(idx) { return String.fromCharCode(65 + Number(idx)); });

    checkboxes.forEach(function(cb) {
        cb.disabled = true;
        let idx = parseInt(cb.value, 10);
        let hurufIdx = String.fromCharCode(65 + idx);
        let lbl = document.getElementById("lbl-inline-pgk-" + blockIdx + "-" + qIdx + "-" + idx);
        if (lbl) {
            if (normKunciHuruf.includes(hurufIdx) || rawKunci.includes(idx)) lbl.classList.add("selected-correct");
            else if (cb.checked) lbl.classList.add("selected-wrong");
        }
    });

    let btnSubmit = document.getElementById("btn-submit-pgk-" + blockIdx + "-" + qIdx);
    if (btnSubmit) btnSubmit.style.display = "none";

    let navBtn = document.getElementById("nav-btn-inline-" + blockIdx + "-" + qIdx);
    if (navBtn) navBtn.classList.add("nav-answered");

    if (isAllCorrect) {
        if (typeof window.tambahXPSiswa === "function") {
            window.tambahXPSiswa(10, "kuis_inline_pgk", [{ type: "PGK", sudahBenar: true }]);
        }
        if (typeof window.tampilkanBadgeHadiahKuis === "function") {
            window.tampilkanBadgeHadiahKuis(btnSubmit, "🎉 PGK Tepat! +10 XP & +10 Coin");
        }
    } else {
        let box = document.getElementById("bahas-box-" + blockIdx + "-" + qIdx);
        if (box && box.style.display === "none") {
            window.togglePembahasanInline(blockIdx, qIdx, true);
        }
    }
};

window.updateKunciIsianInline = function(blockIdx, qIdx, rawText) {
    let blok = window.contentBlocksData[blockIdx];
    if (blok && blok.questions && blok.questions[qIdx]) {
        let bersih = rawText.replace("🔒 Info Admin (Edit Kunci):", "").replace("🔒 Kunci/Poin Essay:", "").trim();
        blok.questions[qIdx].correctAnswers = bersih.split('|').map(function(s) { return s.trim(); }).filter(Boolean);
        if (window.simpanKeDB) window.simpanKeDB();
    }
};

// =========================================================================
// 4. SINKRONISASI EDIT SOAL & UPLOAD GAMBAR SOAL KE CLOUDINARY
// =========================================================================
document.addEventListener("focusin", function(e) {
    let qf = (e.target && e.target.closest) ? e.target.closest(".quiz-editable-field, .latihan-editable-field") : null;
    if (qf) window._lastQuizFieldEl = qf;
}, true);

document.addEventListener("pointerdown", function(e) {
    let qf = (e.target && e.target.closest) ? e.target.closest(".quiz-editable-field, .latihan-editable-field") : null;
    if (qf) {
        window._lastQuizFieldEl = qf;
    } else if (e.target && e.target.closest && e.target.closest(".content-block") && !e.target.closest(".quiz-container")) {
        window._lastQuizFieldEl = null;
    }
}, true);

window.sinkronCacheRoomSetelahEditKuis = function(slugTarget) {
    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").trim().toLowerCase();
    let slug = slugTarget || window.babAktif || "home";
    let payloadCache = {
        blocksObj: window.contentBlocksData || [],
        floatingBoxesObj: window.floatingBoxesData || [],
        homeLeftBlocksObj: window.homeLeftBlocksData || [],
        homeRightBlocksObj: window.homeRightBlocksData || []
    };

    try {
        let cKey = "cache_room_" + guru + "_" + slug;
        sessionStorage.setItem(cKey, JSON.stringify(payloadCache));
        sessionStorage.setItem(cKey + "_time", String(Date.now()));

        Object.keys(sessionStorage).forEach(function(k) {
            if (k.indexOf("rest_ttl_") === 0 && k.indexOf("materi_koleksi") !== -1 && k.indexOf(slug) !== -1) {
                sessionStorage.removeItem(k);
            }
        });
    } catch (e) {}

    if (typeof window.hapusCachePathDB === "function") {
        window.hapusCachePathDB("data_guru/" + guru + "/materi_koleksi/" + slug);
    }

    if (typeof window.muatBabOfflineIdb === "function" && typeof window.simpanBabOfflineIdb === "function") {
        window.muatBabOfflineIdb(guru, slug).then(function(ada) {
            if (ada) window.simpanBabOfflineIdb(guru, slug, payloadCache);
        }).catch(function() {});
    }
};

window.simpanFieldKuisDariElemen = function(targetEl, isImmediate, onDone) {
    if (!targetEl) {
        if (typeof onDone === "function") onDone(false);
        return;
    }

    if (targetEl.classList.contains("quiz-editable-field")) {
        let bIdx = parseInt(targetEl.getAttribute("data-quiz-block"), 10);
        let qIdx = parseInt(targetEl.getAttribute("data-quiz-q"), 10);
        let field = targetEl.getAttribute("data-quiz-field");
        let optRaw = targetEl.getAttribute("data-quiz-opt");
        let optIdx = (optRaw !== null && optRaw !== "") ? parseInt(optRaw, 10) : null;
        window.updateSoalInline(bIdx, qIdx, field, targetEl, optIdx, isImmediate, onDone);
        return;
    }

    if (targetEl.classList.contains("latihan-editable-field")) {
        let lIdx = parseInt(targetEl.getAttribute("data-lat-idx"), 10);
        let lField = targetEl.getAttribute("data-lat-field");
        let lOptRaw = targetEl.getAttribute("data-lat-opt");
        let lOptIdx = (lOptRaw !== null && lOptRaw !== "") ? parseInt(lOptRaw, 10) : null;
        if (!isNaN(lIdx) && lField && typeof window.simpanEditanLatihanAdmin === "function") {
            window.simpanEditanLatihanAdmin(lIdx, lField, lOptIdx, targetEl.innerHTML, onDone);
        } else {
            targetEl.dispatchEvent(new Event("blur"));
            if (typeof onDone === "function") onDone(true);
        }
        return;
    }

    targetEl.dispatchEvent(new Event("input", { bubbles: true }));
    if (typeof onDone === "function") onDone(true);
};

window.updateSoalInline = function(blockIdx, qIdx, tipeField, el, optIdx, isImmediate, onSavedCallback) {
    let realBlockIdx = blockIdx;
    if (el && el.closest) {
        let bw = el.closest("#blocks-container > .block-wrapper");
        if (bw) {
            let domIdx = parseInt(bw.getAttribute("data-index"), 10);
            if (!isNaN(domIdx)) realBlockIdx = domIdx;
        }
    }

    let blok = window.contentBlocksData && window.contentBlocksData[realBlockIdx];
    if (!blok || !blok.questions || !blok.questions[qIdx] || !el) {
        if (typeof onSavedCallback === "function") onSavedCallback(false);
        return;
    }

    let clone = el.cloneNode(true);
    clone.querySelectorAll("img.img-selected").forEach(function(im) {
        im.classList.remove("img-selected");
    });
    clone.querySelectorAll(".quiz-img-uploading-ph").forEach(function(ph) {
        ph.remove();
    });
    let htmlBersih = clone.innerHTML.trim();

    if (tipeField === "q") {
        blok.questions[qIdx].question = htmlBersih;
    } else if (tipeField === "o" && typeof optIdx === "number") {
        if (!Array.isArray(blok.questions[qIdx].options)) blok.questions[qIdx].options = [];
        blok.questions[qIdx].options[optIdx] = htmlBersih;
    } else if (tipeField === "e") {
        blok.questions[qIdx].explanation = htmlBersih;
    }

    let slugNow = window.babAktif || "home";
    let guruNow = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").trim().toLowerCase();
    window.sinkronCacheRoomSetelahEditKuis(slugNow);

    let eksekusiSimpanServer = function() {
        let qPath = "data_guru/" + guruNow + "/materi_koleksi/" + slugNow + "/blocksObj/" + realBlockIdx + "/questions/" + qIdx;
        let qObjSimpan = JSON.parse(JSON.stringify(blok.questions[qIdx]));

        if (typeof window.simpanKeDB === "function") {
            window.simpanKeDB(slugNow);
        }

        if (typeof window.tulisDataRestFirebase === "function") {
            window.tulisDataRestFirebase(qPath, qObjSimpan, "PUT", function() {
                window.sinkronCacheRoomSetelahEditKuis(slugNow);
                if (typeof onSavedCallback === "function") onSavedCallback(true);
            }, function(err) {
                console.error("Gagal simpan soal ke Firebase REST:", err);
                if (typeof onSavedCallback === "function") onSavedCallback(false);
            });
        } else if (typeof onSavedCallback === "function") {
            onSavedCallback(true);
        }
    };

    clearTimeout(window._quizInlineSaveTimer);
    if (isImmediate) {
        eksekusiSimpanServer();
    } else {
        window._quizInlineSaveTimer = setTimeout(eksekusiSimpanServer, 450);
    }
};

window.siapkanUrlGambarKuis = async function(fileBlob) {
    let isGif = (fileBlob.type === "image/gif") || (fileBlob.name && fileBlob.name.toLowerCase().endsWith(".gif"));

    let dataUrl = await new Promise(function(resolve) {
        window.kompresGambar(fileBlob, function(resUrl) { resolve(resUrl || ""); });
    });

    let blobUpload = fileBlob;
    if (!isGif && dataUrl) {
        try {
            let parts = String(dataUrl).split(",");
            if (parts.length >= 2) {
                let bstr = atob(parts[1]);
                let arr = new Uint8Array(bstr.length);
                for (let i = 0; i < bstr.length; i++) arr[i] = bstr.charCodeAt(i);
                blobUpload = new Blob([arr], { type: "image/jpeg" });
            }
        } catch (e) {}
    }

    if (navigator.onLine === false) {
        return { url: dataUrl, via: "offline", errMsg: "Perangkat sedang offline" };
    }

    let endpoints = [
        "https://api.cloudinary.com/v1_1/rtkfvwvg/image/upload",
        "https://api.cloudinary.com/v1_1/rtkfvwvg/auto/upload"
    ];
    let lastErr = "";

    for (let i = 0; i < endpoints.length; i++) {
        try {
            let fd = new FormData();
            fd.append("file", blobUpload, "soal_kuis_" + Date.now() + (isGif ? ".gif" : ".jpg"));
            fd.append("upload_preset", "studykawan_video");

            let res = await fetch(endpoints[i], { method: "POST", body: fd });
            let json = await res.json().catch(function() { return {}; });
            if (res.ok && json && json.secure_url) {
                return { url: json.secure_url, via: "cloudinary", errMsg: "" };
            }
            lastErr = (json && json.error && json.error.message) ? json.error.message : ("HTTP " + res.status);
        } catch (err) {
            lastErr = (err && err.message) ? err.message : "Koneksi gagal";
        }
    }

    console.warn("Upload Cloudinary gagal:", lastErr);
    return { url: dataUrl, via: "fallback", errMsg: lastErr };
};

window.sisipkanGambarKeFieldSoal = async function(targetEl, fileBlob, rangeOpsional) {
    if (!targetEl || !fileBlob) return;

    let ph = document.createElement("span");
    ph.className = "quiz-img-uploading-ph";
    ph.setAttribute("contenteditable", "false");
    ph.style.cssText = "display:inline-block; padding:3px 9px; margin:4px 0; background:#e0f2fe; color:#0369a1; border:1px dashed #38bdf8; border-radius:6px; font-size:11px; font-weight:700;";
    ph.innerText = "⏳ Mengunggah ke Cloudinary...";

    if (rangeOpsional && targetEl.contains(rangeOpsional.commonAncestorContainer)) {
        try {
            rangeOpsional.deleteContents();
            rangeOpsional.insertNode(ph);
        } catch (e) {
            targetEl.appendChild(ph);
        }
    } else {
        targetEl.appendChild(ph);
    }

    let statusBar = document.getElementById("save-status-bar");
    if (statusBar) statusBar.innerHTML = "<span style='color:#e67e22;'>⏳ Mengunggah gambar ke Cloudinary...</span>";

    let hasil = await window.siapkanUrlGambarKuis(fileBlob);
    if (!hasil || !hasil.url) {
        if (ph.parentNode) ph.remove();
        if (statusBar) statusBar.innerHTML = "<span style='color:#e74c3c;'>❌ Gagal memproses gambar</span>";
        return;
    }

    let img = document.createElement("img");
    img.src = hasil.url;
    img.alt = "Gambar Soal";
    img.style.cssText = "max-width:100%; height:auto; display:inline-block; vertical-align:middle; margin:4px 8px; border-radius:6px;";

    if (ph.parentNode) {
        ph.parentNode.replaceChild(img, ph);
    } else {
        targetEl.appendChild(img);
    }

    if (statusBar) statusBar.innerHTML = "<span style='color:#e67e22;'>⏳ Menyimpan ke Firebase...</span>";

    window.simpanFieldKuisDariElemen(targetEl, true, function(okDb) {
        if (!statusBar) return;
        if (okDb && hasil.via === "cloudinary") {
            statusBar.innerHTML = "<span style='color:#2ecc71;'>☁️ Gambar di Cloudinary &amp; tersimpan permanen!</span>";
        } else if (okDb) {
            statusBar.innerHTML = "<span style='color:#f39c12;'>⚠️ Cloudinary gagal (" + hasil.errMsg + "), tersimpan cadangan di Firebase</span>";
        } else {
            statusBar.innerHTML = "<span style='color:#e74c3c;'>❌ Gagal menyimpan ke Firebase (cek login/koneksi)</span>";
        }
    });
};

window.pilihGambarUntukSoalInline = function(blockIdx, qIdx, tipeField, optIdx) {
    let inp = document.getElementById("input-upload-img-soal-inline");
    if (!inp) {
        inp = document.createElement("input");
        inp.type = "file";
        inp.id = "input-upload-img-soal-inline";
        inp.accept = "image/*";
        inp.style.display = "none";
        document.body.appendChild(inp);
    }
    inp.onchange = function() {
        let f = this.files && this.files[0];
        this.value = "";
        if (!f) return;
        let selAttr = '.quiz-editable-field[data-quiz-block="' + blockIdx + '"][data-quiz-q="' + qIdx + '"][data-quiz-field="' + tipeField + '"]';
        if (tipeField === "o" && typeof optIdx === "number") selAttr += '[data-quiz-opt="' + optIdx + '"]';
        let targetEl = document.querySelector(selAttr);
        if (targetEl) window.sisipkanGambarKeFieldSoal(targetEl, f, null);
    };
    inp.click();
};

window.simpanDaftarSoalKuisInline = function(blockIdx) {
    let blok = window.contentBlocksData && window.contentBlocksData[blockIdx];
    if (!blok) return;
    let slugNow = window.babAktif || "home";
    let guruNow = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").trim().toLowerCase();

    if (typeof window.sinkronCacheRoomSetelahEditKuis === "function") {
        window.sinkronCacheRoomSetelahEditKuis(slugNow);
    }
    window.renderBlocks();
    if (typeof window.simpanKeDB === "function") {
        window.simpanKeDB(slugNow);
    }
    if (typeof window.tulisDataRestFirebase === "function") {
        let qPath = "data_guru/" + guruNow + "/materi_koleksi/" + slugNow + "/blocksObj/" + blockIdx + "/questions";
        window.tulisDataRestFirebase(qPath, JSON.parse(JSON.stringify(blok.questions || [])), "PUT", function() {
            if (typeof window.sinkronCacheRoomSetelahEditKuis === "function") {
                window.sinkronCacheRoomSetelahEditKuis(slugNow);
            }
        });
    }
};

window.hapusSoalSistem = function(qIdx, mode, blockIdx) {
    if (mode === "inline" && window.contentBlocksData[blockIdx] && window.contentBlocksData[blockIdx].questions) {
        if (confirm("Hapus soal nomor " + (qIdx + 1) + " dari kuis ini?")) {
            window.contentBlocksData[blockIdx].questions.splice(qIdx, 1);
            window.simpanDaftarSoalKuisInline(blockIdx);
        }
    }
};

window.geserSoalInline = function(blockIdx, qIdx, arah) {
    let blok = window.contentBlocksData && window.contentBlocksData[blockIdx];
    if (!blok || !Array.isArray(blok.questions)) return;
    let targetIdx = qIdx + arah;
    if (targetIdx < 0 || targetIdx >= blok.questions.length) return;
    let tmp = blok.questions[qIdx];
    blok.questions[qIdx] = blok.questions[targetIdx];
    blok.questions[targetIdx] = tmp;
    window.simpanDaftarSoalKuisInline(blockIdx);
};

window.tarikBankLatihanKeKuisInline = function(blockIdx) {
    window.targetQuizBlockIndex = blockIdx;
    if (typeof window.bukaModalAmbilSoal === "function") {
        window.bukaModalAmbilSoal(true);
    } else {
        alert("Mesin Bank Soal belum siap, silakan refresh halaman.");
    }
};

// =========================================================================
// 5. FORM TAMBAH & EDIT 1 SOAL KUIS INLINE (PG, PGK, IS, ESSAY)
// =========================================================================
window._inlineQuizFormState = {
    blockIdx: -1,
    qIdx: -1,
    options: ["", "", "", ""],
    correctIndex: 0,
    correctIndices: [0]
};

window.pastikanModalFormSoalInlineAda = function() {
    let modal = document.getElementById("modal-form-soal-inline");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "modal-form-soal-inline";
    modal.className = "modal-overlay";
    modal.style.zIndex = "1000200";
    modal.onclick = function(e) {
        if (e.target === modal) window.tutupModal("modal-form-soal-inline");
    };

    modal.innerHTML =
        '<div class="modal-box" style="width:620px; max-width:95vw; max-height:90vh; display:flex; flex-direction:column; border-radius:14px; overflow:hidden;">' +
            '<div class="modal-header" style="background:linear-gradient(135deg,#0b3954,#145374); color:#ffffff; padding:13px 16px;">' +
                '<h3 id="judul-form-soal-inline" style="margin:0; font-size:15.5px;">➕ Tambah Soal Kuis</h3>' +
                '<button type="button" class="close-btn" style="color:#ffffff;" onclick="window.tutupModal(\'modal-form-soal-inline\')">✕</button>' +
            '</div>' +
            '<div class="modal-body" style="padding:16px; background:#f8fafc; display:flex; flex-direction:column; gap:12px; overflow-y:auto;">' +
                '<div>' +
                    '<label style="font-size:11.5px; font-weight:800; color:#334155; display:block; margin-bottom:4px;">Tipe Soal</label>' +
                    '<select id="fsi-tipe" class="input-box" style="margin:0; padding:8px; font-weight:700;" onchange="window.onUbahTipeFormSoalInline()">' +
                        '<option value="mc">Pilihan Ganda (PG - 1 Jawaban Benar)</option>' +
                        '<option value="pgk">Pilihan Ganda Kompleks (PGK - Multi Jawaban)</option>' +
                        '<option value="short_answer">Isian Singkat (IS)</option>' +
                        '<option value="essay">Uraian / Essay</option>' +
                    '</select>' +
                '</div>' +

                '<div>' +
                    '<label style="font-size:11.5px; font-weight:800; color:#334155; display:block; margin-bottom:4px;">Pertanyaan</label>' +
                    '<textarea id="fsi-question" class="input-box" rows="3" style="margin:0; padding:9px; font-size:13px; resize:vertical;" placeholder="Ketik teks pertanyaan di sini..."></textarea>' +
                '</div>' +

                '<div id="fsi-opsi-wrap" style="background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:12px; display:flex; flex-direction:column; gap:8px;">' +
                    '<div style="display:flex; justify-content:space-between; align-items:center;">' +
                        '<span id="fsi-opsi-label" style="font-size:11.5px; font-weight:800; color:#0b3954;">Opsi Jawaban (Pilih kunci yang benar)</span>' +
                        '<button type="button" onclick="window.tambahOpsiFormSoalInline()" style="background:#e0f2fe; color:#0369a1; border:1px solid #7dd3fc; border-radius:6px; padding:4px 10px; font-size:11px; font-weight:800; cursor:pointer;">+ Tambah Opsi</button>' +
                    '</div>' +
                    '<div id="fsi-opsi-list" style="display:flex; flex-direction:column; gap:6px;"></div>' +
                '</div>' +

                '<div id="fsi-kunci-teks-wrap" style="display:none;">' +
                    '<label id="fsi-kunci-teks-label" style="font-size:11.5px; font-weight:800; color:#334155; display:block; margin-bottom:4px;">Kunci Jawaban (Pisahkan alternatif dengan tanda | )</label>' +
                    '<textarea id="fsi-kunci-teks" class="input-box" rows="2" style="margin:0; padding:8px; font-size:13px;" placeholder="Contoh: Fotosintesis | fotosintesis"></textarea>' +
                '</div>' +

                '<div>' +
                    '<label style="font-size:11.5px; font-weight:800; color:#334155; display:block; margin-bottom:4px;">Pembahasan (Opsional)</label>' +
                    '<textarea id="fsi-explanation" class="input-box" rows="3" style="margin:0; padding:9px; font-size:13px; resize:vertical;" placeholder="Ketik penjelasan jawaban di sini..."></textarea>' +
                '</div>' +

                '<div style="display:flex; justify-content:flex-end; gap:8px; padding-top:4px;">' +
                    '<button type="button" class="btn-action" style="background:#64748b; width:auto; padding:9px 16px; font-size:12.5px;" onclick="window.tutupModal(\'modal-form-soal-inline\')">Batal</button>' +
                    '<button type="button" class="btn-action" style="background:#16a34a; width:auto; padding:9px 20px; font-size:12.5px; font-weight:800;" onclick="window.simpanFormSoalInline()">💾 Simpan Soal</button>' +
                '</div>' +
            '</div>' +
        '</div>';

    document.body.appendChild(modal);
    return modal;
};

window.bacaOpsiSementaraFormSoal = function() {
    let st = window._inlineQuizFormState;
    let inputs = document.querySelectorAll("#fsi-opsi-list .fsi-opt-input");
    if (inputs.length > 0) {
        st.options = Array.from(inputs).map(function(inp) { return inp.value; });
    }
    let tipe = (document.getElementById("fsi-tipe") || {}).value || "mc";
    if (tipe === "mc") {
        let checked = document.querySelector("#fsi-opsi-list input[name='fsi-radio-key']:checked");
        if (checked) st.correctIndex = parseInt(checked.value, 10) || 0;
    } else if (tipe === "pgk") {
        let checkedAll = document.querySelectorAll("#fsi-opsi-list .fsi-chk-key:checked");
        st.correctIndices = Array.from(checkedAll).map(function(cb) { return parseInt(cb.value, 10); });
    }
};

window.renderOpsiFormSoalInline = function() {
    let st = window._inlineQuizFormState;
    let tipe = (document.getElementById("fsi-tipe") || {}).value || "mc";
    let listEl = document.getElementById("fsi-opsi-list");
    let lblEl = document.getElementById("fsi-opsi-label");
    if (!listEl) return;

    if (lblEl) {
        lblEl.innerText = tipe === "pgk"
            ? "Opsi Jawaban (Centang semua jawaban benar)"
            : "Opsi Jawaban (Pilih 1 kunci jawaban benar)";
    }

    let html = "";
    st.options.forEach(function(val, i) {
        let huruf = String.fromCharCode(65 + i);
        let safeVal = String(val || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;");
        let ctrl = tipe === "pgk"
            ? '<input type="checkbox" class="fsi-chk-key" value="' + i + '" ' + (st.correctIndices.indexOf(i) !== -1 ? "checked" : "") + ' style="width:17px; height:17px; accent-color:#16a34a; cursor:pointer; flex-shrink:0;" title="Tandai Kunci Benar">'
            : '<input type="radio" name="fsi-radio-key" value="' + i + '" ' + (st.correctIndex === i ? "checked" : "") + ' style="width:17px; height:17px; accent-color:#16a34a; cursor:pointer; flex-shrink:0;" title="Pilih Kunci Benar">';

        html += '<div style="display:flex; align-items:center; gap:7px;">' +
            ctrl +
            '<span style="font-weight:800; color:#0b3954; width:18px; flex-shrink:0;">' + huruf + '.</span>' +
            '<input type="text" class="input-box fsi-opt-input" value="' + safeVal + '" placeholder="Isi opsi ' + huruf + '..." style="margin:0; padding:7px 9px; flex:1; font-size:12.5px;">' +
            (st.options.length > 2 ? '<button type="button" onclick="window.hapusOpsiFormSoalInline(' + i + ')" title="Hapus Opsi" style="background:#fee2e2; color:#dc2626; border:1px solid #fca5a5; border-radius:6px; width:28px; height:30px; cursor:pointer; font-weight:800; flex-shrink:0;">✕</button>' : '') +
        '</div>';
    });
    listEl.innerHTML = html;
};

window.onUbahTipeFormSoalInline = function() {
    window.bacaOpsiSementaraFormSoal();
    let tipe = (document.getElementById("fsi-tipe") || {}).value || "mc";
    let opsiWrap = document.getElementById("fsi-opsi-wrap");
    let kunciWrap = document.getElementById("fsi-kunci-teks-wrap");
    let kunciLbl = document.getElementById("fsi-kunci-teks-label");

    let isOpsi = (tipe === "mc" || tipe === "pgk");
    if (opsiWrap) opsiWrap.style.display = isOpsi ? "flex" : "none";
    if (kunciWrap) kunciWrap.style.display = isOpsi ? "none" : "block";
    if (kunciLbl) {
        kunciLbl.innerText = tipe === "essay"
            ? "Kunci / Poin Penilaian Essay"
            : "Kunci Jawaban Isian Singkat (Pisahkan alternatif dengan tanda | )";
    }
    if (isOpsi) {
        if (!window._inlineQuizFormState.options || window._inlineQuizFormState.options.length < 2) {
            window._inlineQuizFormState.options = ["", "", "", ""];
        }
        window.renderOpsiFormSoalInline();
    }
};

window.tambahOpsiFormSoalInline = function() {
    window.bacaOpsiSementaraFormSoal();
    if (window._inlineQuizFormState.options.length >= 8) return alert("Maksimal 8 opsi jawaban.");
    window._inlineQuizFormState.options.push("");
    window.renderOpsiFormSoalInline();
};

window.hapusOpsiFormSoalInline = function(optIdx) {
    window.bacaOpsiSementaraFormSoal();
    let st = window._inlineQuizFormState;
    if (st.options.length <= 2) return;
    st.options.splice(optIdx, 1);
    if (st.correctIndex >= st.options.length) st.correctIndex = 0;
    st.correctIndices = st.correctIndices.filter(function(idx) { return idx !== optIdx; }).map(function(idx) { return idx > optIdx ? idx - 1 : idx; });
    window.renderOpsiFormSoalInline();
};

window.bukaModalFormSoalInline = function(blockIdx, qIdx) {
    let blok = window.contentBlocksData && window.contentBlocksData[blockIdx];
    if (!blok) return;
    if (!Array.isArray(blok.questions)) blok.questions = [];

    window.pastikanModalFormSoalInlineAda();
    let isEditExisting = (typeof qIdx === "number" && qIdx >= 0 && blok.questions[qIdx]);
    let q = isEditExisting ? blok.questions[qIdx] : null;

    let st = window._inlineQuizFormState;
    st.blockIdx = blockIdx;
    st.qIdx = isEditExisting ? qIdx : -1;

    let tipeAwal = "mc";
    if (q) {
        if (q.type === "pgk") tipeAwal = "pgk";
        else if (q.type === "essay") tipeAwal = "essay";
        else if (q.type === "short_answer" || (!q.options && q.correctAnswers)) tipeAwal = "short_answer";
    }

    st.options = (q && Array.isArray(q.options) && q.options.length >= 2) ? q.options.slice() : ["", "", "", "", ""];
    st.correctIndex = (q && typeof q.correctIndex === "number") ? q.correctIndex : 0;
    st.correctIndices = (q && Array.isArray(q.correctIndices)) ? q.correctIndices.slice() : [0];

    document.getElementById("judul-form-soal-inline").innerText = isEditExisting
        ? ("✏️ Edit Soal Nomor " + (qIdx + 1))
        : "➕ Tambah Soal Kuis Baru";
    document.getElementById("fsi-tipe").value = tipeAwal;
    document.getElementById("fsi-question").value = q ? String(q.question || "").replace(/<br\s*\/?>/gi, "\n") : "";
    document.getElementById("fsi-kunci-teks").value = (q && Array.isArray(q.correctAnswers)) ? q.correctAnswers.join(" | ") : "";
    document.getElementById("fsi-explanation").value = q ? String(q.explanation || "").replace(/<br\s*\/?>/gi, "\n") : "";

    let opsiWrap = document.getElementById("fsi-opsi-wrap");
    let kunciWrap = document.getElementById("fsi-kunci-teks-wrap");
    let isOpsi = (tipeAwal === "mc" || tipeAwal === "pgk");
    if (opsiWrap) opsiWrap.style.display = isOpsi ? "flex" : "none";
    if (kunciWrap) kunciWrap.style.display = isOpsi ? "none" : "block";
    if (isOpsi) window.renderOpsiFormSoalInline();

    window.bukaModal("modal-form-soal-inline");
    setTimeout(function() {
        let qEl = document.getElementById("fsi-question");
        if (qEl) qEl.focus();
    }, 80);
};

window.simpanFormSoalInline = function() {
    window.bacaOpsiSementaraFormSoal();
    let st = window._inlineQuizFormState;
    let blok = window.contentBlocksData && window.contentBlocksData[st.blockIdx];
    if (!blok) return;
    if (!Array.isArray(blok.questions)) blok.questions = [];

    let tipe = (document.getElementById("fsi-tipe") || {}).value || "mc";
    let qText = ((document.getElementById("fsi-question") || {}).value || "").trim().replace(/\r?\n/g, "<br>");
    let expText = ((document.getElementById("fsi-explanation") || {}).value || "").trim().replace(/\r?\n/g, "<br>");

    if (!qText) return alert("⚠️ Teks pertanyaan wajib diisi!");

    let prevObj = (st.qIdx >= 0 && blok.questions[st.qIdx]) ? blok.questions[st.qIdx] : {};
    let newQ = {
        type: tipe,
        question: qText,
        options: [],
        correctIndex: 0,
        correctIndices: [],
        correctAnswers: [],
        explanation: expText,
        drawing: prevObj.drawing || "",
        isBahasOpen: Boolean(prevObj.isBahasOpen),
        alternatives: Array.isArray(prevObj.alternatives) ? prevObj.alternatives : []
    };

    if (tipe === "mc" || tipe === "pgk") {
        let opsiBersih = st.options.map(function(s) { return String(s || "").trim(); }).filter(function(s) { return s.length > 0; });
        if (opsiBersih.length < 2) return alert("⚠️ Isi minimal 2 opsi jawaban!");
        newQ.options = opsiBersih;

        if (tipe === "mc") {
            let idxKunci = Math.max(0, Math.min(opsiBersih.length - 1, st.correctIndex || 0));
            newQ.correctIndex = idxKunci;
        } else {
            let validIndices = st.correctIndices.filter(function(idx) { return idx >= 0 && idx < opsiBersih.length; });
            if (validIndices.length === 0) return alert("⚠️ Centang minimal 1 kunci jawaban benar untuk PGK!");
            newQ.correctIndices = Array.from(new Set(validIndices)).sort(function(a, b) { return a - b; });
        }
    } else {
        let rawKunci = ((document.getElementById("fsi-kunci-teks") || {}).value || "").trim();
        newQ.correctAnswers = rawKunci ? rawKunci.split("|").map(function(s) { return s.trim(); }).filter(Boolean) : [];
    }

    if (st.qIdx >= 0 && blok.questions[st.qIdx]) {
        blok.questions[st.qIdx] = newQ;
    } else {
        blok.questions.push(newQ);
    }

    window.tutupModal("modal-form-soal-inline");
    window.simpanDaftarSoalKuisInline(st.blockIdx);
};

// =========================================================================
// 6. EDIT SEMUA SOAL KUIS INLINE SEKALIGUS (FORMAT TEKS MASSAL)
// =========================================================================
window._editMassalQuizBlockIdx = -1;

window.konversiKuisInlineKeTeks = function(questions) {
    if (!Array.isArray(questions) || questions.length === 0) return "";
    return questions.map(function(q) {
        let lines = [];
        lines.push("Soal: " + String(q.question || "").replace(/<br\s*\/?>/gi, "\n"));
        let tipe = q.type || "mc";

        if (tipe === "short_answer" || (!q.options && q.correctAnswers)) {
            lines.push("Tipe: IS");
            lines.push("Kunci: " + (Array.isArray(q.correctAnswers) ? q.correctAnswers.join(" | ") : ""));
        } else if (tipe === "essay") {
            lines.push("Tipe: Essay");
            lines.push("Kunci: " + (Array.isArray(q.correctAnswers) ? q.correctAnswers.join(" | ") : ""));
        } else if (tipe === "pgk") {
            lines.push("Tipe: PGK");
            let idxs = Array.isArray(q.correctIndices) ? q.correctIndices : [];
            (q.options || []).forEach(function(opt, i) {
                let huruf = String.fromCharCode(65 + i);
                lines.push(huruf + ". " + String(opt || "") + (idxs.indexOf(i) !== -1 ? " (benar)" : " (salah)"));
            });
            if (idxs.length > 0) {
                lines.push("Kunci: " + idxs.map(function(i) { return String.fromCharCode(65 + i); }).join(", "));
            }
        } else {
            (q.options || []).forEach(function(opt, i) {
                let huruf = String.fromCharCode(65 + i);
                lines.push(huruf + ". " + String(opt || ""));
            });
            let kHuruf = String.fromCharCode(65 + (typeof q.correctIndex === "number" ? q.correctIndex : 0));
            lines.push("Kunci: " + kHuruf);
        }

        if (q.explanation) {
            lines.push("Pembahasan: " + String(q.explanation).replace(/<br\s*\/?>/gi, "\n"));
        }
        return lines.join("\n");
    }).join("\n\n---\n\n");
};

window.bukaModalEditMassalKuisInline = function(blockIdx) {
    let blok = window.contentBlocksData && window.contentBlocksData[blockIdx];
    if (!blok) return;
    window._editMassalQuizBlockIdx = blockIdx;

    let modal = document.getElementById("modal-edit-massal-kuis");
    if (!modal) {
        modal = document.createElement("div");
        modal.id = "modal-edit-massal-kuis";
        modal.className = "modal-overlay";
        modal.style.zIndex = "1000200";
        modal.onclick = function(e) {
            if (e.target === modal) window.tutupModal("modal-edit-massal-kuis");
        };
        modal.innerHTML =
            '<div class="modal-box" style="width:700px; max-width:95vw; max-height:90vh; display:flex; flex-direction:column; border-radius:14px; overflow:hidden;">' +
                '<div class="modal-header" style="background:linear-gradient(135deg,#b45309,#d97706); color:#ffffff; padding:13px 16px;">' +
                    '<div>' +
                        '<h3 style="margin:0; font-size:15.5px;">✏️ Edit Semua Soal Kuis (Format Teks)</h3>' +
                        '<div style="font-size:11px; color:#fef3c7; margin-top:2px;">Edit, hapus, atau tambah soal baru sekaligus — pisahkan antar soal dengan baris kosong atau ---</div>' +
                    '</div>' +
                    '<button type="button" class="close-btn" style="color:#ffffff;" onclick="window.tutupModal(\'modal-edit-massal-kuis\')">✕</button>' +
                '</div>' +
                '<div class="modal-body" style="padding:16px; background:#f8fafc; display:flex; flex-direction:column; gap:10px;">' +
                    '<textarea id="ta-edit-massal-kuis" class="input-box" rows="16" style="margin:0; padding:12px; font-family:monospace; font-size:12.5px; line-height:1.5; resize:vertical;" placeholder="Soal: ...\nA. ...\nB. ...\nKunci: A\nPembahasan: ..."></textarea>' +
                    '<div style="display:flex; justify-content:flex-end; gap:8px;">' +
                        '<button type="button" class="btn-action" style="background:#64748b; width:auto; padding:9px 16px; font-size:12.5px;" onclick="window.tutupModal(\'modal-edit-massal-kuis\')">Batal</button>' +
                        '<button type="button" class="btn-action" style="background:#16a34a; width:auto; padding:9px 22px; font-size:12.5px; font-weight:800;" onclick="window.simpanEditMassalKuisInline()">💾 Simpan Semua Perubahan</button>' +
                    '</div>' +
                '</div>' +
            '</div>';
        document.body.appendChild(modal);
    }

    document.getElementById("ta-edit-massal-kuis").value = window.konversiKuisInlineKeTeks(blok.questions || []);
    window.bukaModal("modal-edit-massal-kuis");
};

window.simpanEditMassalKuisInline = function() {
    let blockIdx = window._editMassalQuizBlockIdx;
    let blok = window.contentBlocksData && window.contentBlocksData[blockIdx];
    if (!blok) return;

    let raw = (document.getElementById("ta-edit-massal-kuis").value || "").trim();
    if (!raw) {
        if (!confirm("Kotak teks kosong. Kosongkan semua soal di kuis ini?")) return;
        blok.questions = [];
        window.tutupModal("modal-edit-massal-kuis");
        window.simpanDaftarSoalKuisInline(blockIdx);
        return;
    }

    let oldQuestions = Array.isArray(blok.questions) ? blok.questions : [];
    let blocks = raw.split(/\n\s*\n|\n---\n/);
    let parsedQuestions = [];
    let reBenarAkhir = /[\(\[]\s*benar\s*[\)\]][\.\;\,\s]*(?![\s\S])/i;
    let reSalahAkhir = /[\(\[]\s*salah\s*[\)\]][\.\;\,\s]*(?![\s\S])/i;

    blocks.forEach(function(b, bIdx) {
        let lines = b.trim().split("\n").map(function(l) { return l.trim(); }).filter(function(l) { return l.length > 0 && l !== "---"; });
        if (lines.length === 0) return;

        let prevQ = oldQuestions[bIdx] || {};
        let qObj = {
            type: "mc",
            question: "",
            options: [],
            correctIndex: 0,
            correctIndices: [],
            correctAnswers: [],
            explanation: "",
            drawing: prevQ.drawing || "",
            isBahasOpen: Boolean(prevQ.isBahasOpen),
            alternatives: Array.isArray(prevQ.alternatives) ? prevQ.alternatives : []
        };
        let isParsingOptions = false;
        let isParsingExp = false;

        lines.forEach(function(line) {
            let low = line.toLowerCase();
            if (low.indexOf("soal:") === 0) {
                isParsingOptions = false;
                isParsingExp = false;
                qObj.question = line.substring(5).trim();
            } else if (low.indexOf("tipe:") === 0) {
                let t = low.substring(5).trim();
                if (t === "is" || t === "isian singkat" || t === "isian") qObj.type = "short_answer";
                else if (t === "essay" || t === "esai" || t === "uraian") qObj.type = "essay";
                else if (t === "pgk" || t.indexOf("kompleks") !== -1) qObj.type = "pgk";
            } else if (low.indexOf("kunci:") === 0) {
                isParsingOptions = false;
                isParsingExp = false;
                let k = line.substring(6).trim();
                if (qObj.type === "short_answer" || qObj.type === "essay" || qObj.options.length === 0) {
                    if (qObj.type === "mc") qObj.type = "short_answer";
                    qObj.correctAnswers = k.split("|").map(function(s) { return s.trim(); }).filter(Boolean);
                } else {
                    let normHuruf = (typeof window.normalisasiKunciPGK === "function")
                        ? window.normalisasiKunciPGK(k, qObj.options)
                        : k.toUpperCase().replace(/[^A-H]/g, "").split("");
                    if (qObj.type === "pgk" || normHuruf.length > 1) {
                        qObj.type = "pgk";
                        if (normHuruf.length > 0) {
                            qObj.correctIndices = normHuruf.map(function(ch) { return ch.charCodeAt(0) - 65; }).filter(function(idx) { return idx >= 0 && idx < 10; });
                        }
                    } else if (normHuruf.length === 1) {
                        let code = normHuruf[0].charCodeAt(0) - 65;
                        if (code >= 0 && code < 10) qObj.correctIndex = code;
                    }
                }
            } else if (low.indexOf("pembahasan:") === 0) {
                isParsingOptions = false;
                isParsingExp = true;
                qObj.explanation = line.substring(11).trim();
            } else if (/^[a-hA-H][\.\)]/.test(line)) {
                isParsingOptions = true;
                isParsingExp = false;
                let optLabel = line.charAt(0).toUpperCase();
                let optText = line.substring(2).trim();
                let optIdx = optLabel.charCodeAt(0) - 65;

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
                if (isParsingExp) {
                    qObj.explanation += (qObj.explanation ? "<br>" : "") + line;
                } else if (isParsingOptions && qObj.options.length > 0) {
                    let lastIdx = qObj.options.length - 1;
                    let gabungan = qObj.options[lastIdx] + " " + line;
                    if (reBenarAkhir.test(gabungan)) {
                        qObj.type = "pgk";
                        gabungan = gabungan.replace(reBenarAkhir, "").trim();
                        qObj.correctIndices.push(lastIdx);
                    } else if (reSalahAkhir.test(gabungan)) {
                        qObj.type = "pgk";
                        gabungan = gabungan.replace(reSalahAkhir, "").trim();
                    }
                    qObj.options[lastIdx] = gabungan;
                } else if (qObj.question && qObj.options.length === 0) {
                    qObj.question += "<br>" + line;
                }
            }
        });

        if (qObj.type === "pgk") {
            qObj.correctIndices = Array.from(new Set(qObj.correctIndices)).sort(function(a, b) { return a - b; });
        }
        if (qObj.question) parsedQuestions.push(qObj);
    });

    if (parsedQuestions.length === 0) {
        return alert("⚠️ Format soal tidak dikenali. Pastikan setiap soal diawali kata 'Soal:'.");
    }

    blok.questions = parsedQuestions;
    window.tutupModal("modal-edit-massal-kuis");
    window.simpanDaftarSoalKuisInline(blockIdx);
};

// =========================================================================
// 7. AUTO-SYNC SOAL CONTENT BLOCK (4.1, 4.2, dst.) -> BANK & RUANG LATIHAN
//    (Menulis per-key ke Firebase agar 100% aman & tidak menimpa data lama)
// =========================================================================
window.konversiKelasHalamanKeBankLatihan = function(kelasRaw) {
    let up = String(kelasRaw || "").toUpperCase();
    let bank = window.adminBankLatihanData || {};
    let existingKelas = Object.values(bank).map(function(it) { return it && it.kelas; }).filter(Boolean);

    let cariFormatAda = function(re) {
        return existingKelas.find(function(k) { return re.test(k); }) || null;
    };

    if (/\b(?:XII|12)\b/.test(up)) return cariFormatAda(/\b(?:XII|12)\b/i) || "Kelas 12";
    if (/\b(?:XI|11)\b/.test(up)) return cariFormatAda(/\b(?:XI|11)\b/i) || "Kelas 11";
    if (/\b(?:X|10)\b/.test(up)) return cariFormatAda(/\b(?:X|10)\b/i) || "Kelas 10";
    return "Umum";
};

window.konversiSoalInlineKeFormatBankLatihan = function(qList) {
    let hasil = [];
    (qList || []).forEach(function(q) {
        if (!q || !String(q.question || q.soal || "").trim()) return;
        let teksQ = String(q.question || q.soal || "").trim();
        let rawT = String(q.type || q.tipe || "mc").trim().toLowerCase();

        let typeBank = "PG";
        if (rawT === "short_answer" || rawT === "is" || rawT === "isian" || rawT === "isian singkat") typeBank = "IS";
        else if (rawT === "essay" || rawT === "esai" || rawT === "uraian") typeBank = "Essay";
        else if (rawT === "pgk" || rawT.indexOf("kompleks") !== -1) typeBank = "PGK";

        let rawOpts = Array.isArray(q.options) ? q.options : [];
        let optsBank = [];
        if (typeBank === "PG" || typeBank === "PGK") {
            optsBank = rawOpts.map(function(o, idx) {
                if (typeof o === "object" && o !== null) {
                    return {
                        label: String(o.label || String.fromCharCode(65 + idx)).toUpperCase().trim(),
                        text: String(o.text !== undefined ? o.text : "")
                    };
                }
                return {
                    label: String.fromCharCode(65 + idx),
                    text: String(o || "").replace(/^[A-Ha-h][\.\)]\s*/, "")
                };
            });
            if (optsBank.length === 0) typeBank = "IS";
        }

        let correctBank = [];
        if (typeBank === "IS" || typeBank === "Essay") {
            let srcC = (Array.isArray(q.correctAnswers) && q.correctAnswers.length > 0)
                ? q.correctAnswers
                : (Array.isArray(q.correct) ? q.correct : (q.correct ? [q.correct] : []));
            correctBank = srcC.map(function(s) { return String(s || "").trim(); }).filter(Boolean);
        } else if (typeBank === "PGK") {
            if (Array.isArray(q.correctIndices) && q.correctIndices.length > 0) {
                correctBank = q.correctIndices.map(function(i) { return String.fromCharCode(65 + Number(i)); });
            } else if (q.correct) {
                correctBank = (typeof window.normalisasiKunciPGK === "function")
                    ? window.normalisasiKunciPGK(q.correct, optsBank)
                    : (Array.isArray(q.correct) ? q.correct : [q.correct]);
            }
            correctBank = Array.from(new Set(correctBank)).sort();
        } else {
            if (typeof q.correctIndex === "number" && !isNaN(q.correctIndex)) {
                correctBank = [String.fromCharCode(65 + q.correctIndex)];
            } else if (Array.isArray(q.correct) && q.correct.length > 0) {
                correctBank = [String(q.correct[0]).toUpperCase().trim().charAt(0) || "A"];
            } else {
                correctBank = ["A"];
            }
        }

        let exp = String(q.explanation || q.pembahasan || "").trim();
        if (exp === "Ketik pembahasan lengkap di sini...") exp = "";

        hasil.push({
            type: typeBank,
            question: teksQ,
            options: optsBank,
            correct: correctBank,
            explanation: exp
        });
    });
    return hasil;
};

window.sinkronSemuaKuisHalamanKeBankLatihan = function(showToast) {
    if (sessionStorage.getItem("statusLogin") !== "admin") return;
    if (typeof window.ckDeteksiStrukturHalamanAktif !== "function") return;

    let info = window.ckDeteksiStrukturHalamanAktif();
    if (!info || (info.tipe !== "bab" && info.tipe !== "subbab")) {
        if (showToast && typeof window.ckToast === "function") {
            window.ckToast("⚠️ Sinkronisasi latihan hanya aktif di halaman Bab / Sub Bab Kelas X–XII.", true);
        }
        return;
    }

    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").trim().toLowerCase();
    let slug = window.ckSanitasiKey(info.slug || window.babAktif || "halaman");
    let kelasBank = window.konversiKelasHalamanKeBankLatihan(info.kelas);
    let mapelBank = (window.DOC_ADMIN_STATE && window.DOC_ADMIN_STATE.umum && window.DOC_ADMIN_STATE.umum.mapel)
        ? String(window.DOC_ADMIN_STATE.umum.mapel).trim()
        : "Biologi";
    let babBank = (info.tipe === "subbab" && info.babTitle) ? info.babTitle : info.title;
    let tpList = (typeof window.ckAmbilDaftarTPHalamanAktif === "function") ? window.ckAmbilDaftarTPHalamanAktif() : [];

    // Kelompokkan seluruh blok kuis pada halaman aktif berdasarkan (tpKode + tpLevel)
    let groups = {};
    (window.contentBlocksData || []).forEach(function(blok) {
        if (!blok || blok.type !== "quiz") return;
        let kode = String(blok.tpKode || "").trim();
        if (!kode) return;

        let lvl = String(blok.tpLevel || "C1").toUpperCase().trim();
        if (!["C1", "C2", "HOTS"].includes(lvl)) lvl = "C1";

        let soalBank = window.konversiSoalInlineKeFormatBankLatihan(blok.questions || []);
        if (soalBank.length === 0) return;

        let tpObj = tpList.find(function(it) { return it.kode === kode; });
        let tpTeks = (tpObj && tpObj.teks) ? tpObj.teks : String(blok.tpText || "").trim();
        let topikLabel = (typeof window.ckRingkasTopikDariTP === "function")
            ? (window.ckRingkasTopikDariTP(tpTeks) || kode)
            : (tpTeks || kode);

        let safeKode = window.ckSanitasiKey(kode);
        let syncKey = "cb_" + slug + "_" + safeKode + "_" + lvl.toLowerCase();

        if (!groups[syncKey]) {
            groups[syncKey] = {
                kelas: kelasBank,
                mapel: mapelBank,
                bab: babBank,
                topik: topikLabel,
                tpKode: kode,
                kesulitan: lvl,
                fromContentBlock: true,
                sourceSlug: info.slug || window.babAktif || "",
                updatedAt: Date.now(),
                soal: []
            };
        }
        groups[syncKey].soal = groups[syncKey].soal.concat(soalBank);
    });

    if (!window.adminBankLatihanData) window.adminBankLatihanData = {};
    let prefixHalaman = "cb_" + slug + "_";
    let keysAktif = Object.keys(groups);
    let keysHapus = [];

    // Bersihkan key cb_<slug>_* yang sudah kosong / diganti kode TP atau levelnya
    Object.keys(window.adminBankLatihanData).forEach(function(k) {
        if (k.indexOf(prefixHalaman) === 0 && keysAktif.indexOf(k) === -1) {
            delete window.adminBankLatihanData[k];
            keysHapus.push(k);
        }
    });

    keysAktif.forEach(function(k) {
        window.adminBankLatihanData[k] = groups[k];
    });

    // Perbarui cache lokal jika sudah terisi sebelumnya
    try {
        let cacheKey = "cache_bank_latihan_" + guru;
        if (window.bankLatihanLoaded || localStorage.getItem(cacheKey)) {
            localStorage.setItem(cacheKey, JSON.stringify(window.adminBankLatihanData));
        }
    } catch (e) {}

    // Tulis per-key ke Firebase (tidak menimpa entri Bank Latihan lain)
    if (typeof window.tulisDataRestFirebase === "function") {
        let baseLat = "data_guru/" + guru + "/admin_bank_latihan/";
        keysHapus.forEach(function(k) {
            window.tulisDataRestFirebase(baseLat + k, null, "PUT");
        });
        keysAktif.forEach(function(k) {
            window.tulisDataRestFirebase(baseLat + k, groups[k], "PUT");
        });
    }

    if (typeof window.hapusCachePathDB === "function") {
        window.hapusCachePathDB("data_guru/" + guru + "/admin_bank_latihan");
    }

    if (typeof window.renderManajerSoal === "function" && document.getElementById("modal-manajer-soal") && document.getElementById("modal-manajer-soal").style.display === "flex") {
        window.renderManajerSoal();
    }
    if (typeof window.renderDropdownLatihan === "function" && document.getElementById("modal-enter-latihan") && document.getElementById("modal-enter-latihan").style.display === "flex") {
        window.renderDropdownLatihan();
    }
    if (typeof window.a4JadwalkanRefresh === "function") {
        window.a4JadwalkanRefresh(80);
    }

    if (showToast && typeof window.ckToast === "function") {
        let totalSoalSync = keysAktif.reduce(function(sum, k) { return sum + groups[k].soal.length; }, 0);
        if (keysAktif.length > 0) {
            window.ckToast("🔗 " + totalSoalSync + " soal tersinkron ke Bank Latihan & Ruang Latihan!");
        } else {
            window.ckToast("⚠️ Pilih Kode TP (mis. 4.1) & isi minimal 1 soal dulu untuk sinkronisasi.", true);
        }
    }
};

window.sinkronKuisBlokKeBankLatihan = function(blockIdx, showToast) {
    clearTimeout(window._syncKuisLatihanTimer);
    if (showToast) {
        window.sinkronSemuaKuisHalamanKeBankLatihan(true);
    } else {
        window._syncKuisLatihanTimer = setTimeout(function() {
            window.sinkronSemuaKuisHalamanKeBankLatihan(false);
        }, 450);
    }
};

// Pasang hook satu pintu ke simpanKeDB & simpanDaftarSoalKuisInline agar SEMUA cara edit soal
// (Ekstrak, Form Tambah/Edit, Edit Massal, Inline, Kuis Adaptif, maupun Hapus Blok) otomatis tersinkron
(function pasangHookAutoSyncKuisLatihan() {
    function hookSekarang() {
        if (typeof window.simpanDaftarSoalKuisInline === "function" && !window.simpanDaftarSoalKuisInline._syncLatHooked) {
            let origSaveQ = window.simpanDaftarSoalKuisInline;
            window.simpanDaftarSoalKuisInline = function(blockIdx) {
                let res = origSaveQ.apply(this, arguments);
                window.sinkronKuisBlokKeBankLatihan(blockIdx, false);
                return res;
            };
            window.simpanDaftarSoalKuisInline._syncLatHooked = true;
        }

        if (typeof window.simpanKeDB === "function" && !window.simpanKeDB._syncLatHooked) {
            let origSimpanDB = window.simpanKeDB;
            window.simpanKeDB = function() {
                let res = origSimpanDB.apply(this, arguments);
                let adaBlokKuis = Array.isArray(window.contentBlocksData) && window.contentBlocksData.some(function(b) {
                    return b && b.type === "quiz";
                });
                let adaKeyLama = false;
                let guruSlug = window.ckSanitasiKey ? window.ckSanitasiKey(window.babAktif || "") : "";
                if (guruSlug && window.adminBankLatihanData) {
                    adaKeyLama = Object.keys(window.adminBankLatihanData).some(function(k) {
                        return k.indexOf("cb_" + guruSlug + "_") === 0;
                    });
                }
                if (adaBlokKuis || adaKeyLama) {
                    window.sinkronKuisBlokKeBankLatihan(-1, false);
                }
                return res;
            };
            window.simpanKeDB._syncLatHooked = true;
        }
    }

    document.addEventListener("DOMContentLoaded", function() {
        hookSekarang();
        setTimeout(hookSekarang, 800);
    });
})();