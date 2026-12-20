/**
 * js/games.js
 * Modul Pembelajaran Interaktif:
 * 1. Eksplorasi 5 Waktu Salat
 * 2. Game Pasangkan Rakaat
 * 3. Game Susun Gerakan Salat (Drag & Drop, Sentuh-Ketuk, dan Keyboard)
 * 4. Kuis Bintang & Piagam Penghargaan
 */

const GamesMaster = {
  // ================= 1. EKSPLORASI 5 WAKTU SALAT =================
  prayers: [
    {
      id: 'subuh',
      name: 'Subuh',
      icon: 'assets/images/icons/icon-salat-subuh.png',
      rakaat: 2,
      time: 'Saat fajar terbit di pagi hari hingga sebelum matahari terbit',
      desc: 'Salat Subuh dikerjakan saat fajar terbit di pagi hari, berjumlah 2 rakaat.',
      img: 'assets/images/visual-salat-subuh.jpg'
    },
    {
      id: 'zuhur',
      name: 'Zuhur',
      icon: 'assets/images/icons/icon-salat-zuhur.png',
      rakaat: 4,
      time: 'Siang hari setelah matahari tergelincir ke arah barat',
      desc: 'Salat Zuhur dikerjakan pada siang hari setelah matahari tergelincir, berjumlah 4 rakaat.',
      img: 'assets/images/visual-salat-zuhur.jpg'
    },
    {
      id: 'asar',
      name: 'Asar',
      icon: 'assets/images/icons/icon-salat-asar.png',
      rakaat: 4,
      time: 'Sore hari setelah masuk waktu Asar, sebelum matahari terbenam',
      desc: 'Salat Asar dikerjakan pada sore hari setelah masuk waktu Asar dan sebelum matahari terbenam (tidak perlu menunggu senja), berjumlah 4 rakaat.',
      img: 'assets/images/visual-salat-asar.jpg'
    },
    {
      id: 'magrib',
      name: 'Magrib',
      icon: 'assets/images/icons/icon-salat-magrib.png',
      rakaat: 3,
      time: 'Saat matahari terbenam di ufuk barat hingga mega merah menghilang',
      desc: 'Salat Magrib dikerjakan ketika matahari terbenam di ufuk barat, berjumlah 3 rakaat.',
      img: 'assets/images/visual-salat-magrib.jpg'
    },
    {
      id: 'isya',
      name: 'Isya',
      icon: 'assets/images/icons/icon-salat-isya.png',
      rakaat: 4,
      time: 'Malam hari setelah mega merah di langit menghilang',
      desc: 'Salat Isya dimulai pada malam hari setelah mega merah di langit menghilang (bintang bukan penanda masuk waktu Isya), berjumlah 4 rakaat.',
      img: 'assets/images/visual-salat-isya.jpg'
    }
  ],
  currentSelectedPrayer: 0,

  initEksplorasi() {
    const listContainer = document.getElementById('salat-cards-list');
    listContainer.innerHTML = '';

    this.prayers.forEach((p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', idx === 0 ? 'true' : 'false');
      btn.className = `salat-list-btn${idx === 0 ? ' active' : ''}`;
      btn.innerHTML = `<span class="flex items-center gap-3"><img src="${p.icon}" alt=""><span>Salat ${p.name}</span></span><span class="salat-rk-badge">${p.rakaat} rk</span>`;
      btn.onclick = () => {
        AudioMaster.playPop();
        this.selectPrayer(idx, true);
      };
      listContainer.appendChild(btn);
    });

    this.selectPrayer(0, false);
  },

  selectPrayer(idx, playVoice = false) {
    const p = this.prayers[idx];
    if (!p) return;
    this.currentSelectedPrayer = idx;

    const listContainer = document.getElementById('salat-cards-list');
    Array.from(listContainer.children).forEach((c, i) => {
      const active = i === idx;
      c.setAttribute('aria-pressed', active ? 'true' : 'false');
      c.className = `salat-list-btn${active ? ' active' : ''}`;
    });

    document.getElementById('eksplorasi-img').src = p.img;
    document.getElementById('eksplorasi-img').alt = `Ilustrasi waktu Salat ${p.name}`;
    document.getElementById('eksplorasi-title').textContent = `Salat ${p.name}`;
    document.getElementById('eksplorasi-rakaat').textContent = `${p.rakaat} Rakaat`;
    document.getElementById('eksplorasi-time').textContent = p.time;
    const descEl = document.getElementById('eksplorasi-desc');
    if (descEl) descEl.textContent = p.desc;

    if (playVoice) {
      AudioMaster.playVO(`prayer-${p.id}`);
    }
  },

  speakSelectedPrayer() {
    const p = this.prayers[this.currentSelectedPrayer];
    if (p) {
      AudioMaster.playVO(`prayer-${p.id}`);
    }
  },

  // ================= 2. GAME PASANGKAN RAKAAT =================
  pairingState: {
    selectedPrayer: null,
    matchedCount: 0
  },

  initGamePairing() {
    this.pairingState.selectedPrayer = null;
    this.pairingState.matchedCount = 0;
    const prayerContainer = document.getElementById('pairing-prayers');
    const feedbackBox = document.getElementById('pairing-feedback');
    feedbackBox.textContent = 'Pilih satu nama salat di kiri, lalu ketuk jumlah rakaatnya di kanan!';
    feedbackBox.className = 'text-center font-bold text-slate-800 text-sm bg-white border border-slate-200 rounded-xl py-2 px-4';

    prayerContainer.innerHTML = '';
    this.prayers.forEach(p => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = `pair-p-${p.id}`;
      btn.setAttribute('aria-pressed', 'false');
      btn.className = 'salat-list-btn w-full';
      btn.innerHTML = `<span class="flex items-center gap-3"><img src="${p.icon}" alt=""><span>Salat ${p.name}</span></span> <span class="status-indicator text-xs text-slate-500 font-semibold">Pilih</span>`;
      btn.onclick = () => {
        AudioMaster.playPop();
        prayerContainer.querySelectorAll('button').forEach(b => {
          if (!b.dataset.matched) {
            b.classList.remove('active');
            b.setAttribute('aria-pressed', 'false');
            const st = b.querySelector('.status-indicator');
            if (st) st.textContent = 'Pilih';
          }
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        const st = btn.querySelector('.status-indicator');
        if (st) st.textContent = 'Dipilih';
        this.pairingState.selectedPrayer = p;
        feedbackBox.textContent = `Sekarang, berapa jumlah rakaat Salat ${p.name}? Ketuk pilihan di kanan.`;
      };
      prayerContainer.appendChild(btn);
    });
  },

  checkPairing(rakaatChosen, targetBtn) {
    const feedbackBox = document.getElementById('pairing-feedback');
    if (!this.pairingState.selectedPrayer) {
      AudioMaster.playGentleBoing();
      feedbackBox.textContent = 'Pilih dulu nama salat di sebelah kiri ya!';
      AudioMaster.playVO('pairing-select-first');
      return;
    }

    const curr = this.pairingState.selectedPrayer;
    const prayerBtn = document.getElementById(`pair-p-${curr.id}`);

    if (curr.rakaat === rakaatChosen) {
      AudioMaster.playChime();
      prayerBtn.dataset.matched = 'true';
      prayerBtn.disabled = true;
      prayerBtn.setAttribute('aria-pressed', 'false');
      prayerBtn.className = 'salat-list-btn w-full border-emerald-500 bg-emerald-50 text-emerald-950 cursor-default';
      prayerBtn.innerHTML = `<span class="flex items-center gap-3"><img src="${curr.icon}" alt=""><span>Salat ${curr.name}</span></span> <span class="text-xs bg-emerald-600 text-white px-2.5 py-1 rounded-full font-extrabold">✓ ${curr.rakaat} Rakaat</span>`;

      this.pairingState.matchedCount++;
      this.pairingState.selectedPrayer = null;

      if (this.pairingState.matchedCount >= 5) {
        feedbackBox.textContent = 'Hebat sekali! Semua pasangan rakaat salat sudah benar!';
        AudioMaster.playVO('pairing-all-correct');
      } else {
        feedbackBox.textContent = `Benar! Salat ${curr.name} berjumlah ${curr.rakaat} rakaat. Ayo lanjut!`;
        AudioMaster.playVO(`pairing-${curr.id}`);
        const nextPrayerBtn = document.querySelector('#pairing-prayers button:not([disabled])');
        if (nextPrayerBtn) nextPrayerBtn.focus();
      }
    } else {
      AudioMaster.playGentleBoing();
      if (targetBtn) {
        targetBtn.classList.add('anim-shake');
        setTimeout(() => targetBtn.classList.remove('anim-shake'), 360);
      }
      feedbackBox.textContent = `Belum tepat. Coba hitung lagi jumlah rakaat Salat ${curr.name}!`;
      AudioMaster.playVO('pairing-wrong-generic');
    }
  },

  // ================= 3. SUSUN GERAKAN SALAT (DRAG & DROP + TAP-TO-PLACE + KEYBOARD) =================
  allPostures: [
    { id: 1, name: 'Berdiri Tegak', img: 'assets/images/gerakan/tombol/btn-01-berdiri-tegak.jpg', correctOrder: 1 },
    { id: 2, name: 'Takbiratul Ihram', img: 'assets/images/gerakan/tombol/btn-02-takbiratul-ihram.jpg', correctOrder: 2 },
    { id: 3, name: 'Bersedekap', img: 'assets/images/gerakan/tombol/btn-03-bersedekap.jpg', correctOrder: 3 },
    { id: 4, name: 'Rukuk', img: 'assets/images/gerakan/tombol/btn-04-rukuk.jpg', correctOrder: 4 },
    { id: 5, name: 'Iktidal', img: 'assets/images/gerakan/tombol/btn-05-iktidal.jpg', correctOrder: 5 },
    { id: 6, name: 'Sujud', img: 'assets/images/gerakan/tombol/btn-06-sujud.jpg', correctOrder: 6 },
    { id: 7, name: 'Duduk antara Dua Sujud', img: 'assets/images/gerakan/tombol/btn-07-duduk-dua-sujud.jpg', correctOrder: 7 },
    { id: 8, name: 'Sujud Kedua', img: 'assets/images/gerakan/tombol/btn-08-sujud-kedua.jpg', correctOrder: 8 },
    { id: 9, name: 'Duduk Tasyahud', img: 'assets/images/gerakan/tombol/btn-09-duduk-tasyahud.jpg', correctOrder: 9 },
    { id: 10, name: 'Salam', img: 'assets/images/gerakan/tombol/btn-10-salam.jpg', correctOrder: 10 }
  ],
  draggedCardId: null,
  selectedCardId: null,
  correctlyPlacedCount: 0,

  updateDragFeedback(message, tone = 'neutral') {
    const feedbackBox = document.getElementById('drag-drop-feedback');
    if (!feedbackBox) return;
    feedbackBox.textContent = message;
    const toneClasses = {
      neutral: 'text-center font-bold text-slate-900 bg-white border border-slate-300 text-xs md:text-sm py-2 px-3 rounded-xl',
      selected: 'text-center font-bold text-amber-950 bg-amber-50 border-2 border-amber-400 text-xs md:text-sm py-2 px-3 rounded-xl',
      success: 'text-center font-bold text-emerald-950 bg-emerald-50 border-2 border-emerald-500 text-xs md:text-sm py-2 px-3 rounded-xl',
      error: 'text-center font-bold text-rose-950 bg-rose-50 border-2 border-rose-400 text-xs md:text-sm py-2 px-3 rounded-xl'
    };
    feedbackBox.className = toneClasses[tone] || toneClasses.neutral;
  },

  refreshSlotHighlights() {
    const hasSelection = this.selectedCardId !== null;
    document.querySelectorAll('#drop-target-slots .drop-slot').forEach(slot => {
      if (slot.dataset.placed === 'true') {
        slot.classList.remove('awaiting-placement');
      } else {
        slot.classList.toggle('awaiting-placement', hasSelection);
      }
    });
  },

  selectPoolCard(cardId) {
    const poolContainer = document.getElementById('drag-source-pool');
    const pos = this.allPostures.find(p => p.id === cardId);
    if (!pos) return;

    // Jika mengetuk kartu yang sama, batalkan pilihan
    if (this.selectedCardId === cardId) {
      this.selectedCardId = null;
      poolContainer.querySelectorAll('.drag-card').forEach(c => {
        c.classList.remove('is-selected');
        c.setAttribute('aria-pressed', 'false');
      });
      this.refreshSlotHighlights();
      this.updateDragFeedback('Pilihan dibatalkan. Ketuk kartu gerakan, lalu ketuk kotak nomornya.', 'neutral');
      return;
    }

    this.selectedCardId = cardId;
    poolContainer.querySelectorAll('.drag-card').forEach(c => {
      const isMatch = parseInt(c.dataset.cardId, 10) === cardId;
      c.classList.toggle('is-selected', isMatch);
      c.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });
    this.refreshSlotHighlights();
    this.updateDragFeedback(`Kartu "${pos.name}" dipilih! Sekarang ketuk kotak nomor yang tepat di bawah.`, 'selected');
  },

  initGameDragDrop() {
    this.draggedCardId = null;
    this.selectedCardId = null;
    this.correctlyPlacedCount = 0;

    const poolContainer = document.getElementById('drag-source-pool');
    const slotsContainer = document.getElementById('drop-target-slots');

    this.updateDragFeedback('Cara main: ketuk kartu gerakan lalu ketuk kotak nomornya (atau seret kartu ke kotak).', 'neutral');

    // 1. Buat 10 Kotak Target (button semantik agar ramah sentuh & keyboard)
    slotsContainer.innerHTML = '';
    this.allPostures.forEach(pos => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.id = `drop-slot-${pos.correctOrder}`;
      slot.dataset.slotOrder = String(pos.correctOrder);
      slot.dataset.placed = 'false';
      slot.setAttribute('aria-label', `Kotak nomor ${pos.correctOrder}: ${pos.name}`);
      slot.className = 'drop-slot card-3d p-1.5 flex flex-col items-center justify-center bg-white border-2 border-dashed border-slate-400 rounded-xl relative overflow-hidden';
      slot.innerHTML = `
        <div class="slot-placeholder flex flex-col items-center pointer-events-none text-center w-full">
          <span class="w-6 h-6 rounded-full bg-emerald-600 text-white font-black text-xs flex items-center justify-center mb-0.5">
            ${pos.correctOrder}
          </span>
          <span class="text-[10px] font-bold text-slate-800 leading-tight break-words w-full line-clamp-2">
            ${pos.name}
          </span>
          <span class="text-[9px] text-slate-500 mt-0.5 leading-none">Ketuk di sini</span>
        </div>
        <div class="slot-content hidden w-full h-full flex-col items-center justify-center"></div>
      `;

      // HTML5 Drag & Drop Events
      slot.ondragover = (e) => {
        if (slot.dataset.placed === 'true') return;
        e.preventDefault();
        slot.classList.add('drag-over');
      };
      slot.ondragleave = () => {
        slot.classList.remove('drag-over');
      };
      slot.ondrop = (e) => {
        if (slot.dataset.placed === 'true') return;
        e.preventDefault();
        slot.classList.remove('drag-over');
        const raw = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
        const cardId = parseInt(raw || this.draggedCardId, 10);
        if (!Number.isNaN(cardId)) {
          this.handleDropCard(cardId, pos.correctOrder, slot);
        }
      };

      // Tap / Click / Keyboard Enter-Space to place selected card
      slot.addEventListener('click', () => {
        if (slot.dataset.placed === 'true') return;
        if (this.selectedCardId === null) {
          AudioMaster.playGentleBoing();
          this.updateDragFeedback(`Pilih dulu satu kartu gerakan di atas, lalu ketuk kotak nomor ${pos.correctOrder}.`, 'error');
          return;
        }
        this.handleDropCard(this.selectedCardId, pos.correctOrder, slot);
      });

      slotsContainer.appendChild(slot);
    });

    // 2. Buat Kartu Gerakan di Pool Sumber (Diacak, menggunakan button semantik)
    poolContainer.innerHTML = '';
    const shuffled = [...this.allPostures].sort(() => Math.random() - 0.5);

    shuffled.forEach(pos => {
      const card = document.createElement('button');
      card.type = 'button';
      card.id = `drag-card-${pos.id}`;
      card.dataset.cardId = String(pos.id);
      card.draggable = true;
      card.setAttribute('aria-pressed', 'false');
      card.setAttribute('aria-label', `Kartu gerakan ${pos.name}`);
      card.className = 'drag-card card-3d p-1 bg-white border-2 border-slate-300 rounded-xl flex flex-col items-center justify-between hover:border-amber-500 min-w-0 w-full';
      card.innerHTML = `
        <span class="selected-badge absolute top-0.5 right-0.5 z-10 bg-amber-600 text-white text-[9px] font-black px-1 py-0.5 rounded border border-white items-center leading-none">✓</span>
        <div class="drag-card-imgwrap rounded-lg overflow-hidden bg-white border border-slate-200 pointer-events-none">
          <img src="${pos.img}" alt="${pos.name}" class="w-full h-full object-contain">
        </div>
        <span class="drag-card-label font-bold text-slate-900 text-center w-full pointer-events-none">
          ${pos.name}
        </span>
      `;

      // Desktop Drag Events
      card.ondragstart = (e) => {
        this.draggedCardId = pos.id;
        this.selectPoolCardWithoutToggle(pos.id);
        if (e.dataTransfer) {
          e.dataTransfer.setData('text/plain', String(pos.id));
          e.dataTransfer.effectAllowed = 'move';
        }
        card.classList.add('opacity-60');
      };
      card.ondragend = () => {
        card.classList.remove('opacity-60');
      };

      // Tap / Click / Keyboard Selection (tidak berbenturan dengan touchstart!)
      card.addEventListener('click', () => {
        AudioMaster.playPop();
        this.selectPoolCard(pos.id);
      });

      // Touch drag support ONLY when user genuinely drags (> 12px) onto a slot
      let touchStartX = 0;
      let touchStartY = 0;
      let touchMoved = false;

      card.addEventListener('touchstart', (e) => {
        const t = e.touches[0];
        touchStartX = t.clientX;
        touchStartY = t.clientY;
        touchMoved = false;
        this.draggedCardId = pos.id;
      }, { passive: true });

      card.addEventListener('touchmove', (e) => {
        const t = e.touches[0];
        if (Math.hypot(t.clientX - touchStartX, t.clientY - touchStartY) > 12) {
          touchMoved = true;
        }
      }, { passive: true });

      card.addEventListener('touchend', (e) => {
        if (!touchMoved) {
          // Biarkan event click berjalan normal untuk memilih kartu (tap-to-place)
          return;
        }
        const t = e.changedTouches[0];
        const elemUnder = document.elementFromPoint(t.clientX, t.clientY);
        const slotElem = elemUnder ? elemUnder.closest('.drop-slot') : null;
        if (slotElem && slotElem.dataset.placed !== 'true') {
          e.preventDefault();
          const targetOrder = parseInt(slotElem.dataset.slotOrder, 10);
          this.handleDropCard(pos.id, targetOrder, slotElem);
        }
      });

      poolContainer.appendChild(card);
    });
  },

  selectPoolCardWithoutToggle(cardId) {
    const poolContainer = document.getElementById('drag-source-pool');
    this.selectedCardId = cardId;
    poolContainer.querySelectorAll('.drag-card').forEach(c => {
      const isMatch = parseInt(c.dataset.cardId, 10) === cardId;
      c.classList.toggle('is-selected', isMatch);
      c.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });
    this.refreshSlotHighlights();
  },

  handleDropCard(cardId, targetOrder, slotElem) {
    const pos = this.allPostures.find(p => p.id === cardId);
    if (!pos || slotElem.dataset.placed === 'true') return;

    const cardElem = document.getElementById(`drag-card-${cardId}`);

    if (pos.correctOrder === targetOrder) {
      AudioMaster.playChime();
      this.correctlyPlacedCount++;

      const placeholder = slotElem.querySelector('.slot-placeholder');
      const content = slotElem.querySelector('.slot-content');
      placeholder.classList.remove('flex');
      placeholder.classList.add('hidden');

      content.innerHTML = `
        <div class="slot-placed-imgwrap rounded-lg overflow-hidden border border-emerald-400 bg-white mb-0.5">
          <img src="${pos.img}" alt="${pos.name}" class="w-full h-full object-contain">
        </div>
        <span class="drag-card-label font-black text-emerald-900 text-center w-full">
          ✓ ${pos.correctOrder}. ${pos.name}
        </span>
      `;
      content.classList.remove('hidden');
      content.classList.add('flex');

      slotElem.dataset.placed = 'true';
      slotElem.disabled = true;
      slotElem.setAttribute('aria-label', `Kotak nomor ${pos.correctOrder} terisi benar: ${pos.name}`);
      slotElem.className = 'drop-slot card-3d is-placed p-1 flex flex-col items-center justify-center rounded-xl';

      if (cardElem) cardElem.remove();
      this.selectedCardId = null;
      this.draggedCardId = null;
      this.refreshSlotHighlights();

      if (this.correctlyPlacedCount >= 10) {
        AudioMaster.playFanfare();
        this.updateDragFeedback('Sempurna! Semua 10 gerakan sudah tersusun. Ingat: setelah sujud kedua, ulangi rakaat berikutnya sesuai jumlah rakaat sebelum tasyahud akhir dan salam!', 'success');
        AudioMaster.playVO('drag-all-correct');
        const resetBtn = document.getElementById('btn-drag-reset');
        if (resetBtn) resetBtn.focus();
      } else {
        this.updateDragFeedback(`Benar! "${pos.name}" tepat di kotak nomor ${pos.correctOrder}. Lanjutkan!`, 'success');
        AudioMaster.playVO(`drag-correct-${String(pos.id).padStart(2, '0')}`);
        const nextCard = document.querySelector('#drag-source-pool .drag-card');
        if (nextCard) nextCard.focus();
      }
    } else {
      AudioMaster.playGentleBoing();
      slotElem.classList.add('anim-shake');
      setTimeout(() => slotElem.classList.remove('anim-shake'), 360);

      if (cardElem) {
        cardElem.classList.add('anim-shake');
        setTimeout(() => cardElem.classList.remove('anim-shake'), 360);
      }

      this.updateDragFeedback(`Belum tepat: "${pos.name}" bukan di kotak nomor ${targetOrder}. Coba ketuk kotak lain ya!`, 'error');
      AudioMaster.playVO('drag-wrong');
    }
  },

  // ================= 4. KUIS BINTANG (5 SOAL) =================
  quizQuestions: [
    {
      q: 'Salat fardu yang dikerjakan saat terbit fajar dan berjumlah 2 rakaat adalah...',
      options: ['A. Subuh', 'B. Magrib', 'C. Isya'],
      correct: 0,
      icon: '🌄'
    },
    {
      q: 'Berapakah jumlah rakaat untuk salat fardu Magrib?',
      options: ['A. 2 Rakaat', 'B. 3 Rakaat', 'C. 4 Rakaat'],
      correct: 1,
      icon: '🌇'
    },
    {
      q: 'Gerakan membungkuk dengan punggung rata dan tangan di lutut disebut...',
      options: ['A. Sujud', 'B. Iktidal', 'C. Rukuk'],
      correct: 2,
      icon: '🙇'
    },
    {
      q: 'Salat fardu yang dikerjakan pada malam hari setelah mega merah menghilang dan berjumlah 4 rakaat adalah...',
      options: ['A. Subuh', 'B. Isya', 'C. Asar'],
      correct: 1,
      icon: '🌙'
    },
    {
      q: 'Berapakah total seluruh waktu salat fardu dalam sehari semalam?',
      options: ['A. 3 Waktu', 'B. 5 Waktu', 'C. 7 Waktu'],
      correct: 1,
      icon: '🕌'
    }
  ],
  quizIndex: 0,
  score: 0,
  quizTimer: null,

  clearQuizTimer() {
    if (this.quizTimer) {
      window.clearTimeout(this.quizTimer);
      this.quizTimer = null;
    }
  },

  startQuiz() {
    this.clearQuizTimer();
    this.quizIndex = 0;
    this.score = 0;
    this.loadQuestion();
  },

  loadQuestion() {
    const q = this.quizQuestions[this.quizIndex];
    document.getElementById('quiz-num').textContent = `Soal ${this.quizIndex + 1} dari 5`;
    document.getElementById('quiz-question').textContent = q.q;

    AudioMaster.playVO(`quiz-question-${this.quizIndex + 1}`);

    const optsContainer = document.getElementById('quiz-options');
    optsContainer.innerHTML = '';

    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-3d btn-quiz-option w-full py-3.5 px-6 text-left font-extrabold text-base flex items-center justify-between';
      btn.innerHTML = `<span>${opt}</span> <span class="text-xs font-extrabold text-sky-700">Pilih</span>`;
      btn.onclick = () => this.handleAnswer(idx, btn);
      optsContainer.appendChild(btn);
    });
  },

  speakCurrentQuestion() {
    const q = this.quizQuestions[this.quizIndex];
    if (q) AudioMaster.playVO(`quiz-question-${this.quizIndex + 1}`);
  },

  handleAnswer(chosenIdx, btnElem) {
    const q = this.quizQuestions[this.quizIndex];
    const optsContainer = document.getElementById('quiz-options');
    Array.from(optsContainer.children).forEach(b => {
      b.onclick = null;
      b.disabled = true;
    });

    if (chosenIdx === q.correct) {
      this.score += 20;
      AudioMaster.playChime();
      btnElem.className = 'btn-3d w-full py-3.5 px-5 bg-emerald-600 text-white border-2 border-emerald-700 rounded-xl text-left font-bold text-base flex items-center justify-between';
      AudioMaster.playVO('quiz-correct');
    } else {
      AudioMaster.playGentleBoing();
      btnElem.className = 'btn-3d w-full py-3.5 px-5 bg-rose-600 text-white border-2 border-rose-700 rounded-xl text-left font-bold text-base flex items-center justify-between anim-shake';
      optsContainer.children[q.correct].className = 'btn-3d w-full py-3.5 px-5 bg-emerald-50 text-emerald-900 border-2 border-emerald-500 rounded-xl text-left font-bold text-base flex items-center justify-between';
      AudioMaster.playVO(`quiz-wrong-${this.quizIndex + 1}`);
    }

    this.clearQuizTimer();
    this.quizTimer = window.setTimeout(() => {
      this.quizTimer = null;
      this.quizIndex++;
      if (this.quizIndex < this.quizQuestions.length) {
        this.loadQuestion();
      } else {
        this.showCertificate();
      }
    }, 1800);
  },

  // ================= 5. PIAGAM PENGHARGAAN (NAMA PANGGILAN SAJA) =================
  showCertificate() {
    this.clearQuizTimer();
    App.showScreen('screen-sertifikat', false);
    AudioMaster.playFanfare();

    const studentName = App.studentName || 'Sahabat Hebat';
    document.getElementById('cert-name').textContent = studentName;
    document.getElementById('cert-score').textContent = `${this.score}/100`;

    const starsCount = Math.max(1, Math.round((this.score / 100) * 5));
    let starStr = '';
    for (let i = 0; i < 5; i++) {
      starStr += i < starsCount ? '⭐' : '☆';
    }
    document.getElementById('cert-stars').textContent = starStr;
    document.getElementById('cert-avatar-img').src = App.selectedAvatar;

    AudioMaster.playVO('certificate');
  }
};
