/*
 * 리틀 포켓 판타지 — 게임 엔진 (순수 로직 · DOM 없음 · Node 테스트 가능)
 * createEngine(DATA, {rnd, now}) → engine
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.LPFEngine = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var ROUND_MS = 800;           // 전투 한 라운드 간격(ms)
  var BUBBLE_MS = 3600;         // 말풍선 표시 시간
  var HOUR_MS = 3600000;
  var MAX_RECORDS = 20;
  var PARTY_MAX = 4;

  function mulberry32(a) {
    a = a >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(s) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function createEngine(DATA, opts) {
    opts = opts || {};
    var rnd = opts.rnd || mulberry32((opts.seed === undefined ? 12345 : opts.seed));
    var nowFn = opts.now || function () { return Date.now(); };

    // --- 보조 맵 ---
    if (!DATA.jobMap) { DATA.jobMap = {}; DATA.jobs.forEach(function (j) { DATA.jobMap[j.id] = j; }); }
    if (!DATA.quirkMap) { DATA.quirkMap = {}; DATA.quirks.forEach(function (q) { DATA.quirkMap[q.id] = q; }); }
    var JOB = DATA.jobMap, QUIRK = DATA.quirkMap, ITEM = DATA.itemMap, MON = DATA.monsterMap, DUN = DATA.dungeonMap, EV = DATA.eventMap, QST = DATA.questMap;
    var GRADES = DATA.grades;
    var CR = DATA.crossroadMap || {};        // v1.3.0 방관자 확정 선택 갈림길
    var RARE = DATA.rareEncounters || {};    // v1.3.0 희귀 조우 (드래곤 · 키메라 · 트롤)
    var BYST = DATA.bystander || { signalsPerBattle: 2, signalCooldownMs: 3200, signalSuccess: 0.70, signalRounds: 2, autoWaitMs: 12000, dragonWaitMs: 15000 };
    var RECRUIT_JOBS = DATA.jobs.filter(function (j) { return j.role !== 'wanderer' && j.role !== 'advanced'; });
    var MAGIC_JOBS = ['mage', 'spellsword', 'summoner', 'runemage', 'warlock', 'necromancer', 'druid', 'shaman', 'astrologer'];
    var WEAPON_TO_COUNTER = { sword: 'sword', mace: 'mace', shield: 'shield', spear: 'spear', dagger: 'dagger', bow: 'spear', gun: 'spear', staff: 'mace' };
    var COUNTER_TO_JOB = { sword: 'swordsman', mace: 'armorbreaker', shield: 'shieldman', spear: 'lancer', dagger: 'acrobat' };
    var LIBRARY_JOBS = ['tactician', 'alchemist', 'runemage'];
    var LIBRARY_NAMES = { tactician: '전술가의 병법서고', alchemist: '연금술사의 밀실', runemage: '고대 각인 · 룬 서재' };

    function rInt(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
    function chance(p) { return rnd() < p; }
    function pickOne(arr) { return arr[Math.floor(rnd() * arr.length)]; }
    function shuffle(arr) { for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
    function hourKey(now) { return Math.floor(now / HOUR_MS); }

    /* =========================================================
     * 1. 기본 계산
     * ========================================================= */
    function baseStats(job, gradeIdx) {
      var w = DATA.archetypes[job.arch] || DATA.archetypes.warrior;
      var mult = GRADES[gradeIdx].mult;
      var rate = 1 + (mult - 1) * 0.4;
      return {
        hp: Math.round(100 * w.hp * mult),
        atk: Math.round(18 * w.atk * mult),
        def: Math.round(10 * w.def * mult),
        hit: clamp(Math.round(80 * w.hit * rate), 40, 95),
        eva: Math.round(12 * w.eva * rate),
        crit: Math.round(6 * w.crit * rate),
        spd: Math.round(10 * w.spd * mult),
        morale: clamp(Math.round(60 * w.morale * rate), 20, 100),
        judgment: Math.round(10 * w.judgment * rate),
        explore: Math.round(10 * w.explore * rate)
      };
    }

    function memberSlots(member) {
      var job = JOB[member.jobId];
      return (job && job.slots) || 4;
    }

    function findMember(state, id) {
      for (var i = 0; i < state.members.length; i++) if (state.members[i].id === id) return state.members[i];
      return null;
    }
    function findGear(state, uid) {
      if (!uid) return null;
      for (var i = 0; i < state.gear.length; i++) if (state.gear[i].uid === uid) return state.gear[i];
      return null;
    }
    function partyMembers(state) {
      var out = [];
      (state.party || []).forEach(function (id) { var m = findMember(state, id); if (m) out.push(m); });
      return out;
    }
    function partyQuirks(state) {
      var out = [];
      partyMembers(state).forEach(function (m) { (m.quirks || []).forEach(function (qid) { var q = QUIRK[qid]; if (q) out.push(q); }); });
      return out;
    }
    function hasQuirkFlag(member, flag) {
      for (var i = 0; i < (member.quirks || []).length; i++) {
        var q = QUIRK[member.quirks[i]];
        if (q && q.flags && q.flags.indexOf(flag) >= 0) return true;
      }
      return false;
    }
    function memberFlags(member) {
      var f = {};
      (member.quirks || []).forEach(function (qid) { var q = QUIRK[qid]; if (q && q.flags) q.flags.forEach(function (x) { f[x] = true; }); });
      return f;
    }
    function equipItemOf(state, member, slot) {
      var uid = member.equip && member.equip[slot];
      var g = findGear(state, uid);
      if (!g) return null;
      return { gear: g, item: ITEM[g.itemId] };
    }
    function partyEffects(state) {
      var eff = {};
      partyMembers(state).forEach(function (m) {
        ['weapon', 'armor', 'accessory'].forEach(function (slot) {
          var e = equipItemOf(state, m, slot);
          if (e && e.item && e.item.effect) eff[e.item.effect] = true;
        });
      });
      return eff;
    }
    function hasEffect(state, effect) { return !!partyEffects(state)[effect]; }

    function effectiveStats(state, member) {
      var job = JOB[member.jobId] || JOB.wanderer;
      var s = {};
      DATA.statKeys.forEach(function (k) { s[k] = member.base[k] || 0; });
      var block = 0, element = null;
      var mods = { hpPct: 0, atkPct: 0, defPct: 0, hitAdd: 0, evaAdd: 0, critAdd: 0, spdAdd: 0, moraleAdd: 0, judgmentAdd: 0, exploreAdd: 0, goldPct: 0, dropPct: 0, healPct: 0, escapeAdd: 0, firstAtkPct: 0, trapAvoid: 0 };
      // 장비
      ['weapon', 'armor', 'accessory'].forEach(function (slot) {
        var e = equipItemOf(state, member, slot);
        if (!e) return;
        var it = e.item;
        for (var k in it.stats) {
          if (k === 'block') block += it.stats[k];
          else if (s[k] !== undefined) s[k] += it.stats[k];
        }
        if (it.element) element = it.element;
        if (e.gear.bonus) {
          var b = e.gear.bonus;
          if (b.key === 'block') block += b.value;
          else if (b.key === 'element') element = b.value;
          else if (b.key === 'goldPct') mods.goldPct += b.value;
          else if (s[b.key] !== undefined) s[b.key] += b.value;
        }
      });
      // 기질
      (member.quirks || []).forEach(function (qid) {
        var q = QUIRK[qid]; if (!q || !q.mods) return;
        for (var k in q.mods) { if (mods[k] !== undefined) mods[k] += q.mods[k]; }
      });
      // 리더 전용 기질 (길치)
      if (hasQuirkFlag(member, 'lost') && state.leaderId !== member.id) { /* 리더일 때만 발동 — 리더가 아니면 보정 없음 */ }
      s.hp = Math.round(s.hp * (1 + mods.hpPct / 100));
      s.atk = Math.round(s.atk * (1 + mods.atkPct / 100));
      s.def = Math.round(s.def * (1 + mods.defPct / 100));
      s.hit = clamp(Math.round(s.hit + mods.hitAdd), 20, 98);
      s.eva = clamp(Math.round(s.eva + mods.evaAdd), 0, 60);
      s.crit = clamp(Math.round(s.crit + mods.critAdd), 0, 70);
      s.spd = Math.max(1, Math.round(s.spd + mods.spdAdd));
      s.morale = clamp(Math.round(s.morale + mods.moraleAdd), 5, 120);
      s.judgment = Math.max(1, Math.round(s.judgment + mods.judgmentAdd));
      s.explore = Math.max(1, Math.round(s.explore + mods.exploreAdd));
      s.hp = Math.max(10, s.hp); s.atk = Math.max(1, s.atk); s.def = Math.max(0, s.def);
      return {
        stats: s, block: clamp(Math.round(block), 0, 70), element: element,
        mods: mods, flags: memberFlags(member), job: job,
        slots: memberSlots(member)
      };
    }

    function derive(stats, key) {
      switch (key) {
        case 'judgment': return stats.judgment;
        case 'explore': return stats.explore;
        case 'charm': return Math.round(stats.morale / 5);
        case 'force': return Math.round(stats.atk / 3.2);
        case 'agility': return Math.round(stats.eva * 0.7 + stats.spd * 0.7);
        case 'endurance': return Math.round(stats.def * 0.8 + stats.hp / 45);
        case 'eva': return Math.round(stats.eva * 0.8 + stats.spd * 0.5);
        case 'morale': return Math.round(stats.morale / 6);
        default: return 10;
      }
    }
    var CHECK_STAT_LABEL = { judgment: '판단력', explore: '탐색력', charm: '사기(매력)', force: '공격력(완력)', agility: '회피·행동력', endurance: '방어·체력', eva: '회피', morale: '사기' };

    /* =========================================================
     * 2. 새 게임 · 멤버 생성
     * ========================================================= */
    function makeMember(state, def, now) {
      var job = JOB[def.jobId];
      var slots = job.slots || 4;
      var m = {
        id: 'm' + (state.seq.member++),
        name: def.name,
        jobId: def.jobId,
        gradeIdx: def.gradeIdx || 0,
        completions: 0,
        quirks: def.quirks || [],
        base: baseStats(job, def.gradeIdx || 0),
        equip: { weapon: null, armor: null, accessory: null },
        consumables: [],
        joinedAt: now,
        library: null,
        expeditions: 0
      };
      for (var i = 0; i < slots; i++) m.consumables.push(null);
      return m;
    }

    function newState(now) {
      now = now === undefined ? nowFn() : now;
      var state = {
        v: 1,
        createdAt: now,
        lastSeenAt: now,
        gold: 80,
        seq: { member: 1, uid: 1, record: 1 },
        members: [],
        party: [],
        leaderId: null,
        gear: [],
        bag: [],
        backpackCap: 15,
        backpackUpgraded: false,
        board: { hourKey: null, quests: [] },
        recruit: { hourKey: null, candidates: [] },
        shop: { hourKey: null, rare: [] },
        expedition: null,
        records: [],
        counters: { expeditions: 0, completions: 0 },
        flags: { introSeen: false },
        lastResult: null
      };
      // 시작 파티원: F급 방랑자 '로안' (3회 완주하면 전직)
      var starter = makeMember(state, { name: '로안', jobId: 'wanderer', gradeIdx: 0, quirks: ['optimist', 'keenhearing', 'scouting'] }, now);
      starter.consumables[0] = 'c_potion';
      var startingGear = { uid: 'g' + (state.seq.uid++), itemId: 'w_sword_f', quality: 'normal', bonus: null };
      state.gear.push(startingGear);
      starter.equip.weapon = startingGear.uid;
      state.members.push(starter);
      state.party = [starter.id];
      state.leaderId = starter.id;
      refresh(state, now);
      return state;
    }

    /* =========================================================
     * 3. 시간 갱신 (모집서 · 상점 · 의뢰 게시판)
     * ========================================================= */
    function refresh(state, now) {
      now = now === undefined ? nowFn() : now;
      var hk = hourKey(now);
      var changed = { recruit: false, shop: false, board: false };
      if (state.recruit.hourKey !== hk) { genRecruit(state, hk, ''); changed.recruit = true; }
      if (state.shop.hourKey !== hk) { genShopRare(state, hk); changed.shop = true; }
      if (state.board.hourKey !== hk) { genBoard(state, hk); changed.board = true; }
      state.lastSeenAt = now;
      return changed;
    }

    function unlockedTier(state) {
      return Math.min(4, 1 + Math.floor(state.counters.completions / 4));
    }

    function genRecruit(state, hk, salt) {
      var r = mulberry32(hashStr('recruit:' + hk + ':' + (salt || '') + ':' + state.seq.member + ':' + state.counters.completions));
      var gradeWeights = [30, 26, 20, 14, 6, 3, 1]; // F E D C B A S
      var names = DATA.names.slice();
      var cands = [];
      var count = 5;
      for (var i = 0; i < count; i++) {
        // 등급
        var total = 0; gradeWeights.forEach(function (w) { total += w; });
        var roll = r() * total, g = 0, acc = 0;
        for (var k = 0; k < gradeWeights.length; k++) { acc += gradeWeights[k]; if (roll < acc) { g = k; break; } }
        var job = RECRUIT_JOBS[Math.floor(r() * RECRUIT_JOBS.length)];
        // 기질: 성격 1 + 신체 1 + (특기 or 약점) 1
        var q1 = pickQuirkByCat(r, 'personality');
        var q2 = pickQuirkByCat(r, 'body');
        var q3 = r() < 0.65 ? pickQuirkByCat(r, 'specialty') : pickQuirkByCat(r, 'weakness');
        var quirks = [q1, q2, q3];
        if (job.id === 'priest' && r() < 0.5) quirks[0] = 'compassion';
        if ((job.role === 'combat') && r() < 0.08) { quirks[1] = 'oneeye'; }
        // 중복 기질 제거
        quirks = quirks.filter(function (q, idx, a) { return a.indexOf(q) === idx; });
        var nm = names.splice(Math.floor(r() * names.length), 1)[0] || ('모험가' + i);
        cands.push({
          id: 'cand_' + hk + '_' + i,
          name: nm,
          jobId: job.id,
          gradeIdx: g,
          quirks: quirks,
          price: GRADES[g].hire,
          art: job.art
        });
      }
      state.recruit = { hourKey: hk, candidates: cands };
    }
    function pickQuirkByCat(r, cat) {
      var pool = DATA.quirks.filter(function (q) { return q.cat === cat && !(q.leaderOnly); });
      return pool[Math.floor(r() * pool.length)].id;
    }

    function genShopRare(state, hk) {
      var r = mulberry32(hashStr('shop:' + hk + ':' + state.counters.completions));
      var pool = DATA.shopRarePool.slice();
      var out = [];
      var n = Math.min(6, pool.length);
      for (var i = 0; i < n; i++) { out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]); }
      state.shop = { hourKey: hk, rare: out };
    }

    function genBoard(state, hk) {
      var r = mulberry32(hashStr('board:' + hk + ':' + state.counters.completions));
      var tier = unlockedTier(state);
      var pool = DATA.quests.filter(function (q) { return q.tier <= tier; });
      var picks = [];
      if (state.counters.completions === 0) {
        // 첫 게시판은 약초 채집 포함 tier1 세 장
        picks = DATA.quests.filter(function (q) { return q.tier === 1; }).map(function (q) { return q.id; });
      } else {
        var tPool = DATA.quests.filter(function (q) { return q.tier === tier; });
        var lower = pool.filter(function (q) { return q.tier < tier; });
        var used = {};
        while (picks.length < 3) {
          var src = (tier > 1 && r() < 0.65) ? tPool : (lower.length ? lower : pool);
          var q = src[Math.floor(r() * src.length)];
          if (!used[q.id]) { used[q.id] = true; picks.push(q.id); }
          if (Object.keys(used).length >= pool.length) break;
        }
      }
      state.board = { hourKey: hk, quests: picks };
    }

    function boardQuests(state) {
      return (state.board.quests || []).map(function (id) { return QST[id]; }).filter(Boolean);
    }

    /* 승급 의뢰서 (누적 완주 횟수 조건을 채운 파티원) */
    function promotionOffers(state) {
      var out = [];
      state.members.forEach(function (m) {
        if (m.gradeIdx >= 6) return;
        var need = DATA.promotionNeed[m.gradeIdx];
        if (need !== null && m.completions >= need) {
          out.push({ memberId: m.id, member: m, fromIdx: m.gradeIdx, toIdx: m.gradeIdx + 1, need: need });
        }
      });
      return out;
    }

    /* =========================================================
     * 4. 영입 · 파티 · 장비 · 배낭
     * ========================================================= */
    function equippedUids(state) {
      var set = {};
      state.members.forEach(function (m) { ['weapon', 'armor', 'accessory'].forEach(function (sl) { if (m.equip && m.equip[sl]) set[m.equip[sl]] = true; }); });
      return set;
    }
    function isEquipped(state, uid) { return !!equippedUids(state)[uid]; }
    function bagSlotsUsed(state) {
      var eq = equippedUids(state);
      var n = 0;
      state.gear.forEach(function (g) { if (!eq[g.uid]) n++; });
      return n + state.bag.length;
    }
    function bagFree(state) { return state.backpackCap - bagSlotsUsed(state); }

    function addToBag(state, itemId, count) {
      count = count || 1;
      var it = ITEM[itemId]; if (!it) return 0;
      var added = 0;
      var stack = null;
      for (var i = 0; i < state.bag.length; i++) if (state.bag[i].itemId === itemId) { stack = state.bag[i]; break; }
      if (stack) { stack.count += count; return count; }
      if (bagFree(state) <= 0) return 0;
      state.bag.push({ itemId: itemId, count: count });
      return count;
    }
    function removeFromBag(state, itemId, count) {
      count = count || 1;
      for (var i = 0; i < state.bag.length; i++) {
        if (state.bag[i].itemId === itemId) {
          if (state.bag[i].count < count) return false;
          state.bag[i].count -= count;
          if (state.bag[i].count <= 0) state.bag.splice(i, 1);
          return true;
        }
      }
      return false;
    }
    function bagCount(state, itemId) {
      for (var i = 0; i < state.bag.length; i++) if (state.bag[i].itemId === itemId) return state.bag[i].count;
      return 0;
    }
    function addGear(state, itemId, extra) {
      if (bagFree(state) <= 0) return null;
      var g = { uid: 'g' + (state.seq.uid++), itemId: itemId, quality: 'normal', bonus: null };
      if (extra) { if (extra.quality) g.quality = extra.quality; if (extra.bonus) g.bonus = extra.bonus; }
      state.gear.push(g);
      return g;
    }

    function hire(state, candId, now) {
      refresh(state, now);
      var idx = -1;
      state.recruit.candidates.forEach(function (c, i) { if (c.id === candId) idx = i; });
      if (idx < 0) return { ok: false, msg: '이미 사라진 모집서입니다.' };
      var c = state.recruit.candidates[idx];
      if (state.gold < c.price) return { ok: false, msg: '골드가 부족합니다. (필요 ' + c.price + 'G)' };
      if (state.members.length >= 30) return { ok: false, msg: '파티원이 너무 많습니다.' };
      state.gold -= c.price;
      var m = makeMember(state, { name: c.name, jobId: c.jobId, gradeIdx: c.gradeIdx, quirks: c.quirks }, now);
      state.members.push(m);
      state.recruit.candidates.splice(idx, 1);
      if (state.party.length < PARTY_MAX) {
        state.party.push(m.id);
        if (!state.leaderId) state.leaderId = m.id;
      }
      return { ok: true, member: m, msg: c.name + ' (' + JOB[c.jobId].name + ' ' + GRADES[c.gradeIdx].id + '급)을 고용했습니다!' };
    }

    function refreshRecruit(state, now) {
      if (state.gold < DATA.recruitCostRefresh) return { ok: false, msg: '골드가 부족합니다.' };
      state.gold -= DATA.recruitCostRefresh;
      genRecruit(state, hourKey(now), 'manual' + now + '_' + (state.seq.member) + '_' + (nowFn() % 997));
      return { ok: true };
    }

    function setParty(state, ids) {
      var seen = {};
      var out = [];
      ids.forEach(function (id) {
        if (out.length >= PARTY_MAX || seen[id]) return;
        if (findMember(state, id)) { seen[id] = true; out.push(id); }
      });
      state.party = out;
      if (!seen[state.leaderId]) state.leaderId = out[0] || null;
      return out;
    }
    function toggleParty(state, id) {
      var i = state.party.indexOf(id);
      if (i >= 0) {
        if (state.party.length <= 1) return { ok: false, msg: '파티에는 최소 1명이 필요합니다.' };
        state.party.splice(i, 1);
        if (state.leaderId === id) state.leaderId = state.party[0];
        return { ok: true };
      }
      if (state.party.length >= PARTY_MAX) return { ok: false, msg: '파티는 최대 4명입니다.' };
      if (!findMember(state, id)) return { ok: false, msg: '없는 파티원입니다.' };
      state.party.push(id);
      if (!state.leaderId) state.leaderId = id;
      return { ok: true };
    }
    function setLeader(state, id) {
      if (state.party.indexOf(id) < 0) return { ok: false, msg: '파티에 없는 파티원입니다.' };
      state.leaderId = id;
      return { ok: true };
    }

    function equip(state, memberId, uid) {
      var m = findMember(state, memberId); var g = findGear(state, uid);
      if (!m || !g) return { ok: false, msg: '대상이 없습니다.' };
      var it = ITEM[g.itemId];
      var slot = it.kind; // weapon / armor / accessory
      if (['weapon', 'armor', 'accessory'].indexOf(slot) < 0) return { ok: false, msg: '장비가 아닙니다.' };
      m.equip[slot] = g.uid;
      return { ok: true };
    }
    function unequip(state, memberId, slot) {
      var m = findMember(state, memberId);
      if (!m) return { ok: false };
      m.equip[slot] = null;
      return { ok: true };
    }
    function assignConsumable(state, memberId, slotIdx, itemId) {
      var m = findMember(state, memberId);
      if (!m) return { ok: false, msg: '파티원이 없습니다.' };
      var it = ITEM[itemId];
      if (!it || it.kind !== 'consumable') return { ok: false, msg: '소모품만 넣을 수 있습니다.' };
      if (slotIdx < 0 || slotIdx >= memberSlots(m)) return { ok: false, msg: '슬롯 범위를 벗어났습니다.' };
      if (bagCount(state, itemId) <= 0) return { ok: false, msg: '공용 배낭에 없습니다.' };
      removeFromBag(state, itemId, 1);
      if (m.consumables[slotIdx]) addToBag(state, m.consumables[slotIdx], 1);
      m.consumables[slotIdx] = itemId;
      return { ok: true };
    }
    function unassignConsumable(state, memberId, slotIdx) {
      var m = findMember(state, memberId);
      if (!m || !m.consumables[slotIdx]) return { ok: false };
      var id = m.consumables[slotIdx];
      m.consumables[slotIdx] = null;
      if (addToBag(state, id, 1) === 0) { m.consumables[slotIdx] = id; return { ok: false, msg: '배낭이 가득 찼습니다.' }; }
      return { ok: true };
    }

    /* =========================================================
     * 5. 상점 · 제작소 · 분해
     * ========================================================= */
    function shopList(state) {
      return {
        always: DATA.shopAlways.map(function (id) { return ITEM[id]; }).filter(Boolean),
        rare: (state.shop.rare || []).map(function (id) { return ITEM[id]; }).filter(Boolean)
      };
    }
    function isShopAvailable(state, itemId) {
      return DATA.shopAlways.indexOf(itemId) >= 0 || (state.shop.rare || []).indexOf(itemId) >= 0;
    }
    function buy(state, itemId, now) {
      refresh(state, now);
      var it = ITEM[itemId];
      if (!it || !isShopAvailable(state, itemId)) return { ok: false, msg: '지금은 판매하지 않는 물건입니다.' };
      if (state.gold < it.price) return { ok: false, msg: '골드가 부족합니다.' };
      var kind = it.kind;
      if (kind === 'weapon' || kind === 'armor' || kind === 'accessory') {
        if (bagFree(state) <= 0) return { ok: false, msg: '배낭이 가득 찼습니다.' };
        state.gold -= it.price;
        var g = addGear(state, itemId);
        return { ok: true, gear: g, msg: it.name + '을(를) 구입했습니다.' };
      }
      // 소모품 · 재료: 기존 스택이 있으면 칸을 더 쓰지 않음
      var hasStack = bagCount(state, itemId) > 0;
      if (!hasStack && bagFree(state) <= 0) return { ok: false, msg: '배낭이 가득 찼습니다.' };
      state.gold -= it.price;
      addToBag(state, itemId, 1);
      return { ok: true, msg: it.name + '을(를) 구입했습니다.' };
    }
    // 판매 = 골드 회수 전용 (장비 · 재료 · 소모품 모두 골드로만 환급)
    function sellGear(state, uid) {
      if (isEquipped(state, uid)) return { ok: false, msg: '장착 중인 장비는 팔 수 없습니다. 먼저 해제하세요.' };
      for (var i = 0; i < state.gear.length; i++) {
        if (state.gear[i].uid === uid) {
          var g = state.gear[i]; var it = ITEM[g.itemId];
          var price = it.sell + (g.quality === 'superior' ? Math.round(it.sell * 0.3) : 0);
          state.gear.splice(i, 1);
          state.gold += price;
          return { ok: true, gold: price, msg: it.name + '을(를) 팔아 ' + price + 'G를 얻었습니다.' };
        }
      }
      return { ok: false, msg: '장비를 찾을 수 없습니다.' };
    }
    function sellBagItem(state, itemId, count) {
      count = Math.min(count || 1, bagCount(state, itemId));
      if (count <= 0) return { ok: false, msg: '팔 물건이 없습니다.' };
      var it = ITEM[itemId];
      removeFromBag(state, itemId, count);
      var gold = it.sell * count;
      state.gold += gold;
      return { ok: true, gold: gold, msg: it.name + ' ×' + count + '을(를) 팔아 ' + gold + 'G를 얻었습니다.' };
    }

    function specialistFor(state, recipe) {
      var want = recipe.kind === 'smith' ? 'blacksmith' : 'alchemist';
      var best = null;
      state.members.forEach(function (m) {
        if (m.jobId === want && (!best || m.gradeIdx > best.gradeIdx)) best = m;
      });
      return best;
    }
    function craftCost(state, recipe) {
      var sp = specialistFor(state, recipe);
      var disc = sp ? DATA.craftDiscount[sp.gradeIdx] : 0;
      var gold = Math.ceil(recipe.gold * (1 - disc / 100));
      var great = sp ? DATA.greatSuccessChance[sp.gradeIdx] : 3;
      return { gold: gold, discount: disc, greatChance: great, specialist: sp };
    }
    function canCraft(state, recipe, cost) {
      if (state.gold < cost.gold) return { ok: false, msg: '골드가 부족합니다. (필요 ' + cost.gold + 'G)' };
      for (var mid in recipe.mats) {
        if (bagCount(state, mid) < recipe.mats[mid]) return { ok: false, msg: ITEM[mid].name + '이(가) 부족합니다.' };
      }
      if (recipe.qty > 1 || ITEM[recipe.out].kind !== 'consumable') {
        var outItem = ITEM[recipe.out];
        if (outItem.kind === 'weapon' || outItem.kind === 'armor' || outItem.kind === 'accessory') {
          if (bagFree(state) <= 0) return { ok: false, msg: '배낭이 가득 찼습니다.' };
        } else if (bagCount(state, recipe.out) <= 0 && bagFree(state) <= 0) return { ok: false, msg: '배낭이 가득 찼습니다.' };
      }
      return { ok: true };
    }
    // 제작 100% 성공. 대성공[상급] 시 종류에 맞는 랜덤 부가 옵션 1종.
    function craft(state, recipeId) {
      var recipe = null;
      DATA.recipes.forEach(function (r) { if (r.id === recipeId) recipe = r; });
      if (!recipe) return { ok: false, msg: '없는 제작서입니다.' };
      var cost = craftCost(state, recipe);
      var chk = canCraft(state, recipe, cost);
      if (!chk.ok) return chk;
      state.gold -= cost.gold;
      for (var mid in recipe.mats) removeFromBag(state, mid, recipe.mats[mid]);
      var out = ITEM[recipe.out];
      var isEquip = ['weapon', 'armor', 'accessory'].indexOf(out.kind) >= 0;
      var great = false, bonus = null;
      if (isEquip) {
        great = rnd() * 100 < cost.greatChance;
        var extra = null;
        if (great) {
          var pool = DATA.craftBonusPool[out.kind];
          bonus = pool[Math.floor(rnd() * pool.length)];
          extra = { quality: 'superior', bonus: { key: bonus.key, label: bonus.label, value: bonus.value } };
        }
        var g = addGear(state, recipe.out, extra);
        return { ok: true, great: great, bonus: bonus, gear: g, goldCost: cost.gold, discount: cost.discount, msg: out.name + (great ? ' [상급] 제작 대성공! ' + bonus.label : ' 제작 완료') };
      }
      addToBag(state, recipe.out, recipe.qty);
      return { ok: true, great: false, goldCost: cost.gold, discount: cost.discount, msg: out.name + ' ×' + recipe.qty + ' 제작 완료' };
    }
    // 분해 = 제작 재료 소량 회수 전용 (골드 환급 없음)
    function disassemble(state, uid) {
      if (isEquipped(state, uid)) return { ok: false, msg: '장착 중인 장비는 분해할 수 없습니다. 먼저 해제하세요.' };
      for (var i = 0; i < state.gear.length; i++) {
        if (state.gear[i].uid !== uid) continue;
        var g = state.gear[i]; var it = ITEM[g.itemId];
        if (['weapon', 'armor', 'accessory'].indexOf(it.kind) < 0) return { ok: false, msg: '분해할 수 없는 물건입니다.' };
        state.gear.splice(i, 1);
        var recovered = {};
        DATA.recipes.forEach(function (r) {
          if (r.out !== it.id) return;
          for (var mid in r.mats) { var q = Math.floor(r.mats[mid] / 2); if (q < 1) q = 1; recovered[mid] = (recovered[mid] || 0) + q; }
        });
        if (Object.keys(recovered).length === 0) {
          if (it.kind === 'weapon') recovered.m_ore = 1;
          else if (it.kind === 'armor') recovered.m_cloth = 1;
          else recovered.m_cloth = 1;
        }
        var got = {};
        for (var mid2 in recovered) {
          var added = addToBag(state, mid2, recovered[mid2]);
          if (added > 0) got[mid2] = added;
        }
        return { ok: true, recovered: got, msg: it.name + '을(를) 분해해 재료를 조금 회수했습니다.' };
      }
      return { ok: false, msg: '장비를 찾을 수 없습니다.' };
    }
    function upgradeBackpack(state) {
      if (state.backpackUpgraded) return { ok: false, msg: '이미 최대로 확장했습니다.' };
      var cost = 500;
      if (state.gold < cost) return { ok: false, msg: '골드가 부족합니다. (필요 ' + cost + 'G)' };
      state.gold -= cost;
      state.backpackUpgraded = true;
      state.backpackCap = 30;
      return { ok: true, msg: '공용 배낭이 30칸으로 확장되었습니다.' };
    }

    /* =========================================================
     * 6. 탐험 시작 — 노드 생성
     * ========================================================= */
    var TRAVEL_LINES = {
      field: ['바람에 풀이 물결친다. 발밑에서 흙냄새가 났다.', '햇살이 등을 따뜻하게 덮었다.', '새소리가 들리는 언덕길을 걸었다.', '낮은 돌담을 따라 길을 이었다.'],
      indoor: ['먼지 냄새가 코끝을 스쳤다. 삐걱이는 마루를 조심히 밟았다.', '어둠 속에서 횃불이 흔들렸다.', '쌓인 궤짝 사이로 좁은 길이 이어졌다.', '천장에서 무언가 부스럭거리는 소리가 났다.'],
      forest: ['나뭇잎 사이로 햇살이 점점이 떨어졌다.', '젖은 흙과 이끼 냄새가 났다.', '멀리서 짐승의 울음소리가 들렸다.', '덤불을 헤치고 좁은 숲길을 걸었다.'],
      camp: ['모닥불 연기가 코끝을 찔렀다.', '풀숲에 숨어 야영지 외곽을 살폈다.', '멀리서 고블린들의 웃음소리가 들렸다.', '짐수레가 쓰러진 길을 지났다.'],
      swamp: ['독안개가 발목을 감쌌다.', '보글거리는 늪의 숨소리가 들렸다.', '이끼 낀 나무다리를 조심히 건넜다.', '안개 너머로 초록빛 물결이 번쩍였다.'],
      mine: ['갱도 벽에 박힌 등불이 흔들렸다.', '발밑에서 자갈이 부서지는 소리가 났다.', '무너진 목재 사이로 길이 이어졌다.', '깊은 곳에서 금속이 부딪히는 소리가 들렸다.'],
      library: ['먼지 쌓인 책등이 끝없이 이어졌다.', '낡은 종이 냄새가 진하게 났다.', '촛불이 저절로 흔들렸다.', '서가 사이로 희미한 속삭임이 스쳤다.'],
      tomb: ['차가운 석관이 길을 지켰다.', '발소리가 동굴 전체에 울렸다.', '촛농 냄새와 흙 냄새가 섞였다.', '멀리서 뼈가 부딪히는 소리가 났다.'],
      ruins: ['공중에 뜬 돌조각 사이로 푸른 균열이 번쩍였다.', '발끝에서 오래된 룬이 희미하게 빛났다.', '아무것도 없는 공간에서 발소리만 울렸다.', '기계 장치가 낮게 돌아가는 소리가 들렸다.']
    };

    var INVESTIGATE_TAGS = ['decode', 'ancient', 'library', 'curse', 'rune', 'device', 'lock', 'chest', 'shrine', 'investigate', 'trap'];
    function eventHasInvestigate(eventId) {
      var ev = EV[eventId]; if (!ev) return false;
      return ev.options.some(function (o) { return (o.tags || []).some(function (t) { return INVESTIGATE_TAGS.indexOf(t) >= 0; }); });
    }
    function eventHasGather(eventId) {
      var ev = EV[eventId]; if (!ev) return false;
      return ev.options.some(function (o) { return (o.tags || []).some(function (t) { return t === 'gather' || t === 'herb'; }); });
    }

    function buildNodes(state, exp, quest, dungeon) {
      var nodes = [];
      var contents = [];
      var N = dungeon.segments;
      var eff = partyEffects(state);
      var combatCount = Math.max(2, Math.round(N * 0.55));
      if (eff.lureWhistle) combatCount += 1;
      for (var i = 0; i < combatCount; i++) {
        if (dungeon.strong.length && i > 0 && rnd() < 0.28) contents.push({ kind: 'strong', mid: pickOne(dungeon.strong) });
        else contents.push({ kind: 'combat', mid: pickOne(dungeon.monsters) });
      }
      var eventCount = dungeon.tier === 1 ? 2 : dungeon.tier === 2 ? 3 : dungeon.tier === 3 ? 4 : 5;
      var evPool = dungeon.events.slice();
      if (eff.runeCompass) evPool.push('e_library');
      if (eff.cipherRing) evPool.push('e_dark');
      if (eff.keyBundle) evPool.push('e_lockbox');
      // 목표 유형에 맞는 사건을 최소 필요 횟수만큼 보장
      var evList = [];
      var need = Math.min(quest.objective.count + 1, eventCount);
      if (quest.objective.type === 'gather') {
        for (var g = 0; g < need; g++) evList.push((dungeon.tier >= 3 && rnd() < 0.5) ? 'e_swamp' : 'e_herb');
      } else if (quest.objective.type === 'investigate') {
        var invPool = [];
        for (var pi = 0; pi < evPool.length; pi++) if (eventHasInvestigate(evPool[pi]) && invPool.indexOf(evPool[pi]) < 0) invPool.push(evPool[pi]);
        if (dungeon.tier >= 3 && invPool.indexOf('e_library') < 0) invPool.push('e_library');
        if (!invPool.length) invPool.push('e_lockbox');
        for (var iv = 0; iv < need; iv++) evList.push(invPool[iv % invPool.length]);
      }
      for (var j = evList.length; j < eventCount; j++) {
        var tryEv = pickOne(evPool);
        evList.push(tryEv);
      }
      evList.forEach(function (eid) { contents.push({ kind: 'event', eventId: eid }); });
      var chestCount = 1 + Math.floor(dungeon.tier / 2); // 1, 2, 2, 3
      for (var c = 0; c < chestCount; c++) contents.push({ kind: 'chest' });
      // v1.3.0 제3자(방관자) 개입 — 갈림길 · 야영 · 비밀문 확정 선택 노드 (입문 1개, 중급 이상 2개)
      var crCount = dungeon.tier >= 3 ? 2 : 1;
      var crPool = shuffle(['cr_route', 'cr_camp', 'cr_secret']);
      for (var ci = 0; ci < crCount; ci++) contents.push({ kind: 'crossroad', cid: crPool[ci % crPool.length] });
      // v1.3.0 희귀 조우 — 보물더미 비밀방 (드래곤: 유적 심층에서 원정당 낮은 확률로 사건 노드에 추가)
      DATA.rareEncounterList.forEach(function (rc) {
        if (rc && rc.secretRoom && rc.dungeonId === dungeon.id && rnd() < rc.secretRoom.chance) {
          contents.push({ kind: 'dragon', source: 'lair', mid: rc.mid });
        }
      });
      var hasBoss = (quest.objective.type === 'clear' || quest.objective.type === 'subdue') ? true : (rnd() < dungeon.bossChance);
      if (hasBoss) contents.push({ kind: 'boss', bossId: dungeon.boss });
      shuffle(contents);
      var total = Math.max(N, contents.length);
      for (var k = 0; k < total; k++) {
        var lines = TRAVEL_LINES[dungeon.theme] || TRAVEL_LINES.field;
        nodes.push({ kind: 'travel', dur: dungeon.segTime, text: lines[k % lines.length] });
        if (contents[k]) nodes.push(contents[k]);
      }
      return nodes;
    }

    function snapshotMember(state, m) {
      var eff = effectiveStats(state, m);
      var job = JOB[m.jobId];
      return {
        id: m.id, name: m.name, jobId: m.jobId, jobName: job.name, art: job.art, role: job.role,
        gradeIdx: m.gradeIdx, quirks: (m.quirks || []).slice(), tags: (job.tags || []).slice(),
        stats: eff.stats, maxHp: eff.stats.hp, hp: eff.stats.hp, block: eff.block, element: eff.element,
        mods: eff.mods, flags: eff.flags, escape: !!job.escape,
        weaponSub: (equipItemOf(state, m, 'weapon') ? equipItemOf(state, m, 'weapon').item.sub : job.weapon) || job.weapon,
        down: false, status: { poison: 0, bleed: 0, dread: 0 }, bubble: null,
        healLastRound: 0
      };
    }

    function usableParty(state) {
      var ms = partyMembers(state);
      return ms.filter(function (m) { return JOB[m.jobId]; });
    }

    function startExpedition(state, quest, now) {
      now = now === undefined ? nowFn() : now;
      var party = usableParty(state);
      if (party.length === 0) return { ok: false, msg: '파티를 먼저 편성해 주세요.' };
      var dungeon = DUN[quest.dungeonId];
      if (!dungeon) return { ok: false, msg: '알 수 없는 던전입니다.' };
      if (quest.type === '승급') {
        var pm = findMember(state, quest.promotion.memberId);
        if (!pm || state.party.indexOf(pm.id) < 0) return { ok: false, msg: '승급 대상 파티원을 파티에 편성해야 합니다.' };
      }
      var exp = {
        quest: clone(quest),
        dungeonId: dungeon.id,
        nodes: [],
        idx: 0,
        phase: 'move',
        nextAt: now,
        nextRoundAt: null,
        pending: null, pendingAt: null,
        battle: null,
        members: party.map(function (m) { return snapshotMember(state, m); }),
        loot: { gold: 0, items: [] },
        objective: { type: quest.objective.type, count: quest.objective.count, target: quest.objective.target || null, label: quest.objective.label, progress: 0, done: false },
        log: [],
        startedAt: now,
        clock: now,
        bossDefeated: false,
        hasBoss: false,
        wandererLibrary: null,
        weaponUse: { sword: 0, mace: 0, shield: 0, spear: 0, dagger: 0 },
        luckyUsed: {},
        round: 0,
        skipTravel: 0,
        extraDelay: 0,
        _auto: false
      };
      exp.nodes = buildNodes(state, exp, quest, dungeon);
      exp.nodes.forEach(function (n) { if (n.kind === 'boss') exp.hasBoss = true; });
      state.expedition = exp;
      state.counters.expeditions++;
      party.forEach(function (m) { m.expeditions++; });
      pushLog(exp, '「' + quest.title + '」 — ' + dungeon.name + '으로 발걸음을 옮겼다.', 'story', now, false);
      pushLog(exp, '목표: ' + quest.objective.label + (quest.objective.count > 1 ? ' ×' + quest.objective.count : ''), 'system', now, false);
      enterNode(state, exp, now);
      return { ok: true, expedition: exp };
    }

    function acceptQuest(state, questId, now) {
      now = now === undefined ? nowFn() : now;
      refresh(state, now);
      var q = QST[questId];
      if (!q) return { ok: false, msg: '없는 의뢰서입니다.' };
      if (state.board.quests.indexOf(questId) < 0) return { ok: false, msg: '게시판에 없는 의뢰서입니다.' };
      return startExpedition(state, q, now);
    }

    function acceptPromotion(state, memberId, routeId, now) {
      now = now === undefined ? nowFn() : now;
      var m = findMember(state, memberId);
      if (!m) return { ok: false, msg: '파티원이 없습니다.' };
      var need = DATA.promotionNeed[m.gradeIdx];
      if (need === null || m.completions < need) return { ok: false, msg: '승급 조건(누적 완주 ' + need + '회)을 아직 채우지 못했습니다.' };
      if (state.party.indexOf(m.id) < 0) return { ok: false, msg: '승급 대상 파티원을 파티에 편성해야 합니다.' };
      var route = DATA.promoRoutes[routeId];
      if (!route) return { ok: false, msg: '없는 승급 루트입니다.' };
      var dIdx = Math.min(DATA.promoDungeon.length - 1, m.gradeIdx);
      var dg = DUN[DATA.promoDungeon[dIdx]];
      var goldByTier = { 1: [50, 120], 2: [200, 450], 3: [600, 1200], 4: [1800, 2600] };
      var goal = clone(route.objective);
      if (routeId === 'subdue') goal.target = null; // 지정 강적/보스 아무거나
      var quest = {
        id: 'promo_' + m.id + '_' + routeId,
        title: '승급 의뢰서 — ' + m.name + ' (' + GRADES[m.gradeIdx].id + '→' + GRADES[m.gradeIdx + 1].id + ') ' + route.name,
        dungeonId: dg.id, type: '승급', tier: dg.tier, risk: dg.tier,
        desc: route.desc + ' (핵심 목표만 달성하고 귀환해도 승급 인정)',
        hint: '승급전 · ' + route.name,
        objective: goal,
        rewardText: '승급 (' + GRADES[m.gradeIdx].id + ' → ' + GRADES[m.gradeIdx + 1].id + ') + 골드',
        gold: goldByTier[dg.tier],
        promotion: { memberId: m.id, fromIdx: m.gradeIdx, toIdx: m.gradeIdx + 1, route: routeId }
      };
      return startExpedition(state, quest, now);
    }

    /* =========================================================
     * 7. 로그 · 말풍선 · 목표
     * ========================================================= */
    function pushLog(exp, text, kind, t, auto, highlight) {
      exp.log.push({ t: t, text: text, kind: kind || 'story', auto: !!auto, highlight: highlight === undefined ? (['combat', 'boss', 'quirk', 'loot', 'event'].indexOf(kind) >= 0) : highlight });
      if (exp.log.length > 600) exp.log.splice(0, exp.log.length - 600);
    }
    function setBubble(exp, memberId, text, t) {
      for (var i = 0; i < exp.members.length; i++) if (exp.members[i].id === memberId && !exp.members[i].down) { exp.members[i].bubble = { text: text, until: t + BUBBLE_MS }; return; }
    }
    function bubbleRandom(exp, member, key, t) {
      var arr = DATA.speech[key]; if (!arr || !arr.length) return;
      setBubble(exp, member.id, pickOne(arr), t);
    }
    function addLootItem(exp, itemId, count, t, auto) {
      count = count || 1;
      var found = false;
      exp.loot.items.forEach(function (x) { if (x.itemId === itemId) { x.count += count; found = true; } });
      if (!found) exp.loot.items.push({ itemId: itemId, count: count });
      pushLog(exp, ITEM[itemId].name + ' ×' + count + ' 획득', 'loot', t, auto);
    }
    function progressObjective(state, exp, amount, source, t) {
      if (exp.objective.done) return;
      if (exp.objective.type === 'subdue' || exp.objective.type === 'clear') return;
      exp.objective.progress += amount;
      if (exp.objective.progress >= exp.objective.count) {
        exp.objective.done = true;
        pushLog(exp, '★ 핵심 목표 달성 — ' + exp.objective.label + '. 이제 귀환해도 100% 보상과 완주 인정을 받는다!', 'boss', t, exp._auto, true);
      }
    }

    /* =========================================================
     * 8. 노드 진입
     * ========================================================= */
    function enterNode(state, exp, clock) {
      exp.clock = clock;
      exp.nodeStartedAt = clock;
      var node = exp.nodes[exp.idx];
      if (!node) { endOfNodes(state, exp, clock); return; }
      var dungeon = DUN[exp.dungeonId];
      if (node.kind === 'travel') {
        exp.phase = 'move';
        var dur = node.dur || 0;
        if (exp.skipTravel > 0) {
          exp.skipTravel--;
          dur = 0;
          pushLog(exp, '🏃 강행군 — 지름길로 이동 1구간을 건너뛴다.', 'story', clock, exp._auto, false);
        }
        if (exp.extraDelay > 0) {
          dur += exp.extraDelay;
          pushLog(exp, '🔥 야영의 여운으로 출발이 조금 늦어졌다. (+' + Math.round(exp.extraDelay / 1000) + '초)', 'story', clock, exp._auto, false);
          exp.extraDelay = 0;
        }
        exp.nextAt = clock + dur;
        pushLog(exp, node.text, 'story', clock, exp._auto, false);
        // 민감한 청각 힌트
        if (exp.members.some(function (m) { return !m.down && m.flags.keenhearing; }) && rnd() < 0.6) {
          var h = pickOne(DATA.speech.hearing);
          pushLog(exp, '👂 ' + h, 'story', clock, exp._auto, false);
          var km = exp.members.filter(function (m) { return !m.down && m.flags.keenhearing; })[0];
          if (km) setBubble(exp, km.id, h, clock);
        }
        // 빠른 회복
        exp.members.forEach(function (m) {
          if (!m.down && m.flags.fastheal) { m.hp = Math.min(m.maxHp, m.hp + Math.ceil(m.maxHp * 0.03)); }
        });
        return;
      }
      if (node.kind === 'combat' || node.kind === 'strong') {
        if (tryRareEncounter(state, exp, node, clock, dungeon)) return;
        startBattle(state, exp, node, clock, {});
        return;
      }
      if (node.kind === 'crossroad') {
        exp.pending = buildCrossroadPending(state, exp, node, clock);
        exp.pendingAt = clock;
        exp.phase = 'choice';
        pushLog(exp, '🧿 【' + exp.pending.title + '】 ' + exp.pending.desc, 'event', clock, exp._auto, true);
        return;
      }
      if (node.kind === 'dragon') {
        exp.pending = buildDragonPending(state, exp, node.mid || (RARE.dragon && RARE.dragon.mid) || 'm_dragon', node.source || 'ruin', clock);
        exp.pendingAt = clock;
        exp.phase = 'choice';
        pushLog(exp, '☠️ ' + exp.pending.title + ' — ' + exp.pending.desc, 'boss', clock, exp._auto, true);
        return;
      }
      if (node.kind === 'event') {
        var ev = EV[node.eventId];
        exp.pending = buildEventPending(state, exp, ev);
        exp.pendingAt = clock;
        exp.phase = 'choice';
        pushLog(exp, '【' + ev.title + '】 ' + ev.desc, 'event', clock, exp._auto, true);
        return;
      }
      if (node.kind === 'chest') {
        enterChestNode(state, exp, node, clock, dungeon);
        return;
      }
      if (node.kind === 'boss') {
        var bm = MON[node.bossId];
        exp.pending = buildBossPending(state, exp, bm);
        exp.pendingAt = clock;
        exp.phase = 'choice';
        pushLog(exp, '☠️ 보스 【' + bm.name + '】이(가) 앞길을 막아섰다!', 'boss', clock, exp._auto, true);
        return;
      }
    }

    function buildEventPending(state, exp, ev) {
      var eff = partyEffects(state);
      var opts = ev.options.filter(function (o) { return !o.requires || eff[o.requires]; }).map(function (o) {
        var avail = o.access && eff[o.access];
        return { id: o.id, label: o.label, stat: o.stat, tags: o.tags || [], dc: o.dc, access: o.access || null, accessText: o.accessText || null, available: !!avail, accessOk: !!avail };
      });
      return { kind: 'event', eventId: ev.id, title: ev.title, desc: ev.desc, options: opts };
    }
    function buildBossPending(state, exp, bm) {
      return {
        kind: 'boss', bossId: bm.id, title: bm.name, desc: bm.name + '이(가) 위압적인 기세로 다가온다. 어떻게 맞설까?',
        options: [
          { id: 'guard', label: '방패로 버틴다 (방어 · 체력 d20)', stat: 'endurance', tags: ['defend', 'guard', 'force'], dc: 12, available: true, accessOk: false },
          { id: 'weak', label: '약점을 노린다 (회피 · 행동력 d20)', stat: 'agility', tags: ['crit', 'hit', 'duel', 'fight'], dc: 12, available: true, accessOk: false },
          { id: 'flee', label: '도주를 시도한다', stat: 'eva', tags: ['evade'], dc: 11, available: true, accessOk: false, flee: true }
        ]
      };
    }

    /* --- v1.3.0 제3자(방관자) 확정 선택 갈림길 --- */
    function buildCrossroadPending(state, exp, node, clock) {
      var cr = CR[node.cid] || DATA.crossroads[0];
      var wait = BYST.autoWaitMs || 12000;
      var opts = cr.options.map(function (o) {
        return { id: o.id, label: o.label, stat: 'none', tags: (o.tags || []).slice(), dc: 0, available: true, auto: !!o.auto, desc: o.desc || '' };
      });
      return { kind: 'crossroad', cid: cr.id, icon: cr.icon || '🧿', title: cr.icon + ' ' + cr.title, desc: cr.desc, options: opts, autoAt: clock + wait, autoWait: wait };
    }

    /* --- v1.3.0 희귀 조우: 고대 드래곤 (전투 / 공물 / 도주) --- */
    function dragonTributeCost(exp) {
      var rc = RARE.dragon || { tributeGold: 120 };
      var paidGold = Math.min(exp.loot.gold || 0, rc.tributeGold || 120);
      var item = (exp.loot.items && exp.loot.items.length) ? exp.loot.items[0] : null;
      return { gold: paidGold, item: item, full: paidGold >= (rc.tributeGold || 120) };
    }
    function buildDragonPending(state, exp, mid, source, clock) {
      var bm = MON[mid] || MON.m_dragon;
      var rule = DATA.dragonRule || { fightDc: 12, tributeDc: 10, fleeDc: 11 };
      var rc = RARE.dragon || { tributeGold: 120 };
      var wait = BYST.dragonWaitMs || 15000;
      var title = source === 'lair' ? '보물더미 비밀방 — ' + bm.name : '재해급 조우 — ' + bm.name;
      var desc = source === 'lair'
        ? '무너진 벽 뒤, 금화와 보석이 산처럼 쌓인 비밀방. 그 위에 ' + bm.name + '이(가) 몸을 감고 누워 이쪽을 노려본다. 보물에 대한 집착이 눈빛에 가득하다.'
        : '무너진 제단 아래 금화 더미 위에 ' + bm.name + '이(가) 몸을 말고 있다. 발소리에 눈을 번뜩이며 고개를 든다.';
      return {
        kind: 'dragon', mid: mid, art: bm.art, source: source, title: title, desc: desc,
        autoAt: clock + wait, autoWait: wait,
        options: [
          { id: 'fight', label: '⚔️ 전투 — 정면에서 맞선다', stat: 'morale', tags: ['fight', 'duel'], dc: rule.fightDc, available: true, desc: 'd20 판정 성공 시 선제 이점' },
          { id: 'tribute', label: '💰 공물을 바친다 (골드 ' + (rc.tributeGold || 120) + 'G + 전리품 1개)', stat: 'charm', tags: ['negotiate', 'merchant'], dc: rule.tributeDc, available: true, desc: 'd20 판정 성공 시 전투 없이 통과 · 대성공 시 전설 재료' },
          { id: 'flee', label: '🏃 도주한다', stat: 'eva', tags: ['evade', 'scout'], dc: rule.fleeDc, available: true, desc: 'd20 판정 실패 시 화염 브레스 + 전투' }
        ]
      };
    }
    function tryRareEncounter(state, exp, node, clock, dungeon) {
      var list = DATA.rareEncounterList || [];
      for (var i = 0; i < list.length; i++) {
        var rc = list[i];
        if (!rc || rc.dungeonId !== dungeon.id || !rc.chance) continue;
        if (rc.id === 'dragon') {
          if (rnd() < rc.chance) {
            exp.pending = buildDragonPending(state, exp, rc.mid, 'ruin', clock);
            exp.pendingAt = clock;
            exp.phase = 'choice';
            pushLog(exp, '☠️ 재해급 조우! 【' + rc.name + '】이(가) 앞길을 막았다. (희귀 조우 ' + (rc.chance * 100).toFixed(1) + '%)', 'boss', clock, exp._auto, true);
            return true;
          }
        } else if (rnd() < rc.chance) {
          var bm = MON[rc.mid];
          pushLog(exp, '⚠️ 희귀 조우! 【' + bm.name + '】이(가) 모습을 드러냈다. (' + rc.rank + ' · ' + (rc.chance * 100).toFixed(0) + '%)', 'boss', clock, exp._auto, true);
          startBattle(state, exp, { kind: 'strong', mid: rc.mid }, clock, { rare: rc.id, solo: true });
          return true;
        }
      }
      return false;
    }

    function enterChestNode(state, exp, node, clock, dungeon) {
      if (dungeon.tier < 3) {
        // E·F 등급 던전: 미믹 미등장. 조용히 상자를 연다.
        var gold = rInt(8, 18) + dungeon.tier * 6;
        exp.loot.gold += gold;
        var mat = pickOne(dungeon.materials);
        addLootItem(exp, mat, 1, clock, exp._auto);
        pushLog(exp, '보물 상자를 열었다. ' + gold + 'G와 ' + ITEM[mat].name + '을(를) 챙겼다.', 'loot', clock, exp._auto);
        if (rnd() < 0.18) {
          var drop = pickOne(dungeon.loot);
          exp.loot.items.push({ itemId: drop, count: 1, gear: true });
          pushLog(exp, '상자 속에서 장비를 발견했다: ' + ITEM[drop].name + '!', 'loot', clock, exp._auto);
        }
        afterChoiceContinue(state, exp, clock);
        return;
      }
      // 중급(D급) 이상: 미믹 기믹 3선택지
      var mimic = rnd() < 0.40;
      exp.pending = {
        kind: 'mimic', title: '보물 상자', desc: '먼지 쌓인 보물 상자가 놓여 있다. 뭔가 묘하게 숨 쉬는 것 같기도 하다...',
        mimic: mimic, opened: false,
        options: [
          { id: 'analyze', label: '① 분석한다 (판단력 체크로 기습 방지)', stat: 'judgment', tags: ['trap', 'chest', 'lock', 'scout'], dc: 12, available: true },
          { id: 'open', label: '② 바로 연다', stat: 'none', tags: ['chest'], dc: 0, available: true },
          { id: 'attack', label: '③ 상자를 선제 공격한다', stat: 'none', tags: ['chest'], dc: 0, available: true }
        ]
      };
      exp.pendingAt = clock;
      exp.phase = 'choice';
      pushLog(exp, '【보물 상자】 먼지 쌓인 상자가 길목에 놓여 있다. 미믹일지도 모른다...', 'event', clock, exp._auto, true);
    }

    function afterChoiceContinue(state, exp, clock) {
      exp.pending = null;
      exp.idx++;
      enterNode(state, exp, clock);
    }

    function endOfNodes(state, exp, clock) {
      var q = exp.quest;
      if (q.objective.type === 'clear' && (!exp.hasBoss || exp.bossDefeated)) {
        exp.objective.done = true;
        exp.objective.progress = 1;
      }
      if (exp.objective.done) {
        exp.objective.done = true;
        settle(state, exp, 'complete', clock);
      } else {
        settle(state, exp, 'partial', clock);
      }
    }

    /* =========================================================
     * 9. d20 판정
     * ========================================================= */
    function partyAliveCount(exp) { var n = 0; exp.members.forEach(function (m) { if (!m.down) n++; }); return n; }

    function computeCheck(state, exp, rt, opt, eventId) {
      // rt: 런타임 파티원
      var parts = [];
      var statKey = opt.stat || 'none';
      if (statKey === 'none') {
        return { auto: true, parts: [{ label: '자동 성공', value: 0 }], mod: 0, dc: 0 };
      }
      // 전용 장신구 개방
      var eff = partyEffects(state);
      if (opt.access && eff[opt.access]) {
        return { auto: true, parts: [{ label: opt.accessText || '장신구 효과', value: 0 }], mod: 0, dc: opt.dc };
      }
      // 의심병: 암상인 거래 거부
      if (eventId === 'e_dark' && rt.flags.suspicious) {
        return { refused: true, auto: false, parts: [{ label: '의심병 발동 — 수상한 거래 거부', value: -99 }], mod: 0, dc: opt.dc };
      }
      var statVal = derive(rt.stats, statKey);
      var statMod = Math.round((statVal - 10) / 2);
      parts.push({ label: CHECK_STAT_LABEL[statKey] + ' ' + statVal, value: statMod });
      // 직종 이해도 + 등급(이해도) 보정
      var matchTags = (opt.tags || []).filter(function (t) { return (rt.tags || []).indexOf(t) >= 0; });
      var gradeBonus = [2, 3, 4, 5, 6, 7, 8][rt.gradeIdx] || 2;
      var jobMod = 0;
      if (matchTags.length) { jobMod += gradeBonus; parts.push({ label: '직종 이해도(' + rt.jobName + ' ' + GRADES[rt.gradeIdx].id + ')', value: gradeBonus }); }
      else {
        var specialist = (opt.tags || []).some(function (t) { return ['decode', 'herb', 'lock', 'trap', 'heal', 'holy', 'dark', 'merchant', 'library', 'ancient'].indexOf(t) >= 0; });
        if (specialist && rt.jobId !== 'wanderer') { jobMod -= 1; parts.push({ label: '비적합 직종', value: -1 }); }
      }
      // 기질 태그 보정
      var qMod = 0;
      (rt.quirks || []).forEach(function (qid) {
        var q = QUIRK[qid]; if (!q || !q.tagBonus) return;
        if (q.id === 'lost' && state.leaderId !== rt.id) return; // 길치는 리더일 때만
        for (var k in q.tagBonus) if ((opt.tags || []).indexOf(k) >= 0) qMod += q.tagBonus[k];
      });
      // 방향 감각이 있으면 길치 상쇄
      if (qMod < 0 && exp.members.some(function (m) { return !m.down && m.flags.senseofdirection; }) && (opt.tags || []).indexOf('path') >= 0) qMod = 0;
      if (qMod !== 0) parts.push({ label: '기질 보정', value: qMod });
      // 파티 시너지 (다른 파티원 중 같은 분야 전문가)
      var syn = 0;
      exp.members.forEach(function (m) {
        if (m.id === rt.id || m.down) return;
        if (matchTags.length && matchTags.some(function (t) { return (m.tags || []).indexOf(t) >= 0; })) syn += 1;
      });
      syn = Math.min(2, syn);
      if (syn > 0) parts.push({ label: '파티 시너지', value: syn });
      // 파티 상태 페널티 (고립 공포 등)
      if (partyAliveCount(exp) <= exp.members.length - 2 && rt.flags.isolation) parts.push({ label: '고립 공포', value: -1 });
      var mod = statMod + jobMod + qMod + syn;
      parts.push({ label: '합계', value: mod });
      return { auto: false, parts: parts, mod: mod, dc: opt.dc, tags: opt.tags || [], refused: false };
    }

    function rollCheck(state, exp, rt, opt, eventId, clock) {
      var chk = computeCheck(state, exp, rt, opt, eventId);
      if (chk.auto) return { d20: 20, mod: 0, total: 20 + (opt.dc || 0), dc: opt.dc || 0, result: 'great', parts: chk.parts, auto: true, memberId: rt.id };
      if (chk.refused) return { d20: 0, mod: 0, total: 0, dc: opt.dc, result: 'refused', parts: chk.parts, refused: true, memberId: rt.id };
      var d20 = rInt(1, 20);
      // 행운아: 대실패(자연 1) 시 원정당 1회 자동 재굴림
      var lucky = rt.flags.lucky && !exp.luckyUsed[rt.id];
      if (d20 === 1 && lucky) {
        exp.luckyUsed[rt.id] = true;
        pushLog(exp, '🍀 ' + rt.name + '의 행운아 발동! 주사위 대실패를 다시 굴린다.', 'quirk', clock, exp._auto);
        d20 = rInt(1, 20);
      }
      var total = d20 + chk.mod;
      var result;
      if (d20 === 20) result = 'great';
      else if (d20 === 1) result = 'fail';
      else if (total >= opt.dc + 6) result = 'great';
      else if (total >= opt.dc) result = 'success';
      else result = 'fail';
      return { d20: d20, mod: chk.mod, total: total, dc: opt.dc, result: result, parts: chk.parts, memberId: rt.id, auto: false };
    }

    /* =========================================================
     * 10. 선택지 처리 (사건 · 상자 · 보스)
     * ========================================================= */
    function bestMemberFor(state, exp, opt, eventId) {
      var best = null, bestScore = -999;
      exp.members.forEach(function (m) {
        if (m.down) return;
        var chk = computeCheck(state, exp, m, opt, eventId);
        var sc = chk.auto ? 99 : (chk.refused ? -90 : chk.mod);
        if (sc > bestScore) { bestScore = sc; best = m; }
      });
      return best || exp.members.filter(function (m) { return !m.down; })[0] || exp.members[0];
    }

    function resolvePendingChoice(state, exp, pending, opt, rt, clock) {
      var auto = exp._auto;
      if (pending.kind === 'event' || pending.kind === 'boss') {
        var evId = pending.kind === 'event' ? pending.eventId : null;
        var roll = rollCheck(state, exp, rt, opt, evId, clock);
        exp.lastRoll = roll;
        return roll;
      }
      return null;
    }

    function choose(state, optionId, memberId, now) {
      now = now === undefined ? nowFn() : now;
      var exp = state.expedition;
      if (!exp || exp.phase !== 'choice' || !exp.pending) return { ok: false, msg: '지금은 선택할 수 없습니다.' };
      var pending = exp.pending;
      var opt = null;
      pending.options.forEach(function (o) { if (o.id === optionId) opt = o; });
      if (!opt) return { ok: false, msg: '없는 선택지입니다.' };
      var rt = memberId ? exp.members.filter(function (m) { return m.id === memberId; })[0] : null;
      if (!rt) rt = bestMemberFor(state, exp, opt, pending.kind === 'event' ? pending.eventId : null);
      if (!rt) return { ok: false, msg: '파티원이 없습니다.' };
      if (rt.down && pending.kind !== 'mimic' && pending.kind !== 'crossroad') { /* 다운된 파티원은 지정 불가 */ return { ok: false, msg: '쓰러진 파티원은 나설 수 없습니다.' }; }
      var clock = now;

      if (pending.kind === 'event') {
        var ev = EV[pending.eventId];
        var origOpt = ev.options.filter(function (o) { return o.id === opt.id; })[0];
        var roll = rollCheck(state, exp, rt, origOpt, ev.id, clock);
        exp.lastRoll = roll;
        if (roll.refused) {
          pushLog(exp, '【' + ev.title + '】 ' + rt.name + '의 의심병 발동 — ' + DATA.speech.suspicion[0], 'quirk', clock, exp._auto);
          setBubble(exp, rt.id, DATA.speech.suspicion[0], clock);
        } else {
          var good = roll.result === 'great' || roll.result === 'success';
          applyEventOutcome(state, exp, ev, origOpt, roll, rt, good, clock);
        }
        if (state.expedition === exp) afterChoiceContinue(state, exp, clock);
        return { ok: true, roll: roll };
      }

      if (pending.kind === 'mimic') {
        return resolveMimic(state, exp, pending, opt, rt, clock);
      }

      if (pending.kind === 'crossroad') {
        return resolveCrossroadChoice(state, exp, pending, opt, clock);
      }
      if (pending.kind === 'dragon') {
        return resolveDragonChoice(state, exp, pending, opt, rt, clock);
      }

      if (pending.kind === 'boss') {
        var bm = MON[pending.bossId];
        if (opt.flee) {
          // 보스전 도주
          var sc = computeCheck(state, exp, rt, { stat: 'eva', tags: ['evade'], dc: 11 }, null);
          var rollF = rollCheck(state, exp, rt, { stat: 'eva', tags: ['evade'], dc: 11 }, null, clock);
          exp.lastRoll = rollF;
          if (rollF.result !== 'fail') {
            pushLog(exp, rt.name + '의 도주가 성공했다! ' + bm.name + '을(를) 피해 뛰었다.', 'combat', clock, exp._auto);
            bubbleRandom(exp, rt, 'flee', clock);
            afterChoiceContinue(state, exp, clock);
          } else {
            pushLog(exp, '도주 실패! ' + bm.name + '이(가) 등을 덮쳤다.', 'combat', clock, exp._auto);
            hurtParty(exp, 0.08, clock, exp._auto);
            if (allDown(exp)) { settle(state, exp, 'defeat', clock); return { ok: true, roll: rollF }; }
            startBattle(state, exp, { kind: 'boss', bossId: pending.bossId }, clock, {});
          }
          return { ok: true, roll: rollF };
        }
        var rollB = rollCheck(state, exp, rt, opt, null, clock);
        exp.lastRoll = rollB;
        var goodB = rollB.result === 'great' || rollB.result === 'success';
        if (goodB) {
          pushLog(exp, '✨ ' + rt.name + '의 판정 ' + (rollB.result === 'great' ? '대성공' : '성공') + '! ' + bm.name + '의 허점이 드러났다. 선제 이점을 잡는다!', 'boss', clock, exp._auto);
          bubbleRandom(exp, rt, 'great', clock);
        } else {
          pushLog(exp, '✖ ' + rt.name + '의 판정 실패... ' + bm.name + '의 기세에 밀렸다.', 'boss', clock, exp._auto);
          bubbleRandom(exp, rt, 'fail', clock);
        }
        startBattle(state, exp, { kind: 'boss', bossId: pending.bossId }, clock, { advantage: goodB ? (rollB.result === 'great' ? 2 : 1) : 0, disadvantage: goodB ? 0 : 1 });
        return { ok: true, roll: rollB };
      }
      return { ok: false };
    }

    /* --- v1.3.0 방관자 확정 선택 처리 (주사위 없음 · 고른 대로 확정) --- */
    function resolveCrossroadChoice(state, exp, pending, opt, clock) {
      var cr = CR[pending.cid] || DATA.crossroads[0];
      var def = null;
      cr.options.forEach(function (o) { if (o.id === opt.id) def = o; });
      if (!def) return { ok: false, msg: '없는 선택지입니다.' };
      var dungeon = DUN[exp.dungeonId];
      var eff = def.effect || {};
      var auto = exp._auto;
      var label = def.label.replace(/^[①②③]\s*/, '');
      pushLog(exp, (auto ? '🤖 [방치 자동 선택] ' : '🧿 [방관자 선택] ') + cr.title + ' → ' + label, 'story', clock, auto, true);
      if (eff.text) pushLog(exp, eff.text, 'story', clock, auto, false);
      var gold = 0;
      if (eff.goldBase) gold += eff.goldBase;
      if (eff.goldPerTier) gold += eff.goldPerTier * (dungeon.tier || 1);
      if (gold > 0) { exp.loot.gold += gold; pushLog(exp, gold + 'G를 얻었다.', 'loot', clock, auto); }
      if (eff.mat && dungeon.materials && dungeon.materials.length) addLootItem(exp, pickOne(dungeon.materials), eff.mat, clock, auto);
      if (eff.healPct) exp.members.forEach(function (m) { if (!m.down) m.hp = Math.min(m.maxHp, m.hp + Math.ceil(m.maxHp * eff.healPct)); });
      if (eff.clearStatus) exp.members.forEach(function (m) { if (!m.down) { m.status.poison = 0; m.status.bleed = 0; m.status.dread = 0; } });
      if (eff.hurtPct) {
        exp.members.forEach(function (m) { if (!m.down) applyDamageTo(exp, m, Math.max(1, Math.ceil(m.maxHp * eff.hurtPct)), clock, auto, cr.title); });
        if (allDown(exp)) { exp.pending = null; settle(state, exp, 'defeat', clock); return { ok: true, crossroad: cr.id, choice: def.id, gold: gold }; }
      }
      if (eff.delayNext) exp.extraDelay = (exp.extraDelay || 0) + (dungeon.segTime || 0);
      if (eff.skipNextTravel) exp.skipTravel = (exp.skipTravel || 0) + 1;
      exp.lastCrossroad = { cid: cr.id, choice: def.id, auto: auto };
      if (state.expedition === exp) afterChoiceContinue(state, exp, clock);
      return { ok: true, crossroad: cr.id, choice: def.id, gold: gold };
    }

    /* --- v1.3.0 드래곤 특수 선택: 전투 / 공물(골드·전리품) / 도주 (d20 판정) --- */
    function resolveDragonChoice(state, exp, pending, opt, rt, clock) {
      var bm = MON[pending.mid] || MON.m_dragon;
      var rule = DATA.dragonRule || { fightDc: 12, tributeDc: 10, fleeDc: 11, tributeItemDcPenalty: 2, tributeLowGoldDcPenalty: 3, tributeShortGold: 60 };
      var node = { kind: 'strong', mid: bm.id };
      var optDef = null;
      pending.options.forEach(function (o) { if (o.id === opt.id) optDef = o; });
      if (!optDef) return { ok: false, msg: '없는 선택지입니다.' };

      if (opt.id === 'fight') {
        var rollF = rollCheck(state, exp, rt, { stat: 'morale', tags: ['fight', 'duel'], dc: rule.fightDc }, null, clock);
        exp.lastRoll = rollF;
        var goodF = rollF.result === 'success' || rollF.result === 'great';
        if (goodF) pushLog(exp, '⚔️ ' + rt.name + '의 전의 판정 ' + (rollF.result === 'great' ? '대성공' : '성공') + '! 기세에 눌린 ' + bm.name + '의 허점이 드러났다. 선제 이점을 잡는다!', 'boss', clock, exp._auto, true);
        else { pushLog(exp, '✖ ' + rt.name + '의 판정 실패... ' + bm.name + '의 위압에 밀렸다.', 'boss', clock, exp._auto, true); bubbleRandom(exp, rt, 'fail', clock); }
        startBattle(state, exp, node, clock, { rare: 'dragon', solo: true, advantage: goodF ? (rollF.result === 'great' ? 2 : 1) : 0, disadvantage: goodF ? 0 : 1 });
        return { ok: true, roll: rollF, dragon: 'fight' };
      }

      if (opt.id === 'tribute') {
        var cost = dragonTributeCost(exp);
        var dc = rule.tributeDc;
        if (cost.gold < rule.tributeShortGold) dc += rule.tributeLowGoldDcPenalty;
        if (!cost.item) dc += rule.tributeItemDcPenalty;
        var rollT = rollCheck(state, exp, rt, { stat: 'charm', tags: ['negotiate', 'merchant'], dc: dc }, null, clock);
        exp.lastRoll = rollT;
        var goodT = rollT.result === 'success' || rollT.result === 'great';
        if (goodT) {
          var itemName = null;
          if (cost.gold > 0) exp.loot.gold = Math.max(0, exp.loot.gold - cost.gold);
          if (cost.item) {
            itemName = ITEM[cost.item.itemId] ? ITEM[cost.item.itemId].name : cost.item.itemId;
            cost.item.count -= 1;
            if (cost.item.count <= 0) { var ix = exp.loot.items.indexOf(cost.item); if (ix >= 0) exp.loot.items.splice(ix, 1); }
          }
          pushLog(exp, '💰 ' + rt.name + '이(가) 공물을 바쳤다 — 골드 ' + cost.gold + 'G' + (itemName ? ' + ' + itemName + ' ×1' : '') + '. 드래곤은 공물을 만족스럽게 노려보다 고개를 끄덕였다.', 'boss', clock, exp._auto, true);
          pushLog(exp, '🐉 "가라." ' + bm.name + '이(가) 보물더미 위로 몸을 돌렸다. 전투 없이 통과한다.', 'event', clock, exp._auto, true);
          if (rollT.result === 'great') {
            var gift = pickOne(['m_relic', 'm_crystal']);
            addLootItem(exp, gift, 1, clock, exp._auto);
            pushLog(exp, '🎁 드래곤이 콧방귀를 뀌며 ' + ITEM[gift].name + '을(를) 발톱으로 툭 밀어 보냈다.', 'loot', clock, exp._auto, true);
          }
          if (state.expedition === exp) afterChoiceContinue(state, exp, clock);
          return { ok: true, roll: rollT, dragon: 'tribute', paidGold: cost.gold, paidItem: cost.item ? cost.item.itemId : null };
        }
        pushLog(exp, '💰 공물이 마음에 들지 않았던 모양이다. ' + bm.name + '이(가) 이빨을 드러내며 달려든다!', 'boss', clock, exp._auto, true);
        startBattle(state, exp, node, clock, { rare: 'dragon', solo: true, disadvantage: 1, ambush: true });
        return { ok: true, roll: rollT, dragon: 'tribute' };
      }

      if (opt.id === 'flee') {
        var rollR = rollCheck(state, exp, rt, { stat: 'eva', tags: ['evade', 'scout'], dc: rule.fleeDc }, null, clock);
        exp.lastRoll = rollR;
        var goodR = rollR.result === 'success' || rollR.result === 'great';
        if (goodR) {
          pushLog(exp, '🏃 ' + rt.name + '의 도주 판정 ' + (rollR.result === 'great' ? '대성공' : '성공') + '! ' + bm.name + '은(는) 노려보기만 하다 다시 보물더미 위에 엎드렸다.', 'event', clock, exp._auto, true);
          bubbleRandom(exp, rt, 'flee', clock);
          afterChoiceContinue(state, exp, clock);
          return { ok: true, roll: rollR, dragon: 'flee', escaped: true };
        }
        pushLog(exp, '💥 도주 실패! ' + bm.name + '의 화염 브레스가 등을 덮쳤다.', 'boss', clock, exp._auto, true);
        exp.members.forEach(function (m) { if (!m.down) applyDamageTo(exp, m, Math.max(1, Math.ceil(m.maxHp * 0.12)), clock, exp._auto, bm.name); });
        if (allDown(exp)) { exp.pending = null; settle(state, exp, 'defeat', clock); return { ok: true, roll: rollR, dragon: 'flee', escaped: false }; }
        startBattle(state, exp, node, clock, { rare: 'dragon', solo: true, disadvantage: 1 });
        return { ok: true, roll: rollR, dragon: 'flee', escaped: false };
      }
      return { ok: false };
    }

    function applyEventOutcome(state, exp, ev, opt, roll, rt, good, clock) {
      var auto = exp._auto;
      var out = good ? (roll.result === 'great' && opt.great ? opt.great : opt.good) : opt.bad;
      var text = out.text || '';
      if (roll.result === 'great' && good) text = '대성공! ' + text;
      pushLog(exp, '【' + ev.title + '】 ' + rt.name + ' → ' + (roll.result === 'great' ? '대성공' : roll.result === 'success' ? '성공' : '실패') + ' — ' + text, 'event', clock, auto, true);
      if (good) { bubbleRandom(exp, rt, roll.result === 'great' ? 'great' : 'ok', clock); }
      else if (!out.noPenalty) { bubbleRandom(exp, rt, 'fail', clock); }
      // 골드
      if (out.gold) {
        var g = roll.result === 'great' ? Math.round(out.gold * 1.5) : out.gold;
        exp.loot.gold += g;
        pushLog(exp, g + 'G를 얻었다.', 'loot', clock, auto);
      }
      // 전리품
      if (out.loot) {
        out.loot.forEach(function (l) {
          var c = l.count + (roll.result === 'great' && good ? 1 : 0);
          addLootItem(exp, l.id, c, clock, auto);
        });
      }
      // 회복
      if (out.heal) {
        exp.members.forEach(function (m) { if (!m.down) m.hp = Math.min(m.maxHp, m.hp + out.heal); });
        bubbleRandom(exp, rt, 'heal', clock);
      }
      // 피해
      if (out.damage) {
        applyDamageTo(exp, rt, out.damage, clock, auto, ev.title);
      }
      if (out.damageAll) {
        exp.members.forEach(function (m) { if (!m.down) applyDamageTo(exp, m, out.damageAll, clock, auto, ev.title); });
      }
      if ((out.damage || out.damageAll) && allDown(exp)) { settle(state, exp, 'defeat', clock); return; }
      if (out.status === 'poison' && !rt.down && !rt.flags.poisonResist) { rt.status.poison = 3; pushLog(exp, rt.name + '이(가) 중독되었다.', 'combat', clock, auto); }
      if (out.morale) { pushLog(exp, '파티 사기가 ' + (out.morale > 0 ? '올랐다' : '내렸다') + '.', 'story', clock, auto, false); }
      // 목표 진행 (목표 유형에 맞는 선택지가 성공하면 1칸)
      if (good) {
        var ot = exp.objective.type;
        var tags = opt.tags || [];
        var counted = false;
        if (ot === 'gather') counted = tags.indexOf('gather') >= 0 || tags.indexOf('herb') >= 0 || ev.id === 'e_swamp' || ev.id === 'e_herb';
        else if (ot === 'investigate') counted = tags.some(function (t) { return INVESTIGATE_TAGS.indexOf(t) >= 0 || t === 'holy' || t === 'undead'; });
        if (counted) progressObjective(state, exp, 1, ev.id, clock);
      }
      // 서재 학습 (방랑자 전직)
      if (out.learnLibrary && good) {
        // 이해도: 담당 파티원 탐색/판단 기반
        var chanceUnderstand = clamp(0.35 + (rt.stats.explore + rt.stats.judgment - 20) * 0.02 + (rt.gradeIdx * 0.04), 0.2, 0.9);
        if (rnd() < chanceUnderstand) {
          var lib = pickOne(LIBRARY_JOBS);
          exp.wandererLibrary = lib;
          pushLog(exp, '📚 ' + LIBRARY_NAMES[lib] + '의 지식을 이해했다! 방랑자가 전직할 실마리를 잡았다.', 'quirk', clock, auto, true);
        } else {
          pushLog(exp, '방랑자가 내용을 이해하지 못했다. (페널티 없음)', 'story', clock, auto, false);
        }
      }
      if (out.shortcut) { exp.clockExtra = 0; }
      if (out.ignoreRescue) {
        // 동정심: 도움이 필요한 NPC를 외면하면 사기 저하
        exp.members.forEach(function (m) { if (m.flags.compassion && !m.down) setBubble(exp, m.id, '…외면할 수는 없어.', clock); });
      }
    }

    function applyDamageTo(exp, rt, dmg, clock, auto, src) {
      if (rt.down) return;
      // 임기응변: 불리한 돌발 사건 피해 최소화
      var final = dmg;
      if (rt.flags.improviser) final = Math.ceil(final * 0.8);
      rt.hp = Math.max(0, rt.hp - final);
      pushLog(exp, rt.name + '이(가) ' + final + '의 피해를 입었다. (HP ' + rt.hp + '/' + rt.maxHp + ')', 'combat', clock, auto, false);
      if (rt.hp <= 0) {
        rt.down = true;
        pushLog(exp, '💀 ' + rt.name + '이(가) 쓰러졌다!', 'combat', clock, auto, true);
        bubbleRandom(exp, rt, 'down', clock);
        rt.bubble = { text: DATA.speech.down[0], until: clock + BUBBLE_MS };
      } else if (rt.hp / rt.maxHp <= 0.3 && rnd() < 0.5) {
        bubbleRandom(exp, rt, 'lowHp', clock);
      }
    }

    /* --- 미믹 3선택지 --- */
    function resolveMimic(state, exp, pending, opt, rt, clock) {
      var dungeon = DUN[exp.dungeonId];
      var mimic = pending.mimic;
      var node = exp.nodes[exp.idx];
      if (opt.id === 'analyze') {
        var roll = rollCheck(state, exp, rt, { stat: 'judgment', tags: ['trap', 'chest', 'lock', 'scout'], dc: 12 }, null, clock);
        exp.lastRoll = roll;
        var ok = roll.result === 'success' || roll.result === 'great';
        if (mimic) {
          if (ok) {
            pushLog(exp, '🔍 ' + rt.name + '의 분석 ' + (roll.result === 'great' ? '대성공' : '성공') + '! 상자의 정체는 미믹. 기습을 막고 선제 위치를 잡았다!', 'event', clock, exp._auto, true);
            startBattle(state, exp, { kind: 'mimic', mid: 'm_mimic' }, clock, { advantage: 1, isMimic: true });
          } else {
            pushLog(exp, '🔍 분석 실패... 상자가 움직였다! 미믹의 기습을 받았다!', 'event', clock, exp._auto, true);
            hurtParty(exp, 0.10, clock, exp._auto);
            if (allDown(exp)) { settle(state, exp, 'defeat', clock); return { ok: true, roll: roll }; }
            startBattle(state, exp, { kind: 'mimic', mid: 'm_mimic' }, clock, { disadvantage: 1, isMimic: true, ambush: true });
          }
        } else {
          if (ok) pushLog(exp, '🔍 ' + rt.name + '의 분석 ' + (roll.result === 'great' ? '대성공' : '성공') + ' — 평범한 상자임을 확인했다. 안전하게 열었다.', 'event', clock, exp._auto, true);
          else pushLog(exp, '🔍 분석은 잘 되지 않았지만, 상자는 평범해 보인다. 열어 보았다.', 'event', clock, exp._auto, true);
          openRealChest(state, exp, dungeon, clock, 1.0);
          afterChoiceContinue(state, exp, clock);
        }
        return { ok: true, roll: roll, mimic: mimic };
      }
      if (opt.id === 'open') {
        if (mimic) {
          pushLog(exp, '상자를 여는 순간 — 이빨 달린 뚜껑이 덮쳤다! 미믹이다!', 'event', clock, exp._auto, true);
          hurtParty(exp, 0.12, clock, exp._auto);
          if (allDown(exp)) { settle(state, exp, 'defeat', clock); return { ok: true, mimic: mimic }; }
          startBattle(state, exp, { kind: 'mimic', mid: 'm_mimic' }, clock, { disadvantage: 1, isMimic: true, ambush: true });
        } else {
          pushLog(exp, '상자를 열었다. 평범한 보물 상자였다.', 'loot', clock, exp._auto, true);
          openRealChest(state, exp, dungeon, clock, 1.0);
          afterChoiceContinue(state, exp, clock);
        }
        return { ok: true, mimic: mimic };
      }
      if (opt.id === 'attack') {
        if (mimic) {
          pushLog(exp, '⚔️ 선제 공격! 상자를 베어 미믹의 정체를 드러냈다. 한 발 앞서 베어 넣는다!', 'event', clock, exp._auto, true);
          startBattle(state, exp, { kind: 'mimic', mid: 'm_mimic' }, clock, { advantage: 2, isMimic: true });
        } else {
          pushLog(exp, '⚔️ 진짜 보물 상자를 베어 버렸다... 안의 물건이 부서지고 가치가 떨어졌다.', 'event', clock, exp._auto, true);
          bubbleRandom(exp, rt, 'fail', clock);
          openRealChest(state, exp, dungeon, clock, 0.4);
          afterChoiceContinue(state, exp, clock);
        }
        return { ok: true, mimic: mimic };
      }
      return { ok: false };
    }
    function openRealChest(state, exp, dungeon, clock, mul) {
      var gold = Math.round((rInt(12, 26) + dungeon.tier * 10) * mul);
      exp.loot.gold += gold;
      var mat = pickOne(dungeon.materials);
      addLootItem(exp, mat, mul < 1 ? 1 : 2, clock, exp._auto);
      pushLog(exp, '상자에서 ' + gold + 'G와 ' + ITEM[mat].name + '을(를) 챙겼다.' + (mul < 1 ? ' (파손으로 가치 하락)' : ''), 'loot', clock, exp._auto, true);
      if (rnd() < (mul < 1 ? 0.1 : 0.30)) {
        var drop = pickOne(dungeon.loot);
        exp.loot.items.push({ itemId: drop, count: 1, gear: true });
        pushLog(exp, '상자 속에서 장비를 발견했다: ' + ITEM[drop].name + '!', 'loot', clock, exp._auto, true);
      }
    }

    /* =========================================================
     * 11. 전투
     * ========================================================= */
    var KIND_MUL = {
      normal: { hp: 1, atk: 1, def: 1 },
      strong: { hp: 1.4, atk: 1.2, def: 1.1 },
      elite: { hp: 1.45, atk: 1.2, def: 1.1 },
      boss: { hp: 2.2, atk: 1.35, def: 1.2 }
    };
    function makeEnemy(exp, mid, kind, extra) {
      var def = MON[mid];
      var dungeon = DUN[exp.dungeonId];
      var scale = DATA.tierScale[dungeon.tier] || 1;
      var pers = DATA.personalities[def.personality];
      var km = KIND_MUL[kind] || KIND_MUL.normal;
      if (dungeon.tier === 1 && kind === 'boss') km = { hp: 1.4, atk: 1.05, def: 1.0 };
      var e = {
        uid: 'e' + (exp.enemySeq = (exp.enemySeq || 0) + 1),
        mid: mid, name: def.name, art: def.art, race: def.race,
        personality: def.personality, personalityName: pers.name,
        hp: Math.round(def.base.hp * scale * km.hp * (pers.hpMul || 1)),
        atk: Math.round(def.base.atk * scale * km.atk * pers.atkMul),
        def: Math.round(def.base.def * scale * km.def * (def.personality === 'armored' ? 1.25 : 1)),
        hit: Math.round(def.base.hit * pers.hitMul),
        eva: Math.round(def.base.eva * pers.evaMul + (scale - 1) * 3),
        spd: Math.max(1, Math.round(def.base.spd * pers.spdMul)),
        kind: kind, boss: kind === 'boss' || !!def.boss && kind === 'boss',
        elite: !!def.elite || kind === 'elite' || !!def.summoner,
        alpha: !!def.alpha, wraith: !!def.wraith, summoner: !!def.summoner,
        group: def.group || null, summoned: !!(extra && extra.summoned),
        physRes: pers.physRes || 0, bluntVuln: pers.bluntVuln || 1, magicVuln: pers.magicVuln || 1,
        rare: def.rare || null, regen: def.regen || 0, pattern: def.pattern || null,
        regenFire: false, regenElem: false,
        status: null, alive: true, fled: false
      };
      e.maxHp = e.hp;
      if (extra && extra.hpMul) { e.hp = Math.round(e.hp * extra.hpMul); e.maxHp = e.hp; }
      return e;
    }

    function startBattle(state, exp, node, clock, opts) {
      opts = opts || {};
      var dungeon = DUN[exp.dungeonId];
      var enemies = [];
      if (node.kind === 'boss') {
        var bm = MON[node.bossId];
        var bk = 'boss';
        enemies.push(makeEnemy(exp, node.bossId, bk, {}));
        if (dungeon.tier >= 4 && bm.summoner) enemies.push(makeEnemy(exp, 'm_skeleton', 'normal', {}));
      } else if (node.kind === 'mimic') {
        enemies.push(makeEnemy(exp, 'm_mimic', 'elite', {}));
      } else if (node.kind === 'strong') {
        enemies.push(makeEnemy(exp, node.mid, 'strong', {}));
        if (!opts.solo && rnd() < 0.5) enemies.push(makeEnemy(exp, pickOne(dungeon.monsters), 'normal', {}));
      } else {
        var count = 1 + (rnd() < (dungeon.tier >= 3 ? 0.55 : 0.4) ? 1 : 0);
        var groupType = null;
        if (dungeon.group && rnd() < 0.65) {
          var gmons = dungeon.monsters.filter(function (mid) { return MON[mid].group === dungeon.group && !MON[mid].alpha && !MON[mid].boss; });
          if (gmons.length) {
            groupType = dungeon.group;
            for (var i = 0; i < Math.max(2, count); i++) enemies.push(makeEnemy(exp, pickOne(gmons), 'normal', {}));
            if (dungeon.group === 'wolf' && rnd() < 0.45) { enemies.unshift(makeEnemy(exp, 'm_alpha_wolf', 'strong', {})); }
          }
        }
        if (!enemies.length) {
          for (var j = 0; j < count; j++) enemies.push(makeEnemy(exp, j === 0 ? node.mid : pickOne(dungeon.monsters), 'normal', {}));
        }
      }
      // advantage / disadvantage
      var adv = opts.advantage || 0, dis = opts.disadvantage || 0;
      enemies.forEach(function (e, idx) {
        if (adv >= 2) { e.hp = Math.round(e.hp * 0.75); e.maxHp = e.hp; e.def = Math.round(e.def * 0.85); }
        else if (adv === 1) { e.hp = Math.round(e.hp * 0.9); e.maxHp = e.hp; }
        if (dis >= 1) { e.atk = Math.round(e.atk * 1.15); }
        if (enemies.length > 1) e.label = e.name + ' ' + String.fromCharCode(65 + idx);
        else e.label = e.name;
      });
      var groupType = null;
      enemies.forEach(function (e) { if (e.group && (e.group === 'goblin' || e.group === 'wolf' || e.group === 'raider')) groupType = groupType || e.group; });
      exp.battle = {
        enemies: enemies, round: 0, reinforced: 0, groupType: groupType,
        isBoss: node.kind === 'boss', isMimic: !!opts.isMimic, nodeKind: node.kind,
        node: node, firstStrike: opts.ambush ? 'enemy' : (adv > 0 ? 'party' : null),
        signals: { left: (BYST.signalsPerBattle || 2), cdUntil: 0, buffs: {}, used: [] }
      };
      exp.phase = 'battle';
      exp.pending = null;
      exp.nextRoundAt = clock + ROUND_MS;
      var names = enemies.map(function (e) { return e.name; }).join(', ');
      if (opts.isMimic) pushLog(exp, '미믹이 모습을 드러냈다!', 'boss', clock, exp._auto, true);
      else if (node.kind === 'boss') pushLog(exp, '보스전 — ' + names + '!', 'boss', clock, exp._auto, true);
      else if (opts.rare && RARE[opts.rare]) pushLog(exp, '☠️ ' + RARE[opts.rare].rank + ' 【' + names + '】 전투 시작!', 'boss', clock, exp._auto, true);
      else pushLog(exp, '조우! ' + names + '이(가) 달려든다.', 'combat', clock, exp._auto, true);
      // 위압에 약함: 보스 조우 첫 턴 명중·사기 −10%
      if (node.kind === 'boss') {
        exp.members.forEach(function (m) {
          if (!m.down && m.flags.intimidated) { m.status.dread = 2; pushLog(exp, m.name + '은(는) 위압에 눌렸다. (위압에 약함)', 'quirk', clock, exp._auto); }
        });
      }
      // 적 기습: 첫 턴 적 선제 공격
      if (opts.ambush) {
        var aliveP = exp.members.filter(function (m) { return !m.down; });
        if (aliveP.length) {
          var tgt = pickOne(aliveP);
          var e0 = enemies[0];
          var dmg = Math.max(1, Math.round(e0.atk * 1.2 - tgt.stats.def * 0.5));
          pushLog(exp, '기습! ' + e0.name + '의 선제 공격이 ' + tgt.name + '에게 적중했다.', 'combat', clock, exp._auto, true);
          applyDamageTo(exp, tgt, dmg, clock, exp._auto, 'ambush');
          if (allDown(exp)) { settle(state, exp, 'defeat', clock); }
        }
      }
    }

    function enemyAlive(b) { return b.enemies.filter(function (e) { return e.alive; }); }
    function allDown(exp) { return exp.members.every(function (m) { return m.down; }); }
    function hurtParty(exp, pct, clock, auto) {
      exp.members.forEach(function (m) { if (!m.down) { var d = Math.max(1, Math.round(m.maxHp * pct)); m.hp = Math.max(0, m.hp - d); if (m.hp <= 0) { m.down = true; pushLog(exp, '💀 ' + m.name + '이(가) 쓰러졌다!', 'combat', clock, auto, true); } } });
      pushLog(exp, '파티가 큰 충격을 받았다.', 'combat', clock, auto, false);
    }

    function runBattleRound(state, exp, clock) {
      var b = exp.battle;
      if (!b) return;
      b.round++;
      exp.round = b.round;
      var auto = exp._auto;
      // 턴 시작: 트롤 재생 억제 플래그 초기화 (이번 턴 공격에 따라 다시 켜진다)
      b.enemies.forEach(function (e) { if (e.alive) { e.regenFire = false; e.regenElem = false; } });

      // 행동 순서 (행동력 순)
      var acts = [];
      exp.members.forEach(function (m) { if (!m.down) acts.push({ side: 'p', spd: m.stats.spd, m: m }); });
      b.enemies.forEach(function (e) { if (e.alive) acts.push({ side: 'e', spd: e.spd, e: e }); });
      acts.sort(function (a, c) { return c.spd - a.spd; });

      for (var i = 0; i < acts.length; i++) {
        if (state.expedition !== exp) return;
        var a = acts[i];
        if (a.side === 'p') {
          if (a.m.down) continue;
          if (!enemyAlive(b).length) break;
          partyAttack(state, exp, a.m, clock);
        } else {
          if (!a.e.alive) continue;
          if (allDown(exp)) break;
          enemyAttack(state, exp, a.e, clock);
        }
        if (allDown(exp)) { break; }
        if (!enemyAlive(b).length) break;
      }

      if (state.expedition !== exp) return;

      if (allDown(exp)) { settle(state, exp, 'defeat', clock); return; }

      // 상태이상 틱
      exp.members.forEach(function (m) {
        if (m.down) return;
        if (m.status.poison > 0) {
          m.status.poison--;
          var d = Math.max(1, Math.round(m.maxHp * 0.03));
          m.hp = Math.max(0, m.hp - d);
          if (m.hp <= 0) { m.down = true; pushLog(exp, '💀 ' + m.name + '이(가) 독에 쓰러졌다.', 'combat', clock, auto, true); }
          else if (rnd() < 0.3) pushLog(exp, m.name + '이(가) 독으로 ' + d + ' 피해를 입었다.', 'combat', clock, auto, false);
        }
        if (m.status.bleed > 0) {
          m.status.bleed--;
          m.hp = Math.max(0, m.hp - Math.max(1, Math.round(m.maxHp * 0.04)));
          if (m.hp <= 0) { m.down = true; pushLog(exp, '💀 ' + m.name + '이(가) 출혈로 쓰러졌다.', 'combat', clock, auto, true); }
        }
      });
      if (allDown(exp)) { settle(state, exp, 'defeat', clock); return; }

      if (!enemyAlive(b).length) { victory(state, exp, clock); return; }

      // --- 트롤 재생: 매 턴 체력 회복 (화염 공격을 맞은 턴은 억제, 그 외 속성·마법은 절반) ---
      b.enemies.forEach(function (e) {
        if (!e.alive || !e.regen) return;
        if (e.regenFire) { pushLog(exp, '🔥 ' + e.label + '의 재생이 화염 공격에 억제되었다!', 'combat', clock, auto, false); return; }
        var amount = Math.round(e.maxHp * e.regen);
        if (e.regenElem) amount = Math.round(amount * 0.5);
        if (amount <= 0 || e.hp >= e.maxHp) return;
        e.hp = Math.min(e.maxHp, e.hp + amount);
        pushLog(exp, '🧌 ' + e.label + '의 상처가 아물었다. (+' + amount + ' HP' + (e.regenElem ? ' · 속성 약화' : '') + ')', 'combat', clock, auto, false);
      });

      // --- 소환 계열: 일정 턴 경과 시 소환수 투입 ---
      var summoners = b.enemies.filter(function (e) { return e.alive && e.summoner; });
      summoners.forEach(function (s) {
        var summons = b.enemies.filter(function (e) { return e.alive && e.summoned; });
        if (b.round % 2 === 1 && summons.length < 2) {
          var nes = makeEnemy(exp, 'm_skeleton', 'normal', { summoned: true });
          nes.summoned = true; nes.summonerUid = s.uid; nes.label = nes.name + ' (소환)';
          nes.hp = Math.round(nes.hp * (DUN[exp.dungeonId].tier >= 4 ? 1.1 : 0.8)); nes.maxHp = nes.hp;
          b.enemies.push(nes);
          pushLog(exp, '🦴 ' + s.name + '이(가) 스켈레톤 병사를 소환했다!', 'boss', clock, auto, true);
        }
      });

      // --- 무리 증원 (최대 2회) ---
      if (b.groupType && b.reinforced < 2) {
        var aliveEn = enemyAlive(b).filter(function (e) { return !e.summoned && e.kind === 'normal'; });
        var needReinforce = aliveEn.length <= 1 && b.round >= 1;
        var rndReinforce = b.round >= 2 && rnd() < 0.30;
        if (needReinforce || rndReinforce) {
          var dungeon = DUN[exp.dungeonId];
          var gmons2 = dungeon.monsters.filter(function (mid) { return MON[mid].group === b.groupType && !MON[mid].alpha; });
          if (gmons2.length) {
            var re = makeEnemy(exp, pickOne(gmons2), 'normal', {});
            re.label = re.name + ' (증원)';
            b.enemies.push(re);
            b.reinforced++;
            var gname = b.groupType === 'goblin' ? '고블린 무리' : b.groupType === 'wolf' ? '늑대 무리' : '약탈자 무리';
            pushLog(exp, '📣 ' + gname + '가 증원을 불러들였다! (' + b.reinforced + '/2)', 'combat', clock, auto, true);
          }
        }
      }

      // --- 무리 도주 ---
      if (b.groupType === 'goblin') {
        var totalHp = 0, maxTotal = 0;
        b.enemies.forEach(function (e) { if (e.alive) { totalHp += e.hp; maxTotal += e.maxHp; } });
        var aliveParty = partyAliveCount(exp);
        if (aliveParty >= 2 && maxTotal > 0 && totalHp / maxTotal < 0.4 && rnd() < 0.5) {
          pushLog(exp, '고블린 무리가 겁을 먹고 도망쳤다!', 'combat', clock, auto, true);
          b.enemies.forEach(function (e) { e.alive = false; e.fled = true; });
          victory(state, exp, clock);
          return;
        }
      }

      if (!enemyAlive(b).length) { victory(state, exp, clock); }
    }

    function partyAttack(state, exp, m, clock) {
      var b = exp.battle;
      var auto = exp._auto;
      var targets = enemyAlive(b);
      if (!targets.length) return;
      // 약점 간파: 2턴 이후 보스·강적 상대 보너스
      var t = targets[0];
      // 랜덤 타겟 (보스전이면 보스 우선)
      var bossT = targets.filter(function (e) { return e.boss; })[0];
      if (bossT && rnd() < 0.7) t = bossT; else t = pickOne(targets);

      // 광전사: 체력이 깎일수록 공격↑
      var atk = m.stats.atk;
      if (m.jobId === 'berserker') atk = Math.round(atk * (1 + (1 - m.hp / m.maxHp) * 0.35));
      if (b.round === 1 && m.mods.firstAtkPct) atk = Math.round(atk * (1 + m.mods.firstAtkPct / 100));
      if (sigBuff(b, 'cheer')) atk = Math.round(atk * 1.15); // 방관자의 한마디: 격려

      // 무기 사용 기록 (방랑자 전직)
      var ctr = WEAPON_TO_COUNTER[m.weaponSub] || 'sword';
      if (m.jobId === 'wanderer') exp.weaponUse[ctr] = (exp.weaponUse[ctr] || 0) + 1;

      var isMagicJob = MAGIC_JOBS.indexOf(m.jobId) >= 0;
      var hasElement = !!m.element;
      var isBlunt = m.weaponSub === 'mace' || m.jobId === 'monk';
      // 망령: 물리 면역, 속성 인챈트 무기(또는 속성 마법)로 유효타
      if (t.wraith && !hasElement && !isMagicJob) {
        pushLog(exp, '👻 ' + m.name + '의 ' + (isBlunt ? '둔기' : '물리') + ' 공격이 ' + t.label + '에게 통하지 않는다! (물리 면역)', 'combat', clock, auto, true);
        return;
      }
      // 명중 판정
      var hitChance = clamp(m.stats.hit - t.eva, 20, 95);
      if (m.status.dread > 0) hitChance -= 8;
      if (b.round >= 4 && m.flags.longfight) hitChance -= 8;
      if (sigBuff(b, 'calm')) hitChance += 10; // 방관자의 한마디: 진정해
      if (rInt(1, 100) > hitChance) {
        pushLog(exp, m.name + '의 공격이 빗나갔다.', 'combat', clock, auto, false);
        return;
      }
      // 치명타
      var critChance = m.stats.crit + (m.jobId === 'assassin' && (t.boss || t.elite) ? 15 : 0) + (m.flags.weakness && b.round >= 3 ? 10 : 0);
      if (sigBuff(b, 'cheer')) critChance += 10; // 방관자의 한마디: 격려
      var crit = rInt(1, 100) <= critChance;
      // 피해 계산
      var dmg = atk * (0.9 + rnd() * 0.2) - t.def * 0.55;
      if (t.kind === 'boss' && advPenalty(t)) dmg *= 0.9;
      if (crit) dmg *= 1.6;
      // 중갑 물리 저항형: 물리 저항, 둔기/마법 취약
      if (t.physRes) {
        if (isBlunt || isMagicJob) dmg *= t.bluntVuln;
        else dmg *= (1 - t.physRes);
      }
      // 망령에게 속성 유효타
      if (t.wraith) {
        if (hasElement || isMagicJob) dmg *= 1.15;
        if (hasElement && t.race === 'undead' && m.element === 'holy') dmg *= 1.25;
      } else if (hasElement && t.race === 'undead' && m.element === 'holy') dmg *= 1.25;
      dmg = Math.max(1, Math.round(dmg));
      t.hp = Math.max(0, t.hp - dmg);
      // 트롤 재생 억제 판정: 화염 속성 공격 → 그 턴 재생 완전 억제 / 그 외 속성·속성 마법 → 절반 약화
      if (t.regen && t.hp > 0) {
        if (hasElement && m.element === 'fire') t.regenFire = true;
        else if (hasElement || isMagicJob) t.regenElem = true;
      }
      var hitTxt = (crit ? '💥 치명타! ' : '') + m.name + '이(가) ' + t.label + '에게 ' + dmg + '의 피해' + (isMagicJob && !hasElement ? ' (속성 마법)' : hasElement ? ' (' + elementName(m.element) + ' 속성)' : '');
      pushLog(exp, hitTxt, 'combat', clock, auto, crit);
      if (t.hp <= 0) {
        t.alive = false;
        pushLog(exp, '⚔️ ' + t.label + '을(를) 쓰러뜨렸다! (대각선 절단)', 'combat', clock, auto, true);
        onEnemyDeath(state, exp, t, clock);
      } else {
        // 교란형: 상태이상 부여 (피격 시 반사적으로? 적 공격 시 처리)
      }
    }
    function advPenalty(t) { return false; }
    function elementName(el) { return { fire: '화염', ice: '냉기', holy: '신성' }[el] || el; }

    function onEnemyDeath(state, exp, t, clock) {
      var b = exp.battle;
      var auto = exp._auto;
      // 알파 늑대 처치 → 남은 무리 확정 도주
      if (t.alpha) {
        var remain = enemyAlive(b);
        if (remain.length) {
          pushLog(exp, '🐺 알파 늑대가 쓰러지자 남은 늑대 무리가 꼬리를 말고 달아났다!', 'combat', clock, auto, true);
          remain.forEach(function (e) { e.alive = false; e.fled = true; });
        }
      }
      // 약탈자 무리: 동료 처치 시 일정 확률로 도주
      if (b.groupType === 'raider') {
        var remainR = enemyAlive(b);
        if (remainR.length && rnd() < 0.5) {
          pushLog(exp, '약탈자 무리가 동료가 쓰러지는 걸 보고 겁을 먹어 달아났다!', 'combat', clock, auto, true);
          remainR.forEach(function (e) { e.alive = false; e.fled = true; });
        }
      }
      // 소환사 본체 처치 → 소환수 자동 소멸
      if (t.summoner) {
        var summons = b.enemies.filter(function (e) { return e.alive && e.summoned; });
        if (summons.length) {
          summons.forEach(function (e) { e.alive = false; e.vanish = true; });
          pushLog(exp, '✨ 소환사 본체가 쓰러지자 소환수들이 연기처럼 사라졌다!', 'boss', clock, auto, true);
        }
      }
      // 목표: 토벌
      var ob = exp.objective;
      if (ob.type === 'subdue' && !ob.done) {
        var match = false;
        if (ob.target) match = (t.name === ob.target || t.label === ob.target || (ob.target.indexOf(t.name) >= 0));
        else match = (t.kind === 'boss' || t.kind === 'strong' || t.kind === 'elite');
        if (match) {
          ob.progress += 1;
          if (ob.progress >= ob.count) {
            ob.done = true;
            pushLog(exp, '★ 핵심 목표 달성 — ' + ob.label + '. 이제 귀환해도 100% 보상과 완주 인정을 받는다!', 'boss', clock, auto, true);
          }
        }
      }
      if (t.boss || t.kind === 'boss') { exp.bossDefeated = true; }
    }

    /* v1.3.0 키메라: 턴마다 독 분사(0) → 화염 숨결(1) → 물리 강타(2) 순환 */
    function enemyChimeraAttack(state, exp, e, clock) {
      var auto = exp._auto;
      var b = exp.battle;
      var alive = exp.members.filter(function (m) { return !m.down; });
      if (!alive.length) return;
      var cycle = ((b.round || 1) - 1) % 3;
      var tgt = pickOne(alive);
      if (cycle === 2) {
        var hitC = clamp(e.hit - tgt.stats.eva, 15, 95);
        if (sigBuff(b, 'warn')) hitC -= 10;
        if (rInt(1, 100) > hitC) { pushLog(exp, tgt.name + '이(가) ' + e.label + '의 물리 강타를 굴러 피했다.', 'combat', clock, auto, false); return; }
        var dmgC = Math.max(1, Math.round(e.atk * 1.5 * (0.9 + rnd() * 0.2) - tgt.stats.def * 0.5));
        if (sigBuff(b, 'warn')) dmgC = Math.max(1, Math.round(dmgC * 0.8));
        if (tgt.block > 0 && rInt(1, 100) <= tgt.block) { dmgC = Math.max(1, Math.round(dmgC * 0.5)); pushLog(exp, '🛡️ ' + tgt.name + '이(가) ' + e.label + '의 물리 강타를 막아냈다. (' + dmgC + ' 피해)', 'combat', clock, auto, false); }
        else pushLog(exp, '🦁 ' + e.label + '의 물리 강타! ' + tgt.name + '에게 ' + dmgC + '의 피해', 'combat', clock, auto, false);
        tgt.hp = Math.max(0, tgt.hp - dmgC);
        if (tgt.hp <= 0) { tgt.down = true; pushLog(exp, '💀 ' + tgt.name + '이(가) 쓰러졌다!', 'combat', clock, auto, true); tgt.bubble = { text: pickOne(DATA.speech.down), until: clock + BUBBLE_MS }; }
        else enemyLowHpFollowup(state, exp, tgt, clock);
        return;
      }
      if (cycle === 1) {
        pushLog(exp, '🔥 ' + e.label + '의 화염 숨결이 파티를 휩쓴다!', 'combat', clock, auto, false);
        alive.forEach(function (m) {
          var d = Math.max(1, Math.round(e.atk * 0.75 * (0.9 + rnd() * 0.2) - m.stats.def * 0.5));
          if (sigBuff(b, 'warn')) d = Math.max(1, Math.round(d * 0.8));
          if (m.block > 0 && rInt(1, 100) <= m.block) d = Math.max(1, Math.round(d * 0.5));
          m.hp = Math.max(0, m.hp - d);
          pushLog(exp, m.name + '이(가) 화염 숨결에 ' + d + '의 피해를 입었다.', 'combat', clock, auto, false);
          if (m.hp <= 0) { m.down = true; pushLog(exp, '💀 ' + m.name + '이(가) 쓰러졌다!', 'combat', clock, auto, true); m.bubble = { text: pickOne(DATA.speech.down), until: clock + BUBBLE_MS }; }
        });
        return;
      }
      // cycle 0: 독 분사 — 한 명에게 피해 + 중독
      var hitP = clamp(e.hit - tgt.stats.eva, 15, 95);
      if (sigBuff(b, 'warn')) hitP -= 10;
      if (rInt(1, 100) > hitP) { pushLog(exp, tgt.name + '이(가) ' + e.label + '의 독 분사를 피했다.', 'combat', clock, auto, false); return; }
      var dmgP = Math.max(1, Math.round(e.atk * 0.9 * (0.9 + rnd() * 0.2) - tgt.stats.def * 0.5));
      if (sigBuff(b, 'warn')) dmgP = Math.max(1, Math.round(dmgP * 0.8));
      tgt.hp = Math.max(0, tgt.hp - dmgP);
      pushLog(exp, '☠️ ' + e.label + '의 독 분사! ' + tgt.name + '에게 ' + dmgP + '의 피해', 'combat', clock, auto, false);
      if (tgt.hp <= 0) { tgt.down = true; pushLog(exp, '💀 ' + tgt.name + '이(가) 쓰러졌다!', 'combat', clock, auto, true); tgt.bubble = { text: pickOne(DATA.speech.down), until: clock + BUBBLE_MS }; return; }
      if (!tgt.flags.poisonResist) { tgt.status.poison = 2; pushLog(exp, '☠️ ' + tgt.name + '이(가) 중독되었다.', 'combat', clock, auto, false); }
      enemyLowHpFollowup(state, exp, tgt, clock);
    }
    function enemyLowHpFollowup(state, exp, tgt, clock) {
      if (!exp.battle || tgt.down) return;
      if (tgt.hp / tgt.maxHp <= 0.35) {
        bubbleRandom(exp, tgt, 'lowHp', clock);
        if (tgt.healLastRound !== exp.battle.round) {
          tgt.healLastRound = exp.battle.round;
          autoUseHeal(state, exp, tgt, clock);
        }
      }
    }

    function enemyAttack(state, exp, e, clock) {
      var auto = exp._auto;
      var alive = exp.members.filter(function (m) { return !m.down; });
      if (!alive.length) return;
      if (e.pattern === 'chimera') { enemyChimeraAttack(state, exp, e, clock); return; }
      // 묵직한 존재감: 전열 파티원이 있으면 후열 대신 그쪽을 노린다
      var presence = alive.filter(function (m) { return m.flags.presence; });
      var tgt;
      if (presence.length && rnd() < 0.45) tgt = pickOne(presence); else tgt = pickOne(alive);
      var hitChance = clamp(e.hit - tgt.stats.eva, 15, 95);
      if (sigBuff(exp.battle, 'warn')) hitChance -= 10; // 방관자의 한마디: 경고
      if (b_ambush(e)) { /* 기습 첫 턴은 startBattle 에서 처리 */ }
      if (exp.battle.round >= 4 && tgt.flags.longfight) hitChance += 8;
      if (rInt(1, 100) > hitChance) {
        pushLog(exp, tgt.name + '이(가) ' + e.label + '의 공격을 흘렸다.', 'combat', clock, auto, false);
        return;
      }
      var dmg = Math.max(1, Math.round(e.atk * (0.9 + rnd() * 0.2) - tgt.stats.def * 0.5));
      if (sigBuff(exp.battle, 'warn')) dmg = Math.max(1, Math.round(dmg * 0.8));
      // 방어구 막기
      if (tgt.block > 0 && rInt(1, 100) <= tgt.block) {
        dmg = Math.max(1, Math.round(dmg * 0.5));
        pushLog(exp, '🛡️ ' + tgt.name + '이(가) ' + e.label + '의 공격을 막아냈다. (' + dmg + ' 피해)', 'combat', clock, auto, false);
      } else {
        pushLog(exp, e.label + '의 공격! ' + tgt.name + '에게 ' + dmg + '의 피해', 'combat', clock, auto, false);
      }
      tgt.hp = Math.max(0, tgt.hp - dmg);
      // 교란 상태이상형: 독/저주(사기저하) 부여
      if (e.personality === 'trickster' && tgt.hp > 0 && rnd() < 0.25) {
        if (rnd() < 0.5) {
          if (!tgt.flags.poisonResist) { tgt.status.poison = 2; pushLog(exp, '☠️ ' + tgt.name + '이(가) 중독되었다.', 'combat', clock, auto, false); }
        } else if (!sigBuff(exp.battle, 'calm')) {
          tgt.status.dread = 2; pushLog(exp, '😨 ' + tgt.name + '이(가) 사기 저하를 받았다.', 'combat', clock, auto, false);
        } // 진정해(calm): 기질 폭주로 인한 사기 저하 억제
      }
      if (tgt.hp <= 0) {
        tgt.down = true;
        pushLog(exp, '💀 ' + tgt.name + '이(가) 쓰러졌다!', 'combat', clock, auto, true);
        tgt.bubble = { text: pickOne(DATA.speech.down), until: clock + BUBBLE_MS };
        // 겁쟁이: 파티원 2명 이상 쓰러지면 확정 후퇴 요청
        if (exp.members.filter(function (m) { return m.down; }).length >= 2) {
          var cow = exp.members.filter(function (m) { return !m.down && m.flags.coward; })[0];
          if (cow) setBubble(exp, cow.id, '둘도 쓰러졌어… 물러나야 해!', clock);
        }
        return;
      }
      if (tgt.hp / tgt.maxHp <= 0.35) {
        bubbleRandom(exp, tgt, 'lowHp', clock);
        // 자동 회복 소모품 사용
        if (tgt.healLastRound !== exp.battle.round) {
          tgt.healLastRound = exp.battle.round;
          autoUseHeal(state, exp, tgt, clock);
        }
      }
    }
    function b_ambush() { return false; }

    // 자동 소모품: 자기 개인 슬롯은 의심병 없이 사용, 공용 배낭/타인 것은 의심병 확률로 거부
    function autoUseHeal(state, exp, rt, clock) {
      var auto = exp._auto;
      var pm = findMember(state, rt.id);
      if (!pm) return;
      // 1) 자기 개인 슬롯의 치유 물약
      for (var i = 0; i < pm.consumables.length; i++) {
        if (pm.consumables[i] === 'c_potion') {
          pm.consumables[i] = null;
          var healAmt = Math.round(rt.maxHp * 0.40 * (1 + (rt.mods.healPct || 0) / 100));
          rt.hp = Math.min(rt.maxHp, rt.hp + healAmt);
          pushLog(exp, '🧪 ' + rt.name + '이(가) 개인 슬롯의 치유 물약을 마셨다. (+' + healAmt + ' HP)', 'loot', clock, auto, false);
          bubbleRandom(exp, rt, 'heal', clock);
          return;
        }
      }
      // 2) 공용 배낭의 치유 물약 — 의심병이면 거부 가능
      if (bagCount(state, 'c_potion') > 0) {
        if (rt.flags.suspicious) {
          var chance = suspicionChance(exp);
          if (rnd() < chance) {
            pushLog(exp, '🤨 [의심병] ' + rt.name + '이(가) 공용 배낭의 물약을 거부했다. "' + DATA.speech.suspicion[0] + '"', 'quirk', clock, auto, true);
            rt.bubble = { text: DATA.speech.suspicion[0], until: clock + BUBBLE_MS };
            return;
          }
        }
        removeFromBag(state, 'c_potion', 1);
        var amt = Math.round(rt.maxHp * 0.40 * (1 + (rt.mods.healPct || 0) / 100));
        rt.hp = Math.min(rt.maxHp, rt.hp + amt);
        pushLog(exp, '🧪 ' + rt.name + '이(가) 공용 배낭의 치유 물약을 썼다. (+' + amt + ' HP)', 'loot', clock, auto, false);
        bubbleRandom(exp, rt, 'heal', clock);
      }
    }
    function suspicionChance(exp) {
      // 기본 20% + 귀족·도적·부도덕 +5%p / 성직자·사제·성기사 −10%p (파티 내 존재 기준, 중첩 없음)
      var p = 0.20, distrust = false, trust = false;
      exp.members.forEach(function (m) {
        var j = JOB[m.jobId];
        if (j && j.distrust) distrust = true;
        if (j && j.trust) trust = true;
      });
      if (distrust) p += 0.05;
      if (trust) p -= 0.10;
      return clamp(p, 0.05, 0.5);
    }

    function victory(state, exp, clock) {
      var b = exp.battle;
      var auto = exp._auto;
      var dungeon = DUN[exp.dungeonId];
      var nodeKind = b.nodeKind;
      exp.battle = null;
      // 전리품: 살아남은(도주하지 않은) 적에게서
      var defeated = b.enemies.filter(function (e) { return !e.alive && !e.fled && !e.vanish; });
      var nonsummon = defeated.filter(function (e) { return !e.summoned; });
      // 골드
      var gold = 0;
      nonsummon.forEach(function (e) {
        var km = e.kind === 'boss' ? 3 : e.kind === 'strong' || e.kind === 'elite' ? 1.6 : 1;
        gold += Math.round(rInt(3, 8) * dungeon.tier * km * 1.4);
        // v1.3.0 희귀 조우 처치 보너스 (드래곤: 대량 골드)
        if (e.rare && RARE[e.rare] && RARE[e.rare].killGold && RARE[e.rare].killGold[1] > 0) gold += rInt(RARE[e.rare].killGold[0], RARE[e.rare].killGold[1]);
      });
      var dropPct = 0;
      exp.members.forEach(function (m) { if (!m.down) dropPct += (m.mods.dropPct || 0); });
      if (dropPct) gold = Math.round(gold * (1 + dropPct / 100));
      // 장비 드랍 / 재료 드랍
      var gotDrops = [];
      nonsummon.forEach(function (e) {
        var md = MON[e.mid];
        if (md && md.rare && md.drops) {
          // 희귀 조우(재해급·강적)는 전리품을 전부 확정 드랍
          md.drops.forEach(function (did) { addLootItem(exp, did, 1, clock, auto); });
          pushLog(exp, '👑 ' + md.name + '의 전리품 — ' + md.drops.map(function (did) { return ITEM[did].name; }).join(', ') + '을(를) 모두 챙겼다.', 'loot', clock, auto, true);
        } else if (md && md.drops && rnd() < (e.kind === 'boss' ? 0.9 : e.kind === 'strong' ? 0.6 : 0.35)) {
          addLootItem(exp, pickOne(md.drops), 1, clock, auto);
        }
        if (e.kind === 'boss' && rnd() < 0.55) gotDrops.push(pickOne(dungeon.loot));
        else if ((e.kind === 'strong' || e.kind === 'elite') && rnd() < 0.18) gotDrops.push(pickOne(dungeon.loot));
        else if (e.kind === 'normal' && rnd() < 0.06) gotDrops.push(pickOne(dungeon.loot));
      });
      gotDrops.forEach(function (itemId) {
        exp.loot.items.push({ itemId: itemId, count: 1, gear: true });
        pushLog(exp, '🎁 장비 획득: ' + ITEM[itemId].name + '!', 'loot', clock, auto, true);
      });
      if (nonsummon.length) {
        exp.loot.gold += gold;
        pushLog(exp, '전투 승리! ' + gold + 'G를 챙겼다.', 'combat', clock, auto, true);
        var v = exp.members.filter(function (m) { return !m.down; })[0];
        if (v && rnd() < 0.35) bubbleRandom(exp, v, 'victory', clock);
      } else {
        pushLog(exp, '적들이 모두 달아났다. 소득은 없다.', 'combat', clock, auto, true);
      }
      // 노드 진행
      exp.idx++;
      enterNode(state, exp, clock);
    }

    /* =========================================================
     * 12. 도주 · 연막탄 · 중도 귀환
     * ========================================================= */
    function escapeChance(state, exp) {
      var alive = exp.members.filter(function (m) { return !m.down; });
      if (!alive.length) return 0;
      var eva = 0, spd = 0, add = 0, jobBonus = 0;
      alive.forEach(function (m) {
        eva += m.stats.eva; spd += m.stats.spd; add += (m.mods.escapeAdd || 0);
        if (m.escape) jobBonus = 12; // 도적 · 곡예사 · 음유시인 · 광대
      });
      eva /= alive.length; spd /= alive.length;
      add /= alive.length;
      var p = 25 + eva * 1.1 + spd * 1.0 + add + jobBonus;
      // 고독한 생존자: 2명 이상 다운
      if (exp.members.length - alive.length >= 2 && alive.some(function (m) { return m.flags.lonewolf; })) p += 20;
      return clamp(Math.round(p), 10, 90);
    }

    function escapeAttempt(state, useSmoke, now) {
      now = now === undefined ? nowFn() : now;
      var exp = state.expedition;
      if (!exp || exp.phase !== 'battle' || !exp.battle) return { ok: false, msg: '전투 중이 아닙니다.' };
      var clock = now, auto = exp._auto;

      if (useSmoke) {
        // 연막탄 소지 확인: 개인 슬롯 우선 → 공용 배낭
        var user = null, fromBag = false;
        for (var i = 0; i < exp.members.length && !user; i++) {
          var rm = exp.members[i]; if (rm.down) continue;
          var pm = findMember(state, rm.id);
          if (pm) for (var s = 0; s < pm.consumables.length; s++) if (pm.consumables[s] === 'c_smokebomb') { pm.consumables[s] = null; user = rm; break; }
        }
        if (!user) {
          if (bagCount(state, 'c_smokebomb') > 0) {
            var cand = exp.members.filter(function (m) { return !m.down; })[0];
            if (cand && cand.flags.suspicious && rnd() < suspicionChance(exp)) {
              pushLog(exp, '🤨 [의심병] ' + cand.name + '이(가) 공용 배낭의 연막탄을 거부했다. "' + DATA.speech.suspicion[0] + '"', 'quirk', clock, auto, true);
              cand.bubble = { text: DATA.speech.suspicion[0], until: clock + BUBBLE_MS };
              return { ok: false, refused: true, msg: '의심병으로 연막탄을 거부했습니다.' };
            }
            removeFromBag(state, 'c_smokebomb', 1);
            user = cand; fromBag = true;
          }
        }
        if (!user) return { ok: false, msg: '연막탄이 없습니다.' };
        var okSmoke = rnd() < 0.80; // 연막탄 도주 성공률 80% (확정)
        if (okSmoke) {
          pushLog(exp, '💨 ' + user.name + '이(가) 연막탄을 터뜨렸다! 연기에 몸을 숨겨 도주에 성공했다. (연막탄 80%)', 'combat', clock, auto, true);
          bubbleRandom(exp, user, 'flee', clock);
          // 겁쟁이: 낮은 확률로 돌발 반응(말풍선만) — 연막탄 도주는 확정 적용(80%)
          var cowS = exp.members.filter(function (m) { return !m.down && m.flags.coward; })[0];
          if (cowS && rnd() < (BYST.cowardBubbleChance === undefined ? 0.25 : BYST.cowardBubbleChance)) setBubble(exp, cowS.id, pickOne(DATA.speech.cowardSmoke || ['빨리!']), clock);
          endBattleFled(state, exp, clock);
          return { ok: true, success: true, smoke: true, chance: 80 };
        }
        pushLog(exp, '💨 연막탄이 터졌지만 적들이 앞을 막았다! 추격 피해를 입는다. (연막탄 80% 실패)', 'combat', clock, auto, true);
        pursueDamage(state, exp, clock);
        return { ok: true, success: false, smoke: true, chance: 80 };
      }
      var p = escapeChance(state, exp);
      if (rInt(1, 100) <= p) {
        var who = exp.members.filter(function (m) { return !m.down; })[0];
        pushLog(exp, '🏃 도주 성공! (성공률 ' + p + '%) 발이 빠른 ' + who.name + '을(를) 앞세워 전선을 빠져나왔다.', 'combat', clock, auto, true);
        if (who) bubbleRandom(exp, who, 'flee', clock);
        endBattleFled(state, exp, clock);
        return { ok: true, success: true, chance: p };
      }
      pushLog(exp, '🏃 도주 실패... (성공률 ' + p + '%) 적의 추격이 등을 덮쳤다!', 'combat', clock, auto, true);
      var w2 = exp.members.filter(function (m) { return !m.down; })[0]; if (w2) bubbleRandom(exp, w2, 'escapeFail', clock);
      pursueDamage(state, exp, clock);
      return { ok: true, success: false, chance: p };
    }
    function pursueDamage(state, exp, clock) {
      exp.members.forEach(function (m) {
        if (m.down) return;
        var d = Math.max(1, Math.round(m.maxHp * 0.06));
        m.hp = Math.max(0, m.hp - d);
        if (m.hp <= 0) { m.down = true; pushLog(exp, '💀 ' + m.name + '이(가) 추격 피해로 쓰러졌다.', 'combat', clock, exp._auto, true); }
      });
      if (allDown(exp)) { settle(state, exp, 'defeat', clock); return; }
      exp.nextRoundAt = clock + ROUND_MS;
    }
    function endBattleFled(state, exp, clock) {
      exp.battle = null;
      exp.pending = null;
      exp.idx++;
      enterNode(state, exp, clock);
    }

    function returnHome(state, now) {
      now = now === undefined ? nowFn() : now;
      var exp = state.expedition;
      if (!exp) return { ok: false, msg: '진행 중인 원정이 없습니다.' };
      if (exp.objective.done) {
        pushLog(exp, '🏳️ 핵심 목표를 달성하고 귀환한다. (100% 보존 · 완주 인정)', 'story', now, exp._auto, true);
        settle(state, exp, 'return', now);
      } else {
        pushLog(exp, '🏳️ 목표를 이루지 못한 채 중도 철수한다. (보상 65%만 보존)', 'story', now, exp._auto, true);
        settle(state, exp, 'partial', now);
      }
      return { ok: true, result: state.lastResult };
    }

    /* =========================================================
     * 12-b. 제3자(방관자) 개입 — 전투 중 「방관자의 한마디」 · 아이템/연막탄 제안 (v1.3.0)
     * ========================================================= */
    function ensureSignals(b) {
      if (!b.signals) b.signals = { left: (BYST.signalsPerBattle || 2), cdUntil: 0, buffs: {}, used: [] };
      if (!b.signals.buffs) b.signals.buffs = {};
      if (!b.signals.used) b.signals.used = [];
      return b.signals;
    }
    function sigBuff(b, kind) {
      if (!b || !b.signals || !b.signals.buffs) return false;
      var until = b.signals.buffs[kind];
      return until !== undefined && (b.round || 0) <= until;
    }
    function signalChance(exp) {
      var base = (BYST.signalSuccess === undefined ? 0.70 : BYST.signalSuccess);
      var alive = exp.members.filter(function (m) { return !m.down; });
      if (!alive.length) return base;
      var j = 0; alive.forEach(function (m) { j += (m.stats.judgment || 10); }); j = j / alive.length;
      return clamp(base + Math.round((j - 10) * 0.01 * 100) / 100, 0.40, 0.90);
    }
    function bystanderSignal(state, kind, now) {
      now = now === undefined ? nowFn() : now;
      var exp = state.expedition;
      if (!exp || exp.phase !== 'battle' || !exp.battle) return { ok: false, msg: '전투 중에만 방관자의 한마디를 보낼 수 있습니다.' };
      var b = exp.battle, sg = ensureSignals(b);
      var def = BYST.signals && BYST.signals[kind];
      if (!def) return { ok: false, msg: '알 수 없는 신호입니다.' };
      if (sg.left <= 0) return { ok: false, msg: '이번 전투에서 방관자의 한마디를 모두 썼습니다.' };
      if (now < sg.cdUntil) return { ok: false, msg: '아직 숨을 고르는 중입니다.' };
      sg.left -= 1;
      sg.cdUntil = now + (BYST.signalCooldownMs || 3200);
      sg.used.push(kind);
      var clock = now, auto = exp._auto;
      var p = signalChance(exp);
      var success = rnd() < p;
      var alive = exp.members.filter(function (m) { return !m.down; });
      if (success) {
        var rounds = BYST.signalRounds || 2;
        sg.buffs[kind] = (b.round || 0) + rounds;
        pushLog(exp, '📣 [방관자의 한마디] ' + def.icon + ' ' + def.name + ' — ' + def.successText, 'boss', clock, auto, true);
        if (kind === 'calm') alive.forEach(function (m) { m.status.dread = 0; });
        var bubKey = kind === 'cheer' ? 'bystanderCheer' : kind === 'warn' ? 'bystanderWarn' : 'bystanderCalm';
        if (alive.length) { var sp = pickOne(alive); setBubble(exp, sp.id, pickOne(DATA.speech[bubKey] || ['…!']), clock); }
      } else {
        pushLog(exp, '📣 [방관자의 한마디] ' + def.icon + ' ' + def.name + ' — ' + def.failText, 'story', clock, auto, false);
        if (alive.length) { var fm = pickOne(alive); setBubble(exp, fm.id, pickOne(DATA.speech.bystanderFail || ['…?']), clock); }
      }
      return { ok: true, success: success, chance: Math.round(p * 100), kind: kind, left: sg.left };
    }

    /* 아이템(치유 물약) 제안: 기본은 확정 적용 — 의심병만 낮은 확률로 거부(말풍선),
     * 겁쟁이는 낮은 확률로 돌발 말풍선(효과에는 영향 없음). */
    function suggestPotion(state, now) {
      now = now === undefined ? nowFn() : now;
      var exp = state.expedition;
      if (!exp || exp.phase !== 'battle' || !exp.battle) return { ok: false, msg: '전투 중에만 물약을 제안할 수 있습니다.' };
      var clock = now, auto = exp._auto;
      var alive = exp.members.filter(function (m) { return !m.down; });
      if (!alive.length) return { ok: false, msg: '제안할 파티원이 없습니다.' };
      var target = alive[0];
      alive.forEach(function (m) { if (m.hp / m.maxHp < target.hp / target.maxHp) target = m; });
      var pm = findMember(state, target.id);
      var from = null;
      if (pm) for (var i = 0; i < pm.consumables.length; i++) { if (pm.consumables[i] === 'c_potion') { pm.consumables[i] = null; from = 'self'; break; } }
      if (!from) {
        if (bagCount(state, 'c_potion') <= 0) return { ok: false, msg: '치유 물약이 없습니다.' };
        if (target.flags.suspicious && rnd() < suspicionChance(exp)) {
          pushLog(exp, '🤨 [의심병] ' + target.name + '이(가) 방관자의 물약 제안을 거부했다. "' + DATA.speech.suspicion[0] + '"', 'quirk', clock, auto, true);
          target.bubble = { text: DATA.speech.suspicion[0], until: clock + BUBBLE_MS };
          return { ok: true, gave: false, refused: true, target: target.name };
        }
        removeFromBag(state, 'c_potion', 1);
        from = 'bag';
      }
      var cow = alive.filter(function (m) { return m.flags.coward; });
      var cowLine = (cow.length && rnd() < (BYST.cowardBubbleChance === undefined ? 0.25 : BYST.cowardBubbleChance)) ? pickOne(DATA.speech.cowardPotion || ['으앗…']) : null;
      var amt = Math.round(target.maxHp * (BYST.potionHealPct || 0.40) * (1 + (target.mods.healPct || 0) / 100));
      target.hp = Math.min(target.maxHp, target.hp + amt);
      pushLog(exp, '🧪 [방관자 제안] ' + target.name + '이(가) 치유 물약을 마셨다. (+' + amt + ' HP)', 'loot', clock, auto, false);
      if (cowLine) { var cm = cow[0]; setBubble(exp, cm.id, cowLine, clock); pushLog(exp, '💬 ' + cm.name + ': "' + cowLine + '"', 'quirk', clock, auto, false); }
      else bubbleRandom(exp, target, 'heal', clock);
      return { ok: true, gave: true, healed: amt, target: target.name, from: from };
    }

    /* =========================================================
     * 13. AFK 자동 선택 · 진행
     * ========================================================= */
    function autoChoose(state, exp, clock) {
      var pending = exp.pending;
      if (!pending) return;
      exp._auto = true;
      if (pending.kind === 'event') {
        var ev = EV[pending.eventId];
        var bestOpt = null, bestRt = null, bestScore = -999;
        ev.options.forEach(function (o) {
          if (o.requires && !hasEffect(state, o.requires)) return;
          if (o.stat === 'none') return; // 자동에서는 능력 판정 선택지를 우선 검토
          // 의심병 거부는 피한다
          var rt = null, sc = -999;
          exp.members.forEach(function (m) {
            if (m.down) return;
            var chk = computeCheck(state, exp, m, o, ev.id);
            var v = chk.auto ? 99 : (chk.refused ? -90 : (chk.mod + 10 - o.dc));
            if (v > sc) { sc = v; rt = m; }
          });
          if (o.access && hasEffect(state, o.access)) sc += 100;
          if (ev.id === 'e_library' && exp.members.some(function (m) { return m.jobId === 'wanderer'; })) sc += 20;
          if (sc > bestScore) { bestScore = sc; bestOpt = o; bestRt = rt; }
        });
        var safeOpt = ev.options.filter(function (o) { return o.stat === 'none' && (!o.requires || hasEffect(state, o.requires)); })[0];
        if (!bestOpt || (bestScore < 0 && safeOpt)) {
          if (safeOpt) bestOpt = safeOpt;
          bestRt = exp.members.filter(function (m) { return !m.down; })[0];
        }
        var orig = ev.options.filter(function (o) { return o.id === bestOpt.id; })[0];
        var roll = rollCheck(state, exp, bestRt, orig, ev.id, clock);
        exp.lastRoll = roll;
        if (roll.refused) {
          pushLog(exp, '【' + ev.title + '】 ' + bestRt.name + '의 의심병 발동 — ' + DATA.speech.suspiciousMerchant[0], 'quirk', clock, true);
        } else {
          var good = roll.result === 'success' || roll.result === 'great';
          applyEventOutcome(state, exp, ev, orig, roll, bestRt, good, clock);
        }
        if (state.expedition === exp) afterChoiceContinue(state, exp, clock);
        return;
      }
      if (pending.kind === 'mimic') {
        var rtM = exp.members.filter(function (m) { return !m.down; })[0] || exp.members[0];
        resolveMimic(state, exp, pending, pending.options[0], rtM, clock);
        return;
      }
      if (pending.kind === 'crossroad') {
        // 방치 시 기본 선택(안전한 auto 선택지)으로 확정 진행
        var optC = pending.options.filter(function (o) { return o.auto; })[0] || pending.options[0];
        choose(state, optC.id, null, clock);
        return;
      }
      if (pending.kind === 'dragon') {
        // 방치 시 안전하게 도주 선택
        var optD = pending.options.filter(function (o) { return o.id === 'flee'; })[0] || pending.options[0];
        var md = bestMemberFor(state, exp, optD, null);
        choose(state, optD.id, md ? md.id : null, clock);
        return;
      }
      if (pending.kind === 'boss') {
        var avg = 0, n = 0; exp.members.forEach(function (m) { if (!m.down) { avg += m.hp / m.maxHp; n++; } }); avg = n ? avg / n : 0;
        var optB;
        if (avg < 0.25 && !exp.objective.done && exp.quest.type !== '승급') optB = pending.options.filter(function (o) { return o.flee; })[0];
        if (!optB) {
          var bestSc = -999;
          pending.options.forEach(function (o) {
            if (o.flee) return;
            exp.members.forEach(function (m) {
              if (m.down) return;
              var chk = computeCheck(state, exp, m, o, null);
              var v = chk.mod + 10 - o.dc;
              if (v > bestSc) { bestSc = v; optB = o; }
            });
          });
        }
        if (!optB) optB = pending.options[0];
        var chosenMember = bestMemberFor(state, exp, optB, null);
        choose(state, optB.id, chosenMember.id, clock);
        return;
      }
    }

    function tick(state, now, opts) {
      opts = opts || {};
      now = now === undefined ? nowFn() : now;
      refresh(state, now);
      var exp = state.expedition;
      if (!exp || exp.phase === 'done') { state.lastSeenAt = now; return exp; }
      exp._auto = false;
      var guard = 0;
      while (guard++ < 80) {
        if (state.expedition !== exp) break;
        if (exp.phase === 'move') {
          if (now < exp.nextAt) break;
          exp.idx++;
          enterNode(state, exp, exp.nextAt);
        } else if (exp.phase === 'battle') {
          if (now < exp.nextRoundAt) break;
          var t = exp.nextRoundAt;
          runBattleRound(state, exp, t);
          if (state.expedition === exp && exp.phase === 'battle') exp.nextRoundAt = t + ROUND_MS;
        } else if (exp.phase === 'choice' && opts.bystanderAuto && exp.pending && exp.pending.autoAt && now >= exp.pending.autoAt) {
          // v1.3.0 방관자 개입 대기 시간 초과 → 기본(안전) 선택으로 자동 진행 (방치 시 멈춤 방지)
          autoChoose(state, exp, now);
          if (state.expedition === exp) exp._auto = false;
        } else break;
      }
      state.lastSeenAt = now;
      return exp;
    }

    // 앱을 꺼 둔 방치 시간 동안의 진행을 한 번에 시뮬레이션
    function advance(state, now) {
      now = now === undefined ? nowFn() : now;
      refresh(state, now);
      var exp = state.expedition;
      if (!exp) { state.lastSeenAt = now; return { advanced: false }; }
      exp._auto = true;
      var guard = 0;
      while (guard++ < 4000) {
        if (state.expedition !== exp) break;
        if (exp.phase === 'move') {
          if (exp.nextAt > now) break;
          exp.idx++;
          enterNode(state, exp, exp.nextAt);
        } else if (exp.phase === 'choice') {
          if (exp.pendingAt > now) break;
          autoChoose(state, exp, exp.pendingAt);
        } else if (exp.phase === 'battle') {
          if (exp.nextRoundAt > now) break;
          var t = exp.nextRoundAt;
          runBattleRound(state, exp, t);
          if (state.expedition === exp && exp.phase === 'battle') exp.nextRoundAt = t + ROUND_MS;
        } else break;
      }
      if (state.expedition === exp) exp._auto = false;
      state.lastSeenAt = now;
      return { advanced: true, finished: state.expedition !== exp };
    }

    /* =========================================================
     * 14. 정산 (완주 · 핵심 목표 귀환 · 중도 철수 · 전멸)
     * ========================================================= */
    function settle(state, exp, kind, now) {
      if (state.expedition !== exp) return null;
      var dungeon = DUN[exp.dungeonId];
      var q = exp.quest;
      var auto = exp._auto;
      var mult = kind === 'complete' ? 1.0 : kind === 'return' ? 1.0 : kind === 'partial' ? 0.65 : 0.30;
      var objectiveDone = exp.objective.done;
      var completed = objectiveDone && (kind === 'complete' || kind === 'return');

      // 기본 의뢰 보상 골드
      var baseGold = 0;
      if (q.gold) baseGold = rInt(q.gold[0], q.gold[1]);
      else { var gs = { 1: [50, 120], 2: [200, 450], 3: [600, 1200], 4: [1800, 2600] }[dungeon.tier]; baseGold = rInt(gs[0], gs[1]); }
      // 파티 기질/직종 골드 보정
      var goldPct = 0;
      exp.members.forEach(function (m) { goldPct += (m.mods.goldPct || 0); if (JOB[m.jobId] && m.jobId === 'merchant') goldPct += 20; });
      goldPct = clamp(goldPct, -50, 60);
      var collectedGold = exp.loot.gold + baseGold;
      var goldFinal = Math.round(collectedGold * (1 + goldPct / 100) * mult);
      if (kind === 'complete') goldFinal = Math.round(goldFinal * 1.2); // 완주 보너스

      // 전리품 정리
      var itemsFinal = [];
      exp.loot.items.forEach(function (it) {
        var c;
        if (kind === 'partial') c = Math.max(1, Math.floor(it.count * 0.65));
        else if (kind === 'defeat') c = Math.floor(it.count * 0.30);
        else c = it.count;
        if (c > 0) itemsFinal.push({ itemId: it.itemId, count: c, gear: !!it.gear });
      });

      // 전멸 시 배낭 내 소모품 일부 분실 (장착 장비 3슬롯은 전부 유지)
      var lostBag = [];
      if (kind === 'defeat') {
        state.bag = state.bag.filter(function (st) {
          var it = ITEM[st.itemId];
          if (it && it.kind === 'consumable') {
            var lost = Math.floor(st.count * 0.3) || (st.count > 0 && rnd() < 0.3 ? 1 : 0);
            lost = Math.min(st.count, lost);
            if (lost > 0) { st.count -= lost; lostBag.push(it.name + ' ×' + lost); }
          }
          return st.count > 0;
        });
      }

      // 보상 반영
      state.gold += goldFinal;
      var overflow = [];
      itemsFinal.forEach(function (it) {
        var item = ITEM[it.itemId];
        if (!item) return;
        if (it.gear && ['weapon', 'armor', 'accessory'].indexOf(item.kind) >= 0) {
          var g = addGear(state, it.itemId);
          if (!g) overflow.push(item.name);
        } else {
          var added = addToBag(state, it.itemId, it.count);
          if (added < it.count) overflow.push(item.name + ' ×' + (it.count - added));
        }
      });
      if (overflow.length) pushLog(exp, '배낭이 가득 차 일부를 버렸다: ' + overflow.join(', '), 'loot', now, auto, true);

      // 완주 횟수 · 승급 · 방랑자 전직
      var promoDone = null;
      var wandererChange = null;
      if (completed) {
        exp.members.forEach(function (rm) {
          var pm = findMember(state, rm.id);
          if (!pm || rm.downedAll) return;
          pm.completions++;
        });
        if (q.type !== '승급') state.counters.completions++;
        // 승급전 완수
        if (q.type === '승급' && q.promotion) {
          var pm2 = findMember(state, q.promotion.memberId);
          if (pm2 && pm2.gradeIdx === q.promotion.fromIdx) {
            pm2.gradeIdx = q.promotion.toIdx;
            pm2.base = baseStats(JOB[pm2.jobId], pm2.gradeIdx);
            promoDone = { memberId: pm2.id, name: pm2.name, to: GRADES[pm2.gradeIdx].id };
          }
        }
        // 방랑자 3회 완주 → 전직
        exp.members.forEach(function (rm) {
          var pm3 = findMember(state, rm.id);
          if (!pm3 || pm3.jobId !== 'wanderer') return;
          if (pm3.completions < 3) return;
          var newJob = null;
          if (exp.wandererLibrary) newJob = exp.wandererLibrary;
          else {
            var bestC = 'sword', bestN = -1;
            for (var k in exp.weaponUse) { if (exp.weaponUse[k] > bestN) { bestN = exp.weaponUse[k]; bestC = k; } }
            newJob = COUNTER_TO_JOB[bestC] || 'swordsman';
          }
          var oldJobName = JOB[pm3.jobId].name;
          pm3.jobId = newJob;
          pm3.gradeIdx = Math.min(6, pm3.gradeIdx + 1); // 전직 시 한 단계 상승
          pm3.base = baseStats(JOB[newJob], pm3.gradeIdx);
          pm3.library = exp.wandererLibrary || null;
          // 개인 소모품 슬롯 수 변경 반영
          var newSlots = memberSlots(pm3);
          while (pm3.consumables.length < newSlots) pm3.consumables.push(null);
          if (pm3.consumables.length > newSlots) {
            pm3.consumables.splice(newSlots).forEach(function (cid) { if (cid) addToBag(state, cid, 1); });
          }
          wandererChange = { memberId: pm3.id, name: pm3.name, from: oldJobName, to: JOB[newJob].name, grade: GRADES[pm3.gradeIdx].id, library: pm3.library };
        });
      }

      // 결과 기록
      var resultLabel = kind === 'complete' ? '🏆 탐험 완료 (완주)' : kind === 'return' ? '🏳️ 핵심 목표 달성 후 귀환 (100%)' : kind === 'partial' ? (objectiveDone ? '🏳️ 중도 철수' : '🏳️ 목표 미달성 중도 철수 (65%)') : '💀 전멸 (보상 30%)';
      var durationMin = Math.max(0.1, Math.round(((now - exp.startedAt) / 60000) * 10) / 10);
      pushLog(exp, '══ 원정 종료: ' + resultLabel + ' — 골드 +' + goldFinal + 'G ══', 'boss', now, auto, true);
      var record = {
        id: 'r' + (state.seq.record++),
        questTitle: q.title, dungeon: dungeon.name, tier: dungeon.tier, type: q.type,
        result: kind, resultLabel: resultLabel, objectiveDone: objectiveDone, completed: completed,
        startedAt: exp.startedAt, endedAt: now, durationMin: durationMin,
        gold: goldFinal, items: itemsFinal.map(function (it) { return { name: ITEM[it.itemId].name, count: it.count }; }),
        members: exp.members.map(function (m) { return m.name; }),
        promotion: promoDone, wanderer: wandererChange,
        log: exp.log.slice(-500)
      };
      state.records.unshift(record);
      if (state.records.length > MAX_RECORDS) state.records.length = MAX_RECORDS;
      var summary = {
        kind: kind, resultLabel: resultLabel, objectiveDone: objectiveDone, completed: completed,
        gold: goldFinal, items: record.items, promotion: promoDone, wanderer: wandererChange,
        overflow: overflow, lostBag: lostBag, durationMin: durationMin,
        promotionOffers: promotionOffers(state).map(function (o) { return { memberId: o.memberId, name: o.member.name, from: GRADES[o.fromIdx].id, to: GRADES[o.toIdx].id }; })
      };
      state.lastResult = summary;
      state.expedition = null;
      return summary;
    }

    /* =========================================================
     * 15. 도감 · 유틸 공개 API
     * ========================================================= */
    function statsForJobGrade(jobId, gradeIdx) { return baseStats(JOB[jobId], gradeIdx); }

    function checkSummary(roll) {
      if (!roll) return '';
      if (roll.auto) return '자동 성공';
      if (roll.refused) return '의심병 발동 (거부)';
      var label = roll.result === 'great' ? '대성공' : roll.result === 'success' ? '성공' : '실패';
      return 'd20(' + roll.d20 + ') ' + (roll.mod >= 0 ? '+' : '') + roll.mod + ' = ' + roll.total + ' vs DC ' + roll.dc + ' → ' + label;
    }

    return {
      // 기본
      newState: newState, refresh: refresh, tick: tick, advance: advance,
      baseStats: baseStats, effectiveStats: effectiveStats, memberSlots: memberSlots,
      // 게시판 · 모집
      boardQuests: boardQuests, promotionOffers: promotionOffers, unlockedTier: unlockedTier,
      hire: hire, refreshRecruit: refreshRecruit,
      // 파티 · 장비 · 배낭
      findMember: findMember, findGear: findGear, partyMembers: partyMembers, partyEffects: partyEffects,
      toggleParty: toggleParty, setParty: setParty, setLeader: setLeader,
      equip: equip, unequip: unequip, assignConsumable: assignConsumable, unassignConsumable: unassignConsumable,
      bagCount: bagCount, bagFree: bagFree, addToBag: addToBag, removeFromBag: removeFromBag, addGear: addGear,
      bagSlotsUsed: bagSlotsUsed, isEquipped: isEquipped, equippedUids: equippedUids,
      // 상점 · 제작
      shopList: shopList, buy: buy, sellGear: sellGear, sellBagItem: sellBagItem,
      specialistFor: specialistFor, craftCost: craftCost, craft: craft, disassemble: disassemble, upgradeBackpack: upgradeBackpack,
      // 탐험
      acceptQuest: acceptQuest, acceptPromotion: acceptPromotion, startExpedition: startExpedition,
      choose: choose, escapeAttempt: escapeAttempt, escapeChance: escapeChance, returnHome: returnHome,
      computeCheck: computeCheck, rollCheck: rollCheck, bestMemberFor: bestMemberFor,
      settle: settle, checkSummary: checkSummary, suspicionChance: suspicionChance,
      autoChoose: autoChoose,
      // v1.3.0 제3자(방관자) 개입
      bystanderSignal: bystanderSignal, suggestPotion: suggestPotion, sigBuff: sigBuff, signalChance: signalChance
    };
  }

  return { createEngine: createEngine, mulberry32: mulberry32, hashStr: hashStr, ROUND_MS: ROUND_MS, BUBBLE_MS: BUBBLE_MS };
});
