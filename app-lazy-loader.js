/* ==========================================================================
   app-lazy-loader.js — Tahap 1 Optimasi Web/PWA Mardikawan Room Edu
   1. Memisahkan 53 skrip menjadi: Inti (langsung), Admin (khusus guru),
      My World (on-demand), Latihan/Ujian CBT (on-demand), Flashcards, & Printer.
   2. Memangkas muat awal Google Fonts (11 keluarga -> 3 inti, 8 sisanya lazy).
   3. Menunda muat personal-growth.css hingga My World dibuka.
   4. Menjamin semua listener DOMContentLoaded/load di skrip lazy tetap berjalan.
   ========================================================================== */
(function () {
  "use strict";

  /* -------------------- 1. KONFIGURASI BUNDLE -------------------- */
  const EXTRA_FONTS_URL =
    "https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600&family=Lora:ital,wght@0,400;0,700;1,400&family=Merriweather:wght@400;700&family=Montserrat:wght@400;600;700&family=Open+Sans:wght@400;600&family=Oswald:wght@400;500&family=Playfair+Display:wght@400;700&family=Roboto:wght@400;500&display=swap";

  const BUNDLES = {
    admin: {
      label: "Ruang Kerja Admin",
      fonts: true,
      css: ["./admin-workspace.css"],
      scripts: [
        "./workspace-shell.js",
        "./administrasi-guru.js",
        "./bank-soal-manajer.js",
        "./ekstrakurikuler.js",
        "./printer-soal-universal.js",
        "modul-ajar-engine.js",
        "modul-ajar-export.js",
        "./workspace-dashboard.js",
        "./guru-notifikasi.js",
        "salin-hierarki-pages.js",
        "salin-prompt-tp.js"
      ]
    },
    cbt: {
      label: "Ruang Latihan & Ujian",
      fonts: false,
      css: [],
      scripts: [
        "./minigames-latihan.js",
        "./ruang-latihan.js",
        "./ujian-rekap-cbt.js",
        "./rekap-koreksi-ljk.js",
        "./cbt-focus-mode.js",
        "./mode-fokus-ujian.js"
      ]
    },
    flashcards: {
      label: "Flashcards",
      fonts: false,
      css: ["./flashcards.css"],
      scripts: ["./flashcards.js"]
    },
    printer: {
      label: "Mesin Cetak PDF & Word",
      fonts: false,
      css: [],
      scripts: ["./printer-soal-universal.js"]
    },
    mydata: {
      label: "My Data",
      fonts: false,
      css: ["./personal-growth.css"],
      scripts: [
        "./personal-growth-foods.js",
        "./personal-growth-core.js",
        "./my-bank-core.js",
        "./my-bank-ui.js",
        "./my-side-hustle-core.js",
        "./my-side-hustle-ui.js",
        "./personal-growth-ui.js"
      ]
    },
    myworld: {
      label: "My World",
      fonts: true,
      css: ["./my-world.css"],
      scripts: [
        "./my-pet-engine.js",
        "./my-garden-engine.js",
        "./my-farm-engine.js",
        "./my-lab-engine.js",
        "./my-arcade-engine.js",
        "./my-world-hub.js",
        "my-world-expansion.js",
        "my-castle-engine.js"
      ]
    }
  };

  const _loadedScripts = new Set();
  const _loadedCss = new Set();
  const _bundlePromises = {};
  const _bundleDone = {};
  let _extraFontsLoaded = false;

  /* -------------------- 2. SHIM AMAN DOMContentLoaded / load -------------------- */
  const _origDocAdd = Document.prototype.addEventListener;
  const _origWinAdd = window.addEventListener.bind(window);
  let _activeLazyDepth = 0;
  let _queuedInitCbs = [];

  document.addEventListener = function (type, listener, options) {
    if (
      _activeLazyDepth > 0 &&
      type === "DOMContentLoaded" &&
      document.readyState !== "loading" &&
      typeof listener === "function"
    ) {
      _queuedInitCbs.push(listener);
      return;
    }
    return _origDocAdd.call(this, type, listener, options);
  };

  window.addEventListener = function (type, listener, options) {
    if (
      _activeLazyDepth > 0 &&
      type === "load" &&
      document.readyState === "complete" &&
      typeof listener === "function"
    ) {
      _queuedInitCbs.push(listener);
      return;
    }
    return _origWinAdd(type, listener, options);
  };

  function flushQueuedInitCallbacks() {
    const list = _queuedInitCbs.splice(0, _queuedInitCbs.length);
    list.forEach(function (fn) {
      try {
        fn.call(document, new Event("DOMContentLoaded"));
      } catch (err) {
        console.warn("[LazyLoader] Callback init error:", err);
      }
    });
  }

  /* -------------------- 3. TOAST LOADING RINGAN -------------------- */
  let _toastEl = null;
  function tampilkanToastMuat(pesan) {
    if (!_toastEl) {
      _toastEl = document.createElement("div");
      _toastEl.id = "mrd-lazy-loader-toast";
      _toastEl.style.cssText =
        "position:fixed; top:60px; left:50%; transform:translateX(-50%); z-index:10000990; " +
        "background:rgba(11,57,84,0.95); color:#ffffff; border:1.5px solid #38bdf8; " +
        "padding:8px 16px; border-radius:999px; font-family:'Poppins',sans-serif; " +
        "font-size:12px; font-weight:700; box-shadow:0 8px 24px rgba(0,0,0,0.28); " +
        "display:flex; align-items:center; gap:8px; pointer-events:none; transition:opacity 0.2s;";
      document.body.appendChild(_toastEl);
    }
    _toastEl.textContent = "⏳ Memuat " + pesan + "...";
    _toastEl.style.display = "flex";
    _toastEl.style.opacity = "1";
  }

  function sembunyikanToastMuat() {
    if (!_toastEl) return;
    _toastEl.style.opacity = "0";
    setTimeout(function () {
      if (_toastEl && _toastEl.style.opacity === "0") {
        _toastEl.style.display = "none";
      }
    }, 220);
  }

  /* -------------------- 4. LOADER CSS, FONT, & SCRIPT BERURUTAN -------------------- */
  window.muatFontTambahan = function () {
    if (_extraFontsLoaded) return;
    _extraFontsLoaded = true;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = EXTRA_FONTS_URL;
    document.head.appendChild(link);
  };

  function muatCssSekali(href) {
    if (!href || _loadedCss.has(href)) return Promise.resolve();
    if (document.querySelector('link[rel="stylesheet"][href="' + href + '"]')) {
      _loadedCss.add(href);
      return Promise.resolve();
    }
    return new Promise(function (resolve) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.onload = function () {
        _loadedCss.add(href);
        resolve();
      };
      link.onerror = function () {
        resolve();
      };
      document.head.appendChild(link);
    });
  }

  function muatScriptSekali(src) {
    if (!src || _loadedScripts.has(src)) return Promise.resolve();
    if (document.querySelector('script[src="' + src + '"]')) {
      _loadedScripts.add(src);
      return Promise.resolve();
    }
    return new Promise(function (resolve, reject) {
      const s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = function () {
        _loadedScripts.add(src);
        resolve();
      };
      s.onerror = function () {
        reject(new Error("Gagal memuat skrip: " + src));
      };
      document.body.appendChild(s);
    });
  }

  function pascaMuatBundle(nama) {
    flushQueuedInitCallbacks();

    if (nama === "myworld") {
      const btns = document.querySelectorAll("#btn-floating-myworld");
      if (btns.length > 1) {
        btns.forEach(function (b) {
          if (b.getAttribute("data-mrd-lazy-btn") === "1") b.remove();
        });
      }
      if (typeof window.pasangKunciSinkronisasiPet === "function") {
        window.pasangKunciSinkronisasiPet();
      }
      if (typeof window.pasangPelacakMisiMyWorld === "function") {
        window.pasangPelacakMisiMyWorld();
      }
      if (typeof window.perbaruiBadgeMyWorld === "function") {
        window.perbaruiBadgeMyWorld();
      }
      window.dispatchEvent(new Event("resize"));
    }

    if (nama === "cbt") {
      if (typeof window.cbtFocusPasangHook === "function") {
        window.cbtFocusPasangHook();
      }
    }
  }

  window.muatBundleFitur = function (nama, opsi) {
    const cfg = BUNDLES[nama];
    if (!cfg) return Promise.resolve(false);
    if (_bundleDone[nama]) return Promise.resolve(true);
    if (_bundlePromises[nama]) return _bundlePromises[nama];

    const showToast = !(opsi && opsi.silent);
    if (showToast && document.body) tampilkanToastMuat(cfg.label);
    if (cfg.fonts) window.muatFontTambahan();

    _activeLazyDepth++;
    _bundlePromises[nama] = Promise.all((cfg.css || []).map(muatCssSekali))
      .then(async function () {
        for (let i = 0; i < cfg.scripts.length; i++) {
          await muatScriptSekali(cfg.scripts[i]);
        }
        _bundleDone[nama] = true;
        pascaMuatBundle(nama);
        return true;
      })
      .catch(function (err) {
        console.error("[LazyLoader] Bundle gagal:", nama, err);
        delete _bundlePromises[nama];
        if (showToast) {
          alert("⚠️ Gagal memuat " + cfg.label + ". Periksa koneksi internet lalu coba lagi.");
        }
        return false;
      })
      .finally(function () {
        _activeLazyDepth = Math.max(0, _activeLazyDepth - 1);
        if (showToast) sembunyikanToastMuat();
      });

    return _bundlePromises[nama];
  };

  /* -------------------- 5. STUB OTOMATIS FUNGSI ON-DEMAND -------------------- */
  function pasangStub(namaFn, namaBundle, fallbackFnName) {
    if (typeof window[namaFn] === "function" && !window[namaFn]._isLazyStub) return;
    const stub = async function () {
      const args = Array.prototype.slice.call(arguments);
      const ok = await window.muatBundleFitur(namaBundle);
      if (!ok) return;
      if (typeof window[namaFn] === "function" && !window[namaFn]._isLazyStub) {
        return window[namaFn].apply(this, args);
      }
      if (fallbackFnName && typeof window[fallbackFnName] === "function" && !window[fallbackFnName]._isLazyStub) {
        return window[fallbackFnName].apply(this, args);
      }
    };
    stub._isLazyStub = true;
    window[namaFn] = stub;
  }

  // Stub My World
  pasangStub("bukaModalMyWorld", "myworld", "bukaModalMyPet");
  pasangStub("bukaModalMyPet", "myworld", "bukaModalMyWorld");
  pasangStub("bukaModalMyCastle", "myworld");
  pasangStub("kunjungiHabitatSiswaLain", "myworld");

  // Stub My Data (Personal Growth, My Bank, & Side Hustle)
  pasangStub("bukaModalPersonalGrowth", "mydata");
  pasangStub("bukaModalMyBank", "mydata");
  pasangStub("bukaModalSideHustle", "mydata");

  // Stub CBT / Latihan / Ujian
  pasangStub("bukaModalMasukUjianSiswa", "cbt");
  pasangStub("bukaModalNilaiSaya", "cbt");
  pasangStub("mulaiLatihanSiswa", "cbt");
  pasangStub("mulaiLatihanMandiri", "cbt");
  pasangStub("verifikasiMasukUjian", "cbt");
  pasangStub("bukaModalRekapNilai", "cbt");
  pasangStub("bukaModalScannerOMR", "cbt");
  pasangStub("bukaModalRemedial", "cbt");
  pasangStub("bukaModalSpreadsheetNilai", "cbt");

  // Stub Flashcards & Printer
  pasangStub("bukaModalFlashcards", "flashcards");
  pasangStub("cetakKuisPDF", "printer");
  pasangStub("exportWordKuis", "printer");

  // Stub Admin
  [
    "bukaModeAdministrasiPenuh",
    "bukaModalManajerUjian",
    "bukaModalAmbilSoal",
    "bukaModalKisiKisi",
    "bukaModalBankLatihanBaru",
    "bukaModalPerkembanganSiswa",
    "bukaModalJadwalGuru",
    "bukaCatatanGuru",
    "bukaCatatanKelas"
  ].forEach(function (fn) {
    pasangStub(fn, "admin");
  });

  /* -------------------- 6. INTERCEPT bukaModal UNTUK MODAL LAZY -------------------- */
  const CBT_MODAL_IDS = new Set([
    "modal-enter-latihan",
    "modal-setup-latihan",
    "modal-enter-ujian",
    "modal-nilai-saya",
    "modal-rekap-nilai",
    "modal-remedial",
    "modal-spreadsheet-nilai"
  ]);

  const ADMIN_MODAL_IDS = new Set([
    "modal-administrasi",
    "modal-manajer-ujian",
    "modal-manajer-soal",
    "modal-admin-bank-soal",
    "modal-ambil-soal-ujian",
    "modal-kisi-kisi",
    "modal-jadwal-guru",
    "modal-perkembangan-siswa",
    "modal-ekstrakurikuler",
    "modal-ws-dashboard"
  ]);

  function bungkusBukaModal() {
    if (typeof window.bukaModal !== "function" || window.bukaModal._lazyWrapped) return;
    const origBukaModal = window.bukaModal;
    window.bukaModal = function (idModal) {
      const args = Array.prototype.slice.call(arguments);
      if (idModal === "modal-theme") {
        window.muatFontTambahan();
      }
      if (CBT_MODAL_IDS.has(idModal) && !_bundleDone.cbt) {
        window.muatBundleFitur("cbt").then(function (ok) {
          if (ok) window.bukaModal.apply(window, args);
        });
        return;
      }
      if (ADMIN_MODAL_IDS.has(idModal) && !_bundleDone.admin) {
        window.muatBundleFitur("admin").then(function (ok) {
          if (ok) window.bukaModal.apply(window, args);
        });
        return;
      }
      return origBukaModal.apply(this, args);
    };
    window.bukaModal._lazyWrapped = true;
  }

  /* -------------------- 7. TOMBOL RINGAN MY WORLD DI DOCK BAWAH -------------------- */
  function pasangTombolMyWorldRingan() {
    if (document.getElementById("btn-floating-myworld")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "btn-floating-myworld";
    btn.className = "myworld-floating-btn";
    btn.setAttribute("data-mrd-lazy-btn", "1");
    btn.title = "Buka My World (Pet, Garden, Farm, Lab, Castle)";
    btn.innerHTML =
      '<span class="myworld-float-icon">🏡</span>' +
      "<span>My World</span>" +
      '<span id="myworld-alert-dot" class="myworld-alert-badge" style="display:none;">!</span>';
    btn.onclick = function () {
      window.bukaModalMyWorld();
    };
    document.body.appendChild(btn);
  }

  /* -------------------- 8. DETEKSI PERAN & AUTO-LOAD CERDAS -------------------- */
  function deteksiSesiAdmin() {
    try {
      if (sessionStorage.getItem("statusLogin") === "admin") return true;
      if (localStorage.getItem("statusLogin_mahardika") === "admin") return true;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || "";
        if (k.indexOf("statusLogin_") === 0 && localStorage.getItem(k) === "admin") {
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  function adaCadanganUjianAktif() {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || "";
        if (/^(?:cadangan_ujian|backup_ujian|sesi_ujian|active_ujian)/i.test(k) && localStorage.getItem(k)) {
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  function initLazyLoader() {
    bungkusBukaModal();
    setTimeout(bungkusBukaModal, 300);
    pasangTombolMyWorldRingan();

    if (deteksiSesiAdmin()) {
      window.muatBundleFitur("admin", { silent: true })
        .then(function () { return window.muatBundleFitur("mydata", { silent: true }); })
        .then(function () { return window.muatBundleFitur("cbt", { silent: true }); });
    } else if (adaCadanganUjianAktif()) {
      window.muatBundleFitur("cbt", { silent: true });
    }
  }

  if (document.readyState === "loading") {
    _origDocAdd.call(document, "DOMContentLoaded", initLazyLoader);
  } else {
    initLazyLoader();
  }
})();