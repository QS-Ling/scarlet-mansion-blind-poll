/* ==========================================================================
   紅魔館 · Web Audio API 哥特音乐盒与音效合成器 (audio.js)
   零外部音频依赖，纯合成巴洛克羽管键琴旋律、怀表时停重低音、擦弹电光声
   ========================================================================== */
window.SDM = window.SDM || {};

(function () {
  let ctx = null;
  let enabled = false;
  let bgmTimer = null;
  let stepIndex = 0;

  // 哥特小调和弦琶音 (D Minor / Harmonic Minor 风格，致敬红魔馆巴洛克气息)
  const NOTES = {
    D3: 146.83, F3: 174.61, G3: 196.0, A3: 220.0, Bb3: 233.08, Cs4: 277.18,
    D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16,
    Cs5: 554.37, D5: 587.33, E5: 659.25, F5: 698.46, A5: 880.0
  };

  const MELODY_SEQ = [
    ['D4', 'D3'], ['F4', null], ['A4', null], ['D5', null],
    ['Bb4', 'Bb3'], ['A4', null], ['F4', null], ['D4', null],
    ['G4', 'G3'], ['Bb4', null], ['D5', null], ['F5', null],
    ['E5', 'A3'], ['Cs5', null], ['A4', null], ['E4', null],
    ['D4', 'D3'], ['A4', null], ['F5', null], ['E5', null],
    ['D5', 'Bb3'], ['Bb4', null], ['A4', null], ['G4', null],
    ['F4', 'G3'], ['E4', null], ['D4', null], ['Cs4', 'A3'],
    ['D4', 'D3'], ['A4', null], ['D5', null], ['A5', null]
  ];

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  function playBellNote(freq, volume, duration, type) {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, now);
    filter.frequency.exponentialRampToValueAtTime(650, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const hGain = ctx.createGain();
    hGain.gain.value = 0.25;

    osc.connect(filter);
    harmonic.connect(hGain);
    hGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.05);
    harmonic.stop(now + duration + 0.05);
  }

  function startMusicBox() {
    if (bgmTimer) return;
    bgmTimer = setInterval(function () {
      if (!enabled || document.body.classList.contains('time-stopped')) return;
      const pair = MELODY_SEQ[stepIndex % MELODY_SEQ.length];
      stepIndex++;
      if (pair[0] && NOTES[pair[0]]) {
        playBellNote(NOTES[pair[0]], 0.055, 1.35, 'triangle');
      }
      if (pair[1] && NOTES[pair[1]]) {
        playBellNote(NOTES[pair[1]], 0.045, 2.2, 'sine');
      }
    }, 340);
  }

  function stopMusicBox() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  window.SDM.Audio = {
    isEnabled: function () {
      return enabled;
    },
    toggle: function () {
      const c = ensureContext();
      if (!c) return false;
      enabled = !enabled;
      if (enabled) {
        startMusicBox();
        this.playChime(587.33);
      } else {
        stopMusicBox();
      }
      return enabled;
    },
    playChime: function (freq) {
      if (!enabled) return;
      if (!ensureContext()) return;
      playBellNote(freq || 659.25, 0.07, 0.75, 'triangle');
    },
    playGraze: function () {
      if (!enabled || !ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400 + Math.random() * 600, now);
      osc.frequency.exponentialRampToValueAtTime(2400, now + 0.055);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    },
    playTimeStop: function (freezing) {
      if (!enabled) return;
      if (!ensureContext()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(freezing ? 900 : 300, now);
      filter.frequency.exponentialRampToValueAtTime(freezing ? 90 : 1800, now + 0.7);

      if (freezing) {
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.65);
      } else {
        osc.frequency.setValueAtTime(55, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.45);
      }

      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.75);
    }
  };
})();
