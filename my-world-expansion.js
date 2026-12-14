/* =========================================================================
   MODUL MY WORLD EXPANSION V9:
   - Fix Bug Avatar Tertarik Sendiri (Ghost-Click & Stuck Joystick Guard)
   - Efek Suara Prosedural Web Audio API (0 KB Asset + Mute Toggle)
   - Stamina Bar + Kalkulator BMI, BMR, & TDEE + Konsumsi Bekal My Kitchen
   - Buku Ensiklopedia Alam (Bio-Dex + Milestone 25%/50%/75%/100%)
   - Upgrade Alat (Kapak Baja 150x, Ember/Tandon Jumbo, Sprinkler, Joran/Jaring Pro)
   - Siklus Musim Mingguan, Spesies Nokturnal, & Foraging Jamur (Kingdom Fungi)
   - Gedung Museum Biologi & Taksonomi (Donasi Kuis Kunci Determinasi + Visit)
   - 3 NPC Edukatif (Pak Tani, Dr. Gizi, & Prof. Biologi)
   ========================================================================= */

// =========================================================================
// 1. FIX BUG AVATAR TERTARIK SENDIRI (ANTI GHOST-CLICK & STUCK INPUT)
// =========================================================================
window._owJoyLastReleaseAt = 0;
window._owOverlayClosedAt = 0;

window.resetTotalInputGerakWorld = function(markOverlayClose) {
    let ws = window.myWorldState;
    if (ws) {
        ws.keys = { up: false, down: false, left: false, right: false };
        ws.targetX = null;
        ws.targetY = null;
        ws.autoEnterZone = "";
    }
    window._openWorldPendingAction = null;
    if (window._owJoyState) {
        window._owJoyState.active = false;
        window._owJoyState.pointerId = null;
        window._owJoyState.vx = 0;
        window._owJoyState.vy = 0;
    }
    let knob = document.getElementById("ow-joystick-knob");
    if (knob) knob.style.transform = "translate(-50%, -50%)";
    if (markOverlayClose) window._owOverlayClosedAt = Date.now();
};

// Rekam waktu lepas joystick agar klik sintetis setelah lepas jari tidak menarik avatar
document.addEventListener("pointerup", function(e) {
    if (window._owJoyState && (window._owJoyState.active || (e.target && e.target.closest && e.target.closest(".ow-joystick-zone")))) {
        window._owJoyLastReleaseAt = Date.now();
        window._owJoyState.active = false;
        window._owJoyState.pointerId = null;
        window._owJoyState.vx = 0;
        window._owJoyState.vy = 0;
        let knob = document.getElementById("ow-joystick-knob");
        if (knob) knob.style.transform = "translate(-50%, -50%)";
    }
}, true);

document.addEventListener("pointercancel", function() {
    if (window._owJoyState && window._owJoyState.active) {
        window._owJoyLastReleaseAt = Date.now();
        window.resetTotalInputGerakWorld(false);
    }
}, true);

window.addEventListener("blur", function() {
    window.resetTotalInputGerakWorld(false);
});

document.addEventListener("visibilitychange", function() {
    if (document.hidden) window.resetTotalInputGerakWorld(false);
});

// Override klikPetaMyWorld: HANYA izinkan klik langsung pada permukaan rumput/peta (bukan elemen UI/joystick)
(function pasangPengamanKlikPetaWorld() {
    let origKlik = window.klikPetaMyWorld;
    window.klikPetaMyWorld = function(e) {
        if (!e) return;
        let now = Date.now();
        if (now - (window._owJoyLastReleaseAt || 0) < 420) return;
        if (now - (window._owOverlayClosedAt || 0) < 350) return;
        if (window._owJoyState && window._owJoyState.active) return;

        let t = e.target;
        if (t && t.closest) {
            if (t.closest(".ow-joystick-zone, .ow-ml-minimap, .ow-sdv-clock-box, .ow-stamina-hud, .myworld-hotbar, .myworld-enter-bar, .ow-decor-toolbar, .world-zone-btn, .ow-tree-actor, .ow-gate-actor, .ow-bug-actor, .ow-forage-actor, .ow-npc-actor, .ow-decor-placed, button")) {
                return;
            }
        }
        if (typeof origKlik === "function") origKlik(e);
    };

    if (typeof window.pulihkanGerakSetelahOverlayWorld === "function") {
        let origPulih = window.pulihkanGerakSetelahOverlayWorld;
        window.pulihkanGerakSetelahOverlayWorld = function() {
            window.resetTotalInputGerakWorld(true);
            origPulih();
        };
    }
})();

// =========================================================================
// 2. MESIN EFEK SUARA PROSEDURAL WEB AUDIO API (0 KB FILE + MUTE TOGGLE)
// =========================================================================
window.myWorldSoundMuted = (localStorage.getItem("mw_sound_muted") === "true");
window._mwAudioCtx = null;

window.mainkanSuaraWorld = function(jenis) {
    if (window.myWorldSoundMuted) return;
    try {
        let AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return;
        if (!window._mwAudioCtx) window._mwAudioCtx = new AudioCtor();
        let ctx = window._mwAudioCtx;
        if (ctx.state === "suspended") ctx.resume();

        let now = ctx.currentTime;
        let playTone = function(freq, endFreq, dur, type, vol, delay) {
            let osc = ctx.createOscillator();
            let gain = ctx.createGain();
            osc.type = type || "sine";
            osc.frequency.setValueAtTime(freq, now + (delay || 0));
            if (endFreq && endFreq !== freq) {
                osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + (delay || 0) + dur);
            }
            gain.gain.setValueAtTime(vol || 0.08, now + (delay || 0));
            gain.gain.exponentialRampToValueAtTime(0.001, now + (delay || 0) + dur);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + (delay || 0));
            osc.stop(now + (delay || 0) + dur + 0.02);
        };

        if (jenis === "chop") {
            playTone(170, 65, 0.11, "triangle", 0.16, 0);
        } else if (jenis === "splash") {
            playTone(320, 620, 0.14, "sine", 0.09, 0);
            playTone(480, 240, 0.12, "sine", 0.07, 0.08);
        } else if (jenis === "coin") {
            playTone(880, 880, 0.08, "sine", 0.09, 0);
            playTone(1320, 1320, 0.14, "sine", 0.09, 0.07);
        } else if (jenis === "catch" || jenis === "levelup") {
            playTone(523, 523, 0.09, "triangle", 0.10, 0);
            playTone(659, 659, 0.09, "triangle", 0.10, 0.09);
            playTone(784, 784, 0.16, "triangle", 0.11, 0.18);
        } else if (jenis === "eat") {
            playTone(380, 520, 0.08, "sine", 0.09, 0);
            playTone(460, 640, 0.10, "sine", 0.09, 0.09);
        } else if (jenis === "error") {
            playTone(220, 140, 0.18, "sawtooth", 0.08, 0);
        } else {
            playTone(540, 640, 0.05, "sine", 0.05, 0);
        }
    } catch (e) {}
};

window.toggleSuaraWorld = function() {
    window.myWorldSoundMuted = !window.myWorldSoundMuted;
    try { localStorage.setItem("mw_sound_muted", String(window.myWorldSoundMuted)); } catch (e) {}
    let btn = document.getElementById("btn-myworld-sound");
    if (btn) btn.innerHTML = window.myWorldSoundMuted ? "🔇" : "🔊";
    if (!window.myWorldSoundMuted) window.mainkanSuaraWorld("click");
};

// =========================================================================
// 3. DATA & KATALOG EKSPANSI V9 (MUSIM, NOKTURNAL, FORAGING, UPGRADE, MUSEUM, NPC)
// =========================================================================
window.MY_WORLD_SEASONS = [
    { id: "semi",    nama: "Musim Semi",    ikon: "🌸", bonus: "Kupu-kupu & bunga mekar lebih melimpah!" },
    { id: "kemarau", nama: "Musim Kemarau", ikon: "☀️", bonus: "Harga jual Madu Lebah +25% lebih tinggi!" },
    { id: "hujan",   nama: "Musim Hujan",   ikon: "🌧️", bonus: "Jamur liar di hutan tumbuh lebih banyak!" },
    { id: "gugur",   nama: "Musim Gugur",   ikon: "🍂", bonus: "Harga jual Ikan & Kayu +20% lebih tinggi!" }
];

window.dapatkanMusimMingguanWorld = function() {
    let weekIndex = Math.floor(Date.now() / (7 * 24 * 3600 * 1000));
    return window.MY_WORLD_SEASONS[weekIndex % 4];
};

// Tambah Spesies Khusus Malam (Nokturnal) ke Katalog Ikan & Serangga
(function tambahSpesiesNokturnal() {
    if (Array.isArray(window.MY_WORLD_FISH_CATALOG) && !window.MY_WORLD_FISH_CATALOG.some(function(f) { return f.id === "ikan_lele_malam"; })) {
        window.MY_WORLD_FISH_CATALOG.push(
            { id: "ikan_lele_malam", nama: "Lele Raksasa Malam", latin: "Clarias batrachus", rarity: "Rare", chance: 14, coin: 175, xp: 34, zoneWidth: 19, speed: 3.1, primary: "#334155", belly: "#94a3b8", fin: "#0f172a", nightOnly: true },
            { id: "ikan_belida",     nama: "Belida Emas",        latin: "Chitala lopis",     rarity: "Legendary", chance: 8, coin: 440, xp: 88, zoneWidth: 13, speed: 3.8, primary: "#eab308", belly: "#fef08a", fin: "#b45309", nightOnly: true }
        );
    }
    if (Array.isArray(window.MY_WORLD_INSECT_CATALOG) && !window.MY_WORLD_INSECT_CATALOG.some(function(b) { return b.id === "kunang_kunang"; })) {
        window.MY_WORLD_INSECT_CATALOG.push(
            { id: "kunang_kunang", nama: "Kunang-Kunang", latin: "Pteroptyx malaccae", ordo: "Coleoptera",  rarity: "Rare",      coin: 75,  xp: 24, zoneWidth: 18, speed: 3.2, ikon: "✨", zones: ["yard", "forest", "river"], nightOnly: true },
            { id: "ngengat_bulan", nama: "Ngengat Bulan", latin: "Actias selene",      ordo: "Lepidoptera", rarity: "Legendary", coin: 165, xp: 48, zoneWidth: 13, speed: 3.8, ikon: "🦋", zones: ["forest", "east_forest", "island"], nightOnly: true }
        );
    }
})();

// Katalog Foraging (Kingdom Fungi & Flora Air)
window.MY_WORLD_FORAGE_CATALOG = [
    { id: "jamur_tiram",  nama: "Jamur Tiram Putih",   latin: "Pleurotus ostreatus",  divisi: "Basidiomycota", ikon: "🍄", coin: 28, xp: 8,  toxic: false, zone: "forest",      fakta: "Jamur pangan saprofit tinggi protein dan serat beta-glukan." },
    { id: "jamur_kuping", nama: "Jamur Kuping Hitam",  latin: "Auricularia auricula", divisi: "Basidiomycota", ikon: "🍄", coin: 36, xp: 10, toxic: false, zone: "forest",      fakta: "Tumbuh di kayu lapuk lembap, kaya zat besi dan antioksidan." },
    { id: "teratai_air",  nama: "Teratai Merah Muda",  latin: "Nymphaea rubra",       divisi: "Magnoliophyta", ikon: "🪷", coin: 55, xp: 15, toxic: false, zone: "island",      fakta: "Tumbuhan hidrofit berdaun lebar mengapung dengan rongga udara aerenkim." },
    { id: "amanita_racun",nama: "Amanita muscaria",    latin: "Amanita muscaria",     divisi: "Basidiomycota", ikon: "🍄", coin: 0,  xp: 12, toxic: true,  zone: "east_forest", fakta: "Jamur bertudung merah berbintik putih yang mengandung toksin muskarin dan asam ibotenat — DILARANG dikonsumsi!" }
];

// Tambah Bahan Jamur & Resep Baru ke My Kitchen + Nilai Kalori (kkal) untuk Stamina
if (window.MY_KITCHEN_INGREDIENTS) {
    window.MY_KITCHEN_INGREDIENTS.jamur_tiram  = { nama: "Jamur Tiram",  ikon: "🍄", gizi: "Protein Nabati & Serat Beta-Glukan", kat: "protein", hargaBeli: 42 };
    window.MY_KITCHEN_INGREDIENTS.jamur_kuping = { nama: "Jamur Kuping", ikon: "🍄", gizi: "Zat Besi & Polisakarida",            kat: "vit",     hargaBeli: 48 };
}
if (window.MY_KITCHEN_RECIPES && !window.MY_KITCHEN_RECIPES.some(function(r) { return r.id === "tumis_jamur"; })) {
    window.MY_KITCHEN_RECIPES.push({
        id: "tumis_jamur", nama: "Tumis Jamur Tiram Bayam", ikon: "🍲",
        req: ["jamur_tiram", "bayam", "wortel"], coin: 235, xp: 42,
        petFoodId: "food_nutri", petFoodNama: "Nutri Bowl",
        gizi: "Protein Jamur + Zat Besi Bayam + Beta-Karoten"
    });
}

window.MY_KITCHEN_CALORIES = {
    bubur_sayur:      { kcal: 320, stamina: 38 },
    omelet_tomat:     { kcal: 380, stamina: 45 },
    perkedel_kedelai: { kcal: 420, stamina: 50 },
    tumis_jamur:      { kcal: 360, stamina: 44 },
    sup_ikan:         { kcal: 480, stamina: 58 },
    toast_madu:       { kcal: 450, stamina: 55 },
    smoothie_alpukat: { kcal: 540, stamina: 68 },
    bento_gurame:     { kcal: 760, stamina: 100 }
};

// Katalog 4 Upgrade Alat & Otomatisasi Lahan
window.MY_WORLD_UPGRADES = [
    { id: "steelAxe",  nama: "Kapak Baja (150 Pohon)",      ikon: "🪓", woodCost: 4, coinCost: 260, deskripsi: "Ketahanan 150 pohon dan cukup 1× ketuk langsung menumbangkan pohon." },
    { id: "bigWater",  nama: "Ember 20L & Tandon 120L",     ikon: "🛢️", woodCost: 3, coinCost: 220, deskripsi: "Kapasitas ember jadi 20 L (+10 L/timba) dan kapasitas Tandon naik ke 120 L." },
    { id: "sprinkler", nama: "Sprinkler Kebun Otomatis",    ikon: "💦", woodCost: 5, coinCost: 350, deskripsi: "Menyiram otomatis seluruh tanaman My Garden dengan menarik air langsung dari Tandon." },
    { id: "proCatch",  nama: "Joran Karbon & Jaring Halus", ikon: "🎣", woodCost: 3, coinCost: 300, deskripsi: "Memperlebar zona tangkap ikan & serangga (+40%) dan menaikkan peluang spesies langka." }
];

// Katalog Museum Biologi & Taksonomi (Donasi + Kuis Kunci Determinasi)
window.MY_WORLD_MUSEUM_EXHIBITS = [
    { id: "ikan_mujair",     hall: "akuarium",    nama: "Ikan Mujair",            latin: "Oreochromis mossambicus", ikon: "🐟", q: "Berdasarkan struktur tulang penyusun rangkanya, Ikan Mujair termasuk kelas...", opts: ["Osteichthyes (Ikan bertulang sejati)", "Chondrichthyes (Ikan bertulang rawan)", "Amphibia", "Reptilia"], ans: 0 },
    { id: "ikan_gurame",     hall: "akuarium",    nama: "Ikan Gurame",            latin: "Osphronemus goramy",      ikon: "🐠", q: "Alat pernapasan tambahan pada ikan gurame yang memungkinkannya mengambil O2 langsung dari udara adalah...", opts: ["Labirin", "Pundi-pundi udara", "Trakea serangga", "Stomata"], ans: 0 },
    { id: "ikan_koi",        hall: "akuarium",    nama: "Ikan Koi Kohaku",        latin: "Cyprinus rubrofuscus",    ikon: "🐟", q: "Ikan Koi merupakan anggota famili ikan air tawar terbesar di dunia, yaitu famili...", opts: ["Cyprinidae", "Felidae", "Poaceae", "Formicidae"], ans: 0 },
    { id: "ikan_arwana",     hall: "akuarium",    nama: "Arwana Super Red",       latin: "Scleropages formosus",    ikon: "🐉", q: "Arwana Super Red adalah ikan endemik yang dilindungi berasal dari perairan sungai pulau...", opts: ["Kalimantan (Sungai Kapuas)", "Bali", "Madura", "Lombok"], ans: 0 },
    { id: "ikan_lele_malam", hall: "akuarium",    nama: "Lele Raksasa Malam",     latin: "Clarias batrachus",       ikon: "🐟", q: "Ciri khas adaptasi nokturnal ikan lele di perairan keruh adalah kumis peraba (sungut) yang berfungsi sebagai...", opts: ["Kemoreseptor dan mekanoreseptor pencari mangsa", "Alat fotosintesis", "Kelenjar racun ular", "Sayap terbang"], ans: 0 },
    { id: "kupu_kuning",     hall: "insektarium", nama: "Kupu-Kupu Kuning",       latin: "Eurema hecabe",           ikon: "🦋", q: "Kupu-kupu bersayap bersisik halus mengalami metamorfosis sempurna dan masuk ke dalam ordo...", opts: ["Lepidoptera", "Coleoptera", "Odonata", "Orthoptera"], ans: 0 },
    { id: "capung_hijau",    hall: "insektarium", nama: "Capung Jarum Hijau",     latin: "Agriocnemis femina",      ikon: "🪰", q: "Capung dengan dua pasang sayap membran memanjang dan fase nimfa akuatik tergolong ordo...", opts: ["Odonata", "Lepidoptera", "Diptera", "Isoptera"], ans: 0 },
    { id: "belalang_sembah", hall: "insektarium", nama: "Belalang Sembah",        latin: "Hierodula vitrea",        ikon: "🦗", q: "Belalang sembah bersifat predator dengan kaki depan pencengkeram dan tergolong ordo...", opts: ["Mantodea", "Coleoptera", "Hymenoptera", "Siphonaptera"], ans: 0 },
    { id: "kumbang_badak",   hall: "insektarium", nama: "Kumbang Badak",          latin: "Oryctes rhinoceros",      ikon: "🪲", q: "Kumbang memiliki sayap depan mengeras seperti perisai (elitra), ciri khas ordo...", opts: ["Coleoptera", "Lepidoptera", "Odonata", "Hemiptera"], ans: 0 },
    { id: "kumbang_emas",    hall: "insektarium", nama: "Kumbang Rusa Emas",      latin: "Cyclommatus metallifer",  ikon: "🪲", q: "Sebagai anggota filum Arthropoda kelas Insecta, tubuh Kumbang Rusa Emas terbagi menjadi...", opts: ["3 bagian (Kepala, Toraks, Abdomen) dan 3 pasang kaki", "2 bagian dan 4 pasang kaki", "Tidak bersegmen dan tanpa rangka luar", "Memiliki tulang belakang sejati"], ans: 0 },
    { id: "kunang_kunang",   hall: "insektarium", nama: "Kunang-Kunang",          latin: "Pteroptyx malaccae",      ikon: "✨", q: "Cahaya bioluminesensi pada abdomen kunang-kunang dihasilkan dari reaksi enzim lusiferase dengan...", opts: ["Lusiferin, ATP, dan Oksigen", "Klorofil dan CO2", "Asam klorida pekat", "Amilum dan iodin"], ans: 0 },
    { id: "jamur_tiram",     hall: "herbarium",   nama: "Jamur Tiram Putih",      latin: "Pleurotus ostreatus",     ikon: "🍄", q: "Jamur Tiram membentuk tubuh buah bertudung penghasil basidiospora sehingga masuk divisi...", opts: ["Basidiomycota", "Bryophyta", "Pteridophyta", "Chlorophyta"], ans: 0 },
    { id: "jamur_kuping",    hall: "herbarium",   nama: "Jamur Kuping Hitam",     latin: "Auricularia auricula",    ikon: "🍄", q: "Dinding sel jamur pada Kingdom Fungi berbeda dari tumbuhan karena tersusun atas zat...", opts: ["Kitin", "Selulosa murni", "Peptidoglikan", "Lignin kayu"], ans: 0 },
    { id: "teratai_air",     hall: "herbarium",   nama: "Teratai Merah Muda",     latin: "Nymphaea rubra",          ikon: "🪷", q: "Jaringan parenkim berongga udara besar pada tangkai daun teratai agar tetap mengapung disebut...", opts: ["Aerenkim", "Sklerenkim", "Kambium gabus", "Velamen"], ans: 0 },
    { id: "padi",            hall: "herbarium",   nama: "Padi Sawah",             latin: "Oryza sativa",            ikon: "🌾", q: "Padi (Oryza sativa) memiliki akar serabut dan tulang daun sejajar sehingga masuk kelas...", opts: ["Monocotyledonae (Liliopsida)", "Dicotyledonae", "Gymnospermae", "Bryopsida"], ans: 0 },
    { id: "kedelai",         hall: "herbarium",   nama: "Kedelai Kuning",         latin: "Glycine max",             ikon: "🫘", q: "Tanaman kedelai penghasil polong bersimbiosis dengan Rhizobium dan tergolong famili...", opts: ["Fabaceae (Leguminosae)", "Poaceae", "Orchidaceae", "Asteraceae"], ans: 0 }
];

// 3 NPC Edukatif di Alun-Alun My World
window.MY_WORLD_NPCS = [
    {
        id: "npc_tani",
        nama: "Pak Tani",
        peran: "Pakar Agronomi & Botani",
        ikon: "👨‍🌾",
        x: 25.0, y: 39.2,
        salam: "Selamat datang di lahan! Ingat ya, air dari Sumur ke Tandon menjaga turgor tanaman dan kesehatan ternak. Jawab pertanyaan botani hari ini untuk bonus Coin!",
        coin: 30, xp: 15,
        pool: [
            { q: "Mengapa penyiraman air sangat vital bagi pertumbuhan tanaman di My Garden?", opts: ["Menjaga tekanan turgor sel, sebagai pelarut mineral hara, dan bahan baku reaksi terang fotosintesis", "Menggantikan seluruh fungsi klorofil", "Menghilangkan gas oksigen dari daun", "Membuat akar berhenti menyerap mineral"], ans: 0 },
            { q: "Peran ekologis lebah madu yang diletakkan di dekat kebun bunga pada My World adalah...", opts: ["Membantu penyerbukan (entomogami) sekaligus menghasilkan madu dari nektar", "Memakan seluruh daun tanaman", "Menghambat pembuahan bunga", "Mengubah tanah menjadi batu"], ans: 0 },
            { q: "Tumbuhan C4 seperti Jagung (Zea mays) sangat efisien tumbuh di musim kemarau panas karena...", opts: ["Meminimalkan fotorespirasi dengan memisahkan tempat fiksasi CO2 dan Siklus Calvin", "Tidak membutuhkan cahaya matahari", "Tidak memiliki stomata", "Hidup sebagai parasit di dalam tanah"], ans: 0 }
        ]
    },
    {
        id: "npc_gizi",
        nama: "Dr. Gizi",
        peran: "Ahli Fisiologi & Nutrisi",
        ikon: "🧑‍⚕️",
        x: 39.6, y: 29.5,
        salam: "Halo! Jangan lupa pantau Stamina Bar-mu dan hitung BMI, BMR, serta TDEE! Asupan kalori seimbang diubah sel menjadi ATP. Siap tantangan nutrisi hari ini?",
        coin: 35, xp: 20,
        pool: [
            { q: "Apa perbedaan mendasar antara BMR (Basal Metabolic Rate) dan TDEE (Total Daily Energy Expenditure)?", opts: ["BMR adalah energi minimum saat istirahat total, sedangkan TDEE mencakup BMR ditambah seluruh aktivitas fisik harian", "BMR selalu lebih besar daripada TDEE", "TDEE hanya menghitung kalori saat tidur", "BMI dan TDEE memiliki rumus yang sama persis"], ans: 0 },
            { q: "Seorang siswa memiliki berat badan 60 kg dan tinggi badan 1,60 m (160 cm). Berapakah nilai BMI-nya dan termasuk kategori apa?", opts: ["23,4 — Berat Badan Normal", "15,2 — Sangat Kurus", "32,5 — Obesitas", "40,0 — Sangat Obesitas"], ans: 0 },
            { q: "Di dalam mitokondria sel, energi kimia dari glukosa hidangan My Kitchen dikonversi melalui respirasi seluler menjadi molekul energi siap pakai bernama...", opts: ["ATP (Adenosin Trifosfat)", "DNA polimerase", "Selulosa", "Hemoglobin"], ans: 0 }
        ]
    },
    {
        id: "npc_prof",
        nama: "Prof. Biologi",
        peran: "Kurator Museum & Ekologi",
        ikon: "👩‍🔬",
        x: 52.8, y: 44.8,
        salam: "Salam ilmiah! Museum Biologi di sebelah barat siap menampung spesimen ikan, serangga, jamur, dan flora untuk diidentifikasi taksonominya. Uji wawasanmu hari ini!",
        coin: 35, xp: 20,
        pool: [
            { q: "Dalam sistem tata nama ganda (Binomial Nomenklatur) pada Oreochromis mossambicus, kata pertama menunjukkan tingkat takson...", opts: ["Genus (huruf pertama kapital)", "Spesies (huruf kecil semua)", "Kingdom", "Filum"], ans: 0 },
            { q: "Mengapa jamur beracun Amanita muscaria di Hutan Timur tidak boleh dikonsumsi sembarangan?", opts: ["Mengandung senyawa toksik muskarin dan asam ibotenat yang mengganggu sistem saraf", "Karena merupakan tumbuhan berklorofil", "Karena tidak memiliki dinding sel", "Karena termasuk golongan bakteri"], ans: 0 },
            { q: "Dalam jaring-jaring makanan ekosistem hutan, peran jamur saprofit seperti Jamur Tiram dan Jamur Kuping adalah sebagai...", opts: ["Dekomposer (pengurai bahan organik kayu lapuk menjadi mineral)", "Produsen fotosintetik", "Konsumen puncak karnivora", "Parasit obligat darah"], ans: 0 }
        ]
    }
];

// Daftarkan Zona & Collision Gedung Museum Biologi
(function daftarMuseumBiologiWorld() {
    if (!window.MY_WORLD_ZONES.some(function(z) { return z.id === "museum"; })) {
        window.MY_WORLD_ZONES.push({
            id: "museum",
            nama: "Museum Biologi & Taksonomi",
            labelSingkat: "🏛️ Museum",
            doorX: 43.2,
            doorY: 54.0,
            exitX: 43.2,
            exitY: 58.2
        });
    }
    if (!window.MY_WORLD_OBSTACLES.some(function(o) { return o.id === "gedung_museum"; })) {
        window.MY_WORLD_OBSTACLES.push({
            id: "gedung_museum",
            x1: 39.0,
            x2: 47.4,
            y1: 42.0,
            y2: 52.5
        });
    }
})();

// Pastikan Data V9 di profil siswa (0 extra reads)
window.pastikanDataV9Expansion = function(uName) {
    let lb = window.pastikanDataV8MyWorld(uName || sessionStorage.getItem("username"));
    if (!lb || !lb.myWorldData) return null;
    let wd = lb.myWorldData;

    if (typeof wd.stamina !== "number" || isNaN(wd.stamina)) wd.stamina = 100;
    if (typeof wd.lastStaminaAt !== "number") wd.lastStaminaAt = Date.now();
    // Regenerasi stamina pasif: +1 setiap 20 detik
    let elapsedRegen = Math.floor((Date.now() - wd.lastStaminaAt) / 20000);
    if (elapsedRegen > 0) {
        wd.stamina = Math.min(100, wd.stamina + elapsedRegen);
        wd.lastStaminaAt = Date.now();
    }

    if (!wd.bioProfile || typeof wd.bioProfile !== "object") {
        wd.bioProfile = { gender: "L", age: 16, weightKg: 55, heightCm: 165, activity: 1.55 };
    }
    if (!wd.staminaFoods || typeof wd.staminaFoods !== "object") wd.staminaFoods = {};
    if (!wd.upgrades || typeof wd.upgrades !== "object") {
        wd.upgrades = { steelAxe: false, bigWater: false, sprinkler: false, proCatch: false };
    }
    if (!wd.forageInventory || typeof wd.forageInventory !== "object") wd.forageInventory = {};
    if (!Array.isArray(wd.bioDexSeen)) wd.bioDexSeen = wd.bioDexSeen ? Object.values(wd.bioDexSeen) : [];
    if (!Array.isArray(wd.bioDexClaimed)) wd.bioDexClaimed = wd.bioDexClaimed ? Object.values(wd.bioDexClaimed) : [];
    if (!Array.isArray(wd.museumDonated)) wd.museumDonated = wd.museumDonated ? Object.values(wd.museumDonated) : [];
    if (!wd.npcQuizDone || typeof wd.npcQuizDone !== "object") wd.npcQuizDone = {};
    if (typeof wd.sprinklerLastDate !== "string") wd.sprinklerLastDate = "";

    return lb;
};

window.catatBioDexTerbuka = function(lb, itemId) {
    if (!lb || !lb.myWorldData || !itemId) return;
    if (!Array.isArray(lb.myWorldData.bioDexSeen)) lb.myWorldData.bioDexSeen = [];
    if (lb.myWorldData.bioDexSeen.indexOf(itemId) === -1) {
        lb.myWorldData.bioDexSeen.push(itemId);
    }
};

// =========================================================================
// 4. SISTEM STAMINA + KALKULATOR BMI, BMR, TDEE + KONSUMSI BEKAL DAPUR
// =========================================================================
window.pakaiStaminaWorld = function(cost, namaAksi) {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return true;
    let wd = lb.myWorldData;
    if (wd.stamina < cost) {
        window.mainkanSuaraWorld("error");
        window.tampilkanCustomDialog(
            "confirm",
            "⚡ Stamina tidak cukup untuk " + (namaAksi || "aktivitas ini") + " (Butuh " + cost + " ⚡, Sisa " + wd.stamina + "/100 ⚡).\n\nBuka Panel Energi & Bekal Makanan untuk memulihkan stamina?",
            null,
            function(yes) {
                if (yes) window.bukaOverlayStaminaBMI();
                else window.pulihkanGerakSetelahOverlayWorld();
            }
        );
        return false;
    }
    wd.stamina = Math.max(0, wd.stamina - cost);
    wd.lastStaminaAt = Date.now();
    window.simpanDataWorldKeServer(lb);
    window.perbaruiBarStaminaHUD();
    return true;
};

window.perbaruiBarStaminaHUD = function() {
    let el = document.getElementById("myworld-stamina-bar");
    if (!el) return;
    if (window.modeKunjunganWorld) { el.style.display = "none"; return; }
    el.style.display = "flex";
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    let stVal = lb ? Math.round(lb.myWorldData.stamina) : 100;
    let col = stVal <= 20 ? "#ef4444" : (stVal <= 50 ? "#f59e0b" : "#22c55e");
    el.innerHTML =
        '<div class="ow-st-top"><span>⚡ Stamina &amp; BMI/TDEE</span><b>' + stVal + '/100</b></div>' +
        '<div class="ow-st-track"><div class="ow-st-fill" style="width:' + stVal + '%; background:' + col + ';"></div></div>';
};

window.hitungMetabolismeTubuh = function(prof) {
    let g = prof.gender === "P" ? "P" : "L";
    let age = Math.max(10, Math.min(80, Number(prof.age) || 16));
    let w = Math.max(25, Math.min(180, Number(prof.weightKg) || 55));
    let h = Math.max(110, Math.min(220, Number(prof.heightCm) || 165));
    let act = Number(prof.activity) || 1.55;

    let hM = h / 100;
    let bmi = Number((w / (hM * hM)).toFixed(1));
    let bmiKat = "Normal";
    let bmiCol = "#16a34a";
    if (bmi < 18.5) { bmiKat = "Berat Kurang (Underweight)"; bmiCol = "#0284c7"; }
    else if (bmi < 25) { bmiKat = "Berat Ideal (Normal)"; bmiCol = "#16a34a"; }
    else if (bmi < 30) { bmiKat = "Berat Berlebih (Overweight)"; bmiCol = "#d97706"; }
    else { bmiKat = "Obesitas"; bmiCol = "#dc2626"; }

    // Rumus Mifflin-St Jeor
    let bmr = Math.round((10 * w) + (6.25 * h) - (5 * age) + (g === "L" ? 5 : -161));
    let tdee = Math.round(bmr * act);

    return { bmi: bmi, bmiKat: bmiKat, bmiCol: bmiCol, bmr: bmr, tdee: tdee };
};

window.bukaOverlayStaminaBMI = function() {
    window.resetTotalInputGerakWorld(false);
    window.renderOverlayStaminaBMI();
    let ov = document.getElementById("myworld-stamina-overlay");
    if (ov) ov.style.display = "flex";
};

window.tutupOverlayStaminaBMI = function() {
    let ov = document.getElementById("myworld-stamina-overlay");
    if (ov) ov.style.display = "none";
    window.pulihkanGerakSetelahOverlayWorld();
};

window.ubahProfilBioStamina = function(field, val) {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let p = lb.myWorldData.bioProfile;
    if (field === "gender") p.gender = val;
    else if (field === "activity") p.activity = parseFloat(val) || 1.55;
    else p[field] = parseFloat(val) || p[field];
    window.simpanDataWorldKeServer(lb);
    window.renderOverlayStaminaBMI();
};

window.makanBekalStaminaWorld = function(recipeId) {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let wd = lb.myWorldData;
    let qty = Number((wd.staminaFoods || {})[recipeId]) || 0;
    if (qty <= 0) return;
    let cal = window.MY_KITCHEN_CALORIES[recipeId] || { kcal: 350, stamina: 40 };

    wd.staminaFoods[recipeId] = qty - 1;
    if (wd.staminaFoods[recipeId] <= 0) delete wd.staminaFoods[recipeId];
    wd.stamina = Math.min(100, (Number(wd.stamina) || 0) + cal.stamina);
    wd.lastStaminaAt = Date.now();

    window.simpanDataWorldKeServer(lb);
    window.mainkanSuaraWorld("eat");
    window.perbaruiBarStaminaHUD();
    window.renderOverlayStaminaBMI();
    window.tampilkanToastEnvMyWorld("⚡ Mengonsumsi " + cal.kcal + " kkal! Stamina pulih +" + cal.stamina + " ⚡ (Respirasi Seluler ➔ ATP).");
};

window.renderOverlayStaminaBMI = function() {
    let ov = document.getElementById("myworld-stamina-overlay");
    if (!ov) return;
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let wd = lb.myWorldData;
    let p = wd.bioProfile;
    let m = window.hitungMetabolismeTubuh(p);

    let foodKeys = Object.keys(wd.staminaFoods || {}).filter(function(k) { return (Number(wd.staminaFoods[k]) || 0) > 0; });
    let foodsHtml = foodKeys.length === 0
        ? '<div class="exp-empty-note">Belum ada bekal makanan di tas. Masak hidangan di <b>🍳 My Kitchen</b> lalu pilih <b>⚡ Simpan Bekal Stamina</b>!</div>'
        : foodKeys.map(function(rid) {
              let r = (window.MY_KITCHEN_RECIPES || []).find(function(x) { return x.id === rid; });
              let cal = window.MY_KITCHEN_CALORIES[rid] || { kcal: 350, stamina: 40 };
              if (!r) return "";
              return '<div class="exp-food-row">' +
                  '<span>' + r.ikon + ' <b>' + r.nama + '</b> (x' + wd.staminaFoods[rid] + ')<br><small>' + cal.kcal + ' kkal • Pulih +' + cal.stamina + ' ⚡ Stamina</small></span>' +
                  '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:6px 12px;" onclick="window.makanBekalStaminaWorld(\'' + rid + '\')">🍽️ Makan</button>' +
              '</div>';
          }).join('');

    ov.innerHTML =
        '<div class="ws-modal-card" style="max-width:620px;">' +
            '<div class="ws-modal-head">' +
                '<div><strong>⚡ Energi Tubuh, Stamina, &amp; Analisis BMI / BMR / TDEE</strong><small>Keterkaitan Asupan Kalori My Kitchen ➔ Respirasi Seluler (ATP) ➔ Stamina Fisik</small></div>' +
                '<button type="button" class="mypet-hud-close-btn" onclick="window.tutupOverlayStaminaBMI()">✕</button>' +
            '</div>' +
            '<div class="world-shop-body" style="display:flex; flex-direction:column; gap:10px;">' +
                '<div class="exp-card-box">' +
                    '<div class="garden-prog-top"><span>⚡ Stamina Avatar Saat Ini (Regen Pasif +1/20 dtk)</span><b>' + Math.round(wd.stamina) + ' / 100 ⚡</b></div>' +
                    '<div class="garden-prog-track" style="height:13px; margin-bottom:8px;"><div class="garden-prog-fill" style="width:' + Math.round(wd.stamina) + '%;"></div></div>' +
                    '<div style="font-size:11.5px; font-weight:900; color:#5c3210; margin-bottom:6px;">🍱 Bekal Hidangan dari My Kitchen:</div>' +
                    foodsHtml +
                '</div>' +
                '<div class="exp-card-box">' +
                    '<div style="font-size:12.5px; font-weight:900; color:#0b3954; margin-bottom:8px;">📊 Laboratorium Kalkulator BMI, BMR, &amp; TDEE (Fisiologi Metabolisme)</div>' +
                    '<div class="exp-bmi-inputs">' +
                        '<label>Kelamin<select onchange="window.ubahProfilBioStamina(\'gender\', this.value)"><option value="L"' + (p.gender === "L" ? " selected" : "") + '>Laki-laki</option><option value="P"' + (p.gender === "P" ? " selected" : "") + '>Perempuan</option></select></label>' +
                        '<label>Usia (th)<input type="number" min="10" max="80" value="' + p.age + '" onchange="window.ubahProfilBioStamina(\'age\', this.value)"></label>' +
                        '<label>Berat (kg)<input type="number" min="25" max="180" value="' + p.weightKg + '" onchange="window.ubahProfilBioStamina(\'weightKg\', this.value)"></label>' +
                        '<label>Tinggi (cm)<input type="number" min="110" max="220" value="' + p.heightCm + '" onchange="window.ubahProfilBioStamina(\'heightCm\', this.value)"></label>' +
                    '</div>' +
                    '<label class="exp-act-label">Tingkat Aktivitas Fisik Harian:' +
                        '<select onchange="window.ubahProfilBioStamina(\'activity\', this.value)">' +
                            '<option value="1.2"' + (p.activity === 1.2 ? " selected" : "") + '>1,2 — Sedenter (minim gerak / duduk)</option>' +
                            '<option value="1.375"' + (p.activity === 1.375 ? " selected" : "") + '>1,375 — Aktivitas Ringan (olahraga 1–3×/minggu)</option>' +
                            '<option value="1.55"' + (p.activity === 1.55 ? " selected" : "") + '>1,55 — Aktivitas Sedang (olahraga 3–5×/minggu)</option>' +
                            '<option value="1.725"' + (p.activity === 1.725 ? " selected" : "") + '>1,725 — Aktivitas Berat (olahraga 6–7×/minggu)</option>' +
                            '<option value="1.9"' + (p.activity === 1.9 ? " selected" : "") + '>1,9 — Sangat Berat (atlet latihan intensif)</option>' +
                        '</select>' +
                    '</label>' +
                    '<div class="exp-met-cards">' +
                        '<div class="exp-met-pill"><small>BMI (Indeks Massa Tubuh)</small><b style="color:' + m.bmiCol + ';">' + m.bmi + '</b><span>' + m.bmiKat + '</span></div>' +
                        '<div class="exp-met-pill"><small>BMR (Energi Basal)</small><b>' + m.bmr.toLocaleString("id-ID") + ' kkal</b><span>Kebutuhan organ saat istirahat total</span></div>' +
                        '<div class="exp-met-pill is-tdee"><small>TDEE (Total Harian)</small><b>' + m.tdee.toLocaleString("id-ID") + ' kkal</b><span>Target energi harian untuk jaga berat badan</span></div>' +
                    '</div>' +
                    '<div class="exp-met-note">💡 <b>Konsep Biologi:</b> <b>BMI</b> = BB(kg) / TB(m)². <b>BMR</b> (Mifflin-St Jeor) adalah energi minimum untuk bernapas, detak jantung, dan homeostasis. <b>TDEE</b> = BMR × Faktor Aktivitas. Kelebihan asupan kalori di atas TDEE disimpan sebagai glikogen/lemak, sedangkan kekurangan menurunkan cadangan energi dan stamina.</div>' +
                '</div>' +
            '</div>' +
        '</div>';
};

// =========================================================================
// 5. BUKU ENSIKLOPEDIA ALAM (BIO-DEX + MILESTONE 25% / 50% / 75% / 100%)
// =========================================================================
window.activeBioDexTab = "flora";

window.kumpulkanDataBioDexLengkap = function(lb) {
    let wd = (lb && lb.myWorldData) ? lb.myWorldData : {};
    let seen = Array.isArray(wd.bioDexSeen) ? wd.bioDexSeen : [];
    let gData = (lb && lb.myGardenData) ? lb.myGardenData : { plots: {}, seedInventory: {} };
    let pData = (lb && lb.myPetData) ? lb.myPetData : { ownedPets: {} };
    let fData = (lb && lb.myFarmData) ? lb.myFarmData : { animals: {} };
    let lData = (lb && lb.myLabData) ? lb.myLabData : { records: {} };

    let plantedIds = Object.values(gData.plots || {}).map(function(pl) { return pl && pl.plantId; });
    let seedBaseIds = Object.keys(gData.seedInventory || {}).map(function(k) { return k.split("__")[0]; });
    let farmAnimalIds = Object.values(fData.animals || {}).map(function(a) { return a && a.animalId; });
    let donated = Array.isArray(wd.museumDonated) ? wd.museumDonated : [];

    let hasSeen = function(id, extraCheck) {
        return Boolean(extraCheck || seen.indexOf(id) !== -1 || donated.indexOf(id) !== -1);
    };

    let tabs = {
        flora: (window.MY_GARDEN_CATALOG ? window.MY_GARDEN_CATALOG.plants : []).map(function(p) {
            return { id: p.id, nama: p.nama, latin: p.latin || "", ikon: "🌱", info: p.deskripsi, found: hasSeen(p.id, plantedIds.indexOf(p.id) !== -1 || seedBaseIds.indexOf(p.id) !== -1 || (wd.kitchenInventory && wd.kitchenInventory[p.id])) };
        }),
        pet: (window.MY_PET_CATALOG ? window.MY_PET_CATALOG.pets : []).map(function(p) {
            return { id: p.id, nama: p.spesies + " (" + p.namaDefault + ")", latin: p.rarity, ikon: "🐾", info: (typeof window.dapatkanBioPet === "function" ? window.dapatkanBioPet(p.id) : p.spesies), found: hasSeen("pet_" + p.id, Boolean(pData.ownedPets && pData.ownedPets[p.id])) };
        }),
        farm: (window.MY_FARM_CATALOG ? window.MY_FARM_CATALOG.animals : []).map(function(a) {
            return { id: a.id, nama: a.nama, latin: a.kategori, ikon: a.prodIkon, info: a.deskripsi, found: hasSeen("farm_" + a.id, farmAnimalIds.indexOf(a.id) !== -1) };
        }),
        fish: (window.MY_WORLD_FISH_CATALOG || []).map(function(f) {
            return { id: f.id, nama: f.nama, latin: f.latin + (f.nightOnly ? " • Nokturnal 🌙" : ""), ikon: "🐟", info: "Kelangkaan: " + f.rarity + " • Nilai jual: " + f.coin + " Coin.", found: hasSeen(f.id, Boolean(wd.fishInventory && wd.fishInventory[f.id])) };
        }),
        insect: (window.MY_WORLD_INSECT_CATALOG || []).map(function(b) {
            return { id: b.id, nama: b.nama, latin: b.latin + " (Ordo " + b.ordo + ")" + (b.nightOnly ? " • Malam 🌙" : ""), ikon: b.ikon, info: "Kelangkaan: " + b.rarity + " • Nilai jual: " + b.coin + " Coin.", found: hasSeen(b.id, Boolean(wd.insectInventory && wd.insectInventory[b.id])) };
        }),
        forage: (window.MY_WORLD_FORAGE_CATALOG || []).map(function(m) {
            return { id: m.id, nama: m.nama, latin: m.latin + " (" + m.divisi + ")", ikon: m.ikon, info: m.fakta, found: hasSeen(m.id, Boolean(wd.forageInventory && wd.forageInventory[m.id])) };
        }),
        lab: (window.MY_LAB_CATALOG ? window.MY_LAB_CATALOG.experiments : []).map(function(e) {
            let rec = lData.records && lData.records[e.id];
            return { id: e.id, nama: e.judul, latin: e.sub, ikon: e.ikon, info: e.deskripsi, found: Boolean(rec && Number(rec.completions) > 0) };
        })
    };

    let totalAll = 0, foundAll = 0;
    Object.values(tabs).forEach(function(arr) {
        arr.forEach(function(it) { totalAll++; if (it.found) foundAll++; });
    });
    let pct = totalAll > 0 ? Math.round((foundAll / totalAll) * 100) : 0;
    return { tabs: tabs, totalAll: totalAll, foundAll: foundAll, pct: pct };
};

window.bukaBioDexOverlay = function(tabKey) {
    window.resetTotalInputGerakWorld(false);
    if (tabKey) window.activeBioDexTab = tabKey;
    window.renderBioDexOverlay();
    let ov = document.getElementById("myworld-biodex-overlay");
    if (ov) ov.style.display = "flex";
};

window.tutupBioDexOverlay = function() {
    let ov = document.getElementById("myworld-biodex-overlay");
    if (ov) ov.style.display = "none";
    window.pulihkanGerakSetelahOverlayWorld();
};

window.klaimMilestoneBioDex = function(pctKey, coinG, xpG) {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let wd = lb.myWorldData;
    if (wd.bioDexClaimed.indexOf(pctKey) !== -1) return;
    let dex = window.kumpulkanDataBioDexLengkap(lb);
    if (dex.pct < parseInt(pctKey, 10)) return;

    wd.bioDexClaimed.push(pctKey);
    lb.coin = (Number(lb.coin !== undefined ? lb.coin : lb.xpTersedia) || 0) + coinG;
    lb.xpTersedia = lb.coin;
    lb.xpTotal = (Number(lb.xpTotal !== undefined ? lb.xpTotal : lb.xp) || 0) + xpG;
    lb.xp = lb.xpTotal;

    window.simpanDataWorldKeServer(lb);
    window.mainkanSuaraWorld("levelup");
    if (typeof window.perbaruiTampilanSaldoXPPet === "function") window.perbaruiTampilanSaldoXPPet();
    if (typeof window.perbaruiUIHeaderProfilSiswa === "function") window.perbaruiUIHeaderProfilSiswa();
    window.perbaruiBadgeMyWorld();
    window.renderBioDexOverlay();
};

window.renderBioDexOverlay = function() {
    let ov = document.getElementById("myworld-biodex-overlay");
    if (!ov) return;
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let wd = lb.myWorldData;
    let dex = window.kumpulkanDataBioDexLengkap(lb);
    let curTab = window.activeBioDexTab || "flora";

    let tabBtns = [
        { k: "flora",  l: "🌱 Flora" },
        { k: "fish",   l: "🐟 Ikan" },
        { k: "insect", l: "🦋 Serangga" },
        { k: "forage", l: "🍄 Jamur" },
        { k: "farm",   l: "🐄 Ternak" },
        { k: "pet",    l: "🐾 Pet" },
        { k: "lab",    l: "🧪 Lab" }
    ].map(function(t) {
        return '<button type="button" class="ws-tab-btn' + (curTab === t.k ? ' active' : '') + '" onclick="window.bukaBioDexOverlay(\'' + t.k + '\')">' + t.l + '</button>';
    }).join('');

    let milestones = [
        { pct: "25",  c: 100, x: 50 },
        { pct: "50",  c: 200, x: 100 },
        { pct: "75",  c: 350, x: 175 },
        { pct: "100", c: 600, x: 300 }
    ].map(function(m) {
        let done = wd.bioDexClaimed.indexOf(m.pct) !== -1;
        let ready = !done && dex.pct >= parseInt(m.pct, 10);
        return '<button type="button" class="exp-mile-btn' + (done ? ' is-done' : (ready ? ' is-ready' : '')) + '" ' + (ready ? ('onclick="window.klaimMilestoneBioDex(\'' + m.pct + '\',' + m.c + ',' + m.x + ')"') : 'disabled') + '>' +
            '<b>' + m.pct + '%</b><small>' + (done ? '✓ Diklaim' : (ready ? '🎁 Klaim +' + m.c + '🪙' : '🪙' + m.c)) + '</small>' +
        '</button>';
    }).join('');

    let itemsHtml = (dex.tabs[curTab] || []).map(function(it) {
        return '<div class="exp-dex-card' + (it.found ? ' is-found' : ' is-unknown') + '">' +
            '<div class="exp-dex-ico">' + (it.found ? it.ikon : '❓') + '</div>' +
            '<div style="flex:1; min-width:0;">' +
                '<div class="exp-dex-name">' + (it.found ? it.nama : 'Spesimen Belum Ditemukan') + '</div>' +
                '<div class="exp-dex-latin"><i>' + (it.found ? it.latin : 'Jelajahi My World untuk membukanya') + '</i></div>' +
                (it.found ? '<div class="exp-dex-info">' + it.info + '</div>' : '') +
            '</div>' +
        '</div>';
    }).join('');

    ov.innerHTML =
        '<div class="ws-modal-card" style="max-width:680px;">' +
            '<div class="ws-modal-head">' +
                '<div><strong>📖 Bio-Dex — Ensiklopedia Alam Pribadi</strong><small>Koleksi Terbuka: <b>' + dex.foundAll + ' / ' + dex.totalAll + ' (' + dex.pct + '%)</b></small></div>' +
                '<button type="button" class="mypet-hud-close-btn" onclick="window.tutupBioDexOverlay()">✕</button>' +
            '</div>' +
            '<div class="exp-mile-bar">' + milestones + '</div>' +
            '<div class="ws-tabs-row" style="overflow-x:auto; flex-wrap:nowrap;">' + tabBtns + '</div>' +
            '<div class="world-shop-body"><div class="exp-dex-grid">' + itemsHtml + '</div></div>' +
        '</div>';
};

// =========================================================================
// 6. FORAGING JAMUR & FLORA AIR (TERMASUK JEBAKAN AMANITA MUSCARIA)
// =========================================================================
window.myWorldLiveForage = [];
window._activeForagePick = null;

window.spawnForagingDiPetaWorld = function() {
    let ctx = window.ambilDataOpenWorldTampil();
    let unlocked = ctx.unlockedGates || [];
    let musim = window.dapatkanMusimMingguanWorld();
    let spots = [
        { x: 34, y: 73, zone: "forest" },
        { x: 46, y: 76, zone: "forest" },
        { x: 57, y: 71, zone: "forest" }
    ];
    if (musim.id === "hujan") {
        spots.push({ x: 51, y: 89, zone: "forest" }, { x: 40, y: 86, zone: "forest" });
    }
    if (unlocked.indexOf("gate_east_forest") !== -1) {
        spots.push({ x: 74, y: 86, zone: "east_forest" }, { x: 84, y: 84, zone: "east_forest" }, { x: 92, y: 76, zone: "east_forest" });
    }
    if (unlocked.indexOf("gate_lotus_bridge") !== -1) {
        spots.push({ x: 12, y: 87, zone: "island" }, { x: 14, y: 81, zone: "island" });
    }

    window.myWorldLiveForage = spots.map(function(sp, idx) {
        let pool = window.MY_WORLD_FORAGE_CATALOG.filter(function(m) {
            if (sp.zone === "island") return m.zone === "island";
            if (sp.zone === "east_forest") return m.zone === "east_forest" || m.zone === "forest";
            return m.zone === "forest" || (Math.random() < 0.25 && m.toxic);
        });
        let pick = pool[Math.floor(Math.random() * pool.length)] || window.MY_WORLD_FORAGE_CATALOG[0];
        return { uid: "frg_" + idx + "_" + Date.now(), itemId: pick.id, x: sp.x, y: sp.y };
    });
};

window.renderForageLayerWorld = function() {
    let layer = document.getElementById("myworld-forage-layer");
    if (!layer) return;
    if (window.modeKunjunganWorld) { layer.innerHTML = ""; return; }
    if (!window.myWorldLiveForage || window.myWorldLiveForage.length === 0) window.spawnForagingDiPetaWorld();

    layer.innerHTML = window.myWorldLiveForage.map(function(f) {
        let cfg = window.MY_WORLD_FORAGE_CATALOG.find(function(x) { return x.id === f.itemId; }) || window.MY_WORLD_FORAGE_CATALOG[0];
        return '<button type="button" class="ow-forage-actor' + (cfg.toxic ? ' is-redcap' : '') + '" style="left:' + f.x + '%; top:' + f.y + '%;" onclick="event.stopPropagation(); window.klikForagingWorld(\'' + f.uid + '\')" title="Periksa Spesimen Liar">' +
            '<span>' + cfg.ikon + '</span>' +
        '</button>';
    }).join('');
};

window.klikForagingWorld = function(uid) {
    if (window.modeKunjunganWorld) return;
    let item = window.myWorldLiveForage.find(function(x) { return x.uid === uid; });
    if (!item) return;
    let ws = window.myWorldState;
    let dist = Math.hypot((ws.x - item.x) * 24, (ws.y - item.y) * 15);
    if (dist > 175) {
        ws.targetX = item.x;
        ws.targetY = item.y;
        ws.autoEnterZone = "";
        window._openWorldPendingAction = { type: "forage", id: uid };
        return;
    }
    window.bukaModalForagingWorld(uid);
};

window.bukaModalForagingWorld = function(uid) {
    let item = window.myWorldLiveForage.find(function(x) { return x.uid === uid; });
    if (!item) return;
    let cfg = window.MY_WORLD_FORAGE_CATALOG.find(function(x) { return x.id === item.itemId; });
    if (!cfg) return;
    window.resetTotalInputGerakWorld(false);
    window._activeForagePick = { uid: uid, cfg: cfg };

    let ov = document.getElementById("myworld-forage-overlay");
    if (!ov) return;
    let ciriVisual = cfg.toxic
        ? "Tudung merah menyala dengan bintik-bintik putih, cincin batang (annulus), dan volva di pangkal tangkai."
        : (cfg.id === "teratai_air" ? "Kelopak merah muda mekar di permukaan air dengan daun bundar lebar mengapung." : "Tumbuh bergerombol pada kayu lembap berwarna putih/cokelat gelap tanpa bintik merah mencolok.");

    ov.innerHTML =
        '<div class="ws-modal-card" style="max-width:450px;">' +
            '<div class="ws-modal-head"><div><strong>🍄 Observasi Foraging Alam</strong><small>Identifikasi aman atau beracun sebelum memungut spesimen!</small></div><button type="button" class="mypet-hud-close-btn" onclick="window.tutupModalForagingWorld()">✕</button></div>' +
            '<div class="world-shop-body" style="text-align:center; display:flex; flex-direction:column; gap:10px; align-items:center;">' +
                '<div style="font-size:52px;">' + cfg.ikon + '</div>' +
                '<div style="font-size:15px; font-weight:900; color:#451a03;">' + cfg.nama + ' (<i>' + cfg.latin + '</i>)</div>' +
                '<div class="exp-card-box" style="text-align:left; font-size:11.5px; color:#334155;"><b>🔍 Ciri Morfologi:</b> ' + ciriVisual + '</div>' +
                '<div style="display:flex; gap:8px; width:100%;">' +
                    '<button type="button" class="mypet-green-cta sm" style="flex:1;" onclick="window.aksiKeputusanForaging(\'pick\')">🧺 Pungut ke Tas (−3 ⚡)</button>' +
                    '<button type="button" class="mypet-amber-cta sm" style="flex:1; background:linear-gradient(180deg,#fb7185,#dc2626); border-color:#7f1d1d;" onclick="window.aksiKeputusanForaging(\'avoid\')">⚠️ Hindari (Beracun!)</button>' +
                '</div>' +
            '</div>' +
        '</div>';
    ov.style.display = "flex";
};

window.tutupModalForagingWorld = function() {
    window._activeForagePick = null;
    let ov = document.getElementById("myworld-forage-overlay");
    if (ov) ov.style.display = "none";
    window.pulihkanGerakSetelahOverlayWorld();
};

window.aksiKeputusanForaging = function(aksi) {
    let pick = window._activeForagePick;
    if (!pick) return;
    let cfg = pick.cfg;
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let wd = lb.myWorldData;

    window.myWorldLiveForage = window.myWorldLiveForage.filter(function(x) { return x.uid !== pick.uid; });
    window.catatBioDexTerbuka(lb, cfg.id);

    if (aksi === "pick") {
        if (cfg.toxic) {
            wd.stamina = Math.max(0, (Number(wd.stamina) || 0) - 15);
            window.mainkanSuaraWorld("error");
            window.simpanDataWorldKeServer(lb);
            window.perbaruiBarStaminaHUD();
            window.tutupModalForagingWorld();
            window.renderForageLayerWorld();
            window.tampilkanToastEnvMyWorld("☠️ Keracunan Muskarin dari <i>Amanita muscaria</i>! Stamina −15 ⚡.");
            return;
        }
        if (!window.pakaiStaminaWorld(3, "memungut spesimen")) {
            window.tutupModalForagingWorld();
            return;
        }
        wd.forageInventory[cfg.id] = (Number(wd.forageInventory[cfg.id]) || 0) + 1;
        if (cfg.id === "jamur_tiram" || cfg.id === "jamur_kuping") {
            window.tambahBahanDapurWorld(lb, cfg.id, 1);
        }
        lb.xpTotal = (Number(lb.xpTotal) || 0) + cfg.xp;
        lb.xp = lb.xpTotal;
        window.simpanDataWorldKeServer(lb);
        window.mainkanSuaraWorld("catch");
        window.tampilkanToastEnvMyWorld("🍄 Berhasil memungut <b>" + cfg.nama + "</b> (+⭐ " + cfg.xp + " XP)! Siap didonasikan ke Museum atau dimasak di Dapur.");
    } else {
        if (cfg.toxic) {
            lb.xpTotal = (Number(lb.xpTotal) || 0) + cfg.xp;
            lb.xp = lb.xpTotal;
            window.simpanDataWorldKeServer(lb);
            window.mainkanSuaraWorld("coin");
            window.tampilkanToastEnvMyWorld("✅ Identifikasi tepat! Menghindari jamur beracun <i>Amanita muscaria</i> (+⭐ " + cfg.xp + " XP).");
        } else {
            window.tampilkanToastEnvMyWorld("ℹ️ " + cfg.nama + " sebenarnya aman & bergizi! Anda meninggalkannya di alam.");
        }
    }

    if (typeof window.perbaruiUIHeaderProfilSiswa === "function") window.perbaruiUIHeaderProfilSiswa();
    window.tutupModalForagingWorld();
    window.renderForageLayerWorld();
};

// =========================================================================
// 7. MUSEUM BIOLOGI & TAKSONOMI (DONASI + KUNCI DETERMINASI + MODE VISIT)
// =========================================================================
window.activeMuseumHall = "akuarium";
window._museumQuizTarget = null;

window.bukaModalMuseumBiologi = function() {
    window.resetTotalInputGerakWorld(false);
    window._museumQuizTarget = null;
    window.renderModalMuseumBiologi();
    let ov = document.getElementById("myworld-museum-overlay");
    if (ov) ov.style.display = "flex";
};

window.tutupModalMuseumBiologi = function() {
    window._museumQuizTarget = null;
    let ov = document.getElementById("myworld-museum-overlay");
    if (ov) ov.style.display = "none";
    window.pulihkanGerakSetelahOverlayWorld();
};

window.cekPunyaSpesimenUntukMuseum = function(lb, exId) {
    if (!lb || !lb.myWorldData) return false;
    let wd = lb.myWorldData;
    return Boolean(
        (wd.fishInventory && wd.fishInventory[exId] > 0) ||
        (wd.insectInventory && wd.insectInventory[exId] > 0) ||
        (wd.forageInventory && wd.forageInventory[exId] > 0) ||
        (wd.kitchenInventory && wd.kitchenInventory[exId] > 0)
    );
};

window.kurangiSpesimenDonasiMuseum = function(lb, exId) {
    let wd = lb.myWorldData;
    ["fishInventory", "insectInventory", "forageInventory", "kitchenInventory"].forEach(function(bagKey) {
        if (wd[bagKey] && wd[bagKey][exId] > 0) {
            wd[bagKey][exId]--;
            if (wd[bagKey][exId] <= 0) delete wd[bagKey][exId];
        }
    });
};

window.mulaiDonasiMuseum = function(exId) {
    let ex = window.MY_WORLD_MUSEUM_EXHIBITS.find(function(x) { return x.id === exId; });
    if (!ex) return;
    let tagged = ex.opts.map(function(t, i) { return { txt: t, ok: i === ex.ans }; }).sort(function() { return Math.random() - 0.5; });
    window._museumQuizTarget = { ex: ex, opts: tagged.map(function(x) { return x.txt; }), ans: tagged.findIndex(function(x) { return x.ok; }) };
    window.renderModalMuseumBiologi();
};

window.jawabKuisDonasiMuseum = function(pickedIdx) {
    let qt = window._museumQuizTarget;
    if (!qt) return;
    if (pickedIdx !== qt.ans) {
        window.mainkanSuaraWorld("error");
        window.tampilkanToastEnvMyWorld("❌ Klasifikasi taksonomi kurang tepat! Pelajari ciri spesimen lalu coba donasikan lagi.");
        window._museumQuizTarget = null;
        window.renderModalMuseumBiologi();
        return;
    }

    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let wd = lb.myWorldData;
    window.kurangiSpesimenDonasiMuseum(lb, qt.ex.id);
    if (wd.museumDonated.indexOf(qt.ex.id) === -1) wd.museumDonated.push(qt.ex.id);
    window.catatBioDexTerbuka(lb, qt.ex.id);

    lb.coin = (Number(lb.coin !== undefined ? lb.coin : lb.xpTersedia) || 0) + 60;
    lb.xpTersedia = lb.coin;
    lb.xpTotal = (Number(lb.xpTotal) || 0) + 35;
    lb.xp = lb.xpTotal;

    window.simpanDataWorldKeServer(lb);
    window.mainkanSuaraWorld("levelup");
    if (typeof window.perbaruiTampilanSaldoXPPet === "function") window.perbaruiTampilanSaldoXPPet();
    if (typeof window.perbaruiUIHeaderProfilSiswa === "function") window.perbaruiUIHeaderProfilSiswa();
    window.perbaruiBadgeMyWorld();
    window._museumQuizTarget = null;
    window.renderModalMuseumBiologi();
    window.tampilkanToastEnvMyWorld("🏛️ <b>" + qt.ex.nama + "</b> resmi dipajang di Museum Biologi! +🪙 60 Coin &amp; +⭐ 35 XP!");
};

window.renderModalMuseumBiologi = function() {
    let ov = document.getElementById("myworld-museum-overlay");
    if (!ov) return;
    let isVisit = Boolean(window.modeKunjunganWorld);
    let lb = isVisit
        ? window.leaderboardSiswaData[window.modeKunjunganWorld]
        : window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    let wd = (lb && lb.myWorldData) ? lb.myWorldData : {};
    let donated = Array.isArray(wd.museumDonated) ? wd.museumDonated : Object.values(wd.museumDonated || {});
    let hostNama = isVisit ? (lb.namaPanggilan || lb.namaLengkap || window.modeKunjunganWorld) : "Anda";

    if (window._museumQuizTarget) {
        let qt = window._museumQuizTarget;
        let letters = ["A", "B", "C", "D"];
        ov.innerHTML =
            '<div class="ws-modal-card" style="max-width:520px;">' +
                '<div class="ws-modal-head"><div><strong>🏛️ Verifikasi Taksonomi Donasi: ' + qt.ex.nama + '</strong><small>Jawab benar untuk memasang spesimen pada etalase Museum!</small></div><button type="button" class="mypet-hud-close-btn" onclick="window._museumQuizTarget=null; window.renderModalMuseumBiologi();">✕</button></div>' +
                '<div class="world-shop-body" style="display:flex; flex-direction:column; gap:10px;">' +
                    '<div class="garden-quiz-question">' + qt.ex.ikon + ' <b>' + qt.ex.nama + ' (<i>' + qt.ex.latin + '</i>)</b><br><br>' + qt.ex.q + '</div>' +
                    '<div class="garden-quiz-opts">' + qt.opts.map(function(t, i) { return '<button type="button" class="garden-quiz-opt" onclick="window.jawabKuisDonasiMuseum(' + i + ')"><b>' + letters[i] + '.</b> <span>' + t + '</span></button>'; }).join('') + '</div>' +
                '</div>' +
            '</div>';
        return;
    }

    let hall = window.activeMuseumHall || "akuarium";
    let list = window.MY_WORLD_MUSEUM_EXHIBITS.filter(function(x) { return x.hall === hall; });
    let cardsHtml = list.map(function(ex) {
        let isDonated = donated.indexOf(ex.id) !== -1;
        let hasInBag = !isVisit && !isDonated && window.cekPunyaSpesimenUntukMuseum(lb, ex.id);
        return '<div class="exp-mus-case' + (isDonated ? ' is-donated' : '') + '">' +
            '<div class="exp-mus-glass">' + (isDonated ? ex.ikon : '⬜') + '</div>' +
            '<div class="cozy-item-name" style="font-size:12px;">' + (isDonated ? ex.nama : 'Etalase Kosong') + '</div>' +
            '<div class="garden-latin-name"><i>' + (isDonated ? ex.latin : ex.nama) + '</i></div>' +
            (isDonated
                ? '<span class="cozy-tag green">✓ Terpajang</span>'
                : (isVisit
                    ? '<span class="cozy-tag neutral">Belum Terisi</span>'
                    : (hasInBag
                        ? '<button type="button" class="mypet-green-cta sm" onclick="window.mulaiDonasiMuseum(\'' + ex.id + '\')">🏛️ Donasikan (+60🪙)</button>'
                        : '<span class="cozy-tag neutral">Cari di My World</span>'))) +
        '</div>';
    }).join('');

    ov.innerHTML =
        '<div class="ws-modal-card" style="max-width:650px;">' +
            '<div class="ws-modal-head">' +
                '<div><strong>🏛️ Museum Biologi &amp; Taksonomi (' + hostNama + ')</strong><small>Koleksi Terpajang: <b>' + donated.length + ' / ' + window.MY_WORLD_MUSEUM_EXHIBITS.length + ' Spesimen</b></small></div>' +
                '<button type="button" class="mypet-hud-close-btn" onclick="window.tutupModalMuseumBiologi()">✕</button>' +
            '</div>' +
            '<div class="ws-tabs-row">' +
                '<button type="button" class="ws-tab-btn' + (hall === "akuarium" ? ' active' : '') + '" onclick="window.activeMuseumHall=\'akuarium\'; window.renderModalMuseumBiologi();">🐟 Akuarium</button>' +
                '<button type="button" class="ws-tab-btn' + (hall === "insektarium" ? ' active' : '') + '" onclick="window.activeMuseumHall=\'insektarium\'; window.renderModalMuseumBiologi();">🦋 Insektarium</button>' +
                '<button type="button" class="ws-tab-btn' + (hall === "herbarium" ? ' active' : '') + '" onclick="window.activeMuseumHall=\'herbarium\'; window.renderModalMuseumBiologi();">🌿 Herbarium &amp; Fungi</button>' +
            '</div>' +
            '<div class="world-shop-body"><div class="ws-pantry-grid">' + cardsHtml + '</div></div>' +
        '</div>';
};

// =========================================================================
// 8. 3 NPC EDUKATIF DI ALUN-ALUN MY WORLD (DIALOG + KUIS HARIAN)
// =========================================================================
window._activeNpcState = null;

window.dapatkanTanggalHariIniWorld = function() {
    let d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
};

window.renderNpcLayerWorld = function() {
    let layer = document.getElementById("myworld-npc-layer");
    if (!layer) return;
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    let doneMap = (lb && lb.myWorldData && lb.myWorldData.npcQuizDone) ? lb.myWorldData.npcQuizDone : {};
    let today = window.dapatkanTanggalHariIniWorld();

    layer.innerHTML = window.MY_WORLD_NPCS.map(function(npc) {
        let ready = !window.modeKunjunganWorld && (doneMap[npc.id] !== today);
        return '<button type="button" class="ow-npc-actor" style="left:' + npc.x + '%; top:' + npc.y + '%;" onclick="event.stopPropagation(); window.bukaDialogNpcWorld(\'' + npc.id + '\')" title="Bicara dengan ' + npc.nama + '">' +
            (ready ? '<span class="ow-npc-quest-mark">!</span>' : '') +
            '<span class="ow-npc-ico">' + npc.ikon + '</span>' +
            '<span class="ow-npc-name">' + npc.nama + '</span>' +
        '</button>';
    }).join('');
};

window.bukaDialogNpcWorld = function(npcId) {
    let npc = window.MY_WORLD_NPCS.find(function(x) { return x.id === npcId; });
    if (!npc) return;
    window.resetTotalInputGerakWorld(false);
    window.mainkanSuaraWorld("click");

    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    let today = window.dapatkanTanggalHariIniWorld();
    let alreadyDone = Boolean(window.modeKunjunganWorld || (lb && lb.myWorldData.npcQuizDone[npc.id] === today));

    let rawQ = npc.pool[Math.floor(Math.random() * npc.pool.length)];
    let tagged = rawQ.opts.map(function(t, i) { return { txt: t, ok: i === rawQ.ans }; }).sort(function() { return Math.random() - 0.5; });
    window._activeNpcState = { npc: npc, done: alreadyDone, q: rawQ.q, opts: tagged.map(function(x) { return x.txt; }), ans: tagged.findIndex(function(x) { return x.ok; }), feedback: "" };

    window.renderDialogNpcWorld();
    let ov = document.getElementById("myworld-npc-overlay");
    if (ov) ov.style.display = "flex";
};

window.tutupDialogNpcWorld = function() {
    window._activeNpcState = null;
    let ov = document.getElementById("myworld-npc-overlay");
    if (ov) ov.style.display = "none";
    window.pulihkanGerakSetelahOverlayWorld();
};

window.jawabKuisNpcWorld = function(pickedIdx) {
    let st = window._activeNpcState;
    if (!st || st.done) return;
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;

    st.done = true;
    lb.myWorldData.npcQuizDone[st.npc.id] = window.dapatkanTanggalHariIniWorld();

    if (pickedIdx === st.ans) {
        lb.coin = (Number(lb.coin !== undefined ? lb.coin : lb.xpTersedia) || 0) + st.npc.coin;
        lb.xpTersedia = lb.coin;
        lb.xpTotal = (Number(lb.xpTotal) || 0) + st.npc.xp;
        lb.xp = lb.xpTotal;
        st.feedback = '<div class="garden-quiz-feedback ok">✅ <b>Jawaban Tepat!</b> Terima kasih atas diskusinya — hadiah <b>+🪙 ' + st.npc.coin + ' Coin &amp; +⭐ ' + st.npc.xp + ' XP</b> telah ditambahkan!</div>';
        window.mainkanSuaraWorld("coin");
    } else {
        st.feedback = '<div class="garden-quiz-feedback err">❌ <b>Kurang Tepat!</b> Kunci: <b>' + st.opts[st.ans] + '</b>. Datang lagi besok untuk diskusi berikutnya!</div>';
        window.mainkanSuaraWorld("error");
    }

    window.simpanDataWorldKeServer(lb);
    if (typeof window.perbaruiTampilanSaldoXPPet === "function") window.perbaruiTampilanSaldoXPPet();
    if (typeof window.perbaruiUIHeaderProfilSiswa === "function") window.perbaruiUIHeaderProfilSiswa();
    window.perbaruiBadgeMyWorld();
    window.renderNpcLayerWorld();
    window.renderDialogNpcWorld();
};

window.renderDialogNpcWorld = function() {
    let ov = document.getElementById("myworld-npc-overlay");
    let st = window._activeNpcState;
    if (!ov || !st) return;
    let npc = st.npc;
    let letters = ["A", "B", "C", "D"];

    let bodyQuiz = st.feedback
        ? st.feedback
        : (st.done
            ? '<div class="exp-empty-note">✅ Anda sudah menyelesaikan tantangan harian bersama <b>' + npc.nama + '</b> hari ini. Kembali lagi besok ya!</div>'
            : '<div class="garden-quiz-question">🧠 <b>Tantangan Harian (+🪙 ' + npc.coin + ' &amp; +' + npc.xp + ' XP):</b><br>' + st.q + '</div>' +
              '<div class="garden-quiz-opts">' + st.opts.map(function(t, i) { return '<button type="button" class="garden-quiz-opt" onclick="window.jawabKuisNpcWorld(' + i + ')"><b>' + letters[i] + '.</b> <span>' + t + '</span></button>'; }).join('') + '</div>');

    ov.innerHTML =
        '<div class="ws-modal-card" style="max-width:520px;">' +
            '<div class="ws-modal-head"><div><strong>' + npc.ikon + ' ' + npc.nama + ' — ' + npc.peran + '</strong><small>Dialog &amp; Misi Biologi Harian My World</small></div><button type="button" class="mypet-hud-close-btn" onclick="window.tutupDialogNpcWorld()">✕</button></div>' +
            '<div class="world-shop-body" style="display:flex; flex-direction:column; gap:10px;">' +
                '<div class="exp-npc-bubble">"' + npc.salam + '"</div>' +
                bodyQuiz +
            '</div>' +
        '</div>';
};

// =========================================================================
// 9. UPGRADE ALAT & OTOMATISASI SPRINKLER + INTEGRASI OVERRIDE TERPADU
// =========================================================================
window.beliUpgradeAlatWorld = function(upId) {
    let cfg = window.MY_WORLD_UPGRADES.find(function(u) { return u.id === upId; });
    let uName = sessionStorage.getItem("username");
    let lb = window.pastikanDataV9Expansion(uName);
    if (!cfg || !lb) return;
    let wd = lb.myWorldData;
    if (wd.upgrades[upId]) return;

    let saldo = (typeof window.ambilCoinSiswa === "function") ? window.ambilCoinSiswa(uName) : 0;
    let wood = Number(wd.woodCount) || 0;
    if (wood < cfg.woodCost || saldo < cfg.coinCost) {
        return window.tampilkanCustomDialog("alert", "Sumber daya belum cukup untuk " + cfg.nama + "!\nButuh: " + cfg.woodCost + " 🪵 Kayu (Punya: " + wood + ") & " + cfg.coinCost + " 🪙 Coin (Punya: " + saldo.toLocaleString("id-ID") + ").", null, null);
    }

    if (typeof window.gunakanCoinSiswa === "function" && window.gunakanCoinSiswa(cfg.coinCost, "upgrade_" + upId, true)) {
        wd.woodCount = Math.max(0, wood - cfg.woodCost);
        wd.upgrades[upId] = true;
        if (upId === "steelAxe") { wd.hasAxe = true; wd.axeDurability = 150; }
        if (upId === "proCatch") { wd.hasFishingRod = true; wd.hasBugNet = true; }
        window.simpanDataWorldKeServer(lb);
        window.mainkanSuaraWorld("levelup");
        window.perbaruiBadgeMyWorld();
        window.renderHotbarAlatWorld();
        window.renderWorldShopUI();
        window.tampilkanToastEnvMyWorld("⬆️ Berhasil upgrade <b>" + cfg.nama + "</b>!");
    }
};

window.jalankanSprinklerOtomatisKebun = function(uName) {
    let lb = window.pastikanDataV9Expansion(uName);
    if (!lb || !lb.myWorldData.upgrades.sprinkler) return 0;
    if (typeof window.pastikanStrukturMyGarden !== "function" || typeof window.hitungStatusPetakKebun !== "function") return 0;

    window.pastikanStrukturMyGarden(uName);
    let plots = (lb.myGardenData && lb.myGardenData.plots) ? lb.myGardenData.plots : {};
    let wd = lb.myWorldData;
    let disiram = 0;

    Object.keys(plots).forEach(function(k) {
        let pObj = plots[k];
        if (!pObj || pObj.watered || wd.waterTank <= 0) return;
        let info = window.hitungStatusPetakKebun(pObj);
        if (info && (info.status === "sprout" || info.status === "growing")) {
            pObj.readyAt = Math.max(Date.now(), pObj.readyAt - Math.round(info.remainingMs * 0.15));
            pObj.watered = true;
            wd.waterTank = Math.max(0, wd.waterTank - 1);
            disiram++;
        }
    });

    if (disiram > 0) {
        window.simpanDataWorldKeServer(lb);
        if (typeof window.simpanDataKebunKeServer === "function") window.simpanDataKebunKeServer(lb);
    }
    return disiram;
};

// Pasang semua Hook V9: HUD (Bio-Dex & Sound), Gedung Museum, Layer NPC & Foraging,
// Upgrade Tab di Shop, Bekal Stamina di My Kitchen, & Efek Upgrade pada Kapak/Sumur/Tandon/Mancing/Serangga
(function pasangHookEkspansiV9() {
    // 1. Hook pemasangan UI Open-World
    let origPassUI = window.pasangUIStardewMinimapDanAnalog;
    window.pasangUIStardewMinimapDanAnalog = function() {
        if (typeof origPassUI === "function") origPassUI.apply(this, arguments);

        let modal = document.getElementById("modal-my-world");
        let stage = document.getElementById("myworld-stage");
        let camWorld = document.getElementById("myworld-camera-world");
        let box = modal ? modal.querySelector(".myworld-modal-box") : null;
        if (!modal || !stage || !camWorld || !box) return;

        // Tombol HUD: 📖 Bio-Dex & 🔊 Suara
        let hudRight = modal.querySelector(".myworld-hud-right");
        if (hudRight && !document.getElementById("btn-myworld-biodex")) {
            let btnDex = document.createElement("button");
            btnDex.type = "button";
            btnDex.id = "btn-myworld-biodex";
            btnDex.className = "world-biodex-hud-btn";
            btnDex.innerHTML = "📖 Bio-Dex";
            btnDex.onclick = function() { window.bukaBioDexOverlay(); };
            hudRight.insertBefore(btnDex, hudRight.firstChild);
        }
        if (hudRight && !document.getElementById("btn-myworld-sound")) {
            let btnSnd = document.createElement("button");
            btnSnd.type = "button";
            btnSnd.id = "btn-myworld-sound";
            btnSnd.className = "world-sound-hud-btn";
            btnSnd.title = "Hidupkan / Matikan Efek Suara";
            btnSnd.innerHTML = window.myWorldSoundMuted ? "🔇" : "🔊";
            btnSnd.onclick = function() { window.toggleSuaraWorld(); };
            hudRight.insertBefore(btnSnd, hudRight.firstChild);
        }

        // Bilah Stamina Bar di bawah Jam Stardew Valley (Kanan Atas)
        if (!document.getElementById("myworld-stamina-bar")) {
            let stBar = document.createElement("button");
            stBar.type = "button";
            stBar.id = "myworld-stamina-bar";
            stBar.className = "ow-stamina-hud";
            stBar.title = "Buka Panel Energi, Bekal Makanan, & Kalkulator BMI/BMR/TDEE";
            stBar.onclick = function(e) { e.stopPropagation(); window.bukaOverlayStaminaBMI(); };
            stage.appendChild(stBar);
        }

        // Gedung Museum Biologi di Peta & Titik Minimap
        let fac = document.getElementById("ow-facilities-layer");
        if (fac && !document.getElementById("world-zone-museum")) {
            let btnMus = document.createElement("button");
            btnMus.type = "button";
            btnMus.id = "world-zone-museum";
            btnMus.className = "world-zone-btn ow-fac-btn";
            btnMus.style.cssText = "left:43.2%; top:47.0%; width:190px; height:164px;";
            btnMus.title = "Museum Biologi & Taksonomi";
            btnMus.onclick = function(e) { e.stopPropagation(); window.arahkanAvatarKeZona("museum"); };
            btnMus.innerHTML =
                '<div class="world-zone-tag">🏛️ Museum</div>' +
                '<svg viewBox="0 0 180 135" width="164" height="122">' +
                    '<ellipse cx="90" cy="122" rx="82" ry="13" fill="rgba(20,40,35,0.24)"/>' +
                    '<rect x="14" y="106" width="152" height="14" rx="4" fill="#cbd5e1" stroke="#475569" stroke-width="3.5"/>' +
                    '<rect x="22" y="46" width="136" height="62" fill="#f8fafc" stroke="#475569" stroke-width="4"/>' +
                    '<rect x="34" y="48" width="14" height="58" fill="#e2e8f0" stroke="#64748b" stroke-width="2.5"/>' +
                    '<rect x="132" y="48" width="14" height="58" fill="#e2e8f0" stroke="#64748b" stroke-width="2.5"/>' +
                    '<path d="M72,108 L72,66 A18,18 0 0,1 108,66 L108,108 Z" fill="#0f766e" stroke="#134e4a" stroke-width="4"/>' +
                    '<polygon points="8,48 90,10 172,48" fill="#0d9488" stroke="#134e4a" stroke-width="4.5" stroke-linejoin="round"/>' +
                    '<circle cx="90" cy="34" r="9" fill="#fef08a" stroke="#78350f" stroke-width="2.5"/>' +
                '</svg>';
            fac.appendChild(btnMus);
        }

        let mm = document.getElementById("myworld-ml-minimap");
        if (mm && !mm.querySelector(".d-mus")) {
            let dot = document.createElement("span");
            dot.className = "ow-ml-dot d-mus";
            dot.style.cssText = "left:43.2%; top:47%;";
            dot.textContent = "🏛️";
            mm.insertBefore(dot, document.getElementById("ow-ml-viewport-rect"));
        }

        // Layer Foraging & NPC
        if (!document.getElementById("myworld-forage-layer")) {
            let fl = document.createElement("div");
            fl.id = "myworld-forage-layer";
            fl.className = "myworld-entities-layer";
            camWorld.appendChild(fl);
        }
        if (!document.getElementById("myworld-npc-layer")) {
            let nl = document.createElement("div");
            nl.id = "myworld-npc-layer";
            nl.className = "myworld-entities-layer";
            camWorld.appendChild(nl);
        }

        // Overlays baru
        ["myworld-biodex-overlay", "myworld-stamina-overlay", "myworld-museum-overlay", "myworld-npc-overlay", "myworld-forage-overlay", "myworld-info-overlay"].forEach(function(oid) {
            if (!document.getElementById(oid)) {
                let ov = document.createElement("div");
                ov.id = oid;
                ov.className = "myworld-inner-overlay";
                ov.style.display = "none";
                ov.onclick = function(e) {
                    if (e.target !== ov) return;
                    ov.style.display = "none";
                    window.pulihkanGerakSetelahOverlayWorld();
                };
                box.appendChild(ov);
            }
        });
    };

    // 2. Hook daftar overlay terbuka
    let origCekOv = window.apakahOverlayDalamWorldTerbuka;
    window.apakahOverlayDalamWorldTerbuka = function() {
        if (typeof origCekOv === "function" && origCekOv()) return true;
        let ids = ["myworld-biodex-overlay", "myworld-stamina-overlay", "myworld-museum-overlay", "myworld-npc-overlay", "myworld-forage-overlay", "myworld-info-overlay"];
        return ids.some(function(id) {
            let el = document.getElementById(id);
            return Boolean(el && el.style.display && el.style.display !== "none");
        });
    };

    // 3. Hook masuk zona Museum Biologi
    let origMasukV8 = window.masukKeZonaMyWorld;
    window.masukKeZonaMyWorld = function(zoneId) {
        if (zoneId === "museum") {
            let z = window.MY_WORLD_ZONES.find(function(x) { return x.id === "museum"; });
            let ws = window.myWorldState;
            if (z) { ws.x = z.exitX; ws.y = z.exitY; }
            window.resetTotalInputGerakWorld(false);
            ws.exitCooldownUntil = Date.now() + 1800;
            window.renderPosisiAvatarMyWorld(false);
            window.bukaModalMuseumBiologi();
            return;
        }
        origMasukV8.apply(this, arguments);
    };

    // 4. Hook Pending Action untuk Foraging
    let origBukaWorldV8 = window.bukaModalMyWorld;
    window.bukaModalMyWorld = function() {
        origBukaWorldV8.apply(this, arguments);
        let uName = sessionStorage.getItem("username");
        window.pastikanDataV9Expansion(uName);
        window.resetTotalInputGerakWorld(false);

        let stage = document.getElementById("myworld-stage");
        let musim = window.dapatkanMusimMingguanWorld();
        if (stage) {
            stage.classList.remove("season-semi", "season-kemarau", "season-hujan", "season-gugur");
            stage.classList.add("season-" + musim.id);
        }
        let pill = document.getElementById("myworld-env-pill");
        if (pill) {
            let wkt = window.dapatkanFaseWaktuLokalWorld();
            let cuc = window.dapatkanCuacaLokalMyWorld();
            pill.innerHTML = musim.ikon + " " + musim.nama.replace("Musim ", "") + " • " + wkt.ikon + " " + cuc.ikon;
            pill.title = musim.nama + ": " + musim.bonus + " | " + cuc.efek;
        }

        window.spawnForagingDiPetaWorld();
        window.renderForageLayerWorld();
        window.renderNpcLayerWorld();
        window.perbaruiBarStaminaHUD();

        if (!window.modeKunjunganWorld) {
            let sCnt = window.jalankanSprinklerOtomatisKebun(uName);
            if (sCnt > 0) {
                window.tampilkanToastEnvMyWorld("💦 Sprinkler menyiram otomatis <b>" + sCnt + " petak kebun</b> dari Tandon!");
            }
        }
    };

    let origTutupWorldV8 = window.tutupModalMyWorld;
    window.tutupModalMyWorld = function() {
        ["myworld-biodex-overlay", "myworld-stamina-overlay", "myworld-museum-overlay", "myworld-npc-overlay", "myworld-forage-overlay", "myworld-info-overlay"].forEach(function(id) {
            let el = document.getElementById(id);
            if (el) el.style.display = "none";
        });
        window.resetTotalInputGerakWorld(true);
        origTutupWorldV8.apply(this, arguments);
    };

    // 5. Hook Tebang Pohon (Stamina + Kapak Baja 1x Tebang + Efek Suara)
    let origTebangV8 = window.eksekusiTebangPohon;
    window.eksekusiTebangPohon = function(treeId) {
        if (!window.pakaiStaminaWorld(6, "menebang pohon")) return;
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        if (lb && lb.myWorldData.upgrades.steelAxe) window._treeHpMap[treeId] = 1;
        window.mainkanSuaraWorld("chop");
        origTebangV8(treeId);
    };

    // 6. Hook Sumur & Tandon (Stamina + Upgrade Ember 20L & Tandon 120L + Efek Suara)
    window.tarikTaliSumurManual = function() {
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        if (!lb) return;
        let maxBucket = lb.myWorldData.upgrades.bigWater ? 20 : 10;
        let gainWater = lb.myWorldData.upgrades.bigWater ? 10 : 5;
        if (lb.myWorldData.wellBucket >= maxBucket) return;
        if (window._wellDrawPct === 0 && !window.pakaiStaminaWorld(4, "menimba sumur")) return;

        window.mainkanSuaraWorld("splash");
        window._wellDrawPct = Math.min(100, window._wellDrawPct + 25);
        if (window._wellDrawPct >= 100) {
            window._wellDrawPct = 0;
            lb.myWorldData.wellBucket = Math.min(maxBucket, (Number(lb.myWorldData.wellBucket) || 0) + gainWater);
            window.simpanDataWorldKeServer(lb);
            window.renderHotbarAlatWorld();
            window.perbaruiMinimapDanJamStardew();
        }
        window.renderOverlaySumurWorld();
    };

    window.aksiTandonAirWorld = function(mode) {
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        if (!lb) return;
        let wd = lb.myWorldData;
        let maxTank = wd.upgrades.bigWater ? 120 : 60;
        if (mode === "pour") {
            let pindah = Math.min(wd.wellBucket, Math.max(0, maxTank - wd.waterTank));
            if (pindah <= 0) return;
            wd.wellBucket -= pindah; wd.waterTank += pindah;
        } else if (mode === "garden") {
            let ambil = Math.min(5, wd.waterTank, Math.max(0, 20 - wd.gardenWater));
            if (ambil <= 0) return;
            wd.waterTank -= ambil; wd.gardenWater += ambil;
        } else if (mode === "farm") {
            let ambilF = Math.min(5, wd.waterTank, Math.max(0, 20 - wd.farmWater));
            if (ambilF <= 0) return;
            wd.waterTank -= ambilF; wd.farmWater += ambilF;
        }
        window.mainkanSuaraWorld("splash");
        window.simpanDataWorldKeServer(lb);
        window.renderHotbarAlatWorld();
        window.perbaruiMinimapDanJamStardew();
        window.renderOverlayTandonWorld();
    };

    // 7. Hook Mancing & Tangkap Serangga (Stamina + Upgrade Pro Zone + Spesies Nokturnal + Bio-Dex)
    window.acakSpesiesIkanSungai = function() {
        let isNight = window.dapatkanFaseWaktuLokalWorld().id === "malam";
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        let pro = Boolean(lb && lb.myWorldData.upgrades.proCatch);
        let pool = window.MY_WORLD_FISH_CATALOG.filter(function(f) { return !f.nightOnly || isNight; });
        let weights = pool.map(function(f) {
            let w = f.chance || 15;
            if (pro && (f.rarity === "Rare" || f.rarity === "Legendary")) w *= 1.8;
            return w;
        });
        let total = weights.reduce(function(a, b) { return a + b; }, 0);
        let roll = Math.random() * total, acc = 0;
        for (let i = 0; i < pool.length; i++) {
            acc += weights[i];
            if (roll <= acc) return pool[i];
        }
        return pool[0];
    };

    let origLemparV8 = window.lemparKailMancing;
    window.lemparKailMancing = function() {
        if (!window.pakaiStaminaWorld(5, "memancing ikan")) return;
        window.mainkanSuaraWorld("splash");
        origLemparV8();
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        if (window._fishingState && lb && lb.myWorldData.upgrades.proCatch) {
            window._fishingState.zoneWidth = Math.min(52, Math.round(window._fishingState.zoneWidth * 1.4));
            window._fishingState.zoneStart = Math.round(14 + Math.random() * Math.max(8, 72 - window._fishingState.zoneWidth));
        }
    };

    let origTarikV8 = window.tarikKailMancing;
    window.tarikKailMancing = function() {
        origTarikV8();
        if (window._fishingState && window._fishingState.phase === "caught" && window._fishingState.targetFish) {
            window.mainkanSuaraWorld("catch");
            let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
            window.catatBioDexTerbuka(lb, window._fishingState.targetFish.id);
            window.simpanDataWorldKeServer(lb);
        }
    };

    let origSpawnBug = window.spawnSeranggaLiarWorld;
    window.spawnSeranggaLiarWorld = function() {
        origSpawnBug();
        let isNight = window.dapatkanFaseWaktuLokalWorld().id === "malam";
        if (isNight && Array.isArray(window.myWorldLiveInsects)) {
            let nightPool = window.MY_WORLD_INSECT_CATALOG.filter(function(b) { return b.nightOnly; });
            if (nightPool.length > 0 && window.myWorldLiveInsects.length > 0) {
                window.myWorldLiveInsects[0].bugId = nightPool[Math.floor(Math.random() * nightPool.length)].id;
            }
        }
    };

    let origBukaBug = window.bukaMiniGameSerangga;
    window.bukaMiniGameSerangga = function(bugUid) {
        if (!window.pakaiStaminaWorld(4, "mengayunkan jaring serangga")) return;
        origBukaBug(bugUid);
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        if (window._bugCatchState && lb && lb.myWorldData.upgrades.proCatch) {
            window._bugCatchState.zoneWidth = Math.min(50, Math.round(window._bugCatchState.zoneWidth * 1.4));
            window.renderMiniGameSeranggaUI();
        }
    };

    let origAyunBug = window.ayunkanJaringSerangga;
    window.ayunkanJaringSerangga = function() {
        origAyunBug();
        if (window._bugCatchState && window._bugCatchState.phase === "caught" && window._bugCatchState.bug) {
            window.mainkanSuaraWorld("catch");
            let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
            window.catatBioDexTerbuka(lb, window._bugCatchState.bug.id);
            window.simpanDataWorldKeServer(lb);
        }
    };

    // 8. Hook My Kitchen: Tambah tombol "⚡ Simpan Bekal Stamina" saat masakan matang
    let origRenderKit = window.renderMyKitchenUI;
    window.renderMyKitchenUI = function() {
        origRenderKit();
        let st = window._kitchenState;
        if (!st || st.tab !== "cooked" || !st.activeRecipe || st.claimed) return;
        let ov = document.getElementById("myworld-kitchen-overlay");
        let stove = ov ? ov.querySelector(".kit-stove-box") : null;
        if (stove && !stove.querySelector(".btn-kit-stamina-pack")) {
            let cal = window.MY_KITCHEN_CALORIES[st.activeRecipe.id] || { kcal: 380, stamina: 45 };
            let btn = document.createElement("button");
            btn.type = "button";
            btn.className = "mypet-green-cta sm btn-kit-stamina-pack";
            btn.style.cssText = "margin-top:8px; max-width:300px; background:linear-gradient(180deg,#38bdf8,#0284c7); border-color:#0c4a6e;";
            btn.innerHTML = "⚡ Simpan Bekal Stamina (" + cal.kcal + " kkal • +" + cal.stamina + " ⚡)";
            btn.onclick = function() { window.simpanMasakanKeBekalStamina(); };
            stove.appendChild(btn);
        }
    };

    window.simpanMasakanKeBekalStamina = function() {
        let st = window._kitchenState;
        if (!st || !st.activeRecipe || st.claimed) return;
        let r = st.activeRecipe;
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        if (!lb) return;
        let wd = lb.myWorldData;
        wd.staminaFoods[r.id] = (Number(wd.staminaFoods[r.id]) || 0) + 1;
        wd.totalDishesCooked = (Number(wd.totalDishesCooked) || 0) + 1;
        lb.xpTotal = (Number(lb.xpTotal) || 0) + Math.round(r.xp * 0.8);
        lb.xp = lb.xpTotal;

        st.claimed = true;
        st.claimedMsg = "⚡ <b>1 " + r.nama + "</b> disimpan ke Bekal Stamina! Klik bilah Stamina di kanan atas My World untuk memakannya.";
        window.simpanDataWorldKeServer(lb);
        window.mainkanSuaraWorld("eat");
        window.renderMyKitchenUI();
    };

    // 9. Hook World Shop: Tambah tab ⬆️ Upgrade + Bonus Musim Gugur (Ikan/Kayu +20%) & Musim Kemarau (Madu +25%)
    let origRenderShopV8 = window.renderWorldShopUI;
    window.renderWorldShopUI = function() {
        let ov = document.getElementById("myworld-shop-overlay");
        if (!ov) return;
        let tab = window.activeWorldShopTab || "gear";
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        if (!lb) return;
        let wd = lb.myWorldData;

        if (tab === "upgrades") {
            let upCards = window.MY_WORLD_UPGRADES.map(function(u) {
                let done = Boolean(wd.upgrades[u.id]);
                return '<div class="ws-item-card">' +
                    '<div class="cozy-card-top-row"><span class="cozy-tag amber">Upgrade</span><span>' + (done ? '✓ Aktif' : 'Tersedia') + '</span></div>' +
                    '<div style="font-size:36px; margin:4px 0;">' + u.ikon + '</div>' +
                    '<div class="cozy-item-name" style="font-size:12px;">' + u.nama + '</div>' +
                    '<div class="cozy-item-sub" style="flex:1;">' + u.deskripsi + '</div>' +
                    (done
                        ? '<button type="button" class="mypet-gray-cta sm" disabled>✓ Sudah Di-Upgrade</button>'
                        : '<button type="button" class="mypet-green-cta sm" onclick="window.beliUpgradeAlatWorld(\'' + u.id + '\')">🪵' + u.woodCost + ' + 🪙' + u.coinCost + '</button>') +
                '</div>';
            }).join('');

            ov.innerHTML =
                '<div class="ws-modal-card">' +
                    '<div class="ws-modal-head"><div><strong>🏪 Toko Lahan — Upgrade &amp; Otomatisasi</strong><small>Gunakan Kayu hasil tebangan + Coin untuk meningkatkan peralatan lahan.</small></div><button type="button" class="mypet-hud-close-btn" onclick="window.tutupWorldShop()">✕</button></div>' +
                    '<div class="ws-tabs-row" style="overflow-x:auto; flex-wrap:nowrap;">' +
                        '<button type="button" class="ws-tab-btn" onclick="window.gantiTabWorldShop(\'gear\')">🛠️ Alat</button>' +
                        '<button type="button" class="ws-tab-btn active" onclick="window.gantiTabWorldShop(\'upgrades\')">⬆️ Upgrade</button>' +
                        '<button type="button" class="ws-tab-btn" onclick="window.gantiTabWorldShop(\'sell\')">🐟 Ikan</button>' +
                        '<button type="button" class="ws-tab-btn" onclick="window.gantiTabWorldShop(\'bugs\')">🦋 Serangga</button>' +
                        '<button type="button" class="ws-tab-btn" onclick="window.gantiTabWorldShop(\'avatar\')">👕 Avatar</button>' +
                        '<button type="button" class="ws-tab-btn" onclick="window.gantiTabWorldShop(\'pantry\')">🧺 Bahan</button>' +
                        '<button type="button" class="ws-tab-btn" onclick="window.gantiTabWorldShop(\'decor\')">🪴 Dekor</button>' +
                    '</div>' +
                    '<div class="world-shop-body"><div class="ws-fish-sell-grid">' + upCards + '</div></div>' +
                '</div>';
            return;
        }

        origRenderShopV8();
        let tabsRow = ov.querySelector(".ws-tabs-row");
        if (tabsRow && !tabsRow.querySelector('[data-ws-tab="upgrades"]')) {
            let btnUp = document.createElement("button");
            btnUp.type = "button";
            btnUp.setAttribute("data-ws-tab", "upgrades");
            btnUp.className = "ws-tab-btn";
            btnUp.innerHTML = "⬆️ Upgrade";
            btnUp.onclick = function() { window.gantiTabWorldShop("upgrades"); };
            tabsRow.insertBefore(btnUp, tabsRow.children[1] || null);
        }
    };

    // Pending action foraging ditangani langsung di loop gerak V12 (tanpa setInterval tambahan)
})();
// =========================================================================
// 10. EKSPANSI BESAR V10:
//     - My Kitchen: Ayam Goreng, Ayam Gulai (Santan), Telur, Sup, Cap Cay,
//       Sereal, Susu, Milo, + 10 Jajanan Ciki-Ciki
//     - 20 Spesies Serangga (Insektarium) — Peta Hanya Tulisan "Serangga!"
//     - 20 Spesies Fungi + Pemisahan Hall Herbarium & Fungi di Museum/Bio-Dex
//     - 8 Dekorasi Natal di World Shop (Bisa Diletakkan Bebas di Peta)
// =========================================================================

// --- A. PERLUASAN BAHAN DAPUR, RESEP MY KITCHEN, & 10 JAJANAN CIKI-CIKI ---
(function perluasDapurDanJajananV10() {
    if (!window.MY_KITCHEN_INGREDIENTS) window.MY_KITCHEN_INGREDIENTS = {};
    Object.assign(window.MY_KITCHEN_INGREDIENTS, {
        daging_ayam: { nama: "Daging Ayam",     ikon: "🍗", gizi: "Protein Hewani, Niasin, & Vitamin B6", kat: "protein", hargaBeli: 60 },
        santan:      { nama: "Santan Kelapa",   ikon: "🥥", gizi: "Lemak Nabati (Asam Laurat)",           kat: "lemak",   hargaBeli: 30 },
        sereal:      { nama: "Sereal Gandum",   ikon: "🥣", gizi: "Karbohidrat Kompleks & Serat Pangan",  kat: "karbo",   hargaBeli: 45 },
        milo:        { nama: "Bubuk Milo Malt", ikon: "🍫", gizi: "Ekstrak Malt, Kakao, & Vitamin B",     kat: "karbo",   hargaBeli: 50 },
        kentang:     { nama: "Kentang Segar",   ikon: "🥔", gizi: "Karbohidrat Pati & Kalium",            kat: "karbo",   hargaBeli: 30 },
        singkong:    { nama: "Singkong",        ikon: "🍠", gizi: "Karbohidrat Energi & Serat",           kat: "karbo",   hargaBeli: 25 }
    });

    let resepBaru = [
        { id: "ayam_goreng",  nama: "Ayam Goreng",          ikon: "🍗", req: ["daging_ayam"],                             coin: 145, xp: 24, petFoodId: "food_fresh",  petFoodNama: "Fresh Meal",   gizi: "Protein Hewani & Energi Lemak",           kcal: 460, stamina: 56 },
        { id: "ayam_gulai",   nama: "Ayam Gulai Santan",    ikon: "🍛", req: ["daging_ayam", "santan"],                   coin: 230, xp: 38, petFoodId: "food_feast",  petFoodNama: "Hearty Feast", gizi: "Protein Hewani + Asam Lemak Santan",      kcal: 580, stamina: 72 },
        { id: "telur_goreng", nama: "Telur Goreng",         ikon: "🍳", req: ["telur"],                                   coin: 95,  xp: 16, petFoodId: "food_daily",  petFoodNama: "Pakan Harian", gizi: "Protein Albumin & Lemak Kuning Telur",    kcal: 240, stamina: 30 },
        { id: "telur_rebus",  nama: "Telur Rebus",          ikon: "🥚", req: ["telur"],                                   coin: 90,  xp: 15, petFoodId: "food_daily",  petFoodNama: "Pakan Harian", gizi: "Protein Murni Rendah Minyak",             kcal: 180, stamina: 25 },
        { id: "sup_sayur",    nama: "Sup Sayur Segar",      ikon: "🍲", req: ["wortel", "bayam", "kentang"],              coin: 195, xp: 32, petFoodId: "food_nutri",  petFoodNama: "Nutri Bowl",   gizi: "Karbohidrat + Zat Besi + Beta-Karoten",   kcal: 290, stamina: 36 },
        { id: "ikan_goreng",  nama: "Ikan Goreng",          ikon: "🐟", req: ["ikan_mujair"],                             coin: 165, xp: 28, petFoodId: "food_fresh",  petFoodNama: "Fresh Meal",   gizi: "Protein Hewani & Fosfor",                 kcal: 390, stamina: 48 },
        { id: "tumis_sayur",  nama: "Tumis Sayur-Sayuran",  ikon: "🥗", req: ["bayam", "brokoli", "tomat"],               coin: 215, xp: 36, petFoodId: "food_nutri",  petFoodNama: "Nutri Bowl",   gizi: "Serat Tinggi + Vitamin A, C, & K",        kcal: 260, stamina: 34 },
        { id: "cap_cay",      nama: "Cap Cay Spesial",      ikon: "🥘", req: ["wortel", "brokoli", "telur", "tomat"],     coin: 285, xp: 48, petFoodId: "food_feast",  petFoodNama: "Hearty Feast", gizi: "Protein + Beragam Mikronutrien Sayuran",  kcal: 410, stamina: 52 },
        { id: "sereal_susu",  nama: "Semangkuk Sereal",     ikon: "🥣", req: ["sereal", "susu"],                          coin: 185, xp: 30, petFoodId: "food_nutri",  petFoodNama: "Nutri Bowl",   gizi: "Karbohidrat Kompleks + Kalsium Susu",     kcal: 350, stamina: 44 },
        { id: "susu_hangat",  nama: "Susu Segar Hangat",    ikon: "🥛", req: ["susu"],                                    coin: 110, xp: 18, petFoodId: "food_daily",  petFoodNama: "Pakan Harian", gizi: "Kalsium, Protein Kasein, & Laktosa",      kcal: 210, stamina: 28 },
        { id: "milo_susu",    nama: "Milo Susu Energi",     ikon: "🍫", req: ["milo", "susu"],                            coin: 195, xp: 32, petFoodId: "food_nutri",  petFoodNama: "Nutri Bowl",   gizi: "Malt Energi + Kalsium & Vitamin B",       kcal: 370, stamina: 46 }
    ];

    if (!Array.isArray(window.MY_KITCHEN_RECIPES)) window.MY_KITCHEN_RECIPES = [];
    if (!window.MY_KITCHEN_CALORIES) window.MY_KITCHEN_CALORIES = {};

    resepBaru.forEach(function(r) {
        if (!window.MY_KITCHEN_RECIPES.some(function(x) { return x.id === r.id; })) {
            window.MY_KITCHEN_RECIPES.push({
                id: r.id, nama: r.nama, ikon: r.ikon, req: r.req,
                coin: r.coin, xp: r.xp, petFoodId: r.petFoodId,
                petFoodNama: r.petFoodNama, gizi: r.gizi
            });
        }
        window.MY_KITCHEN_CALORIES[r.id] = { kcal: r.kcal, stamina: r.stamina };
    });

    // 10 Jajanan Ciki-Ciki (Beli di World Shop & Bisa Dimakan untuk Stamina)
    window.MY_WORLD_SNACKS_CATALOG = [
        { id: "ciki_kentang",  nama: "Keripik Kentang",     ikon: "🥔", harga: 25, kcal: 160, stamina: 16, gizi: "Karbohidrat & Natrium (Camilan)" },
        { id: "ciki_singkong", nama: "Keripik Singkong",    ikon: "🍠", harga: 20, kcal: 150, stamina: 15, gizi: "Pati Singkong Goreng (Camilan)" },
        { id: "ciki_popcorn",  nama: "Pop Corn Mentega",    ikon: "🍿", harga: 25, kcal: 170, stamina: 18, gizi: "Serat Jagung & Lemak Mentega" },
        { id: "ciki_makaroni", nama: "Makaroni Pedas",      ikon: "🌶️", harga: 22, kcal: 155, stamina: 16, gizi: "Karbohidrat Gandum & Kapsaisin" },
        { id: "ciki_pisang",   nama: "Keripik Pisang",      ikon: "🍌", harga: 24, kcal: 165, stamina: 17, gizi: "Kalium & Gula Alami Pisang" },
        { id: "ciki_tempe",    nama: "Keripik Tempe",       ikon: "🫘", harga: 28, kcal: 180, stamina: 20, gizi: "Protein Nabati Kedelai Renyah" },
        { id: "ciki_keju",     nama: "Stik Keju Ciki",      ikon: "🧀", harga: 30, kcal: 190, stamina: 21, gizi: "Kalsium & Lemak Keju" },
        { id: "ciki_wafer",    nama: "Wafer Cokelat",       ikon: "🍫", harga: 26, kcal: 175, stamina: 18, gizi: "Sukrosa Cepat Serap & Kakao" },
        { id: "ciki_kacang",   nama: "Kacang Atom Gurih",   ikon: "🥜", harga: 24, kcal: 170, stamina: 18, gizi: "Lemak Nabati & Protein Kacang" },
        { id: "ciki_jagung",   nama: "Ciki Ring Jagung",    ikon: "🥨", harga: 22, kcal: 150, stamina: 15, gizi: "Tepung Jagung & Kalori Ringan" }
    ];

    window.MY_WORLD_SNACKS_CATALOG.forEach(function(sn) {
        window.MY_KITCHEN_CALORIES[sn.id] = { kcal: sn.kcal, stamina: sn.stamina };
    });
})();

window.beliJajananCikiShop = function(snackId) {
    let sn = (window.MY_WORLD_SNACKS_CATALOG || []).find(function(x) { return x.id === snackId; });
    let uName = sessionStorage.getItem("username");
    let lb = window.pastikanDataV9Expansion(uName);
    if (!sn || !lb) return;

    let saldo = (typeof window.ambilCoinSiswa === "function") ? window.ambilCoinSiswa(uName) : 0;
    if (saldo < sn.harga) {
        return window.tampilkanCustomDialog("alert", "Saldo Coin belum mencukupi untuk membeli " + sn.nama + " (" + sn.harga + " Coin).", null, null);
    }
    if (typeof window.gunakanCoinSiswa === "function" && window.gunakanCoinSiswa(sn.harga, "beli_ciki_" + snackId, true)) {
        lb.myWorldData.staminaFoods[snackId] = (Number(lb.myWorldData.staminaFoods[snackId]) || 0) + 1;
        window.simpanDataWorldKeServer(lb);
        window.mainkanSuaraWorld("coin");
        window.perbaruiBadgeMyWorld();
        window.renderWorldShopUI();
    }
};

// --- B. 8 DEKORASI NATAL DI WORLD SHOP ---
(function tambahDekorasiNatalV10() {
    if (!Array.isArray(window.MY_WORLD_DECOR_CATALOG)) window.MY_WORLD_DECOR_CATALOG = [];
    let xmasItems = [
        { id: "wd_xmas_tree",     nama: "Pohon Natal Berhias",    harga: 120, ikon: "🎄", isChristmas: true, deskripsi: "Pohon cemara Natal berkilau untuk menghias halaman rumah." },
        { id: "wd_xmas_snowman",  nama: "Manusia Salju",          harga: 95,  ikon: "⛄", isChristmas: true, deskripsi: "Boneka salju ceria bertopi dan syal musim dingin." },
        { id: "wd_xmas_gift",     nama: "Tumpukan Kado Natal",    harga: 55,  ikon: "🎁", isChristmas: true, deskripsi: "Kotak kado berpita merah-emas untuk diletakkan di bawah pohon." },
        { id: "wd_xmas_bell",     nama: "Lonceng Natal Emas",     harga: 65,  ikon: "🔔", isChristmas: true, deskripsi: "Lonceng perayaan Natal di pintu rumah atau alun-alun." },
        { id: "wd_xmas_sock",     nama: "Kaos Kaki Natal",        harga: 45,  ikon: "🧦", isChristmas: true, deskripsi: "Hiasan kaos kaki Natal merah hangat." },
        { id: "wd_xmas_reindeer", nama: "Patung Rusa Kutub",      harga: 130, ikon: "🦌", isChristmas: true, deskripsi: "Ornamen rusa kutub penarik kereta musim dingin." },
        { id: "wd_xmas_sleigh",   nama: "Kereta Salju Santa",     harga: 180, ikon: "🛷", isChristmas: true, deskripsi: "Dekorasi kereta salju klasik edisi Natal spesial." },
        { id: "wd_xmas_star",     nama: "Bintang Natal Bercahaya",harga: 85,  ikon: "🌟", isChristmas: true, deskripsi: "Ornamen bintang emas terang yang tampak indah saat malam." }
    ];
    xmasItems.forEach(function(it) {
        if (!window.MY_WORLD_DECOR_CATALOG.some(function(x) { return x.id === it.id; })) {
            window.MY_WORLD_DECOR_CATALOG.push(it);
        }
    });
})();

// --- C. 20 SPESIES SERANGGA (INSEKTARIUM) — PETA HANYA TULISAN "Serangga!" ---
window.MY_WORLD_INSECT_CATALOG = [
    { id: "kupu_kuning",      nama: "Kupu-Kupu Kuning",        latin: "Eurema hecabe",              ordo: "Lepidoptera", rarity: "Common",    coin: 12,  xp: 4,  zoneWidth: 34, speed: 2.0, ikon: "🦋", zones: ["yard", "forest"] },
    { id: "capung_hijau",     nama: "Capung Jarum Hijau",      latin: "Agriocnemis femina",         ordo: "Odonata",     rarity: "Common",    coin: 14,  xp: 5,  zoneWidth: 32, speed: 2.1, ikon: "🪰", zones: ["river", "yard"] },
    { id: "belalang_kayu",    nama: "Belalang Kayu",           latin: "Valanga nigricornis",        ordo: "Orthoptera",  rarity: "Common",    coin: 14,  xp: 5,  zoneWidth: 31, speed: 2.1, ikon: "🦗", zones: ["yard", "forest"] },
    { id: "kepik_tujuh",      nama: "Kumbang Koksi (Kepik)",   latin: "Coccinella septempunctata",  ordo: "Coleoptera",  rarity: "Common",    coin: 16,  xp: 5,  zoneWidth: 30, speed: 2.2, ikon: "🐞", zones: ["yard", "forest"] },
    { id: "semut_rangrang",   nama: "Semut Rangrang",          latin: "Oecophylla smaragdina",      ordo: "Hymenoptera", rarity: "Common",    coin: 12,  xp: 4,  zoneWidth: 33, speed: 2.0, ikon: "🐜", zones: ["yard", "forest"] },
    { id: "jangkrik_kalung",  nama: "Jangkrik Kalung",         latin: "Gryllus bimaculatus",        ordo: "Orthoptera",  rarity: "Common",    coin: 15,  xp: 5,  zoneWidth: 30, speed: 2.2, ikon: "🦗", zones: ["yard", "forest"] },
    { id: "lebah_kayu",       nama: "Lebah Kayu Hitam",        latin: "Xylocopa latipes",           ordo: "Hymenoptera", rarity: "Common",    coin: 18,  xp: 6,  zoneWidth: 29, speed: 2.3, ikon: "🐝", zones: ["yard", "forest"] },
    { id: "belalang_sembah",  nama: "Belalang Sembah",         latin: "Hierodula vitrea",           ordo: "Mantodea",    rarity: "Uncommon",  coin: 26,  xp: 9,  zoneWidth: 25, speed: 2.5, ikon: "🦗", zones: ["forest"] },
    { id: "tonggeret",        nama: "Tonggeret Hutan",         latin: "Dundubia vaginata",          ordo: "Hemiptera",   rarity: "Uncommon",  coin: 28,  xp: 9,  zoneWidth: 24, speed: 2.6, ikon: "🪲", zones: ["forest", "east_forest"] },
    { id: "capung_merah",     nama: "Capung Sambar Merah",     latin: "Neurothemis terminata",      ordo: "Odonata",     rarity: "Uncommon",  coin: 25,  xp: 8,  zoneWidth: 25, speed: 2.5, ikon: "🪰", zones: ["river", "island"] },
    { id: "undur_undur",      nama: "Undur-Undur Dewasa",      latin: "Myrmeleon frontalis",        ordo: "Neuroptera",  rarity: "Uncommon",  coin: 30,  xp: 10, zoneWidth: 24, speed: 2.6, ikon: "🪰", zones: ["forest", "yard"] },
    { id: "belalang_ranting", nama: "Belalang Ranting",        latin: "Phobaeticus serratipes",     ordo: "Phasmatodea", rarity: "Uncommon",  coin: 34,  xp: 11, zoneWidth: 23, speed: 2.7, ikon: "🦗", zones: ["forest", "east_forest"] },
    { id: "kupu_raja",        nama: "Kupu-Kupu Raja",          latin: "Danaus plexippus",           ordo: "Lepidoptera", rarity: "Uncommon",  coin: 32,  xp: 11, zoneWidth: 23, speed: 2.7, ikon: "🦋", zones: ["yard", "island"] },
    { id: "kumbang_badak",    nama: "Kumbang Badak",           latin: "Oryctes rhinoceros",         ordo: "Coleoptera",  rarity: "Rare",      coin: 52,  xp: 16, zoneWidth: 19, speed: 3.1, ikon: "🪲", zones: ["forest", "east_forest"] },
    { id: "kupu_sayap",       nama: "Kupu-Kupu Sayap Burung",  latin: "Ornithoptera priamus",       ordo: "Lepidoptera", rarity: "Rare",      coin: 66,  xp: 20, zoneWidth: 18, speed: 3.2, ikon: "🦋", zones: ["east_forest", "island"] },
    { id: "kunang_kunang",    nama: "Kunang-Kunang",           latin: "Pteroptyx malaccae",         ordo: "Coleoptera",  rarity: "Rare",      coin: 62,  xp: 20, zoneWidth: 18, speed: 3.2, ikon: "✨", zones: ["yard", "forest", "river"], nightOnly: true },
    { id: "kumbang_tanduk",   nama: "Kumbang Tanduk Tiga",     latin: "Chalcosoma atlas",           ordo: "Coleoptera",  rarity: "Rare",      coin: 72,  xp: 22, zoneWidth: 17, speed: 3.3, ikon: "🪲", zones: ["east_forest"] },
    { id: "belalang_anggrek", nama: "Belalang Anggrek",        latin: "Hymenopus coronatus",        ordo: "Mantodea",    rarity: "Rare",      coin: 78,  xp: 24, zoneWidth: 17, speed: 3.3, ikon: "🌸", zones: ["east_forest", "island"] },
    { id: "kumbang_emas",     nama: "Kumbang Rusa Emas",       latin: "Cyclommatus metallifer",     ordo: "Coleoptera",  rarity: "Legendary", coin: 135, xp: 38, zoneWidth: 13, speed: 3.8, ikon: "🪲", zones: ["east_forest"] },
    { id: "ngengat_bulan",    nama: "Ngengat Bulan",           latin: "Actias selene",              ordo: "Lepidoptera", rarity: "Legendary", coin: 145, xp: 42, zoneWidth: 13, speed: 3.8, ikon: "🦋", zones: ["east_forest"], nightOnly: true }
];

// --- D. 20 SPESIES FUNGI + TERATAI AIR (FORAGING & MUSEUM FUNGI TERPISAH) ---
window.MY_WORLD_FORAGE_CATALOG = [
    { id: "jamur_tiram",       nama: "Jamur Tiram Putih",      latin: "Pleurotus ostreatus",     divisi: "Basidiomycota", ikon: "🍄", coin: 24, xp: 8,  toxic: false, zone: "forest",      fakta: "Basidiomycota saprofit pada kayu lapuk yang kaya protein nabati dan beta-glukan." },
    { id: "jamur_kuping",      nama: "Jamur Kuping Hitam",     latin: "Auricularia auricula",    divisi: "Basidiomycota", ikon: "🍄", coin: 28, xp: 9,  toxic: false, zone: "forest",      fakta: "Basidiomycota bertekstur kenyal menyerupai daun telinga yang kaya zat besi." },
    { id: "jamur_merang",      nama: "Jamur Merang",           latin: "Volvariella volvacea",    divisi: "Basidiomycota", ikon: "🍄", coin: 25, xp: 8,  toxic: false, zone: "forest",      fakta: "Jamur pangan tropis yang tumbuh subur pada substrat jerami padi lembap." },
    { id: "jamur_shiitake",    nama: "Jamur Shiitake",         latin: "Lentinula edodes",        divisi: "Basidiomycota", ikon: "🍄", coin: 34, xp: 11, toxic: false, zone: "forest",      fakta: "Jamur bertudung cokelat kaya senyawa lentinan peningkat imunitas." },
    { id: "jamur_kancing",     nama: "Jamur Kancing",          latin: "Agaricus bisporus",       divisi: "Basidiomycota", ikon: "🍄", coin: 22, xp: 7,  toxic: false, zone: "forest",      fakta: "Basidiomycota yang paling luas dibudidayakan di dunia, sumber vitamin D & selenium." },
    { id: "jamur_enoki",       nama: "Jamur Enoki",            latin: "Flammulina velutipes",    divisi: "Basidiomycota", ikon: "🍄", coin: 30, xp: 10, toxic: false, zone: "forest",      fakta: "Jamur bertangkai panjang putih bergerombol yang tumbuh di kayu gugur lembap." },
    { id: "jamur_lingzhi",     nama: "Jamur Lingzhi",          latin: "Ganoderma lucidum",       divisi: "Basidiomycota", ikon: "🍄", coin: 52, xp: 16, toxic: false, zone: "east_forest", fakta: "Jamur kayu mengilap berkhasiat obat tradisional dengan senyawa triterpenoid." },
    { id: "jamur_truffle",     nama: "Jamur Truffle Hitam",    latin: "Tuber melanosporum",      divisi: "Ascomycota",    ikon: "🍄", coin: 95, xp: 28, toxic: false, zone: "east_forest", fakta: "Ascomycota ektomikoriza bawah tanah yang bersimbiosis dengan akar pohon hutan." },
    { id: "jamur_morel",       nama: "Jamur Morel",            latin: "Morchella esculenta",     divisi: "Ascomycota",    ikon: "🍄", coin: 68, xp: 20, toxic: false, zone: "east_forest", fakta: "Ascomycota bertudung berongga menyerupai sarang lebah (askokarp)." },
    { id: "jamur_payung",      nama: "Jamur Payung Kelapa",    latin: "Macrolepiota procera",    divisi: "Basidiomycota", ikon: "🍄", coin: 36, xp: 11, toxic: false, zone: "forest",      fakta: "Basidiomycota bertudung lebar seperti payung dengan sisik cokelat halus." },
    { id: "jamur_bola",        nama: "Jamur Puffball",         latin: "Lycoperdon perlatum",     divisi: "Basidiomycota", ikon: "🍄", coin: 32, xp: 10, toxic: false, zone: "forest",      fakta: "Basidiomycota berbentuk bola putih yang melepaskan awan basidiospora saat matang." },
    { id: "jamur_karang",      nama: "Jamur Karang",           latin: "Ramaria botrytis",        divisi: "Basidiomycota", ikon: "🍄", coin: 44, xp: 13, toxic: false, zone: "east_forest", fakta: "Basidiomycota bercabang menyerupai terumbu karang di lantai hutan lembap." },
    { id: "jamur_cawan",       nama: "Jamur Cawan Merah",      latin: "Sarcoscypha coccinea",    divisi: "Ascomycota",    ikon: "🍄", coin: 46, xp: 14, toxic: false, zone: "east_forest", fakta: "Ascomycota dengan badan buah apotesium berbentuk cawan merah cerah." },
    { id: "jamur_biolum",      nama: "Jamur Menyala",          latin: "Mycena chlorophos",       divisi: "Basidiomycota", ikon: "🍄", coin: 78, xp: 24, toxic: false, zone: "east_forest", fakta: "Basidiomycota tropis yang memancarkan cahaya hijau bioluminesensi di malam hari." },
    { id: "jamur_tempe",       nama: "Kapang Tempe",           latin: "Rhizopus oryzae",         divisi: "Zygomycota",    ikon: "🍄", coin: 26, xp: 9,  toxic: false, zone: "forest",      fakta: "Zygomycota berhifa senositik (tanpa sekat) yang memfermentasi kedelai menjadi tempe." },
    { id: "jamur_oncom",       nama: "Kapang Oncom Merah",     latin: "Neurospora crassa",       divisi: "Ascomycota",    ikon: "🍄", coin: 28, xp: 9,  toxic: false, zone: "forest",      fakta: "Ascomycota penghasil spora jingga yang berperan dalam fermentasi oncom dan riset genetika." },
    { id: "jamur_penicillium", nama: "Kapang Penisilin",       latin: "Penicillium notatum",     divisi: "Ascomycota",    ikon: "🍄", coin: 58, xp: 18, toxic: false, zone: "east_forest", fakta: "Ascomycota penghasil antibiotik penisilin pertama yang ditemukan Alexander Fleming." },
    { id: "amanita_racun",     nama: "Jamur Lalat (Beracun)",  latin: "Amanita muscaria",        divisi: "Basidiomycota", ikon: "🍄", coin: 0,  xp: 14, toxic: true,  zone: "east_forest", fakta: "Basidiomycota bertudung merah berbintik putih yang mengandung muskarin dan asam ibotenat." },
    { id: "amanita_maut",      nama: "Tudung Maut (Beracun)",  latin: "Amanita phalloides",      divisi: "Basidiomycota", ikon: "🍄", coin: 0,  xp: 18, toxic: true,  zone: "east_forest", fakta: "Mengandung toksin mematikan amatoxin (alfa-amanitin) yang menghambat RNA polimerase II hati." },
    { id: "galerina_racun",    nama: "Galerina Kayu (Beracun)",latin: "Galerina marginata",      divisi: "Basidiomycota", ikon: "🍄", coin: 0,  xp: 16, toxic: true,  zone: "forest",      fakta: "Jamur kayu cokelat kecil yang memproduksi senyawa amatoxin berbahaya bagi organ hati." },
    { id: "teratai_air",       nama: "Teratai Merah Muda",     latin: "Nymphaea rubra",          divisi: "Magnoliophyta", ikon: "🪷", coin: 48, xp: 15, toxic: false, zone: "island",      isPlant: true, fakta: "Tumbuhan hidrofit berdaun lebar mengapung dengan jaringan aerenkim." }
];

// --- E. SUSUN ULANG ETALASE MUSEUM: PISAHKAN AKUARIUM, INSEKTARIUM (20), HERBARIUM, & FUNGI (20) ---
(function bangunEtalaseMuseum4HallV10() {
    let akuarium = [
        { id: "ikan_mujair",     hall: "akuarium", nama: "Ikan Mujair",        latin: "Oreochromis mossambicus", ikon: "🐟", q: "Berdasarkan penyusun rangkanya, Ikan Mujair termasuk kelas...", opts: ["Osteichthyes (Ikan bertulang sejati)", "Chondrichthyes (Ikan bertulang rawan)", "Amphibia", "Reptilia"], ans: 0 },
        { id: "ikan_gurame",     hall: "akuarium", nama: "Ikan Gurame",        latin: "Osphronemus goramy",      ikon: "🐠", q: "Alat pernapasan tambahan ikan gurame untuk mengambil O2 langsung dari udara adalah...", opts: ["Labirin", "Pundi-pundi udara", "Trakea serangga", "Stomata"], ans: 0 },
        { id: "ikan_koi",        hall: "akuarium", nama: "Ikan Koi Kohaku",    latin: "Cyprinus rubrofuscus",    ikon: "🐟", q: "Ikan Koi merupakan anggota famili ikan air tawar...", opts: ["Cyprinidae", "Felidae", "Poaceae", "Formicidae"], ans: 0 },
        { id: "ikan_arwana",     hall: "akuarium", nama: "Arwana Super Red",   latin: "Scleropages formosus",    ikon: "🐉", q: "Habitat alami Arwana Super Red yang dilindungi di Indonesia berasal dari pulau...", opts: ["Kalimantan", "Bali", "Lombok", "Madura"], ans: 0 },
        { id: "ikan_lele_malam", hall: "akuarium", nama: "Lele Raksasa Malam", latin: "Clarias batrachus",       ikon: "🐟", q: "Sungut (kumis) pada ikan lele nokturnal berfungsi utama sebagai...", opts: ["Kemoreseptor dan mekanoreseptor pencari mangsa", "Alat fotosintesis", "Sayap berenang", "Kelenjar racun"], ans: 0 },
        { id: "ikan_belida",     hall: "akuarium", nama: "Belida Emas",        latin: "Chitala lopis",           ikon: "🐟", q: "Ikan Belida memiliki sirip anal panjang menyatu hingga ekor dan termasuk fauna perairan...", opts: ["Air tawar sungai tropis", "Laut dalam kutub", "Gurun pasir", "Puncak gunung es"], ans: 0 }
    ];

    let allOrdos = ["Lepidoptera", "Odonata", "Orthoptera", "Coleoptera", "Hymenoptera", "Mantodea", "Hemiptera", "Neuroptera", "Phasmatodea"];
    let insektarium = window.MY_WORLD_INSECT_CATALOG.map(function(b) {
        let decoys = allOrdos.filter(function(o) { return o !== b.ordo; }).sort(function() { return Math.random() - 0.5; }).slice(0, 3);
        return {
            id: b.id, hall: "insektarium", nama: b.nama, latin: b.latin, ikon: b.ikon,
            q: "Dalam klasifikasi kelas Insecta, " + b.nama + " (" + b.latin + ") termasuk ke dalam ordo...",
            opts: [b.ordo].concat(decoys), ans: 0
        };
    });

    let herbarium = [
        { id: "teratai_air", hall: "herbarium", nama: "Teratai Merah Muda", latin: "Nymphaea rubra",        ikon: "🪷", q: "Jaringan berongga udara pada tangkai daun teratai agar tetap mengapung adalah...", opts: ["Aerenkim", "Sklerenkim", "Velamen", "Kambium gabus"], ans: 0 },
        { id: "padi",        hall: "herbarium", nama: "Padi Sawah",         latin: "Oryza sativa",          ikon: "🌾", q: "Padi berakar serabut dan bertulang daun sejajar sehingga masuk kelas...", opts: ["Monocotyledonae", "Dicotyledonae", "Gymnospermae", "Bryopsida"], ans: 0 },
        { id: "kedelai",     hall: "herbarium", nama: "Kedelai Kuning",     latin: "Glycine max",           ikon: "🫘", q: "Kedelai bersimbiosis dengan Rhizobium dan termasuk famili...", opts: ["Fabaceae", "Poaceae", "Orchidaceae", "Asteraceae"], ans: 0 },
        { id: "bayam",       hall: "herbarium", nama: "Bayam Hijau",        latin: "Amaranthus tricolor",   ikon: "🥬", q: "Mineral mikro utama pada daun bayam untuk menyusun hemoglobin adalah...", opts: ["Zat besi (Fe)", "Natrium (Na)", "Yodium (I)", "Helium (He)"], ans: 0 },
        { id: "jagung",      hall: "herbarium", nama: "Jagung Manis",       latin: "Zea mays",              ikon: "🌽", q: "Jalur fiksasi karbon fotosintesis yang membuat jagung efisien di iklim panas adalah...", opts: ["Jalur C4", "Kemosintesis", "Fermentasi laktat", "Respirasi anaerob"], ans: 0 },
        { id: "wortel",      hall: "herbarium", nama: "Wortel",             latin: "Daucus carota",         ikon: "🥕", q: "Bagian umbi jingga pada wortel merupakan hasil modifikasi dari organ...", opts: ["Akar tunggang (umbi akar)", "Daun sejati", "Kelopak bunga", "Stolon"], ans: 0 },
        { id: "brokoli",     hall: "herbarium", nama: "Brokoli Segar",      latin: "Brassica oleracea",     ikon: "🥦", q: "Bagian kepala hijau brokoli yang dikonsumsi adalah modifikasi dari...", opts: ["Kuncup bunga majemuk", "Umbi lapis", "Rimpang bawah tanah", "Akar napas"], ans: 0 },
        { id: "alpukat",     hall: "herbarium", nama: "Alpukat Mentega",    latin: "Persea americana",      ikon: "🥑", q: "Kandungan makronutrien sehat utama pada daging buah alpukat adalah...", opts: ["Asam lemak tak jenuh tunggal (Omega-9)", "Selulosa murni", "Laktosa susu", "Kitin"], ans: 0 }
    ];

    let allDivs = ["Basidiomycota", "Ascomycota", "Zygomycota", "Deuteromycota"];
    let fungiHall = window.MY_WORLD_FORAGE_CATALOG.filter(function(m) { return !m.isPlant; }).map(function(m) {
        let decoys = allDivs.filter(function(d) { return d !== m.divisi; });
        return {
            id: m.id, hall: "fungi", nama: m.nama, latin: m.latin, ikon: m.ikon,
            q: "Dalam klasifikasi Kingdom Fungi, " + m.nama + " (" + m.latin + ") digolongkan ke dalam divisi...",
            opts: [m.divisi].concat(decoys), ans: 0
        };
    });

    window.MY_WORLD_MUSEUM_EXHIBITS = [].concat(akuarium, insektarium, herbarium, fungiHall);
})();

// --- F. OVERRIDE TAMPILAN SERANGGA DI PETA (TANPA EMOT SERANGGA, HANYA "Serangga!") ---
(function pasangOverrideV10() {
    let origRenderEntitasV9 = window.renderEntitasOpenWorld;
    window.renderEntitasOpenWorld = function() {
        origRenderEntitasV9();
        let insectsLayer = document.getElementById("myworld-insects-layer");
        let ctx = window.ambilDataOpenWorldTampil();
        if (insectsLayer && !ctx.isVisit) {
            insectsLayer.innerHTML = (window.myWorldLiveInsects || []).map(function(it) {
                return '<button type="button" class="ow-bug-actor is-text-only-bug" style="left:' + it.x.toFixed(1) + '%; top:' + it.y.toFixed(1) + '%;" onclick="event.stopPropagation(); window.klikSeranggaOpenWorld(\'' + it.uid + '\')" title="Tangkap Serangga">' +
                    '<span class="ow-bug-only-text">Serangga!</span>' +
                '</button>';
            }).join('');
        }
    };

    // Perbanyak titik muncul serangga & jamur agar 20 spesies terasa hidup di peta luas
    window.spawnSeranggaLiarWorld = function() {
        let ctx = window.ambilDataOpenWorldTampil();
        let unlocked = ctx.unlockedGates || [];
        let isNight = window.dapatkanFaseWaktuLokalWorld().id === "malam";
        let spots = [
            { x: 25, y: 50, zone: "yard" }, { x: 31, y: 45, zone: "yard" },
            { x: 32, y: 66, zone: "river" }, { x: 37, y: 69, zone: "forest" },
            { x: 48, y: 72, zone: "forest" }, { x: 56, y: 84, zone: "forest" },
            { x: 43, y: 88, zone: "forest" }
        ];
        if (unlocked.indexOf("gate_east_forest") !== -1) {
            spots.push({ x: 75, y: 80, zone: "east_forest" }, { x: 86, y: 76, zone: "east_forest" }, { x: 90, y: 88, zone: "east_forest" });
        }
        if (unlocked.indexOf("gate_lotus_bridge") !== -1) {
            spots.push({ x: 11, y: 84, zone: "island" }, { x: 14, y: 89, zone: "island" });
        }

        window.myWorldLiveInsects = spots.map(function(sp, idx) {
            let pool = window.MY_WORLD_INSECT_CATALOG.filter(function(b) {
                if (sp.zone !== "east_forest" && b.rarity === "Legendary") return false;
                return (!b.nightOnly || isNight) && b.zones.indexOf(sp.zone) !== -1;
            });
            if (pool.length === 0) {
                pool = window.MY_WORLD_INSECT_CATALOG.filter(function(b) {
                    return sp.zone === "east_forest" || b.rarity !== "Legendary";
                });
            }
            let pick = pool[Math.floor(Math.random() * pool.length)];
            return { uid: "bug_" + idx + "_" + Date.now(), bugId: pick.id, x: sp.x + (Math.random() * 3.5 - 1.75), y: sp.y + (Math.random() * 3.5 - 1.75) };
        });
    };

    // Izinkan koleksi sampel botol kaca saat berhasil menghindari jamur beracun agar bisa didonasikan ke Museum Fungi!
    let origForageAksi = window.aksiKeputusanForaging;
    window.aksiKeputusanForaging = function(aksi) {
        let pick = window._activeForagePick;
        if (pick && pick.cfg && pick.cfg.toxic && aksi === "avoid") {
            let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
            if (lb) {
                lb.myWorldData.forageInventory[pick.cfg.id] = (Number(lb.myWorldData.forageInventory[pick.cfg.id]) || 0) + 1;
                window.simpanDataWorldKeServer(lb);
            }
        }
        origForageAksi(aksi);
    };

    // Museum Biologi: Pisahkan Tab Herbarium & Fungi (4 Hall)
    let origRenderMuseum = window.renderModalMuseumBiologi;
    window.renderModalMuseumBiologi = function() {
        origRenderMuseum();
        if (window._museumQuizTarget) return;
        let ov = document.getElementById("myworld-museum-overlay");
        let tabsRow = ov ? ov.querySelector(".ws-tabs-row") : null;
        if (tabsRow) {
            let h = window.activeMuseumHall || "akuarium";
            tabsRow.innerHTML =
                '<button type="button" class="ws-tab-btn' + (h === "akuarium" ? ' active' : '') + '" onclick="window.activeMuseumHall=\'akuarium\'; window.renderModalMuseumBiologi();">🐟 Akuarium</button>' +
                '<button type="button" class="ws-tab-btn' + (h === "insektarium" ? ' active' : '') + '" onclick="window.activeMuseumHall=\'insektarium\'; window.renderModalMuseumBiologi();">🦋 Insektarium (20)</button>' +
                '<button type="button" class="ws-tab-btn' + (h === "herbarium" ? ' active' : '') + '" onclick="window.activeMuseumHall=\'herbarium\'; window.renderModalMuseumBiologi();">🌿 Herbarium</button>' +
                '<button type="button" class="ws-tab-btn' + (h === "fungi" ? ' active' : '') + '" onclick="window.activeMuseumHall=\'fungi\'; window.renderModalMuseumBiologi();">🍄 Fungi (20)</button>';
        }
    };

    // Bio-Dex: Pastikan Fungi hanya berisi 20 jamur (terpisah dari Teratai/Herbarium)
    let origBioDexData = window.kumpulkanDataBioDexLengkap;
    window.kumpulkanDataBioDexLengkap = function(lb) {
        let res = origBioDexData(lb);
        if (res && res.tabs && Array.isArray(res.tabs.forage)) {
            res.tabs.forage = res.tabs.forage.filter(function(x) { return x.id !== "teratai_air"; });
            let tot = 0, fnd = 0;
            Object.values(res.tabs).forEach(function(arr) { arr.forEach(function(it) { tot++; if (it.found) fnd++; }); });
            res.totalAll = tot;
            res.foundAll = fnd;
            res.pct = tot > 0 ? Math.round((fnd / tot) * 100) : 0;
        }
        return res;
    };

    // Stamina Overlay: Pastikan nama & ikon 10 Jajanan Ciki-Ciki tampil rapi di daftar Bekal
    let origRenderStamina = window.renderOverlayStaminaBMI;
    window.renderOverlayStaminaBMI = function() {
        origRenderStamina();
        let ov = document.getElementById("myworld-stamina-overlay");
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        if (!ov || !lb) return;
        let wd = lb.myWorldData;
        let snackKeys = (window.MY_WORLD_SNACKS_CATALOG || []).filter(function(sn) { return (Number((wd.staminaFoods || {})[sn.id]) || 0) > 0; });
        if (snackKeys.length === 0) return;

        let firstBox = ov.querySelector(".exp-card-box");
        if (!firstBox) return;
        let emptyEl = firstBox.querySelector(".exp-empty-note");
        if (emptyEl) emptyEl.remove();

        snackKeys.forEach(function(sn) {
            let row = document.createElement("div");
            row.className = "exp-food-row";
            row.innerHTML =
                '<span>' + sn.ikon + ' <b>' + sn.nama + '</b> (x' + wd.staminaFoods[sn.id] + ')<br><small>' + sn.kcal + ' kkal • Pulih +' + sn.stamina + ' ⚡ Stamina</small></span>' +
                '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:6px 12px;" onclick="window.makanBekalStaminaWorld(\'' + sn.id + '\')">🍿 Makan</button>';
            firstBox.appendChild(row);
        });
    };

    // World Shop: Tambah Tab 🍿 Jajanan (10 Ciki-Ciki) & Badge Edisi Natal di Tab 🪴 Dekorasi
    let origRenderShopV9 = window.renderWorldShopUI;
    window.renderWorldShopUI = function() {
        let ov = document.getElementById("myworld-shop-overlay");
        if (!ov) return;
        let tab = window.activeWorldShopTab || "gear";
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        if (!lb) return;
        let wd = lb.myWorldData;

        if (tab === "snacks") {
            let snCards = (window.MY_WORLD_SNACKS_CATALOG || []).map(function(sn) {
                let qty = Number((wd.staminaFoods || {})[sn.id]) || 0;
                return '<div class="ws-item-card" style="padding:8px;">' +
                    '<div class="cozy-card-top-row"><span class="cozy-tag amber">+' + sn.stamina + ' ⚡</span><span class="cozy-stock-lbl">Tas: <b>x' + qty + '</b></span></div>' +
                    '<div style="font-size:30px; margin:4px 0;">' + sn.ikon + '</div>' +
                    '<div class="cozy-item-name" style="font-size:11.5px;">' + sn.nama + '</div>' +
                    '<div class="cozy-item-sub" style="font-size:9.5px;">' + sn.kcal + ' kkal • ' + sn.gizi + '</div>' +
                    '<button type="button" class="mypet-amber-cta sm" onclick="window.beliJajananCikiShop(\'' + sn.id + '\')">🪙 Beli (' + sn.harga + ')</button>' +
                '</div>';
            }).join('');

            ov.innerHTML =
                '<div class="ws-modal-card">' +
                    '<div class="ws-modal-head"><div><strong>🏪 Toko Lahan — 10 Jajanan Ciki-Ciki</strong><small>Camilan praktis pemulih Stamina cepat (masuk otomatis ke Bekal Stamina).</small></div><button type="button" class="mypet-hud-close-btn" onclick="window.tutupWorldShop()">✕</button></div>' +
                    '<div class="ws-tabs-row" style="overflow-x:auto; flex-wrap:nowrap;">' +
                        '<button type="button" class="ws-tab-btn" onclick="window.gantiTabWorldShop(\'gear\')">🛠️ Alat</button>' +
                        '<button type="button" class="ws-tab-btn" onclick="window.gantiTabWorldShop(\'upgrades\')">⬆️ Upgrade</button>' +
                        '<button type="button" class="ws-tab-btn" onclick="window.gantiTabWorldShop(\'sell\')">🐟 Ikan</button>' +
                        '<button type="button" class="ws-tab-btn" onclick="window.gantiTabWorldShop(\'bugs\')">🦋 Serangga</button>' +
                        '<button type="button" class="ws-tab-btn" onclick="window.gantiTabWorldShop(\'avatar\')">👕 Avatar</button>' +
                        '<button type="button" class="ws-tab-btn" onclick="window.gantiTabWorldShop(\'pantry\')">🧺 Bahan</button>' +
                        '<button type="button" data-ws-tab="snacks" class="ws-tab-btn active" onclick="window.gantiTabWorldShop(\'snacks\')">🍿 Jajanan</button>' +
                        '<button type="button" class="ws-tab-btn" onclick="window.gantiTabWorldShop(\'decor\')">🎄 Dekor</button>' +
                    '</div>' +
                    '<div class="world-shop-body"><div class="ws-pantry-grid">' + snCards + '</div></div>' +
                '</div>';
            return;
        }

        origRenderShopV9();

        let tabsRow = ov.querySelector(".ws-tabs-row");
        if (tabsRow) {
            tabsRow.style.overflowX = "auto";
            tabsRow.style.flexWrap = "nowrap";
            if (!tabsRow.querySelector('[data-ws-tab="snacks"]')) {
                let btnSn = document.createElement("button");
                btnSn.type = "button";
                btnSn.setAttribute("data-ws-tab", "snacks");
                btnSn.className = "ws-tab-btn";
                btnSn.innerHTML = "🍿 Jajanan";
                btnSn.onclick = function() { window.gantiTabWorldShop("snacks"); };
                tabsRow.appendChild(btnSn);
            }
        }

        // Tandai item Edisi Natal di tab Dekorasi dengan warna khusus
        if (tab === "decor") {
            let cards = ov.querySelectorAll(".ws-item-card");
            window.MY_WORLD_DECOR_CATALOG.forEach(function(d, idx) {
                if (d.isChristmas && cards[idx]) {
                    cards[idx].classList.add("is-xmas-decor-card");
                    let tag = cards[idx].querySelector(".cozy-tag");
                    if (tag) { tag.textContent = "🎄 Natal"; tag.className = "cozy-tag xmas-tag"; }
                }
            });
        }
    };
})();

// =========================================================================
// 11. SPOT MANCING PULAU KECIL (5% LEGENDARY) vs SUNGAI BIASA (0.5%) + PAPAN INFO
// =========================================================================
window._activeFishingSpot = "normal"; // 'normal' (0.5% Legendary) | 'island' (5% Legendary)

(function pasangSpotMancingPulauDanPapanInfoSungai() {
    // 1. Daftarkan zona Dermaga Pulau Teratai
    if (Array.isArray(window.MY_WORLD_ZONES) && !window.MY_WORLD_ZONES.some(function(z) { return z.id === "river_island"; })) {
        window.MY_WORLD_ZONES.push({
            id: "river_island",
            nama: "Dermaga Pulau Teratai (5% Legendary)",
            labelSingkat: "🏝️ Mancing Pulau",
            doorX: 13.6,
            doorY: 80.6,
            exitX: 12.6,
            exitY: 84.2
        });
    }

    // 2. Render Papan Informasi di Samping Sungai & Dermaga Mancing di Pulau Teratai
    let origPassUIV10 = window.pasangUIStardewMinimapDanAnalog;
    window.pasangUIStardewMinimapDanAnalog = function() {
        if (typeof origPassUIV10 === "function") origPassUIV10.apply(this, arguments);

        let fac = document.getElementById("ow-facilities-layer");
        if (fac) {
            // Papan Informasi di samping kanan Dermaga Sungai Biasa
            if (!document.getElementById("world-sign-river-info")) {
                let signBtn = document.createElement("button");
                signBtn.type = "button";
                signBtn.id = "world-sign-river-info";
                signBtn.className = "ow-npc-actor";
                signBtn.style.cssText = "left:29.4%; top:68.6%; background:linear-gradient(180deg,#fef3c7,#f59e0b); border:2.5px solid #78350f; border-radius:10px; padding:4px 8px; box-shadow:0 4px 10px rgba(0,0,0,0.22); cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:1px;";
                signBtn.title = "Klik untuk membaca info peluang Ikan Legendary";
                signBtn.onclick = function(e) {
                    e.stopPropagation();
                    window.bukaPapanInfoMancingSungai();
                };
                signBtn.innerHTML =
                    '<span style="font-size:15px; line-height:1;">🪧</span>' +
                    '<span style="font-size:9.5px; font-weight:900; color:#451a03; white-space:nowrap;">Info Mancing</span>' +
                    '<span style="font-size:8.5px; font-weight:800; color:#9a3412; white-space:nowrap;">Sungai 0,5% ★ | Pulau 5% ★</span>';
                fac.appendChild(signBtn);
            }

            // Papan Informasi Panduan My World di dekat titik spawn avatar (x:24, y:35)
            if (!document.getElementById("world-sign-spawn-info")) {
                let spawnSign = document.createElement("button");
                spawnSign.type = "button";
                spawnSign.id = "world-sign-spawn-info";
                spawnSign.className = "ow-npc-actor";
                spawnSign.style.cssText = "left:26.8%; top:34.2%; background:linear-gradient(180deg,#fef3c7,#f59e0b); border:2.5px solid #78350f; border-radius:10px; padding:4px 9px; box-shadow:0 4px 10px rgba(0,0,0,0.22); cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:1px;";
                spawnSign.title = "Klik untuk membaca Panduan My World";
                spawnSign.onclick = function(e) {
                    e.stopPropagation();
                    window.bukaPapanInfoSpawnWorld();
                };
                spawnSign.innerHTML =
                    '<span style="font-size:15px; line-height:1;">🪧</span>' +
                    '<span style="font-size:9.5px; font-weight:900; color:#451a03; white-space:nowrap;">Papan Informasi</span>' +
                    '<span style="font-size:8.5px; font-weight:800; color:#9a3412; white-space:nowrap;">Panduan My World</span>';
                fac.appendChild(spawnSign);
            }

            // Dermaga Mancing Pulau Kecil (Pulau Teratai)
            if (!document.getElementById("world-zone-river_island")) {
                let btnIsl = document.createElement("button");
                btnIsl.type = "button";
                btnIsl.id = "world-zone-river_island";
                btnIsl.className = "world-zone-btn ow-fac-btn";
                btnIsl.style.cssText = "left:13.6%; top:79.4%; width:96px; height:64px;";
                btnIsl.title = "Dermaga Pulau Teratai — Peluang Ikan Legendary 5%!";
                btnIsl.onclick = function(e) {
                    e.stopPropagation();
                    let ctx = window.ambilDataOpenWorldTampil();
                    if (ctx.unlockedGates.indexOf("gate_lotus_bridge") === -1) {
                        window.tampilkanToastEnvMyWorld("🔒 Perbaiki Jembatan Pulau Teratai (100 Kayu + 50.000 Coin) dulu untuk memancing di sini (5% Legendary)!");
                        return;
                    }
                    window.arahkanAvatarKeZona("river_island");
                };
                btnIsl.innerHTML =
                    '<div class="world-zone-tag" style="background:linear-gradient(180deg,#fef08a,#f59e0b); color:#451a03;">🎣 Pulau (5% ★)</div>' +
                    '<svg viewBox="0 0 84 40" width="76" height="36">' +
                        '<rect x="6" y="8" width="72" height="24" rx="5" fill="#b45309" stroke="#5c2606" stroke-width="3.5"/>' +
                        '<line x1="24" y1="8" x2="24" y2="32" stroke="#78350f" stroke-width="2.5"/>' +
                        '<line x1="42" y1="8" x2="42" y2="32" stroke="#78350f" stroke-width="2.5"/>' +
                        '<line x1="60" y1="8" x2="60" y2="32" stroke="#78350f" stroke-width="2.5"/>' +
                    '</svg>';
                fac.appendChild(btnIsl);
            }
        }

        let mm = document.getElementById("myworld-ml-minimap");
        if (mm && !mm.querySelector(".d-riv-isl")) {
            let dotI = document.createElement("span");
            dotI.className = "ow-ml-dot d-riv-isl";
            dotI.style.cssText = "left:13.6%; top:80%;";
            dotI.textContent = "🏝️";
            mm.insertBefore(dotI, document.getElementById("ow-ml-viewport-rect"));
        }
    };

    // 3. Dialog Papan Informasi Sungai
    window.bukaPapanInfoMancingSungai = function() {
        window.resetTotalInputGerakWorld(false);
        window.tampilkanCustomDialog(
            "alert",
            "🪧 PAPAN INFORMASI SUNGAI & EKSPLORASI\n\n" +
            "🎣 Dermaga Sungai Biasa:\n" +
            "• Peluang Ikan Legendary = 0,5%\n\n" +
            "🏝️ Dermaga Pulau Teratai (Seberang Jembatan):\n" +
            "• Peluang Ikan Legendary = 5% (10× lebih besar!)\n" +
            "• Biaya Jembatan: 100 🪵 Kayu + 50.000 🪙 Coin\n\n" +
            "🌲 Hutan Langka Bawah Kanan:\n" +
            "• Satu-satunya habitat Serangga Legendary!\n" +
            "• Biaya Buka Jalan: 75 🪵 Kayu + 25.000 🪙 Coin",
            null,
            function() {
                window.pulihkanGerakSetelahOverlayWorld();
            }
        );
    };

    window.tutupPapanInfoSpawnWorld = function() {
        let ov = document.getElementById("myworld-info-overlay");
        if (ov) ov.style.display = "none";
        window.pulihkanGerakSetelahOverlayWorld();
    };

    window.bukaPapanInfoSpawnWorld = function() {
        window.resetTotalInputGerakWorld(false);
        let ov = document.getElementById("myworld-info-overlay");
        if (!ov) return;

        ov.innerHTML =
            '<div class="ws-modal-card" style="max-width:540px; max-height:82%; display:flex; flex-direction:column;">' +
                '<div class="ws-modal-head">' +
                    '<div><strong>🪧 Papan Informasi My World</strong><small>Panduan ringkas navigasi, air, stamina, &amp; eksplorasi lahan.</small></div>' +
                    '<button type="button" class="mypet-hud-close-btn" onclick="window.tutupPapanInfoSpawnWorld()">✕</button>' +
                '</div>' +
                '<div class="world-shop-body" style="overflow-y:auto; flex:1; min-height:0; -webkit-overflow-scrolling:touch; display:flex; flex-direction:column; gap:10px; font-size:12.5px; line-height:1.55; color:#334155;">' +
                    '<div class="exp-card-box">' +
                        '<div style="font-weight:900; color:#0b3954; margin-bottom:4px;">🕹️ Kontrol &amp; Navigasi</div>' +
                        '<div>• Gerakkan avatar dengan Analog, WASD/Panah, atau klik langsung pada peta.<br>' +
                        '• Klik <b>🗺️ Peta</b> (kiri atas) untuk melihat seluruh wilayah. Tekan <b>B</b> (atau ikon <b>🚲</b>) jika sudah memiliki Sepeda (kecepatan 2×).</div>' +
                    '</div>' +
                    '<div class="exp-card-box">' +
                        '<div style="font-weight:900; color:#0284c7; margin-bottom:4px;">💧 Sistem Air (My Garden &amp; My Farm)</div>' +
                        '<div>• Timba air di <b>🪣 Sumur</b> ➔ tuang ke <b>🛢️ Tandon Air</b> (di kanan jalan dekat Kebun) ➔ ambil stok air untuk menyiram <b>🌱 My Garden</b> &amp; minum ternak <b>🐄 My Farm</b>.</div>' +
                    '</div>' +
                    '<div class="exp-card-box">' +
                        '<div style="font-weight:900; color:#b45309; margin-bottom:4px;">⚡ Stamina &amp; Gizi (Maks. 200)</div>' +
                        '<div>• Menebang pohon, memancing, menimba air, &amp; bermain di <b>🕹️ My Arcade</b> memakai Stamina.<br>' +
                        '• Masak hasil panen di <b>🍳 My Kitchen</b> atau beli jajanan di <b>🏪 Shop</b>, lalu klik bilah <b>⚡ Stamina</b> (kanan atas) untuk makan.</div>' +
                    '</div>' +
                    '<div class="exp-card-box">' +
                        '<div style="font-weight:900; color:#15803d; margin-bottom:4px;">🏛️ Eksplorasi &amp; Koleksi</div>' +
                        '<div>• Beli <b>🪓 Kapak</b>, <b>🕸️ Jaring</b>, <b>🎣 Pancing</b>, &amp; <b>🪱 Umpan</b> di <b>🏪 Toko Lahan</b>.<br>' +
                        '• Donasikan ikan, serangga, flora, &amp; jamur ke <b>🏛️ Museum Biologi</b> dan lengkapi <b>📖 Bio-Dex</b> untuk bonus Coin &amp; XP!</div>' +
                    '</div>' +
                    '<button type="button" class="mypet-green-cta sm" onclick="window.tutupPapanInfoSpawnWorld()">✅ Mengerti</button>' +
                '</div>' +
            '</div>';

        ov.style.display = "flex";
    };

    // 4. Route masuk zona memancing (Sungai Biasa vs Pulau Kecil)
    let origMasukV10 = window.masukKeZonaMyWorld;
    window.masukKeZonaMyWorld = function(zoneId) {
        if (zoneId === "river") {
            window._activeFishingSpot = "normal";
            origMasukV10.apply(this, arguments);
            return;
        }
        if (zoneId === "river_island") {
            let z = window.MY_WORLD_ZONES.find(function(x) { return x.id === "river_island"; });
            let ws = window.myWorldState;
            if (z) { ws.x = z.exitX; ws.y = z.exitY; }
            window.resetTotalInputGerakWorld(false);
            ws.exitCooldownUntil = Date.now() + 1800;
            window.renderPosisiAvatarMyWorld(false);

            if (window.modeKunjunganWorld) {
                window.tampilkanCustomDialog("alert", "Memancing hanya tersedia di lahan My World milik Anda sendiri.", null, function() {
                    window.pulihkanGerakSetelahOverlayWorld();
                });
                return;
            }
            let ctx = window.ambilDataOpenWorldTampil();
            if (ctx.unlockedGates.indexOf("gate_lotus_bridge") === -1) {
                window.tampilkanToastEnvMyWorld("🔒 Perbaiki Jembatan Pulau Teratai (100 Kayu + 50.000 Coin) terlebih dahulu!");
                return;
            }
            window._activeFishingSpot = "island";
            window.bukaMiniGameMancing();
            return;
        }
        origMasukV10.apply(this, arguments);
    };

    // 5. Rumus Probabilitas Eksak Ikan Legendary: 0.5% (Sungai Biasa) vs 5% (Pulau Kecil)
    window.acakSpesiesIkanSungai = function() {
        let isNight = window.dapatkanFaseWaktuLokalWorld().id === "malam";
        let spot = window._activeFishingSpot || "normal";
        let legProb = (spot === "island") ? 0.05 : 0.005;

        let pool = window.MY_WORLD_FISH_CATALOG.filter(function(f) { return !f.nightOnly || isNight; });
        let legPool = pool.filter(function(f) { return f.rarity === "Legendary"; });
        let nonLegPool = pool.filter(function(f) { return f.rarity !== "Legendary"; });

        if (legPool.length > 0 && Math.random() < legProb) {
            return legPool[Math.floor(Math.random() * legPool.length)];
        }

        let targetPool = nonLegPool.length > 0 ? nonLegPool : pool;
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        let pro = Boolean(lb && lb.myWorldData.upgrades.proCatch);
        let weights = targetPool.map(function(f) {
            let w = Number(f.chance) || 15;
            if (pro && f.rarity === "Rare") w *= 1.5;
            return w;
        });
        let total = weights.reduce(function(a, b) { return a + b; }, 0);
        let roll = Math.random() * total, acc = 0;
        for (let i = 0; i < targetPool.length; i++) {
            acc += weights[i];
            if (roll <= acc) return targetPool[i];
        }
        return targetPool[0];
    };

    // 6. Tampilkan Lokasi & Persentase Legendary di Header Mini-Game Mancing
    let origRenderFishV10 = window.renderMiniGameMancingUI;
    window.renderMiniGameMancingUI = function() {
        origRenderFishV10();
        let ov = document.getElementById("myworld-fishing-overlay");
        if (!ov) return;
        let isIsl = (window._activeFishingSpot === "island");
        let titleEl = ov.querySelector(".ws-modal-head strong");
        let subEl = ov.querySelector(".ws-modal-head small");
        if (titleEl) {
            titleEl.innerHTML = isIsl
                ? "🏝️ Memancing di Pulau Teratai (Legendary 5%)"
                : "🎣 Memancing di Sungai Biasa (Legendary 0,5%)";
        }
        if (subEl) {
            let lb = window.pastikanDataV8MyWorld(sessionStorage.getItem("username"));
            let bait = lb ? (Number(lb.myWorldData.baitCount) || 0) : 0;
            subEl.innerHTML = "Stok Umpan: <b>🪱 " + bait + "</b> • Peluang Ikan Legendary di sini: <b>" + (isIsl ? "5%" : "0,5%") + "</b>";
        }
    };
})();

// =========================================================================
// 12. EKSPANSI V12:
//     - 20 Jenis Ikan (5 per Rarity) + SVG Khusus + 20 Etalase Museum Akuarium
//     - Peta Open-World 3x Lebih Luas (4200 x 2600 px) + 32 Pohon Tumbuh Ulang Harian
//     - Sepeda Petualang di Shop (15.000 Coin, Kecepatan 2x, Toggle Hotbar / Tombol B)
//     - Karakter Perempuan (Gratis) di Shop -> Tab Avatar (Kompatibel Semua Outfit & Sepeda)
// =========================================================================

// --- A. CSS EKSPANSI PETA 3X & STYLING GENDER / SEPEDA ---
(function pasangCssEkspansiV12() {
    if (document.getElementById("css-myworld-v12-3x")) return;
    let st = document.createElement("style");
    st.id = "css-myworld-v12-3x";
    st.textContent =
        "#myworld-camera-world { width: 4200px !important; height: 2600px !important; }" +
        "#myworld-camera-world > svg.myworld-open-svg { width: 4200px !important; height: 2600px !important; display: block; }" +
        ".myworld-avatar.is-riding-bike .myworld-avatar-svg { transform: translateY(-2px); }" +
        ".myworld-avatar.is-riding-bike.is-walking .myworld-avatar-flip { animation: mwBikeBounce 0.28s infinite alternate ease-in-out; }" +
        "@keyframes mwBikeBounce { from { transform: translateY(0px); } to { transform: translateY(-2.5px); } }" +
        ".ws-gender-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 4px; }" +
        ".ws-gender-btn { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 8px 10px; border-radius: 10px; border: 2px solid #cbd5e1; background: #ffffff; color: #334155; font-family: 'Poppins', sans-serif; font-size: 12px; font-weight: 800; cursor: pointer; transition: 0.15s; }" +
        ".ws-gender-btn:hover { border-color: #0284c7; background: #f0f9ff; }" +
        ".ws-gender-btn.is-equipped { border-color: #16a34a; background: #dcfce7; color: #14532d; box-shadow: 0 2px 8px rgba(22,163,74,0.2); }" +
        ".ow-hotbar-slot.is-bike-on { background: linear-gradient(180deg,#bae6fd,#0284c7) !important; border-color: #fde047 !important; color: #ffffff !important; }";
    document.head.appendChild(st);
})();

// --- B. KATALOG 20 JENIS IKAN (5 COMMON, 5 UNCOMMON, 5 RARE, 5 LEGENDARY) ---
window.MY_WORLD_FISH_CATALOG = [
    // 5 COMMON
    { id: "ikan_mujair",     nama: "Ikan Mujair",            latin: "Oreochromis mossambicus",  rarity: "Common",    chance: 22, coin: 30,  xp: 6,   zoneWidth: 34, speed: 1.9, primary: "#94a3b8", belly: "#e2e8f0", fin: "#475569" },
    { id: "ikan_nila",       nama: "Ikan Nila Merah",        latin: "Oreochromis niloticus",    rarity: "Common",    chance: 20, coin: 35,  xp: 7,   zoneWidth: 33, speed: 2.0, primary: "#fb7185", belly: "#ffe4e6", fin: "#e11d48" },
    { id: "ikan_sepat",      nama: "Ikan Sepat Rawa",        latin: "Trichopodus trichopterus", rarity: "Common",    chance: 20, coin: 32,  xp: 6,   zoneWidth: 33, speed: 2.0, primary: "#60a5fa", belly: "#dbeafe", fin: "#1d4ed8", isStriped: true },
    { id: "ikan_seluang",    nama: "Ikan Seluang",           latin: "Rasbora argyrotaenia",     rarity: "Common",    chance: 22, coin: 28,  xp: 5,   zoneWidth: 35, speed: 1.9, primary: "#cbd5e1", belly: "#f8fafc", fin: "#f59e0b" },
    { id: "ikan_gabus",      nama: "Ikan Gabus",             latin: "Channa striata",           rarity: "Common",    chance: 16, coin: 45,  xp: 9,   zoneWidth: 30, speed: 2.2, primary: "#64748b", belly: "#f1f5f9", fin: "#334155", isStriped: true },

    // 5 UNCOMMON
    { id: "ikan_gurame",     nama: "Ikan Gurame",            latin: "Osphronemus goramy",       rarity: "Uncommon",  chance: 12, coin: 75,  xp: 15,  zoneWidth: 26, speed: 2.4, primary: "#65a30d", belly: "#d9f99d", fin: "#365314" },
    { id: "ikan_patin",      nama: "Ikan Patin",             latin: "Pangasius pangasius",      rarity: "Uncommon",  chance: 11, coin: 85,  xp: 17,  zoneWidth: 25, speed: 2.5, primary: "#94a3b8", belly: "#f8fafc", fin: "#0f172a", isCatfish: true },
    { id: "ikan_mas",        nama: "Ikan Mas",               latin: "Cyprinus carpio",          rarity: "Uncommon",  chance: 11, coin: 80,  xp: 16,  zoneWidth: 25, speed: 2.5, primary: "#f59e0b", belly: "#fef3c7", fin: "#b45309" },
    { id: "ikan_bawal",      nama: "Bawal Air Tawar",        latin: "Colossoma macropomum",     rarity: "Uncommon",  chance: 10, coin: 95,  xp: 19,  zoneWidth: 24, speed: 2.6, primary: "#475569", belly: "#fb923c", fin: "#dc2626" },
    { id: "ikan_baung",      nama: "Ikan Baung",             latin: "Hemibagrus nemurus",       rarity: "Uncommon",  chance: 9,  coin: 105, xp: 21,  zoneWidth: 23, speed: 2.7, primary: "#a16207", belly: "#fef08a", fin: "#713f12", isCatfish: true },

    // 5 RARE
    { id: "ikan_koi",        nama: "Ikan Koi Kohaku",        latin: "Cyprinus rubrofuscus",     rarity: "Rare",      chance: 6,  coin: 160, xp: 30,  zoneWidth: 19, speed: 3.0, primary: "#ffffff", belly: "#f8fafc", fin: "#ef4444", isKoi: true },
    { id: "ikan_lele_malam", nama: "Lele Raksasa Malam",     latin: "Clarias batrachus",        rarity: "Rare",      chance: 6,  coin: 175, xp: 34,  zoneWidth: 19, speed: 3.1, primary: "#334155", belly: "#94a3b8", fin: "#0f172a", isCatfish: true, nightOnly: true },
    { id: "ikan_sumpit",     nama: "Ikan Sumpit",            latin: "Toxotes jaculatrix",       rarity: "Rare",      chance: 5,  coin: 195, xp: 38,  zoneWidth: 18, speed: 3.2, primary: "#fde047", belly: "#fef9c3", fin: "#0f172a", isStriped: true },
    { id: "ikan_toman",      nama: "Ikan Toman",             latin: "Channa micropeltes",       rarity: "Rare",      chance: 5,  coin: 210, xp: 42,  zoneWidth: 17, speed: 3.3, primary: "#0284c7", belly: "#f8fafc", fin: "#1e3a8a", isStriped: true },
    { id: "ikan_cupang",     nama: "Cupang Alam",            latin: "Betta splendens",          rarity: "Rare",      chance: 5,  coin: 185, xp: 36,  zoneWidth: 18, speed: 3.1, primary: "#6366f1", belly: "#c7d2fe", fin: "#ec4899", isBetta: true },

    // 5 LEGENDARY
    { id: "ikan_arwana",     nama: "Arwana Super Red",       latin: "Scleropages formosus",     rarity: "Legendary", chance: 5,  coin: 400, xp: 80,  zoneWidth: 13, speed: 3.7, primary: "#dc2626", belly: "#fde047", fin: "#f59e0b", isArwana: true },
    { id: "ikan_belida",     nama: "Belida Emas",            latin: "Chitala lopis",            rarity: "Legendary", chance: 5,  coin: 440, xp: 88,  zoneWidth: 13, speed: 3.8, primary: "#eab308", belly: "#fef08a", fin: "#b45309", nightOnly: true },
    { id: "ikan_jelawat",    nama: "Ikan Jelawat Sultan",    latin: "Leptobarbus hoevenii",     rarity: "Legendary", chance: 5,  coin: 480, xp: 96,  zoneWidth: 12, speed: 3.9, primary: "#cbd5e1", belly: "#ffffff", fin: "#ef4444", isArwana: true },
    { id: "ikan_pari",       nama: "Pari Air Tawar Raksasa", latin: "Urogymnus polylepis",      rarity: "Legendary", chance: 4,  coin: 550, xp: 110, zoneWidth: 12, speed: 4.0, primary: "#78716c", belly: "#e7e5e4", fin: "#44403c", isRay: true },
    { id: "ikan_coelacanth", nama: "Coelacanth Raja Laut",   latin: "Latimeria menadoensis",    rarity: "Legendary", chance: 3,  coin: 750, xp: 150, zoneWidth: 11, speed: 4.1, primary: "#1e3a8a", belly: "#93c5fd", fin: "#38bdf8", isCoelacanth: true }
];

// Upgrade Generator SVG Ikan agar Tiap Kelompok (Pari, Cupang, Lele/Patin, Coelacanth, Belang) Tampil Unik
window.bangunSVGIkanWorld = function(fishObj, sizePx) {
    let sz = sizePx || 64;
    let f = fishObj || window.MY_WORLD_FISH_CATALOG[0];

    if (f.isRay) {
        return '<svg viewBox="0 0 120 84" width="' + sz + '" height="' + Math.round(sz * 0.7) + '">' +
            '<path d="M84,42 Q102,42 116,48" fill="none" stroke="#44403c" stroke-width="4" stroke-linecap="round"/>' +
            '<path d="M18,42 C24,14 64,12 88,42 C64,72 24,70 18,42 Z" fill="' + f.primary + '" stroke="#0f172a" stroke-width="3"/>' +
            '<ellipse cx="52" cy="42" rx="22" ry="12" fill="' + f.belly + '" opacity="0.35"/>' +
            '<circle cx="38" cy="34" r="3.5" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/><circle cx="37" cy="34" r="1.6" fill="#0f172a"/>' +
            '<circle cx="38" cy="50" r="3.5" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/><circle cx="37" cy="50" r="1.6" fill="#0f172a"/>' +
        '</svg>';
    }

    let tailSvg = f.isBetta
        ? '<path d="M84,42 C100,10 118,22 114,42 C118,62 100,74 84,42 Z" fill="' + f.fin + '" stroke="#0f172a" stroke-width="2.5"/>'
        : '<polygon points="88,42 114,22 108,42 114,62" fill="' + f.fin + '" stroke="#0f172a" stroke-width="2.5" stroke-linejoin="round"/>';

    let dorsalSvg = f.isBetta
        ? '<path d="M36,26 C56,2 84,6 92,32 Z" fill="' + f.fin + '" stroke="#0f172a" stroke-width="2.5"/>'
        : '<path d="M44,24 Q64,6 82,28 Z" fill="' + f.fin + '" stroke="#0f172a" stroke-width="2.5" stroke-linejoin="round"/>';

    let extraDetail = '';
    if (f.isKoi) {
        extraDetail = '<ellipse cx="48" cy="36" rx="14" ry="8" fill="#ef4444"/><ellipse cx="76" cy="44" rx="10" ry="7" fill="#dc2626"/>';
    } else if (f.isArwana) {
        extraDetail = '<path d="M26,48 L12,56 M28,50 L14,60" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/><path d="M36,34 L88,36 M38,44 L86,44 M40,54 L84,52" stroke="#fde047" stroke-width="2" opacity="0.65"/>';
    } else if (f.isCatfish) {
        extraDetail = '<path d="M22,44 Q10,48 6,58 M24,42 Q12,38 8,30" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>';
    } else if (f.isStriped) {
        extraDetail = '<path d="M48,25 L44,58 M62,24 L58,59 M76,28 L72,56" stroke="#0f172a" stroke-width="3.2" opacity="0.45" stroke-linecap="round"/>';
    } else if (f.isCoelacanth) {
        extraDetail = '<circle cx="48" cy="36" r="3" fill="#e0f2fe"/><circle cx="62" cy="40" r="3.5" fill="#e0f2fe"/><circle cx="74" cy="35" r="2.8" fill="#e0f2fe"/><circle cx="56" cy="48" r="2.5" fill="#e0f2fe"/><ellipse cx="64" cy="60" rx="11" ry="6" fill="' + f.fin + '" stroke="#0f172a" stroke-width="2"/>';
    }

    return '<svg viewBox="0 0 120 84" width="' + sz + '" height="' + Math.round(sz * 0.7) + '">' +
        tailSvg + dorsalSvg +
        '<path d="M52,60 Q64,76 76,58 Z" fill="' + f.fin + '" stroke="#0f172a" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<ellipse cx="56" cy="42" rx="38" ry="20" fill="' + f.primary + '" stroke="#0f172a" stroke-width="3"/>' +
        '<path d="M24,48 Q56,62 86,48 Q56,56 24,48 Z" fill="' + f.belly + '"/>' +
        extraDetail +
        '<circle cx="31" cy="37" r="4.5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>' +
        '<circle cx="30" cy="37" r="2.2" fill="#0f172a"/>' +
        '<path d="M46,34 Q52,42 46,50" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>' +
    '</svg>';
};

// Perluas Etalase Museum Akuarium Menjadi 20 Spesies Ikan Lengkap dengan Kuis Biologi
(function bangun20EtalaseAkuariumV12() {
    let nonAkuarium = (window.MY_WORLD_MUSEUM_EXHIBITS || []).filter(function(ex) { return ex.hall !== "akuarium"; });
    let soalAkuariumMap = {
        ikan_mujair:     { q: "Berdasarkan struktur tulang penyusun rangkanya, Ikan Mujair termasuk kelas...", opts: ["Osteichthyes (Ikan bertulang sejati)", "Chondrichthyes (Ikan bertulang rawan)", "Amphibia", "Reptilia"] },
        ikan_nila:       { q: "Ikan Nila (Oreochromis niloticus) mengerami telur dan larvanya di dalam rongga mulut induk betina. Perilaku ini disebut...", opts: ["Mouthbrooding (pengeraman mulut)", "Vivipar sejati", "Metamorfosis sempurna", "Fragmentasi"] },
        ikan_sepat:      { q: "Ikan Sepat Rawa mampu bertahan hidup di rawa miskin oksigen terlarut karena memiliki alat pernapasan tambahan bernama...", opts: ["Organ Labirin", "Pundi-pundi udara", "Trakea bercabang", "Stomata"] },
        ikan_seluang:    { q: "Kehadiran populasi Ikan Seluang yang melimpah di sungai sering dimanfaatkan ekolog sebagai...", opts: ["Bioindikator kualitas perairan yang bersih dan kaya oksigen", "Penanda pencemaran logam berat ekstrem", "Dekomposer kayu lapuk", "Produsen primer fotosintetik"] },
        ikan_gabus:      { q: "Ikan Gabus (Channa striata) terkenal dalam dunia medis karena ekstrak dagingnya sangat kaya akan protein plasma bernama...", opts: ["Albumin (mempercepat penyembuhan luka)", "Selulosa", "Kitin", "Klorofil"] },
        ikan_gurame:     { q: "Alat pernapasan tambahan ikan gurame untuk mengambil O2 langsung dari udara adalah...", opts: ["Labirin", "Pundi-pundi udara", "Trakea serangga", "Stomata"] },
        ikan_patin:      { q: "Ikan Patin bertubuh licin tanpa sisik dan bersungut peraba sehingga tergolong ordo...", opts: ["Siluriformes (kelompok ikan berkumis)", "Lepidoptera", "Primata", "Coleoptera"] },
        ikan_mas:        { q: "Ikan Mas (Cyprinus carpio) merupakan anggota famili ikan air tawar terbesar di dunia, yaitu...", opts: ["Cyprinidae", "Felidae", "Fabaceae", "Poaceae"] },
        ikan_bawal:      { q: "Bawal Air Tawar di hutan rawa memiliki deretan gigi geraham kuat yang beradaptasi untuk...", opts: ["Memecah biji buah dan kacang keras yang jatuh ke sungai", "Menyaring plankton mikroskopis saja", "Menghisap darah ikan lain", "Menggali terowongan pasir"] },
        ikan_baung:      { q: "Ikan Baung (Hemibagrus nemurus) memiliki sirip punggung dan dada berduri tajam berbisa ringan (patil) yang berfungsi sebagai...", opts: ["Alat pertahanan diri dari predator", "Alat fotosintesis", "Kantung penyimpanan telur", "Sayap untuk terbang"] },
        ikan_koi:        { q: "Ikan Koi Kohaku merupakan varietas hias hasil seleksi buatan yang masih satu famili dengan ikan mas, yaitu...", opts: ["Cyprinidae", "Hominidae", "Orchidaceae", "Salmonidae"] },
        ikan_lele_malam: { q: "Sungut (kumis) pada ikan lele nokturnal di perairan keruh berfungsi utama sebagai...", opts: ["Kemoreseptor dan mekanoreseptor pencari mangsa", "Alat fotosintesis", "Sayap berenang", "Kelenjar racun"] },
        ikan_sumpit:     { q: "Adaptasi perilaku unik Ikan Sumpit (Toxotes jaculatrix) saat berburu mangsa di atas permukaan air adalah...", opts: ["Menembakkan semprotan air presisi untuk menjatuhkan serangga dari ranting", "Melompat terbang sejauh 100 meter", "Mengeluarkan sengatan listrik 600 volt", "Membangun sarang dari lumpur kering"] },
        ikan_toman:      { q: "Ikan Toman (Channa micropeltes) menempati tingkat trofik tertinggi di ekosistem rawa sungai sehingga berperan sebagai...", opts: ["Predator puncak (karnivora)", "Produsen autotrof", "Herbivora pemakan alga", "Dekomposer bakteri"] },
        ikan_cupang:     { q: "Sebelum memijah, Ikan Cupang jantan membuat kumpulan gelembung udara di permukaan air (bubble nest) yang berfungsi untuk...", opts: ["Menampung dan melindungi telur hingga menetas dekat pasokan oksigen", "Menjebak ikan besar", "Menyimpan cadangan garam", "Menurunkan suhu air secara drastis"] },
        ikan_arwana:     { q: "Habitat alami Arwana Super Red (Scleropages formosus) yang dilindungi di Indonesia berasal dari sungai di pulau...", opts: ["Kalimantan (Sungai Kapuas)", "Bali", "Madura", "Lombok"] },
        ikan_belida:     { q: "Ikan Belida memiliki sirip anal panjang menyatu hingga ekor dan bergerak lincah berburu di malam hari sehingga bersifat...", opts: ["Nokturnal", "Autotrof", "Parasit obligat", "Sesil (menetap)"] },
        ikan_jelawat:    { q: "Ikan Jelawat (Leptobarbus hoevenii) merupakan ikan konsumsi bernilai tinggi endemik sungai besar di wilayah...", opts: ["Sumatra dan Kalimantan", "Kutub Utara", "Gurun Sahara", "Pegunungan Alpen"] },
        ikan_pari:       { q: "Berbeda dari ikan bertulang sejati, Pari Air Tawar Raksasa memiliki rangka seluruhnya dari tulang rawan sehingga masuk kelas...", opts: ["Chondrichthyes", "Osteichthyes", "Aves", "Mammalia"] },
        ikan_coelacanth: { q: "Coelacanth Sulawesi (Latimeria menadoensis) dijuluki 'fosil hidup' dan termasuk kelompok ikan bersirip daging...", opts: ["Sarcopterygii", "Agnatha", "Amphibia", "Annelida"] }
    };

    let akuarium20 = window.MY_WORLD_FISH_CATALOG.map(function(f) {
        let sq = soalAkuariumMap[f.id] || { q: "Ikan " + f.nama + " bernapas utama di dalam air menggunakan organ...", opts: ["Insang", "Trakea", "Stomata", "Kulit kering"] };
        return {
            id: f.id, hall: "akuarium", nama: f.nama, latin: f.latin,
            ikon: f.isRay ? "🦈" : (f.isArwana ? "🐉" : "🐟"),
            q: sq.q, opts: sq.opts, ans: 0
        };
    });

    window.MY_WORLD_MUSEUM_EXHIBITS = akuarium20.concat(nonAkuarium);
})();

// --- C. EKSPANSI PETA 3X LEBIH LUAS (4200 x 2600 px) + 32 POHON + REGROWTH HARIAN ---
window.MY_WORLD_OPEN_DIM = { w: 4200, h: 2600 };

// Sesuaikan kotak tabrakan & pintu gedung fixed-pixel agar pas presisi pada kanvas 4200x2600
(function sesuaikanKoordinatGedung3x() {
    let obsUpdates = {
        gedung_museum: { x1: 40.9, x2: 45.5, y1: 43.8, y2: 50.2 },
        gedung_arcade: { x1: 62.6, x2: 67.4, y1: 29.8, y2: 36.6 },
        sumur_batu:    { x1: 30.8, x2: 32.8, y1: 52.8, y2: 56.0 },
        tandon_air:    { x1: 30.7, x2: 32.9, y1: 58.6, y2: 62.1 },
        kotak_lebah:   { x1: 5.7,  x2: 8.7,  y1: 48.8, y2: 52.2 }
    };
    (window.MY_WORLD_OBSTACLES || []).forEach(function(ob) {
        if (obsUpdates[ob.id]) Object.assign(ob, obsUpdates[ob.id]);
    });

    let zoneUpdates = {
        museum:  { doorX: 43.2, doorY: 50.8, exitX: 43.2, exitY: 53.6 },
        arcade:  { doorX: 65.0, doorY: 37.2, exitX: 65.0, exitY: 40.4 },
        well:    { doorX: 30.0, doorY: 54.8, exitX: 28.2, exitY: 54.8 },
        tank:    { doorX: 30.0, doorY: 60.6, exitX: 28.2, exitY: 60.6 },
        beehive: { doorX: 7.2,  doorY: 52.8, exitX: 8.4,  exitY: 55.4 }
    };
    (window.MY_WORLD_ZONES || []).forEach(function(z) {
        if (zoneUpdates[z.id]) Object.assign(z, zoneUpdates[z.id]);
    });
})();

// Perbanyak Pohon Jadi 32 Pohon di Peta 3x Luas (Tumbuh Kembali Otomatis Tiap Ganti Hari)
window.MY_WORLD_TREES = [
    { id: "tr_1",  x: 4.0,  y: 14.0, tipe: "pine", wood: 2 },
    { id: "tr_2",  x: 6.0,  y: 44.0, tipe: "oak",  wood: 2 },
    { id: "tr_3",  x: 26.0, y: 46.0, tipe: "oak",  wood: 2 },
    { id: "tr_4",  x: 42.0, y: 18.0, tipe: "pine", wood: 2 },
    { id: "tr_5",  x: 63.0, y: 16.0, tipe: "oak",  wood: 2 },
    { id: "tr_6",  x: 92.0, y: 22.0, tipe: "pine", wood: 2 },
    { id: "tr_7",  x: 38.0, y: 61.0, tipe: "oak",  wood: 2 },
    { id: "tr_8",  x: 47.0, y: 68.0, tipe: "pine", wood: 2 },
    { id: "tr_9",  x: 56.0, y: 63.0, tipe: "oak",  wood: 2 },
    { id: "tr_10", x: 42.0, y: 82.0, tipe: "pine", wood: 2 },
    { id: "tr_11", x: 54.0, y: 86.0, tipe: "oak",  wood: 2 },
    { id: "tr_12", x: 61.0, y: 76.0, tipe: "pine", wood: 2 },
    { id: "tr_13", x: 75.0, y: 74.0, tipe: "pine", wood: 3 },
    { id: "tr_14", x: 85.0, y: 73.0, tipe: "oak",  wood: 3 },
    { id: "tr_15", x: 91.0, y: 86.0, tipe: "pine", wood: 3 },
    { id: "tr_16", x: 9.0,  y: 86.0, tipe: "oak",  wood: 3 },
    // 16 Pohon Tambahan untuk Ekspansi Hutan 3x Luas
    { id: "tr_17", x: 5.5,  y: 34.0, tipe: "pine", wood: 2 },
    { id: "tr_18", x: 6.5,  y: 60.0, tipe: "oak",  wood: 2 },
    { id: "tr_19", x: 36.2, y: 69.5, tipe: "pine", wood: 2 },
    { id: "tr_20", x: 34.0, y: 75.0, tipe: "oak",  wood: 2 },
    { id: "tr_21", x: 35.0, y: 89.0, tipe: "pine", wood: 2 },
    { id: "tr_22", x: 46.5, y: 92.0, tipe: "oak",  wood: 2 },
    { id: "tr_23", x: 58.0, y: 92.0, tipe: "pine", wood: 2 },
    { id: "tr_24", x: 61.5, y: 54.0, tipe: "oak",  wood: 2 },
    { id: "tr_25", x: 70.5, y: 56.0, tipe: "pine", wood: 2 },
    { id: "tr_26", x: 93.0, y: 36.0, tipe: "oak",  wood: 2 },
    { id: "tr_27", x: 94.0, y: 56.0, tipe: "pine", wood: 2 },
    { id: "tr_28", x: 72.0, y: 89.0, tipe: "oak",  wood: 3 },
    { id: "tr_29", x: 80.0, y: 84.0, tipe: "pine", wood: 3 },
    { id: "tr_30", x: 83.0, y: 93.0, tipe: "oak",  wood: 3 },
    { id: "tr_31", x: 94.5, y: 74.0, tipe: "pine", wood: 3 },
    { id: "tr_32", x: 7.5,  y: 92.5, tipe: "oak",  wood: 3 }
];

// --- D. ITEM SEPEDA DI SHOP (15.000 COIN) & KARAKTER PEREMPUAN (GRATIS) ---
if (!window.MY_WORLD_SHOP_ITEMS) window.MY_WORLD_SHOP_ITEMS = {};
window.MY_WORLD_SHOP_ITEMS.bike = {
    id: "sepeda_gunung",
    nama: "Sepeda Petualang",
    harga: 15000,
    ikon: "🚲",
    deskripsi: "Kendaraan permanen untuk menjelajahi My World 3× lebih luas dengan kecepatan 2× lipat!"
};

if (window.MY_WORLD_AVATAR_CATALOG) {
    window.MY_WORLD_AVATAR_CATALOG.genders = [
        { id: "L", nama: "Laki-Laki", harga: 0, ikon: "👦" },
        { id: "P", nama: "Perempuan", harga: 0, ikon: "👧" }
    ];
}

// Pastikan Data V12 (Sepeda, Gender, & Regrowth Pohon Harian)
(function bungkusPastikanDataV12() {
    let origV9 = window.pastikanDataV9Expansion;
    window.pastikanDataV9Expansion = function(uName) {
        let lb = (typeof origV9 === "function") ? origV9(uName) : null;
        if (!lb || !lb.myWorldData) return lb;
        let wd = lb.myWorldData;

        if (typeof wd.hasBike !== "boolean") wd.hasBike = false;
        if (typeof wd.ridingBike !== "boolean") wd.ridingBike = false;
        if (!wd.hasBike) wd.ridingBike = false;

        if (!wd.avatarOutfit || typeof wd.avatarOutfit !== "object") {
            wd.avatarOutfit = { gender: "L", hat: "hat_straw", outfit: "out_farmer", accessory: "acc_none" };
        }
        if (wd.avatarOutfit.gender !== "P" && wd.avatarOutfit.gender !== "L") {
            wd.avatarOutfit.gender = "L";
        }

        // Tumbuhkan kembali pohon setiap pergantian hari baru agar siswa selalu bisa mencari kayu
        let todayKey = (typeof window.dapatkanTanggalHariIniWorld === "function") ? window.dapatkanTanggalHariIniWorld() : "";
        if (todayKey && wd.clearedTreesDate && wd.clearedTreesDate !== todayKey) {
            wd.clearedTrees = [];
            wd.clearedTreesDate = todayKey;
            window._treeHpMap = {};
        } else if (todayKey && !wd.clearedTreesDate) {
            wd.clearedTreesDate = todayKey;
        }

        return lb;
    };
})();

// --- E. GENERATOR AVATAR LAKI-LAKI & PEREMPUAN + MODE MENGAYUH SEPEDA ---
window.bangunSVGAvatarKustomWorld = function(outfitObj, sizeW, isRidingBike) {
    let eq = outfitObj || { gender: "L", hat: "hat_straw", outfit: "out_farmer", accessory: "acc_none" };
    let isFemale = (eq.gender === "P");
    let outCfg = (window.MY_WORLD_AVATAR_CATALOG && window.MY_WORLD_AVATAR_CATALOG.outfits)
        ? (window.MY_WORLD_AVATAR_CATALOG.outfits.find(function(o) { return o.id === eq.outfit; }) || window.MY_WORLD_AVATAR_CATALOG.outfits[0])
        : { shirt: "#38bdf8", body: "#1d4ed8", btn: "#fde047" };

    let w = sizeW || 46;
    let h = Math.round(w * (96 / 80));

    let femaleBackHair = isFemale
        ? '<path d="M18,26 C12,42 13,60 20,66 L60,66 C67,60 68,42 62,26 Z" fill="#6b3410" stroke="#3b1a06" stroke-width="2.2"/>' +
          '<circle cx="15" cy="40" r="8" fill="#6b3410" stroke="#3b1a06" stroke-width="2"/>' +
          '<circle cx="65" cy="40" r="8" fill="#6b3410" stroke="#3b1a06" stroke-width="2"/>' +
          '<circle cx="20" cy="36" r="3.4" fill="#f43f5e"/><circle cx="60" cy="36" r="3.4" fill="#f43f5e"/>'
        : '';

    let femaleBangs = isFemale
        ? '<path d="M22,27 C24,13 56,13 58,27 Q49,19 41,25 Q32,19 22,27 Z" fill="#6b3410" stroke="#3b1a06" stroke-width="1.8"/>'
        : '';

    let eyelashes = isFemale
        ? '<line x1="29" y1="28" x2="26.5" y2="26.5" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round"/>' +
          '<line x1="51" y1="28" x2="53.5" y2="26.5" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round"/>'
        : '';

    let hatSvg = '';
    if (eq.hat === "hat_straw") {
        hatSvg = '<ellipse cx="40" cy="17" rx="26" ry="7" fill="#facc15" stroke="#a16207" stroke-width="2.5"/><path d="M23,16 C25,4 55,4 57,16 Z" fill="#fde047" stroke="#a16207" stroke-width="2.5"/><path d="M24,14 Q40,18 56,14" fill="none" stroke="#dc2626" stroke-width="3.5"/>';
    } else if (eq.hat === "hat_cap") {
        hatSvg = '<path d="M22,18 C22,5 58,5 58,18 Z" fill="#0284c7" stroke="#0c4a6e" stroke-width="2.5"/><path d="M22,18 L64,19 Q58,24 22,20 Z" fill="#0369a1" stroke="#0c4a6e" stroke-width="2"/>';
    } else if (eq.hat === "hat_chef") {
        hatSvg = '<circle cx="30" cy="10" r="8" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/><circle cx="40" cy="7" r="9" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/><circle cx="50" cy="10" r="8" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/><rect x="24" y="13" width="32" height="8" rx="3" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>';
    } else if (eq.hat === "hat_grad") {
        hatSvg = '<polygon points="40,3 66,12 40,21 14,12" fill="#1e293b" stroke="#0f172a" stroke-width="2"/><rect x="26" y="16" width="28" height="6" rx="2" fill="#334155"/><line x1="60" y1="12" x2="62" y2="24" stroke="#facc15" stroke-width="2.5"/>';
    } else if (eq.hat === "hat_crown") {
        hatSvg = '<polygon points="24,18 22,5 32,12 40,3 48,12 58,5 56,18" fill="#facc15" stroke="#a16207" stroke-width="2.5" stroke-linejoin="round"/><circle cx="40" cy="13" r="2.5" fill="#dc2626"/>';
    } else if (!isFemale) {
        hatSvg = '<path d="M22,26 C22,10 58,10 58,26 Q40,18 22,26 Z" fill="#451a03"/>';
    } else {
        hatSvg = '<path d="M22,25 C22,10 58,10 58,25 Q48,17 40,22 Q32,17 22,25 Z" fill="#6b3410" stroke="#3b1a06" stroke-width="1.6"/>';
    }

    let accSvg = '';
    if (eq.accessory === "acc_glasses") {
        accSvg = '<circle cx="33" cy="30" r="5.5" fill="rgba(186,230,253,0.4)" stroke="#0f172a" stroke-width="2"/><circle cx="47" cy="30" r="5.5" fill="rgba(186,230,253,0.4)" stroke="#0f172a" stroke-width="2"/><line x1="38.5" y1="30" x2="41.5" y2="30" stroke="#0f172a" stroke-width="2"/>';
    } else if (eq.accessory === "acc_goggles") {
        accSvg = '<rect x="24" y="25" width="32" height="10" rx="5" fill="#38bdf8" stroke="#0369a1" stroke-width="2.2" opacity="0.88"/><line x1="40" y1="25" x2="40" y2="35" stroke="#0369a1" stroke-width="2"/>';
    } else if (eq.accessory === "acc_shades") {
        accSvg = '<rect x="25" y="26" width="13" height="8" rx="3" fill="#0f172a"/><rect x="42" y="26" width="13" height="8" rx="3" fill="#0f172a"/><line x1="38" y1="29" x2="42" y2="29" stroke="#0f172a" stroke-width="2"/>';
    }

    let skirtOrBody = isFemale
        ? '<path d="M25,55 L55,55 L59,73 Q40,76 21,73 Z" fill="' + outCfg.body + '" stroke="#1e293b" stroke-width="2"/>'
        : '<path d="M26,56 L54,56 L53,72 L27,72 Z" fill="' + outCfg.body + '" stroke="#1e293b" stroke-width="2"/>';

    let characterCore =
        femaleBackHair +
        '<rect class="av-leg-l" x="28" y="68" width="9" height="17" rx="4" fill="#78350f" stroke="#451a03" stroke-width="2"/>' +
        '<rect class="av-leg-r" x="43" y="68" width="9" height="17" rx="4" fill="#78350f" stroke="#451a03" stroke-width="2"/>' +
        '<rect x="23" y="45" width="34" height="27" rx="10" fill="' + outCfg.shirt + '" stroke="#334155" stroke-width="2.5"/>' +
        skirtOrBody +
        '<circle cx="31" cy="59" r="2.2" fill="' + outCfg.btn + '"/><circle cx="49" cy="59" r="2.2" fill="' + outCfg.btn + '"/>' +
        '<ellipse cx="19" cy="57" rx="5" ry="9" fill="#fed7aa" stroke="#9a3412" stroke-width="2"/>' +
        '<ellipse cx="61" cy="57" rx="5" ry="9" fill="#fed7aa" stroke="#9a3412" stroke-width="2"/>' +
        '<circle cx="40" cy="30" r="18" fill="#fed7aa" stroke="#9a3412" stroke-width="2.5"/>' +
        femaleBangs +
        '<circle cx="33" cy="30" r="2.7" fill="#0f172a"/><circle cx="47" cy="30" r="2.7" fill="#0f172a"/>' +
        eyelashes +
        '<ellipse cx="28" cy="34" rx="3.4" ry="1.9" fill="#fb7185" opacity="' + (isFemale ? '0.85' : '0.7') + '"/>' +
        '<ellipse cx="52" cy="34" rx="3.4" ry="1.9" fill="#fb7185" opacity="' + (isFemale ? '0.85' : '0.7') + '"/>' +
        '<path d="M36,36 Q40,40 44,36" fill="none" stroke="#7c2d12" stroke-width="2.2" stroke-linecap="round"/>' +
        accSvg + hatSvg;

    if (isRidingBike) {
        let bw = Math.round(w * 1.18);
        let bh = Math.round(bw * (104 / 92));
        return '<svg viewBox="0 0 92 104" width="' + bw + '" height="' + bh + '" class="myworld-avatar-svg">' +
            '<ellipse cx="46" cy="96" rx="32" ry="6.5" fill="rgba(15,23,42,0.28)"/>' +
            '<!-- Roda Belakang & Depan -->' +
            '<circle cx="22" cy="82" r="13" fill="#e2e8f0" stroke="#0f172a" stroke-width="4.5"/><circle cx="22" cy="82" r="4" fill="#0284c7"/>' +
            '<circle cx="70" cy="82" r="13" fill="#e2e8f0" stroke="#0f172a" stroke-width="4.5"/><circle cx="70" cy="82" r="4" fill="#0284c7"/>' +
            '<!-- Karakter Duduk di Sadel -->' +
            '<g transform="translate(8, -2) scale(0.92)">' + characterCore + '</g>' +
            '<!-- Rangka Sepeda, Stang, & Keranjang Depan -->' +
            '<path d="M22,82 L44,82 L61,60 L34,60 Z" fill="none" stroke="#0284c7" stroke-width="4" stroke-linejoin="round"/>' +
            '<path d="M70,82 L58,50 L68,48" fill="none" stroke="#0f172a" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<rect x="65" y="48" width="14" height="11" rx="3" fill="#f59e0b" stroke="#78350f" stroke-width="2"/>' +
            '<circle cx="44" cy="82" r="5" fill="#fde047" stroke="#0f172a" stroke-width="2"/>' +
        '</svg>';
    }

    return '<svg viewBox="0 0 80 96" width="' + w + '" height="' + h + '" class="myworld-avatar-svg">' +
        '<ellipse cx="40" cy="88" rx="18" ry="6" fill="rgba(15,23,42,0.28)"/>' +
        characterCore +
    '</svg>';
};

window.segarkanVisualAvatarDiPetaWorld = function() {
    let flip = document.getElementById("myworld-avatar-flip");
    let av = document.getElementById("myworld-avatar");
    if (!flip) return;
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    let wd = (lb && lb.myWorldData) ? lb.myWorldData : {};
    let isBike = Boolean(wd.hasBike && wd.ridingBike);
    flip.innerHTML = window.bangunSVGAvatarKustomWorld(wd.avatarOutfit || null, 46, isBike);
    if (av) av.classList.toggle("is-riding-bike", isBike);
};

window.pilihGenderAvatarWorld = function(genderCode) {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    lb.myWorldData.avatarOutfit.gender = (genderCode === "P") ? "P" : "L";
    window.simpanDataWorldKeServer(lb);
    window.mainkanSuaraWorld("click");
    window.segarkanVisualAvatarDiPetaWorld();
    window.renderWorldShopUI();
};

window.beliSepedaWorldShop = function() {
    let item = window.MY_WORLD_SHOP_ITEMS.bike;
    let uName = sessionStorage.getItem("username");
    let lb = window.pastikanDataV9Expansion(uName);
    if (!item || !lb || lb.myWorldData.hasBike) return;

    let saldo = (typeof window.ambilCoinSiswa === "function") ? window.ambilCoinSiswa(uName) : 0;
    if (saldo < item.harga) {
        return window.tampilkanCustomDialog("alert", "Saldo Coin belum mencukupi untuk membeli " + item.nama + " (" + item.harga.toLocaleString("id-ID") + " Coin).\nSaldo kamu: " + saldo.toLocaleString("id-ID") + " Coin.", null, null);
    }

    window.tampilkanCustomDialog("confirm", "Beli 🚲 " + item.nama + " seharga " + item.harga.toLocaleString("id-ID") + " Coin?\nKecepatan jelajah My World naik 2× lipat!", null, function(yes) {
        if (!yes) return;
        if (typeof window.gunakanCoinSiswa === "function" && window.gunakanCoinSiswa(item.harga, "beli_sepeda_world", true)) {
            lb.myWorldData.hasBike = true;
            lb.myWorldData.ridingBike = true;
            window.simpanDataWorldKeServer(lb);
            window.mainkanSuaraWorld("levelup");
            window.perbaruiBadgeMyWorld();
            window.segarkanVisualAvatarDiPetaWorld();
            window.renderHotbarAlatWorld();
            window.renderWorldShopUI();
            window.tampilkanToastEnvMyWorld("🚲 Berhasil membeli Sepeda Petualang! Kecepatan jelajah kini 2× lipat (tekan 🚲 di hotbar atau tombol B untuk naik/turun).");
        }
    });
};

window.toggleNaikSepedaWorld = function() {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb) return;
    let wd = lb.myWorldData;
    if (!wd.hasBike) {
        return window.tampilkanToastEnvMyWorld("🔒 Belum punya Sepeda! Beli di <b>Toko Lahan (🏪 Shop ➔ tab 🛠️ Alat)</b> seharga 15.000 Coin.");
    }
    wd.ridingBike = !wd.ridingBike;
    window.simpanDataWorldKeServer(lb);
    window.mainkanSuaraWorld("click");
    window.segarkanVisualAvatarDiPetaWorld();
    window.renderHotbarAlatWorld();
    window.tampilkanToastEnvMyWorld(wd.ridingBike ? "🚲 Naik Sepeda! Kecepatan gerak 2× lipat." : "🚶 Turun dari Sepeda.");
};

// Shortcut keyboard "B" untuk naik/turun sepeda saat di My World
document.addEventListener("keydown", function(e) {
    if (!window.myWorldState || !window.myWorldState.isOpen) return;
    if (window.apakahOverlayDalamWorldTerbuka()) return;
    let tag = (document.activeElement && document.activeElement.tagName) ? document.activeElement.tagName.toUpperCase() : "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if ((e.key || "").toLowerCase() === "b") {
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        if (lb && lb.myWorldData && lb.myWorldData.hasBike) {
            e.preventDefault();
            window.toggleNaikSepedaWorld();
        }
    }
});

// --- F. OVERRIDE HOTBAR (TAMBAH TOMBOL SEPEDA) & WORLD SHOP (SEPEDA + GENDER GRATIS) ---
window.renderHotbarAlatWorld = function() {
    let hb = document.getElementById("myworld-hotbar");
    if (!hb) return;
    if (window.modeKunjunganWorld) { hb.style.display = "none"; return; }
    hb.style.display = "flex";

    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    let wd = (lb && lb.myWorldData) ? lb.myWorldData : {};
    let cur = window.myWorldActiveTool || "hand";
    let isBikeOn = Boolean(wd.hasBike && wd.ridingBike);

    let slots = [
        { id: "hand", ico: "🖐️", lbl: "Jalan",   owned: true,                     badge: "" },
        { id: "axe",  ico: "🪓", lbl: "Kapak",   owned: Boolean(wd.hasAxe),       badge: wd.hasAxe ? String(wd.axeDurability) : "" },
        { id: "net",  ico: "🕸️", lbl: "Jaring",  owned: Boolean(wd.hasBugNet),    badge: "" },
        { id: "rod",  ico: "🎣", lbl: "Pancing", owned: Boolean(wd.hasFishingRod),badge: wd.hasFishingRod ? ("🪱" + (wd.baitCount || 0)) : "" }
    ];

    hb.innerHTML = slots.map(function(t) {
        return '<button type="button" class="ow-hotbar-slot' + (cur === t.id && !window.myWorldDecorMode ? ' active' : '') + (t.owned ? '' : ' locked') + '" onclick="window.toggleModeDekorasiWorld(true); window.pilihAlatHotbarWorld(\'' + t.id + '\')" title="' + t.lbl + '">' +
            (t.badge ? '<span class="ow-slot-qty">' + t.badge + '</span>' : '') +
            '<span>' + t.ico + '</span><small>' + (t.owned ? t.lbl : '🔒') + '</small>' +
        '</button>';
    }).join('') +
    '<button type="button" class="ow-hotbar-slot' + (isBikeOn ? ' is-bike-on' : (wd.hasBike ? '' : ' locked')) + '" onclick="window.toggleNaikSepedaWorld()" title="Naik / Turun Sepeda (Shortcut: B)"><span>🚲</span><small>' + (wd.hasBike ? (isBikeOn ? 'Turun' : 'Sepeda') : '🔒') + '</small></button>' +
    '<button type="button" class="ow-hotbar-slot' + (window.myWorldDecorMode ? ' active' : '') + '" onclick="window.toggleModeDekorasiWorld()" title="Atur Peletakan Dekorasi di Peta"><span>🪴</span><small>Dekor</small></button>' +
    '<div class="ow-wood-counter" title="Stok Kayu & Ember Air">🪵<b>' + (Number(wd.woodCount) || 0) + '</b> 🪣<b>' + (Number(wd.wellBucket) || 0) + 'L</b></div>';
};

(function pasangHookShopMuseumDanGerakV12() {
    // 1. Hook World Shop: Sisipkan Kartu Sepeda di tab Alat & Pilihan Gender Gratis di tab Avatar
    let origRenderShopV10 = window.renderWorldShopUI;
    window.renderWorldShopUI = function() {
        origRenderShopV10();
        let ov = document.getElementById("myworld-shop-overlay");
        if (!ov) return;
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        if (!lb) return;
        let wd = lb.myWorldData;
        let tab = window.activeWorldShopTab || "gear";

        if (tab === "gear") {
            let grid = ov.querySelector(".ws-fish-sell-grid");
            let bike = window.MY_WORLD_SHOP_ITEMS.bike;
            if (grid && bike && !grid.querySelector('[data-bike-card="1"]')) {
                let card = document.createElement("div");
                card.className = "ws-item-card";
                card.setAttribute("data-bike-card", "1");
                card.style.borderColor = "#0284c7";
                card.innerHTML =
                    '<div class="cozy-card-top-row"><span class="cozy-tag green">Kecepatan 2×</span><span>' + (wd.hasBike ? '✓ Dimiliki' : 'Permanen') + '</span></div>' +
                    '<div style="font-size:36px; margin:4px 0;">' + bike.ikon + '</div>' +
                    '<div class="cozy-item-name">' + bike.nama + '</div>' +
                    '<div class="cozy-item-sub">' + bike.deskripsi + '</div>' +
                    (wd.hasBike
                        ? '<button type="button" class="mypet-green-cta sm" onclick="window.tutupWorldShop(); window.toggleNaikSepedaWorld();">' + (wd.ridingBike ? '🚶 Turun Sepeda' : '🚲 Naik Sepeda') + '</button>'
                        : '<button type="button" class="mypet-amber-cta sm" onclick="window.beliSepedaWorldShop()">🪙 Beli (' + bike.harga.toLocaleString("id-ID") + ')</button>');
                grid.appendChild(card);
            }
        } else if (tab === "avatar") {
            let prevBox = ov.querySelector(".ws-avatar-preview-box");
            if (prevBox) {
                prevBox.innerHTML =
                    window.bangunSVGAvatarKustomWorld(wd.avatarOutfit, 96, Boolean(wd.hasBike && wd.ridingBike)) +
                    '<div style="font-size:11.5px; font-weight:900; color:#451a03; margin-top:4px;">Pratinjau Avatar (' + (wd.avatarOutfit.gender === "P" ? "Perempuan" : "Laki-Laki") + ')</div>';
            }
            let rightCol = ov.querySelector(".ws-avatar-layout > div:nth-child(2)");
            if (rightCol && !rightCol.querySelector(".ws-gender-row")) {
                let gWrap = document.createElement("div");
                let curG = (wd.avatarOutfit && wd.avatarOutfit.gender === "P") ? "P" : "L";
                gWrap.innerHTML =
                    '<div class="ws-av-sec-title">👤 0. Pilih Karakter / Gender (Gratis)</div>' +
                    '<div class="ws-gender-row">' +
                        '<button type="button" class="ws-gender-btn' + (curG === "L" ? ' is-equipped' : '') + '" onclick="window.pilihGenderAvatarWorld(\'L\')">👦 Laki-Laki' + (curG === "L" ? ' ✓' : '') + '</button>' +
                        '<button type="button" class="ws-gender-btn' + (curG === "P" ? ' is-equipped' : '') + '" onclick="window.pilihGenderAvatarWorld(\'P\')">👧 Perempuan (Gratis)' + (curG === "P" ? ' ✓' : '') + '</button>' +
                    '</div>';
                rightCol.insertBefore(gWrap, rightCol.firstChild);
            }
        }
    };

    // 2. Hook Label Tab Museum Biologi menjadi Akuarium (20)
    let origRenderMuseumV10 = window.renderModalMuseumBiologi;
    window.renderModalMuseumBiologi = function() {
        origRenderMuseumV10();
        if (window._museumQuizTarget) return;
        let ov = document.getElementById("myworld-museum-overlay");
        let btnAq = ov ? ov.querySelector(".ws-tabs-row .ws-tab-btn") : null;
        if (btnAq && btnAq.textContent.indexOf("Akuarium") !== -1) {
            btnAq.textContent = "🐟 Akuarium (20)";
        }
    };

    // 3. Hook SVG Peta 3x agar stretch penuh 4200x2600 tanpa celah
    let origPassUIV11 = window.pasangUIStardewMinimapDanAnalog;
    window.pasangUIStardewMinimapDanAnalog = function() {
        if (typeof origPassUIV11 === "function") origPassUIV11.apply(this, arguments);
        let camWorld = document.getElementById("myworld-camera-world");
        if (camWorld) {
            camWorld.style.width = window.MY_WORLD_OPEN_DIM.w + "px";
            camWorld.style.height = window.MY_WORLD_OPEN_DIM.h + "px";
            let svg = camWorld.querySelector("svg.myworld-open-svg");
            if (svg) {
                svg.setAttribute("preserveAspectRatio", "none");
                svg.setAttribute("width", String(window.MY_WORLD_OPEN_DIM.w));
                svg.setAttribute("height", String(window.MY_WORLD_OPEN_DIM.h));
            }
        }
    };

    // 4. Sesuaikan Seluruh Perhitungan Jarak & Tabrakan Dinamis untuk 4200 x 2600 px
    window.apakahPosisiMenabrakBangunan = function(x, y) {
        let list = window.MY_WORLD_OBSTACLES || [];
        for (let i = 0; i < list.length; i++) {
            let ob = list[i];
            if (x > ob.x1 && x < ob.x2 && y > ob.y1 && y < ob.y2) return true;
        }
        let ctx = window.ambilDataOpenWorldTampil();

        if (x > 16.5 && x < 24.5 && y >= 77.5 && y <= 100) {
            let bridgeOpen = ctx.unlockedGates.indexOf("gate_lotus_bridge") !== -1;
            let onBridge = (y >= 82.8 && y <= 89.2);
            if (!bridgeOpen || !onBridge) return true;
        }

        let gateEast = window.MY_WORLD_GATES[0];
        if (gateEast && ctx.unlockedGates.indexOf(gateEast.id) === -1) {
            let gb = gateEast.box;
            if (x > gb.x1 && x < gb.x2 && y > gb.y1 && y < gb.y2) return true;
        }

        for (let t = 0; t < window.MY_WORLD_TREES.length; t++) {
            let tr = window.MY_WORLD_TREES[t];
            if (ctx.clearedTrees.indexOf(tr.id) !== -1) continue;
            if (Math.abs(x - tr.x) < 0.85 && Math.abs(y - tr.y) < 1.15) return true;
        }
        return false;
    };

    window.gerakkanAvatarDenganTabrakan = function(ws, dx, dy) {
        let oldX = ws.x, oldY = ws.y;
        let dim = window.MY_WORLD_OPEN_DIM;
        let tryX = Math.max(2.0, Math.min(98.0, oldX + dx));
        if (!window.apakahPosisiMenabrakBangunan(tryX, oldY)) ws.x = tryX;
        let tryY = Math.max(5.0, Math.min(96.5, oldY + dy));
        if (!window.apakahPosisiMenabrakBangunan(ws.x, tryY)) ws.y = tryY;
        return Math.hypot((ws.x - oldX) * (dim.w / 100), (ws.y - oldY) * (dim.h / 100));
    };

    window.klikPohonOpenWorld = function(treeId) {
        if (window.modeKunjunganWorld) return;
        let tr = window.MY_WORLD_TREES.find(function(t) { return t.id === treeId; });
        if (!tr) return;
        let ws = window.myWorldState, dim = window.MY_WORLD_OPEN_DIM;
        let dist = Math.hypot((ws.x - tr.x) * (dim.w / 100), (ws.y - tr.y) * (dim.h / 100));
        if (dist > 155) {
            ws.targetX = tr.x + (ws.x < tr.x ? -2.0 : 2.0);
            ws.targetY = tr.y + 2.0;
            ws.autoEnterZone = "";
            window._openWorldPendingAction = { type: "tree", id: treeId };
            return;
        }
        window.eksekusiTebangPohon(treeId);
    };

    window.klikGerbangBukaJalan = function(gateId) {
        if (window.modeKunjunganWorld) return;
        let g = window.MY_WORLD_GATES.find(function(x) { return x.id === gateId; });
        if (!g) return;
        let ws = window.myWorldState, dim = window.MY_WORLD_OPEN_DIM;
        let dist = Math.hypot((ws.x - g.x) * (dim.w / 100), (ws.y - g.y) * (dim.h / 100));
        if (dist > 220) {
            ws.targetX = g.x + (ws.x < g.x ? -3.0 : 3.0);
            ws.targetY = g.y;
            ws.autoEnterZone = "";
            window._openWorldPendingAction = { type: "gate", id: gateId };
            return;
        }

        let uName = sessionStorage.getItem("username");
        let lb = window.pastikanDataV9Expansion(uName);
        if (!lb) return;
        let wd = lb.myWorldData;
        if (wd.unlockedGates.indexOf(gateId) !== -1) return;

        let saldo = (typeof window.ambilCoinSiswa === "function") ? window.ambilCoinSiswa(uName) : 0;
        let woodNow = Number(wd.woodCount) || 0;
        if (woodNow < g.woodCost || saldo < g.coinCost) {
            return window.tampilkanCustomDialog("alert", g.nama + "\n\n" + g.deskripsi + "\n\nSyarat Buka Jalan:\n• " + g.woodCost + " 🪵 Kayu (Punya: " + woodNow + ")\n• " + g.coinCost.toLocaleString("id-ID") + " 🪙 Coin (Punya: " + saldo.toLocaleString("id-ID") + ")", null, function() {
                window.pulihkanGerakSetelahOverlayWorld();
            });
        }

        window.tampilkanCustomDialog("confirm", "Buka " + g.nama + "?\n\nBiaya: " + g.woodCost + " 🪵 Kayu + " + g.coinCost.toLocaleString("id-ID") + " 🪙 Coin.", null, function(yes) {
            if (!yes) { window.pulihkanGerakSetelahOverlayWorld(); return; }
            if (typeof window.gunakanCoinSiswa === "function" && window.gunakanCoinSiswa(g.coinCost, "buka_jalan_" + gateId, true)) {
                wd.woodCount = Math.max(0, woodNow - g.woodCost);
                wd.unlockedGates.push(gateId);
                window.simpanDataWorldKeServer(lb);
                window.spawnSeranggaLiarWorld();
                window.spawnForagingDiPetaWorld();
                window.perbaruiBadgeMyWorld();
                window.renderEntitasOpenWorld();
                window.renderForageLayerWorld();
                window.renderHotbarAlatWorld();
                window.tampilkanToastEnvMyWorld("🔓 <b>" + g.nama + "</b> terbuka! Wilayah eksplorasi baru kini dapat dijelajahi!");
            }
            window.pulihkanGerakSetelahOverlayWorld();
        });
    };

    window.klikSeranggaOpenWorld = function(bugUid) {
        if (window.modeKunjunganWorld) return;
        let it = window.myWorldLiveInsects.find(function(b) { return b.uid === bugUid; });
        if (!it) return;
        let ws = window.myWorldState, dim = window.MY_WORLD_OPEN_DIM;
        let dist = Math.hypot((ws.x - it.x) * (dim.w / 100), (ws.y - it.y) * (dim.h / 100));
        if (dist > 175) {
            ws.targetX = it.x; ws.targetY = it.y; ws.autoEnterZone = "";
            window._openWorldPendingAction = { type: "bug", id: bugUid };
            return;
        }
        window.bukaMiniGameSerangga(bugUid);
    };

    window.klikForagingWorld = function(uid) {
        if (window.modeKunjunganWorld) return;
        let item = window.myWorldLiveForage.find(function(x) { return x.uid === uid; });
        if (!item) return;
        let ws = window.myWorldState, dim = window.MY_WORLD_OPEN_DIM;
        let dist = Math.hypot((ws.x - item.x) * (dim.w / 100), (ws.y - item.y) * (dim.h / 100));
        if (dist > 175) {
            ws.targetX = item.x; ws.targetY = item.y; ws.autoEnterZone = "";
            window._openWorldPendingAction = { type: "forage", id: uid };
            return;
        }
        window.bukaModalForagingWorld(uid);
    };

    // 5. Loop Gerak V12 (Hemat CPU/Baterai: 0 DOM write saat diam + tanpa alloc berulang)
    window.mulaiLoopGerakMyWorld = function() {
        let ws = window.myWorldState;
        if (ws.rafId) cancelAnimationFrame(ws.rafId);
        ws.lastFrameMs = performance.now();
        let stuckTimer = 0;

        let cachedUser = (sessionStorage.getItem("username") || "").trim();
        let cleanUser = (typeof window.normalisasiKeySiswaPet === "function")
            ? window.normalisasiKeySiswaPet(cachedUser)
            : cachedUser.toLowerCase();

        let lastX = -999, lastY = -999, lastFacing = null, wasMoving = false, lastOnBike = null;
        let lastClockMs = 0, lastStaminaMs = performance.now();

        function tick(nowMs) {
            if (!ws.isOpen) return;
            let dt = Math.min(0.05, Math.max(0.004, (nowMs - ws.lastFrameMs) / 1000));
            ws.lastFrameMs = nowMs;

            if (window.apakahOverlayDalamWorldTerbuka()) {
                ws.keys = { up: false, down: false, left: false, right: false };
                if (window._owJoyState) { window._owJoyState.vx = 0; window._owJoyState.vy = 0; }
                ws.targetX = null; ws.targetY = null; ws.autoEnterZone = "";
                if (wasMoving) {
                    wasMoving = false;
                    window.renderPosisiAvatarMyWorld(false);
                }
                ws.rafId = requestAnimationFrame(tick);
                return;
            }

            let dim = window.MY_WORLD_OPEN_DIM;
            let lbMap = window.leaderboardSiswaData;
            let lbCur = lbMap ? (lbMap[cachedUser] || lbMap[cleanUser]) : null;
            let onBike = Boolean(lbCur && lbCur.myWorldData && lbCur.myWorldData.hasBike && lbCur.myWorldData.ridingBike);
            let speedPx = onBike ? 320 : 158;

            let vx = (window._owJoyState && window._owJoyState.vx) || 0;
            let vy = (window._owJoyState && window._owJoyState.vy) || 0;
            if (ws.keys.left) vx -= 1;
            if (ws.keys.right) vx += 1;
            if (ws.keys.up) vy -= 1;
            if (ws.keys.down) vy += 1;

            let moving = false;

            if (Math.abs(vx) > 0.01 || Math.abs(vy) > 0.01) {
                stuckTimer = 0;
                window._openWorldPendingAction = null;
                let mag = Math.hypot(vx, vy);
                let scale = mag > 1 ? (1 / mag) : 1;
                let dxPct = ((vx * scale) * speedPx * dt / dim.w) * 100;
                let dyPct = ((vy * scale) * speedPx * dt / dim.h) * 100;
                let movedPx = window.gerakkanAvatarDenganTabrakan(ws, dxPct, dyPct);
                if (Math.abs(vx) > 0.05) ws.facingRight = vx > 0;
                moving = movedPx > 0.25;
            } else if (ws.targetX !== null && ws.targetY !== null) {
                let dxPx = ((ws.targetX - ws.x) / 100) * dim.w;
                let dyPx = ((ws.targetY - ws.y) / 100) * dim.h;
                let distPx = Math.hypot(dxPx, dyPx);
                let stepPx = speedPx * dt;

                if (distPx <= stepPx + 10) {
                    window.gerakkanAvatarDenganTabrakan(ws, ws.targetX - ws.x, ws.targetY - ws.y);
                    ws.targetX = null; ws.targetY = null; stuckTimer = 0;
                    if (ws.autoEnterZone) {
                        let tz = ws.autoEnterZone;
                        ws.autoEnterZone = "";
                        window.masukKeZonaMyWorld(tz);
                        if (ws.isOpen) ws.rafId = requestAnimationFrame(tick);
                        return;
                    }
                    if (window._openWorldPendingAction) {
                        let act = window._openWorldPendingAction;
                        window._openWorldPendingAction = null;
                        if (act.type === "tree") window.eksekusiTebangPohon(act.id);
                        else if (act.type === "gate") window.klikGerbangBukaJalan(act.id);
                        else if (act.type === "bug") window.bukaMiniGameSerangga(act.id);
                        else if (act.type === "forage") window.bukaModalForagingWorld(act.id);
                    }
                } else {
                    let sDxPct = ((dxPx / distPx) * stepPx / dim.w) * 100;
                    let sDyPct = ((dyPx / distPx) * stepPx / dim.h) * 100;
                    let movedPx = window.gerakkanAvatarDenganTabrakan(ws, sDxPct, sDyPct);
                    if (Math.abs(dxPx) > 4) ws.facingRight = dxPx > 0;
                    if (movedPx < 0.6) {
                        stuckTimer += dt;
                        if (stuckTimer > 0.28) { ws.targetX = null; ws.targetY = null; ws.autoEnterZone = ""; window._openWorldPendingAction = null; stuckTimer = 0; }
                    } else { stuckTimer = 0; moving = true; }
                }
            }

            let posChanged = (Math.abs(ws.x - lastX) > 0.005 || Math.abs(ws.y - lastY) > 0.005);
            let needRender = posChanged || (moving !== wasMoving) || (ws.facingRight !== lastFacing);

            if (needRender) {
                lastX = ws.x;
                lastY = ws.y;
                lastFacing = ws.facingRight;
                wasMoving = moving;
                window.renderPosisiAvatarMyWorld(moving);
                window.perbaruiMinimapDanJamStardew(true);
            } else if (nowMs - lastClockMs >= 1000) {
                lastClockMs = nowMs;
                window.perbaruiMinimapDanJamStardew(false);
            }

            if (nowMs - lastStaminaMs >= 18000) {
                lastStaminaMs = nowMs;
                if (typeof window.perbaruiBarStaminaHUD === "function") window.perbaruiBarStaminaHUD();
            }

            if (posChanged || moving || lastOnBike !== onBike) {
                let bikeChanged = (lastOnBike !== onBike);
                lastOnBike = onBike;

                let nowWall = Date.now();
                let gDxPx = Math.max(0, 10.2 - ws.x, ws.x - 23.6) * (dim.w / 100);
                let gDyPx = Math.max(0, 41.5 - ws.y, ws.y - 53.8) * (dim.h / 100);
                let gardenEdgeDistPx = Math.hypot(gDxPx, gDyPx);

                if (gardenEdgeDistPx < 24 && nowWall >= ws.exitCooldownUntil && moving) {
                    window.masukKeZonaMyWorld("garden");
                    if (ws.isOpen) ws.rafId = requestAnimationFrame(tick);
                    return;
                }

                let closestZone = null, closestPx = 9999;
                window.MY_WORLD_ZONES.forEach(function(z) {
                    let dPx = (z.id === "garden")
                        ? gardenEdgeDistPx
                        : Math.hypot((ws.x - z.doorX) * (dim.w / 100), (ws.y - z.doorY) * (dim.h / 100));
                    if (dPx < closestPx) { closestPx = dPx; closestZone = z; }
                });

                if (closestZone && closestZone.id !== "garden" && closestPx < 56 && nowWall >= ws.exitCooldownUntil && moving) {
                    window.masukKeZonaMyWorld(closestZone.id);
                    if (ws.isOpen) ws.rafId = requestAnimationFrame(tick);
                    return;
                }

                let newNear = (closestZone && closestPx < 135) ? closestZone.id : "";
                if (newNear !== ws.nearZoneId || (bikeChanged && !newNear)) {
                    ws.nearZoneId = newNear;
                    document.querySelectorAll(".world-zone-btn.is-near").forEach(function(b) { b.classList.remove("is-near"); });
                    let hintEl = document.getElementById("myworld-enter-hint");
                    let btnEnter = document.getElementById("btn-myworld-enter-now");

                    if (newNear && closestZone) {
                        let zBtn = document.getElementById("world-zone-" + newNear);
                        if (zBtn) zBtn.classList.add("is-near");
                        if (hintEl) hintEl.innerHTML = "📍 Di dekat <b>" + closestZone.nama + "</b>";
                        if (btnEnter) { btnEnter.style.display = "inline-flex"; btnEnter.innerText = "🚪 Buka " + closestZone.labelSingkat; }
                    } else {
                        if (hintEl) hintEl.innerHTML = onBike
                            ? "🚲 Sedang bersepeda (2× lebih cepat)! Tekan <b>B</b> atau 🚲 untuk turun."
                            : "🕹️ Gunakan Analog / WASD untuk menjelajah, timba air di <b>Sumur</b>, &amp; tangkap ikan/serangga!";
                        if (btnEnter) btnEnter.style.display = "none";
                    }
                }
            }

            ws.rafId = requestAnimationFrame(tick);
        }

        ws.rafId = requestAnimationFrame(tick);
    };
})();

// =========================================================================
// 13. EKSPANSI V13 (REVISI): WALKABLE FARM & GARDEN + KIOS FISIK + PORTAL BULAT
//     + ANTI-LOMPAT SCROLL UNIVERSAL + STAMINA MAX 200
// =========================================================================

window.MY_WORLD_MAX_STAMINA = 200;

window._subWorldState = {
    farm:   { x: 49, y: 51.5, facingRight: true, targetX: null, targetY: null, pendingFn: null, detailOpen: false, exitReadyAt: 0, keys: { up: false, down: false, left: false, right: false } },
    garden: { x: 78.5, y: 51.5, facingRight: true, targetX: null, targetY: null, pendingFn: null, detailOpen: false, exitReadyAt: 0, keys: { up: false, down: false, left: false, right: false } }
};
window._subWorldJoy = { active: false, mode: "", pointerId: null, vx: 0, vy: 0, maxR: 34 };
window._subWorldRafId = null;
window._subWorldLastMs = 0;

// --- A. CSS WALKABLE FARM/GARDEN, PORTAL BULAT, & MY CASTLE (BIO-CLASH) ---
(function pasangCssEkspansiV14() {
    let oldSt = document.getElementById("css-walkable-farm-garden-v13");
    if (oldSt) oldSt.remove();
    if (document.getElementById("css-myworld-v14-master")) return;

    let st = document.createElement("style");
    st.id = "css-myworld-v14-master";
    st.textContent =
        ".sw-shell { display:flex; flex-direction:column; gap:8px; height:100%; min-height:460px; box-sizing:border-box; }" +
        ".sw-stage { position:relative; flex:1; min-height:420px; width:100%; overflow:hidden; border-radius:14px; border:3px solid #78350f; background:radial-gradient(circle at 50% 45%, #9be15d 0%, #74bd4b 62%, #599c35 100%); box-shadow:inset 0 0 28px rgba(20,83,45,0.22); user-select:none; -webkit-user-select:none; touch-action:none; cursor:pointer; }" +
        ".sw-bg-svg { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1; }" +

        /* KANDANG BERPAGAR BERSIH (TANPA EMOJI PROPS) */
        ".wf-pen-box { position:absolute; border-radius:14px; z-index:4; box-sizing:border-box; overflow:visible; }" +
        ".wf-pen-goats { background:repeating-linear-gradient(135deg, #86cf58 0px, #86cf58 18px, #7dc550 18px, #7dc550 36px); border:6px dashed #ffffff; box-shadow:0 0 0 3px #cbd5e1, inset 0 0 18px rgba(22,101,52,0.18), 0 6px 14px rgba(0,0,0,0.18); }" +
        ".wf-pen-poultry { background:radial-gradient(circle at 50% 55%, #f3d082 0%, #e0b25a 78%, #cc9a42 100%); border:5px dashed #78350f; box-shadow:0 0 0 3px #b45309, inset 0 0 18px rgba(120,53,15,0.24), 0 6px 14px rgba(0,0,0,0.18); }" +
        ".wf-pen-cows { background:repeating-linear-gradient(45deg, #6cb843 0px, #6cb843 20px, #62ad3b 20px, #62ad3b 40px); border:6px solid #8c5324; box-shadow:0 0 0 2px #451a03, inset 0 0 20px rgba(20,83,45,0.25), 0 6px 14px rgba(0,0,0,0.2); }" +
        ".wf-pen-yard { position:relative; width:100%; height:100%; }" +
        ".wf-pen-sign { position:absolute; top:-14px; left:10px; z-index:26; display:inline-flex; align-items:center; gap:6px; background:linear-gradient(180deg,#fef3c7,#f59e0b); color:#451a03; border:2px solid #78350f; border-radius:999px; padding:2px 9px; font-size:10.5px; font-weight:900; box-shadow:0 3px 8px rgba(0,0,0,0.2); white-space:nowrap; }" +
        ".wf-pen-sign button { border:none; background:#15803d; color:#ffffff; border-radius:999px; padding:1px 7px; font-size:9.5px; font-weight:800; cursor:pointer; }" +
        ".wf-pen-sign button:hover { background:#166534; }" +
        ".wf-empty-note { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; text-align:center; padding:10px; font-size:11px; font-weight:800; color:rgba(69,26,3,0.68); pointer-events:none; }" +

        /* BANGUNAN FISIK KIOS TOKO DI FARM & GARDEN */
        ".sw-shop-building { position:absolute; z-index:12; background:transparent; border:none; padding:0; cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; transition:transform 0.15s; }" +
        ".sw-shop-building:hover { transform:scale(1.04); }" +
        ".sw-shop-tag { background:linear-gradient(180deg,#fef3c7,#f59e0b); color:#451a03; border:2px solid #78350f; border-radius:999px; padding:2px 10px; font-family:'Poppins',sans-serif; font-size:10.5px; font-weight:900; box-shadow:0 3px 8px rgba(0,0,0,0.25); white-space:nowrap; margin-bottom:-6px; z-index:2; }" +

        /* LINGKARAN PORTAL KELUAR (GAYA PORTAL MASUK MY WORLD) */
        ".sw-exit-portal { position:absolute; transform:translate(-50%,-50%); width:66px; height:66px; border-radius:50%; border:3px solid #7dd3fc; background:radial-gradient(circle, rgba(254,240,138,0.85) 0%, rgba(56,189,248,0.52) 55%, rgba(2,132,199,0.22) 100%); box-shadow:0 0 18px rgba(56,189,248,0.8), inset 0 0 12px rgba(255,255,255,0.85); cursor:pointer; z-index:11; display:flex; align-items:center; justify-content:center; animation:swPortalPulse 1.8s infinite ease-in-out; padding:0; }" +
        ".sw-exit-portal::after { content:''; position:absolute; inset:6px; border-radius:50%; border:2px dashed #ffffff; animation:swPortalSpin 9s linear infinite; pointer-events:none; }" +
        ".sw-exit-portal-lbl { position:absolute; bottom:-20px; left:50%; transform:translateX(-50%); background:rgba(15,23,42,0.85); color:#bae6fd; border:1px solid #38bdf8; border-radius:999px; padding:1px 8px; font-size:9.5px; font-weight:800; white-space:nowrap; pointer-events:none; }" +
        "@keyframes swPortalPulse { 0%, 100% { transform:translate(-50%,-50%) scale(1); } 50% { transform:translate(-50%,-50%) scale(1.09); } }" +
        "@keyframes swPortalSpin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }" +

        /* LINGKARAN PORTAL MY CASTLE DI PALING KANAN MY WORLD */
        ".ow-castle-portal-btn { position:absolute; transform:translate(-50%,-50%); width:108px; height:108px; border-radius:50%; border:4px solid #fde047; background:radial-gradient(circle, rgba(254,240,138,0.92) 0%, rgba(168,85,247,0.72) 52%, rgba(88,28,135,0.45) 100%); box-shadow:0 0 28px rgba(168,85,247,0.9), inset 0 0 16px rgba(255,255,255,0.85); cursor:pointer; z-index:14; display:flex; flex-direction:column; align-items:center; justify-content:center; animation:swPortalPulse 2s infinite ease-in-out; padding:0; }" +
        ".ow-castle-portal-btn::after { content:''; position:absolute; inset:8px; border-radius:50%; border:2.5px dashed #fef08a; animation:swPortalSpin 10s linear infinite; pointer-events:none; }" +

        /* 4 BEDENGAN KEBUN WALKABLE */
        ".wg-bed-row { position:absolute; z-index:6; background:linear-gradient(180deg,#9c6631,#7c4a1d); border:4px solid #5c3210; border-radius:12px; padding:4px 6px; box-shadow:0 5px 12px rgba(0,0,0,0.22); display:grid; grid-template-columns:repeat(5, minmax(0, 1fr)); gap:5px; box-sizing:border-box; align-items:stretch; }" +
        ".wg-bed-label { position:absolute; top:-11px; left:8px; background:#fef3c7; color:#78350f; border:1.5px solid #92400e; border-radius:999px; padding:0 7px; font-size:9px; font-weight:900; pointer-events:none; z-index:14; }" +
        ".wg-plot-tile { position:relative; border:2px solid #5c3210; border-radius:8px; background:radial-gradient(circle at 50% 60%, #8b5a2b 0%, #6b3e1b 100%); cursor:pointer; display:flex; align-items:center; justify-content:center; padding:0; overflow:visible; transition:transform 0.12s, box-shadow 0.12s; }" +
        ".wg-plot-tile:hover { transform:translateY(-1px); border-color:#fde047; }" +
        ".wg-plot-tile.is-selected { border-color:#38bdf8 !important; box-shadow:0 0 0 2.5px #38bdf8; z-index:8; }" +
        ".wg-plot-tile.status-locked { background:rgba(71,85,105,0.68); border-style:dashed; border-color:#cbd5e1; flex-direction:column; gap:1px; color:#f8fafc; }" +
        ".wg-plot-tile.status-ready { border-color:#22c55e; box-shadow:0 0 10px rgba(74,222,128,0.55); }" +
        ".wg-plot-tile.status-wilted { background:#57483c; border-color:#a8a29e; }" +
        ".wg-plot-svg { width:100%; height:100%; display:flex; align-items:center; justify-content:center; pointer-events:none; }" +
        ".wg-plot-svg svg { max-width:92%; max-height:94%; }" +
        ".wg-plot-badge { position:absolute; top:-7px; right:-4px; z-index:10; font-size:9px; font-weight:900; padding:1px 5px; border-radius:999px; background:#0f172a; color:#fef08a; border:1px solid #facc15; white-space:nowrap; pointer-events:none; }" +
        ".wg-plot-badge.is-ready { background:#16a34a; color:#ffffff; border-color:#bbf7d0; }" +
        ".wg-plot-badge.is-wilted { background:#dc2626; color:#ffffff; border-color:#fecaca; }" +

        /* AVATAR, JOYSTICK, & DRAWER SUB-WORLD */
        ".sw-avatar { position:absolute; transform:translate(-50%, -82%); z-index:35; pointer-events:none; display:flex; flex-direction:column; align-items:center; will-change:left, top; }" +
        ".sw-avatar-name { background:rgba(15,23,42,0.82); color:#fef08a; border:1px solid #facc15; padding:1px 7px; border-radius:999px; font-size:9.5px; font-weight:800; margin-bottom:-4px; white-space:nowrap; }" +
        ".sw-avatar-flip { transition:transform 0.1s; }" +
        ".sw-avatar-flip.facing-left { transform:scaleX(-1); }" +
        ".sw-avatar.is-walking .sw-avatar-flip { animation:swWalkBob 0.32s infinite alternate ease-in-out; }" +
        "@keyframes swWalkBob { from { transform:translateY(0); } to { transform:translateY(-3px); } }" +
        ".sw-avatar.is-walking .sw-avatar-flip.facing-left { animation:swWalkBobLeft 0.32s infinite alternate ease-in-out; }" +
        "@keyframes swWalkBobLeft { from { transform:scaleX(-1) translateY(0); } to { transform:scaleX(-1) translateY(-3px); } }" +
        ".sw-click-rip { position:absolute; width:26px; height:26px; border-radius:50%; border:3px solid #fef08a; transform:translate(-50%,-50%); pointer-events:none; z-index:20; animation:swRipAnim 0.55s ease-out forwards; }" +
        "@keyframes swRipAnim { 0% { opacity:1; transform:translate(-50%,-50%) scale(0.4); } 100% { opacity:0; transform:translate(-50%,-50%) scale(1.6); } }" +
        ".sw-joy-zone { position:absolute; left:14px; bottom:14px; width:96px; height:96px; z-index:48; display:flex; align-items:center; justify-content:center; touch-action:none; }" +
        ".sw-joy-base { position:relative; width:82px; height:82px; border-radius:50%; background:rgba(15,23,42,0.34); border:2.5px solid rgba(254,240,138,0.75); box-shadow:0 4px 12px rgba(0,0,0,0.28); }" +
        ".sw-joy-knob { position:absolute; left:50%; top:50%; width:36px; height:36px; border-radius:50%; transform:translate(-50%,-50%); background:radial-gradient(circle at 35% 30%, #fef08a, #d97706); border:2.5px solid #ffffff; box-shadow:0 3px 8px rgba(0,0,0,0.35); pointer-events:none; }" +
        ".sw-detail-drawer { position:absolute; top:10px; right:10px; width:256px; max-width:calc(100% - 20px); max-height:calc(100% - 20px); overflow-y:auto; z-index:55; display:none; flex-direction:column; filter:drop-shadow(0 12px 24px rgba(0,0,0,0.32)); }" +
        ".sw-detail-drawer.is-open { display:flex; }" +
        ".sw-detail-close { position:absolute; top:6px; right:6px; z-index:60; width:26px; height:26px; border-radius:50%; border:2px solid #ffffff; background:#dc2626; color:#ffffff; font-size:12px; font-weight:900; cursor:pointer; display:flex; align-items:center; justify-content:center; }" +
        ".sw-hint-pill { position:absolute; bottom:10px; left:50%; transform:translateX(-50%); z-index:40; background:rgba(15,23,42,0.8); color:#fef9c3; border:1.5px solid rgba(250,204,21,0.7); border-radius:999px; padding:4px 14px; font-size:11px; font-weight:700; white-space:nowrap; max-width:58%; overflow:hidden; text-overflow:ellipsis; pointer-events:none; }" +

        /* STYLING MODAL MY CASTLE (BIO-CLASH) */
        ".castle-modal-box { width:980px; max-width:96vw; height:88dvh; max-height:88dvh; display:flex; flex-direction:column; border-radius:16px; overflow:hidden; border:3px solid #4c1d95; background:#f8fafc; }" +
        ".castle-hud { background:linear-gradient(135deg,#1e1b4b,#581c87,#7c2d12); color:#ffffff; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; border-bottom:3px solid #f59e0b; }" +
        ".castle-hud-tabs { display:flex; gap:6px; flex-wrap:wrap; align-items:center; }" +
        ".castle-tab-btn { border:1.5px solid rgba(254,240,138,0.45); background:rgba(15,23,42,0.45); color:#fef9c3; padding:6px 12px; border-radius:10px; font-family:'Poppins',sans-serif; font-size:12px; font-weight:800; cursor:pointer; transition:0.15s; }" +
        ".castle-tab-btn.active { background:linear-gradient(180deg,#fde047,#f59e0b); color:#451a03; border-color:#ffffff; }" +
        ".castle-body { flex:1; overflow-y:auto; padding:12px; background:linear-gradient(180deg,#f1f5f9,#e2e8f0); display:flex; flex-direction:column; gap:10px; }" +
        ".castle-split { display:grid; grid-template-columns:1.55fr 1fr; gap:12px; align-items:start; }" +
        ".castle-grid-board { display:grid; grid-template-columns:repeat(7, minmax(0, 1fr)); gap:5px; padding:10px; border-radius:14px; border:3px solid #4d7c0f; background:radial-gradient(circle,#86efac,#4d7c0f); box-shadow:inset 0 0 24px rgba(20,83,45,0.28); }" +
        ".castle-cell { aspect-ratio:1/1; border-radius:9px; border:1.5px dashed rgba(255,255,255,0.38); background:rgba(255,255,255,0.12); display:flex; flex-direction:column; align-items:center; justify-content:center; cursor:pointer; position:relative; padding:2px; transition:0.12s; }" +
        ".castle-cell:hover { background:rgba(254,240,138,0.28); border-color:#fef08a; }" +
        ".castle-cell.has-bldg { border-style:solid; border-color:rgba(15,23,42,0.35); background:rgba(255,255,255,0.85); box-shadow:0 3px 8px rgba(0,0,0,0.18); }" +
        ".castle-cell.is-sel { border:2.5px solid #0284c7 !important; box-shadow:0 0 0 3px rgba(56,189,248,0.5); transform:scale(1.03); z-index:4; }" +
        ".castle-cell-lv { position:absolute; top:2px; right:3px; background:#0f172a; color:#fde047; font-size:8.5px; font-weight:900; padding:0 4px; border-radius:6px; }" +
        ".castle-cell-lbl { font-size:8.5px; font-weight:800; color:#1e293b; text-align:center; line-height:1.1; max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }" +
        ".castle-card { background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:11px; display:flex; flex-direction:column; gap:8px; box-shadow:0 3px 10px rgba(15,23,42,0.06); }" +
        ".castle-army-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(195px, 1fr)); gap:10px; }" +
        ".castle-unit-card { background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px; display:flex; flex-direction:column; align-items:center; gap:4px; text-align:center; }" +
        ".castle-unit-card.is-locked { opacity:0.62; background:#f8fafc; }" +
        ".castle-battle-wrap { display:flex; flex-direction:column; gap:8px; align-items:center; }" +
        ".castle-battle-canvas { width:100%; max-width:680px; aspect-ratio:640/380; border-radius:12px; border:3px solid #451a03; background:#4d7c0f; cursor:crosshair; touch-action:none; box-shadow:0 8px 20px rgba(0,0,0,0.28); }" +
        ".castle-deploy-bar { display:flex; gap:6px; flex-wrap:wrap; justify-content:center; width:100%; max-width:680px; background:#1e293b; padding:8px; border-radius:12px; border:2px solid #f59e0b; }" +
        ".castle-dep-btn { display:flex; flex-direction:column; align-items:center; gap:2px; min-width:74px; padding:5px 8px; border-radius:9px; border:2px solid #475569; background:#0f172a; color:#f8fafc; font-family:'Poppins',sans-serif; font-size:10px; font-weight:800; cursor:pointer; }" +
        ".castle-dep-btn.active { border-color:#fde047; background:#312e81; box-shadow:0 0 10px rgba(253,224,71,0.45); }" +
        ".castle-dep-btn:disabled { opacity:0.35; cursor:not-allowed; }" +

        "@media (max-width: 760px) {" +
            ".sw-stage { min-height:280px; }" +
            ".sw-joy-zone { width:78px; height:78px; left:8px; bottom:8px; }" +
            ".sw-joy-base { width:68px; height:68px; }" +
            ".sw-joy-knob { width:30px; height:30px; }" +
            ".sw-detail-drawer { width:232px; }" +
            ".sw-hint-pill { display:none; }" +
            ".castle-split { grid-template-columns:1fr; }" +
        "}";
    document.head.appendChild(st);
})();

// --- B. UPGRADE MAKSIMAL STAMINA MENJADI 200 (MY WORLD + ARCADE + CASTLE) ---
(function aktifkanStaminaMax200V14() {
    let origV12Data = window.pastikanDataV9Expansion;
    window.pastikanDataV9Expansion = function(uName) {
        let keyU = uName || sessionStorage.getItem("username");
        let rawLb = (typeof window.pastikanStrukturDualXPDanPet === "function") ? window.pastikanStrukturDualXPDanPet(keyU) : null;
        let savedStam = (rawLb && rawLb.myWorldData && typeof rawLb.myWorldData.stamina === "number") ? rawLb.myWorldData.stamina : null;
        let savedAt = (rawLb && rawLb.myWorldData && typeof rawLb.myWorldData.lastStaminaAt === "number") ? rawLb.myWorldData.lastStaminaAt : null;
        if (rawLb && rawLb.myWorldData) {
            rawLb.myWorldData.lastStaminaAt = Date.now();
        }

        let lb = (typeof origV12Data === "function") ? origV12Data(keyU) : rawLb;
        if (!lb || !lb.myWorldData) return lb;
        let wd = lb.myWorldData;
        let maxSt = window.MY_WORLD_MAX_STAMINA || 200;

        if (!wd._staminaCap200Init) {
            wd._staminaCap200Init = true;
            if (savedStam === null || savedStam >= 95) wd.stamina = maxSt;
            else wd.stamina = Math.min(maxSt, savedStam + 100);
            wd.lastStaminaAt = Date.now();
        } else {
            let cur = (savedStam !== null) ? savedStam : maxSt;
            let lastAt = (savedAt !== null) ? savedAt : Date.now();
            let regen = Math.floor((Date.now() - lastAt) / 18000);
            if (regen > 0) {
                wd.stamina = Math.min(maxSt, cur + regen);
                wd.lastStaminaAt = Date.now();
            } else {
                wd.stamina = Math.min(maxSt, cur);
                wd.lastStaminaAt = lastAt;
            }
        }

        if (typeof window.pastikanStrukturCastleData === "function") {
            window.pastikanStrukturCastleData(wd);
        }
        return lb;
    };

    window.pakaiStaminaWorld = function(cost, namaAksi) {
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        if (!lb) return true;
        let wd = lb.myWorldData;
        let maxSt = window.MY_WORLD_MAX_STAMINA || 200;
        if (wd.stamina < cost) {
            window.mainkanSuaraWorld("error");
            window.tampilkanCustomDialog(
                "confirm",
                "⚡ Stamina tidak cukup untuk " + (namaAksi || "aktivitas ini") + " (Butuh " + cost + " ⚡, Sisa " + Math.round(wd.stamina) + "/" + maxSt + " ⚡).\n\nBuka Panel Energi & Bekal Makanan untuk memulihkan stamina?",
                null,
                function(yes) {
                    if (yes) window.bukaOverlayStaminaBMI();
                    else window.pulihkanGerakSetelahOverlayWorld();
                }
            );
            return false;
        }
        wd.stamina = Math.max(0, wd.stamina - cost);
        wd.lastStaminaAt = Date.now();
        window.simpanDataWorldKeServer(lb);
        window.perbaruiBarStaminaHUD();
        return true;
    };

    window.perbaruiBarStaminaHUD = function() {
        let el = document.getElementById("myworld-stamina-bar");
        if (!el) return;
        if (window.modeKunjunganWorld) { el.style.display = "none"; return; }
        el.style.display = "flex";
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        let maxSt = window.MY_WORLD_MAX_STAMINA || 200;
        let stVal = lb ? Math.round(lb.myWorldData.stamina) : maxSt;
        let pct = Math.max(0, Math.min(100, Math.round((stVal / maxSt) * 100)));
        let col = pct <= 20 ? "#ef4444" : (pct <= 50 ? "#f59e0b" : "#22c55e");
        el.innerHTML =
            '<div class="ow-st-top"><span>⚡ Stamina &amp; BMI/TDEE</span><b>' + stVal + '/' + maxSt + '</b></div>' +
            '<div class="ow-st-track"><div class="ow-st-fill" style="width:' + pct + '%; background:' + col + ';"></div></div>';
    };

    window.makanBekalStaminaWorld = function(recipeId) {
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        if (!lb) return;
        let wd = lb.myWorldData;
        let maxSt = window.MY_WORLD_MAX_STAMINA || 200;
        let qty = Number((wd.staminaFoods || {})[recipeId]) || 0;
        if (qty <= 0) return;
        let cal = window.MY_KITCHEN_CALORIES[recipeId] || { kcal: 350, stamina: 40 };

        wd.staminaFoods[recipeId] = qty - 1;
        if (wd.staminaFoods[recipeId] <= 0) delete wd.staminaFoods[recipeId];
        wd.stamina = Math.min(maxSt, (Number(wd.stamina) || 0) + cal.stamina);
        wd.lastStaminaAt = Date.now();

        window.simpanDataWorldKeServer(lb);
        window.mainkanSuaraWorld("eat");
        window.perbaruiBarStaminaHUD();
        window.renderOverlayStaminaBMI();
        window.tampilkanToastEnvMyWorld("⚡ Mengonsumsi " + cal.kcal + " kkal! Stamina pulih +" + cal.stamina + " ⚡ (Maks. " + maxSt + " ⚡).");
    };

    let origRenderStamV10 = window.renderOverlayStaminaBMI;
    window.renderOverlayStaminaBMI = function() {
        origRenderStamV10();
        let ov = document.getElementById("myworld-stamina-overlay");
        let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
        if (!ov || !lb) return;
        let maxSt = window.MY_WORLD_MAX_STAMINA || 200;
        let curSt = Math.round(lb.myWorldData.stamina);
        let pct = Math.max(0, Math.min(100, Math.round((curSt / maxSt) * 100)));
        let topB = ov.querySelector(".garden-prog-top b");
        let fillEl = ov.querySelector(".garden-prog-fill");
        if (topB) topB.textContent = curSt + " / " + maxSt + " ⚡";
        if (fillEl) fillEl.style.width = pct + "%";
    };

    // Sinkronkan juga tampilan 200/200 di HUD My Arcade
    if (typeof window.perbaruiSaldoHUDArcade === "function") {
        let origHudArc = window.perbaruiSaldoHUDArcade;
        window.perbaruiSaldoHUDArcade = function() {
            origHudArc.apply(this, arguments);
            let elS = document.getElementById("myarcade-hud-stamina");
            if (elS) {
                let lbW = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
                let maxSt = window.MY_WORLD_MAX_STAMINA || 200;
                let stVal = (lbW && lbW.myWorldData && typeof lbW.myWorldData.stamina === "number") ? Math.round(lbW.myWorldData.stamina) : maxSt;
                elS.innerText = stVal + "/" + maxSt;
            }
        };
    }
})();

// --- C. HELPER BANGUNAN FISIK KIOS TOKO (FARM & GARDEN) ---
window.bangunSVGKiosTokoFarm = function() {
    return '<svg viewBox="0 0 150 116" width="136" height="104">' +
        '<ellipse cx="75" cy="106" rx="66" ry="10" fill="rgba(25,55,15,0.25)"/>' +
        '<rect x="18" y="42" width="114" height="60" rx="6" fill="#fef3c7" stroke="#78350f" stroke-width="4"/>' +
        '<rect x="28" y="54" width="94" height="28" rx="4" fill="#7c2d12" stroke="#451a03" stroke-width="2.5"/>' +
        '<circle cx="48" cy="70" r="9" fill="#facc15"/><circle cx="75" cy="68" r="9" fill="#4ade80"/><circle cx="102" cy="70" r="8" fill="#fb7185"/>' +
        '<rect x="22" y="79" width="106" height="10" rx="3" fill="#d97706" stroke="#78350f" stroke-width="2.5"/>' +
        '<path d="M8,46 L22,14 L128,14 L142,46 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M30,46 L38,14 L58,14 L54,46 Z" fill="#fef3c7"/><path d="M92,46 L96,14 L116,14 L120,46 Z" fill="#fef3c7"/>' +
        '<rect x="52" y="102" width="46" height="9" rx="4" fill="#f59e0b" stroke="#78350f" stroke-width="2"/>' +
    '</svg>';
};

window.bangunSVGKiosTokoGarden = function() {
    return '<svg viewBox="0 0 140 118" width="122" height="102">' +
        '<ellipse cx="70" cy="108" rx="60" ry="10" fill="rgba(25,55,15,0.25)"/>' +
        '<rect x="18" y="42" width="104" height="62" rx="6" fill="#ecfccb" stroke="#365314" stroke-width="4"/>' +
        '<rect x="28" y="54" width="84" height="28" rx="4" fill="#78350f" stroke="#451a03" stroke-width="2.5"/>' +
        '<circle cx="46" cy="70" r="7" fill="#22c55e"/><circle cx="70" cy="68" r="8" fill="#f43f5e"/><circle cx="94" cy="70" r="7" fill="#38bdf8"/>' +
        '<rect x="22" y="79" width="96" height="10" rx="3" fill="#b45309" stroke="#78350f" stroke-width="2.5"/>' +
        '<path d="M8,46 L22,14 L118,14 L132,46 Z" fill="#16a34a" stroke="#14532d" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M28,46 L36,14 L54,14 L50,46 Z" fill="#ffffff"/><path d="M86,46 L90,14 L108,14 L112,46 Z" fill="#ffffff"/>' +
        '<rect x="46" y="103" width="48" height="9" rx="4" fill="#22c55e" stroke="#14532d" stroke-width="2"/>' +
    '</svg>';
};

// --- D. ENGINE GERAK SUB-WORLD (KECEPATAN DIPERLAMBAT + PORTAL KELUAR BULAT) ---
window.ambilNamaDanOutfitAvatarSubWorld = function() {
    let uName = sessionStorage.getItem("username") || "Siswa";
    let lb = (typeof window.pastikanDataV9Expansion === "function")
        ? window.pastikanDataV9Expansion(uName)
        : (typeof window.pastikanStrukturDualXPDanPet === "function" ? window.pastikanStrukturDualXPDanPet(uName) : null);
    let nama = (lb && (lb.namaPanggilan || lb.namaLengkap))
        ? String(lb.namaPanggilan || lb.namaLengkap).split(" ")[0]
        : uName;
    let outfit = (lb && lb.myWorldData && lb.myWorldData.avatarOutfit) ? lb.myWorldData.avatarOutfit : null;
    return { nama: nama, outfit: outfit };
};

window.ambilObstaclesSubWorld = function(mode) {
    if (mode === "farm") {
        let isVisit = Boolean(window.modeKunjunganFarm);
        let obs = [
            { x1: 4.2,  x2: 43.8, y1: 10.5, y2: 46.8 },
            { x1: 54.2, x2: 95.8, y1: 10.5, y2: 46.8 },
            { x1: 54.2, x2: 95.8, y1: 56.2, y2: 92.5 }
        ];
        if (!isVisit) obs.push({ x1: 4.2, x2: 24.5, y1: 56.5, y2: 79.0 });
        return obs;
    }
    let isVisitG = Boolean(window.modeKunjunganGarden);
    let obsG = [
        { x1: 8.8, x2: 75.2, y1: 11.8, y2: 26.8 },
        { x1: 8.8, x2: 75.2, y1: 33.3, y2: 48.3 },
        { x1: 8.8, x2: 75.2, y1: 54.8, y2: 69.8 },
        { x1: 8.8, x2: 75.2, y1: 76.3, y2: 91.3 }
    ];
    if (!isVisitG) obsG.push({ x1: 80.2, x2: 96.8, y1: 12.0, y2: 35.5 });
    return obsG;
};

window.apakahTabrakSubWorld = function(mode, x, y) {
    let obs = window.ambilObstaclesSubWorld(mode);
    for (let i = 0; i < obs.length; i++) {
        let o = obs[i];
        if (x > o.x1 && x < o.x2 && y > o.y1 && y < o.y2) return true;
    }
    return false;
};

window.gerakkanAvatarSubWorld = function(mode, dx, dy) {
    let st = window._subWorldState[mode];
    if (!st) return 0;
    let ox = st.x, oy = st.y;
    let nx = Math.max(3.0, Math.min(97.0, ox + dx));
    if (!window.apakahTabrakSubWorld(mode, nx, oy)) st.x = nx;
    let ny = Math.max(7.5, Math.min(95.5, oy + dy));
    if (!window.apakahTabrakSubWorld(mode, st.x, ny)) st.y = ny;
    return Math.hypot(st.x - ox, st.y - oy);
};

window.renderPosisiAvatarSubWorld = function(mode, isWalking) {
    let st = window._subWorldState[mode];
    let av = document.getElementById("sw-avatar-" + mode);
    let fl = document.getElementById("sw-avatar-flip-" + mode);
    if (av && st) {
        av.style.left = st.x.toFixed(2) + "%";
        av.style.top = st.y.toFixed(2) + "%";
        av.classList.toggle("is-walking", Boolean(isWalking));
    }
    if (fl && st) fl.classList.toggle("facing-left", !st.facingRight);
};

window.apakahOverlayAktifSubWorld = function() {
    let ids = ["myfarm-quiz-overlay", "mygarden-quiz-overlay", "modal-visit-quiz-20", "modal-custom-dialog"];
    return ids.some(function(id) {
        let el = document.getElementById(id);
        return Boolean(el && el.style.display && el.style.display !== "none");
    });
};

window.modeSubWorldAktifSekarang = function() {
    if (window.isMyFarmModalOpen && window.activeFarmView === "kandang") return "farm";
    if (window.isMyGardenModalOpen && window.activeGardenView === "kebun") return "garden";
    return "";
};

window.hentikanLoopSubWorld = function() {
    if (window._subWorldRafId) {
        cancelAnimationFrame(window._subWorldRafId);
        window._subWorldRafId = null;
    }
    window._subWorldJoy.active = false;
    window._subWorldJoy.vx = 0;
    window._subWorldJoy.vy = 0;
    ["farm", "garden"].forEach(function(m) {
        let st = window._subWorldState[m];
        if (st) { st.keys = { up: false, down: false, left: false, right: false }; st.targetX = null; st.targetY = null; st.pendingFn = null; }
    });
};

window.mulaiLoopSubWorld = function() {
    if (window._subWorldRafId) cancelAnimationFrame(window._subWorldRafId);
    window._subWorldLastMs = performance.now();
    let stuckSec = 0;
    let lastX = -999, lastY = -999, lastFacing = null, wasMoving = false, lastMode = "";

    function tick(nowMs) {
        let mode = window.modeSubWorldAktifSekarang();
        if (!mode) { window._subWorldRafId = null; return; }

        let dt = Math.min(0.05, Math.max(0.004, (nowMs - window._subWorldLastMs) / 1000));
        window._subWorldLastMs = nowMs;
        let st = window._subWorldState[mode];

        if (window.apakahOverlayAktifSubWorld()) {
            st.keys = { up: false, down: false, left: false, right: false };
            st.targetX = null; st.targetY = null; st.pendingFn = null;
            window._subWorldJoy.vx = 0; window._subWorldJoy.vy = 0;
            if (wasMoving) {
                wasMoving = false;
                window.renderPosisiAvatarSubWorld(mode, false);
            }
            window._subWorldRafId = requestAnimationFrame(tick);
            return;
        }

        // Kecepatan jalan halus & santai
        let speedX = 11.2;
        let speedY = 14.5;
        let vx = (window._subWorldJoy.mode === mode) ? (window._subWorldJoy.vx || 0) : 0;
        let vy = (window._subWorldJoy.mode === mode) ? (window._subWorldJoy.vy || 0) : 0;
        if (st.keys.left) vx -= 1;
        if (st.keys.right) vx += 1;
        if (st.keys.up) vy -= 1;
        if (st.keys.down) vy += 1;

        let moving = false;
        if (Math.abs(vx) > 0.01 || Math.abs(vy) > 0.01) {
            stuckSec = 0;
            st.targetX = null; st.targetY = null; st.pendingFn = null;
            let mag = Math.hypot(vx, vy);
            let sc = mag > 1 ? (1 / mag) : 1;
            let moved = window.gerakkanAvatarSubWorld(mode, vx * sc * speedX * dt, vy * sc * speedY * dt);
            if (Math.abs(vx) > 0.05) st.facingRight = vx > 0;
            moving = moved > 0.015;
        } else if (st.targetX !== null && st.targetY !== null) {
            let dx = st.targetX - st.x;
            let dy = st.targetY - st.y;
            let dist = Math.hypot(dx, dy);
            let step = 12.2 * dt;

            if (dist <= step + 0.7) {
                window.gerakkanAvatarSubWorld(mode, dx, dy);
                st.targetX = null; st.targetY = null; stuckSec = 0;
                if (typeof st.pendingFn === "function") {
                    let fn = st.pendingFn;
                    st.pendingFn = null;
                    fn();
                }
            } else {
                let moved = window.gerakkanAvatarSubWorld(mode, (dx / dist) * step, (dy / dist) * step);
                if (Math.abs(dx) > 0.35) st.facingRight = dx > 0;
                if (moved < 0.02) {
                    stuckSec += dt;
                    if (stuckSec > 0.25) {
                        st.targetX = null; st.targetY = null; stuckSec = 0;
                        if (typeof st.pendingFn === "function") {
                            let fn = st.pendingFn;
                            st.pendingFn = null;
                            fn();
                        }
                    }
                } else {
                    stuckSec = 0;
                    moving = true;
                }
            }
        }

        if (mode !== lastMode || Math.abs(st.x - lastX) > 0.005 || Math.abs(st.y - lastY) > 0.005 || moving !== wasMoving || st.facingRight !== lastFacing) {
            lastMode = mode;
            lastX = st.x;
            lastY = st.y;
            lastFacing = st.facingRight;
            wasMoving = moving;
            window.renderPosisiAvatarSubWorld(mode, moving);
        }

        // Deteksi otomatis menginjak Lingkaran Portal Keluar ke My World
        if (moving && Date.now() >= (st.exitReadyAt || 0)) {
            let ex = mode === "farm" ? 49.0 : 88.0;
            let ey = mode === "farm" ? 87.5 : 83.0;
            if (Math.hypot(st.x - ex, st.y - ey) < 4.5) {
                st.x = mode === "farm" ? 49.0 : 78.5;
                st.y = 51.5;
                if (mode === "farm") window.tutupModalMyFarm();
                else window.tutupModalMyGarden();
                return;
            }
        }

        window._subWorldRafId = requestAnimationFrame(tick);
    }

    window._subWorldRafId = requestAnimationFrame(tick);
};

window.ikatAnalogSubWorld = function(mode) {
    let joyEl = document.getElementById("sw-joy-" + mode);
    let knob = document.getElementById("sw-joy-knob-" + mode);
    if (!joyEl || !knob || joyEl.getAttribute("data-bound") === "1") return;
    joyEl.setAttribute("data-bound", "1");
    let base = joyEl.querySelector(".sw-joy-base");

    function update(cx, cy) {
        let rect = base.getBoundingClientRect();
        let rawDx = cx - (rect.left + rect.width / 2);
        let rawDy = cy - (rect.top + rect.height / 2);
        let isRot = document.body.classList.contains("world-force-rotated");
        let lx = isRot ? rawDy : rawDx;
        let ly = isRot ? -rawDx : rawDy;
        let maxR = window._subWorldJoy.maxR;
        let d = Math.hypot(lx, ly);
        if (d > maxR) { lx = (lx / d) * maxR; ly = (ly / d) * maxR; }
        knob.style.transform = "translate(calc(-50% + " + lx.toFixed(1) + "px), calc(-50% + " + ly.toFixed(1) + "px))";
        let nx = lx / maxR, ny = ly / maxR;
        window._subWorldJoy.vx = Math.abs(nx) < 0.12 ? 0 : nx;
        window._subWorldJoy.vy = Math.abs(ny) < 0.12 ? 0 : ny;
    }

    function reset() {
        window._subWorldJoy.active = false;
        window._subWorldJoy.pointerId = null;
        window._subWorldJoy.vx = 0;
        window._subWorldJoy.vy = 0;
        knob.style.transform = "translate(-50%,-50%)";
    }

    joyEl.addEventListener("pointerdown", function(e) {
        e.preventDefault(); e.stopPropagation();
        window._subWorldJoy.active = true;
        window._subWorldJoy.mode = mode;
        window._subWorldJoy.pointerId = e.pointerId;
        try { joyEl.setPointerCapture(e.pointerId); } catch (err) {}
        update(e.clientX, e.clientY);
    });
    joyEl.addEventListener("pointermove", function(e) {
        if (!window._subWorldJoy.active || e.pointerId !== window._subWorldJoy.pointerId) return;
        e.preventDefault(); e.stopPropagation();
        update(e.clientX, e.clientY);
    });
    joyEl.addEventListener("pointerup", function(e) { if (e.pointerId === window._subWorldJoy.pointerId) reset(); });
    joyEl.addEventListener("pointercancel", reset);
    joyEl.addEventListener("lostpointercapture", reset);
};

window.klikPetaSubWorld = function(mode, e) {
    if (!e || !e.target) return;
    if (e.target.closest(".sw-joy-zone, .sw-detail-drawer, .sw-shop-building, .sw-exit-portal, .paddock-animal-actor, .wg-plot-tile, .wf-pen-sign, button")) return;

    let stage = document.getElementById("sw-stage-" + mode);
    if (!stage) return;
    let rect = stage.getBoundingClientRect();
    let isRot = document.body.classList.contains("world-force-rotated");
    let px = isRot ? ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100 : ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    let py = isRot ? ((rect.right - e.clientX) / Math.max(1, rect.width)) * 100 : ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;

    let st = window._subWorldState[mode];
    st.targetX = Math.max(3, Math.min(97, px));
    st.targetY = Math.max(8, Math.min(95, py));
    st.pendingFn = null;
    window.tutupDetailDrawerSubWorld(mode);

    let rip = document.createElement("div");
    rip.className = "sw-click-rip";
    rip.style.left = st.targetX.toFixed(1) + "%";
    rip.style.top = st.targetY.toFixed(1) + "%";
    stage.appendChild(rip);
    setTimeout(function() { if (rip.parentNode) rip.remove(); }, 580);
};

window.tutupDetailDrawerSubWorld = function(mode) {
    let st = window._subWorldState[mode];
    if (st) st.detailOpen = false;
    let dr = document.getElementById("sw-detail-" + mode);
    if (dr) dr.classList.remove("is-open");
};

if (!window._subWorldKeyBound) {
    window._subWorldKeyBound = true;
    document.addEventListener("keydown", function(e) {
        let mode = window.modeSubWorldAktifSekarang();
        if (!mode || window.apakahOverlayAktifSubWorld()) return;
        let tag = (document.activeElement && document.activeElement.tagName) ? document.activeElement.tagName.toUpperCase() : "";
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        let k = (e.key || "").toLowerCase();
        let st = window._subWorldState[mode];
        if (k === "w" || k === "arrowup") { e.preventDefault(); st.keys.up = true; st.targetX = null; st.pendingFn = null; }
        else if (k === "s" || k === "arrowdown") { e.preventDefault(); st.keys.down = true; st.targetX = null; st.pendingFn = null; }
        else if (k === "a" || k === "arrowleft") { e.preventDefault(); st.keys.left = true; st.targetX = null; st.pendingFn = null; }
        else if (k === "d" || k === "arrowright") { e.preventDefault(); st.keys.right = true; st.targetX = null; st.pendingFn = null; }
    });
    document.addEventListener("keyup", function(e) {
        let k = (e.key || "").toLowerCase();
        ["farm", "garden"].forEach(function(m) {
            let st = window._subWorldState[m];
            if (!st) return;
            if (k === "w" || k === "arrowup") st.keys.up = false;
            else if (k === "s" || k === "arrowdown") st.keys.down = false;
            else if (k === "a" || k === "arrowleft") st.keys.left = false;
            else if (k === "d" || k === "arrowright") st.keys.right = false;
        });
    });
}

// --- E. RENDER WALKABLE MY FARM & MY GARDEN (BERSIH, KIOS FISIK, PORTAL BULAT) ---
window.bangunAktorHewanDalamPen = function(daftarHewan, penKind, ctx) {
    let isVisit = Boolean(ctx && ctx.isVisit);
    if (daftarHewan.length === 0) {
        let emptyIco = penKind === "goats" ? "🐐 Kandang Kambing Kosong" : (penKind === "cows" ? "🐄 Padang Sapi Kosong" : "🐔🦆 Kandang Unggas Kosong");
        return '<div class="wf-empty-note">' + emptyIco + '</div>';
    }

    let html = "";
    daftarHewan.forEach(function(obj) {
        let info = window.hitungStatusHewanFarm(obj);
        if (!info) return;
        window._farmLastAnimalStates[obj.uid] = info.statusKey;

        let roam = window.ambilKoordinatRoamHewan(obj.uid);
        let isSelected = (window.selectedFarmAnimalUid === obj.uid);
        let sz = penKind === "poultry" ? 56 : 68;
        let svgAnimal = window.bangunSVGTernakFarm(obj.animalId, info.isSick, info.stageKey, sz);
        let safeUid = String(obj.uid).replace(/'/g, "\\'");

        let prodBubble = "";
        if (info.prodReady) {
            if (isVisit) {
                let ck = ctx.hostUser + "__farm__" + obj.uid;
                let sdh = typeof window.apakahItemSudahDiminta === "function" && window.apakahItemSudahDiminta(ck);
                prodBubble = sdh
                    ? '<span class="paddock-stage-pill growing">✓</span>'
                    : '<button type="button" class="paddock-prod-bubble" onclick="event.stopPropagation(); window.mintaHasilTernakTeman(\'' + safeUid + '\')">🎁' + info.cfg.prodIkon + '</button>';
            } else {
                prodBubble = '<button type="button" class="paddock-prod-bubble" onclick="event.stopPropagation(); window.jualHasilTernak(\'' + safeUid + '\')">' + info.cfg.prodIkon + '×' + info.cfg.prodQty + '</button>';
            }
        }

        let wasteBubble = (!isVisit && info.hasWaste)
            ? '<button type="button" class="paddock-waste-bubble" onclick="event.stopPropagation(); window.bersihkanSatuKandangFarm(\'' + safeUid + '\')">💩</button>'
            : "";

        let stageTag = !info.isAdult
            ? '<span class="paddock-stage-pill growing">' + (info.stageKey === "baby" ? "🐣" : "🌱") + ' ' + info.growPct + '%</span>'
            : (info.isSick ? '<span class="paddock-stage-pill sick">🤒</span>' : "");

        html +=
            '<div id="farm-actor-' + obj.uid + '" class="paddock-animal-actor' + (isSelected ? ' is-selected' : '') + (roam.isWalking ? ' is-walking' : '') + '" ' +
                'style="left:' + roam.x.toFixed(1) + '%; top:' + roam.y.toFixed(1) + '%; z-index:' + (10 + Math.round(roam.y)) + ';" ' +
                'onclick="event.stopPropagation(); window.dekatiDanPilihHewanFarm(\'' + safeUid + '\', \'' + penKind + '\')">' +
                '<div class="paddock-select-ring"></div>' +
                prodBubble + wasteBubble + stageTag +
                '<div class="farm-actor-flip' + (roam.facingRight ? ' facing-right' : '') + '">' + svgAnimal + '</div>' +
            '</div>';
    });
    return html;
};

window.dekatiDanPilihHewanFarm = function(uid, penKind) {
    let st = window._subWorldState.farm;
    let tx = 49, ty = 51.5;
    if (penKind === "goats")        { tx = 30; ty = 49.5; }
    else if (penKind === "poultry") { tx = 70; ty = 49.5; }
    else if (penKind === "cows")    { tx = 50.5; ty = 72; }

    let bukaKartu = function() {
        st.detailOpen = true;
        window.pilihHewanDiKandang(uid);
        let dr = document.getElementById("sw-detail-farm");
        if (dr) dr.classList.add("is-open");
    };

    if (Math.hypot(st.x - tx, st.y - ty) <= 13) bukaKartu();
    else { st.targetX = tx; st.targetY = ty; st.pendingFn = bukaKartu; }
};

window.arahkanAvatarKeTokoFarm = function() {
    let st = window._subWorldState.farm;
    st.targetX = 27.5; st.targetY = 69;
    st.pendingFn = function() { window.gantiViewMyFarm("shop"); };
};

window.arahkanAvatarKeluarFarm = function() {
    let st = window._subWorldState.farm;
    st.targetX = 49.0; st.targetY = 87.5;
    st.pendingFn = function() {
        st.x = 49.0; st.y = 51.5;
        window.tutupModalMyFarm();
    };
};

window.dekatiDanKlikPetakGarden = function(plotIdx) {
    let row = Math.floor(plotIdx / 5);
    let col = plotIdx % 5;
    let tx = 9.0 + (col + 0.5) * (66.0 / 5);
    let aisleYs = [9.2, 30.0, 51.5, 73.0];
    let ty = aisleYs[row] || 51.5;

    let st = window._subWorldState.garden;
    let jalankan = function() {
        window.selectedGardenPlotIdx = plotIdx;
        if (!window.modeKunjunganGarden && (window.activeGardenTool === "water" || window.activeGardenTool === "fertilize")) {
            let lb = window.pastikanStrukturMyGarden(sessionStorage.getItem("username"));
            let pObj = lb && lb.myGardenData && lb.myGardenData.plots[String(plotIdx)];
            let info = window.hitungStatusPetakKebun(pObj);
            if (info && (info.status === "sprout" || info.status === "growing")) {
                if (window.activeGardenTool === "water") window.siramPetakKebun(plotIdx);
                else window.beriPupukKePetak(plotIdx);
                return;
            }
        }
        st.detailOpen = true;
        let ctx = window.ambilDataKebunAktif();
        if (ctx && ctx.gData) {
            let isUn = window.apakahLahanTerbuka(ctx.gData, plotIdx);
            let pObj = isUn ? ((ctx.gData.plots || {})[String(plotIdx)] || null) : null;
            let info = isUn ? window.hitungStatusPetakKebun(pObj) : { status: "locked" };
            let host = document.getElementById("garden-detail-panel-host");
            if (host) host.innerHTML = window.bangunKartuDetailPetakGarden(plotIdx, pObj, info, ctx.gData, ctx);
            document.querySelectorAll(".wg-plot-tile.is-selected").forEach(function(el) { el.classList.remove("is-selected"); });
            let tileEl = document.getElementById("wg-plot-tile-" + plotIdx);
            if (tileEl) tileEl.classList.add("is-selected");
            let dr = document.getElementById("sw-detail-garden");
            if (dr) dr.classList.add("is-open");
        }
    };

    if (Math.hypot(st.x - tx, st.y - ty) <= 13) jalankan();
    else { st.targetX = tx; st.targetY = ty; st.pendingFn = jalankan; }
};

window.arahkanAvatarKeTokoGarden = function() {
    let st = window._subWorldState.garden;
    st.targetX = 78.5; st.targetY = 26;
    st.pendingFn = function() { window.gantiViewMyGarden("toko"); };
};

window.arahkanAvatarKeluarGarden = function() {
    let st = window._subWorldState.garden;
    st.targetX = 88.0; st.targetY = 83.0;
    st.pendingFn = function() {
        st.x = 78.5; st.y = 51.5;
        window.tutupModalMyGarden();
    };
};

window.pasangOverrideWalkableFarmGarden = function() {
    window.renderMyFarmUI = function() {
        let body = document.getElementById("myfarm-main-body");
        if (!body) return;
        let ctx = window.ambilDataFarmAktif();
        if (!ctx || !ctx.fData) return;
        let isVisit = ctx.isVisit;
        let fData = ctx.fData;

        window.perbaruiSaldoHUDFarm();
        let btnK = document.getElementById("btn-farm-kandang");
        let btnS = document.getElementById("btn-farm-shop");
        if (btnK) btnK.classList.toggle("active", isVisit || window.activeFarmView === "kandang");
        if (btnS) {
            btnS.style.display = isVisit ? "none" : "inline-flex";
            btnS.classList.toggle("active", !isVisit && window.activeFarmView === "shop");
        }

        if (!isVisit && window.activeFarmView === "shop") {
            let lb = window.pastikanStrukturMyFarm(sessionStorage.getItem("username"));
            if (lb) window.renderShopMyFarm(body, lb);
            return;
        }

        let sup = fData.supplies || {};
        let poultryList = window.ambilDaftarHewanPerKandang(fData, "poultry");
        let pastureAll = window.ambilDaftarHewanPerKandang(fData, "pasture");
        let goatList = pastureAll.filter(function(a) { return a.animalId === "kambing_etawa"; });
        let cowList = pastureAll.filter(function(a) { return a.animalId !== "kambing_etawa"; });
        let allList = poultryList.concat(pastureAll);

        if (allList.length > 0 && (!window.selectedFarmAnimalUid || !fData.animals[window.selectedFarmAnimalUid])) {
            window.selectedFarmAnimalUid = allList[0].uid;
        } else if (allList.length === 0) {
            window.selectedFarmAnimalUid = "";
        }

        let siapPanen = 0, sakitCount = 0, kotorCount = 0;
        window._farmLastAnimalStates = {};
        allList.forEach(function(obj) {
            let info = window.hitungStatusHewanFarm(obj);
            if (!info) return;
            if (info.prodReady) siapPanen++;
            if (info.isSick) sakitCount++;
            if (info.hasWaste) kotorCount++;
        });

        let pCap = fData.poultryCap || window.MY_FARM_CATALOG.defaultPoultryCap;
        let pasCap = fData.pastureCap || window.MY_FARM_CATALOG.defaultPastureCap;
        let upPoultryCost = window.hitungHargaUpgradeKandang(fData, "poultry");
        let upPastureCost = window.hitungHargaUpgradeKandang(fData, "pasture");
        let maxCap = window.MY_FARM_CATALOG.maxCapPerPen;

        let topBarHtml = isVisit
            ? '<div class="garden-tool-notice" style="background:#9a3412; border:2px solid #431407; margin:0;">' +
                  '<span>🎁 <b>Peternakan ' + ctx.hostNama + ':</b> Jalan keliling kandang &amp; ketuk 🎁 untuk meminta hasil!</span>' +
                  '<button type="button" onclick="window.tutupModalMyFarm()">🚪 Kembali</button>' +
              '</div>'
            : '<div class="farm-supply-strip" style="margin:0;">' +
                  '<div class="farm-supply-chips">' +
                      '<span class="farm-sup-pill">🌾 Dedak: <b>x' + (Number(sup.pakan_dedak) || 0) + '</b></span>' +
                      '<span class="farm-sup-pill">🌿 Rumput: <b>x' + (Number(sup.pakan_rumput) || 0) + '</b></span>' +
                      '<span class="farm-sup-pill">💊 Obat: <b>x' + (Number(sup.obat_ternak) || 0) + '</b></span>' +
                      '<span class="farm-sup-pill" style="background:#e0f2fe; border-color:#0284c7; color:#0c4a6e;">💧 Air: <b>' + ((typeof window.ambilStokAirFarmWorld === "function") ? window.ambilStokAirFarmWorld() : 5) + ' L</b></span>' +
                  '</div>' +
                  '<div class="farm-quick-btns">' +
                      (siapPanen > 0 ? '<button type="button" class="farm-mini-cta green" onclick="window.jualSemuaHasilTernak()">🥚🥛 Panen Semua (' + siapPanen + ')</button>' : '') +
                      (kotorCount > 0 ? '<button type="button" class="farm-mini-cta amber" onclick="window.bersihkanSemuaKandangFarm()">🧹 Bersihkan (' + kotorCount + ' ➔ +' + kotorCount + ' NPK)</button>' : '') +
                      (sakitCount > 0 ? '<span class="farm-sick-alert">🤒 ' + sakitCount + ' Sakit!</span>' : '') +
                  '</div>' +
              '</div>';

        let avInfo = window.ambilNamaDanOutfitAvatarSubWorld();
        let st = window._subWorldState.farm;
        st.exitReadyAt = Date.now() + 900;
        let avSvg = (typeof window.bangunSVGAvatarKustomWorld === "function")
            ? window.bangunSVGAvatarKustomWorld(avInfo.outfit, 42, false)
            : window.bangunSVGAvatarStardew();

        let btnUpPasture = (!isVisit && pasCap < maxCap) ? '<button type="button" onclick="event.stopPropagation(); window.upgradeKapasitasKandang(\'pasture\')">+1 (🪙' + upPastureCost + ')</button>' : '';
        let btnUpPoultry = (!isVisit && pCap < maxCap) ? '<button type="button" onclick="event.stopPropagation(); window.upgradeKapasitasKandang(\'poultry\')">+1 (🪙' + upPoultryCost + ')</button>' : '';

        let pathSvg =
            '<svg viewBox="0 0 1000 560" preserveAspectRatio="none" class="sw-bg-svg">' +
                '<path d="M0,288 L1000,288 M490,0 L490,560 M280,288 L280,410" stroke="#c89254" stroke-width="54" fill="none" stroke-linecap="round"/>' +
                '<path d="M0,288 L1000,288 M490,0 L490,560 M280,288 L280,410" stroke="#eac28a" stroke-width="40" fill="none" stroke-linecap="round"/>' +
                '<circle cx="490" cy="288" r="34" fill="#f3d6a7" stroke="#c89254" stroke-width="4"/>' +
            '</svg>';

        let detailCardInner = window.bangunKartuDetailHewanFarm(fData, ctx);

        body.innerHTML =
            '<div class="sw-shell">' +
                '<div id="myfarm-toast-box" class="mygarden-toast-box" style="display:none;"></div>' +
                topBarHtml +
                '<div id="sw-stage-farm" class="sw-stage" onclick="window.klikPetaSubWorld(\'farm\', event)">' +
                    pathSvg +

                    '<div class="wf-pen-box wf-pen-goats" style="left:5%; top:11%; width:38.5%; height:35.5%;">' +
                        '<div class="wf-pen-sign">🐐 Kandang Kambing (' + goatList.length + ' • Rumput ' + pastureAll.length + '/' + pasCap + ') ' + btnUpPasture + '</div>' +
                        '<div class="wf-pen-yard">' + window.bangunAktorHewanDalamPen(goatList, "goats", ctx) + '</div>' +
                    '</div>' +

                    '<div class="wf-pen-box wf-pen-poultry" style="left:54.5%; top:11%; width:40.5%; height:35.5%;">' +
                        '<div class="wf-pen-sign">🐔 Kandang Unggas (' + poultryList.length + '/' + pCap + ') ' + btnUpPoultry + '</div>' +
                        '<div class="wf-pen-yard">' + window.bangunAktorHewanDalamPen(poultryList, "poultry", ctx) + '</div>' +
                    '</div>' +

                    '<div class="wf-pen-box wf-pen-cows" style="left:54.5%; top:56.5%; width:40.5%; height:35.5%;">' +
                        '<div class="wf-pen-sign">🐄 Padang Sapi (' + cowList.length + ' • Rumput ' + pastureAll.length + '/' + pasCap + ') ' + btnUpPasture + '</div>' +
                        '<div class="wf-pen-yard">' + window.bangunAktorHewanDalamPen(cowList, "cows", ctx) + '</div>' +
                    '</div>' +

                    (!isVisit
                        ? '<button type="button" class="sw-shop-building" style="left:5%; top:55%; width:19%; height:25%;" onclick="event.stopPropagation(); window.arahkanAvatarKeTokoFarm()" title="Toko Ternak">' +
                              '<span class="sw-shop-tag">🏪 Toko Ternak</span>' +
                              window.bangunSVGKiosTokoFarm() +
                          '</button>'
                        : '') +

                    '<button type="button" class="sw-exit-portal" style="left:49%; top:87.5%;" onclick="event.stopPropagation(); window.arahkanAvatarKeluarFarm()" title="Masuk lingkaran untuk kembali ke My World">' +
                        '<span style="font-size:20px; z-index:2;">🏡</span>' +
                        '<span class="sw-exit-portal-lbl">Ke My World</span>' +
                    '</button>' +

                    '<div id="sw-avatar-farm" class="sw-avatar" style="left:' + st.x.toFixed(2) + '%; top:' + st.y.toFixed(2) + '%;">' +
                        '<div class="sw-avatar-name">' + avInfo.nama + '</div>' +
                        '<div id="sw-avatar-flip-farm" class="sw-avatar-flip' + (st.facingRight ? '' : ' facing-left') + '">' + avSvg + '</div>' +
                    '</div>' +

                    '<div id="sw-joy-farm" class="sw-joy-zone"><div class="sw-joy-base"><div id="sw-joy-knob-farm" class="sw-joy-knob"></div></div></div>' +

                    '<div id="sw-detail-farm" class="sw-detail-drawer' + (st.detailOpen ? ' is-open' : '') + '" onclick="event.stopPropagation();">' +
                        '<button type="button" class="sw-detail-close" onclick="window.tutupDetailDrawerSubWorld(\'farm\')" title="Tutup Panel">✕</button>' +
                        '<div id="farm-detail-panel-host">' + detailCardInner + '</div>' +
                    '</div>' +
                '</div>' +
            '</div>';

        window.ikatAnalogSubWorld("farm");
        window.mulaiLoopSubWorld();
    };

    window.renderMyGardenUI = function() {
        let body = document.getElementById("mygarden-main-body");
        if (!body) return;
        let ctx = window.ambilDataKebunAktif();
        if (!ctx || !ctx.gData) return;
        let isVisit = ctx.isVisit;
        let gData = ctx.gData;

        window.perbaruiSaldoHUDGarden();

        let btnToko = document.getElementById("btn-garden-toko");
        let btnWater = document.getElementById("btn-garden-water");
        let btnFert = document.getElementById("btn-garden-fert");
        if (btnToko) { btnToko.style.display = isVisit ? "none" : "inline-flex"; btnToko.classList.toggle("active", !isVisit && window.activeGardenView === "toko"); }
        if (btnWater) { btnWater.style.display = isVisit ? "none" : "inline-flex"; btnWater.classList.toggle("active", !isVisit && window.activeGardenView === "kebun" && window.activeGardenTool === "water"); }
        if (btnFert) { btnFert.style.display = isVisit ? "none" : "inline-flex"; btnFert.classList.toggle("active", !isVisit && window.activeGardenView === "kebun" && window.activeGardenTool === "fertilize"); }

        if (!isVisit && window.activeGardenView === "toko") {
            let lb = window.pastikanStrukturMyGarden(sessionStorage.getItem("username"));
            if (lb) window.renderTokoBibitGarden(body, lb);
            return;
        }

        let plots = gData.plots || {};
        let totalPlots = window.MY_GARDEN_CATALOG.totalPlots;
        let unlockedTotal = Array.isArray(gData.unlockedPlots) ? gData.unlockedPlots.length : 5;
        let nextUnlockCost = window.hitungHargaBukaLahanBerikutnya(gData);
        let npkStok = Number((gData.fertilizerInventory || {}).pupuk_npk) || 0;
        let airKebun = (typeof window.ambilStokAirKebunWorld === "function") ? window.ambilStokAirKebunWorld() : 5;

        let readyCount = 0, wiltedCount = 0, minRemainingMs = Infinity;
        window._gardenLastPlotStatuses = {};

        let bedTops = [12.0, 33.5, 55.0, 76.5];
        let bedsHtml = "";

        for (let row = 0; row < 4; row++) {
            let rowTilesHtml = "";
            for (let col = 0; col < 5; col++) {
                let i = row * 5 + col;
                let isUnlocked = window.apakahLahanTerbuka(gData, i);
                let isSel = (window.selectedGardenPlotIdx === i);

                if (!isUnlocked) {
                    window._gardenLastPlotStatuses[i] = "locked";
                    rowTilesHtml +=
                        '<button type="button" id="wg-plot-tile-' + i + '" class="wg-plot-tile status-locked' + (isSel ? ' is-selected' : '') + '" onclick="event.stopPropagation(); window.dekatiDanKlikPetakGarden(' + i + ')" title="Lahan #' + (i + 1) + ' Terkunci">' +
                            '<span style="font-size:15px;">🔒</span>' +
                            (!isVisit ? '<span style="font-size:8.5px; font-weight:900; color:#fde047;">🪙' + nextUnlockCost + '</span>' : '') +
                        '</button>';
                    continue;
                }

                let pObj = plots[String(i)] || null;
                let info = window.hitungStatusPetakKebun(pObj);
                window._gardenLastPlotStatuses[i] = info.status;

                if (info.status === "ready") readyCount++;
                if (info.status === "wilted") wiltedCount++;
                if ((info.status === "sprout" || info.status === "growing") && info.remainingMs < minRemainingMs) {
                    minRemainingMs = info.remainingMs;
                }

                let badgeHtml = "";
                if (info.status === "ready") {
                    let ck = ctx.hostUser + "__garden__" + i;
                    let sdh = isVisit && typeof window.apakahItemSudahDiminta === "function" && window.apakahItemSudahDiminta(ck);
                    badgeHtml = sdh ? '<span class="wg-plot-badge">✓</span>' : '<span class="wg-plot-badge is-ready">' + (isVisit ? '🎁' : '✨') + '</span>';
                } else if (info.status === "wilted") {
                    badgeHtml = '<span class="wg-plot-badge is-wilted">🥀</span>';
                } else if (info.status === "sprout" || info.status === "growing") {
                    badgeHtml = '<span class="wg-plot-badge" data-plot-timer="' + i + '">' + (pObj && pObj.watered ? '💧' : '') + window.formatDurasiRingkasKebun(info.remainingMs) + '</span>';
                }

                let pGene = pObj ? (pObj.geneCode || "") : "";
                let plantSvg = window.bangunSVGTanamanKebun(pObj ? pObj.plantId : "", info.status, 52, pGene);

                rowTilesHtml +=
                    '<button type="button" id="wg-plot-tile-' + i + '" class="wg-plot-tile status-' + info.status + (isSel ? ' is-selected' : '') + '" onclick="event.stopPropagation(); window.dekatiDanKlikPetakGarden(' + i + ')" title="Petak #' + (i + 1) + '">' +
                        badgeHtml +
                        '<div class="wg-plot-svg">' + plantSvg + '</div>' +
                    '</button>';
            }

            bedsHtml +=
                '<div class="wg-bed-row" style="left:9%; top:' + bedTops[row] + '%; width:66%; height:14.5%;">' +
                    '<span class="wg-bed-label">Bedengan ' + (row + 1) + ' (#' + (row * 5 + 1) + '–' + (row * 5 + 5) + ')</span>' +
                    rowTilesHtml +
                '</div>';
        }

        let nextPanenStr = readyCount > 0 ? "Sekarang!" : (minRemainingMs < Infinity ? window.formatDurasiRingkasKebun(minRemainingMs) : "Kosong");
        let totalClearCost = wiltedCount * window.MY_GARDEN_CATALOG.wiltClearCost;

        let topBarHtml = isVisit
            ? '<div class="garden-tool-notice" style="background:#0f766e; border:2px solid #134e4a; margin:0;">' +
                  '<span>🎁 <b>Kebun ' + ctx.hostNama + ':</b> Jalan menyusuri bedengan &amp; ketuk 🎁 untuk meminta panen!</span>' +
                  '<button type="button" onclick="window.tutupModalMyGarden()">🚪 Kembali</button>' +
              '</div>'
            : '<div class="farm-supply-strip" style="margin:0;">' +
                  '<div class="farm-supply-chips">' +
                      '<span class="farm-sup-pill">🔓 Lahan: <b>' + unlockedTotal + '/' + totalPlots + '</b></span>' +
                      '<span class="farm-sup-pill" style="background:#e0f2fe; border-color:#0284c7; color:#0c4a6e;">💧 Air: <b>' + airKebun + ' L</b></span>' +
                      '<span class="farm-sup-pill">🧪 NPK: <b>x' + npkStok + '</b></span>' +
                      '<span class="farm-sup-pill">⏱️ Panen: <b id="garden-next-panen-val">' + nextPanenStr + '</b></span>' +
                  '</div>' +
                  '<div class="farm-quick-btns">' +
                      (window.activeGardenTool === "water" ? '<button type="button" class="farm-mini-cta green" style="background:#0284c7;" onclick="window.toggleAlatKebun(\'select\')">🚿 Mode Siram (Selesai)</button>' : '') +
                      (window.activeGardenTool === "fertilize" ? '<button type="button" class="farm-mini-cta amber" onclick="window.toggleAlatKebun(\'select\')">🧪 Mode NPK (Selesai)</button>' : '') +
                      (readyCount > 0 ? '<button type="button" class="farm-mini-cta green" onclick="window.panenSemuaTanamanSiap()">🧺 Panen Semua (' + readyCount + ')</button>' : '') +
                      (wiltedCount > 0 ? '<button type="button" class="farm-mini-cta amber" onclick="window.buangSemuaTanamanLayu()">🗑️ Buang Layu (' + wiltedCount + ' • 🪙' + totalClearCost + ')</button>' : '') +
                  '</div>' +
              '</div>';

        let selIdx = Math.max(0, Math.min(totalPlots - 1, window.selectedGardenPlotIdx || 0));
        let selUn = window.apakahLahanTerbuka(gData, selIdx);
        let selPlot = selUn ? (plots[String(selIdx)] || null) : null;
        let selInfo = selUn ? window.hitungStatusPetakKebun(selPlot) : { status: "locked" };
        let detailHtml = window.bangunKartuDetailPetakGarden(selIdx, selPlot, selInfo, gData, ctx);

        let avInfo = window.ambilNamaDanOutfitAvatarSubWorld();
        let st = window._subWorldState.garden;
        st.exitReadyAt = Date.now() + 900;
        let avSvg = (typeof window.bangunSVGAvatarKustomWorld === "function")
            ? window.bangunSVGAvatarKustomWorld(avInfo.outfit, 42, false)
            : window.bangunSVGAvatarStardew();

        let pathSvg =
            '<svg viewBox="0 0 1000 560" preserveAspectRatio="none" class="sw-bg-svg">' +
                '<path d="M45,40 L45,525 M785,40 L785,525 M45,52 L785,52 M45,168 L785,168 M45,288 L785,288 M45,408 L785,408 M45,524 L785,524 M785,465 L880,465" stroke="#c89254" stroke-width="32" fill="none" stroke-linecap="round"/>' +
                '<path d="M45,40 L45,525 M785,40 L785,525 M45,52 L785,52 M45,168 L785,168 M45,288 L785,288 M45,408 L785,408 M45,524 L785,524 M785,465 L880,465" stroke="#eac28a" stroke-width="22" fill="none" stroke-linecap="round"/>' +
            '</svg>';

        body.innerHTML =
            '<div class="sw-shell">' +
                '<div id="mygarden-toast-box" class="mygarden-toast-box" style="display:none;"></div>' +
                topBarHtml +
                '<div id="sw-stage-garden" class="sw-stage" onclick="window.klikPetaSubWorld(\'garden\', event)">' +
                    pathSvg +
                    bedsHtml +

                    (!isVisit
                        ? '<button type="button" class="sw-shop-building" style="left:80.5%; top:11%; width:16%; height:25%;" onclick="event.stopPropagation(); window.arahkanAvatarKeTokoGarden()" title="Toko Bibit">' +
                              '<span class="sw-shop-tag">🏪 Toko Bibit</span>' +
                              window.bangunSVGKiosTokoGarden() +
                          '</button>'
                        : '') +

                    '<button type="button" class="sw-exit-portal" style="left:88%; top:83%;" onclick="event.stopPropagation(); window.arahkanAvatarKeluarGarden()" title="Masuk lingkaran untuk kembali ke My World">' +
                        '<span style="font-size:20px; z-index:2;">🏡</span>' +
                        '<span class="sw-exit-portal-lbl">Ke My World</span>' +
                    '</button>' +

                    '<div id="sw-avatar-garden" class="sw-avatar" style="left:' + st.x.toFixed(2) + '%; top:' + st.y.toFixed(2) + '%;">' +
                        '<div class="sw-avatar-name">' + avInfo.nama + '</div>' +
                        '<div id="sw-avatar-flip-garden" class="sw-avatar-flip' + (st.facingRight ? '' : ' facing-left') + '">' + avSvg + '</div>' +
                    '</div>' +

                    '<div id="sw-joy-garden" class="sw-joy-zone"><div class="sw-joy-base"><div id="sw-joy-knob-garden" class="sw-joy-knob"></div></div></div>' +

                    '<div id="sw-detail-garden" class="sw-detail-drawer' + (st.detailOpen ? ' is-open' : '') + '" onclick="event.stopPropagation();">' +
                        '<button type="button" class="sw-detail-close" onclick="window.tutupDetailDrawerSubWorld(\'garden\')" title="Tutup Panel">✕</button>' +
                        '<div id="garden-detail-panel-host">' + detailHtml + '</div>' +
                    '</div>' +
                '</div>' +
            '</div>';

        window.ikatAnalogSubWorld("garden");
        window.mulaiLoopSubWorld();
    };

    if (typeof window.tutupModalMyFarm === "function" && !window.tutupModalMyFarm._v13WalkStop) {
        let origCloseF = window.tutupModalMyFarm;
        window.tutupModalMyFarm = function() {
            window.hentikanLoopSubWorld();
            window._subWorldState.farm.detailOpen = false;
            origCloseF.apply(this, arguments);
        };
        window.tutupModalMyFarm._v13WalkStop = true;
    }

    if (typeof window.tutupModalMyGarden === "function" && !window.tutupModalMyGarden._v13WalkStop) {
        let origCloseG = window.tutupModalMyGarden;
        window.tutupModalMyGarden = function() {
            window.hentikanLoopSubWorld();
            window._subWorldState.garden.detailOpen = false;
            origCloseG.apply(this, arguments);
        };
        window.tutupModalMyGarden._v13WalkStop = true;
    }
};

window.pasangOverrideWalkableFarmGarden();

// =========================================================================
// 14. PERBAIKAN UNIVERSAL ANTI-LOMPAT SCROLL KE ATAS (SEMUA SHOP & MODAL WORLD)
// =========================================================================
window.bungkusAntiJumpScroll = function(fnName, selectors, getTabKey) {
    let orig = window[fnName];
    if (typeof orig !== "function" || orig._scrollLockWrapped) return;

    let lastKey = null;
    let wrapped = function() {
        let curKey = (typeof getTabKey === "function") ? String(getTabKey.apply(this, arguments) || "") : "same";
        let sameTab = (lastKey !== null && curKey === lastKey);
        let saved = [];

        if (sameTab) {
            selectors.forEach(function(sel) {
                let el = document.querySelector(sel);
                if (el) saved.push({ sel: sel, top: el.scrollTop, left: el.scrollLeft });
            });
        }

        let res = orig.apply(this, arguments);
        lastKey = curKey;

        if (sameTab && saved.length > 0) {
            let restore = function() {
                saved.forEach(function(s) {
                    let el = document.querySelector(s.sel);
                    if (el) { el.scrollTop = s.top; el.scrollLeft = s.left; }
                });
            };
            restore();
            requestAnimationFrame(restore);
        }
        return res;
    };
    wrapped._scrollLockWrapped = true;
    window[fnName] = wrapped;
};

window.pasangSemuaProteksiScrollMyWorld = function() {
    window.bungkusAntiJumpScroll("renderWorldShopUI", ["#myworld-shop-overlay .world-shop-body"], function() { return window.activeWorldShopTab || "gear"; });
    window.bungkusAntiJumpScroll("renderMyKitchenUI", ["#myworld-kitchen-overlay .world-shop-body"], function() { return window._kitchenState ? window._kitchenState.tab : "recipes"; });
    window.bungkusAntiJumpScroll("renderOverlayStaminaBMI", ["#myworld-stamina-overlay .world-shop-body"], function() { return "stamina"; });
    window.bungkusAntiJumpScroll("renderBioDexOverlay", ["#myworld-biodex-overlay .world-shop-body"], function() { return window.activeBioDexTab || "flora"; });
    window.bungkusAntiJumpScroll("renderModalMuseumBiologi", ["#myworld-museum-overlay .world-shop-body"], function() { return (window._museumQuizTarget ? "quiz" : (window.activeMuseumHall || "akuarium")); });
    window.bungkusAntiJumpScroll("renderMyFarmUI", ["#myfarm-main-body"], function() { return window.activeFarmView || "kandang"; });
    window.bungkusAntiJumpScroll("renderShopMyFarm", ["#myfarm-main-body"], function() { return "shop"; });
    window.bungkusAntiJumpScroll("renderMyGardenUI", ["#mygarden-main-body"], function() { return window.activeGardenView || "kebun"; });
    window.bungkusAntiJumpScroll("renderTokoBibitGarden", ["#mygarden-main-body"], function() { return "toko"; });
    window.bungkusAntiJumpScroll("renderTabShopMyPet", ["#modal-my-pet .mypet-cozy-body", "#mypet-view-shop .cozy-split-left"], function(cat) { return cat || window.activeMyPetShopCategory || "pets"; });
    window.bungkusAntiJumpScroll("renderTabCollectionMyPet", ["#modal-my-pet .mypet-cozy-body", "#mypet-view-collection .cozy-split-left"], function() { return window.activePetRarityFilter || "all"; });
    window.bungkusAntiJumpScroll("renderTabWardrobeMyPet", ["#modal-my-pet .mypet-cozy-body"], function(sl) { return sl || window.activeWardrobeSlot || "all"; });
    window.bungkusAntiJumpScroll("renderLobiArcade", ["#myarcade-main-body"], function() { return "lobby"; });
};


window.pasangSemuaProteksiScrollMyWorld();
document.addEventListener("DOMContentLoaded", function() {
    window.pasangOverrideWalkableFarmGarden();
    window.pasangSemuaProteksiScrollMyWorld();
});

// =========================================================================
// 15. INVENTORY AVATAR MY WORLD (LIHAT SEMUA KEPEMILIKAN + PAKAI / MAKAN)
// =========================================================================
window.activeWorldInventoryTab = "gear";

window.bukaInventoryMyWorld = function(tabKey) {
    if (window.modeKunjunganWorld) {
        return window.tampilkanToastEnvMyWorld("🎒 Inventory hanya menampilkan kepemilikan di My World milik Anda sendiri.");
    }
    window.resetTotalInputGerakWorld(false);
    if (tabKey) window.activeWorldInventoryTab = tabKey;
    window.renderInventoryMyWorldUI();
    let ov = document.getElementById("myworld-inventory-overlay");
    if (ov) ov.style.display = "flex";
};

window.tutupInventoryMyWorld = function() {
    let ov = document.getElementById("myworld-inventory-overlay");
    if (ov) ov.style.display = "none";
    window.pulihkanGerakSetelahOverlayWorld();
};

window.pakaiKostumDariInventory = function(slotKey, itemId) {
    let lb = window.pastikanDataV9Expansion(sessionStorage.getItem("username"));
    if (!lb || !lb.myWorldData) return;
    lb.myWorldData.avatarOutfit[slotKey] = itemId;
    window.simpanDataWorldKeServer(lb);
    window.mainkanSuaraWorld("click");
    window.segarkanVisualAvatarDiPetaWorld();
    window.renderInventoryMyWorldUI();
};

window.makanBekalDariInventory = function(foodId) {
    window.makanBekalStaminaWorld(foodId);
    window.renderInventoryMyWorldUI();
};

window.renderInventoryMyWorldUI = function() {
    let ov = document.getElementById("myworld-inventory-overlay");
    if (!ov) return;
    let uName = sessionStorage.getItem("username");
    let lb = window.pastikanDataV9Expansion(uName);
    if (!lb || !lb.myWorldData) return;

    let wd = lb.myWorldData;
    let tab = window.activeWorldInventoryTab || "gear";
    let saldoCoin = Number(lb.coin !== undefined ? lb.coin : lb.xpTersedia) || 0;
    let totalXP = Number(lb.xpTotal !== undefined ? lb.xpTotal : lb.xp) || 0;
    let maxSt = window.MY_WORLD_MAX_STAMINA || 200;
    let maxTank = (wd.upgrades && wd.upgrades.bigWater) ? 120 : 60;
    let maxBucket = (wd.upgrades && wd.upgrades.bigWater) ? 20 : 10;

    let cardRow = function(ico, nama, sub, badge, btnHtml) {
        return '<div class="ws-item-card" style="padding:8px;">' +
            '<div class="cozy-card-top-row"><span class="cozy-tag neutral">' + badge + '</span></div>' +
            '<div style="font-size:28px; margin:3px 0;">' + ico + '</div>' +
            '<div class="cozy-item-name" style="font-size:11.5px;">' + nama + '</div>' +
            '<div class="cozy-item-sub" style="font-size:9.5px; flex:1;">' + sub + '</div>' +
            (btnHtml || '') +
        '</div>';
    };

    let bodyHtml = "";

    if (tab === "gear") {
        let gearCards = [];
        if (wd.hasFishingRod) gearCards.push(cardRow("🎣", "Joran Pancing" + (wd.upgrades && wd.upgrades.proCatch ? " Pro" : ""), "Umpan: 🪱 " + (wd.baitCount || 0), "Alat", ""));
        if (wd.hasAxe) gearCards.push(cardRow("🪓", (wd.upgrades && wd.upgrades.steelAxe ? "Kapak Baja" : "Kapak Kayu"), "Ketahanan: " + (wd.axeDurability || 0) + " pohon", "Alat", ""));
        if (wd.hasBugNet) gearCards.push(cardRow("🕸️", "Jaring Serangga" + (wd.upgrades && wd.upgrades.proCatch ? " Halus" : ""), "Tangkap serangga liar", "Alat", ""));
        if (wd.hasBike) gearCards.push(cardRow("🚲", "Sepeda Petualang", "Kecepatan 2× lipat", wd.ridingBike ? "Dipakai" : "Dimiliki", '<button type="button" class="mypet-green-cta sm" onclick="window.toggleNaikSepedaWorld(); window.renderInventoryMyWorldUI();">' + (wd.ridingBike ? '🚶 Turun' : '🚲 Naik') + '</button>'));
        (window.MY_WORLD_UPGRADES || []).forEach(function(up) {
            if (wd.upgrades && wd.upgrades[up.id]) gearCards.push(cardRow(up.ikon, up.nama, up.deskripsi, "Upgrade ✓", ""));
        });

        let ownedAv = Array.isArray(wd.ownedAvatarItems) ? wd.ownedAvatarItems : [];
        let avCards = [];
        let pushAv = function(slotKey, lbl, list) {
            (list || []).forEach(function(it) {
                if (it.harga === 0 || ownedAv.indexOf(it.id) !== -1) {
                    let eq = wd.avatarOutfit && wd.avatarOutfit[slotKey] === it.id;
                    avCards.push(cardRow(it.ikon, it.nama, lbl, eq ? "✓ Dipakai" : "Dimiliki", eq
                        ? '<button type="button" class="mypet-gray-cta sm" disabled>✓ Terpasang</button>'
                        : '<button type="button" class="mypet-green-cta sm" onclick="window.pakaiKostumDariInventory(\'' + slotKey + '\',\'' + it.id + '\')">Pakai</button>'));
                }
            });
        };
        if (window.MY_WORLD_AVATAR_CATALOG) {
            pushAv("hat", "Topi", window.MY_WORLD_AVATAR_CATALOG.hats);
            pushAv("outfit", "Pakaian", window.MY_WORLD_AVATAR_CATALOG.outfits);
            pushAv("accessory", "Aksesori", window.MY_WORLD_AVATAR_CATALOG.accessories);
        }

        bodyHtml =
            '<div class="ws-avatar-layout" style="margin-bottom:10px;">' +
                '<div class="ws-avatar-preview-box">' +
                    window.bangunSVGAvatarKustomWorld(wd.avatarOutfit, 86, Boolean(wd.hasBike && wd.ridingBike)) +
                    '<div style="font-size:11px; font-weight:900; color:#451a03;">' + (wd.avatarOutfit && wd.avatarOutfit.gender === "P" ? "👧 Perempuan" : "👦 Laki-Laki") + '</div>' +
                '</div>' +
                '<div style="flex:1; display:flex; flex-direction:column; gap:6px; justify-content:center; font-size:11.5px; color:#334155;">' +
                    '<div>🪙 <b>Coin:</b> ' + saldoCoin.toLocaleString("id-ID") + ' • ⭐ <b>XP:</b> ' + totalXP.toLocaleString("id-ID") + '</div>' +
                    '<div>⚡ <b>Stamina:</b> ' + Math.round(wd.stamina || 0) + '/' + maxSt + ' • 🪵 <b>Kayu:</b> ' + (wd.woodCount || 0) + '</div>' +
                    '<div>🪣 <b>Ember:</b> ' + (wd.wellBucket || 0) + '/' + maxBucket + 'L • 🛢️ <b>Tandon:</b> ' + (wd.waterTank || 0) + '/' + maxTank + 'L</div>' +
                    '<div>🌱 <b>Air Kebun:</b> ' + (wd.gardenWater || 0) + 'L • 🐄 <b>Air Farm:</b> ' + (wd.farmWater || 0) + 'L</div>' +
                '</div>' +
            '</div>' +
            '<div class="ws-av-sec-title">🛠️ Peralatan &amp; Upgrade Dimiliki (' + gearCards.length + ')</div>' +
            (gearCards.length ? '<div class="ws-pantry-grid" style="margin-bottom:10px;">' + gearCards.join("") + '</div>' : '<div class="exp-empty-note" style="margin-bottom:10px;">Belum membeli peralatan eksplorasi. Kunjungi 🏪 World Shop!</div>') +
            '<div class="ws-av-sec-title">👕 Koleksi Kostum &amp; Aksesori Avatar (' + avCards.length + ')</div>' +
            '<div class="ws-pantry-grid">' + avCards.join("") + '</div>';
    } else if (tab === "foods") {
        let bekalCards = [];
        Object.keys(wd.staminaFoods || {}).forEach(function(fid) {
            let qty = Number(wd.staminaFoods[fid]) || 0;
            if (qty <= 0) return;
            let rec = (window.MY_KITCHEN_RECIPES || []).find(function(r) { return r.id === fid; });
            let snk = (window.MY_WORLD_SNACKS_CATALOG || []).find(function(s) { return s.id === fid; });
            let cal = (window.MY_KITCHEN_CALORIES || {})[fid] || { kcal: 200, stamina: 20 };
            let nama = rec ? rec.nama : (snk ? snk.nama : fid);
            let ico = rec ? rec.ikon : (snk ? snk.ikon : "🍱");
            bekalCards.push(cardRow(ico, nama, cal.kcal + " kkal • +" + cal.stamina + " ⚡", "x" + qty, '<button type="button" class="mypet-green-cta sm" onclick="window.makanBekalDariInventory(\'' + fid + '\')">🍽️ Makan</button>'));
        });

        let ingCards = [];
        Object.keys(wd.kitchenInventory || {}).forEach(function(k) {
            let qty = Number(wd.kitchenInventory[k]) || 0;
            if (qty <= 0) return;
            let it = (window.MY_KITCHEN_INGREDIENTS || {})[k];
            if (!it) return;
            ingCards.push(cardRow(it.ikon, it.nama, it.gizi, "x" + qty, ""));
        });

        bodyHtml =
            '<div class="ws-av-sec-title">🍱 Bekal Makanan &amp; Jajanan Stamina (' + bekalCards.length + ' jenis)</div>' +
            (bekalCards.length ? '<div class="ws-pantry-grid" style="margin-bottom:10px;">' + bekalCards.join("") + '</div>' : '<div class="exp-empty-note" style="margin-bottom:10px;">Belum ada bekal makanan. Masak di 🍳 My Kitchen atau beli ciki di 🏪 Shop!</div>') +
            '<div class="ws-av-sec-title">🧺 Stok Bahan Dapur (' + ingCards.length + ' jenis)</div>' +
            (ingCards.length ? '<div class="ws-pantry-grid">' + ingCards.join("") + '</div>' : '<div class="exp-empty-note">Gudang bahan dapur masih kosong.</div>');
    } else if (tab === "catch") {
        let fCards = [];
        (window.MY_WORLD_FISH_CATALOG || []).forEach(function(f) {
            let q = Number((wd.fishInventory || {})[f.id]) || 0;
            if (q > 0) fCards.push(cardRow("🐟", f.nama, f.rarity + " • 🪙" + f.coin, "x" + q, ""));
        });
        let bCards = [];
        (window.MY_WORLD_INSECT_CATALOG || []).forEach(function(b) {
            let q = Number((wd.insectInventory || {})[b.id]) || 0;
            if (q > 0) bCards.push(cardRow(b.ikon, b.nama, b.rarity + " • 🪙" + b.coin, "x" + q, ""));
        });
        let mCards = [];
        (window.MY_WORLD_FORAGE_CATALOG || []).forEach(function(m) {
            let q = Number((wd.forageInventory || {})[m.id]) || 0;
            if (q > 0) mCards.push(cardRow(m.ikon, m.nama, m.divisi, "x" + q, ""));
        });

        bodyHtml =
            '<div class="ws-av-sec-title">🐟 Tas Ikan (' + fCards.length + ' jenis)</div>' +
            (fCards.length ? '<div class="ws-pantry-grid" style="margin-bottom:10px;">' + fCards.join("") + '</div>' : '<div class="exp-empty-note" style="margin-bottom:10px;">Belum ada ikan di tas.</div>') +
            '<div class="ws-av-sec-title">🦋 Tas Serangga (' + bCards.length + ' jenis)</div>' +
            (bCards.length ? '<div class="ws-pantry-grid" style="margin-bottom:10px;">' + bCards.join("") + '</div>' : '<div class="exp-empty-note" style="margin-bottom:10px;">Belum ada serangga di tas.</div>') +
            '<div class="ws-av-sec-title">🍄 Spesimen Jamur &amp; Flora (' + mCards.length + ' jenis)</div>' +
            (mCards.length ? '<div class="ws-pantry-grid">' + mCards.join("") + '</div>' : '<div class="exp-empty-note">Belum ada spesimen foraging di tas.</div>');
    } else if (tab === "decor") {
        let dCards = [];
        (window.MY_WORLD_DECOR_CATALOG || []).forEach(function(d) {
            let inBag = Number((wd.ownedWorldDecor || {})[d.id]) || 0;
            let placed = (wd.placedWorldDecor || []).filter(function(p) { return p && p.decorId === d.id; }).length;
            if (inBag > 0 || placed > 0) {
                dCards.push(cardRow(d.ikon, d.nama, "Di Tas: " + inBag + " • Terpasang: " + placed, "Total " + (inBag + placed), ""));
            }
        });

        let extraCards = [];
        let gData = lb.myGardenData || {};
        Object.keys(gData.seedInventory || {}).forEach(function(sk) {
            let q = Number(gData.seedInventory[sk]) || 0;
            if (q <= 0) return;
            let baseId = sk.split("__")[0];
            let pCfg = (typeof window.cariInfoTanaman === "function") ? window.cariInfoTanaman(baseId) : null;
            extraCards.push(cardRow("🌱", "Bibit " + (pCfg ? pCfg.nama : baseId), sk.indexOf("__") !== -1 ? ("Gen: " + sk.split("__")[1]) : "My Garden", "x" + q, ""));
        });
        let npk = Number((gData.fertilizerInventory || {}).pupuk_npk) || 0;
        if (npk > 0) extraCards.push(cardRow("🧪", "Pupuk NPK", "Mempercepat tumbuh kebun", "x" + npk, ""));

        let fSup = (lb.myFarmData && lb.myFarmData.supplies) ? lb.myFarmData.supplies : {};
        if (fSup.pakan_dedak > 0) extraCards.push(cardRow("🌾", "Pakan Dedak", "Pakan Unggas My Farm", "x" + fSup.pakan_dedak, ""));
        if (fSup.pakan_rumput > 0) extraCards.push(cardRow("🌿", "Pakan Rumput", "Pakan Sapi/Kambing", "x" + fSup.pakan_rumput, ""));
        if (fSup.obat_ternak > 0) extraCards.push(cardRow("💊", "Obat Ternak", "Penyembuh ternak sakit", "x" + fSup.obat_ternak, ""));

        let pFood = (lb.myPetData && lb.myPetData.foodInventory) ? lb.myPetData.foodInventory : {};
        Object.keys(pFood).forEach(function(fk) {
            let q = Number(pFood[fk]) || 0;
            if (q > 0) extraCards.push(cardRow("🍖", fk.replace("food_", "Pakan Pet: "), "Inventaris My Pet", "x" + q, ""));
        });

        bodyHtml =
            '<div class="ws-av-sec-title">🪴 Dekorasi My World (' + dCards.length + ' jenis)</div>' +
            (dCards.length ? '<div class="ws-pantry-grid" style="margin-bottom:10px;">' + dCards.join("") + '</div>' : '<div class="exp-empty-note" style="margin-bottom:10px;">Belum punya dekorasi My World.</div>') +
            '<div class="ws-av-sec-title">🌾 Bibit Kebun, Pakan Ternak, &amp; Pet (' + extraCards.length + ' item)</div>' +
            (extraCards.length ? '<div class="ws-pantry-grid">' + extraCards.join("") + '</div>' : '<div class="exp-empty-note">Stok bibit dan pakan kosong.</div>');
    } else if (tab === "castle") {
        let cd = wd.castleData || {};
        let thLv = (typeof window.ambilLevelTownHallSiswa === "function") ? window.ambilLevelTownHallSiswa(lb) : (Number(cd.thLevel) || 1);
        let armyCards = [];
        (window.MY_CASTLE_ARMY || []).forEach(function(u) {
            let q = Number((cd.army || {})[u.id]) || 0;
            if (q > 0) armyCards.push(cardRow(u.isAir ? "🦅" : "⚔️", u.nama, "Slot " + u.space + " • Lv." + (typeof window.ambilLevelPasukanCastle === "function" ? window.ambilLevelPasukanCastle(cd, u.id) : 1), "x" + q, ""));
        });

        bodyHtml =
            '<div class="exp-card-box" style="margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">' +
                '<div style="font-size:12px; color:#0f172a;"><b>🏰 Town Hall Lv.' + thLv + '</b> • ☀️ Foton: <b>' + Math.round(Number(cd.photon) || 0).toLocaleString("id-ID") + '</b> • 🧬 ATP: <b>' + Math.round(Number(cd.atp) || 0).toLocaleString("id-ID") + '</b> • 🏆 Trofi: <b>' + (cd.trophies || 0) + '</b></div>' +
                '<button type="button" class="mypet-green-cta sm" style="width:auto; padding:6px 12px;" onclick="window.tutupInventoryMyWorld(); window.bukaModalMyCastle();">🏰 Buka My Castle</button>' +
            '</div>' +
            '<div class="ws-av-sec-title">⚔️ Pasukan Siap Tempur di Kamp (' + armyCards.length + ' jenis)</div>' +
            (armyCards.length ? '<div class="ws-pantry-grid">' + armyCards.join("") + '</div>' : '<div class="exp-empty-note">Belum ada pasukan terlatih di Kamp Pasukan My Castle.</div>');
    }

    let tabs = [
        { k: "gear",   l: "🛠️ Alat & Kostum" },
        { k: "foods",  l: "🍱 Bekal & Bahan" },
        { k: "catch",  l: "🐟 Hasil Alam" },
        { k: "decor",  l: "🪴 Dekor & Kebun" },
        { k: "castle", l: "🏰 My Castle" }
    ].map(function(t) {
        return '<button type="button" class="ws-tab-btn' + (tab === t.k ? ' active' : '') + '" onclick="window.bukaInventoryMyWorld(\'' + t.k + '\')">' + t.l + '</button>';
    }).join("");

    ov.innerHTML =
        '<div class="ws-modal-card" style="max-width:680px;">' +
            '<div class="ws-modal-head">' +
                '<div><strong>🎒 Inventory Avatar My World</strong><small>Lihat seluruh peralatan, kostum, bekal, tangkapan, dekorasi, &amp; asetmu.</small></div>' +
                '<button type="button" class="mypet-hud-close-btn" onclick="window.tutupInventoryMyWorld()">✕</button>' +
            '</div>' +
            '<div class="ws-tabs-row" style="overflow-x:auto; flex-wrap:nowrap;">' + tabs + '</div>' +
            '<div class="world-shop-body">' + bodyHtml + '</div>' +
        '</div>';
};

(function pasangTombolDanOverlayInventoryWorld() {
    let origUI = window.pasangUIStardewMinimapDanAnalog;
    window.pasangUIStardewMinimapDanAnalog = function() {
        if (typeof origUI === "function") origUI.apply(this, arguments);
        let modal = document.getElementById("modal-my-world");
        let box = modal ? modal.querySelector(".myworld-modal-box") : null;
        let hudRight = modal ? modal.querySelector(".myworld-hud-right") : null;

        if (hudRight && !document.getElementById("btn-myworld-inventory")) {
            let btnInv = document.createElement("button");
            btnInv.type = "button";
            btnInv.id = "btn-myworld-inventory";
            btnInv.className = "world-biodex-hud-btn";
            btnInv.style.cssText = "background:linear-gradient(135deg,#0284c7,#0369a1); color:#ffffff; border-color:#bae6fd;";
            btnInv.title = "Buka Inventory Avatar";
            btnInv.innerHTML = "🎒 Tas";
            btnInv.onclick = function(e) { e.stopPropagation(); window.bukaInventoryMyWorld("gear"); };
            let btnDex = document.getElementById("btn-myworld-biodex");
            if (btnDex) hudRight.insertBefore(btnInv, btnDex);
            else hudRight.insertBefore(btnInv, hudRight.firstChild);
        }

        if (box && !document.getElementById("myworld-inventory-overlay")) {
            let ov = document.createElement("div");
            ov.id = "myworld-inventory-overlay";
            ov.className = "myworld-inner-overlay";
            ov.style.display = "none";
            ov.onclick = function(e) { if (e.target === ov) window.tutupInventoryMyWorld(); };
            box.appendChild(ov);
        }
    };

    let origCekOv = window.apakahOverlayDalamWorldTerbuka;
    window.apakahOverlayDalamWorldTerbuka = function() {
        let invEl = document.getElementById("myworld-inventory-overlay");
        if (invEl && invEl.style.display && invEl.style.display !== "none") return true;
        return typeof origCekOv === "function" ? origCekOv() : false;
    };

    let origCloseW = window.tutupModalMyWorld;
    window.tutupModalMyWorld = function() {
        let invEl = document.getElementById("myworld-inventory-overlay");
        if (invEl) invEl.style.display = "none";
        if (typeof origCloseW === "function") origCloseW.apply(this, arguments);
    };

    window.bungkusAntiJumpScroll("renderInventoryMyWorldUI", ["#myworld-inventory-overlay .world-shop-body"], function() {
        return window.activeWorldInventoryTab || "gear";
    });
})();