/* =========================================================================
   MODUL 6 MINI-GAMES PENYEGAR OTAK (ROTASI OTOMATIS TIAP 10 SOAL LATIHAN):
   1. Memory Match Sains (8 Pasang Kartu Laboratorium)
   2. Whack-a-Virus! (Basmi Virus, Jangan Pukul Sel Imun)
   3. Simon Says (Ingat Urutan 8-10 Ketukan Warna)
   4. Susun Kata / Bio-Anagram (Pengetahuan Umum)
   5. Tap the Good Cells! (Tangkap Sel Baik)
   6. Cari 5 Perbedaan Gambar (Spot the Difference SVG)
   ========================================================================= */

window.minigameRotationIdx = parseInt(sessionStorage.getItem('mg_rot_idx') || '0', 10) || 0;
window.minigameActiveTimers = [];
window.minigameActiveRafs = [];
window.minigameKeyHandler = null;
window.minigameOnCloseCallback = null;
window.minigameRewardClaimed = false;

window.bersihkanTimerMiniGame = function() {
    (window.minigameActiveTimers || []).forEach(function(t) {
        clearInterval(t);
        clearTimeout(t);
    });
    window.minigameActiveTimers = [];
    (window.minigameActiveRafs || []).forEach(function(id) {
        cancelAnimationFrame(id);
    });
    window.minigameActiveRafs = [];
    if (window.minigameKeyHandler) {
        document.removeEventListener('keydown', window.minigameKeyHandler, true);
        window.minigameKeyHandler = null;
    }
};

window.pasangKeyHandlerMiniGame = function(fn) {
    if (window.minigameKeyHandler) {
        document.removeEventListener('keydown', window.minigameKeyHandler, true);
    }
    window.minigameKeyHandler = fn;
    document.addEventListener('keydown', fn, true);
};

window.bukaMiniGameLatihan = function(onCloseCallback) {
    if (!window.sesiLatihanSiswa || window.sesiLatihanSiswa.disableMiniGames) {
        if (onCloseCallback) onCloseCallback();
        return;
    }

    window.bersihkanTimerMiniGame();
    window.minigameOnCloseCallback = onCloseCallback || null;
    window.minigameRewardClaimed = false;

    window.sesiLatihanSiswa.minigameAppearCount = (window.sesiLatihanSiswa.minigameAppearCount || 0) + 1;
    let appearCount = window.sesiLatihanSiswa.minigameAppearCount;

    let btnOptOut = document.getElementById('btn-fokus-tanpa-game');
    if (btnOptOut) {
        if (appearCount === 1 || appearCount % 5 === 0) {
            btnOptOut.style.display = 'inline-block';
        } else {
            btnOptOut.style.display = 'none';
        }
    }

    let totalGames = 10;
    let gameIndex = window.minigameRotationIdx % totalGames;
    let badgeUrutan = document.getElementById('minigame-badge-urutan');
    if (badgeUrutan) {
        badgeUrutan.innerText = '🎮 Istirahat Sejenak • Game ' + (gameIndex + 1) + ' dari ' + totalGames;
    }

    let modal = document.getElementById('modal-minigame-latihan');
    if (modal) {
        modal.style.display = 'flex';
        modal.style.zIndex = '1000050';
    }

    window.minigameRotationIdx = (gameIndex + 1) % totalGames;
    sessionStorage.setItem('mg_rot_idx', String(window.minigameRotationIdx));

    if (gameIndex === 0) window.mulaiGame1MemoryMatch();
    else if (gameIndex === 1) window.mulaiGame2WhackVirus();
    else if (gameIndex === 2) window.mulaiGame3SimonSays();
    else if (gameIndex === 3) window.mulaiGame4BioAnagram();
    else if (gameIndex === 4) window.mulaiGame5TapGoodCells();
    else if (gameIndex === 5) window.mulaiGame6SpotDiff();
    else if (gameIndex === 6) window.mulaiGame7FlappyBird();
    else if (gameIndex === 7) window.mulaiGame8Snake();
    else if (gameIndex === 8) window.mulaiGame9ConnectFour();
    else window.mulaiGame10Tetris();
};

window.matikanMiniGamesSesiIni = function() {
    window.bersihkanTimerMiniGame();
    if (window.sesiLatihanSiswa) {
        window.sesiLatihanSiswa.disableMiniGames = true;
    }
    let modal = document.getElementById('modal-minigame-latihan');
    if (modal) modal.style.display = 'none';
    if (window.minigameOnCloseCallback) {
        let cb = window.minigameOnCloseCallback;
        window.minigameOnCloseCallback = null;
        cb();
    }
};

window.lewatiSatuMiniGame = function() {
    window.bersihkanTimerMiniGame();
    let modal = document.getElementById('modal-minigame-latihan');
    if (modal) modal.style.display = 'none';
    if (window.minigameOnCloseCallback) {
        let cb = window.minigameOnCloseCallback;
        window.minigameOnCloseCallback = null;
        cb();
    }
};

window.selesaikanMiniGameDenganHadiah = function(pesanSukses) {
    if (window.minigameRewardClaimed) return;
    window.minigameRewardClaimed = true;
    window.bersihkanTimerMiniGame();

    if (typeof window.tambahXPSiswa === "function") {
        window.tambahXPSiswa(5, 'minigame');
    }

    let stage = document.getElementById('minigame-stage-body');
    if (stage) {
        stage.innerHTML =
            '<div style="text-align:center; padding:20px 10px;">' +
                '<div style="font-size:52px; margin-bottom:8px;">🎉</div>' +
                '<h3 style="margin:0 0 6px 0; color:#1e293b; font-size:18px;">' + (pesanSukses || 'Permainan Selesai!') + '</h3>' +
                '<p style="margin:0 0 16px 0; font-size:13px; color:#16a085; font-weight:800;">🎁 Bonus +5 XP Berhasil Ditambahkan!</p>' +
                '<button type="button" class="btn-action" style="background:#27ae60; width:auto; padding:10px 26px; border-radius:30px; font-size:14px;" onclick="window.lewatiSatuMiniGame()">' +
                    '🚀 Lanjut Latihan' +
                '</button>' +
            '</div>';
    }
};

window.jalankanTimerMiniGame = function(detikAwal, onTimeUp) {
    let sisa = detikAwal;
    let timerValEl = document.getElementById('minigame-timer-val');
    if (timerValEl) timerValEl.innerText = sisa;

    let iv = setInterval(function() {
        sisa--;
        if (timerValEl) timerValEl.innerText = Math.max(0, sisa);
        if (sisa <= 0) {
            clearInterval(iv);
            if (onTimeUp) onTimeUp();
        }
    }, 1000);
    window.minigameActiveTimers.push(iv);
};

// GAME 1: MEMORY MATCH
window.mulaiGame1MemoryMatch = function() {
    document.getElementById('minigame-title').innerText = '🧠 1. Memory Match Sains';
    document.getElementById('minigame-subtitle').innerText = 'Buka & cocokkan 8 pasang benda laboratorium di bawah ini!';
    document.getElementById('minigame-score-val').innerText = '0/8';

    let icons = ['🔬', '🧬', '🦠', '🧪', '🧫', '🫀', '🌿', '⚛️'];
    let deck = icons.concat(icons).sort(function() { return Math.random() - 0.5; });

    let stage = document.getElementById('minigame-stage-body');
    let html = '<div class="mg-memory-grid">';
    deck.forEach(function(ikon, idx) {
        html += '<div class="mg-memory-card" data-idx="' + idx + '" data-icon="' + ikon + '" onclick="window.klikKartuMemoryMatch(this)">?</div>';
    });
    html += '</div>';
    stage.innerHTML = html;

    window.mgMemoryState = { firstCard: null, lockBoard: false, matchedPairs: 0 };

    window.jalankanTimerMiniGame(45, function() {
        window.selesaikanMiniGameDenganHadiah('Waktu Selesai! Memori yang hebat!');
    });
};

window.klikKartuMemoryMatch = function(cardEl) {
    let st = window.mgMemoryState;
    if (!st || st.lockBoard) return;
    if (cardEl.classList.contains('revealed') || cardEl.classList.contains('matched')) return;

    cardEl.classList.add('revealed');
    cardEl.innerText = cardEl.getAttribute('data-icon');

    if (!st.firstCard) {
        st.firstCard = cardEl;
        return;
    }

    let secondCard = cardEl;
    if (st.firstCard.getAttribute('data-icon') === secondCard.getAttribute('data-icon')) {
        st.firstCard.classList.replace('revealed', 'matched');
        secondCard.classList.replace('revealed', 'matched');
        st.firstCard = null;
        st.matchedPairs++;
        document.getElementById('minigame-score-val').innerText = st.matchedPairs + '/8';

        if (st.matchedPairs >= 8) {
            let t = setTimeout(function() {
                window.selesaikanMiniGameDenganHadiah('Luar Biasa! Semua 8 pasang kartu berhasil ditemukan!');
            }, 350);
            window.minigameActiveTimers.push(t);
        }
    } else {
        st.lockBoard = true;
        let firstRef = st.firstCard;
        st.firstCard = null;
        let t = setTimeout(function() {
            firstRef.classList.remove('revealed');
            firstRef.innerText = '?';
            secondCard.classList.remove('revealed');
            secondCard.innerText = '?';
            st.lockBoard = false;
        }, 550);
        window.minigameActiveTimers.push(t);
    }
};

// GAME 2: WHACK-A-VIRUS
window.mulaiGame2WhackVirus = function() {
    document.getElementById('minigame-title').innerText = '🦠 2. Whack-a-Virus!';
    document.getElementById('minigame-subtitle').innerText = 'Tap Virus (🦠/👾) secepatnya! Jangan pukul Sel Imun (🛡️)!';
    document.getElementById('minigame-score-val').innerText = '0';

    let stage = document.getElementById('minigame-stage-body');
    let html = '<div class="mg-whack-grid">';
    for (let i = 0; i < 9; i++) {
        html += '<div class="mg-whack-hole" id="mg-hole-' + i + '" onclick="window.pukulLubangVirus(' + i + ')"></div>';
    }
    html += '</div>';
    stage.innerHTML = html;

    window.mgWhackScore = 0;

    let spawnIv = setInterval(function() {
        let holes = document.querySelectorAll('.mg-whack-hole');
        holes.forEach(function(h) {
            h.innerText = '';
            h.className = 'mg-whack-hole';
            h.removeAttribute('data-type');
        });

        let countSpawn = Math.random() > 0.45 ? 2 : 1;
        for (let c = 0; c < countSpawn; c++) {
            let rIdx = Math.floor(Math.random() * 9);
            let hole = document.getElementById('mg-hole-' + rIdx);
            if (hole) {
                let isGood = Math.random() < 0.22;
                hole.innerText = isGood ? '🛡️' : (Math.random() > 0.5 ? '🦠' : '👾');
                hole.className = 'mg-whack-hole ' + (isGood ? 'active-good' : 'active-virus');
                hole.setAttribute('data-type', isGood ? 'good' : 'virus');
            }
        }
    }, 700);
    window.minigameActiveTimers.push(spawnIv);

    window.jalankanTimerMiniGame(20, function() {
        window.selesaikanMiniGameDenganHadiah('Selesai! Kamu berhasil membasmi ' + window.mgWhackScore + ' virus!');
    });
};

window.pukulLubangVirus = function(idx) {
    let hole = document.getElementById('mg-hole-' + idx);
    if (!hole) return;
    let tipe = hole.getAttribute('data-type');
    if (!tipe) return;

    hole.removeAttribute('data-type');
    if (tipe === 'virus') {
        window.mgWhackScore++;
        hole.innerText = '💥';
    } else {
        window.mgWhackScore = Math.max(0, window.mgWhackScore - 1);
        hole.innerText = '⚠️';
    }
    hole.className = 'mg-whack-hole';
    document.getElementById('minigame-score-val').innerText = String(window.mgWhackScore);
};

// GAME 3: SIMON SAYS (8 - 10 KETUKAN)
window.buatPolaSimonBeragam = function(panjangKetukan) {
    let poolWajib = [0, 1, 2, 3, 0, 1, 2, 3];
    while (poolWajib.length < panjangKetukan) {
        poolWajib.push(Math.floor(Math.random() * 4));
    }
    for (let i = poolWajib.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        let temp = poolWajib[i];
        poolWajib[i] = poolWajib[j];
        poolWajib[j] = temp;
    }
    for (let k = 2; k < poolWajib.length; k++) {
        if (poolWajib[k] === poolWajib[k - 1] && poolWajib[k] === poolWajib[k - 2]) {
            poolWajib[k] = (poolWajib[k] + 1 + Math.floor(Math.random() * 3)) % 4;
        }
    }
    return poolWajib;
};

window.mulaiGame3SimonSays = function() {
    let targetKetukan = 8 + Math.floor(Math.random() * 3);
    document.getElementById('minigame-title').innerText = '⚡ 3. Simon Says: Pola ' + targetKetukan + ' Ketukan';
    document.getElementById('minigame-subtitle').innerText = 'Ingat urutan ' + targetKetukan + ' ketukan dari 4 warna tombol di bawah, lalu tirukan!';
    document.getElementById('minigame-score-val').innerText = '0/' + targetKetukan;

    let stage = document.getElementById('minigame-stage-body');
    stage.innerHTML =
        '<div id="mg-simon-status" style="font-size:13px; font-weight:800; color:#0b3954; margin-bottom:8px; text-align:center;">👀 Perhatikan pola ' + targetKetukan + ' ketukan warna...</div>' +
        '<div id="mg-simon-dots" style="display:flex; gap:5px; margin-bottom:14px; justify-content:center; flex-wrap:wrap;"></div>' +
        '<div class="mg-simon-grid">' +
            '<div class="mg-simon-pad" id="mg-pad-0" style="background:#e74c3c;" onclick="window.klikPadSimon(0)">🔴</div>' +
            '<div class="mg-simon-pad" id="mg-pad-1" style="background:#2ecc71;" onclick="window.klikPadSimon(1)">🟢</div>' +
            '<div class="mg-simon-pad" id="mg-pad-2" style="background:#3498db;" onclick="window.klikPadSimon(2)">🔵</div>' +
            '<div class="mg-simon-pad" id="mg-pad-3" style="background:#f1c40f;" onclick="window.klikPadSimon(3)">🟡</div>' +
        '</div>' +
        '<button type="button" id="btn-ulang-pola-simon" class="minigame-skip-btn" style="margin-top:14px; display:none;" onclick="window.putarUlangPolaSimon()">🔄 Putar Ulang Pola</button>';

    window.mgSimonState = {
        sequence: window.buatPolaSimonBeragam(targetKetukan),
        targetLen: targetKetukan,
        userStep: 0,
        acceptingInput: false
    };

    window.renderIndikatorTitikSimon();
    window.jalankanTimerMiniGame(50, function() {
        window.selesaikanMiniGameDenganHadiah('Waktu selesai! Latihan memori pola yang bagus!');
    });
    window.mulaiRondeSimonSays();
};

window.renderIndikatorTitikSimon = function() {
    let st = window.mgSimonState;
    let dotsEl = document.getElementById('mg-simon-dots');
    if (!st || !dotsEl) return;

    let html = '';
    for (let i = 0; i < st.targetLen; i++) {
        let done = i < st.userStep;
        let bg = done ? '#27ae60' : '#cbd5e1';
        html += '<span style="width:12px; height:12px; border-radius:50%; background:' + bg + '; display:inline-block; transition:0.2s;"></span>';
    }
    dotsEl.innerHTML = html;
};

window.nyalakanPadSimon = function(padIdx) {
    let pad = document.getElementById('mg-pad-' + padIdx);
    if (!pad) return;
    pad.classList.add('lit');
    let t = setTimeout(function() {
        pad.classList.remove('lit');
    }, 300);
    window.minigameActiveTimers.push(t);
};

window.putarUlangPolaSimon = function() {
    if (!window.mgSimonState || !window.mgSimonState.acceptingInput) return;
    window.mulaiRondeSimonSays();
};

window.mulaiRondeSimonSays = function() {
    let st = window.mgSimonState;
    if (!st) return;
    st.acceptingInput = false;
    st.userStep = 0;
    window.renderIndikatorTitikSimon();
    document.getElementById('minigame-score-val').innerText = '0/' + st.targetLen;

    let btnReplay = document.getElementById('btn-ulang-pola-simon');
    if (btnReplay) btnReplay.style.display = 'none';

    let statusEl = document.getElementById('mg-simon-status');
    if (statusEl) statusEl.innerText = '👀 Perhatikan urutan ' + st.targetLen + ' ketukan...';

    st.sequence.forEach(function(padIdx, i) {
        let t = setTimeout(function() {
            if (statusEl) statusEl.innerText = '👀 Ketukan ke-' + (i + 1) + ' dari ' + st.targetLen + '...';
            window.nyalakanPadSimon(padIdx);
            if (i === st.sequence.length - 1) {
                let t2 = setTimeout(function() {
                    st.acceptingInput = true;
                    if (statusEl) statusEl.innerText = '👆 Giliranmu! Tekan ' + st.targetLen + ' urutan warna tadi!';
                    if (btnReplay) btnReplay.style.display = 'inline-block';
                }, 420);
                window.minigameActiveTimers.push(t2);
            }
        }, (i + 1) * 520);
        window.minigameActiveTimers.push(t);
    });
};

window.klikPadSimon = function(padIdx) {
    let st = window.mgSimonState;
    if (!st || !st.acceptingInput) return;

    window.nyalakanPadSimon(padIdx);

    if (padIdx === st.sequence[st.userStep]) {
        st.userStep++;
        window.renderIndikatorTitikSimon();
        document.getElementById('minigame-score-val').innerText = st.userStep + '/' + st.targetLen;

        if (st.userStep >= st.sequence.length) {
            st.acceptingInput = false;
            let t = setTimeout(function() {
                window.selesaikanMiniGameDenganHadiah('Luar Biasa! Kamu berhasil mengingat seluruh ' + st.targetLen + ' ketukan warna dengan tepat!');
            }, 300);
            window.minigameActiveTimers.push(t);
        }
    } else {
        st.acceptingInput = false;
        let statusEl = document.getElementById('mg-simon-status');
        if (statusEl) statusEl.innerText = '❌ Urutan salah di ketukan ke-' + (st.userStep + 1) + '! Perhatikan ulang polanya...';
        let t = setTimeout(function() {
            window.mulaiRondeSimonSays();
        }, 1000);
        window.minigameActiveTimers.push(t);
    }
};

// GAME 4: SUSUN KATA PENGETAHUAN UMUM
window.mulaiGame4BioAnagram = function() {
    document.getElementById('minigame-title').innerText = '🔤 4. Susun Kata: Pengetahuan Umum';
    document.getElementById('minigame-subtitle').innerText = 'Susun huruf acak di bawah untuk menjawab pertanyaan pengetahuan umum!';
    document.getElementById('minigame-score-val').innerText = '1 Kata';

    const daftarKataUmum = [
        { kata: 'KAPUAS', hint: 'Apa nama sungai terpanjang di Indonesia yang terletak di Kalimantan Barat?' },
        { kata: 'TOBA', hint: 'Apa nama danau vulkanik terbesar di Indonesia yang berada di Sumatera Utara?' },
        { kata: 'KERINCI', hint: 'Apa nama gunung berapi tertinggi di Indonesia yang terletak di Sumatera?' },
        { kata: 'SOEKARNO', hint: 'Siapa nama tokoh proklamator sekaligus Presiden pertama Republik Indonesia?' },
        { kata: 'BOROBUDUR', hint: 'Apa nama candi Buddha terbesar di dunia yang terletak di Magelang, Jawa Tengah?' },
        { kata: 'ANGKLUNG', hint: 'Apa nama alat musik tradisional dari Jawa Barat yang terbuat dari bambu?' },
        { kata: 'GARUDA', hint: 'Apa nama burung yang menjadi lambang negara Indonesia?' },
        { kata: 'PASIFIK', hint: 'Apa nama samudra terluas dan terdalam di permukaan bumi?' },
        { kata: 'SAHARA', hint: 'Apa nama gurun pasir panas terluas di dunia yang terletak di benua Afrika?' },
        { kata: 'RENDANG', hint: 'Apa nama masakan khas Sumatera Barat yang pernah dinobatkan sebagai makanan terenak di dunia?' },
        { kata: 'MAJAPAHIT', hint: 'Apa nama kerajaan besar di Nusantara yang memiliki mahapatih bernama Gajah Mada?' },
        { kata: 'MONAS', hint: 'Apa singkatan dari tugu peringatan kemerdekaan yang menjadi ikon kota Jakarta?' },
        { kata: 'SUMATERA', hint: 'Apa nama pulau besar di bagian paling barat Indonesia yang membentang dari Aceh hingga Lampung?' },
        { kata: 'BATIK', hint: 'Apa nama kain bergambar khas Indonesia yang diakui UNESCO sebagai warisan budaya dunia?' },
        { kata: 'TOKYO', hint: 'Apa nama ibu kota dari negara Jepang?' }
    ];

    let terpilih = daftarKataUmum[Math.floor(Math.random() * daftarKataUmum.length)];
    let hurufAsli = terpilih.kata.split('');
    let hurufAcak = hurufAsli.slice().sort(function() { return Math.random() - 0.5; });
    if (hurufAcak.join('') === terpilih.kata) hurufAcak.reverse();

    window.mgAnagramState = {
        target: terpilih.kata,
        hint: terpilih.hint,
        shuffled: hurufAcak,
        pickedIndices: []
    };

    window.renderUIBioAnagram();
    window.jalankanTimerMiniGame(35, function() {
        window.selesaikanMiniGameDenganHadiah('Waktu habis! Jawaban yang benar adalah: ' + terpilih.kata);
    });
};

window.renderUIBioAnagram = function() {
    let st = window.mgAnagramState;
    let stage = document.getElementById('minigame-stage-body');
    if (!st || !stage) return;

    let currentWord = st.pickedIndices.map(function(i) { return st.shuffled[i]; }).join('');

    let slotsHtml = '';
    for (let i = 0; i < st.target.length; i++) {
        let char = currentWord[i] || '';
        slotsHtml += '<div class="mg-anagram-slot" onclick="window.hapusHurufTerakhirAnagram()">' + char + '</div>';
    }

    let tilesHtml = '';
    st.shuffled.forEach(function(ch, idx) {
        let isUsed = st.pickedIndices.includes(idx) ? ' used' : '';
        tilesHtml += '<button type="button" class="mg-anagram-tile' + isUsed + '" onclick="window.pilihHurufAnagram(' + idx + ')">' + ch + '</button>';
    });

    stage.innerHTML =
        '<div style="background:#fef9e7; border:1px solid #f9e79f; padding:10px 14px; border-radius:8px; font-size:12px; color:#9a3412; text-align:center; width:100%; box-sizing:border-box;">' +
            '💡 <b>Petunjuk:</b> "' + st.hint + '"' +
        '</div>' +
        '<div class="mg-anagram-slots">' + slotsHtml + '</div>' +
        '<div class="mg-anagram-tiles">' + tilesHtml + '</div>' +
        '<div style="margin-top:14px;">' +
            '<button type="button" class="minigame-skip-btn" onclick="window.hapusHurufTerakhirAnagram()">⌫ Hapus Huruf</button>' +
        '</div>';

    if (currentWord.length === st.target.length) {
        if (currentWord === st.target) {
            let t = setTimeout(function() {
                window.selesaikanMiniGameDenganHadiah('Tepat sekali! Jawabannya adalah ' + st.target + '!');
            }, 250);
            window.minigameActiveTimers.push(t);
        } else {
            let t = setTimeout(function() {
                st.pickedIndices = [];
                window.renderUIBioAnagram();
            }, 450);
            window.minigameActiveTimers.push(t);
        }
    }
};

window.pilihHurufAnagram = function(idx) {
    let st = window.mgAnagramState;
    if (!st || st.pickedIndices.includes(idx)) return;
    if (st.pickedIndices.length < st.target.length) {
        st.pickedIndices.push(idx);
        window.renderUIBioAnagram();
    }
};

window.hapusHurufTerakhirAnagram = function() {
    let st = window.mgAnagramState;
    if (!st || st.pickedIndices.length === 0) return;
    st.pickedIndices.pop();
    window.renderUIBioAnagram();
};

// GAME 5: TAP THE GOOD CELLS
window.mulaiGame5TapGoodCells = function() {
    document.getElementById('minigame-title').innerText = '🛡️ 5. Tap the Good Cells!';
    document.getElementById('minigame-subtitle').innerText = 'Tap Sel Baik (🛡️/💊/🧬) dan hindari Racun/Patogen (🦠/☠️)!';
    document.getElementById('minigame-score-val').innerText = '0';

    let stage = document.getElementById('minigame-stage-body');
    stage.innerHTML = '<div id="mg-cells-arena" class="mg-cells-arena"></div>';

    window.mgCellsScore = 0;

    let spawnIv = setInterval(function() {
        let arena = document.getElementById('mg-cells-arena');
        if (!arena) return;

        let cell = document.createElement('div');
        let isGood = Math.random() < 0.72;
        let goodIcons = ['🛡️', '💊', '🧬'];
        let badIcons = ['🦠', '☠️'];

        cell.className = 'mg-floating-cell ' + (isGood ? 'good-cell' : 'bad-cell');
        cell.innerText = isGood
            ? goodIcons[Math.floor(Math.random() * goodIcons.length)]
            : badIcons[Math.floor(Math.random() * badIcons.length)];

        let maxX = Math.max(20, arena.clientWidth - 54);
        let maxY = Math.max(20, arena.clientHeight - 54);
        cell.style.left = Math.floor(Math.random() * maxX) + 'px';
        cell.style.top = Math.floor(Math.random() * maxY) + 'px';

        cell.onclick = function() {
            if (isGood) {
                window.mgCellsScore++;
                cell.innerText = '✨';
            } else {
                window.mgCellsScore = Math.max(0, window.mgCellsScore - 1);
                cell.innerText = '💥';
            }
            document.getElementById('minigame-score-val').innerText = String(window.mgCellsScore);
            setTimeout(function() { if (cell.parentNode) cell.remove(); }, 120);
        };

        arena.appendChild(cell);

        let removeTimer = setTimeout(function() {
            if (cell.parentNode) cell.remove();
        }, 1600);
        window.minigameActiveTimers.push(removeTimer);
    }, 520);
    window.minigameActiveTimers.push(spawnIv);

    window.jalankanTimerMiniGame(20, function() {
        window.selesaikanMiniGameDenganHadiah('Selesai! Kamu berhasil mengumpulkan ' + window.mgCellsScore + ' Sel Baik!');
    });
};

// GAME 6: CARI 5 PERBEDAAN GAMBAR
window.DAFTAR_TEMA_SPOT_DIFF = [
    {
        judul: "Pemandangan Pagi di Pegunungan",
        baseSVG:
            '<rect x="0" y="0" width="240" height="170" fill="#bae6fd"/>' +
            '<polygon points="10,135 75,55 140,135" fill="#64748b"/>' +
            '<polygon points="75,55 57,78 93,78" fill="#f8fafc"/>' +
            '<polygon points="95,135 165,45 235,135" fill="#475569"/>' +
            '<rect x="0" y="130" width="240" height="40" fill="#4ade80"/>' +
            '<rect x="35" y="95" width="46" height="36" fill="#fef08a" stroke="#ca8a04" stroke-width="1.5"/>' +
            '<polygon points="30,95 58,72 86,95" fill="#ef4444"/>' +
            '<rect x="190" y="102" width="10" height="30" fill="#78350f"/>' +
            '<circle cx="195" cy="92" r="18" fill="#16a34a"/>',
        diffs: [
            { id: 0, x: 35, y: 30, r: 20, svgA: '<circle cx="35" cy="30" r="14" fill="#facc15"/>', svgB: '<circle cx="35" cy="30" r="14" fill="#fb923c"/>' },
            { id: 1, x: 120, y: 32, r: 22, svgA: '<ellipse cx="120" cy="32" rx="18" ry="9" fill="#ffffff"/>', svgB: '' },
            { id: 2, x: 58, y: 115, r: 18, svgA: '<rect x="52" y="108" width="12" height="23" fill="#92400e"/>', svgB: '<rect x="52" y="108" width="12" height="23" fill="#2563eb"/>' },
            { id: 3, x: 195, y: 88, r: 20, svgA: '<circle cx="189" cy="88" r="3.5" fill="#ef4444"/><circle cx="201" cy="94" r="3.5" fill="#ef4444"/>', svgB: '' },
            { id: 4, x: 135, y: 150, r: 20, svgA: '<circle cx="135" cy="150" r="6" fill="#ec4899"/><circle cx="135" cy="150" r="2.5" fill="#facc15"/>', svgB: '<circle cx="135" cy="150" r="6" fill="#a855f7"/><circle cx="135" cy="150" r="2.5" fill="#ffffff"/>' }
        ]
    },
    {
        judul: "Meja Belajar & Eksperimen",
        baseSVG:
            '<rect x="0" y="0" width="240" height="170" fill="#f1f5f9"/>' +
            '<rect x="0" y="125" width="240" height="45" fill="#d97706"/>' +
            '<rect x="75" y="45" width="85" height="58" rx="5" fill="#1e293b" stroke="#475569" stroke-width="3"/>' +
            '<rect x="108" y="103" width="18" height="16" fill="#64748b"/>' +
            '<rect x="92" y="118" width="50" height="7" rx="3" fill="#475569"/>' +
            '<rect x="15" y="25" width="45" height="6" fill="#78350f"/>' +
            '<rect x="185" y="96" width="22" height="28" rx="3" fill="#ef4444"/>',
        diffs: [
            { id: 0, x: 195, y: 32, r: 22, svgA: '<circle cx="195" cy="32" r="15" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><line x1="195" y1="32" x2="195" y2="21" stroke="#0f172a" stroke-width="2"/><line x1="195" y1="32" x2="203" y2="32" stroke="#0f172a" stroke-width="2"/>', svgB: '<circle cx="195" cy="32" r="15" fill="#fef08a" stroke="#0f172a" stroke-width="2"/><line x1="195" y1="32" x2="195" y2="21" stroke="#0f172a" stroke-width="2"/><line x1="195" y1="32" x2="186" y2="32" stroke="#0f172a" stroke-width="2"/>' },
            { id: 1, x: 37, y: 16, r: 20, svgA: '<rect x="22" y="8" width="9" height="17" fill="#3b82f6"/><rect x="33" y="6" width="9" height="19" fill="#10b981"/>', svgB: '<rect x="22" y="8" width="9" height="17" fill="#3b82f6"/>' },
            { id: 2, x: 117, y: 74, r: 22, svgA: '<circle cx="117" cy="74" r="12" fill="#38bdf8"/>', svgB: '<polygon points="117,60 131,86 103,86" fill="#f43f5e"/>' },
            { id: 3, x: 196, y: 83, r: 20, svgA: '<path d="M192,92 Q190,82 195,76 M200,92 Q198,82 203,76" stroke="#94a3b8" stroke-width="2" fill="none"/>', svgB: '' },
            { id: 4, x: 42, y: 145, r: 22, svgA: '<rect x="25" y="140" width="36" height="8" rx="3" fill="#22c55e"/>', svgB: '<rect x="25" y="140" width="36" height="8" rx="3" fill="#a855f7"/>' }
        ]
    },
    {
        judul: "Petualangan Bawah Laut",
        baseSVG:
            '<rect x="0" y="0" width="240" height="170" fill="#0284c7"/>' +
            '<rect x="0" y="140" width="240" height="30" fill="#fde047"/>' +
            '<ellipse cx="115" cy="75" rx="45" ry="24" fill="#facc15" stroke="#ca8a04" stroke-width="2"/>' +
            '<rect x="105" y="40" width="16" height="14" fill="#eab308"/>' +
            '<rect x="105" y="36" width="24" height="6" rx="2" fill="#ca8a04"/>' +
            '<path d="M25,140 Q18,115 28,95 Q35,115 28,140" fill="#16a34a"/>' +
            '<path d="M38,140 Q45,118 36,102 Q28,118 38,140" fill="#15803d"/>',
        diffs: [
            { id: 0, x: 115, y: 75, r: 20, svgA: '<circle cx="115" cy="75" r="10" fill="#bae6fd" stroke="#0369a1" stroke-width="2"/>', svgB: '<rect x="105" y="65" width="20" height="20" rx="3" fill="#bae6fd" stroke="#0369a1" stroke-width="2"/>' },
            { id: 1, x: 64, y: 75, r: 18, svgA: '<polygon points="70,75 56,64 56,86" fill="#ef4444"/>', svgB: '<polygon points="70,75 56,64 56,86" fill="#22c55e"/>' },
            { id: 2, x: 195, y: 45, r: 22, svgA: '<ellipse cx="195" cy="45" rx="14" ry="8" fill="#fb923c"/><polygon points="209,45 220,38 220,52" fill="#fb923c"/>', svgB: '<ellipse cx="195" cy="45" rx="14" ry="8" fill="#f472b6"/><polygon points="209,45 220,38 220,52" fill="#f472b6"/>' },
            { id: 3, x: 48, y: 38, r: 20, svgA: '<circle cx="48" cy="45" r="5" fill="#e0f2fe"/><circle cx="54" cy="32" r="3.5" fill="#e0f2fe"/>', svgB: '' },
            { id: 4, x: 180, y: 148, r: 20, svgA: '<polygon points="180,136 184,145 194,146 186,152 188,161 180,156 172,161 174,152 166,146 176,145" fill="#f97316"/>', svgB: '' }
        ]
    }
];

window.mulaiGame6SpotDiff = function() {
    let temaList = window.DAFTAR_TEMA_SPOT_DIFF;
    let tema = temaList[Math.floor(Math.random() * temaList.length)];

    document.getElementById('minigame-title').innerText = '🔍 6. Cari 5 Perbedaan Gambar';
    document.getElementById('minigame-subtitle').innerText = 'Sentuh/klik langsung pada 5 bagian yang berbeda antara Gambar 1 dan Gambar 2!';
    document.getElementById('minigame-score-val').innerText = '0/5';

    window.mgSpotState = { tema: tema, foundIds: [] };
    window.renderUISpotDiff();

    window.jalankanTimerMiniGame(45, function() {
        window.selesaikanMiniGameDenganHadiah('Waktu selesai! Kamu menemukan ' + window.mgSpotState.foundIds.length + ' dari 5 perbedaan!');
    });
};

window.renderUISpotDiff = function() {
    let st = window.mgSpotState;
    let stage = document.getElementById('minigame-stage-body');
    if (!st || !stage) return;

    let diffLayerA = '', diffLayerB = '', ringsLayer = '';
    st.tema.diffs.forEach(function(d) {
        diffLayerA += d.svgA;
        diffLayerB += d.svgB;
        if (st.foundIds.includes(d.id)) {
            ringsLayer += '<circle cx="' + d.x + '" cy="' + d.y + '" r="16" fill="none" stroke="#22c55e" stroke-width="3.5"/>';
            ringsLayer += '<circle cx="' + d.x + '" cy="' + d.y + '" r="16" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-dasharray="3,3"/>';
        }
    });

    stage.innerHTML =
        '<div style="font-size:12px; font-weight:800; color:#0b3954; margin-bottom:8px;">🖼️ Tema: ' + st.tema.judul + ' (Ditemukan: ' + st.foundIds.length + '/5)</div>' +
        '<div class="mg-spot-wrapper">' +
            '<div class="mg-spot-box">' +
                '<div class="mg-spot-label">GAMBAR 1</div>' +
                '<svg viewBox="0 0 240 170" class="mg-spot-svg" onclick="window.klikGambarSpotDiff(event, this)">' +
                    st.tema.baseSVG + diffLayerA + ringsLayer +
                '</svg>' +
            '</div>' +
            '<div class="mg-spot-box">' +
                '<div class="mg-spot-label">GAMBAR 2</div>' +
                '<svg viewBox="0 0 240 170" class="mg-spot-svg" onclick="window.klikGambarSpotDiff(event, this)">' +
                    st.tema.baseSVG + diffLayerB + ringsLayer +
                '</svg>' +
            '</div>' +
        '</div>';
};

window.klikGambarSpotDiff = function(evt, svgEl) {
    let st = window.mgSpotState;
    if (!st) return;

    let rect = svgEl.getBoundingClientRect();
    let scaleX = 240 / rect.width;
    let scaleY = 170 / rect.height;
    let clickX = (evt.clientX - rect.left) * scaleX;
    let clickY = (evt.clientY - rect.top) * scaleY;

    let hitDiff = null;
    st.tema.diffs.forEach(function(d) {
        if (!st.foundIds.includes(d.id)) {
            let dist = Math.hypot(clickX - d.x, clickY - d.y);
            if (dist <= (d.r || 22)) hitDiff = d;
        }
    });

    if (hitDiff) {
        st.foundIds.push(hitDiff.id);
        document.getElementById('minigame-score-val').innerText = st.foundIds.length + '/5';
        window.renderUISpotDiff();

        if (st.foundIds.length >= 5) {
            let t = setTimeout(function() {
                window.selesaikanMiniGameDenganHadiah('Mata Elang! Kamu berhasil menemukan kelima perbedaan pada gambar!');
            }, 350);
            window.minigameActiveTimers.push(t);
        }
    } else {
        let missMark = document.createElementNS("http://www.w3.org/2000/svg", "text");
        missMark.setAttribute("x", clickX - 6);
        missMark.setAttribute("y", clickY + 6);
        missMark.setAttribute("fill", "#ef4444");
        missMark.setAttribute("font-size", "16");
        missMark.setAttribute("font-weight", "bold");
        missMark.textContent = "✕";
        svgEl.appendChild(missMark);
        setTimeout(function() { if (missMark.parentNode) missMark.remove(); }, 450);
    }
};

// =========================================================================
// GAME 7: FLAPPY BIO-BIRD (BATAS 60 DETIK)
// =========================================================================
window.mulaiGame7FlappyBird = function() {
    document.getElementById('minigame-title').innerText = '🐦 7. Flappy Bio-Bird (60 dtk)';
    document.getElementById('minigame-subtitle').innerText = 'Tap layar atau tekan Spasi untuk terbang melewati celah pipa!';
    document.getElementById('minigame-score-val').innerText = '0';

    let stage = document.getElementById('minigame-stage-body');
    stage.innerHTML =
        '<div style="display:flex; flex-direction:column; align-items:center; gap:8px; width:100%;">' +
            '<canvas id="mg-flappy-cvs" width="320" height="250" style="width:100%; max-width:340px; border-radius:12px; border:3px solid #0284c7; background:#bae6fd; touch-action:manipulation; cursor:pointer;"></canvas>' +
            '<button type="button" id="mg-flappy-btn" class="btn-action" style="background:#0284c7; width:auto; padding:8px 26px; border-radius:999px; font-size:13px;">🕊️ Kepak Sayap (Spasi / Tap)</button>' +
        '</div>';

    let cvs = document.getElementById('mg-flappy-cvs');
    let ctx = cvs.getContext('2d');
    let st = { y: 120, vy: 0, score: 0, pipes: [], frame: 0, alive: true };

    let flap = function() {
        if (!st.alive) return;
        st.vy = -4.6;
    };
    cvs.addEventListener('pointerdown', function(e) { e.preventDefault(); flap(); });
    document.getElementById('mg-flappy-btn').addEventListener('pointerdown', function(e) { e.preventDefault(); flap(); });
    window.pasangKeyHandlerMiniGame(function(e) {
        if (e.code === 'Space' || e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
            e.preventDefault(); e.stopPropagation(); flap();
        }
    });

    function loop() {
        if (!st.alive || window.minigameRewardClaimed) return;
        st.frame++;
        st.vy += 0.24;
        st.y += st.vy;

        if (st.frame % 88 === 1) {
            let gap = 78;
            let topH = 28 + Math.floor(Math.random() * (250 - gap - 66));
            st.pipes.push({ x: 325, topH: topH, gap: gap, passed: false });
        }

        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(0, 0, 320, 250);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(0, 232, 320, 18);

        for (let i = st.pipes.length - 1; i >= 0; i--) {
            let p = st.pipes[i];
            p.x -= 2.1;
            ctx.fillStyle = '#16a34a';
            ctx.fillRect(p.x, 0, 38, p.topH);
            ctx.fillRect(p.x, p.topH + p.gap, 38, 232 - (p.topH + p.gap));
            ctx.strokeStyle = '#14532d';
            ctx.lineWidth = 2;
            ctx.strokeRect(p.x, 0, 38, p.topH);
            ctx.strokeRect(p.x, p.topH + p.gap, 38, 232 - (p.topH + p.gap));

            if (!p.passed && p.x + 38 < 70) {
                p.passed = true;
                st.score++;
                document.getElementById('minigame-score-val').innerText = String(st.score);
            }
            if (70 + 10 > p.x && 70 - 10 < p.x + 38) {
                if (st.y - 10 < p.topH || st.y + 10 > p.topH + p.gap) st.alive = false;
            }
            if (p.x < -45) st.pipes.splice(i, 1);
        }

        // Burung
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(70, st.y, 11, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(74, st.y - 3, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(80, st.y - 2); ctx.lineTo(88, st.y + 1); ctx.lineTo(80, st.y + 4); ctx.fill();

        if (st.y < 10 || st.y > 224) st.alive = false;

        if (!st.alive) {
            window.selesaikanMiniGameDenganHadiah('Keren! Skor Flappy Bio-Bird kamu: ' + st.score + ' pipa!');
            return;
        }
        let rafId = requestAnimationFrame(loop);
        window.minigameActiveRafs.push(rafId);
    }

    window.jalankanTimerMiniGame(60, function() {
        st.alive = false;
        window.selesaikanMiniGameDenganHadiah('Waktu 60 detik selesai! Skor Flappy Bio-Bird: ' + st.score + ' pipa!');
    });
    window.minigameActiveRafs.push(requestAnimationFrame(loop));
};

// =========================================================================
// GAME 8: BIO-SNAKE (BATAS 60 DETIK)
// =========================================================================
window.mulaiGame8Snake = function() {
    document.getElementById('minigame-title').innerText = '🐍 8. Bio-Snake (60 dtk)';
    document.getElementById('minigame-subtitle').innerText = 'Arahkan ular memakan nutrisi (🍎) sebanyak-banyaknya dalam 60 detik!';
    document.getElementById('minigame-score-val').innerText = '0';

    let stage = document.getElementById('minigame-stage-body');
    stage.innerHTML =
        '<div style="display:flex; flex-direction:column; align-items:center; gap:8px; width:100%;">' +
            '<canvas id="mg-snake-cvs" width="300" height="220" style="width:100%; max-width:320px; border-radius:10px; border:3px solid #15803d; background:#0f172a;"></canvas>' +
            '<div style="display:grid; grid-template-columns:repeat(3,46px); gap:5px; justify-content:center;">' +
                '<div></div><button type="button" class="btn-action" style="background:#334155; padding:7px 0;" onclick="window.mgSnakeSetDir(0,-1)">▲</button><div></div>' +
                '<button type="button" class="btn-action" style="background:#334155; padding:7px 0;" onclick="window.mgSnakeSetDir(-1,0)">◀</button>' +
                '<button type="button" class="btn-action" style="background:#334155; padding:7px 0;" onclick="window.mgSnakeSetDir(0,1)">▼</button>' +
                '<button type="button" class="btn-action" style="background:#334155; padding:7px 0;" onclick="window.mgSnakeSetDir(1,0)">▶</button>' +
            '</div>' +
        '</div>';

    let cvs = document.getElementById('mg-snake-cvs');
    let ctx = cvs.getContext('2d');
    let cols = 15, rows = 11, sz = 20;
    let snake = [{ x: 7, y: 5 }, { x: 6, y: 5 }, { x: 5, y: 5 }];
    let dir = { x: 1, y: 0 }, nextDir = { x: 1, y: 0 }, score = 0;
    let spawnFood = function() {
        let f;
        do { f = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) }; }
        while (snake.some(function(s) { return s.x === f.x && s.y === f.y; }));
        return f;
    };
    let food = spawnFood();

    window.mgSnakeSetDir = function(dx, dy) {
        if (dx === -dir.x && dy === -dir.y) return;
        nextDir = { x: dx, y: dy };
    };

    window.pasangKeyHandlerMiniGame(function(e) {
        let k = e.key.toLowerCase();
        if (k === 'arrowup' || k === 'w') { e.preventDefault(); e.stopPropagation(); window.mgSnakeSetDir(0, -1); }
        else if (k === 'arrowdown' || k === 's') { e.preventDefault(); e.stopPropagation(); window.mgSnakeSetDir(0, 1); }
        else if (k === 'arrowleft' || k === 'a') { e.preventDefault(); e.stopPropagation(); window.mgSnakeSetDir(-1, 0); }
        else if (k === 'arrowright' || k === 'd') { e.preventDefault(); e.stopPropagation(); window.mgSnakeSetDir(1, 0); }
    });

    let iv = setInterval(function() {
        if (window.minigameRewardClaimed) return;
        dir = nextDir;
        let head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
        let hitSelf = snake.some(function(s) { return s.x === head.x && s.y === head.y; });
        if (head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows || hitSelf) {
            window.selesaikanMiniGameDenganHadiah('Seru! Bio-Snake mengumpulkan ' + score + ' nutrisi!');
            return;
        }
        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) {
            score++;
            document.getElementById('minigame-score-val').innerText = String(score);
            food = spawnFood();
        } else {
            snake.pop();
        }

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 300, 220);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(food.x * sz + 10, food.y * sz + 10, 7, 0, Math.PI * 2); ctx.fill();
        snake.forEach(function(s, i) {
            ctx.fillStyle = i === 0 ? '#4ade80' : '#22c55e';
            ctx.fillRect(s.x * sz + 2, s.y * sz + 2, sz - 4, sz - 4);
        });
    }, 155);
    window.minigameActiveTimers.push(iv);

    window.jalankanTimerMiniGame(60, function() {
        window.selesaikanMiniGameDenganHadiah('Waktu 60 detik selesai! Skor Bio-Snake: ' + score + ' nutrisi!');
    });
};

// =========================================================================
// GAME 9: CONNECT FOUR vs BOT (BATAS 60 DETIK)
// =========================================================================
window.mulaiGame9ConnectFour = function() {
    document.getElementById('minigame-title').innerText = '🔴 9. Connect Four vs Bot (60 dtk)';
    document.getElementById('minigame-subtitle').innerText = 'Klik kolom untuk menjatuhkan koin Merah (🔴). Susun 4 beruntun lebih dulu!';
    document.getElementById('minigame-score-val').innerText = 'Giliranmu';

    let rows = 6, cols = 7;
    let board = Array.from({ length: rows }, function() { return new Array(cols).fill(0); });
    window._mgC4State = { board: board, locked: false };

    let cekMenang = function(b, p) {
        let dirs = [[1,0],[0,1],[1,1],[1,-1]];
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (b[r][c] !== p) continue;
                for (let d = 0; d < 4; d++) {
                    let ok = true;
                    for (let k = 1; k < 4; k++) {
                        let nr = r + dirs[d][1] * k, nc = c + dirs[d][0] * k;
                        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || b[nr][nc] !== p) { ok = false; break; }
                    }
                    if (ok) return true;
                }
            }
        }
        return false;
    };

    let dropRow = function(b, col) {
        for (let r = rows - 1; r >= 0; r--) if (b[r][col] === 0) return r;
        return -1;
    };

    let render = function() {
        let stage = document.getElementById('minigame-stage-body');
        if (!stage) return;
        let html = '<div style="display:grid; grid-template-columns:repeat(7,1fr); gap:5px; background:#1d4ed8; padding:8px; border-radius:12px; width:100%; max-width:320px; margin:0 auto;">';
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                let v = board[r][c];
                let colCss = v === 1 ? '#ef4444' : (v === 2 ? '#facc15' : '#f8fafc');
                html += '<button type="button" onclick="window.mgC4Drop(' + c + ')" style="aspect-ratio:1/1; border-radius:50%; border:2px solid #1e3a8a; background:' + colCss + '; cursor:pointer; padding:0;"></button>';
            }
        }
        html += '</div>';
        stage.innerHTML = html;
    };

    window.mgC4Drop = function(col) {
        let st = window._mgC4State;
        if (!st || st.locked || window.minigameRewardClaimed) return;
        let r = dropRow(board, col);
        if (r === -1) return;
        board[r][col] = 1;
        render();

        if (cekMenang(board, 1)) {
            st.locked = true;
            window.minigameActiveTimers.push(setTimeout(function() {
                window.selesaikanMiniGameDenganHadiah('🏆 Hebat! Kamu mengalahkan Bot di Connect Four!');
            }, 300));
            return;
        }
        if (board[0].every(function(v) { return v !== 0; })) {
            st.locked = true;
            window.selesaikanMiniGameDenganHadiah('🤝 Permainan Connect Four berakhir Seri!');
            return;
        }

        st.locked = true;
        document.getElementById('minigame-score-val').innerText = 'Bot...';
        window.minigameActiveTimers.push(setTimeout(function() {
            if (window.minigameRewardClaimed) return;
            let avail = [];
            for (let c = 0; c < cols; c++) if (dropRow(board, c) !== -1) avail.push(c);
            if (avail.length === 0) return window.selesaikanMiniGameDenganHadiah('🤝 Seri!');

            let pick = avail[Math.floor(Math.random() * avail.length)];
            for (let p of [2, 1]) {
                let found = -1;
                avail.forEach(function(c) {
                    let rr = dropRow(board, c);
                    board[rr][c] = p;
                    if (cekMenang(board, p)) found = c;
                    board[rr][c] = 0;
                });
                if (found !== -1) { pick = found; break; }
            }
            board[dropRow(board, pick)][pick] = 2;
            render();
            if (cekMenang(board, 2)) {
                window.minigameActiveTimers.push(setTimeout(function() {
                    window.selesaikanMiniGameDenganHadiah('Bot menang kali ini — pemanasan strategi yang seru!');
                }, 350));
                return;
            }
            st.locked = false;
            document.getElementById('minigame-score-val').innerText = 'Giliranmu';
        }, 320));
    };

    render();
    window.jalankanTimerMiniGame(60, function() {
        window._mgC4State.locked = true;
        window.selesaikanMiniGameDenganHadiah('Waktu 60 detik selesai! Duel Connect Four yang seru!');
    });
};

// =========================================================================
// GAME 10: BIO-TETRIS (BATAS 60 DETIK)
// =========================================================================
window.mulaiGame10Tetris = function() {
    document.getElementById('minigame-title').innerText = '🧱 10. Bio-Tetris (60 dtk)';
    document.getElementById('minigame-subtitle').innerText = 'Susun balok hingga baris penuh dalam 60 detik! (Panah / Tombol Bawah)';
    document.getElementById('minigame-score-val').innerText = '0';

    let stage = document.getElementById('minigame-stage-body');
    stage.innerHTML =
        '<div style="display:flex; flex-direction:column; align-items:center; gap:8px; width:100%;">' +
            '<canvas id="mg-tetris-cvs" width="180" height="252" style="border-radius:10px; border:3px solid #4f46e5; background:#0f172a;"></canvas>' +
            '<div style="display:flex; gap:6px; justify-content:center; width:100%; max-width:260px;">' +
                '<button type="button" class="btn-action" style="background:#334155; padding:8px; flex:1;" onclick="window.mgTetrisAct(\'left\')">◀</button>' +
                '<button type="button" class="btn-action" style="background:#4f46e5; padding:8px; flex:1;" onclick="window.mgTetrisAct(\'rot\')">↻</button>' +
                '<button type="button" class="btn-action" style="background:#334155; padding:8px; flex:1;" onclick="window.mgTetrisAct(\'right\')">▶</button>' +
                '<button type="button" class="btn-action" style="background:#0284c7; padding:8px; flex:1;" onclick="window.mgTetrisAct(\'down\')">▼</button>' +
            '</div>' +
        '</div>';

    let cvs = document.getElementById('mg-tetris-cvs');
    let ctx = cvs.getContext('2d');
    let cols = 10, rows = 14, sz = 18;
    let grid = Array.from({ length: rows }, function() { return new Array(cols).fill(0); });
    let shapes = [
        { m: [[1,1,1,1]], c: '#38bdf8' },
        { m: [[1,1],[1,1]], c: '#facc15' },
        { m: [[0,1,0],[1,1,1]], c: '#a855f7' },
        { m: [[1,0,0],[1,1,1]], c: '#f97316' },
        { m: [[0,0,1],[1,1,1]], c: '#3b82f6' },
        { m: [[0,1,1],[1,1,0]], c: '#22c55e' },
        { m: [[1,1,0],[0,1,1]], c: '#ef4444' }
    ];
    let score = 0;

    let spawn = function() {
        let s = shapes[Math.floor(Math.random() * shapes.length)];
        return { m: s.m.map(function(r) { return r.slice(); }), c: s.c, x: 3, y: 0 };
    };
    let cur = spawn();

    let collide = function(mat, ox, oy) {
        for (let r = 0; r < mat.length; r++) {
            for (let c = 0; c < mat[r].length; c++) {
                if (!mat[r][c]) continue;
                let nx = ox + c, ny = oy + r;
                if (nx < 0 || nx >= cols || ny >= rows || (ny >= 0 && grid[ny][nx])) return true;
            }
        }
        return false;
    };

    let draw = function() {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 180, 252);
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (grid[r][c]) {
                    ctx.fillStyle = grid[r][c];
                    ctx.fillRect(c * sz + 1, r * sz + 1, sz - 2, sz - 2);
                }
            }
        }
        ctx.fillStyle = cur.c;
        cur.m.forEach(function(row, r) {
            row.forEach(function(val, c) {
                if (val) ctx.fillRect((cur.x + c) * sz + 1, (cur.y + r) * sz + 1, sz - 2, sz - 2);
            });
        });
    };

    let lockAndNext = function() {
        cur.m.forEach(function(row, r) {
            row.forEach(function(val, c) {
                if (val && cur.y + r >= 0) grid[cur.y + r][cur.x + c] = cur.c;
            });
        });
        for (let r = rows - 1; r >= 0; r--) {
            if (grid[r].every(Boolean)) {
                grid.splice(r, 1);
                grid.unshift(new Array(cols).fill(0));
                score += 100;
                r++;
            }
        }
        score += 10;
        document.getElementById('minigame-score-val').innerText = String(score);
        cur = spawn();
        if (collide(cur.m, cur.x, cur.y)) {
            window.selesaikanMiniGameDenganHadiah('Bagus! Skor Bio-Tetris kamu: ' + score + ' poin!');
        }
    };

    window.mgTetrisAct = function(act) {
        if (window.minigameRewardClaimed) return;
        if (act === 'left' && !collide(cur.m, cur.x - 1, cur.y)) cur.x--;
        else if (act === 'right' && !collide(cur.m, cur.x + 1, cur.y)) cur.x++;
        else if (act === 'down') {
            if (!collide(cur.m, cur.x, cur.y + 1)) cur.y++;
            else lockAndNext();
        } else if (act === 'rot') {
            let rot = cur.m[0].map(function(_, i) { return cur.m.map(function(row) { return row[i]; }).reverse(); });
            if (!collide(rot, cur.x, cur.y)) cur.m = rot;
        }
        draw();
    };

    window.pasangKeyHandlerMiniGame(function(e) {
        let k = e.key.toLowerCase();
        if (k === 'arrowleft' || k === 'a') { e.preventDefault(); e.stopPropagation(); window.mgTetrisAct('left'); }
        else if (k === 'arrowright' || k === 'd') { e.preventDefault(); e.stopPropagation(); window.mgTetrisAct('right'); }
        else if (k === 'arrowup' || k === 'w' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); window.mgTetrisAct('rot'); }
        else if (k === 'arrowdown' || k === 's') { e.preventDefault(); e.stopPropagation(); window.mgTetrisAct('down'); }
    });

    draw();
    let iv = setInterval(function() { window.mgTetrisAct('down'); }, 450);
    window.minigameActiveTimers.push(iv);

    window.jalankanTimerMiniGame(60, function() {
        window.selesaikanMiniGameDenganHadiah('Waktu 60 detik selesai! Skor Bio-Tetris: ' + score + ' poin!');
    });
};