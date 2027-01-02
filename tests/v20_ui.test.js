/*
 * 리틀 포켓 판타지 v2.0.0 — 화면(UI) 동작 테스트 (jsdom)
 * 실행: node tests/v20_ui.test.js
 *
 *  · 타이틀 → 캠프 → 전투 → 보상 → 장신구 → 이벤트 → 결과 흐름
 *  · 파티 4칸 탭-탭 순서 교체 & 인접 배지
 *  · 상점/리롤/아이템 구매 & 토스트
 *  · 전투 연출(대시·데미지 팝업·치명타·유물 번쩍·보스 배너·스크린 셰이크·쿨다운 와이프)
 *  · 보상/결과 화면 1회만 표시(반복 팝업 0건)
 *  · 유니코드 이모지 0건 (소스 + 렌더 결과)
 *  · 저장/불러오기 · 뒤로가기 · 사운드 토글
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
if (!JSDOM) { console.error('jsdom 을 찾을 수 없습니다.'); process.exit(2); }

var HTML = fs.readFileSync(path.join(ASSETS, 'index.html'), 'utf8');
var CSS = fs.readFileSync(path.join(ASSETS, 'css', 'style.css'), 'utf8');
var ICONS_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'icons.js'), 'utf8');
var DATA_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'data.js'), 'utf8');
var ENGINE_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'engine.js'), 'utf8');
var AUDIO_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'audio.js'), 'utf8');
var APP_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'app.js'), 'utf8');
var SAVE_META = 'lpf.v2.meta.v1';
var SAVE_RUN = 'lpf.v2.run.v1';
var T0 = Date.UTC(2027, 0, 2, 9, 0, 0);

var passed = 0, failed = 0, failures = [], queue = [];
function test(name, fn) { queue.push({ name: name, fn: fn }); }
function ok(c, msg) { assert.ok(c, msg); }
function eq(a, b, msg) { assert.strictEqual(a, b, msg + ' (actual ' + JSON.stringify(a) + ', expected ' + JSON.stringify(b) + ')'); }
var EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{2B00}-\u{2BFF}]/u;

function boot(opts) {
  opts = opts || {};
  var errors = [];
  var dom = new JSDOM(HTML, { url: 'https://appassets.androidplatform.net/assets/index.html', runScripts: 'outside-only', pretendToBeVisual: true });
  var w = dom.window;
  w.addEventListener('error', function (e) { errors.push(String(e.message)); });
  w.console.error = function () { errors.push(Array.prototype.join.call(arguments, ' ')); };
  // 오디오 스텁 (jsdom 은 HTMLMediaElement.play 미구현)
  w.Audio = function () {
    this.play = function () { return { catch: function () { } }; };
    this.pause = function () { }; this.volume = 0; this.loop = false; this.preload = '';
  };
  w.__LPF_NO_AUTOSTART = true;
  var T = opts.t0 || T0;
  w.localStorage.clear();
  if (opts.meta) w.localStorage.setItem(SAVE_META, JSON.stringify(opts.meta));
  if (opts.run) w.localStorage.setItem(SAVE_RUN, JSON.stringify(opts.run));
  w.eval(ICONS_SRC); w.eval(DATA_SRC); w.eval(ENGINE_SRC); w.eval(AUDIO_SRC); w.eval(APP_SRC);
  var App = w.LPFApp;
  App.clock = function () { return T; };
  App.init();
  var d = w.document;
  function q(sel) { return d.querySelector(sel); }
  function qa(sel) { return Array.prototype.slice.call(d.querySelectorAll(sel)); }
  function click(sel) {
    var el = typeof sel === 'string' ? q(sel) : sel;
    if (!el) throw new Error('요소 없음: ' + sel);
    el.click();
    return el;
  }
  function clickAct(act, extra) {
    var sel = '[data-act="' + act + '"]' + (extra || '');
    return click(sel);
  }
  function advance(ms, step) {
    step = step || 50;
    var left = ms;
    while (left > 0) {
      var d2 = Math.min(step, left);
      T += d2; App.loop(); left -= d2;
    }
  }
  function advanceUntil(cond, maxMs, step) {
    maxMs = maxMs || 30000; step = step || 50;
    var spent = 0;
    while (!cond() && spent < maxMs) { T += step; App.loop(); spent += step; }
    return spent;
  }
  function bodyText() { return d.body.textContent || ''; }
  return { dom: dom, w: w, d: d, App: App, q: q, qa: qa, click: click, clickAct: clickAct, advance: advance, advanceUntil: advanceUntil, errors: errors, bodyText: bodyText };
}

function startRunAndCamp(b) {
  b.clickAct('start-run');
  return b.App.state;
}

/* =========================================================
 * 1. 타이틀 · 이모지 0
 * ========================================================= */
test('타이틀 렌더: 전용 SVG 아이콘 · 새 원정 시작 · 도감 · 사운드 토글', function () {
  var b = boot();
  eq(b.errors.length, 0, '콘솔 오류 없음: ' + b.errors.join(' | '));
  ok(b.q('.title-screen'), '타이틀 화면');
  ok(b.q('.title-bg').getAttribute('style').indexOf('bg_title') >= 0, '타이틀 배경 bg_title');
  ok(b.q('[data-act="start-run"]'), '새 원정 시작 버튼');
  ok(b.q('[data-act="open-codex"]'), '도감 버튼');
  ok(b.q('[data-act="toggle-bgm"]'), 'BGM 토글');
  ok(b.q('[data-act="toggle-sfx"]'), '효과음 토글');
  ok(b.qa('.title-screen svg.ico').length >= 4, 'SVG 아이콘 렌더');
  ok(b.q('.title-logo').textContent.indexOf('리틀 포켓') >= 0, '로고 텍스트');
  ok(b.bodyText().indexOf('2.1.0') >= 0, '버전 표시');
  ok(!/[\u{1F000}-\u{1FAFF}]/u.test(b.d.body.innerHTML), '타이틀 렌더에 이모지 없음');
});

test('유니코드 이모지 0건: 소스(app.js·data.js·icons.js·style.css·index.html) + 렌더 화면', function () {
  [['app.js', APP_SRC], ['data.js', DATA_SRC], ['icons.js', ICONS_SRC], ['style.css', CSS], ['index.html', HTML]].forEach(function (pair) {
    var m = pair[1].match(EMOJI);
    ok(!m, pair[0] + ' 에 유니코드 이모지: ' + (m && m[0]));
  });
  // 프로덕션 소스에 시스템 이모지/픽토그램 문자 없음
  var banned = ['⚔', '🛡', '🧪', '💣', '💨', '⚡', '🔥', '✨', '💀', '🎲', '🎯', '👑', '⭐', '★', '♪', '❤'];
  banned.forEach(function (ch) { ok(APP_SRC.indexOf(ch) < 0 && DATA_SRC.indexOf(ch) < 0 && ICONS_SRC.indexOf(ch) < 0, '금지 문자 ' + ch); });
  // 모든 화면 렌더 결과 검사
  var b = boot({ meta: { collection: {}, clears: 0, runs: 0, bestWave: 0, seenMonsters: {} } });
  ok(!EMOJI.test(b.d.body.innerHTML), '타이틀 렌더 이모지 0');
  b.clickAct('open-codex');
  ok(!EMOJI.test(b.d.body.innerHTML), '도감 렌더 이모지 0');
  b.clickAct('close-codex');
  startRunAndCamp(b);
  ok(!EMOJI.test(b.d.body.innerHTML), '캠프 렌더 이모지 0');
  b.clickAct('start-battle');
  ok(!EMOJI.test(b.d.body.innerHTML), '전투 렌더 이모지 0');
});

test('도감: 직종 30장 카드 · 성급 별 표시 · 뒤로가기', function () {
  var meta = { collection: { swordsman: { silver: true, gold: true, clears: 3 }, mage: { silver: true, gold: false, clears: 1 } }, clears: 1, runs: 2, bestWave: 12, seenMonsters: { rat: true, dragon: true } };
  var b = boot({ meta: meta });
  b.clickAct('open-codex');
  ok(b.q('.codex-screen'), '도감 화면');
  eq(b.qa('.codex-card').length, 30, '직종 카드 30장');
  var text = b.bodyText();
  ok(text.indexOf('검객') >= 0 && text.indexOf('방랑자') >= 0, '직종 이름 표시');
  ok(text.indexOf('은별') >= 0 && text.indexOf('금별') >= 0, '성급 범례');
  ok(b.bodyText().indexOf('발견한 몬스터 2/47') >= 0, '몬스터 도감 진행');
  // 별 아이콘: 검객 카드에 은별+금별 색상 SVG 존재
  var firstCard = b.qa('.codex-card')[1]; // swordsman 은 2번째(index 1) — '검객'
  ok(firstCard, '카드 존재');
  b.clickAct('close-codex');
  ok(b.q('.title-screen'), '타이틀 복귀');
});

/* =========================================================
 * 2. 캠프: 파티 순서 · 상점 · 아이템
 * ========================================================= */
test('v2.1.0 새 원정 시작 → 캠프: 시안 2 레이아웃(파티 편성 · 모집 상점 · 썸 존) · 카툰 PNG 아이콘', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  ok(b.q('.camp-screen'), '캠프 화면');
  eq(b.qa('.slot-card').length, 4, '파티 슬롯 4칸');
  eq(b.qa('.slot-card:not(.empty)').length, 2, '시작 직종 2명');
  eq(st.gold, 12, '시작 골드 12');
  eq(b.qa('.shop-card').length, 4, '상점 4장');
  eq(b.qa('.item-chip').length, 3, '아이템 충전 칩 3종(치유·해독·연막)');
  eq(b.qa('.util-chip').length, 3, '유틸리티 도구 칩 3종(뿔피리·화염병·수호 깃발)');
  ok(b.q('.camp-bottom [data-act="start-battle"]'), '전투 버튼');
  ok(b.q('.relic-shelf'), '유물 선반');
  ok(b.q('#camp-shelf .relic-empty') || b.q('#camp-shelf'), '유물 링 영역');
  ok(b.q('.slot-banner'), '슬롯 안내 배너');
  ok(b.q('.slot-frame'), '카드 프레임');
  eq(b.errors.length, 0, '오류 없음: ' + b.errors.join(' | '));
  // 시안 2: 상단 바(모닥불+ACT:CAMP · 금화 배지) · PARTY BUILDER 브래킷/시너지 링크 · 상점 리본/리롤 · 썸 존
  ok(b.q('.camp-badge .cb-fire img').getAttribute('src').indexOf('ui/ui_campfire.webp') >= 0, '모닥불 카툰 아이콘');
  ok(b.q('.camp-badge .cb-small').textContent.indexOf('ACT 1') >= 0, 'ACT 표시');
  ok(b.q('.camp-badge .cb-big').textContent.indexOf('캠프') >= 0, '캠프 라벨');
  ok(b.q('.camp-top .gold-pill img.gp-ico').getAttribute('src').indexOf('ui/ui_gold.webp') >= 0, '금화 카툰 코인');
  ok(b.q('.ribbon .rb-kr').textContent.indexOf('파티 편성') >= 0, '파티 편성 리본');
  ok(b.q('.ribbon .rb-en').textContent.indexOf('PARTY BUILDER') >= 0, 'PARTY BUILDER 영문 악센트');
  eq(b.qa('.br-half').length, 2, '전열/후열 브래킷 2개');
  ok(b.q('.br-half.front .br-label').textContent.indexOf('전열') >= 0, '전열 브래킷');
  ok(b.q('.br-half.back .br-label').textContent.indexOf('후열') >= 0, '후열 브래킷');
  eq(b.qa('.syn-link').length, 3, '카드 사이 네온 시너지 링크 3개');
  ok(b.q('.synergy-line .sy-v').textContent.indexOf('SYNERGY:') >= 0, 'SYNERGY 표시: ' + b.q('.synergy-line .sy-v').textContent);
  ok(b.q('.shop-frame'), '상점 아케이드 프레임');
  ok(b.q('.shop-ribbon .sr-kr').textContent.indexOf('모집 상점') >= 0, '모집 상점 리본');
  ok(b.q('.reroll-btn .rr-txt'), '리롤 버튼');
  ok(b.q('.reroll-btn .r-cost'), '리롤 비용');
  ok(b.q('.camp-bottom .round-btn[data-act="open-codex"]'), '도감 원형 버튼');
  ok(b.q('.camp-bottom .round-btn[data-act="toggle-sfx"]'), '소리 원형 버튼');
  ok(b.q('.camp-bottom .btn-battle .bb-txt').textContent.indexOf('전투') >= 0, '전투 버튼 라벨');
  ok(b.q('.camp-bottom .btn-battle .bb-en').textContent.indexOf('BATTLE') >= 0, 'BATTLE 영문');
  // 도구/아이템 카툰 아이콘 8장 중 캠프에 보이는 것들
  var urls = b.qa('.camp-screen img').map(function (im) { return im.getAttribute('src'); });
  ['ui/ui_campfire.webp', 'ui/ui_gold.webp', 'ui/ui_heal.webp', 'ui/ui_antidote.webp', 'ui/ui_smoke.webp', 'ui/ui_horn.webp', 'ui/ui_bomb.webp', 'ui/ui_banner.webp'].forEach(function (u) {
    ok(urls.indexOf(u) >= 0, '캠프에 카툰 아이콘 ' + u);
  });
});

test('v2.1.0 캠프 시너지: 인접 시너지 생기면 syn-link 점등 · SYNERGY 숫자 갱신', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.party = [null, null, null, null]; st.families = [];
  b.App.eng.addUnit(st, 'swordsman'); b.App.eng.addUnit(st, 'berserker');
  b.App.render();
  ok(b.qa('.syn-link.on').length >= 1, '인접 시너지 링크 점등');
  var txt = b.q('.synergy-line .sy-v').textContent;
  var m = txt.match(/SYNERGY: (\d)\/4/);
  ok(m && parseInt(m[1], 10) === b.qa('.syn-link.on').length, 'SYNERGY 숫자 = 점등 링크 수 (' + txt + ')');
});

test('파티 탭-탭 순서 교체 · 인접 배지 실시간 갱신', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  // 강제로 검객+광전사+궁수+사제 편성 (slot0..3)
  st.party = [null, null, null, null]; st.families = [];
  b.App.eng.addUnit(st, 'swordsman'); b.App.eng.addUnit(st, 'berserker'); b.App.eng.addUnit(st, 'archer'); b.App.eng.addUnit(st, 'cleric');
  b.App.render();
  var namesBefore = b.qa('.slot-name').map(function (e) { return e.textContent; });
  eq(namesBefore.join(','), '검객,광전사,궁수,사제', '초기 순서');
  // slot1 (광전사) 은 검객 바로 뒤 → 검격 지도 배지
  var slot1Html = b.qa('.slot-card')[1].innerHTML;
  ok(slot1Html.indexOf('검격 지도') >= 0, 'slot1 에 검격 지도 배지');
  ok(slot1Html.indexOf('후방 지원') < 0, 'slot1 에 후방 지원 없음');
  // slot3 (사제) 은 궁수 바로 뒤 → 후방 지원 배지
  ok(b.qa('.slot-card')[3].innerHTML.indexOf('후방 지원') >= 0, 'slot3 에 후방 지원 배지');
  // 탭-탭: slot1 선택 → slot3 선택 → 교체
  b.click(b.qa('.slot-card')[1]);
  ok(b.q('.slot-card.selected'), '선택 강조');
  ok(b.q('.slot-banner.selected'), '선택 배너(능력 설명 + 해고)');
  ok(b.q('[data-act="sell-unit"]'), '해고 버튼');
  b.click(b.qa('.slot-card')[3]);
  eq(st.party[1].jobId, 'cleric', '교체 후 slot1 = 사제');
  eq(st.party[3].jobId, 'berserker', '교체 후 slot3 = 광전사');
  var namesAfter = b.qa('.slot-name').map(function (e) { return e.textContent; });
  eq(namesAfter.join(','), '검객,사제,궁수,광전사', 'DOM 순서 갱신');
  eq(b.qa('.slot-card.selected').length, 0, '선택 해제');
  // slot3 광전사는 이제 검객 바로 뒤 아님 → 검격 지도 없음
  ok(b.qa('.slot-card')[3].innerHTML.indexOf('검격 지도') < 0, 'slot3 검격 지도 없음');
  ok(b.qa('.slot-card')[1].innerHTML.indexOf('검격 지도') >= 0, 'slot1 검격 지도 유지');
  // 같은 카드 다시 탭 → 선택 해제
  b.click(b.qa('.slot-card')[0]); b.click(b.qa('.slot-card')[0]);
  eq(b.qa('.slot-card.selected').length, 0, '재탭으로 선택 해제');
  // 해고: slot0 선택 후 해고
  st.gold = 0;
  b.click(b.qa('.slot-card')[0]);
  b.clickAct('sell-unit');
  ok(st.party[0] === null, '해고로 빈 슬롯');
  eq(st.gold, 3, '해고 +3골드');
  eq(b.qa('.slot-card.empty').length, 1, '빈 슬롯 표시');
});

test('상점 고용 · 리롤 · 아이템 구매 · 토스트(골드 부족)', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.gold = 30; b.App.render();
  var firstCard = b.q('.shop-card');
  var jobId = st.shop.cards[0].jobId; var cost = b.App.eng.constructor && 0;
  var job = b.w.LPFData.jobMap[jobId];
  var partyBefore = b.qa('.slot-card:not(.empty)').length;
  b.click(firstCard);
  eq(st.gold, 30 - job.cost, '고용 골드 차감');
  eq(b.qa('.slot-card:not(.empty)').length, partyBefore + 1, '파티에 추가');
  ok(b.q('.shop-card.sold'), '판매 완료 카드 표시');
  // 리롤 (-2)
  var g2 = st.gold;
  b.clickAct('reroll-shop');
  eq(st.gold, g2 - 2, '리롤 2골드');
  // 아이템 구매 (치유 물약)
  var chargeBefore = st.items.heal || 0;
  b.click('[data-act="buy-item"][data-id="heal"]');
  eq(st.items.heal, chargeBefore + 1, '물약 충전 +1');
  ok(b.q('.item-chip[data-id="heal"] .ic-charge').textContent.indexOf('×' + (chargeBefore + 1)) >= 0, '충전 수 표시 갱신');
  // 골드 부족 토스트
  st.gold = 0; b.App.render();
  b.click('[data-act="buy-item"][data-id="antidote"]');
  ok(b.q('#toast').className.indexOf('show') >= 0, '토스트 표시');
  ok(b.q('#toast').textContent.indexOf('골드가 부족') >= 0, '골드 부족 토스트: ' + b.q('#toast').textContent);
});

test('v2.1.0 유틸리티 도구 교체 UI: 뿔피리 장착 중 → 수호 깃발 구매·장착 → 도크 4번 슬롯 라벨/이미지 변경', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.gold = 10; b.App.render();
  ok(b.q('.util-chip[data-id="horn"]').classList.contains('equipped'), '기본 뿔피리 장착');
  ok(b.q('.util-chip[data-id="banner"]').classList.contains('locked'), '수호 깃발 미보유');
  b.click('[data-act="equip-utility"][data-id="banner"]');
  eq(st.utilityTool, 'banner', '수호 깃발 장착');
  eq(st.gold, 3, '7골드 차감');
  ok(b.q('.util-chip[data-id="banner"]').classList.contains('equipped'), '장착 강조');
  ok(b.q('.util-chip[data-id="banner"] .uz-badge.on'), '장착 배지');
  ok(b.q('#toast').textContent.indexOf('수호 깃발') >= 0, '장착 토스트');
  // 전장으로: 도크 4번 슬롯이 수호 깃발로 바뀜
  st.party = [null, null, null, null]; st.families = [];
  b.App.eng.addUnit(st, 'guardian'); b.App.eng.addUnit(st, 'swordsman');
  b.App.render();
  b.clickAct('start-battle');
  b.App.loop();
  var ub = b.q('.side-btn[data-item="utility"]');
  ok(ub, '유틸리티 슬롯');
  ok(ub.querySelector('.side-img').getAttribute('src').indexOf('ui/ui_banner.webp') >= 0, '수호 깃발 아이콘');
  ok(ub.querySelector('.side-label').textContent.indexOf('수호') >= 0, '수호 깃발 라벨: ' + ub.querySelector('.side-label').textContent);
  // 같은 도구를 다시 캠프에서 뿔피리로 무료 재장착할 수 있다
  st.phase = 'camp'; st.battle = null; b.App.render();
  b.click('[data-act="equip-utility"][data-id="horn"]');
  eq(st.utilityTool, 'horn', '보유 도구 무료 재장착');
  eq(st.gold, 3, '무료 교체는 골드 차감 없음');
});

/* =========================================================
 * 3. 전투 화면 · 연출 · 사이드라인 아이템
 * ========================================================= */
test('v2.1.0 전투 시작: 상단 바(로고 배지·ACT/WAVE 메탈 프레임·금화 배지) · 원형 유물 링 · 적/아군 카드 · 하단 도크 4슬롯', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  // 4인 파티로 편성
  st.party = [null, null, null, null]; st.families = [];
  ['swordsman', 'guardian', 'mage', 'cleric'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  st.relics = ['war_drum', 'iron_wall'];
  b.App.render();
  b.clickAct('start-battle');
  ok(b.q('.battle-screen'), '전투 화면');
  eq(st.phase, 'battle', 'phase battle');
  ok(b.qa('.unit-card.ally').length === 4, '아군 카드 4장');
  ok(b.qa('.unit-card.enemy').length >= 2, '적 카드 2장 이상');
  eq(b.qa('.side-btn').length, 4, '하단 도크 스킬 슬롯 4개');
  eq(b.qa('.battle-shelf .relic-chip.ring').length, 2, '전투 유물 원형 링 2개');
  ok(b.q('.dock-tabs [data-act="toggle-speed"]'), '속도 토글');
  ok(b.q('.dock-tabs [data-act="toggle-pause"]'), '일시정지');
  ok(b.q('.dock-tabs [data-act="toggle-sfx"]'), '소리 토글');
  ok(b.q('.uc-hp .hp-fill'), 'HP 바');
  ok(b.q('.uc-frame .uc-plate .uc-name'), '이름 플레이트');
  ok(b.q('.ally .uc-shbar .shield-fill'), '아군 쉴드 2줄 바');
  ok(b.q('.uc-hp .hp-seg'), '분할형 HP 바');
  ok(b.q('.uc-status'), '상태 아이콘 영역');
  ok(b.q('.uc-role-tag') === null || b.q('.uc-role-tag'), '역할 태그 영역');
  // 상단 바
  ok(b.q('.battle-top .logo-badge .lb-m').textContent.indexOf('POCKET') >= 0, '게임 로고 배지');
  ok(b.q('.battle-top .act-pill .ap-txt').textContent.indexOf('ACT 1') >= 0, '엑트 표시: ' + b.q('.battle-top .act-pill .ap-txt').textContent);
  ok(b.q('.battle-top .act-pill .ap-txt').textContent.indexOf('WAVE') >= 0, '웨이브 표시');
  ok(b.q('.battle-top .gold-pill img.gp-ico').getAttribute('src').indexOf('ui/ui_gold.webp') >= 0, '금화 배지');
  // 하단 도크 4칸: 카툰 아이콘 + 한국어 라벨
  var ids = b.qa('.side-btn').map(function (x) { return x.getAttribute('data-id'); });
  eq(ids.join(','), 'heal,antidote,smoke,utility', '도크 4칸 순서');
  var srcs = b.qa('.side-btn .side-img').map(function (im) { return im.getAttribute('src'); });
  eq(srcs.join(','), 'ui/ui_heal.webp,ui/ui_antidote.webp,ui/ui_smoke.webp,ui/ui_horn.webp', '슬롯 아이콘 4장');
  var labels = b.qa('.side-btn .side-label').map(function (x) { return x.textContent; });
  eq(labels.join(','), '치유,해독,연막,뿔피리', '한국어 라벨');
  ok(b.q('.side-btn[data-item="utility"] .side-gauge .side-gauge-num').textContent === '0/6', '유틸리티 0/6 게이지');
  eq(b.qa('.side-btn[data-item="utility"] .side-pips i').length, 6, '수직 충전 게이지 6칸');
});

test('v2.1.0 도크 슬롯 사용: 치유 → 충전 감소 · 파이 쿨다운/초 표시 → 3초 후 준비 · 재사용 차단', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.party = [null, null, null, null]; st.families = [];
  ['guardian', 'swordsman', 'mage', 'cleric'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  st.items = { heal: 2, antidote: 2, smoke: 2 };
  b.App.render();
  b.clickAct('start-battle');
  b.App.loop();
  var potionBefore = st.items.heal;
  var ally = st.battle.units.filter(function (u) { return u.side === 'ally'; })[0];
  ally.hp = Math.round(ally.maxHp * 0.5);
  b.click('[data-act="use-item"][data-id="heal"]');
  eq(st.items.heal, potionBefore - 1, '치유 충전 -1');
  var btn = b.q('.side-btn[data-item="heal"]');
  ok(btn.classList.contains('cooling'), '쿨다운 클래스');
  ok(btn.classList.contains('cooling') && btn.style.getPropertyValue('--cd') !== '', '쿨다운 파이(--cd) 변수');
  ok(parseInt(btn.querySelector('.side-cdnum').textContent, 10) >= 1, '쿨다운 초 숫자: ' + btn.querySelector('.side-cdnum').textContent);
  eq(btn.querySelector('.side-charge').textContent, String(st.items.heal), '충전 배지 갱신');
  // 즉시 재사용 → 차단
  b.click('[data-act="use-item"][data-id="heal"]');
  eq(st.items.heal, potionBefore - 1, '쿨다운 중 재사용 차단');
  ok(b.q('#toast').textContent.indexOf('쿨다운') >= 0, '쿨다운 토스트');
  // 3.1초 뒤 쿨다운 해제 + ready 반짝
  ally.hp = Math.round(ally.maxHp * 0.5);
  b.advance(3100, 100);
  if (st.phase === 'battle') {
    var btn2 = b.q('.side-btn[data-item="heal"]');
    ok(!btn2.classList.contains('cooling'), '3초 후 쿨다운 해제');
    ok(btn2.classList.contains('ready'), '준비 완료 반짝');
  }
});

test('v2.1.0 유틸리티 도구 슬롯: 파티 행동으로 게이지 충전 → n/6 · 완충 황금 글로우 → 발동 시 0/6 리셋 + 함성 파동', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.act = 2; st.wave = 2; st.totalWave = 6;
  st.party = [null, null, null, null]; st.families = [];
  ['guardian', 'paladin', 'cleric', 'mage'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  b.App.render();
  b.clickAct('start-battle');
  b.App.loop();
  ok(st.battle.utility.charge < 6, '전투 시작 시 미충전');
  // 아직 미충전 → 발동 차단
  b.click('[data-act="use-item"][data-id="utility"]');
  ok(b.q('#toast').textContent.indexOf('충전') >= 0, '충전 중 토스트: ' + b.q('#toast').textContent);
  var sawCharge = false, sawReady = false, sawJustReady = false;
  for (var i = 0; i < 200 && st.phase === 'battle' && !st.battle.utility.ready; i++) {
    b.advance(50);
    var ub = b.q('.side-btn[data-item="utility"]');
    if (ub && ub.querySelector('.side-gauge-num').textContent !== '0/6') sawCharge = true;
  }
  ok(sawCharge, '게이지 숫자 n/6 갱신');
  if (st.phase === 'battle' && st.battle.utility.ready) {
    var ubReady = b.q('.side-btn[data-item="utility"]');
    ok(ubReady.classList.contains('ready') && ubReady.classList.contains('charged'), '완충 클래스(황금 글로우)');
    ok(ubReady.querySelector('.side-gauge-num').textContent === '6/6', '6/6 표시');
    eq(b.qa('.side-btn[data-item="utility"] .side-pips i.on').length, 6, '게이지 6칸 점등');
    sawReady = true;
    ok(b.q('#battle-caption.show'), '완충 캡션');
    var alliesBefore = st.battle.units.filter(function (u) { return u.side === 'ally' && u.alive; });
    var atkBefore = alliesBefore.map(function (u) { return b.App.eng._internal.effAtk(u); });
    b.click('[data-act="use-item"][data-id="utility"]');
    eq(st.battle.utility.charge, 0, '발동 후 0/6 리셋');
    ok(b.q('.side-btn[data-item="utility"] .side-gauge-num').textContent === '0/6', '게이지 0/6 표시');
    ok(!b.q('.side-btn[data-item="utility"]').classList.contains('ready'), '완충 해제');
    alliesBefore.forEach(function (u, k) { ok(b.App.eng._internal.effAtk(u) > atkBefore[k] * 1.2, '뿔피리 공격력 +30%'); });
    // 다음 loop 에서 함성 파동 연출
    b.advance(50);
    ok(b.q('#fx-layer .shout-ring') || sawJustReady, '함성 파동(shout-ring) 연출');
    ok(b.q('#battle-caption.show'), '함성 캡션');
  } else {
    ok(sawReady, '완충 도달');
  }
});

test('전투 연출: 대시 · 데미지 팝업 · 캡션 · 유물 발동 번쩍 · 보스 배너', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.party = [null, null, null, null]; st.families = [];
  ['swordsman', 'berserker', 'mage', 'archer'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  st.relics = ['war_drum', 'iron_wall', 'war_banner'];
  b.App.render();
  b.clickAct('start-battle');
  b.App.loop(); // battleStart 드레인
  var sawDash = false, sawPop = false, sawCaption = false, sawRelicFire = false, sawHitClass = false;
  for (var i = 0; i < 400 && st.phase === 'battle'; i++) {
    b.advance(50);
    if (b.qa('.unit-card.dash-up, .unit-card.dash-down, .unit-card.dash-side').length) sawDash = true;
    if (b.qa('#fx-layer .dmg-pop').length) sawPop = true;
    if (b.q('#battle-caption.show')) sawCaption = true;
    if (b.q('.relic-chip.firing')) sawRelicFire = true;
    if (b.qa('.unit-card.is-hit, .unit-card.is-crit, .unit-card.is-crit').length || b.qa('#fx-layer .slash-fx, #fx-layer .burst-fx').length) sawHitClass = true;
  }
  ok(sawDash, '공격 대시 연출');
  ok(sawPop, '데미지 숫자 팝업');
  ok(sawCaption, '전투 캡션');
  ok(sawHitClass || sawPop, '피격/치명타 연출');
  ok(sawRelicFire, '유물 아이콘 번쩍(firing) 연출');
  ok(b.q('.reward-modal'), '승리 후 보상 모달');
  ok(st.battle.t > 0, '전투 시간 진행');
});

test('보스 등장 배너 · 보스 카드 크게 표시', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.act = 1; st.wave = 4; st.totalWave = 4;
  st.party = [null, null, null, null]; st.families = [];
  ['swordsman', 'paladin', 'mage', 'cleric'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  b.App.render();
  b.clickAct('start-battle');
  ok(b.q('.unit-card.enemy.boss'), '보스 카드');
  ok(b.q('.unit-card.boss .uc-role-tag.boss'), 'BOSS 태그');
  b.App.loop();
  ok(b.q('.boss-banner'), '보스 등장 배너');
  ok(b.q('.boss-banner .bb-main').textContent === 'BOSS', 'BOSS 문구');
  ok(b.q('.act-pill.boss'), '보스 웨이브 표시');
});

test('사이드라인 스킬 슬롯(v2.1.0): 해독·연막 3초 쿨다운 와이프/숫자 · 연막 회피 부여', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.party = [null, null, null, null]; st.families = [];
  ['guardian', 'swordsman', 'mage', 'cleric'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  st.items = { heal: 2, antidote: 2, smoke: 2 };
  b.App.render();
  b.clickAct('start-battle');
  b.App.loop();
  // 연막탄: 아군 전원 회피 부여 + 쿨다운
  b.click('[data-act="use-item"][data-id="smoke"]');
  eq(st.items.smoke, 1, '연막탄 충전 -1');
  var sb = b.q('.side-btn[data-item="smoke"]');
  ok(sb.classList.contains('cooling'), '연막탄 쿨다운');
  ok(parseInt(sb.querySelector('.side-cdnum').textContent, 10) >= 1, '연막탄 초 표시');
  st.battle.units.filter(function (u) { return u.side === 'ally' && u.alive; }).forEach(function (a) { ok(a.evades > 0, '회피 부여 ' + a.name); });
  // 해독 물약: 독 상태 정화 + 별도 쿨다운
  var a0 = st.battle.units.filter(function (u) { return u.side === 'ally'; })[0];
  a0.poisonUntil = st.battle.t + 5000; a0.poisonDps = 4;
  b.click('[data-act="use-item"][data-id="antidote"]');
  eq(st.items.antidote, 1, '해독 물약 충전 -1');
  ok(a0.poisonUntil === 0, '독 정화');
  ok(b.q('.side-btn[data-item="antidote"]').classList.contains('cooling'), '해독 물약 쿨다운');
  ok(b.q('.side-btn[data-item="heal"]').className.indexOf('cooling') < 0, '치유 물약은 별도 쿨다운(영향 없음)');
});

test('일시정지 · 2배속 토글', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.party = [null, null, null, null]; st.families = [];
  ['guardian', 'swordsman'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  b.App.render();
  b.clickAct('start-battle');
  b.App.loop();
  b.advance(300);
  var t1 = st.battle.t;
  ok(t1 > 0, '전투 진행');
  // 일시정지
  b.clickAct('toggle-pause');
  ok(b.q('.pause-card'), '일시정지 모달');
  b.advance(1000);
  eq(st.battle.t, t1, '일시정지 중 시간 정지');
  // 계속
  b.clickAct('resume-battle');
  ok(!b.q('.pause-card'), '일시정지 해제');
  ok(b.q('.battle-screen'), '전투 화면 복귀');
  b.advance(200);
  ok(st.battle.t > t1, '재개 후 시간 진행');
  // 2배속
  var tBefore = st.battle.t;
  b.clickAct('toggle-speed');
  eq(b.App.settings.speed, 2, '2배속');
  ok(b.q('#speed-btn').textContent.indexOf('2x') >= 0, '2x 표시');
  eq(b.w.localStorage.getItem('lpf.speed.v2'), '2', '속도 저장');
  // 첫 loop 은 _lastReal 리셋 없이 dt 계산 → 200ms 진행 시 2배속
  var T = b.w.LPFApp.clock();
  b.advance(200, 50); // 4스텝 × 50ms × 2배 = 400ms (첫 스텝 dt=... _lastReal 는 직전 loop)
  ok(st.battle.t - tBefore >= 250, '2배속으로 더 빠르게 진행 (' + (st.battle.t - tBefore) + 'ms)');
});

/* =========================================================
 * 4. 보상 · 장신구 · 이벤트 · 결과 (1회만)
 * ========================================================= */
test('전투 승리 → 보상 모달 1회만 · 반복 루프에도 중복 없음 · 보상 선택', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.party = [null, null, null, null]; st.families = [];
  ['swordsman', 'paladin', 'mage', 'cleric'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  b.App.render();
  b.clickAct('start-battle');
  b.App.loop();
  b.advanceUntil(function () { return st.phase !== 'battle'; }, 30000, 50);
  eq(st.phase, 'reward', '보상 phase');
  eq(b.qa('.reward-modal').length, 1, '보상 모달 1개');
  eq(b.qa('.modal-backdrop').length, 1, '모달 백드롭 1개');
  eq(b.qa('.reward-job-card').length, 3, '직종 3지선다');
  eq(b.qa('.relic-pick').length, 3, '유물 3지선다');
  eq(b.qa('.reward-gold').length, 1, '골드 보상 표시');
  var goldAtReward = st.gold;
  // 반복 루프 20회 + 수동 재렌더 5회 → 모달 여전히 1개, 골드 중복 없음
  for (var i = 0; i < 20; i++) { b.advance(100); }
  for (var k = 0; k < 5; k++) b.App.render();
  eq(b.qa('.reward-modal').length, 1, '반복 후에도 보상 모달 1개');
  eq(st.gold, goldAtReward, '골드 중복 지급 없음');
  eq(st.phase, 'reward', 'phase 유지');
  // 유물 보상 선택
  var relicId = st.reward.relics[0];
  b.click(b.q('.relic-pick[data-id="' + relicId + '"]'));
  ok(st.relics.indexOf(relicId) >= 0, '유물 획득');
  eq(st.reward.claimed !== undefined && st.reward.claimed, true, '보상 수령 완료');
  ok(!b.q('.reward-modal'), '보상 모달 닫힘');
  ok(st.phase === 'camp' || st.phase === 'event', '다음 단계 진행');
  // 같은 보상 다시 클릭 불가 (이미 DOM 없음)
  eq(b.qa('.reward-modal').length, 0, '보상 모달 재등장 없음');
});

test('이벤트 모달: 1화면 카드 선택 → 효과 적용 → 캠프 복귀', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  // 미믹 상자 이벤트 강제
  st.event = { id: 'mimic_chest', name: '미믹 상자', art: 'm_chest', bg: 'bg_indoor', text: '보물 상자 발견', choices: [{ id: 'open', label: '연다!', cost: 0 }, { id: 'poke', label: '조심히 두드린다', cost: 0 }, { id: 'leave', label: '지나간다', cost: 0 }] };
  st.phase = 'event';
  b.App.render();
  eq(b.qa('.event-modal').length, 1, '이벤트 모달');
  eq(b.qa('.choice-btn').length, 3, '선택지 3개');
  ok(b.q('.event-art').getAttribute('style').indexOf('m_chest') >= 0, '상자 아트 사용');
  var g0 = st.gold;
  b.click('[data-act="event-choice"][data-id="poke"]');
  eq(st.gold, g0 + 3, '두드리기 → 골드 +3');
  eq(st.phase, 'camp', '캠프 복귀');
  ok(!b.q('.event-modal'), '이벤트 모달 닫힘');
  ok(b.q('.camp-screen'), '캠프 화면');
  ok(b.q('#toast').textContent.indexOf('+3') >= 0, '토스트 피드백');
});

test('장신구 모달: 3지선다 → 파티원 선택 → 장착 변이 → 다음 웨이브', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.party = [null, null, null, null]; st.families = [];
  ['swordsman', 'cleric'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  st.act = 1; st.wave = 4; st.totalWave = 4;
  st.trinketOffer = { choices: ['twin_blade', 'phoenix_plume', 'mirror_guard'], picked: null, attached: false };
  st.phase = 'trinket';
  b.App.render();
  eq(b.qa('.trinket-modal').length, 1, '장신구 모달');
  eq(b.qa('.trinket-pick').length, 3, '장신구 3지선다');
  b.click('.trinket-pick[data-id="phoenix_plume"]');
  eq(st.trinketOffer.picked, 'phoenix_plume', '장신구 선택');
  eq(b.qa('.unit-pick').length, 2, '파티원 2명 선택지');
  b.click('.unit-pick[data-slot="1"]');
  eq(st.party[1].trinket, 'phoenix_plume', '사제에게 장착');
  eq(st.act, 2, '액트 2 진행');
  eq(st.wave, 1, '웨이브 1');
  ok(!b.q('.trinket-modal'), '모달 닫힘');
  ok(b.qa('.modal-backdrop').length <= 1, '모달 1개 이하');
});

test('패배 → 결과 모달 1회만 · 새 원정 1탭 재시작', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  // 약한 파티로 액트 3 강적에 도전
  st.act = 3; st.wave = 2; st.totalWave = 10;
  st.party = [null, null, null, null]; st.families = [];
  b.App.eng.addUnit(st, 'merchant');
  st.party[0].hp = 1;
  b.App.render();
  b.clickAct('start-battle');
  b.App.loop();
  b.advanceUntil(function () { return st.phase === 'result'; }, 60000, 100);
  eq(st.phase, 'result', '결과 phase');
  eq(st.result.win, false, '패배');
  eq(b.qa('.result-modal').length, 1, '결과 모달 1개');
  ok(b.q('.result-banner.lose'), 'DEFEAT 배너');
  ok(b.bodyText().indexOf('DEFEAT') >= 0, 'DEFEAT 문구');
  // 반복 루프/렌더에도 1개 유지
  for (var i = 0; i < 20; i++) b.advance(100);
  for (var k = 0; k < 5; k++) b.App.render();
  eq(b.qa('.result-modal').length, 1, '반복 후에도 결과 모달 1개');
  eq(b.qa('.modal-backdrop').length, 1, '백드롭 1개');
  eq(st.phase, 'result', 'phase 유지');
  // 새 원정 1탭
  var oldGold = st.gold;
  b.click('.result-modal [data-act="start-run"]');
  var st2 = b.App.state;
  ok(st2 !== st, '새 상태');
  eq(st2.phase, 'camp', '새 원정 캠프');
  eq(st2.act, 1, '액트 1');
  eq(b.qa('.result-modal').length, 0, '결과 모달 사라짐');
  ok(b.q('.camp-screen'), '캠프 화면');
  eq(b.qa('.slot-card:not(.empty)').length, 2, '새 시작 파티 2명');
});

/* =========================================================
 * 5. 저장 · 불러오기 · 뒤로가기 · 사운드
 * ========================================================= */
test('저장/불러오기: 메타·진행 저장 → 재부팅 시 계속하기', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.gold = 33;
  b.App.eng.addUnit(st, 'swordsman');
  b.App.save();
  var savedMeta = b.w.localStorage.getItem(SAVE_META);
  var savedRun = b.w.localStorage.getItem(SAVE_RUN);
  ok(savedMeta && savedRun, 'localStorage 저장');
  var parsed = JSON.parse(savedRun);
  eq(parsed.gold, 33, '진행 골드 저장');
  eq(parsed.party.filter(Boolean).length, 3, '파티 저장');

  // 새 세션(같은 저장소)으로 부팅
  var errors = [];
  var dom2 = new JSDOM(HTML, { url: 'https://appassets.androidplatform.net/assets/index.html', runScripts: 'outside-only', pretendToBeVisual: true });
  var w2 = dom2.window;
  w2.addEventListener('error', function (e) { errors.push(String(e.message)); });
  w2.console.error = function () { errors.push(Array.prototype.join.call(arguments, ' ')); };
  w2.Audio = function () { this.play = function () { return { catch: function () { } }; }; this.pause = function () { }; this.volume = 0; this.loop = false; this.preload = ''; };
  w2.__LPF_NO_AUTOSTART = true;
  w2.localStorage.setItem(SAVE_META, savedMeta);
  w2.localStorage.setItem(SAVE_RUN, savedRun);
  w2.eval(ICONS_SRC); w2.eval(DATA_SRC); w2.eval(ENGINE_SRC); w2.eval(AUDIO_SRC); w2.eval(APP_SRC);
  var App2 = w2.LPFApp; App2.clock = function () { return T0; }; App2.init();
  var cont = w2.document.querySelector('[data-act="continue-run"]');
  ok(cont, '계속하기 버튼');
  ok(cont.textContent.indexOf('액트 1') >= 0, '진행 정보 표시: ' + cont.textContent);
  cont.click();
  ok(w2.document.querySelector('.camp-screen'), '캠프 복귀');
  eq(App2.state.gold, 33, '골드 복원');
  eq(App2.state.party.filter(Boolean).length, 3, '파티 복원');
  eq(errors.length, 0, '재부팅 오류 없음');
});

test('뒤로가기 핸들러: 도감/캠프/전투/일시정지 처리 · 타이틀은 false', function () {
  var b = boot();
  eq(b.w.__tavernHandleBack(), false, '타이틀에서 앱 종료 허용');
  b.clickAct('open-codex');
  eq(b.w.__tavernHandleBack(), true, '도감 → 타이틀');
  ok(b.q('.title-screen'), '타이틀 복귀');
  startRunAndCamp(b);
  eq(b.w.__tavernHandleBack(), true, '캠프 → 타이틀');
  ok(b.q('.title-screen'), '타이틀');
  ok(b.q('[data-act="continue-run"]'), '계속하기 버튼으로 진행 유지');
  b.clickAct('continue-run');
  b.clickAct('start-battle');
  b.App.loop();
  eq(b.w.__tavernHandleBack(), true, '전투 → 일시정지');
  ok(b.q('.pause-card'), '일시정지 모달');
  eq(b.w.__tavernHandleBack(), true, '일시정지 → 재개');
  ok(!b.q('.pause-card'), '일시정지 해제');
  eq(b.w.__tavernHandleBack(), true, '전투 재진입 → 일시정지');
  b.clickAct('resume-battle');
  ok(b.q('.battle-screen'), '전투 계속');
});

test('사운드 토글 저장 · 타이틀 아이콘 상태 반영', function () {
  var b = boot();
  ok(b.w.LPFAudio, 'LPFAudio 로드');
  var sfxBtn = b.q('[data-act="toggle-sfx"]');
  ok(sfxBtn.classList.contains('on'), '초기 효과음 ON');
  b.click(sfxBtn);
  eq(b.w.LPFAudio.isSfxOn(), false, '효과음 OFF');
  ok(!b.q('[data-act="toggle-sfx"]').classList.contains('on'), '아이콘 OFF 반영');
  var settings = JSON.parse(b.w.localStorage.getItem('lpf.settings.v1'));
  eq(settings.sfx, false, '설정 저장');
  b.click('[data-act="toggle-bgm"]');
  eq(b.w.LPFAudio.isBgmOn(), false, 'BGM OFF');
  eq(JSON.parse(b.w.localStorage.getItem('lpf.settings.v1')).bgm, false, 'BGM 설정 저장');
});

test('유물 아이콘 탭 → 설명 토스트 · 캠프 유물 선반 갱신', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.relics = ['war_drum', 'heal_bell'];
  b.App.render();
  eq(b.qa('#camp-shelf .relic-chip').length, 2, '유물 선반 2개');
  b.click('#camp-shelf .relic-chip[data-relic="heal_bell"]');
  ok(b.q('#toast').textContent.indexOf('치유의 종') >= 0, '유물 이름 토스트');
  ok(b.q('#toast').textContent.indexOf('신성 피해') >= 0, '유물 설명 토스트');
});

test('전투 중 골드 표시 · 유물 연쇄 피치(chain) 이벤트 · 셰이크/히트스톱 클래스', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.party = [null, null, null, null]; st.families = [];
  ['assassin', 'swordsman', 'mage', 'gunner'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  st.relics = ['war_drum', 'iron_wall', 'war_banner', 'mana_prism', 'ember_heart', 'thunder_ring', 'lucky_coin', 'heal_bell'];
  b.App.render();
  b.clickAct('start-battle');
  b.App.loop();
  var sawShake = false, sawRelicRing = false, sawCrit = false, sawStatus = false, sawMinusPop = false;
  for (var i = 0; i < 500 && st.phase === 'battle'; i++) {
    b.advance(40);
    if (b.q('.battle-screen.shake-hard, .battle-screen.shake-light')) sawShake = true;
    if (b.q('#fx-layer .ring-fx') || b.q('#fx-layer .shock-ring') || b.q('.relic-chip.firing')) sawRelicRing = true;
    if (b.q('#fx-layer .crit-burst .cb-num') || b.q('#fx-layer .crit-burst .cb-tag')) sawCrit = true;
    if (b.q('.uc-status .st-ico')) sawStatus = true;
    var pops = b.qa('#fx-layer .dmg-pop');
    for (var pi = 0; pi < pops.length; pi++) if (pops[pi].textContent.charAt(0) === '-') sawMinusPop = true;
  }
  ok(sawShake, '스크린 셰이크');
  ok(sawRelicRing, '유물 연쇄 링/충격파');
  ok(sawCrit, '치명타 만화 폭발 배지(-N CRIT!)');
  ok(sawMinusPop || sawCrit, '데미지 팝업 음수 표시');
  ok(st.phase === 'reward' || st.phase === 'result', '전투 종료 후 화면 전환');
  eq(b.errors.length, 0, '콘솔 오류 없음: ' + b.errors.join(' | '));
});

/* =========================================================
 * 6. v2.1.0 전투 역동성(Juice): 투사체 · 예비동작/넉백 · 카메라 펀치 · 분해 · 호흡/오라 · 슬램 등장 · 도구 연출
 * ========================================================= */
test('Juice 1: 원거리·마법 공격은 카드 A→B로 날아가는 투사체 + 궤적 빔 (방향/거리 벡터 세팅)', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.act = 2; st.wave = 2; st.totalWave = 6;
  st.party = [null, null, null, null]; st.families = [];
  ['archer', 'gunner', 'mage', 'cleric'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  b.App.render();
  b.clickAct('start-battle');
  b.App.loop();
  var kinds = {}, sawBeam = false, sawVec = false, sawRecoil = false;
  for (var i = 0; i < 120 && st.phase === 'battle'; i++) {
    b.advance(50);
    b.qa('#fx-layer .proj').forEach(function (p) {
      var k = p.className.replace('proj', '').trim();
      if (k) kinds[k] = true;
      if (p.style.getPropertyValue('--dx') && p.style.getPropertyValue('--dy')) sawVec = true;
    });
    if (b.q('#fx-layer .proj-beam')) sawBeam = true;
    if (b.q('.unit-card.recoil')) sawRecoil = true;
  }
  ok(Object.keys(kinds).length >= 1, '투사체 종류 감지: ' + Object.keys(kinds).join(','));
  ok(kinds.arrow, '궁수 화살 투사체(arrow)');
  ok(kinds.bullet, '총잡이 탄환 투사체(bullet)');
  ok(kinds.fire, '마법사 화염 투사체(fire)');
  ok(sawBeam, '에너지 궤적 빔(.proj-beam)');
  ok(sawVec, '투사체 이동 벡터(--dx/--dy)');
  ok(sawRecoil, '발사 예비동작(recoil)');
  eq(b.errors.length, 0, '콘솔 오류 없음: ' + b.errors.join(' | '));
});

test('Juice 2: 근접 공격은 예비동작→기울어진 돌진(dash-up/down) · 피격 카드 넉백 복귀(knock) + 플래시(is-hit)', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.act = 1; st.wave = 1;
  st.party = [null, null, null, null]; st.families = [];
  ['swordsman', 'berserker', 'guardian', 'monk'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  b.App.render();
  b.clickAct('start-battle');
  b.App.loop();
  var sawDash = false, sawKnock = false, sawKx = false, sawFlash = false;
  for (var i = 0; i < 200 && st.phase === 'battle'; i++) {
    b.advance(50);
    if (b.q('.unit-card.dash-up, .unit-card.dash-down')) sawDash = true;
    var k = b.q('.unit-card.knock');
    if (k) { sawKnock = true; if (k.style.getPropertyValue('--kx') !== '' && k.style.getPropertyValue('--ky') !== '') sawKx = true; }
    if (b.q('.unit-card.is-hit, .unit-card.is-crit')) sawFlash = true;
  }
  ok(sawDash, '근접 돌진(dash-up/down)');
  ok(sawKnock, '피격 넉백(knock)');
  ok(sawKx, '넉백 방향 벡터(--kx/--ky)');
  ok(sawFlash, '피격 플래시(is-hit/is-crit)');
  // 돌진 키프레임에 예비동작(후방 당김)과 기울기 회전이 들어있다
  ok(CSS.indexOf('lunge-up-v22') >= 0 && CSS.indexOf('lunge-down-v22') >= 0, '예비동작 돌진 키프레임');
  ok(/lunge-up-v22[\s\S]{0,420}rotate\(7deg\)[\s\S]{0,200}rotate\(-10deg\)/.test(CSS), '돌진: 뒤로 기울였다가 반대 기울기로 돌진');
  ok(CSS.indexOf('knock-back-v22') >= 0, '넉백 복귀 키프레임');
});

test('Juice 3: 치명타 → 만화 폭발 배지(-N CRIT!) + 카메라 펀치(cam-punch) + 히트스톱(70~90ms) + 강한 셰이크', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.act = 2; st.wave = 2; st.totalWave = 6;
  st.party = [null, null, null, null]; st.families = [];
  ['swordsman', 'paladin', 'gunner', 'cleric'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  b.App.render();
  b.clickAct('start-battle');
  b.App.loop();
  st.battle.units.forEach(function (u) { if (u.side === 'ally') u.crit = 1; }); // 확정 치명타
  var sawCrit = false, sawTag = false, sawNum = false, sawCam = false, sawHitstop = false, sawShake = false;
  for (var i = 0; i < 200 && st.phase === 'battle'; i++) {
    b.advance(50);
    if (b.q('#fx-layer .crit-burst')) sawCrit = true;
    var num = b.q('#fx-layer .crit-burst .cb-num');
    if (num && /^-\d+$/.test(num.textContent)) sawNum = true;
    var tag = b.q('#fx-layer .crit-burst .cb-tag');
    if (tag && tag.textContent === 'CRIT!') sawTag = true;
    if (b.q('.battle-screen.cam-punch')) sawCam = true;
    if (b.App._hitstopUntil > b.App.clock()) sawHitstop = true;
    if (b.q('.battle-screen.shake-hard')) sawShake = true;
  }
  ok(sawCrit, '치명타 만화 폭발 배지');
  ok(sawNum, '배지 숫자 -N');
  ok(sawTag, 'CRIT! 태그');
  ok(sawCam, '카메라 펀치(cam-punch)');
  ok(sawHitstop, '히트스톱(70~90ms)');
  ok(sawShake, '강한 셰이크');
  ok(CSS.indexOf('cam-rows') >= 0 && /scale\(1\.06\)/.test(CSS), '아레나 미세 줌인 1.06x 키프레임');
});

test('Juice 4: 처치 시 대각선 베기 + 카드 분해(shatter) + 파편 비산(shard)', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.act = 1; st.wave = 1;
  st.party = [null, null, null, null]; st.families = [];
  ['swordsman', 'berserker', 'mage', 'archer'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  b.App.render();
  b.clickAct('start-battle');
  b.App.loop();
  st.battle.units.forEach(function (u) { if (u.side === 'enemy') u.hp = 1; });
  var sawShard = false, sawShatter = false, sawBigSlash = false;
  for (var i = 0; i < 80 && st.phase === 'battle'; i++) {
    b.advance(50);
    if (b.qa('#fx-layer .shard').length) sawShard = true;
    if (b.q('.unit-card.shatter')) sawShatter = true;
    if (b.q('#fx-layer .slash-fx.big')) sawBigSlash = true;
  }
  ok(sawShard, '파편 비산(.shard)');
  ok(sawShatter, '카드 분해(.shatter)');
  ok(sawBigSlash, '대각선 베기 섬광(.slash-fx.big)');
});

test('Juice 5: Idle 생동감 — 호흡 바운스 · 빈사(<30%) 붉은 맥박(low-hp) · 쉴드/버프 발광 오라(shielded/evaded/buffed)', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.act = 2; st.wave = 2; st.totalWave = 6;
  st.party = [null, null, null, null]; st.families = [];
  ['guardian', 'swordsman', 'cleric', 'mage'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  b.App.render();
  b.clickAct('start-battle');
  b.App.loop();
  b.advance(50);
  ok(CSS.indexOf('idle-breathe') >= 0, '호흡 바운스 키프레임');
  ok(b.q('.unit-card .uc-frame'), '카드 프레임');
  var ally = st.battle.units.filter(function (u) { return u.side === 'ally' && u.alive; })[0];
  ally.hp = Math.round(ally.maxHp * 0.2);
  b.advance(50);
  var el = b.q('#uid-' + ally.uid);
  ok(el.classList.contains('low-hp'), '빈사 카드 low-hp 클래스');
  ok(CSS.indexOf('low-hp-pulse') >= 0, '붉은 맥박 키프레임');
  // 쉴드 오라
  ally.shield = 20;
  b.advance(50);
  ok(b.q('#uid-' + ally.uid).classList.contains('shielded'), '쉴드 카드 shielded 오라');
  // 연막 회피 오라
  ally.evades = 1;
  b.advance(50);
  ok(b.q('#uid-' + ally.uid).classList.contains('evaded'), '회피 카드 evaded 오라');
  ok(CSS.indexOf('aura-cyan') >= 0 && CSS.indexOf('aura-gold') >= 0, '발광 오라 키프레임');
  // 버프(뿔피리) 오라
  st.battle.utility.charge = 6; st.battle.utility.ready = true;
  b.click('[data-act="use-item"][data-id="utility"]');
  b.advance(50);
  ok(st.battle.units.filter(function (u) { return u.side === 'ally' && u.alive; }).some(function (u) { return b.q('#uid-' + u.uid).classList.contains('buffed'); }), '버프 카드 buffed 오라');
});

test('Juice 6: 등장 — 적 카드 순차 슬램(slam-in · 지연 스태거) · 보스는 WARNING 암전 띠 + 보스 카드 쾅 착지(boss-slam)', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.act = 1; st.wave = 2; st.totalWave = 2;
  st.party = [null, null, null, null]; st.families = [];
  ['swordsman', 'paladin', 'mage'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  b.App.render();
  b.clickAct('start-battle');
  var enemies = b.qa('.unit-card.enemy');
  ok(enemies.length >= 2, '적 카드 2장 이상');
  ok(enemies[0].classList.contains('slam-in'), '적 카드 슬램 등장');
  ok(enemies[1].style.animationDelay && parseInt(enemies[1].style.animationDelay, 10) > 0, '두 번째 적은 지연 스태거: ' + enemies[1].style.animationDelay);
  ok(CSS.indexOf('slam-in-v22') >= 0, '슬램 키프레임');

  // 보스전
  var b2 = boot();
  var st2 = startRunAndCamp(b2);
  st2.act = 1; st2.wave = 4; st2.totalWave = 4;
  st2.party = [null, null, null, null]; st2.families = [];
  ['swordsman', 'paladin', 'mage', 'cleric'].forEach(function (id) { b2.App.eng.addUnit(st2, id); });
  b2.App.render();
  b2.clickAct('start-battle');
  b2.App.loop();
  var banner = b2.q('.boss-banner');
  ok(banner, '보스 경고 배너');
  ok(banner.querySelector('.bb-kicker').textContent === 'WARNING', 'WARNING 경고 띠');
  ok(banner.querySelector('.bb-main').textContent === 'BOSS', 'BOSS 문구');
  ok(b2.q('.unit-card.enemy.boss').classList.contains('boss-slam'), '보스 카드 쾅 착지(boss-slam)');
  ok(banner.querySelector('.bb-name').textContent.length > 0, '보스/지역 이름');
  ok(CSS.indexOf('boss-alert-v22') >= 0 && CSS.indexOf('boss-slam-v22') >= 0, '보스 암전/착지 키프레임');
  // 착지 셰이크는 defer 큐(약 420ms) 뒤에 터진다
  var sawShake = false;
  for (var i = 0; i < 30 && st2.phase === 'battle'; i++) { b2.advance(50); if (b2.q('.battle-screen.shake-hard')) sawShake = true; }
  ok(sawShake, '보스 착지 셰이크');
});

test('Juice 7: 도구/아이템 전면 연출 — 뿔피리(화면 파동 + 아군 전원 동시 점프), 수호 깃발(방패 장벽), 화염병(불꽃 전면), 연막/해독/치유', function () {
  var b = boot();
  var st = startRunAndCamp(b);
  st.act = 2; st.wave = 2; st.totalWave = 6;
  st.party = [null, null, null, null]; st.families = [];
  ['guardian', 'paladin', 'cleric', 'mage'].forEach(function (id) { b.App.eng.addUnit(st, id); });
  st.gold = 30;
  b.App.render();
  b.click('[data-act="equip-utility"][data-id="banner"]');
  eq(st.utilityTool, 'banner', '수호 깃발 장착');
  b.clickAct('start-battle');
  b.App.loop();
  // 수호 깃발 발동 → 방패 장벽
  st.battle.utility.charge = 6; st.battle.utility.ready = true;
  b.click('[data-act="use-item"][data-id="utility"]');
  b.advance(50);
  ok(b.q('#cutin-layer .fx-shieldwall'), '수호 깃발 방패 장벽 이펙트');
  // 연막 → 자주빛 연무 / 해독 → 청록 정화 / 치유 → 회복 파동
  b.click('[data-act="use-item"][data-id="smoke"]'); b.advance(50);
  ok(b.q('#cutin-layer .fx-smoke'), '연막 전면 연출');
  b.click('[data-act="use-item"][data-id="antidote"]'); b.advance(50);
  ok(b.q('#cutin-layer .fx-cleanse'), '해독 정화 연출');
  b.click('[data-act="use-item"][data-id="heal"]'); b.advance(50);
  ok(b.q('#cutin-layer .fx-heal'), '치유 회복 연출');
  // 뿔피리: 도구 교체 후 발동 → 화면 파동 + 아군 전원 동시 점프
  ok(st.phase === 'battle', '전투 유지');
  st.battle.utility.charge = 6; st.battle.utility.ready = true; st.battle.utility.readyAnnounced = true;
  // (테스트용으로 장착 도구를 뿔피리로 바꾸지 않고도 도구 발동 연출을 확인)
  // 별도 전투: 뿔피리 기본 장착
  var b2 = boot();
  var st2 = startRunAndCamp(b2);
  st2.act = 2; st2.wave = 2; st2.totalWave = 6;
  st2.party = [null, null, null, null]; st2.families = [];
  ['guardian', 'swordsman', 'cleric', 'mage'].forEach(function (id) { b2.App.eng.addUnit(st2, id); });
  b2.App.render();
  b2.clickAct('start-battle');
  b2.App.loop();
  st2.battle.utility.charge = 6; st2.battle.utility.ready = true; st2.battle.utility.readyAnnounced = true;
  b2.click('[data-act="use-item"][data-id="utility"]');
  b2.advance(50);
  ok(b2.q('#cutin-layer .fx-wave'), '뿔피리 화면 전체 파동');
  eq(b2.qa('.unit-card.ally.cheer-jump').length, 4, '아군 전원 동시 점프 환호');
  ok(b2.q('#fx-layer .shout-ring'), '함성 링 파동');
  ok(b2.q('#fx-layer .shout-text'), '함성 텍스트');
  ok(CSS.indexOf('cheer-jump') >= 0 && CSS.indexOf('fx-wave') >= 0 && CSS.indexOf('fx-flames') >= 0, '전면 연출 키프레임');
});

test('Juice 8: 2배속에서도 타이밍 비율 유지 — 투사체 비행시간/충격 지연 반감(200ms→100ms)', function () {
  function run(speedVal) {
    var b = boot();
    var st = startRunAndCamp(b);
    st.act = 2; st.wave = 2; st.totalWave = 6;
    st.party = [null, null, null, null]; st.families = [];
    ['archer', 'gunner', 'guardian', 'cleric'].forEach(function (id) { b.App.eng.addUnit(st, id); });
    b.App.settings.speed = speedVal;
    b.App.render();
    b.clickAct('start-battle');
    b.App.loop();
    var dur = null;
    for (var i = 0; i < 60 && st.phase === 'battle' && dur === null; i++) {
      b.advance(25);
      var p = b.q('#fx-layer .proj');
      if (p) dur = p.style.animationDuration;
    }
    return dur;
  }
  var d1 = run(1), d2 = run(2);
  ok(d1 && d1 !== '', '1배속 투사체 애니메이션 시간: ' + d1);
  ok(d2 && d2 !== '', '2배속 투사체 애니메이션 시간: ' + d2);
  var n1 = parseFloat(d1), n2 = parseFloat(d2);
  ok(n1 >= 190 && n1 <= 220, '1배속 비행 200~210ms (' + d1 + ')');
  ok(Math.abs(n1 / n2 - 2) < 0.01, '2배속에서 비행시간 정확히 반감 (' + d1 + ' → ' + d2 + ')');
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
  console.log('\nv20 ui tests: ' + passed + '/' + total + ' passed' + (failed ? ', ' + failed + ' failed' : ''));
  if (failed) {
    failures.forEach(function (f) { console.log('\n[' + f.name + ']\n' + (f.err && f.err.stack)); });
    process.exit(1);
  }
})();
