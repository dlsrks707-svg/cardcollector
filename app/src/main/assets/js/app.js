/*
 * 리틀 포켓 판타지 — 화면(UI) 앱
 * 엔진(engine.js)과 데이터(data.js)를 사용해 DOM 을 그리고, localStorage 에 저장합니다.
 */
(function () {
  'use strict';

  var DATA = window.LPFData;
  var E = window.LPFEngine;
  var SAVE_KEY = DATA.app.saveKey;
  var LS = (function () { try { return window.localStorage; } catch (e) { return null; } })();
  var GRADES = DATA.grades;

  var App = {
    state: null, eng: null, ui: {}, timer: null, clock: function () { return Date.now(); },
    settings: { speed: 1, bystanderAuto: true }, _clock: { lastReal: null, virt: null }
  };
  window.LPFApp = App;

  function eng() { return App.eng; }
  function st() { return App.state; }
  function au() { try { return window.LPFAudio || null; } catch (e) { return null; } }
  function sfx(name) { try { var a = au(); if (a && a.sfx) a.sfx(name); } catch (e) { } }
  function speed() { return App.settings && App.settings.speed === 2 ? 2 : 1; }
  /* 가상 시계: 1x에서는 실제 시계와 같고, 2x에서는 시간이 두 배 속도로 흐릅니다. */
  function now() {
    var real = App.clock();
    var cs = App._clock;
    if (cs.virt === null || cs.lastReal === null || real < cs.lastReal) { cs.lastReal = real; cs.virt = real; }
    else { cs.virt += (real - cs.lastReal) * speed(); cs.lastReal = real; }
    return cs.virt;
  }
  function loadSpeed() {
    try { var v = window.localStorage.getItem((DATA.app && DATA.app.speedKey) || 'lpf.speed.v1'); if (v === '2') App.settings.speed = 2; else App.settings.speed = 1; } catch (e) { }
  }
  function saveSpeed() {
    try { if (LS) LS.setItem((DATA.app && DATA.app.speedKey) || 'lpf.speed.v1', String(speed())); } catch (e) { }
  }
  /* v1.3.0 방관자 개입 자동 진행 토글 (기본 ON: 갈림길·드래곤 선택을 기다리지 않고 기본 선택으로 진행) */
  function bystanderAutoOn() { return App.settings.bystanderAuto !== false; }
  function loadBystanderAuto() {
    try {
      var v = LS ? LS.getItem((DATA.app && DATA.app.bystanderKey) || 'lpf.bystander.v1') : null;
      App.settings.bystanderAuto = (v === '0') ? false : true;
    } catch (e) { App.settings.bystanderAuto = true; }
  }
  function saveBystanderAuto() {
    try { if (LS) LS.setItem((DATA.app && DATA.app.bystanderKey) || 'lpf.bystander.v1', bystanderAutoOn() ? '1' : '0'); } catch (e) { }
  }
  function vibrate(pattern) {
    try {
      if (window.LPFNative && window.LPFNative.vibrate) { window.LPFNative.vibrate(Array.isArray(pattern) ? pattern[0] : pattern); return; }
      if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(pattern);
    } catch (e) { }
  }
  function esc(s) {
    return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function art(id) { return 'art/' + id + '.webp'; }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function fmtMMSS(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(s / 60); s = s % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function fmtClock(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var m = Math.floor(s / 60); s = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function fmtDate(ms) {
    var d = new Date(ms);
    var p = function (x) { return (x < 10 ? '0' : '') + x; };
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function gradeCls(g) { return 'g' + g; }
  function gradeTag(gIdx) { return '<span class="tag grade ' + gradeCls(gIdx) + '">' + GRADES[gIdx].id + '급</span>'; }
  function jobName(id) { return DATA.jobMap[id] ? DATA.jobMap[id].name : id; }
  function fmtStats(stats) {
    var out = [];
    DATA.statKeys.forEach(function (k) {
      if (stats[k]) out.push(DATA.statIcons[k] + DATA.statLabels[k] + ' +' + stats[k]);
    });
    if (stats.block) out.push('🛡️막기 +' + stats.block + '%');
    return out.join(' ');
  }
  function itemLine(it) {
    var extra = it.desc ? (' · ' + it.desc) : '';
    var el = it.element ? ' [' + ({ fire: '화염', ice: '냉기', holy: '신성' }[it.element] || it.element) + ' 속성]' : '';
    return fmtStats(it.stats || {}) + el + extra;
  }
  function quirkChip(qid, withTitle) {
    var q = DATA.quirkMap[qid]; if (!q) return '';
    var cls = q.cat === 'weakness' ? 'weak' : q.cat === 'specialty' ? 'spec' : '';
    return '<span class="quirk-chip ' + cls + '"' + (withTitle ? ' title="' + esc(q.desc) + '"' : '') + '>' + esc(q.name) + '</span>';
  }

  /* =========================================================
   * v1.1.0 연출 도우미 — 피해 숫자 · 베기 · 컷인 · 주사위 · 진동
   * ========================================================= */
  function themeBg(theme) { return (DATA.artThemes && DATA.artThemes[theme]) || 'bg_field'; }
  function expTheme(exp) { var d = DATA.dungeonMap[exp.dungeonId]; return d ? d.theme : 'field'; }
  function layerEl(id) { try { return document.getElementById(id); } catch (e) { return null; } }

  /* 카드에 걸어 두는 짧은 효과(흔들림·번쩍임·돌진) — 렌더할 때 남은 시간이 있으면 클래스를 붙입니다. */
  function fxKey(prefix, id) { return prefix + ':' + id; }
  function setFx(key, prop, cls, dur) {
    if (!App.ui) return;
    if (!App.ui.fx) App.ui.fx = {};
    var f = App.ui.fx[key] || (App.ui.fx[key] = {});
    f[prop] = { until: now() + (dur || 380), cls: cls };
  }
  function fxHas(key, prop, t) {
    var f = App.ui && App.ui.fx && App.ui.fx[key];
    return (f && f[prop] && f[prop].until > t) ? ' ' + f[prop].cls : '';
  }
  function resetFx() { if (App.ui) App.ui.fx = {}; }

  function spawnPop(text, x, y, cls) {
    var layer = layerEl('fx-layer'); if (!layer) return;
    try {
      var el = document.createElement('div');
      el.className = 'dmg-pop' + (cls ? ' ' + cls : '');
      el.textContent = text;
      el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(y) + 'px';
      layer.appendChild(el);
      setTimeout(function () { try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e) { } }, 1150);
    } catch (e) { }
  }
  function cardPoint(selector, ratio) {
    try {
      var el = document.querySelector(selector); if (!el) return null;
      var r = el.getBoundingClientRect();
      if (!r || (r.width === 0 && r.height === 0)) return null;
      return { x: r.left + r.width / 2, y: r.top + r.height * (ratio || 0.45) };
    } catch (e) { return null; }
  }
  function slashAt(pt, crit) {
    var layer = layerEl('fx-layer'); if (!layer || !pt) return;
    try {
      var el = document.createElement('div');
      el.className = 'slash-fx' + (crit ? ' crit' : '');
      el.style.left = Math.round(pt.x) + 'px'; el.style.top = Math.round(pt.y) + 'px';
      layer.appendChild(el);
      setTimeout(function () { try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e) { } }, 420);
    } catch (e) { }
  }

  var cutinTimer = null;
  function showCutin(big, sub, kind, ms) {
    var layer = layerEl('cutin-layer'); if (!layer) return;
    try {
      layer.innerHTML = '';
      var el = document.createElement('div');
      el.className = 'cutin ' + (kind || 'boss');
      el.innerHTML = '<div class="cutin-big">' + esc(big) + '</div>' + (sub ? '<div class="cutin-sub">' + esc(sub) + '</div>' : '');
      layer.appendChild(el);
      if (cutinTimer) clearTimeout(cutinTimer);
      cutinTimer = setTimeout(function () { try { layer.innerHTML = ''; } catch (e) { } }, ms || 1600);
    } catch (e) { }
  }

  var diceTimer = null, diceSpin = null;
  function clearDice() {
    if (diceSpin) { clearInterval(diceSpin); diceSpin = null; }
    if (diceTimer) { clearTimeout(diceTimer); diceTimer = null; }
    var layer = layerEl('dice-layer');
    if (layer) { layer.classList.remove('show'); layer.innerHTML = ''; }
  }
  /* 선택지 d20 굴림: 0.7~1.0초 회전 후 “탁!” 멈추며 결과를 강조 (2x 속도에서는 짧게) */
  function showDiceRoll(roll) {
    if (!roll) return;
    var layer = layerEl('dice-layer'); if (!layer) return;
    try {
      clearDice();
      layer.classList.add('show');
      var sp = speed();
      if (roll.auto) {
        layer.innerHTML = '<div class="dice-fx auto"><span>✓</span><span class="dice-label">자동 성공!</span></div>';
        sfx('diceStop');
        diceTimer = setTimeout(clearDice, Math.max(420, 700 / sp));
        return;
      }
      if (roll.refused) {
        layer.innerHTML = '<div class="dice-fx auto"><span>🤨</span><span class="dice-label">의심병 발동 — 거부!</span></div>';
        sfx('warn');
        diceTimer = setTimeout(clearDice, Math.max(520, 900 / sp));
        return;
      }
      var box = document.createElement('div');
      box.className = 'dice-fx';
      var num = document.createElement('span'); num.textContent = '?';
      var label = document.createElement('span'); label.className = 'dice-label'; label.textContent = '주사위 굴리는 중…';
      box.appendChild(num); box.appendChild(label); layer.appendChild(box);
      var spinMs = Math.max(320, Math.round(850 / sp));
      var t0 = now();
      sfx('dice');
      diceSpin = setInterval(function () {
        try {
          if (now() - t0 >= spinMs) {
            clearInterval(diceSpin); diceSpin = null;
            var r = roll.result;
            box.className = 'dice-fx ' + (r === 'great' ? 'great' : r === 'success' ? 'success' : 'fail');
            num.textContent = String(roll.d20);
            label.textContent = r === 'great' ? '대성공!' : r === 'success' ? ('성공! ' + roll.total + ' vs DC ' + roll.dc) : ('실패… ' + roll.total + ' vs DC ' + roll.dc);
            sfx('diceStop');
            if (r === 'great') { sfx('great'); vibrate([40, 30, 70]); }
            else if (roll.d20 === 1) { sfx('fail'); vibrate(80); }
            else sfx(r === 'success' ? 'tab' : 'fail');
            diceTimer = setTimeout(clearDice, Math.max(520, 1100 / sp));
          } else {
            num.textContent = String(1 + Math.floor(Math.random() * 20));
          }
        } catch (e) { clearDice(); }
      }, 55);
    } catch (e) { }
  }

  function findEnemyByLabel(exp, label) {
    if (!exp || !exp.battle) return null;
    var list = exp.battle.enemies;
    for (var i = 0; i < list.length; i++) if (list[i].label === label || list[i].name === label) return list[i];
    return null;
  }
  function findExpMember(exp, name) {
    if (!exp) return null;
    for (var i = 0; i < exp.members.length; i++) if (exp.members[i].name === name) return exp.members[i];
    return null;
  }
  function popOnEnemy(exp, en, text, cls) {
    if (!en) return null;
    var pt = cardPoint('.enemy-card[data-uid="' + en.uid + '"]', 0.42);
    if (pt) spawnPop(text, pt.x + (Math.random() * 20 - 10), pt.y, cls);
    return pt;
  }
  function popOnMember(exp, m, text, cls) {
    if (!m) return null;
    var pt = cardPoint('.p-card[data-id="' + m.id + '"]', 0.4);
    if (pt) spawnPop(text, pt.x + (Math.random() * 16 - 8), pt.y, cls);
    return pt;
  }

  /* 새로 쌓인 탐험 로그를 읽어 연출(타격·컷인·효과음·진동)을 발동합니다. */
  function processLogFx(exp, l) {
    if (!l || l.auto) return;
    var text = l.text || '';
    var m;
    // --- 컷인 배너 + 경고음 ---
    if (/보스전 —|보스 【/.test(text)) {
      var bn = (text.match(/【(.+?)】/) || text.match(/보스전 — (.+?)!/) || [])[1] || '보스';
      showCutin('WARNING!', '보스 출현 — ' + bn.replace(/이\(가\).*$/, ''), 'boss');
      sfx('boss'); vibrate([90, 50, 130]);
    } else if (/미믹이 모습을 드러냈다|미믹이다|미믹의 기습을 받았다|상자가 움직였다/.test(text)) {
      showCutin('기습!', '미믹이다!', 'mimic');
      sfx('mimic'); vibrate([60, 40, 100]);
    } else if (/증원을 불러들였다/.test(text)) {
      showCutin('증원!', '무리가 불려왔다!', 'reinforce');
      sfx('warn'); vibrate(50);
    } else if (/【암상인 조우】/.test(text)) {
      showCutin('수상한 그림자', '암상인 등장', 'dark');
      sfx('warn');
    } else if (/^조우! (고대의 리치|흑단 관의 영주|균열의 감시자|공허의 서기관|증기 장갑 경비 골렘|맹독 늪 세이렌|가시왕관 약탈자 그로크|알파 늑대)/.test(text)) {
      showCutin('ELITE!', '강적 출현', 'elite');
      sfx('warn'); vibrate(60);
    }

    // --- 망령 물리 면역 ---
    if ((m = text.match(/^👻 (.+?)의 .* 공격이 (.+?)에게 통하지 않는다/))) {
      var enI = findEnemyByLabel(exp, m[2]);
      if (enI) setFx(fxKey('e', enI.uid), 'shake', 'hit', 300);
      popOnEnemy(exp, enI, 'IMMUNE!', 'immune');
      sfx('immune');
      return;
    }

    if (exp.battle) {
      // --- 아군 공격 (치명타·속성 포함) ---
      if ((m = text.match(/^(?:💥 치명타! )?(.+?)이\(가\) (.+?)에게 (\d+)의 피해/))) {
        var crit = text.indexOf('치명타') >= 0;
        var elem = /속성\)/.test(text);
        var attacker = findExpMember(exp, m[1]);
        var tgt = findEnemyByLabel(exp, m[2]);
        if (attacker) setFx(fxKey('p', attacker.id), 'lunge', 'lunge', 320);
        if (tgt) {
          setFx(fxKey('e', tgt.uid), 'shake', crit ? 'crit-hit' : 'hit', crit ? 470 : 360);
          setFx(fxKey('e', tgt.uid), 'flash', 'flash', crit ? 470 : 340);
          var pt = popOnEnemy(exp, tgt, (crit ? '💥 ' : '') + m[3], crit ? 'crit' : (elem ? 'elem' : ''));
          if (crit) slashAt(pt, true);
          else if (elem) slashAt(pt, false);
        }
        sfx(crit ? 'crit' : 'hit');
        if (crit) vibrate(55);
        return;
      }
      // --- 적 공격 ---
      if ((m = text.match(/^(.+?)의 공격! (.+?)에게 (\d+)의 피해/))) {
        var enA = findEnemyByLabel(exp, m[1]);
        var victim = findExpMember(exp, m[2]);
        if (enA) setFx(fxKey('e', enA.uid), 'lunge', 'lunge', 320);
        if (victim) {
          setFx(fxKey('p', victim.id), 'shake', 'hit', 360);
          setFx(fxKey('p', victim.id), 'flash', 'flash', 340);
          popOnMember(exp, victim, '-' + m[3], 'hurt');
        }
        sfx('hit'); vibrate(25);
        return;
      }
      // --- 막아냈다 ---
      if ((m = text.match(/^🛡️ (.+?)이\(가\) (.+?)의 공격을 막아냈다\. \((\d+) 피해\)/))) {
        var vBlock = findExpMember(exp, m[1]);
        if (vBlock) {
          setFx(fxKey('p', vBlock.id), 'shake', 'hit', 320);
          setFx(fxKey('p', vBlock.id), 'flash', 'blocked', 340);
          popOnMember(exp, vBlock, '🛡️ 막기 -' + m[3], 'block');
        }
        sfx('block'); vibrate(20);
        return;
      }
      // --- 흘렸다 / 빗나갔다 ---
      if ((m = text.match(/^(.+?)이\(가\) (.+?)의 공격을 흘렸다/))) {
        var vDodge = findExpMember(exp, m[1]);
        if (vDodge) { popOnMember(exp, vDodge, '회피!', 'dodge'); }
        sfx('dodge');
        return;
      }
      if (/의 공격이 빗나갔다/.test(text)) { sfx('dodge'); return; }
    }

    // --- 회복 ---
    if ((m = text.match(/^🧪 (.+?)이\(가\) .*\(\+(\d+) HP\)/))) {
      var vHeal = findExpMember(exp, m[1]);
      if (vHeal) { popOnMember(exp, vHeal, '+' + m[2], 'heal'); }
      sfx('heal');
      return;
    }
    if (/전투 승리!/.test(text)) { sfx('victory'); return; }
    if (/적들이 모두 달아났다/.test(text)) { sfx('dodge'); return; }
    if (/^⚔️ .+을\(를\) 쓰러뜨렸다/.test(text)) { sfx('crit'); vibrate(40); return; }
    if ((m = text.match(/^💀 (.+?)이\(가\) .*(쓰러졌다|독에|출혈로|추격 피해로)/))) {
      var vDown = findExpMember(exp, m[1]);
      if (vDown) setFx(fxKey('p', vDown.id), 'shake', 'hit', 420);
      sfx('defeat'); vibrate([50, 40, 70]);
      return;
    }
    if (/획득|챙겼다|G를 얻었다|상자에서/.test(text)) { sfx(/장비|발견/.test(text) ? 'loot' : 'coin'); return; }
    if (/승급 완료|전직:/.test(text)) { sfx('levelup'); return; }
  }

  function scanFx() {
    var exp = App.state && App.state.expedition;
    var ui = App.ui;
    if (!exp || !ui) return;
    if (!ui.fx) ui.fx = {};
    var log = exp.log || [];
    if (ui.logExpRef !== exp) {
      ui.logExpRef = exp;
      ui.logSeen = (log.length >= 2 && /^목표:/.test(log[1].text || '')) ? 2 : log.length;
      ui.logLastRef = log[log.length - 1] || null;
      return;
    }
    if (ui.logSeen > log.length || (ui.logSeen > 0 && log[ui.logSeen - 1] !== ui.logLastRef)) {
      var idx = ui.logLastRef ? log.indexOf(ui.logLastRef) : -1;
      ui.logSeen = idx >= 0 ? idx + 1 : Math.max(0, log.length - 40);
    }
    if (ui.screen !== 'expedition') {
      ui.logSeen = log.length;
      ui.logLastRef = log[log.length - 1] || null;
      return;
    }
    for (var i = ui.logSeen; i < log.length; i++) {
      try { processLogFx(exp, log[i]); } catch (e) { /* 연출 오류는 게임을 막지 않습니다 */ }
    }
    ui.logSeen = log.length;
    ui.logLastRef = log[log.length - 1] || null;
  }

  function toast(msg) {
    if (!msg) return;
    App.ui.toast = msg; App.ui.toastUntil = now() + 2600;
    var t = document.getElementById('toast');
    if (t) { t.textContent = msg; t.classList.add('show'); }
  }

  function save() {
    try { if (LS) LS.setItem(SAVE_KEY, JSON.stringify(App.state)); } catch (e) { /* 저장 실패는 조용히 넘어감 */ }
  }

  /* =========================================================
   * 초기화 · 메인 루프
   * ========================================================= */
  function init() {
    var t = now();
    loadSpeed();
    loadBystanderAuto();
    try { var a0 = au(); if (a0 && a0.loadSettings) a0.loadSettings(); } catch (e) { }
    var raw = null;
    try { raw = LS ? LS.getItem(SAVE_KEY) : null; } catch (e) { raw = null; }
    var state = null;
    if (raw) { try { state = JSON.parse(raw); if (!state || state.v !== 1) state = null; } catch (e) { state = null; } }
    var seed = ((t >>> 0) ^ (raw ? raw.length * 2654435761 : 0) ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
    App.eng = E.createEngine(DATA, { seed: seed, now: function () { return now(); } });
    if (!state) {
      state = App.eng.newState(t);
    } else {
      // 앱을 꺼 둔 방치 시간 동안의 원정 진행 반영
      App.eng.advance(state, t);
      save();
    }
    App.state = state;
    App.ui = {
      screen: state.flags.introSeen ? 'title' : 'intro',
      tab: 'tavern', shopTab: 'always',
      modal: null, recordId: null, recordFilter: 'novel',
      logFilter: 'live', assign: null,
      seenResult: null,
      resultOpen: false,
      confirmReset: false, lastHubRender: 0, hpPrev: {}, downPrev: {}, toast: '', toastUntil: 0,
      fx: {}, logExpRef: null, logSeen: 0, logLastRef: null, tabAnimUntil: 0, bgmTrack: null
    };
    if (App.timer) { clearInterval(App.timer); App.timer = null; }
    if (!window.__LPF_NO_AUTOSTART) App.timer = setInterval(loop, 600);
    toastElHide();
    render();
  }

  function toastElHide() {
    var t = document.getElementById('toast');
    if (t) { t.classList.remove('show'); }
  }

  function loop() {
    if (!App.state || !App.eng) return;
    var t = now();
    var ui = App.ui;
    if (App.state.expedition) {
      App.eng.tick(App.state, t, { bystanderAuto: bystanderAutoOn() });
      try { scanFx(); } catch (e) { }
    }
    if (ui.toastUntil && t > ui.toastUntil) { ui.toast = ''; ui.toastUntil = 0; toastElHide(); }
    // 결과 팝업
    if (checkResultPopup()) {
      if (ui.screen === 'expedition') ui.screen = 'hub';
      render();
      return;
    }
    if (ui.screen === 'expedition') {
      if (!App.state.expedition) { ui.screen = 'hub'; render(); return; }
      render();
    } else if (ui.screen === 'hub' && App.state.expedition && !ui.modal && !ui.resultOpen) {
      if (t - ui.lastHubRender > 1400) render();
    }
  }

  function checkResultPopup() {
    var s = App.state, ui = App.ui;
    if (!s.expedition && s.lastResult && ui.seenResult !== s.lastResult.recordId && ui.screen !== 'intro' && ui.screen !== 'title') {
      ui.resultOpen = true;
      return true;
    }
    return false;
  }

  /* =========================================================
   * 렌더
   * ========================================================= */
  function render() {
    var root = document.getElementById('app');
    if (!root) return;
    var ui = App.ui, s = App.state;
    // 화면에 맞는 BGM (거점·타이틀: 선술집 / 탐험: 던전)
    var track = (ui.screen === 'expedition' && s.expedition) ? 'dungeon' : ((ui.screen === 'hub' || ui.screen === 'title') ? 'tavern' : null);
    if (track !== ui.bgmTrack) {
      ui.bgmTrack = track;
      try { var a = au(); if (a && a.playBgm) a.playBgm(track); } catch (e) { }
    }
    var html = '';
    if (ui.screen === 'intro') html = renderIntro();
    else if (ui.screen === 'title') html = renderTitle();
    else if (ui.screen === 'expedition' && s.expedition) html = renderExpedition();
    else html = renderHub();
    root.innerHTML = html;
    if (ui.resultOpen || ui.modal) root.innerHTML += renderModal();
    // 탐험 로그 자동 스크롤
    var logEl = document.getElementById('exp-log');
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
  }

  function soundToggleButtons() {
    var a = au();
    var bgmOn = a && a.isBgmOn ? a.isBgmOn() : true;
    var sfxOn = a && a.isSfxOn ? a.isSfxOn() : true;
    return '<button class="btn small gray snd-btn' + (bgmOn ? '' : ' off') + '" data-act="toggle-bgm" title="배경음악 켜기/끄기">🎵</button>' +
      '<button class="btn small gray snd-btn' + (sfxOn ? '' : ' off') + '" data-act="toggle-sfx" title="효과음 켜기/끄기">🔊</button>';
  }

  function renderIntro() {
    var lines = DATA.intro.map(function (l) { return '<p class="intro-line">' + esc(l) + '</p>'; }).join('');
    return '<div class="intro-screen"><div class="intro-lines">' + lines + '</div>' +
      '<div class="intro-actions"><button class="btn" data-act="intro-next">터치하여 계속 ▸</button></div></div>';
  }
  function renderTitle() {
    var s = st();
    var foot = s.expedition ? ('원정 진행 중 — ' + esc(s.expedition.quest.title)) : (s.members.length + '명의 파티원 · ' + fmt(s.gold) + 'G');
    var emblem = (DATA.artSpecial && DATA.artSpecial.emblem) || 'j_wanderer';
    return '<div class="title-screen" data-act="title-start">' +
      '<div style="position:absolute;top:14px;right:14px;display:flex;gap:6px;z-index:2">' + soundToggleButtons() + '</div>' +
      '<div class="title-emblem"><img src="' + art(emblem) + '" alt=""></div>' +
      '<div class="title-logo">리틀 포켓 판타지</div>' +
      '<div class="title-sub">AFK 방치형 × 캐릭터 카드 × 라이트 TRPG</div>' +
      '<div class="tap-start">' + esc(DATA.titleTap) + '</div>' +
      '<div class="title-foot">v' + esc(DATA.app.version) + ' · ' + foot + '</div>' +
      '</div>';
  }

  /* ---------- 허브 ---------- */
  function renderHub() {
    var s = st(), ui = App.ui;
    ui.lastHubRender = now();
    var tabs = [
      { id: 'tavern', ico: '🍺', name: '선술집' },
      { id: 'shop', ico: '🏪', name: '상점' },
      { id: 'craft', ico: '🔨', name: '제작소' },
      { id: 'party', ico: '🎒', name: '파티·배낭' }
    ];
    var h = '<div class="hub">';
    h += '<div class="hub-header"><div class="h-title">🍺 리틀 포켓 판타지</div>' +
      '<span class="pill">💰 ' + fmt(s.gold) + ' G</span>' + soundToggleButtons() + '</div>';
    if (s.expedition) {
      var exp = s.expedition;
      var nextTxt = '';
      if (exp.phase === 'move') nextTxt = '이동까지 ' + fmtMMSS(exp.nextAt - now());
      else if (exp.phase === 'choice') nextTxt = '선택 대기 중!';
      else if (exp.phase === 'battle') nextTxt = '전투 중';
      h += '<div class="hub-banner"><span class="grow">⚔️ 원정 진행 중 — ' + esc(exp.quest.title) + ' (' + nextTxt + ')</span>' +
        '<button class="btn small" data-act="back-to-exp">탐험 화면으로</button></div>';
    }
    h += '<div class="hub-body' + (ui.tabAnimUntil && ui.tabAnimUntil > now() ? ' tab-anim' : '') + '">';
    if (ui.tab === 'tavern') h += renderTavern();
    else if (ui.tab === 'shop') h += renderShop();
    else if (ui.tab === 'craft') h += renderCraft();
    else h += renderParty();
    h += '</div>';
    h += '<div class="tabs">' + tabs.map(function (t) {
      return '<button class="' + (ui.tab === t.id ? 'on' : '') + '" data-act="tab" data-id="' + t.id + '"><span class="ico">' + t.ico + '</span>' + t.name + '</button>';
    }).join('') + '</div></div>';
    return h;
  }

  function questCard(q) {
    var s = st();
    var tierName = DATA.tierNames[q.tier] || ('T' + q.tier);
    return '<div class="quest-card">' +
      '<div class="q-title">' + esc(q.title) + ' <span class="tag">' + esc(q.type) + '</span> <span class="tag tier">' + tierName + '</span> <span class="tag risk">위험도 ' + '★'.repeat(q.risk) + '</span></div>' +
      '<div class="q-desc">' + esc(q.desc) + '</div>' +
      '<div class="q-meta"><span>📍 ' + esc(DATA.dungeonMap[q.dungeonId].name) + '</span><span>🎯 ' + esc(q.objective.label) + (q.objective.count > 1 ? ' ×' + q.objective.count : '') + '</span></div>' +
      '<div class="q-meta">🔎 유리 직종: ' + esc(q.hint) + '</div>' +
      '<div class="q-reward">🎁 ' + esc(q.rewardText) + '</div>' +
      '<div class="q-actions"><button class="btn small green" data-act="accept-quest" data-id="' + q.id + '">승인하고 출발 ▶</button>' +
      (s.party.length === 0 ? '<span class="muted">파티를 먼저 편성해야 합니다</span>' : '') + '</div></div>';
  }

  function renderTavern() {
    var s = st(), e = eng(), ui = App.ui;
    var h = '';
    // 보드 갱신 카운트다운
    var nextHour = (Math.floor(now() / 3600000) + 1) * 3600000;
    h += '<div class="panel"><h2>📋 의뢰 게시판 <span class="muted">갱신까지 ' + fmtMMSS(nextHour - now()) + '</span></h2>';
    var qs = e.boardQuests(s);
    h += qs.map(questCard).join('') || '<p class="muted">게시판이 비어 있습니다.</p>';
    // 승급 의뢰서
    var offers = e.promotionOffers(s);
    offers.forEach(function (o) {
      var inParty = s.party.indexOf(o.memberId) >= 0;
      h += '<div class="quest-card promo"><div class="q-title">🎖️ 승급 의뢰서 — ' + esc(o.member.name) + ' (' + GRADES[o.fromIdx].id + ' → ' + GRADES[o.toIdx].id + ')</div>' +
        '<div class="q-desc">누적 완주 ' + o.need + '회 달성! 승급전 루트를 골라 승인하세요. 핵심 목표만 달성하고 귀환해도 승급이 인정됩니다.</div>' +
        '<div class="q-actions">';
      ['subdue', 'gather', 'investigate'].forEach(function (rid) {
        var r = DATA.promoRoutes[rid];
        h += '<button class="btn small blue" data-act="accept-promo" data-id="' + o.memberId + '" data-route="' + rid + '"' + (inParty ? '' : ' disabled') + '>' + r.icon + ' ' + esc(r.name.replace(/^[①②③]\s*/, '')) + '</button>';
      });
      h += '</div>' + (inParty ? '' : '<div class="muted">※ 승급 대상 파티원을 파티에 편성해야 승인할 수 있습니다.</div>') + '</div>';
    });
    h += '</div>';

    // 모집서
    h += '<div class="panel"><h2>📜 모집서 <span class="muted">목록 갱신까지 ' + fmtMMSS(nextHour - now()) + '</span>' +
      '<button class="btn small gray" data-act="recruit-refresh" style="margin-left:auto">🔄 ' + DATA.recruitCostRefresh + 'G 새로고침</button></h2>';
    if (!s.recruit.candidates.length) h += '<p class="muted">지금은 고용할 수 있는 파티원이 없습니다. 시간이 지나면 새 모집서가 올라옵니다.</p>';
    s.recruit.candidates.forEach(function (c) {
      var job = DATA.jobMap[c.jobId];
      var afford = s.gold >= c.price;
      h += '<div class="recruit-card">' +
        '<img class="art-thumb" src="' + art(c.art) + '" alt="">' +
        '<div class="grow"><div class="rc-name">' + esc(c.name) + ' ' + gradeTag(c.gradeIdx) + ' <span class="tag ' + job.role + '">' + esc(job.name) + '</span></div>' +
        '<div class="rc-sub">' + esc(job.trait) + '</div>' +
        '<div class="quirk-chips">' + c.quirks.map(function (q) { return quirkChip(q, true); }).join('') + '</div></div>' +
        '<div class="right"><div style="font-weight:900">' + fmt(c.price) + 'G</div>' +
        '<button class="btn small green" data-act="hire" data-id="' + c.id + '"' + (afford ? '' : ' disabled') + '>고용</button></div></div>';
    });
    h += '</div>';

    // 파티 편성
    h += '<div class="panel"><h2>🛡️ 파티 편성 <span class="muted">최대 4명 · 리더의 판단 성향이 기본 방침</span></h2>';
    h += '<div class="party-slots">';
    for (var i = 0; i < 4; i++) {
      var pid = s.party[i];
      var m = pid ? e.findMember(s, pid) : null;
      if (m) {
        var job = DATA.jobMap[m.jobId];
        h += '<div class="slot-card filled"><img class="art-thumb round" src="' + art(job.art) + '" alt="">' +
          '<b>' + esc(m.name) + '</b><span>' + esc(job.name) + ' ' + GRADES[m.gradeIdx].id + '</span>' +
          (s.leaderId === m.id ? '<span class="tag tier">👑 리더</span>' : '<button class="btn small ghost" data-act="set-leader" data-id="' + m.id + '">리더 지정</button>') + '</div>';
      } else {
        h += '<div class="slot-card">빈 자리</div>';
      }
    }
    h += '</div><hr class="sep">';
    s.members.forEach(function (m) {
      var job = DATA.jobMap[m.jobId];
      var inP = s.party.indexOf(m.id) >= 0;
      h += '<div class="roster-item">' +
        '<img class="art-thumb round" src="' + art(job.art) + '" alt="">' +
        '<div class="grow"><b>' + esc(m.name) + '</b> ' + gradeTag(m.gradeIdx) + ' ' + esc(job.name) +
        '<div class="muted">완주 ' + m.completions + (DATA.promotionNeed[m.gradeIdx] ? '/' + DATA.promotionNeed[m.gradeIdx] : '') + '회 · ' + m.quirks.map(function (q) { return (DATA.quirkMap[q] || {}).name || q; }).join(', ') + '</div></div>' +
        (inP ? '<button class="btn small' + '" data-act="toggle-party" data-id="' + m.id + '">빼기</button>' : '<button class="btn small green" data-act="toggle-party" data-id="' + m.id + '">넣기</button>') +
        '</div>';
    });
    h += '</div>';

    h += '<div class="panel"><h2>📖 지난 원정 기록 <span class="muted">' + s.records.length + '건</span>' +
      '<button class="btn small blue" style="margin-left:auto" data-act="open-records">열기</button></h2>' +
      '<p class="muted">완료된 원정의 모험 일지 · 탐사 연대기를 언제든 다시 읽을 수 있습니다.</p></div>';
    return h;
  }

  function shopItemCard(it, canBuy) {
    var s = st();
    var afford = s.gold >= it.price;
    return '<div class="shop-item"><div class="si-name">' + esc(it.name) + (it.gradeIdx > 0 ? ' <span class="tag grade ' + gradeCls(it.gradeIdx) + '">' + GRADES[it.gradeIdx].id + '</span>' : '') + '</div>' +
      '<div class="si-stats">' + esc(itemLine(it)) + '</div>' +
      '<div class="row"><span class="grow" style="font-weight:900">' + fmt(it.price) + ' G</span>' +
      '<button class="btn small green" data-act="shop-buy" data-id="' + it.id + '"' + (afford ? '' : ' disabled') + '>구매</button></div></div>';
  }

  function renderShop() {
    var s = st(), e = eng(), ui = App.ui;
    var list = e.shopList(s);
    var nextHour = (Math.floor(now() / 3600000) + 1) * 3600000;
    var h = '<div class="subtabs">' +
      '<button class="' + (ui.shopTab === 'always' ? 'on' : '') + '" data-act="subt" data-id="always">상시 판매</button>' +
      '<button class="' + (ui.shopTab === 'rare' ? 'on' : '') + '" data-act="subt" data-id="rare">희귀 장비</button>' +
      '<button class="' + (ui.shopTab === 'sell' ? 'on' : '') + '" data-act="subt" data-id="sell">판매</button></div>';
    if (ui.shopTab === 'always') {
      h += '<div class="panel" style="border-top-left-radius:0"><h2>🧪 기본 소모품 · 기초 장비</h2><p class="muted">기본 소모품과 기초 장비(F·E급)는 항상 판매합니다.</p><div class="shop-grid">' +
        list.always.map(function (it) { return shopItemCard(it, true); }).join('') + '</div></div>';
    } else if (ui.shopTab === 'rare') {
      h += '<div class="panel" style="border-top-left-radius:0"><h2>✨ 희귀 장비 <span class="muted">갱신까지 ' + fmtMMSS(nextHour - now()) + '</span></h2>' +
        '<p class="muted">희귀 장비만 시간마다 진열이 바뀝니다.</p><div class="shop-grid">' +
        list.rare.map(function (it) { return shopItemCard(it, true); }).join('') + '</div></div>';
    } else {
      h += '<div class="panel" style="border-top-left-radius:0"><h2>💰 판매 <span class="muted">골드 회수 전용</span></h2>' +
        '<p class="muted">판매는 골드 회수 전용입니다. (재료가 필요한 장비는 제작소에서 분해하세요.)</p>';
      h += '<h3>🎒 공용 배낭의 물건</h3>';
      if (!s.bag.length) h += '<p class="muted">팔 수 있는 물건이 없습니다.</p>';
      s.bag.forEach(function (b) {
        var it = DATA.itemMap[b.itemId];
        h += '<div class="bag-row"><span class="grow"><b>' + esc(it.name) + '</b> ×' + b.count + ' <span class="muted">' + esc(DATA.itemMap[b.itemId].desc || '') + '</span></span>' +
          '<button class="btn small" data-act="sell-bag" data-id="' + b.itemId + '">' + fmt(it.sell) + 'G에 팔기</button></div>';
      });
      h += '<h3>⚔️ 보관 중인 장비 <span class="muted">(장착 중인 장비는 제외)</span></h3>';
      var sellGearList = s.gear.filter(function (g) { return !e.isEquipped(s, g.uid); });
      if (!sellGearList.length) h += '<p class="muted">팔 수 있는 장비가 없습니다.</p>';
      sellGearList.forEach(function (g) {
        var it = DATA.itemMap[g.itemId];
        var price = it.sell + (g.quality === 'superior' ? Math.round(it.sell * 0.3) : 0);
        h += '<div class="bag-row"><span class="grow"><b>' + esc(it.name) + '</b>' + (g.quality === 'superior' ? ' <span class="tag tier">상급</span>' : '') + ' <span class="muted">' + esc(itemLine(it)) + (g.bonus ? ' · ' + esc(g.bonus.label) : '') + '</span></span>' +
          '<button class="btn small" data-act="sell-gear" data-id="' + g.uid + '">' + fmt(price) + 'G에 팔기</button></div>';
      });
      h += '</div>';
    }
    return h;
  }

  function renderCraft() {
    var s = st(), e = eng();
    var h = '<div class="panel"><h2>🔨 제작소</h2>' +
      '<div class="craft-discount">제작은 <b>100% 성공</b>. <b>대장장이</b>(장비) · <b>연금술사</b>(소모품)를 보유하면 등급에 따라 비용 할인과 대성공 확률이 오릅니다. 대성공[상급] 시 종류에 맞는 랜덤 부가 옵션 1종이 붙습니다.</div>';
    // 전문가 정보
    ['blacksmith', 'alchemist'].forEach(function (jid) {
      var best = null;
      s.members.forEach(function (m) { if (m.jobId === jid && (!best || m.gradeIdx > best.gradeIdx)) best = m; });
      if (best) {
        h += '<div class="muted">✔ ' + DATA.jobMap[jid].name + ' 보유: <b>' + esc(best.name) + ' ' + GRADES[best.gradeIdx].id + '급</b> — 비용 ' + DATA.craftDiscount[best.gradeIdx] + '% 할인 · 대성공 ' + DATA.greatSuccessChance[best.gradeIdx] + '%</div>';
      } else {
        h += '<div class="muted">✖ ' + DATA.jobMap[jid].name + ' 미보유 — 할인 없음 · 대성공 3%</div>';
      }
    });
    h += '</div>';
    h += '<div class="panel"><h2>📜 제작서</h2>';
    DATA.recipes.forEach(function (r) {
      var cost = e.craftCost(s, r);
      var out = DATA.itemMap[r.out];
      var matsHtml = '';
      var lack = false;
      for (var mid in r.mats) {
        var have = e.bagCount(s, mid);
        var need = r.mats[mid];
        if (have < need) lack = true;
        matsHtml += '<span class="mat-chip' + (have < need ? ' lack' : '') + '">' + esc(DATA.itemMap[mid].name) + ' ' + have + '/' + need + '</span>';
      }
      var canGold = s.gold >= cost.gold;
      var ok = !lack && canGold;
      h += '<div class="recipe-item"><div class="row"><b class="grow">' + esc(r.name) + (['weapon', 'armor', 'accessory'].indexOf(out.kind) >= 0 ? ' <span class="tag grade ' + gradeCls(out.gradeIdx) + '">' + GRADES[out.gradeIdx].id + '</span>' : '') + '</b>' +
        '<span class="muted">' + (r.kind === 'smith' ? '대장장이' : '연금술사') + '</span></div>' +
        '<div class="muted">' + esc(itemLine(out)) + '</div>' +
        '<div class="mat-row">' + matsHtml + '</div>' +
        '<div class="row"><span class="grow" style="font-size:11px">💰 ' + fmt(cost.gold) + 'G' + (cost.discount ? ' <span class="muted">(원가 ' + r.gold + 'G · ' + cost.discount + '% 할인)</span>' : '') + ' · ✨대성공 ' + cost.greatChance + '%</span>' +
        '<button class="btn small green" data-act="craft" data-id="' + r.id + '"' + (ok ? '' : ' disabled') + '>제작</button></div></div>';
    });
    h += '</div>';

    // 분해
    h += '<div class="panel"><h2>🧩 분해 <span class="muted">제작 재료 소량 회수 전용</span></h2><p class="muted">분해는 골드를 돌려주지 않습니다. 재료만 소량 회수합니다.</p>';
    var disGearList = s.gear.filter(function (g) { return !e.isEquipped(s, g.uid); });
    if (!disGearList.length) h += '<p class="muted">분해할 장비가 없습니다. (장착 중인 장비 제외)</p>';
    disGearList.forEach(function (g) {
      var it = DATA.itemMap[g.itemId];
      h += '<div class="bag-row"><span class="grow"><b>' + esc(it.name) + '</b>' + (g.quality === 'superior' ? ' <span class="tag tier">상급</span>' : '') + ' <span class="muted">' + esc(itemLine(it)) + '</span></span>' +
        '<button class="btn small gray" data-act="disassemble" data-id="' + g.uid + '">분해</button></div>';
    });
    h += '</div>';

    // 배낭 확장
    h += '<div class="panel"><h2>🎒 공용 배낭 확장</h2><p class="muted">현재 ' + s.backpackCap + '칸 (' + e.bagSlotsUsed(s) + '/' + s.backpackCap + ' 사용 · 장착 장비 제외)</p>' +
      (s.backpackUpgraded ? '<p class="muted">이미 30칸으로 확장했습니다.</p>' : '<button class="btn small blue" data-act="upgrade-backpack"' + (s.gold >= 500 ? '' : ' disabled') + '>500G로 30칸 확장</button>') + '</div>';
    return h;
  }

  function gearOptions(state, member, curUid) {
    var s = state;
    var out = '<option value="none">— 비어 있음 —</option>';
    s.gear.forEach(function (g) {
      var it = DATA.itemMap[g.itemId];
      var slot = it.kind;
      var e = null;
      // 현재 이 파티원의 해당 슬롯에 맞는 것만
      var wantSlots = [];
      if (slot === 'weapon') wantSlots = ['weapon'];
      out += '';
      return;
    });
    return out;
  }

  function renderParty() {
    var s = st(), e = eng();
    var h = '';
    // 파티원 카드
    s.members.forEach(function (m) {
      var job = DATA.jobMap[m.jobId];
      var eff = e.effectiveStats(s, m);
      var inParty = s.party.indexOf(m.id) >= 0;
      var slots = e.memberSlots(m);
      h += '<div class="member-card" data-member="' + m.id + '">' +
        '<div class="m-head"><img class="art-thumb big" src="' + art(job.art) + '" alt="">' +
        '<div class="grow"><div class="m-name">' + esc(m.name) + ' ' + gradeTag(m.gradeIdx) + ' <span class="tag ' + job.role + '">' + esc(job.name) + '</span>' +
        (s.leaderId === m.id ? ' <span class="tag tier">👑 리더</span>' : '') + (inParty ? '' : ' <span class="tag">대기</span>') + '</div>' +
        '<div class="m-sub">' + esc(job.trait) + '</div>' +
        '<div class="m-sub">성향 ' + esc(job.tendency) + ' · 완주 ' + m.completions + (DATA.promotionNeed[m.gradeIdx] ? '/' + DATA.promotionNeed[m.gradeIdx] : '') + '회</div>' +
        '<div class="quirk-chips">' + m.quirks.map(function (q) { return quirkChip(q, true); }).join('') + '</div></div></div>' +
        '<div class="stat-grid">' + DATA.statKeys.map(function (k) {
          var base = m.base[k], val = eff.stats[k];
          var diff = val - base;
          return '<div class="stat-box">' + DATA.statIcons[k] + ' ' + DATA.statLabels[k] + '<b>' + val + (diff ? '<small style="font-size:9px;color:' + (diff > 0 ? '#2d7a3a' : '#a54a40') + '"> ' + (diff > 0 ? '+' : '') + diff + '</small>' : '') + '</b></div>';
        }).join('') + '</div>';

      // 장비 3슬롯
      h += '<div class="equip-row">';
      ['weapon', 'armor', 'accessory'].forEach(function (slot) {
        var label = { weapon: '무기', armor: '방어구', accessory: '장신구' }[slot];
        var uid = m.equip[slot];
        var g = e.findGear(s, uid);
        var it = g ? DATA.itemMap[g.itemId] : null;
        var cur = g ? g.uid : 'none';
        var opts = '<option value="none"' + (cur === 'none' ? ' selected' : '') + '>— 비어 있음 —</option>';
        s.gear.forEach(function (gg) {
          var itt = DATA.itemMap[gg.itemId];
          if (itt.kind !== slot) return;
          var eqUid = null;
          s.members.forEach(function (mm) { ['weapon', 'armor', 'accessory'].forEach(function (sl) { if (mm.equip[sl] === gg.uid) eqUid = mm.id; }); });
          if (eqUid && eqUid !== m.id) return; // 다른 파티원이 장착 중
          opts += '<option value="' + gg.uid + '"' + (gg.uid === cur ? ' selected' : '') + '>' + esc(itt.name) + (gg.quality === 'superior' ? ' [상급]' : '') + ' (' + GRADES[itt.gradeIdx].id + ')</option>';
        });
        h += '<div class="equip-slot"><div class="es-label">' + label + '</div>' +
          (it ? '<div class="es-name">' + esc(it.name) + (g.quality === 'superior' ? ' <span class="tag tier">상급</span>' : '') + '</div><div class="es-stats">' + esc(itemLine(it)) + (g.bonus ? ' · ' + esc(g.bonus.label) : '') + '</div>' : '<div class="es-name muted">비어 있음</div>') +
          '<select class="mini" data-act="equip-select" data-member="' + m.id + '" data-slot="' + slot + '">' + opts + '</select></div>';
      });
      h += '</div>';

      // 개인 소모품 슬롯
      var bagConsumables = s.bag.filter(function (b) { return DATA.itemMap[b.itemId].kind === 'consumable'; });
      h += '<div class="muted" style="margin-top:6px">🎒 개인 소모품 슬롯 ' + slots + '칸 <span style="font-weight:500">(자기 칸의 소모품은 의심병 없이 바로 사용)</span></div><div class="pc-slots">';
      for (var si = 0; si < slots; si++) {
        var cid = m.consumables[si];
        if (cid) {
          h += '<div class="pc-slot filled">' + esc(DATA.itemMap[cid].name) + ' <button class="btn small ghost" data-act="unassign-cons" data-member="' + m.id + '" data-slot="' + si + '">✕</button></div>';
        } else {
          var copts = '<option value="">— 빈 칸 —</option>' + bagConsumables.map(function (b) {
            return '<option value="' + b.itemId + '">' + esc(DATA.itemMap[b.itemId].name) + ' ×' + b.count + '</option>';
          }).join('');
          h += '<div class="pc-slot"><select class="mini" data-act="assign-cons" data-member="' + m.id + '" data-slot="' + si + '">' + copts + '</select></div>';
        }
      }
      h += '</div></div>';
    });

    // 공용 배낭
    var freeGearList = s.gear.filter(function (g) { return !e.isEquipped(s, g.uid); });
    var usedSlots = e.bagSlotsUsed(s);
    h += '<div class="panel"><h2>🎒 공용 배낭 <span class="muted">' + usedSlots + '/' + s.backpackCap + '칸</span></h2>' +
      '<div class="cap-bar"><i style="width:' + Math.min(100, Math.round(usedSlots / s.backpackCap * 100)) + '%"></i></div>';
    if (!freeGearList.length && !s.bag.length) h += '<p class="muted">배낭이 비어 있습니다.</p>';
    freeGearList.forEach(function (g) {
      var it = DATA.itemMap[g.itemId];
      h += '<div class="bag-row"><span class="grow"><b>' + esc(it.name) + '</b>' + (g.quality === 'superior' ? ' <span class="tag tier">상급</span>' : '') + ' <span class="muted">' + esc(itemLine(it)) + (g.bonus ? ' · ' + esc(g.bonus.label) : '') + '</span></span>' +
        '<span class="tag">' + ({ weapon: '무기', armor: '방어구', accessory: '장신구' }[it.kind] || '') + '</span></div>';
    });
    s.bag.forEach(function (b) {
      var it = DATA.itemMap[b.itemId];
      h += '<div class="bag-row"><span class="grow"><b>' + esc(it.name) + '</b> ×' + b.count + ' <span class="muted">' + esc(it.desc || itemLine(it)) + '</span></span>' +
        '<span class="tag">' + (it.kind === 'consumable' ? '소모품' : '재료') + '</span></div>';
    });
    h += '</div>';

    // 도감
    h += '<div class="panel"><h2>📚 도감</h2>' +
      '<details class="codex"><summary>직종 45종</summary>' + DATA.jobs.map(function (j) {
        return '<div class="codex-row"><b>' + esc(j.name) + '</b> <span class="tag ' + j.role + '">' + ({ combat: '전투', noncombat: '비전투', wanderer: '무직', advanced: '방랑자 전직' }[j.role]) + '</span> — ' + esc(j.trait) + '</div>';
      }).join('') + '</details>' +
      '<details class="codex"><summary>기질 81종</summary>';
    Object.keys(DATA.quirkCats).forEach(function (cat) {
      h += '<div style="font-weight:900;margin:6px 0 2px">' + DATA.quirkCats[cat] + '</div>';
      DATA.quirks.filter(function (q) { return q.cat === cat; }).forEach(function (q) {
        h += '<div class="codex-row"><b>' + esc(q.name) + '</b> <span class="muted">(' + esc(q.type) + ')</span><br>' + esc(q.desc) + '</div>';
      });
    });
    h += '</details></div>';

    h += '<div class="panel"><h2>⚙️ 설정 · 저장</h2>' +
      '<div class="row wrap" style="margin-bottom:6px;gap:6px">' +
      '<button class="btn small gray snd-btn' + (au() && au().isBgmOn && !au().isBgmOn() ? ' off' : '') + '" data-act="toggle-bgm">🎵 BGM ' + (au() && au().isBgmOn && !au().isBgmOn() ? 'OFF' : 'ON') + '</button>' +
      '<button class="btn small gray snd-btn' + (au() && au().isSfxOn && !au().isSfxOn() ? ' off' : '') + '" data-act="toggle-sfx">🔊 효과음 ' + (au() && au().isSfxOn && !au().isSfxOn() ? 'OFF' : 'ON') + '</button>' +
      '<button class="btn small gray speed-btn' + (speed() === 2 ? ' on' : '') + '" data-act="speed">⏩ 전투 속도 ' + speed() + 'x</button></div>' +
      '<p class="muted">진행 상황은 기기 안에만 자동 저장됩니다. (인터넷 권한 없음)</p>' +
      '<button class="btn small red" data-act="reset-save">' + (App.ui.confirmReset ? '정말 처음부터 다시 시작하기' : '저장 초기화 (처음부터)') + '</button></div>';
    return h;
  }

  /* ---------- 모달 (기록 · 결과) ---------- */
  function renderModal() {
    var s = st(), ui = App.ui;
    if (ui.resultOpen && s.lastResult) return renderResultModal(s.lastResult);
    if (ui.modal === 'records') {
      var h = '<div class="modal-back" data-act="modal-back"><div class="modal" data-stop="1">' +
        '<h2>📖 지난 원정 기록</h2>';
      if (!s.records.length) h += '<p class="muted">아직 기록이 없습니다.</p>';
      s.records.forEach(function (r) {
        h += '<div class="record-item"><div class="row"><b class="grow">' + esc(r.questTitle) + '</b><span>' + esc(r.resultLabel) + '</span></div>' +
          '<div class="muted">' + fmtDate(r.endedAt) + ' · ' + esc(r.dungeon) + ' · ' + r.durationMin + '분 · 골드 +' + fmt(r.gold) + 'G · 파티: ' + esc(r.members.join(', ')) + '</div>' +
          '<div style="margin-top:5px"><button class="btn small blue" data-act="open-record" data-id="' + r.id + '">모험 일지 읽기</button></div></div>';
      });
      h += '<div class="center"><button class="btn" data-act="close-modal">닫기</button></div></div></div>';
      return h;
    }
    if (ui.modal === 'record') {
      var rec = null;
      s.records.forEach(function (r) { if (r.id === ui.recordId) rec = r; });
      if (!rec) return '';
      var logs = rec.log || [];
      if (ui.recordFilter === 'highlight') logs = logs.filter(function (l) { return l.highlight; });
      var lines = logs.map(function (l) {
        return '<div class="' + expLogClass(l) + (l.highlight ? ' hl' : '') + '"><span class="tm">' + fmtClock(l.t - rec.startedAt) + '</span>' + esc(l.text) + (l.auto ? ' <span class="muted">[방치]</span>' : '') + '</div>';
      }).join('');
      return '<div class="modal-back" data-act="modal-back"><div class="modal" data-stop="1">' +
        '<h2>📖 ' + esc(rec.questTitle) + '</h2>' +
        '<div class="muted">' + esc(rec.resultLabel) + ' · ' + fmtDate(rec.endedAt) + ' · ' + rec.durationMin + '분 · 골드 +' + fmt(rec.gold) + 'G</div>' +
        (rec.items && rec.items.length ? '<div class="muted">전리품: ' + esc(rec.items.map(function (x) { return x.name + '×' + x.count; }).join(', ')) + '</div>' : '') +
        '<div class="row wrap" style="margin:8px 0">' +
        '<button class="btn small ' + (ui.recordFilter === 'novel' ? '' : 'gray') + '" data-act="record-filter" data-id="novel">소설 모드 (전체)</button>' +
        '<button class="btn small ' + (ui.recordFilter === 'highlight' ? '' : 'gray') + '" data-act="record-filter" data-id="highlight">하이라이트</button></div>' +
        '<div class="record-log">' + (lines || '<p class="muted">기록이 없습니다.</p>') + '</div>' +
        '<div class="row" style="margin-top:10px"><button class="btn small gray" data-act="open-records">◀ 목록</button><button class="btn grow" data-act="close-modal">닫기</button></div></div></div>';
    }
    return '';
  }

  function renderResultModal(r) {
    var h = '<div class="modal-back"><div class="modal result-box">' +
      '<div class="rb-title">' + esc(r.resultLabel) + '</div>' +
      '<div>' + (r.objectiveDone ? '✅ 핵심 목표 달성' : '⬜ 핵심 목표 미달성') + (r.completed ? ' · 완주 인정' : '') + '</div>' +
      '<div class="rb-gold">💰 골드 +' + fmt(r.gold) + 'G</div>' +
      '<div style="font-size:12px;margin:6px 0">' + (r.items.length ? '🎁 ' + esc(r.items.map(function (x) { return x.name + ' ×' + x.count; }).join(', ')) : '전리품 없음') + '</div>' +
      (r.lostBag && r.lostBag.length ? '<div class="muted">💀 전멸로 잃은 배낭 물품: ' + esc(r.lostBag.join(', ')) + ' (장착 장비 3슬롯은 전부 유지)</div>' : '') +
      (r.overflow && r.overflow.length ? '<div class="muted">배낭이 가득 차 버린 물품: ' + esc(r.overflow.join(', ')) + '</div>' : '') +
      (r.promotion ? '<div style="font-weight:900;color:#7a4d0c;margin-top:6px">🎖️ ' + esc(r.promotion.name) + ' 승급 완료 → ' + esc(r.promotion.to) + '급!</div>' : '') +
      (r.wanderer ? '<div style="font-weight:900;color:#3f7fb5;margin-top:6px">✨ ' + esc(r.wanderer.name) + ' 전직: ' + esc(r.wanderer.from) + ' → ' + esc(r.wanderer.to) + ' (' + esc(r.wanderer.grade) + '급)' + (r.wanderer.library ? ' · ' + esc({ tactician: '전술가의 병법서고', alchemist: '연금술사의 밀실', runemage: '고대 각인 · 룬 서재' }[r.wanderer.library] || '') : '') + '</div>' : '') +
      (r.promotionOffers && r.promotionOffers.length ? '<div class="muted" style="margin-top:6px">🎖️ 승급 의뢰서가 게시판에 열렸습니다: ' + esc(r.promotionOffers.map(function (o) { return o.name + '(' + o.from + '→' + o.to + ')'; }).join(', ')) + '</div>' : '') +
      '<div style="margin-top:12px"><button class="btn green" data-act="close-result">선술집으로 돌아가기</button></div>' +
      '<div class="muted" style="margin-top:6px">자세한 모험 일지는 「지난 원정 기록」에서 다시 읽을 수 있습니다.</div>' +
      '</div></div>';
    return h;
  }

  /* ---------- 탐험 화면 ---------- */
  function expLogClass(l) {
    var c = 'lg k-' + (l.kind || 'story');
    var tx = l.text || '';
    if (tx.indexOf('치명타') >= 0) c += ' k-crit';
    if (tx.indexOf('💀') >= 0 || tx.indexOf('쓰러졌다') >= 0) c += ' k-down';
    if (tx.indexOf('물리 면역') >= 0) c += ' k-immune';
    if (/\(\+\d+ HP\)|아물었다/.test(tx)) c += ' k-heal';
    return c;
  }

  function stageParticles(theme, t) {
    var foggy = theme === 'swamp' || theme === 'forest' || theme === 'tomb';
    var out = '<div class="stage-particles">';
    for (var i = 0; i < 10; i++) {
      var left = (i * 37 + 11) % 100;
      var durMs = 5000 + ((i * 7919) % 5000);
      var dx = ((i * 13) % 31) - 15;
      var isFog = foggy && i % 3 === 0;
      var cls = isFog ? 'fog' : (i % 3 === 0 ? 'dust' : '');
      var extra = isFog ? '' : (';width:' + (2 + (i % 3)) + 'px;height:' + (2 + (i % 3)) + 'px');
      var delay = -Math.floor((Math.abs(t) + i * 977) % durMs);
      out += '<i class="' + cls + '" style="left:' + left + '%;animation-duration:' + durMs + 'ms;animation-delay:' + delay + 'ms;--dx:' + dx + 'px' + extra + '"></i>';
    }
    return out + '</div>';
  }

  /* 선택지의 성공 확률·보정치를 한눈에 보여 주기 위한 계산 (엔진의 computeCheck 와 같은 규칙) */
  function optionOdds(exp, pend, o) {
    if (o.stat === 'none' || !o.dc) return null;
    var s = st(), e = eng();
    if (!e || !e.computeCheck) return null;
    var eventId = pend.kind === 'event' ? pend.eventId : null;
    var optDef = { stat: o.stat, tags: o.tags || [], dc: o.dc, access: o.access || null };
    var m = null;
    if (App.ui.assign) exp.members.forEach(function (x) { if (x.id === App.ui.assign && !x.down) m = x; });
    if (!m) { try { m = e.bestMemberFor(s, exp, optDef, eventId); } catch (err) { m = null; } }
    if (!m) exp.members.forEach(function (x) { if (!m && !x.down) m = x; });
    if (!m) return null;
    var chk;
    try { chk = e.computeCheck(s, exp, m, optDef, eventId); } catch (err) { return null; }
    if (chk.auto) return { text: '확정 성공', cls: 'tag', great: false, member: m.name, mod: 0 };
    if (chk.refused) return { text: '의심병 거부 위험', cls: 'low', great: false, member: m.name, mod: 0 };
    var p = Math.max(0.05, Math.min(0.95, (21 - (o.dc - chk.mod)) / 20));
    var pg = Math.max(0.05, Math.min(0.95, (21 - (o.dc + 6 - chk.mod)) / 20));
    var cls = p >= 0.7 ? '' : p >= 0.4 ? 'mid' : 'low';
    return { text: '성공 ' + Math.round(p * 100) + '%', cls: cls, great: true, greatP: Math.round(pg * 100), member: m.name, mod: chk.mod };
  }

  function renderExpedition() {
    var s = st(), e = eng(), ui = App.ui, exp = s.expedition, t = now();
    if (!exp) return '';
    var dungeon = DATA.dungeonMap[exp.dungeonId];
    var theme = dungeon ? dungeon.theme : 'field';
    var bgKey = themeBg(theme);
    var bgUrl = art(bgKey);
    var h = '<div class="exp">';
    // ① 상단
    h += '<div class="exp-top"><div class="grow"><div class="et-title">' + esc(exp.quest.title) + '</div>' +
      '<div class="et-goal">🎯 ' + esc(exp.objective.label) + ' ' + Math.min(exp.objective.count, exp.objective.progress) + '/' + exp.objective.count + (exp.objective.done ? ' <b style="color:#8fe08f">✔ 달성!</b>' : '') + ' · 📍 ' + esc(dungeon.name) + '</div></div>' +
      '<div class="right" style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;justify-content:flex-end">' +
      '<div class="et-gold">💰 ' + fmt(exp.loot.gold) + 'G</div>' +
      '<button class="btn small ' + (speed() === 2 ? 'green' : 'gray') + ' speed-btn' + (speed() === 2 ? ' on' : '') + '" data-act="speed" title="전투·이동 속도 1x/2x">⏩ ' + speed() + 'x</button>' +
      '<button class="btn small ' + (bystanderAutoOn() ? 'green' : 'gray') + ' bs-auto-btn' + (bystanderAutoOn() ? ' on' : '') + '" data-act="bystander-auto" title="갈림길·드래곤 선택을 기다리지 않고 기본 선택으로 자동 진행">🧿 자동 ' + (bystanderAutoOn() ? 'ON' : 'OFF') + '</button>' +
      soundToggleButtons() +
      '<button class="btn small ' + (exp.objective.done ? 'green' : 'gray') + '" data-act="return-home">' + (exp.objective.done ? '🏳️ 귀환 (100%)' : '🏳️ 중도 귀환 (65%)') + '</button></div></div>';

    // 로그
    var entries = exp.log.slice();
    if (ui.logFilter === 'live') entries = entries.slice(-7);
    else if (ui.logFilter === 'highlight') entries = entries.filter(function (l) { return l.highlight; });
    h += '<div class="exp-log-wrap"><div class="exp-log-tabs">' +
      '<button class="' + (ui.logFilter === 'live' ? 'on' : '') + '" data-act="exp-log" data-id="live">실시간 로그</button>' +
      '<button class="' + (ui.logFilter === 'novel' ? 'on' : '') + '" data-act="exp-log" data-id="novel">탐사 연대기</button>' +
      '<button class="' + (ui.logFilter === 'highlight' ? 'on' : '') + '" data-act="exp-log" data-id="highlight">하이라이트</button></div>' +
      '<div class="exp-log" id="exp-log">' + entries.map(function (l) {
        return '<div class="' + expLogClass(l) + '"><span class="tm">' + fmtClock(l.t - exp.startedAt) + '</span>' + esc(l.text) + (l.auto ? '<span class="auto">[방치]</span>' : '') + '</div>';
      }).join('') + '</div></div>';

    // ② 중앙 무대
    h += '<div class="exp-stage has-bg" style="background-image:linear-gradient(180deg, rgba(12,7,4,.5), rgba(12,7,4,.26) 50%, rgba(12,7,4,.72)), url(' + bgUrl + ');background-size:cover;background-position:center 62%">';
    if (exp.phase === 'battle' && exp.battle) {
      h += '<div class="stage-battle">' + exp.battle.enemies.map(function (en) {
        var redPct = Math.round((1 - en.hp / en.maxHp) * 100);
        var dead = !en.alive;
        var fled = en.fled || en.vanish;
        var tag = en.kind === 'boss' ? '<span class="ec-tag boss">BOSS</span>' : en.kind === 'strong' || en.kind === 'elite' ? '<span class="ec-tag">강적</span>' : '';
        if (en.wraith) tag += '<span class="ec-tag wraith" style="left:auto;right:3px">👻 물리면역</span>';
        var key = fxKey('e', en.uid);
        var cls = 'enemy-card' + (dead ? ' dead' : '') + (fled ? ' fled' : '') +
          fxHas(key, 'shake', t) + fxHas(key, 'lunge', t) + fxHas(key, 'flash', t);
        var imgSrc = art(en.art);
        return '<div class="' + cls + '" data-uid="' + esc(en.uid) + '">' +
          '<div class="ec-art"><img class="ec-base" src="' + imgSrc + '" alt="">' +
          (dead ? '<img class="ec-half top" src="' + imgSrc + '" alt=""><img class="ec-half bot" src="' + imgSrc + '" alt=""><div class="slash-beam"></div>' : '') +
          '<div class="ec-red" style="height:' + (dead ? 100 : redPct) + '%"></div>' + tag + '</div>' +
          '<div class="ec-name">' + esc(en.label || en.name) + (en.summoned ? ' 🦴' : '') + '</div>' +
          '<div class="ec-hp"><i style="width:' + Math.round(en.hp / en.maxHp * 100) + '%"></i></div></div>';
      }).join('') + '</div>';
    } else {
      // 이동 컷신 — 새 던전 배경 패럴랙스 + 먼지/불씨/안개 파티클
      var node = exp.nodes[exp.idx];
      var progress = 0, remain = 0, caption = '';
      if (exp.phase === 'move' && node) {
        var dur = node.dur || 1;
        remain = Math.max(0, exp.nextAt - t);
        progress = Math.max(0, Math.min(100, Math.round((1 - remain / dur) * 100)));
        caption = node.text;
      } else if (exp.phase === 'choice' && exp.pending) {
        caption = '【' + (exp.pending.title || '') + '】 ' + (exp.pending.desc || '');
      }
      h += '<div class="stage-travel" style="--stage-bg:url(' + bgUrl + ')">' +
        '<div class="stage-bg"><div class="bg-far" style="animation-delay:-' + Math.floor(Math.abs(t) % 30000) + 'ms"></div>' +
        '<div class="bg-near" style="animation-delay:-' + Math.floor(Math.abs(t) % 14000) + 'ms"></div></div>' +
        '<div class="stage-veil"></div>' + stageParticles(theme, t) +
        '<div class="stage-caption">' + esc(caption) + '</div>' +
        '<div class="stage-silhouette left">🚶</div><div class="stage-silhouette right">🎒</div>' +
        '<div class="stage-ground" style="animation-delay:-' + Math.floor(Math.abs(t) % 1200) + 'ms"></div>' +
        '<div class="stage-progress-label">' + (exp.phase === 'move' ? '이동 중… ' + Math.ceil(remain / 1000) + '초' : '잠시 멈춤') + '</div>' +
        '<div class="stage-progress"><i style="width:' + progress + '%"></i></div></div>';
    }
    h += '</div>';

    // ③ 파티원 카드
    var selectable = exp.phase === 'choice' && exp.pending && exp.pending.kind !== 'mimic' && exp.pending.kind !== 'crossroad';
    h += '<div class="exp-party">';
    exp.members.forEach(function (m) {
      var ratio = Math.max(0, Math.min(1, m.hp / m.maxHp));
      var dropPx = m.down ? 64 : Math.round((1 - ratio) * 30);
      var hpCls = ratio > 0.55 ? '' : ratio > 0.28 ? 'mid' : 'low';
      var prev = ui.hpPrev[m.id];
      var pDown = ui.downPrev[m.id];
      var hitCls = (prev !== undefined && m.hp < prev && !m.down) ? ' hit' : '';
      if (pDown && !m.down) setFx(fxKey('p', m.id), 'revive', 'revive', 950);
      ui.hpPrev[m.id] = m.hp; ui.downPrev[m.id] = !!m.down;
      var isSel = ui.assign === m.id;
      var bubble = (m.bubble && m.bubble.until > t) ? '<div class="p-bubble">' + esc(m.bubble.text) + '</div>' : '';
      var key = fxKey('p', m.id);
      var fxCls = fxHas(key, 'lunge', t) + fxHas(key, 'flash', t) + fxHas(key, 'revive', t);
      h += '<div class="p-card' + (m.down ? ' down' : '') + (selectable && !m.down ? ' selectable' : '') + (isSel ? ' selected' : '') + hitCls + fxCls + '" style="transform:translateY(' + dropPx + 'px)" data-act="' + (selectable && !m.down ? 'select-member' : '') + '" data-id="' + m.id + '">' +
        bubble +
        (s.leaderId === m.id ? '<div class="pc-leader">👑</div>' : '') +
        '<div class="pc-inner"><div class="pc-art"><img src="' + art(m.art) + '" alt=""></div>' +
        '<div class="pc-name">' + esc(m.name) + '</div>' +
        '<div class="pc-hp"><i class="' + hpCls + '" style="width:' + Math.round(ratio * 100) + '%"></i></div></div></div>';
    });
    h += '</div>';

    // ④ 맨 아래 — 선택지 · 주사위
    h += '<div class="exp-bottom">';
    if (exp.phase === 'choice' && exp.pending) {
      var pend = exp.pending;
      var isCR = pend.kind === 'crossroad';
      var isDragon = pend.kind === 'dragon';
      var promptArt = pend.kind === 'mimic' ? ((DATA.artSpecial && DATA.artSpecial.chest) || 'm_chest') : (pend.art || null);
      h += '<div class="eb-prompt' + ((isCR || isDragon) ? ' bystander-prompt' : '') + '">' + (promptArt ? '<img class="eb-art" src="' + art(promptArt) + '" alt="">' : '') +
        '<span>' + esc(pend.title) + '</span>' +
        ((isCR || isDragon) ? '<div class="eb-tag">🧿 제3자(방관자) 개입 · ' + (isCR ? '확정 선택 (주사위 없음)' : (pend.source === 'lair' ? '보물더미 비밀방 · d20 판정' : '재해급 희귀 조우 · d20 판정')) + '</div>' : '') +
        '<div class="eb-desc">' + esc(pend.desc || '') + '</div></div>';
      if (pend.autoAt) {
        if (bystanderAutoOn()) {
          var waitLeft = Math.max(0, Math.ceil((pend.autoAt - t) / 1000));
          h += '<div class="eb-auto-note">⏳ ' + waitLeft + '초 뒤 기본 선택으로 자동 진행 <button class="btn small gray" data-act="bystander-auto">자동 끄기</button></div>';
        } else {
          h += '<div class="eb-auto-note off">🧿 방관자 자동 OFF — 직접 고를 때까지 기다립니다. <button class="btn small gray" data-act="bystander-auto">자동 켜기</button></div>';
        }
      }
      if (isCR) {
        h += '<div class="eb-assignee cr-note">🧿 방관자 확정 선택 — 주사위 없이 고른 대로 확정 이동합니다.<span class="muted">방치하면 안전한 기본 선택</span></div>';
      } else if (pend.kind !== 'mimic') {
        var sel = null;
        exp.members.forEach(function (m) { if (m.id === ui.assign) sel = m; });
        h += '<div class="eb-assignee">담당: <b>' + (sel ? esc(sel.name) + ' (' + esc(sel.jobName) + ')' : '미지정 — 자동으로 최적 담당') + '</b><span class="muted">파티 카드를 탭해 지정</span></div>';
      }
      pend.options.forEach(function (o) {
        var sub = '';
        if (isCR) sub = esc(o.desc || '');
        else if (o.stat !== 'none') {
          sub = 'DC ' + o.dc + ' · ' + (o.desc ? esc(o.desc) : ((o.access && o.available) ? esc(o.accessText || '전용 장신구로 확정 성공') : 'd20 + 스탯·직종·기질 보정'));
        }
        var odds = isCR ? null : optionOdds(exp, pend, o);
        var row = '';
        if (odds) {
          row += '<span class="opt-odds ' + odds.cls + '">🎯 ' + esc(odds.text) + '</span>';
          if (odds.great) row += '<span class="opt-odds great">✨ 대성공 ' + odds.greatP + '%</span>';
          if (odds.member) row += '<span class="opt-odds tag">' + esc(odds.member) + ' 보정 ' + (odds.mod >= 0 ? '+' : '') + odds.mod + '</span>';
        }
        var riskCls = odds ? (odds.cls === '' ? ' risk-low' : odds.cls === 'low' ? ' risk-high' : ' risk-mid') : '';
        h += '<button class="opt-btn' + ((o.access && o.available) ? ' access' : '') + riskCls + (isCR ? ' cr-opt' + (o.auto ? ' auto-opt' : '') : '') + '" data-act="choose-opt" data-id="' + o.id + '">' + esc(o.label) +
          (isCR && o.auto ? '<span class="opt-tag auto">방치 기본</span>' : '') +
          (sub || row ? '<span class="opt-row">' + (sub ? '<span class="opt-sub">' + sub + '</span>' : '') + row + '</span>' : '') + '</button>';
      });
      h += renderRoll(exp.lastRoll);
    } else if (exp.phase === 'battle' && exp.battle) {
      var escP = e.escapeChance(s, exp);
      var smokeCount = e.bagCount(s, 'c_smokebomb');
      exp.members.forEach(function (m) {
        var pm = e.findMember(s, m.id);
        if (pm) pm.consumables.forEach(function (c) { if (c === 'c_smokebomb') smokeCount++; });
      });
      h += '<div class="exp-hint">⚔️ 전투 자동 진행 중… ' + (exp.battle.round > 0 ? exp.battle.round + '턴' : '개시') + (exp.battle.groupType ? ' · ' + ({ goblin: '고블린 무리', wolf: '늑대 무리', raider: '약탈자 무리' }[exp.battle.groupType]) : '') + '</div>';
      // v1.3.0 제3자(방관자) 개입 — 전투 중 1회성 「방관자의 한마디」 (격려 / 경고 / 진정해)
      var bst = DATA.bystander || { signalsPerBattle: 2, signalCooldownMs: 3200, signals: {} };
      var sg = exp.battle.signals || { left: bst.signalsPerBattle, cdUntil: 0, buffs: {} };
      var sigDefs = bst.signals || {};
      var cdLeft = Math.max(0, (sg.cdUntil || 0) - t);
      var sigBuffTxt = [];
      Object.keys(sigDefs).forEach(function (k) {
        if (sg.buffs && sg.buffs[k] !== undefined && (exp.battle.round || 0) <= sg.buffs[k]) {
          sigBuffTxt.push(sigDefs[k].icon + ' ' + sigDefs[k].name + ' ' + Math.max(1, sg.buffs[k] - (exp.battle.round || 0)) + '턴');
        }
      });
      h += '<div class="bystander-bar"><div class="bb-title">🧿 방관자의 한마디 <span class="bb-left">' + (sg.left || 0) + '/' + bst.signalsPerBattle + '회' + (cdLeft > 0 ? ' · 쿨다운 ' + Math.ceil(cdLeft / 1000) + '초' : '') + '</span></div>' +
        (sigBuffTxt.length ? '<div class="sig-buffs">' + sigBuffTxt.map(function (x) { return '<span class="sig-buff">' + esc(x) + '</span>'; }).join('') + '</div>' : '') +
        '<div class="sig-row">' + Object.keys(sigDefs).map(function (k) {
          var sd = sigDefs[k]; var dis = (sg.left || 0) <= 0 || cdLeft > 0;
          return '<button class="btn small sig-btn sig-' + k + '" data-act="bystander-signal" data-id="' + k + '"' + (dis ? ' disabled' : '') + ' title="' + esc(sd.desc) + '">' + sd.icon + ' ' + esc(sd.name) + '</button>';
        }).join('') + '</div>' +
        '<div class="sig-desc">' + Object.keys(sigDefs).map(function (k) { return sigDefs[k].icon + ' ' + sigDefs[k].name + ' = ' + sigDefs[k].desc; }).join(' · ') + ' (성공 확률 ' + Math.round((e.signalChance ? e.signalChance(exp) : 0.7) * 100) + '%)</div></div>';
      var potionCount = e.bagCount(s, 'c_potion');
      exp.members.forEach(function (m) {
        var pm = e.findMember(s, m.id);
        if (pm) pm.consumables.forEach(function (c) { if (c === 'c_potion') potionCount++; });
      });
      h += '<div class="exp-battle-actions">' +
        '<button class="btn blue" data-act="escape">🏃 도주 시도 <small>(' + escP + '%)</small></button>' +
        '<button class="btn red" data-act="smoke"' + (smokeCount > 0 ? '' : ' disabled') + '>💨 연막탄 제안 <small>(80% · ' + smokeCount + '개)</small></button>' +
        '<button class="btn green" data-act="suggest-potion"' + (potionCount > 0 ? '' : ' disabled') + '>🧪 물약 제안 <small>(' + potionCount + '개)</small></button></div>';
      h += renderRoll(exp.lastRoll);
    } else {
      var node2 = exp.nodes[exp.idx];
      var remain2 = node2 && node2.dur ? Math.max(0, exp.nextAt - t) : 0;
      h += '<div class="exp-hint">🚶 ' + esc(dungeon.name) + '을(를) 탐험 중… ' + (exp.phase === 'move' ? '다음 구역까지 ' + Math.ceil(remain2 / 1000) + '초' : '') + '</div>';
      h += '<div class="exp-hint">앱을 꺼 두어도 파티는 계속 모험합니다. 돌아오면 모험 일지에 방치 중 내역이 기록됩니다.</div>';
    }
    h += '</div></div>';
    return h;
  }

  function renderRoll(roll) {
    if (!roll) return '';
    if (roll.auto) return '<div class="roll-box great">🎲 ' + esc(optTextForRoll(roll)) + ' — <b>자동 성공</b></div>';
    if (roll.refused) return '<div class="roll-box refused">🤨 <b>의심병 발동 — 거부!</b> ' + esc(optTextForRoll(roll)) + '</div>';
    var label = roll.result === 'great' ? '대성공!' : roll.result === 'success' ? '성공' : '실패';
    var cls = roll.result === 'great' ? 'great' : roll.result === 'fail' ? 'fail' : '';
    var parts = (roll.parts || []).filter(function (p) { return p.label !== '합계'; }).map(function (p) {
      return esc(p.label) + ' ' + (p.value >= 0 ? '+' : '') + p.value;
    }).join(' · ');
    return '<div class="roll-box ' + cls + '"><span class="rb-d20">' + roll.d20 + '</span><b>' + label + '</b> · d20 ' + roll.d20 + ' ' + (roll.mod >= 0 ? '+' : '') + roll.mod + ' = ' + roll.total + ' vs DC ' + roll.dc +
      '<div class="rb-parts">' + parts + '</div></div>';
  }
  function optTextForRoll(roll) { return roll.parts && roll.parts[0] ? roll.parts[0].label : '판정'; }

  /* =========================================================
   * 액션
   * ========================================================= */
  function handleClick(act, id, el) {
    var s = st(), e = eng(), ui = App.ui, t = now();
    var res;
    switch (act) {
      case 'intro-next':
        s.flags.introSeen = true; ui.screen = 'title'; save(); render(); break;
      case 'title-start':
        if (ui.screen !== 'title') break;
        ui.screen = 'hub'; ui.tab = 'tavern'; ui.lastHubRender = 0;
        checkResultPopup();
        save(); render(); break;
      case 'tab': ui.tab = id; ui.confirmReset = false; ui.tabAnimUntil = now() + 260; sfx('tab'); render(); break;
      case 'subt': ui.shopTab = id; render(); break;
      case 'back-to-exp': if (s.expedition) { ui.screen = 'expedition'; scanFx(); render(); } break;
      case 'accept-quest':
        res = e.acceptQuest(s, id, t);
        if (res.ok) { ui.screen = 'expedition'; ui.logFilter = 'live'; ui.assign = null; ui.hpPrev = {}; ui.downPrev = {}; ui.logExpRef = null; resetFx(); sfx('click'); scanFx(); save(); render(); }
        else toast(res.msg);
        break;
      case 'accept-promo':
        res = e.acceptPromotion(s, id, el.getAttribute('data-route'), t);
        if (res.ok) { ui.screen = 'expedition'; ui.logFilter = 'live'; ui.assign = null; ui.hpPrev = {}; ui.downPrev = {}; ui.logExpRef = null; resetFx(); sfx('click'); scanFx(); save(); render(); }
        else toast(res.msg);
        break;
      case 'hire':
        res = e.hire(s, id, t);
        sfx(res.ok ? 'coin' : 'click');
        toast(res.msg); save(); render(); break;
      case 'recruit-refresh':
        res = e.refreshRecruit(s, t);
        toast(res.ok ? '모집서를 새로 받았습니다.' : res.msg); save(); render(); break;
      case 'toggle-party':
        res = e.toggleParty(s, id);
        if (!res.ok) toast(res.msg); save(); render(); break;
      case 'set-leader':
        res = e.setLeader(s, id);
        if (!res.ok) toast(res.msg); save(); render(); break;
      case 'open-records': ui.modal = 'records'; render(); break;
      case 'open-record': ui.modal = 'record'; ui.recordId = id; ui.recordFilter = 'novel'; render(); break;
      case 'record-filter': ui.recordFilter = id; render(); break;
      case 'close-modal': ui.modal = null; ui.recordId = null; sfx('click'); render(); break;
      case 'toggle-bgm':
        try { var aB = au(); if (aB && aB.toggleBgm) aB.toggleBgm(); } catch (e) { }
        render(); break;
      case 'toggle-sfx':
        try {
          var aS = au();
          if (aS && aS.toggleSfx) {
            if (aS.isSfxOn && aS.isSfxOn()) { aS.sfx('click'); aS.toggleSfx(); }
            else { aS.toggleSfx(); if (aS.unlock) aS.unlock(); aS.sfx('click'); }
          }
        } catch (e) { }
        render(); break;
      case 'speed':
        App.settings.speed = speed() === 2 ? 1 : 2;
        saveSpeed(); sfx('tab'); toast('탐험·전투 속도 ' + speed() + 'x'); render(); break;
      case 'close-result':
        if (s.lastResult) ui.seenResult = s.lastResult.recordId;
        s.lastResult = null;
        ui.resultOpen = false; ui.screen = 'hub'; ui.tab = 'tavern'; save(); render(); break;
      case 'shop-buy':
        res = e.buy(s, id, t); sfx(res.ok ? 'coin' : 'click'); toast(res.msg); save(); render(); break;
      case 'sell-gear':
        res = e.sellGear(s, id); sfx('coin'); toast(res.msg); save(); render(); break;
      case 'sell-bag':
        res = e.sellBagItem(s, id, 1); sfx('coin'); toast(res.msg); save(); render(); break;
      case 'craft':
        res = e.craft(s, id);
        if (res.ok && res.great) { showCutin('✨ 대성공!', res.msg, 'great', 1500); sfx('craftGreat'); vibrate([30, 30, 60]); }
        else sfx(res.ok ? 'coin' : 'click');
        toast(res.msg); save(); render(); break;
      case 'disassemble':
        res = e.disassemble(s, id); toast(res.msg); save(); render(); break;
      case 'upgrade-backpack':
        res = e.upgradeBackpack(s); toast(res.msg); save(); render(); break;
      case 'unassign-cons':
        res = e.unassignConsumable(s, el.getAttribute('data-member'), parseInt(el.getAttribute('data-slot'), 10));
        if (!res.ok) toast(res.msg || '옮기지 못했습니다.'); save(); render(); break;
      case 'return-home':
        res = e.returnHome(s, t);
        if (res.ok) { ui.screen = 'hub'; ui.tab = 'tavern'; ui.assign = null; ui.hpPrev = {}; ui.downPrev = {}; ui.modal = null; ui.resultOpen = !!s.lastResult; clearDice(); resetFx(); sfx('tab'); save(); render(); }
        break;
      case 'escape':
        res = e.escapeAttempt(s, false, t);
        if (!res.ok) toast(res.msg || '도주할 수 없습니다.'); else sfx('dice');
        if (!s.expedition) { clearDice(); resetFx(); }
        scanFx();
        if (!s.expedition) checkResultPopup();
        save(); render(); break;
      case 'smoke':
        res = e.escapeAttempt(s, true, t);
        if (!res.ok) toast(res.msg || '연막탄이 없습니다.'); else sfx('dodge');
        if (!s.expedition) { clearDice(); resetFx(); }
        scanFx();
        if (!s.expedition) checkResultPopup();
        save(); render(); break;
      case 'bystander-signal':
        res = e.bystanderSignal(s, id, t);
        if (!res.ok) toast(res.msg || '지금은 보낼 수 없습니다.');
        else { sfx(res.success ? 'great' : 'fail'); if (res.success) vibrate(20); }
        scanFx(); save(); render(); break;
      case 'suggest-potion':
        res = e.suggestPotion(s, t);
        if (!res.ok) toast(res.msg || '제안할 수 없습니다.');
        else if (res.refused) { toast(res.target + '이(가) 물약 제안을 거부했습니다.'); sfx('fail'); }
        else { sfx('heal'); toast(res.target + '에게 물약 제안 (+' + res.healed + ' HP)'); }
        scanFx(); save(); render(); break;
      case 'bystander-auto':
        App.settings.bystanderAuto = !bystanderAutoOn();
        saveBystanderAuto(); sfx('tab'); toast('방관자 자동 선택 ' + (bystanderAutoOn() ? 'ON' : 'OFF')); render(); break;
      case 'choose-opt':
        res = e.choose(s, id, ui.assign, t);
        if (!res.ok) toast(res.msg || '선택할 수 없습니다.');
        if (res.ok && res.roll) showDiceRoll(res.roll);
        else if (res.ok) sfx('click');
        if (!s.expedition) { clearDice(); resetFx(); }
        ui.assign = null; scanFx();
        if (!s.expedition) checkResultPopup();
        save(); render(); break;
      case 'select-member':
        ui.assign = (ui.assign === id) ? null : id; sfx('tab'); render(); break;
      case 'exp-log':
        ui.logFilter = id; render(); break;
      case 'reset-save':
        if (!ui.confirmReset) { ui.confirmReset = true; toast('한 번 더 누르면 저장이 초기화됩니다.'); render(); }
        else { try { if (LS) LS.removeItem(SAVE_KEY); } catch (err) { } init(); }
        break;
      case 'modal-back':
        ui.modal = null; ui.recordId = null; render(); break;
      default: break;
    }
  }

  function handleChange(el) {
    var act = el.getAttribute('data-act');
    var s = st(), e = eng();
    if (act === 'equip-select') {
      var member = el.getAttribute('data-member'), slot = el.getAttribute('data-slot');
      if (el.value === 'none') e.unequip(s, member, slot); else e.equip(s, member, el.value);
      save(); render();
    } else if (act === 'assign-cons') {
      var mid = el.getAttribute('data-member'), si = parseInt(el.getAttribute('data-slot'), 10);
      if (el.value) { var res = e.assignConsumable(s, mid, si, el.value); if (!res.ok) toast(res.msg); }
      save(); render();
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      try { var a = au(); if (a && a.unlock) a.unlock(); } catch (e) { }
      var tgt = ev.target;
      var el = tgt && tgt.closest ? tgt.closest('[data-act]') : null;
      var stop = tgt && tgt.closest ? tgt.closest('[data-stop]') : null;
      if (stop && el && !stop.contains(el)) return; // 모달 내부 빈 곳 클릭은 닫지 않음
      if (!el) return;
      var act = el.getAttribute('data-act');
      if (!act) return;
      if (el.tagName === 'SELECT') return; // select 는 change 이벤트로 처리
      handleClick(act, el.getAttribute('data-id') || '', el);
    });
    document.addEventListener('change', function (ev) {
      var el = ev.target;
      if (el && el.getAttribute && el.getAttribute('data-act')) handleChange(el);
    });
  }

  // --- 공개 ---
  App.init = init;
  App.loop = loop;
  App.render = render;
  App.handleClick = function (act, id) { handleClick(act, id, { getAttribute: function (n) { return n === 'data-route' ? (window.__LPF_ROUTE || '') : (n === 'data-member' ? (window.__LPF_MEMBER || '') : ''); } }); };
  App.toast = toast;
  App.save = save;
  App.now = now;
  App.speed = speed;
  App.showCutin = showCutin;
  App.showDiceRoll = showDiceRoll;
  App.scanFx = scanFx;

  // Android 앱이 백그라운드로 갈 때(onPause)/돌아올 때(onResume) 부르는 훅
  window.__lpfLifecycle = function (kind) {
    try {
      var a = au(); if (!a) return;
      if (kind === 'pause') { if (a.pauseAll) a.pauseAll(); clearDice(); }
      else { if (a.resumeAll) a.resumeAll(); }
    } catch (e) { }
  };

  if (typeof window !== 'undefined' && !window.__LPF_NO_AUTOSTART) {
    var start = function () { bindEvents(); init(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  } else if (typeof document !== 'undefined') {
    bindEvents();
  }
})();
