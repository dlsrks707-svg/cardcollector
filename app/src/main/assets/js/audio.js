/*
 * 리틀 포켓 판타지 — 사운드 (v1.1.0)
 *  · 효과음: Web Audio API 프로시저럴 합성 (용량 0, 지연 0)
 *  · BGM: assets/audio 의 mp3 2곡 (거점/선술집 · 던전 탐험) — 루프 재생
 *  · BGM ON/OFF · 효과음 ON/OFF 상태는 localStorage 에 저장합니다.
 *  · Android WebView 자동 재생 정책 때문에 첫 터치(unlock) 이후에만 소리를 냅니다.
 *  · AudioContext 가 없는 환경(테스트 등)에서는 조용히 비활성화됩니다.
 */
(function () {
  'use strict';

  var SETTINGS_KEY = 'lpf.settings.v1';
  var S = { bgm: true, sfx: true };

  var ctx = null;
  var master = null;
  var bgmBus = null;
  var unlocked = false;
  var paused = false;
  var wantBgm = null;        // 'tavern' | 'dungeon' | null
  var currentBgm = null;     // 실제 재생 중인 트랙
  var players = {};          // name -> { el, vol, target, timer }
  var BGM_VOL = { tavern: 0.42, dungeon: 0.36 };

  function lsGet() { try { return window.localStorage.getItem(SETTINGS_KEY); } catch (e) { return null; } }
  function lsSet(v) { try { window.localStorage.setItem(SETTINGS_KEY, v); } catch (e) { /* ignore */ } }

  function loadSettings() {
    var raw = lsGet();
    if (!raw) return;
    try {
      var o = JSON.parse(raw);
      if (o && typeof o === 'object') {
        if (typeof o.bgm === 'boolean') S.bgm = o.bgm;
        if (typeof o.sfx === 'boolean') S.sfx = o.sfx;
      }
    } catch (e) { /* ignore */ }
  }
  function saveSettings() { lsSet(JSON.stringify({ bgm: S.bgm, sfx: S.sfx })); }
  loadSettings();

  /* ---------- Web Audio 컨텍스트 ---------- */
  function ensureCtx() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
      bgmBus = ctx.createGain();
      bgmBus.gain.value = 1;
      bgmBus.connect(master);
      return ctx;
    } catch (e) { ctx = null; return null; }
  }

  function unlockedNow() { return unlocked; }

  /** 첫 사용자 터치에서 호출 — AudioContext 를 깨우고 대기 중 BGM 을 시작합니다. */
  function unlock() {
    try {
      var c = ensureCtx();
      if (c) {
        if (c.state === 'suspended' && c.resume) c.resume();
      }
      unlocked = true;
      if (wantBgm && !paused) startBgm(wantBgm);
    } catch (e) { /* ignore */ }
  }

  /* ---------- 효과음 신스 ---------- */
  function envGain(c, t0, attack, dur, peak) {
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(attack + 0.01, dur));
    return g;
  }

  function tone(c, opts) {
    opts = opts || {};
    var out = opts.out || master;
    var t0 = c.currentTime + (opts.delay || 0);
    var dur = opts.dur || 0.12;
    var o = c.createOscillator();
    var g = envGain(c, t0, opts.attack || 0.005, dur, opts.gain === undefined ? 0.2 : opts.gain);
    o.type = opts.type || 'sine';
    o.frequency.setValueAtTime(Math.max(20, opts.freq || 440), t0);
    if (opts.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + dur);
    o.connect(g); g.connect(out);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }

  function noise(c, opts) {
    opts = opts || {};
    var out = opts.out || master;
    var t0 = c.currentTime + (opts.delay || 0);
    var dur = opts.dur || 0.15;
    var len = Math.max(1, Math.floor(c.sampleRate * dur));
    var buf = c.createBuffer(1, len, c.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = c.createBufferSource();
    src.buffer = buf;
    var g = envGain(c, t0, opts.attack || 0.002, dur, opts.gain === undefined ? 0.2 : opts.gain);
    if (opts.filter) {
      var f = c.createBiquadFilter();
      f.type = opts.filter;
      f.frequency.setValueAtTime(opts.freq || 800, t0);
      if (opts.to) f.frequency.exponentialRampToValueAtTime(Math.max(30, opts.to), t0 + dur);
      if (opts.q) f.Q.value = opts.q;
      src.connect(f); f.connect(g);
    } else src.connect(g);
    g.connect(out);
    src.start(t0);
  }

  var synths = {
    click: function (c) { tone(c, { type: 'triangle', freq: 620, to: 440, dur: 0.06, gain: 0.12 }); },
    tab: function (c) { tone(c, { type: 'sine', freq: 520, to: 700, dur: 0.07, gain: 0.13 }); },
    coin: function (c) {
      tone(c, { type: 'sine', freq: 988, dur: 0.08, gain: 0.16 });
      tone(c, { type: 'sine', freq: 1319, dur: 0.14, gain: 0.16, delay: 0.07 });
    },
    loot: function (c) {
      tone(c, { type: 'sine', freq: 1047, dur: 0.07, gain: 0.15 });
      tone(c, { type: 'sine', freq: 1319, dur: 0.07, gain: 0.15, delay: 0.055 });
      tone(c, { type: 'sine', freq: 1568, dur: 0.16, gain: 0.15, delay: 0.11 });
    },
    hit: function (c) {
      noise(c, { dur: 0.11, gain: 0.24, filter: 'lowpass', freq: 1400, to: 220 });
      tone(c, { type: 'triangle', freq: 150, to: 60, dur: 0.13, gain: 0.24 });
    },
    crit: function (c) {
      noise(c, { dur: 0.2, gain: 0.3, filter: 'highpass', freq: 900, to: 2600 });
      tone(c, { type: 'sawtooth', freq: 880, to: 180, dur: 0.22, gain: 0.2 });
      tone(c, { type: 'triangle', freq: 110, to: 45, dur: 0.3, gain: 0.3 });
    },
    block: function (c) {
      tone(c, { type: 'square', freq: 210, to: 170, dur: 0.1, gain: 0.13 });
      tone(c, { type: 'square', freq: 330, to: 280, dur: 0.08, gain: 0.09, delay: 0.015 });
      noise(c, { dur: 0.06, gain: 0.12, filter: 'bandpass', freq: 2100, q: 4 });
    },
    dodge: function (c) { noise(c, { dur: 0.18, gain: 0.16, filter: 'bandpass', freq: 500, to: 2400, q: 1.4 }); },
    immune: function (c) {
      tone(c, { type: 'sine', freq: 1320, dur: 0.09, gain: 0.14 });
      tone(c, { type: 'sine', freq: 1244, dur: 0.16, gain: 0.12, delay: 0.07 });
    },
    heal: function (c) {
      [523, 659, 784, 1047].forEach(function (f, i) { tone(c, { type: 'sine', freq: f, dur: 0.14, gain: 0.13, delay: i * 0.055 }); });
    },
    dice: function (c) {
      for (var i = 0; i < 6; i++) noise(c, { dur: 0.035, gain: 0.11, filter: 'bandpass', freq: 1400 + i * 220, q: 5, delay: i * 0.085 });
    },
    diceStop: function (c) {
      noise(c, { dur: 0.06, gain: 0.2, filter: 'lowpass', freq: 700 });
      tone(c, { type: 'triangle', freq: 220, to: 110, dur: 0.12, gain: 0.22 });
    },
    great: function (c) {
      [523, 659, 784, 1047].forEach(function (f, i) {
        tone(c, { type: 'square', freq: f, dur: 0.16, gain: 0.085, delay: i * 0.075 });
        tone(c, { type: 'sine', freq: f * 2, dur: 0.2, gain: 0.07, delay: i * 0.075 });
      });
      noise(c, { dur: 0.35, gain: 0.08, filter: 'highpass', freq: 4000, delay: 0.2 });
    },
    fail: function (c) {
      tone(c, { type: 'triangle', freq: 330, to: 180, dur: 0.26, gain: 0.17 });
      tone(c, { type: 'triangle', freq: 220, to: 110, dur: 0.3, gain: 0.15, delay: 0.12 });
    },
    levelup: function (c) {
      [392, 523, 659, 784, 1047].forEach(function (f, i) { tone(c, { type: 'square', freq: f, dur: 0.18, gain: 0.08, delay: i * 0.085 }); });
      tone(c, { type: 'sine', freq: 1568, dur: 0.45, gain: 0.1, delay: 0.42 });
    },
    boss: function (c) {
      tone(c, { type: 'sawtooth', freq: 72, to: 42, dur: 0.85, gain: 0.3 });
      tone(c, { type: 'square', freq: 110, to: 55, dur: 0.7, gain: 0.12 });
      noise(c, { dur: 0.7, gain: 0.16, filter: 'lowpass', freq: 320 });
    },
    mimic: function (c) {
      tone(c, { type: 'sawtooth', freq: 300, to: 290, dur: 0.28, gain: 0.16 });
      tone(c, { type: 'sawtooth', freq: 424, to: 410, dur: 0.28, gain: 0.15 });
      noise(c, { dur: 0.3, gain: 0.2, filter: 'bandpass', freq: 900, q: 1.2 });
    },
    warn: function (c) {
      tone(c, { type: 'square', freq: 196, dur: 0.14, gain: 0.13 });
      tone(c, { type: 'square', freq: 196, dur: 0.14, gain: 0.13, delay: 0.2 });
    },
    victory: function (c) {
      [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(c, { type: 'triangle', freq: f, dur: 0.2, gain: 0.14, delay: i * 0.09 }); });
    },
    defeat: function (c) {
      [392, 330, 262, 196].forEach(function (f, i) { tone(c, { type: 'sawtooth', freq: f, dur: 0.32, gain: 0.12, delay: i * 0.16 }); });
    },
    craftGreat: function (c) {
      tone(c, { type: 'sine', freq: 1568, dur: 0.12, gain: 0.15 });
      tone(c, { type: 'sine', freq: 2093, dur: 0.25, gain: 0.14, delay: 0.09 });
      noise(c, { dur: 0.25, gain: 0.07, filter: 'highpass', freq: 5000, delay: 0.05 });
    }
  };

  /** 효과음 재생. 이름이 없거나 꺼져 있으면 아무 일도 하지 않습니다. */
  function sfx(name) {
    if (!S.sfx) return;
    try {
      if (!unlocked) return; // 첫 터치 전에는 소리를 내지 않습니다.
      var c = ensureCtx();
      if (!c) return;
      var fn = synths[name];
      if (!fn) return;
      fn(c);
    } catch (e) { /* ignore */ }
  }

  /* ---------- BGM ---------- */
  function makePlayer(name) {
    if (players[name]) return players[name];
    try {
      var src = (window.LPFData && window.LPFData.bgm && window.LPFData.bgm[name]) || defaultSrc(name);
      var el = new window.Audio(src);
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;
      players[name] = { el: el, target: 0, timer: null };
      return players[name];
    } catch (e) { return null; }
  }
  function defaultSrc(name) { return 'audio/' + (name === 'dungeon' ? 'bgm_dungeon' : 'bgm_tavern') + '.mp3'; }

  function fadeTo(p, target, ms) {
    try {
      if (p.timer) { clearInterval(p.timer); p.timer = null; }
      var steps = Math.max(1, Math.round((ms || 400) / 40));
      var start = p.el.volume;
      var i = 0;
      p.timer = setInterval(function () {
        try {
          i++;
          p.el.volume = Math.max(0, Math.min(1, start + (target - start) * (i / steps)));
          if (i >= steps) {
            clearInterval(p.timer); p.timer = null;
            if (target <= 0.001) { try { p.el.pause(); } catch (e) { } }
          }
        } catch (e) { clearInterval(p.timer); p.timer = null; }
      }, 40);
    } catch (e) { /* ignore */ }
  }

  function startBgm(name) {
    if (!S.bgm || paused) return;
    if (currentBgm === name) return;
    // 이전 트랙 페이드아웃
    if (currentBgm && players[currentBgm]) fadeTo(players[currentBgm], 0, 320);
    currentBgm = name;
    if (!unlocked) return; // unlock 때 다시 시작됩니다.
    var p = makePlayer(name);
    if (!p) return;
    try {
      var vol = BGM_VOL[name] === undefined ? 0.38 : BGM_VOL[name];
      p.target = vol;
      var pr = p.el.play();
      if (pr && pr.catch) pr.catch(function () { /* 자동 재생 거부 등 무시 */ });
      fadeTo(p, vol, 500);
    } catch (e) { /* ignore */ }
  }

  function stopBgm() {
    if (currentBgm && players[currentBgm]) fadeTo(players[currentBgm], 0, 250);
    currentBgm = null;
  }

  /** 화면에 맞는 BGM 을 요청합니다('tavern' | 'dungeon' | null). */
  function playBgm(name) {
    wantBgm = name;
    if (!name) { stopBgm(); return; }
    if (!S.bgm || paused) return;
    startBgm(name);
  }

  function pauseAll() {
    paused = true;
    try { if (currentBgm && players[currentBgm]) players[currentBgm].el.pause(); } catch (e) { }
    try { if (ctx && ctx.suspend) ctx.suspend(); } catch (e) { }
  }
  function resumeAll() {
    paused = false;
    try { if (ctx && ctx.resume) ctx.resume(); } catch (e) { }
    if (S.bgm && wantBgm && unlocked) startBgm(wantBgm);
  }

  function setBgmEnabled(v) {
    S.bgm = !!v; saveSettings();
    if (S.bgm) { if (wantBgm) startBgm(wantBgm); }
    else stopBgm();
  }
  function setSfxEnabled(v) {
    S.sfx = !!v; saveSettings();
    if (S.sfx) sfx('click');
  }
  function toggleBgm() { setBgmEnabled(!S.bgm); return S.bgm; }
  function toggleSfx() { setSfxEnabled(!S.sfx); return S.sfx; }

  window.LPFAudio = {
    unlock: unlock,
    sfx: sfx,
    playBgm: playBgm,
    stopBgm: stopBgm,
    pauseAll: pauseAll,
    resumeAll: resumeAll,
    toggleBgm: toggleBgm,
    toggleSfx: toggleSfx,
    setBgmEnabled: setBgmEnabled,
    setSfxEnabled: setSfxEnabled,
    loadSettings: loadSettings,
    isBgmOn: function () { return S.bgm; },
    isSfxOn: function () { return S.sfx; },
    isUnlocked: unlockedNow,
    _settings: S
  };
})();
