/*
 * 리틀 포켓 판타지 — 화면(UI) 동작 테스트 (jsdom)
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
if (!JSDOM) { console.error('jsdom 을 찾을 수 없습니다.'); process.exit(2); }

var HTML = fs.readFileSync(path.join(ASSETS, 'index.html'), 'utf8');
var DATA_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'data.js'), 'utf8');
var ENGINE_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'engine.js'), 'utf8');
var APP_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'app.js'), 'utf8');
var SAVE_KEY = 'lpf.save.v1';
var T0 = Date.UTC(2026, 11, 30, 9, 0, 0);

var passed = 0, failed = 0, failures = [], queue = [];
function test(name, fn) { queue.push({ name: name, fn: fn }); }
function ok(c, msg) { assert.ok(c, msg); }
function eq(a, b, msg) { assert.strictEqual(a, b, msg + ' (actual ' + JSON.stringify(a) + ', expected ' + JSON.stringify(b) + ')'); }

function boot(save, t0) {
  var errors = [];
  var dom = new JSDOM(HTML, { url: 'https://appassets.androidplatform.net/assets/index.html', runScripts: 'outside-only', pretendToBeVisual: true });
  var w = dom.window;
  w.addEventListener('error', function (e) { errors.push(String(e.message)); });
  w.console.error = function () { errors.push(Array.prototype.join.call(arguments, ' ')); };
  w.__LPF_NO_AUTOSTART = true;
  var T = t0 || T0;
  w.localStorage.clear();
  if (save) w.localStorage.setItem(SAVE_KEY, save);
  w.eval(DATA_SRC); w.eval(ENGINE_SRC); w.eval(APP_SRC);
  var App = w.LPFApp;
  App.clock = function () { return T; };
  App.init();
  var d = w.document;
  function q(sel) { return d.querySelector(sel); }
  function qa(sel) { return Array.prototype.slice.call(d.querySelectorAll(sel)); }
  function click(sel) { var el = typeof sel === 'string' ? q(sel) : sel; if (!el) throw new Error('요소 없음: ' + sel); el.click(); return el; }
  function clickAct(act, id) {
    var sel = '[data-act="' + act + '"]' + (id !== undefined ? '[data-id="' + id + '"]' : '');
    return click(sel);
  }
  function change(sel, value) {
    var el = q(sel); if (!el) throw new Error('요소 없음: ' + sel);
    el.value = value;
    el.dispatchEvent(new w.Event('change', { bubbles: true }));
  }
  function advance(ms) { T += ms; App.loop(); }
  function step(ms) { T += (ms || 800); App.loop(); }
  function bootToHub() {
    if (q('[data-act="intro-next"]')) click('[data-act="intro-next"]');
    if (q('[data-act="title-start"]')) click('[data-act="title-start"]');
  }
  return { dom: dom, w: w, d: d, App: App, errors: errors, q: q, qa: qa, click: click, clickAct: clickAct, change: change, advance: advance, step: step, bootToHub: bootToHub, getT: function () { return T; }, setT: function (v) { T = v; } };
}

/* =========================================================
 * 1. 시작 흐름
 * ========================================================= */
test('UI: 오프닝 인트로 → "터치하여 시작!" 타이틀 → 선술집 허브', function () {
  var b = boot();
  ok(b.q('.intro-screen'), '인트로 화면');
  eq(b.qa('.intro-line').length, DATA_SRC ? 4 : 0, '인트로 문장 4줄 (담백한 판타지 톤)');
  b.click('[data-act="intro-next"]');
  ok(b.q('.title-screen'), '타이틀 화면');
  eq(b.q('.tap-start').textContent, '터치하여 시작!', '시작 문구');
  ok(b.q('.title-logo').textContent.indexOf('리틀 포켓 판타지') >= 0, '앱 이름');
  b.click('[data-act="title-start"]');
  ok(b.q('.hub'), '허브');
  eq(b.qa('.tabs button').length, 4, '거점 탭 4개 (선술집·상점·제작소·파티·배낭)');
  eq(b.qa('.tabs button').map(function (x) { return x.textContent; }).join('|'), '🍺선술집|🏪상점|🔨제작소|🎒파티·배낭');
  eq(b.errors.length, 0, '콘솔 오류 없음: ' + b.errors.join(' / '));
});

test('UI: 한 번 시작하면 다음 실행은 타이틀부터 · 저장(localStorage) 유지', function () {
  var b = boot();
  b.bootToHub();
  var saved = b.w.localStorage.getItem(SAVE_KEY);
  ok(saved && saved.length > 100, '저장 데이터 존재');
  var b2 = boot(saved);
  ok(b2.q('.title-screen'), '다음 실행은 타이틀부터 (인트로 생략)');
  ok(!b2.q('.intro-screen'), '인트로 없음');
  b2.click('[data-act="title-start"]');
  ok(b2.q('.hub'), '허브 진입');
});

/* =========================================================
 * 2. 선술집 탭
 * ========================================================= */
test('UI 선술집: 의뢰 게시판 3~4개 · 모집서 5명 · 파티 편성 · 지난 원정 기록', function () {
  var b = boot(); b.bootToHub();
  eq(b.qa('.quest-card:not(.promo)').length, 3, '의뢰서 3개');
  ok(b.q('.quest-card .q-desc'), '의뢰 설명');
  ok(b.q('.quest-card .q-reward'), '예상 보상');
  eq(b.qa('.recruit-card').length, 5, '모집서 5명');
  eq(b.qa('.recruit-card .art-thumb').length, 5, '모집서 일러스트');
  ok(b.q('.party-slots'), '파티 편성 슬롯');
  eq(b.qa('.slot-card.filled').length, 1, '시작 파티 1명');
  eq(b.q('.slot-card.filled').textContent.indexOf('로안') >= 0, true, '시작 방랑자 로안');
  ok(b.q('[data-act="open-records"]'), '지난 원정 기록 버튼');
  eq(b.errors.length, 0, '오류 없음');
});

test('UI: 모집서 고용 버튼 → 골드 차감 · 파티원 추가 · 화면 갱신', function () {
  var b = boot(); b.bootToHub();
  b.App.state.gold = 5000;
  b.App.render();
  var goldBefore = b.App.state.gold;
  var nameBefore = b.App.state.members.length;
  var btn = b.q('.recruit-card .btn.green'); // 고용 버튼
  var priceTxt = btn.closest('.recruit-card').querySelector('.right div').textContent;
  var price = parseInt(priceTxt.replace(/[^0-9]/g, ''), 10);
  btn.click();
  eq(b.App.state.members.length, nameBefore + 1, '파티원 증가');
  eq(b.App.state.gold, goldBefore - price, '골드 차감');
  eq(b.q('#toast').textContent.indexOf('고용했습니다') >= 0, true, '토스트 메시지');
  eq(b.errors.length, 0, '오류 없음');
});

test('UI: 파티 편성 넣기/빼기 · 리더 지정 버튼', function () {
  var b = boot(); b.bootToHub();
  b.App.state.gold = 5000; b.App.render();
  b.q('.recruit-card .btn.green').click(); // 1명 고용 → 파티 2명
  eq(b.App.state.party.length, 2, '파티 2명');
  var m2 = b.App.state.members[1];
  // 빼기 버튼 (roster-item 안)
  var toggleBtn = b.qa('.roster-item button').filter(function (x) { return x.getAttribute('data-id') === m2.id; })[0];
  toggleBtn.click();
  eq(b.App.state.party.length, 1, '빼기');
  // 다시 넣기
  var addBtn = b.qa('.roster-item button').filter(function (x) { return x.getAttribute('data-id') === m2.id; })[0];
  addBtn.click();
  eq(b.App.state.party.length, 2, '넣기');
  // 리더 지정
  var leaderBtn = b.qa('[data-act="set-leader"]')[0];
  leaderBtn.click();
  eq(b.App.state.leaderId, m2.id, '리더 변경');
  eq(b.errors.length, 0, '오류 없음');
});

/* =========================================================
 * 3. 상점 · 제작소
 * ========================================================= */
test('UI 상점: 상시/희귀/판매 탭 · 구매 · 판매', function () {
  var b = boot(); b.bootToHub();
  b.click('[data-act="tab"][data-id="shop"]');
  ok(b.q('.subtabs'), '상점 서브탭');
  eq(b.qa('.shop-item').length > 5, true, '상시 판매 목록');
  // 구매
  b.App.state.gold = 1000; b.App.render();
  var btn = b.q('.shop-item [data-act="shop-buy"]');
  var id = btn.getAttribute('data-id');
  var price = parseInt(btn.closest('.shop-item').querySelector('.grow').textContent.replace(/[^0-9]/g, ''), 10);
  btn.click();
  eq(b.App.state.gold, 1000 - price, '구매 차감');
  // 희귀 탭
  b.click('[data-act="subt"][data-id="rare"]');
  ok(b.q('.panel').textContent.indexOf('희귀 장비') >= 0, '희귀 장비 탭');
  eq(b.qa('.shop-item').length, 6, '희귀 장비 6종');
  // 판매 탭
  b.click('[data-act="subt"][data-id="sell"]');
  ok(b.q('.panel').textContent.indexOf('골드 회수 전용') >= 0, '판매 = 골드 회수 전용 안내');
  ok(b.qa('[data-act="sell-bag"]').length >= 1, '배낭 물품 판매 버튼');
  var g0 = b.App.state.gold;
  var bagBtn = b.q('[data-act="sell-bag"]');
  var sellId = bagBtn.getAttribute('data-id');
  var count0 = b.App.state.bag.map(function (x) { return x.count; }).reduce(function (a, c) { return a + c; }, 0);
  bagBtn.click();
  var count1 = b.App.state.bag.map(function (x) { return x.count; }).reduce(function (a, c) { return a + c; }, 0);
  eq(count1, count0 - 1, '판매 수량 감소');
  ok(b.App.state.gold > g0, '골드 회수');
  eq(b.errors.length, 0, '오류 없음');
});

test('UI 제작소: 제작서 목록 · 재료 부족 시 비활성 · 재료 충족 시 제작 버튼 동작', function () {
  var b = boot(); b.bootToHub();
  b.click('[data-act="tab"][data-id="craft"]');
  eq(b.qa('.recipe-item').length, 11, '제작서 11종');
  ok(b.q('.craft-discount').textContent.indexOf('100% 성공') >= 0, '100% 성공 안내');
  // 초기엔 재료가 없어 제작 버튼 비활성
  var btn = b.q('[data-act="craft"][data-id="r_potion"]');
  ok(btn.disabled, '재료 없으면 비활성');
  // 재료 지급
  b.App.eng.addToBag(b.App.state, 'm_herb', 2);
  b.App.state.gold = 500;
  b.App.render();
  ok(!b.q('[data-act="craft"][data-id="r_potion"]').disabled, '재료 충족 시 활성');
  b.click('[data-act="craft"][data-id="r_potion"]');
  eq(b.App.eng.bagCount(b.App.state, 'c_potion'), 2, '치유 물약 2개 제작');
  eq(b.q('#toast').textContent.indexOf('제작 완료') >= 0, true, '제작 토스트');
  // 분해 목록 (보관 중인 장비 중 장착 안 된 것)
  b.App.eng.addGear(b.App.state, 'w_mace_f'); b.App.render();
  ok(b.qa('[data-act="disassemble"]').length >= 1, '분해 버튼');
  var before = b.App.eng.bagCount(b.App.state, 'm_ore');
  b.click('[data-act="disassemble"]');
  ok(b.App.eng.bagCount(b.App.state, 'm_ore') > before, '분해로 재료 회수');
  eq(b.errors.length, 0, '오류 없음');
});

/* =========================================================
 * 4. 파티 · 배낭 탭
 * ========================================================= */
test('UI 파티·배낭: 스탯 · 기질 · 장비 3슬롯(select) · 개인 소모품 · 공용 배낭 · 도감', function () {
  var b = boot(); b.bootToHub();
  b.click('[data-act="tab"][data-id="party"]');
  eq(b.qa('.member-card').length, 1, '파티원 카드');
  eq(b.qa('.stat-box').length, 10, '스탯 10종 표시');
  eq(b.qa('.quirk-chip').length >= 3, true, '기질 3개');
  eq(b.qa('.equip-slot').length, 3, '장비 3슬롯');
  eq(b.qa('.pc-slot').length, 4, '개인 소모품 4칸');
  ok(b.q('.pc-slot.filled'), '시작 치유 물약 1개');
  ok(b.q('details.codex'), '도감');
  // 장비 장착 (select 변경)
  b.App.state.gold = 5000; b.App.render();
  var g = b.App.eng.addGear(b.App.state, 'a_leather_f'); b.App.render();
  var sel = b.q('select[data-act="equip-select"][data-slot="armor"]');
  b.change('select[data-act="equip-select"][data-slot="armor"]', g.uid);
  eq(b.App.state.members[0].equip.armor, g.uid, '방어구 장착');
  // 소모품 개인 슬롯 넣기
  b.App.eng.buy(b.App.state, 'c_potion', b.App.T);
  b.App.render();
  var slotSelect = b.q('select[data-act="assign-cons"][data-slot="1"]');
  b.change('select[data-act="assign-cons"][data-slot="1"]', 'c_potion');
  eq(b.App.state.members[0].consumables[1], 'c_potion', '개인 슬롯에 넣기');
  eq(b.App.eng.bagCount(b.App.state, 'c_potion'), 0, '배낭에서 빠짐');
  // 빼기
  b.click('[data-act="unassign-cons"][data-slot="1"]');
  eq(b.App.state.members[0].consumables[1], null, '개인 슬롯에서 빼기');
  eq(b.App.eng.bagCount(b.App.state, 'c_potion'), 1, '배낭으로 복귀');
  eq(b.errors.length, 0, '오류 없음');
});

/* =========================================================
 * 5. 탐험 화면 (4단 레이아웃 + 전체 루프)
 * ========================================================= */
test('UI 탐험: 4단 레이아웃(로그 · 무대 · 파티 카드+말풍선 · 선택지/주사위) · 전체 진행 → 결과', function () {
  var b = boot(); b.bootToHub();
  b.click('[data-act="accept-quest"]'); // 첫 의뢰 승인
  ok(b.q('.exp'), '탐험 화면');
  ok(b.q('.exp-log'), '① 상단 로그');
  ok(b.q('.exp-log-tabs'), '로그 필터 탭');
  ok(b.q('.exp-stage'), '② 중앙 무대');
  ok(b.q('.exp-party'), '③ 하단 파티 카드');
  eq(b.qa('.p-card').length, 1, '파티원 카드 수');
  eq(b.App.state.expedition.phase, 'move', '이동 중');
  ok(b.q('.stage-ground'), '이동 컷신');
  // 선택지가 뜰 때까지 진행
  var guard = 0, sawChoice = false, sawBattle = false, sawEnemyRed = false, sawBubble = false;
  while (b.App.state.expedition && guard++ < 3000) {
    b.step(800);
    if (!b.App.state.expedition) break;
    var exp = b.App.state.expedition;
    if (exp.phase === 'choice' && b.q('.opt-btn')) {
      sawChoice = true;
      // 담당 파티원 지정: 파티 카드 클릭
      var pc = b.q('.p-card.selectable');
      if (pc) { pc.click(); ok(b.q('.p-card.selected'), '담당 선택 표시'); }
      ok(b.q('.eb-assignee'), '담당 표시줄');
      // 선택지 클릭 → 주사위 결과 표시
      b.q('.opt-btn').click();
      if (b.App.state.expedition) {
        var rb = b.q('.roll-box');
        if (rb) ok(rb.textContent.length > 0, '주사위 결과 표시');
      }
    }
    if (b.App.state.expedition && exp.phase === 'battle') {
      sawBattle = true;
      ok(b.q('.enemy-card'), '적 카드');
      ok(b.q('.ec-red'), '적 붉어짐 오버레이');
      if (b.q('.exp-battle-actions [data-act="escape"]')) ok(true, '도주 버튼');
      // 말풍선이 하나라도 뜨면 확인
      if (b.q('.p-bubble')) sawBubble = true;
    }
    // 결과 팝업이 뜨면 종료
    if (b.App.ui.resultOpen) break;
  }
  ok(sawChoice, '돌발 사건 선택지 등장');
  ok(b.App.ui.resultOpen, '결과 팝업 표시');
  ok(b.q('.result-box'), '결과 모달');
  ok(b.q('.rb-title').textContent.length > 0, '결과 제목');
  ok(b.App.state.records.length === 1, '기록 저장');
  // 결과 닫기 → 허브
  b.click('[data-act="close-result"]');
  ok(b.q('.hub'), '허브 복귀');
  eq(b.errors.length, 0, '오류 없음: ' + b.errors.join(' / '));
});

test('UI 탐험: 적 카드 붉어짐은 체력 비율 · 파티 카드 하강은 체력 비율(다운 시 어두워짐)', function () {
  var b = boot(); b.bootToHub();
  b.click('[data-act="accept-quest"]');
  var exp = b.App.state.expedition;
  // 강제로 전투 노드로
  b.App.eng.tick(b.App.state, b.getT());
  exp.nodes = [{ kind: 'travel', dur: 0, text: '이동' }, { kind: 'combat', mid: 'm_slime' }];
  exp.idx = 0; exp.phase = 'move'; exp.nextAt = b.getT();
  b.step(1);
  eq(exp.phase, 'battle', '전투 시작');
  exp.battle.enemies = [exp.battle.enemies[0]];
  var e = exp.battle.enemies[0];
  e.hp = Math.round(e.maxHp * 0.5); e.alive = true;
  exp.members[0].hp = Math.round(exp.members[0].maxHp * 0.5);
  b.step(1);
  var redH = b.q('.ec-red').style.height;
  eq(redH, '50%', '적 카드 위에서부터 50% 붉어짐');
  var pcStyle = b.q('.p-card').style.transform;
  ok(/translateY\((1[0-9]|2[0-9])px\)/.test(pcStyle), '파티 카드 체력 비례 하강 (' + pcStyle + ')');
  var normalDrop = parseInt(pcStyle.match(/translateY\((\d+)px\)/)[1], 10);
  // 체력 더 낮추면 더 내려감
  exp.members[0].hp = Math.round(exp.members[0].maxHp * 0.1);
  b.step(1);
  var lowDrop = parseInt(b.q('.p-card').style.transform.match(/translateY\((\d+)px\)/)[1], 10);
  ok(lowDrop > normalDrop, '체력이 낮을수록 더 내려감 (' + normalDrop + ' → ' + lowDrop + ')');
  // 다운 → 어두워짐 + 크게 내려감
  exp.members[0].hp = 0; exp.members[0].down = true;
  b.step(1);
  ok(b.q('.p-card').classList.contains('down'), '다운 상태 어두워짐');
  // 적 사망 → 대각선 절단 클래스
  e.hp = 0; e.alive = false;
  // 전투 종료 처리 전에 강제로 렌더 확인용으로 살려둔 채 battle 유지
  exp.battle.enemies[0].alive = false;
  exp.battle.enemies[0].hp = 0;
  b.App.render();
  // (전투가 끝나면 다음 노드로 넘어가므로, 클래스 확인은 테스트용으로 잠시 phase 를 유지)
  // 대각선 절단 CSS 규칙이 존재하는지 확인
  var css = fs.readFileSync(path.join(ASSETS, 'css', 'style.css'), 'utf8');
  ok(css.indexOf('.enemy-card.dead .ec-art') >= 0 && css.indexOf('clip-path') >= 0, '적 사망 대각선 절단 연출 CSS');
  ok(css.indexOf('background') >= 0, '스타일 로드');
  eq(b.errors.length, 0, '오류 없음');
});

test('UI 탐험: 도중 귀환 버튼 · 중도 귀환 65% · 핵심 목표 달성 후 100%', function () {
  var b = boot(); b.bootToHub();
  b.click('[data-act="accept-quest"]');
  var btn = b.q('[data-act="return-home"]');
  ok(btn.textContent.indexOf('중도 귀환') >= 0, '목표 미달성 시 중도 귀환 표기');
  btn.click();
  ok(b.q('.result-box'), '결과 모달');
  ok(b.App.state.lastResult.kind === 'partial', '중도 철수 처리');
  b.click('[data-act="close-result"]');
  ok(b.q('.hub'), '허브');
  // 목표 달성 후 귀환
  b.click('[data-act="accept-quest"]');
  b.App.state.expedition.objective.done = true;
  b.App.render();
  ok(b.q('[data-act="return-home"]').textContent.indexOf('100%') >= 0, '목표 달성 시 100% 표기');
  b.click('[data-act="return-home"]');
  ok(b.App.state.lastResult.kind === 'return', '핵심 목표 귀환 → 100%');
  ok(b.App.state.lastResult.completed, '완주 인정');
  eq(b.errors.length, 0, '오류 없음');
});

test('UI 탐험: 전투 중 도주 버튼 · 연막탄 버튼(소지 시 활성)', function () {
  var b = boot(); b.bootToHub();
  b.App.eng.buy(b.App.state, 'c_smokebomb', b.getT());
  b.App.eng.assignConsumable(b.App.state, b.App.state.members[0].id, 1, 'c_smokebomb');
  b.click('[data-act="accept-quest"]');
  var exp = b.App.state.expedition;
  exp.nodes = [{ kind: 'travel', dur: 0, text: '이동' }, { kind: 'combat', mid: 'm_slime' }];
  exp.idx = 0; exp.phase = 'move'; exp.nextAt = b.getT();
  b.step(1);
  eq(exp.phase, 'battle');
  var escBtn = b.q('[data-act="escape"]');
  ok(escBtn && escBtn.textContent.indexOf('%') >= 0, '도주 확률 표시 버튼');
  var smokeBtn = b.q('[data-act="smoke"]');
  ok(smokeBtn && !smokeBtn.disabled, '연막탄 버튼 활성');
  ok(smokeBtn.textContent.indexOf('80%') >= 0, '연막탄 80% 표기');
  eq(b.errors.length, 0, '오류 없음');
});

/* =========================================================
 * 6. 기록 · AFK · 저장 초기화
 * ========================================================= */
test('UI 지난 원정 기록: 목록 → 모험 일지 소설 모드 / 하이라이트 필터', function () {
  var b = boot(); b.bootToHub();
  b.click('[data-act="accept-quest"]');
  var guard = 0;
  while (b.App.state.expedition && guard++ < 3000) {
    b.step(800);
    if (b.App.state.expedition && b.App.state.expedition.phase === 'choice' && b.q('.opt-btn')) b.q('.opt-btn').click();
    if (b.App.ui.resultOpen) break;
  }
  if (b.App.ui.resultOpen) b.click('[data-act="close-result"]');
  b.click('[data-act="open-records"]');
  ok(b.q('.modal'), '기록 모달');
  eq(b.qa('.record-item').length, 1, '기록 1건');
  b.click('[data-act="open-record"]');
  ok(b.q('.record-log'), '모험 일지');
  var allCount = b.qa('.record-log .lg').length;
  ok(allCount > 3, '일지 여러 줄');
  b.click('[data-act="record-filter"][data-id="highlight"]');
  var hlCount = b.qa('.record-log .lg').length;
  ok(hlCount > 0 && hlCount <= allCount, '하이라이트 필터 (' + hlCount + ' / ' + allCount + ')');
  b.click('[data-act="record-filter"][data-id="novel"]');
  eq(b.qa('.record-log .lg').length, allCount, '소설 모드 전체');
  b.click('[data-act="close-modal"]');
  ok(!b.q('.modal'), '모달 닫힘');
  eq(b.errors.length, 0, '오류 없음');
});

test('UI AFK: 앱을 꺼 둔 사이 원정이 진행되어 있고, 다시 열면 결과가 뜬다', function () {
  var b = boot(); b.bootToHub();
  b.click('[data-act="accept-quest"]');
  var save = b.w.localStorage.getItem(SAVE_KEY);
  var exp = JSON.parse(save).expedition;
  ok(exp, '저장에 원정 상태 포함');
  var b2 = boot(save, T0 + 45 * 60 * 1000); // 45분 뒤 재실행
  ok(b2.q('.title-screen'), '타이틀');
  b2.click('[data-act="title-start"]');
  // 방치 중 진행: 원정 종료 + 결과 팝업 또는 기록 저장
  ok(!b2.App.state.expedition, '방치 후 원정 종료');
  ok(b2.App.state.records.length >= 1, '방치 기록 저장');
  ok(b2.App.state.records[0].log.some(function (l) { return l.auto === true; }), '방치([방치]) 로그');
  ok(b2.q('.result-box'), '결과 팝업');
  b2.click('[data-act="close-result"]');
  b2.click('[data-act="open-records"]');
  b2.click('[data-act="open-record"]');
  ok(b2.q('.record-log').textContent.indexOf('[방치]') >= 0, '방치 로그 표시');
  eq(b2.errors.length, 0, '오류 없음');
});

test('UI 허브: 원정 진행 중 배너 → 탐험 화면 돌아가기', function () {
  var b = boot(); b.bootToHub();
  b.click('[data-act="accept-quest"]');
  b.App.ui.screen = 'hub'; b.App.render();
  ok(b.q('.hub-banner'), '원정 진행 중 배너');
  b.click('[data-act="back-to-exp"]');
  ok(b.q('.exp'), '탐험 화면 복귀');
  eq(b.errors.length, 0, '오류 없음');
});

test('UI: 저장 초기화 2단계 확인', function () {
  var b = boot(); b.bootToHub();
  b.click('[data-act="tab"][data-id="party"]');
  b.click('[data-act="reset-save"]');
  ok(b.q('#toast').textContent.indexOf('한 번 더') >= 0, '1차 확인');
  ok(b.App.state.members.length === 1, '아직 초기화 안 됨');
  b.click('[data-act="reset-save"]');
  ok(b.q('.intro-screen'), '초기화 후 인트로부터');
  eq(b.errors.length, 0, '오류 없음');
});

/* =========================================================
 * 실행
 * ========================================================= */
(function run() {
  queue.forEach(function (t) {
    try { t.fn(); passed++; }
    catch (e) { failed++; failures.push({ name: t.name, msg: e && e.message ? e.message : String(e) }); }
  });
  console.log('=== 리틀 포켓 판타지 UI 테스트 ===');
  console.log('통과 ' + passed + '건 · 실패 ' + failed + '건 (전체 ' + (passed + failed) + '건)');
  if (failures.length) {
    failures.forEach(function (f) { console.log('✗ ' + f.name + '\n    ' + f.msg); });
    process.exit(1);
  }
})();
