/* ==========================================================================
   daftar-tp.js — Halaman Daftar Tujuan Pembelajaran (TP)
   Tampilan seragam Daftar Isi + Penomoran Kode TP (1.1, 3.5, dst.) + Export PDF A4
   ========================================================================== */
(function () {
  "use strict";

  const BTN_ID = "btn-sidebar-daftar-tp";
  const SHELL_ID = "dtp-page-shell";
  const STYLE_ID = "style-daftar-tp-v3";

  const STATE = {
    open: false,
    kelasAktif: "ALL",
    cari: "",
    statusFilter: "all", // 'all' | 'filled' | 'empty'
    tampilHidden: false,
    collapsedBabs: new Set(),
    hiddenToolbars: []
  };

  /* -------------------- Utilitas -------------------- */
  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getGuruAktif() {
    return (
      window.guruAktif ||
      sessionStorage.getItem("guruTarget") ||
      localStorage.getItem("guruTarget_mahardika") ||
      "mahardika"
    )
      .toString()
      .trim()
      .toLowerCase();
  }

  function isAdminMode() {
    const guru = getGuruAktif();
    const status = (
      localStorage.getItem("statusLogin_" + guru) ||
      sessionStorage.getItem("statusLogin_" + guru) ||
      ""
    ).toLowerCase();
    const previewStudent =
      document.body.classList.contains("student-preview") ||
      window.isStudentPreview === true;
    return status === "admin" && !previewStudent;
  }

  function sanitasiKey(val) {
    if (typeof window.ckSanitasiKey === "function") {
      return window.ckSanitasiKey(val);
    }
    return String(val || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function bacaJsonLokal(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function formatTanggalIndo(date = new Date()) {
    const bulan = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];
    return `${date.getDate()} ${bulan[date.getMonth()]} ${date.getFullYear()}`;
  }

  function ambilNomorBab(judulBab, fallbackIndex) {
    const s = String(judulBab || "").trim();
    const m = s.match(/\bbab\s*(\d+)/i) || s.match(/^(\d+)\s*[.)\-]/);
    return m ? parseInt(m[1], 10) : fallbackIndex;
  }

  /* -------------------- Ambil Data Live dari Web -------------------- */
  function ambilDataLive() {
    const guru = getGuruAktif();

    const pages =
      Array.isArray(window.pagesData) && window.pagesData.length > 0
        ? window.pagesData
        : bacaJsonLokal("offline_pages_" + guru, []);

    const cakupan =
      window.CAKUPAN_HALAMAN_DATA &&
      typeof window.CAKUPAN_HALAMAN_DATA === "object" &&
      Object.keys(window.CAKUPAN_HALAMAN_DATA).length > 0
        ? window.CAKUPAN_HALAMAN_DATA
        : bacaJsonLokal(guru + "_cakupan_halaman_v2", {});

    const profil = bacaJsonLokal(guru + "_modul_ajar_profil_v1", {});
    return { guru, pages, cakupan, profil };
  }

  function ekstrakTP(page, cakupan) {
    if (!page || !cakupan) return [];
    const slug = String(page.slug || "").trim();
    const title = String(page.title || "").trim();

    const kandidatKeys = [
      sanitasiKey(slug || title),
      slug,
      sanitasiKey(title)
    ].filter(Boolean);

    let rec = null;
    for (const k of kandidatKeys) {
      if (cakupan[k]) {
        rec = cakupan[k];
        break;
      }
    }

    if (!rec) {
      const titleLow = title.toLowerCase();
      rec =
        Object.values(cakupan).find(
          (r) =>
            r &&
            ((slug && String(r.pageKey || "") === slug) ||
              (titleLow &&
                String(r.judulHalaman || "").trim().toLowerCase() === titleLow))
        ) || null;
    }

    if (!rec) return [];

    if (Array.isArray(rec.tpBullets) && rec.tpBullets.length > 0) {
      return rec.tpBullets.map((s) => String(s || "").trim()).filter(Boolean);
    }

    const teks = String(rec.tp || rec.iktp || "").trim();
    if (!teks) return [];
    return teks
      .split(/\r?\n+/)
      .map((line) => line.replace(/^\s*(?:[-•*]|\d+[.)])\s*/, "").trim())
      .filter(Boolean);
  }

  /* -------------------- Susun Pohon Kelas -> Bab -> Sub Bab + Kode TP (1.1, 3.5) -------------------- */
  function bangunPohonTP() {
    const { pages, cakupan, profil } = ambilDataLive();
    const admin = isAdminMode();
    const roots = [];

    let curRoot = null;
    let curBab = null;
    let hideUnderLevel = null;

    pages.forEach((p) => {
      if (!p) return;
      const lvl = Number(p.level) || 0;
      const title = String(p.title || "").trim();
      const slug = String(p.slug || "").trim();
      const isHome = lvl === 0 && /^home$/i.test(title);
      const isHiddenPage =
        Boolean(p.hidden || p.isLockedHidden) ||
        (lvl === 0 && /^hidden$/i.test(title));

      if (hideUnderLevel !== null) {
        if (lvl > hideUnderLevel) return;
        hideUnderLevel = null;
      }

      if (isHome || (isHiddenPage && (!admin || !STATE.tampilHidden))) {
        hideUnderLevel = lvl;
        return;
      }

      const rawTps = ekstrakTP(p, cakupan);

      if (lvl === 0) {
        curRoot = {
          title,
          slug,
          babs: [],
          totalSub: 0,
          totalTP: 0
        };
        roots.push(curRoot);
        curBab = null;
        return;
      }

      if (!curRoot) return;

      if (lvl === 1) {
        curBab = {
          title,
          slug,
          babNum: ambilNomorBab(title, curRoot.babs.length + 1),
          rawTps,
          tps: [],
          subs: [],
          totalTP: 0
        };
        curRoot.babs.push(curBab);
        return;
      }

      if (lvl >= 2 && curBab) {
        curBab.subs.push({
          level: lvl,
          title,
          slug,
          rawTps,
          tps: []
        });
      }
    });

    // Beri kode otomatis per Bab: <babNum>.1, <babNum>.2, ... (contoh: 1.1, 3.5)
    roots.forEach((root) => {
      root.totalSub = 0;
      root.totalTP = 0;

      root.babs.forEach((bab, idx) => {
        const babNum = ambilNomorBab(bab.title, idx + 1);
        bab.babNum = babNum;
        let urut = 1;

        if (bab.subs.length > 0) {
          // Bab memiliki Sub Bab: tampilkan TP dari Sub Bab agar bersih dari placeholder induk
          bab.tps = [];
          bab.subs.forEach((sub) => {
            sub.tps = sub.rawTps.map((text) => ({
              code: `${babNum}.${urut++}`,
              text
            }));
          });
          bab.totalTP = bab.subs.reduce((acc, s) => acc + s.tps.length, 0);
          root.totalSub += bab.subs.length;
        } else {
          // Bab tanpa Sub Bab: gunakan TP pada Bab langsung
          bab.tps = bab.rawTps.map((text) => ({
            code: `${babNum}.${urut++}`,
            text
          }));
          bab.totalTP = bab.tps.length;
        }

        root.totalTP += bab.totalTP;
      });
    });

    return { roots, profil, admin };
  }

  function filterPohon(roots, opts) {
    const kelasAktif = opts?.kelasAktif ?? STATE.kelasAktif;
    const statusFilter = opts?.statusFilter ?? STATE.statusFilter;
    const q = (opts?.cari ?? STATE.cari).trim().toLowerCase();
    const hasil = [];

    roots.forEach((root) => {
      if (kelasAktif !== "ALL" && root.slug !== kelasAktif) return;

      const babsCocok = [];
      root.babs.forEach((bab) => {
        const babTitleHit = q && bab.title.toLowerCase().includes(q);
        const babTps =
          q && !babTitleHit
            ? bab.tps.filter(
                (t) =>
                  t.text.toLowerCase().includes(q) ||
                  t.code.toLowerCase().includes(q)
              )
            : bab.tps.slice();

        const subsCocok = [];
        bab.subs.forEach((sub) => {
          const punyaTP = sub.tps.length > 0;
          if (statusFilter === "filled" && !punyaTP) return;
          if (statusFilter === "empty" && punyaTP) return;

          const subTitleHit = q && sub.title.toLowerCase().includes(q);
          const matchedTps =
            q && !babTitleHit && !subTitleHit
              ? sub.tps.filter(
                  (t) =>
                    t.text.toLowerCase().includes(q) ||
                    t.code.toLowerCase().includes(q)
                )
              : sub.tps.slice();

          if (q && !babTitleHit && !subTitleHit && matchedTps.length === 0) {
            return;
          }

          subsCocok.push({
            level: sub.level,
            title: sub.title,
            slug: sub.slug,
            tps: matchedTps
          });
        });

        const babAdaKonten =
          subsCocok.length > 0 ||
          (bab.subs.length === 0 &&
            (statusFilter === "all" ||
              (statusFilter === "filled" && babTps.length > 0) ||
              (statusFilter === "empty" && babTps.length === 0)) &&
            (!q || babTitleHit || babTps.length > 0));

        if (babAdaKonten) {
          const totalTPBab =
            babTps.length + subsCocok.reduce((a, s) => a + s.tps.length, 0);
          babsCocok.push({
            title: bab.title,
            slug: bab.slug,
            babNum: bab.babNum,
            tps: babTps,
            subs: subsCocok,
            totalTP: totalTPBab
          });
        }
      });

      if (babsCocok.length > 0) {
        hasil.push({
          title: root.title,
          slug: root.slug,
          babs: babsCocok,
          totalBab: babsCocok.length,
          totalSub: babsCocok.reduce((a, b) => a + b.subs.length, 0),
          totalTP: babsCocok.reduce((a, b) => a + b.totalTP, 0)
        });
      }
    });

    return hasil;
  }

  /* -------------------- Navigasi & Sidebar -------------------- */
  function bukaHalaman(slug) {
    if (!slug) return;
    tutupHalamanDaftarTP(false);
    const url = new URL(window.location.href);
    url.searchParams.set("bab", slug);
    window.location.href = url.toString();
  }

  function tutupSidebarJikaTerbuka() {
    const btn = document.getElementById(BTN_ID);
    if (!btn) return;
    let cur = btn.parentElement;
    while (cur && cur !== document.body) {
      const style = window.getComputedStyle(cur);
      if (style.position === "fixed" && cur.offsetWidth > 180 && cur.offsetWidth < 460) {
        const closeBtn = Array.from(cur.querySelectorAll("button, [onclick]")).find((b) => {
          const t = (b.textContent || "").trim();
          return (
            t === "×" ||
            t === "✕" ||
            t === "X" ||
            /close|tutup/i.test(b.getAttribute("aria-label") || "")
          );
        });
        if (closeBtn) {
          closeBtn.click();
          return;
        }
      }
      cur = cur.parentElement;
    }
  }

  /* -------------------- Salin Teks (Kode 1.1, 3.5, dst.) -------------------- */
  function buatTeksSalinan(filteredRoots) {
    const baris = [];
    filteredRoots.forEach((root) => {
      baris.push(`${root.title.toUpperCase()} (${root.totalBab} Bab • ${root.totalTP} TP)`);
      baris.push("=".repeat(58));
      root.babs.forEach((bab) => {
        baris.push(`\n${bab.title}`);
        if (bab.tps.length > 0) {
          bab.tps.forEach((tp) => baris.push(`  ${tp.code}  ${tp.text}`));
        }
        bab.subs.forEach((sub) => {
          const pad = sub.level >= 3 ? "    " : "  ";
          baris.push(`${pad}• ${sub.title}`);
          if (sub.tps.length === 0) {
            baris.push(`${pad}  (Belum ada TP)`);
          } else {
            sub.tps.forEach((tp) => baris.push(`${pad}  ${tp.code}  ${tp.text}`));
          }
        });
      });
      baris.push("\n");
    });
    return baris.join("\n").trim();
  }

  /* -------------------- Export PDF A4 Resmi (Kode TP 1.1, 3.5, dst.) -------------------- */
  function bukaExportPDF(targetKelasSlug) {
    const { roots, profil } = bangunPohonTP();
    const initialKelas = targetKelasSlug || STATE.kelasAktif || "ALL";

    const w = window.open("", "_blank", "width=1040,height=800");
    if (!w) {
      return alert("Izinkan pop-up browser untuk membuka pratinjau Export PDF.");
    }

    const instansi = profil.instansi || "SMA";
    const alamat = profil.alamatSekolah || "";
    const kota = profil.kota || "";
    const penyusun = profil.penyusun || "-";
    const nipPenyusun = profil.nipPenyusun || "-";
    const kepsek = profil.kepalaSekolah || "-";
    const nipKepsek = profil.nipKepsek || "-";
    const tapel = profil.tahunAjaran || "";
    const logo1 = profil.logoKemdikbud || "";
    const logo2 = profil.logoSekolah || "";
    const tampilDuaLogo = profil.tampilDuaLogo !== false;
    const tanggalStr = formatTanggalIndo();

    const safeDataJson = JSON.stringify({
      roots,
      initialKelas,
      profil: {
        instansi, alamat, kota, penyusun, nipPenyusun,
        kepsek, nipKepsek, tapel, logo1, logo2, tampilDuaLogo, tanggalStr
      }
    }).replace(/<\/script/gi, "<\\/script");

    w.document.write(`<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<title>Daftar Tujuan Pembelajaran (TP) - ${escHtml(instansi)}</title>
<style>
  @page {
    size: A4 portrait;
    margin: 14mm 14mm 15mm 14mm;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: #e2e8f0;
    color: #0f172a;
    font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Arial, sans-serif;
    font-size: 9.8pt;
    line-height: 1.45;
  }

  .pdf-toolbar {
    position: sticky; top: 0; z-index: 100;
    background: #072531; color: #f8fafc;
    padding: 10px 18px;
    display: flex; align-items: center; justify-content: space-between;
    gap: 12px; flex-wrap: wrap;
    box-shadow: 0 4px 14px rgba(0,0,0,0.22);
  }
  .pdf-controls {
    display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
    font-size: 12.5px;
  }
  .pdf-controls select {
    padding: 5px 10px; border-radius: 6px; border: 1px solid #334155;
    background: #0f172a; color: #f8fafc; font-size: 12.5px;
  }
  .pdf-controls label {
    display: inline-flex; align-items: center; gap: 5px; cursor: pointer;
    user-select: none; color: #e2e8f0;
  }
  .pdf-print-btn {
    background: #10b981; color: #022c22; border: none;
    padding: 7px 16px; border-radius: 8px; font-weight: 700;
    font-size: 13px; cursor: pointer;
  }
  .pdf-print-btn:hover { background: #34d399; }

  .sheet {
    width: 210mm;
    min-height: 297mm;
    margin: 18px auto 32px;
    background: #ffffff;
    padding: 14mm 14mm 15mm 14mm;
    box-shadow: 0 8px 30px rgba(15, 23, 42, 0.16);
    border-radius: 4px;
  }

  .kop {
    display: flex; align-items: center; justify-content: space-between;
    gap: 14px; padding-bottom: 10px;
    border-bottom: 3px double #0f172a;
    margin-bottom: 14px;
  }
  .kop-logo { width: 56px; height: 56px; object-fit: contain; flex-shrink: 0; }
  .kop-logo.placeholder { visibility: hidden; }
  .kop-center { flex: 1; text-align: center; }
  .kop-instansi {
    font-size: 14pt; font-weight: 800; letter-spacing: 0.4px;
    color: #0f172a; margin: 0; text-transform: uppercase;
  }
  .kop-alamat { font-size: 8.6pt; color: #334155; margin: 3px 0 0; }

  .doc-title-wrap { text-align: center; margin: 10px 0 12px; }
  .doc-title {
    margin: 0; font-size: 12.8pt; font-weight: 800;
    letter-spacing: 0.4px; color: #0f172a; text-transform: uppercase;
  }
  .doc-sub { margin: 3px 0 0; font-size: 9.2pt; color: #475569; }

  .meta-table {
    width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 9pt;
  }
  .meta-table td { padding: 2.5px 6px; border: none; vertical-align: top; }
  .meta-label { width: 112px; font-weight: 700; color: #334155; }
  .meta-colon { width: 10px; text-align: center; }

  .kelas-section { margin-bottom: 18px; }
  .kelas-section.page-break { page-break-before: always; break-before: page; }
  .kelas-banner {
    background: #072531; color: #ffffff;
    padding: 6px 11px; border-radius: 4px;
    display: flex; justify-content: space-between; align-items: center;
    margin-bottom: 8px;
    break-after: avoid; page-break-after: avoid;
  }
  .kelas-banner h2 { margin: 0; font-size: 10.8pt; font-weight: 700; }
  .kelas-banner span { font-size: 8.6pt; color: #bae6fd; }

  table.tp-table {
    width: 100%; border-collapse: collapse; font-size: 9pt;
  }
  table.tp-table thead { display: table-header-group; }
  table.tp-table th {
    background: #f1f5f9; color: #0f172a; font-weight: 700;
    border: 1px solid #94a3b8; padding: 6px 8px; text-align: left;
  }
  table.tp-table th.col-kode { width: 54px; text-align: center; }
  table.tp-table th.col-sub { width: 31%; }
  table.tp-table td {
    border: 1px solid #cbd5e1; padding: 5.5px 8px; vertical-align: top;
  }
  table.tp-table tbody.sub-group {
    break-inside: avoid; page-break-inside: avoid;
  }
  table.tp-table tr.bab-row td {
    background: #ecfeff; color: #0e7490; font-weight: 700;
    border-color: #94a3b8; padding: 6px 9px; font-size: 9.4pt;
  }
  .td-kode {
    text-align: center;
    font-weight: 700;
    color: #0f4c5c;
    background: #f8fafc;
    white-space: nowrap;
  }
  .td-sub {
    font-weight: 600;
    color: #0f172a;
    background: #ffffff;
  }
  .td-sub.nested {
    padding-left: 16px !important;
    color: #1e293b;
  }
  .tp-empty { color: #94a3b8; font-style: italic; font-size: 8.6pt; }

  .ttd-wrap {
    margin-top: 22px;
    display: flex; justify-content: space-between; gap: 36px;
    break-inside: avoid; page-break-inside: avoid;
    font-size: 9.2pt;
  }
  .ttd-col { width: 44%; }
  .ttd-space { height: 54px; }
  .ttd-name { font-weight: 700; text-decoration: underline; margin: 0; }
  .ttd-nip { margin: 2px 0 0; font-size: 8.6pt; color: #334155; }

  @media print {
    body { background: #ffffff; }
    .pdf-toolbar { display: none !important; }
    .sheet {
      width: auto; min-height: auto; margin: 0; padding: 0;
      box-shadow: none; border-radius: 0;
    }
  }
</style>
</head>
<body>
  <div class="pdf-toolbar">
    <div class="pdf-controls">
      <strong>📄 Pratinjau Export PDF</strong>
      <select id="pdf-kelas"></select>
      <label><input type="checkbox" id="opt-kop" checked /> Kop Sekolah</label>
      <label><input type="checkbox" id="opt-ttd" checked /> Tanda Tangan</label>
      <label><input type="checkbox" id="opt-filled" checked /> Hanya yang Ada TP</label>
      <label><input type="checkbox" id="opt-break" checked /> Pisah Halaman/Kelas</label>
    </div>
    <button type="button" class="pdf-print-btn" id="btn-do-print">🖨️ Cetak / Simpan PDF</button>
  </div>

  <div class="sheet" id="pdf-sheet"></div>

  <script>
    const PAYLOAD = ${safeDataJson};
    const esc = (s) => String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    const selKelas = document.getElementById("pdf-kelas");
    selKelas.innerHTML =
      '<option value="ALL">Semua Ruang / Kelas</option>' +
      PAYLOAD.roots.map(r => '<option value="' + esc(r.slug) + '">' + esc(r.title) + ' (' + r.totalTP + ' TP)</option>').join("");
    selKelas.value = PAYLOAD.roots.some(r => r.slug === PAYLOAD.initialKelas) ? PAYLOAD.initialKelas : "ALL";

    function renderSheet() {
      const pilih = selKelas.value;
      const showKop = document.getElementById("opt-kop").checked;
      const showTtd = document.getElementById("opt-ttd").checked;
      const onlyFilled = document.getElementById("opt-filled").checked;
      const pageBreak = document.getElementById("opt-break").checked;
      const p = PAYLOAD.profil;

      const filtered = [];
      PAYLOAD.roots.forEach(root => {
        if (pilih !== "ALL" && root.slug !== pilih) return;
        const babs = [];
        root.babs.forEach(bab => {
          const subs = onlyFilled ? bab.subs.filter(s => s.tps.length > 0) : bab.subs.slice();
          const babTps = bab.tps || [];
          if (subs.length > 0 || (!onlyFilled && bab.subs.length === 0) || babTps.length > 0) {
            babs.push({
              title: bab.title,
              babNum: bab.babNum,
              tps: babTps,
              subs,
              totalTP: babTps.length + subs.reduce((a, s) => a + s.tps.length, 0)
            });
          }
        });
        if (babs.length > 0) {
          filtered.push({
            title: root.title,
            babs,
            totalBab: babs.length,
            totalSub: babs.reduce((a, b) => a + b.subs.length, 0),
            totalTP: babs.reduce((a, b) => a + b.totalTP, 0)
          });
        }
      });

      const sumBab = filtered.reduce((a, r) => a + r.totalBab, 0);
      const sumSub = filtered.reduce((a, r) => a + r.totalSub, 0);
      const sumTP = filtered.reduce((a, r) => a + r.totalTP, 0);
      const labelCakupan = pilih === "ALL" ? "Semua Kelas / Ruang" : (filtered[0]?.title || pilih);

      let html = "";
      if (showKop) {
        const leftLogo = p.logo1 ? '<img class="kop-logo" src="' + esc(p.logo1) + '" alt="Logo 1" />' : '<div class="kop-logo placeholder"></div>';
        const rightLogo = (p.tampilDuaLogo && p.logo2) ? '<img class="kop-logo" src="' + esc(p.logo2) + '" alt="Logo 2" />' : '<div class="kop-logo placeholder"></div>';
        html += '<div class="kop">' + leftLogo +
          '<div class="kop-center"><p class="kop-instansi">' + esc(p.instansi) + '</p>' +
          (p.alamat ? '<p class="kop-alamat">' + esc(p.alamat) + '</p>' : '') +
          '</div>' + rightLogo + '</div>';
      }

      html += '<div class="doc-title-wrap">' +
        '<h1 class="doc-title">Daftar Tujuan Pembelajaran (TP)</h1>' +
        '<p class="doc-sub">' + esc(labelCakupan) + (p.tapel ? ' &bull; Tahun Ajaran ' + esc(p.tapel) : '') + '</p>' +
        '</div>';

      html += '<table class="meta-table"><tr>' +
        '<td class="meta-label">Satuan Pendidikan</td><td class="meta-colon">:</td><td>' + esc(p.instansi) + '</td>' +
        '<td class="meta-label">Tahun Ajaran</td><td class="meta-colon">:</td><td>' + esc(p.tapel || "-") + '</td>' +
        '</tr><tr>' +
        '<td class="meta-label">Guru Penyusun</td><td class="meta-colon">:</td><td>' + esc(p.penyusun) + '</td>' +
        '<td class="meta-label">Rekapitulasi</td><td class="meta-colon">:</td><td>' + sumBab + ' Bab &bull; ' + sumSub + ' Sub Bab &bull; <strong>' + sumTP + ' TP</strong></td>' +
        '</tr></table>';

      if (filtered.length === 0) {
        html += '<p style="text-align:center;color:#64748b;padding:30px 0;">Tidak ada data TP yang sesuai dengan filter.</p>';
      } else {
        filtered.forEach((root, rIdx) => {
          const brk = (pageBreak && rIdx > 0) ? ' page-break' : '';
          html += '<div class="kelas-section' + brk + '">' +
            '<div class="kelas-banner"><h2>' + esc(root.title) + '</h2>' +
            '<span>' + root.totalBab + ' Bab &bull; ' + root.totalSub + ' Sub Bab &bull; ' + root.totalTP + ' TP</span></div>' +
            '<table class="tp-table"><thead><tr>' +
            '<th class="col-kode">Kode</th>' +
            '<th class="col-sub">Sub Bab / Materi</th>' +
            '<th>Tujuan Pembelajaran (TP)</th>' +
            '</tr></thead>';

          root.babs.forEach(bab => {
            html += '<tbody><tr class="bab-row"><td colspan="3">' + esc(bab.title) + ' (' + bab.totalTP + ' TP)</td></tr></tbody>';

            if (bab.tps.length > 0) {
              html += '<tbody class="sub-group">';
              bab.tps.forEach((tp, idx) => {
                html += '<tr><td class="td-kode">' + esc(tp.code) + '</td>' +
                  (idx === 0 ? '<td class="td-sub" rowspan="' + bab.tps.length + '">' + esc(bab.title) + '</td>' : '') +
                  '<td>' + esc(tp.text) + '</td></tr>';
              });
              html += '</tbody>';
            }

            bab.subs.forEach(sub => {
              const nestCls = sub.level >= 3 ? 'td-sub nested' : 'td-sub';
              html += '<tbody class="sub-group">';
              if (sub.tps.length === 0) {
                html += '<tr><td class="td-kode">-</td>' +
                  '<td class="' + nestCls + '">' + esc(sub.title) + '</td>' +
                  '<td><span class="tp-empty">Belum ada TP</span></td></tr>';
              } else {
                sub.tps.forEach((tp, idx) => {
                  html += '<tr><td class="td-kode">' + esc(tp.code) + '</td>' +
                    (idx === 0 ? '<td class="' + nestCls + '" rowspan="' + sub.tps.length + '">' + esc(sub.title) + '</td>' : '') +
                    '<td>' + esc(tp.text) + '</td></tr>';
                });
              }
              html += '</tbody>';
            });
          });

          html += '</table></div>';
        });
      }

      if (showTtd) {
        const tempatTgl = (p.kota ? esc(p.kota) + ', ' : '') + esc(p.tanggalStr);
        html += '<div class="ttd-wrap">' +
          '<div class="ttd-col">' +
            '<p style="margin:0;">Mengetahui,</p>' +
            '<p style="margin:2px 0 0;">Kepala Sekolah</p>' +
            '<div class="ttd-space"></div>' +
            '<p class="ttd-name">' + esc(p.kepsek) + '</p>' +
            '<p class="ttd-nip">NIP. ' + esc(p.nipKepsek) + '</p>' +
          '</div>' +
          '<div class="ttd-col">' +
            '<p style="margin:0;">' + tempatTgl + '</p>' +
            '<p style="margin:2px 0 0;">Guru Mata Pelajaran</p>' +
            '<div class="ttd-space"></div>' +
            '<p class="ttd-name">' + esc(p.penyusun) + '</p>' +
            '<p class="ttd-nip">NIP. ' + esc(p.nipPenyusun) + '</p>' +
          '</div>' +
        '</div>';
      }

      document.getElementById("pdf-sheet").innerHTML = html;
    }

    ["pdf-kelas", "opt-kop", "opt-ttd", "opt-filled", "opt-break"].forEach(id => {
      document.getElementById(id).addEventListener("change", renderSheet);
    });
    document.getElementById("btn-do-print").addEventListener("click", () => window.print());
    renderSheet();
  </script>
</body>
</html>`);
    w.document.close();
  }

  /* -------------------- CSS Halaman Seragam Daftar Isi -------------------- */
  function pasangStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      html.dtp-page-active, html.dtp-page-active body {
        overflow: hidden !important;
      }
      #${SHELL_ID} {
        position: fixed;
        left: 0; right: 0;
        top: 96px; bottom: 32px;
        z-index: 40;
        overflow-y: auto;
        background: #e6f7ed;
        padding: 30px 18px 60px;
        display: none;
        font-family: 'Quicksand', system-ui, -apple-system, sans-serif;
      }
      #${SHELL_ID}.open { display: block; }

      .dtp-sheet {
        max-width: 920px;
        margin: 0 auto;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 14px;
        box-shadow: 0 4px 20px rgba(15, 23, 42, 0.06);
        padding: 28px 34px 36px;
        color: #1e293b;
      }

      .dtp-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 14px;
        flex-wrap: wrap;
        margin-bottom: 14px;
      }
      .dtp-title {
        margin: 0;
        font-size: 22px;
        font-weight: 800;
        color: #0f172a;
        display: flex;
        align-items: center;
        gap: 9px;
      }
      .dtp-title svg { color: #0f4c5c; flex-shrink: 0; }
      .dtp-subtitle {
        margin: 4px 0 0;
        font-size: 12.5px;
        color: #64748b;
      }

      .dtp-actions {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
      }
      .dtp-btn {
        border: 1px solid #cbd5e1;
        background: #f8fafc;
        color: #334155;
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        font-family: inherit;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        transition: 0.15s;
      }
      .dtp-btn:hover { background: #e2e8f0; color: #0f172a; }
      .dtp-btn-pdf {
        background: #0f4c5c;
        border-color: #0f4c5c;
        color: #ffffff;
      }
      .dtp-btn-pdf:hover { background: #0c3d4a; color: #ffffff; }

      .dtp-filter-bar {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 22px;
        padding-bottom: 16px;
        border-bottom: 1px solid #f1f5f9;
      }
      .dtp-search-wrap {
        position: relative;
        flex: 1;
        min-width: 220px;
        max-width: 340px;
      }
      .dtp-search-icon {
        position: absolute;
        left: 12px;
        top: 50%;
        transform: translateY(-50%);
        color: #94a3b8;
        font-size: 13px;
        pointer-events: none;
      }
      .dtp-search {
        width: 100%;
        padding: 7px 14px 7px 34px;
        border-radius: 999px;
        border: 1px solid #cbd5e1;
        background: #f8fafc;
        color: #0f172a;
        font-size: 13px;
        font-family: inherit;
        outline: none;
      }
      .dtp-search:focus {
        border-color: #0ea5e9;
        background: #ffffff;
        box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.12);
      }
      .dtp-select {
        padding: 7px 12px;
        border-radius: 999px;
        border: 1px solid #cbd5e1;
        background: #f8fafc;
        color: #334155;
        font-size: 12.5px;
        font-weight: 600;
        font-family: inherit;
        outline: none;
        cursor: pointer;
      }
      .dtp-select:focus { border-color: #0ea5e9; }
      .dtp-check {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 12px;
        font-weight: 600;
        color: #475569;
        cursor: pointer;
        margin-left: 4px;
      }

      .dtp-root-section { margin-bottom: 24px; }
      .dtp-root-section:last-child { margin-bottom: 0; }
      .dtp-root-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        border-left: 3.5px solid #0f4c5c;
        padding: 5px 10px 5px 12px;
        margin-bottom: 10px;
        background: linear-gradient(90deg, rgba(15, 76, 92, 0.055), transparent 65%);
        border-radius: 0 6px 6px 0;
      }
      .dtp-root-title {
        font-size: 15px;
        font-weight: 800;
        color: #0f172a;
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .dtp-pill {
        font-size: 11px;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: 999px;
        background: #e0f2fe;
        color: #0369a1;
      }
      .dtp-pill.muted { background: #f1f5f9; color: #64748b; }
      .dtp-mini-pdf {
        border: 1px solid #cbd5e1;
        background: #ffffff;
        color: #0f4c5c;
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        font-family: inherit;
        white-space: nowrap;
      }
      .dtp-mini-pdf:hover { background: #0f4c5c; color: #ffffff; border-color: #0f4c5c; }

      .dtp-bab-wrap { margin-left: 10px; margin-bottom: 12px; }
      .dtp-bab-head { display: flex; align-items: center; gap: 7px; padding: 4px; }
      .dtp-bab-toggle {
        border: none; background: transparent; color: #0284c7;
        cursor: pointer; font-size: 10px; padding: 2px 4px;
        line-height: 1; transition: transform 0.15s;
      }
      .dtp-bab-toggle.closed { transform: rotate(-90deg); color: #94a3b8; }
      .dtp-bab-link {
        border: none; background: transparent; padding: 0; text-align: left;
        font-family: inherit; font-size: 13.8px; font-weight: 700;
        color: #0f172a; cursor: pointer;
      }
      .dtp-bab-link:hover { color: #0284c7; text-decoration: underline; }

      .dtp-sub-tree {
        margin-left: 14px;
        padding-left: 16px;
        border-left: 1.5px solid #e2e8f0;
        margin-top: 4px;
      }
      .dtp-sub-tree.hidden { display: none; }

      .dtp-sub-item { padding: 5px 0 8px; }
      .dtp-sub-item.level-3 {
        margin-left: 16px;
        padding-left: 14px;
        border-left: 1.5px solid #e2e8f0;
      }
      .dtp-sub-item.level-4 {
        margin-left: 32px;
        padding-left: 14px;
        border-left: 1.5px solid #e2e8f0;
      }
      .dtp-sub-row { display: flex; align-items: baseline; gap: 7px; flex-wrap: wrap; }
      .dtp-dot {
        width: 5px; height: 5px; border-radius: 50%; background: #94a3b8;
        display: inline-block; flex-shrink: 0; transform: translateY(-2px);
      }
      .dtp-sub-link {
        border: none; background: transparent; padding: 0; text-align: left;
        font-family: inherit; font-size: 13.2px; font-weight: 700;
        color: #1e293b; cursor: pointer;
      }
      .dtp-sub-link:hover { color: #0284c7; text-decoration: underline; }

      .dtp-tp-list {
        list-style: none;
        margin: 6px 0 2px 12px;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .dtp-tp-row {
        display: flex;
        align-items: baseline;
        gap: 8px;
        font-size: 12.6px;
        line-height: 1.52;
        color: #334155;
      }
      .dtp-tp-code {
        flex-shrink: 0;
        min-width: 34px;
        text-align: center;
        font-size: 11px;
        font-weight: 800;
        padding: 1px 6px;
        border-radius: 6px;
        background: #e0f2fe;
        color: #0369a1;
      }
      .dtp-tp-empty {
        margin: 3px 0 0 14px;
        font-size: 12px;
        font-style: italic;
        color: #94a3b8;
      }
      .dtp-no-result {
        text-align: center;
        padding: 44px 16px;
        color: #64748b;
        font-size: 13.5px;
      }

      @media (max-width: 720px) {
        #${SHELL_ID} { padding: 14px 10px 44px; }
        .dtp-sheet { padding: 18px 16px 24px; }
        .dtp-title { font-size: 19px; }
      }
    `;
    document.head.appendChild(style);
  }

  /* -------------------- Deteksi Skala Zoom & Posisi Presisi di Bawah Admin Bar -------------------- */
  function hitungSkalaFixed() {
    const probe = document.createElement("div");
    probe.style.cssText =
      "position:fixed;top:100px;left:0;width:1px;height:1px;visibility:hidden;pointer-events:none;";
    document.body.appendChild(probe);
    const topPx = probe.getBoundingClientRect().top;
    probe.remove();
    return topPx > 10 ? topPx / 100 : 1;
  }

  function pulihkanToolbarEditor() {
    STATE.hiddenToolbars.forEach(({ el, prevVis, prevDisp }) => {
      if (el && el.isConnected) {
        el.style.visibility = prevVis;
        el.style.display = prevDisp;
      }
    });
    STATE.hiddenToolbars = [];
  }

  function sesuaikanPosisiShell(shell) {
    pulihkanToolbarEditor();

    const scale = hitungSkalaFixed();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Samakan warna latar belakang dengan halaman utama
    const bgBody = window.getComputedStyle(document.body).backgroundColor;
    if (bgBody && bgBody !== "rgba(0, 0, 0, 0)" && bgBody !== "transparent") {
      shell.style.background = bgBody;
    }

    let navbarBottom = 0;
    let adminBarBottom = 0;
    let bottomBarHeight = 0;
    const editorCandidates = [];

    const allBars = Array.from(document.querySelectorAll("header, nav, div, footer, section"));
    allBars.forEach((el) => {
      if (el.id === SHELL_ID || el.closest("#" + SHELL_ID)) return;
      const st = window.getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) === 0) return;

      const r = el.getBoundingClientRect();
      if (r.width < vw * 0.72 || r.height < 18 || r.height > 125) return;

      const txt = (el.textContent || "").replace(/\s+/g, " ").trim();

      // Bar status paling bawah
      if (r.bottom >= vh - 8 && r.height <= 46 && (st.position === "fixed" || st.position === "sticky")) {
        bottomBarHeight = Math.max(bottomBarHeight, vh - r.top);
        return;
      }

      if (r.top > 180) return;

      // 1. Navbar utama paling atas
      if (r.top <= 6 && r.bottom <= 95 && /mardikawan|notifikasi/i.test(txt)) {
        navbarBottom = Math.max(navbarBottom, r.bottom);
        return;
      }

      // 2. Bar menu admin (Pages | My Workspace | Perkembangan Siswa | My Data)
      if (/my workspace/i.test(txt) && (/pages/i.test(txt) || /my data/i.test(txt) || /dokumen administrasi/i.test(txt))) {
        adminBarBottom = Math.max(adminBarBottom, r.bottom);
        return;
      }

      // 3. Toolbar editor rich-text atau bar putih nyasar di bawah admin bar
      const isEditorToolbar =
        (/latex/i.test(txt) && (/simbol/i.test(txt) || /shape/i.test(txt) || /font/i.test(txt))) ||
        (st.position === "fixed" || st.position === "sticky");
      if (isEditorToolbar && r.top >= 24 && r.bottom <= 185) {
        editorCandidates.push({ el, r, txt });
      }
    });

    // Target batas atas tepat di bawah Admin Bar (atau Navbar jika mode siswa)
    const targetTopViewport = Math.max(navbarBottom, adminBarBottom) || 50;

    // Sembunyikan toolbar editor / strip putih yang berada di bawah Admin Bar agar tidak memotong judul Daftar TP
    editorCandidates.forEach(({ el, r, txt }) => {
      if (/my workspace|mardikawan|notifikasi/i.test(txt)) return;
      if (r.top >= targetTopViewport - 6) {
        STATE.hiddenToolbars.push({
          el,
          prevVis: el.style.visibility,
          prevDisp: el.style.display
        });
        el.style.display = "none";
      }
    });

    // Pastikan z-index tetap di bawah sidebar & modal admin, namun di atas konten biasa
    let maxZSidebar = 999;
    const btnRef = document.getElementById(BTN_ID);
    if (btnRef) {
      let cur = btnRef.parentElement;
      while (cur && cur !== document.body) {
        const z = parseInt(window.getComputedStyle(cur).zIndex, 10);
        if (!isNaN(z) && z > 20) maxZSidebar = Math.min(maxZSidebar, z);
        cur = cur.parentElement;
      }
    }

    shell.style.top = Math.round(targetTopViewport / scale) + "px";
    shell.style.bottom = Math.round((bottomBarHeight || 28) / scale) + "px";
    shell.style.zIndex = String(Math.max(25, Math.min(maxZSidebar - 5, 60)));
  }

  function pastikanShell() {
    pasangStyle();
    let shell = document.getElementById(SHELL_ID);
    if (shell) return shell;

    shell = document.createElement("div");
    shell.id = SHELL_ID;
    shell.innerHTML = `<div class="dtp-sheet" id="dtp-sheet-content"></div>`;
    document.body.appendChild(shell);
    return shell;
  }

  /* -------------------- Render Halaman Daftar TP -------------------- */
  function renderHalaman() {
    const shell = pastikanShell();
    sesuaikanPosisiShell(shell);

    const container = shell.querySelector("#dtp-sheet-content");
    const { roots, admin } = bangunPohonTP();

    if (STATE.kelasAktif !== "ALL" && !roots.some((r) => r.slug === STATE.kelasAktif)) {
      STATE.kelasAktif = "ALL";
    }

    const filtered = filterPohon(roots);
    const totalBab = filtered.reduce((a, r) => a + r.totalBab, 0);
    const totalSub = filtered.reduce((a, r) => a + r.totalSub, 0);
    const totalTP = filtered.reduce((a, r) => a + r.totalTP, 0);

    const optKelas = [
      `<option value="ALL" ${STATE.kelasAktif === "ALL" ? "selected" : ""}>Semua Ruang (${roots.reduce((a, r) => a + r.totalTP, 0)} TP)</option>`,
      ...roots.map(
        (r) =>
          `<option value="${escHtml(r.slug)}" ${STATE.kelasAktif === r.slug ? "selected" : ""}>${escHtml(r.title)} (${r.totalTP} TP)</option>`
      )
    ].join("");

    let treeHtml = "";
    if (filtered.length === 0) {
      treeHtml = `<div class="dtp-no-result">Tidak ada Bab, Sub Bab, atau TP yang cocok dengan pencarian/filter saat ini.</div>`;
    } else {
      filtered.forEach((root) => {
        treeHtml += `<section class="dtp-root-section">
          <div class="dtp-root-head">
            <div class="dtp-root-title">
              <span>${escHtml(root.title)}</span>
              <span class="dtp-pill">${root.totalBab} Bab • ${root.totalSub} Sub Bab • ${root.totalTP} TP</span>
            </div>
            <button type="button" class="dtp-mini-pdf" data-pdf-kelas="${escHtml(root.slug)}">📄 PDF ${escHtml(root.title)}</button>
          </div>`;

        root.babs.forEach((bab) => {
          const babId = `${root.slug}__${bab.slug}`;
          const isClosed = STATE.collapsedBabs.has(babId) && !STATE.cari.trim();
          const pillCls = bab.totalTP === 0 ? "dtp-pill muted" : "dtp-pill";

          treeHtml += `<div class="dtp-bab-wrap">
            <div class="dtp-bab-head">
              <button type="button" class="dtp-bab-toggle ${isClosed ? "closed" : ""}" data-toggle-bab="${escHtml(babId)}" title="Buka/Tutup">▼</button>
              <button type="button" class="dtp-bab-link" data-slug="${escHtml(bab.slug)}">${escHtml(bab.title)}</button>
              <span class="${pillCls}">${bab.totalTP} TP</span>
            </div>
            <div class="dtp-sub-tree ${isClosed ? "hidden" : ""}">`;

          if (bab.tps.length > 0) {
            treeHtml += `<ul class="dtp-tp-list">${bab.tps
              .map(
                (tp) =>
                  `<li class="dtp-tp-row"><span class="dtp-tp-code">${escHtml(tp.code)}</span><span>${escHtml(tp.text)}</span></li>`
              )
              .join("")}</ul>`;
          }

          bab.subs.forEach((sub) => {
            const lvlCls =
              sub.level >= 4 ? " level-4" : sub.level === 3 ? " level-3" : "";
            const subPill =
              sub.tps.length > 0
                ? `<span class="dtp-pill muted">${sub.tps.length} TP</span>`
                : "";

            treeHtml += `<div class="dtp-sub-item${lvlCls}">
              <div class="dtp-sub-row">
                <span class="dtp-dot"></span>
                <button type="button" class="dtp-sub-link" data-slug="${escHtml(sub.slug)}">${escHtml(sub.title)}</button>
                ${subPill}
              </div>
              ${
                sub.tps.length > 0
                  ? `<ul class="dtp-tp-list">${sub.tps
                      .map(
                        (tp) =>
                          `<li class="dtp-tp-row"><span class="dtp-tp-code">${escHtml(tp.code)}</span><span>${escHtml(tp.text)}</span></li>`
                      )
                      .join("")}</ul>`
                  : `<p class="dtp-tp-empty">Belum ada TP di halaman ini.</p>`
              }
            </div>`;
          });

          treeHtml += `</div></div>`;
        });

        treeHtml += `</section>`;
      });
    }

    container.innerHTML = `
      <div class="dtp-head">
        <div>
          <h1 class="dtp-title">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 11l3 3L22 4"></path>
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
            </svg>
            <span>Daftar TP</span>
          </h1>
          <p class="dtp-subtitle">Tersinkron otomatis dari data TP &amp; struktur Pages (${totalBab} Bab &bull; ${totalSub} Sub Bab &bull; <strong>${totalTP} TP</strong>) &bull; Klik judul untuk langsung membuka</p>
        </div>
        <div class="dtp-actions">
          <button type="button" class="dtp-btn" data-act="refresh">↻ Segarkan</button>
          <button type="button" class="dtp-btn" data-act="copy">📋 Salin</button>
          <button type="button" class="dtp-btn dtp-btn-pdf" data-act="pdf">📄 Export PDF</button>
        </div>
      </div>

      <div class="dtp-filter-bar">
        <div class="dtp-search-wrap">
          <span class="dtp-search-icon">🔍</span>
          <input type="search" id="dtp-search-box" class="dtp-search" placeholder="Saring judul, kode (mis. 3.5), atau TP..." value="${escHtml(STATE.cari)}" />
        </div>
        <select id="dtp-kelas-sel" class="dtp-select">${optKelas}</select>
        <select id="dtp-status-sel" class="dtp-select">
          <option value="all" ${STATE.statusFilter === "all" ? "selected" : ""}>Semua Sub Bab</option>
          <option value="filled" ${STATE.statusFilter === "filled" ? "selected" : ""}>Sudah Ada TP</option>
          <option value="empty" ${STATE.statusFilter === "empty" ? "selected" : ""}>Belum Ada TP</option>
        </select>
        ${
          admin
            ? `<label class="dtp-check"><input type="checkbox" id="dtp-hidden-chk" ${STATE.tampilHidden ? "checked" : ""}/> Hidden</label>`
            : ""
        }
      </div>

      <div class="dtp-tree-root">${treeHtml}</div>
    `;

    container.querySelector('[data-act="refresh"]').onclick = () => renderHalaman();
    container.querySelector('[data-act="pdf"]').onclick = () => bukaExportPDF(STATE.kelasAktif);
    container.querySelector('[data-act="copy"]').onclick = async (e) => {
      const teks = buatTeksSalinan(filtered);
      if (!teks) return;
      try {
        await navigator.clipboard.writeText(teks);
        e.target.textContent = "✅ Tersalin";
        setTimeout(() => (e.target.textContent = "📋 Salin"), 1600);
      } catch (err) {
        alert("Gagal menyalin otomatis. Gunakan tombol Export PDF.");
      }
    };

    const searchBox = container.querySelector("#dtp-search-box");
    searchBox.oninput = (e) => {
      const pos = e.target.selectionStart;
      STATE.cari = e.target.value;
      renderHalaman();
      const baru = document.getElementById("dtp-search-box");
      if (baru) {
        baru.focus();
        if (typeof pos === "number") baru.setSelectionRange(pos, pos);
      }
    };

    container.querySelector("#dtp-kelas-sel").onchange = (e) => {
      STATE.kelasAktif = e.target.value;
      renderHalaman();
    };
    container.querySelector("#dtp-status-sel").onchange = (e) => {
      STATE.statusFilter = e.target.value;
      renderHalaman();
    };
    const chkHidden = container.querySelector("#dtp-hidden-chk");
    if (chkHidden) {
      chkHidden.onchange = (e) => {
        STATE.tampilHidden = e.target.checked;
        renderHalaman();
      };
    }

    container.querySelectorAll("[data-pdf-kelas]").forEach((btn) => {
      btn.onclick = () => bukaExportPDF(btn.getAttribute("data-pdf-kelas"));
    });

    container.querySelectorAll("[data-toggle-bab]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-toggle-bab");
        if (STATE.collapsedBabs.has(id)) STATE.collapsedBabs.delete(id);
        else STATE.collapsedBabs.add(id);
        renderHalaman();
      };
    });

    container.querySelectorAll("[data-slug]").forEach((btn) => {
      btn.onclick = () => bukaHalaman(btn.getAttribute("data-slug"));
    });
  }

  /* -------------------- Buka & Tutup Halaman Daftar TP -------------------- */
  function bukaDaftarTP(updateUrl = true) {
    tutupSidebarJikaTerbuka();
    const shell = pastikanShell();
    STATE.open = true;
    renderHalaman();
    shell.classList.add("open");
    document.documentElement.classList.add("dtp-page-active");

    // Ulangi penyesuaian sekali lagi setelah layout stabil
    setTimeout(() => {
      if (STATE.open) sesuaikanPosisiShell(shell);
    }, 120);

    if (updateUrl) {
      const url = new URL(window.location.href);
      if (url.searchParams.get("bab") !== "daftar-tp") {
        url.searchParams.set("bab", "daftar-tp");
        history.pushState({ daftarTP: true }, "", url.toString());
      }
    }
  }

  function tutupHalamanDaftarTP(revertUrl = false) {
    STATE.open = false;
    pulihkanToolbarEditor();
    const shell = document.getElementById(SHELL_ID);
    if (shell) shell.classList.remove("open");
    document.documentElement.classList.remove("dtp-page-active");

    if (revertUrl && new URL(window.location.href).searchParams.get("bab") === "daftar-tp") {
      history.back();
    }
  }

  /* -------------------- Sisipkan Tombol Tepat di Bawah Daftar Isi -------------------- */
  function cariTombolDaftarIsi() {
    const selector = "button, a, div[onclick], li, div.nav-item, div.menu-item";
    const mainNav = document.getElementById("main-nav");
    const scopes = mainNav ? [mainNav, document] : [document];

    for (const scope of scopes) {
      const kandidat = Array.from(scope.querySelectorAll(selector));
      for (const el of kandidat) {
        if (el.id === BTN_ID || el.closest("#" + SHELL_ID)) continue;
        const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (/^daftar isi$/i.test(txt) && el.children.length <= 3) return el;
      }
      for (const el of kandidat) {
        if (el.id === BTN_ID || el.closest("#" + SHELL_ID)) continue;
        const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (txt.length <= 28 && /daftar isi/i.test(txt) && el.children.length <= 3) return el;
      }
    }
    return null;
  }

  function sisipkanTombolSidebar() {
    const existing = document.getElementById(BTN_ID);
    const mainNav = document.getElementById("main-nav");
    if (existing) {
      if (!mainNav || mainNav.contains(existing)) return;
      existing.remove();
    }

    const refEl = cariTombolDaftarIsi();
    if (!refEl || !refEl.parentElement) return;

    const targetNode = refEl.closest("li") || refEl;
    const klon = targetNode.cloneNode(true);
    klon.id = BTN_ID;
    klon.removeAttribute("onclick");
    klon.classList.remove("active");
    klon.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
    klon.querySelectorAll("[onclick]").forEach((n) => n.removeAttribute("onclick"));

    let teksDiganti = false;
    const walker = document.createTreeWalker(klon, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (/daftar isi/i.test(node.nodeValue)) {
        node.nodeValue = node.nodeValue.replace(/daftar isi/i, "Daftar TP");
        teksDiganti = true;
      }
    }
    if (!teksDiganti) klon.innerHTML = "<span>Daftar TP</span>";

    const svg = klon.querySelector("svg");
    if (svg) {
      svg.innerHTML =
        '<path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>';
    }

    klon.style.cursor = "pointer";
    klon.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      bukaDaftarTP(true);
    });

    targetNode.insertAdjacentElement("afterend", klon);
  }

  /* -------------------- Inisialisasi & Sinkronisasi -------------------- */
  let rafId = null;
  function jadwalkanSisip() {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      sisipkanTombolSidebar();
    });
  }

  function cekUrlAwal() {
    const bab = new URL(window.location.href).searchParams.get("bab");
    if (bab === "daftar-tp") {
      setTimeout(() => bukaDaftarTP(false), 180);
    } else if (STATE.open) {
      tutupHalamanDaftarTP(false);
    }
  }

  function init() {
    sisipkanTombolSidebar();

    // Pantau seluruh drawer sidebar (#main-nav) agar tombol Daftar Isi di luar #dynamic-navbar tetap terdeteksi
    const navTarget = document.getElementById("main-nav") || document.getElementById("dynamic-navbar");
    if (navTarget) {
      const obs = new MutationObserver(() => {
        const curBtn = document.getElementById(BTN_ID);
        if (!curBtn || !navTarget.contains(curBtn)) jadwalkanSisip();
      });
      obs.observe(navTarget, { childList: true, subtree: true });
    }

    // Hook ringan saat navbar dinamis dirender atau tombol 3 garis sidebar diklik
    if (typeof window.renderDynamicNavbar === "function" && !window.renderDynamicNavbar._dtpHooked) {
      const origRenderNav = window.renderDynamicNavbar;
      window.renderDynamicNavbar = function () {
        const res = origRenderNav.apply(this, arguments);
        jadwalkanSisip();
        return res;
      };
      window.renderDynamicNavbar._dtpHooked = true;
    }

    const burgerBtn = document.getElementById("btn-toggle-main-sidebar");
    if (burgerBtn) {
      burgerBtn.addEventListener("click", () => setTimeout(sisipkanTombolSidebar, 40));
    }

    // Cadangan 3 kali cek ringan untuk data pages asinkron dari Firebase
    [300, 1000, 2200].forEach((ms) => setTimeout(sisipkanTombolSidebar, ms));

    window.addEventListener("popstate", cekUrlAwal);
    window.addEventListener("resize", () => {
      if (STATE.open) {
        const shell = document.getElementById(SHELL_ID);
        if (shell) sesuaikanPosisiShell(shell);
      }
    });

    document.addEventListener("click", (e) => {
      if (!STATE.open) return;
      if (e.target.closest("#" + SHELL_ID) || e.target.closest("#" + BTN_ID)) return;
      const klikNav = e.target.closest("a[href], [onclick], .nav-item, .menu-item");
      if (
        klikNav &&
        /daftar isi|home|bab|kelas|latihan|ujian|flashcard|tugas|petualangan/i.test(
          klikNav.textContent || ""
        )
      ) {
        tutupHalamanDaftarTP(false);
      }
    });

    window.addEventListener("storage", () => {
      if (STATE.open) renderHalaman();
    });

    cekUrlAwal();
  }

  window.bukaDaftarTP = () => bukaDaftarTP(true);
  window.tutupDaftarTP = () => tutupHalamanDaftarTP(true);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();