/* ==========================================================================
   tp-block-header.js
   1. Menonaktifkan pop-up "TP X.X Selesai! (Baca tuntas)"
   2. Menggabungkan Judul Materi (kiri) & TP (kanan) dalam 1 baris header
      content block — tampil untuk Admin (dropdown pilih TP) & Siswa (badge TP)
   ========================================================================== */
(function () {
  "use strict";

  const STYLE_ID = "css-tp-block-header-v1";
  const SLOT_CLASS = "tpbh-right-slot";
  const HIDDEN_ORIG_CLS = "tpbh-hidden-orig-select";

  /* -------------------- CSS -------------------- */
  function pasangCSS() {
    let old = document.getElementById(STYLE_ID);
    if (old) old.remove();

    const st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = `
      /* 1. Matikan total pop-up hijau "Baca tuntas" */
      #pb-toast-el {
        display: none !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }

      /* 2. Sembunyikan dropdown TP asli di bar atas agar tidak dobel */
      .${HIDDEN_ORIG_CLS} {
        display: none !important;
      }

      /* 3. Baris 1 Bar: Kiri Judul Materi, Kanan TP (Admin & Siswa) */
      #blocks-container .block-collapse-bar {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 10px !important;
        flex-wrap: nowrap !important;
      }
      #blocks-container .block-collapse-bar > button:first-child {
        flex-shrink: 0 !important;
      }
      #blocks-container .block-collapse-bar > div:first-of-type {
        flex: 1 1 38% !important;
        min-width: 90px !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }

      .${SLOT_CLASS} {
        display: inline-flex;
        align-items: center;
        justify-content: flex-end;
        flex: 0 1 56%;
        min-width: 0;
        max-width: 58%;
        margin-left: auto;
      }

      /* Dropdown TP khusus Mode Admin di sebelah kanan Judul Materi */
      .tpbh-admin-select {
        width: 100%;
        max-width: 440px;
        min-width: 150px;
        height: 29px;
        padding: 0 26px 0 10px;
        border-radius: 999px;
        border: 1.5px solid #38bdf8;
        background-color: #e0f2fe;
        color: #0369a1;
        font-family: 'Poppins', 'Quicksand', sans-serif;
        font-size: 11.5px;
        font-weight: 700;
        outline: none;
        cursor: pointer;
        text-overflow: ellipsis;
        overflow: hidden;
        white-space: nowrap;
        box-sizing: border-box;
      }
      .tpbh-admin-select:focus {
        border-color: #0284c7;
        background-color: #ffffff;
        box-shadow: 0 0 0 2px rgba(2, 132, 199, 0.2);
      }

      /* Lencana TP khusus Mode Siswa di sebelah kanan Judul Materi */
      .tpbh-student-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        max-width: 100%;
        padding: 3px 10px 3px 4px;
        border-radius: 999px;
        background: #e0f2fe;
        border: 1px solid #7dd3fc;
        color: #0c4a6e;
        font-family: 'Poppins', 'Quicksand', sans-serif;
        font-size: 11.5px;
        font-weight: 700;
        line-height: 1.3;
        cursor: pointer;
        box-sizing: border-box;
        transition: background 0.15s ease;
      }
      .tpbh-student-pill:hover {
        background: #bae6fd;
      }
      .tpbh-code {
        flex-shrink: 0;
        background: #0284c7;
        color: #ffffff;
        padding: 1px 7px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
      }
      .tpbh-text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-width: 0;
      }
      .tpbh-student-pill.is-expanded {
        border-radius: 10px;
        align-items: flex-start;
        padding: 4px 9px 4px 5px;
      }
      .tpbh-student-pill.is-expanded .tpbh-text {
        white-space: normal;
        overflow: visible;
      }

      /* Cegah tombol .block-controls (Setting/Delete) menutupi dropdown TP saat hover */
      .a4-paper-wrapper.dynamic-block-shell[data-width="XL"] > .block-controls,
      .pdf-landscape-block > .block-controls {
        top: 48px !important;
        right: 10px !important;
      }
      @media (max-width: 1100px) {
        .a4-paper-wrapper.dynamic-block-shell > .block-controls {
          top: 48px !important;
          right: 10px !important;
        }
      }

      /* Dark Mode */
      body.dark-mode-active .tpbh-admin-select {
        background-color: #0c4a6e !important;
        border-color: #38bdf8 !important;
        color: #e0f2fe !important;
      }
      body.dark-mode-active .tpbh-student-pill {
        background: #0c4a6e !important;
        border-color: #38bdf8 !important;
        color: #e0f2fe !important;
      }

      /* Responsif Layar HP: tetap 1 baris hemat tempat */
      @media (max-width: 768px) {
        #blocks-container .block-collapse-bar {
          gap: 6px !important;
        }
        #blocks-container .block-collapse-bar > div:first-of-type {
          flex: 1 1 42% !important;
          min-width: 70px !important;
        }
        .${SLOT_CLASS} {
          flex: 0 1 52%;
          max-width: 54%;
        }
        .tpbh-admin-select {
          min-width: 100px;
          height: 25px;
          padding: 0 18px 0 7px;
          font-size: 10.5px !important;
        }
        .tpbh-student-pill {
          padding: 2px 7px 2px 3px;
          font-size: 10px !important;
          gap: 4px;
        }
        .tpbh-code {
          padding: 1px 5px;
          font-size: 9.5px !important;
        }
      }
    `;
    document.head.appendChild(st);
  }

  /* -------------------- Helper Data TP -------------------- */
  function isAdminEditMode() {
    const isAdmin =
      typeof window.isAdminSession === "function"
        ? window.isAdminSession()
        : sessionStorage.getItem("statusLogin") === "admin";
    if (!isAdmin) return false;
    if (sessionStorage.getItem("previewMode") === "true") return false;
    return (
      document.body.classList.contains("mode-edit-aktif") ||
      document.documentElement.classList.contains("force-edit-mode")
    );
  }

  function ambilDaftarTPHalaman() {
    if (typeof window.ckAmbilDaftarTPHalamanAktif === "function") {
      const list = window.ckAmbilDaftarTPHalamanAktif();
      if (Array.isArray(list) && list.length > 0) return list;
    }
    return [];
  }

  function cariSelectTPAsli(wrapper) {
    const selects = Array.from(wrapper.querySelectorAll("select"));
    for (const sel of selects) {
      if (sel.classList.contains("tpbh-admin-select")) continue;
      if (sel.closest(".content-block, .quiz-container, .block-collapsible-area")) continue;
      return sel;
    }
    return null;
  }

  function cariKodeTPBlok(wrapper, idx, origSelect) {
    if (origSelect && origSelect.value) return String(origSelect.value).trim();
    const attrKode = (wrapper.getAttribute("data-tp-kode") || "").trim();
    if (attrKode) return attrKode;
    const bData = Array.isArray(window.contentBlocksData) ? window.contentBlocksData[idx] : null;
    if (bData && bData.tpKode) return String(bData.tpKode).trim();
    return "";
  }

  function cariTeksTP(kode, tpList, origSelect) {
    if (!kode) return "";
    const hit = tpList.find((it) => String(it.kode || "").trim() === kode);
    if (hit && hit.teks) return String(hit.teks).trim();
    if (origSelect) {
      const opt = Array.from(origSelect.options).find((o) => String(o.value).trim() === kode);
      if (opt) {
        return String(opt.textContent || "")
          .replace(new RegExp("^" + kode.replace(".", "\\.") + "\\s*[—–\\-:]?\\s*"), "")
          .trim();
      }
    }
    return "";
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* -------------------- Sinkronisasi Tiap Content Block -------------------- */
  function sinkronSemuaBlok() {
    const wrappers = Array.from(
      document.querySelectorAll("#blocks-container > .block-wrapper")
    );
    if (wrappers.length === 0) return;

    const isEdit = isAdminEditMode();
    const tpList = ambilDaftarTPHalaman();

    wrappers.forEach((wrapper) => {
      const idx = parseInt(wrapper.getAttribute("data-index"), 10);
      if (isNaN(idx)) return;

      const collapseBar = wrapper.querySelector(".block-collapse-bar");
      if (!collapseBar) return;

      const origSelect = cariSelectTPAsli(wrapper);
      if (origSelect) {
        origSelect.classList.add(HIDDEN_ORIG_CLS);
        if (origSelect.parentElement) {
          origSelect.parentElement.style.justifyContent = "flex-end";
        }
      }

      const curKode = cariKodeTPBlok(wrapper, idx, origSelect);
      const curTeks = cariTeksTP(curKode, tpList, origSelect);

      let slot = collapseBar.querySelector("." + SLOT_CLASS);
      if (!slot) {
        slot = document.createElement("div");
        slot.className = SLOT_CLASS;
        const titleDiv = collapseBar.querySelector(":scope > div:first-of-type");
        if (titleDiv && titleDiv.nextSibling) {
          collapseBar.insertBefore(slot, titleDiv.nextSibling);
        } else {
          collapseBar.appendChild(slot);
        }
      }

      if (isEdit) {
        const opsiArr = [];
        if (origSelect && origSelect.options.length > 0) {
          Array.from(origSelect.options).forEach((o) => {
            opsiArr.push({ value: o.value, label: o.textContent });
          });
        } else {
          opsiArr.push({ value: "", label: "🎯 Pilih TP..." });
          tpList.forEach((it) => {
            opsiArr.push({ value: it.kode, label: it.kode + " — " + it.teks });
          });
        }

        if (opsiArr.length <= 1 && !curKode) {
          slot.style.display = "none";
          return;
        }

        const sig =
          "E|" +
          curKode +
          "|" +
          opsiArr.map((o) => o.value + ":" + o.label).join(";");

        if (slot.getAttribute("data-sig") !== sig) {
          slot.setAttribute("data-sig", sig);
          slot.style.display = "inline-flex";

          const sel = document.createElement("select");
          sel.className = "tpbh-admin-select";
          sel.title = curKode ? curKode + (curTeks ? " — " + curTeks : "") : "Pilih TP untuk blok ini";

          opsiArr.forEach((o) => {
            const opt = document.createElement("option");
            opt.value = o.value;
            opt.textContent = o.label;
            if (o.value === curKode) opt.selected = true;
            sel.appendChild(opt);
          });

          sel.addEventListener("click", (e) => e.stopPropagation());
          sel.addEventListener("mousedown", (e) => e.stopPropagation());
          sel.addEventListener("change", (e) => {
            e.stopPropagation();
            const valBaru = sel.value;
            if (origSelect) {
              origSelect.value = valBaru;
              origSelect.dispatchEvent(new Event("change", { bubbles: true }));
            } else {
              wrapper.setAttribute("data-tp-kode", valBaru);
              if (window.contentBlocksData && window.contentBlocksData[idx]) {
                window.contentBlocksData[idx].tpKode = valBaru;
              }
              if (typeof window.simpanKeDB === "function") window.simpanKeDB();
            }
            const tBaru = cariTeksTP(valBaru, ambilDaftarTPHalaman(), origSelect);
            sel.title = valBaru ? valBaru + (tBaru ? " — " + tBaru : "") : "Pilih TP untuk blok ini";
          });

          slot.innerHTML = "";
          slot.appendChild(sel);
        }
      } else {
        if (!curKode) {
          slot.style.display = "none";
          slot.innerHTML = "";
          slot.setAttribute("data-sig", "S|EMPTY");
          return;
        }

        const sig = "S|" + curKode + "|" + curTeks;
        if (slot.getAttribute("data-sig") !== sig) {
          slot.setAttribute("data-sig", sig);
          slot.style.display = "inline-flex";

          const fullTitle = curTeks ? curKode + " — " + curTeks : "TP " + curKode;
          slot.innerHTML =
            '<span class="tpbh-student-pill" title="' + escHtml(fullTitle) + '">' +
              '<span class="tpbh-code">' + escHtml(curKode) + '</span>' +
              (curTeks ? '<span class="tpbh-text">' + escHtml(curTeks) + '</span>' : '') +
            '</span>';

          const pill = slot.querySelector(".tpbh-student-pill");
          if (pill) {
            pill.addEventListener("click", (e) => {
              e.preventDefault();
              e.stopPropagation();
              pill.classList.toggle("is-expanded");
            });
          }
        }
      }
    });
  }

  /* -------------------- Inisialisasi & Observer Terarah -------------------- */
  let rafId = null;
  function jadwalkanSinkron() {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      sinkronSemuaBlok();
    });
  }

  function init() {
    pasangCSS();
    setTimeout(pasangCSS, 300);

    // 1. Pantau HANYA #blocks-container & abaikan ketikan di dalam isi materi/kuis
    const blocksEl = document.getElementById("blocks-container");
    if (blocksEl) {
      const blocksObs = new MutationObserver((mutations) => {
        for (const m of mutations) {
          const tgt = m.target && m.target.nodeType === 1 ? m.target : m.target && m.target.parentElement;
          if (!tgt) continue;
          if (tgt.closest(".content-block, .quiz-container, .block-collapsible-area, ." + SLOT_CLASS)) {
            continue;
          }
          jadwalkanSinkron();
          break;
        }
      });
      blocksObs.observe(blocksEl, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["data-tp-kode"]
      });
    }

    // 2. Pantau HANYA perubahan mode Edit / Preview pada body & html (TANPA subtree)
    const modeObs = new MutationObserver(jadwalkanSinkron);
    modeObs.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    modeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    window.addEventListener("mrd:blocks-updated", jadwalkanSinkron);
    window.addEventListener("popstate", jadwalkanSinkron);
    jadwalkanSinkron();
    setTimeout(sinkronSemuaBlok, 450);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();