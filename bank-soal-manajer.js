/* =========================================================================
   MODUL MANAJER BANK UJIAN, MANAJER BANK LATIHAN (C1/C2/HOTS), KISI-KISI,
   KONTROL UJIAN, LIVE MONITOR, TARIK SOAL, & SMART PARSER DOKUMEN (PDF/DOCX)
   ========================================================================= */

// Bersihkan elemen modal duplikat lama jika masih ada di DOM
document.querySelectorAll('#modal-kontrol-ujian, #modal-live-monitor, #modal-admin-bank-ujian').forEach(function(el) {
    el.remove();
});

window.tempSoalUjianParsed = [];
window.tempBobotUjian = {};
window.selectedBankUjianName = "";
window.adminBankUjianData = window.adminBankUjianData || {};
window.adminBankLatihanData = window.adminBankLatihanData || {};
window.adminUjianAktifData = window.adminUjianAktifData || {};
window.adminLiveMonitorData = window.adminLiveMonitorData || {};
window.modeSimpanBankLatihan = 'new';
window.kunciEditBankLatihan = null;

// =========================================================================
// 1. UI MODAL KISI-KISI & LAZY LOADER MESIN PENALARAN
// =========================================================================
window.bukaModalKisiKisi = function() {
    let pref = JSON.parse(localStorage.getItem('pref_kisi_kisi') || "{}");
    if (pref.jenisUjian) document.getElementById('kisi-jenis-ujian').value = pref.jenisUjian;
    if (pref.tapel) document.getElementById('kisi-tahun-pelajaran').value = pref.tapel;
    if (pref.mapel) document.getElementById('kisi-mapel').value = pref.mapel;
    if (pref.kelasFase) document.getElementById('kisi-kelas-fase').value = pref.kelasFase;
    if (pref.cp) document.getElementById('kisi-cp').value = pref.cp;
    window.bukaModal('modal-kisi-kisi');
};

window.simpanPreferensiKisiKisi = function() {
    let pref = {
        jenisUjian: document.getElementById('kisi-jenis-ujian').value,
        tapel: document.getElementById('kisi-tahun-pelajaran').value,
        mapel: document.getElementById('kisi-mapel').value,
        kelasFase: document.getElementById('kisi-kelas-fase').value,
        cp: document.getElementById('kisi-cp').value
    };
    localStorage.setItem('pref_kisi_kisi', JSON.stringify(pref));
};

window.mulaiGenerateKisiKisi = function() {
    let jenisUjian = document.getElementById('kisi-jenis-ujian').value || "SUMATIF AKHIR SEMESTER (SAS)";
    let tapel = document.getElementById('kisi-tahun-pelajaran').value || "2026/2027";
    let mapel = document.getElementById('kisi-mapel').value || "Biologi";
    let kelasFase = document.getElementById('kisi-kelas-fase').value || "XI (Sebelas) / Fase F";
    let cp = document.getElementById('kisi-cp').value.trim() || "-";

    if (!window.tempSoalUjianParsed || window.tempSoalUjianParsed.length === 0) {
        return alert("⚠️ Belum ada soal yang ditarik/diketik!");
    }

    let btn = document.getElementById('btn-generate-kisi');
    let oldBtnText = btn.innerHTML;
    btn.innerHTML = "⏳ Memuat Mesin Cerdas...";
    btn.disabled = true;

    if (typeof window.eksekusiGenerateKisiKisi === "function") {
        window.eksekusiGenerateKisiKisi(jenisUjian, tapel, mapel, kelasFase, cp);
        btn.innerHTML = oldBtnText;
        btn.disabled = false;
    } else {
        let script = document.createElement('script');
        script.src = './kisi-kisi-engine.js';
        script.onload = function() {
            window.eksekusiGenerateKisiKisi(jenisUjian, tapel, mapel, kelasFase, cp);
            btn.innerHTML = oldBtnText;
            btn.disabled = false;
        };
        script.onerror = function() {
            alert("❌ Gagal memuat mesin kisi-kisi. Pastikan file kisi-kisi-engine.js tersedia.");
            btn.innerHTML = oldBtnText;
            btn.disabled = false;
        };
        document.body.appendChild(script);
    }
};

// =========================================================================
// 2. RUANG MANAJER UJIAN TERPADU & KALKULATOR BOBOT OTOMATIS
// =========================================================================
window.bukaTabManajerUjian = function(tabId, btnElement) {
    document.querySelectorAll('.ujian-tab-content').forEach(function(el) {
        el.style.display = 'none';
    });

    let targetEl = document.getElementById(tabId);
    if (targetEl) {
        targetEl.style.display = 'flex';
    }

    document.querySelectorAll('.tab-ujian-btn').forEach(function(btn) {
        btn.style.background = '#ffffff';
        btn.style.color = '#333';
        btn.style.border = '1px solid #ccc';
        btn.style.boxShadow = 'none';
    });

    let activeBtn = btnElement || document.querySelector('[onclick*="' + tabId + '"]');
    if (activeBtn) {
        activeBtn.style.background = '#0b3954';
        activeBtn.style.color = 'white';
        activeBtn.style.border = 'none';
    }

    if (tabId === 'tab-ujian-bank') {
        window.renderDropdownBankUjianTersimpan();
    } else if (tabId === 'tab-ujian-kontrol') {
        window.renderKontrolUjian();
    } else if (tabId === 'tab-ujian-monitor') {
        window.muatDropdownLiveMonitor();
        window.renderIsiLiveMonitor();
    }
    window.updateHeaderInfoManajerUjian();
};

window.updateHeaderInfoManajerUjian = function() {
    let totalBank = Object.keys(window.adminBankUjianData || {}).length;
    let totalAktif = Object.keys(window.adminUjianAktifData || {}).length;
    let elBank = document.getElementById('info-total-bank-ujian');
    let elAktif = document.getElementById('info-total-ujian-aktif');
    if (elBank) elBank.innerText = totalBank;
    if (elAktif) elAktif.innerText = totalAktif;
};

// Normalisasi Satu Butir Soal Lama/Baru agar Selalu Kompatibel dengan Editor & CBT
window.normalisasiSatuButirSoalBank = function(q, idx) {
    if (!q || typeof q !== 'object') return null;
    let teksSoal = q.question || q.soal || q.pertanyaan || q.text || "";
    if (!String(teksSoal).trim()) return null;

    let rawOpts = q.options || q.opsi || q.pilihan || [];
    let optsArr = [];
    if (Array.isArray(rawOpts)) {
        rawOpts.forEach(function(o, oIdx) {
            if (typeof o === 'object' && o !== null) {
                optsArr.push({
                    label: String(o.label || String.fromCharCode(65 + oIdx)).toUpperCase().trim(),
                    text: o.text !== undefined ? String(o.text) : String(o.isi || o.value || "")
                });
            } else {
                let strO = String(o || "").trim().replace(/^[A-Ea-e][\.\)]\s*/, "");
                optsArr.push({ label: String.fromCharCode(65 + oIdx), text: strO });
            }
        });
    } else if (typeof rawOpts === 'object' && rawOpts !== null) {
        Object.keys(rawOpts).sort().forEach(function(k, oIdx) {
            let item = rawOpts[k];
            if (typeof item === 'object' && item !== null) {
                optsArr.push({
                    label: String(item.label || (/^[A-Ea-e]$/.test(k) ? k : String.fromCharCode(65 + oIdx))).toUpperCase().trim(),
                    text: item.text !== undefined ? String(item.text) : String(item.isi || "")
                });
            } else {
                let lbl = /^[A-Ea-e]$/i.test(k) ? k.toUpperCase() : String.fromCharCode(65 + oIdx);
                optsArr.push({ label: lbl, text: String(item || "").trim() });
            }
        });
    }

    let rawType = String(q.type || q.tipe || "").trim().toUpperCase();
    let finalType = "PG";
    if (rawType === "IS" || rawType === "ISIAN" || rawType === "ISIAN SINGKAT" || rawType === "SHORT_ANSWER") {
        finalType = "IS";
    } else if (rawType === "ESSAY" || rawType === "ESAI" || rawType === "URAIAN") {
        finalType = "Essay";
    } else if (rawType === "PGK" || rawType.indexOf("KOMPLEKS") !== -1) {
        finalType = "PGK";
    } else if (optsArr.length === 0) {
        finalType = "IS";
    }

    let rawCorrect = q.correct !== undefined ? q.correct : (q.correctAnswers !== undefined ? q.correctAnswers : (q.kunci !== undefined ? q.kunci : q.jawaban));
    let correctArr = [];
    if (Array.isArray(rawCorrect)) {
        correctArr = rawCorrect.map(function(c) { return String(c).trim(); }).filter(Boolean);
    } else if (rawCorrect !== undefined && rawCorrect !== null && String(rawCorrect).trim() !== "") {
        if (finalType === "IS") {
            correctArr = String(rawCorrect).split("|").map(function(s) { return s.trim(); }).filter(Boolean);
        } else if (finalType === "PGK") {
            correctArr = String(rawCorrect).split(/[,|;\s]+/).map(function(s) { return s.trim().toUpperCase(); }).filter(Boolean);
        } else {
            correctArr = [String(rawCorrect).trim()];
        }
    } else if (Array.isArray(q.correctIndices) && q.correctIndices.length > 0) {
        finalType = "PGK";
        correctArr = q.correctIndices.map(function(i) { return String.fromCharCode(65 + Number(i)); });
    } else if (typeof q.correctIndex === "number" && !isNaN(q.correctIndex)) {
        correctArr = [String.fromCharCode(65 + q.correctIndex)];
    }

    if (finalType === "PG" && correctArr.length > 0) {
        let k0 = String(correctArr[0]).trim();
        if (/^\d+$/.test(k0)) {
            let numK = parseInt(k0, 10);
            if (numK >= 0 && numK < 10) k0 = String.fromCharCode(65 + numK);
        }
        correctArr = [k0.toUpperCase().replace(/[^A-E]/g, "").charAt(0) || k0.toUpperCase()];
    }

    return {
        type: finalType,
        question: String(teksSoal),
        options: optsArr,
        correct: correctArr.length > 0 ? correctArr : (finalType === "PG" ? ["A"] : []),
        explanation: String(q.explanation || q.pembahasan || ""),
        originalIndex: typeof q.originalIndex === "number" ? q.originalIndex : idx
    };
};

// Normalisasi Seluruh Paket Bank Ujian (Mengatasi Object Firebase & Format Data Lama)
window.normalisasiDataBankUjian = function(rawBank) {
    if (!rawBank || typeof rawBank !== "object") return {};
    let normalized = {};

    Object.keys(rawBank).forEach(function(namaPaket) {
        let pkt = rawBank[namaPaket];
        if (!pkt) return;

        let rawSoalList = [];
        if (Array.isArray(pkt)) {
            rawSoalList = pkt;
        } else if (typeof pkt === "object") {
            let sumberSoal = pkt.soal || pkt.questions || pkt.daftarSoal || pkt.items;
            if (Array.isArray(sumberSoal)) {
                rawSoalList = sumberSoal;
            } else if (sumberSoal && typeof sumberSoal === "object") {
                rawSoalList = Object.keys(sumberSoal).sort(function(a, b) { return Number(a) - Number(b); }).map(function(k) { return sumberSoal[k]; });
            } else {
                // Jika objek paket langsung berisi daftar soal berindeks angka {"0": {...}, "1": {...}}
                let numKeys = Object.keys(pkt).filter(function(k) { return /^\d+$/.test(k) && typeof pkt[k] === "object"; });
                if (numKeys.length > 0) {
                    rawSoalList = numKeys.sort(function(a, b) { return Number(a) - Number(b); }).map(function(k) { return pkt[k]; });
                }
            }
        }

        let cleanSoal = [];
        rawSoalList.forEach(function(item, idx) {
            let nQ = window.normalisasiSatuButirSoalBank(item, idx);
            if (nQ) cleanSoal.push(nQ);
        });

        let jml = cleanSoal.length || 1;
        let rata = 100 / jml;
        let rawBobot = (!Array.isArray(pkt) && pkt.bobot && typeof pkt.bobot === "object") ? pkt.bobot : {};

        normalized[namaPaket] = {
            soal: cleanSoal,
            bobot: {
                PG: Number(rawBobot.PG) > 0 ? Number(rawBobot.PG) : rata,
                PGK: Number(rawBobot.PGK) > 0 ? Number(rawBobot.PGK) : rata,
                IS: Number(rawBobot.IS) > 0 ? Number(rawBobot.IS) : rata,
                Essay: Number(rawBobot.Essay) > 0 ? Number(rawBobot.Essay) : rata
            },
            tanggalDibuat: (pkt && pkt.tanggalDibuat) ? pkt.tanggalDibuat : new Date().toISOString()
        };
    });

    return normalized;
};

window.konversiSoalKeTeksMentah = function(soalArr) {
    let list = Array.isArray(soalArr) ? soalArr : (soalArr && typeof soalArr === "object" ? Object.values(soalArr) : []);
    if (list.length === 0) return "";

    return list.map(function(rawQ, qIdx) {
        let q = window.normalisasiSatuButirSoalBank(rawQ, qIdx) || rawQ;
        if (!q || !q.question) return "";
        let lines = [];
        lines.push("Soal: " + String(q.question || "").replace(/<br\s*\/?>/gi, "\n"));
        if (q.type === 'IS') {
            lines.push("Tipe: IS");
            lines.push("Kunci: " + (Array.isArray(q.correct) ? q.correct.join(" | ") : String(q.correct || "")));
        } else if (q.type === 'Essay') {
            lines.push("Tipe: Essay");
            lines.push("Kunci: " + (Array.isArray(q.correct) ? q.correct.join(" ") : String(q.correct || "")));
        } else if (q.type === 'PGK') {
            let normKunci = (typeof window.normalisasiKunciPGK === "function")
                ? window.normalisasiKunciPGK(q.correct || [], q.options || [])
                : (Array.isArray(q.correct) ? q.correct : []);
            (q.options || []).forEach(function(opt, idx) {
                let lbl = (opt && opt.label) ? String(opt.label).toUpperCase() : String.fromCharCode(65 + idx);
                let txt = (opt && opt.text !== undefined) ? opt.text : String(opt || "");
                let isBenar = normKunci.includes(lbl);
                lines.push(lbl + ". " + txt + (isBenar ? " (benar)" : " (salah)"));
            });
            if (normKunci.length > 0) {
                lines.push("Kunci: " + normKunci.join(", "));
            }
        } else {
            (q.options || []).forEach(function(opt, idx) {
                let lbl = (opt && opt.label) ? opt.label : String.fromCharCode(65 + idx);
                let txt = (opt && opt.text !== undefined) ? opt.text : String(opt || "");
                lines.push(lbl + ". " + txt);
            });
            let kPG = (Array.isArray(q.correct) && q.correct[0]) ? q.correct[0] : (q.correct || "A");
            lines.push("Kunci: " + kPG);
        }
        if (q.explanation) {
            lines.push("Pembahasan: " + q.explanation);
        }
        return lines.join("\n");
    }).filter(Boolean).join("\n\n");
};

window.renderDropdownBankUjianTersimpan = function() {
    let sel = document.getElementById('select-bank-ujian-tersimpan');
    if (!sel) return;

    window.adminBankUjianData = window.normalisasiDataBankUjian(window.adminBankUjianData || {});
    let bank = window.adminBankUjianData;
    let keys = Object.keys(bank).sort();
    let html = '<option value="">-- Buat Paket Baru / Pilih Bank Ujian Tersimpan --</option>';

    keys.forEach(function(nama) {
        let pkt = bank[nama];
        let soalArr = (pkt && Array.isArray(pkt.soal)) ? pkt.soal : [];
        let c = { PG: 0, PGK: 0, IS: 0, Essay: 0 };
        soalArr.forEach(function(q) { if (q && c[q.type] !== undefined) c[q.type]++; });

        let rincian = c.PG + ' PG' + (c.PGK > 0 ? ', ' + c.PGK + ' PGK' : '') + ', ' + c.IS + ' IS, dan ' + c.Essay + ' Essay';
        let selected = (nama === window.selectedBankUjianName) ? 'selected' : '';
        html += '<option value="' + nama.replace(/"/g, '&quot;') + '" ' + selected + '>' + nama + ' — ' + soalArr.length + ' Soal (' + rincian + ')</option>';
    });

    sel.innerHTML = html;
    window.updateHeaderInfoManajerUjian();
};

window.pilihBankUjianTersimpan = function(namaPaket) {
    window.selectedBankUjianName = namaPaket || "";
    let inputNama = document.getElementById('admin-bu-nama');
    let inputText = document.getElementById('admin-bu-text');
    let inPG = document.getElementById('bobot-pg');
    let inPGK = document.getElementById('bobot-pgk');
    let inIS = document.getElementById('bobot-is');
    let inES = document.getElementById('bobot-es');

    window.adminBankUjianData = window.normalisasiDataBankUjian(window.adminBankUjianData || {});

    if (!namaPaket || !window.adminBankUjianData[namaPaket]) {
        if (inputNama) inputNama.value = "";
        if (inputText) inputText.value = "";
        if (inPG) inPG.value = "";
        if (inPGK) inPGK.value = "";
        if (inIS) inIS.value = "";
        if (inES) inES.value = "";
        window.analisisSoalOtomatis();
        return;
    }

    let pkt = window.adminBankUjianData[namaPaket];
    if (inputNama) inputNama.value = namaPaket;
    if (inputText) inputText.value = window.konversiSoalKeTeksMentah(pkt.soal || []);

    if (pkt.bobot) {
        if (inPG) inPG.value = pkt.bobot.PG ? Number(Number(pkt.bobot.PG).toFixed(2)) : "";
        if (inPGK) inPGK.value = pkt.bobot.PGK ? Number(Number(pkt.bobot.PGK).toFixed(2)) : "";
        if (inIS) inIS.value = pkt.bobot.IS ? Number(Number(pkt.bobot.IS).toFixed(2)) : "";
        if (inES) inES.value = pkt.bobot.Essay ? Number(Number(pkt.bobot.Essay).toFixed(2)) : "";
    }

    window.analisisSoalOtomatis();
};

window.analisisSoalOtomatis = function() {
    let rawTextEl = document.getElementById('admin-bu-text');
    if (!rawTextEl) return;
    let rawText = rawTextEl.value;
    let infoBox = document.getElementById('info-analisis-soal');
    let bobotBox = document.getElementById('box-bobot-soal');
    let previewWrap = document.getElementById('preview-bank-ujian-wrapper');

    let blocks = rawText.split(/\n\s*\n|\n---\n/);
    let questions = [];
    let reBenarAkhir = /[\(\[]\s*benar\s*[\)\]][\.\;\,\s]*(?![\s\S])/i;
    let reSalahAkhir = /[\(\[]\s*salah\s*[\)\]][\.\;\,\s]*(?![\s\S])/i;

    blocks.forEach(function(block) {
        let lines = block.trim().split('\n').map(function(l) { return l.trim(); }).filter(function(l) { return l.length > 0; });
        if (lines.length === 0) return;

        let qObj = { type: 'PG', question: '', options: [], correct: [], explanation: '' };
        let isParsingOptions = false;

        lines.forEach(function(line) {
            let lowerLine = line.toLowerCase();

            if (lowerLine.startsWith('soal:')) {
                qObj.question = line.substring(5).trim();
            } else if (lowerLine.startsWith('tipe:')) {
                let type = lowerLine.substring(5).trim();
                if (type === 'is' || type === 'isian singkat' || type === 'isian') qObj.type = 'IS';
                else if (type === 'essay' || type === 'esai' || type === 'uraian') qObj.type = 'Essay';
                else if (type === 'pgk' || type.indexOf('kompleks') !== -1) qObj.type = 'PGK';
            } else if (lowerLine.startsWith('kunci:')) {
                isParsingOptions = false;
                let kunciStr = line.substring(6).trim();
                if (qObj.type === 'IS') {
                    qObj.correct = kunciStr.split('|').map(function(s) { return s.trim(); });
                } else if (qObj.type === 'Essay') {
                    qObj.correct = [kunciStr];
                } else {
                    let normHuruf = window.normalisasiKunciPGK(kunciStr, qObj.options);
                    if (qObj.type === 'PGK' || normHuruf.length > 1) {
                        qObj.type = 'PGK';
                        if (normHuruf.length > 0) {
                            qObj.correct = Array.from(new Set(qObj.correct.concat(normHuruf))).sort();
                        }
                    } else if (normHuruf.length === 1) {
                        qObj.correct = [normHuruf[0]];
                    } else {
                        let cleanKunci = kunciStr.toUpperCase();
                        qObj.correct = [cleanKunci.replace(/[^A-E]/g, '').charAt(0) || cleanKunci];
                    }
                }
            } else if (lowerLine.startsWith('pembahasan:')) {
                isParsingOptions = false;
                qObj.explanation = line.substring(11).trim();
            } else if (/^[a-eA-E][\.\)]/.test(line)) {
                isParsingOptions = true;
                let optLabel = line.charAt(0).toUpperCase();
                let optText = line.substring(2).trim();

                if (reBenarAkhir.test(optText)) {
                    qObj.type = 'PGK';
                    optText = optText.replace(reBenarAkhir, '').trim();
                    qObj.correct.push(optLabel);
                } else if (reSalahAkhir.test(optText)) {
                    qObj.type = 'PGK';
                    optText = optText.replace(reSalahAkhir, '').trim();
                }

                qObj.options.push({ label: optLabel, text: optText });
            } else {
                if (isParsingOptions && qObj.options.length > 0) {
                    let lastOpt = qObj.options[qObj.options.length - 1];
                    let gabungan = lastOpt.text + ' ' + line;
                    if (reBenarAkhir.test(gabungan)) {
                        qObj.type = 'PGK';
                        gabungan = gabungan.replace(reBenarAkhir, '').trim();
                        qObj.correct.push(lastOpt.label);
                    } else if (reSalahAkhir.test(gabungan)) {
                        qObj.type = 'PGK';
                        gabungan = gabungan.replace(reSalahAkhir, '').trim();
                    }
                    lastOpt.text = gabungan;
                } else if (qObj.explanation) {
                    qObj.explanation += ' ' + line;
                } else if (qObj.question && qObj.options.length === 0) {
                    qObj.question += '<br>' + line;
                }
            }
        });

        if (qObj.type === 'PGK') qObj.correct = window.normalisasiKunciPGK(qObj.correct, qObj.options);
        if (qObj.question) questions.push(qObj);
    });

    window.tempSoalUjianParsed = questions;

    let counts = { 'PG': 0, 'PGK': 0, 'IS': 0, 'Essay': 0 };
    questions.forEach(function(q) { if (counts[q.type] !== undefined) counts[q.type]++; });

    if (questions.length === 0) {
        if (infoBox) infoBox.style.display = 'block';
        if (bobotBox) bobotBox.style.display = 'none';
        if (previewWrap) previewWrap.style.display = 'none';
        return;
    }

    if (infoBox) infoBox.style.display = 'none';
    if (bobotBox) bobotBox.style.display = 'flex';

    document.getElementById('row-pg').style.display = counts['PG'] > 0 ? 'flex' : 'none';
    document.getElementById('row-pgk').style.display = counts['PGK'] > 0 ? 'flex' : 'none';
    document.getElementById('row-is').style.display = counts['IS'] > 0 ? 'flex' : 'none';
    document.getElementById('row-es').style.display = counts['Essay'] > 0 ? 'flex' : 'none';

    document.getElementById('jml-pg').innerText = counts['PG'];
    document.getElementById('jml-pgk').innerText = counts['PGK'];
    document.getElementById('jml-is').innerText = counts['IS'];
    document.getElementById('jml-es').innerText = counts['Essay'];

    window.kalkulasiBobotOtomatis();
    window.renderPreviewSoalUjianKanan(questions, counts);
};

window.renderPreviewSoalUjianKanan = function(questions, counts) {
    let wrap = document.getElementById('preview-bank-ujian-wrapper');
    let listEl = document.getElementById('preview-bank-ujian-list');
    let titleEl = document.getElementById('preview-bu-title');
    let sumEl = document.getElementById('preview-bu-summary');
    let btnHapusBank = document.getElementById('btn-hapus-bank-terpilih');
    if (!wrap || !listEl) return;

    wrap.style.display = 'block';
    let namaPaket = (document.getElementById('admin-bu-nama') && document.getElementById('admin-bu-nama').value.trim()) || window.selectedBankUjianName || "Draft Paket Ujian";
    if (titleEl) titleEl.innerText = namaPaket;

    let rincian = counts.PG + ' PG' + (counts.PGK > 0 ? ', ' + counts.PGK + ' PGK' : '') + ', ' + counts.IS + ' IS, dan ' + counts.Essay + ' Essay';
    if (sumEl) sumEl.innerText = '📊 Total: ' + questions.length + ' Soal (' + rincian + ')';

    let isSavedBank = Boolean(window.selectedBankUjianName && window.adminBankUjianData && window.adminBankUjianData[window.selectedBankUjianName]);
    if (btnHapusBank) btnHapusBank.style.display = isSavedBank ? 'inline-block' : 'none';

    let html = '';
    questions.forEach(function(q, idx) {
        let badgeBg = q.type === 'PG' ? '#3498db' : (q.type === 'PGK' ? '#8e44ad' : (q.type === 'IS' ? '#f39c12' : '#e67e22'));
        let opsiStr = '';
        if (q.options && q.options.length > 0) {
            opsiStr = 'Opsi: ' + q.options.map(function(o) { return o.label + '. ' + o.text; }).join(' | ') + ' — ';
        }
        let kunciStr = (q.correct && q.correct.length > 0) ? q.correct.join(', ') : '-';

        html += '<div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">' +
            '<div style="flex:1; min-width:0;">' +
                '<div style="font-size:12px; font-weight:bold; color:#1e293b; margin-bottom:4px; line-height:1.4;">' +
                    (idx + 1) + '. <span style="background:' + badgeBg + '; color:white; padding:1px 6px; border-radius:4px; font-size:10px; margin:0 4px;">' + q.type + '</span> ' +
                    q.question +
                '</div>' +
                '<div style="font-size:11px; color:#64748b; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' +
                    opsiStr + '<span style="color:#16a085; font-weight:bold;">Kunci: ' + kunciStr + '</span>' +
                '</div>' +
            '</div>' +
            '<button style="background:#fadbd8; color:#c0392b; border:none; border-radius:6px; width:28px; height:28px; cursor:pointer; font-size:12px; flex-shrink:0;" title="Hapus Soal Nomor ' + (idx + 1) + '" onclick="window.hapusSatuSoalPreviewUjian(' + idx + ')">🗑️</button>' +
        '</div>';
    });

    listEl.innerHTML = html;
};

window.hapusSatuSoalPreviewUjian = function(idx) {
    if (!window.tempSoalUjianParsed || !window.tempSoalUjianParsed[idx]) return;
    if (!confirm('Hapus soal nomor ' + (idx + 1) + ' dari paket ini?')) return;

    window.tempSoalUjianParsed.splice(idx, 1);
    let inputText = document.getElementById('admin-bu-text');
    if (inputText) {
        inputText.value = window.konversiSoalKeTeksMentah(window.tempSoalUjianParsed);
    }
    window.analisisSoalOtomatis();

    if (window.selectedBankUjianName && window.adminBankUjianData && window.adminBankUjianData[window.selectedBankUjianName]) {
        window.adminBankUjianData[window.selectedBankUjianName].soal = window.tempSoalUjianParsed;
        window.adminBankUjianData[window.selectedBankUjianName].bobot = window.tempBobotUjian;
        if (typeof window.simpanBankUjianKeDB === "function") window.simpanBankUjianKeDB();
        window.renderDropdownBankUjianTersimpan();
    }
};

window.cetakPreviewBankUjian = function(format) {
    let judul = (document.getElementById('admin-bu-nama') && document.getElementById('admin-bu-nama').value.trim()) || window.selectedBankUjianName || "Soal Ujian";
    if (typeof window.cetakDokumenUniversal === "function") {
        window.cetakDokumenUniversal(format, judul, window.tempSoalUjianParsed);
    }
};

window.hapusBankUjianTerpilih = function() {
    let target = window.selectedBankUjianName;
    if (!target || !window.adminBankUjianData || !window.adminBankUjianData[target]) return;
    if (confirm('Yakin ingin menghapus Bank Ujian "' + target + '" secara permanen?')) {
        delete window.adminBankUjianData[target];
        window.selectedBankUjianName = "";
        window.pilihBankUjianTersimpan("");
        window.renderDropdownBankUjianTersimpan();
        if (typeof window.simpanBankUjianKeDB === "function") window.simpanBankUjianKeDB();
    }
};

window.kalkulasiBobotOtomatis = function() {
    let maxScore = 100;

    let cPG = parseInt(document.getElementById('jml-pg').innerText) || 0;
    let cPGK = parseInt(document.getElementById('jml-pgk').innerText) || 0;
    let cIS = parseInt(document.getElementById('jml-is').innerText) || 0;
    let cES = parseInt(document.getElementById('jml-es').innerText) || 0;

    let inPG = document.getElementById('bobot-pg').value;
    let inPGK = document.getElementById('bobot-pgk').value;
    let inIS = document.getElementById('bobot-is').value;
    let inES = document.getElementById('bobot-es').value;

    let usedScore = 0;
    let totalQuestionsInEmptyTypes = 0;

    if (cPG > 0) { if (inPG !== "") usedScore += cPG * parseFloat(inPG); else totalQuestionsInEmptyTypes += cPG; }
    if (cPGK > 0) { if (inPGK !== "") usedScore += cPGK * parseFloat(inPGK); else totalQuestionsInEmptyTypes += cPGK; }
    if (cIS > 0) { if (inIS !== "") usedScore += cIS * parseFloat(inIS); else totalQuestionsInEmptyTypes += cIS; }
    if (cES > 0) { if (inES !== "") usedScore += cES * parseFloat(inES); else totalQuestionsInEmptyTypes += cES; }

    let sisaScore = maxScore - usedScore;
    let calculatedScorePerItem = 0;

    if (totalQuestionsInEmptyTypes > 0 && sisaScore > 0) {
        calculatedScorePerItem = sisaScore / totalQuestionsInEmptyTypes;
    }

    document.getElementById('bobot-pg').placeholder = (cPG > 0 && inPG === "") ? calculatedScorePerItem.toFixed(1) : "";
    document.getElementById('bobot-pgk').placeholder = (cPGK > 0 && inPGK === "") ? calculatedScorePerItem.toFixed(1) : "";
    document.getElementById('bobot-is').placeholder = (cIS > 0 && inIS === "") ? calculatedScorePerItem.toFixed(1) : "";
    document.getElementById('bobot-es').placeholder = (cES > 0 && inES === "") ? calculatedScorePerItem.toFixed(1) : "";

    let finalTotal = usedScore + (totalQuestionsInEmptyTypes * calculatedScorePerItem);

    let totalEl = document.getElementById('total-poin-bobot');
    totalEl.innerText = parseFloat(finalTotal.toFixed(2));

    let btnSimpan = document.getElementById('btn-simpan-bank-ujian');

    if (Math.abs(finalTotal - 100) > 0.01 || finalTotal < 0) {
        totalEl.style.color = '#c0392b';
        totalEl.parentElement.style.borderColor = '#c0392b';
        totalEl.parentElement.style.background = '#fadbd8';
        btnSimpan.disabled = true;
        btnSimpan.style.background = '#bdc3c7';
        btnSimpan.style.cursor = 'not-allowed';
        btnSimpan.innerText = "Total Harus 100 Poin ⚠️";
    } else {
        totalEl.style.color = '#16a085';
        totalEl.parentElement.style.borderColor = '#16a085';
        totalEl.parentElement.style.background = '#e8f8f5';
        btnSimpan.disabled = false;
        btnSimpan.style.background = '#e67e22';
        btnSimpan.style.cursor = 'pointer';
        btnSimpan.innerText = "Simpan Ke Bank Ujian 💾";
    }

    window.tempBobotUjian = {
        'PG': inPG !== "" ? parseFloat(inPG) : calculatedScorePerItem,
        'PGK': inPGK !== "" ? parseFloat(inPGK) : calculatedScorePerItem,
        'IS': inIS !== "" ? parseFloat(inIS) : calculatedScorePerItem,
        'Essay': inES !== "" ? parseFloat(inES) : calculatedScorePerItem
    };
};

window.simpanPaketUjianSistem = function() {
    let namaPaket = document.getElementById('admin-bu-nama').value.trim();
    if (!namaPaket) return alert("Nama paket ujian tidak boleh kosong!");
    if (window.tempSoalUjianParsed.length === 0) return alert("Belum ada soal yang terdeteksi!");

    window.adminBankUjianData[namaPaket] = {
        soal: window.tempSoalUjianParsed,
        bobot: window.tempBobotUjian,
        tanggalDibuat: new Date().toISOString()
    };

    window.selectedBankUjianName = namaPaket;
    window.renderDropdownBankUjianTersimpan();
    window.analisisSoalOtomatis();

    if (typeof window.simpanBankUjianKeDB === "function") window.simpanBankUjianKeDB();
    alert('✅ Paket ujian "' + namaPaket + '" berhasil disimpan ke Bank Ujian!');
};

window.renderManajerUjian = function() {
    window.renderDropdownBankUjianTersimpan();
    window.renderKontrolUjian();
    window.updateHeaderInfoManajerUjian();
};

window.hapusPaketUjian = function(namaPaket) {
    if (confirm('Yakin ingin menghapus paket ujian "' + namaPaket + '" secara permanen?')) {
        delete window.adminBankUjianData[namaPaket];
        if (window.selectedBankUjianName === namaPaket) {
            window.selectedBankUjianName = "";
            window.pilihBankUjianTersimpan("");
        }
        window.renderManajerUjian();
        if (typeof window.simpanBankUjianKeDB === "function") window.simpanBankUjianKeDB();
    }
};

window.editPaketUjian = function(namaPaket) {
    window.bukaModal('modal-manajer-ujian');
    window.bukaTabManajerUjian('tab-ujian-bank');
    window.pilihBankUjianTersimpan(namaPaket);
};



// =========================================================================
// 4. KONTROL UJIAN (EDIT KODE/DURASI/REMEDIAL) & LIVE MONITOR TERPISAH
// =========================================================================
window.editingUjianAktifKode = null;

window.buatKeyPaketLiveMonitor = function(namaPaket, isRemedial) {
    let base = String(namaPaket || "").replace(/\s*\(Remedial\)\s*$/i, "").trim();
    return isRemedial ? (base + " (Remedial)") : base;
};

window.bukaModalKontrolUjian = function() {
    window.bukaModal('modal-manajer-ujian');
    if (typeof window.bukaTabManajerUjian === "function") {
        window.bukaTabManajerUjian('tab-ujian-kontrol');
    }
    window.renderKontrolUjian();
};

window.ambilSemuaDaftarNamaUjianTarget = function() {
    let setNama = {};
    let tambah = function(raw) {
        let s = String(raw || "").trim();
        if (!s) return;
        let kLow = (typeof window.sanitasiKeyRekapFirebase === "function" ? window.sanitasiKeyRekapFirebase(s) : s).toLowerCase();
        if (!setNama[kLow]) setNama[kLow] = s;
    };
    Object.keys(window.adminBankUjianData || {}).forEach(tambah);
    Object.values(window.adminLedgerMetaData || {}).forEach(function(m) {
        if (m && Array.isArray(m.kolom)) m.kolom.forEach(tambah);
    });
    Object.values(window.adminRekapNilaiData || {}).forEach(function(klsObj) {
        Object.keys(klsObj || {}).forEach(function(pKey) {
            let sampel = Object.values((klsObj && klsObj[pKey]) || {})[0];
            tambah((sampel && sampel.paketAsli) ? sampel.paketAsli : pKey);
        });
    });
    return Object.values(setNama).sort();
};

window.toggleTargetRemedialKontrol = function(isChecked) {
    let wrap = document.getElementById('wrap-target-remedial-kontrol');
    if (wrap) wrap.style.display = isChecked ? 'block' : 'none';
};

window.renderKontrolUjian = function() {
    let selectEl = document.getElementById('admin-pilih-ujian');
    let prevSelected = selectEl ? selectEl.value : "";
    let htmlOpt = '<option value="">-- Pilih Paket Ujian --</option>';

    let aktifValues = Object.values(window.adminUjianAktifData || {});
    let bankKeys = Object.keys(window.adminBankUjianData || {}).sort();

    bankKeys.forEach(function(k) {
        let adaReguler = aktifValues.some(function(u) { return u && u.paket === k && !u.isRemedial; });
        let adaRemedial = aktifValues.some(function(u) { return u && u.paket === k && u.isRemedial; });
        let statusTag = '';
        if (adaReguler && adaRemedial) statusTag = ' [Aktif + Remedial]';
        else if (adaReguler) statusTag = ' [Aktif]';
        else if (adaRemedial) statusTag = ' [Remedial Aktif]';

        let isSel = (k === prevSelected) ? ' selected' : '';
        htmlOpt += '<option value="' + k.replace(/"/g, '&quot;') + '"' + isSel + '>' + k + statusTag + '</option>';
    });

    if (selectEl) {
        selectEl.innerHTML = htmlOpt;
        if (prevSelected && bankKeys.includes(prevSelected)) {
            selectEl.value = prevSelected;
        }
    }

    let selTargetRem = document.getElementById('admin-target-remedial-ujian');
    if (selTargetRem) {
        let prevTarget = selTargetRem.value;
        let semuaTarget = window.ambilSemuaDaftarNamaUjianTarget();
        let htmlT = '<option value="">-- Sama dengan Paket Soal di Atas --</option>';
        semuaTarget.forEach(function(tNama) {
            let s = (tNama === prevTarget) ? ' selected' : '';
            htmlT += '<option value="' + tNama.replace(/"/g, '&quot;') + '"' + s + '>🎯 ' + tNama + '</option>';
        });
        selTargetRem.innerHTML = htmlT;
    }

    let container = document.getElementById('container-ujian-aktif');
    let aktifKeys = Object.keys(window.adminUjianAktifData || {});
    if (typeof window.updateHeaderInfoManajerUjian === "function") {
        window.updateHeaderInfoManajerUjian();
    }

    if (aktifKeys.length === 0) {
        if (container) container.innerHTML = '<p style="color:#7f8c8d; font-size:12px; text-align:center; padding:20px; background:#f8f9fa; border-radius:6px; border:1px dashed #ccc;">Belum ada ujian yang diaktifkan.</p>';
        return;
    }

    let semuaTargetEdit = window.ambilSemuaDaftarNamaUjianTarget();
    let htmlAktif = '';
    aktifKeys.forEach(function(kode) {
        let u = window.adminUjianAktifData[kode] || {};
        let isRem = Boolean(u.isRemedial);
        let targetPkt = (isRem && u.targetPaket && u.targetPaket !== u.paket) ? u.targetPaket : "";
        let infoTargetBadge = targetPkt ? (' ➔ Nilai ke: ' + targetPkt) : '';
        let badgeRemed = isRem
            ? ' <span style="background:#e74c3c; color:white; padding:2px 7px; border-radius:4px; font-size:10px; font-weight:800;">🔥 REMEDIAL' + (u.kelas ? ' (' + u.kelas + ')' : '') + infoTargetBadge + '</span>'
            : '';
        let safeKode = kode.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        let isEditing = (window.editingUjianAktifKode === kode);

        if (isEditing) {
            let safeId = kode.replace(/[^a-zA-Z0-9_-]/g, '_');
            let optTargetEdit = '<option value="">-- Sama dengan Paket Soal --</option>' + semuaTargetEdit.map(function(tNama) {
                let isSel = (u.targetPaket === tNama) ? ' selected' : '';
                return '<option value="' + tNama.replace(/"/g, '&quot;') + '"' + isSel + '>🎯 ' + tNama + '</option>';
            }).join('');

            htmlAktif +=
                '<div style="background:#fef9e7; border:2px solid #f39c12; padding:14px; border-radius:8px; margin-bottom:10px; box-shadow:0 3px 8px rgba(243,156,18,0.15);">' +
                    '<div style="font-weight:800; color:#0b3954; font-size:14px; margin-bottom:10px;">✏️ Edit Ujian Aktif: ' + (u.paket || kode) + '</div>' +
                    '<div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:10px;">' +
                        '<div style="flex:1; min-width:130px;">' +
                            '<label style="font-size:11px; font-weight:bold; color:#334155; display:block; margin-bottom:4px;">Kode Akses Baru:</label>' +
                            '<input type="text" id="edit-kode-ujian-' + safeId + '" class="input-box" value="' + kode.replace(/"/g, '&quot;') + '" style="margin:0; font-weight:bold; text-transform:uppercase; padding:7px;">' +
                        '</div>' +
                        '<div style="width:120px;">' +
                            '<label style="font-size:11px; font-weight:bold; color:#334155; display:block; margin-bottom:4px;">Durasi (Menit):</label>' +
                            '<input type="number" id="edit-durasi-ujian-' + safeId + '" class="input-box" min="1" value="' + (Number(u.durasi) || 90) + '" style="margin:0; font-weight:bold; padding:7px;">' +
                        '</div>' +
                    '</div>' +
                    '<label style="display:flex; align-items:center; gap:8px; background:#ffffff; border:1px solid #f5b7b1; padding:8px 10px; border-radius:6px; margin-bottom:8px; cursor:pointer; font-size:12px; color:#922b21; font-weight:bold;">' +
                        '<input type="checkbox" id="edit-remedial-ujian-' + safeId + '" ' + (isRem ? 'checked' : '') + ' style="width:16px; height:16px; accent-color:#c0392b; cursor:pointer;" onchange="document.getElementById(\'wrap-edit-target-' + safeId + '\').style.display=this.checked?\'block\':\'none\'">' +
                        '<span>🔥 Remedial (Nilai tuntas KKM masuk ke ujian target &amp; pisah di Live Monitor)</span>' +
                    '</label>' +
                    '<div id="wrap-edit-target-' + safeId + '" style="display:' + (isRem ? 'block' : 'none') + '; margin-bottom:10px;">' +
                        '<label style="font-size:11px; font-weight:bold; color:#991b1b; display:block; margin-bottom:4px;">🎯 Target Nilai Masuk ke Ujian:</label>' +
                        '<select id="edit-target-remedial-' + safeId + '" class="input-box" style="margin:0; padding:7px; font-weight:bold;">' + optTargetEdit + '</select>' +
                    '</div>' +
                    '<div style="display:flex; gap:8px; justify-content:flex-end;">' +
                        '<button type="button" style="background:#94a3b8; color:white; border:none; padding:6px 14px; border-radius:5px; font-size:11px; font-weight:bold; cursor:pointer;" onclick="window.batalEditUjianAktif()">Batal</button>' +
                        '<button type="button" style="background:#27ae60; color:white; border:none; padding:6px 16px; border-radius:5px; font-size:11px; font-weight:bold; cursor:pointer;" onclick="window.simpanEditUjianAktif(\'' + safeKode + '\', \'' + safeId + '\')">💾 Simpan Perubahan</button>' +
                    '</div>' +
                '</div>';
        } else {
            htmlAktif += '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; background:#fff; border:1px solid #e1e8ed; padding:12px; border-radius:6px; margin-bottom:8px; border-left:4px solid ' + (isRem ? '#e74c3c' : '#27ae60') + '; box-shadow:0 2px 5px rgba(0,0,0,0.02);">' +
                '<div>' +
                    '<div style="font-weight:bold; color:#2c3e50; font-size:14px; margin-bottom:4px;">🎯 ' + (u.paket || kode) + badgeRemed + '</div>' +
                    '<div style="font-size:11px; color:#7f8c8d;">' +
                        'Kode Akses: <span style="background:#f1c40f; color:#333; padding:2px 6px; border-radius:4px; font-weight:bold; font-size:12px; letter-spacing:1px;">' + kode + '</span> | Waktu: <span style="font-weight:bold;">' + (u.durasi || 90) + ' Menit</span>' +
                        (u.maxScore ? (' | KKM: <b>' + u.maxScore + '</b>') : '') +
                    '</div>' +
                '</div>' +
                '<div style="display:flex; gap:6px; align-items:center;">' +
                    '<button type="button" style="background:#2980b9; color:white; border:none; padding:6px 11px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;" onclick="window.bukaEditUjianAktif(\'' + safeKode + '\')" title="Ubah Kode Akses, Durasi, atau Target Remedial">✏️ Edit</button>' +
                    '<button type="button" style="background:#c0392b; color:white; border:none; padding:6px 12px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer; transition:0.2s;" onclick="window.nonaktifkanUjian(\'' + safeKode + '\')" onmouseover="this.style.background=\'#a93226\'" onmouseout="this.style.background=\'#c0392b\'">🛑 Tutup Akses</button>' +
                '</div>' +
            '</div>';
        }
    });
    if (container) container.innerHTML = htmlAktif;
};

window.bukaEditUjianAktif = function(kode) {
    window.editingUjianAktifKode = kode;
    window.renderKontrolUjian();
};

window.batalEditUjianAktif = function() {
    window.editingUjianAktifKode = null;
    window.renderKontrolUjian();
};

window.simpanEditUjianAktif = function(kodeLama, safeId) {
    if (!window.adminUjianAktifData || !window.adminUjianAktifData[kodeLama]) return;

    let inpKode = document.getElementById('edit-kode-ujian-' + safeId);
    let inpDurasi = document.getElementById('edit-durasi-ujian-' + safeId);
    let chkRem = document.getElementById('edit-remedial-ujian-' + safeId);
    let selTarget = document.getElementById('edit-target-remedial-' + safeId);

    let kodeBaru = inpKode ? inpKode.value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '') : '';
    let durasiBaru = inpDurasi ? parseInt(inpDurasi.value, 10) : 0;
    let isRemedialBaru = chkRem ? Boolean(chkRem.checked) : false;
    let targetBaru = (selTarget && selTarget.value) ? selTarget.value.trim() : '';

    if (!kodeBaru) return alert("⚠️ Kode akses ujian tidak boleh kosong!");
    if (kodeBaru !== kodeLama && window.adminUjianAktifData[kodeBaru]) {
        return alert("⚠️ Kode akses \"" + kodeBaru + "\" sudah dipakai oleh ujian aktif lain. Gunakan kode yang berbeda!");
    }
    if (!durasiBaru || durasiBaru <= 0) return alert("⚠️ Durasi ujian harus lebih dari 0 menit!");

    let dataUjian = Object.assign({}, window.adminUjianAktifData[kodeLama]);
    dataUjian.durasi = durasiBaru;
    dataUjian.isRemedial = isRemedialBaru;
    if (isRemedialBaru) {
        dataUjian.targetPaket = targetBaru || dataUjian.paket;
    } else {
        delete dataUjian.targetPaket;
        delete dataUjian.maxScore;
        delete dataUjian.kelas;
    }

    if (kodeBaru !== kodeLama) {
        delete window.adminUjianAktifData[kodeLama];
    }
    window.adminUjianAktifData[kodeBaru] = dataUjian;
    window.editingUjianAktifKode = null;

    window.renderKontrolUjian();
    window.muatDropdownLiveMonitor();
    if (typeof window.simpanUjianAktifKeDB === "function") window.simpanUjianAktifKeDB();
};

window.simpanKontrolUjian = function() {
    let elPilih = document.getElementById('admin-pilih-ujian');
    let elKode = document.getElementById('admin-kode-ujian');
    let elDurasi = document.getElementById('admin-durasi-ujian');
    let elRemedial = document.getElementById('admin-remedial-ujian');
    let elTarget = document.getElementById('admin-target-remedial-ujian');
    if (!elPilih || !elKode || !elDurasi) return;

    let paket = elPilih.value;
    let kode = elKode.value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    let durasi = parseInt(elDurasi.value, 10);
    let isRemedial = elRemedial ? Boolean(elRemedial.checked) : false;
    let targetPaket = (isRemedial && elTarget && elTarget.value) ? elTarget.value.trim() : paket;

    if (!paket) return alert("Pilih paket ujian terlebih dahulu!");
    if (!kode) return alert("Kode akses ujian tidak boleh kosong!");
    if (window.adminUjianAktifData && window.adminUjianAktifData[kode]) return alert("Kode ujian ini sudah dipakai/sedang aktif. Gunakan kode lain!");
    if (!durasi || durasi <= 0) return alert("Durasi ujian tidak valid!");

    if (!window.adminUjianAktifData) window.adminUjianAktifData = {};
    let objUjian = {
        paket: paket,
        durasi: durasi,
        isRemedial: isRemedial,
        dibuat: new Date().toISOString()
    };
    if (isRemedial) objUjian.targetPaket = targetPaket;
    window.adminUjianAktifData[kode] = objUjian;

    elKode.value = "";
    elDurasi.value = "90";
    if (elRemedial) elRemedial.checked = false;
    if (elTarget) elTarget.value = "";
    window.toggleTargetRemedialKontrol(false);

    window.renderKontrolUjian();
    window.muatDropdownLiveMonitor();
    if (typeof window.simpanUjianAktifKeDB === "function") window.simpanUjianAktifKeDB();
};

window.simpanKontrolUjian = function() {
    let elPilih = document.getElementById('admin-pilih-ujian');
    let elKode = document.getElementById('admin-kode-ujian');
    let elDurasi = document.getElementById('admin-durasi-ujian');
    let elRemedial = document.getElementById('admin-remedial-ujian');
    if (!elPilih || !elKode || !elDurasi) return;

    let paket = elPilih.value;
    let kode = elKode.value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    let durasi = parseInt(elDurasi.value, 10);
    let isRemedial = elRemedial ? Boolean(elRemedial.checked) : false;

    if (!paket) return alert("Pilih paket ujian terlebih dahulu!");
    if (!kode) return alert("Kode akses ujian tidak boleh kosong!");
    if (window.adminUjianAktifData && window.adminUjianAktifData[kode]) return alert("Kode ujian ini sudah dipakai/sedang aktif. Gunakan kode lain!");
    if (!durasi || durasi <= 0) return alert("Durasi ujian tidak valid!");

    if (!window.adminUjianAktifData) window.adminUjianAktifData = {};
    window.adminUjianAktifData[kode] = {
        paket: paket,
        durasi: durasi,
        isRemedial: isRemedial,
        dibuat: new Date().toISOString()
    };

    elKode.value = "";
    elDurasi.value = "90";
    if (elRemedial) elRemedial.checked = false;

    window.renderKontrolUjian();
    window.muatDropdownLiveMonitor();
    if (typeof window.simpanUjianAktifKeDB === "function") window.simpanUjianAktifKeDB();
};

window.nonaktifkanUjian = function(kode) {
    if (confirm('Yakin ingin menutup akses ujian (Kode: ' + kode + ')? Siswa yang belum masuk tidak akan bisa mengaksesnya lagi.')) {
        if (window.editingUjianAktifKode === kode) window.editingUjianAktifKode = null;
        if (window.adminUjianAktifData) delete window.adminUjianAktifData[kode];
        window.renderKontrolUjian();
        window.muatDropdownLiveMonitor();
        if (typeof window.simpanUjianAktifKeDB === "function") window.simpanUjianAktifKeDB();
    }
};

window.ambilObjekLiveMonitorPaket = function(paket) {
    if (!paket || !window.adminLiveMonitorData) return {};
    let safePkt = window.sanitasiKeyRekapFirebase(paket).toLowerCase();
    let targetLow = String(paket).trim().toLowerCase();
    let gabunganKelas = {};

    Object.keys(window.adminLiveMonitorData).forEach(function(pKey) {
        let pKeyLow = String(pKey).trim().toLowerCase();
        let pKeySafe = window.sanitasiKeyRekapFirebase(pKey).toLowerCase();
        if (pKeyLow === targetLow || pKeySafe === safePkt) {
            let mapKelas = window.adminLiveMonitorData[pKey] || {};
            Object.keys(mapKelas).forEach(function(kKey) {
                let siswaMap = mapKelas[kKey] || {};
                Object.keys(siswaMap).forEach(function(sKey) {
                    let item = siswaMap[sKey];
                    if (!item) return;
                    let klsAsli = item.kelas || kKey;
                    let namaAsli = item.nama || sKey;
                    if (!gabunganKelas[klsAsli]) gabunganKelas[klsAsli] = {};
                    gabunganKelas[klsAsli][namaAsli] = item;
                });
            });
        }
    });
    return gabunganKelas;
};

window.perbaruiBadgeNotifMonitor = function() {
    let badge = document.getElementById('badge-notif');
    if (!badge) return;
    let adaPelanggaran = false;
    let allPaket = window.adminLiveMonitorData || {};
    Object.keys(allPaket).forEach(function(p) {
        let kelasObj = allPaket[p] || {};
        Object.keys(kelasObj).forEach(function(k) {
            let siswaObj = kelasObj[k] || {};
            Object.keys(siswaObj).forEach(function(s) {
                if (siswaObj[s] && (Number(siswaObj[s].pelanggaran) || 0) > 0) adaPelanggaran = true;
            });
        });
    });
    badge.style.display = adaPelanggaran ? 'inline-block' : 'none';
};

window.bukaModalLiveMonitor = function() {
    window.bukaModal('modal-manajer-ujian');
    if (typeof window.bukaTabManajerUjian === "function") {
        window.bukaTabManajerUjian('tab-ujian-monitor');
    }
    window.muatDropdownLiveMonitor();
    window.renderIsiLiveMonitor();
};

window.tutupLiveMonitor = function() {
    window.tutupModal('modal-manajer-ujian');
};

window.muatDropdownLiveMonitor = function() {
    let selPaket = document.getElementById('live-monitor-paket');
    let selKelas = document.getElementById('live-monitor-kelas');
    if (!selPaket) return;

    let prevPaket = selPaket.value;
    let prevSafe = window.sanitasiKeyRekapFirebase(prevPaket).toLowerCase();
    let prevKelas = selKelas ? selKelas.value : 'Semua';

    let paketMap = {};
    function tambahPaketMonitor(rawName, labelName) {
        if (!rawName) return;
        let sKey = window.sanitasiKeyRekapFirebase(rawName).toLowerCase();
        if (!paketMap[sKey]) {
            paketMap[sKey] = labelName || rawName;
        }
    }

    Object.keys(window.adminBankUjianData || {}).forEach(function(p) {
        tambahPaketMonitor(p, p);
    });

    Object.values(window.adminUjianAktifData || {}).forEach(function(u) {
        if (u && u.paket) {
            let monKey = window.buatKeyPaketLiveMonitor(u.paket, Boolean(u.isRemedial));
            tambahPaketMonitor(monKey, monKey);
        }
    });

    Object.keys(window.adminLiveMonitorData || {}).forEach(function(p) {
        let klsMap = window.adminLiveMonitorData[p] || {};
        let firstKls = Object.values(klsMap)[0] || {};
        let firstSiswa = Object.values(firstKls)[0];
        let labelAsli = (firstSiswa && firstSiswa.paket) ? firstSiswa.paket : p;
        tambahPaketMonitor(p, labelAsli);
    });

    let daftarPaket = Object.values(paketMap).sort();
    let htmlPaket = '<option value="">-- Pilih Ujian --</option>';
    daftarPaket.forEach(function(p) {
        let isSel = (prevPaket !== "" && (p === prevPaket || window.sanitasiKeyRekapFirebase(p).toLowerCase() === prevSafe));
        htmlPaket += '<option value="' + p.replace(/"/g, '&quot;') + '" ' + (isSel ? 'selected' : '') + '>' + p + '</option>';
    });
    selPaket.innerHTML = htmlPaket;

    if (!selPaket.value) {
        let aktifValues = Object.values(window.adminUjianAktifData || {});
        if (aktifValues.length === 1 && aktifValues[0].paket) {
            selPaket.value = window.buatKeyPaketLiveMonitor(aktifValues[0].paket, Boolean(aktifValues[0].isRemedial));
        } else if (daftarPaket.length === 1) {
            selPaket.value = daftarPaket[0];
        }
    }

    window.perbaruiDropdownKelasMonitor(prevKelas);
};

window.perbaruiDropdownKelasMonitor = function(prevKelas) {
    let selPaket = document.getElementById('live-monitor-paket');
    let selKelas = document.getElementById('live-monitor-kelas');
    if (!selKelas) return;

    let paketDipilih = selPaket ? selPaket.value : '';
    let kelasMap = {};

    Object.keys(window.adminData || {}).forEach(function(k) {
        kelasMap[window.sanitasiKeyRekapFirebase(k).toLowerCase()] = k;
    });

    if (paketDipilih) {
        let dataPaket = window.ambilObjekLiveMonitorPaket(paketDipilih);
        Object.keys(dataPaket).forEach(function(k) {
            let sKey = window.sanitasiKeyRekapFirebase(k).toLowerCase();
            if (!kelasMap[sKey]) kelasMap[sKey] = k;
        });
    }

    let htmlKelas = '<option value="Semua">Semua Kelas</option>';
    Object.values(kelasMap).sort().forEach(function(k) {
        let selected = (k === prevKelas) ? 'selected' : '';
        htmlKelas += '<option value="' + k.replace(/"/g, '&quot;') + '" ' + selected + '>' + k + '</option>';
    });
    selKelas.innerHTML = htmlKelas;
};

window.loadLiveMonitor = function() {
    let selKelas = document.getElementById('live-monitor-kelas');
    window.perbaruiDropdownKelasMonitor(selKelas ? selKelas.value : 'Semua');
    window.renderIsiLiveMonitor();
};

window.renderIsiLiveMonitor = function() {
    let selPaket = document.getElementById('live-monitor-paket');
    let selKelas = document.getElementById('live-monitor-kelas');
    let listEl = document.getElementById('live-monitor-list');
    if (!listEl || !selPaket) return;

    let paket = selPaket.value;
    let filterKelas = selKelas ? selKelas.value : 'Semua';
    let safeFilterKls = window.sanitasiKeyRekapFirebase(filterKelas).toLowerCase();

    if (!paket) {
        listEl.innerHTML = '<div style="text-align:center; padding:25px; color:#7f8c8d; background:#f8f9fa; border-radius:8px; border:1px dashed #ccc;">Pilih paket ujian di atas untuk melihat pantauan siswa secara langsung.</div>';
        return;
    }

    let dataPaket = window.ambilObjekLiveMonitorPaket(paket);
    let daftarBaris = [];

    Object.keys(dataPaket).sort().forEach(function(kls) {
        if (filterKelas !== 'Semua' && kls !== filterKelas && window.sanitasiKeyRekapFirebase(kls).toLowerCase() !== safeFilterKls) return;
        let siswaMap = dataPaket[kls] || {};
        Object.keys(siswaMap).sort().forEach(function(nama) {
            let item = siswaMap[nama];
            if (!item) return;
            daftarBaris.push({
                kelas: item.kelas || kls,
                nama: item.nama || nama,
                status: item.status || 'Sedang Mengerjakan',
                pelanggaran: Number(item.pelanggaran) || 0
            });
        });
    });

    if (daftarBaris.length === 0) {
        listEl.innerHTML = '<div style="text-align:center; padding:25px; color:#7f8c8d; background:#f8f9fa; border-radius:8px; border:1px dashed #ccc;">Belum ada aktivitas siswa pada ujian <b>' + paket + '</b>' + (filterKelas !== 'Semua' ? ' di kelas <b>' + filterKelas + '</b>' : '') + '.</div>';
        return;
    }

    let html = '';
    daftarBaris.forEach(function(row) {
        let isAman = row.pelanggaran === 0;
        let isKicked = row.pelanggaran >= 5 || row.status === 'Dikeluarkan';

        let bgCard = isAman ? '#d5f5e3' : (isKicked ? '#fadbd8' : '#fef5d1');
        let borderCard = isAman ? '#a9dfbf' : (isKicked ? '#f5b7b1' : '#f5cba7');
        let statusRight = isAman
            ? '<span style="color:#1e3729; font-weight:700;">✅ Aman</span>'
            : (isKicked
                ? '<span style="color:#c0392b; font-weight:700;">❌ Dikeluarkan (' + row.pelanggaran + 'x)</span>'
                : '<span style="color:#2c3e50; font-weight:700;">⚠️ Melanggar (' + row.pelanggaran + 'x)</span>');

        let safePktJS = paket.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        let safeKlsJS = row.kelas.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        let safeNamaJS = row.nama.replace(/\\/g, "\\\\").replace(/'/g, "\\'");

        let btnHapusSiswa = '<button type="button" style="background:none; border:none; color:#e74c3c; cursor:pointer; font-size:16px; margin-left:12px; font-weight:bold; transition:0.2s;" title="Hapus dari Live Monitor (Izinkan Ujian Ulang)" onclick="window.hapusSiswaLiveMonitor(\'' + safePktJS + '\', \'' + safeKlsJS + '\', \'' + safeNamaJS + '\')" onmouseover="this.style.transform=\'scale(1.2)\'" onmouseout="this.style.transform=\'scale(1)\'">✕</button>';

        html += '<div style="display:flex; justify-content:space-between; align-items:center; background:' + bgCard + '; border:1px solid ' + borderCard + '; padding:12px 16px; border-radius:8px; margin-bottom:8px;">' +
            '<div>' +
                '<div style="font-weight:700; font-size:15px; color:#1e272e; margin-bottom:2px;">' + row.kelas + ' - ' + row.nama + '</div>' +
                '<div style="font-size:12px; color:#485460;">' + row.status + '</div>' +
            '</div>' +
            '<div style="font-size:14px; display:flex; align-items:center;">' + statusRight + btnHapusSiswa + '</div>' +
        '</div>';
    });

    listEl.innerHTML = html;
};

window.hapusSiswaLiveMonitor = function(paket, kelas, nama) {
    if (confirm('Hapus siswa "' + nama + '" dari pantauan ujian "' + paket + '"?\n\nIni akan mereset statusnya dan MENGIZINKAN siswa tersebut untuk masuk/login ulang ke dalam ujian.')) {
        let safePkt = window.sanitasiKeyRekapFirebase(paket);
        let safeKls = window.sanitasiKeyRekapFirebase(kelas);
        let safeNama = window.sanitasiKeyRekapFirebase(nama);

        [paket, safePkt].forEach(function(pKey) {
            if (window.adminLiveMonitorData && window.adminLiveMonitorData[pKey]) {
                [kelas, safeKls].forEach(function(kKey) {
                    if (window.adminLiveMonitorData[pKey][kKey]) {
                        delete window.adminLiveMonitorData[pKey][kKey][nama];
                        delete window.adminLiveMonitorData[pKey][kKey][safeNama];
                        if (Object.keys(window.adminLiveMonitorData[pKey][kKey]).length === 0) {
                            delete window.adminLiveMonitorData[pKey][kKey];
                        }
                    }
                });
                if (Object.keys(window.adminLiveMonitorData[pKey]).length === 0) {
                    delete window.adminLiveMonitorData[pKey];
                }
            }
        });

        if (typeof window.hapusDataLiveMonitorDiDB === "function") {
            window.hapusDataLiveMonitorDiDB(paket, kelas, nama);
            if (safePkt !== paket || safeKls !== kelas || safeNama !== nama) {
                window.hapusDataLiveMonitorDiDB(safePkt, safeKls, safeNama);
            }
        }
        window.renderIsiLiveMonitor();
        window.perbaruiBadgeNotifMonitor();
    }
};

window.hapusLiveMonitorData = function() {
    let selPaket = document.getElementById('live-monitor-paket');
    let selKelas = document.getElementById('live-monitor-kelas');
    let paket = selPaket ? selPaket.value : '';
    let kelas = selKelas ? selKelas.value : 'Semua';

    if (!paket) {
        return alert("Pilih ujian yang ingin dihapus history-nya terlebih dahulu!");
    }

    let pesanKonfirmasi = (kelas && kelas !== 'Semua')
        ? 'Hapus riwayat Live Monitor untuk ujian "' + paket + '" khusus kelas "' + kelas + '"?'
        : 'Hapus seluruh riwayat Live Monitor untuk ujian "' + paket + '" (Semua Kelas)?';

    if (confirm(pesanKonfirmasi)) {
        let safePkt = window.sanitasiKeyRekapFirebase(paket);
        let safeKls = window.sanitasiKeyRekapFirebase(kelas);

        [paket, safePkt].forEach(function(pKey) {
            if (window.adminLiveMonitorData && window.adminLiveMonitorData[pKey]) {
                if (kelas && kelas !== 'Semua') {
                    delete window.adminLiveMonitorData[pKey][kelas];
                    delete window.adminLiveMonitorData[pKey][safeKls];
                } else {
                    delete window.adminLiveMonitorData[pKey];
                }
            }
        });

        if (typeof window.hapusDataLiveMonitorDiDB === "function") {
            window.hapusDataLiveMonitorDiDB(paket, kelas, null);
            if (safePkt !== paket || (kelas !== 'Semua' && safeKls !== kelas)) {
                window.hapusDataLiveMonitorDiDB(safePkt, (kelas !== 'Semua' ? safeKls : 'Semua'), null);
            }
        }
        window.renderIsiLiveMonitor();
        window.perbaruiBadgeNotifMonitor();
    }
};

// =========================================================================
// 5. FITUR TARIK SOAL DARI BANK LATIHAN & UPLOAD DOKUMEN LOKAL (PDF/DOCX)
// =========================================================================
window.modeAmbilSoalAktif = 'acak';
window.selectedSoalSpesifikMap = {};
window.currentSpesifikRenderedList = [];

window.bukaModalAmbilSoal = function(isUntukKuisInline) {
    window.isTarikKeKuisInline = Boolean(isUntukKuisInline);
    window.selectedSoalSpesifikMap = {};
    window.currentSpesifikRenderedList = [];

    let bank = window.adminBankLatihanData || {};
    let kelasSet = new Set();
    Object.values(bank).forEach(function(item) { if (item && item.kelas) kelasSet.add(item.kelas); });

    let htmlK = '<option value="">-- Pilih Kelas --</option>';
    Array.from(kelasSet).sort().forEach(function(k) { htmlK += '<option value="' + k + '">' + k + '</option>'; });

    // Inisialisasi Dropdown Tab 1 (Acak)
    let selKelas = document.getElementById('ambil-soal-kelas');
    if (selKelas) selKelas.innerHTML = htmlK;
    let selMapel = document.getElementById('ambil-soal-mapel');
    if (selMapel) selMapel.innerHTML = '<option value="">-- Tunggu Kelas --</option>';
    let container = document.getElementById('ambil-soal-bab-container');
    if (container) container.innerHTML = '';
    let boxTopik = document.getElementById('ambil-soal-topik-box');
    if (boxTopik) boxTopik.style.display = 'none';
    let contTopik = document.getElementById('ambil-soal-topik-container');
    if (contTopik) contTopik.innerHTML = '';

    // Inisialisasi Dropdown Tab 2 (Spesifik)
    let selKelasSp = document.getElementById('spesifik-soal-kelas');
    if (selKelasSp) selKelasSp.innerHTML = htmlK;
    let selMapelSp = document.getElementById('spesifik-soal-mapel');
    if (selMapelSp) selMapelSp.innerHTML = '<option value="">-- Tunggu Kelas --</option>';
    let selBabSp = document.getElementById('spesifik-soal-bab');
    if (selBabSp) selBabSp.innerHTML = '<option value="">-- Tunggu Mapel --</option>';
    let selTopikSp = document.getElementById('spesifik-soal-topik');
    if (selTopikSp) selTopikSp.innerHTML = '<option value="SEMUA">-- Tunggu Bab --</option>';
    let selKesSp = document.getElementById('spesifik-soal-kesulitan');
    if (selKesSp) selKesSp.innerHTML = '<option value="">-- Tunggu Mapel --</option>';

    let listSp = document.getElementById('spesifik-daftar-soal-container');
    if (listSp) {
        listSp.innerHTML = '<div style="text-align:center; padding:35px 15px; color:#7f8c8d; font-size:13px;">Silakan pilih <b>Kelas</b>, <b>Mapel</b>, dan <b>Tingkat Kesulitan</b> di atas untuk membuka daftar soal.</div>';
    }

    window.resetAmbilSoalPersen();
    window.perbaruiCounterSoalSpesifik();
    window.gantiModeAmbilSoal('acak');
    window.bukaModal('modal-ambil-soal-ujian');
};

window.gantiModeAmbilSoal = function(mode) {
    window.modeAmbilSoalAktif = (mode === 'spesifik') ? 'spesifik' : 'acak';
    let btnAcak = document.getElementById('tab-btn-ambil-acak');
    let btnSpesifik = document.getElementById('tab-btn-ambil-spesifik');
    let viewAcak = document.getElementById('view-ambil-soal-acak');
    let viewSpesifik = document.getElementById('view-ambil-soal-spesifik');

    if (window.modeAmbilSoalAktif === 'acak') {
        if (btnAcak) {
            btnAcak.style.background = '#8e44ad';
            btnAcak.style.color = '#ffffff';
            btnAcak.style.border = 'none';
            btnAcak.style.boxShadow = '0 2px 6px rgba(142,68,173,0.3)';
        }
        if (btnSpesifik) {
            btnSpesifik.style.background = '#ffffff';
            btnSpesifik.style.color = '#475569';
            btnSpesifik.style.border = '1px solid #cbd5e1';
            btnSpesifik.style.boxShadow = 'none';
        }
        if (viewAcak) viewAcak.style.display = 'flex';
        if (viewSpesifik) viewSpesifik.style.display = 'none';
    } else {
        if (btnSpesifik) {
            btnSpesifik.style.background = '#8e44ad';
            btnSpesifik.style.color = '#ffffff';
            btnSpesifik.style.border = 'none';
            btnSpesifik.style.boxShadow = '0 2px 6px rgba(142,68,173,0.3)';
        }
        if (btnAcak) {
            btnAcak.style.background = '#ffffff';
            btnAcak.style.color = '#475569';
            btnAcak.style.border = '1px solid #cbd5e1';
            btnAcak.style.boxShadow = 'none';
        }
        if (viewAcak) viewAcak.style.display = 'none';
        if (viewSpesifik) viewSpesifik.style.display = 'flex';
    }
};

window.updateAmbilSoalMapel = function() {
    let kelas = document.getElementById('ambil-soal-kelas').value;
    let selMapel = document.getElementById('ambil-soal-mapel');
    let bank = window.adminBankLatihanData || {};
    let mapelSet = new Set();

    Object.values(bank).forEach(function(item) { if (item && item.kelas === kelas) mapelSet.add(item.mapel); });
    let htmlM = '<option value="">-- Pilih Mapel --</option>';
    Array.from(mapelSet).sort().forEach(function(m) { htmlM += '<option value="' + m + '">' + m + '</option>'; });
    selMapel.innerHTML = htmlM;
    document.getElementById('ambil-soal-bab-container').innerHTML = '';
    let boxTopik = document.getElementById('ambil-soal-topik-box');
    if (boxTopik) boxTopik.style.display = 'none';
    let contTopik = document.getElementById('ambil-soal-topik-container');
    if (contTopik) contTopik.innerHTML = '';
    window.updateInfoStokTarikSoal();
};

window.updateAmbilSoalBab = function() {
    let kelas = document.getElementById('ambil-soal-kelas').value;
    let mapel = document.getElementById('ambil-soal-mapel').value;
    let container = document.getElementById('ambil-soal-bab-container');

    let bank = window.adminBankLatihanData || {};
    let babSet = new Set();

    Object.values(bank).forEach(function(item) {
        if (item && item.kelas === kelas && item.mapel === mapel && item.bab) babSet.add(item.bab);
    });

    let htmlB = '';
    Array.from(babSet).sort().forEach(function(b) {
        let safeVal = b.replace(/"/g, '&quot;');
        htmlB += '<label style="cursor:pointer; display:flex; gap:8px; font-size:13px; align-items:center;">' +
                    '<input type="checkbox" class="chk-ambil-bab" value="' + safeVal + '" onchange="window.updateAmbilSoalTopik()"> ' + b +
                 '</label>';
    });
    container.innerHTML = htmlB || '<span style="font-size:12px; color:#888;">Tidak ada bab tersedia.</span>';
    window.updateAmbilSoalTopik();
};

window.updateAmbilSoalTopik = function() {
    let kelas = document.getElementById('ambil-soal-kelas').value;
    let mapel = document.getElementById('ambil-soal-mapel').value;
    let selectedBabs = Array.from(document.querySelectorAll('.chk-ambil-bab:checked')).map(function(el) { return el.value; });
    let prevCheckedTopiks = new Set(Array.from(document.querySelectorAll('.chk-ambil-topik:checked')).map(function(el) { return el.value; }));

    let boxTopik = document.getElementById('ambil-soal-topik-box');
    let contTopik = document.getElementById('ambil-soal-topik-container');
    if (!boxTopik || !contTopik) {
        window.updateInfoStokTarikSoal();
        return;
    }

    if (selectedBabs.length === 0) {
        boxTopik.style.display = 'none';
        contTopik.innerHTML = '';
        window.updateInfoStokTarikSoal();
        return;
    }

    let bank = window.adminBankLatihanData || {};
    let topikMap = {};
    let adaTopikNonUmum = false;

    Object.values(bank).forEach(function(item) {
        if (!item || item.kelas !== kelas || item.mapel !== mapel || !selectedBabs.includes(item.bab)) return;
        let tName = (typeof window.normalisasiTopikLatihan === 'function')
            ? window.normalisasiTopikLatihan(item.topik)
            : (String(item.topik || '').trim() || 'Umum');
        if (tName !== 'Umum') adaTopikNonUmum = true;

        let pairKey = item.bab + '||' + tName;
        let arrS = Array.isArray(item.soal) ? item.soal : Object.values(item.soal || {});
        if (!topikMap[pairKey]) {
            topikMap[pairKey] = { key: pairKey, bab: item.bab, topik: tName, count: 0 };
        }
        topikMap[pairKey].count += arrS.length;
    });

    let daftarTopik = Object.values(topikMap).sort(function(a, b) {
        let cmpB = a.bab.localeCompare(b.bab);
        if (cmpB !== 0) return cmpB;
        if (a.topik === 'Umum') return 1;
        if (b.topik === 'Umum') return -1;
        return a.topik.localeCompare(b.topik);
    });

    if (!adaTopikNonUmum && daftarTopik.length <= 1) {
        boxTopik.style.display = 'none';
        contTopik.innerHTML = '';
        window.updateInfoStokTarikSoal();
        return;
    }

    boxTopik.style.display = 'block';
    let showBabPrefix = selectedBabs.length > 1;
    let htmlT = '';
    daftarTopik.forEach(function(tp) {
        let safeVal = tp.key.replace(/"/g, '&quot;');
        let checkedAttr = prevCheckedTopiks.has(tp.key) ? ' checked' : '';
        let labelTampil = (showBabPrefix ? (tp.bab + ' • ') : '') + tp.topik + ' (' + tp.count + ')';
        htmlT += '<label style="cursor:pointer; display:inline-flex; gap:6px; align-items:center; background:#ffffff; border:1px solid #a7f3d0; padding:4px 9px; border-radius:14px; font-size:12px; font-weight:600; color:#065f46;">' +
                    '<input type="checkbox" class="chk-ambil-topik" value="' + safeVal + '"' + checkedAttr + ' style="accent-color:#047857; cursor:pointer;" onchange="window.updateInfoStokTarikSoal()"> ' + labelTampil +
                 '</label>';
    });
    contTopik.innerHTML = htmlT;
    window.updateInfoStokTarikSoal();
};

window.resetCentangTopikAmbilSoal = function() {
    document.querySelectorAll('.chk-ambil-topik').forEach(function(cb) { cb.checked = false; });
    window.updateInfoStokTarikSoal();
};

window.updateInfoStokTarikSoal = function() {
    let kelas = document.getElementById('ambil-soal-kelas').value;
    let mapel = document.getElementById('ambil-soal-mapel').value;
    let selectedBabs = Array.from(document.querySelectorAll('.chk-ambil-bab:checked')).map(function(el) { return el.value; });
    let selectedTopiks = Array.from(document.querySelectorAll('.chk-ambil-topik:checked')).map(function(el) { return el.value; });
    let pakaiFilterTopik = selectedTopiks.length > 0;

    let statusTopikEl = document.getElementById('ambil-soal-topik-status');
    if (statusTopikEl) {
        statusTopikEl.innerText = pakaiFilterTopik ? (selectedTopiks.length + ' Topik Dipilih') : 'Semua Topik';
    }

    let stok = {
        PG: { C1: 0, C2: 0, HOTS: 0 },
        PGK: { C1: 0, C2: 0, HOTS: 0 },
        IS: { C1: 0, C2: 0, HOTS: 0 },
        Essay: { C1: 0, C2: 0, HOTS: 0 }
    };

    let bank = window.adminBankLatihanData || {};
    Object.values(bank).forEach(function(item) {
        if (item && item.kelas === kelas && item.mapel === mapel && selectedBabs.includes(item.bab)) {
            if (pakaiFilterTopik) {
                let tName = (typeof window.normalisasiTopikLatihan === 'function')
                    ? window.normalisasiTopikLatihan(item.topik)
                    : (String(item.topik || '').trim() || 'Umum');
                if (!selectedTopiks.includes(item.bab + '||' + tName)) return;
            }

            let diff = (item.kesulitan || 'C1').trim().toUpperCase();
            if (!['C1', 'C2', 'HOTS'].includes(diff)) diff = 'C1';

            let arrSoal = Array.isArray(item.soal) ? item.soal : Object.values(item.soal || {});
            arrSoal.forEach(function(q) {
                let tipeQ = (q.type || q.tipe || 'PG').toUpperCase();
                if (tipeQ === 'ISIAN' || tipeQ === 'SHORT_ANSWER') tipeQ = 'IS';
                if (tipeQ === 'ESAI') tipeQ = 'ESSAY';

                if (stok[tipeQ] && stok[tipeQ][diff] !== undefined) {
                    stok[tipeQ][diff]++;
                }
            });
        }
    });

    ['PG', 'PGK', 'IS', 'Essay'].forEach(function(tipe) {
        let idTipe = tipe.toLowerCase();
        let el = document.getElementById('stok-' + idTipe);
        if (el) el.innerHTML = stok[tipe].C1 + ' C1 | ' + stok[tipe].C2 + ' C2 | ' + stok[tipe].HOTS + ' HOTS';
    });
};

window.resetAmbilSoalPersen = function() {
    ['pg', 'pgk', 'is', 'es'].forEach(function(tipe) {
        ['c1', 'c2', 'hots'].forEach(function(diff) {
            let inp = document.getElementById('tarik-' + tipe + '-' + diff);
            if (inp) inp.value = "0";
        });
    });
    window.updateInfoStokTarikSoal();
};

// FUNGSI PEMBANTU: MEMASUKKAN KUMPULAN SOAL KE KUIS INLINE ATAU EDITOR UJIAN
window.masukkanSoalKeTargetAmbil = function(hasilSoalKumpulan, pesanSukses) {
    if (!Array.isArray(hasilSoalKumpulan) || hasilSoalKumpulan.length === 0) return;

    if (window.isTarikKeKuisInline && window.targetQuizBlockIndex >= 0) {
        let blokKuis = window.contentBlocksData[window.targetQuizBlockIndex];
        if (!blokKuis.questions) blokKuis.questions = [];

        let finalInlineArr = hasilSoalKumpulan.map(function(q) {
            let nQ = Object.assign({}, q);
            let t = (nQ.type || nQ.tipe || 'PG').toUpperCase();
            nQ.type = (t === 'IS' || t === 'ISIAN' || t === 'SHORT_ANSWER') ? 'short_answer' : (t === 'ESSAY' || t === 'ESAI' ? 'essay' : (t === 'PGK' ? 'pgk' : 'mc'));
            nQ.options = nQ.options ? nQ.options.map(function(o) { return (typeof o === 'object' ? o.text : o); }) : [];

            if (nQ.type === 'short_answer' || nQ.type === 'essay') {
                nQ.correctAnswers = Array.isArray(nQ.correct) ? nQ.correct : [nQ.correct];
            } else if (nQ.type === 'pgk') {
                nQ.correctIndices = [];
                let nHuruf = window.normalisasiKunciPGK(nQ.correct, nQ.options);
                nHuruf.forEach(function(h) {
                    let idx = h.toUpperCase().charCodeAt(0) - 65;
                    if (idx >= 0 && idx < 10) nQ.correctIndices.push(idx);
                });
            } else {
                let kStr = (nQ.correct && nQ.correct[0]) ? nQ.correct[0].toUpperCase() : 'A';
                nQ.correctIndex = kStr.charCodeAt(0) - 65;
            }
            return nQ;
        });

        blokKuis.questions.push.apply(blokKuis.questions, finalInlineArr);
        window.tutupModal('modal-ambil-soal-ujian');
        window.renderBlocks();
        if (window.simpanKeDB) window.simpanKeDB();
        alert(pesanSukses);
    } else {
        let textArea = document.getElementById('admin-bu-text');
        let convertedText = window.konversiSoalKeTeksMentah(hasilSoalKumpulan);

        convertedText = convertedText.split(/\n\n(?=Soal:)/).join('\n\n---\n\n');

        if (textArea && textArea.value.trim() !== "") textArea.value += "\n\n---\n\n" + convertedText;
        else if (textArea) textArea.value = convertedText;

        window.tempSoalUjianParsed.push.apply(window.tempSoalUjianParsed, hasilSoalKumpulan);
        window.analisisSoalOtomatis();
        window.tutupModal('modal-ambil-soal-ujian');

        if (window.selectedBankUjianName && window.adminBankUjianData[window.selectedBankUjianName]) {
            window.adminBankUjianData[window.selectedBankUjianName].soal = window.tempSoalUjianParsed;
            window.adminBankUjianData[window.selectedBankUjianName].bobot = window.tempBobotUjian;
            if (typeof window.simpanBankUjianKeDB === "function") window.simpanBankUjianKeDB();
        }
        alert(pesanSukses);
    }
};

window.eksekusiTarikSoalKeUjian = function() {
    let kelas = document.getElementById('ambil-soal-kelas').value;
    let mapel = document.getElementById('ambil-soal-mapel').value;
    let selectedBabs = Array.from(document.querySelectorAll('.chk-ambil-bab:checked')).map(function(el) { return el.value; });
    let selectedTopiks = Array.from(document.querySelectorAll('.chk-ambil-topik:checked')).map(function(el) { return el.value; });
    let pakaiFilterTopik = selectedTopiks.length > 0;

    if (selectedBabs.length === 0) return alert("Pilih minimal 1 Bab materi!");

    let bank = window.adminBankLatihanData || {};
    let hasilSoalKumpulan = [];
    let poolSoal = {
        PG: { C1: [], C2: [], HOTS: [] },
        PGK: { C1: [], C2: [], HOTS: [] },
        IS: { C1: [], C2: [], HOTS: [] },
        Essay: { C1: [], C2: [], HOTS: [] }
    };

    Object.values(bank).forEach(function(item) {
        if (item && item.kelas === kelas && item.mapel === mapel && selectedBabs.includes(item.bab)) {
            if (pakaiFilterTopik) {
                let tName = (typeof window.normalisasiTopikLatihan === 'function')
                    ? window.normalisasiTopikLatihan(item.topik)
                    : (String(item.topik || '').trim() || 'Umum');
                if (!selectedTopiks.includes(item.bab + '||' + tName)) return;
            }

            let diff = (item.kesulitan || 'C1').trim().toUpperCase();
            if (!['C1', 'C2', 'HOTS'].includes(diff)) diff = 'C1';

            let arrSoal = Array.isArray(item.soal) ? item.soal : Object.values(item.soal || {});

            arrSoal.forEach(function(q) {
                let tipeQ = (q.type || q.tipe || 'PG').toUpperCase();
                if (tipeQ === 'ISIAN' || tipeQ === 'SHORT_ANSWER') tipeQ = 'IS';
                if (tipeQ === 'ESAI') tipeQ = 'ESSAY';

                if (poolSoal[tipeQ] && poolSoal[tipeQ][diff]) {
                    poolSoal[tipeQ][diff].push(q);
                }
            });
        }
    });

    let peringatanStok = [];
    let totalDitarik = 0;

    ['PG', 'PGK', 'IS', 'Essay'].forEach(function(tipe) {
        let idTipe = tipe.toLowerCase();
        ['C1', 'C2', 'HOTS'].forEach(function(diff) {
            let inputId = 'tarik-' + (idTipe === 'essay' ? 'es' : idTipe) + '-' + diff.toLowerCase();
            let inputEl = document.getElementById(inputId);
            let jmlMinta = inputEl ? parseInt(inputEl.value) || 0 : 0;

            if (jmlMinta > 0) {
                let tersedia = poolSoal[tipe][diff].sort(function() { return Math.random() - 0.5; });
                if (tersedia.length < jmlMinta) {
                    peringatanStok.push('- ' + tipe + ' (' + diff + '): Diminta ' + jmlMinta + ', tersedia ' + tersedia.length);
                }
                let ditarik = tersedia.slice(0, jmlMinta);
                hasilSoalKumpulan.push.apply(hasilSoalKumpulan, ditarik);
                totalDitarik += ditarik.length;
            }
        });
    });

    if (totalDitarik === 0) return alert("Anda belum menentukan jumlah soal yang ingin ditarik (atau semua diisi 0)!");

    hasilSoalKumpulan.sort(function() { return Math.random() - 0.5; });

    let namaTarget = window.isTarikKeKuisInline ? "Kuis Inline" : "editor";
    let pesan = peringatanStok.length > 0
        ? '⚠️ Berhasil menarik ' + totalDitarik + ' soal ke ' + namaTarget + '.\n\nStok tidak mencukupi untuk kategori berikut:\n' + peringatanStok.join('\n')
        : '✅ Berhasil menarik tepat ' + totalDitarik + ' soal ke ' + namaTarget + ' secara acak!';

    window.masukkanSoalKeTargetAmbil(hasilSoalKumpulan, pesan);
};

// =========================================================================
// LOGIKA MODE 2: AMBIL SOAL SPESIFIK (FILTER DROPDOWN & CENTANG PER SOAL)
// =========================================================================
window.updateSpesifikSoalMapel = function() {
    let kelas = document.getElementById('spesifik-soal-kelas').value;
    let selMapel = document.getElementById('spesifik-soal-mapel');
    let selBab = document.getElementById('spesifik-soal-bab');
    let selTopik = document.getElementById('spesifik-soal-topik');
    let selKes = document.getElementById('spesifik-soal-kesulitan');

    if (!kelas) {
        selMapel.innerHTML = '<option value="">-- Tunggu Kelas --</option>';
        selBab.innerHTML = '<option value="">-- Tunggu Mapel --</option>';
        if (selTopik) selTopik.innerHTML = '<option value="SEMUA">-- Tunggu Bab --</option>';
        selKes.innerHTML = '<option value="">-- Tunggu Mapel --</option>';
        window.renderDaftarSoalSpesifik();
        return;
    }

    let bank = window.adminBankLatihanData || {};
    let mapelSet = new Set();
    Object.values(bank).forEach(function(item) {
        if (item && item.kelas === kelas && item.mapel) mapelSet.add(item.mapel);
    });

    let htmlM = '<option value="">-- Pilih Mapel --</option>';
    Array.from(mapelSet).sort().forEach(function(m) {
        htmlM += '<option value="' + m + '">' + m + '</option>';
    });
    selMapel.innerHTML = htmlM;
    selBab.innerHTML = '<option value="">-- Tunggu Mapel --</option>';
    if (selTopik) selTopik.innerHTML = '<option value="SEMUA">-- Tunggu Bab --</option>';
    selKes.innerHTML = '<option value="">-- Tunggu Mapel --</option>';
    window.renderDaftarSoalSpesifik();
};

window.updateSpesifikSoalBabDanLevel = function() {
    let kelas = document.getElementById('spesifik-soal-kelas').value;
    let mapel = document.getElementById('spesifik-soal-mapel').value;
    let selBab = document.getElementById('spesifik-soal-bab');
    let selTopik = document.getElementById('spesifik-soal-topik');
    let selKes = document.getElementById('spesifik-soal-kesulitan');

    if (!kelas || !mapel) {
        selBab.innerHTML = '<option value="">-- Tunggu Mapel --</option>';
        if (selTopik) selTopik.innerHTML = '<option value="SEMUA">-- Tunggu Bab --</option>';
        selKes.innerHTML = '<option value="">-- Tunggu Mapel --</option>';
        window.renderDaftarSoalSpesifik();
        return;
    }

    let bank = window.adminBankLatihanData || {};
    let babSet = new Set();
    let levelSet = new Set();

    Object.values(bank).forEach(function(item) {
        if (item && item.kelas === kelas && item.mapel === mapel) {
            if (item.bab) babSet.add(item.bab);
            if (item.kesulitan) levelSet.add(String(item.kesulitan).toUpperCase().trim());
        }
    });

    let htmlBab = '<option value="SEMUA">📚 Semua Bab (' + babSet.size + ' Bab)</option>';
    Array.from(babSet).sort().forEach(function(b) {
        htmlBab += '<option value="' + b.replace(/"/g, '&quot;') + '">' + b + '</option>';
    });
    selBab.innerHTML = htmlBab;

    let urutanLvl = ['C1', 'C2', 'HOTS'];
    let htmlKes = '<option value="SEMUA">⚡ Semua Tingkat (C1, C2, HOTS)</option>';
    urutanLvl.forEach(function(lvl) {
        if (levelSet.has(lvl)) {
            htmlKes += '<option value="' + lvl + '">Tingkat ' + lvl + '</option>';
        }
    });
    selKes.innerHTML = htmlKes;

    window.onUbahBabSpesifikSoal();
};

window.onUbahBabSpesifikSoal = function() {
    let kelas = document.getElementById('spesifik-soal-kelas') ? document.getElementById('spesifik-soal-kelas').value : '';
    let mapel = document.getElementById('spesifik-soal-mapel') ? document.getElementById('spesifik-soal-mapel').value : '';
    let bab = document.getElementById('spesifik-soal-bab') ? document.getElementById('spesifik-soal-bab').value : '';
    let selTopik = document.getElementById('spesifik-soal-topik');

    if (selTopik) {
        if (!kelas || !mapel) {
            selTopik.innerHTML = '<option value="SEMUA">-- Tunggu Bab --</option>';
        } else {
            let bank = window.adminBankLatihanData || {};
            let topikSet = new Set();
            Object.values(bank).forEach(function(item) {
                if (!item || item.kelas !== kelas || item.mapel !== mapel) return;
                if (bab && bab !== 'SEMUA' && item.bab !== bab) return;
                let tName = (typeof window.normalisasiTopikLatihan === 'function')
                    ? window.normalisasiTopikLatihan(item.topik)
                    : (String(item.topik || '').trim() || 'Umum');
                topikSet.add(tName);
            });

            let daftarT = Array.from(topikSet).sort(function(a, b) {
                if (a === 'Umum') return 1;
                if (b === 'Umum') return -1;
                return a.localeCompare(b);
            });

            let htmlT = '<option value="SEMUA">📌 Semua Topik' + (daftarT.length > 1 ? (' (' + daftarT.length + ')') : '') + '</option>';
            daftarT.forEach(function(t) {
                htmlT += '<option value="' + t.replace(/"/g, '&quot;') + '">' + t + '</option>';
            });
            selTopik.innerHTML = htmlT;
        }
    }

    window.renderDaftarSoalSpesifik();
};

window.renderDaftarSoalSpesifik = function() {
    let kelas = document.getElementById('spesifik-soal-kelas') ? document.getElementById('spesifik-soal-kelas').value : '';
    let mapel = document.getElementById('spesifik-soal-mapel') ? document.getElementById('spesifik-soal-mapel').value : '';
    let bab = document.getElementById('spesifik-soal-bab') ? document.getElementById('spesifik-soal-bab').value : '';
    let topik = document.getElementById('spesifik-soal-topik') ? document.getElementById('spesifik-soal-topik').value : 'SEMUA';
    let kesulitan = document.getElementById('spesifik-soal-kesulitan') ? document.getElementById('spesifik-soal-kesulitan').value : '';
    let container = document.getElementById('spesifik-daftar-soal-container');
    let infoTampil = document.getElementById('spesifik-info-jumlah-tampil');

    if (!container) return;

    if (!kelas || !mapel || !kesulitan) {
        window.currentSpesifikRenderedList = [];
        if (infoTampil) infoTampil.innerText = '0';
        container.innerHTML = '<div style="text-align:center; padding:35px 15px; color:#7f8c8d; font-size:13px;">Silakan pilih <b>Kelas</b>, <b>Mapel</b>, dan <b>Tingkat Kesulitan</b> di atas untuk membuka daftar soal.</div>';
        window.perbaruiCounterSoalSpesifik();
        return;
    }

    let bank = window.adminBankLatihanData || {};
    let daftarTampil = [];

    Object.keys(bank).sort().forEach(function(bankKey) {
        let item = bank[bankKey];
        if (!item || item.kelas !== kelas || item.mapel !== mapel) return;
        if (bab && bab !== 'SEMUA' && item.bab !== bab) return;

        let topikItem = (typeof window.normalisasiTopikLatihan === 'function')
            ? window.normalisasiTopikLatihan(item.topik)
            : (String(item.topik || '').trim() || 'Umum');
        if (topik && topik !== 'SEMUA' && topikItem !== topik) return;

        let lvlItem = String(item.kesulitan || 'C1').toUpperCase().trim();
        if (kesulitan !== 'SEMUA' && lvlItem !== kesulitan) return;

        let arrSoal = Array.isArray(item.soal) ? item.soal : Object.values(item.soal || {});
        arrSoal.forEach(function(q, qIdx) {
            if (!q || !q.question) return;
            let uniqueId = bankKey + '__' + qIdx;
            daftarTampil.push({
                uid: uniqueId,
                bab: item.bab || '-',
                topik: topikItem,
                kesulitan: lvlItem,
                soalObj: q
            });
        });
    });

    window.currentSpesifikRenderedList = daftarTampil;
    if (infoTampil) infoTampil.innerText = String(daftarTampil.length);

    if (daftarTampil.length === 0) {
        container.innerHTML = '<div style="text-align:center; padding:35px 15px; color:#e67e22; font-weight:bold; font-size:13px;">Tidak ada soal yang ditemukan untuk filter ini.</div>';
        window.perbaruiCounterSoalSpesifik();
        return;
    }

    let html = '';
    daftarTampil.forEach(function(entry, idx) {
        let q = entry.soalObj;
        let isChecked = Boolean(window.selectedSoalSpesifikMap[entry.uid]);
        let tipeQ = (q.type || q.tipe || 'PG').toUpperCase();
        if (tipeQ === 'ISIAN' || tipeQ === 'SHORT_ANSWER') tipeQ = 'IS';
        if (tipeQ === 'ESAI') tipeQ = 'Essay';

        let warnaTipe = tipeQ === 'PG' ? '#3498db' : (tipeQ === 'PGK' ? '#8e44ad' : (tipeQ === 'IS' ? '#f39c12' : '#e67e22'));
        let warnaLvl = entry.kesulitan === 'C1' ? '#27ae60' : (entry.kesulitan === 'C2' ? '#d35400' : '#c0392b');

        let opsiHtml = '';
        if (Array.isArray(q.options) && q.options.length > 0 && tipeQ !== 'IS' && tipeQ !== 'Essay') {
            opsiHtml = '<div style="margin-top:6px; display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:4px; font-size:11px; color:#475569; background:#f8fafc; padding:6px 8px; border-radius:6px; border:1px solid #e2e8f0;">';
            q.options.forEach(function(o, oIdx) {
                let lbl = (typeof o === 'object' && o.label) ? o.label : String.fromCharCode(65 + oIdx);
                let txt = (typeof o === 'object' && o.text !== undefined) ? o.text : String(o || '');
                opsiHtml += '<div><b>' + lbl + '.</b> ' + txt + '</div>';
            });
            opsiHtml += '</div>';
        }

        let kunciArr = Array.isArray(q.correct) ? q.correct : (q.correct ? [q.correct] : []);
        let kunciStr = kunciArr.length > 0 ? kunciArr.join(', ') : '-';
        let safeUid = entry.uid.replace(/'/g, "\\'");

        let borderCard = isChecked ? '2px solid #8e44ad' : '1px solid #cbd5e1';
        let bgCard = isChecked ? '#faf5ff' : '#ffffff';
        let badgeTopikHtml = (entry.topik && entry.topik !== 'Umum')
            ? '<span style="background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; padding:1px 7px; border-radius:4px; font-size:10px; font-weight:bold;">📌 ' + entry.topik + '</span>'
            : '';

        html +=
            '<label id="card-spesifik-' + entry.uid + '" style="display:flex; align-items:flex-start; gap:12px; background:' + bgCard + '; border:' + borderCard + '; border-radius:8px; padding:12px; cursor:pointer; transition:0.15s;">' +
                '<input type="checkbox" class="chk-item-soal-spesifik" data-uid="' + entry.uid + '" ' + (isChecked ? 'checked' : '') + ' style="width:19px; height:19px; margin-top:2px; cursor:pointer; accent-color:#8e44ad; flex-shrink:0;" onchange="window.togglePilihSatuSoalSpesifik(\'' + safeUid + '\', this.checked)">' +
                '<div style="flex:1; min-width:0;">' +
                    '<div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:5px;">' +
                        '<span style="font-weight:800; font-size:12px; color:#1e293b;">#' + (idx + 1) + '</span>' +
                        '<span style="background:' + warnaTipe + '; color:white; padding:1px 7px; border-radius:4px; font-size:10px; font-weight:bold;">' + tipeQ + '</span>' +
                        '<span style="background:' + warnaLvl + '; color:white; padding:1px 7px; border-radius:4px; font-size:10px; font-weight:bold;">' + entry.kesulitan + '</span>' +
                        '<span style="background:#eaf2f8; color:#2980b9; padding:1px 7px; border-radius:4px; font-size:10px; font-weight:bold;">📖 ' + entry.bab + '</span>' +
                        badgeTopikHtml +
                        '<span style="font-size:11px; color:#16a085; font-weight:bold; margin-left:auto;">🔑 Kunci: ' + kunciStr + '</span>' +
                    '</div>' +
                    '<div style="font-size:13px; color:#1e293b; line-height:1.45; font-weight:600;">' + q.question + '</div>' +
                    opsiHtml +
                '</div>' +
            '</label>';
    });

    container.innerHTML = html;
    window.perbaruiCounterSoalSpesifik();
};

window.togglePilihSatuSoalSpesifik = function(uid, isChecked) {
    let found = (window.currentSpesifikRenderedList || []).find(function(item) {
        return item.uid === uid;
    });

    if (isChecked && found) {
        window.selectedSoalSpesifikMap[uid] = found.soalObj;
    } else {
        delete window.selectedSoalSpesifikMap[uid];
    }

    let cardEl = document.getElementById('card-spesifik-' + uid);
    if (cardEl) {
        cardEl.style.border = isChecked ? '2px solid #8e44ad' : '1px solid #cbd5e1';
        cardEl.style.background = isChecked ? '#faf5ff' : '#ffffff';
    }

    window.perbaruiCounterSoalSpesifik();
};

window.toggleCentangSemuaSoalSpesifik = function(centang) {
    let list = window.currentSpesifikRenderedList || [];
    if (list.length === 0) return;

    list.forEach(function(item) {
        if (centang) {
            window.selectedSoalSpesifikMap[item.uid] = item.soalObj;
        } else {
            delete window.selectedSoalSpesifikMap[item.uid];
        }
    });

    window.renderDaftarSoalSpesifik();
};

window.resetPilihanSoalSpesifik = function() {
    window.selectedSoalSpesifikMap = {};
    window.renderDaftarSoalSpesifik();
};

window.perbaruiCounterSoalSpesifik = function() {
    let jml = Object.keys(window.selectedSoalSpesifikMap || {}).length;
    let infoEl = document.getElementById('spesifik-info-jumlah-terpilih');
    if (infoEl) infoEl.innerText = String(jml);

    let btnEl = document.getElementById('btn-eksekusi-ambil-spesifik');
    if (btnEl) {
        btnEl.innerText = '📥 Ambil Soal (' + jml + ' Terpilih) 🚀';
        btnEl.style.opacity = jml > 0 ? '1' : '0.75';
    }
};

window.eksekusiAmbilSoalSpesifik = function() {
    let keys = Object.keys(window.selectedSoalSpesifikMap || {});
    if (keys.length === 0) {
        return alert("⚠️ Centang minimal 1 soal dari daftar di atas terlebih dahulu!");
    }

    let hasilSoalKumpulan = keys.map(function(k) {
        return window.selectedSoalSpesifikMap[k];
    }).filter(Boolean);

    let namaTarget = window.isTarikKeKuisInline ? "Kuis Inline" : "editor Manajer Ujian";
    let pesan = '✅ Berhasil mengambil ' + hasilSoalKumpulan.length + ' soal spesifik pilihan Anda ke ' + namaTarget + '!';

    window.masukkanSoalKeTargetAmbil(hasilSoalKumpulan, pesan);
};

window.ekstrakSoalLokalRegex = function(text) {
    let lines = text.split('\n').map(function(l) { return l.trim(); }).filter(function(l) { return l.length > 0; });
    let finalOutput = "";
    let currentMode = null;
    let hasOptions = false;

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i];

        let qMatch = line.match(/^(\d+)[\.\)]\s+(.*)/);
        if (qMatch) {
            if (finalOutput !== "") finalOutput += "\n\n---\n\n";
            finalOutput += "Soal: " + qMatch[2];
            currentMode = 'Q';
            hasOptions = false;
            continue;
        }

        if (!currentMode) continue;

        let optMatch = line.match(/^([A-Ea-e])[\.\)]\s+(.*)/);
        if (optMatch) {
            finalOutput += "\n" + optMatch[1].toUpperCase() + ". " + optMatch[2];
            currentMode = 'O';
            hasOptions = true;
            continue;
        }

        let keyMatch = line.match(/^(?:Kunci|Jawaban)\s*:\s*(.*)/i);
        if (keyMatch) {
            if (!hasOptions) {
                finalOutput += "\nTipe: IS";
            }
            finalOutput += "\nKunci: " + keyMatch[1].toUpperCase();
            currentMode = 'K';
            continue;
        }

        let expMatch = line.match(/^Pembahasan\s*:\s*(.*)/i);
        if (expMatch) {
            finalOutput += "\nPembahasan: " + expMatch[1];
            currentMode = 'P';
            continue;
        }

        if (currentMode === 'Q') {
            finalOutput += "<br>" + line;
        } else if (currentMode === 'O' || currentMode === 'K' || currentMode === 'P') {
            finalOutput += " " + line;
        }
    }
    return finalOutput;
};

window.prosesUploadSoalLokal = async function(inputElem) {
    let file = inputElem.files[0];
    if (!file) return;

    let btnUpload = inputElem.nextElementSibling;
    let oldBtnText = btnUpload.innerText;
    btnUpload.innerText = "⏳ Membaca Dokumen...";
    btnUpload.disabled = true;

    try {
        let extractedText = "";

        if (file.name.toLowerCase().endsWith(".pdf")) {
            if (!window.pdfjsLib) throw new Error("Mesin PDF.js belum siap, tunggu beberapa detik.");
            let arrayBuffer = await file.arrayBuffer();
            let pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            for (let i = 1; i <= pdf.numPages; i++) {
                let page = await pdf.getPage(i);
                let content = await page.getTextContent();
                extractedText += content.items.map(function(item) { return item.str; }).join(" ") + "\n";
            }
        } else if (file.name.toLowerCase().endsWith(".docx")) {
            if (!window.mammoth) throw new Error("Mesin Mammoth.js belum siap, tunggu beberapa detik.");
            let arrayBuffer = await file.arrayBuffer();
            let result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });
            extractedText = result.value;
        } else {
            throw new Error("Format file tidak didukung. Harap upload .pdf atau .docx");
        }

        if (extractedText.trim().length < 10) throw new Error("Teks dalam dokumen kosong atau tidak terbaca.");

        btnUpload.innerText = "⚙️ Menyusun Soal...";

        let finalOutput = window.ekstrakSoalLokalRegex(extractedText);

        if (finalOutput.trim() === "") throw new Error("Gagal mengenali format. Pastikan dokumen memiliki Nomor Soal (1.), Opsi (A.), dan Kunci:.");

        let textArea = document.getElementById('admin-bu-text');
        if (textArea.value.trim() !== "") textArea.value += "\n\n---\n\n" + finalOutput;
        else textArea.value = finalOutput;

        window.analisisSoalOtomatis();
        alert("✅ Ekstraksi dokumen berhasil! Soal telah masuk ke dalam editor.");

    } catch (err) {
        console.error(err);
        alert("❌ Error: " + err.message);
    } finally {
        btnUpload.innerText = oldBtnText;
        btnUpload.disabled = false;
        inputElem.value = "";
    }
};

// =========================================================================
// 6. OBSERVER MODAL MANAJER UJIAN & MANAJER LATIHAN
// =========================================================================
document.addEventListener("DOMContentLoaded", function() {
    let modalMU = document.getElementById('modal-manajer-ujian');
    if (modalMU) {
        let obsMU = new MutationObserver(function(mutations) {
            mutations.forEach(function(m) {
                if (m.target.id === 'modal-manajer-ujian' && m.target.style.display === 'flex') {
                    window.renderManajerUjian();
                }
            });
        });
        obsMU.observe(modalMU, { attributes: true, attributeFilter: ['style'] });
    }

    let modalMS = document.getElementById('modal-manajer-soal');
    if (modalMS) {
        let obsMS = new MutationObserver(function(mutations) {
            mutations.forEach(function(m) {
                if (m.target.id === 'modal-manajer-soal' && m.target.style.display === 'flex') {
                    window.renderManajerSoal();
                    window.muatPengaturanLatihanDariServer(false);
                }
            });
        });
        obsMS.observe(modalMS, { attributes: true, attributeFilter: ['style'] });
    }
});