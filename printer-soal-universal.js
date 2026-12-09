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
        let rawType = String(q.type || q.tipe || 'PG').toUpperCase();
        let tipe = 'PG';
        if (rawType === 'IS' || rawType === 'SHORT_ANSWER' || rawType === 'ISIAN' || rawType === 'ISIAN SINGKAT') tipe = 'IS';
        else if (rawType === 'ESSAY' || rawType === 'ESAI' || rawType === 'URAIAN') tipe = 'Essay';
        else if (rawType === 'PGK') tipe = 'PGK';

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

        return { type: tipe, question: window.bersihkanTeksSoalCetak(q.question || q.soal || ''), options: opsiBersih, correct: rawCorrect };
    });
};

window.ringkasanLayoutLJKOtomatis = function(jmlPG, jmlIS) {
    let pg = Math.max(0, parseInt(jmlPG, 10) || 0);
    let is = Math.max(0, parseInt(jmlIS, 10) || 0);
    let startIs = pg + 1;
    let endIs = pg + is;

    if (pg === 0 && is === 0) return 'Belum ada baris PG maupun Isian yang dicetak.';
    if (pg === 0) return '1 Halaman: Lembar Isian penuh No. 1–' + is + '.';
    if (pg <= 40) {
        if (is > 0) return '1 Halaman: Kiri PG No. 1–' + pg + ' • Kanan Isian No. ' + startIs + '–' + endIs + '.';
        return '1 Halaman: Kiri PG No. 1–' + pg + '.';
    }
    let teksPg = 'Hal 1: Kiri PG No. 1–40 & Kanan PG No. 41–' + Math.min(80, pg);
    if (pg > 80) teksPg += ' (+ lanjutan PG s.d. ' + pg + ')';
    if (is > 0) return teksPg + ' • Hal berikutnya: Isian penuh No. ' + startIs + '–' + endIs + '.';
    return teksPg + '.';
};

window.bukaModalPilihOpsiExportSoal = function(format, judulPaket, jumlahPG, jumlahIS, onPilihCallback) {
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
    let safeJudul = String(judulPaket || 'EVALUASI PEMBELAJARAN')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    let defPG = Math.max(0, parseInt(jumlahPG, 10) || 0);
    let defIS = Math.max(0, parseInt(jumlahIS, 10) || 0);
    let savedEnterUmum = parseFloat(localStorage.getItem('pref_pdf_umum_enter'));
    let defEnterUmum = (!isNaN(savedEnterUmum) && savedEnterUmum >= 0 && savedEnterUmum <= 15) ? savedEnterUmum : 3;

    let formatSectionHtml = isPDF
        ? '<div style="display:flex; flex-direction:column; gap:6px;">' +
              '<div style="font-size:11.5px; font-weight:800; color:#334155;">1. Pilih Format Halaman Soal</div>' +
              '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">' +
                  '<label id="lbl-exp-sbd" style="display:flex; flex-direction:column; gap:4px; padding:11px; border-radius:10px; border:2px solid #0b3954; background:#eff6ff; color:#0b3954; cursor:pointer; font-family:Poppins,sans-serif;">' +
                      '<div style="display:flex; align-items:center; gap:6px; font-weight:800; font-size:13px;"><input type="radio" name="exp-mode-template" value="sbd" checked style="accent-color:#0b3954;"> 🏫 SBD</div>' +
                      '<span style="font-size:10.5px; color:#475569; line-height:1.35;">Pakai kop surat SMAS Bodhi Dharma Batam &amp; jarak standar.</span>' +
                  '</label>' +
                  '<label id="lbl-exp-umum" style="display:flex; flex-direction:column; gap:5px; padding:11px; border-radius:10px; border:2px solid #cbd5e1; background:#ffffff; color:#0369a1; cursor:pointer; font-family:Poppins,sans-serif;">' +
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

    modal.innerHTML =
        '<div class="modal-box" style="width:520px; max-width:95vw; border-radius:14px; overflow:hidden; box-shadow:0 18px 40px rgba(0,0,0,0.32);">' +
            '<div class="modal-header" style="background:linear-gradient(135deg,#0b3954,#145374); color:#ffffff; padding:14px 18px;">' +
                '<div>' +
                    '<h3 style="margin:0; font-size:15.5px;">' + (isPDF ? '🖨️ Pengaturan Export PDF' : '📄 Pengaturan Export Word') + '</h3>' +
                    '<div style="font-size:11px; color:#bae6fd; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:410px;">' + safeJudul + ' (' + defPG + ' PG' + (defIS > 0 ? ', ' + defIS + ' Isian' : '') + ')</div>' +
                '</div>' +
                '<button type="button" id="btn-close-pilih-pdf" class="close-btn" style="color:#ffffff;">✕</button>' +
            '</div>' +
            '<div class="modal-body" style="padding:16px 18px; background:#f8fafc; display:flex; flex-direction:column; gap:13px;">' +
                formatSectionHtml +

                (isPDF ?
                '<div style="display:flex; flex-direction:column; gap:6px; margin-top:8px;">' +
                    '<div style="font-size:11.5px; font-weight:800; color:#334155;">2. Teks Footer (Bawah Halaman)</div>' +
                    '<div style="display:flex; flex-direction:column; gap:6px; background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:10px 12px;">' +
                        '<label style="display:flex; align-items:center; gap:8px; font-size:11.5px; font-weight:700; color:#334155; cursor:pointer;"><input type="radio" name="exp-footer-type" value="latihan" checked style="accent-color:#0284c7;"> Latihan Soal [Judul Soal] [Kelas] [No Halaman]</label>' +
                        '<label style="display:flex; align-items:center; gap:8px; font-size:11.5px; font-weight:700; color:#334155; cursor:pointer;"><input type="radio" name="exp-footer-type" value="sumatif" style="accent-color:#0284c7;"> Sumatif Biologi [No Halaman]</label>' +
                        '<label style="display:flex; align-items:center; gap:8px; font-size:11.5px; font-weight:700; color:#334155; cursor:pointer;"><input type="radio" name="exp-footer-type" value="kuis" style="accent-color:#0284c7;"> Kuis Biologi: [Judul Soal] [No Halaman]</label>' +
                        '<label style="display:flex; align-items:center; gap:8px; font-size:11.5px; font-weight:700; color:#334155; cursor:pointer;"><input type="radio" name="exp-footer-type" value="none" style="accent-color:#0284c7;"> Tanpa Footer</label>' +
                    '</div>' +
                '</div>' : '') +

                '<div style="display:flex; flex-direction:column; gap:8px; margin-top:8px;">' +
                    '<div style="font-size:11.5px; font-weight:800; color:#334155;">' + (isPDF ? '3. ' : '') + 'Lembar Jawaban Siswa (Halaman Akhir)</div>' +

                    '<label style="display:flex; align-items:center; gap:9px; background:#ffffff; border:1.5px solid #cbd5e1; border-radius:9px; padding:9px 11px; cursor:pointer; font-size:12px; font-weight:700; color:#334155;">' +
                        '<input type="radio" name="exp-jenis-ljk" value="none" style="width:16px; height:16px; accent-color:#0b3954; cursor:pointer;">' +
                        '<span>Tanpa Lembar Jawaban</span>' +
                    '</label>' +

                    '<div style="display:flex; flex-direction:column; gap:8px; background:#ffffff; border:2px solid #0284c7; border-radius:10px; padding:10px 12px; font-size:12px; color:#1e293b;">' +
                        '<label style="display:flex; align-items:center; justify-content:space-between; gap:8px; cursor:pointer;">' +
                            '<span style="display:inline-flex; align-items:center; gap:8px; font-weight:800; color:#0b3954;">' +
                                '<input type="radio" id="radio-exp-ljk-auto" name="exp-jenis-ljk" value="auto" checked style="width:16px; height:16px; accent-color:#0284c7; cursor:pointer;">' +
                                '<span>📋 Sertakan LJK Otomatis (Sesuai Jumlah Soal)</span>' +
                            '</span>' +
                            '<span style="background:#e0f2fe; color:#0369a1; font-size:10px; font-weight:800; padding:2px 8px; border-radius:999px;">Otomatis</span>' +
                        '</label>' +

                        '<div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; padding-left:24px;">' +
                            '<span style="display:inline-flex; align-items:center; gap:5px; font-size:11.5px; font-weight:700; color:#334155;">' +
                                'Jml PG: <input type="number" id="inp-ljk-auto-pg" min="0" max="120" value="' + defPG + '" style="width:58px; padding:3px 6px; border:1.5px solid #0284c7; border-radius:6px; text-align:center; font-weight:800; font-size:12px;">' +
                            '</span>' +
                            '<span style="display:inline-flex; align-items:center; gap:5px; font-size:11.5px; font-weight:700; color:#334155;">' +
                                'Jml Isian: <input type="number" id="inp-ljk-auto-is" min="0" max="80" value="' + defIS + '" style="width:58px; padding:3px 6px; border:1.5px solid #0284c7; border-radius:6px; text-align:center; font-weight:800; font-size:12px;">' +
                            '</span>' +
                            '<div style="display:inline-flex; gap:4px; flex-wrap:wrap;">' +
                                '<button type="button" id="btn-preset-ljk-soal" style="border:1px solid #cbd5e1; background:#f1f5f9; color:#334155; border-radius:6px; padding:3px 7px; font-size:10px; font-weight:700; cursor:pointer;">↺ Sesuai Soal</button>' +
                                '<button type="button" id="btn-preset-ljk-40" style="border:1px solid #cbd5e1; background:#f1f5f9; color:#334155; border-radius:6px; padding:3px 7px; font-size:10px; font-weight:700; cursor:pointer;">40 PG + 40 IS</button>' +
                                '<button type="button" id="btn-preset-ljk-80" style="border:1px solid #cbd5e1; background:#f1f5f9; color:#334155; border-radius:6px; padding:3px 7px; font-size:10px; font-weight:700; cursor:pointer;">80 PG</button>' +
                            '</div>' +
                        '</div>' +

                        '<div id="preview-info-ljk-auto" style="margin-left:24px; background:#f0f9ff; border:1px dashed #7dd3fc; border-radius:7px; padding:6px 9px; font-size:11px; color:#0369a1; font-weight:700; line-height:1.4;">' +
                            window.ringkasanLayoutLJKOtomatis(defPG, defIS) +
                        '</div>' +
                    '</div>' +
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

    function updatePreviewAuto() {
        if (radAuto) radAuto.checked = true;
        let pgVal = Math.max(0, Math.min(120, parseInt(inpPg.value, 10) || 0));
        let isVal = Math.max(0, Math.min(80, parseInt(inpIs.value, 10) || 0));
        if (prevBox) prevBox.innerText = window.ringkasanLayoutLJKOtomatis(pgVal, isVal);
    }

    if (inpPg) inpPg.addEventListener('input', updatePreviewAuto);
    if (inpIs) inpIs.addEventListener('input', updatePreviewAuto);

    document.getElementById('btn-preset-ljk-soal').onclick = function() {
        inpPg.value = String(defPG); inpIs.value = String(defIS); updatePreviewAuto();
    };
    document.getElementById('btn-preset-ljk-40').onclick = function() {
        inpPg.value = '40'; inpIs.value = '40'; updatePreviewAuto();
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
        let cetakLjk = Boolean(ljkRadio && ljkRadio.value === 'auto');
        let footerRadio = modal.querySelector('input[name="exp-footer-type"]:checked');
        let footerType = footerRadio ? footerRadio.value : 'latihan';
        let jmlBarisPG = Math.max(0, Math.min(120, parseInt(inpPg.value, 10) || 0));
        let jmlBarisIsian = Math.max(0, Math.min(80, parseInt(inpIs.value, 10) || 0));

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
                cetakLjk: cetakLjk,
                footerType: footerType,
                jmlBarisPG: jmlBarisPG,
                jmlBarisIsian: jmlBarisIsian
            });
        }
    };
};

window.bangunTabelPGLJK = function(startNo, endNo) {
    if (endNo < startNo) return '';
    let html = '<table style="width:100%; border-collapse:collapse; text-align:center; font-size:9pt;">';
    for (let no = startNo; no <= endNo; no++) {
        html += '<tr style="height:14pt;"><td style="border:1px solid #000; width:15%; font-weight:bold; padding:0;">' + no + '</td>';
        ['A', 'B', 'C', 'D', 'E'].forEach(function(opt) {
            html += '<td style="border:1px solid #000; width:17%; font-weight:bold; padding:0;">' + opt + '</td>';
        });
        html += '</tr>';
    }
    html += '</table>';
    return html;
};

window.bangunTabelIsianLJK = function(startNo, jmlBaris, isHalamanPenuh) {
    if (!jmlBaris || jmlBaris <= 0) return '';
    let rowHeight = '14pt';
    if (isHalamanPenuh) {
        if (jmlBaris <= 15) rowHeight = '26pt';
        else if (jmlBaris <= 25) rowHeight = '19pt';
        else rowHeight = '14.5pt';
    }
    let noColW = isHalamanPenuh ? '8%' : '11%';
    let jwbColW = isHalamanPenuh ? '92%' : '89%';

    let html = '<table style="width:100%; border-collapse:collapse; text-align:left; font-size:9.5pt;">';
    html += '<tr style="height:16pt;">' +
        '<td style="border:1px solid #000; width:' + noColW + '; text-align:center; font-weight:bold; padding:2pt 0;">NO</td>' +
        '<td style="border:1px solid #000; width:' + jwbColW + '; text-align:center; font-weight:bold; padding:2pt 0;">JAWABAN</td>' +
    '</tr>';
    for (let i = 0; i < jmlBaris; i++) {
        html += '<tr style="height:' + rowHeight + ';">' +
            '<td style="border:1px solid #000; text-align:center; font-weight:bold; padding:0;">' + (startNo + i) + '</td>' +
            '<td style="border:1px solid #000; padding-left:6pt; font-weight:bold; color:#000;"></td>' +
        '</tr>';
    }
    html += '</table>';
    return html;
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
    let jmlIS = soalList.filter(function(q) { return q.type === 'IS' || q.type === 'Essay'; }).length;

    let eksekusiCetak = function(opsi) {
        let modeTemplate = (opsi && opsi.modeTemplate) ? opsi.modeTemplate : 'sbd';
        let cetakKunci = Boolean(opsi && opsi.cetakLjk);
        let footerType = (opsi && opsi.footerType) ? opsi.footerType : 'latihan';
        let totalLjkPG = (opsi && typeof opsi.jmlBarisPG === 'number') ? opsi.jmlBarisPG : jmlPG;
        let totalLjkIS = (opsi && typeof opsi.jmlBarisIsian === 'number') ? opsi.jmlBarisIsian : jmlIS;
        let isUmum = (modeTemplate === 'umum');
        let judulUpper = String(judul || 'EVALUASI PEMBELAJARAN').trim().toUpperCase();
        let kelasStr = (window.sesiUjianSiswa && window.sesiUjianSiswa.kelas) ? window.sesiUjianSiswa.kelas : ((window.sesiLatihanSiswa && window.sesiLatihanSiswa.kelas) ? window.sesiLatihanSiswa.kelas : "");

        let footerHtml = '';
        if (format === 'pdf' && footerType !== 'none') {
            let textKiri = '';
            if (footerType === 'latihan') textKiri = 'Latihan Soal ' + judulUpper + (kelasStr ? ' ' + kelasStr : '');
            else if (footerType === 'sumatif') textKiri = 'Sumatif Biologi';
            else if (footerType === 'kuis') textKiri = 'Kuis Biologi: ' + judulUpper;

            footerHtml = '<div class="pdf-footer-content">' + textKiri + '</div>';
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

        let blokIdentitasHtml =
            '<div style="margin-bottom:15pt; page-break-inside:avoid; break-inside:avoid;">' +
                '<p class="MsoNormal" align="center" style="margin:0 0 10pt 0; font-family:\'Times New Roman\',Times,serif; font-size:14pt; font-weight:bold; text-align:center; line-height:1.5; text-transform:uppercase;">' + judulUpper + '</p>' +
                '<p class="MsoNormal" style="margin:0; font-family:\'Times New Roman\',Times,serif; font-size:10pt; font-weight:normal; text-align:left; line-height:1.5;">NAMA &nbsp;: _______________________</p>' +
                '<p class="MsoNormal" style="margin:0; font-family:\'Times New Roman\',Times,serif; font-size:10pt; font-weight:normal; text-align:left; line-height:1.5;">KELAS : _______________________</p>' +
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
            } else if (q.type === 'Essay') {
                qText += '<br>........................................................................................................................<br>........................................................................................................................';
            }

            soalHtml += '<div class="soal-item-cetak" style="margin-bottom:' + jarakBawahSoal + '; page-break-inside:auto; break-inside:auto;">';
            soalHtml += '<p class="MsoNormal" style="margin:0; font-family:\'Times New Roman\',Times,serif; font-size:10pt; line-height:1.25; text-align:justify; orphans:1; widows:1;">' + (i + 1) + '. ' + qText + '</p>';

            if (q.options.length > 0 && q.type !== 'IS' && q.type !== 'Essay') {
                q.options.forEach(function(opt) {
                    soalHtml += '<p class="MsoNormal" style="margin:0; font-family:\'Times New Roman\',Times,serif; font-size:10pt; line-height:1.25; text-align:justify; orphans:1; widows:1;">' + opt.label + '. ' + opt.text + '</p>';
                });
            }
            soalHtml += '</div>';
        });

        let ljkPages = [];
        if (cetakKunci && (totalLjkPG > 0 || totalLjkIS > 0)) {
            let startIsianNo = totalLjkPG + 1;

            if (totalLjkPG > 0 && totalLjkPG <= 40 && totalLjkIS <= 40) {
                let halSatu = kopAktifHtml +
                    '<p class="MsoNormal" align="center" style="text-align:center; font-family:\'Times New Roman\',Times,serif; font-size:14pt; font-weight:bold; margin:5pt 0 10pt 0;">LEMBAR JAWABAN SISWA</p>' +
                    identitasLjkHtml +
                    '<table style="width:100%; border-collapse:collapse; border:none; font-family:\'Times New Roman\',Times,serif;"><tr>' +
                        '<td style="width:40%; vertical-align:top; border:none; padding-right:10pt;">' +
                            '<p style="font-weight:bold; font-size:10pt; margin:0 0 4pt 0;">PILIHAN GANDA (1 - ' + totalLjkPG + ')</p>' +
                            window.bangunTabelPGLJK(1, totalLjkPG) +
                        '</td>' +
                        '<td style="width:60%; vertical-align:top; border:none; padding-left:10pt;">' +
                            (totalLjkIS > 0
                                ? ('<p style="font-weight:bold; font-size:10pt; margin:0 0 4pt 0;">ISIAN (' + startIsianNo + ' - ' + (totalLjkPG + totalLjkIS) + ')</p>' +
                                   window.bangunTabelIsianLJK(startIsianNo, totalLjkIS, false))
                                : '') +
                        '</td>' +
                    '</tr></table>';
                ljkPages.push(halSatu);
            } else {
                let offsetPG = 0;
                while (offsetPG < totalLjkPG) {
                    let lStart = offsetPG + 1;
                    let lEnd = Math.min(totalLjkPG, offsetPG + 40);
                    let rStart = offsetPG + 41;
                    let rEnd = Math.min(totalLjkPG, offsetPG + 80);

                    let halPG = kopAktifHtml +
                        '<p class="MsoNormal" align="center" style="text-align:center; font-family:\'Times New Roman\',Times,serif; font-size:14pt; font-weight:bold; margin:5pt 0 10pt 0;">LEMBAR JAWABAN SISWA</p>' +
                        identitasLjkHtml +
                        '<table style="width:100%; border-collapse:collapse; border:none; font-family:\'Times New Roman\',Times,serif;"><tr>' +
                            '<td style="width:50%; vertical-align:top; border:none; padding-right:10pt;">' +
                                '<p style="font-weight:bold; font-size:10pt; margin:0 0 4pt 0;">PILIHAN GANDA (' + lStart + ' - ' + lEnd + ')</p>' +
                                window.bangunTabelPGLJK(lStart, lEnd) +
                            '</td>' +
                            '<td style="width:50%; vertical-align:top; border:none; padding-left:10pt;">' +
                                (rEnd >= rStart
                                    ? ('<p style="font-weight:bold; font-size:10pt; margin:0 0 4pt 0;">PILIHAN GANDA (' + rStart + ' - ' + rEnd + ')</p>' +
                                       window.bangunTabelPGLJK(rStart, rEnd))
                                    : '') +
                            '</td>' +
                        '</tr></table>';
                    ljkPages.push(halPG);
                    offsetPG += 80;
                }

                let offsetIS = 0;
                while (offsetIS < totalLjkIS) {
                    let chunkIS = Math.min(40, totalLjkIS - offsetIS);
                    let curStart = startIsianNo + offsetIS;
                    let curEnd = curStart + chunkIS - 1;

                    let halIS = kopAktifHtml +
                        '<p class="MsoNormal" align="center" style="text-align:center; font-family:\'Times New Roman\',Times,serif; font-size:14pt; font-weight:bold; margin:5pt 0 10pt 0;">LEMBAR JAWABAN ISIAN</p>' +
                        identitasLjkHtml +
                        '<p style="font-weight:bold; font-size:10pt; margin:0 0 5pt 0; font-family:\'Times New Roman\',Times,serif;">ISIAN (' + curStart + ' - ' + curEnd + ')</p>' +
                        window.bangunTabelIsianLJK(curStart, chunkIS, true);
                    ljkPages.push(halIS);
                    offsetIS += chunkIS;
                }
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

        let pdfHtml =
            '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + judulUpper + '</title>' +
            '<script>' +
            'window.MathJax = { tex: { inlineMath: [["$", "$"], ["\\\\(", "\\\\)"]], displayMath: [["$$", "$$"], ["\\\\[", "\\\\]"]] }, startup: { pageReady: function() { return MathJax.startup.defaultPageReady().then(function() { window.mathjaxRendered = true; }); } } };' +
            '</script>' +
            '<script async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>' +
            '<style>' +
                '@page { size: A4 portrait; margin: 0.5in; }' +
                '* { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }' +
                'body { font-family: "Times New Roman", Times, serif; font-size: 10pt; color: #000000; margin: 0; padding: 0; background: #ffffff; }' +
                'img { max-width: 100%; height: auto; }' +
                '.satu-kolom { width: 100%; text-align: left; }' +
                '.dua-kolom { column-count: 2; column-gap: 2.13ch; width: 100%; text-align: left; column-fill: auto; }' +
                '.soal-item-cetak, .dua-kolom p { break-inside: auto !important; page-break-inside: auto !important; orphans: 1; widows: 1; }' +
                '.page-break { page-break-before: always; break-before: page; }' +
                '.print-table { width: 100%; border-collapse: collapse; border: none; }' +
                '.pdf-footer-content { font-size: 9pt; color: #333; padding-top: 5px; border-top: 1px solid #000; font-style: italic; text-align: left; margin-top: 10px; }' +
            '</style></head><body>' +
                '<table class="print-table">' +
                '<tbody><tr><td>' +
                    '<div class="satu-kolom">' + kopAktifHtml + blokIdentitasHtml + '</div>' +
                    '<div class="dua-kolom">' + soalHtml + '</div>' +
                '</td></tr></tbody>' +
                '<tfoot><tr><td>' + footerHtml + '</td></tr></tfoot>' +
                '</table>';

        ljkPages.forEach(function(pageHtml) {
            pdfHtml += '<div class="page-break">' +
                '<table class="print-table">' +
                '<tbody><tr><td class="satu-kolom">' + pageHtml + '</td></tr></tbody>' +
                '<tfoot><tr><td>' + footerHtml + '</td></tr></tfoot>' +
                '</table></div>';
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

    window.bukaModalPilihOpsiExportSoal(format, judul, jmlPG, jmlIS, eksekusiCetak);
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