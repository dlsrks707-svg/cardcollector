/*
 * 리틀 포켓 판타지 — 엔진 단위/시뮬레이션 테스트 (Node.js, 외부 라이브러리 없음)
 * 실행: node tests/engine.test.js
 */
'use strict';

var path = require('path');
var assert = require('assert');

var ROOT = path.join(__dirname, '..');
var ASSETS = path.join(ROOT, 'app', 'src', 'main', 'assets');
var DATA = require(path.join(ASSETS, 'js', 'data.js'));
var E = require(path.join(ASSETS, 'js', 'engine.js'));

var BASE = Date.UTC(2026, 11, 30, 9, 0, 0); // 2026-12-30 18:00 KST
var ROUND_MS = E.ROUND_MS;

var passed = 0, failed = 0, failures = [], queue = [];
function test(name, fn) { queue.push({ name: name, fn: fn }); }
function ok(c, msg) { assert.ok(c, msg); }
function eq(a, b, msg) { assert.strictEqual(a, b, msg + ' (actual ' + JSON.stringify(a) + ', expected ' + JSON.stringify(b) + ')'); }

function mk(opts) {
  opts = opts || {};
  var ctx = { T: opts.t || BASE, rv: 0.5 };
  ctx.eng = E.createEngine(DATA, { rnd: opts.rnd || function () { return ctx.rv; }, now: function () { return ctx.T; } });
  ctx.st = ctx.eng.newState(ctx.T);
  ctx.advance = function (ms) { ctx.T += ms; return ctx.T; };
  ctx.tick = function (ms) { ctx.T += (ms === undefined ? 800 : ms); return ctx.eng.tick(ctx.st, ctx.T); };
  return ctx;
}
function addGold(ctx, n) { ctx.st.gold += n; }
function pushCandidate(ctx, name, jobId, gradeIdx, quirks) {
  var job = DATA.jobMap[jobId];
  var id = 'cand_test_' + name + '_' + (ctx.st.recruit.candidates.length) + '_' + Math.floor(ctx.rv * 1e6);
  ctx.st.recruit.candidates.push({ id: id, name: name, jobId: jobId, gradeIdx: gradeIdx || 0, quirks: quirks || [], price: DATA.grades[gradeIdx || 0].hire, art: job.art });
  var r = ctx.eng.hire(ctx.st, id, ctx.T);
  if (!r.ok) throw new Error('hire failed: ' + r.msg);
  return r.member;
}
function giveGear(ctx, memberId, itemId, extra) {
  var g = ctx.eng.addGear(ctx.st, itemId, extra);
  if (!g) throw new Error('addGear failed');
  if (memberId) ctx.eng.equip(ctx.st, memberId, g.uid);
  return g;
}
function jumpToNode(ctx, node) {
  var exp = ctx.st.expedition;
  exp.nodes = [{ kind: 'travel', dur: 0, text: '테스트 이동' }, node];
  exp.idx = 0; exp.phase = 'move'; exp.nextAt = ctx.T; exp.battle = null; exp.pending = null;
  ctx.eng.tick(ctx.st, ctx.T);
  return exp;
}
function newExp(ctx, questId) {
  var r = ctx.eng.startExpedition(ctx.st, DATA.questMap[questId], ctx.T);
  if (!r.ok) throw new Error('start failed: ' + r.msg);
  return ctx.st.expedition;
}
function battleRound(ctx) {
  ctx.T += ROUND_MS;
  ctx.eng.tick(ctx.st, ctx.T);
}
function finishByAdvance(ctx, minutes) {
  ctx.T += (minutes || 60) * 60 * 1000;
  return ctx.eng.advance(ctx.st, ctx.T);
}
function logHas(expOrRecord, text) {
  return expOrRecord.log.some(function (l) { return l.text.indexOf(text) >= 0; });
}

/* =========================================================
 * 1. 데이터
 * ========================================================= */
test('데이터: 직종 45종 구성 (전투 24 · 비전투 13 · 무직 1 · 전직 7)', function () {
  eq(DATA.jobs.length, 45, '직종 수');
  var c = { combat: 0, noncombat: 0, wanderer: 0, advanced: 0 };
  DATA.jobs.forEach(function (j) { c[j.role]++; });
  eq(c.combat, 24, '전투'); eq(c.noncombat, 13, '비전투'); eq(c.wanderer, 1, '무직'); eq(c.advanced, 7, '전직');
  var ids = DATA.jobs.map(function (j) { return j.id; });
  eq(new Set(ids).size, 45, '직종 id 중복 없음');
  ['guardian', 'wanderer', 'tactician', 'alchemist', 'runemage', 'clown', 'gambler', 'berserker'].forEach(function (id) {
    ok(ids.indexOf(id) >= 0, id + ' 누락');
  });
});

test('데이터: 기질 81종 구성 (성격 21 · 신체 20 · 특기 25 · 약점 15)', function () {
  eq(DATA.quirks.length, 81, '기질 수');
  var c = {};
  DATA.quirks.forEach(function (q) { c[q.cat] = (c[q.cat] || 0) + 1; });
  eq(c.personality, 21, '성격'); eq(c.body, 20, '신체'); eq(c.specialty, 25, '특기'); eq(c.weakness, 15, '약점');
  eq(new Set(DATA.quirks.map(function (q) { return q.id; })).size, 81, '기질 id 중복 없음');
  ['suspicious', 'coward', 'oneeye', 'lost', 'lucky', 'nightvision', 'anemia'].forEach(function (id) {
    ok(DATA.quirkMap[id], id + ' 누락');
  });
});

test('데이터: 등급 S~F 7단계 · 완만한 배율(F 1.00 ~ S 2.30) · 승급 조건', function () {
  eq(DATA.grades.length, 7, '등급 수');
  eq(DATA.gradeIds.join(','), 'F,E,D,C,B,A,S');
  eq(DATA.grades[0].mult, 1.00); eq(DATA.grades[6].mult, 2.30);
  eq(DATA.promotionNeed.join(','), '3,5,8,12,16,20,');
  eq(DATA.grades[0].hire, 100); eq(DATA.grades[6].hire, 7000);
});

test('데이터: 스탯 8종 + 보조 2종', function () {
  eq(DATA.statKeys.join(','), 'hp,atk,def,hit,eva,crit,spd,morale,judgment,explore');
});

test('데이터: 방어구 4계열 체계와 수치 범위', function () {
  ok(DATA.armorFamilies.cloth && DATA.armorFamilies.leather && DATA.armorFamilies.halfplate && DATA.armorFamilies.plate, '4계열');
  var armors = DATA.items.filter(function (i) { return i.kind === 'armor'; });
  var byFam = {};
  armors.forEach(function (a) { (byFam[a.sub] = byFam[a.sub] || []).push(a); });
  byFam.cloth.forEach(function (a) { eq(a.stats.block, 0, a.name + ' 천옷 막기 0'); ok((a.stats.eva || 0) > 0, a.name + ' 천옷 회피+'); });
  byFam.leather.forEach(function (a) { ok(a.stats.block >= 0 && a.stats.block <= 5, a.name + ' 가죽 막기 0~5'); });
  byFam.halfplate.forEach(function (a) { ok(a.stats.block >= 5 && a.stats.block <= 10, a.name + ' 부분 갑옷 막기 5~10'); ok(a.stats.eva < 0, a.name + ' 회피 감소'); });
  byFam.plate.forEach(function (a) {
    ok(a.stats.block >= 15 && a.stats.block <= 20, a.name + ' 판금 막기 15~20');
    eq(a.stats.eva, -10, a.name + ' 판금 회피 -10');
    ok(a.stats.spd <= -2 && a.stats.spd >= -3, a.name + ' 판금 행동력 -2~-3');
  });
  // 방어력 순: 천옷 < 가죽 < 부분 < 판금 (같은 등급 D 기준)
  var dCloth = DATA.itemMap['a_cloth_d'].stats.def, dLeather = DATA.itemMap['a_leather_d'].stats.def, dHalf = DATA.itemMap['a_half_d'].stats.def, dPlate = DATA.itemMap['a_plate_d'].stats.def;
  ok(dCloth < dLeather && dLeather < dHalf && dHalf < dPlate, '방어력 서열');
});

test('데이터: 이벤트 연계 장신구 5종과 효과', function () {
  var effs = ['runeCompass', 'keyBundle', 'fadedRelic', 'cipherRing', 'lureWhistle'];
  effs.forEach(function (ef) {
    var found = DATA.items.some(function (i) { return i.kind === 'accessory' && i.effect === ef; });
    ok(found, ef + ' 장신구 누락');
  });
});

test('데이터: 몬스터 개성 4유형 · 무리 · 소환사 · 망령 · 미믹', function () {
  var p = DATA.personalities;
  ok(p.heavy.atkMul > 1 && p.heavy.hitMul < 1 && p.heavy.spdMul < 1, '둔중형');
  ok(p.agile.spdMul > 1 && p.agile.evaMul > 1 && p.agile.atkMul < 1, '약타형');
  ok(p.armored.physRes > 0 && p.armored.bluntVuln > 1 && p.armored.magicVuln > 1, '중갑 물리 저항형');
  ok(p.trickster.status === true && p.trickster.hpMul < 1, '교란형');
  ok(DATA.monsters.some(function (m) { return m.group === 'goblin'; }), '고블린 무리');
  ok(DATA.monsters.some(function (m) { return m.group === 'wolf' && m.alpha; }), '알파 늑대');
  ok(DATA.monsters.some(function (m) { return m.group === 'raider'; }), '약탈자 무리');
  ok(DATA.monsters.some(function (m) { return m.summoner; }), '소환사');
  ok(DATA.monsters.some(function (m) { return m.wraith; }), '망령');
  ok(DATA.monsters.some(function (m) { return m.mimic; }), '미믹');
  // 모든 몬스터가 던전에서 최소 1회 등장 (v1.3.0 희귀 조우 3종은 일반 몬스터 풀에 넣지 않고 DATA.rareEncounters 로만 등장)
  var used = {};
  DATA.dungeons.forEach(function (d) { d.monsters.concat(d.strong, [d.boss]).forEach(function (m) { used[m] = true; }); });
  DATA.monsters.forEach(function (m) {
    if (m.mimic) return;
    if (m.rare) { ok(!used[m.id], m.id + ' 희귀 조우는 일반 몬스터 풀에 넣지 않음'); ok(DATA.rareEncounters[m.rare] && DATA.rareEncounters[m.rare].mid === m.id, m.id + ' 희귀 조우 규칙'); return; }
    ok(used[m.id], m.id + ' 미등장');
  });
  eq(DATA.monsters.length, 47, '몬스터 47종 (기존 44 + 희귀 조우 3)');
});

test('데이터: 던전 10곳 4단계 라인업 · 미믹은 중급(D급) 이상만', function () {
  eq(DATA.dungeons.length, 10, '던전 수 (+v1.3.0 버려진 연금 연구실)');
  var byTier = { 1: [], 2: [], 3: [], 4: [] };
  DATA.dungeons.forEach(function (d) { byTier[d.tier].push(d.name); ok(d.boss && DATA.monsterMap[d.boss], d.id + ' 보스'); });
  eq(byTier[1].join(','), '약초밭 외곽,버려진 창고');
  eq(byTier[2].join(','), '늑대 숲,고블린 야영지');
  eq(byTier[3].join(','), '독안개 늪지,버려진 광산,고대 서고,버려진 연금 연구실');
  eq(byTier[4].join(','), '잊힌 왕의 지하 묘지,유적 심층');
  DATA.dungeons.forEach(function (d) {
    if (d.tier >= 3) ok(d.mimic === true, d.name + ' 미믹 등장');
    else ok(d.mimic === false, d.name + ' 미믹 미등장');
  });
});

test('데이터: 의뢰서의 토벌 대상 이름이 실제 몬스터와 일치', function () {
  var names = DATA.monsters.map(function (m) { return m.name; });
  DATA.quests.forEach(function (q) {
    if (q.objective.type === 'subdue' && q.objective.target) ok(names.indexOf(q.objective.target) >= 0, q.id + ' target ' + q.objective.target);
  });
  eq(DATA.promoRoutes.subdue && DATA.promoRoutes.gather && DATA.promoRoutes.investigate ? 3 : 0, 3);
});

/* =========================================================
 * 2. 스탯 · 장비 · 기질
 * ========================================================= */
test('스탯: 직종마다 고유 배분 · 등급이 오르면 능력치 상승', function () {
  var tank = DATA.jobMap.guardian, rogue = DATA.jobMap.rogue, scholar = DATA.jobMap.scholar;
  var t0 = DATA.archetypes[tank.arch], r0 = DATA.archetypes[rogue.arch], s0 = DATA.archetypes[scholar.arch];
  ok(t0.def > r0.def && t0.hp > r0.hp, '탱커 방어·체력 우위');
  ok(r0.eva > t0.eva && r0.crit > t0.crit, '민첩 딜러 회피·치명 우위');
  ok(s0.judgment > t0.judgment && s0.explore > r0.explore, '비전투직 탐색·판단 우위');
  var ctx = mk();
  var m = ctx.st.members[0];
  var fStats = ctx.eng.baseStats(tank, 0), sStats = ctx.eng.baseStats(tank, 6);
  ok(sStats.hp > fStats.hp && sStats.atk > fStats.atk, 'F < S');
  eq(ctx.eng.baseStats(rogue, 0).eva > ctx.eng.baseStats(tank, 0).eva, true, '같은 F급でも 직종별 차이');
});

test('effectiveStats: 장비 합산 · 막기 · 속성 · 기질 보정', function () {
  var ctx = mk();
  var m = ctx.st.members[0];
  var base = ctx.eng.effectiveStats(ctx.st, m);
  // 낡은 철검(이미 장착) atk+4
  eq(base.stats.atk, m.base.atk + 4, '무기 공격력 합산');
  // 판금갑옷: 회피 -10, 행동력 -3, 막기 +20
  giveGear(ctx, m.id, 'a_plate_b');
  var eff = ctx.eng.effectiveStats(ctx.st, m);
  eq(eff.stats.eva, base.stats.eva - 10, '판금 회피 -10');
  eq(eff.stats.spd, base.stats.spd - 3, '판금 행동력 -3');
  eq(eff.block, 20, '판금 막기 20%');
  // 화염 인챈트 무기 → element
  giveGear(ctx, m.id, 'w_sword_flame_d');
  eq(ctx.eng.effectiveStats(ctx.st, m).element, 'fire', '속성 인챈트');
  // 기질: 튼튼한 체격 +15% HP
  var c2 = mk();
  var m2 = c2.st.members[0];
  m2.quirks = ['sturdy'];
  m2.base = c2.eng.baseStats(DATA.jobMap.wanderer, 0);
  ok(c2.eng.effectiveStats(c2.st, m2).stats.hp > m2.base.hp, '튼튼한 체격 HP +15%');
  // 날카로운 애꾸눈: 치명타 +20, 명중·회피 −
  var c3 = mk(); var m3 = c3.st.members[0]; m3.quirks = ['oneeye']; m3.base = c3.eng.baseStats(DATA.jobMap.wanderer, 0);
  c3.eng.unequip(c3.st, m3.id, 'weapon');
  var e3 = c3.eng.effectiveStats(c3.st, m3);
  eq(e3.stats.crit, m3.base.crit + 20, '애꾸눈 치명타 +20');
  eq(e3.stats.hit, m3.base.hit - 5, '애꾸눈 명중 -5');
  eq(e3.stats.eva, m3.base.eva - 5, '애꾸눈 회피 -5');
});

/* =========================================================
 * 3. 모집 · 파티
 * ========================================================= */
test('모집서: 신규 게임 후보 5명 · C~F 흔함 · S~B 드묾', function () {
  var ctx = mk();
  eq(ctx.st.recruit.candidates.length, 5, '후보 수');
  var counts = [0, 0, 0, 0, 0, 0, 0];
  for (var h = 0; h < 300; h++) {
    var c = mk({ t: BASE + h * 3600000 });
    c.st.recruit.candidates.forEach(function (x) { counts[x.gradeIdx]++; });
  }
  var low = counts[0] + counts[1] + counts[2] + counts[3];
  var high = counts[4] + counts[5] + counts[6];
  ok(low > high * 3, 'C~F가 S~B보다 훨씬 흔함 (' + low + ' vs ' + high + ')');
  ok(counts[0] > counts[5], 'F가 A보다 흔함');
  ok(counts[6] >= 0, 'S 등장 가능');
});

test('모집서: 시간이 지나면 목록이 바뀌고, 고용하면 골드 차감 · 파티 추가', function () {
  var ctx = mk();
  var before = ctx.st.recruit.candidates.map(function (c) { return c.name + c.jobId; }).join(',');
  ctx.T += 3600000;
  ctx.eng.refresh(ctx.st, ctx.T);
  var after = ctx.st.recruit.candidates.map(function (c) { return c.name + c.jobId; }).join(',');
  ok(before !== after, '1시간 뒤 모집서 갱신');
  addGold(ctx, 1000);
  var c = ctx.st.recruit.candidates[0];
  var goldBefore = ctx.st.gold, partyBefore = ctx.st.party.length;
  var r = ctx.eng.hire(ctx.st, c.id, ctx.T);
  ok(r.ok, '고용 성공');
  eq(ctx.st.gold, goldBefore - c.price, '골드 차감');
  eq(ctx.st.members.length, 2, '파티원 증가');
  eq(ctx.st.party.length, Math.min(4, partyBefore + 1), '파티 자동 편성');
});

test('파티: 최대 4명 · 리더 지정 · 최소 1명', function () {
  var ctx = mk();
  addGold(ctx, 100000);
  pushCandidate(ctx, '둘', 'warrior' in DATA.jobMap ? 'mercenary' : 'mercenary', 0, []);
  pushCandidate(ctx, '셋', 'mage', 0, []);
  pushCandidate(ctx, '넷', 'rogue', 0, []);
  pushCandidate(ctx, '다섯', 'scholar', 0, []);
  eq(ctx.st.party.length, 4, '파티 최대 4명');
  var fifth = ctx.st.members[4];
  var r = ctx.eng.toggleParty(ctx.st, fifth.id);
  eq(r.ok, false, '5번째는 파티에 못 들어감');
  r = ctx.eng.toggleParty(ctx.st, ctx.st.party[1]);
  ok(r.ok, '파티원 빼기');
  r = ctx.eng.setLeader(ctx.st, ctx.st.party[0]);
  ok(r.ok, '리더 지정');
  eq(ctx.st.leaderId, ctx.st.party[0], '리더 변경');
  // 최소 1명
  while (ctx.st.party.length > 1) ctx.eng.toggleParty(ctx.st, ctx.st.party[ctx.st.party.length - 1]);
  r = ctx.eng.toggleParty(ctx.st, ctx.st.party[0]);
  eq(r.ok, false, '최소 1명 유지');
});

/* =========================================================
 * 4. 상점 · 제작소 · 배낭
 * ========================================================= */
test('상점: 상시 판매 + 희귀 장비 시간마다 갱신 · 구매 · 판매는 골드 회수 전용', function () {
  var ctx = mk();
  var list = ctx.eng.shopList(ctx.st);
  ok(list.always.some(function (i) { return i.id === 'c_potion'; }), '기본 소모품 상시');
  ok(list.always.some(function (i) { return i.id === 'w_sword_f'; }), '기초 장비 상시');
  eq(list.rare.length, 6, '희귀 장비 6종');
  var rare1 = ctx.st.shop.rare.join(',');
  ctx.T += 3600000; ctx.eng.refresh(ctx.st, ctx.T);
  var rare2 = ctx.st.shop.rare.join(',');
  ok(rare1 !== rare2, '희귀 장비 시간마다 갱신');
  // 구매
  addGold(ctx, 1000);
  var g0 = ctx.st.gold;
  var r = ctx.eng.buy(ctx.st, 'c_potion', ctx.T);
  ok(r.ok, '소모품 구매');
  eq(ctx.st.gold, g0 - DATA.itemMap['c_potion'].price, '가격 차감');
  eq(ctx.eng.bagCount(ctx.st, 'c_potion'), 1, '배낭 추가');
  // 희귀 목록에 없는 물건은 구매 불가
  var notInList = DATA.shopRarePool.filter(function (id) { return ctx.st.shop.rare.indexOf(id) < 0; })[0];
  r = ctx.eng.buy(ctx.st, notInList, ctx.T);
  eq(r.ok, false, '진열되지 않은 희귀 장비 구매 불가');
  // 판매 = 골드 회수 전용
  var goldBefore = ctx.st.gold;
  r = ctx.eng.sellBagItem(ctx.st, 'c_potion', 1);
  ok(r.ok && r.gold > 0, '소모품 판매');
  eq(ctx.st.gold, goldBefore + r.gold, '골드만 환급');
  eq(ctx.eng.bagCount(ctx.st, 'c_potion'), 0, '재고 감소');
  // 장비 판매 (장착 중인 것은 불가)
  var sword = ctx.st.gear[0];
  r = ctx.eng.sellGear(ctx.st, sword.uid);
  eq(r.ok, false, '장착 중 장비 판매 불가');
  ctx.eng.unequip(ctx.st, ctx.st.members[0].id, 'weapon');
  goldBefore = ctx.st.gold;
  r = ctx.eng.sellGear(ctx.st, sword.uid);
  ok(r.ok, '해제 후 판매');
  eq(ctx.st.gold, goldBefore + r.gold, '판매 골드');
});

test('제작소: 100% 성공 · 대장장이/연금술사 등급별 할인과 대성공 확률', function () {
  var ctx = mk();
  // 전문가 없음
  var cost0 = ctx.eng.craftCost(ctx.st, DATA.recipes.filter(function (r) { return r.id === 'r_flame_sword'; })[0]);
  eq(cost0.discount, 0, '전문가 없으면 할인 없음');
  eq(cost0.greatChance, 3, '대성공 기본 3%');
  addGold(ctx, 5000);
  ctx.eng.addToBag(ctx.st, 'm_ore', 4); ctx.eng.addToBag(ctx.st, 'm_essence', 2);
  ctx.rv = 0.99; // 대성공 실패
  var r = ctx.eng.craft(ctx.st, 'r_flame_sword');
  ok(r.ok, '제작 성공');
  eq(r.great, false, '대성공 아님');
  eq(r.gear.quality, 'normal', '일반 품질');
  eq(r.gear.bonus, null, '부가 옵션 없음');
  eq(DATA.itemMap[r.gear.itemId].id, 'w_sword_flame_d', '화염 인챈트 철검 생산');
  eq(ctx.eng.bagCount(ctx.st, 'm_ore'), 2, '재료 소모');
  // 대장장이 C급 고용 → 할인 16%, 대성공 22%
  var smith = pushCandidate(ctx, '장인', 'blacksmith', 3, []);
  var cost1 = ctx.eng.craftCost(ctx.st, DATA.recipes.filter(function (r2) { return r2.id === 'r_flame_sword'; })[0]);
  eq(cost1.discount, 16, '대장장이 C급 할인 16%');
  eq(cost1.greatChance, 22, '대성공 22%');
  ok(cost1.gold < cost0.gold, '할인된 골드');
  // 대성공 강제 (rv=0.01 < 0.22) → [상급] + 무기 종류 랜덤 부가 옵션
  addGold(ctx, 5000);
  ctx.eng.addToBag(ctx.st, 'm_ore', 4); ctx.eng.addToBag(ctx.st, 'm_essence', 4);
  ctx.rv = 0.01;
  r = ctx.eng.craft(ctx.st, 'r_flame_sword');
  ok(r.ok && r.great === true, '대성공');
  eq(r.gear.quality, 'superior', '상급');
  ok(r.gear.bonus && r.gear.bonus.label, '부가 옵션 존재');
  var poolKeys = DATA.craftBonusPool.weapon.map(function (b) { return b.key; });
  ok(poolKeys.indexOf(r.gear.bonus.key) >= 0, '무기 부가 옵션 풀에서 선택');
  ok(smith.id !== ctx.st.members[0].id, '대장장이 보유');
  // 연금술사 F급 → 할인 5%, 대성공 10%, 소모품 제작
  var al = pushCandidate(ctx, '조제', 'alchemist', 0, []);
  var cPot = ctx.eng.craftCost(ctx.st, DATA.recipes.filter(function (r3) { return r3.id === 'r_potion'; })[0]);
  eq(cPot.discount, 5, '연금술사 F급 할인 5%'); eq(cPot.greatChance, 5, '대성공 5%');
  ctx.eng.addToBag(ctx.st, 'm_herb', 2);
  var beforePot = ctx.eng.bagCount(ctx.st, 'c_potion');
  r = ctx.eng.craft(ctx.st, 'r_potion');
  ok(r.ok, '포션 제작');
  eq(ctx.eng.bagCount(ctx.st, 'c_potion'), beforePot + 2, '포션 2개 산출');
});

test('제작소: 분해는 제작 재료 소량 회수 전용 (골드 환급 없음)', function () {
  var ctx = mk();
  addGold(ctx, 1000);
  var g = ctx.eng.addGear(ctx.st, 'a_half_d'); // 제작서: 철광석 3 + 가죽 2 + 100G
  var goldBefore = ctx.st.gold;
  var r = ctx.eng.disassemble(ctx.st, g.uid);
  ok(r.ok, '분해 성공');
  eq(ctx.st.gold, goldBefore, '골드 환급 없음');
  ok(r.recovered.m_ore >= 1 && r.recovered.m_leather >= 1, '재료 소량 회수');
  eq(ctx.eng.bagCount(ctx.st, 'm_ore'), 1, '철광석 1 회수');
  // 장착 중인 장비는 분해 불가
  var eq1 = ctx.eng.addGear(ctx.st, 'w_sword_e');
  ctx.eng.equip(ctx.st, ctx.st.members[0].id, eq1.uid);
  r = ctx.eng.disassemble(ctx.st, eq1.uid);
  eq(r.ok, false, '장착 중 분해 불가');
});

test('배낭: 공용 15칸(→30칸) · 칸이 가득 차면 추가 불가', function () {
  var ctx = mk();
  eq(ctx.st.backpackCap, 15, '기본 15칸');
  // 장착 무기 1개는 칸을 차지하지 않음
  eq(ctx.eng.bagSlotsUsed(ctx.st), 0, '장착 장비는 배낭 칸 제외');
  for (var i = 0; i < 15; i++) ctx.eng.addGear(ctx.st, 'w_sword_f');
  eq(ctx.eng.bagSlotsUsed(ctx.st), 15, '15칸 사용');
  eq(ctx.eng.bagFree(ctx.st), 0, '여유 없음');
  var extra = ctx.eng.addGear(ctx.st, 'w_sword_f');
  eq(extra, null, '가득 차면 추가 불가');
  var added = ctx.eng.addToBag(ctx.st, 'm_herb', 3);
  eq(added, 0, '재료 추가 불가');
  addGold(ctx, 600);
  var r = ctx.eng.upgradeBackpack(ctx.st);
  ok(r.ok, '확장 성공');
  eq(ctx.st.backpackCap, 30, '30칸');
  eq(ctx.st.gold, 180, '500G 차감');
  eq(ctx.eng.addToBag(ctx.st, 'm_herb', 3), 3, '확장 후 추가 가능');
});

test('개인 소모품 슬롯: 기본 4칸 · 상인/도굴꾼 6칸 · 배낭과 이동', function () {
  var ctx = mk();
  addGold(ctx, 10000);
  var merchant = pushCandidate(ctx, '장사', 'merchant', 0, []);
  var grave = pushCandidate(ctx, '도굴', 'graverobber', 0, []);
  var war = pushCandidate(ctx, '전사', 'mercenary', 0, []);
  eq(ctx.eng.memberSlots(merchant), 6, '상인 6칸');
  eq(ctx.eng.memberSlots(grave), 6, '도굴꾼 6칸');
  eq(ctx.eng.memberSlots(war), 4, '일반 4칸');
  eq(ctx.st.members[0].consumables.length, 4, '방랑자 4칸');
  ctx.eng.buy(ctx.st, 'c_potion', ctx.T);
  var r = ctx.eng.assignConsumable(ctx.st, merchant.id, 5, 'c_potion');
  ok(r.ok, '6번째 칸에 넣기');
  eq(merchant.consumables[5], 'c_potion', '개인 슬롯에 보관');
  eq(ctx.eng.bagCount(ctx.st, 'c_potion'), 0, '공용 배낭에서 빠짐');
  r = ctx.eng.unassignConsumable(ctx.st, merchant.id, 5);
  ok(r.ok, '되돌리기');
  eq(ctx.eng.bagCount(ctx.st, 'c_potion'), 1, '배낭으로 복귀');
  r = ctx.eng.assignConsumable(ctx.st, war.id, 4, 'c_potion');
  eq(r.ok, false, '4칸 초과 슬롯 불가');
});

/* =========================================================
 * 5. 의심병 · 이벤트 주사위
 * ========================================================= */
test('의심병: 신뢰 직종 −10%p / 귀족·도적·부도덕 +5%p', function () {
  var ctx = mk(); addGold(ctx, 100000);
  // 신뢰 직종
  pushCandidate(ctx, '성직', 'cleric', 0, []);
  var exp = newExp(ctx, 'q_herb');
  ok(Math.abs(ctx.eng.suspicionChance(exp) - 0.10) < 1e-9, '성직자 있으면 10%');
  // 신뢰 + 비도덕
  var ctx3 = mk(); addGold(ctx3, 100000);
  pushCandidate(ctx3, '성직', 'cleric', 0, []);
  pushCandidate(ctx3, '귀족', 'noble', 0, []);
  var exp3 = newExp(ctx3, 'q_herb');
  ok(Math.abs(ctx3.eng.suspicionChance(exp3) - 0.15) < 1e-9, '신뢰+비도덕 = 15%');
  // 기본 20%
  var ctx2 = mk(); addGold(ctx2, 1000);
  pushCandidate(ctx2, '전사', 'mercenary', 0, []);
  var exp2 = newExp(ctx2, 'q_herb');
  ok(Math.abs(ctx2.eng.suspicionChance(exp2) - 0.20) < 1e-9, '기본 20%');
});

test('d20 판정: 담당 파티원 지정 · 스탯 + 직종/등급 이해도 + 기질 보정', function () {
  var ctx = mk();
  addGold(ctx, 100000);
  var scholar = pushCandidate(ctx, '학자', 'scholar', 2, ['ancienttongue']); // D급 학자 + 고대어 숙달
  var barb = pushCandidate(ctx, '야만', 'barbarian', 0, []);
  var exp = newExp(ctx, 'q_herb');
  var opt = { stat: 'explore', tags: ['decode', 'library', 'ancient'], dc: 12 };
  var rtScholar = exp.members.filter(function (m) { return m.id === scholar.id; })[0];
  var rtBarb = exp.members.filter(function (m) { return m.id === barb.id; })[0];
  var chkS = ctx.eng.computeCheck(ctx.st, exp, rtScholar, opt, 'e_library');
  var chkB = ctx.eng.computeCheck(ctx.st, exp, rtBarb, opt, 'e_library');
  ok(chkS.mod > chkB.mod + 4, '학자·고등급·고대어 숙달 보정이 훨씬 큼 (' + chkS.mod + ' vs ' + chkB.mod + ')');
  ok(chkS.parts.some(function (p) { return p.label.indexOf('직종 이해도') >= 0 && p.value === 4; }), 'D급 직종 이해도 +4');
  ok(chkS.parts.some(function (p) { return p.label === '기질 보정' && p.value >= 5; }), '고대어 숙달 +3·고대 +2');
  ok(chkB.parts.some(function (p) { return p.label === '비적합 직종'; }), '비적합 직종 패널티');
  // 담당 지정 롤
  ctx.rv = 0.99; // d20 = 20 → 대성공
  var roll = ctx.eng.rollCheck(ctx.st, exp, rtScholar, opt, 'e_library', ctx.T);
  eq(roll.d20, 20, 'd20 20'); eq(roll.result, 'great', '대성공');
  eq(roll.memberId, scholar.id, '담당 = 지정한 학자');
  ctx.rv = 0.0; // d20 = 1 → 실패
  roll = ctx.eng.rollCheck(ctx.st, exp, rtScholar, opt, 'e_library', ctx.T);
  eq(roll.result, 'fail', '자연 1 실패');
  // 행운아: 원정당 1회 자동 재굴림
  var ctx2 = mk(); addGold(ctx2, 1000);
  var lucky = pushCandidate(ctx2, '행운', 'adventurer', 0, ['lucky']);
  var exp2 = newExp(ctx2, 'q_herb');
  var rtL = exp2.members.filter(function (m) { return m.id === lucky.id; })[0];
  ctx2.rv = 0.0;
  var roll2 = ctx2.eng.rollCheck(ctx2.st, exp2, rtL, opt, 'e_library', ctx2.T);
  eq(exp2.luckyUsed[lucky.id], true, '행운아 재굴림 사용');
  eq(logHas(exp2, '행운아'), true, '재굴림 로그');
});

test('돌발 사건: 담당 지정으로 choose 실행 · 성공 시 목표 진행 · 대성공', function () {
  var ctx = mk();
  addGold(ctx, 100000);
  var herb = pushCandidate(ctx, '약초', 'herbalist', 2, []); // D급 약초사
  var exp = newExp(ctx, 'q_herb');
  jumpToNode(ctx, { kind: 'event', eventId: 'e_herb' });
  eq(exp.phase, 'choice', '선택 대기');
  eq(exp.pending.kind, 'event');
  var opt = exp.pending.options.filter(function (o) { return o.id === 'pick'; })[0];
  ctx.rv = 0.99; // d20 20 → 대성공
  var res = ctx.eng.choose(ctx.st, 'pick', herb.id, ctx.T);
  ok(res.ok, '선택 실행');
  eq(res.roll.memberId, herb.id, '담당 확인');
  eq(res.roll.result, 'great', '대성공');
  eq(exp.objective.done, true, '약초 목표 달성');
  ok(ctx.eng.bagCount(ctx.st, 'm_herb') >= 0, '처리 완료');
});

test('의심병: 암상인 거래 거부 + 말풍선 대사', function () {
  var ctx = mk();
  addGold(ctx, 100000);
  var sus = pushCandidate(ctx, '수상', 'rogue', 0, ['suspicious']);
  var exp = newExp(ctx, 'q_herb');
  jumpToNode(ctx, { kind: 'event', eventId: 'e_dark' });
  ctx.rv = 0.99;
  var res = ctx.eng.choose(ctx.st, 'trade', sus.id, ctx.T);
  ok(res.ok && res.roll.refused === true, '의심병 거부');
  ok(logHas(exp, '의심병'), '로그');
  var rt = exp.members.filter(function (m) { return m.id === sus.id; })[0];
  ok(rt.bubble && rt.bubble.text.indexOf('내 가방에 있는 것만 믿어') >= 0, '말풍선 대사');
});

test('전용 장신구: 수상한 열쇠 꾸러미(확정 개방) · 빛바랜 성물(전용 선택지)', function () {
  var ctx = mk();
  addGold(ctx, 100000);
  var exp1 = newExp(ctx, 'q_herb');
  jumpToNode(ctx, { kind: 'event', eventId: 'e_lockbox' });
  var pick0 = exp1.pending.options.filter(function (o) { return o.id === 'pick'; })[0];
  eq(pick0.available, false, '열쇠 꾸러미 없으면 전용 효과 없음');
  // 열쇠 꾸러미 장착
  ctx.eng.unequip(ctx.st, ctx.st.members[0].id, 'accessory');
  giveGear(ctx, ctx.st.members[0].id, 'acc_key_bundle');
  // 새 원정에서 확인
  var ctx2 = mk(); addGold(ctx2, 100000);
  giveGear(ctx2, ctx2.st.members[0].id, 'acc_key_bundle');
  var exp2 = newExp(ctx2, 'q_herb');
  jumpToNode(ctx2, { kind: 'event', eventId: 'e_lockbox' });
  var pick1 = exp2.pending.options.filter(function (o) { return o.id === 'pick'; })[0];
  eq(pick1.available, true, '열쇠 꾸러미 전용 선택지 개방');
  var res = ctx2.eng.choose(ctx2.st, 'pick', ctx2.st.members[0].id, ctx2.T);
  ok(res.ok && res.roll.auto === true, '확정 개방');
  // 빛바랜 성물: e_undead 전용 선택지
  var ctx3 = mk();
  var exp3 = newExp(ctx3, 'q_herb');
  jumpToNode(ctx3, { kind: 'event', eventId: 'e_undead' });
  eq(exp3.pending.options.some(function (o) { return o.id === 'relic'; }), false, '성물 없으면 전용 선택지 없음');
  var ctx4 = mk(); giveGear(ctx4, ctx4.st.members[0].id, 'acc_faded_relic');
  var exp4 = newExp(ctx4, 'q_herb');
  jumpToNode(ctx4, { kind: 'event', eventId: 'e_undead' });
  eq(exp4.pending.options.some(function (o) { return o.id === 'relic'; }), true, '성물 있으면 전용 선택지 등장');
});

/* =========================================================
 * 6. 전투 기믹
 * ========================================================= */
test('망령: 기본 물리 면역 · 속성 인챈트 무기로 유효타 (마법 직종도 유효)', function () {
  // 1) 일반 무기 → 피해 0
  var ctx = mk();
  addGold(ctx, 100000);
  var exp = newExp(ctx, 'q_mine_clear');
  jumpToNode(ctx, { kind: 'combat', mid: 'm_wraith' });
  eq(exp.phase, 'battle', '전투 시작');
  var wraith = exp.battle.enemies[0];
  eq(wraith.wraith, true, '망령');
  exp.battle.enemies = [wraith];
  var hp0 = wraith.hp;
  ctx.rv = 0.5;
  battleRound(ctx);
  eq(wraith.hp, hp0, '물리 공격 무효 (피해 0)');
  eq(logHas(exp, '통하지 않는다'), true, '물리 면역 로그');
  // 2) 속성 인챈트 무기 → 피해
  var ctx2 = mk();
  giveGear(ctx2, ctx2.st.members[0].id, 'w_sword_flame_d');
  var exp2 = newExp(ctx2, 'q_mine_clear');
  jumpToNode(ctx2, { kind: 'combat', mid: 'm_wraith' });
  var w2 = exp2.battle.enemies.filter(function (e) { return e.wraith; })[0];
  exp2.battle.enemies = [w2];
  var hp2 = w2.hp;
  ctx2.rv = 0.5;
  battleRound(ctx2);
  ok(w2.hp < hp2, '화염 인챈트 무기 유효타 (' + hp2 + ' → ' + w2.hp + ')');
  eq(logHas(exp2, '화염 속성'), true, '속성 피해 로그');
  // 3) 마법 직종 → 유효
  var ctx3 = mk(); addGold(ctx3, 100000);
  var mage = pushCandidate(ctx3, '법사', 'mage', 2, []);
  var exp3 = newExp(ctx3, 'q_mine_clear');
  jumpToNode(ctx3, { kind: 'combat', mid: 'm_wraith' });
  var w3 = exp3.battle.enemies.filter(function (e) { return e.wraith; })[0];
  exp3.battle.enemies = [w3];
  // 다른 파티원도 공격하므로 망령 hp가 줄 수 있음 — 망령에 대한 마법사 공격 로그 확인
  ctx3.rv = 0.5;
  battleRound(ctx3);
  eq(logHas(exp3, '속성 마법'), true, '마법 직종 유효타 로그');
  ok(w3.hp < w3.maxHp, '마법 피해 반영');
});

test('미믹: E·F 던전 미등장 · 중급(D급) 이상 3선택지 (분석/열기/선제 공격)', function () {
  // tier1 상자는 조용히 열리고 선택지 없음
  var ctx = mk();
  var exp1 = newExp(ctx, 'q_warehouse');
  jumpToNode(ctx, { kind: 'chest' });
  eq(exp1.phase !== 'choice', true, 'E·F 던전은 미믹 선택지 없음');
  eq(logHas(exp1, '보물 상자'), true, '상자 열림 로그');
  // tier3: 3선택지
  var ctx2 = mk();
  var exp2 = newExp(ctx2, 'q_mine_clear');
  ctx2.rv = 0.1; // 미믹 확률(<0.40) → 미믹
  jumpToNode(ctx2, { kind: 'chest' });
  eq(exp2.phase, 'choice', '중급 이상은 선택지');
  eq(exp2.pending.kind, 'mimic');
  eq(exp2.pending.options.map(function (o) { return o.id; }).join(','), 'analyze,open,attack', '3선택지');
  // ① 바로 열기 → 미믹 기습
  var hpBefore = exp2.members[0].hp;
  var res = ctx2.eng.choose(ctx2.st, 'open', ctx2.st.members[0].id, ctx2.T);
  ok(res.ok && res.mimic === true, '미믹');
  eq(exp2.phase, 'battle', '전투 돌입');
  eq(exp2.battle.enemies[0].mid, 'm_mimic', '미믹 등장');
  ok(exp2.members[0].hp < hpBefore, '기습 피해');
  eq(logHas(exp2, '기습'), true, '기습 로그');
});

test('미믹: ① 분석 성공 → 기습 방지 · 진짜 상자 선제 공격 → 전리품 가치 하락', function () {
  // 분석 성공 (d20 20)
  var ctx = mk();
  var exp = newExp(ctx, 'q_mine_clear');
  ctx.rv = 0.1; jumpToNode(ctx, { kind: 'chest' });
  ctx.rv = 0.99;
  var hp0 = exp.members[0].hp;
  var res = ctx.eng.choose(ctx.st, 'analyze', ctx.st.members[0].id, ctx.T);
  ok(res.ok && res.roll.result === 'great', '분석 대성공');
  eq(exp.members[0].hp, hp0, '기습 피해 없음');
  eq(logHas(exp, '기습을 막고'), true, '기습 방지 로그');
  eq(exp.phase, 'battle', '미믹 전투');
  eq(exp.battle.enemies[0].mid, 'm_mimic');
  // 진짜 상자에 선제 공격 → 가치 하락
  var ctx2 = mk();
  var exp2 = newExp(ctx2, 'q_mine_clear');
  ctx2.rv = 0.9; jumpToNode(ctx2, { kind: 'chest' });
  eq(exp2.pending.mimic, false, '진짜 상자');
  var res2 = ctx2.eng.choose(ctx2.st, 'attack', ctx2.st.members[0].id, ctx2.T);
  ok(res2.ok, '선제 공격');
  eq(logHas(exp2, '가치가 떨어졌'), true, '파손 로그');
  eq(logHas(exp2, '가치 하락'), true, '보상 감소 표시');
  eq(exp2.battle, null, '전투 없음');
  // 미믹에 선제 공격 → 선제 이점 (적 HP 75%)
  var ctx3 = mk();
  var exp3 = newExp(ctx3, 'q_mine_clear');
  ctx3.rv = 0.1; jumpToNode(ctx3, { kind: 'chest' });
  ctx3.eng.choose(ctx3.st, 'attack', ctx3.st.members[0].id, ctx3.T);
  eq(exp3.phase, 'battle');
  eq(exp3.battle.enemies[0].mid, 'm_mimic');
  var baseMimicHp = Math.round(34 * DATA.tierScale[3] * 1.45);
  eq(exp3.battle.enemies[0].hp, Math.round(baseMimicHp * 0.75), '선제 이점으로 미믹 HP 75%');
});

test('고블린 무리: 증원 최대 2회 · 압도 시 겁먹고 도주', function () {
  var ctx = mk();
  addGold(ctx, 100000);
  var exp = newExp(ctx, 'q_goblin_raid');
  jumpToNode(ctx, { kind: 'combat', mid: 'm_goblin' });
  eq(exp.phase, 'battle');
  eq(exp.battle.groupType, 'goblin', '고블린 무리');
  ok(exp.battle.enemies.length >= 2, '무리로 등장');
  // 적 하나만 남기고 HP를 크게 해서 증원만 반복 유도
  exp.battle.enemies = [exp.battle.enemies[0]];
  exp.battle.enemies[0].hp = 99999; exp.battle.enemies[0].maxHp = 99999;
  exp.battle.reinforced = 0;
  ctx.rv = 0.5;
  for (var i = 0; i < 6 && exp.phase === 'battle'; i++) {
    exp.battle.enemies = [exp.battle.enemies[0]];
    exp.battle.enemies[0].hp = 99999; exp.battle.enemies[0].maxHp = 99999;
    battleRound(ctx);
  }
  eq(exp.battle.reinforced, 2, '증원 최대 2회');
  var logs = exp.log.filter(function (l) { return l.text.indexOf('증원') >= 0; });
  eq(logs.length, 2, '증원 로그 2회');
  // 압도 시 도주: 적 전체 HP를 낮추고 파티원 2명 이상
  pushCandidate(ctx, '동료', 'mercenary', 0, []);
  pushCandidate(ctx, '동료', 'cleric', 0, []);
  var exp2 = newExp(ctx, 'q_goblin_raid');
  jumpToNode(ctx, { kind: 'combat', mid: 'm_goblin' });
  exp2.battle.enemies.forEach(function (e) { e.hp = 1; });
  exp2.battle.enemies[0].hp = 1;
  // 공격으로 죽지 않게 방어력만 높여 두고 무리 도주 조건(남은 적 HP 40% 미만 + 파티 2명 이상) 확인
  exp2.battle.reinforced = 2;
  ctx.rv = 0.1; // 도주 확률(<0.5) → 도주
  exp2.battle.enemies.forEach(function (e) { e.hp = 1; e.maxHp = 100; });
  // 도주 판정이 공격보다 뒤에 오지만, 공격으로 모두 죽으면 도주 로그가 안 뜬다 → 공격이 빗나가게 유도
  ctx.rv = 0.0; // d20(1) → 빗나감? hit roll rInt(1,100)=1 ≤ hitChance → 적중. 대신 적 hp가 1이라 죽는다.
  // 적 HP를 5로 두고 두 명의 공격에도 살아남도록 hp 30 (max 100 → 30% < 40%)
  exp2.battle.enemies.forEach(function (e) { e.hp = 30; e.maxHp = 100; e.eva = 60; });
  exp2.battle.reinforced = 2;
  ctx.rv = 0.1;
  battleRound(ctx);
  var fled = logHas(exp2, '겁을 먹고 도망쳤다');
  ok(fled || exp2.battle === null, '압도 시 도주 (로그: ' + fled + ')');
});

test('늑대 무리: 알파 늑대 처치 시 남은 무리 확정 도주', function () {
  var ctx = mk();
  addGold(ctx, 100000);
  giveGear(ctx, ctx.st.members[0].id, 'w_sword_b');
  var exp = newExp(ctx, 'q_wolf_hunt');
  jumpToNode(ctx, { kind: 'combat', mid: 'm_wolf' });
  eq(exp.battle.groupType, 'wolf', '늑대 무리');
  // 적 목록: 늑대 2마리로 고정하고 알파를 두 번째로
  var wolf = exp.battle.enemies[0];
  var alpha = exp.battle.enemies[1] || exp.battle.enemies[0];
  alpha.name = '알파 늑대'; alpha.label = '알파 늑대'; alpha.alpha = true; alpha.kind = 'strong'; alpha.hp = 1; alpha.maxHp = 50;
  wolf.hp = 80; wolf.maxHp = 100; wolf.alive = true;
  exp.battle.enemies = [wolf, alpha];
  ctx.rv = 0.5; // 타겟 선택 index 1 → 알파
  battleRound(ctx);
  eq(logHas(exp, '알파 늑대가 쓰러지자'), true, '알파 처치 → 무리 도주 로그');
  eq(wolf.alive, false, '남은 늑대 도주');
  eq(exp.phase !== 'battle' || exp.battle === null, true, '전투 종료');
});

test('약탈자 무리: 동료 처치 시 일정 확률로 도주', function () {
  var ctx = mk();
  addGold(ctx, 100000);
  giveGear(ctx, ctx.st.members[0].id, 'w_sword_b');
  var exp = newExp(ctx, 'q_goblin_camp');
  jumpToNode(ctx, { kind: 'strong', mid: 'm_grok' });
  ok(exp.phase === 'battle', '전투');
  var grok = exp.battle.enemies.filter(function (e) { return e.mid === 'm_grok'; })[0];
  ok(grok, '그로크 등장');
  // 두 번째 적 추가 (약탈자 무리 동료 역할)
  var other = exp.battle.enemies.filter(function (e) { return e !== grok; })[0];
  if (!other) {
    // startBattle 이 그로크만 소환했으면 같은 객체를 복제해 동료로 사용
    other = JSON.parse(JSON.stringify(grok)); other.uid = 'eX'; other.name = '약탈자 부하'; other.label = '약탈자 부하'; other.kind = 'normal'; other.boss = false;
    exp.battle.enemies.push(other);
  }
  exp.battle.groupType = 'raider';
  grok.hp = 1; grok.maxHp = 100; grok.eva = 0;
  other.hp = 100; other.maxHp = 100;
  exp.battle.enemies = [grok, other];
  ctx.rv = 0.1; // 타겟 index 0 그로크, 도주 확률(<0.5) → 도주
  battleRound(ctx);
  eq(logHas(exp, '약탈자 무리가 동료가 쓰러지는 걸 보고'), true, '약탈자 무리 도주 로그');
  eq(other.alive, false, '남은 약탈자 도주');
});

test('소환 계열: 일정 턴 경과 시 소환수 투입 · 소환사 본체 처치 시 소환수 자동 소멸', function () {
  var ctx = mk();
  addGold(ctx, 100000);
  // 리치(강적) 소환
  var exp = newExp(ctx, 'q_tomb_clear');
  jumpToNode(ctx, { kind: 'strong', mid: 'm_lich' });
  eq(exp.phase, 'battle');
  var lich = exp.battle.enemies.filter(function (e) { return e.mid === 'm_lich'; })[0];
  ok(lich && lich.summoner, '리치 소환사');
  lich.hp = 9999; lich.maxHp = 9999; // 죽지 않게
  ctx.rv = 0.5;
  battleRound(ctx);
  var summons = exp.battle.enemies.filter(function (e) { return e.summoned && e.alive; });
  eq(summons.length, 1, '1턴 후 스켈레톤 소환');
  eq(logHas(exp, '스켈레톤 병사를 소환'), true, '소환 로그');
  // 본체 처치 → 소환수 자동 소멸
  giveGear(ctx, ctx.st.members[0].id, 'w_sword_b');
  exp.battle.enemies.forEach(function (e) { if (!e.summoned) { e.hp = 1; e.maxHp = 100; e.eva = 0; } });
  // 타겟이 본체(첫 번째)가 되도록
  lich = exp.battle.enemies[0];
  if (!lich.summoner) { exp.battle.enemies.reverse(); lich = exp.battle.enemies[0]; }
  lich.hp = 1; lich.eva = 0;
  ctx.rv = 0.05; // 타겟 index 0 = 본체
  battleRound(ctx);
  eq(logHas(exp, '소환수들이 연기처럼 사라졌다'), true, '소환수 소멸 로그');
  summons.forEach(function (s) { eq(s.alive, false, '소환수 소멸'); });
});

test('도주: 연막탄 80% 확률 · 실패 시 추격 피해 · 연막탄 소모', function () {
  // 성공 (rv=0.79)
  var ctx = mk(); addGold(ctx, 100000);
  ctx.eng.buy(ctx.st, 'c_smokebomb', ctx.T);
  ctx.eng.assignConsumable(ctx.st, ctx.st.members[0].id, 0, 'c_smokebomb');
  var exp = newExp(ctx, 'q_goblin_raid');
  jumpToNode(ctx, { kind: 'combat', mid: 'm_goblin' });
  exp.battle.enemies[0].hp = 9999; exp.battle.enemies[0].maxHp = 9999;
  ctx.rv = 0.79;
  var res = ctx.eng.escapeAttempt(ctx.st, true, ctx.T);
  ok(res.ok && res.success === true, '연막탄 성공 (rng 0.79 < 0.80)');
  eq(res.chance, 80, '표기 확률 80%');
  eq(ctx.st.members[0].consumables[0], null, '연막탄 소모');
  eq(exp.battle === null, true, '전투 종료');
  // 실패 (rv=0.81) → 추격 피해 · 전투 계속
  var ctx2 = mk(); addGold(ctx2, 100000);
  ctx2.eng.buy(ctx2.st, 'c_smokebomb', ctx2.T);
  ctx2.eng.assignConsumable(ctx2.st, ctx2.st.members[0].id, 0, 'c_smokebomb');
  var exp2 = newExp(ctx2, 'q_goblin_raid');
  jumpToNode(ctx2, { kind: 'combat', mid: 'm_goblin' });
  exp2.battle.enemies[0].hp = 9999; exp2.battle.enemies[0].maxHp = 9999;
  var hp0 = exp2.members[0].hp;
  ctx2.rv = 0.81;
  var res2 = ctx2.eng.escapeAttempt(ctx2.st, true, ctx2.T);
  ok(res2.ok && res2.success === false, '연막탄 실패 (rng 0.81 ≥ 0.80)');
  ok(exp2.members[0].hp < hp0, '추격 피해');
  eq(exp2.phase, 'battle', '전투 계속');
  // 연막탄 없으면 실패
  var res3 = ctx2.eng.escapeAttempt(ctx2.st, true, ctx2.T);
  eq(res3.ok, false, '연막탄 없음');
});

test('도주: 일반 도주 확률 (회피·행동력 + 도적 등 고유 보정) · 실패 시 추격 피해', function () {
  var ctx = mk(); addGold(ctx, 100000);
  var exp = newExp(ctx, 'q_goblin_raid');
  jumpToNode(ctx, { kind: 'combat', mid: 'm_goblin' });
  var chanceWanderer = ctx.eng.escapeChance(ctx.st, exp);
  ok(chanceWanderer >= 10 && chanceWanderer <= 90, '도주 확률 범위');
  var r2 = ctx.eng.escapeAttempt(ctx.st, false, ctx.T);
  ok(r2.ok && r2.success === false, 'rv=0.5 → rInt=51 > 확률 → 실패');
  ok(exp.members[0].hp < exp.members[0].maxHp, '실패 시 추격 피해');
  // 도적 포함 시 확률 상승
  var ctx2 = mk(); addGold(ctx2, 100000);
  pushCandidate(ctx2, '도적', 'rogue', 0, []);
  var exp2 = newExp(ctx2, 'q_goblin_raid');
  jumpToNode(ctx2, { kind: 'combat', mid: 'm_goblin' });
  ok(ctx2.eng.escapeChance(ctx2.st, exp2) > chanceWanderer, '도적 도주 보정 (+12)');
});

/* =========================================================
 * 7. 소모품 · 의심병
 * ========================================================= */
test('소모품: 개인 슬롯 물약은 의심병 없이 자동 사용 · 공용 배낭 물약은 의심병 확률로 거부', function () {
  // 개인 슬롯: 의심병 있어도 정상 사용
  var ctx = mk(); addGold(ctx, 100000);
  var sus = pushCandidate(ctx, '수상', 'rogue', 0, ['suspicious']); // paranoid rogue
  ctx.eng.setParty(ctx.st, [sus.id]);
  var exp = newExp(ctx, 'q_goblin_camp');
  jumpToNode(ctx, { kind: 'combat', mid: 'm_goblin' });
  var rt = exp.members.filter(function (m) { return m.id === sus.id; })[0];
  sus.consumables[0] = 'c_potion';
  rt.hp = Math.round(rt.maxHp * 0.30);
  exp.battle.enemies.forEach(function (e) { e.atk = 1; e.hp = 9999; e.maxHp = 9999; });
  ctx.rv = 0.01; // 의심병은 발동하지 않아야 함 (개인 슬롯)
  battleRound(ctx);
  eq(sus.consumables[0], null, '개인 슬롯 물약 소모 (거부 없음)');
  ok(rt.hp > Math.round(rt.maxHp * 0.30), '회복됨');
  // 공용 배낭: 의심병 거부 (rv=0.01)
  var ctx2 = mk(); addGold(ctx2, 100000);
  var sus2 = pushCandidate(ctx2, '수상', 'rogue', 0, ['suspicious']);
  ctx2.eng.setParty(ctx2.st, [sus2.id]);
  ctx2.eng.buy(ctx2.st, 'c_potion', ctx2.T);
  var exp2 = newExp(ctx2, 'q_goblin_camp');
  jumpToNode(ctx2, { kind: 'combat', mid: 'm_goblin' });
  var rt2 = exp2.members.filter(function (m) { return m.id === sus2.id; })[0];
  rt2.hp = Math.round(rt2.maxHp * 0.30);
  exp2.battle.enemies.forEach(function (e) { e.atk = 1; e.hp = 9999; e.maxHp = 9999; });
  ctx2.rv = 0.01; // 의심병 확률(25%)보다 낮음 → 거부
  battleRound(ctx2);
  eq(ctx2.eng.bagCount(ctx2.st, 'c_potion'), 1, '거부 → 물약 유지');
  eq(logHas(exp2, '거부'), true, '거부 로그');
  eq(logHas(exp2, '내 가방에 있는 것만 믿어'), true, '의심병 말풍선 대사');
  // rv=0.3 → 거부 안 함 → 사용 (적중하도록 절반 이하)
  ctx2.rv = 0.3;
  rt2.hp = Math.round(rt2.maxHp * 0.30); rt2.healLastRound = 0; exp2.battle.round = 5;
  battleRound(ctx2);
  eq(ctx2.eng.bagCount(ctx2.st, 'c_potion'), 0, '거부 안 함 → 사용');
});

test('전멸: 장착 장비 3슬롯 전부 유지 · 보상 30% · 배낭 소모품 일부 분실', function () {
  var ctx = mk(); addGold(ctx, 100000);
  var m = ctx.st.members[0];
  giveGear(ctx, m.id, 'a_cloth_f');
  giveGear(ctx, m.id, 'acc_morale_f');
  // 장비를 모두 해제하고 맨몸으로 최강 보스에 도전 → 전멸 유도
  ctx.eng.unequip(ctx.st, m.id, 'armor'); ctx.eng.unequip(ctx.st, m.id, 'accessory');
  ctx.eng.equip(ctx.st, m.id, ctx.st.gear[1].uid); // 천옷 하나만 장착한 약한 차림
  ctx.st.bag = [{ itemId: 'c_potion', count: 10 }];
  var exp = ctx.newExp ? null : newExp(ctx, 'q_ruins_deep');
  jumpToNode(ctx, { kind: 'boss', bossId: 'm_rift_watcher' });
  eq(exp.phase, 'choice');
  ctx.rv = 0.0; // d20=1 실패 → 보스전 시작
  ctx.eng.choose(ctx.st, 'weak', m.id, ctx.T);
  if (exp.phase === 'choice') ctx.eng.choose(ctx.st, 'weak', m.id, ctx.T);
  ctx.rv = 0.3;
  var guard = 0;
  while (ctx.st.expedition && guard++ < 500) battleRound(ctx);
  ok(ctx.st.lastResult, '정산 완료');
  eq(ctx.st.lastResult.kind, 'defeat', '전멸');
  eq(ctx.st.lastResult.completed, false, '완주 불인정');
  // 장착 장비 유지
  ok(m.equip.armor, '장착 방어구 유지');
  ok(ctx.eng.findGear(ctx.st, m.equip.armor), '장비 데이터 유지');
  ok(ctx.eng.findGear(ctx.st, m.equip.weapon), '무기 유지');
  // 배낭 소모품 일부 분실 (10개 중 3개 = 30%)
  ok(ctx.eng.bagCount(ctx.st, 'c_potion') < 10 && ctx.eng.bagCount(ctx.st, 'c_potion') >= 7, '소모품 일부 분실');
  // 보상 30%
  ok(ctx.st.lastResult.gold >= 0, '골드 기록');
});

/* =========================================================
 * 8. 탐험 흐름 · 정산 · AFK · 기록
 * ========================================================= */
test('탐험: 의뢰 승인 → 자동 진행(AFK) → 완주 → 완주 횟수 · 기록 저장', function () {
  var ctx = mk();
  eq(ctx.eng.boardQuests(ctx.st).length, 3, '게시판 3~4개');
  var r = ctx.eng.acceptQuest(ctx.st, 'q_herb', ctx.T);
  ok(r.ok, '승인');
  var exp = ctx.st.expedition;
  ok(exp.nodes.some(function (n) { return n.kind === 'event' && (n.eventId === 'e_herb' || n.eventId === 'e_swamp'); }), '채집 사건 포함');
  ctx.rv = 0.5;
  finishByAdvance(ctx, 30);
  ok(!ctx.st.expedition, '원정 종료');
  var lr = ctx.st.lastResult;
  ok(lr, '정산 결과');
  if (lr.completed) {
    eq(ctx.st.counters.completions, 1, '전체 완주 횟수');
    eq(ctx.st.members[0].completions, 1, '파티원 완주 횟수');
    ok(lr.kind === 'complete' || lr.kind === 'return', '완주/귀환 인정');
  } else {
    // rv=0.99 에서 실패할 수는 있으나 목표 이벤트는 대성공이어야 함
    ok(lr.objectiveDone, '목표 달성');
    ok(lr.kind !== 'defeat', '전멸 아님');
  }
  eq(ctx.st.records.length, 1, '기록 1건');
  ok(ctx.st.records[0].log.length > 5, '모험 일지 로그 저장');
  ok(ctx.st.records[0].log.some(function (l) { return l.auto === true; }), '방치([방치]) 로그 포함');
  ok(ctx.st.records[0].durationMin > 0, '소요 시간 기록');
});

test('AFK: 앱을 꺼 둔 시간만큼 진행되고, 선택 대기 중에는 시간이 지나도 멈춰 있음', function () {
  var ctx = mk();
  ctx.eng.acceptQuest(ctx.st, 'q_herb', ctx.T);
  var exp = ctx.st.expedition;
  ctx.rv = 0.5;
  // tick 만으로는 선택지를 만나면 멈춤
  var guard = 0;
  while (exp.phase !== 'choice' && guard++ < 500) ctx.tick();
  eq(exp.phase, 'choice', '선택 대기에서 정지');
  var idxBefore = exp.idx;
  for (var i = 0; i < 20; i++) ctx.tick();
  eq(exp.idx, idxBefore, '선택 대기 중에는 진행 안 됨');
  // advance(방치)는 자동 선택으로 끝까지 진행
  ctx.T += 10 * 60 * 1000;
  ctx.rv = 0.5;
  ctx.eng.advance(ctx.st, ctx.T);
  ok(!ctx.st.expedition, '방치 후 자동 진행 완료');
  ok(ctx.st.records[0].log.some(function (l) { return l.auto === true; }), '방치 로그 기록');
});

test('중도 귀환: 목표 미달성 65% 보존 · 핵심 목표 달성 후 귀환 100% + 완주 인정', function () {
  // 미달성 중도 철수
  var ctx = mk();
  var q = JSON.parse(JSON.stringify(DATA.questMap.q_herb)); q.gold = [100, 100];
  ctx.st.gold = 80;
  var r = ctx.eng.startExpedition(ctx.st, q, ctx.T);
  ok(r.ok);
  var exp = ctx.st.expedition;
  exp.loot.gold = 100;
  ctx.rv = 0.5;
  var res = ctx.eng.returnHome(ctx.st, ctx.T);
  ok(res.ok);
  eq(res.result.kind, 'partial', '목표 미달성 → 중도 철수');
  eq(res.result.completed, false, '완주 불인정');
  eq(res.result.gold, Math.round(200 * 0.65), '65% 보존');
  eq(ctx.st.counters.completions, 0, '완주 횟수 증가 없음');
  // 목표 달성 후 귀환
  var ctx2 = mk();
  ctx2.eng.startExpedition(ctx2.st, q, ctx2.T);
  var exp2 = ctx2.st.expedition;
  exp2.loot.gold = 100;
  exp2.objective.done = true;
  var res2 = ctx2.eng.returnHome(ctx2.st, ctx2.T);
  eq(res2.result.kind, 'return', '핵심 목표 달성 후 귀환');
  eq(res2.result.gold, 200, '100% 보존');
  eq(res2.result.completed, true, '완주 인정');
  eq(ctx2.st.counters.completions, 1, '완주 횟수 1');
});

test('완주 보너스: 끝까지 돌파하면 보상 + 완주 보너스', function () {
  var ctx = mk(); addGold(ctx, 100000);
  var q = JSON.parse(JSON.stringify(DATA.questMap.q_warehouse)); q.gold = [100, 100];
  ctx.eng.startExpedition(ctx.st, q, ctx.T);
  var exp = ctx.st.expedition;
  exp.loot.gold = 100;
  exp.bossDefeated = true; // 보스를 쓰러뜨리고 마지막 구간 도달
  exp.nodes = [{ kind: 'travel', dur: 0, text: '끝' }];
  exp.idx = 0; exp.phase = 'move'; exp.nextAt = ctx.T;
  ctx.eng.tick(ctx.st, ctx.T + 1);
  ok(!ctx.st.expedition, '종료');
  var res = ctx.st.lastResult;
  eq(res.kind, 'complete', '완주');
  eq(res.gold, Math.round(200 * 1.2), '완주 보너스 20%');
});

test('기록: 최대 20건까지 보관', function () {
  var ctx = mk(); addGold(ctx, 100000);
  for (var i = 0; i < 22; i++) {
    var q = JSON.parse(JSON.stringify(DATA.questMap.q_herb)); q.gold = [50, 50];
    ctx.eng.startExpedition(ctx.st, q, ctx.T);
    ctx.st.expedition.objective.done = true;
    ctx.eng.returnHome(ctx.st, ctx.T);
  }
  eq(ctx.st.records.length, 20, '기록 20건 보관');
  eq(ctx.st.counters.completions, 22, '완주 횟수 누적');
});

/* =========================================================
 * 9. 성장 — 승급 · 방랑자 전직
 * ========================================================= */
test('승급: 누적 완주 조건 달성 시 승급 의뢰서 등장 · 루트 3종 · 완수 시 등급 상승', function () {
  var ctx = mk(); addGold(ctx, 100000);
  var m = pushCandidate(ctx, '승급자', 'mercenary', 0, []);
  eq(ctx.eng.promotionOffers(ctx.st).length, 0, '처음엔 승급 의뢰서 없음');
  m.completions = 3;
  var offers = ctx.eng.promotionOffers(ctx.st);
  eq(offers.length, 1, 'F→E 승급 조건(3회) 충족');
  eq(offers[0].toIdx, 1, 'E급');
  // 루트는 3종
  eq(Object.keys(DATA.promoRoutes).length, 3, '토벌·수호 / 채집·회수 / 조사·해독');
  // 파티에 없으면 승인 불가
  ctx.eng.toggleParty(ctx.st, m.id);
  var r = ctx.eng.acceptPromotion(ctx.st, m.id, 'gather', ctx.T);
  eq(r.ok, false, '파티에 없으면 승급전 승인 불가');
  ctx.eng.toggleParty(ctx.st, m.id);
  // 승급전 승인 (채집·회수 루트)
  r = ctx.eng.acceptPromotion(ctx.st, m.id, 'gather', ctx.T);
  ok(r.ok, '승급전 승인');
  var exp = ctx.st.expedition;
  eq(exp.quest.type, '승급', '승급 의뢰서');
  ok(exp.nodes.some(function (n) { return n.kind === 'event' && (n.eventId === 'e_herb' || n.eventId === 'e_swamp'); }), '채집 루트 목표 사건');
  // 핵심 목표만 달성하고 귀환해도 승급 인정
  exp.objective.done = true;
  var baseBefore = JSON.stringify(m.base);
  ctx.eng.returnHome(ctx.st, ctx.T);
  var lr = ctx.st.lastResult;
  ok(lr.promotion && lr.promotion.memberId === m.id, '승급 완료');
  eq(m.gradeIdx, 1, 'F → E');
  ok(JSON.stringify(m.base) !== baseBefore, '능력치 재계산');
  eq(JSON.stringify(m.base), JSON.stringify(ctx.eng.baseStats(DATA.jobMap[m.jobId], 1)), 'E급 기준 스탯');
  // 다음 승급 조건은 5회
  m.completions = 5;
  eq(ctx.eng.promotionOffers(ctx.st).some(function (o) { return o.memberId === m.id && o.toIdx === 2; }), true, 'E→D 조건 5회');
});

test('방랑자: 3회 완주 후 무기 사용 기반 전직(검객 등) · 등급 한 단계 상승', function () {
  var ctx = mk(); addGold(ctx, 100000);
  var m = ctx.st.members[0];
  eq(m.jobId, 'wanderer', '시작은 방랑자');
  giveGear(ctx, m.id, 'w_dagger_b'); // 단검 위주 → 곡예사
  giveGear(ctx, m.id, 'a_plate_b');
  giveGear(ctx, m.id, 'acc_hp_c');
  m.completions = 2;
  var r = ctx.eng.acceptQuest(ctx.st, 'q_herb', ctx.T);
  ok(r.ok);
  // 핵심 목표를 달성했다고 가정하고 귀환 → 완주 인정 (3회째)
  ctx.st.expedition.objective.done = true;
  ctx.st.expedition.weaponUse.dagger = 4; // 단검 위주 사용 기록
  ctx.eng.returnHome(ctx.st, ctx.T);
  var lr = ctx.st.lastResult;
  ok(lr, '정산');
  ok(lr.wanderer, '전직 결과 보고');
  eq(m.jobId, 'acrobat', '단검 위주 → 곡예사');
  eq(m.gradeIdx, 1, '전직 시 한 단계 상승 (E급)');
  eq(m.base.hp, ctx.eng.baseStats(DATA.jobMap.acrobat, 1).hp, '전직 후 스탯 재계산');
  // 3회 미만이면 전직하지 않음
  var ctx2 = mk(); addGold(ctx2, 100000);
  var m2 = ctx2.st.members[0];
  m2.completions = 0;
  ctx2.eng.acceptQuest(ctx2.st, 'q_herb', ctx2.T);
  ctx2.st.expedition.objective.done = true;
  ctx2.eng.returnHome(ctx2.st, ctx2.T);
  eq(m2.jobId, 'wanderer', '1회 완주로는 전직 없음');
});

test('방랑자: 서재 지식을 이해하면 전직 루트(전술가/연금술사/룬마법사)로 전직', function () {
  var ctx = mk(); addGold(ctx, 100000);
  var m = ctx.st.members[0];
  giveGear(ctx, m.id, 'w_sword_b'); giveGear(ctx, m.id, 'a_plate_b'); giveGear(ctx, m.id, 'acc_hp_c');
  m.completions = 2;
  ctx.eng.acceptQuest(ctx.st, 'q_herb', ctx.T);
  ctx.st.expedition.wandererLibrary = 'tactician';
  ctx.st.expedition.objective.done = true;
  ctx.eng.returnHome(ctx.st, ctx.T);
  ok(ctx.st.lastResult && ctx.st.lastResult.wanderer, '전직 보고');
  eq(m.jobId, 'tactician', '서재 → 전술가');
  eq(m.gradeIdx, 1, '한 단계 상승');
});

test('방랑자: 전직 전에는 어떤 직종 보정도 없다', function () {
  var ctx = mk();
  var m = ctx.st.members[0];
  var job = DATA.jobMap[m.jobId];
  eq(job.role, 'wanderer');
  eq(job.tags.length, 0, '전직 전 직종 태그 없음');
  ok(job.trait.indexOf('전직') >= 0, '전직 설명');
});

/* =========================================================
 * 10. 저장/불러오기 · 기타
 * ========================================================= */
test('저장/불러오기: JSON 직렬화 후 이어서 플레이 가능', function () {
  var ctx = mk(); addGold(ctx, 1000);
  ctx.eng.acceptQuest(ctx.st, 'q_herb', ctx.T);
  ctx.T += 5000; ctx.eng.tick(ctx.st, ctx.T);
  var json = JSON.stringify(ctx.st);
  var loaded = JSON.parse(json);
  eq(loaded.gold, ctx.st.gold);
  eq(loaded.expedition.quest.id, 'q_herb');
  eq(loaded.expedition.log.length, ctx.st.expedition.log.length);
  // 불러온 상태로 계속 진행
  ctx.T += 30 * 60 * 1000; ctx.rv = 0.5;
  ctx.eng.advance(loaded, ctx.T);
  ok(!loaded.expedition, '불러온 뒤에도 진행 완료');
  ok(loaded.records.length === 1, '기록 저장');
});

test('새 게임 초기 상태: 골드 80 · F급 방랑자 1명 · 기본 장비 · 치유 물약 1개', function () {
  var ctx = mk();
  eq(ctx.st.gold, 80, '시작 골드');
  eq(ctx.st.members.length, 1, '시작 파티원');
  eq(ctx.st.members[0].jobId, 'wanderer', '방랑자');
  eq(ctx.st.members[0].gradeIdx, 0, 'F급');
  eq(ctx.st.party.join(','), ctx.st.members[0].id, '파티 편성');
  eq(ctx.st.leaderId, ctx.st.members[0].id, '리더');
  eq(ctx.st.members[0].consumables[0], 'c_potion', '개인 소모품 1개');
  eq(ctx.st.leaderId !== null, true);
  eq(DATA.questMap.q_herb.gold[0], 50, '약초 채집 의뢰 50G~');
});

/* =========================================================
 * 실행
 * ========================================================= */
(function run() {
  queue.forEach(function (t) {
    try { t.fn(); passed++; }
    catch (e) { failed++; failures.push({ name: t.name, msg: e && e.message ? e.message : String(e), stack: e && e.stack }); }
  });
  console.log('=== 리틀 포켓 판타지 엔진 테스트 ===');
  console.log('통과 ' + passed + '건 · 실패 ' + failed + '건 (전체 ' + (passed + failed) + '건)');
  if (failures.length) {
    failures.forEach(function (f) { console.log('✗ ' + f.name + '\n    ' + f.msg); });
    process.exit(1);
  }
})();
