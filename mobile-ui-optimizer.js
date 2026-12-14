/* ==========================================================================
   mobile-ui-optimizer.js — Optimasi Tampilan Khusus Layar HP (Mobile-First)
   1. Petualangan Belajar: Breadcrumb utuh 100% + auto-scroll, kotak Pilih
      Bab/Sub Bab super ringkas, kartu daftar & kartu TP lebih padat.
   2. Halaman Materi & TP: Hapus strip putih kosong, blok Tujuan Pembelajaran
      1 baris ramping + tombol lipat/buka, tulisan & blok materi lebih efisien,
      dan Dock Bawah anti-tabrakan (My World | Breadcrumb | Tombol Kanan).
   3. My World HP: HUD atas 1 baris ramping (buang duplikat & 2 baris jelek),
      fix tabrakan Jam vs Stamina Bar, sembunyikan bar hint panjang saat tidak
      dekat pintu, minimap/joystick/hotbar/label peta jauh lebih bersih & lega.
   ========================================================================== */
(function () {
  "use strict";

  const STYLE_ID = "css-mobile-ui-optimizer-v1";
  const MOBILE_BP = 768;

  function isMobileViewport() {
    const vv = window.visualViewport;
    const w = vv ? vv.width : window.innerWidth;
    const h = vv ? vv.height : window.innerHeight;
    return Math.min(w, h) <= MOBILE_BP || window.innerWidth <= MOBILE_BP;
  }

  /* ========================================================================
     1. CSS SPESIFISITAS TINGGI KHUSUS HP (DESKTOP TETAP 100% UTUH)
     ======================================================================== */
  function pasangCssMobileOptimizer() {
    const old = document.getElementById(STYLE_ID);
    if (old) old.remove();

    const st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = `
      /* --- FIX GLOBAL: Hilangkan strip putih kosong .toolbar-wrapper saat mode siswa --- */
      body:not(.mode-edit-aktif):not(.force-edit-mode) .toolbar-wrapper {
        display: none !important;
      }

      /* ====================================================================
         A. LAYAR HP UMUM (<= 768px): HEADER, PETUALANGAN, TP, MATERI, & DOCK
         ==================================================================== */
      @media (max-width: 768px) {
        /* 1. Header Atas Lebih Ramping */
        .header-wrapper.site-topbar {
          padding: 6px 10px !important;
          min-height: 46px !important;
        }
        .topbar-brand-logo {
          height: 30px !important;
        }
        .header-profile-btn {
          padding: 2px 8px 2px 3px !important;
          font-size: 11px !important;
          gap: 5px !important;
        }
        .header-profile-btn img {
          width: 22px !important;
          height: 22px !important;
        }
        #btn-header-notif.header-pill-btn {
          padding: 4px 8px !important;
          font-size: 11px !important;
        }
        #btn-header-notif > span {
          display: none !important;
        }
        #btn-header-more.header-more-btn {
          width: 30px !important;
          height: 30px !important;
          padding: 0 !important;
        }

        /* 2. Input Pencarian & Filter Tidak Kebesaran di HP */
        #pb-search-input,
        .toc-search-inp,
        .dtp-search,
        .drawer-page-search-input,
        .ck-b-inp {
          font-size: 12.5px !important;
        }

        /* 3. PETUALANGAN BELAJAR (KARTU TP) — FIX BREADCRUMB & KOTAK PILIH BAB */
        .pb-overlay .pb-topbar {
          padding: max(8px, env(safe-area-inset-top)) 10px 6px 10px !important;
          gap: 5px 8px !important;
          display: flex !important;
          flex-wrap: wrap !important;
          align-items: center !important;
          justify-content: space-between !important;
          min-height: 0 !important;
        }
        /* Pecah .pb-topbar-left: Kembali di baris 1 kiri, Breadcrumb FULL 100% di baris 2 */
        .pb-overlay .pb-topbar-left {
          display: contents !important;
        }
        .pb-overlay .pb-back-btn,
        .pb-overlay .pb-brand-badge {
          order: 1 !important;
          padding: 4px 10px !important;
          font-size: 11px !important;
          flex-shrink: 0 !important;
        }
        .pb-overlay .pb-topbar-right {
          order: 2 !important;
          margin-left: auto !important;
          gap: 5px !important;
          flex-shrink: 0 !important;
        }
        .pb-overlay .pb-user-chip {
          font-size: 10px !important;
          padding: 3px 8px !important;
          max-width: 118px !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
        }
        .pb-overlay .pb-close-btn {
          padding: 4px 10px !important;
          font-size: 11px !important;
        }
        /* Breadcrumb 1 Baris Penuh, Anti-Terpotong, Bisa Digeser Kiri-Kanan */
        .pb-overlay .pb-bc-trail {
          order: 3 !important;
          flex: 1 0 100% !important;
          width: 100% !important;
          max-width: 100% !important;
          padding: 4px 2px 1px 2px !important;
          border-top: 1px solid rgba(255, 255, 255, 0.14) !important;
          display: flex !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
          gap: 3px !important;
          overflow-x: auto !important;
          -webkit-overflow-scrolling: touch !important;
          scrollbar-width: none !important;
        }
        .pb-overlay .pb-bc-trail::-webkit-scrollbar {
          display: none !important;
        }
        .pb-overlay .pb-bc-btn {
          font-size: 11px !important;
          padding: 2px 6px !important;
          flex-shrink: 0 !important;
          white-space: nowrap !important;
        }
        .pb-overlay .pb-bc-sep {
          font-size: 11px !important;
          flex-shrink: 0 !important;
        }

        /* Kotak "Pilih Bab / Sub Bab" (.pb-hero) Super Efisien (~55% lebih pendek) */
        .pb-overlay .pb-hero {
          padding: 7px 10px 8px 10px !important;
          gap: 6px !important;
          flex-direction: column !important;
          align-items: stretch !important;
        }
        .pb-overlay .pb-hero-info {
          min-width: 0 !important;
          width: 100% !important;
          flex: none !important;
        }
        .pb-overlay .pb-hero-title {
          font-size: 14px !important;
          line-height: 1.25 !important;
          margin: 0 !important;
        }
        .pb-overlay .pb-hero-sub {
          display: none !important;
        }
        .pb-overlay .pb-hero-right {
          width: 100% !important;
          gap: 5px !important;
          flex-direction: column !important;
          align-items: stretch !important;
        }
        .pb-overlay .pb-stat-card {
          min-width: 0 !important;
          width: 100% !important;
          padding: 5px 9px !important;
          border-radius: 8px !important;
          box-sizing: border-box !important;
        }
        .pb-overlay .pb-stat-row {
          font-size: 10.5px !important;
          margin-bottom: 3px !important;
        }
        .pb-overlay .pb-prog-track {
          height: 5px !important;
        }
        .pb-overlay .pb-search-inp {
          width: 100% !important;
          max-width: 100% !important;
          padding: 6px 12px !important;
          height: 32px !important;
          font-size: 12px !important;
          border-radius: 16px !important;
          box-sizing: border-box !important;
        }

        /* Kartu Daftar Kelas / Mapel / Bab / Sub Bab / TP Lebih Padat */
        .pb-overlay .pb-stage-body {
          padding: 9px 10px 28px 10px !important;
        }
        .pb-overlay .pb-section-hdr {
          font-size: 12px !important;
          margin-bottom: 7px !important;
        }
        .pb-overlay .pb-open-page-mini {
          padding: 3px 9px !important;
          font-size: 10.5px !important;
        }
        .pb-overlay .pb-grid {
          gap: 7px !important;
        }
        .pb-overlay .pb-grid-kelas {
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        }
        .pb-overlay .pb-grid-mapel,
        .pb-overlay .pb-grid-bab,
        .pb-overlay .pb-grid-sub {
          grid-template-columns: 1fr !important;
        }
        .pb-overlay .pb-card {
          border-radius: 11px !important;
        }
        .pb-overlay .pb-card-banner {
          height: 50px !important;
          padding: 7px 9px !important;
        }
        .pb-overlay .pb-card-ico {
          font-size: 24px !important;
        }
        .pb-overlay .pb-pct-ribbon,
        .pb-overlay .pb-done-ribbon {
          font-size: 9.5px !important;
          padding: 2px 7px !important;
        }
        .pb-overlay .pb-card-body {
          padding: 8px 9px !important;
        }
        .pb-overlay .pb-card-mapel {
          padding: 10px !important;
        }
        .pb-overlay .pb-mapel-ico {
          width: 34px !important;
          height: 34px !important;
          font-size: 18px !important;
          border-radius: 9px !important;
        }
        .pb-overlay .pb-card-bab {
          padding: 8px 10px !important;
        }
        .pb-overlay .pb-bab-row {
          gap: 8px !important;
        }
        .pb-overlay .pb-bab-num {
          width: 26px !important;
          height: 26px !important;
          border-radius: 7px !important;
          font-size: 11px !important;
        }
        .pb-overlay .pb-card-title {
          font-size: 12.5px !important;
          line-height: 1.3 !important;
        }
        .pb-overlay .pb-card-meta,
        .pb-overlay .pb-card-foot {
          font-size: 10px !important;
          margin-top: 2px !important;
        }
        .pb-overlay .pb-prog-track.is-xs {
          height: 4px !important;
          margin-top: 4px !important;
        }
        .pb-overlay .pb-pct-badge,
        .pb-overlay .pb-done-chip {
          font-size: 9.5px !important;
          padding: 2px 6px !important;
        }
        .pb-overlay .pb-chevron {
          font-size: 15px !important;
        }

        /* Kartu TP di Dalam Overlay */
        .pb-overlay .pb-tp-list {
          gap: 7px !important;
        }
        .pb-overlay .pb-tp-card {
          padding: 8px 10px !important;
          gap: 8px !important;
          border-radius: 10px !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
        }
        .pb-overlay .pb-tp-code-box {
          min-width: 34px !important;
          padding: 4px 6px !important;
          font-size: 11px !important;
          border-radius: 7px !important;
        }
        .pb-overlay .pb-tp-path {
          font-size: 9.5px !important;
        }
        .pb-overlay .pb-tp-text {
          font-size: 11.8px !important;
          line-height: 1.35 !important;
        }
        .pb-overlay .pb-tp-chips {
          gap: 4px !important;
          margin-top: 4px !important;
        }
        .pb-overlay .pb-tp-chip {
          font-size: 9px !important;
          padding: 1px 6px !important;
        }
        .pb-overlay .pb-start-pill {
          padding: 4px 8px !important;
          font-size: 10px !important;
        }
        .pb-overlay .pb-check-circle {
          width: 26px !important;
          height: 26px !important;
          font-size: 13px !important;
        }

        /* 4. STRIP NAVIGASI ATAS MATERI (#pb-study-strip) */
        #pb-study-strip.pb-study-strip {
          width: 100% !important;
          margin: 0 auto 7px auto !important;
          padding: 4px 7px !important;
          gap: 5px !important;
          border-radius: 9px !important;
          flex-wrap: nowrap !important;
        }
        #pb-study-strip .pb-strip-left {
          min-width: 0 !important;
          gap: 5px !important;
        }
        #pb-study-strip .pb-strip-back {
          padding: 4px 7px !important;
          font-size: 10px !important;
          border-radius: 7px !important;
        }
        #pb-study-strip .pb-strip-code {
          padding: 2px 5px !important;
          font-size: 9.5px !important;
          border-radius: 5px !important;
        }
        #pb-study-strip .pb-strip-txt {
          font-size: 10.5px !important;
        }
        #pb-study-strip .pb-strip-nav {
          gap: 4px !important;
        }
        #pb-study-strip .pb-strip-step {
          padding: 4px 7px !important;
          font-size: 10px !important;
          border-radius: 7px !important;
        }

        /* 5. BLOK TUJUAN PEMBELAJARAN PADA HALAMAN MATERI — RINGKAS + LIPAT */
        #page-cakupan-panel-wrap.ck-tp-outer {
          margin: 0 auto 8px auto !important;
          padding: 0 !important;
          width: 100% !important;
          max-width: 100% !important;
        }
        #page-cakupan-panel-wrap .ck-tp-card {
          border-radius: 9px !important;
          box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06) !important;
        }
        #page-cakupan-panel-wrap .ck-tp-head {
          padding: 5px 9px !important;
          gap: 6px !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
        }
        #page-cakupan-panel-wrap .ck-tp-head-title {
          font-size: 11px !important;
          white-space: nowrap !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
        }
        #page-cakupan-panel-wrap .ck-tp-bab-link,
        #page-cakupan-panel-wrap .ck-tp-pill {
          font-size: 9.5px !important;
          padding: 1.5px 7px !important;
          max-width: 44vw !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          white-space: nowrap !important;
          flex-shrink: 1 !important;
        }
        #page-cakupan-panel-wrap .ck-tp-btn {
          padding: 3px 8px !important;
          font-size: 10px !important;
        }
        #page-cakupan-panel-wrap .ck-tp-body,
        #page-cakupan-panel-wrap .ck-tp-body.is-sub {
          padding: 6px 9px !important;
          gap: 5px !important;
        }
        #page-cakupan-panel-wrap .ck-tp-card.mob-tp-collapsed .ck-tp-body {
          display: none !important;
        }
        .mob-tp-toggle-btn {
          border: 1px solid rgba(255, 255, 255, 0.35);
          background: rgba(255, 255, 255, 0.14);
          color: #ffffff;
          border-radius: 6px;
          width: 22px;
          height: 22px;
          font-size: 10px;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          margin-left: auto;
        }
        #page-cakupan-panel-wrap .ck-tp-ro-list,
        #page-cakupan-panel-wrap .ck-b-list {
          gap: 4px !important;
        }
        #page-cakupan-panel-wrap .ck-tp-ro-item,
        #page-cakupan-panel-wrap .ck-b-row {
          gap: 6px !important;
        }
        #page-cakupan-panel-wrap .ck-b-code {
          min-width: 28px !important;
          padding: 1px 5px !important;
          font-size: 10px !important;
          border-radius: 5px !important;
          line-height: 1.35 !important;
        }
        #page-cakupan-panel-wrap .ck-tp-ro-txt {
          font-size: 11.5px !important;
          font-weight: 600 !important;
          line-height: 1.35 !important;
          padding-top: 0 !important;
        }
        #page-cakupan-panel-wrap .ck-tp-edit-row,
        #page-cakupan-panel-wrap .ck-tp-read-row {
          padding: 6px 8px !important;
          gap: 6px !important;
          border-radius: 7px !important;
        }
        #page-cakupan-panel-wrap .ck-tp-num {
          min-width: 20px !important;
          height: 20px !important;
          font-size: 10px !important;
          border-radius: 5px !important;
        }
        #page-cakupan-panel-wrap .ck-tp-sublink {
          font-size: 11.5px !important;
        }
        #page-cakupan-panel-wrap .ck-b-inp {
          padding: 4px 7px !important;
          font-size: 11.5px !important;
        }
        #page-cakupan-panel-wrap .ck-b-foot {
          padding-left: 34px !important;
        }

        /* 6. CONTENT BLOCK MATERI & BANNER HOME LEBIH EFISIEN */
        #main-editor-wrapper {
          padding-top: 6px !important;
          padding-left: 8px !important;
          padding-right: 8px !important;
          padding-bottom: 56px !important;
        }
        #blocks-container {
          gap: 8px !important;
          padding: 0 !important;
        }
        #blocks-container .block-collapse-bar {
          padding: 7px 10px !important;
          gap: 7px !important;
        }
        #blocks-container .block-collapse-bar > button {
          width: 22px !important;
          height: 22px !important;
          font-size: 10px !important;
        }
        #blocks-container .block-collapse-bar > div {
          font-size: 12.5px !important;
          line-height: 1.3 !important;
        }
        #blocks-container .content-block[data-block-type="text"],
        #blocks-container .content-block.a4-portrait-block,
        #blocks-container .content-block.dynamic-content-block {
          padding: 10px 11px 28px 11px !important;
          font-size: 12.5px !important;
          line-height: 1.5 !important;
          min-height: 54px !important;
        }
        #blocks-container .content-block h1 {
          font-size: 16.5px !important;
          margin-top: 0.55em !important;
          margin-bottom: 0.25em !important;
        }
        #blocks-container .content-block h2 {
          font-size: 14.5px !important;
          margin-bottom: 0.25em !important;
        }
        #blocks-container .content-block h3 {
          font-size: 13px !important;
          margin-bottom: 0.2em !important;
        }
        .btn-collapse-bottom-right {
          width: 22px !important;
          height: 22px !important;
          font-size: 9px !important;
          right: 7px !important;
          bottom: 6px !important;
        }

        /* Banner Home Petualangan Belajar lebih ramping */
        .pb-home-banner {
          margin: 4px auto 8px auto !important;
          padding: 0 !important;
        }
        .pb-home-cta {
          padding: 9px 11px !important;
          border-radius: 12px !important;
          gap: 8px !important;
        }
        .pb-home-cta-left {
          min-width: 0 !important;
          gap: 9px !important;
        }
        .pb-home-ico {
          width: 34px !important;
          height: 34px !important;
          border-radius: 9px !important;
          font-size: 18px !important;
        }
        .pb-home-title {
          font-size: 13px !important;
        }
        .pb-home-sub {
          font-size: 10.5px !important;
          line-height: 1.3 !important;
        }
        .pb-home-pill {
          padding: 5px 10px !important;
          font-size: 10.5px !important;
        }

        /* Sidebar Drawer Kiri Lebih Ringkas */
        aside#main-nav.main-left-drawer .drawer-nav-link {
          padding: 7px 10px !important;
          font-size: 12px !important;
        }

        /* 7. DOCK BAWAH HP ANTI-TABRAKAN (My World | Breadcrumb | Tombol Kanan) */
        .bottom-breadcrumb-bar {
          height: 40px !important;
          padding: 0 6px !important;
        }
        #btn-floating-myworld.myworld-floating-btn {
          left: 6px !important;
          bottom: 6px !important;
          height: 28px !important;
          padding: 0 9px !important;
          font-size: 10.5px !important;
          gap: 4px !important;
          border-width: 1.5px !important;
          border-radius: 14px !important;
          box-shadow: none !important;
        }
        #btn-floating-myworld .myworld-float-icon {
          font-size: 13px !important;
        }
        #myworld-alert-dot.myworld-alert-badge {
          width: 15px !important;
          height: 15px !important;
          font-size: 9px !important;
          top: -4px !important;
          right: -4px !important;
          border-width: 1.5px !important;
        }
        .fast-scroll-btns {
          right: 6px !important;
          bottom: 7px !important;
          gap: 4px !important;
        }
        .fast-scroll-btns button {
          width: 26px !important;
          height: 26px !important;
          font-size: 12px !important;
        }
        #bottom-breadcrumb {
          margin-left: 90px !important;
          margin-right: 124px !important;
          font-size: 10px !important;
          text-align: left !important;
        }
        #bottom-breadcrumb .bc-crumb-btn {
          padding: 1px 4px !important;
          font-size: 10px !important;
        }
        #bottom-breadcrumb .bc-sep-btn,
        #bottom-breadcrumb .bc-sep-static {
          font-size: 10px !important;
          padding: 0 2px !important;
        }
      }

      /* ====================================================================
         B. MY WORLD DI LAYAR HP (LANDSCAPE & AUTO-ROTATE 90° IPHONE)
            - HUD Atas 1 Baris Ramping (Buang 2 Baris Jelek & Duplikat)
            - Fix Tabrakan Jam vs Stamina Bar
            - Bersihkan Pita Hint & Kecilkan Label Mengganggu di Peta
         ==================================================================== */
      body.world-force-rotated #modal-my-world .myworld-hud,
      body.world-mobile-landscape #modal-my-world .myworld-hud {
        padding: 3px 8px !important;
        gap: 5px !important;
        min-height: 36px !important;
        height: 38px !important;
        flex-wrap: nowrap !important;
        align-items: center !important;
        justify-content: space-between !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
        scrollbar-width: none !important;
        border-bottom-width: 2.5px !important;
        box-sizing: border-box !important;
      }
      body.world-force-rotated #modal-my-world .myworld-hud::-webkit-scrollbar,
      body.world-mobile-landscape #modal-my-world .myworld-hud::-webkit-scrollbar {
        display: none !important;
      }

      body.world-force-rotated #modal-my-world .myworld-hud-left,
      body.world-mobile-landscape #modal-my-world .myworld-hud-left,
      body.world-force-rotated #modal-my-world .myworld-hud-right,
      body.world-mobile-landscape #modal-my-world .myworld-hud-right {
        flex-wrap: nowrap !important;
        gap: 4px !important;
        align-items: center !important;
        flex-shrink: 0 !important;
      }

      /* Plakat Kiri Ringkas (Tanpa "LAHAN UTAMA" yang memakan tinggi) */
      body.world-force-rotated #modal-my-world .myworld-wood-sign,
      body.world-mobile-landscape #modal-my-world .myworld-wood-sign {
        padding: 2px 7px !important;
        gap: 4px !important;
        border-width: 2px !important;
        border-radius: 9px !important;
        box-shadow: 0 2px 0 #4e2b0f !important;
      }
      body.world-force-rotated #modal-my-world .myworld-wood-sign > span,
      body.world-mobile-landscape #modal-my-world .myworld-wood-sign > span {
        font-size: 13px !important;
      }
      body.world-force-rotated #modal-my-world .world-sign-top,
      body.world-mobile-landscape #modal-my-world .world-sign-top {
        display: none !important;
      }
      body.world-force-rotated #modal-my-world .world-sign-main,
      body.world-mobile-landscape #modal-my-world .world-sign-main {
        font-size: 10.5px !important;
        white-space: nowrap !important;
      }

      /* Coin & XP Pill Kompak */
      body.world-force-rotated #modal-my-world .mypet-hud-currencies,
      body.world-mobile-landscape #modal-my-world .mypet-hud-currencies {
        flex-wrap: nowrap !important;
        gap: 4px !important;
      }
      body.world-force-rotated #modal-my-world .mypet-hud-pill,
      body.world-mobile-landscape #modal-my-world .mypet-hud-pill {
        padding: 1px 7px 1px 2px !important;
        font-size: 10px !important;
        border-width: 1.5px !important;
        box-shadow: 0 2px 0 #4e2b0f !important;
      }
      body.world-force-rotated #modal-my-world .mypet-hud-pill .hud-orb,
      body.world-mobile-landscape #modal-my-world .mypet-hud-pill .hud-orb {
        width: 16px !important;
        height: 16px !important;
        font-size: 10px !important;
        border-width: 1.5px !important;
      }

      /* Sembunyikan Duplikat di HUD Atas HP (Sudah Ada di Minimap & Jam) */
      body.world-force-rotated #myworld-env-pill,
      body.world-mobile-landscape #myworld-env-pill,
      body.world-force-rotated #btn-myworld-map,
      body.world-mobile-landscape #btn-myworld-map,
      body.world-force-rotated #btn-myworld-fs {
        display: none !important;
      }

      /* Tombol Aksi HUD Kanan Seragam 26px dalam 1 Baris */
      body.world-force-rotated #modal-my-world .myworld-hud-right button,
      body.world-mobile-landscape #modal-my-world .myworld-hud-right button {
        height: 26px !important;
        padding: 0 7px !important;
        font-size: 10px !important;
        border-radius: 8px !important;
        border-width: 1.5px !important;
        box-shadow: 0 2px 0 rgba(0, 0, 0, 0.35) !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        white-space: nowrap !important;
        flex-shrink: 0 !important;
        margin: 0 !important;
      }
      body.world-force-rotated #btn-myworld-sound,
      body.world-mobile-landscape #btn-myworld-sound,
      body.world-force-rotated #modal-my-world .mypet-hud-close-btn,
      body.world-mobile-landscape #modal-my-world .mypet-hud-close-btn {
        width: 26px !important;
        padding: 0 !important;
        font-size: 12px !important;
      }
      body.world-force-rotated #modal-my-world .mypet-hud-close-btn,
      body.world-mobile-landscape #modal-my-world .mypet-hud-close-btn {
        border-radius: 50% !important;
      }

      /* Minimap Kiri Atas Jauh Lebih Ringkas */
      body.world-force-rotated #myworld-ml-minimap,
      body.world-mobile-landscape #myworld-ml-minimap {
        top: 6px !important;
        left: 6px !important;
        width: 90px !important;
        height: 54px !important;
        border-width: 2px !important;
        border-radius: 8px !important;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35) !important;
      }
      body.world-force-rotated #myworld-ml-minimap .ow-ml-dot,
      body.world-mobile-landscape #myworld-ml-minimap .ow-ml-dot {
        font-size: 6.5px !important;
      }
      body.world-force-rotated #myworld-ml-minimap .ow-ml-player-dot,
      body.world-mobile-landscape #myworld-ml-minimap .ow-ml-player-dot {
        width: 6px !important;
        height: 6px !important;
        border-width: 1.5px !important;
      }
      body.world-force-rotated #myworld-ml-minimap .ow-ml-mm-label,
      body.world-mobile-landscape #myworld-ml-minimap .ow-ml-mm-label {
        font-size: 7px !important;
        padding: 0 4px !important;
      }

      /* Jam Stardew Valley & Stamina Bar Kanan Atas — ANTI TABRAKAN */
      body.world-force-rotated #myworld-sdv-clock,
      body.world-mobile-landscape #myworld-sdv-clock {
        top: 6px !important;
        right: 6px !important;
        width: 128px !important;
        padding: 3px 7px !important;
        border-width: 2px !important;
        border-radius: 8px !important;
        box-sizing: border-box !important;
        z-index: 48 !important;
      }
      body.world-force-rotated #myworld-sdv-clock .sdv-clk-top,
      body.world-mobile-landscape #myworld-sdv-clock .sdv-clk-top {
        font-size: 9.5px !important;
        line-height: 1.2 !important;
      }
      body.world-force-rotated #myworld-sdv-clock .sdv-clk-water,
      body.world-mobile-landscape #myworld-sdv-clock .sdv-clk-water {
        font-size: 8.5px !important;
        line-height: 1.2 !important;
        margin-top: 2px !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }

      body.world-force-rotated #myworld-stamina-bar,
      body.world-mobile-landscape #myworld-stamina-bar {
        top: 46px !important;
        right: 6px !important;
        width: 128px !important;
        padding: 3px 7px !important;
        border-width: 2px !important;
        border-radius: 8px !important;
        gap: 2px !important;
        box-sizing: border-box !important;
        z-index: 47 !important;
      }
      body.world-force-rotated #myworld-stamina-bar .ow-st-top,
      body.world-mobile-landscape #myworld-stamina-bar .ow-st-top {
        font-size: 8.5px !important;
        line-height: 1.15 !important;
        white-space: nowrap !important;
      }
      body.world-force-rotated #myworld-stamina-bar .ow-st-track,
      body.world-mobile-landscape #myworld-stamina-bar .ow-st-track {
        height: 5px !important;
      }

      /* Analog Joystick Kiri Bawah Lebih Kompak */
      body.world-force-rotated #myworld-analog-joy,
      body.world-mobile-landscape #myworld-analog-joy {
        left: 8px !important;
        bottom: 8px !important;
        width: 72px !important;
        height: 72px !important;
      }
      body.world-force-rotated #myworld-analog-joy .ow-joystick-base,
      body.world-mobile-landscape #myworld-analog-joy .ow-joystick-base {
        width: 64px !important;
        height: 64px !important;
      }
      body.world-force-rotated #myworld-analog-joy .ow-joystick-knob,
      body.world-mobile-landscape #myworld-analog-joy .ow-joystick-knob {
        width: 28px !important;
        height: 28px !important;
      }

      /* Hotbar Bawah Kanan Lebih Ramping */
      body.world-force-rotated #myworld-hotbar,
      body.world-mobile-landscape #myworld-hotbar {
        bottom: 6px !important;
        right: 6px !important;
        padding: 2.5px 4px !important;
        gap: 3px !important;
        border-width: 2px !important;
        border-radius: 10px !important;
      }
      body.world-force-rotated #myworld-hotbar .ow-hotbar-slot,
      body.world-mobile-landscape #myworld-hotbar .ow-hotbar-slot {
        min-width: 30px !important;
        padding: 2px 3px !important;
        border-width: 1.5px !important;
        border-radius: 7px !important;
      }
      body.world-force-rotated #myworld-hotbar .ow-hotbar-slot span,
      body.world-mobile-landscape #myworld-hotbar .ow-hotbar-slot span {
        font-size: 12px !important;
      }
      body.world-force-rotated #myworld-hotbar .ow-hotbar-slot small,
      body.world-mobile-landscape #myworld-hotbar .ow-hotbar-slot small {
        font-size: 7.5px !important;
      }
      body.world-force-rotated #myworld-hotbar .ow-slot-qty,
      body.world-mobile-landscape #myworld-hotbar .ow-slot-qty {
        font-size: 7.5px !important;
        padding: 0 3px !important;
        top: -4px !important;
        right: -3px !important;
      }
      body.world-force-rotated #myworld-hotbar .ow-wood-counter,
      body.world-mobile-landscape #myworld-hotbar .ow-wood-counter {
        padding: 2px 5px !important;
        font-size: 9px !important;
        border-radius: 7px !important;
      }

      /* Sembunyikan Pita Hint Panjang Saat Tidak Dekat Pintu Bangunan */
      body.world-force-rotated #myworld-enter-bar.mob-hint-idle,
      body.world-mobile-landscape #myworld-enter-bar.mob-hint-idle {
        display: none !important;
      }
      body.world-force-rotated #myworld-enter-bar,
      body.world-mobile-landscape #myworld-enter-bar {
        bottom: 44px !important;
        padding: 3px 9px !important;
        font-size: 9.5px !important;
        border-width: 1.5px !important;
        gap: 6px !important;
        max-width: 68% !important;
      }
      body.world-force-rotated #myworld-enter-bar .myworld-enter-btn,
      body.world-mobile-landscape #myworld-enter-bar .myworld-enter-btn {
        padding: 2px 8px !important;
        font-size: 9.5px !important;
      }

      /* Kecilkan & Bersihkan Label/Papan Mengganggu di Tengah Peta My World */
      body.world-force-rotated #modal-my-world .world-zone-tag,
      body.world-mobile-landscape #modal-my-world .world-zone-tag {
        font-size: 8.5px !important;
        padding: 1.5px 6px !important;
        border-width: 1.5px !important;
        box-shadow: 0 2px 0 #5c2c0c !important;
      }
      body.world-force-rotated #modal-my-world .myworld-avatar-name,
      body.world-mobile-landscape #modal-my-world .myworld-avatar-name {
        font-size: 8.5px !important;
        padding: 0.5px 6px !important;
      }
      body.world-force-rotated #modal-my-world .ow-npc-actor,
      body.world-mobile-landscape #modal-my-world .ow-npc-actor {
        transform: translate(-50%, -50%) scale(0.76) !important;
      }
      body.world-force-rotated #world-sign-spawn-info,
      body.world-mobile-landscape #world-sign-spawn-info,
      body.world-force-rotated #world-sign-river-info,
      body.world-mobile-landscape #world-sign-river-info {
        transform: translate(-50%, -50%) scale(0.7) !important;
        opacity: 0.9 !important;
      }
      body.world-force-rotated #modal-my-world .ow-bug-actor,
      body.world-mobile-landscape #modal-my-world .ow-bug-actor {
        padding: 1px 5px !important;
        border-width: 1.5px !important;
      }
      body.world-force-rotated #modal-my-world .ow-bug-only-text,
      body.world-mobile-landscape #modal-my-world .ow-bug-only-text,
      body.world-force-rotated #modal-my-world .ow-bug-tag,
      body.world-mobile-landscape #modal-my-world .ow-bug-tag {
        font-size: 8px !important;
      }
      body.world-force-rotated #modal-my-world .ow-forage-actor,
      body.world-mobile-landscape #modal-my-world .ow-forage-actor {
        transform: translate(-50%, -50%) scale(0.8) !important;
      }

      /* Rapikan Overlay Pop-Up di Dalam My World (Shop, Tas, Bio-Dex, Museum, Stamina) */
      body.world-force-rotated #modal-my-world .ws-modal-head,
      body.world-mobile-landscape #modal-my-world .ws-modal-head {
        padding: 6px 10px !important;
      }
      body.world-force-rotated #modal-my-world .ws-modal-head strong,
      body.world-mobile-landscape #modal-my-world .ws-modal-head strong {
        font-size: 12px !important;
      }
      body.world-force-rotated #modal-my-world .ws-modal-head small,
      body.world-mobile-landscape #modal-my-world .ws-modal-head small {
        font-size: 9.5px !important;
      }
      body.world-force-rotated #modal-my-world .ws-tabs-row,
      body.world-mobile-landscape #modal-my-world .ws-tabs-row {
        padding: 5px 8px !important;
        gap: 5px !important;
      }
      body.world-force-rotated #modal-my-world .ws-tab-btn,
      body.world-mobile-landscape #modal-my-world .ws-tab-btn {
        padding: 4px 8px !important;
        font-size: 10.5px !important;
        border-radius: 8px !important;
      }
      body.world-force-rotated #modal-my-world .world-shop-body,
      body.world-mobile-landscape #modal-my-world .world-shop-body {
        padding: 8px 10px !important;
      }
    `;
    document.head.appendChild(st);
  }

  /* ========================================================================
     2. PENINGKATAN INTERAKTIF KHUSUS HP
     ======================================================================== */

  // A. Auto-scroll breadcrumb Kartu TP ke item aktif di ujung kanan
  function sinkronBreadcrumbPetualangan() {
    if (!isMobileViewport()) return;
    const trail = document.querySelector("#petualangan-belajar-overlay .pb-bc-trail");
    if (trail) {
      requestAnimationFrame(function () {
        trail.scrollLeft = trail.scrollWidth;
      });
    }
  }

  // B. Tombol lipat/buka (▾/▸) pada blok Tujuan Pembelajaran di HP
  function pasangToggleBlokTPMobile() {
    if (!isMobileViewport()) return;
    const card = document.querySelector("#page-cakupan-panel-wrap .ck-tp-card");
    const head = card ? card.querySelector(".ck-tp-head") : null;
    if (!card || !head || head.querySelector(".mob-tp-toggle-btn")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mob-tp-toggle-btn";
    btn.title = "Lipat / Buka Tujuan Pembelajaran";
    btn.textContent = "▾";
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      const collapsed = card.classList.toggle("mob-tp-collapsed");
      btn.textContent = collapsed ? "▸" : "▾";
    });
    head.appendChild(btn);
  }

  // C. Rapikan HUD Kanan Atas, Tombol HUD, & Bar Hint Bawah di My World HP
  function sinkronTampilanMyWorldHP() {
    const isWorldMobile =
      document.body.classList.contains("world-force-rotated") ||
      document.body.classList.contains("world-mobile-landscape");

    // 1. Singkat label Stamina & hitung posisi top tepat di bawah Jam (0% tabrakan)
    const clk = document.getElementById("myworld-sdv-clock");
    const stBar = document.getElementById("myworld-stamina-bar");
    if (stBar && isWorldMobile) {
      const lbl = stBar.querySelector(".ow-st-top span");
      if (lbl && lbl.textContent.indexOf("BMI") !== -1) {
        lbl.textContent = "⚡ Stamina";
      }
      if (clk && clk.offsetHeight > 0) {
        const topPx = (clk.offsetTop || 6) + clk.offsetHeight + 4;
        stBar.style.setProperty("top", topPx + "px", "important");
      }
    }

    // 2. Sembunyikan pita hint panjang bawah saat avatar tidak dekat pintu
    const enterBar = document.getElementById("myworld-enter-bar");
    const enterBtn = document.getElementById("btn-myworld-enter-now");
    if (enterBar) {
      const btnVisible = Boolean(
        enterBtn &&
          enterBtn.style.display !== "none" &&
          window.getComputedStyle(enterBtn).display !== "none"
      );
      enterBar.classList.toggle("mob-hint-idle", isWorldMobile && !btnVisible);
    }

    // 3. Singkat teks tombol HUD kanan agar 100% muat 1 baris rapi tanpa scroll
    if (isWorldMobile) {
      const hudBtns = document.querySelectorAll("#modal-my-world .myworld-hud-right button");
      hudBtns.forEach(function (b) {
        const t = (b.textContent || "").trim();
        if (t.indexOf("Bio-Dex") !== -1) b.innerHTML = "📖 Dex";
        else if (t.indexOf("My Castle") !== -1) b.innerHTML = "🏰 Castle";
      });
    }
  }

  /* ========================================================================
     3. INISIALISASI & OBSERVER TERARAH (HEMAT CPU & BATERAI HP)
     ======================================================================== */
  let rafSync = null;
  let enterBtnObs = null;
  let tpWrapObs = null;

  function jadwalkanSinkron() {
    if (rafSync) return;
    rafSync = requestAnimationFrame(function () {
      rafSync = null;
      pasangToggleBlokTPMobile();
      sinkronBreadcrumbPetualangan();
      sinkronTampilanMyWorldHP();
    });
  }

  function pasangHookDinamis() {
    if (typeof window.pbRenderKontenOverlay === "function" && !window.pbRenderKontenOverlay._mobHooked) {
      const origPb = window.pbRenderKontenOverlay;
      window.pbRenderKontenOverlay = function () {
        const r = origPb.apply(this, arguments);
        sinkronBreadcrumbPetualangan();
        return r;
      };
      window.pbRenderKontenOverlay._mobHooked = true;
    }

    if (typeof window.perbaruiBarStaminaHUD === "function" && !window.perbaruiBarStaminaHUD._mobHooked) {
      const origSt = window.perbaruiBarStaminaHUD;
      window.perbaruiBarStaminaHUD = function () {
        const r = origSt.apply(this, arguments);
        sinkronTampilanMyWorldHP();
        return r;
      };
      window.perbaruiBarStaminaHUD._mobHooked = true;
    }

    if (typeof window.perbaruiOrientasiTampilanMyWorld === "function" && !window.perbaruiOrientasiTampilanMyWorld._mobHooked) {
      const origOri = window.perbaruiOrientasiTampilanMyWorld;
      window.perbaruiOrientasiTampilanMyWorld = function () {
        const r = origOri.apply(this, arguments);
        setTimeout(sinkronTampilanMyWorldHP, 60);
        return r;
      };
      window.perbaruiOrientasiTampilanMyWorld._mobHooked = true;
    }
  }

  function pasangObserverTerarah() {
    // 1. Pantau HANYA tombol masuk zona di My World (bukan seluruh halaman)
    const enterBtn = document.getElementById("btn-myworld-enter-now");
    if (enterBtn && !enterBtn._mobObserved) {
      enterBtn._mobObserved = true;
      if (enterBtnObs) enterBtnObs.disconnect();
      enterBtnObs = new MutationObserver(sinkronTampilanMyWorldHP);
      enterBtnObs.observe(enterBtn, { attributes: true, attributeFilter: ["style"] });
    }

    // 2. Pantau HANYA panel TP saat kontennya dirender ulang
    const tpWrap = document.getElementById("page-cakupan-panel-wrap");
    if (tpWrap && !tpWrap._mobObserved) {
      tpWrap._mobObserved = true;
      if (tpWrapObs) tpWrapObs.disconnect();
      tpWrapObs = new MutationObserver(pasangToggleBlokTPMobile);
      tpWrapObs.observe(tpWrap, { childList: true });
    }
  }

  function init() {
    pasangCssMobileOptimizer();
    setTimeout(pasangCssMobileOptimizer, 250);
    setTimeout(pasangCssMobileOptimizer, 900);

    pasangHookDinamis();
    pasangObserverTerarah();

    // Pantau HANYA child langsung & class pada document.body (TANPA subtree & TANPA style global)
    const bodyObs = new MutationObserver(function () {
      pasangHookDinamis();
      pasangObserverTerarah();
      jadwalkanSinkron();
    });
    bodyObs.observe(document.body, {
      childList: true,
      attributes: true,
      attributeFilter: ["class"]
    });

    // Pantau penambahan panel TP di dalam #main-editor-wrapper (direct child saja)
    const editorWrap = document.getElementById("main-editor-wrapper");
    if (editorWrap) {
      const edObs = new MutationObserver(function () {
        pasangObserverTerarah();
        pasangToggleBlokTPMobile();
      });
      edObs.observe(editorWrap, { childList: true });
    }

    // Auto-scroll breadcrumb Kartu TP saat user menavigasi di dalam overlay
    document.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("#petualangan-belajar-overlay")) {
        setTimeout(sinkronBreadcrumbPetualangan, 40);
      }
    });

    window.addEventListener("mrd:blocks-updated", jadwalkanSinkron);
    window.addEventListener("resize", jadwalkanSinkron);
    jadwalkanSinkron();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();