/* 시작의 선술집 — 화면 앱
 *
 * 게임 규칙 계산은 js/engine.js 가 맡고, 이 파일은 그 결과를 화면에 그리고 입력을 받는다.
 * 저장은 localStorage 자동 저장 + 마지막 접속 시각 기반 오프라인 정산.
 */
(function () {
  'use strict';

  var DATA = window.TAVERN_DATA;
  if (!DATA) return;
  var E = window.TavernEngine.createEngine(DATA);
  var SAVE_KEY = DATA.config.saveKey || 'tavern.save.v1';
  var APP_VERSION = '1.2.0';

  var $ = function (sel) { return document.querySelector(sel); };
  var modalRoot = $('#modalRoot');
  var toastRoot = $('#toastRoot');
  var tutorialRoot = $('#tutorialRoot');

  var ui = {
    tab: 'home',
    series: null,
    codexSeries: null,
    revealTimer: null,
    revealMode: 'all',
    starFilter: false,
    tutorialStep: -1,
    tutorialPaused: false,
    lastJackpotToast: 0
  };

  function nf(n) { return Math.floor(n || 0).toLocaleString('ko-KR'); }
  function rf(n) { return (Math.round(n * 10) / 10).toFixed(1); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function stars(star) {
    var s = '';
    for (var i = 1; i <= 5; i++) s += i <= star ? '★' : '☆';
    return s;
  }
  function cur(currency) { return currency === 'mileage' ? '✦' : '◈'; }
  function rarityName(id) {
    var r = E.getRarity(id);
    return r ? r.ko : id;
  }

  /* ---------------- 저장 ---------------- */

  var state = loadState();

  function loadState() {
    var raw = null;
    try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { raw = null; }
    var st = E.load(raw, Date.now());
    if (!raw) {
      st.tutorialDone = false;
    }
    // 저장본을 열 때 이미 조건을 채운 자동 해금 팩이 있으면 바로 연다.
    ui.autoUnlockedOnLoad = E.checkAutoUnlock(st, Date.now());
    // 예전 저장본으로도 새 업적(고유 카드·신화 수집 등)이 빠짐없이 평가·지급되게 한다.
    ui.achievementsOnLoad = E.checkAchievements(st, Date.now());
    return st;
  }

  function save() {
    try { localStorage.setItem(SAVE_KEY, E.save(state)); } catch (e) { /* 사생활 보호 모드 등 */ }
  }

  /* ---------------- 화면 ---------------- */

  function renderAll() {
    renderHeader();
    renderHome();
    renderPacks();
    renderCodex();
    renderUpgrade();
    renderShop();
  }

  function renderHeader() {
    $('#pointsValue').textContent = nf(state.points);
    $('#mileageValue').textContent = nf(state.mileage);
    $('#rateValue').textContent = '+' + rf(E.pointsPerSecond(state)) + ' /초';
    var total = 0, owned = 0;
    E.allCards().forEach(function (c) {
      total += 1;
      if (state.collection[c.id]) owned += 1;
    });
    $('#brandSub').textContent = '대백과 ' + owned + '/' + total + ' · v' + APP_VERSION;
  }

  function setTab(tab) {
    ui.tab = tab;
    document.querySelectorAll('.screen').forEach(function (s) {
      s.classList.toggle('active', s.id === 'screen-' + tab);
    });
    document.querySelectorAll('.tab').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tab') === tab);
    });
    var screen = $('#screen-' + tab);
    try {
      if (screen && typeof screen.scrollIntoView === 'function') screen.scrollIntoView({ block: 'start' });
      window.scrollTo(0, 0);
    } catch (e) { /* jsdom 등 스크롤 미지원 환경 */ }
    if (tab === 'shop') { E.noteMarketVisit(state, Date.now()); save(); }
    if (tab === 'home') renderHome();
    if (tab === 'packs') renderPacks();
    if (tab === 'codex') renderCodex();
    if (tab === 'upgrade') renderUpgrade();
    if (tab === 'shop') renderShop();
  }

  /* 홈 */
  function renderHome() {
    $('#homePoints').textContent = nf(state.points);
    $('#homeRate').textContent = '+' + rf(E.pointsPerSecond(state)) + ' 포인트 / 초';

    var banner = $('#offlineBanner');
    var pend = state.pendingOffline;
    if (pend && pend.points > 0) {
      banner.innerHTML =
        '<div class="offline-banner"><span>자리를 비운 동안<br><b>' + nf(pend.points) + ' 포인트</b>가 쌓였다</span>' +
        '<button class="btn gold" data-action="claim-offline">받기</button></div>';
    } else {
      banner.innerHTML = '';
    }

    var row = $('#displayRow');
    if (!state.displayed.length) {
      row.innerHTML = [0, 1, 2].map(function () {
        return '<div class="slot"><span class="slot-hint">도감에서<br>카드를 진열하면<br>여기 놓인다</span></div>';
      }).join('');
    } else {
      var tiles = state.displayed.map(function (id) {
        var c = E.getCard(id);
        return c ? '<div class="slot filled">' + cardTile(c) + '</div>' : '';
      });
      for (var i = state.displayed.length; i < 3; i++) tiles.push('<div class="slot"><span class="slot-hint">빈자리</span></div>');
      row.innerHTML = tiles.join('');
    }

    var stats = E.allCards();
    var ownedCount = stats.filter(function (c) { return state.collection[c.id]; }).length;
    var maxRate = 0;
    E.allSeries().forEach(function (s) { maxRate = Math.max(maxRate, E.seriesStats(state, s.id).rate); });
    $('#homeStats').innerHTML =
      '<div class="stat"><b>' + ownedCount + '/' + stats.length + '</b><span>모은 카드</span></div>' +
      '<div class="stat"><b>' + nf(state.stats.packsOpened) + '</b><span>개봉한 팩</span></div>' +
      '<div class="stat"><b>' + Math.round(maxRate * 100) + '%</b><span>최고 수집률</span></div>';

    var traitRows = E.traitSummary(state).map(function (t) {
      return '<div class="trait-row' + (t.owned ? '' : ' off') + '">' +
        '<span class="tn">' + esc(t.name) + ' · ' + esc(t.trait) + '</span>' +
        '<span class="tv">' + esc(t.shown) + '</span></div>';
    });
    E.seriesTraitSummary(state).forEach(function (t) {
      traitRows.push('<div class="trait-row series' + (t.owned ? '' : ' off') + '">' +
        '<span class="tn">' + esc(t.seriesName) + ' · ' + esc(t.trait) + '</span>' +
        '<span class="tv">' + esc(t.shown) + '</span></div>');
    });
    $('#traitList').innerHTML = traitRows.join('');

    var seals = state.unlockedSeries.map(function (id) { return E.getSeries(id); }).filter(Boolean).map(function (s) {
      var m = state.master[s.id];
      if (m) return '<div class="seal">' + esc(m.title) + '<br>완성</div>';
      return '<div class="seal empty">' + esc(s.name) + '<br>미완성</div>';
    });
    E.lockedSeriesList(state).slice(0, 2).forEach(function (l) {
      seals.push('<div class="seal empty">???<br>봉인</div>');
    });
    $('#sealRow').innerHTML = seals.join('');

    renderQuests();

    var line = '한 잔 하지. 모험은 그다음이야.';
    if (state.master.tavern_of_beginnings) line = '대백과에 금장이 찍혔군. 자네가 이 집의 자랑일세.';
    else if (state.pendingOffline) line = '자리 비운 사이에도 불은 꺼지지 않았지.';
    else if (!Object.keys(state.collection).length) line = '첫 손님이군. 빈손으로 보내진 않겠네.';
    $('#tomLine').textContent = line;
  }

  /* 일일 선술집 의뢰 */
  function renderQuests() {
    var box = $('#homeQuests');
    if (!box) return;
    var dq = E.dailyQuestInfo(state, Date.now());
    var ready = dq.quests.filter(function (q) { return q.canClaim; }).length;
    var dateEl = $('#questDate');
    if (dateEl) dateEl.textContent = dq.date + (ready > 0 ? ' · 수령 가능 ' + ready + '개' : ' · 자정에 새로');
    box.innerHTML = dq.quests.map(function (q) {
      var pct = Math.round(q.rate * 100);
      var btn;
      if (q.claimed) btn = '<button class="btn small" disabled>수령 완료</button>';
      else if (q.canClaim) btn = '<button class="btn small gold" data-action="claim-quest" data-id="' + q.id + '">수령</button>';
      else btn = '<button class="btn small" disabled>진행 중</button>';
      return '<div class="quest' + (q.claimed ? ' claimed' : '') + (q.canClaim ? ' ready' : '') + '" data-quest="' + q.id + '">' +
        '<div class="quest-ic" aria-hidden="true">' + (q.icon || '📜') + '</div>' +
        '<div class="quest-main">' +
        '<div class="quest-name">' + esc(q.name) + ' <span class="quest-reward">' + esc(q.rewardText) + '</span></div>' +
        '<div class="quest-desc">' + esc(q.desc) + '</div>' +
        '<span class="quest-bar"><i style="width:' + pct + '%"></i></span>' +
        '<div class="quest-prog">' + q.cur + ' / ' + q.target + (q.claimed ? ' · 완료' : '') + '</div>' +
        '</div>' + btn + '</div>';
    }).join('');
  }

  /* 카드 한 장 */
  function cardTile(card) {
    var entry = state.collection[card.id];
    var owned = !!entry;
    var star = owned ? entry.star : 1;
    return '<div class="card' + (owned ? '' : ' unknown') + '" data-rarity="' + card.rarity + '" data-star="' + star + '" ' +
      'data-action="card-detail" data-id="' + card.id + '">' +
      '<div class="card-frame">' +
      '<div class="card-art"><img src="' + card.art + '" alt="' + esc(owned ? card.name : '미보유 카드') + '" loading="lazy"></div>' +
      '<span class="card-rarity">' + card.rarity + '</span>' +
      '<div class="card-meta"><span class="card-name">' + (owned ? esc(card.name) : '???') + '</span>' +
      '<span class="card-stars">' + (owned ? stars(star) : '') + '</span></div>' +
      '</div></div>';
  }

  /* 카드팩 */
  function renderPacks() {
    var unlocked = state.unlockedSeries.map(function (id) { return E.getSeries(id); }).filter(Boolean);
    if (state.unlockedSeries.indexOf(ui.series) < 0) ui.series = state.unlockedSeries[0];
    var sid = ui.series || state.unlockedSeries[0];
    var s = E.getSeries(sid);
    $('#packSeries').innerHTML = unlocked.map(function (u) {
      return '<button class="bookmark' + (u.id === sid ? ' active' : '') + '" data-action="pack-series" data-id="' + u.id + '">' +
        (state.master[u.id] ? '<span class="gold-dot">❖</span> ' : '') + esc(u.name) + '</button>';
    }).join('');
    var price1 = E.packPrice(state, false, sid);
    var price10 = E.packPrice(state, true, sid);
    var candleLv = E.upgradeLevel(state, 'candle');
    var bonusPct = Math.round((DATA.config.economy.multiPackEpicBonus + 0.05 * candleLv) * 100);
    $('#packHero').innerHTML = s ? (
      '<div class="pack-hero">' +
      '<div class="pack-title"><h3>' + esc(s.name) + '</h3><span class="pack-tier">' + (s.tier === 0 ? '기본 오픈' : '티어 ' + s.tier) + '</span></div>' +
      '<p class="pack-desc">' + esc(s.description || '') + '</p>' +
      '<div class="pack-prices">' +
      '<span class="price-tag">1팩(5장) <b>◈ ' + nf(price1) + '</b></span>' +
      '<span class="price-tag">10팩(50장) <b>◈ ' + nf(price10) + '</b></span>' +
      '</div>' +
      '<div class="pack-bonus">10팩 연속: 에픽 이상 확률 +' + bonusPct + '% (행운의 촛불 Lv.' + candleLv + ') · 묶음 5% 할인</div>' +
      '<div class="btn-row">' +
      '<button class="btn" data-action="open-pack" data-multi="0"' + (state.points < price1 ? ' disabled' : '') + '>1팩 개봉</button>' +
      '<button class="btn gold" data-action="open-pack" data-multi="1"' + (state.points < price10 ? ' disabled' : '') + '>10팩 연속 개봉</button>' +
      '</div></div>'
    ) : '<div class="panel empty-note">해금된 팩이 아직 없다.</div>';

    var d = E.dailyInfo(state, Date.now());
    var dailySize = E.dailyPackSize(state);
    var beastBonus = E.dailyPackBonus(state);
    $('#dailyPill').textContent = d.freePacksLeft > 0 ? '오늘 ' + d.freePacksLeft + '회 남음' : '내일 다시';
    $('#dailyText').textContent = d.freePacksLeft > 0
      ? '하루 한 번, 무료로 ' + dailySize + '장 팩을 받는다.' + (beastBonus > 0 ? ' (수인 일일 보상 +' + beastBonus + '장)' : '')
      : '오늘 몫은 다 받았다. 내일 다시 찾아오게.';
    $('#dailyBtn').disabled = d.freePacksLeft <= 0;

    var done = 0;
    var rows = DATA.config.achievements.map(function (a) {
      var p = E.achievementProgress(state, a);
      var got = !!state.achievements[a.id];
      if (got) done += 1;
      var pct = Math.min(100, Math.round(p.cur / p.target * 100));
      var curTxt = p.pct ? Math.round(p.cur * 100) + '%' : nf(p.cur);
      var tgtTxt = p.pct ? Math.round(p.target * 100) + '%' : nf(p.target);
      var reward = [];
      if (a.reward.points) reward.push('◈ ' + nf(a.reward.points));
      if (a.reward.mileage) reward.push('✦ ' + nf(a.reward.mileage));
      return '<div class="ach' + (got ? ' done' : '') + '">' +
        '<span class="ach-name">' + (got ? '✓ ' : '') + (a.gold ? '<span class="gold-mark">❖ </span>' : '') + esc(a.name) + '</span>' +
        '<span class="ach-reward">' + (got ? '수령 완료' : reward.join(' · ')) + '</span>' +
        '<span class="ach-desc">' + esc(a.desc) + ' · ' + curTxt + ' / ' + tgtTxt + '</span>' +
        '<span class="ach-bar"><i style="width:' + pct + '%"></i></span>' +
        '</div>';
    });
    $('#achList').innerHTML = rows.join('');
    $('#achCount').textContent = done + ' / ' + DATA.config.achievements.length + ' 달성';
  }

  /* 도감 */
  function renderCodex() {
    var unlocked = state.unlockedSeries.map(function (id) { return E.getSeries(id); }).filter(Boolean);
    if (!ui.codexSeries) ui.codexSeries = unlocked.length ? unlocked[0].id : null;
    var marks = unlocked.map(function (s) {
      var m = state.master[s.id];
      return '<button class="bookmark' + (ui.codexSeries === s.id ? ' active' : '') + '" data-action="codex-series" data-id="' + s.id + '">' +
        (m ? '<span class="gold-dot">❖</span> ' : '') + esc(s.name) + '</button>';
    });
    E.lockedSeriesList(state).forEach(function (l) {
      marks.push('<button class="bookmark locked' + (l.auto ? ' auto' : '') + '" data-action="locked-hint" data-id="' + l.id + '">' + (l.auto ? '🔓' : '🔒') + ' ???</button>');
    });
    $('#bookmarks').innerHTML = marks.join('');

    var sid = ui.codexSeries;
    var s = E.getSeries(sid);
    if (!s) { $('#codexBody').innerHTML = '<div class="panel empty-note">아직 펼친 책갈피가 없다.</div>'; return; }
    var st = E.seriesStats(state, sid);
    var m = state.master[sid];
    var cards = E.allCards().filter(function (c) { return c.seriesId === sid; });
    var next = E.encyclopediaMultiplier(state) + (m ? 0 : s.master.encyclopediaPct);

    $('#codexBody').innerHTML =
      '<div class="codex-head">' +
      '<div class="codex-title"><h3>' + esc(s.name) + '</h3>' +
      (st.mastered ? '<span class="pill">❖ 완성</span>' : '<span class="pill">' + st.owned + '/' + st.total + '</span>') + '</div>' +
      '<p class="codex-desc">' + esc(s.description || '') + '</p>' +
      (s.trait ? '<p class="codex-trait">시리즈 특성 · ' + esc(s.trait.name) + ' — ' + esc(s.trait.text) + ' (' + (E.seriesTraitValue(state, sid) > 0 ? '+' + E.seriesTraitValue(state, sid).toFixed(2) + ' ' + esc(s.trait.unit || '') : '미수집') + ')</p>' : '') +
      '<div class="progress"><i style="width:' + Math.round(st.rate * 100) + '%"></i></div>' +
      '<div class="progress-label"><span>수집률 ' + Math.round(st.rate * 100) + '%</span><span>' + st.owned + ' / ' + st.total + '</span></div>' +
      '<div class="master-preview">' +
      '<span>① 종족 특성 영구 배율 — ' + (m ? '<b>적용 ×' + m.raceMultiplier.toFixed(1) + '</b>' : '완성 시 ×' + (s.master.raceMultiplier || 2).toFixed(1) + ' <span class="hint">(잠금)</span>') + '</span>' +
      '<span>② 대백과 누적 배율 — ' + (m ? '<b>현재 ×' + E.encyclopediaMultiplier(state).toFixed(2) + '</b>' : '다음 완성 시 ×' + next.toFixed(2)) + '</span>' +
      '<span>③ 칭호·금장 — ' + (m ? '<b class="done">' + esc(m.title) + ' ❖</b>' : esc((s.master && s.master.title) || '???') + ' <span class="hint">(획득 예정)</span>') + '</span>' +
      '</div></div>' +
      '<div class="grid-cards">' + cards.map(cardTile).join('') + '</div>';
  }

  /* 업그레이드 */
  function renderUpgrade() {
    $('#commonUpgrades').innerHTML = DATA.config.upgrades.map(function (u) {
      var lv = E.upgradeLevel(state, u.id);
      var cost = E.upgradeCostOf(state, u.id);
      var maxed = cost === null;
      var afford = u.currency === 'mileage' ? state.mileage >= cost : state.points >= cost;
      var pips = '';
      var dense = u.maxLevel > 12;
      for (var i = 0; i < u.maxLevel; i++) pips += '<span class="pip' + (i < lv ? ' on' : '') + '"></span>';
      var effect = '';
      if (u.id === 'host') effect = '현재 +' + rf(u.perLevel * lv) + ' /초';
      else if (u.id === 'vault') effect = '최대 ' + E.offlineMaxHours(state) + '시간';
      else if (u.id === 'candle') effect = '10팩 보너스 +' + Math.round(u.perLevel * lv * 100) + '%';
      else if (u.id === 'scale') effect = '중복 마일리지 +' + Math.round(u.perLevel * lv * 100) + '%';
      else if (u.id === 'seal') effect = '팩 비용 -' + Math.round(Math.min(u.cap || 0.2, u.perLevel * lv) * 100) + '%';
      return '<div class="upg">' +
        '<div class="upg-ic">' + (u.icon || '✦') + '</div>' +
        '<div class="upg-main"><div class="upg-name">' + esc(u.name) + ' <span class="hint">Lv.' + lv + '/' + u.maxLevel + '</span></div>' +
        '<div class="upg-desc">' + esc(u.desc) + '</div>' +
        '<div class="upg-lv">' + effect + '</div>' +
        '<div class="pips' + (dense ? ' dense' : '') + '">' + pips + '</div></div>' +
        '<div class="upg-buy"><button class="btn small' + (afford && !maxed ? ' gold' : '') + '" data-action="buy-upgrade" data-id="' + u.id + '"' +
        (maxed || !afford ? ' disabled' : '') + '>' + (maxed ? 'MAX' : cur(u.currency) + ' ' + nf(cost)) + '</button></div>' +
        '</div>';
    }).join('');

    var owned = E.allCards().filter(function (c) { return state.collection[c.id]; })
      .sort(function (a, b) {
        var ra = E.getRarity(a.rarity).order, rb = E.getRarity(b.rarity).order;
        if (ra !== rb) return rb - ra;
        return (state.collection[b.id].star || 1) - (state.collection[a.id].star || 1);
      });
    var upgradable = owned.filter(function (c) {
      var cost = E.starCost(state, c.id);
      return cost !== null && state.mileage >= cost;
    });
    var chip = $('#starFilterChip');
    if (chip) {
      chip.classList.toggle('on', !!ui.starFilter);
      chip.setAttribute('aria-pressed', ui.starFilter ? 'true' : 'false');
      chip.innerHTML = (ui.starFilter ? '✓ 강화 가능만 보기' : '강화 가능만 보기') + ' <b>' + upgradable.length + '</b>';
    }
    var starHint = $('#starFilterHint');
    if (starHint) starHint.textContent = '전체 ' + owned.length + '장 · 지금 바로 강화 가능 ' + upgradable.length + '장';
    var shown = ui.starFilter ? upgradable : owned;
    if (!owned.length) {
      $('#starUpgrades').innerHTML = '<div class="empty-note">아직 보유한 카드가 없다. 카드팩을 먼저 열어 보자.</div>';
    } else if (!shown.length) {
      $('#starUpgrades').innerHTML = '<div class="empty-note">지금 마일리지로 바로 올릴 수 있는 카드가 없다. 마일리지를 더 모으거나 필터를 꺼 보자.</div>';
    } else {
      $('#starUpgrades').innerHTML = shown.map(function (c) {
        var entry = state.collection[c.id];
        var cost = E.starCost(state, c.id);
        var maxed = cost === null;
        var afford = !maxed && state.mileage >= cost;
        return '<div class="star-row">' +
          '<div class="star-thumb"><img src="' + c.art + '" alt="' + esc(c.name) + '" loading="lazy"></div>' +
          '<div class="star-info"><div class="nm">' + esc(c.name) + ' <span class="hint">' + rarityName(c.rarity) + '</span></div>' +
          '<div class="st">' + stars(entry.star) + '</div>' +
          '<div class="ct">방치 기여 ' + rf(E.cardContribution(state, c.id)) + ' · 획득 ' + nf(entry.count) + '회</div></div>' +
          '<button class="btn small' + (afford ? ' gold' : '') + '" data-action="star-upgrade" data-id="' + c.id + '"' +
          (maxed || !afford ? ' disabled' : '') + '>' + (maxed ? '★5 MAX' : '✦ ' + nf(cost)) + '</button>' +
          '</div>';
      }).join('');
    }
  }

  /* 상점 */
  function renderShop() {
    var info = E.refreshInfo(state, Date.now());
    var freeTxt = info.freeLeft > 0 ? '무료 새로고침 ' + info.freeLeft + '회' : '무료 소진';
    $('#marketRefresh').innerHTML =
      '<div class="market-refresh"><span>' + freeTxt + ' · 유료 ' + info.paidLeft + '회 남음 (✦ ' + nf(info.paidCost) + ')</span>' +
      '<button class="btn small' + (info.totalLeft > 0 && (info.freeLeft > 0 || state.mileage >= info.paidCost) ? ' gold' : '') + '" ' +
      'data-action="market-refresh"' + (info.totalLeft <= 0 || (info.freeLeft === 0 && state.mileage < info.paidCost) ? ' disabled' : '') + '>새로고침</button></div>';

    // 카드가 준비된 팩과 조건을 채운 팩을 먼저 보여 준다(자리 3칸). 해금이 끝난 팩은 맨 뒤로 보낸다.
    var lockedAll = E.lockedSeriesList(state).slice();
    lockedAll.sort(function (a, b) {
      function rank(l) { return l.unlocked ? 3 : (!l.hasCards ? 2 : (!l.conditionMet ? 1 : 0)); }
      return rank(a) - rank(b) || a.tier - b.tier;
    });
    var locked = lockedAll.slice(0, 3).map(function (l) {
      // 조건 달성 시 저절로 열리는 팩: 구매 버튼 대신 달성도와 배지를 보여 준다.
      if (l.auto) {
        var au = l.autoUnlock || { cur: 0, total: 1, label: '', met: false };
        var autoPct = au.total ? Math.min(100, Math.round(au.cur / au.total * 100)) : 0;
        return '<div class="locked-pack auto"><div class="lock-ic">' + (l.unlocked ? '✅' : '🔓') + '</div>' +
          '<div><div class="nm">' + (l.unlocked ? esc(l.name) : '미확인 카드팩 · 티어 ' + l.tier) +
          ' <span class="auto-badge">조건 달성 시 자동 해금</span></div>' +
          '<div class="hn">' + esc(l.hint) + '</div>' +
          '<div class="prg">달성도 ' + esc(au.label) + '</div>' +
          '<span class="auto-bar"><i style="width:' + autoPct + '%"></i></span>' +
          '<button class="btn small" disabled>' + (l.unlocked ? '해금 완료' : (au.met ? '해금 처리 중' : '자동 해금 대기')) + '</button>' +
          '</div></div>';
      }
      var cond = l.conditionRate > 0 ? Math.round(l.conditionRate * 100) + '% / ' + Math.round(l.needRate * 100) + '%' : '조건 미시작';
      var label, dis = true;
      if (l.unlocked) { label = '해금 완료'; }
      else if (!l.conditionMet) { label = '조건 필요'; }
      else if (!l.hasCards) { label = '카드 준비 중'; }
      else if (state.mileage < l.cost) { label = '✦ ' + nf(l.cost) + ' 필요'; }
      else { label = '✦ ' + nf(l.cost) + ' 해금'; dis = false; }
      return '<div class="locked-pack"><div class="lock-ic">' + (l.unlocked ? '✅' : '🔒') + '</div>' +
        '<div><div class="nm">' + (l.unlocked ? esc(l.name) : '미확인 카드팩 · 티어 ' + l.tier) + '</div>' +
        '<div class="hn">' + esc(l.hint) + '</div>' +
        '<div class="prg">수집 조건 ' + cond + '</div>' +
        '<button class="btn small" data-action="unlock-series" data-id="' + l.id + '"' + (dis ? ' disabled' : '') + '>' + label + '</button>' +
        '</div></div>';
    });
    $('#lockedPacks').innerHTML = locked.join('') || '<div class="empty-note">모든 팩을 해금했다.</div>';

    E.ensureMarket(state, Date.now());
    var slots = state.market.slots;
    $('#marketHint').textContent = slots.length ? '자동 갱신 · 하루 1회 무료' : '';
    $('#marketSlots').innerHTML = slots.length ? slots.map(function (item, i) {
      var c = E.getCard(item.cardId);
      if (!c) return '';
      var afford = state.mileage >= item.price;
      return '<div class="market-item">' +
        '<div class="thumb"><img src="' + c.art + '" alt="' + esc(c.name) + '" loading="lazy"></div>' +
        '<div><div class="nm">' + esc(c.name) + '</div><div class="rr">' + rarityName(item.rarity) + ' · ' + item.rarity + '</div>' +
        '<div class="pr">✦ ' + nf(item.price) + '</div>' +
        '<button class="btn small' + (afford ? ' gold' : '') + '" data-action="market-buy" data-index="' + i + '"' +
        (afford ? '' : ' disabled') + '>구매</button></div></div>';
    }).join('') : '<div class="empty-note">오늘의 매물이 없다. 새로고침해 보자.</div>';

    $('#shopSecrets').innerHTML = DATA.config.upgrades.filter(function (u) { return u.currency === 'mileage'; }).map(function (u) {
      var lv = E.upgradeLevel(state, u.id);
      var cost = E.upgradeCostOf(state, u.id);
      var maxed = cost === null;
      var afford = !maxed && state.mileage >= cost;
      return '<div class="upg"><div class="upg-ic">' + (u.icon || '✦') + '</div>' +
        '<div><div class="upg-name">' + esc(u.name) + ' <span class="hint">Lv.' + lv + '/' + u.maxLevel + '</span></div>' +
        '<div class="upg-desc">' + esc(u.desc) + '</div></div>' +
        '<button class="btn small' + (afford ? ' gold' : '') + '" data-action="buy-upgrade" data-id="' + u.id + '"' +
        (maxed || !afford ? ' disabled' : '') + '>' + (maxed ? 'MAX' : '✦ ' + nf(cost)) + '</button></div>';
    }).join('');
  }

  /* ---------------- 모달 ---------------- */

  function openModal(html, opts) {
    var o = opts || {};
    modalRoot.innerHTML = '<div class="modal-backdrop" data-action="backdrop"><div class="modal" role="dialog" aria-modal="true">' +
      (o.close === false ? '' : '<button class="modal-close" data-action="close-modal" aria-label="닫기">✕</button>') + html + '</div></div>';
    modalRoot.scrollTop = 0;
  }
  function closeModal() {
    if (ui.revealTimer) { clearTimeout(ui.revealTimer); ui.revealTimer = null; }
    modalRoot.innerHTML = '';
  }
  function modalOpen() { return !!modalRoot.firstChild; }

  function toast(msg, kind) {
    var el = document.createElement('div');
    el.className = 'toast' + (kind === 'gold' ? ' gold' : '');
    el.textContent = msg;
    toastRoot.appendChild(el);
    setTimeout(function () { el.remove(); }, 2400);
  }

  function showCardDetail(cardId) {
    var c = E.getCard(cardId);
    if (!c) return;
    var entry = state.collection[cardId];
    var owned = !!entry;
    var race = E.raceInfo(c.race);
    var r = E.getRarity(c.rarity);
    var cost = owned ? E.starCost(state, cardId) : null;
    var maxed = owned && cost === null;
    var star = owned ? entry.star : 1;
    var displayOn = state.displayed.indexOf(cardId) >= 0;
    var contribution = owned ? E.cardContribution(state, cardId) : 0;

    openModal(
      '<div class="detail-top"><div class="detail-art card" data-rarity="' + c.rarity + '" data-star="' + star + '">' +
      '<div class="card-frame"><div class="card-art"><img src="' + c.art + '" alt="' + esc(c.name) + '"></div></div></div>' +
      '<div class="detail-info"><div class="detail-name">' + esc(owned ? c.name : '???') + '</div>' +
      '<div class="detail-title">' + esc(owned ? c.title : '아직 모르는 얼굴') + '</div>' +
      '<div class="detail-stars">' + stars(star) + '</div>' +
      '<span class="detail-chip">' + (r ? r.ko : c.rarity) + ' · ' + c.rarity + '</span>' +
      '<span class="detail-chip">' + esc(owned ? (race ? race.name : c.race) : '???') + '</span>' +
      '<span class="detail-chip">' + (owned ? '획득 ' + nf(entry.count) + '회' : '미보유') + '</span>' +
      '</div></div>' +
      '<div class="detail-lore"><span class="race">' + esc(owned && race ? race.name + '의 로어' : '로어') + '</span>' + esc(owned && race ? race.lore : '아직 이 카드의 종족은 밝혀지지 않았다.') + '</div>' +
      '<div class="detail-lore"><span class="race">카드 이야기</span>' + esc(owned ? c.lore : '아직 대백과에 꽂히지 않은 카드다. 어느 팩에서 나올지 모른다.') + '</div>' +
      '<p class="detail-quote">“' + esc(c.quote) + '”</p>' +
      '<div class="detail-rows">' +
      '<div class="detail-row"><span>방치 기여</span><b>' + (owned ? rf(contribution) + ' pt' : '—') + '</b></div>' +
      (race ? '<div class="detail-row"><span>' + esc(race.trait.name) + ' 기여</span><b>' + (owned ? rf(contribution * race.trait.perPoint) + ' ' + race.trait.unit : '—') + '</b></div>' : '') +
      '<div class="detail-row"><span>중복 전환</span><b>✦ ' + nf(E.duplicateMileage(state, c.rarity)) + '</b></div>' +
      '</div>' +
      '<div class="modal-actions">' +
      (owned ? '<button class="btn' + (displayOn ? '' : ' gold') + '" data-action="display-toggle" data-id="' + c.id + '">' + (displayOn ? '진열 해제' : '탁자에 진열') + '</button>' : '') +
      (owned ? '<button class="btn' + (!maxed && state.mileage >= cost ? ' gold' : '') + '" data-action="star-upgrade" data-id="' + c.id + '"' + (maxed || state.mileage < cost ? ' disabled' : '') + '>' + (maxed ? '★5 MAX' : '✦ ' + nf(cost) + ' 강화') + '</button>' : '') +
      '</div>'
    );
  }

  /* 팩 개봉 연출 */
  function showReveal(result, title) {
    if (!result || !result.ok) return;
    var cards = result.cards;
    // '✨ NEW X종 · R 이상 Y장' 핵심 요약: 새로 얻은 카드는 종류로, 고등급은 장수로 센다.
    var newSet = {};
    cards.forEach(function (c) { if (c.isNew) newSet[c.id] = true; });
    var newSpecies = Object.keys(newSet).length;
    function isCore(c) {
      var r = E.getRarity(c.rarity);
      return !!c.isNew || (r ? r.order >= 3 : false);
    }
    var highPlus = cards.filter(function (c) {
      var r = E.getRarity(c.rarity);
      return r ? r.order >= 3 : false;
    }).length;
    var coreCount = cards.filter(isCore).length;
    // 10팩(50장)처럼 결과가 많으면 '핵심만 보기'로 열어 준다.
    var canToggle = cards.length >= 20;
    var mode = canToggle && coreCount > 0 && coreCount < cards.length ? 'core' : 'all';
    ui.revealMode = mode;

    var nodes = cards.map(function (c, i) {
      var isEp = E.isEpic(c.rarity);
      return '<div class="reveal-card' + (isEp ? ' epic' : '') + '" data-i="' + i + '"' + (isCore(c) ? ' data-core="1"' : '') + '>' +
        '<div class="reveal-inner"><div class="reveal-face reveal-back"><span>🍺</span></div>' +
        '<div class="reveal-face reveal-front"><img src="' + c.art + '" alt="' + esc(c.name) + '" loading="lazy">' +
        (c.isNew ? '<span class="new">NEW</span>' : '<span class="dup">+✦' + c.duplicateMileage + '</span>') +
        '<span class="nm">' + esc(c.name) + '</span></div></div></div>';
    }).join('');

    var filterRow = canToggle ? (
      '<div class="reveal-filter">' +
      '<button class="chip' + (mode === 'core' ? ' on' : '') + '" data-action="reveal-filter" data-mode="core">'
        + '핵심만 보기 (NEW / R+) <b>' + coreCount + '</b></button>' +
      '<button class="chip' + (mode === 'all' ? ' on' : '') + '" data-action="reveal-filter" data-mode="all">'
        + '전체 보기 <b>' + cards.length + '</b></button>' +
      '</div>'
    ) : '';

    openModal(
      '<div class="reveal-banner"><span class="rb-new">✨ NEW <b>' + newSpecies + '종</b></span>' +
      '<span class="rb-high">R 이상 <b>' + highPlus + '장</b></span></div>' +
      '<div class="reveal-head"><h3>' + esc(title || '카드팩 개봉') + '</h3>' +
      '<p class="sub">' + cards.length + '장 · 새 카드 <b>' + result.newCount + '</b> · 에픽 이상 <b>' + (result.epicPlus || 0) + '</b></p></div>' +
      filterRow +
      '<div class="reveal-grid' + (mode === 'core' ? ' core-only' : '') + '" id="revealGrid">' + nodes + '</div>' +
      (canToggle && coreCount === 0 ? '<p class="reveal-empty-note">이번 팩에는 새 카드도 R 이상도 없다. <b>전체 보기</b>로 확인하자.</p>' : '') +
      '<div class="reveal-summary" id="revealSummary"></div>' +
      '<div class="modal-actions"><button class="btn" data-action="reveal-skip">모두 펼치기</button>' +
      '<button class="btn gold" data-action="reveal-done">확인</button></div>'
    );

    var all = Array.prototype.slice.call(modalRoot.querySelectorAll('.reveal-card'));
    var i = 0;
    var batch = cards.length > 20 ? 5 : 1;
    var speed = cards.length > 20 ? 75 : 240;
    var epicSeen = 0;
    function step() {
      if (i >= all.length) { finish(); return; }
      for (var k = 0; k < batch && i < all.length; k++, i++) {
        (function (idx) {
          var el = all[idx];
          el.classList.add('done');
          var card = cards[idx];
          if (E.isEpic(card.rarity)) {
            epicSeen += 1;
            flare();
          }
        })(i);
      }
      ui.revealTimer = setTimeout(step, speed);
    }
    function finish() {
      if (ui.revealTimer) { clearTimeout(ui.revealTimer); ui.revealTimer = null; }
      all.forEach(function (el) { el.classList.add('done'); });
      var dupMileage = cards.reduce(function (a, c) { return a + (c.duplicateMileage || 0); }, 0);
      var sum = $('#revealSummary');
      if (sum) sum.innerHTML = '<span>새 카드 <b>' + result.newCount + '</b></span>' +
        '<span>중복 전환 <b>✦ ' + nf(dupMileage) + '</b></span>' +
        '<span>에픽 이상 <b>' + (result.epicPlus || 0) + '</b></span>';
    }
    ui._revealFinish = finish;
    step();
  }

  function flare() {
    var el = document.createElement('div');
    el.className = 'flare';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 850);
  }

  function finishReveal() {
    if (ui._revealFinish) ui._revealFinish();
    ui._revealFinish = null;
  }

  // 10팩 결과의 '핵심만 보기(NEW / R+)' ↔ '전체 보기' 전환
  function setRevealMode(mode) {
    ui.revealMode = mode;
    var grid = $('#revealGrid');
    if (grid) grid.classList.toggle('core-only', mode === 'core');
    Array.prototype.slice.call(modalRoot.querySelectorAll('.reveal-filter .chip')).forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-mode') === mode);
    });
    // 전체로 바꾸면 숨어 있던 카드까지 기다리지 않고 바로 넘긴다.
    if (mode === 'all') finishReveal();
  }

  /* 완성 연출 */
  function showMaster(granted) {
    var m = granted[0];
    var s = E.getSeries(m.seriesId);
    openModal(
      '<div class="master-modal"><div class="gold-seal-big">금장<br>' + esc(m.title) + '</div>' +
      '<h3>대백과에 금장이 찍혔다</h3>' +
      '<p class="sub">' + esc(s ? s.name : '') + ' 시리즈 100% 완성</p>' +
      '<div class="master-rows">' +
      '<span>① 종족 특성 영구 배율 <b>×' + m.raceMultiplier.toFixed(1) + '</b> — ' + m.races.map(function (r) { var i = E.raceInfo(r); return i ? i.name : r; }).join(' · ') + '</span>' +
      '<span>② 대백과 누적 배율 <b>×' + E.encyclopediaMultiplier(state).toFixed(2) + '</b> — 이제 모든 특성에 영구히 걸린다</span>' +
      '<span>③ 칭호 <b>' + esc(m.title) + '</b> — 책갈피와 탁자에 남는다</span>' +
      '</div>' +
      '<div class="modal-actions"><button class="btn gold" data-action="close-modal">금장을 새긴다</button></div></div>'
    );
  }

  /* 잠금 힌트 */
  function showLockedHint(id) {
    var l = E.lockedSeriesList(state).filter(function (x) { return x.id === id; })[0];
    if (!l) return;
    var body;
    if (l.auto) {
      var au = l.autoUnlock;
      body = '<div class="detail-lore" style="margin-top:12px">' + esc(l.hint) + '</div>' +
        '<div class="detail-rows">' +
        '<div class="detail-row"><span>해금 방식</span><b class="done">조건 달성 시 자동 해금</b></div>' +
        '<div class="detail-row"><span>조건</span><b>' + (au.type === 'cards' ? '지정된 카드 ' + au.total + '장 동시 보유' : '마스터 ' + au.total + '개 달성') + '</b></div>' +
        '<div class="detail-row"><span>현재 달성도</span><b>' + esc(au.label) + '</b></div>' +
        '<div class="detail-row"><span>해금 비용</span><b>자동 (✦ 0)</b></div></div>' +
        (au.type === 'cards' && au.missing && au.missing.length
          ? '<p class="hint" style="margin-top:8px">아직 모으지 못한 카드 ' + au.missing.length + '장</p>' : '');
    } else {
      body = '<div class="detail-lore" style="margin-top:12px">' + esc(l.hint) + '</div>' +
        '<div class="detail-rows"><div class="detail-row"><span>해금 조건</span><b>' + Math.round(l.needRate * 100) + '% 수집</b></div>' +
        '<div class="detail-row"><span>현재</span><b>' + Math.round(l.conditionRate * 100) + '%</b></div>' +
        '<div class="detail-row"><span>해금 비용</span><b>✦ ' + nf(l.cost) + '</b></div></div>';
    }
    openModal(
      '<h3>봉인된 카드팩</h3>' +
      '<p class="sub">상인의 보따리에서 아직 묶여 있는 팩</p>' + body
    );
  }

  /* 오프라인 */
  function showOffline() {
    var p = state.pendingOffline;
    if (!p || !p.points) return;
    openModal(
      '<h3>탁자에 쌓인 포인트</h3>' +
      '<p class="sub">자리를 비운 ' + Math.floor(p.seconds / 3600) + '시간 ' + Math.floor((p.seconds % 3600) / 60) + '분</p>' +
      '<div class="detail-rows"><div class="detail-row"><span>받을 포인트</span><b>◈ ' + nf(p.points) + '</b></div>' +
      '<div class="detail-row"><span>최대 적립</span><b>' + p.maxHours + '시간' + (p.capped ? ' (한도 도달)' : '') + '</b></div></div>' +
      '<div class="modal-actions"><button class="btn gold" data-action="claim-offline">모두 받기</button></div>'
    );
  }

  /* ---------------- 튜토리얼 ---------------- */

  function showTutorial(step) {
    ui.tutorialStep = step;
    var steps = [
      { title: '톰', text: '어서 오게. 시작의 선술집이야. 긴 설명은 사양하지. 이 팩부터 열어 보게.', btn: '카드팩 받기', action: 'tut-pack' },
      { title: '톰', text: '뽑힌 카드는 대백과에 저절로 꽂히지. 서랍을 열어 볼 텐가?', btn: '도감 펼쳐 보기', action: 'tut-codex' },
      { title: '톰', text: '탁자 위에서는 내가 손님을 부르는 동안 포인트가 조용히 쌓이고 있어.', btn: '탁자로 돌아가기', action: 'tut-home' },
      { title: '톰', text: '마지막으로 상인과 업그레이드를 한 번 둘러보게. 그다음은 자네 마음대로야.', btn: '상점 구경하기', action: 'tut-shop' },
      { title: '톰', text: '됐네. 이제 자유롭게 다녀오게. 불은 언제나 켜 두겠네.', btn: '자유 플레이 시작', action: 'tut-end' }
    ];
    if (step >= steps.length) { endTutorial(); return; }
    var s = steps[step];
    tutorialRoot.innerHTML =
      '<div class="tutorial-layer"><div class="tutorial-sheet">' +
      '<div class="tutorial-step">TUTORIAL ' + (step + 1) + ' / 4</div>' +
      '<div class="tutorial-top"><img src="cards/tom.webp" alt="톰">' +
      '<div><h4>' + s.title + '</h4><p>' + esc(s.text) + '</p></div></div>' +
      '<div class="tutorial-actions"><button class="btn ghost" data-action="tut-skip">건너뛰기</button>' +
      '<button class="btn gold" data-action="' + s.action + '">' + s.btn + '</button></div>' +
      '</div></div>';
    if (step === 0) $('#screen-home').classList.add('pulse-target');
    else $('#screen-home').classList.remove('pulse-target');
  }

  function endTutorial() {
    tutorialRoot.innerHTML = '';
    state.tutorialDone = true;
    state.tutorialStep = -1;
    ui.tutorialStep = -1;
    document.querySelectorAll('.pulse-target').forEach(function (el) { el.classList.remove('pulse-target'); });
    save();
    toast('자유 플레이로 전환했다', 'gold');
  }

  function advanceTutorial(step) {
    state.tutorialStep = step;
    save();
    showTutorial(step);
  }

  /* ---------------- 동작 ---------------- */

  function doOpenPack(multi) {
    var r = E.openPack(state, ui.series, { multi: multi });
    if (!r.ok) {
      if (r.reason === 'points') toast('포인트가 부족하다. ◈ ' + nf(r.need) + ' 필요');
      else if (r.reason === 'no-cards') toast('이 팩은 아직 카드가 준비되지 않았다');
      else toast('팩을 열 수 없다');
      return;
    }
    save();
    renderAll();
    showReveal(r, multi ? '10팩 연속 개봉' : '카드팩 개봉');
    pendingRewards(r);
    announceAutoUnlock(r);
  }

  function pendingRewards(result) {
    ui._rewards = { masters: result.masters || [], achievements: result.achievements || [] };
  }

  // 자동 해금 안내: 팩 개봉·암시장 구매·저장본 열기 어디서 열려도 같은 문구로 알린다.
  function announceAutoUnlock(result) {
    var list = (result && result.newlyUnlockedSeries) || [];
    if (!list.length) return;
    list.forEach(function (s, i) {
      setTimeout(function () { toast('자동 해금 · ' + s.name + ' 카드팩이 열렸다', 'gold'); }, 150 * (i + 1));
    });
    if (typeof flare === 'function') flare();
    save();
    renderAll();
  }

  function consumeRewards() {
    var rw = ui._rewards;
    ui._rewards = null;
    if (!rw) return;
    rw.achievements.forEach(function (a) {
      var parts = [];
      if (a.reward.points) parts.push('◈ ' + nf(a.reward.points));
      if (a.reward.mileage) parts.push('✦ ' + nf(a.reward.mileage));
      toast('업적 달성 · ' + a.name + (parts.length ? ' (' + parts.join(' ') + ')' : ''), a.gold ? 'gold' : '');
    });
    if (rw.masters.length) {
      setTimeout(function () { showMaster(rw.masters); }, 200);
    }
  }

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-action]');
    if (!el) return;
    var act = el.getAttribute('data-action');
    var id = el.getAttribute('data-id');
    var idx = parseInt(el.getAttribute('data-index'), 10);

    switch (act) {
      case 'tab':
        closeModal();
        setTab(el.getAttribute('data-tab'));
        break;
      case 'backdrop':
        if (ev.target === el) closeModal();
        break;
      case 'close-modal':
        closeModal();
        consumeRewards();
        if (ui.tutorialStep === 0 && state.tutorialDone) advanceTutorial(1);
        break;
      case 'card-detail':
        showCardDetail(id);
        break;
      case 'display-toggle': {
        var r = E.toggleDisplay(state, id);
        if (!r.ok) toast(r.reason === 'full' ? '탁자에는 3장까지만 놓을 수 있다' : '진열할 수 없다');
        else toast(r.displayed ? '탁자에 진열했다' : '탁자에서 내렸다');
        save(); renderAll(); showCardDetail(id);
        break;
      }
      case 'star-upgrade': {
        var s = E.upgradeStar(state, id);
        if (!s.ok) {
          toast(s.reason === 'mileage' ? '마일리지가 부족하다 (✦ ' + nf(s.need) + ')' : '강화할 수 없다');
        } else {
          toast('강화 완료 · ★' + s.star + ' (기여 ×' + rf(s.multiplier) + ')', 'gold');
          save(); renderAll(); showCardDetail(id);
        }
        break;
      }
      case 'buy-upgrade': {
        var u = E.buyUpgrade(state, id);
        if (!u.ok) toast(u.reason === 'mileage' ? '마일리지가 부족하다' : (u.reason === 'points' ? '포인트가 부족하다' : '최대 레벨이다'));
        else { toast('업그레이드 Lv.' + u.level + ' 달성', 'gold'); save(); renderAll(); }
        break;
      }
      case 'open-pack':
        doOpenPack(el.getAttribute('data-multi') === '1');
        break;
      case 'daily-pack': {
        var d = E.openDailyPack(state, ui.series, Date.now());
        if (!d.ok) { toast('오늘 무료 팩은 이미 받았다'); break; }
        save(); renderAll(); showReveal(d, '선술집 주인의 선물');
        pendingRewards(d);
        announceAutoUnlock(d);
        break;
      }
      case 'claim-offline': {
        var c = E.claimOffline(state);
        if (c.ok) { toast('◈ ' + nf(c.points) + ' 포인트를 받았다', 'gold'); save(); renderAll(); closeModal(); }
        break;
      }
      case 'codex-series':
        ui.codexSeries = id;
        renderCodex();
        break;
      case 'pack-series':
        ui.series = id;
        renderPacks();
        break;
      case 'locked-hint':
        showLockedHint(id);
        break;
      case 'market-refresh': {
        var mr = E.refreshMarket(state, Date.now());
        if (!mr.ok) toast(mr.reason === 'mileage' ? '마일리지가 부족하다' : '오늘 새로고침 횟수를 다 썼다');
        else { toast(mr.free ? '무료 새로고침 완료' : '새로고침 완료 (✦ ' + nf(mr.price) + ')'); save(); renderShop(); }
        break;
      }
      case 'market-buy': {
        var b = E.buyMarketItem(state, idx);
        if (!b.ok) { toast('마일리지가 부족하다'); break; }
        toast('✦ ' + nf(b.price) + ' 로 ' + b.card.name + ' 을(를) 샀다', 'gold');
        save(); renderAll(); pendingRewards(b); consumeRewards(); announceAutoUnlock(b);
        break;
      }
      case 'unlock-series': {
        var un = E.unlockSeries(state, id);
        if (!un.ok) {
          if (un.reason === 'condition') toast('아직 수집 조건을 채우지 못했다');
          else if (un.reason === 'auto') toast('이 팩은 조건을 채우면 저절로 열린다');
          else if (un.reason === 'no-cards') toast('이 팩의 카드가 아직 준비되지 않았다');
          else if (un.reason === 'mileage') toast('마일리지가 부족하다 (✦ ' + nf(un.need) + ')');
          else toast('해금할 수 없다');
        } else { toast('카드팩을 해금했다!', 'gold'); save(); renderAll(); }
        break;
      }
      case 'reveal-skip':
        finishReveal();
        break;
      case 'reveal-filter':
        setRevealMode(el.getAttribute('data-mode') === 'core' ? 'core' : 'all');
        break;
      case 'toggle-star-filter':
        ui.starFilter = !ui.starFilter;
        renderUpgrade();
        break;
      case 'claim-quest': {
        var qr = E.claimDailyQuest(state, id, Date.now());
        if (!qr.ok) {
          toast(qr.reason === 'claimed' ? '이미 받은 의뢰다' : '아직 의뢰를 끝내지 못했다');
        } else {
          toast('의뢰 완료 · ' + qr.name + (qr.text ? ' (' + qr.text + ')' : ''), 'gold');
        }
        save(); renderAll();
        break;
      }
      case 'reveal-done':
        closeModal();
        consumeRewards();
        if (ui.tutorialStep === 0 && state.tutorialDone) advanceTutorial(1);
        break;
      case 'tut-pack': {
        var tr = E.openTutorialPack(state);
        tutorialRoot.innerHTML = '';
        if (!tr.ok) { advanceTutorial(1); break; }
        save(); renderAll();
        showReveal(tr, '톰의 튜토리얼 팩');
        pendingRewards(tr);
        announceAutoUnlock(tr);
        break;
      }
      case 'tut-codex':
        tutorialRoot.innerHTML = '';
        setTab('codex');
        advanceTutorial(2);
        break;
      case 'tut-home':
        tutorialRoot.innerHTML = '';
        setTab('home');
        advanceTutorial(3);
        break;
      case 'tut-shop':
        tutorialRoot.innerHTML = '';
        setTab('shop');
        advanceTutorial(4);
        break;
      case 'tut-end':
        endTutorial();
        break;
      case 'tut-skip':
        endTutorial();
        break;
      default:
        break;
    }
  });

  /* ---------------- 타이머 / 생명주기 ---------------- */

  function tickUi() {
    if (document.hidden) return;
    var r = E.tick(state, Date.now());
    $('#pointsValue').textContent = nf(state.points);
    $('#mileageValue').textContent = nf(state.mileage);
    if (ui.tab === 'home') {
      $('#homePoints').textContent = nf(state.points);
      $('#homeRate').textContent = '+' + rf(E.pointsPerSecond(state)) + ' 포인트 / 초';
    }
    if (r.jackpot) {
      var now = Date.now();
      if (now - ui.lastJackpotToast > 2500) {
        ui.lastJackpotToast = now;
        toast('약탈자의 본능! ◈ +' + nf(r.jackpot.points), 'gold');
        flare();
      }
    }
    if (Object.keys(state.collection).length && state.pendingOffline) {
      renderHome();
    }
  }

  function startTimers() {
    setInterval(tickUi, 1000);
    setInterval(function () {
      save();
      if (ui.tab === 'packs') { renderPacks(); }
    }, 5000);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        save();
        state.lastSeen = Date.now();
        save();
      } else {
        var p = E.settleOffline(state, Date.now());
        save();
        renderAll();
        if (p && p.points > 0) showOffline();
      }
    });
    window.addEventListener('pagehide', save);
    window.addEventListener('beforeunload', save);
  }

  window.__tavernHandleBack = function () {
    if (modalOpen()) {
      closeModal();
      consumeRewards();
      return true;
    }
    if (ui.tutorialStep >= 0) {
      endTutorial();
      return true;
    }
    if (ui.tab !== 'home') {
      setTab('home');
      return true;
    }
    return false;
  };

  /* ---------------- 시작 ---------------- */

  function boot() {
    if (!state.unlockedSeries.length) state.unlockedSeries = [DATA.series[0].id];
    ui.series = state.unlockedSeries[0];
    ui.codexSeries = state.unlockedSeries[0];
    var p = E.settleOffline(state, Date.now());
    E.ensureMarket(state, Date.now());
    renderAll();
    startTimers();
    if (ui.autoUnlockedOnLoad && ui.autoUnlockedOnLoad.length) {
      ui.autoUnlockedOnLoad.forEach(function (s) {
        toast('자동 해금 · ' + s.name + ' 카드팩이 열렸다', 'gold');
      });
      ui.autoUnlockedOnLoad = null;
      save();
    }
    // 예전 저장본으로 새 업적을 채운 채 열면, 그 자리에서 알려 준다.
    if (ui.achievementsOnLoad && ui.achievementsOnLoad.length) {
      ui.achievementsOnLoad.forEach(function (a, i) {
        var parts = [];
        if (a.reward.points) parts.push('◈ ' + nf(a.reward.points));
        if (a.reward.mileage) parts.push('✦ ' + nf(a.reward.mileage));
        setTimeout(function () {
          toast('업적 달성 · ' + a.name + (parts.length ? ' (' + parts.join(' ') + ')' : ''), a.gold ? 'gold' : '');
        }, 120 * i);
      });
      ui.achievementsOnLoad = null;
      save();
    }
    if (p && p.points > 0) {
      showOffline();
    } else if (!state.tutorialDone) {
      showTutorial(0);
    } else if (state.tutorialDone && state.tutorialStep >= 0 && state.tutorialStep < 4) {
      showTutorial(state.tutorialStep);
    }
    save();
  }

  boot();
})();
