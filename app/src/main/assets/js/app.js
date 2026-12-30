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
    state: null, eng: null, ui: {}, timer: null, clock: function () { return Date.now(); }
  };
  window.LPFApp = App;

  function eng() { return App.eng; }
  function st() { return App.state; }
  function now() { return App.clock(); }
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
    var raw = null;
    try { raw = LS ? LS.getItem(SAVE_KEY) : null; } catch (e) { raw = null; }
    var state = null;
    if (raw) { try { state = JSON.parse(raw); if (!state || state.v !== 1) state = null; } catch (e) { state = null; } }
    var seed = ((t >>> 0) ^ (raw ? raw.length * 2654435761 : 0) ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
    App.eng = E.createEngine(DATA, { seed: seed, now: function () { return App.clock(); } });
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
      confirmReset: false, lastHubRender: 0, hpPrev: {}, toast: '', toastUntil: 0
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
      App.eng.tick(App.state, t);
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

  function renderIntro() {
    var lines = DATA.intro.map(function (l) { return '<p class="intro-line">' + esc(l) + '</p>'; }).join('');
    return '<div class="intro-screen"><div class="intro-lines">' + lines + '</div>' +
      '<div class="intro-actions"><button class="btn" data-act="intro-next">터치하여 계속 ▸</button></div></div>';
  }
  function renderTitle() {
    var s = st();
    var foot = s.expedition ? ('원정 진행 중 — ' + esc(s.expedition.quest.title)) : (s.members.length + '명의 파티원 · ' + fmt(s.gold) + 'G');
    return '<div class="title-screen" data-act="title-start">' +
      '<div class="title-emblem"><img src="' + art('tom') + '" alt=""></div>' +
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
      '<span class="pill">💰 ' + fmt(s.gold) + ' G</span></div>';
    if (s.expedition) {
      var exp = s.expedition;
      var nextTxt = '';
      if (exp.phase === 'move') nextTxt = '이동까지 ' + fmtMMSS(exp.nextAt - now());
      else if (exp.phase === 'choice') nextTxt = '선택 대기 중!';
      else if (exp.phase === 'battle') nextTxt = '전투 중';
      h += '<div class="hub-banner"><span class="grow">⚔️ 원정 진행 중 — ' + esc(exp.quest.title) + ' (' + nextTxt + ')</span>' +
        '<button class="btn small" data-act="back-to-exp">탐험 화면으로</button></div>';
    }
    h += '<div class="hub-body">';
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

    h += '<div class="panel"><h2>⚙️ 저장</h2><p class="muted">진행 상황은 기기 안에만 자동 저장됩니다. (인터넷 권한 없음)</p>' +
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
        return '<div class="lg' + (l.highlight ? ' hl' : '') + '"><span class="tm">' + fmtClock(l.t - rec.startedAt) + '</span>' + esc(l.text) + (l.auto ? ' <span class="muted">[방치]</span>' : '') + '</div>';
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
  function renderExpedition() {
    var s = st(), e = eng(), ui = App.ui, exp = s.expedition, t = now();
    if (!exp) return '';
    var dungeon = DATA.dungeonMap[exp.dungeonId];
    var h = '<div class="exp">';
    // ① 상단
    h += '<div class="exp-top"><div class="grow"><div class="et-title">' + esc(exp.quest.title) + '</div>' +
      '<div class="et-goal">🎯 ' + esc(exp.objective.label) + ' ' + Math.min(exp.objective.count, exp.objective.progress) + '/' + exp.objective.count + (exp.objective.done ? ' <b style="color:#8fe08f">✔ 달성!</b>' : '') + ' · 📍 ' + esc(dungeon.name) + '</div></div>' +
      '<div class="right"><div class="et-gold">💰 ' + fmt(exp.loot.gold) + 'G</div>' +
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
        return '<div class="lg k-' + l.kind + '"><span class="tm">' + fmtClock(l.t - exp.startedAt) + '</span>' + esc(l.text) + (l.auto ? '<span class="auto">[방치]</span>' : '') + '</div>';
      }).join('') + '</div></div>';

    // ② 중앙 무대
    h += '<div class="exp-stage">';
    if (exp.phase === 'battle' && exp.battle) {
      h += '<div class="stage-battle">' + exp.battle.enemies.map(function (en) {
        var redPct = Math.round((1 - en.hp / en.maxHp) * 100);
        var dead = !en.alive;
        var fled = en.fled || en.vanish;
        var tag = en.kind === 'boss' ? '<span class="ec-tag boss">BOSS</span>' : en.kind === 'strong' || en.kind === 'elite' ? '<span class="ec-tag">강적</span>' : '';
        if (en.wraith) tag += '<span class="ec-tag wraith" style="left:auto;right:3px">👻 물리면역</span>';
        return '<div class="enemy-card' + (dead ? ' dead' : '') + (fled ? ' fled' : '') + (en.justHit ? ' hit' : '') + '">' +
          '<div class="ec-art"><img src="' + art(en.art) + '" alt=""><div class="ec-red" style="height:' + (dead ? 100 : redPct) + '%"></div>' + tag + '</div>' +
          '<div class="ec-name">' + esc(en.label || en.name) + (en.summoned ? ' 🦴' : '') + '</div>' +
          '<div class="ec-hp"><i style="width:' + Math.round(en.hp / en.maxHp * 100) + '%"></i></div></div>';
      }).join('') + '</div>';
    } else {
      // 이동 컷신
      var node = exp.nodes[exp.idx];
      var progress = 0, remain = 0, caption = '';
      if (exp.phase === 'move' && node) {
        var dur = node.dur || 1;
        remain = Math.max(0, exp.nextAt - t);
        progress = Math.max(0, Math.min(100, Math.round((1 - remain / dur) * 100)));
        caption = node.text;
      } else if (exp.phase === 'choice' && exp.pending) {
        caption = '【' + exp.pending.title + '】 ' + (exp.pending.desc || '');
      }
      h += '<div class="stage-travel"><div class="stage-caption">' + esc(caption) + '</div>' +
        '<div class="stage-silhouette left">🚶</div><div class="stage-silhouette right">🎒</div>' +
        '<div class="stage-ground"></div>' +
        '<div class="stage-progress-label">' + (exp.phase === 'move' ? '이동 중… ' + Math.ceil(remain / 1000) + '초' : '잠시 멈춤') + '</div>' +
        '<div class="stage-progress"><i style="width:' + progress + '%"></i></div></div>';
    }
    h += '</div>';

    // ③ 파티원 카드
    var selectable = exp.phase === 'choice' && exp.pending && exp.pending.kind !== 'mimic';
    h += '<div class="exp-party">';
    exp.members.forEach(function (m) {
      var ratio = Math.max(0, Math.min(1, m.hp / m.maxHp));
      var dropPx = m.down ? 64 : Math.round((1 - ratio) * 30);
      var hpCls = ratio > 0.55 ? '' : ratio > 0.28 ? 'mid' : 'low';
      var prev = ui.hpPrev[m.id];
      var hitCls = (prev !== undefined && m.hp < prev && !m.down) ? ' hit' : '';
      ui.hpPrev[m.id] = m.hp;
      var isSel = ui.assign === m.id;
      var bubble = (m.bubble && m.bubble.until > t) ? '<div class="p-bubble">' + esc(m.bubble.text) + '</div>' : '';
      h += '<div class="p-card' + (m.down ? ' down' : '') + (selectable && !m.down ? ' selectable' : '') + (isSel ? ' selected' : '') + hitCls + '" style="transform:translateY(' + dropPx + 'px)" data-act="' + (selectable && !m.down ? 'select-member' : '') + '" data-id="' + m.id + '">' +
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
      h += '<div class="eb-prompt">' + esc(pend.title) + '<div class="eb-desc">' + esc(pend.desc || '') + '</div></div>';
      if (pend.kind !== 'mimic') {
        var sel = null;
        exp.members.forEach(function (m) { if (m.id === ui.assign) sel = m; });
        h += '<div class="eb-assignee">담당: <b>' + (sel ? esc(sel.name) + ' (' + esc(sel.jobName) + ')' : '미지정 — 자동으로 최적 담당') + '</b><span class="muted">파티 카드를 탭해 지정</span></div>';
      }
      pend.options.forEach(function (o) {
        var sub = '';
        if (o.stat !== 'none') {
          sub = 'DC ' + o.dc + ' · ' + (o.available ? esc(o.accessText || '전용 장신구로 확정 성공') : 'd20 + 스탯·직종·기질 보정');
        }
        h += '<button class="opt-btn' + (o.available ? ' access' : '') + '" data-act="choose-opt" data-id="' + o.id + '">' + esc(o.label) + (sub ? '<span class="opt-sub">' + sub + '</span>' : '') + '</button>';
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
      h += '<div class="exp-battle-actions">' +
        '<button class="btn blue" data-act="escape">🏃 도주 시도 <small>(' + escP + '%)</small></button>' +
        '<button class="btn red" data-act="smoke"' + (smokeCount > 0 ? '' : ' disabled') + '>💨 연막탄 <small>(80% · ' + smokeCount + '개)</small></button></div>';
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
      case 'tab': ui.tab = id; ui.confirmReset = false; render(); break;
      case 'subt': ui.shopTab = id; render(); break;
      case 'back-to-exp': if (s.expedition) { ui.screen = 'expedition'; render(); } break;
      case 'accept-quest':
        res = e.acceptQuest(s, id, t);
        if (res.ok) { ui.screen = 'expedition'; ui.logFilter = 'live'; ui.assign = null; ui.hpPrev = {}; save(); render(); }
        else toast(res.msg);
        break;
      case 'accept-promo':
        res = e.acceptPromotion(s, id, el.getAttribute('data-route'), t);
        if (res.ok) { ui.screen = 'expedition'; ui.logFilter = 'live'; ui.assign = null; ui.hpPrev = {}; save(); render(); }
        else toast(res.msg);
        break;
      case 'hire':
        res = e.hire(s, id, t);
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
      case 'close-modal': ui.modal = null; ui.recordId = null; render(); break;
      case 'close-result':
        if (s.lastResult) ui.seenResult = s.lastResult.recordId;
        s.lastResult = null;
        ui.resultOpen = false; ui.screen = 'hub'; ui.tab = 'tavern'; save(); render(); break;
      case 'shop-buy':
        res = e.buy(s, id, t); toast(res.msg); save(); render(); break;
      case 'sell-gear':
        res = e.sellGear(s, id); toast(res.msg); save(); render(); break;
      case 'sell-bag':
        res = e.sellBagItem(s, id, 1); toast(res.msg); save(); render(); break;
      case 'craft':
        res = e.craft(s, id); toast(res.msg); save(); render(); break;
      case 'disassemble':
        res = e.disassemble(s, id); toast(res.msg); save(); render(); break;
      case 'upgrade-backpack':
        res = e.upgradeBackpack(s); toast(res.msg); save(); render(); break;
      case 'unassign-cons':
        res = e.unassignConsumable(s, el.getAttribute('data-member'), parseInt(el.getAttribute('data-slot'), 10));
        if (!res.ok) toast(res.msg || '옮기지 못했습니다.'); save(); render(); break;
      case 'return-home':
        res = e.returnHome(s, t);
        if (res.ok) { ui.screen = 'hub'; ui.tab = 'tavern'; ui.assign = null; ui.hpPrev = {}; ui.modal = null; ui.resultOpen = !!s.lastResult; save(); render(); }
        break;
      case 'escape':
        res = e.escapeAttempt(s, false, t);
        if (!res.ok) toast(res.msg || '도주할 수 없습니다.');
        if (!s.expedition) checkResultPopup();
        save(); render(); break;
      case 'smoke':
        res = e.escapeAttempt(s, true, t);
        if (!res.ok) toast(res.msg || '연막탄이 없습니다.');
        if (!s.expedition) checkResultPopup();
        save(); render(); break;
      case 'choose-opt':
        res = e.choose(s, id, ui.assign, t);
        if (!res.ok) toast(res.msg || '선택할 수 없습니다.');
        ui.assign = null; if (!s.expedition) checkResultPopup(); save(); render(); break;
      case 'select-member':
        ui.assign = (ui.assign === id) ? null : id; render(); break;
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

  if (typeof window !== 'undefined' && !window.__LPF_NO_AUTOSTART) {
    var start = function () { bindEvents(); init(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  } else if (typeof document !== 'undefined') {
    bindEvents();
  }
})();
