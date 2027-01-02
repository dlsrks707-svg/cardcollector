/*
 * 리틀 포켓 판타지 v2.1.0 — 사운드
 *  · 효과음: Web Audio API 프로시저럴 합성 (용량 0) — 타격/치명타/유물 연쇄(피치 상승)/폭발/아이템 등
 *  · BGM: assets/audio 의 mp3 2곡 (거점·타이틀 'tavern' / 전투 'dungeon')
 *  · 설정(lpf.settings.v1)에 ON/OFF 저장. 첫 터치(unlock) 전에는 소리를 내지 않습니다.
 *  · AudioContext 가 없는 환경(테스트 등)에서는 조용히 비활성화됩니다.
 */
(function () {
  'use strict';

  var SETTINGS_KEY = 'lpf.settings.v1';
  var S = { bgm: true, sfx: true };

  var ctx = null;
  var master = null;
  var sfxBus = null;
  var bgmBus = null;
  var unlocked = false;
  var paused = false;
  var wantBgm = null;
  var currentBgm = null;
  var players = {};
  var BGM_VOL = { tavern: 0.40, dungeon: 0.34 };
  var lastPlay = {};

  function lsGet() { try { return window.localStorage.getItem(SETTINGS_KEY); } catch (e) { return null; } }
  function lsSet(v) { try { window.localStorage.setItem(SETTINGS_KEY, v); } catch (e) { } }
  function loadSettings() {
    try {
      var raw = lsGet(); if (!raw) return;
      var o = JSON.parse(raw);
      if (o && typeof o === 'object') {
        if (typeof o.bgm === 'boolean') S.bgm = o.bgm;
        if (typeof o.sfx === 'boolean') S.sfx = o.sfx;
      }
    } catch (e) { }
  }
  function saveSettings() { lsSet(JSON.stringify({ bgm: S.bgm, sfx: S.sfx })); }
  loadSettings();

  function ensureCtx() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      sfxBus = ctx.createGain(); sfxBus.gain.value = 1; sfxBus.connect(master);
      bgmBus = ctx.createGain(); bgmBus.gain.value = 1; bgmBus.connect(master);
      return ctx;
    } catch (e) { ctx = null; return null; }
  }
  function unlockedNow() { return unlocked; }
  function unlock() {
    try {
      var c = ensureCtx();
      if (c && c.state === 'suspended' && c.resume) c.resume();
      unlocked = true;
      if (wantBgm && !paused) startBgm(wantBgm);
    } catch (e) { }
  }

  /* ---------- 합성 헬퍼 ---------- */
  function envGain(c, t0, attack, dur, peak) {
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + Math.max(0.002, attack));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(attack + 0.012, dur));
    return g;
  }
  function tone(c, o) {
    o = o || {};
    var out = o.out || sfxBus || master;
    var t0 = c.currentTime + (o.delay || 0);
    var dur = o.dur || 0.12;
    var osc = c.createOscillator();
    var g = envGain(c, t0, o.attack === undefined ? 0.005 : o.attack, dur, o.gain === undefined ? 0.2 : o.gain);
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(20, o.freq || 440), t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + dur);
    osc.connect(g); g.connect(out);
    osc.start(t0); osc.stop(t0 + dur + 0.04);
  }
  function noise(c, o) {
    o = o || {};
    var out = o.out || sfxBus || master;
    var t0 = c.currentTime + (o.delay || 0);
    var dur = o.dur || 0.15;
    var len = Math.max(1, Math.floor(c.sampleRate * dur));
    var buf = c.createBuffer(1, len, c.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = c.createBufferSource(); src.buffer = buf;
    var g = envGain(c, t0, o.attack === undefined ? 0.002 : o.attack, dur, o.gain === undefined ? 0.2 : o.gain);
    if (o.filter) {
      var f = c.createBiquadFilter();
      f.type = o.filter; f.frequency.setValueAtTime(o.freq || 800, t0);
      if (o.to) f.frequency.exponentialRampToValueAtTime(Math.max(30, o.to), t0 + dur);
      if (o.q) f.Q.value = o.q;
      src.connect(f); f.connect(g);
    } else src.connect(g);
    g.connect(out);
    src.start(t0);
  }

  /* ---------- 효과음 신스 ---------- */
  var synths = {
    click: function (c) { tone(c, { type: 'triangle', freq: 640, to: 460, dur: 0.055, gain: 0.11 }); },
    tab: function (c) { tone(c, { type: 'sine', freq: 520, to: 760, dur: 0.07, gain: 0.12 }); },
    card: function (c) {
      noise(c, { dur: 0.06, gain: 0.10, filter: 'highpass', freq: 2600 });
      tone(c, { type: 'triangle', freq: 760, to: 980, dur: 0.07, gain: 0.08 });
    },
    buy: function (c) {
      tone(c, { type: 'square', freq: 660, dur: 0.06, gain: 0.08 });
      tone(c, { type: 'square', freq: 880, dur: 0.1, gain: 0.08, delay: 0.055 });
      noise(c, { dur: 0.05, gain: 0.08, filter: 'highpass', freq: 4000, delay: 0.05 });
    },
    sell: function (c) { tone(c, { type: 'triangle', freq: 520, to: 300, dur: 0.12, gain: 0.12 }); },
    coin: function (c) {
      tone(c, { type: 'sine', freq: 988, dur: 0.07, gain: 0.14 });
      tone(c, { type: 'sine', freq: 1319, dur: 0.14, gain: 0.14, delay: 0.065 });
    },
    loot: function (c) {
      [1047, 1319, 1568, 2093].forEach(function (f, i) { tone(c, { type: 'sine', freq: f, dur: 0.09, gain: 0.12, delay: i * 0.05 }); });
    },
    dash: function (c) {
      noise(c, { dur: 0.09, gain: 0.12, filter: 'bandpass', freq: 700, to: 3200, q: 1.6 });
    },
    slash: function (c) {
      noise(c, { dur: 0.08, gain: 0.2, filter: 'highpass', freq: 2200, to: 5200 });
      tone(c, { type: 'sawtooth', freq: 980, to: 240, dur: 0.1, gain: 0.1 });
    },
    hit: function (c) {
      noise(c, { dur: 0.1, gain: 0.26, filter: 'lowpass', freq: 1500, to: 220 });
      tone(c, { type: 'triangle', freq: 160, to: 58, dur: 0.12, gain: 0.25 });
    },
    crit: function (c) {
      noise(c, { dur: 0.18, gain: 0.30, filter: 'highpass', freq: 900, to: 3000 });
      tone(c, { type: 'sawtooth', freq: 920, to: 170, dur: 0.2, gain: 0.2 });
      tone(c, { type: 'triangle', freq: 120, to: 42, dur: 0.28, gain: 0.30 });
      tone(c, { type: 'square', freq: 1568, dur: 0.1, gain: 0.08, delay: 0.02 });
    },
    block: function (c) {
      tone(c, { type: 'square', freq: 220, to: 170, dur: 0.09, gain: 0.12 });
      noise(c, { dur: 0.06, gain: 0.12, filter: 'bandpass', freq: 2100, q: 4 });
    },
    dodge: function (c) { noise(c, { dur: 0.16, gain: 0.15, filter: 'bandpass', freq: 500, to: 2600, q: 1.3 }); },
    immune: function (c) {
      tone(c, { type: 'sine', freq: 1320, dur: 0.08, gain: 0.12 });
      tone(c, { type: 'sine', freq: 1244, dur: 0.14, gain: 0.1, delay: 0.06 });
    },
    heal: function (c) {
      [523, 659, 784, 1047].forEach(function (f, i) { tone(c, { type: 'sine', freq: f, dur: 0.13, gain: 0.11, delay: i * 0.05 }); });
    },
    death: function (c) {
      noise(c, { dur: 0.22, gain: 0.2, filter: 'lowpass', freq: 900, to: 120 });
      tone(c, { type: 'sawtooth', freq: 300, to: 70, dur: 0.3, gain: 0.14 });
    },
    explode: function (c) {
      noise(c, { dur: 0.34, gain: 0.34, filter: 'lowpass', freq: 1800, to: 90 });
      tone(c, { type: 'triangle', freq: 120, to: 34, dur: 0.34, gain: 0.3 });
    },
    summon: function (c) {
      tone(c, { type: 'sawtooth', freq: 220, to: 660, dur: 0.2, gain: 0.08 });
      noise(c, { dur: 0.16, gain: 0.1, filter: 'bandpass', freq: 400, to: 1900, q: 2 });
    },
    stun: function (c) {
      tone(c, { type: 'square', freq: 1200, to: 300, dur: 0.15, gain: 0.11 });
      noise(c, { dur: 0.1, gain: 0.1, filter: 'highpass', freq: 3000 });
    },
    dice: function (c) {
      for (var i = 0; i < 4; i++) noise(c, { dur: 0.03, gain: 0.1, filter: 'bandpass', freq: 1400 + i * 280, q: 5, delay: i * 0.05 });
    },
    great: function (c) {
      [523, 659, 784, 1047].forEach(function (f, i) {
        tone(c, { type: 'square', freq: f, dur: 0.15, gain: 0.075, delay: i * 0.07 });
        tone(c, { type: 'sine', freq: f * 2, dur: 0.2, gain: 0.06, delay: i * 0.07 });
      });
      noise(c, { dur: 0.3, gain: 0.07, filter: 'highpass', freq: 4200, delay: 0.18 });
    },
    fail: function (c) {
      tone(c, { type: 'triangle', freq: 330, to: 180, dur: 0.24, gain: 0.15 });
      tone(c, { type: 'triangle', freq: 220, to: 110, dur: 0.28, gain: 0.13, delay: 0.11 });
    },
    levelup: function (c) {
      [392, 523, 659, 784, 1047].forEach(function (f, i) { tone(c, { type: 'square', freq: f, dur: 0.17, gain: 0.075, delay: i * 0.08 }); });
      tone(c, { type: 'sine', freq: 1568, dur: 0.42, gain: 0.09, delay: 0.4 });
    },
    boss: function (c) {
      tone(c, { type: 'sawtooth', freq: 74, to: 40, dur: 0.9, gain: 0.32 });
      tone(c, { type: 'square', freq: 110, to: 52, dur: 0.75, gain: 0.12 });
      noise(c, { dur: 0.75, gain: 0.15, filter: 'lowpass', freq: 300 });
    },
    warn: function (c) {
      tone(c, { type: 'square', freq: 196, dur: 0.13, gain: 0.12 });
      tone(c, { type: 'square', freq: 196, dur: 0.13, gain: 0.12, delay: 0.18 });
    },
    victory: function (c) {
      [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(c, { type: 'triangle', freq: f, dur: 0.22, gain: 0.14, delay: i * 0.085 }); });
      tone(c, { type: 'sine', freq: 1568, dur: 0.5, gain: 0.09, delay: 0.45 });
      noise(c, { dur: 0.5, gain: 0.06, filter: 'highpass', freq: 5000, delay: 0.3 });
    },
    defeat: function (c) {
      [392, 330, 262, 196].forEach(function (f, i) { tone(c, { type: 'sawtooth', freq: f, dur: 0.34, gain: 0.12, delay: i * 0.17 }); });
      tone(c, { type: 'triangle', freq: 98, dur: 0.7, gain: 0.14, delay: 0.5 });
    },
    /* 유물 연쇄 — step 이 올라갈수록 반음씩 피치 상승 (딩 → 딩↗ → 딩↑) */
    relic: function (c, step) {
      var s = Math.max(0, Math.min(12, step || 0));
      var base = 720 * Math.pow(1.1225, s);
      tone(c, { type: 'sine', freq: base, dur: 0.12, gain: 0.16 });
      tone(c, { type: 'triangle', freq: base * 1.5, dur: 0.16, gain: 0.10, delay: 0.03 });
      tone(c, { type: 'sine', freq: base * 2, dur: 0.18, gain: 0.07, delay: 0.06 });
      noise(c, { dur: 0.1, gain: 0.05, filter: 'highpass', freq: 5200 });
    },
    jackpot: function (c) {
      [659, 831, 988, 1319, 1661].forEach(function (f, i) { tone(c, { type: 'square', freq: f, dur: 0.1, gain: 0.07, delay: i * 0.045 }); });
      noise(c, { dur: 0.3, gain: 0.08, filter: 'highpass', freq: 5000, delay: 0.1 });
    },
    item_potion: function (c) {
      tone(c, { type: 'sine', freq: 620, to: 1240, dur: 0.16, gain: 0.12 });
      tone(c, { type: 'sine', freq: 930, to: 1860, dur: 0.2, gain: 0.08, delay: 0.05 });
    },
    item_bomb: function (c) {
      noise(c, { dur: 0.32, gain: 0.32, filter: 'lowpass', freq: 2200, to: 70 });
      tone(c, { type: 'sawtooth', freq: 200, to: 40, dur: 0.3, gain: 0.22 });
    },
    item_smoke: function (c) {
      noise(c, { dur: 0.34, gain: 0.2, filter: 'bandpass', freq: 1400, to: 260, q: 0.9 });
    },
    item_stun: function (c) {
      tone(c, { type: 'sawtooth', freq: 1400, to: 180, dur: 0.16, gain: 0.14 });
      tone(c, { type: 'square', freq: 700, to: 90, dur: 0.2, gain: 0.1, delay: 0.04 });
    },
    /* v2.1.0 — 해독 물약: 맑게 올라가는 에메랄드 물방울 */
    item_antidote: function (c) {
      tone(c, { type: 'sine', freq: 660, to: 990, dur: 0.14, gain: 0.11 });
      tone(c, { type: 'triangle', freq: 990, to: 1320, dur: 0.18, gain: 0.09, delay: 0.06 });
      noise(c, { dur: 0.2, gain: 0.06, filter: 'bandpass', freq: 2400, to: 1200, q: 2, delay: 0.04 });
    },
    /* v2.1.0 — 전투 뿔피리: 낮게 부으는 금관악기 함성 */
    item_horn: function (c) {
      tone(c, { type: 'sawtooth', freq: 174, to: 262, dur: 0.34, gain: 0.20 });
      tone(c, { type: 'square', freq: 262, to: 392, dur: 0.30, gain: 0.12, delay: 0.12 });
      tone(c, { type: 'triangle', freq: 523, dur: 0.30, gain: 0.12, delay: 0.24 });
      noise(c, { dur: 0.3, gain: 0.07, filter: 'bandpass', freq: 900, to: 1800, q: 1.4, delay: 0.1 });
    },
    /* v2.1.0 — 수호 깃발: 둥직한 방패 차징 */
    item_banner: function (c) {
      [392, 523, 659].forEach(function (f, i) { tone(c, { type: 'triangle', freq: f, dur: 0.18, gain: 0.13, delay: i * 0.06 }); });
      noise(c, { dur: 0.18, gain: 0.08, filter: 'highpass', freq: 3600, delay: 0.08 });
    },
    equip: function (c) {
      tone(c, { type: 'triangle', freq: 440, to: 880, dur: 0.14, gain: 0.12 });
      noise(c, { dur: 0.08, gain: 0.08, filter: 'highpass', freq: 3200, delay: 0.06 });
    },
    wave: function (c) {
      tone(c, { type: 'square', freq: 330, dur: 0.1, gain: 0.08 });
      tone(c, { type: 'square', freq: 495, dur: 0.12, gain: 0.08, delay: 0.1 });
      tone(c, { type: 'square', freq: 660, dur: 0.18, gain: 0.09, delay: 0.2 });
    },
    bossdown: function (c) {
      noise(c, { dur: 0.6, gain: 0.3, filter: 'lowpass', freq: 1200, to: 60 });
      [131, 196, 262, 392, 523].forEach(function (f, i) { tone(c, { type: 'triangle', freq: f, dur: 0.3, gain: 0.14, delay: 0.1 + i * 0.09 }); });
    },
    tick: function (c) { tone(c, { type: 'sine', freq: 1200, dur: 0.03, gain: 0.05 }); }
  };

  /** 효과음 재생. 이름이 없거나 꺼져 있으면 아무 일도 하지 않습니다. */
  function sfx(name, arg) {
    if (!S.sfx) return;
    try {
      if (!unlocked) return;
      var c = ensureCtx();
      if (!c) return;
      var fn = synths[name];
      if (!fn) return;
      var now = (c.currentTime || 0) * 1000;
      // 너무 잦은 동일 효과음은 살짝 제한 (히트음 폭주 방지)
      var minGap = (name === 'hit' || name === 'slash' || name === 'dash') ? 30 : 0;
      if (minGap && lastPlay[name] && now - lastPlay[name] < minGap) return;
      lastPlay[name] = now;
      fn(c, arg);
    } catch (e) { }
  }

  /* ---------- BGM ---------- */
  function defaultSrc(name) { return 'audio/' + (name === 'dungeon' ? 'bgm_dungeon' : 'bgm_tavern') + '.mp3'; }
  function makePlayer(name) {
    if (players[name]) return players[name];
    try {
      var src = (window.LPFData && window.LPFData.bgm && window.LPFData.bgm[name]) || defaultSrc(name);
      var el = new window.Audio(src);
      el.loop = true; el.preload = 'auto'; el.volume = 0;
      players[name] = { el: el, target: 0, timer: null };
      return players[name];
    } catch (e) { return null; }
  }
  function fadeTo(p, target, ms) {
    try {
      if (p.timer) { clearInterval(p.timer); p.timer = null; }
      var steps = Math.max(1, Math.round((ms || 400) / 40));
      var start = p.el.volume; var i = 0;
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
    } catch (e) { }
  }
  function startBgm(name) {
    if (!S.bgm || paused) return;
    if (currentBgm === name) return;
    if (currentBgm && players[currentBgm]) fadeTo(players[currentBgm], 0, 320);
    currentBgm = name;
    if (!unlocked) return;
    var p = makePlayer(name); if (!p) return;
    try {
      var vol = BGM_VOL[name] === undefined ? 0.36 : BGM_VOL[name];
      p.target = vol;
      var pr = p.el.play();
      if (pr && pr.catch) pr.catch(function () { });
      fadeTo(p, vol, 500);
    } catch (e) { }
  }
  function stopBgm() {
    if (currentBgm && players[currentBgm]) fadeTo(players[currentBgm], 0, 250);
    currentBgm = null;
  }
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
    if (S.bgm) { if (wantBgm) startBgm(wantBgm); } else stopBgm();
  }
  function setSfxEnabled(v) {
    S.sfx = !!v; saveSettings();
    if (S.sfx) sfx('click');
  }
  function toggleBgm() { setBgmEnabled(!S.bgm); return S.bgm; }
  function toggleSfx() { setSfxEnabled(!S.sfx); return S.sfx; }

  window.LPFAudio = {
    unlock: unlock, sfx: sfx, playBgm: playBgm, stopBgm: stopBgm,
    pauseAll: pauseAll, resumeAll: resumeAll,
    toggleBgm: toggleBgm, toggleSfx: toggleSfx,
    setBgmEnabled: setBgmEnabled, setSfxEnabled: setSfxEnabled, loadSettings: loadSettings,
    isBgmOn: function () { return S.bgm; }, isSfxOn: function () { return S.sfx; }, isUnlocked: unlockedNow,
    _settings: S, _synths: synths
  };
})();
