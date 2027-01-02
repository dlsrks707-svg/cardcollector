/*
 * 리틀 포켓 판타지 v2.0.0 — 화면(UI) 앱 (카드형 오토배틀러)
 *  · 전용 SVG 아이콘(icons.js)만 사용 (유니코드 이모지 0개)
 *  · 세로형 풀스크린 고정 레이아웃 · 하단 엄지손가락 버튼 · 3D 베벨 프레스
 *  · 전투 실시간 틱(engine.tickBattle) + 이벤트 기반 연출(대시·히트스톱·셰이크·데미지 팝업·유물 연쇄)
 */
(function () {
  'use strict';

  var DATA = window.LPFData;
  var E = window.LPFEngine;
  var ICONS = window.LPFIcons;

  function svg(name, cls, size) { try { return ICONS.svg(name, cls, size); } catch (e) { return ''; } }
  function ls() { try { return window.localStorage; } catch (e) { return null; } }
  function esc(s) {
    return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function pct(a, b) { return b <= 0 ? 0 : Math.max(0, Math.min(100, Math.round(a / b * 100))); }

  var App = {
    state: null, eng: null, meta: null,
    clock: function () { return Date.now(); },
    settings: { speed: 1 },
    ui: { view: 'title', selectedSlot: -1, trinketStep: 0 },
    paused: false,
    _lastReal: null, _raf: null, _timers: [], _battleDom: null, _manual: false,
    _relicPitchAt: 0, _relicPitchCount: 0, _hitstopUntil: 0
  };
  window.LPFApp = App;

  var LS = ls();
  var META_KEY = DATA.app.metaKey;
  var RUN_KEY = DATA.app.runKey;
  var SPEED_KEY = DATA.app.speedKey;

  function eng() { return App.eng; }
  function st() { return App.state; }
  function au() { try { return window.LPFAudio || null; } catch (e) { return null; } }
  function sfx(name, arg) { try { var a = au(); if (a && a.sfx) a.sfx(name, arg); } catch (e) { } }
  function vibrate(ms) {
    try {
      if (window.LPFNative && window.LPFNative.vibrate) { window.LPFNative.vibrate(ms); return; }
      if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(ms);
    } catch (e) { }
  }
  function speed() { return App.settings.speed === 2 ? 2 : 1; }
  function later(fn, ms) {
    var id = setTimeout(function () { try { fn(); } catch (e) { } }, ms);
    App._timers.push(id);
    return id;
  }
  function clearTimers() {
    App._timers.forEach(function (id) { try { clearTimeout(id); } catch (e) { } });
    App._timers = [];
  }

  /* =========================================================
   * 저장 · 불러오기
   * ========================================================= */
  function loadSettings() {
    try {
      var v = LS ? LS.getItem(SPEED_KEY) : null;
      App.settings.speed = v === '2' ? 2 : 1;
    } catch (e) { App.settings.speed = 1; }
  }
  function saveSpeed() { try { if (LS) LS.setItem(SPEED_KEY, String(speed())); } catch (e) { } }
  function loadMeta() {
    var m = null;
    try { var raw = LS && LS.getItem(META_KEY); if (raw) m = JSON.parse(raw); } catch (e) { m = null; }
    App.meta = App.eng ? App.eng.ensureMeta(m) : (m || { collection: {}, clears: 0, runs: 0, bestWave: 0, seenMonsters: {} });
    return App.meta;
  }
  function saveMeta() {
    try { if (LS) LS.setItem(META_KEY, JSON.stringify(App.meta)); } catch (e) { }
  }
  function saveRun() {
    try {
      if (!LS) return;
      var s = App.state;
      if (!s || s.phase === 'battle') return;
      var copy = JSON.parse(JSON.stringify(s));
      delete copy.meta;
      if (copy.battle) { copy.battle = null; }
      LS.setItem(RUN_KEY, JSON.stringify(copy));
    } catch (e) { }
  }
  function loadRun() {
    try {
      if (!LS) return null;
      var raw = LS.getItem(RUN_KEY); if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || s.v !== 2) return null;
      s.meta = App.meta;
      if (s.phase === 'battle') { s.phase = 'camp'; s.battle = null; }
      return s;
    } catch (e) { return null; }
  }
  function clearRun() { try { if (LS) LS.removeItem(RUN_KEY); } catch (e) { } App.state = null; }

  /* =========================================================
   * 새 원정
   * ========================================================= */
  function startNewRun() {
    App.state = App.eng.newRun(App.meta);
    App.ui.selectedSlot = -1;
    App.ui.trinketStep = 0;
    App.ui.view = 'game';
    App.paused = false;
    App._lastReal = null;
    sfx('levelup');
    saveRun();
    render();
  }

  /* =========================================================
   * 렌더 도우미
   * ========================================================= */
  function famColor(fid) { return (DATA.families[fid] && DATA.families[fid].color) || '#6b5fa8'; }
  function famChip(fid) {
    var f = DATA.families[fid]; if (!f) return '';
    return '<span class="chip fam" style="--fam:' + f.color + '">' + svg(f.icon) + esc(f.name) + '</span>';
  }
  function traitChip(tid) {
    var t = DATA.traitMap[tid]; if (!t) return '';
    return '<span class="chip trait" title="' + esc(t.desc) + '">' + svg(t.icon) + esc(t.name) + '</span>';
  }
  function relicChips(st, cls) {
    if (!st.relics.length) return '<span class="relic-hint">아직 모은 유물이 없어요</span>';
    return st.relics.map(function (id) {
      var r = DATA.relicMap[id]; if (!r) return '';
      return '<button class="relic-chip ' + (cls || '') + '" data-act="relic-info" data-id="' + r.id + '" data-relic="' + r.id + '" title="' + esc(r.name + ' — ' + r.desc) + '">' + svg(r.icon) + '</button>';
    }).join('');
  }

  /* ---------- 타이틀 ---------- */
  function titleHtml() {
    var m = App.meta || {};
    var col = m.collection || {};
    var silver = 0, gold = 0;
    DATA.jobs.forEach(function (j) { if (col[j.id]) { if (col[j.id].silver) silver++; if (col[j.id].gold) gold++; } });
    var s = App.state;
    var canContinue = !!(s && s.phase !== 'result');
    var bgmOn = au() ? au().isBgmOn() : true;
    var sfxOn = au() ? au().isSfxOn() : true;
    var fan = ['j_swordsman', 'm_dragon', 'j_mage'];
    return '' +
      '<div class="screen title-screen">' +
        '<div class="title-bg" style="background-image:url(\'art/bg_title.webp\')"></div>' +
        '<div class="title-shade"></div><div class="title-dots"></div>' +
        '<div class="title-top">' +
          '<button class="icon-btn ' + (bgmOn ? 'on' : '') + '" data-act="toggle-bgm" aria-label="배경음악">' + svg(bgmOn ? 'ui_music' : 'ui_sound_off') + '</button>' +
          '<button class="icon-btn ' + (sfxOn ? 'on' : '') + '" data-act="toggle-sfx" aria-label="효과음">' + svg(sfxOn ? 'ui_sound_on' : 'ui_sound_off') + '</button>' +
        '</div>' +
        '<div class="title-main">' +
          '<div class="title-kicker">CARD AUTO BATTLER</div>' +
          '<div class="title-logo">리틀 포켓<br><span class="accent">판타지</span></div>' +
          '<div class="title-sub">카드 4장으로 즐기는 실시간 오토배틀러</div>' +
          '<div class="title-fan">' +
            '<div class="fan-card f1" style="background-image:url(\'art/' + fan[0] + '.webp\')"></div>' +
            '<div class="fan-card f2" style="background-image:url(\'art/' + fan[1] + '.webp\')"></div>' +
            '<div class="fan-card f3" style="background-image:url(\'art/' + fan[2] + '.webp\')"></div>' +
          '</div>' +
        '</div>' +
        '<div class="title-bottom">' +
          (canContinue ? '<button class="btn btn-cyan btn-lg btn-block" data-act="continue-run">' + svg('ui_play') + '계속하기 · 액트 ' + s.act + ' · ' + s.wave + '/4</button>' : '') +
          '<button class="btn btn-lg btn-block title-cta" data-act="start-run">' + svg('ui_sword_big') + '새 원정 시작</button>' +
          '<div class="title-row">' +
            '<button class="btn btn-purple btn-dark btn-block" data-act="open-codex" style="background:linear-gradient(180deg,#d3acff,#7a36d6)">' + svg('ui_book') + '도감 (성급)</button>' +
          '</div>' +
          '<div class="title-record">최고 기록 <b>' + (m.bestWave || 0) + '/12 웨이브</b> · 완주 <b>' + (m.clears || 0) + '회</b> · 은별 <b>' + silver + '/30</b> · 금별 <b>' + gold + '/30</b></div>' +
          '<div class="title-record" style="padding-top:0">v' + DATA.app.version + ' · ' + esc(DATA.app.subtitle) + '</div>' +
        '</div>' +
      '</div>';
  }

  /* ---------- 도감 ---------- */
  function codexHtml() {
    var m = App.meta || {}; var col = m.collection || {};
    var silver = 0, gold = 0;
    DATA.jobs.forEach(function (j) { if (col[j.id]) { if (col[j.id].silver) silver++; if (col[j.id].gold) gold++; } });
    var seen = m.seenMonsters || {};
    var seenCount = DATA.monsters.filter(function (x) { return seen[x.id]; }).length;
    var cards = DATA.jobs.map(function (j) {
      var c = col[j.id] || {};
      return '<div class="codex-card" style="--fam:' + famColor(j.family) + '" title="' + esc(j.ability.name + ' — ' + j.ability.desc) + '">' +
        '<img class="codex-art" src="art/' + j.art + '.webp" alt="">' +
        '<div class="codex-info">' +
          '<div class="codex-name">' + esc(j.name) + '</div>' +
          '<div class="codex-fam">' + svg(DATA.families[j.family].icon) + esc(DATA.families[j.family].name) + '</div>' +
          '<div class="codex-stars">' +
            svg(c.silver ? 'stat_star_silver' : 'stat_star_empty') +
            svg(c.gold ? 'stat_star_gold' : 'stat_star_empty') +
            '<span class="codex-clears">' + (c.clears ? '×' + c.clears : '') + '</span>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
    return '' +
      '<div class="screen codex-screen">' +
        '<div class="codex-header">' +
          '<button class="icon-btn sm" data-act="close-codex" aria-label="뒤로">' + svg('ui_back') + '</button>' +
          '<div class="codex-title">직종 도감</div>' +
          '<div class="codex-progress">' + svg('stat_star_silver') + silver + '/30 ' + svg('stat_star_gold') + gold + '/30</div>' +
        '</div>' +
        '<div class="codex-scroll"><div class="codex-grid">' + cards + '</div></div>' +
        '<div class="codex-foot">' + svg('stat_boss') + '발견한 몬스터 ' + seenCount + '/' + DATA.monsters.length + ' · 은별 = 액트 보스 격파 파티 · 금별 = 최종 클리어 파티</div>' +
      '</div>';
  }

  /* ---------- 캠프 ---------- */
  function slotCardHtml(st, slot) {
    var u = st.party[slot];
    var sel = App.ui.selectedSlot === slot;
    if (!u) {
      return '<div class="slot-card empty" data-act="slot-select" data-slot="' + slot + '">' + svg('ui_plus') + '<span>빈 슬롯 ' + (slot + 1) + '</span></div>';
    }
    var job = DATA.jobMap[u.jobId];
    var stats = eng().unitStats(st, slot);
    var badges = eng().adjInfo(st)[slot] || [];
    var adjHtml = badges.slice(0, 2).map(function (b) {
      return '<span class="adj-badge">' + (b.self ? '' : svg('ui_arrow_up')) + esc(b.name) + '</span>';
    }).join('') + (badges.length > 2 ? '<span class="adj-badge more">+' + (badges.length - 2) + '</span>' : '');
    var hpNow = (u.hp === null || u.hp === undefined) ? stats.maxHp : Math.min(stats.maxHp, u.hp);
    var trinket = u.trinket ? '<span class="slot-trinket" title="' + esc(DATA.trinketMap[u.trinket].name + ' — ' + DATA.trinketMap[u.trinket].desc) + '">' + svg(DATA.trinketMap[u.trinket].icon) + '</span>' : '';
    var orderLabel = slot < 2 ? (slot + 1) + ' 전열' : (slot + 1) + ' 후열';
    return '<div class="slot-card ' + (sel ? 'selected' : '') + '" data-act="slot-select" data-slot="' + slot + '" style="--fam:' + famColor(job.family) + '">' +
      '<img class="slot-art" src="art/' + job.art + '.webp" alt="">' +
      '<div class="slot-info">' +
        '<div class="slot-top"><span class="slot-order ' + (slot < 2 ? 'front' : '') + '">' + orderLabel + '</span><span class="slot-name">' + esc(job.name) + '</span>' + trinket + '</div>' +
        '<div class="slot-chips">' + famChip(job.family) + traitChip(u.traitId) + '</div>' +
        '<div class="slot-hpbar"><div class="fill" style="width:' + pct(hpNow, stats.maxHp) + '%"></div></div>' +
        '<div class="slot-stats"><span class="st">' + svg('stat_atk') + stats.atk + '</span><span class="st">' + svg('stat_hp') + Math.round(hpNow) + '/' + stats.maxHp + '</span></div>' +
        '<div class="slot-adj">' + (adjHtml || '<span style="font-size:8px;color:#7a6fa3;font-weight:700">인접 시너지 없음</span>') + '</div>' +
      '</div>' +
      '<div class="slot-hint">' + (sel ? '교체 대상 선택' : '') + '</div>' +
    '</div>';
  }

  function shopHtml(st) {
    var cards = st.shop.cards.map(function (c, i) {
      var job = DATA.jobMap[c.jobId];
      var cant = st.gold < job.cost || eng().emptySlot(st) < 0;
      return '<button class="shop-card ' + (c.sold ? 'sold' : '') + ' ' + (!c.sold && cant ? 'cant' : '') + '" data-act="buy-job" data-idx="' + i + '" style="--fam:' + famColor(job.family) + '" title="' + esc(job.ability.name + ' — ' + job.ability.desc) + '">' +
        '<span class="sc-cost">' + svg('stat_gold') + job.cost + '</span>' +
        '<img class="sc-art" src="art/' + job.art + '.webp" alt="">' +
        '<span class="sc-name">' + esc(job.name) + '</span>' +
        '<span class="sc-fam">' + svg(DATA.families[job.family].icon) + esc(job.ability.name) + '</span>' +
      '</button>';
    }).join('');
    var cost = eng().rerollCost(st);
    var canReroll = st.gold >= cost;
    return '' +
      '<div class="zone-head">' +
        '<div class="zone-title">' + svg('ui_shop') + '모집 상점 <small>카드를 탭해 고용</small></div>' +
        '<div class="grow"></div>' +
        '<button class="reroll-btn ' + (canReroll ? '' : 'cant') + '" data-act="reroll-shop" style="' + (canReroll ? '' : 'opacity:.5') + '">' + svg('ui_reroll') + '리롤 <span class="r-cost">' + (cost > 0 ? svg('stat_gold') + cost : '무료') + '</span></button>' +
      '</div>' +
      '<div class="shop-cards">' + cards + '</div>';
  }

  function itemZoneHtml(st) {
    return DATA.sideItems.map(function (it) {
      var charges = st.items[it.id] || 0;
      var cant = st.gold < it.cost || charges >= DATA.balance.ITEM_MAX;
      return '<button class="item-chip ' + (cant ? 'cant' : '') + '" data-act="buy-item" data-id="' + it.id + '" title="' + esc(it.name + ' — ' + it.desc) + '">' +
        svg(it.icon) +
        '<span class="ic-meta"><span class="ic-name">' + esc(it.name) + '</span><span class="ic-charge">×' + charges + '</span></span>' +
        '<span class="ic-buy">' + svg('stat_gold') + it.cost + '</span>' +
      '</button>';
    }).join('');
  }

  function campBaseHtml(st) {
    var stage = DATA.acts[st.act - 1].waves[st.wave - 1];
    var sel = App.ui.selectedSlot;
    var selUnit = sel >= 0 ? st.party[sel] : null;
    var selJob = selUnit ? DATA.jobMap[selUnit.jobId] : null;
    var sfxOn = au() ? au().isSfxOn() : true;
    var banner = selJob
      ? '<div class="slot-banner selected">' + svg('ui_arrow_up') + '<span class="sb-text"><span class="sb-name">' + esc(selJob.name) + '</span> · ' + esc(selJob.ability.name) + ' — ' + esc(selJob.ability.desc) + ' · 인접: ' + esc(selJob.adj.desc) + '</span><button class="btn btn-pink btn-sm" data-act="sell-unit">해고 +3' + svg('stat_gold') + '</button></div>'
      : '<div class="slot-banner">' + svg('ui_swap_hint') + '<span class="sb-text">카드를 탭한 뒤 다른 칸을 탭하면 <b style="color:#ffd23f">배치 순서</b>가 바뀌어요 · 순서가 인접 시너지를 만든다!</span></div>';
    return '' +
      '<div class="screen camp-screen">' +
        '<div class="camp-bg" style="background-image:url(\'art/bg_tavern.webp\')"></div>' +
        '<div class="camp-shade"></div><div class="camp-dots"></div>' +
        '<div class="topbar">' +
          '<span class="act-pill" data-act="relic-info" data-id=""><span>' + svg('stat_wave') + 'ACT ' + st.act + ' · ' + st.wave + '/4</span></span>' +
          '<span class="stage-mini">' + esc(stage.name) + '</span>' +
          '<span class="gold-pill" id="gold-pill">' + svg('stat_gold') + '<span id="gold-val">' + fmt(st.gold) + '</span></span>' +
          '<button class="icon-btn sm ' + (sfxOn ? 'on' : '') + '" data-act="toggle-sfx" aria-label="효과음">' + svg(sfxOn ? 'ui_sound_on' : 'ui_sound_off') + '</button>' +
        '</div>' +
        '<div class="relic-shelf" id="camp-shelf"><span class="shelf-label">' + svg('stat_relic') + '유물</span>' + relicChips(st) + '</div>' +
        '<div class="camp-body">' +
          '<div class="party-grid">' +
            slotCardHtml(st, 0) + slotCardHtml(st, 1) + slotCardHtml(st, 2) + slotCardHtml(st, 3) +
          '</div>' +
          banner +
          '<div class="shop-zone">' + shopHtml(st) + '</div>' +
          '<div class="item-zone">' + itemZoneHtml(st) + '</div>' +
        '</div>' +
        '<div class="camp-bottom">' +
          '<button class="btn btn-start" data-act="start-battle">' + svg('ui_sword_big') + '전투 시작!</button>' +
        '</div>' +
      '</div>';
  }

  /* ---------- 전투 ---------- */
  function sideBarHtml(st) {
    return DATA.sideItems.map(function (it) {
      var charges = st.items[it.id] || 0;
      return '<button class="side-btn" data-act="use-item" data-id="' + it.id + '" data-item="' + it.id + '" title="' + esc(it.name + ' — ' + it.desc) + '">' +
        svg(it.icon) +
        '<span class="side-label">' + esc(it.name.replace(' ', '')) + '</span>' +
        '<span class="side-charge">' + charges + '</span>' +
        '<span class="side-cd"></span><span class="side-cdnum"></span>' +
      '</button>';
    }).join('');
  }

  function battleBaseHtml(st, b) {
    return '' +
      '<div class="screen battle-screen" id="battle-screen">' +
        '<div class="arena">' +
          '<div class="arena-bg" style="background-image:url(\'art/' + b.bg + '.webp\')"></div>' +
          '<div class="arena-shade"></div><div class="arena-dots"></div><div class="arena-speedlines"></div>' +
          '<div class="enemy-row" id="enemy-row"></div>' +
          '<div class="ally-row" id="ally-row"></div>' +
          '<div class="battle-caption" id="battle-caption"></div>' +
        '</div>' +
        '<div class="battle-top">' +
          '<span class="wave-pill ' + (b.boss ? 'boss' : '') + '">' + svg(b.boss ? 'stat_boss' : 'stat_wave') + (b.boss ? 'BOSS' : 'ACT ' + b.act) + ' · ' + b.wave + '/4</span>' +
          '<span class="stage-mini">' + esc(b.stageName) + '</span>' +
          '<span class="bt-spacer"></span>' +
          '<span class="gold-pill" id="gold-pill">' + svg('stat_gold') + '<span id="gold-val">' + fmt(st.gold) + '</span></span>' +
          '<button class="speed-btn ' + (speed() === 2 ? 'on' : '') + '" data-act="toggle-speed" id="speed-btn">' + svg(speed() === 2 ? 'ui_speed' : 'ui_speed_1x') + '<span>' + speed() + 'x</span></button>' +
          '<button class="icon-btn sm" data-act="toggle-pause" aria-label="일시정지">' + svg('ui_pause') + '</button>' +
        '</div>' +
        '<div class="battle-shelf">' + relicChips(st, 'battle') + '</div>' +
        '<div class="side-bar">' + sideBarHtml(st) + '</div>' +
      '</div>';
  }

  function unitFamColor(u) {
    if (u.side === 'ally') return famColor(u.family);
    if (u.isBoss) return '#ff4b3e';
    if (u.isRare) return '#b06bff';
    return '#ff7a5c';
  }
  function unitCardOuterHtml(u) {
    var cls = 'unit-card ' + u.side + (u.isBoss ? ' boss' : '') + (u.isRare && !u.isBoss ? ' rare' : '') + (u.summon ? ' summon' : '');
    var tag = '';
    if (u.isBoss) tag = '<div class="uc-role-tag boss">' + svg('ui_crown') + (u.isRare && u.monsterId === 'dragon' ? 'FINAL BOSS' : 'BOSS') + '</div>';
    else if (u.isRare) tag = '<div class="uc-role-tag rare">' + svg('txt_rare') + 'RARE</div>';
    var art = u.art
      ? '<div class="uc-art" style="background-image:url(\'' + u.art + '\')"></div>'
      : '<div class="uc-art" style="display:flex;align-items:center;justify-content:center">' + svg(u.icon || 'trinket_overclock', '', 34) + '</div>';
    return '<div class="' + cls + '" id="uid-' + u.uid + '" data-uid="' + u.uid + '" style="--fam:' + unitFamColor(u) + '">' +
      tag +
      '<div class="uc-status"></div>' +
      art +
      '<div class="uc-hp"><div class="hp-fill"></div><div class="shield-fill"></div></div>' +
      '<div class="uc-nums"><span class="st">' + svg('stat_atk') + '<span class="atk-val">' + u.atk + '</span></span><span class="sh"></span></div>' +
      '<div class="uc-name">' + esc(u.name) + '</div>' +
    '</div>';
  }
  function statusKey(b, u) {
    var k = '';
    if (b.t < u.burnUntil) k += 'f';
    if (b.t < u.poisonUntil) k += 'p';
    if (b.t < u.stunUntil) k += 's';
    if (u.evades > 0) k += 'e';
    if (u.ward > 0) k += 'w';
    if (u.mark) k += 'm';
    return k;
  }
  function statusIconsHtml(b, u) {
    var out = '';
    if (b.t < u.burnUntil) out += '<span class="st-ico">' + svg('stat_fire') + '</span>';
    if (b.t < u.poisonUntil) out += '<span class="st-ico">' + svg('stat_poison') + '</span>';
    if (b.t < u.stunUntil) out += '<span class="st-ico">' + svg('item_stun') + '</span>';
    if (u.evades > 0) out += '<span class="st-ico">' + svg('stat_shield') + '</span>';
    if (u.ward > 0) out += '<span class="st-ico">' + svg('stat_armor') + '</span>';
    if (u.mark) out += '<span class="st-ico">' + svg('relic_assassin_mark') + '</span>';
    return out;
  }
  function syncBattleUnits(force) {
    var s = st(); if (!s || !s.battle) return;
    var b = s.battle;
    var enemyRow = document.getElementById('enemy-row');
    var allyRow = document.getElementById('ally-row');
    if (!enemyRow || !allyRow) return;
    var seen = {};
    b.units.forEach(function (u) {
      seen[u.uid] = true;
      var el = document.getElementById('uid-' + u.uid);
      if (!el) {
        var tmp = document.createElement('div');
        tmp.innerHTML = unitCardOuterHtml(u);
        el = tmp.firstChild;
        var row = u.side === 'enemy' ? enemyRow : allyRow;
        row.appendChild(el);
        el.classList.add('spawn');
        later(function () { try { el.classList.remove('spawn'); } catch (e) { } }, 380);
        el._statusKey = null;
      }
      var hpPct = pct(u.hp, u.maxHp);
      var fill = el.querySelector('.hp-fill'); if (fill) fill.style.width = hpPct + '%';
      var sf = el.querySelector('.shield-fill');
      if (sf) sf.style.width = (u.shield > 0 ? Math.min(100, Math.round(u.shield / u.maxHp * 100)) : 0) + '%';
      var sh = el.querySelector('.sh');
      if (sh) sh.innerHTML = u.shield > 0 ? svg('stat_shield') + Math.round(u.shield) : '';
      var atk = el.querySelector('.atk-val');
      if (atk) atk.textContent = Math.round(eng()._internal.effAtk(u));
      var sk = statusKey(b, u);
      if (force || el._statusKey !== sk) {
        el._statusKey = sk;
        var stEl = el.querySelector('.uc-status');
        if (stEl) stEl.innerHTML = statusIconsHtml(b, u);
      }
      el.classList.toggle('dead', !u.alive);
      el.classList.toggle('encore', !!u.encore);
    });
    // 죽은 유닛 DOM 유지 (연출용) — 모든 유닛은 b.units 에 남아 있음
  }

  function updateBattleHud() {
    var s = st(); if (!s) return;
    var gv = document.getElementById('gold-val'); if (gv) gv.textContent = fmt(s.gold);
    var b = s.battle; if (!b) return;
    var info = eng().itemCooldownInfo(s);
    var btns = document.querySelectorAll('.side-btn');
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      var id = btn.getAttribute('data-id');
      var it = info[id]; if (!it) continue;
      var ch = btn.querySelector('.side-charge'); if (ch) ch.textContent = it.charges;
      btn.classList.toggle('empty', it.charges <= 0);
      var cooling = it.remain > 0;
      btn.classList.toggle('cooling', cooling);
      btn.classList.toggle('ready', !cooling && it.charges > 0);
      btn.style.setProperty('--cd', cooling ? String(Math.max(0, Math.min(1, it.remain / it.cd))) : '0');
      var num = btn.querySelector('.side-cdnum');
      if (num) num.textContent = cooling ? String(Math.ceil(it.remain / 1000)) : '';
    }
  }

  /* =========================================================
   * 모달 HTML
   * ========================================================= */
  function modalWrap(inner, extraCls) {
    return '<div class="modal-backdrop" data-stop="1"><div class="modal-card ' + (extraCls || '') + '" data-stop="1">' + inner + '</div></div>';
  }
  function rewardModalHtml(s) {
    var r = s.reward; if (!r) return '';
    var noSlot = eng().emptySlot(s) < 0;
    var jobs = r.jobs.map(function (id) {
      var j = DATA.jobMap[id];
      var isNew = s.families.indexOf(j.family) < 0;
      return '<button class="reward-job-card" data-act="pick-reward" data-kind="job" data-id="' + id + '" style="--fam:' + famColor(j.family) + '" ' + (noSlot ? 'disabled' : '') + ' title="' + esc(j.ability.name + ' — ' + j.ability.desc) + '">' +
        (isNew ? '<span class="rjc-new">NEW</span>' : '') +
        '<img src="art/' + j.art + '.webp" alt="">' +
        '<span class="rjc-name">' + esc(j.name) + '</span>' +
        '<span class="rjc-fam">' + svg(DATA.families[j.family].icon) + esc(DATA.families[j.family].name) + '</span>' +
      '</button>';
    }).join('');
    var relicFull = s.relics.length >= DATA.balance.relicMax;
    var relics = r.relics.map(function (id) {
      var rl = DATA.relicMap[id];
      if (!rl) return '';
      var famLabel = rl.family ? DATA.families[rl.family].name : '공용';
      return '<button class="relic-pick" data-act="pick-reward" data-kind="relic" data-id="' + id + '" ' + (relicFull ? 'disabled' : '') + '>' +
        '<span class="rp-ico">' + svg(rl.icon) + '</span>' +
        '<span class="rp-meta"><span class="rp-name">' + esc(rl.name) + '</span><span class="rp-desc">' + esc(rl.desc) + '</span><span class="rp-fam">' + esc(famLabel) + ' 유물</span></span>' +
      '</button>';
    }).join('');
    return modalWrap('' +
      '<div class="modal-head"><div class="mh-ico">' + svg('ui_trophy') + '</div><div class="modal-title">WAVE CLEAR!<small>' + esc(s.battle ? s.battle.stageName : '') + ' · 보상 1개를 선택하세요</small></div></div>' +
      '<div class="reward-gold">' + svg('stat_gold') + '+' + fmt(r.gold) + '<small>골드 획득</small></div>' +
      '<div class="section-label">' + svg('ui_shop') + '신규 직종 모집 <small>' + (noSlot ? '빈 슬롯이 없어요' : '1명 선택') + '</small></div>' +
      '<div class="reward-jobs">' + jobs + '</div>' +
      '<div class="section-label">' + svg('stat_relic') + '유물 3지선다 <small>' + (relicFull ? '선반이 가득 찼어요' : '1개 선택') + '</small></div>' +
      '<div class="reward-relics">' + relics + '</div>' +
      '<button class="btn-skip" data-act="skip-reward">' + svg('ui_close', '', 12) + ' 건너뛰기</button>', 'reward-modal');
  }
  function trinketModalHtml(s) {
    var o = s.trinketOffer; if (!o) return '';
    if (!o.picked) {
      var list = o.choices.map(function (id) {
        var t = DATA.trinketMap[id]; if (!t) return '';
        return '<button class="trinket-pick" data-act="pick-trinket" data-id="' + id + '">' +
          '<span class="tp-ico">' + svg(t.icon) + '</span>' +
          '<span class="rp-meta"><span class="tp-name">' + esc(t.name) + '</span><span class="tp-desc">' + esc(t.desc) + '</span></span>' +
        '</button>';
      }).join('');
      return modalWrap('' +
        '<div class="modal-head"><div class="mh-ico" style="background:linear-gradient(180deg,#7ff5dd,#148f76)">' + svg('stat_trinket') + '</div><div class="modal-title">액트 보스 격파!<small>장신구 1개를 골라 파티원 1명을 변이시키세요</small></div></div>' +
        '<div class="trinket-list">' + list + '</div>' +
        '<button class="btn-skip" data-act="skip-trinket">' + svg('ui_close', '', 12) + ' 건너뛰기</button>', 'trinket-modal');
    }
    var tr = DATA.trinketMap[o.picked];
    var picks = '';
    for (var slot = 0; slot < 4; slot++) {
      var u = s.party[slot]; if (!u) continue;
      var job = DATA.jobMap[u.jobId];
      picks += '<button class="unit-pick" data-act="attach-trinket" data-slot="' + slot + '">' +
        '<img src="art/' + job.art + '.webp" alt="">' +
        '<span><span class="up-name">' + esc(job.name) + '</span><br><span class="up-sub">' + (u.trinket ? '기존: ' + esc(DATA.trinketMap[u.trinket].name) : '장신구 없음') + '</span></span>' +
      '</button>';
    }
    return modalWrap('' +
      '<div class="modal-head"><div class="mh-ico" style="background:linear-gradient(180deg,#7ff5dd,#148f76)">' + svg(tr.icon) + '</div><div class="modal-title">' + esc(tr.name) + '<small>' + esc(tr.desc) + '</small></div></div>' +
      '<div class="section-label">' + svg('stat_trinket') + '장착할 파티원 선택</div>' +
      '<div class="unit-pick-row">' + picks + '</div>', 'trinket-modal');
  }
  function eventModalHtml(s) {
    var ev = s.event; if (!ev) return '';
    var choices = ev.choices.map(function (c) {
      var cant = c.cost && s.gold < c.cost;
      return '<button class="btn btn-dark choice-btn ' + (cant ? 'cant' : '') + '" data-act="event-choice" data-id="' + c.id + '" ' + (cant ? 'disabled' : '') + '>' + svg('ui_arrow_up') + esc(c.label) + '</button>';
    }).join('');
    return modalWrap('' +
      '<div class="event-art" style="background-image:url(\'art/' + ev.art + '.webp\')"></div>' +
      '<div class="event-title">' + esc(ev.name) + '</div>' +
      '<div class="event-text">' + esc(ev.text) + '</div>' +
      '<div class="event-choices">' + choices + '</div>', 'event-modal');
  }
  function resultModalHtml(s) {
    var r = s.result; if (!r) return '';
    var win = !!r.win;
    var jobs = (r.jobs || []).map(function (jid) {
      var j = DATA.jobMap[jid]; if (!j) return '';
      var col = (App.meta.collection || {})[jid] || {};
      var stars = svg(col.silver ? 'stat_star_silver' : 'stat_star_empty') + svg(col.gold ? 'stat_star_gold' : 'stat_star_empty');
      return '<div class="rp-card"><img src="art/' + j.art + '.webp" alt=""><div class="rp-n">' + esc(j.name) + '</div><div class="rp-stars">' + stars + '</div></div>';
    }).join('');
    return modalWrap('' +
      '<div class="result-banner ' + (win ? 'win' : 'lose') + '"><div><div class="rb-main">' + (win ? 'VICTORY!' : 'DEFEAT') + '</div><div class="rb-sub">' + (win ? '고대 드래곤을 쓰러뜨리고 원정을 완주했다!' : '원정이 여기서 끝났다… 다시 도전하자!') + '</div></div></div>' +
      '<div class="result-stats">' +
        '<div class="rs-box"><div class="rs-label">' + svg('stat_wave') + '도달</div><div class="rs-val">' + r.totalWave + '/12</div></div>' +
        '<div class="rs-box"><div class="rs-label">' + svg('stat_boss') + '처치</div><div class="rs-val">' + fmt(r.kills || 0) + '</div></div>' +
        '<div class="rs-box"><div class="rs-label">' + svg('stat_gold') + '벌은 골드</div><div class="rs-val">' + fmt(r.goldEarned || 0) + '</div></div>' +
      '</div>' +
      '<div class="section-label">' + svg('ui_camp') + '함께한 파티 <small>' + (win ? '금별 획득!' : '보스 격파 시 은별') + '</small></div>' +
      '<div class="result-party">' + jobs + '</div>' +
      '<div class="result-actions">' +
        '<button class="btn btn-lg btn-block" data-act="start-run">' + svg('ui_sword_big') + '새 원정</button>' +
        '<button class="btn btn-dark btn-block" data-act="go-title">' + svg('ui_camp') + '타이틀로</button>' +
      '</div>', 'result-modal');
  }
  function pauseModalHtml() {
    var s = st(); if (!s || !s.battle) return '';
    return '<div class="modal-backdrop"><div class="modal-card center pause-card" data-stop="1">' +
      '<div class="mh-ico" style="margin:0 auto">' + svg('ui_pause') + '</div>' +
      '<div class="pause-title">일시정지</div>' +
      '<div class="pause-wave">ACT ' + s.battle.act + ' · WAVE ' + s.battle.wave + '/4 — ' + esc(s.battle.stageName) + '</div>' +
      '<button class="btn btn-block btn-lg" data-act="resume-battle">' + svg('ui_play') + '전투 계속</button>' +
      '</div></div>';
  }

  /* =========================================================
   * 메인 렌더
   * ========================================================= */
  function render() {
    var root = document.getElementById('app'); if (!root) return;
    clearTimers();
    clearFx();
    var s = st();
    var html = '';
    if (App.ui.view === 'codex') {
      html = codexHtml();
    } else if (App.ui.view === 'title' || !s) {
      html = titleHtml();
    } else if (s.phase === 'battle' && s.battle) {
      if (App.paused) {
        html = battleBaseHtml(s, s.battle) + pauseModalHtml();
      } else {
        html = battleBaseHtml(s, s.battle);
      }
    } else if (s.phase === 'reward' && s.reward) {
      html = (s.battle ? battleBaseHtml(s, s.battle) : campBaseHtml(s)) + rewardModalHtml(s);
    } else if (s.phase === 'trinket' && s.trinketOffer) {
      html = campBaseHtml(s) + trinketModalHtml(s);
    } else if (s.phase === 'event' && s.event) {
      html = campBaseHtml(s) + eventModalHtml(s);
    } else if (s.phase === 'result' && s.result) {
      html = (s.battle ? battleBaseHtml(s, s.battle) : campBaseHtml(s)) + resultModalHtml(s);
    } else {
      html = campBaseHtml(s);
    }
    root.innerHTML = html;
    App._battleDom = null;
    if (s && s.phase !== 'title') {
      if (s.battle && (s.phase === 'battle' || s.phase === 'reward' || s.phase === 'result')) {
        syncBattleUnits(true);
        updateBattleHud();
        var battleScreen = document.getElementById('battle-screen');
        App._battleDom = battleScreen;
      }
    }
    updateBgm();
  }

  function updateBgm() {
    try {
      var a = au(); if (!a) return;
      var s = st();
      if (App.ui.view === 'title' || App.ui.view === 'codex') { a.playBgm('tavern'); return; }
      if (s && (s.phase === 'battle' || s.phase === 'reward' || s.phase === 'result') && s.battle) a.playBgm('dungeon');
      else a.playBgm('tavern');
    } catch (e) { }
  }

  /* =========================================================
   * 전투 연출 (FX)
   * ========================================================= */
  function clearFx() {
    try {
      var fx = document.getElementById('fx-layer'); if (fx) fx.innerHTML = '';
      var cu = document.getElementById('cutin-layer'); if (cu) cu.innerHTML = '';
    } catch (e) { }
  }
  function appRect() {
    var app = document.getElementById('app');
    if (app && app.getBoundingClientRect) {
      var r = app.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return r;
    }
    return { left: 0, top: 0, width: 360, height: 720 };
  }
  function pointOf(uid, side) {
    var ar = appRect();
    var el = uid ? document.getElementById('uid-' + uid) : null;
    if (el && el.getBoundingClientRect) {
      var r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        return { x: r.left + r.width / 2 - ar.left, y: r.top + r.height * 0.42 - ar.top };
      }
    }
    // 레이아웃이 없는 환경(jsdom 등) 폴백
    return { x: ar.width / 2 + (uid && uid.length % 2 ? 22 : -22), y: side === 'enemy' ? ar.height * 0.27 : ar.height * 0.66 };
  }
  function spawnPop(uid, side, text, cls) {
    try {
      var p = pointOf(uid, side);
      var el = document.createElement('div');
      el.className = 'dmg-pop ' + (cls || '');
      el.textContent = text;
      el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
      var fx = document.getElementById('fx-layer'); if (!fx) return;
      fx.appendChild(el);
      later(function () { try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e) { } }, 1000);
    } catch (e) { }
  }
  function spawnFx(className, uid, side, text) {
    try {
      var p = pointOf(uid, side);
      var el = document.createElement('div');
      el.className = className;
      el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
      if (text) el.textContent = text;
      var fx = document.getElementById('fx-layer'); if (!fx) return;
      fx.appendChild(el);
      later(function () { try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e) { } }, 700);
    } catch (e) { }
  }
  function cardEl(uid) { try { return document.getElementById('uid-' + uid); } catch (e) { return null; } }
  function flashCard(uid, cls, ms) {
    var el = cardEl(uid); if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    later(function () { try { el.classList.remove(cls); } catch (e) { } }, ms || 280);
  }
  function showBubble(uid, text) {
    var el = cardEl(uid); if (!el || !text) return;
    try {
      var old = el.querySelector('.bubble'); if (old) old.parentNode.removeChild(old);
      var b = document.createElement('div');
      b.className = 'bubble'; b.textContent = text;
      el.appendChild(b);
      later(function () { try { if (b.parentNode) b.parentNode.removeChild(b); } catch (e) { } }, 1700);
    } catch (e) { }
  }
  function shake(kind) {
    var el = document.getElementById('battle-screen'); if (!el) return;
    var cls = kind === 'hard' ? 'shake-hard' : 'shake-light';
    el.classList.remove('shake-hard', 'shake-light');
    void el.offsetWidth;
    el.classList.add(cls);
    later(function () { try { el.classList.remove(cls); } catch (e) { } }, kind === 'hard' ? 360 : 240);
  }
  function screenFlash(kind) {
    try {
      var el = document.createElement('div');
      el.className = 'flash-fx ' + (kind || '');
      var cu = document.getElementById('cutin-layer'); if (!cu) return;
      cu.appendChild(el);
      later(function () { try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e) { } }, 240);
    } catch (e) { }
  }
  function setCaption(text) {
    var el = document.getElementById('battle-caption'); if (!el) return;
    el.textContent = text;
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
  }
  function unitName(uid) {
    var s = st(); if (!s || !s.battle) return '';
    for (var i = 0; i < s.battle.units.length; i++) if (s.battle.units[i].uid === uid) return s.battle.units[i].name;
    return '';
  }

  function playEvents(events) {
    var s = st(); if (!s || !s.battle) return;
    var b = s.battle;
    events.forEach(function (ev) {
      try {
        var el;
        switch (ev.type) {
          case 'battleStart': {
            if (ev.boss) {
              var cu = document.getElementById('cutin-layer');
              if (cu) {
                cu.insertAdjacentHTML('beforeend', '<div class="boss-banner"><div class="bb-main">BOSS</div><div class="bb-name">' + esc(ev.stageName) + '</div></div>');
                later(function () { try { var bb = cu.querySelector('.boss-banner'); if (bb) bb.remove(); } catch (e) { } }, 1800);
              }
              sfx('boss'); vibrate(60); setCaption('BOSS — ' + ev.stageName);
            } else {
              var cu2 = document.getElementById('cutin-layer');
              if (cu2) {
                cu2.insertAdjacentHTML('beforeend', '<div class="wave-banner"><div class="wb-main">WAVE ' + ev.wave + '</div><div class="wb-name">' + esc(ev.stageName) + '</div></div>');
                later(function () { try { var wb = cu2.querySelector('.wave-banner'); if (wb) wb.remove(); } catch (e) { } }, 1400);
              }
              sfx('wave'); setCaption('ACT ' + ev.act + ' · WAVE ' + ev.wave + ' — ' + ev.stageName);
            }
            break;
          }
          case 'attack': {
            el = cardEl(ev.uid);
            if (el) {
              var cls = ev.side === 'ally' ? 'dash-up' : 'dash-down';
              el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
              later(function () { try { el.classList.remove(cls); } catch (e) { } }, 250);
            }
            sfx('dash');
            break;
          }
          case 'skill': {
            if (ev.uid && unitName(ev.uid)) setCaption(unitName(ev.uid) + ' — ' + ev.name + '!');
            if (ev.name && (ev.name.indexOf('파이어볼') >= 0 || ev.name.indexOf('폭발') >= 0)) { sfx('explode'); }
            else if (ev.name && (ev.name.indexOf('베기') >= 0 || ev.name.indexOf('권') >= 0 || ev.name.indexOf('필살') >= 0)) sfx('slash');
            else if (ev.name && ev.name.indexOf('주사위') >= 0) sfx('dice');
            else sfx('tab');
            break;
          }
          case 'damage': {
            el = cardEl(ev.uid);
            if (ev.crit) {
              flashCard(ev.uid, 'is-crit', 280);
              spawnPop(ev.uid, ev.side, String(ev.amount), 'crit ' + (ev.element === 'fire' ? 'fire' : (ev.element === 'holy' ? 'holy' : '')));
              spawnFx('slash-fx', ev.uid, ev.side);
              spawnFx('burst-fx', ev.uid, ev.side);
              sfx('crit'); vibrate(25); shake('hard'); screenFlash('');
              App._hitstopUntil = App.clock() + 55;
            } else {
              flashCard(ev.uid, 'is-hit', 180);
              var pcls = ev.element === 'fire' ? 'fire' : (ev.element === 'holy' ? 'holy' : '');
              spawnPop(ev.uid, ev.side, String(ev.amount), pcls);
              if (!ev.dot) sfx('hit');
              if (ev.amount >= 18) shake('light');
            }
            break;
          }
          case 'block': {
            spawnPop(ev.uid, ev.side, ev.ward ? 'BLOCK' : (ev.amount > 0 ? 'BLOCK ' + ev.amount : 'BLOCK'), 'block');
            flashCard(ev.uid, 'shield-gain', 300);
            sfx('block');
            break;
          }
          case 'heal': {
            spawnPop(ev.uid, ev.side, '+' + ev.amount, 'heal');
            sfx('heal');
            break;
          }
          case 'shield': {
            spawnPop(ev.uid, ev.side, '+' + ev.amount, 'shield');
            flashCard(ev.uid, 'shield-gain', 320);
            sfx('block');
            break;
          }
          case 'dodge': {
            spawnPop(ev.uid, ev.side, 'MISS', 'dodge');
            flashCard(ev.uid, 'dodged', 260);
            sfx('dodge');
            break;
          }
          case 'death': {
            el = cardEl(ev.uid);
            if (el) { el.classList.add('dead'); el.classList.remove('dash-up', 'dash-down'); }
            spawnFx('slash-fx', ev.uid, ev.side);
            spawnPop(ev.uid, ev.side, 'DOWN', 'block');
            if (ev.boss) { sfx('bossdown'); shake('hard'); screenFlash('pink'); vibrate(70); spawnFx('burst-fx', ev.uid, ev.side); App._hitstopUntil = App.clock() + 80; }
            else sfx('death');
            break;
          }
          case 'revive': {
            el = cardEl(ev.uid);
            if (el) { el.classList.remove('dead'); el.classList.remove('revived'); void el.offsetWidth; el.classList.add('revived'); }
            spawnPop(ev.uid, ev.side, 'REVIVE!', 'heal');
            sfx('levelup');
            break;
          }
          case 'bubble': {
            showBubble(ev.uid, ev.text);
            break;
          }
          case 'summon': {
            sfx('summon');
            spawnPop(ev.uid, ev.side, 'SUMMON', 'shield');
            setCaption(ev.name + ' 소환!');
            break;
          }
          case 'relic': {
            var chip = document.querySelector('[data-relic="' + ev.id + '"]');
            if (chip) {
              chip.classList.remove('firing'); void chip.offsetWidth; chip.classList.add('firing');
              var cr = chip.getBoundingClientRect();
              var ar = appRect();
              if (cr.width > 0 && cr.height > 0) {
                var re = document.createElement('div');
                re.className = 'ring-fx';
                re.style.left = (cr.left + cr.width / 2 - ar.left) + 'px';
                re.style.top = (cr.top + cr.height / 2 - ar.top) + 'px';
                var fx = document.getElementById('fx-layer');
                if (fx) { fx.appendChild(re); later(function () { try { if (re.parentNode) re.parentNode.removeChild(re); } catch (e) { } }, 660); }
              }
            }
            // 연쇄 피치: 짧은 간격으로 이어지면 반음씩 상승
            var nowT = App.clock();
            if (nowT - App._relicPitchAt < 700) App._relicPitchCount++;
            else App._relicPitchCount = 0;
            App._relicPitchAt = nowT;
            var step = Math.min(12, Math.max(ev.chain || 0, App._relicPitchCount));
            sfx('relic', step);
            vibrate(15);
            setCaption('유물 발동 — ' + ev.name + '!');
            break;
          }
          case 'item': {
            var ib = document.querySelector('[data-item="' + ev.id + '"]');
            if (ib) { ib.classList.remove('used'); void ib.offsetWidth; ib.classList.add('used'); }
            setCaption('아이템 — ' + ev.name + '!');
            if (ev.id === 'potion') { sfx('item_potion'); }
            else if (ev.id === 'firebomb') { sfx('item_bomb'); shake('hard'); screenFlash('fire'); vibrate(40); App._hitstopUntil = App.clock() + 60; }
            else if (ev.id === 'smoke') { sfx('item_smoke'); screenFlash('cyan'); }
            else if (ev.id === 'stun') { sfx('item_stun'); screenFlash('cyan'); }
            break;
          }
          case 'status': {
            if (ev.kind === 'mark') spawnPop(ev.uid, null, 'MARK', 'block');
            break;
          }
          case 'gold': {
            var gp = document.getElementById('gold-pill');
            if (gp) { gp.classList.remove('flash'); void gp.offsetWidth; gp.classList.add('flash'); }
            var gv = document.getElementById('gold-val'); if (gv) gv.textContent = fmt(s.gold);
            sfx('coin');
            break;
          }
          case 'battleEnd': {
            if (ev.won) { sfx('victory'); vibrate(50); } else { sfx('defeat'); shake('hard'); }
            break;
          }
        }
      } catch (e) { /* 연출 실패가 게임을 막지 않게 */ }
    });
  }

  /* =========================================================
   * 메인 루프
   * ========================================================= */
  function loop() {
    try {
      var real = App.clock();
      if (App._lastReal === null) App._lastReal = real;
      var dtReal = Math.max(0, Math.min(250, real - App._lastReal));
      App._lastReal = real;
      if (App._hitstopUntil && real < App._hitstopUntil) dtReal = 0; // 히트스톱(30~80ms)
      var s = st();
      if (s && s.phase === 'battle' && s.battle && !App.paused && !s.battle.over) {
        var dt = dtReal * speed();
        if (dt > 0) eng().tickBattle(s, dt);
        var evs = eng().drainEvents(s);
        if (evs.length) playEvents(evs);
        if (s.phase === 'battle') {
          syncBattleUnits();
          updateBattleHud();
        } else {
          // 전투 종료 → 보상/결과 화면 (한 번만)
          App.paused = false;
          saveRun();
          render();
        }
      } else if (s && s.phase === 'battle' && s.battle && !App.paused) {
        // 이미 over 인데 phase 가 battle 인 경우 방어
        var evs2 = eng().drainEvents(s);
        if (evs2.length) playEvents(evs2);
        if (s.phase !== 'battle') { saveRun(); render(); }
      }
      if (s && s.phase === 'battle' && s.battle && App._battleDom) updateBattleHud();
    } catch (e) { /* 무한 오류 방지 */ }
  }
  function rafLoop() {
    App.loop();
    if (!App._manual && typeof requestAnimationFrame === 'function') App._raf = requestAnimationFrame(rafLoop);
  }

  /* =========================================================
   * 토스트
   * ========================================================= */
  var toastTimer = null;
  function toast(msg, isErr) {
    var el = document.getElementById('toast'); if (!el) return;
    el.textContent = msg;
    el.className = 'toast show' + (isErr ? ' err' : '');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { try { el.className = 'toast'; } catch (e) { } }, 1700);
  }

  var ERR = {
    gold: '골드가 부족해!', full: '파티 슬롯이 가득 찼어!', relic_full: '유물 선반이 가득 찼어!',
    last: '마지막 파티원은 해고할 수 없어!', cooldown: '아직 쿨다운 중이야!', empty: '충전이 없어! 상점에서 보충하자.',
    no_battle: '전투 중에만 쓸 수 있어!', phase: '지금은 할 수 없어!', choice: '고를 수 없는 선택이야!', sold: '이미 고용한 카드야!'
  };
  function errToast(res) { toast(ERR[res.reason] || '할 수 없어요', true); sfx('fail'); }

  /* =========================================================
   * 액션 처리
   * ========================================================= */
  function actData(el) {
    var d = el && el.dataset ? el.dataset : {};
    return { id: d.id || '', idx: d.idx, slot: d.slot, kind: d.kind, item: d.item, relic: d.relic };
  }
  function handleAct(act, el) {
    var d = actData(el);
    var s = st();
    switch (act) {
      case 'start-run': {
        startNewRun();
        return;
      }
      case 'continue-run': {
        if (!App.state) { startNewRun(); return; }
        App.ui.view = 'game'; App.paused = false; App._lastReal = null;
        sfx('tab'); render();
        return;
      }
      case 'go-title': {
        App.ui.view = 'title'; App.paused = false; App.ui.selectedSlot = -1;
        saveMeta(); if (App.state && App.state.phase !== 'battle') saveRun();
        sfx('tab'); render();
        return;
      }
      case 'open-codex': App.ui.view = 'codex'; sfx('tab'); render(); return;
      case 'close-codex': App.ui.view = 'title'; sfx('tab'); render(); return;
      case 'toggle-bgm': { var a = au(); if (a) { var v = a.toggleBgm(); toast(v ? '배경음악 ON' : '배경음악 OFF'); } sfx('click'); render(); return; }
      case 'toggle-sfx': { var a2 = au(); if (a2) { var v2 = a2.toggleSfx(); toast(v2 ? '효과음 ON' : '효과음 OFF'); } render(); return; }
      case 'relic-info': {
        if (!d.id) return;
        var rl = DATA.relicMap[d.id];
        if (rl) { toast(rl.name + ' — ' + rl.desc); sfx('click'); }
        return;
      }
      case 'slot-select': {
        if (!s || s.phase !== 'camp') return;
        var slot = parseInt(d.slot, 10);
        if (isNaN(slot)) return;
        var sel = App.ui.selectedSlot;
        if (sel < 0) {
          if (!s.party[slot]) { sfx('fail'); return; }
          App.ui.selectedSlot = slot; sfx('card'); render();
        } else if (sel === slot) {
          App.ui.selectedSlot = -1; sfx('click'); render();
        } else {
          var res = eng().swapSlots(s, sel, slot);
          App.ui.selectedSlot = -1;
          if (res.ok) { sfx('equip'); saveRun(); } else errToast(res);
          render();
        }
        return;
      }
      case 'sell-unit': {
        if (!s || s.phase !== 'camp' || App.ui.selectedSlot < 0) return;
        var r = eng().sellUnit(s, App.ui.selectedSlot);
        if (r.ok) { toast('해고 완료 — 골드 +' + r.gold); sfx('sell'); App.ui.selectedSlot = -1; saveRun(); render(); }
        else errToast(r);
        return;
      }
      case 'buy-job': {
        if (!s) return;
        var idx = parseInt(d.idx, 10);
        if (isNaN(idx)) return;
        var res2 = eng().buyJob(s, idx);
        if (res2.ok) { sfx('buy'); toast(DATA.jobMap[res2.unit.jobId].name + ' 고용!'); App.ui.selectedSlot = -1; saveRun(); render(); }
        else errToast(res2);
        return;
      }
      case 'reroll-shop': {
        if (!s) return;
        var rr = eng().rerollShop(s);
        if (rr.ok) { sfx('dice'); if (rr.cost > 0) toast('리롤 -' + rr.cost + '골드'); saveRun(); render(); }
        else errToast(rr);
        return;
      }
      case 'buy-item': {
        if (!s) return;
        var bi = eng().buyItem(s, d.id);
        if (bi.ok) { sfx('coin'); toast(DATA.sideItemMap[d.id].name + ' 충전 ×' + bi.charges); saveRun(); render(); }
        else errToast(bi);
        return;
      }
      case 'start-battle': {
        if (!s) return;
        var sb = eng().startBattle(s);
        if (!sb.ok) { errToast(sb); return; }
        App.ui.selectedSlot = -1; App.paused = false; App._lastReal = null;
        clearFx(); clearTimers();
        sfx('click');
        render();
        return;
      }
      case 'toggle-speed': {
        App.settings.speed = speed() === 2 ? 1 : 2;
        saveSpeed(); sfx('click');
        var sbtn = document.getElementById('speed-btn');
        if (sbtn) {
          sbtn.classList.toggle('on', speed() === 2);
          sbtn.innerHTML = svg(speed() === 2 ? 'ui_speed' : 'ui_speed_1x') + '<span>' + speed() + 'x</span>';
        }
        return;
      }
      case 'toggle-pause': {
        if (!s || s.phase !== 'battle') return;
        App.paused = !App.paused; sfx('click'); render();
        return;
      }
      case 'resume-battle': {
        App.paused = false; App._lastReal = null; sfx('click'); render();
        return;
      }
      case 'use-item': {
        if (!s || s.phase !== 'battle') { toast(ERR.no_battle, true); return; }
        var ui = eng().useItem(s, d.id);
        if (ui.ok) {
          // 쿨다운 즉시 표시 (이벤트의 item 연출은 다음 loop 에서)
          updateBattleHud();
        } else if (ui.reason === 'cooldown') {
          toast('아직 쿨다운 중이야! (' + Math.ceil(ui.remain / 1000) + '초)');
          sfx('fail');
        } else errToast(ui);
        return;
      }
      case 'pick-reward': {
        if (!s) return;
        var pr = eng().pickReward(s, d.kind, d.id);
        if (pr.ok) {
          sfx('loot'); vibrate(20);
          saveRun();
          render();
        } else errToast(pr);
        return;
      }
      case 'skip-reward': {
        if (!s) return;
        var ps = eng().pickReward(s, 'skip');
        if (ps.ok) { sfx('click'); saveRun(); render(); } else errToast(ps);
        return;
      }
      case 'pick-trinket': {
        if (!s) return;
        var pt = eng().pickTrinket(s, d.id);
        if (pt.ok) { App.ui.trinketStep = 1; sfx('equip'); render(); } else errToast(pt);
        return;
      }
      case 'attach-trinket': {
        if (!s) return;
        var at = eng().attachTrinket(s, parseInt(d.slot, 10));
        if (at.ok) {
          App.ui.trinketStep = 0;
          toast(DATA.trinketMap[at.trinket].name + ' 장착!');
          sfx('levelup'); vibrate(20);
          saveRun(); render();
        } else errToast(at);
        return;
      }
      case 'skip-trinket': {
        if (!s) return;
        var sk = eng().skipTrinket(s);
        if (sk.ok) { sfx('click'); saveRun(); render(); } else errToast(sk);
        return;
      }
      case 'event-choice': {
        if (!s) return;
        var ec = eng().chooseEvent(s, d.id);
        if (ec.ok) {
          if (ec.gold) toast('골드 +' + ec.gold);
          else if (ec.bonusAtk) toast('원정 공격력 +' + ec.bonusAtk);
          else if (ec.relic) toast(DATA.relicMap[ec.relic].name + ' 획득!');
          else if (ec.item) toast(DATA.sideItemMap[ec.item].name + ' 충전!');
          else toast('좋아, 계속 가자!');
          sfx('loot');
          saveRun(); render();
        } else errToast(ec);
        return;
      }
      case 'back-handled': return;
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      try { var a = au(); if (a && a.unlock) a.unlock(); } catch (e) { }
      var tgt = ev.target;
      var el = tgt && tgt.closest ? tgt.closest('[data-act]') : null;
      if (!el) return;
      if (el.disabled) return;
      var act = el.getAttribute('data-act');
      if (!act) return;
      sfx('click');
      handleAct(act, el);
    });
    document.addEventListener('pointerdown', function () {
      try { var a = au(); if (a && a.unlock) a.unlock(); } catch (e) { }
    }, { passive: true });
  }

  /* =========================================================
   * 초기화 · 안드로이드 브리지
   * ========================================================= */
  function init() {
    App.eng = E.createEngine(DATA, {
      seed: 20270102,
      now: function () { try { return App.clock(); } catch (e) { return Date.now(); } }
    });
    loadSettings();
    App.meta = loadMeta();
    var saved = loadRun();
    App.state = saved || null;
    App.ui.view = 'title';
    App.ui.selectedSlot = -1;
    App.paused = false;
    App._lastReal = null;
    render();
    if (!App._manual && !window.__LPF_NO_AUTOSTART && typeof requestAnimationFrame === 'function') {
      if (!App._raf) App._raf = requestAnimationFrame(rafLoop);
    }
  }

  App.init = init;
  App.loop = loop;
  App.render = render;
  App.save = function () { saveMeta(); saveRun(); };
  App.toast = toast;
  App.handleAct = handleAct;
  App.handleClick = function (act, id) { handleAct(act, { dataset: { id: id || '' } }); };
  App.now = function () { return App.clock(); };
  App.speed = speed;
  App._playEvents = playEvents;
  App._fx = { spawnPop: spawnPop, spawnFx: spawnFx, flashCard: flashCard, showBubble: showBubble, shake: shake };

  // Android 뒤로 가기: 앱이 처리하면 true
  window.__tavernHandleBack = function () {
    try {
      var s = st();
      if (App.ui.view === 'codex') { App.ui.view = 'title'; render(); return true; }
      if (App.paused && s && s.phase === 'battle') { App.paused = false; App._lastReal = null; render(); return true; }
      if (s && s.phase === 'battle') { App.paused = true; render(); return true; }
      if (App.ui.selectedSlot >= 0) { App.ui.selectedSlot = -1; render(); return true; }
      if (s && s.phase === 'camp') { App.ui.view = 'title'; sfx('tab'); render(); return true; }
      if (s && s.phase === 'result') { App.ui.view = 'title'; render(); return true; }
      if (s && (s.phase === 'reward' || s.phase === 'trinket' || s.phase === 'event')) return true;
      return false;
    } catch (e) { return false; }
  };

  window.__lpfLifecycle = function (kind) {
    try {
      var a = au();
      if (kind === 'pause') {
        if (a && a.pauseAll) a.pauseAll();
        var s = st();
        if (s && s.phase === 'battle' && !App.paused) { App.paused = true; render(); }
      } else {
        if (a && a.resumeAll) a.resumeAll();
        App._lastReal = null;
      }
    } catch (e) { }
  };

  if (typeof window !== 'undefined' && window.__LPF_NO_AUTOSTART) {
    App._manual = true;
    bindEvents();
  } else if (typeof window !== 'undefined') {
    bindEvents();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();
