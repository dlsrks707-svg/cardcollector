/*
 * 시작의 선술집 — 장기 플레이 시뮬레이션 (Node.js)
 * 실행: node tests/play.test.js
 *
 * 실제 플레이처럼 팩을 열고, 강화하고, 상점에서 사고, 도감을 완성해 가며
 * 수치가 깨지지 않는지(NaN·음수·범위 초과) 확인한다.
 */
'use strict';

var path = require('path');
var fs = require('fs');
var assert = require('assert');

var ASSETS = path.join(__dirname, '..', 'app', 'src', 'main', 'assets');
var E = require(path.join(ASSETS, 'js', 'engine.js'));
var DATA = require(path.join(ASSETS, 'js', 'data.js'));

var passed = 0, failed = 0;
function ok(c, msg) { assert.ok(c, msg); }
function eq(a, b, msg) { assert.strictEqual(a, b, msg); }

var now = new Date(2026, 11, 13, 20, 0, 0).getTime();
var engine = E.createEngine(DATA, { rnd: E.mulberry32(777), now: function () { return now; } });
var st = engine.defaultState(now);

function checkInvariants(label, target) {
  var s = target || st;
  ok(isFinite(s.points) && s.points >= 0, label + ': 포인트가 유효 (' + s.points + ')');
  ok(isFinite(s.mileage) && s.mileage >= 0, label + ': 마일리지가 유효 (' + s.mileage + ')');
  Object.keys(s.collection).forEach(function (id) {
    var e = s.collection[id];
    ok(e.count >= 1 && e.count === Math.floor(e.count), label + ': ' + id + ' 획득 수 유효');
    ok(e.star >= 1 && e.star <= 5, label + ': ' + id + ' 성급 범위');
  });
  ok(s.displayed.length <= 3, label + ': 진열 3장 이하');
}

try {
  // 1) 튜토리얼
  var t = engine.openTutorialPack(st);
  eq(t.cards.length, 5);
  checkInvariants('튜토리얼');

  // 2) 30분 플레이: 1초 틱 + 팩 개봉 + 업그레이드
  var pulls = 0;
  for (var i = 0; i < 1800; i++) {
    now += 1000;
    engine.tick(st, now);
    if (i % 60 === 0) {
      ['host', 'vault'].forEach(function (id) {
        var c = engine.upgradeCostOf(st, id);
        if (c !== null && st.points > c * 3) engine.buyUpgrade(st, id);
      });
    }
    var price1 = engine.packPrice(st, false);
    if (st.points > price1) {
      var r = engine.openPack(st, 'tavern_of_beginnings', { multi: st.points > engine.packPrice(st, true) * 1.2 && i % 3 === 0 });
      if (r.ok) pulls += r.cards.length;
    }
    if (i % 120 === 0) {
      Object.keys(st.collection).forEach(function (id) {
        var cost = engine.starCost(st, id);
        if (cost !== null && st.mileage > cost * 4) engine.upgradeStar(st, id);
      });
    }
    if (i % 300 === 0) checkInvariants('루프 ' + i);
  }
  ok(pulls > 100, '충분히 뽑았다: ' + pulls);
  ok(Object.keys(st.collection).length >= 5, '카드가 모였다: ' + Object.keys(st.collection).length);
  ok(st.upgrades.host > 0, '호객 업그레이드가 올라갔다');

  // 3) 시장: 새로고침·구매
  engine.ensureMarket(st, now);
  var bought = 0;
  for (var k = 0; k < 8; k++) {
    var info = engine.refreshInfo(st, now);
    if (info.totalLeft <= 0) break;
    var rr = engine.refreshMarket(st, now);
    ok(rr.ok || rr.reason === 'mileage', '새로고침 결과');
    if (st.market.slots.length && st.mileage >= st.market.slots[0].price) {
      var b = engine.buyMarketItem(st, 0);
      if (b.ok) bought += 1;
    }
  }
  ok(bought > 0, '암시장에서 카드를 샀다: ' + bought);
  checkInvariants('상점');

  // 4) 마스터 보너스까지: 남은 카드를 시장으로 채운다
  var guard = 0;
  while (Object.keys(st.collection).length < 7 && guard < 4000) {
    guard += 1;
    st.mileage += 500;
    engine.ensureMarket(st, now);
    if (st.market.slots.length) engine.buyMarketItem(st, 0);
    else { now += 3600 * 1000; engine.tick(st, now); }
  }
  eq(Object.keys(st.collection).length, 7, '7종을 모두 모았다');
  var masters = engine.checkMaster(st, now);
  ok(masters.length <= 1, '새 마스터 지급은 최대 1회');
  ok(!!st.master.tavern_of_beginnings, '마스터 보너스 보유');
  ok(engine.encyclopediaMultiplier(st) > 1.1 - 1e-9, '대백과 누적 배율');
  var humanValue = engine.raceValue(st, 'human');
  ok(humanValue > 0, '인간 특성 값');

  // 5) 저장 → 복원 후에도 계산이 같다
  var raw = engine.save(st);
  var loaded = engine.load(raw, now);
  eq(JSON.stringify(loaded.collection), JSON.stringify(st.collection));
  eq(loaded.points, st.points);
  ok(engine.raceValue(loaded, 'human') === humanValue, '복원 후 특성 값 동일');
  checkInvariants('복원');

  // 6) 하루가 지나면 일일 무료 팩과 새로고침이 다시 생긴다
  var tomorrow = now + 24 * 3600 * 1000;
  eq(engine.dailyInfo(loaded, tomorrow).freePacksLeft, 1);
  eq(engine.refreshInfo(loaded, tomorrow).totalLeft, 6);

  // 7) 오프라인 정산도 깨지지 않는다
  loaded.lastSeen = tomorrow - 30 * 3600 * 1000;
  eq(engine.offlinePreview(loaded, tomorrow).capped, true, '최대 시간 한도');
  var pend = engine.settleOffline(loaded, tomorrow);
  ok(pend.points > 0, '오프라인 보상');
  engine.claimOffline(loaded);
  checkInvariants('오프라인');

  // 8) 시리즈 티어별 팩 비용: 각 시리즈 팩이 자기 가격으로만 열린다
  var seriesTiers = DATA.series.slice().sort(function (a, b) { return a.tier - b.tier; });
  eq(seriesTiers.length, 10, '시리즈 10개');
  var prevCost = 0;
  seriesTiers.forEach(function (s) {
    ok(s.packCostPoints > 0, s.id + ': 1팩 가격이 있다');
    ok(s.packCostPoints > prevCost, s.id + ': 티어 ' + s.tier + ' 가격이 아래 티어보다 비싸다');
    prevCost = s.packCostPoints;
    // 카드가 없는 상태에서 확인해야 할인 카드의 영향을 받지 않는다.
    var clean = engine.defaultState(now);
    clean.unlockedSeries = [s.id];
    eq(engine.packPrice(clean, false, s.id), s.packCostPoints, s.id + ': 1팩 가격');
    eq(engine.packPrice(clean, true, s.id), Math.round(s.packCostPoints * 10 * (1 - engine.econ.multiPackDiscount)), s.id + ': 10팩 가격');
    clean.points = s.packCostPoints - 1;
    eq(engine.canAffordPack(clean, false, s.id), false, s.id + ': 1포인트 모자라면 못 산다');
    var poor = engine.openPack(clean, s.id, {});
    eq(poor.ok, false, s.id + ': 포인트 부족으로 안 열린다');
    eq(poor.need, s.packCostPoints, s.id + ': 필요한 금액');
    clean.points = s.packCostPoints;
    var spent = clean.stats.pointsSpent;
    var op = engine.openPack(clean, s.id, {});
    eq(op.ok, true, s.id + ': 열린다');
    eq(clean.stats.pointsSpent - spent, s.packCostPoints, s.id + ': 가격만큼 차감');
    eq(op.cards.length, 5, s.id + ': 5장');
    checkInvariants(s.id + ' 팩', clean);
  });

  // 9) v1.2.0 — 일일 선술집 의뢰: 세 가지 행동으로 모두 달성하고 하루 한 번만 수령한다
  var qs = engine.defaultState(now);
  qs.points = 1e6;
  qs.mileage = 1e6;
  for (var qp = 0; qp < 3; qp++) engine.openPack(qs, 'tavern_of_beginnings', {});
  var questCard = Object.keys(qs.collection)[0];
  eq(engine.upgradeStar(qs, questCard).ok, true, '의뢰용 성급 강화');
  engine.noteMarketVisit(qs, now);
  var qi = engine.dailyQuestInfo(qs, now);
  eq(qi.quests.length, 3, '의뢰 3종');
  qi.quests.forEach(function (q) {
    ok(q.done, q.id + ' 달성: ' + q.cur + '/' + q.target);
    eq(q.canClaim, true, q.id + ' 수령 가능');
  });
  var claimedQuests = 0;
  qi.quests.forEach(function (q) { if (engine.claimDailyQuest(qs, q.id, now).ok) claimedQuests += 1; });
  eq(claimedQuests, 3, '3종 모두 수령');
  eq(engine.claimDailyQuest(qs, 'taste', now).reason, 'claimed', '같은 의뢰는 다시 못 받는다');
  checkInvariants('의뢰', qs);
  var nextDayInfo = engine.dailyQuestInfo(qs, now + 24 * 3600 * 1000);
  nextDayInfo.quests.forEach(function (q) {
    eq(q.cur, 0, '다음 날 진행도 초기화: ' + q.id);
    eq(q.claimed, false, '다음 날 수령 기록 초기화: ' + q.id);
  });

  // 10) v1.2.0 — 후반 밸런스: 선술집 호객 Lv.25와 신규 업적이 긴 플레이 데이터로도 안전하다
  var balance = engine.defaultState(now);
  balance.points = 1e9;
  for (var hl = 0; hl < 25; hl++) eq(engine.buyUpgrade(balance, 'host').ok, true, '호객 Lv.' + (hl + 1));
  eq(engine.upgradeLevel(balance, 'host'), 25);
  eq(engine.buyUpgrade(balance, 'host').reason, 'max');
  ok(isFinite(engine.pointsPerSecond(balance)), 'Lv.25 적립량이 유효');
  var veteran = engine.defaultState(now);
  DATA.cards.forEach(function (c) { veteran.collection[c.id] = { count: 1, star: 1 }; });
  veteran.stats.packsOpened = 250;
  veteran.stats.multiPacksOpened = 12;
  engine.checkMaster(veteran, now);
  eq(Object.keys(veteran.master).length, 10, '10개 시리즈 마스터');
  var lateAch = engine.checkAchievements(veteran, now).map(function (u) { return u.id; });
  ['uniq30', 'uniq60', 'uniq100', 'uniq150', 'uniq212', 'series3', 'series5', 'series10', 'packs50', 'packs200', 'multi10']
    .forEach(function (id) {
      ok(lateAch.indexOf(id) >= 0, '후반 업적 지급: ' + id);
    });
  checkInvariants('후반 업적', veteran);
  ok(engine.encyclopediaMultiplier(veteran) >= 1.99, '도감 누적 배율이 상한까지 오른다: ' + engine.encyclopediaMultiplier(veteran));
  eq(DATA.config.achievements.length, 18, '업적 18종');
  checkInvariants('후반', balance);

  console.log('ok   장기 플레이 시뮬레이션 통과 (뽑기 ' + pulls + '장, 팩 ' + st.stats.packsOpened + '회, 잭팟 ' + st.stats.jackpots + '회)');
  passed = 1;
} catch (err) {
  failed = 1;
  console.log('FAIL ' + (err && err.message));
}

console.log('\n' + (failed ? '0 passed, 1 failed' : '1 passed, 0 failed'));
if (failed) process.exit(1);
