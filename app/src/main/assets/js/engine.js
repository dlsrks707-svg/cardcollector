/*
 * 시작의 선술집 — 게임 엔진 (순수 로직)
 *
 * 화면과 분리된 계산 계층이다. 브라우저(WebView)와 Node 테스트에서 같은 코드를 쓴다.
 *   브라우저: window.TavernEngine.createEngine(window.TAVERN_DATA)
 *   Node    : require('./engine.js').createEngine({config, cards, series, futureSeries, races})
 *
 * 카드·시리즈·확률·업그레이드는 모두 data/*.json 에서 오고, 이 파일은 규칙만 담는다.
 * 새 시리즈는 cards.json 에 카드와 시리즈 한 줄을 더하면 자동으로 붙는다.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TavernEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SAVE_VERSION = 1;

  /* ---------- 작은 도구 ---------- */

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  // 재현 가능한 난수(테스트·시장 진열 고정용). 시드 없으면 Math.random.
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function dateKey(now) {
    var d = new Date(now);
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }

  function isNum(v) { return typeof v === 'number' && isFinite(v); }

  function createEngine(DATA, options) {
    if (!DATA || !DATA.config || !DATA.cards) throw new Error('데이터가 없습니다');
    var config = DATA.config;
    var econ = config.economy;
    var rarities = config.rarities;
    var rarityById = {};
    rarities.forEach(function (r) { rarityById[r.id] = r; });
    var cards = DATA.cards;
    var cardById = {};
    cards.forEach(function (c) { cardById[c.id] = c; });
    var series = DATA.series || [];
    var seriesById = {};
    series.forEach(function (s) { seriesById[s.id] = s; });
    var futureSeries = DATA.futureSeries || [];
    var races = DATA.races || {};
    var upgrades = config.upgrades || [];
    var upgradeById = {};
    upgrades.forEach(function (u) { upgradeById[u.id] = u; });
    var achievements = config.achievements || [];
    var dailyQuests = config.dailyQuests || [];
    var market = config.market || {};
    var opts = options || {};
    var rnd = opts.rnd || Math.random;
    var nowFn = opts.now || function () { return Date.now(); };

    /* ---------- 데이터 조회 ---------- */

    function cardsOfSeries(seriesId) {
      return cards.filter(function (c) { return c.seriesId === seriesId; });
    }
    function raritiesInSeries(seriesId) {
      var set = {};
      cardsOfSeries(seriesId).forEach(function (c) { set[c.rarity] = true; });
      return set;
    }
    function pick(list, random) {
      if (!list.length) return null;
      var i = Math.floor(random() * list.length) % list.length;
      return list[i];
    }

    /* ---------- 상태 ---------- */

    function defaultState(now) {
      var t = isNum(now) ? now : nowFn();
      return {
        v: SAVE_VERSION,
        createdAt: t,
        points: config.tutorial ? config.tutorial.startPoints || 0 : 0,
        mileage: config.tutorial ? config.tutorial.startMileage || 0 : 0,
        lastSeen: t,
        lastTick: t,
        collection: {},
        displayed: [],
        tutorialDone: false,
        tutorialStep: 0,
        unlockedSeries: series.filter(function (s) { return s.open; }).map(function (s) { return s.id; }),
        upgrades: {},
        master: {},
        achievements: {},
        daily: { date: dateKey(t), freePacksUsed: 0, freeRefreshesUsed: 0, paidRefreshes: 0, quests: {}, questClaims: {} },
        market: { slots: [], generatedAt: 0, nextAutoAt: 0 },
        pendingOffline: null,
        stats: { pulls: 0, packsOpened: 0, multiPacksOpened: 0, byRarity: {}, pointsEarned: 0, jackpots: 0, mileageEarned: 0, mileageSpent: 0, pointsSpent: 0 },
        lastEvents: []
      };
    }

    function normalize(state, now) {
      if (!state || typeof state !== 'object') return defaultState(now);
      var base = defaultState(now);
      Object.keys(base).forEach(function (k) {
        if (state[k] === undefined) state[k] = base[k];
      });
      if (!state.collection || typeof state.collection !== 'object') state.collection = {};
      if (!Array.isArray(state.displayed)) state.displayed = [];
      if (!Array.isArray(state.unlockedSeries)) state.unlockedSeries = base.unlockedSeries.slice();
      if (!state.upgrades || typeof state.upgrades !== 'object') state.upgrades = {};
      if (!state.master || typeof state.master !== 'object') state.master = {};
      if (!state.achievements || typeof state.achievements !== 'object') state.achievements = {};
      if (!state.daily || typeof state.daily !== 'object') state.daily = base.daily;
      if (!state.daily.quests || typeof state.daily.quests !== 'object') state.daily.quests = {};
      if (!state.daily.questClaims || typeof state.daily.questClaims !== 'object') state.daily.questClaims = {};
      if (state.daily.date !== dateKey(isNum(now) ? now : nowFn())) {
        // 날짜가 바뀐 저장본: 일일 의뢰 진행도·수령 기록도 함께 초기화한다.
        state.daily.quests = {};
        state.daily.questClaims = {};
      }
      if (!state.market || typeof state.market !== 'object') state.market = base.market;
      if (!Array.isArray(state.market.slots)) state.market.slots = [];
      if (!state.stats || typeof state.stats !== 'object') state.stats = base.stats;
      if (!state.stats.byRarity) state.stats.byRarity = {};
      state.points = isNum(state.points) ? Math.max(0, state.points) : 0;
      state.mileage = isNum(state.mileage) ? Math.max(0, state.mileage) : 0;
      state.displayed = state.displayed.filter(function (id) { return !!cardById[id] && !!state.collection[id]; }).slice(0, 3);
      Object.keys(state.collection).forEach(function (id) {
        var e = state.collection[id];
        if (!cardById[id] || !e || !isNum(e.count)) { delete state.collection[id]; return; }
        e.count = Math.max(1, Math.floor(e.count));
        e.star = clamp(Math.floor(e.star || 1), 1, econ.starMultipliers.length);
      });
      return state;
    }

    function load(raw, now) {
      var t = isNum(now) ? now : nowFn();
      if (!raw) return defaultState(t);
      var obj = raw;
      if (typeof raw === 'string') {
        try { obj = JSON.parse(raw); } catch (e) { return defaultState(t); }
      }
      if (!obj || typeof obj !== 'object') return defaultState(t);
      return normalize(obj, t);
    }

    function save(state) { return JSON.stringify(state); }

    /* ---------- 종족 특성 / 배율 ---------- */

    function masterList(state) {
      return Object.keys(state.master || {}).map(function (id) {
        var m = state.master[id];
        var s = seriesById[id];
        return {
          seriesId: id,
          title: (m && m.title) || (s && s.master && s.master.title) || id,
          races: (m && m.races) || [],
          raceMultiplier: (m && isNum(m.raceMultiplier)) ? m.raceMultiplier : econ.masterRaceMultiplier,
          encyclopediaPct: (m && isNum(m.encyclopediaPct)) ? m.encyclopediaPct : econ.encyclopediaPctPerSeries,
          at: (m && m.at) || 0
        };
      });
    }

    // 도감 누적 배율: 완성한 시리즈 수만큼 모든 종족 특성에 곱해진다.
    function encyclopediaMultiplier(state) {
      var pct = 0;
      masterList(state).forEach(function (m) { pct += m.encyclopediaPct; });
      return 1 + pct;
    }

    // 종족 특성 원값(강화·도감·완성 보너스 반영 전, 카드 기여도 합)
    function raceRaw(state, raceId) {
      var sum = 0;
      Object.keys(state.collection).forEach(function (id) {
        var c = cardById[id];
        if (!c || c.race !== raceId) return;
        var r = rarityById[c.rarity];
        if (!r) return;
        var star = state.collection[id].star || 1;
        sum += r.points * (econ.starMultipliers[star - 1] || 1);
      });
      return sum;
    }

    // 실제 적용 값 = 카드 기여도 × 특성 계수(perPoint) × master 배율 × 도감 누적 배율.
    // 특성은 종족당 하나이고, 그 하나가 이 값 하나로 표현된다.
    function raceValue(state, raceId) {
      var raw = raceRaw(state, raceId);
      if (raw <= 0) return 0;
      var info = races[raceId];
      var per = info && info.trait && isNum(info.trait.perPoint) ? info.trait.perPoint : 1;
      var raceMult = 1;
      masterList(state).forEach(function (m) {
        if (m.races.indexOf(raceId) >= 0) raceMult *= m.raceMultiplier;
      });
      return raw * per * raceMult * encyclopediaMultiplier(state);
    }

    function raceInfo(raceId) { return races[raceId] || null; }

    // 시리즈 특성(최소 특성 원칙): 시리즈 단위 특성 1개. 지금은 '산골마을 · 산골의 평온' 하나뿐이다.
    function seriesRaw(state, seriesId) {
      var sum = 0;
      Object.keys(state.collection).forEach(function (id) {
        var c = cardById[id];
        if (!c || c.seriesId !== seriesId) return;
        var r = rarityById[c.rarity];
        if (!r) return;
        var star = state.collection[id].star || 1;
        sum += r.points * (econ.starMultipliers[star - 1] || 1);
      });
      return sum;
    }

    function seriesTraitValue(state, seriesId) {
      var s = seriesById[seriesId];
      if (!s || !s.trait || !isNum(s.trait.perPoint)) return 0;
      return seriesRaw(state, seriesId) * s.trait.perPoint;
    }

    // 화면에 보여 줄 시리즈 특성(해금한 시리즈만 노출해 잠금 팩 이름을 미리 흘리지 않는다).
    function seriesTraitSummary(state) {
      return series.filter(function (s) {
        return s.trait && state.unlockedSeries.indexOf(s.id) >= 0;
      }).map(function (s) {
        var val = seriesTraitValue(state, s.id);
        var unit = s.trait.unit || '';
        var shown = unit === '%' ? val.toFixed(2) + '%' : '+' + val.toFixed(2) + (unit ? ' ' + unit : '');
        return {
          seriesId: s.id, seriesName: s.name,
          trait: s.trait.name, text: s.trait.text,
          value: val, shown: shown, owned: seriesRaw(state, s.id) > 0
        };
      });
    }

    // 화면에 보여 줄 특성 문장 (시리즈당 특성 1개 원칙)
    function traitSummary(state) {
      return Object.keys(races).map(function (id) {
        var val = raceValue(state, id);
        var info = races[id];
        var unit = info.trait.unit;
        var shown = unit === '%' ? val.toFixed(2) + '%' : val.toFixed(2) + ' ' + unit;
        return { race: id, name: info.name, trait: info.trait.name, text: info.trait.text, value: val, shown: shown, owned: raceRaw(state, id) > 0 };
      });
    }

    /* ---------- 포인트 적립 ---------- */

    function upgradeLevel(state, id) { return (state.upgrades && state.upgrades[id]) || 0; }

    function pointsPerSecond(state) {
      var rate = econ.basePointsPerSecond;
      var host = upgradeById.host;
      if (host) rate += host.perLevel * upgradeLevel(state, 'host');
      rate += raceValue(state, 'human'); // 인간: 기본 포인트
      // 시리즈 특성: '산골의 평온'처럼 시리즈 전체가 기본 적립량을 올리는 단일 수치
      series.forEach(function (s) {
        if (s.trait) rate += seriesTraitValue(state, s.id);
      });
      var demonMult = 1; // 마족: 포인트 배율 (해당 종족 카드 추가 시 자동 적용)
      if (races.demon) {
        var demon = raceValue(state, 'demon');
        if (demon > 0) demonMult += demon / 100;
      }
      var godMult = 1; // 신 '신의 가호': 적립 전체 효율
      if (races.god) {
        var god = raceValue(state, 'god');
        if (god > 0) godMult += god / 100;
      }
      return rate * demonMult * godMult;
    }

    function offlineMaxHours(state) {
      var vault = upgradeById.vault;
      return econ.offlineMaxHoursBase + (vault ? vault.perLevel * upgradeLevel(state, 'vault') : 0);
    }

    function offlinePreview(state, now) {
      var t = isNum(now) ? now : nowFn();
      var elapsed = Math.max(0, Math.floor((t - (state.lastSeen || t)) / 1000));
      var capSec = offlineMaxHours(state) * 3600;
      var counted = Math.min(elapsed, capSec);
      var rate = pointsPerSecond(state);
      var eff = econ.offlineEfficiency;
      if (races.undead) {
        var und = raceValue(state, 'undead');
        if (und > 0) eff += und / 100;
      }
      if (races.god) {
        var godEff = raceValue(state, 'god');
        if (godEff > 0) eff += godEff / 200; // 신의 가호는 오프라인 효율에도 절반만큼 걸린다
      }
      var pts = Math.floor(rate * counted * eff);
      return {
        elapsedSeconds: elapsed,
        countedSeconds: counted,
        capped: elapsed > capSec,
        maxHours: offlineMaxHours(state),
        rate: rate,
        efficiency: eff,
        points: pts
      };
    }

    // 앱을 다시 열었을 때: 오프라인 보상을 대기 상태로 만들고 lastSeen 을 갱신한다.
    function settleOffline(state, now) {
      var t = isNum(now) ? now : nowFn();
      var preview = offlinePreview(state, t);
      if (preview.points > 0 && preview.elapsedSeconds >= econ.offlineMinSeconds) {
        var prev = state.pendingOffline && isNum(state.pendingOffline.points) ? state.pendingOffline.points : 0;
        state.pendingOffline = {
          points: prev + preview.points,
          seconds: preview.countedSeconds,
          capped: preview.capped,
          maxHours: preview.maxHours,
          at: t
        };
      }
      state.lastSeen = t;
      state.lastTick = t;
      return state.pendingOffline;
    }

    function claimOffline(state) {
      var p = state.pendingOffline;
      if (!p || !isNum(p.points) || p.points <= 0) return { ok: false, points: 0 };
      var amount = Math.floor(p.points);
      state.points += amount;
      state.stats.pointsEarned += amount;
      state.pendingOffline = null;
      return { ok: true, points: amount };
    }

    // 접속 중 적립. dt 는 최대 10초까지만 반영해 앱이 백그라운드였다 돌아온 경우의 중복 적립을 막는다.
    function tick(state, now) {
      var t = isNum(now) ? now : nowFn();
      var prev = isNum(state.lastTick) ? state.lastTick : t;
      var dt = clamp((t - prev) / 1000, 0, 10);
      state.lastTick = t;
      state.lastSeen = t;
      if (dt <= 0) return { points: 0, jackpot: null };
      var rate = pointsPerSecond(state);
      var gained = rate * dt;
      state.points += gained;
      state.stats.pointsEarned += gained;

      // 몬스터 '약탈자의 본능' + 이계의 존재 '차원의 대박 보너스': 일정 확률로 포인트 대박
      var jackpot = null;
      var monsterPts = raceValue(state, 'monster');
      var otherPts = raceValue(state, 'otherworld');
      if (monsterPts > 0 || otherPts > 0) {
        var j = econ.jackpot;
        var chancePerSec = clamp(j.baseChancePerSecond +
          monsterPts * j.monsterChancePerPoint +
          otherPts * (j.otherworldChancePerPoint || 0), 0, j.chanceCapPerSecond);
        var chance = 1 - Math.pow(1 - chancePerSec, dt);
        if (rnd() < chance) {
          var bonusMult = 1 + monsterPts * j.monsterBonusPerPoint +
            otherPts * (j.otherworldBonusPerPoint || 0);
          var bonus = rate * j.bonusSeconds * bonusMult;
          state.points += bonus;
          state.stats.pointsEarned += bonus;
          state.stats.jackpots += 1;
          jackpot = { points: bonus, multiplier: bonusMult, chancePerSecond: chancePerSec };
        }
      }
      return { points: gained, jackpot: jackpot };
    }

    /* ---------- 확률 ---------- */

    // 기본 확률표에 행운(엘프)·연속 뽑기 보너스(행운의 촛불·정령)를 적용해 한 장의 등급을 뽑는다.
    function rarityWeights(state, o) {
      var multi = !!(o && o.multi);
      var luck = raceValue(state, 'elf'); // %
      var epicBonus = 0;
      if (multi) {
        epicBonus = econ.multiPackEpicBonus;
        var candle = upgradeById.candle;
        if (candle) epicBonus += candle.perLevel * upgradeLevel(state, 'candle');
        epicBonus = clamp(epicBonus, 0, 3);
      }
      var celestial = 0; // 천족: 에픽 이상 직접 상승
      if (races.celestial) {
        var c = raceValue(state, 'celestial');
        if (c > 0) celestial = c / 100;
      }
      var epicSet = {};
      (econ.epicRarities || []).forEach(function (id) { epicSet[id] = true; });
      return rarities.map(function (r) {
        var w = r.p;
        if (r.order >= 2) w *= (1 + luck / 100);           // 엘프: UC 이상
        if (epicSet[r.id]) w *= (1 + epicBonus + celestial); // 10팩 보너스·천족
        return w;
      });
    }

    // 그 시리즈에 실제 카드가 있는 등급만 남긴다(없는 등급은 확률 0).
    // 예: '산골마을'에는 신화(M)가 없으므로 M 0.05%를 빼고 N~L 로 합계 100%가 되게 재정규화된다.
    function rarityWeightsFor(state, seriesId, o) {
      var w = rarityWeights(state, o);
      if (!seriesId) return w;
      var present = raritiesInSeries(seriesId);
      return w.map(function (weight, i) { return present[rarities[i].id] ? weight : 0; });
    }

    function rollRarity(state, o) {
      var opts = o || {};
      var w = rarityWeightsFor(state, opts.seriesId, opts);
      var total = w.reduce(function (a, b) { return a + b; }, 0);
      if (!(total > 0)) return rarities[0].id;
      var roll = rnd() * total;
      var acc = 0;
      for (var i = 0; i < w.length; i++) {
        acc += w[i];
        if (roll < acc) return rarities[i].id;
      }
      return rarities[rarities.length - 1].id;
    }

    // 뽑힌 등급의 카드가 그 시리즈에 없으면 가장 가까운 등급으로 내려간다(데이터 확장 대비).
    function cardForRarity(seriesId, rarityId) {
      var pool = cards.filter(function (c) { return c.seriesId === seriesId && c.rarity === rarityId; });
      if (pool.length) return pick(pool, rnd);
      var want = rarityById[rarityId] ? rarityById[rarityId].order : 0;
      for (var d = 1; d < rarities.length; d++) {
        var lower = rarities.filter(function (r) { return r.order === want - d; })[0];
        if (lower) {
          pool = cards.filter(function (c) { return c.seriesId === seriesId && c.rarity === lower.id; });
          if (pool.length) return pick(pool, rnd);
        }
        var higher = rarities.filter(function (r) { return r.order === want + d; })[0];
        if (higher) {
          pool = cards.filter(function (c) { return c.seriesId === seriesId && c.rarity === higher.id; });
          if (pool.length) return pick(pool, rnd);
        }
      }
      return null;
    }

    /* ---------- 마일리지 ---------- */

    function duplicateMileage(state, rarityId) {
      var r = rarityById[rarityId];
      if (!r) return 0;
      var scale = upgradeById.scale;
      var mult = 1 + (scale ? scale.perLevel * upgradeLevel(state, 'scale') : 0);
      return Math.max(1, Math.round(r.mileage * mult));
    }

    function addMileage(state, amount) {
      state.mileage += amount;
      state.stats.mileageEarned += amount;
    }

    // 정령 '마일리지 환급': 마일리지를 쓸 때 일부가 되돌아온다(상한 50%).
    function mileageRefundRate(state) {
      if (!races.spirit) return 0;
      return clamp(raceValue(state, 'spirit') / 100, 0, 0.5);
    }

    // 마일리지 지출은 전부 이 함수를 지난다. 환급분을 돌려준다.
    function spendMileage(state, amount) {
      var cost = Math.max(0, Math.floor(amount));
      var refund = Math.min(cost, Math.floor(cost * mileageRefundRate(state)));
      state.mileage -= cost;
      state.stats.mileageSpent += cost;
      if (refund > 0) {
        state.mileage += refund;
        state.stats.mileageEarned += refund;
      }
      return refund;
    }

    /* ---------- 카드팩 ---------- */

    function costDiscount(state) {
      var mart = 0;
      if (races.construct) {
        var c = raceValue(state, 'construct');
        if (c > 0) mart = c / 100;
      }
      var dwarf = 0;
      if (races.dwarf) {
        var d = raceValue(state, 'dwarf');
        if (d > 0) dwarf = d / 100;
      }
      return clamp(dwarf + mart * 0, 0, econ.martDiscountCap);
    }

    // 시리즈별 1팩 비용. seriesId 가 없으면 config 의 기본값(econ.packCostPoints)을 쓴다.
    function seriesPackCost(seriesId) {
      var s = seriesId ? seriesById[seriesId] : null;
      var cost = s && s.packCostPoints;
      return (typeof cost === 'number' && cost > 0) ? cost : econ.packCostPoints;
    }

    function packPrice(state, multi, seriesId) {
      var base = seriesPackCost(seriesId) * (multi ? econ.multiPackPacks : 1);
      if (multi) base *= (1 - econ.multiPackDiscount);
      var seal = upgradeById.seal;
      var sealOff = seal ? Math.min(seal.cap || 0.2, seal.perLevel * upgradeLevel(state, 'seal')) : 0;
      var total = base * (1 - sealOff) * (1 - costDiscount(state));
      return Math.max(1, Math.round(total));
    }

    function canAffordPack(state, multi, seriesId) { return state.points >= packPrice(state, multi, seriesId); }

    // 팩 한 번 개봉. multi=true 면 10팩(50장)을 한 번에 뽑는다.
    function openPack(state, seriesId, o) {
      var options = o || {};
      var multi = !!options.multi;
      var sid = seriesId || (state.unlockedSeries[0]);
      if (state.unlockedSeries.indexOf(sid) < 0) return { ok: false, reason: 'locked' };
      if (!cardsOfSeries(sid).length) return { ok: false, reason: 'no-cards' };
      var price = packPrice(state, multi, sid);
      if (state.points < price) return { ok: false, reason: 'points', need: price };
      state.points -= price;
      state.stats.pointsSpent += price;

      var packs = multi ? econ.multiPackPacks : 1;
      var results = [];
      for (var p = 0; p < packs; p++) {
        for (var i = 0; i < econ.packSize; i++) {
          var rarityId = rollRarity(state, { multi: multi, seriesId: sid });
          var card = cardForRarity(sid, rarityId);
          if (!card) continue;
          results.push(grantCard(state, card, multi));
        }
      }
      state.stats.packsOpened += packs;
      if (multi) state.stats.multiPacksOpened += 1;
      bumpQuest(state, 'packsOpened', packs);
      var masters = checkMaster(state);
      var unlocked = checkAchievements(state);
      return {
        ok: true, cards: results, price: price, multi: multi, packs: packs,
        epicPlus: results.filter(function (r) { return isEpic(r.rarity); }).length,
        newCount: results.filter(function (r) { return r.isNew; }).length,
        masters: masters, achievements: unlocked,
        newlyUnlockedSeries: checkAutoUnlock(state)
      };
    }

    function isEpic(rarityId) {
      return (econ.epicRarities || []).indexOf(rarityId) >= 0;
    }

    function grantCard(state, card, viaMulti) {
      var entry = state.collection[card.id];
      var isNew = !entry;
      var dupMileage = 0;
      if (!entry) {
        state.collection[card.id] = { count: 1, star: 1, firstAt: nowFn() };
      } else {
        entry.count += 1;
        dupMileage = duplicateMileage(state, card.rarity);
        addMileage(state, dupMileage);
      }
      state.stats.pulls += 1;
      state.stats.byRarity[card.rarity] = (state.stats.byRarity[card.rarity] || 0) + 1;
      return {
        id: card.id, name: card.name, rarity: card.rarity, art: card.art,
        isNew: isNew, duplicateMileage: dupMileage, viaMulti: !!viaMulti
      };
    }

    function openTutorialPack(state) {
      if (state.tutorialDone) return { ok: false, reason: 'done' };
      var ids = (config.tutorial && config.tutorial.cards) || [];
      var results = [];
      ids.forEach(function (id) {
        var card = cardById[id];
        if (!card) return;
        results.push(grantCard(state, card, false));
      });
      state.stats.packsOpened += 1;
      bumpQuest(state, 'packsOpened', 1);
      state.tutorialDone = true;
      state.tutorialStep = 0;
      var tutMasters = checkMaster(state);
      return {
        ok: true, cards: results, achievements: checkAchievements(state), masters: tutMasters,
        newlyUnlockedSeries: checkAutoUnlock(state)
      };
    }

    /* ---------- 일일 ---------- */

    function ensureDaily(state, now) {
      var t = isNum(now) ? now : nowFn();
      var key = dateKey(t);
      if (!state.daily || typeof state.daily !== 'object') {
        state.daily = { date: key, freePacksUsed: 0, freeRefreshesUsed: 0, paidRefreshes: 0, quests: {}, questClaims: {} };
      }
      if (state.daily.date !== key) {
        state.daily = { date: key, freePacksUsed: 0, freeRefreshesUsed: 0, paidRefreshes: 0, quests: {}, questClaims: {} };
      }
      if (!state.daily.quests || typeof state.daily.quests !== 'object') state.daily.quests = {};
      if (!state.daily.questClaims || typeof state.daily.questClaims !== 'object') state.daily.questClaims = {};
      return state.daily;
    }

    /* ---------- 일일 선술집 의뢰 ---------- */

    function findQuest(questId) {
      for (var i = 0; i < dailyQuests.length; i++) {
        if (dailyQuests[i].id === questId) return dailyQuests[i];
      }
      return null;
    }

    // 진행도 누적. target 에서 멈추고, 오늘 날짜가 아니면 먼저 초기화한다.
    function bumpQuest(state, type, amount, now) {
      if (!dailyQuests.length || !type) return;
      ensureDaily(state, now);
      var list = dailyQuests.filter(function (q) { return q.type === type; });
      list.forEach(function (q) {
        var cur = state.daily.quests[q.id] || 0;
        state.daily.quests[q.id] = Math.min(q.target, cur + (amount || 0));
      });
    }

    function questProgress(state, quest, now) {
      var daily = ensureDaily(state, now);
      var cur = daily.quests[quest.id] || 0;
      return {
        cur: Math.min(quest.target, Math.max(0, cur)),
        target: quest.target,
        rate: quest.target > 0 ? Math.min(1, cur / quest.target) : 1
      };
    }

    function questRewardText(reward) {
      var parts = [];
      if (reward && reward.points) parts.push('◈ ' + reward.points);
      if (reward && reward.mileage) parts.push('✦ ' + reward.mileage);
      return parts.join(' · ');
    }

    // 홈 화면이 그리는 의뢰 3종. 매일 자정(로컬 날짜 변경)에 진행도가 0으로 돌아간다.
    function dailyQuestInfo(state, now) {
      var daily = ensureDaily(state, now);
      return {
        date: daily.date,
        quests: dailyQuests.map(function (q) {
          var p = questProgress(state, q, now);
          return {
            id: q.id, name: q.name, desc: q.desc, icon: q.icon || '📜', type: q.type,
            target: q.target, cur: p.cur, rate: p.rate,
            done: p.cur >= q.target,
            claimed: !!daily.questClaims[q.id],
            canClaim: p.cur >= q.target && !daily.questClaims[q.id],
            reward: q.reward || {},
            rewardText: questRewardText(q.reward)
          };
        })
      };
    }

    // 수령은 하루에 한 번씩만. 보상은 업적과 같은 방식으로 바로 지급한다.
    function claimDailyQuest(state, questId, now) {
      ensureDaily(state, now);
      var q = findQuest(questId);
      if (!q) return { ok: false, reason: 'unknown' };
      var p = questProgress(state, q, now);
      if (p.cur < q.target) return { ok: false, reason: 'progress', cur: p.cur, target: q.target };
      if (state.daily.questClaims[q.id]) return { ok: false, reason: 'claimed' };
      state.daily.questClaims[q.id] = true;
      var rw = q.reward || {};
      if (rw.points) { state.points += rw.points; state.stats.pointsEarned += rw.points; }
      if (rw.mileage) addMileage(state, rw.mileage);
      return { ok: true, id: q.id, name: q.name, reward: rw, text: questRewardText(rw) };
    }

    // 상점 탭을 열었을 때 한 번 부른다(방문도 '암시장 순찰'로 친다).
    function noteMarketVisit(state, now) {
      bumpQuest(state, 'market', 1, now);
      return dailyQuestInfo(state, now);
    }

    function freePacksLeft(state, now) {
      ensureDaily(state, now);
      return Math.max(0, econ.dailyFreePacks - state.daily.freePacksUsed);
    }

    // 수인 '일일 보상': 하루 1회 무료 팩의 카드 수가 늘어난다(단일 수치).
    function dailyPackBonus(state) {
      if (!races.beastfolk || !races.beastfolk.trait) return 0;
      // raceValue 는 이미 perPoint 가 곱해진 '장' 단위 값이다.
      var v = raceValue(state, 'beastfolk');
      if (v <= 0) return 0;
      return Math.round(v);
    }

    function dailyPackSize(state) {
      return econ.packSize + dailyPackBonus(state);
    }

    function openDailyPack(state, seriesId, now) {
      ensureDaily(state, now);
      if (state.daily.freePacksUsed >= econ.dailyFreePacks) return { ok: false, reason: 'used' };
      var sid = seriesId || state.unlockedSeries[0];
      if (!cardsOfSeries(sid).length) return { ok: false, reason: 'no-cards' };
      state.daily.freePacksUsed += 1;
      var results = [];
      var size = dailyPackSize(state);
      for (var i = 0; i < size; i++) {
        var rarityId = rollRarity(state, { multi: false, seriesId: sid });
        var card = cardForRarity(sid, rarityId);
        if (card) results.push(grantCard(state, card, false));
      }
      state.stats.packsOpened += 1;
      bumpQuest(state, 'packsOpened', 1, now);
      var dailyMasters = checkMaster(state);
      return {
        ok: true, cards: results, achievements: checkAchievements(state), masters: dailyMasters,
        newlyUnlockedSeries: checkAutoUnlock(state)
      };
    }

    /* ---------- 강화 ---------- */

    function starMul(state, cardId) {
      var e = state.collection[cardId];
      if (!e) return 0;
      return econ.starMultipliers[e.star - 1] || 1;
    }

    function starCost(state, cardId) {
      var c = cardById[cardId];
      var e = state.collection[cardId];
      if (!c || !e) return null;
      if (e.star >= econ.starMultipliers.length) return null;
      var base = rarityById[c.rarity].mileage * econ.starCostFactor * e.star;
      return Math.max(1, Math.round(base * (1 - costDiscount(state))));
    }

    function upgradeStar(state, cardId) {
      var e = state.collection[cardId];
      if (!e) return { ok: false, reason: 'not-owned' };
      var cost = starCost(state, cardId);
      if (cost === null) return { ok: false, reason: 'max' };
      if (state.mileage < cost) return { ok: false, reason: 'mileage', need: cost };
      var refund = spendMileage(state, cost);
      e.star += 1;
      bumpQuest(state, 'handwork', 1);
      return { ok: true, star: e.star, cost: cost, refund: refund, multiplier: starMul(state, cardId) };
    }

    function upgradeCostOf(state, id) {
      var u = upgradeById[id];
      if (!u) return null;
      var lv = upgradeLevel(state, id);
      if (lv >= u.maxLevel) return null;
      return Math.round(u.baseCost * Math.pow(u.costGrowth, lv));
    }

    function buyUpgrade(state, id) {
      var u = upgradeById[id];
      if (!u) return { ok: false, reason: 'unknown' };
      var cost = upgradeCostOf(state, id);
      if (cost === null) return { ok: false, reason: 'max' };
      var cur = u.currency === 'mileage' ? state.mileage : state.points;
      if (cur < cost) return { ok: false, reason: u.currency, need: cost };
      if (u.currency === 'mileage') { state.mileage -= cost; state.stats.mileageSpent += cost; }
      else { state.points -= cost; state.stats.pointsSpent += cost; }
      state.upgrades[id] = upgradeLevel(state, id) + 1;
      bumpQuest(state, 'handwork', 1);
      return { ok: true, level: state.upgrades[id], cost: cost };
    }

    /* ---------- 도감 ---------- */

    function seriesStats(state, seriesId) {
      var list = cardsOfSeries(seriesId);
      var owned = list.filter(function (c) { return !!state.collection[c.id]; }).length;
      var total = list.length;
      return {
        seriesId: seriesId,
        owned: owned,
        total: total,
        rate: total ? owned / total : 0,
        complete: total > 0 && owned === total,
        mastered: !!state.master[seriesId]
      };
    }

    function collectionContribution(state, cardId) {
      var c = cardById[cardId];
      var e = state.collection[cardId];
      if (!c || !e) return 0;
      var r = rarityById[c.rarity];
      return r.points * (e.star - 1) * (econ.starMultipliers[e.star - 1] || 1) / 1; // 표시용: 성급으로 오른 몫
    }

    function cardContribution(state, cardId) {
      var c = cardById[cardId];
      var e = state.collection[cardId];
      if (!c || !e) return 0;
      var r = rarityById[c.rarity];
      return r.points * (econ.starMultipliers[e.star - 1] || 1);
    }

    // 시리즈 100% 완성 → 영구 마스터 보너스. 한 번 얻으면 데이터가 늘어도 회수되지 않는다.
    function checkMaster(state, now) {
      var granted = [];
      series.forEach(function (s) {
        if (state.master[s.id]) return;
        var st = seriesStats(state, s.id);
        if (!st.complete) return;
        var raceSet = {};
        cardsOfSeries(s.id).forEach(function (c) { raceSet[c.race] = true; });
        state.master[s.id] = {
          title: (s.master && s.master.title) || s.name,
          raceMultiplier: (s.master && s.master.raceMultiplier) || econ.masterRaceMultiplier,
          encyclopediaPct: (s.master && s.master.encyclopediaPct) || econ.encyclopediaPctPerSeries,
          races: Object.keys(raceSet),
          at: isNum(now) ? now : nowFn()
        };
        granted.push({ seriesId: s.id, name: s.name, title: state.master[s.id].title, races: state.master[s.id].races });
      });
      return granted;
    }

    function toggleDisplay(state, cardId) {
      var i = state.displayed.indexOf(cardId);
      if (i >= 0) { state.displayed.splice(i, 1); return { ok: true, displayed: false }; }
      if (!state.collection[cardId]) return { ok: false, reason: 'not-owned' };
      if (state.displayed.length >= 3) return { ok: false, reason: 'full' };
      state.displayed.push(cardId);
      return { ok: true, displayed: true };
    }

    /* ---------- 업적 ---------- */

    function achievementProgress(state, a) {
      var maxRate = 0;
      series.forEach(function (s) { maxRate = Math.max(maxRate, seriesStats(state, s.id).rate); });
      switch (a.type) {
        case 'packsOpened': return { cur: state.stats.packsOpened, target: a.target };
        case 'multiPacks': return { cur: state.stats.multiPacksOpened, target: a.target };
        case 'seriesRate': return { cur: maxRate, target: a.target, pct: true };
        case 'seriesComplete': return { cur: Object.keys(state.master).length, target: a.target };
        case 'uniqueCards': return { cur: Object.keys(state.collection).length, target: a.target };
        case 'rarityCollected': {
          var sameRarity = 0;
          Object.keys(state.collection).forEach(function (id) {
            var c = cardById[id];
            if (c && c.rarity === a.rarity) sameRarity += 1;
          });
          return { cur: sameRarity, target: a.target };
        }
        case 'raceCollected': {
          var owned = 0;
          Object.keys(state.collection).forEach(function (id) {
            var c = cardById[id];
            if (c && c.race === a.race) owned += 1;
          });
          return { cur: owned, target: a.target };
        }
        default: return { cur: 0, target: a.target };
      }
    }

    function checkAchievements(state, now) {
      var unlocked = [];
      achievements.forEach(function (a) {
        if (state.achievements[a.id]) return;
        var p = achievementProgress(state, a);
        if (p.cur >= p.target) {
          state.achievements[a.id] = isNum(now) ? now : nowFn();
          var rw = a.reward || {};
          if (rw.points) { state.points += rw.points; state.stats.pointsEarned += rw.points; }
          if (rw.mileage) addMileage(state, rw.mileage);
          unlocked.push({ id: a.id, name: a.name, reward: rw, gold: !!a.gold });
        }
      });
      return unlocked;
    }

    /* ---------- 상점 ---------- */

    // autoUnlock 달성도. 카드 조합(type:'cards')과 마스터 개수(type:'masters')를 지원한다.
    function autoUnlockInfo(state, f) {
      var a = f && f.autoUnlock;
      if (!a) return null;
      if (a.type === 'cards') {
        var ids = a.cardIds || [];
        var have = ids.filter(function (id) { return !!state.collection[id]; });
        return {
          type: 'cards', cur: have.length, total: ids.length, met: ids.length > 0 && have.length >= ids.length,
          label: have.length + '/' + ids.length + '장 수집',
          cardIds: ids.slice(),
          missing: ids.filter(function (id) { return !state.collection[id]; })
        };
      }
      if (a.type === 'masters') {
        var need = Math.max(1, a.count || 1);
        var cur = Object.keys(state.master || {}).length;
        return {
          type: 'masters', cur: cur, total: need, met: cur >= need,
          label: '마스터 ' + Math.min(cur, need) + '/' + need + '개'
        };
      }
      return { type: a.type || 'unknown', cur: 0, total: 1, met: false, label: '조건 미확인' };
    }

    // 조건을 채운 autoUnlock 시리즈를 마일리지 차감 없이 즉시 연다. 새로 열린 목록을 돌려준다.
    function checkAutoUnlock(state, now) {
      var opened = [];
      futureSeries.forEach(function (f) {
        if (!f.autoUnlock) return;
        if (state.unlockedSeries.indexOf(f.id) >= 0) return;
        if (!cardsOfSeries(f.id).length) return;
        var info = autoUnlockInfo(state, f);
        if (!info || !info.met) return;
        state.unlockedSeries.push(f.id);
        opened.push({ seriesId: f.id, name: f.name, tier: f.tier, auto: true, at: isNum(now) ? now : nowFn() });
      });
      return opened;
    }

    function futureStatus(state, f) {
      var au = autoUnlockInfo(state, f);
      var target = f.unlock && seriesById[f.unlock.series] ? seriesStats(state, f.unlock.series) : null;
      var rate = target ? target.rate : 0;
      var need = f.unlock ? f.unlock.rate : 0;
      var hasCards = DATA.cards.some(function (c) { return c.seriesId === f.id; });
      var unlocked = state.unlockedSeries.indexOf(f.id) >= 0;
      var met = au ? au.met : rate >= need;
      return {
        id: f.id, name: f.name, tier: f.tier, hint: f.hint,
        cost: au ? 0 : f.costMileage,
        conditionRate: rate, needRate: need,
        conditionMet: unlocked ? true : met,
        auto: !!au, autoUnlock: au, autoMet: au ? au.met : false,
        hasCards: hasCards, unlocked: unlocked,
        unlockable: !au && hasCards && met && !unlocked
      };
    }

    function unlockSeries(state, seriesId) {
      var f = futureSeries.filter(function (x) { return x.id === seriesId; })[0];
      if (!f) {
        if (seriesById[seriesId]) return { ok: true, already: true };
        return { ok: false, reason: 'unknown' };
      }
      var st = futureStatus(state, f);
      if (st.unlocked) return { ok: false, reason: 'unlocked' };
      if (f.autoUnlock) return { ok: false, reason: 'auto', hint: f.hint };
      if (!st.conditionMet) return { ok: false, reason: 'condition', hint: f.hint };
      if (!st.hasCards) return { ok: false, reason: 'no-cards', hint: f.hint };
      if (state.mileage < f.costMileage) return { ok: false, reason: 'mileage', need: f.costMileage };
      var refund = spendMileage(state, f.costMileage);
      state.unlockedSeries.push(seriesId);
      return { ok: true, cost: f.costMileage, refund: refund };
    }

    function marketRarityPool() {
      // 실제 카드가 있는 등급만 매물로 나온다(신화 카드를 데이터에 추가하면 자동 등장).
      var present = {};
      cards.forEach(function (c) { present[c.rarity] = true; });
      return rarities.filter(function (r) { return present[r.id]; });
    }

    function marketPrice(state, rarityId) {
      var r = rarityById[rarityId];
      if (!r) return 0;
      var martOff = 0;
      if (races.construct) {
        var c = raceValue(state, 'construct');
        if (c > 0) martOff = c / 100;
      }
      martOff = clamp(martOff, 0, econ.martDiscountCap);
      return Math.max(1, Math.round(r.marketPrice * (market.priceMultiplier || 1) * (1 - martOff)));
    }

    function generateMarket(state, now) {
      var t = isNum(now) ? now : nowFn();
      var pool = marketRarityPool();
      var weights = pool.map(function (r) { return (market.rarityWeights && market.rarityWeights[r.id]) || 0.001; });
      var total = weights.reduce(function (a, b) { return a + b; }, 0);
      var count = market.slotCountMin + Math.floor(rnd() * (market.slotCountMax - market.slotCountMin + 1));
      var slots = [];
      var guard = 0;
      while (slots.length < count && guard < 100) {
        guard += 1;
        var roll = rnd() * total;
        var acc = 0, chosen = pool[0];
        for (var i = 0; i < pool.length; i++) { acc += weights[i]; if (roll < acc) { chosen = pool[i]; break; } }
        var card = cardForRarity(state.unlockedSeries[0], chosen.id);
        if (!card) continue;
        slots.push({ cardId: card.id, rarity: chosen.id, price: marketPrice(state, chosen.id) });
      }
      state.market = {
        slots: slots,
        generatedAt: t,
        nextAutoAt: t + (market.autoRefreshHours || 24) * 3600 * 1000
      };
      return state.market.slots;
    }

    function ensureMarket(state, now) {
      var t = isNum(now) ? now : nowFn();
      if (!state.market.slots || !state.market.slots.length || !state.market.nextAutoAt || state.market.nextAutoAt <= t) {
        return generateMarket(state, t);
      }
      return state.market.slots;
    }

    function refreshInfo(state, now) {
      ensureDaily(state, now);
      var free = Math.max(0, (market.freeRefreshesPerDay || 1) - state.daily.freeRefreshesUsed);
      var paidLeft = Math.max(0, (market.maxPaidRefreshes || 5) - state.daily.paidRefreshes);
      var cost = Math.round(market.paidRefreshBaseCost * Math.pow(market.paidRefreshGrowth || 1.6, state.daily.paidRefreshes));
      return { freeLeft: free, paidLeft: paidLeft, paidCost: cost, totalLeft: free + paidLeft };
    }

    function refreshMarket(state, now) {
      var t = isNum(now) ? now : nowFn();
      ensureDaily(state, t);
      var info = refreshInfo(state, t);
      if (info.freeLeft > 0) {
        state.daily.freeRefreshesUsed += 1;
        generateMarket(state, t);
        bumpQuest(state, 'market', 1, t);
        return { ok: true, free: true, price: 0 };
      }
      if (info.paidLeft <= 0) return { ok: false, reason: 'limit' };
      if (state.mileage < info.paidCost) return { ok: false, reason: 'mileage', need: info.paidCost };
      var refreshRefund = spendMileage(state, info.paidCost);
      state.daily.paidRefreshes += 1;
      generateMarket(state, t);
      bumpQuest(state, 'market', 1, t);
      return { ok: true, free: false, price: info.paidCost, refund: refreshRefund };
    }

    function buyMarketItem(state, index) {
      var item = state.market.slots[index];
      if (!item) return { ok: false, reason: 'gone' };
      var card = cardById[item.cardId];
      if (!card) return { ok: false, reason: 'gone' };
      if (state.mileage < item.price) return { ok: false, reason: 'mileage', need: item.price };
      var marketRefund = spendMileage(state, item.price);
      var res = grantCard(state, card, false);
      res.price = item.price;
      state.market.slots.splice(index, 1);
      bumpQuest(state, 'market', 1);
      var masters = checkMaster(state);
      return {
        ok: true, card: res, price: item.price, refund: marketRefund,
        achievements: checkAchievements(state), masters: masters,
        newlyUnlockedSeries: checkAutoUnlock(state)
      };
    }

    /* ---------- 확장/내보내기 ---------- */

    function cardKey(cardId) { return cardId; }
    function getCard(id) { return cardById[id] || null; }
    function getSeries(id) { return seriesById[id] || null; }
    function getRarity(id) { return rarityById[id] || null; }
    function allCards() { return cards.slice(); }
    function allSeries() { return series.slice(); }
    function allRaces() { return races; }

    function lockedSeriesList(state) {
      return futureSeries.map(function (f) { return futureStatus(state, f); });
    }

    function dailyInfo(state, now) {
      var t = isNum(now) ? now : nowFn();
      ensureDaily(state, t);
      var left = Math.max(0, econ.dailyFreePacks - state.daily.freePacksUsed);
      return { freePacksLeft: left, freePacksTotal: econ.dailyFreePacks, date: state.daily.date };
    }

    return {
      data: DATA, config: config, econ: econ,
      defaultState: defaultState, load: load, save: save, normalize: normalize,
      pointsPerSecond: pointsPerSecond, offlinePreview: offlinePreview, offlineMaxHours: offlineMaxHours,
      settleOffline: settleOffline, claimOffline: claimOffline, tick: tick,
      raceValue: raceValue, raceRaw: raceRaw, traitSummary: traitSummary, raceInfo: raceInfo,
      seriesRaw: seriesRaw, seriesTraitValue: seriesTraitValue, seriesTraitSummary: seriesTraitSummary,
      rarityWeights: rarityWeights, rarityWeightsFor: rarityWeightsFor, rollRarity: rollRarity, cardForRarity: cardForRarity,
      packPrice: packPrice, seriesPackCost: seriesPackCost, canAffordPack: canAffordPack,
      costDiscount: costDiscount, openPack: openPack, openTutorialPack: openTutorialPack,
      openDailyPack: openDailyPack, dailyInfo: dailyInfo, freePacksLeft: freePacksLeft,
      dailyPackSize: dailyPackSize, dailyPackBonus: dailyPackBonus,
      dailyQuests: dailyQuests, dailyQuestInfo: dailyQuestInfo, claimDailyQuest: claimDailyQuest,
      questProgress: questProgress, noteMarketVisit: noteMarketVisit, bumpQuest: bumpQuest,
      starCost: starCost, starMul: starMul, upgradeStar: upgradeStar,
      upgradeCostOf: upgradeCostOf, buyUpgrade: buyUpgrade, upgradeLevel: upgradeLevel,
      seriesStats: seriesStats, checkMaster: checkMaster, masterList: masterList, encyclopediaMultiplier: encyclopediaMultiplier,
      toggleDisplay: toggleDisplay, cardContribution: cardContribution, collectionContribution: collectionContribution,
      achievements: achievements, achievementProgress: achievementProgress, checkAchievements: checkAchievements,
      lockedSeriesList: lockedSeriesList, unlockSeries: unlockSeries, futureStatus: futureStatus,
      autoUnlockInfo: autoUnlockInfo, checkAutoUnlock: checkAutoUnlock,
      mileageRefundRate: mileageRefundRate, spendMileage: spendMileage,
      marketPrice: marketPrice, generateMarket: generateMarket, ensureMarket: ensureMarket,
      refreshMarket: refreshMarket, refreshInfo: refreshInfo, buyMarketItem: buyMarketItem,
      getCard: getCard, getSeries: getSeries, getRarity: getRarity,
      allCards: allCards, allSeries: allSeries, allRaces: allRaces,
      mulberry32: mulberry32, dateKey: dateKey, duplicateMileage: duplicateMileage,
      isEpic: isEpic, rarityById: rarityById, seriesById: seriesById
    };
  }

  return { createEngine: createEngine, mulberry32: mulberry32, SAVE_VERSION: SAVE_VERSION };
});
