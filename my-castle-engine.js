/* =========================================================================
   MODUL MY CASTLE ENGINE V10 — CLEAN REWRITE (NO STACKED OVERRIDES)
   - Grid 50 x 40 (Pinch-to-Zoom + Pan ala CoC + Hold Drag 0,3s + Geser 1 Baris Pagar)
   - 36 Bangunan (TH 1-10, 8 Penampung Foton = 22 Juta, Lab Bio-Riset, 3+ Baru/TH)
   - 24 Pasukan Bio-Mutant (12 Pasangan Unik, Bisa Di-Riset Lv.1-10 di Lab Bio-Riset)
   - 10 Benteng AI Multi-Kompartemen Rapat + Flood-Fill Anti-Drop Tengah ala CoC
   - Ekonomi Foton (Shop Coin 1:2 & ATP), GoPay Drive, Shield (Max 8j), 6 Tema, Anti-Reset
   ========================================================================= */

// =========================================================================
// 1. KONFIGURASI PEMBAYARAN, LENCANA TROFI, FOTON, SHIELD, & 6 TEMA
// =========================================================================
window.MY_CASTLE_PAYMENT_CONFIG = {
    namaPenerima: "Mahardika (GoPay)",
    gopayNumber: "0859106526872",
    gopayName: "Mahardika Wiryawan",
    gopayQrUrl: "",
    gdriveUploadScriptUrl: "https://script.google.com/macros/s/AKfycbwZoQRa4PzhMwNywG32zwdTOqkgfJHte9-U7Qx6cCCHoBwj74yMdK5_-tSy2nBsP5ffQg/exec",
    gdriveFolderLink: "https://drive.google.com/drive/folders/1WRA1WyNHQWMaYQUyX-4T5GKqn7rcY8aa?usp=sharing",
    paket: [
        { id: "atp_10",   atp: 10,   hargaRp: 2000,   label: "Mini",      tag: "" },
        { id: "atp_25",   atp: 25,   hargaRp: 5000,   label: "Starter",   tag: "" },
        { id: "atp_150",  atp: 150,  hargaRp: 20000,  label: "Pejuang",   tag: "Populer" },
        { id: "atp_250",  atp: 250,  hargaRp: 30000,  label: "Komandan",  tag: "Hemat" },
        { id: "atp_800",  atp: 800,  hargaRp: 50000,  label: "Panglima",  tag: "Super Hemat" },
        { id: "atp_2000", atp: 2000, hargaRp: 100000, label: "Kaisar",    tag: "Best Value" }
    ]
};

window.MY_CASTLE_GRID = { cols: 50, rows: 40 };
window.MY_CASTLE_ADMIN_ATP = 999999999;
window.MY_CASTLE_EXTRA_BUILDER_COSTS = { 3: 400, 4: 1000, 5: 2000 };
window.MY_CASTLE_PHOTON_COIN_RATE = 2; // 1 Foton = 2 Coin

window.MY_CASTLE_PHOTON_ATP_PACKS = [
    { id: "ph_atp_10",  atp: 10,  photon: 50000,   tag: "" },
    { id: "ph_atp_20",  atp: 20,  photon: 100000,  tag: "" },
    { id: "ph_atp_50",  atp: 50,  photon: 250000,  tag: "Populer" },
    { id: "ph_atp_100", atp: 100, photon: 700000,  tag: "Bonus +40%!" },
    { id: "ph_atp_200", atp: 200, photon: 1400000, tag: "Bonus +40%!" },
    { id: "ph_atp_500", atp: 500, photon: 3500000, tag: "Kaisar +40%!" }
];

window.MY_CASTLE_SHIELD_PACKS = [
    { id: "sh_1h", hours: 1, label: "Perisai 1 Jam",        photon: 1500, atp: 5,  desc: "Melindungi kastil dari serangan PvP selama 1 jam." },
    { id: "sh_2h", hours: 2, label: "Perisai 2 Jam",        photon: 2800, atp: 9,  desc: "Melindungi kastil dari serangan PvP selama 2 jam." },
    { id: "sh_4h", hours: 4, label: "Perisai 4 Jam",        photon: 5200, atp: 16, desc: "Perlindungan sedang selama 4 jam penuh." },
    { id: "sh_8h", hours: 8, label: "Perisai 8 Jam (Maks)", photon: 9500, atp: 28, desc: "Durasi maksimal (8 jam) — Foton aman saat istirahat!" }
];

window.MY_CASTLE_LEAGUES = [
    { id: "league_unranked", minTrophy: 0,    nama: "Pemula",            ikon: "🛡️", warna: "#64748b", bg: "#f1f5f9", border: "#cbd5e1" },
    { id: "league_bronze",   minTrophy: 50,   nama: "Perunggu",          ikon: "🥉", warna: "#b45309", bg: "#fef3c7", border: "#f59e0b" },
    { id: "league_silver",   minTrophy: 150,  nama: "Perak",             ikon: "🥈", warna: "#475569", bg: "#f8fafc", border: "#94a3b8" },
    { id: "league_gold",     minTrophy: 300,  nama: "Emas",              ikon: "🥇", warna: "#ca8a04", bg: "#fef9c3", border: "#facc15" },
    { id: "league_crystal",  minTrophy: 500,  nama: "Kristal",           ikon: "💎", warna: "#7e22ce", bg: "#f3e8ff", border: "#c084fc" },
    { id: "league_master",   minTrophy: 800,  nama: "Master",            ikon: "🔮", warna: "#1e293b", bg: "#e2e8f0", border: "#475569" },
    { id: "league_champion", minTrophy: 1200, nama: "Juara",             ikon: "🏆", warna: "#b91c1c", bg: "#fee2e2", border: "#f87171" },
    { id: "league_titan",    minTrophy: 1700, nama: "Titan",             ikon: "⚔️", warna: "#0369a1", bg: "#e0f2fe", border: "#38bdf8" },
    { id: "league_legend",   minTrophy: 2300, nama: "Legenda Bio-Clash", ikon: "👑", warna: "#7c2d12", bg: "#ffedd5", border: "#fb923c" }
];

window.MY_CASTLE_THEMES = [
    { id: "default", nama: "Lembah Hijau",         ikon: "🌿", photon: 0,       atp: 0,    bg1: "#7ec850", bg2: "#5ea63c", bg3: "#3d7524", border: "rgba(254,240,138,0.58)", gridLine: "rgba(255,255,255,0.14)", desc: "Padang rumput hijau klasik dengan sungai jernih & hutan cemara." },
    { id: "volcano", nama: "Benteng Vulkanik",     ikon: "🌋", photon: 2500000, atp: 1000, bg1: "#57534e", bg2: "#292524", bg3: "#1c1917", border: "rgba(251,146,60,0.75)",  gridLine: "rgba(251,146,60,0.16)",  desc: "Dataran basal vulkanik berpijar lava magma merah menyala." },
    { id: "tundra",  nama: "Tundra Salju",         ikon: "❄️", photon: 2500000, atp: 1000, bg1: "#e0f2fe", bg2: "#bae6fd", bg3: "#7dd3fc", border: "rgba(255,255,255,0.92)", gridLine: "rgba(15,23,42,0.12)",    desc: "Hamparan salju dingin dengan danau es & pepohonan pinus." },
    { id: "desert",  nama: "Oase Gurun Firaun",    ikon: "🏜️", photon: 2500000, atp: 1000, bg1: "#fde68a", bg2: "#f59e0b", bg3: "#b45309", border: "rgba(254,249,195,0.8)",  gridLine: "rgba(120,53,15,0.14)",   desc: "Pasir gurun keemasan dikelilingi piramida & oase palem." },
    { id: "neon",    nama: "Hutan Bioluminesensi", ikon: "🌌", photon: 2500000, atp: 1000, bg1: "#1e1b4b", bg2: "#312e81", bg3: "#0f172a", border: "rgba(56,189,248,0.75)",  gridLine: "rgba(56,189,248,0.18)",  desc: "Nuansa malam kosmik dengan jamur & sungai bioluminesensi neon." },
    { id: "sakura",  nama: "Taman Sakura",         ikon: "🌸", photon: 2500000, atp: 1000, bg1: "#fbcfe8", bg2: "#86efac", bg3: "#4d7c0f", border: "rgba(244,114,182,0.8)",  gridLine: "rgba(255,255,255,0.22)", desc: "Lembah musim semi dengan kolam koi, torii, & pohon sakura." }
];

// =========================================================================
// 2. KATALOG 36 BANGUNAN (TERMASUK LAB BIO-RISET & 8 PENAMPUNG FOTON)
// =========================================================================
(function bangunKatalog36BangunanV10() {
    function makeCurve(p1, s1, a1) {
        let upPhotons = [0], upSecs = [0], upAtp = [0];
        let mP = [0, 1, 2.1, 4.2, 8.2, 15.5, 28, 48, 82, 135];
        let mS = [0, 1, 2.5, 5.5, 10, 15, 21, 28, 36, 46];
        let mA = [0, 1, 2.0, 3.3, 5.0, 7.0, 9.5, 12.5, 16, 20];
        for (let lv = 1; lv <= 9; lv++) {
            upPhotons.push(Math.round(p1 * mP[lv] / 50) * 50);
            upSecs.push(Math.round(s1 * mS[lv]));
            upAtp.push(Math.round(a1 * mA[lv]));
        }
        return { upPhotons: upPhotons, upSecs: upSecs, upAtp: upAtp };
    }

    let B = {
        town_hall: {
            id: "town_hall", nama: "Town Hall", tipe: "core", targetMode: "none", w: 4, h: 4, minTh: 1, maxLv: 10,
            baseHp: 900, hpStep: 460, dmg: 0, range: 0, rate: 0, buildPhoton: 0,
            // Barisan geometri: a = 20.000 (TH1->2), r = 2,25 -> U_n = 20000 * (2.25)^(n-1)
            upPhotons: [0, 20000, 45000, 101250, 227813, 512578, 1153301, 2594927, 5838585, 13136817],
            upSecs:    [0, 7200, 21600, 50400, 86400, 129600, 172800, 259200, 345600, 432000],
            upAtp:     [0, 200,  350,   600,   850,   1000,   1500,   2000,   1500,   2000],
            ket: "Inti kastil (4×4). Upgrade hingga Lv.10 untuk membuka seluruh 36 bangunan, 8 Penampung Foton, & kapasitas maks!"
        },
        barracks: {
            id: "barracks", nama: "Barak Bio-Mutant", tipe: "prod", targetMode: "none", w: 3, h: 3, minTh: 1, maxLv: 10,
            baseHp: 420, hpStep: 120, dmg: 0, range: 0, rate: 0, buildPhoton: 0,
            upPhotons: [0, 1250, 3500, 8000, 17500, 35000, 65000, 110000, 190000, 325000],
            upSecs:    [0, 3600, 10800, 21600, 43200, 64800, 86400, 129600, 172800, 216000],
            upAtp:     [0, 80,   150,   240,   350,   480,   620,   800,    980,    1200],
            ket: "Tempat melatih 24 pasukan darat & udara (3×3). Upgrade Barak untuk membuka pasukan elit!"
        },
        bio_lab: {
            id: "bio_lab", nama: "Lab Bio-Riset", tipe: "research", targetMode: "none", w: 3, h: 3, minTh: 2, maxLv: 10,
            baseHp: 460, hpStep: 140, dmg: 0, range: 0, rate: 0, buildPhoton: 1800,
            upPhotons: [0, 2400, 6500, 15000, 32000, 65000, 125000, 220000, 380000, 650000],
            upSecs:    [0, 3600, 10800, 25200, 46800, 72000, 100800, 144000, 187200, 237600],
            upAtp:     [0, 90,   170,   270,   390,   520,   680,    880,    1080,   1350],
            ket: "Laboratorium genetika (3×3) untuk meriset & menaikkan Level Pasukan (HP +15%, ATK +14% per level)!"
        },
        photon_storage: {
            id: "photon_storage", nama: "Penampung Foton", tipe: "storage", targetMode: "none", w: 3, h: 3, minTh: 1, maxLv: 10,
            baseHp: 450, hpStep: 200, dmg: 0, range: 0, rate: 0, buildPhoton: 600,
            capByLv:   [0, 10000, 25000, 60000, 140000, 300000, 550000, 900000, 1350000, 1900000, 2500000],
            upPhotons: [0, 1200,  3500,  10000, 25000,  60000,  130000, 260000, 480000,  850000],
            upSecs:    [0, 1800,  5400,  14400, 28800,  43200,  64800,  86400,  129600,  172800],
            upAtp:     [0, 40,    85,    150,   240,    350,    480,    640,    820,     1050],
            ket: "Tabung penyimpan Foton (3×3). Maksimal 8 tabung di TH 10 (Total kapasitas hingga 22.000.000 Foton!)."
        },
        photon_collector: {
            id: "photon_collector", nama: "Mesin Produksi Foton", tipe: "collector", targetMode: "none", w: 2, h: 2, minTh: 1, maxLv: 10,
            baseHp: 280, hpStep: 95, dmg: 0, range: 0, rate: 0, buildPhoton: 500,
            prodByLv:  [0, 1,   2,   3,   4,   5,   10,  15,   20,   25,   30],
            capByLv:   [0, 100, 200, 300, 400, 500, 700, 900,  1100, 1300, 1500],
            upPhotons: [0, 800, 2000, 5000, 12000, 28000, 65000, 140000, 280000, 520000],
            upSecs:    [0, 900, 2700, 7200, 14400, 28800, 43200, 64800,  86400,  129600],
            upAtp:     [0, 25,  55,   100,  160,   240,   340,   460,    600,    780],
            ket: "Penghasil Foton otomatis (2×2). Lv.1–5 (+1/m, +100 kap), Lv.6–10 (+5/m, +200 kap). Berhenti jika penuh sebelum diklaim!"
        },
        army_camp: {
            id: "army_camp", nama: "Kamp Pasukan", tipe: "camp", targetMode: "none", w: 4, h: 4, minTh: 1, maxLv: 10,
            baseHp: 350, hpStep: 90, dmg: 0, range: 0, rate: 0, buildPhoton: 1250,
            campCapBase: 15, campCapStep: 5,
            upPhotons: [0, 1500, 4000, 9000, 19000, 37500, 70000, 120000, 200000, 340000],
            upSecs:    [0, 2700, 7200, 18000, 36000, 54000, 72000, 108000, 144000, 180000],
            upAtp:     [0, 60,   120,  200,   300,   420,   550,   700,    880,    1050],
            ket: "Tempat berkumpul pasukan (4×4). Upgrade untuk memperluas slot pasukan (Maks 240 slot di TH 10)!"
        },
        cell_wall: {
            id: "cell_wall", nama: "Tembok Selulosa", tipe: "wall", targetMode: "none", w: 1, h: 1, minTh: 1, maxLv: 10,
            baseHp: 560, hpStep: 320, dmg: 0, range: 0, rate: 0, buildPhoton: 150,
            upPhotons: [0, 400, 1000, 2400, 5500, 12000, 25000, 50000, 95000, 175000],
            upSecs:    [0, 0,   0,    0,    0,    0,     0,     0,     0,     0],
            upAtp:     [0, 0,   0,    0,    0,    0,     0,     0,     0,     0],
            ket: "Dinding 1×1 penghalang pasukan darat. Klik 'Pilih 1 Baris' untuk geser & upgrade seluruh barisan!"
        }
    };

    // 30 Bangunan Pertahanan & Support (Terbuka bertahap min. 3 baru di tiap TH 1..10)
    let defs = [
        // TH 1
        { id: "root_cannon",       nama: "Meriam Akar",              tipe: "defense", targetMode: "ground", w: 2, h: 2, minTh: 1, baseHp: 420, hpStep: 165, dmg: 28,  dmgStep: 13, range: 7.5,  rate: 0.85, buildPhoton: 600,    projType: "cannon",      projCol: "#78350f", c1: 900,    s1: 1800, a1: 45,  ket: "DARAT SAJA (2×2). Tembakan meriam berat ber-DPS tinggi penumbang Tank darat." },
        { id: "cactus_tower",      nama: "Menara Kaktus",            tipe: "defense", targetMode: "both",   w: 2, h: 2, minTh: 1, baseHp: 380, hpStep: 145, dmg: 22,  dmgStep: 10, range: 8.6,  rate: 0.65, buildPhoton: 800,    projType: "needle",      projCol: "#a3e635", c1: 1100,   s1: 2100, a1: 50,  ket: "DARAT & UDARA (2×2). Tembakan duri kaktus cepat ke semua target." },
        { id: "spore_mortar",      nama: "Meriam Spora",             tipe: "defense", targetMode: "ground", w: 3, h: 3, minTh: 1, baseHp: 400, hpStep: 150, dmg: 48,  dmgStep: 20, range: 11.5, rate: 2.15, buildPhoton: 1600,   projType: "mortar",      projCol: "#c084fc", splash: 2.9, c1: 1900, s1: 2700, a1: 65, ket: "DARAT SAJA (3×3). Bom spora parabolik penghancur kerumunan darat!" },
        // TH 2 (+ bio_lab)
        { id: "spore_aa",          nama: "Anti-Udara Spora",         tipe: "defense", targetMode: "air",    w: 3, h: 3, minTh: 2, baseHp: 480, hpStep: 185, dmg: 84,  dmgStep: 36, range: 10.6, rate: 0.98, buildPhoton: 2250,   projType: "rocket",      projCol: "#ef4444", c1: 2500,   s1: 3600, a1: 80,  ket: "UDARA SAJA (3×3). Peluncur roket spora mematikan khusus lawan pasukan terbang!" },
        { id: "venus_trap",        nama: "Jebakan Venus",            tipe: "defense", targetMode: "ground", w: 2, h: 2, minTh: 2, baseHp: 500, hpStep: 190, dmg: 66,  dmgStep: 27, range: 4.3,  rate: 0.92, buildPhoton: 2000,   projType: "bite",        projCol: "#fb7185", c1: 2200,   s1: 3000, a1: 70,  ket: "DARAT SAJA (2×2). Rahang tanaman karnivora penyergap pasukan jarak dekat!" },
        { id: "thorn_spike",       nama: "Ranjau Duri Mawar",        tipe: "defense", targetMode: "ground", w: 2, h: 2, minTh: 2, baseHp: 380, hpStep: 140, dmg: 30,  dmgStep: 13, range: 6.2,  rate: 1.40, buildPhoton: 1600,   projType: "slow_splash", projCol: "#f43f5e", splash: 2.5, slowSec: 2.2, c1: 1200, s1: 2100, a1: 50, ket: "DARAT SAJA (2×2). Duri mawar area yang memperlambat gerombolan darat." },
        // TH 3
        { id: "eel_tesla",         nama: "Menara Belut Listrik",     tipe: "defense", targetMode: "both",   w: 2, h: 2, minTh: 3, baseHp: 440, hpStep: 165, dmg: 58,  dmgStep: 25, range: 7.4,  rate: 0.76, buildPhoton: 2900,   projType: "bolt",        projCol: "#38bdf8", c1: 3100,   s1: 3600, a1: 85,  ket: "DARAT & UDARA (2×2). Sengatan petir instan berdaya rusak sangat tinggi." },
        { id: "acid_sprayer",      nama: "Penyembur Asam Lambung",   tipe: "defense", targetMode: "ground", w: 2, h: 2, minTh: 3, baseHp: 420, hpStep: 155, dmg: 42,  dmgStep: 17, range: 6.8,  rate: 1.25, buildPhoton: 2600,   projType: "acid",        projCol: "#84cc16", splash: 2.4, c1: 2200, s1: 2700, a1: 65, ket: "DARAT SAJA (2×2). Semburan HCl pekat area penghancur pasukan darat." },
        { id: "web_turret",        nama: "Menara Jaring Laba-Laba",  tipe: "defense", targetMode: "both",   w: 2, h: 2, minTh: 3, baseHp: 400, hpStep: 145, dmg: 24,  dmgStep: 11, range: 8.8,  rate: 1.15, buildPhoton: 2800,   projType: "web",         projCol: "#e2e8f0", splash: 2.1, slowSec: 2.8, c1: 2400, s1: 2700, a1: 65, ket: "DARAT & UDARA (2×2). Jaring sutra lengket yang memperlambat target 55%!" },
        // TH 4
        { id: "pollen_air",        nama: "Kipas Serbuk Sari",        tipe: "defense", targetMode: "air",    w: 2, h: 2, minTh: 4, baseHp: 440, hpStep: 150, dmg: 22,  dmgStep: 10, range: 11.2, rate: 1.95, buildPhoton: 3750,   projType: "wind",        projCol: "#fef08a", splash: 3.6, c1: 3600, s1: 3600, a1: 80, ket: "UDARA SAJA (2×2). Mendorong mundur & memperlambat seluruh unit terbang!" },
        { id: "jelly_shock",       nama: "Menara Ubur-Ubur",         tipe: "defense", targetMode: "air",    w: 2, h: 2, minTh: 4, baseHp: 470, hpStep: 175, dmg: 60,  dmgStep: 25, range: 9.8,  rate: 1.35, buildPhoton: 4200,   projType: "air_splash",  projCol: "#67e8f9", splash: 2.9, c1: 3600, s1: 3600, a1: 80, ket: "UDARA SAJA (2×2). Ledakan listrik area pembasmi kawanan udara!" },
        { id: "sap_catapult",      nama: "Ketapel Getah Karet",      tipe: "defense", targetMode: "both",   w: 3, h: 3, minTh: 4, baseHp: 520, hpStep: 190, dmg: 52,  dmgStep: 21, range: 10.2, rate: 1.80, buildPhoton: 4800,   projType: "slow_splash", projCol: "#fde047", splash: 2.7, slowSec: 2.5, c1: 4200, s1: 4200, a1: 90, ket: "DARAT & UDARA (3×3). Bola getah lengket berefek splash & pelambat." },
        // TH 5
        { id: "healing_spring",    nama: "Mata Air Klorofil",        tipe: "support", targetMode: "none",   w: 3, h: 3, minTh: 5, baseHp: 520, hpStep: 185, dmg: 0,   healAmt: 42, healStep: 20, range: 8.5, rate: 2.00, buildPhoton: 7000, projCol: "#4ade80", c1: 6000, s1: 5400, a1: 110, ket: "SUPPORT (3×3). Terus memulihkan HP bangunan pertahanan di sekitarnya." },
        { id: "cobra_spitter",     nama: "Patung Kobra Bisa",        tipe: "defense", targetMode: "both",   w: 2, h: 2, minTh: 5, baseHp: 540, hpStep: 195, dmg: 36,  dmgStep: 15, range: 8.5,  rate: 0.52, buildPhoton: 6800,   projType: "acid",        projCol: "#22c55e", c1: 5800,   s1: 4800, a1: 100, ket: "DARAT & UDARA (2×2). Semburan bisa kobra super cepat ber-DPS tinggi!" },
        { id: "fungus_bomb",       nama: "Menara Jamur Racun",       tipe: "defense", targetMode: "ground", w: 3, h: 3, minTh: 5, baseHp: 580, hpStep: 205, dmg: 64,  dmgStep: 26, range: 9.0,  rate: 1.60, buildPhoton: 7500,   projType: "mortar",      projCol: "#a855f7", splash: 3.2, slowSec: 2.0, c1: 6400, s1: 5400, a1: 110, ket: "DARAT SAJA (3×3). Awan racun muskarin berarea luas penghancur darat!" },
        // TH 6
        { id: "sun_beam",          nama: "Menara Fotosintesis",      tipe: "defense", targetMode: "both",   w: 3, h: 3, minTh: 6, baseHp: 640, hpStep: 235, dmg: 46,  dmgStep: 20, range: 9.4,  rate: 0.30, buildPhoton: 12500,  projType: "beam",        projCol: "#fb923c", c1: 11000,  s1: 7200, a1: 140, ket: "DARAT & UDARA (3×3). Laser Inferno — makin lama mengunci target, damage 2,8×!" },
        { id: "hornet_hive",       nama: "Sarang Tawon Penjaga",     tipe: "defense", targetMode: "both",   w: 3, h: 3, minTh: 6, baseHp: 620, hpStep: 220, dmg: 32,  dmgStep: 14, range: 9.2,  rate: 0.38, buildPhoton: 12000,  projType: "needle",      projCol: "#facc15", c1: 9500,   s1: 6000, a1: 125, ket: "DARAT & UDARA (3×3). Rentetan sengat tawon sangat cepat ke segala target." },
        { id: "coral_bunker",      nama: "Bunker Karang Kalsium",    tipe: "defense", targetMode: "ground", w: 3, h: 3, minTh: 6, baseHp: 1020,hpStep: 350, dmg: 74,  dmgStep: 30, range: 7.5,  rate: 1.00, buildPhoton: 13500,  projType: "cannon",      projCol: "#fb7185", splash: 1.9, c1: 11000, s1: 6600, a1: 135, ket: "DARAT SAJA (3×3). Bunker karang ber-HP tebal sekaligus meriam pecahan karang." },
        // TH 7
        { id: "freeze_lichen",     nama: "Menara Lumut Es",          tipe: "defense", targetMode: "both",   w: 2, h: 2, minTh: 7, baseHp: 680, hpStep: 235, dmg: 52,  dmgStep: 20, range: 8.8,  rate: 1.22, buildPhoton: 20000,  projType: "slow_splash", projCol: "#38bdf8", splash: 2.6, slowSec: 3.4, c1: 16000, s1: 7200, a1: 150, ket: "DARAT & UDARA (2×2). Membekukan dan memperlambat musuh di area ledakan!" },
        { id: "puffer_mine",       nama: "Meriam Ikan Buntal",       tipe: "defense", targetMode: "both",   w: 3, h: 3, minTh: 7, baseHp: 720, hpStep: 250, dmg: 88,  dmgStep: 33, range: 9.6,  rate: 1.55, buildPhoton: 23000,  projType: "mortar",      projCol: "#f59e0b", splash: 3.1, c1: 18500, s1: 7800, a1: 160, ket: "DARAT & UDARA (3×3). Bom ikan buntal berduri meledak di udara & darat." },
        { id: "biolum_beacon",     nama: "Mercusuar Bioluminesensi", tipe: "hybrid",  targetMode: "both",   w: 3, h: 3, minTh: 7, baseHp: 760, hpStep: 260, dmg: 48,  dmgStep: 19, healAmt: 46, healStep: 20, range: 9.5, rate: 0.82, buildPhoton: 26000, projType: "bolt", projCol: "#22d3ee", c1: 21000, s1: 8400, a1: 170, ket: "DUAL FUNGSI (3×3). Menembakkan kilat cahaya sekaligus menyembuhkan bangunan!" },
        // TH 8
        { id: "bio_xbow",          nama: "Busur DNA (X-Bow)",        tipe: "defense", targetMode: "both",   w: 3, h: 3, minTh: 8, baseHp: 880, hpStep: 290, dmg: 22,  dmgStep: 10, range: 13.0, rate: 0.21, buildPhoton: 32500,  projType: "xbow",        projCol: "#e879f9", c1: 27500,  s1: 10800,a1: 200, ket: "DARAT & UDARA (3×3). Jangkauan 13 petak dengan rentetan peluru super cepat!" },
        { id: "mantis_blade",      nama: "Menara Belalang Pedang",   tipe: "defense", targetMode: "ground", w: 2, h: 2, minTh: 8, baseHp: 840, hpStep: 280, dmg: 108, dmgStep: 40, range: 5.4,  rate: 0.70, buildPhoton: 34000,  projType: "bite",        projCol: "#4ade80", c1: 28000,  s1: 9600, a1: 185, ket: "DARAT SAJA (2×2). Tebasan pedang super cepat penumbang Mega Tank!" },
        { id: "hawk_perch",        nama: "Menara Elang Pemburu",     tipe: "defense", targetMode: "air",    w: 3, h: 3, minTh: 8, baseHp: 820, hpStep: 275, dmg: 145, dmgStep: 52, range: 13.8, rate: 1.12, buildPhoton: 38000,  projType: "rocket",      projCol: "#fb923c", c1: 31000,  s1: 10200,a1: 195, ket: "UDARA SAJA (3×3). Sniper langit 13,8 petak pemburu Naga & Garuda!" },
        // TH 9
        { id: "enzyme_cannon",     nama: "Meriam Enzim Lisozim",     tipe: "defense", targetMode: "both",   w: 3, h: 3, minTh: 9, baseHp: 960, hpStep: 315, dmg: 125, dmgStep: 46, range: 10.8, rate: 1.45, buildPhoton: 58000,  projType: "mortar",      projCol: "#10b981", splash: 3.4, c1: 48000, s1: 12000, a1: 220, ket: "DARAT & UDARA (3×3). Bom enzim lisis pelebur kerumunan pasukan lawan!" },
        { id: "mitochondria_core", nama: "Reaktor Mitokondria",      tipe: "defense", targetMode: "both",   w: 3, h: 3, minTh: 9, baseHp: 1020,hpStep: 335, dmg: 84,  dmgStep: 31, range: 9.8,  rate: 0.58, buildPhoton: 65000,  projType: "bolt",        projCol: "#facc15", c1: 54000,  s1: 13200,a1: 235, ket: "DARAT & UDARA (3×3). Loncatan energi ATP berdaya rusak sangat tinggi." },
        { id: "titan_rafflesia",   nama: "Rafflesia Raksasa",        tipe: "defense", targetMode: "ground", w: 3, h: 3, minTh: 9, baseHp: 1150,hpStep: 365, dmg: 120, dmgStep: 44, range: 8.8,  rate: 1.38, buildPhoton: 72000,  projType: "slow_splash", projCol: "#dc2626", splash: 3.5, slowSec: 2.8, c1: 60000, s1: 14400, a1: 250, ket: "DARAT SAJA (3×3). Gelombang spora raksasa pelumpuh pasukan darat!" },
        // TH 10
        { id: "eagle_biospire",    nama: "Menara Elang DNA",         tipe: "defense", targetMode: "both",   w: 4, h: 4, minTh: 10,baseHp: 1550,hpStep: 450, dmg: 148, dmgStep: 52, range: 23.0, rate: 3.10, buildPhoton: 140000, projType: "eagle3",      projCol: "#fde047", splash: 3.6, c1: 110000,s1: 18000, a1: 310, ket: "ARTILERI ELIT (4×4). Jangkauan nyaris seluruh peta — 3 bom bio-plasma beruntun!" },
        { id: "crispr_monolith",   nama: "Monolit CRISPR",           tipe: "defense", targetMode: "both",   w: 3, h: 3, minTh: 10,baseHp: 1480,hpStep: 430, dmg: 190, dmgStep: 68, range: 11.4, rate: 1.00, buildPhoton: 155000, projType: "beam",        projCol: "#e879f9", c1: 125000, s1: 19200,a1: 330, ket: "PENGHANCUR BOSS (3×3). Sinar pemotong DNA khusus menumbangkan Mega Tank & Garuda!" },
        { id: "world_tree_aegis",  nama: "Pohon Kehidupan Aegis",    tipe: "hybrid",  targetMode: "both",   w: 4, h: 4, minTh: 10,baseHp: 1800,hpStep: 520, dmg: 96,  dmgStep: 36, healAmt: 82, healStep: 32, range: 11.6, rate: 0.88, buildPhoton: 175000, projType: "bolt", projCol: "#4ade80", c1: 140000, s1: 21600, a1: 360, ket: "BENTENG SUCI (4×4). Menyembuhkan bangunan kastil sekaligus menyambar musuh!" }
    ];

    defs.forEach(function(item) {
        let cv = makeCurve(item.c1, item.s1, item.a1);
        item.upPhotons = cv.upPhotons;
        item.upSecs = cv.upSecs;
        item.upAtp = cv.upAtp;
        item.maxLv = 10;
        B[item.id] = item;
    });

    window.MY_CASTLE_BUILDINGS = B;
})();

// Batas Maksimal Seluruh 36 Bangunan per TH (TH 1..10) — Termasuk 8 Penampung Foton
window.MY_CASTLE_MAX_BY_TH = {
    town_hall:         [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    barracks:          [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    bio_lab:           [0, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    photon_storage:    [2, 2, 3, 4, 4, 5, 6, 6, 7, 8],
    photon_collector:  [2, 2, 2, 2, 3, 3, 3, 4, 6, 8],
    army_camp:         [1, 1, 2, 2, 2, 3, 3, 3, 4, 4],
    cell_wall:         [25, 50, 75, 100, 130, 165, 200, 235, 270, 300],
    root_cannon:       [1, 2, 2, 3, 3, 4, 4, 5, 5, 6],
    cactus_tower:      [1, 2, 2, 3, 3, 4, 4, 5, 5, 6],
    spore_mortar:      [1, 1, 1, 2, 2, 2, 3, 3, 4, 4],
    spore_aa:          [0, 1, 1, 2, 2, 2, 3, 3, 4, 4],
    venus_trap:        [0, 1, 1, 2, 2, 3, 3, 4, 4, 5],
    thorn_spike:       [0, 1, 1, 2, 2, 3, 3, 4, 4, 5],
    eel_tesla:         [0, 0, 1, 1, 2, 2, 3, 3, 4, 5],
    acid_sprayer:      [0, 0, 1, 1, 2, 2, 3, 3, 4, 4],
    web_turret:        [0, 0, 1, 1, 2, 2, 2, 3, 3, 4],
    pollen_air:        [0, 0, 0, 1, 1, 1, 2, 2, 2, 3],
    jelly_shock:       [0, 0, 0, 1, 1, 2, 2, 2, 3, 3],
    sap_catapult:      [0, 0, 0, 1, 1, 1, 2, 2, 2, 3],
    healing_spring:    [0, 0, 0, 0, 1, 1, 1, 2, 2, 2],
    cobra_spitter:     [0, 0, 0, 0, 1, 1, 2, 2, 3, 3],
    fungus_bomb:       [0, 0, 0, 0, 1, 1, 1, 2, 2, 3],
    sun_beam:          [0, 0, 0, 0, 0, 1, 1, 2, 2, 3],
    hornet_hive:       [0, 0, 0, 0, 0, 1, 1, 2, 2, 3],
    coral_bunker:      [0, 0, 0, 0, 0, 1, 1, 2, 2, 3],
    freeze_lichen:     [0, 0, 0, 0, 0, 0, 1, 1, 2, 2],
    puffer_mine:       [0, 0, 0, 0, 0, 0, 1, 1, 2, 2],
    biolum_beacon:     [0, 0, 0, 0, 0, 0, 1, 1, 1, 2],
    bio_xbow:          [0, 0, 0, 0, 0, 0, 0, 1, 2, 3],
    mantis_blade:      [0, 0, 0, 0, 0, 0, 0, 1, 2, 2],
    hawk_perch:        [0, 0, 0, 0, 0, 0, 0, 1, 2, 2],
    enzyme_cannon:     [0, 0, 0, 0, 0, 0, 0, 0, 1, 2],
    mitochondria_core: [0, 0, 0, 0, 0, 0, 0, 0, 1, 2],
    titan_rafflesia:   [0, 0, 0, 0, 0, 0, 0, 0, 1, 2],
    eagle_biospire:    [0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    crispr_monolith:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    world_tree_aegis:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1]
};

// =========================================================================
// 3. 24 PASUKAN BIO-MUTANT (12 PASANGAN TRADE-OFF + LEVEL RISET LV.1-10)
// =========================================================================
window.MY_CASTLE_ARMY = [
    // Pasangan 1: Melee Ringan (Barak 1)
    { id: "fungi_brawler",  nama: "Jamur Tinju",           pair: "Melee Ringan",  jenis: "Tumbuhan", moveType: "ground", atkStyle: "Melee",  reqBarracks: 1, space: 1,  costPhoton: 60,   hp: 135,  dmg: 25,  speed: 3.4, range: 1.1, rate: 0.80, pref: "any",     color: "#ef4444", ket: "HP sedang, ATK tinggi & lincah (Glass Bruiser)." },
    { id: "onion_shield",   nama: "Bawang Perisai",        pair: "Melee Ringan",  jenis: "Tumbuhan", moveType: "ground", atkStyle: "Melee",  reqBarracks: 1, space: 1,  costPhoton: 75,   hp: 245,  dmg: 14,  speed: 2.8, range: 1.1, rate: 0.90, pref: "any",     color: "#a855f7", ket: "Kebalikan Jamur Tinju: HP tebal (+80%) dengan perisai, ATK moderat." },

    // Pasangan 2: Pemanah Darat (Barak 1 & 2)
    { id: "cactus_archer",  nama: "Kaktus Pemanah",        pair: "Pemanah Darat", jenis: "Tumbuhan", moveType: "ground", atkStyle: "Ranged", reqBarracks: 1, space: 1,  costPhoton: 80,   hp: 85,   dmg: 31,  speed: 3.1, range: 5.6, rate: 0.85, pref: "any",     color: "#22c55e", projType: "needle", projCol: "#bef264", ket: "HP rendah, ATK tinggi & tembakan cepat (Glass Cannon)." },
    { id: "bamboo_slinger", nama: "Bambu Pelontar",        pair: "Pemanah Darat", jenis: "Tumbuhan", moveType: "ground", atkStyle: "Ranged", reqBarracks: 2, space: 2,  costPhoton: 130,  hp: 215,  dmg: 24,  speed: 2.7, range: 6.4, rate: 0.95, pref: "any",     color: "#15803d", projType: "needle", projCol: "#86efac", ket: "Kebalikan Kaktus: HP jauh lebih tebal & jarak tembak lebih jauh!" },

    // Pasangan 3: Tank Anti-Defense (Barak 2 & 3)
    { id: "sun_golem",      nama: "Bunga Matahari Tank",   pair: "Tank Defense",  jenis: "Tumbuhan", moveType: "ground", atkStyle: "Melee",  reqBarracks: 2, space: 4,  costPhoton: 240,  hp: 680,  dmg: 28,  speed: 1.8, range: 1.2, rate: 1.10, pref: "defense", color: "#facc15", ket: "HP sangat tebal, lambat, menyerap seluruh tembakan menara." },
    { id: "beetle_knight",  nama: "Kumbang Baja",          pair: "Tank Defense",  jenis: "Hewan",    moveType: "ground", atkStyle: "Melee",  reqBarracks: 2, space: 3,  costPhoton: 200,  hp: 390,  dmg: 48,  speed: 3.1, range: 1.2, rate: 0.88, pref: "defense", color: "#3b82f6", ket: "Versi agresif: HP lebih ramping tapi lari cepat & ATK menara tinggi!" },

    // Pasangan 4: Udara Skirmisher (Barak 3 & 6)
    { id: "wasp_striker",   nama: "Tawon Penyengat",       pair: "Udara Cepat",   jenis: "Hewan",    moveType: "air",    atkStyle: "Ranged", reqBarracks: 3, space: 2,  costPhoton: 170,  hp: 140,  dmg: 46,  speed: 4.1, range: 4.4, rate: 0.78, pref: "any",     color: "#eab308", isAir: true, projType: "needle", projCol: "#fde047", ket: "Unit UDARA super cepat & ATK tinggi, namun HP rapuh." },
    { id: "dragonfly_ace",  nama: "Capung Zirah",          pair: "Udara Cepat",   jenis: "Hewan",    moveType: "air",    atkStyle: "Ranged", reqBarracks: 6, space: 3,  costPhoton: 290,  hp: 340,  dmg: 36,  speed: 3.4, range: 5.8, rate: 0.90, pref: "any",     color: "#06b6d4", isAir: true, projType: "needle", projCol: "#67e8f9", ket: "Versi tahan banting: Unit UDARA ber-HP tebal & jarak tembak jauh!" },

    // Pasangan 5: Pelompat Tembok (Barak 3 & 4)
    { id: "acid_frog",      nama: "Katak Asam",            pair: "Lompat Tembok", jenis: "Hewan",    moveType: "ground", atkStyle: "Ranged", reqBarracks: 3, space: 2,  costPhoton: 220,  hp: 195,  dmg: 50,  speed: 3.4, range: 4.8, rate: 0.90, pref: "any",     color: "#84cc16", jumpWall: true, projType: "acid", projCol: "#a3e635", ket: "Melompati tembok & melontarkan asam jarak menengah (ATK tinggi)." },
    { id: "mantis_jumper",  nama: "Belalang Ksatria",      pair: "Lompat Tembok", jenis: "Hewan",    moveType: "ground", atkStyle: "Melee",  reqBarracks: 4, space: 3,  costPhoton: 280,  hp: 420,  dmg: 56,  speed: 3.6, range: 1.2, rate: 0.85, pref: "defense", color: "#10b981", jumpWall: true, ket: "Melompati tembok, HP tebal, langsung membabat menara pertahanan!" },

    // Pasangan 6: Melee DPS Berat (Barak 4 & 5)
    { id: "pitcher_chomp",  nama: "Kantong Semar Pelahap", pair: "Melee Berat",   jenis: "Tumbuhan", moveType: "ground", atkStyle: "Melee",  reqBarracks: 4, space: 3,  costPhoton: 280,  hp: 290,  dmg: 82,  speed: 2.9, range: 1.3, rate: 0.92, pref: "any",     color: "#16a34a", ket: "HP sedang, gigitan tunggal super sakit untuk merobohkan TH!" },
    { id: "centipede_tank", nama: "Kelabang Zirah",        pair: "Melee Berat",   jenis: "Hewan",    moveType: "ground", atkStyle: "Melee",  reqBarracks: 5, space: 4,  costPhoton: 360,  hp: 560,  dmg: 52,  speed: 2.5, range: 1.4, rate: 1.05, pref: "any",     color: "#dc2626", splash: 2.0, ket: "Versi tebal: HP tinggi & tebasan area (Splash) merusak bangunan sekitar!" },

    // Pasangan 7: Udara Healer (Barak 4 & 7)
    { id: "heal_orchid",    nama: "Anggrek Tabib",         pair: "Udara Healer",  jenis: "Tumbuhan", moveType: "air",    atkStyle: "Healer", reqBarracks: 4, space: 5,  costPhoton: 450,  hp: 310,  dmg: 0,   healAmt: 54, speed: 2.8, range: 5.5, rate: 1.12, pref: "heal", color: "#ec4899", isAir: true, projType: "heal", projCol: "#4ade80", ket: "Healer udara fokus 1 target dengan jumlah pemulihan HP terbesar." },
    { id: "medic_firefly",  nama: "Kunang-Kunang Medis",   pair: "Udara Healer",  jenis: "Hewan",    moveType: "air",    atkStyle: "Healer", reqBarracks: 7, space: 6,  costPhoton: 580,  hp: 520,  dmg: 0,   healAmt: 34, speed: 3.1, range: 5.6, rate: 1.25, pref: "heal", color: "#fbbf24", isAir: true, splash: 2.8, projType: "heal", projCol: "#86efac", ket: "Healer udara ber-HP lebih tebal dengan penyembuhan AREA (Splash Heal)!" },

    // Pasangan 8: Wall Breaker (Barak 5)
    { id: "bomb_puffball",  nama: "Jamur Bom Spora",       pair: "Wall Breaker",  jenis: "Tumbuhan", moveType: "ground", atkStyle: "Bomber", reqBarracks: 5, space: 2,  costPhoton: 260,  hp: 130,  dmg: 155, speed: 4.2, range: 1.0, rate: 0.50, pref: "wall", color: "#a855f7", isBomber: true, splash: 2.8, ket: "Lari cepat, meledak seketika (6× damage tembok) untuk buka jalur!" },
    { id: "pangolin_drill", nama: "Trenggiling Bor",       pair: "Wall Breaker",  jenis: "Hewan",    moveType: "ground", atkStyle: "Melee",  reqBarracks: 5, space: 4,  costPhoton: 390,  hp: 590,  dmg: 46,  speed: 2.6, range: 1.2, rate: 0.85, pref: "wall", color: "#b45309", wallMult: 4.5, ket: "HP tebal, tidak bunuh diri! Terus mengebor berlapis-lapis tembok (4,5× dmg)." },

    // Pasangan 9: Sniper Jarak Jauh (Barak 5 & 6)
    { id: "venus_sniper",   nama: "Penembak Polong",       pair: "Sniper Darat",  jenis: "Tumbuhan", moveType: "ground", atkStyle: "Ranged", reqBarracks: 5, space: 3,  costPhoton: 340,  hp: 190,  dmg: 94,  speed: 2.6, range: 8.2, rate: 1.12, pref: "any", color: "#10b981", projType: "needle", projCol: "#4ade80", ket: "HP rendah, jarak super jauh (8,2) dengan tembakan tunggal mematikan." },
    { id: "chameleon_art",  nama: "Bunglon Pelontar",      pair: "Sniper Darat",  jenis: "Hewan",    moveType: "ground", atkStyle: "Ranged", reqBarracks: 6, space: 4,  costPhoton: 420,  hp: 380,  dmg: 62,  speed: 2.5, range: 7.4, rate: 1.35, pref: "any", color: "#0ea5e9", splash: 2.2, projType: "acid", projCol: "#38bdf8", ket: "Versi tebal: HP 2× lebih kuat dengan tembakan bola plasma area (Splash)!" },

    // Pasangan 10: Udara Bomber Anti-Defense (Barak 7)
    { id: "spore_balloon",  nama: "Balon Spora Raksasa",   pair: "Bomber Udara",  jenis: "Tumbuhan", moveType: "air",    atkStyle: "Bomber", reqBarracks: 7, space: 5,  costPhoton: 550,  hp: 620,  dmg: 165, speed: 2.0, range: 1.6, rate: 1.65, pref: "defense", color: "#9333ea", isAir: true, projType: "mortar", projCol: "#d8b4fe", splash: 2.5, ket: "Lambat, HP tebal, menjatuhkan bom spora area besar ke menara." },
    { id: "bat_bomber",     nama: "Kelelawar Bom",         pair: "Bomber Udara",  jenis: "Hewan",    moveType: "air",    atkStyle: "Bomber", reqBarracks: 7, space: 4,  costPhoton: 490,  hp: 320,  dmg: 96,  speed: 3.7, range: 2.2, rate: 0.85, pref: "defense", color: "#4c1d95", isAir: true, projType: "fire", projCol: "#c084fc", splash: 1.8, ket: "Versi cepat: HP lebih ringan namun terbang kencang & bom beruntun!" },

    // Pasangan 11: Boss Udara (Barak 6 & 9)
    { id: "bio_drake",      nama: "Naga Bio-Mini",         pair: "Boss Udara",    jenis: "Hewan",    moveType: "air",    atkStyle: "Ranged", reqBarracks: 6, space: 6,  costPhoton: 600,  hp: 620,  dmg: 90,  speed: 3.2, range: 5.0, rate: 1.02, pref: "any", color: "#f97316", isAir: true, projType: "fire", projCol: "#fb923c", splash: 2.2, ket: "Naga udara lincah dengan semburan api area cepat." },
    { id: "phoenix_flora",  nama: "Garuda Klorofil",       pair: "Boss Udara",    jenis: "Hewan",    moveType: "air",    atkStyle: "Ranged", reqBarracks: 9, space: 12, costPhoton: 1600, hp: 1680, dmg: 175, speed: 2.8, range: 5.8, rate: 1.15, pref: "any", color: "#f59e0b", isAir: true, projType: "fire", projCol: "#fde047", splash: 3.0, ket: "Boss Udara ber-HP raksasa dengan semburan sinar surya masif!" },

    // Pasangan 12: Boss Darat (Barak 8 & 10)
    { id: "rhino_moss",     nama: "Badak Lumut Golem",     pair: "Boss Darat",    jenis: "Hewan",    moveType: "ground", atkStyle: "Melee",  reqBarracks: 8, space: 10, costPhoton: 1100, hp: 2100, dmg: 74,  speed: 1.6, range: 1.4, rate: 1.25, pref: "defense", color: "#64748b", ket: "Mega Tank darat ber-HP raksasa, perisai hidup menembus TH 8–10!" },
    { id: "land_shark",     nama: "Hiu Darat Titan",       pair: "Boss Darat",    jenis: "Hewan",    moveType: "ground", atkStyle: "Melee",  reqBarracks: 10,space: 10, costPhoton: 1450, hp: 1250, dmg: 195, speed: 3.0, range: 1.5, rate: 0.90, pref: "defense", color: "#0284c7", ket: "Kebalikan Badak: HP lebih ramping tapi lari kencang & ATK super ganas!" }
];

// Rumus Stat Pasukan Berdasarkan Level Riset (Lv.1 .. Lv.10)
window.ambilLevelPasukanCastle = function(cd, unitId) {
    let lv = (cd && cd.troopLevels && Number(cd.troopLevels[unitId])) ? Number(cd.troopLevels[unitId]) : 1;
    return Math.max(1, Math.min(10, Math.round(lv)));
};

window.hitungStatPasukanLv = function(unitCfg, lv) {
    let l = Math.max(1, Math.min(10, Number(lv) || 1));
    let hpMult = 1 + (l - 1) * 0.15;   // +15% HP per level (Lv.10 = 2.35x)
    let atkMult = 1 + (l - 1) * 0.14;  // +14% ATK/Heal per level (Lv.10 = 2.26x)
    return {
        level: l,
        hp: Math.round((Number(unitCfg.hp) || 100) * hpMult),
        dmg: Math.round((Number(unitCfg.dmg) || 0) * atkMult),
        healAmt: Math.round((Number(unitCfg.healAmt) || 0) * atkMult),
        costPhoton: Math.round((Number(unitCfg.costPhoton) || 60) * (1 + (l - 1) * 0.10))
    };
};

window.hitungBiayaRisetPasukan = function(unitCfg, curLv) {
    let l = Math.max(1, Math.min(9, Number(curLv) || 1));
    let multP = [0, 1, 2.2, 4.5, 9, 17, 30, 52, 85, 135][l] || 1;
    let baseP = Math.max(1200, (Number(unitCfg.costPhoton) || 100) * 18);
    let photon = Math.round((baseP * multP) / 50) * 50;
    let secs = Math.round(1800 * Math.pow(1.62, l - 1)); // 30m -> ~24 jam di Lv.10
    let atp = Math.max(25, Math.round(35 * Math.pow(1.52, l - 1)));
    return { photon: photon, secs: secs, atp: atp, targetLv: l + 1 };
};

// =========================================================================
// 4. 10 BENTENG AI BERKOMPARTEMEN RAPAT (ANTI-CELAH & BUKAN KOTAK POLOS)
// =========================================================================
window.rakitBaseKompartemenAI = function(buildingsDef, wallRects, wallLv) {
    let list = [];
    let occupied = new Set();

    let markBldg = function(gx, gy, w, h) {
        for (let y = gy; y < gy + h; y++) {
            for (let x = gx; x < gx + w; x++) occupied.add(x + "," + y);
        }
    };
    let isFree = function(gx, gy, w, h) {
        if (gx < 1 || gy < 1 || gx + w > 49 || gy + h > 39) return false;
        for (let y = gy; y < gy + h; y++) {
            for (let x = gx; x < gx + w; x++) if (occupied.has(x + "," + y)) return false;
        }
        return true;
    };

    buildingsDef.forEach(function(b) {
        let cfg = window.MY_CASTLE_BUILDINGS[b.type];
        let w = (cfg && cfg.w) ? cfg.w : 2;
        let h = (cfg && cfg.h) ? cfg.h : 2;
        if (isFree(b.gx, b.gy, w, h)) {
            markBldg(b.gx, b.gy, w, h);
            list.push({ type: b.type, gx: b.gx, gy: b.gy, level: b.level });
        }
    });

    // Pasang jaring tembok kompartemen (multi-sel, sekat silang, tanpa celah dalam!)
    let wallCoords = new Set();
    (wallRects || []).forEach(function(r) {
        for (let x = r[0]; x <= r[2]; x++) {
            wallCoords.add(x + "," + r[1]);
            wallCoords.add(x + "," + r[3]);
        }
        for (let y = r[1]; y <= r[3]; y++) {
            wallCoords.add(r[0] + "," + y);
            wallCoords.add(r[2] + "," + y);
        }
    });

    wallCoords.forEach(function(k) {
        if (occupied.has(k)) return;
        let sp = k.split(",");
        let gx = parseInt(sp[0], 10), gy = parseInt(sp[1], 10);
        if (gx >= 1 && gx <= 48 && gy >= 1 && gy <= 38) {
            occupied.add(k);
            list.push({ type: "cell_wall", gx: gx, gy: gy, level: wallLv });
        }
    });

    return list;
};

window.MY_CASTLE_AI_STAGES = [
    {
        id: "ai_1", nama: "Pos Hama Kebun", thLv: 1, theme: "default", storedPhoton: 2400, rewardXp: 65, trophy: 12,
        buildings: window.rakitBaseKompartemenAI([
            { type: "town_hall", gx: 23, gy: 18, level: 1 },
            { type: "root_cannon", gx: 19, gy: 19, level: 1 },
            { type: "cactus_tower", gx: 28, gy: 19, level: 1 },
            { type: "spore_mortar", gx: 23, gy: 14, level: 1 },
            { type: "photon_storage", gx: 23, gy: 23, level: 1 },
            { type: "barracks", gx: 14, gy: 19, level: 1 },
            { type: "army_camp", gx: 32, gy: 18, level: 1 }
        ], [[22,17,27,22], [18,17,22,22], [27,17,31,22], [22,13,27,17], [22,22,27,26]], 1)
    },
    {
        id: "ai_2", nama: "Kubu Duri & Venus", thLv: 2, theme: "default", storedPhoton: 5500, rewardXp: 125, trophy: 18,
        buildings: window.rakitBaseKompartemenAI([
            { type: "town_hall", gx: 23, gy: 18, level: 2 },
            { type: "spore_aa", gx: 23, gy: 14, level: 2 },
            { type: "spore_mortar", gx: 23, gy: 23, level: 2 },
            { type: "root_cannon", gx: 19, gy: 18, level: 2 },
            { type: "venus_trap", gx: 19, gy: 20, level: 2 },
            { type: "cactus_tower", gx: 28, gy: 18, level: 2 },
            { type: "thorn_spike", gx: 28, gy: 20, level: 2 },
            { type: "root_cannon", gx: 20, gy: 14, level: 2 },
            { type: "cactus_tower", gx: 27, gy: 23, level: 2 },
            { type: "photon_storage", gx: 18, gy: 23, level: 2 },
            { type: "photon_storage", gx: 28, gy: 14, level: 2 },
            { type: "bio_lab", gx: 13, gy: 18, level: 2 },
            { type: "barracks", gx: 33, gy: 18, level: 2 }
        ], [[22,17,27,22], [18,17,22,22], [27,17,31,22], [19,13,27,17], [22,22,30,26]], 2)
    },
    {
        id: "ai_3", nama: "Benteng Belut & Asam", thLv: 3, theme: "desert", storedPhoton: 12000, rewardXp: 210, trophy: 26,
        buildings: window.rakitBaseKompartemenAI([
            { type: "town_hall", gx: 23, gy: 18, level: 3 },
            { type: "eel_tesla", gx: 20, gy: 18, level: 3 },
            { type: "acid_sprayer", gx: 20, gy: 20, level: 3 },
            { type: "web_turret", gx: 28, gy: 18, level: 3 },
            { type: "venus_trap", gx: 28, gy: 20, level: 3 },
            { type: "spore_aa", gx: 23, gy: 13, level: 3 },
            { type: "spore_mortar", gx: 23, gy: 23, level: 3 },
            { type: "root_cannon", gx: 18, gy: 14, level: 3 },
            { type: "cactus_tower", gx: 29, gy: 14, level: 3 },
            { type: "thorn_spike", gx: 18, gy: 24, level: 3 },
            { type: "cactus_tower", gx: 29, gy: 24, level: 3 },
            { type: "photon_storage", gx: 15, gy: 18, level: 3 },
            { type: "photon_storage", gx: 32, gy: 18, level: 3 },
            { type: "bio_lab", gx: 23, gy: 28, level: 3 }
        ], [[22,17,27,22], [19,17,22,22], [27,17,30,22], [21,12,28,17], [21,22,28,26], [17,13,21,17], [28,13,32,17], [17,22,21,26], [28,22,32,26]], 3)
    },
    {
        id: "ai_4", nama: "Garda Badai & Getah", thLv: 4, theme: "sakura", storedPhoton: 24000, rewardXp: 320, trophy: 34,
        buildings: window.rakitBaseKompartemenAI([
            { type: "town_hall", gx: 23, gy: 18, level: 4 },
            { type: "pollen_air", gx: 20, gy: 18, level: 4 },
            { type: "jelly_shock", gx: 20, gy: 20, level: 4 },
            { type: "eel_tesla", gx: 28, gy: 18, level: 4 },
            { type: "web_turret", gx: 28, gy: 20, level: 4 },
            { type: "sap_catapult", gx: 23, gy: 13, level: 4 },
            { type: "spore_mortar", gx: 23, gy: 23, level: 4 },
            { type: "spore_aa", gx: 17, gy: 13, level: 4 },
            { type: "spore_aa", gx: 29, gy: 13, level: 4 },
            { type: "spore_mortar", gx: 17, gy: 23, level: 4 },
            { type: "root_cannon", gx: 29, gy: 23, level: 4 },
            { type: "cactus_tower", gx: 16, gy: 18, level: 4 },
            { type: "acid_sprayer", gx: 31, gy: 18, level: 4 },
            { type: "venus_trap", gx: 26, gy: 23, level: 4 },
            { type: "photon_storage", gx: 13, gy: 18, level: 4 },
            { type: "photon_storage", gx: 34, gy: 18, level: 4 },
            { type: "bio_lab", gx: 23, gy: 8, level: 4 }
        ], [[22,17,27,22], [19,17,22,22], [27,17,30,22], [21,12,28,17], [21,22,28,26], [16,12,21,17], [28,12,33,17], [16,22,21,26], [28,22,33,26]], 4)
    },
    {
        id: "ai_5", nama: "Kastil Mata Air & Kobra", thLv: 5, theme: "tundra", storedPhoton: 45000, rewardXp: 460, trophy: 44,
        buildings: window.rakitBaseKompartemenAI([
            { type: "town_hall", gx: 23, gy: 18, level: 5 },
            { type: "healing_spring", gx: 23, gy: 13, level: 5 },
            { type: "fungus_bomb", gx: 23, gy: 23, level: 5 },
            { type: "cobra_spitter", gx: 20, gy: 18, level: 5 },
            { type: "eel_tesla", gx: 20, gy: 20, level: 5 },
            { type: "eel_tesla", gx: 28, gy: 18, level: 5 },
            { type: "pollen_air", gx: 28, gy: 20, level: 5 },
            { type: "spore_aa", gx: 17, gy: 13, level: 5 },
            { type: "spore_aa", gx: 29, gy: 13, level: 5 },
            { type: "sap_catapult", gx: 17, gy: 23, level: 5 },
            { type: "spore_mortar", gx: 29, gy: 23, level: 5 },
            { type: "acid_sprayer", gx: 16, gy: 18, level: 5 },
            { type: "web_turret", gx: 16, gy: 20, level: 5 },
            { type: "jelly_shock", gx: 31, gy: 18, level: 5 },
            { type: "venus_trap", gx: 31, gy: 20, level: 5 },
            { type: "cactus_tower", gx: 21, gy: 27, level: 5 },
            { type: "root_cannon", gx: 26, gy: 27, level: 5 },
            { type: "photon_storage", gx: 12, gy: 18, level: 5 },
            { type: "photon_storage", gx: 34, gy: 18, level: 5 },
            { type: "bio_lab", gx: 23, gy: 8, level: 5 }
        ], [[22,17,27,22], [19,17,22,22], [27,17,30,22], [21,12,28,17], [21,22,28,26], [16,12,21,17], [28,12,33,17], [16,22,21,26], [28,22,33,26], [15,17,19,22], [30,17,34,22]], 5)
    },
    {
        id: "ai_6", nama: "Menara Surya Inferno", thLv: 6, theme: "volcano", storedPhoton: 80000, rewardXp: 640, trophy: 54,
        buildings: window.rakitBaseKompartemenAI([
            { type: "town_hall", gx: 23, gy: 18, level: 6 },
            { type: "sun_beam", gx: 19, gy: 18, level: 6 },
            { type: "healing_spring", gx: 28, gy: 18, level: 6 },
            { type: "hornet_hive", gx: 23, gy: 13, level: 6 },
            { type: "coral_bunker", gx: 23, gy: 23, level: 6 },
            { type: "spore_aa", gx: 17, gy: 13, level: 6 },
            { type: "spore_aa", gx: 29, gy: 13, level: 6 },
            { type: "fungus_bomb", gx: 17, gy: 23, level: 6 },
            { type: "sap_catapult", gx: 29, gy: 23, level: 6 },
            { type: "eel_tesla", gx: 15, gy: 18, level: 6 },
            { type: "cobra_spitter", gx: 15, gy: 20, level: 6 },
            { type: "jelly_shock", gx: 32, gy: 18, level: 6 },
            { type: "pollen_air", gx: 32, gy: 20, level: 6 },
            { type: "spore_mortar", gx: 20, gy: 27, level: 6 },
            { type: "spore_mortar", gx: 27, gy: 27, level: 6 },
            { type: "cactus_tower", gx: 20, gy: 9, level: 6 },
            { type: "root_cannon", gx: 27, gy: 9, level: 6 },
            { type: "photon_storage", gx: 11, gy: 18, level: 6 },
            { type: "photon_storage", gx: 36, gy: 18, level: 6 }
        ], [[22,17,27,22], [18,17,22,22], [27,17,31,22], [21,12,28,17], [21,22,28,26], [16,12,21,17], [28,12,33,17], [16,22,21,26], [28,22,33,26], [14,17,18,22], [31,17,35,22]], 6)
    },
    {
        id: "ai_7", nama: "Benteng Lumut Es & Mercusuar", thLv: 7, theme: "neon", storedPhoton: 135000, rewardXp: 850, trophy: 65,
        buildings: window.rakitBaseKompartemenAI([
            { type: "town_hall", gx: 23, gy: 18, level: 7 },
            { type: "biolum_beacon", gx: 19, gy: 18, level: 7 },
            { type: "sun_beam", gx: 28, gy: 18, level: 7 },
            { type: "puffer_mine", gx: 23, gy: 13, level: 7 },
            { type: "healing_spring", gx: 23, gy: 23, level: 7 },
            { type: "freeze_lichen", gx: 19, gy: 14, level: 7 },
            { type: "freeze_lichen", gx: 29, gy: 14, level: 7 },
            { type: "spore_aa", gx: 16, gy: 13, level: 7 },
            { type: "spore_aa", gx: 31, gy: 13, level: 7 },
            { type: "spore_aa", gx: 23, gy: 27, level: 7 },
            { type: "coral_bunker", gx: 16, gy: 23, level: 7 },
            { type: "hornet_hive", gx: 30, gy: 23, level: 7 },
            { type: "eel_tesla", gx: 15, gy: 18, level: 7 },
            { type: "cobra_spitter", gx: 15, gy: 20, level: 7 },
            { type: "pollen_air", gx: 32, gy: 18, level: 7 },
            { type: "jelly_shock", gx: 32, gy: 20, level: 7 },
            { type: "spore_mortar", gx: 19, gy: 27, level: 7 },
            { type: "sap_catapult", gx: 27, gy: 27, level: 7 },
            { type: "photon_storage", gx: 11, gy: 18, level: 7 },
            { type: "photon_storage", gx: 36, gy: 18, level: 7 }
        ], [[22,17,27,22], [18,17,22,22], [27,17,31,22], [21,12,28,17], [21,22,28,26], [15,12,21,17], [28,12,34,17], [15,22,21,26], [28,22,34,26], [14,17,18,22], [31,17,35,22], [18,26,31,30]], 7)
    },
    {
        id: "ai_8", nama: "Kubu Busur DNA & Belalang", thLv: 8, theme: "neon", storedPhoton: 210000, rewardXp: 1150, trophy: 80,
        buildings: window.rakitBaseKompartemenAI([
            { type: "town_hall", gx: 23, gy: 18, level: 8 },
            { type: "bio_xbow", gx: 19, gy: 18, level: 8 },
            { type: "sun_beam", gx: 28, gy: 18, level: 8 },
            { type: "hawk_perch", gx: 23, gy: 13, level: 8 },
            { type: "biolum_beacon", gx: 23, gy: 23, level: 8 },
            { type: "mantis_blade", gx: 19, gy: 14, level: 8 },
            { type: "freeze_lichen", gx: 29, gy: 14, level: 8 },
            { type: "puffer_mine", gx: 16, gy: 13, level: 8 },
            { type: "sun_beam", gx: 31, gy: 13, level: 8 },
            { type: "coral_bunker", gx: 16, gy: 23, level: 8 },
            { type: "hornet_hive", gx: 30, gy: 23, level: 8 },
            { type: "spore_aa", gx: 14, gy: 18, level: 8 },
            { type: "spore_aa", gx: 33, gy: 18, level: 8 },
            { type: "spore_aa", gx: 23, gy: 27, level: 8 },
            { type: "healing_spring", gx: 23, gy: 9, level: 8 },
            { type: "eel_tesla", gx: 19, gy: 27, level: 8 },
            { type: "cobra_spitter", gx: 28, gy: 27, level: 8 },
            { type: "pollen_air", gx: 19, gy: 10, level: 8 },
            { type: "jelly_shock", gx: 29, gy: 10, level: 8 },
            { type: "photon_storage", gx: 10, gy: 18, level: 8 },
            { type: "photon_storage", gx: 37, gy: 18, level: 8 }
        ], [[22,17,27,22], [18,17,22,22], [27,17,31,22], [21,12,28,17], [21,22,28,26], [15,12,21,17], [28,12,34,17], [15,22,21,26], [28,22,34,26], [13,17,18,22], [31,17,36,22], [18,8,31,12], [18,26,31,30]], 8)
    },
    {
        id: "ai_9", nama: "Citadel Enzim & Rafflesia", thLv: 9, theme: "volcano", storedPhoton: 330000, rewardXp: 1500, trophy: 95,
        buildings: window.rakitBaseKompartemenAI([
            { type: "town_hall", gx: 23, gy: 18, level: 9 },
            { type: "bio_xbow", gx: 19, gy: 18, level: 9 },
            { type: "bio_xbow", gx: 28, gy: 18, level: 9 },
            { type: "enzyme_cannon", gx: 23, gy: 13, level: 9 },
            { type: "mitochondria_core", gx: 23, gy: 23, level: 9 },
            { type: "titan_rafflesia", gx: 16, gy: 13, level: 9 },
            { type: "hawk_perch", gx: 30, gy: 13, level: 9 },
            { type: "sun_beam", gx: 16, gy: 23, level: 9 },
            { type: "sun_beam", gx: 30, gy: 23, level: 9 },
            { type: "healing_spring", gx: 14, gy: 18, level: 9 },
            { type: "biolum_beacon", gx: 32, gy: 18, level: 9 },
            { type: "mantis_blade", gx: 19, gy: 14, level: 9 },
            { type: "freeze_lichen", gx: 28, gy: 14, level: 9 },
            { type: "spore_aa", gx: 19, gy: 27, level: 9 },
            { type: "spore_aa", gx: 28, gy: 27, level: 9 },
            { type: "spore_aa", gx: 19, gy: 9, level: 9 },
            { type: "spore_aa", gx: 28, gy: 9, level: 9 },
            { type: "puffer_mine", gx: 23, gy: 9, level: 9 },
            { type: "coral_bunker", gx: 23, gy: 27, level: 9 },
            { type: "photon_storage", gx: 10, gy: 18, level: 9 },
            { type: "photon_storage", gx: 36, gy: 18, level: 9 }
        ], [[22,17,27,22], [18,17,22,22], [27,17,31,22], [21,12,28,17], [21,22,28,26], [15,12,21,17], [28,12,34,17], [15,22,21,26], [28,22,34,26], [13,17,18,22], [31,17,36,22], [18,8,31,12], [18,26,31,30]], 9)
    },
    {
        id: "ai_10", nama: "Grand Citadel Raja Bio (MAX)", thLv: 10, theme: "sakura", storedPhoton: 560000, rewardXp: 2300, trophy: 125,
        buildings: window.rakitBaseKompartemenAI([
            { type: "town_hall", gx: 23, gy: 18, level: 10 },
            { type: "eagle_biospire", gx: 17, gy: 18, level: 10 },
            { type: "world_tree_aegis", gx: 29, gy: 18, level: 10 },
            { type: "crispr_monolith", gx: 23, gy: 13, level: 10 },
            { type: "bio_xbow", gx: 23, gy: 23, level: 10 },
            { type: "enzyme_cannon", gx: 17, gy: 13, level: 10 },
            { type: "mitochondria_core", gx: 29, gy: 13, level: 10 },
            { type: "titan_rafflesia", gx: 17, gy: 23, level: 10 },
            { type: "bio_xbow", gx: 29, gy: 23, level: 10 },
            { type: "sun_beam", gx: 13, gy: 18, level: 10 },
            { type: "sun_beam", gx: 34, gy: 18, level: 10 },
            { type: "hawk_perch", gx: 23, gy: 8, level: 10 },
            { type: "biolum_beacon", gx: 23, gy: 28, level: 10 },
            { type: "spore_aa", gx: 13, gy: 13, level: 10 },
            { type: "spore_aa", gx: 34, gy: 13, level: 10 },
            { type: "spore_aa", gx: 13, gy: 23, level: 10 },
            { type: "spore_aa", gx: 34, gy: 23, level: 10 },
            { type: "freeze_lichen", gx: 19, gy: 9, level: 10 },
            { type: "mantis_blade", gx: 28, gy: 9, level: 10 },
            { type: "pollen_air", gx: 19, gy: 28, level: 10 },
            { type: "eel_tesla", gx: 28, gy: 28, level: 10 },
            { type: "photon_storage", gx: 9, gy: 18, level: 10 },
            { type: "photon_storage", gx: 38, gy: 18, level: 10 }
        ], [[22,17,27,22], [16,17,22,22], [27,17,33,22], [21,12,28,17], [21,22,28,26], [16,12,21,17], [28,12,33,17], [16,22,21,26], [28,22,33,26], [12,12,16,26], [33,12,37,26], [18,7,31,12], [18,26,31,31]], 10)
    }
];

// =========================================================================
// 5. STATE GLOBAL & CSS TUNGGAL V10 (DESA 50x40, LAB RISET, & LANDSCAPE HP)
// =========================================================================
window.isMyCastleModalOpen = false;
window.castleDrawerMode = ""; // '' | 'build' | 'army' | 'lab' | 'attack' | 'photon_shop' | 'topup' | 'admin_topup'
window.castleBuildSubTab = "buildings"; // 'buildings' | 'shield' | 'themes'
window.selectedCastleBldgUid = "";
window.selectedCastleWallRowUids = [];
window.castleVisitTargetKey = "";
window.castleReturnToLeaderboard = false;
window._castleBattle = null;
window._castleBattleRaf = null;
window._castleDeployHoldTimer = null;
window._castleVillageTimer = null;
window._castleSpriteCache = {};
window._castleTopupSelectedPkg = "atp_150";
window._castlePendingTopups = [];
window._castleDragState = null;
window._castleCam = { x: 0, y: 0, scale: 0.9, initialized: false };
window._mc2Pointers = new Map();
window._mc2Pinch = { active: false, startDist: 0, startScale: 1, worldX: 0, worldY: 0 };
window._mc2Pan = { active: false, pointerId: null, startLx: 0, startLy: 0, startCamX: 0, startCamY: 0, moved: false };
window._mc2StageDim = { w: 1600, h: 1280 };
window._mcCastleGoodCache = {};

window.pasangCssMyCastleV10 = function() {
    ["css-my-castle-v2", "css-my-castle-v3", "css-my-castle-v4", "css-my-castle-v5", "css-my-castle-v7-land", "css-my-castle-v10"].forEach(function(id) {
        let el = document.getElementById(id);
        if (el) el.remove();
    });

    let st = document.createElement("style");
    st.id = "css-my-castle-v10";
    st.textContent =
        ".mc2-modal-box { width:1120px; max-width:98vw; height:92dvh; max-height:92dvh; display:flex; flex-direction:column; border-radius:18px; overflow:hidden; border:3px solid #78350f; background:#1e293b; position:relative; box-shadow:0 24px 60px rgba(0,0,0,0.55); font-family:'Poppins',sans-serif; user-select:none; -webkit-user-select:none; }" +

        /* LANDSCAPE HP UNTUK MY CASTLE & LEADERBOARD */
        "body.world-force-rotated #modal-my-castle, body.world-force-rotated #modal-castle-leaderboard { position:fixed !important; top:50% !important; left:50% !important; right:auto !important; bottom:auto !important; width:var(--mw-vp-h, 100vh) !important; height:var(--mw-vp-w, 100vw) !important; transform:translate(-50%, -50%) rotate(90deg) !important; padding:0 !important; margin:0 !important; }" +
        "body.world-force-rotated #modal-my-castle .mc2-modal-box, body.world-mobile-landscape #modal-my-castle .mc2-modal-box { width:100% !important; max-width:100% !important; height:100% !important; max-height:100% !important; border-radius:0 !important; border-width:0 !important; }" +
        "body.world-force-rotated #modal-castle-leaderboard .modal-box, body.world-mobile-landscape #modal-castle-leaderboard .modal-box { width:96% !important; max-width:96% !important; height:94% !important; max-height:94% !important; }" +

        /* KAMERA COC 50x40 */
        ".mc2-village-viewport { position:relative; flex:1; width:100%; height:100%; overflow:hidden; touch-action:none; cursor:grab; }" +
        ".mc2-village-viewport.is-panning { cursor:grabbing; }" +
        ".mc2-camera-stage { position:absolute; left:0; top:0; width:1600px; height:1280px; transform-origin:0 0; will-change:transform; }" +
        ".mc2-scenery-svg { position:absolute; inset:0; width:1600px; height:1280px; pointer-events:none; display:block; z-index:1; }" +
        ".mc2-board-50x40 { position:absolute; left:250px; top:200px; width:1100px; height:880px; z-index:10; border-radius:14px; border:3px solid var(--mc-bdr, rgba(254,240,138,0.58)); background-color:rgba(255,255,255,0.06); background-image:linear-gradient(to right, var(--mc-grid, rgba(255,255,255,0.14)) 1px, transparent 1px), linear-gradient(to bottom, var(--mc-grid, rgba(255,255,255,0.14)) 1px, transparent 1px); background-size:calc(100% / 50) calc(100% / 40); box-shadow:0 0 36px rgba(0,0,0,0.22), inset 0 0 24px rgba(255,255,255,0.12); overflow:visible; }" +

        /* BANGUNAN & DRAG 0.3s */
        ".mc2-bldg-node { position:absolute; box-sizing:border-box; cursor:grab; display:flex; align-items:center; justify-content:center; border-radius:5px; touch-action:none; contain:layout style; }" +
        ".mc2-bldg-node.is-selected { outline:2.5px solid #fef08a; background:rgba(56,189,248,0.30); box-shadow:0 0 16px rgba(254,240,138,0.7); z-index:220 !important; }" +
        ".mc2-bldg-node.is-row-selected { outline:2.2px solid #38bdf8; background:rgba(56,189,248,0.38); z-index:215 !important; }" +
        ".mc2-bldg-node.is-dragging { cursor:grabbing; opacity:0.94; transform:scale(1.06) translateY(-5px); z-index:320 !important; pointer-events:none; }" +
        ".mc2-bldg-node.is-drag-valid { outline:2.5px solid #4ade80 !important; background:rgba(74,222,128,0.44) !important; box-shadow:0 10px 22px rgba(0,0,0,0.45); }" +
        ".mc2-bldg-node.is-drag-invalid { outline:2.5px solid #ef4444 !important; background:rgba(239,68,68,0.52) !important; box-shadow:0 10px 22px rgba(220,38,38,0.45); }" +
        ".mc2-bldg-svg-box { width:108%; height:108%; display:flex; align-items:center; justify-content:center; pointer-events:none; filter:drop-shadow(0 3px 2px rgba(15,23,42,0.32)); }" +
        ".mc2-bldg-node.is-wall .mc2-bldg-svg-box { width:114%; height:114%; filter:none; }" +
        "body.mc2-low-fx .mc2-bldg-svg-box { filter:none !important; }" +
        "body.mc2-low-fx .mc2-camp-troops svg { animation:none !important; }" +
        ".mc2-bldg-lv { position:absolute; bottom:-2px; right:-2px; z-index:12; background:rgba(15,23,42,0.88); color:#fde047; border:1px solid rgba(250,204,21,0.75); border-radius:4px; padding:0 3px; font-size:8px; font-weight:900; pointer-events:none; line-height:1.25; }" +
        ".mc2-bldg-node.is-wall .mc2-bldg-lv { display:none; }" +
        ".mc2-bldg-node.is-wall.is-selected .mc2-bldg-lv { display:block; }" +
        ".mc2-range-ring { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); border-radius:50%; border:2px solid rgba(56,189,248,0.9); background:rgba(56,189,248,0.13); pointer-events:none; z-index:2; }" +
        ".mc2-range-ring.is-air { border-color:rgba(239,68,68,0.85); background:rgba(239,68,68,0.12); }" +

        ".mc2-camp-troops { position:absolute; inset:10%; pointer-events:none; z-index:14; display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:1px; }" +
        ".mc2-camp-troops svg { animation:mc2CampIdle 1.8s ease-in-out infinite alternate; }" +
        "@keyframes mc2CampIdle { from { transform:translateY(0); } to { transform:translateY(-2.5px); } }" +
        ".mc2-hold-ring { position:absolute; left:50%; top:50%; width:34px; height:34px; margin:-17px 0 0 -17px; border-radius:50%; border:3.5px solid rgba(254,240,138,0.35); border-top-color:#fde047; pointer-events:none; z-index:350; animation:mc2HoldSpin 0.3s linear forwards; }" +
        "@keyframes mc2HoldSpin { from { transform:rotate(0deg) scale(0.78); opacity:0.65; } to { transform:rotate(360deg) scale(1.16); opacity:1; } }" +

        ".mc2-upg-scaffold { position:absolute; inset:-2px; border:2px dashed #facc15; border-radius:6px; background:rgba(15,23,42,0.22); pointer-events:none; z-index:13; }" +
        ".mc2-upg-hammer { position:absolute; top:-9px; right:-6px; font-size:15px; z-index:15; pointer-events:none; animation:mc2HammerHit 0.55s ease-in-out infinite; transform-origin:bottom right; }" +
        "@keyframes mc2HammerHit { 0%, 100% { transform:rotate(12deg); } 50% { transform:rotate(-38deg); } }" +
        ".mc2-upg-timer-pill { position:absolute; top:-14px; left:50%; transform:translateX(-50%); z-index:16; background:#0f172a; color:#4ade80; border:1.5px solid #4ade80; border-radius:999px; padding:0 6px; font-size:8px; font-weight:900; white-space:nowrap; pointer-events:none; }" +
        ".mc2-col-bubble { position:absolute; top:-16px; left:50%; transform:translateX(-50%); z-index:26; background:linear-gradient(180deg,#fef08a,#f59e0b); color:#451a03; border:1.5px solid #78350f; border-radius:999px; padding:1px 6px; font-family:'Poppins',sans-serif; font-size:8.5px; font-weight:900; white-space:nowrap; cursor:pointer; box-shadow:0 3px 8px rgba(0,0,0,0.35); animation:mc2ColFloat 1.5s ease-in-out infinite alternate; }" +
        ".mc2-col-bubble.is-full { background:linear-gradient(180deg,#fde047,#ea580c); color:#ffffff; border-color:#fef9c3; }" +
        "@keyframes mc2ColFloat { from { transform:translateX(-50%) translateY(0); } to { transform:translateX(-50%) translateY(-3px); } }" +

        /* HUD FIXED RINGKAS & PROPORSIONAL (TIDAK SALING TIMPA DI HP) */
        ".mc2-hud-top-left { position:absolute; top:6px; left:6px; z-index:260; display:flex; flex-direction:column; gap:3px; max-width:48%; }" +
        ".mc2-hud-top-right { position:absolute; top:6px; right:6px; z-index:260; display:flex; align-items:center; gap:4px; flex-wrap:wrap; justify-content:flex-end; max-width:50%; }" +
        ".mc2-pill { display:inline-flex; align-items:center; gap:4px; background:rgba(15,23,42,0.88); color:#ffffff; border:1.5px solid rgba(254,240,138,0.6); border-radius:8px; padding:2px 7px; font-size:10px; font-weight:800; line-height:1.25; box-shadow:0 2px 6px rgba(0,0,0,0.28); white-space:nowrap; }" +
        ".mc2-perf-pill { display:inline-flex; align-items:center; gap:5px; width:fit-content; background:rgba(2,6,23,0.82); color:#e2e8f0; border:1px solid rgba(148,163,184,0.55); border-radius:7px; padding:1.5px 6px; font-family:'Poppins',sans-serif; font-size:8.8px; font-weight:800; line-height:1.2; cursor:pointer; }" +
        ".mc2-perf-pill:hover { border-color:#38bdf8; }" +
        ".mc2-pill.is-th { background:linear-gradient(135deg,#4c1d95,#1e1b4b); border-color:#facc15; font-size:10.5px; padding:3px 8px; width:fit-content; }" +
        ".mc2-pill.is-btn { cursor:pointer; }" +
        ".mc2-pill.is-photon { background:linear-gradient(135deg,#b45309,#d97706); border-color:#fef08a; cursor:pointer; padding:2px 7px; gap:4px; }" +
        ".mc2-pill.is-atp { background:linear-gradient(135deg,#047857,#065f46); border-color:#6ee7b7; cursor:pointer; padding:2px 7px; gap:4px; }" +
        ".mc2-atp-plus { display:inline-flex; align-items:center; justify-content:center; width:14px; height:14px; border-radius:50%; background:#facc15; color:#451a03; font-size:10px; font-weight:900; line-height:1; }" +
        ".mc2-admin-btn { border:1.5px solid #7dd3fc; background:linear-gradient(180deg,#0284c7,#0369a1); color:#ffffff; border-radius:8px; padding:3px 7px; font-family:'Poppins',sans-serif; font-size:9.8px; font-weight:800; line-height:1.2; cursor:pointer; white-space:nowrap; }" +
        ".mc2-close-btn { width:26px; height:26px; border-radius:8px; border:1.5px solid #fca5a5; background:linear-gradient(180deg,#ef4444,#b91c1c); color:#ffffff; font-size:13px; font-weight:900; cursor:pointer; display:flex; align-items:center; justify-content:center; flex-shrink:0; }" +
        ".mc2-info-btn { width:24px; height:24px; border-radius:50%; border:1.5px solid #bae6fd; background:linear-gradient(180deg,#38bdf8,#0284c7); color:#ffffff; font-family:'Poppins',sans-serif; font-size:12px; font-weight:900; font-style:italic; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0; box-shadow:0 2px 6px rgba(0,0,0,0.28); }" +

        ".mc2-hud-bot-left { position:absolute; bottom:8px; left:8px; z-index:260; }" +
        ".mc2-hud-bot-right { position:absolute; bottom:8px; right:8px; z-index:260; display:flex; gap:6px; }" +
        ".mc2-attack-fab { display:flex; flex-direction:column; align-items:center; justify-content:center; width:68px; height:64px; border-radius:14px; border:2.5px solid #fef08a; background:linear-gradient(180deg,#fb923c 0%, #ea580c 48%, #b91c1c 100%); color:#ffffff; font-family:'Poppins',sans-serif; font-weight:900; font-size:10.5px; cursor:pointer; box-shadow:0 6px 16px rgba(0,0,0,0.42); }" +
        ".mc2-tool-fab { position:relative; display:flex; flex-direction:column; align-items:center; justify-content:center; width:58px; height:58px; border-radius:13px; border:2.5px solid #fde68a; background:linear-gradient(180deg,#38bdf8 0%, #0284c7 100%); color:#ffffff; font-family:'Poppins',sans-serif; font-weight:900; font-size:9.5px; cursor:pointer; box-shadow:0 5px 14px rgba(0,0,0,0.36); }" +
        ".mc2-tool-fab.is-lab { background:linear-gradient(180deg,#a855f7 0%, #6b21a8 100%); }" +
        ".mc2-tool-fab.is-build { background:linear-gradient(180deg,#facc15 0%, #d97706 100%); color:#451a03; }" +
        ".mc2-fab-badge { position:absolute; top:-6px; right:-6px; background:#dc2626; color:#ffffff; border:1.5px solid #ffffff; border-radius:999px; padding:0 5px; font-size:8.8px; font-weight:900; }" +

        ".mc2-action-bar { position:absolute; bottom:10px; left:50%; transform:translateX(-50%); z-index:270; background:linear-gradient(180deg,#1e293b,#0f172a); color:#ffffff; border:2px solid #facc15; border-radius:12px; padding:5px 10px; display:flex; align-items:center; gap:6px; box-shadow:0 10px 24px rgba(0,0,0,0.48); max-width:calc(100% - 210px); flex-wrap:wrap; justify-content:center; }" +
        ".mc2-act-title { font-size:11px; font-weight:900; color:#fef08a; line-height:1.15; }" +
        ".mc2-act-sub { font-size:9px; color:#cbd5e1; font-weight:700; }" +
        ".mc2-act-btn { border:none; border-radius:8px; padding:5px 9px; font-family:'Poppins',sans-serif; font-size:10px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:4px; white-space:nowrap; }" +
        ".mc2-act-btn.is-up { background:linear-gradient(180deg,#4ade80,#16a34a); color:#052e16; }" +
        ".mc2-act-btn.is-atp { background:linear-gradient(180deg,#34d399,#059669); color:#ffffff; border:1.5px solid #fef08a; }" +
        ".mc2-act-btn.is-row { background:linear-gradient(180deg,#38bdf8,#0284c7); color:#ffffff; }" +
        ".mc2-act-btn.is-disabled { background:#475569; color:#cbd5e1; cursor:not-allowed; }" +

        ".mc2-toast { position:absolute; top:48px; left:50%; transform:translateX(-50%); z-index:400; background:#0f172a; color:#fef08a; border:1.5px solid #38bdf8; border-radius:999px; padding:5px 14px; font-size:11px; font-weight:800; box-shadow:0 6px 18px rgba(0,0,0,0.42); display:none; white-space:nowrap; max-width:92%; overflow:hidden; text-overflow:ellipsis; }" +

        /* DRAWERS RINGKAS & SCROLLABLE DI HP/ROTASI */
        ".mc2-drawer-backdrop { position:absolute; inset:0; z-index:360; background:rgba(15,23,42,0.68); display:none; align-items:center; justify-content:center; padding:8px; touch-action:auto; }" +
        ".mc2-drawer-backdrop.is-open { display:flex; }" +
        ".mc2-sheet { width:840px; max-width:100%; height:100%; max-height:100%; background:#fffbeb; border:2.5px solid #78350f; border-radius:14px; overflow:hidden; display:flex; flex-direction:column; box-shadow:0 16px 40px rgba(0,0,0,0.55); }" +
        ".mc2-sheet-head { background:linear-gradient(135deg,#78350f,#b45309); color:#ffffff; padding:7px 12px; display:flex; justify-content:space-between; align-items:center; gap:8px; border-bottom:2.5px solid #facc15; flex-shrink:0; }" +
        ".mc2-sheet-head strong { font-size:13.5px !important; }" +
        ".mc2-sheet-head div { font-size:10px !important; }" +
        ".mc2-sheet-head.is-atp-head { background:linear-gradient(135deg,#065f46,#047857); }" +
        ".mc2-sheet-head.is-lab-head { background:linear-gradient(135deg,#4c1d95,#7c3aed); }" +
        ".mc2-subtabs { display:flex; gap:5px; padding:5px 10px; background:#fef3c7; border-bottom:1.5px solid #e2c799; flex-wrap:wrap; flex-shrink:0; }" +
        ".mc2-subtab-btn { border:1.5px solid #b45309; background:#ffffff; color:#78350f; padding:3px 10px; border-radius:999px; font-family:'Poppins',sans-serif; font-size:10.5px; font-weight:800; cursor:pointer; }" +
        ".mc2-subtab-btn.active { background:#78350f; color:#fef08a; }" +
        ".mc2-sheet-body { flex:1; min-height:0; overflow-y:auto; overflow-x:hidden; -webkit-overflow-scrolling:touch; overscroll-behavior:contain; touch-action:pan-y; padding:9px; display:flex; flex-direction:column; gap:7px; background:linear-gradient(180deg,#fefce8,#fef3c7); }" +
        ".mc2-th-group-title { font-size:10.5px; font-weight:900; color:#78350f; background:#fde68a; border:1.5px solid #d97706; border-radius:7px; padding:3px 9px; margin-top:2px; display:flex; justify-content:space-between; align-items:center; }" +
        ".mc2-cards-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(146px, 1fr)); gap:7px; }" +
        ".mc2-item-card { background:#ffffff; border:1.5px solid #e2c799; border-radius:11px; padding:7px; display:flex; flex-direction:column; align-items:center; text-align:center; gap:3px; box-shadow:0 2px 6px rgba(120,53,15,0.08); }" +
        ".mc2-item-card.is-locked { opacity:0.62; background:#f8fafc; }" +
        ".mc2-item-card.is-picked-pkg { border-color:#059669; background:#ecfdf5; box-shadow:0 0 0 2px #34d399; }" +
        ".mc2-target-row { background:#ffffff; border:1.5px solid #e2c799; border-radius:11px; padding:7px 10px; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; }" +
        ".mc2-target-row.is-cleared-stage { background:#f0fdf4; border-color:#86efac; opacity:0.86; }" +
        ".mc2-tgt-pill { font-size:8.5px; font-weight:900; padding:1px 5px; border-radius:999px; }" +
        ".mc2-tgt-ground { background:#fef3c7; color:#92400e; }" +
        ".mc2-tgt-air { background:#fee2e2; color:#b91c1c; }" +
        ".mc2-tgt-both { background:#dbeafe; color:#1d4ed8; }" +
        ".mc2-lv-chip { background:#4c1d95; color:#fde047; font-size:8.5px; font-weight:900; padding:1px 5px; border-radius:999px; }" +

        /* ARENA PERANG 50x40 (PINCH ZOOM & PAN ALA COC) */
        ".mc2-battle-viewport { position:relative; flex:1; width:100%; height:100%; background:#1f3d13; overflow:hidden; touch-action:none; cursor:grab; }" +
        ".mc2-battle-viewport.is-deploy-ready { cursor:crosshair; }" +
        ".mc2-battle-stage { position:absolute; left:0; top:0; width:1000px; height:800px; transform-origin:0 0; will-change:transform; }" +
        ".mc2-battle-canvas { width:1000px; height:800px; display:block; touch-action:none; box-shadow:0 0 32px rgba(0,0,0,0.55); }" +
        ".mc2-battle-hud-top { position:absolute; top:6px; left:8px; right:8px; z-index:25; display:flex; justify-content:space-between; align-items:flex-start; gap:6px; pointer-events:none; }" +
        ".mc2-battle-hud-top > * { pointer-events:auto; }" +
        ".mc2-deploy-dock { position:absolute; bottom:8px; left:50%; transform:translateX(-50%); z-index:25; display:flex; gap:5px; padding:5px 8px; border-radius:13px; background:rgba(15,23,42,0.92); border:2px solid #f59e0b; box-shadow:0 8px 20px rgba(0,0,0,0.5); max-width:96%; overflow-x:auto; touch-action:pan-x; }" +
        ".mc2-dep-slot { position:relative; display:flex; flex-direction:column; align-items:center; min-width:60px; padding:4px 5px; border-radius:9px; border:1.5px solid #475569; background:linear-gradient(180deg,#1e293b,#0f172a); color:#ffffff; cursor:pointer; font-family:'Poppins',sans-serif; font-size:8.8px; font-weight:800; flex-shrink:0; transition:transform 0.12s; }" +
        ".mc2-dep-slot.active { border-color:#fde047; background:linear-gradient(180deg,#4c1d95,#1e1b4b); box-shadow:0 0 12px rgba(253,224,71,0.55); transform:translateY(-3px); }" +
        ".mc2-dep-slot.is-empty, .mc2-dep-slot:disabled { border-color:#ef4444 !important; background:linear-gradient(180deg,#991b1b,#450a0a) !important; color:#fecaca !important; opacity:0.92; cursor:not-allowed; }" +
        ".mc2-dep-slot.is-empty .mc2-dep-qty { color:#fca5a5 !important; }" +
        ".mc2-dep-qty { position:absolute; top:1px; right:3px; font-size:9px; font-weight:900; color:#fde047; }" +
        ".mc2-dep-lv { position:absolute; top:1px; left:3px; font-size:8px; font-weight:900; color:#7dd3fc; }" +
        ".mc2-result-overlay { position:absolute; inset:0; z-index:45; background:rgba(15,23,42,0.78); display:flex; align-items:center; justify-content:center; padding:12px; }" +
        ".mc2-result-card { width:400px; max-width:94%; background:linear-gradient(180deg,#fffbeb,#fef3c7); border:3.5px solid #f59e0b; border-radius:18px; padding:14px; text-align:center; box-shadow:0 18px 46px rgba(0,0,0,0.6); display:flex; flex-direction:column; gap:8px; align-items:center; }" +
        ".mc2-result-stars { font-size:38px; letter-spacing:6px; line-height:1; }" +

        /* EXTRA RINGKAS UNTUK LAYAR HP (PORTRAIT ROTASI 90° & LANDSCAPE) */
        "body.world-force-rotated .mc2-pill, body.world-mobile-landscape .mc2-pill { font-size:9px; padding:2px 5.5px; gap:3px; border-radius:7px; }" +
        "body.world-force-rotated .mc2-pill.is-th, body.world-mobile-landscape .mc2-pill.is-th { font-size:9.5px; padding:2px 6.5px; }" +
        "body.world-force-rotated .mc2-perf-pill, body.world-mobile-landscape .mc2-perf-pill { font-size:8px; padding:1px 5px; gap:4px; }" +
        "body.world-force-rotated .mc2-admin-btn, body.world-mobile-landscape .mc2-admin-btn { font-size:8.8px; padding:2px 6px; }" +
        "body.world-force-rotated .mc2-close-btn, body.world-mobile-landscape .mc2-close-btn { width:24px; height:24px; font-size:12px; }" +
        "body.world-force-rotated .mc2-attack-fab, body.world-mobile-landscape .mc2-attack-fab { width:56px; height:52px; font-size:9px; border-radius:12px; }" +
        "body.world-force-rotated .mc2-tool-fab, body.world-mobile-landscape .mc2-tool-fab { width:48px; height:48px; font-size:8.5px; border-radius:11px; }" +
        "body.world-force-rotated .mc2-cards-grid, body.world-mobile-landscape .mc2-cards-grid { grid-template-columns:repeat(auto-fill, minmax(126px, 1fr)); gap:6px; }" +
        "body.world-force-rotated .mc2-action-bar, body.world-mobile-landscape .mc2-action-bar { max-width:calc(100% - 170px); bottom:6px; padding:4px 8px; }" +

        /* LOG AKTIVITAS 2 KOLOM (MENYERANG & BERTAHAN) */
        ".mc2-log-cols { display:grid; grid-template-columns:1fr 1fr; gap:9px; align-items:start; }" +
        ".mc2-log-col { background:#ffffff; border:1.5px solid #e2c799; border-radius:12px; padding:8px; display:flex; flex-direction:column; gap:7px; min-width:0; }" +
        ".mc2-log-col-head { font-size:11.5px; font-weight:900; padding:5px 9px; border-radius:8px; display:flex; justify-content:space-between; align-items:center; }" +
        ".mc2-log-col-head.is-atk { background:#fff7ed; color:#9a3412; border:1.5px solid #fdba74; }" +
        ".mc2-log-col-head.is-def { background:#eff6ff; color:#1e40af; border:1.5px solid #93c5fd; }" +
        ".mc2-log-item { background:#fffbeb; border:1.5px solid #fde68a; border-radius:10px; padding:7px 8px; display:flex; flex-direction:column; gap:4px; }" +
        ".mc2-log-item.is-win { border-color:#86efac; background:#f0fdf4; }" +
        ".mc2-log-item.is-lose { border-color:#fca5a5; background:#fef2f2; }" +
        ".mc2-log-top { display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; }" +
        ".mc2-log-who { font-size:11.5px; font-weight:900; color:#0f172a; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:65%; }" +
        ".mc2-log-time { font-size:9.2px; font-weight:700; color:#64748b; white-space:nowrap; }" +
        ".mc2-log-stats { display:flex; gap:6px; flex-wrap:wrap; align-items:center; font-size:10px; font-weight:800; }" +
        ".mc2-log-empty { text-align:center; padding:18px 8px; font-size:10.8px; color:#64748b; font-weight:700; }";
    document.head.appendChild(st);
};
// =========================================================================
// 6. HELPER INTI, KAPASITAS, ANTI-RESET CLOUD-FIRST, & LAB RISET ENGINE
// =========================================================================
window.apakahAdminCastle = function() {
    let rawU = String(sessionStorage.getItem("username") || "").trim().toLowerCase();
    return (typeof window.isAdminSession === "function" && window.isAdminSession()) ||
           sessionStorage.getItem("statusLogin") === "admin" ||
           rawU === "mahardika";
};

window.ambilTemaCastleAktif = function(themeId) {
    return window.MY_CASTLE_THEMES.find(function(t) { return t.id === themeId; }) || window.MY_CASTLE_THEMES[0];
};

window.dapatkanLencanaTrofiCastle = function(trophies) {
    let tr = Math.max(0, Number(trophies) || 0);
    let chosen = window.MY_CASTLE_LEAGUES[0];
    for (let i = 0; i < window.MY_CASTLE_LEAGUES.length; i++) {
        if (tr >= window.MY_CASTLE_LEAGUES[i].minTrophy) chosen = window.MY_CASTLE_LEAGUES[i];
    }
    return chosen;
};

window.ambilUkuranBangunanCastle = function(type) {
    let cfg = window.MY_CASTLE_BUILDINGS[type];
    return { w: (cfg && cfg.w) ? cfg.w : 1, h: (cfg && cfg.h) ? cfg.h : 1 };
};

window.hitungMaxBangunanCastle = function(type, thLv) {
    let t = Math.max(1, Math.min(10, Number(thLv) || 1));
    let arr = window.MY_CASTLE_MAX_BY_TH[type] || [1];
    return arr[Math.min(arr.length - 1, t - 1)];
};

window.cariInfoTHBerikutnyaBangunan = function(type, thLv) {
    let t = Math.max(1, Math.min(10, Number(thLv) || 1));
    let arr = window.MY_CASTLE_MAX_BY_TH[type] || [1];
    let curMax = arr[Math.min(arr.length - 1, t - 1)];
    for (let nextTh = t + 1; nextTh <= 10; nextTh++) {
        if (arr[nextTh - 1] > curMax) return { nextTh: nextTh, nextMax: arr[nextTh - 1] };
    }
    return null;
};

window.apakahAreaGridKosongCastle = function(buildings, gx, gy, w, h, ignoreUid) {
    let g = window.MY_CASTLE_GRID;
    if (gx < 0 || gy < 0 || gx + w > g.cols || gy + h > g.rows) return false;
    for (let i = 0; i < buildings.length; i++) {
        let b = buildings[i];
        if (!b || b.uid === ignoreUid) continue;
        let sz = window.ambilUkuranBangunanCastle(b.type);
        if (gx < (b.gx + sz.w) && (gx + w) > b.gx && gy < (b.gy + sz.h) && (gy + h) > b.gy) return false;
    }
    return true;
};

window.cariSlotKosongGrid50x40 = function(buildings, w, h, preferX, preferY) {
    let g = window.MY_CASTLE_GRID;
    let cx = typeof preferX === "number" ? preferX : Math.floor((g.cols - w) / 2);
    let cy = typeof preferY === "number" ? preferY : Math.floor((g.rows - h) / 2);
    let best = null, bestDist = 99999;
    for (let gy = 0; gy <= g.rows - h; gy++) {
        for (let gx = 0; gx <= g.cols - w; gx++) {
            if (window.apakahAreaGridKosongCastle(buildings, gx, gy, w, h, "")) {
                let d = Math.hypot(gx - cx, gy - cy);
                if (d < bestDist) { bestDist = d; best = { gx: gx, gy: gy }; }
            }
        }
    }
    return best;
};

window.cariBarisPagarTerhubung = function(buildings, wallUid) {
    let src = (buildings || []).find(function(b) { return b && b.uid === wallUid && b.type === "cell_wall"; });
    if (!src) return [];
    let map = {};
    buildings.forEach(function(b) { if (b && b.type === "cell_wall") map[b.gx + "," + b.gy] = b; });

    let collect = function(dx, dy) {
        let arr = [src];
        for (let s = 1; s < 50; s++) { let n = map[(src.gx + dx * s) + "," + (src.gy + dy * s)]; if (!n) break; arr.push(n); }
        for (let s = 1; s < 50; s++) { let p = map[(src.gx - dx * s) + "," + (src.gy - dy * s)]; if (!p) break; arr.unshift(p); }
        return arr;
    };
    let h = collect(1, 0), v = collect(0, 1);
    return (h.length >= v.length ? h : v).map(function(b) { return b.uid; });
};

window.hitungKapasitasFotonCastle = function(cd) {
    if (!cd) return 25000;
    let bList = Array.isArray(cd.buildings) ? cd.buildings : (cd.buildings ? Object.values(cd.buildings).filter(Boolean) : []);
    let th = bList.find(function(b) { return b && b.type === "town_hall"; });
    let thLv = th ? (Number(th.level) || 1) : (Number(cd.thLevel) || 1);
    let baseThCap = [0, 5000, 15000, 35000, 80000, 180000, 350000, 600000, 1000000, 1500000, 2000000][Math.min(10, thLv)] || 5000;
    let stCfg = window.MY_CASTLE_BUILDINGS.photon_storage;
    let totalStorages = bList.filter(function(b) { return b && b.type === "photon_storage"; }).reduce(function(sum, b) {
        let lv = Math.max(1, Math.min(10, Number(b.level) || 1));
        return sum + ((stCfg && stCfg.capByLv && stCfg.capByLv[lv]) ? stCfg.capByLv[lv] : 10000);
    }, 0);
    return baseThCap + totalStorages;
};

window.hitungKapasitasKampCastle = function(cd) {
    let bList = (cd && Array.isArray(cd.buildings)) ? cd.buildings : [];
    let camps = bList.filter(function(b) { return b && b.type === "army_camp"; });
    if (camps.length === 0) return 15;
    let cfg = window.MY_CASTLE_BUILDINGS.army_camp;
    return camps.reduce(function(sum, c) {
        return sum + cfg.campCapBase + ((Number(c.level) || 1) - 1) * cfg.campCapStep;
    }, 0);
};

window.hitungSlotTerpakaiCastle = function(cd) {
    let used = 0;
    window.MY_CASTLE_ARMY.forEach(function(u) {
        used += (Number((cd && cd.army ? cd.army : {})[u.id]) || 0) * u.space;
    });
    return used;
};

window.ambilLevelLabRisetCastle = function(cd) {
    if (!cd || !Array.isArray(cd.buildings)) return 0;
    let lab = cd.buildings.find(function(b) { return b && b.type === "bio_lab"; });
    return lab ? (Number(lab.level) || 1) : 0;
};

window.formatTimerCastle = function(ms) {
    let dtk = Math.max(0, Math.ceil(ms / 1000));
    if (dtk <= 0) return "Instan";
    let h = Math.floor(dtk / 86400);
    let j = Math.floor((dtk % 86400) / 3600);
    let m = Math.floor((dtk % 3600) / 60);
    let s = dtk % 60;
    let pad = function(n) { return String(n).padStart(2, "0"); };
    if (h > 0) return h + "h " + j + "j";
    if (j > 0) return j + "j " + pad(m) + "m";
    return pad(m) + ":" + pad(s);
};

window.hitungBiayaATPBypassBangunan = function(b) {
    if (!b || !b.upgrading) return 1;
    let cfg = window.MY_CASTLE_BUILDINGS[b.type];
    let totalMs = Math.max(1000, (Number(b.upgrading.endAt) || 0) - (Number(b.upgrading.startAt) || 0));
    let remMs = Math.max(0, (Number(b.upgrading.endAt) || 0) - Date.now());
    let baseAtp = (cfg && cfg.upAtp && cfg.upAtp[b.level]) ? cfg.upAtp[b.level] : 50;
    return Math.max(1, Math.ceil(baseAtp * (remMs / totalMs)));
};

window.hitungBiayaATPBypassRiset = function(resObj) {
    if (!resObj) return 1;
    let totalMs = Math.max(1000, (Number(resObj.endAt) || 0) - (Number(resObj.startAt) || 0));
    let remMs = Math.max(0, (Number(resObj.endAt) || 0) - Date.now());
    let baseAtp = Number(resObj.baseAtp) || 40;
    return Math.max(1, Math.ceil(baseAtp * (remMs / totalMs)));
};

// --- NORMALISASI & ANTI-RESET CLOUD-FIRST ---
window.normalisasiObjekCastleAman = function(rawCd) {
    if (!rawCd || typeof rawCd !== "object") return null;
    let copy = JSON.parse(JSON.stringify(rawCd));
    if (copy.buildings && !Array.isArray(copy.buildings)) copy.buildings = Object.values(copy.buildings).filter(Boolean);
    if (!Array.isArray(copy.buildings)) copy.buildings = [];
    if (!copy.army || typeof copy.army !== "object") copy.army = {};
    if (!copy.troopLevels || typeof copy.troopLevels !== "object") copy.troopLevels = {};
    if (!Array.isArray(copy.ownedThemes)) copy.ownedThemes = copy.ownedThemes ? Object.values(copy.ownedThemes) : ["default"];
    if (!Array.isArray(copy.clearedTargets)) copy.clearedTargets = copy.clearedTargets ? Object.values(copy.clearedTargets) : [];
    if (!Array.isArray(copy.attackLogs)) copy.attackLogs = copy.attackLogs ? Object.values(copy.attackLogs).filter(Boolean) : [];
    if (!Array.isArray(copy.defenseLogs)) copy.defenseLogs = copy.defenseLogs ? Object.values(copy.defenseLogs).filter(Boolean) : [];
    return copy;
};

window.skorProgresCastle = function(cd) {
    if (!cd || typeof cd !== "object") return -1;
    let bArr = Array.isArray(cd.buildings) ? cd.buildings : (cd.buildings ? Object.values(cd.buildings).filter(Boolean) : []);
    if (bArr.length === 0) return 0;
    let th = bArr.find(function(b) { return b && b.type === "town_hall"; });
    let thLv = th ? (Number(th.level) || 1) : (Number(cd.thLevel) || 1);
    let totalLv = bArr.reduce(function(s, b) { return s + (Number(b && b.level) || 1); }, 0);
    let troopLvSum = Object.values(cd.troopLevels || {}).reduce(function(s, v) { return s + Math.max(0, (Number(v) || 1) - 1); }, 0);
    return (thLv * 100000) + (totalLv * 100) + (troopLvSum * 150) + (bArr.length * 10) + (cd.activated ? 5 : 0);
};

window.pilihDataCastleTerbaik = function(c1, c2, c3) {
    let list = [c1, c2, c3].map(window.normalisasiObjekCastleAman).filter(function(x) { return x && x.buildings && x.buildings.length > 0; });
    if (list.length === 0) return null;
    list.sort(function(a, b) {
        let sa = window.skorProgresCastle(a), sb = window.skorProgresCastle(b);
        if (Math.abs(sb - sa) >= 100) return sb - sa;
        return (Number(b.savedAt) || 0) - (Number(a.savedAt) || 0);
    });
    return list[0];
};

window.ambilKeyBackupCastle = function(cleanKey) {
    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
    return "mc_castle_bak_" + guru + "_" + cleanKey;
};

window.pastikanStrukturCastleData = function(wd) {
    if (!wd) return null;
    let isAdm = window.apakahAdminCastle();

    if (!wd.castleData || typeof wd.castleData !== "object") {
        let initWalls = window.rakitBaseKompartemenAI([], [[20,15,29,24]], 1).slice(0, 16).map(function(w, idx) {
            return { uid: "w_" + idx, type: "cell_wall", gx: w.gx, gy: w.gy, level: 1 };
        });
        wd.castleData = {
            gridVersion: 5040,
            activated: false,
            thLevel: 1,
            barracksLevel: 1,
            builderCount: 2,
            activeTheme: "default",
            ownedThemes: ["default"],
            clearedTargets: [],
            troopLevels: {},
            activeResearch: null,
            shieldUntil: 0,
            photon: isAdm ? 22000000 : 3500,
            atp: isAdm ? window.MY_CASTLE_ADMIN_ATP : 10,
            trophies: 0,
            wins: 0,
            losses: 0,
            attackLogs: [],
            defenseLogs: [],
            army: { fungi_brawler: 5, cactus_archer: 5 },
            buildings: [
                { uid: "th",  type: "town_hall",      gx: 23, gy: 18, level: 1 },
                { uid: "bk",  type: "barracks",       gx: 15, gy: 18, level: 1 },
                { uid: "ac1", type: "army_camp",      gx: 31, gy: 18, level: 1 },
                { uid: "ps1", type: "photon_storage", gx: 23, gy: 24, level: 1 },
                { uid: "d1",  type: "root_cannon",    gx: 21, gy: 16, level: 1 },
                { uid: "d2",  type: "cactus_tower",   gx: 26, gy: 22, level: 1 }
            ].concat(initWalls)
        };
    } else {
        let cd = wd.castleData;
        if (!Array.isArray(cd.buildings)) cd.buildings = cd.buildings ? Object.values(cd.buildings).filter(Boolean) : [];
        if (cd.buildings.length === 0) {
            cd.buildings.push({ uid: "th", type: "town_hall", gx: 23, gy: 18, level: cd.thLevel || 1 });
            cd.buildings.push({ uid: "bk", type: "barracks",  gx: 15, gy: 18, level: cd.barracksLevel || 1 });
        }
        if (!cd.army || typeof cd.army !== "object") cd.army = {};
        if (!cd.troopLevels || typeof cd.troopLevels !== "object") cd.troopLevels = {};
        if (typeof cd.builderCount !== "number" || cd.builderCount < 2) cd.builderCount = 2;
        if (!cd.activeTheme) cd.activeTheme = "default";
        if (!Array.isArray(cd.ownedThemes)) cd.ownedThemes = cd.ownedThemes ? Object.values(cd.ownedThemes) : ["default"];
        if (cd.ownedThemes.indexOf("default") === -1) cd.ownedThemes.push("default");
        if (!Array.isArray(cd.clearedTargets)) cd.clearedTargets = cd.clearedTargets ? Object.values(cd.clearedTargets) : [];
        if (!Array.isArray(cd.attackLogs)) cd.attackLogs = cd.attackLogs ? Object.values(cd.attackLogs).filter(Boolean) : [];
        if (!Array.isArray(cd.defenseLogs)) cd.defenseLogs = cd.defenseLogs ? Object.values(cd.defenseLogs).filter(Boolean) : [];
        if (typeof cd.shieldUntil !== "number") cd.shieldUntil = 0;

        if (isAdm) {
            cd.atp = window.MY_CASTLE_ADMIN_ATP;
            if (typeof cd.photon !== "number" || cd.photon < 20000000) cd.photon = 22000000;
        } else {
            if (typeof cd.atp !== "number" || isNaN(cd.atp)) cd.atp = 10;
            if (typeof cd.photon !== "number" || isNaN(cd.photon)) cd.photon = 3500;
        }

        if (!cd.buildings.some(function(b) { return b.type === "army_camp"; })) {
            let slotAc = window.cariSlotKosongGrid50x40(cd.buildings, 4, 4, 31, 18);
            if (slotAc) cd.buildings.push({ uid: "ac1", type: "army_camp", gx: slotAc.gx, gy: slotAc.gy, level: 1 });
        }
        if (!cd.buildings.some(function(b) { return b.type === "photon_storage"; })) {
            let slotPs = window.cariSlotKosongGrid50x40(cd.buildings, 3, 3, 23, 24);
            if (slotPs) cd.buildings.push({ uid: "ps1", type: "photon_storage", gx: slotPs.gx, gy: slotPs.gy, level: 1 });
        }

        if (cd.gridVersion !== 5040) {
            let placed = [];
            cd.buildings.forEach(function(b) {
                let sz = window.ambilUkuranBangunanCastle(b.type);
                let prefX = Math.min(49 - sz.w, Math.max(1, (Number(b.gx) || 13) + 10));
                let prefY = Math.min(39 - sz.h, Math.max(1, (Number(b.gy) || 8) + 10));
                let slot = window.cariSlotKosongGrid50x40(placed, sz.w, sz.h, prefX, prefY);
                if (slot) { b.gx = slot.gx; b.gy = slot.gy; placed.push(b); }
            });
            cd.buildings = placed;
            cd.gridVersion = 5040;
        }
    }
    return wd.castleData;
};

window.simpanCastleDataAman = function(lb) {
    if (!lb || !lb.myWorldData || !lb.myWorldData.castleData) return;
    let rawU = String(sessionStorage.getItem("username") || "").trim();
    let cleanKey = (typeof window.normalisasiKeySiswaPet === "function") ? window.normalisasiKeySiswaPet(rawU) : rawU.toLowerCase();
    if (!cleanKey) return;

    let cd = lb.myWorldData.castleData;
    cd.savedAt = Date.now();
    cd.activated = true;

    let prevGood = window._mcCastleGoodCache[cleanKey];
    if (prevGood && window.skorProgresCastle(cd) + 500 < window.skorProgresCastle(prevGood)) return;
    window._mcCastleGoodCache[cleanKey] = JSON.parse(JSON.stringify(cd));

    try { localStorage.setItem(window.ambilKeyBackupCastle(cleanKey), JSON.stringify(cd)); } catch (e) {}
    if (window.apakahAdminCastle()) return;

    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
    if (typeof window.tulisDataRestFirebase === "function") {
        window.tulisDataRestFirebase("data_guru/" + guru + "/leaderboard_siswa/" + cleanKey + "/myWorldData/castleData", cd, "PUT");
    }
    if (typeof window.simpanDataWorldKeServer === "function") window.simpanDataWorldKeServer(lb);
};

window.prosesSelesaiUpgradeCastle = function(lb) {
    if (!lb || !lb.myWorldData || !lb.myWorldData.castleData) return false;
    let cd = lb.myWorldData.castleData;
    let now = Date.now();
    let changed = false;

    (cd.buildings || []).forEach(function(b) {
        if (b && b.upgrading && now >= Number(b.upgrading.endAt)) {
            b.level = Number(b.upgrading.targetLv) || (b.level + 1);
            delete b.upgrading;
            if (b.type === "town_hall") cd.thLevel = b.level;
            if (b.type === "barracks") cd.barracksLevel = b.level;
            if (b.type === "photon_collector") b.lastCollectAt = now;
            changed = true;
        }
    });

    // Cek selesainya riset pasukan di Lab Bio-Riset
    if (cd.activeResearch && now >= Number(cd.activeResearch.endAt)) {
        let uId = cd.activeResearch.unitId;
        let tLv = Number(cd.activeResearch.targetLv) || 2;
        if (!cd.troopLevels) cd.troopLevels = {};
        cd.troopLevels[uId] = Math.min(10, Math.max(Number(cd.troopLevels[uId]) || 1, tLv));
        cd.activeResearch = null;
        changed = true;
    }

    if (changed) {
        window.simpanCastleDataAman(lb);
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    }
    return changed;
};

window.hitungFotonSiapKolektor = function(b) {
    if (!b || b.type !== "photon_collector" || b.upgrading) return { ready: 0, cap: 100, rate: 1, full: false };
    let cfg = window.MY_CASTLE_BUILDINGS.photon_collector;
    let lv = Math.max(1, Math.min(10, Number(b.level) || 1));
    let rate = (cfg && cfg.prodByLv && cfg.prodByLv[lv]) ? cfg.prodByLv[lv] : 1;
    let cap = (cfg && cfg.capByLv && cfg.capByLv[lv]) ? cfg.capByLv[lv] : 100;
    if (!b.lastCollectAt || isNaN(Number(b.lastCollectAt))) {
        b.lastCollectAt = Date.now();
        return { ready: 0, cap: cap, rate: rate, full: false };
    }
    let elapsedMin = Math.max(0, (Date.now() - Number(b.lastCollectAt)) / 60000);
    let produced = Math.floor(elapsedMin * rate);
    let ready = Math.min(cap, produced);
    return { ready: ready, cap: cap, rate: rate, full: ready >= cap };
};

window.klaimFotonKolektor = function(uid, silentMode) {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return 0;
    let cd = lb.myWorldData.castleData;
    let b = (cd.buildings || []).find(function(x) { return x && x.uid === uid && x.type === "photon_collector"; });
    if (!b || b.upgrading) return 0;

    let info = window.hitungFotonSiapKolektor(b);
    if (info.ready <= 0) {
        if (!silentMode) window.tampilkanToastCastle("☀️ Belum ada Foton yang siap diklaim.");
        return 0;
    }

    let maxCap = window.hitungKapasitasFotonCastle(cd);
    let curF = Math.max(0, Math.round(Number(cd.photon) || 0));
    let freeSpace = window.apakahAdminCastle() ? info.ready : Math.max(0, maxCap - curF);

    if (freeSpace <= 0) {
        if (!silentMode) window.tampilkanToastCastle("⚠️ Penampung Foton penuh! Upgrade Penampung Foton dulu.");
        return 0;
    }

    let taken = Math.min(info.ready, freeSpace);
    let sisaDiMesin = info.ready - taken;
    if (!window.apakahAdminCastle()) cd.photon = curF + taken;

    // Jika hanya sebagian yang muat, pertahankan sisa foton di mesin; jika semua terambil, reset ke sekarang
    b.lastCollectAt = sisaDiMesin > 0
        ? (Date.now() - Math.floor((sisaDiMesin / Math.max(1, info.rate)) * 60000))
        : Date.now();

    if (!silentMode) {
        window.simpanCastleDataAman(lb);
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("coin");
        window.renderMyCastleUI(true);
        window.tampilkanToastCastle("☀️ +" + taken.toLocaleString("id-ID") + " Foton berhasil diklaim!" + (sisaDiMesin > 0 ? (" (Sisa " + sisaDiMesin + " di mesin — gudang penuh)") : ""));
    }
    return taken;
};

window.klaimSemuaFotonKolektor = function() {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let cd = lb.myWorldData.castleData;
    let totalTaken = 0;
    (cd.buildings || []).forEach(function(b) {
        if (b && b.type === "photon_collector" && !b.upgrading) {
            totalTaken += window.klaimFotonKolektor(b.uid, true);
        }
    });
    if (totalTaken > 0) {
        window.simpanCastleDataAman(lb);
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("coin");
        window.renderMyCastleUI(true);
        window.tampilkanToastCastle("☀️ Total +" + totalTaken.toLocaleString("id-ID") + " Foton diklaim dari semua mesin!");
    } else {
        window.tampilkanToastCastle("⚠️ Belum ada Foton siap klaim atau Penampung Foton sudah penuh.");
    }
};
// Pengaman Global agar Pet / Garden / Farm tidak pernah mereset castleData
(function pasangPengamanGlobalSimpanLBCastle() {
    if (typeof window.simpanLeaderboardSiswaKeDB === "function" && !window.simpanLeaderboardSiswaKeDB._castleV10Safe) {
        let origSave = window.simpanLeaderboardSiswaKeDB;
        window.simpanLeaderboardSiswaKeDB = function(userKey, lbObj) {
            try {
                let ck = (typeof window.normalisasiKeySiswaPet === "function") ? window.normalisasiKeySiswaPet(userKey) : String(userKey || "").trim().toLowerCase();
                let good = window._mcCastleGoodCache[ck];
                if (!good && ck) {
                    let rawB = localStorage.getItem(window.ambilKeyBackupCastle(ck));
                    if (rawB) good = window.normalisasiObjekCastleAman(JSON.parse(rawB));
                }
                if (good && lbObj && typeof lbObj === "object") {
                    if (!lbObj.myWorldData) lbObj.myWorldData = {};
                    let curS = window.skorProgresCastle(lbObj.myWorldData.castleData);
                    let goodS = window.skorProgresCastle(good);
                    if (curS < goodS) lbObj.myWorldData.castleData = JSON.parse(JSON.stringify(good));
                    else if (lbObj.myWorldData.castleData) window._mcCastleGoodCache[ck] = JSON.parse(JSON.stringify(lbObj.myWorldData.castleData));
                }
            } catch (e) {}
            return origSave.apply(this, arguments);
        };
        window.simpanLeaderboardSiswaKeDB._castleV10Safe = true;
    }
})();

// =========================================================================
// 7. RENDERER SVG ULTRA 2.5D — SEMUA 36 BANGUNAN (EVOLUSI UNIK LV.1-LV.10)
// =========================================================================
window.bangunSVGBangunanCastle = function(type, level, sizePx, conn) {
    let sz = sizePx || 64;
    let lv = Math.max(1, Math.min(10, Number(level) || 1));
    let tier = Math.ceil(lv / 2);
    let uid = type + "_l" + lv;

    // A. TEMBOK SELULOSA: 10 DESAIN UNIK (LV.1 - LV.10)
    if (type === "cell_wall") {
        let wp = [
            null,
            { main: "#a16207", top: "#84cc16", dark: "#451a03", gem: "",        st: "wood" },
            { main: "#78350f", top: "#d97706", dark: "#291506", gem: "#cbd5e1", st: "rivet" },
            { main: "#64748b", top: "#cbd5e1", dark: "#1e293b", gem: "",        st: "stone" },
            { main: "#334155", top: "#94a3b8", dark: "#0f172a", gem: "#38bdf8", st: "rivet" },
            { main: "#b45309", top: "#facc15", dark: "#451a03", gem: "#fef08a", st: "gold" },
            { main: "#be123c", top: "#fda4af", dark: "#4c0519", gem: "#fde047", st: "crystal" },
            { main: "#6b21a8", top: "#d8b4fe", dark: "#2e1065", gem: "#38bdf8", st: "crystal" },
            { main: "#1e1b4b", top: "#38bdf8", dark: "#020617", gem: "#67e8f9", st: "rune" },
            { main: "#450a0a", top: "#f97316", dark: "#09090b", gem: "#fde047", st: "lava" },
            { main: "#0f172a", top: "#facc15", dark: "#020617", gem: "#22d3ee", st: "aegis" }
        ][lv];
        let c = conn || {};
        let bdr = lv >= 10 ? "#facc15" : (lv === 9 ? "#f97316" : wp.dark);
        let br = "";
        if (c.w) br += '<rect x="0" y="30" width="38" height="44" fill="' + wp.main + '" stroke="' + bdr + '" stroke-width="2.5"/>';
        if (c.e) br += '<rect x="62" y="30" width="38" height="44" fill="' + wp.main + '" stroke="' + bdr + '" stroke-width="2.5"/>';
        if (c.n) br += '<rect x="28" y="0" width="44" height="42" fill="' + wp.main + '" stroke="' + bdr + '" stroke-width="2.5"/>';
        if (c.s) br += '<rect x="28" y="58" width="44" height="42" fill="' + wp.main + '" stroke="' + bdr + '" stroke-width="2.5"/>';

        let orn = "";
        if (wp.st === "wood" || wp.st === "stone") orn = '<line x1="18" y1="60" x2="82" y2="60" stroke="' + wp.dark + '" stroke-width="2.4"/><line x1="50" y1="45" x2="50" y2="82" stroke="' + wp.dark + '" stroke-width="2.2"/>';
        else if (wp.st === "rivet") orn = '<line x1="18" y1="58" x2="82" y2="58" stroke="' + wp.dark + '" stroke-width="2.4"/><circle cx="28" cy="70" r="3.5" fill="' + wp.gem + '"/><circle cx="72" cy="70" r="3.5" fill="' + wp.gem + '"/><circle cx="50" cy="70" r="3.5" fill="' + wp.gem + '"/>';
        else if (wp.st === "gold") orn = '<rect x="30" y="50" width="40" height="24" rx="4" fill="#facc15" opacity="0.25" stroke="#fde047" stroke-width="1.8"/><polygon points="50,52 57,62 50,72 43,62" fill="' + wp.gem + '"/>';
        else if (wp.st === "crystal") orn = '<polygon points="50,42 63,58 50,75 37,58" fill="' + wp.top + '" stroke="#ffffff" stroke-width="1.6"/><circle cx="50" cy="58" r="4" fill="' + wp.gem + '"/>';
        else if (wp.st === "rune") orn = '<path d="M34,54 L50,46 L66,54 L50,76 Z" fill="none" stroke="#38bdf8" stroke-width="2.6"/><circle cx="50" cy="60" r="5.5" fill="' + wp.gem + '"/>';
        else if (wp.st === "lava") orn = '<path d="M24,68 Q38,50 50,64 Q62,48 76,68" fill="none" stroke="#fb923c" stroke-width="4" stroke-linecap="round"/><path d="M26,68 Q38,52 50,64 Q62,50 74,68" fill="none" stroke="#fef08a" stroke-width="1.8" stroke-linecap="round"/>';
        else orn = '<circle cx="50" cy="58" r="14" fill="rgba(34,211,238,0.28)"/><polygon points="50,42 62,58 50,74 38,58" fill="#22d3ee" stroke="#fde047" stroke-width="2"/><polygon points="24,18 32,10 40,18 M60,18 68,10 76,18" fill="#facc15"/>';

        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="' + sz + '" height="' + sz + '">' +
            br + '<rect x="16" y="18" width="68" height="66" rx="10" fill="' + wp.main + '" stroke="' + bdr + '" stroke-width="3.2"/>' +
            '<rect x="22" y="23" width="56" height="20" rx="5" fill="' + wp.top + '" stroke="' + wp.dark + '" stroke-width="1.8"/>' + orn + '</svg>';
    }

    let P = [
        null,
        { roof1: "#f97316", roof2: "#c2410c", wall1: "#fffbeb", wall2: "#e7d5b8", trim: "#92400e", dark: "#451a03", metal1: "#d97706", metal2: "#78350f", gem: "#fde047", aura: "" },
        { roof1: "#3b82f6", roof2: "#1d4ed8", wall1: "#f8fafc", wall2: "#cbd5e1", trim: "#64748b", dark: "#1e293b", metal1: "#94a3b8", metal2: "#475569", gem: "#38bdf8", aura: "" },
        { roof1: "#ef4444", roof2: "#991b1b", wall1: "#fff7ed", wall2: "#e2e8f0", trim: "#f59e0b", dark: "#450a0a", metal1: "#facc15", metal2: "#b45309", gem: "#fef08a", aura: "rgba(250,204,21,0.18)" },
        { roof1: "#9333ea", roof2: "#4c1d95", wall1: "#e2e8f0", wall2: "#94a3b8", trim: "#38bdf8", dark: "#1e1b4b", metal1: "#c084fc", metal2: "#581c87", gem: "#67e8f9", aura: "rgba(168,85,247,0.24)" },
        { roof1: "#312e81", roof2: "#0f172a", wall1: "#334155", wall2: "#0f172a", trim: "#facc15", dark: "#020617", metal1: "#fde047", metal2: "#ca8a04", gem: "#22d3ee", aura: "rgba(250,204,21,0.34)" }
    ][tier];

    let defs =
        '<defs>' +
            '<linearGradient id="rf_' + uid + '" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="' + P.roof1 + '"/><stop offset="100%" stop-color="' + P.roof2 + '"/></linearGradient>' +
            '<linearGradient id="wl_' + uid + '" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="' + P.wall1 + '"/><stop offset="100%" stop-color="' + P.wall2 + '"/></linearGradient>' +
            '<linearGradient id="mt_' + uid + '" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="' + P.metal1 + '"/><stop offset="100%" stop-color="' + P.metal2 + '"/></linearGradient>' +
            '<radialGradient id="gl_' + uid + '" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="' + P.gem + '" stop-opacity="0.9"/><stop offset="100%" stop-color="' + P.gem + '" stop-opacity="0"/></radialGradient>' +
        '</defs>';

    let ped = '<ellipse cx="50" cy="88" rx="39" ry="8.5" fill="rgba(15,23,42,0.33)"/>';
    let aura = P.aura ? '<circle cx="50" cy="52" r="45" fill="' + P.aura + '"/>' : '';
    let inner = "";

    // B. 35 BANGUNAN VEKTOR 2.5D ASLI
    if (type === "town_hall") {
        let gAura = tier >= 5 ? '<circle cx="50" cy="48" r="48" fill="url(#gl_' + uid + ')" opacity="0.55"/>' : (tier >= 4 ? '<circle cx="50" cy="48" r="46" fill="url(#gl_' + uid + ')" opacity="0.38"/>' : aura);
        let plinth = '<ellipse cx="50" cy="91" rx="46" ry="8.5" fill="rgba(15,23,42,0.38)"/><path d="M9,83 L91,83 L95,90 L5,90 Z" fill="' + P.dark + '"/><rect x="10" y="77" width="80" height="8" rx="2.5" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="2"/><rect x="37" y="81" width="26" height="4" rx="1" fill="#e2e8f0" stroke="' + P.dark + '" stroke-width="1.2"/><rect x="34" y="85" width="32" height="4.5" rx="1" fill="#cbd5e1" stroke="' + P.dark + '" stroke-width="1.2"/>';
        let sides = tier === 1
            ? '<rect x="69" y="16" width="10" height="24" rx="2" fill="#92400e" stroke="#451a03" stroke-width="2"/><circle cx="74" cy="11" r="4" fill="#ffffff" opacity="0.65"/>'
            : (function() {
                let twY = tier >= 4 ? 22 : (tier >= 3 ? 25 : 30), twH = 79 - twY, tip = twY - (tier >= 4 ? 15 : 12);
                let bnr = tier >= 3 ? '<path d="M12,' + (twY + 14) + ' L12,' + (twY + 34) + ' L16,' + (twY + 30) + ' L20,' + (twY + 34) + ' L20,' + (twY + 14) + ' Z" fill="' + P.roof1 + '" stroke="' + P.gem + '" stroke-width="1.2"/><path d="M80,' + (twY + 14) + ' L80,' + (twY + 34) + ' L84,' + (twY + 30) + ' L88,' + (twY + 34) + ' L88,' + (twY + 14) + ' Z" fill="' + P.roof1 + '" stroke="' + P.gem + '" stroke-width="1.2"/>' : '';
                return '<rect x="7" y="' + twY + '" width="18" height="' + twH + '" rx="2.5" fill="url(#wl_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.4"/><rect x="75" y="' + twY + '" width="18" height="' + twH + '" rx="2.5" fill="url(#wl_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.4"/><polygon points="4,' + (twY + 1) + ' 16,' + tip + ' 28,' + (twY + 1) + '" fill="url(#rf_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.2" stroke-linejoin="round"/><polygon points="72,' + (twY + 1) + ' 84,' + tip + ' 96,' + (twY + 1) + '" fill="url(#rf_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.2" stroke-linejoin="round"/>' + bnr;
            })();
        let keep = '<rect x="20" y="42" width="60" height="38" rx="3" fill="url(#wl_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.8"/><rect x="22" y="42" width="7" height="38" fill="url(#mt_' + uid + ')" opacity="0.65"/><rect x="71" y="42" width="7" height="38" fill="url(#mt_' + uid + ')" opacity="0.65"/><path d="M29,63 L29,55 A3.5,3.5 0 0,1 36,55 L36,63 Z" fill="' + P.gem + '" stroke="' + P.dark + '" stroke-width="1.5"/><path d="M64,63 L64,55 A3.5,3.5 0 0,1 71,55 L71,63 Z" fill="' + P.gem + '" stroke="' + P.dark + '" stroke-width="1.5"/><path d="M39,80 L39,58 A11,11 0 0,1 61,58 L61,80 Z" fill="' + (tier >= 5 ? '#020617' : '#5c2606') + '" stroke="' + P.trim + '" stroke-width="2.8"/><circle cx="35" cy="70" r="2.8" fill="#fb923c"/><circle cx="65" cy="70" r="2.8" fill="#fb923c"/>';
        let roof = '<polygon points="12,46 50,20 88,46" fill="url(#rf_' + uid + ')" stroke="' + (tier >= 4 ? P.trim : P.dark) + '" stroke-width="3" stroke-linejoin="round"/><line x1="16" y1="45" x2="84" y2="45" stroke="' + P.trim + '" stroke-width="2.6"/>' + (tier >= 2 ? '<rect x="36" y="18" width="28" height="20" rx="2" fill="url(#wl_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.2"/><polygon points="30,22 50,6 70,22" fill="url(#rf_' + uid + ')" stroke="' + (tier >= 4 ? P.trim : P.dark) + '" stroke-width="2.6" stroke-linejoin="round"/><circle cx="50" cy="28" r="5.5" fill="' + P.gem + '" stroke="' + P.dark + '" stroke-width="1.8"/>' : '<circle cx="50" cy="34" r="5" fill="#fde047" stroke="#78350f" stroke-width="1.8"/>');
        inner = gAura + plinth + sides + keep + roof;
    } else if (type === "bio_lab") {
        // LAB BIO-RISET 2.5D: Kubah Kaca Observatorium + Tabung DNA Double-Helix Bercahaya
        let dnaCol = tier >= 4 ? "#67e8f9" : (tier >= 3 ? "#e879f9" : "#4ade80");
        inner = ped + aura +
            '<rect x="12" y="72" width="76" height="14" rx="5" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.6"/>' +
            '<rect x="18" y="42" width="64" height="34" rx="5" fill="url(#wl_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.8"/>' +
            '<!-- Kubah Kaca Laboratorium -->' +
            '<path d="M22,44 C22,12 78,12 78,44 Z" fill="rgba(56,189,248,0.34)" stroke="' + P.trim + '" stroke-width="3"/>' +
            '<path d="M36,42 Q50,20 64,42 M36,26 Q50,42 64,26" fill="none" stroke="' + dnaCol + '" stroke-width="3.2" stroke-linecap="round"/>' +
            '<circle cx="50" cy="34" r="4.5" fill="#ffffff"/>' +
            '<!-- Tabung Reaksi Samping + Pintu Lab -->' +
            '<rect x="8" y="46" width="12" height="28" rx="6" fill="rgba(168,85,247,0.45)" stroke="' + P.dark + '" stroke-width="2"/><rect x="10" y="58" width="8" height="14" rx="4" fill="#c084fc"/>' +
            '<rect x="80" y="46" width="12" height="28" rx="6" fill="rgba(34,211,238,0.45)" stroke="' + P.dark + '" stroke-width="2"/><rect x="82" y="56" width="8" height="16" rx="4" fill="#22d3ee"/>' +
            '<rect x="40" y="54" width="20" height="22" rx="4" fill="#0f172a" stroke="' + dnaCol + '" stroke-width="2"/>' +
            '<circle cx="50" cy="11" r="5" fill="' + dnaCol + '" stroke="' + P.dark + '" stroke-width="1.8"/>';
    } else if (type === "barracks") {
        inner = ped + aura + '<rect x="12" y="75" width="76" height="10" rx="3" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="2"/><rect x="16" y="42" width="68" height="36" rx="4" fill="url(#wl_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.8"/><polygon points="8,46 50,14 92,46" fill="url(#rf_' + uid + ')" stroke="' + (tier >= 4 ? P.trim : P.dark) + '" stroke-width="3" stroke-linejoin="round"/><path d="M35,78 L35,54 Q50,45 65,54 L65,78 Z" fill="#1e293b" stroke="' + P.trim + '" stroke-width="2.6"/><path d="M43,78 Q50,62 57,78 Z" fill="#f97316" opacity="0.8"/><line x1="34" y1="20" x2="66" y2="39" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/><line x1="66" y1="20" x2="34" y2="39" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/><path d="M42,24 L58,24 L56,36 L50,41 L44,36 Z" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="2"/>';
    } else if (type === "army_camp") {
        let rc = [null,"#a16207","#f59e0b","#94a3b8","#38bdf8","#ef4444","#facc15","#a855f7","#22d3ee","#fb923c","#fde047"][lv];
        inner = aura + '<ellipse cx="50" cy="54" rx="46" ry="38" fill="rgba(15,23,42,0.22)"/><ellipse cx="50" cy="52" rx="44" ry="35" fill="' + (tier >= 4 ? '#334155' : '#a8a29e') + '" stroke="' + rc + '" stroke-width="3.5"/><ellipse cx="50" cy="52" rx="36" ry="27" fill="' + (tier >= 4 ? '#1e293b' : '#d6d3d1') + '" stroke="' + P.dark + '" stroke-width="1.8" stroke-dasharray="9,5"/><circle cx="16" cy="28" r="5" fill="url(#rf_' + uid + ')" stroke="' + P.dark + '" stroke-width="1.8"/><circle cx="84" cy="28" r="5" fill="url(#rf_' + uid + ')" stroke="' + P.dark + '" stroke-width="1.8"/><circle cx="16" cy="76" r="5" fill="url(#rf_' + uid + ')" stroke="' + P.dark + '" stroke-width="1.8"/><circle cx="84" cy="76" r="5" fill="url(#rf_' + uid + ')" stroke="' + P.dark + '" stroke-width="1.8"/><ellipse cx="50" cy="58" rx="16" ry="9" fill="#451a03" stroke="' + rc + '" stroke-width="2"/><path d="M40,56 Q44,34 50,30 Q56,34 60,56 Q50,50 40,56 Z" fill="' + (tier >= 5 ? '#38bdf8' : '#f97316') + '"/><path d="M45,56 Q50,38 55,56 Z" fill="#fef08a"/>';
    } else if (type === "photon_storage") {
        let fillY = Math.max(28, 66 - lv * 3.6), fillH = Math.max(10, 74 - fillY);
        let liq1 = lv >= 9 ? "#67e8f9" : (lv >= 7 ? "#e879f9" : "#fef08a");
        let liq2 = lv >= 9 ? "#0284c7" : (lv >= 7 ? "#7e22ce" : "#f59e0b");
        inner = ped + aura + '<ellipse cx="50" cy="78" rx="34" ry="11" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.8"/><rect x="20" y="24" width="60" height="52" rx="22" fill="rgba(255,255,255,0.28)" stroke="' + P.trim + '" stroke-width="3.2"/><rect x="24" y="' + fillY.toFixed(1) + '" width="52" height="' + fillH.toFixed(1) + '" rx="14" fill="' + liq2 + '" opacity="0.72"/><ellipse cx="50" cy="48" rx="20" ry="14" fill="' + liq1 + '"/><circle cx="42" cy="44" r="5" fill="#ffffff" opacity="0.85"/><line x1="33" y1="24" x2="33" y2="75" stroke="' + P.dark + '" stroke-width="2.8"/><line x1="67" y1="24" x2="67" y2="75" stroke="' + P.dark + '" stroke-width="2.8"/><rect x="24" y="21" width="52" height="8" rx="4" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.2"/><polygon points="50,4 40,21 60,21" fill="' + liq1 + '" stroke="' + P.dark + '" stroke-width="2"/>';
    } else if (type === "photon_collector") {
        let lensCol = lv >= 9 ? "#22d3ee" : (lv >= 6 ? "#fde047" : "#facc15");
        inner = ped + aura +
            '<rect x="18" y="66" width="64" height="18" rx="6" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.8"/>' +
            '<rect x="30" y="72" width="40" height="6" rx="3" fill="' + lensCol + '" opacity="0.85"/>' +
            '<!-- Panel Surya & Lensa Penangkap Cahaya 2.5D -->' +
            '<polygon points="14,50 30,22 86,26 70,56" fill="#0f172a" stroke="' + P.trim + '" stroke-width="3" stroke-linejoin="round"/>' +
            '<polygon points="20,47 33,26 80,29 67,52" fill="#0369a1"/>' +
            '<line x1="27" y1="36" x2="74" y2="40" stroke="#38bdf8" stroke-width="1.8"/>' +
            '<line x1="48" y1="27" x2="38" y2="50" stroke="#38bdf8" stroke-width="1.8"/>' +
            '<line x1="64" y1="28" x2="54" y2="51" stroke="#38bdf8" stroke-width="1.8"/>' +
            '<!-- Tabung Inti Foton di Tengah -->' +
            '<circle cx="50" cy="40" r="11" fill="' + lensCol + '" stroke="#ffffff" stroke-width="2.4"/>' +
            '<circle cx="47" cy="37" r="3.2" fill="#ffffff" opacity="0.9"/>' +
            '<rect x="44" y="53" width="12" height="16" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="2"/>';
    } else if (type === "root_cannon") {
        inner = ped + aura + '<path d="M16,82 Q30,72 42,82 M58,82 Q70,72 84,82" fill="none" stroke="#15803d" stroke-width="5" stroke-linecap="round"/><circle cx="28" cy="73" r="12" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><circle cx="70" cy="73" r="12" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><path d="M16,44 C16,32 24,28 34,28 L78,32 C84,32 88,40 88,48 C88,56 84,64 78,64 L34,64 C24,64 16,58 16,44 Z" fill="url(#rf_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><rect x="38" y="29" width="11" height="35" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="2"/><ellipse cx="81" cy="48" rx="7" ry="15" fill="#0f172a" stroke="' + P.trim + '" stroke-width="2.8"/>';
    } else if (type === "cactus_tower") {
        inner = ped + aura + '<path d="M22,85 L30,44 L70,44 L78,85 Z" fill="url(#wl_' + uid + ')" stroke="' + P.dark + '" stroke-width="3" stroke-linejoin="round"/><rect x="19" y="37" width="62" height="11" rx="3" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.5"/><rect x="37" y="10" width="26" height="29" rx="13" fill="#22c55e" stroke="#14532d" stroke-width="2.8"/><path d="M37,27 Q25,27 25,18 M63,25 Q75,25 75,16" fill="none" stroke="#16a34a" stroke-width="6.5" stroke-linecap="round"/><circle cx="45" cy="21" r="2.5" fill="#0f172a"/><circle cx="55" cy="21" r="2.5" fill="#0f172a"/><path d="M74,10 Q84,22 74,34" fill="none" stroke="#facc15" stroke-width="2.6"/>';
    } else if (type === "spore_mortar") {
        inner = ped + aura + '<ellipse cx="50" cy="75" rx="38" ry="13" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><path d="M24,72 L32,34 L68,34 L76,72 Z" fill="url(#rf_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><rect x="28" y="50" width="44" height="8" rx="3" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="2"/><ellipse cx="50" cy="34" rx="22" ry="11" fill="' + P.dark + '" stroke="' + P.trim + '" stroke-width="3"/><circle cx="50" cy="23" r="11" fill="#a855f7" stroke="#3b0764" stroke-width="2.5"/><circle cx="46" cy="19" r="3.5" fill="#f3e8ff"/>';
    } else if (type === "spore_aa") {
        inner = ped + aura + '<rect x="16" y="54" width="68" height="30" rx="6" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><rect x="24" y="24" width="12" height="32" rx="3" fill="#dc2626" stroke="#450a0a" stroke-width="2"/><polygon points="22,26 30,10 38,26" fill="#facc15" stroke="#78350f" stroke-width="2"/><rect x="44" y="16" width="12" height="40" rx="3" fill="#ef4444" stroke="#450a0a" stroke-width="2"/><polygon points="42,18 50,2 58,18" fill="#fde047" stroke="#78350f" stroke-width="2"/><rect x="64" y="24" width="12" height="32" rx="3" fill="#dc2626" stroke="#450a0a" stroke-width="2"/><polygon points="62,26 70,10 78,26" fill="#facc15" stroke="#78350f" stroke-width="2"/>';
    } else if (type === "venus_trap") {
        inner = ped + aura + '<ellipse cx="50" cy="78" rx="34" ry="10" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.8"/><ellipse cx="26" cy="72" rx="18" ry="8" transform="rotate(-18 26 72)" fill="#22c55e" stroke="#14532d" stroke-width="2.4"/><ellipse cx="74" cy="72" rx="18" ry="8" transform="rotate(18 74 72)" fill="#22c55e" stroke="#14532d" stroke-width="2.4"/><path d="M50,78 L50,48" stroke="#15803d" stroke-width="11" stroke-linecap="round"/><path d="M16,42 C16,12 84,12 84,42 C84,64 16,64 16,42 Z" fill="' + (tier >= 4 ? '#7c3aed' : '#16a34a') + '" stroke="' + P.dark + '" stroke-width="3"/><ellipse cx="50" cy="40" rx="25" ry="15" fill="#be123c" stroke="#4c0519" stroke-width="2.5"/><polygon points="28,33 34,45 40,33 46,45 52,33 58,45 64,33 70,45" fill="#ffffff"/>';
    } else if (type === "eel_tesla") {
        inner = ped + aura + '<polygon points="18,84 26,62 74,62 82,84" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><rect x="43" y="24" width="14" height="40" fill="#cbd5e1" stroke="' + P.dark + '" stroke-width="2.5"/><ellipse cx="50" cy="56" rx="22" ry="6" fill="url(#rf_' + uid + ')" stroke="' + P.dark + '" stroke-width="2"/><ellipse cx="50" cy="44" rx="19" ry="5.5" fill="url(#rf_' + uid + ')" stroke="' + P.dark + '" stroke-width="2"/><ellipse cx="50" cy="33" rx="15" ry="4.5" fill="url(#rf_' + uid + ')" stroke="' + P.dark + '" stroke-width="2"/><circle cx="50" cy="19" r="11" fill="#38bdf8" stroke="#ffffff" stroke-width="2.5"/><path d="M16,18 L30,23 L23,31 M84,18 L70,23 L77,31" fill="none" stroke="#7dd3fc" stroke-width="2.8" stroke-linecap="round"/>';
    } else if (type === "pollen_air") {
        inner = ped + aura + '<rect x="30" y="54" width="40" height="30" rx="6" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><circle cx="50" cy="36" r="27" fill="#fefce8" stroke="' + P.trim + '" stroke-width="4.5"/><path d="M50,13 Q66,24 50,36 Q34,24 50,13 Z M73,36 Q62,52 50,36 Q62,20 73,36 Z M50,59 Q34,48 50,36 Q66,48 50,59 Z M27,36 Q38,20 50,36 Q38,52 27,36 Z" fill="url(#rf_' + uid + ')" stroke="' + P.dark + '" stroke-width="2"/><circle cx="50" cy="36" r="7" fill="' + P.gem + '" stroke="' + P.dark + '" stroke-width="2"/>';
    } else if (type === "healing_spring") {
        inner = ped + aura + '<ellipse cx="50" cy="76" rx="41" ry="15" fill="url(#wl_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><ellipse cx="50" cy="73" rx="34" ry="11" fill="#22c55e" stroke="#15803d" stroke-width="2"/><path d="M42,72 L45,42 L55,42 L58,72 Z" fill="url(#wl_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.5"/><path d="M50,40 Q28,36 24,68 M50,40 Q72,36 76,68" fill="none" stroke="#86efac" stroke-width="3.5" stroke-linecap="round"/><rect x="46" y="13" width="8" height="22" rx="2.5" fill="#4ade80" stroke="#14532d" stroke-width="2"/><rect x="39" y="20" width="22" height="8" rx="2.5" fill="#4ade80" stroke="#14532d" stroke-width="2"/>';
    } else if (type === "sun_beam") {
        inner = ped + aura + '<polygon points="20,85 35,34 65,34 80,85" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><path d="M35,36 Q24,18 36,10 M65,36 Q76,18 64,10" fill="none" stroke="' + P.trim + '" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="20" r="12" fill="#facc15" stroke="#ea580c" stroke-width="3"/><circle cx="50" cy="20" r="6" fill="#ffffff"/>';
    } else if (type === "bio_xbow") {
        inner = ped + aura + '<polygon points="18,76 26,50 74,50 82,76 68,86 32,86" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><path d="M12,42 Q50,6 88,42" fill="none" stroke="url(#rf_' + uid + ')" stroke-width="9" stroke-linecap="round"/><line x1="15" y1="42" x2="85" y2="42" stroke="#f0abfc" stroke-width="2.8"/><rect x="43" y="16" width="14" height="54" rx="4" fill="' + P.dark + '" stroke="' + P.trim + '" stroke-width="2.5"/><polygon points="50,4 40,22 60,22" fill="' + P.gem + '"/>';
    } else if (type === "thorn_spike") {
        inner = ped + aura + '<ellipse cx="50" cy="70" rx="36" ry="18" fill="#14532d" stroke="' + P.dark + '" stroke-width="2.5"/><polygon points="22,60 12,42 30,52" fill="' + P.wall1 + '" stroke="' + P.dark + '" stroke-width="2"/><polygon points="78,60 88,42 70,52" fill="' + P.wall1 + '" stroke="' + P.dark + '" stroke-width="2"/><polygon points="36,46 32,26 44,44" fill="' + P.wall1 + '" stroke="' + P.dark + '" stroke-width="2"/><polygon points="64,46 68,26 56,44" fill="' + P.wall1 + '" stroke="' + P.dark + '" stroke-width="2"/><circle cx="50" cy="48" r="19" fill="#e11d48" stroke="#4c0519" stroke-width="3"/><circle cx="50" cy="48" r="11" fill="#fb7185" stroke="#881337" stroke-width="2"/>';
    } else if (type === "acid_sprayer") {
        inner = ped + aura + '<rect x="18" y="66" width="64" height="19" rx="6" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><rect x="24" y="28" width="42" height="42" rx="14" fill="rgba(163,230,53,0.35)" stroke="' + P.wall1 + '" stroke-width="3"/><rect x="28" y="40" width="34" height="26" rx="10" fill="#84cc16"/><path d="M62,44 L86,34 L88,48 L64,54 Z" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.8"/><circle cx="92" cy="40" r="3.5" fill="#a3e635"/>';
    } else if (type === "web_turret") {
        inner = ped + aura + '<path d="M36,64 L14,82 M64,64 L86,82 M42,68 L26,86 M58,68 L74,86" stroke="' + P.dark + '" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="40" r="28" fill="rgba(241,245,249,0.22)" stroke="#e2e8f0" stroke-width="2.5"/><circle cx="50" cy="40" r="17" fill="none" stroke="#cbd5e1" stroke-width="1.8"/><line x1="22" y1="40" x2="78" y2="40" stroke="#e2e8f0" stroke-width="1.6"/><line x1="50" y1="12" x2="50" y2="68" stroke="#e2e8f0" stroke-width="1.6"/><circle cx="50" cy="40" r="11" fill="url(#mt_' + uid + ')" stroke="' + P.wall1 + '" stroke-width="2.5"/><circle cx="46" cy="38" r="2.3" fill="#ef4444"/><circle cx="54" cy="38" r="2.3" fill="#ef4444"/>';
    } else if (type === "jelly_shock") {
        inner = ped + aura + '<rect x="26" y="68" width="48" height="16" rx="6" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><path d="M34,48 Q30,60 36,68 M44,50 Q42,62 46,70 M56,50 Q58,62 54,70 M66,48 Q70,60 64,68" fill="none" stroke="#67e8f9" stroke-width="3.2" stroke-linecap="round"/><path d="M18,48 C18,16 82,16 82,48 C72,54 28,54 18,48 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/><path d="M26,44 C28,24 72,24 74,44 Z" fill="#a5f3fc" opacity="0.65"/>';
    } else if (type === "sap_catapult") {
        inner = ped + aura + '<rect x="18" y="62" width="64" height="22" rx="6" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><circle cx="28" cy="80" r="9" fill="#5c3210" stroke="#291506" stroke-width="2.5"/><circle cx="72" cy="80" r="9" fill="#5c3210" stroke="#291506" stroke-width="2.5"/><line x1="56" y1="62" x2="34" y2="24" stroke="#78350f" stroke-width="6" stroke-linecap="round"/><circle cx="31" cy="20" r="12" fill="#facc15" stroke="#b45309" stroke-width="2.5"/>';
    } else if (type === "cobra_spitter") {
        inner = ped + aura + '<ellipse cx="50" cy="76" rx="34" ry="12" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><path d="M50,66 C26,62 18,34 32,20 C40,12 60,12 68,20 C82,34 74,62 50,66 Z" fill="#16a34a" stroke="#052e16" stroke-width="3"/><path d="M50,62 C36,58 34,36 42,26 L58,26 C66,36 64,58 50,62 Z" fill="#fef08a"/><ellipse cx="50" cy="24" rx="15" ry="11" fill="#15803d" stroke="#052e16" stroke-width="2.8"/><circle cx="43" cy="22" r="2.8" fill="#facc15"/><circle cx="57" cy="22" r="2.8" fill="#facc15"/><polygon points="44,31 46,38 48,31" fill="#ffffff"/><polygon points="52,31 54,38 56,31" fill="#ffffff"/>';
    } else if (type === "fungus_bomb") {
        inner = ped + aura + '<ellipse cx="50" cy="76" rx="34" ry="11" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><path d="M36,76 L40,44 L60,44 L64,76 Z" fill="#f5f5f4" stroke="#57534e" stroke-width="3"/><path d="M12,48 C12,14 88,14 88,48 C70,56 30,56 12,48 Z" fill="#7e22ce" stroke="#3b0764" stroke-width="3.2"/><circle cx="32" cy="34" r="6" fill="#d8b4fe"/><circle cx="54" cy="26" r="7" fill="#e9d5ff"/><circle cx="70" cy="38" r="5" fill="#d8b4fe"/><circle cx="24" cy="18" r="4.5" fill="#a3e635"/>';
    } else if (type === "hornet_hive") {
        inner = ped + aura + '<rect x="24" y="66" width="52" height="18" rx="5" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><ellipse cx="50" cy="60" rx="30" ry="13" fill="#d97706" stroke="#78350f" stroke-width="3"/><ellipse cx="50" cy="46" rx="34" ry="14" fill="#f59e0b" stroke="#78350f" stroke-width="3"/><ellipse cx="50" cy="32" rx="28" ry="13" fill="#facc15" stroke="#78350f" stroke-width="3"/><ellipse cx="50" cy="20" rx="18" ry="9" fill="#fde047" stroke="#78350f" stroke-width="2.8"/><circle cx="50" cy="48" r="8" fill="#451a03"/>';
    } else if (type === "coral_bunker") {
        inner = ped + aura + '<path d="M24,42 Q14,22 24,14 M36,36 Q32,16 42,12 M76,42 Q86,22 76,14 M64,36 Q68,16 58,12" fill="none" stroke="#fb7185" stroke-width="7" stroke-linecap="round"/><path d="M14,82 L18,46 C22,30 78,30 82,46 L86,82 Z" fill="url(#wl_' + uid + ')" stroke="' + P.dark + '" stroke-width="3.5"/><rect x="24" y="48" width="52" height="14" rx="5" fill="#0f172a"/><rect x="44" y="46" width="38" height="11" rx="4" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="2.5"/>';
    } else if (type === "freeze_lichen") {
        inner = ped + aura + '<ellipse cx="50" cy="78" rx="34" ry="10" fill="#bae6fd" stroke="#0284c7" stroke-width="3"/><polygon points="50,8 66,46 60,78 40,78 34,46" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/><polygon points="24,38 38,56 34,78 20,78 18,56" fill="#7dd3fc" stroke="#0369a1" stroke-width="2.5"/><polygon points="76,38 82,56 80,78 66,78 62,56" fill="#0ea5e9" stroke="#0369a1" stroke-width="2.5"/><circle cx="50" cy="40" r="8" fill="#ffffff" stroke="#0284c7" stroke-width="2.5"/>';
    } else if (type === "puffer_mine") {
        inner = ped + aura + '<path d="M22,82 L30,52 L70,52 L78,82 Z" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><g transform="translate(50,34)"><polygon points="0,-24 -4,-16 4,-16" fill="#fef08a"/><polygon points="-24,0 -16,-4 -16,4" fill="#fef08a"/><polygon points="24,0 16,-4 16,4" fill="#fef08a"/><circle cx="0" cy="0" r="18" fill="#f59e0b" stroke="#78350f" stroke-width="2.8"/><ellipse cx="0" cy="7" rx="13" ry="8" fill="#fef3c7"/><circle cx="-6" cy="-4" r="3.2" fill="#fff"/><circle cx="-6" cy="-4" r="1.6" fill="#0f172a"/><circle cx="6" cy="-4" r="3.2" fill="#fff"/><circle cx="6" cy="-4" r="1.6" fill="#0f172a"/></g>';
    } else if (type === "biolum_beacon") {
        inner = ped + aura + '<circle cx="50" cy="24" r="24" fill="rgba(34,211,238,0.28)"/><polygon points="30,84 38,34 62,34 70,84" fill="#f8fafc" stroke="#0e7490" stroke-width="3"/><polygon points="33,66 67,66 65,54 35,54" fill="#06b6d4"/><circle cx="50" cy="21" r="12" fill="#67e8f9" stroke="#0284c7" stroke-width="3"/><rect x="48" y="15" width="4" height="12" rx="1.5" fill="#ffffff"/><rect x="44" y="19" width="12" height="4" rx="1.5" fill="#ffffff"/>';
    } else if (type === "mantis_blade") {
        inner = ped + aura + '<path d="M26,84 L32,46 L68,46 L74,84 Z" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><path d="M32,48 C10,36 8,14 26,10 C22,24 28,34 40,42 Z" fill="#4ade80" stroke="#14532d" stroke-width="2.8"/><path d="M68,48 C90,36 92,14 74,10 C78,24 72,34 60,42 Z" fill="#4ade80" stroke="#14532d" stroke-width="2.8"/><polygon points="36,30 64,30 50,52" fill="#22c55e" stroke="#14532d" stroke-width="3"/><circle cx="40" cy="34" r="5" fill="#facc15"/><circle cx="60" cy="34" r="5" fill="#facc15"/>';
    } else if (type === "hawk_perch") {
        inner = ped + aura + '<polygon points="28,84 40,36 60,36 72,84" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><path d="M50,32 L14,16 L24,36 L44,34 Z M50,32 L86,16 L76,36 L56,34 Z" fill="#b45309" stroke="#451a03" stroke-width="2.5"/><circle cx="50" cy="24" r="10" fill="#ffffff" stroke="#451a03" stroke-width="2.5"/><polygon points="46,27 54,27 50,35" fill="#facc15" stroke="#92400e" stroke-width="1.8"/>';
    } else if (type === "enzyme_cannon") {
        inner = ped + aura + '<ellipse cx="50" cy="76" rx="36" ry="12" fill="url(#mt_' + uid + ')" stroke="' + P.dark + '" stroke-width="3"/><rect x="28" y="34" width="44" height="40" rx="12" fill="#065f46" stroke="' + P.trim + '" stroke-width="3"/><path d="M36,42 Q50,52 64,42 M36,64 Q50,54 64,64" fill="none" stroke="#34d399" stroke-width="4" stroke-linecap="round"/><ellipse cx="50" cy="32" rx="20" ry="10" fill="#047857" stroke="#6ee7b7" stroke-width="3"/><circle cx="50" cy="24" r="8" fill="#34d399" stroke="#ffffff" stroke-width="2"/>';
    } else if (type === "mitochondria_core") {
        inner = ped + aura + '<ellipse cx="50" cy="52" rx="38" ry="26" transform="rotate(-14 50 52)" fill="url(#mt_' + uid + ')" stroke="#facc15" stroke-width="3.5"/><ellipse cx="50" cy="52" rx="30" ry="18" transform="rotate(-14 50 52)" fill="#7c2d12"/><path d="M26,56 Q34,36 42,54 Q50,32 58,52 Q66,34 74,48" fill="none" stroke="#fde047" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (type === "titan_rafflesia") {
        inner = ped + aura + '<g transform="translate(50,52)"><ellipse cx="0" cy="-24" rx="16" ry="18" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.8"/><ellipse cx="24" cy="-7" rx="18" ry="15" transform="rotate(15 24 -7)" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.8"/><ellipse cx="-24" cy="-7" rx="18" ry="15" transform="rotate(-15 -24 -7)" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.8"/><ellipse cx="16" cy="20" rx="17" ry="15" transform="rotate(-24 16 20)" fill="#b91c1c" stroke="#7f1d1d" stroke-width="2.8"/><ellipse cx="-16" cy="20" rx="17" ry="15" transform="rotate(24 -16 20)" fill="#b91c1c" stroke="#7f1d1d" stroke-width="2.8"/><circle cx="0" cy="0" r="18" fill="#450a0a" stroke="#f97316" stroke-width="3"/><circle cx="0" cy="0" r="9" fill="#f97316"/></g>';
    } else if (type === "eagle_biospire") {
        inner = ped + '<circle cx="50" cy="48" r="46" fill="rgba(250,204,21,0.28)"/><path d="M44,54 L6,24 L14,48 L36,62 Z M56,54 L94,24 L86,48 L64,62 Z" fill="#facc15" stroke="#78350f" stroke-width="3" stroke-linejoin="round"/><rect x="24" y="54" width="52" height="30" rx="8" fill="#312e81" stroke="#facc15" stroke-width="3"/><polygon points="36,56 44,12 56,12 64,56" fill="#6d28d9" stroke="#fde047" stroke-width="3"/><circle cx="50" cy="26" r="10" fill="#38bdf8" stroke="#ffffff" stroke-width="2.5"/>';
    } else if (type === "crispr_monolith") {
        inner = ped + '<circle cx="50" cy="46" r="45" fill="rgba(232,121,249,0.28)"/><ellipse cx="50" cy="80" rx="34" ry="10" fill="#1e1b4b" stroke="#e879f9" stroke-width="3"/><polygon points="32,76 38,14 47,14 44,76" fill="#0f172a" stroke="#c084fc" stroke-width="2.5"/><polygon points="68,76 62,14 53,14 56,76" fill="#0f172a" stroke="#c084fc" stroke-width="2.5"/><line x1="50" y1="10" x2="50" y2="76" stroke="#f0abfc" stroke-width="5"/><ellipse cx="50" cy="44" rx="28" ry="8" transform="rotate(-18 50 44)" fill="none" stroke="#e879f9" stroke-width="3"/><ellipse cx="50" cy="44" rx="28" ry="8" transform="rotate(18 50 44)" fill="none" stroke="#38bdf8" stroke-width="3"/>';
    } else {
        inner = ped + '<circle cx="50" cy="46" r="46" fill="rgba(74,222,128,0.26)"/><ellipse cx="50" cy="80" rx="38" ry="10" fill="#cbd5e1" stroke="#facc15" stroke-width="3"/><path d="M40,80 Q44,56 42,42 L58,42 Q56,56 60,80 Z" fill="#78350f" stroke="#451a03" stroke-width="3"/><circle cx="50" cy="34" r="26" fill="#16a34a" stroke="#14532d" stroke-width="3"/><circle cx="30" cy="42" r="18" fill="#22c55e" stroke="#14532d" stroke-width="2.8"/><circle cx="70" cy="42" r="18" fill="#22c55e" stroke="#14532d" stroke-width="2.8"/><polygon points="50,24 58,36 50,48 42,36" fill="#fef08a" stroke="#ca8a04" stroke-width="2.2"/>';
    }

    // C. EVOLUSI VISUAL PER-LEVEL (BERUBAH DI SETIAP 1 LEVEL: LV.2 .. LV.10)
    let backLv = "", frontLv = "";
    if (type !== "army_camp" && type !== "photon_storage") {
        if (lv === 2) { backLv = '<ellipse cx="50" cy="84" rx="40" ry="9" fill="none" stroke="#d97706" stroke-width="2.4"/>'; frontLv = '<circle cx="22" cy="78" r="3" fill="#fde047" stroke="#78350f" stroke-width="1.2"/><circle cx="78" cy="78" r="3" fill="#fde047" stroke="#78350f" stroke-width="1.2"/>'; }
        else if (lv === 3) { backLv = '<polygon points="22,86 78,86 88,76 78,68 22,68 12,76" fill="#475569" opacity="0.45" stroke="#94a3b8" stroke-width="1.6"/>'; }
        else if (lv === 4) { backLv = '<polygon points="20,88 80,88 90,76 80,66 20,66 10,76" fill="#334155" opacity="0.56" stroke="#38bdf8" stroke-width="2"/>'; frontLv = '<polygon points="50,74 55,81 50,88 45,81" fill="#38bdf8" stroke="#ffffff" stroke-width="1.2"/>'; }
        else if (lv === 5) { backLv = '<ellipse cx="50" cy="81" rx="43" ry="11" fill="rgba(239,68,68,0.18)" stroke="#f59e0b" stroke-width="2"/>'; frontLv = '<path d="M44,77 L56,77 L55,85 L50,89 L45,85 Z" fill="#dc2626" stroke="#fde047" stroke-width="1.4"/>'; }
        else if (lv === 6) { backLv = '<ellipse cx="50" cy="81" rx="45" ry="12" fill="rgba(250,204,21,0.22)" stroke="#fde047" stroke-width="2.4"/><path d="M8,36 L8,64 L13,59 L18,64 L18,36 Z M82,36 L82,64 L87,59 L92,64 L92,36 Z" fill="#dc2626" stroke="#fde047" stroke-width="1.4"/>'; frontLv = '<polygon points="44,12 47,5 50,10 53,5 56,12" fill="#facc15" stroke="#78350f" stroke-width="1.2"/>'; }
        else if (lv === 7) { backLv = '<ellipse cx="50" cy="80" rx="44" ry="12" fill="rgba(168,85,247,0.24)" stroke="#c084fc" stroke-width="2.2" stroke-dasharray="6,4"/>'; frontLv = '<polygon points="14,72 19,58 24,72 19,78 M76,72 81,58 86,72 81,78" fill="#c084fc" stroke="#ffffff" stroke-width="1.2"/>'; }
        else if (lv === 8) { backLv = '<circle cx="50" cy="52" r="45" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="8,5" opacity="0.72"/>'; frontLv = '<polygon points="10,74 16,44 22,74 16,82 M78,74 84,44 90,74 84,82" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5"/>'; }
        else if (lv === 9) { backLv = '<ellipse cx="50" cy="81" rx="46" ry="13" fill="rgba(250,204,21,0.22)" stroke="#facc15" stroke-width="2.5"/>'; frontLv = '<polygon points="50,76 56,83 50,90 44,83" fill="#facc15" stroke="#ffffff" stroke-width="1.4"/>'; }
        else if (lv === 10) { backLv = '<circle cx="50" cy="50" r="47" fill="none" stroke="#fde047" stroke-width="2.4" opacity="0.85"/><path d="M24,56 L3,30 L9,50 L20,64 Z M76,56 L97,30 L91,50 L80,64 Z" fill="#facc15" stroke="#78350f" stroke-width="2"/>'; frontLv = '<polygon points="38,11 44,1 50,8 56,1 62,11" fill="#facc15" stroke="#78350f" stroke-width="1.6"/><circle cx="50" cy="8" r="2.8" fill="#22d3ee"/>'; }
    }

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="' + sz + '" height="' + sz + '">' + defs + backLv + inner + frontLv + '</svg>';
};

window._mc2BldgSvgCache = window._mc2BldgSvgCache || {};
window._bangunSVGBangunanCastleRaw = window.bangunSVGBangunanCastle;
window.bangunSVGBangunanCastle = function(type, level, sizePx, conn) {
    let sz = sizePx || 64;
    let lv = Math.max(1, Math.min(10, Number(level) || 1));
    let ck = type + "_" + lv + "_" + sz + (conn ? ("_" + (conn.n ? 1 : 0) + (conn.s ? 1 : 0) + (conn.w ? 1 : 0) + (conn.e ? 1 : 0)) : "");
    let hit = window._mc2BldgSvgCache[ck];
    if (hit) return hit;
    let svg = window._bangunSVGBangunanCastleRaw(type, lv, sz, conn);
    window._mc2BldgSvgCache[ck] = svg;
    return svg;
};

// =========================================================================
// 8. RENDERER SVG ULTRA 2.5D BARU — SEMUA 24 PASUKAN BIO-MUTANT (NO FLAT CIRCLES!)
// =========================================================================
window.bangunSVGPasukanCastle = function(unitId, sizePx) {
    let sz = sizePx || 56;
    let sh = '<ellipse cx="50" cy="91" rx="26" ry="6" fill="rgba(15,23,42,0.3)"/>';
    let boots = function(col1, col2) {
        let c1 = col1 || "#5c3210", c2 = col2 || "#1e293b";
        return '<path d="M35,70 L32,87 L43,87 L44,70 Z M56,70 L57,87 L68,87 L65,70 Z" fill="' + c1 + '" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>' +
               '<ellipse cx="36" cy="88" rx="9" ry="4.5" fill="' + c2 + '" stroke="#0f172a" stroke-width="2"/>' +
               '<ellipse cx="64" cy="88" rx="9" ry="4.5" fill="' + c2 + '" stroke="#0f172a" stroke-width="2"/>';
    };
    let eyesFierce = function(y, irisCol) {
        let ic = irisCol || "#0f172a";
        return '<ellipse cx="40" cy="' + y + '" rx="5.5" ry="6" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/><circle cx="41.5" cy="' + y + '" r="3" fill="' + ic + '"/><circle cx="42.5" cy="' + (y - 1.5) + '" r="1.2" fill="#ffffff"/>' +
               '<ellipse cx="60" cy="' + y + '" rx="5.5" ry="6" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/><circle cx="58.5" cy="' + y + '" r="3" fill="' + ic + '"/><circle cx="59.5" cy="' + (y - 1.5) + '" r="1.2" fill="#ffffff"/>' +
               '<path d="M32,' + (y - 7) + ' L46,' + (y - 3) + ' M68,' + (y - 7) + ' L54,' + (y - 3) + '" stroke="#0f172a" stroke-width="3.2" stroke-linecap="round"/>';
    };
    let grin = function(y) {
        return '<path d="M40,' + y + ' Q50,' + (y + 9) + ' 60,' + y + ' Z" fill="#ffffff" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>';
    };

    let map = {
        // 1. Jamur Tinju — Petinju Jamur Merah dengan Sarung Tinju Berduri & Ikat Kepala
        fungi_brawler: sh + boots("#78350f", "#451a03") +
            '<rect x="31" y="38" width="38" height="36" rx="14" fill="#fef3c7" stroke="#78350f" stroke-width="3"/>' +
            '<path d="M14,42 C14,10 86,10 86,42 C72,48 28,48 14,42 Z" fill="#dc2626" stroke="#450a0a" stroke-width="3.2"/>' +
            '<circle cx="32" cy="26" r="6" fill="#ffffff"/><circle cx="56" cy="20" r="7.5" fill="#ffffff"/><circle cx="72" cy="32" r="5" fill="#ffffff"/>' +
            '<rect x="30" y="42" width="40" height="6" fill="#facc15" stroke="#78350f" stroke-width="1.8"/>' +
            '<!-- Sarung Tinju Raksasa -->' +
            '<circle cx="17" cy="58" r="12" fill="#ef4444" stroke="#450a0a" stroke-width="3"/><circle cx="83" cy="58" r="12" fill="#ef4444" stroke="#450a0a" stroke-width="3"/>' +
            '<circle cx="14" cy="54" r="3" fill="#fca5a5"/><circle cx="80" cy="54" r="3" fill="#fca5a5"/>' +
            eyesFierce(55, "#b91c1c") + grin(64),

        // 2. Bawang Perisai — Ksatria Bawang Ungu Membawa Perisai Baja Besar
        onion_shield: sh + boots("#581c87", "#1e1b4b") +
            '<path d="M46,16 L50,4 L54,16 M41,18 L36,7 L47,16 M59,18 L64,7 L53,16" fill="#22c55e" stroke="#14532d" stroke-width="2"/>' +
            '<path d="M22,52 C22,22 78,22 78,52 C78,74 64,78 50,78 C36,78 22,74 22,52 Z" fill="#a855f7" stroke="#3b0764" stroke-width="3.2"/>' +
            '<path d="M34,28 Q26,52 34,74 M66,28 Q74,52 66,74" fill="none" stroke="#d8b4fe" stroke-width="2.4" opacity="0.6"/>' +
            '<!-- Perisai Menara Baja di Tangan Kanan -->' +
            '<path d="M62,38 L90,42 L86,74 L74,84 L62,74 Z" fill="#94a3b8" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>' +
            '<path d="M67,44 L85,47 L82,70 L74,77 L67,70 Z" fill="#e2e8f0"/><circle cx="75" cy="58" r="5" fill="#facc15" stroke="#78350f" stroke-width="1.8"/>' +
            eyesFierce(52, "#3b0764") + '<line x1="42" y1="64" x2="54" y2="64" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>',

        // 3. Kaktus Pemanah — Ranger Kaktus Berjubah + Busur Duri Emas
        cactus_archer: sh + boots("#78350f", "#451a03") +
            '<path d="M30,48 L18,74 L82,74 L70,48 Z" fill="#b45309" stroke="#451a03" stroke-width="2.5"/>' +
            '<rect x="30" y="16" width="40" height="58" rx="19" fill="#22c55e" stroke="#14532d" stroke-width="3.2"/>' +
            '<line x1="42" y1="18" x2="42" y2="72" stroke="#15803d" stroke-width="2"/><line x1="58" y1="18" x2="58" y2="72" stroke="#15803d" stroke-width="2"/>' +
            '<circle cx="50" cy="14" r="6" fill="#f43f5e" stroke="#881337" stroke-width="2"/>' +
            '<!-- Busur & Anak Panah Duri -->' +
            '<path d="M74,20 Q94,45 74,70" fill="none" stroke="#f59e0b" stroke-width="4.5" stroke-linecap="round"/>' +
            '<line x1="74" y1="20" x2="74" y2="70" stroke="#fef9c3" stroke-width="1.8"/>' +
            '<line x1="58" y1="45" x2="94" y2="45" stroke="#a3e635" stroke-width="3.2"/><polygon points="94,45 86,40 86,50" fill="#fef08a"/>' +
            eyesFierce(40, "#14532d") + '<path d="M44,52 Q50,56 56,52" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>',

        // 4. Bambu Pelontar — Samurai Bambu Berzirah & Pelontar Sumpit Panjang
        bamboo_slinger: sh + boots("#14532d", "#052e16") +
            '<rect x="30" y="20" width="40" height="56" rx="8" fill="#16a34a" stroke="#052e16" stroke-width="3.2"/>' +
            '<line x1="29" y1="36" x2="71" y2="36" stroke="#86efac" stroke-width="3"/><line x1="29" y1="58" x2="71" y2="58" stroke="#86efac" stroke-width="3"/>' +
            '<!-- Topi Caping Samurai -->' +
            '<polygon points="14,26 50,6 86,26" fill="#facc15" stroke="#78350f" stroke-width="3" stroke-linejoin="round"/>' +
            '<rect x="52" y="44" width="40" height="10" rx="5" fill="#15803d" stroke="#052e16" stroke-width="2.5"/>' +
            '<circle cx="92" cy="49" r="4" fill="#bef264"/>' +
            eyesFierce(44, "#052e16"),

        // 5. Bunga Matahari Tank — Golem Raksasa Berotot Daun & Mahkota Kelopak Emas
        sun_golem: sh + boots("#15803d", "#14532d") +
            '<g transform="translate(50,36)"><circle cx="0" cy="-26" r="10" fill="#facc15" stroke="#b45309" stroke-width="2"/><circle cx="19" cy="-19" r="10" fill="#facc15" stroke="#b45309" stroke-width="2"/><circle cx="26" cy="0" r="10" fill="#facc15" stroke="#b45309" stroke-width="2"/><circle cx="19" cy="19" r="10" fill="#facc15" stroke="#b45309" stroke-width="2"/><circle cx="-19" cy="19" r="10" fill="#facc15" stroke="#b45309" stroke-width="2"/><circle cx="-26" cy="0" r="10" fill="#facc15" stroke="#b45309" stroke-width="2"/><circle cx="-19" cy="-19" r="10" fill="#facc15" stroke="#b45309" stroke-width="2"/></g>' +
            '<rect x="20" y="46" width="60" height="30" rx="12" fill="#16a34a" stroke="#14532d" stroke-width="3.2"/>' +
            '<circle cx="16" cy="60" r="12" fill="#15803d" stroke="#052e16" stroke-width="3"/><circle cx="84" cy="60" r="12" fill="#15803d" stroke="#052e16" stroke-width="3"/>' +
            '<circle cx="50" cy="36" r="21" fill="#78350f" stroke="#451a03" stroke-width="3.2"/>' +
            eyesFierce(35, "#facc15") + grin(45),

        // 6. Kumbang Baja — Ksatria Kumbang Badak Zirah Biru + Tombak & Perisai
        beetle_knight: sh + boots("#1e3a8a", "#0f172a") +
            '<ellipse cx="50" cy="50" rx="26" ry="27" fill="#2563eb" stroke="#0f172a" stroke-width="3.2"/>' +
            '<path d="M50,23 L38,4 L48,14 L52,14 L62,4 Z" fill="#facc15" stroke="#78350f" stroke-width="2.6" stroke-linejoin="round"/>' +
            '<line x1="50" y1="24" x2="50" y2="76" stroke="#1e3a8a" stroke-width="2.8"/>' +
            '<path d="M72,32 L86,10 L82,64 Z" fill="#e2e8f0" stroke="#334155" stroke-width="2.5"/>' +
            '<rect x="12" y="44" width="16" height="24" rx="5" fill="#94a3b8" stroke="#1e293b" stroke-width="2.8"/>' +
            eyesFierce(44, "#fde047"),

        // 7. Tawon Penyengat — Penyerang Udara Bersayap Kristal & Sengat Baja
        wasp_striker:
            '<ellipse cx="22" cy="28" rx="18" ry="9" transform="rotate(-24 22 28)" fill="rgba(224,242,254,0.88)" stroke="#38bdf8" stroke-width="2.4"/>' +
            '<ellipse cx="78" cy="28" rx="18" ry="9" transform="rotate(24 78 28)" fill="rgba(224,242,254,0.88)" stroke="#38bdf8" stroke-width="2.4"/>' +
            '<ellipse cx="50" cy="50" rx="22" ry="26" fill="#facc15" stroke="#0f172a" stroke-width="3.2"/>' +
            '<path d="M30,54 L70,54 M33,64 L67,64" stroke="#0f172a" stroke-width="6"/>' +
            '<polygon points="44,75 56,75 50,94" fill="#334155" stroke="#0f172a" stroke-width="2.4"/>' +
            eyesFierce(39, "#dc2626"),

        // 8. Capung Zirah — Pesawat Tempur Capung 4 Sayap + Kaca Pilot Neon
        dragonfly_ace:
            '<ellipse cx="20" cy="30" rx="18" ry="7" transform="rotate(-18 20 30)" fill="#a5f3fc" stroke="#0284c7" stroke-width="2.2"/>' +
            '<ellipse cx="80" cy="30" rx="18" ry="7" transform="rotate(18 80 30)" fill="#a5f3fc" stroke="#0284c7" stroke-width="2.2"/>' +
            '<ellipse cx="22" cy="48" rx="16" ry="6" transform="rotate(12 22 48)" fill="#67e8f9" stroke="#0284c7" stroke-width="2"/>' +
            '<ellipse cx="78" cy="48" rx="16" ry="6" transform="rotate(-12 78 48)" fill="#67e8f9" stroke="#0284c7" stroke-width="2"/>' +
            '<rect x="42" y="54" width="16" height="32" rx="8" fill="#0891b2" stroke="#0f172a" stroke-width="2.8"/>' +
            '<ellipse cx="50" cy="38" rx="22" ry="20" fill="#06b6d4" stroke="#0f172a" stroke-width="3.2"/>' +
            '<rect x="33" y="29" width="34" height="12" rx="6" fill="#fde047" stroke="#0f172a" stroke-width="2.2"/>' +
            '<circle cx="42" cy="35" r="2.8" fill="#0f172a"/><circle cx="58" cy="35" r="2.8" fill="#0f172a"/>',

        // 9. Katak Asam — Ninja Katak Pelompat dengan Gelembung Asam Hijau
        acid_frog: sh +
            '<path d="M22,68 Q12,84 28,88 L38,88 L36,70 Z M78,68 Q88,84 72,88 L62,88 L64,70 Z" fill="#15803d" stroke="#052e16" stroke-width="2.8"/>' +
            '<ellipse cx="50" cy="54" rx="28" ry="22" fill="#4ade80" stroke="#14532d" stroke-width="3.2"/>' +
            '<ellipse cx="50" cy="60" rx="19" ry="12" fill="#dcfce7"/>' +
            '<circle cx="34" cy="28" r="12" fill="#4ade80" stroke="#14532d" stroke-width="3"/><circle cx="66" cy="28" r="12" fill="#4ade80" stroke="#14532d" stroke-width="3"/>' +
            '<circle cx="34" cy="28" r="6" fill="#facc15"/><circle cx="34" cy="28" r="3" fill="#0f172a"/>' +
            '<circle cx="66" cy="28" r="6" fill="#facc15"/><circle cx="66" cy="28" r="3" fill="#0f172a"/>' +
            '<path d="M32,52 Q50,62 68,52" fill="none" stroke="#14532d" stroke-width="3.2" stroke-linecap="round"/>' +
            '<circle cx="50" cy="58" r="7" fill="#a3e635" stroke="#365314" stroke-width="2"/>',

        // 10. Belalang Ksatria — Assassin Pelompat Bersabit Ganda
        mantis_jumper: sh + boots("#14532d", "#052e16") +
            '<path d="M30,48 C8,34 8,14 26,10 C22,26 28,36 40,44 Z M70,48 C92,34 92,14 74,10 C78,26 72,36 60,44 Z" fill="#4ade80" stroke="#052e16" stroke-width="3"/>' +
            '<rect x="34" y="42" width="32" height="34" rx="10" fill="#10b981" stroke="#052e16" stroke-width="3"/>' +
            '<polygon points="30,22 70,22 50,52" fill="#22c55e" stroke="#052e16" stroke-width="3" stroke-linejoin="round"/>' +
            '<circle cx="38" cy="28" r="6" fill="#facc15" stroke="#0f172a" stroke-width="2"/><circle cx="62" cy="28" r="6" fill="#facc15" stroke="#0f172a" stroke-width="2"/>' +
            '<circle cx="38" cy="28" r="2.2" fill="#0f172a"/><circle cx="62" cy="28" r="2.2" fill="#0f172a"/>',

        // 11. Kantong Semar Pelahap — Monster Karnivora Bergigi Tajam
        pitcher_chomp: sh + boots("#365314", "#1a2e05") +
            '<path d="M22,30 C18,64 30,78 50,78 C70,78 82,64 78,30 Z" fill="#84cc16" stroke="#1a2e05" stroke-width="3.2"/>' +
            '<path d="M22,26 Q50,4 78,26" fill="#16a34a" stroke="#14532d" stroke-width="3"/>' +
            '<ellipse cx="50" cy="30" rx="28" ry="11" fill="#be123c" stroke="#4c0519" stroke-width="3"/>' +
            '<polygon points="28,31 33,42 38,31 44,42 50,31 56,42 62,31 67,42 72,31" fill="#ffffff"/>' +
            eyesFierce(56, "#b91c1c"),

        // 12. Kelabang Zirah — Monster Lapis Baja Merah + Capit Berbisa
        centipede_tank: sh + boots("#7f1d1d", "#0f172a") +
            '<path d="M22,42 L10,36 M20,56 L8,54 M78,42 L90,36 M80,56 L92,54" stroke="#f59e0b" stroke-width="4.5" stroke-linecap="round"/>' +
            '<rect x="24" y="24" width="52" height="54" rx="18" fill="#dc2626" stroke="#450a0a" stroke-width="3.2"/>' +
            '<path d="M25,44 Q50,52 75,44 M25,60 Q50,68 75,60" fill="none" stroke="#7f1d1d" stroke-width="3.5"/>' +
            '<path d="M36,24 Q24,8 38,8 M64,24 Q76,8 62,8" fill="none" stroke="#facc15" stroke-width="4.5" stroke-linecap="round"/>' +
            eyesFierce(37, "#fde047") + grin(50),

        // 13. Anggrek Tabib — Malaikat Bunga Penyembuh Bersayap Cahaya
        heal_orchid:
            '<circle cx="50" cy="46" r="38" fill="rgba(74,222,128,0.22)"/>' +
            '<ellipse cx="18" cy="46" rx="15" ry="9" transform="rotate(-18 18 46)" fill="#fbcfe8" stroke="#be185d" stroke-width="2.4"/>' +
            '<ellipse cx="82" cy="46" rx="15" ry="9" transform="rotate(18 82 46)" fill="#fbcfe8" stroke="#be185d" stroke-width="2.4"/>' +
            '<circle cx="30" cy="28" r="15" fill="#f472b6" stroke="#be185d" stroke-width="2.5"/><circle cx="70" cy="28" r="15" fill="#f472b6" stroke="#be185d" stroke-width="2.5"/>' +
            '<circle cx="50" cy="46" r="22" fill="#ffffff" stroke="#be185d" stroke-width="3"/>' +
            '<rect x="46" y="10" width="8" height="18" rx="2.5" fill="#22c55e" stroke="#14532d" stroke-width="1.8"/><rect x="41" y="15" width="18" height="8" rx="2.5" fill="#22c55e" stroke="#14532d" stroke-width="1.8"/>' +
            '<circle cx="42" cy="45" r="3.5" fill="#0f172a"/><circle cx="58" cy="45" r="3.5" fill="#0f172a"/><path d="M43,55 Q50,61 57,55" fill="none" stroke="#be185d" stroke-width="2.6" stroke-linecap="round"/>',

        // 14. Kunang-Kunang Medis — Tabib Udara Lentera Area Heal
        medic_firefly:
            '<circle cx="50" cy="64" r="28" fill="rgba(134,239,172,0.34)"/>' +
            '<ellipse cx="20" cy="36" rx="16" ry="8" transform="rotate(-24 20 36)" fill="#fef9c3" stroke="#ca8a04" stroke-width="2.2"/>' +
            '<ellipse cx="80" cy="36" rx="16" ry="8" transform="rotate(24 80 36)" fill="#fef9c3" stroke="#ca8a04" stroke-width="2.2"/>' +
            '<circle cx="50" cy="64" r="18" fill="#4ade80" stroke="#15803d" stroke-width="3"/>' +
            '<rect x="47" y="56" width="6" height="16" rx="2" fill="#ffffff"/><rect x="42" y="61" width="16" height="6" rx="2" fill="#ffffff"/>' +
            '<circle cx="50" cy="36" r="18" fill="#f59e0b" stroke="#78350f" stroke-width="3"/>' +
            '<circle cx="43" cy="35" r="3.5" fill="#0f172a"/><circle cx="57" cy="35" r="3.5" fill="#0f172a"/>',

        // 15. Jamur Bom Spora — Pelari Bom Berbahaya dengan Sumbu Api Menyala
        bomb_puffball: sh + boots("#3b0764", "#0f172a") +
            '<path d="M50,22 Q62,6 76,14" fill="none" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>' +
            '<circle cx="77" cy="14" r="8" fill="#ef4444"/><circle cx="77" cy="14" r="4" fill="#fef08a"/>' +
            '<circle cx="50" cy="50" r="28" fill="#7e22ce" stroke="#2e1065" stroke-width="3.2"/>' +
            '<circle cx="34" cy="36" r="5" fill="#d8b4fe"/><circle cx="68" cy="60" r="5" fill="#d8b4fe"/>' +
            eyesFierce(48, "#fde047") + grin(59),

        // 16. Trenggiling Bor — Ksatria Sisik Perunggu dengan Bor Baja Raksasa
        pangolin_drill: sh + boots("#78350f", "#451a03") +
            '<ellipse cx="44" cy="50" rx="28" ry="26" fill="#b45309" stroke="#451a03" stroke-width="3.2"/>' +
            '<path d="M22,42 Q44,32 62,42 M20,56 Q44,46 64,56" fill="none" stroke="#fde68a" stroke-width="2.6"/>' +
            '<!-- Mata Bor Baja Spiral -->' +
            '<polygon points="62,36 96,52 62,68" fill="#cbd5e1" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>' +
            '<line x1="70" y1="40" x2="70" y2="64" stroke="#475569" stroke-width="2.4"/><line x1="80" y1="45" x2="80" y2="59" stroke="#475569" stroke-width="2.4"/>' +
            eyesFierce(44, "#0f172a"),

        // 17. Penembak Polong — Sniper Teropong dengan Laras Polong Panjang
        venus_sniper: sh + boots("#065f46", "#022c22") +
            '<ellipse cx="44" cy="50" rx="23" ry="26" fill="#10b981" stroke="#064e3b" stroke-width="3.2"/>' +
            '<rect x="52" y="38" width="42" height="12" rx="6" fill="#047857" stroke="#022c22" stroke-width="2.8"/>' +
            '<rect x="58" y="29" width="16" height="8" rx="3" fill="#334155" stroke="#0f172a" stroke-width="2"/>' +
            '<circle cx="74" cy="33" r="3" fill="#ef4444"/>' +
            eyesFierce(44, "#fde047"),

        // 18. Bunglon Pelontar — Artileri Bunglon Biru dengan Meriam Lidah Plasma
        chameleon_art: sh + boots("#0369a1", "#0c4a6e") +
            '<path d="M26,64 C10,64 10,44 22,44 C26,44 26,52 20,52" fill="none" stroke="#0284c7" stroke-width="7" stroke-linecap="round"/>' +
            '<ellipse cx="48" cy="52" rx="26" ry="24" fill="#0ea5e9" stroke="#0c4a6e" stroke-width="3.2"/>' +
            '<polygon points="34,28 48,14 62,28" fill="#38bdf8" stroke="#0c4a6e" stroke-width="2.6"/>' +
            '<path d="M64,56 L92,50" stroke="#f43f5e" stroke-width="6" stroke-linecap="round"/><circle cx="92" cy="50" r="6" fill="#38bdf8" stroke="#ffffff" stroke-width="2"/>' +
            eyesFierce(44, "#facc15"),

        // 19. Balon Spora Raksasa — Zeppelin Spora Ungu Pembawa Keranjang Bom
        spore_balloon:
            '<circle cx="50" cy="34" r="28" fill="#9333ea" stroke="#3b0764" stroke-width="3.2"/>' +
            '<path d="M36,10 Q50,34 36,58 M64,10 Q50,34 64,58" fill="none" stroke="#c084fc" stroke-width="2.2" opacity="0.65"/>' +
            '<line x1="36" y1="60" x2="40" y2="74" stroke="#78350f" stroke-width="2.8"/><line x1="64" y1="60" x2="60" y2="74" stroke="#78350f" stroke-width="2.8"/>' +
            '<rect x="34" y="72" width="32" height="18" rx="5" fill="#b45309" stroke="#451a03" stroke-width="2.8"/>' +
            '<circle cx="44" cy="70" r="6" fill="#0f172a"/><circle cx="56" cy="70" r="6" fill="#0f172a"/>' +
            eyesFierce(34, "#fde047"),

        // 20. Kelelawar Bom — Bomber Udara Cepat Bersayap Lebar + Bom Plasma
        bat_bomber:
            '<path d="M50,42 L4,18 L14,48 L34,54 Z M50,42 L96,18 L86,48 L66,54 Z" fill="#4c1d95" stroke="#1e1b4b" stroke-width="3" stroke-linejoin="round"/>' +
            '<ellipse cx="50" cy="46" rx="19" ry="22" fill="#6d28d9" stroke="#1e1b4b" stroke-width="3"/>' +
            '<polygon points="36,28 32,10 44,24 M64,28 68,10 56,24" fill="#4c1d95" stroke="#1e1b4b" stroke-width="2.4"/>' +
            '<circle cx="50" cy="74" r="11" fill="#c084fc" stroke="#3b0764" stroke-width="2.6"/><circle cx="47" cy="71" r="3" fill="#ffffff"/>' +
            eyesFierce(44, "#fde047"),

        // 21. Naga Bio-Mini — Naga Api Bersayap Emas & Tanduk Tajam
        bio_drake:
            '<path d="M26,44 L4,18 L14,54 Z M74,44 L96,18 L86,54 Z" fill="#facc15" stroke="#9a3412" stroke-width="2.8" stroke-linejoin="round"/>' +
            '<ellipse cx="50" cy="52" rx="24" ry="26" fill="#f97316" stroke="#7c2d12" stroke-width="3.2"/>' +
            '<ellipse cx="50" cy="60" rx="14" ry="14" fill="#fef08a"/>' +
            '<polygon points="34,28 24,10 42,22 M66,28 76,10 58,22" fill="#fde047" stroke="#9a3412" stroke-width="2.4"/>' +
            eyesFierce(42, "#dc2626") + grin(54),

        // 22. Garuda Klorofil — Boss Udara Legendaris Bersayap Surya & Mahkota Api
        phoenix_flora:
            '<circle cx="50" cy="46" r="44" fill="rgba(250,204,21,0.28)"/>' +
            '<path d="M44,48 L2,14 L18,36 L4,58 L34,62 Z M56,48 L98,14 L82,36 L96,58 L66,62 Z" fill="#f59e0b" stroke="#7c2d12" stroke-width="2.8" stroke-linejoin="round"/>' +
            '<ellipse cx="50" cy="50" rx="23" ry="25" fill="#dc2626" stroke="#450a0a" stroke-width="3.2"/>' +
            '<polygon points="36,26 44,6 50,18 56,6 64,26" fill="#fde047" stroke="#92400e" stroke-width="2.2"/>' +
            '<polygon points="44,50 56,50 50,62" fill="#facc15" stroke="#78350f" stroke-width="2"/>' +
            eyesFierce(41, "#fef08a"),

        // 23. Badak Lumut Golem — Mega Tank Batu Berlumut & Cula Baja
        rhino_moss: sh + boots("#334155", "#0f172a") +
            '<rect x="14" y="24" width="72" height="52" rx="16" fill="#64748b" stroke="#0f172a" stroke-width="3.6"/>' +
            '<path d="M18,30 Q50,12 82,30 Q68,38 50,34 Q32,38 18,30 Z" fill="#22c55e" stroke="#14532d" stroke-width="2.6"/>' +
            '<polygon points="40,56 60,56 50,26" fill="#fef3c7" stroke="#78350f" stroke-width="3" stroke-linejoin="round"/>' +
            '<rect x="20" y="64" width="60" height="8" rx="3" fill="#475569"/>' +
            eyesFierce(48, "#38bdf8"),

        // 24. Hiu Darat Titan — Predator Elit Bersirip Tajam & Rahang Bergigi
        land_shark: sh + boots("#0c4a6e", "#0f172a") +
            '<polygon points="50,4 34,28 66,28" fill="#0369a1" stroke="#082f49" stroke-width="3" stroke-linejoin="round"/>' +
            '<ellipse cx="50" cy="50" rx="28" ry="27" fill="#0284c7" stroke="#082f49" stroke-width="3.4"/>' +
            '<ellipse cx="50" cy="60" rx="20" ry="14" fill="#f8fafc"/>' +
            '<path d="M32,54 L38,63 L44,54 L50,63 L56,54 L62,63 L68,54" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/>' +
            '<path d="M18,52 L8,42 L14,62 Z M82,52 L92,42 L86,62 Z" fill="#0369a1" stroke="#082f49" stroke-width="2.4"/>' +
            eyesFierce(41, "#ef4444")
    };

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="' + sz + '" height="' + sz + '">' + (map[unitId] || map.fungi_brawler) + '</svg>';
};

window.ambilSpriteCastle = function(cacheKey, svgBuilderFn) {
    let hit = window._castleSpriteCache[cacheKey];
    if (hit) return hit;
    let img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgBuilderFn());
    window._castleSpriteCache[cacheKey] = img;
    return img;
};

// =========================================================================
// 9. SCENERY HIASAN SEKELILING PETA 50x40 (6 TEMA KASTIL)
// =========================================================================
window.bangunSVGSceneryTemaCastle = function(themeId) {
    let t = window.ambilTemaCastleAktif(themeId);
    let baseBg =
        '<defs><radialGradient id="mcScBg" cx="50%" cy="50%" r="65%">' +
            '<stop offset="0%" stop-color="' + t.bg1 + '"/>' +
            '<stop offset="60%" stop-color="' + t.bg2 + '"/>' +
            '<stop offset="100%" stop-color="' + t.bg3 + '"/>' +
        '</radialGradient></defs>' +
        '<rect width="1600" height="1280" fill="url(#mcScBg)"/>';

    let edgePts = [
        [95,95,1.2],[190,75,1.0],[330,85,1.1],[490,70,1.0],[660,80,1.2],[840,72,1.0],[1020,82,1.15],[1210,75,1.05],[1380,88,1.2],[1505,105,1.15],
        [90,260,1.1],[145,420,1.0],[82,590,1.2],[148,760,1.05],[92,930,1.15],[152,1110,1.2],
        [1510,275,1.15],[1450,450,1.0],[1520,620,1.2],[1460,800,1.05],[1515,965,1.15],[1455,1135,1.2],
        [320,1185,1.1],[520,1195,1.0],[1080,1195,1.05],[1270,1185,1.15]
    ];

    let pineCluster = function(pts, col1, col2, snowCap) {
        return pts.map(function(p) {
            return '<g transform="translate(' + p[0] + ',' + p[1] + ') scale(' + p[2] + ')"><ellipse cx="0" cy="24" rx="22" ry="7" fill="rgba(0,0,0,0.22)"/><rect x="-5" y="8" width="10" height="16" fill="#5c3210"/><polygon points="0,-32 -24,6 24,6" fill="' + col1 + '" stroke="rgba(0,0,0,0.28)" stroke-width="2"/><polygon points="0,-16 -28,16 28,16" fill="' + col2 + '" stroke="rgba(0,0,0,0.28)" stroke-width="2"/>' + (snowCap ? '<polygon points="0,-32 -11,-14 11,-14" fill="#ffffff" opacity="0.9"/>' : '') + '</g>';
        }).join('');
    };

    let decor = "";
    if (themeId === "volcano") {
        decor = '<path d="M0,1040 Q140,1090 215,1280 L80,1280 Q40,1150 0,1130 Z" fill="#f97316" opacity="0.88"/><path d="M0,1065 Q125,1105 180,1280 L125,1280 Q75,1140 0,1110 Z" fill="#fde047" opacity="0.85"/><ellipse cx="800" cy="1185" rx="160" ry="38" fill="#ea580c" stroke="#431407" stroke-width="6"/><ellipse cx="800" cy="1185" rx="115" ry="22" fill="#facc15" opacity="0.82"/>' +
            edgePts.map(function(p) { return '<g transform="translate(' + p[0] + ',' + p[1] + ') scale(' + p[2] + ')"><polygon points="0,-32 -22,18 22,18" fill="#1c1917" stroke="#f97316" stroke-width="2.5"/><polygon points="-16,-8 -30,18 -4,18" fill="#44403c"/></g>'; }).join('');
    } else if (themeId === "tundra") {
        decor = '<ellipse cx="145" cy="1140" rx="140" ry="62" fill="#38bdf8" stroke="#ffffff" stroke-width="6"/><ellipse cx="800" cy="1195" rx="170" ry="34" fill="#f8fafc" stroke="#93c5fd" stroke-width="4"/>' + pineCluster(edgePts, "#0369a1", "#0c4a6e", true);
    } else if (themeId === "desert") {
        decor = '<ellipse cx="145" cy="1150" rx="135" ry="56" fill="#0ea5e9" stroke="#fef3c7" stroke-width="8"/><polygon points="1415,150 1485,42 1555,150" fill="#d97706" stroke="#78350f" stroke-width="3.5"/><polygon points="720,1235 800,1135 880,1235" fill="#d97706" stroke="#78350f" stroke-width="3"/>' +
            edgePts.map(function(p, i) {
                return i % 2 === 0
                    ? '<g transform="translate(' + p[0] + ',' + p[1] + ') scale(' + p[2] + ')"><path d="M0,22 Q-6,-4 -2,-22" stroke="#92400e" stroke-width="8" fill="none"/><path d="M-2,-20 Q-26,-26 -30,-8 M-2,-20 Q22,-26 28,-8 M-2,-20 Q-16,-38 0,-42" stroke="#16a34a" stroke-width="7" fill="none" stroke-linecap="round"/></g>'
                    : '<g transform="translate(' + p[0] + ',' + p[1] + ') scale(' + (p[2] * 0.9) + ')"><rect x="-7" y="-22" width="14" height="38" rx="7" fill="#15803d" stroke="#052e16" stroke-width="2"/></g>';
            }).join('');
    } else if (themeId === "neon") {
        decor = '<path d="M0,1080 Q150,1120 225,1280 L110,1280 Q60,1170 0,1150 Z" fill="#06b6d4" opacity="0.65"/><ellipse cx="800" cy="1190" rx="145" ry="30" fill="rgba(56,189,248,0.35)" stroke="#22d3ee" stroke-width="3"/>' +
            edgePts.map(function(p, i) { let col = i % 3 === 0 ? "#22d3ee" : (i % 3 === 1 ? "#e879f9" : "#4ade80"); return '<g transform="translate(' + p[0] + ',' + p[1] + ') scale(' + p[2] + ')"><circle cx="0" cy="-6" r="24" fill="' + col + '" opacity="0.2"/><rect x="-5" y="0" width="10" height="20" rx="4" fill="#cbd5e1"/><path d="M-22,2 C-22,-22 22,-22 22,2 Z" fill="' + col + '" stroke="#ffffff" stroke-width="2"/></g>'; }).join('');
    } else if (themeId === "sakura") {
        decor = '<ellipse cx="145" cy="1135" rx="130" ry="55" fill="#38bdf8" stroke="#94a3b8" stroke-width="6"/><g transform="translate(800,1180)"><rect x="-46" y="-42" width="12" height="72" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/><rect x="34" y="-42" width="12" height="72" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/><path d="M-68,-44 Q0,-56 68,-44 L62,-32 Q0,-40 -62,-32 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/></g>' +
            edgePts.map(function(p) { return '<g transform="translate(' + p[0] + ',' + p[1] + ') scale(' + p[2] + ')"><rect x="-6" y="4" width="12" height="20" fill="#78350f"/><circle cx="-12" cy="-6" r="18" fill="#f472b6"/><circle cx="12" cy="-6" r="18" fill="#ec4899"/><circle cx="0" cy="-16" r="20" fill="#fbcfe8"/></g>'; }).join('');
    } else {
        decor = '<path d="M0,1030 Q145,1075 215,1280 L85,1280 Q40,1140 0,1110 Z" fill="#38bdf8" stroke="#fde68a" stroke-width="10"/><g transform="translate(800,1180)" fill="#cbd5e1" stroke="#64748b" stroke-width="2.5"><rect x="-42" y="-75" width="84" height="26" rx="8"/><rect x="-48" y="-42" width="96" height="28" rx="8"/><rect x="-54" y="-6" width="108" height="30" rx="8"/></g>' + pineCluster(edgePts, "#2e7d32", "#1b5e20", false);
    }

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1280" width="1600" height="1280" class="mc2-scenery-svg">' + baseBg + decor + '</svg>';
};

// =========================================================================
// 10. KAMERA PINCH-IN/OUT & PAN ALA COC + MODAL UTAMA + SYNC CLOUD-FIRST
// =========================================================================
window.ambilTitikLokalViewportCastle = function(clientX, clientY) {
    let vp = document.getElementById("mc2-village-viewport");
    if (!vp) return { lx: clientX, ly: clientY };
    let rect = vp.getBoundingClientRect();
    let isRot = document.body.classList.contains("world-force-rotated");
    return {
        lx: isRot ? (clientY - rect.top) : (clientX - rect.left),
        ly: isRot ? (rect.right - clientX) : (clientY - rect.top)
    };
};

window.terapkanTransformKameraCastle = function(resetCenter) {
    let vp = document.getElementById("mc2-village-viewport");
    let stage = document.getElementById("mc2-camera-stage");
    if (!vp || !stage) return;

    let vpW = vp.clientWidth || 960;
    let vpH = vp.clientHeight || 600;
    let stW = window._mc2StageDim.w;
    let stH = window._mc2StageDim.h;
    let cam = window._castleCam;

    let minScale = Math.max(0.42, Math.min(vpW / stW, vpH / stH) * 0.96);
    let maxScale = 2.35;

    if (resetCenter || !cam.initialized) {
        cam.scale = Math.max(minScale, Math.min(1.05, Math.min(vpW / 1220, vpH / 980)));
        cam.x = (vpW - stW * cam.scale) / 2;
        cam.y = (vpH - stH * cam.scale) / 2;
        cam.initialized = true;
    }

    cam.scale = Math.max(minScale, Math.min(maxScale, cam.scale));

    let scaledW = stW * cam.scale;
    let scaledH = stH * cam.scale;
    cam.x = scaledW <= vpW ? (vpW - scaledW) / 2 : Math.min(0, Math.max(vpW - scaledW, cam.x));
    cam.y = scaledH <= vpH ? (vpH - scaledH) / 2 : Math.min(0, Math.max(vpH - scaledH, cam.y));

    stage.style.transform = "translate3d(" + cam.x.toFixed(1) + "px, " + cam.y.toFixed(1) + "px, 0) scale(" + cam.scale.toFixed(4) + ")";
};

window.pastikanModalMyCastleAda = function() {
    window.pasangCssMyCastleV10();
    let oldM = document.getElementById("modal-my-castle");
    if (oldM && oldM.getAttribute("data-v10") !== "1") { oldM.remove(); oldM = null; }
    if (oldM) return;

    let modal = document.createElement("div");
    modal.id = "modal-my-castle";
    modal.className = "modal-overlay";
    modal.setAttribute("data-v10", "1");
    modal.onclick = function(e) { if (e.target === modal) window.tutupModalMyCastle(); };
    modal.innerHTML = '<div id="mc2-modal-root" class="modal-box mc2-modal-box"></div>';
    document.body.appendChild(modal);
};

window.tampilkanToastCastle = function(msg) {
    let el = document.getElementById("mc2-toast-box");
    if (!el) return;
    el.innerHTML = msg;
    el.style.display = "block";
    clearTimeout(window._mc2ToastT);
    window._mc2ToastT = setTimeout(function() { if (el) el.style.display = "none"; }, 2600);
};

// --- MONITOR REAL-TIME FPS, PING JARINGAN, AKUN LOGIN, & MODE RINGAN ---
window._castlePerf = {
    fps: 60, pingMs: null, online: navigator.onLine !== false,
    lowFx: false, rafId: null, pingTimer: null,
    frames: 0, lastSampleMs: 0, lowFpsStreak: 0
};

window.ambilLabelAkunLoginCastle = function() {
    let rawU = String(sessionStorage.getItem("username") || "Tamu").trim();
    let lb = (typeof window.pastikanStrukturDualXPDanPet === "function") ? window.pastikanStrukturDualXPDanPet(rawU) : null;
    let nama = (lb && (lb.namaPanggilan || lb.namaLengkap)) ? String(lb.namaPanggilan || lb.namaLengkap).split(" ")[0] : rawU;
    return nama.slice(0, 14);
};

window.bangunHTMLBadgePerformaCastle = function() {
    let pf = window._castlePerf;
    let fpsCol = pf.fps >= 48 ? "#4ade80" : (pf.fps >= 28 ? "#facc15" : "#f87171");
    let netCol = !pf.online ? "#f87171" : (pf.pingMs === null ? "#94a3b8" : (pf.pingMs <= 120 ? "#4ade80" : (pf.pingMs <= 260 ? "#facc15" : "#f87171")));
    let netTxt = !pf.online ? "Offline" : (pf.pingMs === null ? "..." : (pf.pingMs + "ms"));
    let modeTxt = pf.lowFx ? "⚡Ringan" : "✨HD";

    return '<button type="button" id="mc2-perf-pill" class="mc2-perf-pill" onpointerdown="event.stopPropagation();" onclick="event.stopPropagation(); window.toggleModeRinganCastle();" title="Klik untuk ganti Mode Ringan (anti-lag) / HD">' +
        '<span style="color:#7dd3fc;">👤 ' + window.ambilLabelAkunLoginCastle() + '</span>' +
        '<span style="opacity:0.4;">|</span>' +
        '<span id="mc2-perf-fps" style="color:' + fpsCol + ';">● ' + pf.fps + ' FPS</span>' +
        '<span style="opacity:0.4;">|</span>' +
        '<span id="mc2-perf-net" style="color:' + netCol + ';">📶 ' + netTxt + '</span>' +
        '<span style="opacity:0.4;">|</span>' +
        '<span id="mc2-perf-fx" style="color:#fde047;">' + modeTxt + '</span>' +
    '</button>';
};

window.perbaruiTampilanBadgePerformaCastle = function() {
    let pf = window._castlePerf;
    let fpsEl = document.getElementById("mc2-perf-fps");
    let netEl = document.getElementById("mc2-perf-net");
    let fxEl = document.getElementById("mc2-perf-fx");
    if (fpsEl) {
        fpsEl.style.color = pf.fps >= 48 ? "#4ade80" : (pf.fps >= 28 ? "#facc15" : "#f87171");
        fpsEl.textContent = "● " + pf.fps + " FPS";
    }
    if (netEl) {
        netEl.style.color = !pf.online ? "#f87171" : (pf.pingMs === null ? "#94a3b8" : (pf.pingMs <= 120 ? "#4ade80" : (pf.pingMs <= 260 ? "#facc15" : "#f87171")));
        netEl.textContent = "📶 " + (!pf.online ? "Offline" : (pf.pingMs === null ? "..." : (pf.pingMs + "ms")));
    }
    if (fxEl) fxEl.textContent = pf.lowFx ? "⚡Ringan" : "✨HD";
};

window.toggleModeRinganCastle = function(forceVal) {
    let pf = window._castlePerf;
    pf.lowFx = (typeof forceVal === "boolean") ? forceVal : !pf.lowFx;
    document.body.classList.toggle("mc2-low-fx", pf.lowFx);
    window.perbaruiTampilanBadgePerformaCastle();
    window.tampilkanToastCastle(pf.lowFx ? "⚡ Mode Ringan aktif (efek disederhanakan agar lebih smooth)." : "✨ Mode HD aktif.");
};

window.ukurPingJaringanCastle = function() {
    let pf = window._castlePerf;
    pf.online = navigator.onLine !== false;
    if (!pf.online) { pf.pingMs = null; window.perbaruiTampilanBadgePerformaCastle(); return; }

    let t0 = performance.now();
    let ctrl = (typeof AbortController === "function") ? new AbortController() : null;
    let toId = ctrl ? setTimeout(function() { ctrl.abort(); }, 4000) : null;

    fetch("https://www.gstatic.com/generate_204?t=" + Date.now(), {
        mode: "no-cors", cache: "no-store", signal: ctrl ? ctrl.signal : undefined
    }).then(function() {
        if (toId) clearTimeout(toId);
        pf.online = true;
        pf.pingMs = Math.max(1, Math.round(performance.now() - t0));
        window.perbaruiTampilanBadgePerformaCastle();
    }).catch(function() {
        if (toId) clearTimeout(toId);
        let conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        if (conn && typeof conn.rtt === "number" && conn.rtt > 0) {
            pf.online = true;
            pf.pingMs = Math.round(conn.rtt);
        } else {
            pf.online = navigator.onLine !== false;
            pf.pingMs = pf.online ? 999 : null;
        }
        window.perbaruiTampilanBadgePerformaCastle();
    });
};

window.mulaiMonitorPerformaCastle = function() {
    window.hentikanMonitorPerformaCastle();
    let pf = window._castlePerf;
    pf.frames = 0;
    pf.lastSampleMs = performance.now();
    pf.lowFpsStreak = 0;
    document.body.classList.toggle("mc2-low-fx", Boolean(pf.lowFx));

    function tickFps(nowMs) {
        if (!window.isMyCastleModalOpen) { pf.rafId = null; return; }
        pf.frames++;
        let elapsed = nowMs - pf.lastSampleMs;
        if (elapsed >= 650) {
            pf.fps = Math.min(120, Math.round((pf.frames * 1000) / elapsed));
            pf.frames = 0;
            pf.lastSampleMs = nowMs;
            window.perbaruiTampilanBadgePerformaCastle();

            // Otomatis aktifkan Mode Ringan jika FPS turun di bawah 26 selama 3 detik berturut-turut
            if (pf.fps < 26 && !pf.lowFx && !document.hidden) {
                pf.lowFpsStreak++;
                if (pf.lowFpsStreak >= 5) {
                    pf.lowFpsStreak = 0;
                    window.toggleModeRinganCastle(true);
                }
            } else {
                pf.lowFpsStreak = 0;
            }
        }
        pf.rafId = requestAnimationFrame(tickFps);
    }

    pf.rafId = requestAnimationFrame(tickFps);
    window.ukurPingJaringanCastle();
    pf.pingTimer = setInterval(window.ukurPingJaringanCastle, 6000);
};

window.hentikanMonitorPerformaCastle = function() {
    let pf = window._castlePerf;
    if (pf.rafId) { cancelAnimationFrame(pf.rafId); pf.rafId = null; }
    if (pf.pingTimer) { clearInterval(pf.pingTimer); pf.pingTimer = null; }
};

window.tickTimerUpgradeDesaCastle = function() {
    if (!window.isMyCastleModalOpen || window._castleBattle || document.hidden) return;
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let cd = lb.myWorldData.castleData;

    if (window.prosesSelesaiUpgradeCastle(lb)) {
        window.renderMyCastleUI(true);
        window.tampilkanToastCastle("🎉 Proses upgrade / riset selesai!");
        return;
    }

    let now = Date.now();
    (cd.buildings || []).forEach(function(b) {
        if (!b || !b.upgrading) return;
        let rem = Math.max(0, Number(b.upgrading.endAt) - now);
        let pill = document.querySelector('[data-mc2-timer="' + b.uid + '"]');
        if (pill) pill.textContent = "⏳ " + window.formatTimerCastle(rem);
        if (window.selectedCastleBldgUid === b.uid) {
            let actSub = document.getElementById("mc2-act-upg-rem");
            let actAtp = document.getElementById("mc2-act-atp-cost");
            if (actSub) actSub.textContent = "Upgrade ke Lv." + b.upgrading.targetLv + " • Sisa " + window.formatTimerCastle(rem);
            if (actAtp) actAtp.textContent = window.hitungBiayaATPBypassBangunan(b).toLocaleString("id-ID");
        }
    });

    if (cd.activeResearch) {
        let remR = Math.max(0, Number(cd.activeResearch.endAt) - now);
        let rPill = document.getElementById("mc2-lab-res-timer");
        let rAtp = document.getElementById("mc2-lab-res-atp");
        let mapPill = document.querySelector('[data-mc2-lab-timer="1"]');
        if (rPill) rPill.textContent = window.formatTimerCastle(remR);
        if (rAtp) rAtp.textContent = window.hitungBiayaATPBypassRiset(cd.activeResearch).toLocaleString("id-ID");
        if (mapPill) mapPill.textContent = "🧪 " + window.formatTimerCastle(remR);
    }

    (cd.buildings || []).forEach(function(b) {
        if (!b || b.type !== "photon_collector" || b.upgrading) return;
        let info = window.hitungFotonSiapKolektor(b);
        let bub = document.querySelector('[data-mc2-col-uid="' + b.uid + '"]');
        if (bub) {
            bub.textContent = info.full ? ("☀️ PENUH (" + info.ready + ")") : ("☀️ +" + info.ready);
            bub.classList.toggle("is-full", info.full);
            bub.style.display = info.ready > 0 ? "block" : "none";
        }
        if (window.selectedCastleBldgUid === b.uid) {
            let actClaim = document.getElementById("mc2-act-claim-val");
            if (actClaim) actClaim.textContent = info.ready + "/" + info.cap;
        }
    });
};

window.bukaModalMyCastle = function(initialDrawer) {
    let stat = sessionStorage.getItem("statusLogin");
    if (stat !== "siswa" && stat !== "admin") {
        alert("🔒 Silakan login menggunakan akun Siswa terlebih dahulu untuk masuk ke My Castle!");
        return;
    }

    let rawU = sessionStorage.getItem("username") || "";
    let cleanKey = (typeof window.normalisasiKeySiswaPet === "function") ? window.normalisasiKeySiswaPet(rawU) : rawU.trim().toLowerCase();
    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();

    window.castleVisitTargetKey = "";
    window.castleReturnToLeaderboard = false;
    window.pastikanModalMyCastleAda();
    let lb = window.pastikanDataV9Expansion(rawU);

    let localBak = null;
    try {
        let rawB = localStorage.getItem(window.ambilKeyBackupCastle(cleanKey));
        if (rawB) localBak = JSON.parse(rawB);
    } catch (e) {}

    let memCd = (lb && lb.myWorldData && lb.myWorldData.castleData) ? lb.myWorldData.castleData : null;
    let bestPre = window.pilihDataCastleTerbaik(memCd, localBak, window._mcCastleGoodCache[cleanKey]);
    if (bestPre && lb && lb.myWorldData) {
        lb.myWorldData.castleData = bestPre;
        window.pastikanStrukturCastleData(lb.myWorldData);
    }
    window.prosesSelesaiUpgradeCastle(lb);

    window.hentikanLoopBattleCastle();
    window.isMyCastleModalOpen = true;
    window.castleDrawerMode = initialDrawer || "";
    window.selectedCastleBldgUid = "";
    window.selectedCastleWallRowUids = [];
    window._castleBattle = null;
    window._castleDragState = null;
    window._castleCam.initialized = false;
    window._mc2Pointers.clear();
    window._mc2Pinch.active = false;
    window._mc2Pan.active = false;

    window.renderMyCastleUI(false);
    window.mulaiMonitorPerformaCastle();
    clearInterval(window._castleVillageTimer);
    window._castleVillageTimer = setInterval(window.tickTimerUpgradeDesaCastle, 1000);

    let modal = document.getElementById("modal-my-castle");
    if (typeof window.bukaModal === "function") window.bukaModal("modal-my-castle");
    else if (modal) modal.style.display = "flex";
    if (modal && typeof window.angkatKeLapisanTeratas === "function") window.angkatKeLapisanTeratas(modal);
    if (typeof window.aktifkanLandscapeFullscreenMyWorld === "function") window.aktifkanLandscapeFullscreenMyWorld();
    requestAnimationFrame(function() { window.terapkanTransformKameraCastle(true); });

    // Cloud-First Sync agar data siswa tidak pernah kereset
    if (!window.apakahAdminCastle() && cleanKey && typeof window.bacaDataRestFirebase === "function") {
        window.bacaDataRestFirebase("data_guru/" + guru + "/leaderboard_siswa/" + cleanKey + "/myWorldData/castleData", function(cloudVal) {
            let lbNow = window.pastikanDataV9Expansion(rawU);
            if (!lbNow || !lbNow.myWorldData) return;
            let best = window.pilihDataCastleTerbaik(cloudVal, lbNow.myWorldData.castleData, localBak);
            if (best) {
                lbNow.myWorldData.castleData = best;
                window.pastikanStrukturCastleData(lbNow.myWorldData);
                window.prosesSelesaiUpgradeCastle(lbNow);
                window._mcCastleGoodCache[cleanKey] = JSON.parse(JSON.stringify(lbNow.myWorldData.castleData));
                window.simpanCastleDataAman(lbNow);
                if (window.isMyCastleModalOpen && !window._castleBattle && !window.castleVisitTargetKey) window.renderMyCastleUI(true);
            }
        }, null, { forceRefresh: true, ttlMs: 0 });
    }
};

window.tutupModalMyCastle = function() {
    let backLb = Boolean(window.castleVisitTargetKey && window.castleReturnToLeaderboard);
    window.castleVisitTargetKey = "";
    window.castleReturnToLeaderboard = false;
    window.hentikanLoopBattleCastle();
    window.hentikanMonitorPerformaCastle();
    window.batalkanDragBangunanCastle();
    clearInterval(window._castleVillageTimer);
    window._castleVillageTimer = null;
    window.isMyCastleModalOpen = false;
    window.castleDrawerMode = "";
    window.selectedCastleWallRowUids = [];
    window._castleBattle = null;
    window._mc2Pointers.clear();
    window._mc2Pinch.active = false;
    window._mc2Pan.active = false;

    let rootEl = document.getElementById("mc2-modal-root");
    if (rootEl) rootEl.removeAttribute("data-mc2-mode");
    if (typeof window.tutupModal === "function") window.tutupModal("modal-my-castle");
    else { let m = document.getElementById("modal-my-castle"); if (m) m.style.display = "none"; }

    if (backLb) {
        window.bukaModalLeaderboardCastle(false);
        return;
    }
    if (window.myWorldState && window.myWorldState.openedFromHub) {
        window.kembaliKeLahanUtamaDariZona();
    } else if (typeof window.apakahSesiWorldAktif === "function" && !window.apakahSesiWorldAktif() && typeof window.nonaktifkanLandscapeFullscreenMyWorld === "function") {
        window.nonaktifkanLandscapeFullscreenMyWorld();
    }
};

// =========================================================================
// 11. RENDER DESA 50x40 (SELF & VISIT) + DRAG 0,3d (1 BANGUNAN / 1 BARIS PAGAR)
// =========================================================================
window.sinkronkanSeleksiBoardCastle = function(cd) {
    let board = document.getElementById("mc2-board-50x40");
    if (!board || !cd) return;
    let rowSet = new Set(window.selectedCastleWallRowUids || []);
    let selUid = window.selectedCastleBldgUid || "";

    board.querySelectorAll(".mc2-bldg-node.is-selected, .mc2-bldg-node.is-row-selected").forEach(function(el) {
        let id = el.id.replace("mc2-bldg-", "");
        if (id !== selUid) {
            el.classList.remove("is-selected");
            let oldRing = el.querySelector(":scope > .mc2-range-ring");
            if (oldRing) oldRing.remove();
        }
        if (!rowSet.has(id)) el.classList.remove("is-row-selected");
    });

    if (selUid) {
        let selEl = document.getElementById("mc2-bldg-" + selUid);
        if (selEl) {
            selEl.classList.add("is-selected");
            let bObj = (cd.buildings || []).find(function(b) { return b && b.uid === selUid; });
            let cfg = bObj ? window.MY_CASTLE_BUILDINGS[bObj.type] : null;
            if (cfg && cfg.range > 0 && !selEl.querySelector(":scope > .mc2-range-ring")) {
                let sz = window.ambilUkuranBangunanCastle(bObj.type);
                let ring = document.createElement("div");
                ring.className = "mc2-range-ring" + (cfg.targetMode === "air" ? " is-air" : "");
                ring.style.width = (((cfg.range * 2) / sz.w) * 100).toFixed(1) + "%";
                ring.style.height = (((cfg.range * 2) / sz.h) * 100).toFixed(1) + "%";
                selEl.insertBefore(ring, selEl.firstChild);
            }
        }
    }

    rowSet.forEach(function(uid) {
        let el = document.getElementById("mc2-bldg-" + uid);
        if (el) el.classList.add("is-row-selected");
    });
};

window.perbaruiDrawerCastleTanpaKedip = function(drawerHost, lb, wd, cd) {
    if (!drawerHost) return;
    let mode = window.castleDrawerMode || "";
    if (!mode) {
        if (drawerHost.firstChild) drawerHost.innerHTML = "";
        drawerHost.removeAttribute("data-drawer-key");
        return;
    }

    let curKey = mode + ":" + (mode === "build" ? (window.castleBuildSubTab || "buildings") : "");
    let prevKey = drawerHost.getAttribute("data-drawer-key") || "";
    let prevBody = document.getElementById("mc2-drawer-scroll-body");
    let savedScroll = (prevBody && prevKey === curKey) ? prevBody.scrollTop : 0;

    let rawHtml = window.bangunDrawerOverlayCastle(lb, wd, cd);
    let existingSheet = drawerHost.querySelector(".mc2-sheet");

    if (existingSheet && prevKey) {
        let tmp = document.createElement("div");
        tmp.innerHTML = rawHtml;
        let newSheet = tmp.querySelector(".mc2-sheet");
        if (newSheet) existingSheet.innerHTML = newSheet.innerHTML;
        else drawerHost.innerHTML = rawHtml;
    } else {
        drawerHost.innerHTML = rawHtml;
    }

    drawerHost.setAttribute("data-drawer-key", curKey);
    let curBody = document.getElementById("mc2-drawer-scroll-body");
    if (curBody) curBody.scrollTop = savedScroll;
};

window.renderMyCastleUI = function(preserveCam) {
    let root = document.getElementById("mc2-modal-root");
    if (!root) return;

    if (window._castleBattle) {
        root.setAttribute("data-mc2-mode", "battle");
        window.renderArenaPerangCastleV10(root);
        return;
    }

    // Mode Visit Kastil Teman (Read-Only + Pinch/Pan + Tombol Serang)
    if (window.castleVisitTargetKey && window.leaderboardSiswaData && window.leaderboardSiswaData[window.castleVisitTargetKey]) {
        root.setAttribute("data-mc2-mode", "visit");
        let hostKey = window.castleVisitTargetKey;
        let hostLb = window.leaderboardSiswaData[hostKey];
        let hostCd = window.pastikanStrukturCastleData(hostLb.myWorldData || {});
        let theme = window.ambilTemaCastleAktif(hostCd.activeTheme);
        let g = window.MY_CASTLE_GRID;
        let lg = window.dapatkanLencanaTrofiCastle(hostCd.trophies || 0);
        let hostNama = (hostLb.namaPanggilan || hostLb.namaLengkap || hostKey).trim();
        let shieldRem = Math.max(0, (Number(hostCd.shieldUntil) || 0) - Date.now());

        let wallMap = {};
        hostCd.buildings.forEach(function(b) { if (b.type === "cell_wall") wallMap[b.gx + "," + b.gy] = true; });
        let bldgsHtml = hostCd.buildings.slice().sort(function(a, b) { return (a.gy - b.gy) || (a.gx - b.gx); }).map(function(b) {
            let cfg = window.MY_CASTLE_BUILDINGS[b.type]; if (!cfg) return "";
            let sz = window.ambilUkuranBangunanCastle(b.type);
            let isWall = (b.type === "cell_wall");
            let conn = isWall ? { n: wallMap[b.gx + "," + (b.gy - 1)], s: wallMap[b.gx + "," + (b.gy + 1)], w: wallMap[(b.gx - 1) + "," + b.gy], e: wallMap[(b.gx + 1) + "," + b.gy] } : null;
            let svgSize = sz.w >= 4 ? 90 : (sz.w >= 3 ? 70 : (sz.w >= 2 ? 48 : 26));
            return '<div class="mc2-bldg-node' + (isWall ? ' is-wall' : '') + '" style="left:' + ((b.gx / g.cols) * 100).toFixed(3) + '%; top:' + ((b.gy / g.rows) * 100).toFixed(3) + '%; width:' + ((sz.w / g.cols) * 100).toFixed(3) + '%; height:' + ((sz.h / g.rows) * 100).toFixed(3) + '%; z-index:' + (20 + b.gy * 3) + '; cursor:default;">' +
                '<div class="mc2-bldg-svg-box">' + window.bangunSVGBangunanCastle(b.type, b.level, svgSize, conn) + '</div>' +
                '<span class="mc2-bldg-lv">' + b.level + '</span></div>';
        }).join('');

        let safeHost = hostKey.replace(/'/g, "\\'");
        root.innerHTML =
            '<div id="mc2-village-viewport" class="mc2-village-viewport" style="background:' + theme.bg3 + ';" onpointerdown="window.mulaiPointerViewportCastle(event)">' +
                '<div id="mc2-toast-box" class="mc2-toast"></div>' +
                '<div id="mc2-camera-stage" class="mc2-camera-stage">' +
                    window.bangunSVGSceneryTemaCastle(theme.id) +
                    '<div id="mc2-board-50x40" class="mc2-board-50x40" style="--mc-bdr:' + theme.border + '; --mc-grid:' + theme.gridLine + ';">' + bldgsHtml + '</div>' +
                '</div>' +
                '<div class="mc2-hud-top-left" onpointerdown="event.stopPropagation();">' +
                    '<div class="mc2-pill is-th">👁️ Visit: ' + hostNama + ' (TH Lv.' + (hostCd.thLevel || 1) + ')</div>' +
                    '<div class="mc2-pill">' + lg.ikon + ' ' + lg.nama + ' • 🏆 ' + (hostCd.trophies || 0) + '</div>' +
                    window.bangunHTMLBadgePerformaCastle() +
                '</div>' +
                '<div class="mc2-hud-top-right" onpointerdown="event.stopPropagation();">' +
                    '<button type="button" class="mc2-close-btn" onclick="window.tutupModalMyCastle()" title="Kembali">✕</button>' +
                '</div>' +
                '<div class="mc2-hud-bot-left" onpointerdown="event.stopPropagation();">' +
                    (shieldRem > 0
                        ? '<div class="mc2-pill">🛡️ Sedang Perisai (' + window.formatTimerCastle(shieldRem) + ')</div>'
                        : '<button type="button" class="mc2-attack-fab" onclick="window.castleVisitTargetKey=\'\'; window.mulaiPerangCastle(\'pvp\', \'' + safeHost + '\')"><span style="font-size:28px; line-height:1;">⚔️</span><span>SERANG!</span></button>') +
                '</div>' +
            '</div>';
        window.terapkanTransformKameraCastle(!preserveCam);
        window.ikatWheelPinchCastleViewport();
        return;
    }

    // Mode Desa Milik Sendiri — Update Parsial Tanpa Menghapus DOM (0% Blink / Refresh)
    let uName = sessionStorage.getItem("username");
    let lb = window.pastikanDataV9Expansion(uName);
    if (!lb) return;
    let wd = lb.myWorldData;
    let cd = window.pastikanStrukturCastleData(wd);
    window.prosesSelesaiUpgradeCastle(lb);

    let thObj = cd.buildings.find(function(b) { return b.type === "town_hall"; }) || { level: 1 };
    let bkObj = cd.buildings.find(function(b) { return b.type === "barracks"; }) || { level: 1 };
    cd.thLevel = Number(thObj.level) || 1;
    cd.barracksLevel = Number(bkObj.level) || 1;

    let g = window.MY_CASTLE_GRID;
    let theme = window.ambilTemaCastleAktif(cd.activeTheme);
    let lg = window.dapatkanLencanaTrofiCastle(cd.trophies || 0);
    let curFoton = Math.max(0, Math.round(Number(cd.photon) || 0));
    let maxFoton = window.hitungKapasitasFotonCastle(cd);
    let maxSt = window.MY_WORLD_MAX_STAMINA || 200;
    let maxCap = window.hitungKapasitasKampCastle(cd);
    let usedCap = window.hitungSlotTerpakaiCastle(cd);
    let totalTroops = Object.values(cd.army || {}).reduce(function(a, b) { return a + (Number(b) || 0); }, 0);
    let maxBuilders = Number(cd.builderCount) || 2;
    let busyBuilders = cd.buildings.filter(function(b) { return Boolean(b && b.upgrading); }).length;
    let labLv = window.ambilLevelLabRisetCastle(cd);
    let isAdmin = window.apakahAdminCastle();
    let now = Date.now();
    let remShield = Math.max(0, (Number(cd.shieldUntil) || 0) - now);

    let isSameShell = (
        root.getAttribute("data-mc2-mode") === "village" &&
        Boolean(document.getElementById("mc2-board-50x40")) &&
        Boolean(document.getElementById("mc2-drawer-host"))
    );

    if (!isSameShell) {
        root.setAttribute("data-mc2-mode", "village");
        root.innerHTML =
            '<div id="mc2-village-viewport" class="mc2-village-viewport" style="background:' + theme.bg3 + ';" onpointerdown="window.mulaiPointerViewportCastle(event)">' +
                '<div id="mc2-toast-box" class="mc2-toast"></div>' +
                '<div id="mc2-camera-stage" class="mc2-camera-stage">' +
                    '<div id="mc2-scenery-host" style="position:absolute; inset:0; pointer-events:none; z-index:1;"></div>' +
                    '<div id="mc2-board-50x40" class="mc2-board-50x40"></div>' +
                '</div>' +
                '<div id="mc2-hud-top-left" class="mc2-hud-top-left" onpointerdown="event.stopPropagation();" onclick="event.stopPropagation();">' +
                    '<div id="mc2-hud-tl-info" style="display:flex; flex-direction:column; gap:3px;"></div>' +
                    '<div id="mc2-hud-tl-perf">' + window.bangunHTMLBadgePerformaCastle() + '</div>' +
                '</div>' +
                '<div id="mc2-hud-top-right" class="mc2-hud-top-right" onpointerdown="event.stopPropagation();" onclick="event.stopPropagation();"></div>' +
                '<div id="mc2-action-bar-host"></div>' +
                '<div class="mc2-hud-bot-left" onpointerdown="event.stopPropagation();" onclick="event.stopPropagation();">' +
                    '<button type="button" class="mc2-attack-fab" onclick="window.bukaDrawerCastle(\'attack\')"><span style="font-size:26px; line-height:1;">⚔️</span><span>SERANG!</span></button>' +
                '</div>' +
                '<div id="mc2-hud-bot-right" class="mc2-hud-bot-right" onpointerdown="event.stopPropagation();" onclick="event.stopPropagation();"></div>' +
                '<div id="mc2-drawer-host"></div>' +
            '</div>';
        window.ikatWheelPinchCastleViewport();
    }

    // 1. Update Scenery & Tema HANYA jika tema berubah
    let vpEl = document.getElementById("mc2-village-viewport");
    let sceneryHost = document.getElementById("mc2-scenery-host");
    let boardEl = document.getElementById("mc2-board-50x40");
    if (sceneryHost && sceneryHost.getAttribute("data-theme-id") !== theme.id) {
        if (vpEl) vpEl.style.background = theme.bg3;
        if (boardEl) {
            boardEl.style.setProperty("--mc-bdr", theme.border);
            boardEl.style.setProperty("--mc-grid", theme.gridLine);
        }
        sceneryHost.innerHTML = window.bangunSVGSceneryTemaCastle(theme.id);
        sceneryHost.setAttribute("data-theme-id", theme.id);
    }

    // 2. Update Board 50x40 HANYA jika susunan / level / upgrade bangunan atau pasukan kamp berubah
    let troopIconsPool = [];
    window.MY_CASTLE_ARMY.forEach(function(u) {
        let q = Math.min(3, Number((cd.army || {})[u.id]) || 0);
        for (let k = 0; k < q; k++) troopIconsPool.push(u.id);
    });
    let sortedBldgs = cd.buildings.slice().sort(function(a, b) { return (a.gy - b.gy) || (a.gx - b.gx); });
    let boardSig = sortedBldgs.map(function(b) {
        let colReady = (b.type === "photon_collector" && !b.upgrading) ? window.hitungFotonSiapKolektor(b).ready : 0;
        return b.uid + ":" + b.type + ":" + b.gx + "," + b.gy + ":" + b.level + ":" + (b.upgrading ? b.upgrading.endAt : 0) + ":" + (colReady > 0 ? 1 : 0);
    }).join("|") + "||" + troopIconsPool.join(",") + "||" + (cd.activeResearch ? cd.activeResearch.endAt : 0);

    if (boardEl && boardEl.getAttribute("data-board-sig") !== boardSig) {
        let wallMap = {};
        cd.buildings.forEach(function(b) { if (b.type === "cell_wall") wallMap[b.gx + "," + b.gy] = true; });
        let campsList = cd.buildings.filter(function(b) { return b.type === "army_camp"; });
        let bldgsHtml = "";

        sortedBldgs.forEach(function(b) {
            let cfg = window.MY_CASTLE_BUILDINGS[b.type];
            if (!cfg) return;
            let sz = window.ambilUkuranBangunanCastle(b.type);
            let isWall = (b.type === "cell_wall");
            let conn = isWall ? { n: wallMap[b.gx + "," + (b.gy - 1)], s: wallMap[b.gx + "," + (b.gy + 1)], w: wallMap[(b.gx - 1) + "," + b.gy], e: wallMap[(b.gx + 1) + "," + b.gy] } : null;

            let upgOverlay = "";
            if (b.upgrading) {
                let remMs = Math.max(0, Number(b.upgrading.endAt) - now);
                upgOverlay = '<div class="mc2-upg-scaffold"></div><div class="mc2-upg-hammer">🔨</div><div class="mc2-upg-timer-pill" data-mc2-timer="' + b.uid + '">⏳ ' + window.formatTimerCastle(remMs) + '</div>';
            } else if (b.type === "bio_lab" && cd.activeResearch) {
                let remR = Math.max(0, Number(cd.activeResearch.endAt) - now);
                upgOverlay = '<div class="mc2-upg-timer-pill" data-mc2-lab-timer="1" style="border-color:#c084fc; color:#e9d5ff;">🧪 ' + window.formatTimerCastle(remR) + '</div>';
            } else if (b.type === "photon_collector") {
                let colInfo = window.hitungFotonSiapKolektor(b);
                let safeColUid = String(b.uid).replace(/'/g, "\\'");
                upgOverlay = '<button type="button" class="mc2-col-bubble' + (colInfo.full ? ' is-full' : '') + '" data-mc2-col-uid="' + b.uid + '" style="display:' + (colInfo.ready > 0 ? 'block' : 'none') + ';" onpointerdown="event.stopPropagation();" onclick="event.stopPropagation(); window.klaimFotonKolektor(\'' + safeColUid + '\');">' + (colInfo.full ? ('☀️ PENUH (' + colInfo.ready + ')') : ('☀️ +' + colInfo.ready)) + '</button>';
            }

            let campTroopsHtml = "";
            if (b.type === "army_camp" && troopIconsPool.length > 0) {
                let campIdx = campsList.findIndex(function(c) { return c.uid === b.uid; });
                let myIcons = troopIconsPool.filter(function(_, idx) { return (idx % Math.max(1, campsList.length)) === campIdx; }).slice(0, 6);
                if (myIcons.length > 0) {
                    campTroopsHtml = '<div class="mc2-camp-troops">' + myIcons.map(function(uId) { return window.bangunSVGPasukanCastle(uId, 22); }).join('') + '</div>';
                }
            }

            let safeUid = String(b.uid).replace(/'/g, "\\'");
            let svgSize = sz.w >= 4 ? 90 : (sz.w >= 3 ? 70 : (sz.w >= 2 ? 48 : 26));
            bldgsHtml +=
                '<div id="mc2-bldg-' + b.uid + '" class="mc2-bldg-node' + (isWall ? ' is-wall' : '') + '" ' +
                    'style="left:' + ((b.gx / g.cols) * 100).toFixed(3) + '%; top:' + ((b.gy / g.rows) * 100).toFixed(3) + '%; width:' + ((sz.w / g.cols) * 100).toFixed(3) + '%; height:' + ((sz.h / g.rows) * 100).toFixed(3) + '%; z-index:' + (20 + b.gy * 3) + ';" ' +
                    'onpointerdown="window.mulaiHoldDragBangunanCastle(event, \'' + safeUid + '\')" title="' + cfg.nama + ' Lv.' + b.level + '">' +
                    '<div class="mc2-bldg-svg-box">' + window.bangunSVGBangunanCastle(b.type, b.level, svgSize, conn) + '</div>' +
                    campTroopsHtml + upgOverlay +
                    '<span class="mc2-bldg-lv">' + b.level + '</span>' +
                '</div>';
        });

        boardEl.innerHTML = bldgsHtml;
        boardEl.setAttribute("data-board-sig", boardSig);
    }

    // Sinkronkan highlight bangunan terpilih & cincin jangkauan TANPA rebuild board
    window.sinkronkanSeleksiBoardCastle(cd);

    // 3. Update HUD & Action Bar secara parsial (hanya jika berubah)
    let setIfChanged = function(el, html) {
        if (!el) return;
        if (el.getAttribute("data-sig") !== html) {
            el.setAttribute("data-sig", html);
            el.innerHTML = html;
        }
    };

    let rowSet = new Set(window.selectedCastleWallRowUids || []);
    let actionBarHtml = "";
    if (window.selectedCastleWallRowUids && window.selectedCastleWallRowUids.length > 1) {
        let wallCfg = window.MY_CASTLE_BUILDINGS.cell_wall;
        let maxW = Math.min(wallCfg.maxLv, cd.thLevel);
        let rowBldgs = cd.buildings.filter(function(b) { return rowSet.has(b.uid); });
        let upgradable = rowBldgs.filter(function(b) { return b.level < maxW; });
        let totP = upgradable.reduce(function(sum, b) { return sum + ((wallCfg.upPhotons && wallCfg.upPhotons[b.level]) ? wallCfg.upPhotons[b.level] : 500); }, 0);

        actionBarHtml =
            '<div class="mc2-action-bar" onpointerdown="event.stopPropagation();" onclick="event.stopPropagation();">' +
                '<div style="text-align:left;"><div class="mc2-act-title">🧱 1 Baris Pagar (' + rowBldgs.length + ')</div><div class="mc2-act-sub">Tahan 0,3d untuk geser seluruh baris</div></div>' +
                (upgradable.length > 0
                    ? '<button type="button" class="mc2-act-btn is-up" onclick="window.upgradeBarisPagarCastle()">⬆️ Upgrade Semua (' + upgradable.length + ' • ☀️' + totP.toLocaleString("id-ID") + ')</button>'
                    : '<button type="button" class="mc2-act-btn is-disabled" disabled>🔒 Upgrade TH Dulu</button>') +
                '<button type="button" class="mc2-act-btn is-disabled" style="cursor:pointer;" onclick="window.selectedCastleWallRowUids=[]; window.renderMyCastleUI(true);">✕</button>' +
            '</div>';
    } else {
        let selB = cd.buildings.find(function(b) { return b.uid === window.selectedCastleBldgUid; });
        if (selB) {
            let cfg = window.MY_CASTLE_BUILDINGS[selB.type];
            let sz = window.ambilUkuranBangunanCastle(selB.type);
            let hpNow = cfg.baseHp + (selB.level - 1) * (cfg.hpStep || 0);
            let dmgNow = cfg.dmg ? (cfg.dmg + (selB.level - 1) * (cfg.dmgStep || 0)) : 0;
            let maxAllowed = (selB.type === "town_hall") ? cfg.maxLv : Math.min(cfg.maxLv, cd.thLevel);
            let tgtLbl = cfg.targetMode === "air" ? " • 🦅 Udara" : (cfg.targetMode === "ground" ? " • 🦶 Darat" : (cfg.targetMode === "both" ? " • ⚔️ Darat+Udara" : ""));

            if (selB.upgrading) {
                let remMs = Math.max(0, Number(selB.upgrading.endAt) - now);
                let atpCost = window.hitungBiayaATPBypassBangunan(selB);
                actionBarHtml =
                    '<div class="mc2-action-bar" onpointerdown="event.stopPropagation();" onclick="event.stopPropagation();">' +
                        '<div style="text-align:left;"><div class="mc2-act-title">🔨 ' + cfg.nama + ' (' + sz.w + '×' + sz.h + ')</div><div id="mc2-act-upg-rem" class="mc2-act-sub">Upgrade ke Lv.' + selB.upgrading.targetLv + ' • Sisa ' + window.formatTimerCastle(remMs) + '</div></div>' +
                        '<button type="button" class="mc2-act-btn is-atp" onclick="window.percepatUpgradeDenganATP(\'' + selB.uid + '\')">🧬 Selesai Instan (<span id="mc2-act-atp-cost">' + atpCost.toLocaleString("id-ID") + '</span> ATP)</button>' +
                    '</div>';
            } else {
                let canUp = selB.level < maxAllowed;
                let upP = (cfg.upPhotons && cfg.upPhotons[selB.level]) ? cfg.upPhotons[selB.level] : 1000;
                let upSec = (cfg.upSecs && cfg.upSecs[selB.level]) ? cfg.upSecs[selB.level] : 0;
                let colSelInfo = selB.type === "photon_collector" ? window.hitungFotonSiapKolektor(selB) : null;
                let extraStat = selB.type === "army_camp"
                    ? (' • ⛺ +' + (cfg.campCapBase + (selB.level - 1) * cfg.campCapStep) + ' Slot')
                    : (selB.type === "photon_storage"
                        ? (' • ☀️ Kap: ' + (cfg.capByLv[selB.level] || 10000).toLocaleString("id-ID"))
                        : (colSelInfo
                            ? (' • ⚡' + colSelInfo.rate + '/m • ☀️ <b id="mc2-act-claim-val">' + colSelInfo.ready + '/' + colSelInfo.cap + '</b>')
                            : (dmgNow ? (' • 💥' + dmgNow) : (cfg.healAmt ? (' • 💚+' + (cfg.healAmt + (selB.level - 1) * (cfg.healStep || 0))) : ''))));
                let rowBtn = "";
                if (selB.type === "cell_wall") {
                    let rowUids = window.cariBarisPagarTerhubung(cd.buildings, selB.uid);
                    if (rowUids.length > 1) rowBtn = '<button type="button" class="mc2-act-btn is-row" onclick="window.pilihSatuBarisPagarCastle(\'' + selB.uid + '\')">🧱 Pilih 1 Baris (' + rowUids.length + ')</button>';
                }

                actionBarHtml =
                    '<div class="mc2-action-bar" onpointerdown="event.stopPropagation();" onclick="event.stopPropagation();">' +
                        '<div style="text-align:left;"><div class="mc2-act-title">' + cfg.nama + ' Lv.' + selB.level + ' <small style="color:#7dd3fc;">(Visual Lv.' + selB.level + '/10 • ' + sz.w + '×' + sz.h + ')</small></div><div class="mc2-act-sub">❤️' + hpNow + extraStat + tgtLbl + '</div></div>' +
                        (canUp
                            ? '<button type="button" class="mc2-act-btn is-up" onclick="window.upgradeBangunanCastle(\'' + selB.uid + '\')">⬆️ Lv.' + (selB.level + 1) + ' (☀️' + upP.toLocaleString("id-ID") + (upSec > 0 ? (' • ⏱️' + window.formatTimerCastle(upSec * 1000)) : ' • Instan') + ')</button>'
                            : '<button type="button" class="mc2-act-btn is-disabled" disabled>' + (selB.level >= cfg.maxLv ? '★ MAX Lv.10' : '🔒 TH Lv.' + (selB.level + 1)) + '</button>') +
                        rowBtn +
                        (selB.type === "photon_collector" ? '<button type="button" class="mc2-act-btn is-up" style="background:linear-gradient(180deg,#fde047,#f59e0b); color:#451a03;" onclick="window.klaimFotonKolektor(\'' + selB.uid + '\')">☀️ Klaim</button><button type="button" class="mc2-act-btn is-row" onclick="window.klaimSemuaFotonKolektor()">☀️ Semua</button>' : '') +
                        (selB.type === "barracks" ? '<button type="button" class="mc2-act-btn is-row" onclick="window.bukaDrawerCastle(\'army\')">⚔️ Latih</button>' : '') +
                        (selB.type === "bio_lab" ? '<button type="button" class="mc2-act-btn is-row" style="background:linear-gradient(180deg,#a855f7,#6b21a8);" onclick="window.bukaDrawerCastle(\'lab\')">🧪 Riset Pasukan</button>' : '') +
                    '</div>';
            }
        }
    }

    let hudTLHtml =
        '<div class="mc2-pill is-th">🏰 TH ' + cd.thLevel + ' • ' + lg.ikon + ' ' + lg.nama + ' <span style="color:#fde047;">🏆' + (cd.trophies || 0) + '</span></div>' +
        '<div style="display:flex; gap:3px; flex-wrap:wrap;">' +
            '<button type="button" class="mc2-pill is-btn" onclick="window.beliTukangTambahanCastle()" title="Rekrut Tukang tambahan (ATP)">🔨<b>' + (maxBuilders - busyBuilders) + '/' + maxBuilders + '</b>' + (maxBuilders < 5 ? '<span style="color:#4ade80;">+</span>' : '') + '</button>' +
            '<div class="mc2-pill">⛺<b>' + usedCap + '/' + maxCap + '</b></div>' +
            '<div class="mc2-pill">⚡<b>' + Math.round(wd.stamina) + '/' + maxSt + '</b></div>' +
            '<button type="button" class="mc2-pill is-btn" style="border-color:' + (remShield > 0 ? '#4ade80' : '#94a3b8') + ';" onclick="window.bukaDrawerCastle(\'build\', \'shield\')" title="Perisai Kastil">🛡️<b>' + (remShield > 0 ? window.formatTimerCastle(remShield) : 'Off') + '</b></button>' +
            (typeof window.ambilStatusMisiCastleTh3 === "function" && !window.ambilStatusMisiCastleTh3().claimed
                ? (window.ambilStatusMisiCastleTh3().ready
                    ? '<button type="button" class="mc2-pill is-btn" style="background:linear-gradient(135deg,#16a34a,#22c55e); border-color:#fef08a; color:#ffffff;" onclick="window.klaimMisiCastleTh3()" title="Misi TH 3 Tercapai! Klik untuk klaim 500.000 Coin">🎁<b>Klaim 500rb 🪙!</b></button>'
                    : '<button type="button" class="mc2-pill is-btn" style="background:linear-gradient(135deg,#6d28d9,#4c1d95); border-color:#facc15;" onclick="window.tampilkanToastCastle(\'🎯 Misi: Upgrade Town Hall ke Lv.3 untuk klaim 🪙 500.000 Coin! (Saat ini TH \' + ' + cd.thLevel + ' + \'/3)\')" title="Misi Capai TH 3 = 500.000 Coin">🎯<b>TH ' + Math.min(cd.thLevel, 3) + '/3 ➔ 500rb🪙</b></button>')
                : '') +
        '</div>';

    let hudTRHtml =
        '<button type="button" class="mc2-admin-btn" style="background:linear-gradient(180deg,#7c3aed,#4c1d95); border-color:#fde047;" onclick="window.bukaModalLeaderboardCastle(false)" title="Leaderboard My Castle">🏆 Rank</button>' +
        '<button type="button" class="mc2-admin-btn" style="background:linear-gradient(180deg,#d97706,#92400e); border-color:#fde68a;" onclick="window.bukaLogAktivitasCastle()" title="Log Aktivitas Menyerang &amp; Bertahan">📜 Log</button>' +
        '<button type="button" class="mc2-info-btn" onclick="window.bukaDrawerCastle(\'guide\')" title="Panduan Cara Bermain My Castle">i</button>' +
        '<button type="button" class="mc2-pill is-photon" onclick="window.bukaDrawerCastle(\'photon_shop\')" title="Foton: ' + curFoton.toLocaleString("id-ID") + ' / ' + maxFoton.toLocaleString("id-ID") + '">' +
            '<span>☀️<b>' + window.formatRingkasHUDCastle(curFoton) + '</b>/' + window.formatRingkasHUDCastle(maxFoton) + '</span><span class="mc2-atp-plus">+</span>' +
        '</button>' +
        '<button type="button" class="mc2-pill is-atp" onclick="window.bukaDrawerCastle(\'topup\')" title="ATP: ' + (Number(cd.atp) || 0).toLocaleString("id-ID") + '">' +
            '<span>🧬<b>' + window.formatRingkasHUDCastle(Number(cd.atp) || 0) + '</b></span><span class="mc2-atp-plus">+</span>' +
        '</button>' +
        (isAdmin ? '<button type="button" class="mc2-admin-btn" onclick="window.bukaPanelAdminTopupATP()" title="Kelola & Tambah ATP">💳 ATP</button>' : '') +
        '<button type="button" class="mc2-close-btn" onclick="window.tutupModalMyCastle()" title="Kembali ke My World">✕</button>';

    let hudBRHtml =
        (labLv > 0 ? '<button type="button" class="mc2-tool-fab is-lab" onclick="window.bukaDrawerCastle(\'lab\')">' + (cd.activeResearch ? '<span class="mc2-fab-badge" style="background:#16a34a;">⏳</span>' : '') + '<span style="font-size:22px; line-height:1;">🧪</span><span>Riset</span></button>' : '') +
        '<button type="button" class="mc2-tool-fab" onclick="window.bukaDrawerCastle(\'army\')"><span class="mc2-fab-badge">' + totalTroops + '</span><span style="font-size:22px; line-height:1;">⛺</span><span>Barak</span></button>' +
        '<button type="button" class="mc2-tool-fab is-build" onclick="window.bukaDrawerCastle(\'build\')"><span style="font-size:22px; line-height:1;">🔨</span><span>Bangun</span></button>';

    setIfChanged(document.getElementById("mc2-hud-tl-info"), hudTLHtml);
    setIfChanged(document.getElementById("mc2-hud-top-right"), hudTRHtml);
    setIfChanged(document.getElementById("mc2-hud-bot-right"), hudBRHtml);
    setIfChanged(document.getElementById("mc2-action-bar-host"), actionBarHtml);

    // 4. Update Drawer secara parsial (backdrop tidak pernah berkedip)
    window.perbaruiDrawerCastleTanpaKedip(document.getElementById("mc2-drawer-host"), lb, wd, cd);

    if (!isSameShell || !preserveCam) {
        window.terapkanTransformKameraCastle(!preserveCam);
    }
};

window.ikatWheelPinchCastleViewport = function() {
    let vp = document.getElementById("mc2-village-viewport");
    if (!vp || vp.getAttribute("data-wheel-bound") === "1") return;
    vp.setAttribute("data-wheel-bound", "1");
    vp.addEventListener("wheel", function(e) {
        if (!window.isMyCastleModalOpen || window.castleDrawerMode || window._castleBattle) return;
        e.preventDefault();
        let pt = window.ambilTitikLokalViewportCastle(e.clientX, e.clientY);
        let cam = window._castleCam;
        let wx = (pt.lx - cam.x) / cam.scale, wy = (pt.ly - cam.y) / cam.scale;
        cam.scale = cam.scale * Math.max(0.82, Math.min(1.22, Math.exp(-e.deltaY * 0.0024)));
        cam.x = pt.lx - wx * cam.scale;
        cam.y = pt.ly - wy * cam.scale;
        window.terapkanTransformKameraCastle(false);
    }, { passive: false });
};

window.deselectCastleVillage = function() {
    if (window.selectedCastleBldgUid || (window.selectedCastleWallRowUids && window.selectedCastleWallRowUids.length > 0)) {
        window.selectedCastleBldgUid = "";
        window.selectedCastleWallRowUids = [];
        window.renderMyCastleUI(true);
    }
};

window.bukaDrawerCastle = function(mode, subTab) {
    window.castleDrawerMode = mode || "";
    if (subTab) window.castleBuildSubTab = subTab;
    window.batalkanDragBangunanCastle();
    window.renderMyCastleUI(true);
};

window.tutupDrawerCastle = function() {
    window.castleDrawerMode = "";
    window.renderMyCastleUI(true);
};

window.pilihSatuBarisPagarCastle = function(wallUid) {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    window.selectedCastleWallRowUids = window.cariBarisPagarTerhubung(lb.myWorldData.castleData.buildings, wallUid);
    window.selectedCastleBldgUid = "";
    window.renderMyCastleUI(true);
};

// --- INPUT PINCH-TO-ZOOM + PAN + DRAG 0,3d (1 BANGUNAN ATAU 1 BARIS PAGAR) ---
window.batalkanDragBangunanCastle = function() {
    let ds = window._castleDragState;
    if (!ds) return;
    clearTimeout(ds.holdTimer);
    if (ds.ringEl && ds.ringEl.parentNode) ds.ringEl.remove();
    (ds.items || []).forEach(function(it) { if (it.el) it.el.classList.remove("is-dragging", "is-drag-valid", "is-drag-invalid"); });
    window._castleDragState = null;
};

window.mulaiPointerViewportCastle = function(e) {
    if (!window.isMyCastleModalOpen || window.castleDrawerMode || window._castleBattle) return;
    if (e.target && e.target.closest && e.target.closest(".mc2-hud-top-left, .mc2-hud-top-right, .mc2-hud-bot-left, .mc2-hud-bot-right, .mc2-action-bar, .mc2-drawer-backdrop")) return;

    let pt = window.ambilTitikLokalViewportCastle(e.clientX, e.clientY);
    window._mc2Pointers.set(e.pointerId, { lx: pt.lx, ly: pt.ly, clientX: e.clientX, clientY: e.clientY });

    if (window._mc2Pointers.size === 2) {
        window.batalkanDragBangunanCastle();
        window._mc2Pan.active = false;
        let arr = Array.from(window._mc2Pointers.values());
        let dist = Math.max(10, Math.hypot(arr[1].lx - arr[0].lx, arr[1].ly - arr[0].ly));
        let midX = (arr[0].lx + arr[1].lx) / 2, midY = (arr[0].ly + arr[1].ly) / 2;
        let cam = window._castleCam;
        window._mc2Pinch = { active: true, startDist: dist, startScale: cam.scale, worldX: (midX - cam.x) / cam.scale, worldY: (midY - cam.y) / cam.scale };
        return;
    }

    if (window._mc2Pointers.size === 1 && !window._castleDragState) {
        let cam = window._castleCam;
        window._mc2Pan = { active: true, pointerId: e.pointerId, startLx: pt.lx, startLy: pt.ly, startCamX: cam.x, startCamY: cam.y, moved: false };
    }
};

window.mulaiHoldDragBangunanCastle = function(e, uid) {
    if (e.button !== undefined && e.button !== 0) return;
    if (!window.isMyCastleModalOpen || window.castleDrawerMode || window._castleBattle || window.castleVisitTargetKey) return;

    let pt = window.ambilTitikLokalViewportCastle(e.clientX, e.clientY);
    window._mc2Pointers.set(e.pointerId, { lx: pt.lx, ly: pt.ly, clientX: e.clientX, clientY: e.clientY });
    if (window._mc2Pointers.size >= 2) { window.batalkanDragBangunanCastle(); window.mulaiPointerViewportCastle(e); return; }

    e.stopPropagation();
    window.batalkanDragBangunanCastle();

    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let cd = lb.myWorldData.castleData;
    let anchorB = cd.buildings.find(function(x) { return x.uid === uid; });
    let anchorEl = document.getElementById("mc2-bldg-" + uid);
    if (!anchorB || !anchorEl) return;

    let isRowDrag = Boolean(anchorB.type === "cell_wall" && Array.isArray(window.selectedCastleWallRowUids) && window.selectedCastleWallRowUids.length > 1 && window.selectedCastleWallRowUids.indexOf(uid) !== -1);
    let targetUids = isRowDrag ? window.selectedCastleWallRowUids.slice() : [uid];
    let items = [], minGx = 999, maxGx = -1, minGy = 999, maxGy = -1;

    targetUids.forEach(function(id) {
        let bObj = cd.buildings.find(function(x) { return x.uid === id; });
        let elObj = document.getElementById("mc2-bldg-" + id);
        if (!bObj || !elObj) return;
        let sz = window.ambilUkuranBangunanCastle(bObj.type);
        items.push({ uid: id, bldg: bObj, el: elObj, w: sz.w, h: sz.h, origGx: bObj.gx, origGy: bObj.gy, curGx: bObj.gx, curGy: bObj.gy });
        if (bObj.gx < minGx) minGx = bObj.gx; if (bObj.gy < minGy) minGy = bObj.gy;
        if (bObj.gx + sz.w > maxGx) maxGx = bObj.gx + sz.w; if (bObj.gy + sz.h > maxGy) maxGy = bObj.gy + sz.h;
    });
    if (items.length === 0) return;

    let ring = document.createElement("div");
    ring.className = "mc2-hold-ring";
    anchorEl.appendChild(ring);

    let cam = window._castleCam;
    let ds = {
        uid: uid, isRowDrag: isRowDrag, items: items, ignoreSet: new Set(targetUids),
        anchorOrigGx: anchorB.gx, anchorOrigGy: anchorB.gy,
        anchorW: window.ambilUkuranBangunanCastle(anchorB.type).w, anchorH: window.ambilUkuranBangunanCastle(anchorB.type).h,
        minDx: -minGx, maxDx: window.MY_CASTLE_GRID.cols - maxGx, minDy: -minGy, maxDy: window.MY_CASTLE_GRID.rows - maxGy,
        ringEl: ring, startX: e.clientX, startY: e.clientY, startLx: pt.lx, startLy: pt.ly, startCamX: cam.x, startCamY: cam.y,
        pointerId: e.pointerId, isDragging: false, isValid: true, holdTimer: null
    };
    window._castleDragState = ds;

    ds.holdTimer = setTimeout(function() {
        if (!window._castleDragState || window._castleDragState !== ds || window._mc2Pointers.size > 1) return;
        if (ds.ringEl && ds.ringEl.parentNode) ds.ringEl.remove();
        ds.ringEl = null;
        ds.isDragging = true;
        ds.items.forEach(function(it) { it.el.classList.add("is-dragging", "is-drag-valid"); });
        if (!ds.isRowDrag) { window.selectedCastleBldgUid = uid; window.selectedCastleWallRowUids = []; }
        if (navigator.vibrate) try { navigator.vibrate(20); } catch (err) {}
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("click");
    }, 300);
};

if (!window._mc2V10InputBound) {
    window._mc2V10InputBound = true;
    document.addEventListener("pointermove", function(e) {
        if (!window.isMyCastleModalOpen || window._castleBattle) return;
        if (window._mc2Pointers.has(e.pointerId)) {
            let ptU = window.ambilTitikLokalViewportCastle(e.clientX, e.clientY);
            window._mc2Pointers.set(e.pointerId, { lx: ptU.lx, ly: ptU.ly, clientX: e.clientX, clientY: e.clientY });
        }

        if (window._mc2Pinch.active && window._mc2Pointers.size >= 2) {
            e.preventDefault();
            let arr = Array.from(window._mc2Pointers.values());
            let dist = Math.max(10, Math.hypot(arr[1].lx - arr[0].lx, arr[1].ly - arr[0].ly));
            let midX = (arr[0].lx + arr[1].lx) / 2, midY = (arr[0].ly + arr[1].ly) / 2;
            let cam = window._castleCam;
            cam.scale = window._mc2Pinch.startScale * (dist / window._mc2Pinch.startDist);
            cam.x = midX - window._mc2Pinch.worldX * cam.scale;
            cam.y = midY - window._mc2Pinch.worldY * cam.scale;
            window.terapkanTransformKameraCastle(false);
            return;
        }

        let ds = window._castleDragState;
        if (ds && e.pointerId === ds.pointerId) {
            if (!ds.isDragging) {
                if (Math.hypot(e.clientX - ds.startX, e.clientY - ds.startY) > 10) {
                    let sLx = ds.startLx, sLy = ds.startLy, sCx = ds.startCamX, sCy = ds.startCamY, pid = ds.pointerId;
                    window.batalkanDragBangunanCastle();
                    window._mc2Pan = { active: true, pointerId: pid, startLx: sLx, startLy: sLy, startCamX: sCx, startCamY: sCy, moved: true };
                }
                return;
            }
            e.preventDefault();
            let board = document.getElementById("mc2-board-50x40");
            let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
            if (!board || !lb) return;
            let rect = board.getBoundingClientRect();
            let isRot = document.body.classList.contains("world-force-rotated");
            let nxPct = isRot ? ((e.clientY - rect.top) / Math.max(1, rect.height)) : ((e.clientX - rect.left) / Math.max(1, rect.width));
            let nyPct = isRot ? ((rect.right - e.clientX) / Math.max(1, rect.width)) : ((e.clientY - rect.top) / Math.max(1, rect.height));
            let g = window.MY_CASTLE_GRID;
            let dGx = Math.max(ds.minDx, Math.min(ds.maxDx, Math.round(nxPct * g.cols - ds.anchorW / 2) - ds.anchorOrigGx));
            let dGy = Math.max(ds.minDy, Math.min(ds.maxDy, Math.round(nyPct * g.rows - ds.anchorH / 2) - ds.anchorOrigGy));

            let allBldgs = lb.myWorldData.castleData.buildings;
            let allValid = true;
            for (let i = 0; i < ds.items.length; i++) {
                let it = ds.items[i];
                it.curGx = it.origGx + dGx; it.curGy = it.origGy + dGy;
                for (let j = 0; j < allBldgs.length; j++) {
                    let ob = allBldgs[j];
                    if (!ob || ds.ignoreSet.has(ob.uid)) continue;
                    let osz = window.ambilUkuranBangunanCastle(ob.type);
                    if (it.curGx < (ob.gx + osz.w) && (it.curGx + it.w) > ob.gx && it.curGy < (ob.gy + osz.h) && (it.curGy + it.h) > ob.gy) { allValid = false; break; }
                }
            }
            ds.isValid = allValid;
            ds.items.forEach(function(it) {
                it.el.style.left = ((it.curGx / g.cols) * 100).toFixed(3) + "%";
                it.el.style.top = ((it.curGy / g.rows) * 100).toFixed(3) + "%";
                it.el.classList.toggle("is-drag-valid", allValid);
                it.el.classList.toggle("is-drag-invalid", !allValid);
            });
            return;
        }

        let pan = window._mc2Pan;
        if (pan.active && e.pointerId === pan.pointerId) {
            let pt = window.ambilTitikLokalViewportCastle(e.clientX, e.clientY);
            if (Math.hypot(pt.lx - pan.startLx, pt.ly - pan.startLy) > 5) pan.moved = true;
            if (pan.moved) {
                e.preventDefault();
                let vp = document.getElementById("mc2-village-viewport");
                if (vp) vp.classList.add("is-panning");
                window._castleCam.x = pan.startCamX + (pt.lx - pan.startLx);
                window._castleCam.y = pan.startCamY + (pt.ly - pan.startLy);
                window.terapkanTransformKameraCastle(false);
            }
        }
    }, { passive: false });

    function stopPtrV10(e) {
        if (e && window._mc2Pointers.has(e.pointerId)) window._mc2Pointers.delete(e.pointerId);
        if (window._mc2Pointers.size < 2) window._mc2Pinch.active = false;
        let vp = document.getElementById("mc2-village-viewport");
        if (vp) vp.classList.remove("is-panning");

        let pan = window._mc2Pan;
        if (pan.active && (!e || e.pointerId === pan.pointerId)) {
            let wasMoved = pan.moved;
            pan.active = false; pan.pointerId = null; pan.moved = false;
            if (!wasMoved && window.isMyCastleModalOpen && !window.castleDrawerMode && !window._castleBattle) window.deselectCastleVillage();
        }

        let ds = window._castleDragState;
        if (!ds || (e && e.pointerId !== undefined && e.pointerId !== ds.pointerId)) return;
        clearTimeout(ds.holdTimer);
        if (ds.ringEl && ds.ringEl.parentNode) ds.ringEl.remove();

        let wasDragging = ds.isDragging, uid = ds.uid, valid = ds.isValid, items = ds.items, isRowDrag = ds.isRowDrag;
        window._castleDragState = null;

        if (!wasDragging) {
            window.selectedCastleWallRowUids = [];
            window.selectedCastleBldgUid = (window.selectedCastleBldgUid === uid) ? "" : uid;
            window.renderMyCastleUI(true);
            return;
        }

        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        if (lb && lb.myWorldData && lb.myWorldData.castleData) {
            let anyMoved = items.some(function(it) { return it.curGx !== it.origGx || it.curGy !== it.origGy; });
            if (valid && anyMoved) {
                items.forEach(function(it) { it.bldg.gx = it.curGx; it.bldg.gy = it.curGy; });
                window.simpanCastleDataAman(lb);
                if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("click");
                if (isRowDrag) window.tampilkanToastCastle("✅ 1 baris pagar (" + items.length + ") dipindahkan!");
            } else if (!valid) {
                window.tampilkanToastCastle("⚠️ Posisi menabrak bangunan lain!");
            }
        }
        window.renderMyCastleUI(true);
    }

    document.addEventListener("pointerup", stopPtrV10);
    document.addEventListener("pointercancel", stopPtrV10);

    // Mesin Scroll Sentuh Khusus HP Rotasi 90° (untuk seluruh Drawer, Leaderboard, & Dock Pasukan)
    let rotScroll = { el: null, axis: "", startX: 0, startY: 0, startVal: 0, active: false };
    document.addEventListener("touchstart", function(e) {
        if (!document.body.classList.contains("world-force-rotated") || !e.touches || e.touches.length !== 1) {
            rotScroll.el = null; return;
        }
        let t = e.touches[0];
        let bodyEl = e.target && e.target.closest ? e.target.closest(".mc2-sheet-body") : null;
        if (bodyEl) {
            rotScroll = { el: bodyEl, axis: "y", startX: t.clientX, startY: t.clientY, startVal: bodyEl.scrollTop, active: false };
            return;
        }
        let dockEl = e.target && e.target.closest ? e.target.closest(".mc2-deploy-dock") : null;
        if (dockEl) {
            rotScroll = { el: dockEl, axis: "x", startX: t.clientX, startY: t.clientY, startVal: dockEl.scrollLeft, active: false };
            return;
        }
        rotScroll.el = null;
    }, { passive: true });

    document.addEventListener("touchmove", function(e) {
        if (!rotScroll.el || !e.touches || e.touches.length !== 1) return;
        let t = e.touches[0];
        let dx = t.clientX - rotScroll.startX;
        let dy = t.clientY - rotScroll.startY;
        if (rotScroll.axis === "y") {
            if (!rotScroll.active && Math.abs(dx) > 6) rotScroll.active = true;
            if (rotScroll.active) {
                e.preventDefault();
                rotScroll.el.scrollTop = rotScroll.startVal + dx;
            }
        } else {
            if (!rotScroll.active && Math.abs(dy) > 6) rotScroll.active = true;
            if (rotScroll.active) {
                e.preventDefault();
                rotScroll.el.scrollLeft = rotScroll.startVal - dy;
            }
        }
    }, { passive: false });

    document.addEventListener("touchend", function() { rotScroll.el = null; rotScroll.active = false; }, { passive: true });
    document.addEventListener("touchcancel", function() { rotScroll.el = null; rotScroll.active = false; }, { passive: true });
}

window.formatRingkasHUDCastle = function(num) {
    let n = Math.max(0, Math.round(Number(num) || 0));
    if (n >= 1000000) return (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1).replace(".", ",") + "Jt";
    if (n >= 10000) return (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1).replace(".", ",") + "K";
    return n.toLocaleString("id-ID");
};

// =========================================================================
// 12. AKSI EKONOMI FOTON, LAB BIO-RISET, SHIELD, TEMA, & SEMUA DRAWER
// =========================================================================
window.gunakanFotonCastle = function(biayaFoton) {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return false;
    let cd = lb.myWorldData.castleData;
    let need = Math.max(0, Math.round(Number(biayaFoton) || 0));
    let cur = Math.max(0, Math.round(Number(cd.photon) || 0));
    if (cur < need) {
        window._castleShortagePhoton = need - cur;
        window.bukaDrawerCastle("photon_shop");
        window.tampilkanToastCastle("☀️ Foton kurang " + (need - cur).toLocaleString("id-ID") + "! Beli Foton dulu.");
        return false;
    }
    if (!window.apakahAdminCastle()) cd.photon = Math.max(0, cur - need);
    return true;
};

window.beliFotonDenganCoin = function(jumlahFoton) {
    let uName = sessionStorage.getItem("username");
    let lb = window.pastikanDataV9Expansion(uName);
    if (!lb) return;
    let cd = lb.myWorldData.castleData;
    let maxCap = window.hitungKapasitasFotonCastle(cd);
    let curF = Math.max(0, Math.round(Number(cd.photon) || 0));
    let ruang = Math.max(0, maxCap - curF);
    if (ruang <= 0) return alert("☀️ Penampung Foton sudah penuh (" + curF.toLocaleString("id-ID") + "/" + maxCap.toLocaleString("id-ID") + ")!");

    let qty = Math.min(ruang, Math.max(1, Math.round(Number(jumlahFoton) || 0)));
    let coinCost = qty * window.MY_CASTLE_PHOTON_COIN_RATE;
    let saldoCoin = (typeof window.ambilCoinSiswa === "function") ? window.ambilCoinSiswa(uName) : 0;
    if (saldoCoin < coinCost) return alert("⚠️ Coin tidak cukup! Butuh 🪙 " + coinCost.toLocaleString("id-ID") + " Coin.");

    if (typeof window.gunakanCoinSiswa === "function" && window.gunakanCoinSiswa(coinCost, "beli_foton_" + qty, true)) {
        cd.photon = curF + qty;
        window.simpanCastleDataAman(lb);
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("coin");
        window.perbaruiBadgeMyWorld();
        window.renderMyCastleUI(true);
        window.tampilkanToastCastle("☀️ +" + qty.toLocaleString("id-ID") + " Foton (−🪙" + coinCost.toLocaleString("id-ID") + ")!");
    }
};

window.beliFotonCustomCoin = function() {
    let inp = document.getElementById("mc2-inp-custom-foton");
    let val = inp ? parseInt(inp.value, 10) : 0;
    if (isNaN(val) || val <= 0) return alert("⚠️ Masukkan jumlah Foton yang valid!");
    window.beliFotonDenganCoin(val);
};

window.beliFotonDenganATP = function(packId) {
    let pk = window.MY_CASTLE_PHOTON_ATP_PACKS.find(function(x) { return x.id === packId; });
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!pk || !lb) return;
    let cd = lb.myWorldData.castleData;
    let curAtp = Number(cd.atp) || 0;
    if (curAtp < pk.atp) {
        if (confirm("🧬 Saldo ATP tidak cukup (Butuh " + pk.atp + " ATP). Buka Top-Up GoPay?")) window.bukaDrawerCastle("topup");
        return;
    }
    if (!confirm("Tukar " + pk.atp + " ATP dengan ☀️ " + pk.photon.toLocaleString("id-ID") + " Foton?")) return;
    if (!window.apakahAdminCastle()) cd.atp = Math.max(0, curAtp - pk.atp);
    cd.photon = Math.max(0, Math.round(Number(cd.photon) || 0)) + pk.photon;
    window.simpanCastleDataAman(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    window.renderMyCastleUI(true);
    window.tampilkanToastCastle("☀️ +" + pk.photon.toLocaleString("id-ID") + " Foton!");
};

window.beliTukangTambahanCastle = function() {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let cd = lb.myWorldData.castleData;
    let next = (Number(cd.builderCount) || 2) + 1;
    let costAtp = window.MY_CASTLE_EXTRA_BUILDER_COSTS[next];
    if (!costAtp) return window.tampilkanToastCastle("🔨 Jumlah Tukang sudah maksimal (5/5)!");
    let curAtp = Number(cd.atp) || 0;
    if (curAtp < costAtp) {
        if (confirm("🔨 Rekrut Tukang ke-" + next + " butuh " + costAtp.toLocaleString("id-ID") + " ATP. Buka Top-Up?")) window.bukaDrawerCastle("topup");
        return;
    }
    if (!confirm("Rekrut Tukang ke-" + next + " permanen seharga " + costAtp.toLocaleString("id-ID") + " ATP?")) return;
    if (!window.apakahAdminCastle()) cd.atp = Math.max(0, curAtp - costAtp);
    cd.builderCount = next;
    window.simpanCastleDataAman(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    window.renderMyCastleUI(true);
};

window.beliShieldCastle = function(packId, metode) {
    let pk = window.MY_CASTLE_SHIELD_PACKS.find(function(x) { return x.id === packId; });
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!pk || !lb) return;
    let cd = lb.myWorldData.castleData;
    let now = Date.now(), maxEnd = now + (8 * 3600 * 1000), curEnd = Math.max(now, Number(cd.shieldUntil) || 0);
    if (curEnd >= maxEnd - 60000) return alert("🛡️ Perisai sudah mencapai batas maksimal 8 jam!");

    if (metode === "atp") {
        let curAtp = Number(cd.atp) || 0;
        if (curAtp < pk.atp) { if (confirm("🧬 ATP belum cukup. Buka Top-Up?")) window.bukaDrawerCastle("topup"); return; }
        if (!window.apakahAdminCastle()) cd.atp = Math.max(0, curAtp - pk.atp);
    } else if (!window.gunakanFotonCastle(pk.photon)) return;

    cd.shieldUntil = Math.min(maxEnd, curEnd + pk.hours * 3600 * 1000);
    window.simpanCastleDataAman(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    window.renderMyCastleUI(true);
    window.tampilkanToastCastle("🛡️ " + pk.label + " aktif!");
};

window.beliAtauPakaiTemaCastle = function(themeId, bayarPakai) {
    let t = window.ambilTemaCastleAktif(themeId);
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!t || !lb) return;
    let cd = lb.myWorldData.castleData;
    if (cd.ownedThemes.indexOf(themeId) !== -1) {
        cd.activeTheme = themeId;
        window.simpanCastleDataAman(lb);
        window.renderMyCastleUI(true);
        window.tampilkanToastCastle("🎨 Tema " + t.nama + " dipasang!");
        return;
    }
    if (bayarPakai === "atp") {
        let curAtp = Number(cd.atp) || 0;
        if (curAtp < t.atp) { if (confirm("🧬 ATP belum cukup. Buka Top-Up?")) window.bukaDrawerCastle("topup"); return; }
        if (!confirm("Beli Tema \"" + t.nama + "\" seharga " + t.atp.toLocaleString("id-ID") + " ATP?")) return;
        if (!window.apakahAdminCastle()) cd.atp = Math.max(0, curAtp - t.atp);
    } else {
        if (!confirm("Beli Tema \"" + t.nama + "\" seharga ☀️ " + (t.photon || 2500000).toLocaleString("id-ID") + " Foton?")) return;
        if (!window.gunakanFotonCastle(t.photon || 2500000)) return;
    }
    cd.ownedThemes.push(themeId);
    cd.activeTheme = themeId;
    window.simpanCastleDataAman(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    window.renderMyCastleUI(true);
};

window.bangunPertahananCastle = function(type, qtyReq) {
    let cfg = window.MY_CASTLE_BUILDINGS[type];
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!cfg || !lb) return;
    let cd = lb.myWorldData.castleData;
    let qty = Math.max(1, parseInt(qtyReq, 10) || 1);
    let count = cd.buildings.filter(function(b) { return b.type === type; }).length;
    let maxC = window.hitungMaxBangunanCastle(type, cd.thLevel);
    qty = Math.min(qty, Math.max(0, maxC - count));
    if (qty <= 0) return;

    let sz = window.ambilUkuranBangunanCastle(type);
    let tempList = cd.buildings.slice(), slots = [];
    for (let i = 0; i < qty; i++) {
        let s = window.cariSlotKosongGrid50x40(tempList, sz.w, sz.h, 23, 18);
        if (!s) break;
        slots.push(s);
        tempList.push({ uid: "tmp_" + i, type: type, gx: s.gx, gy: s.gy, level: 1 });
    }
    if (slots.length === 0) return alert("⚠️ Grid 50×40 tidak punya ruang kosong " + sz.w + "×" + sz.h + "!");
    let totalP = (Number(cfg.buildPhoton) || 0) * slots.length;
    if (!window.gunakanFotonCastle(totalP)) return;

    let lastUid = "";
    slots.forEach(function(s, idx) {
        let uid = "b_" + Date.now() + "_" + idx + "_" + Math.floor(Math.random() * 999);
        let objNew = { uid: uid, type: type, gx: s.gx, gy: s.gy, level: 1 };
        if (type === "photon_collector") objNew.lastCollectAt = Date.now();
        cd.buildings.push(objNew);
        lastUid = uid;
    });
    window.selectedCastleBldgUid = lastUid;
    window.selectedCastleWallRowUids = [];
    window.simpanCastleDataAman(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    window.renderMyCastleUI(true);
    window.tampilkanToastCastle("🔨 " + slots.length + "× " + cfg.nama + " dibangun!");
};

window.upgradeBangunanCastle = function(uid) {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let cd = lb.myWorldData.castleData;
    let b = cd.buildings.find(function(x) { return x.uid === uid; });
    if (!b || b.upgrading) return;

    let cfg = window.MY_CASTLE_BUILDINGS[b.type];
    let maxAllowed = (b.type === "town_hall") ? cfg.maxLv : Math.min(cfg.maxLv, cd.thLevel);
    if (b.level >= maxAllowed) return;

    let upSec = (cfg.upSecs && cfg.upSecs[b.level]) ? cfg.upSecs[b.level] : 0;
    if (upSec > 0) {
        let maxB = Number(cd.builderCount) || 2;
        let busy = cd.buildings.filter(function(x) { return Boolean(x && x.upgrading); }).length;
        if (busy >= maxB) return alert("⚠️ Semua Tukang (" + busy + "/" + maxB + ") sedang sibuk!");
    }

    let upP = (cfg.upPhotons && cfg.upPhotons[b.level]) ? cfg.upPhotons[b.level] : 1000;
    if (!window.gunakanFotonCastle(upP)) return;

    if (upSec <= 0) {
        b.level++;
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
        window.tampilkanToastCastle("⬆️ " + cfg.nama + " naik ke Lv." + b.level + "!");
    } else {
        let now = Date.now();
        if (b.type === "photon_collector") {
            window.klaimFotonKolektor(b.uid, true);
            b.lastCollectAt = now;
        }
        b.upgrading = { startAt: now, endAt: now + (upSec * 1000), targetLv: b.level + 1 };
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("click");
        window.tampilkanToastCastle("🔨 Upgrade " + cfg.nama + " ke Lv." + (b.level + 1) + " dimulai!");
    }
    window.simpanCastleDataAman(lb);
    window.renderMyCastleUI(true);
};

window.upgradeBarisPagarCastle = function() {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let cd = lb.myWorldData.castleData;
    let wallCfg = window.MY_CASTLE_BUILDINGS.cell_wall;
    let maxW = Math.min(wallCfg.maxLv, cd.thLevel);
    let rowSet = new Set(window.selectedCastleWallRowUids || []);
    let targets = cd.buildings.filter(function(b) { return rowSet.has(b.uid) && b.type === "cell_wall" && b.level < maxW; });
    if (targets.length === 0) return;

    let totP = targets.reduce(function(sum, b) { return sum + ((wallCfg.upPhotons && wallCfg.upPhotons[b.level]) ? wallCfg.upPhotons[b.level] : 500); }, 0);
    if (!window.gunakanFotonCastle(totP)) return;

    targets.forEach(function(b) { b.level++; });
    window.simpanCastleDataAman(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    window.renderMyCastleUI(true);
    window.tampilkanToastCastle("🧱 " + targets.length + " Pagar di-upgrade!");
};

window.percepatUpgradeDenganATP = function(uid) {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let cd = lb.myWorldData.castleData;
    let b = cd.buildings.find(function(x) { return x.uid === uid; });
    if (!b || !b.upgrading) return;

    let costAtp = window.hitungBiayaATPBypassBangunan(b);
    let curAtp = Number(cd.atp) || 0;
    if (curAtp < costAtp) {
        if (confirm("🧬 Saldo ATP belum cukup (Butuh " + costAtp.toLocaleString("id-ID") + " ATP). Buka Top-Up?")) window.bukaDrawerCastle("topup");
        return;
    }

    let cfg = window.MY_CASTLE_BUILDINGS[b.type];
    if (!window.apakahAdminCastle()) cd.atp = Math.max(0, curAtp - costAtp);
    b.level = Number(b.upgrading.targetLv) || (b.level + 1);
    delete b.upgrading;
    if (b.type === "town_hall") cd.thLevel = b.level;
    if (b.type === "barracks") cd.barracksLevel = b.level;

    window.simpanCastleDataAman(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    window.renderMyCastleUI(true);
    window.tampilkanToastCastle("🧬 Bypass berhasil! " + cfg.nama + " kini Lv." + b.level + "!");
};

// --- AKSI LAB BIO-RISET (NAIKKAN LEVEL PASUKAN LV.1 - LV.10) ---
window.mulaiRisetPasukanCastle = function(unitId) {
    let u = window.MY_CASTLE_ARMY.find(function(x) { return x.id === unitId; });
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!u || !lb) return;
    let cd = lb.myWorldData.castleData;
    let labLv = window.ambilLevelLabRisetCastle(cd);
    if (labLv <= 0) return alert("🧪 Bangun Lab Bio-Riset dulu di menu Bangun (TH Lv.2)!");
    if (cd.activeResearch) return alert("🧪 Lab Bio-Riset sedang meriset pasukan lain! Tunggu selesai atau percepat pakai ATP.");
    if (cd.barracksLevel < u.reqBarracks) return alert("🔒 Buka pasukan ini dulu di Barak Lv." + u.reqBarracks + "!");

    let curLv = window.ambilLevelPasukanCastle(cd, unitId);
    if (curLv >= 10) return;
    if (curLv >= labLv) return alert("🔒 Upgrade Lab Bio-Riset ke Lv." + (curLv + 1) + " terlebih dahulu!");

    let cost = window.hitungBiayaRisetPasukan(u, curLv);
    if (!window.gunakanFotonCastle(cost.photon)) return;

    let now = Date.now();
    cd.activeResearch = { unitId: unitId, targetLv: cost.targetLv, startAt: now, endAt: now + cost.secs * 1000, baseAtp: cost.atp };
    window.simpanCastleDataAman(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("click");
    window.renderMyCastleUI(true);
    window.tampilkanToastCastle("🧪 Riset " + u.nama + " ke Lv." + cost.targetLv + " dimulai!");
};

window.percepatRisetPasukanDenganATP = function() {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let cd = lb.myWorldData.castleData;
    if (!cd.activeResearch) return;

    let costAtp = window.hitungBiayaATPBypassRiset(cd.activeResearch);
    let curAtp = Number(cd.atp) || 0;
    if (curAtp < costAtp) {
        if (confirm("🧬 Saldo ATP tidak cukup (Butuh " + costAtp.toLocaleString("id-ID") + " ATP). Buka Top-Up?")) window.bukaDrawerCastle("topup");
        return;
    }

    let uId = cd.activeResearch.unitId;
    let tLv = Number(cd.activeResearch.targetLv) || 2;
    let u = window.MY_CASTLE_ARMY.find(function(x) { return x.id === uId; });

    if (!window.apakahAdminCastle()) cd.atp = Math.max(0, curAtp - costAtp);
    if (!cd.troopLevels) cd.troopLevels = {};
    cd.troopLevels[uId] = Math.min(10, tLv);
    cd.activeResearch = null;

    window.simpanCastleDataAman(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    window.renderMyCastleUI(true);
    window.tampilkanToastCastle("🧬 Riset selesai instan! " + (u ? u.nama : uId) + " kini Lv." + tLv + "!");
};

window.latihPasukanCastle = function(unitId, count) {
    let u = window.MY_CASTLE_ARMY.find(function(x) { return x.id === unitId; });
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!u || !lb) return;
    let cd = lb.myWorldData.castleData;
    if (cd.barracksLevel < u.reqBarracks) return;

    let maxCap = window.hitungKapasitasKampCastle(cd);
    let usedCap = window.hitungSlotTerpakaiCastle(cd);
    if (usedCap + u.space * (count || 1) > maxCap) return alert("⚠️ Kamp Pasukan penuh (" + usedCap + "/" + maxCap + " Slot)!");

    let stLv = window.hitungStatPasukanLv(u, window.ambilLevelPasukanCastle(cd, unitId));
    let totalP = stLv.costPhoton * (count || 1);
    if (!window.gunakanFotonCastle(totalP)) return;

    cd.army[unitId] = (Number(cd.army[unitId]) || 0) + (count || 1);
    window.simpanCastleDataAman(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("click");
    window.renderMyCastleUI(true);
};

window.hapusPasukanCastle = function(unitId) {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let cd = lb.myWorldData.castleData;
    let cur = Number(cd.army[unitId]) || 0;
    if (cur <= 0) return;
    cd.army[unitId] = cur - 1;
    if (cd.army[unitId] <= 0) delete cd.army[unitId];
    window.simpanCastleDataAman(lb);
    window.renderMyCastleUI(true);
};

window.formatWaktuLogCastle = function(ts) {
    let d = new Date(Number(ts) || Date.now());
    let pad = function(n) { return String(n).padStart(2, "0"); };
    return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
};

window.bukaLogAktivitasCastle = function() {
    window.bukaDrawerCastle("logs");
    let rawU = String(sessionStorage.getItem("username") || "").trim();
    let cleanKey = (typeof window.normalisasiKeySiswaPet === "function") ? window.normalisasiKeySiswaPet(rawU) : rawU.toLowerCase();
    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();

    if (typeof window.muatLeaderboardPenuhSekali === "function") {
        window.muatLeaderboardPenuhSekali(function() {
            if (window.castleDrawerMode === "logs") window.renderMyCastleUI(true);
        }, false);
    }

    if (!window.apakahAdminCastle() && cleanKey && typeof window.bacaDataRestFirebase === "function") {
        window.bacaDataRestFirebase("data_guru/" + guru + "/leaderboard_siswa/" + cleanKey + "/myWorldData/castleData/defenseLogs", function(cloudDef) {
            let lbNow = window.pastikanDataV9Expansion(rawU);
            if (!lbNow || !lbNow.myWorldData || !lbNow.myWorldData.castleData) return;
            let arr = Array.isArray(cloudDef) ? cloudDef : (cloudDef ? Object.values(cloudDef).filter(Boolean) : []);
            arr.sort(function(a, b) { return (Number(b.ts) || 0) - (Number(a.ts) || 0); });
            if (arr.length > 0) {
                lbNow.myWorldData.castleData.defenseLogs = arr.slice(0, 25);
                if (window.castleDrawerMode === "logs") window.renderMyCastleUI(true);
            }
        }, null, { forceRefresh: true, ttlMs: 0 });
    }
};

window.serangBalikDariLogCastle = function(attackerKey) {
    let key = String(attackerKey || "").trim();
    if (!key) return alert("⚠️ Data penyerang tidak ditemukan.");
    let targetData = window.leaderboardSiswaData && window.leaderboardSiswaData[key];

    if (targetData && targetData.myWorldData && targetData.myWorldData.castleData) {
        window.mulaiPerangCastle("pvp", key);
        return;
    }

    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
    if (typeof window.bacaDataRestFirebase === "function") {
        window.tampilkanToastCastle("⏳ Memuat kastil lawan untuk serangan balik...");
        window.bacaDataRestFirebase("data_guru/" + guru + "/leaderboard_siswa/" + key, function(val) {
            if (!val || !val.myWorldData || !val.myWorldData.castleData) {
                return alert("⚠️ Kastil pemain ini belum tersedia untuk diserang balik.");
            }
            if (!window.leaderboardSiswaData) window.leaderboardSiswaData = {};
            window.leaderboardSiswaData[key] = val;
            window.mulaiPerangCastle("pvp", key);
        }, null, { forceRefresh: true, ttlMs: 0 });
    } else {
        alert("⚠️ Data kastil lawan belum termuat. Coba buka Rank lalu segarkan terlebih dahulu.");
    }
};

// --- BUILDER SEMUA DRAWER (BUILD/SHIELD/THEMES, BARAK 24, LAB RISET, LOG, PHOTON SHOP, ATTACK, GOPAY, ADMIN) ---
window.bangunDrawerOverlayCastle = function(lb, wd, cd) {
    let mode = window.castleDrawerMode;
    let title = "", sub = "", innerHtml = "", subTabsHtml = "", headCls = "";

    if (mode === "build") {
        let subT = window.castleBuildSubTab || "buildings";
        title = "🔨 Bangun Pertahanan, Perisai, & Tema";
        sub = "TH Lv." + cd.thLevel + "/10 • 8 Penampung Foton (22 Juta) • 36 Bangunan Berjenjang!";
        subTabsHtml =
            '<div class="mc2-subtabs">' +
                '<button type="button" class="mc2-subtab-btn' + (subT === "buildings" ? ' active' : '') + '" onclick="window.bukaDrawerCastle(\'build\', \'buildings\')">🏗️ Bangunan (TH 1–10)</button>' +
                '<button type="button" class="mc2-subtab-btn' + (subT === "shield" ? ' active' : '') + '" onclick="window.bukaDrawerCastle(\'build\', \'shield\')">🛡️ Perisai (Maks 8j)</button>' +
                '<button type="button" class="mc2-subtab-btn' + (subT === "themes" ? ' active' : '') + '" onclick="window.bukaDrawerCastle(\'build\', \'themes\')">🎨 Tema Kastil</button>' +
            '</div>';

        if (subT === "themes") {
            innerHtml = '<div class="mc2-cards-grid">' + window.MY_CASTLE_THEMES.map(function(t) {
                let owned = (cd.ownedThemes || []).indexOf(t.id) !== -1;
                let active = (cd.activeTheme === t.id);
                let btns = active
                    ? '<button type="button" class="mypet-gray-cta sm" disabled>✓ Dipakai</button>'
                    : (owned
                        ? '<button type="button" class="mypet-green-cta sm" onclick="window.beliAtauPakaiTemaCastle(\'' + t.id + '\', \'equip\')">🎨 Pakai</button>'
                        : '<div style="display:flex; flex-direction:column; gap:4px; width:100%;"><button type="button" class="mypet-amber-cta sm" onclick="window.beliAtauPakaiTemaCastle(\'' + t.id + '\', \'photon\')">☀️ ' + (t.photon || 2500000).toLocaleString("id-ID") + '</button><button type="button" class="mypet-green-cta sm" onclick="window.beliAtauPakaiTemaCastle(\'' + t.id + '\', \'atp\')">🧬 1.000 ATP</button></div>');
                return '<div class="mc2-item-card" style="border-color:' + (active ? '#16a34a' : '#e2c799') + ';"><div style="width:100%; height:54px; border-radius:10px; background:radial-gradient(circle,' + t.bg1 + ',' + t.bg2 + ',' + t.bg3 + '); display:flex; align-items:center; justify-content:center; font-size:26px; border:2px solid ' + t.border + ';">' + t.ikon + '</div><div style="font-size:12px; font-weight:900; color:#451a03;">' + t.nama + '</div><div style="font-size:9.5px; color:#64748b; flex:1;">' + t.desc + '</div>' + btns + '</div>';
            }).join('') + '</div>';
        } else if (subT === "shield") {
            let remMs = Math.max(0, (Number(cd.shieldUntil) || 0) - Date.now());
            innerHtml =
                '<div class="mc2-target-row" style="background:' + (remMs > 0 ? '#ecfdf5' : '#f8fafc') + '; border-color:' + (remMs > 0 ? '#22c55e' : '#cbd5e1') + ';"><div><strong style="color:#065f46; font-size:13px;">' + (remMs > 0 ? ('🛡️ Perisai Aktif — Sisa ' + window.formatTimerCastle(remMs)) : '🛡️ Perisai Belum Aktif') + '</strong><div style="font-size:11px; color:#475569;">Melindungi kastil dari serangan PvP hingga maksimal 8 jam.</div></div></div>' +
                '<div class="mc2-cards-grid">' + window.MY_CASTLE_SHIELD_PACKS.map(function(pk) {
                    return '<div class="mc2-item-card"><span class="cozy-tag green">' + pk.hours + ' Jam</span><div style="font-size:30px; margin:4px 0;">🛡️</div><div style="font-size:12.5px; font-weight:900; color:#0f172a;">' + pk.label + '</div><div style="font-size:9.8px; color:#64748b; flex:1;">' + pk.desc + '</div><div style="display:flex; flex-direction:column; gap:4px; width:100%;"><button type="button" class="mypet-amber-cta sm" onclick="window.beliShieldCastle(\'' + pk.id + '\', \'photon\')">☀️ ' + pk.photon.toLocaleString("id-ID") + '</button><button type="button" class="mypet-green-cta sm" onclick="window.beliShieldCastle(\'' + pk.id + '\', \'atp\')">🧬 ' + pk.atp + ' ATP</button></div></div>';
                }).join('') + '</div>';
        } else {
            let curB = Number(cd.builderCount) || 2, nxtB = window.MY_CASTLE_EXTRA_BUILDER_COSTS[curB + 1];
            let bBanner = nxtB ? '<div class="mc2-target-row" style="background:#ecfdf5; border-color:#34d399;"><div><strong style="color:#065f46; font-size:12.5px;">🔨 Tukang Tambahan (Ke-' + (curB + 1) + ')</strong><div style="font-size:10.5px; color:#047857;">Bisa meng-upgrade ' + (curB + 1) + ' bangunan sekaligus!</div></div><button type="button" class="mypet-green-cta sm" style="width:auto; padding:6px 14px;" onclick="window.beliTukangTambahanCastle()">🧬 ' + nxtB.toLocaleString("id-ID") + ' ATP</button></div>' : '';

            let groups = [
                { th: 1,  ids: ["photon_collector", "photon_storage", "army_camp", "cell_wall", "root_cannon", "cactus_tower", "spore_mortar"] },
                { th: 2,  ids: ["bio_lab", "spore_aa", "venus_trap", "thorn_spike"] },
                { th: 3,  ids: ["eel_tesla", "acid_sprayer", "web_turret"] },
                { th: 4,  ids: ["pollen_air", "jelly_shock", "sap_catapult"] },
                { th: 5,  ids: ["healing_spring", "cobra_spitter", "fungus_bomb"] },
                { th: 6,  ids: ["sun_beam", "hornet_hive", "coral_bunker"] },
                { th: 7,  ids: ["freeze_lichen", "puffer_mine", "biolum_beacon"] },
                { th: 8,  ids: ["bio_xbow", "mantis_blade", "hawk_perch"] },
                { th: 9,  ids: ["enzyme_cannon", "mitochondria_core", "titan_rafflesia"] },
                { th: 10, ids: ["eagle_biospire", "crispr_monolith", "world_tree_aegis"] }
            ];

            innerHtml = bBanner + groups.map(function(grp) {
                let cards = grp.ids.map(function(type) {
                    let cfg = window.MY_CASTLE_BUILDINGS[type]; if (!cfg) return "";
                    let sz = window.ambilUkuranBangunanCastle(type);
                    let cnt = cd.buildings.filter(function(b) { return b.type === type; }).length;
                    let maxC = window.hitungMaxBangunanCastle(type, cd.thLevel);
                    let nxt = window.cariInfoTHBerikutnyaBangunan(type, cd.thLevel);
                    let locked = maxC <= 0, full = !locked && cnt >= maxC, sisa = Math.max(0, maxC - cnt);
                    let tgt = cfg.targetMode === "ground" ? '<span class="mc2-tgt-pill mc2-tgt-ground">🦶 Darat</span>' : (cfg.targetMode === "air" ? '<span class="mc2-tgt-pill mc2-tgt-air">🦅 Udara</span>' : (cfg.targetMode === "both" ? '<span class="mc2-tgt-pill mc2-tgt-both">⚔️ Darat+Udara</span>' : '<span class="cozy-tag neutral">' + sz.w + '×' + sz.h + '</span>'));

                    let btn = "";
                    if (locked) btn = '<button type="button" class="mypet-gray-cta sm" disabled>🔒 Buka TH ' + grp.th + '</button>';
                    else if (full) btn = '<button type="button" class="mypet-gray-cta sm" disabled>' + (nxt ? ('🔒 TH ' + nxt.nextTh + ' ➔ Maks ' + nxt.nextMax) : '✓ Maks') + '</button>';
                    else if (type === "cell_wall" && sisa >= 5) btn = '<div style="display:flex; gap:4px; width:100%;"><button type="button" class="mypet-green-cta sm" style="flex:1; padding:5px 3px;" onclick="window.bangunPertahananCastle(\'cell_wall\',1)">+1</button><button type="button" class="mypet-amber-cta sm" style="flex:1; padding:5px 3px;" onclick="window.bangunPertahananCastle(\'cell_wall\',5)">+5</button>' + (sisa >= 10 ? '<button type="button" class="mypet-amber-cta sm" style="flex:1; padding:5px 3px;" onclick="window.bangunPertahananCastle(\'cell_wall\',10)">+10</button>' : '') + '</div>';
                    else btn = '<button type="button" class="mypet-green-cta sm" onclick="window.bangunPertahananCastle(\'' + type + '\', 1)">☀️ ' + (Number(cfg.buildPhoton) || 0).toLocaleString("id-ID") + '</button>';

                    return '<div class="mc2-item-card' + (locked ? ' is-locked' : '') + '"><div style="display:flex; justify-content:space-between; width:100%; font-size:9.5px; font-weight:800;"><span class="cozy-tag amber">' + cnt + '/' + maxC + '</span>' + tgt + '</div><div style="margin:3px 0;">' + window.bangunSVGBangunanCastle(type, 1, 56) + '</div><div style="font-size:11.8px; font-weight:900; color:#451a03;">' + cfg.nama + '</div><div style="font-size:9.2px; font-weight:800; color:#475569;">' + sz.w + '×' + sz.h + ' • ❤️' + cfg.baseHp + (cfg.dmg ? (' 💥' + cfg.dmg) : '') + '</div><div style="font-size:9px; color:#64748b; flex:1;">' + cfg.ket + '</div>' + btn + '</div>';
                }).join('');
                return '<div class="mc2-th-group-title"><span>🏰 Terbuka di Town Hall Lv.' + grp.th + '</span><span>' + (cd.thLevel >= grp.th ? '🔓 Terbuka' : '🔒 Terkunci') + '</span></div><div class="mc2-cards-grid">' + cards + '</div>';
            }).join('');
        }
    } else if (mode === "army") {
        let maxCap = window.hitungKapasitasKampCastle(cd), usedCap = window.hitungSlotTerpakaiCastle(cd);
        title = "⛺ Barak Bio-Mutant (Lv." + cd.barracksLevel + "/10 • 24 Pasukan)";
        sub = "Kamp Pasukan: " + usedCap + " / " + maxCap + " Slot • Setiap peran punya 2 varian unik (HP vs ATK/Speed)!";
        innerHtml = '<div class="mc2-cards-grid">' + window.MY_CASTLE_ARMY.map(function(u) {
            let locked = cd.barracksLevel < u.reqBarracks;
            let qty = Number((cd.army || {})[u.id]) || 0;
            let tLv = window.ambilLevelPasukanCastle(cd, u.id);
            let st = window.hitungStatPasukanLv(u, tLv);
            let badge = u.isAir ? '<span class="mc2-tgt-pill mc2-tgt-air">🦅 ' + u.atkStyle + '</span>' : '<span class="mc2-tgt-pill mc2-tgt-ground">🦶 ' + u.atkStyle + '</span>';
            return '<div class="mc2-item-card' + (locked ? ' is-locked' : '') + '">' +
                '<div style="display:flex; justify-content:space-between; width:100%; align-items:center;">' + badge + '<span class="mc2-lv-chip">Lv.' + tLv + '</span></div>' +
                '<div style="margin:2px 0;">' + window.bangunSVGPasukanCastle(u.id, 60) + '</div>' +
                '<div style="font-size:11.8px; font-weight:900; color:#451a03;">' + u.nama + ' <small style="color:#0b3954;">(×' + qty + ')</small></div>' +
                '<div style="font-size:9.5px; font-weight:800; color:#0284c7;">❤️' + st.hp + (st.healAmt ? (' • 💚+' + st.healAmt) : (' • 💥' + st.dmg)) + ' • ⛺' + u.space + '</div>' +
                '<div style="font-size:9px; color:#64748b; flex:1;">' + u.ket + '</div>' +
                (locked
                    ? '<button type="button" class="mypet-gray-cta sm" disabled>🔒 Barak Lv.' + u.reqBarracks + '</button>'
                    : '<div style="display:flex; gap:4px; width:100%; margin-top:4px;"><button type="button" class="mypet-green-cta sm" style="flex:1;" onclick="window.latihPasukanCastle(\'' + u.id + '\', 1)">+1 (☀️' + st.costPhoton.toLocaleString("id-ID") + ')</button>' + (qty > 0 ? '<button type="button" class="mypet-gray-cta sm" style="width:auto; padding:5px 8px;" onclick="window.hapusPasukanCastle(\'' + u.id + '\')">−1</button>' : '') + '</div>') +
            '</div>';
        }).join('') + '</div>';
    } else if (mode === "lab") {
        headCls = " is-lab-head";
        let labLv = window.ambilLevelLabRisetCastle(cd);
        title = "🧪 Lab Bio-Riset (Lv." + labLv + "/10)";
        sub = "Naikkan level 24 pasukan (HP +15%, ATK/Heal +14% per level). Maksimal level pasukan = Level Lab Bio-Riset!";

        let activeBanner = "";
        if (cd.activeResearch) {
            let uAct = window.MY_CASTLE_ARMY.find(function(x) { return x.id === cd.activeResearch.unitId; });
            let remR = Math.max(0, Number(cd.activeResearch.endAt) - Date.now());
            let atpR = window.hitungBiayaATPBypassRiset(cd.activeResearch);
            activeBanner =
                '<div class="mc2-target-row" style="background:#f3e8ff; border-color:#a855f7;">' +
                    '<div style="display:flex; align-items:center; gap:10px;">' + (uAct ? window.bangunSVGPasukanCastle(uAct.id, 46) : '') +
                        '<div><strong style="color:#581c87; font-size:13px;">🧪 Sedang Riset: ' + (uAct ? uAct.nama : cd.activeResearch.unitId) + ' ➔ Lv.' + cd.activeResearch.targetLv + '</strong><div style="font-size:11.5px; color:#6b21a8; font-weight:800;">Sisa Waktu: <span id="mc2-lab-res-timer">' + window.formatTimerCastle(remR) + '</span></div></div>' +
                    '</div>' +
                    '<button type="button" class="mc2-act-btn is-atp" onclick="window.percepatRisetPasukanDenganATP()">🧬 Selesai Instan (<span id="mc2-lab-res-atp">' + atpR.toLocaleString("id-ID") + '</span> ATP)</button>' +
                '</div>';
        }

        let resCards = window.MY_CASTLE_ARMY.map(function(u) {
            let lockedBarak = cd.barracksLevel < u.reqBarracks;
            let curLv = window.ambilLevelPasukanCastle(cd, u.id);
            let curSt = window.hitungStatPasukanLv(u, curLv);
            let nxtSt = curLv < 10 ? window.hitungStatPasukanLv(u, curLv + 1) : curSt;
            let cost = curLv < 10 ? window.hitungBiayaRisetPasukan(u, curLv) : null;
            let isRes = Boolean(cd.activeResearch && cd.activeResearch.unitId === u.id);

            let btn = "";
            if (lockedBarak) btn = '<button type="button" class="mypet-gray-cta sm" disabled>🔒 Barak Lv.' + u.reqBarracks + '</button>';
            else if (isRes) btn = '<button type="button" class="mypet-gray-cta sm" disabled>🧪 Sedang Diriset...</button>';
            else if (curLv >= 10) btn = '<button type="button" class="mypet-gray-cta sm" disabled>★ MAX Lv.10</button>';
            else if (curLv >= labLv) btn = '<button type="button" class="mypet-gray-cta sm" disabled>🔒 Lab Lv.' + (curLv + 1) + '</button>';
            else btn = '<button type="button" class="mypet-green-cta sm" onclick="window.mulaiRisetPasukanCastle(\'' + u.id + '\')">⬆️ Lv.' + (curLv + 1) + ' (☀️' + cost.photon.toLocaleString("id-ID") + ' • ⏱️' + window.formatTimerCastle(cost.secs * 1000) + ')</button>';

            let deltaTxt = curLv < 10
                ? ('❤️' + curSt.hp + '➔<b>' + nxtSt.hp + '</b> • ' + (curSt.healAmt ? ('💚' + curSt.healAmt + '➔<b>' + nxtSt.healAmt + '</b>') : ('💥' + curSt.dmg + '➔<b>' + nxtSt.dmg + '</b>')))
                : ('❤️<b>' + curSt.hp + '</b> • ' + (curSt.healAmt ? ('💚<b>' + curSt.healAmt + '</b>') : ('💥<b>' + curSt.dmg + '</b>')));

            return '<div class="mc2-item-card' + (lockedBarak ? ' is-locked' : '') + '">' +
                '<div style="display:flex; justify-content:space-between; width:100%;"><span class="cozy-tag neutral">' + u.pair + '</span><span class="mc2-lv-chip">Lv.' + curLv + '/10</span></div>' +
                '<div style="margin:2px 0;">' + window.bangunSVGPasukanCastle(u.id, 56) + '</div>' +
                '<div style="font-size:11.8px; font-weight:900; color:#451a03;">' + u.nama + '</div>' +
                '<div style="font-size:9.5px; color:#0284c7; flex:1;">' + deltaTxt + '</div>' + btn +
            '</div>';
        }).join('');

        innerHtml = activeBanner + '<div class="mc2-cards-grid">' + resCards + '</div>';
    } else if (mode === "guide") {
        headCls = " is-lab-head";
        title = "ℹ️ Panduan Dasar Bermain My Castle";
        sub = "Ringkasan aturan main untuk pemula — bangun kastil, latih pasukan, & raih trofi!";
        let tips = [
            { ico: "🏰", t: "1. Town Hall (TH) adalah Inti Kastil", d: "Menaikkan level TH akan membuka bangunan pertahanan baru (minimal 3 bangunan baru tiap TH) sekaligus menaikkan batas level maksimal semua bangunan lain." },
            { ico: "☀️", t: "2. Foton, Mesin Produksi, & Gudang", d: "Semua pembangunan, upgrade, riset, dan latihan pasukan memakai Foton. Bangun Mesin Produksi Foton (jangan lupa diklaim sebelum penuh!), serang kastil lawan untuk mencuri Foton, atau tukar Coin/ATP di Shop Foton. Perbesar Penampung Foton agar hasil rampasan tidak hangus." },
            { ico: "⛺", t: "3. Latih, Perluas Kamp, & Riset Pasukan", d: "Latih 24 jenis pasukan (darat & udara) di Barak, perbesar kuota pasukan dengan membangun/upgrade Kamp Pasukan, dan tingkatkan HP serta ATK pasukan di Lab Bio-Riset." },
            { ico: "⚔️", t: "4. Cara Menyerang & Zoom Peta Lawan", d: "Tekan SERANG! → pilih pasukan di bawah → ketuk area luar zona merah untuk menerjunkan pasukan. Cubit 2 jari untuk zoom in/out (pilihan pasukan otomatis batal saat zoom agar tidak salah tekan) dan geser 1 jari untuk melihat sekeliling benteng lawan. Jika tombol pasukan berubah merah, artinya pasukan itu habis — pilih pasukan lain." },
            { ico: "🏆", t: "5. Trofi, Lencana, & Pertahanan", d: "Menang menyerang (1–3★) menambah Trofi & menaikkan Lencana; kalah menyerang (0★) mengurangi Trofi. Saat kastilmu diserang pemain lain, kamu MENDAPAT Trofi jika musuh gagal (0★), dan kehilangan Trofi jika pertahananmu kalah (1–3★)." },
            { ico: "🛡️", t: "6. Perisai (Shield) & Mengatur Tata Letak", d: "Beli Perisai (maks. 8 jam) di menu Bangun agar kastil aman dari serangan PvP (menyerang pemain lain akan langsung membatalkan perisaimu). Tahan 0,3 detik pada bangunan untuk memindahkannya, atau klik 'Pilih 1 Baris' pada tembok untuk geser/upgrade satu barisan sekaligus." }
        ];
        innerHtml = tips.map(function(it) {
            return '<div class="mc2-target-row" style="align-items:flex-start; gap:10px;">' +
                '<div style="font-size:22px; line-height:1.1; flex-shrink:0;">' + it.ico + '</div>' +
                '<div style="flex:1;"><div style="font-size:12px; font-weight:900; color:#1e293b;">' + it.t + '</div><div style="font-size:10.5px; color:#475569; line-height:1.45; margin-top:2px;">' + it.d + '</div></div>' +
            '</div>';
        }).join('');
    } else if (mode === "logs") {
        title = "📜 Log Aktivitas My Castle";
        sub = "Riwayat pertempuran Menyerang & Bertahan (Maks. 25 catatan terakhir masing-masing).";
        let now = Date.now();
        let atkLogs = (Array.isArray(cd.attackLogs) ? cd.attackLogs : []).slice().sort(function(a, b) { return (Number(b.ts) || 0) - (Number(a.ts) || 0); });
        let defLogs = (Array.isArray(cd.defenseLogs) ? cd.defenseLogs : []).slice().sort(function(a, b) { return (Number(b.ts) || 0) - (Number(a.ts) || 0); });

        let atkHtml = atkLogs.length === 0
            ? '<div class="mc2-log-empty">Belum ada riwayat serangan.<br>Klik <b>⚔️ SERANG!</b> untuk mulai menyerang.</div>'
            : atkLogs.map(function(item) {
                let st = Math.max(0, Math.min(3, Number(item.stars) || 0));
                let won = st > 0;
                let tr = Number(item.trophy) || 0;
                let ph = Math.max(0, Math.round(Number(item.photon) || 0));
                let modeTag = item.mode === "pvp" ? '<span class="cozy-tag amber" style="font-size:8.5px; padding:1px 5px;">PvP</span>' : '<span class="cozy-tag neutral" style="font-size:8.5px; padding:1px 5px;">AI</span>';
                return '<div class="mc2-log-item ' + (won ? 'is-win' : 'is-lose') + '">' +
                    '<div class="mc2-log-top">' +
                        '<div class="mc2-log-who">' + modeTag + ' ' + (item.who || 'Lawan') + '</div>' +
                        '<div class="mc2-log-time">🕒 ' + window.formatWaktuLogCastle(item.ts) + '</div>' +
                    '</div>' +
                    '<div style="font-size:10.5px; font-weight:900; color:' + (won ? '#15803d' : '#b91c1c') + ';">' +
                        (won ? '🏆 MENANG' : '💥 KALAH') + ' • <span style="color:#d97706;">' + '★'.repeat(st) + '☆'.repeat(3 - st) + '</span> (' + (Number(item.pct) || 0) + '%)' +
                    '</div>' +
                    '<div class="mc2-log-stats">' +
                        '<span style="color:' + (tr >= 0 ? '#15803d' : '#dc2626') + ';">🏆 ' + (tr >= 0 ? '+' : '') + tr + '</span>' +
                        '<span style="color:#b45309;">☀️ +' + ph.toLocaleString("id-ID") + '</span>' +
                    '</div>' +
                '</div>';
            }).join('');

        let defHtml = defLogs.length === 0
            ? '<div class="mc2-log-empty">Belum ada serangan masuk ke kastilmu.<br>Pertahananmu masih aman!</div>'
            : defLogs.map(function(item) {
                let st = Math.max(0, Math.min(3, Number(item.stars) || 0));
                let defWon = (st === 0);
                let tr = Number(item.trophy) || 0;
                let phLoss = Math.abs(Math.round(Number(item.photon) || 0));
                let aKey = String(item.attackerKey || "").trim();
                let safeKey = aKey.replace(/'/g, "\\'");
                let aData = aKey && window.leaderboardSiswaData && window.leaderboardSiswaData[aKey] && window.leaderboardSiswaData[aKey].myWorldData && window.leaderboardSiswaData[aKey].myWorldData.castleData;
                let shRem = aData ? Math.max(0, (Number(aData.shieldUntil) || 0) - now) : 0;

                let revengeBtn = !aKey
                    ? ''
                    : (shRem > 0
                        ? '<button type="button" class="mypet-gray-cta sm" style="margin-top:3px; padding:4px 8px; font-size:9.8px;" disabled>🛡️ Perisai (' + window.formatTimerCastle(shRem) + ')</button>'
                        : '<button type="button" class="mypet-green-cta sm" style="margin-top:3px; padding:4px 8px; font-size:9.8px; background:linear-gradient(180deg,#fb923c,#dc2626); border-color:#7f1d1d;" onclick="window.serangBalikDariLogCastle(\'' + safeKey + '\')">⚔️ Serang Balik (⚡15)</button>');

                return '<div class="mc2-log-item ' + (defWon ? 'is-win' : 'is-lose') + '">' +
                    '<div class="mc2-log-top">' +
                        '<div class="mc2-log-who">⚔️ ' + (item.who || aKey || 'Penyerang') + '</div>' +
                        '<div class="mc2-log-time">🕒 ' + window.formatWaktuLogCastle(item.ts) + '</div>' +
                    '</div>' +
                    '<div style="font-size:10.5px; font-weight:900; color:' + (defWon ? '#15803d' : '#b91c1c') + ';">' +
                        (defWon ? '🛡️ BERTAHAN' : '💥 JEBOL') + ' • <span style="color:#d97706;">' + '★'.repeat(st) + '☆'.repeat(3 - st) + '</span> (' + (Number(item.pct) || 0) + '%)' +
                    '</div>' +
                    '<div class="mc2-log-stats">' +
                        '<span style="color:' + (tr >= 0 ? '#15803d' : '#dc2626') + ';">🏆 ' + (tr >= 0 ? '+' : '') + tr + '</span>' +
                        '<span style="color:' + (phLoss > 0 ? '#dc2626' : '#15803d') + ';">☀️ ' + (phLoss > 0 ? ('−' + phLoss.toLocaleString("id-ID")) : '0') + '</span>' +
                    '</div>' +
                    revengeBtn +
                '</div>';
            }).join('');

        innerHtml =
            '<div class="mc2-log-cols">' +
                '<div class="mc2-log-col">' +
                    '<div class="mc2-log-col-head is-atk"><span>⚔️ Menyerang</span><span>' + atkLogs.length + '</span></div>' +
                    atkHtml +
                '</div>' +
                '<div class="mc2-log-col">' +
                    '<div class="mc2-log-col-head is-def"><span>🛡️ Bertahan</span><span>' + defLogs.length + '</span></div>' +
                    defHtml +
                '</div>' +
            '</div>';
    } else if (mode === "photon_shop") {
        title = "☀️ Shop Foton (Energi Cahaya My Castle)";
        let curF = Math.max(0, Math.round(Number(cd.photon) || 0)), maxC = window.hitungKapasitasFotonCastle(cd), ruang = Math.max(0, maxC - curF);
        let saldoCoin = Number(lb.coin !== undefined ? lb.coin : lb.xpTersedia) || 0, curAtp = Number(cd.atp) || 0;
        sub = "Tersimpan: " + curF.toLocaleString("id-ID") + " / " + maxC.toLocaleString("id-ID") + " • Coin: 🪙 " + saldoCoin.toLocaleString("id-ID") + " • ATP: 🧬 " + curAtp.toLocaleString("id-ID");
        let defC = window._castleShortagePhoton ? Math.min(Math.max(100, window._castleShortagePhoton), Math.max(100, ruang)) : 1000;
        window._castleShortagePhoton = 0;

        innerHtml =
            '<div class="mc2-target-row" style="flex-direction:column; align-items:stretch; gap:8px;">' +
                '<div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;"><strong style="font-size:13px; color:#78350f;">🪙 1. Beli Foton dengan Coin (1 Foton = 2 Coin)</strong><span class="cozy-tag amber">Sisa Ruang: ' + ruang.toLocaleString("id-ID") + '</span></div>' +
                '<div style="display:flex; gap:6px; flex-wrap:wrap;">' + [1000, 5000, 25000, 100000].map(function(q) { return '<button type="button" class="mypet-amber-cta sm" style="flex:1; min-width:130px;" onclick="window.beliFotonDenganCoin(' + q + ')">☀️ +' + q.toLocaleString("id-ID") + '<br><small>(🪙 ' + (q * 2).toLocaleString("id-ID") + ')</small></button>'; }).join('') + '</div>' +
                '<div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;"><input type="number" id="mc2-inp-custom-foton" class="input-box" min="1" value="' + defC + '" style="margin:0; flex:1; min-width:130px; padding:7px 10px; font-weight:800;"><button type="button" class="mypet-green-cta sm" style="width:auto; padding:8px 14px;" onclick="window.beliFotonCustomCoin()">☀️ Beli Nominal</button>' + (ruang > 0 ? '<button type="button" class="mypet-amber-cta sm" style="width:auto; padding:8px 14px;" onclick="window.beliFotonDenganCoin(' + ruang + ')">⚡ Isi Penuh</button>' : '') + '</div>' +
            '</div>' +
            '<div style="display:flex; justify-content:space-between; align-items:center;"><strong style="font-size:13px; color:#065f46;">🧬 2. Beli Foton dengan ATP (50.000 = 10 ATP • 100 ATP = 700.000 Foton)</strong><button type="button" class="mypet-green-cta sm" style="width:auto; padding:4px 10px; font-size:10.5px;" onclick="window.bukaDrawerCastle(\'topup\')">+ Top-Up ATP</button></div>' +
            '<div class="mc2-cards-grid">' + window.MY_CASTLE_PHOTON_ATP_PACKS.map(function(pk) {
                return '<div class="mc2-item-card" style="padding:9px;"><span class="cozy-tag ' + (pk.tag ? 'green' : 'amber') + '">' + (pk.tag || 'Tukar ATP') + '</span><div style="font-size:24px;">☀️</div><div style="font-size:14.5px; font-weight:900; color:#b45309;">' + pk.photon.toLocaleString("id-ID") + ' Foton</div><button type="button" class="mypet-green-cta sm" style="margin-top:4px;" onclick="window.beliFotonDenganATP(\'' + pk.id + '\')">🧬 ' + pk.atp + ' ATP</button></div>';
            }).join('') + '</div>';
    } else if (mode === "attack") {
        let totalTroops = Object.values(cd.army || {}).reduce(function(a, b) { return a + (Number(b) || 0); }, 0);
        let clearedArr = Array.isArray(cd.clearedTargets) ? cd.clearedTargets : [];
        let now = Date.now();
        title = "⚔️ Pilih Target Perang (Benteng Kompartemen Anti-Drop Tengah)";
        sub = "Pasukan siap: " + totalTroops + " unit • Biaya: 15 ⚡ Stamina • Curi hingga 75% Foton (Kelebihan kapasitas hangus)!";

        let aiRows = window.MY_CASTLE_AI_STAGES.map(function(st) {
            let isDone = clearedArr.indexOf(st.id) !== -1;
            let maxLoot = Math.floor((st.storedPhoton || 2400) * 0.75);
            return '<div class="mc2-target-row' + (isDone ? ' is-cleared-stage' : '') + '">' +
                '<div style="display:flex; align-items:center; gap:10px;">' + window.bangunSVGBangunanCastle("town_hall", st.thLv, 44) +
                    '<div><div style="font-size:13px; font-weight:900; color:#451a03;">' + st.nama + ' <span class="cozy-tag amber">TH Lv.' + st.thLv + '</span>' + (isDone ? ' <span class="cozy-tag green">✓ 100%</span>' : '') + '</div><div style="font-size:11px; color:#785a3a;">Rampasan Maks: ☀️ <b>' + maxLoot.toLocaleString("id-ID") + '</b> • ⭐ <b>' + st.rewardXp + ' XP</b> • 🏆 <b>+' + st.trophy + '</b></div></div>' +
                '</div>' +
                (isDone ? '<button type="button" class="mypet-gray-cta sm" style="width:auto; padding:8px 14px;" disabled>✅ Selesai 100%</button>' : '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:8px 15px;" onclick="window.mulaiPerangCastle(\'ai\', \'' + st.id + '\')">⚔️ Serang (⚡15)</button>') +
            '</div>';
        }).join('');

        let myKey = (sessionStorage.getItem("username") || "").trim().toLowerCase();
        let friends = Object.keys(window.leaderboardSiswaData || {}).filter(function(k) {
            let it = window.leaderboardSiswaData[k];
            return it && k.toLowerCase() !== myKey && k.toLowerCase() !== "mahardika" && k.toLowerCase() !== "sbd" && it.myWorldData && it.myWorldData.castleData && (it.myWorldData.castleData.activated || (Array.isArray(it.myWorldData.castleData.buildings) && it.myWorldData.castleData.buildings.length > 0));
        }).slice(0, 10);

        let pvpHtml = friends.length > 0
            ? '<div style="font-size:12px; font-weight:900; color:#581c87; margin-top:6px;">⚔️ Raid Kastil Teman:</div>' + friends.map(function(uKey) {
                let fLb = window.leaderboardSiswaData[uKey], fCd = fLb.myWorldData.castleData, safeK = uKey.replace(/'/g, "\\'");
                let shRem = Math.max(0, (Number(fCd.shieldUntil) || 0) - now);
                return '<div class="mc2-target-row"><div style="display:flex; align-items:center; gap:10px;">' + window.bangunSVGBangunanCastle("town_hall", fCd.thLevel || 1, 44) + '<div><b>Kastil ' + (fLb.namaPanggilan || fLb.namaLengkap || uKey) + ' (TH Lv.' + (fCd.thLevel || 1) + ')</b><div style="font-size:11px; color:#64748b;">🏆 ' + (fCd.trophies || 0) + ' Trofi</div></div></div><div style="display:flex; gap:6px;"><button type="button" class="mypet-amber-cta sm" style="width:auto; padding:7px 11px;" onclick="window.kunjungiCastleSiswaLain(\'' + safeK + '\')">👁️ Visit</button>' + (shRem > 0 ? '<button type="button" class="mypet-gray-cta sm" style="width:auto; padding:7px 11px;" disabled>🛡️ Shield</button>' : '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:7px 13px;" onclick="window.mulaiPerangCastle(\'pvp\', \'' + safeK + '\')">⚔️ Raid (⚡15)</button>') + '</div></div>';
            }).join('') : '';

        innerHtml = (totalTroops === 0 ? '<div class="garden-quiz-feedback err">⚠️ Belum punya pasukan! Buka <b>⛺ Barak</b> dulu.</div>' : '') + aiRows + pvpHtml;
    } else if (mode === "topup") {
        headCls = " is-atp-head";
        title = "🧬 Top-Up Energi ATP (Khusus GoPay)";
        sub = "Saldo ATP kamu: " + (Number(cd.atp) || 0).toLocaleString("id-ID") + " ATP • Transfer GoPay lalu upload bukti ke Google Drive!";
        let payCfg = window.MY_CASTLE_PAYMENT_CONFIG;
        let selPkg = payCfg.paket.find(function(p) { return p.id === window._castleTopupSelectedPkg; }) || payCfg.paket[0];
        let eventTopupBanner = (typeof window.bangunHTMLKartuEventPGRuangLatihan === "function") ? window.bangunHTMLKartuEventPGRuangLatihan(true) : "";
        innerHtml =
            eventTopupBanner +
            '<div class="mc2-cards-grid">' + payCfg.paket.map(function(p) {
                return '<button type="button" class="mc2-item-card' + (p.id === selPkg.id ? ' is-picked-pkg' : '') + '" style="cursor:pointer; padding:8px;" onclick="window._castleTopupSelectedPkg=\'' + p.id + '\'; window.renderMyCastleUI(true);">' +
                    '<span class="cozy-tag ' + (p.tag ? 'green' : 'neutral') + '">' + (p.tag || p.label) + '</span><div style="font-size:24px;">🧬</div><div style="font-size:15px; font-weight:900; color:#065f46;">' + p.atp.toLocaleString("id-ID") + ' ATP</div><div style="font-size:12.5px; font-weight:900; color:#b45309;">Rp ' + p.hargaRp.toLocaleString("id-ID") + '</div></button>';
            }).join('') + '</div>' +
            '<div class="mc2-target-row" style="flex-direction:column; align-items:stretch; gap:10px;">' +
                '<div style="background:#f0fdf4; border:2px solid #22c55e; border-radius:12px; padding:10px 12px;"><div style="font-size:12px; font-weight:900; color:#15803d;">💚 Pembayaran Eksklusif via GoPay</div><div style="font-size:15px; font-weight:900; color:#0f172a;">' + payCfg.gopayNumber + ' <small style="font-weight:700; color:#475569;">a.n. ' + payCfg.gopayName + '</small></div><div style="font-size:12px; font-weight:900; color:#b45309; margin-top:3px;">Transfer Tepat: Rp ' + selPkg.hargaRp.toLocaleString("id-ID") + ' (' + selPkg.atp.toLocaleString("id-ID") + ' ATP)</div></div>' +
                '<div style="display:flex; flex-direction:column; gap:6px; background:#f8fafc; border:1.5px dashed #0284c7; border-radius:10px; padding:10px;"><label for="mc2-topup-proof-file" style="font-size:11.5px; font-weight:800; color:#0b3954;">📸 Upload Screenshot Bukti GoPay (Otomatis ke Google Drive):</label><input type="file" id="mc2-topup-proof-file" accept="image/*" style="font-size:11.5px;"><div id="mc2-topup-upload-status" style="font-size:11px; color:#475569; font-weight:700;">Guru akan memverifikasi di Google Drive dan menambahkan ATP ke akunmu.</div></div>' +
                '<button type="button" id="btn-kirim-topup-gopay" class="mypet-green-cta sm" onclick="window.kirimBuktiTopupGoPayKeDrive(\'' + selPkg.id + '\')">☁️ Upload Bukti ke Google Drive &amp; Kirim Pesanan</button>' +
            '</div>';
    } else if (mode === "admin_topup") {
        headCls = " is-atp-head";
        title = "💳 Admin: Kelola Bukti GoPay & Tambah ATP Manual";
        sub = "Saldo ATP Admin: 999.999.999 ATP • Tambahkan ATP ke siswa setelah verifikasi Google Drive.";
        let siswaKeys = Object.keys(window.leaderboardSiswaData || {}).filter(function(k) { let kl = k.toLowerCase(); return kl !== "mahardika" && kl !== "sbd" && window.leaderboardSiswaData[k]; }).sort();
        let preSel = window._castleAdminPreselectUser || "";
        let optSiswa = siswaKeys.map(function(k) {
            let it = window.leaderboardSiswaData[k];
            let curA = (it.myWorldData && it.myWorldData.castleData && typeof it.myWorldData.castleData.atp === "number") ? it.myWorldData.castleData.atp : 0;
            return '<option value="' + k.replace(/"/g, "&quot;") + '"' + ((preSel && k.toLowerCase() === preSel.toLowerCase()) ? ' selected' : '') + '>' + (it.namaLengkap || k) + ' (' + (it.kelas || '-') + ') — ' + curA.toLocaleString("id-ID") + ' ATP</option>';
        }).join('');
        let reqs = Array.isArray(window._castlePendingTopups) ? window._castlePendingTopups : [];
        let listHtml = reqs.length === 0 ? '<div style="text-align:center; padding:16px; color:#64748b;">Belum ada kiriman bukti GoPay.</div>' : reqs.map(function(r) {
            let safeId = String(r.id || "").replace(/'/g, "\\'");
            let driveA = r.driveUrl ? (' • <a href="' + r.driveUrl + '" target="_blank" rel="noopener" style="color:#0284c7; font-weight:800;">📂 Bukti Drive</a>') : '';
            return '<div class="mc2-target-row"><div><div style="font-size:12.5px; font-weight:900;">' + (r.nama || r.username) + ' <span class="cozy-tag neutral">' + (r.kelas || 'Siswa') + '</span></div><div style="font-size:11px; color:#475569;">' + r.id + ' • <b>' + r.atp + ' ATP</b> (Rp ' + Number(r.hargaRp || 0).toLocaleString("id-ID") + ')' + driveA + '</div></div>' +
                (r.status === "pending" ? '<div style="display:flex; gap:6px;"><button type="button" class="mypet-green-cta sm" style="width:auto; padding:6px 11px;" onclick="window.prosesApprovalTopupATP(\'' + safeId + '\', true)">✅ +' + r.atp + '</button><button type="button" class="mypet-gray-cta sm" style="width:auto; padding:6px 10px;" onclick="window.prosesApprovalTopupATP(\'' + safeId + '\', false)">✕</button></div>' : '<span class="cozy-tag ' + (r.status === "approved" ? 'green' : 'neutral') + '">' + (r.status === "approved" ? '✓ Disetujui' : '✕ Ditolak') + '</span>') + '</div>';
        }).join('');
        innerHtml =
            '<div class="mc2-target-row" style="flex-direction:column; align-items:stretch; gap:8px; background:#ecfdf5; border-color:#22c55e;">' +
                '<div style="display:flex; justify-content:space-between; align-items:center;"><strong style="font-size:13px; color:#065f46;">➕ Tambah / Kurangi ATP Manual</strong><a href="' + window.MY_CASTLE_PAYMENT_CONFIG.gdriveFolderLink + '" target="_blank" rel="noopener" style="font-size:11px; font-weight:800; color:#0284c7;">📂 Buka Folder Drive</a></div>' +
                '<div style="display:flex; gap:8px; flex-wrap:wrap;"><select id="mc2-adm-sel-siswa" class="input-box" style="margin:0; flex:1.6; min-width:190px; padding:7px 9px; font-size:12px;">' + optSiswa + '</select><input type="number" id="mc2-adm-inp-atp" class="input-box" value="25" style="margin:0; width:120px; padding:7px; text-align:center; font-weight:800;"><button type="button" class="mypet-green-cta sm" style="width:auto; padding:8px 14px;" onclick="window.adminTambahATPManualSiswa()">➕ Simpan</button></div>' +
            '</div>' + listHtml;
    }

    return '<div class="mc2-drawer-backdrop is-open" onpointerdown="event.stopPropagation();" onclick="if(event.target===this) window.tutupDrawerCastle()">' +
        '<div class="mc2-sheet" onclick="event.stopPropagation();">' +
            '<div class="mc2-sheet-head' + headCls + '"><div><strong style="font-size:15px;">' + title + '</strong><div style="font-size:11px; color:#fef3c7;">' + sub + '</div></div><button type="button" class="mc2-close-btn" onclick="window.tutupDrawerCastle()">✕</button></div>' +
            subTabsHtml +
            '<div id="mc2-drawer-scroll-body" class="mc2-sheet-body">' + innerHtml + '</div>' +
        '</div></div>';
};

// --- GOPAY GOOGLE DRIVE & ADMIN ATP HANDLERS ---
window.kompresBuktiTransferBase64 = function(file, onDone) {
    let reader = new FileReader();
    reader.onload = function(ev) {
        let img = new Image();
        img.onload = function() {
            let maxD = 1100, sc = Math.max(img.width, img.height) > maxD ? (maxD / Math.max(img.width, img.height)) : 1;
            let c = document.createElement("canvas");
            c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
            c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
            onDone(c.toDataURL("image/jpeg", 0.78).split(",")[1], "image/jpeg");
        };
        img.onerror = function() { onDone("", ""); };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
};

window.kirimBuktiTopupGoPayKeDrive = function(pkgId) {
    let payCfg = window.MY_CASTLE_PAYMENT_CONFIG;
    let pkg = payCfg.paket.find(function(p) { return p.id === pkgId; });
    let fileInput = document.getElementById("mc2-topup-proof-file");
    let statusEl = document.getElementById("mc2-topup-upload-status");
    let btnEl = document.getElementById("btn-kirim-topup-gopay");
    let file = fileInput && fileInput.files && fileInput.files[0];
    if (!pkg || !file) return alert("⚠️ Pilih screenshot bukti transfer GoPay terlebih dahulu!");

    let rawU = sessionStorage.getItem("username") || "siswa";
    let cleanKey = (typeof window.normalisasiKeySiswaPet === "function") ? window.normalisasiKeySiswaPet(rawU) : rawU.trim().toLowerCase();
    let lb = window.pastikanDataV9Expansion(rawU);
    let nama = (lb && (lb.namaLengkap || lb.namaPanggilan)) ? (lb.namaLengkap || lb.namaPanggilan) : rawU;
    let kelas = (lb && lb.kelas) ? lb.kelas : "Umum";
    let reqId = "GP_" + Date.now().toString().slice(-6) + "_" + Math.floor(10 + Math.random() * 89);
    let now = new Date();
    let waktuStr = String(now.getDate()).padStart(2, "0") + "/" + String(now.getMonth() + 1).padStart(2, "0") + " " + String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");

    if (btnEl) { btnEl.disabled = true; btnEl.textContent = "⏳ Mengunggah ke Google Drive..."; }
    window.kompresBuktiTransferBase64(file, function(b64, mime) {
        if (!b64) { if (btnEl) { btnEl.disabled = false; btnEl.textContent = "☁️ Upload Bukti ke Google Drive & Kirim Pesanan"; } return alert("❌ Gagal membaca gambar."); }
        let selesai = function(driveUrl, errTxt) {
            let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
            if (typeof window.tulisDataRestFirebase === "function") {
                window.tulisDataRestFirebase("data_guru/" + guru + "/castle_topup_requests/" + reqId, { id: reqId, username: cleanKey, nama: nama, kelas: kelas, metode: "GoPay", pkgId: pkg.id, atp: pkg.atp, hargaRp: pkg.hargaRp, driveUrl: driveUrl || "", status: "pending", waktu: waktuStr, ts: Date.now() }, "PUT");
            }
            if (btnEl) { btnEl.disabled = false; btnEl.textContent = "☁️ Upload Bukti ke Google Drive & Kirim Pesanan"; }
            if (fileInput) fileInput.value = "";
            if (statusEl) statusEl.innerHTML = errTxt ? ("<span style='color:#dc2626;'>⚠️ " + errTxt + "</span>") : ("<span style='color:#15803d;'>✅ Bukti masuk Google Drive (" + reqId + ")!</span>");
        };
        fetch(payCfg.gdriveUploadScriptUrl, { method: "POST", body: JSON.stringify({ reqId: reqId, username: cleanKey, nama: nama, kelas: kelas, atp: pkg.atp, hargaRp: pkg.hargaRp, mimeType: mime, base64: b64 }) })
            .then(function(r) { return r.json(); })
            .then(function(res) { selesai((res && res.fileUrl) ? res.fileUrl : "", (res && res.ok) ? "" : ((res && res.error) || "Respon tidak valid")); })
            .catch(function(err) { selesai(payCfg.gdriveFolderLink || "", String(err && err.message ? err.message : err)); });
    });
};

window.bukaPanelAdminTopupATP = function(preselectUser) {
    if (!window.apakahAdminCastle()) return;
    window._castleAdminPreselectUser = preselectUser || "";
    if (!window.isMyCastleModalOpen) window.bukaModalMyCastle("admin_topup");
    else { window.castleDrawerMode = "admin_topup"; window.renderMyCastleUI(true); }

    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
    if (typeof window.bacaDataRestFirebase === "function") {
        window.bacaDataRestFirebase("data_guru/" + guru + "/castle_topup_requests", function(val) {
            let arr = val ? Object.values(val) : [];
            arr.sort(function(a, b) { return (Number(b.ts) || 0) - (Number(a.ts) || 0); });
            window._castlePendingTopups = arr;
            if (window.castleDrawerMode === "admin_topup") window.renderMyCastleUI(true);
        }, null, { forceRefresh: true, ttlMs: 0 });
    }
};

window.kirimATPPermanenKeSiswaDB = function(targetKey, tambahAtp, onDone) {
    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
    let pathAtp = "data_guru/" + guru + "/leaderboard_siswa/" + targetKey + "/myWorldData/castleData/atp";
    if (typeof window.bacaDataRestFirebase === "function" && typeof window.tulisDataRestFirebase === "function") {
        window.bacaDataRestFirebase(pathAtp, function(curVal) {
            let nextAtp = Math.max(0, (Number(curVal) || 0) + (Number(tambahAtp) || 0));
            window.tulisDataRestFirebase(pathAtp, nextAtp, "PUT", function() {
                if (window.leaderboardSiswaData && window.leaderboardSiswaData[targetKey]) {
                    let lbT = window.leaderboardSiswaData[targetKey];
                    if (!lbT.myWorldData) lbT.myWorldData = {};
                    if (!lbT.myWorldData.castleData) lbT.myWorldData.castleData = {};
                    lbT.myWorldData.castleData.atp = nextAtp;
                }
                if (typeof onDone === "function") onDone(nextAtp);
            });
        }, null, { forceRefresh: true, ttlMs: 0 });
    }
};

window.adminTambahATPManualSiswa = function() {
    if (!window.apakahAdminCastle()) return;
    let sel = document.getElementById("mc2-adm-sel-siswa"), inp = document.getElementById("mc2-adm-inp-atp");
    if (!sel || !inp) return;
    let val = parseInt(inp.value, 10);
    if (!sel.value || isNaN(val) || val === 0) return alert("⚠️ Pilih siswa & jumlah ATP valid!");
    window.kirimATPPermanenKeSiswaDB(sel.value, val, function(nextAtp) {
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
        window.renderMyCastleUI(true);
        window.tampilkanToastCastle("✅ Saldo ATP " + sel.value + " kini " + nextAtp.toLocaleString("id-ID") + " ATP!");
    });
};

window.prosesApprovalTopupATP = function(reqId, isApprove) {
    if (!window.apakahAdminCastle()) return;
    let req = (window._castlePendingTopups || []).find(function(r) { return r && r.id === reqId; });
    if (!req || req.status !== "pending") return;
    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
    req.status = isApprove ? "approved" : "rejected";
    req.processedAt = Date.now();
    if (typeof window.tulisDataRestFirebase === "function") window.tulisDataRestFirebase("data_guru/" + guru + "/castle_topup_requests/" + reqId, req, "PUT");
    if (isApprove && req.username) {
        window.kirimATPPermanenKeSiswaDB(req.username, req.atp, function() { window.renderMyCastleUI(true); window.tampilkanToastCastle("✅ +" + req.atp + " ATP masuk ke " + req.nama + "!"); });
    } else window.renderMyCastleUI(true);
};

// =========================================================================
// 13. LEADERBOARD MY CASTLE (BERSIH, LENCANA TROFI, VISIT & ATTACK, LANDSCAPE)
// =========================================================================
window.pastikanModalLeaderboardCastleAda = function() {
    if (document.getElementById("modal-castle-leaderboard")) return;
    let m = document.createElement("div");
    m.id = "modal-castle-leaderboard";
    m.className = "modal-overlay";
    m.onclick = function(e) { if (e.target === m) window.tutupModalLeaderboardCastle(); };
    m.innerHTML =
        '<div class="modal-box" style="width:760px; max-width:96vw; max-height:88dvh; border-radius:18px; overflow:hidden; border:3px solid #78350f; display:flex; flex-direction:column;">' +
            '<div class="mc2-sheet-head" style="background:linear-gradient(135deg,#1e1b4b,#581c87,#9a3412);">' +
                '<div><strong style="font-size:16px;">🏰 Leaderboard My Castle (Bio-Clash)</strong><div style="font-size:11px; color:#fef08a;">Hanya siswa yang sudah mengaktifkan My Castle • Kunjungi &amp; serang kastil lawan!</div></div>' +
                '<div style="display:flex; gap:6px; align-items:center;"><button type="button" class="mypet-amber-cta sm" style="width:auto; padding:6px 12px;" onclick="window.tutupModalLeaderboardCastle(); window.bukaModalMyCastle();">🏰 Kastilku</button><button type="button" class="mc2-close-btn" onclick="window.tutupModalLeaderboardCastle()">✕</button></div>' +
            '</div>' +
            '<div id="mc2-lb-body" class="mc2-sheet-body" style="padding:14px;"></div>' +
        '</div>';
    document.body.appendChild(m);
};

window.tutupModalLeaderboardCastle = function() {
    let m = document.getElementById("modal-castle-leaderboard");
    if (m) m.style.display = "none";
    if (typeof window.pulihkanGerakSetelahOverlayWorld === "function" && window.myWorldState && window.myWorldState.isOpen) window.pulihkanGerakSetelahOverlayWorld();
    if (typeof window.apakahSesiWorldAktif === "function" && !window.apakahSesiWorldAktif() && typeof window.nonaktifkanLandscapeFullscreenMyWorld === "function") window.nonaktifkanLandscapeFullscreenMyWorld();
};

window.bukaModalLeaderboardCastle = function(forceRefresh) {
    let stat = sessionStorage.getItem("statusLogin");
    if (stat !== "siswa" && stat !== "admin") return alert("🔒 Silakan login terlebih dahulu!");
    window.pastikanModalMyCastleAda();
    window.pastikanModalLeaderboardCastleAda();
    let m = document.getElementById("modal-castle-leaderboard");
    if (typeof window.bukaModal === "function") window.bukaModal("modal-castle-leaderboard");
    else if (m) m.style.display = "flex";
    if (m && typeof window.angkatKeLapisanTeratas === "function") window.angkatKeLapisanTeratas(m);
    if (typeof window.aktifkanLandscapeFullscreenMyWorld === "function") window.aktifkanLandscapeFullscreenMyWorld();
    window.renderLeaderboardCastleUI();
    if (typeof window.muatLeaderboardPenuhSekali === "function") {
        window.muatLeaderboardPenuhSekali(function() { window.renderLeaderboardCastleUI(); }, Boolean(forceRefresh));
    }
};

window.renderLeaderboardCastleUI = function() {
    let body = document.getElementById("mc2-lb-body");
    if (!body) return;
    let myKey = (sessionStorage.getItem("username") || "").trim().toLowerCase();
    let rawMap = window.leaderboardSiswaData || {}, now = Date.now(), list = [];

    Object.keys(rawMap).forEach(function(uKey) {
        let kl = uKey.toLowerCase();
        if (kl === "mahardika" || kl === "sbd" || kl === "tamu") return;
        let item = rawMap[uKey];
        if (!item || !item.myWorldData || !item.myWorldData.castleData) return;
        let cd = item.myWorldData.castleData;
        let bList = Array.isArray(cd.buildings) ? cd.buildings : (cd.buildings ? Object.values(cd.buildings).filter(Boolean) : []);
        if (!cd.activated && bList.length === 0) return;

        let th = bList.find(function(b) { return b && b.type === "town_hall"; });
        let thLv = th ? (Number(th.level) || 1) : (Number(cd.thLevel) || 1);
        let trophies = Math.max(0, Number(cd.trophies) || 0);
        list.push({
            uKey: uKey, nama: (item.namaPanggilan || item.namaLengkap || uKey).trim(), kelas: item.kelas || "Umum",
            thLv: thLv, trophies: trophies, wins: Number(cd.wins) || 0,
            shieldRem: Math.max(0, (Number(cd.shieldUntil) || 0) - now),
            league: window.dapatkanLencanaTrofiCastle(trophies), isSelf: kl === myKey
        });
    });

    list.sort(function(a, b) { return (b.trophies - a.trophies) || (b.thLv - a.thLv) || (b.wins - a.wins); });
    let legend = window.MY_CASTLE_LEAGUES.map(function(lg) { return '<span style="background:' + lg.bg + '; color:' + lg.warna + '; border:1px solid ' + lg.border + '; padding:2px 7px; border-radius:999px; font-size:10px; font-weight:800;">' + lg.ikon + ' ' + lg.nama + ' (' + lg.minTrophy + '+)</span>'; }).join('');

    let rows = list.length === 0
        ? '<div style="text-align:center; padding:30px; background:#fff; border-radius:14px; color:#785a3a; font-weight:700;">Belum ada siswa yang mengaktifkan My Castle.<br><button type="button" class="mypet-green-cta sm" style="width:auto; padding:8px 18px; margin-top:10px;" onclick="window.tutupModalLeaderboardCastle(); window.bukaModalMyCastle();">🚀 Aktifkan Sekarang</button></div>'
        : list.map(function(it, idx) {
            let rk = idx === 0 ? "🥇" : (idx === 1 ? "🥈" : (idx === 2 ? "🥉" : "#" + (idx + 1)));
            let safeK = it.uKey.replace(/'/g, "\\'");
            let acts = it.isSelf
                ? '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:6px 12px;" onclick="window.tutupModalLeaderboardCastle(); window.bukaModalMyCastle();">🏰 Kastilku</button>'
                : '<div style="display:flex; gap:6px;"><button type="button" class="mypet-amber-cta sm" style="width:auto; padding:6px 12px;" onclick="window.kunjungiCastleSiswaLain(\'' + safeK + '\')">👁️ Visit</button>' + (it.shieldRem > 0 ? '<button type="button" class="mypet-gray-cta sm" style="width:auto; padding:6px 11px;" disabled>🛡️ Shield</button>' : '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:6px 12px; background:linear-gradient(180deg,#fb923c,#dc2626); border-color:#7f1d1d;" onclick="window.serangDariLeaderboardCastle(\'' + safeK + '\')">⚔️ Attack</button>') + '</div>';
            return '<div class="mc2-target-row" style="' + (it.isSelf ? 'border-color:#0284c7; background:#f0f9ff;' : '') + '"><div style="display:flex; align-items:center; gap:10px; flex:1;"><div style="font-size:18px; font-weight:900; width:30px; text-align:center; color:#78350f;">' + rk + '</div>' + window.bangunSVGBangunanCastle("town_hall", it.thLv, 44) + '<div><div style="font-size:13.5px; font-weight:900; display:flex; align-items:center; gap:6px; flex-wrap:wrap;"><span>' + it.nama + '</span><span style="background:' + it.league.bg + '; color:' + it.league.warna + '; border:1px solid ' + it.league.border + '; padding:1px 8px; border-radius:999px; font-size:10px; font-weight:800;">' + it.league.ikon + ' ' + it.league.nama + '</span>' + (it.shieldRem > 0 ? '<span class="cozy-tag neutral">🛡️ ' + window.formatTimerCastle(it.shieldRem) + '</span>' : '') + '</div><div style="font-size:11px; color:#475569;"><b>' + it.kelas + '</b> • TH Lv.<b>' + it.thLv + '</b> • 🏆 <b>' + it.trophies + '</b> • Menang: <b>' + it.wins + '×</b></div></div></div>' + acts + '</div>';
        }).join('');

    body.innerHTML = '<div style="background:#fff; border:1.5px solid #e2c799; border-radius:12px; padding:9px 12px;"><div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;"><span style="font-size:11.5px; font-weight:900; color:#451a03;">🏅 Lencana Trofi (' + list.length + ' Kastil Aktif):</span><button type="button" class="mypet-amber-cta sm" style="width:auto; padding:4px 10px; font-size:10.5px;" onclick="window.bukaModalLeaderboardCastle(true)">🔄 Segarkan</button></div><div style="display:flex; gap:5px; flex-wrap:wrap;">' + legend + '</div></div>' + rows;
};

window.kunjungiCastleSiswaLain = function(targetKey) {
    if (!targetKey || !window.leaderboardSiswaData || !window.leaderboardSiswaData[targetKey]) return;
    window.tutupModalLeaderboardCastle();
    window.castleVisitTargetKey = targetKey;
    window.castleReturnToLeaderboard = true;
    window.pastikanModalMyCastleAda();
    window.hentikanLoopBattleCastle();
    window.isMyCastleModalOpen = true;
    window.castleDrawerMode = "";
    window._castleBattle = null;
    window._castleCam.initialized = false;
    window.renderMyCastleUI(false);
    window.mulaiMonitorPerformaCastle();
    let m = document.getElementById("modal-my-castle");
    if (typeof window.bukaModal === "function") window.bukaModal("modal-my-castle"); else if (m) m.style.display = "flex";
    if (m && typeof window.angkatKeLapisanTeratas === "function") window.angkatKeLapisanTeratas(m);
    if (typeof window.aktifkanLandscapeFullscreenMyWorld === "function") window.aktifkanLandscapeFullscreenMyWorld();
    requestAnimationFrame(function() { window.terapkanTransformKameraCastle(true); });
};

window.serangDariLeaderboardCastle = function(targetKey) {
    window.tutupModalLeaderboardCastle();
    window.castleVisitTargetKey = "";
    window.pastikanModalMyCastleAda();
    window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    window.isMyCastleModalOpen = true;
    let m = document.getElementById("modal-my-castle");
    if (typeof window.bukaModal === "function") window.bukaModal("modal-my-castle"); else if (m) m.style.display = "flex";
    if (m && typeof window.angkatKeLapisanTeratas === "function") window.angkatKeLapisanTeratas(m);
    if (typeof window.aktifkanLandscapeFullscreenMyWorld === "function") window.aktifkanLandscapeFullscreenMyWorld();
    window.mulaiMonitorPerformaCastle();
    window.mulaiPerangCastle("pvp", targetKey);
};

// =========================================================================
// 14. ARENA PERANG 60FPS — FLOOD-FILL ANTI-DROP TENGAH + BFS MELEE + 24 PASUKAN
// =========================================================================
window._mcBfsQueue = new Int16Array(2000);
window._mcBfsParent = new Int16Array(2000);
window._mcBfsVisited = new Uint8Array(2000);

window.hentikanLoopBattleCastle = function() {
    if (window._castleBattleRaf) { cancelAnimationFrame(window._castleBattleRaf); window._castleBattleRaf = null; }
    clearInterval(window._castleDeployHoldTimer);
    window._castleDeployHoldTimer = null;
};

// Flood-Fill dari tepi luar peta: ruang kosong terkurung di dalam tembok MUSTAHIL di-drop pasukan!
window.bangunGridNoDeployFloodFill = function(bt) {
    let solid = new Uint8Array(2000);
    (bt.buildings || []).forEach(function(b) {
        if (b.hp <= 0) return;
        for (let y = b.gy; y < b.gy + b.gh; y++) {
            for (let x = b.gx; x < b.gx + b.gw; x++) {
                if (x >= 0 && x < 50 && y >= 0 && y < 40) solid[y * 50 + x] = 1;
            }
        }
    });

    let outside = new Uint8Array(2000);
    let q = window._mcBfsQueue, head = 0, tail = 0;
    let tryPush = function(x, y) {
        let idx = y * 50 + x;
        if (!solid[idx] && !outside[idx]) { outside[idx] = 1; q[tail++] = idx; }
    };
    for (let x = 0; x < 50; x++) { tryPush(x, 0); tryPush(x, 39); }
    for (let y = 0; y < 40; y++) { tryPush(0, y); tryPush(49, y); }

    let d4 = [[1,0],[-1,0],[0,1],[0,-1]];
    while (head < tail) {
        let cur = q[head++], cx = cur % 50, cy = (cur - cx) / 50;
        for (let d = 0; d < 4; d++) {
            let nx = cx + d4[d][0], ny = cy + d4[d][1];
            if (nx < 0 || nx >= 50 || ny < 0 || ny >= 40) continue;
            let nIdx = ny * 50 + nx;
            if (!solid[nIdx] && !outside[nIdx]) { outside[nIdx] = 1; q[tail++] = nIdx; }
        }
    }

    let noDeploy = new Uint8Array(2000);
    for (let i = 0; i < 2000; i++) if (!outside[i]) noDeploy[i] = 1;

    // Tambah buffer 1 petak mengelilingi setiap bangunan (tetap sisakan pinggir luar peta)
    (bt.buildings || []).forEach(function(b) {
        if (b.hp <= 0) return;
        for (let y = Math.max(1, b.gy - 1); y <= Math.min(38, b.gy + b.gh); y++) {
            for (let x = Math.max(1, b.gx - 1); x <= Math.min(48, b.gx + b.gw); x++) {
                noDeploy[y * 50 + x] = 1;
            }
        }
    });
    bt.noDeployGrid = noDeploy;

    // Pre-render latar & grid 50x40 sekali saja ke offscreen canvas (hemat ratusan draw call/detik)
    let bgC = document.createElement("canvas");
    bgC.width = 1000; bgC.height = 800;
    let bCtx = bgC.getContext("2d");
    let thm = bt.targetTheme || window.MY_CASTLE_THEMES[0];
    let gr = bCtx.createRadialGradient(500, 400, 70, 500, 400, 620);
    gr.addColorStop(0, thm.bg1); gr.addColorStop(0.65, thm.bg2); gr.addColorStop(1, thm.bg3);
    bCtx.fillStyle = gr;
    bCtx.fillRect(0, 0, 1000, 800);
    bCtx.strokeStyle = thm.gridLine || "rgba(255,255,255,0.08)";
    bCtx.lineWidth = 1;
    bCtx.beginPath();
    for (let x = 20; x < 1000; x += 20) { bCtx.moveTo(x, 0); bCtx.lineTo(x, 800); }
    for (let y = 20; y < 800; y += 20) { bCtx.moveTo(0, y); bCtx.lineTo(1000, y); }
    bCtx.stroke();
    bt.bgCanvas = bgC;

    // Pre-render Zona Merah Flood-Fill sekali saja ke offscreen canvas
    let ndC = document.createElement("canvas");
    ndC.width = 1000; ndC.height = 800;
    let nCtx = ndC.getContext("2d");
    nCtx.fillStyle = "#ef4444";
    for (let gy = 0; gy < 40; gy++) {
        for (let gx = 0; gx < 50; gx++) {
            if (noDeploy[gy * 50 + gx]) nCtx.fillRect(gx * 20, gy * 20, 20, 20);
        }
    }
    bt.noDeployCanvas = ndC;
};

window.bangunGridTembokBattle = function(bt) {
    let grid = new Uint8Array(2000);
    (bt.buildings || []).forEach(function(b) {
        if (b.hp > 0 && b.type === "cell_wall" && b.gx >= 0 && b.gx < 50 && b.gy >= 0 && b.gy < 40) grid[b.gy * 50 + b.gx] = 1;
    });
    bt.wallGrid = grid;
    bt.wallGridVersion = (bt.wallGridVersion || 0) + 1;
};

window.cariJalurMeleeGrid50x40 = function(bt, tx, ty, targetBldg) {
    if (!bt || !bt.wallGrid || !targetBldg) return null;
    let wGrid = bt.wallGrid;
    let sx = Math.max(0, Math.min(49, Math.floor(tx / bt.tilePx)));
    let sy = Math.max(0, Math.min(39, Math.floor(ty / bt.tilePx)));
    let minGx = Math.max(0, targetBldg.gx - 1), maxGx = Math.min(49, targetBldg.gx + targetBldg.gw);
    let minGy = Math.max(0, targetBldg.gy - 1), maxGy = Math.min(39, targetBldg.gy + targetBldg.gh);

    let q = window._mcBfsQueue, par = window._mcBfsParent, vis = window._mcBfsVisited;
    vis.fill(0);
    let startIdx = sy * 50 + sx, head = 0, tail = 0, foundIdx = -1;
    q[tail++] = startIdx; vis[startIdx] = 1; par[startIdx] = -1;
    let dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];

    while (head < tail) {
        let cur = q[head++], cx = cur % 50, cy = (cur - cx) / 50;
        if (cx >= minGx && cx <= maxGx && cy >= minGy && cy <= maxGy) { foundIdx = cur; break; }
        for (let d = 0; d < 8; d++) {
            let nx = cx + dirs[d][0], ny = cy + dirs[d][1];
            if (nx < 0 || nx >= 50 || ny < 0 || ny >= 40) continue;
            let nIdx = ny * 50 + nx;
            if (vis[nIdx] || wGrid[nIdx]) continue;
            if (d >= 4 && (wGrid[cy * 50 + nx] || wGrid[ny * 50 + cx])) continue;
            vis[nIdx] = 1; par[nIdx] = cur; q[tail++] = nIdx;
        }
    }
    if (foundIdx === -1) return null;

    let rev = [], stepIdx = foundIdx;
    while (stepIdx !== -1 && stepIdx !== startIdx) {
        let px = stepIdx % 50, py = (stepIdx - px) / 50;
        rev.push({ x: (px + 0.5) * bt.tilePx, y: (py + 0.5) * bt.tilePx });
        stepIdx = par[stepIdx];
        if (rev.length > 52) return null;
    }
    rev.reverse();
    return rev;
};

window.mulaiPerangCastle = function(mode, targetId) {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let cd = lb.myWorldData.castleData;
    let stageKey = (mode === "ai") ? targetId : ("pvp_" + String(targetId || "").toLowerCase());

    if (mode === "ai" && Array.isArray(cd.clearedTargets) && cd.clearedTargets.indexOf(stageKey) !== -1) {
        return alert("✅ Benteng ini sudah kamu hancurkan 100% dan tidak dapat diserang lagi!");
    }

    let totalTroops = Object.values(cd.army || {}).reduce(function(a, b) { return a + (Number(b) || 0); }, 0);
    if (totalTroops <= 0) return alert("⚠️ Belum punya pasukan! Latih pasukan dulu di ⛺ Barak.");

    let mustDropShield = false;
    if (mode === "pvp") {
        let defCd = window.leaderboardSiswaData && window.leaderboardSiswaData[targetId] && window.leaderboardSiswaData[targetId].myWorldData && window.leaderboardSiswaData[targetId].myWorldData.castleData;
        if (defCd && Number(defCd.shieldUntil) > Date.now()) return alert("🛡️ Kastil teman sedang dilindungi Perisai!");
        if (Number(cd.shieldUntil) > Date.now()) {
            if (!confirm("🛡️ Konsekuensi menyerang pemain lain: Perisaimu yang sedang aktif (" + window.formatTimerCastle(cd.shieldUntil - Date.now()) + ") akan langsung HILANG!\n\nTetap lanjut menyerang?")) return;
            mustDropShield = true;
        }
    }

    if (!window.pakaiStaminaWorld(15, "menyerang kastil")) return;

    if (mustDropShield) {
        cd.shieldUntil = 0;
        let rawU = String(sessionStorage.getItem("username") || "").trim();
        let myKey = (typeof window.normalisasiKeySiswaPet === "function") ? window.normalisasiKeySiswaPet(rawU) : rawU.toLowerCase();
        if (window.leaderboardSiswaData && window.leaderboardSiswaData[myKey] && window.leaderboardSiswaData[myKey].myWorldData && window.leaderboardSiswaData[myKey].myWorldData.castleData) {
            window.leaderboardSiswaData[myKey].myWorldData.castleData.shieldUntil = 0;
        }
        window.simpanCastleDataAman(lb);
        if (!window.apakahAdminCastle() && myKey && typeof window.tulisDataRestFirebase === "function") {
            let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
            window.tulisDataRestFirebase("data_guru/" + guru + "/leaderboard_siswa/" + myKey + "/myWorldData/castleData/shieldUntil", 0, "PUT");
        }
    }

    let targetName = "", storedPhoton = 2400, rewardXp = 65, trophyGain = 15, targetTheme = "default", srcBuildings = [];
    if (mode === "pvp" && window.leaderboardSiswaData && window.leaderboardSiswaData[targetId]) {
        let fLb = window.leaderboardSiswaData[targetId], fCd = fLb.myWorldData.castleData;
        targetName = "Kastil " + (fLb.namaPanggilan || fLb.namaLengkap || targetId);
        storedPhoton = Math.max(0, Math.round(Number(fCd.photon !== undefined ? fCd.photon : 3500) || 0));
        rewardXp = 95 * (fCd.thLevel || 1);
        trophyGain = 25;
        targetTheme = fCd.activeTheme || "default";
        srcBuildings = Array.isArray(fCd.buildings) ? fCd.buildings : Object.values(fCd.buildings || {}).filter(Boolean);
    } else {
        let st = window.MY_CASTLE_AI_STAGES.find(function(x) { return x.id === targetId; }) || window.MY_CASTLE_AI_STAGES[0];
        targetName = st.nama;
        storedPhoton = Number(st.storedPhoton) || 2400;
        rewardXp = st.rewardXp;
        trophyGain = st.trophy;
        targetTheme = st.theme || "default";
        srcBuildings = st.buildings;
    }

    window.MY_CASTLE_ARMY.forEach(function(u) {
        if ((Number((cd.army || {})[u.id]) || 0) > 0) {
            window.ambilSpriteCastle("u10_" + u.id, function() { return window.bangunSVGPasukanCastle(u.id, 68); });
        }
    });

    let wallMap = {};
    srcBuildings.forEach(function(b) { if (b.type === "cell_wall") wallMap[b.gx + "," + b.gy] = true; });
    let tilePx = 20;

    let buildings = srcBuildings.map(function(b, idx) {
        let cfg = window.MY_CASTLE_BUILDINGS[b.type] || window.MY_CASTLE_BUILDINGS.cell_wall;
        let sz = window.ambilUkuranBangunanCastle(b.type);
        let lv = Math.max(1, Math.min(10, Number(b.level) || 1));
        let maxHp = cfg.baseHp + (lv - 1) * (cfg.hpStep || 0);
        let dmg = cfg.dmg ? (cfg.dmg + (lv - 1) * (cfg.dmgStep || 0)) : 0;
        let healAmt = cfg.healAmt ? (cfg.healAmt + (lv - 1) * (cfg.healStep || 0)) : 0;
        let conn = (b.type === "cell_wall") ? { n: wallMap[b.gx + "," + (b.gy - 1)], s: wallMap[b.gx + "," + (b.gy + 1)], w: wallMap[(b.gx - 1) + "," + b.gy], e: wallMap[(b.gx + 1) + "," + b.gy] } : null;
        let spKey = "b10_" + b.type + "_lv" + lv + (conn ? ("_" + (conn.n ? 1 : 0) + (conn.s ? 1 : 0) + (conn.w ? 1 : 0) + (conn.e ? 1 : 0)) : "");
        return {
            id: "eb_" + idx, type: b.type, cfg: cfg, level: lv,
            sprite: window.ambilSpriteCastle(spKey, function() { return window.bangunSVGBangunanCastle(b.type, lv, sz.w * 28, conn); }),
            gx: b.gx, gy: b.gy, gw: sz.w, gh: sz.h,
            x: (b.gx + sz.w / 2) * tilePx, y: (b.gy + sz.h / 2) * tilePx, pxW: sz.w * tilePx, pxH: sz.h * tilePx,
            hp: maxHp, maxHp: maxHp, dmg: dmg, healAmt: healAmt,
            rangePx: (cfg.range || 0) * tilePx, splashPx: (cfg.splash || 0) * tilePx,
            cooldown: 0, healCd: 0, flash: 0, recoil: 0, beamLockId: "", beamRamp: 1
        };
    });

    let reserve = Object.assign({}, cd.army || {});
    let broughtUnits = window.MY_CASTLE_ARMY.filter(function(u) { return (Number(reserve[u.id]) || 0) > 0; });
    let troopLvSnap = {};
    broughtUnits.forEach(function(u) { troopLvSnap[u.id] = window.ambilLevelPasukanCastle(cd, u.id); });

    window.castleDrawerMode = "";
    window._castleBattle = {
        running: true, finished: false, mode: mode, stageKey: stageKey,
        targetUserKey: mode === "pvp" ? targetId : "",
        tilePx: tilePx, targetName: targetName, targetTheme: window.ambilTemaCastleAktif(targetTheme),
        targetStoredPhoton: storedPhoton, maxLootPhoton: Math.floor(storedPhoton * 0.75),
        rewardXp: rewardXp, trophyGain: trophyGain,
        buildings: buildings,
        totalScoreBuildings: buildings.filter(function(b) { return b.type !== "cell_wall"; }).length || buildings.length,
        broughtUnits: broughtUnits, reserve: reserve, troopLevels: troopLvSnap,
        selectedUnitId: "",
        troops: [], projectiles: [], effects: [], bolts: [], beams: [], floatTexts: [],
        timeLeft: 135, destructionPct: 0, thDestroyed: false, stars: 0,
        shakeTime: 0, redFlash: 0, lastMs: performance.now(), resultInfo: null
    };

    window._castleBattleCam = { x: 0, y: 0, scale: 1, initialized: false };
    window._mc2BattlePtrs.clear();
    window._mc2BattlePinch.active = false;
    window._mc2BattlePan.active = false;
    window.bangunGridNoDeployFloodFill(window._castleBattle);
    window.bangunGridTembokBattle(window._castleBattle);
    window.renderMyCastleUI(false);
    requestAnimationFrame(function() { window.terapkanTransformKameraBattle(true); });
    window.mulaiLoopBattleCastle();
};

window._castleBattleCam = { x: 0, y: 0, scale: 1, initialized: false };
window._mc2BattlePtrs = new Map();
window._mc2BattlePinch = { active: false, startDist: 0, startScale: 1, worldX: 0, worldY: 0 };
window._mc2BattlePan = { active: false, pointerId: null, startLx: 0, startLy: 0, startClientX: 0, startClientY: 0, startCamX: 0, startCamY: 0, moved: false, holdTimer: null, holdingDeploy: false };

window.ambilTitikLokalViewportBattle = function(clientX, clientY) {
    let vp = document.getElementById("mc2-battle-viewport");
    if (!vp) return { lx: clientX, ly: clientY };
    let rect = vp.getBoundingClientRect();
    let isRot = document.body.classList.contains("world-force-rotated");
    return {
        lx: isRot ? (clientY - rect.top) : (clientX - rect.left),
        ly: isRot ? (rect.right - clientX) : (clientY - rect.top)
    };
};

window.terapkanTransformKameraBattle = function(resetCenter) {
    let vp = document.getElementById("mc2-battle-viewport");
    let stage = document.getElementById("mc2-battle-stage");
    if (!vp || !stage) return;

    let vpW = vp.clientWidth || 960;
    let vpH = vp.clientHeight || 560;
    let cam = window._castleBattleCam;
    let fitScale = Math.min(vpW / 1000, vpH / 800);
    let minScale = Math.max(0.32, fitScale * 0.94);
    let maxScale = Math.max(2.3, fitScale * 2.7);

    if (resetCenter || !cam.initialized) {
        cam.scale = fitScale;
        cam.x = (vpW - 1000 * cam.scale) / 2;
        cam.y = (vpH - 800 * cam.scale) / 2;
        cam.initialized = true;
    }

    cam.scale = Math.max(minScale, Math.min(maxScale, cam.scale));
    let scW = 1000 * cam.scale, scH = 800 * cam.scale;
    cam.x = scW <= vpW ? (vpW - scW) / 2 : Math.min(0, Math.max(vpW - scW, cam.x));
    cam.y = scH <= vpH ? (vpH - scH) / 2 : Math.min(0, Math.max(vpH - scH, cam.y));

    stage.style.transform = "translate3d(" + cam.x.toFixed(1) + "px, " + cam.y.toFixed(1) + "px, 0) scale(" + cam.scale.toFixed(4) + ")";
};

window.ikatWheelZoomBattleViewport = function() {
    let vp = document.getElementById("mc2-battle-viewport");
    if (!vp || vp.getAttribute("data-bwheel") === "1") return;
    vp.setAttribute("data-bwheel", "1");
    vp.addEventListener("wheel", function(e) {
        if (!window._castleBattle || window._castleBattle.finished) return;
        e.preventDefault();
        let pt = window.ambilTitikLokalViewportBattle(e.clientX, e.clientY);
        let cam = window._castleBattleCam;
        let wx = (pt.lx - cam.x) / cam.scale, wy = (pt.ly - cam.y) / cam.scale;
        cam.scale = cam.scale * Math.max(0.82, Math.min(1.22, Math.exp(-e.deltaY * 0.0024)));
        cam.x = pt.lx - wx * cam.scale;
        cam.y = pt.ly - wy * cam.scale;
        window.terapkanTransformKameraBattle(false);
    }, { passive: false });
};

window.tampilkanToastArenaCastle = function(msg) {
    let el = document.getElementById("mc2-battle-toast");
    if (!el) return;
    el.innerHTML = msg;
    el.style.display = "block";
    clearTimeout(window._mc2BToastT);
    window._mc2BToastT = setTimeout(function() { if (el) el.style.display = "none"; }, 2200);
};

window.renderArenaPerangCastleV10 = function(root) {
    let bt = window._castleBattle;
    if (!bt) return;

    let depSlots = (bt.broughtUnits || []).map(function(u) {
        let qty = Number(bt.reserve[u.id]) || 0;
        let isEmpty = qty <= 0;
        let tLv = (bt.troopLevels && bt.troopLevels[u.id]) ? bt.troopLevels[u.id] : 1;
        let act = (!isEmpty && bt.selectedUnitId === u.id) ? " active" : "";
        let empCls = isEmpty ? " is-empty" : "";
        return '<button type="button" id="mc2-dep-' + u.id + '" class="mc2-dep-slot' + act + empCls + '" ' + (isEmpty ? 'disabled' : '') + ' onclick="window.pilihUnitDeployCastle(\'' + u.id + '\')">' +
            '<span class="mc2-dep-lv">L' + tLv + '</span>' +
            '<span id="mc2-dep-qty-' + u.id + '" class="mc2-dep-qty">' + (isEmpty ? 'HABIS' : ('x' + qty)) + '</span>' +
            '<div style="pointer-events:none; margin-top:4px;">' + window.bangunSVGPasukanCastle(u.id, 34) + '</div>' +
            '<span>' + (u.isAir ? '🦅' : '') + u.nama.split(" ")[0] + '</span>' +
        '</button>';
    }).join('');

    let resultHtml = "";
    if (bt.finished && bt.resultInfo) {
        let r = bt.resultInfo;
        let starsTxt = "★".repeat(r.stars) + "☆".repeat(3 - r.stars);
        let warnHangus = r.wastedPhoton > 0
            ? '<div style="width:100%; box-sizing:border-box; background:#fef2f2; border:1.5px solid #fca5a5; color:#b91c1c; border-radius:10px; padding:6px 10px; font-size:11.5px; font-weight:800;">🔥 <b>' + r.wastedPhoton.toLocaleString("id-ID") + ' Foton hangus!</b> Penampung Foton penuh.</div>'
            : '';
        let defNote = (bt.mode === "pvp" && typeof r.defenderTrophyDelta === "number")
            ? ('<div style="font-size:11px; font-weight:800; color:' + (r.defenderTrophyDelta > 0 ? '#b91c1c' : '#15803d') + ';">' + (r.defenderTrophyDelta > 0 ? ('🛡️ Pertahanan lawan menang (Lawan +' + r.defenderTrophyDelta + ' 🏆)') : ('💥 Pertahanan lawan jebol (Lawan ' + r.defenderTrophyDelta + ' 🏆)')) + '</div>')
            : '';
        resultHtml =
            '<div class="mc2-result-overlay">' +
                '<div class="mc2-result-card">' +
                    '<div class="mc2-result-stars" style="color:' + (r.stars > 0 ? '#f59e0b' : '#94a3b8') + ';">' + starsTxt + '</div>' +
                    '<h2 style="margin:0; font-size:20px; color:' + (r.stars > 0 ? '#15803d' : '#b91c1c') + ';">' + (r.stars > 0 ? '🏆 KEMENANGAN!' : '💥 SERANGAN GAGAL') + '</h2>' +
                    '<div style="font-size:12px; font-weight:800; color:#451a03;">Kehancuran: <b>' + r.pct + '%</b> • ' + (r.pct >= 100 ? '✅ 100% Ditaklukkan!' : (r.stars > 0 ? 'Rampasan Foton' : '🎁 Hadiah Hiburan')) + '</div>' +
                    defNote +
                    '<div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; background:#ffffff; border:2px solid #fde68a; border-radius:12px; padding:9px 12px; width:100%; box-sizing:border-box; font-weight:900; font-size:12.5px;">' +
                        '<span style="color:#d97706;">☀️ +' + r.storedAdded.toLocaleString("id-ID") + ' Foton</span>' +
                        '<span style="color:#0284c7;">⭐ +' + r.xp + ' XP</span>' +
                        '<span style="color:#7c3aed;">🏆 ' + (r.trophy >= 0 ? '+' : '') + r.trophy + '</span>' +
                    '</div>' + warnHangus +
                    '<div style="display:flex; gap:8px; width:100%; margin-top:4px;">' +
                        '<button type="button" class="mypet-green-cta sm" style="flex:1;" onclick="window._castleBattle=null; window.bukaDrawerCastle(\'army\')">⛺ Latih Pasukan</button>' +
                        '<button type="button" class="mypet-amber-cta sm" style="flex:1;" onclick="window._castleBattle=null; window.castleDrawerMode=\'\'; window.renderMyCastleUI(false); requestAnimationFrame(function(){ window.terapkanTransformKameraCastle(true); });">🏰 Kembali ke Kastil</button>' +
                    '</div>' +
                '</div>' +
            '</div>';
    }

    root.innerHTML =
        '<div id="mc2-battle-viewport" class="mc2-battle-viewport' + (bt.selectedUnitId ? ' is-deploy-ready' : '') + '" onpointerdown="window.mulaiPointerBattleViewport(event)">' +
            '<div id="mc2-battle-toast" class="mc2-toast"></div>' +
            '<div class="mc2-battle-hud-top">' +
                '<div style="display:flex; flex-direction:column; gap:4px;">' +
                    '<div class="mc2-pill is-th">⚔️ ' + bt.targetName + '</div>' +
                    '<div id="mc2-hud-pct" class="mc2-pill" style="color:#4ade80;">💥 ' + bt.destructionPct + '% • ' + '★'.repeat(bt.stars) + '☆'.repeat(3 - bt.stars) + '</div>' +
                    window.bangunHTMLBadgePerformaCastle() +
                '</div>' +
                '<div style="display:flex; align-items:center; gap:6px;">' +
                    '<div id="mc2-hud-time" class="mc2-pill" style="color:#fde047;">⏱️ ' + Math.ceil(bt.timeLeft) + 'd</div>' +
                    (!bt.finished ? '<button type="button" onclick="window.akhiriPerangCastleSekarang()" style="height:30px; padding:0 11px; border-radius:10px; border:1.5px solid #fca5a5; background:linear-gradient(180deg,#ef4444,#b91c1c); color:#ffffff; font-weight:900; font-size:11px; cursor:pointer;">🏳️ Selesai</button>' : '') +
                '</div>' +
            '</div>' +
            '<div id="mc2-battle-stage" class="mc2-battle-stage">' +
                '<canvas id="mc2-battle-canvas" width="1000" height="800" class="mc2-battle-canvas"></canvas>' +
            '</div>' +
            (!bt.finished ? '<div class="mc2-deploy-dock" onpointerdown="event.stopPropagation();">' + depSlots + '</div>' : '') +
            resultHtml +
        '</div>';

    window.terapkanTransformKameraBattle(false);
    window.ikatWheelZoomBattleViewport();
    if (bt.finished) window.gambarKanvasPerangCastleV10(bt);
};

window.pilihUnitDeployCastle = function(unitId) {
    let bt = window._castleBattle;
    if (!bt || bt.finished) return;
    if (unitId && (Number(bt.reserve[unitId]) || 0) <= 0) {
        window.tampilkanToastArenaCastle("🔴 Pasukan ini sudah habis! Pilih pasukan lain.");
        return;
    }
    bt.selectedUnitId = unitId || "";
    let vp = document.getElementById("mc2-battle-viewport");
    if (vp) vp.classList.toggle("is-deploy-ready", Boolean(bt.selectedUnitId));
    document.querySelectorAll(".mc2-dep-slot").forEach(function(b) {
        b.classList.toggle("active", Boolean(bt.selectedUnitId) && b.id === "mc2-dep-" + bt.selectedUnitId);
    });
};

window.stopDeployCastle = function() {
    clearTimeout(window._mc2BattlePan.holdTimer);
    window._mc2BattlePan.holdTimer = null;
    window._mc2BattlePan.holdingDeploy = false;
    clearInterval(window._castleDeployHoldTimer);
    window._castleDeployHoldTimer = null;
};

window.terjunkanSatuUnitDiKoordinat = function(clientX, clientY) {
    let bt = window._castleBattle;
    if (!bt || !bt.running || bt.finished) return;
    let cvs = document.getElementById("mc2-battle-canvas");
    if (!cvs) return;

    let uId = bt.selectedUnitId;
    if (!uId) {
        window.tampilkanToastArenaCastle("👇 Pilih pasukan di bawah dulu sebelum tap area lawan!");
        return;
    }
    if ((Number(bt.reserve[uId]) || 0) <= 0) {
        window.stopDeployCastle();
        window.pilihUnitDeployCastle("");
        window.tampilkanToastArenaCastle("🔴 Pasukan habis! Pilih pasukan lain di bawah.");
        return;
    }

    let rect = cvs.getBoundingClientRect();
    let isRot = document.body.classList.contains("world-force-rotated");
    let nx = isRot ? ((clientY - rect.top) / Math.max(1, rect.height)) : ((clientX - rect.left) / Math.max(1, rect.width));
    let ny = isRot ? ((rect.right - clientX) / Math.max(1, rect.width)) : ((clientY - rect.top) / Math.max(1, rect.height));
    if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;

    let x = Math.max(12, Math.min(988, nx * 1000));
    let y = Math.max(12, Math.min(788, ny * 800));

    let gx = Math.max(0, Math.min(49, Math.floor(x / bt.tilePx)));
    let gy = Math.max(0, Math.min(39, Math.floor(y / bt.tilePx)));
    if (bt.noDeployGrid && bt.noDeployGrid[gy * 50 + gx]) {
        bt.redFlash = 0.55;
        return;
    }

    let cfg = window.MY_CASTLE_ARMY.find(function(u) { return u.id === uId; });
    if (!cfg) return;
    let tLv = (bt.troopLevels && bt.troopLevels[uId]) ? bt.troopLevels[uId] : 1;
    let st = window.hitungStatPasukanLv(cfg, tLv);

    bt.reserve[uId]--;
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (lb && lb.myWorldData && lb.myWorldData.castleData && lb.myWorldData.castleData.army) {
        let rem = Math.max(0, (Number(lb.myWorldData.castleData.army[uId]) || 0) - 1);
        if (rem <= 0) delete lb.myWorldData.castleData.army[uId];
        else lb.myWorldData.castleData.army[uId] = rem;
    }

    let tPx = bt.tilePx;
    bt.troops.push({
        id: "trp_" + Date.now() + "_" + Math.random(),
        unitId: uId, cfg: cfg, level: tLv,
        sprite: window.ambilSpriteCastle("u10_" + uId, function() { return window.bangunSVGPasukanCastle(uId, 68); }),
        x: x + (Math.random() * 8 - 4), y: y + (Math.random() * 8 - 4),
        hp: st.hp, maxHp: st.hp, dmg: st.dmg, healAmt: st.healAmt,
        speedPx: cfg.speed * tPx, rangePx: cfg.range * tPx, splashPx: (cfg.splash || 0) * tPx,
        cooldown: 0, phase: Math.random() * 6, lunge: 0, slowTimer: 0, facingRight: x < 500
    });
    bt.effects.push({ type: "ring", x: x, y: y, r: 22, col: cfg.isAir ? "#38bdf8" : "#4ade80", life: 0.35, maxLife: 0.35 });

    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("click");

    let qtyEl = document.getElementById("mc2-dep-qty-" + uId);
    let btnEl = document.getElementById("mc2-dep-" + uId);
    if (bt.reserve[uId] <= 0) {
        // Pasukan habis -> tombol berubah MERAH, pilihan dibatalkan (tidak auto-pindah ke pasukan lain!)
        window.stopDeployCastle();
        if (qtyEl) qtyEl.textContent = "HABIS";
        if (btnEl) {
            btnEl.disabled = true;
            btnEl.classList.remove("active");
            btnEl.classList.add("is-empty");
        }
        window.pilihUnitDeployCastle("");
        window.tampilkanToastArenaCastle("🔴 " + cfg.nama + " habis! Pilih pasukan lain di bawah.");
    } else if (qtyEl) {
        qtyEl.textContent = "x" + bt.reserve[uId];
    }
};

// Handler Multi-Touch Arena Perang: 2 Jari = Zoom & Cancel Pilihan Army | 1 Jari Geser = Pan | 1 Jari Tap/Hold = Deploy
window.mulaiPointerBattleViewport = function(e) {
    let bt = window._castleBattle;
    if (!bt || !bt.running || bt.finished) return;
    if (e.target && e.target.closest && e.target.closest(".mc2-battle-hud-top, .mc2-deploy-dock, .mc2-result-overlay")) return;

    let pt = window.ambilTitikLokalViewportBattle(e.clientX, e.clientY);
    window._mc2BattlePtrs.set(e.pointerId, { lx: pt.lx, ly: pt.ly, clientX: e.clientX, clientY: e.clientY });

    // 2 Jari menyentuh layar -> PINCH ZOOM & BATALKAN PILIHAN PASUKAN SEGERA!
    if (window._mc2BattlePtrs.size >= 2) {
        window.stopDeployCastle();
        window._mc2BattlePan.active = false;
        if (bt.selectedUnitId) {
            window.pilihUnitDeployCastle("");
            window.tampilkanToastArenaCastle("🔍 Mode Zoom — pilih ulang pasukan untuk menerjunkan.");
        }
        let arr = Array.from(window._mc2BattlePtrs.values());
        let dist = Math.max(10, Math.hypot(arr[1].lx - arr[0].lx, arr[1].ly - arr[0].ly));
        let midX = (arr[0].lx + arr[1].lx) / 2, midY = (arr[0].ly + arr[1].ly) / 2;
        let cam = window._castleBattleCam;
        window._mc2BattlePinch = {
            active: true, startDist: dist, startScale: cam.scale,
            worldX: (midX - cam.x) / cam.scale, worldY: (midY - cam.y) / cam.scale
        };
        return;
    }

    // 1 Jari -> siapkan Pan & Hold-Deploy (tunggu 170ms agar tidak bocor jika sedang mau zoom 2 jari)
    let cam = window._castleBattleCam;
    let bPan = window._mc2BattlePan;
    window.stopDeployCastle();
    bPan.active = true;
    bPan.pointerId = e.pointerId;
    bPan.startLx = pt.lx; bPan.startLy = pt.ly;
    bPan.startClientX = e.clientX; bPan.startClientY = e.clientY;
    bPan.startCamX = cam.x; bPan.startCamY = cam.y;
    bPan.moved = false;
    bPan.holdingDeploy = false;

    if (bt.selectedUnitId) {
        let holdX = e.clientX, holdY = e.clientY;
        bPan.holdTimer = setTimeout(function() {
            if (!bPan.active || bPan.moved || window._mc2BattlePinch.active || window._mc2BattlePtrs.size > 1) return;
            bPan.holdingDeploy = true;
            window.terjunkanSatuUnitDiKoordinat(holdX, holdY);
            clearInterval(window._castleDeployHoldTimer);
            window._castleDeployHoldTimer = setInterval(function() {
                if (!bPan.holdingDeploy || window._mc2BattlePtrs.size > 1) { window.stopDeployCastle(); return; }
                let curP = window._mc2BattlePtrs.get(bPan.pointerId);
                window.terjunkanSatuUnitDiKoordinat(curP ? curP.clientX : holdX, curP ? curP.clientY : holdY);
            }, 195);
        }, 180);
    }
};

if (!window._mc2BattleInputBound) {
    window._mc2BattleInputBound = true;

    document.addEventListener("pointermove", function(e) {
        let bt = window._castleBattle;
        if (!window.isMyCastleModalOpen || !bt || bt.finished) return;

        if (window._mc2BattlePtrs.has(e.pointerId)) {
            let ptU = window.ambilTitikLokalViewportBattle(e.clientX, e.clientY);
            window._mc2BattlePtrs.set(e.pointerId, { lx: ptU.lx, ly: ptU.ly, clientX: e.clientX, clientY: e.clientY });
        }

        if (window._mc2BattlePinch.active && window._mc2BattlePtrs.size >= 2) {
            e.preventDefault();
            let arr = Array.from(window._mc2BattlePtrs.values());
            let dist = Math.max(10, Math.hypot(arr[1].lx - arr[0].lx, arr[1].ly - arr[0].ly));
            let midX = (arr[0].lx + arr[1].lx) / 2, midY = (arr[0].ly + arr[1].ly) / 2;
            let cam = window._castleBattleCam;
            cam.scale = window._mc2BattlePinch.startScale * (dist / window._mc2BattlePinch.startDist);
            cam.x = midX - window._mc2BattlePinch.worldX * cam.scale;
            cam.y = midY - window._mc2BattlePinch.worldY * cam.scale;
            window.terapkanTransformKameraBattle(false);
            return;
        }

        let bPan = window._mc2BattlePan;
        if (bPan.active && e.pointerId === bPan.pointerId && !bPan.holdingDeploy) {
            let pt = window.ambilTitikLokalViewportBattle(e.clientX, e.clientY);
            if (!bPan.moved && Math.hypot(pt.lx - bPan.startLx, pt.ly - bPan.startLy) > 9) {
                bPan.moved = true;
                clearTimeout(bPan.holdTimer);
                bPan.holdTimer = null;
            }
            if (bPan.moved) {
                e.preventDefault();
                window._castleBattleCam.x = bPan.startCamX + (pt.lx - bPan.startLx);
                window._castleBattleCam.y = bPan.startCamY + (pt.ly - bPan.startLy);
                window.terapkanTransformKameraBattle(false);
            }
        }
    }, { passive: false });

    function akhiriPointerBattle(e) {
        let bt = window._castleBattle;
        if (e && window._mc2BattlePtrs.has(e.pointerId)) window._mc2BattlePtrs.delete(e.pointerId);

        let wasPinching = window._mc2BattlePinch.active;
        if (window._mc2BattlePtrs.size < 2) window._mc2BattlePinch.active = false;

        let bPan = window._mc2BattlePan;
        if (!bPan.active || (e && e.pointerId !== bPan.pointerId)) return;

        let wasMoved = bPan.moved;
        let wasHolding = bPan.holdingDeploy;
        let tapX = e ? e.clientX : bPan.startClientX;
        let tapY = e ? e.clientY : bPan.startClientY;

        bPan.active = false;
        bPan.pointerId = null;
        window.stopDeployCastle();

        // Tap singkat 1 jari tanpa pan & tanpa pinch -> terjunkan 1 pasukan (hanya jika sudah pilih army!)
        if (!wasMoved && !wasHolding && !wasPinching && bt && bt.running && !bt.finished) {
            window.terjunkanSatuUnitDiKoordinat(tapX, tapY);
        }
    }

    document.addEventListener("pointerup", akhiriPointerBattle);
    document.addEventListener("pointercancel", akhiriPointerBattle);
}

window.akhiriPerangCastleSekarang = function() {
    let bt = window._castleBattle;
    if (!bt || bt.finished) return;
    bt.running = false;
    bt.finished = true;
    window.hentikanLoopBattleCastle();

    let stars = 0;
    if (bt.destructionPct >= 50) stars++;
    if (bt.thDestroyed) stars++;
    if (bt.destructionPct >= 100) stars = 3;

    let maxLoot = Number(bt.maxLootPhoton) || 0;
    let stolenPhoton = 0, xpGain = 0, trophyDelta = 0, defenderTrophyDelta = 0;

    if (stars === 0) {
        if (bt.destructionPct > 0) {
            stolenPhoton = Math.min(Math.round(maxLoot * 0.05), Math.max(10, Math.round(maxLoot * 0.05 * (bt.destructionPct / 45))));
            xpGain = Math.max(5, Math.round(bt.rewardXp * 0.10));
        }
        trophyDelta = -12;
        defenderTrophyDelta = 12;
    } else if (stars === 1) {
        stolenPhoton = Math.round(maxLoot * 0.45);
        xpGain = Math.round(bt.rewardXp * 0.50);
        trophyDelta = Math.round(bt.trophyGain * 0.4);
        defenderTrophyDelta = -trophyDelta;
    } else if (stars === 2) {
        stolenPhoton = Math.round(maxLoot * 0.75);
        xpGain = Math.round(bt.rewardXp * 0.75);
        trophyDelta = Math.round(bt.trophyGain * 0.75);
        defenderTrophyDelta = -trophyDelta;
    } else {
        stolenPhoton = maxLoot;
        xpGain = bt.rewardXp;
        trophyDelta = bt.trophyGain;
        defenderTrophyDelta = -trophyDelta;
    }

    let rawU = String(sessionStorage.getItem("username") || "").trim();
    let myCleanKey = (typeof window.normalisasiKeySiswaPet === "function") ? window.normalisasiKeySiswaPet(rawU) : rawU.toLowerCase();
    let lb = window.pastikanDataV9Expansion(rawU);
    let myDisplayName = (lb && (lb.namaPanggilan || lb.namaLengkap)) ? String(lb.namaPanggilan || lb.namaLengkap).trim() : rawU;
    let nowTs = Date.now();

    let addedPhoton = stolenPhoton, wastedPhoton = 0;
    if (lb && lb.myWorldData && lb.myWorldData.castleData) {
        let cd = lb.myWorldData.castleData;
        if (stars > 0) cd.wins++; else cd.losses++;
        cd.trophies = Math.max(0, (Number(cd.trophies) || 0) + trophyDelta);
        if (bt.mode === "ai" && bt.destructionPct >= 100 && bt.stageKey) {
            if (!Array.isArray(cd.clearedTargets)) cd.clearedTargets = [];
            if (cd.clearedTargets.indexOf(bt.stageKey) === -1) cd.clearedTargets.push(bt.stageKey);
        }
        if (stolenPhoton > 0 && !window.apakahAdminCastle()) {
            let maxCap = window.hitungKapasitasFotonCastle(cd);
            let curP = Math.max(0, Math.round(Number(cd.photon) || 0));
            let freeSp = Math.max(0, maxCap - curP);
            addedPhoton = Math.min(stolenPhoton, freeSp);
            wastedPhoton = Math.max(0, stolenPhoton - addedPhoton);
            cd.photon = curP + addedPhoton;
        }
        if (xpGain > 0) { lb.xpTotal = (Number(lb.xpTotal) || 0) + xpGain; lb.xp = lb.xpTotal; }

        // Catat ke Log Menyerang milik sendiri
        if (!Array.isArray(cd.attackLogs)) cd.attackLogs = [];
        cd.attackLogs.unshift({
            id: "atk_" + nowTs + "_" + Math.floor(Math.random() * 999),
            mode: bt.mode,
            targetKey: bt.targetUserKey || bt.stageKey || "",
            who: bt.targetName,
            stars: stars,
            pct: bt.destructionPct,
            trophy: trophyDelta,
            photon: addedPhoton,
            ts: nowTs
        });
        if (cd.attackLogs.length > 25) cd.attackLogs = cd.attackLogs.slice(0, 25);

        window.simpanCastleDataAman(lb);
        if (typeof window.perbaruiTampilanSaldoXPPet === "function") window.perbaruiTampilanSaldoXPPet();
        if (typeof window.perbaruiUIHeaderProfilSiswa === "function") window.perbaruiUIHeaderProfilSiswa();
        window.perbaruiBadgeMyWorld();
    }

    // Update Trofi, Foton, Shield, & Log Bertahan milik Defender di Firebase (PvP)
    if (bt.mode === "pvp" && bt.targetUserKey && !window.apakahAdminCastle()) {
        let defKey = bt.targetUserKey;
        let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
        let baseDef = "data_guru/" + guru + "/leaderboard_siswa/" + defKey + "/myWorldData/castleData";
        let defMemCd = (window.leaderboardSiswaData && window.leaderboardSiswaData[defKey] && window.leaderboardSiswaData[defKey].myWorldData)
            ? window.leaderboardSiswaData[defKey].myWorldData.castleData
            : null;

        if (typeof window.bacaDataRestFirebase === "function" && typeof window.tulisDataRestFirebase === "function") {
            // 1. Update Trofi Defender
            window.bacaDataRestFirebase(baseDef + "/trophies", function(curDefTr) {
                let baseTr = (curDefTr !== null && curDefTr !== undefined) ? Number(curDefTr) : Number(defMemCd && defMemCd.trophies);
                let nextDefTr = Math.max(0, (isNaN(baseTr) ? 0 : baseTr) + defenderTrophyDelta);
                window.tulisDataRestFirebase(baseDef + "/trophies", nextDefTr, "PUT");
                if (defMemCd) defMemCd.trophies = nextDefTr;
            }, null, { forceRefresh: true, ttlMs: 0 });

            // 2. Kurangi Foton Defender jika ada yang dicuri
            if (stolenPhoton > 0) {
                window.bacaDataRestFirebase(baseDef + "/photon", function(curDefVal) {
                    let curD = Math.max(0, Math.round(Number(curDefVal !== null && curDefVal !== undefined ? curDefVal : bt.targetStoredPhoton) || 0));
                    let sisaD = Math.max(0, curD - stolenPhoton);
                    window.tulisDataRestFirebase(baseDef + "/photon", sisaD, "PUT");
                    if (defMemCd) defMemCd.photon = sisaD;
                }, null, { forceRefresh: true, ttlMs: 0 });
            }

            // 3. Pasang Perisai 6 jam jika pertahanan kalah / rusak >= 30%
            if (stars > 0 || bt.destructionPct >= 30) {
                let shieldEnd = nowTs + (6 * 3600 * 1000);
                window.tulisDataRestFirebase(baseDef + "/shieldUntil", shieldEnd, "PUT");
                if (defMemCd) defMemCd.shieldUntil = shieldEnd;
            }

            // 4. Catat ke Log Bertahan Defender
            let defEntry = {
                id: "def_" + nowTs + "_" + Math.floor(Math.random() * 999),
                attackerKey: myCleanKey,
                who: myDisplayName,
                stars: stars,
                pct: bt.destructionPct,
                trophy: defenderTrophyDelta,
                photon: -stolenPhoton,
                ts: nowTs
            };
            window.bacaDataRestFirebase(baseDef + "/defenseLogs", function(curLogs) {
                let arr = Array.isArray(curLogs) ? curLogs : (curLogs ? Object.values(curLogs).filter(Boolean) : []);
                arr.unshift(defEntry);
                if (arr.length > 25) arr = arr.slice(0, 25);
                window.tulisDataRestFirebase(baseDef + "/defenseLogs", arr, "PUT");
                if (defMemCd) defMemCd.defenseLogs = arr;
            }, null, { forceRefresh: true, ttlMs: 0 });
        }
    }

    bt.stars = stars;
    bt.resultInfo = {
        stars: stars, pct: bt.destructionPct, photon: stolenPhoton,
        storedAdded: addedPhoton, wastedPhoton: wastedPhoton,
        xp: xpGain, trophy: trophyDelta, defenderTrophyDelta: defenderTrophyDelta
    };
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld(stars > 0 ? "levelup" : "error");
    window.renderMyCastleUI(false);
};

window.mulaiLoopBattleCastle = function() {
    window.hentikanLoopBattleCastle();
    let bt = window._castleBattle;
    if (!bt) return;
    bt.lastMs = performance.now();

    function applyDmgBldg(cur, b, dmgVal) {
        if (!b || b.hp <= 0) return;
        let prev = b.hp;
        b.hp = Math.max(0, b.hp - dmgVal);
        b.flash = 0.14;
        if (!window._castlePerf.lowFx && cur.floatTexts.length < 24) {
            cur.floatTexts.push({ x: b.x + (Math.random() * 14 - 7), y: b.y - b.pxH / 2, txt: "-" + Math.round(dmgVal), col: "#fef08a", life: 0.55 });
        }
        if (prev > 0 && b.hp <= 0) {
            if (cur.effects.length < 36) cur.effects.push({ type: "smoke", x: b.x, y: b.y, r: Math.max(22, b.pxW * 0.45), col: "#e2e8f0", life: 0.5, maxLife: 0.5 });
            if (b.type === "town_hall") cur.shakeTime = 0.45;
            if (b.type === "cell_wall") window.bangunGridTembokBattle(cur);
        }
    }
    function distEdge(tx, ty, b) {
        return Math.hypot(Math.max(0, Math.abs(tx - b.x) - b.pxW / 2), Math.max(0, Math.abs(ty - b.y) - b.pxH / 2));
    }

    function step(nowMs) {
        let cur = window._castleBattle;
        if (!cur || !cur.running || cur.finished || !window.isMyCastleModalOpen) { window._castleBattleRaf = null; return; }
        let dt = Math.min(0.05, Math.max(0.008, (nowMs - cur.lastMs) / 1000));
        cur.lastMs = nowMs;

        cur.timeLeft = Math.max(0, cur.timeLeft - dt);
        if (cur.shakeTime > 0) cur.shakeTime = Math.max(0, cur.shakeTime - dt);
        if (cur.redFlash > 0) cur.redFlash = Math.max(0, cur.redFlash - dt);
        cur.beams = [];

        let aliveBldgs = cur.buildings.filter(function(b) { return b.hp > 0; });
        let aliveScore = aliveBldgs.filter(function(b) { return b.type !== "cell_wall"; });
        let aliveTroops = cur.troops.filter(function(t) { return t.hp > 0; });
        let bfsBudget = window._castlePerf.lowFx ? 3 : 5;

        // 1. Update 24 Jenis Pasukan (BFS Melee + Splash Healer + Wall Drill + Air)
        aliveTroops.forEach(function(t) {
            t.phase += dt * (t.slowTimer > 0 ? 5 : 10);
            t.cooldown = Math.max(0, t.cooldown - dt);
            if (t.lunge > 0) t.lunge = Math.max(0, t.lunge - dt * 4);
            if (t.slowTimer > 0) t.slowTimer = Math.max(0, t.slowTimer - dt);
            let curSpd = t.speedPx * (t.slowTimer > 0 ? 0.45 : 1.0);

            if (t.cfg.pref === "heal") {
                let groundAllies = aliveTroops.filter(function(o) { return o.id !== t.id && !o.cfg.isAir && o.cfg.pref !== "heal"; });
                let basePool = groundAllies.length > 0 ? groundAllies : aliveTroops.filter(function(o) { return o.id !== t.id && o.cfg.pref !== "heal"; });
                let injured = basePool.filter(function(o) { return o.hp < o.maxHp; });
                let allies = injured.length > 0 ? injured : basePool;
                if (allies.length === 0) return;

                let tgt = allies[0], bestD = 99999;
                allies.forEach(function(o) { let d = Math.hypot(o.x - t.x, o.y - t.y); if (d < bestD) { bestD = d; tgt = o; } });
                t.facingRight = tgt.x >= t.x;
                if (bestD > t.rangePx) {
                    t.x += ((tgt.x - t.x) / bestD) * curSpd * dt;
                    t.y += ((tgt.y - t.y) / bestD) * curSpd * dt;
                } else if (t.cooldown <= 0 && tgt.hp < tgt.maxHp) {
                    t.cooldown = t.cfg.rate;
                    if (t.splashPx > 0) {
                        aliveTroops.forEach(function(al) {
                            if (al.id !== t.id && al.cfg.pref !== "heal" && al.hp < al.maxHp && Math.hypot(al.x - tgt.x, al.y - tgt.y) <= t.splashPx) {
                                al.hp = Math.min(al.maxHp, al.hp + t.healAmt);
                            }
                        });
                        cur.effects.push({ type: "ring", x: tgt.x, y: tgt.y, r: t.splashPx, col: "#86efac", life: 0.4, maxLife: 0.4 });
                    } else {
                        tgt.hp = Math.min(tgt.maxHp, tgt.hp + t.healAmt);
                        cur.effects.push({ type: "ring", x: tgt.x, y: tgt.y, r: 24, col: "#4ade80", life: 0.35, maxLife: 0.35 });
                    }
                    cur.floatTexts.push({ x: tgt.x, y: tgt.y - 20, txt: "+" + t.healAmt, col: "#4ade80", life: 0.65 });
                }
                return;
            }

            let pool = aliveScore;
            if (t.cfg.pref === "wall") {
                let walls = aliveBldgs.filter(function(b) { return b.type === "cell_wall"; });
                if (walls.length > 0) pool = walls;
            } else if (t.cfg.pref === "defense") {
                let defs = aliveBldgs.filter(function(b) { return b.cfg.tipe === "defense" || b.cfg.tipe === "hybrid"; });
                if (defs.length > 0) pool = defs;
            }
            if (pool.length === 0) pool = aliveBldgs;
            if (pool.length === 0) return;

            let best = null, bestD = 99999;
            pool.forEach(function(b) { let d = distEdge(t.x, t.y, b); if (d < bestD) { bestD = d; best = b; } });
            if (!best) return;

            let isGroundMelee = !t.cfg.isAir && !t.cfg.jumpWall && !t.cfg.isBomber && t.cfg.pref !== "wall" && t.rangePx <= 42;
            let attackTarget = best;

            if (bestD > t.rangePx) {
                if (isGroundMelee) {
                    if (bfsBudget > 0 && (!t.pathChecked || t.pathVer !== cur.wallGridVersion || t.pathTargetId !== best.id)) {
                        bfsBudget--;
                        t.path = window.cariJalurMeleeGrid50x40(cur, t.x, t.y, best);
                        t.pathIdx = 0; t.pathVer = cur.wallGridVersion; t.pathTargetId = best.id; t.pathChecked = true;
                    }
                    if (t.path && t.path.length > 0 && t.pathIdx < t.path.length) {
                        let wp = t.path[t.pathIdx], wdx = wp.x - t.x, wdy = wp.y - t.y, wdDist = Math.hypot(wdx, wdy);
                        if (wdDist <= 9 && t.pathIdx < t.path.length - 1) { t.pathIdx++; wp = t.path[t.pathIdx]; wdx = wp.x - t.x; wdy = wp.y - t.y; wdDist = Math.hypot(wdx, wdy); }
                        if (wdDist > 0.5) { t.facingRight = wdx >= 0; t.x += (wdx / wdDist) * curSpd * dt; t.y += (wdy / wdDist) * curSpd * dt; }
                        return;
                    } else {
                        let wallsAlive = aliveBldgs.filter(function(w) { return w.type === "cell_wall"; });
                        if (wallsAlive.length > 0) {
                            let pickW = null, bestSc = 99999;
                            wallsAlive.forEach(function(w) { let sc = Math.hypot(w.x - t.x, w.y - t.y) + Math.hypot(w.x - best.x, w.y - best.y) * 0.45; if (sc < bestSc) { bestSc = sc; pickW = w; } });
                            if (pickW) { attackTarget = pickW; bestD = distEdge(t.x, t.y, attackTarget); }
                        }
                    }
                }
                if (bestD > t.rangePx) {
                    t.facingRight = attackTarget.x >= t.x;
                    let ctrD = Math.max(1, Math.hypot(attackTarget.x - t.x, attackTarget.y - t.y));
                    t.x += ((attackTarget.x - t.x) / ctrD) * curSpd * dt;
                    t.y += ((attackTarget.y - t.y) / ctrD) * curSpd * dt;
                    return;
                }
            }

            t.facingRight = attackTarget.x >= t.x;
            if (t.cooldown <= 0) {
                if (t.cfg.isBomber) {
                    t.hp = 0; cur.shakeTime = 0.28;
                    cur.effects.push({ type: "ring", x: t.x, y: t.y, r: t.splashPx || 56, col: "#c084fc", life: 0.42, maxLife: 0.42 });
                    cur.effects.push({ type: "smoke", x: t.x, y: t.y, r: 40, col: "#e9d5ff", life: 0.5, maxLife: 0.5 });
                    aliveBldgs.forEach(function(b) { if (distEdge(t.x, t.y, b) <= (t.splashPx || 56)) applyDmgBldg(cur, b, b.type === "cell_wall" ? t.dmg * 6 : t.dmg); });
                    return;
                }
                t.cooldown = t.cfg.rate; t.lunge = 1.0;
                if (t.cfg.projCol) {
                    cur.projectiles.push({ from: "troop", x: t.x, y: t.y - (t.cfg.isAir ? 22 : 6), sx: t.x, sy: t.y - 6, tx: attackTarget.x, ty: attackTarget.y, targetRef: attackTarget, dmg: t.dmg, col: t.cfg.projCol, pType: t.cfg.projType, splash: t.splashPx, speed: 340, prog: 0 });
                } else {
                    let finalDmg = (attackTarget.type === "cell_wall" && t.cfg.wallMult) ? (t.dmg * t.cfg.wallMult) : t.dmg;
                    if (t.splashPx > 0) {
                        aliveBldgs.forEach(function(b) { if (distEdge(attackTarget.x, attackTarget.y, b) <= t.splashPx) applyDmgBldg(cur, b, finalDmg); });
                        cur.effects.push({ type: "ring", x: attackTarget.x, y: attackTarget.y, r: t.splashPx, col: "#fb923c", life: 0.28, maxLife: 0.28 });
                    } else {
                        applyDmgBldg(cur, attackTarget, finalDmg);
                        cur.effects.push({ type: "ring", x: attackTarget.x, y: attackTarget.y, r: 15, col: "#fde047", life: 0.22, maxLife: 0.22 });
                    }
                }
            }
        });

        // 2. Update 30 Menara Pertahanan & Support
        aliveTroops = cur.troops.filter(function(t) { return t.hp > 0; });
        aliveBldgs.forEach(function(b) {
            if (b.flash > 0) b.flash = Math.max(0, b.flash - dt);
            if (b.recoil > 0) b.recoil = Math.max(0, b.recoil - dt * 5);

            if ((b.cfg.tipe === "support" || b.cfg.tipe === "hybrid") && b.healAmt > 0) {
                b.healCd = Math.max(0, (b.healCd || 0) - dt);
                if (b.healCd <= 0) {
                    let healed = false;
                    aliveBldgs.forEach(function(o) {
                        if (o.id !== b.id && o.hp > 0 && o.hp < o.maxHp && Math.hypot(o.x - b.x, o.y - b.y) <= b.rangePx) {
                            o.hp = Math.min(o.maxHp, o.hp + b.healAmt);
                            cur.floatTexts.push({ x: o.x, y: o.y - o.pxH / 2, txt: "+" + b.healAmt, col: "#4ade80", life: 0.6 });
                            healed = true;
                        }
                    });
                    if (healed) { b.healCd = 2.2; cur.effects.push({ type: "ring", x: b.x, y: b.y, r: b.rangePx * 0.6, col: "#4ade80", life: 0.45, maxLife: 0.45 }); }
                }
                if (b.cfg.tipe === "support") return;
            }

            if ((b.cfg.tipe !== "defense" && b.cfg.tipe !== "hybrid") || b.dmg <= 0) return;
            b.cooldown = Math.max(0, b.cooldown - dt);

            let tMode = b.cfg.targetMode || "both", nearT = null, nearD = b.rangePx;
            aliveTroops.forEach(function(t) {
                if (tMode === "ground" && t.cfg.isAir) return;
                if (tMode === "air" && !t.cfg.isAir) return;
                let d = Math.hypot(t.x - b.x, t.y - b.y);
                if (d <= nearD) { nearD = d; nearT = t; }
            });
            if (!nearT) { b.beamLockId = ""; b.beamRamp = 1; return; }

            if (b.cfg.projType === "beam") {
                if (b.beamLockId === nearT.id) b.beamRamp = Math.min(2.8, b.beamRamp + dt * 0.55);
                else { b.beamLockId = nearT.id; b.beamRamp = 1; }
                cur.beams.push({ x1: b.x, y1: b.y - 18, x2: nearT.x, y2: nearT.y - (nearT.cfg.isAir ? 20 : 6), width: 2.2 + b.beamRamp * 1.4 });
                if (b.cooldown <= 0) {
                    b.cooldown = b.cfg.rate;
                    nearT.hp = Math.max(0, nearT.hp - (b.dmg * b.beamRamp * b.cfg.rate * 1.25));
                    cur.effects.push({ type: "ring", x: nearT.x, y: nearT.y, r: 12, col: b.cfg.projCol || "#fb923c", life: 0.16, maxLife: 0.16 });
                }
                return;
            }

            if (b.cooldown > 0) return;
            b.cooldown = b.cfg.rate; b.recoil = 1.0;

            if (b.cfg.projType === "bolt") {
                nearT.hp = Math.max(0, nearT.hp - b.dmg);
                cur.bolts.push({ x1: b.x, y1: b.y - 16, x2: nearT.x, y2: nearT.y - (nearT.cfg.isAir ? 20 : 6), life: 0.19 });
                cur.effects.push({ type: "ring", x: nearT.x, y: nearT.y, r: 18, col: b.cfg.projCol || "#38bdf8", life: 0.22, maxLife: 0.22 });
            } else if (b.cfg.projType === "bite") {
                nearT.hp = Math.max(0, nearT.hp - b.dmg);
                cur.effects.push({ type: "ring", x: nearT.x, y: nearT.y, r: 22, col: b.cfg.projCol || "#fb7185", life: 0.25, maxLife: 0.25 });
            } else if (b.cfg.projType === "wind") {
                cur.effects.push({ type: "ring", x: b.x, y: b.y, r: 95, col: "#fef08a", life: 0.35, maxLife: 0.35 });
                aliveTroops.forEach(function(t) {
                    if (!t.cfg.isAir) return;
                    let dx = t.x - b.x, dy = t.y - b.y, d = Math.hypot(dx, dy);
                    if (d <= b.rangePx && d > 1) {
                        t.hp = Math.max(0, t.hp - b.dmg);
                        t.x = Math.max(16, Math.min(984, t.x + (dx / d) * 44));
                        t.y = Math.max(16, Math.min(784, t.y + (dy / d) * 44));
                        t.slowTimer = 2.4;
                    }
                });
            } else if (b.cfg.projType === "eagle3") {
                for (let k = 0; k < 3; k++) {
                    cur.projectiles.push({ from: "def", targetMode: tMode, x: b.x, y: b.y - 20, sx: b.x, sy: b.y - 20, tx: nearT.x + (k - 1) * 18, ty: nearT.y + (k - 1) * 10, targetRef: nearT, dmg: Math.round(b.dmg * 0.5), col: "#fde047", pType: "mortar", splash: b.splashPx, slowSec: 0, speed: 240 - k * 16, prog: 0 });
                }
            } else {
                cur.projectiles.push({ from: "def", targetMode: tMode, x: b.x, y: b.y - 14, sx: b.x, sy: b.y - 14, tx: nearT.x, ty: nearT.y, targetRef: nearT, dmg: b.dmg, col: b.cfg.projCol || "#ef4444", pType: b.cfg.projType, splash: b.splashPx, slowSec: b.cfg.slowSec || 0, speed: b.cfg.projType === "mortar" ? 215 : (b.cfg.projType === "xbow" ? 420 : 320), prog: 0 });
            }
        });

        // 3. Proyektil, Petir, Efek, Teks
        for (let i = cur.projectiles.length - 1; i >= 0; i--) {
            let p = cur.projectiles[i];
            if (p.pType !== "mortar" && p.targetRef && p.targetRef.hp > 0) { p.tx = p.targetRef.x; p.ty = p.targetRef.y; }
            let dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy);
            p.prog = Math.min(1, 1 - (d / Math.max(1, Math.hypot(p.tx - p.sx, p.ty - p.sy))));
            if (d <= p.speed * dt + 8) {
                if (p.from === "troop") {
                    if (p.splash > 0) cur.buildings.forEach(function(b) { if (b.hp > 0 && distEdge(p.tx, p.ty, b) <= p.splash) applyDmgBldg(cur, b, p.dmg); });
                    else if (p.targetRef && p.targetRef.hp > 0) applyDmgBldg(cur, p.targetRef, p.dmg);
                } else {
                    if (p.splash > 0) {
                        cur.troops.forEach(function(t) {
                            if (t.hp <= 0) return;
                            if (p.targetMode === "ground" && t.cfg.isAir) return;
                            if (p.targetMode === "air" && !t.cfg.isAir) return;
                            if (Math.hypot(t.x - p.tx, t.y - p.ty) <= p.splash) { t.hp = Math.max(0, t.hp - p.dmg); if (p.slowSec > 0) t.slowTimer = Math.max(t.slowTimer || 0, p.slowSec); }
                        });
                    } else if (p.targetRef && p.targetRef.hp > 0) {
                        p.targetRef.hp = Math.max(0, p.targetRef.hp - p.dmg);
                        if (p.slowSec > 0) p.targetRef.slowTimer = Math.max(p.targetRef.slowTimer || 0, p.slowSec);
                    }
                }
                cur.effects.push({ type: "ring", x: p.tx, y: p.ty, r: p.splash || 16, col: p.col, life: 0.28, maxLife: 0.28 });
                cur.projectiles.splice(i, 1);
            } else { p.x += (dx / d) * p.speed * dt; p.y += (dy / d) * p.speed * dt; }
        }
        for (let k = cur.bolts.length - 1; k >= 0; k--) { cur.bolts[k].life -= dt; if (cur.bolts[k].life <= 0) cur.bolts.splice(k, 1); }
        for (let j = cur.effects.length - 1; j >= 0; j--) { cur.effects[j].life -= dt; if (cur.effects[j].life <= 0) cur.effects.splice(j, 1); }
        for (let f = cur.floatTexts.length - 1; f >= 0; f--) { cur.floatTexts[f].life -= dt; cur.floatTexts[f].y -= dt * 24; if (cur.floatTexts[f].life <= 0) cur.floatTexts.splice(f, 1); }

        let destroyedScore = cur.buildings.filter(function(b) { return b.type !== "cell_wall" && b.hp <= 0; }).length;
        cur.destructionPct = Math.min(100, Math.round((destroyedScore / Math.max(1, cur.totalScoreBuildings)) * 100));
        let thB = cur.buildings.find(function(b) { return b.type === "town_hall"; });
        cur.thDestroyed = Boolean(thB && thB.hp <= 0);
        cur.stars = (cur.destructionPct >= 100) ? 3 : ((cur.destructionPct >= 50 ? 1 : 0) + (cur.thDestroyed ? 1 : 0));

        let pctEl = document.getElementById("mc2-hud-pct"), timeEl = document.getElementById("mc2-hud-time");
        if (pctEl) pctEl.textContent = "💥 " + cur.destructionPct + "% • " + "★".repeat(cur.stars) + "☆".repeat(3 - cur.stars);
        if (timeEl) timeEl.textContent = "⏱️ " + Math.ceil(cur.timeLeft) + "d";

        window.gambarKanvasPerangCastleV10(cur);

        let remRes = Object.values(cur.reserve).reduce(function(a, b) { return a + (Number(b) || 0); }, 0);
        let remLive = cur.troops.filter(function(t) { return t.hp > 0; }).length;
        if (cur.destructionPct >= 100 || cur.timeLeft <= 0 || (remRes === 0 && remLive === 0)) {
            window.akhiriPerangCastleSekarang();
            return;
        }
        window._castleBattleRaf = requestAnimationFrame(step);
    }

    window._castleBattleRaf = requestAnimationFrame(step);
};

window.gambarKanvasPerangCastleV10 = function(bt) {
    let cvs = document.getElementById("mc2-battle-canvas");
    if (!cvs) return;
    let ctx = cvs.getContext("2d");
    let thm = bt.targetTheme || window.MY_CASTLE_THEMES[0];

    ctx.save();
    if (bt.shakeTime > 0) ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);

    if (bt.bgCanvas) {
        ctx.drawImage(bt.bgCanvas, 0, 0);
    } else {
        ctx.fillStyle = thm.bg2;
        ctx.fillRect(0, 0, 1000, 800);
    }

    if (bt.noDeployCanvas && (bt.redFlash > 0 || bt.troops.length === 0)) {
        ctx.save();
        ctx.globalAlpha = bt.redFlash > 0 ? 0.30 : 0.12;
        ctx.drawImage(bt.noDeployCanvas, 0, 0);
        ctx.restore();
    }

    bt.buildings.forEach(function(b) {
        if (b.hp > 0) return;
        ctx.fillStyle = "rgba(30,41,59,0.38)";
        ctx.beginPath(); ctx.ellipse(b.x, b.y + 4, Math.max(10, b.pxW * 0.35), Math.max(6, b.pxH * 0.2), 0, 0, Math.PI * 2); ctx.fill();
    });

    let groundDraw = [];
    bt.buildings.forEach(function(b) { if (b.hp > 0) groundDraw.push({ kind: "b", y: b.y + b.pxH * 0.4, obj: b }); });
    bt.troops.forEach(function(t) { if (t.hp > 0 && !t.cfg.isAir) groundDraw.push({ kind: "t", y: t.y, obj: t }); });
    groundDraw.sort(function(a, b) { return a.y - b.y; });
    let airTroops = bt.troops.filter(function(t) { return t.hp > 0 && t.cfg.isAir; }).sort(function(a, b) { return a.y - b.y; });

    groundDraw.forEach(function(item) {
        if (item.kind === "b") {
            let b = item.obj, dw = b.pxW * 1.12, dh = b.pxH * 1.12, sc = 1 + (b.recoil || 0) * 0.1;
            ctx.save(); ctx.translate(b.x, b.y); ctx.scale(sc, 2 - sc);
            if (b.sprite && b.sprite.complete && b.sprite.naturalWidth > 0) ctx.drawImage(b.sprite, -dw / 2, -dh / 2, dw, dh);
            ctx.restore();
            if (b.flash > 0) { ctx.fillStyle = "rgba(239,68,68,0.35)"; ctx.beginPath(); ctx.arc(b.x, b.y, Math.max(12, b.pxW * 0.38), 0, Math.PI * 2); ctx.fill(); }
            if (b.hp < b.maxHp) {
                let bw = Math.max(20, b.pxW * 0.68), pct = b.hp / b.maxHp;
                ctx.fillStyle = "#0f172a"; ctx.fillRect(b.x - bw / 2, b.y - b.pxH / 2 - 7, bw, 5);
                ctx.fillStyle = pct > 0.45 ? "#22c55e" : "#ef4444"; ctx.fillRect(b.x - bw / 2 + 1, b.y - b.pxH / 2 - 6, (bw - 2) * pct, 3);
            }
        } else {
            let t = item.obj, bob = Math.abs(Math.sin(t.phase)) * 3.5, lungeX = (t.lunge || 0) * (t.facingRight ? 5 : -5);
            let sz = t.cfg.space >= 6 ? 44 : (t.cfg.space >= 3 ? 36 : 30);
            ctx.fillStyle = "rgba(15,23,42,0.28)"; ctx.beginPath(); ctx.ellipse(t.x, t.y + sz * 0.34, sz * 0.28, 4, 0, 0, Math.PI * 2); ctx.fill();
            ctx.save(); ctx.translate(t.x + lungeX, t.y - bob); if (!t.facingRight) ctx.scale(-1, 1);
            if (t.sprite && t.sprite.complete && t.sprite.naturalWidth > 0) ctx.drawImage(t.sprite, -sz / 2, -sz / 2, sz, sz);
            ctx.restore();
            let pct = t.hp / t.maxHp;
            ctx.fillStyle = "#0f172a"; ctx.fillRect(t.x - 12, t.y - sz / 2 - 7, 24, 4);
            ctx.fillStyle = t.slowTimer > 0 ? "#fde047" : "#38bdf8"; ctx.fillRect(t.x - 11, t.y - sz / 2 - 6, 22 * pct, 2);
        }
    });

    airTroops.forEach(function(t) {
        let hover = Math.sin(t.phase * 0.7) * 4, sz = t.cfg.space >= 8 ? 50 : (t.cfg.space >= 5 ? 42 : 34);
        ctx.fillStyle = "rgba(15,23,42,0.25)"; ctx.beginPath(); ctx.ellipse(t.x, t.y + 12, sz * 0.3, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.translate(t.x, t.y - 22 - hover); if (!t.facingRight) ctx.scale(-1, 1);
        if (t.sprite && t.sprite.complete && t.sprite.naturalWidth > 0) ctx.drawImage(t.sprite, -sz / 2, -sz / 2, sz, sz);
        ctx.restore();
        let pct = t.hp / t.maxHp;
        ctx.fillStyle = "#0f172a"; ctx.fillRect(t.x - 13, t.y - 22 - sz / 2 - 8, 26, 4.5);
        ctx.fillStyle = t.slowTimer > 0 ? "#fde047" : "#f472b6"; ctx.fillRect(t.x - 12, t.y - 22 - sz / 2 - 7, 24 * pct, 2.5);
    });

    bt.beams.forEach(function(bm) {
        ctx.strokeStyle = "rgba(251,146,60,0.75)"; ctx.lineWidth = bm.width + 3; ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
        ctx.strokeStyle = "#fef08a"; ctx.lineWidth = bm.width * 0.55; ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
    });
    bt.projectiles.forEach(function(p) {
        let arcY = p.pType === "mortar" ? (Math.sin(p.prog * Math.PI) * 62) : 0;
        if (arcY > 2) { ctx.fillStyle = "rgba(15,23,42,0.26)"; ctx.beginPath(); ctx.ellipse(p.x, p.y, 6, 3, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = p.col || "#fde047"; ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(p.x, p.y - arcY, p.pType === "mortar" ? 7 : (p.pType === "rocket" ? 6 : 4), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    bt.bolts.forEach(function(b) {
        let m1x = b.x1 + (b.x2 - b.x1) * 0.35 + (Math.random() - 0.5) * 18, m1y = b.y1 + (b.y2 - b.y1) * 0.35 + (Math.random() - 0.5) * 18;
        let m2x = b.x1 + (b.x2 - b.x1) * 0.70 + (Math.random() - 0.5) * 18, m2y = b.y1 + (b.y2 - b.y1) * 0.70 + (Math.random() - 0.5) * 18;
        ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(m1x, m1y); ctx.lineTo(m2x, m2y); ctx.lineTo(b.x2, b.y2); ctx.stroke();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(m1x, m1y); ctx.lineTo(m2x, m2y); ctx.lineTo(b.x2, b.y2); ctx.stroke();
    });
    bt.effects.forEach(function(ef) {
        let prog = 1 - (ef.life / Math.max(0.01, ef.maxLife));
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - prog);
        if (ef.type === "smoke") { ctx.fillStyle = ef.col; ctx.beginPath(); ctx.arc(ef.x, ef.y - prog * 20, ef.r * (0.4 + prog * 0.85), 0, Math.PI * 2); ctx.fill(); }
        else { ctx.strokeStyle = ef.col; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(ef.x, ef.y, ef.r * (0.3 + prog * 0.9), 0, Math.PI * 2); ctx.stroke(); }
        ctx.restore();
    });
    ctx.font = "900 11px Poppins, sans-serif"; ctx.textAlign = "center";
    bt.floatTexts.forEach(function(ft) {
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, ft.life * 2));
        ctx.fillStyle = "#0f172a"; ctx.fillText(ft.txt, ft.x + 1, ft.y + 1);
        ctx.fillStyle = ft.col; ctx.fillText(ft.txt, ft.x, ft.y);
        ctx.restore();
    });
    ctx.restore();
};

// =========================================================================
// 15. INTEGRASI PORTAL MY WORLD, TOMBOL HEADER, LANDSCAPE HP, & ADMIN MODAL
// =========================================================================
(function pasangIntegrasiMyWorldDanAdminV10() {
    let centerDoorX = 53.5, centerDoorY = 52.5, centerExitX = 53.5, centerExitY = 57.5;

    if (Array.isArray(window.MY_WORLD_ZONES)) {
        let zExist = window.MY_WORLD_ZONES.find(function(z) { return z.id === "castle"; });
        if (zExist) { zExist.doorX = centerDoorX; zExist.doorY = centerDoorY; zExist.exitX = centerExitX; zExist.exitY = centerExitY; }
        else window.MY_WORLD_ZONES.push({ id: "castle", nama: "Portal Perang (My Castle)", labelSingkat: "🏰 My Castle", doorX: centerDoorX, doorY: centerDoorY, exitX: centerExitX, exitY: centerExitY });
    }

    if (typeof window.apakahSesiWorldAktif === "function" && !window.apakahSesiWorldAktif._v10Castle) {
        let origSesi = window.apakahSesiWorldAktif;
        window.apakahSesiWorldAktif = function() {
            let lbEl = document.getElementById("modal-castle-leaderboard");
            let lbOpen = Boolean(lbEl && lbEl.style.display && lbEl.style.display !== "none");
            return Boolean(origSesi() || window.isMyCastleModalOpen || lbOpen);
        };
        window.apakahSesiWorldAktif._v10Castle = true;
    }
    if (typeof window._MYWORLD_GAME_MODAL_SELECTOR === "string" && window._MYWORLD_GAME_MODAL_SELECTOR.indexOf("#modal-my-castle") === -1) {
        window._MYWORLD_GAME_MODAL_SELECTOR += ", #modal-my-castle, #modal-castle-leaderboard";
    }

    window.pastikanTombolCastleDiHeaderMyWorld = function() {
        let modal = document.getElementById("modal-my-world");
        let hudRight = modal ? modal.querySelector(".myworld-hud-right") : null;
        if (!hudRight || document.getElementById("btn-myworld-castle-lb")) return;
        let btn = document.createElement("button");
        btn.type = "button"; btn.id = "btn-myworld-castle-lb"; btn.className = "world-biodex-hud-btn";
        btn.style.cssText = "background:linear-gradient(135deg,#7c3aed,#c2410c); color:#ffffff; border-color:#fde047;";
        btn.title = "Leaderboard My Castle — Visit & Serang Kastil Lawan";
        btn.innerHTML = "🏰 My Castle";
        btn.onclick = function(e) {
            e.stopPropagation();
            if (typeof window.resetTotalInputGerakWorld === "function") window.resetTotalInputGerakWorld(false);
            window.bukaModalLeaderboardCastle(false);
        };
        hudRight.insertBefore(btn, hudRight.firstChild);
    };

    let origUI = window.pasangUIStardewMinimapDanAnalog;
    if (typeof origUI === "function" && !origUI._v10Castle) {
        window.pasangUIStardewMinimapDanAnalog = function() {
            origUI.apply(this, arguments);
            let fac = document.getElementById("ow-facilities-layer");
            if (fac) {
                let btnC = document.getElementById("world-zone-castle");
                if (!btnC) {
                    btnC = document.createElement("button");
                    btnC.type = "button"; btnC.id = "world-zone-castle"; btnC.className = "world-zone-btn ow-castle-portal-btn";
                    btnC.title = "Portal Menuju My Castle (Bio-Clash)";
                    btnC.onclick = function(e) { e.stopPropagation(); window.arahkanAvatarKeZona("castle"); };
                    btnC.innerHTML = '<span style="font-size:32px; line-height:1; z-index:2;">🏰</span><span style="font-size:10px; font-weight:900; color:#ffffff; text-shadow:0 1px 4px #000; z-index:2; margin-top:2px;">My Castle</span>';
                    fac.appendChild(btnC);
                }
                btnC.style.left = centerDoorX + "%"; btnC.style.top = centerDoorY + "%";
            }
            let mm = document.getElementById("myworld-ml-minimap");
            if (mm) {
                let dot = mm.querySelector(".d-cas");
                if (!dot) { dot = document.createElement("span"); dot.className = "ow-ml-dot d-cas"; dot.textContent = "🏰"; mm.insertBefore(dot, document.getElementById("ow-ml-viewport-rect")); }
                dot.style.left = centerDoorX + "%"; dot.style.top = centerDoorY + "%";
            }
            window.pastikanTombolCastleDiHeaderMyWorld();
        };
        window.pasangUIStardewMinimapDanAnalog._v10Castle = true;
    }

    let origBukaW = window.bukaModalMyWorld;
    if (typeof origBukaW === "function" && !origBukaW._v10Castle) {
        window.bukaModalMyWorld = function() { origBukaW.apply(this, arguments); window.pastikanTombolCastleDiHeaderMyWorld(); };
        window.bukaModalMyWorld._v10Castle = true;
    }

    let origMasuk = window.masukKeZonaMyWorld;
    if (typeof origMasuk === "function" && !origMasuk._v10Castle) {
        window.masukKeZonaMyWorld = function(zoneId) {
            if (zoneId === "castle") {
                let z = window.MY_WORLD_ZONES.find(function(x) { return x.id === "castle"; });
                let ws = window.myWorldState;
                ws.openedFromHub = true;
                if (z) { ws.x = z.exitX; ws.y = z.exitY; }
                if (typeof window.resetTotalInputGerakWorld === "function") window.resetTotalInputGerakWorld(false);
                window.tutupModalMyWorld(false);
                document.body.classList.add("from-myworld-hub");
                window.bukaModalMyCastle();
                return;
            }
            origMasuk.apply(this, arguments);
        };
        window.masukKeZonaMyWorld._v10Castle = true;
    }

    window.sisipkanTombolATPDiModalPengaturanSiswa = function() {
        if (!window.apakahAdminCastle()) return;
        document.querySelectorAll(".modal-overlay").forEach(function(m) {
            if (!m || m.id === "modal-my-castle") return;
            let head = m.querySelector(".modal-header"), body = m.querySelector(".modal-body");
            if (!head || !body || head.textContent.indexOf("Pengaturan Data Siswa") === -1 || body.querySelector("#btn-admin-open-castle-atp")) return;

            let bar = document.createElement("div");
            bar.style.cssText = "display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; background:linear-gradient(135deg,#ecfdf5,#d1fae5); border:2px solid #10b981; border-radius:10px; padding:10px 12px; margin:0 0 12px 0;";
            bar.innerHTML = '<div><div style="font-size:12.5px; font-weight:900; color:#065f46;">🧬 Manajemen Energi ATP (My Castle)</div><div style="font-size:11px; color:#047857;">Cek bukti GoPay di Google Drive &amp; tambahkan saldo ATP siswa secara manual.</div></div><button type="button" id="btn-admin-open-castle-atp" class="btn-action" style="background:linear-gradient(135deg,#0284c7,#0369a1); color:#ffffff; width:auto; padding:8px 14px; font-size:12px; font-weight:800; border-radius:9px;">💳 Kelola &amp; Tambah ATP</button>';
            bar.querySelector("#btn-admin-open-castle-atp").onclick = function() {
                let selUser = "";
                let selects = body.querySelectorAll("select");
                for (let i = 0; i < selects.length; i++) {
                    let v = selects[i].value;
                    if (v && v !== "Semua" && window.leaderboardSiswaData && window.leaderboardSiswaData[v]) { selUser = v; break; }
                }
                window.bukaPanelAdminTopupATP(selUser);
            };
            body.insertBefore(bar, body.firstChild);
        });
    };

    if (typeof window.bukaModal === "function" && !window.bukaModal._v10AdminAtp) {
        let origBM = window.bukaModal;
        window.bukaModal = function() { let r = origBM.apply(this, arguments); setTimeout(window.sisipkanTombolATPDiModalPengaturanSiswa, 80); return r; };
        window.bukaModal._v10AdminAtp = true;
    }

    document.addEventListener("DOMContentLoaded", function() {
        setTimeout(window.pastikanTombolCastleDiHeaderMyWorld, 900);
        setTimeout(window.sisipkanTombolATPDiModalPengaturanSiswa, 1000);
    });
    document.addEventListener("click", function() { if (window.isMyCastleModalOpen) return; setTimeout(window.sisipkanTombolATPDiModalPengaturanSiswa, 120); });
})();

// =========================================================================
// 16. EVENT RUANG LATIHAN -> HADIAH ATP MY CASTLE
//     - Periode: 29 Nov 2026 12:00 WIB s.d. 3 Des 2026 08:00 WIB
//     - 200 PG Benar = +100 ATP | 500 PG Benar = +200 ATP
// =========================================================================
window.MY_CASTLE_PG_EVENT_CONFIG = {
    id: "eventPgNov2026",
    judul: "Event Latihan PG -> ATP My Castle",
    startMs: new Date("2026-11-29T12:00:00+07:00").getTime(),
    endMs:   new Date("2026-12-03T08:00:00+07:00").getTime(),
    milestones: [
        { key: "claimed200", target: 200, atp: 300, label: "200 PG Benar" },
        { key: "claimed500", target: 500, atp: 400, label: "500 PG Benar" } // Ubah ke 200 jika ingin total 500 ATP
    ]
};

window._mcPgEventState = {
    lastDirectAt: 0,
    cloudSyncedKey: "",
    lastObservedPg: null
};

window.statusWaktuEventPGCastle = function() {
    let cfg = window.MY_CASTLE_PG_EVENT_CONFIG;
    let now = Date.now();
    if (now < cfg.startMs) return { phase: "upcoming", remMs: cfg.startMs - now };
    if (now <= cfg.endMs)  return { phase: "active",   remMs: cfg.endMs - now };
    return { phase: "ended", remMs: 0 };
};

window.ambilKeyBackupEventPGCastle = function(cleanKey) {
    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
    return "mc_evt_pg_nov26_" + guru + "_" + cleanKey;
};

window.ambilDataEventPGCastleSiswa = function(rawU) {
    let uName = String(rawU || sessionStorage.getItem("username") || "").trim();
    if (!uName) return null;
    let cleanKey = (typeof window.normalisasiKeySiswaPet === "function") ? window.normalisasiKeySiswaPet(uName) : uName.toLowerCase();
    let lb = (typeof window.pastikanDataV9Expansion === "function") ? window.pastikanDataV9Expansion(uName) : (window.leaderboardSiswaData ? window.leaderboardSiswaData[cleanKey] : null);
    if (!lb) return null;

    if (!lb.myWorldData) lb.myWorldData = {};
    if (!lb.myWorldData.castleData) window.pastikanStrukturCastleData(lb.myWorldData);
    let cd = lb.myWorldData.castleData;
    let evKey = window.MY_CASTLE_PG_EVENT_CONFIG.id;

    let memEv = (cd[evKey] && typeof cd[evKey] === "object") ? cd[evKey] : null;
    let locEv = null;
    try {
        let rawL = localStorage.getItem(window.ambilKeyBackupEventPGCastle(cleanKey));
        if (rawL) locEv = JSON.parse(rawL);
    } catch (e) {}

    let merged = {
        pgBenar: Math.max(0, Number(memEv && memEv.pgBenar) || 0, Number(locEv && locEv.pgBenar) || 0),
        claimed200: Boolean((memEv && memEv.claimed200) || (locEv && locEv.claimed200)),
        claimed500: Boolean((memEv && memEv.claimed500) || (locEv && locEv.claimed500)),
        updatedAt: Math.max(Number(memEv && memEv.updatedAt) || 0, Number(locEv && locEv.updatedAt) || 0)
    };
    cd[evKey] = merged;
    return { lb: lb, cd: cd, ev: merged, cleanKey: cleanKey };
};

window.simpanProgresEventPGCastleKeServer = function(pack) {
    if (!pack || !pack.ev || !pack.cleanKey) return;
    pack.ev.updatedAt = Date.now();
    try { localStorage.setItem(window.ambilKeyBackupEventPGCastle(pack.cleanKey), JSON.stringify(pack.ev)); } catch (e) {}

    if (window.apakahAdminCastle()) return;
    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
    let evKey = window.MY_CASTLE_PG_EVENT_CONFIG.id;
    if (typeof window.tulisDataRestFirebase === "function") {
        window.tulisDataRestFirebase("data_guru/" + guru + "/leaderboard_siswa/" + pack.cleanKey + "/myWorldData/castleData/" + evKey, pack.ev, "PUT");
    }
};

window.prosesKlaimHadiahEventPGCastle = function(pack, silent) {
    if (!pack || !pack.ev) return 0;
    let cfg = window.MY_CASTLE_PG_EVENT_CONFIG;
    let totalAtpBaru = 0;
    let rincian = [];

    cfg.milestones.forEach(function(ms) {
        if (pack.ev.pgBenar >= ms.target && !pack.ev[ms.key]) {
            pack.ev[ms.key] = true;
            totalAtpBaru += ms.atp;
            rincian.push(ms.label + " (+" + ms.atp + " ATP)");
        }
    });

    if (totalAtpBaru <= 0) return 0;

    window.simpanProgresEventPGCastleKeServer(pack);

    if (!window.apakahAdminCastle()) {
        if (typeof window.kirimATPPermanenKeSiswaDB === "function") {
            window.kirimATPPermanenKeSiswaDB(pack.cleanKey, totalAtpBaru, function(nextAtp) {
                pack.cd.atp = nextAtp;
                if (window._mcCastleGoodCache && window._mcCastleGoodCache[pack.cleanKey]) {
                    window._mcCastleGoodCache[pack.cleanKey].atp = nextAtp;
                }
                try { localStorage.setItem(window.ambilKeyBackupCastle(pack.cleanKey), JSON.stringify(pack.cd)); } catch (e) {}
                if (window.isMyCastleModalOpen && !window._castleBattle) window.renderMyCastleUI(true);
            });
        } else {
            pack.cd.atp = (Number(pack.cd.atp) || 0) + totalAtpBaru;
            window.simpanCastleDataAman(pack.lb);
        }
    }

    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    if (!silent) {
        let pesan = "🎉 Selamat! Target Event Ruang Latihan tercapai: " + rincian.join(" & ") + " sudah masuk ke My Castle!";
        if (window.isMyCastleModalOpen && typeof window.tampilkanToastCastle === "function") {
            window.tampilkanToastCastle(pesan);
        } else {
            alert(pesan);
        }
    }
    window.segarkanBannerEventPGCastle();
    return totalAtpBaru;
};

// FUNGSI UTAMA: Panggil window.catatPGBenarEventCastle(1) saat siswa menjawab PG dengan BENAR di Ruang Latihan
window.catatPGBenarEventCastle = function(jumlahBenar) {
    let stat = sessionStorage.getItem("statusLogin");
    if (stat !== "siswa" && stat !== "admin") return false;
    let stW = window.statusWaktuEventPGCastle();
    if (stW.phase !== "active") return false;

    let add = Math.max(1, parseInt(jumlahBenar, 10) || 1);
    let pack = window.ambilDataEventPGCastleSiswa();
    if (!pack) return false;

    window._mcPgEventState.lastDirectAt = Date.now();
    pack.ev.pgBenar = (Number(pack.ev.pgBenar) || 0) + add;
    window.simpanProgresEventPGCastleKeServer(pack);
    window.prosesKlaimHadiahEventPGCastle(pack, false);
    window.segarkanBannerEventPGCastle();
    return true;
};

window.sinkronEventPGCastleDariCloud = function() {
    let rawU = String(sessionStorage.getItem("username") || "").trim();
    if (!rawU || window.apakahAdminCastle()) return;
    let cleanKey = (typeof window.normalisasiKeySiswaPet === "function") ? window.normalisasiKeySiswaPet(rawU) : rawU.toLowerCase();
    if (window._mcPgEventState.cloudSyncedKey === cleanKey) return;
    window._mcPgEventState.cloudSyncedKey = cleanKey;

    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
    let evKey = window.MY_CASTLE_PG_EVENT_CONFIG.id;
    if (typeof window.bacaDataRestFirebase !== "function") return;

    window.bacaDataRestFirebase("data_guru/" + guru + "/leaderboard_siswa/" + cleanKey + "/myWorldData/castleData/" + evKey, function(cloudEv) {
        if (!cloudEv || typeof cloudEv !== "object") return;
        let pack = window.ambilDataEventPGCastleSiswa(rawU);
        if (!pack) return;
        pack.ev.pgBenar = Math.max(pack.ev.pgBenar, Number(cloudEv.pgBenar) || 0);
        pack.ev.claimed200 = Boolean(pack.ev.claimed200 || cloudEv.claimed200);
        pack.ev.claimed500 = Boolean(pack.ev.claimed500 || cloudEv.claimed500);
        try { localStorage.setItem(window.ambilKeyBackupEventPGCastle(cleanKey), JSON.stringify(pack.ev)); } catch (e) {}
        window.prosesKlaimHadiahEventPGCastle(pack, true);
        window.segarkanBannerEventPGCastle();
    }, null, { forceRefresh: true, ttlMs: 0 });
};

window.bangunHTMLKartuEventPGRuangLatihan = function(isInsideCastle) {
    let cfg = window.MY_CASTLE_PG_EVENT_CONFIG;
    let stW = window.statusWaktuEventPGCastle();
    let pack = window.ambilDataEventPGCastleSiswa();
    let pg = pack ? (Number(pack.ev.pgBenar) || 0) : 0;
    let c200 = Boolean(pack && pack.ev.claimed200);
    let c500 = Boolean(pack && pack.ev.claimed500);
    let pct = Math.min(100, Math.round((pg / 500) * 100));

    let badgeWaktu = "";
    if (stW.phase === "upcoming") {
        badgeWaktu = '<span style="background:#fef3c7; color:#92400e; padding:2px 8px; border-radius:999px; font-size:10px; font-weight:800;">⏳ Mulai dalam ' + window.formatTimerCastle(stW.remMs) + '</span>';
    } else if (stW.phase === "active") {
        badgeWaktu = '<span style="background:#dcfce7; color:#166534; padding:2px 8px; border-radius:999px; font-size:10px; font-weight:800;">🔥 Aktif • Sisa ' + window.formatTimerCastle(stW.remMs) + '</span>';
    } else {
        badgeWaktu = '<span style="background:#f1f5f9; color:#475569; padding:2px 8px; border-radius:999px; font-size:10px; font-weight:800;">⏹️ Event Berakhir</span>';
    }

    let atp200 = cfg.milestones[0].atp;
    let atp500 = cfg.milestones[1].atp;

    let pill200 = c200
        ? '<span style="background:#16a34a; color:#ffffff; padding:3px 9px; border-radius:8px; font-size:10.5px; font-weight:800;">✅ 200 PG -> +' + atp200 + ' ATP Diterima</span>'
        : (pg >= 200
            ? '<button type="button" onclick="window.prosesKlaimHadiahEventPGCastle(window.ambilDataEventPGCastleSiswa(), false)" style="border:none; background:#f59e0b; color:#451a03; padding:3px 9px; border-radius:8px; font-size:10.5px; font-weight:900; cursor:pointer;">🎁 Klaim +' + atp200 + ' ATP</button>'
            : '<span style="background:#ffffff; color:#065f46; border:1px solid #86efac; padding:3px 9px; border-radius:8px; font-size:10.5px; font-weight:800;">🎯 200 PG -> +' + atp200 + ' ATP</span>');

    let pill500 = c500
        ? '<span style="background:#16a34a; color:#ffffff; padding:3px 9px; border-radius:8px; font-size:10.5px; font-weight:800;">✅ 500 PG -> +' + atp500 + ' ATP Diterima</span>'
        : (pg >= 500
            ? '<button type="button" onclick="window.prosesKlaimHadiahEventPGCastle(window.ambilDataEventPGCastleSiswa(), false)" style="border:none; background:#f59e0b; color:#451a03; padding:3px 9px; border-radius:8px; font-size:10.5px; font-weight:900; cursor:pointer;">🎁 Klaim +' + atp500 + ' ATP</button>'
            : '<span style="background:#ffffff; color:#581c87; border:1px solid #d8b4fe; padding:3px 9px; border-radius:8px; font-size:10.5px; font-weight:800;">🏆 500 PG -> +' + atp500 + ' ATP</span>');

    return '<div class="mc2-pg-event-card" style="background:linear-gradient(135deg,#ecfdf5,#fefce8,#f3e8ff); border:2px solid #10b981; border-radius:12px; padding:10px 12px; margin:' + (isInsideCastle ? '0 0 6px 0' : '10px 0') + '; font-family:\'Poppins\',sans-serif; box-shadow:0 4px 12px rgba(6,95,70,0.12);">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">' +
            '<div style="font-size:12.5px; font-weight:900; color:#065f46;">🧬 ' + cfg.judul + '</div>' +
            badgeWaktu +
        '</div>' +
        '<div style="font-size:10.5px; color:#475569; margin:3px 0 6px 0; font-weight:700;">Berlaku: 29 Nov 2026 (12.00 WIB) – 3 Des 2026 (08.00 WIB) • Progres kamu: <b style="color:#0f172a;">' + pg.toLocaleString("id-ID") + ' / 500 PG Benar</b></div>' +
        '<div style="width:100%; height:9px; background:#e2e8f0; border-radius:999px; overflow:hidden; margin-bottom:7px; border:1px solid #cbd5e1;">' +
            '<div style="width:' + pct + '%; height:100%; background:linear-gradient(90deg,#10b981,#f59e0b,#8b5cf6); transition:width 0.3s;"></div>' +
        '</div>' +
        '<div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">' + pill200 + pill500 + '</div>' +
    '</div>';
};

window.segarkanBannerEventPGCastle = function() {
    let host = document.getElementById("mc2-event-pg-latihan-slot");
    if (host) {
        let stW = window.statusWaktuEventPGCastle();
        // Sembunyikan otomatis 24 jam setelah event berakhir jika sudah diklaim semua
        let pack = window.ambilDataEventPGCastleSiswa();
        let allClaimed = Boolean(pack && pack.ev.claimed200 && pack.ev.claimed500);
        if (stW.phase === "ended" && allClaimed && Date.now() > window.MY_CASTLE_PG_EVENT_CONFIG.endMs + 86400000) {
            host.innerHTML = "";
        } else {
            host.innerHTML = window.bangunHTMLKartuEventPGRuangLatihan(false);
        }
    }
};

window.sisipkanBannerEventKeRuangLatihan = function() {
    let stat = sessionStorage.getItem("statusLogin");
    if (stat !== "siswa" && stat !== "admin") return;
    window.sinkronEventPGCastleDariCloud();

    if (document.getElementById("mc2-event-pg-latihan-slot")) {
        window.segarkanBannerEventPGCastle();
        return;
    }

    // Cari wadah Ruang Latihan secara otomatis
    let targetEl = document.getElementById("ruang-latihan") ||
                   document.getElementById("panel-latihan") ||
                   document.getElementById("halaman-latihan") ||
                   document.getElementById("section-latihan") ||
                   document.getElementById("latihan-soal-section") ||
                   document.getElementById("container-latihan");

    if (!targetEl) {
        let headings = document.querySelectorAll("h1, h2, h3, .card-title, .section-title");
        for (let i = 0; i < headings.length; i++) {
            let txt = (headings[i].textContent || "").toLowerCase();
            if (txt.indexOf("ruang latihan") !== -1 || txt.indexOf("latihan soal") !== -1) {
                targetEl = headings[i].parentElement;
                break;
            }
        }
    }

    if (!targetEl) return;
    let slot = document.createElement("div");
    slot.id = "mc2-event-pg-latihan-slot";
    targetEl.insertBefore(slot, targetEl.firstChild);
    window.segarkanBannerEventPGCastle();
};

// Deteksi otomatis penambahan PG Benar via simpanLeaderboardSiswaKeDB (cadangan bila lupa pasang 1 baris hook)
(function pasangHookOtomatisEventPGCastle() {
    function ekstrakNilaiPG(obj) {
        if (!obj || typeof obj !== "object") return null;
        let kandidat = ["pgBenar", "soalPG", "jumlahPG", "pg", "totalPG", "latihanPG"];
        for (let i = 0; i < kandidat.length; i++) {
            if (typeof obj[kandidat[i]] === "number" && !isNaN(obj[kandidat[i]])) return obj[kandidat[i]];
        }
        if (obj.eventSAS && typeof obj.eventSAS.pg === "number") return obj.eventSAS.pg;
        return null;
    }

    if (typeof window.simpanLeaderboardSiswaKeDB === "function" && !window.simpanLeaderboardSiswaKeDB._v10PgEvent) {
        let origSave = window.simpanLeaderboardSiswaKeDB;
        window.simpanLeaderboardSiswaKeDB = function(userKey, lbObj) {
            try {
                let stW = window.statusWaktuEventPGCastle();
                let curU = String(sessionStorage.getItem("username") || "").trim().toLowerCase();
                let ck = (typeof window.normalisasiKeySiswaPet === "function") ? window.normalisasiKeySiswaPet(userKey) : String(userKey || "").trim().toLowerCase();
                if (stW.phase === "active" && curU && ck === curU && lbObj) {
                    let curPg = ekstrakNilaiPG(lbObj);
                    if (curPg !== null) {
                        let prevPg = window._mcPgEventState.lastObservedPg;
                        window._mcPgEventState.lastObservedPg = curPg;
                        let baruSajaCatatManual = (Date.now() - (window._mcPgEventState.lastDirectAt || 0)) < 2500;
                        if (prevPg !== null && curPg > prevPg && !baruSajaCatatManual) {
                            let delta = curPg - prevPg;
                            if (delta > 0 && delta <= 20) window.catatPGBenarEventCastle(delta);
                        }
                    }
                }
            } catch (e) {}
            return origSave.apply(this, arguments);
        };
        window.simpanLeaderboardSiswaKeDB._v10PgEvent = true;
    }

    document.addEventListener("DOMContentLoaded", function() {
        setTimeout(window.sisipkanBannerEventKeRuangLatihan, 800);
    });
    document.addEventListener("click", function() {
        if (window.isMyCastleModalOpen) return;
        setTimeout(window.sisipkanBannerEventKeRuangLatihan, 160);
    });
    setInterval(function() {
        if (!document.hidden && document.getElementById("mc2-event-pg-latihan-slot")) {
            window.segarkanBannerEventPGCastle();
        }
    }, 30000);
})();