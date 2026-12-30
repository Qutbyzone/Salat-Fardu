/**
 * js/app.js
 * Controller Utama:
 * - Navigasi Layar & Manajemen Fokus Keyboard (inert/aria-hidden)
 * - Kontrol Suara Penjelasan, Musik Latar, & Info yang Konsisten
 * - Jelajah Gerakan & Kenali Bacaan Bertahap (per potongan untuk Fase A)
 * - Modal Info Kreator, Tujuan Pembelajaran, Rujukan & Lisensi Aset
 */

const App = {
  studentName: '',
  selectedAvatar: 'assets/images/avatar-ahmad.png',
  currentScreen: 'screen-cover',
  coverVoStarted: false,
  lastModalOpener: null,
  currentReadingIndex: 0,
  currentChunkIndex: 0,
  showCombinedReading: false,
  hasSelectedReadingChunk: false,

  init() {
    this.setupEventListeners();
    this.syncVoiceButtons();
    this.syncMusicButtons();
    this.syncFullscreenButton();
    this.showScreen('screen-cover', false, false);
    this.triggerCoverAutoplay();
  },

  triggerCoverAutoplay() {
    const playCover = () => {
      if (!this.coverVoStarted && this.currentScreen === 'screen-cover') {
        this.coverVoStarted = true;
        AudioMaster.playVO('cover', null, () => {
          // Izinkan percobaan ulang setelah interaksi pengguna jika autoplay diblokir
          this.coverVoStarted = false;
        });
      }
    };
    setTimeout(() => {
      playCover();
      AudioMaster.startBackgroundMusic();
    }, 500);
  },

  showScreen(screenId, autoVO = true, moveFocus = true) {
    // Tutup modal jika terbuka saat berpindah layar
    const modal = document.getElementById('modal-creator');
    if (modal && modal.classList.contains('active')) {
      this.closeModal('modal-creator', false);
    }

    // Hentikan timer kuis jika meninggalkan layar kuis
    if (screenId !== 'screen-kuis' && typeof GamesMaster !== 'undefined' && typeof GamesMaster.clearQuizTimer === 'function') {
      GamesMaster.clearQuizTimer();
    }

    document.querySelectorAll('.screen-view').forEach(screen => {
      const isTarget = screen.id === screenId;
      screen.classList.toggle('active', isTarget);
      screen.setAttribute('aria-hidden', isTarget ? 'false' : 'true');
      if (isTarget) {
        screen.removeAttribute('inert');
        screen.scrollTop = 0;
      } else {
        screen.setAttribute('inert', '');
      }
    });

    const target = document.getElementById(screenId);
    if (target) {
      this.currentScreen = screenId;
      if (autoVO) {
        this.triggerScreenVO(screenId);
      }
      if (moveFocus) {
        const heading = target.querySelector('h1, h2, h3');
        if (heading) {
          heading.setAttribute('tabindex', '-1');
          heading.focus({ preventScroll: true });
        }
      }
    }
  },

  triggerScreenVO(screenId) {
    switch (screenId) {
      case 'screen-cover':
        break;
      case 'screen-login':
        AudioMaster.playVO('login');
        break;
      case 'screen-home':
        AudioMaster.playVO('home');
        break;
      case 'screen-eksplorasi':
        AudioMaster.playVO('eksplorasi');
        break;
      case 'screen-gerakan':
        AudioMaster.playVO('gerakan');
        break;
      case 'screen-bacaan':
        AudioMaster.playVO('bacaan');
        break;
      case 'screen-pairing':
        AudioMaster.playVO('pairing');
        break;
      case 'screen-urutan':
        AudioMaster.playVO('urutan');
        break;
      case 'screen-kuis':
        AudioMaster.playVO('kuis');
        break;
      case 'screen-sertifikat':
        AudioMaster.playVO('certificate');
        break;
    }
  },

  syncVoiceButtons() {
    const isOff = AudioMaster.isVoiceMuted;
    const iconPath = isOff ? 'assets/images/icons/icon-suara-off.png' : 'assets/images/icons/icon-suara-on.png';
    const labelText = isOff ? 'Suara: Mati' : 'Suara: Nyala';
    document.querySelectorAll('.btn-toggle-voice').forEach(btn => {
      btn.classList.toggle('is-off', isOff);
      btn.setAttribute('aria-pressed', isOff ? 'false' : 'true');
      btn.setAttribute('aria-label', isOff ? 'Nyalakan suara penjelasan' : 'Matikan suara penjelasan');
      btn.innerHTML = `<span class="ctrl-icon"><img src="${iconPath}" alt=""></span><span class="ctrl-label">${labelText}</span>`;
    });
  },

  syncMusicButtons() {
    const isOff = AudioMaster.isMusicMuted;
    const iconPath = isOff ? 'assets/images/icons/icon-musik-off.png' : 'assets/images/icons/icon-musik-on.png';
    const labelText = isOff ? 'Musik: Mati' : 'Musik: Nyala';
    document.querySelectorAll('.btn-toggle-music').forEach(btn => {
      btn.classList.toggle('is-off', isOff);
      btn.setAttribute('aria-pressed', isOff ? 'false' : 'true');
      btn.setAttribute('aria-label', isOff ? 'Nyalakan musik latar' : 'Matikan musik latar');
      btn.innerHTML = `<span class="ctrl-icon"><img src="${iconPath}" alt=""></span><span class="ctrl-label">${labelText}</span>`;
    });
  },

  toggleFullscreen() {
    const doc = document;
    const el = doc.documentElement;
    const isFs = doc.fullscreenElement || doc.webkitFullscreenElement;
    if (!isFs) {
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) Promise.resolve(req.call(el)).catch(() => {});
    } else {
      const ex = doc.exitFullscreen || doc.webkitExitFullscreen;
      if (ex) Promise.resolve(ex.call(doc)).catch(() => {});
    }
  },

  syncFullscreenButton() {
    const btn = document.getElementById('btn-fullscreen-toggle');
    const icon = document.getElementById('fullscreen-icon');
    if (!btn || !icon) return;
    const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    icon.src = isFs ? 'assets/images/icons/icon-fullscreen-exit.png' : 'assets/images/icons/icon-fullscreen-enter.png';
    icon.alt = isFs ? 'Keluar Layar Penuh' : 'Layar Penuh';
    btn.setAttribute('aria-label', isFs ? 'Keluar dari mode layar penuh' : 'Masuk ke mode layar penuh');
    btn.title = isFs ? 'Keluar Layar Penuh' : 'Layar Penuh';
  },

  setupEventListeners() {
    // Cover Start
    document.getElementById('btn-cover-start').addEventListener('click', () => {
      AudioMaster.ensureCtx();
      AudioMaster.startBackgroundMusic();
      this.showScreen('screen-login');
    });

    // Avatar Selection (semantic buttons)
    document.querySelectorAll('.avatar-choice').forEach(elem => {
      elem.addEventListener('click', () => {
        AudioMaster.playPop();
        document.querySelectorAll('.avatar-choice').forEach(a => {
          a.classList.remove('is-selected');
          a.setAttribute('aria-pressed', 'false');
        });
        elem.classList.add('is-selected');
        elem.setAttribute('aria-pressed', 'true');
        this.selectedAvatar = elem.dataset.avatar;
      });
    });

    // Login Submit
    const loginInput = document.getElementById('input-student-name');
    const loginError = document.getElementById('login-error');
    loginInput.addEventListener('input', () => {
      if (loginError) {
        loginError.textContent = '';
        loginError.classList.add('hidden');
      }
    });

    document.getElementById('btn-login-submit').addEventListener('click', () => {
      const val = loginInput.value.trim();
      if (!val) {
        AudioMaster.playGentleBoing();
        if (loginError) {
          loginError.textContent = 'Ketik dulu nama panggilanmu ya!';
          loginError.classList.remove('hidden');
        }
        loginInput.classList.add('anim-shake');
        loginInput.focus();
        setTimeout(() => loginInput.classList.remove('anim-shake'), 360);
        return;
      }
      if (loginError) {
        loginError.textContent = '';
        loginError.classList.add('hidden');
      }
      AudioMaster.playPop();
      this.studentName = val;
      document.getElementById('home-student-name').textContent = this.studentName;
      document.getElementById('home-avatar-img').src = this.selectedAvatar;
      this.showScreen('screen-home');
    });

    loginInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        document.getElementById('btn-login-submit').click();
      }
    });

    // Consistent Info buttons across screens
    document.querySelectorAll('.btn-open-info').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.currentScreen === 'screen-bacaan') {
          AudioMaster.stopAllAudio();
        }
        AudioMaster.playPop();
        this.openModal('modal-creator', btn);
      });
    });

    const btnCloseCreator = document.getElementById('btn-close-creator-modal');
    if (btnCloseCreator) {
      btnCloseCreator.addEventListener('click', () => {
        AudioMaster.playPop();
        this.closeModal('modal-creator');
      });
    }

    // Close modal when clicking backdrop or pressing Escape
    const creatorModal = document.getElementById('modal-creator');
    if (creatorModal) {
      creatorModal.addEventListener('click', (e) => {
        if (e.target === creatorModal) {
          this.closeModal('modal-creator');
        }
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && creatorModal && creatorModal.classList.contains('active')) {
        this.closeModal('modal-creator');
      }
    });

    // Consistent Music Toggle buttons across screens
    document.querySelectorAll('.btn-toggle-music').forEach(btn => {
      btn.addEventListener('click', () => {
        AudioMaster.toggleMusic();
        this.syncMusicButtons();
      });
    });

    // Consistent Voice Explanation Toggle buttons (ON / OFF seperti musik)
    document.querySelectorAll('.btn-toggle-voice').forEach(btn => {
      btn.addEventListener('click', () => {
        const isOff = AudioMaster.toggleVoice();
        this.syncVoiceButtons();
        const statusNote = document.getElementById('reading-audio-note');
        if (isOff) {
          if (statusNote && this.currentScreen === 'screen-bacaan') {
            statusNote.textContent = 'Suara sedang dimatikan. Ketuk "Suara: Mati" untuk menyalakan kembali.';
          }
        } else {
          AudioMaster.playPop();
          if (statusNote) statusNote.textContent = '';
        }
      });
    });

    // Optional Replay button (if present on a screen)
    document.querySelectorAll('.btn-screen-vo').forEach(btn => {
      btn.addEventListener('click', () => {
        AudioMaster.playPop();
        if (AudioMaster.isVoiceMuted) {
          const statusNote = document.getElementById('reading-audio-note');
          if (statusNote && this.currentScreen === 'screen-bacaan') {
            statusNote.textContent = 'Suara sedang dimatikan. Ketuk "Suara: Mati" untuk menyalakan kembali.';
          }
          return;
        }
        this.triggerScreenVO(this.currentScreen);
      });
    });

    // Main Menu Navigation
    document.getElementById('menu-card-eksplorasi').addEventListener('click', () => {
      AudioMaster.playPop();
      GamesMaster.initEksplorasi();
      this.showScreen('screen-eksplorasi');
    });
    document.getElementById('menu-card-gerakan').addEventListener('click', () => {
      AudioMaster.playPop();
      this.initPostureExplorer();
      this.showScreen('screen-gerakan');
    });
    document.getElementById('menu-card-bacaan').addEventListener('click', () => {
      AudioMaster.playPop();
      this.initReadingExplorer();
      this.showScreen('screen-bacaan');
    });
    document.getElementById('menu-card-pairing').addEventListener('click', () => {
      AudioMaster.playPop();
      GamesMaster.initGamePairing();
      this.showScreen('screen-pairing');
    });
    document.getElementById('menu-card-urutan').addEventListener('click', () => {
      AudioMaster.playPop();
      GamesMaster.initGameDragDrop();
      this.showScreen('screen-urutan');
    });
    document.getElementById('menu-card-kuis').addEventListener('click', () => {
      AudioMaster.playPop();
      this.showScreen('screen-kuis', false);
      GamesMaster.startQuiz();
    });

    // Posture & Reading Buttons
    document.getElementById('posture-speak').addEventListener('click', () => this.speakSelectedPosture());
    document.getElementById('reading-speak-chunk').addEventListener('click', () => this.speakCurrentReadingChunk());
    document.getElementById('reading-speak-full').addEventListener('click', () => this.speakFullReading());
    document.getElementById('btn-chunk-prev').addEventListener('click', () => this.stepChunk(-1));
    document.getElementById('btn-chunk-next').addEventListener('click', () => this.stepChunk(1));
    document.getElementById('btn-reading-combine').addEventListener('click', () => this.toggleCombineReading());

    // Back to Home (tanpa memutar ulang voice over 'home')
    document.querySelectorAll('.btn-back-to-home').forEach(btn => {
      btn.addEventListener('click', () => {
        AudioMaster.stopAllAudio();
        AudioMaster.playPop();
        this.showScreen('screen-home', false);
      });
    });

    // Certificate actions
    const btnCertReplay = document.getElementById('btn-cert-replay');
    if (btnCertReplay) {
      btnCertReplay.addEventListener('click', () => {
        AudioMaster.playPop();
        this.showScreen('screen-kuis', false);
        GamesMaster.startQuiz();
      });
    }
    const btnCertHome = document.getElementById('btn-cert-home');
    if (btnCertHome) {
      btnCertHome.addEventListener('click', () => {
        AudioMaster.stopAllAudio();
        AudioMaster.playPop();
        this.showScreen('screen-home', false);
      });
    }

    // Quiz Speak
    const btnQuizSpeak = document.getElementById('btn-quiz-speak');
    if (btnQuizSpeak) {
      btnQuizSpeak.addEventListener('click', () => {
        AudioMaster.playPop();
        GamesMaster.speakCurrentQuestion();
      });
    }

    // Fullscreen toggle button (bottom-right corner)
    const btnFs = document.getElementById('btn-fullscreen-toggle');
    if (btnFs) {
      btnFs.addEventListener('click', () => {
        AudioMaster.playPop();
        this.toggleFullscreen();
      });
    }
    document.addEventListener('fullscreenchange', () => this.syncFullscreenButton());
    document.addEventListener('webkitfullscreenchange', () => this.syncFullscreenButton());

    // Global tactile color-shift feedback on every button tap/click
    document.addEventListener('pointerdown', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('button') : null;
      if (!btn || btn.disabled) return;
      btn.classList.add('is-pressed');
      window.setTimeout(() => btn.classList.remove('is-pressed'), 180);
    }, { passive: true });

    // Unlock audio on first user gesture
    const unlockAudio = () => {
      AudioMaster.ensureCtx();
      AudioMaster.startBackgroundMusic();
      if (!this.coverVoStarted && this.currentScreen === 'screen-cover') {
        this.coverVoStarted = true;
        AudioMaster.playVO('cover', null, () => { this.coverVoStarted = false; });
      }
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
  },

  // ==================== DATA GERAKAN SALAT (Aset tombol & utama terpisah) ====================
  postures: [
    { name: 'Berdiri Tegak', btnImg: 'gerakan/tombol/btn-01-berdiri-tegak.jpg', mainImg: 'gerakan/utama/utama-01-berdiri-tegak.jpg', desc: 'Berdiri tegak menghadap kiblat dengan tenang. Pandangan diarahkan ke tempat sujud dan tubuh siap melaksanakan salat.' },
    { name: 'Takbiratul Ihram', btnImg: 'gerakan/tombol/btn-02-takbiratul-ihram.jpg', mainImg: 'gerakan/utama/utama-02-takbiratul-ihram.jpg', desc: 'Angkat kedua tangan sejajar bahu atau telinga sambil mengucapkan Allahu Akbar sebagai tanda memulai salat.' },
    { name: 'Bersedekap', btnImg: 'gerakan/tombol/btn-03-bersedekap.jpg', mainImg: 'gerakan/utama/utama-03-bersedekap.jpg', desc: 'Letakkan tangan kanan di atas punggung tangan kiri di antara dada dan pusar sesuai tuntunan. Berdiri dengan khusyuk.' },
    { name: 'Rukuk', btnImg: 'gerakan/tombol/btn-04-rukuk.jpg', mainImg: 'gerakan/utama/utama-04-rukuk.jpg', desc: 'Bungkukkan badan hingga punggung rata mendatar, kepala sejajar lurus dengan punggung, dan kedua tangan memegang lutut dengan tenang.' },
    { name: 'Iktidal', btnImg: 'gerakan/tombol/btn-05-iktidal.jpg', mainImg: 'gerakan/utama/utama-05-iktidal.jpg', desc: 'Bangkit dari rukuk hingga berdiri tegak kembali sambil membaca Sami‘allāhu liman ḥamidah, lalu memuji Allah.' },
    { name: 'Sujud', btnImg: 'gerakan/tombol/btn-06-sujud.jpg', mainImg: 'gerakan/utama/utama-06-sujud.jpg', desc: 'Letakkan dahi, kedua telapak tangan, kedua lutut, serta ujung jari kedua kaki di tempat sujud dengan tenang (tuma’ninah).' },
    { name: 'Duduk antara Dua Sujud', btnImg: 'gerakan/tombol/btn-07-duduk-dua-sujud.jpg', mainImg: 'gerakan/utama/utama-07-duduk-dua-sujud.jpg', desc: 'Duduk tenang di antara dua sujud (duduk iftirasy) sambil membaca doa memohon ampunan, rahmat, rezeki, dan petunjuk Allah.' },
    { name: 'Sujud Kedua', btnImg: 'gerakan/tombol/btn-08-sujud-kedua.jpg', mainImg: 'gerakan/utama/utama-08-sujud-kedua.jpg', desc: 'Lakukan sujud kedua sama seperti sujud pertama. Jika belum rakaat terakhir, berdiri kembali untuk melanjutkan rakaat berikutnya.' },
    { name: 'Duduk Tasyahud', btnImg: 'gerakan/tombol/btn-09-duduk-tasyahud.jpg', mainImg: 'gerakan/utama/utama-09-duduk-tasyahud.jpg', desc: 'Duduk untuk membaca tahiyat dan selawat. Pada rakaat terakhir (tasyahud akhir), duduk tawarruk sebelum mengucapkan salam.' },
    { name: 'Salam', btnImg: 'gerakan/tombol/btn-10-salam.jpg', mainImg: 'gerakan/utama/utama-10-salam.jpg', desc: 'Menoleh ke kanan lalu ke kiri sambil mengucapkan salam untuk mengakhiri salat.' }
  ],

  // ==================== DATA BACAAN SALAT (BERTAHAP + Aset tombol & utama terpisah) ====================
  readings: [
    {
      group: 'Awal',
      title: 'Takbiratul Ihram',
      btnImg: 'bacaan/tombol/btn-01-takbiratul-ihram.jpg',
      mainImg: 'bacaan/utama/utama-01-takbiratul-ihram.jpg',
      chunks: [
        {
          label: 'Bacaan',
          arab: 'اللّٰهُ أَكْبَرُ',
          latin: 'Allāhu akbar.',
          meaning: 'Allah Mahabesar.'
        }
      ]
    },
    {
      group: 'Awal',
      title: 'Doa Iftitah',
      btnImg: 'bacaan/tombol/btn-02-doa-iftitah.jpg',
      mainImg: 'bacaan/utama/utama-02-doa-iftitah.jpg',
      chunks: [
        {
          label: 'Bagian 1',
          arab: 'اللّٰهُ أَكْبَرُ كَبِيْرًا، وَالْحَمْدُ لِلّٰهِ كَثِيْرًا، وَسُبْحَانَ اللّٰهِ بُكْرَةً وَأَصِيْلًا.',
          latin: 'Allāhu akbar kabīrā, wal-ḥamdu lillāhi kaṡīrā, wa subḥānallāhi bukrataw wa aṣīlā.',
          meaning: 'Allah Mahabesar, Mahasempurna kebesaran-Nya. Segala puji bagi Allah sebanyak-banyaknya. Mahasuci Allah sepanjang pagi dan petang.'
        },
        {
          label: 'Bagian 2',
          arab: 'إِنِّيْ وَجَّهْتُ وَجْهِيَ لِلَّذِيْ فَطَرَ السَّمَاوَاتِ وَالْأَرْضَ حَنِيْفًا مُسْلِمًا وَمَا أَنَا مِنَ الْمُشْرِكِيْنَ.',
          latin: 'Innī wajjahtu wajhiya lillażī faṭaras-samāwāti wal-arḍa ḥanīfam muslimaw wa mā ana minal-musyrikīn.',
          meaning: 'Kuhadapkan wajahku kepada Zat yang menciptakan langit dan bumi dengan penuh ketulusan dan kepasrahan, dan aku bukanlah termasuk orang-orang yang musyrik.'
        },
        {
          label: 'Bagian 3',
          arab: 'إِنَّ صَلَاتِيْ وَنُسُكِيْ وَمَحْيَايَ وَمَمَاتِيْ لِلّٰهِ رَبِّ الْعَالَمِيْنَ.',
          latin: 'Inna ṣalātī wa nusukī wa maḥyāya wa mamātī lillāhi rabbil-‘ālamīn.',
          meaning: 'Sesungguhnya salatku, ibadahku, hidupku, dan matiku semuanya untuk Allah, Tuhan seluruh alam.'
        },
        {
          label: 'Bagian 4',
          arab: 'لَا شَرِيْكَ لَهُ وَبِذٰلِكَ أُمِرْتُ وَأَنَا مِنَ الْمُسْلِمِيْنَ.',
          latin: 'Lā syarīka lahū wa biżālika umirtu wa ana minal-muslimīn.',
          meaning: 'Tidak ada sekutu bagi-Nya, dan dengan demikianlah aku diperintahkan, dan aku termasuk orang-orang Islam.'
        }
      ]
    },
    {
      group: 'Awal',
      title: 'Surah Al-Fatihah',
      btnImg: 'bacaan/tombol/btn-03-al-fatihah.jpg',
      mainImg: 'bacaan/utama/utama-03-al-fatihah.jpg',
      isQuran: true,
      chunks: [
        {
          label: 'Ayat 1',
          arab: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
          latin: 'Bismillāhir-raḥmānir-raḥīm.',
          meaning: 'Dengan nama Allah Yang Maha Pengasih lagi Maha Penyayang.'
        },
        {
          label: 'Ayat 2',
          arab: 'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ',
          latin: 'Al-ḥamdu lillāhi rabbil-‘ālamīn.',
          meaning: 'Segala puji bagi Allah, Tuhan seluruh alam.'
        },
        {
          label: 'Ayat 3',
          arab: 'الرَّحْمٰنِ الرَّحِيْمِ',
          latin: 'Ar-raḥmānir-raḥīm.',
          meaning: 'Yang Maha Pengasih lagi Maha Penyayang.'
        },
        {
          label: 'Ayat 4',
          arab: 'مٰلِكِ يَوْمِ الدِّيْنِ',
          latin: 'Māliki yaumid-dīn.',
          meaning: 'Pemilik hari pembalasan.'
        },
        {
          label: 'Ayat 5',
          arab: 'اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَعِيْنُ',
          latin: 'Iyyāka na‘budu wa iyyāka nasta‘īn.',
          meaning: 'Hanya kepada Engkaulah kami menyembah dan hanya kepada Engkaulah kami memohon pertolongan.'
        },
        {
          label: 'Ayat 6',
          arab: 'اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ',
          latin: 'Ihdinaṣ-ṣirāṭal-mustaqīm.',
          meaning: 'Tunjukilah kami jalan yang lurus,'
        },
        {
          label: 'Ayat 7',
          arab: 'صِرَاطَ الَّذِيْنَ اَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوْبِ عَلَيْهِمْ وَلَا الضَّالِّيْنَ',
          latin: 'Ṣirāṭallażīna an‘amta ‘alaihim gairil-magḍūbi ‘alaihim wa laḍ-ḍāllīn.',
          meaning: 'yaitu jalan orang-orang yang telah Engkau beri nikmat; bukan jalan mereka yang dimurkai dan bukan pula jalan mereka yang sesat.'
        }
      ]
    },
    {
      group: 'Inti',
      title: 'Bacaan Rukuk',
      btnImg: 'bacaan/tombol/btn-04-rukuk.jpg',
      mainImg: 'bacaan/utama/utama-04-rukuk.jpg',
      chunks: [
        {
          label: 'Bacaan',
          arab: 'سُبْحَانَ رَبِّيَ الْعَظِيْمِ وَبِحَمْدِهِ',
          latin: 'Subḥāna rabbiyal-‘aẓīmi wa biḥamdih.',
          meaning: 'Mahasuci Tuhanku Yang Mahaagung dan dengan memuji-Nya.'
        }
      ]
    },
    {
      group: 'Inti',
      title: 'Bacaan Iktidal',
      btnImg: 'bacaan/tombol/btn-05-iktidal.jpg',
      mainImg: 'bacaan/utama/utama-05-iktidal.jpg',
      chunks: [
        {
          label: 'Bagian 1',
          arab: 'سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ',
          latin: 'Sami‘allāhu liman ḥamidah.',
          meaning: 'Allah mendengar orang yang memuji-Nya.'
        },
        {
          label: 'Bagian 2',
          arab: 'رَبَّنَا وَلَكَ الْحَمْدُ',
          latin: 'Rabbanā wa lakal-ḥamd.',
          meaning: 'Wahai Tuhan kami, bagi-Mu segala puji.'
        }
      ]
    },
    {
      group: 'Inti',
      title: 'Bacaan Sujud',
      btnImg: 'bacaan/tombol/btn-06-sujud.jpg',
      mainImg: 'bacaan/utama/utama-06-sujud.jpg',
      chunks: [
        {
          label: 'Bacaan',
          arab: 'سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ',
          latin: 'Subḥāna rabbiyal-a‘lā wa biḥamdih.',
          meaning: 'Mahasuci Tuhanku Yang Mahatinggi dan dengan memuji-Nya.'
        }
      ]
    },
    {
      group: 'Inti',
      title: 'Duduk antara Dua Sujud',
      btnImg: 'bacaan/tombol/btn-07-duduk-dua-sujud.jpg',
      mainImg: 'bacaan/utama/utama-07-duduk-dua-sujud.jpg',
      chunks: [
        {
          label: 'Bagian 1',
          arab: 'رَبِّ اغْفِرْ لِيْ وَارْحَمْنِيْ وَاجْبُرْنِيْ وَارْفَعْنِيْ',
          latin: 'Rabbighfir lī, warḥamnī, wajburnī, warfa‘nī,',
          meaning: 'Ya Tuhanku, ampunilah aku, rahmatilah aku, cukupilah kekuranganku, angkatlah derajatku,'
        },
        {
          label: 'Bagian 2',
          arab: 'وَارْزُقْنِيْ وَاهْدِنِيْ وَعَافِنِيْ وَاعْفُ عَنِّيْ',
          latin: 'warzuqnī, wahdinī, wa ‘āfinī, wa‘fu ‘annī.',
          meaning: 'berilah rezeki kepadaku, berilah petunjuk kepadaku, sehatkanlah aku, dan maafkanlah aku.'
        }
      ]
    },
    {
      group: 'Akhir',
      title: 'Bacaan Tasyahud',
      btnImg: 'bacaan/tombol/btn-08-tasyahud.jpg',
      mainImg: 'bacaan/utama/utama-08-tasyahud.jpg',
      chunks: [
        {
          label: 'Bagian 1',
          arab: 'التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهِ.',
          latin: 'At-taḥiyyātul-mubārakātuṣ-ṣalawātuṭ-ṭayyibātu lillāh.',
          meaning: 'Segala penghormatan, keberkahan, doa, dan kebaikan adalah milik Allah.'
        },
        {
          label: 'Bagian 2',
          arab: 'السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ.',
          latin: 'As-salāmu ‘alaika ayyuhan-nabiyyu wa raḥmatullāhi wa barakātuh.',
          meaning: 'Semoga keselamatan, rahmat Allah, dan berkah-Nya tercurah kepadamu wahai Nabi.'
        },
        {
          label: 'Bagian 3',
          arab: 'السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللّٰهِ الصَّالِحِيْنَ.',
          latin: 'As-salāmu ‘alainā wa ‘alā ‘ibādillāhiṣ-ṣāliḥīn.',
          meaning: 'Semoga keselamatan tercurah kepada kami dan hamba-hamba Allah yang saleh.'
        },
        {
          label: 'Bagian 4',
          arab: 'أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ.',
          latin: 'Asyhadu an lā ilāha illallāh, wa asyhadu anna Muḥammadar-rasūlullāh.',
          meaning: 'Aku bersaksi bahwa tidak ada Tuhan selain Allah, dan aku bersaksi bahwa Nabi Muhammad adalah utusan Allah.'
        },
        {
          label: 'Bagian 5',
          arab: 'اَللّٰهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ.',
          latin: 'Allāhumma ṣalli ‘alā sayyidinā Muḥammad.',
          meaning: 'Ya Allah, limpahkanlah rahmat kepada junjungan kami Nabi Muhammad.'
        }
      ]
    },
    {
      group: 'Akhir',
      title: 'Bacaan Salam',
      btnImg: 'bacaan/tombol/btn-09-salam.jpg',
      mainImg: 'bacaan/utama/utama-09-salam.jpg',
      chunks: [
        {
          label: 'Bacaan',
          arab: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ',
          latin: 'Assalāmu ‘alaikum wa raḥmatullāh.',
          meaning: 'Semoga keselamatan dan rahmat Allah tercurah kepada kalian.'
        }
      ]
    }
  ],

  initPostureExplorer() {
    const wrap = document.getElementById('posture-buttons');
    wrap.innerHTML = '';
    this.postures.forEach((item, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.className = `p-theme-${i % 6}`;
      b.innerHTML = `<span class="posture-num-badge">${i + 1}</span><img src="assets/images/${item.btnImg}" alt="" class="posture-mini-img"><span>${item.name}</span>`;
      b.onclick = () => this.selectPosture(i, true);
      wrap.appendChild(b);
    });
    // Tampilkan materi pertama tanpa memberi status aktif sebelum pengguna mengeklik.
    this.selectPosture(0, false, false);
  },

  selectPosture(i, voice = true, markSelected = voice) {
    const x = this.postures[i];
    if (!x) return;
    document.querySelectorAll('#posture-buttons button').forEach((b, n) => {
      const active = markSelected && n === i;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    const img = document.getElementById('posture-image');
    img.src = 'assets/images/' + x.mainImg;
    img.alt = `Ilustrasi gerakan ${x.name}`;
    document.getElementById('posture-title').textContent = x.name;
    document.getElementById('posture-description').textContent = x.desc;
    if (voice) AudioMaster.playVO(`posture-${String(i + 1).padStart(2, '0')}`);
  },

  speakSelectedPosture() {
    const i = [...document.querySelectorAll('#posture-buttons button')].findIndex(b => b.classList.contains('active'));
    this.selectPosture(Math.max(0, i), true);
  },

  initReadingExplorer() {
    const wrap = document.getElementById('reading-buttons');
    wrap.innerHTML = '';

    this.readings.forEach((item, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.readingIdx = String(i);
      b.setAttribute('aria-pressed', 'false');
      b.className = '';
      const countBadge = item.chunks.length > 1
        ? `<span class="reading-bag-badge">${item.chunks.length} bag</span>`
        : '';
      b.innerHTML = `
        <span class="reading-row-left">
          <img src="assets/images/${item.btnImg}" alt="" class="reading-mini-thumb">
          <span class="reading-row-title">${i + 1}. ${item.title}</span>
        </span>
        <span class="reading-row-right">
          ${countBadge}
          <img src="assets/images/icons/icon-chevron-right.png" alt="" class="reading-chevron">
        </span>`;
      b.onclick = () => {
        AudioMaster.stopAllAudio();
        AudioMaster.playPop();
        this.selectReading(i, 'intro');
      };
      wrap.appendChild(b);
    });

    this.hasSelectedReadingChunk = false;
    // Bacaan pertama ditampilkan sebagai konten awal, bukan sebagai pilihan aktif.
    this.selectReading(0, false, false);
  },

  selectReading(i, voiceMode = false, markSelected = !!voiceMode) {
    const item = this.readings[i];
    if (!item) return;
    AudioMaster.stopAllAudio();
    this.currentReadingIndex = i;
    this.currentChunkIndex = 0;
    this.showCombinedReading = false;
    this.hasSelectedReadingChunk = false;

    document.querySelectorAll('#reading-buttons button').forEach(b => {
      const active = markSelected && parseInt(b.dataset.readingIdx, 10) === i;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    this.renderCurrentReading();
    if (voiceMode === 'intro') {
      this.speakReadingIntro(i);
    } else if (voiceMode === 'full' || voiceMode === true) {
      this.speakFullReading();
    }
  },

  speakReadingIntro(i = this.currentReadingIndex) {
    const statusNote = document.getElementById('reading-audio-note');
    if (AudioMaster.isVoiceMuted) {
      AudioMaster.stopAllAudio();
      if (statusNote) statusNote.textContent = 'Suara sedang dimatikan. Ketuk "Suara: Mati" untuk menyalakan kembali.';
      return;
    }
    if (statusNote) statusNote.textContent = '';
    AudioMaster.playVO(`reading-${String(i + 1).padStart(2, '0')}-intro`);
  },

  renderCurrentReading() {
    const item = this.readings[this.currentReadingIndex];
    if (!item) return;

    const total = item.chunks.length;
    const isMulti = total > 1;
    const titleEl = document.getElementById('reading-title');
    const stepBar = document.getElementById('reading-step-bar');
    const pillsWrap = document.getElementById('reading-chunk-pills');
    const labelEl = document.getElementById('reading-chunk-label');
    const btnCombine = document.getElementById('btn-reading-combine');
    const btnPrev = document.getElementById('btn-chunk-prev');
    const btnNext = document.getElementById('btn-chunk-next');
    const btnSpeakChunk = document.getElementById('reading-speak-chunk');
    const statusNote = document.getElementById('reading-audio-note');

    titleEl.textContent = item.title;
    statusNote.textContent = '';

    const figImg = document.getElementById('reading-posture-img');
    if (figImg && item.mainImg) {
      figImg.src = `assets/images/${item.mainImg}`;
      figImg.alt = `Ilustrasi gerakan ${item.title}`;
    }

    if (isMulti) {
      stepBar.classList.remove('hidden');
      stepBar.classList.add('flex');
      pillsWrap.innerHTML = '';
      item.chunks.forEach((c, idx) => {
        const pill = document.createElement('button');
        pill.type = 'button';
        const chunkActive = this.hasSelectedReadingChunk && !this.showCombinedReading && idx === this.currentChunkIndex;
        pill.className = `reading-chunk-pill ${chunkActive ? 'active' : ''}`;
        pill.textContent = String(idx + 1);
        pill.setAttribute('aria-label', `${item.title} ${c.label}`);
        pill.setAttribute('aria-pressed', chunkActive ? 'true' : 'false');
        pill.onclick = () => {
          AudioMaster.stopAllAudio();
          AudioMaster.playPop();
          this.showCombinedReading = false;
          this.hasSelectedReadingChunk = true;
          this.currentChunkIndex = idx;
          this.renderCurrentReading();
        };
        pillsWrap.appendChild(pill);
      });

      btnCombine.classList.remove('hidden');
      btnCombine.textContent = this.showCombinedReading ? 'Latih per Potongan' : 'Gabungkan Semua';
      btnCombine.setAttribute('aria-pressed', this.showCombinedReading ? 'true' : 'false');
      btnPrev.disabled = this.showCombinedReading || this.currentChunkIndex === 0;
      btnNext.disabled = this.showCombinedReading || this.currentChunkIndex === total - 1;
      btnPrev.classList.toggle('opacity-40', btnPrev.disabled);
      btnNext.classList.toggle('opacity-40', btnNext.disabled);
      btnSpeakChunk.classList.toggle('hidden', this.showCombinedReading);
    } else {
      stepBar.classList.remove('flex');
      stepBar.classList.add('hidden');
      btnCombine.classList.add('hidden');
      btnSpeakChunk.classList.add('hidden');
    }

    const arabEl = document.getElementById('reading-arabic');
    const latinEl = document.getElementById('reading-latin');
    const meanEl = document.getElementById('reading-meaning');

    if (this.showCombinedReading && isMulti) {
      labelEl.textContent = `Bacaan Lengkap (${total} bagian digabung)`;
      const arabJoiner = item.isQuran ? ' ۝ ' : ' ';
      arabEl.textContent = item.chunks.map(c => c.arab).join(arabJoiner);
      latinEl.textContent = item.chunks.map(c => c.latin).join(' ');
      meanEl.textContent = item.chunks.map(c => c.meaning).join(' ');
      arabEl.classList.add('is-combined');
      latinEl.classList.add('is-combined');
      meanEl.classList.add('is-combined');
    } else {
      const chunk = item.chunks[this.currentChunkIndex];
      labelEl.textContent = isMulti
        ? `${chunk.label} (${this.currentChunkIndex + 1} dari ${total})`
        : 'Bacaan Pendek';
      arabEl.textContent = chunk.arab;
      latinEl.textContent = chunk.latin;
      meanEl.textContent = chunk.meaning;
      arabEl.classList.remove('is-combined');
      latinEl.classList.remove('is-combined');
      meanEl.classList.remove('is-combined');
    }
  },

  stepChunk(delta) {
    const item = this.readings[this.currentReadingIndex];
    if (!item || item.chunks.length <= 1) return;
    const nextIdx = this.currentChunkIndex + delta;
    if (nextIdx >= 0 && nextIdx < item.chunks.length) {
      AudioMaster.stopAllAudio();
      AudioMaster.playPop();
      this.showCombinedReading = false;
      this.currentChunkIndex = nextIdx;
      this.renderCurrentReading();
    }
  },

  toggleCombineReading() {
    AudioMaster.stopAllAudio();
    AudioMaster.playPop();
    this.showCombinedReading = !this.showCombinedReading;
    this.renderCurrentReading();
  },

  speakCurrentReadingChunk() {
    const item = this.readings[this.currentReadingIndex];
    if (!item) return;
    const reqReading = this.currentReadingIndex;
    const reqChunk = this.currentChunkIndex;
    const chunk = item.chunks[reqChunk];
    const statusNote = document.getElementById('reading-audio-note');
    if (AudioMaster.isVoiceMuted) {
      AudioMaster.stopAllAudio();
      if (statusNote) statusNote.textContent = 'Suara sedang dimatikan. Ketuk "Suara: Mati" untuk menyalakan kembali.';
      return;
    }
    AudioMaster.playReadingChunk(
      reqReading + 1,
      reqChunk + 1,
      chunk.arab,
      (mode) => {
        if (!statusNote || this.currentReadingIndex !== reqReading || this.currentChunkIndex !== reqChunk) return;
        if (mode === 'muted') {
          statusNote.textContent = 'Suara sedang dimatikan. Ketuk "Suara: Mati" untuk menyalakan kembali.';
        } else if (mode === 'full-fallback') {
          statusNote.textContent = 'Info: Audio per potongan belum direkam; memutar rekaman bacaan lengkap.';
        } else if (mode === 'tts') {
          statusNote.textContent = 'Info: Memutar suara bantu perangkat untuk potongan ini.';
        } else {
          statusNote.textContent = '';
        }
      }
    );
  },

  speakFullReading() {
    const statusNote = document.getElementById('reading-audio-note');
    if (AudioMaster.isVoiceMuted) {
      AudioMaster.stopAllAudio();
      if (statusNote) statusNote.textContent = 'Suara sedang dimatikan. Ketuk "Suara: Mati" untuk menyalakan kembali.';
      return;
    }
    if (statusNote) statusNote.textContent = '';
    const rNum = this.currentReadingIndex + 1;
    const onlyKeys = {
      1: 'reading-01-only',
      4: 'reading-04-only',
      6: 'reading-06-only',
      9: 'reading-09-only'
    };
    const key = onlyKeys[rNum] || `reading-${String(rNum).padStart(2, '0')}`;
    AudioMaster.playVO(key);
  },

  openModal(modalId, openerEl = null) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    this.lastModalOpener = openerEl || document.activeElement;

    // Nonaktifkan layar di belakang modal agar Tab terkunci di dalam modal
    const activeScreen = document.getElementById(this.currentScreen);
    if (activeScreen) activeScreen.setAttribute('inert', '');

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    modal.removeAttribute('inert');

    const closeBtn = modal.querySelector('button');
    if (closeBtn) closeBtn.focus();
  },

  closeModal(modalId, restoreFocus = true) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('inert', '');

    const activeScreen = document.getElementById(this.currentScreen);
    if (activeScreen) activeScreen.removeAttribute('inert');

    if (restoreFocus && this.lastModalOpener && typeof this.lastModalOpener.focus === 'function') {
      this.lastModalOpener.focus();
    }
    this.lastModalOpener = null;
  }
};

window.addEventListener('DOMContentLoaded', () => {
  App.init();
});
