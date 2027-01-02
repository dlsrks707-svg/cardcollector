/*
 * 리틀 포켓 판타지 v1.1.0 — 전용 일러스트 매핑 · 사운드 · 연출 · 속도 테스트
 * 실행: node tests/v11.test.js
 */
'use strict';

var path = require('path');
var fs = require('fs');
var assert = require('assert');

var ROOT = path.join(__dirname, '..');
var ASSETS = path.join(ROOT, 'app', 'src', 'main', 'assets');
var DATA = require(path.join(ASSETS, 'js', 'data.js'));

var JSDOM = null;
['/workspace/.build/uitest/node_modules', path.join(ROOT, 'node_modules')].some(function (p) {
  try { JSDOM = require(path.join(p, 'jsdom')).JSDOM; return true; } catch (e) { return false; }
});
if (!JSDOM) { console.error('jsdom 을 찾을 수 없습니다.'); process.exit(2); }

var HTML = fs.readFileSync(path.join(ASSETS, 'index.html'), 'utf8');
var CSS = fs.readFileSync(path.join(ASSETS, 'css', 'style.css'), 'utf8');
var DATA_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'data.js'), 'utf8');
var ENGINE_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'engine.js'), 'utf8');
var AUDIO_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'audio.js'), 'utf8');
var APP_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'app.js'), 'utf8');
var SAVE_KEY = 'lpf.save.v1';
var SPEED_KEY = 'lpf.speed.v1';
var SETTINGS_KEY = 'lpf.settings.v1';
var T0 = Date.UTC(2026, 11, 31, 9, 0, 0);

var passed = 0, failed = 0, failures = [], queue = [];
function test(name, fn) { queue.push({ name: name, fn: fn }); }
function ok(c, msg) { assert.ok(c, msg); }
function eq(a, b, msg) { assert.strictEqual(a, b, msg + ' (actual ' + JSON.stringify(a) + ', expected ' + JSON.stringify(b) + ')'); }

var ART_DIR = path.join(ASSETS, 'art');
var ART_FILES = fs.readdirSync(ART_DIR).filter(function (f) { return /\.webp$/.test(f); }).map(function (f) { return f.replace(/\.webp$/, ''); });
var ART_SET = new Set(ART_FILES);

// v1.0.0까지 쓰던 '시작의 선술집' 구 일러스트 83종 파일명
var OLD_ART = ('aurelia azathoth baker bat bell_ringer_acolyte brennan bron bubbling_potion_golem cain candle_wax_ghoul ' +
  'chained_skeleton_warden choir_conductor clockwork_gear_mouse cloud_sheep_herder creaking_steel_claw crypt_moth_swarm ' +
  'darius dolf dwarf eclipse_herald eileen electrified_jar_bat forest_hunter gabrion galen gambler gargoyle_roof_watcher ' +
  'gear_wraith goblin goblin_trader grave_shield_skeleton gravestone_spider graveyard_hound grimbol grok hagen harpy ' +
  'herbalist hollow_armor_sentry horned_orc_warrior iron_cage_rat leonas lilith lina lost_torchbearer mage miel mikaela ' +
  'mirror_shard_crawler mordus morgana moss_slime mossy_gravestone_golem nora old_grove_singer poison_mist_toad ' +
  'rattling_bone_dog requiem_priest rift_compass_maker rookie_grave_robber rotten_coffin_mummy rusty_blade_skeleton ' +
  'shadow_bat shadow_tracker silen slime soot_imp_sweeper spore_mushroom static_imp steam_gauntlet_gate_golem ' +
  'storm_glass_reader sylvia thicket_warden thorn_goblin tom valentin venom_swamp_siren vera veteran_bounty_hunter ' +
  'void_ink_copier vorg wandering_mist_ghost wild_grave_crow').split(' ');

/* =========================================================
 * 1. 일러스트 교체 · 매핑 무결성
 * ========================================================= */
test('v1.1.0 데이터: 버전 · 구 일러스트 파일 0개 · 새 파일만 존재', function () {
  eq(DATA.app.version, '1.3.1', 'versionName 1.3.1 (v1.1.0 · v1.2.0 · v1.3.0 이후 상위 버전)');
  eq(OLD_ART.length, 83, '구 일러스트 목록 83종');
  var leftover = ART_FILES.filter(function (n) { return OLD_ART.indexOf(n) >= 0; });
  eq(leftover.length, 0, '구 일러스트 파일이 하나도 남아 있지 않음: ' + leftover.join(','));
  ok(ART_FILES.length >= 40, '새 일러스트 파일 수 (' + ART_FILES.length + ')');
  var bad = ART_FILES.filter(function (n) { return !/^(j_|m_|bg_)/.test(n); });
  eq(bad.length, 0, '모든 파일이 v1.1.0 새 명명 규칙(j_/m_/bg_)을 따름: ' + bad.join(','));
});

test('v1.1.0 일러스트: 직종 45종 · 몬스터 44종 모두 새 일러스트로 연결되고 파일이 존재', function () {
  DATA.jobs.forEach(function (j) {
    ok(/^j_/.test(j.art), j.name + ' 직종 일러스트가 새 전용 그림: ' + j.art);
    ok(ART_SET.has(j.art), j.name + ' 일러스트 파일 존재: art/' + j.art + '.webp');
  });
  DATA.monsters.forEach(function (m) {
    ok(/^m_/.test(m.art), m.name + ' 몬스터 일러스트가 새 전용 그림: ' + m.art);
    ok(ART_SET.has(m.art), m.name + ' 일러스트 파일 존재: art/' + m.art + '.webp');
  });
});

test('v1.1.0 일러스트: 배경 최소 5장(타이틀·거점·입문·중급·상급) · 던전 테마 9곳 전부 연결', function () {
  ['bg_title', 'bg_tavern', 'bg_field', 'bg_swamp', 'bg_tomb'].forEach(function (k) {
    ok(ART_SET.has(k), '핵심 배경 존재: ' + k);
  });
  DATA.dungeons.forEach(function (d) {
    var key = DATA.artThemes[d.theme];
    ok(key && /^bg_/.test(key) && ART_SET.has(key), d.name + ' 테마 배경 연결: ' + key);
  });
  ok(ART_SET.has(DATA.artSpecial.emblem), '타이틀 엠블럼 일러스트 존재: ' + DATA.artSpecial.emblem);
  ok(ART_SET.has(DATA.artSpecial.chest), '보물상자 일러스트 존재: ' + DATA.artSpecial.chest);
  eq(ART_FILES.length, new Set([].concat(DATA.jobs.map(function (j) { return j.art; }), DATA.monsters.map(function (m) { return m.art; }),
    Object.keys(DATA.artThemes).map(function (k) { return DATA.artThemes[k]; }), [DATA.artSpecial.emblem, DATA.artSpecial.chest])).size,
    '쓰지 않는 잔여 일러스트 파일 없음');
});

test('v1.1.0 코드: art(\'..\') · CSS 배경 · 데이터 어디에도 구 그림 경로가 남지 않음', function () {
  var oldRe = new RegExp('art[\'"/\\\\]+(' + OLD_ART.join('|') + ')\\.webp');
  [['app.js', APP_SRC], ['data.js', DATA_SRC], ['engine.js', ENGINE_SRC], ['audio.js', AUDIO_SRC], ['index.html', HTML], ['style.css', CSS]].forEach(function (pair) {
    ok(!oldRe.test(pair[1]), pair[0] + ' 에 구 일러스트 경로 없음');
    ok(pair[1].indexOf('tom.webp') < 0, pair[0] + ' 에 tom.webp 없음');
  });
  // art('xxx') 리터럴은 모두 실존 파일이어야 함
  var re = /art\('([a-zA-Z0-9_]+)'\)/g, m, missing = [];
  while ((m = re.exec(APP_SRC))) { if (!ART_SET.has(m[1])) missing.push(m[1]); }
  eq(missing.length, 0, 'app.js 의 art() 참조 누락: ' + missing.join(','));
  // CSS url(../art/...webp)
  var re2 = /url\(\.\.\/art\/([a-zA-Z0-9_]+)\.webp\)/g, missCss = [];
  while ((m = re2.exec(CSS))) { if (!ART_SET.has(m[1])) missCss.push(m[1]); }
  eq(missCss.length, 0, 'style.css 배경 누락: ' + missCss.join(','));
  ok(CSS.indexOf('bg_title.webp') >= 0 && CSS.indexOf('bg_tavern.webp') >= 0, '타이틀·거점 헤더 배경 CSS 연결');
  // 데이터의 art 필드도 전부 새 이름
  var oldSet = new Set(OLD_ART);
  DATA.jobs.concat(DATA.monsters).forEach(function (x) { ok(!oldSet.has(x.art), x.name + ' 구 art 잔존'); });
  ok(HTML.indexOf('js/audio.js') >= 0, 'index.html 이 audio.js 를 불러옴');
  ok(HTML.indexOf('fx-layer') >= 0 && HTML.indexOf('cutin-layer') >= 0 && HTML.indexOf('dice-layer') >= 0, 'index.html 연출 레이어 존재');
});

test('v1.1.0 사운드 자산: BGM 2곡(mp3) · 효과음 신스 목록 · 토글 상태 저장', function () {
  ['bgm_tavern', 'bgm_dungeon'].forEach(function (n) {
    var f = path.join(ASSETS, 'audio', n + '.mp3');
    ok(fs.existsSync(f), 'BGM 파일 존재: ' + n);
    var sz = fs.statSync(f).size;
    ok(sz > 50 * 1024 && sz < 650 * 1024, n + ' 용량 최적화 (48~64kbps 모노): ' + Math.round(sz / 1024) + 'KB');
    ok(DATA.bgm[n === 'bgm_tavern' ? 'tavern' : 'dungeon'] === 'audio/' + n + '.mp3', 'DATA.bgm 경로');
  });
  ['click', 'coin', 'loot', 'hit', 'crit', 'block', 'dodge', 'immune', 'heal', 'dice', 'diceStop', 'great', 'fail',
    'levelup', 'boss', 'mimic', 'warn', 'victory', 'defeat', 'craftGreat'].forEach(function (k) {
    ok(new RegExp('\\b' + k + ': function').test(AUDIO_SRC), '효과음 신스 존재: ' + k);
  });
  ['unlock', 'sfx', 'playBgm', 'pauseAll', 'resumeAll', 'toggleBgm', 'toggleSfx', 'isBgmOn', 'isSfxOn'].forEach(function (k) {
    ok(AUDIO_SRC.indexOf(k) >= 0, 'LPFAudio API: ' + k);
  });
  ok(APP_SRC.indexOf('__lpfLifecycle') >= 0 && AUDIO_SRC.indexOf('pauseAll') >= 0, '앱 백그라운드(onPause) 시 BGM 일시정지 훅');
});

test('v1.1.0 CSS: 타격 · 절단 · 컷인 · 주사위 · 패럴랙스 · 확률 배지 스타일 존재', function () {
  ['.dmg-pop', '.dmg-pop.crit', '.slash-fx', '@keyframes cutinSweep', '.cutin.boss', '.cutin.mimic', '.dice-fx',
    '@keyframes bgScroll', '.stage-bg', '.stage-particles', '.ec-half.top', '.ec-half.bot', '.slash-beam',
    'lungeUp', 'lungeDown', 'crit-hit', 'flashOut', 'reviveGlow', '.opt-odds', '.opt-btn.risk-low', '.opt-btn.risk-mid', '.opt-btn.risk-high', '.snd-btn',
    '.p-bubble', 'k-crit'].forEach(function (sel) {
    ok(CSS.indexOf(sel) >= 0, 'CSS 규칙 존재: ' + sel);
  });
  ok(APP_SRC.indexOf('navigator.vibrate') >= 0, '햅틱(진동) 호출');
});

/* =========================================================
 * 2. 화면(jsdom) — 사운드 토글 · 속도 · 연출
 * ========================================================= */
function boot(save, t0, opts) {
  opts = opts || {};
  var errors = [];
  var dom = new JSDOM(HTML, { url: 'https://appassets.androidplatform.net/assets/index.html', runScripts: 'outside-only', pretendToBeVisual: true });
  var w = dom.window;
  w.addEventListener('error', function (e) { errors.push(String(e.message)); });
  w.console.error = function () { errors.push(Array.prototype.join.call(arguments, ' ')); };
  // jsdom 에 없는 미디어/레이아웃 API 스텁
  var vibrated = [];
  w.navigator.vibrate = function (p) { vibrated.push(p); return true; };
  w.Audio = function () { return { volume: 0, loop: false, preload: '', play: function () { return Promise.resolve(); }, pause: function () { } }; };
  w.HTMLElement.prototype.getBoundingClientRect = function () { return { left: 40, top: 120, right: 140, bottom: 220, width: 100, height: 100 }; };
  w.__LPF_NO_AUTOSTART = true;
  var T = t0 || T0;
  w.localStorage.clear();
  if (save) w.localStorage.setItem(SAVE_KEY, save);
  if (opts.settings) w.localStorage.setItem(SETTINGS_KEY, JSON.stringify(opts.settings));
  if (opts.speed) w.localStorage.setItem(SPEED_KEY, String(opts.speed));
  w.eval(DATA_SRC); w.eval(ENGINE_SRC); w.eval(AUDIO_SRC); w.eval(APP_SRC);
  var App = w.LPFApp, AU = w.LPFAudio;
  App.clock = function () { return T; };
  App.init();
  var d = w.document;
  function q(sel) { return d.querySelector(sel); }
  function qa(sel) { return Array.prototype.slice.call(d.querySelectorAll(sel)); }
  function click(sel) { var el = typeof sel === 'string' ? q(sel) : sel; if (!el) throw new Error('요소 없음: ' + sel); el.click(); return el; }
  function step(ms) { T += (ms || 800); App.loop(); }
  function bootToHub() {
    if (q('[data-act="intro-next"]')) click('[data-act="intro-next"]');
    if (q('[data-act="title-start"]')) click('[data-act="title-start"]');
  }
  function jumpToNode(node) {
    var exp = App.state.expedition;
    exp.nodes = [{ kind: 'travel', dur: 0, text: '이동' }, node];
    exp.idx = 0; exp.phase = 'move'; exp.nextAt = T; exp.battle = null; exp.pending = null;
    step(1);
  }
  function pushLog(text, kind) {
    var exp = App.state.expedition;
    exp.log.push({ t: T, text: text, kind: kind || 'combat', auto: false, highlight: true });
    App.scanFx();
  }
  return { dom: dom, w: w, d: d, App: App, AU: AU, errors: errors, q: q, qa: qa, click: click, step: step, bootToHub: bootToHub,
    jumpToNode: jumpToNode, pushLog: pushLog, vibrated: vibrated, getT: function () { return T; } };
}

test('UI v1.1.0: 타이틀 새 일러스트 · 사운드 토글 버튼(BGM/효과음) 상태 저장', function () {
  var b = boot();
  b.click('[data-act="intro-next"]');
  ok(b.q('.title-screen'), '타이틀');
  eq(b.q('.title-emblem img').getAttribute('src'), 'art/j_wanderer.webp', '타이틀 엠블럼 = 새 일러스트');
  ok(b.q('[data-act="toggle-bgm"]') && b.q('[data-act="toggle-sfx"]'), '타이틀에 BGM/효과음 토글');
  b.bootToHub();
  ok(b.q('.hub-header [data-act="toggle-bgm"]'), '허브 상단 BGM 토글');
  ok(b.q('.hub-header [data-act="toggle-sfx"]'), '허브 상단 효과음 토글');
  eq(b.AU.isBgmOn(), true, '기본 BGM ON');
  b.click('[data-act="toggle-bgm"]');
  eq(b.AU.isBgmOn(), false, 'BGM OFF');
  eq(JSON.parse(b.w.localStorage.getItem(SETTINGS_KEY)).bgm, false, 'BGM 상태 저장');
  b.click('[data-act="toggle-sfx"]');
  eq(b.AU.isSfxOn(), false, '효과음 OFF');
  eq(JSON.parse(b.w.localStorage.getItem(SETTINGS_KEY)).sfx, false, '효과음 상태 저장');
  var b2 = boot(null, T0, { settings: { bgm: false, sfx: false } });
  eq(b2.AU.isBgmOn(), false, '다시 열어도 BGM OFF 유지');
  eq(b2.AU.isSfxOn(), false, '다시 열어도 효과음 OFF 유지');
  eq(b.errors.length, 0, '오류 없음: ' + b.errors.join(' / '));
});

test('UI v1.1.0: 탐험 속도 1x/2x 토글 · 저장 · 2x에서는 시간이 두 배로 흐름', function () {
  var b = boot(); b.bootToHub();
  b.click('[data-act="accept-quest"]');
  var btn = b.q('.exp-top [data-act="speed"]');
  ok(btn, '탐험 화면 속도 토글 버튼');
  ok(btn.textContent.indexOf('1x') >= 0, '기본 1x');
  var t1 = b.App.now();
  b.step(1000);
  var d1 = b.App.now() - t1;
  eq(d1, 1000, '1x에서는 실제 시간만큼 진행');
  b.click('[data-act="speed"]');
  ok(b.q('.exp-top [data-act="speed"]').textContent.indexOf('2x') >= 0, '2x 로 표시');
  eq(b.w.localStorage.getItem(SPEED_KEY), '2', '속도 설정 저장');
  var t2 = b.App.now();
  b.step(1000);
  var d2 = b.App.now() - t2;
  eq(d2, 2000, '2x에서는 두 배 속도로 진행');
  var b2 = boot(b.w.localStorage.getItem(SAVE_KEY), T0 + 1000, { speed: 2 });
  b2.click('[data-act="title-start"]');
  eq(b2.App.speed(), 2, '다시 열어도 2x 유지');
  eq(b.errors.length, 0, '오류 없음: ' + b.errors.join(' / '));
});

test('UI v1.1.0: 이동 화면 패럴랙스 배경 + 파티클 · 테마별 배경 이미지', function () {
  var b = boot(); b.bootToHub();
  b.click('[data-act="accept-quest"]');
  ok(b.q('.exp-stage.has-bg'), '무대에 배경 일러스트 적용');
  ok((b.q('.exp-stage').getAttribute('style') || '').indexOf('art/' + DATA.artThemes.field + '.webp') >= 0, '약초밭 테마 = 새 배경');
  ok(b.q('.stage-travel .stage-bg .bg-far'), '패럴랙스 먼 배경');
  ok(b.q('.stage-travel .stage-bg .bg-near'), '패럴랙스 가까운 배경');
  ok(b.qa('.stage-particles i').length >= 6, '먼지/불씨/안개 파티클');
  ok(b.q('.stage-progress'), '이동 진행 게이지');
  eq(b.errors.length, 0, '오류 없음: ' + b.errors.join(' / '));
});

test('UI v1.1.0: 선택지 확률·보정 배지 · 위험도 색 · d20 굴림 연출', function () {
  var b = boot(); b.bootToHub();
  b.click('[data-act="accept-quest"]');
  var exp = b.App.state.expedition;
  var guard = 0;
  while (guard++ < 800) {
    if (exp.phase === 'choice' && exp.pending) {
      // v1.3.0 방관자 갈림길(확정 선택 · 주사위 없음)은 건너뛰고 d20 사건/보스 선택지까지 진행
      if (exp.pending.kind === 'crossroad') { b.q('.opt-btn').click(); continue; }
      break;
    }
    b.step(800);
  }
  eq(exp.phase, 'choice', '선택지 등장');
  ok(b.q('.opt-btn .opt-odds'), '선택지에 확률 배지');
  ok(b.q('.opt-btn .opt-odds.great'), '대성공 확률 배지');
  ok(b.qa('.opt-btn .opt-odds.tag').length >= 1, '담당 보정 배지');
  ok(b.qa('.opt-btn.risk-low, .opt-btn.risk-mid, .opt-btn.risk-high').length >= 2, '위험도 색 구분');
  b.q('.opt-btn').click();
  var dl = b.q('#dice-layer');
  ok(dl.classList.contains('show'), '주사위 연출 레이어 표시');
  ok(b.q('.dice-fx'), 'd20 회전 상자');
  ok(b.q('.dice-fx .dice-label').textContent.length > 0, '주사위 라벨');
  b.App.showDiceRoll({ auto: true, parts: [{ label: '자동 성공', value: 0 }] });
  ok(b.q('.dice-fx .dice-label').textContent.indexOf('자동 성공') >= 0, '자동 성공 연출');
  b.App.showCutin('WARNING!', '보스 출현', 'boss');
  ok(b.q('#cutin-layer .cutin.boss') && b.q('.cutin-big').textContent === 'WARNING!', '컷인 배너 표시');
  eq(b.errors.length, 0, '오류 없음: ' + b.errors.join(' / '));
});

test('UI v1.1.0: 보스·미믹·증원 로그 → 컷인 배너 · 경고 진동', function () {
  var b = boot(); b.bootToHub();
  b.click('[data-act="accept-quest"]');
  var before = b.vibrated.length;
  b.pushLog('☠️ 보스 【알파 늑대】이(가) 앞길을 막아섰다!', 'boss');
  ok(b.q('#cutin-layer .cutin.boss'), '보스 컷인');
  ok(b.q('.cutin-big').textContent.indexOf('WARNING') >= 0, 'WARNING 문구');
  ok(b.vibrated.length > before, '보스 등장 진동');
  b.pushLog('상자를 여는 순간 — 이빨 달린 뚜껑이 덮쳤다! 미믹이다!', 'event');
  ok(b.q('#cutin-layer .cutin.mimic'), '미믹 컷인');
  ok(b.q('.cutin-sub').textContent.indexOf('미믹') >= 0, '미믹 문구');
  b.pushLog('📣 늑대 무리가 증원을 불러들였다! (1/2)', 'combat');
  ok(b.q('#cutin-layer .cutin.reinforce'), '무리 증원 컷인');
  b.pushLog('【암상인 조우】 검은 망토를 두른 상인이 붉은 병을 흔들어 보인다.', 'event');
  ok(b.q('#cutin-layer .cutin.dark'), '암상인 등장 컷인');
  eq(b.errors.length, 0, '오류 없음: ' + b.errors.join(' / '));
});

test('UI v1.1.0: 전투 타격 연출 — 돌진 · 흔들림 · 번쩍임 · 피해 숫자 · 치명타 슬래시 · IMMUNE', function () {
  var b = boot(); b.bootToHub();
  b.click('[data-act="accept-quest"]');
  b.jumpToNode({ kind: 'combat', mid: 'm_slime' });
  var exp = b.App.state.expedition;
  eq(exp.phase, 'battle', '전투 돌입');
  var en = exp.battle.enemies[0];
  var memberName = exp.members[0].name;
  b.pushLog(memberName + '이(가) ' + en.label + '에게 12의 피해', 'combat');
  b.App.render();
  var card = b.q('.enemy-card[data-uid="' + en.uid + '"]');
  ok(card.classList.contains('hit'), '피격 흔들림 클래스');
  ok(card.classList.contains('flash'), '피격 번쩍임 클래스');
  ok(b.q('.p-card[data-id="' + exp.members[0].id + '"]').classList.contains('lunge'), '공격 카드 돌진');
  ok(b.q('#fx-layer .dmg-pop'), '피해 숫자 팝업');
  eq(b.q('#fx-layer .dmg-pop').textContent, '12', '피해 숫자');
  // 치명타
  b.pushLog('💥 치명타! ' + memberName + '이(가) ' + en.label + '에게 28의 피해', 'combat');
  b.App.render();
  card = b.q('.enemy-card[data-uid="' + en.uid + '"]');
  ok(card.classList.contains('crit-hit'), '치명타 흔들림');
  ok(b.q('#fx-layer .dmg-pop.crit'), '치명타 큰 노란 숫자');
  ok(b.q('#fx-layer .slash-fx.crit'), '치명타 사선 베기');
  ok(b.vibrated.length > 0, '치명타 진동');
  // 망령 면역
  b.pushLog('👻 ' + memberName + '의 물리 공격이 ' + en.label + '에게 통하지 않는다! (물리 면역)', 'combat');
  b.App.render();
  ok(b.q('#fx-layer .dmg-pop.immune'), 'IMMUNE 회색 팝업');
  eq(b.q('#fx-layer .dmg-pop.immune').textContent, 'IMMUNE!', 'IMMUNE! 문구');
  // 아군 피격(막기·회복)
  b.pushLog(en.label + '의 공격! ' + memberName + '에게 9의 피해', 'combat');
  b.App.render();
  ok(b.q('#fx-layer .dmg-pop.hurt'), '아군 피해 숫자');
  b.pushLog('🛡️ ' + memberName + '이(가) ' + en.label + '의 공격을 막아냈다. (4 피해)', 'combat');
  b.App.render();
  ok(b.q('#fx-layer .dmg-pop.block'), '막기 파란 숫자');
  ok(b.q('.p-card[data-id="' + exp.members[0].id + '"]').classList.contains('blocked'), '막기 번쩍임');
  b.pushLog('🧪 ' + memberName + '이(가) 개인 슬롯의 치유 물약을 마셨다. (+20 HP)', 'loot');
  b.App.render();
  ok(b.q('#fx-layer .dmg-pop.heal'), '회복 초록 숫자');
  // 처치 → 두 조각 절단 + 빛 줄기
  en.hp = 0; en.alive = false;
  b.App.render();
  card = b.q('.enemy-card[data-uid="' + en.uid + '"]');
  ok(card.classList.contains('dead'), '처치 상태');
  ok(card.querySelector('.ec-half.top') && card.querySelector('.ec-half.bot'), '두 조각 절단 이미지');
  ok(card.querySelector('.slash-beam'), '빛 줄기');
  // 아군 다운 → 어둡게/기울어짐
  exp.members[0].hp = 0; exp.members[0].down = true;
  b.App.render();
  ok(b.q('.p-card.down'), '다운 카드');
  eq(b.errors.length, 0, '오류 없음: ' + b.errors.join(' / '));
});

test('UI v1.1.0: 탐사 연대기 로그 색 구분(치명타·쓰러짐·면역) · 기록 모달에도 적용', function () {
  var b = boot(); b.bootToHub();
  b.click('[data-act="accept-quest"]');
  b.jumpToNode({ kind: 'combat', mid: 'm_slime' });
  var exp = b.App.state.expedition;
  b.pushLog('💥 치명타! ' + exp.members[0].name + '이(가) ' + exp.battle.enemies[0].label + '에게 30의 피해', 'combat');
  b.App.render();
  ok(b.q('.exp-log .lg.k-crit'), '치명타 로그 색');
  ok(b.q('.exp-log .lg.k-combat.k-crit'), '전투 + 치명타 클래스');
  eq(b.errors.length, 0, '오류 없음: ' + b.errors.join(' / '));
});

/* =========================================================
 * 실행
 * ========================================================= */
(function run() {
  queue.forEach(function (t) {
    try { t.fn(); passed++; }
    catch (e) { failed++; failures.push({ name: t.name, msg: e && e.message ? e.message : String(e) }); }
  });
  console.log('=== 리틀 포켓 판타지 v1.1.0 리뉴얼 테스트 ===');
  console.log('통과 ' + passed + '건 · 실패 ' + failed + '건 (전체 ' + (passed + failed) + '건)');
  if (failures.length) {
    failures.forEach(function (f) { console.log('✗ ' + f.name + '\n    ' + f.msg); });
    process.exit(1);
  }
})();
