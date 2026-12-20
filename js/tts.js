/**
 * js/tts.js
 * Modul Audio Terpisah:
 * - Suara Penjelasan / Voice Over (file WAV di assets/audio/voiceovers/)
 * - Musik Latar (toggle mandiri agar terpisah dari tombol suara penjelasan)
 * - Efek Suara Antarmuka (disintesis secara prosedural dengan Web Audio API)
 */

const AudioMaster = {
  isVoiceMuted: false,
  isMusicMuted: false,
  audioCtx: null,
  currentAudioObj: null,
  musicTimer: null,
  musicStep: 0,
  musicGain: null,
  backgroundAudio: null,

  init() {
    this.backgroundAudio = document.getElementById('background-music');
    if (this.backgroundAudio) {
      this.backgroundAudio.volume = 0.16;
      this.backgroundAudio.loop = true;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContext();
      this.musicGain = this.audioCtx.createGain();
      this.musicGain.gain.value = 0.04;
      this.musicGain.connect(this.audioCtx.destination);
    } catch (e) {
      console.warn('Web Audio API tidak didukung pada peramban ini.');
    }
  },

  ensureCtx() {
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
  },

  startBackgroundMusic() {
    if (this.isMusicMuted) return;
    if (this.backgroundAudio) {
      const playPromise = this.backgroundAudio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            // Pastikan musik sintesis tidak berjalan bersamaan dengan berkas WAV
            this.stopSynthMusic();
          })
          .catch(() => {
            if (!this.isMusicMuted && this.backgroundAudio.paused) {
              this.startSynthMusic();
            }
          });
        return;
      }
      this.stopSynthMusic();
      return;
    }
    this.startSynthMusic();
  },

  stopSynthMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  },

  startSynthMusic() {
    if (this.isMusicMuted || !this.audioCtx || this.musicTimer) return;
    if (this.backgroundAudio && !this.backgroundAudio.paused) return;
    this.ensureCtx();
    // Melodi instrumental orisinal sederhana via Web Audio API (tanpa file musik eksternal).
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25, 659.25, 783.99, 1046.5, 880, 783.99, 659.25, 587.33];
    const playNote = () => {
      if (this.isMusicMuted || !this.audioCtx || this.audioCtx.state !== 'running') return;
      if (this.backgroundAudio && !this.backgroundAudio.paused) {
        this.stopSynthMusic();
        return;
      }
      const freq = notes[this.musicStep % notes.length];
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const env = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.2, now + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(env);
      env.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.26);
      if (this.musicStep % 4 === 0) {
        const bass = this.audioCtx.createOscillator();
        const bg = this.audioCtx.createGain();
        bass.type = 'sine';
        bass.frequency.value = freq / 2;
        bg.gain.setValueAtTime(0.0001, now);
        bg.gain.exponentialRampToValueAtTime(0.1, now + 0.02);
        bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        bass.connect(bg);
        bg.connect(this.musicGain);
        bass.start(now);
        bass.stop(now + 0.3);
      }
      this.musicStep++;
    };
    playNote();
    this.musicTimer = window.setInterval(playNote, 280);
  },

  stopBackgroundMusic() {
    this.stopSynthMusic();
    if (this.backgroundAudio) {
      this.backgroundAudio.pause();
    }
  },

  toggleVoice() {
    this.isVoiceMuted = !this.isVoiceMuted;
    if (this.isVoiceMuted) {
      this.stopAllAudio();
    }
    return this.isVoiceMuted;
  },

  toggleMusic() {
    this.isMusicMuted = !this.isMusicMuted;
    if (this.isMusicMuted) {
      this.stopBackgroundMusic();
    } else {
      this.ensureCtx();
      this.startBackgroundMusic();
    }
    return this.isMusicMuted;
  },

  // Backward compatibility alias
  toggleMute() {
    return this.toggleMusic();
  },

  stopAllAudio() {
    if (this.currentAudioObj) {
      this.currentAudioObj.pause();
      this.currentAudioObj.currentTime = 0;
      this.currentAudioObj = null;
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
  },

  /**
   * Memutar file voice-over MP3 dari assets/audio/voiceovers/<key>.mp3
   */
  playVO(audioFilename, onEndCallback = null, onErrorCallback = null) {
    if (!audioFilename) return;
    if (this.isVoiceMuted) {
      this.stopAllAudio();
      return;
    }
    this.ensureCtx();
    this.stopAllAudio();

    const safeName = String(audioFilename).replace(/[^a-zA-Z0-9_-]/g, '');
    const audio = new Audio(`assets/audio/voiceovers/${safeName}.mp3`);
    audio.preload = 'auto';
    audio.volume = 1;
    this.currentAudioObj = audio;

    const finish = () => {
      if (this.currentAudioObj !== audio) return;
      this.currentAudioObj = null;
      if (typeof onEndCallback === 'function') onEndCallback();
    };
    audio.addEventListener('ended', finish, { once: true });
    audio.addEventListener('error', () => {
      if (this.currentAudioObj !== audio) return;
      this.currentAudioObj = null;
      if (typeof onErrorCallback === 'function') {
        onErrorCallback();
      } else {
        console.warn(`Voice-over MP3 tidak ditemukan atau gagal diputar: ${safeName}.mp3`);
      }
    }, { once: true });

    audio.play().catch((err) => {
      if (this.currentAudioObj !== audio) return;
      if (err && err.name === 'AbortError') return;
      this.currentAudioObj = null;
      if (typeof onErrorCallback === 'function') {
        onErrorCallback();
      }
    });
  },

  /**
   * Memutar potongan bacaan:
   * 1) Mencoba file MP3 per potongan (misal reading-02-01.mp3) jika tersedia.
   * 2) Jika belum tersedia, mencoba Web Speech API bahasa Arab (ar-SA / ar) jika browser memiliki suara Arab.
   * 3) Jika tidak tersedia, memanggil onFallback(mode) agar UI dapat memberi tahu pengguna / memutar bacaan lengkap.
   */
  playReadingChunk(readingNumber, chunkNumber, arabicText, onStatusCallback = null) {
    if (this.isVoiceMuted) {
      this.stopAllAudio();
      if (typeof onStatusCallback === 'function') onStatusCallback('muted');
      return;
    }
    this.ensureCtx();
    this.stopAllAudio();

    const rStr = String(readingNumber).padStart(2, '0');
    const cStr = String(chunkNumber).padStart(2, '0');
    const chunkKey = `reading-${rStr}-${cStr}`;

    this.playVO(
      chunkKey,
      () => {
        if (typeof onStatusCallback === 'function') onStatusCallback('done');
      },
      () => {
        // Fallback: cek apakah perangkat memiliki suara bahasa Arab untuk potongan ini
        if ('speechSynthesis' in window && arabicText) {
          const voices = window.speechSynthesis.getVoices();
          const arVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith('ar'));
          if (arVoice) {
            const utter = new SpeechSynthesisUtterance(arabicText);
            utter.voice = arVoice;
            utter.lang = arVoice.lang || 'ar-SA';
            utter.rate = 0.82;
            utter.onend = () => {
              if (typeof onStatusCallback === 'function') onStatusCallback('done');
            };
            window.speechSynthesis.speak(utter);
            if (typeof onStatusCallback === 'function') onStatusCallback('tts');
            return;
          }
        }
        // Fallback akhir: putar rekaman bacaan lengkap yang tersedia
        this.playVO(`reading-${rStr}`);
        if (typeof onStatusCallback === 'function') onStatusCallback('full-fallback');
      }
    );
  },

  // Efek suara UI: Pop tombol (Web Audio API orisinal)
  playPop() {
    this.ensureCtx();
    if (!this.audioCtx) return;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    const now = this.audioCtx.currentTime;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(450, now);
    osc.frequency.exponentialRampToValueAtTime(850, now + 0.08);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  },

  // Efek suara UI: Lonceng benar (Web Audio API orisinal)
  playChime() {
    this.ensureCtx();
    if (!this.audioCtx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      const now = this.audioCtx.currentTime + idx * 0.07;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    });
  },

  // Efek suara UI: Boing lembut coba lagi (Web Audio API orisinal)
  playGentleBoing() {
    this.ensureCtx();
    if (!this.audioCtx) return;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    const now = this.audioCtx.currentTime;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(270, now);
    osc.frequency.linearRampToValueAtTime(170, now + 0.18);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  },

  // Efek suara UI: Fanfare selesai (Web Audio API orisinal)
  playFanfare() {
    this.ensureCtx();
    if (!this.audioCtx) return;

    const chords = [
      { f: 523.25, t: 0.0 },
      { f: 659.25, t: 0.12 },
      { f: 783.99, t: 0.24 },
      { f: 1046.5, t: 0.38 },
      { f: 1046.5, t: 0.6 }
    ];

    chords.forEach(c => {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      const now = this.audioCtx.currentTime + c.t;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(c.f, now);

      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.7);
    });
  }
};

window.addEventListener('DOMContentLoaded', () => {
  AudioMaster.init();
});
