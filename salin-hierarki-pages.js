/* ==========================================================================
   salin-hierarki-pages.js — Tombol "Salin Hierarki" di Menu Titik 3 (⋮) Pages
   Menyalin struktur pohon (├── / └──) halaman & seluruh sub-halaman di dalamnya
   ========================================================================== */
(function () {
  "use strict";

  const COPY_BTN_ATTR = "data-salin-hierarki-btn";
  const TOAST_ID = "toast-salin-hierarki-pages";

  let lastTriggerInfo = null;

  /* -------------------- Ambil Data pagesData Live -------------------- */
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

  function getPagesData() {
    if (Array.isArray(window.pagesData) && window.pagesData.length > 0) {
      return window.pagesData;
    }
    try {
      const raw = localStorage.getItem("offline_pages_" + getGuruAktif());
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  /* -------------------- Format Pohon Hierarki (├── / └──) -------------------- */
  function buatTeksHierarki(pages, startIdx) {
    const root = pages[startIdx];
    if (!root) return { text: "", count: 0, rootTitle: "" };

    const rootLvl = Number(root.level) || 0;
    const bersih = (s) => String(s || "").replace(/\s+/g, " ").trim();

    const rootNode = {
      title: bersih(root.title),
      level: rootLvl,
      children: []
    };

    const stack = [rootNode];
    let count = 1;

    for (let i = startIdx + 1; i < pages.length; i++) {
      const p = pages[i];
      if (!p) continue;
      const lvl = Number(p.level) || 0;
      if (lvl <= rootLvl) break;

      const node = {
        title: bersih(p.title),
        level: lvl,
        children: []
      };

      while (stack.length > 1 && stack[stack.length - 1].level >= lvl) {
        stack.pop();
      }
      stack[stack.length - 1].children.push(node);
      stack.push(node);
      count++;
    }

    const lines = [rootNode.title];
    function render(children, prefix) {
      for (let i = 0; i < children.length; i++) {
        const child = children[i];
        const isLast = i === children.length - 1;
        const connector = isLast ? "└── " : "├── ";
        lines.push(prefix + connector + child.title);
        const nextPrefix = prefix + (isLast ? "    " : "│   ");
        if (child.children.length > 0) {
          render(child.children, nextPrefix);
        }
      }
    }

    render(rootNode.children, "");
    return { text: lines.join("\n"), count, rootTitle: rootNode.title };
  }

  function hitungSubTurunan(pages, idx) {
    const root = pages[idx];
    if (!root) return 0;
    const rootLvl = Number(root.level) || 0;
    let total = 0;
    for (let i = idx + 1; i < pages.length; i++) {
      if (!pages[i]) continue;
      if ((Number(pages[i].level) || 0) <= rootLvl) break;
      total++;
    }
    return total;
  }

  /* -------------------- Clipboard & Toast Notifikasi -------------------- */
  async function salinKeClipboard(text) {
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
        "max-width:90vw",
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
    }, 2600);
  }

  /* -------------------- Deteksi Baris & Indeks Halaman di pagesData -------------------- */
  function ekstrakInfoDariAtribut(container, pages) {
    if (!container) return null;
    const nodes = [
      container,
      ...Array.from(
        container.querySelectorAll("[data-slug],[data-index],[data-idx],[data-page-index],[onclick]")
      )
    ];

    // 1. Cek slug persis pada data-* atau onclick
    for (const el of nodes) {
      const slugAttr = el.getAttribute("data-slug") || el.getAttribute("data-page-slug");
      if (slugAttr) {
        const idx = pages.findIndex((p) => p && String(p.slug || "").trim() === slugAttr.trim());
        if (idx !== -1) return idx;
      }
      const oc = el.getAttribute("onclick") || "";
      if (oc) {
        const strMatches = oc.match(/['"]([^'"]{2,180})['"]/g);
        if (strMatches) {
          for (const rawM of strMatches) {
            const val = rawM.slice(1, -1).trim();
            const idx = pages.findIndex((p) => p && String(p.slug || "").trim() === val);
            if (idx !== -1) return idx;
          }
        }
      }
    }

    // 2. Cek indeks numerik pada data-* atau onclick
    for (const el of nodes) {
      const numAttr =
        el.getAttribute("data-index") ??
        el.getAttribute("data-idx") ??
        el.getAttribute("data-page-index");
      if (numAttr !== null && /^\d+$/.test(numAttr.trim())) {
        const idx = parseInt(numAttr.trim(), 10);
        if (idx >= 0 && idx < pages.length) return idx;
      }
      const oc = el.getAttribute("onclick") || "";
      if (oc) {
        const m = oc.match(/\(\s*(?:event\s*,\s*)?(\d+)\s*(?:,|\))/);
        if (m) {
          const idx = parseInt(m[1], 10);
          if (idx >= 0 && idx < pages.length) return idx;
        }
      }
    }

    return null;
  }

  function cariBarisDariElemen(startEl) {
    let cur = startEl;
    let steps = 0;
    while (cur && cur !== document.body && steps < 10) {
      const txt = cur.textContent || "";
      const hasSubBtn = /\+sub/i.test(txt);
      const hasLvInfo = /\blv\.\s*\d+/i.test(txt);
      if ((hasSubBtn || hasLvInfo) && cur.offsetHeight > 28 && cur.offsetHeight < 180) {
        return cur;
      }
      cur = cur.parentElement;
      steps++;
    }
    return null;
  }

  function ekstrakMetaBaris(rowEl) {
    if (!rowEl) return null;
    const rawText = rowEl.innerText || rowEl.textContent || "";
    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.replace(/\s+/g, " ").trim())
      .filter(Boolean);

    const title =
      lines.find(
        (l) =>
          !/^(?:go|go\s*✓|\+sub|sembunyikan|tampilkan|hapus halaman|salin|salin hierarki|⋮|\.\.\.)$/i.test(l) &&
          !/^(?:main|sub)\s*\(lv\.\d+\)/i.test(l)
      ) || "";

    const lvMatch = rawText.match(/\blv\.\s*(\d+)/i);
    const level = lvMatch ? Math.max(0, parseInt(lvMatch[1], 10) - 1) : null;

    const subMatch = rawText.match(/(\d+)\s+sub\b/i);
    const subCount = subMatch ? parseInt(subMatch[1], 10) : null;

    let prevRowTitle = "";
    const prevEl = rowEl.previousElementSibling;
    if (prevEl) {
      const prevLines = (prevEl.innerText || prevEl.textContent || "")
        .split(/\r?\n/)
        .map((l) => l.replace(/\s+/g, " ").trim())
        .filter(Boolean);
      prevRowTitle = prevLines[0] || "";
    }

    return { rowEl, title, level, subCount, prevRowTitle };
  }

  function cocokkanMetaKeIndex(meta, pages) {
    if (!meta || !meta.title) return -1;
    const norm = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const targetTitle = norm(meta.title);

    let kandidat = [];
    pages.forEach((p, idx) => {
      if (!p) return;
      if (norm(p.title) !== targetTitle) return;
      if (meta.level !== null && (Number(p.level) || 0) !== meta.level) return;
      kandidat.push(idx);
    });

    if (kandidat.length === 0) {
      pages.forEach((p, idx) => {
        if (p && norm(p.title) === targetTitle) kandidat.push(idx);
      });
    }

    if (kandidat.length <= 1) return kandidat[0] ?? -1;

    // Disambiguasi 1: jumlah sub turunan (mis. "352 sub tertutup")
    if (meta.subCount !== null) {
      const hitSub = kandidat.filter((idx) => hitungSubTurunan(pages, idx) === meta.subCount);
      if (hitSub.length === 1) return hitSub[0];
      if (hitSub.length > 1) kandidat = hitSub;
    }

    // Disambiguasi 2: judul halaman sebelum baris ini
    if (meta.prevRowTitle) {
      const prevNorm = norm(meta.prevRowTitle);
      const hitPrev = kandidat.find((idx) => {
        for (let j = idx - 1; j >= Math.max(0, idx - 8); j--) {
          if (pages[j] && norm(pages[j].title) === prevNorm) return true;
        }
        return false;
      });
      if (hitPrev !== undefined) return hitPrev;
    }

    return kandidat[0];
  }

  function cariIndexTarget(menuEl) {
    const pages = getPagesData();
    if (!pages.length) return -1;

    // 1. Cek langsung dari atribut/onclick tombol di dalam dropdown menu
    const fromMenu = ekstrakInfoDariAtribut(menuEl, pages);
    if (fromMenu !== null) return fromMenu;

    // 2. Cek dari baris induk jika dropdown berada di dalam baris halaman
    const parentRow = cariBarisDariElemen(menuEl.parentElement);
    if (parentRow) {
      const fromRowAttr = ekstrakInfoDariAtribut(parentRow, pages);
      if (fromRowAttr !== null) return fromRowAttr;
      const idxMeta = cocokkanMetaKeIndex(ekstrakMetaBaris(parentRow), pages);
      if (idxMeta !== -1) return idxMeta;
    }

    // 3. Cek dari tombol titik 3 (⋮) yang baru saja diklik
    if (lastTriggerInfo && Date.now() - lastTriggerInfo.ts < 15000) {
      if (
        lastTriggerInfo.directIdx !== null &&
        lastTriggerInfo.directIdx >= 0 &&
        lastTriggerInfo.directIdx < pages.length
      ) {
        return lastTriggerInfo.directIdx;
      }
      const idxLast = cocokkanMetaKeIndex(lastTriggerInfo.meta, pages);
      if (idxLast !== -1) return idxLast;
    }

    return -1;
  }

  /* -------------------- Tangkap Klik pada Tombol Titik 3 (⋮) -------------------- */
  function catatKlikTrigger(e) {
    const target = e.target;
    if (!target || target.closest("[" + COPY_BTN_ATTR + "]")) return;

    const btn = target.closest("button, [role='button'], [onclick]");
    if (!btn) return;

    const row = cariBarisDariElemen(btn);
    if (!row) return;

    const txt = (btn.textContent || "").replace(/\s+/g, " ").trim();
    const isTigaTitik =
      /^[⋮⋯…]$|^\.{3}$/.test(txt) ||
      (txt === "" && btn.querySelector("svg, i, span") && btn.offsetWidth <= 42) ||
      /menu|more|opsi|aksi|titik/i.test(
        (btn.getAttribute("title") || "") +
          " " +
          (btn.getAttribute("aria-label") || "") +
          " " +
          (btn.getAttribute("onclick") || "")
      );

    if (!isTigaTitik) return;

    const pages = getPagesData();
    lastTriggerInfo = {
      ts: Date.now(),
      directIdx: ekstrakInfoDariAtribut(btn, pages) ?? ekstrakInfoDariAtribut(row, pages),
      meta: ekstrakMetaBaris(row)
    };
  }

  /* -------------------- Sisipkan Tombol "Salin Hierarki" di Dropdown Titik 3 -------------------- */
  function tutupDropdownSecaraAlami(menuEl) {
    setTimeout(() => {
      try {
        document.body.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      } catch (e) {}
      if (menuEl && menuEl.isConnected) {
        ["open", "show", "active"].forEach((cls) => menuEl.classList.remove(cls));
      }
    }, 0);
  }

  function cariItemMenuHapusDanSembunyi(root) {
    const items = Array.from(root.querySelectorAll("button, a, div[onclick], li"));
    let btnHapus = null;
    let btnSembunyi = null;

    for (const el of items) {
      if (el.hasAttribute(COPY_BTN_ATTR) || el.children.length > 3) continue;
      const t = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (!btnHapus && t.length <= 24 && /hapus halaman/i.test(t)) {
        btnHapus = el;
      } else if (
        !btnSembunyi &&
        t.length <= 24 &&
        /^(?:sembunyikan|tampilkan)/i.test(t.replace(/^[^\w]+/, ""))
      ) {
        btnSembunyi = el;
      }
    }
    return { btnHapus, btnSembunyi };
  }

  function sisipkanTombolSalinPadaMenu(menuEl, refBtn) {
    if (!menuEl || menuEl.querySelector("[" + COPY_BTN_ATTR + "]")) return;

    const klon = refBtn.cloneNode(true);
    klon.setAttribute(COPY_BTN_ATTR, "1");
    klon.removeAttribute("id");
    klon.removeAttribute("onclick");
    klon.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
    klon.querySelectorAll("[onclick]").forEach((n) => n.removeAttribute("onclick"));

    const warnaAsli = window.getComputedStyle(refBtn).color;
    klon.style.color =
      warnaAsli && !/239,\s*68,\s*68|220,\s*38,\s*38|red/i.test(warnaAsli)
        ? warnaAsli
        : "#0f4c5c";
    klon.innerHTML =
      '<span style="display:inline-flex;align-items:center;gap:8px;pointer-events:none;">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>' +
      '<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>' +
      "</svg>" +
      "<span>Salin Hierarki</span>" +
      "</span>";

    klon.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();

      const pages = getPagesData();
      const idx = cariIndexTarget(menuEl);
      if (idx === -1) {
        tampilkanToast("⚠️ Gagal mendeteksi halaman ini. Coba klik tombol ⋮ sekali lagi.", true);
        return;
      }

      const { text, count, rootTitle } = buatTeksHierarki(pages, idx);
      const ok = await salinKeClipboard(text);
      tutupDropdownSecaraAlami(menuEl);

      if (ok) {
        const ringkas = rootTitle.length > 38 ? rootTitle.slice(0, 38) + "…" : rootTitle;
        tampilkanToast(`✅ Hierarki "${ringkas}" disalin (${count} halaman)`, false);
      } else {
        tampilkanToast("⚠️ Browser memblokir salin otomatis. Cek izin clipboard.", true);
      }
    });

    // Sisipkan paling atas (tepat di atas "Sembunyikan")
    refBtn.insertAdjacentElement("beforebegin", klon);
  }

  function pindaiMenuTitikTiga() {
    const semuaHapus = Array.from(
      document.querySelectorAll("button, a, div[onclick], li")
    ).filter((el) => {
      if (el.hasAttribute(COPY_BTN_ATTR) || el.children.length > 3) return false;
      const t = (el.textContent || "").replace(/\s+/g, " ").trim();
      return t.length <= 24 && /hapus halaman/i.test(t);
    });

    semuaHapus.forEach((btnHapus) => {
      const menuEl = btnHapus.parentElement;
      if (!menuEl || menuEl.querySelector("[" + COPY_BTN_ATTR + "]")) return;
      if (menuEl.children.length > 8) return;

      const { btnSembunyi } = cariItemMenuHapusDanSembunyi(menuEl);
      const refBtn = btnSembunyi || btnHapus;
      sisipkanTombolSalinPadaMenu(menuEl, refBtn);
    });
  }

  /* -------------------- Inisialisasi -------------------- */
  let rafId = null;
  function jadwalkanPindai() {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      pindaiMenuTitikTiga();
    });
  }

  function init() {
    document.addEventListener("pointerdown", catatKlikTrigger, true);
    document.addEventListener("click", catatKlikTrigger, true);

    pindaiMenuTitikTiga();
    const obs = new MutationObserver(jadwalkanPindai);
    obs.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "class"]
    });
  }

  window.salinHierarkiHalamanBySlug = async function (slug) {
    const pages = getPagesData();
    const idx = pages.findIndex(
      (p) => p && String(p.slug || "").trim() === String(slug || "").trim()
    );
    if (idx === -1) return false;
    const { text, count, rootTitle } = buatTeksHierarki(pages, idx);
    const ok = await salinKeClipboard(text);
    if (ok) tampilkanToast(`✅ Hierarki "${rootTitle}" disalin (${count} halaman)`, false);
    return ok ? text : false;
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();