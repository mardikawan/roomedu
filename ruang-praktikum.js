/* =========================================================================
   MODUL RUANG PRAKTIKUM V2 (LKPD DIGITAL — MY WORKSPACE)
   - Kop Surat Resmi (Hanya Halaman 1) + Upload Gambar Kop / Logo (Cloud Sync)
   - Footer Otomatis Tiap Halaman: "Praktikum [Judul]" + Nomor Halaman (PDF)
   - Identitas 2 Kolom (Judul, Nama/Kelompok, 5 Baris Anggota, & Tanggal)
   - Upload Gambar (Auto-Kompres) di Langkah Kerja, Pertanyaan, & Dasar Teori
   - Editor Tabel Pengamatan Langsung (WYSIWYG + Merge/Split Sel = 100% PDF)
   - Halaman Terakhir Terpisah: Dasar Teori (Rich Text + Subscript/Superscript)
   ========================================================================= */

(function() {
    window._rpState = {
        list: [],
        activeId: '',
        filterKelas: 'Semua',
        searchQuery: '',
        loadedFromServer: false,
        activeCell: { r: 0, c: 0 },
        kopConfig: null
    };

    window.rpGetGuru = function() {
        return (window.guruAktif || sessionStorage.getItem('guruTarget') || sessionStorage.getItem('username') || 'mahardika')
            .toString().trim().toLowerCase();
    };

    window.rpEsc = function(str) {
        return String(str === undefined || str === null ? '' : str)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };

    window.rpEscCssStr = function(str) {
        return String(str || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/[\r\n]+/g, ' ');
    };

    window.rpLocalKey = function() {
        return 'ws_ruang_praktikum_' + window.rpGetGuru();
    };

    window.rpKopLocalKey = function() {
        return 'ws_kop_surat_lkpd_' + window.rpGetGuru();
    };

    window.rpDefaultKopConfig = function() {
        return {
            mode: 'teks', // 'gambar' | 'teks'
            gambarUrl: '',
            logoKiri: '',
            logoKanan: '',
            yayasan: 'YAYASAN PENDIDIKAN BODHI DHARMA',
            sekolah: 'SMAS BODHI DHARMA BATAM',
            alamat: 'Jl. Raja Ali Haji, Komplek Bodhi Dharma, Nagoya – Batam',
            kontak: 'Website: smabodhidharmabatam.sch.id'
        };
    };

    window.rpNormalisasiLangkah = function(item) {
        if (typeof item === 'string') return { teks: item, sub: [], gambar: '', gambarLebar: 65 };
        if (item && typeof item === 'object') {
            return {
                teks: String(item.teks || ''),
                sub: Array.isArray(item.sub) ? item.sub.map(function(s) { return String(s || ''); }) : [],
                gambar: String(item.gambar || ''),
                gambarLebar: Number(item.gambarLebar) || 65
            };
        }
        return { teks: '', sub: [], gambar: '', gambarLebar: 65 };
    };

    window.rpNormalisasiPertanyaan = function(item) {
        if (!item || typeof item !== 'object') return { soal: '', kunci: '', gambar: '', gambarLebar: 60 };
        return {
            soal: String(item.soal || ''),
            kunci: String(item.kunci || ''),
            gambar: String(item.gambar || ''),
            gambarLebar: Number(item.gambarLebar) || 60
        };
    };

    window.rpBuatCellKosong = function(teks, align) {
        return { text: String(teks || ''), cs: 1, rs: 1, hidden: false, align: align || 'left' };
    };

    window.rpPerbaikiStrukturTabel = function(grid) {
        if (!Array.isArray(grid) || grid.length === 0) return grid;
        let numRows = grid.length;
        let numCols = 1;
        grid.forEach(function(row) {
            if (row && Array.isArray(row.cells) && row.cells.length > numCols) {
                numCols = row.cells.length;
            }
        });

        for (let r = 0; r < numRows; r++) {
            if (!grid[r]) grid[r] = { isHeader: r === 0, cells: [] };
            if (!Array.isArray(grid[r].cells)) grid[r].cells = [];
            while (grid[r].cells.length < numCols) {
                grid[r].cells.push(window.rpBuatCellKosong('', grid[r].isHeader ? 'center' : 'left'));
            }
        }

        let covered = Array.from({ length: numRows }, function() {
            return new Array(numCols).fill(false);
        });

        for (let r = 0; r < numRows; r++) {
            for (let c = 0; c < numCols; c++) {
                let cell = grid[r].cells[c] || window.rpBuatCellKosong('', grid[r].isHeader ? 'center' : 'left');
                grid[r].cells[c] = cell;

                if (covered[r][c]) {
                    cell.hidden = true;
                    cell.cs = 1;
                    cell.rs = 1;
                    continue;
                }

                // Sel yang tidak tertutup merge lain wajib muncul kembali (sembuhkan sel bolong)
                cell.hidden = false;
                let wantCs = Math.max(1, Math.min(numCols - c, parseInt(cell.cs, 10) || 1));
                let maxCs = 1;
                while (maxCs < wantCs && !covered[r][c + maxCs]) maxCs++;

                let wantRs = Math.max(1, Math.min(numRows - r, parseInt(cell.rs, 10) || 1));
                let maxRs = 1;
                while (maxRs < wantRs) {
                    let okRow = true;
                    for (let cc = c; cc < c + maxCs; cc++) {
                        if (covered[r + maxRs][cc]) { okRow = false; break; }
                    }
                    if (!okRow) break;
                    maxRs++;
                }

                cell.cs = maxCs;
                cell.rs = maxRs;
                for (let rr = r; rr < r + maxRs; rr++) {
                    for (let cc = c; cc < c + maxCs; cc++) {
                        covered[rr][cc] = true;
                    }
                }
            }
        }
        return grid;
    };

    window.rpPastikanTabelGrid = function(cur) {
        if (!cur) return [];
        if (Array.isArray(cur.tabelGrid) && cur.tabelGrid.length > 0) {
            cur.tabelGrid.forEach(function(row) {
                if (!row.cells || !Array.isArray(row.cells)) row.cells = [window.rpBuatCellKosong('', 'left')];
                row.cells = row.cells.map(function(c) {
                    return {
                        text: String((c && c.text) || ''),
                        cs: Math.max(1, parseInt(c && c.cs, 10) || 1),
                        rs: Math.max(1, parseInt(c && c.rs, 10) || 1),
                        hidden: Boolean(c && c.hidden),
                        align: (c && c.align) || (row.isHeader ? 'center' : 'left')
                    };
                });
            });
            return window.rpPerbaikiStrukturTabel(cur.tabelGrid);
        }

        // Konversi otomatis format lama (tabelKolom & tabelBaris) ke tabelGrid WYSIWYG
        let cols = (Array.isArray(cur.tabelKolom) && cur.tabelKolom.length > 0)
            ? cur.tabelKolom
            : ['No', 'Perlakuan / Objek', 'Hasil Pengamatan', 'Keterangan'];
        let nRows = Math.max(1, parseInt(cur.tabelBaris, 10) || 4);

        let grid = [{
            isHeader: true,
            cells: cols.map(function(c) { return window.rpBuatCellKosong(c, 'center'); })
        }];
        for (let r = 0; r < nRows; r++) {
            grid.push({
                isHeader: false,
                cells: cols.map(function(c, ci) {
                    let isNo = (ci === 0 && String(c).trim().toLowerCase() === 'no');
                    return window.rpBuatCellKosong(isNo ? String(r + 1) : '', isNo ? 'center' : 'left');
                })
            });
        }
        cur.tabelGrid = grid;
        return grid;
    };

    window.rpLabelSubHuruf = function(subIdx) {
        return String.fromCharCode(97 + (subIdx % 26)) + ')';
    };

    window.rpBuatContohDefault = function() {
        return {
            id: 'rp_contoh_katalase',
            judul: 'Uji Aktivitas Enzim Katalase pada Hati Ayam',
            kelas: 'XII',
            mapel: 'Biologi',
            tanggal: (typeof window.wsDashTodayISO === 'function') ? window.wsDashTodayISO() : '',
            k3: 'Gunakan jas lab & sarung tangan saat menangani H2O2 (Hidrogen Peroksida), HCl, dan NaOH. Berhati-hati saat menyalakan lidi bara api.',
            tujuan: [
                'Mengamati pengaruh perbedaan pH dan suhu terhadap kerja enzim katalase.',
                'Membuktikan hasil penguraian H2O2 berupa gas oksigen (O2) menggunakan uji nyala bara api.'
            ],
            alatBahan: [
                { nama: 'Tabung reaksi & rak tabung', jumlah: '5 buah', fungsi: 'Wadah reaksi tiap perlakuan' },
                { nama: 'Ekstrak hati ayam segar', jumlah: '10 mL', fungsi: 'Sumber enzim katalase' },
                { nama: 'Larutan H2O2 3%', jumlah: '10 mL', fungsi: 'Substrat enzim katalase' },
                { nama: 'Larutan HCl 1M & NaOH 1M', jumlah: 'Secukupnya', fungsi: 'Pengatur suasana asam dan basa' },
                { nama: 'Lidi & korek api', jumlah: '5 batang', fungsi: 'Penguji keberadaan gas O2 (bara api)' }
            ],
            langkah: [
                {
                    teks: 'Siapkan 5 tabung reaksi dan masukkan masing-masing 2 mL ekstrak hati ayam.',
                    sub: [
                        'Beri label A (Netral), B (Asam), C (Basa), D (Panas), dan E (Dingin).',
                        'Pastikan seluruh tabung reaksi dalam kondisi bersih dan kering.'
                    ],
                    gambar: '',
                    gambarLebar: 65
                },
                {
                    teks: 'Berikan perlakuan pH dan suhu pada tiap tabung:',
                    sub: [
                        'Tambahkan 5 tetes HCl pada tabung B dan 5 tetes NaOH pada tabung C.',
                        'Panaskan tabung D di penangas air (±70°C) dan dinginkan tabung E dalam es batu.'
                    ],
                    gambar: '',
                    gambarLebar: 65
                },
                {
                    teks: 'Teteskan 2 mL larutan H2O2 ke dalam tiap tabung secara bergantian, tutup mulut tabung sebentar, lalu masukkan lidi membara.',
                    sub: [],
                    gambar: '',
                    gambarLebar: 65
                },
                {
                    teks: 'Amati banyaknya gelembung gas dan nyala bara api pada setiap tabung, lalu catat pada tabel pengamatan.',
                    sub: [],
                    gambar: '',
                    gambarLebar: 65
                }
            ],
            tabelGrid: [
                {
                    isHeader: true,
                    cells: [
                        { text: 'Tabung / Perlakuan', cs: 1, rs: 1, hidden: false, align: 'center' },
                        { text: 'Gelembung Gas (-/+/++/+++)', cs: 1, rs: 1, hidden: false, align: 'center' },
                        { text: 'Nyala Bara Api', cs: 1, rs: 1, hidden: false, align: 'center' },
                        { text: 'Keterangan', cs: 1, rs: 1, hidden: false, align: 'center' }
                    ]
                },
                { isHeader: false, cells: [window.rpBuatCellKosong('A (Netral)', 'left'), window.rpBuatCellKosong('', 'center'), window.rpBuatCellKosong('', 'center'), window.rpBuatCellKosong('', 'left')] },
                { isHeader: false, cells: [window.rpBuatCellKosong('B (Asam / HCl)', 'left'), window.rpBuatCellKosong('', 'center'), window.rpBuatCellKosong('', 'center'), window.rpBuatCellKosong('', 'left')] },
                { isHeader: false, cells: [window.rpBuatCellKosong('C (Basa / NaOH)', 'left'), window.rpBuatCellKosong('', 'center'), window.rpBuatCellKosong('', 'center'), window.rpBuatCellKosong('', 'left')] },
                { isHeader: false, cells: [window.rpBuatCellKosong('D (Panas ±70°C)', 'left'), window.rpBuatCellKosong('', 'center'), window.rpBuatCellKosong('', 'center'), window.rpBuatCellKosong('', 'left')] },
                { isHeader: false, cells: [window.rpBuatCellKosong('E (Dingin / Es)', 'left'), window.rpBuatCellKosong('', 'center'), window.rpBuatCellKosong('', 'center'), window.rpBuatCellKosong('', 'left')] }
            ],
            pertanyaan: [
                {
                    soal: 'Pada perlakuan manakah enzim katalase bekerja paling optimal? Jelaskan alasannya!',
                    kunci: 'Pada tabung A (Netral, suhu ruang) karena enzim katalase bekerja optimal pada pH netral (~7) dan suhu fisiologis (~37°C).',
                    gambar: '',
                    gambarLebar: 60
                },
                {
                    soal: 'Mengapa pada tabung D (dipanaskan) tidak terbentuk gelembung gas maupun nyala bara api?',
                    kunci: 'Suhu tinggi menyebabkan denaturasi protein enzim sehingga sisi aktif enzim rusak dan tidak dapat mengikat substrat H2O2.',
                    gambar: '',
                    gambarLebar: 60
                },
                {
                    soal: 'Tuliskan reaksi kimia penguraian H2O2 oleh enzim katalase dan simpulkan hasil praktikum!',
                    kunci: '2 H2O2 --(katalase)--> 2 H2O + O2. Kerja enzim dipengaruhi oleh suhu dan pH lingkungan.',
                    gambar: '',
                    gambarLebar: 60
                }
            ],
            dasarTeori: '<p><b>Enzim</b> merupakan biokatalisator organik tersusun atas protein yang berfungsi mempercepat laju reaksi metabolisme tanpa ikut bereaksi. Salah satu enzim penting di dalam sel eukariotik (terutama pada organel peroksisom sel hati) adalah <b>enzim katalase</b>.</p><p>Enzim katalase berperan menguraikan hidrogen peroksida (H<sub>2</sub>O<sub>2</sub>) yang bersifat toksik bagi sel menjadi air (H<sub>2</sub>O) dan gas oksigen (O<sub>2</sub>) sesuai reaksi: <b>2 H<sub>2</sub>O<sub>2</sub> &rarr; 2 H<sub>2</sub>O + O<sub>2</sub></b>.</p><p>Aktivitas enzim sangat dipengaruhi oleh faktor lingkungan, terutama <b>suhu</b> dan <b>derajat keasaman (pH)</b>. Pada suhu terlalu tinggi, struktur tersier protein enzim mengalami <i>denaturasi</i> sehingga sisi aktifnya rusak secara permanen, sedangkan pada suhu terlalu rendah enzim bersifat tidak aktif sementara.</p>',
            updatedAt: Date.now()
        };
    };

    // --- KOMPRESI GAMBAR OTOMATIS (RINGAN UNTUK FIREBASE & TAJAM DI A4) ---
    window.rpKompresGambarFile = function(file, maxW, onDone) {
        if (!file) return;
        let reader = new FileReader();
        reader.onload = function(ev) {
            let img = new Image();
            img.onload = function() {
                let lim = maxW || 960;
                let sc = img.width > lim ? (lim / img.width) : 1;
                let c = document.createElement('canvas');
                c.width = Math.max(1, Math.round(img.width * sc));
                c.height = Math.max(1, Math.round(img.height * sc));
                let ctx = c.getContext('2d');
                let isPng = (file.type === 'image/png');
                if (!isPng) {
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, c.width, c.height);
                }
                ctx.drawImage(img, 0, 0, c.width, c.height);
                let out = isPng ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.8);
                if (out.length > 380000) {
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, c.width, c.height);
                    ctx.drawImage(img, 0, 0, c.width, c.height);
                    out = c.toDataURL('image/jpeg', 0.76);
                }
                onDone(out);
            };
            img.onerror = function() { alert('❌ Gagal membaca file gambar.'); };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    };

    window.rpPilihFileGambar = function(maxW, cb) {
        let inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = 'image/*';
        inp.onchange = function() {
            if (inp.files && inp.files[0]) {
                window.rpKompresGambarFile(inp.files[0], maxW, cb);
            }
        };
        inp.click();
    };

    window.rpPasangCSS = function() {
        let old = document.getElementById('css-ruang-praktikum-ws');
        if (old) old.remove();
        let st = document.createElement('style');
        st.id = 'css-ruang-praktikum-ws';
        st.textContent =
            '.rp-shell { display:grid; grid-template-columns:270px 1fr; gap:14px; height:100%; min-height:0; padding:14px; box-sizing:border-box; background:#f1f5f9; font-family:"Poppins",sans-serif; }' +
            '.rp-sidebar { background:#ffffff; border:1px solid #cbd5e1; border-radius:12px; display:flex; flex-direction:column; overflow:hidden; min-height:0; }' +
            '.rp-side-head { padding:12px; background:#0b3954; color:#ffffff; display:flex; flex-direction:column; gap:8px; }' +
            '.rp-side-list { flex:1; overflow-y:auto; padding:8px; display:flex; flex-direction:column; gap:6px; }' +
            '.rp-list-item { width:100%; text-align:left; background:#f8fafc; border:1.5px solid #e2e8f0; border-radius:9px; padding:9px 10px; cursor:pointer; font-family:inherit; transition:0.15s; box-sizing:border-box; }' +
            '.rp-list-item:hover { border-color:#0284c7; background:#f0f9ff; }' +
            '.rp-list-item.active { border-color:#0284c7; background:#e0f2fe; box-shadow:0 3px 10px rgba(2,132,199,0.12); }' +
            '.rp-editor { background:#ffffff; border:1px solid #cbd5e1; border-radius:12px; display:flex; flex-direction:column; overflow:hidden; min-height:0; }' +
            '.rp-toolbar { padding:10px 14px; background:#f8fafc; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; }' +
            '.rp-btn { border:none; border-radius:8px; padding:6px 11px; font-family:inherit; font-size:11.5px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:5px; white-space:nowrap; }' +
            '.rp-btn.primary { background:#0b3954; color:#ffffff; }' +
            '.rp-btn.green { background:#16a34a; color:#ffffff; }' +
            '.rp-btn.purple { background:#7c3aed; color:#ffffff; }' +
            '.rp-btn.amber { background:#d97706; color:#ffffff; }' +
            '.rp-btn.blue { background:#0284c7; color:#ffffff; }' +
            '.rp-btn.danger { background:#fee2e2; color:#b91c1c; }' +
            '.rp-btn.soft { background:#e2e8f0; color:#334155; }' +
            '.rp-scroll { flex:1; overflow-y:auto; padding:16px; display:flex; flex-direction:column; gap:14px; }' +
            '.rp-sec { background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px 14px; display:flex; flex-direction:column; gap:8px; }' +
            '.rp-sec-head { display:flex; justify-content:space-between; align-items:center; gap:8px; border-bottom:1px dashed #cbd5e1; padding-bottom:6px; flex-wrap:wrap; }' +
            '.rp-sec-title { font-size:13px; font-weight:800; color:#0b3954; }' +
            '.rp-grid-2 { display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:8px; }' +
            '.rp-field label { display:block; font-size:11px; font-weight:700; color:#475569; margin-bottom:3px; }' +
            '.rp-input, .rp-textarea { width:100%; box-sizing:border-box; border:1px solid #cbd5e1; border-radius:7px; padding:7px 9px; font-family:inherit; font-size:12.5px; color:#0f172a; background:#ffffff; outline:none; }' +
            '.rp-input:focus, .rp-textarea:focus { border-color:#0284c7; box-shadow:0 0 0 2px rgba(2,132,199,0.14); }' +
            '.rp-row-flex { display:flex; gap:6px; align-items:flex-start; }' +
            '.rp-num-badge { min-width:26px; height:28px; border-radius:7px; background:#0b3954; color:#fef08a; display:inline-flex; align-items:center; justify-content:center; font-size:11.5px; font-weight:800; flex-shrink:0; margin-top:2px; }' +
            '.rp-sub-badge { min-width:26px; height:28px; border-radius:7px; background:#e0f2fe; color:#0369a1; border:1px solid #7dd3fc; display:inline-flex; align-items:center; justify-content:center; font-size:11.5px; font-weight:800; flex-shrink:0; margin-top:1px; }' +
            '.rp-step-card { background:#ffffff; border:1px solid #e2e8f0; border-radius:9px; padding:9px; display:flex; flex-direction:column; gap:7px; }' +
            '.rp-sub-list { margin-left:32px; padding-left:10px; border-left:2px dashed #bae6fd; display:flex; flex-direction:column; gap:6px; }' +
            '.rp-sub-add-btn { border:1px solid #7dd3fc; background:#f0f9ff; color:#0369a1; border-radius:7px; padding:4px 8px; font-family:inherit; font-size:11px; font-weight:800; cursor:pointer; white-space:nowrap; height:28px; margin-top:2px; flex-shrink:0; }' +
            '.rp-sub-add-btn:hover { background:#e0f2fe; }' +
            '.rp-del-mini { border:none; background:#fee2e2; color:#dc2626; border-radius:7px; width:28px; height:28px; font-weight:800; cursor:pointer; flex-shrink:0; margin-top:2px; }' +
            '.rp-alat-grid { display:grid; grid-template-columns:1.5fr 0.7fr 1.3fr 28px; gap:6px; align-items:center; }' +
            '.rp-img-preview-box { margin-left:32px; background:#f8fafc; border:1px dashed #94a3b8; border-radius:8px; padding:8px; display:flex; flex-direction:column; gap:6px; align-items:center; }' +
            '.rp-img-preview-box img { max-height:220px; border-radius:6px; border:1px solid #cbd5e1; object-fit:contain; }' +
            /* Editor Tabel Pengamatan WYSIWYG */
            '.rp-tbl-bar { display:flex; gap:5px; flex-wrap:wrap; align-items:center; background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:6px 8px; }' +
            '.rp-tbl-btn { border:1px solid #cbd5e1; background:#f8fafc; color:#1e293b; border-radius:6px; padding:4px 8px; font-family:inherit; font-size:11px; font-weight:700; cursor:pointer; }' +
            '.rp-tbl-btn:hover { background:#e0f2fe; border-color:#38bdf8; color:#0369a1; }' +
            '.rp-tbl-btn.is-danger:hover { background:#fee2e2; border-color:#fca5a5; color:#b91c1c; }' +
            '.rp-wysiwyg-tbl-wrap { overflow-x:auto; background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:10px; }' +
            '.rp-wysiwyg-tbl { width:100%; border-collapse:collapse; font-family:Arial,sans-serif; font-size:12.5px; background:#ffffff; }' +
            '.rp-wysiwyg-tbl th, .rp-wysiwyg-tbl td { border:1px solid #475569; padding:7px 9px; min-width:85px; min-height:28px; height:30px; vertical-align:middle; outline:none; cursor:text; }' +
            '.rp-wysiwyg-tbl th { background:#f1f5f9; font-weight:700; color:#0f172a; }' +
            '.rp-wysiwyg-tbl .is-active-cell { box-shadow:inset 0 0 0 2.5px #0284c7; background:#f0f9ff !important; }' +
            /* Editor Dasar Teori */
            '.rp-rte-bar { display:flex; gap:4px; flex-wrap:wrap; align-items:center; background:#ffffff; border:1px solid #cbd5e1; border-bottom:none; border-radius:8px 8px 0 0; padding:6px 8px; }' +
            '.rp-rte-editor { min-height:190px; background:#ffffff; border:1px solid #cbd5e1; border-radius:0 0 8px 8px; padding:12px 14px; font-family:Arial,sans-serif; font-size:13px; line-height:1.6; color:#0f172a; outline:none; }' +
            '.rp-rte-editor:focus { border-color:#0284c7; }' +
            '.rp-rte-editor img { max-width:85%; height:auto; border-radius:6px; border:1px solid #cbd5e1; display:block; margin:8px auto; }' +
            '@media (max-width: 900px) { .rp-shell { grid-template-columns:1fr; height:auto; } .rp-sidebar { max-height:230px; } .rp-alat-grid { grid-template-columns:1fr 1fr; } .rp-sub-list, .rp-img-preview-box { margin-left:10px; } }';
        document.head.appendChild(st);
    };

    window.pastikanDOMRuangPraktikumAda = function() {
        window.rpPasangCSS();

        let sb = document.getElementById('admin-ws-sidebar');
        if (sb && !sb.querySelector('[data-ws-menu="ruang-praktikum"]')) {
            let btnEkskul = sb.querySelector('[data-ws-menu="ekstrakurikuler"]');
            let btnPrak = document.createElement('button');
            btnPrak.type = 'button';
            btnPrak.className = 'admin-ws-nav-item';
            btnPrak.setAttribute('data-ws-menu', 'ruang-praktikum');
            btnPrak.onclick = function() { window.pindahMenuAdminWS('ruang-praktikum'); };
            btnPrak.innerHTML =
                '<span class="aws-nav-ico">🧪</span>' +
                '<span class="aws-nav-txt">Ruang Praktikum</span>';
            if (btnEkskul && btnEkskul.parentNode) {
                btnEkskul.parentNode.insertBefore(btnPrak, btnEkskul.nextSibling);
            } else {
                sb.appendChild(btnPrak);
            }
        }

        let modal = document.getElementById('modal-ruang-praktikum');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'modal-ruang-praktikum';
            modal.className = 'modal-overlay admin-ws-docked';
            modal.style.display = 'none';
            modal.innerHTML =
                '<div class="modal-box" style="width:100%; height:100%; max-width:none; max-height:none; border-radius:0; box-shadow:none;">' +
                    '<div id="rp-workspace-root" style="width:100%; height:100%; min-height:0;"></div>' +
                '</div>';
            let stage = document.getElementById('admin-ws-stage');
            (stage || document.body).appendChild(modal);
        }
    };

    // --- KOP SURAT CONFIG (CLOUD + LOCALSTORAGE) ---
    window.rpAmbilKopConfig = function() {
        if (window._rpState.kopConfig) return window._rpState.kopConfig;
        let def = window.rpDefaultKopConfig();
        try {
            let raw = localStorage.getItem(window.rpKopLocalKey());
            if (raw) {
                let parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') def = Object.assign(def, parsed);
            }
        } catch (e) {}
        window._rpState.kopConfig = def;
        return def;
    };

    window.rpSimpanKopConfig = function(cfg) {
        window._rpState.kopConfig = cfg;
        try { localStorage.setItem(window.rpKopLocalKey(), JSON.stringify(cfg)); } catch (e) {}
        let path = 'data_guru/' + window.rpGetGuru() + '/admin_kop_surat_lkpd';
        if (typeof window.tulisDataRestFirebase === 'function') {
            window.tulisDataRestFirebase(path, cfg, 'PUT');
        }
    };

    window.rpMuatKopDariServer = function() {
        let path = 'data_guru/' + window.rpGetGuru() + '/admin_kop_surat_lkpd';
        if (typeof window.bacaDataRestFirebase !== 'function') return;
        window.bacaDataRestFirebase(path, function(val) {
            if (val && typeof val === 'object') {
                window._rpState.kopConfig = Object.assign(window.rpDefaultKopConfig(), val);
                try { localStorage.setItem(window.rpKopLocalKey(), JSON.stringify(window._rpState.kopConfig)); } catch (e) {}
            }
        }, null, { forceRefresh: false, ttlMs: 30000 });
    };

    window.rpBukaModalKopSurat = function() {
        let old = document.getElementById('modal-rp-kop-surat');
        if (old) old.remove();
        let cfg = Object.assign({}, window.rpAmbilKopConfig());
        let e = window.rpEsc;

        let m = document.createElement('div');
        m.id = 'modal-rp-kop-surat';
        m.className = 'modal-overlay';
        m.style.cssText = 'display:flex; z-index:10000250;';
        m.onclick = function(ev) { if (ev.target === m) m.remove(); };

        let renderIsi = function() {
            let previewKop = window.rpBangunHTMLKopSurat(cfg);
            m.innerHTML =
                '<div class="modal-box" style="width:620px; max-width:95vw; max-height:90dvh; border-radius:14px; overflow:hidden;">' +
                    '<div class="modal-header" style="background:#0b3954; color:#ffffff; padding:12px 16px;">' +
                        '<div><h3 style="margin:0; font-size:15px;">🏛️ Pengaturan Kop Surat LKPD (Khusus Halaman 1)</h3><div style="font-size:11px; color:#bae6fd;">Tersimpan permanen untuk seluruh cetakan Ruang Praktikum.</div></div>' +
                        '<button type="button" id="rp-kop-close" class="close-btn" style="color:#ffffff;">✕</button>' +
                    '</div>' +
                    '<div class="modal-body" style="padding:14px; background:#f8fafc; display:flex; flex-direction:column; gap:10px;">' +
                        '<div style="display:flex; gap:8px;">' +
                            '<button type="button" id="rp-kop-tab-gambar" class="rp-btn ' + (cfg.mode === 'gambar' ? 'primary' : 'soft') + '">🖼️ Pakai Gambar Kop Surat (1 File Penuh)</button>' +
                            '<button type="button" id="rp-kop-tab-teks" class="rp-btn ' + (cfg.mode !== 'gambar' ? 'primary' : 'soft') + '">📝 Pakai Kop Teks + Logo</button>' +
                        '</div>' +
                        (cfg.mode === 'gambar'
                            ? '<div class="rp-sec">' +
                                  '<div style="font-size:11.5px; color:#475569;">Upload gambar kop surat sekolah (PNG/JPG). Gambar ini akan muncul utuh di bagian paling atas <b>Halaman 1</b> saja.</div>' +
                                  '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
                                      '<button type="button" id="rp-kop-up-img" class="rp-btn blue">📤 Upload Gambar Kop Surat</button>' +
                                      (cfg.gambarUrl ? '<button type="button" id="rp-kop-del-img" class="rp-btn danger">🗑️ Hapus Gambar</button>' : '') +
                                  '</div>' +
                              '</div>'
                            : '<div class="rp-sec">' +
                                  '<div class="rp-grid-2">' +
                                      '<div class="rp-field"><label>Nama Yayasan / Instansi Atas:</label><input type="text" id="rp-kop-yayasan" class="rp-input" value="' + e(cfg.yayasan) + '"></div>' +
                                      '<div class="rp-field"><label>Nama Sekolah (Tebal):</label><input type="text" id="rp-kop-sekolah" class="rp-input" value="' + e(cfg.sekolah) + '"></div>' +
                                      '<div class="rp-field"><label>Alamat Sekolah:</label><input type="text" id="rp-kop-alamat" class="rp-input" value="' + e(cfg.alamat) + '"></div>' +
                                      '<div class="rp-field"><label>Website / Telp / Email:</label><input type="text" id="rp-kop-kontak" class="rp-input" value="' + e(cfg.kontak) + '"></div>' +
                                  '</div>' +
                                  '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">' +
                                      '<button type="button" id="rp-kop-up-l" class="rp-btn soft">🖼️ Upload Logo Kiri' + (cfg.logoKiri ? ' ✓' : '') + '</button>' +
                                      '<button type="button" id="rp-kop-up-r" class="rp-btn soft">🖼️ Upload Logo Kanan' + (cfg.logoKanan ? ' ✓' : '') + '</button>' +
                                      ((cfg.logoKiri || cfg.logoKanan) ? '<button type="button" id="rp-kop-del-logos" class="rp-btn danger">🗑️ Hapus Logo</button>' : '') +
                                  '</div>' +
                              '</div>') +
                        '<div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:12px;">' +
                            '<div style="font-size:10.5px; font-weight:800; color:#64748b; margin-bottom:6px;">PRATINJAU KOP SURAT (HALAMAN 1):</div>' +
                            previewKop +
                        '</div>' +
                        '<div style="display:flex; justify-content:flex-end; gap:8px;">' +
                            '<button type="button" id="rp-kop-batal" class="rp-btn soft">Batal</button>' +
                            '<button type="button" id="rp-kop-simpan" class="rp-btn green">💾 Simpan Kop Surat</button>' +
                        '</div>' +
                    '</div>' +
                '</div>';

            let syncTeks = function() {
                let y = document.getElementById('rp-kop-yayasan');
                let s = document.getElementById('rp-kop-sekolah');
                let a = document.getElementById('rp-kop-alamat');
                let k = document.getElementById('rp-kop-kontak');
                if (y) cfg.yayasan = y.value;
                if (s) cfg.sekolah = s.value;
                if (a) cfg.alamat = a.value;
                if (k) cfg.kontak = k.value;
            };

            document.getElementById('rp-kop-close').onclick = function() { m.remove(); };
            document.getElementById('rp-kop-batal').onclick = function() { m.remove(); };
            document.getElementById('rp-kop-tab-gambar').onclick = function() { syncTeks(); cfg.mode = 'gambar'; renderIsi(); };
            document.getElementById('rp-kop-tab-teks').onclick = function() { syncTeks(); cfg.mode = 'teks'; renderIsi(); };

            let btnUpImg = document.getElementById('rp-kop-up-img');
            if (btnUpImg) btnUpImg.onclick = function() {
                window.rpPilihFileGambar(1200, function(url) { cfg.gambarUrl = url; renderIsi(); });
            };
            let btnDelImg = document.getElementById('rp-kop-del-img');
            if (btnDelImg) btnDelImg.onclick = function() { cfg.gambarUrl = ''; renderIsi(); };

            let btnUpL = document.getElementById('rp-kop-up-l');
            if (btnUpL) btnUpL.onclick = function() {
                syncTeks();
                window.rpPilihFileGambar(300, function(url) { cfg.logoKiri = url; renderIsi(); });
            };
            let btnUpR = document.getElementById('rp-kop-up-r');
            if (btnUpR) btnUpR.onclick = function() {
                syncTeks();
                window.rpPilihFileGambar(300, function(url) { cfg.logoKanan = url; renderIsi(); });
            };
            let btnDelLog = document.getElementById('rp-kop-del-logos');
            if (btnDelLog) btnDelLog.onclick = function() { syncTeks(); cfg.logoKiri = ''; cfg.logoKanan = ''; renderIsi(); };

            document.getElementById('rp-kop-simpan').onclick = function() {
                syncTeks();
                window.rpSimpanKopConfig(cfg);
                m.remove();
            };
        };

        document.body.appendChild(m);
        renderIsi();
    };

    window.rpBangunHTMLKopSurat = function() {
        return '<div class="kop-halaman-1">' +
            '<table style="width:100%; border-collapse:collapse; border-bottom:3px solid #000; margin-bottom:2pt;">' +
               '<tr>' +
                  '<td style="width:15%; text-align:center; vertical-align:middle; padding-bottom:5pt; border:none;">' +
                     '<img src="https://lh3.googleusercontent.com/d/1lxMkCHRQ4uDmeuGUZ4kay_PW8GJU28KE" referrerpolicy="no-referrer" onload="this.dataset.done=\'1\'" onerror="var s=Number(this.dataset.fb||0);if(s===0){this.dataset.fb=1;this.src=\'https://drive.google.com/thumbnail?id=1lxMkCHRQ4uDmeuGUZ4kay_PW8GJU28KE&sz=w400\';}else if(s===1){this.dataset.fb=2;this.src=\'https://lh3.googleusercontent.com/d/1lxMkCHRQ4uDmeuGUZ4kay_PW8GJU28KE=w400\';}else{this.dataset.done=\'1\';}" style="width:115px; height:auto;">' +
                  '</td>' +
                  '<td style="width:85%; text-align:center; vertical-align:middle; line-height:1.2; padding-bottom:5pt; border:none;">' +
                     '<div style="font-size:12pt; font-weight:bold; color:#000080; margin-bottom:2pt; font-family:\'Times New Roman\',Times,serif;">Yayasan Buddhayana Batam</div>' +
                     '<div style="font-size:16pt; font-weight:bold; color:#000080; margin-bottom:2pt; font-family:\'Times New Roman\',Times,serif;">SMAS BODHI DHARMA BATAM</div>' +
                     '<div style="font-size:14pt; font-weight:bold; color:#cc0000; font-family:\'KaiTi\', \'SimSun\', serif; margin-bottom:2pt;">菩 提 达 摩 学 校</div>' +
                     '<div style="font-size:9pt; color:#000; font-family:\'Times New Roman\',Times,serif;">NPSN : 69900648<br>TERAKREDITASI A<br>Email : smabodhidharmabatam@gmail.com</div>' +
                     '<div style="font-size:8pt; color:#000; font-family:\'Times New Roman\',Times,serif;">Komp. Limindo Trade Centre, Kel. Taman Baloi Kec. Batam Kota, Kota Batam - Telp. (0778) 416 7266, 4167436</div>' +
                  '</td>' +
               '</tr>' +
            '</table>' +
            '<div style="border-top:1px solid #000; width:100%; height:1px; margin-bottom:15pt;"></div>' +
        '</div>';
    };

    // --- PENYIMPANAN & MUAT DATA ---
    window.rpSimpanKeServer = function(silent) {
        let payload = {
            list: window._rpState.list || [],
            updatedAt: Date.now()
        };
        try { localStorage.setItem(window.rpLocalKey(), JSON.stringify(payload)); } catch (e) {}
        let path = 'data_guru/' + window.rpGetGuru() + '/admin_ruang_praktikum';
        if (typeof window.tulisDataRestFirebase === 'function') {
            window.tulisDataRestFirebase(path, payload, 'PUT');
        }
        let stEl = document.getElementById('rp-save-indicator');
        if (stEl) {
            stEl.innerText = silent
                ? ('✅ Tersimpan (' + new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ')')
                : '💾 Disimpan ke Cloud!';
            stEl.style.color = '#15803d';
        }
    };

    window.rpMuatData = function(forceRefresh) {
        window.rpMuatKopDariServer();
        if (!window._rpState.loadedFromServer) {
            try {
                let raw = localStorage.getItem(window.rpLocalKey());
                if (raw) {
                    let parsed = JSON.parse(raw);
                    if (parsed && Array.isArray(parsed.list) && parsed.list.length > 0) {
                        window._rpState.list = parsed.list;
                    }
                }
            } catch (e) {}
        }

        if (window._rpState.list.length === 0) {
            window._rpState.list = [window.rpBuatContohDefault()];
        }
        if (!window._rpState.activeId || !window._rpState.list.some(function(x) { return x.id === window._rpState.activeId; })) {
            window._rpState.activeId = window._rpState.list[0].id;
        }
        window.renderRuangPraktikumWS();

        if (typeof window.bacaDataRestFirebase === 'function') {
            let path = 'data_guru/' + window.rpGetGuru() + '/admin_ruang_praktikum';
            window.bacaDataRestFirebase(path, function(val) {
                window._rpState.loadedFromServer = true;
                if (val && val.list) {
                    let arr = Array.isArray(val.list) ? val.list.filter(Boolean) : Object.values(val.list).filter(Boolean);
                    if (arr.length > 0) {
                        window._rpState.list = arr;
                        if (!arr.some(function(x) { return x.id === window._rpState.activeId; })) {
                            window._rpState.activeId = arr[0].id;
                        }
                        try { localStorage.setItem(window.rpLocalKey(), JSON.stringify({ list: arr, updatedAt: Date.now() })); } catch (e) {}
                        window.renderRuangPraktikumWS();
                    }
                }
            }, null, { forceRefresh: Boolean(forceRefresh), ttlMs: forceRefresh ? 0 : 25000 });
        }
    };

    window.rpGetAktif = function() {
        return (window._rpState.list || []).find(function(x) { return x && x.id === window._rpState.activeId; }) || null;
    };

    window.rpScheduleAutoSave = function() {
        clearTimeout(window._rpAutoSaveT);
        let stEl = document.getElementById('rp-save-indicator');
        if (stEl) { stEl.innerText = '⏳ Menyimpan...'; stEl.style.color = '#d97706'; }
        window._rpAutoSaveT = setTimeout(function() { window.rpSimpanKeServer(true); }, 650);
    };

    window.rpUbahField = function(field, val) {
        let cur = window.rpGetAktif();
        if (!cur) return;
        cur[field] = val;
        cur.updatedAt = Date.now();
        window.rpScheduleAutoSave();
        if (field === 'judul' || field === 'kelas') window.rpRenderSidebarListOnly();
    };

    window.rpUbahItemArray = function(arrKey, idx, subField, val) {
        let cur = window.rpGetAktif();
        if (!cur) return;
        if (!Array.isArray(cur[arrKey])) cur[arrKey] = [];
        if (subField) {
            if (!cur[arrKey][idx]) cur[arrKey][idx] = {};
            cur[arrKey][idx][subField] = val;
        } else {
            cur[arrKey][idx] = val;
        }
        cur.updatedAt = Date.now();
        window.rpScheduleAutoSave();
    };

    // --- AKSI LANGKAH KERJA, SUB-LANGKAH, & GAMBAR ---
    window.rpUbahLangkahTeks = function(idx, val) {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let norm = window.rpNormalisasiLangkah(cur.langkah[idx]);
        norm.teks = val;
        cur.langkah[idx] = norm;
        cur.updatedAt = Date.now();
        window.rpScheduleAutoSave();
    };

    window.rpUploadGambarLangkah = function(idx) {
        window.rpPilihFileGambar(900, function(dataUrl) {
            let cur = window.rpGetAktif();
            if (!cur) return;
            let norm = window.rpNormalisasiLangkah(cur.langkah[idx]);
            norm.gambar = dataUrl;
            cur.langkah[idx] = norm;
            window.rpSimpanKeServer(true);
            window.renderRuangPraktikumWS();
        });
    };

    window.rpHapusGambarLangkah = function(idx) {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let norm = window.rpNormalisasiLangkah(cur.langkah[idx]);
        norm.gambar = '';
        cur.langkah[idx] = norm;
        window.rpSimpanKeServer(true);
        window.renderRuangPraktikumWS();
    };

    window.rpUbahLebarGambarLangkah = function(idx, pct) {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let norm = window.rpNormalisasiLangkah(cur.langkah[idx]);
        norm.gambarLebar = Math.max(25, Math.min(100, parseInt(pct, 10) || 65));
        cur.langkah[idx] = norm;
        window.rpScheduleAutoSave();
        let imgEl = document.getElementById('rp-step-img-' + idx);
        if (imgEl) imgEl.style.width = norm.gambarLebar + '%';
    };

    window.rpTambahSubLangkah = function(idx) {
        let cur = window.rpGetAktif();
        if (!cur || !Array.isArray(cur.langkah)) return;
        let norm = window.rpNormalisasiLangkah(cur.langkah[idx]);
        norm.sub.push('');
        cur.langkah[idx] = norm;
        window.rpSimpanKeServer(true);
        window.renderRuangPraktikumWS();
    };

    window.rpUbahSubLangkah = function(idx, subIdx, val) {
        let cur = window.rpGetAktif();
        if (!cur || !Array.isArray(cur.langkah)) return;
        let norm = window.rpNormalisasiLangkah(cur.langkah[idx]);
        norm.sub[subIdx] = val;
        cur.langkah[idx] = norm;
        window.rpScheduleAutoSave();
    };

    window.rpHapusSubLangkah = function(idx, subIdx) {
        let cur = window.rpGetAktif();
        if (!cur || !Array.isArray(cur.langkah)) return;
        let norm = window.rpNormalisasiLangkah(cur.langkah[idx]);
        norm.sub.splice(subIdx, 1);
        cur.langkah[idx] = norm;
        window.rpSimpanKeServer(true);
        window.renderRuangPraktikumWS();
    };

    // --- GAMBAR PADA PERTANYAAN ---
    window.rpUploadGambarPertanyaan = function(idx) {
        window.rpPilihFileGambar(900, function(dataUrl) {
            let cur = window.rpGetAktif();
            if (!cur) return;
            let norm = window.rpNormalisasiPertanyaan(cur.pertanyaan[idx]);
            norm.gambar = dataUrl;
            cur.pertanyaan[idx] = norm;
            window.rpSimpanKeServer(true);
            window.renderRuangPraktikumWS();
        });
    };

    window.rpHapusGambarPertanyaan = function(idx) {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let norm = window.rpNormalisasiPertanyaan(cur.pertanyaan[idx]);
        norm.gambar = '';
        cur.pertanyaan[idx] = norm;
        window.rpSimpanKeServer(true);
        window.renderRuangPraktikumWS();
    };

    window.rpUbahLebarGambarPertanyaan = function(idx, pct) {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let norm = window.rpNormalisasiPertanyaan(cur.pertanyaan[idx]);
        norm.gambarLebar = Math.max(25, Math.min(100, parseInt(pct, 10) || 60));
        cur.pertanyaan[idx] = norm;
        window.rpScheduleAutoSave();
        let imgEl = document.getElementById('rp-q-img-' + idx);
        if (imgEl) imgEl.style.width = norm.gambarLebar + '%';
    };

    // --- EDITOR TABEL PENGAMATAN LANGSUNG (WYSIWYG) ---
    window.rpPilihSelTabel = function(r, c) {
        window._rpState.activeCell = { r: r, c: c };
        document.querySelectorAll('#rp-obs-tbl-host .is-active-cell').forEach(function(el) {
            el.classList.remove('is-active-cell');
        });
        let el = document.querySelector('#rp-obs-tbl-host [data-rc="' + r + '_' + c + '"]');
        if (el) el.classList.add('is-active-cell');
    };

    window.rpKetikSelTabel = function(r, c, teks) {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let grid = window.rpPastikanTabelGrid(cur);
        if (grid[r] && grid[r].cells[c]) {
            grid[r].cells[c].text = teks;
            cur.updatedAt = Date.now();
            window.rpScheduleAutoSave();
        }
    };

    window.rpSegarkanTabelHost = function() {
        let cur = window.rpGetAktif();
        let host = document.getElementById('rp-obs-tbl-host');
        if (!cur || !host) return;
        let grid = window.rpPastikanTabelGrid(cur);
        let ac = window._rpState.activeCell || { r: 0, c: 0 };
        if (!grid[ac.r] || !grid[ac.r].cells[ac.c] || grid[ac.r].cells[ac.c].hidden) {
            window._rpState.activeCell = { r: 0, c: 0 };
        }
        host.innerHTML = window.rpBangunHTMLTabelPengamatan(cur, true);
        window.rpSimpanKeServer(true);
    };

    window.rpTabelTambahBaris = function() {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let grid = window.rpPastikanTabelGrid(cur);
        let nCol = grid[0] ? grid[0].cells.length : 4;
        let ac = window._rpState.activeCell || { r: grid.length - 1, c: 0 };
        let curCell = grid[ac.r] && grid[ac.r].cells[ac.c];
        let insertAt = Math.min(grid.length, Math.max(1, ac.r + (curCell && !curCell.hidden ? curCell.rs : 1)));

        // Perpanjang rowspan sel lain yang melintasi posisi sisip agar tidak putus/bolong
        for (let rr = 0; rr < insertAt; rr++) {
            grid[rr].cells.forEach(function(cell) {
                if (!cell.hidden && cell.rs > 1 && rr + cell.rs > insertAt) {
                    cell.rs += 1;
                }
            });
        }
        let newCells = [];
        for (let c = 0; c < nCol; c++) newCells.push(window.rpBuatCellKosong('', 'left'));
        grid.splice(insertAt, 0, { isHeader: false, cells: newCells });
        window.rpPerbaikiStrukturTabel(grid);
        window._rpState.activeCell = { r: insertAt, c: Math.min(ac.c, nCol - 1) };
        window.rpSegarkanTabelHost();
    };

    window.rpTabelHapusBaris = function() {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let grid = window.rpPastikanTabelGrid(cur);
        if (grid.length <= 1) return alert('⚠️ Tabel minimal harus memiliki 1 baris.');
        let ac = window._rpState.activeCell || { r: grid.length - 1, c: 0 };
        let idx = Math.max(0, Math.min(grid.length - 1, ac.r));

        // Kurangi rowspan sel di atas yang menembus baris ini, dan pindahkan sel induk yang mulai di baris ini
        for (let rr = 0; rr < idx; rr++) {
            grid[rr].cells.forEach(function(cell) {
                if (!cell.hidden && cell.rs > 1 && rr + cell.rs > idx) {
                    cell.rs -= 1;
                }
            });
        }
        if (grid[idx + 1]) {
            grid[idx].cells.forEach(function(cell, cc) {
                if (!cell.hidden && cell.rs > 1 && grid[idx + 1].cells[cc]) {
                    grid[idx + 1].cells[cc] = {
                        text: cell.text,
                        cs: cell.cs,
                        rs: cell.rs - 1,
                        hidden: false,
                        align: cell.align
                    };
                }
            });
        }

        grid.splice(idx, 1);
        window.rpPerbaikiStrukturTabel(grid);
        window._rpState.activeCell = { r: Math.max(0, idx - 1), c: ac.c };
        window.rpSegarkanTabelHost();
    };

    window.rpTabelTambahKolom = function() {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let grid = window.rpPastikanTabelGrid(cur);
        let nCol = grid[0] ? grid[0].cells.length : 1;
        let ac = window._rpState.activeCell || { r: 0, c: nCol - 1 };
        let curCell = grid[ac.r] && grid[ac.r].cells[ac.c];
        let insertAt = Math.min(nCol, Math.max(1, ac.c + (curCell && !curCell.hidden ? curCell.cs : 1)));

        grid.forEach(function(row) {
            for (let cc = 0; cc < insertAt; cc++) {
                let cell = row.cells[cc];
                if (cell && !cell.hidden && cell.cs > 1 && cc + cell.cs > insertAt) {
                    cell.cs += 1;
                }
            }
            row.cells.splice(insertAt, 0, window.rpBuatCellKosong(row.isHeader ? 'Kolom Baru' : '', row.isHeader ? 'center' : 'left'));
        });
        window.rpPerbaikiStrukturTabel(grid);
        window._rpState.activeCell = { r: ac.r, c: insertAt };
        window.rpSegarkanTabelHost();
    };

    window.rpTabelHapusKolom = function() {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let grid = window.rpPastikanTabelGrid(cur);
        let nCol = grid[0] ? grid[0].cells.length : 1;
        if (nCol <= 1) return alert('⚠️ Tabel minimal harus memiliki 1 kolom.');
        let ac = window._rpState.activeCell || { r: 0, c: nCol - 1 };
        let idx = Math.max(0, Math.min(nCol - 1, ac.c));

        grid.forEach(function(row) {
            for (let cc = 0; cc < idx; cc++) {
                let cell = row.cells[cc];
                if (cell && !cell.hidden && cell.cs > 1 && cc + cell.cs > idx) {
                    cell.cs -= 1;
                }
            }
            let curC = row.cells[idx];
            if (curC && !curC.hidden && curC.cs > 1 && row.cells[idx + 1]) {
                row.cells[idx + 1] = {
                    text: curC.text,
                    cs: curC.cs - 1,
                    rs: curC.rs,
                    hidden: false,
                    align: curC.align
                };
            }
            row.cells.splice(idx, 1);
        });
        window.rpPerbaikiStrukturTabel(grid);
        window._rpState.activeCell = { r: ac.r, c: Math.max(0, idx - 1) };
        window.rpSegarkanTabelHost();
    };

    window.rpTabelGabungKanan = function() {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let grid = window.rpPastikanTabelGrid(cur);
        let ac = window._rpState.activeCell || { r: 0, c: 0 };
        let row = grid[ac.r];
        if (!row || !row.cells[ac.c] || row.cells[ac.c].hidden) return;
        let cell = row.cells[ac.c];
        let nextC = ac.c + cell.cs;
        let nextCell = row.cells[nextC];
        if (!nextCell || nextCell.hidden || nextCell.rs !== cell.rs) {
            return alert('⚠️ Tidak ada sel sejajar di sebelah kanan yang bisa digabung.');
        }

        // Simpan ukuran nextCell SEBELUM di-reset di dalam loop
        let addCs = nextCell.cs;
        let spanRs = cell.rs;
        if (nextCell.text.trim()) {
            cell.text = cell.text.trim() ? (cell.text.trim() + ' ' + nextCell.text.trim()) : nextCell.text.trim();
        }
        for (let rr = ac.r; rr < ac.r + spanRs; rr++) {
            for (let cc = nextC; cc < nextC + addCs; cc++) {
                if (grid[rr] && grid[rr].cells[cc]) {
                    grid[rr].cells[cc].hidden = true;
                    grid[rr].cells[cc].cs = 1;
                    grid[rr].cells[cc].rs = 1;
                    grid[rr].cells[cc].text = '';
                }
            }
        }
        cell.cs += addCs;
        window.rpPerbaikiStrukturTabel(grid);
        window.rpSegarkanTabelHost();
    };

    window.rpTabelGabungBawah = function() {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let grid = window.rpPastikanTabelGrid(cur);
        let ac = window._rpState.activeCell || { r: 0, c: 0 };
        let row = grid[ac.r];
        if (!row || !row.cells[ac.c] || row.cells[ac.c].hidden) return;
        let cell = row.cells[ac.c];
        let nextR = ac.r + cell.rs;
        if (!grid[nextR] || !grid[nextR].cells[ac.c]) {
            return alert('⚠️ Tidak ada sel di bawah yang bisa digabung.');
        }
        let nextCell = grid[nextR].cells[ac.c];
        if (nextCell.hidden || nextCell.cs !== cell.cs) {
            return alert('⚠️ Lebar sel di bawah tidak sama untuk digabung.');
        }

        // Simpan ukuran nextCell SEBELUM di-reset di dalam loop
        let addRs = nextCell.rs;
        let spanCs = cell.cs;
        if (nextCell.text.trim()) {
            cell.text = cell.text.trim() ? (cell.text.trim() + ' ' + nextCell.text.trim()) : nextCell.text.trim();
        }
        for (let rr = nextR; rr < nextR + addRs; rr++) {
            for (let cc = ac.c; cc < ac.c + spanCs; cc++) {
                if (grid[rr] && grid[rr].cells[cc]) {
                    grid[rr].cells[cc].hidden = true;
                    grid[rr].cells[cc].cs = 1;
                    grid[rr].cells[cc].rs = 1;
                    grid[rr].cells[cc].text = '';
                }
            }
        }
        cell.rs += addRs;
        window.rpPerbaikiStrukturTabel(grid);
        window.rpSegarkanTabelHost();
    };

    window.rpTabelPisahSel = function() {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let grid = window.rpPastikanTabelGrid(cur);
        let ac = window._rpState.activeCell || { r: 0, c: 0 };
        let cell = grid[ac.r] && grid[ac.r].cells[ac.c];
        if (!cell || (cell.cs <= 1 && cell.rs <= 1)) return;
        let keepText = cell.text;
        let oldRs = cell.rs;
        let oldCs = cell.cs;
        for (let rr = ac.r; rr < ac.r + oldRs; rr++) {
            for (let cc = ac.c; cc < ac.c + oldCs; cc++) {
                if (grid[rr] && grid[rr].cells[cc]) {
                    grid[rr].cells[cc].hidden = false;
                    grid[rr].cells[cc].cs = 1;
                    grid[rr].cells[cc].rs = 1;
                }
            }
        }
        grid[ac.r].cells[ac.c].text = keepText;
        window.rpPerbaikiStrukturTabel(grid);
        window.rpSegarkanTabelHost();
    };

    window.rpTabelToggleHeader = function() {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let grid = window.rpPastikanTabelGrid(cur);
        let ac = window._rpState.activeCell || { r: 0, c: 0 };
        if (!grid[ac.r]) return;
        grid[ac.r].isHeader = !Boolean(grid[ac.r].isHeader);
        window.rpSegarkanTabelHost();
    };

    window.rpTabelToggleAlign = function() {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let grid = window.rpPastikanTabelGrid(cur);
        let ac = window._rpState.activeCell || { r: 0, c: 0 };
        let cell = grid[ac.r] && grid[ac.r].cells[ac.c];
        if (!cell) return;
        cell.align = (cell.align === 'center') ? 'left' : 'center';
        window.rpSegarkanTabelHost();
    };

    window.rpBangunHTMLTabelPengamatan = function(cur, isEditable) {
        let grid = window.rpPastikanTabelGrid(cur);
        let ac = window._rpState.activeCell || { r: 0, c: 0 };
        let e = window.rpEsc;

        let rowsHtml = grid.map(function(row, r) {
            let tag = row.isHeader ? 'th' : 'td';
            let cellsHtml = row.cells.map(function(cell, c) {
                if (cell.hidden) return '';
                let csAttr = cell.cs > 1 ? (' colspan="' + cell.cs + '"') : '';
                let rsAttr = cell.rs > 1 ? (' rowspan="' + cell.rs + '"') : '';
                let alignStyle = 'text-align:' + (cell.align || (row.isHeader ? 'center' : 'left')) + ';';
                if (isEditable) {
                    let isAct = (ac.r === r && ac.c === c) ? ' is-active-cell' : '';
                    return '<' + tag + csAttr + rsAttr + ' class="' + isAct.trim() + '" data-rc="' + r + '_' + c + '" contenteditable="true" style="' + alignStyle + '" onfocus="window.rpPilihSelTabel(' + r + ',' + c + ')" onclick="window.rpPilihSelTabel(' + r + ',' + c + ')" oninput="window.rpKetikSelTabel(' + r + ',' + c + ', this.innerText)">' + e(cell.text) + '</' + tag + '>';
                }
                return '<' + tag + csAttr + rsAttr + ' style="' + alignStyle + ' height:28px;">' + (e(cell.text).replace(/\n/g, '<br>') || '&nbsp;') + '</' + tag + '>';
            }).join('');
            return '<tr>' + cellsHtml + '</tr>';
        }).join('');

        return '<table class="' + (isEditable ? 'rp-wysiwyg-tbl' : 'obs-tbl') + '"><tbody>' + rowsHtml + '</tbody></table>';
    };

    // --- EDITOR DASAR TEORI (RICH TEXT + GAMBAR) ---
    window.rpExecDasarTeori = function(cmd) {
        let ed = document.getElementById('rp-dasar-teori-editor');
        if (!ed) return;
        ed.focus();
        document.execCommand(cmd, false, null);
        window.rpUbahField('dasarTeori', ed.innerHTML);
    };

    window.rpSisipGambarDasarTeori = function() {
        window.rpPilihFileGambar(920, function(dataUrl) {
            let ed = document.getElementById('rp-dasar-teori-editor');
            if (!ed) return;
            ed.focus();
            let htmlImg = '<div style="text-align:center; margin:10px 0;"><img src="' + dataUrl + '" style="max-width:75%; height:auto; border-radius:6px; border:1px solid #cbd5e1;"><div style="font-size:11px; color:#475569; font-style:italic; margin-top:3px;">Keterangan gambar (klik untuk edit)</div></div><p><br></p>';
            document.execCommand('insertHTML', false, htmlImg);
            window.rpUbahField('dasarTeori', ed.innerHTML);
        });
    };

    // --- CRUD ITEM LAIN ---
    window.rpTambahItemArray = function(arrKey) {
        let cur = window.rpGetAktif();
        if (!cur) return;
        if (!Array.isArray(cur[arrKey])) cur[arrKey] = [];
        if (arrKey === 'alatBahan') cur[arrKey].push({ nama: '', jumlah: '', fungsi: '' });
        else if (arrKey === 'pertanyaan') cur[arrKey].push({ soal: '', kunci: '', gambar: '', gambarLebar: 60 });
        else if (arrKey === 'langkah') cur[arrKey].push({ teks: '', sub: [], gambar: '', gambarLebar: 65 });
        else cur[arrKey].push('');
        window.rpSimpanKeServer(true);
        window.renderRuangPraktikumWS();
    };

    window.rpHapusItemArray = function(arrKey, idx) {
        let cur = window.rpGetAktif();
        if (!cur || !Array.isArray(cur[arrKey])) return;
        cur[arrKey].splice(idx, 1);
        window.rpSimpanKeServer(true);
        window.renderRuangPraktikumWS();
    };

    window.rpBuatBaru = function() {
        let baru = {
            id: 'rp_' + Date.now() + '_' + Math.floor(Math.random() * 999),
            judul: 'Praktikum Baru',
            kelas: (window._rpState.filterKelas !== 'Semua') ? window._rpState.filterKelas : 'X',
            mapel: 'Biologi',
            tanggal: (typeof window.wsDashTodayISO === 'function') ? window.wsDashTodayISO() : '',
            k3: 'Gunakan jas lab, ikuti petunjuk guru, dan bersihkan meja setelah praktikum selesai.',
            tujuan: [''],
            alatBahan: [{ nama: '', jumlah: '', fungsi: '' }],
            langkah: [{ teks: '', sub: [], gambar: '', gambarLebar: 65 }],
            tabelGrid: [
                { isHeader: true, cells: [window.rpBuatCellKosong('No', 'center'), window.rpBuatCellKosong('Perlakuan / Objek', 'center'), window.rpBuatCellKosong('Hasil Pengamatan', 'center'), window.rpBuatCellKosong('Keterangan', 'center')] },
                { isHeader: false, cells: [window.rpBuatCellKosong('1', 'center'), window.rpBuatCellKosong('', 'left'), window.rpBuatCellKosong('', 'left'), window.rpBuatCellKosong('', 'left')] },
                { isHeader: false, cells: [window.rpBuatCellKosong('2', 'center'), window.rpBuatCellKosong('', 'left'), window.rpBuatCellKosong('', 'left'), window.rpBuatCellKosong('', 'left')] },
                { isHeader: false, cells: [window.rpBuatCellKosong('3', 'center'), window.rpBuatCellKosong('', 'left'), window.rpBuatCellKosong('', 'left'), window.rpBuatCellKosong('', 'left')] }
            ],
            pertanyaan: [{ soal: '', kunci: '', gambar: '', gambarLebar: 60 }],
            dasarTeori: '',
            updatedAt: Date.now()
        };
        window._rpState.list.unshift(baru);
        window._rpState.activeId = baru.id;
        window.rpSimpanKeServer(true);
        window.renderRuangPraktikumWS();
    };

    window.rpDuplikatAktif = function() {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let copy = JSON.parse(JSON.stringify(cur));
        copy.id = 'rp_' + Date.now() + '_' + Math.floor(Math.random() * 999);
        copy.judul = (copy.judul || 'Praktikum') + ' (Salinan)';
        copy.updatedAt = Date.now();
        window._rpState.list.unshift(copy);
        window._rpState.activeId = copy.id;
        window.rpSimpanKeServer(true);
        window.renderRuangPraktikumWS();
    };

    window.rpHapusAktif = function() {
        let cur = window.rpGetAktif();
        if (!cur) return;
        if (!confirm('🗑️ Hapus rancangan praktikum "' + (cur.judul || 'Tanpa Judul') + '"?')) return;
        window._rpState.list = window._rpState.list.filter(function(x) { return x && x.id !== cur.id; });
        window._rpState.activeId = window._rpState.list[0] ? window._rpState.list[0].id : '';
        window.rpSimpanKeServer(true);
        window.renderRuangPraktikumWS();
    };

    window.rpKirimKeDashboard = function() {
        let cur = window.rpGetAktif();
        if (!cur) return;
        if (!window._wsDashboardState) return alert('⚠️ Dashboard belum siap.');
        let alatStr = (cur.alatBahan || []).filter(function(a) { return a && a.nama; }).map(function(a) {
            return a.nama + (a.jumlah ? (' (' + a.jumlah + ')') : '');
        }).join(', ');
        let itemBaru = {
            id: 'wsd_rp_' + Date.now(),
            title: cur.judul || 'Praktikum Lab',
            date: cur.tanggal || ((typeof window.wsDashTodayISO === 'function') ? window.wsDashTodayISO() : ''),
            category: 'praktikum',
            kelas: cur.kelas || '-',
            alatBahan: alatStr || 'Cek rincian di Ruang Praktikum',
            notes: alatStr,
            done: false,
            createdAt: Date.now()
        };
        if (!Array.isArray(window._wsDashboardState.tasks)) window._wsDashboardState.tasks = [];
        window._wsDashboardState.tasks.unshift(itemBaru);
        if (typeof window.simpanDataDashboardWS === 'function') window.simpanDataDashboardWS();
        if (typeof window.renderDashboardWS === 'function') window.renderDashboardWS();
        alert('✅ "' + itemBaru.title + '" berhasil dikirim ke Pengingat Praktikum di Dashboard!');
    };

    // --- CETAK PDF (KOP HALAMAN 1 + FOOTER + TABEL IDENTIK + DASAR TEORI HALAMAN TERAKHIR) ---
    window.rpBangunHTMLDokumenCetak = function(cur, sertakanKunci) {
        let e = window.rpEsc;
        let judulFooterCss = window.rpEscCssStr('Praktikum ' + (cur.judul || 'Biologi'));
        let kopHalaman1 = window.rpBangunHTMLKopSurat();

        let tujuanLi = (cur.tujuan || []).filter(Boolean).map(function(t) { return '<li>' + e(t) + '</li>'; }).join('') || '<li>-</li>';
        let alatTr = (cur.alatBahan || []).filter(function(a) { return a && a.nama; }).map(function(a, i) {
            return '<tr><td style="text-align:center;">' + (i + 1) + '</td><td>' + e(a.nama) + '</td><td style="text-align:center;">' + e(a.jumlah || '-') + '</td><td>' + e(a.fungsi || '-') + '</td></tr>';
        }).join('') || '<tr><td colspan="4" style="text-align:center;">-</td></tr>';

        let langkahNorm = (cur.langkah || []).map(window.rpNormalisasiLangkah).filter(function(l) {
            return l.teks.trim() !== '' || l.gambar || l.sub.some(function(s) { return s.trim() !== ''; });
        });
        let langkahLi = langkahNorm.map(function(l) {
            let subFiltered = l.sub.filter(function(s) { return s.trim() !== ''; });
            let subHtml = '';
            if (subFiltered.length > 0) {
                subHtml = '<div style="margin:4px 0 4px 16px;">' +
                    subFiltered.map(function(s, si) {
                        return '<div style="padding-left:20px; text-indent:-20px; margin-bottom:2px;">' + window.rpLabelSubHuruf(si) + ' ' + e(s) + '</div>';
                    }).join('') +
                '</div>';
            }
            let imgHtml = l.gambar
                ? '<div style="text-align:center; margin:6px 0 8px 0;"><img src="' + l.gambar + '" style="max-width:' + (l.gambarLebar || 65) + '%; max-height:240px; height:auto; border:1px solid #cbd5e1; border-radius:4px;"></div>'
                : '';
            return '<li style="margin-bottom:6px; page-break-inside:avoid;">' + e(l.teks) + subHtml + imgHtml + '</li>';
        }).join('') || '<li>-</li>';

        let tabelObsHtml = '<h3>D. Tabel Data Pengamatan</h3>' + window.rpBangunHTMLTabelPengamatan(cur, false);

        let tanyaHtml = (cur.pertanyaan || []).map(window.rpNormalisasiPertanyaan).filter(function(q) { return q.soal || q.gambar; }).map(function(q, i) {
            let imgQ = q.gambar
                ? '<div style="text-align:center; margin:6px 0;"><img src="' + q.gambar + '" style="max-width:' + (q.gambarLebar || 60) + '%; max-height:220px; height:auto; border:1px solid #cbd5e1; border-radius:4px;"></div>'
                : '';
            return '<div style="margin-bottom:12px; page-break-inside:avoid;">' +
                '<div style="font-weight:bold;">' + (i + 1) + '. ' + e(q.soal) + '</div>' +
                imgQ +
                (sertakanKunci
                    ? '<div style="margin-top:4px; padding:6px 10px; background:#ecfdf5; border-left:3px solid #16a34a; color:#14532d;"><b>🔑 Kunci / Rubrik:</b> ' + e(q.kunci || '-') + '</div>'
                    : '<div style="border-bottom:1px dotted #64748b; height:24px;"></div><div style="border-bottom:1px dotted #64748b; height:24px;"></div>') +
            '</div>';
        }).join('') || '<p>-</p>';

        let anggota5Baris =
            '<div style="line-height:1.85;">' +
                '<div>1. ____________________________________________</div>' +
                '<div>2. ____________________________________________</div>' +
                '<div>3. ____________________________________________</div>' +
                '<div>4. ____________________________________________</div>' +
                '<div>5. ____________________________________________</div>' +
            '</div>';

        let teoriClean = String(cur.dasarTeori || '').trim();
        let teoriStripText = teoriClean.replace(/<[^>]+>/g, '').trim();
        let hasTeoriImg = /<img\b/i.test(teoriClean);
        let dasarTeoriPageHtml = (teoriStripText || hasTeoriImg)
            ? '<br clear="all" style="page-break-before:always;">' +
              '<div class="dasar-teori-page">' +
                  '<div class="dt-head">' +
                      '<h2>DASAR TEORI</h2>' +
                      '<p>Praktikum: ' + e(cur.judul) + ' • ' + e(cur.mapel || 'Biologi') + ' Kelas ' + e(cur.kelas || '-') + '</p>' +
                  '</div>' +
                  '<div class="dt-body">' + teoriClean + '</div>' +
              '</div>'
            : '';

        return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>Praktikum ' + e(cur.judul) + '</title>' +
            '<style>' +
                '@page {' +
                    'size: A4 portrait;' +
                    'margin: 14mm 15mm 19mm 15mm;' +
                    '@bottom-left {' +
                        'content: "' + judulFooterCss + '";' +
                        'font-family: Arial, sans-serif;' +
                        'font-size: 9pt;' +
                        'color: #475569;' +
                        'border-top: 1px solid #cbd5e1;' +
                        'padding-top: 4px;' +
                        'vertical-align: top;' +
                    '}' +
                    '@bottom-right {' +
                        'content: "Halaman " counter(page) " / " counter(pages);' +
                        'font-family: Arial, sans-serif;' +
                        'font-size: 9pt;' +
                        'font-weight: bold;' +
                        'color: #0b3954;' +
                        'border-top: 1px solid #cbd5e1;' +
                        'padding-top: 4px;' +
                        'vertical-align: top;' +
                    '}' +
                '}' +
                'body { font-family: Arial, sans-serif; color:#111; margin:0; padding:0; font-size:12px; line-height:1.5; }' +
                '.lkpd-title { text-align:center; margin:0 0 12px 0; }' +
                '.lkpd-title h2 { margin:0; font-size:15px; letter-spacing:0.4px; }' +
                '.lkpd-title p { margin:2px 0 0 0; font-size:11.5px; color:#334155; }' +
                '.id-box { width:100%; border-collapse:collapse; margin-bottom:14px; } .id-box td { border:1px solid #cbd5e1; padding:6px 9px; font-size:12px; vertical-align:top; }' +
                'h3 { font-size:13px; margin:14px 0 6px 0; color:#0b3954; border-bottom:1px solid #cbd5e1; padding-bottom:2px; page-break-after:avoid; }' +
                'table.alat-tbl, table.obs-tbl { width:100%; border-collapse:collapse; margin-top:6px; }' +
                'table.alat-tbl th, table.alat-tbl td, table.obs-tbl th, table.obs-tbl td { border:1px solid #475569; padding:6px 8px; vertical-align:middle; }' +
                'table.alat-tbl th, table.obs-tbl th { background:#f1f5f9; font-weight:bold; color:#0f172a; }' +
                '.k3 { background:#fff7ed; border:1px solid #fdba74; padding:8px 10px; border-radius:6px; margin:10px 0; font-size:11.5px; page-break-inside:avoid; }' +
                '.dasar-teori-page { page-break-before: always; break-before: page; }' +
                '.dt-head { text-align:center; border-bottom:2px solid #0b3954; padding-bottom:6px; margin-bottom:12px; }' +
                '.dt-head h2 { margin:0; font-size:15.5px; color:#0b3954; letter-spacing:0.6px; }' +
                '.dt-head p { margin:3px 0 0 0; font-size:11px; color:#475569; }' +
                '.dt-body { font-size:12px; line-height:1.65; text-align:justify; }' +
                '.dt-body img { max-width:85%; height:auto; display:block; margin:8px auto; }' +
                '@media screen { body { max-width:794px; margin:20px auto; padding:20px 28px; background:#fff; box-shadow:0 4px 20px rgba(0,0,0,0.12); } }' +
            '</style></head><body>' +
            kopHalaman1 +
            '<div class="lkpd-title">' +
                '<h2>LEMBAR KERJA PESERTA DIDIK (LKPD) PRAKTIKUM' + (sertakanKunci ? ' — PANDUAN GURU' : '') + '</h2>' +
                '<p>Mata Pelajaran: ' + e(cur.mapel || 'Biologi') + ' • Kelas ' + e(cur.kelas || '-') + '</p>' +
            '</div>' +
            '<table class="id-box">' +
                '<tr><td style="width:26%;"><b>Judul Praktikum</b></td><td style="width:74%;">' + e(cur.judul) + '</td></tr>' +
                '<tr><td><b>Nama / Kelompok</b></td><td>________________________________________________</td></tr>' +
                '<tr><td><b>Anggota Kelompok</b></td><td>' + anggota5Baris + '</td></tr>' +
                '<tr><td><b>Hari, Tanggal Praktikum</b></td><td>________________________________________________</td></tr>' +
            '</table>' +
            '<h3>A. Tujuan Praktikum</h3><ol style="margin:4px 0 10px 18px; padding:0;">' + tujuanLi + '</ol>' +
            '<h3>B. Alat dan Bahan</h3><table class="alat-tbl"><thead><tr><th style="width:36px;">No</th><th>Nama Alat / Bahan</th><th style="width:110px;">Jumlah</th><th>Fungsi / Catatan</th></tr></thead><tbody>' + alatTr + '</tbody></table>' +
            (cur.k3 ? '<div class="k3"><b>⚠️ Keselamatan Kerja Laboratorium (K3):</b> ' + e(cur.k3) + '</div>' : '') +
            '<h3>C. Langkah-Langkah Kerja</h3><ol style="margin:4px 0 10px 18px; padding:0;">' + langkahLi + '</ol>' +
            tabelObsHtml +
            '<h3>E. Pertanyaan Analisis &amp; Kesimpulan</h3>' + tanyaHtml +
            dasarTeoriPageHtml +
            '</body></html>';
    };

    window.rpCetakLKPD = function(sertakanKunci) {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let htmlDoc = window.rpBangunHTMLDokumenCetak(cur, Boolean(sertakanKunci));
        let w = window.open('', '_blank', 'width=920,height=740');
        if (!w) return alert('⚠️ Pop-up diblokir browser. Izinkan pop-up untuk mencetak LKPD.');
        w.document.open();
        w.document.write(htmlDoc);
        w.document.close();

        let sudahPrint = false;
        let mulaiMs = Date.now();
        let jalankanPrint = function() {
            if (sudahPrint) return;
            sudahPrint = true;
            w.focus();
            setTimeout(function() { w.print(); }, 350);
        };

        let cekGambar = setInterval(function() {
            if (w.closed) { clearInterval(cekGambar); return; }
            let imgs = Array.from(w.document.querySelectorAll('img'));
            let semuaSiap = imgs.every(function(im) {
                return (im.complete && im.naturalWidth > 0) || im.dataset.done === '1';
            });
            if (semuaSiap || (Date.now() - mulaiMs) >= 4000) {
                clearInterval(cekGambar);
                jalankanPrint();
            }
        }, 120);
    };

    window.rpExportWord = function(sertakanKunci) {
        let cur = window.rpGetAktif();
        if (!cur) return;
        let htmlDoc = window.rpBangunHTMLDokumenCetak(cur, Boolean(sertakanKunci));
        let blob = new Blob(['\ufeff', htmlDoc], { type: 'application/msword' });
        let url = URL.createObjectURL(blob);
        let a = document.createElement('a');
        let slug = String(cur.judul || 'LKPD_Praktikum').replace(/[^a-zA-Z0-9_-]/g, '_');
        a.href = url;
        a.download = slug + (sertakanKunci ? '_PanduanGuru.doc' : '_LKPDSiswa.doc');
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
    };

    window.rpRenderSidebarListOnly = function() {
        let listEl = document.getElementById('rp-sidebar-list');
        if (!listEl) return;
        let st = window._rpState;
        let q = (st.searchQuery || '').toLowerCase();
        let filtered = (st.list || []).filter(function(item) {
            if (!item) return false;
            if (st.filterKelas !== 'Semua' && String(item.kelas || '').toUpperCase().indexOf(st.filterKelas) !== 0) return false;
            if (q && String(item.judul || '').toLowerCase().indexOf(q) === -1) return false;
            return true;
        });

        if (filtered.length === 0) {
            listEl.innerHTML = '<div style="text-align:center; padding:24px 10px; font-size:11.5px; color:#94a3b8;">Belum ada praktikum pada filter ini.</div>';
            return;
        }

        listEl.innerHTML = filtered.map(function(it) {
            let act = (it.id === st.activeId) ? ' active' : '';
            let safeId = window.rpEsc(it.id).replace(/'/g, "\\'");
            let jmlTanya = Array.isArray(it.pertanyaan) ? it.pertanyaan.filter(function(p) { return p && p.soal; }).length : 0;
            return '<button type="button" class="rp-list-item' + act + '" onclick="window._rpState.activeId=\'' + safeId + '\'; window._rpState.activeCell={r:0,c:0}; window.renderRuangPraktikumWS();">' +
                '<div style="font-size:12.5px; font-weight:800; color:#0f172a; line-height:1.3;">🧪 ' + window.rpEsc(it.judul || 'Tanpa Judul') + '</div>' +
                '<div style="font-size:10.5px; color:#64748b; margin-top:3px;">Kelas <b>' + window.rpEsc(it.kelas || '-') + '</b> • ' + (it.alatBahan ? it.alatBahan.length : 0) + ' Alat • ' + jmlTanya + ' Soal</div>' +
            '</button>';
        }).join('');
    };

    window.renderRuangPraktikumWS = function() {
        let root = document.getElementById('rp-workspace-root');
        if (!root) return;
        let st = window._rpState;
        let cur = window.rpGetAktif();
        let e = window.rpEsc;

        let editorHtml = '';
        if (!cur) {
            editorHtml = '<div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:30px; text-align:center; color:#64748b;">' +
                '<div style="font-size:48px; margin-bottom:8px;">🧪</div>' +
                '<div style="font-size:15px; font-weight:800; color:#0b3954;">Belum Ada Rancangan Praktikum</div>' +
                '<p style="font-size:12px;">Klik tombol <b>+ Baru</b> di kiri untuk mulai menyusun LKPD.</p>' +
                '<button type="button" class="rp-btn green" onclick="window.rpBuatBaru()">➕ Buat Praktikum Baru</button>' +
            '</div>';
        } else {
            window.rpPastikanTabelGrid(cur);

            let tujuanRows = (cur.tujuan || []).map(function(t, i) {
                return '<div class="rp-row-flex">' +
                    '<span class="rp-num-badge">' + (i + 1) + '</span>' +
                    '<input type="text" class="rp-input" value="' + e(t) + '" placeholder="Tulis tujuan praktikum..." oninput="window.rpUbahItemArray(\'tujuan\',' + i + ',null,this.value)">' +
                    '<button type="button" class="rp-del-mini" onclick="window.rpHapusItemArray(\'tujuan\',' + i + ')" title="Hapus">✕</button>' +
                '</div>';
            }).join('');

            let alatRows = (cur.alatBahan || []).map(function(a, i) {
                return '<div class="rp-alat-grid">' +
                    '<input type="text" class="rp-input" value="' + e(a.nama) + '" placeholder="Nama alat / bahan..." oninput="window.rpUbahItemArray(\'alatBahan\',' + i + ',\'nama\',this.value)">' +
                    '<input type="text" class="rp-input" value="' + e(a.jumlah) + '" placeholder="Jumlah/takaran" oninput="window.rpUbahItemArray(\'alatBahan\',' + i + ',\'jumlah\',this.value)">' +
                    '<input type="text" class="rp-input" value="' + e(a.fungsi) + '" placeholder="Fungsi / catatan" oninput="window.rpUbahItemArray(\'alatBahan\',' + i + ',\'fungsi\',this.value)">' +
                    '<button type="button" class="rp-del-mini" onclick="window.rpHapusItemArray(\'alatBahan\',' + i + ')" title="Hapus">✕</button>' +
                '</div>';
            }).join('');

            let langkahRows = (cur.langkah || []).map(function(rawL, i) {
                let l = window.rpNormalisasiLangkah(rawL);
                let subRowsHtml = l.sub.map(function(sTxt, si) {
                    return '<div class="rp-row-flex">' +
                        '<span class="rp-sub-badge">' + window.rpLabelSubHuruf(si) + '</span>' +
                        '<input type="text" class="rp-input" value="' + e(sTxt) + '" placeholder="Sub-langkah ' + window.rpLabelSubHuruf(si) + '..." oninput="window.rpUbahSubLangkah(' + i + ',' + si + ',this.value)">' +
                        '<button type="button" class="rp-del-mini" onclick="window.rpHapusSubLangkah(' + i + ',' + si + ')" title="Hapus sub-langkah">✕</button>' +
                    '</div>';
                }).join('');

                let imgStepHtml = l.gambar
                    ? '<div class="rp-img-preview-box">' +
                          '<img id="rp-step-img-' + i + '" src="' + l.gambar + '" style="width:' + (l.gambarLebar || 65) + '%;">' +
                          '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; font-size:11px; color:#475569;">' +
                              '<span>Lebar PDF:</span>' +
                              '<input type="range" min="25" max="100" value="' + (l.gambarLebar || 65) + '" oninput="window.rpUbahLebarGambarLangkah(' + i + ', this.value)">' +
                              '<button type="button" class="rp-btn danger" style="padding:3px 8px; font-size:10.5px;" onclick="window.rpHapusGambarLangkah(' + i + ')">🗑️ Hapus Gambar</button>' +
                          '</div>' +
                      '</div>'
                    : '';

                return '<div class="rp-step-card">' +
                    '<div class="rp-row-flex">' +
                        '<span class="rp-num-badge">' + (i + 1) + '</span>' +
                        '<textarea class="rp-textarea" rows="2" placeholder="Tulis langkah kerja ke-' + (i + 1) + '..." oninput="window.rpUbahLangkahTeks(' + i + ',this.value)">' + e(l.teks) + '</textarea>' +
                        '<button type="button" class="rp-sub-add-btn" onclick="window.rpUploadGambarLangkah(' + i + ')" title="Tambahkan gambar ilustrasi langkah">🖼️</button>' +
                        '<button type="button" class="rp-sub-add-btn" onclick="window.rpTambahSubLangkah(' + i + ')" title="Tambah sub-langkah a), b), c)">+ Sub</button>' +
                        '<button type="button" class="rp-del-mini" onclick="window.rpHapusItemArray(\'langkah\',' + i + ')" title="Hapus langkah">✕</button>' +
                    '</div>' +
                    imgStepHtml +
                    (subRowsHtml ? '<div class="rp-sub-list">' + subRowsHtml + '</div>' : '') +
                '</div>';
            }).join('');

            let tanyaRows = (cur.pertanyaan || []).map(function(rawQ, i) {
                let q = window.rpNormalisasiPertanyaan(rawQ);
                let imgQHtml = q.gambar
                    ? '<div class="rp-img-preview-box">' +
                          '<img id="rp-q-img-' + i + '" src="' + q.gambar + '" style="width:' + (q.gambarLebar || 60) + '%;">' +
                          '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; font-size:11px; color:#475569;">' +
                              '<span>Lebar PDF:</span>' +
                              '<input type="range" min="25" max="100" value="' + (q.gambarLebar || 60) + '" oninput="window.rpUbahLebarGambarPertanyaan(' + i + ', this.value)">' +
                              '<button type="button" class="rp-btn danger" style="padding:3px 8px; font-size:10.5px;" onclick="window.rpHapusGambarPertanyaan(' + i + ')">🗑️ Hapus Gambar</button>' +
                          '</div>' +
                      '</div>'
                    : '';

                return '<div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:9px; display:flex; flex-direction:column; gap:6px;">' +
                    '<div class="rp-row-flex">' +
                        '<span class="rp-num-badge">Q' + (i + 1) + '</span>' +
                        '<textarea class="rp-textarea" rows="2" placeholder="Pertanyaan analisis / diskusi..." oninput="window.rpUbahItemArray(\'pertanyaan\',' + i + ',\'soal\',this.value)">' + e(q.soal) + '</textarea>' +
                        '<button type="button" class="rp-sub-add-btn" onclick="window.rpUploadGambarPertanyaan(' + i + ')" title="Sisipkan gambar pada soal">🖼️</button>' +
                        '<button type="button" class="rp-del-mini" onclick="window.rpHapusItemArray(\'pertanyaan\',' + i + ')" title="Hapus">✕</button>' +
                    '</div>' +
                    imgQHtml +
                    '<input type="text" class="rp-input" style="background:#f0fdf4; border-color:#86efac;" value="' + e(q.kunci) + '" placeholder="🔑 Kunci jawaban / rubrik (otomatis tersembunyi di LKPD Siswa)..." oninput="window.rpUbahItemArray(\'pertanyaan\',' + i + ',\'kunci\',this.value)">' +
                '</div>';
            }).join('');

            editorHtml =
                '<div class="rp-toolbar">' +
                    '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
                        '<span id="rp-save-indicator" style="font-size:11.5px; font-weight:700; color:#15803d;">✅ Cloud Sync Siap</span>' +
                    '</div>' +
                    '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
                        '<button type="button" class="rp-btn purple" onclick="window.rpKirimKeDashboard()" title="Tambahkan ke Pengingat Praktikum Dashboard">📌 Ke Dashboard</button>' +
                        '<button type="button" class="rp-btn primary" onclick="window.rpCetakLKPD(false)">🖨️ LKPD Siswa</button>' +
                        '<button type="button" class="rp-btn green" onclick="window.rpCetakLKPD(true)">🔑 Panduan Guru</button>' +
                        '<button type="button" class="rp-btn amber" onclick="window.rpExportWord(false)">📄 Word</button>' +
                        '<button type="button" class="rp-btn soft" onclick="window.rpDuplikatAktif()">📋 Duplikat</button>' +
                        '<button type="button" class="rp-btn danger" onclick="window.rpHapusAktif()">🗑️</button>' +
                    '</div>' +
                '</div>' +
                '<div class="rp-scroll">' +
                    '<!-- 1. IDENTITAS & JUDUL -->' +
                    '<div class="rp-sec">' +
                        '<div class="rp-sec-head"><span class="rp-sec-title">1. Identitas &amp; Judul Praktikum</span></div>' +
                        '<div class="rp-field"><label>Judul Praktikum:</label><input type="text" class="rp-input" style="font-weight:800; font-size:14px;" value="' + e(cur.judul) + '" oninput="window.rpUbahField(\'judul\',this.value)"></div>' +
                        '<div class="rp-grid-2">' +
                            '<div class="rp-field"><label>Kelas:</label><input type="text" class="rp-input" value="' + e(cur.kelas) + '" placeholder="X / XI / XII" oninput="window.rpUbahField(\'kelas\',this.value)"></div>' +
                            '<div class="rp-field"><label>Mata Pelajaran:</label><input type="text" class="rp-input" value="' + e(cur.mapel) + '" oninput="window.rpUbahField(\'mapel\',this.value)"></div>' +
                            '<div class="rp-field"><label>Tanggal Praktikum:</label><input type="date" class="rp-input" value="' + e(cur.tanggal) + '" onchange="window.rpUbahField(\'tanggal\',this.value)"></div>' +
                        '</div>' +
                    '</div>' +

                    '<!-- 2. TUJUAN PRAKTIKUM -->' +
                    '<div class="rp-sec">' +
                        '<div class="rp-sec-head"><span class="rp-sec-title">2. Tujuan Praktikum</span><button type="button" class="rp-btn soft" onclick="window.rpTambahItemArray(\'tujuan\')">➕ Tambah Tujuan</button></div>' +
                        tujuanRows +
                    '</div>' +

                    '<!-- 3. ALAT, BAHAN, & K3 -->' +
                    '<div class="rp-sec">' +
                        '<div class="rp-sec-head"><span class="rp-sec-title">3. Alat, Bahan, &amp; Keselamatan Kerja (K3 Lab)</span><button type="button" class="rp-btn soft" onclick="window.rpTambahItemArray(\'alatBahan\')">➕ Tambah Alat/Bahan</button></div>' +
                        alatRows +
                        '<div class="rp-field" style="margin-top:4px;"><label style="color:#b45309;">⚠️ Catatan Keselamatan Kerja (K3 Lab — Opsional):</label><textarea class="rp-textarea" rows="2" style="background:#fffbeb; border-color:#fcd34d;" oninput="window.rpUbahField(\'k3\',this.value)">' + e(cur.k3) + '</textarea></div>' +
                    '</div>' +

                    '<!-- 4. LANGKAH-LANGKAH KERJA -->' +
                    '<div class="rp-sec">' +
                        '<div class="rp-sec-head"><span class="rp-sec-title">4. Langkah-Langkah Kerja (Mendukung Sub-Langkah &amp; Gambar 🖼️)</span><button type="button" class="rp-btn soft" onclick="window.rpTambahItemArray(\'langkah\')">➕ Tambah Langkah</button></div>' +
                        langkahRows +
                    '</div>' +

                    '<!-- 5. TABEL DATA PENGAMATAN (LANGSUNG WYSIWYG = SAMA PERSIS KE PDF) -->' +
                    '<div class="rp-sec">' +
                        '<div class="rp-sec-head">' +
                            '<span class="rp-sec-title">5. Tabel Data Pengamatan (Klik Langsung Sel — Hasil Sama Persis di PDF)</span>' +
                        '</div>' +
                        '<div class="rp-tbl-bar">' +
                            '<button type="button" class="rp-tbl-btn" onclick="window.rpTabelTambahBaris()">➕ Baris</button>' +
                            '<button type="button" class="rp-tbl-btn is-danger" onclick="window.rpTabelHapusBaris()">➖ Baris</button>' +
                            '<button type="button" class="rp-tbl-btn" onclick="window.rpTabelTambahKolom()">➕ Kolom</button>' +
                            '<button type="button" class="rp-tbl-btn is-danger" onclick="window.rpTabelHapusKolom()">➖ Kolom</button>' +
                            '<button type="button" class="rp-tbl-btn" onclick="window.rpTabelGabungKanan()">🔀 Gabung Kanan</button>' +
                            '<button type="button" class="rp-tbl-btn" onclick="window.rpTabelGabungBawah()">🔀 Gabung Bawah</button>' +
                            '<button type="button" class="rp-tbl-btn" onclick="window.rpTabelPisahSel()">✂️ Pisah Sel</button>' +
                            '<button type="button" class="rp-tbl-btn" onclick="window.rpTabelToggleHeader()">🏷️ Header</button>' +
                            '<button type="button" class="rp-tbl-btn" onclick="window.rpTabelToggleAlign()">≡ Kiri/Tengah</button>' +
                        '</div>' +
                        '<div id="rp-obs-tbl-host" class="rp-wysiwyg-tbl-wrap">' + window.rpBangunHTMLTabelPengamatan(cur, true) + '</div>' +
                    '</div>' +

                    '<!-- 6. PERTANYAAN ANALISIS & KUNCI GURU -->' +
                    '<div class="rp-sec">' +
                        '<div class="rp-sec-head"><span class="rp-sec-title">6. Pertanyaan Analisis &amp; Kesimpulan</span><button type="button" class="rp-btn soft" onclick="window.rpTambahItemArray(\'pertanyaan\')">➕ Tambah Pertanyaan</button></div>' +
                        tanyaRows +
                    '</div>' +

                    '<!-- 7. DASAR TEORI (HALAMAN TERAKHIR TERPISAH DI PDF) -->' +
                    '<div class="rp-sec">' +
                        '<div class="rp-sec-head">' +
                            '<span class="rp-sec-title">7. Dasar Teori (Otomatis Menjadi Halaman Terakhir Terpisah di PDF)</span>' +
                        '</div>' +
                        '<div>' +
                            '<div class="rp-rte-bar">' +
                                '<button type="button" class="rp-tbl-btn" onclick="window.rpExecDasarTeori(\'bold\')"><b>B</b></button>' +
                                '<button type="button" class="rp-tbl-btn" onclick="window.rpExecDasarTeori(\'italic\')"><i>I</i></button>' +
                                '<button type="button" class="rp-tbl-btn" onclick="window.rpExecDasarTeori(\'underline\')"><u>U</u></button>' +
                                '<button type="button" class="rp-tbl-btn" onclick="window.rpExecDasarTeori(\'subscript\')">H<sub>2</sub></button>' +
                                '<button type="button" class="rp-tbl-btn" onclick="window.rpExecDasarTeori(\'superscript\')">X<sup>2</sup></button>' +
                                '<button type="button" class="rp-tbl-btn" onclick="window.rpExecDasarTeori(\'insertUnorderedList\')">• List</button>' +
                                '<button type="button" class="rp-tbl-btn" onclick="window.rpExecDasarTeori(\'insertOrderedList\')">1. List</button>' +
                                '<button type="button" class="rp-tbl-btn" style="background:#e0f2fe; border-color:#38bdf8; color:#0369a1;" onclick="window.rpSisipGambarDasarTeori()">🖼️ Sisipkan Gambar</button>' +
                            '</div>' +
                            '<div id="rp-dasar-teori-editor" class="rp-rte-editor" contenteditable="true" oninput="window.rpUbahField(\'dasarTeori\', this.innerHTML)">' + (cur.dasarTeori || '') + '</div>' +
                        '</div>' +
                    '</div>' +
                '</div>';
        }

        root.innerHTML =
            '<div class="rp-shell">' +
                '<div class="rp-sidebar">' +
                    '<div class="rp-side-head">' +
                        '<div style="display:flex; justify-content:space-between; align-items:center;">' +
                            '<strong style="font-size:13.5px;">🧪 Daftar Praktikum</strong>' +
                            '<button type="button" class="rp-btn green" style="padding:5px 10px; font-size:11px;" onclick="window.rpBuatBaru()">➕ Baru</button>' +
                        '</div>' +
                        '<div style="display:flex; gap:5px;">' +
                            '<select class="rp-input" style="width:92px; padding:5px 6px; font-size:11.5px; font-weight:700;" onchange="window._rpState.filterKelas=this.value; window.rpRenderSidebarListOnly();">' +
                                '<option value="Semua"' + (st.filterKelas === 'Semua' ? ' selected' : '') + '>Semua</option>' +
                                '<option value="X"' + (st.filterKelas === 'X' ? ' selected' : '') + '>Kelas X</option>' +
                                '<option value="XI"' + (st.filterKelas === 'XI' ? ' selected' : '') + '>Kelas XI</option>' +
                                '<option value="XII"' + (st.filterKelas === 'XII' ? ' selected' : '') + '>Kelas XII</option>' +
                            '</select>' +
                            '<input type="text" class="rp-input" style="padding:5px 8px; font-size:11.5px;" value="' + e(st.searchQuery) + '" placeholder="Cari judul..." oninput="window._rpState.searchQuery=this.value; window.rpRenderSidebarListOnly();">' +
                        '</div>' +
                    '</div>' +
                    '<div id="rp-sidebar-list" class="rp-side-list"></div>' +
                '</div>' +
                '<div class="rp-editor">' + editorHtml + '</div>' +
            '</div>';

        window.rpRenderSidebarListOnly();
    };

    window.bukaRuangPraktikumWS = function() {
        window.pastikanDOMRuangPraktikumAda();
        window.rpMuatData(false);
    };

    document.addEventListener('DOMContentLoaded', function() {
        window.pastikanDOMRuangPraktikumAda();
    });
    setTimeout(window.pastikanDOMRuangPraktikumAda, 300);
})();