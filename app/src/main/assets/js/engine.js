/*
 * 리틀 포켓 판타지 v2.1.0 — 카드형 오토배틀러 엔진 (순수 로직 · DOM 없음 · Node 테스트 가능)
 * 사이드라인 4칸: 치유 물약 · 해독 물약 · 연막탄(3초 쿨다운) + 유틸리티 도구(행동 충전식 6칸)
 * createEngine(DATA, {rnd, now}) → engine
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.LPFEngine = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var STEP_MS = 50;

  function mulberry32(a) {
    a = a >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function createEngine(DATA, opts) {
    opts = opts || {};
    var rnd = opts.rnd || mulberry32(opts.seed === undefined ? 20270102 : opts.seed);
    var nowFn = opts.now || function () { return Date.now(); };

    var B_ = DATA.balance;
    var ITEM_MAX = DATA.ITEM_MAX || 5;
    var UTIL_MAX = DATA.UTILITY_CHARGE_MAX || B_.utilityCharge || 6;
    var UTIL = DATA.utilityToolMap || {};
    var DEFAULT_UTIL = DATA.DEFAULT_UTILITY || 'horn';
    var JOB = DATA.jobMap;
    var RELIC = DATA.relicMap;
    var TRINKET = DATA.trinketMap;
    var TRAIT = DATA.traitMap;
    var MON = DATA.monsterMap;
    var SIDE = DATA.sideItemMap;
    var ITEM = DATA.sideItemMap;
    var JOBS = DATA.jobs;
    var MONSTERS = DATA.monsters;
    var TRINKETS = DATA.trinkets;
    var RELICS = DATA.relics;
    var TRAITS = DATA.traits;

    function rInt(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
    function chance(p) { return rnd() < p; }
    function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
    function shuffle(arr) {
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(rnd() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
      }
      return arr;
    }
    function pickN(arr, n) { return shuffle(arr.slice()).slice(0, n); }
    function sum(arr, fn) { var s = 0; for (var i = 0; i < arr.length; i++) s += fn ? fn(arr[i]) : arr[i]; return s; }

    /* =========================================================
     * 메타 · 상태
     * ========================================================= */
    function newMeta() {
      return { collection: {}, clears: 0, runs: 0, bestWave: 0, seenMonsters: {}, totalKills: 0, lastResult: null };
    }
    function ensureMeta(meta) {
      meta = meta || newMeta();
      if (!meta.collection) meta.collection = {};
      if (typeof meta.clears !== 'number') meta.clears = 0;
      if (typeof meta.runs !== 'number') meta.runs = 0;
      if (typeof meta.bestWave !== 'number') meta.bestWave = 0;
      if (!meta.seenMonsters) meta.seenMonsters = {};
      if (typeof meta.totalKills !== 'number') meta.totalKills = 0;
      JOBS.forEach(function (j) {
        if (!meta.collection[j.id]) meta.collection[j.id] = { silver: false, gold: false, clears: 0 };
      });
      return meta;
    }

    function newRun(meta) {
      var st = {
        v: 3, phase: 'camp', act: 1, wave: 1, totalWave: 1,
        gold: B_.starterGold,
        party: [null, null, null, null],
        relics: [],
        items: clone(B_.starterItems),
        utilityTool: DEFAULT_UTIL,
        utilityOwned: [DEFAULT_UTIL],
        families: [],
        bonusAtk: 0, ledgerAtk: 0, goldSpentTotal: 0, ledgerTriggered: 0,
        shop: { cards: [], rerollCount: 0 },
        reward: null, trinketOffer: null, event: null, battle: null, result: null,
        stats: { battlesWon: 0, kills: 0, goldEarned: 0, relicsFired: 0 },
        uidSeq: 1, eventDone: false, seedBase: Math.floor(rnd() * 1e9),
        meta: ensureMeta(meta)
      };
      // 시작 직종 2명
      var starters = pickN(DATA.starterPool, B_.starterJobs);
      starters.forEach(function (id) { addUnit(st, id); });
      rollShop(st);
      return st;
    }

    // v2.0.0 저장본 호환: 스턴 부적·화염 폭탄 제거, 해독 물약 추가, 유틸리티 도구 기본값 보정
    function ensureRun(st) {
      if (!st) return st;
      if (!st.items || typeof st.items !== 'object') st.items = {};
      // 3초 쿨다운 소모품 3종 (치유 · 해독 · 연막)
      ['heal', 'antidote', 'smoke'].forEach(function (k) {
        if (typeof st.items[k] !== 'number') st.items[k] = 0;
      });
      delete st.items.potion; delete st.items.firebomb; delete st.items.stun;
      if (!st.utilityOwned || !st.utilityOwned.length) st.utilityOwned = [DEFAULT_UTIL];
      st.utilityOwned = st.utilityOwned.filter(function (id) { return !!UTIL[id]; });
      if (st.utilityOwned.indexOf(DEFAULT_UTIL) < 0) st.utilityOwned.unshift(DEFAULT_UTIL);
      if (!st.utilityTool || !UTIL[st.utilityTool] || st.utilityOwned.indexOf(st.utilityTool) < 0) st.utilityTool = DEFAULT_UTIL;
      if (st.battle) st.battle = null;
      return st;
    }

    /* =========================================================
     * 직종 유닛 · 스탯 · 인접 시너지
     * ========================================================= */
    function traitMods(tr) {
      var m = {};
      if (!tr) return m;
      switch (tr.id) {
        case 'brave': m.hpPct = 0.05; m.atkPct = 0.05; break;
        case 'aggressive': m.atkPct = 0.08; break;
        case 'lucky': m.critPct = 0.08; break;
        case 'greedy': m.goldFlat = 2; break;
        case 'coward': m.dmgTakenPct = -0.30; break; // 첫 피격에서 소모
        case 'suspicious': m.dmgTakenPct = -0.05; break;
        case 'stubborn': m.hpPct = 0.10; break;
        case 'laidback': m.hpPct = 0.12; m.spdPct = -0.06; break;
        case 'cool': m.critDmgPct = 0.25; break;
        case 'talkative': m.goldFlat = 1; break;
      }
      return m;
    }
    function emptyMods() {
      return { atkPct: 0, spdPct: 0, critPct: 0, evaPct: 0, hpPct: 0, dmgTakenPct: 0, dmgDealtPct: 0, regenPct: 0, leechPct: 0, critDmgPct: 0, goldFlat: 0, shieldPct: 0 };
    }
    function addMods(dst, src) {
      if (!src) return dst;
      for (var k in src) if (typeof src[k] === 'number') dst[k] = (dst[k] || 0) + src[k];
      return dst;
    }
    function adjTargets(target, slot) {
      if (target === 'behind') return [slot + 1];
      if (target === 'front') return [slot - 1];
      if (target === 'adjacent') return [slot - 1, slot + 1];
      if (target === 'selfFront') return slot <= 1 ? [slot] : [];
      if (target === 'selfBack') return slot >= 2 ? [slot] : [];
      if (target === 'self') return [slot];
      return [];
    }
    function familyCounts(st) {
      var c = {};
      DATA.familyIds.forEach(function (f) { c[f] = 0; });
      st.party.forEach(function (u) { if (u && JOB[u.jobId]) c[JOB[u.jobId].family]++; });
      return c;
    }
    // 슬롯별 인접/순서 시너지 (배지 + 모디파이어)
    function slotSynergy(st, slot) {
      var mods = emptyMods();
      var badges = [];
      for (var j = 0; j < 4; j++) {
        var src = st.party[j]; if (!src) continue;
        var job = JOB[src.jobId]; if (!job || !job.adj) continue;
        var targets = adjTargets(job.adj.target, j);
        if (targets.indexOf(slot) >= 0 && st.party[slot]) {
          addMods(mods, job.adj.mods);
          badges.push({ fromSlot: j, fromJob: src.jobId, name: job.adj.name, desc: job.adj.desc, self: j === slot });
        }
      }
      return { mods: mods, badges: badges };
    }
    function adjInfo(st) {
      var out = [];
      for (var s = 0; s < 4; s++) out.push(st.party[s] ? slotSynergy(st, s).badges : []);
      return out;
    }

    function unitStats(st, slot) {
      var u = st.party[slot];
      if (!u) return null;
      var job = JOB[u.jobId];
      var mods = emptyMods();
      var tr = u.traitId ? TRAIT[u.traitId] : null;
      addMods(mods, traitMods(tr));
      var syn = slotSynergy(st, slot);
      addMods(mods, syn.mods);
      var fc = familyCounts(st);
      if (fc.warrior >= 2) mods.atkPct += 0.08;
      if (fc.holy >= 2) mods.hpPct += 0.10;
      if (fc.agile >= 2) mods.critPct += 0.08;
      if (fc.dark >= 2) mods.leechPct += 0.08;
      if (st.relics.indexOf('archer_scope') >= 0) mods.critPct += 0.15;
      // 장신구 정적 효과
      if (u.trinket === 'overclock') { mods.spdPct += 0.35; mods.dmgTakenPct += 0.15; }
      if (u.trinket === 'holy_grail') mods.hpPct += 0.20;
      // 직종 기본 회피
      var baseEva = 0;
      if (u.jobId === 'rogue') baseEva = 0.25;
      if (u.jobId === 'acrobat') baseEva = 0.30;
      if (u.jobId === 'monk') baseEva = 0.15;
      baseEva += mods.evaPct;
      baseEva = clamp(baseEva, 0, 0.65);

      var maxHp = Math.round(job.hp * (1 + mods.hpPct) * (B_.allyHpScale || 1));
      var atk = Math.max(1, Math.round(job.atk * (1 + mods.atkPct) * (B_.allyAtkScale || 1)) + (st.bonusAtk || 0) + (st.ledgerAtk || 0));
      var spd = Math.round(job.spd / (1 + mods.spdPct));
      var crit = clamp(job.crit + mods.critPct, 0, 1);
      var critMult = B_.critMult + mods.critDmgPct;
      var dmgTakenMul = Math.max(0.25, 1 + mods.dmgTakenPct);
      var dmgDealtMul = 1 + mods.dmgDealtPct;
      var leech = mods.leechPct;
      var regenPct = mods.regenPct;
      return {
        jobId: u.jobId, name: job.name, art: 'art/' + job.art + '.webp', family: job.family,
        maxHp: maxHp, atk: atk, spd: spd, armor: job.armor || 0, crit: crit, critMult: critMult,
        eva: baseEva, dmgTakenMul: dmgTakenMul, dmgDealtMul: dmgDealtMul, leech: leech, regenPct: regenPct,
        mods: mods, badges: syn.badges, trait: tr
      };
    }

    function addUnit(st, jobId, opts) {
      opts = opts || {};
      var job = JOB[jobId]; if (!job) return null;
      var slot = -1;
      for (var i = 0; i < 4; i++) if (!st.party[i]) { slot = i; break; }
      if (slot < 0) return null;
      var traitId = opts.traitId || pick(TRAITS).id;
      var u = { uid: st.uidSeq++, jobId: jobId, traitId: traitId, trinket: opts.trinket || null, hp: null };
      st.party[slot] = u;
      if (st.families.indexOf(job.family) < 0) st.families.push(job.family);
      var stats = unitStats(st, slot);
      u.hp = stats ? stats.maxHp : job.hp;
      return u;
    }    function findUnitSlot(st, uid) {
      for (var i = 0; i < 4; i++) if (st.party[i] && st.party[i].uid === uid) return i;
      return -1;
    }
    function emptySlot(st) {
      for (var i = 0; i < 4; i++) if (!st.party[i]) return i;
      return -1;
    }
    function partySize(st) { var n = 0; for (var i = 0; i < 4; i++) if (st.party[i]) n++; return n; }

    /* =========================================================
     * 상점 · 아이템 · 골드
     * ========================================================= */
    function jobTier(job) { return job.cost <= 4 ? 1 : (job.cost === 5 ? 2 : 3); }
    function jobWeight(job, act) {
      var t = jobTier(job);
      var w = act >= 3 ? [0.08, 0.42, 0.50] : (act === 2 ? [0.22, 0.52, 0.26] : [0.62, 0.34, 0.04]);
      return w[t - 1];
    }
    function weightedJobs(st, n, exclude) {
      exclude = exclude || {};
      var pool = JOBS.filter(function (j) { return !exclude[j.id]; });
      var out = [];
      while (out.length < n && pool.length) {
        var total = sum(pool, function (j) { return jobWeight(j, st.act); });
        var r = rnd() * total, acc = 0, chosen = pool[pool.length - 1];
        for (var i = 0; i < pool.length; i++) {
          acc += jobWeight(pool[i], st.act);
          if (r <= acc) { chosen = pool[i]; break; }
        }
        out.push(chosen.id);
        exclude[chosen.id] = true;
        pool = pool.filter(function (j) { return j.id !== chosen.id; });
      }
      return out;
    }
    function hasRelic(st, id) { return st.relics && st.relics.indexOf(id) >= 0; }
    function shopCardCount(st) { return B_.shopCards + (hasRelic(st, 'trade_route') ? 1 : 0); }
    function rerollCost(st) { return hasRelic(st, 'trade_route') ? 0 : B_.rerollCost; }

    function rollShop(st) {
      var cards = weightedJobs(st, shopCardCount(st), {}).map(function (id) { return { jobId: id, sold: false }; });
      st.shop = { cards: cards, rerollCount: (st.shop.rerollCount || 0) };
      return st.shop.cards;
    }
    function applySpendGold(st, amount) {
      st.goldSpentTotal = (st.goldSpentTotal || 0) + amount;
      if (hasRelic(st, 'golden_ledger')) {
        var want = Math.floor(st.goldSpentTotal / 10);
        if (want > (st.ledgerAtk || 0)) {
          var gained = want - (st.ledgerAtk || 0);
          st.ledgerAtk = want;
          st.ledgerTriggered = (st.ledgerTriggered || 0) + gained;
        }
      }
    }
    function rerollShop(st) {
      if (st.phase !== 'camp') return { ok: false, reason: 'phase' };
      var cost = rerollCost(st);
      if (st.gold < cost) return { ok: false, reason: 'gold' };
      st.gold -= cost;
      applySpendGold(st, cost);
      st.shop.rerollCount = (st.shop.rerollCount || 0) + 1;
      rollShop(st);
      return { ok: true, cost: cost };
    }
    function buyJob(st, idx) {
      if (st.phase !== 'camp') return { ok: false, reason: 'phase' };
      var card = st.shop.cards[idx]; if (!card || card.sold) return { ok: false, reason: 'sold' };
      var job = JOB[card.jobId];
      if (st.gold < job.cost) return { ok: false, reason: 'gold' };
      if (emptySlot(st) < 0) return { ok: false, reason: 'full' };
      st.gold -= job.cost;
      applySpendGold(st, job.cost);
      card.sold = true;
      var unit = addUnit(st, card.jobId);
      return { ok: true, unit: unit, cost: job.cost };
    }
    function sellUnit(st, slot) {
      if (st.phase !== 'camp') return { ok: false, reason: 'phase' };
      var u = st.party[slot]; if (!u) return { ok: false, reason: 'empty' };
      if (partySize(st) <= 1) return { ok: false, reason: 'last' };
      st.party[slot] = null;
      st.gold += B_.sellGold;
      return { ok: true, gold: B_.sellGold };
    }
    function swapSlots(st, a, b) {
      if (a === b) return { ok: true };
      if (a < 0 || a > 3 || b < 0 || b > 3) return { ok: false, reason: 'slot' };
      var t = st.party[a]; st.party[a] = st.party[b]; st.party[b] = t;
      return { ok: true };
    }
    function buyItem(st, itemId) {
      if (st.phase !== 'camp') return { ok: false, reason: 'phase' };
      var def = SIDE[itemId]; if (!def) return { ok: false, reason: 'unknown' };
      if (def.charge) return { ok: false, reason: 'not_buyable' }; // 유틸리티 도구 칸은 장착 도구(equipUtility)로만 교체
      var cur = st.items[itemId] || 0;
      if (cur >= ITEM_MAX) return { ok: false, reason: 'full' };
      if (st.gold < def.cost) return { ok: false, reason: 'gold' };
      st.gold -= def.cost;
      applySpendGold(st, def.cost);
      st.items[itemId] = cur + 1;
      return { ok: true, charges: cur + 1, cost: def.cost };
    }

    /* =========================================================
     * 유물 · 장신구 풀 (계통 연동)
     * ========================================================= */
    function relicPool(st) {
      return RELICS.filter(function (r) {
        if (st.relics.indexOf(r.id) >= 0) return false;
        if (r.family && st.families.indexOf(r.family) < 0) return false;
        return true;
      });
    }
    function trinketPool(st) {
      var used = {};
      st.party.forEach(function (u) { if (u && u.trinket) used[u.trinket] = true; });
      return TRINKETS.filter(function (t) {
        if (used[t.id]) return false;
        if (t.family && st.families.indexOf(t.family) < 0) return false;
        return true;
      });
    }
    function pickRewardRelics(st, n) {
      var pool = relicPool(st);
      return shuffle(pool.slice()).slice(0, n).map(function (r) { return r.id; });
    }
    function pickRewardTrinkets(st, n) {
      var pool = trinketPool(st);
      return shuffle(pool.slice()).slice(0, n).map(function (t) { return t.id; });
    }

    /* =========================================================
     * 조우 생성 (3 액트 × 4 웨이브)
     * ========================================================= */
    function actDef(act) { return DATA.acts[act - 1]; }
    function normalPool(act) {
      return MONSTERS.filter(function (m) { return !m.boss && !m.rare && m.acts.indexOf(act) >= 0; });
    }
    function buildEncounter(st) {
      var act = st.act, wave = st.wave, a = actDef(act);
      var list = [];
      if (wave === B_.bossWave) {
        var bossId;
        if (a.rareBoss && rnd() < (a.rareBossRate || 0)) bossId = a.rareBoss;
        else bossId = pick(a.bossPool);
        list.push({ monsterId: bossId, isBoss: true, isRare: !!(MON[bossId] && MON[bossId].rare) });
        var minionCount = bossId === 'dragon' ? 0 : (act === 1 ? 1 : (act === 2 ? 2 : 2));
        var pool = normalPool(act);
        for (var i = 0; i < minionCount; i++) list.push({ monsterId: pick(pool).id, isBoss: false, isRare: false });
      } else {
        var count = wave === 1 ? 2 : (wave === 2 ? (rnd() < 0.5 ? 2 : 3) : (rnd() < 0.4 ? 3 : 4));
        var rareAdded = false;
        if (wave >= 2 && a.rare && rnd() < (a.rareRate || 0)) {
          list.push({ monsterId: a.rare, isBoss: false, isRare: true });
          rareAdded = true;
          count--;
        }
        var p2 = normalPool(act);
        for (var k = 0; k < count; k++) list.push({ monsterId: pick(p2).id, isBoss: false, isRare: false });
      }
      return list;
    }
    function scaleFor(act, wave, isRare) {
      var a = actDef(act);
      var s = (a.scale || 1) * (1 + (wave - 1) * B_.waveScale);
      if (isRare && !isBossIdRareFinal) { /* noop */ }
      return s;
    }
    var isBossIdRareFinal = false;

    /* =========================================================
     * 전투 유닛 생성
     * ========================================================= */
    var MONSTER_UNDEAD = { skeleton: 1, shield_skeleton: 1, bone_dog: 1, mummy: 1, candle_ghoul: 1, wraith: 1, gear_wraith: 1, lich: 1, gloom_lord: 1 };

    function makeAllyUnit(st, slot) {
      var u = st.party[slot];
      var stats = unitStats(st, slot);
      var maxHp = stats.maxHp;
      var hp = (u.hp === null || u.hp === undefined) ? maxHp : clamp(Math.round(u.hp), 1, maxHp);
      return {
        uid: 'a' + slot, side: 'ally', slot: slot, summon: false,
        jobId: u.jobId, traitId: u.traitId, trinket: u.trinket, name: stats.name, art: stats.art,
        family: stats.family, isBoss: false, ab: null,
        hp: hp, maxHp: maxHp, shield: 0, atk: stats.atk, spd: stats.spd, armor: stats.armor,
        crit: stats.crit, critMult: stats.critMult, eva: stats.eva,
        dmgTakenMul: stats.dmgTakenMul, dmgDealtMul: stats.dmgDealtMul,
        leech: stats.leech, regenPct: stats.regenPct,
        atkBonus: 0, spdBonus: 0, healBoost: 0,
        nextAt: stats.spd * (0.35 + slot * 0.08), alive: true,
        stunUntil: 0, burnUntil: 0, burnDps: 0, poisonUntil: 0, poisonDps: 0,
        regenUntil: 0, regenPctBuff: 0, evades: 0, ward: 0, dmgReduceOnce: 0, mark: false,
        encore: false, nextAttackDouble: false, firstAtkDouble: false,
        dotNext: 0, periodicAt: 0,
        ab: { attackCount: 0, hitsTaken: 0, cowardUsed: false, phoenixUsed: false, reviveUsed: false, lowHpUsed: false, ambush: true, lastTarget: null, stack: 0, killStacks: 0, flurry: 0, loot: 0, jackpot: false, extraAction: false },
        bubbles: JOB[u.jobId].bubbles || []
      };
    }
    function makeEnemyUnit(st, enc, idx, b) {
      var m = MON[enc.monsterId];
      var a = actDef(st.act);
      var s = (a.scale || 1) * (1 + (st.wave - 1) * B_.waveScale);
      if (enc.isRare && !m.boss) s *= 1.05;
      if (enc.isRare && m.boss && m.final) s *= 1.05;
      if (enc.isRare && m.boss && !m.final) s *= 1.02;
      var waveHpBump = st.wave === 1 ? 1.35 : (st.wave === 2 ? 1.12 : 1);
      var hp = Math.max(1, Math.round(m.hp * s * waveHpBump * (B_.enemyHpScale || 1)));
      var atk = Math.max(1, Math.round(m.atk * s * (B_.enemyAtkScale || 1)));
      var ab = m.ab || null;
      var eva = ab === 'dodge' ? (m.boss ? 0.12 : 0.18) : 0;
      return {
        uid: 'e' + idx, side: 'enemy', slot: idx, summon: false,
        monsterId: m.id, jobId: null, traitId: null, trinket: null, name: m.name, art: 'art/' + m.art + '.webp',
        family: (m.boss || m.rare) ? 'boss' : 'enemy', isBoss: !!m.boss, isRare: !!m.rare, undead: !!MONSTER_UNDEAD[m.id],
        hp: hp, maxHp: hp, shield: 0, atk: atk, spd: m.spd, armor: m.armor || 0,
        crit: ab === 'crit' ? 0.30 : 0.08, critMult: 1.6, eva: eva,
        dmgTakenMul: 1, dmgDealtMul: 1, leech: 0, regenPct: 0,
        atkBonus: 0, spdBonus: 0, healBoost: 0,
        nextAt: m.spd * (0.35 + idx * 0.08), alive: true,
        stunUntil: 0, burnUntil: 0, burnDps: 0, poisonUntil: 0, poisonDps: 0,
        regenUntil: 0, regenPctBuff: 0, evades: 0, ward: 0, dmgReduceOnce: 0, mark: false,
        encore: false, nextAttackDouble: false, firstAtkDouble: false,
        dotNext: 0, periodicAt: 0, abCode: ab,
        ab: { attackCount: 0, hitsTaken: 0, summonCount: 0 }
      };
    }

    function makeSummon(B, owner, kind, hpPct, atkPct) {
      var maxHp = Math.max(8, Math.round((owner.maxHp || 40) * (hpPct || 0.4)));
      var atk = Math.max(3, Math.round((owner.atk || 10) * (atkPct || 0.6)));
      var idx = B.units.filter(function (x) { return x.summon; }).length + 1;
      var u = {
        uid: 's' + (B.summonSeq = (B.summonSeq || 0) + 1), side: owner.side, slot: 10 + idx, summon: true,
        jobId: null, traitId: null, trinket: null,
        name: kind === 'turret' ? '자동 포탑' : (kind === 'ink' ? '잉크 소환수' : (kind === 'skeleton_enemy' ? '해골 병사' : '해골')),
        art: kind === 'turret' ? null : 'art/m_skeleton.webp', icon: kind === 'turret' ? 'trinket_overclock' : null,
        family: owner.family, isBoss: false, ab: null, isSummon: true,
        hp: maxHp, maxHp: maxHp, shield: 0, atk: atk, spd: kind === 'turret' ? 1400 : 1250, armor: 0,
        crit: 0.08, critMult: 1.5, eva: 0,
        dmgTakenMul: 1, dmgDealtMul: 1, leech: 0, regenPct: 0,
        atkBonus: 0, spdBonus: 0, healBoost: 0,
        nextAt: B.t + 500, alive: true,
        stunUntil: 0, burnUntil: 0, burnDps: 0, poisonUntil: 0, poisonDps: 0,
        regenUntil: 0, regenPctBuff: 0, evades: 0, ward: 0, dmgReduceOnce: 0, mark: false,
        encore: false, nextAttackDouble: false, firstAtkDouble: false,
        dotNext: 0, periodicAt: 0, untargetable: kind === 'turret', ownerUid: owner.uid,
        ab: { attackCount: 0, hitsTaken: 0 }
      };
      if (kind === 'turret') { u.untargetable = true; u.isTurret = true; }
      B.units.push(u);
      emit(B, { type: 'summon', uid: u.uid, side: u.side, slot: u.slot, name: u.name, art: u.art, icon: u.icon });
      // 뼈 반지 유물
      if (owner.side === 'ally' && hasRelic(B.state, 'bone_ring')) {
        u.atk = Math.round(u.atk * 1.5);
        if (kind !== 'turret') fireRelic(B, RELIC.bone_ring, { summon: u, owner: owner });
      }
      return u;
    }

    /* =========================================================
     * 이벤트 큐 · 전투 생성
     * ========================================================= */
    function emit(B, ev) {
      ev.t = B.t;
      B.pending.push(ev);
      if (B.pending.length > 600) B.pending.splice(0, B.pending.length - 600);
      if (ev.type === 'relic') B.state.stats.relicsFired = (B.state.stats.relicsFired || 0) + 1;
    }
    function bubble(B, u, text) {
      if (!u || u.side !== 'ally' || u.summon) return;
      emit(B, { type: 'bubble', uid: u.uid, slot: u.slot, text: text });
    }
    function aliveAllies(B) { return B.units.filter(function (u) { return u.side === 'ally' && u.alive && !u.untargetable; }); }
    function aliveEnemies(B) { return B.units.filter(function (u) { return u.side === 'enemy' && u.alive; }); }
    function aliveAllAllies(B) { return B.units.filter(function (u) { return u.side === 'ally' && u.alive; }); }
    function byUid(B, uid) { for (var i = 0; i < B.units.length; i++) if (B.units[i].uid === uid) return B.units[i]; return null; }
    function allyUnits(B) { return B.units.filter(function (u) { return u.side === 'ally' && u.alive && !u.summon; }); }

    function createBattle(st) {
      var act = st.act, wave = st.wave, a = actDef(act);
      var enc = buildEncounter(st);
      var b = {
        state: st, t: 0, act: act, wave: wave,
        stageName: a.waves[wave - 1].name, bg: a.waves[wave - 1].bg,
        boss: enc.some(function (e) { return e.isBoss; }),
        units: [], pending: [], log: [],
        over: false, won: null, settled: false,
        relicGuard: 0, relicChain: 0, relicCount: 0,
        summonSeq: 0, lanternUsed: false, itemReady: {},
        utility: { charge: 0, max: UTIL_MAX, ready: false },
        buffs: [],
        goldEarned: 0, kills: 0, familyCounts: {}, encounter: enc.map(function (e) { return e.monsterId; })
      };
      b.familyCounts = familyCounts(st);
      for (var s = 0; s < 4; s++) {
        if (st.party[s]) b.units.push(makeAllyUnit(st, s));
      }
      enc.forEach(function (e, i) { b.units.push(makeEnemyUnit(st, e, i, b)); });

      emit(b, { type: 'battleStart', boss: b.boss, act: act, wave: wave, stageName: b.stageName, bg: b.bg });
      // 전투 시작: 직종 능력 → 유물
      b.units.filter(function (u) { return u.side === 'ally'; }).forEach(function (u) {
        if (u.jobId) onBattleStart(b, u);
      });
      RELICS.forEach(function (r) {
        if (r.trigger === 'start' && hasRelic(st, r.id)) fireRelic(b, r, { atStart: true });
      });
      // 적 시작 능력 (방패 등)
      b.units.filter(function (u) { return u.side === 'enemy'; }).forEach(function (u) {
        if (u.abCode === 'shield') {
          var amt = u.isBoss ? Math.round(u.maxHp * 0.18) : Math.round(u.maxHp * 0.30);
          u.shield += amt;
          emit(b, { type: 'shield', uid: u.uid, amount: amt });
        }
      });
      return b;
    }

    function startBattle(st) {
      if (st.phase !== 'camp') return { ok: false, reason: 'phase' };
      if (partySize(st) < 1) return { ok: false, reason: 'no_party' };
      st.battle = createBattle(st);
      st.phase = 'battle';
      return { ok: true, battle: st.battle };
    }
    function drainEvents(st) {
      if (!st.battle) return [];
      var out = st.battle.pending;
      st.battle.pending = [];
      return out;
    }

    /* =========================================================
     * 피해 · 회복 · 상태이상
     * ========================================================= */
    function effAtk(u) {
      var mult = 1 + (u.atkBonus || 0);
      if (u.jobId === 'berserker' && u.hp <= u.maxHp * 0.45) mult += 0.6;
      return u.atk * mult;
    }
    function effSpd(u) {
      return Math.max(260, Math.round(u.spd / (1 + (u.spdBonus || 0))));
    }
    function healUnit(B, src, tgt, amount, opts) {
      if (!tgt || !tgt.alive || B.over) return 0;
      opts = opts || {};
      var amt = Math.round(amount * (B.healBoost || 1) * (1 + (src && src.healBoost ? src.healBoost : 0)));
      if (opts.sourceHeal && src && (src === tgt) && tgt.trinket === 'holy_grail') {
        // 성배: 회복 시 다른 아군 소량 회복
        aliveAllies(B).forEach(function (a) { if (a !== tgt) healUnit(B, null, a, amt * 0.2, { noRelic: true }); });
      }
      if (tgt.side === 'enemy' && opts.poison) return 0;
      var before = tgt.hp;
      tgt.hp = Math.min(tgt.maxHp, tgt.hp + amt);
      var gained = tgt.hp - before;
      if (gained > 0) {
        emit(B, { type: 'heal', uid: tgt.uid, side: tgt.side, slot: tgt.slot, amount: gained, hp: tgt.hp, maxHp: tgt.maxHp });
        if (tgt.side === 'ally' && !opts.noRelic) triggerRelics(B, 'heal', { unit: tgt, amount: gained });
      }
      return gained;
    }
    function shieldUnit(B, u, amount) {
      if (!u || !u.alive) return;
      var amt = Math.round(amount);
      if (amt <= 0) return;
      u.shield += amt;
      emit(B, { type: 'shield', uid: u.uid, side: u.side, slot: u.slot, amount: amt, shield: u.shield });
    }
    function applyStatus(B, tgt, kind, ms, dps) {
      if (!tgt || !tgt.alive) return;
      if (kind === 'poison') {
        tgt.poisonUntil = Math.max(tgt.poisonUntil, B.t + ms);
        tgt.poisonDps = Math.max(tgt.poisonDps || 0, dps);
        emit(B, { type: 'status', uid: tgt.uid, kind: 'poison', ms: ms });
      } else if (kind === 'burn') {
        tgt.burnUntil = Math.max(tgt.burnUntil, B.t + ms);
        tgt.burnDps = Math.max(tgt.burnDps || 0, dps);
        emit(B, { type: 'status', uid: tgt.uid, kind: 'burn', ms: ms });
      } else if (kind === 'stun') {
        tgt.stunUntil = Math.max(tgt.stunUntil, B.t + ms);
        emit(B, { type: 'status', uid: tgt.uid, kind: 'stun', ms: ms });
      } else if (kind === 'regen') {
        tgt.regenUntil = Math.max(tgt.regenUntil, B.t + ms);
        tgt.regenPctBuff = Math.max(tgt.regenPctBuff || 0, dps);
      }
    }
    function cleanse(B, u) {
      if (!u) return;
      u.burnUntil = 0; u.burnDps = 0; u.poisonUntil = 0; u.poisonDps = 0;
      emit(B, { type: 'cleanse', uid: u.uid });
    }
    function blockRegen(u) {
      // 화염·독·강령 공격은 재생을 차단
      u.regenUntil = 0; u.regenPctBuff = 0;
    }

    function killUnit(B, tgt, killer) {
      if (!tgt.alive) return;
      // 부활 계열
      if (tgt.side === 'ally' && !tgt.summon) {
        if (tgt.trinket === 'phoenix_plume' && !tgt.ab.phoenixUsed) {
          tgt.ab.phoenixUsed = true; tgt.hp = Math.round(tgt.maxHp * 0.5); tgt.alive = true;
          emit(B, { type: 'revive', uid: tgt.uid, slot: tgt.slot, kind: 'phoenix' });
          bubble(B, tgt, '아직 안 끝났어!');
          aliveEnemies(B).forEach(function (e) { damageUnit(B, tgt, e, tgt.maxHp * 0.15, { element: 'fire', dot: true }); });
          return;
        }
        if (hasRelic(B.state, 'soul_lantern') && !B.lanternUsed) {
          B.lanternUsed = true; tgt.hp = Math.round(tgt.maxHp * 0.25); tgt.alive = true;
          emit(B, { type: 'revive', uid: tgt.uid, slot: tgt.slot, kind: 'lantern' });
          fireRelic(B, RELIC.soul_lantern, { unit: tgt });
          return;
        }
        var cleric = allyUnits(B).filter(function (x) { return x.jobId === 'cleric' && x !== tgt; })[0];
        if (cleric && !cleric.ab.reviveUsed) {
          cleric.ab.reviveUsed = true; tgt.hp = Math.round(tgt.maxHp * 0.3); tgt.alive = true;
          emit(B, { type: 'revive', uid: tgt.uid, slot: tgt.slot, kind: 'cleric' });
          bubble(B, cleric, '아직 쓰러지지 마세요!');
          return;
        }
      }
      tgt.alive = false; tgt.hp = 0;
      emit(B, { type: 'death', uid: tgt.uid, side: tgt.side, slot: tgt.slot, boss: tgt.isBoss, summon: !!tgt.summon });
      if (killer && killer.alive && killer.side === 'ally' && tgt.side === 'enemy') {
        onAllyKill(B, killer, tgt);
      }
      if (tgt.side === 'ally') onAllyDeath(B, tgt);
      else if (tgt.side === 'enemy') {
        var mark = tgt.mark;
        if (mark && hasRelic(B.state, 'assassin_mark')) { B.state.gold += 5; B.goldEarned += 5; emit(B, { type: 'gold', amount: 5 }); fireRelic(B, RELIC.assassin_mark, { victim: tgt, onKill: true }); }
        if (killer && killer.side === 'ally' && killer.alive) { /* onAllyKill handled */ }
      }
    }

    function damageUnit(B, src, tgt, amount, opts) {
      opts = opts || {};
      if (!tgt || !tgt.alive || B.over) return 0;
      if (tgt.untargetable) return 0;
      // 회피 스택
      if (tgt.evades > 0 && !opts.unavoidable) {
        tgt.evades--;
        emit(B, { type: 'dodge', uid: tgt.uid, side: tgt.side, slot: tgt.slot, src: src ? src.uid : null });
        onDodge(B, tgt, src, opts);
        return 0;
      }
      // 별의 나침반 1회 무효
      if (tgt.ward > 0 && !opts.dot) {
        tgt.ward--;
        emit(B, { type: 'block', uid: tgt.uid, side: tgt.side, slot: tgt.slot, amount: 0, ward: true });
        return 0;
      }
      var dmg = amount;
      if (src && opts.isAttack && src === tgt) dmg *= 1;
      // 겁쟁이: 첫 피격 -30%
      if (tgt.side === 'ally' && tgt.traitId === 'coward' && !tgt.ab.cowardUsed && !opts.dot) {
        tgt.ab.cowardUsed = true; dmg *= 0.7;
        bubble(B, tgt, DATA.speech.trait.coward[0]);
      }
      // 수도승 인접 보호: -30%
      if (tgt.side === 'ally' && !tgt.summon && !opts.dot) {
        var guarded = false;
        [tgt.slot - 1, tgt.slot + 1].forEach(function (ns) {
          if (guarded) return;
          var m = B.units.filter(function (x) { return x.side === 'ally' && x.slot === ns && x.alive && x.jobId === 'monk'; })[0];
          if (m) guarded = true;
        });
        if (guarded) dmg *= 0.7;
      }
      // 용의 비늘 1회 30% 감소
      if (tgt.dmgReduceOnce > 0 && !opts.dot) {
        dmg *= (1 - tgt.dmgReduceOnce); tgt.dmgReduceOnce = 0;
      }
      dmg = dmg * (tgt.dmgTakenMul || 1);
      if (tgt.mark) dmg *= 1.25;
      if (opts.element === 'holy' && tgt.undead) dmg *= 1.3;
      dmg = Math.max(1, Math.round(dmg));
      if (opts.ignoreArmor) dmg = Math.round(dmg * 1.0); // 이미 계산
      else if (tgt.armor) dmg = Math.max(1, dmg - tgt.armor);

      var absorbed = 0;
      if (tgt.shield > 0) {
        absorbed = Math.min(tgt.shield, dmg);
        tgt.shield -= absorbed;
        dmg -= absorbed;
      }
      if (dmg > 0) {
        tgt.hp = Math.max(0, tgt.hp - dmg);
        emit(B, { type: 'damage', uid: tgt.uid, side: tgt.side, slot: tgt.slot, amount: dmg, absorbed: absorbed, crit: !!opts.crit, element: opts.element || 'phys', src: src ? src.uid : null, hp: tgt.hp, maxHp: tgt.maxHp, dot: !!opts.dot });
      } else {
        emit(B, { type: 'block', uid: tgt.uid, side: tgt.side, slot: tgt.slot, amount: absorbed });
      }
      if (dmg > 0) {
        if (src && src.side === 'ally' && src.alive && tgt.side === 'enemy' && !opts.dot) {
          // 흡혈 (기본 + 흡혈 송곳니)
          var leech = (src.leech || 0);
          if (src.trinket === 'vampire_fang') leech += 0.30;
          if (src.jobId === 'berserker' && src.hp <= src.maxHp * 0.45) leech += 0.20;
          if (leech > 0) healUnit(B, null, src, dmg * leech, { noRelic: true });
          var healOnDmg = 0;
          if (src.trinket === 'holy_grail') healOnDmg = 1;
          if (healOnDmg) healUnit(B, src, src, dmg * 0.1, { sourceHeal: true, noRelic: true });
        }
        if (tgt.alive) onDamaged(B, tgt, dmg, src, opts);
        if (tgt.hp <= 0) killUnit(B, tgt, src);
        else checkLowHp(B, tgt);
      }
      return dmg;
    }

    function checkLowHp(B, u) {
      if (!u.alive || u.side !== 'ally' || u.summon) return;
      if (u.hp <= u.maxHp * 0.30 && !u.ab.lowHpUsed) {
        u.ab.lowHpUsed = true;
        if (hasRelic(B.state, 'berserk_mask')) fireRelic(B, RELIC.berserk_mask, { unit: u });
        bubble(B, u, pick(DATA.speech.lowHp));
      }
      if (u.jobId === 'berserker' && u.hp <= u.maxHp * 0.45 && !u.ab.berserkShouted) {
        u.ab.berserkShouted = true; bubble(B, u, '크아아아!');
      }
    }

    function onDamaged(B, tgt, dmg, src, opts) {
      if (tgt.side === 'ally') {
        // 반사 계열
        if (src && src.alive && src.side === 'enemy' && (src.evades || 0) === (src.evades || 0)) {
          if (tgt.jobId === 'guardian' && chance(0.25)) {
            emit(B, { type: 'bubble', uid: tgt.uid, slot: tgt.slot, text: '여기서 막는다!' });
            damageUnit(B, tgt, src, dmg * 0.6, { element: 'phys', reflect: true });
          }
          if (tgt.trinket === 'mirror_guard' && chance(0.25)) {
            damageUnit(B, tgt, src, dmg * 0.6, { element: 'phys', reflect: true });
          }
        }
        if (src && src.alive && tgt.jobId === 'noble' && chance(0.20)) {
          applyStatus(B, src, 'stun', 600);
          bubble(B, tgt, '품위 있게 간다.');
        }
        if (tgt.jobId === 'blacksmith') shieldUnit(B, tgt, 8);
        if (tgt.jobId === 'alchemist' && chance(0.25)) {
          cleanse(B, tgt);
          healUnit(B, tgt, tgt, effAtk(tgt) * 0.4, { sourceHeal: true });
        }
        if (B.clericHealAt === undefined) B.clericHealAt = -9999;
        var cleric = allyUnits(B).filter(function (x) { return x.jobId === 'cleric'; })[0];
        if (cleric && B.t - B.clericHealAt >= 1200) {
          B.clericHealAt = B.t;
          var low = lowestAlly(B);
          if (low && low !== undefined) healUnit(B, cleric, low, effAtk(cleric) * 0.6);
        }
        triggerRelics(B, 'damaged', { unit: tgt, dmg: dmg, src: src });
      } else {
        // 적 반사
        if (src && src.alive && src.side === 'ally' && tgt.abCode === 'thorns' && !opts.dot) {
          damageUnit(B, tgt, src, dmg * 0.25, { element: 'phys', reflect: true });
        }
      }
    }

    function lowestAlly(B) {
      var list = aliveAllies(B);
      if (!list.length) return null;
      var best = list[0];
      for (var i = 1; i < list.length; i++) {
        if (list[i].hp / list[i].maxHp < best.hp / best.maxHp) best = list[i];
      }
      return best;
    }

    /* =========================================================
     * 유물 발동 (연쇄 가드 포함)
     * ========================================================= */
    function relicPower(B) { return (B.familyCounts && B.familyCounts.arcane >= 2) ? 1.2 : 1.0; }
    function triggerRelics(B, trigger, ctx) {
      var st = B.state;
      if (!st.relics.length) return;
      var attackChance = { mana_prism: 0.15, ember_heart: 0.20, venom_fang: 0.25 };
      for (var i = 0; i < st.relics.length; i++) {
        var r = RELIC[st.relics[i]];
        if (r && r.trigger === trigger) {
          if (trigger === 'damaged' && ctx && ctx.src && ctx.src.side !== 'enemy') continue;
          if (trigger === 'damaged' && r.id === 'mirror_shard' && !chance(0.15)) continue;
          if (trigger === 'attack') {
            if (r.id === 'twin_dice') continue; // performAttack 배율에서 별도 발동
            if (attackChance[r.id] !== undefined && !chance(attackChance[r.id])) continue;
          }
          fireRelic(B, r, ctx);
        }
      }
    }
    function fireRelic(B, relic, ctx) {
      ctx = ctx || {};
      if (!relic) return;
      if (B.relicGuard >= 30) { B.relicGuarded = (B.relicGuarded || 0) + 1; return; }
      B.relicGuard++;
      B.relicCount++;
      var pw = relicPower(B);
      emit(B, { type: 'relic', id: relic.id, name: relic.name, icon: relic.icon, count: B.relicCount, chain: B.relicChain++ });
      switch (relic.id) {
        case 'war_banner': {
          var f = aliveAllies(B)[0];
          if (f) { shieldUnit(B, f, 20); f.atkBonus += 0.10; }
          break;
        }
        case 'iron_wall': {
          aliveAllies(B).forEach(function (u, i) { shieldUnit(B, u, u.slot <= 1 ? 20 : 10); });
          break;
        }
        case 'war_drum': aliveAllies(B).forEach(function (u) { u.atkBonus += 0.08; }); break;
        case 'berserk_mask': if (ctx.unit) { ctx.unit.atkBonus += 0.40; ctx.unit.leech += 0.15; bubble(B, ctx.unit, '광폭화!'); } break;
        case 'harvest_scythe': aliveAllies(B).forEach(function (u) { u.atkBonus += 0.05; }); break;
        case 'heal_bell': {
          var es = aliveEnemies(B); if (es.length) damageUnit(B, null, pick(es), 10 * pw, { element: 'holy' });
          break;
        }
        case 'holy_water': {
          B.healBoost = 1.3;
          aliveAllies(B).forEach(function (u) { cleanse(B, u); u.regenUntil = Math.max(u.regenUntil, B.t + 6000); u.regenPctBuff = Math.max(u.regenPctBuff, 0.03); });
          break;
        }
        case 'blood_chalice': { var low = lowestAlly(B); if (low) healUnit(B, null, low, low.maxHp * 0.12); break; }
        case 'soul_lantern': break; // killUnit 에서 처리
        case 'thunder_ring': aliveEnemies(B).forEach(function (e) { damageUnit(B, B.units[0], e, 8 * pw, { element: 'lightning' }); }); break;
        case 'shadow_cloak': {
          aliveAllies(B).filter(function (u) { return u.slot >= 2 || u.summon; }).slice(0, 2).forEach(function (u) { u.evades++; emit(B, { type: 'status', uid: u.uid, kind: 'evade', ms: 0 }); });
          break;
        }
        case 'archer_scope': {
          var es2 = aliveEnemies(B);
          if (es2.length) damageUnit(B, ctx.unit || null, pick(es2), 10 * pw, { element: 'phys' });
          break;
        }
        case 'lucky_coin': {
          B.state.gold += 1; B.goldEarned += 1; emit(B, { type: 'gold', amount: 1 });
          var es3 = aliveEnemies(B);
          if (es3.length) damageUnit(B, ctx.unit || null, pick(es3), Math.round((ctx.unit ? effAtk(ctx.unit) : 10) * 0.5), { element: 'phys' });
          break;
        }
        case 'mana_prism': aliveEnemies(B).forEach(function (e) { damageUnit(B, null, e, 12 * pw, { element: 'arcane' }); }); break;
        case 'echo_horn': {
          aliveAllies(B).forEach(function (u) { u.atkBonus += 0.10; });
          aliveEnemies(B).forEach(function (e) { damageUnit(B, null, e, 10 * pw, { element: 'arcane' }); });
          break;
        }
        case 'ember_heart': if (ctx.target && ctx.target.alive) { applyStatus(B, ctx.target, 'burn', 3000, 4); blockRegen(ctx.target); } break;
        case 'star_compass': aliveAllies(B).forEach(function (u) { u.ward++; emit(B, { type: 'status', uid: u.uid, kind: 'ward', ms: 0 }); }); break;
        case 'venom_fang': if (ctx.target && ctx.target.alive) { applyStatus(B, ctx.target, 'poison', 3000, 4); blockRegen(ctx.target); } break;
        case 'bone_ring': aliveEnemies(B).forEach(function (e) { damageUnit(B, null, e, 8 * pw, { element: 'dark' }); }); break;
        case 'assassin_mark': {
          if (ctx.onKill) { /* 처치 보상은 killUnit 에서 */ break; }
          var es4 = aliveEnemies(B);
          if (es4.length) { var weak = es4.slice().sort(function (a, c) { return a.hp - c.hp; })[0]; weak.mark = true; emit(B, { type: 'status', uid: weak.uid, kind: 'mark', ms: 0 }); }
          break;
        }
        case 'twin_dice': break; // performAttack 에서 배율
        case 'trade_route': break; // 상점/승리 골드 함수에서 처리
        case 'engine_core': {
          var list = aliveAllies(B).filter(function (u) { return !u.summon; });
          shuffle(list).slice(0, 2).forEach(function (u) { u.spdBonus += 0.20; u.firstAtkDouble = true; });
          break;
        }
        case 'golden_ledger': break; // shop applySpendGold
        case 'explosive_core': {
          var dmg = ctx.unit ? ctx.unit.maxHp * 0.30 * pw : 0;
          aliveEnemies(B).forEach(function (e) { damageUnit(B, null, e, dmg, { element: 'fire' }); });
          break;
        }
        case 'mirror_shard': if (ctx.src && ctx.src.alive) damageUnit(B, ctx.unit, ctx.src, (ctx.dmg || 0) * 0.5, { element: 'phys', reflect: true }); break;
        case 'speed_boots': aliveAllies(B).filter(function (u) { return u.slot >= 2 && !u.summon; }).forEach(function (u) { u.spdBonus += 0.20; }); break;
        case 'dragon_scale': {
          aliveAllies(B).forEach(function (u) {
            var add = Math.round(u.maxHp * 0.10);
            u.maxHp += add; u.hp += add; u.dmgReduceOnce = 0.30;
          });
          break;
        }
      }
      // 학자: 유물 발동 시 비전 번개
      var scholars = allyUnits(B).filter(function (u) { return u.jobId === 'scholar'; });
      if (scholars.length) {
        var sc = scholars[0]; var en = aliveEnemies(B);
        if (en.length) damageUnit(B, sc, pick(en), effAtk(sc) * 0.6, { element: 'arcane' });
      }
      // 메아리 뿔나팔: 유물 3회 발동마다 (자기 자신의 발동으로는 재발동 방지)
      if (!ctx.fromRelic && B.relicCount % 3 === 0 && hasRelic(B.state, 'echo_horn')) {
        var echo = RELIC.echo_horn;
        fireRelic(B, echo, { fromRelic: true });
      }
      // 의심병 수다
      if (ctx.unit && ctx.unit.traitId === 'suspicious' && chance(0.3)) bubble(B, ctx.unit, DATA.speech.trait.suspicious[0]);
    }

    /* =========================================================
     * 직종 능력 훅
     * ========================================================= */
    function onBattleStart(B, u) {
      var job = JOB[u.jobId];
      switch (u.jobId) {
        case 'guardian': shieldUnit(B, u, u.maxHp * 0.25); break;
        case 'paladin': aliveAllies(B).forEach(function (a) { shieldUnit(B, a, a.maxHp * 0.12); }); break;
        case 'noble': aliveAllies(B).forEach(function (a) { a.atkBonus += 0.10; }); break;
        case 'bard': aliveAllies(B).forEach(function (a) { a.spdBonus += 0.12; }); break;
        case 'assassin': {
          var en = aliveEnemies(B);
          if (en.length) {
            var back = en[en.length - 1];
            emit(B, { type: 'skill', uid: u.uid, name: '그림자 기습', target: back.uid });
            damageUnit(B, u, back, effAtk(u) * 1.8, { isAttack: true, element: 'phys' });
          }
          break;
        }
        case 'archer': {
          for (var i = 0; i < 2; i++) {
            var es = aliveEnemies(B); if (!es.length) break;
            var t = pick(es);
            emit(B, { type: 'skill', uid: u.uid, name: '선제 사격', target: t.uid });
            damageUnit(B, u, t, effAtk(u) * 0.8, { isAttack: true, element: 'phys' });
          }
          break;
        }
        case 'summoner': {
          makeSummon(B, u, 'skeleton', 0.5, 0.6);
          break;
        }
        case 'artificer': {
          makeSummon(B, u, 'turret', 1, 0.7);
          break;
        }
        case 'tactician': aliveAllies(B).forEach(function (a) { a.firstAtkDouble = true; }); break;
        case 'cook': {
          aliveAllies(B).forEach(function (a) { var add = Math.round(a.maxHp * 0.15); a.maxHp += add; a.hp += add; });
          aliveAllies(B).forEach(function (a) { healUnit(B, u, a, a.maxHp * 0.10, { noRelic: true }); });
          u.periodicAt = B.t + 4000;
          break;
        }
        case 'blacksmith': {
          var list = aliveAllies(B).filter(function (a) { return !a.summon; });
          shuffle(list).slice(0, 2).forEach(function (a) { a.atkBonus += 0.25; a.weaponFire = true; });
          break;
        }
        case 'druid': u.periodicAt = B.t + 2000; break;
        case 'herbalist': u.periodicAt = B.t + 2000; break;
        case 'merchant': u.periodicAt = B.t + 4000; break;
      }
      // 기질 시작 말풍선
      if (u.traitId && chance(0.55)) {
        if (u.traitId === 'brave') bubble(B, u, pick(DATA.speech.trait.brave));
        else if (u.traitId === 'aggressive') bubble(B, u, pick(DATA.speech.trait.aggressive));
      }
    }

    function onAllyKill(B, killer, victim) {
      // 약탈자
      if (killer.jobId === 'raider') {
        killer.ab.killStacks = (killer.ab.killStacks || 0) + 1;
        B.state.gold += 2; B.goldEarned += 2; emit(B, { type: 'gold', amount: 2 });
        bubble(B, killer, '전리품은 내 것!');
      }
      // 암살자: 즉시 추가 행동
      if (killer.jobId === 'assassin' && !killer.ab.extraAction) {
        killer.ab.extraAction = true;
        bubble(B, killer, '한 번에 끝낸다.');
      }
      // 수확의 낫 등 유물
      triggerRelics(B, 'kill', { killer: killer, victim: victim });
    }

    function onAllyDeath(B, dead) {
      triggerRelics(B, 'allyDeath', { unit: dead });
      // 강령술사 소환
      var necro = allyUnits(B).filter(function (x) { return x.jobId === 'necromancer'; })[0];
      if (necro && !dead.summon) {
        if ((necro.ab.skeletonCount = (necro.ab.skeletonCount || 0)) < 2) {
          necro.ab.skeletonCount++;
          makeSummon(B, necro, 'skeleton', 0.35, 0.70);
          bubble(B, necro, '일어나라, 해골이여.');
        }
      }
      // 사제 외 기질 대사
      if (dead.traitId === 'coward') bubble(B, dead, '으악!');
    }

    function onDodge(B, u, src, opts) {
      if (u.side === 'ally') {
        emit(B, { type: 'bubble', uid: u.uid, slot: u.slot, text: pick(DATA.speech.dodge) });
        triggerRelics(B, 'dodge', { unit: u, src: src });
        if (hasRelic(B.state, 'shadow_cloak')) u.nextAttackDouble = true;
        if (u.jobId === 'rogue' && src && src.alive && !opts.fromCounter && (B.abilityGuard = (B.abilityGuard || 0)) < 20) {
          B.abilityGuard++;
          emit(B, { type: 'skill', uid: u.uid, name: '반격', target: src.uid });
          performAttack(B, u, { target: src, mult: 1.0, isExtra: true, element: 'phys' });
          B.abilityGuard--;
        }
        if (u.jobId === 'acrobat') {
          u.nextAttackDouble = true;
          var es = aliveEnemies(B);
          if (es.length) damageUnit(B, u, pick(es), effAtk(u) * 0.6, { element: 'phys' });
        }
      }
    }

    function pickAllyTarget(B, u) {
      var es = aliveEnemies(B);
      if (!es.length) return null;
      if (u.jobId === 'archer' || u.jobId === 'assassin' || u.jobId === 'rogue') {
        // 궁수 스택: 같은 대상이 살아있으면 유지
        if (u.jobId === 'archer' && u.ab.lastTarget) {
          var keep = es.filter(function (e) { return e.uid === u.ab.lastTarget; })[0];
          if (keep) return keep;
        }
        return es[es.length - 1];
      }
      return es[0];
    }
    function pickEnemyTarget(B, u, isRift) {
      var as = aliveAllies(B);
      if (!as.length) return null;
      if (isRift) return as.slice().sort(function (a, b) { return b.slot - a.slot; })[0];
      // 전열 우선 (낮은 slot)
      return as.slice().sort(function (a, b) { return a.slot - b.slot; })[0];
    }

    function performAttack(B, u, opts) {
      opts = opts || {};
      if (!u.alive || B.over) return;
      if (!opts.isExtra) { B.relicGuard = 0; B.relicChain = 0; B.abilityGuard = 0; }
      var target = opts.target || (u.side === 'ally' ? pickAllyTarget(B, u) : pickEnemyTarget(B, u, false));
      if (!target || !target.alive) return;
      u.ab.attackCount = (u.ab.attackCount || 0) + 1;
      var count = u.ab.attackCount;
      // 유틸리티 도구 게이지: 파티원(아군 비소환수)의 행동마다 1칸 충전 (반격·추가타 제외)
      if (u.side === 'ally' && !opts.isExtra && !u.summon && !u.isTurret) addUtilityCharge(B, 1);

      emit(B, { type: 'attack', uid: u.uid, side: u.side, slot: u.slot, target: target.uid, targetSide: target.side, targetSlot: target.slot, jobId: u.jobId, name: u.name, boss: u.isBoss, ab: u.abCode || null });

      /* ---------- 적 능력 ---------- */
      if (u.side === 'enemy') {
        var code = u.abCode;
        if (code === 'aoe' && count % 3 === 0) {
          emit(B, { type: 'skill', uid: u.uid, name: '할퀴기 폭풍' });
          aliveAllies(B).forEach(function (a) { damageUnit(B, u, a, effAtk(u) * 0.7, { isAttack: true, element: 'phys' }); });
          return;
        }
        if (code === 'heavy' && count % 2 === 0) {
          emit(B, { type: 'skill', uid: u.uid, name: '강타' });
          var d0 = damageUnit(B, u, target, effAtk(u) * 1.8, { isAttack: true, element: 'phys' });
          if (d0 > 0) applyStatus(B, target, 'stun', 400);
          return;
        }
        if (code === 'stun' && count % 3 === 0) {
          emit(B, { type: 'skill', uid: u.uid, name: '감전' });
          var d1 = damageUnit(B, u, target, effAtk(u), { isAttack: true, element: 'lightning' });
          if (d1 > 0) applyStatus(B, target, 'stun', 600);
          return;
        }
        if (code === 'heal' && count % 3 === 0) {
          var allies = aliveEnemies(B);
          var low = allies.slice().sort(function (a, b) { return a.hp / a.maxHp - b.hp / b.maxHp; })[0];
          if (low) { emit(B, { type: 'skill', uid: u.uid, name: '주술 치유' }); healUnit(B, u, low, low.maxHp * 0.25); }
          return;
        }
        if (code === 'summon' && count % 3 === 0) {
          var cnt = B.units.filter(function (x) { return x.side === 'enemy' && x.alive && x.summon; }).length;
          if (cnt < 2 && u.ab.summonCount < 3) {
            u.ab.summonCount++;
            emit(B, { type: 'skill', uid: u.uid, name: '사령 소환' });
            makeSummon(B, u, 'skeleton_enemy', 0.30, 0.6);
            return;
          }
        }
        if (code === 'chimera') {
          var phase = (count - 1) % 3;
          if (phase === 0) {
            emit(B, { type: 'skill', uid: u.uid, name: '독 분사' });
            aliveAllies(B).forEach(function (a) { damageUnit(B, u, a, effAtk(u) * 0.5, { isAttack: true, element: 'poison' }); applyStatus(B, a, 'poison', 3000, 4); });
            return;
          } else if (phase === 1) {
            emit(B, { type: 'skill', uid: u.uid, name: '화염 숨결' });
            damageUnit(B, u, target, effAtk(u) * 1.5, { isAttack: true, element: 'fire' });
            applyStatus(B, target, 'burn', 3000, 5);
            return;
          } else {
            emit(B, { type: 'skill', uid: u.uid, name: '물리 강타' });
            damageUnit(B, u, target, effAtk(u) * 1.6, { isAttack: true, element: 'phys' });
            return;
          }
        }
        if (code === 'curse' && count % 3 === 0) {
          emit(B, { type: 'skill', uid: u.uid, name: '흑단 저주' });
          aliveAllies(B).forEach(function (a) { damageUnit(B, u, a, effAtk(u) * 0.6, { isAttack: true, element: 'dark' }); });
          return;
        }
        if (code === 'rift' && count % 3 === 0) {
          var back = pickEnemyTarget(B, u, true);
          emit(B, { type: 'skill', uid: u.uid, name: '균열 찌르기' });
          if (back) damageUnit(B, u, back, effAtk(u) * 1.5, { isAttack: true, element: 'dark' });
          shieldUnit(B, u, u.maxHp * 0.15);
          return;
        }
        if (code === 'breath' && count % 3 === 0) {
          emit(B, { type: 'skill', uid: u.uid, name: '화염 브레스' });
          aliveAllies(B).forEach(function (a) { damageUnit(B, u, a, effAtk(u) * 0.6, { isAttack: true, element: 'fire' }); applyStatus(B, a, 'burn', 3000, 5); });
          return;
        }
        // 일반 공격
        var eDmg = effAtk(u) * (opts.mult || 1);
        var eCrit = chance(u.crit || 0.08);
        if (eCrit) eDmg *= (u.critMult || 1.6);
        if (code === 'dodge' && chance(0.1)) { emit(B, { type: 'skill', uid: u.uid, name: '그림자 이탈' }); }
        damageUnit(B, u, target, eDmg, { isAttack: true, crit: eCrit, element: code === 'burn' ? 'fire' : 'phys' });
        if (code === 'poison') applyStatus(B, target, 'poison', 3000, 3);
        if (code === 'burn') applyStatus(B, target, 'burn', 3000, 4);
        if (code === 'steal' && B.state.gold > 0 && chance(0.6)) { B.state.gold -= 1; emit(B, { type: 'gold', amount: -1 }); emit(B, { type: 'bubble', uid: u.uid, slot: u.slot, text: '이 골드는 내 거야!' }); }
        return;
      }

      /* ---------- 아군 공격 ---------- */
      var jobId = u.jobId;
      // 마법사: 3번째 공격마다 파이어볼
      if (jobId === 'mage' && count % 3 === 0) {
        emit(B, { type: 'skill', uid: u.uid, name: '파이어볼' });
        aliveEnemies(B).forEach(function (e) {
          damageUnit(B, u, e, effAtk(u) * 0.8, { isAttack: true, element: 'fire' });
          applyStatus(B, e, 'burn', 3000, 4); blockRegen(e);
        });
        bubble(B, u, '파이어볼!');
        triggerRelics(B, 'attack', { unit: u, target: target });
        return;
      }
      // 궁수: 같은 대상 스택
      var archerBonus = 0;
      if (jobId === 'archer') {
        if (u.ab.lastTarget === target.uid) u.ab.stack = Math.min(3, (u.ab.stack || 0) + 1);
        else { u.ab.stack = 0; }
        u.ab.lastTarget = target.uid;
        archerBonus = (u.ab.stack || 0) * 0.20;
      }
      // 광전사 체력 비례
      var mult = opts.mult || 1;
      if (archerBonus) mult *= (1 + archerBonus);

      // 배율 계열 (앙코르/이중/첫공격/도박/쌍둥이 주사위/탐욕 주사위)
      if (u.encore) { mult *= 2; u.encore = false; }
      if (u.nextAttackDouble) { mult *= 2; u.nextAttackDouble = false; }
      if (u.firstAtkDouble) { mult *= 2; u.firstAtkDouble = false; }
      var jackpot = false;
      if (jobId === 'gambler') {
        var roll = rInt(1, 6);
        if (roll === 6) { mult *= 3; jackpot = true; }
        else if (roll === 1) { mult *= 0.5; }
        emit(B, { type: 'skill', uid: u.uid, name: '주사위 ' + roll });
        if (jackpot) { B.state.gold += 2; B.goldEarned += 2; emit(B, { type: 'gold', amount: 2 }); bubble(B, u, '대박!'); }
      }
      if (u.trinket === 'greed_dice' && chance(0.25)) { mult *= 2; emit(B, { type: 'skill', uid: u.uid, name: '탐욕의 두 배' }); }
      if (hasRelic(B.state, 'twin_dice')) {
        if (chance(0.20)) { mult *= 2; emit(B, { type: 'skill', uid: u.uid, name: '쌍둥이 주사위 — 두 배!' }); fireRelic(B, RELIC.twin_dice, { unit: u, mult: 2 }); }
        else if (chance(0.125)) { mult *= 0.5; emit(B, { type: 'skill', uid: u.uid, name: '쌍둥이 주사위 — 절반' }); fireRelic(B, RELIC.twin_dice, { unit: u, mult: 0.5 }); }
      }

      // 공격 횟수 구성
      var hits = [{ mult: 1, target: target }];
      if (jobId === 'swordsman' && chance(0.30)) {
        hits.push({ mult: 0.6, target: target });
        emit(B, { type: 'skill', uid: u.uid, name: '연속 베기' });
        bubble(B, u, '한 번 더!');
      }
      if (jobId === 'monk' && count % 3 === 0) {
        hits = [{ mult: 0.45, target: target }, { mult: 0.45, target: target }, { mult: 0.45, target: target }];
        emit(B, { type: 'skill', uid: u.uid, name: '연환권' });
        bubble(B, u, '하앗!');
      }
      if (u.trinket === 'twin_blade') {
        hits.push({ mult: 0.7, target: target });
        emit(B, { type: 'skill', uid: u.uid, name: '이중 검' });
      }
      var gunnerSpecial = false;
      if (jobId === 'gunner' && count % 4 === 0) {
        gunnerSpecial = true;
        emit(B, { type: 'skill', uid: u.uid, name: '필살의 한 발' });
        bubble(B, u, '빵야!');
      }
      var spellSword = jobId === 'spellsword';
      if (spellSword && count % 2 === 0) {
        var es2 = aliveEnemies(B);
        var second = es2.filter(function (e) { return e.uid !== target.uid; })[0];
        if (second) { hits.push({ mult: 1, target: second }); emit(B, { type: 'skill', uid: u.uid, name: '마력 이도류' }); }
      }

      // 치명타/피해 적용
      for (var h = 0; h < hits.length; h++) {
        if (!hits[h].target.alive) continue;
        var crit = false;
        if (gunnerSpecial && h === 0) crit = true;
        else if (chance(u.crit || 0.05)) crit = true;
        var hitMult = hits[h].mult * mult;
        var base = effAtk(u) * hitMult * (u.dmgDealtMul || 1);
        if (crit) base *= (u.critMult || B_.critMult);
        // 마검사 마력 추가 피해 (방어력 무시)
        if (spellSword) base += effAtk(u) * hitMult * 0.5;
        var dmg = damageUnit(B, u, hits[h].target, base, { isAttack: true, crit: crit, element: spellSword ? 'arcane' : (u.weaponFire ? 'fire' : 'phys'), ignoreArmor: false });
        if (crit && dmg > 0) {
          emit(B, { type: 'bubble', uid: u.uid, slot: u.slot, text: pick(DATA.speech.crit) });
          triggerRelics(B, 'crit', { unit: u, target: hits[h].target });
        }
      }
      // 관통 (창술사 / 총잡이)
      if (jobId === 'lancer') {
        var pierce = aliveEnemies(B).filter(function (e) { return e.slot > target.slot; })[0];
        if (pierce) { emit(B, { type: 'skill', uid: u.uid, name: '꿰뚫기' }); damageUnit(B, u, pierce, effAtk(u) * 0.55 * mult, { isAttack: true, element: 'phys' }); }
      }
      if (gunnerSpecial) {
        var p2 = aliveEnemies(B).filter(function (e) { return e.slot > target.slot; })[0];
        if (p2) damageUnit(B, u, p2, effAtk(u) * 0.7 * mult, { isAttack: true, element: 'phys' });
      }
      // 장신구 연쇄 번개
      if (u.trinket === 'chain_lightning') {
        var others = aliveEnemies(B).filter(function (e) { return e.uid !== target.uid; });
        if (others.length) {
          var c1 = pick(others); damageUnit(B, u, c1, effAtk(u) * 0.65, { isAttack: true, element: 'lightning' });
          var others2 = aliveEnemies(B).filter(function (e) { return e.uid !== target.uid && e.uid !== c1.uid; });
          if (others2.length) damageUnit(B, u, pick(others2), effAtk(u) * 0.40, { isAttack: true, element: 'lightning' });
        }
      }
      // 직종 후속 효과
      if (jobId === 'rogue' && chance(0.25)) { B.state.gold += 1; B.goldEarned += 1; emit(B, { type: 'gold', amount: 1 }); }
      if (jobId === 'wanderer') wandererRune(B, u, target);
      if (jobId === 'druid' && count % 3 === 0) {
        emit(B, { type: 'skill', uid: u.uid, name: '덩굴 속박' });
        if (target.alive) { applyStatus(B, target, 'stun', 800); applyStatus(B, target, 'poison', 3000, 4); }
      }
      if (jobId === 'summoner' && count % 3 === 0) {
        var cntA = B.units.filter(function (x) { return x.side === 'ally' && x.alive && x.summon && x.ownerUid === u.uid; }).length;
        if (cntA < 2) { emit(B, { type: 'skill', uid: u.uid, name: '차원 소환' }); makeSummon(B, u, 'skeleton', 0.5, 0.6); }
      }
      if (jobId === 'tactician' && count % 3 === 0) {
        emit(B, { type: 'skill', uid: u.uid, name: '집중포화' });
        var othersA = aliveAllies(B).filter(function (a) { return a !== u && !a.isTurret && a.jobId; });
        shuffle(othersA).slice(0, 2).forEach(function (a) { a.nextAt = B.t; });
      }
      if (jobId === 'bard' && count % 3 === 0) {
        var strongest = aliveAllies(B).filter(function (a) { return a.jobId && !a.isTurret; }).sort(function (a, b) { return effAtk(b) - effAtk(a); })[0];
        if (strongest) { strongest.encore = true; emit(B, { type: 'skill', uid: u.uid, name: '앙코르', target: strongest.uid }); bubble(B, u, '한 곡 더!'); }
      }
      if (jobId === 'alchemist') {
        if (target.alive) applyStatus(B, target, 'poison', 3000, 4);
        var nb = aliveEnemies(B).filter(function (e) { return e.uid !== target.uid; });
        if (nb.length) { var splash = pick(nb); damageUnit(B, u, splash, effAtk(u) * 0.5, { isAttack: true, element: 'fire' }); applyStatus(B, splash, 'burn', 3000, 3); }
      }
      if (jobId === 'necromancer' && target.alive) blockRegen(target);
      if (u.weaponFire && target.alive) { applyStatus(B, target, 'burn', 3000, 4); blockRegen(target); }
      // 인접 연금술사: 독 부여
      if (u.slot < 4) {
        var adjAlch = [u.slot - 1, u.slot + 1].some(function (ns) {
          return B.units.some(function (x) { return x.side === 'ally' && x.slot === ns && x.alive && x.jobId === 'alchemist'; });
        });
        if (adjAlch && target.alive) applyStatus(B, target, 'poison', 3000, 3);
      }
      // 유물 공격 트리거
      triggerRelics(B, 'attack', { unit: u, target: target });
      // 원소 부여 유물은 공격 트리거 안에서 ctx.target 사용
      if (hasRelic(B.state, 'ember_heart') && target.alive && false) { /* handled in fireRelic via trigger? */ }
    }

    function wandererRune(B, u, target) {
      var rune = rInt(1, 5);
      if (rune === 1) { emit(B, { type: 'skill', uid: u.uid, name: '화염 룬' }); applyStatus(B, target, 'burn', 3000, 4); blockRegen(target); }
      else if (rune === 2) { emit(B, { type: 'skill', uid: u.uid, name: '치유 룬' }); healUnit(B, u, u, u.maxHp * 0.2, { sourceHeal: true }); }
      else if (rune === 3) { emit(B, { type: 'skill', uid: u.uid, name: '수호 룬' }); shieldUnit(B, u, 10); }
      else if (rune === 4) { emit(B, { type: 'skill', uid: u.uid, name: '번개 룬' }); applyStatus(B, target, 'stun', 400); }
      else { emit(B, { type: 'skill', uid: u.uid, name: '행운 룬' }); B.state.gold += 2; B.goldEarned += 2; emit(B, { type: 'gold', amount: 2 }); }
    }

    /* =========================================================
     * 전투 틱
     * ========================================================= */
    function tickStatuses(B, u, dt) {
      if (!u.alive || B.over) return;
      if (B.t >= (u.dotNext || 0)) {
        u.dotNext = B.t + 500;
        var burning = B.t < u.burnUntil;
        if (burning) {
          var bd = Math.round((u.burnDps || 3) * 0.5);
          damageUnit(B, null, u, bd, { dot: true, element: 'fire', ignoreArmor: true });
          if (!u.alive) return;
        }
        if (B.t < u.poisonUntil) {
          damageUnit(B, null, u, Math.round((u.poisonDps || 3) * 0.5), { dot: true, element: 'poison', ignoreArmor: true });
          if (!u.alive) return;
        }
        if (B.t < u.regenUntil && !burning) {
          var rg = Math.round(u.maxHp * (u.regenPctBuff || 0.03) * 0.5);
          if (rg > 0) healUnit(B, null, u, rg, { noRelic: true });
        } else if ((u.regenPct || 0) > 0 && !burning) {
          var rg2 = Math.round(u.maxHp * u.regenPct * 0.5);
          if (rg2 > 0) healUnit(B, null, u, rg2, { noRelic: true });
        }
      }
    }
    function tickPeriodic(B, u) {
      if (!u.alive || u.side !== 'ally' || !u.jobId || B.t < (u.periodicAt || 0)) return;
      switch (u.jobId) {
        case 'herbalist': {
          u.periodicAt = B.t + 2000;
          var low = lowestAlly(B);
          if (low) { healUnit(B, u, low, effAtk(u) * 0.5); cleanse(B, low); }
          break;
        }
        case 'druid': {
          u.periodicAt = B.t + 2000;
          aliveAllies(B).forEach(function (a) { healUnit(B, u, a, effAtk(u) * 0.35); });
          break;
        }
        case 'merchant': {
          u.periodicAt = B.t + 4000;
          B.state.gold += 1; B.goldEarned += 1; emit(B, { type: 'gold', amount: 1 });
          break;
        }
        case 'cook': {
          u.periodicAt = B.t + 4000;
          aliveAllies(B).forEach(function (a) { healUnit(B, u, a, effAtk(u) * 0.25); });
          break;
        }
        default: u.periodicAt = B.t + 9999;
      }
    }

    function stepBattle(st, b, dt) {
      b.t += dt;
      var snapshot = b.units.filter(function (u) { return u.alive; });
      tickBuffs(b);
      for (var i = 0; i < snapshot.length && !b.over; i++) {
        var u = snapshot[i];
        if (!u.alive) continue;
        tickStatuses(b, u, dt);
        if (!u.alive) continue;
        if (u.side === 'ally') tickPeriodic(b, u);
        if (b.over) break;
        // 기절
        if (b.t < u.stunUntil) { if (u.nextAt < u.stunUntil + 80) u.nextAt = u.stunUntil + 80; continue; }
        if (b.t >= u.nextAt) {
          if (u.untargetable) {
            // 포탑: 공격만
          }
          performAttack(b, u, {});
          if (u.alive) {
            if (u.ab && u.ab.extraAction) { u.ab.extraAction = false; u.nextAt = b.t + 120; }
            else u.nextAt = b.t + effSpd(u) + (u.side === 'ally' && u.jobId === 'archer' ? 0 : 0);
          }
        }
      }
      if (b.over) return;
      if (!aliveEnemies(b).length) { finishBattle(st, b, true); return; }
      if (!aliveAllAllies(b).length) { finishBattle(st, b, false); return; }
    }

    function tickBattle(st, dtMs) {
      var b = st.battle;
      if (!b || b.over) return;
      var remain = Math.min(dtMs, 3000);
      var guard = 0;
      while (remain > 0.01 && !b.over && guard++ < 200) {
        var d = Math.min(STEP_MS, remain);
        remain -= d;
        stepBattle(st, b, d);
      }
    }

    /* =========================================================
     * 사이드라인 4칸 — 치유/해독/연막(3초 쿨다운) + 유틸리티 도구(행동 충전식)
     * ========================================================= */
    function hasCookAlive(b) {
      return b.units.some(function (u) { return u.side === 'ally' && u.alive && u.jobId === 'cook'; });
    }
    function itemReadyAt(st, itemId) {
      var b = st.battle;
      return b ? (b.itemReady[itemId] || 0) : 0;
    }
    function utilityToolDef(st) {
      var id = (st && st.utilityTool) || DEFAULT_UTIL;
      return UTIL[id] || UTIL[DEFAULT_UTIL] || { id: DEFAULT_UTIL, name: '전투 뿔피리', short: '뿔피리', icon: 'ui_horn', art: 'ui/ui_horn.webp' };
    }
    function utilityInfo(st) {
      var b = st && st.battle;
      var def = utilityToolDef(st);
      var charge = b && b.utility ? b.utility.charge : 0;
      var max = b && b.utility ? b.utility.max : UTIL_MAX;
      return { tool: def.id, def: def, charge: charge, max: max, pct: Math.round(charge / max * 100), ready: charge >= max };
    }
    function itemCooldownInfo(st) {
      var out = {};
      var b = st.battle;
      DATA.sideItems.forEach(function (it) {
        if (it.charge) {
          var ui = utilityInfo(st);
          out[it.id] = { charges: 1, charge: ui.charge, max: ui.max, pct: ui.pct, remain: 0, cd: it.cd || 0, ready: ui.ready, charged: true, tool: ui.tool };
          return;
        }
        var readyAt = b ? (b.itemReady[it.id] || 0) : 0;
        var remain = b ? Math.max(0, readyAt - b.t) : 0;
        out[it.id] = { charges: st.items[it.id] || 0, remain: remain, cd: it.cd, ready: remain <= 0 };
      });
      return out;
    }
    // 파티원(아군 비소환수)이 행동할 때마다 유틸리티 게이지 +1칸
    function addUtilityCharge(B, n) {
      if (!B.utility || B.over) return;
      var was = B.utility.charge;
      var now = Math.min(B.utility.max, was + (n || 1));
      if (now === was) return;
      B.utility.charge = now;
      B.utility.ready = now >= B.utility.max;
      emit(B, { type: 'utilityCharge', charge: now, max: B.utility.max, ready: B.utility.ready });
      if (B.utility.ready && !B.utility.readyAnnounced) {
        B.utility.readyAnnounced = true;
        emit(B, { type: 'utilityReady', tool: utilityToolDef(B.state).id, name: utilityToolDef(B.state).name });
      }
    }
    function tickBuffs(B) {
      if (!B.buffs || !B.buffs.length) return;
      for (var i = B.buffs.length - 1; i >= 0; i--) {
        var bf = B.buffs[i];
        if (B.t >= bf.until) {
          (bf.units || []).forEach(function (u) {
            if (typeof bf.atk === 'number') u.atkBonus = Math.max(0, (u.atkBonus || 0) - bf.atk);
            if (typeof bf.spd === 'number') u.spdBonus = Math.max(0, (u.spdBonus || 0) - bf.spd);
          });
          B.buffs.splice(i, 1);
          emit(B, { type: 'buffEnd', id: bf.id });
        }
      }
    }
    function cleanseAll(B, u) {
      if (!u) return;
      u.burnUntil = 0; u.burnDps = 0; u.poisonUntil = 0; u.poisonDps = 0;
      if (B && B.t < u.stunUntil) u.stunUntil = B.t; // 기절도 즉시 해제
      emit(B, { type: 'cleanse', uid: u.uid, side: u.side, slot: u.slot });
    }
    function useItem(st, itemId) {
      var b = st.battle;
      if (!b || b.over || st.phase !== 'battle') return { ok: false, reason: 'no_battle' };
      var def = SIDE[itemId]; if (!def) return { ok: false, reason: 'unknown' };
      /* ---------- 4번 칸: 유틸리티 도구 (행동 충전식 · 시간 쿨다운 없음) ---------- */
      if (def.charge || itemId === 'utility') {
        var ui = utilityInfo(st);
        if (ui.charge < ui.max) return { ok: false, reason: 'charging', charge: ui.charge, max: ui.max, remain: ui.max - ui.charge };
        var tool = ui.def;
        b.utility.charge = 0; b.utility.ready = false; b.utility.readyAnnounced = false;
        b.relicGuard = 0; b.relicChain = 0;
        emit(b, { type: 'item', id: 'utility', tool: tool.id, name: tool.name, short: tool.short, icon: tool.icon, cd: 0 });
        if (tool.id === 'horn') {
          var as = aliveAllies(b);
          as.forEach(function (a) { a.atkBonus += 0.30; a.spdBonus += 0.25; });
          b.buffs.push({ id: 'horn', until: b.t + (DATA.UTILITY_HORN_MS || 6000), units: as, atk: 0.30, spd: 0.25 });
          emit(b, { type: 'shout', tool: 'horn', name: tool.name, units: as.map(function (a) { return a.uid; }) });
        } else if (tool.id === 'firebomb') {
          var dmgU = 14 + (st.act - 1) * 6;
          aliveEnemies(b).forEach(function (e) {
            damageUnit(b, null, e, dmgU, { element: 'fire' });
            applyStatus(b, e, 'burn', 3000, 5); blockRegen(e);
          });
        } else if (tool.id === 'banner') {
          aliveAllies(b).forEach(function (a) { shieldUnit(b, a, a.maxHp * 0.25); });
        }
        return { ok: true, tool: tool.id, charge: 0, max: b.utility.max, cd: 0 };
      }
      /* ---------- 1~3번 칸: 3초 쿨다운 소모품 ---------- */
      if ((st.items[itemId] || 0) <= 0) return { ok: false, reason: 'empty' };
      var readyAt = b.itemReady[itemId] || 0;
      if (b.t < readyAt) return { ok: false, reason: 'cooldown', remain: readyAt - b.t };
      st.items[itemId]--;
      var cd = Math.round(def.cd * (hasCookAlive(b) ? 0.75 : 1));
      b.itemReady[itemId] = b.t + cd;
      b.relicGuard = 0; b.relicChain = 0;
      emit(b, { type: 'item', id: itemId, name: def.name, short: def.short, icon: def.icon, cd: cd });
      if (itemId === 'heal') {
        var low = lowestAlly(b);
        if (low) healUnit(b, null, low, low.maxHp * 0.35 + 10);
      } else if (itemId === 'antidote') {
        // 아군 전체 상태이상 정화 + 소량 회복 (상태이상이 없어도 사용 가능)
        aliveAllAllies(b).forEach(function (a) {
          cleanseAll(b, a);
          healUnit(b, null, a, a.maxHp * 0.08 + 6, { noRelic: true });
        });
      } else if (itemId === 'smoke') {
        aliveAllAllies(b).forEach(function (a) { a.evades = Math.max(a.evades || 0, 1); emit(b, { type: 'status', uid: a.uid, kind: 'evade', ms: 0 }); });
      }
      return { ok: true, cd: cd };
    }
    // 캠프/상점: 유틸리티 도구 교체 (미보유 도구는 골드로 구매 후 장착)
    function equipUtility(st, toolId) {
      if (st.phase !== 'camp') return { ok: false, reason: 'phase' };
      var def = UTIL[toolId]; if (!def) return { ok: false, reason: 'unknown' };
      if (!st.utilityOwned) st.utilityOwned = [DEFAULT_UTIL];
      if (st.utilityOwned.indexOf(toolId) >= 0) { st.utilityTool = toolId; return { ok: true, tool: toolId, purchased: false, cost: 0 }; }
      if (st.gold < (def.cost || 0)) return { ok: false, reason: 'gold' };
      st.gold -= (def.cost || 0);
      applySpendGold(st, def.cost || 0);
      st.utilityOwned.push(toolId);
      st.utilityTool = toolId;
      return { ok: true, tool: toolId, purchased: true, cost: def.cost || 0 };
    }

    /* =========================================================
     * 전투 정산 · 보상 · 진행
     * ========================================================= */
    function carryHpBack(st, b, won) {
      var units = b.units.filter(function (u) { return u.side === 'ally' && !u.summon && u.slot < 4; });
      units.forEach(function (u) {
        var p = st.party[u.slot]; if (!p) return;
        if (won) {
          if (u.alive) {
            p.hp = clamp(Math.round(u.hp + u.maxHp * 0.25), 1, u.maxHp);
          } else {
            p.hp = Math.max(1, Math.round(u.maxHp * 0.40)); // 승리 시 쓰러진 아군 40% 부활
          }
        } else {
          p.hp = Math.max(0, Math.round(u.hp));
        }
      });
    }
    function victoryGold(st, b) {
      var isBoss = st.wave === B_.bossWave;
      var g = B_.winGoldBase + (st.act - 1) * B_.winGoldPerAct + st.wave * B_.winGoldPerWave + (isBoss ? B_.bossGoldBonus : 0);
      var mult = 1;
      var hasMerchant = st.party.some(function (u) { return u && u.jobId === 'merchant'; });
      if (hasMerchant) mult += 0.15;
      var fc = familyCounts(st);
      if (fc.artisan >= 2) mult += 0.25;
      if (hasRelic(st, 'trade_route')) mult += 0.20;
      var hasGreed = st.party.some(function (u) { return u && u.trinket === 'greed_dice'; });
      if (hasGreed) mult += 0.50;
      g = Math.round(g * mult);
      // 기질
      st.party.forEach(function (u) {
        if (!u) return;
        if (u.traitId === 'greedy') g += 2;
        if (u.traitId === 'talkative') g += 1;
      });
      return g;
    }
    function grantSilver(st) {
      var meta = st.meta;
      st.party.forEach(function (u) {
        if (u && meta.collection[u.jobId]) meta.collection[u.jobId].silver = true;
      });
    }
    function grantGold(st) {
      var meta = st.meta;
      st.party.forEach(function (u) {
        if (u && meta.collection[u.jobId]) {
          meta.collection[u.jobId].silver = true;
          meta.collection[u.jobId].gold = true;
          meta.collection[u.jobId].clears = (meta.collection[u.jobId].clears || 0) + 1;
        }
      });
    }

    function finishBattle(st, b, won) {
      if (b.over || b.settled) return;
      b.over = true; b.won = won; b.settled = true;
      carryHpBack(st, b, won);
      // 적 조우 도감 기록
      b.encounter.forEach(function (mid) { if (MON[mid]) st.meta.seenMonsters[mid] = true; });
      st.stats.kills += b.kills;

      if (!won) {
        st.phase = 'result';
        st.result = {
          win: false, act: st.act, wave: st.wave, totalWave: st.totalWave,
          stageName: b.stageName, goldEarned: st.stats.goldEarned, kills: b.kills,
          starsEarned: [], jobs: st.party.filter(Boolean).map(function (u) { return u.jobId; })
        };
        st.meta.runs = (st.meta.runs || 0) + 1;
        st.meta.bestWave = Math.max(st.meta.bestWave || 0, st.totalWave);
        st.meta.lastResult = { win: false, totalWave: st.totalWave, at: nowFn() };
        emit(b, { type: 'battleEnd', won: false });
        return;
      }
      st.stats.battlesWon = (st.stats.battlesWon || 0) + 1;
      // 귀족 영구 성장
      if (st.party.some(function (u) { return u && u.jobId === 'noble'; })) st.bonusAtk = Math.min(15, (st.bonusAtk || 0) + 1);

      var isBoss = st.wave === B_.bossWave;
      var isFinal = st.act === 3 && isBoss;
      var gold = victoryGold(st, b) + (b.goldEarned || 0);
      st.gold += gold;
      st.stats.goldEarned += gold;
      if (isBoss) grantSilver(st);
      if (isFinal) {
        grantGold(st);
        st.meta.clears = (st.meta.clears || 0) + 1;
        st.meta.runs = (st.meta.runs || 0) + 1;
        st.meta.bestWave = DATA.TOTAL_WAVES;
        st.meta.lastResult = { win: true, totalWave: DATA.TOTAL_WAVES, at: nowFn() };
      }
      // 보상은 딱 한 번만 생성
      st.reward = {
        gold: gold, boss: isBoss, final: isFinal, claimed: false,
        jobs: weightedJobs(st, B_.rewardJobs, {}),
        relics: pickRewardRelics(st, B_.rewardRelics)
      };
      st.phase = 'reward';
      emit(b, { type: 'battleEnd', won: true, gold: gold });
    }

    function pickReward(st, kind, id) {
      if (st.phase !== 'reward' || !st.reward || st.reward.claimed) return { ok: false, reason: 'phase' };
      var r = st.reward;
      if (kind === 'job') {
        if (r.jobs.indexOf(id) < 0) return { ok: false, reason: 'choice' };
        if (emptySlot(st) < 0) return { ok: false, reason: 'full' };
        var u = addUnit(st, id);
        if (!u) return { ok: false, reason: 'full' };
        r.claimed = true; r.picked = { kind: 'job', id: id };
        afterReward(st);
        return { ok: true, unit: u };
      }
      if (kind === 'relic') {
        if (r.relics.indexOf(id) < 0) return { ok: false, reason: 'choice' };
        if (st.relics.length >= B_.relicMax) return { ok: false, reason: 'relic_full' };
        st.relics.push(id);
        r.claimed = true; r.picked = { kind: 'relic', id: id };
        afterReward(st);
        return { ok: true, relic: id };
      }
      if (kind === 'skip') {
        r.claimed = true; r.picked = { kind: 'skip' };
        afterReward(st);
        return { ok: true };
      }
      return { ok: false, reason: 'kind' };
    }

    function afterReward(st) {
      var r = st.reward;
      if (r.final) {
        st.phase = 'result';
        st.result = {
          win: true, act: st.act, wave: st.wave, totalWave: st.totalWave,
          stageName: st.battle ? st.battle.stageName : '',
          goldEarned: st.stats.goldEarned, kills: st.battle ? st.battle.kills : 0,
          starsEarned: ['silver', 'gold'], jobs: st.party.filter(Boolean).map(function (u) { return u.jobId; })
        };
        return;
      }
      if (r.boss) {
        var tChoices = pickRewardTrinkets(st, B_.trinketChoices);
        if (!tChoices.length) { advanceWave(st); return; }
        st.trinketOffer = { choices: tChoices, picked: null, attached: false };
        st.phase = 'trinket';
        return;
      }
      advanceWave(st);
    }

    function advanceWave(st) {
      if (st.wave >= DATA.WAVES_PER_ACT) { st.act++; st.wave = 1; }
      else st.wave++;
      st.totalWave = (st.act - 1) * DATA.WAVES_PER_ACT + st.wave;
      st.eventDone = false;
      maybeEvent(st);
    }
    function maybeEvent(st) {
      if (!st.eventDone && st.phase !== 'result' && chance(B_.eventChance)) {
        st.eventDone = true;
        var ev = pick(DATA.events);
        st.event = { id: ev.id, name: ev.name, art: ev.art, bg: ev.bg, text: ev.text, choices: ev.choices.map(function (c) { return { id: c.id, label: c.label, cost: c.cost }; }) };
        st.phase = 'event';
        return true;
      }
      enterCamp(st);
      return false;
    }
    function enterCamp(st) {
      st.phase = 'camp';
      st.event = null;
      st.battle = null;
      rollShop(st);
    }

    function pickTrinket(st, id) {
      if (st.phase !== 'trinket' || !st.trinketOffer || st.trinketOffer.picked) return { ok: false, reason: 'phase' };
      if (st.trinketOffer.choices.indexOf(id) < 0) return { ok: false, reason: 'choice' };
      st.trinketOffer.picked = id;
      return { ok: true, id: id };
    }
    function attachTrinket(st, slot) {
      if (st.phase !== 'trinket' || !st.trinketOffer || !st.trinketOffer.picked) return { ok: false, reason: 'phase' };
      var u = st.party[slot]; if (!u) return { ok: false, reason: 'empty' };
      u.trinket = st.trinketOffer.picked;
      var picked = st.trinketOffer.picked;
      st.trinketOffer.attached = true;
      advanceWave(st);
      return { ok: true, trinket: picked, slot: slot };
    }
    function skipTrinket(st) {
      if (st.phase !== 'trinket' || !st.trinketOffer) return { ok: false, reason: 'phase' };
      st.trinketOffer = null;
      advanceWave(st);
      return { ok: true };
    }

    function chooseEvent(st, choiceId) {
      if (st.phase !== 'event' || !st.event) return { ok: false, reason: 'phase' };
      var evDef = DATA.eventMap[st.event.id];
      var ch = evDef.choices.filter(function (c) { return c.id === choiceId; })[0];
      if (!ch) return { ok: false, reason: 'choice' };
      if (ch.cost && st.gold < ch.cost) return { ok: false, reason: 'gold' };
      if (ch.cost) { st.gold -= ch.cost; applySpendGold(st, ch.cost); }
      var res = { ok: true, effect: ch.effect };
      switch (ch.effect) {
        case 'randomRelic': {
          var pool = relicPool(st);
          if (pool.length && st.relics.length < B_.relicMax) {
            var r = pick(pool); st.relics.push(r.id); res.relic = r.id;
          } else if (st.relics.length >= B_.relicMax) { st.gold += ch.cost || 0; res.reason = 'relic_full'; }
          break;
        }
        case 'items': {
          var ids = ['heal', 'antidote', 'smoke'];
          for (var i = 0; i < 3; i++) {
            var id = pick(ids);
            if ((st.items[id] || 0) < ITEM_MAX) { st.items[id] = (st.items[id] || 0) + 1; res.item = id; }
          }
          break;
        }
        case 'mimicChest': {
          if (chance(0.62)) { st.gold += 8; res.gold = 8; }
          else { st.gold += 1; st.items.heal = Math.min(ITEM_MAX, (st.items.heal || 0) + 1); res.gold = 1; res.trap = true; }
          break;
        }
        case 'gold3': st.gold += 3; res.gold = 3; break;
        case 'gold10': st.gold += 10; res.gold = 10; break;
        case 'healItems': {
          for (var s = 0; s < 4; s++) {
            var un = st.party[s];
            if (un) { var stt = unitStats(st, s); un.hp = stt.maxHp; }
          }
          var addId = pick(['heal', 'antidote', 'smoke']);
          if ((st.items[addId] || 0) < ITEM_MAX) st.items[addId] = (st.items[addId] || 0) + 1;
          res.item = addId;
          break;
        }
        case 'power2': st.bonusAtk = (st.bonusAtk || 0) + 2; res.bonusAtk = 2; break;
        default: break;
      }
      st.event = null;
      enterCamp(st);
      return res;
    }

    /* =========================================================
     * 공개 API
     * ========================================================= */
    return {
      newMeta: newMeta, ensureMeta: ensureMeta, ensureRun: ensureRun, newRun: newRun, clone: clone,
      addUnit: addUnit, unitStats: unitStats, adjInfo: adjInfo, slotSynergy: slotSynergy,
      familyCounts: familyCounts, partySize: partySize, emptySlot: emptySlot, findUnitSlot: findUnitSlot,
      rollShop: rollShop, rerollShop: rerollShop, rerollCost: rerollCost, shopCardCount: shopCardCount,
      buyJob: buyJob, sellUnit: sellUnit, swapSlots: swapSlots, buyItem: buyItem,
      relicPool: relicPool, trinketPool: trinketPool, hasRelic: hasRelic,
      buildEncounter: buildEncounter, scaleFor: scaleFor, normalPool: normalPool, actDef: actDef,
      startBattle: startBattle, tickBattle: tickBattle, drainEvents: drainEvents,
      useItem: useItem, itemCooldownInfo: itemCooldownInfo,
      utilityInfo: utilityInfo, utilityToolDef: utilityToolDef, equipUtility: equipUtility, addUtilityCharge: addUtilityCharge,
      pickReward: pickReward, pickTrinket: pickTrinket, attachTrinket: attachTrinket, skipTrinket: skipTrinket,
      chooseEvent: chooseEvent, advanceWave: advanceWave, enterCamp: enterCamp,
      victoryGold: victoryGold, grantSilver: grantSilver, grantGold: grantGold,
      _internal: { fireRelic: fireRelic, damageUnit: damageUnit, healUnit: healUnit, applyStatus: applyStatus, makeSummon: makeSummon, effAtk: effAtk, effSpd: effSpd, pickEnemyTarget: pickEnemyTarget }
    };
  }

  return { createEngine: createEngine, mulberry32: mulberry32, STEP_MS: STEP_MS };
});
