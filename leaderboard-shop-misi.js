/* =========================================================================
   MODUL GAMIFIKASI SISWA:
   1. LENCANA SAINS & PAPAN PERINGKAT (LEADERBOARD)
   2. TOKO 63 BINGKAI PROFIL (BORDER SHOP) & KONTROL SEASON ADMIN
   3. MESIN DUAL-XP, COIN BELANJA, & PENGAMAN ANTI-MACRO
   4. PUSAT NOTIFIKASI LONCENG SISWA
   5. LOGIN STREAK, STREAK FREEZE, MILESTONE, & MISI HARIAN
   6. RIWAYAT AKTIVITAS & BUKTI TRANSAKSI SISWA
   ========================================================================= */

// =========================================================================
// 1. RENTANG LENCANA SAINS (SAMPAI PROFESOR) & TOKO BINGKAI PROFIL
// =========================================================================
window.kalkulasiLencanaSains = function(xp) {
    let poin = Number(xp) || 0;
    if (poin <= 500) {
        return { nama: "Pengamat", ikon: "🔍", batas: 500, warna: "#d35400", bg: "#fef9e7", border: "#f9e79f", deskripsi: "Baru memulai perjalanan mengamati keajaiban sains (0 - 500 XP)." };
    }
    if (poin <= 10000) {
        return { nama: "Asisten Lab", ikon: "🧪", batas: 10000, warna: "#16a085", bg: "#e8f8f5", border: "#a3e4d7", deskripsi: "Telah mahir menggunakan alat dasar dan memahami modul (501 - 10.000 XP)." };
    }
    if (poin <= 75000) {
        return { nama: "Analis", ikon: "🔬", batas: 75000, warna: "#2980b9", bg: "#eaf2f8", border: "#aed6f1", deskripsi: "Ahli dalam mengumpulkan data dan mengevaluasi materi (10.001 - 75.000 XP)." };
    }
    if (poin <= 500000) {
        return { nama: "Peneliti", ikon: "🧬", batas: 500000, warna: "#8e44ad", bg: "#f5eef8", border: "#d7bde2", deskripsi: "Mampu memecahkan masalah HOTS dan meraih skor tinggi (75.001 - 500.000 XP)." };
    }
    if (poin <= 10000000) {
        return { nama: "Cendekiawan", ikon: "⚛️", batas: 10000000, warna: "#c0392b", bg: "#fdedec", border: "#fadbd8", deskripsi: "Menguasai berbagai cabang ilmu sains secara mendalam (500.001 - 10.000.000 XP)." };
    }
    return { nama: "Profesor", ikon: "👑", batas: "Max", warna: "#b45309", bg: "#fffbeb", border: "#f59e0b", deskripsi: "Pangkat mahaguru tertinggi (> 10.000.000 XP). Legenda Sains Sejati!" };
};

window.KATALOG_BORDER_SHOP = [
    // TIER 1: STANDARD (1.000 Coin)
    { id: "b1",  no: 1,  tier: "Standard",  harga: 1000,    nama: "1. Silver Clean",     ikonKanan: "✨", classCss: "sbd-border-1",  avatarCss: "av-frame-1" },
    { id: "b2",  no: 2,  tier: "Standard",  harga: 1000,    nama: "2. Nature Leaf",      ikonKanan: "🌿", classCss: "sbd-border-2",  avatarCss: "av-frame-2" },
    { id: "b3",  no: 3,  tier: "Standard",  harga: 1000,    nama: "3. Sky Breeze",       ikonKanan: "💎", classCss: "sbd-border-3",  avatarCss: "av-frame-3" },
    { id: "b4",  no: 4,  tier: "Standard",  harga: 1000,    nama: "4. Sunny Gold",       ikonKanan: "⭐", classCss: "sbd-border-4",  avatarCss: "av-frame-4" },
    { id: "b5",  no: 5,  tier: "Standard",  harga: 1000,    nama: "5. Mint Crown",       ikonKanan: "👑", classCss: "sbd-border-5",  avatarCss: "av-frame-5" },

    // TIER 2: ELITE (10.000 Coin)
    { id: "b6",  no: 6,  tier: "Elite",     harga: 10000,   nama: "6. Navy Batik Crest", ikonKanan: "⚡", classCss: "sbd-border-6",  avatarCss: "av-frame-6" },
    { id: "b7",  no: 7,  tier: "Elite",     harga: 10000,   nama: "7. Golden Kawung",    ikonKanan: "🌾", classCss: "sbd-border-7",  avatarCss: "av-frame-7" },
    { id: "b8",  no: 8,  tier: "Elite",     harga: 10000,   nama: "8. Mystic Violet",    ikonKanan: "🔮", classCss: "sbd-border-8",  avatarCss: "av-frame-8" },
    { id: "b9",  no: 9,  tier: "Elite",     harga: 10000,   nama: "9. Emerald Royal",    ikonKanan: "👑", classCss: "sbd-border-9",  avatarCss: "av-frame-9" },
    { id: "b10", no: 10, tier: "Elite",     harga: 10000,   nama: "10. Sapphire Crest",  ikonKanan: "🛡️", classCss: "sbd-border-10", avatarCss: "av-frame-10" },

    // TIER 3: SPECIAL (50.000 Coin)
    { id: "b11", no: 11, tier: "Special",   harga: 50000,   nama: "11. Sweet Sakura",    ikonKanan: "💖", classCss: "sbd-border-11", avatarCss: "av-frame-11" },
    { id: "b12", no: 12, tier: "Special",   harga: 50000,   nama: "12. Spring Blossom",  ikonKanan: "🌼", classCss: "sbd-border-12", avatarCss: "av-frame-12" },
    { id: "b13", no: 13, tier: "Special",   harga: 50000,   nama: "13. Cosmic Saturn",   ikonKanan: "🪐", classCss: "sbd-border-13", avatarCss: "av-frame-13" },
    { id: "b14", no: 14, tier: "Special",   harga: 50000,   nama: "14. Cyber Crystal",   ikonKanan: "🧊", classCss: "sbd-border-14", avatarCss: "av-frame-14" },
    { id: "b15", no: 15, tier: "Special",   harga: 50000,   nama: "15. Party Fiesta",    ikonKanan: "🎈", classCss: "sbd-border-15", avatarCss: "av-frame-15" },

    // TIER 4: LEGENDARY (1.000.000 Coin)
    { id: "b16", no: 16, tier: "Legendary", harga: 1000000, nama: "16. Sovereign Gold",  ikonKanan: "👑", classCss: "sbd-border-16", avatarCss: "av-frame-16" },
    { id: "b17", no: 17, tier: "Legendary", harga: 1000000, nama: "17. Seraphim Wings",  ikonKanan: "🪽", classCss: "sbd-border-17", avatarCss: "av-frame-17" },
    { id: "b18", no: 18, tier: "Legendary", harga: 1000000, nama: "18. Astral Archon",   ikonKanan: "🌌", classCss: "sbd-border-18", avatarCss: "av-frame-18" },
    { id: "b19", no: 19, tier: "Legendary", harga: 1000000, nama: "19. Inferno Dragon",  ikonKanan: "🐉", classCss: "sbd-border-19", avatarCss: "av-frame-19" },
    { id: "b20", no: 20, tier: "Legendary", harga: 1000000, nama: "20. Celestial Void",  ikonKanan: "⚜️", classCss: "sbd-border-20", avatarCss: "av-frame-20" },

    // TIER 5: THEME (500.000 Coin)
    { id: "b21", no: 21, tier: "Theme",     harga: 500000,  nama: "21. Ninja Way (Naruto)", ikonKanan: "🍃", classCss: "sbd-border-21", avatarCss: "av-frame-21" },
    { id: "b22", no: 22, tier: "Theme",     harga: 500000,  nama: "22. Demon Slayer (KNY)", ikonKanan: "⚔️", classCss: "sbd-border-22", avatarCss: "av-frame-22" },
    { id: "b23", no: 23, tier: "Theme",     harga: 500000,  nama: "23. Pirate King (OP)",   ikonKanan: "⚓", classCss: "sbd-border-23", avatarCss: "av-frame-23" },
    { id: "b24", no: 24, tier: "Theme",     harga: 500000,  nama: "24. Sorcerer (JJK)",     ikonKanan: "🤞", classCss: "sbd-border-24", avatarCss: "av-frame-24" },
    { id: "b25", no: 25, tier: "Theme",     harga: 500000,  nama: "25. Scout Legion (AOT)", ikonKanan: "🛡️", classCss: "sbd-border-25", avatarCss: "av-frame-25" },
    { id: "b26", no: 26, tier: "Theme",     harga: 500000,  nama: "26. Super Saiyan (DB)",  ikonKanan: "🐉", classCss: "sbd-border-26", avatarCss: "av-frame-26" },
    { id: "b27", no: 27, tier: "Theme",     harga: 500000,  nama: "27. Cyberpunk Neon",     ikonKanan: "🤖", classCss: "sbd-border-27", avatarCss: "av-frame-27" },

    // TAMBAHAN TIER 3: SPECIAL (50.000 Coin)
    { id: "b28", no: 28, tier: "Special",   harga: 50000,   nama: "28. Bioluminesensi Laut", ikonKanan: "🪼", classCss: "sbd-border-28", avatarCss: "av-frame-28" },
    { id: "b29", no: 29, tier: "Special",   harga: 50000,   nama: "29. Aurora Borealis",     ikonKanan: "🌌", classCss: "sbd-border-29", avatarCss: "av-frame-29" },
    { id: "b30", no: 30, tier: "Special",   harga: 50000,   nama: "30. Hutan Tropis Zamrud", ikonKanan: "🌴", classCss: "sbd-border-30", avatarCss: "av-frame-30" },
    { id: "b31", no: 31, tier: "Special",   harga: 50000,   nama: "31. Kristal Rose Quartz", ikonKanan: "💎", classCss: "sbd-border-31", avatarCss: "av-frame-31" },
    { id: "b32", no: 32, tier: "Special",   harga: 50000,   nama: "32. Samudra Karang",      ikonKanan: "🪸", classCss: "sbd-border-32", avatarCss: "av-frame-32" },

    // TAMBAHAN TIER 4: LEGENDARY (1.000.000 Coin)
    { id: "b33", no: 33, tier: "Legendary", harga: 1000000, nama: "33. Heliks DNA Emas",     ikonKanan: "🧬", classCss: "sbd-border-33", avatarCss: "av-frame-33" },
    { id: "b34", no: 34, tier: "Legendary", harga: 1000000, nama: "34. Supernova Kosmik",    ikonKanan: "🌟", classCss: "sbd-border-34", avatarCss: "av-frame-34" },
    { id: "b35", no: 35, tier: "Legendary", harga: 1000000, nama: "35. Sayap Phoenix Abadi", ikonKanan: "🔥", classCss: "sbd-border-35", avatarCss: "av-frame-35" },
    { id: "b36", no: 36, tier: "Legendary", harga: 1000000, nama: "36. Naga Giok Kaisar",    ikonKanan: "🐲", classCss: "sbd-border-36", avatarCss: "av-frame-36" },
    { id: "b37", no: 37, tier: "Legendary", harga: 1000000, nama: "37. Gerhana Matahari",    ikonKanan: "🌑", classCss: "sbd-border-37", avatarCss: "av-frame-37" },

    // TAMBAHAN TIER 5: THEME (500.000 Coin)
    { id: "b38", no: 38, tier: "Theme",     harga: 500000,  nama: "38. Shadow Monarch (SL)", ikonKanan: "🗡️", classCss: "sbd-border-38", avatarCss: "av-frame-38" },
    { id: "b39", no: 39, tier: "Theme",     harga: 500000,  nama: "39. Soul Reaper (Bleach)",ikonKanan: "🌙", classCss: "sbd-border-39", avatarCss: "av-frame-39" },
    { id: "b40", no: 40, tier: "Theme",     harga: 500000,  nama: "40. Plus Ultra (MHA)",    ikonKanan: "⚡", classCss: "sbd-border-40", avatarCss: "av-frame-40" },
    { id: "b41", no: 41, tier: "Theme",     harga: 500000,  nama: "41. Egoist (Blue Lock)",  ikonKanan: "⚽", classCss: "sbd-border-41", avatarCss: "av-frame-41" },
    { id: "b42", no: 42, tier: "Theme",     harga: 500000,  nama: "42. Poké-Trainer",        ikonKanan: "🔴", classCss: "sbd-border-42", avatarCss: "av-frame-42" },
    { id: "b43", no: 43, tier: "Theme",     harga: 500000,  nama: "43. Celestia Stars",      ikonKanan: "✨", classCss: "sbd-border-43", avatarCss: "av-frame-43" },
    { id: "b44", no: 44, tier: "Theme",     harga: 500000,  nama: "44. Pixel Diamond Craft", ikonKanan: "⛏️", classCss: "sbd-border-44", avatarCss: "av-frame-44" },
    { id: "b45", no: 45, tier: "Theme",     harga: 500000,  nama: "45. Retro Synthwave 80s", ikonKanan: "🕶️", classCss: "sbd-border-45", avatarCss: "av-frame-45" },

    // TIER 6: SEASON LIMITED (1.500.000 Coin)
    { id: "b46", no: 46, tier: "Season",    harga: 1500000, nama: "46. Natal (Miracle Noel)",      ikonKanan: "🎄", classCss: "sbd-border-46", avatarCss: "av-frame-46" },
    { id: "b47", no: 47, tier: "Season",    harga: 1500000, nama: "47. Kathina (Sacred Lotus)",    ikonKanan: "🪷", classCss: "sbd-border-47", avatarCss: "av-frame-47" },
    { id: "b48", no: 48, tier: "Season",    harga: 1500000, nama: "48. Imlek (Imperial Lunar)",    ikonKanan: "🏮", classCss: "sbd-border-48", avatarCss: "av-frame-48" },
    { id: "b49", no: 49, tier: "Season",    harga: 1500000, nama: "49. Lebaran (Eid Crescent)",    ikonKanan: "🌙", classCss: "sbd-border-49", avatarCss: "av-frame-49" },
    { id: "b50", no: 50, tier: "Season",    harga: 1500000, nama: "50. Musim Hujan (Monsoon)",       ikonKanan: "🌧️", classCss: "sbd-border-50", avatarCss: "av-frame-50" },
    { id: "b51", no: 51, tier: "Season",    harga: 1500000, nama: "51. Musim Kemarau (Solstice)",    ikonKanan: "☀️", classCss: "sbd-border-51", avatarCss: "av-frame-51" },
    { id: "b52", no: 52, tier: "Season",    harga: 1500000, nama: "52. Musim Ujian (Exam Overdrive)",ikonKanan: "📝", classCss: "sbd-border-52", avatarCss: "av-frame-52" },
    { id: "b53", no: 53, tier: "Season",    harga: 1500000, nama: "53. Musim Liburan (Tropical)",    ikonKanan: "🏖️", classCss: "sbd-border-53", avatarCss: "av-frame-53" },
    { id: "b54", no: 54, tier: "Season",    harga: 1500000, nama: "54. Waisak (Bodhi Lanterns)",     ikonKanan: "☸️", classCss: "sbd-border-54", avatarCss: "av-frame-54" },
    { id: "b55", no: 55, tier: "Season",    harga: 1500000, nama: "55. Kemerdekaan (Garuda 17)",     ikonKanan: "🇮🇩", classCss: "sbd-border-55", avatarCss: "av-frame-55" },
    { id: "b56", no: 56, tier: "Season",    harga: 1500000, nama: "56. Tahun Baru (Fireworks)",      ikonKanan: "🎆", classCss: "sbd-border-56", avatarCss: "av-frame-56" },
    { id: "b57", no: 57, tier: "Season",    harga: 1500000, nama: "57. Classmeeting (Arena Juara)",  ikonKanan: "🏆", classCss: "sbd-border-57", avatarCss: "av-frame-57" },
    { id: "b58", no: 58, tier: "Season",    harga: 1500000, nama: "58. Musim Praktikum (Bio-Lab)",   ikonKanan: "🧪", classCss: "sbd-border-58", avatarCss: "av-frame-58" },
    { id: "b59", no: 59, tier: "Season",    harga: 1500000, nama: "59. Musim Olimpiade (OSN Apex)",  ikonKanan: "🥇", classCss: "sbd-border-59", avatarCss: "av-frame-59" },
    { id: "b60", no: 60, tier: "Season",    harga: 1500000, nama: "60. Hari Guru (Lentera Ilmu)",    ikonKanan: "📚", classCss: "sbd-border-60", avatarCss: "av-frame-60" },
    { id: "b61", no: 61, tier: "Season",    harga: 1500000, nama: "61. Kenaikan Kelas (Level Up!)",  ikonKanan: "🎓", classCss: "sbd-border-61", avatarCss: "av-frame-61" },
    { id: "b62", no: 62, tier: "Season",    harga: 1500000, nama: "62. Malam Halloween (Phantom)",   ikonKanan: "🎃", classCss: "sbd-border-62", avatarCss: "av-frame-62" },
    { id: "b63", no: 63, tier: "Season",    harga: 1500000, nama: "63. Musim Semi (Sakura Drift)",   ikonKanan: "🌸", classCss: "sbd-border-63", avatarCss: "av-frame-63" },

    // TAMBAHAN BARU TIER 3: SPECIAL (50.000 Coin) - 10 Desain Alam & Kristal
    { id: "b64", no: 64, tier: "Special",   harga: 50000,   nama: "64. Senja Pantai (Golden Sunset)",ikonKanan: "🌅", classCss: "sbd-border-64", avatarCss: "av-frame-64" },
    { id: "b65", no: 65, tier: "Special",   harga: 50000,   nama: "65. Langit Galaksi (Nebula)",     ikonKanan: "🌠", classCss: "sbd-border-65", avatarCss: "av-frame-65" },
    { id: "b66", no: 66, tier: "Special",   harga: 50000,   nama: "66. Taman Lavender (Lilac Mist)", ikonKanan: "🪻", classCss: "sbd-border-66", avatarCss: "av-frame-66" },
    { id: "b67", no: 67, tier: "Special",   harga: 50000,   nama: "67. Gletser Kutub (Arctic Frost)",ikonKanan: "❄️", classCss: "sbd-border-67", avatarCss: "av-frame-67" },
    { id: "b68", no: 68, tier: "Special",   harga: 50000,   nama: "68. Kristal Amethyst (Geode)",    ikonKanan: "💜", classCss: "sbd-border-68", avatarCss: "av-frame-68" },
    { id: "b69", no: 69, tier: "Special",   harga: 50000,   nama: "69. Hutan Bambu (Zen Bamboo)",    ikonKanan: "🎋", classCss: "sbd-border-69", avatarCss: "av-frame-69" },
    { id: "b70", no: 70, tier: "Special",   harga: 50000,   nama: "70. Awan Pelangi (Pastel Prism)", ikonKanan: "🌈", classCss: "sbd-border-70", avatarCss: "av-frame-70" },
    { id: "b71", no: 71, tier: "Special",   harga: 50000,   nama: "71. Cahaya Kunang-Kunang",        ikonKanan: "✨", classCss: "sbd-border-71", avatarCss: "av-frame-71" },
    { id: "b72", no: 72, tier: "Special",   harga: 50000,   nama: "72. Mutiara Samudra (Pearl)",     ikonKanan: "🦪", classCss: "sbd-border-72", avatarCss: "av-frame-72" },
    { id: "b73", no: 73, tier: "Special",   harga: 50000,   nama: "73. Padang Bunga Matahari",       ikonKanan: "🌻", classCss: "sbd-border-73", avatarCss: "av-frame-73" },

    // TAMBAHAN BARU TIER 5: THEME (500.000 Coin) - 10 Desain Pop Culture, Sci-Fi, & Study
    { id: "b74", no: 74, tier: "Theme",     harga: 500000,  nama: "74. Alchemist Circle (FMA)",      ikonKanan: "⚗️", classCss: "sbd-border-74", avatarCss: "av-frame-74" },
    { id: "b75", no: 75, tier: "Theme",     harga: 500000,  nama: "75. Spidey Web (Hero Verse)",     ikonKanan: "🕸️", classCss: "sbd-border-75", avatarCss: "av-frame-75" },
    { id: "b76", no: 76, tier: "Theme",     harga: 500000,  nama: "76. Racing Circuit (F1 Apex)",    ikonKanan: "🏎️", classCss: "sbd-border-76", avatarCss: "av-frame-76" },
    { id: "b77", no: 77, tier: "Theme",     harga: 500000,  nama: "77. Arcade 8-Bit (Retro Gamer)",  ikonKanan: "🕹️", classCss: "sbd-border-77", avatarCss: "av-frame-77" },
    { id: "b78", no: 78, tier: "Theme",     harga: 500000,  nama: "78. Steampunk Gears (Clockwork)", ikonKanan: "⚙️", classCss: "sbd-border-78", avatarCss: "av-frame-78" },
    { id: "b79", no: 79, tier: "Theme",     harga: 500000,  nama: "79. Mecha Vanguard (Gundam)",     ikonKanan: "🤖", classCss: "sbd-border-79", avatarCss: "av-frame-79" },
    { id: "b80", no: 80, tier: "Theme",     harga: 500000,  nama: "80. Wizard Academy (Arcane)",     ikonKanan: "🪄", classCss: "sbd-border-80", avatarCss: "av-frame-80" },
    { id: "b81", no: 81, tier: "Theme",     harga: 500000,  nama: "81. Samurai Ronin (Katana)",      ikonKanan: "🏯", classCss: "sbd-border-81", avatarCss: "av-frame-81" },
    { id: "b82", no: 82, tier: "Theme",     harga: 500000,  nama: "82. Space Explorer (Astro Suit)", ikonKanan: "🧑‍🚀", classCss: "sbd-border-82", avatarCss: "av-frame-82" },
    { id: "b83", no: 83, tier: "Theme",     harga: 500000,  nama: "83. Lo-Fi Midnight (Neon Study)", ikonKanan: "🎧", classCss: "sbd-border-83", avatarCss: "av-frame-83" }
];

window.cariDataBorderById = function(borderId) {
    if (!borderId) return null;
    return window.KATALOG_BORDER_SHOP.find(function(b) { return b.id === borderId; }) || null;
};

window.buatHTMLBingkaiAvatar = function(fotoSrc, borderId, sizePx, fallbackColor) {
    let item = window.cariDataBorderById(borderId);
    let defaultSvg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ffffff'%3E%3Cpath d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E";
    let src = fotoSrc || defaultSvg;
    let sz = sizePx || 46;

    if (!item) {
        return '<div class="av-frame-wrap" style="width:' + sz + 'px; height:' + sz + 'px;">' +
                   '<img class="av-frame-img" src="' + src + '" style="border:2px solid ' + (fallbackColor || '#3498db') + ';">' +
               '</div>';
    }

    let tierClass = "av-tier-" + item.tier.toLowerCase();
    return '<div class="av-frame-wrap ' + tierClass + ' ' + item.avatarCss + '" style="width:' + sz + 'px; height:' + sz + 'px;" data-badge="' + item.ikonKanan + '">' +
               '<span class="av-frame-ring"></span>' +
               '<img class="av-frame-img" src="' + src + '">' +
               '<span class="av-frame-crest">' + item.ikonKanan + '</span>' +
           '</div>';
};

window.pastikanAreaShopDiProfilAda = function() {
    let modalProfil = document.getElementById('modal-profil-siswa');
    if (!modalProfil) return;
    let body = modalProfil.querySelector('.modal-body');
    if (!body || document.getElementById('profil-shop-section')) return;

    let shopContainer = document.createElement('div');
    shopContainer.id = 'profil-shop-section';
    shopContainer.style.cssText = 'background:white; padding:14px; border-radius:10px; border:2px solid #f1c40f; margin-bottom:15px; box-shadow:0 4px 12px rgba(241,196,15,0.12);';
    shopContainer.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">' +
            '<div>' +
                '<div style="font-size:14px; font-weight:800; color:#0b3954;">🛒 Toko Bingkai & Ornamen Profil (XP Shop)</div>' +
                '<div style="font-size:11px; color:#64748b;">Tukarkan poin Coin-mu dengan Bingkai Avatar & Kartu berpola unik!</div>' +
            '</div>' +
            '<button type="button" class="btn-action" style="background:linear-gradient(135deg, #f39c12, #d35400); width:auto; padding:7px 14px; font-size:12px; border-radius:20px;" onclick="window.toggleBukaTutupShopProfil()">🛍️ Buka Shop</button>' +
        '</div>' +
        '<div id="profil-shop-drawer" style="display:none; margin-top:14px; border-top:1px dashed #cbd5e1; padding-top:12px;">' +
            '<div style="display:flex; gap:6px; overflow-x:auto; padding-bottom:8px; margin-bottom:10px;" id="shop-tier-tabs">' +
                '<button type="button" class="shop-tier-btn active" onclick="window.renderIsiShopBorder(\'Standard\', this)">⭐ Standard (1rb)</button>' +
                '<button type="button" class="shop-tier-btn" onclick="window.renderIsiShopBorder(\'Elite\', this)">👑 Elite (10rb)</button>' +
                '<button type="button" class="shop-tier-btn" onclick="window.renderIsiShopBorder(\'Special\', this)">🔮 Special (50rb)</button>' +
                '<button type="button" class="shop-tier-btn" onclick="window.renderIsiShopBorder(\'Theme\', this)">🎌 Theme (500rb)</button>' +
                '<button type="button" class="shop-tier-btn" onclick="window.renderIsiShopBorder(\'Legendary\', this)">🐉 Legendary (1jt)</button>' +
                '<button type="button" class="shop-tier-btn is-season-tab" onclick="window.renderIsiShopBorder(\'Season\', this)">✨ Season (1,5jt)</button>' +
            '</div>' +
            '<div id="shop-border-list" style="display:grid; grid-template-columns:1fr; gap:12px; max-height:310px; overflow-y:auto; padding:4px;"></div>' +
        '</div>';

    let firstCard = body.firstElementChild;
    if (firstCard && firstCard.nextSibling) {
        body.insertBefore(shopContainer, firstCard.nextSibling);
    } else {
        body.appendChild(shopContainer);
    }
};

// =========================================================================
// MESIN KONTROL PENJUALAN BORDER SEASON (PAUSE / BUKA OLEH ADMIN)
// =========================================================================
window.seasonBorderSalesConfig = window.seasonBorderSalesConfig || {};
window._seasonConfigLoaded = false;

window.dapatkanCacheKeySeasonConfig = function() {
    let guru = (window.guruAktif || sessionStorage.getItem('guruTarget') || 'mahardika').trim().toLowerCase();
    return 'season_border_cfg_' + guru;
};

window.ambilSemuaBorderSeason = function() {
    return window.KATALOG_BORDER_SHOP.filter(function(item) {
        return item.tier === 'Season';
    });
};

window.apakahBorderSeasonSedangDijual = function(borderId) {
    let item = window.cariDataBorderById(borderId);
    if (!item || item.tier !== 'Season') return true;

    if (!window._seasonConfigLoaded) {
        try {
            let raw = localStorage.getItem(window.dapatkanCacheKeySeasonConfig());
            if (raw) {
                let parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    window.seasonBorderSalesConfig = Object.assign({}, parsed, window.seasonBorderSalesConfig);
                }
            }
        } catch (e) {}
    }

    if (window.seasonBorderSalesConfig && window.seasonBorderSalesConfig[borderId] === false) {
        return false;
    }
    return true;
};

window.muatKonfigBorderSeasonDariServer = function(forceRefresh, onDone) {
    let guru = (window.guruAktif || sessionStorage.getItem('guruTarget') || 'mahardika').trim().toLowerCase();
    let pathDB = 'data_guru/' + guru + '/admin_season_border_config';

    if (typeof window.bacaDataRestFirebase !== 'function') {
        if (onDone) onDone();
        return;
    }

    window.bacaDataRestFirebase(pathDB, function(val) {
        if (val && typeof val === 'object') {
            window.seasonBorderSalesConfig = val;
            try {
                localStorage.setItem(window.dapatkanCacheKeySeasonConfig(), JSON.stringify(val));
            } catch (e) {}
        }
        window._seasonConfigLoaded = true;
        if (onDone) onDone();
    }, function() {
        window._seasonConfigLoaded = true;
        if (onDone) onDone();
    }, { forceRefresh: Boolean(forceRefresh), ttlMs: forceRefresh ? 0 : 25000 });
};

window.simpanKonfigBorderSeasonKeServer = function() {
    let guru = (window.guruAktif || sessionStorage.getItem('guruTarget') || 'mahardika').trim().toLowerCase();
    let pathDB = 'data_guru/' + guru + '/admin_season_border_config';
    try {
        localStorage.setItem(window.dapatkanCacheKeySeasonConfig(), JSON.stringify(window.seasonBorderSalesConfig || {}));
    } catch (e) {}
    if (typeof window.tulisDataRestFirebase === 'function') {
        window.tulisDataRestFirebase(pathDB, window.seasonBorderSalesConfig || {}, 'PUT');
    }
};

window.toggleStatusJualBorderSeason = function(borderId) {
    let sedangDijual = window.apakahBorderSeasonSedangDijual(borderId);
    window.seasonBorderSalesConfig[borderId] = !sedangDijual;
    window._seasonConfigLoaded = true;
    window.simpanKonfigBorderSeasonKeServer();
    window.renderModalKontrolBorderSeason();
    if (window.activeShopTier === 'Season') {
        window.renderIsiShopBorder('Season');
    }
};

window.setSemuaStatusBorderSeason = function(statusAktif) {
    window.ambilSemuaBorderSeason().forEach(function(item) {
        window.seasonBorderSalesConfig[item.id] = Boolean(statusAktif);
    });
    window._seasonConfigLoaded = true;
    window.simpanKonfigBorderSeasonKeServer();
    window.renderModalKontrolBorderSeason();
    if (window.activeShopTier === 'Season') {
        window.renderIsiShopBorder('Season');
    }
};

window.bukaModalKontrolBorderSeason = function() {
    let modal = document.getElementById('modal-kontrol-border-season');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-kontrol-border-season';
        modal.className = 'modal-overlay';
        modal.onclick = function(e) {
            if (e.target === modal) window.tutupModal('modal-kontrol-border-season');
        };
        modal.innerHTML =
            '<div class="modal-box season-admin-modal-box">' +
                '<div class="modal-header season-admin-header">' +
                    '<div>' +
                        '<h3 style="margin:0;">✨ Kontrol Penjualan Border Season (1.500.000 Coin)</h3>' +
                        '<div style="font-size:11.5px; color:#A7FFF3; margin-top:2px;">Pause atau buka penjualan tiap edisi musiman. Siswa yang sudah membeli tetap bisa memakainya kapan saja.</div>' +
                    '</div>' +
                    '<button type="button" class="close-btn" onclick="window.tutupModal(\'modal-kontrol-border-season\')">✕</button>' +
                '</div>' +
                '<div class="modal-body season-admin-body">' +
                    '<div class="season-admin-topbar">' +
                        '<span id="season-admin-summary" style="font-size:12px; font-weight:800; color:#060608;">Memuat status penjualan...</span>' +
                        '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
                            '<button type="button" class="aws-quick-btn is-danger-soft" onclick="window.setSemuaStatusBorderSeason(false)">⏸️ Pause Semua</button>' +
                            '<button type="button" class="aws-quick-btn is-primary" onclick="window.setSemuaStatusBorderSeason(true)">▶️ Buka Semua</button>' +
                        '</div>' +
                    '</div>' +
                    '<div id="season-admin-list" class="season-admin-list"></div>' +
                '</div>' +
            '</div>';
        document.body.appendChild(modal);
    }

    window.bukaModal('modal-kontrol-border-season');
    window.renderModalKontrolBorderSeason();
    window.muatKonfigBorderSeasonDariServer(true, function() {
        window.renderModalKontrolBorderSeason();
    });
};

window.renderModalKontrolBorderSeason = function() {
    let listEl = document.getElementById('season-admin-list');
    let sumEl = document.getElementById('season-admin-summary');
    if (!listEl) return;

    let items = window.ambilSemuaBorderSeason();
    let aktifCount = 0;
    let html = '';

    items.forEach(function(item) {
        let isOpen = window.apakahBorderSeasonSedangDijual(item.id);
        if (isOpen) aktifCount++;

        let avatarHtml = window.buatHTMLBingkaiAvatar('', item.id, 46);
        let badgeStatus = isOpen
            ? '<span class="season-sale-pill is-open">🟢 SEDANG DIJUAL</span>'
            : '<span class="season-sale-pill is-paused">⏸️ DIJEDA (PAUSED)</span>';

        let btnToggle = isOpen
            ? '<button type="button" class="season-toggle-btn is-pause" onclick="window.toggleStatusJualBorderSeason(\'' + item.id + '\')">⏸️ Pause Penjualan</button>'
            : '<button type="button" class="season-toggle-btn is-resume" onclick="window.toggleStatusJualBorderSeason(\'' + item.id + '\')">▶️ Buka Penjualan</button>';

        html +=
            '<div class="sbd-banner-frame sbd-tier-season ' + item.classCss + '" style="padding:14px 16px; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">' +
                '<div style="display:flex; align-items:center; gap:14px; z-index:2;">' +
                    avatarHtml +
                    '<div>' +
                        '<div class="shop-card-title" style="font-weight:900; font-size:14.5px;">' + item.nama + ' ' + item.ikonKanan + '</div>' +
                        '<div class="shop-card-sub" style="font-size:11.5px; font-weight:700; margin-top:2px;">🪙 ' + item.harga.toLocaleString('id-ID') + ' Coin • Limited Edition</div>' +
                        '<div style="margin-top:5px;">' + badgeStatus + '</div>' +
                    '</div>' +
                '</div>' +
                '<div style="z-index:2; flex-shrink:0;">' + btnToggle + '</div>' +
            '</div>';
    });

    if (sumEl) {
        sumEl.innerText = '📊 Status: ' + aktifCount + ' Aktif Dijual • ' + (items.length - aktifCount) + ' Dijeda (Paused)';
    }
    listEl.innerHTML = html;
};

window.toggleBukaTutupShopProfil = function() {
    let drawer = document.getElementById('profil-shop-drawer');
    if (!drawer) return;
    if (drawer.style.display === 'none') {
        drawer.style.display = 'block';
        window.renderIsiShopBorder('Standard');
        window.muatKonfigBorderSeasonDariServer(false, function() {
            if (window.activeShopTier === 'Season') window.renderIsiShopBorder('Season');
        });
    } else {
        drawer.style.display = 'none';
    }
};

window.activeShopTier = 'Standard';
window.renderIsiShopBorder = function(tierFilter, btnEl) {
    if (tierFilter) window.activeShopTier = tierFilter;
    if (btnEl) {
        document.querySelectorAll('#shop-tier-tabs .shop-tier-btn').forEach(function(b) {
            b.classList.remove('active');
        });
        btnEl.classList.add('active');
    }

    if (window.activeShopTier === 'Season' && !window._seasonRefreshInFlight) {
        window._seasonRefreshInFlight = true;
        window.muatKonfigBorderSeasonDariServer(false, function() {
            window._seasonRefreshInFlight = false;
            if (window.activeShopTier === 'Season') window.renderIsiShopBorder('Season');
        });
    }

    let listEl = document.getElementById('shop-border-list');
    if (!listEl) return;

    let uName = sessionStorage.getItem("username");
    let lb = (typeof window.pastikanStrukturDualXPDanPet === "function")
        ? window.pastikanStrukturDualXPDanPet(uName)
        : ((window.leaderboardSiswaData && window.leaderboardSiswaData[uName]) ? window.leaderboardSiswaData[uName] : null);
    if (!lb) return;

    let owned = Array.isArray(lb.ownedBorders) ? lb.ownedBorders : (lb.ownedBorders ? Object.values(lb.ownedBorders) : []);
    let equipped = lb.equippedBorder || "";
    let namaTampil = lb.namaPanggilan || lb.namaLengkap || uName;
    let isAdminUser = (sessionStorage.getItem("statusLogin") === "admin");

    let items = window.KATALOG_BORDER_SHOP.filter(function(item) {
        return item.tier === window.activeShopTier;
    });

    let html = '';
    if (window.activeShopTier === 'Season') {
        html +=
            '<div class="season-shop-banner">' +
                '<span>✨ <b>Edisi Musiman Terbatas</b> — Hanya dijual pada momen tertentu. Border yang sudah dibeli tetap bisa dipakai selamanya!</span>' +
                (isAdminUser ? '<button type="button" onclick="window.bukaModalKontrolBorderSeason()" style="background:#060608; color:#00E1FF; border:1px solid #00E1FF; padding:4px 10px; border-radius:14px; font-size:11px; font-weight:800; cursor:pointer;">⚙️ Atur Pause</button>' : '') +
            '</div>';
    }

    items.forEach(function(item) {
        let isOwned = owned.includes(item.id);
        let isEquipped = (equipped === item.id);
        let isSeason = (item.tier === 'Season');
        let sedangDijual = isSeason ? window.apakahBorderSeasonSedangDijual(item.id) : true;
        let hargaStr = item.harga.toLocaleString('id-ID') + ' Coin';

        let btnAksi = '';
        if (isEquipped) {
            btnAksi = '<button type="button" onclick="window.lepasBorderProfil()" style="background:#64748b; color:white; border:none; padding:6px 12px; border-radius:16px; font-size:11px; font-weight:bold; cursor:pointer;">✓ Terpasang (Lepas)</button>';
        } else if (isOwned) {
            btnAksi = '<button type="button" onclick="window.pasangBorderProfil(\'' + item.id + '\')" style="background:#27ae60; color:white; border:none; padding:6px 14px; border-radius:16px; font-size:11px; font-weight:bold; cursor:pointer;">Pasang</button>';
        } else if (isSeason && !sedangDijual) {
            btnAksi = '<button type="button" disabled style="background:rgba(15,23,42,0.78); color:#cbd5e1; border:1px solid rgba(255,255,255,0.28); padding:6px 12px; border-radius:16px; font-size:11px; font-weight:800; cursor:not-allowed;">⏸️ Dijeda</button>';
        } else {
            btnAksi = '<button type="button" onclick="window.beliBorderDiShop(\'' + item.id + '\')" style="background:#0b3954; color:#f1c40f; border:1px solid #f1c40f; padding:6px 12px; border-radius:16px; font-size:11px; font-weight:800; cursor:pointer;">🪙 Beli (' + hargaStr + ')</button>';
        }

        let extraTag = '';
        if (isSeason) {
            if (isOwned && !sedangDijual) {
                extraTag = ' • <span style="color:#fef08a;">🎖️ Koleksi Terbatas Dimiliki</span>';
            } else if (!sedangDijual) {
                extraTag = ' • <span style="color:#fca5a5;">⏸️ Penjualan Dijeda</span>';
            } else {
                extraTag = ' • <span style="color:#74F9FE;">✨ Event Aktif</span>';
            }
        }

        let avatarHtml = window.buatHTMLBingkaiAvatar(lb.foto, item.id, 44);
        let tierClass = "sbd-tier-" + item.tier.toLowerCase();

        html +=
            '<div class="sbd-banner-frame ' + tierClass + ' ' + item.classCss + '" style="padding:12px 15px; display:flex; align-items:center; justify-content:space-between; gap:12px;">' +
                '<div style="display:flex; align-items:center; gap:12px; z-index:2;">' +
                    avatarHtml +
                    '<div>' +
                        '<div class="shop-card-title" style="font-weight:800; font-size:14px; color:#1e293b;">' + namaTampil + ' <span style="font-size:14px;">' + item.ikonKanan + '</span></div>' +
                        '<div class="shop-card-sub" style="font-size:11px; font-weight:700; color:#334155;">' + item.nama + ' • ' + item.tier + extraTag + '</div>' +
                    '</div>' +
                '</div>' +
                '<div style="z-index:2; flex-shrink:0;">' + btnAksi + '</div>' +
            '</div>';
    });

    listEl.innerHTML = html;
};

window.beliBorderDiShop = function(borderId) {
    let uName = sessionStorage.getItem("username");
    let cleanKey = (typeof window.normalisasiUsernameSiswa === "function")
        ? window.normalisasiUsernameSiswa(uName)
        : String(uName || "").trim().toLowerCase();
    let lb = (typeof window.pastikanStrukturDualXPDanPet === "function")
        ? window.pastikanStrukturDualXPDanPet(cleanKey)
        : (window.leaderboardSiswaData ? (window.leaderboardSiswaData[cleanKey] || window.leaderboardSiswaData[uName]) : null);
    if (!lb) return;

    let item = window.cariDataBorderById(borderId);
    if (!item) return;

    if (!Array.isArray(lb.ownedBorders)) {
        lb.ownedBorders = lb.ownedBorders ? Object.values(lb.ownedBorders) : [];
    }

    if (lb.ownedBorders.includes(borderId)) {
        window.pasangBorderProfil(borderId);
        return;
    }

    if (item.tier === 'Season' && !window.apakahBorderSeasonSedangDijual(borderId)) {
        return alert('⏸️ Penjualan border edisi Season "' + item.nama + '" sedang dijeda oleh Guru.\n\nNantikan momen event berikutnya saat penjualannya dibuka kembali!');
    }

    let saldoCoin = (typeof window.ambilCoinSiswa === "function")
        ? window.ambilCoinSiswa(cleanKey)
        : (Number(lb.coin !== undefined ? lb.coin : (lb.xpTersedia !== undefined ? lb.xpTersedia : lb.xp)) || 0);

    if (saldoCoin < item.harga) {
        let kurang = (item.harga - saldoCoin).toLocaleString('id-ID');
        return alert("⚠️ Saldo Coin kamu belum cukup untuk membeli bingkai " + item.nama + "!\n\nHarga: " + item.harga.toLocaleString('id-ID') + " Coin\nCoin kamu: " + saldoCoin.toLocaleString('id-ID') + " Coin\n(Kurang " + kurang + " Coin lagi)");
    }

    if (!confirm("Beli bingkai \"" + item.nama + "\" (" + item.tier + ") seharga " + item.harga.toLocaleString('id-ID') + " Coin?\n\nHanya Coin yang berkurang, sedangkan XP kamu di Leaderboard tetap utuh!")) {
        return;
    }

    if (typeof window.gunakanCoinSiswa === "function") {
        if (!window.gunakanCoinSiswa(item.harga, "beli_border_" + borderId, true)) return;
    } else {
        lb.coin = Math.max(0, saldoCoin - item.harga);
        lb.xpTersedia = lb.coin;
    }

    lb = (typeof window.pastikanStrukturDualXPDanPet === "function")
        ? window.pastikanStrukturDualXPDanPet(cleanKey)
        : lb;
    if (!Array.isArray(lb.ownedBorders)) {
        lb.ownedBorders = lb.ownedBorders ? Object.values(lb.ownedBorders) : [];
    }
    if (!lb.ownedBorders.includes(borderId)) {
        lb.ownedBorders.push(borderId);
    }
    lb.equippedBorder = borderId;

    if (typeof window.simpanLeaderboardSiswaKeDB === "function") {
        window.simpanLeaderboardSiswaKeDB(cleanKey, lb);
    }

    if (typeof window.catatRiwayatAktivitasSiswa === "function") {
        let sisaCoin = Number(lb.coin !== undefined ? lb.coin : lb.xpTersedia) || 0;
        window.catatRiwayatAktivitasSiswa(
            "border",
            "Beli Border: " + item.nama + " (" + item.tier + ")",
            "Harga: -" + item.harga.toLocaleString("id-ID") + " Coin | Sisa Coin: " + sisaCoin.toLocaleString("id-ID")
        );
    }

    window.bukaModalProfilSiswa();
    window.renderIsiShopBorder(window.activeShopTier);
    window.perbaruiUIHeaderProfilSiswa();
    alert("🎉 Selamat! Kamu berhasil membeli dan memasang bingkai \"" + item.nama + "\"!");
};

window.pasangBorderProfil = function(borderId) {
    let uName = sessionStorage.getItem("username");
    if (!uName || !window.leaderboardSiswaData || !window.leaderboardSiswaData[uName]) return;

    window.leaderboardSiswaData[uName].equippedBorder = borderId;
    if (typeof window.simpanLeaderboardSiswaKeDB === "function") {
        window.simpanLeaderboardSiswaKeDB(uName, window.leaderboardSiswaData[uName]);
    }
    window.bukaModalProfilSiswa();
    window.renderIsiShopBorder(window.activeShopTier);
    window.perbaruiUIHeaderProfilSiswa();
};

window.lepasBorderProfil = function() {
    let uName = sessionStorage.getItem("username");
    if (!uName || !window.leaderboardSiswaData || !window.leaderboardSiswaData[uName]) return;

    window.leaderboardSiswaData[uName].equippedBorder = "";
    if (typeof window.simpanLeaderboardSiswaKeDB === "function") {
        window.simpanLeaderboardSiswaKeDB(uName, window.leaderboardSiswaData[uName]);
    }
    window.bukaModalProfilSiswa();
    window.renderIsiShopBorder(window.activeShopTier);
    window.perbaruiUIHeaderProfilSiswa();
};

if (!window._baseBukaModalProfilSiswa) {
    window._baseBukaModalProfilSiswa = window.bukaModalProfilSiswa;
}
window.bukaModalProfilSiswa = function() {
    if (window._baseBukaModalProfilSiswa) window._baseBukaModalProfilSiswa();
    window.pastikanAreaShopDiProfilAda();
    if (typeof window.pastikanAreaStreakDanMisiDiProfilAda === "function") {
        window.pastikanAreaStreakDanMisiDiProfilAda();
    }
    if (typeof window.pastikanAreaHistoryDiProfilAda === "function") {
        window.pastikanAreaHistoryDiProfilAda();
    }

    let uName = sessionStorage.getItem("username");
    let lb = (typeof window.pastikanStrukturDualXPDanPet === "function")
        ? window.pastikanStrukturDualXPDanPet(uName)
        : ((window.leaderboardSiswaData && window.leaderboardSiswaData[uName]) ? window.leaderboardSiswaData[uName] : null);
    if (!lb) return;

    let itemBorder = window.cariDataBorderById(lb.equippedBorder);
    let modalProfil = document.getElementById('modal-profil-siswa');
    let firstCard = modalProfil ? modalProfil.querySelector('.modal-body > div:first-child') : null;

    if (firstCard) {
        firstCard.className = "";
        if (itemBorder) {
            firstCard.classList.add("sbd-banner-frame", "sbd-tier-" + itemBorder.tier.toLowerCase(), itemBorder.classCss);
        }
    }

    let imgPreview = document.getElementById('profil-img-preview');
    if (imgPreview && imgPreview.parentElement) {
        let wrapFoto = imgPreview.parentElement;
        wrapFoto.className = "av-profil-host";
        if (itemBorder) {
            wrapFoto.classList.add("av-tier-" + itemBorder.tier.toLowerCase(), itemBorder.avatarCss);
        }
    }
    if (typeof window.perbaruiTampilanSaldoXPPet === "function") {
        window.perbaruiTampilanSaldoXPPet();
    }
};

if (!window._basePerbaruiHeaderProfil) {
    window._basePerbaruiHeaderProfil = window.perbaruiUIHeaderProfilSiswa;
}
window.perbaruiUIHeaderProfilSiswa = function() {
    if (window._basePerbaruiHeaderProfil) window._basePerbaruiHeaderProfil();
    let uName = sessionStorage.getItem("username");
    let btnProfil = document.getElementById('btn-profil-utama');
    let lb = (window.leaderboardSiswaData && window.leaderboardSiswaData[uName]) ? window.leaderboardSiswaData[uName] : null;
    if (btnProfil && lb) {
        btnProfil.className = "header-profile-btn";
        let itemBorder = window.cariDataBorderById(lb.equippedBorder);
        if (itemBorder) {
            btnProfil.classList.add(itemBorder.classCss, itemBorder.avatarCss);
        }
    }
    if (typeof window.perbaruiTombolCheckinUI === "function") {
        window.perbaruiTombolCheckinUI();
    }
};

window.apakahKelasSMALeaderboard = function(namaKelas) {
    let kls = String(namaKelas || "").toUpperCase().trim();
    if (!kls || kls === "UMUM" || kls.indexOf("ADMIN") !== -1 || kls.indexOf("GURU") !== -1) return false;
    return (kls === "X" || kls === "XI" || kls === "XII" ||
            kls.indexOf("X ") === 0 || kls.indexOf("XI ") === 0 || kls.indexOf("XII ") === 0 ||
            kls.indexOf("X-") === 0 || kls.indexOf("XI-") === 0 || kls.indexOf("XII-") === 0);
};

window.adminTambahXPSiswa = function(uKey) {
    let inp = document.getElementById('inp-add-xp-' + uKey);
    if (!inp) return;
    let val = parseInt(inp.value, 10);
    if (isNaN(val) || val <= 0) return alert("⚠️ Masukkan angka XP/Coin yang valid!");
    
    if (confirm("Tambahkan +" + val + " XP & Coin ke siswa ini?")) {
        let lb = window.leaderboardSiswaData[uKey];
        if (lb) {
            let curTotal = Number(lb.xpTotal !== undefined ? lb.xpTotal : lb.xp) || 0;
            let curCoin = Number(lb.coin !== undefined ? lb.coin : (lb.xpTersedia !== undefined ? lb.xpTersedia : lb.xp)) || 0;
            
            lb.xpTotal = curTotal + val;
            lb.xp = lb.xpTotal;
            lb.coin = curCoin + val;
            lb.xpTersedia = lb.coin;

            if (typeof window.simpanLeaderboardSiswaKeDB === "function") {
                window.simpanLeaderboardSiswaKeDB(uKey, lb);
            }
            inp.value = "";
            window.renderTabelLeaderboard();
            alert("✅ Berhasil menambahkan +" + val + " XP & Coin!");
        }
    }
};

window.adminHapusFotoSiswa = function(uKey) {
    if (confirm("🗑️ Yakin ingin menghapus foto profil siswa ini? Foto akan diganti ke avatar bawaan.")) {
        let lb = window.leaderboardSiswaData[uKey];
        if (lb) {
            lb.foto = ""; 
            if (typeof window.simpanLeaderboardSiswaKeDB === "function") {
                window.simpanLeaderboardSiswaKeDB(uKey, lb);
            }
            window.renderTabelLeaderboard();
        }
    }
};

window.hitungStreakPublikSiswa = function(siswa) {
    if (!siswa || !siswa.misiHarian || typeof siswa.misiHarian !== "object") {
        return { aktif: 0, rekor: 0, frozen: false };
    }
    let m = siswa.misiHarian;
    let hariIni = (typeof window.dapatkanTanggalLokalYYYYMMDD === "function") ? window.dapatkanTanggalLokalYYYYMMDD(0) : "";
    let rawStreak = Number(m.streak) || 0;
    let rekor = Math.max(rawStreak, Number(m.bestStreak) || 0);
    if (rawStreak <= 0 || !m.lastStreakDate || !hariIni) {
        return { aktif: 0, rekor: rekor, frozen: false };
    }

    let selisih = (typeof window.hitungSelisihHariTanggal === "function")
        ? Math.max(0, window.hitungSelisihHariTanggal(m.lastStreakDate, hariIni))
        : 0;

    if (selisih > 4) {
        return { aktif: 0, rekor: rekor, frozen: false };
    }

    if (m.isFrozen) {
        let gapLogin = (m.lastLoginDate && typeof window.hitungSelisihHariTanggal === "function")
            ? Math.max(0, window.hitungSelisihHariTanggal(m.lastLoginDate, hariIni))
            : selisih;
        let totalMiss = Math.max(1, Number(m.freezeMissedDays) || 1) + Math.max(0, gapLogin - 1);
        if (gapLogin > 4 || totalMiss >= 4) {
            return { aktif: 0, rekor: rekor, frozen: false };
        }
        return { aktif: rawStreak, rekor: rekor, frozen: true };
    }

    if (selisih <= 1) return { aktif: rawStreak, rekor: rekor, frozen: false };
    return { aktif: rawStreak, rekor: rekor, frozen: true };
};

window.buatBadgeStreakLeaderboard = function(siswa) {
    let st = window.hitungStreakPublikSiswa(siswa);
    let hari = st.aktif;
    let tip = (st.frozen ? "Streak Freeze (Beku): " : "Login Streak Aktif: ") + hari + " Hari" + (st.rekor > 0 ? (" • Rekor Terbaik: " + st.rekor + " Hari") : "");

    if (st.frozen && hari >= 1) {
        return '<span class="lb-streak-pill" style="background:#e0f2fe; color:#0369a1; border:1px solid #38bdf8;" title="' + tip + '">❄️ ' + hari + ' Hari (Beku)</span>';
    }
    if (hari >= 30) {
        return '<span class="lb-streak-pill is-blue-flame" title="' + tip + '">🔥 ' + hari + ' Hari</span>';
    }
    if (hari >= 7) {
        return '<span class="lb-streak-pill is-hot-flame" title="' + tip + '">🔥 ' + hari + ' Hari</span>';
    }
    if (hari >= 1) {
        return '<span class="lb-streak-pill is-warm-flame" title="' + tip + '">🔥 ' + hari + ' Hari</span>';
    }
    return '<span class="lb-streak-pill is-zero-flame" title="' + tip + '">🔥 0 Hari</span>';
};

// Sakelar Tampilan Jumlah Soal di Leaderboard (Ubah ke true untuk menampilkan kembali)
window.TAMPILKAN_JUMLAH_SOAL_LEADERBOARD = false;

window.renderTabelLeaderboard = function() {
    let container = document.getElementById('leaderboard-list-container');
    if (!container) return;

    let elCakupan = document.getElementById('lb-filter-cakupan');
    let elSubfilter = document.getElementById('lb-select-subfilter');
    let filterType = elCakupan ? elCakupan.value : 'semua';
    let filterVal = elSubfilter ? elSubfilter.value : '';
    let currentUsername = (sessionStorage.getItem("username") || "").toLowerCase();

    let rawMap = window.leaderboardSiswaData || {};
    let filtered = [];

    Object.keys(rawMap).forEach(function(uKey) {
        if (uKey.toLowerCase() === "mahardika" || uKey.toLowerCase() === "sbd") return;
        let item = rawMap[uKey];
        if (!item) return;

        let kls = String(item.kelas || "").toUpperCase().trim();
        if (!window.apakahKelasSMALeaderboard(kls)) return;

        let entry = Object.assign({}, item, { _userKey: uKey });

        if (filterType === 'semua') {
            filtered.push(entry);
        } else if (filterType === 'angkatan') {
            let prefixTarget = String(filterVal || "").toUpperCase().trim();
            if (kls === prefixTarget || kls.indexOf(prefixTarget + " ") === 0 || kls.indexOf(prefixTarget + "-") === 0) {
                filtered.push(entry);
            }
        } else if (filterType === 'kelas' && item.kelas === filterVal) {
            filtered.push(entry);
        }
    });

    filtered.sort(function(a, b) {
        let xpA = Number(a.xpTotal !== undefined ? a.xpTotal : a.xp) || 0;
        let xpB = Number(b.xpTotal !== undefined ? b.xpTotal : b.xp) || 0;
        return xpB - xpA;
    });

    if (filtered.length === 0) {
        container.innerHTML = '<div style="text-align:center; padding:30px; color:#7f8c8d; font-style:italic;">Belum ada data ilmuwan sains untuk kategori ini.</div>';
        return;
    }

    let html = '';
    filtered.forEach(function(siswa, i) {
        let xpTotalSiswa = Number(siswa.xpTotal !== undefined ? siswa.xpTotal : siswa.xp) || 0;
        let lencana = window.kalkulasiLencanaSains(xpTotalSiswa);
        let namaAsli = (siswa.namaLengkap || "").trim();
        let namaPanggilan = (siswa.namaPanggilan || "").trim();
        let namaUtama = namaPanggilan || namaAsli;

        let htmlNamaLengkapBawah = "";
        if (namaPanggilan && namaAsli && namaPanggilan.toLowerCase() !== namaAsli.toLowerCase()) {
            htmlNamaLengkapBawah = '<div class="lb-card-subname" style="font-size:12px; font-weight:600; color:#475569; margin-top:1px; line-height:1.3;">(' + namaAsli + ')</div>';
        }

        let statSoal = siswa.statSoal || { PG: 0, PGK: 0, IS: 0, Essay: 0 };
        let totalDikerjakan = (Number(statSoal.PG) || 0) + (Number(statSoal.PGK) || 0) + (Number(statSoal.IS) || 0) + (Number(statSoal.Essay) || 0);

        let bgRank = i === 0 ? '#fef9e7' : (i === 1 ? '#f8f9fa' : (i === 2 ? '#fdf2e9' : '#ffffff'));
        let borderRank = i === 0 ? '#f1c40f' : (i === 1 ? '#bdc3c7' : (i === 2 ? '#e67e22' : '#e2e8f0'));
        let medali = i === 0 ? '🥇' : (i === 1 ? '🥈' : (i === 2 ? '🥉' : (i + 1)));

        let itemBorder = window.cariDataBorderById(siswa.equippedBorder);
        let tierClass = itemBorder ? ('sbd-tier-' + itemBorder.tier.toLowerCase()) : '';
        let classBorder = itemBorder ? ('sbd-banner-frame ' + tierClass + ' ' + itemBorder.classCss) : '';
        let styleDefault = itemBorder ? '' : ('background:' + bgRank + '; border:1px solid ' + borderRank + ';');
        let ikonOrnamen = itemBorder ? (' <span title="' + itemBorder.nama + '">' + itemBorder.ikonKanan + '</span>') : '';

        let avatarHtml = window.buatHTMLBingkaiAvatar(siswa.foto, siswa.equippedBorder, 50, lencana.warna);

        let uKeySafe = String(siswa._userKey || "").replace(/'/g, "\\'");
        let isSelf = (uKeySafe.toLowerCase() === currentUsername);
        let isAdminViewer = (sessionStorage.getItem("statusLogin") === "admin") || (typeof window.isAdminSession === "function" && window.isAdminSession());

        let lastActMs = Number(siswa.lastActive) || 0;
        let isCurrentlyOnline = isSelf || (Boolean(siswa.isOnline) && (Date.now() - lastActMs < 180000));

        let badgeOnlinePublicHtml = isCurrentlyOnline
            ? '<span style="display:inline-flex; align-items:center; gap:4px; background:#dcfce7; color:#15803d; border:1px solid #86efac; padding:1px 8px; border-radius:12px; font-size:10px; font-weight:800;">🟢 Online</span>'
            : '<span style="display:inline-flex; align-items:center; gap:4px; background:#f1f5f9; color:#64748b; border:1px solid #cbd5e1; padding:1px 8px; border-radius:12px; font-size:10px; font-weight:700;">⚪ Offline</span>';

        let badgeStreakPublicHtml = window.buatBadgeStreakLeaderboard(siswa);

        let infoLoginAdminHtml = '';
        let adminToolsHtml = '';

        if (isAdminViewer) {
            let waktuTerakhir = siswa.waktuLoginTerakhir || siswa.loginTerakhir || "Belum tercatat";
            if (lastActMs > 0) {
                let d = new Date(lastActMs);
                waktuTerakhir = String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
            }

            if (isCurrentlyOnline) {
                infoLoginAdminHtml = '<div style="font-size:10px; font-weight:800; color:#16a34a; background:#f0fdf4; border:1px solid #bbf7d0; padding:2px 8px; border-radius:8px; white-space:nowrap;">🟢 Sedang Aktif di Web</div>';
            } else {
                infoLoginAdminHtml = '<div style="font-size:10px; font-weight:700; color:#475569; background:rgba(255,255,255,0.85); border:1px solid #cbd5e1; padding:2px 8px; border-radius:8px; white-space:nowrap;">🕒 Login: ' + waktuTerakhir + '</div>';
            }

            adminToolsHtml =
                '<div style="position:absolute; top:12px; right:12px; display:flex; gap:6px; align-items:center; z-index:10; background:rgba(255,255,255,0.92); padding:4px; border-radius:6px; box-shadow:0 2px 4px rgba(0,0,0,0.08);">' +
                    '<input type="number" id="inp-add-xp-' + uKeySafe + '" placeholder="+XP/Coin" style="width:75px; font-size:10px; padding:4px 6px; border:1px solid #cbd5e1; border-radius:4px; font-family:\'Poppins\', sans-serif; font-weight:bold; outline:none;">' +
                    '<button type="button" onclick="window.adminTambahXPSiswa(\'' + uKeySafe + '\')" style="background:#27ae60; color:white; border:none; padding:4px 8px; border-radius:4px; font-size:10px; font-weight:bold; cursor:pointer; transition:0.2s;" onmouseover="this.style.background=\'#219653\'" onmouseout="this.style.background=\'#27ae60\'">➕ Tambah</button>' +
                    '<button type="button" onclick="window.adminHapusFotoSiswa(\'' + uKeySafe + '\')" style="background:#e74c3c; color:white; border:none; padding:4px 8px; border-radius:4px; font-size:10px; font-weight:bold; cursor:pointer; transition:0.2s;" onmouseover="this.style.background=\'#c0392b\'" onmouseout="this.style.background=\'#e74c3c\'">🗑️ Foto</button>' +
                '</div>';
        }

        let btnVisitHtml = (!isSelf && uKeySafe)
            ? '<button type="button" class="lb-visit-btn" onclick="window.tutupModal(\'modal-leaderboard\'); window.kunjungiHabitatSiswaLain(\'' + uKeySafe + '\');" title="Kunjungi Habitat ' + namaUtama + '">🏡 Visit</button>'
            : '';

        html +=
        '<div class="' + classBorder + '" style="display:flex; align-items:flex-start; gap:12px; ' + styleDefault + ' padding:14px 15px; border-radius:12px; position:relative;">' +
            adminToolsHtml +
            '<div style="display:flex; align-items:center; gap:10px; flex-shrink:0; z-index:2; margin-top:2px;">' +
                '<div class="lb-card-rank" style="font-size:20px; font-weight:900; color:' + (i < 3 ? '#d35400' : '#64748b') + '; width:24px; text-align:center;">' + medali + '</div>' +
                avatarHtml +
            '</div>' +
            '<div style="flex:1; min-width:0; z-index:2; display:flex; flex-direction:column; gap:4px;">' +
                '<div class="lb-card-name" style="font-weight:800; font-size:15px; color:#1e293b; line-height:1.25; word-break:break-word;">' +
                    namaUtama + ikonOrnamen +
                    htmlNamaLengkapBawah +
                '</div>' +
                '<div style="font-size:11px; color:#475569; display:flex; align-items:center; flex-wrap:wrap; gap:5px;">' +
                    '<span style="background:' + lencana.bg + '; color:' + lencana.warna + '; border:1px solid ' + lencana.border + '; padding:1px 7px; border-radius:10px; font-weight:bold;">' + lencana.ikon + ' ' + lencana.nama + '</span>' +
                    '<span class="lb-card-meta-txt">• <b>' + siswa.kelas + '</b></span>' +
                    badgeOnlinePublicHtml +
                    badgeStreakPublicHtml +
                '</div>' +
                '<div style="display:flex; align-items:flex-end; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-top:4px; padding-top:6px; border-top:1px dashed rgba(100,116,139,0.28);">' +
                    '<div style="display:flex; align-items:baseline; gap:8px; flex-wrap:wrap;">' +
                        '<span class="lb-card-xp" style="font-size:20px; font-weight:900; color:#0b3954; font-family:\'Bebas Neue\', sans-serif; letter-spacing:0.5px;">' + xpTotalSiswa.toLocaleString('id-ID') + ' XP</span>' +
                        (window.TAMPILKAN_JUMLAH_SOAL_LEADERBOARD
                            ? '<span class="lb-card-soal" style="font-size:11px; color:#475569; font-weight:bold;">📝 ' + totalDikerjakan + ' Soal Selesai</span>'
                            : '') +
                    '</div>' +
                    '<div style="display:flex; flex-direction:column; align-items:flex-end; gap:5px;">' +
                        infoLoginAdminHtml +
                        btnVisitHtml +
                    '</div>' +
                '</div>' +
            '</div>' +
        '</div>';
    });
    container.innerHTML = html;
};

// =========================================================================
// 2. JEMBATAN SINKRONISASI DUAL-XP, COIN BELANJA, & PENGAMAN ANTI-MACRO
// =========================================================================
window.normalisasiUsernameSiswa = function(rawUsername) {
    let u = String(rawUsername || sessionStorage.getItem("username") || "").trim();
    if (!u) return "";
    return (typeof window.sanitasiKeyRekapFirebase === "function")
        ? window.sanitasiKeyRekapFirebase(u).toLowerCase()
        : u.toLowerCase();
};

window.sinkronkanObjekDualXPDanCoin = function(uName, izinkanBuatSementara) {
    let rawU = String(uName || sessionStorage.getItem("username") || "").trim();
    let cleanKey = window.normalisasiUsernameSiswa(rawU);
    if (!cleanKey) return null;

    if (!window.leaderboardSiswaData) window.leaderboardSiswaData = {};
    let lb = window.leaderboardSiswaData[cleanKey] || window.leaderboardSiswaData[rawU] || window.leaderboardSiswaData[rawU.toLowerCase()];

    if (!lb) {
        if (!window.leaderboardLoaded && !izinkanBuatSementara) return null;
        let akun = (window.akunSiswaData && (window.akunSiswaData[cleanKey] || window.akunSiswaData[rawU] || window.akunSiswaData[rawU.toLowerCase()])) || {};
        lb = {
            kelas: akun.kelas || "Umum",
            namaLengkap: akun.namaLengkap || rawU || cleanKey,
            xp: 0,
            xpTotal: 0,
            coin: 0,
            xpTersedia: 0,
            coinInitialized: true,
            _createdBeforeLoad: !window.leaderboardLoaded,
            statSoal: { PG: 0, PGK: 0, IS: 0, Essay: 0 }
        };
    }

    let totalXP = Math.max(Number(lb.xpTotal) || 0, Number(lb.xp) || 0);
    lb.xpTotal = totalXP;
    lb.xp = totalXP;

    if (lb.coin !== undefined && lb.coin !== null && !isNaN(Number(lb.coin))) {
        lb.coin = Math.max(0, Number(lb.coin));
    } else if (lb.xpTersedia !== undefined && lb.xpTersedia !== null && !isNaN(Number(lb.xpTersedia))) {
        lb.coin = Math.max(0, Number(lb.xpTersedia));
    } else if (!lb.coinInitialized) {
        lb.coin = totalXP;
    } else {
        lb.coin = 0;
    }
    lb.xpTersedia = lb.coin;
    lb.coinInitialized = true;

    if (!lb.statSoal) lb.statSoal = { PG: 0, PGK: 0, IS: 0, Essay: 0 };

    window.leaderboardSiswaData[cleanKey] = lb;
    if (rawU) window.leaderboardSiswaData[rawU] = lb;
    if (rawU.toLowerCase()) window.leaderboardSiswaData[rawU.toLowerCase()] = lb;

    return lb;
};

window.ambilCoinSiswa = function(uName) {
    let lb = window.sinkronkanObjekDualXPDanCoin(uName);
    return lb ? lb.coin : 0;
};

window.gunakanCoinSiswa = function(hargaCoin, keperluan, skipSave) {
    let rawU = sessionStorage.getItem("username") || "";
    let cleanKey = window.normalisasiUsernameSiswa(rawU);
    if (!cleanKey) return false;

    let biaya = Math.max(0, Number(hargaCoin) || 0);
    let lb = window.sinkronkanObjekDualXPDanCoin(cleanKey);
    if (!lb || lb.coin < biaya) return false;

    lb.coin = Math.max(0, lb.coin - biaya);
    lb.xpTersedia = lb.coin;

    if (String(keperluan || "").indexOf("beli_border") !== 0 && typeof window.catatProgresMisiHarian === "function") {
        window.catatProgresMisiHarian("shop_myworld", 1, true);
    }

    if (!skipSave && typeof window.simpanLeaderboardSiswaKeDB === "function") {
        window.simpanLeaderboardSiswaKeDB(cleanKey, lb);
    }
    if (typeof window.perbaruiTampilanSaldoXPPet === "function") {
        window.perbaruiTampilanSaldoXPPet();
    }
    if (typeof window.perbaruiUIHeaderProfilSiswa === "function") {
        window.perbaruiUIHeaderProfilSiswa();
    }
    return true;
};

window.masterTambahXPSiswa = function(jumlahPoin, sumber, rincianSoalArr) {
    let stat = sessionStorage.getItem("statusLogin");
    let rawU = sessionStorage.getItem("username") || "";
    let cleanKey = window.normalisasiUsernameSiswa(rawU);

    if (stat !== "siswa" || !cleanKey || cleanKey === "sbd" || cleanKey === "tamu" || cleanKey === "mahardika") return;

    let poin = Math.max(0, Number(jumlahPoin) || 0);

    if (sumber === "latihan" && Array.isArray(rincianSoalArr) && rincianSoalArr.length > 0) {
        let hitungSoal = 0;
        rincianSoalArr.forEach(function(item) {
            if (item && item.sudahBenar) {
                hitungSoal += (typeof window.dapatkanPoinXPPerSoal === "function") ? window.dapatkanPoinXPPerSoal(item.type) : 10;
            }
        });
        if (hitungSoal > 0) poin = hitungSoal;
    }

    if (poin <= 0) return;

    let lb = window.sinkronkanObjekDualXPDanCoin(cleanKey, true);
    if (!lb) return;

    if (!window.leaderboardLoaded || lb._createdBeforeLoad) {
        lb._pendingXPDelta = (Number(lb._pendingXPDelta) || 0) + poin;
        lb._pendingCoinDelta = (Number(lb._pendingCoinDelta) || 0) + poin;
    }

    lb.xpTotal = (Number(lb.xpTotal) || 0) + poin;
    lb.xp = lb.xpTotal;
    lb.coin = (Number(lb.coin) || 0) + poin;
    lb.xpTersedia = lb.coin;

    let jmlSoalBenarBaru = 0;
    if (Array.isArray(rincianSoalArr)) {
        rincianSoalArr.forEach(function(item) {
            if (!item || !item.sudahBenar) return;
            jmlSoalBenarBaru++;
            let t = String(item.type || "PG").toUpperCase();
            if (t === "MC" || t === "PG") lb.statSoal.PG = (Number(lb.statSoal.PG) || 0) + 1;
            else if (t === "PGK") lb.statSoal.PGK = (Number(lb.statSoal.PGK) || 0) + 1;
            else if (t === "IS" || t === "SHORT_ANSWER" || t === "ISIAN") lb.statSoal.IS = (Number(lb.statSoal.IS) || 0) + 1;
            else if (t === "ESSAY" || t === "ESAI") lb.statSoal.Essay = (Number(lb.statSoal.Essay) || 0) + 1;
        });
    }

    if (typeof window.catatProgresMisiHarian === "function") {
        if (sumber === "checkin_harian") {
            window.catatProgresMisiHarian("checkin", 1, true);
        }
        if (jmlSoalBenarBaru > 0 && String(sumber || "").indexOf("misi_harian") === -1 && String(sumber || "").indexOf("streak_milestone") === -1) {
            window.catatProgresMisiHarian("soal", jmlSoalBenarBaru, true);
            if (typeof window.tambahProgresCairkanStreakFreeze === "function") {
                window.tambahProgresCairkanStreakFreeze(jmlSoalBenarBaru, true);
            }
            if (typeof window.catatProgresEventCoinSoal === "function") {
                window.catatProgresEventCoinSoal(jmlSoalBenarBaru, true);
            }
        }
    }

    if (typeof window.simpanLeaderboardSiswaKeDB === "function") {
        window.simpanLeaderboardSiswaKeDB(cleanKey, lb);
    }
    if (typeof window.perbaruiUIHeaderProfilSiswa === "function") {
        window.perbaruiUIHeaderProfilSiswa();
    }
    if (typeof window.perbaruiTampilanSaldoXPPet === "function") {
        window.perbaruiTampilanSaldoXPPet();
    }
    if (typeof window.perbaruiBadgeTombolMisiHarian === "function") {
        window.perbaruiBadgeTombolMisiHarian();
    }
};

window.tambahXPSiswa = window.masterTambahXPSiswa;

window.pasangKunciSinkronisasiPet = function() {
    window.tambahXPSiswa = window.masterTambahXPSiswa;
    if (typeof window.pastikanStrukturDualXPDanPet === "function" && !window.pastikanStrukturDualXPDanPet._isWrappedSafe) {
        let origPetStruct = window.pastikanStrukturDualXPDanPet;
        let wrappedFn = function(uName) {
            let lbAwal = window.sinkronkanObjekDualXPDanCoin(uName);
            let backupXP = lbAwal ? lbAwal.xpTotal : 0;
            let backupCoin = lbAwal ? lbAwal.coin : 0;

            let res = origPetStruct(window.normalisasiUsernameSiswa(uName) || uName);
            let lbAkhir = window.sinkronkanObjekDualXPDanCoin(uName) || res;

            if (lbAkhir) {
                if (backupXP > lbAkhir.xpTotal) {
                    lbAkhir.xpTotal = backupXP;
                    lbAkhir.xp = backupXP;
                }
                if (backupCoin > lbAkhir.coin) {
                    lbAkhir.coin = backupCoin;
                    lbAkhir.xpTersedia = backupCoin;
                }
            }
            return lbAkhir;
        };
        wrappedFn._isWrappedSafe = true;
        window.pastikanStrukturDualXPDanPet = wrappedFn;
    } else if (typeof window.pastikanStrukturDualXPDanPet !== "function") {
        window.pastikanStrukturDualXPDanPet = window.sinkronkanObjekDualXPDanCoin;
    }
};

document.addEventListener("DOMContentLoaded", window.pasangKunciSinkronisasiPet);
window.addEventListener("load", window.pasangKunciSinkronisasiPet);

window.tampilkanBadgeHadiahKuis = function(anchorEl, teksHadiah) {
    let toast = document.createElement("div");
    toast.style.cssText = "position:fixed; bottom:85px; right:24px; background:linear-gradient(135deg, #0b3954, #16a085); color:#ffffff; border:2px solid #f1c40f; padding:10px 18px; border-radius:30px; font-family:'Poppins',sans-serif; font-size:13px; font-weight:800; box-shadow:0 8px 25px rgba(0,0,0,0.28); z-index:1000095; transition:all 0.4s ease;";
    toast.innerHTML = teksHadiah;
    document.body.appendChild(toast);
    setTimeout(function() {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(15px)";
        setTimeout(function() { if (toast.parentNode) toast.remove(); }, 400);
    }, 2400);
};

// SISTEM KEAMANAN ANTI-MACRO & WAJIB JEDA MINIMAL 2 DETIK ANTAR JAWABAN
window.antiMacroGuard = {
    lastClickTime: 0,
    intervals: [],
    fastClickStrikes: 0,
    macroFlagged: false,
    isLockedChallenge: false,
    inSameClickTick: false,
    lastEventRef: null
};

window.resetAntiMacroSession = function() {
    window.antiMacroGuard = {
        lastClickTime: 0,
        intervals: [],
        fastClickStrikes: 0,
        macroFlagged: false,
        isLockedChallenge: false,
        inSameClickTick: false,
        lastEventRef: null
    };
};

window.verifikasiKlikManusiaAsli = function(evt, minBacaMs) {
    if (sessionStorage.getItem("statusLogin") === "admin") return true;
    if (window.isStrictUjianActive) return true;
    if (evt && evt.target && evt.target.closest && evt.target.closest("#ujian-strict-room")) {
        if (!window.sesiLatihanSiswa) return true;
    }

    let guard = window.antiMacroGuard;

    // Cegah double-check pada 1 klik yang sama (antara capture listener & onclick tombol)
    if (guard.inSameClickTick || (evt && guard.lastEventRef === evt)) {
        return true;
    }

    // Pengaman: buka kunci otomatis jika modal verifikasi sudah tidak ada di layar
    if (guard.isLockedChallenge) {
        if (!document.getElementById("modal-anti-macro-challenge")) {
            guard.isLockedChallenge = false;
            guard.fastClickStrikes = 0;
        } else {
            return false;
        }
    }

    if (evt && evt.isTrusted === false) {
        guard.macroFlagged = true;
        window.munculkanChallengeAntiMacro("Terdeteksi eksekusi script/macro otomatis pada browser!");
        return false;
    }

    let batasMin = Math.max(2000, Number(minBacaMs) || 2000);
    let now = Date.now();
    let selisih = guard.lastClickTime ? (now - guard.lastClickTime) : 99999;

    if (selisih < batasMin) {
        guard.fastClickStrikes++;
        let sisaDetik = ((batasMin - selisih) / 1000).toFixed(1);
        window.tampilkanBadgeHadiahKuis(null, "⏳ Tahan! Minimal jeda menjawab 2 detik (Tunggu " + sisaDetik + " dtk). Baca soal dengan teliti!");

        if (guard.fastClickStrikes >= 3) {
            guard.macroFlagged = true;
            window.munculkanChallengeAntiMacro("Kamu menekan jawaban secara membabi buta tanpa jeda (< 2 detik/soal)! Baca dan pahami soal sebelum menjawab.");
        }
        return false;
    }

    guard.lastClickTime = now;
    guard.lastEventRef = evt || null;
    guard.inSameClickTick = true;
    setTimeout(function() {
        guard.inSameClickTick = false;
        guard.lastEventRef = null;
    }, 0);

    guard.fastClickStrikes = Math.max(0, guard.fastClickStrikes - 1);

    if (selisih < 30000) {
        guard.intervals.push(selisih);
        if (guard.intervals.length > 10) guard.intervals.shift();
        if (guard.intervals.length >= 8) {
            let avg = guard.intervals.reduce(function(a, b) { return a + b; }, 0) / guard.intervals.length;
            let variance = guard.intervals.reduce(function(a, b) { return a + Math.pow(b - avg, 2); }, 0) / guard.intervals.length;
            if (Math.sqrt(variance) < 45) {
                guard.macroFlagged = true;
                window.munculkanChallengeAntiMacro("Pola ketukan terdeteksi memiliki jeda waktu konstan seperti Macro Otomatis!");
                return false;
            }
        }
    }
    return true;
};

document.addEventListener("click", function(e) {
    if (sessionStorage.getItem("statusLogin") === "admin") return;
    if (window.isStrictUjianActive) return;
    if (!e.target || !e.target.closest) return;

    let btnOpsi = e.target.closest(".quiz-option-btn, .cf-opt");
    if (!btnOpsi || btnOpsi.disabled) return;

    // Jangan tahan klik centang multi-pilihan PGK sebelum tombol "Kunci Jawaban" ditekan
    if (btnOpsi.tagName === "LABEL" && btnOpsi.querySelector('input[type="checkbox"]')) return;
    let ocAttr = String(btnOpsi.getAttribute("onclick") || "");
    if (ocAttr.indexOf("ToggleLatihanPGK") !== -1 || ocAttr.indexOf("ToggleUjianPGK") !== -1 || ocAttr.indexOf("PilihUjianPG") !== -1) return;

    if (!window.verifikasiKlikManusiaAsli(e, 2000)) {
        e.stopImmediatePropagation();
        e.preventDefault();
        return false;
    }
    if (window.sesiLatihanSiswa) {
        window.sesiLatihanSiswa._humanClicks = (window.sesiLatihanSiswa._humanClicks || 0) + 1;
    }
}, true);

window.munculkanChallengeAntiMacro = function(alasan) {
    let guard = window.antiMacroGuard;
    guard.isLockedChallenge = true;

    let old = document.getElementById("modal-anti-macro-challenge");
    if (old) old.remove();

    let kodeAcak = String(Math.floor(1000 + Math.random() * 9000));
    let posTombol = Math.floor(Math.random() * 3);

    let modal = document.createElement("div");
    modal.id = "modal-anti-macro-challenge";
    modal.className = "modal-overlay";
    modal.style.display = "flex";
    modal.style.zIndex = "10000999";

    modal.innerHTML =
        '<div class="modal-box" style="width:430px; max-width:92vw; text-align:center; border:3px solid #e74c3c; border-radius:16px; overflow:hidden;">' +
            '<div class="modal-header" style="background:#c0392b; color:white; padding:14px 18px;">' +
                '<h3 style="margin:0; font-size:16px;">🛡️ Peringatan Kecepatan & Anti-Macro</h3>' +
            '</div>' +
            '<div class="modal-body" style="padding:20px; background:#fff;">' +
                '<div style="font-size:44px; margin-bottom:8px;">⏳🚫</div>' +
                '<p style="font-size:13px; color:#c0392b; font-weight:800; margin:0 0 10px 0;">' + alasan + '</p>' +
                '<p style="font-size:12px; color:#475569; margin:0 0 14px 0; line-height:1.5;">Ketik 4 angka di bawah ini untuk membuka kunci soal:</p>' +
                '<div style="font-size:28px; font-weight:900; letter-spacing:8px; background:#f1f5f9; color:#0b3954; padding:10px; border-radius:10px; border:2px dashed #94a3b8; margin-bottom:12px; user-select:none;">' + kodeAcak + '</div>' +
                '<input type="text" id="input-verif-antimacro" class="input-box" placeholder="Ketik 4 angka di atas..." style="text-align:center; font-size:18px; font-weight:900; margin-bottom:12px;">' +
                '<div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px;">' +
                    (posTombol === 0 ? '<button type="button" id="btn-lolos-antimacro" class="btn-action" style="background:#27ae60;">Verifikasi</button>' : '<button type="button" class="btn-action" style="background:#94a3b8;">Batal</button>') +
                    (posTombol === 1 ? '<button type="button" id="btn-lolos-antimacro" class="btn-action" style="background:#27ae60;">Verifikasi</button>' : '<button type="button" class="btn-action" style="background:#94a3b8;">Reset</button>') +
                    (posTombol === 2 ? '<button type="button" id="btn-lolos-antimacro" class="btn-action" style="background:#27ae60;">Verifikasi</button>' : '<button type="button" class="btn-action" style="background:#94a3b8;">Tutup</button>') +
                '</div>' +
            '</div>' +
        '</div>';

    document.body.appendChild(modal);

    document.getElementById("btn-lolos-antimacro").onclick = function(e) {
        if (e && e.isTrusted === false) return;
        let val = (document.getElementById("input-verif-antimacro").value || "").trim();
        if (val !== kodeAcak) {
            window.tampilkanCustomDialog("alert", "⚠️ Kode verifikasi salah! Ketik 4 angka yang tampil di layar.", null, null);
            return;
        }
        guard.isLockedChallenge = false;
        guard.fastClickStrikes = 0;
        guard.intervals = [];
        guard.lastClickTime = Date.now();
        modal.remove();
    };
};

// =========================================================================
// 3. FILTER NOTIFIKASI LONCENG SISWA & TERBIT NOTIFIKASI ADMIN
// =========================================================================
window.ackNotifSesiIni = new Set();

window.bacaTargetNotifikasi = function(notif) {
    if (!notif) return "Semua";
    return String(notif.targetKelas || notif.target || notif.kelas || notif.untuk || "Semua").trim();
};

window.apakahNotifCocokUntukSiswa = function(notif, kelasSiswa, isAdmin) {
    if (!notif) return false;
    if (isAdmin) return true;

    let rawTarget = window.bacaTargetNotifikasi(notif);
    let cleanTarget = rawTarget.replace(/^🏫\s*/, "").replace(/^kelas\s+/i, "").trim().toUpperCase();
    let kls = String(kelasSiswa || "").replace(/^kelas\s+/i, "").trim().toUpperCase();

    if (cleanTarget === "SEMUA" || cleanTarget === "SEMUA KELAS & ANGKATAN" || cleanTarget === "UMUM") {
        return true;
    }
    if (!kls || kls === "UMUM" || kls === "TAMU") {
        return false;
    }
    if (cleanTarget === "ANGKATAN_X" || cleanTarget === "ANGKATAN KELAS X" || cleanTarget === "X") {
        return kls === "X" || kls.indexOf("X ") === 0 || kls.indexOf("X-") === 0 || kls.indexOf("10") === 0;
    }
    if (cleanTarget === "ANGKATAN_XI" || cleanTarget === "ANGKATAN KELAS XI" || cleanTarget === "XI") {
        return kls === "XI" || kls.indexOf("XI ") === 0 || kls.indexOf("XI-") === 0 || kls.indexOf("11") === 0;
    }
    if (cleanTarget === "ANGKATAN_XII" || cleanTarget === "ANGKATAN KELAS XII" || cleanTarget === "XII") {
        return kls === "XII" || kls.indexOf("XII ") === 0 || kls.indexOf("XII-") === 0 || kls.indexOf("12") === 0;
    }

    return cleanTarget === kls;
};

window.ambilDaftarNotifSiswaAktif = function() {
    let stat = sessionStorage.getItem("statusLogin");
    let uName = (sessionStorage.getItem("username") || "").toLowerCase();
    let isAdmin = (stat === "admin" || (typeof window.isAdminSession === "function" && window.isAdminSession()));
    let kelasSiswa = "";

    if (stat === "siswa" && uName) {
        if (window.akunSiswaData && window.akunSiswaData[uName] && window.akunSiswaData[uName].kelas) {
            kelasSiswa = window.akunSiswaData[uName].kelas;
        } else if (window.leaderboardSiswaData && window.leaderboardSiswaData[uName] && window.leaderboardSiswaData[uName].kelas) {
            kelasSiswa = window.leaderboardSiswaData[uName].kelas;
        }
    }

    let rawList = Array.isArray(window.adminNotifikasiData) ? window.adminNotifikasiData : Object.values(window.adminNotifikasiData || {});
    return rawList.filter(function(n) {
        return window.apakahNotifCocokUntukSiswa(n, kelasSiswa, isAdmin);
    });
};

window.perbaruiSinarTombolNotifikasi = function() {
    let btnNotif = document.getElementById("btn-header-notif");
    let badgeNotif = document.getElementById("badge-header-notif");
    if (!btnNotif) return;

    let isAdmin = (sessionStorage.getItem("statusLogin") === "admin") ||
                  (typeof window.isAdminSession === "function" && window.isAdminSession()) ||
                  document.body.classList.contains("mode-edit-aktif");

    if (isAdmin) {
        btnNotif.classList.remove("notif-glow-active");
        if (badgeNotif) badgeNotif.style.display = "none";
        return;
    }

    let daftar = window.ambilDaftarNotifSiswaAktif();
    let belumDiOke = daftar.filter(function(n, idx) {
        let nId = n.id || ("notif_" + (n.judul || "") + "_" + idx);
        return !window.ackNotifSesiIni.has(nId);
    });

    if (badgeNotif) {
        if (belumDiOke.length > 0) {
            badgeNotif.style.display = "inline-block";
            badgeNotif.innerText = String(belumDiOke.length);
        } else {
            badgeNotif.style.display = "none";
        }
    }

    if (belumDiOke.length > 0) {
        btnNotif.classList.add("notif-glow-active");
    } else {
        btnNotif.classList.remove("notif-glow-active");
    }
};

window.klikOkeSatuNotifikasi = function(notifId, btnEl) {
    window.ackNotifSesiIni.add(notifId);
    if (btnEl) {
        btnEl.innerText = "✓ Sip";
        btnEl.className = "btn-notif-ack-sip";
        btnEl.disabled = true;
        btnEl.onclick = null;
    }
    window.perbaruiSinarTombolNotifikasi();
};

window.bukaModalNotifikasiSiswa = function() {
    window.bukaModal("modal-notifikasi-siswa");
    let cont = document.getElementById("list-notifikasi-siswa-container");
    if (!cont) return;

    let daftar = window.ambilDaftarNotifSiswaAktif().slice().reverse();
    if (daftar.length === 0) {
        cont.innerHTML = '<div style="text-align:center; padding:30px; color:#64748b; font-weight:700;">🔔 Belum ada pengumuman atau tugas baru untuk kelasmu.</div>';
        window.perbaruiSinarTombolNotifikasi();
        return;
    }

    let labelTargetMap = {
        "Semua": "🌍 Semua Kelas & Angkatan",
        "ANGKATAN_X": "🎓 Angkatan Kelas X",
        "ANGKATAN_XI": "🎓 Angkatan Kelas XI",
        "ANGKATAN_XII": "🎓 Angkatan Kelas XII"
    };

    let html = "";
    daftar.forEach(function(n, idx) {
        let nId = n.id || ("notif_" + (n.judul || "") + "_" + idx);
        let sudahSip = window.ackNotifSesiIni.has(nId);
        let targetRaw = window.bacaTargetNotifikasi(n);
        let labelTarget = labelTargetMap[targetRaw] || ("🏫 Kelas " + targetRaw.replace(/^kelas\s+/i, ""));
        let safeId = String(nId).replace(/'/g, "\\'");

        let btnAckHtml = sudahSip
            ? '<button type="button" class="btn-notif-ack-sip" disabled>✓ Sip</button>'
            : '<button type="button" class="btn-notif-ack-oke" onclick="window.klikOkeSatuNotifikasi(\'' + safeId + '\', this)">Oke</button>';

        html +=
            '<div style="background:white; border:2px solid ' + (sudahSip ? '#e2e8f0' : '#f39c12') + '; border-left:5px solid ' + (sudahSip ? '#94a3b8' : '#e67e22') + '; border-radius:12px; padding:14px 16px; display:flex; justify-content:space-between; align-items:center; gap:14px; box-shadow:0 4px 12px rgba(0,0,0,0.04);">' +
                '<div style="flex:1; min-width:0;">' +
                    '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">' +
                        '<span style="background:#eaf2f8; color:#2980b9; font-size:10px; font-weight:800; padding:2px 8px; border-radius:10px;">' + labelTarget + '</span>' +
                        '<span style="font-size:11px; color:#94a3b8; font-weight:600;">' + (n.waktu || n.tanggal || "") + '</span>' +
                    '</div>' +
                    '<h4 style="margin:0 0 6px 0; color:#0b3954; font-size:15px;">' + (n.judul || "Pengumuman") + '</h4>' +
                    '<div style="font-size:13px; color:#334155; line-height:1.5; word-break:break-word;">' + (n.html || n.isi || "") + '</div>' +
                '</div>' +
                '<div style="flex-shrink:0;">' +
                    btnAckHtml +
                '</div>' +
            '</div>';
    });

    cont.innerHTML = html;
};

window.isiOpsiTargetNotifAdminLengkap = function() {
    let sel = document.getElementById("notif-admin-target-kelas");
    if (!sel) return;
    let prev = sel.value || "Semua";

    let html =
        '<option value="Semua">📢 Semua Kelas & Angkatan</option>' +
        '<option value="ANGKATAN_X">🎓 Angkatan Kelas X (Semua Kelas X)</option>' +
        '<option value="ANGKATAN_XI">🎓 Angkatan Kelas XI (Semua Kelas XI)</option>' +
        '<option value="ANGKATAN_XII">🎓 Angkatan Kelas XII (Semua Kelas XII)</option>';

    Object.keys(window.adminData || {}).sort().forEach(function(kls) {
        let labelBersih = kls.replace(/^kelas\s+/i, "");
        html += '<option value="' + kls + '">🏫 Kelas ' + labelBersih + '</option>';
    });

    sel.innerHTML = html;
    if (prev) sel.value = prev;
};

window.kirimNotifikasiAdminKeSiswa = function() {
    let selTarget = document.getElementById("notif-admin-target-kelas");
    let inpJudul = document.getElementById("notif-admin-judul");
    let editor = document.getElementById("notif-admin-editor");
    if (!selTarget || !inpJudul || !editor) return;

    let targetVal = selTarget.value || "Semua";
    let judulVal = inpJudul.value.trim();
    let htmlVal = editor.innerHTML.trim();

    if (!judulVal) return window.tampilkanCustomDialog("alert", "⚠️ Judul notifikasi wajib diisi!", null, null);

    let now = new Date();
    let waktuStr = String(now.getDate()).padStart(2, "0") + "/" + String(now.getMonth() + 1).padStart(2, "0") + "/" + now.getFullYear() + " " + String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");

    if (!Array.isArray(window.adminNotifikasiData)) {
        window.adminNotifikasiData = Object.values(window.adminNotifikasiData || {});
    }

    window.adminNotifikasiData.push({
        id: "notif_" + Date.now(),
        target: targetVal,
        kelas: targetVal,
        targetKelas: targetVal,
        judul: judulVal,
        html: htmlVal,
        isi: htmlVal,
        waktu: waktuStr
    });

    inpJudul.value = "";
    editor.innerHTML = "";

    if (typeof window.simpanNotifikasiAdminKeDB === "function") window.simpanNotifikasiAdminKeDB();
    if (typeof window.renderDaftarNotifAdmin === "function") window.renderDaftarNotifAdmin();
    window.tampilkanCustomDialog("alert", "✅ Notifikasi berhasil diterbitkan untuk: " + targetVal, null, null);
};

if (!window._baseRenderDaftarNotifAdmin) {
    window._baseRenderDaftarNotifAdmin = window.renderDaftarNotifAdmin;
}
window.renderDaftarNotifAdmin = function() {
    if (window._baseRenderDaftarNotifAdmin) window._baseRenderDaftarNotifAdmin();
    window.isiOpsiTargetNotifAdminLengkap();
    window.perbaruiSinarTombolNotifikasi();
};

if (!window._baseHitungBadgeNotif) {
    window._baseHitungBadgeNotif = window.hitungDanUpdateBadgeNotifikasi;
}
window.hitungDanUpdateBadgeNotifikasi = function() {
    if (window._baseHitungBadgeNotif) window._baseHitungBadgeNotif();
    window.perbaruiSinarTombolNotifikasi();
};

let _notifGlowInterval = setInterval(function() {
    if (document.hidden) return;
    if (sessionStorage.getItem("statusLogin") === "admin") {
        clearInterval(_notifGlowInterval);
        return;
    }
    window.perbaruiSinarTombolNotifikasi();
}, 15000);

document.addEventListener("visibilitychange", function() {
    if (!document.hidden) window.perbaruiSinarTombolNotifikasi();
});

// =========================================================================
// 4. MODUL STREAK FREEZE, MILESTONE STREAK, & MISI HARIAN (BELAJAR + MY WORLD)
// =========================================================================
window.KONFIG_MISI_HARIAN = [
    {
        id: "checkin",
        kategori: "Belajar",
        ikon: "😊",
        judul: "Check-in Perasaan Hari Ini",
        deskripsi: "Ceritakan kabarmu lewat tombol Check-in di header.",
        target: 1,
        hadiahXP: 100,
        hadiahCoin: 150,
        aksiTeks: "Check-in",
        aksiFn: "window.tutupModal('modal-misi-harian'); window.tutupModal('modal-profil-siswa'); window.bukaModalCheckinSiswa();"
    },
    {
        id: "soal",
        kategori: "Belajar",
        ikon: "🧠",
        judul: "Jawab Benar 10 Soal",
        deskripsi: "Kerjakan soal benar di Latihan Mandiri, Kuis Materi, atau Ujian.",
        target: 10,
        hadiahXP: 200,
        hadiahCoin: 300,
        aksiTeks: "Latihan",
        aksiFn: "window.tutupModal('modal-misi-harian'); window.tutupModal('modal-profil-siswa'); window.bukaModal('modal-enter-latihan');"
    },
    {
        id: "visit_myworld",
        kategori: "My World",
        ikon: "🌍",
        judul: "Kunjungi My World",
        deskripsi: "Buka habitat peliharaanmu di My World hari ini.",
        target: 1,
        hadiahXP: 50,
        hadiahCoin: 150,
        aksiTeks: "My World",
        aksiFn: "window.tutupModal('modal-misi-harian'); window.tutupModal('modal-profil-siswa'); if(typeof window.bukaModalMyPet==='function') window.bukaModalMyPet();"
    },
    {
        id: "feed_pet",
        kategori: "My World",
        ikon: "🍖",
        judul: "Beri Makan Pet 1x",
        deskripsi: "Rawat & beri makan peliharaanmu di My World.",
        target: 1,
        hadiahXP: 100,
        hadiahCoin: 250,
        aksiTeks: "Beri Makan",
        aksiFn: "window.tutupModal('modal-misi-harian'); window.tutupModal('modal-profil-siswa'); if(typeof window.bukaModalMyPet==='function') window.bukaModalMyPet();"
    },
    {
        id: "visit_friend",
        kategori: "My World",
        ikon: "🏡",
        judul: "Kunjungi Habitat Teman",
        deskripsi: "Klik tombol Visit di Leaderboard untuk mengunjungi My World teman.",
        target: 1,
        hadiahXP: 80,
        hadiahCoin: 200,
        aksiTeks: "Leaderboard",
        aksiFn: "window.tutupModal('modal-misi-harian'); window.tutupModal('modal-profil-siswa'); window.bukaModal('modal-leaderboard');"
    },
    {
        id: "shop_myworld",
        kategori: "My World",
        ikon: "🛍️",
        judul: "Belanja / Rawat Item My World",
        deskripsi: "Beli makanan, mainan, atau perlengkapan Pet di My World.",
        target: 1,
        hadiahXP: 100,
        hadiahCoin: 300,
        aksiTeks: "My World",
        aksiFn: "window.tutupModal('modal-misi-harian'); window.tutupModal('modal-profil-siswa'); if(typeof window.bukaModalMyPet==='function') window.bukaModalMyPet();"
    }
];

window.BONUS_SAPU_BERSIH_MISI = { xp: 500, coin: 1000 };

window.TARGET_SOAL_STREAK_FREEZE = {
    1: 100,
    2: 500,
    3: 1500
};

window.dapatkanTanggalLokalYYYYMMDD = function(offsetHari) {
    let d = new Date();
    if (offsetHari) d.setDate(d.getDate() + offsetHari);
    let yyyy = d.getFullYear();
    let mm = String(d.getMonth() + 1).padStart(2, "0");
    let dd = String(d.getDate()).padStart(2, "0");
    return yyyy + "-" + mm + "-" + dd;
};

window.hitungSelisihHariTanggal = function(tglAwalStr, tglAkhirStr) {
    if (!tglAwalStr || !tglAkhirStr) return 999;
    let p1 = String(tglAwalStr).split("-");
    let p2 = String(tglAkhirStr).split("-");
    if (p1.length !== 3 || p2.length !== 3) return 999;
    let d1 = new Date(parseInt(p1[0], 10), parseInt(p1[1], 10) - 1, parseInt(p1[2], 10));
    let d2 = new Date(parseInt(p2[0], 10), parseInt(p2[1], 10) - 1, parseInt(p2[2], 10));
    return Math.round((d2.getTime() - d1.getTime()) / 86400000);
};

window.hitungHadiahMilestoneStreak = function(milestone) {
    let m = Number(milestone) || 0;
    if (m < 10 || m % 10 !== 0) {
        return { milestone: m, xp: 0, coin: 0, bonus50Coin: 0, totalCoin: 0 };
    }
    let petaDasar = {
        10: 5000,
        20: 10000,
        30: 50000,
        40: 60000,
        50: 70000,
        60: 75000,
        70: 80000
    };
    let dasar = (petaDasar[m] !== undefined)
        ? petaDasar[m]
        : (80000 + (((m - 70) / 10) * 5000));
    let bonus50Coin = (m % 50 === 0) ? 100000 : 0;
    return {
        milestone: m,
        xp: dasar,
        coin: dasar,
        bonus50Coin: bonus50Coin,
        totalCoin: dasar + bonus50Coin
    };
};

window.ambilDaftarMilestoneSiapKlaim = function(m) {
    if (!m || m.isFrozen) return [];
    let streak = Number(m.streak) || 0;
    let claimedMap = m.claimedMilestones || {};
    let siap = [];
    for (let ms = 10; ms <= streak; ms += 10) {
        if (!claimedMap[String(ms)]) {
            siap.push(window.hitungHadiahMilestoneStreak(ms));
        }
    }
    return siap;
};

window.beriHadiahXPdanCoinTerpisah = function(xpTambah, coinTambah, sumber, judulRiwayat) {
    let stat = sessionStorage.getItem("statusLogin");
    let rawU = sessionStorage.getItem("username") || "";
    let cleanKey = window.normalisasiUsernameSiswa ? window.normalisasiUsernameSiswa(rawU) : rawU.trim().toLowerCase();
    if (stat !== "siswa" || !cleanKey || cleanKey === "sbd" || cleanKey === "tamu" || cleanKey === "mahardika") return false;

    let lb = (typeof window.sinkronkanObjekDualXPDanCoin === "function")
        ? window.sinkronkanObjekDualXPDanCoin(cleanKey, true)
        : null;
    if (!lb) return false;

    let addXP = Math.max(0, Number(xpTambah) || 0);
    let addCoin = Math.max(0, Number(coinTambah) || 0);

    if (!window.leaderboardLoaded || lb._createdBeforeLoad) {
        lb._pendingXPDelta = (Number(lb._pendingXPDelta) || 0) + addXP;
        lb._pendingCoinDelta = (Number(lb._pendingCoinDelta) || 0) + addCoin;
    }

    lb.xpTotal = (Number(lb.xpTotal) || 0) + addXP;
    lb.xp = lb.xpTotal;
    lb.coin = (Number(lb.coin) || 0) + addCoin;
    lb.xpTersedia = lb.coin;

    if (typeof window.simpanLeaderboardSiswaKeDB === "function") {
        window.simpanLeaderboardSiswaKeDB(cleanKey, lb);
    }
    if (typeof window.perbaruiUIHeaderProfilSiswa === "function") {
        window.perbaruiUIHeaderProfilSiswa();
    }
    if (typeof window.perbaruiTampilanSaldoXPPet === "function") {
        window.perbaruiTampilanSaldoXPPet();
    }
    if (judulRiwayat && typeof window.catatRiwayatAktivitasSiswa === "function") {
        window.catatRiwayatAktivitasSiswa(
            "soal",
            judulRiwayat,
            "Hadiah: +" + addXP.toLocaleString("id-ID") + " XP & +" + addCoin.toLocaleString("id-ID") + " Coin"
        );
    }
    return true;
};

window.buatObjekProgresMisiKosong = function() {
    let p = {};
    window.KONFIG_MISI_HARIAN.forEach(function(cfg) { p[cfg.id] = 0; });
    return p;
};

window.buatObjekClaimedMisiKosong = function() {
    let c = { all: false };
    window.KONFIG_MISI_HARIAN.forEach(function(cfg) { c[cfg.id] = false; });
    return c;
};

window.ambilAtauInisialisasiMisiSiswa = function(simpanJikaBerubah) {
    let stat = sessionStorage.getItem("statusLogin");
    let rawU = sessionStorage.getItem("username") || "";
    let cleanKey = window.normalisasiUsernameSiswa ? window.normalisasiUsernameSiswa(rawU) : rawU.trim().toLowerCase();
    let hariIni = window.dapatkanTanggalLokalYYYYMMDD(0);

    if (stat === "admin") {
        return {
            isPreviewAdmin: true,
            tanggal: hariIni,
            streak: 10,
            bestStreak: 50,
            lastStreakDate: hariIni,
            lastLoginDate: hariIni,
            isFrozen: false,
            freezeMissedDays: 0,
            freezeTarget: 0,
            freezeProgress: 0,
            claimedMilestones: {},
            progres: { checkin: 1, soal: 6, visit_myworld: 1, feed_pet: 0, visit_friend: 0, shop_myworld: 0 },
            claimed: { checkin: false, soal: false, visit_myworld: false, feed_pet: false, visit_friend: false, shop_myworld: false, all: false }
        };
    }

    if (stat !== "siswa" || !cleanKey || cleanKey === "sbd" || cleanKey === "tamu") return null;

    let lb = (typeof window.sinkronkanObjekDualXPDanCoin === "function")
        ? window.sinkronkanObjekDualXPDanCoin(cleanKey, false)
        : (window.leaderboardSiswaData ? window.leaderboardSiswaData[cleanKey] : null);
    if (!lb) return null;

    let adaPerubahan = false;
    let notifPesan = "";

    if (!lb.misiHarian || typeof lb.misiHarian !== "object") {
        lb.misiHarian = {
            tanggal: hariIni,
            streak: 0,
            bestStreak: 0,
            lastStreakDate: "",
            lastLoginDate: "",
            isFrozen: false,
            freezeMissedDays: 0,
            freezeTarget: 0,
            freezeProgress: 0,
            claimedMilestones: {},
            progres: window.buatObjekProgresMisiKosong(),
            claimed: window.buatObjekClaimedMisiKosong()
        };
        adaPerubahan = true;
    }

    let m = lb.misiHarian;
    if (!m.progres) m.progres = window.buatObjekProgresMisiKosong();
    if (!m.claimed) m.claimed = window.buatObjekClaimedMisiKosong();
    if (!m.claimedMilestones || typeof m.claimedMilestones !== "object") m.claimedMilestones = {};

    window.KONFIG_MISI_HARIAN.forEach(function(cfg) {
        if (m.progres[cfg.id] === undefined) m.progres[cfg.id] = 0;
        if (m.claimed[cfg.id] === undefined) m.claimed[cfg.id] = false;
    });

    if (m.tanggal !== hariIni) {
        m.tanggal = hariIni;
        m.progres = window.buatObjekProgresMisiKosong();
        m.claimed = window.buatObjekClaimedMisiKosong();
        adaPerubahan = true;
    }

    let streakLama = Number(m.streak) || 0;
    let lastLogin = m.lastLoginDate || m.lastStreakDate || "";
    let selisihDariStreakAktif = m.lastStreakDate
        ? Math.max(0, window.hitungSelisihHariTanggal(m.lastStreakDate, hariIni))
        : 0;

    if (m.isFrozen) {
        let gapLogin = lastLogin ? Math.max(0, window.hitungSelisihHariTanggal(lastLogin, hariIni)) : selisihDariStreakAktif;
        let totalMiss = Math.max(1, Number(m.freezeMissedDays) || 1) + Math.max(0, gapLogin - 1);

        if (!m.lastStreakDate || selisihDariStreakAktif > 4 || gapLogin > 4 || totalMiss >= 4) {
            let hangusAngka = streakLama;
            m.isFrozen = false;
            m.freezeMissedDays = 0;
            m.freezeTarget = 0;
            m.freezeProgress = 0;
            m.streak = 1;
            m.lastStreakDate = hariIni;
            m.lastLoginDate = hariIni;
            m.bestStreak = Math.max(Number(m.bestStreak) || 0, 1);
            m.lastBurnedStreak = hangusAngka;
            adaPerubahan = true;
            notifPesan = "💔 Streak beku " + hangusAngka + " harimu hilang karena melewati batas 4 hari. Yuk mulai lagi dari Hari ke-1!";
        } else if (lastLogin && lastLogin !== hariIni) {
            if (gapLogin >= 2) {
                m.freezeMissedDays = totalMiss;
                m.freezeTarget = window.TARGET_SOAL_STREAK_FREEZE[m.freezeMissedDays] || 1500;
                notifPesan = "❄️ Streak Freeze (" + m.freezeMissedDays + " hari terlewat). Jawab benar " + m.freezeTarget + " soal sebelum melewati batas 4 hari!";
            }
            m.lastLoginDate = hariIni;
            adaPerubahan = true;
        }
    } else if (m.lastStreakDate !== hariIni) {
        if (!m.lastStreakDate || streakLama <= 0) {
            m.streak = 1;
            m.lastStreakDate = hariIni;
            m.lastLoginDate = hariIni;
            m.bestStreak = Math.max(Number(m.bestStreak) || 0, m.streak);
            adaPerubahan = true;
            notifPesan = "🔥 Login Streak dimulai! Hari ke-1!";
        } else {
            let selisihHari = window.hitungSelisihHariTanggal(m.lastStreakDate, hariIni);
            if (selisihHari === 1) {
                m.streak = streakLama + 1;
                m.lastStreakDate = hariIni;
                m.lastLoginDate = hariIni;
                m.bestStreak = Math.max(Number(m.bestStreak) || 0, m.streak);
                m.lastBurnedStreak = 0;
                adaPerubahan = true;
                notifPesan = "🔥 Login Streak Hari ke-" + m.streak + "! Cek Profil untuk klaim hadiah!";
            } else if (selisihHari >= 2 && selisihHari <= 4) {
                let hariTerlewat = selisihHari - 1;
                m.isFrozen = true;
                m.freezeMissedDays = hariTerlewat;
                m.freezeTarget = window.TARGET_SOAL_STREAK_FREEZE[hariTerlewat] || 100;
                m.freezeProgress = 0;
                m.lastLoginDate = hariIni;
                adaPerubahan = true;
                notifPesan = "❄️ Streak " + streakLama + " harimu MEMBEKU (terlewat " + hariTerlewat + " hari)! Kerjakan " + m.freezeTarget + " soal benar di mana pun untuk mencairkannya!";
            } else if (selisihHari >= 5) {
                let hangusAngka = streakLama;
                m.isFrozen = false;
                m.freezeMissedDays = 0;
                m.freezeTarget = 0;
                m.freezeProgress = 0;
                m.streak = 1;
                m.lastStreakDate = hariIni;
                m.lastLoginDate = hariIni;
                m.lastBurnedStreak = hangusAngka;
                adaPerubahan = true;
                notifPesan = "💔 Streak " + hangusAngka + " harimu hangus (terlewat 4+ hari). Ayo bangkit dari Hari ke-1!";
            }
        }
    }

    lb.loginStreak = Number(m.streak) || 0;
    lb.streak = Number(m.streak) || 0;

    if (typeof window.apakahSudahCheckinHariIni === "function" && window.apakahSudahCheckinHariIni() && (Number(m.progres.checkin) || 0) < 1) {
        m.progres.checkin = 1;
        adaPerubahan = true;
    }

    if (adaPerubahan && simpanJikaBerubah && typeof window.simpanLeaderboardSiswaKeDB === "function") {
        window.simpanLeaderboardSiswaKeDB(cleanKey, lb);
    }

    if (notifPesan && !window._streakToastShownToday && typeof window.tampilkanBadgeHadiahKuis === "function") {
        window._streakToastShownToday = true;
        setTimeout(function() {
            window.tampilkanBadgeHadiahKuis(null, notifPesan);
        }, 1200);
    }

    return m;
};

window.tambahProgresCairkanStreakFreeze = function(jmlSoalBenar, skipSave) {
    let m = window.ambilAtauInisialisasiMisiSiswa(false);
    if (!m || m.isPreviewAdmin || !m.isFrozen) return;

    let tambah = Math.max(0, Number(jmlSoalBenar) || 0);
    if (tambah <= 0) return;

    let target = Number(m.freezeTarget) || 100;
    m.freezeProgress = Math.min(target, (Number(m.freezeProgress) || 0) + tambah);

    let hariIni = window.dapatkanTanggalLokalYYYYMMDD(0);
    let baruCair = false;

    if (m.freezeProgress >= target) {
        m.isFrozen = false;
        m.freezeMissedDays = 0;
        m.freezeTarget = 0;
        m.freezeProgress = 0;
        m.streak = (Number(m.streak) || 0) + 1;
        m.lastStreakDate = hariIni;
        m.lastLoginDate = hariIni;
        m.bestStreak = Math.max(Number(m.bestStreak) || 0, m.streak);
        baruCair = true;
    }

    let rawU = sessionStorage.getItem("username") || "";
    let cleanKey = window.normalisasiUsernameSiswa ? window.normalisasiUsernameSiswa(rawU) : rawU.trim().toLowerCase();
    let lb = window.leaderboardSiswaData ? window.leaderboardSiswaData[cleanKey] : null;
    if (lb) {
        lb.loginStreak = Number(m.streak) || 0;
        lb.streak = Number(m.streak) || 0;
        if (!skipSave && typeof window.simpanLeaderboardSiswaKeDB === "function") {
            window.simpanLeaderboardSiswaKeDB(cleanKey, lb);
        }
    }

    window.perbaruiBadgeTombolMisiHarian();
    window.segarkanUIMisiDanStreakSemuaTempat();

    if (baruCair) {
        if (typeof window.catatRiwayatAktivitasSiswa === "function") {
            window.catatRiwayatAktivitasSiswa("soal", "❄️ Streak Freeze Dicairkan!", "Streak kembali aktif di Hari ke-" + m.streak);
        }
        if (typeof window.tampilkanBadgeHadiahKuis === "function") {
            window.tampilkanBadgeHadiahKuis(null, "🔥 Streak Freeze CAIR! Login Streak lanjut ke Hari ke-" + m.streak + "!");
        }
    }
};

window.resetStreakBekuSatuHari = function() {
    let m = window.ambilAtauInisialisasiMisiSiswa(false);
    if (!m) return;
    if (m.isPreviewAdmin) {
        return alert("ℹ️ Mode Pratinjau Admin: Reset streak hanya berfungsi untuk akun Siswa.");
    }
    if (!m.isFrozen || (Number(m.streak) || 0) > 1) {
        return alert("ℹ️ Opsi reset hanya tersedia jika streak yang membeku masih 1 hari.");
    }
    if (!confirm("Reset streak beku 1 hari ini dan mulai streak aktif baru dari Hari ke-1 sekarang?\n\nKamu tidak perlu mengerjakan target soal pencairan.")) {
        return;
    }

    let hariIni = window.dapatkanTanggalLokalYYYYMMDD(0);
    m.isFrozen = false;
    m.freezeMissedDays = 0;
    m.freezeTarget = 0;
    m.freezeProgress = 0;
    m.streak = 1;
    m.lastStreakDate = hariIni;
    m.lastLoginDate = hariIni;
    m.bestStreak = Math.max(Number(m.bestStreak) || 0, 1);

    let rawU = sessionStorage.getItem("username") || "";
    let cleanKey = window.normalisasiUsernameSiswa ? window.normalisasiUsernameSiswa(rawU) : rawU.trim().toLowerCase();
    let lb = window.leaderboardSiswaData ? window.leaderboardSiswaData[cleanKey] : null;
    if (lb) {
        lb.loginStreak = 1;
        lb.streak = 1;
        if (typeof window.simpanLeaderboardSiswaKeDB === "function") {
            window.simpanLeaderboardSiswaKeDB(cleanKey, lb);
        }
    }

    if (typeof window.catatRiwayatAktivitasSiswa === "function") {
        window.catatRiwayatAktivitasSiswa("soal", "🔄 Reset Streak Beku (1 Hari)", "Memulai kembali Login Streak aktif di Hari ke-1");
    }

    window.perbaruiBadgeTombolMisiHarian();
    window.segarkanUIMisiDanStreakSemuaTempat();
    let modalLB = document.getElementById("modal-leaderboard");
    if (modalLB && modalLB.style.display === "flex" && typeof window.renderTabelLeaderboard === "function") {
        window.renderTabelLeaderboard();
    }

    if (typeof window.tampilkanBadgeHadiahKuis === "function") {
        window.tampilkanBadgeHadiahKuis(null, "🔥 Streak direset! Login Streak kembali aktif di Hari ke-1.");
    }
};

window.catatProgresMisiHarian = function(idMisi, tambahJumlah, skipSave) {
    let m = window.ambilAtauInisialisasiMisiSiswa(false);
    if (!m || m.isPreviewAdmin) return;

    let cfg = window.KONFIG_MISI_HARIAN.find(function(x) { return x.id === idMisi; });
    if (!cfg) return;

    let lama = Number(m.progres[idMisi]) || 0;
    let baru = Math.min(cfg.target, lama + (Number(tambahJumlah) || 1));
    if (baru === lama) return;

    m.progres[idMisi] = baru;

    if (!skipSave) {
        let rawU = sessionStorage.getItem("username") || "";
        let cleanKey = window.normalisasiUsernameSiswa ? window.normalisasiUsernameSiswa(rawU) : rawU.trim().toLowerCase();
        let lb = window.leaderboardSiswaData ? window.leaderboardSiswaData[cleanKey] : null;
        if (lb && typeof window.simpanLeaderboardSiswaKeDB === "function") {
            window.simpanLeaderboardSiswaKeDB(cleanKey, lb);
        }
    }

    window.perbaruiBadgeTombolMisiHarian();
    window.segarkanUIMisiDanStreakSemuaTempat();

    if (lama < cfg.target && baru >= cfg.target && typeof window.tampilkanBadgeHadiahKuis === "function") {
        window.tampilkanBadgeHadiahKuis(null, "🎯 Misi '" + cfg.judul + "' selesai! Klaim +" + cfg.hadiahXP + " XP & +" + cfg.hadiahCoin + " Coin di Profil!");
    }
};

window.MISI_CASTLE_TH3_REWARD_COIN = 500000;

window.ambilLevelTownHallSiswa = function(lb) {
    let cd = lb && lb.myWorldData && lb.myWorldData.castleData;
    if (!cd) return 0;
    let bList = Array.isArray(cd.buildings) ? cd.buildings : (cd.buildings ? Object.values(cd.buildings).filter(Boolean) : []);
    let thB = bList.find(function(b) { return b && b.type === "town_hall"; });
    let lvB = thB ? (Number(thB.level) || 0) : 0;
    return Math.max(lvB, Number(cd.thLevel) || 0);
};

window.ambilStatusMisiCastleTh3 = function() {
    let stat = sessionStorage.getItem("statusLogin");
    let rawU = sessionStorage.getItem("username") || "";
    let cleanKey = window.normalisasiUsernameSiswa ? window.normalisasiUsernameSiswa(rawU) : rawU.trim().toLowerCase();
    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
    let lsKey = "mc_misi_th3_claimed_" + guru + "_" + cleanKey;

    let lb = (stat === "siswa" && cleanKey && window.leaderboardSiswaData) ? window.leaderboardSiswaData[cleanKey] : null;
    let thLv = window.ambilLevelTownHallSiswa(lb);
    let localClaimed = false;
    try { localClaimed = localStorage.getItem(lsKey) === "1"; } catch (e) {}

    let claimed = Boolean(
        localClaimed ||
        (lb && lb.misiHarian && lb.misiHarian.claimedCastleTh3) ||
        (lb && lb.myWorldData && lb.myWorldData.castleData && lb.myWorldData.castleData.claimedMissionTh3)
    );

    if (stat === "admin") {
        let admLb = (typeof window.pastikanDataV9Expansion === "function") ? window.pastikanDataV9Expansion(rawU) : null;
        return { isPreviewAdmin: true, thLv: Math.max(1, window.ambilLevelTownHallSiswa(admLb)), targetTh: 3, claimed: false, ready: false };
    }

    return {
        isPreviewAdmin: false,
        thLv: thLv,
        targetTh: 3,
        claimed: claimed,
        ready: (!claimed && thLv >= 3),
        cleanKey: cleanKey,
        lsKey: lsKey
    };
};

window.klaimMisiCastleTh3 = function() {
    let st = window.ambilStatusMisiCastleTh3();
    if (st.isPreviewAdmin) return alert("ℹ️ Mode Pratinjau Admin: Klaim hadiah 500.000 Coin hanya aktif untuk akun Siswa.");
    if (st.claimed) return alert("✅ Hadiah Misi Capai TH 3 (500.000 Coin) sudah pernah kamu klaim.");
    if (st.thLv < st.targetTh) return alert("🏰 Town Hall kamu masih Lv." + st.thLv + ". Upgrade Town Hall di My Castle sampai Lv.3 untuk klaim 500.000 Coin!");

    let lb = window.sinkronkanObjekDualXPDanCoin(st.cleanKey, false);
    if (!lb) return;
    if (!lb.misiHarian) window.ambilAtauInisialisasiMisiSiswa(false);
    if (lb.misiHarian) lb.misiHarian.claimedCastleTh3 = true;
    if (lb.myWorldData && lb.myWorldData.castleData) {
        lb.myWorldData.castleData.claimedMissionTh3 = true;
    }
    try { localStorage.setItem(st.lsKey, "1"); } catch (e) {}

    window.beriHadiahXPdanCoinTerpisah(
        0,
        window.MISI_CASTLE_TH3_REWARD_COIN,
        "misi_castle_th3",
        "🏰 Misi Spesial My Castle: Capai Town Hall Lv.3"
    );

    if (typeof window.simpanCastleDataAman === "function") window.simpanCastleDataAman(lb);
    if (typeof window.perbaruiBadgeMyWorld === "function") window.perbaruiBadgeMyWorld();
    window.perbaruiBadgeTombolMisiHarian();
    window.segarkanUIMisiDanStreakSemuaTempat();
    if (window.isMyCastleModalOpen && !window._castleBattle && typeof window.renderMyCastleUI === "function") {
        window.renderMyCastleUI(true);
    }

    if (typeof window.mainkanSuaraWorld === "function") window.mainkanSuaraWorld("levelup");
    if (typeof window.tampilkanBadgeHadiahKuis === "function") {
        window.tampilkanBadgeHadiahKuis(null, "🎉 Selamat! Misi Capai TH 3 selesai: +🪙 500.000 Coin masuk ke saldo!");
    } else {
        alert("🎉 Selamat! Kamu mendapat +🪙 500.000 Coin dari Misi Capai TH 3!");
    }
};

window.hitungJumlahHadiahMisiSiapKlaim = function(m) {
    if (!m) return 0;
    let siap = 0;
    let selesaiSemua = true;

    window.KONFIG_MISI_HARIAN.forEach(function(cfg) {
        let cur = Math.min(cfg.target, Number(m.progres[cfg.id]) || 0);
        let done = cur >= cfg.target;
        if (!done) selesaiSemua = false;
        if (done && !m.claimed[cfg.id]) siap++;
    });

    if (selesaiSemua && !m.claimed.all) siap++;
    siap += window.ambilDaftarMilestoneSiapKlaim(m).length;
    if (window.ambilStatusMisiCastleTh3().ready) siap++;
    return siap;
};

window.perbaruiBadgeTombolMisiHarian = function() {
    let lbl = document.getElementById("header-misi-label");
    let badge = document.getElementById("badge-header-misi");

    let m = window.ambilAtauInisialisasiMisiSiswa(false);
    if (!m) {
        if (lbl) lbl.innerText = "Misi";
        if (badge) badge.style.display = "none";
        return;
    }

    let streakVal = Number(m.streak) || 1;
    if (lbl) lbl.innerText = (m.isFrozen ? "❄️ " : "") + streakVal + " Hari";

    let jmlSiap = window.hitungJumlahHadiahMisiSiapKlaim(m);
    if (badge) {
        if (jmlSiap > 0) {
            badge.innerText = String(jmlSiap);
            badge.style.display = "inline-block";
        } else {
            badge.style.display = "none";
        }
    }
};

window.klaimHadiahMilestoneStreak = function(milestoneAngka) {
    let m = window.ambilAtauInisialisasiMisiSiswa(false);
    if (!m) return;
    if (m.isPreviewAdmin) return alert("ℹ️ Mode Pratinjau Admin: Klaim hadiah hanya berfungsi untuk akun Siswa.");
    if (m.isFrozen) return alert("❄️ Streak sedang membeku! Selesaikan target soal benar dulu untuk mencairkan streak sebelum klaim milestone.");

    let ms = Number(milestoneAngka) || 0;
    if (ms < 10 || ms % 10 !== 0 || (Number(m.streak) || 0) < ms) return;

    if (!m.claimedMilestones || typeof m.claimedMilestones !== "object") m.claimedMilestones = {};
    if (m.claimedMilestones[String(ms)]) return;

    let hadiah = window.hitungHadiahMilestoneStreak(ms);
    m.claimedMilestones[String(ms)] = true;

    let labelBonus50 = hadiah.bonus50Coin > 0 ? " + Bonus Kelipatan 50 (+100.000 Coin)" : "";
    window.beriHadiahXPdanCoinTerpisah(
        hadiah.xp,
        hadiah.totalCoin,
        "streak_milestone_" + ms,
        "🏆 Klaim Milestone Streak " + ms + " Hari" + labelBonus50
    );

    window.perbaruiBadgeTombolMisiHarian();
    window.segarkanUIMisiDanStreakSemuaTempat();

    if (typeof window.tampilkanBadgeHadiahKuis === "function") {
        window.tampilkanBadgeHadiahKuis(
            null,
            "🏆 Streak " + ms + " Hari! +" + hadiah.xp.toLocaleString("id-ID") + " XP & +" + hadiah.totalCoin.toLocaleString("id-ID") + " Coin!"
        );
    }
};

window.klaimHadiahMisiHarian = function(idMisi) {
    let m = window.ambilAtauInisialisasiMisiSiswa(false);
    if (!m) return;
    if (m.isPreviewAdmin) {
        return alert("ℹ️ Mode Pratinjau Admin: Klaim hadiah hanya berfungsi untuk akun Siswa.");
    }

    let addXP = 0;
    let addCoin = 0;
    let labelHadiah = "";

    if (idMisi === "all") {
        let semuaSelesai = window.KONFIG_MISI_HARIAN.every(function(cfg) {
            return (Number(m.progres[cfg.id]) || 0) >= cfg.target;
        });
        if (!semuaSelesai || m.claimed.all) return;
        m.claimed.all = true;
        addXP = window.BONUS_SAPU_BERSIH_MISI.xp;
        addCoin = window.BONUS_SAPU_BERSIH_MISI.coin;
        labelHadiah = "Bonus Sapu Bersih Harian";
    } else {
        let cfg = window.KONFIG_MISI_HARIAN.find(function(x) { return x.id === idMisi; });
        if (!cfg) return;
        if ((Number(m.progres[idMisi]) || 0) < cfg.target || m.claimed[idMisi]) return;
        m.claimed[idMisi] = true;
        addXP = cfg.hadiahXP;
        addCoin = cfg.hadiahCoin;
        labelHadiah = cfg.judul;
    }

    window.beriHadiahXPdanCoinTerpisah(addXP, addCoin, "misi_harian_" + idMisi, "🎯 Misi Harian: " + labelHadiah);
    window.perbaruiBadgeTombolMisiHarian();
    window.segarkanUIMisiDanStreakSemuaTempat();

    if (typeof window.tampilkanBadgeHadiahKuis === "function") {
        window.tampilkanBadgeHadiahKuis(null, "🎉 " + labelHadiah + ": +" + addXP.toLocaleString("id-ID") + " XP & +" + addCoin.toLocaleString("id-ID") + " Coin!");
    }
};

window.bangunHTMLPanelStreakDanMisi = function(m, isCompactProfil) {
    if (!m) {
        return '<div style="text-align:center; padding:24px; color:#64748b; font-weight:700;">⏳ Menyinkronkan data profil siswa...</div>';
    }

    let streak = Number(m.streak) || 1;
    let best = Math.max(streak, Number(m.bestStreak) || 1);
    let gelarStreak = streak >= 50 ? "👑 Dewa Konsisten" : (streak >= 30 ? "🏆 Legenda Konsisten" : (streak >= 14 ? "⚡ Pejuang Tangguh" : (streak >= 7 ? "🔥 Semangat Membara" : "🌱 Langkah Pertama")));

    let heroHtml = "";
    if (m.isFrozen) {
        let fTarget = Number(m.freezeTarget) || 100;
        let fProg = Math.min(fTarget, Number(m.freezeProgress) || 0);
        let fPct = Math.min(100, Math.round((fProg / fTarget) * 100));
        let sisaSoal = Math.max(0, fTarget - fProg);
        let missDays = Math.min(3, Math.max(1, Number(m.freezeMissedDays) || 1));
        let hariIniNow = window.dapatkanTanggalLokalYYYYMMDD(0);
        let selisihAktif = m.lastStreakDate ? Math.max(0, window.hitungSelisihHariTanggal(m.lastStreakDate, hariIniNow)) : missDays + 1;
        let sisaHariBatas = Math.max(0, 4 - selisihAktif);
        let labelBatas = sisaHariBatas === 0
            ? "⚠️ Hari Terakhir (Besok Hangus)"
            : ("⏳ Sisa " + sisaHariBatas + " Hari (Maks 4 Hr)");

        let resetSatuHariHtml = (streak <= 1)
            ? '<div style="margin-top:10px; padding-top:10px; border-top:1px dashed rgba(186,230,253,0.45); display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">' +
                  '<span style="font-size:11px; color:#e0f2fe; flex:1; min-width:170px;">💡 Karena streak baru <b>1 Hari</b>, kamu bisa langsung meresetnya tanpa mengerjakan target soal.</span>' +
                  '<button type="button" onclick="window.resetStreakBekuSatuHari()" style="background:#fef08a; color:#0c4a6e; border:none; border-radius:18px; padding:6px 12px; font-size:11.5px; font-weight:900; cursor:pointer; white-space:nowrap;">🔄 Reset Streak (Hari ke-1)</button>' +
              '</div>'
            : '';

        heroHtml =
            '<div style="background:linear-gradient(135deg,#0c4a6e,#0284c7); color:#ffffff; border:2px solid #7dd3fc; border-radius:12px; padding:14px; margin-bottom:12px;">' +
                '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap;">' +
                    '<div>' +
                        '<div style="font-size:10.5px; font-weight:800; color:#bae6fd; text-transform:uppercase; letter-spacing:0.6px;">❄️ STREAK FREEZE AKTIF (TERLEWAT ' + missDays + ' HARI)</div>' +
                        '<div style="font-size:24px; font-weight:900; line-height:1.15; margin-top:2px;">❄️ ' + streak + ' Hari (Membeku)</div>' +
                        '<div style="font-size:11.5px; color:#e0f2fe; margin-top:3px;">Jawab benar <b>' + sisaSoal + ' soal lagi</b> di mana pun (Latihan / Kuis / Ujian) untuk mencairkan streak!</div>' +
                    '</div>' +
                    '<span style="background:rgba(12,74,110,0.65); border:1px solid #bae6fd; padding:3px 9px; border-radius:14px; font-size:10.5px; font-weight:800;">' + labelBatas + '</span>' +
                '</div>' +
                '<div style="margin-top:10px; background:rgba(255,255,255,0.22); height:10px; border-radius:999px; overflow:hidden;">' +
                    '<div style="width:' + fPct + '%; height:100%; background:#fde047; transition:width 0.3s;"></div>' +
                '</div>' +
                '<div style="display:flex; justify-content:space-between; font-size:11px; font-weight:800; color:#fef08a; margin-top:4px;">' +
                    '<span>Progres Pencairan: ' + fProg.toLocaleString("id-ID") + ' / ' + fTarget.toLocaleString("id-ID") + ' Soal Benar</span>' +
                    '<span>' + fPct + '%</span>' +
                '</div>' +
                resetSatuHariHtml +
            '</div>';
    } else {
        let siklus7 = ((streak - 1) % 7) + 1;
        let dotsHtml = "";
        for (let i = 1; i <= 7; i++) {
            let aktif = i <= siklus7;
            dotsHtml +=
                '<div class="misi-streak-day ' + (aktif ? 'done' : '') + '">' +
                    '<span>' + (aktif ? '🔥' : i) + '</span>' +
                    '<small>H-' + i + '</small>' +
                '</div>';
        }
        heroHtml =
            '<div class="misi-streak-hero" style="margin-bottom:12px;">' +
                '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">' +
                    '<div>' +
                        '<div style="font-size:10.5px; font-weight:800; color:#fed7aa; text-transform:uppercase; letter-spacing:0.6px;">Login Streak Aktif</div>' +
                        '<div style="font-size:25px; font-weight:900; color:#ffffff; line-height:1.15;">🔥 ' + streak + ' Hari Beruntun</div>' +
                        '<div style="font-size:11px; color:#fef08a; font-weight:700; margin-top:2px;">' + gelarStreak + ' • Rekor Terbaik: ' + best + ' Hari</div>' +
                    '</div>' +
                    '<div class="misi-date-chip">📅 ' + m.tanggal + '</div>' +
                '</div>' +
                '<div class="misi-streak-days-row">' + dotsHtml + '</div>' +
                '<div style="font-size:10.5px; color:#ffedd5; margin-top:8px; line-height:1.35;">❄️ <b>Aturan Freeze:</b> Lewat 1 hr = 100 soal • 2 hr = 500 soal • 3 hr = 1.500 soal • 4 hr = Hangus.</div>' +
            '</div>';
    }

    let siapList = window.ambilDaftarMilestoneSiapKlaim(m);
    let nextMs = Math.max(10, (Math.floor(streak / 10) + 1) * 10);
    let nextHadiah = window.hitungHadiahMilestoneStreak(nextMs);
    let prevBase = nextMs - 10;
    let pctNext = Math.max(0, Math.min(100, Math.round(((streak - prevBase) / 10) * 100)));

    let milestoneBtnsHtml = "";
    if (siapList.length > 0) {
        milestoneBtnsHtml = siapList.map(function(h) {
            let extra50 = h.bonus50Coin > 0 ? ' + 👑 100.000 Coin!' : '';
            return '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; background:linear-gradient(135deg,#fef9e7,#dcfce7); border:1.5px solid #22c55e; border-radius:9px; padding:8px 10px;">' +
                '<div>' +
                    '<div style="font-size:12px; font-weight:900; color:#15803d;">🏆 Milestone ' + h.milestone + ' Hari Tercapai!</div>' +
                    '<div style="font-size:11px; font-weight:700; color:#334155;">+' + h.xp.toLocaleString("id-ID") + ' XP &amp; +' + h.totalCoin.toLocaleString("id-ID") + ' Coin' + extra50 + '</div>' +
                '</div>' +
                '<button type="button" class="misi-btn-claim" onclick="window.klaimHadiahMilestoneStreak(' + h.milestone + ')">🎁 Klaim</button>' +
            '</div>';
        }).join("");
    }

    let daftarPreviewTier = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(function(ms) {
        let h = window.hitungHadiahMilestoneStreak(ms);
        let claimed = Boolean(m.claimedMilestones && m.claimedMilestones[String(ms)]);
        let bg = claimed ? '#dcfce7' : (streak >= ms ? '#fef3c7' : '#f8fafc');
        let col = claimed ? '#15803d' : (streak >= ms ? '#b45309' : '#475569');
        let bonusTag = h.bonus50Coin > 0 ? ' <b style="color:#d97706;">(+100rb Coin!)</b>' : '';
        return '<div style="display:flex; justify-content:space-between; font-size:10.5px; padding:4px 8px; border-radius:6px; background:' + bg + '; color:' + col + '; font-weight:700;">' +
            '<span>' + (claimed ? '✅ ' : '🔥 ') + ms + ' Streak</span>' +
            '<span>' + h.xp.toLocaleString("id-ID") + ' XP &amp; Coin' + bonusTag + '</span>' +
        '</div>';
    }).join("");

    let milestoneBoxHtml =
        '<div style="background:#ffffff; border:1.5px solid #fcd34d; border-radius:10px; padding:11px 12px; margin-bottom:12px; display:flex; flex-direction:column; gap:8px;">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">' +
                '<span style="font-size:12.5px; font-weight:900; color:#b45309;">🏆 Hadiah Milestone Streak</span>' +
                '<span style="font-size:10.5px; font-weight:800; color:#0369a1; background:#e0f2fe; padding:2px 8px; border-radius:999px;">Target Berikutnya: ' + nextMs + ' Hari</span>' +
            '</div>' +
            milestoneBtnsHtml +
            '<div>' +
                '<div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700; color:#475569; margin-bottom:4px;">' +
                    '<span>Menuju <b>' + nextMs + ' Streak</b> (+' + nextHadiah.xp.toLocaleString("id-ID") + ' XP &amp; +' + nextHadiah.totalCoin.toLocaleString("id-ID") + ' Coin' + (nextHadiah.bonus50Coin > 0 ? ' incl. 👑 Bonus 50!' : '') + ')</span>' +
                    '<span>' + streak + '/' + nextMs + '</span>' +
                '</div>' +
                '<div class="misi-progress-track"><div class="misi-progress-fill" style="width:' + pctNext + '%; background:#f59e0b;"></div></div>' +
            '</div>' +
            '<details style="font-size:11px; color:#64748b;">' +
                '<summary style="cursor:pointer; font-weight:800; color:#0b3954;">📜 Lihat Daftar Hadiah Milestone (10–100+ &amp; Bonus Kelipatan 50)</summary>' +
                '<div style="display:flex; flex-direction:column; gap:4px; margin-top:7px;">' +
                    daftarPreviewTier +
                    '<div style="font-size:10px; color:#64748b; padding:3px 4px;">✨ Kelipatan +10 setelah 70 terus naik +5.000 XP &amp; Coin, dan tiap kelipatan 50 (50, 100, 150, ...) selalu dapat ekstra <b>+100.000 Coin</b>!</div>' +
                '</div>' +
            '</details>' +
        '</div>';

    let jmlSelesai = 0;
    let belajarHtml = "";
    let myWorldHtml = "";

    window.KONFIG_MISI_HARIAN.forEach(function(cfg) {
        let cur = Math.min(cfg.target, Number(m.progres[cfg.id]) || 0);
        let pct = Math.round((cur / cfg.target) * 100);
        let selesai = cur >= cfg.target;
        let sudahKlaim = Boolean(m.claimed[cfg.id]);
        if (selesai) jmlSelesai++;

        let tombolHtml = "";
        if (sudahKlaim) {
            tombolHtml = '<button type="button" class="misi-btn-claimed" disabled>✓ Diklaim</button>';
        } else if (selesai) {
            tombolHtml = '<button type="button" class="misi-btn-claim" onclick="window.klaimHadiahMisiHarian(\'' + cfg.id + '\')">🎁 Klaim</button>';
        } else {
            tombolHtml = '<button type="button" class="misi-btn-go" onclick="' + cfg.aksiFn + '">' + cfg.aksiTeks + ' ➔</button>';
        }

        let cardHtml =
            '<div class="misi-item-card ' + (selesai && !sudahKlaim ? 'ready-claim' : '') + '">' +
                '<div class="misi-item-icon">' + cfg.ikon + '</div>' +
                '<div class="misi-item-main">' +
                    '<div class="misi-item-title">' + cfg.judul + '</div>' +
                    '<div class="misi-item-desc">' + cfg.deskripsi + '</div>' +
                    '<div class="misi-progress-row">' +
                        '<div class="misi-progress-track"><div class="misi-progress-fill" style="width:' + pct + '%;"></div></div>' +
                        '<span class="misi-progress-num">' + cur + '/' + cfg.target + '</span>' +
                    '</div>' +
                    '<div class="misi-reward-tag">Hadiah: <b>+' + cfg.hadiahXP + ' XP &amp; +' + cfg.hadiahCoin + ' Coin</b></div>' +
                '</div>' +
                '<div class="misi-item-action">' + tombolHtml + '</div>' +
            '</div>';

        if (cfg.kategori === "My World") myWorldHtml += cardHtml;
        else belajarHtml += cardHtml;
    });

    let totalMisi = window.KONFIG_MISI_HARIAN.length;
    let semuaSelesai = (jmlSelesai >= totalMisi);
    let sudahKlaimAll = Boolean(m.claimed.all);
    let bonusAllBtn = sudahKlaimAll
        ? '<button type="button" class="misi-btn-claimed" style="width:100%; padding:10px;" disabled>✅ Bonus Sapu Bersih Hari Ini Sudah Diklaim!</button>'
        : (semuaSelesai
            ? '<button type="button" class="misi-btn-claim-grand" onclick="window.klaimHadiahMisiHarian(\'all\')">🎁 Klaim Bonus Sapu Bersih (+' + window.BONUS_SAPU_BERSIH_MISI.xp + ' XP &amp; +' + window.BONUS_SAPU_BERSIH_MISI.coin.toLocaleString("id-ID") + ' Coin)</button>'
            : '<div style="font-size:11.5px; color:#64748b; font-weight:700; text-align:center;">Selesaikan <b>' + jmlSelesai + '/' + totalMisi + '</b> misi hari ini untuk membuka <b>Bonus +' + window.BONUS_SAPU_BERSIH_MISI.xp + ' XP &amp; +' + window.BONUS_SAPU_BERSIH_MISI.coin.toLocaleString("id-ID") + ' Coin</b>!</div>');

    let infoPreview = m.isPreviewAdmin
        ? '<div style="background:#fef3c7; border:1px solid #f59e0b; color:#92400e; padding:7px 10px; border-radius:8px; font-size:11px; font-weight:700; margin-bottom:10px;">👁️ Mode Pratinjau Admin (Klaim hadiah hanya aktif untuk akun Siswa).</div>'
        : '';

    let stTh3 = window.ambilStatusMisiCastleTh3();
    let pctTh3 = Math.min(100, Math.round((Math.min(stTh3.thLv, stTh3.targetTh) / stTh3.targetTh) * 100));
    let btnTh3Html = stTh3.claimed
        ? '<button type="button" class="misi-btn-claimed" disabled>✓ Diklaim</button>'
        : (stTh3.ready
            ? '<button type="button" class="misi-btn-claim" onclick="window.klaimMisiCastleTh3()">🎁 Klaim</button>'
            : '<button type="button" class="misi-btn-go" onclick="window.tutupModal(\'modal-misi-harian\'); window.tutupModal(\'modal-profil-siswa\'); if(typeof window.bukaModalMyCastle===\'function\') window.bukaModalMyCastle();">My Castle ➔</button>');

    let misiTh3Html =
        '<div style="font-size:11.5px; font-weight:800; color:#6d28d9; margin:6px 0 6px 2px;">🏰 Misi Spesial My Castle (1× Klaim)</div>' +
        '<div class="misi-item-card ' + (stTh3.ready ? 'ready-claim' : '') + '" style="border:2px solid ' + (stTh3.ready ? '#22c55e' : '#c084fc') + '; margin-bottom:12px; background:linear-gradient(135deg,#faf5ff,#fffbeb);">' +
            '<div class="misi-item-icon">🏰</div>' +
            '<div class="misi-item-main">' +
                '<div class="misi-item-title">Capai Town Hall (TH) Level 3</div>' +
                '<div class="misi-item-desc">Bangun &amp; tingkatkan Town Hall di My Castle hingga mencapai Lv.3!</div>' +
                '<div class="misi-progress-row">' +
                    '<div class="misi-progress-track"><div class="misi-progress-fill" style="width:' + pctTh3 + '%; background:#9333ea;"></div></div>' +
                    '<span class="misi-progress-num">TH ' + Math.min(stTh3.thLv, 3) + '/3</span>' +
                '</div>' +
                '<div class="misi-reward-tag">Hadiah: <b style="color:#b45309;">+🪙 500.000 Coin</b></div>' +
            '</div>' +
            '<div class="misi-item-action">' + btnTh3Html + '</div>' +
        '</div>';

    return infoPreview +
        heroHtml +
        milestoneBoxHtml +
        misiTh3Html +
        '<div style="font-size:11.5px; font-weight:800; color:#0b3954; margin:6px 0 6px 2px;">📚 Misi Belajar Harian</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px; margin-bottom:12px;">' + belajarHtml + '</div>' +
        '<div style="font-size:11.5px; font-weight:800; color:#0f766e; margin:6px 0 6px 2px;">🌍 Misi Harian My World</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px; margin-bottom:12px;">' + myWorldHtml + '</div>' +
        '<div class="misi-grand-bonus-box">' + bonusAllBtn + '</div>';
};

window.pastikanAreaStreakDanMisiDiProfilAda = function() {
    let modalProfil = document.getElementById("modal-profil-siswa");
    if (!modalProfil) return;
    let body = modalProfil.querySelector(".modal-body");
    if (!body) return;

    let sec = document.getElementById("profil-streak-misi-section");
    if (!sec) {
        sec = document.createElement("div");
        sec.id = "profil-streak-misi-section";
        sec.style.cssText = "background:#f8fafc; padding:14px; border-radius:12px; border:2px solid #f97316; margin-bottom:15px; box-shadow:0 4px 12px rgba(249,115,22,0.12);";
        sec.innerHTML =
            '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">' +
                '<div>' +
                    '<div style="font-size:14px; font-weight:900; color:#0b3954;">🔥 Streak, Milestone, &amp; Misi Harian</div>' +
                    '<div id="profil-streak-misi-sub" style="font-size:11px; color:#64748b; font-weight:600;">Klaim hadiah Streak &amp; Misi My World langsung di sini!</div>' +
                '</div>' +
                '<button type="button" id="btn-toggle-misi-profil" class="btn-action" style="background:linear-gradient(135deg,#ea580c,#c2410c); width:auto; padding:7px 14px; font-size:12px; border-radius:20px;" onclick="window.toggleDrawerMisiDiProfil()">🎁 Buka &amp; Klaim</button>' +
            '</div>' +
            '<div id="profil-streak-misi-drawer" style="display:none; margin-top:12px; border-top:1px dashed #fdba74; padding-top:12px;"></div>';

        let shopSec = document.getElementById("profil-shop-section");
        if (shopSec && shopSec.parentElement === body) {
            body.insertBefore(sec, shopSec);
        } else if (body.firstElementChild && body.firstElementChild.nextSibling) {
            body.insertBefore(sec, body.firstElementChild.nextSibling);
        } else {
            body.appendChild(sec);
        }
    }

    window.renderPanelStreakDanMisiDiProfil();
};

window.toggleDrawerMisiDiProfil = function() {
    let dr = document.getElementById("profil-streak-misi-drawer");
    let btn = document.getElementById("btn-toggle-misi-profil");
    if (!dr) return;
    let buka = (dr.style.display === "none");
    dr.style.display = buka ? "block" : "none";
    if (btn) btn.innerHTML = buka ? "🔼 Tutup Panel" : "🎁 Buka &amp; Klaim";
    if (buka) window.renderPanelStreakDanMisiDiProfil();
};

window.renderPanelStreakDanMisiDiProfil = function() {
    let dr = document.getElementById("profil-streak-misi-drawer");
    let sub = document.getElementById("profil-streak-misi-sub");
    let btn = document.getElementById("btn-toggle-misi-profil");
    if (!dr) return;

    let m = window.ambilAtauInisialisasiMisiSiswa(true);
    let jmlSiap = window.hitungJumlahHadiahMisiSiapKlaim(m);

    if (sub && m) {
        let statusTxt = m.isFrozen
            ? ("❄️ Streak Beku (" + m.streak + " Hari • " + (m.freezeProgress || 0) + "/" + (m.freezeTarget || 100) + " soal)")
            : ("🔥 Streak Aktif: " + (m.streak || 1) + " Hari");
        sub.innerHTML = statusTxt + (jmlSiap > 0 ? (' • <b style="color:#16a34a;">🎁 ' + jmlSiap + ' Hadiah Siap Diklaim!</b>') : ' • Klaim hadiah langsung di sini');
    }

    if (dr.style.display === "none" && (jmlSiap > 0 || (m && m.isFrozen))) {
        dr.style.display = "block";
        if (btn) btn.innerHTML = "🔼 Tutup Panel";
    }

    if (dr.style.display !== "none") {
        dr.innerHTML = window.bangunHTMLPanelStreakDanMisi(m, true);
    }
};

window.pastikanModalMisiHarianAda = function() {
    let modal = document.getElementById("modal-misi-harian");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "modal-misi-harian";
    modal.className = "modal-overlay";
    modal.onclick = function(e) {
        if (e.target === modal) window.tutupModal("modal-misi-harian");
    };

    modal.innerHTML =
        '<div class="modal-box" style="width:540px; max-height:88dvh;">' +
            '<div class="modal-header" style="background:linear-gradient(135deg, #0b3954, #c2410c); color:#ffffff;">' +
                '<div>' +
                    '<h3 style="margin:0;">🔥 Misi Harian, My World, &amp; Streak</h3>' +
                    '<div style="font-size:11px; color:#fef08a; margin-top:2px;">Jaga Streak, cairkan Freeze, &amp; klaim bonus XP + Coin di sini atau di Profil!</div>' +
                '</div>' +
                '<button type="button" class="close-btn" style="color:#ffffff;" onclick="window.tutupModal(\'modal-misi-harian\')">✕</button>' +
            '</div>' +
            '<div class="modal-body" id="misi-harian-modal-body" style="background:#f8fafc; padding:16px;"></div>' +
        '</div>';

    document.body.appendChild(modal);
    return modal;
};

window.bukaModalMisiHarian = function() {
    let stat = sessionStorage.getItem("statusLogin");
    if (stat !== "siswa" && stat !== "admin") {
        alert("🔒 Silakan LOGIN menggunakan akun Siswa terlebih dahulu untuk menjalankan Misi Harian & mencatat Login Streak!");
        if (typeof window.bukaModalLoginSistem === "function") window.bukaModalLoginSistem();
        return;
    }

    window.pastikanModalMisiHarianAda();
    window.ambilAtauInisialisasiMisiSiswa(true);
    window.renderIsiModalMisiHarian();
    window.bukaModal("modal-misi-harian");
};

window.renderIsiModalMisiHarian = function() {
    let body = document.getElementById("misi-harian-modal-body");
    if (!body) return;
    let m = window.ambilAtauInisialisasiMisiSiswa(false);
    body.innerHTML = window.bangunHTMLPanelStreakDanMisi(m, false);
};

window.segarkanUIMisiDanStreakSemuaTempat = function() {
    let modalMisi = document.getElementById("modal-misi-harian");
    if (modalMisi && modalMisi.style.display === "flex") {
        window.renderIsiModalMisiHarian();
    }
    let modalProfil = document.getElementById("modal-profil-siswa");
    if (modalProfil && modalProfil.style.display === "flex") {
        window.renderPanelStreakDanMisiDiProfil();
    }
};

window.pasangPelacakMisiMyWorld = function() {
    if (typeof window.bukaModalMyPet === "function" && !window.bukaModalMyPet._misiHooked) {
        let origBukaPet = window.bukaModalMyPet;
        let wrappedPet = function() {
            let res = origBukaPet.apply(this, arguments);
            if (typeof window.catatProgresMisiHarian === "function") {
                window.catatProgresMisiHarian("visit_myworld", 1, false);
            }
            return res;
        };
        wrappedPet._misiHooked = true;
        window.bukaModalMyPet = wrappedPet;
    }

    if (typeof window.kunjungiHabitatSiswaLain === "function" && !window.kunjungiHabitatSiswaLain._misiHooked) {
        let origVisit = window.kunjungiHabitatSiswaLain;
        let wrappedVisit = function() {
            let res = origVisit.apply(this, arguments);
            if (typeof window.catatProgresMisiHarian === "function") {
                window.catatProgresMisiHarian("visit_friend", 1, false);
            }
            return res;
        };
        wrappedVisit._misiHooked = true;
        window.kunjungiHabitatSiswaLain = wrappedVisit;
    }

    if (typeof window.catatRiwayatAktivitasSiswa === "function" && !window.catatRiwayatAktivitasSiswa._misiHooked) {
        let origHist = window.catatRiwayatAktivitasSiswa;
        let wrappedHist = function(kategori, judul, detail) {
            let res = origHist.apply(this, arguments);
            if (kategori === "pet" && typeof window.catatProgresMisiHarian === "function") {
                window.catatProgresMisiHarian("shop_myworld", 1, false);
            }
            return res;
        };
        wrappedHist._misiHooked = true;
        window.catatRiwayatAktivitasSiswa = wrappedHist;
    }
};

document.addEventListener("DOMContentLoaded", window.pasangPelacakMisiMyWorld);
window.addEventListener("load", window.pasangPelacakMisiMyWorld);

window._streakInitTries = 0;
window._streakInitTimer = setInterval(function() {
    window._streakInitTries++;
    window.pasangPelacakMisiMyWorld();
    let stLogin = sessionStorage.getItem("statusLogin");
    if (stLogin === "siswa" && window.leaderboardLoaded) {
        clearInterval(window._streakInitTimer);
        window.ambilAtauInisialisasiMisiSiswa(true);
        window.perbaruiBadgeTombolMisiHarian();
    } else if (stLogin === "admin") {
        clearInterval(window._streakInitTimer);
        window.perbaruiBadgeTombolMisiHarian();
    } else if (stLogin === "tamu" || window._streakInitTries >= 25) {
        clearInterval(window._streakInitTimer);
    }
}, 1200);

// =========================================================================
// 5. MODUL HISTORY AKTIVITAS & TRANSAKSI SISWA (ON-DEMAND & 0 BEBAN SERVER)
// =========================================================================
window._cacheRiwayatSiswa = window._cacheRiwayatSiswa || {};
window._cacheRiwayatFetchTime = window._cacheRiwayatFetchTime || {};

window.formatWaktuSpesifikHistory = function(dateObj) {
    let d = dateObj || new Date();
    return String(d.getDate()).padStart(2, "0") + "/" +
           String(d.getMonth() + 1).padStart(2, "0") + "/" +
           d.getFullYear() + " " +
           String(d.getHours()).padStart(2, "0") + ":" +
           String(d.getMinutes()).padStart(2, "0") + ":" +
           String(d.getSeconds()).padStart(2, "0");
};

window.catatRiwayatAktivitasSiswa = function(kategori, judul, detail) {
    let stat = sessionStorage.getItem("statusLogin");
    let rawU = (sessionStorage.getItem("username") || "").trim();
    let cleanKey = (typeof window.normalisasiUsernameSiswa === "function")
        ? window.normalisasiUsernameSiswa(rawU)
        : rawU.toLowerCase();

    if (stat !== "siswa" || !cleanKey || cleanKey === "mahardika" || cleanKey === "sbd" || cleanKey === "tamu") {
        return;
    }

    let nowMs = Date.now();
    let entryId = "h_" + nowMs + "_" + Math.floor(100 + Math.random() * 900);
    let item = {
        k: String(kategori || "umum"),
        j: String(judul || "Aktivitas"),
        d: String(detail || ""),
        w: window.formatWaktuSpesifikHistory(new Date(nowMs)),
        t: nowMs
    };

    if (!Array.isArray(window._cacheRiwayatSiswa[cleanKey])) {
        window._cacheRiwayatSiswa[cleanKey] = [];
    }
    window._cacheRiwayatSiswa[cleanKey].unshift(item);

    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
    let pathRiwayat = "data_guru/" + guru + "/riwayat_siswa/" + cleanKey + "/" + entryId;
    if (typeof window.tulisDataRestFirebase === "function") {
        window.tulisDataRestFirebase(pathRiwayat, item, "PUT");
    }

    let drawer = document.getElementById("profil-history-drawer");
    if (drawer && drawer.style.display !== "none") {
        window.renderDaftarHistoryProfil();
    }
};

window.pastikanAreaHistoryDiProfilAda = function() {
    let modalProfil = document.getElementById("modal-profil-siswa");
    if (!modalProfil) return;
    let body = modalProfil.querySelector(".modal-body");
    if (!body) return;

    let stat = sessionStorage.getItem("statusLogin");
    let existing = document.getElementById("profil-history-section");

    if (stat !== "siswa") {
        if (existing) existing.remove();
        return;
    }
    if (existing) return;

    let sec = document.createElement("div");
    sec.id = "profil-history-section";
    sec.style.cssText = "background:white; padding:14px; border-radius:10px; border:2px solid #3498db; margin-bottom:15px; box-shadow:0 4px 12px rgba(52,152,219,0.1);";
    sec.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">' +
            '<div>' +
                '<div style="font-size:14px; font-weight:800; color:#0b3954;">📜 Riwayat Aktivitas & Bukti Transaksi</div>' +
                '<div style="font-size:11px; color:#64748b;">Catatan soal dikerjakan, check-in, beli border, & item My Pet.</div>' +
            '</div>' +
            '<button type="button" id="btn-toggle-history-profil" class="btn-action" style="background:linear-gradient(135deg, #0b3954, #2980b9); width:auto; padding:7px 14px; font-size:12px; border-radius:20px;" onclick="window.toggleBukaTutupHistoryProfil()">📂 Buka History</button>' +
        '</div>' +
        '<div id="profil-history-drawer" style="display:none; margin-top:12px; border-top:1px dashed #cbd5e1; padding-top:12px;">' +
            '<div style="display:flex; gap:8px; align-items:center; margin-bottom:10px; flex-wrap:wrap;">' +
                '<select id="filter-history-profil" class="input-box" style="margin:0; flex:1; min-width:180px; padding:7px 10px; font-size:12px; font-weight:700; cursor:pointer;" onchange="window.renderDaftarHistoryProfil()">' +
                    '<option value="semua">📋 Semua Aktivitas (Keseluruhan)</option>' +
                    '<option value="soal">📝 Soal Dikerjakan (Latihan & Ujian)</option>' +
                    '<option value="flashcards">🃏 Sesi Flashcards (Active Recall)</option>' +
                    '<option value="checkin">😊 Check-in Harian</option>' +
                    '<option value="border">🖼️ Pembelian Border Shop</option>' +
                    '<option value="pet">🐾 Pembelian Barang My Pet</option>' +
                '</select>' +
                '<button type="button" class="btn-action" style="background:#64748b; width:auto; padding:7px 12px; font-size:11px; border-radius:8px;" onclick="window.muatDanRenderHistoryProfil(true)" title="Segarkan dari Server">🔄 Segarkan</button>' +
            '</div>' +
            '<div id="profil-history-list" style="display:flex; flex-direction:column; gap:8px; max-height:290px; overflow-y:auto; padding-right:2px;"></div>' +
        '</div>';

    let shopSection = document.getElementById("profil-shop-section");
    if (shopSection && shopSection.nextSibling) {
        body.insertBefore(sec, shopSection.nextSibling);
    } else {
        body.appendChild(sec);
    }
};

window.toggleBukaTutupHistoryProfil = function() {
    let drawer = document.getElementById("profil-history-drawer");
    let btn = document.getElementById("btn-toggle-history-profil");
    if (!drawer) return;

    if (drawer.style.display === "none") {
        drawer.style.display = "block";
        if (btn) btn.innerHTML = "🔼 Tutup History";
        window.muatDanRenderHistoryProfil(false);
    } else {
        drawer.style.display = "none";
        if (btn) btn.innerHTML = "📂 Buka History";
    }
};

window.muatDanRenderHistoryProfil = function(forceRefresh) {
    let listEl = document.getElementById("profil-history-list");
    let rawU = (sessionStorage.getItem("username") || "").trim();
    let cleanKey = (typeof window.normalisasiUsernameSiswa === "function")
        ? window.normalisasiUsernameSiswa(rawU)
        : rawU.toLowerCase();
    if (!cleanKey || !listEl) return;

    let lastFetch = window._cacheRiwayatFetchTime[cleanKey] || 0;
    let cacheSegar = !forceRefresh && lastFetch > 0 && (Date.now() - lastFetch < 180000);

    if (cacheSegar && Array.isArray(window._cacheRiwayatSiswa[cleanKey])) {
        window.renderDaftarHistoryProfil();
        return;
    }

    listEl.innerHTML = '<div style="text-align:center; padding:18px; font-size:12px; color:#64748b; font-weight:700;">⏳ Memuat riwayat aktivitas...</div>';

    let guru = (window.guruAktif || sessionStorage.getItem("guruTarget") || "mahardika").toLowerCase();
    let pathRiwayat = "data_guru/" + guru + "/riwayat_siswa/" + cleanKey;

    if (typeof window.bacaDataRestFirebase === "function") {
        window.bacaDataRestFirebase(pathRiwayat, function(val) {
            let arrServer = val ? (Array.isArray(val) ? val : Object.values(val)) : [];
            let lokal = Array.isArray(window._cacheRiwayatSiswa[cleanKey]) ? window._cacheRiwayatSiswa[cleanKey] : [];

            let unikMap = {};
            arrServer.concat(lokal).forEach(function(it) {
                if (!it || !it.j) return;
                let kUnik = String(it.t || it.w || "") + "_" + it.j;
                unikMap[kUnik] = it;
            });

            let hasil = Object.values(unikMap).sort(function(a, b) {
                return (Number(b.t) || 0) - (Number(a.t) || 0);
            });

            window._cacheRiwayatSiswa[cleanKey] = hasil;
            window._cacheRiwayatFetchTime[cleanKey] = Date.now();
            window.renderDaftarHistoryProfil();
        }, function() {
            window.renderDaftarHistoryProfil();
        }, { ttlMs: 180000, forceRefresh: Boolean(forceRefresh) });
    } else {
        window.renderDaftarHistoryProfil();
    }
};

window.renderDaftarHistoryProfil = function() {
    let listEl = document.getElementById("profil-history-list");
    let selFilter = document.getElementById("filter-history-profil");
    if (!listEl) return;

    let rawU = (sessionStorage.getItem("username") || "").trim();
    let cleanKey = (typeof window.normalisasiUsernameSiswa === "function")
        ? window.normalisasiUsernameSiswa(rawU)
        : rawU.toLowerCase();

    let filterVal = selFilter ? selFilter.value : "semua";
    let semua = Array.isArray(window._cacheRiwayatSiswa[cleanKey]) ? window._cacheRiwayatSiswa[cleanKey] : [];

    let terfilter = semua.filter(function(item) {
        if (!item) return false;
        if (filterVal === "semua") return true;
        return item.k === filterVal;
    });

    if (terfilter.length === 0) {
        listEl.innerHTML = '<div style="text-align:center; padding:20px 10px; font-size:12px; color:#94a3b8; font-weight:700; background:#f8fafc; border:1px dashed #cbd5e1; border-radius:8px;">Belum ada riwayat tercatat untuk kategori ini.</div>';
        return;
    }

    let gayaKat = {
        soal:       { ikon: "📝", bg: "#ebf5fb", border: "#3498db", label: "Soal", warna: "#1d4ed8" },
        flashcards: { ikon: "🃏", bg: "#ecfdf5", border: "#00E1FF", label: "Flashcards", warna: "#2370A1" },
        checkin:    { ikon: "😊", bg: "#fef9e7", border: "#f1c40f", label: "Check-in", warna: "#b45309" },
        border:     { ikon: "🖼️", bg: "#f5eef8", border: "#8e44ad", label: "Border", warna: "#7e22ce" },
        pet:        { ikon: "🐾", bg: "#e8f8f5", border: "#16a085", label: "My Pet", warna: "#0f766e" }
    };

    let esc = function(s) {
        return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    };

    let html = "";
    terfilter.slice(0, 100).forEach(function(it) {
        let g = gayaKat[it.k] || { ikon: "📌", bg: "#f8fafc", border: "#64748b", label: "Aktivitas", warna: "#334155" };
        html +=
            '<div style="background:#ffffff; border:1px solid #e2e8f0; border-left:4px solid ' + g.border + '; border-radius:8px; padding:9px 11px; display:flex; align-items:flex-start; gap:10px;">' +
                '<div style="width:32px; height:32px; border-radius:8px; background:' + g.bg + '; display:flex; align-items:center; justify-content:center; font-size:16px; flex-shrink:0;">' + g.ikon + '</div>' +
                '<div style="flex:1; min-width:0;">' +
                    '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:2px;">' +
                        '<span style="background:' + g.bg + '; color:' + g.warna + '; font-size:9.5px; font-weight:800; padding:1px 7px; border-radius:10px;">' + g.label + '</span>' +
                        '<span style="font-size:10px; color:#64748b; font-weight:700;">🕒 ' + esc(it.w || "-") + '</span>' +
                    '</div>' +
                    '<div style="font-size:12px; font-weight:800; color:#0f172a; line-height:1.35; word-break:break-word;">' + esc(it.j) + '</div>' +
                    (it.d ? '<div style="font-size:11px; color:#475569; margin-top:2px; line-height:1.35; word-break:break-word;">' + esc(it.d) + '</div>' : '') +
                '</div>' +
            '</div>';
    });

    listEl.innerHTML = html;
};