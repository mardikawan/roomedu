/* ==========================================================================
   salin-prompt-tp.js — Tombol "Salin Prompt" di Setiap Baris TP
   Menyalin prompt terstruktur untuk membuat materi 1 TP fokus dengan konteks
   seluruh TP dalam Bab yang sama (100% lokal, tanpa beban kuota Firebase).
   ========================================================================== */
(function () {
  "use strict";

  const BTN_ATTR = "data-salin-prompt-tp-btn";
  const STYLE_ID = "style-salin-prompt-tp-v1";
  const TOAST_ID = "toast-salin-prompt-tp";

  /* -------------------- Utilitas Dasar -------------------- */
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

  function getPagesData() {
    if (Array.isArray(window.pagesData) && window.pagesData.length > 0) {
      return window.pagesData;
    }
    return bacaJsonLokal("offline_pages_" + getGuruAktif(), []);
  }

  function getCakupanData() {
    if (
      window.CAKUPAN_HALAMAN_DATA &&
      typeof window.CAKUPAN_HALAMAN_DATA === "object" &&
      Object.keys(window.CAKUPAN_HALAMAN_DATA).length > 0
    ) {
      return window.CAKUPAN_HALAMAN_DATA;
    }
    return bacaJsonLokal(getGuruAktif() + "_cakupan_halaman_v2", {});
  }

  function normText(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  function ekstrakTPDariCakupan(page, cakupan) {
    if (!page || !cakupan) return [];
    const slug = String(page.slug || "").trim();
    const title = String(page.title || "").trim();
    const keys = [sanitasiKey(slug || title), slug, sanitasiKey(title)].filter(Boolean);

    let rec = null;
    for (const k of keys) {
      if (cakupan[k]) {
        rec = cakupan[k];
        break;
      }
    }
    if (!rec) {
      const low = normText(title);
      rec =
        Object.values(cakupan).find(
          (r) =>
            r &&
            ((slug && String(r.pageKey || "") === slug) ||
              (low && normText(r.judulHalaman) === low))
        ) || null;
    }
    if (!rec) return [];

    if (Array.isArray(rec.tpBullets) && rec.tpBullets.length > 0) {
      return rec.tpBullets.map((x) => String(x || "").trim()).filter(Boolean);
    }
    const teks = String(rec.tp || rec.iktp || "").trim();
    if (!teks) return [];
    return teks
      .split(/\r?\n+/)
      .map((line) => line.replace(/^\s*(?:[-•*]|\d+[.)])\s*/, "").trim())
      .filter(Boolean);
  }

  function ambilNomorBab(judulBab, fallback) {
    const m =
      String(judulBab || "").match(/\bbab\s*(\d+)/i) ||
      String(judulBab || "").match(/^(\d+)\s*[.)\-]/);
    return m ? parseInt(m[1], 10) : fallback;
  }

  function deteksiMapelDanJenjang(kelasTitle) {
    const t = String(kelasTitle || "").trim();
    if (/olimpiade\s*biologi/i.test(t)) {
      return { mapel: "Biologi (Olimpiade / OSN SMA)", tingkat: "SMA — Persiapan Olimpiade Biologi" };
    }
    if (/fisika/i.test(t)) return { mapel: "Fisika", tingkat: t };
    if (/kimia/i.test(t)) return { mapel: "Kimia", tingkat: t };
    if (/mtk|matematika/i.test(t)) return { mapel: "Matematika", tingkat: t };
    if (/smp/i.test(t)) return { mapel: "IPA / Sains", tingkat: t };
    if (/\b(?:kelas\s*)?(?:xii|12)\b/i.test(t)) {
      return { mapel: "Biologi", tingkat: "SMA Kelas XII (Fase F)" };
    }
    if (/\b(?:kelas\s*)?(?:xi|11)\b/i.test(t)) {
      return { mapel: "Biologi", tingkat: "SMA Kelas XI (Fase F)" };
    }
    if (/\b(?:kelas\s*)?(?:x|10)\b/i.test(t)) {
      return { mapel: "Biologi", tingkat: "SMA Kelas X (Fase E)" };
    }
    return { mapel: "Biologi", tingkat: t || "SMA" };
  }

  /* -------------------- Pembacaan Konteks Live (DOM + pagesData) -------------------- */
  function cariInputDalamBaris(rowEl) {
    if (!rowEl) return null;
    return rowEl.querySelector('input[type="text"], input:not([type]), textarea');
  }

  function cariKodeDalamBaris(rowEl) {
    if (!rowEl) return "";
    const kandidat = Array.from(rowEl.querySelectorAll("span, div, label, button"));
    for (const el of kandidat) {
      if (el.hasAttribute(BTN_ATTR) || el.closest("[" + BTN_ATTR + "]")) continue;
      if (el.children.length > 0) continue;
      const t = (el.textContent || "").trim();
      if (/^\d+\.\d+(?:\.\d+)?$/.test(t)) return t;
    }
    return "";
  }

  function temukanBarisTP(inp) {
    let cur = inp.parentElement;
    const ph = String(inp.getAttribute("placeholder") || "");
    for (let i = 0; i < 3 && cur && cur !== document.body; i++) {
      const inputs = cur.querySelectorAll('input[type="text"], input:not([type]), textarea');
      if (inputs.length > 1) return null;
      const hasBtn = Boolean(cur.querySelector("button"));
      const hasKode = Boolean(cariKodeDalamBaris(cur));
      if (hasBtn && (hasKode || /poin tp|tujuan pembelajaran/i.test(ph))) {
        return cur;
      }
      cur = cur.parentElement;
    }
    return null;
  }

  function cariJudulSubBabDariDOM(rowEl) {
    let cur = rowEl ? rowEl.parentElement : null;
    let depth = 0;
    while (cur && cur !== document.body && depth < 6) {
      const hasBukaSub = /buka sub bab/i.test(cur.textContent || "");
      const hasTambahPoin = /tambah poin tp/i.test(cur.textContent || "");
      if (hasBukaSub || (hasTambahPoin && depth >= 1)) {
        const semuaAnak = Array.from(cur.children);
        for (const anak of semuaAnak) {
          if (anak.contains(rowEl)) continue;
          const klon = anak.cloneNode(true);
          klon.querySelectorAll("button, a").forEach((b) => {
            if (/buka sub bab/i.test(b.textContent || "")) b.remove();
          });
          let teks = (klon.textContent || "").replace(/\s+/g, " ").trim();
          teks = teks.replace(/^\d+\s+/, "").trim();
          if (teks && teks.length >= 2 && !/tambah poin tp/i.test(teks)) {
            return teks;
          }
        }
      }
      cur = cur.parentElement;
      depth++;
    }
    return "";
  }

  function ambilLiveTPPerSubBabDariDOM() {
    const map = new Map();
    const semuaBtnPrompt = Array.from(document.querySelectorAll("[" + BTN_ATTR + "]"));
    semuaBtnPrompt.forEach((btn) => {
      const row = btn._tpRowEl || btn.parentElement;
      const inp = cariInputDalamBaris(row);
      if (!inp) return;
      const text = String(inp.value || "").trim();
      if (!text) return;
      const code = cariKodeDalamBaris(row);
      const subTitle = cariJudulSubBabDariDOM(row) || "__CURRENT__";
      const key = normText(subTitle);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push({ code, text, rowEl: row });
    });
    return map;
  }

  function bangunKonteksBab(rowEl, targetCodeFromDOM, targetTextFromDOM) {
    const pages = getPagesData();
    const cakupan = getCakupanData();
    const curSlug = new URL(window.location.href).searchParams.get("bab") || "";

    const curIdx = pages.findIndex((p) => p && String(p.slug || "").trim() === curSlug);
    const subTitleFromDOM = cariJudulSubBabDariDOM(rowEl);
    const liveDOMMap = ambilLiveTPPerSubBabDariDOM();

    let rootL0 = null;
    let babIdx = -1;

    if (curIdx !== -1) {
      const curPage = pages[curIdx];
      const curLvl = Number(curPage.level) || 0;

      for (let i = curIdx; i >= 0; i--) {
        if (pages[i] && (Number(pages[i].level) || 0) === 0) {
          rootL0 = pages[i];
          break;
        }
      }

      let l1Idx = -1;
      let l2Idx = -1;
      for (let i = curIdx; i >= 0; i--) {
        const p = pages[i];
        if (!p) continue;
        const lv = Number(p.level) || 0;
        if (lv === 2 && l2Idx === -1) l2Idx = i;
        if (lv === 1) {
          l1Idx = i;
          break;
        }
        if (lv === 0) break;
      }

      if (curLvl === 1) {
        babIdx = curIdx;
      } else if (
        l1Idx !== -1 &&
        !/\bbab\b/i.test(String(pages[l1Idx].title || "")) &&
        l2Idx !== -1 &&
        curLvl >= 3
      ) {
        babIdx = l2Idx;
      } else {
        babIdx = l1Idx !== -1 ? l1Idx : curIdx;
      }
    }

    const kelasTitle = rootL0 ? String(rootL0.title || "").trim() : "";
    const babPage = babIdx !== -1 ? pages[babIdx] : null;
    const babTitle = babPage ? String(babPage.title || "").trim() : "Bab Materi";
    const babLvl = babPage ? Number(babPage.level) || 1 : 1;
    const babNum = ambilNomorBab(babTitle, 1);

    const subBabs = [];
    if (babIdx !== -1) {
      for (let i = babIdx + 1; i < pages.length; i++) {
        const p = pages[i];
        if (!p) continue;
        const lv = Number(p.level) || 0;
        if (lv <= babLvl) break;
        subBabs.push(p);
      }
    }

    let targetSubTitle = subTitleFromDOM;
    if (!targetSubTitle && curIdx !== -1 && curIdx !== babIdx) {
      targetSubTitle = String(pages[curIdx].title || "").trim();
    }

    const daftarKelompok = [];
    let urutTP = 1;
    let targetKodeFinal = targetCodeFromDOM;

    if (subBabs.length > 0) {
      subBabs.forEach((sub) => {
        const sTitle = String(sub.title || "").trim();
        const sSlug = String(sub.slug || "").trim();
        const isCurrentPage = curSlug && sSlug === curSlug;

        let domItems = liveDOMMap.get(normText(sTitle));
        if (!domItems && isCurrentPage) {
          domItems = liveDOMMap.get("__current__");
        }

        let tpList = [];
        if (domItems && domItems.length > 0) {
          tpList = domItems.map((it) => {
            const code = it.code || `${babNum}.${urutTP}`;
            urutTP++;
            const isTarget = it.rowEl === rowEl;
            if (isTarget) targetKodeFinal = code;
            return { code, text: it.text, isTarget };
          });
        } else {
          const raw = ekstrakTPDariCakupan(sub, cakupan);
          tpList = raw.map((text) => {
            const code = `${babNum}.${urutTP++}`;
            return { code, text, isTarget: false };
          });
        }

        daftarKelompok.push({
          subTitle: sTitle,
          level: Number(sub.level) || 2,
          tps: tpList
        });
      });
    } else {
      const domItems = liveDOMMap.get("__current__") || [];
      let tpList = [];
      if (domItems.length > 0) {
        tpList = domItems.map((it) => {
          const code = it.code || `${babNum}.${urutTP}`;
          urutTP++;
          const isTarget = it.rowEl === rowEl;
          if (isTarget) targetKodeFinal = code;
          return { code, text: it.text, isTarget };
        });
      } else if (babPage) {
        tpList = ekstrakTPDariCakupan(babPage, cakupan).map((text) => ({
          code: `${babNum}.${urutTP++}`,
          text,
          isTarget: normText(text) === normText(targetTextFromDOM)
        }));
      }
      daftarKelompok.push({
        subTitle: babTitle,
        level: babLvl,
        tps: tpList
      });
    }

    const sudahTertandai = daftarKelompok.some((g) => g.tps.some((t) => t.isTarget));
    if (!sudahTertandai) {
      const normTarget = normText(targetTextFromDOM);
      for (const g of daftarKelompok) {
        const hit = g.tps.find(
          (t) =>
            (targetKodeFinal && t.code === targetKodeFinal) ||
            normText(t.text) === normTarget
        );
        if (hit) {
          hit.isTarget = true;
          targetKodeFinal = hit.code;
          if (!targetSubTitle) targetSubTitle = g.subTitle;
          break;
        }
      }
    }

    const { mapel, tingkat } = deteksiMapelDanJenjang(kelasTitle);

    return {
      mapel,
      tingkat,
      babTitle,
      targetSubTitle: targetSubTitle || babTitle,
      targetCode: targetKodeFinal || "-",
      targetText: targetTextFromDOM,
      daftarKelompok
    };
  }

  /* -------------------- Generator Prompt Terstruktur -------------------- */
  function susunPromptMateri(ctx) {
    const blokPetaTP = [];
    ctx.daftarKelompok.forEach((grp) => {
      if (ctx.daftarKelompok.length > 1) {
        const prefix = grp.level >= 3 ? "  • " : "- ";
        blokPetaTP.push(`${prefix}Sub Bab: ${grp.subTitle}`);
      }
      if (grp.tps.length === 0) {
        blokPetaTP.push("    (Belum ada TP)");
      } else {
        grp.tps.forEach((tp) => {
          const penanda = tp.isTarget ? "  <-- [FOKUS MATERI SAAT INI]" : "";
          blokPetaTP.push(`    [${tp.code}] ${tp.text}${penanda}`);
        });
      }
    });

    const daftarTPBab = blokPetaTP.join("\n");

    return [
      `Kamu adalah guru dan penulis bahan ajar ${ctx.mapel} (${ctx.tingkat}) yang ahli menyusun materi konseptual, menarik, akurat secara ilmiah, dan mudah dipahami siswa.`,
      ``,
      `Buatkan materi pembelajaran lengkap yang berfokus HANYA pada satu Tujuan Pembelajaran (TP) target di bawah ini.`,
      ``,
      `=== IDENTITAS & FOKUS MATERI ===`,
      `- Mata Pelajaran : ${ctx.mapel}`,
      `- Jenjang / Kelas: ${ctx.tingkat}`,
      `- Bab            : ${ctx.babTitle}`,
      `- Sub Bab        : ${ctx.targetSubTitle}`,
      `- TP FOKUS       : [${ctx.targetCode}] ${ctx.targetText}`,
      ``,
      `=== KONTEKS KESELURUHAN TP DALAM BAB INI ===`,
      `(Gunakan daftar berikut semata-mata sebagai peta cakupan keseluruhan bab agar kamu tahu konsep apa yang menjadi prasyarat dari TP sebelumnya dan konsep apa yang menjadi jatah TP berikutnya—JANGAN melebar atau membocorkan pembahasan mendalam yang menjadi fokus TP lain):`,
      daftarTPBab,
      ``,
      `=== STRUKTUR MATERI YANG WAJIB DIIKUTI (BERURUTAN) ===`,
      ``,
      `1. PERTANYAAN PEMANTIK`,
      `   - Buat 1–2 pertanyaan pemantik singkat, sederhana, dan dekat dengan pengalaman sehari-hari atau fenomena nyata, tetapi harus dijawab dengan berpikir kritis dan konsep ilmiah dari TP fokus ini.`,
      `   - Contoh gaya yang diinginkan (sekadar acuan gaya, buat yang relevan dengan TP fokus ini):`,
      `     • "Saat sedang makan sambil tertawa atau mengobrol seru, mengapa kita bisa tersedak hingga makanan terkadang keluar lewat hidung?"`,
      `     • "Mengapa kaki kita sering terasa kesemutan atau kebas setelah duduk bersila terlalu lama?"`,
      `   - PENTING: JANGAN jawab pertanyaan pemantik di bagian ini. Biarkan menggantung untuk memancing rasa ingin tahu siswa.`,
      ``,
      `2. KATA-KATA KUNCI`,
      `   - Perkenalkan 4–8 istilah/kata kunci terpenting yang akan dipakai dalam TP fokus ini beserta penjelasan singkat dan mudah dicerna sebagai bekal awal siswa.`,
      ``,
      `3. PENJELASAN MATERI INTI`,
      `   - Jelaskan materi inti TP [${ctx.targetCode}] secara runtut, mendalam namun tetap ramah dibaca siswa, akurat secara ilmiah, menggunakan analogi atau contoh nyata bila membantu, dan tetap fokus pada batas cakupan TP ini saja.`,
      `   - Gunakan subjudul, poin, atau tabel perbandingan jika memang memperjelas konsep.`,
      ``,
      `4. PERTANYAAN PENDEK & PEMBAHASAN (MENGAPA & BAGAIMANA)`,
      `   - Berikan 3–4 pertanyaan pendek bertipe "Mengapa..." dan "Bagaimana..." yang menguji pemahaman sebab-akibat dan mekanisme (bukan sekadar hafalan definisi).`,
      `   - Sertakan langsung **Pembahasan** yang ringkas, tajam, dan berbasis konsep ilmiah di bawah setiap pertanyaan.`,
      ``,
      `5. PEMBAHASAN PERTANYAAN PEMANTIK`,
      `   - Tutup materi dengan menjawab tuntas Pertanyaan Pemantik yang diajukan di Bagian 1 secara runtut, mengaitkannya langsung dengan kata-kata kunci dan konsep inti yang baru saja dipelajari.`,
      ``,
      `=== ATURAN PENULISAN ===`,
      `- Langsung mulai dari Judul Materi dan Bagian 1 tanpa kalimat pembuka/penutup basa-basi.`,
      `- Gunakan bahasa Indonesia yang baku namun luwes, komunikatif, dan siap langsung dipakai sebagai bacaan belajar siswa.`
    ].join("\n");
  }

  /* -------------------- Clipboard & Toast -------------------- */
  async function salinTeks(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {}
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0;";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  function tampilkanToast(pesan, isError) {
    let el = document.getElementById(TOAST_ID);
    if (!el) {
      el = document.createElement("div");
      el.id = TOAST_ID;
      el.style.cssText = [
        "position:fixed",
        "left:50%",
        "bottom:28px",
        "transform:translateX(-50%)",
        "z-index:2147483647",
        "padding:10px 16px",
        "border-radius:10px",
        "font-family:'Quicksand',system-ui,sans-serif",
        "font-size:13px",
        "font-weight:700",
        "color:#ffffff",
        "box-shadow:0 10px 28px rgba(0,0,0,0.28)",
        "transition:opacity 0.2s, transform 0.2s",
        "pointer-events:none",
        "max-width:92vw",
        "text-align:center"
      ].join(";");
      document.body.appendChild(el);
    }

    el.style.background = isError ? "#dc2626" : "#0f4c5c";
    el.textContent = pesan;
    el.style.opacity = "1";
    el.style.transform = "translateX(-50%) translateY(0)";

    clearTimeout(el._timer);
    el._timer = setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateX(-50%) translateY(8px)";
    }, 2800);
  }

  /* -------------------- Style Tombol Salin Prompt -------------------- */
  function pasangStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .btn-salin-prompt-tp {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        height: 28px;
        padding: 0 9px;
        border-radius: 7px;
        border: 1px solid #bae6fd;
        background: #f0f9ff;
        color: #0369a1;
        font-family: 'Quicksand', system-ui, sans-serif;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        flex-shrink: 0;
        transition: background 0.15s, border-color 0.15s, color 0.15s, transform 0.1s;
      }
      .btn-salin-prompt-tp:hover {
        background: #0284c7;
        border-color: #0284c7;
        color: #ffffff;
      }
      .btn-salin-prompt-tp:active {
        transform: scale(0.96);
      }
      .btn-salin-prompt-tp.copied {
        background: #10b981;
        border-color: #10b981;
        color: #ffffff;
      }
      .btn-salin-prompt-tp svg {
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);
  }

  /* -------------------- Sisipkan Tombol di Sebelah Tombol Tambah Soal Tiap TP -------------------- */
  function cariTombolAksiDalamBaris(rowEl) {
    const semuaBtn = Array.from(rowEl.querySelectorAll("button")).filter(
      (b) => !b.hasAttribute(BTN_ATTR)
    );
    if (semuaBtn.length === 0) return null;

    const idxHapus = semuaBtn.findIndex((b) => {
      const t = (b.textContent || "").trim();
      const info = (
        (b.getAttribute("title") || "") +
        " " +
        (b.getAttribute("aria-label") || "") +
        " " +
        (b.getAttribute("onclick") || "")
      ).toLowerCase();
      return /^[×✕x]$/.test(t) || /hapus|delete|remove/.test(info);
    });

    // Tombol tambah soal berada tepat di sebelah kiri tombol hapus (×)
    if (idxHapus > 0) return semuaBtn[idxHapus - 1];

    const btnSoal = semuaBtn.find((b) => {
      const info = (
        (b.getAttribute("title") || "") +
        " " +
        (b.getAttribute("aria-label") || "") +
        " " +
        (b.getAttribute("onclick") || "") +
        " " +
        (b.textContent || "")
      ).toLowerCase();
      return /soal|kuis|quiz|latihan|bank/.test(info);
    });
    if (btnSoal) return btnSoal;

    if (idxHapus === 0) return semuaBtn[0];
    return semuaBtn[semuaBtn.length - 1];
  }

  function buatTombolPrompt(rowEl) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-salin-prompt-tp";
    btn.setAttribute(BTN_ATTR, "1");
    btn.title = "Salin Prompt Materi AI untuk TP ini (dengan konteks 1 Bab penuh)";
    btn._tpRowEl = rowEl;

    const iconDefault =
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>' +
      '<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>' +
      "</svg><span>Salin Prompt</span>";

    btn.innerHTML = iconDefault;

    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();

      const inp = cariInputDalamBaris(rowEl);
      const tpText = inp ? String(inp.value || "").trim() : "";
      if (!tpText) {
        tampilkanToast("⚠️ Isi dulu teks Tujuan Pembelajaran (TP) pada baris ini.", true);
        if (inp) inp.focus();
        return;
      }

      const tpCode = cariKodeDalamBaris(rowEl);
      const ctx = bangunKonteksBab(rowEl, tpCode, tpText);
      const promptFinal = susunPromptMateri(ctx);
      const ok = await salinTeks(promptFinal);

      if (ok) {
        btn.classList.add("copied");
        btn.innerHTML = "<span>✓ Tersalin</span>";
        setTimeout(() => {
          btn.classList.remove("copied");
          btn.innerHTML = iconDefault;
        }, 1600);

        const totalTPBab = ctx.daftarKelompok.reduce((a, g) => a + g.tps.length, 0);
        tampilkanToast(
          `✅ Prompt materi TP ${ctx.targetCode} disalin (konteks ${totalTPBab} TP dalam ${ctx.babTitle})`,
          false
        );
      } else {
        tampilkanToast("⚠️ Gagal menyalin otomatis. Cek izin clipboard browser.", true);
      }
    });

    return btn;
  }

  function pindaiBarisTP() {
    pasangStyle();

    const semuaInput = Array.from(
      document.querySelectorAll('input[type="text"], input:not([type]), textarea')
    );

    semuaInput.forEach((inp) => {
      if (inp.closest("#dtp-page-shell")) return;

      const row = temukanBarisTP(inp);
      if (!row || row.querySelector("[" + BTN_ATTR + "]")) return;

      const refBtn = cariTombolAksiDalamBaris(row);
      if (!refBtn) return;

      const btnPrompt = buatTombolPrompt(row);
      const h = refBtn.offsetHeight;
      if (h >= 22 && h <= 40) {
        btnPrompt.style.height = h + "px";
      }

      // Pasang tepat di sebelah kiri tombol tambah soal
      refBtn.insertAdjacentElement("beforebegin", btnPrompt);
    });
  }

  /* -------------------- Inisialisasi & Observer -------------------- */
  let rafId = null;
  function jadwalkanPindai() {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      pindaiBarisTP();
    });
  }

  function init() {
    pindaiBarisTP();
    const obs = new MutationObserver(jadwalkanPindai);
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();