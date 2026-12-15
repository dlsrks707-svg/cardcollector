/*
 * 시작의 선술집 — 화면(UI) 동작 테스트 (jsdom)
 * 실행: node tests/ui.test.js
 */
'use strict';

var path = require('path');
var fs = require('fs');
var assert = require('assert');

var ROOT = path.join(__dirname, '..');
var ASSETS = path.join(ROOT, 'app', 'src', 'main', 'assets');

var JSDOM = null;
['/workspace/.build/uitest/node_modules', path.join(ROOT, 'node_modules')].some(function (p) {
  try { JSDOM = require(path.join(p, 'jsdom')).JSDOM; return true; } catch (e) { return false; }
});
if (!JSDOM) {
  console.error('jsdom 을 찾을 수 없습니다.');
  process.exit(2);
}

var HTML = fs.readFileSync(path.join(ASSETS, 'index.html'), 'utf8');
var DATA_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'data.js'), 'utf8');
var ENGINE_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'engine.js'), 'utf8');
var APP_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'app.js'), 'utf8');
var SAVE_KEY = 'tavern.save.v1';

var passed = 0, failed = 0, failures = [], queue = [];
function test(name, fn) { queue.push({ name: name, fn: fn }); }
function eq(a, b, msg) { assert.strictEqual(a, b, msg); }
function ok(c, msg) { assert.ok(c, msg); }

function boot(save) {
  var errors = [];
  var dom = new JSDOM(HTML, {
    url: 'https://appassets.androidplatform.net/assets/index.html',
    runScripts: 'outside-only',
    pretendToBeVisual: true
  });
  var w = dom.window;
  w.addEventListener('error', function (e) { errors.push(String(e.message)); });
  var origError = w.console.error;
  w.console.error = function () { errors.push(Array.prototype.join.call(arguments, ' ')); };
  w.localStorage.clear();
  if (save) w.localStorage.setItem(SAVE_KEY, save);
  w.eval(DATA_SRC);
  w.eval(ENGINE_SRC);
  w.eval(APP_SRC);
  return { dom: dom, w: w, d: w.document, errors: errors };
}

function click(w, sel) {
  var el = w.document.querySelector(sel);
  assert.ok(el, 'clickable not found: ' + sel);
  el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
  return el;
}

function saved(w) { return JSON.parse(w.localStorage.getItem(SAVE_KEY)); }
function text(w, sel) { var e = w.document.querySelector(sel); return e ? e.textContent.trim() : null; }
function close(x) { try { x.dom.window.close(); } catch (e) { /* noop */ } }

/* ---------- 테스트 ---------- */

test('첫 실행: 튜토리얼이 뜨고 시작 포인트가 보인다', function () {
  var x = boot();
  ok(x.d.querySelector('.tutorial-layer'), '튜토리얼 레이어가 있어야 함');
  ok(text(x.w, '.tutorial-top p').indexOf('시작의 선술집') >= 0, '톰의 소개 대사');
  eq(text(x.w, '#pointsValue'), '120');
  eq(text(x.w, '#mileageValue'), '0');
  eq(x.d.querySelectorAll('.tab').length, 4);
  eq(x.d.querySelector('.screen.active').id, 'screen-home');
  eq(x.errors.length, 0, '스크립트 오류 없음: ' + x.errors.join('|'));
  close(x);
});

test('홈: 진열 자리 3개·종족 특성 6줄·금장 자리', function () {
  var x = boot();
  eq(x.d.querySelectorAll('#displayRow .slot').length, 3);
  eq(x.d.querySelectorAll('#traitList .trait-row').length, 12);
  ok(x.d.querySelectorAll('#sealRow .seal').length >= 1);
  ok(text(x.w, '#homeRate').indexOf('/ 초') >= 0);
  close(x);
});

function saveWithMountain(w) {
  var st = saved(w);
  st.tutorialDone = true;
  st.tutorialStep = -1;
  st.points = 100000;
  st.unlockedSeries.push('mountain_village');
  return JSON.stringify(st);
}

test('홈: 잠긴 산골마을은 이름을 흘리지 않고, 해금하면 시리즈 특성 줄이 보인다', function () {
  var x = boot();
  click(x.w, '[data-action="tut-skip"]');
  ok(text(x.w, '#sealRow').indexOf('산골마을') < 0, '해금 전 금장 인장에 이름이 없어야 함');
  ok(text(x.w, '#traitList').indexOf('산골마을') < 0, '해금 전 특성 목록에 이름이 없어야 함');
  close(x);

  var y = boot();
  click(y.w, '[data-action="tut-skip"]');
  var x2 = boot(saveWithMountain(y.w));
  click(x2.w, '[data-action="tab"][data-tab="home"]');
  ok(text(x2.w, '#traitList').indexOf('산골마을 · 산골의 평온') >= 0, '시리즈 특성 줄');
  eq(x2.d.querySelectorAll('#traitList .trait-row').length, 13);
  ok(text(x2.w, '#sealRow').indexOf('산골마을') >= 0, '해금 후 금장 인장에 이름');
  close(x2);
  close(y);
});

test('카드팩: 해금한 산골마을 팩을 골라 열고, 신화(M)는 나오지 않는다', function () {
  var y = boot();
  click(y.w, '[data-action="tut-skip"]');
  var x = boot(saveWithMountain(y.w));
  click(x.w, '[data-action="tab"][data-tab="packs"]');
  eq(x.d.querySelectorAll('#packSeries .bookmark').length, 2, '해금한 팩 책갈피 2개');
  var pick = x.d.querySelector('[data-action="pack-series"][data-id="mountain_village"]');
  ok(pick, '산골마을 책갈피');
  pick.dispatchEvent(new x.w.MouseEvent('click', { bubbles: true }));
  ok(x.d.querySelector('.pack-hero').textContent.indexOf('산골마을') >= 0, '팩 화면이 산골마을로 바뀐다');
  ok(x.d.querySelector('.pack-hero').textContent.indexOf('티어 1') >= 0);
  click(x.w, '[data-action="open-pack"][data-multi="0"]');
  eq(x.d.querySelectorAll('.reveal-card').length, 5);
  click(x.w, '[data-action="reveal-skip"]');
  click(x.w, '[data-action="reveal-done"]');
  var st = saved(x.w);
  var ids = Object.keys(st.collection);
  ok(ids.length > 0);
  var DATA = x.w.TAVERN_DATA;
  ids.forEach(function (id) {
    var c = DATA.cards.filter(function (cc) { return cc.id === id; })[0];
    eq(c.seriesId, 'mountain_village', id + ' 은 산골마을 카드');
    ok(c.rarity !== 'M', 'M 카드 없음');
  });
  ok(x.d.querySelector('#brandSub').textContent.indexOf('v1.2.0') >= 0, '버전 배지 v1.2.0');
  close(x);
  close(y);
});

test('카드팩: 시리즈를 바꾸면 1팩·10팩 가격 태그와 버튼 활성화가 그 시리즈 가격으로 바뀐다', function () {
  var y = boot();
  click(y.w, '[data-action="tut-skip"]');
  var save = JSON.parse(saveWithMountain(y.w));
  save.points = 1000;
  save.unlockedSeries.push('dark_forest');
  var x = boot(JSON.stringify(save));
  click(x.w, '[data-action="tab"][data-tab="packs"]');

  function prices() {
    return Array.prototype.map.call(x.d.querySelectorAll('#packHero .price-tag b'), function (b) {
      return b.textContent.replace(/[^0-9]/g, '');
    }).join('/');
  }
  function pick(id) {
    var b = x.d.querySelector('[data-action="pack-series"][data-id="' + id + '"]');
    ok(b, id + ' 책갈피');
    b.dispatchEvent(new x.w.MouseEvent('click', { bubbles: true }));
  }

  // 시작의 선술집: 1팩 100 · 10팩(5% 할인) 950
  eq(prices(), '100/950');
  // 산골마을: 1팩 250 · 10팩 2,375
  pick('mountain_village');
  eq(prices(), '250/2375');
  // 어두운 깊은 숲: 1팩 600 · 10팩 5,700 — 1,000 포인트로는 10팩 버튼이 잠긴다.
  pick('dark_forest');
  eq(prices(), '600/5700');
  eq(x.d.querySelector('[data-action="open-pack"][data-multi="0"]').disabled, false, '1팩은 살 수 있다');
  eq(x.d.querySelector('[data-action="open-pack"][data-multi="1"]').disabled, true, '10팩은 잠긴다');

  // 실제 개봉도 표시된 그 가격으로 차감된다.
  click(x.w, '[data-action="open-pack"][data-multi="0"]');
  eq(x.d.querySelectorAll('.reveal-card').length, 5);
  click(x.w, '[data-action="reveal-skip"]');
  click(x.w, '[data-action="reveal-done"]');
  eq(saved(x.w).stats.pointsSpent, 600, '어두운 깊은 숲 1팩 가격 600 차감');
  close(x);
  close(y);
});

test('도감: 산골마을 25종 책갈피와 시리즈 특성 문구', function () {
  var y = boot();
  click(y.w, '[data-action="tut-skip"]');
  var x = boot(saveWithMountain(y.w));
  click(x.w, '[data-action="tab"][data-tab="codex"]');
  var mark = x.d.querySelector('[data-action="codex-series"][data-id="mountain_village"]');
  ok(mark, '산골마을 책갈피');
  mark.dispatchEvent(new x.w.MouseEvent('click', { bubbles: true }));
  eq(x.d.querySelectorAll('.grid-cards .card').length, 25);
  ok(x.d.querySelector('.codex-trait').textContent.indexOf('산골의 평온') >= 0);
  close(x);
  close(y);
});

function saveWithDarkForest(w) {
  var st = saved(w);
  st.tutorialDone = true;
  st.tutorialStep = -1;
  st.points = 100000;
  st.mileage = 5000;
  st.unlockedSeries.push('mountain_village');
  w.TAVERN_DATA.cards.filter(function (c) { return c.seriesId === 'mountain_village'; }).slice(0, 13)
    .forEach(function (c) { st.collection[c.id] = { count: 1, star: 1, firstAt: 0 }; });
  return JSON.stringify(st);
}

test('상점: 산골마을 50%를 모으면 어두운 깊은 숲(티어 2)이 ✦2,400 에 등장해 해금된다', function () {
  var y = boot();
  click(y.w, '[data-action="tut-skip"]');
  var x = boot(saveWithDarkForest(y.w));
  click(x.w, '[data-action="tab"][data-tab="shop"]');
  var btn = x.d.querySelector('[data-action="unlock-series"][data-id="dark_forest"]');
  ok(btn, '어두운 깊은 숲 해금 버튼이 상점에 보여야 함');
  ok(!btn.disabled, '조건을 채웠으니 해금 가능');
  eq(btn.textContent.indexOf('2,400') >= 0, true, '해금 비용 ✦2,400');
  var before = saved(x.w).mileage;
  btn.dispatchEvent(new x.w.MouseEvent('click', { bubbles: true }));
  var st = saved(x.w);
  ok(st.unlockedSeries.indexOf('dark_forest') >= 0, '해금됨');
  eq(st.mileage, before - 2400);
  click(x.w, '[data-action="tab"][data-tab="packs"]');
  eq(x.d.querySelectorAll('#packSeries .bookmark').length, 3, '해금한 팩 책갈피 3개');
  var pick = x.d.querySelector('[data-action="pack-series"][data-id="dark_forest"]');
  ok(pick, '어두운 깊은 숲 책갈피');
  pick.dispatchEvent(new x.w.MouseEvent('click', { bubbles: true }));
  ok(x.d.querySelector('.pack-hero').textContent.indexOf('어두운 깊은 숲') >= 0, '팩 화면이 어두운 깊은 숲으로 바뀐다');
  ok(x.d.querySelector('.pack-hero').textContent.indexOf('티어 2') >= 0);
  click(x.w, '[data-action="open-pack"][data-multi="0"]');
  eq(x.d.querySelectorAll('.reveal-card').length, 5);
  click(x.w, '[data-action="reveal-skip"]');
  click(x.w, '[data-action="reveal-done"]');
  var DATA = x.w.TAVERN_DATA;
  var ids = Object.keys(saved(x.w).collection).filter(function (id) {
    return DATA.cards.filter(function (c) { return c.id === id; })[0].seriesId === 'dark_forest';
  });
  ok(ids.length > 0, '어두운 깊은 숲 카드를 얻었다');
  ids.forEach(function (id) {
    var c = DATA.cards.filter(function (cc) { return cc.id === id; })[0];
    ok(c.rarity !== 'M', 'M 카드 없음');
  });
  close(x);
  close(y);
});

function saveWithSpookyGraveyard(w) {
  var st = saved(w);
  st.tutorialDone = true;
  st.tutorialStep = -1;
  st.points = 100000;
  st.mileage = 5000;
  st.unlockedSeries.push('mountain_village', 'dark_forest');
  w.TAVERN_DATA.cards.filter(function (c) { return c.seriesId === 'dark_forest'; }).slice(0, 13)
    .forEach(function (c) { st.collection[c.id] = { count: 1, star: 1, firstAt: 0 }; });
  return JSON.stringify(st);
}

test('상점: 어두운 깊은 숲 50%를 모으면 으스스한 공동묘지(티어 3)가 ✦2,800 에 등장해 해금된다', function () {
  var y = boot();
  click(y.w, '[data-action="tut-skip"]');
  var x = boot(saveWithSpookyGraveyard(y.w));
  click(x.w, '[data-action="tab"][data-tab="shop"]');
  var btn = x.d.querySelector('[data-action="unlock-series"][data-id="spooky_graveyard"]');
  ok(btn, '으스스한 공동묘지 해금 버튼이 상점에 보여야 함');
  ok(!btn.disabled, '조건을 채웠으니 해금 가능');
  eq(btn.textContent.indexOf('2,800') >= 0, true, '해금 비용 ✦2,800');
  var before = saved(x.w).mileage;
  btn.dispatchEvent(new x.w.MouseEvent('click', { bubbles: true }));
  var st = saved(x.w);
  ok(st.unlockedSeries.indexOf('spooky_graveyard') >= 0, '해금됨');
  eq(st.mileage, before - 2800);
  click(x.w, '[data-action="tab"][data-tab="packs"]');
  eq(x.d.querySelectorAll('#packSeries .bookmark').length, 4, '해금한 팩 책갈피 4개');
  var pick = x.d.querySelector('[data-action="pack-series"][data-id="spooky_graveyard"]');
  ok(pick, '으스스한 공동묘지 책갈피');
  pick.dispatchEvent(new x.w.MouseEvent('click', { bubbles: true }));
  ok(x.d.querySelector('.pack-hero').textContent.indexOf('으스스한 공동묘지') >= 0, '팩 화면이 으스스한 공동묘지로 바뀐다');
  ok(x.d.querySelector('.pack-hero').textContent.indexOf('티어 3') >= 0);
  click(x.w, '[data-action="open-pack"][data-multi="0"]');
  eq(x.d.querySelectorAll('.reveal-card').length, 5);
  click(x.w, '[data-action="reveal-skip"]');
  click(x.w, '[data-action="reveal-done"]');
  var DATA = x.w.TAVERN_DATA;
  var ids = Object.keys(saved(x.w).collection).filter(function (id) {
    return DATA.cards.filter(function (c) { return c.id === id; })[0].seriesId === 'spooky_graveyard';
  });
  ok(ids.length > 0, '으스스한 공동묘지 카드를 얻었다');
  ids.forEach(function (id) {
    var c = DATA.cards.filter(function (cc) { return cc.id === id; })[0];
    ok(c.rarity !== 'M', 'M 카드 없음');
    ok(['human', 'undead'].indexOf(c.race) >= 0, '인간/언데드 카드');
  });
  close(x);
  close(y);
});

test('도감: 으스스한 공동묘지 25종 책갈피·시리즈 특성·언데드 특성', function () {
  var y = boot();
  click(y.w, '[data-action="tut-skip"]');
  var save = JSON.parse(saveWithSpookyGraveyard(y.w));
  save.unlockedSeries.push('spooky_graveyard');
  var x = boot(JSON.stringify(save));
  click(x.w, '[data-action="tab"][data-tab="codex"]');
  var mark = x.d.querySelector('[data-action="codex-series"][data-id="spooky_graveyard"]');
  ok(mark, '으스스한 공동묘지 책갈피');
  mark.dispatchEvent(new x.w.MouseEvent('click', { bubbles: true }));
  eq(x.d.querySelectorAll('.grid-cards .card').length, 25);
  ok(x.d.querySelector('.codex-trait').textContent.indexOf('공동묘지의 정적') >= 0);
  ok(x.d.querySelector('.codex-trait').textContent.indexOf('깊은 숲의 기운') < 0, '다른 시리즈 특성이 섞이지 않는다');
  close(x);
  close(y);
});

test('홈: 언데드 특성 줄이 오프라인 효율로 보이고, 공동묘지 카드를 모으면 수치가 오른다', function () {
  var y = boot();
  click(y.w, '[data-action="tut-skip"]');
  var save = JSON.parse(saveWithSpookyGraveyard(y.w));
  save.unlockedSeries.push('spooky_graveyard');
  save.collection.rusty_blade_skeleton = { count: 1, star: 1, firstAt: 0 };
  var x = boot(JSON.stringify(save));
  click(x.w, '[data-action="tab"][data-tab="home"]');
  var rows = x.d.querySelectorAll('#traitList .trait-row');
  var und = null;
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].textContent.indexOf('언데드') >= 0) und = rows[i];
  }
  ok(und, '언데드 특성 줄');
  ok(und.textContent.indexOf('오프라인 효율') >= 0, '특성 이름');
  ok(und.textContent.indexOf('%') >= 0, '% 단위 수치');
  close(x);
  close(y);
});

function saveWithMadLab(w) {
  var st = saved(w);
  st.tutorialDone = true;
  st.tutorialStep = -1;
  st.points = 100000;
  st.mileage = 6000;
  st.unlockedSeries.push('mountain_village', 'dark_forest', 'spooky_graveyard');
  w.TAVERN_DATA.cards.filter(function (c) { return c.seriesId === 'spooky_graveyard'; }).slice(0, 13)
    .forEach(function (c) { st.collection[c.id] = { count: 1, star: 1, firstAt: 0 }; });
  return JSON.stringify(st);
}

test('상점: 공동묘지 50%를 모으면 미친박사의 연구실(티어 4)이 ✦3,600 에 등장해 해금된다', function () {
  var y = boot();
  click(y.w, '[data-action="tut-skip"]');
  var x = boot(saveWithMadLab(y.w));
  click(x.w, '[data-action="tab"][data-tab="shop"]');
  var btn = x.d.querySelector('[data-action="unlock-series"][data-id="mad_lab"]');
  ok(btn, '미친박사의 연구실 해금 버튼이 상점에 보여야 함');
  ok(!btn.disabled, '조건을 채웠으니 해금 가능');
  eq(btn.textContent.indexOf('3,600') >= 0, true, '해금 비용 ✦3,600');
  var before = saved(x.w).mileage;
  btn.dispatchEvent(new x.w.MouseEvent('click', { bubbles: true }));
  var st = saved(x.w);
  ok(st.unlockedSeries.indexOf('mad_lab') >= 0, '해금됨');
  eq(st.mileage, before - 3600);
  click(x.w, '[data-action="tab"][data-tab="packs"]');
  eq(x.d.querySelectorAll('#packSeries .bookmark').length, 5, '해금한 팩 책갈피 5개');
  var pick = x.d.querySelector('[data-action="pack-series"][data-id="mad_lab"]');
  ok(pick, '미친박사의 연구실 책갈피');
  pick.dispatchEvent(new x.w.MouseEvent('click', { bubbles: true }));
  ok(x.d.querySelector('.pack-hero').textContent.indexOf('미친박사의 연구실') >= 0, '팩 화면이 연구실로 바뀐다');
  ok(x.d.querySelector('.pack-hero').textContent.indexOf('티어 4') >= 0);
  click(x.w, '[data-action="open-pack"][data-multi="0"]');
  eq(x.d.querySelectorAll('.reveal-card').length, 5);
  click(x.w, '[data-action="reveal-skip"]');
  click(x.w, '[data-action="reveal-done"]');
  var DATA = x.w.TAVERN_DATA;
  var ids = Object.keys(saved(x.w).collection).filter(function (id) {
    return DATA.cards.filter(function (c) { return c.id === id; })[0].seriesId === 'mad_lab';
  });
  ok(ids.length > 0, '미친박사의 연구실 카드를 얻었다');
  ids.forEach(function (id) {
    var c = DATA.cards.filter(function (cc) { return cc.id === id; })[0];
    ok(c.rarity !== 'M', 'M 카드 없음');
    ok(['human', 'dwarf', 'monster', 'construct'].indexOf(c.race) >= 0, '인간/드워프/몬스터/피조물 카드');
  });
  close(x);
  close(y);
});

test('도감: 미친박사의 연구실 25종 책갈피·시리즈 특성·피조물 할인 특성', function () {
  var y = boot();
  click(y.w, '[data-action="tut-skip"]');
  var save = JSON.parse(saveWithMadLab(y.w));
  save.unlockedSeries.push('mad_lab');
  save.collection.clockwork_gear_mouse = { count: 1, star: 1, firstAt: 0 };
  var x = boot(JSON.stringify(save));
  click(x.w, '[data-action="tab"][data-tab="codex"]');
  var mark = x.d.querySelector('[data-action="codex-series"][data-id="mad_lab"]');
  ok(mark, '미친박사의 연구실 책갈피');
  mark.dispatchEvent(new x.w.MouseEvent('click', { bubbles: true }));
  eq(x.d.querySelectorAll('.grid-cards .card').length, 25);
  ok(x.d.querySelector('.codex-trait').textContent.indexOf('연구실의 과부하') >= 0);
  ok(x.d.querySelector('.codex-trait').textContent.indexOf('공동묘지의 정적') < 0, '다른 시리즈 특성이 섞이지 않는다');

  click(x.w, '[data-action="tab"][data-tab="home"]');
  var rows = x.d.querySelectorAll('#traitList .trait-row');
  var con = null;
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].textContent.indexOf('피조물') >= 0) con = rows[i];
  }
  ok(con, '피조물 특성 줄');
  ok(con.textContent.indexOf('마일리지 상점 할인') >= 0, '특성 이름');
  ok(con.textContent.indexOf('%') >= 0, '% 단위 수치');
  close(x);
  close(y);
});

test('도감: 어두운 깊은 숲 25종 책갈피·시리즈 특성·마스터 칭호', function () {
  var y = boot();
  click(y.w, '[data-action="tut-skip"]');
  var save = JSON.parse(saveWithDarkForest(y.w));
  save.unlockedSeries.push('dark_forest');
  var x = boot(JSON.stringify(save));
  click(x.w, '[data-action="tab"][data-tab="codex"]');
  var mark = x.d.querySelector('[data-action="codex-series"][data-id="dark_forest"]');
  ok(mark, '어두운 깊은 숲 책갈피');
  mark.dispatchEvent(new x.w.MouseEvent('click', { bubbles: true }));
  eq(x.d.querySelectorAll('.grid-cards .card').length, 25);
  ok(x.d.querySelector('.codex-trait').textContent.indexOf('깊은 숲의 기운') >= 0);
  ok(x.d.querySelector('.codex-trait').textContent.indexOf('산골의 평온') < 0, '다른 시리즈 특성이 섞이지 않는다');
  close(x);
  close(y);
});

test('튜토리얼: 확정 5장 개봉 → 도감 → 홈 → 상점 → 자유 플레이', function () {
  var x = boot();
  click(x.w, '[data-action="tut-pack"]');
  ok(x.d.querySelector('.modal'), '개봉 모달');
  eq(x.d.querySelectorAll('.reveal-card').length, 5);
  click(x.w, '[data-action="reveal-skip"]');
  ok(text(x.w, '#revealSummary').indexOf('새 카드') >= 0, '요약 표시');
  click(x.w, '[data-action="reveal-done"]');
  ok(!x.d.querySelector('.modal'), '모달 닫힘');
  ok(x.d.querySelector('.tutorial-layer'), '튜토리얼 2단계');
  ok(text(x.w, '.tutorial-top p').indexOf('대백과') >= 0);
  var st = saved(x.w);
  eq(st.tutorialDone, true);
  eq(Object.keys(st.collection).length, 5);

  click(x.w, '[data-action="tut-codex"]');
  eq(x.d.querySelector('.screen.active').id, 'screen-codex');
  eq(x.d.querySelectorAll('.grid-cards .card').length, 7);
  eq(x.d.querySelectorAll('.grid-cards .card.unknown').length, 2);

  click(x.w, '[data-action="tut-home"]');
  eq(x.d.querySelector('.screen.active').id, 'screen-home');
  click(x.w, '[data-action="tut-shop"]');
  eq(x.d.querySelector('.screen.active').id, 'screen-shop');
  click(x.w, '[data-action="tut-end"]');
  ok(!x.d.querySelector('.tutorial-layer'), '튜토리얼 종료');
  eq(saved(x.w).tutorialStep, -1);
  close(x);
});

test('도감: 카드 상세에 로어·한 줄 대사·획득 수·종족명이 보인다', function () {
  var x = boot();
  click(x.w, '[data-action="tut-pack"]');
  click(x.w, '[data-action="reveal-skip"]');
  click(x.w, '[data-action="reveal-done"]');
  click(x.w, '[data-action="tut-skip"]');
  click(x.w, '[data-action="tab"][data-tab="codex"]');
  var card = x.d.querySelector('.grid-cards .card:not(.unknown)');
  ok(card, '보유 카드 타일 존재');
  card.dispatchEvent(new x.w.MouseEvent('click', { bubbles: true }));
  ok(x.d.querySelector('.detail-lore'), '로어 블록');
  ok(x.d.querySelector('.detail-quote'), '한 줄 대사');
  ok(x.d.body.textContent.indexOf('획득') >= 0);
  ok(x.d.body.textContent.indexOf('의 로어') >= 0, '종족 로어 제목');
  close(x);
});

test('도감: 보유 카드를 탁자에 진열하고 해제할 수 있다', function () {
  var x = boot();
  click(x.w, '[data-action="tut-pack"]');
  click(x.w, '[data-action="reveal-skip"]');
  click(x.w, '[data-action="reveal-done"]');
  click(x.w, '[data-action="tut-skip"]');
  click(x.w, '[data-action="tab"][data-tab="codex"]');
  var owned = x.d.querySelector('.grid-cards .card:not(.unknown)');
  ok(owned, '보유 카드 타일');
  owned.dispatchEvent(new x.w.MouseEvent('click', { bubbles: true }));
  click(x.w, '[data-action="display-toggle"]');
  var st = saved(x.w);
  eq(st.displayed.length, 1);
  click(x.w, '[data-action="tab"][data-tab="home"]');
  ok(x.d.querySelector('#displayRow .slot.filled'), '탁자에 진열됨');
  close(x);
});

test('카드팩: 가격 표시와 1팩 개봉, 새 카드 등록', function () {
  var x = boot();
  click(x.w, '[data-action="tut-pack"]');
  click(x.w, '[data-action="reveal-skip"]');
  click(x.w, '[data-action="reveal-done"]');
  click(x.w, '[data-action="tut-skip"]');
  click(x.w, '[data-action="tab"][data-tab="packs"]');
  ok(x.d.querySelector('.pack-hero').textContent.indexOf('시작의 선술집') >= 0);
  ok(x.d.querySelector('.pack-hero').textContent.indexOf('10팩') >= 0);
  var before = saved(x.w).stats.packsOpened;
  click(x.w, '[data-action="open-pack"][data-multi="0"]');
  ok(x.d.querySelector('.modal'), '개봉 모달');
  eq(x.d.querySelectorAll('.reveal-card').length, 5);
  eq(saved(x.w).stats.packsOpened, before + 1);
  close(x);
});

test('업적 게시판: 18개 항목과 진행 바', function () {
  var x = boot();
  click(x.w, '[data-action="tut-skip"]');
  click(x.w, '[data-action="tab"][data-tab="packs"]');
  eq(x.d.querySelectorAll('#achList .ach').length, 18);
  ok(x.d.querySelectorAll('#achList .ach-bar i').length === 18);
  close(x);
});

test('업그레이드: 공용 5종과 보유 카드 강화 목록', function () {
  var x = boot();
  click(x.w, '[data-action="tut-pack"]');
  click(x.w, '[data-action="reveal-skip"]');
  click(x.w, '[data-action="reveal-done"]');
  click(x.w, '[data-action="tut-skip"]');
  click(x.w, '[data-action="tab"][data-tab="upgrade"]');
  eq(x.d.querySelectorAll('#commonUpgrades .upg').length, 5);
  eq(x.d.querySelectorAll('#starUpgrades .star-row').length, 5);
  var st = saved(x.w);
  st.points = 10000;
  x.w.localStorage.setItem(SAVE_KEY, JSON.stringify(st));
  var x2 = boot(x.w.localStorage.getItem(SAVE_KEY));
  click(x2.w, '[data-action="tab"][data-tab="upgrade"]');
  var btn = x2.d.querySelector('[data-action="buy-upgrade"][data-id="host"]');
  ok(!btn.disabled, '포인트가 있으면 구매 가능');
  btn.dispatchEvent(new x2.w.MouseEvent('click', { bubbles: true }));
  eq(saved(x2.w).upgrades.host, 1);
  ok(text(x2.w, '#pointsValue') !== '10000');
  close(x2);
  close(x);
});

test('상점: 암시장 3~4칸·새로고침·상인의 비법 3종', function () {
  var x = boot();
  click(x.w, '[data-action="tut-skip"]');
  click(x.w, '[data-action="tab"][data-tab="shop"]');
  var n = x.d.querySelectorAll('#marketSlots .market-item').length;
  ok(n >= 3 && n <= 4, '암시장 칸 수: ' + n);
  eq(x.d.querySelectorAll('#shopSecrets .upg').length, 3);
  ok(x.d.querySelector('#lockedPacks').textContent.indexOf('미확인 카드팩') >= 0);
  ok(x.d.querySelector('#lockedPacks').textContent.indexOf('수집 조건') >= 0);
  var before = saved(x.w).daily.freeRefreshesUsed;
  click(x.w, '[data-action="market-refresh"]');
  eq(saved(x.w).daily.freeRefreshesUsed, before + 1);
  close(x);
});

test('상점: 매물 구매에 마일리지가 필요하고 소모된다', function () {
  var x = boot();
  click(x.w, '[data-action="tut-skip"]');
  var st = saved(x.w);
  st.mileage = 100000;
  // 엘프 첫 수집 업적(+✦100)이 매입 검증에 끼어들지 않게 미리 수령해 둔다.
  st.achievements = st.achievements || {};
  st.achievements.elf1 = 1;
  x.w.localStorage.setItem(SAVE_KEY, JSON.stringify(st));
  var x2 = boot(x.w.localStorage.getItem(SAVE_KEY));
  click(x2.w, '[data-action="tab"][data-tab="shop"]');
  var item = x2.d.querySelector('[data-action="market-buy"]');
  var price = parseInt(item.closest('.market-item').querySelector('.pr').textContent.replace(/[^0-9]/g, ''), 10);
  item.dispatchEvent(new x2.w.MouseEvent('click', { bubbles: true }));
  var after = saved(x2.w);
  eq(after.mileage, 100000 - price);
  ok(after.market.slots.length < 4);
  close(x2);
  close(x);
});

test('저장: 앱을 다시 열면 진행 상황이 복원되고 튜토리얼이 반복되지 않는다', function () {
  var x = boot();
  click(x.w, '[data-action="tut-pack"]');
  click(x.w, '[data-action="reveal-skip"]');
  click(x.w, '[data-action="reveal-done"]');
  click(x.w, '[data-action="tut-skip"]');
  var save = x.w.localStorage.getItem(SAVE_KEY);
  var x2 = boot(save);
  ok(!x2.d.querySelector('.tutorial-layer'), '튜토리얼이 다시 뜨지 않음');
  eq(saved(x2.w).tutorialDone, true);
  eq(Object.keys(saved(x2.w).collection).length, 5);
  close(x2);
  close(x);
});

test('저장: 깨진 저장값이면 새 게임으로 안전하게 시작한다', function () {
  var x = boot('{broken json');
  ok(x.d.querySelector('.tutorial-layer'), '튜토리얼부터');
  eq(text(x.w, '#pointsValue'), '120');
  eq(x.errors.length, 0);
  close(x);
});

test('오프라인: 3시간 뒤 다시 열면 2시간 한도 보상이 대기한다', function () {
  var x = boot();
  click(x.w, '[data-action="tut-skip"]');
  var st = saved(x.w);
  st.tutorialDone = true;
  st.points = 0;
  st.lastSeen = Date.now() - 3 * 3600 * 1000;
  x.w.localStorage.setItem(SAVE_KEY, JSON.stringify(st));
  var x2 = boot(x.w.localStorage.getItem(SAVE_KEY));
  var p = saved(x2.w).pendingOffline;
  ok(p && p.points > 0, '보상 대기');
  ok(p.points >= 7200 * 2, '2시간치 이상');
  ok(x2.d.querySelector('.modal'), '수령 모달');
  click(x2.w, '[data-action="claim-offline"]');
  ok(saved(x2.w).pendingOffline === null, '수령 후 비움');
  ok(saved(x2.w).points > 0);
  close(x2);
  close(x);
});

test('뒤로가기: 모달 닫기 → 탭 홈 → 종료 판정', function () {
  var x = boot();
  click(x.w, '[data-action="tut-skip"]');
  click(x.w, '[data-action="tab"][data-tab="codex"]');
  click(x.w, '.grid-cards .card');
  ok(x.d.querySelector('.modal'));
  eq(x.w.__tavernHandleBack(), true);
  ok(!x.d.querySelector('.modal'), '모달이 닫힘');
  eq(x.w.__tavernHandleBack(), true); // 도감 → 홈
  eq(x.d.querySelector('.screen.active').id, 'screen-home');
  eq(x.w.__tavernHandleBack(), false); // 홈에서는 앱 종료
  close(x);
});

test('탭: 4개 탭 화면과 홈이 각각 렌더링된다', function () {
  var x = boot();
  click(x.w, '[data-action="tut-skip"]');
  ['packs', 'codex', 'upgrade', 'shop'].forEach(function (t) {
    click(x.w, '[data-action="tab"][data-tab="' + t + '"]');
    eq(x.d.querySelector('.screen.active').id, 'screen-' + t);
    ok(x.d.querySelector('#screen-' + t).textContent.length > 20, t + ' 화면 내용');
  });
  click(x.w, '[data-action="tab"][data-tab="home"]');
  eq(x.d.querySelector('.screen.active').id, 'screen-home');
  close(x);
});

test('카드 연출: ★5는 일러스트를 덮지 않고 금장 테두리만 쓴다', function () {
  var css = fs.readFileSync(path.join(ASSETS, 'css', 'style.css'), 'utf8');
  ok(css.indexOf('@keyframes holo') < 0, '홀로그램 애니메이션이 남아 있지 않다');
  ok(!/\.card\[data-star="5"\]\s+\.card-art::before/.test(css), '★5 일러스트 위 오버레이가 없다');
  var frameRule = css.slice(css.indexOf('.card[data-star="5"] .card-frame {'));
  ok(frameRule.indexOf('border: 2px solid #f2c96c') >= 0, '금장 테두리 #f2c96c');
  ok(css.indexOf('.card[data-star="5"] .card-frame::after') >= 0, '은은한 외곽 골드 글로우');
  ok(css.indexOf('.card[data-star="3"] .card-art::before') >= 0, '★3·★4 은은한 광택은 유지');

  var x = boot();
  click(x.w, '[data-action="tut-skip"]');
  var st = saved(x.w);
  st.collection.goblin = { count: 9, star: 5, firstAt: Date.now() };
  x.w.localStorage.setItem(SAVE_KEY, JSON.stringify(st));
  var x2 = boot(x.w.localStorage.getItem(SAVE_KEY));
  click(x2.w, '[data-action="tab"][data-tab="codex"]');
  var tile = x2.d.querySelector('.card[data-id="goblin"]');
  eq(tile.getAttribute('data-star'), '5');
  click(x2.w, '.card[data-id="goblin"]');
  ok(x2.d.querySelector('.detail-stars').textContent.indexOf('★★★★★') >= 0);
  close(x2);
  close(x);
});

test('미확인 카드팩: 도감 자물쇠를 누르면 힌트가 보인다', function () {
  var x = boot();
  click(x.w, '[data-action="tut-skip"]');
  click(x.w, '[data-action="tab"][data-tab="codex"]');
  var locked = x.d.querySelector('[data-action="locked-hint"]');
  ok(locked, '자물쇠 책갈피');
  locked.dispatchEvent(new x.w.MouseEvent('click', { bubbles: true }));
  ok(x.d.querySelector('.modal').textContent.indexOf('봉인') >= 0, '힌트 모달');
  close(x);
});

test('앱 오류 없이 5초 타이머를 한 번 돌린다', function (done) {
  var x = boot();
  click(x.w, '[data-action="tut-skip"]');
  var before = saved(x.w).points;
  setTimeout(function () {
    try {
      ok(saved(x.w).points >= before, '포인트가 줄지 않는다');
      eq(x.errors.length, 0, '오류 없음');
    } catch (e) { failed++; failures.push({ name: '타이머', err: e }); console.log('FAIL 타이머\n     ' + e.message); }
    close(x);
    done();
  }, 1200);
});

/* ---------- 자동 해금 ---------- */

function saveAllNormalUnlocked(w) {
  var st = saved(w);
  st.tutorialDone = true;
  st.tutorialStep = -1;
  st.points = 100000;
  st.mileage = 5000;
  ['mountain_village', 'dark_forest', 'spooky_graveyard', 'mad_lab', 'spirit_tree', 'demon_castle', 'celestial_sanctuary']
    .forEach(function (id) { if (st.unlockedSeries.indexOf(id) < 0) st.unlockedSeries.push(id); });
  return JSON.stringify(st);
}

test('상점: 자동 해금 팩은 구매 버튼 대신 배지·달성도를 보여 준다', function () {
  var x = boot();
  click(x.w, '[data-action="tut-skip"]');
  var y = boot(saveAllNormalUnlocked(x.w));
  click(y.w, '[data-action="tab"][data-tab="shop"]');
  var panel = y.d.querySelector('#lockedPacks');
  ok(panel.textContent.indexOf('조건 달성 시 자동 해금') >= 0, '자동 해금 배지');
  ok(panel.textContent.indexOf('달성도') >= 0, '현재 달성도');
  ok(panel.textContent.indexOf('0/3') >= 0, '카드 0/3 표기');
  ok(panel.textContent.indexOf('마스터 0/3개') >= 0, '마스터 0/3 표기');
  eq(panel.querySelectorAll('.locked-pack.auto [data-action="unlock-series"]').length, 0, '자동 해금 팩에는 마일리지 구매 버튼이 없다');
  ok(panel.querySelectorAll('.auto-badge').length >= 2, '자동 해금 배지 2개');
  close(y);
  close(x);
});

test('도감: 자동 해금 팩의 자물쇠를 누르면 조건·달성도가 보인다', function () {
  var x = boot();
  click(x.w, '[data-action="tut-skip"]');
  var y = boot(saveAllNormalUnlocked(x.w));
  click(y.w, '[data-action="tab"][data-tab="codex"]');
  var btn = y.d.querySelector('[data-action="locked-hint"][data-id="twisted_rift"]');
  ok(btn, '뒤틀린 차원의 틈 자물쇠');
  ok(btn.textContent.indexOf('🔓') >= 0, '자동 해금은 열린 자물쇠');
  btn.dispatchEvent(new y.w.MouseEvent('click', { bubbles: true }));
  var modal = y.d.querySelector('.modal').textContent;
  ok(modal.indexOf('조건 달성 시 자동 해금') >= 0, '해금 방식');
  ok(modal.indexOf('지정된 카드 3장 동시 보유') >= 0, '조건 설명');
  ok(modal.indexOf('0/3장 수집') >= 0, '현재 달성도');
  ok(modal.indexOf('자동 (✦ 0)') >= 0, '비용 없음');
  ok(modal.indexOf('아직 모으지 못한 카드 3장') >= 0, '남은 카드 수(이름은 숨김)');
  close(y);
  close(x);
});

test('자동 해금: 저장본에 조건이 갖춰져 있으면 앱을 열 때 바로 열린다', function () {
  var x = boot();
  click(x.w, '[data-action="tut-skip"]');
  var st = saved(x.w);
  st.tutorialDone = true;
  st.tutorialStep = -1;
  ['ludwig', 'six_legged_mutant_chimera', 'eileen'].forEach(function (id) {
    st.collection[id] = { count: 1, star: 1, firstAt: 0 };
  });
  var y = boot(JSON.stringify(st));
  var after = saved(y.w);
  ok(after.unlockedSeries.indexOf('twisted_rift') >= 0, '자동 해금됨');
  ok(y.d.querySelector('#toastRoot').textContent.indexOf('자동 해금') >= 0, '토스트 안내');
  click(y.w, '[data-action="tab"][data-tab="packs"]');
  ok(y.d.querySelector('[data-action="pack-series"][data-id="twisted_rift"]'), '팩 책갈피가 생겼다');
  close(y);
  close(x);
});

/* ---------- v1.2.0 신기능 ---------- */

test('홈: 일일 선술집 의뢰 3종이 진행 바·수령 버튼과 함께 보인다', function () {
  var x = boot();
  click(x.w, '[data-action="tut-skip"]');
  eq(x.d.querySelectorAll('#homeQuests .quest').length, 3, '의뢰 3종');
  eq(x.d.querySelectorAll('#homeQuests .quest-bar i').length, 3, '진행 바 3개');
  eq(x.d.querySelectorAll('#homeQuests .quest-prog').length, 3, '진행도 문구');
  eq(x.d.querySelectorAll('#homeQuests [data-action="claim-quest"]').length, 0, '처음엔 수령 버튼이 없다');
  ok(text(x.w, '#questDate').indexOf('-') > 0, '날짜 표시: ' + text(x.w, '#questDate'));
  ok(x.d.querySelector('#homeQuests').textContent.indexOf('오늘의 시음') >= 0, '의뢰 이름');

  var st = saved(x.w);
  st.points = 100000;
  var y = boot(JSON.stringify(st));
  click(y.w, '[data-action="tab"][data-tab="packs"]');
  for (var i = 0; i < 3; i++) {
    click(y.w, '[data-action="open-pack"][data-multi="0"]');
    click(y.w, '[data-action="reveal-done"]');
  }
  click(y.w, '[data-action="tab"][data-tab="home"]');
  var taste = y.d.querySelector('#homeQuests [data-quest="taste"]');
  ok(taste, '오늘의 시음 의뢰 카드');
  ok(taste.textContent.indexOf('3 / 3') >= 0, '진행도 3 / 3: ' + taste.textContent);
  var btn = taste.querySelector('[data-action="claim-quest"]');
  ok(btn, '수령 버튼이 나타난다');
  var before = saved(y.w).points;
  btn.dispatchEvent(new y.w.MouseEvent('click', { bubbles: true }));
  var after = saved(y.w);
  eq(after.daily.questClaims.taste, true, '수령 기록');
  var gained = after.points - before;
  ok(gained >= 499 && gained <= 501, '포인트 500 보상: +' + gained);
  var row = y.d.querySelector('#homeQuests [data-quest="taste"]');
  ok(row.className.indexOf('claimed') >= 0, '수령 완료 표시');
  eq(row.querySelectorAll('[data-action="claim-quest"]').length, 0, '수령 버튼이 사라진다');
  ok(row.textContent.indexOf('수령 완료') >= 0, '수령 완료 문구');
  close(y);
  close(x);
});

test('카드팩: 10팩 결과 상단에 NEW·R 이상 요약과 핵심만 보기 토글이 있다', function () {
  var x = boot();
  click(x.w, '[data-action="tut-skip"]');
  var st = saved(x.w);
  st.points = 100000;
  ['tom', 'goblin', 'adventurer'].forEach(function (id) {
    st.collection[id] = { count: 1, star: 1, firstAt: 0 };
  });
  var y = boot(JSON.stringify(st));
  click(y.w, '[data-action="tab"][data-tab="packs"]');
  click(y.w, '[data-action="open-pack"][data-multi="1"]');
  eq(y.d.querySelectorAll('.reveal-card').length, 50, '50장');
  var banner = y.d.querySelector('.reveal-banner');
  ok(banner, '핵심 요약 배너');
  ok(/NEW\s*\d+종/.test(banner.textContent), 'NEW X종: ' + banner.textContent);
  ok(/R 이상\s*\d+장/.test(banner.textContent), 'R 이상 Y장');
  eq(y.d.querySelectorAll('.reveal-filter .chip').length, 2, '전환 토글 2개');
  ok(y.d.querySelector('#revealGrid').className.indexOf('core-only') >= 0, '10팩은 핵심만 보기로 열린다');
  var core = y.d.querySelectorAll('.reveal-card[data-core="1"]').length;
  ok(core > 0 && core < 50, '핵심 카드만 남는다: ' + core);
  // 전체 보기로 전환하면 숨어 있던 카드까지 바로 펼쳐진다
  var allBtn = y.d.querySelector('.reveal-filter [data-mode="all"]');
  allBtn.dispatchEvent(new y.w.MouseEvent('click', { bubbles: true }));
  ok(y.d.querySelector('#revealGrid').className.indexOf('core-only') < 0, '전체 보기');
  ok(y.d.querySelector('.reveal-filter [data-mode="all"]').className.indexOf('on') >= 0, '전체 보기 활성');
  eq(y.d.querySelectorAll('.reveal-card.done').length, 50, '50장 모두 펼쳐짐');
  // 다시 핵심만
  var coreBtn = y.d.querySelector('.reveal-filter [data-mode="core"]');
  coreBtn.dispatchEvent(new y.w.MouseEvent('click', { bubbles: true }));
  ok(y.d.querySelector('#revealGrid').className.indexOf('core-only') >= 0, '다시 핵심만 보기');
  ok(y.d.querySelector('.reveal-filter [data-mode="core"]').className.indexOf('on') >= 0, '핵심만 보기 활성');
  close(y);
  close(x);
});

test('업그레이드: 강화 가능만 보기 칩으로 지금 올릴 수 있는 카드만 모아 본다', function () {
  var x = boot();
  click(x.w, '[data-action="tut-pack"]');
  click(x.w, '[data-action="reveal-skip"]');
  click(x.w, '[data-action="reveal-done"]');
  click(x.w, '[data-action="tut-skip"]');
  var st = saved(x.w);
  st.mileage = 500;
  var y = boot(JSON.stringify(st));
  click(y.w, '[data-action="tab"][data-tab="upgrade"]');
  var eng = y.w.TavernEngine.createEngine(y.w.TAVERN_DATA);
  var cur = saved(y.w);
  var upgradable = Object.keys(cur.collection).filter(function (id) {
    var c = eng.starCost(cur, id);
    return c !== null && cur.mileage >= c;
  }).length;
  eq(y.d.querySelectorAll('#starUpgrades .star-row').length, 5, '전체 5장');
  var chip = y.d.querySelector('#starFilterChip');
  ok(chip, '필터 칩');
  ok(upgradable > 0 && upgradable < 5, '일부만 걸러지는 조건: ' + upgradable);
  ok(chip.textContent.indexOf(String(upgradable)) >= 0, '강화 가능 수 표시: ' + chip.textContent);
  chip.dispatchEvent(new y.w.MouseEvent('click', { bubbles: true }));
  eq(y.d.querySelectorAll('#starUpgrades .star-row').length, upgradable, '강화 가능한 카드만');
  ok(y.d.querySelector('#starFilterChip').className.indexOf('on') >= 0, '활성 표시');
  eq(y.d.querySelectorAll('#starUpgrades .star-row button:not([disabled])').length, upgradable, '모두 바로 강화 가능');
  chip.dispatchEvent(new y.w.MouseEvent('click', { bubbles: true }));
  eq(y.d.querySelectorAll('#starUpgrades .star-row').length, 5, '필터 해제하면 전체');
  ok(y.d.querySelector('#starFilterChip').className.indexOf('on') < 0, '비활성 표시');
  close(y);
  close(x);
});

test('저장: 예전 저장본을 열면 이미 이룬 새 업적이 지급되고 게시판에 반영된다', function () {
  var x = boot();
  click(x.w, '[data-action="tut-skip"]');
  var st = saved(x.w);
  st.points = 100;
  st.mileage = 0;
  st.stats.packsOpened = 12;
  x.w.TAVERN_DATA.cards.slice(0, 62).forEach(function (c) {
    st.collection[c.id] = { count: 1, star: 1, firstAt: 0 };
  });
  delete st.achievements;
  var y = boot(JSON.stringify(st));
  var after = saved(y.w);
  ok(after.achievements.uniq30, '고유 30종 업적 지급');
  ok(after.achievements.uniq60, '고유 60종 업적 지급');
  ok(after.points > 100, '보상 포인트 반영: ' + after.points);
  click(y.w, '[data-action="tab"][data-tab="packs"]');
  ok(y.d.querySelectorAll('#achList .ach.done').length >= 2, '게시판에 달성 표시');
  ok(y.d.querySelector('#achCount').textContent.indexOf('/ 18') >= 0, '업적 18종 기준: ' + y.d.querySelector('#achCount').textContent);
  close(y);
  close(x);
});

/* ---------- 실행 ---------- */

(function run() {
  var i = 0;
  function next() {
    if (i >= queue.length) {
      console.log('\n' + passed + ' passed, ' + failed + ' failed, ' + queue.length + ' total');
      if (failed) process.exit(1);
      return;
    }
    var t = queue[i++];
    try {
      if (t.fn.length > 0) {
        t.fn(function () {
          passed += 1;
          console.log('ok   ' + t.name);
          next();
        });
        return;
      }
      t.fn();
      passed += 1;
      console.log('ok   ' + t.name);
    } catch (err) {
      failed += 1;
      failures.push({ name: t.name, err: err });
      console.log('FAIL ' + t.name + '\n     ' + (err && err.message));
    }
    next();
  }
  next();
})();
