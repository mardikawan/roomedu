/* =========================================================================
   MODUL PRINTER UNIVERSAL SOAL & LEMBAR JAWABAN SISWA (PDF & WORD):
   - Mendukung Cetak dari Bank Ujian, Bank Latihan, Kuis Inline, & Ruang Latihan
   - Opsi Format Kop SBD vs Format Umum (Jarak Enter Kustom)
   - Generator Lembar Jawaban Siswa (LJK) Otomatis Mengikuti Jumlah PG & Isian
   ========================================================================= */

window.bersihkanTeksSoalCetak = function(teks) {
    let s = String(teks || '').trim();
    s = s.replace(/^\d+[\.\)]\s*/, '');
    while (s.toLowerCase().endsWith('<br>')) s = s.slice(0, -4).trim();
    return s;
};

window.normalisasiDataSoalUntukCetak = function(dataSoal) {
    return (dataSoal || []).filter(Boolean).map(function(q) {
        let rawType = String(q.type || q.tipe || 'PG').trim().toUpperCase();
        let tipe = 'PG';
        if (rawType === 'IS' || rawType === 'SHORT_ANSWER' || rawType === 'ISIAN' || rawType === 'ISIAN SINGKAT') {
            tipe = 'IS';
        } else if (rawType === 'ESSAY' || rawType === 'ESAI' || rawType === 'URAIAN') {
            tipe = 'Essay';
        } else if (rawType.indexOf('PGK') !== -1 || rawType.indexOf('KOMPLEKS') !== -1) {
            tipe = 'PGK';
        }

        let rawOpts = Array.isArray(q.options) ? q.options : [];
        let opsiBersih = rawOpts.map(function(opt, idx) {
            let labelAsli = typeof opt === 'object' ? String(opt.label || String.fromCharCode(65 + idx)).toUpperCase().trim() : String.fromCharCode(65 + idx);
            let teksAsli = typeof opt === 'object' ? String(opt.text !== undefined ? opt.text : '').trim() : String(opt || '').trim().replace(/^[A-Ea-e][\.\)]\s*/, '');
            return { label: labelAsli, text: teksAsli };
        });

        if (opsiBersih.length === 0 && tipe === 'PG') tipe = 'IS';

        let rawCorrect = q.correct || q.correctAnswers || q.kunci || [];
        if (typeof rawCorrect === 'string') rawCorrect = [rawCorrect];
        else if (!Array.isArray(rawCorrect)) rawCorrect = Object.values(rawCorrect);
        rawCorrect = rawCorrect.filter(function(c) { return c !== undefined && c !== null && String(c).trim() !== ''; });

        if (rawCorrect.length === 0) {
            if (Array.isArray(q.correctIndices) && q.correctIndices.length > 0) {
                rawCorrect = q.correctIndices.map(function(idx) { return String.fromCharCode(65 + Number(idx)); });
            } else if (typeof q.correctIndex === 'number' && !isNaN(q.correctIndex)) {
                rawCorrect = [String.fromCharCode(65 + q.correctIndex)];
            }
        }

        // Auto-deteksi PGK bila soal punya opsi dan kunci jawaban lebih dari 1 huruf (misal ["A","C"] atau "A, C")
        if (tipe === 'PG' && opsiBersih.length > 0) {
            let pecahanKunci = [];
            rawCorrect.forEach(function(item) {
                String(item).toUpperCase().split(/[,;|\s]+/).forEach(function(tok) {
                    let bersih = tok.replace(/[^A-E]/g, '');
                    if (bersih.length === 1 && pecahanKunci.indexOf(bersih) === -1) pecahanKunci.push(bersih);
                });
            });
            if (pecahanKunci.length > 1 || (Array.isArray(q.correctIndices) && q.correctIndices.length > 1)) {
                tipe = 'PGK';
                if (pecahanKunci.length > 1) rawCorrect = pecahanKunci.sort();
            }
        }

        let pembahasanBersih = String(q.explanation || q.pembahasan || '').trim();
        if (pembahasanBersih === 'Ketik pembahasan lengkap di sini...') pembahasanBersih = '';

        return {
            type: tipe,
            question: window.bersihkanTeksSoalCetak(q.question || q.soal || ''),
            options: opsiBersih,
            correct: rawCorrect,
            explanation: pembahasanBersih
        };
    });
};

// Spesifikasi LJK Sinkron (Dipakai Bersama oleh Printer & Scanner LJK)
window.LJK_LAYOUT_SPEC = {
    maxPgPerCol: 40,       // Maks. 40 nomor PG per kolom
    maxIsSplit: 20,        // Maks. 20 baris IS berdampingan dgn PG dalam 1 halaman
    maxIsFullPage: 20,     // Maks. 20 baris IS per halaman penuh agar kotak tetap lega
    isBoxesSplit: 20,      // 20 kotak huruf persegi per baris (berdampingan dgn PG)
    isBoxesFull: 20        // 20 kotak huruf persegi per baris (halaman penuh IS)
};

window.hitungKonfigurasiLayoutLJK = function(jmlPG, jmlIS) {
    let pg = Math.max(0, parseInt(jmlPG, 10) || 0);
    let is = Math.max(0, parseInt(jmlIS, 10) || 0);
    let spec = window.LJK_LAYOUT_SPEC;
    let pages = [];
    let startIsianNo = pg + 1;

    if (pg === 0 && is === 0) {
        return { pg: 0, is: 0, pages: [] };
    }

    // 1 Halaman Gabungan (PG kiri <= 40, IS kanan <= 25 dengan 16 kotak huruf)
    if (pg > 0 && pg <= spec.maxPgPerCol && is <= spec.maxIsSplit) {
        pages.push({
            mode: is > 0 ? 'split' : 'pg-single',
            pgLeft: { start: 1, end: pg, count: pg },
            pgRight: null,
            isBlock: is > 0 ? { start: startIsianNo, end: pg + is, count: is, boxes: spec.isBoxesSplit } : null
        });
        return { pg: pg, is: is, pages: pages };
    }

    // Halaman PG Terpisah (Kiri 40 + Kanan 40 = 80/halaman)
    let offsetPG = 0;
    while (offsetPG < pg) {
        let lStart = offsetPG + 1;
        let lEnd = Math.min(pg, offsetPG + spec.maxPgPerCol);
        let rStart = offsetPG + spec.maxPgPerCol + 1;
        let rEnd = Math.min(pg, offsetPG + spec.maxPgPerCol * 2);
        let hasRight = rEnd >= rStart;
        pages.push({
            mode: hasRight ? 'pg-double' : 'pg-single',
            pgLeft: { start: lStart, end: lEnd, count: lEnd - lStart + 1 },
            pgRight: hasRight ? { start: rStart, end: rEnd, count: rEnd - rStart + 1 } : null,
            isBlock: null
        });
        offsetPG += spec.maxPgPerCol * 2;
    }

    // Halaman IS Kotak-Kotak Penuh Terpisah (20 kotak/baris, maks. 30 baris/hal)
    let offsetIS = 0;
    while (offsetIS < is) {
        let chunk = Math.min(spec.maxIsFullPage, is - offsetIS);
        let cStart = startIsianNo + offsetIS;
        let cEnd = cStart + chunk - 1;
        pages.push({
            mode: 'is-full',
            pgLeft: null,
            pgRight: null,
            isBlock: { start: cStart, end: cEnd, count: chunk, boxes: spec.isBoxesFull }
        });
        offsetIS += chunk;
    }

    return { pg: pg, is: is, pages: pages };
};

window.ringkasanLayoutLJKOtomatis = function(jmlPG, jmlIS) {
    let cfg = window.hitungKonfigurasiLayoutLJK(jmlPG, jmlIS);
    if (cfg.pages.length === 0) return 'Belum ada baris PG maupun Isian yang dicetak.';

    return cfg.pages.map(function(p, idx) {
        let pref = 'Hal ' + (idx + 1) + ': ';
        if (p.mode === 'split') {
            return pref + 'Kiri PG No. ' + p.pgLeft.start + '–' + p.pgLeft.end +
                ' • Kanan IS Kotak (' + p.isBlock.boxes + ' huruf) No. ' + p.isBlock.start + '–' + p.isBlock.end;
        }
        if (p.mode === 'pg-double') {
            return pref + 'PG Kiri No. ' + p.pgLeft.start + '–' + p.pgLeft.end +
                ' & Kanan No. ' + p.pgRight.start + '–' + p.pgRight.end;
        }
        if (p.mode === 'pg-single') {
            return pref + 'PG No. ' + p.pgLeft.start + '–' + p.pgLeft.end;
        }
        return pref + 'IS Kotak Penuh (' + p.isBlock.boxes + ' huruf) No. ' + p.isBlock.start + '–' + p.isBlock.end;
    }).join(' | ') + '.';
};

window.bukaModalPilihOpsiExportSoal = function(format, judulPaket, jumlahPG, jumlahIS, onPilihCallback, jumlahEssay, infoExtra) {
    let oldModal = document.getElementById('modal-pilih-format-pdf');
    if (oldModal) oldModal.remove();

    let modal = document.createElement('div');
    modal.id = 'modal-pilih-format-pdf';
    modal.className = 'modal-overlay';
    modal.style.cssText = 'display:flex; z-index:10000100;';

    function tutup() {
        modal.remove();
        if (typeof window.sinkronkanKunciScrollModal === 'function') {
            window.sinkronkanKunciScrollModal();
        }
    }

    modal.onclick = function(e) {
        if (e.target === modal) tutup();
    };

    let isPDF = (format === 'pdf');
    let extra = infoExtra || {};
    let safeJudul = String(judulPaket || 'EVALUASI PEMBELAJARAN')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    let defPG = Math.max(0, parseInt(jumlahPG, 10) || 0);
    let defIS = Math.max(0, parseInt(jumlahIS, 10) || 0);
    let defEssay = Math.max(0, parseInt(jumlahEssay, 10) || 0);
    let defPGK = Math.max(0, parseInt(extra.jmlPGK, 10) || 0);
    let defPGOnly = Math.max(0, defPG - defPGK);
    let defOpsiPGK = (extra.opsiPGK === 4) ? 4 : 5;
    let isSemuaPGK = (defPGK > 0 && defPGOnly === 0 && defIS === 0);

    let savedEnterUmum = parseFloat(localStorage.getItem('pref_pdf_umum_enter'));
    let defEnterUmum = (!isNaN(savedEnterUmum) && savedEnterUmum >= 0 && savedEnterUmum <= 15) ? savedEnterUmum : 3;

    let formatSectionHtml = isPDF
        ? '<div style="display:flex; flex-direction:column; gap:6px;">' +
              '<div style="font-size:11.5px; font-weight:800; color:#334155;">1. Pilih Format Halaman Soal</div>' +
              '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">' +
                  '<label id="lbl-exp-sbd" style="display:flex; flex-direction:column; gap:4px; padding:10px; border-radius:10px; border:2px solid #0b3954; background:#eff6ff; color:#0b3954; cursor:pointer; font-family:Poppins,sans-serif;">' +
                      '<div style="display:flex; align-items:center; gap:6px; font-weight:800; font-size:13px;"><input type="radio" name="exp-mode-template" value="sbd" checked style="accent-color:#0b3954;"> 🏫 SBD</div>' +
                      '<span style="font-size:10.5px; color:#475569; line-height:1.35;">Pakai kop surat SMAS Bodhi Dharma Batam &amp; jarak standar.</span>' +
                  '</label>' +
                  '<label id="lbl-exp-umum" style="display:flex; flex-direction:column; gap:5px; padding:10px; border-radius:10px; border:2px solid #cbd5e1; background:#ffffff; color:#0369a1; cursor:pointer; font-family:Poppins,sans-serif;">' +
                      '<div style="display:flex; align-items:center; gap:6px; font-weight:800; font-size:13px;"><input type="radio" id="radio-exp-umum" name="exp-mode-template" value="umum" style="accent-color:#0284c7;"> 📄 Umum</div>' +
                      '<span style="font-size:10.5px; color:#475569; line-height:1.35;">Tanpa kop surat (judul paket di atas).</span>' +
                      '<div style="display:flex; align-items:center; gap:5px; margin-top:2px; font-size:11px; font-weight:700; color:#0369a1;" onclick="event.stopPropagation()">' +
                          '<span>Jarak:</span>' +
                          '<input type="number" id="inp-umum-enter" min="0" max="15" step="0.5" value="' + defEnterUmum + '" style="width:52px; padding:2px 5px; border:1.5px solid #0284c7; border-radius:6px; text-align:center; font-weight:800; font-size:11.5px; color:#0b3954;">' +
                          '<span>× Enter</span>' +
                      '</div>' +
                  '</label>' +
              '</div>' +
          '</div>'
        : '';

    let ringkasanSub = (defPGOnly > 0 ? defPGOnly + ' PG' : '') +
        (defPGK > 0 ? ((defPGOnly > 0 ? ', ' : '') + defPGK + ' PGK') : '') +
        (defIS > 0 ? ((defPG > 0 ? ', ' : '') + defIS + ' IS') : '') +
        (defEssay > 0 ? (((defPG > 0 || defIS > 0) ? ', ' : '') + defEssay + ' Essay') : '');

    modal.innerHTML =
        '<div class="modal-box" style="width:540px; max-width:95vw; max-height:92vh; display:flex; flex-direction:column; border-radius:14px; overflow:hidden; box-shadow:0 18px 40px rgba(0,0,0,0.32);">' +
            '<div class="modal-header" style="background:linear-gradient(135deg,#0b3954,#145374); color:#ffffff; padding:13px 18px;">' +
                '<div>' +
                    '<h3 style="margin:0; font-size:15.5px;">' + (isPDF ? '🖨️ Pengaturan Export PDF' : '📄 Pengaturan Export Word') + '</h3>' +
                    '<div style="font-size:11px; color:#bae6fd; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:420px;">' + safeJudul + ' (' + (ringkasanSub || '0 Soal') + ')</div>' +
                '</div>' +
                '<button type="button" id="btn-close-pilih-pdf" class="close-btn" style="color:#ffffff;">✕</button>' +
            '</div>' +
            '<div class="modal-body" style="padding:14px 18px; background:#f8fafc; display:flex; flex-direction:column; gap:11px; overflow-y:auto;">' +
                formatSectionHtml +

                '<label style="display:flex; align-items:center; gap:9px; background:#fffbeb; border:1.5px solid #f59e0b; border-radius:9px; padding:9px 11px; cursor:pointer; font-size:12px; color:#78350f;">' +
                    '<input type="checkbox" id="chk-exp-kunci-bahas" style="width:16px; height:16px; accent-color:#d97706; cursor:pointer;">' +
                    '<span><b>🔑 Sertakan Kunci Jawaban &amp; Pembahasan</b> <span style="font-size:10.5px; color:#92400e;">(Ditampilkan di bawah tiap soal untuk arsip Guru)</span></span>' +
                '</label>' +

                (isPDF ?
                '<div style="display:flex; flex-direction:column; gap:5px;">' +
                    '<div style="font-size:11.5px; font-weight:800; color:#334155;">2. Teks Footer (Bawah Halaman)</div>' +
                    '<div style="display:grid; grid-template-columns:1fr 1fr; gap:5px 10px; background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:9px 11px;">' +
                        '<label style="display:flex; align-items:center; gap:7px; font-size:11px; font-weight:700; color:#334155; cursor:pointer;"><input type="radio" name="exp-footer-type" value="latihan" checked style="accent-color:#0284c7;"> Latihan Soal [Judul]</label>' +
                        '<label style="display:flex; align-items:center; gap:7px; font-size:11px; font-weight:700; color:#334155; cursor:pointer;"><input type="radio" name="exp-footer-type" value="sumatif" style="accent-color:#0284c7;"> Sumatif Biologi</label>' +
                        '<label style="display:flex; align-items:center; gap:7px; font-size:11px; font-weight:700; color:#334155; cursor:pointer;"><input type="radio" name="exp-footer-type" value="kuis" style="accent-color:#0284c7;"> Kuis Biologi: [Judul]</label>' +
                        '<label style="display:flex; align-items:center; gap:7px; font-size:11px; font-weight:700; color:#334155; cursor:pointer;"><input type="radio" name="exp-footer-type" value="none" style="accent-color:#0284c7;"> Tanpa Footer</label>' +
                    '</div>' +
                '</div>' : '') +

                '<div style="display:flex; flex-direction:column; gap:7px;">' +
                    '<div style="font-size:11.5px; font-weight:800; color:#334155;">' + (isPDF ? '3. ' : '') + 'Lembar Jawaban Siswa (Sinkron Scanner LJK)</div>' +

                    '<label style="display:flex; align-items:center; gap:9px; background:#ffffff; border:1.5px solid #cbd5e1; border-radius:9px; padding:8px 11px; cursor:pointer; font-size:12px; font-weight:700; color:#334155;">' +
                        '<input type="radio" name="exp-jenis-ljk" value="none" style="width:16px; height:16px; accent-color:#0b3954; cursor:pointer;">' +
                        '<span>Tanpa Lembar Jawaban</span>' +
                    '</label>' +

                    '<div style="display:flex; flex-direction:column; gap:7px; background:#ffffff; border:2px solid #0284c7; border-radius:10px; padding:9px 12px; font-size:12px; color:#1e293b;">' +
                        '<label style="display:flex; align-items:center; justify-content:space-between; gap:8px; cursor:pointer;">' +
                            '<span style="display:inline-flex; align-items:center; gap:8px; font-weight:800; color:#0b3954;">' +
                                '<input type="radio" id="radio-exp-ljk-auto" name="exp-jenis-ljk" value="auto" ' + (!isSemuaPGK ? 'checked' : '') + ' style="width:16px; height:16px; accent-color:#0284c7; cursor:pointer;">' +
                                '<span>📋 LJK Sinkron (PG + IS Kotak Per Huruf)</span>' +
                            '</span>' +
                            '<span style="background:#e0f2fe; color:#0369a1; font-size:10px; font-weight:800; padding:2px 8px; border-radius:999px;">Auto-Scan</span>' +
                        '</label>' +

                        '<div style="display:flex; align-items:center; gap:9px; flex-wrap:wrap; padding-left:24px;">' +
                            '<span style="display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:700; color:#334155;">' +
                                'Jml PG: <input type="number" id="inp-ljk-auto-pg" min="0" max="120" value="' + defPG + '" style="width:54px; padding:3px 5px; border:1.5px solid #0284c7; border-radius:6px; text-align:center; font-weight:800; font-size:12px;">' +
                            '</span>' +
                            '<span style="display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:700; color:#334155;">' +
                                'Jml IS: <input type="number" id="inp-ljk-auto-is" min="0" max="80" value="' + defIS + '" style="width:54px; padding:3px 5px; border:1.5px solid #0284c7; border-radius:6px; text-align:center; font-weight:800; font-size:12px;">' +
                            '</span>' +
                            '<div style="display:inline-flex; gap:4px; flex-wrap:wrap;">' +
                                '<button type="button" id="btn-preset-ljk-soal" style="border:1px solid #cbd5e1; background:#f1f5f9; color:#334155; border-radius:6px; padding:3px 7px; font-size:10px; font-weight:700; cursor:pointer;">↺ Sesuai Soal</button>' +
                                '<button type="button" id="btn-preset-ljk-40" style="border:1px solid #cbd5e1; background:#f1f5f9; color:#334155; border-radius:6px; padding:3px 7px; font-size:10px; font-weight:700; cursor:pointer;">40 PG + 20 IS</button>' +
                                '<button type="button" id="btn-preset-ljk-80" style="border:1px solid #cbd5e1; background:#f1f5f9; color:#334155; border-radius:6px; padding:3px 7px; font-size:10px; font-weight:700; cursor:pointer;">80 PG</button>' +
                            '</div>' +
                        '</div>' +

                        '<div id="preview-info-ljk-auto" style="margin-left:24px; background:#f0f9ff; border:1px dashed #7dd3fc; border-radius:7px; padding:5px 9px; font-size:10.5px; color:#0369a1; font-weight:700; line-height:1.4;">' +
                            window.ringkasanLayoutLJKOtomatis(defPG, defIS) +
                        '</div>' +
                    '</div>' +

                    '<div style="display:flex; flex-direction:column; gap:7px; background:#faf5ff; border:2px solid #8e44ad; border-radius:10px; padding:9px 12px; font-size:12px; color:#1e293b;">' +
                        '<label style="display:flex; align-items:center; justify-content:space-between; gap:8px; cursor:pointer;">' +
                            '<span style="display:inline-flex; align-items:center; gap:8px; font-weight:800; color:#6b21a8;">' +
                                '<input type="radio" id="radio-exp-ljk-pgk" name="exp-jenis-ljk" value="pgk" ' + (isSemuaPGK ? 'checked' : '') + ' style="width:16px; height:16px; accent-color:#8e44ad; cursor:pointer;">' +
                                '<span>☑️ LJK Khusus PGK (Multi-Jawaban Hitam)</span>' +
                            '</span>' +
                            '<span style="background:#f3e8ff; color:#6b21a8; font-size:10px; font-weight:800; padding:2px 8px; border-radius:999px;">Khusus PGK</span>' +
                        '</label>' +
                        '<div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; padding-left:24px;">' +
                            '<span style="display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:700; color:#4c1d95;">' +
                                'Jml PGK: <input type="number" id="inp-ljk-pgk-count" min="1" max="120" value="' + (defPGK || defPG || 20) + '" style="width:54px; padding:3px 5px; border:1.5px solid #8e44ad; border-radius:6px; text-align:center; font-weight:800; font-size:12px;">' +
                            '</span>' +
                            '<span style="display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:700; color:#4c1d95;">' +
                                'Pilihan: <select id="sel-ljk-pgk-opsi" style="padding:3px 7px; border:1.5px solid #8e44ad; border-radius:6px; font-weight:800; font-size:11.5px; color:#4c1d95; background:#fff;">' +
                                    '<option value="4"' + (defOpsiPGK === 4 ? ' selected' : '') + '>4 Opsi (A–D)</option>' +
                                    '<option value="5"' + (defOpsiPGK === 5 ? ' selected' : '') + '>5 Opsi (A–E)</option>' +
                                '</select>' +
                            '</span>' +
                            '<span style="font-size:10.5px; color:#6b21a8; font-weight:600;">4 Sudut + Garis Hitam PGK</span>' +
                        '</div>' +
                    '</div>' +

                    '<label style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; background:#ffffff; border:1.5px solid #cbd5e1; border-radius:9px; padding:8px 11px; cursor:pointer; font-size:12px; color:#1e293b;">' +
                        '<span style="display:inline-flex; align-items:center; gap:9px; font-weight:800; color:#0b3954;">' +
                            '<input type="checkbox" id="chk-exp-essay" ' + (defEssay > 0 ? 'checked' : '') + ' style="width:16px; height:16px; accent-color:#16a34a; cursor:pointer;">' +
                            '<span>✍️ Sertakan Jawaban Essay <span style="font-size:10.5px; font-weight:600; color:#64748b;">(Full Garis • Spasi 1,5 • Tanpa Kop)</span></span>' +
                        '</span>' +
                        '<span style="display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:700; color:#334155;" onclick="event.stopPropagation()">' +
                            'Hal: <input type="number" id="inp-exp-essay-pages" min="1" max="4" value="1" style="width:46px; padding:2px 5px; border:1.5px solid #16a34a; border-radius:6px; text-align:center; font-weight:800; font-size:11.5px;">' +
                        '</span>' +
                    '</label>' +
                '</div>' +

                '<div style="display:flex; justify-content:flex-end; gap:8px; margin-top:2px;">' +
                    '<button type="button" id="btn-batal-exp-modal" class="btn-action" style="background:#64748b; width:auto; padding:9px 16px; font-size:12.5px;">Batal</button>' +
                    '<button type="button" id="btn-lanjut-exp-modal" class="btn-action" style="background:#16a34a; width:auto; padding:9px 20px; font-size:12.5px; font-weight:800;">' + (isPDF ? '🖨️ Export PDF Sekarang' : '📄 Download Word Sekarang') + '</button>' +
                '</div>' +
            '</div>' +
        '</div>';

    document.body.appendChild(modal);
    if (typeof window.sinkronkanKunciScrollModal === 'function') {
        window.sinkronkanKunciScrollModal();
    }

    let inpPg = document.getElementById('inp-ljk-auto-pg');
    let inpIs = document.getElementById('inp-ljk-auto-is');
    let prevBox = document.getElementById('preview-info-ljk-auto');
    let radAuto = document.getElementById('radio-exp-ljk-auto');
    let radPgk = document.getElementById('radio-exp-ljk-pgk');
    let inpPgkCnt = document.getElementById('inp-ljk-pgk-count');
    let selPgkOpsi = document.getElementById('sel-ljk-pgk-opsi');
    let inpEssPages = document.getElementById('inp-exp-essay-pages');
    let chkEss = document.getElementById('chk-exp-essay');
    let chkKunciBahas = document.getElementById('chk-exp-kunci-bahas');

    function updatePreviewAuto() {
        if (radAuto) radAuto.checked = true;
        let pgVal = Math.max(0, Math.min(120, parseInt(inpPg.value, 10) || 0));
        let isVal = Math.max(0, Math.min(80, parseInt(inpIs.value, 10) || 0));
        if (prevBox) prevBox.innerText = window.ringkasanLayoutLJKOtomatis(pgVal, isVal);
    }

    if (inpPg) inpPg.addEventListener('input', updatePreviewAuto);
    if (inpIs) inpIs.addEventListener('input', updatePreviewAuto);
    if (inpPgkCnt && radPgk) inpPgkCnt.addEventListener('input', function() { radPgk.checked = true; });
    if (selPgkOpsi && radPgk) selPgkOpsi.addEventListener('change', function() { radPgk.checked = true; });
    if (inpEssPages && chkEss) inpEssPages.addEventListener('input', function() { chkEss.checked = true; });

    document.getElementById('btn-preset-ljk-soal').onclick = function() {
        inpPg.value = String(defPG); inpIs.value = String(defIS); updatePreviewAuto();
    };
    document.getElementById('btn-preset-ljk-40').onclick = function() {
        inpPg.value = '40'; inpIs.value = '20'; updatePreviewAuto();
    };
    document.getElementById('btn-preset-ljk-80').onclick = function() {
        inpPg.value = '80'; inpIs.value = '0'; updatePreviewAuto();
    };

    let perbaruiHighlightFormat = function(val) {
        let lSbd = document.getElementById('lbl-exp-sbd');
        let lUmum = document.getElementById('lbl-exp-umum');
        if (lSbd) {
            lSbd.style.borderColor = (val === 'sbd') ? '#0b3954' : '#cbd5e1';
            lSbd.style.background = (val === 'sbd') ? '#eff6ff' : '#ffffff';
        }
        if (lUmum) {
            lUmum.style.borderColor = (val === 'umum') ? '#0284c7' : '#cbd5e1';
            lUmum.style.background = (val === 'umum') ? '#f0f9ff' : '#ffffff';
        }
    };

    if (isPDF) {
        modal.querySelectorAll('input[name="exp-mode-template"]').forEach(function(r) {
            r.onchange = function() { perbaruiHighlightFormat(r.value); };
        });

        let inpEnter = document.getElementById('inp-umum-enter');
        let radUmum = document.getElementById('radio-exp-umum');
        if (inpEnter && radUmum) {
            let aktifkanUmum = function() {
                radUmum.checked = true;
                perbaruiHighlightFormat('umum');
            };
            inpEnter.addEventListener('focus', aktifkanUmum);
            inpEnter.addEventListener('input', aktifkanUmum);
        }
    }

    document.getElementById('btn-close-pilih-pdf').onclick = tutup;
    document.getElementById('btn-batal-exp-modal').onclick = tutup;
    document.getElementById('btn-lanjut-exp-modal').onclick = function() {
        let modeRadio = modal.querySelector('input[name="exp-mode-template"]:checked');
        let modeTemplate = modeRadio ? modeRadio.value : 'sbd';
        let ljkRadio = modal.querySelector('input[name="exp-jenis-ljk"]:checked');
        let jenisLjk = ljkRadio ? ljkRadio.value : 'auto';
        let footerRadio = modal.querySelector('input[name="exp-footer-type"]:checked');
        let footerType = footerRadio ? footerRadio.value : 'latihan';
        let jmlBarisPG = Math.max(0, Math.min(120, parseInt(inpPg.value, 10) || 0));
        let jmlBarisIsian = Math.max(0, Math.min(80, parseInt(inpIs.value, 10) || 0));
        let jmlBarisPGK = Math.max(1, Math.min(120, parseInt(inpPgkCnt ? inpPgkCnt.value : 20, 10) || 20));
        let jmlOpsiPGK = parseInt(selPgkOpsi ? selPgkOpsi.value : 5, 10) === 4 ? 4 : 5;
        let cetakEssay = Boolean(chkEss && chkEss.checked);
        let jmlHalEssay = Math.max(1, Math.min(4, parseInt(inpEssPages ? inpEssPages.value : 1, 10) || 1));
        let cetakKunciBahas = Boolean(chkKunciBahas && chkKunciBahas.checked);

        let inpEnterEl = document.getElementById('inp-umum-enter');
        let jarakEnterUmum = inpEnterEl ? parseFloat(inpEnterEl.value) : 3;
        if (isNaN(jarakEnterUmum) || jarakEnterUmum < 0) jarakEnterUmum = 0;
        if (jarakEnterUmum > 15) jarakEnterUmum = 15;
        if (modeTemplate === 'umum') {
            try { localStorage.setItem('pref_pdf_umum_enter', String(jarakEnterUmum)); } catch (e) {}
        }

        tutup();
        if (typeof onPilihCallback === 'function') {
            onPilihCallback({
                modeTemplate: modeTemplate,
                jarakEnterUmum: jarakEnterUmum,
                jenisLjk: jenisLjk,
                cetakLjk: jenisLjk !== 'none',
                cetakKunciBahas: cetakKunciBahas,
                cetakEssay: cetakEssay,
                jmlHalEssay: jmlHalEssay,
                footerType: footerType,
                jmlBarisPG: jmlBarisPG,
                jmlBarisIsian: jmlBarisIsian,
                jmlBarisPGK: jmlBarisPGK,
                jmlOpsiPGK: jmlOpsiPGK
            });
        }
    };
};

// Tabel PG dengan Header Konsisten & Bingkai Tegas 2px untuk Deteksi OMR Akurat
window.bangunTabelPGLJK = function(startNo, endNo) {
    if (endNo < startNo) return '';
    let jml = endNo - startNo + 1;
    let rowH = jml <= 25 ? '17pt' : (jml <= 32 ? '15pt' : '13.5pt');

    let html = '<table style="width:100%; border-collapse:collapse; table-layout:fixed; text-align:center; font-size:9pt; border:2px solid #000;">';
    html += '<tr style="height:16pt; background:#efefef;">' +
        '<td style="border:1.5px solid #000; width:16%; font-weight:bold; padding:0;">NO</td>' +
        '<td style="border:1.5px solid #000; width:16.8%; font-weight:bold; padding:0;">A</td>' +
        '<td style="border:1.5px solid #000; width:16.8%; font-weight:bold; padding:0;">B</td>' +
        '<td style="border:1.5px solid #000; width:16.8%; font-weight:bold; padding:0;">C</td>' +
        '<td style="border:1.5px solid #000; width:16.8%; font-weight:bold; padding:0;">D</td>' +
        '<td style="border:1.5px solid #000; width:16.8%; font-weight:bold; padding:0;">E</td>' +
    '</tr>';
    for (let no = startNo; no <= endNo; no++) {
        html += '<tr style="height:' + rowH + ';"><td style="border:1px solid #000; border-right:1.5px solid #000; font-weight:bold; padding:0;">' + no + '</td>';
        ['A', 'B', 'C', 'D', 'E'].forEach(function(opt) {
            html += '<td style="border:1px solid #000; font-weight:bold; padding:0;">' + opt + '</td>';
        });
        html += '</tr>';
    }
    html += '</table>';
    return html;
};

// Tabel Isian Kotak-Kotak Per Huruf (16 Kotak di Layout Gabungan / 20 Kotak di Halaman Penuh)
// Tabel Isian 20 Kotak Persegi Kosong Per Baris (1 Huruf = 1 Kotak, 1 Kotak Kosong = Spasi)
window.bangunTabelIsianKotakLJK = function(startNo, jmlBaris, isHalamanPenuh, jmlKotakOpt) {
    if (!jmlBaris || jmlBaris <= 0) return '';
    let spec = window.LJK_LAYOUT_SPEC;
    let jmlKotak = jmlKotakOpt || (isHalamanPenuh ? spec.isBoxesFull : spec.isBoxesSplit) || 20;
    let noColW = isHalamanPenuh ? 6 : 7;
    let kotakW = ((100 - noColW) / jmlKotak).toFixed(4);
    let rowHeight = isHalamanPenuh ? '22pt' : '18pt';

    let html = '<table style="width:100%; border-collapse:collapse; table-layout:fixed; text-align:center; font-size:8.5pt; border:1.8px solid #000;">';
    html += '<tr style="height:16pt; background:#efefef;">' +
        '<td style="border:1.2px solid #000; width:' + noColW + '%; font-weight:bold; padding:0;">NO</td>' +
        '<td colspan="' + jmlKotak + '" style="border:1.2px solid #000; font-weight:bold; font-size:7.5pt; letter-spacing:0.2px; padding:0;">JAWABAN (1 HURUF / KOTAK • KOSONGKAN 1 KOTAK UNTUK SPASI)</td>' +
    '</tr>';

    for (let i = 0; i < jmlBaris; i++) {
        html += '<tr style="height:' + rowHeight + ';">' +
            '<td style="border:1px solid #000; border-right:1.4px solid #000; font-weight:bold; padding:0; font-size:8.5pt;">' + (startNo + i) + '</td>';
        for (let k = 0; k < jmlKotak; k++) {
            html += '<td style="border:1px solid #000; width:' + kotakW + '%; height:' + rowHeight + '; padding:0; background:#ffffff;">&nbsp;</td>';
        }
        html += '</tr>';
    }
    html += '</table>';
    return html;
};

window.bangunTabelIsianLJK = window.bangunTabelIsianKotakLJK;

// Blok Petunjuk Bergambar: Contoh PG Dihitamkan (Kiri) & Contoh IS "TRANSPOR AKTIF" (Kanan)
window.bangunBlokPetunjukContohLJK = function(modeHalaman) {
    let contohTeks = 'TRANSPOR AKTIF'; // Spasi otomatis menjadi 1 kotak kosong
    let totalKotakContoh = 20;

    let tabelContohPG =
        '<table style="width:100%; border-collapse:collapse; table-layout:fixed; text-align:center; font-size:7.5pt; border:1px solid #000;">' +
            '<tr style="height:13pt;">' +
                '<td style="border:1px solid #000; width:16%; font-weight:bold; padding:0; background:#efefef;">1</td>' +
                '<td style="border:1px solid #000; width:16.8%; font-weight:bold; padding:0;">A</td>' +
                '<td style="border:1px solid #000; width:16.8%; font-weight:bold; padding:0;">B</td>' +
                '<td bgcolor="#000000" style="border:1px solid #000; width:16.8%; font-weight:bold; padding:0; background:#000000 !important; color:#ffffff !important; -webkit-print-color-adjust:exact; print-color-adjust:exact;">C</td>' +
                '<td style="border:1px solid #000; width:16.8%; font-weight:bold; padding:0;">D</td>' +
                '<td style="border:1px solid #000; width:16.8%; font-weight:bold; padding:0;">E</td>' +
            '</tr>' +
        '</table>';

    let selKotakIS = '';
    let kotakW = (93 / totalKotakContoh).toFixed(4);
    for (let i = 0; i < totalKotakContoh; i++) {
        let ch = i < contohTeks.length ? contohTeks.charAt(i) : ' ';
        let isi = (ch === ' ') ? '&nbsp;' : ch;
        selKotakIS += '<td style="border:1px solid #000; width:' + kotakW + '%; font-weight:bold; padding:0; background:#ffffff;">' + isi + '</td>';
    }

    let tabelContohIS =
        '<table style="width:100%; border-collapse:collapse; table-layout:fixed; text-align:center; font-size:7.5pt; border:1px solid #000;">' +
            '<tr style="height:13pt;">' +
                '<td style="border:1px solid #000; width:7%; font-weight:bold; padding:0; background:#efefef;">6</td>' +
                selKotakIS +
            '</tr>' +
        '</table>';

    if (modeHalaman === 'is-full') {
        return '<div style="margin:0 0 8pt 0; padding:5pt 7pt; border:1px dashed #666; background:#fafafa; font-family:\'Times New Roman\',Times,serif;">' +
            '<div style="font-size:8pt; line-height:1.3; margin:0 0 3.5pt 0; color:#111;"><b>Contoh IS:</b><br>Tulis <b>HURUF KAPITAL</b> 1 huruf/kotak, kosongkan 1 kotak untuk spasi (misal: <b>TRANSPOR AKTIF</b>).</div>' +
            tabelContohIS +
        '</div>';
    }

    if (modeHalaman === 'pg-single' || modeHalaman === 'pg-double') {
        return '<div style="margin:0 0 8pt 0; padding:5pt 7pt; border:1px dashed #666; background:#fafafa; font-family:\'Times New Roman\',Times,serif;">' +
            '<table style="width:100%; border-collapse:collapse; border:none;"><tr>' +
                '<td style="width:30%; vertical-align:middle; border:none; padding-right:8pt;">' + tabelContohPG + '</td>' +
                '<td style="width:70%; vertical-align:middle; border:none; font-size:8pt; line-height:1.3; color:#111;"><b>Contoh PG:</b><br>Hitamkan penuh kotak jawaban (misal <b>C</b>).</td>' +
            '</tr></table>' +
        '</div>';
    }

    // Mode Gabungan (Split): Kiri = Contoh PG, Kanan = Contoh IS "TRANSPOR AKTIF"
    return '<div style="margin:0 0 8pt 0; padding:5pt 6pt; border:1px dashed #666; background:#fafafa; font-family:\'Times New Roman\',Times,serif;">' +
        '<table style="width:100%; border-collapse:collapse; border:none;"><tr>' +
            '<td style="width:27%; vertical-align:bottom; border:none; padding-right:6pt;">' +
                '<div style="font-size:7.5pt; line-height:1.25; margin:0 0 3pt 0; color:#111;"><b>Contoh PG:</b><br>Hitamkan penuh kotak jawaban (misal <b>C</b>).</div>' +
                tabelContohPG +
            '</td>' +
            '<td style="width:73%; vertical-align:bottom; border:none; padding-left:5pt;">' +
                '<div style="font-size:7.5pt; line-height:1.25; margin:0 0 3pt 0; color:#111;"><b>Contoh IS:</b><br>Tulis <b>HURUF KAPITAL</b> 1 huruf/kotak, kosongkan 1 kotak untuk spasi (misal: <b>TRANSPOR AKTIF</b>).</div>' +
                tabelContohIS +
            '</td>' +
        '</tr></table>' +
    '</div>';
};

// Pembungkus 4 Kotak Hitam Kalibrasi Sudut (Fiducial Markers ala LJK UN) untuk Koreksi Perspektif Otomatis
window.bungkusDenganMarkerKalibrasiLJK = function(innerTablesHtml) {
    let kotakHitam = '<svg width="11pt" height="11pt" viewBox="0 0 20 20" style="display:block;"><rect x="0" y="0" width="20" height="20" fill="#000000"/></svg>';
    let tdMarker = 'bgcolor="#000000" style="width:11pt; height:11pt; padding:0; border:none; background:#000000 !important; -webkit-print-color-adjust:exact; print-color-adjust:exact;"';

    return '<table style="width:100%; border-collapse:collapse; border:none; margin-top:2pt;">' +
        '<tr>' +
            '<td ' + tdMarker + '>' + kotakHitam + '</td>' +
            '<td style="border:none; padding:0;"></td>' +
            '<td ' + tdMarker + '>' + kotakHitam + '</td>' +
        '</tr>' +
        '<tr>' +
            '<td style="border:none; padding:0; width:11pt;"></td>' +
            '<td style="border:none; padding:5pt 6pt;">' + innerTablesHtml + '</td>' +
            '<td style="border:none; padding:0; width:11pt;"></td>' +
        '</tr>' +
        '<tr>' +
            '<td ' + tdMarker + '>' + kotakHitam + '</td>' +
            '<td style="border:none; padding:0;"></td>' +
            '<td ' + tdMarker + '>' + kotakHitam + '</td>' +
        '</tr>' +
    '</table>';
};

// Halaman Jawaban Essay: Tanpa Kop, Penuh Garis Spasi 1,5 Sampai Tepat Sebelum Footer
window.bangunHalamanJawabanEssay = function(halamanKe, totalHalEssay, hasFooter) {
    // Tinggi area cetak A4 (271,6 mm) dikurangi ruang footer (~11 mm) = ~260 mm
    // 34 garis x 7,35 mm (~20,8 pt = spasi 1,5 nyaman untuk tulisan tangan) = 249,9 mm + label 5 mm = pas di atas footer
    let jumlahGaris = hasFooter ? 34 : 36;
    let labelHal = totalHalEssay > 1 ? (' (' + halamanKe + '/' + totalHalEssay + ')') : '';
    let barisHtml = '';
    for (let i = 0; i < jumlahGaris; i++) {
        barisHtml += '<div style="width:100%; height:7.35mm; border-bottom:1px solid #000000; box-sizing:border-box;">&nbsp;</div>';
    }

    return '<div class="essay-lined-sheet" style="width:100%; margin:0; padding:0; font-family:\'Times New Roman\',Times,serif;">' +
        '<div style="font-size:9.5pt; font-weight:bold; letter-spacing:0.4px; margin:0 0 1mm 0; line-height:1.2;">JAWABAN ESSAY' + labelHal + '</div>' +
        barisHtml +
    '</div>';
};

// Tabel Khusus PGK (4 Opsi A–D atau 5 Opsi A–E) + Garis Hitam Tebal Penanda PGK di Atas Tabel
window.bangunTabelPGKLJK = function(startNo, endNo, jmlOpsiOpt) {
    if (endNo < startNo) return '';
    let jmlOpsi = (jmlOpsiOpt === 4) ? 4 : 5;
    let huruf = (jmlOpsi === 4) ? ['A', 'B', 'C', 'D'] : ['A', 'B', 'C', 'D', 'E'];
    let noW = (jmlOpsi === 4) ? '18%' : '16%';
    let optW = (jmlOpsi === 4) ? '20.5%' : '16.8%';
    let jml = endNo - startNo + 1;
    let rowH = jml <= 25 ? '17pt' : (jml <= 32 ? '15pt' : '13.5pt');

    let garisTebalPgk =
        '<div style="width:100%; margin:0 0 10pt 0; line-height:0;">' +
            '<svg width="100%" height="9pt" viewBox="0 0 400 12" preserveAspectRatio="none" style="display:block;"><rect x="0" y="0" width="400" height="12" fill="#000000"/></svg>' +
        '</div>';

    let html = garisTebalPgk +
        '<table style="width:100%; border-collapse:collapse; table-layout:fixed; text-align:center; font-size:9pt; border:2px solid #000;">' +
        '<tr style="height:16pt; background:#efefef;">' +
            '<td style="border:1.5px solid #000; width:' + noW + '; font-weight:bold; padding:0;">NO</td>';
    huruf.forEach(function(h) {
        html += '<td style="border:1.5px solid #000; width:' + optW + '; font-weight:bold; padding:0;">' + h + '</td>';
    });
    html += '</tr>';

    for (let no = startNo; no <= endNo; no++) {
        html += '<tr style="height:' + rowH + ';"><td style="border:1px solid #000; border-right:1.5px solid #000; font-weight:bold; padding:0;">' + no + '</td>';
        huruf.forEach(function(opt) {
            html += '<td style="border:1px solid #000; font-weight:bold; padding:0;">' + opt + '</td>';
        });
        html += '</tr>';
    }
    html += '</table>';
    return html;
};

// Blok Petunjuk Bergambar Khusus PGK (Contoh: A & C Dihitamkan, B & D/E Putih)
window.bangunBlokPetunjukContohPGK = function(jmlOpsiOpt) {
    let jmlOpsi = (jmlOpsiOpt === 4) ? 4 : 5;
    let huruf = (jmlOpsi === 4) ? ['A', 'B', 'C', 'D'] : ['A', 'B', 'C', 'D', 'E'];
    let noW = (jmlOpsi === 4) ? '18%' : '16%';
    let optW = (jmlOpsi === 4) ? '20.5%' : '16.8%';

    let selContoh = '<td style="border:1px solid #000; width:' + noW + '; font-weight:bold; padding:0; background:#efefef;">1</td>';
    huruf.forEach(function(h) {
        let isHitam = (h === 'A' || h === 'C');
        if (isHitam) {
            selContoh += '<td bgcolor="#000000" style="border:1px solid #000; width:' + optW + '; font-weight:bold; padding:0; background:#000000 !important; color:#ffffff !important; -webkit-print-color-adjust:exact; print-color-adjust:exact;">' + h + '</td>';
        } else {
            selContoh += '<td style="border:1px solid #000; width:' + optW + '; font-weight:bold; padding:0;">' + h + '</td>';
        }
    });

    let tblContoh =
        '<table style="width:100%; border-collapse:collapse; table-layout:fixed; text-align:center; font-size:7.5pt; border:1px solid #000;">' +
            '<tr style="height:13pt;">' + selContoh + '</tr>' +
        '</table>';

    return '<div style="margin:0 0 8pt 0; padding:5pt 7pt; border:1px dashed #666; background:#fafafa; font-family:\'Times New Roman\',Times,serif;">' +
        '<table style="width:100%; border-collapse:collapse; border:none;"><tr>' +
            '<td style="width:32%; vertical-align:middle; border:none; padding-right:8pt;">' + tblContoh + '</td>' +
            '<td style="width:68%; vertical-align:middle; border:none; font-size:8pt; line-height:1.3; color:#111;">' +
                '<b>Contoh PGK (Pilihan Ganda Kompleks):</b><br>' +
                'Hitamkan penuh <b>semua kotak pernyataan yang BENAR</b> dan biarkan putih yang salah (misal: <b>A</b> dan <b>C</b> benar).' +
            '</td>' +
        '</tr></table>' +
    '</div>';
};

window.cetakDokumenUniversal = function(format, judul, dataSoal) {
    let soalList = window.normalisasiDataSoalUntukCetak(dataSoal);
    if (!soalList || soalList.length === 0) {
        if (typeof window.tampilkanCustomDialog === "function") {
            window.tampilkanCustomDialog("alert", "Belum ada soal untuk dicetak!", null, null);
        } else {
            alert("Belum ada soal untuk dicetak!");
        }
        return;
    }

    let jmlPG = soalList.filter(function(q) { return q.type === 'PG' || q.type === 'PGK'; }).length;
    let jmlPGK = soalList.filter(function(q) { return q.type === 'PGK'; }).length;
    let jmlIS = soalList.filter(function(q) { return q.type === 'IS'; }).length;
    let jmlEssay = soalList.filter(function(q) { return q.type === 'Essay'; }).length;
    let maxOpsiPGK = soalList.filter(function(q) { return q.type === 'PGK'; }).reduce(function(m, q) {
        return Math.max(m, (q.options || []).length);
    }, 0);
    let defaultOpsiPGK = (maxOpsiPGK > 0 && maxOpsiPGK <= 4) ? 4 : 5;

    let eksekusiCetak = function(opsi) {
        let modeTemplate = (opsi && opsi.modeTemplate) ? opsi.modeTemplate : 'sbd';
        let jenisLjk = (opsi && opsi.jenisLjk) ? opsi.jenisLjk : (opsi && opsi.cetakLjk ? 'auto' : 'none');
        let cetakKunci = (jenisLjk !== 'none');
        let cetakKunciBahas = Boolean(opsi && opsi.cetakKunciBahas);
        let cetakEssay = Boolean(opsi && opsi.cetakEssay);
        let jmlHalEssay = (opsi && opsi.jmlHalEssay) ? Math.max(1, Math.min(4, parseInt(opsi.jmlHalEssay, 10) || 1)) : 1;
        let footerType = (opsi && opsi.footerType) ? opsi.footerType : 'latihan';
        let totalLjkPG = (opsi && typeof opsi.jmlBarisPG === 'number') ? opsi.jmlBarisPG : jmlPG;
        let totalLjkIS = (opsi && typeof opsi.jmlBarisIsian === 'number') ? opsi.jmlBarisIsian : jmlIS;
        let totalLjkPGK = (opsi && typeof opsi.jmlBarisPGK === 'number') ? opsi.jmlBarisPGK : (jmlPGK || jmlPG);
        let opsiKolomPGK = (opsi && opsi.jmlOpsiPGK === 4) ? 4 : 5;
        let isUmum = (modeTemplate === 'umum');
        let judulUpper = String(judul || 'EVALUASI PEMBELAJARAN').trim().toUpperCase();
        let kelasStr = (window.sesiUjianSiswa && window.sesiUjianSiswa.kelas) ? window.sesiUjianSiswa.kelas : ((window.sesiLatihanSiswa && window.sesiLatihanSiswa.kelas) ? window.sesiLatihanSiswa.kelas : "");

        let footerTextKiri = '';
        if (format === 'pdf' && footerType !== 'none') {
            if (footerType === 'latihan') footerTextKiri = 'Latihan Soal ' + judulUpper + (kelasStr ? ' ' + kelasStr : '');
            else if (footerType === 'sumatif') footerTextKiri = 'Sumatif Biologi';
            else if (footerType === 'kuis') footerTextKiri = 'Kuis Biologi: ' + judulUpper;
        }

        let kopSbdHtml =
            '<table style="width:100%; border-collapse:collapse; border-bottom:3px solid #000; margin-bottom:2pt;">' +
               '<tr>' +
                  '<td style="width:15%; text-align:center; vertical-align:middle; padding-bottom:5pt;">' +
                     '<img src="https://lh3.googleusercontent.com/d/1lxMkCHRQ4uDmeuGUZ4kay_PW8GJU28KE" style="width:115px; height:auto;">' +
                  '</td>' +
                  '<td style="width:85%; text-align:center; vertical-align:middle; line-height:1.2; padding-bottom:5pt;">' +
                     '<div style="font-size:12pt; font-weight:bold; color:#000080; margin-bottom:2pt; font-family:\'Times New Roman\',Times,serif;">Yayasan Buddhayana Batam</div>' +
                     '<div style="font-size:16pt; font-weight:bold; color:#000080; margin-bottom:2pt; font-family:\'Times New Roman\',Times,serif;">SMAS BODHI DHARMA BATAM</div>' +
                     '<div style="font-size:14pt; font-weight:bold; color:#cc0000; font-family:\'KaiTi\', \'SimSun\', serif; margin-bottom:2pt;">菩 提 达 摩 学 校</div>' +
                     '<div style="font-size:9pt; color:#000; font-family:\'Times New Roman\',Times,serif;">NPSN : 69900648<br>TERAKREDITASI A<br>Email : smabodhidharmabatam@gmail.com</div>' +
                     '<div style="font-size:8pt; color:#000; font-family:\'Times New Roman\',Times,serif;">Komp. Limindo Trade Centre, Kel. Taman Baloi Kec. Batam Kota, Kota Batam - Telp. (0778) 416 7266, 4167436</div>' +
                  '</td>' +
               '</tr>' +
            '</table>' +
            '<div style="border-top:1px solid #000; width:100%; height:1px; margin-bottom:15pt;"></div>';

        let kopAktifHtml = isUmum ? '' : kopSbdHtml;
        let labelKunciJudul = cetakKunciBahas ? ' (KUNCI &amp; PEMBAHASAN)' : '';

        let jmlPGOnlySoal = Math.max(0, jmlPG - jmlPGK);
        let perintahSoalHtml = '';
        if (!cetakKunciBahas) {
            if (jenisLjk === 'pgk' || (jmlPGK > 0 && jmlPGOnlySoal === 0 && jmlIS === 0)) {
                perintahSoalHtml = '<p class="MsoNormal" style="margin:6pt 0 0 0; font-family:\'Times New Roman\',Times,serif; font-size:9.5pt; font-style:italic; text-align:left; line-height:1.35;"><b>Petunjuk:</b> Soal berupa <b>Pilihan Ganda Kompleks (PGK)</b>. Pilihlah <b>semua jawaban yang benar</b> (bisa lebih dari satu) dengan menghitamkan penuh kotak huruf yang sesuai pada Lembar Jawaban PGK.</p>';
            } else if (jmlPGK > 0) {
                perintahSoalHtml = '<p class="MsoNormal" style="margin:6pt 0 0 0; font-family:\'Times New Roman\',Times,serif; font-size:9.5pt; font-style:italic; text-align:left; line-height:1.35;"><b>Petunjuk:</b> Untuk soal PG hitamkan 1 jawaban paling tepat; untuk soal <b>PGK</b> hitamkan semua kotak pernyataan yang benar.</p>';
            }
        }

        let blokIdentitasHtml =
            '<div style="margin-bottom:13pt; page-break-inside:avoid; break-inside:avoid;">' +
                '<p class="MsoNormal" align="center" style="margin:0 0 8pt 0; font-family:\'Times New Roman\',Times,serif; font-size:14pt; font-weight:bold; text-align:center; line-height:1.5; text-transform:uppercase;">' + judulUpper + labelKunciJudul + '</p>' +
                (cetakKunciBahas
                    ? ''
                    : '<p class="MsoNormal" style="margin:0; font-family:\'Times New Roman\',Times,serif; font-size:10pt; font-weight:normal; text-align:left; line-height:1.5;">NAMA &nbsp;: _______________________</p>' +
                      '<p class="MsoNormal" style="margin:0; font-family:\'Times New Roman\',Times,serif; font-size:10pt; font-weight:normal; text-align:left; line-height:1.5;">KELAS : _______________________</p>' +
                      perintahSoalHtml) +
            '</div>';

        let identitasLjkHtml =
            '<div style="margin-bottom:8pt; page-break-inside:avoid; break-inside:avoid;">' +
                '<p class="MsoNormal" style="margin:0; font-family:\'Times New Roman\',Times,serif; font-size:10pt; font-weight:normal; text-align:left; line-height:1.5;">NAMA &nbsp;: _______________________</p>' +
                '<p class="MsoNormal" style="margin:0; font-family:\'Times New Roman\',Times,serif; font-size:10pt; font-weight:normal; text-align:left; line-height:1.5;">KELAS : _______________________</p>' +
            '</div>';

        let enterUmum = (opsi && typeof opsi.jarakEnterUmum === 'number' && !isNaN(opsi.jarakEnterUmum)) ? opsi.jarakEnterUmum : 3;
        let jarakBawahSoal = isUmum ? (Number((enterUmum * 14).toFixed(1)) + 'pt') : '12pt';
        let soalHtml = '';
        soalList.forEach(function(q, i) {
            let qText = q.question;
            if (q.type === 'IS') {
                if (qText.indexOf('....') === -1) qText += ' ....';
            } else if (q.type === 'Essay' && !cetakKunciBahas) {
                qText += '<br>........................................................................................................................<br>........................................................................................................................';
            }

            soalHtml += '<div class="soal-item-cetak" style="margin-bottom:' + jarakBawahSoal + '; page-break-inside:auto; break-inside:auto;">';
            soalHtml += '<p class="MsoNormal" style="margin:0; font-family:\'Times New Roman\',Times,serif; font-size:10pt; line-height:1.25; text-align:justify; orphans:1; widows:1;">' + (i + 1) + '. ' + qText + '</p>';

            if (q.options.length > 0 && q.type !== 'IS' && q.type !== 'Essay') {
                q.options.forEach(function(opt) {
                    soalHtml += '<p class="MsoNormal" style="margin:0; font-family:\'Times New Roman\',Times,serif; font-size:10pt; line-height:1.25; text-align:justify; orphans:1; widows:1;">' + opt.label + '. ' + opt.text + '</p>';
                });
            }

            if (cetakKunciBahas) {
                let sepKunci = (q.type === 'IS' || q.type === 'Essay') ? ' | ' : ', ';
                let kunciStr = (Array.isArray(q.correct) && q.correct.length > 0) ? q.correct.join(sepKunci) : '-';
                let bahasStr = q.explanation || 'Tidak ada pembahasan.';
                soalHtml += '<div style="margin-top:4pt; padding:4pt 6pt; border-left:2.5px solid #000; background:#f3f4f6; font-family:\'Times New Roman\',Times,serif; font-size:9.5pt; line-height:1.25; text-align:justify;">' +
                    '<b>Kunci Jawaban:</b> ' + kunciStr + '<br>' +
                    '<b>Pembahasan:</b> ' + bahasStr +
                '</div>';
            }

            soalHtml += '</div>';
        });

        let ljkPages = [];
        if (cetakKunci && jenisLjk === 'pgk' && totalLjkPGK > 0) {
            let offsetPGK = 0;
            let halKe = 1;
            let totHalPgk = Math.ceil(totalLjkPGK / 80);
            let petunjukPgk = window.bangunBlokPetunjukContohPGK(opsiKolomPGK);

            while (offsetPGK < totalLjkPGK) {
                let lStart = offsetPGK + 1;
                let lEnd = Math.min(totalLjkPGK, offsetPGK + 40);
                let rStart = offsetPGK + 41;
                let rEnd = Math.min(totalLjkPGK, offsetPGK + 80);
                let hasRight = rEnd >= rStart;
                let badgeHal = totHalPgk > 1 ? (' — HALAMAN ' + halKe) : '';

                let isiPgk = hasRight
                    ? '<table style="width:100%; border-collapse:collapse; border:none; font-family:\'Times New Roman\',Times,serif;"><tr>' +
                          '<td style="width:48%; vertical-align:top; border:none; padding-right:10pt;">' +
                              '<p style="font-weight:bold; font-size:9.5pt; margin:0 0 4pt 0;">PGK (' + lStart + ' - ' + lEnd + ')</p>' +
                              window.bangunTabelPGKLJK(lStart, lEnd, opsiKolomPGK) +
                          '</td>' +
                          '<td style="width:4%; border:none;"></td>' +
                          '<td style="width:48%; vertical-align:top; border:none; padding-left:10pt;">' +
                              '<p style="font-weight:bold; font-size:9.5pt; margin:0 0 4pt 0;">PGK (' + rStart + ' - ' + rEnd + ')</p>' +
                              window.bangunTabelPGKLJK(rStart, rEnd, opsiKolomPGK) +
                          '</td>' +
                      '</tr></table>'
                    : '<table style="width:100%; border-collapse:collapse; border:none; font-family:\'Times New Roman\',Times,serif;"><tr>' +
                          '<td style="width:45%; vertical-align:top; border:none;">' +
                              '<p style="font-weight:bold; font-size:9.5pt; margin:0 0 4pt 0;">PGK (' + lStart + ' - ' + lEnd + ')</p>' +
                              window.bangunTabelPGKLJK(lStart, lEnd, opsiKolomPGK) +
                          '</td>' +
                          '<td style="width:55%; border:none;"></td>' +
                      '</tr></table>';

                ljkPages.push(
                    kopAktifHtml +
                    '<p class="MsoNormal" align="center" style="text-align:center; font-family:\'Times New Roman\',Times,serif; font-size:13pt; font-weight:bold; margin:4pt 0 6pt 0;">LEMBAR JAWABAN PGK' + badgeHal + '</p>' +
                    identitasLjkHtml + petunjukPgk +
                    window.bungkusDenganMarkerKalibrasiLJK(isiPgk)
                );
                offsetPGK += 80;
                halKe++;
            }
        } else if (cetakKunci && jenisLjk === 'auto' && (totalLjkPG > 0 || totalLjkIS > 0)) {
            let layoutLjk = window.hitungKonfigurasiLayoutLJK(totalLjkPG, totalLjkIS);

            layoutLjk.pages.forEach(function(pageCfg, pIdx) {
                let badgeHal = layoutLjk.pages.length > 1 ? (' — HALAMAN ' + (pIdx + 1)) : '';
                let petunjukSingkat = window.bangunBlokPetunjukContohLJK(pageCfg.mode);

                if (pageCfg.mode === 'split') {
                    let isiSplit =
                        '<table style="width:100%; border-collapse:collapse; border:none; font-family:\'Times New Roman\',Times,serif;"><tr>' +
                            '<td style="width:27%; vertical-align:top; border:none; padding-right:7pt;">' +
                                '<p style="font-weight:bold; font-size:9pt; margin:0 0 4pt 0;">PILIHAN GANDA (' + pageCfg.pgLeft.start + ' - ' + pageCfg.pgLeft.end + ')</p>' +
                                window.bangunTabelPGLJK(pageCfg.pgLeft.start, pageCfg.pgLeft.end) +
                            '</td>' +
                            '<td style="width:73%; vertical-align:top; border:none; padding-left:7pt;">' +
                                '<p style="font-weight:bold; font-size:9pt; margin:0 0 4pt 0;">ISIAN SINGKAT (' + pageCfg.isBlock.start + ' - ' + pageCfg.isBlock.end + ')</p>' +
                                window.bangunTabelIsianKotakLJK(pageCfg.isBlock.start, pageCfg.isBlock.count, false, pageCfg.isBlock.boxes) +
                            '</td>' +
                        '</tr></table>';
                    let halSplit = kopAktifHtml +
                        '<p class="MsoNormal" align="center" style="text-align:center; font-family:\'Times New Roman\',Times,serif; font-size:13pt; font-weight:bold; margin:4pt 0 6pt 0;">LEMBAR JAWABAN SISWA' + badgeHal + '</p>' +
                        identitasLjkHtml + petunjukSingkat +
                        window.bungkusDenganMarkerKalibrasiLJK(isiSplit);
                    ljkPages.push(halSplit);
                } else if (pageCfg.mode === 'pg-single') {
                    let isiPg1 =
                        '<table style="width:100%; border-collapse:collapse; border:none; font-family:\'Times New Roman\',Times,serif;"><tr>' +
                            '<td style="width:45%; vertical-align:top; border:none;">' +
                                '<p style="font-weight:bold; font-size:9.5pt; margin:0 0 4pt 0;">PILIHAN GANDA (' + pageCfg.pgLeft.start + ' - ' + pageCfg.pgLeft.end + ')</p>' +
                                window.bangunTabelPGLJK(pageCfg.pgLeft.start, pageCfg.pgLeft.end) +
                            '</td>' +
                            '<td style="width:55%; border:none;"></td>' +
                        '</tr></table>';
                    let halPg1 = kopAktifHtml +
                        '<p class="MsoNormal" align="center" style="text-align:center; font-family:\'Times New Roman\',Times,serif; font-size:13pt; font-weight:bold; margin:4pt 0 6pt 0;">LEMBAR JAWABAN SISWA' + badgeHal + '</p>' +
                        identitasLjkHtml + petunjukSingkat +
                        window.bungkusDenganMarkerKalibrasiLJK(isiPg1);
                    ljkPages.push(halPg1);
                } else if (pageCfg.mode === 'pg-double') {
                    let isiPg2 =
                        '<table style="width:100%; border-collapse:collapse; border:none; font-family:\'Times New Roman\',Times,serif;"><tr>' +
                            '<td style="width:48%; vertical-align:top; border:none; padding-right:10pt;">' +
                                '<p style="font-weight:bold; font-size:9.5pt; margin:0 0 4pt 0;">PILIHAN GANDA (' + pageCfg.pgLeft.start + ' - ' + pageCfg.pgLeft.end + ')</p>' +
                                window.bangunTabelPGLJK(pageCfg.pgLeft.start, pageCfg.pgLeft.end) +
                            '</td>' +
                            '<td style="width:4%; border:none;"></td>' +
                            '<td style="width:48%; vertical-align:top; border:none; padding-left:10pt;">' +
                                '<p style="font-weight:bold; font-size:9.5pt; margin:0 0 4pt 0;">PILIHAN GANDA (' + pageCfg.pgRight.start + ' - ' + pageCfg.pgRight.end + ')</p>' +
                                window.bangunTabelPGLJK(pageCfg.pgRight.start, pageCfg.pgRight.end) +
                            '</td>' +
                        '</tr></table>';
                    let halPg2 = kopAktifHtml +
                        '<p class="MsoNormal" align="center" style="text-align:center; font-family:\'Times New Roman\',Times,serif; font-size:13pt; font-weight:bold; margin:4pt 0 6pt 0;">LEMBAR JAWABAN SISWA' + badgeHal + '</p>' +
                        identitasLjkHtml + petunjukSingkat +
                        window.bungkusDenganMarkerKalibrasiLJK(isiPg2);
                    ljkPages.push(halPg2);
                } else if (pageCfg.mode === 'is-full') {
                    let isiIs =
                        '<p style="font-weight:bold; font-size:9.5pt; margin:0 0 4pt 0; font-family:\'Times New Roman\',Times,serif;">ISIAN SINGKAT (' + pageCfg.isBlock.start + ' - ' + pageCfg.isBlock.end + ')</p>' +
                        window.bangunTabelIsianKotakLJK(pageCfg.isBlock.start, pageCfg.isBlock.count, true, pageCfg.isBlock.boxes);
                    let halIs = kopAktifHtml +
                        '<p class="MsoNormal" align="center" style="text-align:center; font-family:\'Times New Roman\',Times,serif; font-size:13pt; font-weight:bold; margin:4pt 0 6pt 0;">LEMBAR JAWABAN ISIAN' + badgeHal + '</p>' +
                        identitasLjkHtml + petunjukSingkat +
                        window.bungkusDenganMarkerKalibrasiLJK(isiIs);
                    ljkPages.push(halIs);
                }
            });
        }

        if (cetakEssay) {
            let adaFooter = (format === 'pdf' && footerType !== 'none');
            for (let ePage = 1; ePage <= jmlHalEssay; ePage++) {
                ljkPages.push(window.bangunHalamanJawabanEssay(ePage, jmlHalEssay, adaFooter));
            }
        }

        if (format === 'word') {
            let wordHtml =
                '<html xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">' +
                '<head><meta charset="utf-8"><title>' + judulUpper + '</title>' +
                '<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->' +
                '<style>' +
                    'p.MsoNormal, div.MsoNormal, li.MsoNormal { margin: 0in; font-size: 10.0pt; font-family: "Times New Roman", Times, serif; }' +
                    '@page Section1 { size: 595.3pt 841.9pt; margin: 36.0pt 36.0pt 0pt 36.0pt; mso-header-margin: 36.0pt; mso-footer-margin: 36.0pt; mso-paper-source: 0; }' +
                    'div.Section1 { page: Section1; }' +
                    '@page Section2 { size: 595.3pt 841.9pt; margin: 10pt 36.0pt 36.0pt 36.0pt; mso-columns: 2 even 21.3pt; mso-header-margin: 36.0pt; mso-footer-margin: 36.0pt; mso-paper-source: 0; }' +
                    'div.Section2 { page: Section2; }' +
                    '@page Section3 { size: 595.3pt 841.9pt; margin: 36.0pt 36.0pt 14.4pt 36.0pt; mso-header-margin: 36.0pt; mso-footer-margin: 14.4pt; mso-paper-source: 0; }' +
                    'div.Section3 { page: Section3; }' +
                '</style></head><body lang="ID" style="tab-interval:36.0pt; margin:0; padding:0;">' +
                '<div class="Section1">' + kopAktifHtml + blokIdentitasHtml + '</div>' +
                '<span style="font-size:10.0pt; font-family:\'Times New Roman\',Times,serif;"><br clear="all" style="page-break-before:auto; mso-break-type:section-break"></span>' +
                '<div class="Section2">' + soalHtml + '</div>';

            ljkPages.forEach(function(pageHtml) {
                wordHtml += '<span style="font-size:10.0pt; font-family:\'Times New Roman\',Times,serif;"><br clear="all" style="page-break-before:always; mso-break-type:section-break"></span>' +
                            '<div class="Section3">' + pageHtml + '</div>';
            });

            wordHtml += '</body></html>';

            let blob = new Blob(['\ufeff', wordHtml], { type: 'application/msword' });
            let url = URL.createObjectURL(blob);
            let link = document.createElement('a');
            link.href = url;
            link.download = judulUpper.replace(/[^a-zA-Z0-9]/g, '_') + '.doc';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            return;
        }

        let cssFooterText = footerTextKiri.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ');
        let pageRuleCss = cssFooterText
            ? '@page { size: A4 portrait; margin: 0.5in 0.5in 0.72in 0.5in; ' +
                '@bottom-left { content: "' + cssFooterText + '"; font-family: "Times New Roman", Times, serif; font-size: 9pt; font-style: italic; color: #333; border-top: 1px solid #000; padding-top: 4pt; margin-top: 6pt; vertical-align: top; } ' +
                '@bottom-right { content: "Hal. " counter(page); font-family: "Times New Roman", Times, serif; font-size: 9pt; font-style: italic; color: #333; border-top: 1px solid #000; padding-top: 4pt; margin-top: 6pt; vertical-align: top; white-space: nowrap; } ' +
              '}'
            : '@page { size: A4 portrait; margin: 0.5in; }';

        let pdfHtml =
            '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + judulUpper + '</title>' +
            '<script>' +
            'window.MathJax = { tex: { inlineMath: [["$", "$"], ["\\\\(", "\\\\)"]], displayMath: [["$$", "$$"], ["\\\\[", "\\\\]"]] }, startup: { pageReady: function() { return MathJax.startup.defaultPageReady().then(function() { window.mathjaxRendered = true; }); } } };' +
            '</script>' +
            '<script async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>' +
            '<style>' +
                pageRuleCss +
                '* { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }' +
                'body { font-family: "Times New Roman", Times, serif; font-size: 10pt; color: #000000; margin: 0; padding: 0; background: #ffffff; }' +
                'img { max-width: 100%; height: auto; }' +
                '.satu-kolom { width: 100%; text-align: left; }' +
                '.dua-kolom { column-count: 2; column-gap: 2.13ch; width: 100%; text-align: left; column-fill: auto; }' +
                '.soal-item-cetak, .dua-kolom p { break-inside: auto !important; page-break-inside: auto !important; orphans: 1; widows: 1; }' +
                '.dua-kolom .soal-item-cetak:last-child { margin-bottom: 0 !important; }' +
                '.page-break { page-break-before: always; break-before: page; }' +
            '</style></head><body>' +
                '<div class="satu-kolom">' + kopAktifHtml + blokIdentitasHtml + '</div>' +
                '<div class="dua-kolom">' + soalHtml + '</div>';

        ljkPages.forEach(function(pageHtml) {
            pdfHtml += '<div class="page-break satu-kolom">' + pageHtml + '</div>';
        });

        pdfHtml += '</body></html>';

        let printWin = window.open('', '_blank', 'width=850,height=700');
        if (!printWin) return alert("Pop-up diblokir oleh browser. Izinkan pop-up untuk mencetak PDF.");

        printWin.document.open();
        printWin.document.write(pdfHtml);
        printWin.document.close();

        let pendingImgs = Array.from(printWin.document.querySelectorAll('img')).filter(function(im) { return !im.complete; });
        let sudahPrint = false;

        function eksekusiCetakLanjut() {
            if (sudahPrint) return;
            sudahPrint = true;
            printWin.focus();

            let attempts = 40;
            let waitMathJax = setInterval(function() {
                if (printWin.mathjaxRendered || attempts <= 0) {
                    clearInterval(waitMathJax);
                    setTimeout(function() { printWin.print(); printWin.close(); }, 350);
                }
                attempts--;
            }, 100);
        }

        if (pendingImgs.length > 0) {
            let sisa = pendingImgs.length;
            pendingImgs.forEach(function(im) {
                im.onload = im.onerror = function() {
                    sisa--;
                    if (sisa <= 0) eksekusiCetakLanjut();
                };
            });
            setTimeout(eksekusiCetakLanjut, 2000);
        } else {
            eksekusiCetakLanjut();
        }
    };

    window.bukaModalPilihOpsiExportSoal(format, judul, jmlPG, jmlIS, eksekusiCetak, jmlEssay, {
        jmlPGK: jmlPGK,
        opsiPGK: defaultOpsiPGK
    });
};

window.cetakKuisPDF = function(containerId, judul) {
    let soalArr = [];
    let judulFinal = judul || 'EVALUASI PEMBELAJARAN';
    if (containerId && containerId.indexOf('inline-kuis-') === 0) {
        let idx = containerId.split('-')[2];
        let blok = window.contentBlocksData ? window.contentBlocksData[idx] : null;
        if (blok) {
            soalArr = blok.questions || [];
            if (blok.quizTitle) judulFinal = blok.quizTitle.replace(/🧩/g, '').trim() || judulFinal;
        }
    } else if (window.sesiLatihanSiswa && window.sesiLatihanSiswa.soal) {
        soalArr = window.sesiLatihanSiswa.soal;
        if (window.sesiLatihanSiswa.bab) judulFinal = 'LATIHAN ' + (window.sesiLatihanSiswa.mapel || '') + ' - ' + window.sesiLatihanSiswa.bab;
    } else if (window.sesiUjianSiswa && window.sesiUjianSiswa.soal) {
        soalArr = window.sesiUjianSiswa.soal;
        if (window.sesiUjianSiswa.paket) judulFinal = window.sesiUjianSiswa.paket;
    }
    window.cetakDokumenUniversal('pdf', judulFinal, soalArr);
};

window.exportWordKuis = function(containerId, judul) {
    let soalArr = [];
    let judulFinal = judul || 'EVALUASI PEMBELAJARAN';
    if (containerId && containerId.indexOf('inline-kuis-') === 0) {
        let idx = containerId.split('-')[2];
        let blok = window.contentBlocksData ? window.contentBlocksData[idx] : null;
        if (blok) {
            soalArr = blok.questions || [];
            if (blok.quizTitle) judulFinal = blok.quizTitle.replace(/🧩/g, '').trim() || judulFinal;
        }
    } else if (window.sesiLatihanSiswa && window.sesiLatihanSiswa.soal) {
        soalArr = window.sesiLatihanSiswa.soal;
        if (window.sesiLatihanSiswa.bab) judulFinal = 'LATIHAN ' + (window.sesiLatihanSiswa.mapel || '') + ' - ' + window.sesiLatihanSiswa.bab;
    } else if (window.sesiUjianSiswa && window.sesiUjianSiswa.soal) {
        soalArr = window.sesiUjianSiswa.soal;
        if (window.sesiUjianSiswa.paket) judulFinal = window.sesiUjianSiswa.paket;
    }
    window.cetakDokumenUniversal('word', judulFinal, soalArr);
};