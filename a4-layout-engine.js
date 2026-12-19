/* =========================================================================
   A4 LANDSCAPE LAYOUT & 1-PAGE FULLSCREEN PRESENTATION ENGINE
   - Lembar A4 Landscape Fix: 1123x794px (297x210 mm, Margin 1,5 cm)
   - Blok Kuis, Modul Interaktif, Video, & PDF: lebar identik (--a4-visual-width)
     TANPA CSS zoom agar tombol Ekstrak, iframe, & input berjalan 100% normal
   - Mode Fullscreen 1 Halaman: tampil tepat 1 page pas di layar + Prev / Next
     + lompat halaman + tombol Draw langsung + panah keyboard (← / → / ESC)
   - Cetak PDF & Export Word otomatis A4 Landscape
   ========================================================================= */

(function() {
    const A4_WIDTH_PX = 1123;      // 297 mm @ 96 DPI (Landscape)
    const A4_HEIGHT_PX = 794;      // 210 mm @ 96 DPI (Landscape)
    const A4_MARGIN_PX = 56.7;     // 15 mm (1,5 cm)
    const A4_SAFE_BOTTOM_PX = A4_HEIGHT_PX - A4_MARGIN_PX;

    let _a4Updating = false;
    let _a4Timer = null;
    let _a4PresentActive = false;
    let _a4PresentIdx = 0;
    let _a4NativeFSActive = false;

    // =========================================================================
    // 1. DETEKSI HOME & KALKULASI SKALA LAYAR (NORMAL & FULLSCREEN 1 HALAMAN)
    // =========================================================================
    window.a4ApakahHalamanHome = function() {
        let homeLayout = document.querySelector('.home-three-col-layout.is-home-active');
        if (homeLayout) return true;
        let params = new URLSearchParams(window.location.search);
        let bab = (params.get('bab') || window.babAktif || '').trim().toLowerCase();
        if (bab === 'home' || bab === 'daftar-isi') return true;
        let bc = document.getElementById('bottom-breadcrumb');
        if (!bab && bc && bc.innerText.trim().toLowerCase() === 'home') return true;
        return false;
    };

    window.a4HitungSkalaLayar = function() {
        let isHome = window.a4ApakahHalamanHome();
        let vw = document.documentElement.clientWidth || window.innerWidth || 1200;
        let vh = window.innerHeight || document.documentElement.clientHeight || 768;

        if (isHome) {
            if (_a4PresentActive) window.a4TutupFullscreenHalaman(true);
            if (document.body.classList.contains('a4-workspace-active')) {
                document.body.classList.remove('a4-workspace-active');
            }
            document.documentElement.style.setProperty('--a4-screen-scale', '1');
            document.documentElement.style.setProperty('--a4-visual-width', '820px');
            document.documentElement.style.setProperty('--a4-present-scale', '1');
            document.documentElement.style.setProperty('--a4-present-width', '100%');
            return;
        }

        if (!document.body.classList.contains('a4-workspace-active')) {
            document.body.classList.add('a4-workspace-active');
        }

        if (vw <= 768) {
            document.documentElement.style.setProperty('--a4-screen-scale', '1');
            document.documentElement.style.setProperty('--a4-visual-width', '100%');
            document.documentElement.style.setProperty('--a4-present-scale', '1');
            document.documentElement.style.setProperty('--a4-present-width', '100%');
            return;
        }

        // Skala normal halaman materi (84% lebar layar untuk kertas Landscape)
        let targetVisualWidth = Math.round(vw * 0.84);
        let scale = targetVisualWidth / A4_WIDTH_PX;
        document.documentElement.style.setProperty('--a4-screen-scale', scale.toFixed(4));
        document.documentElement.style.setProperty('--a4-visual-width', Math.round(A4_WIDTH_PX * scale) + 'px');

        // Skala Fullscreen 1 Halaman (maksimal vertikal, ruang atas & bawah dirampingkan)
        let topReserve = document.body.classList.contains('drawing-mode-active') ? 46 : 8;
        let botReserve = 42;
        let availW = Math.max(320, vw - 20);
        let availH = Math.max(240, vh - topReserve - botReserve);
        let presentScale = Math.min(availW / A4_WIDTH_PX, availH / A4_HEIGHT_PX);
        document.documentElement.style.setProperty('--a4-present-scale', presentScale.toFixed(4));
        document.documentElement.style.setProperty('--a4-present-width', Math.round(A4_WIDTH_PX * presentScale) + 'px');
    };

    // =========================================================================
    // 2. DETEKSI TIPE BLOK ('a4' vs 'media') & JENIS WIDGET BAWAAN
    // =========================================================================
    window.a4ApakahBlokWidgetTetap = function(contentBlockEl, wrapperEl) {
        if (wrapperEl && wrapperEl.querySelector('.pdf-landscape-block, .quiz-container, .modul-interaktif-card')) {
            return true;
        }
        if (contentBlockEl && contentBlockEl.querySelector('.quiz-container, .modul-interaktif-card')) {
            return true;
        }
        return false;
    };

    window.a4DeteksiTipeBlok = function(contentBlockEl, wrapperEl) {
        if (!contentBlockEl) return 'media';
        if (window.a4ApakahBlokWidgetTetap(contentBlockEl, wrapperEl)) return 'media';

        let meta = contentBlockEl.querySelector('.a4-type-meta');
        if (meta) {
            let savedType = meta.getAttribute('data-sheet-type');
            if (savedType === 'a4' || savedType === 'media') return savedType;
        }

        let hasMedia = Boolean(
            contentBlockEl.querySelector('.gdrive-pdf-a4, video, audio, iframe')
        );
        if (hasMedia) return 'media';

        return 'a4';
    };

    window.a4SetTipeBlok = function(contentBlockEl, tipeBaru) {
        if (!contentBlockEl) return;
        let meta = contentBlockEl.querySelector('.a4-type-meta');
        if (!meta) {
            meta = document.createElement('span');
            meta.className = 'a4-type-meta';
            meta.setAttribute('contenteditable', 'false');
            meta.style.display = 'none';
            contentBlockEl.appendChild(meta);
        }
        meta.setAttribute('data-sheet-type', tipeBaru);

        contentBlockEl.dispatchEvent(new Event('input', { bubbles: true }));
        setTimeout(function() {
            contentBlockEl.dispatchEvent(new Event('blur', { bubbles: true }));
        }, 80);

        window.a4SegarkanSemuaBlok();
    };

    window.a4ToggleTipeBlokByIdx = function(blockIdx) {
        let wrappers = document.querySelectorAll('#blocks-container > .block-wrapper');
        let wrap = wrappers[blockIdx];
        if (!wrap) return;
        let cb = wrap.querySelector(':scope > .a4-paper-wrapper > .block-collapsible-area > .content-block, :scope > .dynamic-block-shell > .block-collapsible-area > .content-block, :scope > .content-block');
        if (!cb) return;
        let cur = wrap.getAttribute('data-sheet-type') || 'a4';
        let next = (cur === 'a4') ? 'media' : 'a4';
        window.a4SetTipeBlok(cb, next);
    };

    // =========================================================================
    // 3. PEMISAH OTOMATIS KONTEN YANG MELUBER KE LEMBAR A4 LANDSCAPE BERIKUTNYA
    // =========================================================================
    window.a4PisahKontenMeluber = function(blockIdx) {
        let wrappers = document.querySelectorAll('#blocks-container > .block-wrapper');
        let wrap = wrappers[blockIdx];
        if (!wrap) return;
        let cb = wrap.querySelector(':scope > .a4-paper-wrapper > .block-collapsible-area > .content-block, :scope > .dynamic-block-shell > .block-collapsible-area > .content-block');
        if (!cb) return;

        let children = Array.from(cb.childNodes).filter(function(node) {
            if (node.nodeType === 1 && node.classList.contains('a4-type-meta')) return false;
            if (node.nodeType === 3 && !node.textContent.trim()) return false;
            return true;
        });

        if (children.length <= 1) {
            return alert('⚠️ Konten meluber berada di dalam 1 elemen besar. Tekan Enter untuk membagi paragraf terlebih dahulu.');
        }

        let cbRect = cb.getBoundingClientRect();
        let scaleVar = _a4PresentActive ? '--a4-present-scale' : '--a4-screen-scale';
        let a4Scale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(scaleVar)) || 1;
        let pageZoom = _a4PresentActive ? 1 : (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--user-page-zoom')) || 1);
        let batasVisualY = cbRect.top + (A4_SAFE_BOTTOM_PX * a4Scale * pageZoom);

        let nodesPindah = [];
        for (let i = 0; i < children.length; i++) {
            let node = children[i];
            let rect = null;
            if (node.nodeType === 1) {
                rect = node.getBoundingClientRect();
            } else if (node.nodeType === 3) {
                let range = document.createRange();
                range.selectNodeContents(node);
                rect = range.getBoundingClientRect();
            }
            if (i > 0 && rect && rect.bottom > batasVisualY) {
                nodesPindah = children.slice(i);
                break;
            }
        }

        if (nodesPindah.length === 0) {
            return alert('ℹ️ Konten sudah pas di dalam 1 lembar A4 Landscape.');
        }

        let htmlPindah = nodesPindah.map(function(n) {
            return (n.nodeType === 1) ? n.outerHTML : ('<p>' + n.textContent + '</p>');
        }).join('');

        let btnAddBelow = wrap.querySelector('.btn-add-block-below');
        if (!btnAddBelow) {
            return alert('⚠️ Masuk ke Mode Edit terlebih dahulu agar sistem bisa menambah lembar A4 baru.');
        }

        nodesPindah.forEach(function(n) {
            if (n.parentNode) n.parentNode.removeChild(n);
        });
        cb.dispatchEvent(new Event('input', { bubbles: true }));
        btnAddBelow.click();

        setTimeout(function() {
            let newWrappers = document.querySelectorAll('#blocks-container > .block-wrapper');
            let targetWrap = newWrappers[blockIdx + 1];
            let targetCb = targetWrap ? targetWrap.querySelector(':scope > .a4-paper-wrapper > .block-collapsible-area > .content-block, :scope > .dynamic-block-shell > .block-collapsible-area > .content-block') : null;
            if (targetCb) {
                targetCb.innerHTML = htmlPindah;
                window.a4SetTipeBlok(targetCb, 'a4');
                targetCb.dispatchEvent(new Event('input', { bubbles: true }));
                setTimeout(function() {
                    cb.dispatchEvent(new Event('blur', { bubbles: true }));
                    targetCb.dispatchEvent(new Event('blur', { bubbles: true }));
                    window.a4SegarkanSemuaBlok();
                }, 120);
            }
        }, 220);
    };

    // =========================================================================
    // 4. MODE FULLSCREEN 1 HALAMAN (NEXT / PREVIOUS / POP-UP PILIH HALAMAN / DRAW)
    // =========================================================================
    let _a4PickerOpen = false;

    window.a4AmbilJudulBlok = function(wrap, idx) {
        if (!wrap) return 'Halaman ' + (idx + 1);
        let bar = wrap.querySelector('.block-collapse-bar > div') || wrap.querySelector('.block-collapse-bar');
        let txt = bar ? bar.innerText.replace(/[▼▲▶▾▴▸🖥️]/g, '').replace(/\s+/g, ' ').trim() : '';
        if (!txt || txt === 'Judul Materi...') return 'Halaman ' + (idx + 1);
        return txt;
    };

    window.a4PastikanNavBarFullscreen = function() {
        let nav = document.getElementById('a4-present-nav-bar');
        if (nav) return nav;
        nav = document.createElement('div');
        nav.id = 'a4-present-nav-bar';
        nav.className = 'a4-present-nav-bar';
        document.body.appendChild(nav);
        return nav;
    };

    window.a4PastikanJudulKiriBawahFullscreen = function() {
        let el = document.getElementById('a4-present-corner-title');
        if (el) return el;
        el = document.createElement('div');
        el.id = 'a4-present-corner-title';
        el.className = 'a4-present-corner-title';
        document.body.appendChild(el);
        return el;
    };

    window.a4TutupMenuHalamanFullscreen = function() {
        _a4PickerOpen = false;
        let menu = document.getElementById('a4-present-page-menu');
        if (menu) menu.classList.remove('is-open');
    };

    window.a4ToggleMenuHalamanFullscreen = function(ev) {
        if (ev) {
            ev.preventDefault();
            ev.stopPropagation();
        }
        let menu = document.getElementById('a4-present-page-menu');
        if (!menu) return;
        _a4PickerOpen = !menu.classList.contains('is-open');
        menu.classList.toggle('is-open', _a4PickerOpen);
        if (_a4PickerOpen) {
            let activeItem = menu.querySelector('.a4-pmenu-item.is-active');
            if (activeItem) {
                activeItem.scrollIntoView({ block: 'nearest' });
            }
        }
    };

    if (!window._a4PickerOutsideBound) {
        window._a4PickerOutsideBound = true;
        document.addEventListener('pointerdown', function(e) {
            if (!_a4PickerOpen) return;
            if (!e.target.closest || !e.target.closest('#a4-present-picker-wrap')) {
                window.a4TutupMenuHalamanFullscreen();
            }
        }, true);
    }

    window.a4TerapkanHalamanFullscreenAktif = function(shouldResetScroll) {
        let wrappers = Array.from(document.querySelectorAll('#blocks-container > .block-wrapper'));
        if (wrappers.length === 0) {
            window.a4TutupFullscreenHalaman(false);
            return;
        }

        if (_a4PresentIdx < 0) _a4PresentIdx = 0;
        if (_a4PresentIdx >= wrappers.length) _a4PresentIdx = wrappers.length - 1;

        wrappers.forEach(function(w, i) {
            w.classList.toggle('a4-present-current', i === _a4PresentIdx);
        });

        let activeWrap = wrappers[_a4PresentIdx];
        if (shouldResetScroll) {
            let editorWrap = document.getElementById('main-editor-wrapper');
            if (editorWrap) editorWrap.scrollTop = 0;
        }

        window.a4HitungSkalaLayar();
        window.a4RenderNavBarFullscreen(wrappers);

        // Segarkan kanvas coretan & MathJax pada halaman yang baru ditampilkan
        setTimeout(function() {
            if (typeof window.inisialisasiSemuaCanvas === 'function') {
                window.inisialisasiSemuaCanvas();
            }
            if (activeWrap && typeof window.renderMathJax === 'function') {
                window.renderMathJax(activeWrap);
            }
        }, 120);
    };

    window.a4RenderNavBarFullscreen = function(wrappersOpt) {
        let nav = window.a4PastikanNavBarFullscreen();
        let cornerTitle = window.a4PastikanJudulKiriBawahFullscreen();
        if (!_a4PresentActive) {
            nav.style.display = 'none';
            cornerTitle.style.display = 'none';
            _a4PickerOpen = false;
            return;
        }

        let wrappers = wrappersOpt || Array.from(document.querySelectorAll('#blocks-container > .block-wrapper'));
        let total = wrappers.length;
        let isFirst = _a4PresentIdx <= 0;
        let isLast = _a4PresentIdx >= total - 1;
        let isAdmin = (typeof window.isAdminSession === 'function' && window.isAdminSession()) || (sessionStorage.getItem('statusLogin') === 'admin');
        let isDrawing = Boolean(window.isDrawingMode);

        let judulAktif = window.a4AmbilJudulBlok(wrappers[_a4PresentIdx], _a4PresentIdx);
        cornerTitle.innerText = judulAktif;
        cornerTitle.title = judulAktif;
        cornerTitle.style.display = 'block';

        let labelTombol = 'Hal ' + (_a4PresentIdx + 1) + ' / ' + total;
        let safeLabel = labelTombol.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

        let sigList = wrappers.map(function(w, i) { return i + ':' + window.a4AmbilJudulBlok(w, i); }).join('|');
        let sigNow = _a4PresentIdx + '|' + total + '|' + (isDrawing ? '1' : '0') + '|' + (isAdmin ? '1' : '0') + '|' + sigList;

        // Jangan render ulang DOM bar navigasi jika tidak ada perubahan (menjaga menu pilih halaman tetap terbuka stabil)
        if (nav.getAttribute('data-nav-sig') === sigNow) {
            nav.style.display = 'flex';
            return;
        }
        nav.setAttribute('data-nav-sig', sigNow);

        let itemsHtml = wrappers.map(function(w, i) {
            let judul = window.a4AmbilJudulBlok(w, i);
            let safeJudul = judul.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            let isCur = (i === _a4PresentIdx);
            return '<button type="button" class="a4-pmenu-item' + (isCur ? ' is-active' : '') + '" onclick="window.a4LompatHalamanFullscreen(' + i + ')">' +
                '<span class="a4-pmenu-no">' + (i + 1) + '</span>' +
                '<span class="a4-pmenu-txt">' + safeJudul + '</span>' +
                (isCur ? '<span class="a4-pmenu-dot">●</span>' : '') +
            '</button>';
        }).join('');

        let btnDrawHtml = (isAdmin && typeof window.toggleDrawingMode === 'function')
            ? '<span class="a4-pnav-sep"></span>' +
              '<button type="button" class="a4-pnav-btn is-draw' + (isDrawing ? ' is-active' : '') + '" onclick="window.toggleDrawingMode()" title="Mode Coret / Stylus">🖍️ Draw</button>'
            : '';

        nav.innerHTML =
            '<button type="button" class="a4-pnav-btn" onclick="window.a4GantiHalamanFullscreen(-1)"' + (isFirst ? ' disabled' : '') + ' title="Halaman Sebelumnya (←)">◀ Prev</button>' +
            '<div id="a4-present-picker-wrap" class="a4-pnav-picker-wrap">' +
                '<button type="button" class="a4-pnav-picker-btn" onclick="window.a4ToggleMenuHalamanFullscreen(event)" title="Klik untuk memilih halaman">' +
                    '<span class="a4-pnav-picker-label">' + safeLabel + '</span>' +
                    '<span class="a4-pnav-picker-arrow">▴</span>' +
                '</button>' +
                '<div id="a4-present-page-menu" class="a4-present-page-menu' + (_a4PickerOpen ? ' is-open' : '') + '">' +
                    '<div class="a4-pmenu-head">📑 Pilih Halaman (' + total + ')</div>' +
                    '<div class="a4-pmenu-list">' + itemsHtml + '</div>' +
                '</div>' +
            '</div>' +
            '<button type="button" class="a4-pnav-btn" onclick="window.a4GantiHalamanFullscreen(1)"' + (isLast ? ' disabled' : '') + ' title="Halaman Berikutnya (→)">Next ▶</button>' +
            btnDrawHtml +
            '<span class="a4-pnav-sep"></span>' +
            '<button type="button" class="a4-pnav-btn is-exit" onclick="window.a4TutupFullscreenHalaman()" title="Keluar Fullscreen (ESC)">✕ Tutup</button>';

        nav.style.display = 'flex';
    };

    window.a4BukaFullscreenHalaman = function(blockIdx) {
        if (window.a4ApakahHalamanHome()) {
            return alert('ℹ️ Buka salah satu halaman materi terlebih dahulu untuk menggunakan Mode Fullscreen 1 Halaman.');
        }

        let wrappers = document.querySelectorAll('#blocks-container > .block-wrapper');
        if (wrappers.length === 0) {
            return alert('⚠️ Belum ada halaman materi untuk ditampilkan.');
        }

        if (typeof window.flushSimpanDraw === 'function') {
            window.flushSimpanDraw(false);
        }

        if (typeof blockIdx === 'number' && !isNaN(blockIdx) && blockIdx >= 0 && blockIdx < wrappers.length) {
            _a4PresentIdx = blockIdx;
        } else {
            let bestIdx = 0;
            let bestDist = Infinity;
            wrappers.forEach(function(w, i) {
                let d = Math.abs(w.getBoundingClientRect().top - 80);
                if (d < bestDist) {
                    bestDist = d;
                    bestIdx = i;
                }
            });
            _a4PresentIdx = bestIdx;
        }

        _a4PresentActive = true;
        _a4NativeFSActive = false;
        _a4PickerOpen = false;
        document.body.classList.add('a4-present-mode-active');

        try {
            let rootEl = document.documentElement;
            if (!document.fullscreenElement && rootEl.requestFullscreen) {
                let p = rootEl.requestFullscreen();
                if (p && typeof p.then === 'function') {
                    p.then(function() { _a4NativeFSActive = true; }).catch(function() {});
                }
            }
        } catch (e) {}

        window.a4TerapkanHalamanFullscreenAktif(true);
    };

    window.a4TutupFullscreenHalaman = function(skipExitNative) {
        if (!_a4PresentActive) return;

        if (typeof window.flushSimpanDraw === 'function') {
            window.flushSimpanDraw(true);
        }

        let lastIdx = _a4PresentIdx;
        _a4PresentActive = false;
        _a4NativeFSActive = false;
        _a4PickerOpen = false;
        document.body.classList.remove('a4-present-mode-active');

        document.querySelectorAll('#blocks-container > .block-wrapper.a4-present-current').forEach(function(w) {
            w.classList.remove('a4-present-current');
        });

        let nav = document.getElementById('a4-present-nav-bar');
        if (nav) {
            nav.style.display = 'none';
            nav.removeAttribute('data-nav-sig');
        }
        let cornerTitle = document.getElementById('a4-present-corner-title');
        if (cornerTitle) cornerTitle.style.display = 'none';

        if (!skipExitNative && document.fullscreenElement && document.exitFullscreen) {
            try { document.exitFullscreen().catch(function() {}); } catch (e) {}
        }

        window.a4HitungSkalaLayar();
        setTimeout(function() {
            if (typeof window.inisialisasiSemuaCanvas === 'function') {
                window.inisialisasiSemuaCanvas();
            }
            let wrappers = document.querySelectorAll('#blocks-container > .block-wrapper');
            if (wrappers[lastIdx]) {
                wrappers[lastIdx].scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 120);
    };

    window.a4ToggleFullscreenHalaman = function(blockIdx) {
        if (_a4PresentActive) window.a4TutupFullscreenHalaman(false);
        else window.a4BukaFullscreenHalaman(blockIdx);
    };

    window.a4GantiHalamanFullscreen = function(arah) {
        if (!_a4PresentActive) return;
        let wrappers = document.querySelectorAll('#blocks-container > .block-wrapper');
        let next = _a4PresentIdx + arah;
        if (next < 0 || next >= wrappers.length) return;

        window.a4TutupMenuHalamanFullscreen();
        if (typeof window.flushSimpanDraw === 'function') {
            window.flushSimpanDraw(true);
        }
        _a4PresentIdx = next;
        window.a4TerapkanHalamanFullscreenAktif(true);
    };

    window.a4LompatHalamanFullscreen = function(idx) {
        if (!_a4PresentActive) return;
        let wrappers = document.querySelectorAll('#blocks-container > .block-wrapper');
        if (isNaN(idx) || idx < 0 || idx >= wrappers.length) return;

        window.a4TutupMenuHalamanFullscreen();
        if (typeof window.flushSimpanDraw === 'function') {
            window.flushSimpanDraw(true);
        }
        _a4PresentIdx = idx;
        window.a4TerapkanHalamanFullscreenAktif(true);
    };

    // =========================================================================
    // 5. SINKRONISASI VISUAL SEMUA CONTENT BLOCK (A4 LANDSCAPE vs MEDIA/KUIS)
    // =========================================================================
    window.a4SegarkanSemuaBlok = function() {
        if (_a4Updating) return;
        _a4Updating = true;

        try {
            window.a4HitungSkalaLayar();
            let isHome = window.a4ApakahHalamanHome();
            let wrappers = document.querySelectorAll('#blocks-container > .block-wrapper');
            let nomorLembarA4 = 0;

            let btnFastPresent = document.getElementById('btn-a4-present-global');
            if (btnFastPresent) {
                btnFastPresent.style.display = isHome ? 'none' : 'flex';
            }

            wrappers.forEach(function(wrap, idx) {
                let shell = wrap.querySelector(':scope > .a4-paper-wrapper, :scope > .dynamic-block-shell');
                let cb = shell
                    ? shell.querySelector(':scope > .block-collapsible-area > .content-block')
                    : wrap.querySelector(':scope > .content-block');
                let oldStrip = wrap.querySelector(':scope > .a4-paper-wrapper > .a4-sheet-admin-strip, :scope > .dynamic-block-shell > .a4-sheet-admin-strip');
                let oldCut = wrap.querySelector('.a4-overflow-cutline');
                let oldFooter = wrap.querySelector('.a4-slide-footer');

                if (isHome || !cb) {
                    wrap.removeAttribute('data-sheet-type');
                    wrap.classList.remove('sheet-is-a4', 'sheet-is-media', 'sheet-is-overflow', 'has-a4-strip', 'has-embedded-widget', 'a4-present-current');
                    if (oldStrip) oldStrip.remove();
                    if (oldCut) oldCut.remove();
                    if (oldFooter) oldFooter.remove();
                    return;
                }

                // Pasang tombol Fullscreen 1 Halaman pada bar judul setiap blok
                let collapseBar = wrap.querySelector('.block-collapse-bar');
                if (collapseBar) {
                    let btnPres = collapseBar.querySelector('.a4-block-present-btn');
                    if (!btnPres) {
                        btnPres = document.createElement('button');
                        btnPres.type = 'button';
                        btnPres.className = 'a4-block-present-btn';
                        btnPres.title = 'Tampilkan Halaman Ini Fullscreen (Mode 1 Halaman)';
                        btnPres.innerText = '🖥️';
                        btnPres.onclick = function(ev) {
                            ev.stopPropagation();
                            window.a4BukaFullscreenHalaman(parseInt(this.getAttribute('data-pidx'), 10));
                        };
                        collapseBar.appendChild(btnPres);
                    }
                    btnPres.setAttribute('data-pidx', String(idx));
                }

                // Khusus Slide PDF (.pdf-landscape-block tanpa .a4-paper-wrapper)
                if (!shell) {
                    wrap.setAttribute('data-sheet-type', 'media');
                    wrap.classList.add('sheet-is-media', 'has-embedded-widget');
                    wrap.classList.remove('sheet-is-a4', 'sheet-is-overflow', 'has-a4-strip');
                    if (oldStrip) oldStrip.remove();
                    if (oldCut) oldCut.remove();
                    return;
                }

                let isWidgetTetap = window.a4ApakahBlokWidgetTetap(cb, wrap);
                let tipe = isWidgetTetap ? 'media' : window.a4DeteksiTipeBlok(cb, wrap);

                wrap.setAttribute('data-sheet-type', tipe);
                shell.setAttribute('data-sheet-type', tipe);
                wrap.classList.toggle('has-embedded-widget', isWidgetTetap);

                if (tipe === 'a4') {
                    nomorLembarA4++;
                    wrap.classList.add('sheet-is-a4');
                    wrap.classList.remove('sheet-is-media');
                } else {
                    wrap.classList.add('sheet-is-media');
                    wrap.classList.remove('sheet-is-a4');
                }

                let blokData = (Array.isArray(window.contentBlocksData) && window.contentBlocksData[idx]) ? window.contentBlocksData[idx] : null;
                let isKuisBlock = Boolean(blokData && blokData.type === 'quiz') || Boolean(cb.querySelector('.quiz-container'));
                let tpListHalaman = (typeof window.ckAmbilDaftarTPHalamanAktif === 'function') ? window.ckAmbilDaftarTPHalamanAktif() : [];
                let tpKodeAktif = blokData ? String(blokData.tpKode || '') : '';
                if (tpKodeAktif) wrap.setAttribute('data-tp-kode', tpKodeAktif);
                else wrap.removeAttribute('data-tp-kode');

                // Untuk widget non-kuis (mis. Modul Interaktif) yang tidak butuh strip TP
                if (isWidgetTetap && !isKuisBlock) {
                    wrap.classList.remove('sheet-is-overflow', 'has-a4-strip');
                    if (oldStrip) oldStrip.remove();
                    if (oldCut) oldCut.remove();
                    return;
                }

                let collapsible = cb.closest('.block-collapsible-area');
                let isCollapsed = Boolean(collapsible && collapsible.style.display === 'none' && !_a4PresentActive);

                let isOverflow = false;
                let perkiraanHal = 1;
                if (tipe === 'a4' && !isKuisBlock && !isCollapsed) {
                    let tinggiKonten = cb.scrollHeight || 0;
                    if (tinggiKonten > A4_HEIGHT_PX + 6) {
                        isOverflow = true;
                        perkiraanHal = (tinggiKonten / A4_HEIGHT_PX).toFixed(1);
                    }
                }
                wrap.classList.toggle('sheet-is-overflow', isOverflow);
                wrap.classList.add('has-a4-strip');

                let strip = oldStrip;
                if (!strip) {
                    strip = document.createElement('div');
                    strip.className = 'a4-sheet-admin-strip';
                    shell.insertBefore(strip, shell.firstChild);
                }

                let escOpt = function(s) {
                    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
                };

                let tpOptsHtml = '<option value="">-- Pilih Kode TP --</option>';
                let adaKodeTerpilihDiList = false;
                let tpTitleTooltip = 'Tautkan Content Block ini ke kode TP';
                tpListHalaman.forEach(function(it) {
                    let fullLbl = it.kode + ' — ' + it.teks;
                    let isSel = (it.kode === tpKodeAktif);
                    if (isSel) {
                        adaKodeTerpilihDiList = true;
                        tpTitleTooltip = fullLbl;
                    }
                    tpOptsHtml += '<option value="' + escOpt(it.kode) + '"' + (isSel ? ' selected' : '') + '>' + escOpt(fullLbl) + '</option>';
                });
                if (tpKodeAktif && !adaKodeTerpilihDiList) {
                    let lblLama = blokData && blokData.tpText ? (' — ' + String(blokData.tpText)) : '';
                    tpTitleTooltip = tpKodeAktif + lblLama;
                    tpOptsHtml += '<option value="' + escOpt(tpKodeAktif) + '" selected>' + escOpt(tpTitleTooltip) + '</option>';
                }

                let dropdownTPHtml =
                    '<select class="a4-tp-select" onchange="window.a4SetKodeTPBlok(' + idx + ', this.value)" title="' + escOpt(tpTitleTooltip) + '">' +
                        tpOptsHtml +
                    '</select>';

                let tpLevelAktif = (blokData && blokData.tpLevel) ? String(blokData.tpLevel).toUpperCase() : 'C1';
                if (!['C1', 'C2', 'HOTS'].includes(tpLevelAktif)) tpLevelAktif = 'C1';
                let jmlSoalKuis = (blokData && Array.isArray(blokData.questions)) ? blokData.questions.length : 0;

                let kuisLevelHtml = isKuisBlock
                    ? '<select class="a4-tp-level-select" onchange="window.a4SetLevelLatihanBlok(' + idx + ', this.value)" title="Tingkat Kesulitan di Bank Latihan &amp; Ruang Latihan">' +
                          '<option value="C1"' + (tpLevelAktif === 'C1' ? ' selected' : '') + '>C1</option>' +
                          '<option value="C2"' + (tpLevelAktif === 'C2' ? ' selected' : '') + '>C2</option>' +
                          '<option value="HOTS"' + (tpLevelAktif === 'HOTS' ? ' selected' : '') + '>HOTS</option>' +
                      '</select>'
                    : '';

                let statusBadgeKanan = isKuisBlock
                    ? (tpKodeAktif && jmlSoalKuis > 0
                        ? '<span class="a4-badge-ok">🔗 Sync Latihan (' + jmlSoalKuis + ' soal)</span>'
                        : '<span class="a4-badge-type is-media">' + (tpKodeAktif ? '🧩 Kuis TP (0 soal)' : '⚠️ Pilih TP untuk Sync') + '</span>')
                    : (tipe === 'a4'
                        ? (isOverflow
                            ? '<span class="a4-badge-warn">⚠️ Melebihi 1 hal (~' + perkiraanHal + ')</span>'
                            : '<span class="a4-badge-ok">✅ Pas 1 Hal</span>')
                        : '');

                let statusHtml = dropdownTPHtml + kuisLevelHtml;

                let aksiHtml = '<div class="a4-strip-actions">' +
                    statusBadgeKanan +
                    (isOverflow
                        ? '<button type="button" class="a4-strip-btn is-split" onclick="window.a4PisahKontenMeluber(' + idx + ')" title="Pindahkan otomatis konten di bawah garis merah ke lembar A4 Landscape baru">✂️ Pisah ke Lembar Baru</button>'
                        : '') +
                    (isKuisBlock
                        ? '<button type="button" class="a4-strip-btn" onclick="if(typeof window.sinkronKuisBlokKeBankLatihan===\'function\') window.sinkronKuisBlokKeBankLatihan(' + idx + ', true);" title="Sinkronkan soal blok ini ke Bank Latihan &amp; Ruang Latihan sekarang">🔄 Sync Latihan</button>'
                        : '') +
                    '<button type="button" class="a4-strip-btn" onclick="window.a4BukaFullscreenHalaman(' + idx + ')" title="Presentasikan Halaman Ini Fullscreen">🖥️ 1-Page</button>' +
                    (!isKuisBlock
                        ? '<button type="button" class="a4-strip-btn" onclick="window.a4ToggleTipeBlokByIdx(' + idx + ')">' +
                              (tipe === 'a4' ? '🔄 Jadikan Blok Media' : '🔄 Jadikan A4 Landscape') +
                          '</button>'
                        : '') +
                '</div>';

                let desiredStripHtml = '<div class="a4-strip-left">' + statusHtml + '</div>' + aksiHtml;
                if (strip.getAttribute('data-sig') !== desiredStripHtml) {
                    strip.setAttribute('data-sig', desiredStripHtml);
                    strip.innerHTML = desiredStripHtml;
                }

                if (isOverflow && collapsible) {
                    let cut = oldCut;
                    if (!cut) {
                        cut = document.createElement('div');
                        cut.className = 'a4-overflow-cutline';
                        cut.innerHTML = '<span>✂️ BATAS BAWAH KERTAS A4 LANDSCAPE (210 mm) — Konten di bawah garis ini melewati 1 halaman</span>';
                        collapsible.style.position = 'relative';
                        collapsible.appendChild(cut);
                    }
                    cut.style.top = A4_HEIGHT_PX + 'px';
                } else if (oldCut) {
                    oldCut.remove();
                }

                // Footer Mode Slides (khusus Lembar Materi A4 — Kuis & Media tidak mendapat footer/halaman)
                if (tipe === 'a4' && !isKuisBlock && collapsible) {
                    let foot = oldFooter;
                    if (!foot) {
                        foot = document.createElement('div');
                        foot.className = 'a4-slide-footer';
                        collapsible.appendChild(foot);
                    }
                    let lblKiri = (typeof window.a4BangunLabelFooterCetak === 'function')
                        ? window.a4BangunLabelFooterCetak('')
                        : '';
                    let sigFoot = lblKiri + '|' + nomorLembarA4;
                    if (foot.getAttribute('data-foot-sig') !== sigFoot) {
                        foot.setAttribute('data-foot-sig', sigFoot);
                        foot.innerHTML =
                            '<span class="a4-sfoot-left">' + escOpt(lblKiri) + '</span>' +
                            '<span class="a4-sfoot-right">Halaman ' + nomorLembarA4 + '</span>';
                    }
                } else if (oldFooter) {
                    oldFooter.remove();
                }
            });

            if (_a4PresentActive) {
                window.a4TerapkanHalamanFullscreenAktif(false);
            }
        } finally {
            _a4Updating = false;
        }
    };

    window.a4SetKodeTPBlok = function(blockIdx, kodeBaru) {
        if (!Array.isArray(window.contentBlocksData) || !window.contentBlocksData[blockIdx]) return;
        let kode = String(kodeBaru || '').trim();
        let tpList = (typeof window.ckAmbilDaftarTPHalamanAktif === 'function') ? window.ckAmbilDaftarTPHalamanAktif() : [];
        let found = tpList.find(function(it) { return it.kode === kode; });

        window.contentBlocksData[blockIdx].tpKode = kode;
        window.contentBlocksData[blockIdx].tpText = found ? found.teks : '';

        let wrappers = document.querySelectorAll('#blocks-container > .block-wrapper');
        if (wrappers[blockIdx]) {
            if (kode) wrappers[blockIdx].setAttribute('data-tp-kode', kode);
            else wrappers[blockIdx].removeAttribute('data-tp-kode');
        }

        if (typeof window.simpanKeDB === 'function') window.simpanKeDB();
        if (window.contentBlocksData[blockIdx].type === 'quiz' && typeof window.sinkronKuisBlokKeBankLatihan === 'function') {
            window.sinkronKuisBlokKeBankLatihan(blockIdx);
        }
    };

    window.a4SetLevelLatihanBlok = function(blockIdx, levelBaru) {
        if (!Array.isArray(window.contentBlocksData) || !window.contentBlocksData[blockIdx]) return;
        let lvl = String(levelBaru || 'C1').toUpperCase().trim();
        if (!['C1', 'C2', 'HOTS'].includes(lvl)) lvl = 'C1';
        window.contentBlocksData[blockIdx].tpLevel = lvl;
        if (typeof window.simpanKeDB === 'function') window.simpanKeDB();
        if (typeof window.sinkronKuisBlokKeBankLatihan === 'function') {
            window.sinkronKuisBlokKeBankLatihan(blockIdx, false);
        }
        window.a4JadwalkanRefresh(80);
    };

    window.a4GulirKeBlokKodeTP = function(kodeTP) {
        if (!kodeTP) return;
        let coba = 0;
        let t = setInterval(function() {
            coba++;
            let target = document.querySelector('#blocks-container > .block-wrapper[data-tp-kode="' + kodeTP + '"]');
            if (target) {
                clearInterval(t);
                target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                let shell = target.querySelector('.a4-paper-wrapper, .dynamic-block-shell') || target;
                shell.style.outline = '3px solid #38bdf8';
                shell.style.outlineOffset = '3px';
                setTimeout(function() {
                    shell.style.outline = '';
                    shell.style.outlineOffset = '';
                }, 2200);
                return;
            }
            if (coba >= 15) clearInterval(t);
        }, 180);
    };

    window.a4JadwalkanRefresh = function(delayMs) {
        clearTimeout(_a4Timer);
        _a4Timer = setTimeout(function() {
            window.a4SegarkanSemuaBlok();
        }, delayMs || 140);
    };

    // =========================================================================
    // 6. MESIN PRINT PDF A4 LANDSCAPE & EXPORT WORD (.doc) LANGSUNG
    // =========================================================================
    window.a4KumpulkanLembarSiapCetak = function() {
        let wrappers = document.querySelectorAll('#blocks-container > .block-wrapper');
        let lembarA4 = [];
        let mediaCatatan = [];

        wrappers.forEach(function(wrap, idx) {
            let cb = wrap.querySelector(':scope > .a4-paper-wrapper > .block-collapsible-area > .content-block, :scope > .dynamic-block-shell > .block-collapsible-area > .content-block, :scope > .content-block');
            if (!cb) return;
            let tipe = wrap.getAttribute('data-sheet-type') || window.a4DeteksiTipeBlok(cb, wrap);
            let judulBar = wrap.querySelector('.block-collapse-bar');
            let judulBlok = judulBar ? judulBar.innerText.replace(/[▼▲▾▴🖥️]/g, '').trim() : ('Bagian ' + (idx + 1));

            let blokDataCetak = (Array.isArray(window.contentBlocksData) && window.contentBlocksData[idx]) ? window.contentBlocksData[idx] : null;
            let isKuisAtauMedia = Boolean(
                tipe !== 'a4' ||
                window.a4ApakahBlokWidgetTetap(cb, wrap) ||
                (blokDataCetak && (blokDataCetak.type === 'quiz' || blokDataCetak.type === 'pdf_slides')) ||
                cb.querySelector('.quiz-container, .modul-interaktif-card, .gdrive-pdf-a4, iframe, video')
            );

            if (!isKuisAtauMedia) {
                let clone = cb.cloneNode(true);
                clone.querySelectorAll('.a4-type-meta, .block-controls, .btn-add-block-below, .btn-collapse-bottom-right, .drawing-layer, .draw-float-layer, .table-controls, .image-controls, script, style').forEach(function(el) {
                    el.remove();
                });
                let bersih = clone.innerHTML.trim();
                if (bersih && bersih.replace(/<[^>]*>/g, '').trim().length > 0) {
                    lembarA4.push({ nomor: lembarA4.length + 1, judul: judulBlok, html: bersih });
                }
            } else {
                let jenis = 'Media Digital / Interaktif';
                if (cb.querySelector('.quiz-container') || (blokDataCetak && blokDataCetak.type === 'quiz')) jenis = 'Kuis Interaktif';
                else if (cb.querySelector('.modul-interaktif-card')) jenis = 'Modul Visual Interaktif';
                else if (cb.querySelector('.gdrive-pdf-a4') || wrap.querySelector('.pdf-landscape-block')) jenis = 'Slide / Dokumen PDF';
                else if (cb.querySelector('iframe, video')) jenis = 'Video / Media Sematan';
                mediaCatatan.push({ judul: judulBlok, jenis: jenis });
            }
        });

        return { lembarA4: lembarA4, mediaCatatan: mediaCatatan };
    };

    window.a4BangunLabelFooterCetak = function(fallbackJudul) {
        let hapusKurung = function(s) {
            return String(s || '')
                .replace(/\s*\([^)]*\)/g, '')
                .replace(/\s*:\s*$/, '')
                .replace(/\s+/g, ' ')
                .trim();
        };

        if (typeof window.ckDeteksiStrukturHalamanAktif === 'function') {
            let info = window.ckDeteksiStrukturHalamanAktif();
            if (info && info.tipe === 'subbab') {
                let babT = hapusKurung(info.babTitle);
                let subT = hapusKurung(info.title);
                if (babT && subT) return babT + ': ' + subT;
                return babT || subT;
            }
            if (info && info.tipe === 'bab' && info.title) {
                return hapusKurung(info.title);
            }
        }

        // Fallback baca langsung dari window.pagesData bila di luar struktur standar
        let slugAktif = String((new URLSearchParams(window.location.search).get('bab')) || window.babAktif || '').trim().toLowerCase();
        let pages = Array.isArray(window.pagesData) ? window.pagesData : [];
        let idx = pages.findIndex(function(p) { return p && String(p.slug || '').trim().toLowerCase() === slugAktif; });
        if (idx > -1) {
            let cur = pages[idx];
            let curLvl = Number(cur.level) || 0;
            let subT = hapusKurung(cur.title);
            if (curLvl >= 2) {
                for (let i = idx - 1; i >= 0; i--) {
                    if (pages[i] && (Number(pages[i].level) || 0) === 1) {
                        let babT = hapusKurung(pages[i].title);
                        return babT ? (babT + ': ' + subT) : subT;
                    }
                }
            }
            return subT;
        }

        return hapusKurung(fallbackJudul || 'Materi Pembelajaran');
    };

    window.a4PrintAtauExportMateri = function(format) {
        if (window.a4ApakahHalamanHome()) {
            return alert('ℹ️ Buka salah satu halaman Bab Materi terlebih dahulu untuk mencetak lembar A4 Landscape.');
        }

        let data = window.a4KumpulkanLembarSiapCetak();
        if (data.lembarA4.length === 0) {
            return alert('⚠️ Tidak ada blok bertipe Lembar A4 pada halaman ini.');
        }

        let judulHal = (typeof window.maDeteksiJudulHalamanAktif === 'function')
            ? window.maDeteksiJudulHalamanAktif()
            : (document.title || 'MATERI_A4_LANDSCAPE');

        let labelFooterKiri = window.a4BangunLabelFooterCetak(judulHal);
        let escFoot = function(s) {
            return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        };

        let sheetsHtml = data.lembarA4.map(function(sheet, i) {
            let isLast = (i === data.lembarA4.length - 1);
            let noHal = i + 1;
            return '<div class="a4-physical-sheet' + (isLast ? ' is-last' : '') + '">' +
                '<div class="a4-sheet-body">' + sheet.html + '</div>' +
                '<div class="a4-sheet-footer">' +
                    '<span class="a4-footer-left">' + escFoot(labelFooterKiri) + '</span>' +
                    '<span class="a4-footer-right">Halaman ' + noHal + '</span>' +
                '</div>' +
            '</div>';
        }).join('');

        let cssCetak =
            '* { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }' +
            'body { font-family: "Quicksand", "Times New Roman", Arial, sans-serif; font-size: 18pt; line-height: 1.5; color: #111111; margin: 0; padding: 0; background: #cbd5e1; }' +
            '.a4-physical-sheet { width: 297mm; height: 209.5mm; padding: 7.5mm 15mm 8mm 15mm; margin: 16px auto; background: #ffffff; box-shadow: 0 6px 24px rgba(0,0,0,0.18); page-break-after: always; break-after: page; overflow-wrap: break-word; display: flex; flex-direction: column; justify-content: space-between; }' +
            '.a4-physical-sheet.is-last { page-break-after: auto; break-after: auto; }' +
            '.a4-sheet-body { flex: 1 1 auto; min-height: 0; overflow: hidden; }' +
            '.a4-sheet-body > :first-child { margin-top: 0 !important; }' +
            '.a4-sheet-footer { flex: 0 0 auto; display: flex; justify-content: space-between; align-items: center; gap: 12px; padding-top: 4pt; margin-top: 4pt; border-top: 1px solid #cbd5e1; font-family: "Poppins", "Quicksand", Arial, sans-serif; font-size: 10.5pt; color: #475569; }' +
            '.a4-footer-left { font-weight: 600; }' +
            '.a4-footer-right { font-weight: 700; white-space: nowrap; }' +
            '.a4-physical-sheet img { max-width: 100% !important; height: auto !important; }' +
            '.a4-physical-sheet table { width: 100% !important; border-collapse: collapse !important; margin: 8pt 0; }' +
            '.a4-physical-sheet th, .a4-physical-sheet td { border: 1px solid #475569 !important; padding: 5pt 7pt !important; vertical-align: top; }' +
            '.a4-physical-sheet h1 { font-size: 20pt; margin: 0 0 8pt 0; } .a4-physical-sheet h2 { font-size: 15pt; margin: 8pt 0 5pt 0; } .a4-physical-sheet h3 { font-size: 12.5pt; margin: 6pt 0 4pt 0; }' +
            '.a4-physical-sheet p { margin: 0 0 5pt 0; }' +
            '.a4-print-bar { position: sticky; top: 0; z-index: 99; background: #0b3954; color: #fff; padding: 10px 18px; display: flex; justify-content: space-between; align-items: center; font-family: Poppins, Arial, sans-serif; font-size: 13px; }' +
            '.a4-print-bar button { border: none; border-radius: 20px; padding: 7px 14px; font-weight: bold; cursor: pointer; font-size: 12px; margin-left: 6px; }' +
            '@page { size: A4 landscape; margin: 0; }' +
            '@media print { body { background: #ffffff !important; } .a4-print-bar { display: none !important; } .a4-physical-sheet { width: 297mm !important; height: 209.5mm !important; margin: 0 !important; box-shadow: none !important; } }';

        if (format === 'word') {
            let wordSheets = data.lembarA4.map(function(sheet, i) {
                let brk = (i < data.lembarA4.length - 1)
                    ? '<br clear="all" style="page-break-before:always; mso-break-type:section-break">'
                    : '';
                let wordFooter =
                    '<table style="width:100%; border-collapse:collapse; border:none; border-top:1px solid #94a3b8; margin-top:14pt;">' +
                        '<tr>' +
                            '<td style="border:none; padding:4pt 0 0 0; font-size:9pt; color:#475569; text-align:left;">' + escFoot(labelFooterKiri) + '</td>' +
                            '<td style="border:none; padding:4pt 0 0 0; font-size:9pt; color:#475569; font-weight:bold; text-align:right;">Halaman ' + (i + 1) + '</td>' +
                        '</tr>' +
                    '</table>';
                return '<div class="SectionA4">' + sheet.html + wordFooter + '</div>' + brk;
            }).join('');

            let wordHtml =
                '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="[http://www.w3.org/TR/REC-html40](http://www.w3.org/TR/REC-html40)">' +
                '<head><meta charset="utf-8"><title>' + judulHal + '</title>' +
                '<style>' +
                    '@page SectionA4 { size: 297mm 210mm; mso-page-orientation: landscape; margin: 7.5mm 15mm 15mm 15mm; }' +
                    'div.SectionA4 { page: SectionA4; font-family: "Times New Roman", serif; font-size: 18pt; line-height: 1.5; }' +
                    'table { width: 100%; border-collapse: collapse; } th, td { border: 1px solid #333; padding: 5pt; }' +
                    'img { max-width: 100%; height: auto; }' +
                '</style></head><body lang="ID">' + wordSheets + '</body></html>';

            let blob = new Blob(['\ufeff', wordHtml], { type: 'application/msword' });
            let url = URL.createObjectURL(blob);
            let a = document.createElement('a');
            a.href = url;
            a.download = 'MATERI_A4_LANDSCAPE_' + judulHal.toUpperCase().replace(/[^A-Z0-9]+/g, '_') + '.doc';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(function() { URL.revokeObjectURL(url); }, 3000);
            return;
        }

        let win = window.open('', '_blank', 'width=1160,height=780');
        if (!win) return alert('Pop-up diblokir browser. Izinkan pop-up untuk mencetak lembar A4 Landscape.');

        let infoSkip = data.mediaCatatan.length > 0
            ? (' (' + data.mediaCatatan.length + ' blok media/kuis dilewati otomatis)')
            : '';

        let htmlDoc =
            '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Print A4 Landscape - ' + judulHal + '</title>' +
            '<style>' + cssCetak + '</style></head><body>' +
            '<div class="a4-print-bar">' +
                '<div><b>🖨️ Lembar Materi A4 Landscape (Margin 1,5 cm)</b> — ' + data.lembarA4.length + ' Lembar' + infoSkip + '</div>' +
                '<div>' +
                    '<button type="button" style="background:#f1c40f; color:#0b3954;" onclick="window.print()">🖨️ Cetak / Save PDF</button>' +
                    '<button type="button" style="background:#38bdf8; color:#0b3954;" onclick="window.opener && window.opener.a4PrintAtauExportMateri(\'word\')">📄 Export Word</button>' +
                    '<button type="button" style="background:#e74c3c; color:#ffffff;" onclick="window.close()">✕ Tutup</button>' +
                '</div>' +
            '</div>' +
            sheetsHtml +
            '</body></html>';

        win.document.open();
        win.document.write(htmlDoc);
        win.document.close();

        let imgs = Array.from(win.document.querySelectorAll('img'));
        let done = false;
        function triggerPrint() {
            if (done) return;
            done = true;
            win.focus();
            setTimeout(function() { win.print(); }, 350);
        }
        if (imgs.length === 0) {
            triggerPrint();
        } else {
            let loaded = 0;
            imgs.forEach(function(img) {
                if (img.complete) loaded++;
                else img.onload = img.onerror = function() {
                    loaded++;
                    if (loaded >= imgs.length) triggerPrint();
                };
            });
            if (loaded >= imgs.length) triggerPrint();
            else setTimeout(triggerPrint, 2000);
        }
    };

    // =========================================================================
    // 7. CSS OVERRIDE A4 LANDSCAPE + MODE FULLSCREEN 1 HALAMAN + NAVIGASI
    // =========================================================================
    window.a4PasangCSS = function() {
        let old = document.getElementById('a4-layout-engine-css');
        if (old) old.remove();
        let st = document.createElement('style');
        st.id = 'a4-layout-engine-css';
        st.textContent =
            ':root { --a4-screen-scale: 1; --a4-visual-width: 84vw; --a4-present-scale: 1; --a4-present-width: 90vw; }' +

            /* Tombol kanan bawah (Dark Mode, Zoom +/-, Fullscreen 1-Page, Scroll) */
            '.fast-scroll-btns { z-index: 9550 !important; pointer-events: auto !important; zoom: 1 !important; transform: translateZ(0); }' +
            '.fast-scroll-btns button { pointer-events: auto !important; cursor: pointer !important; display: flex; align-items: center; justify-content: center; }' +
            'body.drawing-mode-active .fast-scroll-btns, body.strict-mode-active .fast-scroll-btns, body.modal-open-lock .fast-scroll-btns, body.a4-present-mode-active .fast-scroll-btns { display: none !important; }' +

            /* Tombol 1-Page kecil di ujung kanan bar judul blok */
            '.a4-block-present-btn {' +
                'background: #e0f2fe; color: #0369a1; border: 1px solid #7dd3fc; border-radius: 8px;' +
                'height: 28px; padding: 0 9px; font-size: 13px; cursor: pointer; flex-shrink: 0;' +
                'display: inline-flex; align-items: center; justify-content: center; transition: 0.15s;' +
            '}' +
            '.a4-block-present-btn:hover { background: #0284c7; color: #ffffff; border-color: #0284c7; }' +

            /* Wadah utama ruang kerja materi (kecuali Home) */
            'body.a4-workspace-active #main-editor-wrapper { background-color: #dbe4ee !important; padding-top: 18px !important; padding-bottom: 70px !important; }' +
            'body.a4-workspace-active #blocks-container { width: 100% !important; max-width: 100% !important; gap: 22px !important; align-items: center !important; }' +
            'body.a4-workspace-active #blocks-container > .block-wrapper { width: 100% !important; display: flex !important; justify-content: center !important; }' +

            /* Area Draw menutupi 100% seluruh kertas putih dari tepi ke tepi */
            'body.a4-workspace-active .block-collapsible-area { position: relative !important; }' +
            'body.a4-workspace-active .block-collapsible-area > canvas.drawing-layer {' +
                'position: absolute !important; top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important;' +
                'width: 100% !important; height: 100% !important; margin: 0 !important; padding: 0 !important; max-width: none !important;' +
            '}' +

            /* JENIS 1: LEMBAR KERTAS A4 LANDSCAPE FIX (1123x794px) */
            'body.a4-workspace-active .block-wrapper.sheet-is-a4:not(.pdf-focus-fullscreen) > .a4-paper-wrapper,' +
            'body.a4-workspace-active .block-wrapper.sheet-is-a4:not(.pdf-focus-fullscreen) > .dynamic-block-shell {' +
                'width: 1123px !important; max-width: 1123px !important; min-width: 1123px !important;' +
                'zoom: var(--a4-screen-scale, 1);' +
                'margin: 0 auto !important; position: relative !important;' +
            '}' +
            'body.a4-workspace-active .block-wrapper.sheet-is-a4 > .a4-paper-wrapper > .block-collapsible-area > .content-block,' +
            'body.a4-workspace-active .block-wrapper.sheet-is-a4 > .dynamic-block-shell > .block-collapsible-area > .content-block {' +
                'width: 1123px !important; max-width: 1123px !important;' +
                'min-height: 794px !important;' +
                'padding: 28.35px 56.7px 56.7px 56.7px !important;' +
                'font-size: 18pt !important; line-height: 1.5;' +
                'background-color: #ffffff;' +
                'border: 1px solid #94a3b8 !important;' +
                'border-radius: 3px !important;' +
                'box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14) !important;' +
                'box-sizing: border-box !important;' +
            '}' +
            'body.a4-workspace-active .block-wrapper.sheet-is-a4 .content-block > :first-child {' +
                'margin-top: 0 !important;' +
            '}' +
            /* Pastikan paragraf/list lama tanpa ukuran manual otomatis ikut ke 18pt, tanpa menimpa ukuran manual */
            'body.a4-workspace-active .block-wrapper.sheet-is-a4 .content-block p:not([style*="font-size"]),' +
            'body.a4-workspace-active .block-wrapper.sheet-is-a4 .content-block div:not([style*="font-size"]),' +
            'body.a4-workspace-active .block-wrapper.sheet-is-a4 .content-block li:not([style*="font-size"]) {' +
                'font-size: inherit;' +
            '}' +
            /* Footer Mode Slides (Tampil di bagian bawah kertas A4 saat 1-Page Fullscreen aktif) */
            '.a4-slide-footer {' +
                'display: none; position: absolute; left: 56.7px; right: 56.7px; bottom: 12px; z-index: 2;' +
                'justify-content: space-between; align-items: center; gap: 16px;' +
                'padding-top: 5px; border-top: 1px solid #cbd5e1;' +
                'font-family: "Poppins", "Quicksand", Arial, sans-serif; font-size: 10.5pt; line-height: 1.25;' +
                'color: #475569; pointer-events: none; user-select: none;' +
            '}' +
            '.a4-sfoot-left { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }' +
            '.a4-sfoot-right { font-weight: 700; white-space: nowrap; flex-shrink: 0; }' +
            'body.a4-present-mode-active .block-wrapper.sheet-is-a4.a4-present-current .a4-slide-footer { display: flex !important; }' +

            /* Siku panduan margin 1,5cm (56.7px) pada A4 Landscape saat Admin di Mode Edit */
            'body.a4-workspace-active.mode-edit-aktif:not(.a4-present-mode-active) .block-wrapper.sheet-is-a4 > .a4-paper-wrapper > .block-collapsible-area > .content-block:not(.bg-pattern-lines):not(.bg-pattern-grid):not(.bg-pattern-dots),' +
            'body.a4-workspace-active.force-edit-mode:not(.a4-present-mode-active) .block-wrapper.sheet-is-a4 > .a4-paper-wrapper > .block-collapsible-area > .content-block:not(.bg-pattern-lines):not(.bg-pattern-grid):not(.bg-pattern-dots) {' +
                'background-image: url("data:image/svg+xml,%3Csvg xmlns=\'[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)\' width=\'1123\' height=\'794\' viewBox=\'0 0 1123 794\'%3E%3Cpath d=\'M 36 56.7 L 56.7 56.7 L 56.7 36\' fill=\'none\' stroke=\'%23cbd5e1\' stroke-width=\'1.4\'/%3E%3Cpath d=\'M 1087 56.7 L 1066.3 56.7 L 1066.3 36\' fill=\'none\' stroke=\'%23cbd5e1\' stroke-width=\'1.4\'/%3E%3Cpath d=\'M 36 737.3 L 56.7 737.3 L 56.7 758\' fill=\'none\' stroke=\'%23cbd5e1\' stroke-width=\'1.4\'/%3E%3Cpath d=\'M 1087 737.3 L 1066.3 737.3 L 1066.3 758\' fill=\'none\' stroke=\'%23cbd5e1\' stroke-width=\'1.4\'/%3E%3C/svg%3E") !important;' +
                'background-repeat: no-repeat !important; background-position: top center !important;' +
            '}' +

            /* JENIS 2: BLOK KUIS, MODUL INTERAKTIF, VIDEO, & PDF — LEBAR IDENTIK DENGAN LEMBAR A4 LANDSCAPE */
            'body.a4-workspace-active .block-wrapper.sheet-is-media:not(.pdf-focus-fullscreen) > .a4-paper-wrapper,' +
            'body.a4-workspace-active .block-wrapper.sheet-is-media:not(.pdf-focus-fullscreen) > .dynamic-block-shell,' +
            'body.a4-workspace-active .block-wrapper:not(.pdf-focus-fullscreen) > .pdf-landscape-block {' +
                'width: var(--a4-visual-width, 84vw) !important; max-width: var(--a4-visual-width, 84vw) !important; min-width: 0 !important;' +
                'zoom: 1 !important;' +
                'margin: 0 auto !important; position: relative !important; box-sizing: border-box !important;' +
            '}' +
            'body.a4-workspace-active .block-wrapper.sheet-is-media > .a4-paper-wrapper > .block-collapsible-area > .content-block,' +
            'body.a4-workspace-active .block-wrapper.sheet-is-media > .dynamic-block-shell > .block-collapsible-area > .content-block {' +
                'width: 100% !important; max-width: 100% !important;' +
                'min-height: 100px !important; height: auto !important;' +
                'padding: 20px 26px !important;' +
                'background-color: #ffffff;' +
                'border-radius: 0 0 10px 10px !important;' +
                'box-sizing: border-box !important;' +
            '}' +
            'body.a4-workspace-active .block-wrapper.sheet-is-media.has-embedded-widget > .a4-paper-wrapper > .block-collapsible-area > .content-block,' +
            'body.a4-workspace-active .block-wrapper.sheet-is-media.has-embedded-widget > .dynamic-block-shell > .block-collapsible-area > .content-block {' +
                'padding: 0 !important; background-color: transparent !important; border: none !important; box-shadow: none !important;' +
            '}' +
            'body.a4-workspace-active .block-wrapper.sheet-is-media .quiz-container {' +
                'width: 100% !important; max-width: 100% !important; box-sizing: border-box !important;' +
            '}' +
            'body.a4-workspace-active .block-wrapper.sheet-is-media .quiz-question-text { padding-right: 44px; }' +

            /* Posisi tombol kontrol blok rapi */
            'body.a4-workspace-active .block-wrapper.has-a4-strip > .a4-paper-wrapper > .block-controls,' +
            'body.a4-workspace-active .block-wrapper.has-a4-strip > .dynamic-block-shell > .block-controls {' +
                'top: 34px !important; right: 10px !important; left: auto !important; flex-direction: row !important;' +
            '}' +
            'body.a4-workspace-active .block-wrapper:not(.has-a4-strip) > .a4-paper-wrapper > .block-controls,' +
            'body.a4-workspace-active .block-wrapper:not(.has-a4-strip) > .dynamic-block-shell > .block-controls {' +
                'top: 10px !important; right: 12px !important; left: auto !important; flex-direction: row !important;' +
            '}' +
            'body.a4-workspace-active .a4-paper-wrapper > .block-controls button,' +
            'body.a4-workspace-active .dynamic-block-shell > .block-controls button {' +
                'width: auto !important; border-bottom: none !important; border-right: 1px solid #e2e8f0 !important;' +
            '}' +
            'body.a4-workspace-active .btn-add-block-below {' +
                'left: 50% !important; right: auto !important; bottom: -16px !important; transform: translateX(-50%) !important;' +
            '}' +

            /* Strip status tipis di atas lembar A4 (khusus Admin Mode Edit) */
            '.a4-sheet-admin-strip { display: none; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; padding: 5px 10px; background: #1e293b; color: #f8fafc; font-family: Poppins, sans-serif; font-size: 10.5px; border-radius: 6px 6px 0 0; }' +
            'body.a4-workspace-active.mode-edit-aktif .a4-sheet-admin-strip,' +
            'body.a4-workspace-active.force-edit-mode .a4-sheet-admin-strip { display: flex; }' +
            'body.drawing-mode-active .a4-sheet-admin-strip, body.drawing-mode-active .a4-overflow-cutline { display: none !important; }' +
            '.a4-strip-left { display: flex; align-items: center; gap: 6px; flex: 1 1 0%; min-width: 240px; }' +
            '.a4-strip-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; flex-shrink: 0; }' +
            '.a4-tp-select { flex: 1 1 auto; width: auto; max-width: 100%; min-width: 0; padding: 3px 9px; border-radius: 10px; border: 1px solid #38bdf8; background: #0284c7; color: #ffffff; font-family: Poppins, sans-serif; font-size: 10.5px; font-weight: 800; cursor: pointer; outline: none; }' +
            '.a4-tp-select option { background: #0f172a; color: #f8fafc; font-weight: 600; }' +
            '.a4-tp-level-select { padding: 3px 7px; border-radius: 10px; border: 1px solid #c084fc; background: #6d28d9; color: #ffffff; font-family: Poppins, sans-serif; font-size: 10.5px; font-weight: 800; cursor: pointer; outline: none; }' +
            '.a4-tp-level-select option { background: #0f172a; color: #f8fafc; }' +
            '.a4-badge-type { font-weight: 800; padding: 2px 8px; border-radius: 10px; }' +
            '.a4-badge-type.is-a4 { background: #0284c7; color: #ffffff; }' +
            '.a4-badge-type.is-media { background: #7e22ce; color: #ffffff; }' +
            '.a4-badge-ok { background: #15803d; color: #dcfce7; padding: 2px 7px; border-radius: 10px; font-weight: 700; }' +
            '.a4-badge-warn { background: #b91c1c; color: #fee2e2; padding: 2px 7px; border-radius: 10px; font-weight: 800; }' +
            '.a4-strip-btn { background: rgba(255,255,255,0.14); color: #ffffff; border: 1px solid rgba(255,255,255,0.3); border-radius: 12px; padding: 2px 9px; font-family: Poppins, sans-serif; font-size: 10px; font-weight: 700; cursor: pointer; }' +
            '.a4-strip-btn:hover { background: #f1c40f; color: #0b3954; border-color: #f1c40f; }' +
            '.a4-strip-btn.is-split { background: #ea580c; border-color: #fde047; color: #ffffff; }' +

            /* Garis potong merah batas bawah 1 halaman A4 Landscape (210mm) */
            '.a4-overflow-cutline { display: none; position: absolute; left: 0; right: 0; border-top: 2.5px dashed #dc2626; z-index: 80; pointer-events: none; text-align: center; }' +
            'body.a4-workspace-active.mode-edit-aktif .a4-overflow-cutline,' +
            'body.a4-workspace-active.force-edit-mode .a4-overflow-cutline { display: block; }' +
            '.a4-overflow-cutline span { display: inline-block; transform: translateY(-50%); background: #dc2626; color: #ffffff; font-family: Poppins, sans-serif; font-size: 9.5px; font-weight: 800; padding: 2px 10px; border-radius: 12px; }' +

            /* =================================================================
               MODE FULLSCREEN 1 HALAMAN (PRESENTATION / FOCUS VIEW)
               ================================================================= */
            'body.a4-present-mode-active { overflow: hidden !important; background: #0f172a !important; }' +
            'body.a4-present-mode-active #header-wrap,' +
            'body.a4-present-mode-active #main-nav,' +
            'body.a4-present-mode-active #admin-menu-bar,' +
            'body.a4-present-mode-active .toolbar-wrapper,' +
            'body.a4-present-mode-active .bottom-breadcrumb-bar,' +
            'body.a4-present-mode-active #page-cakupan-panel-wrap,' +
            'body.a4-present-mode-active .right-edge-adder,' +
            'body.a4-present-mode-active .preview-btn,' +
            'body.a4-present-mode-active .myworld-floating-btn,' +
            'body.a4-present-mode-active .mypet-floating-btn { display: none !important; }' +

            'body.a4-present-mode-active #main-editor-wrapper {' +
                'position: fixed !important; inset: 0 !important; z-index: 9400 !important;' +
                'width: 100vw !important; height: 100dvh !important; margin: 0 !important;' +
                'padding: 8px 10px 46px 10px !important; background: #0f172a !important;' +
                'display: block !important; overflow-y: auto !important; overflow-x: hidden !important;' +
                '-webkit-overflow-scrolling: touch !important; overscroll-behavior: contain !important;' +
                'box-sizing: border-box !important; zoom: 1 !important;' +
            '}' +
            'body.a4-present-mode-active.drawing-mode-active #main-editor-wrapper { padding-top: 46px !important; }' +
            'body.a4-present-mode-active #home-three-col-layout {' +
                'width: 100% !important; max-width: 100% !important; min-height: calc(100dvh - 54px) !important;' +
                'height: auto !important; margin: 0 auto !important; padding: 0 !important;' +
                'display: flex !important; flex-direction: column !important; align-items: center !important;' +
                'justify-content: flex-start !important; overflow: visible !important;' +
            '}' +
            'body.a4-present-mode-active #blocks-container {' +
                'width: 100% !important; height: auto !important; margin: auto 0 !important;' +
                'gap: 0 !important; flex-shrink: 0 !important; overflow: visible !important;' +
            '}' +
            'body.a4-present-mode-active #blocks-container > .block-wrapper { display: none !important; padding: 0 !important; margin: 0 !important; }' +
            'body.a4-present-mode-active #blocks-container > .block-wrapper.a4-present-current {' +
                'display: flex !important; justify-content: center !important; align-items: flex-start !important;' +
                'width: 100% !important; height: auto !important; flex-shrink: 0 !important; overflow: visible !important;' +
            '}' +
            'body.a4-present-mode-active #blocks-container > .block-wrapper.a4-present-current .block-collapsible-area { display: block !important; height: auto !important; overflow: visible !important; }' +
            'body.a4-present-mode-active #blocks-container > .block-wrapper.a4-present-current .block-collapse-bar,' +
            'body.a4-present-mode-active #blocks-container > .block-wrapper.a4-present-current .a4-sheet-admin-strip,' +
            'body.a4-present-mode-active #blocks-container > .block-wrapper.a4-present-current .block-controls,' +
            'body.a4-present-mode-active #blocks-container > .block-wrapper.a4-present-current .btn-add-block-below,' +
            'body.a4-present-mode-active #blocks-container > .block-wrapper.a4-present-current .btn-collapse-bottom-right,' +
            'body.a4-present-mode-active #blocks-container > .block-wrapper.a4-present-current .a4-overflow-cutline { display: none !important; }' +

            'body.a4-present-mode-active .block-wrapper.sheet-is-a4.a4-present-current > .a4-paper-wrapper,' +
            'body.a4-present-mode-active .block-wrapper.sheet-is-a4.a4-present-current > .dynamic-block-shell {' +
                'zoom: var(--a4-present-scale, 1) !important; border-radius: 6px !important; box-shadow: 0 18px 48px rgba(0, 0, 0, 0.55) !important;' +
            '}' +
            'body.a4-present-mode-active .block-wrapper.sheet-is-media.a4-present-current > .a4-paper-wrapper,' +
            'body.a4-present-mode-active .block-wrapper.sheet-is-media.a4-present-current > .dynamic-block-shell,' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current > .pdf-landscape-block {' +
                'width: var(--a4-present-width, 90vw) !important; max-width: 96vw !important; height: auto !important;' +
                'zoom: 1 !important; border-radius: 10px !important; overflow: visible !important; margin-bottom: 28px !important;' +
            '}' +

            /* Sembunyikan Header Tombol Kuis, Tombol Aksi Soal, & Info Kunci Admin Merah di Mode Presentasi */
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-header,' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .short-answer-box > div,' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-question-text > div:has(button[onclick*="hapusSoalSistem"]),' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-question-text button[onclick*="geserSoalInline"],' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-question-text button[onclick*="bukaModalFormSoalInline"],' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-question-text button[onclick*="pilihGambarUntukSoalInline"],' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-question-text button[onclick*="hapusSoalSistem"] {' +
                'display: none !important;' +
            '}' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-question-text { padding-right: 0 !important; }' +

            /* Skala Ideal (0,75x dari 2x / +50% dari Normal) Teks Uji Pemahaman & Media di Mode Presentasi */
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-container { padding: 20px 22px !important; }' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-question-card { padding: 18px 20px !important; margin-bottom: 18px !important; }' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-question-text,' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-question-text > div,' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-question-text .quiz-editable-field,' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-question-text .quiz-editable-field *:not(button) {' +
                'font-size: 22.5px !important; line-height: 1.45 !important;' +
            '}' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-question-text button {' +
                'font-size: 12px !important; padding: 4px 8px !important;' +
            '}' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-option-btn,' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-option-btn span,' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-option-btn .quiz-editable-field,' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-option-btn .quiz-editable-field *:not(button) {' +
                'font-size: 21px !important; line-height: 1.4 !important;' +
            '}' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-option-btn { padding: 10px 15px !important; }' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-options input[type="radio"],' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-options input[type="checkbox"] {' +
                'width: 18px !important; height: 18px !important; margin-top: 9px !important;' +
            '}' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .short-answer-box input,' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .short-answer-box textarea {' +
                'font-size: 21px !important; padding: 10px 14px !important; line-height: 1.4 !important;' +
            '}' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .short-answer-box > div {' +
                'font-size: 16.5px !important; line-height: 1.45 !important; padding: 9px 12px !important;' +
            '}' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-container .btn-action {' +
                'font-size: 13.5px !important; padding: 7px 14px !important;' +
            '}' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current [id^="bahas-box-"] { padding: 16px 18px !important; }' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current [id^="bahas-box-"] .content-block,' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current [id^="bahas-box-"] .content-block *:not(button) {' +
                'font-size: 21px !important; line-height: 1.5 !important;' +
            '}' +
            'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-nav-btn {' +
                'width: 33px !important; height: 33px !important; font-size: 13.5px !important;' +
            '}' +
            'body.a4-present-mode-active .block-wrapper.sheet-is-media:not(.has-embedded-widget).a4-present-current .content-block {' +
                'font-size: 19.5px !important; line-height: 1.5 !important;' +
            '}' +

            /* Judul Content Block di Kiri Bawah Mode Presentasi */
            '.a4-present-corner-title {' +
                'display: none; position: fixed; bottom: 8px; left: 16px; z-index: 10045;' +
                'max-width: calc(50vw - 185px); color: #e2e8f0; font-family: Poppins, sans-serif;' +
                'font-size: 13.5px; font-weight: 800; line-height: 1.25; letter-spacing: 0.2px;' +
                'white-space: nowrap; overflow: hidden; text-overflow: ellipsis;' +
                'text-shadow: 0 1px 4px rgba(0,0,0,0.65); pointer-events: none;' +
            '}' +

            /* Bar Navigasi Bawah Fullscreen 1 Halaman (Versi Mini & Ramping) */
            '.a4-present-nav-bar {' +
                'display: none; position: fixed; bottom: 6px; left: 50%; transform: translateX(-50%);' +
                'z-index: 10050; align-items: center; gap: 5px; padding: 4px 8px; max-width: 96vw;' +
                'background: rgba(15, 23, 42, 0.92); backdrop-filter: blur(8px); color: #f8fafc;' +
                'border: 1px solid rgba(148, 163, 184, 0.32); border-radius: 999px;' +
                'box-shadow: 0 6px 20px rgba(0, 0, 0, 0.42); font-family: Poppins, sans-serif; box-sizing: border-box;' +
            '}' +
            '.a4-pnav-btn {' +
                'border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.1); color: #ffffff;' +
                'border-radius: 999px; padding: 3px 9px; font-family: Poppins, sans-serif; font-size: 10.5px;' +
                'line-height: 1.3; font-weight: 700; cursor: pointer; white-space: nowrap; transition: 0.15s;' +
            '}' +
            '.a4-pnav-btn:hover:not(:disabled) { background: #38bdf8; color: #0b3954; border-color: #38bdf8; }' +
            '.a4-pnav-btn:disabled { opacity: 0.35; cursor: not-allowed; }' +
            '.a4-pnav-btn.is-draw { background: #fef08a; color: #0b3954; border-color: #facc15; }' +
            '.a4-pnav-btn.is-draw.is-active { background: #16a34a; color: #ffffff; border-color: #4ade80; }' +
            '.a4-pnav-btn.is-exit { background: #dc2626; border-color: #ef4444; color: #ffffff; }' +
            '.a4-pnav-btn.is-exit:hover { background: #b91c1c; color: #ffffff; }' +
            '.a4-pnav-picker-wrap { position: relative; display: inline-flex; align-items: center; }' +
            '.a4-pnav-picker-btn {' +
                'display: inline-flex; align-items: center; gap: 5px; background: rgba(30, 41, 59, 0.96); color: #f8fafc;' +
                'border: 1px solid rgba(148, 163, 184, 0.42); border-radius: 999px; padding: 3px 10px;' +
                'font-family: Poppins, sans-serif; font-size: 10.5px; line-height: 1.3; font-weight: 700; cursor: pointer;' +
                'max-width: 140px; transition: 0.15s;' +
            '}' +
            '.a4-pnav-picker-btn:hover { border-color: #38bdf8; background: #1e293b; }' +
            '.a4-pnav-picker-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }' +
            '.a4-pnav-picker-arrow { font-size: 9.5px; color: #38bdf8; flex-shrink: 0; }' +
            '.a4-present-page-menu {' +
                'display: none; position: absolute; bottom: calc(100% + 10px); left: 50%; transform: translateX(-50%);' +
                'width: min(340px, 88vw); background: #0f172a; border: 1.5px solid #38bdf8; border-radius: 12px;' +
                'box-shadow: 0 14px 36px rgba(0, 0, 0, 0.6); overflow: hidden; z-index: 10060; flex-direction: column;' +
            '}' +
            '.a4-present-page-menu.is-open { display: flex; }' +
            '.a4-pmenu-head {' +
                'padding: 9px 12px; font-size: 11.5px; font-weight: 800; color: #7dd3fc;' +
                'background: rgba(2, 132, 199, 0.18); border-bottom: 1px solid rgba(148, 163, 184, 0.25);' +
            '}' +
            '.a4-pmenu-list { max-height: min(320px, 52dvh); overflow-y: auto; padding: 6px; display: flex; flex-direction: column; gap: 3px; }' +
            '.a4-pmenu-item {' +
                'width: 100%; border: none; background: transparent; color: #e2e8f0; text-align: left;' +
                'padding: 8px 10px; border-radius: 8px; font-family: Poppins, sans-serif; font-size: 12px;' +
                'font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: 0.12s;' +
            '}' +
            '.a4-pmenu-item:hover { background: rgba(56, 189, 248, 0.2); color: #ffffff; }' +
            '.a4-pmenu-item.is-active { background: #0284c7; color: #ffffff; font-weight: 800; }' +
            '.a4-pmenu-no {' +
                'min-width: 22px; height: 22px; border-radius: 6px; background: rgba(255,255,255,0.14);' +
                'display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; flex-shrink: 0;' +
            '}' +
            '.a4-pmenu-txt { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }' +
            '.a4-pmenu-dot { color: #fde047; font-size: 11px; flex-shrink: 0; }' +
            '.a4-pnav-sep { width: 1px; height: 14px; background: rgba(255,255,255,0.22); flex-shrink: 0; }' +

            /* Dark Mode lengkap untuk ruang kerja A4 Landscape */
            'body.dark-mode-active.a4-workspace-active #main-editor-wrapper { background-color: #0f172a !important; }' +
            'body.dark-mode-active.a4-workspace-active .block-wrapper.sheet-is-a4 > .a4-paper-wrapper > .block-collapsible-area > .content-block,' +
            'body.dark-mode-active.a4-workspace-active .block-wrapper.sheet-is-media:not(.has-embedded-widget) > .a4-paper-wrapper > .block-collapsible-area > .content-block {' +
                'background-color: #1e293b !important; color: #f1f5f9 !important; border-color: #334155 !important;' +
            '}' +

            /* HP (<=768px): tetap responsif penuh 100% */
            '@media (max-width: 768px) {' +
                'body.a4-workspace-active .block-wrapper:not(.pdf-focus-fullscreen) > .a4-paper-wrapper,' +
                'body.a4-workspace-active .block-wrapper:not(.pdf-focus-fullscreen) > .dynamic-block-shell,' +
                'body.a4-workspace-active .block-wrapper:not(.pdf-focus-fullscreen) > .pdf-landscape-block,' +
                'body.a4-workspace-active .block-wrapper.sheet-is-a4 > .a4-paper-wrapper > .block-collapsible-area > .content-block,' +
                'body.a4-workspace-active .block-wrapper.sheet-is-media > .a4-paper-wrapper > .block-collapsible-area > .content-block {' +
                    'width: 100% !important; max-width: 100% !important; min-width: 0 !important; zoom: 1 !important;' +
                '}' +
                'body.a4-workspace-active .block-wrapper.sheet-is-a4 > .a4-paper-wrapper > .block-collapsible-area > .content-block { min-height: 220px !important; padding: 8px 14px 16px 14px !important; }' +
                '.a4-present-corner-title { display: none !important; }' +
                '.a4-present-nav-bar { padding: 4px 7px; gap: 4px; bottom: 6px; }' +
                '.a4-pnav-btn { padding: 3px 8px; font-size: 10px; }' +
                '.a4-pnav-picker-btn { max-width: 110px; font-size: 10px; padding: 3px 7px; }' +
                'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-question-text,' +
                'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-question-text > div,' +
                'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-question-text .quiz-editable-field,' +
                'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-question-text .quiz-editable-field *:not(button),' +
                'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-option-btn,' +
                'body.a4-present-mode-active .block-wrapper.a4-present-current .quiz-option-btn span,' +
                'body.a4-present-mode-active .block-wrapper.a4-present-current .short-answer-box input,' +
                'body.a4-present-mode-active .block-wrapper.a4-present-current .short-answer-box textarea,' +
                'body.a4-present-mode-active .block-wrapper.a4-present-current [id^="bahas-box-"] .content-block,' +
                'body.a4-present-mode-active .block-wrapper.a4-present-current [id^="bahas-box-"] .content-block *:not(button) { font-size: 17px !important; }' +
                'body.a4-present-mode-active .block-wrapper.a4-present-current .short-answer-box > div { font-size: 14px !important; }' +
            '}';
        document.head.appendChild(st);
    };

    window.a4PasangTombolPrintAdmin = function() {
        let bar = document.getElementById('admin-menu-bar');
        if (bar) {
            if (!document.getElementById('btn-admin-print-a4')) {
                let span = document.createElement('span');
                span.id = 'btn-admin-print-a4';
                span.innerHTML = '🖨️ Print A4';
                span.title = 'Cetak Lembar Materi A4 Landscape (Margin 1,5 cm) ke PDF atau Word';
                span.onclick = function() { window.a4PrintAtauExportMateri('pdf'); };
                let btnMA = document.getElementById('btn-admin-modul-ajar');
                if (btnMA) bar.insertBefore(span, btnMA);
                else bar.appendChild(span);
            }
            let oldPresAdmin = document.getElementById('btn-admin-present-a4');
            if (oldPresAdmin) oldPresAdmin.remove();
        }

        // Pasang tombol cepat Mode Fullscreen 1 Halaman di panel bulat kanan bawah (untuk Siswa & Guru)
        let fastBtns = document.querySelector('.fast-scroll-btns');
        if (fastBtns && !document.getElementById('btn-a4-present-global')) {
            let btn = document.createElement('button');
            btn.type = 'button';
            btn.id = 'btn-a4-present-global';
            btn.innerText = '🖥️';
            btn.title = 'Mode Fullscreen 1 Halaman (Prev / Next)';
            btn.style.display = window.a4ApakahHalamanHome() ? 'none' : 'flex';
            btn.onclick = function() { window.a4ToggleFullscreenHalaman(); };
            let fsBtn = document.getElementById('btn-fullscreen-global');
            if (fsBtn) fastBtns.insertBefore(btn, fsBtn);
            else fastBtns.appendChild(btn);
        }
    };

    // Pengaman tombol kanan bawah (Dark Mode & Zoom +/- tetap berfungsi penuh di semua halaman)
    window.a4PastikanTombolKananBawahAktif = function() {
        if (typeof window.toggleDarkModeGlobal !== 'function') {
            window.toggleDarkModeGlobal = function() {
                let isDark = document.body.classList.toggle('dark-mode-active');
                try { localStorage.setItem('pref_dark_mode_mahardika', isDark ? '1' : '0'); } catch (e) {}
                let btn = document.getElementById('btn-darkmode-global');
                if (btn) btn.innerText = isDark ? '☀️' : '🌙';
            };
        }

        if (typeof window.ubahZoomTeksGlobal !== 'function') {
            window.ubahZoomTeksGlobal = function(stepDir) {
                let cur = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--user-page-zoom')) || 1;
                let next = Math.round((cur + (stepDir > 0 ? 0.1 : -0.1)) * 100) / 100;
                if (next < 0.6) next = 0.6;
                if (next > 1.5) next = 1.5;
                document.documentElement.style.setProperty('--user-page-zoom', String(next));
                try { localStorage.setItem('pref_page_zoom_mahardika', String(next)); } catch (e) {}
                if (typeof window.ckSamakanLebarDenganContentBlock === 'function') {
                    setTimeout(window.ckSamakanLebarDenganContentBlock, 60);
                }
            };
        }
    };

    // =========================================================================
    // 8. INISIALISASI OBSERVER RINGAN & KEYBOARD SHORTCUT FULLSCREEN
    // =========================================================================
    document.addEventListener('keydown', function(e) {
        if (!_a4PresentActive) return;

        let activeEl = document.activeElement;
        let isTyping = activeEl && (
            activeEl.tagName === 'INPUT' ||
            activeEl.tagName === 'TEXTAREA' ||
            activeEl.tagName === 'SELECT' ||
            activeEl.isContentEditable
        );

        if (e.key === 'Escape') {
            if (window.isDrawingMode && typeof window.toggleDrawingMode === 'function') {
                window.toggleDrawingMode();
                return;
            }
            window.a4TutupFullscreenHalaman(false);
            return;
        }

        if (isTyping) return;

        if (e.key === 'ArrowRight' || e.key === 'PageDown') {
            e.preventDefault();
            window.a4GantiHalamanFullscreen(1);
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
            e.preventDefault();
            window.a4GantiHalamanFullscreen(-1);
        }
    });

    document.addEventListener('fullscreenchange', function() {
        if (document.fullscreenElement) {
            if (_a4PresentActive) _a4NativeFSActive = true;
        } else if (_a4PresentActive && _a4NativeFSActive) {
            window.a4TutupFullscreenHalaman(true);
        }
    });

    document.addEventListener('DOMContentLoaded', function() {
        window.a4PasangCSS();
        window.a4PastikanTombolKananBawahAktif();
        window.a4PasangTombolPrintAdmin();
        setTimeout(window.a4PasangTombolPrintAdmin, 900);
        window.a4JadwalkanRefresh(180);

        let _a4ResizeRaf = null;
        window.addEventListener('resize', function() {
            if (_a4ResizeRaf) return;
            _a4ResizeRaf = requestAnimationFrame(function() {
                _a4ResizeRaf = null;
                window.a4HitungSkalaLayar();
            });
        });

        window.addEventListener('mrd:blocks-updated', function() {
            if (!_a4Updating) window.a4JadwalkanRefresh(100);
        });

        let container = document.getElementById('blocks-container');
        if (container) {
            container.addEventListener('input', function(e) {
                if (e.target && e.target.closest && e.target.closest('.sheet-is-a4')) {
                    window.a4JadwalkanRefresh(260);
                }
            });
        }

        let threeCol = document.querySelector('.home-three-col-layout');
        if (threeCol) {
            new MutationObserver(function() {
                window.a4JadwalkanRefresh(100);
            }).observe(threeCol, { attributes: true, attributeFilter: ['class'] });
        }

        let lastBodySig = '';
        let bacaBodySig = function() {
            let cl = document.body.classList;
            return (cl.contains('mode-edit-aktif') ? '1' : '0') +
                   (cl.contains('force-edit-mode') ? '1' : '0') +
                   (cl.contains('drawing-mode-active') ? '1' : '0') +
                   (cl.contains('a4-present-mode-active') ? '1' : '0') +
                   (cl.contains('dark-mode-active') ? '1' : '0');
        };
        lastBodySig = bacaBodySig();
        new MutationObserver(function() {
            let curSig = bacaBodySig();
            if (curSig !== lastBodySig) {
                lastBodySig = curSig;
                window.a4JadwalkanRefresh(120);
            }
        }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    });
})();