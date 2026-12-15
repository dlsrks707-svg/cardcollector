/*
 * 시작의 선술집 — 게임 로직 단위 테스트 (Node.js, 외부 라이브러리 없음)
 * 실행: node tests/engine.test.js
 */
'use strict';

var path = require('path');
var fs = require('fs');
var assert = require('assert');

var ROOT = path.join(__dirname, '..');
var ASSETS = path.join(ROOT, 'app', 'src', 'main', 'assets');
var E = require(path.join(ASSETS, 'js', 'engine.js'));
var DATA = require(path.join(ASSETS, 'js', 'data.js'));
var CONFIG_JSON = JSON.parse(fs.readFileSync(path.join(ASSETS, 'data', 'config.json'), 'utf8'));
var CARDS_JSON = JSON.parse(fs.readFileSync(path.join(ASSETS, 'data', 'cards.json'), 'utf8'));

var passed = 0;
var failed = 0;
var failures = [];
var queue = [];

function test(name, fn) { queue.push({ name: name, fn: fn }); }
function ok(cond, msg) { assert.ok(cond, msg); }
function eq(a, b, msg) { assert.strictEqual(a, b, msg); }
function near(a, b, tol, msg) { assert.ok(Math.abs(a - b) <= tol, msg + ' (actual ' + a + ', expected ' + b + ' ±' + tol + ')'); }

function clone(o) { return JSON.parse(JSON.stringify(o)); }

var NOW = new Date(2026, 11, 13, 19, 50, 0).getTime();

function fresh(opts) {
  var o = opts || {};
  var data = o.data || DATA;
  var seed = o.seed === undefined ? 12345 : o.seed;
  var rnd = E.mulberry32(seed);
  var engine = E.createEngine(data, { rnd: rnd, now: function () { return o.now || NOW; } });
  var state = engine.defaultState(o.now || NOW);
  return { engine: engine, state: state, rnd: rnd };
}

function own(engine, state, cardId) { state.collection[cardId] = { count: 1, star: 1, firstAt: NOW }; }

/* ---------- 1. 데이터 ---------- */

test('데이터: 등급 8단계이고 확률 합이 100.00%', function () {
  eq(DATA.config.rarities.length, 8);
  var sum = DATA.config.rarities.reduce(function (a, r) { return a + r.p; }, 0);
  near(sum, 100.0, 0.0001);
  var ids = DATA.config.rarities.map(function (r) { return r.id; }).join(',');
  eq(ids, 'N,C,UC,R,SR,EP,L,M');
  var ps = DATA.config.rarities.map(function (r) { return r.p; }).join(',');
  eq(ps, '45,28,15,7,3.2,1.3,0.45,0.05');
});

test('데이터: 시작의 선술집 7종 캐릭터가 모두 있다', function () {
  var names = DATA.cards.map(function (c) { return c.name; });
  ['톰', '속임수 도박꾼', '술꾼 도끼전사', '허세 모험가', '소매치기', '투덜거리는 궁수', '견습 마법사'].forEach(function (n) {
    ok(names.indexOf(n) >= 0, n + ' 카드 누락');
  });
  eq(DATA.cards.filter(function (c) { return c.seriesId === 'tavern_of_beginnings'; }).length, 7);
  eq(DATA.cards.length, 212);
  var races = {};
  DATA.cards.forEach(function (c) { races[c.race] = true; });
  ['human', 'dwarf', 'monster', 'elf', 'beastfolk', 'undead', 'construct', 'spirit', 'demon', 'celestial', 'otherworld', 'god'].forEach(function (r) { ok(races[r], r + ' 종족 카드 없음'); });
  eq(Object.keys(DATA.races).length, 12, '종족은 12종');
});

test('데이터: 산골마을 25종 — 등급 구성·시리즈 특성·명명 규칙', function () {
  var s = DATA.series.filter(function (x) { return x.id === 'mountain_village'; })[0];
  ok(s, '산골마을 시리즈 누락');
  eq(s.name, '산골마을');
  eq(s.startPack, false);
  eq(s.open, false);
  eq(s.master.title, '산골마을의 은인');
  ok(s.trait && s.trait.name === '산골의 평온', '시리즈 특성 1개(산골의 평온)');
  ok(s.trait.text.indexOf('기본 방치 포인트') >= 0);
  ok(typeof s.trait.perPoint === 'number');
  var f = DATA.futureSeries.filter(function (x) { return x.id === 'mountain_village'; })[0];
  ok(f, '미확인 카드팩 목록에 산골마을이 있어야 함');
  eq(f.unlock.series, 'tavern_of_beginnings');
  eq(f.unlock.rate, 0.5);
  ok(f.costMileage > 0);

  var cards = DATA.cards.filter(function (c) { return c.seriesId === 'mountain_village'; });
  eq(cards.length, 25);
  var want = { N: 7, C: 6, UC: 5, R: 3, SR: 2, EP: 1, L: 1 };
  var got = {};
  cards.forEach(function (c) { got[c.rarity] = (got[c.rarity] || 0) + 1; });
  eq(JSON.stringify(got), JSON.stringify(want));
  eq(!!got.M, false, '산골마을에는 신화(M) 카드가 없다');
  cards.forEach(function (c) {
    if (['N', 'C', 'UC'].indexOf(c.rarity) >= 0) eq(c.named, false, c.id + ' N·C·UC 는 named:false');
    else eq(c.named, true, c.id + ' R 이상은 named:true');
  });
  var names = cards.map(function (c) { return c.name; });
  ['산골 나무꾼', '도토리 줍는 수인 아이', "마을 촌장 '고드윈'", "은거 대장장이 '하건'", "안개 골짜기 사수 '미라엘'"].forEach(function (n) {
    ok(names.indexOf(n) >= 0, n + ' 카드 누락');
  });
  ok(DATA.races.beastfolk && DATA.races.beastfolk.trait, '수인 종족 특성 누락');
});

test('데이터: 어두운 깊은 숲 25종 — 등급 구성·시리즈 특성·해금 조건·명명 규칙', function () {
  var s = DATA.series.filter(function (x) { return x.id === 'dark_forest'; })[0];
  ok(s, '어두운 깊은 숲 시리즈 누락');
  eq(s.name, '어두운 깊은 숲');
  eq(s.tier, 2);
  eq(s.startPack, false);
  eq(s.open, false);
  eq(s.master.title, '어두운 숲의 정복자');
  ok(s.trait && s.trait.name === '깊은 숲의 기운', '시리즈 특성 1개(깊은 숲의 기운)');
  ok(s.trait.text.indexOf('기본 방치 포인트') >= 0);
  ok(typeof s.trait.perPoint === 'number' && s.trait.perPoint > 0);
  var f = DATA.futureSeries.filter(function (x) { return x.id === 'dark_forest'; })[0];
  ok(f, '미확인 카드팩 목록에 어두운 깊은 숲이 있어야 함');
  eq(f.tier, 2);
  eq(f.unlock.series, 'mountain_village');
  eq(f.unlock.rate, 0.5);
  eq(f.costMileage, 2400);

  var cards = DATA.cards.filter(function (c) { return c.seriesId === 'dark_forest'; });
  eq(cards.length, 25);
  var want = { N: 7, C: 6, UC: 5, R: 3, SR: 2, EP: 1, L: 1 };
  var got = {};
  cards.forEach(function (c) { got[c.rarity] = (got[c.rarity] || 0) + 1; });
  eq(JSON.stringify(got), JSON.stringify(want));
  eq(!!got.M, false, '어두운 깊은 숲에는 신화(M) 카드가 없다');
  cards.forEach(function (c) {
    if (['N', 'C', 'UC'].indexOf(c.rarity) >= 0) eq(c.named, false, c.id + ' N·C·UC 는 named:false');
    else eq(c.named, true, c.id + ' R 이상은 named:true');
  });
  var names = cards.map(function (c) { return c.name; });
  ['길 잃은 횃불꾼', '이끼 요정', '심야 약초꾼', '고대수 파수 엘프', "횃불 길잡이 '브레넌'",
   "가시왕관 약탈자 '그로크'", "검은 숲의 방랑 기사 '갈렌'", "깊은 숲의 대현자 '오렐리아'"].forEach(function (n) {
    ok(names.indexOf(n) >= 0, n + ' 카드 누락');
  });
  // 이끼 요정: 기존 이끼 슬라임 카드의 이름·타이틀·로어·대사 교체 (N 직함형 유지)
  var moss = cards.filter(function (c) { return c.id === 'moss_slime'; })[0];
  ok(moss, 'moss_slime 카드가 있어야 함');
  eq(moss.name, '이끼 요정');
  eq(moss.title, '숲바닥을 뒹구는 초록');
  ok(moss.lore.indexOf('숲의 작은 요정') >= 0, '이끼 요정 로어');
  ok(moss.quote.indexOf('꽃잎을 흔든다') >= 0, '이끼 요정 한 줄 대사');
  eq(moss.named, false, '이끼 요정은 N 카드라 named:false');
  eq(moss.race, 'monster', '종족은 monster 유지');
  eq(moss.rarity, 'N');
});

test('데이터: 으스스한 공동묘지 25종 — 등급 구성·언데드 종족·시리즈 특성·해금 조건·명명 규칙', function () {
  var und = DATA.races.undead;
  ok(und, '언데드 종족 누락');
  eq(und.name, '언데드');
  eq(und.group, '영적·인공 존재');
  eq(und.trait.name, '오프라인 효율');
  eq(und.trait.perPoint, 0.10);
  eq(und.trait.unit, '%');
  ok(und.lore.length > 20, '언데드 종족 로어');
  eq(DATA.races.undead.master, undefined, '종족 마스터는 시리즈에만 있다');

  var s = DATA.series.filter(function (x) { return x.id === 'spooky_graveyard'; })[0];
  ok(s, '으스스한 공동묘지 시리즈 누락');
  eq(s.name, '으스스한 공동묘지');
  eq(s.tier, 3);
  eq(s.startPack, false);
  eq(s.open, false);
  eq(s.master.title, '으스스한 공동묘지의 주인');
  eq(s.master.raceMultiplier, 2.0);
  eq(s.master.encyclopediaPct, 0.1);
  ok(s.trait && s.trait.name === '공동묘지의 정적', '시리즈 특성 1개(공동묘지의 정적)');
  eq(s.trait.id, 'graveyard_silence');
  ok(s.trait.text.indexOf('기본 방치 포인트') >= 0);
  eq(s.trait.perPoint, 0.005);
  eq(s.trait.unit, 'pt/s');
  ok(s.description.indexOf('보름달') >= 0, '시리즈 설명');

  var f = DATA.futureSeries.filter(function (x) { return x.id === 'spooky_graveyard'; })[0];
  ok(f, '미확인 카드팩 목록에 으스스한 공동묘지가 있어야 함');
  eq(f.tier, 3);
  eq(f.unlock.series, 'dark_forest');
  eq(f.unlock.rate, 0.5);
  eq(f.costMileage, 2800);
  ok(f.hint.indexOf('어두운 깊은 숲') >= 0, '해금 힌트');

  var cards = DATA.cards.filter(function (c) { return c.seriesId === 'spooky_graveyard'; });
  eq(cards.length, 25);
  var want = { N: 7, C: 6, UC: 5, R: 3, SR: 2, EP: 1, L: 1 };
  var got = {};
  cards.forEach(function (c) { got[c.rarity] = (got[c.rarity] || 0) + 1; });
  eq(JSON.stringify(got), JSON.stringify(want));
  eq(!!got.M, false, '으스스한 공동묘지에는 신화(M) 카드가 없다');
  cards.forEach(function (c) {
    if (['N', 'C', 'UC'].indexOf(c.rarity) >= 0) eq(c.named, false, c.id + ' N·C·UC 는 named:false');
    else eq(c.named, true, c.id + ' R 이상은 named:true');
    ok(['human', 'undead'].indexOf(c.race) >= 0, c.id + ' 종족은 인간/언데드');
    eq(c.art, 'cards/' + c.id + '.webp', c.id + ' 일러스트 경로');
  });
  var human = cards.filter(function (c) { return c.race === 'human'; }).length;
  var undead = cards.filter(function (c) { return c.race === 'undead'; }).length;
  eq(human + undead, 25);
  ok(human >= 8 && undead >= 12, '두 종족이 함께 있는 시리즈');
  var names = cards.map(function (c) { return c.name; });
  ['묘지기 조수', '야간 횃불 파수꾼', '삽 든 도굴 초보', '녹슨 칼날 해골', '흔들리는 뼈 강아지', '푸른 도깨비불', '비석 거미',
   '묘지 석공', '위령 사제', '야생 묘지 까마귀', '묘지 방패 해골', '헤매는 안개 유령', '이끼 낀 비석 골렘',
   '노련한 묘지 관리인', '퇴마 은검사', '사슬 해골 간수', '묘지 사냥개 하운드', '썩은 나무 관 미라',
   "달밤의 위령사 '카밀라'", "묘지 방랑 검객 '다리우스'", "서리뼈 해골 장군 '발타자르'",
   "비석의 지배자 '모르두스'", "영혼의 길잡이 랜턴 '에일린'", "흑단 관의 영주 '발렌틴'", "영면의 성녀 '엘레오노라'"].forEach(function (n) {
    ok(names.indexOf(n) >= 0, n + ' 카드 누락');
  });
  var l = cards.filter(function (c) { return c.rarity === 'L'; })[0];
  eq(l.id, 'eleonora');
  eq(l.race, 'undead');
  ok(l.quote.length > 4);
  var ep = cards.filter(function (c) { return c.rarity === 'EP'; })[0];
  eq(ep.id, 'valentin');
});

test('데이터: 시끌벅적 미친박사의 연구실 25종 — 등급 구성·피조물 종족·시리즈 특성·해금 조건·명명 규칙', function () {
  var con = DATA.races.construct;
  ok(con, '피조물 종족 누락');
  eq(con.name, '피조물');
  eq(con.group, '영적·인공 존재');
  eq(con.trait.name, '마일리지 상점 할인');
  eq(con.trait.perPoint, 0.20);
  eq(con.trait.unit, '%');
  ok(con.lore.length > 20, '피조물 종족 로어');
  eq(DATA.races.construct.master, undefined, '종족 마스터는 시리즈에만 있다');

  var s = DATA.series.filter(function (x) { return x.id === 'mad_lab'; })[0];
  ok(s, '시끌벅적 미친박사의 연구실 시리즈 누락');
  eq(s.name, '시끌벅적 미친박사의 연구실');
  eq(s.tier, 4);
  eq(s.startPack, false);
  eq(s.open, false);
  eq(s.master.title, '광기의 수석 연구원');
  eq(s.master.raceMultiplier, 2.0);
  eq(s.master.encyclopediaPct, 0.1);
  ok(s.trait && s.trait.name === '연구실의 과부하', '시리즈 특성 1개(연구실의 과부하)');
  eq(s.trait.id, 'lab_overload');
  ok(s.trait.text.indexOf('기본 방치 포인트') >= 0);
  eq(s.trait.perPoint, 0.005);
  eq(s.trait.unit, 'pt/s');
  ok(s.description.indexOf('플라스크') >= 0 && s.description.indexOf('톱니바퀴') >= 0, '시리즈 설명');

  var f = DATA.futureSeries.filter(function (x) { return x.id === 'mad_lab'; })[0];
  ok(f, '미확인 카드팩 목록에 미친박사의 연구실이 있어야 함');
  eq(f.tier, 4);
  eq(f.unlock.series, 'spooky_graveyard');
  eq(f.unlock.rate, 0.5);
  eq(f.costMileage, 3600);
  ok(f.hint.indexOf('공동묘지') >= 0, '해금 힌트');

  var cards = DATA.cards.filter(function (c) { return c.seriesId === 'mad_lab'; });
  eq(cards.length, 25);
  var want = { N: 7, C: 6, UC: 5, R: 3, SR: 2, EP: 1, L: 1 };
  var got = {};
  cards.forEach(function (c) { got[c.rarity] = (got[c.rarity] || 0) + 1; });
  eq(JSON.stringify(got), JSON.stringify(want));
  eq(!!got.M, false, '미친박사의 연구실에는 신화(M) 카드가 없다');
  cards.forEach(function (c) {
    if (['N', 'C', 'UC'].indexOf(c.rarity) >= 0) eq(c.named, false, c.id + ' N·C·UC 는 named:false');
    else eq(c.named, true, c.id + ' R 이상은 named:true');
    ok(['human', 'dwarf', 'monster', 'construct'].indexOf(c.race) >= 0, c.id + ' 종족은 인간/드워프/몬스터/피조물');
    eq(c.art, 'cards/' + c.id + '.webp', c.id + ' 일러스트 경로');
    ok(c.quote && c.quote.length > 4, c.id + ' 한 줄 대사');
  });
  var byRace = {};
  cards.forEach(function (c) { byRace[c.race] = (byRace[c.race] || 0) + 1; });
  eq(byRace.construct, 9, '피조물 9종');
  eq(byRace.human, 6, '인간 6종');
  eq(byRace.dwarf, 6, '드워프 6종');
  eq(byRace.monster, 4, '몬스터 4종');
  var names = cards.map(function (c) { return c.name; });
  ['약병 씻는 연구 조수', '용접 고글 견습공', '시험관 슬라임', '태엽 톱니 쥐', '금 간 플라스크 임프', '삐걱이는 강철 집게팔', '그을음 묻은 화로지기',
   '방호 앞치마 조제사', '증기 배관 수리공', '감전된 유리병 박쥐', '보글거리는 약물 골렘', '구리 관측 드론', '독안개 두꺼비',
   '수석 시약 배합사', '고압 코일 기술장', '증기 장갑 경비 골렘', '변이된 다리 여섯 키메라', '날개 달린 메신저 오토마톤',
   "불꽃 수염의 설계자 '브론'", "무모한 시약 실험가 '클라라'", "지하 감옥의 강철 파수꾼 '볼트릭'",
   "번개 항아리의 마법공학자 '테오도르'", "태엽 심장의 인형사 '미르카'", "황동 대장장이 '그림볼'", "폭주하는 천재 박사 '루드비히'"].forEach(function (n) {
    ok(names.indexOf(n) >= 0, n + ' 카드 누락');
  });
  // 반드시 피조물이어야 하는 카드
  ['clockwork_gear_mouse', 'creaking_steel_claw', 'bubbling_potion_golem', 'copper_observer_drone',
   'steam_gauntlet_gate_golem', 'six_legged_mutant_chimera', 'winged_messenger_automaton', 'voltric', 'mirka'].forEach(function (id) {
    var c = cards.filter(function (cc) { return cc.id === id; })[0];
    ok(c, id + ' 카드 누락');
    eq(c.race, 'construct', id + ' 카드는 피조물이어야 함');
  });
  var l = cards.filter(function (c) { return c.rarity === 'L'; })[0];
  eq(l.id, 'ludwig');
  eq(l.race, 'human');
  ok(l.quote.length > 4);
  var ep = cards.filter(function (c) { return c.rarity === 'EP'; })[0];
  eq(ep.id, 'grimbol');
  eq(ep.race, 'dwarf');
});

function seriesCards(id) {
  return DATA.cards.filter(function (c) { return c.seriesId === id; });
}
function rarityCounts(cards) {
  var got = {};
  cards.forEach(function (c) { got[c.rarity] = (got[c.rarity] || 0) + 1; });
  return got;
}
function checkSeriesBasics(id, name, tier, masterTitle, traitName, traitPer, cost, unlockFrom) {
  var s = DATA.series.filter(function (x) { return x.id === id; })[0];
  ok(s, name + ' 시리즈 누락');
  eq(s.name, name);
  eq(s.tier, tier);
  eq(s.startPack, false);
  eq(s.open, false);
  eq(s.master.title, masterTitle);
  eq(s.master.raceMultiplier, 2.0);
  eq(s.master.encyclopediaPct, 0.1);
  ok(s.trait && s.trait.name === traitName, name + ' 시리즈 특성');
  eq(s.trait.perPoint, traitPer);
  eq(s.trait.unit, 'pt/s');
  ok(s.description.length > 20, name + ' 시리즈 설명');
  var f = DATA.futureSeries.filter(function (x) { return x.id === id; })[0];
  ok(f, '미확인 카드팩 목록에 ' + name + ' 이 있어야 함');
  eq(f.tier, tier);
  eq(f.costMileage, cost);
  if (unlockFrom) {
    eq(f.unlock.series, unlockFrom);
    eq(f.unlock.rate, 0.5);
  }
  return { series: s, future: f };
}

test('데이터: 정령의 고대 신목 25종 — 정령 종족·시리즈 특성·해금 조건', function () {
  checkSeriesBasics('spirit_tree', '정령의 고대 신목', 5, '고대 신목의 수호자', '고대 신목의 숨결', 0.006, 4500, 'mad_lab');
  var sp = DATA.races.spirit;
  ok(sp, '정령 종족 누락');
  eq(sp.name, '정령');
  eq(sp.group, '영적·인공 존재');
  eq(sp.trait.name, '마일리지 환급');
  eq(sp.trait.perPoint, 0.10);
  eq(sp.trait.unit, '%');
  ok(sp.lore.length > 20, '정령 종족 로어');

  var cards = seriesCards('spirit_tree');
  eq(cards.length, 25);
  eq(JSON.stringify(rarityCounts(cards)), JSON.stringify({ N: 7, C: 6, UC: 5, R: 3, SR: 2, EP: 1, L: 1 }));
  cards.forEach(function (c) {
    ok(['spirit', 'elf', 'beastfolk'].indexOf(c.race) >= 0, c.id + ' 종족은 정령/엘프/수인');
    if (['N', 'C', 'UC'].indexOf(c.rarity) >= 0) eq(c.named, false, c.id + ' N·C·UC 는 named:false');
    else eq(c.named, true, c.id + ' R 이상은 named:true');
    eq(c.art, 'cards/' + c.id + '.webp', c.id + ' 일러스트 경로');
    ok(c.lore.length > 20 && c.quote.length > 4, c.id + ' 로어·대사');
  });
  var names = cards.map(function (c) { return c.name; });
  ["정령술사 '실비아'", "숲의 춤꾼 '리나'", "뿌리 수호자 '토른'", "바람 정령왕 '제피르'",
   "물의 정령희 '나이아'", "세계수의 파수꾼 '실바누스'", "태고의 정령 여왕 '아리엘라'"].forEach(function (n) {
    ok(names.indexOf(n) >= 0, n + ' 카드 누락');
  });
  eq(cards.filter(function (c) { return c.rarity === 'L'; })[0].id, 'ariella');
  eq(cards.filter(function (c) { return c.rarity === 'EP'; })[0].id, 'silvanus');
});

test('데이터: 심연의 마왕성 25종 — 마족 종족·시리즈 특성·해금 조건', function () {
  checkSeriesBasics('demon_castle', '심연의 마왕성', 6, '심연의 정복자', '마왕성의 권능', 0.008, 5500, 'spirit_tree');
  var dm = DATA.races.demon;
  ok(dm, '마족 종족 누락');
  eq(dm.name, '마족');
  eq(dm.group, '초월·혼돈 존재');
  eq(dm.trait.name, '기본 포인트 배율');
  eq(dm.trait.perPoint, 0.05);
  eq(dm.trait.unit, '%');
  ok(dm.lore.length > 20, '마족 종족 로어');

  var cards = seriesCards('demon_castle');
  eq(cards.length, 25);
  eq(JSON.stringify(rarityCounts(cards)), JSON.stringify({ N: 7, C: 6, UC: 5, R: 3, SR: 2, EP: 1, L: 1 }));
  cards.forEach(function (c) {
    ok(['demon', 'undead', 'monster'].indexOf(c.race) >= 0, c.id + ' 종족은 마족/언데드/몬스터');
    if (['N', 'C', 'UC'].indexOf(c.rarity) >= 0) eq(c.named, false, c.id + ' N·C·UC 는 named:false');
    else eq(c.named, true, c.id + ' R 이상은 named:true');
  });
  var names = cards.map(function (c) { return c.name; });
  ["지옥불 검사 '카인'", "핏빛 마법사 '모르가나'", "흑철 성문지기 '고르곤'", "몽마 귀족 '릴리스'",
   "뼈날개 장군 '벨리알'", "심연의 군주 '바알'", "초대 마왕 '말가니스'"].forEach(function (n) {
    ok(names.indexOf(n) >= 0, n + ' 카드 누락');
  });
  eq(cards.filter(function (c) { return c.rarity === 'L'; })[0].id, 'malganis');
});

test('데이터: 천공의 성역 25종 — 천족 종족·시리즈 특성·해금 조건', function () {
  checkSeriesBasics('celestial_sanctuary', '천공의 성역', 7, '천공의 대수호자', '성역의 축복', 0.010, 7000, 'demon_castle');
  var ce = DATA.races.celestial;
  ok(ce, '천족 종족 누락');
  eq(ce.name, '천족');
  eq(ce.group, '초월·신성 존재');
  eq(ce.trait.name, '고등급 확률 보정');
  eq(ce.trait.perPoint, 0.04);
  eq(ce.trait.unit, '%');
  ok(ce.lore.length > 20, '천족 종족 로어');

  var cards = seriesCards('celestial_sanctuary');
  eq(cards.length, 25);
  eq(JSON.stringify(rarityCounts(cards)), JSON.stringify({ N: 7, C: 6, UC: 5, R: 3, SR: 2, EP: 1, L: 1 }));
  cards.forEach(function (c) {
    ok(['celestial', 'human', 'spirit'].indexOf(c.race) >= 0, c.id + ' 종족은 천족/인간/정령');
  });
  var names = cards.map(function (c) { return c.name; });
  ["성기사단장 '가브리온'", "새벽의 성녀 '클레어'", "하늘창 수호자 '미카엘라'", "치유의 대천사 '세라피나'",
   "천둥의 날개 '우리엘'", "심판의 천사 '라지엘'", "빛의 대천사장 '아우렐리온'"].forEach(function (n) {
    ok(names.indexOf(n) >= 0, n + ' 카드 누락');
  });
  eq(cards.filter(function (c) { return c.rarity === 'L'; })[0].id, 'aurelion');
});

test('데이터: 뒤틀린 차원의 틈 15종 — 카드 조합 자동 해금·이계의 존재', function () {
  var r = checkSeriesBasics('twisted_rift', '뒤틀린 차원의 틈', 8, '차원의 틈을 걷는 자', '차원의 균열파', 0.012, 0);
  eq(!!r.future.unlock, false, '자동 해금 팩에는 수집률 조건이 없다');
  eq(r.future.autoUnlock.type, 'cards');
  eq(r.future.autoUnlock.cardIds.join(','), 'ludwig,six_legged_mutant_chimera,eileen');

  var ow = DATA.races.otherworld;
  ok(ow, '이계의 존재 종족 누락');
  eq(ow.name, '이계의 존재');
  eq(ow.group, '초월·혼돈 존재');
  eq(ow.trait.name, '차원의 대박 보너스');
  eq(ow.trait.perPoint, 0.05);
  ok(ow.lore.length > 20, '이계의 존재 로어');

  var cards = seriesCards('twisted_rift');
  eq(cards.length, 15);
  eq(JSON.stringify(rarityCounts(cards)), JSON.stringify({ N: 3, C: 3, UC: 3, R: 2, SR: 2, EP: 1, L: 1 }));
  cards.forEach(function (c) {
    ok(['otherworld', 'construct', 'demon'].indexOf(c.race) >= 0, c.id + ' 종족은 이계/피조물/마족');
    if (['N', 'C', 'UC'].indexOf(c.rarity) >= 0) eq(c.named, false, c.id + ' N·C·UC 는 named:false');
    else eq(c.named, true, c.id + ' R 이상은 named:true');
  });
  var names = cards.map(function (c) { return c.name; });
  ["차원 사냥꾼 '제라스'", "공허의 추적자 '카직'", "공허의 서기관 '보르그'", "거울면의 환술사 '니알라'",
   "균열의 감시자 '아자토스'", "심연 너머의 주시자 '크툴라'"].forEach(function (n) {
    ok(names.indexOf(n) >= 0, n + ' 카드 누락');
  });
});

test('데이터: 신들의 황금 신전 15종 — 마스터 자동 해금·신화 M 첫 등장·신 종족', function () {
  var r = checkSeriesBasics('golden_pantheon', '신들의 황금 신전', 9, '만신전의 대제사장', '황금 신전의 영광', 0.015, 0);
  eq(!!r.future.unlock, false, '자동 해금 팩에는 수집률 조건이 없다');
  eq(r.future.autoUnlock.type, 'masters');
  eq(r.future.autoUnlock.count, 3);

  var gd = DATA.races.god;
  ok(gd, '신 종족 누락');
  eq(gd.name, '신');
  eq(gd.group, '초월·신성 존재');
  eq(gd.trait.name, '신의 가호');
  eq(gd.trait.perPoint, 0.03);
  eq(gd.trait.unit, '%');
  ok(gd.lore.length > 20, '신 종족 로어');

  var cards = seriesCards('golden_pantheon');
  eq(cards.length, 15);
  eq(JSON.stringify(rarityCounts(cards)), JSON.stringify({ N: 3, C: 3, UC: 3, R: 2, SR: 1, EP: 1, L: 1, M: 1 }));
  var m = cards.filter(function (c) { return c.rarity === 'M'; })[0];
  ok(m, '신화(M) 카드가 있어야 함');
  eq(m.id, 'archaon');
  eq(m.race, 'god');
  eq(m.named, true);
  ok(m.name.indexOf("'아르카온'") >= 0);
  // 데이터 전체에서 M 카드는 황금 신전 1장뿐이다.
  eq(DATA.cards.filter(function (c) { return c.rarity === 'M'; }).length, 1, 'M 카드는 신화 시리즈에만 있다');
  cards.forEach(function (c) {
    ok(['god', 'celestial', 'spirit'].indexOf(c.race) >= 0, c.id + ' 종족은 신/천족/정령');
  });
});

test('데이터: 신규 종족 5종은 모두 단일 특성·로어·그룹을 가진다', function () {
  ['spirit', 'demon', 'celestial', 'otherworld', 'god'].forEach(function (id) {
    var r = DATA.races[id];
    ok(r, id + ' 종족 누락');
    ok(['영적·인공 존재', '초월·혼돈 존재', '초월·신성 존재'].indexOf(r.group) >= 0, id + ' 그룹');
    ok(typeof r.trait.perPoint === 'number' && r.trait.perPoint > 0, id + ' 특성 수치');
    ok(r.trait.text.length > 5 && r.lore.length > 20, id + ' 특성 문장·로어');
    eq(r.master, undefined, '종족 마스터는 시리즈에만 있다');
  });
});

test('데이터: 네임드 카드는 R 이상, N·C·UC 인물 카드는 고유 이름 없는 직함 카드', function () {
  var naming = DATA.config.naming;
  ok(naming && naming.namedMinRarity === 'R', 'config.json 에 명명 규칙이 있어야 함');
  ok(CARDS_JSON.namingRule && CARDS_JSON.namingRule.indexOf('Rare(R)') > 0, 'cards.json 에 명명 규칙 설명이 있어야 함');
  var order = {};
  DATA.config.rarities.forEach(function (r) { order[r.id] = r.order; });
  var minOrder = order[naming.namedMinRarity];
  var noName = naming.noNameRarities;
  var startPacks = DATA.series.filter(function (s) { return s.startPack; }).map(function (s) { return s.id; });
  ok(startPacks.indexOf('tavern_of_beginnings') >= 0, '시작의 선술집은 스타트 팩으로 표시되어야 함');
  DATA.cards.forEach(function (c) {
    eq(typeof c.named, 'boolean', c.id + ' named 값 누락');
    // 네임드 → R 이상 규칙은 스타트 팩(시작의 선술집)만 예외다.
    if (c.named && startPacks.indexOf(c.seriesId) < 0) ok(order[c.rarity] >= minOrder, c.id + ' 네임드 카드는 R 이상이어야 함');
    if (noName.indexOf(c.rarity) >= 0) eq(c.named, false, c.id + ' N·C·UC 카드에는 고유 이름을 줄 수 없음');
  });
});

test('데이터: 견습 마법사 카드가 스타트 팩 EP 카드로 들어 있다', function () {
  var mage = DATA.cards.filter(function (c) { return c.id === 'mage'; })[0];
  ok(mage, 'mage 카드 누락');
  eq(mage.name, '견습 마법사');
  eq(mage.rarity, 'EP');
  eq(mage.named, false);
  eq(mage.art, 'cards/mage.webp');
  ok(mage.lore.length > 20, '카드 로어가 견습 마법사에 맞게 들어 있어야 함');
  ok(mage.quote.length > 4, '한 줄 대사 확인');
});

test('데이터: 카드마다 종족 로어·한 줄 대사·일러스트가 있고 파일이 존재한다', function () {
  var total = 0;
  DATA.cards.forEach(function (c) {
    ok(DATA.races[c.race] && DATA.races[c.race].lore.length > 20, c.id + ' 종족 로어 부족');
    ok(c.quote && c.quote.length > 4, c.id + ' 한 줄 대사 누락');
    ok(c.lore && c.lore.length > 20, c.id + ' 카드 로어 누락');
    var p = path.join(ASSETS, c.art);
    ok(fs.existsSync(p), c.id + ' 일러스트 파일 없음: ' + c.art);
    total += fs.statSync(p).size;
  });
  ok(total < 12000 * 1024, '카드 일러스트 총 용량이 12.0MB 미만이어야 함: ' + total);
});

test('데이터: data.js 가 JSON 원본과 같다 (재생성 필요 없음)', function () {
  eq(DATA.config.rarities.length, CONFIG_JSON.rarities.length);
  eq(JSON.stringify(DATA.cards), JSON.stringify(CARDS_JSON.cards));
  eq(JSON.stringify(DATA.series), JSON.stringify(CARDS_JSON.series));
  eq(JSON.stringify(DATA.futureSeries), JSON.stringify(CARDS_JSON.futureSeries));
  eq(JSON.stringify(DATA.config), JSON.stringify(CONFIG_JSON));
});

test('데이터: 종족 특성은 종족당 1개(단일 수치·한 문장)', function () {
  Object.keys(DATA.races).forEach(function (id) {
    var t = DATA.races[id].trait;
    ok(t.name && t.text && typeof t.perPoint === 'number', id + ' 특성 형식 오류');
    ok(t.text.indexOf('그리고') < 0 && t.text.indexOf('또한') < 0, id + ' 특성 문장이 두 효과를 잇고 있음');
    eq((t.text.match(/[.!]/g) || []).length <= 1, true, id + ' 특성 문장이 한 문장이 아님');
  });
});

/* ---------- 2. 적립 ---------- */

test('적립: 기본 초당 포인트', function () {
  var f = fresh();
  eq(f.engine.pointsPerSecond(f.state), 2.0);
});

test('적립: 인간 카드를 모으면 기본 획득량이 는다', function () {
  var f = fresh();
  var before = f.engine.pointsPerSecond(f.state);
  own(f.engine, f.state, 'adventurer'); // C 10pt
  var after = f.engine.pointsPerSecond(f.state);
  near(after - before, 10 * 0.02, 1e-9);
  own(f.engine, f.state, 'tom'); // L 320pt
  near(f.engine.pointsPerSecond(f.state) - before, (10 + 320) * 0.02, 1e-9);
});

test('적립: 선술집 호객 업그레이드가 초당 획득량을 올린다', function () {
  var f = fresh();
  f.state.points = 100000;
  f.engine.buyUpgrade(f.state, 'host');
  near(f.engine.pointsPerSecond(f.state), 2.0 + 0.6, 1e-9);
});

test('적립: tick 은 경과 시간만큼만 주고 10초를 넘겨 세지 않는다', function () {
  var f = fresh();
  f.state.points = 0;
  f.engine.tick(f.state, NOW + 3000);
  near(f.state.points, 6.0, 1e-6);
  f.engine.tick(f.state, NOW + 3000 + 60000);
  near(f.state.points, 6.0 + 20.0, 1e-6);
});

test('적립: 몬스터 약탈자의 본능이 확률적으로 포인트 대박을 준다', function () {
  var f = fresh({ seed: 7, rnd: function () { return 0; } });
  var engine = E.createEngine(DATA, { rnd: function () { return 0; }, now: function () { return NOW; } });
  var st = engine.defaultState(NOW);
  own(engine, st, 'goblin'); // N 5pt
  var before = st.points;
  var r = engine.tick(st, NOW + 10000);
  ok(r.jackpot, '대박이 발생해야 함');
  eq(st.stats.jackpots, 1);
  ok(st.points > before + engine.pointsPerSecond(st) * 10, '대박 보너스가 더해져야 함');
  near(r.jackpot.multiplier, 1 + 5 * 0.01, 1e-9);
});

test('적립: 몬스터 카드가 없으면 대박이 없다', function () {
  var engine = E.createEngine(DATA, { rnd: function () { return 0; }, now: function () { return NOW; } });
  var st = engine.defaultState(NOW);
  var r = engine.tick(st, NOW + 10000);
  eq(r.jackpot, null);
});

test('오프라인: 기본 2시간까지만 적립된다', function () {
  var f = fresh();
  f.state.lastSeen = NOW - 5 * 3600 * 1000;
  var p = f.engine.offlinePreview(f.state, NOW);
  eq(p.capped, true);
  eq(p.maxHours, 2);
  eq(p.countedSeconds, 7200);
  eq(p.points, Math.floor(2 * 7200));
});

test('오프라인: 주인의 금고로 최대 적립 시간이 늘어난다', function () {
  var f = fresh();
  f.state.points = 1000000;
  for (var i = 0; i < 3; i++) f.engine.buyUpgrade(f.state, 'vault');
  eq(f.engine.offlineMaxHours(f.state), 5);
  f.state.lastSeen = NOW - 5 * 3600 * 1000;
  eq(f.engine.offlinePreview(f.state, NOW).capped, false);
});

test('오프라인: 정산 후 수령하면 포인트가 더해지고 대기가 비워진다', function () {
  var f = fresh();
  f.state.lastSeen = NOW - 3600 * 1000;
  var pend = f.engine.settleOffline(f.state, NOW);
  ok(pend && pend.points > 0);
  var before = f.state.points;
  var r = f.engine.claimOffline(f.state);
  eq(r.ok, true);
  eq(f.state.points, before + r.points);
  eq(f.state.pendingOffline, null);
  eq(f.engine.claimOffline(f.state).ok, false);
});

test('오프라인: 1분 미만은 보상으로 만들지 않는다', function () {
  var f = fresh();
  f.state.lastSeen = NOW - 30000;
  eq(f.engine.settleOffline(f.state, NOW), null);
  eq(f.state.lastSeen, NOW);
});

/* ---------- 3. 확률 ---------- */

test('확률: 뽑기 분포가 기본 확률표와 일치한다', function () {
  var engine = E.createEngine(DATA, { rnd: E.mulberry32(99), now: function () { return NOW; } });
  var st = engine.defaultState(NOW);
  var N = 100000;
  var counts = {};
  for (var i = 0; i < N; i++) {
    var id = engine.rollRarity(st, { multi: false });
    counts[id] = (counts[id] || 0) + 1;
  }
  DATA.config.rarities.forEach(function (r) {
    var share = (counts[r.id] || 0) / N * 100;
    var tol = r.p >= 7 ? 0.6 : (r.p >= 1 ? 0.25 : (r.p >= 0.4 ? 0.12 : 0.04));
    near(share, r.p, tol, r.id + ' 확률');
  });
});

test('확률: 엘프 행운이 상위 등급 확률을 올린다', function () {
  function topShare(withElf) {
    var engine = E.createEngine(DATA, { rnd: E.mulberry32(4242), now: function () { return NOW; } });
    var st = engine.defaultState(NOW);
    if (withElf) own(engine, st, 'elf');
    var N = 120000, top = 0;
    for (var i = 0; i < N; i++) {
      var id = engine.rollRarity(st, { multi: false });
      if (['R', 'SR', 'EP', 'L', 'M'].indexOf(id) >= 0) top += 1;
    }
    return top / N * 100;
  }
  var base = topShare(false);
  var luck = topShare(true);
  ok(luck > base + 0.1, '행운 적용 시 상위 등급 비율이 더 높아야 함: ' + base.toFixed(3) + ' → ' + luck.toFixed(3));
  near(luck / base, 1 + 80 * 0.05 / 100, 0.02);
});

test('확률: 10팩 연속 뽑기 보너스가 에픽 이상 확률을 올린다', function () {
  function epicShare(multi) {
    var engine = E.createEngine(DATA, { rnd: E.mulberry32(2026), now: function () { return NOW; } });
    var st = engine.defaultState(NOW);
    var N = 150000, ep = 0;
    for (var i = 0; i < N; i++) {
      var id = engine.rollRarity(st, { multi: multi });
      if (['EP', 'L', 'M'].indexOf(id) >= 0) ep += 1;
    }
    return ep / N * 100;
  }
  var single = epicShare(false);
  var multi = epicShare(true);
  near(single, 1.8, 0.12, '단발 에픽 이상');
  ok(multi > single * 1.15, '10팩 보너스가 에픽 이상을 올려야 함: ' + single.toFixed(3) + ' → ' + multi.toFixed(3));
});

test('확률: 행운의 촛불 업그레이드가 10팩 보너스를 더 올린다', function () {
  function epicShare(level) {
    var engine = E.createEngine(DATA, { rnd: E.mulberry32(555), now: function () { return NOW; } });
    var st = engine.defaultState(NOW);
    st.upgrades.candle = level;
    var N = 150000, ep = 0;
    for (var i = 0; i < N; i++) {
      if (engine.isEpic(engine.rollRarity(st, { multi: true }))) ep += 1;
    }
    return ep / N * 100;
  }
  var lv0 = epicShare(0);
  var lv5 = epicShare(5);
  ok(lv5 > lv0 + 0.2, '촛불 레벨이 오르면 에픽 이상이 더 늘어야 함: ' + lv0.toFixed(3) + ' → ' + lv5.toFixed(3));
});

test('확률: 시리즈에 없는 등급이 뽑히면 가장 가까운 등급 카드로 내려간다', function () {
  var engine = E.createEngine(DATA, { rnd: function () { return 0; }, now: function () { return NOW; } });
  var st = engine.defaultState(NOW);
  var m = engine.cardForRarity('tavern_of_beginnings', 'M'); // 신화 카드 없음
  ok(m, '대체 카드가 있어야 함');
  eq(m.rarity, 'L');
});

/* ---------- 4. 카드팩 · 마일리지 ---------- */

test('카드팩: 1팩은 5장이고 새 카드는 도감에 등록된다', function () {
  var f = fresh({ seed: 11 });
  f.state.points = 1000;
  var price = f.engine.packPrice(f.state, false, 'tavern_of_beginnings');
  var r = f.engine.openPack(f.state, 'tavern_of_beginnings', { multi: false });
  eq(r.ok, true);
  eq(r.cards.length, 5);
  eq(f.state.stats.packsOpened, 1);
  eq(Object.keys(f.state.collection).length, r.newCount);
  eq(f.state.points, 1000 - price);
});

test('카드팩: 10팩 연속은 50장이고 연속 뽑기로 기록된다', function () {
  var f = fresh({ seed: 12 });
  f.state.points = 100000;
  var r = f.engine.openPack(f.state, 'tavern_of_beginnings', { multi: true });
  eq(r.ok, true);
  eq(r.cards.length, 50);
  eq(f.state.stats.packsOpened, 10);
  eq(f.state.stats.multiPacksOpened, 1);
});

test('카드팩: 포인트가 모자라면 열리지 않는다', function () {
  var f = fresh();
  f.state.points = 10;
  var r = f.engine.openPack(f.state, 'tavern_of_beginnings', {});
  eq(r.ok, false);
  eq(r.reason, 'points');
  eq(f.state.stats.packsOpened, 0);
});

test('카드팩: 중복 카드는 자동으로 마일리지로 바뀐다', function () {
  var f = fresh({ seed: 13 });
  f.state.points = 1e9;
  f.state.collection.elf = { count: 1, star: 1, firstAt: NOW };
  var before = f.state.mileage;
  var gotDup = false;
  for (var i = 0; i < 40 && !gotDup; i++) {
    var r = f.engine.openPack(f.state, 'tavern_of_beginnings', { multi: true });
    r.cards.forEach(function (c) { if (c.id === 'elf' && !c.isNew) gotDup = true; });
  }
  ok(gotDup, '엘프 SR 중복이 한 번은 나와야 함');
  ok(f.state.mileage > before, '중복 전환 마일리지가 쌓여야 함');
  eq(f.state.mileage - before >= f.engine.duplicateMileage(f.state, 'SR'), true);
});

test('마일리지: 상인의 저울이 중복 전환량을 올린다', function () {
  var f = fresh();
  var base = f.engine.duplicateMileage(f.state, 'SR');
  f.state.upgrades.scale = 5;
  near(f.engine.duplicateMileage(f.state, 'SR'), Math.round(60 * 1.5), 0.0001);
  ok(f.engine.duplicateMileage(f.state, 'SR') > base);
});

test('비용: 드워프 카드가 팩 가격을 할인한다', function () {
  var f = fresh();
  eq(f.engine.packPrice(f.state, false), 100);
  own(f.engine, f.state, 'dwarf'); // UC 20pt → 5%
  eq(f.engine.packPrice(f.state, false), 95);
  f.state.collection.dwarf.star = 5; // ×2.5 → 12.5%
  near(f.engine.packPrice(f.state, false), 100 * (1 - 0.125), 1);
});

test('비용: 황금 인장 할인은 20%에서 멈춘다', function () {
  var f = fresh();
  f.state.upgrades.seal = 10;
  near(f.engine.packPrice(f.state, false), 80, 0.5);
  f.state.upgrades.seal = 20; // 데이터상 최대 10레벨
  near(f.engine.packPrice(f.state, false), 80, 0.5);
});

test('비용: 10팩은 묶음 할인이 붙는다', function () {
  var f = fresh();
  eq(f.engine.packPrice(f.state, true, 'tavern_of_beginnings'), Math.round(1000 * 0.95));
});

test('비용: 시리즈 티어별 1팩 기본가가 정해져 있고 모르는 시리즈는 기본값으로 돌아간다', function () {
  var f = fresh();
  var expected = {
    tavern_of_beginnings: 100, mountain_village: 250, dark_forest: 600, spooky_graveyard: 1500,
    mad_lab: 3500, spirit_tree: 8000, demon_castle: 18000, celestial_sanctuary: 40000,
    twisted_rift: 80000, golden_pantheon: 150000
  };
  var fromJson = {};
  CARDS_JSON.series.forEach(function (s) { fromJson[s.id] = s.packCostPoints; });
  Object.keys(expected).forEach(function (id) {
    eq(f.engine.getSeries(id).packCostPoints, expected[id], id + ' 데이터 값');
    eq(fromJson[id], expected[id], id + ' cards.json 원본 값');
    eq(f.engine.seriesPackCost(id), expected[id], id + ' 1팩 기본가');
    eq(f.engine.packPrice(f.state, false, id), expected[id], id + ' 할인 없을 때 1팩 가격');
  });
  // data.js 와 JSON 원본이 같은 값을 쓴다.
  DATA.series.forEach(function (s) { eq(s.packCostPoints, fromJson[s.id], s.id + ' JSON 일치'); });
  // 티어가 높을수록 비싸다.
  var ordered = DATA.series.slice().sort(function (a, b) { return a.tier - b.tier; });
  ordered.forEach(function (s, i) {
    if (i) ok(s.packCostPoints >= ordered[i - 1].packCostPoints, s.id + ' 가 아래 티어보다 싸지 않다');
  });
  // 시리즈를 모르거나 넘기지 않으면 config 기본값(econ.packCostPoints)을 쓴다.
  eq(f.engine.seriesPackCost('no_such_series'), f.engine.econ.packCostPoints);
  eq(f.engine.seriesPackCost(), f.engine.econ.packCostPoints);
  eq(f.engine.packPrice(f.state, false), 100);
});

test('카드팩: 비싼 시리즈 팩은 그 시리즈 가격으로 차감된다', function () {
  var f = fresh({ seed: 21 });
  f.state.unlockedSeries.push('golden_pantheon');
  f.state.points = 200000;
  var r = f.engine.openPack(f.state, 'golden_pantheon', { multi: false });
  eq(r.ok, true);
  eq(r.price, 150000);
  eq(f.state.points, 50000);
  eq(f.state.stats.pointsSpent, 150000);
  eq(r.cards.length, 5);
  r.cards.forEach(function (c) { eq(f.engine.getCard(c.id).seriesId, 'golden_pantheon'); });
  // 포인트가 모자라면 열리지 않고 필요한 금액을 알려 준다.
  var before = f.state.points;
  eq(f.engine.canAffordPack(f.state, false, 'golden_pantheon'), false, '1팩은 아직 못 산다');
  var poor = f.engine.openPack(f.state, 'golden_pantheon', { multi: false });
  eq(poor.ok, false);
  eq(poor.reason, 'points');
  eq(poor.need, 150000);
  eq(f.state.points, before, '실패하면 포인트가 그대로다');
  eq(f.state.stats.packsOpened, 1, '실패한 개봉은 기록되지 않는다');
});

test('카드팩: 10팩 연속도 시리즈 가격 × 10 × 묶음 할인으로 계산된다', function () {
  var f = fresh({ seed: 22 });
  f.state.unlockedSeries.push('mountain_village');
  f.state.points = 10000;
  var multiPrice = f.engine.packPrice(f.state, true, 'mountain_village');
  eq(multiPrice, Math.round(250 * 10 * (1 - f.engine.econ.multiPackDiscount)));
  eq(f.engine.canAffordPack(f.state, true, 'mountain_village'), true);
  var pointsBefore = f.state.points;
  var spentBefore = f.state.stats.pointsSpent;
  var r = f.engine.openPack(f.state, 'mountain_village', { multi: true });
  eq(r.ok, true);
  eq(r.price, multiPrice);
  eq(f.state.stats.pointsSpent - spentBefore, multiPrice, '시리즈 가격만큼 차감');
  var reward = r.achievements.reduce(function (a, x) { return a + ((x.reward && x.reward.points) || 0); }, 0);
  eq(f.state.points, pointsBefore - multiPrice + reward, '가격만큼 줄고 업적 보상은 따로 더해진다');
  eq(r.cards.length, 50);
  // 같은 포인트로는 산골마을 10팩은 되지만 황금 신전 1팩은 안 된다.
  var g = fresh();
  g.state.unlockedSeries.push('golden_pantheon');
  g.state.points = 10000;
  eq(g.engine.canAffordPack(g.state, true, 'mountain_village'), true);
  eq(g.engine.canAffordPack(g.state, false, 'golden_pantheon'), false);
});

test('비용: 드워프·황금 인장 할인은 시리즈 기본가에 곱해진다', function () {
  var f = fresh();
  own(f.engine, f.state, 'dwarf'); // UC 20pt → 5%
  eq(f.engine.packPrice(f.state, false, 'dark_forest'), 570);
  eq(f.engine.packPrice(f.state, false, 'golden_pantheon'), Math.round(150000 * 0.95));
  var g = fresh();
  g.state.upgrades.seal = 10; // 상한 20%
  near(g.engine.packPrice(g.state, false, 'spooky_graveyard'), 1500 * 0.8, 0.5);
  eq(g.engine.packPrice(g.state, true, 'spooky_graveyard'), Math.round(1500 * 10 * 0.95 * 0.8));
});

test('튜토리얼: 확정 5장을 주고 다시 줄 수 없다', function () {
  var f = fresh();
  var r = f.engine.openTutorialPack(f.state);
  eq(r.ok, true);
  eq(r.cards.length, 5);
  eq(r.cards.every(function (c) { return c.isNew; }), true);
  eq(f.state.tutorialDone, true);
  eq(f.engine.openTutorialPack(f.state).ok, false);
  var ids = Object.keys(f.state.collection).sort().join(',');
  eq(ids, DATA.config.tutorial.cards.slice().sort().join(','));
});

test('일일: 하루 1회 무료 팩, 날짜가 바뀌면 다시 생긴다', function () {
  var f = fresh();
  eq(f.engine.freePacksLeft(f.state, NOW), 1);
  var r = f.engine.openDailyPack(f.state, 'tavern_of_beginnings', NOW);
  eq(r.ok, true);
  eq(r.cards.length, 5);
  eq(f.engine.freePacksLeft(f.state, NOW), 0);
  eq(f.engine.openDailyPack(f.state, 'tavern_of_beginnings', NOW).ok, false);
  var tomorrow = NOW + 24 * 3600 * 1000;
  eq(f.engine.freePacksLeft(f.state, tomorrow), 1);
});

/* ---------- 4b. 일일 선술집 의뢰 ---------- */

function questEngine() {
  var clock = { t: NOW };
  var engine = E.createEngine(DATA, { rnd: E.mulberry32(31), now: function () { return clock.t; } });
  var state = engine.defaultState(NOW);
  return { engine: engine, state: state, clock: clock };
}

function questOf(engine, state, id, now) {
  return engine.dailyQuestInfo(state, now).quests.filter(function (q) { return q.id === id; })[0];
}

test('의뢰: 3종이 정의되어 있고 처음에는 진행도 0·수령 불가', function () {
  var f = questEngine();
  var info = f.engine.dailyQuestInfo(f.state, NOW);
  eq(info.quests.length, 3);
  eq(info.quests.map(function (q) { return q.id; }).join(','), 'taste,handwork,patrol');
  eq(info.date, f.engine.dateKey(NOW));
  info.quests.forEach(function (q) {
    eq(q.cur, 0, q.id + ' 진행도 0');
    eq(q.done, false);
    eq(q.canClaim, false);
    ok(q.rewardText.length > 0, q.id + ' 보상 문구');
  });
  eq(f.engine.claimDailyQuest(f.state, 'taste', NOW).reason, 'progress');
  eq(f.engine.claimDailyQuest(f.state, 'nope', NOW).reason, 'unknown');
});

test('의뢰: 팩 개봉·강화·상점 행동이 각각 진행도를 올린다', function () {
  var f = questEngine();
  f.state.points = 1e9;
  f.state.mileage = 1e9;
  // 1) 카드팩 3회 개봉 (10팩은 10회로 센다)
  f.engine.openPack(f.state, 'tavern_of_beginnings', {});
  f.engine.openPack(f.state, 'tavern_of_beginnings', {});
  eq(questOf(f.engine, f.state, 'taste', NOW).cur, 2);
  f.engine.openPack(f.state, 'tavern_of_beginnings', { multi: true });
  eq(questOf(f.engine, f.state, 'taste', NOW).cur, 3, 'target 에서 멈춘다');
  eq(questOf(f.engine, f.state, 'taste', NOW).done, true);
  // 2) 성급 강화 / 공용 업그레이드
  eq(questOf(f.engine, f.state, 'handwork', NOW).cur, 0);
  var someCard = Object.keys(f.state.collection)[0];
  f.engine.upgradeStar(f.state, someCard);
  eq(questOf(f.engine, f.state, 'handwork', NOW).done, true);
  // 3) 상점 방문·구매·새로고침
  eq(questOf(f.engine, f.state, 'patrol', NOW).cur, 0);
  f.engine.noteMarketVisit(f.state, NOW);
  eq(questOf(f.engine, f.state, 'patrol', NOW).done, true);
  f.engine.noteMarketVisit(f.state, NOW);
  eq(questOf(f.engine, f.state, 'patrol', NOW).cur, 1, 'target 을 넘지 않는다');
});

test('의뢰: 업그레이드·암시장 구매·새로고침도 각각 진행도로 친다', function () {
  var f = questEngine();
  f.state.points = 1e9;
  f.state.mileage = 1e9;
  eq(f.engine.buyUpgrade(f.state, 'host').ok, true);
  eq(questOf(f.engine, f.state, 'handwork', NOW).done, true);
  f.engine.ensureMarket(f.state, NOW);
  var before = questOf(f.engine, f.state, 'patrol', NOW).cur;
  eq(before, 0);
  f.engine.refreshMarket(f.state, NOW);
  eq(questOf(f.engine, f.state, 'patrol', NOW).done, true);
  // 구매도 같은 카운터를 올린다(이미 target 이라 그대로 1)
  if (f.state.market.slots.length) f.engine.buyMarketItem(f.state, 0);
  eq(questOf(f.engine, f.state, 'patrol', NOW).cur, 1);
});

test('의뢰: 수령하면 보상이 한 번만 들어온다', function () {
  var f = questEngine();
  f.state.points = 1e9;
  for (var i = 0; i < 3; i++) f.engine.openPack(f.state, 'tavern_of_beginnings', {});
  var q = questOf(f.engine, f.state, 'taste', NOW);
  eq(q.canClaim, true);
  var points = f.state.points;
  var earn = f.state.stats.pointsEarned;
  var r = f.engine.claimDailyQuest(f.state, 'taste', NOW);
  eq(r.ok, true);
  eq(r.reward.points, 500);
  eq(f.state.points, points + 500);
  eq(f.state.stats.pointsEarned, earn + 500);
  eq(questOf(f.engine, f.state, 'taste', NOW).claimed, true);
  eq(questOf(f.engine, f.state, 'taste', NOW).canClaim, false);
  eq(f.engine.claimDailyQuest(f.state, 'taste', NOW).reason, 'claimed');
  eq(f.state.points, points + 500, '두 번째 수령은 보상이 없다');
  // 마일리지 보상 의뢰
  f.state.mileage = 0;
  f.engine.noteMarketVisit(f.state, NOW);
  var m = f.engine.claimDailyQuest(f.state, 'patrol', NOW);
  eq(m.ok, true);
  eq(f.state.mileage, 40);
});

test('의뢰: 날짜가 바뀌면 진행도와 수령 기록이 모두 초기화된다', function () {
  var f = questEngine();
  f.state.points = 1e9;
  for (var i = 0; i < 3; i++) f.engine.openPack(f.state, 'tavern_of_beginnings', {});
  f.engine.noteMarketVisit(f.state, NOW);
  f.engine.claimDailyQuest(f.state, 'taste', NOW);
  f.engine.claimDailyQuest(f.state, 'patrol', NOW);
  var today = f.engine.dailyQuestInfo(f.state, NOW);
  eq(today.quests[0].claimed, true);
  // 다음 날 자정 후
  f.clock.t = NOW + 24 * 3600 * 1000;
  var tomorrow = f.engine.dailyQuestInfo(f.state, f.clock.t);
  eq(tomorrow.date, f.engine.dateKey(f.clock.t));
  tomorrow.quests.forEach(function (q) {
    eq(q.cur, 0, q.id + ' 진행도 초기화');
    eq(q.claimed, false, q.id + ' 수령 기록 초기화');
    eq(q.canClaim, false);
  });
  // 새 날에도 다시 모아서 받을 수 있다.
  for (var k = 0; k < 3; k++) f.engine.openPack(f.state, 'tavern_of_beginnings', {});
  eq(f.engine.claimDailyQuest(f.state, 'taste', f.clock.t).ok, true);
});

/* ---------- 5. 강화 ---------- */

test('강화: 성급이 오르면 비용을 내고 배율이 적용된다', function () {
  var f = fresh();
  f.state.collection.adventurer = { count: 1, star: 1, firstAt: NOW };
  f.state.mileage = 100000;
  var cost = f.engine.starCost(f.state, 'adventurer');
  eq(cost, 6 * 16 * 1);
  var before = f.state.mileage;
  var r = f.engine.upgradeStar(f.state, 'adventurer');
  eq(r.ok, true);
  eq(f.state.collection.adventurer.star, 2);
  eq(f.state.mileage, before - cost);
  near(f.engine.cardContribution(f.state, 'adventurer'), 10 * 1.2, 1e-9);
});

test('강화: ★5에서 멈추고 최대 2.5배', function () {
  var f = fresh();
  f.state.collection.tom = { count: 1, star: 1, firstAt: NOW };
  f.state.mileage = 1e9;
  for (var i = 0; i < 4; i++) eq(f.engine.upgradeStar(f.state, 'tom').ok, true);
  eq(f.state.collection.tom.star, 5);
  eq(f.engine.starCost(f.state, 'tom'), null);
  eq(f.engine.upgradeStar(f.state, 'tom').reason, 'max');
  near(f.engine.starMul(f.state, 'tom'), 2.5, 1e-9);
});

test('강화: 마일리지가 모자라면 실패', function () {
  var f = fresh();
  f.state.collection.tom = { count: 1, star: 1, firstAt: NOW };
  f.state.mileage = 0;
  var r = f.engine.upgradeStar(f.state, 'tom');
  eq(r.ok, false);
  eq(r.reason, 'mileage');
  eq(f.state.collection.tom.star, 1);
});

test('업그레이드: 공용 업그레이드 비용과 최대 레벨', function () {
  var f = fresh();
  f.state.points = 1e9;
  f.state.mileage = 1e9;
  var c1 = f.engine.upgradeCostOf(f.state, 'host');
  eq(c1, 150);
  f.engine.buyUpgrade(f.state, 'host');
  eq(f.engine.upgradeLevel(f.state, 'host'), 1);
  ok(f.engine.upgradeCostOf(f.state, 'host') > c1);
  for (var i = 0; i < 30; i++) f.engine.buyUpgrade(f.state, 'host');
  eq(f.engine.upgradeLevel(f.state, 'host'), 25);
  eq(f.engine.upgradeCostOf(f.state, 'host'), null);
  eq(f.engine.buyUpgrade(f.state, 'host').reason, 'max');
});

test('밸런스: 선술집 호객은 Lv.25까지 오르고 비용 곡선이 버플로하지 않는다', function () {
  var f = fresh();
  var host = DATA.config.upgrades.filter(function (u) { return u.id === 'host'; })[0];
  eq(host.maxLevel, 25);
  f.state.points = 1e9;
  var prev = 0;
  for (var lv = 0; lv < 25; lv++) {
    var cost = f.engine.upgradeCostOf(f.state, 'host');
    ok(isFinite(cost) && cost > 0, 'Lv.' + (lv + 1) + ' 비용이 유효: ' + cost);
    ok(cost > prev, 'Lv.' + (lv + 1) + ' 비용이 오른다');
    prev = cost;
    eq(f.engine.buyUpgrade(f.state, 'host').ok, true, 'Lv.' + (lv + 1) + ' 구매');
  }
  eq(f.engine.upgradeLevel(f.state, 'host'), 25);
  ok(prev < 1e9, 'Lv.25 비용이 10억 미만: ' + prev);
  eq(f.engine.upgradeCostOf(f.state, 'host'), null, '최대 레벨이면 비용이 없다');
  // 효과: 초당 획득량이 perLevel × 25 만큼 는진다.
  near(f.engine.pointsPerSecond(f.state), 2.0 + host.perLevel * 25, 1e-9);
});

/* ---------- 6. 도감 · 마스터 보너스 ---------- */

test('도감: 시리즈 수집률과 완성 판정', function () {
  var f = fresh();
  var s0 = f.engine.seriesStats(f.state, 'tavern_of_beginnings');
  eq(s0.owned, 0); eq(s0.total, 7); eq(s0.rate, 0); eq(s0.complete, false);
  DATA.cards.forEach(function (c) { f.state.collection[c.id] = { count: 1, star: 1 }; });
  var s1 = f.engine.seriesStats(f.state, 'tavern_of_beginnings');
  eq(s1.owned, 7); eq(s1.rate, 1); eq(s1.complete, true);
});

test('도감: 100% 완성 시 영구 마스터 보너스가 3갈래로 붙는다', function () {
  var f = fresh();
  DATA.cards.filter(function (c) { return c.seriesId === 'tavern_of_beginnings'; })
    .forEach(function (c) { f.state.collection[c.id] = { count: 1, star: 1 }; });
  var humanBefore = f.engine.raceValue(f.state, 'human');
  var granted = f.engine.checkMaster(f.state, NOW);
  eq(granted.length, 1);
  eq(granted[0].title, '시작의 주인');
  var m = f.state.master.tavern_of_beginnings;
  eq(m.races.sort().join(','), 'dwarf,elf,human,monster');
  near(m.raceMultiplier, 2.0, 1e-9);
  near(m.encyclopediaPct, 0.10, 1e-9);
  // 종족 배율 ×2, 도감 누적 +10% → human 1.1×2 = 2.2배
  near(f.engine.raceValue(f.state, 'human') / humanBefore, 2.0 * 1.1, 1e-9);
  eq(f.engine.checkMaster(f.state, NOW).length, 0, '두 번 지급되면 안 됨');
});

test('도감: 완성 보너스는 카드가 추가돼 100%가 깨져도 회수되지 않는다', function () {
  var data = clone(DATA);
  var engine = E.createEngine(data, { rnd: E.mulberry32(3), now: function () { return NOW; } });
  var st = engine.defaultState(NOW);
  data.cards.forEach(function (c) { st.collection[c.id] = { count: 1, star: 1 }; });
  engine.checkMaster(st, NOW);
  var beforeRaw = engine.raceRaw(st, 'human');
  var beforeValue = engine.raceValue(st, 'human');
  // 데이터 확장: 새 카드 한 장이 추가되어 수집률 87.5%가 됨
  data.cards.push({ id: 'newbie', seriesId: 'tavern_of_beginnings', race: 'human', rarity: 'N', name: '새 카드', title: 't', art: 'cards/goblin.webp', lore: 'x', quote: 'y' });
  delete st.collection.adventurer;
  eq(engine.seriesStats(st, 'tavern_of_beginnings').complete, false);
  eq(!!st.master.tavern_of_beginnings, true, '마스터 보너스는 유지');
  // 모은 카드가 줄어도 배율(×2.0 ×1.1)은 그대로 걸린다
  near(engine.raceValue(st, 'human'), beforeValue * (beforeRaw - 10) / beforeRaw, 1e-6);
});

test('도감: 탁자 진열은 최대 3장', function () {
  var f = fresh();
  ['goblin', 'elf', 'tom', 'mage'].forEach(function (id) { f.state.collection[id] = { count: 1, star: 1 }; });
  eq(f.engine.toggleDisplay(f.state, 'goblin').ok, true);
  eq(f.engine.toggleDisplay(f.state, 'elf').ok, true);
  eq(f.engine.toggleDisplay(f.state, 'tom').ok, true);
  var r = f.engine.toggleDisplay(f.state, 'mage');
  eq(r.ok, false); eq(r.reason, 'full');
  eq(f.engine.toggleDisplay(f.state, 'goblin').displayed, false);
  eq(f.state.displayed.length, 2);
});

test('도감: 미보유 카드는 실루엣으로 남고 해금 힌트가 있다', function () {
  var f = fresh();
  var locked = f.engine.lockedSeriesList(f.state);
  eq(locked.length, DATA.futureSeries.length);
  locked.forEach(function (l) {
    ok(l.hint && l.hint.length > 5, '힌트 누락');
    eq(l.unlocked, false);
    eq(l.conditionMet, false);
  });
});

/* ---------- 7. 업적 ---------- */

test('업적: 팩 개봉 수에 따라 보상이 한 번만 지급된다', function () {
  var f = fresh({ seed: 21 });
  f.state.points = 1e9;
  for (var i = 0; i < 5; i++) f.engine.openPack(f.state, 'tavern_of_beginnings', {});
  ok(f.state.achievements.packs5, '5회 업적');
  var before = f.state.points;
  var again = f.engine.checkAchievements(f.state);
  eq(again.length, 0);
  eq(f.state.points, before);
});

test('업적: 엘프 첫 수집·10팩 연속·50% 수집', function () {
  var f = fresh({ seed: 22 });
  f.state.points = 1e9;
  own(f.engine, f.state, 'elf');
  f.engine.checkAchievements(f.state);
  ok(f.state.achievements.elf1, '엘프 업적');
  f.engine.openPack(f.state, 'tavern_of_beginnings', { multi: true });
  ok(f.state.achievements.multi1, '10팩 업적');
  var half = false;
  for (var i = 0; i < 30; i++) {
    f.engine.openPack(f.state, 'tavern_of_beginnings', { multi: true });
    if (f.state.achievements.half1) { half = true; break; }
  }
  ok(half, '50% 수집 업적');
});

test('업적: 100% 완성은 금장으로 게시판에 남는다', function () {
  var f = fresh();
  DATA.cards.forEach(function (c) { f.state.collection[c.id] = { count: 1, star: 1 }; });
  var unlocked = f.engine.checkAchievements(f.state);
  f.engine.checkMaster(f.state, NOW);
  unlocked = unlocked.concat(f.engine.checkAchievements(f.state));
  var full = unlocked.filter(function (u) { return u.id === 'full1'; })[0];
  ok(full, '완성 업적이 열려야 함');
  eq(full.gold, true);
  ok(f.state.achievements.full1);
});

test('업적: 기존 6종 + 중·후반 12종 = 18종이 정의되어 있다', function () {
  var list = DATA.config.achievements;
  eq(list.length, 18);
  var ids = list.map(function (a) { return a.id; });
  ['packs5', 'packs10', 'elf1', 'half1', 'multi1', 'full1'].forEach(function (id) {
    ok(ids.indexOf(id) >= 0, '기존 업적 ' + id);
  });
  ['uniq30', 'uniq60', 'uniq100', 'uniq150', 'uniq212', 'series3', 'series5', 'series10', 'packs50', 'packs200', 'multi10', 'mythic1']
    .forEach(function (id) { ok(ids.indexOf(id) >= 0, '신규 업적 ' + id); });
  var types = {};
  list.forEach(function (a) { types[a.type] = (types[a.type] || 0) + 1; });
  eq(types.uniqueCards, 5);
  eq(types.seriesComplete, 4);
  eq(types.packsOpened, 4);
  eq(types.multiPacks, 2);
  eq(types.rarityCollected, 1);
  // 212종 업적은 실제 카드 수와 맞아떨어져야 한다.
  var full = list.filter(function (a) { return a.id === 'uniq212'; })[0];
  eq(full.target, DATA.cards.length);
  eq(DATA.cards.length, 212);
});

test('업적: 고유 카드 수집(uniqueCards)이 종 수에 맞게 순서대로 지급된다', function () {
  var f = fresh();
  var ids = DATA.cards.map(function (c) { return c.id; });
  var order = [30, 60, 100, 150];
  var expectIds = ['uniq30', 'uniq60', 'uniq100', 'uniq150'];
  order.forEach(function (n, idx) {
    while (Object.keys(f.state.collection).length < n) {
      var id = ids[Object.keys(f.state.collection).length];
      own(f.engine, f.state, id);
    }
    var got = f.engine.checkAchievements(f.state).map(function (u) { return u.id; });
    ok(got.indexOf(expectIds[idx]) >= 0, n + '종에서 ' + expectIds[idx] + ' 지급');
    if (idx > 0) ok(got.indexOf(expectIds[idx - 1]) < 0, '이전 단계는 다시 지급되지 않는다');
  });
  eq(f.engine.achievementProgress(f.state, { type: 'uniqueCards', target: 150 }).cur, 150);
  // 전 종 완성
  DATA.cards.forEach(function (c) { own(f.engine, f.state, c.id); });
  var all = f.engine.checkAchievements(f.state).map(function (u) { return u.id; });
  ok(all.indexOf('uniq212') >= 0, '212종 전 종 완성 지급');
  eq(f.engine.achievementProgress(f.state, { type: 'uniqueCards', target: 212 }).cur, 212);
});

test('업적: 신화(M) 등급 첫 수집이 한 번만 지급된다', function () {
  var f = fresh();
  var mythic = DATA.cards.filter(function (c) { return c.rarity === 'M'; })[0];
  ok(mythic, '신화 카드가 데이터에 있다');
  eq(f.engine.achievementProgress(f.state, { type: 'rarityCollected', rarity: 'M', target: 1 }).cur, 0);
  own(f.engine, f.state, mythic.id);
  eq(f.engine.achievementProgress(f.state, { type: 'rarityCollected', rarity: 'M', target: 1 }).cur, 1);
  var got = f.engine.checkAchievements(f.state).map(function (u) { return u.id; });
  ok(got.indexOf('mythic1') >= 0, '신화 첫 수집 업적');
  var before = f.state.points;
  eq(f.engine.checkAchievements(f.state).length, 0, '두 번 지급되지 않는다');
  eq(f.state.points, before);
});

test('업적: 시리즈 완성 3·5·10개와 팩 50·200회·10팩 10회가 단계별로 열린다', function () {
  var f = fresh();
  // 팩 개봉 수는 통계로만 올려 판정한다(실제 개봉 없이).
  f.state.stats.packsOpened = 50;
  var got = f.engine.checkAchievements(f.state).map(function (u) { return u.id; });
  ok(got.indexOf('packs50') >= 0, '50회 업적');
  f.state.stats.packsOpened = 200;
  got = f.engine.checkAchievements(f.state).map(function (u) { return u.id; });
  ok(got.indexOf('packs200') >= 0, '200회 업적');
  f.state.stats.multiPacksOpened = 10;
  got = f.engine.checkAchievements(f.state).map(function (u) { return u.id; });
  ok(got.indexOf('multi10') >= 0, '10팩 10회 업적');
  // 시리즈 완성은 마스터 기록으로 판정한다.
  var seriesIds = DATA.series.map(function (s) { return s.id; });
  seriesIds.slice(0, 3).forEach(function (id) { f.state.master[id] = { title: id, races: [] }; });
  got = f.engine.checkAchievements(f.state).map(function (u) { return u.id; });
  ok(got.indexOf('series3') >= 0, '3개 완성 업적');
  ok(got.indexOf('series5') < 0, '5개는 아직');
  seriesIds.slice(3, 5).forEach(function (id) { f.state.master[id] = { title: id, races: [] }; });
  got = f.engine.checkAchievements(f.state).map(function (u) { return u.id; });
  ok(got.indexOf('series5') >= 0, '5개 완성 업적');
  seriesIds.slice(5, 10).forEach(function (id) { f.state.master[id] = { title: id, races: [] }; });
  got = f.engine.checkAchievements(f.state).map(function (u) { return u.id; });
  ok(got.indexOf('series10') >= 0, '10개 올 마스터 업적');
  eq(Object.keys(f.state.master).length, 10);
});

test('업적: 예전 저장본(tavern.save.v1)을 불러와도 새 업적이 안전하게 평가·지급된다', function () {
  var f = fresh();
  // v1.1.1 까지의 저장본처럼 새 필드가 전혀 없는 상태.
  var old = { v: 1, points: 100, mileage: 10, collection: {}, upgrades: { host: 3 }, stats: { packsOpened: 12, pulls: 60, multiPacksOpened: 2, byRarity: {} } };
  DATA.cards.slice(0, 62).forEach(function (c) { old.collection[c.id] = { count: 1, star: 1 }; });
  var st = f.engine.load(clone(old), NOW);
  ok(st.daily && st.daily.quests, '일일 의뢰 필드가 채워진다');
  ok(st.daily.questClaims, '수령 기록 필드가 채워진다');
  var granted = f.engine.checkAchievements(st, NOW).map(function (u) { return u.id; });
  ok(granted.indexOf('uniq30') >= 0, '고유 30종 업적이 지급');
  ok(granted.indexOf('uniq60') >= 0, '고유 60종 업적이 지급');
  ok(st.points > 100, '보상 포인트가 들어온다');
  // 저장 → 다시 불러도 같은 평가(중복 지급 없음)
  var again = f.engine.load(f.engine.save(st), NOW);
  eq(f.engine.checkAchievements(again, NOW).length, 0);
  ok(again.achievements.uniq60, '저장본에 업적이 남는다');
});

/* ---------- 8. 상점 ---------- */

test('상점: 암시장은 3~4칸이 채워지고 실제 카드만 진열된다', function () {
  var f = fresh({ seed: 31 });
  var slots = f.engine.ensureMarket(f.state, NOW);
  ok(slots.length >= 3 && slots.length <= 4, '칸 수: ' + slots.length);
  slots.forEach(function (s) {
    ok(f.engine.getCard(s.cardId), '카드 존재');
    eq(s.rarity, f.engine.getCard(s.cardId).rarity);
    ok(s.price > 0);
  });
});

test('상점: 자동 갱신 시각이 지나면 진열이 바뀐다', function () {
  var f = fresh({ seed: 32 });
  var first = f.engine.ensureMarket(f.state, NOW).map(function (s) { return s.cardId + s.price; }).join('|');
  f.engine.ensureMarket(f.state, NOW + 25 * 3600 * 1000);
  var second = f.state.market.slots.map(function (s) { return s.cardId + s.price; }).join('|');
  ok(first !== second, '자동 갱신되어야 함');
});

test('상점: 수동 새로고침은 하루 1회 무료, 이후 마일리지로 최대 5회', function () {
  var f = fresh({ seed: 33 });
  f.state.mileage = 1e9;
  var r1 = f.engine.refreshMarket(f.state, NOW);
  eq(r1.ok, true); eq(r1.free, true); eq(r1.price, 0);
  var paid = [];
  for (var i = 0; i < 5; i++) {
    var r = f.engine.refreshMarket(f.state, NOW);
    eq(r.ok, true); eq(r.free, false);
    paid.push(r.price);
  }
  ok(paid[1] > paid[0], '가격이 오른다');
  var last = f.engine.refreshMarket(f.state, NOW);
  eq(last.ok, false); eq(last.reason, 'limit');
  eq(f.engine.refreshInfo(f.state, NOW + 24 * 3600 * 1000).totalLeft, 6);
});

test('상점: 매물을 마일리지로 사면 도감에 들어온다', function () {
  var f = fresh({ seed: 34 });
  f.engine.ensureMarket(f.state, NOW);
  f.state.mileage = 1e9;
  var item = f.state.market.slots[0];
  var before = f.state.mileage;
  var r = f.engine.buyMarketItem(f.state, 0);
  eq(r.ok, true);
  eq(f.state.mileage, before - item.price);
  ok(f.state.collection[item.cardId]);
  eq(f.state.market.slots.length, 3);
});

test('상점: 마일리지가 모자라면 매물을 살 수 없다', function () {
  var f = fresh({ seed: 35 });
  f.engine.ensureMarket(f.state, NOW);
  f.state.mileage = 0;
  var r = f.engine.buyMarketItem(f.state, 0);
  eq(r.ok, false); eq(r.reason, 'mileage');
  eq(f.state.market.slots.length >= 3, true);
});

test('상점: 미확인 카드팩은 조건·마일리지·카드 데이터가 모두 있어야 해금된다', function () {
  var f = fresh();
  f.state.mileage = 1e9;
  // 1) 조건 미충족
  eq(f.engine.unlockSeries(f.state, 'monster_series').reason, 'condition');
  // 2) 조건 충족했지만 카드 데이터가 없음
  ['goblin', 'elf', 'tom', 'mage'].forEach(function (id) { f.state.collection[id] = { count: 1, star: 1 }; });
  var r = f.engine.unlockSeries(f.state, 'monster_series');
  eq(r.ok, false); eq(r.reason, 'no-cards');
  // 3) 데이터를 추가하면 해금된다
  var data = clone(DATA);
  data.cards.push({ id: 'orc', seriesId: 'monster_series', race: 'monster', rarity: 'N', name: '오크', title: 't', art: 'cards/goblin.webp', lore: 'x', quote: 'y' });
  data.series.push({ id: 'monster_series', name: '몬스터의 야영지', tier: 1, master: { title: '야영지의 주인' } });
  var engine = E.createEngine(data, { rnd: E.mulberry32(1), now: function () { return NOW; } });
  var st = engine.defaultState(NOW);
  ['goblin', 'elf', 'tom', 'mage'].forEach(function (id) { st.collection[id] = { count: 1, star: 1 }; });
  st.mileage = 1e9;
  var u = engine.unlockSeries(st, 'monster_series');
  eq(u.ok, true);
  ok(st.unlockedSeries.indexOf('monster_series') >= 0);
  var open = engine.openPack(st, 'monster_series', {});
  eq(open.ok, true);
  eq(open.cards[0].id, 'orc');
});

/* ---------- 9. 산골마을 (신규 시리즈) ---------- */

test('확률: 신화가 없는 팩은 빠진 등급을 빼고 100%로 재정규화된다', function () {
  var engine = E.createEngine(DATA, { rnd: E.mulberry32(818), now: function () { return NOW; } });
  var st = engine.defaultState(NOW);
  var N = 200000, counts = {}, mythic = 0;
  for (var i = 0; i < N; i++) {
    var id = engine.rollRarity(st, { multi: false, seriesId: 'mountain_village' });
    counts[id] = (counts[id] || 0) + 1;
    if (id === 'M') mythic += 1;
  }
  eq(mythic, 0, '산골마을 팩에서 신화가 나오면 안 된다');
  var shares = {};
  Object.keys(counts).forEach(function (k) { shares[k] = counts[k] / N * 100; });
  var sum = Object.keys(shares).reduce(function (a, k) { return a + shares[k]; }, 0);
  near(sum, 100, 0.001, '존재하는 등급의 확률 합이 100%');
  var denom = 100 - 0.05;
  near(shares.N, 45 / denom * 100, 0.6, 'N 재정규화');
  near(shares.L, 0.45 / denom * 100, 0.06, 'L 재정규화');
  eq(!!shares.EP, true, 'EP 도 나온다');
  // 같은 확률표라도 시리즈를 지정하지 않으면 M 이 (아주 드물게) 나온다.
  var mythicAny = 0;
  for (var j = 0; j < 200000; j++) if (engine.rollRarity(st, { multi: false }) === 'M') mythicAny += 1;
  ok(mythicAny > 0, '시리즈 미지정 시 기본 확률표에는 M 이 남아 있다');
});

test('카드팩: 산골마을 팩은 N~L 카드만 나오고 M 카드가 없다', function () {
  var data = clone(DATA);
  var engine = E.createEngine(data, { rnd: E.mulberry32(97), now: function () { return NOW; } });
  var st = engine.defaultState(NOW);
  st.unlockedSeries.push('mountain_village');
  st.points = 1e9;
  var r = engine.openPack(st, 'mountain_village', { multi: true });
  eq(r.ok, true);
  eq(r.cards.length, 50);
  var s = {};
  r.cards.forEach(function (c) {
    var card = engine.getCard(c.id);
    eq(card.seriesId, 'mountain_village', c.id + ' 은 산골마을 카드');
    eq(c.rarity === 'M', false, 'M 카드 없음');
    s[c.rarity] = true;
  });
  ok(Object.keys(s).length >= 3, '여러 등급이 나온다');
});

test('해금: 시작의 선술집 50%를 모으면 산골마을을 마일리지로 해금한다', function () {
  var f = fresh();
  ['goblin', 'elf', 'tom', 'mage'].forEach(function (id) { f.state.collection[id] = { count: 1, star: 1 }; });
  eq(f.engine.futureStatus(f.state, DATA.futureSeries.filter(function (x) { return x.id === 'mountain_village'; })[0]).conditionMet, true);
  var need = DATA.futureSeries.filter(function (x) { return x.id === 'mountain_village'; })[0].costMileage;
  f.state.mileage = need - 1;
  eq(f.engine.unlockSeries(f.state, 'mountain_village').reason, 'mileage');
  f.state.mileage = need;
  var u = f.engine.unlockSeries(f.state, 'mountain_village');
  eq(u.ok, true);
  eq(f.state.mileage, 0);
  ok(f.state.unlockedSeries.indexOf('mountain_village') >= 0);
  var st = f.engine.seriesStats(f.state, 'mountain_village');
  eq(st.total, 25);
  eq(st.owned, 0);
  f.state.points = 1e9;
  eq(f.engine.openPack(f.state, 'mountain_village', {}).ok, true);
});

test('해금: 산골마을 50%(13종)를 모으면 어두운 깊은 숲을 ✦2,400 으로 해금한다', function () {
  var f = fresh();
  var mcards = DATA.cards.filter(function (c) { return c.seriesId === 'mountain_village'; }).slice(0, 13);
  mcards.forEach(function (c) { f.state.collection[c.id] = { count: 1, star: 1 }; });
  var fdata = DATA.futureSeries.filter(function (x) { return x.id === 'dark_forest'; })[0];
  eq(f.engine.futureStatus(f.state, fdata).conditionMet, true, '산골마을 13/25 = 52%');
  eq(f.engine.unlockSeries(f.state, 'dark_forest').reason, 'mileage');
  f.state.mileage = 2400;
  var u = f.engine.unlockSeries(f.state, 'dark_forest');
  eq(u.ok, true);
  eq(f.state.mileage, 0);
  eq(f.engine.seriesStats(f.state, 'dark_forest').total, 25);
  f.state.points = 1e9;
  var r = f.engine.openPack(f.state, 'dark_forest', {});
  eq(r.ok, true);
  r.cards.forEach(function (c) {
    eq(f.engine.getCard(c.id).seriesId, 'dark_forest', c.id + ' 은 어두운 깊은 숲 카드');
    eq(c.rarity === 'M', false, 'M 카드 없음');
  });
  // 12종(48%)만으로는 조건이 모자란다.
  var g = fresh();
  DATA.cards.filter(function (c) { return c.seriesId === 'mountain_village'; }).slice(0, 12)
    .forEach(function (c) { g.state.collection[c.id] = { count: 1, star: 1 }; });
  g.state.mileage = 2400;
  eq(g.engine.futureStatus(g.state, fdata).conditionMet, false);
  eq(g.engine.unlockSeries(g.state, 'dark_forest').reason, 'condition');
});

test('해금: 어두운 깊은 숲 50%(13종)를 모으면 으스스한 공동묘지를 ✦2,800 으로 해금한다', function () {
  var f = fresh();
  var dcards = DATA.cards.filter(function (c) { return c.seriesId === 'dark_forest'; }).slice(0, 13);
  dcards.forEach(function (c) { f.state.collection[c.id] = { count: 1, star: 1 }; });
  var fdata = DATA.futureSeries.filter(function (x) { return x.id === 'spooky_graveyard'; })[0];
  eq(f.engine.futureStatus(f.state, fdata).conditionMet, true, '어두운 깊은 숲 13/25 = 52%');
  eq(f.engine.unlockSeries(f.state, 'spooky_graveyard').reason, 'mileage');
  f.state.mileage = 2800;
  var u = f.engine.unlockSeries(f.state, 'spooky_graveyard');
  eq(u.ok, true);
  eq(f.state.mileage, 0);
  eq(f.engine.seriesStats(f.state, 'spooky_graveyard').total, 25);
  f.state.points = 1e9;
  var r = f.engine.openPack(f.state, 'spooky_graveyard', {});
  eq(r.ok, true);
  r.cards.forEach(function (c) {
    eq(f.engine.getCard(c.id).seriesId, 'spooky_graveyard', c.id + ' 은 으스스한 공동묘지 카드');
    eq(c.rarity === 'M', false, 'M 카드 없음');
  });
  // 12종(48%)만으로는 조건이 모자란다.
  var g = fresh();
  DATA.cards.filter(function (c) { return c.seriesId === 'dark_forest'; }).slice(0, 12)
    .forEach(function (c) { g.state.collection[c.id] = { count: 1, star: 1 }; });
  g.state.mileage = 2800;
  eq(g.engine.futureStatus(g.state, fdata).conditionMet, false);
  eq(g.engine.unlockSeries(g.state, 'spooky_graveyard').reason, 'condition');
});

test('해금: 공동묘지 50%(13종)를 모으면 미친박사의 연구실을 ✦3,600 으로 해금한다', function () {
  var f = fresh();
  var gcards = DATA.cards.filter(function (c) { return c.seriesId === 'spooky_graveyard'; }).slice(0, 13);
  gcards.forEach(function (c) { f.state.collection[c.id] = { count: 1, star: 1 }; });
  var fdata = DATA.futureSeries.filter(function (x) { return x.id === 'mad_lab'; })[0];
  eq(f.engine.futureStatus(f.state, fdata).conditionMet, true, '공동묘지 13/25 = 52%');
  eq(f.engine.unlockSeries(f.state, 'mad_lab').reason, 'mileage');
  f.state.mileage = 3600;
  var u = f.engine.unlockSeries(f.state, 'mad_lab');
  eq(u.ok, true);
  eq(f.state.mileage, 0);
  eq(f.engine.seriesStats(f.state, 'mad_lab').total, 25);
  f.state.points = 1e9;
  var r = f.engine.openPack(f.state, 'mad_lab', {});
  eq(r.ok, true);
  r.cards.forEach(function (c) {
    eq(f.engine.getCard(c.id).seriesId, 'mad_lab', c.id + ' 은 미친박사의 연구실 카드');
    eq(c.rarity === 'M', false, 'M 카드 없음');
  });
  // 12종(48%)만으로는 조건이 모자란다.
  var g = fresh();
  DATA.cards.filter(function (c) { return c.seriesId === 'spooky_graveyard'; }).slice(0, 12)
    .forEach(function (c) { g.state.collection[c.id] = { count: 1, star: 1 }; });
  g.state.mileage = 3600;
  eq(g.engine.futureStatus(g.state, fdata).conditionMet, false);
  eq(g.engine.unlockSeries(g.state, 'mad_lab').reason, 'condition');
});

test('자동 해금: 지정 카드 3장을 모으면 뒤틀린 차원의 틈이 마일리지 없이 열린다', function () {
  var f = fresh({ seed: 41 });
  f.state.mileage = 12345;
  var before = f.engine.lockedSeriesList(f.state).filter(function (l) { return l.id === 'twisted_rift'; })[0];
  eq(before.auto, true, '자동 해금 팩');
  eq(before.unlocked, false);
  eq(before.autoUnlock.cur, 0);
  eq(before.autoUnlock.total, 3);
  ok(before.autoUnlock.label.indexOf('0/3') >= 0, '달성도 표기');
  eq(before.unlockable, false, '마일리지 구매 대상이 아니다');

  own(f.engine, f.state, 'ludwig');
  own(f.engine, f.state, 'six_legged_mutant_chimera');
  var mid = f.engine.lockedSeriesList(f.state).filter(function (l) { return l.id === 'twisted_rift'; })[0];
  eq(mid.autoUnlock.cur, 2);
  eq(mid.autoUnlock.met, false);
  eq(f.engine.checkAutoUnlock(f.state).length, 0, '2장으로는 아직 열리지 않는다');

  own(f.engine, f.state, 'eileen');
  var done = f.engine.lockedSeriesList(f.state).filter(function (l) { return l.id === 'twisted_rift'; })[0];
  eq(done.autoUnlock.met, true);
  eq(done.autoUnlock.missing.length, 0);

  // 팩 개봉 흐름에서도 같은 조건이 확인되어 즉시 열린다(마일리지 차감 없음).
  f.state.points = 1e9;
  var beforeMileage = f.state.mileage;
  var r = f.engine.openPack(f.state, 'tavern_of_beginnings', {});
  eq(r.ok, true);
  ok(r.newlyUnlockedSeries.some(function (s) { return s.seriesId === 'twisted_rift'; }), '개봉 결과로 알린다');
  ok(f.state.unlockedSeries.indexOf('twisted_rift') >= 0, '해금됨');
  var dupMileage = r.cards.reduce(function (acc, c) { return acc + (c.duplicateMileage || 0); }, 0);
  var achMileage = (r.achievements || []).reduce(function (acc, a) {
    return acc + ((a.reward && a.reward.mileage) || 0);
  }, 0);
  eq(f.state.mileage, beforeMileage + dupMileage + achMileage, '해금에는 마일리지를 쓰지 않는다');
  eq(f.engine.openPack(f.state, 'twisted_rift', {}).ok, true, '열린 팩을 바로 열 수 있다');
});

test('자동 해금: 마스터 3개를 완성하면 신들의 황금 신전이 열린다', function () {
  var f = fresh({ seed: 42 });
  var g = f.engine.lockedSeriesList(f.state).filter(function (l) { return l.id === 'golden_pantheon'; })[0];
  eq(g.auto, true);
  eq(g.cost, 0);
  eq(g.autoUnlock.type, 'masters');
  eq(g.autoUnlock.total, 3);
  ok(g.autoUnlock.label.indexOf('0/3') >= 0);

  ['mountain_village', 'dark_forest'].forEach(function (sid) {
    seriesCards(sid).forEach(function (c) { f.state.collection[c.id] = { count: 1, star: 1 }; });
  });
  eq(f.engine.checkMaster(f.state).length, 2);
  eq(f.engine.checkAutoUnlock(f.state).length, 0, '마스터 2개로는 아직');

  seriesCards('spooky_graveyard').forEach(function (c) { f.state.collection[c.id] = { count: 1, star: 1 }; });
  eq(f.engine.checkMaster(f.state).length, 1);
  var opened = f.engine.checkAutoUnlock(f.state);
  eq(opened.length, 1);
  eq(opened[0].seriesId, 'golden_pantheon');
  eq(opened[0].auto, true);
  ok(f.state.unlockedSeries.indexOf('golden_pantheon') >= 0);

  // 오프라인 정산 시점(저장본 로드)에도 자동 해금이 확인된다.
  var h = fresh({ seed: 43 });
  ['mountain_village', 'dark_forest', 'spooky_graveyard'].forEach(function (sid) {
    seriesCards(sid).forEach(function (c) { h.state.collection[c.id] = { count: 1, star: 1 }; });
  });
  h.engine.checkMaster(h.state);
  eq(h.engine.checkAutoUnlock(h.state).length, 1, '로드 전에 이미 열린다');
  var st = h.engine.load(h.engine.save(h.state), NOW);
  eq(h.engine.checkAutoUnlock(st).length, 0, '이미 열린 팩을 다시 열지 않는다');
  ok(st.unlockedSeries.indexOf('golden_pantheon') >= 0, '로드된 상태에서도 열려 있다');
});

test('자동 해금: 마일리지로는 팔지 않고, 조건을 채우기 전에는 열리지 않는다', function () {
  var f = fresh({ seed: 44 });
  f.state.mileage = 1e9;
  var r = f.engine.unlockSeries(f.state, 'twisted_rift');
  eq(r.ok, false);
  eq(r.reason, 'auto');
  eq(f.state.mileage, 1e9, '마일리지가 그대로다');
  eq(f.state.unlockedSeries.indexOf('twisted_rift'), -1);
});

test('신화(M): 황금 신전 팩에서만 신화가 나오고 M 이 없는 팩은 재정규화된다', function () {
  var f = fresh({ seed: 45 });
  var got = {};
  for (var i = 0; i < 40000; i++) {
    var r = f.engine.rollRarity(f.state, { seriesId: 'golden_pantheon' });
    got[r] = (got[r] || 0) + 1;
  }
  ok(got.M > 0, '신화 카드가 나온다: ' + got.M);
  ok(got.L > 0, '레전드도 나온다');
  var mv = {};
  for (var j = 0; j < 8000; j++) {
    var q = f.engine.rollRarity(f.state, { seriesId: 'mountain_village' });
    mv[q] = (mv[q] || 0) + 1;
  }
  eq(!!mv.M, false, 'M 이 없는 팩에서는 신화가 나오지 않는다');
  var mw = f.engine.rarityWeightsFor(f.state, 'mountain_village');
  eq(mw[7], 0, 'M 가중치를 0으로 만든다');
  near(mw.reduce(function (a, b) { return a + b; }, 0), 100 - 0.05, 1e-9, 'M 이 빠진 만큼만 남는다');
});

test('종족 특성: 정령 마일리지 환급 — 마일리지를 쓰면 일부가 돌아온다', function () {
  var f = fresh();
  var plain = fresh();
  eq(f.engine.mileageRefundRate(f.state), 0, '카드가 없으면 환급이 없다');
  own(f.engine, f.state, 'ariella');
  near(f.engine.mileageRefundRate(f.state), 0.32, 1e-12, 'L 320 × 0.10% = 32%');

  f.state.mileage = 1e6;
  var cost = f.engine.starCost(f.state, 'ariella');
  var r = f.engine.upgradeStar(f.state, 'ariella');
  eq(r.ok, true);
  eq(r.refund, Math.floor(cost * 0.32));
  eq(f.state.mileage, 1e6 - cost + Math.floor(cost * 0.32));

  // 상점 매물도 같은 환급을 받는다.
  plain.engine.ensureMarket(plain.state, NOW);
  plain.state.mileage = 1e6;
  var item = plain.state.market.slots[0];
  plain.engine.buyMarketItem(plain.state, 0);
  eq(plain.state.mileage, 1e6 - item.price, '정령 카드가 없으면 그대로 낸다');
});

test('종족 특성: 신의 가호 — 포인트 적립과 오프라인 효율이 함께 오른다', function () {
  var f = fresh();
  var base = f.engine.pointsPerSecond(f.state);
  var baseEff = f.engine.offlinePreview(f.state, NOW + 3600 * 1000).efficiency;
  own(f.engine, f.state, 'archaon');
  var god = f.engine.raceValue(f.state, 'god');
  near(god, 640 * 0.03, 1e-12);
  var traitBonus = f.engine.seriesTraitValue(f.state, 'golden_pantheon');
  near(f.engine.pointsPerSecond(f.state), (base + traitBonus) * (1 + god / 100), 1e-9, '적립 전체에 곱해진다');
  near(f.engine.offlinePreview(f.state, NOW + 3600 * 1000).efficiency, baseEff + god / 200, 1e-12, '오프라인 효율도 오른다');
});

test('종족 특성: 이계의 존재 — 약탈자 카드가 없어도 차원의 대박이 터진다', function () {
  var plain = E.createEngine(DATA, { rnd: function () { return 0; }, now: function () { return NOW; } });
  var a = plain.defaultState(NOW);
  eq(plain.tick(a, NOW + 1000).jackpot, null, '대박 조건이 없으면 터지지 않는다');
  own(plain, a, 'cthula');
  var r = plain.tick(a, NOW + 2000);
  ok(r.jackpot, '이계 카드만으로도 대박이 터진다');
  ok(r.jackpot.multiplier > 1, '보너스 배율');
});

test('시리즈 특성: 연구실의 과부하가 기본 방치 적립량을 올린다', function () {
  var f = fresh();
  eq(f.engine.seriesTraitSummary(f.state).length, 0, '해금 전에는 시리즈 특성이 보이지 않는다');
  f.state.unlockedSeries.push('mad_lab');
  var sum = f.engine.seriesTraitSummary(f.state);
  eq(sum.length, 1);
  eq(sum[0].trait, '연구실의 과부하');
  eq(sum[0].owned, false);
  var rate0 = f.engine.pointsPerSecond(f.state);
  own(f.engine, f.state, 'bottle_washer_assistant'); // 인간 N 5pt
  own(f.engine, f.state, 'clockwork_gear_mouse'); // 피조물 N 5pt
  var per = DATA.series.filter(function (s) { return s.id === 'mad_lab'; })[0].trait.perPoint;
  near(f.engine.seriesTraitValue(f.state, 'mad_lab'), 10 * per, 1e-12);
  near(f.engine.pointsPerSecond(f.state), rate0 + 10 * per + 5 * 0.02, 1e-12, '기본 적립량에 더해진다');
});

test('피조물 마일리지 상점 할인: 피조물 카드를 모으면 암시장 카드 가격이 내려간다', function () {
  var f = fresh();
  var base = f.engine.marketPrice(f.state, 'SR');
  eq(base, 400);
  own(f.engine, f.state, 'mirka'); // 피조물 SR 80pt
  own(f.engine, f.state, 'voltric'); // 피조물 R 40pt
  var val = f.engine.raceValue(f.state, 'construct');
  near(val, (80 + 40) * 0.20, 1e-12);
  eq(f.engine.marketPrice(f.state, 'SR'), Math.round(400 * (1 - val / 100)));
  ok(f.engine.marketPrice(f.state, 'SR') < base, '할인 적용');
  // 카드팩 가격(포인트)은 피조물과 무관하다.
  var g = fresh();
  eq(g.engine.packPrice(g.state, false), f.engine.packPrice(f.state, false));
  // 할인 상한(martDiscountCap 50%)을 넘지 않는다.
  var h = fresh();
  DATA.cards.filter(function (c) { return c.race === 'construct'; })
    .forEach(function (c) { h.state.collection[c.id] = { count: 1, star: 5 }; });
  ok(h.engine.raceValue(h.state, 'construct') / 100 > 0.5, '상한을 넘는 기여도');
  eq(h.engine.marketPrice(h.state, 'L'), Math.round(2200 * 0.5));
});

test('언데드 오프라인 효율: 공동묘지 카드를 모으면 오프라인 적립 효율이 늘어난다', function () {
  var f = fresh();
  var base = f.engine.econ.offlineEfficiency;
  var before = f.engine.offlinePreview(f.state, NOW + 3600 * 1000);
  near(before.efficiency, base, 1e-12, '카드가 없으면 기본 효율');
  own(f.engine, f.state, 'rusty_blade_skeleton'); // 언데드 N
  var val = f.engine.raceValue(f.state, 'undead');
  ok(val > 0, '언데드 특성 값');
  near(val, DATA.config.rarities.filter(function (r) { return r.id === 'N'; })[0].points * 0.10, 1e-12);
  var after = f.engine.offlinePreview(f.state, NOW + 3600 * 1000);
  near(after.efficiency, base + val / 100, 1e-12, '효율이 %p 만큼 오른다');
  ok(after.points > before.points, '같은 시간에 더 많이 적립: ' + before.points + ' → ' + after.points);
  // 산 자(인간) 카드는 오프라인 효율을 건드리지 않는다.
  var g = fresh();
  own(g.engine, g.state, 'gravekeeper_assistant'); // 인간 N
  var gp = g.engine.offlinePreview(g.state, NOW + 3600 * 1000);
  near(gp.efficiency, base, 1e-12);
});

test('시리즈 특성: 공동묘지의 정적이 기본 방치 적립량을 올린다', function () {
  var f = fresh();
  eq(f.engine.seriesTraitSummary(f.state).length, 0, '해금 전에는 시리즈 특성이 보이지 않는다');
  f.state.unlockedSeries.push('spooky_graveyard');
  var sum = f.engine.seriesTraitSummary(f.state);
  eq(sum.length, 1);
  eq(sum[0].trait, '공동묘지의 정적');
  eq(sum[0].owned, false);
  var rate0 = f.engine.pointsPerSecond(f.state);
  own(f.engine, f.state, 'rusty_blade_skeleton'); // 언데드 N 5pt
  var per = DATA.series.filter(function (s) { return s.id === 'spooky_graveyard'; })[0].trait.perPoint;
  near(f.engine.seriesTraitValue(f.state, 'spooky_graveyard'), 5 * per, 1e-12);
  near(f.engine.pointsPerSecond(f.state), rate0 + 5 * per, 1e-12, '기본 적립량에 더해진다');
});

test('도감: 으스스한 공동묘지 100% 완성 시 칭호 으스스한 공동묘지의 주인이 붙는다', function () {
  var f = fresh();
  f.state.unlockedSeries.push('spooky_graveyard');
  DATA.cards.filter(function (c) { return c.seriesId === 'spooky_graveyard'; })
    .forEach(function (c) { f.state.collection[c.id] = { count: 1, star: 1 }; });
  var granted = f.engine.checkMaster(f.state, NOW);
  var m = granted.filter(function (g) { return g.seriesId === 'spooky_graveyard'; })[0];
  ok(m, '으스스한 공동묘지 마스터 지급');
  eq(m.title, '으스스한 공동묘지의 주인');
  ok(m.races.indexOf('undead') >= 0 && m.races.indexOf('human') >= 0, '시리즈 종족 배율 대상');
  eq(f.engine.seriesStats(f.state, 'spooky_graveyard').complete, true);
  near(f.engine.encyclopediaMultiplier(f.state), 1.1, 1e-9);
});

test('도감: 미친박사의 연구실 100% 완성 시 칭호 광기의 수석 연구원이 붙는다', function () {
  var f = fresh();
  f.state.unlockedSeries.push('mad_lab');
  DATA.cards.filter(function (c) { return c.seriesId === 'mad_lab'; })
    .forEach(function (c) { f.state.collection[c.id] = { count: 1, star: 1 }; });
  var granted = f.engine.checkMaster(f.state, NOW);
  var m = granted.filter(function (g) { return g.seriesId === 'mad_lab'; })[0];
  ok(m, '미친박사의 연구실 마스터 지급');
  eq(m.title, '광기의 수석 연구원');
  ['human', 'dwarf', 'monster', 'construct'].forEach(function (r) {
    ok(m.races.indexOf(r) >= 0, r + ' 종족도 배율 대상');
  });
  eq(f.engine.seriesStats(f.state, 'mad_lab').complete, true);
  near(f.engine.encyclopediaMultiplier(f.state), 1.1, 1e-9);
});

test('도감: 어두운 깊은 숲 100% 완성 시 칭호 어두운 숲의 정복자가 붙는다', function () {
  var f = fresh();
  f.state.unlockedSeries.push('dark_forest');
  DATA.cards.filter(function (c) { return c.seriesId === 'dark_forest'; })
    .forEach(function (c) { f.state.collection[c.id] = { count: 1, star: 1 }; });
  var granted = f.engine.checkMaster(f.state, NOW);
  var m = granted.filter(function (g) { return g.seriesId === 'dark_forest'; })[0];
  ok(m, '어두운 깊은 숲 마스터 지급');
  eq(m.title, '어두운 숲의 정복자');
  eq(f.engine.seriesStats(f.state, 'dark_forest').complete, true);
});

test('시리즈 특성: 산골의 평온이 기본 방치 적립량을 올린다', function () {
  var f = fresh();
  eq(f.engine.seriesTraitSummary(f.state).length, 0, '해금 전에는 시리즈 특성이 보이지 않는다');
  eq(f.engine.pointsPerSecond(f.state), 2.0);
  f.state.unlockedSeries.push('mountain_village');
  var sum = f.engine.seriesTraitSummary(f.state);
  eq(sum.length, 1);
  eq(sum[0].trait, '산골의 평온');
  eq(sum[0].owned, false);
  near(sum[0].value, 0, 1e-12);
  own(f.engine, f.state, 'slime'); // 몬스터 N 5pt → 0.015 (인간 기본 포인트와 겹치지 않는 카드)
  var per = DATA.series.filter(function (s) { return s.id === 'mountain_village'; })[0].trait.perPoint;
  near(f.engine.seriesTraitValue(f.state, 'mountain_village'), 5 * per, 1e-12);
  near(f.engine.pointsPerSecond(f.state), 2.0 + 5 * per, 1e-12, '기본 적립량에 더해진다');
  f.state.collection.slime.star = 5; // ×2.5
  near(f.engine.seriesTraitValue(f.state, 'mountain_village'), 5 * 2.5 * per, 1e-12);
});

test('수인 일일 보상: 무료 팩에서 받는 카드 수가 늘어난다', function () {
  var f = fresh();
  eq(f.engine.dailyPackSize(f.state), 5);
  own(f.engine, f.state, 'acorn_kid');   // C 10pt
  own(f.engine, f.state, 'forest_hunter'); // UC 20pt → 30 × 0.03 = 0.9 → 1
  eq(f.engine.dailyPackBonus(f.state), 1);
  eq(f.engine.dailyPackSize(f.state), 6);
  var r = f.engine.openDailyPack(f.state, 'tavern_of_beginnings', NOW);
  eq(r.ok, true);
  eq(r.cards.length, 6);
});

test('도감: 산골마을 100% 완성 시 칭호 산골마을의 은인이 붙는다', function () {
  var f = fresh();
  f.state.unlockedSeries.push('mountain_village');
  DATA.cards.filter(function (c) { return c.seriesId === 'mountain_village'; })
    .forEach(function (c) { f.state.collection[c.id] = { count: 1, star: 1 }; });
  var granted = f.engine.checkMaster(f.state, NOW);
  var m = granted.filter(function (g) { return g.seriesId === 'mountain_village'; })[0];
  ok(m, '산골마을 마스터 지급');
  eq(m.title, '산골마을의 은인');
  ok(m.races.indexOf('beastfolk') >= 0);
  eq(f.engine.seriesStats(f.state, 'mountain_village').complete, true);
  near(f.engine.encyclopediaMultiplier(f.state), 1.1, 1e-9);
});

/* ---------- 10. 저장 ---------- */

test('저장: 저장 후 그대로 복원된다', function () {
  var f = fresh({ seed: 41 });
  f.state.points = 12345.6;
  f.state.mileage = 789;
  f.state.collection.tom = { count: 3, star: 4, firstAt: NOW };
  f.state.upgrades.host = 2;
  f.state.displayed = ['tom'];
  var raw = f.engine.save(f.state);
  var loaded = f.engine.load(raw, NOW);
  eq(loaded.points, 12345.6);
  eq(loaded.mileage, 789);
  eq(loaded.collection.tom.star, 4);
  eq(loaded.upgrades.host, 2);
  eq(loaded.displayed.join(','), 'tom');
  eq(JSON.stringify(loaded), JSON.stringify(f.state));
});

test('저장: 깨진 데이터·없는 카드는 안전하게 걸러진다', function () {
  var f = fresh();
  eq(f.engine.load('{broken', NOW).points, DATA.config.tutorial.startPoints);
  var st = f.engine.load({ collection: { ghost: { count: 1, star: 9 }, goblin: { count: -2, star: 0 } }, displayed: ['ghost', 'goblin'] }, NOW);
  eq(!!st.collection.ghost, false);
  eq(st.collection.goblin.count, 1);
  eq(st.collection.goblin.star, 1);
  eq(st.displayed.length, 1);
});

test('저장: 구버전 저장에 새 필드가 채워진다', function () {
  var f = fresh();
  var old = { v: 1, points: 50, mileage: 5, collection: { goblin: { count: 2, star: 1 } } };
  var st = f.engine.load(old, NOW);
  ok(st.stats && st.daily && st.market, '기본 필드가 채워져야 함');
  eq(st.points, 50);
  eq(st.collection.goblin.count, 2);
});

/* ---------- 실행 ---------- */

(function run() {
  for (var i = 0; i < queue.length; i++) {
    var t = queue[i];
    try {
      t.fn();
      passed += 1;
      console.log('ok   ' + t.name);
    } catch (err) {
      failed += 1;
      failures.push({ name: t.name, err: err });
      console.log('FAIL ' + t.name + '\n     ' + (err && err.message));
    }
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed, ' + queue.length + ' total');
  if (failed) process.exit(1);
})();
