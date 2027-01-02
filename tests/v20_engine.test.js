/*
 * 리틀 포켓 판타지 v2.0.0 — 카드형 오토배틀러 엔진 테스트
 * 실행: node tests/v20_engine.test.js
 *
 * 검증:
 *  1. 데이터 · 일러스트 90장 (j_* 30장 1:1 · m_* 47종 1:1 + 상자 · bg_* 12) · m_bone_dog v1.3.1 해시 유지
 *  2. 직종 30종 전부 모집 가능 · 계통 6종(각 5종) · 고유 능력/인접 시너지
 *  3. 파티 4칸 순서 변경 · 인접 시너지(수치/배지) 실시간 반영
 *  4. 유물 28종 · 장신구 8종 · 계통(Family) 연동 풀 필터링
 *  5. 유물 연쇄 발동 · 무한루프 가드 · 메아리 뿔나팔(3회 주기)
 *  6. 12웨이브 진행(3액트×4) · 액트 보스/희귀 조우 · 몬스터 47종 전부 등장
 *  7. 사이드라인 아이템 4종 쿨다운 3초 · 효과 · 충전 · 요리사 쿨다운 -25%
 *  8. 보상/결과 화면 1회만 (반복 팝업 0건) · 보상 중복 지급 방지
 *  9. 상점/골드/황금 장부 · 기질 10종 · 도감 은별/금별 · 결정론
 * 10. 이모지 0개 (data.js / icons.js)
 */
'use strict';

var path = require('path');
var fs = require('fs');
var crypto = require('crypto');
var assert = require('assert');

var ROOT = path.join(__dirname, '..');
var ASSETS = path.join(ROOT, 'app', 'src', 'main', 'assets');
var ART_DIR = path.join(ASSETS, 'art');
var DATA = require(path.join(ASSETS, 'js', 'data.js'));
var E = require(path.join(ASSETS, 'js', 'engine.js'));
var ICONS = require(path.join(ASSETS, 'js', 'icons.js'));

var passed = 0, failed = 0, failures = [], queue = [];
function test(name, fn) { queue.push({ name: name, fn: fn }); }
function ok(c, msg) { assert.ok(c, msg); }
function eq(a, b, msg) { assert.strictEqual(a, b, msg + ' (actual ' + JSON.stringify(a) + ', expected ' + JSON.stringify(b) + ')'); }
function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
function mk(seed) {
  var ctx = { seed: seed === undefined ? 7 : seed };
  ctx.rnd = E.mulberry32(ctx.seed);
  ctx.eng = E.createEngine(DATA, { rnd: function () { return ctx.rnd(); }, now: function () { return 1767300000000; } });
  ctx.meta = ctx.eng.newMeta();
  ctx.st = ctx.eng.newRun(ctx.meta);
  return ctx;
}
function tickUntilOver(eng, st, maxSteps) {
  var steps = 0;
  maxSteps = maxSteps || 20000;
  while (st.battle && !st.battle.over && steps < maxSteps) { eng.tickBattle(st, 100); eng.drainEvents(st); steps++; }
  return steps;
}
function winBattle(eng, st) {
  eng.startBattle(st);
  var steps = tickUntilOver(eng, st);
  return { steps: steps, won: !!(st.battle && st.battle.won) };
}
// 자동으로 한 판을 끝까지 진행 (보상: 직종 우선 → 유물 → 건너뛰기)
function autoRun(eng, st, opts) {
  opts = opts || {};
  var log = { wins: 0, losses: 0, battles: [], rewards: 0, trinkets: 0, events: 0, actBosses: [], rareSeen: [], stuck: false };
  var guard = 0;
  while (st.phase !== 'result' && guard++ < 500) {
    if (st.phase === 'camp') {
      var acted = true;
      while (acted && eng.emptySlot(st) >= 0) {
        acted = false;
        for (var i = 0; i < st.shop.cards.length; i++) {
          var c = st.shop.cards[i];
          if (!c.sold && st.gold >= DATA.jobMap[c.jobId].cost) {
            if (eng.buyJob(st, i).ok) { acted = true; break; }
          }
        }
      }
      // 사이드라인 아이템 보충 (여유 골드)
      if (st.gold >= 14) eng.buyItem(st, 'potion');
      eng.startBattle(st);
    } else if (st.phase === 'battle') {
      var steps = tickUntilOver(eng, st, 40000);
      if (steps >= 40000) { log.stuck = true; break; }
      var b = st.battle;
      log.battles.push({ act: b.act, wave: b.wave, total: st.totalWave, won: b.won, boss: b.boss, t: b.t, encounter: b.encounter.slice() });
      if (b.boss) log.actBosses.push({ act: b.act, wave: b.wave, encounter: b.encounter.slice() });
      b.encounter.forEach(function (mid) { if (DATA.monsterMap[mid] && DATA.monsterMap[mid].rare) log.rareSeen.push(mid); });
      if (b.won) log.wins++; else log.losses++;
      if (st.phase === 'battle') { log.stuck = true; break; } // 전투 종료 후 phase 가 안 바뀜
    } else if (st.phase === 'reward') {
      log.rewards++;
      var r = st.reward;
      var done = false;
      if (opts.preferRelic) {
        for (var k = 0; k < r.relics.length; k++) { if (eng.pickReward(st, 'relic', r.relics[k]).ok) { done = true; break; } }
        if (!done && eng.emptySlot(st) >= 0 && r.jobs.length) { done = eng.pickReward(st, 'job', r.jobs[0]).ok; }
      } else {
        if (eng.emptySlot(st) >= 0 && r.jobs.length) done = eng.pickReward(st, 'job', r.jobs[0]).ok;
        if (!done) { for (var k2 = 0; k2 < r.relics.length; k2++) { if (eng.pickReward(st, 'relic', r.relics[k2]).ok) { done = true; break; } } }
      }
      if (!done) eng.pickReward(st, 'skip');
    } else if (st.phase === 'trinket') {
      log.trinkets++;
      var o = st.trinketOffer;
      if (!o || !o.choices.length) { eng.skipTrinket(st); }
      else {
        eng.pickTrinket(st, o.choices[0]);
        var slot = st.party.findIndex(function (u) { return u && !u.trinket; });
        if (eng.attachTrinket(st, slot >= 0 ? slot : 0).ok === false) eng.skipTrinket(st);
      }
    } else if (st.phase === 'event') {
      log.events++;
      var ch = st.event.choices[0];
      if (!eng.chooseEvent(st, ch.id).ok) eng.chooseEvent(st, 'leave');
    }
  }
  log.phase = st.phase; log.result = st.result; log.guard = guard;
  return log;
}

/* =========================================================
 * 1. 데이터 · 일러스트 90장
 * ========================================================= */
test('일러스트 90장 존재: j_* 30 + m_* 48(몬스터 47 + 상자 1) + bg_* 12', function () {
  var files = fs.readdirSync(ART_DIR).filter(function (f) { return /\.webp$/.test(f); });
  eq(files.length, 90, 'art 파일 90장');
  var js = files.filter(function (f) { return /^j_/.test(f); });
  var ms = files.filter(function (f) { return /^m_/.test(f); });
  var bgs = files.filter(function (f) { return /^bg_/.test(f); });
  eq(js.length, 30, 'j_*.webp 30장'); eq(ms.length, 48, 'm_*.webp 48장'); eq(bgs.length, 12, 'bg_*.webp 12장');
  // 데이터 참조가 실제 파일과 1:1
  var referenced = {};
  DATA.jobs.forEach(function (j) { referenced[j.art] = true; });
  DATA.monsters.forEach(function (m) { referenced[m.art] = true; });
  DATA.backgrounds.forEach(function (b) { referenced[b] = true; });
  referenced[DATA.artSpecial.chest] = true;
  files.forEach(function (f) {
    var key = f.replace(/\.webp$/, '');
    ok(referenced[key], '참조되지 않은 아트: ' + key);
  });
  DATA.jobs.forEach(function (j) { ok(files.indexOf(j.art + '.webp') >= 0, '직종 아트 파일 없음: ' + j.art); });
  DATA.monsters.forEach(function (m) { ok(files.indexOf(m.art + '.webp') >= 0, '몬스터 아트 파일 없음: ' + m.art); });
  DATA.backgrounds.forEach(function (b) { ok(files.indexOf(b + '.webp') >= 0, '배경 파일 없음: ' + b); });
});

test('m_bone_dog.webp 는 v1.3.1 귀 없는 버전 해시 유지', function () {
  var buf = fs.readFileSync(path.join(ART_DIR, 'm_bone_dog.webp'));
  eq(sha256(buf), '829d7074821f04ab035a04edb9aea6db2eed2a0172dd601841ebcd649d9de679', 'm_bone_dog.webp sha256');
});

test('직종 30종: j_*.webp 30장 1:1 매핑 · 고유 능력 · 6계통 각 5종', function () {
  eq(DATA.jobs.length, 30, '직종 30종');
  var arts = {}, names = {}, abilities = {};
  var famCount = {};
  DATA.jobs.forEach(function (j) {
    ok(fs.existsSync(path.join(ART_DIR, j.art + '.webp')), '아트 존재 ' + j.art);
    eq(j.art, 'j_' + j.id, j.id + ' 아트 1:1 매핑');
    ok(!arts[j.art], '중복 아트 ' + j.art); arts[j.art] = true;
    ok(!names[j.name], '중복 이름 ' + j.name); names[j.name] = true;
    ok(!abilities[j.ability.name], '중복 능력 이름 ' + j.ability.name); abilities[j.ability.name] = true;
    ok(j.ability.desc && j.ability.desc.length > 10, j.id + ' 능력 설명');
    ok(j.adj && j.adj.name && j.adj.desc, j.id + ' 인접 시너지');
    ok(DATA.families[j.family], j.id + ' 계통 유효');
    famCount[j.family] = (famCount[j.family] || 0) + 1;
    ok(j.hp > 0 && j.atk > 0 && j.spd > 0 && j.cost > 0, j.id + ' 스탯');
  });
  eq(Object.keys(DATA.families).length, 6, '계통 6종');
  DATA.familyIds.forEach(function (f) { eq(famCount[f], 5, f + ' 계통 5종'); });
});

test('직종 30종 전부 모집 가능(상점 3액트 + 보상 풀 샘플링)', function () {
  var seen = {};
  for (var seed = 1; seed <= 60; seed++) {
    var ctx = mk(seed);
    for (var act = 1; act <= 3; act++) {
      ctx.st.act = act;
      for (var k = 0; k < 6; k++) {
        ctx.eng.rollShop(ctx.st);
        ctx.st.shop.cards.forEach(function (c) { seen[c.jobId] = true; });
      }
    }
  }
  var missing = DATA.jobs.filter(function (j) { return !seen[j.id]; }).map(function (j) { return j.id; });
  eq(missing.length, 0, '모집 불가 직종: ' + missing.join(','));
  eq(Object.keys(seen).length, 30, '30종 전부 등장');
  // 시작 직종 풀도 유효
  DATA.starterPool.forEach(function (id) { ok(DATA.jobMap[id], 'starterPool 유효 ' + id); });
});

test('몬스터 47종 1:1 아트 · 전부 조우 가능', function () {
  eq(DATA.monsters.length, 47, '몬스터 47종');
  var arts = {};
  DATA.monsters.forEach(function (m) {
    eq(m.art, 'm_' + m.id, m.id + ' 아트 1:1');
    ok(!arts[m.art], '중복 몬스터 아트 ' + m.art); arts[m.art] = true;
    ok(fs.existsSync(path.join(ART_DIR, m.art + '.webp')), '아트 존재 ' + m.art);
  });
  ok(!arts.m_chest, '상자(m_chest)는 몬스터 목록에 없음');
  eq(DATA.artSpecial.chest, 'm_chest', '상자 아트 참조');

  // 모든 몬스터가 실제 조우 생성에 등장
  var seen = {};
  for (var seed = 1; seed <= 120; seed++) {
    var eng = E.createEngine(DATA, { seed: seed });
    var st = eng.newRun(eng.newMeta());
    for (var act = 1; act <= 3; act++) {
      for (var wave = 1; wave <= 4; wave++) {
        st.act = act; st.wave = wave;
        for (var k = 0; k < 5; k++) {
          eng.buildEncounter(st).forEach(function (e) { seen[e.monsterId] = true; });
        }
      }
    }
  }
  var missing = DATA.monsters.filter(function (m) { return !seen[m.id]; }).map(function (m) { return m.id; });
  eq(missing.length, 0, '미등장 몬스터: ' + missing.join(','));
});

test('아이콘: 모든 표시 아이콘이 커스텀 SVG 로 존재 · 이모지 0', function () {
  DATA.jobs.forEach(function (j) { ok(ICONS.has(DATA.families[j.family].icon), '계통 아이콘 ' + DATA.families[j.family].icon); });
  DATA.relics.forEach(function (r) { ok(ICONS.has(r.icon), '유물 아이콘 ' + r.icon); });
  DATA.trinkets.forEach(function (t) { ok(ICONS.has(t.icon), '장신구 아이콘 ' + t.icon); });
  DATA.traits.forEach(function (t) { ok(ICONS.has(t.icon), '기질 아이콘 ' + t.icon); });
  DATA.sideItems.forEach(function (it) { ok(ICONS.has(it.icon), '아이템 아이콘 ' + it.icon); });
  eq(DATA.relics.length >= 24, true, '유물 24종 이상');
  eq(DATA.trinkets.length, 8, '장신구 8종');
  eq(DATA.traits.length >= 8, true, '기질 8종 이상');
  eq(DATA.sideItems.length, 4, '사이드라인 아이템 4종');

  var EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{2B00}-\u{2BFF}]/u;
  ['data.js', 'icons.js'].forEach(function (f) {
    var src = fs.readFileSync(path.join(ASSETS, 'js', f), 'utf8');
    var m = src.match(EMOJI);
    ok(!m, f + ' 에 유니코드 이모지 발견: ' + (m && m[0]));
  });
});

/* =========================================================
 * 2. 파티 순서 · 인접 시너지
 * ========================================================= */
test('파티 4칸 순서 변경(swapSlots) · 인접 시너지 실시간 반영', function () {
  var ctx = mk(11), eng = ctx.eng, st = ctx.st;
  st.party = [null, null, null, null]; st.families = [];
  var a = eng.addUnit(st, 'swordsman'); // slot 0
  var b = eng.addUnit(st, 'berserker'); // slot 1
  var c = eng.addUnit(st, 'archer');    // slot 2
  var d = eng.addUnit(st, 'cleric');    // slot 3
  // 검객(0) → 바로 뒤(1) 공격력 +15%
  var s0 = eng.unitStats(st, 0), s1 = eng.unitStats(st, 1), s3 = eng.unitStats(st, 3);
  var baseAtk1 = Math.round(DATA.jobMap.berserker.atk * DATA.balance.allyAtkScale * (1 + 0.05 /*brave? no*/));
  var badges1 = eng.adjInfo(st)[1];
  ok(badges1.some(function (x) { return x.fromJob === 'swordsman'; }), 'slot1 에 검객 인접 배지');
  var mods1 = eng.slotSynergy(st, 1).mods;
  eq(mods1.atkPct >= 0.15, true, 'slot1 atkPct +15% 이상');
  eq(eng.slotSynergy(st, 3).mods.atkPct, 0, 'slot3 는 검객 시너지 없음');
  // slot0: 광전사 '전투 함성' 은 바로 앞(-1) 없음 → 없음. 궁수(2) '후방 지원' 은 바로 뒤(3) 공속 +15
  eq(eng.slotSynergy(st, 3).mods.spdPct >= 0.15, true, 'slot3 궁수 후방 지원 공속 +15%');
  eq(eng.slotSynergy(st, 2).mods.atkPct, 0, 'slot2 영향 없음');

  // swap: slot1 <-> slot3 → slot1 에 사제가 와서 검객 바로 뒤, 광전사는 slot3(후열)로 이동
  var res = eng.swapSlots(st, 1, 3);
  ok(res.ok, '교체 성공');
  eq(st.party[1].jobId, 'cleric', 'slot1 = cleric');
  eq(st.party[3].jobId, 'berserker', 'slot3 = berserker');
  var badges1b = eng.adjInfo(st)[1];
  ok(badges1b.some(function (x) { return x.fromJob === 'swordsman'; }), 'slot1 이 검객 바로 뒤로 남아 배지 유지');
  ok(eng.slotSynergy(st, 1).mods.atkPct >= 0.15, 'slot1 atkPct +15%');
  var badges3b = eng.adjInfo(st)[3];
  eq(badges3b.some(function (x) { return x.fromJob === 'swordsman'; }), false, 'slot3 은 검객 바로 뒤가 아님');
  eq(eng.slotSynergy(st, 3).mods.atkPct, 0, 'slot3 atkPct 0');
  // 광전사(3) 가 slot1 로 오면 검객(0) 바로 뒤 → atkPct +15%
  eng.swapSlots(st, 1, 3);
  eq(st.party[1].jobId, 'berserker', '광전사 slot1 복귀');
  ok(eng.slotSynergy(st, 1).mods.atkPct >= 0.15, '광전사가 검객 바로 뒤일 때 +15%');
  ok(eng.unitStats(st, 1).atk > 0, '스탯 계산 정상');
  // 잘못된 슬롯
  eq(eng.swapSlots(st, 0, 9).ok, false, '잘못된 슬롯 교체 실패');
  // 궁수(2) 맨 앞으로 이동 → 후방 지원이 slot3 에서 사라짐
  eng.swapSlots(st, 2, 0);
  eq(eng.slotSynergy(st, 3).mods.spdPct, 0, '궁수가 후열로 가면 후방지원 사라짐');
});

test('전열/후열 조건 인접 시너지(창술사·약탈자)', function () {
  var ctx = mk(12), eng = ctx.eng, st = ctx.st;
  st.party = [null, null, null, null]; st.families = ['warrior', 'dark'];
  eng.addUnit(st, 'lancer'); // slot0 전열
  eng.addUnit(st, 'raider'); // slot1 전열
  ok(eng.slotSynergy(st, 0).mods.atkPct >= 0.25, '창술사 전열 공격력 +25%');
  ok(eng.slotSynergy(st, 1).mods.atkPct >= 0.20, '약탈자 전열 공격력 +20%');
  eng.swapSlots(st, 0, 3); // 창술사 후열로
  eq(eng.slotSynergy(st, 3).mods.atkPct, 0, '창술사 후열이면 전열 보너스 없음');
  // slot3 은 후열 → 약탈자(1)는 계속 전열
  ok(eng.slotSynergy(st, 1).mods.atkPct >= 0.20, '약탈자 여전히 전열');
});

test('계통 6종 2명 이상 시너지 (전사 공격력 · 성직 HP · 기동 치명타)', function () {
  var ctx = mk(13), eng = ctx.eng, st = ctx.st;
  st.party = [null, null, null, null]; st.families = [];
  eng.addUnit(st, 'swordsman'); eng.addUnit(st, 'guardian');
  eq(eng.slotSynergy(st, 0).mods.atkPct < 0.08, true, '인접 보너스 제외');
  var fc = eng.familyCounts(st);
  eq(fc.warrior, 2, '전사 2명');
  // stats: atk 에 계통 +8% 반영 확인 (다른 계통 단독 대비)
  var solo = eng.unitStats(st, 0).atk;
  st.party = [null, null, null, null]; st.families = [];
  eng.addUnit(st, 'swordsman');
  var single = eng.unitStats(st, 0).atk;
  ok(solo > single, '전사 2명 시너지로 공격력 상승 (' + solo + ' > ' + single + ')');
});

/* =========================================================
 * 3. 유물 · 장신구 풀 연동 & 연쇄 발동 가드
 * ========================================================= */
test('유물 풀: 공용 + 모집한 계통 전용만 열림 · 중복 제외', function () {
  var ctx = mk(21), eng = ctx.eng, st = ctx.st;
  // 강제로 계통 1개(전사)만 모집한 상태
  st.party = [null, null, null, null]; st.families = [];
  eng.addUnit(st, 'swordsman');
  var pool = eng.relicPool(st).map(function (r) { return r.id; });
  ok(pool.indexOf('war_banner') >= 0, '공용 유물 포함');
  ok(pool.indexOf('iron_wall') >= 0, '전사 계통 유물 열림');
  ok(pool.indexOf('heal_bell') < 0, '성직 유물은 아직 안 열림');
  ok(pool.indexOf('trade_route') < 0, '상인 유물은 아직 안 열림');
  ok(eng.relicPool(st).every(function (r) { return !r.family || r.family === 'warrior'; }), '다른 계통 유물 없음');
  // 성직 모집 → 성직 유물 열림
  eng.addUnit(st, 'cleric');
  var pool2 = eng.relicPool(st).map(function (r) { return r.id; });
  ok(pool2.indexOf('heal_bell') >= 0, '성직 모집 후 성직 유물 열림');
  ok(pool2.indexOf('mana_prism') < 0, '마법 유물은 여전히 닫힘');
  // 이미 보유한 유물은 풀에서 제외
  st.relics.push('war_banner');
  ok(eng.relicPool(st).every(function (r) { return r.id !== 'war_banner'; }), '보유 유물 제외');
  // 유물 28종 설명/트리거 유효
  eq(DATA.relics.length >= 24, true, '유물 24종 이상');
  DATA.relics.forEach(function (r) { ok(r.desc && r.desc.length > 8, '유물 설명 ' + r.id); ok(r.trigger, '트리거 ' + r.id); });
});

test('장신구 풀: 계통 연동 필터링 · 장착 시 유닛 변이', function () {
  var ctx = mk(22), eng = ctx.eng, st = ctx.st;
  st.party = [null, null, null, null]; st.families = [];
  eng.addUnit(st, 'swordsman'); // 전사
  var pool = eng.trinketPool(st).map(function (t) { return t.id; });
  eq(pool.length, 1, '전사 계통 장신구 1종만 열림');
  eq(pool[0], 'twin_blade', 'twin_blade 열림');
  eng.addUnit(st, 'cleric'); // 성직
  var pool2 = eng.trinketPool(st).map(function (t) { return t.id; });
  eq(pool2.sort().join(','), 'holy_grail,mirror_guard,phoenix_plume,twin_blade'.split(',').sort().join(','), '전사+성직 장신구 4종');
  // 장착 변이: overclock → 공격 속도 +35%, 받는 피해 +15%
  st.party[0].trinket = 'overclock';
  var sWith = eng.unitStats(st, 0);
  st.party[0].trinket = null;
  var sWithout = eng.unitStats(st, 0);
  ok(sWith.spd < sWithout.spd, '폭주 톱니: 공격 간격 감소 (속도 상승)');
  ok(sWith.dmgTakenMul > sWithout.dmgTakenMul, '폭주 톱니: 받는 피해 증가');
  // 장신구 풀에서 장착 중인 것은 제외
  st.party[0].trinket = 'twin_blade';
  ok(eng.trinketPool(st).every(function (t) { return t.id !== 'twin_blade'; }), '장착 중 장신구 제외');
});

test('유물 연쇄 발동: 메아리 뿔나팔(3회마다) · 과발동 가드(무한루프 방지)', function () {
  var ctx = mk(31), eng = ctx.eng, st = ctx.st;
  st.party = [null, null, null, null]; st.families = [];
  eng.addUnit(st, 'guardian'); eng.addUnit(st, 'swordsman');
  st.relics = ['echo_horn', 'mana_prism', 'war_drum', 'iron_wall'];
  eng.startBattle(st);
  var b = st.battle;
  eng.drainEvents(st);
  var startRelicEvents = [];
  // 근접 공격 몇 번 진행하며 relic 이벤트 관찰
  for (var i = 0; i < 60 && !b.over; i++) {
    eng.tickBattle(st, 100);
    var evs = eng.drainEvents(st);
    evs.forEach(function (e) { if (e.type === 'relic') startRelicEvents.push(e); });
  }
  ok(startRelicEvents.length > 0, '전투 중 유물 발동');
  ok(startRelicEvents.some(function (e) { return e.id === 'echo_horn'; }), '메아리 뿔나팔 발동 (유물 3회마다)');
  // echo_horn 은 3의 배수 번째 유물 발동에서 터짐
  var echoEv = startRelicEvents.filter(function (e) { return e.id === 'echo_horn'; });
  ok(echoEv.length >= 1 && echoEv.every(function (e) { return (e.count - 1) % 3 === 0; }), '메아리 뿔나팔은 매 3회 발동마다 (발동 순번 4, 7, 10...)');

  // 가드: 한 액션에서 fireRelic 을 100번 강제 호출해도 30회 + 가드 카운트
  var ctx2 = mk(32); var eng2 = ctx2.eng, st2 = ctx2.st;
  st2.party = [null, null, null, null]; st2.families = [];
  eng2.addUnit(st2, 'guardian');
  st2.relics = ['echo_horn', 'mana_prism', 'war_drum'];
  eng2.startBattle(st2);
  var b2 = st2.battle; b2.relicGuard = 0; b2.relicChain = 0;
  var before = b2.relicCount;
  for (var k = 0; k < 100; k++) eng2._internal.fireRelic(b2, DATA.relicMap.war_drum, {});
  ok(b2.relicCount - before <= 32, '과발동 가드: 100회 호출 중 ' + (b2.relicCount - before) + '회만 발동');
  ok(b2.relicGuarded > 0, '가드 카운터 기록');
});

test('유물 8종 동시 보유 전투가 폭주 없이 종료 (연쇄 안정성)', function () {
  var stable = 0;
  for (var seed = 40; seed < 48; seed++) {
    var ctx = mk(seed), eng = ctx.eng, st = ctx.st;
    st.act = 2; st.wave = 2;
    st.relics = ['echo_horn', 'mana_prism', 'war_drum', 'iron_wall', 'thunder_ring', 'heal_bell', 'explosive_core', 'ember_heart'];
    eng.startBattle(st);
    var steps = tickUntilOver(eng, st, 12000);
    ok(steps < 12000, 'seed ' + seed + ' 전투 종료');
    ok(st.battle.over, '전투 over');
    stable++;
  }
  eq(stable, 8, '8전투 모두 정상 종료');
});

/* =========================================================
 * 4. 12웨이브 진행 · 보스 · 희귀 조우
 * ========================================================= */
test('12웨이브(3액트×4) 진행: 웨이브4 보스 · 액트 보스 후 장신구 · 최종 결과', function () {
  var ctx = mk(51);
  var log = autoRun(ctx.eng, ctx.st);
  eq(log.stuck, false, '진행 막힘 없음');
  eq(log.phase, 'result', '최종 result 도달');
  ok(log.battles.length >= 4, '전투 기록 존재');
  // 웨이브 4·8·12 는 보스
  log.battles.forEach(function (b) {
    if (b.wave === 4) eq(b.boss, true, '웨이브4 보스 (act ' + b.act + ')');
    else eq(b.boss, false, '일반 웨이브 보스 아님');
  });
  // 액트 보스 격파마다 trinketOffer (클리어한 경우)
  var bossWins = log.battles.filter(function (b) { return b.boss && b.won; }).length;
  eq(log.trinkets, bossWins, '보스 격파 수 = 장신구 선택 수');
  ok(log.trinkets >= 1 && log.trinkets <= 3, '장신구 보상 1~3회');
  // 웨이브 총합 12 도달한 경우 totalWave 검증
  if (log.result && log.result.win) eq(log.result.totalWave, 12, '최종 12웨이브 클리어');
});

test('액트 보스 후보 전부 등장 · 희귀(트롤·키메라·드래곤) 난입/보스 등장', function () {
  var bossSeen = {}, rareSeen = {};
  for (var seed = 1; seed <= 160; seed++) {
    var eng = E.createEngine(DATA, { seed: seed });
    var st = eng.newRun(eng.newMeta());
    for (var act = 1; act <= 3; act++) {
      for (var wave = 1; wave <= 4; wave++) {
        st.act = act; st.wave = wave;
        for (var k = 0; k < 4; k++) {
          eng.buildEncounter(st).forEach(function (e) {
            if (e.isBoss) bossSeen[e.monsterId] = true;
            if (e.isRare) rareSeen[e.monsterId] = true;
          });
        }
      }
    }
  }
  ['alpha_wolf', 'grok', 'siren', 'void_scribe', 'potion_golem', 'lich', 'gloom_lord', 'rift_watcher', 'dragon'].forEach(function (id) {
    ok(bossSeen[id], '보스 등장: ' + id);
  });
  ok(rareSeen.troll, '희귀 난입 트롤 등장');
  ok(rareSeen.chimera, '희귀 난입 키메라 등장');
  ok(rareSeen.dragon, '고대 드래곤(최종/희귀) 등장');

  // 액트1 보스는 alpha_wolf/grok 중, 액트2는 siren/void_scribe/potion_golem 중
  var eng2 = E.createEngine(DATA, { seed: 3 }); var st2 = eng2.newRun(eng2.newMeta());
  for (var s2 = 0; s2 < 60; s2++) {
    st2.act = 1; st2.wave = 4;
    var enc = eng2.buildEncounter(st2);
    ok(['alpha_wolf', 'grok'].indexOf(enc[0].monsterId) >= 0, '액트1 보스 풀');
  }
  st2.act = 2; st2.wave = 4;
  for (var s3 = 0; s3 < 60; s3++) {
    var enc2 = eng2.buildEncounter(st2);
    ok(['siren', 'void_scribe', 'potion_golem'].indexOf(enc2[0].monsterId) >= 0, '액트2 보스 풀');
  }
  st2.act = 3; st2.wave = 4;
  for (var s4 = 0; s4 < 60; s4++) {
    var enc3 = eng2.buildEncounter(st2);
    ok(['lich', 'gloom_lord', 'rift_watcher', 'dragon'].indexOf(enc3[0].monsterId) >= 0, '액트3 보스 풀');
  }
});

test('전체 자동 원정 40판: 막힘/오류 0건 · 결과/보상 1회씩', function () {
  var completed = 0;
  for (var seed = 100; seed < 140; seed++) {
    var ctx = mk(seed);
    var log = autoRun(ctx.eng, ctx.st);
    eq(log.stuck, false, 'seed ' + seed + ' 막힘 없음');
    eq(log.phase, 'result', 'seed ' + seed + ' result 도달');
    ok(ctx.st.result && typeof ctx.st.result.win === 'boolean', '결과 객체');
    // 보상 횟수 = 승리한 전투 수 (보스 최종 포함)
    eq(log.rewards, log.wins, 'seed ' + seed + ' 승리=보상 횟수');
    completed++;
  }
  eq(completed, 40, '40판 완료');
});

/* =========================================================
 * 5. 사이드라인 아이템 4종
 * ========================================================= */
test('사이드라인 아이템 4종: 효과 · 충전 소모 · 3초 쿨다운', function () {
  var ctx = mk(61), eng = ctx.eng, st = ctx.st;
  st.act = 1; st.wave = 2;
  st.party = [null, null, null, null]; st.families = [];
  eng.addUnit(st, 'guardian'); // high hp
  eng.addUnit(st, 'swordsman');
  st.items = { potion: 2, firebomb: 2, smoke: 2, stun: 2 };
  eng.startBattle(st);
  var b = st.battle;
  eng.drainEvents(st);
  ok(b.t === 0, '전투 시작');
  var enemyHpBefore = b.units.filter(function (u) { return u.side === 'enemy'; }).map(function (u) { return u.hp; });

  // 화염 폭탄: 적 전체 피해 + 화염(재생 차단)
  var r1 = eng.useItem(st, 'firebomb');
  ok(r1.ok, '폭탄 사용');
  eq(r1.cd, 3000, '쿨다운 3초');
  eq(st.items.firebomb, 1, '충전 소모');
  b.units.filter(function (u) { return u.side === 'enemy'; }).forEach(function (e, i) {
    ok(e.hp < enemyHpBefore[i], '적 전체 피해 ' + e.name);
    ok(e.burnUntil > b.t, '화염 부여 ' + e.name);
  });
  // 즉시 재사용 불가 (쿨다운)
  var r2 = eng.useItem(st, 'firebomb');
  eq(r2.ok, false, '쿨다운 중 재사용 차단'); eq(r2.reason, 'cooldown', 'cooldown 사유');
  ok(r2.remain > 0 && r2.remain <= 3000, '남은 쿨다운');
  // 다른 아이템은 별도 쿨다운 (연막탄)
  var allies = b.units.filter(function (u) { return u.side === 'ally'; });
  var rSm = eng.useItem(st, 'smoke');
  ok(rSm.ok, '연막탄 사용');
  allies.forEach(function (a) { ok(a.evades > 0, '아군 회피 부여 ' + a.name); });
  // 스턴 부적: 선두 적 기절
  var rSt = eng.useItem(st, 'stun');
  ok(rSt.ok, '스턴 사용');
  var front = b.units.filter(function (u) { return u.side === 'enemy'; })[0];
  ok(front.stunUntil >= b.t + 1200, '선두 적 1.2초 기절');
  // 치유 물약: 가장 다친 아군 회복
  var low = allies[0]; low.hp = Math.round(low.maxHp * 0.3);
  var before = low.hp;
  var rPo = eng.useItem(st, 'potion');
  ok(rPo.ok, '물약 사용');
  ok(low.hp > before, '가장 다친 아군 회복');
  // 시간 경과 후 쿨다운 해제
  eng.tickBattle(st, 3100);
  var info = eng.itemCooldownInfo(st);
  eq(info.firebomb.remain, 0, '3.1초 후 폭탄 쿨다운 해제');
  eq(info.smoke.remain, 0, '연막탄 쿨다운 해제');
  // 충전 0 이면 사용 불가
  st.items.potion = 0;
  var rEmpty = eng.useItem(st, 'potion');
  eq(rEmpty.ok, false, '충전 없음'); eq(rEmpty.reason, 'empty', 'empty 사유');
});

test('요리사 생존 시 사이드라인 아이템 쿨다운 -25% (2250ms)', function () {
  var ctx = mk(62), eng = ctx.eng, st = ctx.st;
  st.act = 1; st.wave = 2;
  st.party = [null, null, null, null]; st.families = [];
  eng.addUnit(st, 'cook'); eng.addUnit(st, 'guardian');
  st.items = { potion: 2, firebomb: 2, smoke: 2, stun: 2 };
  eng.startBattle(st);
  eng.drainEvents(st);
  var r = eng.useItem(st, 'potion');
  ok(r.ok, '물약 사용');
  eq(r.cd, 2250, '요리사 쿨다운 25% 감소');
});

/* =========================================================
 * 6. 보상 · 결과 1회만 (반복 팝업 방지)
 * ========================================================= */
test('승리 보상 1회 생성 · 중복 픽 방지 · 반복 틱에도 불변', function () {
  var ctx = mk(71), eng = ctx.eng, st = ctx.st;
  // 강한 파티로 1웨이브 승리
  st.party = [null, null, null, null]; st.families = [];
  eng.addUnit(st, 'swordsman'); eng.addUnit(st, 'paladin'); eng.addUnit(st, 'mage'); eng.addUnit(st, 'cleric');
  eng.startBattle(st);
  tickUntilOver(eng, st);
  ok(st.battle.won, '전투 승리');
  eq(st.phase, 'reward', '보상 phase');
  ok(st.reward && st.reward.jobs.length === 3 && st.reward.relics.length === 3, '직종 3 + 유물 3');
  var rewardRef = st.reward, goldBefore = st.gold, rewardGold = st.reward.gold;
  eq(rewardGold > 0, true, '보상 골드 > 0');
  // 반복 틱/드레인에도 reward 재생성/중복 지급 없음
  for (var i = 0; i < 10; i++) { eng.tickBattle(st, 100); eng.drainEvents(st); }
  eq(st.reward, rewardRef, 'reward 객체 동일 (재생성 없음)');
  eq(st.gold, goldBefore, '골드 중복 지급 없음');
  eq(st.phase, 'reward', 'phase 유지');
  // 픽 후 다시 픽 불가
  var first = eng.pickReward(st, 'relic', st.reward.relics[0]);
  ok(first.ok, '유물 선택 성공');
  var second = eng.pickReward(st, 'relic', st.reward.relics[1]);
  eq(second.ok, false, '두 번째 픽 차단'); eq(second.reason, 'phase', 'phase 사유');
  eq(st.relics.length, 1, '유물 1개만 추가');
});

test('패배 결과는 한 번만 설정 · 반복 틱에도 동일', function () {
  var ctx = mk(72), eng = ctx.eng, st = ctx.st;
  st.act = 3; st.wave = 2; // 강한 적
  st.party = [null, null, null, null]; st.families = [];
  eng.addUnit(st, 'wanderer'); // 약한 1명
  eng.addUnit(st, 'merchant');
  eng.startBattle(st);
  tickUntilOver(eng, st);
  if (st.phase === 'battle') { // 혹시 이겼으면 다음 웨이브로
    eng.pickReward(st, 'skip');
    if (st.phase === 'event') eng.chooseEvent(st, 'leave');
    eng.startBattle(st);
    tickUntilOver(eng, st);
  }
  // 고의 패배 보장: 파티 hp 1로
  var ctx2 = mk(73), eng2 = ctx2.eng, st2 = ctx2.st;
  st2.act = 3; st2.wave = 4;
  st2.party = [null, null, null, null]; st2.families = [];
  eng2.addUnit(st2, 'merchant');
  st2.party[0].hp = 1;
  eng2.startBattle(st2);
  tickUntilOver(eng2, st2, 60000);
  eq(st2.phase, 'result', '패배 → result');
  ok(st2.result && st2.result.win === false, '패배 결과');
  var resultRef = st2.result, runs = st2.meta.runs;
  for (var i = 0; i < 30; i++) { eng2.tickBattle(st2, 200); eng2.drainEvents(st2); }
  eq(st2.result, resultRef, '결과 객체 재설정 없음');
  eq(st2.meta.runs, runs, 'runs 중복 증가 없음');
  eq(st2.phase, 'result', 'phase 유지');
});

test('트링켓 보상 phase · 선택/장착 · 건너뛰기', function () {
  var ctx = mk(74), eng = ctx.eng, st = ctx.st;
  // 액트1 보스전을 강제로 승리시키기 위해 상태를 구성
  st.act = 1; st.wave = 4; st.totalWave = 4;
  st.party = [null, null, null, null]; st.families = [];
  eng.addUnit(st, 'swordsman'); eng.addUnit(st, 'paladin'); eng.addUnit(st, 'mage'); eng.addUnit(st, 'cleric');
  st.relics = ['war_drum', 'iron_wall', 'heal_bell'];
  eng.startBattle(st);
  tickUntilOver(eng, st, 40000);
  ok(st.battle.won, '보스전 승리');
  eq(st.phase, 'reward', '보스 보상');
  ok(st.reward.boss, 'boss 보상 표시');
  ok(eng.pickReward(st, 'relic', st.reward.relics[0]).ok, '보상 선택');
  eq(st.phase, 'trinket', '보스 후 trinket phase');
  ok(st.trinketOffer && st.trinketOffer.choices.length >= 1 && st.trinketOffer.choices.length <= 3, '장신구 3지선다');
  var pick = st.trinketOffer.choices[0];
  eq(eng.pickTrinket(st, pick).ok, true, '장신구 선택');
  var slot = 0;
  eq(eng.attachTrinket(st, slot).ok, true, '장착');
  eq(st.party[slot].trinket, pick, '유닛에 장신구 기록');
  eq(st.act, 2, '액트 2 진입'); eq(st.wave, 1, '웨이브 1');
  ok(st.phase === 'camp' || st.phase === 'event', '다음 캠프/이벤트');
  eq(st.meta.collection.swordsman.silver, true, '액트 보스 격파 → 은별 기록');
  eq(st.meta.collection.swordsman.gold, false, '최종 전 금별 없음');
});

test('장신구 건너뛰기 · 유물 풀 가득 참 방어', function () {
  var ctx = mk(75), eng = ctx.eng, st = ctx.st;
  st.act = 1; st.wave = 4; st.totalWave = 4;
  st.party = [null, null, null, null]; st.families = [];
  eng.addUnit(st, 'swordsman'); eng.addUnit(st, 'paladin');
  st.relics = ['war_drum', 'iron_wall', 'heal_bell', 'war_banner', 'speed_boots', 'dragon_scale', 'explosive_core', 'mirror_shard'];
  eng.startBattle(st);
  tickUntilOver(eng, st, 40000);
  ok(st.battle.won, '보스 승리');
  eq(st.phase, 'reward', 'reward');
  // 유물 가득 참 → relic 픽 차단, 직종 픽 가능
  var r = eng.pickReward(st, 'relic', st.reward.relics[0]);
  eq(r.ok, false, '유물 선반 가득 참 차단'); eq(r.reason, 'relic_full', 'relic_full 사유');
  ok(eng.pickReward(st, 'job', st.reward.jobs[0]).ok, '직종 픽 대체 가능');
  eq(st.phase, 'trinket', 'trinket phase');
  var res = eng.skipTrinket(st);
  ok(res.ok, '건너뛰기 성공');
  eq(st.act, 2, '액트 진행');
});

/* =========================================================
 * 7. 상점 · 골드 · 기질 · 도감
 * ========================================================= */
test('상점: 고용·리롤·해고·가득 참 · 황금 장부 · 교역로 지도', function () {
  var ctx = mk(81), eng = ctx.eng, st = ctx.st;
  st.party = [null, null, null, null]; st.families = []; st.gold = 50; st.relics = [];
  eng.rollShop(st);
  eq(st.shop.cards.length, 4, '상점 4장');
  var first = st.shop.cards[0]; var job = DATA.jobMap[first.jobId];
  var goldBefore = st.gold;
  var res = eng.buyJob(st, 0);
  ok(res.ok, '고용 성공');
  eq(st.gold, goldBefore - job.cost, '골드 차감');
  eq(st.shop.cards[0].sold, true, '카드 판매됨');
  eq(eng.buyJob(st, 0).ok, false, '같은 카드 재고용 불가');
  ok(st.families.indexOf(job.family) >= 0, '계통 해금');
  // 리롤 비용 2
  var g2 = st.gold;
  var rr = eng.rerollShop(st);
  ok(rr.ok, '리롤 성공'); eq(rr.cost, 2, '리롤 2골드'); eq(st.gold, g2 - 2, '리롤 골드 차감');
  // 파티 가득 참
  st.party = [null, null, null, null]; st.gold = 100;
  for (var i = 0; i < 4; i++) eng.addUnit(st, DATA.jobs[i].id);
  eng.rollShop(st);
  var full = eng.buyJob(st, 0);
  eq(full.ok, false, '파티 가득 참'); eq(full.reason, 'full', 'full 사유');
  // 해고
  var g3 = st.gold;
  var sell = eng.sellUnit(st, 0);
  ok(sell.ok, '해고 성공'); eq(st.gold, g3 + 3, '해고 +3골드');
  eq(st.party[0], null, '슬롯 비움');
  // 마지막 1명은 해고 불가
  st.party = [null, null, null, null]; eng.addUnit(st, 'swordsman');
  var last = eng.sellUnit(st, 0);
  eq(last.ok, false, '마지막 파티원 해고 불가'); eq(last.reason, 'last', 'last 사유');

  // 황금 장부: 10골드 쓸 때마다 원정 공격력 +1
  var ctx2 = mk(82), eng2 = ctx2.eng, st2 = ctx2.st;
  st2.party = [null, null, null, null]; st2.families = []; st2.gold = 100; st2.relics = ['golden_ledger'];
  var atk0 = eng2.unitStats(st2, 0) ? 0 : 1;
  eng2.addUnit(st2, 'swordsman');
  var baseAtk = eng2.unitStats(st2, 0).atk;
  eng2.rollShop(st2);
  // 아이템 구매로 10골드 이상 소비 (물약 6 + 폭탄 7 = 13 → +1)
  eng2.buyItem(st2, 'potion'); eng2.buyItem(st2, 'firebomb');
  eq(st2.ledgerAtk, 1, '13골드 소비 → 장부 +1');
  eq(eng2.unitStats(st2, 0).atk, baseAtk + 1, '원정 공격력 +1 반영');
  ok(atk0 === 1, '기준');

  // 교역로 지도: 리롤 무료 + 카드 5장 + 승리 골드 +20%
  var ctx3 = mk(83), eng3 = ctx3.eng, st3 = ctx3.st;
  st3.gold = 20; st3.relics = ['trade_route'];
  eng3.rollShop(st3);
  eq(st3.shop.cards.length, 5, '교역로 상점 5장');
  eq(eng3.rerollCost(st3), 0, '리롤 무료');
  var rr2 = eng3.rerollShop(st3);
  ok(rr2.ok, '무료 리롤'); eq(st3.gold, 20, '골드 차감 없음');
});

test('사이드라인 아이템 구매 · 최대 충전 5', function () {
  var ctx = mk(84), eng = ctx.eng, st = ctx.st;
  st.gold = 100; st.items = { potion: 0, firebomb: 0, smoke: 0, stun: 0 };
  var b = eng.buyItem(st, 'potion');
  ok(b.ok, '물약 구매'); eq(b.cost, 6, '가격'); eq(st.gold, 94, '골드 차감'); eq(st.items.potion, 1, '충전 +1');
  for (var i = 0; i < 10; i++) eng.buyItem(st, 'potion');
  eq(st.items.potion, 5, '최대 5 충전');
  eq(eng.buyItem(st, 'potion').ok, false, '가득 차면 구매 불가');
  st.gold = 0;
  eq(eng.buyItem(st, 'smoke').ok, false, '골드 부족');
});

test('기질 10종: 모집 시 부여 · 보너스 반영', function () {
  eq(DATA.traits.length, 10, '기질 10종');
  var ctx = mk(91), eng = ctx.eng, st = ctx.st;
  st.party = [null, null, null, null]; st.families = [];
  var u = eng.addUnit(st, 'swordsman', { traitId: 'lucky' });
  ok(u.traitId === 'lucky', '기질 지정');
  var lucky = eng.unitStats(st, 0).crit;
  st.party[0].traitId = 'brave';
  var brave = eng.unitStats(st, 0);
  st.party[0].traitId = 'stubborn';
  var stubborn = eng.unitStats(st, 0);
  st.party[0].traitId = 'laidback';
  var laid = eng.unitStats(st, 0);
  ok(lucky > brave.crit, '행운아 치명타 +8%p');
  ok(stubborn.maxHp > brave.maxHp, '고집불통 HP +10%');
  ok(laid.maxHp > brave.maxHp, '느긋한 HP +12%');
  st.party[0].traitId = 'cool';
  var cool = eng.unitStats(st, 0);
  st.party[0].traitId = null;
  var plain = eng.unitStats(st, 0);
  ok(cool.critMult > plain.critMult, '냉철한 치명타 피해 +25%');
  // 모집 시 기질 자동 부여
  var u2 = eng.addUnit(st, 'guardian');
  ok(u2.traitId && DATA.traitMap[u2.traitId], '기질 자동 부여');
});

test('도감 별: 액트 보스 격파 은별 → 최종 클리어 금별 · 메타 저장 구조', function () {
  var ctx = mk(95), eng = ctx.eng, st = ctx.st;
  st.meta.collection.swordsman = { silver: false, gold: false, clears: 0 };
  st.party = [null, null, null, null]; st.families = [];
  eng.addUnit(st, 'swordsman');
  eng.grantSilver(st);
  eq(st.meta.collection.swordsman.silver, true, '은별');
  eq(st.meta.collection.swordsman.gold, false, '금별 아직');
  eng.grantGold(st);
  eq(st.meta.collection.swordsman.gold, true, '금별');
  eq(st.meta.collection.swordsman.clears, 1, '클리어 카운트');
  // ensureMeta 가 30종 컬렉션 슬롯 생성
  var m = eng.ensureMeta({});
  eq(Object.keys(m.collection).length, 30, '도감 30칸');
  // 완주 판에서 최종 결과 win + 금별 획득
  var won = 0;
  for (var seed = 1; seed <= 40 && won < 2; seed++) {
    var c = mk(seed);
    var log = autoRun(c.eng, c.st);
    if (log.result && log.result.win) {
      won++;
      eq(c.st.meta.clears >= 1, true, '완주 카운트');
      var partyJobs = c.st.party.filter(Boolean).map(function (u) { return u.jobId; });
      partyJobs.forEach(function (jid) { eq(c.st.meta.collection[jid].gold, true, '금별 ' + jid); });
    }
  }
  ok(won >= 1, '최소 1판 완주 검증');
});

test('결정론: 같은 시드 = 같은 원정 결과 · 다른 시드 = 다른 상점', function () {
  function snap(seed) {
    var c = mk(seed);
    return JSON.stringify({ party: c.st.party.map(function (u) { return u && u.jobId; }), shop: c.st.shop.cards.map(function (x) { return x.jobId; }), gold: c.st.gold });
  }
  eq(snap(123), snap(123), '같은 시드 동일');
  ok(snap(123) !== snap(124), '다른 시드 다름');
});

test('전체 API 스모크: newMeta/newRun/상점/전투/보상/이벤트/결과', function () {
  eq(typeof E.createEngine, 'function', 'createEngine');
  eq(DATA.app.version, '2.0.0', '버전 2.0.0');
  eq(DATA.TOTAL_WAVES, 12, '총 12웨이브');
  eq(DATA.WAVES_PER_ACT, 4, '액트당 4웨이브');
  eq(DATA.acts.length, 3, '액트 3개');
  eq(DATA.app.metaKey, 'lpf.v2.meta.v1', '메타 저장 키');
});

/* =========================================================
 * 실행
 * ========================================================= */
(function run() {
  var total = queue.length;
  queue.forEach(function (t) {
    try { t.fn(); passed++; console.log('  ✓ ' + t.name); }
    catch (e) { failed++; failures.push({ name: t.name, err: e }); console.log('  ✗ ' + t.name + '\n      ' + (e && e.message)); }
  });
  console.log('\nv20 engine tests: ' + passed + '/' + total + ' passed' + (failed ? ', ' + failed + ' failed' : ''));
  if (failed) {
    failures.forEach(function (f) { console.log('\n[' + f.name + ']\n' + (f.err && f.err.stack)); });
    process.exit(1);
  }
})();
