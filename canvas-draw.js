/* =========================================================================
   MODUL GOODNOTES ULTRA-HD & IFP BOARD DRAW ENGINE (V5 - ZERO-OFFSET)
   - Direct Edge-Probe Visual Rect (Kebal Bug CSS Zoom WebView/Chromium IFP)
   - Kalibrasi Fisik 3-Titik IFP Merah Putih (Hilangkan Paralaks Kaca IR)
   - Zero-Lag Bezier Tip Tracking (Tinta Menempel Tepat di Ujung Stylus)
   - Tekan Lama & Ketuk 2x -> Menu Paste Foto / Laso di Mode Draw
   - Toolbar Fit-Layar, Collapse Warna/Ukuran/Laso, Laso Bawa Gambar, PDF HD
   ========================================================================= */

window.DRAW_IFP_MODE_KEY = 'mahardika_draw_ifp_mode_v1';
window.DRAW_IFP_CAL_KEY = 'mahardika_draw_ifp_cal_v1';
window.DRAW_CUSTOM_COLORS_KEY = 'mahardika_draw_custom_colors_v1';
window.DRAW_LAST_LASSO_KEY = 'mahardika_draw_last_lasso_v1';

window.deteksiPerangkatIFP = function() {
    let ua = navigator.userAgent || '';
    let isApple = /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isApple) return false;
    let isTouch = (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) || ('ontouchstart' in window);
    let isAndroidWide = /Android/i.test(ua) && Math.max(window.screen.width || 0, window.innerWidth || 0) >= 900;
    let isWinTouch = /Windows/i.test(ua) && isTouch && Math.max(window.screen.width || 0, window.innerWidth || 0) >= 1200;
    return Boolean(isAndroidWide || isWinTouch);
};

window.ifpMode = (function() {
    try {
        let s = localStorage.getItem(window.DRAW_IFP_MODE_KEY);
        if (s === '1') return true;
        if (s === '0') return false;
    } catch (e) {}
    return window.deteksiPerangkatIFP();
})();

window.muatKalibrasiIFP = function() {
    try {
        let raw = localStorage.getItem(window.DRAW_IFP_CAL_KEY);
        if (raw) {
            let o = JSON.parse(raw);
            if (o && o.mode === 'grid9' && Array.isArray(o.points) && o.points.length === 9 && Array.isArray(o.cols) && Array.isArray(o.rows)) {
                return o;
            }
            if (o && Number.isFinite(o.dx) && Number.isFinite(o.dy)) {
                return { mode: 'flat', dx: o.dx, dy: o.dy };
            }
        }
    } catch (e) {}
    return { mode: 'flat', dx: 0, dy: 0 };
};

window.simpanKalibrasiIFP = function(arg1, arg2) {
    let clamp = function(v) { return Math.max(-160, Math.min(160, Math.round((Number(v) || 0) * 10) / 10)); };
    let clean;

    if (arg1 && typeof arg1 === 'object' && arg1.mode === 'grid9' && Array.isArray(arg1.points) && arg1.points.length === 9) {
        let pts = arg1.points.map(function(p) {
            return { dx: clamp(p.dx), dy: clamp(p.dy) };
        });
        let avgDx = pts.reduce(function(s, p) { return s + p.dx; }, 0) / 9;
        let avgDy = pts.reduce(function(s, p) { return s + p.dy; }, 0) / 9;
        clean = {
            mode: 'grid9',
            cols: arg1.cols || [0.08, 0.50, 0.92],
            rows: arg1.rows || [0.14, 0.50, 0.86],
            points: pts,
            dx: clamp(avgDx),
            dy: clamp(avgDy)
        };
    } else {
        clean = {
            mode: 'flat',
            dx: clamp(arg1),
            dy: clamp(arg2)
        };
    }

    window.ifpCalOffset = clean;
    try { localStorage.setItem(window.DRAW_IFP_CAL_KEY, JSON.stringify(clean)); } catch (e) {}
    return clean;
};

window.hitungOffsetKalibrasiIFP = function(clientX, clientY, customCal) {
    let cal = customCal || (window.ifpMode ? window.ifpCalOffset : null);
    if (!cal) return { dx: 0, dy: 0 };

    if (cal.mode === 'grid9' && Array.isArray(cal.points) && cal.points.length === 9) {
        let cols = cal.cols || [0.08, 0.50, 0.92];
        let rows = cal.rows || [0.14, 0.50, 0.86];
        let rx = clientX / Math.max(1, window.innerWidth);
        let ry = clientY / Math.max(1, window.innerHeight);

        let ci = rx <= cols[1] ? 0 : 1;
        let ri = ry <= rows[1] ? 0 : 1;

        let tx = (rx - cols[ci]) / Math.max(0.001, cols[ci + 1] - cols[ci]);
        let ty = (ry - rows[ri]) / Math.max(0.001, rows[ri + 1] - rows[ri]);
        tx = Math.max(-0.25, Math.min(1.25, tx));
        ty = Math.max(-0.25, Math.min(1.25, ty));

        let p00 = cal.points[ri * 3 + ci];
        let p10 = cal.points[ri * 3 + (ci + 1)];
        let p01 = cal.points[(ri + 1) * 3 + ci];
        let p11 = cal.points[(ri + 1) * 3 + (ci + 1)];

        let dxTop = p00.dx + (p10.dx - p00.dx) * tx;
        let dxBot = p01.dx + (p11.dx - p01.dx) * tx;
        let dyTop = p00.dy + (p10.dy - p00.dy) * tx;
        let dyBot = p01.dy + (p11.dy - p01.dy) * tx;

        return {
            dx: dxTop + (dxBot - dxTop) * ty,
            dy: dyTop + (dyBot - dyTop) * ty
        };
    }

    return { dx: cal.dx || 0, dy: cal.dy || 0 };
};

window.ifpCalOffset = window.muatKalibrasiIFP();

window.hitungDrawDPR = function() {
    if (window.ifpMode) return Math.min(Math.max(window.devicePixelRatio || 1.5, 1.5), 2.0);
    return Math.max(2.0, Math.min((window.devicePixelRatio || 2) * 1.35, 3.0));
};

window.DRAW_DPR = window.hitungDrawDPR();
window.isDrawingMode = false;

let currentDrawCtx = null;
let currentLiveCvs = null;
let currentLiveCtx = null;
let activeStrokeRect = null;
let isPenDown = false;
let activeTool = 'pen';
let activePointerId = null;
let penStartTime = 0;
let tapStartClientX = 0;
let tapStartClientY = 0;
let tapMaxMovePx = 0;
let lastDrawTap = { ts: 0, x: 0, y: 0, cvs: null };
let eraserLastMid = null;
let holdAnchorPt = null;
let liveRenderQueued = false;

window.penSize = 3.6;
window.penColor = '#e74c3c';
window.pencilOnly = !window.ifpMode;
window.drawUndoStack = [];
window.drawRedoStack = [];
window.drawPoints = [];
window.shapeHoldTimer = null;
window.isShapeRecognized = false;
window.activeSmartShape = null;
window.draggingSmartVertex = undefined;

let dirtyDrawCanvases = new Set();
let drawSaveDebounceTimer = null;

let laserStrokes = [], currentLaserStroke = null;
let globalLaserCvs = document.getElementById('laser-canvas');
let globalLaserCtx = globalLaserCvs ? globalLaserCvs.getContext('2d') : null;
let laserLastActiveTime = 0;

let lassoPath = [], isFloating = false, lassoTargetCanvas = null, floatUI = null;
window.lassoClipboardDataUrl = null;
window.lassoAttachedFloats = [];
window.lassoClipboardImages = [];

// =========================================================================
// 0. KALIBRASI VISUAL RECT LANGSUNG DI KANVAS (ANTI-GESER CSS ZOOM & IFP)
// =========================================================================
window.ambilZoomKumulatifElemen = function(el) {
    if (!el) return 1;
    if (typeof el.currentCSSZoom === 'number' && el.currentCSSZoom > 0) return el.currentCSSZoom;
    let z = 1, cur = el;
    while (cur && cur.nodeType === 1) {
        let cz = parseFloat(window.getComputedStyle(cur).zoom);
        if (!isNaN(cz) && cz > 0 && Math.abs(cz - 1) > 0.001) z *= cz;
        cur = cur.parentElement;
    }
    return z;
};

window.deteksiModeZoomRectBrowser = function() {
    if (window._browserZoomRectMode) return window._browserZoomRectMode;
    try {
        let host = document.createElement('div');
        host.style.cssText = 'position:fixed; left:100px; top:100px; width:100px; height:100px; zoom:0.5; pointer-events:none; visibility:hidden; z-index:-1;';
        document.body.appendChild(host);
        let r = host.getBoundingClientRect();
        host.remove();
        if (Math.abs(r.width - 50) < 6) {
            window._browserZoomRectMode = 'c0';
        } else if (Math.abs(r.width - 100) < 6) {
            window._browserZoomRectMode = (Math.abs(r.left - 50) < 6) ? 'c2' : 'c1';
        } else {
            window._browserZoomRectMode = 'c0';
        }
    } catch (e) {
        window._browserZoomRectMode = 'c0';
    }
    return window._browserZoomRectMode;
};

window.ambilVisualRectKanvas = function(cvs) {
    let r = cvs.getBoundingClientRect();
    let Z = window.ambilZoomKumulatifElemen(cvs);
    let c0 = { left: r.left, top: r.top, width: r.width, height: r.height, right: r.left + r.width, bottom: r.top + r.height };

    if (Math.abs(Z - 1) <= 0.005) return c0;

    let mode = window.deteksiModeZoomRectBrowser();
    if (mode === 'c1') {
        return { left: r.left * Z, top: r.top * Z, width: r.width * Z, height: r.height * Z, right: (r.left + r.width) * Z, bottom: (r.top + r.height) * Z };
    }
    if (mode === 'c2') {
        return { left: r.left, top: r.top, width: r.width * Z, height: r.height * Z, right: r.left + r.width * Z, bottom: r.top + r.height * Z };
    }
    return c0;
};

window.ambilKoordinatKanvas = function(cvs, clientX, clientY, cachedRect) {
    let cal = (window.ifpMode && typeof window.hitungOffsetKalibrasiIFP === 'function')
        ? window.hitungOffsetKalibrasiIFP(clientX, clientY)
        : { dx: 0, dy: 0 };
    let vx = clientX + cal.dx;
    let vy = clientY + cal.dy;

    let r = cachedRect || window.ambilVisualRectKanvas(cvs, clientX, clientY);
    let dpr = parseFloat(cvs.getAttribute('data-dpr')) || window.DRAW_DPR || 2;
    let logicW = (cvs.width > 0) ? (cvs.width / dpr) : (cvs.clientWidth || r.width || 1);
    let logicH = (cvs.height > 0) ? (cvs.height / dpr) : (cvs.clientHeight || r.height || 1);
    let scaleX = r.width > 0 ? (logicW / r.width) : 1;
    let scaleY = r.height > 0 ? (logicH / r.height) : 1;

    return { x: (vx - r.left) * scaleX, y: (vy - r.top) * scaleY, scaleX: scaleX, scaleY: scaleY };
};

// =========================================================================
// 0.2 KALIBRASI FISIK 9-TITIK (GRID 3×3 INTERPOLASI BILINEAR) KHUSUS IFP
// =========================================================================
window.mulaiKalibrasiTitikIFP = function() {
    window.tutupSemuaPopoverDraw();
    let old = document.getElementById('ifp-calibration-overlay');
    if (old) old.remove();

    let cols = [0.06, 0.50, 0.94];
    let rows = [0.12, 0.50, 0.88];
    let rowLabels = ['Atas', 'Tengah', 'Bawah'];
    let colLabels = ['Kiri', 'Tengah', 'Kanan'];

    let targets = [];
    for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
            targets.push({
                rx: cols[c],
                ry: rows[r],
                row: r,
                col: c,
                label: 'Titik ' + (targets.length + 1) + '/9 (' + colLabels[c] + ' ' + rowLabels[r] + ')'
            });
        }
    }

    let step = 0;
    let samples = [];
    let curXY = { x: 0, y: 0 };
    let isTesting = false;
    let draftCal = null;
    let lastCaptureTs = 0;

    let ov = document.createElement('div');
    ov.id = 'ifp-calibration-overlay';
    ov.style.cssText = 'position:fixed; inset:0; z-index:1000900; background:rgba(15,23,42,0.93); color:#ffffff; font-family:Poppins,sans-serif; touch-action:none; user-select:none;';
    ov.innerHTML =
        '<canvas id="ifp-cal-test-canvas" style="position:fixed; inset:0; width:100%; height:100%; pointer-events:none; display:none;"></canvas>' +
        '<div id="ifp-cal-hud" style="position:fixed; bottom:18px; left:50%; transform:translateX(-50%); text-align:center; background:#1e293b; border:1.5px solid #38bdf8; border-radius:14px; padding:12px 20px; width:470px; max-width:92vw; box-shadow:0 12px 28px rgba(0,0,0,0.45); z-index:5;">' +
            '<div style="font-weight:800; font-size:15px; color:#38bdf8;">🎯 Kalibrasi Akurasi Pena IFP (9 Titik)</div>' +
            '<div id="ifp-cal-step-lbl" style="font-size:12.5px; color:#e2e8f0; margin-top:4px;">Sentuh tepat di titik kuning tengah (+) pakai pena IFP.</div>' +
            '<div style="width:100%; height:6px; background:rgba(255,255,255,0.14); border-radius:999px; overflow:hidden; margin:8px 0;">' +
                '<div id="ifp-cal-prog-bar" style="width:0%; height:100%; background:#38bdf8; transition:width 0.18s;"></div>' +
            '</div>' +
            '<div id="ifp-cal-actions" style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap; margin-top:4px;">' +
                '<button type="button" id="btn-prev-cal-ifp" style="display:none; padding:5px 12px; border:1px solid #f59e0b; border-radius:8px; background:rgba(245,158,11,0.15); color:#fde68a; font-size:11.5px; font-weight:700; cursor:pointer;">↩️ Ulang Titik Sebelumnya</button>' +
                '<button type="button" id="btn-batal-cal-ifp" style="padding:5px 14px; border:1px solid #64748b; border-radius:8px; background:transparent; color:#cbd5e1; font-size:11.5px; font-weight:700; cursor:pointer;">Batal</button>' +
            '</div>' +
        '</div>' +
        '<div id="ifp-cal-target" style="position:fixed; width:64px; height:64px; transform:translate(-50%,-50%); pointer-events:none; display:flex; align-items:center; justify-content:center;">' +
            '<div style="position:absolute; width:64px; height:64px; border-radius:50%; border:2px solid #38bdf8; background:rgba(56,189,248,0.16);"></div>' +
            '<div style="position:absolute; width:42px; height:2px; background:#ef4444;"></div>' +
            '<div style="position:absolute; width:2px; height:42px; background:#ef4444;"></div>' +
            '<div style="position:absolute; width:9px; height:9px; border-radius:50%; background:#fde047;"></div>' +
        '</div>';
    document.body.appendChild(ov);

    let targetEl = document.getElementById('ifp-cal-target');
    let lblEl = document.getElementById('ifp-cal-step-lbl');
    let hudEl = document.getElementById('ifp-cal-hud');
    let progEl = document.getElementById('ifp-cal-prog-bar');
    let btnPrev = document.getElementById('btn-prev-cal-ifp');
    let actionsEl = document.getElementById('ifp-cal-actions');
    let testCvs = document.getElementById('ifp-cal-test-canvas');
    let testCtx = testCvs ? testCvs.getContext('2d') : null;
    let testDrawing = false;

    function posisikanHudAgarTidakMenghalangi(rowIdx) {
        if (rowIdx === 0) {
            hudEl.style.top = 'auto';
            hudEl.style.bottom = '18px';
        } else {
            hudEl.style.bottom = 'auto';
            hudEl.style.top = '18px';
        }
    }

    function setTarget() {
        let t = targets[step];
        curXY.x = Math.round(window.innerWidth * t.rx);
        curXY.y = Math.round(window.innerHeight * t.ry);
        targetEl.style.display = 'flex';
        targetEl.style.left = curXY.x + 'px';
        targetEl.style.top = curXY.y + 'px';
        lblEl.innerText = t.label + ' — Sentuh tepat di titik kuning tengah (+)';
        progEl.style.width = Math.round((step / targets.length) * 100) + '%';
        btnPrev.style.display = step > 0 ? 'inline-block' : 'none';
        posisikanHudAgarTidakMenghalangi(t.row);
    }

    function masukModeUjiAkurasi() {
        isTesting = true;
        targetEl.style.display = 'none';
        progEl.style.width = '100%';
        progEl.style.background = '#22c55e';
        posisikanHudAgarTidakMenghalangi(1);

        draftCal = { mode: 'grid9', cols: cols, rows: rows, points: samples.slice() };
        lblEl.innerHTML = '✅ <b>9 Titik Selesai!</b> Uji coretan hijau di pojok kanan atas &amp; seluruh layar, lalu klik <b>Simpan</b>.';

        if (testCvs && testCtx) {
            testCvs.style.display = 'block';
            testCvs.width = window.innerWidth;
            testCvs.height = window.innerHeight;
            testCtx.clearRect(0, 0, testCvs.width, testCvs.height);
            testCtx.font = 'bold 11px monospace';

            targets.forEach(function(t, idx) {
                let tx = Math.round(window.innerWidth * t.rx);
                let ty = Math.round(window.innerHeight * t.ry);
                let sp = samples[idx] || { dx: 0, dy: 0 };
                let rxNum = Math.round(sp.dx);
                let ryNum = Math.round(sp.dy);
                let isLarge = Math.hypot(rxNum, ryNum) > 45;

                testCtx.strokeStyle = isLarge ? '#f59e0b' : 'rgba(148,163,184,0.5)';
                testCtx.lineWidth = 1.5;
                testCtx.beginPath(); testCtx.arc(tx, ty, 12, 0, Math.PI * 2); testCtx.stroke();
                testCtx.fillStyle = '#fde047';
                testCtx.beginPath(); testCtx.arc(tx, ty, 3, 0, Math.PI * 2); testCtx.fill();

                let tag = '#' + (idx + 1) + ' (' + (rxNum >= 0 ? '+' : '') + rxNum + ',' + (ryNum >= 0 ? '+' : '') + ryNum + ')';
                testCtx.fillStyle = isLarge ? '#fbbf24' : '#cbd5e1';
                testCtx.textAlign = t.col === 2 ? 'right' : (t.col === 0 ? 'left' : 'center');
                let labelX = t.col === 2 ? (tx - 16) : (t.col === 0 ? (tx + 16) : tx);
                let labelY = t.row === 2 ? (ty - 16) : (ty + 24);
                testCtx.fillText(tag, labelX, labelY);
            });
        }

        actionsEl.innerHTML =
            '<button type="button" id="btn-simpan-cal-ifp" style="padding:7px 18px; border:none; border-radius:8px; background:#16a34a; color:#ffffff; font-size:12px; font-weight:800; cursor:pointer;">✅ Simpan Kalibrasi 9 Titik</button>' +
            '<button type="button" id="btn-ulang-cal-ifp" style="padding:7px 14px; border:1px solid #f59e0b; border-radius:8px; background:rgba(245,158,11,0.18); color:#fde68a; font-size:12px; font-weight:700; cursor:pointer;">🔄 Ulangi 9 Titik</button>' +
            '<button type="button" id="btn-batal-cal-ifp2" style="padding:7px 12px; border:1px solid #64748b; border-radius:8px; background:transparent; color:#cbd5e1; font-size:12px; font-weight:700; cursor:pointer;">Batal</button>';

        document.getElementById('btn-simpan-cal-ifp').addEventListener('pointerdown', function(ev) {
            ev.stopPropagation();
            let saved = window.simpanKalibrasiIFP(draftCal);
            if (!window.ifpMode) window.toggleIfpMode(true);
            ov.remove();
            let st = document.getElementById('save-status-bar');
            if (st) st.innerHTML = "<span style='color:#2ecc71; font-weight:700;'>🎯 Kalibrasi 9-Titik IFP tersimpan (Rata-rata X:" + (saved.dx >= 0 ? '+' : '') + saved.dx + "px, Y:" + (saved.dy >= 0 ? '+' : '') + saved.dy + "px)</span>";
        });
        document.getElementById('btn-ulang-cal-ifp').addEventListener('pointerdown', function(ev) {
            ev.stopPropagation();
            ov.remove();
            window.mulaiKalibrasiTitikIFP();
        });
        document.getElementById('btn-batal-cal-ifp2').addEventListener('pointerdown', function(ev) {
            ev.stopPropagation();
            ov.remove();
        });
    }

    setTarget();

    btnPrev.addEventListener('pointerdown', function(e) {
        e.stopPropagation();
        if (step > 0) {
            samples.pop();
            step--;
            lastCaptureTs = Date.now();
            setTarget();
        }
    });

    document.getElementById('btn-batal-cal-ifp').addEventListener('pointerdown', function(e) {
        e.stopPropagation();
        ov.remove();
    });

    ov.addEventListener('pointerdown', function(e) {
        if (e.target.closest('#ifp-cal-hud')) return;
        if (e.isPrimary === false) return;
        e.preventDefault();

        if (!isTesting) {
            let now = Date.now();
            if (now - lastCaptureTs < 400) return;

            let dx = curXY.x - e.clientX;
            let dy = curXY.y - e.clientY;
            if (Math.hypot(dx, dy) > 150) {
                lblEl.innerHTML = '<span style="color:#fbbf24;">⚠️ Sentuhan terlalu jauh dari target (telapak/pantulan). Ketuk tepat di titik kuning (+) ' + targets[step].label + '!</span>';
                return;
            }

            lastCaptureTs = now;
            samples.push({ dx: dx, dy: dy });
            step++;
            if (step < targets.length) {
                setTarget();
            } else {
                masukModeUjiAkurasi();
            }
            return;
        }

        if (testCtx && draftCal) {
            testDrawing = true;
            let off = window.hitungOffsetKalibrasiIFP(e.clientX, e.clientY, draftCal);
            testCtx.strokeStyle = '#4ade80';
            testCtx.lineWidth = 3.5;
            testCtx.lineCap = 'round';
            testCtx.lineJoin = 'round';
            testCtx.beginPath();
            testCtx.moveTo(e.clientX + off.dx, e.clientY + off.dy);
            testCtx.lineTo(e.clientX + off.dx + 0.1, e.clientY + off.dy + 0.1);
            testCtx.stroke();
        }
    });

    ov.addEventListener('pointermove', function(e) {
        if (!isTesting || !testDrawing || !testCtx || !draftCal) return;
        e.preventDefault();
        let off = window.hitungOffsetKalibrasiIFP(e.clientX, e.clientY, draftCal);
        testCtx.lineTo(e.clientX + off.dx, e.clientY + off.dy);
        testCtx.stroke();
    });

    ov.addEventListener('pointerup', function() { testDrawing = false; });
    ov.addEventListener('pointercancel', function() { testDrawing = false; });
};

window.resetKalibrasiTitikIFP = function() {
    window.simpanKalibrasiIFP(0, 0);
    window.tutupSemuaPopoverDraw();
    let st = document.getElementById('save-status-bar');
    if (st) st.innerHTML = "<span style='color:#38bdf8;'>↺ Kalibrasi IFP direset ke 0px</span>";
};

// =========================================================================
// 0.5 LIVE CANVAS, GPU SNAPSHOT, & DEBOUNCED SAVE
// =========================================================================
window.buatSalinanKanvasGPU = function(cvs) {
    let snap = document.createElement('canvas');
    snap.width = cvs.width;
    snap.height = cvs.height;
    snap.getContext('2d').drawImage(cvs, 0, 0);
    return snap;
};

window.pulihkanKanvasDariGPU = function(ctx, snapCvs) {
    if (!ctx || !snapCvs) return;
    let cvs = ctx.canvas;
    let dpr = parseFloat(cvs.getAttribute('data-dpr')) || window.DRAW_DPR || 2;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1.0;
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    ctx.drawImage(snapCvs, 0, 0, cvs.width, cvs.height);
    ctx.restore();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
};

window.catatUndoGPU = function(cvs) {
    if (!cvs || cvs.width === 0 || cvs.height === 0) return;
    window.drawUndoStack.push({ cvs: cvs, snap: window.buatSalinanKanvasGPU(cvs) });
    if (window.drawUndoStack.length > 24) {
        let drop = window.drawUndoStack.shift();
        if (drop && drop.snap) { drop.snap.width = 0; drop.snap.height = 0; }
    }
    window.drawRedoStack = [];
};

window.siapkanLiveCanvasUntuk = function(mainCvs) {
    if (!mainCvs || !mainCvs.parentElement) return null;
    let p = mainCvs.parentElement;
    let live = p.querySelector(':scope > canvas.drawing-live-layer');
    if (!live) {
        live = document.createElement('canvas');
        live.className = 'drawing-live-layer';
        p.appendChild(live);
    }

    let dpr = parseFloat(mainCvs.getAttribute('data-dpr')) || window.DRAW_DPR || 2;
    let logicW = mainCvs.width / dpr;
    let logicH = mainCvs.height / dpr;

    if (live.width !== mainCvs.width || live.height !== mainCvs.height) {
        live.width = mainCvs.width;
        live.height = mainCvs.height;
    }
    live.setAttribute('data-dpr', dpr);

    let mainZ = parseInt(window.getComputedStyle(mainCvs).zIndex, 10);
    live.style.zIndex = String((isNaN(mainZ) ? 10 : mainZ) + 1);
    live.style.display = 'block';

    let lCtx = live.getContext('2d');
    lCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lCtx.imageSmoothingEnabled = true;
    lCtx.imageSmoothingQuality = 'high';
    lCtx.lineCap = 'round';
    lCtx.lineJoin = 'round';
    lCtx.clearRect(0, 0, logicW, logicH);
    return { cvs: live, ctx: lCtx };
};

window.bersihkanLiveCanvas = function(liveCvs) {
    let target = liveCvs || currentLiveCvs;
    if (!target) return;
    let ctx = target.getContext('2d');
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, target.width, target.height);
    ctx.restore();
};

window.jadwalkanSimpanDraw = function(cvs) {
    if (cvs) dirtyDrawCanvases.add(cvs);
    let st = document.getElementById('save-status-bar');
    if (st) st.innerHTML = "<span style='color:#e67e22;'>✍️ Menyimpan coretan...</span>";
    clearTimeout(drawSaveDebounceTimer);
    drawSaveDebounceTimer = setTimeout(function() { window.flushSimpanDraw(true); }, 450);
};

window.flushSimpanDraw = function(kirimKeDB) {
    clearTimeout(drawSaveDebounceTimer);
    drawSaveDebounceTimer = null;
    if (dirtyDrawCanvases.size === 0) return;

    dirtyDrawCanvases.forEach(function(cvs) {
        if (cvs && document.body.contains(cvs) && cvs.width > 0 && cvs.height > 0) {
            window.simpanDataDrawingTarget(cvs, cvs.toDataURL('image/png'));
        }
    });
    dirtyDrawCanvases.clear();
    if (kirimKeDB !== false && typeof window.simpanKeDB === 'function') window.simpanKeDB();
};

// =========================================================================
// 1. MESIN SLIDE PDF HD
// =========================================================================
window.prosesUploadPDFMateri = async function(input) {
    let file = input.files && input.files[0];
    if (!file) return;
    if (!window.pdfjsLib) return alert("Mesin PDF.js sedang dimuat, silakan tunggu 2 detik lalu coba lagi.");

    let st = document.getElementById('save-status-bar');
    if (st) st.innerHTML = "<span style='color:#f39c12; font-weight:bold;'>⏳ Mengonversi PDF ke Slide HD...</span>";

    try {
        let arrayBuffer = await file.arrayBuffer();
        let pdfDoc = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let slidesArr = [], targetW = 1684, targetH = 1191;

        for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
            if (st) st.innerHTML = "<span style='color:#f39c12; font-weight:bold;'>⏳ Slide HD " + pageNum + " / " + pdfDoc.numPages + "...</span>";
            let page = await pdfDoc.getPage(pageNum);
            let uv = page.getViewport({ scale: 1 });
            let vp = page.getViewport({ scale: Math.min(targetW / uv.width, targetH / uv.height) });

            let off = document.createElement('canvas');
            off.width = targetW; off.height = targetH;
            let oCtx = off.getContext('2d');
            oCtx.imageSmoothingEnabled = true;
            oCtx.imageSmoothingQuality = 'high';
            oCtx.fillStyle = '#ffffff';
            oCtx.fillRect(0, 0, targetW, targetH);
            oCtx.save();
            oCtx.translate((targetW - vp.width) / 2, (targetH - vp.height) / 2);
            await page.render({ canvasContext: oCtx, viewport: vp }).promise;
            oCtx.restore();

            let fd = new FormData();
            fd.append("file", off.toDataURL('image/jpeg', 0.88));
            fd.append("upload_preset", "studykawan_video");
            let res = await fetch("https://api.cloudinary.com/v1_1/rtkfvwvg/image/upload", { method: "POST", body: fd });
            let data = await res.json();
            if (!data.secure_url) throw new Error(data.error ? data.error.message : "Gagal unggah slide");
            slidesArr.push({ bg: data.secure_url, drawing: "", floatImages: [] });
            off.width = 0; off.height = 0;
        }

        let pdfTitle = file.name.toLowerCase().endsWith('.pdf') ? file.name.slice(0, -4) : file.name;
        window.contentBlocksData.push({
            type: 'pdf_slides', title: pdfTitle, activeSlide: 0, slides: slidesArr,
            bg: '#ffffff', pattern: '', color: '#333333', width: 'L', padTop: '25px', padBot: '25px', drawing: '', floatImages: []
        });
        window.renderBlocks();
        if (typeof window.simpanKeDB === 'function') window.simpanKeDB();
        if (st) st.innerHTML = "<span style='color:#2ecc71; font-weight:bold;'>✓ PDF HD Berhasil Disimpan!</span>";
    } catch (err) {
        alert("Gagal memproses PDF: " + err.message);
    }
    input.value = "";
};

window.gantiSlidePDF = function(blockIdx, arah) {
    window.flushSimpanDraw(false);
    let blok = window.contentBlocksData[blockIdx];
    if (!blok || blok.type !== 'pdf_slides' || !Array.isArray(blok.slides)) return;
    let curCvs = document.querySelector('.drawing-layer[data-index="' + blockIdx + '"][data-slide-index="' + blok.activeSlide + '"]');
    if (curCvs && blok.slides[blok.activeSlide]) blok.slides[blok.activeSlide].drawing = curCvs.toDataURL('image/png');
    let nextIdx = (blok.activeSlide || 0) + arah;
    if (nextIdx < 0 || nextIdx >= blok.slides.length) return;
    blok.activeSlide = nextIdx;
    window.renderBlocks();
    if (typeof window.simpanKeDB === 'function') window.simpanKeDB();
};

window.lompatKeSlidePDF = function(blockIdx, nilaiInput) {
    window.flushSimpanDraw(false);
    let blok = window.contentBlocksData[blockIdx];
    if (!blok || blok.type !== 'pdf_slides' || !Array.isArray(blok.slides)) return;
    let targetIdx = Math.max(0, Math.min(blok.slides.length - 1, (parseInt(nilaiInput, 10) || 1) - 1));
    if (targetIdx === blok.activeSlide) return;
    let curCvs = document.querySelector('.drawing-layer[data-index="' + blockIdx + '"][data-slide-index="' + blok.activeSlide + '"]');
    if (curCvs && blok.slides[blok.activeSlide]) blok.slides[blok.activeSlide].drawing = curCvs.toDataURL('image/png');
    blok.activeSlide = targetIdx;
    window.renderBlocks();
    if (typeof window.simpanKeDB === 'function') window.simpanKeDB();
};

window.pdfSwipeStartX = null;
window.mulaiSwipeSlidePDF = function(e) { if (!window.isDrawingMode) window.pdfSwipeStartX = e.clientX; };
window.akhirSwipeSlidePDF = function(e, blockIdx) {
    if (window.isDrawingMode || window.pdfSwipeStartX === null) return;
    let dx = e.clientX - window.pdfSwipeStartX;
    window.pdfSwipeStartX = null;
    if (Math.abs(dx) > 75) window.gantiSlidePDF(blockIdx, dx < 0 ? 1 : -1);
};
window.toggleFokusSlidePDF = function(blockIdx) {
    window.flushSimpanDraw(false);
    window.focusedPdfBlockIndex = (window.focusedPdfBlockIndex === blockIdx) ? -1 : blockIdx;
    window.renderBlocks();
};

window.exportSlidePDFKeA4 = async function(blockIdx) {
    window.flushSimpanDraw(false);
    let blok = window.contentBlocksData[blockIdx];
    if (!blok || !Array.isArray(blok.slides) || blok.slides.length === 0) return;
    let curCvs = document.querySelector('.drawing-layer[data-index="' + blockIdx + '"][data-slide-index="' + blok.activeSlide + '"]');
    if (curCvs && blok.slides[blok.activeSlide]) blok.slides[blok.activeSlide].drawing = curCvs.toDataURL('image/png');

    function loadImg(src) {
        return new Promise(function(resolve) {
            if (!src) return resolve(null);
            let im = new Image(); im.crossOrigin = "anonymous";
            im.onload = function() { resolve(im); }; im.onerror = function() { resolve(null); };
            im.src = src;
        });
    }

    let expW = 1684, expH = 1191, pages = [];
    for (let i = 0; i < blok.slides.length; i++) {
        let s = blok.slides[i];
        let c = document.createElement('canvas'); c.width = expW; c.height = expH;
        let ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, expW, expH);
        let bg = await loadImg(s.bg); if (bg) ctx.drawImage(bg, 0, 0, expW, expH);
        let fImgs = s.floatImages || [];
        for (let j = 0; j < fImgs.length; j++) {
            let fi = fImgs[j], im = await loadImg(fi.src);
            if (im) ctx.drawImage(im, (parseFloat(fi.xPct) || 10) / 100 * expW, (parseFloat(fi.yPct) || 10) / 100 * expH, (parseFloat(fi.wPct) || 25) / 100 * expW, (parseFloat(fi.hPct) || 25) / 100 * expH);
        }
        let dr = await loadImg(s.drawing); if (dr) ctx.drawImage(dr, 0, 0, expW, expH);
        pages.push(c.toDataURL('image/jpeg', 0.92));
    }

    let win = window.open('', '_blank');
    if (!win) return alert("Izinkan pop-up untuk export PDF.");
    let html = '<html><head><title>' + (blok.title || 'Slide PDF') + '</title><style>@page{size:A4 landscape;margin:0;}body{margin:0;}.page-slide{width:297mm;height:210mm;page-break-after:always;display:flex;align-items:center;justify-content:center;}.page-slide:last-child{page-break-after:auto;}.page-slide img{width:100%;height:100%;object-fit:contain;}</style></head><body>' +
        pages.map(function(src) { return '<div class="page-slide"><img src="' + src + '"></div>'; }).join('') + '</body></html>';
    win.document.write(html); win.document.close(); win.focus();
    setTimeout(function() { win.print(); }, 600);
};

// =========================================================================
// 2. KANVAS RETINA, KURVA BEZIER HALUS, & UNDO/REDO GPU
// =========================================================================
window.siapkanKonteksRetina = function(cvs) {
    let dpr = parseFloat(cvs.getAttribute('data-dpr')) || window.DRAW_DPR || 2;
    let ctx = cvs.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    return ctx;
};

window.gambarKurvaHalus = function(ctx, pts) {
    if (!pts || pts.length === 0) return;
    ctx.beginPath();
    if (pts.length === 1) {
        ctx.arc(pts[0].x, pts[0].y, Math.max(0.6, ctx.lineWidth / 2), 0, Math.PI * 2);
        ctx.fillStyle = ctx.strokeStyle;
        ctx.fill();
        return;
    }
    ctx.moveTo(pts[0].x, pts[0].y);
    if (pts.length === 2) {
        ctx.lineTo(pts[1].x, pts[1].y);
    } else {
        for (let i = 1; i < pts.length - 1; i++) {
            ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
        }
        let last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);
    }
    ctx.stroke();
};

window.ambilDataDrawingTarget = function(cvs) {
    let fbIdx = cvs.getAttribute('data-fb-index');
    let blockIdx = cvs.getAttribute('data-index');
    let slideIdx = cvs.getAttribute('data-slide-index');
    let qIdx = cvs.getAttribute('data-q-index');
    if (fbIdx !== null && window.floatingBoxesData && window.floatingBoxesData[fbIdx]) return window.floatingBoxesData[fbIdx].drawing || "";
    if (blockIdx !== null && window.contentBlocksData && window.contentBlocksData[blockIdx]) {
        let b = window.contentBlocksData[blockIdx];
        if (b.type === 'pdf_slides' && slideIdx !== null && b.slides && b.slides[slideIdx]) return b.slides[slideIdx].drawing || "";
        if (b.type === 'quiz' && qIdx !== null && b.questions && b.questions[qIdx]) return b.questions[qIdx].drawing || "";
        return b.drawing || "";
    }
    return "";
};

window.simpanDataDrawingTarget = function(cvs, dataUrl) {
    let fbIdx = cvs.getAttribute('data-fb-index');
    let blockIdx = cvs.getAttribute('data-index');
    let slideIdx = cvs.getAttribute('data-slide-index');
    let qIdx = cvs.getAttribute('data-q-index');
    if (fbIdx !== null && window.floatingBoxesData && window.floatingBoxesData[fbIdx]) {
        window.floatingBoxesData[fbIdx].drawing = dataUrl;
    } else if (blockIdx !== null && window.contentBlocksData && window.contentBlocksData[blockIdx]) {
        let b = window.contentBlocksData[blockIdx];
        if (b.type === 'pdf_slides' && slideIdx !== null && b.slides && b.slides[slideIdx]) b.slides[slideIdx].drawing = dataUrl;
        else if (b.type === 'quiz' && qIdx !== null && b.questions && b.questions[qIdx]) b.questions[qIdx].drawing = dataUrl;
        else b.drawing = dataUrl;
    }
};

window._drawResizeObserver = null;
window._drawResizeTimer = null;

function inisialisasiSemuaCanvas() {
    window.DRAW_DPR = window.hitungDrawDPR();
    document.querySelectorAll('.drawing-layer').forEach(function(cvs) {
        inisialisasiSatuCanvas(cvs);
        if (window.ResizeObserver && cvs.parentElement && !cvs.parentElement.getAttribute('data-draw-ro')) {
            if (!window._drawResizeObserver) {
                window._drawResizeObserver = new ResizeObserver(function() {
                    if (isPenDown || isFloating || window.activeSmartShape) return;
                    clearTimeout(window._drawResizeTimer);
                    window._drawResizeTimer = setTimeout(function() {
                        if (!isPenDown && !isFloating && !window.activeSmartShape) inisialisasiSemuaCanvas();
                    }, 180);
                });
            }
            cvs.parentElement.setAttribute('data-draw-ro', '1');
            window._drawResizeObserver.observe(cvs.parentElement);
        }
    });
}
window.inisialisasiSemuaCanvas = inisialisasiSemuaCanvas;

function inisialisasiSatuCanvas(cvs) {
    let p = cvs.parentElement;
    if (!p) return;
    let cw = Math.round(cvs.clientWidth || p.clientWidth || p.offsetWidth);
    let ch = Math.round(cvs.clientHeight || p.clientHeight || p.offsetHeight);
    if (cw === 0 || ch === 0) return;

    let dpr = window.hitungDrawDPR();
    let maxTex = window.ifpMode ? 3072 : 4096;
    if (Math.max(cw, ch) * dpr > maxTex) dpr = Math.max(1.25, maxTex / Math.max(cw, ch));

    let targetW = Math.round(cw * dpr), targetH = Math.round(ch * dpr);
    let sv = window.ambilDataDrawingTarget(cvs);
    let needResize = (Math.abs(cvs.width - targetW) > 2 || Math.abs(cvs.height - targetH) > 2);

    if (needResize || (!cvs.getAttribute('data-loaded') && sv)) {
        let liveBackup = null;
        if (needResize && cvs.width > 0 && cvs.height > 0 && cvs.getAttribute('data-loaded') === 'true' && (dirtyDrawCanvases.has(cvs) || !sv)) {
            liveBackup = window.buatSalinanKanvasGPU(cvs);
        }
        cvs.width = targetW;
        cvs.height = targetH;
        cvs.setAttribute('data-css-w', cw);
        cvs.setAttribute('data-css-h', ch);
        cvs.setAttribute('data-dpr', dpr);

        let ctx = window.siapkanKonteksRetina(cvs);
        ctx.clearRect(0, 0, cw, ch);
        if (liveBackup) {
            ctx.drawImage(liveBackup, 0, 0, cw, ch);
            cvs.setAttribute('data-loaded', 'true');
        } else if (sv) {
            let img = new Image();
            img.onload = function() {
                let c2 = window.siapkanKonteksRetina(cvs);
                c2.globalCompositeOperation = 'source-over';
                c2.drawImage(img, 0, 0, cw, ch);
                cvs.setAttribute('data-loaded', 'true');
            };
            img.src = sv;
        } else {
            cvs.setAttribute('data-loaded', 'true');
        }
    }
}

window.undoDraw = function() {
    if (window.drawUndoStack.length === 0) return;
    if (window.activeSmartShape) window.burnActiveSmartShape();
    stampLasso();
    let action = window.drawUndoStack.pop();
    if (!action || !action.cvs || !document.body.contains(action.cvs)) return;
    window.drawRedoStack.push({ cvs: action.cvs, snap: window.buatSalinanKanvasGPU(action.cvs) });
    window.pulihkanKanvasDariGPU(window.siapkanKonteksRetina(action.cvs), action.snap);
    window.jadwalkanSimpanDraw(action.cvs);
};

window.redoDraw = function() {
    if (window.drawRedoStack.length === 0) return;
    if (window.activeSmartShape) window.burnActiveSmartShape();
    stampLasso();
    let action = window.drawRedoStack.pop();
    if (!action || !action.cvs || !document.body.contains(action.cvs)) return;
    window.drawUndoStack.push({ cvs: action.cvs, snap: window.buatSalinanKanvasGPU(action.cvs) });
    window.pulihkanKanvasDariGPU(window.siapkanKonteksRetina(action.cvs), action.snap);
    window.jadwalkanSimpanDraw(action.cvs);
};

// =========================================================================
// 3. TOOLBAR KOMPAK FIT-LAYAR, MODE IFP + KALIBRASI, PALM REJECT, & LASER
// =========================================================================
window.DRAW_PRESET_COLORS = ['#111111', '#e74c3c', '#f97316', '#f1c40f', '#39ff14', '#16a34a', '#0284c7', '#192a56', '#8e44ad'];
window.DRAW_SIZE_OPTIONS = [{ label: 'XS', val: 1 }, { label: 'S', val: 1.8 }, { label: 'M', val: 3.6 }, { label: 'L', val: 7.2 }, { label: 'XL', val: 10.8 }];
window.activeCustomColorSlot = -1;
window.lastLassoTool = (function() {
    try { let s = localStorage.getItem(window.DRAW_LAST_LASSO_KEY); if (s === 'lasso' || s === 'lasso-box') return s; } catch (e) {}
    return 'lasso';
})();

window.muatWarnaKustomDraw = function() {
    try { let a = JSON.parse(localStorage.getItem(window.DRAW_CUSTOM_COLORS_KEY) || ''); if (Array.isArray(a) && a.length === 3) return a; } catch (e) {}
    return ['#ec4899', '#14b8a6', '#7f8c8d'];
};
window.simpanWarnaKustomDraw = function(arr) { try { localStorage.setItem(window.DRAW_CUSTOM_COLORS_KEY, JSON.stringify(arr)); } catch (e) {} };
window.tutupSemuaPopoverDraw = function() { document.querySelectorAll('.draw-popover-panel').forEach(function(p) { p.style.display = 'none'; }); };

window.bukaPopoverDrawDiBawah = function(popoverId, anchorBtn) {
    let pop = document.getElementById(popoverId);
    if (!pop || !anchorBtn) return;
    let sudah = (pop.style.display === 'flex');
    window.tutupSemuaPopoverDraw();
    if (sudah) return;
    pop.style.display = 'flex';
    let r = anchorBtn.getBoundingClientRect();
    let pw = pop.offsetWidth || 200;
    pop.style.left = Math.round(Math.max(8, Math.min(window.innerWidth - pw - 8, r.left + r.width / 2 - pw / 2))) + 'px';
    pop.style.top = Math.round(Math.min(window.innerHeight - 160, r.bottom + 8)) + 'px';
};

window.sinkronStatusBodyModeDraw = function() {
    document.body.classList.toggle('ifp-mode-on', Boolean(window.ifpMode));
    document.body.classList.toggle('palm-reject-on', Boolean(window.pencilOnly && !window.ifpMode));
    let grpIfp = document.getElementById('pt-ifp-group');
    if (grpIfp) grpIfp.classList.toggle('is-on', Boolean(window.ifpMode));
    let btnPalm = document.getElementById('btn-palm-reject-toggle');
    if (btnPalm) btnPalm.classList.toggle('is-on', Boolean(window.pencilOnly && !window.ifpMode));
    let chk = document.getElementById('palm-reject');
    if (chk) chk.checked = Boolean(window.pencilOnly && !window.ifpMode);
};

window.toggleIfpMode = function(forceVal) {
    let next = (typeof forceVal === 'boolean') ? forceVal : !window.ifpMode;
    window.ifpMode = next;
    try { localStorage.setItem(window.DRAW_IFP_MODE_KEY, next ? '1' : '0'); } catch (e) {}
    if (next) window.pencilOnly = false;
    window.DRAW_DPR = window.hitungDrawDPR();
    window.sinkronStatusBodyModeDraw();
    if (window.isDrawingMode) inisialisasiSemuaCanvas();
    window.tutupSemuaPopoverDraw();

    let st = document.getElementById('save-status-bar');
    if (st) {
        st.innerHTML = next
            ? "<span style='color:#2dd4bf; font-weight:700;'>🖥️ Mode IFP Aktif (1 Pena Tulis • 2 Jari Scroll • Tekan Lama/2× Tap = Paste)</span>"
            : "<span style='color:#38bdf8;'>✏️ Mode Standar / iPad Aktif</span>";
    }
};

window.togglePalmReject = function(isActive) {
    window.pencilOnly = Boolean(isActive);
    if (window.pencilOnly && window.ifpMode) {
        window.ifpMode = false;
        try { localStorage.setItem(window.DRAW_IFP_MODE_KEY, '0'); } catch (e) {}
    }
    window.sinkronStatusBodyModeDraw();
};

window.toggleDrawingMode = function() {
    window.inisialisasiToolbarDrawKompak();
    window.isDrawingMode = !window.isDrawingMode;
    if (window.isDrawingMode) {
        document.body.classList.add('drawing-mode-active');
        window.sinkronStatusBodyModeDraw();
        document.querySelectorAll('.content-block, .fb-content').forEach(function(el) { el.removeAttribute('contenteditable'); });
        inisialisasiSemuaCanvas();
        resizeLaserCanvas();
        if (window.updateToolbarPosition) window.updateToolbarPosition();
    } else {
        document.body.classList.remove('drawing-mode-active', 'palm-reject-on', 'ifp-mode-on');
        window.tutupMenuKonteksDraw();
        window.tutupSemuaPopoverDraw();
        if (window.activeSmartShape) window.burnActiveSmartShape();
        stampLasso();
        window.bersihkanLiveCanvas();
        window.flushSimpanDraw(true);
        if (document.body.classList.contains('mode-edit-aktif')) {
            document.querySelectorAll('.content-block.a4-portrait-block, .fb-content').forEach(function(el) { el.setAttribute('contenteditable', 'true'); });
        }
        let pt = document.getElementById('pen-tools');
        if (pt) pt.style.transform = 'none';
    }
};

window.isUpdatingToolbar = false;
window.updateToolbarPosition = function() {
    if (!window.isDrawingMode || !window.visualViewport) return;
    if (window.ifpMode) {
        let tools = document.getElementById('pen-tools');
        if (tools) tools.style.transform = 'none';
        return;
    }
    if (window.isUpdatingToolbar) return;
    window.isUpdatingToolbar = true;
    window.requestAnimationFrame(function() {
        let tools = document.getElementById('pen-tools'), vv = window.visualViewport;
        if (tools) {
            if (Math.abs((vv.scale || 1) - 1) < 0.02 && Math.abs(vv.offsetTop || 0) < 2) tools.style.transform = 'none';
            else tools.style.transform = 'translate(' + vv.offsetLeft + 'px, ' + vv.offsetTop + 'px) scale(' + (1 / vv.scale) + ')';
        }
        window.isUpdatingToolbar = false;
    });
};
if (window.visualViewport) {
    window.visualViewport.addEventListener('scroll', window.updateToolbarPosition, { passive: true });
    window.visualViewport.addEventListener('resize', window.updateToolbarPosition, { passive: true });
}

window.setDrawingTool = function(t) {
    if (window.activeSmartShape) window.burnActiveSmartShape();
    stampLasso();
    activeTool = t;
    if (t === 'lasso' || t === 'lasso-box') {
        window.lastLassoTool = t;
        try { localStorage.setItem(window.DRAW_LAST_LASSO_KEY, t); } catch (e) {}
    }
    document.querySelectorAll('#pen-tools .pt-tool-btn, #pen-tools .pt-lasso-group').forEach(function(b) { b.classList.remove('active'); });
    if (t === 'lasso' || t === 'lasso-box') {
        let grp = document.getElementById('pt-lasso-group'); if (grp) grp.classList.add('active');
        let ico = document.getElementById('pt-lasso-main-ico'), lbl = document.getElementById('pt-lasso-main-lbl');
        if (ico) ico.innerText = (t === 'lasso-box') ? '⬚' : '✂️';
        if (lbl) lbl.innerText = (t === 'lasso-box') ? 'Kotak' : 'Laso';
        document.querySelectorAll('#draw-popover-lasso .pt-pop-opt').forEach(function(o) { o.classList.toggle('active', o.getAttribute('data-lasso-type') === t); });
    } else {
        let btn = document.getElementById('btn-' + t); if (btn) btn.classList.add('active');
    }
    window.tutupSemuaPopoverDraw();
};

window.klikTombolLasoUtama = function(btnEl) {
    if (activeTool === 'lasso' || activeTool === 'lasso-box') window.bukaPopoverDrawDiBawah('draw-popover-lasso', btnEl);
    else window.setDrawingTool(window.lastLassoTool || 'lasso');
};

window.setPenColor = function(c, btn, customSlotIdx, tutupPopover) {
    window.penColor = c;
    window.activeCustomColorSlot = (typeof customSlotIdx === 'number') ? customSlotIdx : -1;
    let sw = document.getElementById('pt-active-color-dot'); if (sw) sw.style.background = c;
    document.querySelectorAll('#draw-popover-color .col-btn').forEach(function(b) {
        b.classList.remove('active');
        b.style.borderColor = b.classList.contains('is-custom-slot') ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.22)';
    });
    if (btn) { btn.classList.add('active'); btn.style.borderColor = '#ffffff'; }
    let pk = document.getElementById('draw-custom-color-input');
    if (pk && c && c.length === 7 && c.charAt(0) === '#') pk.value = c;
    if (tutupPopover !== false) window.tutupSemuaPopoverDraw();
};

window.klikSlotWarnaKustom = function(slotIdx, btn) {
    let customCols = window.muatWarnaKustomDraw(), warna = customCols[slotIdx] || '#ec4899';
    let sudah = btn.classList.contains('active') && window.activeCustomColorSlot === slotIdx;
    if (sudah) {
        window.setPenColor(warna, btn, slotIdx, false);
        let pk = document.getElementById('draw-custom-color-input'); if (pk) { pk.value = warna; pk.click(); }
    } else {
        window.setPenColor(warna, btn, slotIdx, true);
    }
};

window.terapkanWarnaDariPickerDraw = function(hexColor) {
    if (!hexColor) return;
    let slot = (window.activeCustomColorSlot >= 0 && window.activeCustomColorSlot < 3) ? window.activeCustomColorSlot : 0;
    let cols = window.muatWarnaKustomDraw(); cols[slot] = hexColor; window.simpanWarnaKustomDraw(cols);
    let btn = document.querySelector('#draw-popover-color .col-btn[data-custom-slot="' + slot + '"]');
    if (btn) btn.style.background = hexColor;
    window.setPenColor(hexColor, btn, slot, false);
};

window.setPenSize = function(s, btn, labelOpt) {
    window.penSize = s;
    let found = window.DRAW_SIZE_OPTIONS.find(function(o) { return o.val === s; });
    let lblEl = document.getElementById('pt-active-size-lbl');
    if (lblEl) lblEl.innerText = labelOpt || (found ? found.label : 'M');
    document.querySelectorAll('#draw-popover-size .sz-btn').forEach(function(b) { b.classList.toggle('active', parseFloat(b.getAttribute('data-size')) === s); });
    window.tutupSemuaPopoverDraw();
};

window.clearSemuaCoretan = function() {
    if (confirm("Hapus semua coretan di halaman ini?")) {
        if (window.activeSmartShape) window.burnActiveSmartShape();
        stampLasso(); window.bersihkanLiveCanvas(); dirtyDrawCanvases.clear();
        document.querySelectorAll('.drawing-layer').forEach(function(cvs) {
            let dpr = parseFloat(cvs.getAttribute('data-dpr')) || window.DRAW_DPR || 2;
            window.siapkanKonteksRetina(cvs).clearRect(0, 0, cvs.width / dpr, cvs.height / dpr);
            window.simpanDataDrawingTarget(cvs, "");
        });
        if (window.simpanKeDB) window.simpanKeDB();
    }
};

window.pasangCssToolbarDrawFit = function() {
    if (document.getElementById('css-pen-tools-fit')) return;
    let st = document.createElement('style');
    st.id = 'css-pen-tools-fit';
    st.textContent =
        'canvas.drawing-layer, canvas.drawing-live-layer { position:absolute !important; top:0 !important; left:0 !important; width:100% !important; height:100% !important; margin:0 !important; padding:0 !important; border:0 !important; box-sizing:border-box !important; }' +
        'canvas.drawing-live-layer { pointer-events:none !important; }' +
        'body.drawing-mode-active canvas.drawing-layer { cursor:crosshair !important; }' +
        'body.drawing-mode-active.ifp-mode-on .drawing-layer, body.drawing-mode-active:not(.palm-reject-on) .drawing-layer { touch-action:none !important; -webkit-user-select:none !important; user-select:none !important; }' +
        'body.drawing-mode-active.palm-reject-on .drawing-layer { touch-action:pan-x pan-y pinch-zoom !important; }' +
        '#pen-tools { width:100vw !important; max-width:100vw !important; left:0 !important; right:0 !important; box-sizing:border-box !important; overflow:hidden !important; padding:6px 8px !important; gap:4px !important; flex-wrap:nowrap !important; justify-content:space-between !important; align-items:center !important; background:#1e293b !important; border-bottom:1px solid rgba(255,255,255,0.12) !important; }' +
        '.pt-group { display:flex; align-items:center; gap:4px; flex-shrink:1; min-width:0; }' +
        '.pt-sep { width:1px; height:20px; background:rgba(255,255,255,0.18); flex-shrink:0; }' +
        '.pt-btn { display:inline-flex; align-items:center; justify-content:center; gap:4px; height:32px; padding:0 8px; border-radius:8px; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.08); color:#f8fafc; font-family:Poppins,sans-serif; font-size:11.5px; font-weight:700; cursor:pointer; white-space:nowrap; flex-shrink:0; }' +
        '.pt-btn:hover { background:rgba(255,255,255,0.18); }' +
        '.pt-btn.active { background:#38bdf8 !important; color:#0b3954 !important; border-color:#7dd3fc !important; }' +
        '.pt-btn.is-icon-only { padding:0 7px; min-width:30px; }' +
        '.pt-btn.is-clear { color:#fca5a5; border-color:rgba(248,113,113,0.55); }' +
        '.pt-btn.is-close { background:#dc2626 !important; border-color:#ef4444 !important; color:#ffffff !important; }' +
        '.pt-btn.is-palm.is-on { background:#0f766e !important; border-color:#2dd4bf !important; color:#ffffff !important; }' +
        '.pt-color-trigger { padding:0 6px !important; gap:4px !important; }' +
        '.pt-color-dot { width:18px; height:18px; border-radius:50%; border:2px solid #ffffff; display:inline-block; flex-shrink:0; }' +
        '.pt-caret { font-size:9px; opacity:0.85; line-height:1; }' +
        '.pt-lasso-group, .pt-ifp-group { display:inline-flex; align-items:center; border-radius:8px; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.08); overflow:hidden; flex-shrink:0; }' +
        '.pt-lasso-group.active { background:#38bdf8 !important; border-color:#7dd3fc !important; }' +
        '.pt-lasso-group.active button { color:#0b3954 !important; }' +
        '.pt-ifp-group.is-on { background:#0284c7 !important; border-color:#fde047 !important; box-shadow:0 0 0 1px rgba(253,224,71,0.55); }' +
        '.pt-lasso-main { height:30px; padding:0 7px; border:none; background:transparent; color:#f8fafc; font-family:Poppins,sans-serif; font-size:11.5px; font-weight:700; display:inline-flex; align-items:center; gap:4px; cursor:pointer; }' +
        '.pt-lasso-drop { height:30px; padding:0 5px; border:none; border-left:1px solid rgba(255,255,255,0.2); background:rgba(0,0,0,0.14); color:#f8fafc; font-size:10px; cursor:pointer; }' +
        '.draw-popover-panel { display:none; position:fixed; z-index:1000260; background:#1e293b; color:#ffffff; border:1.5px solid rgba(255,255,255,0.22); border-radius:12px; padding:10px; box-shadow:0 12px 30px rgba(0,0,0,0.45); flex-direction:column; gap:8px; font-family:Poppins,sans-serif; }' +
        '.pt-color-grid { display:grid; grid-template-columns:repeat(5, 28px); gap:7px; align-items:center; justify-items:center; }' +
        '.draw-popover-panel .col-btn { width:26px; height:26px; border-radius:50%; border:2px solid rgba(255,255,255,0.22); cursor:pointer; padding:0; }' +
        '.draw-popover-panel .col-btn.active { transform:scale(1.12); box-shadow:0 0 0 2px #38bdf8; }' +
        '.pt-pop-opt { display:flex; align-items:center; gap:8px; padding:7px 11px; border:none; border-radius:8px; background:rgba(255,255,255,0.06); color:#f8fafc; font-family:Poppins,sans-serif; font-size:12px; font-weight:700; cursor:pointer; white-space:nowrap; text-align:left; }' +
        '.pt-pop-opt:hover { background:rgba(255,255,255,0.16); }' +
        '.pt-pop-opt.active { background:#38bdf8; color:#0b3954; }' +
        '.pt-size-row { display:flex; gap:6px; }' +
        '.draw-popover-panel .sz-btn { min-width:34px; height:30px; border-radius:7px; border:1px solid rgba(255,255,255,0.25); background:rgba(255,255,255,0.08); color:#ffffff; font-weight:800; font-size:11px; cursor:pointer; }' +
        '.draw-popover-panel .sz-btn.active { background:#ffffff; color:#0b3954; }' +
        '.draw-float-img-item.is-lasso-attached { outline:2.5px dashed #38bdf8 !important; box-shadow:0 6px 20px rgba(56,189,248,0.35) !important; }' +
        '.draw-float-img-crop { position:absolute; top:-10px; right:18px; width:24px; height:24px; border-radius:50%; border:2px solid #ffffff; background:#0284c7; color:#ffffff; font-size:11px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:6; padding:0; }' +
        '@media (max-width: 1260px) { #pen-tools .pt-lbl { display:none !important; } #pen-tools .pt-btn { padding:0 6px !important; min-width:28px; } #pen-tools .pt-lasso-main { padding:0 6px !important; } }' +
        '@media (max-width: 580px) { #pen-tools { padding:4px 5px !important; gap:2px !important; } #pen-tools .pt-group { gap:2px !important; } #pen-tools .pt-sep { display:none !important; } #pen-tools .pt-btn { height:28px !important; min-width:24px !important; padding:0 4px !important; font-size:11.5px !important; } #pen-tools .pt-lasso-main, #pen-tools .pt-lasso-drop { height:26px !important; padding:0 4px !important; } .pt-color-dot { width:15px !important; height:15px !important; } }';
    document.head.appendChild(st);
};

window.inisialisasiToolbarDrawKompak = function() {
    window.pasangCssToolbarDrawFit();
    let penTools = document.getElementById('pen-tools');
    if (!penTools || penTools.getAttribute('data-compact-v5') === '1') return;
    penTools.setAttribute('data-compact-v5', '1');

    let lastLasso = window.lastLassoTool || 'lasso';
    let lassoIco = (lastLasso === 'lasso-box') ? '⬚' : '✂️';
    let lassoLbl = (lastLasso === 'lasso-box') ? 'Kotak' : 'Laso';

    penTools.innerHTML =
        '<div class="pt-group">' +
            '<button type="button" class="pt-btn is-icon-only" onclick="window.undoDraw()" title="Undo">↩️</button>' +
            '<button type="button" class="pt-btn is-icon-only" onclick="window.redoDraw()" title="Redo">↪️</button>' +
            '<span class="pt-sep"></span>' +
            '<button type="button" id="btn-pt-color" class="pt-btn pt-color-trigger" onclick="window.bukaPopoverDrawDiBawah(\'draw-popover-color\', this)" title="Warna">' +
                '<span id="pt-active-color-dot" class="pt-color-dot" style="background:' + (window.penColor || '#e74c3c') + ';"></span><span class="pt-caret">▾</span>' +
            '</button>' +
            '<button type="button" id="btn-pt-size" class="pt-btn" onclick="window.bukaPopoverDrawDiBawah(\'draw-popover-size\', this)" title="Ukuran Pena"><span id="pt-active-size-lbl">M</span><span class="pt-caret">▾</span></button>' +
        '</div>' +

        '<div class="pt-group">' +
            '<button type="button" id="btn-pen" class="pt-btn pt-tool-btn active" onclick="window.setDrawingTool(\'pen\')" title="Pena">✏️<span class="pt-lbl"> Pena</span></button>' +
            '<button type="button" id="btn-highlighter" class="pt-btn pt-tool-btn" onclick="window.setDrawingTool(\'highlighter\')" title="Stabilo">🖍️<span class="pt-lbl"> Stabilo</span></button>' +
            '<button type="button" id="btn-line" class="pt-btn pt-tool-btn" onclick="window.setDrawingTool(\'line\')" title="Garis">📏<span class="pt-lbl"> Garis</span></button>' +
            '<button type="button" id="btn-laser" class="pt-btn pt-tool-btn" onclick="window.setDrawingTool(\'laser\')" title="Laser">🔴<span class="pt-lbl"> Laser</span></button>' +
            '<button type="button" id="btn-eraser" class="pt-btn pt-tool-btn" onclick="window.setDrawingTool(\'eraser\')" title="Hapus">🧽<span class="pt-lbl"> Hapus</span></button>' +
            '<div id="pt-lasso-group" class="pt-lasso-group">' +
                '<button type="button" class="pt-lasso-main" onclick="window.klikTombolLasoUtama(this.parentElement)" title="Laso"><span id="pt-lasso-main-ico">' + lassoIco + '</span><span id="pt-lasso-main-lbl" class="pt-lbl">' + lassoLbl + '</span></button>' +
                '<button type="button" class="pt-lasso-drop" onclick="event.stopPropagation(); window.bukaPopoverDrawDiBawah(\'draw-popover-lasso\', this.parentElement)" title="Pilih Jenis Laso">▾</button>' +
            '</div>' +
        '</div>' +

        '<div class="pt-group">' +
            '<div id="pt-ifp-group" class="pt-ifp-group' + (window.ifpMode ? ' is-on' : '') + '">' +
                '<button type="button" class="pt-lasso-main" onclick="window.toggleIfpMode()" title="Mode Khusus IFP">🖥️<span class="pt-lbl"> IFP</span></button>' +
                '<button type="button" class="pt-lasso-drop" onclick="event.stopPropagation(); window.bukaPopoverDrawDiBawah(\'draw-popover-ifp\', this.parentElement)" title="Kalibrasi Titik Pena IFP">▾</button>' +
            '</div>' +
            '<button type="button" id="btn-palm-reject-toggle" class="pt-btn is-palm' + (window.pencilOnly && !window.ifpMode ? ' is-on' : '') + '" onclick="window.togglePalmReject(!window.pencilOnly)" title="Palm Reject iPad">✋<span class="pt-lbl"> Palm</span></button>' +
            '<input type="checkbox" id="palm-reject" style="display:none;" ' + (window.pencilOnly && !window.ifpMode ? 'checked' : '') + '>' +
            '<button type="button" class="pt-btn is-clear" onclick="window.clearSemuaCoretan()" title="Hapus Semua">🗑️<span class="pt-lbl"> Clear</span></button>' +
            '<button type="button" class="pt-btn is-close" onclick="window.toggleDrawingMode()" title="Tutup">✕<span class="pt-lbl"> Tutup</span></button>' +
        '</div>';

    // Popover Warna
    let oldCol = document.getElementById('draw-popover-color'); if (oldCol) oldCol.remove();
    let popCol = document.createElement('div');
    popCol.id = 'draw-popover-color'; popCol.className = 'draw-popover-panel';
    let customCols = window.muatWarnaKustomDraw();
    popCol.innerHTML =
        '<div style="font-size:10.5px; font-weight:700; color:#94a3b8;">🎨 Pilih Warna</div>' +
        '<div class="pt-color-grid">' + window.DRAW_PRESET_COLORS.map(function(hex) {
            let def = hex.toLowerCase() === (window.penColor || '#e74c3c').toLowerCase();
            return '<button type="button" class="col-btn' + (def ? ' active' : '') + '" style="background:' + hex + ';" onclick="window.setPenColor(\'' + hex + '\', this)"></button>';
        }).join('') + '</div>' +
        '<div style="height:1px; background:rgba(255,255,255,0.14);"></div>' +
        '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">' +
            '<div style="display:flex; gap:7px; align-items:center;">' + customCols.map(function(hex, idx) {
                return '<button type="button" class="col-btn is-custom-slot" data-custom-slot="' + idx + '" style="background:' + hex + '; border:2px dashed rgba(255,255,255,0.7);" onclick="window.klikSlotWarnaKustom(' + idx + ', this)"></button>';
            }).join('') + '</div>' +
            '<label style="display:inline-flex; align-items:center; justify-content:center; width:28px; height:28px; border-radius:50%; background:conic-gradient(#ef4444,#f59e0b,#22c55e,#3b82f6,#a855f7,#ef4444); border:2px solid #ffffff; cursor:pointer; position:relative; overflow:hidden;"><span style="font-size:12px; pointer-events:none;">🎨</span><input type="color" id="draw-custom-color-input" value="' + customCols[0] + '" style="position:absolute; inset:0; opacity:0; width:100%; height:100%; cursor:pointer;" oninput="window.terapkanWarnaDariPickerDraw(this.value)" onchange="window.terapkanWarnaDariPickerDraw(this.value)"></label>' +
        '</div>';
    document.body.appendChild(popCol);

    // Popover Ukuran
    let oldSz = document.getElementById('draw-popover-size'); if (oldSz) oldSz.remove();
    let popSz = document.createElement('div');
    popSz.id = 'draw-popover-size'; popSz.className = 'draw-popover-panel';
    popSz.innerHTML = '<div style="font-size:10.5px; font-weight:700; color:#94a3b8;">Ketebalan Pena</div><div class="pt-size-row">' +
        window.DRAW_SIZE_OPTIONS.map(function(o) {
            return '<button type="button" class="sz-btn' + (o.val === window.penSize ? ' active' : '') + '" data-size="' + o.val + '" onclick="window.setPenSize(' + o.val + ', this, \'' + o.label + '\')">' + o.label + '</button>';
        }).join('') + '</div>';
    document.body.appendChild(popSz);

    // Popover Laso
    let oldLas = document.getElementById('draw-popover-lasso'); if (oldLas) oldLas.remove();
    let popLas = document.createElement('div');
    popLas.id = 'draw-popover-lasso'; popLas.className = 'draw-popover-panel';
    popLas.innerHTML =
        '<div style="font-size:10.5px; font-weight:700; color:#94a3b8;">Jenis Laso</div>' +
        '<button type="button" class="pt-pop-opt' + (lastLasso === 'lasso' ? ' active' : '') + '" data-lasso-type="lasso" onclick="window.setDrawingTool(\'lasso\')">✂️ Freehand</button>' +
        '<button type="button" class="pt-pop-opt' + (lastLasso === 'lasso-box' ? ' active' : '') + '" data-lasso-type="lasso-box" onclick="window.setDrawingTool(\'lasso-box\')">⬚ Kotak</button>';
    document.body.appendChild(popLas);

    // Popover IFP & Kalibrasi 3-Titik
    let oldIfp = document.getElementById('draw-popover-ifp'); if (oldIfp) oldIfp.remove();
    let popIfp = document.createElement('div');
    popIfp.id = 'draw-popover-ifp'; popIfp.className = 'draw-popover-panel';
    popIfp.innerHTML =
        '<div style="font-size:10.5px; font-weight:700; color:#94a3b8;">🖥️ Pengaturan Papan IFP</div>' +
        '<button type="button" class="pt-pop-opt" onclick="window.mulaiKalibrasiTitikIFP()">🎯 Kalibrasi Akurasi Pena (9 Titik)</button>' +
        '<button type="button" class="pt-pop-opt" onclick="window.resetKalibrasiTitikIFP()">↺ Reset Kalibrasi (0px)</button>' +
        '<button type="button" class="pt-pop-opt" onclick="window.toggleIfpMode()">🔄 Aktifkan / Matikan Mode IFP</button>';
    document.body.appendChild(popIfp);
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', window.inisialisasiToolbarDrawKompak);
else window.inisialisasiToolbarDrawKompak();

function resizeLaserCanvas() {
    if (!globalLaserCvs) return;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    globalLaserCvs.width = Math.round(window.innerWidth * dpr);
    globalLaserCvs.height = Math.round(window.innerHeight * dpr);
    globalLaserCvs.style.width = window.innerWidth + 'px';
    globalLaserCvs.style.height = window.innerHeight + 'px';
    if (globalLaserCtx) globalLaserCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', function() {
    setTimeout(inisialisasiSemuaCanvas, 220);
    resizeLaserCanvas();
    stampLasso();
});

window.isLaserLoopRunning = false;
window.mulaiLoopLaser = function() {
    if (!window.isLaserLoopRunning) { window.isLaserLoopRunning = true; requestAnimationFrame(renderLaser); }
};
function renderLaser() {
    if (!globalLaserCtx || laserStrokes.length === 0) { window.isLaserLoopRunning = false; return; }
    globalLaserCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    let now = Date.now(), fadeStart = laserLastActiveTime + 900;
    if (now > fadeStart && laserLastActiveTime > 0) {
        let alpha = 1 - ((now - fadeStart) / 900);
        if (alpha <= 0) { laserStrokes = []; laserLastActiveTime = 0; window.isLaserLoopRunning = false; return; }
        globalLaserCtx.globalAlpha = alpha;
    } else globalLaserCtx.globalAlpha = 1;

    laserStrokes.forEach(function(s) {
        if (s.points.length < 2) return;
        globalLaserCtx.lineCap = 'round'; globalLaserCtx.lineJoin = 'round';
        globalLaserCtx.lineWidth = 6; globalLaserCtx.strokeStyle = '#ff2e2e';
        globalLaserCtx.shadowColor = '#ff0000'; globalLaserCtx.shadowBlur = 8;
        window.gambarKurvaHalus(globalLaserCtx, s.points);
        globalLaserCtx.shadowBlur = 0;
    });
    requestAnimationFrame(renderLaser);
}

// =========================================================================
// 3.5 SENTUHAN MULTI-TOUCH (SCROLL 2 JARI IFP) & MENU PASTE MODE DRAW
// =========================================================================
window.activeTouches = 0;
window.longPressDrawTimer = null;
window.drawContextTarget = null;
let twoFingerScrollPrev = null;

window.batalGoresanSementara = function() {
    if (!isPenDown) return;
    isPenDown = false;
    activePointerId = null;
    activeStrokeRect = null;
    clearTimeout(window.shapeHoldTimer);
    window.bersihkanLiveCanvas();
    currentDrawCtx = null;
};

document.addEventListener('touchstart', function(e) {
    if (!window.isDrawingMode) return;
    if (e.target.closest('#pen-tools, .draw-popover-panel, #draw-context-menu, .lasso-float, #ifp-calibration-overlay')) return;
    window.activeTouches = e.touches.length;

    let hasStylus = false;
    for (let i = 0; i < e.touches.length; i++) {
        if (e.touches[i].touchType === 'stylus' || e.touches[i].touchType === 'pen') hasStylus = true;
    }
    if (hasStylus) { e.preventDefault(); return; }

    if (e.touches.length >= 2) {
        clearTimeout(window.longPressDrawTimer);
        window.batalGoresanSementara();
        if (window.ifpMode || !window.pencilOnly) {
            twoFingerScrollPrev = {
                x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
                y: (e.touches[0].clientY + e.touches[1].clientY) / 2
            };
            e.preventDefault();
        }
        return;
    }

    twoFingerScrollPrev = null;
    if (e.touches.length === 1 && (window.ifpMode || !window.pencilOnly)) {
        e.preventDefault();
    }
}, { passive: false });

document.addEventListener('touchmove', function(e) {
    if (!window.isDrawingMode) return;
    if (e.touches.length === 2 && twoFingerScrollPrev && (window.ifpMode || !window.pencilOnly)) {
        let mx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        let my = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        window.scrollBy(twoFingerScrollPrev.x - mx, twoFingerScrollPrev.y - my);
        twoFingerScrollPrev = { x: mx, y: my };
        e.preventDefault();
    }
}, { passive: false });

function akhiriSentuhanDraw(e) {
    window.activeTouches = (e && e.touches) ? e.touches.length : 0;
    if (window.activeTouches < 2) twoFingerScrollPrev = null;
}
document.addEventListener('touchend', akhiriSentuhanDraw, { passive: true });
document.addEventListener('touchcancel', akhiriSentuhanDraw, { passive: true });

document.addEventListener('contextmenu', function(e) {
    if (!window.isDrawingMode) return;
    let targetCvs = e.target.closest('.drawing-layer');
    if (targetCvs) {
        e.preventDefault();
        window.bukaMenuKonteksDraw(e.clientX, e.clientY, targetCvs);
    }
});

window.bukaMenuKonteksDraw = function(clientX, clientY, targetCvs) {
    let menu = document.getElementById('draw-context-menu');
    if (!menu) {
        menu = document.createElement('div');
        menu.id = 'draw-context-menu';
        menu.style.cssText = 'display:none; position:fixed; background:#1e293b; color:#fff; border:1.5px solid #38bdf8; border-radius:10px; padding:6px; box-shadow:0 10px 26px rgba(0,0,0,0.4); font-family:Poppins,sans-serif; min-width:190px;';
        menu.innerHTML =
            '<button type="button" onclick="window.pasteGambarDariClipboardDraw()" style="display:flex; width:100%; border:none; background:transparent; color:#fff; padding:8px 10px; border-radius:7px; font-weight:700; font-size:12.5px; cursor:pointer; gap:8px;">📋 Paste Gambar / Foto</button>' +
            '<button type="button" onclick="window.pilihGambarDariDeviceDraw()" style="display:flex; width:100%; border:none; background:transparent; color:#fff; padding:8px 10px; border-radius:7px; font-weight:700; font-size:12.5px; cursor:pointer; gap:8px;">🖼️ Pilih Foto dari Perangkat</button>' +
            '<button type="button" id="btn-ctx-paste-lasso" onclick="window.pasteHasilLasoDiTitik()" style="display:none; width:100%; border:none; background:transparent; color:#7dd3fc; padding:8px 10px; border-radius:7px; font-weight:700; font-size:12.5px; cursor:pointer; gap:8px;">✂️ Paste Coretan Laso</button>';
        document.body.appendChild(menu);
    }
    if (!targetCvs) return;

    let pt = window.ambilKoordinatKanvas(targetCvs, clientX, clientY);
    let dpr = parseFloat(targetCvs.getAttribute('data-dpr')) || window.DRAW_DPR || 2;
    let logicW = (targetCvs.width / dpr) || 1;
    let logicH = (targetCvs.height / dpr) || 1;

    window.drawContextTarget = {
        cvs: targetCvs,
        blockIdx: parseInt(targetCvs.getAttribute('data-index'), 10),
        slideIdx: targetCvs.getAttribute('data-slide-index') !== null ? parseInt(targetCvs.getAttribute('data-slide-index'), 10) : -1,
        xPct: Math.max(2, Math.min(80, (pt.x / logicW) * 100)),
        yPct: Math.max(2, Math.min(80, (pt.y / logicH) * 100))
    };

    let btnPasteLasso = document.getElementById('btn-ctx-paste-lasso');
    if (btnPasteLasso) btnPasteLasso.style.display = window.lassoClipboardDataUrl ? 'flex' : 'none';

    menu.style.zIndex = '1000360';
    menu.style.display = 'block';
    menu.style.left = Math.max(10, Math.min(clientX, window.innerWidth - 220)) + 'px';
    menu.style.top = Math.max(10, Math.min(clientY, window.innerHeight - 140)) + 'px';
};

window.tutupMenuKonteksDraw = function() {
    let menu = document.getElementById('draw-context-menu');
    if (menu) menu.style.display = 'none';
};

// =========================================================================
// 4. EVENT POINTER MENGGAMBAR ZERO-LAG, SMART SHAPE, & PASTE TEKAN LAMA/2X
// =========================================================================
window.renderLiveStrokeFrame = function() {
    liveRenderQueued = false;
    if (!currentLiveCtx || !currentLiveCvs) return;

    let dpr = parseFloat(currentLiveCvs.getAttribute('data-dpr')) || window.DRAW_DPR || 2;
    let logicW = currentLiveCvs.width / dpr;
    let logicH = currentLiveCvs.height / dpr;

    currentLiveCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    currentLiveCtx.clearRect(0, 0, logicW, logicH);
    currentLiveCtx.globalCompositeOperation = 'source-over';
    currentLiveCtx.lineCap = 'round';
    currentLiveCtx.lineJoin = 'round';

    if (activeTool === 'pen' && !window.isShapeRecognized) {
        currentLiveCtx.globalAlpha = 1.0;
        currentLiveCtx.strokeStyle = window.penColor;
        currentLiveCtx.lineWidth = window.penSize;
        window.gambarKurvaHalus(currentLiveCtx, window.drawPoints);
    } else if (activeTool === 'highlighter') {
        currentLiveCtx.globalAlpha = 0.36;
        currentLiveCtx.strokeStyle = window.penColor;
        currentLiveCtx.lineWidth = window.penSize * 4;
        window.gambarKurvaHalus(currentLiveCtx, window.drawPoints);
        currentLiveCtx.globalAlpha = 1.0;
    } else if (activeTool === 'line' && window.drawPoints.length >= 2) {
        let p0 = window.drawPoints[0], p1 = window.drawPoints[window.drawPoints.length - 1];
        currentLiveCtx.globalAlpha = 1.0;
        currentLiveCtx.strokeStyle = window.penColor;
        currentLiveCtx.lineWidth = window.penSize;
        currentLiveCtx.beginPath(); currentLiveCtx.moveTo(p0.x, p0.y); currentLiveCtx.lineTo(p1.x, p1.y); currentLiveCtx.stroke();
    } else if (activeTool === 'lasso' && lassoPath.length > 1) {
        currentLiveCtx.strokeStyle = '#3498db'; currentLiveCtx.lineWidth = 1.6;
        currentLiveCtx.setLineDash([5, 5]);
        currentLiveCtx.beginPath(); currentLiveCtx.moveTo(lassoPath[0].x, lassoPath[0].y);
        for (let i = 1; i < lassoPath.length; i++) currentLiveCtx.lineTo(lassoPath[i].x, lassoPath[i].y);
        currentLiveCtx.stroke(); currentLiveCtx.setLineDash([]);
    } else if (activeTool === 'lasso-box' && lassoPath.length >= 2) {
        let sx = lassoPath[0].x, sy = lassoPath[0].y, ex = lassoPath[1].x, ey = lassoPath[1].y;
        currentLiveCtx.strokeStyle = '#3498db'; currentLiveCtx.lineWidth = 1.6;
        currentLiveCtx.setLineDash([5, 5]);
        currentLiveCtx.beginPath(); currentLiveCtx.rect(sx, sy, ex - sx, ey - sy);
        currentLiveCtx.stroke(); currentLiveCtx.setLineDash([]);
    }
};

window.jadwalkanRenderLive = function() {
    if (!liveRenderQueued) {
        liveRenderQueued = true;
        window.requestAnimationFrame(window.renderLiveStrokeFrame);
    }
};

document.addEventListener('pointerdown', function(e) {
    if (!e.target.closest('.draw-popover-panel, #btn-pt-color, #btn-pt-size, #pt-lasso-group, #pt-ifp-group')) window.tutupSemuaPopoverDraw();
    if (!e.target.closest('#draw-context-menu')) window.tutupMenuKonteksDraw();
    if (e.target.closest('#ifp-calibration-overlay')) return;

    // Resize sudut kanan-bawah gambar inline saat TIDAK sedang Mode Draw
    if (!window.isDrawingMode && e.target.tagName === 'IMG' && !e.target.closest('.draw-float-img-item') && !e.target.classList.contains('pdf-slide-bg') && (document.body.classList.contains('mode-edit-aktif') || document.documentElement.classList.contains('force-edit-mode'))) {
        let i = e.target, ir = i.getBoundingClientRect();
        if ((ir.right - e.clientX) > 22 || (ir.bottom - e.clientY) > 22) return;
        let sX = e.clientX, sW = i.offsetWidth;
        let parentEl = i.closest('.quiz-editable-field, .latihan-editable-field, .content-block, .fb-content');
        let maxW = parentEl ? (parentEl.clientWidth - 20) : 900;
        function m(me) {
            i.removeAttribute('height');
            i.style.width = Math.max(40, Math.min(maxW, sW + (me.clientX - sX))) + 'px';
            i.style.height = 'auto'; i.style.maxWidth = '100%';
            if (typeof window.perbaruiPosisiKontrolGambar === 'function') window.perbaruiPosisiKontrolGambar();
        }
        function up() {
            document.removeEventListener('pointermove', m); document.removeEventListener('pointerup', up);
            if (typeof window.simpanPerubahanEditorGambar === 'function') window.simpanPerubahanEditorGambar(parentEl);
            else if (parentEl) parentEl.dispatchEvent(new Event('input', { bubbles: true }));
        }
        document.addEventListener('pointermove', m); document.addEventListener('pointerup', up);
        e.preventDefault();
        return;
    }

    if (!window.isDrawingMode) return;
    if (e.target.closest('#pen-tools, .draw-popover-panel, #draw-context-menu, .pdf-slide-nav-bar, .draw-float-img-item')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.pointerType === 'touch' && ((!window.ifpMode && window.pencilOnly) || window.activeTouches > 1)) return;
    if (isPenDown && activePointerId !== null && e.pointerId !== activePointerId) return;

    if (isFloating && floatUI) {
        if (e.target.closest('.lasso-float')) return;
        stampLasso();
    }

    if (e.target.classList.contains('drawing-layer')) {
        let c = e.target;
        inisialisasiSatuCanvas(c);

        // Kunci visual rect persis 1x per goresan menggunakan edge-probe langsung pada kanvas ini
        activeStrokeRect = window.ambilVisualRectKanvas(c, e.clientX, e.clientY);
        let pt = window.ambilKoordinatKanvas(c, e.clientX, e.clientY, activeStrokeRect);
        let x = pt.x, y = pt.y;

        if (window.activeSmartShape && window.activeSmartShape.mainCvs === c) {
            let hit = -1;
            window.activeSmartShape.vertices.forEach(function(v, idx) {
                if (Math.hypot(x - v.x, y - v.y) < (window.ifpMode ? 28 : 18)) hit = idx;
            });
            if (hit !== -1) {
                window.draggingSmartVertex = hit;
                activePointerId = e.pointerId;
                try { c.setPointerCapture(e.pointerId); } catch (err) {}
                return;
            } else {
                window.burnActiveSmartShape();
            }
        }

        isPenDown = true;
        activePointerId = e.pointerId;
        penStartTime = Date.now();
        tapStartClientX = e.clientX;
        tapStartClientY = e.clientY;
        tapMaxMovePx = 0;
        window.isShapeRecognized = false;
        clearTimeout(window.shapeHoldTimer);
        clearTimeout(window.longPressDrawTimer);
        try { c.setPointerCapture(e.pointerId); } catch (err) {}

        // Tekan lama (560ms, toleransi getar 18px) -> batalkan titik tinta & buka menu Paste Foto
        window.longPressDrawTimer = setTimeout(function() {
            if (isPenDown && tapMaxMovePx <= 18) {
                window.batalGoresanSementara();
                window.bukaMenuKonteksDraw(tapStartClientX, tapStartClientY, c);
            }
        }, 560);

        if (activeTool === 'laser') {
            laserLastActiveTime = Date.now();
            currentLaserStroke = { points: [{ x: e.clientX, y: e.clientY }] };
            laserStrokes.push(currentLaserStroke);
            window.mulaiLoopLaser();
            return;
        }

        currentDrawCtx = window.siapkanKonteksRetina(c);
        let liveObj = window.siapkanLiveCanvasUntuk(c);
        currentLiveCvs = liveObj ? liveObj.cvs : null;
        currentLiveCtx = liveObj ? liveObj.ctx : null;

        if (activeTool === 'lasso' || activeTool === 'lasso-box') {
            lassoTargetCanvas = c;
            lassoPath = [{ x: x, y: y }];
        } else if (activeTool === 'eraser') {
            window.catatUndoGPU(c);
            window.drawPoints = [{ x: x, y: y }];
            eraserLastMid = { x: x, y: y };
            currentDrawCtx.globalCompositeOperation = 'destination-out';
            currentDrawCtx.lineWidth = window.penSize * 5;
            currentDrawCtx.beginPath();
            currentDrawCtx.arc(x, y, currentDrawCtx.lineWidth / 2, 0, Math.PI * 2);
            currentDrawCtx.fill();
        } else {
            window.drawPoints = [{ x: x, y: y }];
            holdAnchorPt = { x: x, y: y };
            window.renderLiveStrokeFrame();
        }
    }
});

window.getPerpendicularDist = function(p, p1, p2) {
    let A = p.x - p1.x, B = p.y - p1.y, C = p2.x - p1.x, D = p2.y - p1.y;
    let lenSq = C * C + D * D, param = lenSq !== 0 ? (A * C + B * D) / lenSq : -1;
    let xx = param < 0 ? p1.x : (param > 1 ? p2.x : p1.x + param * C);
    let yy = param < 0 ? p1.y : (param > 1 ? p2.y : p1.y + param * D);
    return Math.hypot(p.x - xx, p.y - yy);
};

window.simplifyDouglasPeucker = function(points, epsilon) {
    let maxDist = 0, index = 0, end = points.length - 1;
    for (let i = 1; i < end; i++) {
        let d = window.getPerpendicularDist(points[i], points[0], points[end]);
        if (d > maxDist) { maxDist = d; index = i; }
    }
    if (maxDist > epsilon) {
        let left = window.simplifyDouglasPeucker(points.slice(0, index + 1), epsilon);
        let right = window.simplifyDouglasPeucker(points.slice(index), epsilon);
        return left.slice(0, left.length - 1).concat(right);
    }
    return [points[0], points[end]];
};

window.jarakAntarTitik = function(p1, p2) { return Math.hypot(p2.x - p1.x, p2.y - p1.y); };
window.sudutAntarTigaTitik = function(p1, p2, p3) {
    let a = window.jarakAntarTitik(p2, p3), b = window.jarakAntarTitik(p1, p2), c = window.jarakAntarTitik(p1, p3);
    if (a === 0 || b === 0) return 0;
    return Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - c * c) / (2 * a * b)))) * (180 / Math.PI);
};

window.recognizeShape = function() {
    if (!isPenDown || !currentDrawCtx || !currentLiveCtx || window.isShapeRecognized || window.drawPoints.length < 6) return;
    let pts = window.drawPoints, start = pts[0], end = pts[pts.length - 1];
    let minX = start.x, maxX = start.x, minY = start.y, maxY = start.y;
    pts.forEach(function(p) {
        if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
    });
    let w = maxX - minX, h = maxY - minY, diag = Math.hypot(w, h);
    if (diag < 22) return;

    let isClosed = window.jarakAntarTitik(start, end) < Math.max(45, diag * 0.25);
    let simplified = window.simplifyDouglasPeucker(pts, Math.max(14, Math.max(w, h) * 0.08));
    if (isClosed && simplified.length > 2) simplified[simplified.length - 1] = { x: simplified[0].x, y: simplified[0].y };

    let type = 'polygon', vertices = simplified, isMiripLingkaran = false;
    if (isClosed && w > 18 && h > 18) {
        let cx = minX + w / 2, cy = minY + h / 2, rx = w / 2, ry = h / 2, sumDev = 0, maxR = 0;
        pts.forEach(function(p) {
            let nr = Math.hypot((p.x - cx) / rx, (p.y - cy) / ry);
            sumDev += Math.abs(nr - 1);
            if (nr > maxR) maxR = nr;
        });
        let mad = sumDev / pts.length;
        if ((simplified.length >= 6 && mad < 0.28) || (simplified.length === 5 && mad < 0.14 && maxR < 1.25)) isMiripLingkaran = true;
    }

    if (isMiripLingkaran) {
        let cx = minX + w / 2, cy = minY + h / 2;
        if (Math.max(w, h) / Math.max(1, Math.min(w, h)) < 1.25) {
            type = 'circle';
            let r = (w + h) / 4;
            vertices = [{ x: cx, y: cy - r }, { x: cx + r, y: cy }, { x: cx, y: cy + r }, { x: cx - r, y: cy }];
        } else {
            type = 'oval';
            vertices = [{ x: cx, y: minY }, { x: maxX, y: cy }, { x: cx, y: maxY }, { x: minX, y: cy }];
        }
    } else if (isClosed && simplified.length >= 4 && simplified.length <= 5) {
        let nPts = simplified.length - 1, cx = minX + w / 2, cy = minY + h / 2;
        if (nPts === 3) {
            let s1 = window.jarakAntarTitik(simplified[0], simplified[1]), s2 = window.jarakAntarTitik(simplified[1], simplified[2]), s3 = window.jarakAntarTitik(simplified[2], simplified[0]);
            let a1 = window.sudutAntarTigaTitik(simplified[2], simplified[0], simplified[1]), a2 = window.sudutAntarTigaTitik(simplified[0], simplified[1], simplified[2]), a3 = window.sudutAntarTigaTitik(simplified[1], simplified[2], simplified[0]);
            let su = [s1, s2, s3].sort(function(a, b) { return a - b; });
            let au = [a1, a2, a3].sort(function(a, b) { return a - b; });
            if (su[2] / Math.max(1, su[0]) < 1.15) {
                let r = Math.max(w, h) / 2;
                vertices = [{ x: cx, y: cy - r }, { x: cx + r * Math.cos(Math.PI / 6), y: cy + r * Math.sin(Math.PI / 6) }, { x: cx - r * Math.cos(Math.PI / 6), y: cy + r * Math.sin(Math.PI / 6) }, { x: cx, y: cy - r }];
            } else if (Math.abs(au[2] - 90) < 15) {
                vertices = [{ x: minX, y: minY }, { x: maxX, y: maxY }, { x: minX, y: maxY }, { x: minX, y: minY }];
            } else if ((su[1] / Math.max(1, su[0]) < 1.15) || (su[2] / Math.max(1, su[1]) < 1.15)) {
                vertices = [{ x: cx, y: minY }, { x: maxX, y: maxY }, { x: minX, y: maxY }, { x: cx, y: minY }];
            }
        } else if (nPts === 4) {
            let s1 = window.jarakAntarTitik(simplified[0], simplified[1]), s2 = window.jarakAntarTitik(simplified[1], simplified[2]), s3 = window.jarakAntarTitik(simplified[2], simplified[3]), s4 = window.jarakAntarTitik(simplified[3], simplified[0]);
            let d1 = window.jarakAntarTitik(simplified[0], simplified[2]), d2 = window.jarakAntarTitik(simplified[1], simplified[3]);
            let isPP = (Math.abs(s1 - s3) / Math.max(1, s1) < 0.2) && (Math.abs(s2 - s4) / Math.max(1, s2) < 0.2) && (Math.abs(d1 - d2) / Math.max(1, d1) < 0.2);
            if (isPP) {
                if (Math.max(w, h) / Math.max(1, Math.min(w, h)) < 1.15) {
                    let s = Math.max(w, h) / 2;
                    vertices = [{ x: cx - s, y: cy - s }, { x: cx + s, y: cy - s }, { x: cx + s, y: cy + s }, { x: cx - s, y: cy + s }, { x: cx - s, y: cy - s }];
                } else {
                    vertices = [{ x: minX, y: minY }, { x: maxX, y: minY }, { x: maxX, y: maxY }, { x: minX, y: maxY }, { x: minX, y: minY }];
                }
            }
        }
    }

    window.activeSmartShape = { type: type, isClosed: isClosed, vertices: vertices, color: window.penColor, size: window.penSize, mainCvs: currentDrawCtx.canvas, liveCvs: currentLiveCvs, liveCtx: currentLiveCtx };
    window.isShapeRecognized = true;
    window.renderActiveSmartShape();
};

window.gambarBentukSmartShape = function(ctx, shape, showDots) {
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1.0;
    ctx.beginPath(); ctx.strokeStyle = shape.color; ctx.lineWidth = shape.size; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (shape.type === 'oval' || shape.type === 'circle') {
        let v = shape.vertices;
        ctx.ellipse((v[3].x + v[1].x) / 2, (v[0].y + v[2].y) / 2, Math.max(1, Math.abs(v[1].x - v[3].x) / 2), Math.max(1, Math.abs(v[2].y - v[0].y) / 2), 0, 0, Math.PI * 2);
    } else {
        ctx.moveTo(shape.vertices[0].x, shape.vertices[0].y);
        for (let i = 1; i < shape.vertices.length; i++) ctx.lineTo(shape.vertices[i].x, shape.vertices[i].y);
    }
    ctx.stroke();
    if (showDots) {
        ctx.fillStyle = '#3498db'; ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff';
        shape.vertices.forEach(function(v) { ctx.beginPath(); ctx.arc(v.x, v.y, window.ifpMode ? 8 : 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    }
};

window.renderActiveSmartShape = function() {
    let shape = window.activeSmartShape; if (!shape || !shape.liveCtx || !shape.liveCvs) return;
    let dpr = parseFloat(shape.liveCvs.getAttribute('data-dpr')) || window.DRAW_DPR || 2;
    shape.liveCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    shape.liveCtx.clearRect(0, 0, shape.liveCvs.width / dpr, shape.liveCvs.height / dpr);
    window.gambarBentukSmartShape(shape.liveCtx, shape, true);
};

window.burnActiveSmartShape = function() {
    let shape = window.activeSmartShape; if (!shape || !shape.mainCvs) return;
    window.catatUndoGPU(shape.mainCvs);
    window.gambarBentukSmartShape(window.siapkanKonteksRetina(shape.mainCvs), shape, false);
    window.bersihkanLiveCanvas(shape.liveCvs);
    window.activeSmartShape = null;
    currentDrawCtx = null;
    window.jadwalkanSimpanDraw(shape.mainCvs);
};

document.addEventListener('pointermove', function(e) {
    if (!window.isDrawingMode) return;

    if (window.draggingSmartVertex !== undefined && window.activeSmartShape) {
        if (activePointerId !== null && e.pointerId !== activePointerId) return;
        let ptDrag = window.ambilKoordinatKanvas(window.activeSmartShape.mainCvs, e.clientX, e.clientY, activeStrokeRect);
        window.activeSmartShape.vertices[window.draggingSmartVertex] = { x: ptDrag.x, y: ptDrag.y };
        if (window.activeSmartShape.type === 'polygon' && window.activeSmartShape.isClosed) {
            let lastI = window.activeSmartShape.vertices.length - 1;
            if (window.draggingSmartVertex === 0) window.activeSmartShape.vertices[lastI] = { x: ptDrag.x, y: ptDrag.y };
            else if (window.draggingSmartVertex === lastI) window.activeSmartShape.vertices[0] = { x: ptDrag.x, y: ptDrag.y };
        }
        window.renderActiveSmartShape();
        return;
    }

    if (!isPenDown) return;
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    if (e.pointerType === 'touch' && ((!window.ifpMode && window.pencilOnly) || window.activeTouches > 1)) return;

    let dTap = Math.hypot(e.clientX - tapStartClientX, e.clientY - tapStartClientY);
    if (dTap > tapMaxMovePx) tapMaxMovePx = dTap;
    if (tapMaxMovePx > 18) clearTimeout(window.longPressDrawTimer);

    if (activeTool === 'laser' && currentLaserStroke) {
        laserLastActiveTime = Date.now();
        currentLaserStroke.points.push({ x: e.clientX, y: e.clientY });
        return;
    }
    if (!currentDrawCtx) return;

    let cvs = currentDrawCtx.canvas;
    let ptMove = window.ambilKoordinatKanvas(cvs, e.clientX, e.clientY, activeStrokeRect);

    if (activeTool === 'lasso') {
        let lastL = lassoPath[lassoPath.length - 1];
        if (!lastL || Math.hypot(ptMove.x - lastL.x, ptMove.y - lastL.y) >= 2.5) {
            lassoPath.push({ x: ptMove.x, y: ptMove.y });
            window.jadwalkanRenderLive();
        }
    } else if (activeTool === 'lasso-box') {
        lassoPath[1] = { x: ptMove.x, y: ptMove.y };
        window.jadwalkanRenderLive();
    } else if (activeTool === 'line') {
        window.drawPoints[1] = { x: ptMove.x, y: ptMove.y };
        window.jadwalkanRenderLive();
    } else if (activeTool === 'eraser') {
        let prevE = window.drawPoints[window.drawPoints.length - 1];
        if (!prevE || Math.hypot(ptMove.x - prevE.x, ptMove.y - prevE.y) < 1.2) return;
        window.drawPoints.push({ x: ptMove.x, y: ptMove.y });
        let mx = (prevE.x + ptMove.x) / 2, my = (prevE.y + ptMove.y) / 2;
        currentDrawCtx.globalCompositeOperation = 'destination-out';
        currentDrawCtx.lineWidth = window.penSize * 5;
        currentDrawCtx.beginPath();
        currentDrawCtx.moveTo(eraserLastMid.x, eraserLastMid.y);
        currentDrawCtx.quadraticCurveTo(prevE.x, prevE.y, mx, my);
        currentDrawCtx.stroke();
        eraserLastMid = { x: mx, y: my };
    } else if (activeTool === 'pen' || activeTool === 'highlighter') {
        if (window.isShapeRecognized) return;

        // Zero-Lag: langsung pakai titik nyata ujung pena (filter jarak mikro 1.4px saja)
        let evList = [e];
        if (!window.ifpMode && e.pointerType === 'pen' && typeof e.getCoalescedEvents === 'function') {
            let co = e.getCoalescedEvents();
            if (co && co.length > 0 && Math.hypot(co[co.length - 1].clientX - e.clientX, co[co.length - 1].clientY - e.clientY) <= 5) evList = co;
        }

        let minStep = window.ifpMode ? 1.8 : 1.2;
        let added = false;
        evList.forEach(function(ev) {
            let pEv = window.ambilKoordinatKanvas(cvs, ev.clientX, ev.clientY, activeStrokeRect);
            let prev = window.drawPoints[window.drawPoints.length - 1];
            if (!prev || Math.hypot(pEv.x - prev.x, pEv.y - prev.y) >= minStep) {
                window.drawPoints.push({ x: pEv.x, y: pEv.y });
                added = true;
            }
        });
        if (added) window.jadwalkanRenderLive();

        if (activeTool === 'pen') {
            let gerak = holdAnchorPt ? Math.hypot(ptMove.x - holdAnchorPt.x, ptMove.y - holdAnchorPt.y) : 999;
            if (gerak > (window.ifpMode ? 7 : 3.5)) {
                holdAnchorPt = { x: ptMove.x, y: ptMove.y };
                clearTimeout(window.shapeHoldTimer);
                window.shapeHoldTimer = setTimeout(window.recognizeShape, 640);
            }
        }
    }
});

function akhiriGoresanPointer(e) {
    if (!window.isDrawingMode) return;
    if (activePointerId !== null && e && e.pointerId !== activePointerId) return;

    clearTimeout(window.longPressDrawTimer);

    if (window.draggingSmartVertex !== undefined) {
        if (window.activeSmartShape && e) try { window.activeSmartShape.mainCvs.releasePointerCapture(e.pointerId); } catch (err) {}
        window.draggingSmartVertex = undefined;
        activePointerId = null;
        activeStrokeRect = null;
        return;
    }

    if (!isPenDown) return;
    isPenDown = false;
    activePointerId = null;
    activeStrokeRect = null;
    clearTimeout(window.shapeHoldTimer);

    let mainCvs = currentDrawCtx ? currentDrawCtx.canvas : null;
    if (mainCvs && e) try { mainCvs.releasePointerCapture(e.pointerId); } catch (err) {}

    if (isFloating) return;

    // Deteksi Ketuk 2x cepat (tanpa menggores) di mode Draw -> buka menu Paste Foto & batalkan titik tinta
    if (mainCvs && tapMaxMovePx <= 14 && (Date.now() - penStartTime) <= 320 && activeTool !== 'laser') {
        let now = Date.now();
        if (lastDrawTap.cvs === mainCvs && (now - lastDrawTap.ts) <= 380 && Math.hypot(tapStartClientX - lastDrawTap.x, tapStartClientY - lastDrawTap.y) <= 36) {
            lastDrawTap = { ts: 0, x: 0, y: 0, cvs: null };
            window.bersihkanLiveCanvas();
            currentDrawCtx = null;
            // Hapus titik kecil dari ketukan pertama jika sempat tergambar
            if (window.drawUndoStack.length > 0 && window.drawUndoStack[window.drawUndoStack.length - 1].cvs === mainCvs) {
                window.undoDraw();
            }
            window.bukaMenuKonteksDraw(tapStartClientX, tapStartClientY, mainCvs);
            return;
        }
        lastDrawTap = { ts: now, x: tapStartClientX, y: tapStartClientY, cvs: mainCvs };
    } else {
        lastDrawTap = { ts: 0, x: 0, y: 0, cvs: null };
    }

    if (activeTool === 'laser' && currentLaserStroke) {
        laserLastActiveTime = Date.now();
        currentLaserStroke = null;
        return;
    }

    if ((activeTool === 'lasso' || activeTool === 'lasso-box') && currentDrawCtx && lassoPath.length > 0) {
        window.bersihkanLiveCanvas();
        if (activeTool === 'lasso-box' && lassoPath[1]) {
            let sx = lassoPath[0].x, sy = lassoPath[0].y, ex = lassoPath[1].x, ey = lassoPath[1].y;
            lassoPath = [{ x: sx, y: sy }, { x: ex, y: sy }, { x: ex, y: ey }, { x: sx, y: ey }];
        }
        if (lassoPath.length > 2) createFloatingLasso(mainCvs);
        currentDrawCtx = null;
        return;
    }

    if (activeTool === 'eraser' && currentDrawCtx) {
        if (window.drawPoints.length > 1 && eraserLastMid) {
            let lp = window.drawPoints[window.drawPoints.length - 1];
            currentDrawCtx.beginPath(); currentDrawCtx.moveTo(eraserLastMid.x, eraserLastMid.y); currentDrawCtx.lineTo(lp.x, lp.y); currentDrawCtx.stroke();
        }
        currentDrawCtx.globalCompositeOperation = 'source-over';
        window.jadwalkanSimpanDraw(mainCvs);
        currentDrawCtx = null;
        return;
    }

    if ((activeTool === 'pen' || activeTool === 'highlighter' || activeTool === 'line') && currentDrawCtx) {
        if (window.isShapeRecognized && window.activeSmartShape) return;

        window.renderLiveStrokeFrame();
        window.catatUndoGPU(mainCvs);
        if (currentLiveCvs) {
            let dpr = parseFloat(mainCvs.getAttribute('data-dpr')) || window.DRAW_DPR || 2;
            currentDrawCtx.save();
            currentDrawCtx.setTransform(1, 0, 0, 1, 0, 0);
            currentDrawCtx.globalCompositeOperation = 'source-over';
            currentDrawCtx.globalAlpha = 1.0;
            currentDrawCtx.drawImage(currentLiveCvs, 0, 0, mainCvs.width, mainCvs.height);
            currentDrawCtx.restore();
            currentDrawCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
            window.bersihkanLiveCanvas(currentLiveCvs);
        }
        window.jadwalkanSimpanDraw(mainCvs);
        currentDrawCtx = null;
    }
}

document.addEventListener('pointerup', akhiriGoresanPointer);
document.addEventListener('pointercancel', akhiriGoresanPointer);

// =========================================================================
// 5. FITUR LASO PRO (BAWA CORETAN + GAMBAR, COPY, PASTE 1:1, WARNA)
// =========================================================================
window.titikDalamPoligon = function(px, py, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        let xi = poly[i].x, yi = poly[i].y, xj = poly[j].x, yj = poly[j].y;
        if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / ((yj - yi) || 0.0001) + xi)) inside = !inside;
    }
    return inside;
};

window.buatElemenFloatImgDOM = function(blockIdx, slideIdx, imgIdx, im) {
    let div = document.createElement('div');
    div.className = 'draw-float-img-item';
    div.style.left = (im.xPct || 10) + '%'; div.style.top = (im.yPct || 10) + '%';
    div.style.width = (im.wPct || 28) + '%'; div.style.height = (im.hPct || 28) + '%';
    div.setAttribute('onpointerdown', 'window.mulaiDragFloatImg(event, ' + blockIdx + ', ' + slideIdx + ', ' + imgIdx + ', this)');
    div.innerHTML =
        '<button type="button" class="draw-float-img-crop" onpointerdown="event.stopPropagation()" onclick="window.cropFloatImg(' + blockIdx + ', ' + slideIdx + ', ' + imgIdx + ')" title="Crop">✂️</button>' +
        '<button type="button" class="draw-float-img-del" onpointerdown="event.stopPropagation()" onclick="window.hapusFloatImg(' + blockIdx + ', ' + slideIdx + ', ' + imgIdx + ')">✕</button>' +
        '<img src="' + im.src + '" alt="Gambar Tempel">' +
        '<div class="draw-float-img-resize" onpointerdown="window.mulaiResizeFloatImg(event, ' + blockIdx + ', ' + slideIdx + ', ' + imgIdx + ', this.parentElement)"></div>';
    return div;
};

window.sinkronPosisiGambarLaso = function() {
    if (!floatUI || !lassoTargetCanvas || !window.lassoAttachedFloats.length) return;
    let fR = floatUI.getBoundingClientRect();
    let pt = window.ambilKoordinatKanvas(lassoTargetCanvas, fR.left, fR.top);
    let dpr = parseFloat(lassoTargetCanvas.getAttribute('data-dpr')) || window.DRAW_DPR || 2;
    let logicW = (lassoTargetCanvas.width / dpr) || 1, logicH = (lassoTargetCanvas.height / dpr) || 1;
    let boxW = fR.width * pt.scaleX, boxH = fR.height * pt.scaleY;

    window.lassoAttachedFloats.forEach(function(it) {
        it.curXPct = ((pt.x + it.relX * boxW) / logicW) * 100;
        it.curYPct = ((pt.y + it.relY * boxH) / logicH) * 100;
        it.curWPct = (Math.max(12, it.relW * boxW) / logicW) * 100;
        it.curHPct = (Math.max(12, it.relH * boxH) / logicH) * 100;
        if (it.el) {
            it.el.style.left = it.curXPct.toFixed(2) + '%'; it.el.style.top = it.curYPct.toFixed(2) + '%';
            it.el.style.width = it.curWPct.toFixed(2) + '%'; it.el.style.height = it.curHPct.toFixed(2) + '%';
        }
    });
};

function createFloatingLasso(cvs) {
    let dpr = parseFloat(cvs.getAttribute('data-dpr')) || window.DRAW_DPR || 2;
    let cssW = cvs.width / dpr, cssH = cvs.height / dpr;
    let ctx = window.siapkanKonteksRetina(cvs);

    let miX = cssW, miY = cssH, maX = 0, maY = 0;
    lassoPath.forEach(function(p) {
        if (p.x < miX) miX = p.x; if (p.x > maX) maX = p.x;
        if (p.y < miY) miY = p.y; if (p.y > maY) maY = p.y;
    });
    if (Math.round(maX - miX) < 8 || Math.round(maY - miY) < 8) return;

    window.catatUndoGPU(cvs);

    let blockIdx = cvs.getAttribute('data-index') !== null ? parseInt(cvs.getAttribute('data-index'), 10) : -1;
    let slideIdx = cvs.getAttribute('data-slide-index') !== null ? parseInt(cvs.getAttribute('data-slide-index'), 10) : -1;
    let parentEl = cvs.parentElement, capturedFloats = [];

    if (blockIdx >= 0 && parentEl) {
        let arrImages = window.ambilArrayFloatImgTarget(blockIdx, slideIdx);
        let floatLayer = parentEl.querySelector('.draw-float-layer');
        let contentBlock = parentEl.querySelector('.content-block');

        if (contentBlock && arrImages && floatLayer) {
            let promoted = false;
            Array.from(contentBlock.querySelectorAll('img')).forEach(function(im) {
                if (im.classList.contains('pdf-slide-bg') || im.closest('.draw-float-img-item')) return;
                let ir = window.ambilVisualRectKanvas(im);
                if (ir.width < 4 || ir.height < 4) return;
                let pTL = window.ambilKoordinatKanvas(cvs, ir.left, ir.top);
                let pBR = window.ambilKoordinatKanvas(cvs, ir.right, ir.bottom);
                let ix = pTL.x, iy = pTL.y, iw = pBR.x - pTL.x, ih = pBR.y - pTL.y;
                let ov = Math.max(0, Math.min(maX, ix + iw) - Math.max(miX, ix)) * Math.max(0, Math.min(maY, iy + ih) - Math.max(miY, iy));
                if (window.titikDalamPoligon(ix + iw / 2, iy + ih / 2, lassoPath) || (ov / Math.max(1, iw * ih)) >= 0.35) {
                    let obj = { src: im.src, xPct: ((ix / cssW) * 100).toFixed(2), yPct: ((iy / cssH) * 100).toFixed(2), wPct: ((iw / cssW) * 100).toFixed(2), hPct: ((ih / cssH) * 100).toFixed(2) };
                    let idxBaru = arrImages.length; arrImages.push(obj);
                    floatLayer.appendChild(window.buatElemenFloatImgDOM(blockIdx, slideIdx, idxBaru, obj));
                    im.remove(); promoted = true;
                }
            });
            if (promoted && window.contentBlocksData[blockIdx]) window.contentBlocksData[blockIdx].html = contentBlock.innerHTML;
        }

        if (arrImages && floatLayer) {
            Array.from(floatLayer.querySelectorAll('.draw-float-img-item')).forEach(function(el, fIdx) {
                let d = arrImages[fIdx]; if (!d) return;
                let fx = (parseFloat(d.xPct) || 0) / 100 * cssW, fy = (parseFloat(d.yPct) || 0) / 100 * cssH;
                let fw = (parseFloat(d.wPct) || 25) / 100 * cssW, fh = (parseFloat(d.hPct) || 25) / 100 * cssH;
                let ov = Math.max(0, Math.min(maX, fx + fw) - Math.max(miX, fx)) * Math.max(0, Math.min(maY, fy + fh) - Math.max(miY, fy));
                if (window.titikDalamPoligon(fx + fw / 2, fy + fh / 2, lassoPath) || (ov / Math.max(1, fw * fh)) >= 0.35) {
                    capturedFloats.push({ blockIdx: blockIdx, slideIdx: slideIdx, imgIdx: fIdx, el: el, dataRef: d, fx: fx, fy: fy, fw: fw, fh: fh });
                }
            });
        }
    }

    let uMinX = miX, uMinY = miY, uMaxX = maX, uMaxY = maY;
    capturedFloats.forEach(function(cf) {
        if (cf.fx < uMinX) uMinX = cf.fx; if (cf.fy < uMinY) uMinY = cf.fy;
        if (cf.fx + cf.fw > uMaxX) uMaxX = cf.fx + cf.fw; if (cf.fy + cf.fh > uMaxY) uMaxY = cf.fy + cf.fh;
    });
    let uW = Math.max(8, Math.round(uMaxX - uMinX)), uH = Math.max(8, Math.round(uMaxY - uMinY));

    let tCvs = document.createElement('canvas');
    tCvs.width = Math.round(uW * dpr); tCvs.height = Math.round(uH * dpr);
    tCvs.setAttribute('data-dpr', dpr); tCvs.className = 'lasso-float-canvas';
    let tCtx = tCvs.getContext('2d');
    tCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tCtx.beginPath();
    lassoPath.forEach(function(p, i) { if (i === 0) tCtx.moveTo(p.x - uMinX, p.y - uMinY); else tCtx.lineTo(p.x - uMinX, p.y - uMinY); });
    tCtx.closePath(); tCtx.clip();
    tCtx.drawImage(cvs, 0, 0, cvs.width, cvs.height, -uMinX, -uMinY, cssW, cssH);

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    lassoPath.forEach(function(p, i) { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
    ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'source-over';

    let attached = capturedFloats.map(function(cf) {
        cf.el.classList.add('is-lasso-attached');
        return {
            blockIdx: cf.blockIdx, slideIdx: cf.slideIdx, imgIdx: cf.imgIdx, el: cf.el, dataRef: cf.dataRef,
            relX: (cf.fx - uMinX) / uW, relY: (cf.fy - uMinY) / uH, relW: cf.fw / uW, relH: cf.fh / uH,
            curXPct: parseFloat(cf.dataRef.xPct) || 0, curYPct: parseFloat(cf.dataRef.yPct) || 0,
            curWPct: parseFloat(cf.dataRef.wPct) || 25, curHPct: parseFloat(cf.dataRef.hPct) || 25
        };
    });

    window.bangunElemenLassoFloat(cvs, tCvs, uMinX, uMinY, uW, uH, attached);
    lassoPath = [];
}

window.bangunElemenLassoFloat = function(targetCvs, sourceCanvas, localX, localY, w, h, attachedOpt) {
    stampLasso();
    lassoTargetCanvas = targetCvs;
    window.lassoAttachedFloats = Array.isArray(attachedOpt) ? attachedOpt : [];

    floatUI = document.createElement('div');
    floatUI.className = 'lasso-float';
    floatUI.style.position = 'absolute';
    floatUI.appendChild(sourceCanvas);

    let resizeHandle = document.createElement('div');
    resizeHandle.className = 'lasso-resize-handle';
    floatUI.appendChild(resizeHandle);

    let btnBar = document.createElement('div');
    btnBar.className = 'lasso-btn-bar';
    btnBar.innerHTML =
        '<button onclick="window.copySelectionLasso()">📋 Copy</button>' +
        '<button onclick="window.pasteSelectionLasso()">📥 Paste</button>' +
        '<label style="display:inline-flex; align-items:center; gap:3px; background:#0284c7; color:#fff; padding:4px 8px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer; position:relative; overflow:hidden; margin:0;"><span>🎨 Warna</span><input type="color" value="' + (window.penColor || '#e74c3c') + '" style="position:absolute; inset:0; opacity:0; width:100%; height:100%; cursor:pointer;" oninput="window.ubahWarnaSelectionLasso(this.value)" onchange="window.ubahWarnaSelectionLasso(this.value)"></label>' +
        '<button onclick="window.hapusSelectionLasso()" style="background:#e74c3c;">🗑️ Hapus</button>';
    floatUI.appendChild(btnBar);

    let r = window.ambilVisualRectKanvas(targetCvs);
    let dpr = parseFloat(targetCvs.getAttribute('data-dpr')) || window.DRAW_DPR || 2;
    let cssW = (targetCvs.width / dpr) || r.width || 1, cssH = (targetCvs.height / dpr) || r.height || 1;
    let invX = r.width / cssW, invY = r.height / cssH;

    floatUI.style.width = (w * invX) + 'px'; floatUI.style.height = (h * invY) + 'px';
    floatUI.style.left = (r.left + localX * invX + window.scrollX) + 'px';
    floatUI.style.top = (r.top + localY * invY + window.scrollY) + 'px';

    let dragging = false, sX, sY, sL, sT;
    sourceCanvas.addEventListener('pointerdown', function(e) {
        e.stopPropagation(); e.preventDefault(); dragging = true; sX = e.clientX; sY = e.clientY;
        sL = parseFloat(floatUI.style.left) || 0; sT = parseFloat(floatUI.style.top) || 0;
        try { sourceCanvas.setPointerCapture(e.pointerId); } catch (err) {}
    });
    sourceCanvas.addEventListener('pointermove', function(e) {
        if (!dragging) return; e.stopPropagation(); e.preventDefault();
        floatUI.style.left = (sL + e.clientX - sX) + 'px'; floatUI.style.top = (sT + e.clientY - sY) + 'px';
        window.sinkronPosisiGambarLaso();
    });
    sourceCanvas.addEventListener('pointerup', function(e) {
        if (!dragging) return; dragging = false;
        try { sourceCanvas.releasePointerCapture(e.pointerId); } catch (err) {}
        window.sinkronPosisiGambarLaso(); e.stopPropagation(); e.preventDefault();
    });

    let resizing = false, rSX, rSY, rSW, rSH;
    resizeHandle.addEventListener('pointerdown', function(e) {
        e.stopPropagation(); e.preventDefault(); resizing = true; rSX = e.clientX; rSY = e.clientY;
        rSW = parseFloat(floatUI.style.width) || (w * invX); rSH = parseFloat(floatUI.style.height) || (h * invY);
        try { resizeHandle.setPointerCapture(e.pointerId); } catch (err) {}
    });
    resizeHandle.addEventListener('pointermove', function(e) {
        if (!resizing) return; e.stopPropagation(); e.preventDefault();
        floatUI.style.width = Math.max(25, rSW + e.clientX - rSX) + 'px';
        floatUI.style.height = Math.max(25, rSH + e.clientY - rSY) + 'px';
        window.sinkronPosisiGambarLaso();
    });
    resizeHandle.addEventListener('pointerup', function(e) {
        if (!resizing) return; resizing = false;
        try { resizeHandle.releasePointerCapture(e.pointerId); } catch (err) {}
        window.sinkronPosisiGambarLaso(); e.stopPropagation(); e.preventDefault();
    });

    document.body.appendChild(floatUI);
    isFloating = true;
};

window.ubahWarnaSelectionLasso = function(hex) {
    if (!isFloating || !floatUI || !hex) return;
    let cvs = floatUI.querySelector('canvas'); if (!cvs) return;
    let ctx = cvs.getContext('2d');
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = hex; ctx.fillRect(0, 0, cvs.width, cvs.height); ctx.restore();
};

window.copySelectionLasso = function() {
    if (!isFloating || !floatUI || !lassoTargetCanvas) return;
    let cvs = floatUI.querySelector('canvas'); if (!cvs) return;
    let fR = floatUI.getBoundingClientRect();
    let pt = window.ambilKoordinatKanvas(lassoTargetCanvas, fR.left, fR.top);
    window.lassoClipboardDataUrl = cvs.toDataURL('image/png');
    window.lassoClipboardW = fR.width * pt.scaleX;
    window.lassoClipboardH = fR.height * pt.scaleY;
    window.lassoClipboardX = pt.x; window.lassoClipboardY = pt.y;
    window.lassoClipboardDpr = parseFloat(lassoTargetCanvas.getAttribute('data-dpr')) || window.DRAW_DPR || 2;
    window.lassoClipboardImages = (window.lassoAttachedFloats || []).map(function(it) {
        return { src: it.dataRef.src, relX: it.relX, relY: it.relY, relW: it.relW, relH: it.relH };
    });
};

window.duplikatGambarClipboardLasoKeKanvas = function(targetCvs, px, py, pw, ph) {
    if (!Array.isArray(window.lassoClipboardImages) || !window.lassoClipboardImages.length) return [];
    let bIdx = targetCvs.getAttribute('data-index') !== null ? parseInt(targetCvs.getAttribute('data-index'), 10) : -1;
    let sIdx = targetCvs.getAttribute('data-slide-index') !== null ? parseInt(targetCvs.getAttribute('data-slide-index'), 10) : -1;
    let fl = targetCvs.parentElement ? targetCvs.parentElement.querySelector('.draw-float-layer') : null;
    let arr = bIdx >= 0 ? window.ambilArrayFloatImgTarget(bIdx, sIdx) : null;
    if (!arr || !fl) return [];

    let dpr = parseFloat(targetCvs.getAttribute('data-dpr')) || window.DRAW_DPR || 2;
    let cw = (targetCvs.width / dpr) || 1, ch = (targetCvs.height / dpr) || 1;
    return window.lassoClipboardImages.map(function(ci) {
        let obj = {
            src: ci.src,
            xPct: (((px + ci.relX * pw) / cw) * 100).toFixed(2),
            yPct: (((py + ci.relY * ph) / ch) * 100).toFixed(2),
            wPct: ((Math.max(12, ci.relW * pw) / cw) * 100).toFixed(2),
            hPct: ((Math.max(12, ci.relH * ph) / ch) * 100).toFixed(2)
        };
        let nIdx = arr.length; arr.push(obj);
        let el = window.buatElemenFloatImgDOM(bIdx, sIdx, nIdx, obj);
        el.classList.add('is-lasso-attached'); fl.appendChild(el);
        return { blockIdx: bIdx, slideIdx: sIdx, imgIdx: nIdx, el: el, dataRef: obj, relX: ci.relX, relY: ci.relY, relW: ci.relW, relH: ci.relH, curXPct: parseFloat(obj.xPct), curYPct: parseFloat(obj.yPct), curWPct: parseFloat(obj.wPct), curHPct: parseFloat(obj.hPct) };
    });
};

window.pasteSelectionLasso = function() {
    if (isFloating && floatUI) window.copySelectionLasso();
    if (!window.lassoClipboardDataUrl || !lassoTargetCanvas) return;
    let tCvs = lassoTargetCanvas; stampLasso();
    let img = new Image();
    img.onload = function() {
        let nc = document.createElement('canvas'); nc.width = img.width; nc.height = img.height; nc.className = 'lasso-float-canvas';
        nc.getContext('2d').drawImage(img, 0, 0);
        let dpr = parseFloat(tCvs.getAttribute('data-dpr')) || window.DRAW_DPR || 2;
        let pw = window.lassoClipboardW || (img.width / (window.lassoClipboardDpr || dpr));
        let ph = window.lassoClipboardH || (img.height / (window.lassoClipboardDpr || dpr));
        let px = Math.max(8, Math.min(Math.max(8, (tCvs.width / dpr) - pw), (window.lassoClipboardX || 22) + 18));
        let py = Math.max(8, Math.min(Math.max(8, (tCvs.height / dpr) - ph), (window.lassoClipboardY || 22) + 18));
        window.lassoClipboardX = px; window.lassoClipboardY = py;
        window.bangunElemenLassoFloat(tCvs, nc, px, py, pw, ph, window.duplikatGambarClipboardLasoKeKanvas(tCvs, px, py, pw, ph));
    };
    img.src = window.lassoClipboardDataUrl;
};

window.pasteHasilLasoDiTitik = function() {
    window.tutupMenuKonteksDraw();
    if (!window.lassoClipboardDataUrl || !window.drawContextTarget || !window.drawContextTarget.cvs) return;
    let t = window.drawContextTarget, img = new Image();
    img.onload = function() {
        let nc = document.createElement('canvas'); nc.width = img.width; nc.height = img.height; nc.className = 'lasso-float-canvas';
        nc.getContext('2d').drawImage(img, 0, 0);
        let dpr = parseFloat(t.cvs.getAttribute('data-dpr')) || window.DRAW_DPR || 2;
        let pw = window.lassoClipboardW || (img.width / (window.lassoClipboardDpr || dpr));
        let ph = window.lassoClipboardH || (img.height / (window.lassoClipboardDpr || dpr));
        let lx = (t.xPct / 100) * (t.cvs.width / dpr), ly = (t.yPct / 100) * (t.cvs.height / dpr);
        window.bangunElemenLassoFloat(t.cvs, nc, lx, ly, pw, ph, window.duplikatGambarClipboardLasoKeKanvas(t.cvs, lx, ly, pw, ph));
    };
    img.src = window.lassoClipboardDataUrl;
};

window.hapusSelectionLasso = function() {
    if (!isFloating || !floatUI) return;
    floatUI.remove(); floatUI = null; isFloating = false;
    let adaImg = false;
    if (window.lassoAttachedFloats && window.lassoAttachedFloats.length) {
        let grp = {};
        window.lassoAttachedFloats.forEach(function(it) {
            if (it.el && it.el.parentNode) it.el.remove();
            let k = it.blockIdx + ':' + it.slideIdx;
            if (!grp[k]) grp[k] = { b: it.blockIdx, s: it.slideIdx, refs: [] };
            grp[k].refs.push(it.dataRef);
        });
        Object.values(grp).forEach(function(g) {
            let arr = window.ambilArrayFloatImgTarget(g.b, g.s);
            if (arr) { for (let i = arr.length - 1; i >= 0; i--) if (g.refs.indexOf(arr[i]) !== -1) arr.splice(i, 1); adaImg = true; }
        });
        window.lassoAttachedFloats = [];
    }
    if (lassoTargetCanvas) {
        window.simpanDataDrawingTarget(lassoTargetCanvas, lassoTargetCanvas.toDataURL('image/png'));
        if (adaImg && typeof window.renderBlocks === 'function') window.renderBlocks();
        if (window.simpanKeDB) window.simpanKeDB();
    }
};

function stampLasso() {
    if (!isFloating || !floatUI || !lassoTargetCanvas) return;
    window.sinkronPosisiGambarLaso();
    let ctx = window.siapkanKonteksRetina(lassoTargetCanvas);
    let fR = floatUI.getBoundingClientRect();
    let pt = window.ambilKoordinatKanvas(lassoTargetCanvas, fR.left, fR.top);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1.0;
    ctx.drawImage(floatUI.querySelector('canvas'), pt.x, pt.y, fR.width * pt.scaleX, fR.height * pt.scaleY);

    (window.lassoAttachedFloats || []).forEach(function(it) {
        if (it.el) it.el.classList.remove('is-lasso-attached');
        if (it.dataRef) {
            it.dataRef.xPct = Number(it.curXPct).toFixed(2); it.dataRef.yPct = Number(it.curYPct).toFixed(2);
            it.dataRef.wPct = Number(it.curWPct).toFixed(2); it.dataRef.hPct = Number(it.curHPct).toFixed(2);
        }
    });
    window.lassoAttachedFloats = [];
    floatUI.remove(); floatUI = null; isFloating = false;
    window.jadwalkanSimpanDraw(lassoTargetCanvas);
}

// =========================================================================
// 6. GAMBAR TEMPEL BEBAS (DRAG, RESIZE, CROP, & PASTE CLIPBOARD)
// =========================================================================
window.renderFloatImagesHTML = function(blockIdx, slideIdx, arrImages) {
    if (!Array.isArray(arrImages) || arrImages.length === 0) return "";
    return arrImages.map(function(im, imgIdx) {
        return '<div class="draw-float-img-item" style="left:' + (im.xPct || 10) + '%; top:' + (im.yPct || 10) + '%; width:' + (im.wPct || 28) + '%; height:' + (im.hPct || 28) + '%;" onpointerdown="window.mulaiDragFloatImg(event, ' + blockIdx + ', ' + slideIdx + ', ' + imgIdx + ', this)">' +
            '<button type="button" class="draw-float-img-crop" onpointerdown="event.stopPropagation()" onclick="window.cropFloatImg(' + blockIdx + ', ' + slideIdx + ', ' + imgIdx + ')" title="Crop">✂️</button>' +
            '<button type="button" class="draw-float-img-del" onpointerdown="event.stopPropagation()" onclick="window.hapusFloatImg(' + blockIdx + ', ' + slideIdx + ', ' + imgIdx + ')">✕</button>' +
            '<img src="' + im.src + '" alt="Gambar Tempel">' +
            '<div class="draw-float-img-resize" onpointerdown="window.mulaiResizeFloatImg(event, ' + blockIdx + ', ' + slideIdx + ', ' + imgIdx + ', this.parentElement)"></div>' +
        '</div>';
    }).join('');
};

window.cropFloatImg = function(blockIdx, slideIdx, imgIdx) {
    let arr = window.ambilArrayFloatImgTarget(blockIdx, slideIdx);
    if (!arr || !arr[imgIdx] || typeof window.bukaModalCropGambar !== 'function') return;
    let item = arr[imgIdx];
    window.bukaModalCropGambar(item.src, function(res) {
        if (!res || !res.dataUrl) return;
        item.src = res.finalUrl || res.dataUrl;
        item.wPct = Math.max(6, Math.min(95, (parseFloat(item.wPct) || 25) * (res.width / Math.max(1, res.origWidth || res.width)))).toFixed(2);
        item.hPct = Math.max(6, Math.min(95, (parseFloat(item.hPct) || 25) * (res.height / Math.max(1, res.origHeight || res.height)))).toFixed(2);
        window.renderBlocks();
        if (window.simpanKeDB) window.simpanKeDB();
    });
};

window.ambilArrayFloatImgTarget = function(blockIdx, slideIdx) {
    let blok = window.contentBlocksData[blockIdx];
    if (!blok) return null;
    if (blok.type === 'pdf_slides' && slideIdx >= 0 && blok.slides && blok.slides[slideIdx]) {
        if (!blok.slides[slideIdx].floatImages) blok.slides[slideIdx].floatImages = [];
        return blok.slides[slideIdx].floatImages;
    }
    if (!blok.floatImages) blok.floatImages = [];
    return blok.floatImages;
};

window.tambahkanGambarBebasKeTarget = function(dataUrl) {
    window.flushSimpanDraw(false);
    let t = window.drawContextTarget;
    if (!t || isNaN(t.blockIdx)) t = { blockIdx: 0, slideIdx: -1, xPct: 15, yPct: 15 };
    let arr = window.ambilArrayFloatImgTarget(t.blockIdx, t.slideIdx);
    if (!arr) return;
    arr.push({ src: dataUrl, xPct: t.xPct || 15, yPct: t.yPct || 15, wPct: 30, hPct: 30 });
    window.renderBlocks();
    if (window.simpanKeDB) window.simpanKeDB();
};

window.pasteGambarDariClipboardDraw = async function() {
    window.tutupMenuKonteksDraw();
    try {
        if (navigator.clipboard && navigator.clipboard.read) {
            let items = await navigator.clipboard.read();
            for (let i = 0; i < items.length; i++) {
                let imgType = items[i].types.find(function(tp) { return tp.indexOf('image/') === 0; });
                if (imgType) {
                    let blob = await items[i].getType(imgType);
                    window.kompresGambar(blob, function(dataUrl) { window.tambahkanGambarBebasKeTarget(dataUrl); });
                    return;
                }
            }
        }
    } catch (e) {}
    window.pilihGambarDariDeviceDraw();
};

window.pilihGambarDariDeviceDraw = function() {
    window.tutupMenuKonteksDraw();
    let inp = document.getElementById('draw-float-img-input');
    if (!inp) {
        inp = document.createElement('input');
        inp.type = 'file'; inp.id = 'draw-float-img-input'; inp.accept = 'image/*'; inp.style.display = 'none';
        inp.onchange = function() { window.prosesFileGambarDraw(this); };
        document.body.appendChild(inp);
    }
    inp.click();
};

window.prosesFileGambarDraw = function(input) {
    let f = input.files && input.files[0];
    if (!f) return;
    window.kompresGambar(f, function(dataUrl) { window.tambahkanGambarBebasKeTarget(dataUrl); });
    input.value = "";
};

window.mulaiDragFloatImg = function(e, blockIdx, slideIdx, imgIdx, el) {
    if (e.target.classList.contains('draw-float-img-del') || e.target.classList.contains('draw-float-img-crop') || e.target.classList.contains('draw-float-img-resize')) return;
    e.stopPropagation(); e.preventDefault();
    let pRect = window.ambilVisualRectKanvas(el.parentElement);
    let sX = e.clientX, sY = e.clientY;
    let arr = window.ambilArrayFloatImgTarget(blockIdx, slideIdx);
    if (!arr || !arr[imgIdx]) return;
    let iX = parseFloat(arr[imgIdx].xPct) || 0, iY = parseFloat(arr[imgIdx].yPct) || 0;
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    function move(ev) {
        arr[imgIdx].xPct = Math.max(0, Math.min(92, iX + ((ev.clientX - sX) / Math.max(1, pRect.width)) * 100)).toFixed(2);
        arr[imgIdx].yPct = Math.max(0, Math.min(92, iY + ((ev.clientY - sY) / Math.max(1, pRect.height)) * 100)).toFixed(2);
        el.style.left = arr[imgIdx].xPct + '%'; el.style.top = arr[imgIdx].yPct + '%';
    }
    function up(ev) {
        try { el.releasePointerCapture(ev.pointerId); } catch (err) {}
        document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up);
        if (window.simpanKeDB) window.simpanKeDB();
    }
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', up);
};

window.mulaiResizeFloatImg = function(e, blockIdx, slideIdx, imgIdx, el) {
    e.stopPropagation(); e.preventDefault();
    let pRect = window.ambilVisualRectKanvas(el.parentElement), sX = e.clientX;
    let arr = window.ambilArrayFloatImgTarget(blockIdx, slideIdx);
    if (!arr || !arr[imgIdx]) return;
    let iW = parseFloat(arr[imgIdx].wPct) || 25, iH = parseFloat(arr[imgIdx].hPct) || 25, ratio = iH / (iW || 1);
    try { e.target.setPointerCapture(e.pointerId); } catch (err) {}
    function move(ev) {
        let nw = Math.max(5, Math.min(95, iW + ((ev.clientX - sX) / Math.max(1, pRect.width)) * 100));
        arr[imgIdx].wPct = nw.toFixed(2); arr[imgIdx].hPct = Math.max(5, Math.min(95, nw * ratio)).toFixed(2);
        el.style.width = arr[imgIdx].wPct + '%'; el.style.height = arr[imgIdx].hPct + '%';
    }
    function up(ev) {
        try { e.target.releasePointerCapture(ev.pointerId); } catch (err) {}
        document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up);
        if (window.simpanKeDB) window.simpanKeDB();
    }
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', up);
};

window.hapusFloatImg = function(blockIdx, slideIdx, imgIdx) {
    window.flushSimpanDraw(false);
    let arr = window.ambilArrayFloatImgTarget(blockIdx, slideIdx);
    if (!arr) return;
    arr.splice(imgIdx, 1);
    window.renderBlocks();
    if (window.simpanKeDB) window.simpanKeDB();
};