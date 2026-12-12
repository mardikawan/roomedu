/* =========================================================================
   MODUL MANAJEMEN HALAMAN (PAGES 10 TINGKAT), SIDEBAR DRAWER KIRI,
   PENCARIAN HALAMAN (GO TO PAGE), & BREADCRUMB INTERAKTIF
   ========================================================================= */

window.pagesData = window.pagesData || [];
window.babAktif = window.babAktif || (new URLSearchParams(window.location.search).get('bab') || "home");

// 1. Inisialisasi Data Default jika Database Kosong (Bersih untuk Guru Baru)
window.inisialisasiDataPagesDefault = function() {
    let aktifGuru = window.guruAktif || sessionStorage.getItem("username") || "mahardika";
    if (aktifGuru === "mahardika") {
        window.pagesData = [
            { title: "HOME", slug: "home", level: 0, hidden: false, isLockedHidden: false },
            { title: "Kelas X", slug: "kelas-x", level: 0, hidden: false, isLockedHidden: false },
            { title: "Kelas XI", slug: "kelas-xi", level: 0, hidden: false, isLockedHidden: false },
            { title: "Kelas XII", slug: "kelas-xii", level: 0, hidden: false, isLockedHidden: false },
            { title: "TKA Biologi", slug: "tka-biologi", level: 0, hidden: false, isLockedHidden: false },
            { title: "Olimpiade", slug: "olimpiade", level: 0, hidden: false, isLockedHidden: false },
            { title: "Hidden", slug: "hidden", level: 0, hidden: true, isLockedHidden: true }
        ];
    } else {
        window.pagesData = [
            { title: "HOME", slug: "home", level: 0, hidden: false, isLockedHidden: false },
            { title: "Hidden", slug: "hidden", level: 0, hidden: true, isLockedHidden: true }
        ];
    }
    if (typeof window.simpanPagesKeDB === "function") {
        window.simpanPagesKeDB();
    }
};

// 2. Pengunci Posisi Room "Hidden" (Selalu Hidden & Selalu Paling Akhir)
window.pastikanRoomHiddenTerkunci = function() {
    if (!Array.isArray(window.pagesData)) window.pagesData = [];

    window.pagesData.forEach(function(p) {
        if (typeof p.level !== "number") p.level = parseInt(p.level) || 0;
        if (p.level < 0) p.level = 0;
        if (p.level > 9) p.level = 9;
        if (typeof p.hidden !== "boolean") p.hidden = Boolean(p.hidden);
    });

    let hiddenIdx = window.pagesData.findIndex(function(p) {
        return p.isLockedHidden === true || (p.level === 0 && (p.slug === "hidden" || (p.title && p.title.trim().toLowerCase() === "hidden")));
    });

    if (hiddenIdx === -1) {
        window.pagesData.push({
            title: "Hidden",
            slug: "hidden",
            level: 0,
            hidden: true,
            isLockedHidden: true
        });
        hiddenIdx = window.pagesData.length - 1;
    }

    window.pagesData[hiddenIdx].level = 0;
    window.pagesData[hiddenIdx].hidden = true;
    window.pagesData[hiddenIdx].isLockedHidden = true;
    if (!window.pagesData[hiddenIdx].title) window.pagesData[hiddenIdx].title = "Hidden";
    if (!window.pagesData[hiddenIdx].slug) window.pagesData[hiddenIdx].slug = "hidden";

    window.pagesData.forEach(function(p, idx) {
        if (idx !== hiddenIdx) p.isLockedHidden = false;
    });

    let endHiddenIdx = hiddenIdx + 1;
    while (endHiddenIdx < window.pagesData.length && window.pagesData[endHiddenIdx].level > 0) {
        endHiddenIdx++;
    }

    if (endHiddenIdx < window.pagesData.length) {
        let hiddenBranch = window.pagesData.splice(hiddenIdx, endHiddenIdx - hiddenIdx);
        window.pagesData.push.apply(window.pagesData, hiddenBranch);
    }

    if (window.pagesData.length > 0 && window.pagesData[0].level !== 0) {
        window.pagesData[0].level = 0;
    }
};

// 3. Fungsi Pembantu Pembuat Slug URL Unik
window.buatSlugUnik = function(judul, excludeIndex) {
    let baseSlug = (judul || "room")
        .toString()
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
    if (!baseSlug) baseSlug = "room";

    let slugFinal = baseSlug;
    let counter = 2;
    while (window.pagesData.some(function(p, idx) { return idx !== excludeIndex && p.slug === slugFinal; })) {
        slugFinal = baseSlug + "-" + counter;
        counter++;
    }
    return slugFinal;
};

// 4. Hitung Rentang Cabang (Induk beserta seluruh Sub-Room di bawahnya)
window.ambilRentangCabangPage = function(startIndex) {
    if (!window.pagesData[startIndex]) return { start: startIndex, end: startIndex, count: 0 };
    let baseLevel = window.pagesData[startIndex].level;
    let endIndex = startIndex + 1;
    while (endIndex < window.pagesData.length && window.pagesData[endIndex].level > baseLevel) {
        endIndex++;
    }
    return { start: startIndex, end: endIndex, count: endIndex - startIndex };
};

// 4.5 Mesin Navigasi SPA (Isolasi Penuh Antar-Room)
window.navigasiHalaman = function(e, slug) {
    if (e) e.preventDefault();
    let currentRoom = window.babAktif || "home";
    if (currentRoom === slug) return;

    let container = document.getElementById('blocks-container');
    let domRoom = container ? container.getAttribute('data-active-room') : '';
    if (window.typingTimer) {
        clearTimeout(window.typingTimer);
        window.typingTimer = null;
        if (!window.isLoadingRoom && domRoom === currentRoom && typeof window.simpanKeDB === 'function') {
            window.simpanKeDB(currentRoom);
        }
    }

    window.babAktif = slug;
    let guruParam = (window.guruAktif && window.guruAktif !== "mahardika") ? "guru=" + encodeURIComponent(window.guruAktif) + "&" : "";
    window.history.pushState({ bab: slug }, "", "index.html?" + guruParam + "bab=" + encodeURIComponent(slug));

    document.querySelectorAll('#dynamic-navbar a').forEach(function(a) { a.classList.remove('active'); });
    let activeLink = document.querySelector('#dynamic-navbar a[href*="bab=' + slug + '"]');
    if (activeLink) activeLink.classList.add('active');

    if (typeof window.muatKontenHalaman === 'function') {
        window.muatKontenHalaman(slug);
    }
    window.closeDropdowns();
};

window.addEventListener('popstate', function() {
    if (window.isStrictUjianActive) {
        try {
            window.history.pushState({ inExamLocked: true, t: Date.now() }, "", window.location.href);
        } catch (err) {}
        if (typeof window.tampilkanToastAmanUjian === "function") {
            window.tampilkanToastAmanUjian("🔒 Tombol Kembali dikunci selama ujian berlangsung. Selesaikan ujian untuk keluar.");
        }
        return;
    }

    let currentRoom = window.babAktif || "home";
    let container = document.getElementById('blocks-container');
    let domRoom = container ? container.getAttribute('data-active-room') : '';

    if (window.typingTimer) {
        clearTimeout(window.typingTimer);
        window.typingTimer = null;
        if (!window.isLoadingRoom && domRoom === currentRoom && typeof window.simpanKeDB === 'function') {
            window.simpanKeDB(currentRoom);
        }
    }

    let uParams = new URLSearchParams(window.location.search);
    let backSlug = uParams.get('bab') || "home";
    window.babAktif = backSlug;

    if (typeof window.muatKontenHalaman === 'function') window.muatKontenHalaman(backSlug);

    document.querySelectorAll('#dynamic-navbar a').forEach(function(a) { a.classList.remove('active'); });
    let activeLink = document.querySelector('#dynamic-navbar a[href*="bab=' + backSlug + '"]');
    if (activeLink) activeLink.classList.add('active');
});

// 5. Render Sidebar Kiri Ruang Belajar (Drawer 3 Garis + Accordion hingga 10 Tingkat)
window._navTreeRootNodes = [];
window._navNodeBySlug = {};
window._drawerExpandedSlugs = new Set();

window.apakahPerangkatLaptopDrawer = function() {
    let ua = navigator.userAgent || '';
    let isMobileOrTablet = /Android|iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return !isMobileOrTablet && window.innerWidth >= 960;
};

window.terapkanLebarPanelKiriLaptop = function() {
    let nav = document.getElementById('main-nav');
    if (!nav) return;

    if (window.apakahPerangkatLaptopDrawer()) {
        let lebarTarget = Math.min(292, Math.round(window.innerWidth * 0.24));
        nav.style.setProperty('width', lebarTarget + 'px', 'important');
        nav.style.setProperty('max-width', lebarTarget + 'px', 'important');
        nav.style.removeProperty('min-width');
        nav.classList.add('is-laptop-wide-drawer');
    } else {
        nav.style.removeProperty('width');
        nav.style.removeProperty('max-width');
        nav.style.removeProperty('min-width');
        nav.classList.remove('is-laptop-wide-drawer');
    }
};

window.pasangPengaturanPanelKiri = function() {
    if (!document.getElementById('css-main-drawer-upgrade')) {
        let st = document.createElement('style');
        st.id = 'css-main-drawer-upgrade';
        st.textContent =
            'html.drawer-scroll-locked, body.drawer-scroll-locked { overflow: hidden !important; overscroll-behavior: none !important; }' +
            'aside#main-nav.main-left-drawer, aside#main-nav.main-left-drawer * { box-sizing: border-box !important; }' +
            'aside#main-nav.main-left-drawer { overscroll-behavior: contain !important; }' +
            'aside#main-nav.main-left-drawer .main-drawer-scroll {' +
                'overscroll-behavior: contain !important; -webkit-overflow-scrolling: touch;' +
                'width: 100% !important; max-width: 100% !important; overflow-x: hidden !important;' +
            '}' +
            'aside#main-nav.main-left-drawer #dynamic-navbar {' +
                'width: 100% !important; max-width: 100% !important; padding-right: 4px !important;' +
            '}' +
            'aside#main-nav.main-left-drawer .sub-menu-nav {' +
                'width: auto !important; max-width: 100% !important;' +
                'margin-left: 8px !important; margin-right: 0 !important;' +
                'padding-left: 8px !important; padding-right: 0 !important;' +
            '}' +
            'aside#main-nav.main-left-drawer .sub-menu-nav[data-sub-level="5"],' +
            'aside#main-nav.main-left-drawer .sub-menu-nav[data-sub-level="6"],' +
            'aside#main-nav.main-left-drawer .sub-menu-nav[data-sub-level="7"],' +
            'aside#main-nav.main-left-drawer .sub-menu-nav[data-sub-level="8"],' +
            'aside#main-nav.main-left-drawer .sub-menu-nav[data-sub-level="9"] {' +
                'margin-left: 5px !important; padding-left: 6px !important;' +
            '}' +
            'aside#main-nav.main-left-drawer li.drawer-nav-item {' +
                'width: 100% !important; max-width: 100% !important; min-width: 0 !important;' +
            '}' +
            'aside#main-nav.main-left-drawer .drawer-item-row {' +
                'display: flex !important; align-items: center !important; width: 100% !important; max-width: 100% !important; min-width: 0 !important; gap: 6px !important; padding-right: 2px !important;' +
            '}' +
            'aside#main-nav.main-left-drawer .drawer-nav-link {' +
                'flex: 1 1 0% !important; width: 0 !important; min-width: 0 !important;' +
                'white-space: normal !important; overflow-wrap: anywhere !important; word-break: break-word !important;' +
            '}' +
            'aside#main-nav.main-left-drawer .drawer-nav-link .drawer-link-txt {' +
                'display: block !important; white-space: normal !important; overflow-wrap: anywhere !important;' +
            '}' +
            'aside#main-nav.main-left-drawer .drawer-expand-btn {' +
                'flex: 0 0 auto !important; width: 28px !important; min-width: 28px !important; height: 28px !important;' +
                'margin-right: 2px !important; display: inline-flex !important; align-items: center !important; justify-content: center !important;' +
            '}' +
            '#main-nav-backdrop { overscroll-behavior: none !important; touch-action: none !important; }' +
            'aside#main-nav.main-left-drawer.is-laptop-wide-drawer:not(.is-open) {' +
                'left: 0 !important;' +
                'transform: translateX(-115%) !important;' +
                'visibility: hidden !important;' +
                'pointer-events: none !important;' +
            '}' +
            'aside#main-nav.main-left-drawer.is-laptop-wide-drawer.is-open {' +
                'left: 0 !important;' +
                'transform: translateX(0) !important;' +
                'visibility: visible !important;' +
                'pointer-events: auto !important;' +
            '}';
        document.head.appendChild(st);
    }

    window.terapkanLebarPanelKiriLaptop();
    if (!window._drawerResizeBound) {
        window._drawerResizeBound = true;
        window.addEventListener('resize', window.terapkanLebarPanelKiriLaptop);
    }

    if (!window._drawerScrollLockBound) {
        window._drawerScrollLockBound = true;
        let lastTouchY = 0;

        document.addEventListener('wheel', function(e) {
            let navEl = document.getElementById('main-nav');
            if (!navEl || !navEl.classList.contains('is-open')) return;

            let scrollBox = (e.target && e.target.closest) ? e.target.closest('#main-nav .main-drawer-scroll') : null;
            if (!scrollBox) {
                e.preventDefault();
                return;
            }

            let canScroll = scrollBox.scrollHeight > scrollBox.clientHeight + 1;
            if (!canScroll) {
                e.preventDefault();
                return;
            }

            let atTop = scrollBox.scrollTop <= 0 && e.deltaY < 0;
            let atBottom = (scrollBox.scrollTop + scrollBox.clientHeight >= scrollBox.scrollHeight - 1) && e.deltaY > 0;
            if (atTop || atBottom) {
                e.preventDefault();
            }
        }, { passive: false, capture: true });

        document.addEventListener('touchstart', function(e) {
            if (e.touches && e.touches.length === 1) {
                lastTouchY = e.touches[0].clientY;
            }
        }, { passive: true, capture: true });

        document.addEventListener('touchmove', function(e) {
            let navEl = document.getElementById('main-nav');
            if (!navEl || !navEl.classList.contains('is-open')) return;
            if (!e.touches || e.touches.length !== 1) return;

            let scrollBox = (e.target && e.target.closest) ? e.target.closest('#main-nav .main-drawer-scroll') : null;
            if (!scrollBox) {
                e.preventDefault();
                return;
            }

            let curY = e.touches[0].clientY;
            let dy = curY - lastTouchY;
            lastTouchY = curY;

            let canScroll = scrollBox.scrollHeight > scrollBox.clientHeight + 1;
            if (!canScroll) {
                e.preventDefault();
                return;
            }

            let atTop = scrollBox.scrollTop <= 0 && dy > 0;
            let atBottom = (scrollBox.scrollTop + scrollBox.clientHeight >= scrollBox.scrollHeight - 1) && dy < 0;
            if (atTop || atBottom) {
                e.preventDefault();
            }
        }, { passive: false, capture: true });
    }
};

window.toggleMainSidebarNav = function(forceOpen) {
    window.pasangPengaturanPanelKiri();
    let nav = document.getElementById('main-nav');
    let bd = document.getElementById('main-nav-backdrop');
    let btn = document.getElementById('btn-toggle-main-sidebar');
    if (!nav) return;

    let willOpen = (typeof forceOpen === 'boolean') ? forceOpen : !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', willOpen);
    if (bd) bd.classList.toggle('is-open', willOpen);
    if (btn) btn.classList.toggle('is-open', willOpen);

    document.documentElement.classList.toggle('drawer-scroll-locked', willOpen);
    document.body.classList.toggle('drawer-scroll-locked', willOpen);

    if (willOpen && typeof window.tutupMenuHeaderMore === 'function') {
        window.tutupMenuHeaderMore();
    }
};

document.addEventListener('DOMContentLoaded', window.pasangPengaturanPanelKiri);

window.closeDropdowns = function() {
    window.toggleMainSidebarNav(false);
    let portal = document.getElementById('mobile-nav-dropdown-portal');
    let backdrop = document.getElementById('mobile-nav-dropdown-backdrop');
    if (portal) portal.style.display = 'none';
    if (backdrop) backdrop.style.display = 'none';
};

window.ambilAnakVisibleNav = function(node) {
    if (!node || !Array.isArray(node.children)) return [];
    let isAdminEdit = (typeof window.isAdminSession === 'function' && window.isAdminSession()) &&
        (document.body.classList.contains('mode-edit-aktif') || document.documentElement.classList.contains('force-edit-mode'));
    return node.children.filter(function(child) {
        return isAdminEdit || !child.effectiveHidden;
    });
};

window.apakahCabangMemuatSlugAktif = function(node, targetSlug) {
    if (!node || !targetSlug) return false;
    if (node.slug === targetSlug) return true;
    let kids = node.children || [];
    for (let i = 0; i < kids.length; i++) {
        if (window.apakahCabangMemuatSlugAktif(kids[i], targetSlug)) return true;
    }
    return false;
};

window.renderDynamicNavbar = function() {
    window.pastikanRoomHiddenTerkunci();

    let container = document.getElementById("dynamic-pages-container");
    let navUl = document.getElementById("dynamic-navbar");
    if (!container || !navUl) return;

    let staticHomeLink = navUl.querySelector('li.is-home-fallback > a');
    let hasDynamicHome = window.pagesData.some(function(p) { return p.slug === "home"; });
    if (staticHomeLink && staticHomeLink.parentElement) {
        staticHomeLink.parentElement.style.display = hasDynamicHome ? "none" : "";
        staticHomeLink.onclick = function(e) { window.klikMenuNavbar(e, 'home', staticHomeLink); };
    }

    let rootNodes = [];
    let stack = [];
    let nodeMap = {};

    window.pagesData.forEach(function(page, idx) {
        let node = {
            title: page.title,
            slug: page.slug,
            level: page.level,
            hidden: Boolean(page.hidden),
            isLockedHidden: Boolean(page.isLockedHidden),
            index: idx,
            children: [],
            effectiveHidden: Boolean(page.hidden) || Boolean(page.isLockedHidden)
        };
        nodeMap[node.slug] = node;

        while (stack.length > 0 && stack[stack.length - 1].level >= node.level) { stack.pop(); }

        if (stack.length === 0) {
            rootNodes.push(node);
        } else {
            let parentNode = stack[stack.length - 1];
            if (parentNode.effectiveHidden) node.effectiveHidden = true;
            parentNode.children.push(node);
        }
        stack.push(node);
    });

    window._navTreeRootNodes = rootNodes;
    window._navNodeBySlug = nodeMap;

    let aktifSlug = window.babAktif || "home";

    function cetakMenuHTML(nodes) {
        let html = "";
        nodes.forEach(function(node) {
            let visibleChildren = window.ambilAnakVisibleNav(node);
            let hasChildren = visibleChildren.length > 0;
            let isActive = (node.slug === aktifSlug);
            let containsActive = hasChildren && !isActive && window.apakahCabangMemuatSlugAktif(node, aktifSlug);
            let isExpanded = hasChildren && (window._drawerExpandedSlugs.has(node.slug) || containsActive);

            let liClasses = ["drawer-nav-item"];
            if (node.effectiveHidden) liClasses.push("hidden-nav-item");
            if (hasChildren) liClasses.push("has-sub");
            if (isExpanded) liClasses.push("is-expanded");
            if (node.isLockedHidden) liClasses.push("locked-hidden-nav-item");

            let aClasses = ["drawer-nav-link"];
            if (node.effectiveHidden) aClasses.push("hidden-nav-link");
            if (isActive) aClasses.push("active");

            let labelTitle = node.title;
            if (node.level === 0 && node.slug === "home" && labelTitle.indexOf("🏠") === -1) labelTitle = "🏠 " + labelTitle;
            else if (node.isLockedHidden && labelTitle.indexOf("🔒") === -1) labelTitle = "🔒 " + labelTitle;

            let safeSlug = String(node.slug || "").replace(/'/g, "\\'");

            html += '<li class="' + liClasses.join(" ") + '" data-level="' + node.level + '" data-slug="' + safeSlug + '">';
            html += '  <div class="drawer-item-row">';
            html += '    <a href="index.html?bab=' + encodeURIComponent(node.slug) + '" class="' + aClasses.join(" ") + '" onclick="window.klikMenuNavbar(event, \'' + safeSlug + '\', this)">';
            html += '      <span class="drawer-link-txt">' + labelTitle + '</span>';
            html += '    </a>';
            if (hasChildren) {
                html += '    <button type="button" class="drawer-expand-btn" onclick="window.toggleSubMenuSidebar(event, \'' + safeSlug + '\', this)" title="Buka / Tutup Sub-Ruang" aria-expanded="' + (isExpanded ? 'true' : 'false') + '">' + (isExpanded ? '▾' : '▸') + '</button>';
            }
            html += '  </div>';

            if (hasChildren) {
                html += '  <ul class="sub-menu-nav' + (isExpanded ? ' open-sub' : '') + '" data-sub-level="' + (node.level + 1) + '">';
                html += cetakMenuHTML(node.children);
                html += '  </ul>';
            }
            html += '</li>';
        });
        return html;
    }

    let isDaftarIsiAktif = (aktifSlug === "daftar-isi");
    let itemDaftarIsiHtml =
        '<li class="drawer-nav-item is-daftar-isi-fixed" data-level="0" data-slug="daftar-isi">' +
            '<div class="drawer-item-row">' +
                '<a href="index.html?bab=daftar-isi" class="drawer-nav-link' + (isDaftarIsiAktif ? ' active' : '') + '" onclick="window.klikMenuNavbar(event, \'daftar-isi\', this)">' +
                    '<span class="drawer-link-txt">📑 Daftar Isi</span>' +
                '</a>' +
            '</div>' +
        '</li>';

    container.innerHTML = itemDaftarIsiHtml + cetakMenuHTML(rootNodes);

    // Sinkronkan isi halaman putih Daftar Isi secara otomatis jika sedang dibuka
    if (window.babAktif === "daftar-isi" && typeof window.renderHalamanDaftarIsi === "function") {
        window.renderHalamanDaftarIsi();
    }
};

window.klikMenuNavbar = function(e, slug) {
    if (e) e.preventDefault();
    window.navigasiHalaman(e, slug);
    window.toggleMainSidebarNav(false);
};

window.toggleSubMenuSidebar = function(e, slug, btnEl) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    let li = btnEl ? btnEl.closest('li.drawer-nav-item') : null;
    if (!li) return;
    let subUl = li.querySelector(':scope > ul.sub-menu-nav');
    let willExpand = !li.classList.contains('is-expanded');

    li.classList.toggle('is-expanded', willExpand);
    if (subUl) subUl.classList.toggle('open-sub', willExpand);
    if (btnEl) {
        btnEl.innerText = willExpand ? '▾' : '▸';
        btnEl.setAttribute('aria-expanded', willExpand ? 'true' : 'false');
    }

    if (willExpand) window._drawerExpandedSlugs.add(slug);
    else window._drawerExpandedSlugs.delete(slug);
};

/* =========================================================
   FITUR CARI PAGE & GO TO PAGE DI SIDEBAR KIRI (ATAS HOME)
   ========================================================= */
window._hasilCariPageSidebar = [];

window.bangunIndeksCariPageSidebar = function() {
    let list = Array.isArray(window.pagesData) ? window.pagesData : [];
    let isAdminEdit = (typeof window.isAdminSession === 'function' && window.isAdminSession()) &&
        (document.body.classList.contains('mode-edit-aktif') || document.documentElement.classList.contains('force-edit-mode'));

    let hasil = [];
    let stack = [];

    list.forEach(function(page) {
        if (!page || !page.slug) return;
        let lvl = Number(page.level) || 0;
        while (stack.length > 0 && stack[stack.length - 1].level >= lvl) {
            stack.pop();
        }
        let parentHidden = stack.some(function(s) { return s.effectiveHidden; });
        let effHidden = parentHidden || Boolean(page.hidden) || Boolean(page.isLockedHidden);
        let pathTitles = stack.map(function(s) { return s.title; });

        stack.push({ title: page.title || page.slug, level: lvl, effectiveHidden: effHidden });

        if (!isAdminEdit && effHidden) return;

        hasil.push({
            title: String(page.title || page.slug),
            slug: String(page.slug),
            path: pathTitles.join(' › '),
            hidden: effHidden,
            tpKode: ''
        });
    });

    // Gabungkan indeks seluruh kode TP (4.1, 4.2, dst.) agar langsung bisa dicari di Daftar Isi
    if (typeof window.ckAmbilIndeksSemuaTPGlobal === 'function') {
        window.ckAmbilIndeksSemuaTPGlobal(isAdminEdit).forEach(function(tp) {
            let jalur = [tp.kelasTitle, tp.babTitle, tp.subTitle].filter(Boolean).join(' › ');
            hasil.push({
                title: tp.kode + ' — ' + tp.teks,
                slug: tp.slug,
                path: jalur,
                hidden: Boolean(tp.hidden),
                tpKode: tp.kode
            });
        });
    }

    return hasil;
};

window.cariPageSidebar = function(keywordRaw) {
    let boxRes = document.getElementById('sidebar-page-search-results');
    let btnClr = document.getElementById('btn-clear-page-search');
    if (!boxRes) return;

    let q = String(keywordRaw || '').trim().toLowerCase();
    if (btnClr) btnClr.style.display = q ? 'inline-flex' : 'none';

    if (!q) {
        window._hasilCariPageSidebar = [];
        boxRes.style.display = 'none';
        boxRes.innerHTML = '';
        return;
    }

    let semua = window.bangunIndeksCariPageSidebar();
    let kataKunci = q.split(/\s+/).filter(Boolean);

    let cocok = semua.filter(function(item) {
        let gabung = (item.title + ' ' + item.path + ' ' + item.slug + ' ' + (item.tpKode || '')).toLowerCase();
        return kataKunci.every(function(k) { return gabung.indexOf(k) !== -1; });
    });

    cocok.sort(function(a, b) {
        let aExact = (a.tpKode && a.tpKode.toLowerCase() === q) ? 0 : 1;
        let bExact = (b.tpKode && b.tpKode.toLowerCase() === q) ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
        let aStart = a.title.toLowerCase().indexOf(q) === 0 ? 0 : 1;
        let bStart = b.title.toLowerCase().indexOf(q) === 0 ? 0 : 1;
        if (aStart !== bStart) return aStart - bStart;
        return a.title.localeCompare(b.title, 'id');
    });

    window._hasilCariPageSidebar = cocok.slice(0, 30);

    if (window._hasilCariPageSidebar.length === 0) {
        boxRes.innerHTML = '<div class="drawer-search-empty">Halaman / Kode TP tidak ditemukan.</div>';
        boxRes.style.display = 'block';
        return;
    }

    let html = '';
    window._hasilCariPageSidebar.forEach(function(it) {
        let safeSlug = it.slug.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        let safeKode = String(it.tpKode || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        let safeTitle = it.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        let safePath = it.path.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        let badgeHidden = it.hidden ? ' <span class="drawer-search-lock">🔒</span>' : '';

        html += '<button type="button" class="drawer-search-hit" onclick="window.bukaPageDariPencarian(\'' + safeSlug + '\', \'' + safeKode + '\')">' +
            '<div class="drawer-search-hit-info">' +
                '<div class="drawer-search-hit-title">' + safeTitle + badgeHidden + '</div>' +
                (safePath ? '<div class="drawer-search-hit-path">' + safePath + '</div>' : '') +
            '</div>' +
            '<span class="drawer-search-go-pill">GO ➔</span>' +
        '</button>';
    });

    boxRes.innerHTML = html;
    boxRes.style.display = 'block';
};

window.bukaPageDariPencarian = function(slug, tpKode) {
    if (!slug) return;
    window.resetCariPageSidebar();
    window.navigasiHalaman(null, slug);
    window.toggleMainSidebarNav(false);
    if (tpKode && typeof window.a4GulirKeBlokKodeTP === 'function') {
        setTimeout(function() { window.a4GulirKeBlokKodeTP(tpKode); }, 350);
    }
};

window.resetCariPageSidebar = function() {
    let inp = document.getElementById('sidebar-page-search-input');
    let boxRes = document.getElementById('sidebar-page-search-results');
    let btnClr = document.getElementById('btn-clear-page-search');
    if (inp) inp.value = '';
    if (boxRes) {
        boxRes.innerHTML = '';
        boxRes.style.display = 'none';
    }
    if (btnClr) btnClr.style.display = 'none';
    window._hasilCariPageSidebar = [];
};

window.handleKeyCariPageSidebar = function(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        if (window._hasilCariPageSidebar && window._hasilCariPageSidebar.length > 0) {
            window.bukaPageDariPencarian(window._hasilCariPageSidebar[0].slug);
        }
    } else if (e.key === 'Escape') {
        e.stopPropagation();
        window.resetCariPageSidebar();
    }
};

document.addEventListener("keydown", function(e) {
    if (e.key === "Escape") {
        let nav = document.getElementById("main-nav");
        if (nav && nav.classList.contains("is-open")) {
            window.toggleMainSidebarNav(false);
        }
    }
});

// 7. Render & Operasi di Dalam Modal "⚙️ Pages"
let dragSourcePageIndex = null;

window.pasangCssWarnaLevelPages = function() {
    if (document.getElementById("css-pages-level-colors")) return;
    let st = document.createElement("style");
    st.id = "css-pages-level-colors";
    st.textContent =
        '#modal-pages > .modal-box { width: 820px !important; max-width: 94vw !important; }' +
        '#modal-pages .modal-body { overflow-x: hidden !important; }' +
        '#sortable-list > li.page-item-card {' +
            'color: #0f172a !important; display: flex !important; align-items: center !important;' +
            'justify-content: space-between !important; gap: 10px !important; padding: 8px 10px !important;' +
            'transition: filter 0.15s ease; box-sizing: border-box !important;' +
        '}' +
        '#sortable-list > li.page-item-card .page-item-left {' +
            'display: flex !important; align-items: center !important; gap: 8px !important;' +
            'flex: 1 1 auto !important; min-width: 0 !important;' +
        '}' +
        '#sortable-list > li.page-item-card .page-drag-handle { color: #334155 !important; flex-shrink: 0 !important; }' +
        '.page-title-stack { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; justify-content: center; }' +
        '#sortable-list > li.page-item-card .page-title-input {' +
            'width: 100% !important; min-width: 0 !important; padding: 1px 4px !important; margin: 0 !important;' +
            'background: transparent !important; color: #0f172a !important; font-weight: 700 !important;' +
            'font-size: 13px !important; line-height: 1.25 !important; border: none !important; border-radius: 4px !important;' +
            'box-sizing: border-box !important;' +
        '}' +
        '#sortable-list > li.page-item-card .page-title-input:focus { background: rgba(255, 255, 255, 0.92) !important; outline: 1px solid #38bdf8 !important; }' +
        '.page-level-meta {' +
            'margin-top: 6px; padding-top: 2px; border-top: 1px solid rgba(15, 23, 42, 0.2);' +
            'font-size: 9.5px; line-height: 1.15; font-weight: 700; color: #475569;' +
            'display: flex; align-items: center; gap: 6px; padding-left: 4px; letter-spacing: 0.2px;' +
        '}' +
        '.page-hidden-tag { color: #dc2626; font-weight: 800; }' +
        '#sortable-list > li.page-item-card .page-item-actions {' +
            'display: flex !important; align-items: center !important; gap: 5px !important; flex-shrink: 0 !important;' +
        '}' +
        '.page-go-btn {' +
            'height: 28px; padding: 0 10px; border: none; border-radius: 14px; background: #27ae60; color: #ffffff;' +
            'font-family: Poppins, sans-serif; font-size: 11px; font-weight: 800; white-space: nowrap;' +
            'cursor: pointer; display: inline-flex; align-items: center; gap: 3px; flex-shrink: 0;' +
        '}' +
        '.page-go-btn:hover { background: #1e8449; }' +
        '.page-move-stack { display: flex; flex-direction: column; gap: 2px; flex-shrink: 0; }' +
        '.page-move-btn {' +
            'width: 22px; height: 14px; padding: 0; border: 1px solid rgba(15, 23, 42, 0.18); border-radius: 4px;' +
            'background: rgba(255, 255, 255, 0.92); color: #334155; font-size: 9px; line-height: 1;' +
            'display: flex; align-items: center; justify-content: center; cursor: pointer;' +
        '}' +
        '.page-move-btn:hover { background: #0b3954; color: #ffffff; border-color: #0b3954; }' +
        '.page-sub-btn {' +
            'height: 28px; padding: 0 8px; border: 1px solid rgba(15, 23, 42, 0.16); border-radius: 6px;' +
            'background: rgba(255, 255, 255, 0.92); color: #0369a1; font-size: 11px; font-weight: 800;' +
            'white-space: nowrap; cursor: pointer; display: inline-flex; align-items: center;' +
        '}' +
        '.page-sub-btn:hover:not(:disabled) { background: #e0f2fe; border-color: #38bdf8; }' +
        '.page-sub-btn:disabled { opacity: 0.4; cursor: not-allowed; }' +
        '.page-more-btn {' +
            'width: 28px; height: 28px; padding: 0; border: 1px solid rgba(15, 23, 42, 0.16); border-radius: 6px;' +
            'background: rgba(255, 255, 255, 0.92); color: #334155; font-size: 16px; font-weight: 900;' +
            'line-height: 1; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;' +
        '}' +
        '.page-more-btn:hover { background: #0b3954; color: #ffffff; border-color: #0b3954; }' +
        '.page-collapse-btn {' +
            'width: 28px; height: 28px; padding: 0; border: 1px solid rgba(15, 23, 42, 0.16); border-radius: 6px;' +
            'background: rgba(255, 255, 255, 0.92); color: #0b3954; font-size: 13px; font-weight: 900;' +
            'line-height: 1; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;' +
        '}' +
        '.page-collapse-btn:hover { background: #0b3954; color: #ffffff; border-color: #0b3954; }' +
        '.page-collapse-btn.is-collapsed { background: #e0f2fe; color: #0369a1; border-color: #38bdf8; }' +
        '.page-collapse-spacer { width: 28px; height: 28px; display: inline-block; flex-shrink: 0; }' +
        '.page-collapsed-count { color: #0284c7; font-weight: 800; }' +
        '#pages-item-more-popover {' +
            'display: none; position: fixed; z-index: 1000250; min-width: 175px; background: #ffffff;' +
            'border: 1px solid #cbd5e1; border-radius: 10px; padding: 5px; box-shadow: 0 10px 28px rgba(15, 23, 42, 0.24);' +
            'flex-direction: column; gap: 3px; font-family: Poppins, sans-serif;' +
        '}' +
        '.pages-more-opt {' +
            'width: 100%; border: none; background: transparent; color: #1e293b; text-align: left;' +
            'padding: 8px 10px; border-radius: 7px; font-size: 12px; font-weight: 700; cursor: pointer;' +
            'display: flex; align-items: center; gap: 8px; white-space: nowrap;' +
        '}' +
        '.pages-more-opt:hover { background: #f1f5f9; }' +
        '.pages-more-opt.is-danger { color: #dc2626; }' +
        '.pages-more-opt.is-danger:hover { background: #fee2e2; }' +
        '#sortable-list > li.page-item-card[data-page-level="0"] { background: #ffffff !important; border: 1px solid #cbd5e1 !important; }' +
        '#sortable-list > li.page-item-card[data-page-level="1"] { background: #eef2f6 !important; border: 1px solid #cbd5e1 !important; }' +
        '#sortable-list > li.page-item-card[data-page-level="2"] { background: #cbd5e1 !important; border: 1px solid #94a3b8 !important; }' +
        '#sortable-list > li.page-item-card[data-page-level="3"] { background-color: #ffffff !important; background-image: radial-gradient(#cbd5e1 1.15px, transparent 1.15px) !important; background-size: 16px 16px !important; border: 1px solid #cbd5e1 !important; }' +
        '#sortable-list > li.page-item-card[data-page-level="4"] { background: #ffffff !important; border: 3px solid #111111 !important; }' +
        '#sortable-list > li.page-item-card[data-page-level="5"] { background: linear-gradient(90deg, #ffffff 0%, #ffffff 50%, #e5ebf2 50%, #e5ebf2 100%) !important; border: 1px solid #cbd5e1 !important; }' +
        '#sortable-list > li.page-item-card[data-page-level="6"] { background: linear-gradient(90deg, #ffffff 0%, #ffffff 50%, #cbd5e1 50%, #cbd5e1 100%) !important; border: 1px solid #94a3b8 !important; }' +
        '#sortable-list > li.page-item-card[data-page-level="7"] { background: repeating-linear-gradient(0deg, #ffffff 0px, #ffffff 6px, #cbd5e1 6px, #cbd5e1 8px) !important; border: 1px solid #94a3b8 !important; }' +
        '#sortable-list > li.page-item-card[data-page-level="8"] { background: repeating-linear-gradient(-45deg, #ffffff 0px, #ffffff 6px, #cbd5e1 6px, #cbd5e1 9px) !important; border: 1px solid #94a3b8 !important; }' +
        '#sortable-list > li.page-item-card[data-page-level="9"] { background: #fde047 !important; border: 1.5px solid #ca8a04 !important; }' +
        '#sortable-list > li.page-item-card.locked-hidden-card { border-style: dashed !important; border-color: #ef4444 !important; }';
    document.head.appendChild(st);
};

window._activePageMoreIdx = -1;

window.tutupMenuOpsiPage = function() {
    let pop = document.getElementById("pages-item-more-popover");
    if (pop) pop.style.display = "none";
    window._activePageMoreIdx = -1;
};

window.bukaMenuOpsiPage = function(e, idx, btnEl) {
    if (e) e.stopPropagation();
    let page = window.pagesData && window.pagesData[idx];
    if (!page || !btnEl) return;

    let pop = document.getElementById("pages-item-more-popover");
    if (!pop) {
        pop = document.createElement("div");
        pop.id = "pages-item-more-popover";
        document.body.appendChild(pop);
    }

    if (pop.style.display === "flex" && window._activePageMoreIdx === idx) {
        window.tutupMenuOpsiPage();
        return;
    }

    let isLockedHidden = Boolean(page.isLockedHidden);
    let isHome = (Number(page.level) === 0 && page.slug === "home");
    let labelMata = isLockedHidden
        ? "🔒 Terkunci (Hidden)"
        : (page.hidden ? "👁️ Tampilkan di Menu" : "🚫 Sembunyikan");

    let html = '<button type="button" class="pages-more-opt" onclick="window.tutupMenuOpsiPage(); window.toggleVisibilitasHalaman(' + idx + ')">' + labelMata + '</button>';
    if (!isLockedHidden && !isHome) {
        html += '<button type="button" class="pages-more-opt is-danger" onclick="window.tutupMenuOpsiPage(); window.hapusHalaman(' + idx + ')">🗑️ Hapus Halaman</button>';
    }

    pop.innerHTML = html;
    pop.style.display = "flex";
    window._activePageMoreIdx = idx;

    let rect = btnEl.getBoundingClientRect();
    let pw = pop.offsetWidth || 180;
    let ph = pop.offsetHeight || 80;
    let leftPos = Math.max(8, Math.min(window.innerWidth - pw - 8, rect.right - pw));
    let topPos = rect.bottom + 5;
    if (topPos + ph > window.innerHeight - 10) {
        topPos = Math.max(8, rect.top - ph - 5);
    }
    pop.style.left = Math.round(leftPos) + "px";
    pop.style.top = Math.round(topPos) + "px";
};

if (!window._pagesMoreCloseBound) {
    window._pagesMoreCloseBound = true;
    document.addEventListener("pointerdown", function(e) {
        if (!e.target.closest("#pages-item-more-popover") && !e.target.closest(".page-more-btn")) {
            window.tutupMenuOpsiPage();
        }
    }, true);
    document.addEventListener("scroll", function() {
        if (window._activePageMoreIdx !== -1) window.tutupMenuOpsiPage();
    }, true);
}

window._expandedModalPageSlugs = window._expandedModalPageSlugs || new Set();

window.toggleCollapseModalPage = function(e, pageKey) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    if (!pageKey) return;
    if (window._expandedModalPageSlugs.has(pageKey)) {
        window._expandedModalPageSlugs.delete(pageKey);
    } else {
        window._expandedModalPageSlugs.add(pageKey);
    }
    let modalBody = document.querySelector("#modal-pages .modal-body");
    let prevScroll = modalBody ? modalBody.scrollTop : 0;
    window.renderModalPages();
    if (modalBody) modalBody.scrollTop = prevScroll;
};

window.renderModalPages = function() {
    window.pasangCssWarnaLevelPages();
    if (typeof window.pasangTombolImportHierarkiPages === "function") {
        window.pasangTombolImportHierarkiPages();
    }
    window.tutupMenuOpsiPage();
    window.pastikanRoomHiddenTerkunci();
    let listEl = document.getElementById("sortable-list");
    if (!listEl) return;

    let html = "";
    let collapsedCutoffLevel = null;

    window.pagesData.forEach(function(page, idx) {
        let isLockedHidden = Boolean(page.isLockedHidden);
        let lvl = Math.max(0, Math.min(9, Number(page.level) || 0));

        if (collapsedCutoffLevel !== null) {
            if (lvl > collapsedCutoffLevel) return;
            collapsedCutoffLevel = null;
        }

        let nextItem = window.pagesData[idx + 1];
        let nextLvl = nextItem ? Math.max(0, Math.min(9, Number(nextItem.level) || 0)) : -1;
        let hasSubPages = (nextLvl > lvl);

        let pageKey = page.slug || ("idx_" + idx);
        let isCollapsed = hasSubPages && !window._expandedModalPageSlugs.has(pageKey);
        let subCount = hasSubPages ? Math.max(0, window.ambilRentangCabangPage(idx).count - 1) : 0;

        if (isCollapsed) {
            collapsedCutoffLevel = lvl;
        }

        let indentPx = lvl * 24;
        let canAddSub = lvl < 9;

        let cardClass = "page-item-card" + (isLockedHidden ? " locked-hidden-card" : "");
        let levelLabel = lvl === 0 ? "Main (Lv.1)" : "Lv." + (lvl + 1);
        let hiddenTag = (page.hidden || isLockedHidden) ? '<span class="page-hidden-tag">• 🚫 Tersembunyi</span>' : "";
        let collapsedTag = isCollapsed ? '<span class="page-collapsed-count">• 📂 ' + subCount + ' sub tertutup</span>' : "";
        let safeSlug = String(page.slug || "").replace(/'/g, "\\'");
        let safeKey = String(pageKey).replace(/\\/g, "\\\\").replace(/'/g, "\\'");

        let dragGrip = !isLockedHidden
            ? 'onmousedown="this.closest(\'li\').setAttribute(\'draggable\', true)" onmouseup="this.closest(\'li\').setAttribute(\'draggable\', false)" onmouseleave="this.closest(\'li\').setAttribute(\'draggable\', false)"'
            : "";

        html += '<li class="' + cardClass + '" style="margin-left:' + indentPx + 'px;" draggable="false" data-page-index="' + idx + '" data-page-level="' + lvl + '" ondragstart="window.onPageDragStart(event, ' + idx + ')" ondragover="window.onPageDragOver(event)" ondrop="window.onPageDrop(event, ' + idx + ')">';
        html += '  <div class="page-item-left">';
        html += '    <span class="page-drag-handle" title="' + (isLockedHidden ? "Terkunci" : "Tarik titik ini untuk geser") + '" ' + dragGrip + '>' + (isLockedHidden ? "🔒" : "⋮⋮") + '</span>';
        html += '    <div class="page-title-stack">';
        html += '      <input type="text" class="page-title-input" value="' + (page.title || "").replace(/"/g, "&quot;") + '" ' + (isLockedHidden ? "readonly" : "") + ' onchange="window.ubahNamaHalaman(' + idx + ', this.value)">';
        html += '      <div class="page-level-meta"><span>' + levelLabel + '</span>' + hiddenTag + collapsedTag + '</div>';
        html += '    </div>';
        html += '  </div>';
        html += '  <div class="page-item-actions">';
        html += '    <button type="button" class="page-go-btn" onclick="window.navigasiHalaman(event, \'' + safeSlug + '\'); window.tutupModal(\'modal-pages\');" title="Langsung Buka Halaman Ini">GO 🚀</button>';
        if (!isLockedHidden) {
            html += '    <div class="page-move-stack">';
            html += '      <button type="button" class="page-move-btn" title="Geser Naik" onclick="window.geserUrutanHalaman(' + idx + ', -1)">▲</button>';
            html += '      <button type="button" class="page-move-btn" title="Geser Turun" onclick="window.geserUrutanHalaman(' + idx + ', 1)">▼</button>';
            html += '    </div>';
        }
        html += '    <button type="button" class="page-sub-btn" title="Tambah Sub-Room" ' + (!canAddSub ? "disabled" : "") + ' onclick="window.tambahSubHalaman(' + idx + ')">+Sub</button>';
        html += '    <button type="button" class="page-more-btn" title="Opsi Lain (Sembunyikan / Hapus)" onclick="window.bukaMenuOpsiPage(event, ' + idx + ', this)">⋮</button>';
        if (hasSubPages) {
            html += '    <button type="button" class="page-collapse-btn' + (isCollapsed ? ' is-collapsed' : '') + '" title="' + (isCollapsed ? ('Buka ' + subCount + ' sub-page') : ('Tutup ' + subCount + ' sub-page')) + '" onclick="window.toggleCollapseModalPage(event, \'' + safeKey + '\')">' + (isCollapsed ? '▸' : '▾') + '</button>';
        } else {
            html += '    <span class="page-collapse-spacer" aria-hidden="true"></span>';
        }
        html += '  </div>';
        html += '</li>';
    });
    listEl.innerHTML = html;
};

window.tambahHalamanBaru = function(levelTarget) {
    window.pastikanRoomHiddenTerkunci();
    let lvl = typeof levelTarget === "number" ? levelTarget : 0;
    let judulBaru = prompt("Masukkan nama Room utama baru:", "Room Baru");
    if (!judulBaru || !judulBaru.trim()) return;
    judulBaru = judulBaru.trim();

    let slugBaru = window.buatSlugUnik(judulBaru, -1);
    let newPage = {
        title: judulBaru,
        slug: slugBaru,
        level: lvl,
        hidden: false,
        isLockedHidden: false
    };

    let hiddenIdx = window.pagesData.findIndex(function(p) { return p.isLockedHidden === true; });
    if (hiddenIdx > -1) {
        window.pagesData.splice(hiddenIdx, 0, newPage);
    } else {
        window.pagesData.push(newPage);
    }

    window.renderModalPages();
    window.renderDynamicNavbar();
    if (typeof window.updateBreadcrumb === "function") window.updateBreadcrumb();
    if (typeof window.simpanPagesKeDB === "function") window.simpanPagesKeDB();
};

window.tambahSubHalaman = function(parentIndex) {
    let parentPage = window.pagesData[parentIndex];
    if (!parentPage) return;

    if (parentPage.level >= 9) {
        return alert("Maksimal kedalaman sub-room adalah 10 tingkat!");
    }

    let judulSub = prompt('Masukkan nama Sub-Room di bawah "' + parentPage.title + '":', "Sub Room Baru");
    if (!judulSub || !judulSub.trim()) return;
    judulSub = judulSub.trim();

    let slugSub = window.buatSlugUnik(judulSub, -1);
    let newSubPage = {
        title: judulSub,
        slug: slugSub,
        level: parentPage.level + 1,
        hidden: false,
        isLockedHidden: false
    };

    let branch = window.ambilRentangCabangPage(parentIndex);
    window.pagesData.splice(branch.end, 0, newSubPage);
    if (window._expandedModalPageSlugs) {
        window._expandedModalPageSlugs.add(parentPage.slug || ("idx_" + parentIndex));
    }

    window.renderModalPages();
    window.renderDynamicNavbar();
    if (typeof window.updateBreadcrumb === "function") window.updateBreadcrumb();
    if (typeof window.simpanPagesKeDB === "function") window.simpanPagesKeDB();
};

window.ubahNamaHalaman = function(index, judulBaru) {
    let page = window.pagesData[index];
    if (!page) return;
    if (page.isLockedHidden) {
        window.renderModalPages();
        return;
    }

    let bersih = (judulBaru || "").trim();
    if (!bersih) {
        alert("Nama room tidak boleh kosong!");
        window.renderModalPages();
        return;
    }

    page.title = bersih;
    if (page.slug !== "home") {
        page.slug = window.buatSlugUnik(bersih, index);
    }

    window.renderModalPages();
    window.renderDynamicNavbar();
    if (typeof window.updateBreadcrumb === "function") window.updateBreadcrumb();
    if (typeof window.simpanPagesKeDB === "function") window.simpanPagesKeDB();
};

window.toggleVisibilitasHalaman = function(index) {
    let page = window.pagesData[index];
    if (!page) return;

    if (page.isLockedHidden) {
        return alert("Room 'Hidden' dikunci khusus agar selalu tersembunyi dari menu siswa dan selalu berada di paling kanan menu Admin. Anda bebas menambahkan +Sub di bawahnya untuk materi/kuis tambahan yang diakses lewat tombol.");
    }

    page.hidden = !page.hidden;
    window.renderModalPages();
    window.renderDynamicNavbar();
    if (typeof window.simpanPagesKeDB === "function") window.simpanPagesKeDB();
};

window.geserUrutanHalaman = function(index, arah) {
    let page = window.pagesData[index];
    if (!page || page.isLockedHidden) return;

    let currentBranch = window.ambilRentangCabangPage(index);
    let targetLevel = page.level;

    if (arah === -1) {
        let prevIdx = -1;
        for (let i = index - 1; i >= 0; i--) {
            if (window.pagesData[i].level < targetLevel) break;
            if (window.pagesData[i].level === targetLevel) {
                prevIdx = i;
                break;
            }
        }
        if (prevIdx === -1) return;

        let movingItems = window.pagesData.splice(currentBranch.start, currentBranch.count);
        window.pagesData.splice(prevIdx, 0, ...movingItems);
    } else if (arah === 1) {
        let nextIdx = -1;
        if (currentBranch.end < window.pagesData.length) {
            let candidate = window.pagesData[currentBranch.end];
            if (candidate.level === targetLevel && !candidate.isLockedHidden) {
                nextIdx = currentBranch.end;
            }
        }
        if (nextIdx === -1) return;

        let nextBranch = window.ambilRentangCabangPage(nextIdx);
        let movingItems = window.pagesData.splice(currentBranch.start, currentBranch.count);
        let insertPos = nextBranch.end - currentBranch.count;
        window.pagesData.splice(insertPos, 0, ...movingItems);
    }

    window.pastikanRoomHiddenTerkunci();
    window.renderModalPages();
    window.renderDynamicNavbar();
    if (typeof window.updateBreadcrumb === "function") window.updateBreadcrumb();
    if (typeof window.simpanPagesKeDB === "function") window.simpanPagesKeDB();
};

window.onPageDragStart = function(e, index) {
    if (window.pagesData[index] && window.pagesData[index].isLockedHidden) {
        e.preventDefault();
        return;
    }
    dragSourcePageIndex = index;
    e.dataTransfer.effectAllowed = "move";
};

window.onPageDragOver = function(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
};

window.onPageDrop = function(e, targetIndex) {
    e.preventDefault();
    if (dragSourcePageIndex === null || dragSourcePageIndex === targetIndex) return;

    let sourceBranch = window.ambilRentangCabangPage(dragSourcePageIndex);
    if (targetIndex >= sourceBranch.start && targetIndex < sourceBranch.end) return;

    let targetPage = window.pagesData[targetIndex];
    if (!targetPage || targetPage.isLockedHidden) return;

    let selisihLevel = targetPage.level - window.pagesData[dragSourcePageIndex].level;
    let movingItems = window.pagesData.splice(sourceBranch.start, sourceBranch.count);

    movingItems.forEach(function(item) {
        let newLvl = item.level + selisihLevel;
        if (newLvl < 0) newLvl = 0;
        if (newLvl > 9) newLvl = 9;
        item.level = newLvl;
    });

    let newTargetIndex = targetIndex > sourceBranch.start ? targetIndex - sourceBranch.count : targetIndex;
    window.pagesData.splice(newTargetIndex, 0, ...movingItems);

    dragSourcePageIndex = null;
    window.pastikanRoomHiddenTerkunci();
    window.renderModalPages();
    window.renderDynamicNavbar();
    if (typeof window.updateBreadcrumb === "function") window.updateBreadcrumb();
    if (typeof window.simpanPagesKeDB === "function") window.simpanPagesKeDB();
};

window.hapusHalaman = function(index) {
    let page = window.pagesData[index];
    if (!page) return;
    if (page.isLockedHidden) return alert("Room utama 'Hidden' tidak dapat dihapus karena merupakan fitur sistem.");
    if (page.level === 0 && page.slug === "home") return alert("Halaman utama 'HOME' tidak dapat dihapus.");

    let branch = window.ambilRentangCabangPage(index);
    let pesan = branch.count > 1
        ? 'Hapus room "' + page.title + '" beserta ' + (branch.count - 1) + ' sub-room di dalamnya?'
        : 'Yakin ingin menghapus room "' + page.title + '"?';

    if (confirm(pesan)) {
        window.pagesData.splice(branch.start, branch.count);
        window.pastikanRoomHiddenTerkunci();
        window.renderModalPages();
        window.renderDynamicNavbar();
        if (typeof window.updateBreadcrumb === "function") window.updateBreadcrumb();
        if (typeof window.simpanPagesKeDB === "function") window.simpanPagesKeDB();
    }
};

document.addEventListener("DOMContentLoaded", function() {
    let modalPagesEl = document.getElementById("modal-pages");
    if (modalPagesEl) {
        let obsPages = new MutationObserver(function(mutations) {
            mutations.forEach(function(m) {
                if (m.target.id === "modal-pages" && m.target.style.display === "flex") {
                    window.renderModalPages();
                }
            });
        });
        obsPages.observe(modalPagesEl, { attributes: true, attributeFilter: ["style"] });
    }
});

/* =========================================================
   BREADCRUMB INTERAKTIF DI BAR BAWAH
   ========================================================= */
window.pasangCssBreadcrumbInteraktif = function() {
    if (document.getElementById('css-breadcrumb-finder')) return;
    let st = document.createElement('style');
    st.id = 'css-breadcrumb-finder';
    st.textContent =
        '#bottom-breadcrumb {' +
            'display: inline-flex !important; align-items: center !important; gap: 2px !important;' +
            'max-width: 100%; overflow-x: auto; white-space: nowrap; scrollbar-width: none; padding: 1px 0;' +
        '}' +
        '#bottom-breadcrumb::-webkit-scrollbar { display: none; }' +
        '.bc-crumb-btn {' +
            'border: none; background: transparent; color: inherit; font-family: inherit; font-size: inherit;' +
            'font-weight: 600; padding: 2px 7px; border-radius: 6px; cursor: pointer; opacity: 0.85;' +
            'transition: background 0.15s ease, opacity 0.15s ease, color 0.15s ease; white-space: nowrap;' +
            'display: inline-flex; align-items: center; gap: 4px;' +
        '}' +
        '.bc-crumb-btn:hover { background: rgba(255, 255, 255, 0.16); opacity: 1; }' +
        '.bc-crumb-btn.is-current { font-weight: 800; opacity: 1; background: rgba(56, 189, 248, 0.18); cursor: default; }' +
        '.bc-crumb-btn.is-locked { cursor: default; opacity: 0.65; }' +
        '.bc-crumb-btn.is-locked:hover { background: transparent; }' +
        '.bc-sep-btn {' +
            'border: none; background: transparent; color: inherit; opacity: 0.65; font-size: 13px; font-weight: 800;' +
            'padding: 1px 4px; border-radius: 5px; cursor: pointer; line-height: 1; transition: 0.15s;' +
        '}' +
        '.bc-sep-btn:hover { background: rgba(255, 255, 255, 0.18); opacity: 1; }' +
        '.bc-sep-static { opacity: 0.55; padding: 0 3px; font-size: 12px; user-select: none; }' +
        '#bc-sub-popover {' +
            'display: none; position: fixed; z-index: 1000320; min-width: 210px; max-width: 320px; max-height: 280px;' +
            'overflow-y: auto; background: #0f172a; color: #f8fafc; border: 1px solid rgba(148, 163, 184, 0.35);' +
            'border-radius: 10px; padding: 5px; box-shadow: 0 12px 30px rgba(2, 6, 23, 0.45);' +
            'flex-direction: column; gap: 2px; font-family: Poppins, sans-serif;' +
        '}' +
        '.bc-pop-item {' +
            'width: 100%; border: none; background: transparent; color: #e2e8f0; text-align: left;' +
            'padding: 7px 10px; border-radius: 7px; font-size: 12px; font-weight: 600; cursor: pointer;' +
            'display: flex; align-items: center; justify-content: space-between; gap: 8px;' +
        '}' +
        '.bc-pop-item:hover { background: rgba(56, 189, 248, 0.2); color: #ffffff; }' +
        '.bc-pop-item.is-active-page { background: #0284c7; color: #ffffff; font-weight: 800; }';
    document.head.appendChild(st);
};

window.tutupPopupBreadcrumb = function() {
    let pop = document.getElementById('bc-sub-popover');
    if (pop) pop.style.display = 'none';
};

window.ambilSubLangsungUntukBreadcrumb = function(parentIdx) {
    let list = Array.isArray(window.pagesData) ? window.pagesData : [];
    let isAdminEdit = (typeof window.isAdminSession === 'function' && window.isAdminSession()) &&
        (document.body.classList.contains('mode-edit-aktif') || document.documentElement.classList.contains('force-edit-mode'));

    let parentLvl = (parentIdx >= 0 && list[parentIdx]) ? (Number(list[parentIdx].level) || 0) : -1;
    let targetLvl = parentLvl + 1;
    let hasil = [];

    if (parentIdx < 0) {
        list.forEach(function(p, idx) {
            if (!p || (Number(p.level) || 0) !== 0) return;
            if (!isAdminEdit && (p.hidden || p.isLockedHidden)) return;
            hasil.push({ idx: idx, title: p.title, slug: p.slug, hidden: Boolean(p.hidden || p.isLockedHidden) });
        });
        return hasil;
    }

    for (let i = parentIdx + 1; i < list.length; i++) {
        let p = list[i];
        if (!p) continue;
        let lvl = Number(p.level) || 0;
        if (lvl <= parentLvl) break;
        if (lvl === targetLvl) {
            if (!isAdminEdit && (p.hidden || p.isLockedHidden)) continue;
            hasil.push({ idx: i, title: p.title, slug: p.slug, hidden: Boolean(p.hidden || p.isLockedHidden) });
        }
    }
    return hasil;
};

window.bukaPopupSubBreadcrumb = function(e, parentIdx, btnEl) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    let items = window.ambilSubLangsungUntukBreadcrumb(parentIdx);
    if (items.length === 0 || !btnEl) return;

    let pop = document.getElementById('bc-sub-popover');
    if (!pop) {
        pop = document.createElement('div');
        pop.id = 'bc-sub-popover';
        document.body.appendChild(pop);
    }

    let sameTrigger = (pop.style.display === 'flex' && pop.getAttribute('data-pidx') === String(parentIdx));
    if (sameTrigger) {
        window.tutupPopupBreadcrumb();
        return;
    }

    let aktifSlug = window.babAktif || 'home';
    let html = '';
    items.forEach(function(it) {
        let isCur = (it.slug === aktifSlug);
        let safeSlug = String(it.slug || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        let safeTitle = String(it.title || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        let badge = it.hidden ? '<span style="font-size:10px; opacity:0.8;">🔒</span>' : (isCur ? '<span>●</span>' : '');
        html += '<button type="button" class="bc-pop-item' + (isCur ? ' is-active-page' : '') + '" onclick="window.tutupPopupBreadcrumb(); window.navigasiHalaman(event, \'' + safeSlug + '\');">' +
            '<span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + safeTitle + '</span>' + badge +
        '</button>';
    });

    pop.innerHTML = html;
    pop.setAttribute('data-pidx', String(parentIdx));
    pop.style.display = 'flex';

    let rect = btnEl.getBoundingClientRect();
    let pw = pop.offsetWidth || 220;
    let ph = pop.offsetHeight || 120;
    let leftPos = Math.max(8, Math.min(window.innerWidth - pw - 8, rect.left - 8));
    let topPos = Math.max(8, rect.top - ph - 8);
    pop.style.left = Math.round(leftPos) + 'px';
    pop.style.top = Math.round(topPos) + 'px';
};

if (!window._bcPopCloseBound) {
    window._bcPopCloseBound = true;
    document.addEventListener('pointerdown', function(e) {
        if (!e.target.closest('#bc-sub-popover') && !e.target.closest('.bc-sep-btn')) {
            window.tutupPopupBreadcrumb();
        }
    }, true);
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') window.tutupPopupBreadcrumb();
    });
}

window.updateBreadcrumb = function() {
    window.pasangCssBreadcrumbInteraktif();
    window.tutupPopupBreadcrumb();

    let bc = document.getElementById('bottom-breadcrumb');
    if (!bc) return;

    let aktifSlug = window.babAktif || 'home';
    let isAdminEdit = (typeof window.isAdminSession === 'function' && window.isAdminSession()) &&
        (document.body.classList.contains('mode-edit-aktif') || document.documentElement.classList.contains('force-edit-mode'));

    if (aktifSlug === 'daftar-isi') {
        bc.innerHTML =
            '<button type="button" class="bc-crumb-btn" title="Kembali ke HOME" onclick="window.navigasiHalaman(event, \'home\')">🏠</button>' +
            '<span class="bc-sep-static">›</span>' +
            '<button type="button" class="bc-crumb-btn is-current">📑 Daftar Isi</button>';
        return;
    }

    let chain = [];
    if (Array.isArray(window.pagesData)) {
        let targetIdx = window.pagesData.findIndex(function(p) { return p && p.slug === aktifSlug; });
        if (targetIdx > -1) {
            let currentLevel = Number(window.pagesData[targetIdx].level) || 0;
            chain.unshift({ idx: targetIdx, page: window.pagesData[targetIdx] });
            for (let i = targetIdx - 1; i >= 0; i--) {
                let p = window.pagesData[i];
                if (p && (Number(p.level) || 0) < currentLevel) {
                    chain.unshift({ idx: i, page: p });
                    currentLevel = Number(p.level) || 0;
                }
            }
        }
    }

    if (chain.length === 0) {
        bc.innerHTML = '<button type="button" class="bc-crumb-btn is-current" onclick="window.navigasiHalaman(event, \'home\')">🏠 Beranda</button>';
        return;
    }

    let html = '';
    if (chain[0].page.slug !== 'home') {
        html += '<button type="button" class="bc-crumb-btn" title="Kembali ke HOME" onclick="window.navigasiHalaman(event, \'home\')">🏠</button>';
        html += '<button type="button" class="bc-sep-btn" title="Daftar Halaman Utama" onclick="window.bukaPopupSubBreadcrumb(event, -1, this)">›</button>';
    }

    chain.forEach(function(item, pos) {
        let p = item.page;
        let isLast = (pos === chain.length - 1);
        let safeSlug = String(p.slug || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        let safeTitle = String(p.title || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        let isHiddenLockedForStudent = (!isAdminEdit && (p.hidden || p.isLockedHidden));
        let prefixIco = (p.slug === 'home') ? '🏠 ' : ((p.isLockedHidden && isAdminEdit) ? '🔒 ' : '');

        if (isLast) {
            html += '<button type="button" class="bc-crumb-btn is-current" title="Halaman saat ini">' + prefixIco + safeTitle + '</button>';
            let subAnak = window.ambilSubLangsungUntukBreadcrumb(item.idx);
            if (subAnak.length > 0) {
                html += '<button type="button" class="bc-sep-btn" title="Lihat Sub-Halaman di dalam ' + safeTitle + '" onclick="window.bukaPopupSubBreadcrumb(event, ' + item.idx + ', this)">▾</button>';
            }
        } else if (isHiddenLockedForStudent) {
            html += '<span class="bc-crumb-btn is-locked">' + safeTitle + '</span>';
            html += '<span class="bc-sep-static">›</span>';
        } else {
            html += '<button type="button" class="bc-crumb-btn" title="Buka ' + safeTitle + '" onclick="window.navigasiHalaman(event, \'' + safeSlug + '\')">' + prefixIco + safeTitle + '</button>';
            html += '<button type="button" class="bc-sep-btn" title="Pilih Sub-Halaman di dalam ' + safeTitle + '" onclick="window.bukaPopupSubBreadcrumb(event, ' + item.idx + ', this)">›</button>';
        }
    });

    bc.innerHTML = html;
    bc.scrollLeft = bc.scrollWidth;
};

/* =========================================================
   RUANG KHUSUS: DAFTAR ISI OTOMATIS (HALAMAN PUTIH READ-ONLY)
   - Tersinkron langsung dari window.pagesData secara bertingkat
   - Semua judul dapat diklik untuk langsung masuk ke halamannya
   - Terkunci penuh: tidak dapat diedit manual oleh siapa pun
   ========================================================= */
window.pasangCssDaftarIsi = function() {
    if (document.getElementById('css-ruang-daftar-isi')) return;
    let st = document.createElement('style');
    st.id = 'css-ruang-daftar-isi';
    st.textContent =
        /* Sembunyikan seluruh kontrol edit saat berada di halaman Daftar Isi */
        'body.daftar-isi-page-active #toolbar,' +
        'body.daftar-isi-page-active .right-edge-adder,' +
        'body.daftar-isi-page-active #floating-boxes-container,' +
        'body.daftar-isi-page-active #page-cakupan-panel-wrap,' +
        'body.daftar-isi-page-active #img-controls,' +
        'body.daftar-isi-page-active #tbl-controls,' +
        'body.daftar-isi-page-active .home-side-column {' +
            'display: none !important;' +
        '}' +
        'body.daftar-isi-page-active #home-three-col-layout {' +
            'display: block !important;' +
            'grid-template-columns: 1fr !important;' +
        '}' +
        '.toc-white-page {' +
            'width: 100%; max-width: 900px; margin: 12px auto 48px auto;' +
            'background: #ffffff; color: #0f172a; border: 1px solid #e2e8f0;' +
            'border-radius: 14px; box-shadow: 0 8px 30px rgba(15, 23, 42, 0.08);' +
            'padding: 36px 42px; box-sizing: border-box;' +
            'font-family: "Poppins", "Quicksand", sans-serif;' +
            'user-select: none; -webkit-user-select: none;' +
        '}' +
        '@media (max-width: 680px) { .toc-white-page { padding: 22px 18px; border-radius: 10px; } }' +
        '.toc-header {' +
            'display: flex; justify-content: space-between; align-items: flex-end; gap: 14px; flex-wrap: wrap;' +
            'padding-bottom: 16px; margin-bottom: 20px; border-bottom: 2px solid #0b3954;' +
        '}' +
        '.toc-title { margin: 0; font-size: 24px; font-weight: 800; color: #0b3954; letter-spacing: -0.3px; }' +
        '.toc-sub { margin: 4px 0 0 0; font-size: 12px; color: #64748b; font-weight: 600; }' +
        '.toc-search-inp {' +
            'width: 240px; max-width: 100%; padding: 8px 12px; border: 1.5px solid #cbd5e1;' +
            'border-radius: 999px; font-family: inherit; font-size: 12.5px; color: #0f172a;' +
            'background: #f8fafc; outline: none; box-sizing: border-box;' +
        '}' +
        '.toc-search-inp:focus { border-color: #0284c7; background: #ffffff; }' +
        '.toc-list { display: flex; flex-direction: column; gap: 2px; }' +
        '.toc-item {' +
            'display: flex; align-items: center; gap: 8px; padding: 6px 10px; border-radius: 8px;' +
            'color: #1e293b; text-decoration: none; cursor: pointer;' +
            'transition: background 0.14s ease, color 0.14s ease;' +
            'border-left: 2px solid transparent;' +
        '}' +
        '.toc-item:hover { background: #e0f2fe; color: #0369a1; }' +
        '.toc-item.lvl-0 {' +
            'margin-top: 14px; padding: 8px 12px; font-size: 15.5px; font-weight: 800;' +
            'color: #0b3954; background: #f8fafc; border-left: 4px solid #0b3954;' +
        '}' +
        '.toc-item.lvl-0:first-child { margin-top: 0; }' +
        '.toc-item.lvl-0:hover { background: #e0f2fe; color: #0369a1; border-left-color: #0284c7; }' +
        '.toc-item.lvl-1 { font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 4px; }' +
        '.toc-item.lvl-2 { font-size: 13px; font-weight: 600; color: #334155; border-left-color: #e2e8f0; }' +
        '.toc-item.lvl-deep { font-size: 12.5px; font-weight: 500; color: #475569; border-left-color: #e2e8f0; }' +
        '.toc-bullet { color: #0284c7; font-size: 11px; flex-shrink: 0; opacity: 0.85; }' +
        '.toc-item-txt { flex: 1; min-width: 0; line-height: 1.45; word-break: break-word; }' +
        '.toc-lock-tag { font-size: 10px; font-weight: 700; color: #b91c1c; background: #fee2e2; padding: 1px 7px; border-radius: 999px; flex-shrink: 0; }' +
        '.toc-empty { text-align: center; padding: 32px 12px; color: #64748b; font-size: 13px; font-weight: 600; }';
    document.head.appendChild(st);
};

window.filterTampilanDaftarIsi = function(keyword) {
    let q = String(keyword || '').trim().toLowerCase();
    let list = document.getElementById('toc-white-list');
    if (!list) return;
    let items = list.querySelectorAll('.toc-item');
    let visibleCount = 0;

    items.forEach(function(el) {
        let teks = (el.getAttribute('data-toc-search') || '').toLowerCase();
        let cocok = !q || teks.indexOf(q) !== -1;
        el.style.display = cocok ? 'flex' : 'none';
        if (cocok) visibleCount++;
    });

    let emptyEl = document.getElementById('toc-search-empty');
    if (emptyEl) emptyEl.style.display = (visibleCount === 0) ? 'block' : 'none';
};

window.renderHalamanDaftarIsi = function() {
    if (window._sedangRenderDaftarIsi) return;
    window._sedangRenderDaftarIsi = true;
    try {
    window.pasangCssDaftarIsi();
    if (!document.body.classList.contains('daftar-isi-page-active')) {
        document.body.classList.add('daftar-isi-page-active');
    }

    let homeGrid = document.getElementById('home-three-col-layout');
    if (homeGrid) homeGrid.classList.remove('is-home-active');

    let container = document.getElementById('blocks-container');
    if (!container) return;
    container.setAttribute('data-active-room', 'daftar-isi');

    let floatBox = document.getElementById('floating-boxes-container');
    if (floatBox) floatBox.innerHTML = '';

    window.contentBlocksData = [];
    window.floatingBoxesData = [];

    let isAdminEdit = (typeof window.isAdminSession === 'function' && window.isAdminSession()) &&
        (document.body.classList.contains('mode-edit-aktif') || document.documentElement.classList.contains('force-edit-mode')) &&
        sessionStorage.getItem('previewMode') !== 'true';

    let pages = Array.isArray(window.pagesData) ? window.pagesData : [];
    let visibleItems = [];
    let hiddenCutoff = null;

    pages.forEach(function(p) {
        if (!p || !p.slug) return;
        let lvl = Math.max(0, Math.min(9, Number(p.level) || 0));

        if (hiddenCutoff !== null) {
            if (lvl > hiddenCutoff) return;
            hiddenCutoff = null;
        }

        let isHiddenSelf = Boolean(p.hidden) || Boolean(p.isLockedHidden);
        if (!isAdminEdit && isHiddenSelf) {
            hiddenCutoff = lvl;
            return;
        }

        visibleItems.push({
            title: String(p.title || p.slug).trim(),
            slug: String(p.slug).trim(),
            level: lvl,
            hidden: isHiddenSelf
        });
    });

    let escH = function(s) {
        return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    let escJs = function(s) {
        return String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    };

    let listHtml = '';
    if (visibleItems.length === 0) {
        listHtml = '<div class="toc-empty">⏳ Memuat daftar halaman...</div>';
    } else {
        visibleItems.forEach(function(it) {
            let lvlCls = it.level === 0 ? 'lvl-0' : (it.level === 1 ? 'lvl-1' : (it.level === 2 ? 'lvl-2' : 'lvl-deep'));
            let indentPx = it.level === 0 ? 0 : (it.level * 22);
            let bullet = it.level === 0 ? '' : (it.level === 1 ? '▸' : '•');
            let lockTag = it.hidden ? '<span class="toc-lock-tag">🔒 Hidden</span>' : '';

            listHtml +=
                '<a href="index.html?bab=' + encodeURIComponent(it.slug) + '" ' +
                    'class="toc-item ' + lvlCls + '" ' +
                    'data-toc-search="' + escH(it.title + ' ' + it.slug) + '" ' +
                    'style="margin-left:' + indentPx + 'px;" ' +
                    'onclick="window.navigasiHalaman(event, \'' + escJs(it.slug) + '\')">' +
                    (bullet ? '<span class="toc-bullet">' + bullet + '</span>' : '') +
                    '<span class="toc-item-txt">' + escH(it.title) + '</span>' +
                    lockTag +
                '</a>';
        });
        listHtml += '<div id="toc-search-empty" class="toc-empty" style="display:none;">Halaman tidak ditemukan.</div>';
    }

    container.innerHTML =
        '<div class="toc-white-page" contenteditable="false">' +
            '<div class="toc-header">' +
                '<div>' +
                    '<h1 class="toc-title">📑 Daftar Isi</h1>' +
                    '<p class="toc-sub">Tersinkron otomatis dari struktur Pages (' + visibleItems.length + ' halaman) • Klik judul untuk langsung membuka</p>' +
                '</div>' +
                '<input type="search" class="toc-search-inp" placeholder="🔍 Saring judul halaman..." oninput="window.filterTampilanDaftarIsi(this.value)">' +
            '</div>' +
            '<div id="toc-white-list" class="toc-list">' + listHtml + '</div>' +
        '</div>';

    let stBar = document.getElementById('save-status-bar');
    if (stBar) stBar.innerHTML = '<span style="color:#38bdf8;">📑 Daftar Isi (Sinkron Otomatis)</span>';

    document.querySelectorAll('#dynamic-navbar a').forEach(function(a) { a.classList.remove('active'); });
    let activeToc = document.querySelector('#dynamic-navbar a[href*="bab=daftar-isi"]');
    if (activeToc) activeToc.classList.add('active');

    if (typeof window.updateBreadcrumb === 'function') window.updateBreadcrumb();
    window.scrollTo(0, 0);
    } finally {
        window._sedangRenderDaftarIsi = false;
    }
};

// Segarkan hanya jika status Mode Edit benar-benar berubah (anti infinite loop)
document.addEventListener('DOMContentLoaded', function() {
    let lastEditState = document.body.classList.contains('mode-edit-aktif');
    let tocObsTimer = null;
    new MutationObserver(function() {
        let curEditState = document.body.classList.contains('mode-edit-aktif');
        if (curEditState === lastEditState) return;
        lastEditState = curEditState;
        if (window.babAktif === 'daftar-isi' && typeof window.renderHalamanDaftarIsi === 'function') {
            clearTimeout(tocObsTimer);
            tocObsTimer = setTimeout(window.renderHalamanDaftarIsi, 120);
        }
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
});