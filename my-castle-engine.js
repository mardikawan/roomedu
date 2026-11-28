/* =========================================================================
   MODUL MY CASTLE ENGINE V5 — BIO-CLASH GRAND EXPANSION
   - Grid 50 x 40 Petak Kecil (Zoomable & Scrollable) + Hold Drag & Drop 0,3 Detik
   - Town Hall Lv.1 - Lv.10 + Kurva Bypass ATP Eksak (TH5=2000 ... TH10=10000 ATP)
   - Army Camp Terpisah (4x4, Pasukan Berkumpul & Upgrade Kapasitas Langsung)
   - Pilih 1 Baris Pagar (Horizontal/Vertikal) & Upgrade Sekaligus ala CoC
   - 14 Pasukan (Ground Melee, Ground Ranged, Air Units) & Pertahanan (Ground/Air/Both)
   - 5 Tema Kastil (5.000.000 Coin atau 1.000 ATP) + GoPay Drive + Integrasi Admin Modal
   ========================================================================= */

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

// 5 TEMA KASTIL PREMIUM (5.000.000 Coin atau 1.000 ATP) + 1 DEFAULT GRATIS
window.MY_CASTLE_THEMES = [
    { id: "default", nama: "Lembah Hijau",        ikon: "🌿", coin: 0,       atp: 0,    bg1: "#7ec850", bg2: "#5ea63c", bg3: "#3d7524", tree: "#2d5a1e", border: "rgba(254,240,138,0.55)", gridLine: "rgba(255,255,255,0.14)", desc: "Padang rumput hijau klasik bawaan My Castle." },
    { id: "volcano", nama: "Benteng Vulkanik",    ikon: "🌋", coin: 5000000, atp: 1000, bg1: "#57534e", bg2: "#292524", bg3: "#1c1917", tree: "#dc2626", border: "rgba(251,146,60,0.75)",  gridLine: "rgba(251,146,60,0.16)",  desc: "Dataran basal vulkanik berpijar lava magma merah menyala." },
    { id: "tundra",  nama: "Tundra Salju",        ikon: "❄️", coin: 5000000, atp: 1000, bg1: "#e0f2fe", bg2: "#bae6fd", bg3: "#7dd3fc", tree: "#0369a1", border: "rgba(255,255,255,0.9)",  gridLine: "rgba(15,23,42,0.12)",    desc: "Hamparan salju dingin dengan pepohonan pinus es biru." },
    { id: "desert",  nama: "Oase Gurun Firaun",   ikon: "🏜️", coin: 5000000, atp: 1000, bg1: "#fde68a", bg2: "#f59e0b", bg3: "#b45309", tree: "#15803d", border: "rgba(254,249,195,0.8)",  gridLine: "rgba(120,53,15,0.14)",   desc: "Pasir gurun keemasan hangat dikelilingi pohon palem oase." },
    { id: "neon",    nama: "Hutan Bioluminesensi",ikon: "🌌", coin: 5000000, atp: 1000, bg1: "#1e1b4b", bg2: "#312e81", bg3: "#0f172a", tree: "#06b6d4", border: "rgba(56,189,248,0.75)",  gridLine: "rgba(56,189,248,0.18)",  desc: "Nuansa malam kosmik dengan flora bioluminesensi neon." },
    { id: "sakura",  nama: "Taman Sakura",        ikon: "🌸", coin: 5000000, atp: 1000, bg1: "#fbcfe8", bg2: "#86efac", bg3: "#4d7c0f", tree: "#ec4899", border: "rgba(244,114,182,0.8)",  gridLine: "rgba(255,255,255,0.22)", desc: "Lembah musim semi bertabur kelopak bunga sakura merah muda." }
];

// 13 BANGUNAN (MAX LV.10 — VISUAL NAIK TIAP 2 LEVEL: 1-2, 3-4, 5-6, 7-8, 9-10)
window.MY_CASTLE_BUILDINGS = {
    town_hall: {
        id: "town_hall", nama: "Town Hall", tipe: "core", targetMode: "none", w: 4, h: 4,
        baseHp: 800, hpStep: 420, dmg: 0, range: 0, rate: 0,
        buildCoin: 0,
        upCoins: [0, 4000, 12000, 28000, 60000, 120000, 240000, 450000, 800000, 1500000],
        upSecs:  [0, 7200, 21600, 50400, 86400, 129600, 172800, 259200, 345600, 432000],
        upAtp:   [0, 200,  350,   600,   850,   1000,   1500,   2000,   1500,   2000], // Total TH1->5=2000, TH6=3000, TH7=4500, TH8=6500, TH9=8000, TH10=10000
        maxLv: 10, minTh: 1,
        ket: "Inti kastil (4×4). Upgrade hingga Lv.10 untuk membuka semua pertahanan, Army Camp, & batas tembok!"
    },
    barracks: {
        id: "barracks", nama: "Barak Bio-Mutant", tipe: "prod", targetMode: "none", w: 3, h: 3,
        baseHp: 380, hpStep: 110, dmg: 0, range: 0, rate: 0,
        buildCoin: 0,
        upCoins: [0, 2500, 7000, 16000, 35000, 70000, 130000, 220000, 380000, 650000],
        upSecs:  [0, 3600, 10800, 21600, 43200, 64800, 86400, 129600, 172800, 216000],
        upAtp:   [0, 80,   150,   240,   350,   480,   620,   800,    980,    1200],
        maxLv: 10, minTh: 1,
        ket: "Tempat melatih 14 pasukan darat & udara (3×3). Naikkan level Barak untuk membuka pasukan baru!"
    },
    army_camp: {
        id: "army_camp", nama: "Kamp Pasukan", tipe: "camp", targetMode: "none", w: 4, h: 4,
        baseHp: 320, hpStep: 85, dmg: 0, range: 0, rate: 0,
        campCapBase: 15, campCapStep: 5, // Lv.1=15, Lv.10=60 per kamp (4 kamp max = 240 slot!)
        buildCoin: 2500,
        upCoins: [0, 3000, 8000, 18000, 38000, 75000, 140000, 240000, 400000, 680000],
        upSecs:  [0, 2700, 7200, 18000, 36000, 54000, 72000, 108000, 144000, 180000],
        upAtp:   [0, 60,   120,  200,   300,   420,   550,   700,    880,    1050],
        maxLv: 10, minTh: 1,
        ket: "Tempat berkumpul pasukan (4×4). Upgrade Kamp Pasukan untuk menaikkan kapasitas slot pasukan!"
    },
    root_cannon: {
        id: "root_cannon", nama: "Meriam Akar", tipe: "defense", targetMode: "ground", w: 2, h: 2,
        baseHp: 380, hpStep: 145, dmg: 26, dmgStep: 11, range: 7.5, rate: 0.85,
        buildCoin: 1200,
        upCoins: [0, 1800, 4200, 9000, 19000, 38000, 75000, 140000, 260000, 460000],
        upSecs:  [0, 1800, 5400, 14400, 28800, 50400, 72000, 108000, 144000, 180000],
        upAtp:   [0, 45,   90,   160,   250,   360,   480,   640,    820,    1000],
        maxLv: 10, minTh: 1, projType: "cannon", projCol: "#78350f",
        ket: "Pertahanan DARAT SAJA (2×2). Tembakan meriam berat ber-DPS tinggi untuk menumbangkan Tank darat."
    },
    cactus_tower: {
        id: "cactus_tower", nama: "Menara Kaktus", tipe: "defense", targetMode: "both", w: 2, h: 2,
        baseHp: 340, hpStep: 130, dmg: 20, dmgStep: 9, range: 8.5, rate: 0.65,
        buildCoin: 1600,
        upCoins: [0, 2200, 5000, 11000, 23000, 45000, 88000, 160000, 290000, 520000],
        upSecs:  [0, 2100, 6300, 16200, 32400, 54000, 79200, 115200, 151200, 194400],
        upAtp:   [0, 50,   100,  175,   270,   380,   520,   680,    860,    1060],
        maxLv: 10, minTh: 1, projType: "needle", projCol: "#a3e635",
        ket: "Pertahanan DARAT & UDARA (2×2). Menembakkan duri kaktus super cepat ke segala jenis pasukan."
    },
    spore_mortar: {
        id: "spore_mortar", nama: "Meriam Spora", tipe: "defense", targetMode: "ground", w: 3, h: 3,
        baseHp: 360, hpStep: 135, dmg: 44, dmgStep: 18, range: 11.5, rate: 2.20,
        buildCoin: 3200,
        upCoins: [0, 3800, 8500, 18000, 36000, 72000, 135000, 240000, 420000, 720000],
        upSecs:  [0, 2700, 9000, 21600, 43200, 64800, 93600, 129600, 172800, 216000],
        upAtp:   [0, 65,   130,  220,   340,   460,   620,   800,    1000,   1250],
        maxLv: 10, minTh: 1, projType: "mortar", projCol: "#c084fc", splash: 2.8,
        ket: "Artileri DARAT SAJA (3×3). Melontarkan bom spora parabolik penghancur kerumunan pasukan darat!"
    },
    spore_aa: {
        id: "spore_aa", nama: "Anti-Udara Spora", tipe: "defense", targetMode: "air", w: 3, h: 3,
        baseHp: 440, hpStep: 170, dmg: 78, dmgStep: 32, range: 10.5, rate: 1.00,
        buildCoin: 4500,
        upCoins: [0, 5000, 11000, 24000, 48000, 92000, 170000, 300000, 520000, 880000],
        upSecs:  [0, 3600, 10800, 25200, 50400, 75600, 108000, 144000, 187200, 237600],
        upAtp:   [0, 80,   160,   260,   390,   520,   700,    900,    1150,   1400],
        maxLv: 10, minTh: 2, projType: "rocket", projCol: "#ef4444",
        ket: "Pertahanan UDARA SAJA (3×3). Peluncur roket spora ber-damage mematikan khusus melawan pasukan terbang!"
    },
    venus_trap: {
        id: "venus_trap", nama: "Jebakan Venus", tipe: "defense", targetMode: "ground", w: 2, h: 2,
        baseHp: 460, hpStep: 175, dmg: 60, dmgStep: 24, range: 4.2, rate: 0.95,
        buildCoin: 4000,
        upCoins: [0, 4400, 9500, 20000, 40000, 78000, 145000, 260000, 450000, 760000],
        upSecs:  [0, 3000, 9000, 21600, 43200, 64800, 93600, 129600, 172800, 216000],
        upAtp:   [0, 70,   140,  230,   350,   480,   640,   820,    1020,   1260],
        maxLv: 10, minTh: 2, projType: "bite", projCol: "#fb7185",
        ket: "Pertahanan DARAT SAJA (2×2). Rahang tanaman karnivora penyergap pasukan jarak dekat!"
    },
    eel_tesla: {
        id: "eel_tesla", nama: "Menara Belut Listrik", tipe: "defense", targetMode: "both", w: 2, h: 2,
        baseHp: 390, hpStep: 145, dmg: 52, dmgStep: 22, range: 7.2, rate: 0.78,
        buildCoin: 5800,
        upCoins: [0, 6200, 13000, 27000, 54000, 105000, 195000, 340000, 580000, 960000],
        upSecs:  [0, 3600, 12600, 28800, 54000, 79200, 115200, 151200, 194400, 252000],
        upAtp:   [0, 85,   170,   280,   420,   560,   740,    950,    1200,   1480],
        maxLv: 10, minTh: 3, projType: "bolt", projCol: "#38bdf8",
        ket: "Pertahanan DARAT & UDARA (2×2). Sengatan petir instan berdaya rusak sangat tinggi."
    },
    pollen_air: {
        id: "pollen_air", nama: "Kipas Serbuk Sari", tipe: "defense", targetMode: "air", w: 2, h: 2,
        baseHp: 380, hpStep: 130, dmg: 18, dmgStep: 8, range: 11.0, rate: 2.00,
        buildCoin: 7500,
        upCoins: [0, 7200, 15000, 30000, 60000, 115000, 210000, 360000, 610000, 990000],
        upSecs:  [0, 3600, 12600, 28800, 54000, 79200, 115200, 151200, 194400, 252000],
        upAtp:   [0, 80,   160,   260,   390,   520,   700,    900,    1120,   1380],
        maxLv: 10, minTh: 4, projType: "wind", projCol: "#fef08a", splash: 3.5,
        ket: "Pertahanan UDARA SAJA (2×2). Mendorong mundur (knockback) & memperlambat seluruh unit terbang!"
    },
    healing_spring: {
        id: "healing_spring", nama: "Mata Air Klorofil", tipe: "support", targetMode: "none", w: 3, h: 3,
        baseHp: 460, hpStep: 160, dmg: 0, healAmt: 35, healStep: 16, range: 8.0, rate: 2.10,
        buildCoin: 14000,
        upCoins: [0, 12000, 25000, 50000, 95000, 175000, 310000, 520000, 840000, 1300000],
        upSecs:  [0, 5400, 16200, 36000, 64800, 93600, 129600, 172800, 216000, 288000],
        upAtp:   [0, 110,  220,   360,   520,   700,   920,    1180,   1460,   1800],
        maxLv: 10, minTh: 5, projCol: "#4ade80",
        ket: "Kolam pendukung (3×3) yang terus memulihkan HP bangunan pertahanan di sekitarnya."
    },
    sun_beam: {
        id: "sun_beam", nama: "Menara Fotosintesis", tipe: "defense", targetMode: "both", w: 3, h: 3,
        baseHp: 560, hpStep: 210, dmg: 42, dmgStep: 18, range: 9.2, rate: 0.32,
        buildCoin: 25000,
        upCoins: [0, 22000, 46000, 90000, 170000, 300000, 520000, 850000, 1350000, 2100000],
        upSecs:  [0, 7200, 21600, 43200, 79200, 115200, 158400, 208800, 266400, 345600],
        upAtp:   [0, 140,  280,   460,   680,   920,   1200,   1520,   1880,   2300],
        maxLv: 10, minTh: 6, projType: "beam", projCol: "#fb923c",
        ket: "Laser Inferno DARAT & UDARA (3×3). Semakin lama mengunci 1 target, damage berlipat hingga 2,8×!"
    },
    bio_xbow: {
        id: "bio_xbow", nama: "Busur DNA (X-Bow)", tipe: "defense", targetMode: "both", w: 3, h: 3,
        baseHp: 780, hpStep: 260, dmg: 19, dmgStep: 8, range: 13.0, rate: 0.22,
        buildCoin: 65000,
        upCoins: [0, 55000, 110000, 210000, 380000, 650000, 1050000, 1650000, 2400000, 3500000],
        upSecs:  [0, 10800, 28800, 57600, 93600, 136800, 187200, 244800, 316800, 403200],
        upAtp:   [0, 200,   380,   600,   860,   1150,  1480,   1850,   2250,   2700],
        maxLv: 10, minTh: 8, projType: "xbow", projCol: "#e879f9",
        ket: "Menara elit DARAT & UDARA (3×3) dengan jangkauan luar biasa & rentetan peluru super cepat!"
    },
    cell_wall: {
        id: "cell_wall", nama: "Tembok Selulosa", tipe: "wall", targetMode: "none", w: 1, h: 1,
        baseHp: 520, hpStep: 290, dmg: 0, range: 0, rate: 0,
        buildCoin: 300,
        upCoins: [0, 800, 2000, 4800, 11000, 24000, 50000, 100000, 190000, 350000],
        upSecs:  [0, 0,   0,    0,    0,     0,     0,      0,      0,      0], // Upgrade tembok instan (ala CoC)
        upAtp:   [0, 0,   0,    0,    0,     0,     0,      0,      0,      0],
        maxLv: 10, minTh: 1,
        ket: "Dinding 1×1 penghalang pasukan darat. Klik 'Pilih 1 Baris' untuk upgrade seluruh barisan sekaligus!"
    }
};

// 14 PASUKAN BIO-MUTANT (GROUND MELEE, GROUND RANGED, AIR UNITS)
window.MY_CASTLE_ARMY = [
    { id: "fungi_brawler", nama: "Jamur Tinju",           jenis: "Tumbuhan", moveType: "ground", atkStyle: "Melee",  reqBarracks: 1, space: 1,  cost: 120,  hp: 145,  dmg: 22,  speed: 3.2, range: 1.1, rate: 0.82, pref: "any",     color: "#ef4444", ket: "Petarung darat melee cepat & murah." },
    { id: "cactus_archer", nama: "Kaktus Pemanah",        jenis: "Tumbuhan", moveType: "ground", atkStyle: "Ranged", reqBarracks: 1, space: 1,  cost: 160,  hp: 95,   dmg: 29,  speed: 3.0, range: 5.8, rate: 0.90, pref: "any",     color: "#22c55e", projType: "needle", projCol: "#bef264", ket: "Penembak duri jarak jauh (Darat)." },
    { id: "sun_golem",     nama: "Bunga Matahari Tank",   jenis: "Tumbuhan", moveType: "ground", atkStyle: "Melee",  reqBarracks: 2, space: 4,  cost: 480,  hp: 620,  dmg: 32,  speed: 1.9, range: 1.2, rate: 1.10, pref: "defense", color: "#facc15", ket: "Tank darat ber-HP tebal pemecah fokus pertahanan." },
    { id: "beetle_knight", nama: "Kumbang Baja",          jenis: "Hewan",    moveType: "ground", atkStyle: "Melee",  reqBarracks: 2, space: 3,  cost: 380,  hp: 390,  dmg: 44,  speed: 3.0, range: 1.2, rate: 0.90, pref: "defense", color: "#3b82f6", ket: "Kumbang bertanduk cepat pemburu menara." },
    { id: "wasp_striker",  nama: "Tawon Penyengat",       jenis: "Hewan",    moveType: "air",    atkStyle: "Ranged", reqBarracks: 3, space: 2,  cost: 340,  hp: 155,  dmg: 42,  speed: 4.0, range: 4.4, rate: 0.80, pref: "any",     color: "#eab308", isAir: true, projType: "needle", projCol: "#fde047", ket: "Unit UDARA lincah! Kebal terhadap Meriam Akar, Spora, & Venus." },
    { id: "acid_frog",     nama: "Katak Asam",            jenis: "Hewan",    moveType: "ground", atkStyle: "Ranged", reqBarracks: 3, space: 2,  cost: 440,  hp: 210,  dmg: 48,  speed: 3.4, range: 4.8, rate: 0.90, pref: "any",     color: "#84cc16", projType: "acid",   projCol: "#a3e635", jumpWall: true, ket: "Melompati tembok selulosa & menyemburkan asam!" },
    { id: "pitcher_chomp", nama: "Kantong Semar Pelahap", jenis: "Tumbuhan", moveType: "ground", atkStyle: "Melee",  reqBarracks: 4, space: 3,  cost: 560,  hp: 310,  dmg: 74,  speed: 2.8, range: 1.3, rate: 0.95, pref: "any",     color: "#16a34a", ket: "Tumbuhan karnivora berkaki dengan gigitan DPS besar." },
    { id: "heal_orchid",   nama: "Anggrek Tabib",         jenis: "Tumbuhan", moveType: "air",    atkStyle: "Healer", reqBarracks: 4, space: 5,  cost: 900,  hp: 340,  dmg: 0,   healAmt: 48, speed: 2.8, range: 5.5, rate: 1.15, pref: "heal", color: "#ec4899", isAir: true, projType: "heal", projCol: "#4ade80", ket: "Unit UDARA Penyembuh! Memulihkan HP pasukan darat di bawahnya." },
    { id: "bomb_puffball", nama: "Jamur Bom Spora",       jenis: "Tumbuhan", moveType: "ground", atkStyle: "Bomber", reqBarracks: 5, space: 2,  cost: 520,  hp: 140,  dmg: 140, speed: 4.2, range: 1.0, rate: 0.50, pref: "wall",    color: "#a855f7", isBomber: true, splash: 2.8, ket: "Wall Breaker! Berlari cepat meledakkan tembok (6× damage tembok)." },
    { id: "venus_sniper",  nama: "Penembak Polong",       jenis: "Tumbuhan", moveType: "ground", atkStyle: "Ranged", reqBarracks: 5, space: 3,  cost: 680,  hp: 210,  dmg: 86,  speed: 2.6, range: 7.8, rate: 1.15, pref: "any",     color: "#10b981", projType: "needle", projCol: "#4ade80", ket: "Penembak jitu jarak sangat jauh di luar jangkauan Venus & Belut!" },
    { id: "bio_drake",     nama: "Naga Bio-Mini",         jenis: "Hewan",    moveType: "air",    atkStyle: "Ranged", reqBarracks: 6, space: 6,  cost: 1200, hp: 580,  dmg: 84,  speed: 3.1, range: 5.0, rate: 1.05, pref: "any",     color: "#f97316", isAir: true, projType: "fire", projCol: "#fb923c", splash: 2.2, ket: "Unit UDARA penyembur api area (Splash) tahan banting." },
    { id: "spore_balloon", nama: "Balon Spora Raksasa",   jenis: "Tumbuhan", moveType: "air",    atkStyle: "Bomber", reqBarracks: 7, space: 5,  cost: 1100, hp: 540,  dmg: 145, speed: 2.1, range: 1.6, rate: 1.65, pref: "defense", color: "#9333ea", isAir: true, projType: "mortar", projCol: "#d8b4fe", splash: 2.4, ket: "Unit UDARA pemburu pertahanan! Menjatuhkan bom spora super sakit." },
    { id: "rhino_moss",    nama: "Badak Lumut Golem",     jenis: "Hewan",    moveType: "ground", atkStyle: "Melee",  reqBarracks: 8, space: 10, cost: 2200, hp: 1850, dmg: 68,  speed: 1.6, range: 1.4, rate: 1.25, pref: "defense", color: "#64748b", ket: "Mega Tank darat dengan HP raksasa untuk menembus benteng TH 8–10!" },
    { id: "phoenix_flora", nama: "Garuda Klorofil",       jenis: "Hewan",    moveType: "air",    atkStyle: "Ranged", reqBarracks: 9, space: 12, cost: 3200, hp: 1550, dmg: 165, speed: 3.0, range: 5.6, rate: 1.15, pref: "any",     color: "#f59e0b", isAir: true, projType: "fire", projCol: "#fde047", splash: 2.8, ket: "Unit UDARA Legendaris! Semburan sinar surya area super dahsyat." }
];

// Helper membuat pagar kotak untuk 10 Benteng AI (TH 1 s/d TH 10) pada Grid 50x40
window.buatKotakTembokAI = function(x1, y1, x2, y2, lv, skipDoors) {
    let arr = [];
    for (let x = x1; x <= x2; x++) {
        if (!skipDoors || x !== Math.floor((x1 + x2) / 2)) {
            arr.push({ type: "cell_wall", gx: x, gy: y1, level: lv });
            arr.push({ type: "cell_wall", gx: x, gy: y2, level: lv });
        }
    }
    for (let y = y1 + 1; y < y2; y++) {
        arr.push({ type: "cell_wall", gx: x1, gy: y, level: lv });
        arr.push({ type: "cell_wall", gx: x2, gy: y, level: lv });
    }
    return arr;
};

window.MY_CASTLE_AI_STAGES = [
    { id: "ai_1",  nama: "Pos Hama Kebun",        thLv: 1,  theme: "default", rewardCoin: 1400,  rewardXp: 65,   trophy: 12, buildings: [{ type: "town_hall", gx: 23, gy: 18, level: 1 }, { type: "barracks", gx: 17, gy: 18, level: 1 }, { type: "army_camp", gx: 29, gy: 18, level: 1 }, { type: "root_cannon", gx: 21, gy: 15, level: 1 }, { type: "cactus_tower", gx: 26, gy: 23, level: 1 }].concat(window.buatKotakTembokAI(20, 14, 29, 25, 1, true)) },
    { id: "ai_2",  nama: "Kubu Jamur & Venus",    thLv: 2,  theme: "default", rewardCoin: 3200,  rewardXp: 125,  trophy: 18, buildings: [{ type: "town_hall", gx: 23, gy: 18, level: 2 }, { type: "barracks", gx: 15, gy: 18, level: 2 }, { type: "army_camp", gx: 31, gy: 18, level: 2 }, { type: "root_cannon", gx: 20, gy: 15, level: 2 }, { type: "cactus_tower", gx: 27, gy: 15, level: 2 }, { type: "spore_mortar", gx: 23, gy: 23, level: 2 }, { type: "spore_aa", gx: 28, gy: 21, level: 1 }, { type: "venus_trap", gx: 19, gy: 22, level: 1 }].concat(window.buatKotakTembokAI(18, 13, 31, 26, 2, false)) },
    { id: "ai_3",  nama: "Benteng Belut Listrik", thLv: 3,  theme: "desert",  rewardCoin: 6500,  rewardXp: 210,  trophy: 26, buildings: [{ type: "town_hall", gx: 23, gy: 18, level: 3 }, { type: "barracks", gx: 13, gy: 18, level: 3 }, { type: "army_camp", gx: 33, gy: 18, level: 3 }, { type: "eel_tesla", gx: 20, gy: 18, level: 3 }, { type: "spore_aa", gx: 28, gy: 17, level: 3 }, { type: "spore_mortar", gx: 23, gy: 14, level: 3 }, { type: "cactus_tower", gx: 19, gy: 23, level: 3 }, { type: "root_cannon", gx: 27, gy: 23, level: 3 }, { type: "venus_trap", gx: 24, gy: 23, level: 3 }].concat(window.buatKotakTembokAI(17, 12, 32, 27, 3, false)) },
    { id: "ai_4",  nama: "Garda Badai Serbuk",    thLv: 4,  theme: "sakura",  rewardCoin: 12000, rewardXp: 320,  trophy: 34, buildings: [{ type: "town_hall", gx: 23, gy: 18, level: 4 }, { type: "barracks", gx: 12, gy: 18, level: 4 }, { type: "pollen_air", gx: 23, gy: 15, level: 4 }, { type: "spore_aa", gx: 18, gy: 16, level: 4 }, { type: "spore_aa", gx: 29, gy: 16, level: 4 }, { type: "eel_tesla", gx: 19, gy: 22, level: 4 }, { type: "eel_tesla", gx: 28, gy: 22, level: 4 }, { type: "spore_mortar", gx: 23, gy: 23, level: 4 }, { type: "root_cannon", gx: 16, gy: 20, level: 4 }, { type: "cactus_tower", gx: 32, gy: 20, level: 4 }].concat(window.buatKotakTembokAI(15, 12, 34, 27, 4, false)) },
    { id: "ai_5",  nama: "Kastil Mata Air",       thLv: 5,  theme: "tundra",  rewardCoin: 22000, rewardXp: 460,  trophy: 44, buildings: [{ type: "town_hall", gx: 23, gy: 18, level: 5 }, { type: "barracks", gx: 11, gy: 18, level: 5 }, { type: "healing_spring", gx: 23, gy: 14, level: 5 }, { type: "spore_aa", gx: 18, gy: 15, level: 5 }, { type: "spore_aa", gx: 29, gy: 15, level: 5 }, { type: "eel_tesla", gx: 18, gy: 22, level: 5 }, { type: "eel_tesla", gx: 29, gy: 22, level: 5 }, { type: "spore_mortar", gx: 23, gy: 23, level: 5 }, { type: "venus_trap", gx: 19, gy: 19, level: 5 }, { type: "pollen_air", gx: 28, gy: 19, level: 5 }, { type: "cactus_tower", gx: 15, gy: 18, level: 5 }, { type: "root_cannon", gx: 33, gy: 18, level: 5 }].concat(window.buatKotakTembokAI(14, 11, 35, 28, 5, false)) },
    { id: "ai_6",  nama: "Menara Surya Inferno",  thLv: 6,  theme: "volcano", rewardCoin: 36000, rewardXp: 640,  trophy: 54, buildings: [{ type: "town_hall", gx: 23, gy: 18, level: 6 }, { type: "sun_beam", gx: 19, gy: 18, level: 6 }, { type: "healing_spring", gx: 28, gy: 18, level: 6 }, { type: "spore_aa", gx: 23, gy: 13, level: 6 }, { type: "spore_aa", gx: 23, gy: 24, level: 6 }, { type: "eel_tesla", gx: 17, gy: 14, level: 6 }, { type: "eel_tesla", gx: 31, gy: 14, level: 6 }, { type: "spore_mortar", gx: 17, gy: 23, level: 6 }, { type: "spore_mortar", gx: 30, gy: 23, level: 6 }, { type: "pollen_air", gx: 24, gy: 22, level: 6 }, { type: "cactus_tower", gx: 14, gy: 19, level: 6 }, { type: "root_cannon", gx: 34, gy: 19, level: 6 }].concat(window.buatKotakTembokAI(13, 11, 36, 28, 6, false)) },
    { id: "ai_7",  nama: "Benteng Neon Spora",    thLv: 7,  theme: "neon",    rewardCoin: 55000, rewardXp: 850,  trophy: 65, buildings: [{ type: "town_hall", gx: 23, gy: 18, level: 7 }, { type: "sun_beam", gx: 18, gy: 17, level: 7 }, { type: "sun_beam", gx: 29, gy: 17, level: 7 }, { type: "healing_spring", gx: 23, gy: 13, level: 7 }, { type: "spore_aa", gx: 17, gy: 12, level: 7 }, { type: "spore_aa", gx: 30, gy: 12, level: 7 }, { type: "spore_aa", gx: 23, gy: 25, level: 7 }, { type: "eel_tesla", gx: 18, gy: 23, level: 7 }, { type: "eel_tesla", gx: 29, gy: 23, level: 7 }, { type: "spore_mortar", gx: 13, gy: 18, level: 7 }, { type: "spore_mortar", gx: 34, gy: 18, level: 7 }, { type: "pollen_air", gx: 24, gy: 22, level: 7 }].concat(window.buatKotakTembokAI(12, 10, 37, 29, 7, false)) },
    { id: "ai_8",  nama: "Kubu Busur DNA",        thLv: 8,  theme: "neon",    rewardCoin: 85000, rewardXp: 1150, trophy: 80, buildings: [{ type: "town_hall", gx: 23, gy: 18, level: 8 }, { type: "bio_xbow", gx: 18, gy: 18, level: 8 }, { type: "sun_beam", gx: 29, gy: 18, level: 8 }, { type: "healing_spring", gx: 23, gy: 13, level: 8 }, { type: "spore_aa", gx: 17, gy: 12, level: 8 }, { type: "spore_aa", gx: 30, gy: 12, level: 8 }, { type: "spore_aa", gx: 23, gy: 25, level: 8 }, { type: "eel_tesla", gx: 17, gy: 24, level: 8 }, { type: "eel_tesla", gx: 30, gy: 24, level: 8 }, { type: "spore_mortar", gx: 13, gy: 18, level: 8 }, { type: "spore_mortar", gx: 34, gy: 18, level: 8 }, { type: "venus_trap", gx: 24, gy: 22, level: 8 }, { type: "pollen_air", gx: 21, gy: 22, level: 8 }].concat(window.buatKotakTembokAI(11, 9, 38, 30, 8, false)) },
    { id: "ai_9",  nama: "Kastil Lava Abadi",     thLv: 9,  theme: "volcano", rewardCoin: 130000,rewardXp: 1500, trophy: 95, buildings: [{ type: "town_hall", gx: 23, gy: 18, level: 9 }, { type: "bio_xbow", gx: 18, gy: 17, level: 9 }, { type: "bio_xbow", gx: 29, gy: 17, level: 9 }, { type: "sun_beam", gx: 23, gy: 13, level: 9 }, { type: "sun_beam", gx: 23, gy: 24, level: 9 }, { type: "healing_spring", gx: 14, gy: 18, level: 9 }, { type: "healing_spring", gx: 33, gy: 18, level: 9 }, { type: "spore_aa", gx: 17, gy: 12, level: 9 }, { type: "spore_aa", gx: 30, gy: 12, level: 9 }, { type: "spore_aa", gx: 17, gy: 24, level: 9 }, { type: "spore_aa", gx: 30, gy: 24, level: 9 }, { type: "eel_tesla", gx: 12, gy: 14, level: 9 }, { type: "eel_tesla", gx: 36, gy: 14, level: 9 }, { type: "spore_mortar", gx: 12, gy: 22, level: 9 }, { type: "spore_mortar", gx: 35, gy: 22, level: 9 }].concat(window.buatKotakTembokAI(10, 9, 39, 30, 9, false)) },
    { id: "ai_10", nama: "Citadel Raja Bio (MAX)",thLv: 10, theme: "sakura",  rewardCoin: 220000,rewardXp: 2200, trophy: 120,buildings: [{ type: "town_hall", gx: 23, gy: 18, level: 10 }, { type: "bio_xbow", gx: 18, gy: 17, level: 10 }, { type: "bio_xbow", gx: 29, gy: 17, level: 10 }, { type: "sun_beam", gx: 23, gy: 13, level: 10 }, { type: "sun_beam", gx: 23, gy: 24, level: 10 }, { type: "healing_spring", gx: 14, gy: 18, level: 10 }, { type: "healing_spring", gx: 33, gy: 18, level: 10 }, { type: "spore_aa", gx: 17, gy: 12, level: 10 }, { type: "spore_aa", gx: 30, gy: 12, level: 10 }, { type: "spore_aa", gx: 17, gy: 25, level: 10 }, { type: "spore_aa", gx: 30, gy: 25, level: 10 }, { type: "eel_tesla", gx: 11, gy: 14, level: 10 }, { type: "eel_tesla", gx: 37, gy: 14, level: 10 }, { type: "spore_mortar", gx: 11, gy: 22, level: 10 }, { type: "spore_mortar", gx: 36, gy: 22, level: 10 }, { type: "pollen_air", gx: 20, gy: 22, level: 10 }, { type: "pollen_air", gx: 28, gy: 22, level: 10 }, { type: "cactus_tower", gx: 24, gy: 9, level: 10 }, { type: "root_cannon", gx: 24, gy: 29, level: 10 }].concat(window.buatKotakTembokAI(9, 8, 40, 31, 10, false)) }
];

window.isMyCastleModalOpen = false;
window.castleDrawerMode = "";
window.castleBuildSubTab = "buildings"; // 'buildings' | 'themes'
window.selectedCastleBldgUid = "";
window.selectedCastleWallRowUids = [];
window.castleZoomLevel = 1.0;
window._castleBattle = null;
window._castleBattleRaf = null;
window._castleDeployHoldTimer = null;
window._castleVillageTimer = null;
window._castleSpriteCache = {};
window._castleTopupSelectedPkg = "atp_150";
window._castlePendingTopups = [];
window._castleDragState = null;

window.apakahAdminCastle = function() {
    let rawU = String(sessionStorage.getItem("username") || "").trim().toLowerCase();
    return (typeof window.isAdminSession === "function" && window.isAdminSession()) ||
           sessionStorage.getItem("statusLogin") === "admin" ||
           rawU === "mahardika";
};

window.ambilTemaCastleAktif = function(themeId) {
    return window.MY_CASTLE_THEMES.find(function(t) { return t.id === themeId; }) || window.MY_CASTLE_THEMES[0];
};

// =========================================================================
// 1. CSS V5 (GRID 50x40 ZOOMABLE + HOLD 0.3s + WALL ROW + 5 TEMA)
// =========================================================================
window.pasangCssMyCastleV5 = function() {
    ["css-my-castle-v2", "css-my-castle-v3", "css-my-castle-v4", "css-my-castle-v5"].forEach(function(id) {
        let el = document.getElementById(id);
        if (el) el.remove();
    });

    let st = document.createElement("style");
    st.id = "css-my-castle-v5";
    st.textContent =
        ".mc2-modal-box { width:1120px; max-width:98vw; height:92dvh; max-height:92dvh; display:flex; flex-direction:column; border-radius:18px; overflow:hidden; border:3px solid #78350f; background:#1e293b; position:relative; box-shadow:0 24px 60px rgba(0,0,0,0.55); font-family:'Poppins',sans-serif; user-select:none; -webkit-user-select:none; }" +

        /* VIEWPORT KAMERA COC (HUD TETAP DIAM, HANYA DUNIA YANG ZOOM/PAN) */
        ".mc2-village-viewport { position:relative; flex:1; width:100%; height:100%; overflow:hidden; touch-action:none; cursor:grab; }" +
        ".mc2-village-viewport.is-panning { cursor:grabbing; }" +
        ".mc2-camera-stage { position:absolute; left:0; top:0; width:1600px; height:1280px; transform-origin:0 0; will-change:transform; }" +
        ".mc2-scenery-svg { position:absolute; inset:0; width:1600px; height:1280px; pointer-events:none; display:block; z-index:1; }" +
        ".mc2-board-50x40 { position:absolute; left:250px; top:200px; width:1100px; height:880px; z-index:10; border-radius:14px; border:3px solid var(--mc-bdr, rgba(254,240,138,0.58)); background-color:rgba(255,255,255,0.06); background-image:linear-gradient(to right, var(--mc-grid, rgba(255,255,255,0.14)) 1px, transparent 1px), linear-gradient(to bottom, var(--mc-grid, rgba(255,255,255,0.14)) 1px, transparent 1px); background-size:calc(100% / 50) calc(100% / 40); box-shadow:0 0 36px rgba(0,0,0,0.22), inset 0 0 24px rgba(255,255,255,0.12); overflow:visible; }" +

        ".mc2-bldg-node { position:absolute; box-sizing:border-box; cursor:grab; display:flex; align-items:center; justify-content:center; border-radius:5px; transition:filter 0.12s; touch-action:none; }" +
        ".mc2-bldg-node:hover { filter:brightness(1.08); }" +
        ".mc2-bldg-node.is-selected { outline:2.5px solid #fef08a; background:rgba(56,189,248,0.30); box-shadow:0 0 16px rgba(254,240,138,0.7); z-index:220 !important; }" +
        ".mc2-bldg-node.is-row-selected { outline:2.2px solid #38bdf8; background:rgba(56,189,248,0.38); z-index:215 !important; }" +
        ".mc2-bldg-node.is-dragging { cursor:grabbing; opacity:0.94; transform:scale(1.06) translateY(-5px); z-index:320 !important; pointer-events:none; }" +
        ".mc2-bldg-node.is-drag-valid { outline:2.5px solid #4ade80 !important; background:rgba(74,222,128,0.44) !important; box-shadow:0 10px 22px rgba(0,0,0,0.45); }" +
        ".mc2-bldg-node.is-drag-invalid { outline:2.5px solid #ef4444 !important; background:rgba(239,68,68,0.52) !important; box-shadow:0 10px 22px rgba(220,38,38,0.45); }" +
        ".mc2-bldg-svg-box { width:108%; height:108%; display:flex; align-items:center; justify-content:center; pointer-events:none; filter:drop-shadow(0 4px 3px rgba(15,23,42,0.38)); }" +
        ".mc2-bldg-node.is-wall .mc2-bldg-svg-box { width:114%; height:114%; }" +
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

        /* FLOATING HUD FIXED DI TEPI LAYAR (TIDAK IKUT ZOOM / HILANG) */
        ".mc2-hud-top-left { position:absolute; top:10px; left:10px; z-index:260; display:flex; flex-direction:column; gap:5px; }" +
        ".mc2-hud-top-right { position:absolute; top:10px; right:10px; z-index:260; display:flex; align-items:center; gap:6px; flex-wrap:wrap; justify-content:flex-end; }" +
        ".mc2-pill { display:inline-flex; align-items:center; gap:5px; background:rgba(15,23,42,0.85); color:#ffffff; border:2px solid rgba(254,240,138,0.65); border-radius:11px; padding:4px 10px; font-size:11.5px; font-weight:800; box-shadow:0 4px 12px rgba(0,0,0,0.3); backdrop-filter:blur(4px); }" +
        ".mc2-pill.is-th { background:linear-gradient(135deg,#4c1d95,#1e1b4b); border-color:#facc15; font-size:12.5px; padding:5px 12px; }" +
        ".mc2-pill.is-builder { cursor:pointer; }" +
        ".mc2-pill.is-atp { background:linear-gradient(135deg,#047857,#065f46); border-color:#6ee7b7; cursor:pointer; padding:4px 10px; gap:6px; transition:transform 0.14s; }" +
        ".mc2-pill.is-atp:hover { transform:scale(1.04); border-color:#fde047; }" +
        ".mc2-atp-plus { display:inline-flex; align-items:center; justify-content:center; width:18px; height:18px; border-radius:50%; background:#facc15; color:#451a03; font-size:12px; font-weight:900; }" +
        ".mc2-admin-btn { border:2px solid #7dd3fc; background:linear-gradient(180deg,#0284c7,#0369a1); color:#ffffff; border-radius:11px; padding:5px 10px; font-family:'Poppins',sans-serif; font-size:11px; font-weight:800; cursor:pointer; }" +
        ".mc2-close-btn { width:34px; height:34px; border-radius:11px; border:2px solid #fca5a5; background:linear-gradient(180deg,#ef4444,#b91c1c); color:#ffffff; font-size:15px; font-weight:900; cursor:pointer; display:flex; align-items:center; justify-content:center; }" +

        ".mc2-hud-bot-left { position:absolute; bottom:12px; left:12px; z-index:260; }" +
        ".mc2-hud-bot-right { position:absolute; bottom:12px; right:12px; z-index:260; display:flex; gap:9px; }" +
        ".mc2-attack-fab { display:flex; flex-direction:column; align-items:center; justify-content:center; width:84px; height:80px; border-radius:18px; border:3px solid #fef08a; background:linear-gradient(180deg,#fb923c 0%, #ea580c 48%, #b91c1c 100%); color:#ffffff; font-family:'Poppins',sans-serif; font-weight:900; font-size:12px; cursor:pointer; box-shadow:0 8px 20px rgba(0,0,0,0.45); transition:transform 0.14s; }" +
        ".mc2-tool-fab { position:relative; display:flex; flex-direction:column; align-items:center; justify-content:center; width:74px; height:74px; border-radius:16px; border:3px solid #fde68a; background:linear-gradient(180deg,#38bdf8 0%, #0284c7 100%); color:#ffffff; font-family:'Poppins',sans-serif; font-weight:900; font-size:11px; cursor:pointer; box-shadow:0 7px 18px rgba(0,0,0,0.38); transition:transform 0.14s; }" +
        ".mc2-tool-fab.is-build { background:linear-gradient(180deg,#facc15 0%, #d97706 100%); color:#451a03; }" +
        ".mc2-fab-badge { position:absolute; top:-7px; right:-7px; background:#dc2626; color:#ffffff; border:2px solid #ffffff; border-radius:999px; padding:1px 6px; font-size:9.5px; font-weight:900; }" +

        ".mc2-action-bar { position:absolute; bottom:14px; left:50%; transform:translateX(-50%); z-index:270; background:linear-gradient(180deg,#1e293b,#0f172a); color:#ffffff; border:2.5px solid #facc15; border-radius:16px; padding:7px 13px; display:flex; align-items:center; gap:8px; box-shadow:0 12px 30px rgba(0,0,0,0.5); max-width:calc(100% - 205px); flex-wrap:wrap; justify-content:center; }" +
        ".mc2-act-title { font-size:12px; font-weight:900; color:#fef08a; line-height:1.15; }" +
        ".mc2-act-sub { font-size:9.8px; color:#cbd5e1; font-weight:700; }" +
        ".mc2-act-btn { border:none; border-radius:10px; padding:6px 11px; font-family:'Poppins',sans-serif; font-size:11px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:5px; white-space:nowrap; }" +
        ".mc2-act-btn.is-up { background:linear-gradient(180deg,#4ade80,#16a34a); color:#052e16; }" +
        ".mc2-act-btn.is-atp { background:linear-gradient(180deg,#34d399,#059669); color:#ffffff; border:1.5px solid #fef08a; }" +
        ".mc2-act-btn.is-row { background:linear-gradient(180deg,#38bdf8,#0284c7); color:#ffffff; }" +
        ".mc2-act-btn.is-disabled { background:#475569; color:#cbd5e1; cursor:not-allowed; }" +

        ".mc2-toast { position:absolute; top:62px; left:50%; transform:translateX(-50%); z-index:400; background:#0f172a; color:#fef08a; border:2px solid #38bdf8; border-radius:999px; padding:7px 18px; font-size:12px; font-weight:800; box-shadow:0 8px 22px rgba(0,0,0,0.45); display:none; white-space:nowrap; max-width:92%; overflow:hidden; text-overflow:ellipsis; }" +

        /* DRAWER SHEETS */
        ".mc2-drawer-backdrop { position:absolute; inset:0; z-index:360; background:rgba(15,23,42,0.66); backdrop-filter:blur(3px); display:none; align-items:center; justify-content:center; padding:14px; }" +
        ".mc2-drawer-backdrop.is-open { display:flex; }" +
        ".mc2-sheet { width:820px; max-width:100%; max-height:100%; background:#fffbeb; border:3px solid #78350f; border-radius:18px; overflow:hidden; display:flex; flex-direction:column; box-shadow:0 20px 50px rgba(0,0,0,0.55); }" +
        ".mc2-sheet-head { background:linear-gradient(135deg,#78350f,#b45309); color:#ffffff; padding:11px 16px; display:flex; justify-content:space-between; align-items:center; gap:10px; border-bottom:3px solid #facc15; }" +
        ".mc2-sheet-head.is-atp-head { background:linear-gradient(135deg,#065f46,#047857); }" +
        ".mc2-subtabs { display:flex; gap:6px; padding:8px 14px; background:#fef3c7; border-bottom:1.5px solid #e2c799; }" +
        ".mc2-subtab-btn { border:1.5px solid #b45309; background:#ffffff; color:#78350f; padding:6px 14px; border-radius:999px; font-family:'Poppins',sans-serif; font-size:11.5px; font-weight:800; cursor:pointer; }" +
        ".mc2-subtab-btn.active { background:#78350f; color:#fef08a; }" +
        ".mc2-sheet-body { flex:1; overflow-y:auto; padding:14px; display:flex; flex-direction:column; gap:10px; background:linear-gradient(180deg,#fefce8,#fef3c7); }" +
        ".mc2-cards-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(172px, 1fr)); gap:10px; }" +
        ".mc2-item-card { background:#ffffff; border:2px solid #e2c799; border-radius:14px; padding:10px; display:flex; flex-direction:column; align-items:center; text-align:center; gap:4px; box-shadow:0 4px 10px rgba(120,53,15,0.08); }" +
        ".mc2-item-card.is-locked { opacity:0.62; background:#f8fafc; }" +
        ".mc2-item-card.is-picked-pkg { border-color:#059669; background:#ecfdf5; box-shadow:0 0 0 2px #34d399; }" +
        ".mc2-target-row { background:#ffffff; border:2px solid #e2c799; border-radius:14px; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; }" +
        ".mc2-target-row.is-cleared-stage { background:#f0fdf4; border-color:#86efac; opacity:0.86; }" +
        ".mc2-tgt-pill { font-size:9px; font-weight:900; padding:1px 6px; border-radius:999px; }" +
        ".mc2-tgt-ground { background:#fef3c7; color:#92400e; }" +
        ".mc2-tgt-air { background:#fee2e2; color:#b91c1c; }" +
        ".mc2-tgt-both { background:#dbeafe; color:#1d4ed8; }" +

        /* ARENA PERANG 50x40 */
        ".mc2-battle-viewport { position:relative; flex:1; width:100%; height:100%; background:#1f3d13; display:flex; align-items:center; justify-content:center; overflow:hidden; }" +
        ".mc2-battle-canvas { aspect-ratio:50 / 40; max-width:100%; max-height:100%; width:auto; height:auto; display:block; cursor:crosshair; touch-action:none; box-shadow:0 0 32px rgba(0,0,0,0.55); }" +
        ".mc2-battle-hud-top { position:absolute; top:10px; left:12px; right:12px; z-index:25; display:flex; justify-content:space-between; align-items:flex-start; gap:8px; pointer-events:none; }" +
        ".mc2-battle-hud-top > * { pointer-events:auto; }" +
        ".mc2-deploy-dock { position:absolute; bottom:10px; left:50%; transform:translateX(-50%); z-index:25; display:flex; gap:6px; padding:7px 10px; border-radius:16px; background:rgba(15,23,42,0.9); border:2.5px solid #f59e0b; box-shadow:0 10px 26px rgba(0,0,0,0.5); max-width:95%; overflow-x:auto; }" +
        ".mc2-dep-slot { position:relative; display:flex; flex-direction:column; align-items:center; min-width:68px; padding:5px 7px; border-radius:11px; border:2px solid #475569; background:linear-gradient(180deg,#1e293b,#0f172a); color:#ffffff; cursor:pointer; font-family:'Poppins',sans-serif; font-size:9.5px; font-weight:800; flex-shrink:0; transition:transform 0.12s; }" +
        ".mc2-dep-slot.active { border-color:#fde047; background:linear-gradient(180deg,#4c1d95,#1e1b4b); transform:translateY(-4px); }" +
        ".mc2-dep-slot:disabled { opacity:0.30; cursor:not-allowed; }" +
        ".mc2-dep-qty { position:absolute; top:2px; right:4px; font-size:10px; font-weight:900; color:#fde047; }" +
        ".mc2-result-overlay { position:absolute; inset:0; z-index:45; background:rgba(15,23,42,0.78); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; padding:16px; }" +
        ".mc2-result-card { width:440px; max-width:94%; background:linear-gradient(180deg,#fffbeb,#fef3c7); border:4px solid #f59e0b; border-radius:22px; padding:20px; text-align:center; box-shadow:0 20px 55px rgba(0,0,0,0.6); display:flex; flex-direction:column; gap:10px; align-items:center; }" +
        ".mc2-result-stars { font-size:44px; letter-spacing:8px; line-height:1; }" +
        "@media (max-width: 720px) { .mc2-attack-fab { width:68px; height:64px; font-size:10px; } .mc2-tool-fab { width:58px; height:58px; font-size:9px; } .mc2-action-bar { max-width:94%; bottom:84px; } }";
    document.head.appendChild(st);
};

// =========================================================================
// 2. STRUKTUR DATA, MIGRASI 50x40, ARMY CAMP, & KURVA ATP EKSAK
// =========================================================================
window.ambilUkuranBangunanCastle = function(type) {
    let cfg = window.MY_CASTLE_BUILDINGS[type];
    return { w: (cfg && cfg.w) ? cfg.w : 1, h: (cfg && cfg.h) ? cfg.h : 1 };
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

window.pastikanStrukturCastleData = function(wd) {
    if (!wd) return null;
    let isAdm = window.apakahAdminCastle();

    if (!wd.castleData || typeof wd.castleData !== "object") {
        let initWalls = window.buatKotakTembokAI(20, 15, 29, 24, 1, true).slice(0, 16).map(function(w, idx) {
            return { uid: "w_" + idx, type: "cell_wall", gx: w.gx, gy: w.gy, level: 1 };
        });
        wd.castleData = {
            gridVersion: 5040,
            thLevel: 1,
            barracksLevel: 1,
            builderCount: 2,
            activeTheme: "default",
            ownedThemes: ["default"],
            clearedTargets: [],
            atp: isAdm ? window.MY_CASTLE_ADMIN_ATP : 10,
            trophies: 0,
            wins: 0,
            losses: 0,
            army: { fungi_brawler: 5, cactus_archer: 5 },
            buildings: [
                { uid: "th",  type: "town_hall",    gx: 23, gy: 18, level: 1 },
                { uid: "bk",  type: "barracks",     gx: 15, gy: 18, level: 1 },
                { uid: "ac1", type: "army_camp",    gx: 31, gy: 18, level: 1 },
                { uid: "d1",  type: "root_cannon",  gx: 21, gy: 16, level: 1 },
                { uid: "d2",  type: "cactus_tower", gx: 26, gy: 22, level: 1 }
            ].concat(initWalls)
        };
    } else {
        let cd = wd.castleData;
        if (!Array.isArray(cd.buildings)) cd.buildings = cd.buildings ? Object.values(cd.buildings) : [];
        if (cd.buildings.length === 0) {
            cd.buildings.push({ uid: "th", type: "town_hall", gx: 23, gy: 18, level: cd.thLevel || 1 });
            cd.buildings.push({ uid: "bk", type: "barracks",  gx: 15, gy: 18, level: cd.barracksLevel || 1 });
        }
        if (!cd.army || typeof cd.army !== "object") cd.army = {};
        if (typeof cd.builderCount !== "number" || cd.builderCount < 2) cd.builderCount = 2;
        if (!cd.activeTheme) cd.activeTheme = "default";
        if (!Array.isArray(cd.ownedThemes)) cd.ownedThemes = cd.ownedThemes ? Object.values(cd.ownedThemes) : ["default"];
        if (cd.ownedThemes.indexOf("default") === -1) cd.ownedThemes.push("default");
        if (!Array.isArray(cd.clearedTargets)) cd.clearedTargets = cd.clearedTargets ? Object.values(cd.clearedTargets) : [];
        if (isAdm) cd.atp = window.MY_CASTLE_ADMIN_ATP;
        else if (typeof cd.atp !== "number" || isNaN(cd.atp)) cd.atp = 10;

        // Pastikan minimal ada 1 Kamp Pasukan (Army Camp)
        if (!cd.buildings.some(function(b) { return b.type === "army_camp"; })) {
            let slotAc = window.cariSlotKosongGrid50x40(cd.buildings, 4, 4, 31, 18);
            if (slotAc) cd.buildings.push({ uid: "ac1", type: "army_camp", gx: slotAc.gx, gy: slotAc.gy, level: 1 });
        }

        // Migrasi rapi dari grid lama (7x5 / 30x20) ke tengah grid 50x40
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

// Hitung biaya ATP bypass proporsional sesuai tabel upAtp eksak bangunan
window.hitungBiayaATPBypassBangunan = function(b) {
    if (!b || !b.upgrading) return 1;
    let cfg = window.MY_CASTLE_BUILDINGS[b.type];
    let totalMs = Math.max(1000, (Number(b.upgrading.endAt) || 0) - (Number(b.upgrading.startAt) || 0));
    let remMs = Math.max(0, (Number(b.upgrading.endAt) || 0) - Date.now());
    let baseAtp = (cfg && cfg.upAtp && cfg.upAtp[b.level]) ? cfg.upAtp[b.level] : 50;
    return Math.max(1, Math.ceil(baseAtp * (remMs / totalMs)));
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
            changed = true;
        }
    });

    if (changed) {
        window.simpanDataWorldKeServer(lb);
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    }
    return changed;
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

// Kapasitas Pasukan Murni Berasal dari Total Semua Bangunan Kamp Pasukan (Army Camp)!
window.hitungKapasitasKampCastle = function(cd) {
    let camps = (cd.buildings || []).filter(function(b) { return b.type === "army_camp"; });
    if (camps.length === 0) return 15;
    let cfg = window.MY_CASTLE_BUILDINGS.army_camp;
    return camps.reduce(function(sum, c) {
        return sum + cfg.campCapBase + ((Number(c.level) || 1) - 1) * cfg.campCapStep;
    }, 0);
};

window.hitungSlotTerpakaiCastle = function(cd) {
    let used = 0;
    window.MY_CASTLE_ARMY.forEach(function(u) {
        used += (Number((cd.army || {})[u.id]) || 0) * u.space;
    });
    return used;
};

// Kuota Maksimal Bangunan per Level TH (TH 1 s/d TH 10)
window.hitungMaxBangunanCastle = function(type, thLv) {
    let t = Math.max(1, Math.min(10, Number(thLv) || 1));
    let peta = {
        town_hall:      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        barracks:       [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        army_camp:      [1, 1, 2, 2, 2, 3, 3, 3, 4, 4],
        root_cannon:    [1, 2, 2, 3, 3, 4, 4, 5, 5, 6],
        cactus_tower:   [2, 2, 3, 3, 4, 4, 5, 5, 6, 6],
        spore_mortar:   [1, 1, 1, 2, 2, 2, 3, 3, 4, 4],
        spore_aa:       [0, 1, 1, 2, 2, 2, 3, 3, 4, 4],
        venus_trap:     [0, 1, 1, 2, 2, 3, 3, 4, 4, 5],
        eel_tesla:      [0, 0, 1, 2, 2, 3, 3, 4, 4, 5],
        pollen_air:     [0, 0, 0, 1, 1, 1, 2, 2, 2, 3],
        healing_spring: [0, 0, 0, 0, 1, 1, 1, 2, 2, 2],
        sun_beam:       [0, 0, 0, 0, 0, 1, 2, 2, 2, 3],
        bio_xbow:       [0, 0, 0, 0, 0, 0, 0, 1, 2, 3],
        cell_wall:      [25, 50, 75, 100, 130, 165, 200, 235, 270, 300]
    };
    let arr = peta[type] || [1];
    return arr[Math.min(arr.length - 1, t - 1)];
};

// Cari 1 Barisan Lurus Pagar Terhubung (Horizontal atau Vertikal) untuk Select Row
window.cariBarisPagarTerhubung = function(buildings, wallUid) {
    let src = (buildings || []).find(function(b) { return b.uid === wallUid && b.type === "cell_wall"; });
    if (!src) return [];

    let map = {};
    buildings.forEach(function(b) { if (b.type === "cell_wall") map[b.gx + "," + b.gy] = b; });

    let collect = function(dx, dy) {
        let arr = [src];
        for (let step = 1; step < 50; step++) {
            let n = map[(src.gx + dx * step) + "," + (src.gy + dy * step)];
            if (!n) break;
            arr.push(n);
        }
        for (let step = 1; step < 50; step++) {
            let p = map[(src.gx - dx * step) + "," + (src.gy - dy * step)];
            if (!p) break;
            arr.unshift(p);
        }
        return arr;
    };

    let horiz = collect(1, 0);
    let vert = collect(0, 1);
    let chosen = horiz.length >= vert.length ? horiz : vert;
    return chosen.map(function(b) { return b.uid; });
};

// =========================================================================
// 3. GENERATOR SVG 5-TIER VISUAL (NAIK TIAP 2 LEVEL: 1-2, 3-4, 5-6, 7-8, 9-10)
// =========================================================================
window.bangunSVGBangunanCastle = function(type, level, sizePx, conn) {
    let sz = sizePx || 64;
    let lv = Math.max(1, Math.min(10, Number(level) || 1));
    let tier = Math.ceil(lv / 2); // 1 (Lv1-2), 2 (Lv3-4), 3 (Lv5-6), 4 (Lv7-8), 5 (Lv9-10)
    let tierPal = [
        null,
        { main: "#d97706", dark: "#78350f", accent: "#fef3c7", glow: "" },
        { main: "#64748b", dark: "#334155", accent: "#e2e8f0", glow: "" },
        { main: "#dc2626", dark: "#7f1d1d", accent: "#fde047", glow: "rgba(250,204,21,0.16)" },
        { main: "#4c1d95", dark: "#1e1b4b", accent: "#38bdf8", glow: "rgba(56,189,248,0.22)" },
        { main: "#0f172a", dark: "#020617", accent: "#facc15", glow: "rgba(250,204,21,0.32)" }
    ][tier];

    let aura = tierPal.glow ? ('<circle cx="50" cy="50" r="46" fill="' + tierPal.glow + '"/>') : "";
    let inner = "";

    if (type === "town_hall") {
        let sideTowers = tier >= 2
            ? '<rect x="6" y="24" width="16" height="56" rx="3" fill="' + tierPal.accent + '" stroke="' + tierPal.dark + '" stroke-width="2.5"/><polygon points="3,26 14,9 25,26" fill="' + tierPal.main + '" stroke="' + tierPal.dark + '" stroke-width="2.2"/>' +
              '<rect x="78" y="24" width="16" height="56" rx="3" fill="' + tierPal.accent + '" stroke="' + tierPal.dark + '" stroke-width="2.5"/><polygon points="75,26 86,9 97,26" fill="' + tierPal.main + '" stroke="' + tierPal.dark + '" stroke-width="2.2"/>'
            : "";
        let crown = tier >= 3 ? '<polygon points="36,15 43,3 50,12 57,3 64,15" fill="#facc15" stroke="#a16207" stroke-width="2"/>' : "";
        let gems = tier >= 4 ? '<circle cx="14" cy="9" r="4" fill="#38bdf8"/><circle cx="86" cy="9" r="4" fill="#38bdf8"/>' : "";
        inner = aura + '<ellipse cx="50" cy="88" rx="44" ry="9" fill="rgba(15,23,42,0.32)"/>' + sideTowers +
            '<rect x="18" y="38" width="64" height="46" rx="5" fill="' + (tier >= 5 ? '#1e293b' : '#f8fafc') + '" stroke="' + tierPal.dark + '" stroke-width="3"/>' +
            '<rect x="18" y="72" width="64" height="12" fill="' + tierPal.main + '"/>' +
            '<polygon points="10,42 50,12 90,42" fill="' + tierPal.main + '" stroke="' + (tier >= 4 ? '#facc15' : tierPal.dark) + '" stroke-width="3.2" stroke-linejoin="round"/>' +
            '<path d="M38,84 L38,56 A12,12 0 0,1 62,56 L62,84 Z" fill="' + tierPal.dark + '" stroke="' + tierPal.accent + '" stroke-width="2.8"/>' +
            '<rect x="46" y="25" width="8" height="13" rx="3" fill="#fde047"/>' + crown + gems;
    } else if (type === "barracks") {
        inner = aura + '<ellipse cx="50" cy="86" rx="40" ry="8" fill="rgba(15,23,42,0.28)"/>' +
            '<rect x="16" y="42" width="68" height="40" rx="6" fill="' + (tier >= 4 ? '#e2e8f0' : '#fef3c7') + '" stroke="' + tierPal.dark + '" stroke-width="3"/>' +
            '<polygon points="10,46 50,15 90,46" fill="' + tierPal.main + '" stroke="' + (tier >= 4 ? '#facc15' : tierPal.dark) + '" stroke-width="3" stroke-linejoin="round"/>' +
            '<path d="M36,82 L36,56 Q50,48 64,56 L64,82 Z" fill="#0f172a"/>' +
            '<line x1="36" y1="20" x2="64" y2="38" stroke="' + tierPal.accent + '" stroke-width="4" stroke-linecap="round"/>' +
            '<line x1="64" y1="20" x2="36" y2="38" stroke="' + tierPal.accent + '" stroke-width="4" stroke-linecap="round"/>' +
            (tier >= 3 ? '<circle cx="50" cy="29" r="7" fill="#facc15" stroke="#78350f" stroke-width="2"/>' : '');
    } else if (type === "army_camp") {
        inner = aura +
            '<ellipse cx="50" cy="54" rx="44" ry="38" fill="rgba(120,53,15,0.28)" stroke="' + tierPal.main + '" stroke-width="4" stroke-dasharray="10,6"/>' +
            '<ellipse cx="50" cy="54" rx="34" ry="28" fill="rgba(254,243,199,0.25)"/>' +
            '<!-- Api Unggun di Tengah Kamp -->' +
            '<ellipse cx="50" cy="58" rx="14" ry="8" fill="#451a03"/>' +
            '<path d="M42,56 Q50,32 58,56 Q50,48 42,56 Z" fill="#f97316"/>' +
            '<path d="M46,56 Q50,40 54,56 Z" fill="#fde047"/>' +
            (tier >= 3 ? '<circle cx="16" cy="24" r="5" fill="' + tierPal.accent + '"/><circle cx="84" cy="24" r="5" fill="' + tierPal.accent + '"/><circle cx="16" cy="82" r="5" fill="' + tierPal.accent + '"/><circle cx="84" cy="82" r="5" fill="' + tierPal.accent + '"/>' : '');
    } else if (type === "root_cannon") {
        inner = aura + '<ellipse cx="50" cy="84" rx="36" ry="9" fill="rgba(15,23,42,0.3)"/>' +
            '<circle cx="32" cy="72" r="11" fill="#78350f" stroke="#451a03" stroke-width="3"/><circle cx="68" cy="72" r="11" fill="#78350f" stroke="#451a03" stroke-width="3"/>' +
            '<rect x="20" y="34" width="60" height="32" rx="14" fill="' + tierPal.dark + '" stroke="' + (tier >= 4 ? '#facc15' : '#0f172a') + '" stroke-width="3.2"/>' +
            '<ellipse cx="78" cy="50" rx="8" ry="14" fill="#0f172a" stroke="' + tierPal.accent + '" stroke-width="2.5"/>' +
            (tier >= 2 ? '<rect x="38" y="34" width="12" height="32" fill="' + tierPal.main + '"/>' : '');
    } else if (type === "cactus_tower") {
        inner = aura + '<ellipse cx="50" cy="86" rx="34" ry="8" fill="rgba(15,23,42,0.28)"/>' +
            '<path d="M24,84 L31,42 L69,42 L76,84 Z" fill="' + tierPal.dark + '" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>' +
            '<rect x="22" y="36" width="56" height="11" rx="3" fill="' + tierPal.main + '" stroke="#0f172a" stroke-width="2.5"/>' +
            '<rect x="37" y="10" width="26" height="30" rx="13" fill="#22c55e" stroke="#14532d" stroke-width="3"/>' +
            '<path d="M37,27 Q24,27 24,18 M63,25 Q76,25 76,16" fill="none" stroke="#16a34a" stroke-width="7" stroke-linecap="round"/>' +
            '<circle cx="45" cy="22" r="2.3" fill="#0f172a"/><circle cx="55" cy="22" r="2.3" fill="#0f172a"/>' +
            (tier >= 3 ? '<circle cx="50" cy="10" r="6" fill="#facc15" stroke="#a16207" stroke-width="2"/>' : '');
    } else if (type === "spore_mortar") {
        inner = aura + '<ellipse cx="50" cy="86" rx="38" ry="9" fill="rgba(15,23,42,0.3)"/>' +
            '<ellipse cx="50" cy="72" rx="34" ry="14" fill="' + tierPal.dark + '" stroke="' + (tier >= 4 ? '#facc15' : '#0f172a') + '" stroke-width="3"/>' +
            '<path d="M26,70 L33,36 L67,36 L74,70 Z" fill="#7e22ce" stroke="#3b0764" stroke-width="3"/>' +
            (tier >= 2 ? '<rect x="30" y="50" width="40" height="7" rx="3" fill="' + tierPal.accent + '"/>' : '') +
            '<ellipse cx="50" cy="35" rx="23" ry="12" fill="#3b0764" stroke="' + tierPal.accent + '" stroke-width="3"/>' +
            '<ellipse cx="50" cy="34" rx="14" ry="6" fill="#0f172a"/>' +
            '<circle cx="50" cy="22" r="' + (tier >= 4 ? 9 : 6) + '" fill="#e879f9"/>';
    } else if (type === "spore_aa") {
        inner = aura + '<ellipse cx="50" cy="86" rx="36" ry="9" fill="rgba(15,23,42,0.3)"/>' +
            '<rect x="20" y="54" width="60" height="30" rx="6" fill="' + tierPal.dark + '" stroke="' + tierPal.accent + '" stroke-width="3"/>' +
            '<polygon points="30,54 36,14 42,54" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.5"/>' +
            '<polygon points="44,54 50,8 56,54" fill="#f97316" stroke="#7f1d1d" stroke-width="2.5"/>' +
            '<polygon points="58,54 64,14 70,54" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.5"/>' +
            '<circle cx="50" cy="69" r="7" fill="#fde047" stroke="#78350f" stroke-width="2"/>';
    } else if (type === "venus_trap") {
        inner = aura + '<ellipse cx="50" cy="86" rx="34" ry="8" fill="rgba(15,23,42,0.28)"/>' +
            '<path d="M50,82 L50,48" stroke="#14532d" stroke-width="11" stroke-linecap="round"/>' +
            '<ellipse cx="27" cy="74" rx="17" ry="9" transform="rotate(-18 27 74)" fill="' + (tier >= 4 ? '#f59e0b' : '#22c55e') + '" stroke="#14532d" stroke-width="2.5"/>' +
            '<ellipse cx="73" cy="74" rx="17" ry="9" transform="rotate(18 73 74)" fill="' + (tier >= 4 ? '#f59e0b' : '#22c55e') + '" stroke="#14532d" stroke-width="2.5"/>' +
            '<path d="M18,42 C18,12 82,12 82,42 C82,63 18,63 18,42 Z" fill="' + (tier >= 4 ? '#7e22ce' : '#16a34a') + '" stroke="' + tierPal.accent + '" stroke-width="3"/>' +
            '<ellipse cx="50" cy="40" rx="23" ry="14" fill="#e11d48" stroke="#881337" stroke-width="2.5"/>' +
            '<polygon points="31,34 36,44 41,34 46,44 51,34 56,44 61,34 66,44" fill="#ffffff"/>';
    } else if (type === "eel_tesla") {
        inner = aura + '<ellipse cx="50" cy="86" rx="32" ry="8" fill="rgba(15,23,42,0.3)"/>' +
            '<rect x="24" y="64" width="52" height="20" rx="5" fill="' + tierPal.dark + '" stroke="#38bdf8" stroke-width="3"/>' +
            '<rect x="43" y="26" width="14" height="40" fill="#94a3b8" stroke="#0f172a" stroke-width="2.5"/>' +
            '<ellipse cx="50" cy="56" rx="19" ry="5" fill="' + tierPal.accent + '" stroke="#78350f" stroke-width="2"/>' +
            '<ellipse cx="50" cy="44" rx="17" ry="5" fill="' + tierPal.accent + '" stroke="#78350f" stroke-width="2"/>' +
            '<circle cx="50" cy="20" r="' + (tier >= 4 ? 15 : 13) + '" fill="#38bdf8" stroke="#0284c7" stroke-width="3"/>' +
            '<path d="M20,18 L34,23 L27,31 M80,18 L66,23 L73,31" fill="none" stroke="#7dd3fc" stroke-width="2.8" stroke-linecap="round"/>';
    } else if (type === "pollen_air") {
        inner = aura + '<ellipse cx="50" cy="86" rx="34" ry="8" fill="rgba(15,23,42,0.28)"/>' +
            '<rect x="33" y="54" width="34" height="30" rx="6" fill="' + tierPal.dark + '" stroke="#0f172a" stroke-width="3"/>' +
            '<circle cx="50" cy="36" r="25" fill="#fefce8" stroke="' + tierPal.main + '" stroke-width="4"/>' +
            '<path d="M50,14 Q65,25 50,36 Q35,25 50,14 Z M72,36 Q61,51 50,36 Q61,21 72,36 Z M50,58 Q35,47 50,36 Q65,47 50,58 Z M28,36 Q39,21 50,36 Q39,51 28,36 Z" fill="' + (tier >= 4 ? '#38bdf8' : '#facc15') + '" stroke="#451a03" stroke-width="2"/>' +
            '<circle cx="50" cy="36" r="6" fill="#ffffff" stroke="#a16207" stroke-width="2"/>';
    } else if (type === "healing_spring") {
        inner = aura + '<ellipse cx="50" cy="82" rx="40" ry="14" fill="' + tierPal.accent + '" stroke="' + tierPal.dark + '" stroke-width="3"/>' +
            '<ellipse cx="50" cy="78" rx="31" ry="10" fill="#4ade80" stroke="#15803d" stroke-width="2.5"/>' +
            '<path d="M50,76 Q34,48 37,30 Q50,46 50,76 Z M50,76 Q66,48 63,30 Q50,46 50,76 Z" fill="#86efac" stroke="#15803d" stroke-width="2"/>' +
            '<rect x="46" y="14" width="8" height="24" rx="2" fill="#22c55e" stroke="#14532d" stroke-width="2"/>' +
            '<rect x="38" y="22" width="24" height="8" rx="2" fill="#22c55e" stroke="#14532d" stroke-width="2"/>';
    } else if (type === "sun_beam") {
        inner = aura + '<ellipse cx="50" cy="86" rx="36" ry="8" fill="rgba(15,23,42,0.3)"/>' +
            '<polygon points="22,84 35,36 65,36 78,84" fill="' + tierPal.dark + '" stroke="' + tierPal.accent + '" stroke-width="3" stroke-linejoin="round"/>' +
            '<polygon points="35,36 44,18 56,18 65,36" fill="#ea580c" stroke="#431407" stroke-width="2.5"/>' +
            '<circle cx="50" cy="20" r="15" fill="#facc15" stroke="#b45309" stroke-width="3"/><circle cx="50" cy="20" r="7" fill="#ffffff"/>';
    } else if (type === "bio_xbow") {
        inner = aura + '<ellipse cx="50" cy="86" rx="38" ry="9" fill="rgba(15,23,42,0.32)"/>' +
            '<rect x="20" y="54" width="60" height="30" rx="8" fill="' + tierPal.dark + '" stroke="' + tierPal.accent + '" stroke-width="3"/>' +
            '<path d="M16,38 Q50,10 84,38" fill="none" stroke="#c084fc" stroke-width="8" stroke-linecap="round"/>' +
            '<line x1="18" y1="38" x2="82" y2="38" stroke="#f0abfc" stroke-width="2.5"/>' +
            '<rect x="44" y="16" width="12" height="50" rx="4" fill="#e879f9" stroke="#581c87" stroke-width="2.5"/>' +
            '<polygon points="50,6 42,20 58,20" fill="#fde047"/>';
    } else {
        // cell_wall 1x1 Auto-Connect (5 visual tiers: Kayu -> Batu -> Besi -> Kristal Ungu -> Obsidian Emas)
        let c = conn || {};
        let bridges = "";
        if (c.w) bridges += '<rect x="0" y="30" width="38" height="44" fill="' + tierPal.main + '" stroke="' + tierPal.dark + '" stroke-width="3"/>';
        if (c.e) bridges += '<rect x="62" y="30" width="38" height="44" fill="' + tierPal.main + '" stroke="' + tierPal.dark + '" stroke-width="3"/>';
        if (c.n) bridges += '<rect x="28" y="0" width="44" height="42" fill="' + tierPal.main + '" stroke="' + tierPal.dark + '" stroke-width="3"/>';
        if (c.s) bridges += '<rect x="28" y="58" width="44" height="42" fill="' + tierPal.main + '" stroke="' + tierPal.dark + '" stroke-width="3"/>';
        inner = bridges +
            '<rect x="18" y="20" width="64" height="62" rx="9" fill="' + tierPal.main + '" stroke="' + (tier >= 5 ? '#facc15' : tierPal.dark) + '" stroke-width="3.5"/>' +
            '<rect x="24" y="26" width="52" height="18" rx="4" fill="' + tierPal.accent + '" stroke="' + tierPal.dark + '" stroke-width="2"/>' +
            (tier >= 4 ? '<circle cx="50" cy="60" r="7" fill="#38bdf8" stroke="#fde047" stroke-width="2"/>' : '<line x1="20" y1="58" x2="80" y2="58" stroke="' + tierPal.dark + '" stroke-width="2.5"/>');
    }

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="' + sz + '" height="' + sz + '">' + inner + '</svg>';
};

window.bangunSVGPasukanCastle = function(unitId, sizePx) {
    let sz = sizePx || 54;
    let legs =
        '<rect x="26" y="64" width="9" height="16" rx="4" fill="#451a03"/>' +
        '<rect x="45" y="64" width="9" height="16" rx="4" fill="#451a03"/>' +
        '<ellipse cx="29" cy="80" rx="7" ry="4" fill="#1e293b"/>' +
        '<ellipse cx="51" cy="80" rx="7" ry="4" fill="#1e293b"/>';
    let face = function(yOff) {
        let y = yOff || 44;
        return '<circle cx="32" cy="' + y + '" r="4.5" fill="#ffffff"/><circle cx="33" cy="' + y + '" r="2.3" fill="#0f172a"/>' +
               '<circle cx="48" cy="' + y + '" r="4.5" fill="#ffffff"/><circle cx="47" cy="' + y + '" r="2.3" fill="#0f172a"/>' +
               '<line x1="27" y1="' + (y - 6) + '" x2="36" y2="' + (y - 3) + '" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>' +
               '<line x1="53" y1="' + (y - 6) + '" x2="44" y2="' + (y - 3) + '" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>' +
               '<path d="M35,' + (y + 9) + ' Q40,' + (y + 13) + ' 45,' + (y + 9) + '" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>';
    };

    let map = {
        fungi_brawler: legs + '<rect x="24" y="34" width="32" height="34" rx="12" fill="#fef3c7" stroke="#78350f" stroke-width="3"/><path d="M12,38 C12,10 68,10 68,38 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="3"/><circle cx="28" cy="24" r="5" fill="#fff"/><circle cx="50" cy="22" r="6" fill="#fff"/><circle cx="15" cy="52" r="7" fill="#dc2626"/><circle cx="65" cy="52" r="7" fill="#dc2626"/>' + face(48),
        cactus_archer: legs + '<rect x="23" y="16" width="34" height="52" rx="16" fill="#22c55e" stroke="#14532d" stroke-width="3"/><path d="M23,44 Q10,44 10,32 M57,42 Q70,42 70,30" fill="none" stroke="#16a34a" stroke-width="9" stroke-linecap="round"/><path d="M62,18 Q74,34 62,52" fill="none" stroke="#92400e" stroke-width="3"/>' + face(38),
        sun_golem:     legs + '<g transform="translate(40,36)"><circle cx="0" cy="-22" r="9" fill="#facc15"/><circle cx="16" cy="-16" r="9" fill="#facc15"/><circle cx="22" cy="0" r="9" fill="#facc15"/><circle cx="16" cy="16" r="9" fill="#facc15"/><circle cx="0" cy="22" r="9" fill="#facc15"/><circle cx="-16" cy="16" r="9" fill="#facc15"/><circle cx="-22" cy="0" r="9" fill="#facc15"/><circle cx="-16" cy="-16" r="9" fill="#facc15"/></g><circle cx="40" cy="36" r="21" fill="#92400e" stroke="#451a03" stroke-width="3"/><rect x="24" y="50" width="32" height="18" rx="7" fill="#15803d"/>' + face(35),
        beetle_knight: legs + '<ellipse cx="40" cy="44" rx="22" ry="24" fill="#2563eb" stroke="#1e3a8a" stroke-width="3"/><path d="M40,20 L34,6 L40,14 L46,6 Z" fill="#facc15" stroke="#a16207" stroke-width="2.5"/><rect x="54" y="38" width="14" height="22" rx="4" fill="#cbd5e1" stroke="#334155" stroke-width="2.5"/>' + face(38),
        wasp_striker:  '<ellipse cx="18" cy="30" rx="14" ry="8" transform="rotate(-20 18 30)" fill="#e0f2fe" stroke="#64748b" stroke-width="2"/><ellipse cx="62" cy="30" rx="14" ry="8" transform="rotate(20 62 30)" fill="#e0f2fe" stroke="#64748b" stroke-width="2"/><ellipse cx="40" cy="46" rx="20" ry="24" fill="#facc15" stroke="#0f172a" stroke-width="3"/><rect x="22" y="48" width="36" height="6" fill="#0f172a"/><rect x="26" y="58" width="28" height="5" fill="#0f172a"/><polygon points="36,70 44,70 40,82" fill="#0f172a"/>' + face(37),
        acid_frog:     '<rect x="20" y="60" width="12" height="18" rx="5" fill="#15803d"/><rect x="48" y="60" width="12" height="18" rx="5" fill="#15803d"/><ellipse cx="40" cy="48" rx="24" ry="20" fill="#4ade80" stroke="#14532d" stroke-width="3"/><circle cx="28" cy="26" r="10" fill="#4ade80" stroke="#14532d" stroke-width="3"/><circle cx="52" cy="26" r="10" fill="#4ade80" stroke="#14532d" stroke-width="3"/><circle cx="28" cy="26" r="3" fill="#0f172a"/><circle cx="52" cy="26" r="3" fill="#0f172a"/><path d="M26,48 Q40,58 54,48" fill="none" stroke="#14532d" stroke-width="3"/>',
        pitcher_chomp: legs + '<path d="M20,26 C18,58 26,68 40,68 C54,68 62,58 60,26 Z" fill="#84cc16" stroke="#365314" stroke-width="3"/><ellipse cx="40" cy="26" rx="22" ry="9" fill="#dc2626" stroke="#7f1d1d" stroke-width="3"/><polygon points="28,28 32,35 36,28 40,35 44,28 48,35 52,28" fill="#fff"/>' + face(48),
        heal_orchid:   '<ellipse cx="14" cy="42" rx="12" ry="7" fill="#fbcfe8" stroke="#be185d" stroke-width="2"/><ellipse cx="66" cy="42" rx="12" ry="7" fill="#fbcfe8" stroke="#be185d" stroke-width="2"/><circle cx="24" cy="26" r="13" fill="#f472b6" stroke="#be185d" stroke-width="2.5"/><circle cx="56" cy="26" r="13" fill="#f472b6" stroke="#be185d" stroke-width="2.5"/><circle cx="40" cy="42" r="20" fill="#fff" stroke="#be185d" stroke-width="3"/><rect x="37" y="10" width="6" height="14" rx="2" fill="#22c55e"/><rect x="33" y="14" width="14" height="6" rx="2" fill="#22c55e"/><circle cx="33" cy="41" r="3.5" fill="#0f172a"/><circle cx="47" cy="41" r="3.5" fill="#0f172a"/>',
        bomb_puffball: legs + '<path d="M40,14 Q48,4 58,10" fill="none" stroke="#f59e0b" stroke-width="3"/><circle cx="59" cy="10" r="4.5" fill="#ef4444"/><circle cx="40" cy="42" r="24" fill="#7e22ce" stroke="#3b0764" stroke-width="3"/>' + face(42),
        venus_sniper:  legs + '<ellipse cx="40" cy="44" rx="20" ry="24" fill="#10b981" stroke="#065f46" stroke-width="3"/><rect x="46" y="34" width="28" height="10" rx="5" fill="#047857" stroke="#064e3b" stroke-width="2.5"/>' + face(38),
        bio_drake:     '<path d="M18,38 L3,20 L11,48 Z M62,38 L77,20 L69,48 Z" fill="#facc15" stroke="#9a3412" stroke-width="2.5"/><ellipse cx="40" cy="44" rx="21" ry="22" fill="#f97316" stroke="#9a3412" stroke-width="3"/><ellipse cx="40" cy="52" rx="12" ry="11" fill="#fef08a"/>' + face(37),
        spore_balloon: '<circle cx="40" cy="30" r="24" fill="#9333ea" stroke="#3b0764" stroke-width="3"/><circle cx="30" cy="22" r="5" fill="#e9d5ff"/><circle cx="50" cy="24" r="4" fill="#e9d5ff"/><line x1="30" y1="52" x2="34" y2="66" stroke="#78350f" stroke-width="2.5"/><line x1="50" y1="52" x2="46" y2="66" stroke="#78350f" stroke-width="2.5"/><rect x="29" y="64" width="22" height="14" rx="4" fill="#b45309" stroke="#451a03" stroke-width="2.5"/>' + face(32),
        rhino_moss:    legs + '<rect x="14" y="24" width="52" height="44" rx="14" fill="#64748b" stroke="#1e293b" stroke-width="3.5"/><path d="M18,28 Q40,14 62,28" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/><polygon points="35,46 45,46 40,26" fill="#fef3c7" stroke="#78350f" stroke-width="2.5"/>' + face(46),
        phoenix_flora: '<path d="M16,42 L2,16 L18,28 L6,56 Z M64,42 L78,16 L62,28 L74,56 Z" fill="#f59e0b" stroke="#9a3412" stroke-width="2.5"/><ellipse cx="40" cy="44" rx="22" ry="22" fill="#dc2626" stroke="#7f1d1d" stroke-width="3"/><polygon points="32,22 40,6 48,22" fill="#fde047" stroke="#a16207" stroke-width="2"/>' + face(40)
    };

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 86" width="' + sz + '" height="' + Math.round(sz * 1.06) + '">' + (map[unitId] || map.fungi_brawler) + '</svg>';
};

window.ambilSpriteCastle = function(cacheKey, svgBuilderFn) {
    let hit = window._castleSpriteCache[cacheKey];
    if (hit) return hit;
    let img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgBuilderFn());
    window._castleSpriteCache[cacheKey] = img;
    return img;
};

// Sinkronkan nomor GoPay resmi
if (window.MY_CASTLE_PAYMENT_CONFIG) {
    window.MY_CASTLE_PAYMENT_CONFIG.gopayNumber = "0859106526872";
}

// =========================================================================
// 4. KAMERA PINCH-IN/OUT & PAN ALA COC + SCENERY HIASAN 6 TEMA + MODAL
// =========================================================================
window._castleCam = { x: 0, y: 0, scale: 0.9, initialized: false };
window._mc2Pointers = new Map();
window._mc2Pinch = { active: false, startDist: 0, startScale: 1, worldX: 0, worldY: 0 };
window._mc2Pan = { active: false, pointerId: null, startLx: 0, startLy: 0, startCamX: 0, startCamY: 0, moved: false };
window._mc2StageDim = { w: 1600, h: 1280 };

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
    if (scaledW <= vpW) cam.x = (vpW - scaledW) / 2;
    else cam.x = Math.min(0, Math.max(vpW - scaledW, cam.x));

    if (scaledH <= vpH) cam.y = (vpH - scaledH) / 2;
    else cam.y = Math.min(0, Math.max(vpH - scaledH, cam.y));

    stage.style.transform = "translate3d(" + cam.x.toFixed(1) + "px, " + cam.y.toFixed(1) + "px, 0) scale(" + cam.scale.toFixed(4) + ")";
};

// Generator Hiasan Sekeliling Peta 50x40 (ViewBox 1600x1280, Grid di x:250..1350, y:200..1080)
window.bangunSVGSceneryTemaCastle = function(themeId) {
    let t = window.ambilTemaCastleAktif(themeId);
    let baseBg =
        '<defs><radialGradient id="mcScBg" cx="50%" cy="50%" r="65%">' +
            '<stop offset="0%" stop-color="' + t.bg1 + '"/>' +
            '<stop offset="60%" stop-color="' + t.bg2 + '"/>' +
            '<stop offset="100%" stop-color="' + t.bg3 + '"/>' +
        '</radialGradient></defs>' +
        '<rect width="1600" height="1280" fill="url(#mcScBg)"/>';

    let decor = "";
    let pineCluster = function(pts, col1, col2, snowCap) {
        return pts.map(function(p) {
            let s = p[2] || 1;
            return '<g transform="translate(' + p[0] + ',' + p[1] + ') scale(' + s + ')">' +
                '<ellipse cx="0" cy="24" rx="22" ry="7" fill="rgba(0,0,0,0.22)"/>' +
                '<rect x="-5" y="8" width="10" height="16" fill="#5c3210"/>' +
                '<polygon points="0,-32 -24,6 24,6" fill="' + col1 + '" stroke="rgba(0,0,0,0.28)" stroke-width="2"/>' +
                '<polygon points="0,-16 -28,16 28,16" fill="' + col2 + '" stroke="rgba(0,0,0,0.28)" stroke-width="2"/>' +
                (snowCap ? '<polygon points="0,-32 -11,-14 11,-14" fill="#ffffff" opacity="0.9"/>' : '') +
            '</g>';
        }).join('');
    };

    let edgePts = [
        [95,95,1.2],[190,75,1.0],[330,85,1.1],[490,70,1.0],[660,80,1.2],[840,72,1.0],[1020,82,1.15],[1210,75,1.05],[1380,88,1.2],[1505,105,1.15],
        [90,260,1.1],[145,420,1.0],[82,590,1.2],[148,760,1.05],[92,930,1.15],[152,1110,1.2],
        [1510,275,1.15],[1450,450,1.0],[1520,620,1.2],[1460,800,1.05],[1515,965,1.15],[1455,1135,1.2],
        [320,1185,1.1],[520,1195,1.0],[1080,1195,1.05],[1270,1185,1.15]
    ];

    if (themeId === "volcano") {
        decor =
            '<!-- Sungai Lava Magma & Kawah -->' +
            '<path d="M0,1040 Q140,1090 215,1280 L80,1280 Q40,1150 0,1130 Z" fill="#f97316" opacity="0.88"/>' +
            '<path d="M0,1065 Q125,1105 180,1280 L125,1280 Q75,1140 0,1110 Z" fill="#fde047" opacity="0.85"/>' +
            '<path d="M1600,190 Q1455,245 1410,0 L1495,0 Q1525,135 1600,115 Z" fill="#ea580c" opacity="0.85"/>' +
            '<ellipse cx="800" cy="1185" rx="160" ry="38" fill="#ea580c" stroke="#431407" stroke-width="6"/>' +
            '<ellipse cx="800" cy="1185" rx="115" ry="22" fill="#facc15" opacity="0.82"/>' +
            '<!-- Batu Obsidian Runcing & Pohon Hangus -->' +
            edgePts.map(function(p) {
                return '<g transform="translate(' + p[0] + ',' + p[1] + ') scale(' + p[2] + ')">' +
                    '<polygon points="0,-32 -22,18 22,18" fill="#1c1917" stroke="#f97316" stroke-width="2.5"/>' +
                    '<polygon points="-16,-8 -30,18 -4,18" fill="#44403c" stroke="#0c0a09" stroke-width="2"/>' +
                    '<circle cx="4" cy="-22" r="4" fill="#fb923c" opacity="0.7"/>' +
                '</g>';
            }).join('');
    } else if (themeId === "tundra") {
        decor =
            '<!-- Danau Es Beku & Bongkahan Kristal -->' +
            '<ellipse cx="145" cy="1140" rx="140" ry="62" fill="#38bdf8" stroke="#ffffff" stroke-width="6"/>' +
            '<path d="M80,1130 L130,1150 L190,1120" fill="none" stroke="#e0f2fe" stroke-width="3.5" stroke-linecap="round"/>' +
            '<ellipse cx="800" cy="1195" rx="170" ry="34" fill="#f8fafc" stroke="#93c5fd" stroke-width="4"/>' +
            pineCluster(edgePts, "#0369a1", "#0c4a6e", true) +
            '<g fill="#7dd3fc" stroke="#ffffff" stroke-width="2">' +
                '<polygon points="1445,155 1465,110 1485,155 1465,170"/>' +
                '<polygon points="165,640 182,598 198,640 182,654"/>' +
            '</g>';
    } else if (themeId === "desert") {
        decor =
            '<!-- Gumuk Pasir, Oase, & Piramida Kecil -->' +
            '<ellipse cx="145" cy="1150" rx="135" ry="56" fill="#0ea5e9" stroke="#fef3c7" stroke-width="8"/>' +
            '<ellipse cx="145" cy="1146" rx="95" ry="34" fill="#38bdf8"/>' +
            '<polygon points="1415,150 1485,42 1555,150" fill="#d97706" stroke="#78350f" stroke-width="3.5"/>' +
            '<polygon points="1485,42 1555,150 1500,150" fill="#b45309"/>' +
            '<polygon points="720,1235 800,1135 880,1235" fill="#d97706" stroke="#78350f" stroke-width="3"/>' +
            edgePts.map(function(p, i) {
                if (i % 2 === 0) {
                    return '<g transform="translate(' + p[0] + ',' + p[1] + ') scale(' + p[2] + ')">' +
                        '<path d="M0,22 Q-6,-4 -2,-22" stroke="#92400e" stroke-width="8" fill="none" stroke-linecap="round"/>' +
                        '<path d="M-2,-20 Q-26,-26 -30,-8 M-2,-20 Q22,-26 28,-8 M-2,-20 Q-16,-38 0,-42 M-2,-20 Q16,-38 22,-28" stroke="#16a34a" stroke-width="7" fill="none" stroke-linecap="round"/>' +
                    '</g>';
                }
                return '<g transform="translate(' + p[0] + ',' + p[1] + ') scale(' + (p[2] * 0.9) + ')">' +
                    '<rect x="-7" y="-22" width="14" height="38" rx="7" fill="#15803d" stroke="#052e16" stroke-width="2"/>' +
                    '<path d="M-7,2 Q-20,2 -20,-10 M7,-2 Q20,-2 20,-14" stroke="#15803d" stroke-width="7" fill="none" stroke-linecap="round"/>' +
                '</g>';
            }).join('');
    } else if (themeId === "neon") {
        decor =
            '<!-- Sungai Neon Bioluminesensi & Kristal Bercahaya -->' +
            '<path d="M0,1080 Q150,1120 225,1280 L110,1280 Q60,1170 0,1150 Z" fill="#06b6d4" opacity="0.65"/>' +
            '<ellipse cx="800" cy="1190" rx="145" ry="30" fill="rgba(56,189,248,0.35)" stroke="#22d3ee" stroke-width="3"/>' +
            edgePts.map(function(p, i) {
                let col = i % 3 === 0 ? "#22d3ee" : (i % 3 === 1 ? "#e879f9" : "#4ade80");
                return '<g transform="translate(' + p[0] + ',' + p[1] + ') scale(' + p[2] + ')">' +
                    '<circle cx="0" cy="-6" r="26" fill="' + col + '" opacity="0.22"/>' +
                    '<rect x="-5" y="0" width="10" height="20" rx="4" fill="#cbd5e1"/>' +
                    '<path d="M-22,2 C-22,-22 22,-22 22,2 Z" fill="' + col + '" stroke="#ffffff" stroke-width="2"/>' +
                    '<circle cx="-7" cy="-8" r="3" fill="#ffffff"/><circle cx="8" cy="-5" r="3.5" fill="#ffffff"/>' +
                '</g>';
            }).join('');
    } else if (themeId === "sakura") {
        decor =
            '<!-- Kolam Koi, Gerbang Torii Selatan, & Pohon Sakura -->' +
            '<ellipse cx="145" cy="1135" rx="130" ry="55" fill="#38bdf8" stroke="#94a3b8" stroke-width="6"/>' +
            '<circle cx="115" cy="1125" r="14" fill="#22c55e"/><circle cx="185" cy="1150" r="12" fill="#22c55e"/><circle cx="185" cy="1148" r="5" fill="#f472b6"/>' +
            '<!-- Gerbang Torii -->' +
            '<g transform="translate(800,1180)">' +
                '<rect x="-46" y="-42" width="12" height="72" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/>' +
                '<rect x="34" y="-42" width="12" height="72" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/>' +
                '<path d="M-68,-44 Q0,-56 68,-44 L62,-32 Q0,-40 -62,-32 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/>' +
                '<rect x="-54" y="-22" width="108" height="9" fill="#b91c1c" stroke="#7f1d1d" stroke-width="2"/>' +
            '</g>' +
            edgePts.map(function(p) {
                return '<g transform="translate(' + p[0] + ',' + p[1] + ') scale(' + p[2] + ')">' +
                    '<ellipse cx="0" cy="24" rx="22" ry="7" fill="rgba(0,0,0,0.18)"/>' +
                    '<rect x="-6" y="4" width="12" height="20" fill="#78350f"/>' +
                    '<circle cx="-12" cy="-6" r="18" fill="#f472b6"/><circle cx="12" cy="-6" r="18" fill="#ec4899"/><circle cx="0" cy="-16" r="20" fill="#fbcfe8"/>' +
                '</g>';
            }).join('');
    } else {
        // default: Lembah Hijau (Sungai, Jembatan Batu, Hutan Cemara, & Bunga Liar)
        decor =
            '<!-- Sungai Jernih Barat Daya & Jalan Batu Masuk di Selatan -->' +
            '<path d="M0,1030 Q145,1075 215,1280 L85,1280 Q40,1140 0,1110 Z" fill="#38bdf8" stroke="#fde68a" stroke-width="10"/>' +
            '<path d="M40,1085 Q105,1125 145,1235" fill="none" stroke="#e0f2fe" stroke-width="4" stroke-linecap="round" opacity="0.8"/>' +
            '<g transform="translate(800,1180)" fill="#cbd5e1" stroke="#64748b" stroke-width="2.5">' +
                '<rect x="-42" y="-75" width="84" height="26" rx="8"/><rect x="-48" y="-42" width="96" height="28" rx="8"/><rect x="-54" y="-6" width="108" height="30" rx="8"/>' +
            '</g>' +
            pineCluster(edgePts, "#2e7d32", "#1b5e20", false) +
            '<g>' +
                '<circle cx="215" cy="240" r="6" fill="#fef08a"/><circle cx="228" cy="252" r="5" fill="#f43f5e"/>' +
                '<circle cx="1385" cy="260" r="6" fill="#f472b6"/><circle cx="1398" cy="272" r="5" fill="#ffffff"/>' +
                '<circle cx="210" cy="880" r="6" fill="#fb923c"/><circle cx="1392" cy="870" r="6" fill="#facc15"/>' +
            '</g>';
    }

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1280" width="1600" height="1280" class="mc2-scenery-svg">' + baseBg + decor + '</svg>';
};

window.pastikanModalMyCastleAda = function() {
    window.pasangCssMyCastleV5();
    let oldM = document.getElementById("modal-my-castle");
    if (oldM && oldM.getAttribute("data-v5b") !== "1") { oldM.remove(); oldM = null; }
    if (oldM) return;

    let modal = document.createElement("div");
    modal.id = "modal-my-castle";
    modal.className = "modal-overlay";
    modal.setAttribute("data-v5b", "1");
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

window.tickTimerUpgradeDesaCastle = function() {
    if (!window.isMyCastleModalOpen || window._castleBattle || document.hidden) return;
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let cd = lb.myWorldData.castleData;

    if (window.prosesSelesaiUpgradeCastle(lb)) {
        window.renderMyCastleUI(true);
        window.tampilkanToastCastle("🎉 Upgrade bangunan selesai!");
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
};

window.bukaModalMyCastle = function(initialDrawer) {
    let stat = sessionStorage.getItem("statusLogin");
    if (stat !== "siswa" && stat !== "admin") {
        alert("🔒 Silakan login menggunakan akun Siswa terlebih dahulu untuk masuk ke My Castle!");
        return;
    }
    window.pastikanModalMyCastleAda();
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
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

    clearInterval(window._castleVillageTimer);
    window._castleVillageTimer = setInterval(window.tickTimerUpgradeDesaCastle, 1000);

    let modal = document.getElementById("modal-my-castle");
    if (typeof window.bukaModal === "function") window.bukaModal("modal-my-castle");
    else if (modal) modal.style.display = "flex";
    if (modal && typeof window.angkatKeLapisanTeratas === "function") window.angkatKeLapisanTeratas(modal);

    requestAnimationFrame(function() { window.terapkanTransformKameraCastle(true); });
};

window.tutupModalMyCastle = function() {
    window.hentikanLoopBattleCastle();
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

    if (typeof window.tutupModal === "function") window.tutupModal("modal-my-castle");
    else {
        let m = document.getElementById("modal-my-castle");
        if (m) m.style.display = "none";
    }
    if (window.myWorldState && window.myWorldState.openedFromHub) {
        window.kembaliKeLahanUtamaDariZona();
    }
};

window.beliTukangTambahanCastle = function() {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let cd = lb.myWorldData.castleData;
    let cur = Number(cd.builderCount) || 2;
    let next = cur + 1;
    let costAtp = window.MY_CASTLE_EXTRA_BUILDER_COSTS[next];
    if (!costAtp) return window.tampilkanToastCastle("🔨 Jumlah Tukang sudah maksimal (5/5)!");

    let curAtp = Number(cd.atp) || 0;
    if (curAtp < costAtp) {
        if (confirm("🔨 Rekrut Tukang ke-" + next + " membutuhkan " + costAtp.toLocaleString("id-ID") + " ATP (Saldo: " + curAtp.toLocaleString("id-ID") + " ATP).\n\nBuka Top-Up ATP via GoPay?")) {
            window.bukaDrawerCastle("topup");
        }
        return;
    }

    if (!confirm("Rekrut Tukang ke-" + next + " permanen seharga " + costAtp.toLocaleString("id-ID") + " ATP?\n(Bisa meng-upgrade " + next + " bangunan sekaligus!)")) return;

    if (!window.apakahAdminCastle()) cd.atp = Math.max(0, curAtp - costAtp);
    cd.builderCount = next;
    window.simpanDataWorldKeServer(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    window.renderMyCastleUI(true);
    window.tampilkanToastCastle("🔨 Tukang ke-" + next + " bergabung!");
};

// =========================================================================
// 5. RENDER DESA 50x40 + PINCH IN/OUT + PAN + DRAG 1 BANGUNAN / 1 BARIS PAGAR
// =========================================================================
window.renderMyCastleUI = function(preserveCam) {
    let root = document.getElementById("mc2-modal-root");
    if (!root) return;

    let prevDrawerScroll = 0;
    let prevDrawerBody = document.getElementById("mc2-drawer-scroll-body");
    if (prevDrawerBody && window.castleDrawerMode) prevDrawerScroll = prevDrawerBody.scrollTop;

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

    if (window._castleBattle) {
        window.renderArenaPerangCastleV5(root);
        return;
    }

    let g = window.MY_CASTLE_GRID;
    let theme = window.ambilTemaCastleAktif(cd.activeTheme);
    let coinVal = Number(lb.coin !== undefined ? lb.coin : lb.xpTersedia) || 0;
    let maxSt = window.MY_WORLD_MAX_STAMINA || 200;
    let maxCap = window.hitungKapasitasKampCastle(cd);
    let usedCap = window.hitungSlotTerpakaiCastle(cd);
    let totalTroops = Object.values(cd.army || {}).reduce(function(a, b) { return a + (Number(b) || 0); }, 0);
    let maxBuilders = Number(cd.builderCount) || 2;
    let busyBuilders = cd.buildings.filter(function(b) { return Boolean(b && b.upgrading); }).length;
    let isAdmin = window.apakahAdminCastle();
    let now = Date.now();

    let wallMap = {};
    cd.buildings.forEach(function(b) { if (b.type === "cell_wall") wallMap[b.gx + "," + b.gy] = true; });

    let campsList = cd.buildings.filter(function(b) { return b.type === "army_camp"; });
    let troopIconsPool = [];
    window.MY_CASTLE_ARMY.forEach(function(u) {
        let q = Math.min(4, Number((cd.army || {})[u.id]) || 0);
        for (let k = 0; k < q; k++) troopIconsPool.push(u.id);
    });

    let rowSet = new Set(window.selectedCastleWallRowUids || []);
    let sortedBldgs = cd.buildings.slice().sort(function(a, b) { return (a.gy - b.gy) || (a.gx - b.gx); });
    let bldgsHtml = "";

    sortedBldgs.forEach(function(b) {
        let cfg = window.MY_CASTLE_BUILDINGS[b.type];
        if (!cfg) return;
        let sz = window.ambilUkuranBangunanCastle(b.type);
        let leftPct = (b.gx / g.cols) * 100;
        let topPct = (b.gy / g.rows) * 100;
        let wPct = (sz.w / g.cols) * 100;
        let hPct = (sz.h / g.rows) * 100;
        let isSel = (window.selectedCastleBldgUid === b.uid);
        let isRowSel = rowSet.has(b.uid);
        let isWall = (b.type === "cell_wall");

        let conn = isWall
            ? { n: wallMap[b.gx + "," + (b.gy - 1)], s: wallMap[b.gx + "," + (b.gy + 1)], w: wallMap[(b.gx - 1) + "," + b.gy], e: wallMap[(b.gx + 1) + "," + b.gy] }
            : null;

        let rangeHtml = "";
        if (isSel && cfg.range > 0) {
            let rwPct = ((cfg.range * 2) / sz.w) * 100;
            let rhPct = ((cfg.range * 2) / sz.h) * 100;
            let airCls = cfg.targetMode === "air" ? " is-air" : "";
            rangeHtml = '<div class="mc2-range-ring' + airCls + '" style="width:' + rwPct.toFixed(1) + '%; height:' + rhPct.toFixed(1) + '%;"></div>';
        }

        let upgOverlay = "";
        if (b.upgrading) {
            let remMs = Math.max(0, Number(b.upgrading.endAt) - now);
            upgOverlay =
                '<div class="mc2-upg-scaffold"></div>' +
                '<div class="mc2-upg-hammer">🔨</div>' +
                '<div class="mc2-upg-timer-pill" data-mc2-timer="' + b.uid + '">⏳ ' + window.formatTimerCastle(remMs) + '</div>';
        }

        let campTroopsHtml = "";
        if (b.type === "army_camp" && troopIconsPool.length > 0) {
            let campIdx = campsList.findIndex(function(c) { return c.uid === b.uid; });
            let myIcons = troopIconsPool.filter(function(_, idx) { return (idx % Math.max(1, campsList.length)) === campIdx; }).slice(0, 6);
            if (myIcons.length > 0) {
                campTroopsHtml = '<div class="mc2-camp-troops">' + myIcons.map(function(uId) {
                    return window.bangunSVGPasukanCastle(uId, 22);
                }).join('') + '</div>';
            }
        }

        let safeUid = String(b.uid).replace(/'/g, "\\'");
        let svgSize = sz.w >= 4 ? 90 : (sz.w >= 3 ? 70 : (sz.w >= 2 ? 48 : 26));

        bldgsHtml +=
            '<div id="mc2-bldg-' + b.uid + '" class="mc2-bldg-node' + (isSel ? ' is-selected' : '') + (isRowSel ? ' is-row-selected' : '') + (isWall ? ' is-wall' : '') + '" ' +
                'style="left:' + leftPct.toFixed(3) + '%; top:' + topPct.toFixed(3) + '%; width:' + wPct.toFixed(3) + '%; height:' + hPct.toFixed(3) + '%; z-index:' + (20 + b.gy * 3) + ';" ' +
                'onpointerdown="window.mulaiHoldDragBangunanCastle(event, \'' + safeUid + '\')" ' +
                'title="' + cfg.nama + ' Lv.' + b.level + ' (' + sz.w + '×' + sz.h + ')">' +
                rangeHtml +
                '<div class="mc2-bldg-svg-box">' + window.bangunSVGBangunanCastle(b.type, b.level, svgSize, conn) + '</div>' +
                campTroopsHtml +
                upgOverlay +
                '<span class="mc2-bldg-lv">' + b.level + '</span>' +
            '</div>';
    });

    // Context Action Bar (Mode 1 Baris Pagar vs Mode 1 Bangunan)
    let actionBarHtml = "";
    if (window.selectedCastleWallRowUids && window.selectedCastleWallRowUids.length > 1) {
        let wallCfg = window.MY_CASTLE_BUILDINGS.cell_wall;
        let maxW = Math.min(wallCfg.maxLv, cd.thLevel);
        let rowBldgs = cd.buildings.filter(function(b) { return rowSet.has(b.uid); });
        let upgradable = rowBldgs.filter(function(b) { return b.level < maxW; });
        let totalCost = upgradable.reduce(function(sum, b) {
            return sum + ((wallCfg.upCoins && wallCfg.upCoins[b.level]) ? wallCfg.upCoins[b.level] : 1000);
        }, 0);

        actionBarHtml =
            '<div class="mc2-action-bar" onpointerdown="event.stopPropagation();" onclick="event.stopPropagation();">' +
                '<div style="text-align:left;">' +
                    '<div class="mc2-act-title">🧱 1 Baris Pagar (' + rowBldgs.length + ' Pagar)</div>' +
                    '<div class="mc2-act-sub">Tahan 0,3d pada baris untuk geser semua sekaligus</div>' +
                '</div>' +
                (upgradable.length > 0
                    ? '<button type="button" class="mc2-act-btn is-up" onclick="window.upgradeBarisPagarCastle()">⬆️ Upgrade Semua (' + upgradable.length + ' • 🪙' + totalCost.toLocaleString("id-ID") + ')</button>'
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
            let tierNum = Math.ceil(selB.level / 2);
            let tgtLbl = cfg.targetMode === "air" ? " • 🦅 Udara" : (cfg.targetMode === "ground" ? " • 🦶 Darat" : (cfg.targetMode === "both" ? " • ⚔️ Darat+Udara" : ""));

            if (selB.upgrading) {
                let remMs = Math.max(0, Number(selB.upgrading.endAt) - now);
                let atpCost = window.hitungBiayaATPBypassBangunan(selB);
                actionBarHtml =
                    '<div class="mc2-action-bar" onpointerdown="event.stopPropagation();" onclick="event.stopPropagation();">' +
                        '<div style="text-align:left;">' +
                            '<div class="mc2-act-title">🔨 ' + cfg.nama + ' (' + sz.w + '×' + sz.h + ')</div>' +
                            '<div id="mc2-act-upg-rem" class="mc2-act-sub">Upgrade ke Lv.' + selB.upgrading.targetLv + ' • Sisa ' + window.formatTimerCastle(remMs) + '</div>' +
                        '</div>' +
                        '<button type="button" class="mc2-act-btn is-atp" onclick="window.percepatUpgradeDenganATP(\'' + selB.uid + '\')">🧬 Selesai Instan (<span id="mc2-act-atp-cost">' + atpCost.toLocaleString("id-ID") + '</span> ATP)</button>' +
                    '</div>';
            } else {
                let canUp = selB.level < maxAllowed;
                let upCoin = (cfg.upCoins && cfg.upCoins[selB.level]) ? cfg.upCoins[selB.level] : 2000;
                let upSec = (cfg.upSecs && cfg.upSecs[selB.level]) ? cfg.upSecs[selB.level] : 0;
                let extraStat = selB.type === "army_camp"
                    ? (' • ⛺ +' + (cfg.campCapBase + (selB.level - 1) * cfg.campCapStep) + ' Slot')
                    : (dmgNow ? (' • 💥' + dmgNow) : (cfg.healAmt ? (' • 💚+' + (cfg.healAmt + (selB.level - 1) * (cfg.healStep || 0))) : ''));

                let rowBtnHtml = "";
                if (selB.type === "cell_wall") {
                    let rowUids = window.cariBarisPagarTerhubung(cd.buildings, selB.uid);
                    if (rowUids.length > 1) {
                        rowBtnHtml = '<button type="button" class="mc2-act-btn is-row" onclick="window.pilihSatuBarisPagarCastle(\'' + selB.uid + '\')">🧱 Pilih 1 Baris (' + rowUids.length + ')</button>';
                    }
                }

                actionBarHtml =
                    '<div class="mc2-action-bar" onpointerdown="event.stopPropagation();" onclick="event.stopPropagation();">' +
                        '<div style="text-align:left;">' +
                            '<div class="mc2-act-title">' + cfg.nama + ' Lv.' + selB.level + ' <small style="color:#7dd3fc;">(Tier ' + tierNum + '/5 • ' + sz.w + '×' + sz.h + ')</small></div>' +
                            '<div class="mc2-act-sub">❤️' + hpNow + extraStat + tgtLbl + '</div>' +
                        '</div>' +
                        (canUp
                            ? '<button type="button" class="mc2-act-btn is-up" onclick="window.upgradeBangunanCastle(\'' + selB.uid + '\')">⬆️ Lv.' + (selB.level + 1) + ' (🪙' + upCoin.toLocaleString("id-ID") + (upSec > 0 ? (' • ⏱️' + window.formatTimerCastle(upSec * 1000)) : ' • Instan') + ')</button>'
                            : '<button type="button" class="mc2-act-btn is-disabled" disabled>' + (selB.level >= cfg.maxLv ? '★ MAX Lv.10' : '🔒 TH Lv.' + (selB.level + 1)) + '</button>') +
                        rowBtnHtml +
                        (selB.type === "barracks" ? '<button type="button" class="mc2-act-btn is-row" onclick="window.bukaDrawerCastle(\'army\')">⚔️ Latih</button>' : '') +
                    '</div>';
            }
        }
    }

    let drawerHtml = window.castleDrawerMode ? window.bangunDrawerOverlayCastle(lb, wd, cd) : "";

    root.innerHTML =
        '<div id="mc2-village-viewport" class="mc2-village-viewport" style="background:' + theme.bg3 + ';" onpointerdown="window.mulaiPointerViewportCastle(event)">' +
            '<div id="mc2-toast-box" class="mc2-toast"></div>' +

            '<div id="mc2-camera-stage" class="mc2-camera-stage">' +
                window.bangunSVGSceneryTemaCastle(theme.id) +
                '<div id="mc2-board-50x40" class="mc2-board-50x40" style="--mc-bdr:' + theme.border + '; --mc-grid:' + theme.gridLine + ';">' +
                    bldgsHtml +
                '</div>' +
            '</div>' +

            '<div class="mc2-hud-top-left" onpointerdown="event.stopPropagation();" onclick="event.stopPropagation();">' +
                '<div class="mc2-pill is-th">🏰 TH Lv.' + cd.thLevel + '/10 <span style="color:#fde047;">• 🏆 ' + cd.trophies + '</span></div>' +
                '<div style="display:flex; gap:5px; flex-wrap:wrap;">' +
                    '<button type="button" class="mc2-pill is-builder" onclick="window.beliTukangTambahanCastle()" title="Klik untuk rekrut Tukang tambahan (ATP)">🔨 <b>' + (maxBuilders - busyBuilders) + '/' + maxBuilders + '</b>' + (maxBuilders < 5 ? ' <span style="color:#4ade80;">+</span>' : '') + '</button>' +
                    '<div class="mc2-pill">⛺ <b>' + usedCap + '/' + maxCap + '</b></div>' +
                    '<div class="mc2-pill">⚡ <b>' + Math.round(wd.stamina) + '/' + maxSt + '</b></div>' +
                '</div>' +
            '</div>' +

            '<div class="mc2-hud-top-right" onpointerdown="event.stopPropagation();" onclick="event.stopPropagation();">' +
                '<div class="mc2-pill">🪙 <b>' + coinVal.toLocaleString("id-ID") + '</b></div>' +
                '<button type="button" class="mc2-pill is-atp" onclick="window.bukaDrawerCastle(\'topup\')" title="Top-Up ATP via GoPay">' +
                    '<span>🧬 <b>' + (Number(cd.atp) || 0).toLocaleString("id-ID") + ' ATP</b></span>' +
                    '<span class="mc2-atp-plus">+</span>' +
                '</button>' +
                (isAdmin ? '<button type="button" class="mc2-admin-btn" onclick="window.bukaPanelAdminTopupATP()">💳 Kelola &amp; Tambah ATP</button>' : '') +
                '<button type="button" class="mc2-close-btn" onclick="window.tutupModalMyCastle()" title="Kembali ke My World">✕</button>' +
            '</div>' +

            actionBarHtml +

            '<div class="mc2-hud-bot-left" onpointerdown="event.stopPropagation();" onclick="event.stopPropagation();">' +
                '<button type="button" class="mc2-attack-fab" onclick="window.bukaDrawerCastle(\'attack\')">' +
                    '<span style="font-size:28px; line-height:1;">⚔️</span><span>SERANG!</span>' +
                '</button>' +
            '</div>' +

            '<div class="mc2-hud-bot-right" onpointerdown="event.stopPropagation();" onclick="event.stopPropagation();">' +
                '<button type="button" class="mc2-tool-fab" onclick="window.bukaDrawerCastle(\'army\')">' +
                    '<span class="mc2-fab-badge">' + totalTroops + '</span>' +
                    '<span style="font-size:24px; line-height:1;">⛺</span><span>Barak</span>' +
                '</button>' +
                '<button type="button" class="mc2-tool-fab is-build" onclick="window.bukaDrawerCastle(\'build\')">' +
                    '<span style="font-size:24px; line-height:1;">🔨</span><span>Bangun</span>' +
                '</button>' +
            '</div>' +

            drawerHtml +
        '</div>';

    window.terapkanTransformKameraCastle(!preserveCam);
    window.ikatWheelPinchCastleViewport();

    if (window.castleDrawerMode && prevDrawerScroll > 0) {
        let curBody = document.getElementById("mc2-drawer-scroll-body");
        if (curBody) curBody.scrollTop = prevDrawerScroll;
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
        let wx = (pt.lx - cam.x) / cam.scale;
        let wy = (pt.ly - cam.y) / cam.scale;
        let factor = Math.max(0.82, Math.min(1.22, Math.exp(-e.deltaY * 0.0024)));
        cam.scale = cam.scale * factor;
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
    let uids = window.cariBarisPagarTerhubung(lb.myWorldData.castleData.buildings, wallUid);
    window.selectedCastleWallRowUids = uids;
    window.selectedCastleBldgUid = "";
    window.renderMyCastleUI(true);
};

window.upgradeBarisPagarCastle = function() {
    let uName = sessionStorage.getItem("username");
    let lb = window.pastikanDataV9Expansion(uName);
    if (!lb) return;
    let cd = lb.myWorldData.castleData;
    let wallCfg = window.MY_CASTLE_BUILDINGS.cell_wall;
    let maxW = Math.min(wallCfg.maxLv, cd.thLevel);
    let rowSet = new Set(window.selectedCastleWallRowUids || []);

    let targets = cd.buildings.filter(function(b) { return rowSet.has(b.uid) && b.type === "cell_wall" && b.level < maxW; });
    if (targets.length === 0) return;

    let totalCoin = targets.reduce(function(sum, b) {
        return sum + ((wallCfg.upCoins && wallCfg.upCoins[b.level]) ? wallCfg.upCoins[b.level] : 1000);
    }, 0);
    let saldo = (typeof window.ambilCoinSiswa === "function") ? window.ambilCoinSiswa(uName) : 0;
    if (saldo < totalCoin) return alert("⚠️ Coin belum cukup untuk upgrade seluruh baris (" + targets.length + " pagar)!\nButuh 🪙 " + totalCoin.toLocaleString("id-ID") + " Coin.");

    if (typeof window.gunakanCoinSiswa === "function" && window.gunakanCoinSiswa(totalCoin, "castle_up_wall_row", true)) {
        targets.forEach(function(b) { b.level++; });
        window.simpanDataWorldKeServer(lb);
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
        window.perbaruiBadgeMyWorld();
        window.renderMyCastleUI(true);
        window.tampilkanToastCastle("🧱 " + targets.length + " Tembok Selulosa dalam 1 baris berhasil di-upgrade!");
    }
};

// --- MESIN PINCH-TO-ZOOM + PAN + DRAG 1 BANGUNAN ATAU 1 BARIS PAGAR (HOLD 0,3d) ---
window.batalkanDragBangunanCastle = function() {
    let ds = window._castleDragState;
    if (!ds) return;
    clearTimeout(ds.holdTimer);
    if (ds.ringEl && ds.ringEl.parentNode) ds.ringEl.remove();
    (ds.items || []).forEach(function(it) {
        if (it.el) it.el.classList.remove("is-dragging", "is-drag-valid", "is-drag-invalid");
    });
    window._castleDragState = null;
};

window.mulaiPointerViewportCastle = function(e) {
    if (!window.isMyCastleModalOpen || window.castleDrawerMode || window._castleBattle) return;
    if (e.target && e.target.closest && e.target.closest(".mc2-hud-top-left, .mc2-hud-top-right, .mc2-hud-bot-left, .mc2-hud-bot-right, .mc2-action-bar, .mc2-drawer-backdrop")) return;

    let pt = window.ambilTitikLokalViewportCastle(e.clientX, e.clientY);
    window._mc2Pointers.set(e.pointerId, { lx: pt.lx, ly: pt.ly, clientX: e.clientX, clientY: e.clientY });

    // 2 Jari -> Masuk Mode Pinch-to-Zoom ala CoC!
    if (window._mc2Pointers.size === 2) {
        window.batalkanDragBangunanCastle();
        window._mc2Pan.active = false;
        let arr = Array.from(window._mc2Pointers.values());
        let dist = Math.max(10, Math.hypot(arr[1].lx - arr[0].lx, arr[1].ly - arr[0].ly));
        let midX = (arr[0].lx + arr[1].lx) / 2;
        let midY = (arr[0].ly + arr[1].ly) / 2;
        let cam = window._castleCam;
        window._mc2Pinch = {
            active: true,
            startDist: dist,
            startScale: cam.scale,
            worldX: (midX - cam.x) / cam.scale,
            worldY: (midY - cam.y) / cam.scale
        };
        return;
    }

    // 1 Jari di area tanah kosong -> mulai pan peta
    if (window._mc2Pointers.size === 1 && !window._castleDragState) {
        let cam = window._castleCam;
        window._mc2Pan = {
            active: true,
            pointerId: e.pointerId,
            startLx: pt.lx, startLy: pt.ly,
            startCamX: cam.x, startCamY: cam.y,
            moved: false
        };
    }
};

window.mulaiHoldDragBangunanCastle = function(e, uid) {
    if (e.button !== undefined && e.button !== 0) return;
    if (!window.isMyCastleModalOpen || window.castleDrawerMode || window._castleBattle) return;

    let pt = window.ambilTitikLokalViewportCastle(e.clientX, e.clientY);
    window._mc2Pointers.set(e.pointerId, { lx: pt.lx, ly: pt.ly, clientX: e.clientX, clientY: e.clientY });

    // Jika ini jari ke-2 -> langsung pinch zoom, jangan drag bangunan
    if (window._mc2Pointers.size >= 2) {
        window.batalkanDragBangunanCastle();
        window.mulaiPointerViewportCastle(e);
        return;
    }

    e.stopPropagation();
    window.batalkanDragBangunanCastle();

    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let cd = lb.myWorldData.castleData;
    let anchorB = cd.buildings.find(function(x) { return x.uid === uid; });
    let anchorEl = document.getElementById("mc2-bldg-" + uid);
    if (!anchorB || !anchorEl) return;

    // Cek apakah bangunan yang ditahan adalah bagian dari 1 BARIS PAGAR yang sedang terpilih
    let isRowDrag = Boolean(
        anchorB.type === "cell_wall" &&
        Array.isArray(window.selectedCastleWallRowUids) &&
        window.selectedCastleWallRowUids.length > 1 &&
        window.selectedCastleWallRowUids.indexOf(uid) !== -1
    );

    let targetUids = isRowDrag ? window.selectedCastleWallRowUids.slice() : [uid];
    let items = [];
    let minGx = 999, maxGx = -1, minGy = 999, maxGy = -1;

    targetUids.forEach(function(id) {
        let bObj = cd.buildings.find(function(x) { return x.uid === id; });
        let elObj = document.getElementById("mc2-bldg-" + id);
        if (!bObj || !elObj) return;
        let sz = window.ambilUkuranBangunanCastle(bObj.type);
        items.push({ uid: id, bldg: bObj, el: elObj, w: sz.w, h: sz.h, origGx: bObj.gx, origGy: bObj.gy, curGx: bObj.gx, curGy: bObj.gy });
        if (bObj.gx < minGx) minGx = bObj.gx;
        if (bObj.gy < minGy) minGy = bObj.gy;
        if (bObj.gx + sz.w > maxGx) maxGx = bObj.gx + sz.w;
        if (bObj.gy + sz.h > maxGy) maxGy = bObj.gy + sz.h;
    });
    if (items.length === 0) return;

    let ring = document.createElement("div");
    ring.className = "mc2-hold-ring";
    anchorEl.appendChild(ring);

    let cam = window._castleCam;
    let ds = {
        uid: uid, isRowDrag: isRowDrag, items: items,
        ignoreSet: new Set(targetUids),
        anchorOrigGx: anchorB.gx, anchorOrigGy: anchorB.gy,
        anchorW: window.ambilUkuranBangunanCastle(anchorB.type).w,
        anchorH: window.ambilUkuranBangunanCastle(anchorB.type).h,
        minDx: -minGx, maxDx: window.MY_CASTLE_GRID.cols - maxGx,
        minDy: -minGy, maxDy: window.MY_CASTLE_GRID.rows - maxGy,
        ringEl: ring, startX: e.clientX, startY: e.clientY,
        startLx: pt.lx, startLy: pt.ly, startCamX: cam.x, startCamY: cam.y,
        pointerId: e.pointerId, isDragging: false, isValid: true, holdTimer: null
    };
    window._castleDragState = ds;

    ds.holdTimer = setTimeout(function() {
        if (!window._castleDragState || window._castleDragState !== ds || window._mc2Pointers.size > 1) return;
        if (ds.ringEl && ds.ringEl.parentNode) ds.ringEl.remove();
        ds.ringEl = null;
        ds.isDragging = true;
        ds.items.forEach(function(it) { it.el.classList.add("is-dragging", "is-drag-valid"); });
        if (!ds.isRowDrag) {
            window.selectedCastleBldgUid = uid;
            window.selectedCastleWallRowUids = [];
        }
        if (navigator.vibrate) try { navigator.vibrate(20); } catch (err) {}
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("click");
        if (ds.isRowDrag) window.tampilkanToastCastle("🧱 Menggeser 1 baris pagar (" + ds.items.length + " pagar) sekaligus!");
    }, 300);
};

if (!window._mc2CoCInputBound) {
    window._mc2CoCInputBound = true;

    document.addEventListener("pointermove", function(e) {
        if (!window.isMyCastleModalOpen || window._castleBattle) return;

        if (window._mc2Pointers.has(e.pointerId)) {
            let ptU = window.ambilTitikLokalViewportCastle(e.clientX, e.clientY);
            window._mc2Pointers.set(e.pointerId, { lx: ptU.lx, ly: ptU.ly, clientX: e.clientX, clientY: e.clientY });
        }

        // 1. Pinch-to-Zoom 2 Jari
        if (window._mc2Pinch.active && window._mc2Pointers.size >= 2) {
            e.preventDefault();
            let arr = Array.from(window._mc2Pointers.values());
            let dist = Math.max(10, Math.hypot(arr[1].lx - arr[0].lx, arr[1].ly - arr[0].ly));
            let midX = (arr[0].lx + arr[1].lx) / 2;
            let midY = (arr[0].ly + arr[1].ly) / 2;
            let cam = window._castleCam;
            cam.scale = window._mc2Pinch.startScale * (dist / window._mc2Pinch.startDist);
            cam.x = midX - window._mc2Pinch.worldX * cam.scale;
            cam.y = midY - window._mc2Pinch.worldY * cam.scale;
            window.terapkanTransformKameraCastle(false);
            return;
        }

        // 2. Drag Bangunan (1 Bangunan atau 1 Baris Pagar Sekaligus)
        let ds = window._castleDragState;
        if (ds && e.pointerId === ds.pointerId) {
            if (!ds.isDragging) {
                // Jika geser sebelum 0,3 detik -> batalkan hold bangunan & ubah mulus jadi pan peta!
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
            let rawGx = Math.round(nxPct * g.cols - ds.anchorW / 2);
            let rawGy = Math.round(nyPct * g.rows - ds.anchorH / 2);
            let dGx = Math.max(ds.minDx, Math.min(ds.maxDx, rawGx - ds.anchorOrigGx));
            let dGy = Math.max(ds.minDy, Math.min(ds.maxDy, rawGy - ds.anchorOrigGy));

            let allBldgs = lb.myWorldData.castleData.buildings;
            let allValid = true;
            for (let i = 0; i < ds.items.length; i++) {
                let it = ds.items[i];
                let ngx = it.origGx + dGx;
                let ngy = it.origGy + dGy;
                it.curGx = ngx;
                it.curGy = ngy;
                // Cek tabrakan terhadap bangunan lain (abaikan semua UID di baris yang sedang digeser)
                for (let j = 0; j < allBldgs.length; j++) {
                    let ob = allBldgs[j];
                    if (!ob || ds.ignoreSet.has(ob.uid)) continue;
                    let osz = window.ambilUkuranBangunanCastle(ob.type);
                    if (ngx < (ob.gx + osz.w) && (ngx + it.w) > ob.gx && ngy < (ob.gy + osz.h) && (ngy + it.h) > ob.gy) {
                        allValid = false;
                        break;
                    }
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

        // 3. Pan Peta 1 Jari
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

    function akhiriPointerCastleV5(e) {
        if (e && window._mc2Pointers.has(e.pointerId)) window._mc2Pointers.delete(e.pointerId);
        if (window._mc2Pointers.size < 2) window._mc2Pinch.active = false;

        let vp = document.getElementById("mc2-village-viewport");
        if (vp) vp.classList.remove("is-panning");

        // Selesai Pan Peta
        let pan = window._mc2Pan;
        if (pan.active && (!e || e.pointerId === pan.pointerId)) {
            let wasMoved = pan.moved;
            pan.active = false;
            pan.pointerId = null;
            pan.moved = false;
            if (!wasMoved && window.isMyCastleModalOpen && !window.castleDrawerMode && !window._castleBattle) {
                window.deselectCastleVillage();
            }
        }

        // Selesai Hold / Drag Bangunan atau 1 Baris Pagar
        let ds = window._castleDragState;
        if (!ds || (e && e.pointerId !== undefined && e.pointerId !== ds.pointerId)) return;

        clearTimeout(ds.holdTimer);
        if (ds.ringEl && ds.ringEl.parentNode) ds.ringEl.remove();

        let wasDragging = ds.isDragging;
        let uid = ds.uid, valid = ds.isValid, items = ds.items, isRowDrag = ds.isRowDrag;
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
                items.forEach(function(it) {
                    it.bldg.gx = it.curGx;
                    it.bldg.gy = it.curGy;
                });
                window.simpanDataWorldKeServer(lb);
                if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("click");
                if (isRowDrag) window.tampilkanToastCastle("✅ 1 baris pagar (" + items.length + ") berhasil dipindahkan!");
            } else if (!valid) {
                window.tampilkanToastCastle("⚠️ Posisi menabrak bangunan lain!");
            }
        }
        window.renderMyCastleUI(true);
    }

    document.addEventListener("pointerup", akhiriPointerCastleV5);
    document.addEventListener("pointercancel", akhiriPointerCastleV5);
}

// =========================================================================
// 6. DRAWER BANGUN & 5 TEMA, BARAK 14 PASUKAN, SERANG (LOCK 100%), GOPAY, ADMIN
// =========================================================================
window.beliAtauPakaiTemaCastle = function(themeId, bayarPakai) {
    let t = window.ambilTemaCastleAktif(themeId);
    let uName = sessionStorage.getItem("username");
    let lb = window.pastikanDataV9Expansion(uName);
    if (!t || !lb) return;
    let cd = lb.myWorldData.castleData;
    if (!Array.isArray(cd.ownedThemes)) cd.ownedThemes = ["default"];

    if (cd.ownedThemes.indexOf(themeId) !== -1) {
        cd.activeTheme = themeId;
        window.simpanDataWorldKeServer(lb);
        window.renderMyCastleUI(true);
        window.tampilkanToastCastle("🎨 Tema " + t.nama + " dipasang!");
        return;
    }

    if (bayarPakai === "atp") {
        let curAtp = Number(cd.atp) || 0;
        if (curAtp < t.atp) {
            if (confirm("🧬 Saldo ATP belum cukup untuk membeli tema " + t.nama + " (Butuh " + t.atp.toLocaleString("id-ID") + " ATP).\nBuka Top-Up ATP via GoPay?")) {
                window.bukaDrawerCastle("topup");
            }
            return;
        }
        if (!confirm("Beli Tema \"" + t.nama + "\" seharga " + t.atp.toLocaleString("id-ID") + " ATP?")) return;
        if (!window.apakahAdminCastle()) cd.atp = Math.max(0, curAtp - t.atp);
    } else {
        let saldo = (typeof window.ambilCoinSiswa === "function") ? window.ambilCoinSiswa(uName) : 0;
        if (saldo < t.coin) return alert("⚠️ Saldo Coin belum cukup! Harga tema: 🪙 " + t.coin.toLocaleString("id-ID") + " Coin.");
        if (!confirm("Beli Tema \"" + t.nama + "\" seharga 🪙 " + t.coin.toLocaleString("id-ID") + " Coin?")) return;
        if (!(typeof window.gunakanCoinSiswa === "function" && window.gunakanCoinSiswa(t.coin, "castle_theme_" + themeId, true))) return;
    }

    cd.ownedThemes.push(themeId);
    cd.activeTheme = themeId;
    window.simpanDataWorldKeServer(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    window.perbaruiBadgeMyWorld();
    window.renderMyCastleUI(true);
    window.tampilkanToastCastle("🎨 Tema \"" + t.nama + "\" berhasil dibeli & dipasang!");
};

window.bangunDrawerOverlayCastle = function(lb, wd, cd) {
    let mode = window.castleDrawerMode;
    let title = "", sub = "", innerHtml = "", subTabsHtml = "", headExtraCls = "";

    if (mode === "build") {
        title = "🔨 Bangun Pertahanan & Tema Kastil";
        sub = "Town Hall Lv." + cd.thLevel + "/10 • Semua bangunan pakai Coin, Tema bisa Coin / ATP!";
        let subT = window.castleBuildSubTab || "buildings";
        subTabsHtml =
            '<div class="mc2-subtabs">' +
                '<button type="button" class="mc2-subtab-btn' + (subT === "buildings" ? ' active' : '') + '" onclick="window.bukaDrawerCastle(\'build\', \'buildings\')">🏗️ Bangunan &amp; Pertahanan</button>' +
                '<button type="button" class="mc2-subtab-btn' + (subT === "themes" ? ' active' : '') + '" onclick="window.bukaDrawerCastle(\'build\', \'themes\')">🎨 Tema Kastil (5)</button>' +
            '</div>';

        if (subT === "themes") {
            let cards = window.MY_CASTLE_THEMES.map(function(t) {
                let owned = (cd.ownedThemes || []).indexOf(t.id) !== -1;
                let active = (cd.activeTheme === t.id);
                let btns = active
                    ? '<button type="button" class="mypet-gray-cta sm" disabled>✓ Sedang Dipakai</button>'
                    : (owned
                        ? '<button type="button" class="mypet-green-cta sm" onclick="window.beliAtauPakaiTemaCastle(\'' + t.id + '\', \'equip\')">🎨 Pakai Tema</button>'
                        : '<div style="display:flex; flex-direction:column; gap:4px; width:100%;">' +
                              '<button type="button" class="mypet-amber-cta sm" onclick="window.beliAtauPakaiTemaCastle(\'' + t.id + '\', \'coin\')">🪙 5.000.000 Coin</button>' +
                              '<button type="button" class="mypet-green-cta sm" onclick="window.beliAtauPakaiTemaCastle(\'' + t.id + '\', \'atp\')">🧬 1.000 ATP</button>' +
                          '</div>');
                return '<div class="mc2-item-card" style="border-color:' + (active ? '#16a34a' : '#e2c799') + ';">' +
                    '<div style="width:100%; height:58px; border-radius:10px; background:radial-gradient(circle, ' + t.bg1 + ', ' + t.bg2 + ', ' + t.bg3 + '); display:flex; align-items:center; justify-content:center; font-size:28px; border:2px solid ' + t.border + ';">' + t.ikon + '</div>' +
                    '<div style="font-size:12.5px; font-weight:900; color:#451a03; margin-top:2px;">' + t.nama + '</div>' +
                    '<div style="font-size:9.8px; color:#64748b; flex:1;">' + t.desc + '</div>' +
                    btns +
                '</div>';
            }).join('');
            innerHtml = '<div class="mc2-cards-grid">' + cards + '</div>';
        } else {
            let orderTypes = ["army_camp", "cell_wall", "root_cannon", "cactus_tower", "spore_mortar", "spore_aa", "venus_trap", "eel_tesla", "pollen_air", "healing_spring", "sun_beam", "bio_xbow"];
            let curBuilders = Number(cd.builderCount) || 2;
            let nextBuilderCost = window.MY_CASTLE_EXTRA_BUILDER_COSTS[curBuilders + 1];
            let builderBanner = nextBuilderCost
                ? '<div class="mc2-target-row" style="background:#ecfdf5; border-color:#34d399;">' +
                      '<div><strong style="color:#065f46; font-size:12.5px;">🔨 Tukang Tambahan (Ke-' + (curBuilders + 1) + ')</strong><div style="font-size:10.5px; color:#047857;">Bisa meng-upgrade ' + (curBuilders + 1) + ' bangunan sekaligus!</div></div>' +
                      '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:6px 14px;" onclick="window.beliTukangTambahanCastle()">🧬 Rekrut (' + nextBuilderCost.toLocaleString("id-ID") + ' ATP)</button>' +
                  '</div>'
                : "";

            let cards = orderTypes.map(function(type) {
                let cfg = window.MY_CASTLE_BUILDINGS[type];
                let sz = window.ambilUkuranBangunanCastle(type);
                let count = cd.buildings.filter(function(b) { return b.type === type; }).length;
                let maxC = window.hitungMaxBangunanCastle(type, cd.thLevel);
                let locked = cd.thLevel < (cfg.minTh || 1);
                let full = !locked && count >= maxC;
                let sisa = Math.max(0, maxC - count);

                let tgtBadge = cfg.targetMode === "ground"
                    ? '<span class="mc2-tgt-pill mc2-tgt-ground">🦶 Darat</span>'
                    : (cfg.targetMode === "air"
                        ? '<span class="mc2-tgt-pill mc2-tgt-air">🦅 Udara</span>'
                        : (cfg.targetMode === "both" ? '<span class="mc2-tgt-pill mc2-tgt-both">⚔️ Darat+Udara</span>' : '<span class="cozy-tag neutral">' + sz.w + '×' + sz.h + '</span>'));

                let btnHtml = "";
                if (locked) btnHtml = '<button type="button" class="mypet-gray-cta sm" disabled>🔒 TH Lv.' + cfg.minTh + '</button>';
                else if (full) btnHtml = '<button type="button" class="mypet-gray-cta sm" disabled>✓ Penuh</button>';
                else if (type === "cell_wall" && sisa >= 5) {
                    btnHtml =
                        '<div style="display:flex; gap:4px; width:100%;">' +
                            '<button type="button" class="mypet-green-cta sm" style="flex:1; padding:5px 4px;" onclick="window.bangunPertahananCastle(\'cell_wall\', 1)">+1</button>' +
                            '<button type="button" class="mypet-amber-cta sm" style="flex:1; padding:5px 4px;" onclick="window.bangunPertahananCastle(\'cell_wall\', 5)">+5</button>' +
                            (sisa >= 10 ? '<button type="button" class="mypet-amber-cta sm" style="flex:1; padding:5px 4px;" onclick="window.bangunPertahananCastle(\'cell_wall\', 10)">+10</button>' : '') +
                        '</div>';
                } else {
                    btnHtml = '<button type="button" class="mypet-green-cta sm" onclick="window.bangunPertahananCastle(\'' + type + '\', 1)">🪙 ' + cfg.buildCoin.toLocaleString("id-ID") + '</button>';
                }

                return '<div class="mc2-item-card' + (locked ? ' is-locked' : '') + '">' +
                    '<div style="display:flex; justify-content:space-between; width:100%; font-size:9.5px; font-weight:800;">' +
                        '<span class="cozy-tag amber">' + count + '/' + maxC + '</span>' + tgtBadge +
                    '</div>' +
                    '<div style="margin:3px 0;">' + window.bangunSVGBangunanCastle(type, 1, 58) + '</div>' +
                    '<div style="font-size:12px; font-weight:900; color:#451a03;">' + cfg.nama + '</div>' +
                    '<div style="font-size:9.5px; font-weight:800; color:#475569;">' + sz.w + '×' + sz.h + ' • ❤️' + cfg.baseHp + (cfg.dmg ? (' 💥' + cfg.dmg) : (cfg.campCapBase ? (' ⛺+' + cfg.campCapBase) : '')) + '</div>' +
                    '<div style="font-size:9.2px; color:#64748b; flex:1;">' + cfg.ket + '</div>' +
                    btnHtml +
                '</div>';
            }).join('');
            innerHtml = builderBanner + '<div class="mc2-cards-grid">' + cards + '</div>';
        }
    } else if (mode === "army") {
        let maxCap = window.hitungKapasitasKampCastle(cd);
        let usedCap = window.hitungSlotTerpakaiCastle(cd);
        title = "⛺ Barak Bio-Mutant (Lv." + cd.barracksLevel + "/10)";
        sub = "Kamp Pasukan: " + usedCap + " / " + maxCap + " Slot • Bangun & Upgrade Kamp Pasukan di desa untuk memperluas kapasitas!";

        let cards = window.MY_CASTLE_ARMY.map(function(u) {
            let locked = cd.barracksLevel < u.reqBarracks;
            let qty = Number((cd.army || {})[u.id]) || 0;
            let moveBadge = u.isAir
                ? '<span class="mc2-tgt-pill mc2-tgt-air">🦅 Udara • ' + u.atkStyle + '</span>'
                : '<span class="mc2-tgt-pill mc2-tgt-ground">🦶 Darat • ' + u.atkStyle + '</span>';

            return '<div class="mc2-item-card' + (locked ? ' is-locked' : '') + '">' +
                '<div style="display:flex; justify-content:space-between; width:100%; font-size:9.5px; font-weight:800;">' +
                    moveBadge + '<span style="color:#0b3954;">Siap: <b>x' + qty + '</b></span>' +
                '</div>' +
                '<div style="margin:2px 0;">' + window.bangunSVGPasukanCastle(u.id, 56) + '</div>' +
                '<div style="font-size:11.8px; font-weight:900; color:#451a03;">' + u.nama + '</div>' +
                '<div style="font-size:9.5px; font-weight:800; color:#0284c7;">❤️' + u.hp + (u.healAmt ? (' • 💚+' + u.healAmt) : (' • 💥' + u.dmg)) + ' • ⛺' + u.space + '</div>' +
                '<div style="font-size:9.2px; color:#64748b; flex:1;">' + u.ket + '</div>' +
                (locked
                    ? '<button type="button" class="mypet-gray-cta sm" disabled>🔒 Barak Lv.' + u.reqBarracks + '</button>'
                    : '<div style="display:flex; gap:4px; width:100%; margin-top:4px;">' +
                          '<button type="button" class="mypet-green-cta sm" style="flex:1;" onclick="window.latihPasukanCastle(\'' + u.id + '\', 1)">+1 (🪙' + u.cost.toLocaleString("id-ID") + ')</button>' +
                          (qty > 0 ? '<button type="button" class="mypet-gray-cta sm" style="width:auto; padding:5px 8px;" onclick="window.hapusPasukanCastle(\'' + u.id + '\')">−1</button>' : '') +
                      '</div>') +
            '</div>';
        }).join('');
        innerHtml = '<div class="mc2-cards-grid">' + cards + '</div>';
    } else if (mode === "attack") {
        let totalTroops = Object.values(cd.army || {}).reduce(function(a, b) { return a + (Number(b) || 0); }, 0);
        let clearedArr = Array.isArray(cd.clearedTargets) ? cd.clearedTargets : [];
        title = "⚔️ Pilih Target Perang Bio-Clash (10 Benteng TH 1–10)";
        sub = "Pasukan siap: " + totalTroops + " unit • Biaya: 15 ⚡ Stamina • Benteng yang sudah hancur 100% tidak dapat diserang lagi!";

        let aiRows = window.MY_CASTLE_AI_STAGES.map(function(st) {
            let isDone100 = clearedArr.indexOf(st.id) !== -1;
            return '<div class="mc2-target-row' + (isDone100 ? ' is-cleared-stage' : '') + '">' +
                '<div style="display:flex; align-items:center; gap:10px;">' +
                    window.bangunSVGBangunanCastle("town_hall", st.thLv, 44) +
                    '<div>' +
                        '<div style="font-size:13px; font-weight:900; color:#451a03;">' + st.nama + ' <span class="cozy-tag amber">TH Lv.' + st.thLv + '</span>' + (isDone100 ? ' <span class="cozy-tag green">✓ 100%</span>' : '') + '</div>' +
                        '<div style="font-size:11px; color:#785a3a;">Menang 3★: 🪙 <b>' + st.rewardCoin.toLocaleString("id-ID") + '</b> • ⭐ <b>' + st.rewardXp + ' XP</b> • 🏆 <b>+' + st.trophy + '</b></div>' +
                    '</div>' +
                '</div>' +
                (isDone100
                    ? '<button type="button" class="mypet-gray-cta sm" style="width:auto; padding:8px 14px;" disabled>✅ Selesai 100%</button>'
                    : '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:8px 15px;" onclick="window.mulaiPerangCastle(\'ai\', \'' + st.id + '\')">⚔️ Serang (⚡15)</button>') +
            '</div>';
        }).join('');

        let myKey = (sessionStorage.getItem("username") || "").trim().toLowerCase();
        let friends = Object.keys(window.leaderboardSiswaData || {}).filter(function(k) {
            let it = window.leaderboardSiswaData[k];
            return it && k.toLowerCase() !== myKey && k.toLowerCase() !== "mahardika" && k.toLowerCase() !== "sbd" && it.myWorldData && it.myWorldData.castleData && Array.isArray(it.myWorldData.castleData.buildings) && it.myWorldData.castleData.buildings.length > 0;
        }).slice(0, 8);

        let pvpHtml = friends.length > 0
            ? '<div style="font-size:12px; font-weight:900; color:#581c87; margin-top:6px;">⚔️ Raid Kastil Teman (Simulasi Aman):</div>' +
              friends.map(function(uKey) {
                  let fLb = window.leaderboardSiswaData[uKey];
                  let fCd = fLb.myWorldData.castleData;
                  let safeK = uKey.replace(/'/g, "\\'");
                  let pvpKey = "pvp_" + uKey.toLowerCase();
                  let isDone100 = clearedArr.indexOf(pvpKey) !== -1;
                  return '<div class="mc2-target-row' + (isDone100 ? ' is-cleared-stage' : '') + '">' +
                      '<div style="display:flex; align-items:center; gap:10px;">' +
                          window.bangunSVGBangunanCastle("town_hall", fCd.thLevel || 1, 44) +
                          '<div><b>Kastil ' + (fLb.namaPanggilan || fLb.namaLengkap || uKey) + ' (TH Lv.' + (fCd.thLevel || 1) + ')</b>' + (isDone100 ? ' <span class="cozy-tag green">✓ 100%</span>' : '') + '<div style="font-size:11px; color:#64748b;">🏆 ' + (fCd.trophies || 0) + ' Trofi • Hadiah 3★: 🪙 ' + (2200 * (fCd.thLevel || 1)).toLocaleString("id-ID") + '</div></div>' +
                      '</div>' +
                      (isDone100
                          ? '<button type="button" class="mypet-gray-cta sm" style="width:auto; padding:8px 14px;" disabled>✅ Selesai 100%</button>'
                          : '<button type="button" class="mypet-amber-cta sm" style="width:auto; padding:8px 15px;" onclick="window.mulaiPerangCastle(\'pvp\', \'' + safeK + '\')">⚔️ Raid (⚡15)</button>') +
                  '</div>';
              }).join('')
            : "";

        innerHtml = (totalTroops === 0 ? '<div class="garden-quiz-feedback err">⚠️ Kamu belum punya pasukan! Buka <b>⛺ Barak</b> untuk melatih pasukan.</div>' : '') + aiRows + pvpHtml;
    } else if (mode === "topup") {
        headExtraCls = " is-atp-head";
        title = "🧬 Top-Up Energi ATP (Khusus GoPay)";
        sub = "Saldo ATP kamu: " + (Number(cd.atp) || 0).toLocaleString("id-ID") + " ATP • Bayar lewat GoPay lalu upload bukti pembayaran ke Google Drive!";

        let payCfg = window.MY_CASTLE_PAYMENT_CONFIG;
        let selPkg = payCfg.paket.find(function(p) { return p.id === window._castleTopupSelectedPkg; }) || payCfg.paket[0];

        let pkgCards = payCfg.paket.map(function(p) {
            let isSel = (p.id === selPkg.id);
            return '<button type="button" class="mc2-item-card' + (isSel ? ' is-picked-pkg' : '') + '" style="cursor:pointer; padding:8px;" onclick="window._castleTopupSelectedPkg=\'' + p.id + '\'; window.renderMyCastleUI(true);">' +
                (p.tag ? '<span class="cozy-tag green">' + p.tag + '</span>' : '<span class="cozy-tag neutral">' + p.label + '</span>') +
                '<div style="font-size:24px; margin:2px 0;">🧬</div>' +
                '<div style="font-size:15px; font-weight:900; color:#065f46;">' + p.atp.toLocaleString("id-ID") + ' ATP</div>' +
                '<div style="font-size:12.5px; font-weight:900; color:#b45309;">Rp ' + p.hargaRp.toLocaleString("id-ID") + '</div>' +
            '</button>';
        }).join('');

        innerHtml =
            '<div class="mc2-cards-grid">' + pkgCards + '</div>' +
            '<div class="mc2-target-row" style="flex-direction:column; align-items:stretch; gap:10px;">' +
                '<div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap; background:#f0fdf4; border:2px solid #22c55e; border-radius:12px; padding:10px 12px;">' +
                    (payCfg.gopayQrUrl ? '<img src="' + payCfg.gopayQrUrl + '" alt="QR GoPay" style="width:120px; height:120px; object-fit:contain; border-radius:8px; border:1px solid #cbd5e1; background:#fff;">' : '') +
                    '<div style="flex:1; min-width:200px;">' +
                        '<div style="font-size:12px; font-weight:900; color:#15803d;">💚 Pembayaran Eksklusif via GoPay</div>' +
                        '<div style="font-size:15px; font-weight:900; color:#0f172a; margin:2px 0;">' + payCfg.gopayNumber + '</div>' +
                        '<div style="font-size:11px; color:#475569;">a.n. <b>' + payCfg.gopayName + '</b></div>' +
                        '<div style="font-size:12px; font-weight:900; color:#b45309; margin-top:4px;">Transfer Tepat: Rp ' + selPkg.hargaRp.toLocaleString("id-ID") + ' (' + selPkg.atp.toLocaleString("id-ID") + ' ATP)</div>' +
                    '</div>' +
                '</div>' +
                '<div style="display:flex; flex-direction:column; gap:6px; background:#f8fafc; border:1.5px dashed #0284c7; border-radius:10px; padding:10px;">' +
                    '<label for="mc2-topup-proof-file" style="font-size:11.5px; font-weight:800; color:#0b3954;">📸 Upload Screenshot Bukti Transfer GoPay (Otomatis ke Google Drive):</label>' +
                    '<input type="file" id="mc2-topup-proof-file" accept="image/*" style="font-size:11.5px;">' +
                    '<div id="mc2-topup-upload-status" style="font-size:11px; color:#475569; font-weight:700;">Setelah diupload, Guru akan memverifikasi di Google Drive dan menambahkan ATP ke akunmu.</div>' +
                '</div>' +
                '<button type="button" id="btn-kirim-topup-gopay" class="mypet-green-cta sm" onclick="window.kirimBuktiTopupGoPayKeDrive(\'' + selPkg.id + '\')">☁️ Upload Bukti ke Google Drive &amp; Kirim Pesanan</button>' +
            '</div>';
    } else if (mode === "admin_topup") {
        headExtraCls = " is-atp-head";
        title = "💳 Admin: Kelola Bukti GoPay & Tambah ATP Manual";
        sub = "Saldo ATP Admin: 999.999.999 ATP • Cek bukti di Google Drive lalu klik Setujui atau Tambah ATP manual.";

        let siswaKeys = Object.keys(window.leaderboardSiswaData || {}).filter(function(k) {
            let kl = k.toLowerCase();
            return kl !== "mahardika" && kl !== "sbd" && window.leaderboardSiswaData[k];
        }).sort();

        let preSel = window._castleAdminPreselectUser || "";
        let optSiswa = siswaKeys.map(function(k) {
            let it = window.leaderboardSiswaData[k];
            let curA = (it.myWorldData && it.myWorldData.castleData && typeof it.myWorldData.castleData.atp === "number") ? it.myWorldData.castleData.atp : 0;
            let selAttr = (preSel && k.toLowerCase() === preSel.toLowerCase()) ? " selected" : "";
            return '<option value="' + k.replace(/"/g, "&quot;") + '"' + selAttr + '>' + (it.namaLengkap || k) + ' (' + (it.kelas || '-') + ') — ' + curA.toLocaleString("id-ID") + ' ATP</option>';
        }).join('');

        let reqs = Array.isArray(window._castlePendingTopups) ? window._castlePendingTopups : [];
        let listHtml = reqs.length === 0
            ? '<div style="text-align:center; padding:18px; color:#64748b; font-weight:700;">Belum ada kiriman bukti GoPay yang masuk.</div>'
            : reqs.map(function(r) {
                let isPending = (r.status === "pending");
                let safeId = String(r.id || "").replace(/'/g, "\\'");
                let linkDrive = r.driveUrl ? (' • <a href="' + r.driveUrl + '" target="_blank" rel="noopener" style="color:#0284c7; font-weight:800;">📂 Buka Bukti Drive</a>') : '';
                return '<div class="mc2-target-row">' +
                    '<div>' +
                        '<div style="font-size:12.5px; font-weight:900; color:#0f172a;">' + (r.nama || r.username) + ' <span class="cozy-tag neutral">' + (r.kelas || 'Siswa') + '</span></div>' +
                        '<div style="font-size:11px; color:#475569;">' + r.id + ' • <b>' + r.atp + ' ATP</b> (Rp ' + Number(r.hargaRp || 0).toLocaleString("id-ID") + ') • ' + (r.waktu || '') + linkDrive + '</div>' +
                    '</div>' +
                    (isPending
                        ? '<div style="display:flex; gap:6px;">' +
                              '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:6px 11px;" onclick="window.prosesApprovalTopupATP(\'' + safeId + '\', true)">✅ Setujui (+' + r.atp + ')</button>' +
                              '<button type="button" class="mypet-gray-cta sm" style="width:auto; padding:6px 10px;" onclick="window.prosesApprovalTopupATP(\'' + safeId + '\', false)">✕ Tolak</button>' +
                          '</div>'
                        : '<span class="cozy-tag ' + (r.status === "approved" ? 'green' : 'neutral') + '">' + (r.status === "approved" ? '✓ Disetujui' : '✕ Ditolak') + '</span>') +
                '</div>';
            }).join('');

        innerHtml =
            '<div class="mc2-target-row" style="flex-direction:column; align-items:stretch; gap:8px; background:#ecfdf5; border-color:#22c55e;">' +
                '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">' +
                    '<strong style="font-size:13px; color:#065f46;">➕ Tambah / Kurangi ATP Manual Siswa</strong>' +
                    (window.MY_CASTLE_PAYMENT_CONFIG.gdriveFolderLink ? '<a href="' + window.MY_CASTLE_PAYMENT_CONFIG.gdriveFolderLink + '" target="_blank" rel="noopener" style="font-size:11px; font-weight:800; color:#0284c7;">📂 Buka Folder Google Drive</a>' : '') +
                '</div>' +
                '<div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">' +
                    '<select id="mc2-adm-sel-siswa" class="input-box" style="margin:0; flex:1.6; min-width:200px; padding:7px 9px; font-size:12px; font-weight:700;">' + (optSiswa || '<option value="">Belum ada data siswa</option>') + '</select>' +
                    '<input type="number" id="mc2-adm-inp-atp" class="input-box" placeholder="Jumlah ATP" value="25" style="margin:0; width:125px; padding:7px 9px; font-size:12px; font-weight:800; text-align:center;">' +
                    '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:8px 14px;" onclick="window.adminTambahATPManualSiswa()">➕ Simpan ATP</button>' +
                '</div>' +
            '</div>' +
            '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:4px;">' +
                '<span style="font-size:12px; font-weight:900; color:#451a03;">📋 Log Pesanan Top-Up GoPay Siswa:</span>' +
                '<button type="button" class="mypet-amber-cta sm" style="width:auto; padding:5px 12px;" onclick="window.bukaPanelAdminTopupATP()">🔄 Segarkan</button>' +
            '</div>' + listHtml;
    }

    return '<div class="mc2-drawer-backdrop is-open" onpointerdown="event.stopPropagation();" onclick="if(event.target===this) window.tutupDrawerCastle()">' +
        '<div class="mc2-sheet" onclick="event.stopPropagation();">' +
            '<div class="mc2-sheet-head' + headExtraCls + '">' +
                '<div><strong style="font-size:15px;">' + title + '</strong><div style="font-size:11px; color:#fef3c7;">' + sub + '</div></div>' +
                '<button type="button" class="mc2-close-btn" onclick="window.tutupDrawerCastle()">✕</button>' +
            '</div>' +
            subTabsHtml +
            '<div id="mc2-drawer-scroll-body" class="mc2-sheet-body">' + innerHtml + '</div>' +
        '</div>' +
    '</div>';
};

// --- UPLOAD BUKTI GOPAY KE GOOGLE DRIVE + APPROVAL ADMIN ---
window.kompresBuktiTransferBase64 = function(file, onDone) {
    let reader = new FileReader();
    reader.onload = function(ev) {
        let img = new Image();
        img.onload = function() {
            let maxD = 1100;
            let sc = Math.max(img.width, img.height) > maxD ? (maxD / Math.max(img.width, img.height)) : 1;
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
    if (!pkg || !fileInput) return;

    let file = fileInput.files && fileInput.files[0];
    if (!file) return alert("⚠️ Pilih foto / screenshot bukti transfer GoPay terlebih dahulu!");

    let rawU = sessionStorage.getItem("username") || "siswa";
    let cleanKey = (typeof window.normalisasiKeySiswaPet === "function") ? window.normalisasiKeySiswaPet(rawU) : rawU.trim().toLowerCase();
    let lb = window.pastikanDataV9Expansion(rawU);
    let nama = (lb && (lb.namaLengkap || lb.namaPanggilan)) ? (lb.namaLengkap || lb.namaPanggilan) : rawU;
    let kelas = (lb && lb.kelas) ? lb.kelas : "Umum";
    let reqId = "GP_" + Date.now().toString().slice(-6) + "_" + Math.floor(10 + Math.random() * 89);

    let now = new Date();
    let waktuStr = String(now.getDate()).padStart(2, "0") + "/" + String(now.getMonth() + 1).padStart(2, "0") + " " + String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");

    if (btnEl) { btnEl.disabled = true; btnEl.textContent = "⏳ Mengunggah Bukti ke Google Drive..."; }
    if (statusEl) statusEl.innerHTML = "<span style='color:#0284c7;'>⏳ Mengunggah foto bukti GoPay ke Google Drive...</span>";

    window.kompresBuktiTransferBase64(file, function(b64, mime) {
        if (!b64) {
            if (btnEl) { btnEl.disabled = false; btnEl.textContent = "☁️ Upload Bukti ke Google Drive & Kirim Pesanan"; }
            return alert("❌ Gagal membaca file gambar.");
        }

        let simpanCatatan = function(driveUrl, errText) {
            let payload = {
                id: reqId, username: cleanKey, nama: nama, kelas: kelas,
                metode: "GoPay", pkgId: pkg.id, atp: pkg.atp, hargaRp: pkg.hargaRp,
                driveUrl: driveUrl || "", status: "pending", waktu: waktuStr, ts: Date.now()
            };
            let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
            if (typeof window.tulisDataRestFirebase === "function") {
                window.tulisDataRestFirebase("data_guru/" + guru + "/castle_topup_requests/" + reqId, payload, "PUT");
            }
            if (btnEl) { btnEl.disabled = false; btnEl.textContent = "☁️ Upload Bukti ke Google Drive & Kirim Pesanan"; }
            if (fileInput) fileInput.value = "";
            if (statusEl) {
                statusEl.innerHTML = errText
                    ? ("<span style='color:#dc2626;'>⚠️ Pesanan tercatat (" + reqId + "), namun upload Drive gagal: " + errText + "</span>")
                    : ("<span style='color:#15803d;'>✅ Bukti berhasil masuk Google Drive (Kode: <b>" + reqId + "</b>)! Menunggu Guru menambahkan <b>+" + pkg.atp + " ATP</b>.</span>");
            }
            window.tampilkanToastCastle(errText ? "⚠️ Upload Drive bermasalah, cek info di bawah." : "✅ Bukti GoPay masuk Google Drive!");
        };

        if (payCfg.gdriveUploadScriptUrl) {
            fetch(payCfg.gdriveUploadScriptUrl, {
                method: "POST",
                body: JSON.stringify({ reqId: reqId, username: cleanKey, nama: nama, kelas: kelas, atp: pkg.atp, hargaRp: pkg.hargaRp, mimeType: mime, base64: b64 })
            }).then(function(r) { return r.json(); }).then(function(res) {
                if (res && res.ok) simpanCatatan(res.fileUrl || "", "");
                else simpanCatatan(payCfg.gdriveFolderLink || "", (res && res.error) ? res.error : "Respon server tidak valid");
            }).catch(function(err) {
                simpanCatatan(payCfg.gdriveFolderLink || "", String(err && err.message ? err.message : err));
            });
        } else {
            simpanCatatan(payCfg.gdriveFolderLink || "", "");
        }
    });
};

window.bukaPanelAdminTopupATP = function(preselectUser) {
    if (!window.apakahAdminCastle()) return;
    window._castleAdminPreselectUser = preselectUser || "";
    if (!window.isMyCastleModalOpen) {
        window.bukaModalMyCastle("admin_topup");
    } else {
        window.castleDrawerMode = "admin_topup";
        window.renderMyCastleUI(true);
    }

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
    let sel = document.getElementById("mc2-adm-sel-siswa");
    let inp = document.getElementById("mc2-adm-inp-atp");
    if (!sel || !inp) return;

    let targetKey = sel.value;
    let val = parseInt(inp.value, 10);
    if (!targetKey || isNaN(val) || val === 0) return alert("⚠️ Pilih siswa dan masukkan jumlah ATP yang valid!");

    window.kirimATPPermanenKeSiswaDB(targetKey, val, function(nextAtp) {
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
        window.renderMyCastleUI(true);
        window.tampilkanToastCastle("✅ Saldo ATP " + targetKey + " kini " + nextAtp.toLocaleString("id-ID") + " ATP!");
    });
};

window.prosesApprovalTopupATP = function(reqId, isApprove) {
    if (!window.apakahAdminCastle()) return;
    let req = (window._castlePendingTopups || []).find(function(r) { return r && r.id === reqId; });
    if (!req || req.status !== "pending") return;

    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
    req.status = isApprove ? "approved" : "rejected";
    req.processedAt = Date.now();

    if (typeof window.tulisDataRestFirebase === "function") {
        window.tulisDataRestFirebase("data_guru/" + guru + "/castle_topup_requests/" + reqId, req, "PUT");
    }

    if (isApprove && req.username) {
        window.kirimATPPermanenKeSiswaDB(req.username, req.atp, function() {
            window.tampilkanToastCastle("✅ +" + req.atp + " ATP berhasil masuk ke " + req.nama + "!");
            window.renderMyCastleUI(true);
        });
    } else {
        window.renderMyCastleUI(true);
    }
};

// --- AKSI BANGUN, UPGRADE BERWAKTU, BYPASS ATP, & LATIH PASUKAN ---
window.bangunPertahananCastle = function(type, qtyReq) {
    let cfg = window.MY_CASTLE_BUILDINGS[type];
    let uName = sessionStorage.getItem("username");
    let lb = window.pastikanDataV9Expansion(uName);
    if (!cfg || !lb) return;
    let cd = lb.myWorldData.castleData;
    let qty = Math.max(1, parseInt(qtyReq, 10) || 1);

    if (cd.thLevel < (cfg.minTh || 1)) return;
    let count = cd.buildings.filter(function(b) { return b.type === type; }).length;
    let maxC = window.hitungMaxBangunanCastle(type, cd.thLevel);
    qty = Math.min(qty, Math.max(0, maxC - count));
    if (qty <= 0) return;

    let totalCoin = cfg.buildCoin * qty;
    let saldo = (typeof window.ambilCoinSiswa === "function") ? window.ambilCoinSiswa(uName) : 0;
    if (saldo < totalCoin) return alert("⚠️ Saldo Coin belum cukup! Butuh 🪙 " + totalCoin.toLocaleString("id-ID") + " Coin.");

    let sz = window.ambilUkuranBangunanCastle(type);
    let tempList = cd.buildings.slice();
    let slots = [];
    for (let i = 0; i < qty; i++) {
        let s = window.cariSlotKosongGrid50x40(tempList, sz.w, sz.h, 23, 18);
        if (!s) break;
        slots.push(s);
        tempList.push({ uid: "tmp_" + i, type: type, gx: s.gx, gy: s.gy, level: 1 });
    }
    if (slots.length === 0) return alert("⚠️ Grid 50×40 tidak punya ruang kosong sebesar " + sz.w + "×" + sz.h + " petak!");

    let actualCost = cfg.buildCoin * slots.length;
    if (typeof window.gunakanCoinSiswa === "function" && window.gunakanCoinSiswa(actualCost, "castle_build_" + type, true)) {
        let lastUid = "";
        slots.forEach(function(s, idx) {
            let uid = "b_" + Date.now() + "_" + idx + "_" + Math.floor(Math.random() * 999);
            cd.buildings.push({ uid: uid, type: type, gx: s.gx, gy: s.gy, level: 1 });
            lastUid = uid;
        });
        window.selectedCastleBldgUid = lastUid;
        window.selectedCastleWallRowUids = [];
        window.simpanDataWorldKeServer(lb);
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
        window.perbaruiBadgeMyWorld();
        window.renderMyCastleUI(true);
        window.tampilkanToastCastle("🔨 " + slots.length + "× " + cfg.nama + " dibangun! Tahan 0,3d untuk geser.");
    }
};

window.upgradeBangunanCastle = function(uid) {
    let uName = sessionStorage.getItem("username");
    let lb = window.pastikanDataV9Expansion(uName);
    if (!lb) return;
    let cd = lb.myWorldData.castleData;
    let b = cd.buildings.find(function(x) { return x.uid === uid; });
    if (!b || b.upgrading) return;

    let cfg = window.MY_CASTLE_BUILDINGS[b.type];
    let maxAllowed = (b.type === "town_hall") ? cfg.maxLv : Math.min(cfg.maxLv, cd.thLevel);
    if (b.level >= maxAllowed) return;

    let upSec = (cfg.upSecs && cfg.upSecs[b.level]) ? cfg.upSecs[b.level] : 0;
    if (upSec > 0) {
        let maxBuilders = Number(cd.builderCount) || 2;
        let busy = cd.buildings.filter(function(x) { return Boolean(x && x.upgrading); }).length;
        if (busy >= maxBuilders) return alert("⚠️ Semua Tukang (" + busy + "/" + maxBuilders + ") sedang sibuk!");
    }

    let upCoin = (cfg.upCoins && cfg.upCoins[b.level]) ? cfg.upCoins[b.level] : 2000;
    let saldo = (typeof window.ambilCoinSiswa === "function") ? window.ambilCoinSiswa(uName) : 0;
    if (saldo < upCoin) return alert("⚠️ Saldo Coin belum cukup untuk Upgrade!\nButuh 🪙 " + upCoin.toLocaleString("id-ID") + " Coin.");

    if (typeof window.gunakanCoinSiswa === "function" && window.gunakanCoinSiswa(upCoin, "castle_up_" + b.type, true)) {
        if (upSec <= 0) {
            b.level++;
            if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
            window.tampilkanToastCastle("⬆️ " + cfg.nama + " naik ke Lv." + b.level + "!");
        } else {
            let now = Date.now();
            b.upgrading = { startAt: now, endAt: now + (upSec * 1000), targetLv: b.level + 1 };
            if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("click");
            window.tampilkanToastCastle("🔨 Upgrade " + cfg.nama + " ke Lv." + (b.level + 1) + " dimulai (" + window.formatTimerCastle(upSec * 1000) + ")!");
        }
        window.simpanDataWorldKeServer(lb);
        window.perbaruiBadgeMyWorld();
        window.renderMyCastleUI(true);
    }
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
        if (confirm("🧬 Saldo ATP belum cukup (Butuh " + costAtp.toLocaleString("id-ID") + " ATP, Saldo " + curAtp.toLocaleString("id-ID") + " ATP).\n\nBuka Top-Up ATP via GoPay?")) {
            window.bukaDrawerCastle("topup");
        }
        return;
    }

    let cfg = window.MY_CASTLE_BUILDINGS[b.type];
    if (!window.apakahAdminCastle()) cd.atp = Math.max(0, curAtp - costAtp);
    b.level = Number(b.upgrading.targetLv) || (b.level + 1);
    delete b.upgrading;
    if (b.type === "town_hall") cd.thLevel = b.level;
    if (b.type === "barracks") cd.barracksLevel = b.level;

    window.simpanDataWorldKeServer(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    window.renderMyCastleUI(true);
    window.tampilkanToastCastle("🧬 Bypass berhasil (−" + costAtp.toLocaleString("id-ID") + " ATP)! " + cfg.nama + " kini Lv." + b.level + "!");
};

window.latihPasukanCastle = function(unitId, count) {
    let u = window.MY_CASTLE_ARMY.find(function(x) { return x.id === unitId; });
    let uName = sessionStorage.getItem("username");
    let lb = window.pastikanDataV9Expansion(uName);
    if (!u || !lb) return;
    let cd = lb.myWorldData.castleData;
    if (cd.barracksLevel < u.reqBarracks) return;

    let maxCap = window.hitungKapasitasKampCastle(cd);
    let usedCap = window.hitungSlotTerpakaiCastle(cd);
    if (usedCap + u.space * (count || 1) > maxCap) {
        return alert("⚠️ Kamp Pasukan penuh (" + usedCap + "/" + maxCap + " Slot)! Bangun atau Upgrade Kamp Pasukan di desa.");
    }

    let totalCost = u.cost * (count || 1);
    let saldo = (typeof window.ambilCoinSiswa === "function") ? window.ambilCoinSiswa(uName) : 0;
    if (saldo < totalCost) return alert("⚠️ Coin tidak cukup (butuh 🪙 " + totalCost.toLocaleString("id-ID") + " Coin).");

    if (typeof window.gunakanCoinSiswa === "function" && window.gunakanCoinSiswa(totalCost, "train_" + unitId, true)) {
        cd.army[unitId] = (Number(cd.army[unitId]) || 0) + (count || 1);
        window.simpanDataWorldKeServer(lb);
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("click");
        window.perbaruiBadgeMyWorld();
        window.renderMyCastleUI(true);
    }
};

window.hapusPasukanCastle = function(unitId) {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let cd = lb.myWorldData.castleData;
    let cur = Number(cd.army[unitId]) || 0;
    if (cur <= 0) return;
    cd.army[unitId] = cur - 1;
    if (cd.army[unitId] <= 0) delete cd.army[unitId];
    window.simpanDataWorldKeServer(lb);
    window.renderMyCastleUI(true);
};

// =========================================================================
// 7. ARENA PERANG 50x40 (1000x800 px) — KUNCI 100% + GROUND/AIR + HIBURAN
// =========================================================================
window.hentikanLoopBattleCastle = function() {
    if (window._castleBattleRaf) { cancelAnimationFrame(window._castleBattleRaf); window._castleBattleRaf = null; }
    clearInterval(window._castleDeployHoldTimer);
    window._castleDeployHoldTimer = null;
};

window.mulaiPerangCastle = function(mode, targetId) {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let cd = lb.myWorldData.castleData;
    let stageKey = (mode === "ai") ? targetId : ("pvp_" + String(targetId || "").toLowerCase());

    if (Array.isArray(cd.clearedTargets) && cd.clearedTargets.indexOf(stageKey) !== -1) {
        return alert("✅ Kastil ini sudah kamu hancurkan 100% dan tidak bisa diserang lagi!");
    }

    let totalTroops = Object.values(cd.army || {}).reduce(function(a, b) { return a + (Number(b) || 0); }, 0);
    if (totalTroops <= 0) return alert("⚠️ Kamu belum punya pasukan! Latih pasukan dulu di ⛺ Barak.");
    if (!window.pakaiStaminaWorld(15, "menyerang kastil")) return;

    let targetName = "", rewardCoin = 1400, rewardXp = 65, trophyGain = 15, targetTheme = "default", srcBuildings = [];
    if (mode === "pvp" && window.leaderboardSiswaData && window.leaderboardSiswaData[targetId]) {
        let fLb = window.leaderboardSiswaData[targetId];
        let fCd = fLb.myWorldData.castleData;
        targetName = "Kastil " + (fLb.namaPanggilan || fLb.namaLengkap || targetId);
        rewardCoin = 2200 * (fCd.thLevel || 1);
        rewardXp = 95 * (fCd.thLevel || 1);
        trophyGain = 25;
        targetTheme = fCd.activeTheme || "default";
        srcBuildings = fCd.buildings || [];
    } else {
        let st = window.MY_CASTLE_AI_STAGES.find(function(x) { return x.id === targetId; }) || window.MY_CASTLE_AI_STAGES[0];
        targetName = st.nama;
        rewardCoin = st.rewardCoin;
        rewardXp = st.rewardXp;
        trophyGain = st.trophy;
        targetTheme = st.theme || "default";
        srcBuildings = st.buildings;
    }

    window.MY_CASTLE_ARMY.forEach(function(u) {
        window.ambilSpriteCastle("u5_" + u.id, function() { return window.bangunSVGPasukanCastle(u.id, 64); });
    });

    let wallMap = {};
    srcBuildings.forEach(function(b) { if (b.type === "cell_wall") wallMap[b.gx + "," + b.gy] = true; });

    let tilePx = 20;
    let buildings = srcBuildings.map(function(b, idx) {
        let cfg = window.MY_CASTLE_BUILDINGS[b.type] || window.MY_CASTLE_BUILDINGS.cell_wall;
        let sz = window.ambilUkuranBangunanCastle(b.type);
        let lv = Number(b.level) || 1;
        let maxHp = cfg.baseHp + (lv - 1) * (cfg.hpStep || 0);
        let dmg = cfg.dmg ? (cfg.dmg + (lv - 1) * (cfg.dmgStep || 0)) : 0;
        let healAmt = cfg.healAmt ? (cfg.healAmt + (lv - 1) * (cfg.healStep || 0)) : 0;
        let conn = (b.type === "cell_wall")
            ? { n: wallMap[b.gx + "," + (b.gy - 1)], s: wallMap[b.gx + "," + (b.gy + 1)], w: wallMap[(b.gx - 1) + "," + b.gy], e: wallMap[(b.gx + 1) + "," + b.gy] }
            : null;
        let spKey = "b5_" + b.type + "_" + Math.ceil(lv / 2) + (conn ? ("_" + (conn.n ? 1 : 0) + (conn.s ? 1 : 0) + (conn.w ? 1 : 0) + (conn.e ? 1 : 0)) : "");
        let sprite = window.ambilSpriteCastle(spKey, function() { return window.bangunSVGBangunanCastle(b.type, lv, sz.w * 26, conn); });

        return {
            id: "eb_" + idx, type: b.type, cfg: cfg, level: lv, sprite: sprite,
            gx: b.gx, gy: b.gy, gw: sz.w, gh: sz.h,
            x: (b.gx + sz.w / 2) * tilePx, y: (b.gy + sz.h / 2) * tilePx,
            pxW: sz.w * tilePx, pxH: sz.h * tilePx,
            hp: maxHp, maxHp: maxHp, dmg: dmg, healAmt: healAmt,
            rangePx: (cfg.range || 0) * tilePx, splashPx: (cfg.splash || 0) * tilePx,
            cooldown: 0, flash: 0, recoil: 0, beamLockId: "", beamRamp: 1
        };
    });

    let reserve = Object.assign({}, cd.army || {});
    let firstAvail = window.MY_CASTLE_ARMY.find(function(u) { return (Number(reserve[u.id]) || 0) > 0; });

    window.castleDrawerMode = "";
    window._castleBattle = {
        running: true, finished: false, tilePx: tilePx, stageKey: stageKey,
        targetName: targetName, targetTheme: window.ambilTemaCastleAktif(targetTheme),
        rewardCoin: rewardCoin, rewardXp: rewardXp, trophyGain: trophyGain,
        buildings: buildings,
        totalScoreBuildings: buildings.filter(function(b) { return b.type !== "cell_wall"; }).length || buildings.length,
        reserve: reserve, selectedUnitId: firstAvail ? firstAvail.id : "",
        troops: [], projectiles: [], effects: [], bolts: [], beams: [], floatTexts: [],
        timeLeft: 120, destructionPct: 0, thDestroyed: false, stars: 0,
        shakeTime: 0, redFlash: 0,
        lastMs: performance.now(), resultInfo: null
    };

    window.renderMyCastleUI(false);
    window.mulaiLoopBattleCastle();
};

window.renderArenaPerangCastleV5 = function(root) {
    let bt = window._castleBattle;
    if (!bt) return;

    let depSlots = window.MY_CASTLE_ARMY.map(function(u) {
        let qty = Number(bt.reserve[u.id]) || 0;
        let act = (bt.selectedUnitId === u.id && qty > 0) ? " active" : "";
        return '<button type="button" id="mc2-dep-' + u.id + '" class="mc2-dep-slot' + act + '" ' + (qty <= 0 ? 'disabled' : '') + ' onclick="window.pilihUnitDeployCastle(\'' + u.id + '\')">' +
            '<span id="mc2-dep-qty-' + u.id + '" class="mc2-dep-qty">x' + qty + '</span>' +
            '<div style="pointer-events:none; margin-top:4px;">' + window.bangunSVGPasukanCastle(u.id, 34) + '</div>' +
            '<span>' + (u.isAir ? '🦅' : '') + u.nama.split(" ")[0] + '</span>' +
        '</button>';
    }).join('');

    let resultHtml = "";
    if (bt.finished && bt.resultInfo) {
        let r = bt.resultInfo;
        let starsTxt = "★".repeat(r.stars) + "☆".repeat(3 - r.stars);
        resultHtml =
            '<div class="mc2-result-overlay">' +
                '<div class="mc2-result-card">' +
                    '<div class="mc2-result-stars" style="color:' + (r.stars > 0 ? '#f59e0b' : '#94a3b8') + ';">' + starsTxt + '</div>' +
                    '<h2 style="margin:0; font-size:22px; color:' + (r.stars > 0 ? '#15803d' : '#b91c1c') + ';">' + (r.stars > 0 ? '🏆 KEMENANGAN!' : '💥 SERANGAN GAGAL') + '</h2>' +
                    '<div style="font-size:12.5px; font-weight:800; color:#451a03;">Kehancuran: <b>' + r.pct + '%</b> • ' + (r.pct >= 100 ? '✅ Benteng 100% Ditaklukkan!' : (r.stars > 0 ? 'Rampasan Kemenangan' : '🎁 Hadiah Hiburan (0 Bintang)')) + '</div>' +
                    '<div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; background:#ffffff; border:2px solid #fde68a; border-radius:12px; padding:10px 14px; width:100%; box-sizing:border-box; font-weight:900; font-size:13px;">' +
                        '<span style="color:#d97706;">🪙 +' + r.coin.toLocaleString("id-ID") + '</span>' +
                        '<span style="color:#0284c7;">⭐ +' + r.xp + ' XP</span>' +
                        '<span style="color:#7c3aed;">🏆 ' + (r.trophy >= 0 ? '+' : '') + r.trophy + '</span>' +
                    '</div>' +
                    '<div style="display:flex; gap:8px; width:100%; margin-top:4px;">' +
                        '<button type="button" class="mypet-green-cta sm" style="flex:1;" onclick="window._castleBattle=null; window.bukaDrawerCastle(\'army\')">⛺ Latih Pasukan</button>' +
                        '<button type="button" class="mypet-amber-cta sm" style="flex:1;" onclick="window._castleBattle=null; window.castleDrawerMode=\'\'; window.renderMyCastleUI(false); requestAnimationFrame(function(){ window.terapkanTransformKameraCastle(true); });">🏰 Kembali ke Kastil</button>' +
                    '</div>' +
                '</div>' +
            '</div>';
    }

    root.innerHTML =
        '<div class="mc2-battle-viewport">' +
            '<div class="mc2-battle-hud-top">' +
                '<div style="display:flex; flex-direction:column; gap:5px;">' +
                    '<div class="mc2-pill is-th">⚔️ ' + bt.targetName + '</div>' +
                    '<div id="mc2-hud-pct" class="mc2-pill" style="color:#4ade80;">💥 0% • ☆☆☆</div>' +
                '</div>' +
                '<div style="display:flex; align-items:center; gap:7px;">' +
                    '<div id="mc2-hud-time" class="mc2-pill" style="color:#fde047;">⏱️ 120d</div>' +
                    (!bt.finished ? '<button type="button" onclick="window.akhiriPerangCastleSekarang()" style="height:36px; padding:0 14px; border-radius:12px; border:2px solid #fca5a5; background:linear-gradient(180deg,#ef4444,#b91c1c); color:#ffffff; font-weight:900; font-size:12px; cursor:pointer;">🏳️ Selesai</button>' : '') +
                '</div>' +
            '</div>' +
            '<canvas id="mc2-battle-canvas" width="1000" height="800" class="mc2-battle-canvas" onpointerdown="window.mulaiDeployCastle(event)" onpointerup="window.stopDeployCastle()" onpointercancel="window.stopDeployCastle()" onpointerleave="window.stopDeployCastle()"></canvas>' +
            (!bt.finished ? '<div class="mc2-deploy-dock">' + depSlots + '</div>' : '') +
            resultHtml +
        '</div>';
};

window.pilihUnitDeployCastle = function(unitId) {
    let bt = window._castleBattle;
    if (!bt || bt.finished) return;
    bt.selectedUnitId = unitId;
    document.querySelectorAll(".mc2-dep-slot").forEach(function(b) {
        b.classList.toggle("active", b.id === "mc2-dep-" + unitId);
    });
};

window.apakahTitikTerlarangDeploy = function(bt, x, y) {
    let pad = 24;
    for (let i = 0; i < bt.buildings.length; i++) {
        let b = bt.buildings[i];
        if (b.hp <= 0) continue;
        if (x >= b.x - b.pxW / 2 - pad && x <= b.x + b.pxW / 2 + pad && y >= b.y - b.pxH / 2 - pad && y <= b.y + b.pxH / 2 + pad) return true;
    }
    return false;
};

window.terjunkanSatuUnitDiKoordinat = function(clientX, clientY) {
    let bt = window._castleBattle;
    if (!bt || !bt.running || bt.finished) return;
    let cvs = document.getElementById("mc2-battle-canvas");
    if (!cvs) return;

    let uId = bt.selectedUnitId;
    if (!uId || (Number(bt.reserve[uId]) || 0) <= 0) {
        let next = window.MY_CASTLE_ARMY.find(function(x) { return (Number(bt.reserve[x.id]) || 0) > 0; });
        if (!next) { window.stopDeployCastle(); return; }
        uId = next.id;
        window.pilihUnitDeployCastle(uId);
    }

    let rect = cvs.getBoundingClientRect();
    let isRot = document.body.classList.contains("world-force-rotated");
    let nx = isRot ? ((clientY - rect.top) / Math.max(1, rect.height)) : ((clientX - rect.left) / Math.max(1, rect.width));
    let ny = isRot ? ((rect.right - clientX) / Math.max(1, rect.width)) : ((clientY - rect.top) / Math.max(1, rect.height));
    let x = Math.max(18, Math.min(982, nx * 1000));
    let y = Math.max(18, Math.min(782, ny * 800));

    if (window.apakahTitikTerlarangDeploy(bt, x, y)) { bt.redFlash = 0.4; return; }

    let cfg = window.MY_CASTLE_ARMY.find(function(u) { return u.id === uId; });
    if (!cfg) return;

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
        unitId: uId, cfg: cfg,
        sprite: window.ambilSpriteCastle("u5_" + uId, function() { return window.bangunSVGPasukanCastle(uId, 64); }),
        x: x + (Math.random() * 10 - 5), y: y + (Math.random() * 10 - 5),
        hp: cfg.hp, maxHp: cfg.hp,
        speedPx: cfg.speed * tPx, rangePx: cfg.range * tPx, splashPx: (cfg.splash || 0) * tPx,
        cooldown: 0, phase: Math.random() * 6, lunge: 0, slowTimer: 0, facingRight: x < 500
    });
    bt.effects.push({ type: "ring", x: x, y: y, r: 22, col: cfg.isAir ? "#38bdf8" : "#4ade80", life: 0.35, maxLife: 0.35 });

    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("click");
    let qtyEl = document.getElementById("mc2-dep-qty-" + uId);
    let btnEl = document.getElementById("mc2-dep-" + uId);
    if (qtyEl) qtyEl.textContent = "x" + bt.reserve[uId];
    if (btnEl && bt.reserve[uId] <= 0) {
        btnEl.disabled = true;
        btnEl.classList.remove("active");
        let nxt = window.MY_CASTLE_ARMY.find(function(item) { return (Number(bt.reserve[item.id]) || 0) > 0; });
        if (nxt) window.pilihUnitDeployCastle(nxt.id);
    }
};

window.mulaiDeployCastle = function(e) {
    if (e) e.preventDefault();
    let cx = e.clientX, cy = e.clientY;
    window.terjunkanSatuUnitDiKoordinat(cx, cy);
    clearInterval(window._castleDeployHoldTimer);
    window._castleDeployHoldTimer = setInterval(function() { window.terjunkanSatuUnitDiKoordinat(cx, cy); }, 210);
};

window.stopDeployCastle = function() {
    clearInterval(window._castleDeployHoldTimer);
    window._castleDeployHoldTimer = null;
};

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

    let coinGain = 0, xpGain = 0, trophyDelta = 0;
    if (stars === 0) {
        if (bt.destructionPct > 0) {
            coinGain = Math.min(Math.round(bt.rewardCoin * 0.05), Math.max(15, Math.round(bt.rewardCoin * 0.05 * (bt.destructionPct / 45))));
            xpGain = Math.max(5, Math.round(bt.rewardXp * 0.10));
        }
        trophyDelta = -8;
    } else if (stars === 1) {
        coinGain = Math.round(bt.rewardCoin * 0.45);
        xpGain = Math.round(bt.rewardXp * 0.50);
        trophyDelta = Math.round(bt.trophyGain * 0.4);
    } else if (stars === 2) {
        coinGain = Math.round(bt.rewardCoin * 0.75);
        xpGain = Math.round(bt.rewardXp * 0.75);
        trophyDelta = Math.round(bt.trophyGain * 0.75);
    } else {
        coinGain = bt.rewardCoin;
        xpGain = bt.rewardXp;
        trophyDelta = bt.trophyGain;
    }

    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (lb && lb.myWorldData && lb.myWorldData.castleData) {
        let cd = lb.myWorldData.castleData;
        if (stars > 0) cd.wins++; else cd.losses++;
        cd.trophies = Math.max(0, (Number(cd.trophies) || 0) + trophyDelta);
        if (bt.destructionPct >= 100 && bt.stageKey) {
            if (!Array.isArray(cd.clearedTargets)) cd.clearedTargets = [];
            if (cd.clearedTargets.indexOf(bt.stageKey) === -1) cd.clearedTargets.push(bt.stageKey);
        }
        if (coinGain > 0) { lb.coin = (Number(lb.coin !== undefined ? lb.coin : lb.xpTersedia) || 0) + coinGain; lb.xpTersedia = lb.coin; }
        if (xpGain > 0) { lb.xpTotal = (Number(lb.xpTotal) || 0) + xpGain; lb.xp = lb.xpTotal; }
        window.simpanDataWorldKeServer(lb);
        if (typeof window.perbaruiTampilanSaldoXPPet === "function") window.perbaruiTampilanSaldoXPPet();
        if (typeof window.perbaruiUIHeaderProfilSiswa === "function") window.perbaruiUIHeaderProfilSiswa();
        window.perbaruiBadgeMyWorld();
    }

    bt.resultInfo = { stars: stars, pct: bt.destructionPct, coin: coinGain, xp: xpGain, trophy: trophyDelta };
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld(stars > 0 ? "levelup" : "error");
    window.renderMyCastleUI(false);
};

window.mulaiLoopBattleCastle = function() {
    window.hentikanLoopBattleCastle();
    let bt = window._castleBattle;
    if (!bt) return;
    bt.lastMs = performance.now();

    function applyDmgToBuilding(cur, b, dmgVal) {
        if (!b || b.hp <= 0) return;
        let prev = b.hp;
        b.hp = Math.max(0, b.hp - dmgVal);
        b.flash = 0.14;
        cur.floatTexts.push({ x: b.x + (Math.random() * 14 - 7), y: b.y - b.pxH / 2, txt: "-" + Math.round(dmgVal), col: "#fef08a", life: 0.6 });
        if (prev > 0 && b.hp <= 0) {
            cur.effects.push({ type: "smoke", x: b.x, y: b.y, r: Math.max(22, b.pxW * 0.45), col: "#e2e8f0", life: 0.55, maxLife: 0.55 });
            if (b.type === "town_hall") cur.shakeTime = 0.45;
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

        aliveTroops.forEach(function(t) {
            t.phase += dt * (t.slowTimer > 0 ? 5 : 10);
            t.cooldown = Math.max(0, t.cooldown - dt);
            if (t.lunge > 0) t.lunge = Math.max(0, t.lunge - dt * 4);
            if (t.slowTimer > 0) t.slowTimer = Math.max(0, t.slowTimer - dt);
            let curSpd = t.speedPx * (t.slowTimer > 0 ? 0.5 : 1.0);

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
                    tgt.hp = Math.min(tgt.maxHp, tgt.hp + t.cfg.healAmt);
                    cur.effects.push({ type: "ring", x: tgt.x, y: tgt.y, r: 24, col: "#4ade80", life: 0.35, maxLife: 0.35 });
                    cur.floatTexts.push({ x: tgt.x, y: tgt.y - 20, txt: "+" + t.cfg.healAmt, col: "#4ade80", life: 0.65 });
                }
                return;
            }

            let pool = aliveScore;
            if (t.cfg.pref === "wall") {
                let walls = aliveBldgs.filter(function(b) { return b.type === "cell_wall"; });
                if (walls.length > 0) pool = walls;
            } else if (t.cfg.pref === "defense") {
                let defs = aliveBldgs.filter(function(b) { return b.cfg.tipe === "defense"; });
                if (defs.length > 0) pool = defs;
            }
            if (!t.cfg.isAir && !t.cfg.jumpWall && !t.cfg.isBomber && t.rangePx <= 42) {
                let nearWall = aliveBldgs.find(function(w) { return w.type === "cell_wall" && distEdge(t.x, t.y, w) < 22; });
                if (nearWall) pool = [nearWall];
            }
            if (pool.length === 0) pool = aliveBldgs;
            if (pool.length === 0) return;

            let best = null, bestD = 99999;
            pool.forEach(function(b) { let d = distEdge(t.x, t.y, b); if (d < bestD) { bestD = d; best = b; } });
            if (!best) return;

            t.facingRight = best.x >= t.x;
            let ctrD = Math.max(1, Math.hypot(best.x - t.x, best.y - t.y));
            if (bestD > t.rangePx) {
                t.x += ((best.x - t.x) / ctrD) * curSpd * dt;
                t.y += ((best.y - t.y) / ctrD) * curSpd * dt;
            } else if (t.cooldown <= 0) {
                if (t.cfg.isBomber) {
                    t.hp = 0;
                    cur.shakeTime = 0.28;
                    cur.effects.push({ type: "ring", x: t.x, y: t.y, r: t.splashPx || 56, col: "#c084fc", life: 0.42, maxLife: 0.42 });
                    cur.effects.push({ type: "smoke", x: t.x, y: t.y, r: 40, col: "#e9d5ff", life: 0.5, maxLife: 0.5 });
                    aliveBldgs.forEach(function(b) {
                        if (distEdge(t.x, t.y, b) <= (t.splashPx || 56)) applyDmgToBuilding(cur, b, b.type === "cell_wall" ? t.cfg.dmg * 6 : t.cfg.dmg);
                    });
                    return;
                }
                t.cooldown = t.cfg.rate;
                t.lunge = 1.0;
                if (t.cfg.projCol) {
                    cur.projectiles.push({ from: "troop", targetAir: false, x: t.x, y: t.y - (t.cfg.isAir ? 22 : 6), sx: t.x, sy: t.y - 6, tx: best.x, ty: best.y, targetRef: best, dmg: t.cfg.dmg, col: t.cfg.projCol, pType: t.cfg.projType, splash: t.splashPx, speed: 340, prog: 0 });
                } else {
                    applyDmgToBuilding(cur, best, t.cfg.dmg);
                    cur.effects.push({ type: "ring", x: best.x, y: best.y, r: 15, col: "#fde047", life: 0.22, maxLife: 0.22 });
                }
            }
        });

        aliveTroops = cur.troops.filter(function(t) { return t.hp > 0; });
        aliveBldgs.forEach(function(b) {
            if (b.flash > 0) b.flash = Math.max(0, b.flash - dt);
            if (b.recoil > 0) b.recoil = Math.max(0, b.recoil - dt * 5);

            if (b.cfg.tipe === "support" && b.healAmt > 0) {
                b.cooldown = Math.max(0, b.cooldown - dt);
                if (b.cooldown <= 0) {
                    let healedAny = false;
                    aliveBldgs.forEach(function(o) {
                        if (o.id !== b.id && o.hp > 0 && o.hp < o.maxHp && Math.hypot(o.x - b.x, o.y - b.y) <= b.rangePx) {
                            o.hp = Math.min(o.maxHp, o.hp + b.healAmt);
                            cur.floatTexts.push({ x: o.x, y: o.y - o.pxH / 2, txt: "+" + b.healAmt, col: "#4ade80", life: 0.6 });
                            healedAny = true;
                        }
                    });
                    if (healedAny) { b.cooldown = b.cfg.rate; cur.effects.push({ type: "ring", x: b.x, y: b.y, r: b.rangePx * 0.65, col: "#4ade80", life: 0.45, maxLife: 0.45 }); }
                }
                return;
            }

            if (b.cfg.tipe !== "defense" || b.dmg <= 0) return;
            b.cooldown = Math.max(0, b.cooldown - dt);

            let tMode = b.cfg.targetMode || "both";
            let nearT = null, nearD = b.rangePx;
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
                    cur.effects.push({ type: "ring", x: nearT.x, y: nearT.y, r: 12, col: "#fb923c", life: 0.16, maxLife: 0.16 });
                }
                return;
            }

            if (b.cooldown > 0) return;
            b.cooldown = b.cfg.rate;
            b.recoil = 1.0;

            if (b.cfg.projType === "bolt") {
                nearT.hp = Math.max(0, nearT.hp - b.dmg);
                cur.bolts.push({ x1: b.x, y1: b.y - 16, x2: nearT.x, y2: nearT.y - (nearT.cfg.isAir ? 20 : 6), life: 0.19 });
                cur.effects.push({ type: "ring", x: nearT.x, y: nearT.y, r: 18, col: "#38bdf8", life: 0.22, maxLife: 0.22 });
            } else if (b.cfg.projType === "bite") {
                nearT.hp = Math.max(0, nearT.hp - b.dmg);
                cur.effects.push({ type: "ring", x: nearT.x, y: nearT.y, r: 22, col: "#fb7185", life: 0.25, maxLife: 0.25 });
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
            } else {
                cur.projectiles.push({ from: "def", targetMode: tMode, x: b.x, y: b.y - 14, sx: b.x, sy: b.y - 14, tx: nearT.x, ty: nearT.y, targetRef: nearT, dmg: b.dmg, col: b.cfg.projCol || "#ef4444", pType: b.cfg.projType, splash: b.splashPx, speed: b.cfg.projType === "mortar" ? 215 : (b.cfg.projType === "xbow" ? 420 : 320), prog: 0 });
            }
        });

        for (let i = cur.projectiles.length - 1; i >= 0; i--) {
            let p = cur.projectiles[i];
            if (p.pType !== "mortar" && p.targetRef && p.targetRef.hp > 0) { p.tx = p.targetRef.x; p.ty = p.targetRef.y; }
            let dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy);
            let totalD = Math.max(1, Math.hypot(p.tx - p.sx, p.ty - p.sy));
            p.prog = Math.min(1, 1 - (d / totalD));

            if (d <= p.speed * dt + 8) {
                if (p.from === "troop") {
                    if (p.splash > 0) {
                        cur.buildings.forEach(function(b) { if (b.hp > 0 && distEdge(p.tx, p.ty, b) <= p.splash) applyDmgToBuilding(cur, b, p.dmg); });
                    } else if (p.targetRef && p.targetRef.hp > 0) {
                        applyDmgToBuilding(cur, p.targetRef, p.dmg);
                    }
                } else {
                    if (p.splash > 0) {
                        cur.troops.forEach(function(t) {
                            if (t.hp <= 0) return;
                            if (p.targetMode === "ground" && t.cfg.isAir) return;
                            if (p.targetMode === "air" && !t.cfg.isAir) return;
                            if (Math.hypot(t.x - p.tx, t.y - p.ty) <= p.splash) t.hp = Math.max(0, t.hp - p.dmg);
                        });
                    } else if (p.targetRef && p.targetRef.hp > 0) {
                        p.targetRef.hp = Math.max(0, p.targetRef.hp - p.dmg);
                    }
                }
                cur.effects.push({ type: "ring", x: p.tx, y: p.ty, r: p.splash || 16, col: p.col, life: 0.28, maxLife: 0.28 });
                cur.projectiles.splice(i, 1);
            } else {
                p.x += (dx / d) * p.speed * dt;
                p.y += (dy / d) * p.speed * dt;
            }
        }
        for (let k = cur.bolts.length - 1; k >= 0; k--) { cur.bolts[k].life -= dt; if (cur.bolts[k].life <= 0) cur.bolts.splice(k, 1); }
        for (let j = cur.effects.length - 1; j >= 0; j--) { cur.effects[j].life -= dt; if (cur.effects[j].life <= 0) cur.effects.splice(j, 1); }
        for (let f = cur.floatTexts.length - 1; f >= 0; f--) { cur.floatTexts[f].life -= dt; cur.floatTexts[f].y -= dt * 24; if (cur.floatTexts[f].life <= 0) cur.floatTexts.splice(f, 1); }

        let destroyedScore = cur.buildings.filter(function(b) { return b.type !== "cell_wall" && b.hp <= 0; }).length;
        cur.destructionPct = Math.min(100, Math.round((destroyedScore / Math.max(1, cur.totalScoreBuildings)) * 100));
        let thB = cur.buildings.find(function(b) { return b.type === "town_hall"; });
        cur.thDestroyed = Boolean(thB && thB.hp <= 0);
        cur.stars = (cur.destructionPct >= 100) ? 3 : ((cur.destructionPct >= 50 ? 1 : 0) + (cur.thDestroyed ? 1 : 0));

        let pctEl = document.getElementById("mc2-hud-pct");
        let timeEl = document.getElementById("mc2-hud-time");
        if (pctEl) pctEl.textContent = "💥 " + cur.destructionPct + "% • " + "★".repeat(cur.stars) + "☆".repeat(3 - cur.stars);
        if (timeEl) timeEl.textContent = "⏱️ " + Math.ceil(cur.timeLeft) + "d";

        window.gambarKanvasPerangCastleV5(cur);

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

window.gambarKanvasPerangCastleV5 = function(bt) {
    let cvs = document.getElementById("mc2-battle-canvas");
    if (!cvs) return;
    let ctx = cvs.getContext("2d");
    let thm = bt.targetTheme || window.MY_CASTLE_THEMES[0];

    ctx.save();
    if (bt.shakeTime > 0) ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);

    let grad = ctx.createRadialGradient(500, 400, 70, 500, 400, 620);
    grad.addColorStop(0, thm.bg1); grad.addColorStop(0.65, thm.bg2); grad.addColorStop(1, thm.bg3);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1000, 800);

    ctx.strokeStyle = thm.gridLine || "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1;
    for (let x = 20; x < 1000; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 800); ctx.stroke(); }
    for (let y = 20; y < 800; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1000, y); ctx.stroke(); }

    if (bt.redFlash > 0) {
        ctx.fillStyle = "rgba(239,68,68,0.22)";
        bt.buildings.forEach(function(b) { if (b.hp > 0) ctx.fillRect(b.x - b.pxW / 2 - 24, b.y - b.pxH / 2 - 24, b.pxW + 48, b.pxH + 48); });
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
            let b = item.obj;
            let dw = b.pxW * 1.12, dh = b.pxH * 1.12;
            let sc = 1 + (b.recoil || 0) * 0.1;
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.scale(sc, 2 - sc);
            if (b.sprite && b.sprite.complete && b.sprite.naturalWidth > 0) ctx.drawImage(b.sprite, -dw / 2, -dh / 2, dw, dh);
            ctx.restore();

            if (b.flash > 0) {
                ctx.fillStyle = "rgba(239,68,68,0.35)";
                ctx.beginPath(); ctx.arc(b.x, b.y, Math.max(12, b.pxW * 0.38), 0, Math.PI * 2); ctx.fill();
            }
            if (b.hp < b.maxHp) {
                let bw = Math.max(20, b.pxW * 0.68), pct = b.hp / b.maxHp;
                ctx.fillStyle = "#0f172a"; ctx.fillRect(b.x - bw / 2, b.y - b.pxH / 2 - 7, bw, 5);
                ctx.fillStyle = pct > 0.45 ? "#22c55e" : "#ef4444"; ctx.fillRect(b.x - bw / 2 + 1, b.y - b.pxH / 2 - 6, (bw - 2) * pct, 3);
            }
        } else {
            let t = item.obj;
            let bob = Math.abs(Math.sin(t.phase)) * 3.5;
            let lungeX = (t.lunge || 0) * (t.facingRight ? 5 : -5);
            let sz = t.cfg.space >= 6 ? 42 : (t.cfg.space >= 3 ? 34 : 28);

            ctx.fillStyle = "rgba(15,23,42,0.28)";
            ctx.beginPath(); ctx.ellipse(t.x, t.y + sz * 0.34, sz * 0.28, 4, 0, 0, Math.PI * 2); ctx.fill();

            ctx.save();
            ctx.translate(t.x + lungeX, t.y - bob);
            if (!t.facingRight) ctx.scale(-1, 1);
            if (t.sprite && t.sprite.complete && t.sprite.naturalWidth > 0) ctx.drawImage(t.sprite, -sz / 2, -sz / 2, sz, sz * 1.05);
            ctx.restore();

            let pct = t.hp / t.maxHp;
            ctx.fillStyle = "#0f172a"; ctx.fillRect(t.x - 12, t.y - sz / 2 - 7, 24, 4);
            ctx.fillStyle = t.slowTimer > 0 ? "#fde047" : "#38bdf8"; ctx.fillRect(t.x - 11, t.y - sz / 2 - 6, 22 * pct, 2);
        }
    });

    airTroops.forEach(function(t) {
        let hover = Math.sin(t.phase * 0.7) * 4;
        let sz = t.cfg.space >= 8 ? 48 : (t.cfg.space >= 5 ? 40 : 32);

        ctx.fillStyle = "rgba(15,23,42,0.25)";
        ctx.beginPath(); ctx.ellipse(t.x, t.y + 12, sz * 0.3, 5, 0, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.translate(t.x, t.y - 22 - hover);
        if (!t.facingRight) ctx.scale(-1, 1);
        if (t.sprite && t.sprite.complete && t.sprite.naturalWidth > 0) ctx.drawImage(t.sprite, -sz / 2, -sz / 2, sz, sz * 1.05);
        ctx.restore();

        let pct = t.hp / t.maxHp;
        ctx.fillStyle = "#0f172a"; ctx.fillRect(t.x - 13, t.y - 22 - sz / 2 - 8, 26, 4.5);
        ctx.fillStyle = t.slowTimer > 0 ? "#fde047" : "#f472b6"; ctx.fillRect(t.x - 12, t.y - 22 - sz / 2 - 7, 24 * pct, 2.5);
    });

    bt.beams.forEach(function(bm) {
        ctx.strokeStyle = "rgba(251,146,60,0.75)"; ctx.lineWidth = bm.width + 3;
        ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
        ctx.strokeStyle = "#fef08a"; ctx.lineWidth = bm.width * 0.55;
        ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
    });

    bt.projectiles.forEach(function(p) {
        let arcY = p.pType === "mortar" ? (Math.sin(p.prog * Math.PI) * 62) : 0;
        if (arcY > 2) { ctx.fillStyle = "rgba(15,23,42,0.26)"; ctx.beginPath(); ctx.ellipse(p.x, p.y, 6, 3, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = p.col || "#fde047"; ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y - arcY, p.pType === "mortar" ? 7 : (p.pType === "rocket" ? 6 : (p.pType === "fire" ? 5.5 : 3.8)), 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
    });

    bt.bolts.forEach(function(b) {
        let m1x = b.x1 + (b.x2 - b.x1) * 0.35 + (Math.random() - 0.5) * 18;
        let m1y = b.y1 + (b.y2 - b.y1) * 0.35 + (Math.random() - 0.5) * 18;
        let m2x = b.x1 + (b.x2 - b.x1) * 0.70 + (Math.random() - 0.5) * 18;
        let m2y = b.y1 + (b.y2 - b.y1) * 0.70 + (Math.random() - 0.5) * 18;
        ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(m1x, m1y); ctx.lineTo(m2x, m2y); ctx.lineTo(b.x2, b.y2); ctx.stroke();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(m1x, m1y); ctx.lineTo(m2x, m2y); ctx.lineTo(b.x2, b.y2); ctx.stroke();
    });

    bt.effects.forEach(function(ef) {
        let prog = 1 - (ef.life / Math.max(0.01, ef.maxLife));
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - prog);
        if (ef.type === "smoke") {
            ctx.fillStyle = ef.col; ctx.beginPath(); ctx.arc(ef.x, ef.y - prog * 20, ef.r * (0.4 + prog * 0.85), 0, Math.PI * 2); ctx.fill();
        } else {
            ctx.strokeStyle = ef.col; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(ef.x, ef.y, ef.r * (0.3 + prog * 0.9), 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
    });

    ctx.font = "900 11px Poppins, sans-serif";
    ctx.textAlign = "center";
    bt.floatTexts.forEach(function(ft) {
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, ft.life * 2));
        ctx.fillStyle = "#0f172a"; ctx.fillText(ft.txt, ft.x + 1, ft.y + 1);
        ctx.fillStyle = ft.col; ctx.fillText(ft.txt, ft.x, ft.y);
        ctx.restore();
    });

    ctx.restore();
};

// =========================================================================
// 8. PORTAL MY CASTLE DI TENGAH PETA MY WORLD & TOMBOL ADMIN PENGATURAN SISWA
// =========================================================================
(function pasangPortalTengahDanTombolAdminV5() {
    let centerDoorX = 53.5, centerDoorY = 52.5, centerExitX = 53.5, centerExitY = 57.5;

    if (Array.isArray(window.MY_WORLD_ZONES)) {
        let zExist = window.MY_WORLD_ZONES.find(function(z) { return z.id === "castle"; });
        if (zExist) {
            zExist.doorX = centerDoorX; zExist.doorY = centerDoorY;
            zExist.exitX = centerExitX; zExist.exitY = centerExitY;
        } else {
            window.MY_WORLD_ZONES.push({
                id: "castle", nama: "Portal Perang (My Castle)", labelSingkat: "🏰 My Castle",
                doorX: centerDoorX, doorY: centerDoorY, exitX: centerExitX, exitY: centerExitY
            });
        }
    }

    let origUI = window.pasangUIStardewMinimapDanAnalog;
    if (typeof origUI === "function" && !origUI._castleV5CenterHooked) {
        window.pasangUIStardewMinimapDanAnalog = function() {
            origUI.apply(this, arguments);
            let fac = document.getElementById("ow-facilities-layer");
            if (fac) {
                let btnC = document.getElementById("world-zone-castle");
                if (!btnC) {
                    btnC = document.createElement("button");
                    btnC.type = "button";
                    btnC.id = "world-zone-castle";
                    btnC.className = "world-zone-btn ow-castle-portal-btn";
                    btnC.title = "Portal Menuju My Castle (Perang Bio-Mutant)";
                    btnC.onclick = function(e) { e.stopPropagation(); window.arahkanAvatarKeZona("castle"); };
                    btnC.innerHTML =
                        '<span style="font-size:32px; line-height:1; z-index:2;">🏰</span>' +
                        '<span style="font-size:10px; font-weight:900; color:#ffffff; text-shadow:0 1px 4px #000; z-index:2; margin-top:2px;">My Castle</span>';
                    fac.appendChild(btnC);
                }
                btnC.style.left = centerDoorX + "%";
                btnC.style.top = centerDoorY + "%";
            }

            let mm = document.getElementById("myworld-ml-minimap");
            if (mm) {
                let dot = mm.querySelector(".d-cas");
                if (!dot) {
                    dot = document.createElement("span");
                    dot.className = "ow-ml-dot d-cas";
                    dot.textContent = "🏰";
                    mm.insertBefore(dot, document.getElementById("ow-ml-viewport-rect"));
                }
                dot.style.left = centerDoorX + "%";
                dot.style.top = centerDoorY + "%";
            }
        };
        window.pasangUIStardewMinimapDanAnalog._castleV5CenterHooked = true;
    }

    let origMasuk = window.masukKeZonaMyWorld;
    if (typeof origMasuk === "function" && !origMasuk._castleV5CenterHooked) {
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
        window.masukKeZonaMyWorld._castleV5CenterHooked = true;
    }

    window.sisipkanTombolATPDiModalPengaturanSiswa = function() {
        if (!window.apakahAdminCastle()) return;
        let modals = document.querySelectorAll(".modal-overlay");
        modals.forEach(function(m) {
            if (!m || m.id === "modal-my-castle") return;
            let head = m.querySelector(".modal-header");
            let body = m.querySelector(".modal-body");
            if (!head || !body) return;
            if (head.textContent.indexOf("Pengaturan Data Siswa") === -1) return;
            if (body.querySelector("#btn-admin-open-castle-atp")) return;

            let bar = document.createElement("div");
            bar.style.cssText = "display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; background:linear-gradient(135deg,#ecfdf5,#d1fae5); border:2px solid #10b981; border-radius:10px; padding:10px 12px; margin:0 0 12px 0;";
            bar.innerHTML =
                '<div>' +
                    '<div style="font-size:12.5px; font-weight:900; color:#065f46;">🧬 Manajemen Energi ATP (My Castle)</div>' +
                    '<div style="font-size:11px; color:#047857;">Cek bukti GoPay di Google Drive &amp; tambahkan saldo ATP siswa secara manual.</div>' +
                '</div>' +
                '<button type="button" id="btn-admin-open-castle-atp" class="btn-action" style="background:linear-gradient(135deg,#0284c7,#0369a1); color:#ffffff; width:auto; padding:8px 14px; font-size:12px; font-weight:800; border-radius:9px;">💳 Kelola &amp; Tambah ATP</button>';

            let btn = bar.querySelector("#btn-admin-open-castle-atp");
            btn.onclick = function() {
                let selUser = "";
                let selects = body.querySelectorAll("select");
                for (let i = 0; i < selects.length; i++) {
                    let v = selects[i].value;
                    if (v && v !== "Semua" && window.leaderboardSiswaData && window.leaderboardSiswaData[v]) {
                        selUser = v;
                        break;
                    }
                }
                window.bukaPanelAdminTopupATP(selUser);
            };

            body.insertBefore(bar, body.firstChild);
        });
    };

    if (typeof window.bukaModal === "function" && !window.bukaModal._castleAdminAtpHooked) {
        let origBukaM = window.bukaModal;
        window.bukaModal = function() {
            let res = origBukaM.apply(this, arguments);
            setTimeout(window.sisipkanTombolATPDiModalPengaturanSiswa, 80);
            return res;
        };
        window.bukaModal._castleAdminAtpHooked = true;
    }

    document.addEventListener("DOMContentLoaded", function() { setTimeout(window.sisipkanTombolATPDiModalPengaturanSiswa, 1000); });
    document.addEventListener("click", function() { setTimeout(window.sisipkanTombolATPDiModalPengaturanSiswa, 120); });
})();

// =========================================================================
// 9. EKSPANSI V6: EKONOMI FOTON, PENAMPUNG FOTON, SHOP FOTON (COIN & ATP),
//    LEADERBOARD MY CASTLE DI PANEL ATAS MY WORLD, VISIT CASTLE, & RAID 75%
// =========================================================================

// --- A. 9 LENCANA TROFI MY CASTLE (SIAP DIHUBUNGKAN KE BORDER EKSKLUSIF) ---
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

window.dapatkanLencanaTrofiCastle = function(trophies) {
    let tr = Math.max(0, Number(trophies) || 0);
    let chosen = window.MY_CASTLE_LEAGUES[0];
    for (let i = 0; i < window.MY_CASTLE_LEAGUES.length; i++) {
        if (tr >= window.MY_CASTLE_LEAGUES[i].minTrophy) chosen = window.MY_CASTLE_LEAGUES[i];
    }
    return chosen;
};

// --- B. KONFIG SHOP FOTON (1 FOTON = 2 COIN | 10 ATP = 5.000 FOTON | 100 ATP = 70.000 FOTON) ---
window.MY_CASTLE_PHOTON_COIN_RATE = 2; // 1 Foton = 2 Coin
window.MY_CASTLE_PHOTON_ATP_PACKS = [
    { id: "ph_atp_10",  atp: 10,  photon: 5000,   tag: "" },
    { id: "ph_atp_20",  atp: 20,  photon: 10000,  tag: "" },
    { id: "ph_atp_50",  atp: 50,  photon: 25000,  tag: "Populer" },
    { id: "ph_atp_100", atp: 100, photon: 70000,  tag: "Bonus +40%!" },
    { id: "ph_atp_200", atp: 200, photon: 140000, tag: "Bonus +40%!" },
    { id: "ph_atp_500", atp: 500, photon: 350000, tag: "Kaisar +40%!" }
];

// --- C. TAMBAH BANGUNAN PENAMPUNG FOTON (3x3) & KONVERSI HARGA KE FOTON ---
window.MY_CASTLE_BUILDINGS.photon_storage = {
    id: "photon_storage", nama: "Penampung Foton", tipe: "storage", targetMode: "none", w: 3, h: 3,
    baseHp: 420, hpStep: 190, dmg: 0, range: 0, rate: 0,
    capByLv: [0, 15000, 35000, 75000, 150000, 280000, 450000, 700000, 1000000, 1400000, 2000000],
    buildCoin: 1200, buildPhoton: 600,
    upCoins:   [0, 2000, 5000, 12000, 26000, 52000, 96000, 170000, 300000, 520000],
    upPhotons: [0, 1000, 2500, 6000,  13000, 26000, 48000, 85000,  150000, 260000],
    upSecs:    [0, 1800, 5400, 14400, 28800, 43200, 64800, 86400,  129600, 172800],
    upAtp:     [0, 40,   85,   150,   240,   350,   480,   640,    820,    1050],
    maxLv: 10, minTh: 1,
    ket: "Tabung penyimpan cahaya Foton (3×3). Semakin tinggi levelnya, semakin banyak Foton yang bisa ditampung!"
};

// Konversi otomatis seluruh harga bangunan, pasukan, & tema menjadi Foton (1 Foton = 2 Coin)
(function konversiKatalogCastleKeFotonV6() {
    Object.keys(window.MY_CASTLE_BUILDINGS).forEach(function(k) {
        let b = window.MY_CASTLE_BUILDINGS[k];
        if (typeof b.buildPhoton !== "number") {
            b.buildPhoton = Math.round((Number(b.buildCoin) || 0) / 2);
        }
        if (!Array.isArray(b.upPhotons) && Array.isArray(b.upCoins)) {
            b.upPhotons = b.upCoins.map(function(c) { return Math.round((Number(c) || 0) / 2); });
        }
    });

    (window.MY_CASTLE_ARMY || []).forEach(function(u) {
        u.costPhoton = Math.max(40, Math.round((Number(u.cost) || 100) / 2));
    });

    (window.MY_CASTLE_THEMES || []).forEach(function(t) {
        t.photon = t.coin > 0 ? Math.round(t.coin / 2) : 0; // 5.000.000 Coin = 2.500.000 Foton
    });

    // Simpanan Foton di 10 Benteng AI (Rampasan Maks. = 75% dari storedPhoton!)
    let aiStored = [1600, 4000, 8500, 16000, 30000, 52000, 85000, 130000, 210000, 360000];
    (window.MY_CASTLE_AI_STAGES || []).forEach(function(st, idx) {
        st.storedPhoton = aiStored[idx] || 5000;
        if (!st.buildings.some(function(b) { return b.type === "photon_storage"; })) {
            st.buildings.push({ type: "photon_storage", gx: 23, gy: 24, level: Math.max(1, st.thLv) });
        }
    });
})();

// --- D. BATAS MAKSIMAL SELURUH BANGUNAN BERDASARKAN LEVEL TH (1 - 10) ---
window.MY_CASTLE_MAX_BY_TH = {
    town_hall:      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    barracks:       [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    photon_storage: [1, 1, 2, 2, 3, 3, 4, 4, 4, 4],
    army_camp:      [1, 1, 2, 2, 2, 3, 3, 3, 4, 4],
    root_cannon:    [1, 2, 2, 3, 3, 4, 4, 5, 5, 6],
    cactus_tower:   [1, 2, 2, 3, 3, 4, 4, 5, 5, 6], // TH 3 maks 2 -> TH 4 maks 3
    spore_mortar:   [1, 1, 1, 2, 2, 2, 3, 3, 4, 4],
    spore_aa:       [0, 1, 1, 2, 2, 2, 3, 3, 4, 4],
    venus_trap:     [0, 1, 1, 2, 2, 3, 3, 4, 4, 5],
    eel_tesla:      [0, 0, 1, 1, 2, 2, 3, 3, 4, 5],
    pollen_air:     [0, 0, 0, 1, 1, 1, 2, 2, 2, 3],
    healing_spring: [0, 0, 0, 0, 1, 1, 1, 2, 2, 2],
    sun_beam:       [0, 0, 0, 0, 0, 1, 1, 2, 2, 3],
    bio_xbow:       [0, 0, 0, 0, 0, 0, 0, 1, 2, 3],
    cell_wall:      [25, 50, 75, 100, 130, 165, 200, 235, 270, 300]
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
        if (arr[nextTh - 1] > curMax) {
            return { nextTh: nextTh, nextMax: arr[nextTh - 1] };
        }
    }
    return null;
};

// Kapasitas Maksimal Foton (Base Town Hall + Semua Penampung Foton)
window.hitungKapasitasFotonCastle = function(cd) {
    if (!cd) return 20000;
    let th = (cd.buildings || []).find(function(b) { return b.type === "town_hall"; });
    let thLv = th ? (Number(th.level) || 1) : (Number(cd.thLevel) || 1);
    let baseThCap = [0, 5000, 10000, 18000, 30000, 50000, 75000, 100000, 125000, 150000, 200000][Math.min(10, thLv)] || 5000;
    let stCfg = window.MY_CASTLE_BUILDINGS.photon_storage;
    let totalStorages = (cd.buildings || []).filter(function(b) { return b.type === "photon_storage"; }).reduce(function(sum, b) {
        let lv = Math.max(1, Math.min(10, Number(b.level) || 1));
        return sum + (stCfg.capByLv[lv] || 15000);
    }, 0);
    return baseThCap + totalStorages;
};

// --- E. SVG 5-TIER UNTUK PENAMPUNG FOTON ---
(function bungkusSVGPenampungFotonV6() {
    let origSvgBldg = window.bangunSVGBangunanCastle;
    window.bangunSVGBangunanCastle = function(type, level, sizePx, conn) {
        if (type !== "photon_storage") return origSvgBldg(type, level, sizePx, conn);
        let sz = sizePx || 64;
        let lv = Math.max(1, Math.min(10, Number(level) || 1));
        let tier = Math.ceil(lv / 2);
        let frameCol = tier >= 5 ? "#0f172a" : (tier >= 4 ? "#4c1d95" : (tier >= 3 ? "#b91c1c" : (tier >= 2 ? "#475569" : "#92400e")));
        let trimCol  = tier >= 4 ? "#facc15" : (tier >= 2 ? "#cbd5e1" : "#f59e0b");
        let orbCol   = tier >= 5 ? "#67e8f9" : (tier >= 3 ? "#fde047" : "#facc15");
        let aura = tier >= 3 ? ('<circle cx="50" cy="48" r="44" fill="' + (tier >= 5 ? 'rgba(103,232,249,0.26)' : 'rgba(250,204,21,0.22)') + '"/>') : "";
        let inner =
            aura +
            '<ellipse cx="50" cy="86" rx="38" ry="9" fill="rgba(15,23,42,0.3)"/>' +
            '<rect x="18" y="64" width="64" height="20" rx="6" fill="' + frameCol + '" stroke="' + trimCol + '" stroke-width="3"/>' +
            '<rect x="24" y="24" width="52" height="44" rx="18" fill="rgba(254,249,195,0.35)" stroke="' + trimCol + '" stroke-width="3.5"/>' +
            '<ellipse cx="50" cy="48" rx="19" ry="17" fill="' + orbCol + '" stroke="#ffffff" stroke-width="2.5"/>' +
            '<circle cx="44" cy="42" r="5" fill="#ffffff" opacity="0.85"/>' +
            '<path d="M22,26 L78,26" stroke="' + frameCol + '" stroke-width="7" stroke-linecap="round"/>' +
            '<polygon points="50,6 42,20 58,20" fill="' + orbCol + '" stroke="' + frameCol + '" stroke-width="2"/>' +
            (tier >= 2 ? '<line x1="34" y1="26" x2="34" y2="66" stroke="' + trimCol + '" stroke-width="2.5"/><line x1="66" y1="26" x2="66" y2="66" stroke="' + trimCol + '" stroke-width="2.5"/>' : '');
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="' + sz + '" height="' + sz + '">' + inner + '</svg>';
    };
})();

// --- F. STRUKTUR DATA FOTON + AKTIVASI + AUTO-PLACE PENAMPUNG FOTON ---
(function bungkusStrukturCastleFotonV6() {
    let origStruct = window.pastikanStrukturCastleData;
    window.pastikanStrukturCastleData = function(wd) {
        let cd = origStruct(wd);
        if (!cd) return null;
        let isAdm = window.apakahAdminCastle();

        if (isAdm) {
            cd.atp = window.MY_CASTLE_ADMIN_ATP;
            if (typeof cd.photon !== "number" || cd.photon < 5000000) cd.photon = 9999999;
        } else if (typeof cd.photon !== "number" || isNaN(cd.photon)) {
            cd.photon = 3500; // Modal awal Foton siswa saat pertama mengaktifkan My Castle
        }
        if (typeof cd.shieldUntil !== "number") cd.shieldUntil = 0;

        if (!cd.buildings.some(function(b) { return b.type === "photon_storage"; })) {
            let slotPs = window.cariSlotKosongGrid50x40(cd.buildings, 3, 3, 23, 24);
            if (slotPs) cd.buildings.push({ uid: "ps1", type: "photon_storage", gx: slotPs.gx, gy: slotPs.gy, level: 1 });
        }
        return cd;
    };
})();

window.castleVisitTargetKey = "";
window.castleReturnToLeaderboard = false;

window.gunakanFotonCastle = function(biayaFoton, keterangan) {
    let uName = sessionStorage.getItem("username");
    let lb = window.pastikanDataV9Expansion(uName);
    if (!lb) return false;
    let cd = lb.myWorldData.castleData;
    let need = Math.max(0, Math.round(Number(biayaFoton) || 0));
    let cur = Math.max(0, Math.round(Number(cd.photon) || 0));

    if (cur < need) {
        let kurang = need - cur;
        window._castleShortagePhoton = kurang;
        window.bukaDrawerCastle("photon_shop");
        window.tampilkanToastCastle("☀️ Foton kurang " + kurang.toLocaleString("id-ID") + "! Beli Foton dulu dengan Coin atau ATP.");
        return false;
    }

    if (!window.apakahAdminCastle()) {
        cd.photon = Math.max(0, cur - need);
    }
    return true;
};

// --- G. SHOP FOTON (BELI PAKAI COIN 1:2 ATAU BELI PAKAI ATP) ---
window.beliFotonDenganCoin = function(jumlahFoton) {
    let uName = sessionStorage.getItem("username");
    let lb = window.pastikanDataV9Expansion(uName);
    if (!lb) return;
    let cd = lb.myWorldData.castleData;

    let maxCap = window.hitungKapasitasFotonCastle(cd);
    let curFoton = Math.max(0, Math.round(Number(cd.photon) || 0));
    let ruang = Math.max(0, maxCap - curFoton);

    if (ruang <= 0) {
        return alert("☀️ Penampung Foton kamu sudah penuh (" + curFoton.toLocaleString("id-ID") + " / " + maxCap.toLocaleString("id-ID") + ")!\nUpgrade atau bangun Penampung Foton baru untuk memperbesar kapasitas.");
    }

    let qty = Math.min(ruang, Math.max(1, Math.round(Number(jumlahFoton) || 0)));
    let coinCost = qty * window.MY_CASTLE_PHOTON_COIN_RATE;
    let saldoCoin = (typeof window.ambilCoinSiswa === "function") ? window.ambilCoinSiswa(uName) : 0;

    if (saldoCoin < coinCost) {
        let maxBisaBeli = Math.floor(saldoCoin / window.MY_CASTLE_PHOTON_COIN_RATE);
        return alert("⚠️ Coin tidak cukup!\nUntuk membeli " + qty.toLocaleString("id-ID") + " Foton dibutuhkan 🪙 " + coinCost.toLocaleString("id-ID") + " Coin.\nSaldo Coin kamu: " + saldoCoin.toLocaleString("id-ID") + " (Maks. bisa beli " + maxBisaBeli.toLocaleString("id-ID") + " Foton).");
    }

    if (typeof window.gunakanCoinSiswa === "function" && window.gunakanCoinSiswa(coinCost, "beli_foton_" + qty, true)) {
        cd.photon = curFoton + qty;
        window.simpanDataWorldKeServer(lb);
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("coin");
        window.perbaruiBadgeMyWorld();
        window.renderMyCastleUI(true);
        window.tampilkanToastCastle("☀️ Berhasil membeli +" + qty.toLocaleString("id-ID") + " Foton (−🪙 " + coinCost.toLocaleString("id-ID") + " Coin)!");
    }
};

window.beliFotonCustomCoin = function() {
    let inp = document.getElementById("mc2-inp-custom-foton");
    if (!inp) return;
    let val = parseInt(inp.value, 10);
    if (isNaN(val) || val <= 0) return alert("⚠️ Masukkan jumlah Foton yang ingin dibeli!");
    window.beliFotonDenganCoin(val);
};

window.beliFotonDenganATP = function(packId) {
    let pk = window.MY_CASTLE_PHOTON_ATP_PACKS.find(function(x) { return x.id === packId; });
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!pk || !lb) return;
    let cd = lb.myWorldData.castleData;
    let curAtp = Number(cd.atp) || 0;

    if (curAtp < pk.atp) {
        if (confirm("🧬 Saldo ATP tidak cukup (Butuh " + pk.atp + " ATP, Saldo " + curAtp.toLocaleString("id-ID") + " ATP).\n\nBuka Top-Up ATP via GoPay?")) {
            window.bukaDrawerCastle("topup");
        }
        return;
    }

    let maxCap = window.hitungKapasitasFotonCastle(cd);
    let curFoton = Math.max(0, Math.round(Number(cd.photon) || 0));
    let noteOver = (curFoton + pk.photon > maxCap) ? "\n(Paket ATP dapat melampaui kapasitas gudang sementara!)" : "";
    if (!confirm("Tukar " + pk.atp + " ATP dengan ☀️ " + pk.photon.toLocaleString("id-ID") + " Foton?" + noteOver)) return;

    if (!window.apakahAdminCastle()) cd.atp = Math.max(0, curAtp - pk.atp);
    cd.photon = curFoton + pk.photon;
    window.simpanDataWorldKeServer(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    window.renderMyCastleUI(true);
    window.tampilkanToastCastle("☀️ Berhasil menukar " + pk.atp + " ATP ➔ +" + pk.photon.toLocaleString("id-ID") + " Foton!");
};

// --- H. OVERRIDE SEMUA PEMBELIAN DI MY CASTLE MENGGUNAKAN FOTON ---
window.bangunPertahananCastle = function(type, qtyReq) {
    let cfg = window.MY_CASTLE_BUILDINGS[type];
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!cfg || !lb) return;
    let cd = lb.myWorldData.castleData;
    let qty = Math.max(1, parseInt(qtyReq, 10) || 1);

    if (cd.thLevel < (cfg.minTh || 1)) return;
    let count = cd.buildings.filter(function(b) { return b.type === type; }).length;
    let maxC = window.hitungMaxBangunanCastle(type, cd.thLevel);
    qty = Math.min(qty, Math.max(0, maxC - count));
    if (qty <= 0) return;

    let sz = window.ambilUkuranBangunanCastle(type);
    let tempList = cd.buildings.slice();
    let slots = [];
    for (let i = 0; i < qty; i++) {
        let s = window.cariSlotKosongGrid50x40(tempList, sz.w, sz.h, 23, 18);
        if (!s) break;
        slots.push(s);
        tempList.push({ uid: "tmp_" + i, type: type, gx: s.gx, gy: s.gy, level: 1 });
    }
    if (slots.length === 0) return alert("⚠️ Grid 50×40 tidak punya ruang kosong sebesar " + sz.w + "×" + sz.h + " petak!");

    let totalPhoton = (Number(cfg.buildPhoton) || 0) * slots.length;
    if (!window.gunakanFotonCastle(totalPhoton, "build_" + type)) return;

    let lastUid = "";
    slots.forEach(function(s, idx) {
        let uid = "b_" + Date.now() + "_" + idx + "_" + Math.floor(Math.random() * 999);
        cd.buildings.push({ uid: uid, type: type, gx: s.gx, gy: s.gy, level: 1 });
        lastUid = uid;
    });
    window.selectedCastleBldgUid = lastUid;
    window.selectedCastleWallRowUids = [];
    window.simpanDataWorldKeServer(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    window.renderMyCastleUI(true);
    window.tampilkanToastCastle("🔨 " + slots.length + "× " + cfg.nama + " dibangun (−☀️" + totalPhoton.toLocaleString("id-ID") + ")!");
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
        let maxBuilders = Number(cd.builderCount) || 2;
        let busy = cd.buildings.filter(function(x) { return Boolean(x && x.upgrading); }).length;
        if (busy >= maxBuilders) return alert("⚠️ Semua Tukang (" + busy + "/" + maxBuilders + ") sedang sibuk!");
    }

    let upPhoton = (cfg.upPhotons && cfg.upPhotons[b.level]) ? cfg.upPhotons[b.level] : 1000;
    if (!window.gunakanFotonCastle(upPhoton, "up_" + b.type)) return;

    if (upSec <= 0) {
        b.level++;
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
        window.tampilkanToastCastle("⬆️ " + cfg.nama + " naik ke Lv." + b.level + "!");
    } else {
        let now = Date.now();
        b.upgrading = { startAt: now, endAt: now + (upSec * 1000), targetLv: b.level + 1 };
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("click");
        window.tampilkanToastCastle("🔨 Upgrade " + cfg.nama + " ke Lv." + (b.level + 1) + " dimulai!");
    }
    window.simpanDataWorldKeServer(lb);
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

    let totalPhoton = targets.reduce(function(sum, b) {
        return sum + ((wallCfg.upPhotons && wallCfg.upPhotons[b.level]) ? wallCfg.upPhotons[b.level] : 500);
    }, 0);
    if (!window.gunakanFotonCastle(totalPhoton, "up_wall_row")) return;

    targets.forEach(function(b) { b.level++; });
    window.simpanDataWorldKeServer(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    window.renderMyCastleUI(true);
    window.tampilkanToastCastle("🧱 " + targets.length + " Pagar di-upgrade (−☀️" + totalPhoton.toLocaleString("id-ID") + ")!");
};

window.latihPasukanCastle = function(unitId, count) {
    let u = window.MY_CASTLE_ARMY.find(function(x) { return x.id === unitId; });
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!u || !lb) return;
    let cd = lb.myWorldData.castleData;
    if (cd.barracksLevel < u.reqBarracks) return;

    let maxCap = window.hitungKapasitasKampCastle(cd);
    let usedCap = window.hitungSlotTerpakaiCastle(cd);
    if (usedCap + u.space * (count || 1) > maxCap) {
        return alert("⚠️ Kamp Pasukan penuh (" + usedCap + "/" + maxCap + " Slot)! Bangun atau Upgrade Kamp Pasukan.");
    }

    let totalPhoton = (Number(u.costPhoton) || 60) * (count || 1);
    if (!window.gunakanFotonCastle(totalPhoton, "train_" + unitId)) return;

    cd.army[unitId] = (Number(cd.army[unitId]) || 0) + (count || 1);
    window.simpanDataWorldKeServer(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("click");
    window.renderMyCastleUI(true);
};

window.beliAtauPakaiTemaCastle = function(themeId, bayarPakai) {
    let t = window.ambilTemaCastleAktif(themeId);
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!t || !lb) return;
    let cd = lb.myWorldData.castleData;
    if (!Array.isArray(cd.ownedThemes)) cd.ownedThemes = ["default"];

    if (cd.ownedThemes.indexOf(themeId) !== -1) {
        cd.activeTheme = themeId;
        window.simpanDataWorldKeServer(lb);
        window.renderMyCastleUI(true);
        window.tampilkanToastCastle("🎨 Tema " + t.nama + " dipasang!");
        return;
    }

    if (bayarPakai === "atp") {
        let curAtp = Number(cd.atp) || 0;
        if (curAtp < t.atp) {
            if (confirm("🧬 Saldo ATP belum cukup (Butuh " + t.atp.toLocaleString("id-ID") + " ATP).\nBuka Top-Up ATP via GoPay?")) window.bukaDrawerCastle("topup");
            return;
        }
        if (!confirm("Beli Tema \"" + t.nama + "\" seharga " + t.atp.toLocaleString("id-ID") + " ATP?")) return;
        if (!window.apakahAdminCastle()) cd.atp = Math.max(0, curAtp - t.atp);
    } else {
        let hargaFoton = Number(t.photon) || 2500000;
        if (!confirm("Beli Tema \"" + t.nama + "\" seharga ☀️ " + hargaFoton.toLocaleString("id-ID") + " Foton?")) return;
        if (!window.gunakanFotonCastle(hargaFoton, "theme_" + themeId)) return;
    }

    cd.ownedThemes.push(themeId);
    cd.activeTheme = themeId;
    window.simpanDataWorldKeServer(lb);
    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    window.renderMyCastleUI(true);
    window.tampilkanToastCastle("🎨 Tema \"" + t.nama + "\" berhasil dibeli & dipasang!");
};

// --- I. MODAL LEADERBOARD MY CASTLE (HANYA YANG SUDAH AKTIF + LENCANA + VISIT + ATTACK) ---
window.pastikanModalLeaderboardCastleAda = function() {
    if (document.getElementById("modal-castle-leaderboard")) return;
    let m = document.createElement("div");
    m.id = "modal-castle-leaderboard";
    m.className = "modal-overlay";
    m.onclick = function(e) { if (e.target === m) window.tutupModalLeaderboardCastle(); };
    m.innerHTML =
        '<div class="modal-box" style="width:760px; max-width:96vw; max-height:88dvh; border-radius:18px; overflow:hidden; border:3px solid #78350f; display:flex; flex-direction:column;">' +
            '<div class="mc2-sheet-head" style="background:linear-gradient(135deg,#1e1b4b,#581c87,#9a3412);">' +
                '<div>' +
                    '<strong style="font-size:16px;">🏰 Leaderboard My Castle (Bio-Clash)</strong>' +
                    '<div style="font-size:11px; color:#fef08a;">Hanya siswa yang sudah mengaktifkan My Castle • Kunjungi &amp; curi hingga 75% Foton lawan!</div>' +
                '</div>' +
                '<div style="display:flex; gap:6px; align-items:center;">' +
                    '<button type="button" class="mypet-amber-cta sm" style="width:auto; padding:6px 12px;" onclick="window.tutupModalLeaderboardCastle(); window.bukaModalMyCastle();">🏰 Kastilku</button>' +
                    '<button type="button" class="mc2-close-btn" onclick="window.tutupModalLeaderboardCastle()">✕</button>' +
                '</div>' +
            '</div>' +
            '<div id="mc2-lb-body" class="mc2-sheet-body" style="padding:14px;"></div>' +
        '</div>';
    document.body.appendChild(m);
};

window.tutupModalLeaderboardCastle = function() {
    let m = document.getElementById("modal-castle-leaderboard");
    if (m) m.style.display = "none";
    if (typeof window.pulihkanGerakSetelahOverlayWorld === "function" && window.myWorldState && window.myWorldState.isOpen) {
        window.pulihkanGerakSetelahOverlayWorld();
    }
};

window.bukaModalLeaderboardCastle = function(forceRefresh) {
    let stat = sessionStorage.getItem("statusLogin");
    if (stat !== "siswa" && stat !== "admin") {
        alert("🔒 Silakan login terlebih dahulu untuk membuka Leaderboard My Castle!");
        return;
    }
    window.pastikanModalMyCastleAda();
    window.pastikanModalLeaderboardCastleAda();

    let m = document.getElementById("modal-castle-leaderboard");
    if (typeof window.bukaModal === "function") window.bukaModal("modal-castle-leaderboard");
    else if (m) m.style.display = "flex";
    if (m && typeof window.angkatKeLapisanTeratas === "function") window.angkatKeLapisanTeratas(m);

    window.renderLeaderboardCastleUI();

    if (typeof window.muatLeaderboardPenuhSekali === "function") {
        window.muatLeaderboardPenuhSekali(function() {
            window.renderLeaderboardCastleUI();
        }, Boolean(forceRefresh));
    }
};

window.renderLeaderboardCastleUI = function() {
    let body = document.getElementById("mc2-lb-body");
    if (!body) return;

    let myKey = (sessionStorage.getItem("username") || "").trim().toLowerCase();
    let rawMap = window.leaderboardSiswaData || {};
    let now = Date.now();
    let list = [];

    Object.keys(rawMap).forEach(function(uKey) {
        let kl = uKey.toLowerCase();
        if (kl === "mahardika" || kl === "sbd" || kl === "tamu") return;
        let item = rawMap[uKey];
        if (!item || !item.myWorldData || !item.myWorldData.castleData) return;
        let cd = item.myWorldData.castleData;
        let isActiveCastle = Boolean(cd.activated || (Array.isArray(cd.buildings) && cd.buildings.length > 0));
        if (!isActiveCastle) return;

        let th = (Array.isArray(cd.buildings) ? cd.buildings : []).find(function(b) { return b && b.type === "town_hall"; });
        let thLv = th ? (Number(th.level) || 1) : (Number(cd.thLevel) || 1);
        let photonVal = Math.max(0, Math.round(Number(cd.photon !== undefined ? cd.photon : 3500) || 0));
        let trophies = Math.max(0, Number(cd.trophies) || 0);
        let shieldRem = Math.max(0, (Number(cd.shieldUntil) || 0) - now);

        list.push({
            uKey: uKey,
            nama: (item.namaPanggilan || item.namaLengkap || uKey).trim(),
            namaAsli: (item.namaLengkap || "").trim(),
            kelas: item.kelas || "Umum",
            thLv: thLv,
            trophies: trophies,
            wins: Number(cd.wins) || 0,
            photon: photonVal,
            lootable: Math.floor(photonVal * 0.75),
            shieldRem: shieldRem,
            league: window.dapatkanLencanaTrofiCastle(trophies),
            isSelf: kl === myKey
        });
    });

    list.sort(function(a, b) { return (b.trophies - a.trophies) || (b.thLv - a.thLv) || (b.wins - a.wins); });

    let legendBadges = window.MY_CASTLE_LEAGUES.map(function(lg) {
        return '<span style="background:' + lg.bg + '; color:' + lg.warna + '; border:1px solid ' + lg.border + '; padding:2px 7px; border-radius:999px; font-size:10px; font-weight:800;">' + lg.ikon + ' ' + lg.nama + ' (' + lg.minTrophy + '+)</span>';
    }).join('');

    let rowsHtml = "";
    if (list.length === 0) {
        rowsHtml =
            '<div style="text-align:center; padding:32px 16px; background:#ffffff; border:2px dashed #e2c799; border-radius:14px; color:#785a3a; font-weight:700;">' +
                '<div style="font-size:40px; margin-bottom:6px;">🏰</div>' +
                'Belum ada siswa yang mengaktifkan My Castle.<br>' +
                '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:8px 18px; margin-top:10px;" onclick="window.tutupModalLeaderboardCastle(); window.bukaModalMyCastle();">🚀 Aktifkan My Castle Sekarang</button>' +
            '</div>';
    } else {
        rowsHtml = list.map(function(it, idx) {
            let rankStr = idx === 0 ? "🥇" : (idx === 1 ? "🥈" : (idx === 2 ? "🥉" : "#" + (idx + 1)));
            let safeK = it.uKey.replace(/'/g, "\\'");
            let shieldTag = it.shieldRem > 0 ? (' <span class="cozy-tag neutral">🛡️ Perisai ' + window.formatTimerCastle(it.shieldRem) + '</span>') : '';

            let actionsHtml = it.isSelf
                ? '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:6px 12px;" onclick="window.tutupModalLeaderboardCastle(); window.bukaModalMyCastle();">🏰 Masuk Kastilku</button>'
                : '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
                      '<button type="button" class="mypet-amber-cta sm" style="width:auto; padding:6px 12px;" onclick="window.kunjungiCastleSiswaLain(\'' + safeK + '\')">👁️ Visit</button>' +
                      (it.shieldRem > 0
                          ? '<button type="button" class="mypet-gray-cta sm" style="width:auto; padding:6px 11px;" disabled>🛡️ Shield</button>'
                          : '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:6px 12px; background:linear-gradient(180deg,#fb923c,#dc2626); border-color:#7f1d1d;" onclick="window.serangDariLeaderboardCastle(\'' + safeK + '\')">⚔️ Attack</button>') +
                  '</div>';

            return '<div class="mc2-target-row" style="' + (it.isSelf ? 'border-color:#0284c7; background:#f0f9ff;' : '') + '">' +
                '<div style="display:flex; align-items:center; gap:10px; min-width:0; flex:1;">' +
                    '<div style="font-size:18px; font-weight:900; width:30px; text-align:center; color:#78350f;">' + rankStr + '</div>' +
                    window.bangunSVGBangunanCastle("town_hall", it.thLv, 44) +
                    '<div style="min-width:0;">' +
                        '<div style="font-size:13.5px; font-weight:900; color:#0f172a; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">' +
                            '<span>' + it.nama + '</span>' +
                            '<span style="background:' + it.league.bg + '; color:' + it.league.warna + '; border:1px solid ' + it.league.border + '; padding:1px 8px; border-radius:999px; font-size:10px; font-weight:800;">' + it.league.ikon + ' ' + it.league.nama + '</span>' +
                            shieldTag +
                        '</div>' +
                        '<div style="font-size:11px; color:#475569; margin-top:2px;">' +
                            '<b>' + it.kelas + '</b> • TH Lv.<b>' + it.thLv + '</b> • 🏆 <b>' + it.trophies + '</b> • ☀️ Rampasan Maks (75%): <b style="color:#d97706;">' + it.lootable.toLocaleString("id-ID") + ' Foton</b>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
                actionsHtml +
            '</div>';
        }).join('');
    }

    body.innerHTML =
        '<div style="background:#ffffff; border:1.5px solid #e2c799; border-radius:12px; padding:9px 12px;">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px; flex-wrap:wrap;">' +
                '<span style="font-size:11.5px; font-weight:900; color:#451a03;">🏅 Tingkatan Lencana Trofi My Castle (' + list.length + ' Kastil Aktif):</span>' +
                '<button type="button" class="mypet-amber-cta sm" style="width:auto; padding:4px 10px; font-size:10.5px;" onclick="window.bukaModalLeaderboardCastle(true)">🔄 Segarkan</button>' +
            '</div>' +
            '<div style="display:flex; gap:5px; flex-wrap:wrap;">' + legendBadges + '</div>' +
        '</div>' +
        rowsHtml;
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
    window.selectedCastleBldgUid = "";
    window.selectedCastleWallRowUids = [];
    window._castleBattle = null;
    window._castleCam.initialized = false;
    window.renderMyCastleUI(false);

    let m = document.getElementById("modal-my-castle");
    if (typeof window.bukaModal === "function") window.bukaModal("modal-my-castle");
    else if (m) m.style.display = "flex";
    if (m && typeof window.angkatKeLapisanTeratas === "function") window.angkatKeLapisanTeratas(m);
    requestAnimationFrame(function() { window.terapkanTransformKameraCastle(true); });
};

window.serangDariLeaderboardCastle = function(targetKey) {
    window.tutupModalLeaderboardCastle();
    window.castleVisitTargetKey = "";
    window.pastikanModalMyCastleAda();
    window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    window.isMyCastleModalOpen = true;
    let m = document.getElementById("modal-my-castle");
    if (typeof window.bukaModal === "function") window.bukaModal("modal-my-castle");
    else if (m) m.style.display = "flex";
    if (m && typeof window.angkatKeLapisanTeratas === "function") window.angkatKeLapisanTeratas(m);
    window.mulaiPerangCastle("pvp", targetKey);
};

// --- J. OVERRIDE BUKA/TUTUP & RENDER DESA (FOTON HUD, LENCANA, MODE VISIT, & SHOP FOTON) ---
(function pasangOverrideRenderDanBattleFotonV6() {
    let origBukaC = window.bukaModalMyCastle;
    window.bukaModalMyCastle = function(initialDrawer) {
        window.castleVisitTargetKey = "";
        window.castleReturnToLeaderboard = false;
        let uName = sessionStorage.getItem("username");
        let lb = window.pastikanDataV9Expansion(uName);
        if (lb && lb.myWorldData && lb.myWorldData.castleData && !window.apakahAdminCastle()) {
            if (!lb.myWorldData.castleData.activated) {
                lb.myWorldData.castleData.activated = true;
                window.simpanDataWorldKeServer(lb);
            }
        }
        origBukaC(initialDrawer);
    };

    let origTutupC = window.tutupModalMyCastle;
    window.tutupModalMyCastle = function() {
        let backLb = Boolean(window.castleVisitTargetKey && window.castleReturnToLeaderboard);
        window.castleVisitTargetKey = "";
        window.castleReturnToLeaderboard = false;
        origTutupC();
        if (backLb) window.bukaModalLeaderboardCastle(false);
    };

    // Override Render Desa: Tampilkan Foton + Kapasitas, Lencana Trofi, Tombol Leaderboard, & Mode Visit
    let origRenderV5 = window.renderMyCastleUI;
    window.renderMyCastleUI = function(preserveCam) {
        if (window._castleBattle) {
            let root = document.getElementById("mc2-modal-root");
            if (root) window.renderArenaPerangCastleV5(root);
            return;
        }

        // Mode Visit Kastil Teman (Read-Only + Pinch/Pan + Tombol Serang)
        if (window.castleVisitTargetKey && window.leaderboardSiswaData && window.leaderboardSiswaData[window.castleVisitTargetKey]) {
            let rootV = document.getElementById("mc2-modal-root");
            if (!rootV) return;
            let hostKey = window.castleVisitTargetKey;
            let hostLb = window.leaderboardSiswaData[hostKey];
            let hostCd = window.pastikanStrukturCastleData(hostLb.myWorldData || {});
            let theme = window.ambilTemaCastleAktif(hostCd.activeTheme);
            let g = window.MY_CASTLE_GRID;
            let lg = window.dapatkanLencanaTrofiCastle(hostCd.trophies || 0);
            let hostNama = (hostLb.namaPanggilan || hostLb.namaLengkap || hostKey).trim();
            let photonHost = Math.max(0, Math.round(Number(hostCd.photon !== undefined ? hostCd.photon : 3500) || 0));
            let loot75 = Math.floor(photonHost * 0.75);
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
                    '<span class="mc2-bldg-lv">' + b.level + '</span>' +
                '</div>';
            }).join('');

            let safeHost = hostKey.replace(/'/g, "\\'");
            rootV.innerHTML =
                '<div id="mc2-village-viewport" class="mc2-village-viewport" style="background:' + theme.bg3 + ';" onpointerdown="window.mulaiPointerViewportCastle(event)">' +
                    '<div id="mc2-toast-box" class="mc2-toast"></div>' +
                    '<div id="mc2-camera-stage" class="mc2-camera-stage">' +
                        window.bangunSVGSceneryTemaCastle(theme.id) +
                        '<div id="mc2-board-50x40" class="mc2-board-50x40" style="--mc-bdr:' + theme.border + '; --mc-grid:' + theme.gridLine + ';">' + bldgsHtml + '</div>' +
                    '</div>' +
                    '<div class="mc2-hud-top-left" onpointerdown="event.stopPropagation();">' +
                        '<div class="mc2-pill is-th">👁️ Visit: ' + hostNama + ' (TH Lv.' + (hostCd.thLevel || 1) + ')</div>' +
                        '<div class="mc2-pill">' + lg.ikon + ' ' + lg.nama + ' • 🏆 ' + (hostCd.trophies || 0) + ' • ☀️ Tersimpan: <b>' + photonHost.toLocaleString("id-ID") + '</b></div>' +
                    '</div>' +
                    '<div class="mc2-hud-top-right" onpointerdown="event.stopPropagation();">' +
                        '<div class="mc2-pill" style="border-color:#facc15; color:#fef08a;">☀️ Bisa Dicuri (75%): <b>' + loot75.toLocaleString("id-ID") + '</b></div>' +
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

        // Desa Milik Sendiri: jalankan render dasar lalu suntikkan HUD Foton, Lencana Trofi, & Tombol Leaderboard
        origRenderV5(preserveCam);
        let root = document.getElementById("mc2-modal-root");
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        if (!root || !lb) return;
        let cd = lb.myWorldData.castleData;
        let curFoton = Math.max(0, Math.round(Number(cd.photon) || 0));
        let maxFoton = window.hitungKapasitasFotonCastle(cd);
        let lg = window.dapatkanLencanaTrofiCastle(cd.trophies || 0);

        // Update pill TH kiri atas agar tampilkan Lencana Trofi
        let thPill = root.querySelector(".mc2-hud-top-left .mc2-pill.is-th");
        if (thPill) {
            thPill.innerHTML = "🏰 TH Lv." + cd.thLevel + "/10 • " + lg.ikon + " " + lg.nama + " <span style='color:#fde047;'>(🏆 " + (cd.trophies || 0) + ")</span>";
        }

        // Ganti pill Coin kanan atas -> Pill ☀️ Foton (klik untuk buka Shop Foton) + Tombol 🏆 Leaderboard
        let topR = root.querySelector(".mc2-hud-top-right");
        if (topR) {
            let firstPill = topR.querySelector(".mc2-pill:not(.is-atp)");
            if (firstPill) {
                let btnFoton = document.createElement("button");
                btnFoton.type = "button";
                btnFoton.className = "mc2-pill is-atp";
                btnFoton.style.cssText = "background:linear-gradient(135deg,#b45309,#d97706); border-color:#fef08a;";
                btnFoton.title = "Foton (Cahaya) — Klik untuk membeli Foton pakai Coin atau ATP";
                btnFoton.onclick = function() { window.bukaDrawerCastle("photon_shop"); };
                btnFoton.innerHTML = "<span>☀️ <b>" + curFoton.toLocaleString("id-ID") + "</b> / " + maxFoton.toLocaleString("id-ID") + "</span><span class='mc2-atp-plus'>+</span>";
                firstPill.replaceWith(btnFoton);
            }
            if (!topR.querySelector(".mc2-lb-hud-btn")) {
                let btnLb = document.createElement("button");
                btnLb.type = "button";
                btnLb.className = "mc2-admin-btn mc2-lb-hud-btn";
                btnLb.style.cssText = "background:linear-gradient(180deg,#7c3aed,#4c1d95); border-color:#fde047;";
                btnLb.innerHTML = "🏆 Leaderboard";
                btnLb.onclick = function() { window.bukaModalLeaderboardCastle(false); };
                topR.insertBefore(btnLb, topR.firstChild);
            }
        }

        // Ganti label harga di Action Bar bangunan terpilih dari 🪙 Coin menjadi ☀️ Foton
        let actBar = root.querySelector(".mc2-action-bar");
        if (actBar) {
            if (window.selectedCastleWallRowUids && window.selectedCastleWallRowUids.length > 1) {
                let wallCfg = window.MY_CASTLE_BUILDINGS.cell_wall;
                let maxW = Math.min(wallCfg.maxLv, cd.thLevel);
                let rowSet = new Set(window.selectedCastleWallRowUids);
                let upgList = cd.buildings.filter(function(b) { return rowSet.has(b.uid) && b.type === "cell_wall" && b.level < maxW; });
                let totP = upgList.reduce(function(s, b) { return s + ((wallCfg.upPhotons && wallCfg.upPhotons[b.level]) ? wallCfg.upPhotons[b.level] : 500); }, 0);
                let upBtn = actBar.querySelector(".mc2-act-btn.is-up");
                if (upBtn) upBtn.innerHTML = "⬆️ Upgrade Semua (" + upgList.length + " • ☀️" + totP.toLocaleString("id-ID") + ")";
            } else {
                let selB = cd.buildings.find(function(b) { return b.uid === window.selectedCastleBldgUid; });
                if (selB && !selB.upgrading) {
                    let cfg = window.MY_CASTLE_BUILDINGS[selB.type];
                    let upP = (cfg.upPhotons && cfg.upPhotons[selB.level]) ? cfg.upPhotons[selB.level] : 1000;
                    let upSec = (cfg.upSecs && cfg.upSecs[selB.level]) ? cfg.upSecs[selB.level] : 0;
                    let upBtn = actBar.querySelector(".mc2-act-btn.is-up");
                    if (upBtn) upBtn.innerHTML = "⬆️ Lv." + (selB.level + 1) + " (☀️" + upP.toLocaleString("id-ID") + (upSec > 0 ? (" • ⏱️" + window.formatTimerCastle(upSec * 1000)) : " • Instan") + ")";
                    if (selB.type === "photon_storage") {
                        let subEl = actBar.querySelector(".mc2-act-sub");
                        if (subEl) subEl.innerHTML = "❤️" + (cfg.baseHp + (selB.level - 1) * cfg.hpStep) + " • ☀️ Kapasitas: <b>" + (cfg.capByLv[selB.level] || 15000).toLocaleString("id-ID") + " Foton</b>";
                    }
                }
            }
        }
    };

    // Override Drawer Overlay untuk: Shop Foton + Harga Foton di Build/Army/Themes/Attack + Info Maks TH
    let origDrawer = window.bangunDrawerOverlayCastle;
    window.bangunDrawerOverlayCastle = function(lb, wd, cd) {
        let mode = window.castleDrawerMode;

        // 1. DRAWER BARU: SHOP FOTON (1 FOTON = 2 COIN | 10 ATP = 5000 | 100 ATP = 70000)
        if (mode === "photon_shop") {
            let curFoton = Math.max(0, Math.round(Number(cd.photon) || 0));
            let maxCap = window.hitungKapasitasFotonCastle(cd);
            let ruang = Math.max(0, maxCap - curFoton);
            let saldoCoin = Number(lb.coin !== undefined ? lb.coin : lb.xpTersedia) || 0;
            let curAtp = Number(cd.atp) || 0;
            let defCustom = window._castleShortagePhoton ? Math.min(Math.max(100, window._castleShortagePhoton), Math.max(100, ruang)) : 1000;
            window._castleShortagePhoton = 0;

            let coinPacks = [1000, 5000, 25000, 100000].map(function(qty) {
                return '<button type="button" class="mypet-amber-cta sm" style="flex:1; min-width:135px;" onclick="window.beliFotonDenganCoin(' + qty + ')">☀️ +' + qty.toLocaleString("id-ID") + '<br><small>(🪙 ' + (qty * 2).toLocaleString("id-ID") + ' Coin)</small></button>';
            }).join('');

            let atpCards = window.MY_CASTLE_PHOTON_ATP_PACKS.map(function(pk) {
                return '<div class="mc2-item-card" style="padding:9px; border-color:' + (pk.atp >= 100 ? '#059669' : '#e2c799') + ';">' +
                    (pk.tag ? '<span class="cozy-tag green">' + pk.tag + '</span>' : '<span class="cozy-tag amber">Tukar ATP</span>') +
                    '<div style="font-size:24px; margin:2px 0;">☀️</div>' +
                    '<div style="font-size:14.5px; font-weight:900; color:#b45309;">' + pk.photon.toLocaleString("id-ID") + ' Foton</div>' +
                    '<button type="button" class="mypet-green-cta sm" style="margin-top:4px;" onclick="window.beliFotonDenganATP(\'' + pk.id + '\')">🧬 ' + pk.atp + ' ATP</button>' +
                '</div>';
            }).join('');

            return '<div class="mc2-drawer-backdrop is-open" onpointerdown="event.stopPropagation();" onclick="if(event.target===this) window.tutupDrawerCastle()">' +
                '<div class="mc2-sheet" onclick="event.stopPropagation();">' +
                    '<div class="mc2-sheet-head" style="background:linear-gradient(135deg,#b45309,#d97706);">' +
                        '<div><strong style="font-size:15px;">☀️ Shop Foton (Energi Cahaya My Castle)</strong><div style="font-size:11px; color:#fef9c3;">Foton Tersimpan: <b>' + curFoton.toLocaleString("id-ID") + ' / ' + maxCap.toLocaleString("id-ID") + '</b> • Coin: 🪙 ' + saldoCoin.toLocaleString("id-ID") + ' • ATP: 🧬 ' + curAtp.toLocaleString("id-ID") + '</div></div>' +
                        '<button type="button" class="mc2-close-btn" onclick="window.tutupDrawerCastle()">✕</button>' +
                    '</div>' +
                    '<div id="mc2-drawer-scroll-body" class="mc2-sheet-body">' +
                        '<div class="mc2-target-row" style="flex-direction:column; align-items:stretch; gap:8px;">' +
                            '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">' +
                                '<strong style="font-size:13px; color:#78350f;">🪙 1. Beli Foton dengan Coin (Kurs: 1 Foton = 2 Coin)</strong>' +
                                '<span class="cozy-tag amber">Sisa Ruang: ' + ruang.toLocaleString("id-ID") + ' Foton</span>' +
                            '</div>' +
                            '<div style="display:flex; gap:6px; flex-wrap:wrap;">' + coinPacks + '</div>' +
                            '<div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:2px;">' +
                                '<input type="number" id="mc2-inp-custom-foton" class="input-box" min="1" value="' + defCustom + '" placeholder="Jumlah Foton..." style="margin:0; flex:1; min-width:140px; padding:7px 10px; font-weight:800;">' +
                                '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:8px 14px;" onclick="window.beliFotonCustomCoin()">☀️ Beli Nominal Ini</button>' +
                                (ruang > 0 ? '<button type="button" class="mypet-amber-cta sm" style="width:auto; padding:8px 14px;" onclick="window.beliFotonDenganCoin(' + ruang + ')">⚡ Isi Penuh (' + ruang.toLocaleString("id-ID") + ')</button>' : '') +
                            '</div>' +
                        '</div>' +
                        '<div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">' +
                            '<strong style="font-size:13px; color:#065f46;">🧬 2. Beli Foton dengan ATP (5.000 = 10 ATP • 100 ATP = 70.000 Foton!)</strong>' +
                            '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:4px 10px; font-size:10.5px;" onclick="window.bukaDrawerCastle(\'topup\')">+ Top-Up ATP</button>' +
                        '</div>' +
                        '<div class="mc2-cards-grid">' + atpCards + '</div>' +
                    '</div>' +
                '</div>' +
            '</div>';
        }

        // 2. DRAWER BUILD: Sertakan Penampung Foton + Harga Foton + Info Maks per TH
        if (mode === "build") {
            let subT = window.castleBuildSubTab || "buildings";
            let subTabsHtml =
                '<div class="mc2-subtabs">' +
                    '<button type="button" class="mc2-subtab-btn' + (subT === "buildings" ? ' active' : '') + '" onclick="window.bukaDrawerCastle(\'build\', \'buildings\')">🏗️ Bangunan &amp; Pertahanan</button>' +
                    '<button type="button" class="mc2-subtab-btn' + (subT === "themes" ? ' active' : '') + '" onclick="window.bukaDrawerCastle(\'build\', \'themes\')">🎨 Tema Kastil (5)</button>' +
                '</div>';

            let innerHtml = "";
            if (subT === "themes") {
                innerHtml = '<div class="mc2-cards-grid">' + window.MY_CASTLE_THEMES.map(function(t) {
                    let owned = (cd.ownedThemes || []).indexOf(t.id) !== -1;
                    let active = (cd.activeTheme === t.id);
                    let btns = active
                        ? '<button type="button" class="mypet-gray-cta sm" disabled>✓ Sedang Dipakai</button>'
                        : (owned
                            ? '<button type="button" class="mypet-green-cta sm" onclick="window.beliAtauPakaiTemaCastle(\'' + t.id + '\', \'equip\')">🎨 Pakai Tema</button>'
                            : '<div style="display:flex; flex-direction:column; gap:4px; width:100%;">' +
                                  '<button type="button" class="mypet-amber-cta sm" onclick="window.beliAtauPakaiTemaCastle(\'' + t.id + '\', \'photon\')">☀️ ' + (t.photon || 2500000).toLocaleString("id-ID") + ' Foton</button>' +
                                  '<button type="button" class="mypet-green-cta sm" onclick="window.beliAtauPakaiTemaCastle(\'' + t.id + '\', \'atp\')">🧬 1.000 ATP</button>' +
                              '</div>');
                    return '<div class="mc2-item-card" style="border-color:' + (active ? '#16a34a' : '#e2c799') + ';">' +
                        '<div style="width:100%; height:56px; border-radius:10px; background:radial-gradient(circle,' + t.bg1 + ',' + t.bg2 + ',' + t.bg3 + '); display:flex; align-items:center; justify-content:center; font-size:28px; border:2px solid ' + t.border + ';">' + t.ikon + '</div>' +
                        '<div style="font-size:12.5px; font-weight:900; color:#451a03;">' + t.nama + '</div>' +
                        '<div style="font-size:9.8px; color:#64748b; flex:1;">' + t.desc + '</div>' + btns +
                    '</div>';
                }).join('') + '</div>';
            } else {
                let orderTypes = ["photon_storage", "army_camp", "cell_wall", "root_cannon", "cactus_tower", "spore_mortar", "spore_aa", "venus_trap", "eel_tesla", "pollen_air", "healing_spring", "sun_beam", "bio_xbow"];
                let curBuilders = Number(cd.builderCount) || 2;
                let nextBuilderCost = window.MY_CASTLE_EXTRA_BUILDER_COSTS[curBuilders + 1];
                let builderBanner = nextBuilderCost
                    ? '<div class="mc2-target-row" style="background:#ecfdf5; border-color:#34d399;">' +
                          '<div><strong style="color:#065f46; font-size:12.5px;">🔨 Tukang Tambahan (Ke-' + (curBuilders + 1) + ')</strong><div style="font-size:10.5px; color:#047857;">Bisa meng-upgrade ' + (curBuilders + 1) + ' bangunan sekaligus!</div></div>' +
                          '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:6px 14px;" onclick="window.beliTukangTambahanCastle()">🧬 Rekrut (' + nextBuilderCost.toLocaleString("id-ID") + ' ATP)</button>' +
                      '</div>'
                    : "";

                let cards = orderTypes.map(function(type) {
                    let cfg = window.MY_CASTLE_BUILDINGS[type];
                    let sz = window.ambilUkuranBangunanCastle(type);
                    let count = cd.buildings.filter(function(b) { return b.type === type; }).length;
                    let maxC = window.hitungMaxBangunanCastle(type, cd.thLevel);
                    let nextInfo = window.cariInfoTHBerikutnyaBangunan(type, cd.thLevel);
                    let locked = maxC <= 0;
                    let full = !locked && count >= maxC;
                    let sisa = Math.max(0, maxC - count);
                    let pCost = Number(cfg.buildPhoton) || 0;

                    let tgtBadge = cfg.targetMode === "ground"
                        ? '<span class="mc2-tgt-pill mc2-tgt-ground">🦶 Darat</span>'
                        : (cfg.targetMode === "air"
                            ? '<span class="mc2-tgt-pill mc2-tgt-air">🦅 Udara</span>'
                            : (cfg.targetMode === "both" ? '<span class="mc2-tgt-pill mc2-tgt-both">⚔️ Darat+Udara</span>' : '<span class="cozy-tag neutral">' + sz.w + '×' + sz.h + '</span>'));

                    let btnHtml = "";
                    if (locked) {
                        btnHtml = '<button type="button" class="mypet-gray-cta sm" disabled>🔒 Buka TH Lv.' + (nextInfo ? nextInfo.nextTh : cfg.minTh) + '</button>';
                    } else if (full) {
                        btnHtml = '<button type="button" class="mypet-gray-cta sm" disabled>' + (nextInfo ? ('🔒 TH Lv.' + nextInfo.nextTh + ' ➔ Maks ' + nextInfo.nextMax) : '✓ Maksimum') + '</button>';
                    } else if (type === "cell_wall" && sisa >= 5) {
                        btnHtml =
                            '<div style="display:flex; gap:4px; width:100%;">' +
                                '<button type="button" class="mypet-green-cta sm" style="flex:1; padding:5px 3px;" onclick="window.bangunPertahananCastle(\'cell_wall\', 1)">+1</button>' +
                                '<button type="button" class="mypet-amber-cta sm" style="flex:1; padding:5px 3px;" onclick="window.bangunPertahananCastle(\'cell_wall\', 5)">+5</button>' +
                                (sisa >= 10 ? '<button type="button" class="mypet-amber-cta sm" style="flex:1; padding:5px 3px;" onclick="window.bangunPertahananCastle(\'cell_wall\', 10)">+10</button>' : '') +
                            '</div>';
                    } else {
                        btnHtml = '<button type="button" class="mypet-green-cta sm" onclick="window.bangunPertahananCastle(\'' + type + '\', 1)">☀️ ' + pCost.toLocaleString("id-ID") + ' Foton</button>';
                    }

                    let statTxt = sz.w + '×' + sz.h + ' • ❤️' + cfg.baseHp + (cfg.dmg ? (' 💥' + cfg.dmg) : (cfg.campCapBase ? (' ⛺+' + cfg.campCapBase) : (cfg.capByLv ? (' ☀️+' + cfg.capByLv[1].toLocaleString("id-ID")) : '')));
                    return '<div class="mc2-item-card' + (locked ? ' is-locked' : '') + '">' +
                        '<div style="display:flex; justify-content:space-between; width:100%; font-size:9.5px; font-weight:800;">' +
                            '<span class="cozy-tag amber">' + count + '/' + maxC + '</span>' + tgtBadge +
                        '</div>' +
                        '<div style="margin:3px 0;">' + window.bangunSVGBangunanCastle(type, 1, 58) + '</div>' +
                        '<div style="font-size:12px; font-weight:900; color:#451a03;">' + cfg.nama + '</div>' +
                        '<div style="font-size:9.5px; font-weight:800; color:#475569;">' + statTxt + '</div>' +
                        '<div style="font-size:9.2px; color:#64748b; flex:1;">' + cfg.ket + '</div>' + btnHtml +
                    '</div>';
                }).join('');
                innerHtml = builderBanner + '<div class="mc2-cards-grid">' + cards + '</div>';
            }

            return '<div class="mc2-drawer-backdrop is-open" onpointerdown="event.stopPropagation();" onclick="if(event.target===this) window.tutupDrawerCastle()">' +
                '<div class="mc2-sheet" onclick="event.stopPropagation();">' +
                    '<div class="mc2-sheet-head"><div><strong style="font-size:15px;">🔨 Bangun Pertahanan &amp; Tema Kastil</strong><div style="font-size:11px; color:#fef3c7;">TH Lv.' + cd.thLevel + '/10 • Batas jumlah setiap bangunan bertambah saat Town Hall naik level!</div></div><button type="button" class="mc2-close-btn" onclick="window.tutupDrawerCastle()">✕</button></div>' +
                    subTabsHtml +
                    '<div id="mc2-drawer-scroll-body" class="mc2-sheet-body">' + innerHtml + '</div>' +
                '</div>' +
            '</div>';
        }

        // 3. DRAWER BARAK & ATTACK: Tampilkan Biaya & Rampasan dalam ☀️ Foton (75%)
        if (mode === "army") {
            let maxCap = window.hitungKapasitasKampCastle(cd);
            let usedCap = window.hitungSlotTerpakaiCastle(cd);
            let cards = window.MY_CASTLE_ARMY.map(function(u) {
                let locked = cd.barracksLevel < u.reqBarracks;
                let qty = Number((cd.army || {})[u.id]) || 0;
                let moveBadge = u.isAir ? '<span class="mc2-tgt-pill mc2-tgt-air">🦅 Udara • ' + u.atkStyle + '</span>' : '<span class="mc2-tgt-pill mc2-tgt-ground">🦶 Darat • ' + u.atkStyle + '</span>';
                return '<div class="mc2-item-card' + (locked ? ' is-locked' : '') + '">' +
                    '<div style="display:flex; justify-content:space-between; width:100%; font-size:9.5px; font-weight:800;">' + moveBadge + '<span style="color:#0b3954;">Siap: <b>x' + qty + '</b></span></div>' +
                    '<div style="margin:2px 0;">' + window.bangunSVGPasukanCastle(u.id, 56) + '</div>' +
                    '<div style="font-size:11.8px; font-weight:900; color:#451a03;">' + u.nama + '</div>' +
                    '<div style="font-size:9.5px; font-weight:800; color:#0284c7;">❤️' + u.hp + (u.healAmt ? (' • 💚+' + u.healAmt) : (' • 💥' + u.dmg)) + ' • ⛺' + u.space + '</div>' +
                    '<div style="font-size:9.2px; color:#64748b; flex:1;">' + u.ket + '</div>' +
                    (locked
                        ? '<button type="button" class="mypet-gray-cta sm" disabled>🔒 Barak Lv.' + u.reqBarracks + '</button>'
                        : '<div style="display:flex; gap:4px; width:100%; margin-top:4px;">' +
                              '<button type="button" class="mypet-green-cta sm" style="flex:1;" onclick="window.latihPasukanCastle(\'' + u.id + '\', 1)">+1 (☀️' + (u.costPhoton || 60).toLocaleString("id-ID") + ')</button>' +
                              (qty > 0 ? '<button type="button" class="mypet-gray-cta sm" style="width:auto; padding:5px 8px;" onclick="window.hapusPasukanCastle(\'' + u.id + '\')">−1</button>' : '') +
                          '</div>') +
                '</div>';
            }).join('');
            return '<div class="mc2-drawer-backdrop is-open" onpointerdown="event.stopPropagation();" onclick="if(event.target===this) window.tutupDrawerCastle()">' +
                '<div class="mc2-sheet" onclick="event.stopPropagation();">' +
                    '<div class="mc2-sheet-head"><div><strong style="font-size:15px;">⛺ Barak Bio-Mutant (Lv.' + cd.barracksLevel + '/10)</strong><div style="font-size:11px; color:#fef3c7;">Kamp Pasukan: ' + usedCap + ' / ' + maxCap + ' Slot • Semua pasukan dilatih pakai ☀️ Foton!</div></div><button type="button" class="mc2-close-btn" onclick="window.tutupDrawerCastle()">✕</button></div>' +
                    '<div id="mc2-drawer-scroll-body" class="mc2-sheet-body"><div class="mc2-cards-grid">' + cards + '</div></div>' +
                '</div>' +
            '</div>';
        }

        if (mode === "attack") {
            let totalTroops = Object.values(cd.army || {}).reduce(function(a, b) { return a + (Number(b) || 0); }, 0);
            let clearedArr = Array.isArray(cd.clearedTargets) ? cd.clearedTargets : [];
            let now = Date.now();

            let aiRows = window.MY_CASTLE_AI_STAGES.map(function(st) {
                let isDone100 = clearedArr.indexOf(st.id) !== -1;
                let maxLoot = Math.floor((st.storedPhoton || 2000) * 0.75);
                return '<div class="mc2-target-row' + (isDone100 ? ' is-cleared-stage' : '') + '">' +
                    '<div style="display:flex; align-items:center; gap:10px;">' +
                        window.bangunSVGBangunanCastle("town_hall", st.thLv, 44) +
                        '<div>' +
                            '<div style="font-size:13px; font-weight:900; color:#451a03;">' + st.nama + ' <span class="cozy-tag amber">TH Lv.' + st.thLv + '</span>' + (isDone100 ? ' <span class="cozy-tag green">✓ 100%</span>' : '') + '</div>' +
                            '<div style="font-size:11px; color:#785a3a;">Rampasan Maks (75%): ☀️ <b>' + maxLoot.toLocaleString("id-ID") + ' Foton</b> • ⭐ <b>' + st.rewardXp + ' XP</b> • 🏆 <b>+' + st.trophy + '</b></div>' +
                        '</div>' +
                    '</div>' +
                    (isDone100
                        ? '<button type="button" class="mypet-gray-cta sm" style="width:auto; padding:8px 14px;" disabled>✅ Selesai 100%</button>'
                        : '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:8px 15px;" onclick="window.mulaiPerangCastle(\'ai\', \'' + st.id + '\')">⚔️ Serang (⚡15)</button>') +
                '</div>';
            }).join('');

            let myKey = (sessionStorage.getItem("username") || "").trim().toLowerCase();
            let friends = Object.keys(window.leaderboardSiswaData || {}).filter(function(k) {
                let it = window.leaderboardSiswaData[k];
                return it && k.toLowerCase() !== myKey && k.toLowerCase() !== "mahardika" && k.toLowerCase() !== "sbd" && it.myWorldData && it.myWorldData.castleData && (it.myWorldData.castleData.activated || (Array.isArray(it.myWorldData.castleData.buildings) && it.myWorldData.castleData.buildings.length > 0));
            }).slice(0, 10);

            let pvpHtml = friends.length > 0
                ? '<div style="font-size:12px; font-weight:900; color:#581c87; margin-top:6px;">⚔️ Raid Kastil Teman (Curi Maks. 75% Foton Tersimpan):</div>' +
                  friends.map(function(uKey) {
                      let fLb = window.leaderboardSiswaData[uKey];
                      let fCd = fLb.myWorldData.castleData;
                      let safeK = uKey.replace(/'/g, "\\'");
                      let fPhoton = Math.max(0, Math.round(Number(fCd.photon !== undefined ? fCd.photon : 3500) || 0));
                      let maxLoot = Math.floor(fPhoton * 0.75);
                      let shieldRem = Math.max(0, (Number(fCd.shieldUntil) || 0) - now);
                      return '<div class="mc2-target-row">' +
                          '<div style="display:flex; align-items:center; gap:10px;">' +
                              window.bangunSVGBangunanCastle("town_hall", fCd.thLevel || 1, 44) +
                              '<div><b>Kastil ' + (fLb.namaPanggilan || fLb.namaLengkap || uKey) + ' (TH Lv.' + (fCd.thLevel || 1) + ')</b><div style="font-size:11px; color:#64748b;">🏆 ' + (fCd.trophies || 0) + ' • Bisa Dicuri (75%): <b style="color:#d97706;">☀️ ' + maxLoot.toLocaleString("id-ID") + ' Foton</b></div></div>' +
                          '</div>' +
                          '<div style="display:flex; gap:6px;">' +
                              '<button type="button" class="mypet-amber-cta sm" style="width:auto; padding:7px 11px;" onclick="window.kunjungiCastleSiswaLain(\'' + safeK + '\')">👁️ Visit</button>' +
                              (shieldRem > 0
                                  ? '<button type="button" class="mypet-gray-cta sm" style="width:auto; padding:7px 11px;" disabled>🛡️ Shield</button>'
                                  : '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:7px 13px;" onclick="window.mulaiPerangCastle(\'pvp\', \'' + safeK + '\')">⚔️ Raid (⚡15)</button>') +
                          '</div>' +
                      '</div>';
                  }).join('')
                : "";

            return '<div class="mc2-drawer-backdrop is-open" onpointerdown="event.stopPropagation();" onclick="if(event.target===this) window.tutupDrawerCastle()">' +
                '<div class="mc2-sheet" onclick="event.stopPropagation();">' +
                    '<div class="mc2-sheet-head"><div><strong style="font-size:15px;">⚔️ Pilih Target Perang (Mencuri Foton Maks. 75%)</strong><div style="font-size:11px; color:#fef3c7;">Pasukan siap: ' + totalTroops + ' unit • Biaya: 15 ⚡ Stamina • Curi hingga 75% Foton tersimpan lawan!</div></div><button type="button" class="mc2-close-btn" onclick="window.tutupDrawerCastle()">✕</button></div>' +
                    '<div id="mc2-drawer-scroll-body" class="mc2-sheet-body">' + (totalTroops === 0 ? '<div class="garden-quiz-feedback err">⚠️ Kamu belum punya pasukan! Buka <b>⛺ Barak</b> dulu.</div>' : '') + aiRows + pvpHtml + '</div>' +
                '</div>' +
            '</div>';
        }

        return origDrawer(lb, wd, cd);
    };

    // Override Mulai & Akhiri Perang -> Sistem Pencurian Foton (Maks. 75%) + Shield 6 Jam PvP
    let origMulaiPerang = window.mulaiPerangCastle;
    window.mulaiPerangCastle = function(mode, targetId) {
        if (mode === "pvp" && window.leaderboardSiswaData && window.leaderboardSiswaData[targetId]) {
            let fCd = window.leaderboardSiswaData[targetId].myWorldData && window.leaderboardSiswaData[targetId].myWorldData.castleData;
            if (fCd && Number(fCd.shieldUntil) > Date.now()) {
                return alert("🛡️ Kastil teman sedang dilindungi Perisai (" + window.formatTimerCastle(fCd.shieldUntil - Date.now()) + "). Coba target lain!");
            }
        }

        origMulaiPerang(mode, targetId);
        let bt = window._castleBattle;
        if (!bt) return;

        bt.mode = mode;
        bt.targetUserKey = mode === "pvp" ? targetId : "";
        let storedPhoton = 2000;
        if (mode === "pvp" && window.leaderboardSiswaData && window.leaderboardSiswaData[targetId]) {
            let fCd = window.leaderboardSiswaData[targetId].myWorldData && window.leaderboardSiswaData[targetId].myWorldData.castleData;
            storedPhoton = Math.max(0, Math.round(Number(fCd && fCd.photon !== undefined ? fCd.photon : 3500) || 0));
        } else {
            let st = window.MY_CASTLE_AI_STAGES.find(function(x) { return x.id === targetId; });
            storedPhoton = st ? (Number(st.storedPhoton) || 2000) : 2000;
        }
        bt.targetStoredPhoton = storedPhoton;
        bt.maxLootPhoton = Math.floor(storedPhoton * 0.75);
    };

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

        let maxLoot = Number(bt.maxLootPhoton) || 0; // 75% dari Foton lawan
        let stolenPhoton = 0, xpGain = 0, trophyDelta = 0;

        if (stars === 0) {
            if (bt.destructionPct > 0) {
                stolenPhoton = Math.min(Math.round(maxLoot * 0.05), Math.max(10, Math.round(maxLoot * 0.05 * (bt.destructionPct / 45))));
                xpGain = Math.max(5, Math.round(bt.rewardXp * 0.10));
            }
            trophyDelta = -8;
        } else if (stars === 1) {
            stolenPhoton = Math.round(maxLoot * 0.45);
            xpGain = Math.round(bt.rewardXp * 0.50);
            trophyDelta = Math.round(bt.trophyGain * 0.4);
        } else if (stars === 2) {
            stolenPhoton = Math.round(maxLoot * 0.75);
            xpGain = Math.round(bt.rewardXp * 0.75);
            trophyDelta = Math.round(bt.trophyGain * 0.75);
        } else {
            stolenPhoton = maxLoot; // 100% dari batas 75%
            xpGain = bt.rewardXp;
            trophyDelta = bt.trophyGain;
        }

        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        let addedPhoton = stolenPhoton;
        let wastedPhoton = 0;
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
                let freeSpace = Math.max(0, maxCap - curP);
                addedPhoton = Math.min(stolenPhoton, freeSpace);
                wastedPhoton = Math.max(0, stolenPhoton - addedPhoton);
                cd.photon = curP + addedPhoton;
            }
            if (xpGain > 0) {
                lb.xpTotal = (Number(lb.xpTotal) || 0) + xpGain;
                lb.xp = lb.xpTotal;
            }
            window.simpanDataWorldKeServer(lb);
            if (typeof window.perbaruiTampilanSaldoXPPet === "function") window.perbaruiTampilanSaldoXPPet();
            if (typeof window.perbaruiUIHeaderProfilSiswa === "function") window.perbaruiUIHeaderProfilSiswa();
            window.perbaruiBadgeMyWorld();
        }

        // Jika serangan PvP -> kurangi Foton lawan di Firebase & pasang Perisai 6 jam untuk lawan
        if (bt.mode === "pvp" && bt.targetUserKey && stolenPhoton > 0 && !window.apakahAdminCastle()) {
            let defKey = bt.targetUserKey;
            let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
            let baseDef = "data_guru/" + guru + "/leaderboard_siswa/" + defKey + "/myWorldData/castleData";
            let shieldEnd = Date.now() + (6 * 3600 * 1000);

            if (typeof window.bacaDataRestFirebase === "function" && typeof window.tulisDataRestFirebase === "function") {
                window.bacaDataRestFirebase(baseDef + "/photon", function(curDefVal) {
                    let curD = Math.max(0, Math.round(Number(curDefVal !== null && curDefVal !== undefined ? curDefVal : bt.targetStoredPhoton) || 0));
                    let sisaDef = Math.max(0, curD - stolenPhoton);
                    window.tulisDataRestFirebase(baseDef + "/photon", sisaDef, "PUT");
                    window.tulisDataRestFirebase(baseDef + "/shieldUntil", shieldEnd, "PUT");
                    if (window.leaderboardSiswaData && window.leaderboardSiswaData[defKey] && window.leaderboardSiswaData[defKey].myWorldData && window.leaderboardSiswaData[defKey].myWorldData.castleData) {
                        window.leaderboardSiswaData[defKey].myWorldData.castleData.photon = sisaDef;
                        window.leaderboardSiswaData[defKey].myWorldData.castleData.shieldUntil = shieldEnd;
                    }
                }, null, { forceRefresh: true, ttlMs: 0 });
            }
        }

        bt.stars = stars;
        bt.resultInfo = { stars: stars, pct: bt.destructionPct, coin: 0, photon: stolenPhoton, storedAdded: addedPhoton, wastedPhoton: wastedPhoton, xp: xpGain, trophy: trophyDelta };
        if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld(stars > 0 ? "levelup" : "error");
        window.renderMyCastleUI(false);
    };

    // Update Tampilan Hasil Perang agar menampilkan ☀️ Foton Masuk & Info Foton Hangus
    let origArenaV5 = window.renderArenaPerangCastleV5;
    window.renderArenaPerangCastleV5 = function(root) {
        let bt = window._castleBattle;
        if (bt && bt.resultInfo && typeof bt.resultInfo.coin !== "number") {
            bt.resultInfo.coin = 0;
        }
        origArenaV5(root);
        if (!bt || !bt.finished || !bt.resultInfo) return;
        if (typeof window.gambarKanvasPerangCastleV5 === "function") {
            window.gambarKanvasPerangCastleV5(bt);
        }
        let card = root ? root.querySelector(".mc2-result-card") : null;
        if (!card) return;
        let r = bt.resultInfo;
        let masuk = (typeof r.storedAdded === "number") ? r.storedAdded : (r.photon || 0);
        let hangus = Math.max(0, Number(r.wastedPhoton) || 0);
        let rewBox = card.querySelector("div[style*='justify-content:center']") || card.querySelector("div[style*='justify-content: center']");
        if (rewBox) {
            rewBox.innerHTML =
                '<span style="color:#d97706;">☀️ +' + masuk.toLocaleString("id-ID") + ' Foton</span>' +
                '<span style="color:#0284c7;">⭐ +' + (r.xp || 0) + ' XP</span>' +
                '<span style="color:#7c3aed;">🏆 ' + (r.trophy >= 0 ? '+' : '') + r.trophy + '</span>';
            if (hangus > 0 && !card.querySelector(".mc2-hangus-note")) {
                let warn = document.createElement("div");
                warn.className = "mc2-hangus-note";
                warn.style.cssText = "width:100%; box-sizing:border-box; background:#fef2f2; border:1.5px solid #fca5a5; color:#b91c1c; border-radius:10px; padding:6px 10px; font-size:11.5px; font-weight:800;";
                warn.innerHTML = "🔥 <b>" + hangus.toLocaleString("id-ID") + " Foton hangus!</b> Penampung Foton penuh — upgrade atau bangun Penampung Foton baru.";
                rewBox.insertAdjacentElement("afterend", warn);
            }
        }
    };
})();

// --- K. SUNTIK TOMBOL "🏰 My Castle" DI PANEL ATAS MY WORLD (BUKA LEADERBOARD MY CASTLE) ---
(function pasangTombolMyCastleDiPanelAtasMyWorld() {
    window.pastikanTombolCastleDiHeaderMyWorld = function() {
        let modal = document.getElementById("modal-my-world");
        let hudRight = modal ? modal.querySelector(".myworld-hud-right") : null;
        if (!hudRight || document.getElementById("btn-myworld-castle-lb")) return;

        let btn = document.createElement("button");
        btn.type = "button";
        btn.id = "btn-myworld-castle-lb";
        btn.className = "world-biodex-hud-btn";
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

    let origPassUI = window.pasangUIStardewMinimapDanAnalog;
    if (typeof origPassUI === "function" && !origPassUI._castleHudBtnHooked) {
        window.pasangUIStardewMinimapDanAnalog = function() {
            origPassUI.apply(this, arguments);
            window.pastikanTombolCastleDiHeaderMyWorld();
        };
        window.pasangUIStardewMinimapDanAnalog._castleHudBtnHooked = true;
    }

    let origBukaW = window.bukaModalMyWorld;
    if (typeof origBukaW === "function" && !origBukaW._castleHudBtnHooked) {
        window.bukaModalMyWorld = function() {
            origBukaW.apply(this, arguments);
            window.pastikanTombolCastleDiHeaderMyWorld();
        };
        window.bukaModalMyWorld._castleHudBtnHooked = true;
    }

    document.addEventListener("DOMContentLoaded", function() {
        setTimeout(window.pastikanTombolCastleDiHeaderMyWorld, 900);
    });
})();