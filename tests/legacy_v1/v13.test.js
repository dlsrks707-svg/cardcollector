/*
 * 리틀 포켓 판타지 v1.3.0 — 희귀 조우 3종(드래곤 · 키메라 · 트롤) · 버려진 연금 연구실 ·
 * 몬스터 47종 1:1 전용 아트 · 제3자(방관자) 개입 테스트
 * 실행: node tests/v13.test.js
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

var JSDOM = null;
['/workspace/.build/uitest/node_modules', path.join(ROOT, 'node_modules')].some(function (p) {
  try { JSDOM = require(path.join(p, 'jsdom')).JSDOM; return true; } catch (e) { return false; }
});

var HTML = fs.readFileSync(path.join(ASSETS, 'index.html'), 'utf8');
var CSS = fs.readFileSync(path.join(ASSETS, 'css', 'style.css'), 'utf8');
var DATA_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'data.js'), 'utf8');
var ENGINE_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'engine.js'), 'utf8');
var AUDIO_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'audio.js'), 'utf8');
var APP_SRC = fs.readFileSync(path.join(ASSETS, 'js', 'app.js'), 'utf8');
var SAVE_KEY = 'lpf.save.v1';
var SPEED_KEY = 'lpf.speed.v1';
var BYSTANDER_KEY = 'lpf.bystander.v1';
var T0 = Date.UTC(2027, 0, 1, 9, 0, 0);
var BASE = T0;
var ROUND_MS = E.ROUND_MS;

var passed = 0, failed = 0, failures = [], queue = [];
function test(name, fn) { queue.push({ name: name, fn: fn }); }
function ok(c, msg) { assert.ok(c, msg); }
function eq(a, b, msg) { assert.strictEqual(a, b, msg + ' (actual ' + JSON.stringify(a) + ', expected ' + JSON.stringify(b) + ')'); }
function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }

/* ---------- 일러스트 목록 ---------- */
var ART_FILES = fs.readdirSync(ART_DIR).filter(function (f) { return /\.webp$/.test(f); }).map(function (f) { return f.replace(/\.webp$/, ''); });
var ART_SET = new Set(ART_FILES);
var V13_NEW = ['m_moss_slime', 'm_gear_mouse', 'm_jar_bat', 'm_shadow_bat', 'm_moth_swarm', 'm_stone_golem', 'm_thorn_goblin',
  'm_gear_wraith', 'm_void_scribe', 'm_shield_skeleton', 'm_bone_dog', 'm_dragon', 'm_chimera', 'm_troll', 'bg_lab'];
// v1.2.0 에서 공유하던 그림 → v1.3.0 에서 전용 그림을 새로 받은 몬스터 (기존 공유 아트와 해시가 달라야 함)
var DEDICATED = [
  ['m_moss_slime', 'm_slime'], ['m_gear_mouse', 'm_rat'], ['m_jar_bat', 'm_bat'], ['m_shadow_bat', 'm_bat'], ['m_moth_swarm', 'm_bat'],
  ['m_stone_golem', 'm_moss_golem'], ['m_thorn_goblin', 'm_goblin'], ['m_gear_wraith', 'm_wraith'], ['m_void_scribe', 'm_ink_copier'],
  ['m_shield_skeleton', 'm_skeleton'], ['m_bone_dog', 'm_skeleton']
];

function webpInfo(buf) {
  if (buf.length < 30) return null;
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return null;
  var fourcc = buf.toString('ascii', 12, 16);
  if (fourcc === 'VP8 ') {
    if (!(buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a)) return null;
    return { chunk: fourcc, w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
  }
  if (fourcc === 'VP8L') {
    if (buf[20] !== 0x2f) return null;
    var b = buf.readUInt32LE(21);
    return { chunk: fourcc, w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 };
  }
  if (fourcc === 'VP8X') return { chunk: fourcc, w: buf.readUIntLE(24, 3) + 1, h: buf.readUIntLE(27, 3) + 1 };
  return null;
}

/* ---------- 엔진 테스트 헬퍼 ---------- */
function mk(opts) {
  opts = opts || {};
  var ctx = { T: opts.t || BASE, rv: 0.5 };
  ctx.eng = E.createEngine(DATA, { rnd: opts.rnd || function () { return ctx.rv; }, now: function () { return ctx.T; } });
  ctx.st = ctx.eng.newState(ctx.T);
  return ctx;
}
function addGold(ctx, n) { ctx.st.gold += n; }
function giveGear(ctx, memberId, itemId) {
  var g = ctx.eng.addGear(ctx.st, itemId);
  if (!g) throw new Error('addGear failed');
  if (memberId) ctx.eng.equip(ctx.st, memberId, g.uid);
  return g;
}
function newExp(ctx, questId) {
  var r = ctx.eng.startExpedition(ctx.st, DATA.questMap[questId], ctx.T);
  if (!r.ok) throw new Error('start failed: ' + r.msg);
  return ctx.st.expedition;
}
function jumpToNode(ctx, node) {
  var exp = ctx.st.expedition;
  ctx.st.expedition = exp;
  exp.nodes = [{ kind: 'travel', dur: 0, text: '테스트 이동' }, node, { kind: 'travel', dur: 999999, text: '테스트 끝' }];
  exp.idx = 0; exp.phase = 'move'; exp.nextAt = ctx.T; exp.battle = null; exp.pending = null;
  ctx.eng.tick(ctx.st, ctx.T);
  return exp;
}
function battleRound(ctx) {
  ctx.T += ROUND_MS;
  ctx.eng.tick(ctx.st, ctx.T);
}
function logHas(expOrRecord, text) {
  var log = expOrRecord.log || [];
  return log.some(function (l) { return (l.text || '').indexOf(text) >= 0; });
}
function lastLogs(exp, n) {
  return exp.log.slice(-n).map(function (l) { return l.text; }).join(' | ');
}

/* =========================================================
 * 1. 버전 · 문서
 * ========================================================= */
test('v1.3.0 버전·문서: 데이터 · 빌드 설정 · README · 릴리스 노트 · 기획서 v2.3', function () {
  eq(DATA.app.version, '1.3.1', 'DATA.app.version (v1.3.1 패치 반영)');
  var gradle = fs.readFileSync(path.join(ROOT, 'app', 'build.gradle'), 'utf8');
  ok(/versionName\s+'1\.3\.1'/.test(gradle), 'build.gradle versionName 1.3.1');
  ok(/versionCode\s+5\b/.test(gradle), 'build.gradle versionCode 5');
  var readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  ok(readme.indexOf('v1.3.0') >= 0, 'README 에 v1.3.0 표기');
  ok(readme.indexOf('little-pocket-fantasy-v1.3.0.apk') >= 0, 'README 에 v1.3.0 APK 파일명');
  ok(fs.existsSync(path.join(ROOT, 'RELEASE_NOTES_v1.3.0.md')), 'RELEASE_NOTES_v1.3.0.md 존재');
  var notes = fs.readFileSync(path.join(ROOT, 'RELEASE_NOTES_v1.3.0.md'), 'utf8');
  ok(notes.indexOf('1.3.0') >= 0 && notes.indexOf('드래곤') >= 0 && notes.indexOf('방관자') >= 0, '릴리스 노트에 1.3.0 · 드래곤 · 방관자');
  var docPath = path.join(ROOT, 'docs', 'AFK_TRPG_기획서_v2.3.md');
  ok(fs.existsSync(docPath), 'docs/AFK_TRPG_기획서_v2.3.md 존재');
  var doc = fs.readFileSync(docPath, 'utf8');
  ['v2.3', '47종', '보물더미 비밀방', '버려진 연금 연구실', '방관자', '키메라', '트롤', 'v1.3.0'].forEach(function (k) {
    ok(doc.indexOf(k) >= 0, '기획서 v2.3 에 "' + k + '" 포함');
  });
});

/* =========================================================
 * 2. 몬스터 47종 · 1:1 전용 아트
 * ========================================================= */
test('v1.3.0 몬스터 47종: 기존 44종 + 희귀 조우 3종 · 47종 전부 1:1 전용 아트 (공유 0)', function () {
  eq(DATA.monsters.length, 47, '몬스터 47종');
  var seen = {};
  DATA.monsters.forEach(function (m) {
    ok(/^m_/.test(m.art), m.name + ' 아트 명명: ' + m.art);
    ok(ART_SET.has(m.art), m.name + ' 아트 파일 존재: ' + m.art);
    ok(!seen[m.art], m.name + ' 아트 중복: ' + m.art + ' == ' + seen[m.art]);
    seen[m.art] = m.name;
  });
  eq(Object.keys(seen).length, 47, '서로 다른 아트 47장과 1:1');
  // 희귀 조우 3종
  var dragon = DATA.monsterMap.m_dragon, chimera = DATA.monsterMap.m_chimera, troll = DATA.monsterMap.m_troll;
  ok(dragon && dragon.art === 'm_dragon' && dragon.rare === 'dragon' && dragon.tier === 4, '고대 드래곤 (재해급 · tier 4)');
  ok(chimera && chimera.art === 'm_chimera' && chimera.rare === 'chimera' && chimera.pattern === 'chimera', '키메라 (패턴 강적)');
  ok(troll && troll.art === 'm_troll' && troll.rare === 'troll' && troll.regen > 0, '트롤 (재생 강적)');
  // 기존 44종 중 전용 아트가 없던 11종은 새 전용 아트로 교체
  DEDICATED.forEach(function (pair) { eq(DATA.monsterMap[pair[0]].art, pair[0], pair[0] + ' 전용 아트'); });
  // 희귀 조우 3종은 일반 몬스터 풀(던전 monsters/strong/boss)에 넣지 않는다
  var inPool = {};
  DATA.dungeons.forEach(function (d) { d.monsters.concat(d.strong, [d.boss]).forEach(function (id) { inPool[id] = true; }); });
  ['m_dragon', 'm_chimera', 'm_troll'].forEach(function (id) { ok(!inPool[id], id + ' 는 일반 몬스터 풀에 없음'); });
});

test('v1.3.0 일러스트 90장: WebP · 해상도(배경 960x720 / 카드 480x720) · 용량 · 해시 중복 0', function () {
  eq(ART_FILES.length, 90, 'art 폴더 WebP 90장 (v1.2.0 75 + v1.3.0 15)');
  var bg = ART_FILES.filter(function (n) { return n.indexOf('bg_') === 0; });
  var j = ART_FILES.filter(function (n) { return n.indexOf('j_') === 0; });
  var m = ART_FILES.filter(function (n) { return n.indexOf('m_') === 0; });
  eq(bg.length, 12, '배경 12 (11 + bg_lab)'); eq(j.length, 30, '직종 30'); eq(m.length, 48, '몬스터 47 + 상자 기믹 m_chest');
  var hashes = {};
  ART_FILES.forEach(function (n) {
    var buf = fs.readFileSync(path.join(ART_DIR, n + '.webp'));
    var info = webpInfo(buf);
    ok(info, n + ' WebP 헤더');
    var exp = n.indexOf('bg_') === 0 ? { w: 960, h: 720 } : { w: 480, h: 720 };
    eq(info.w, exp.w, n + ' 너비'); eq(info.h, exp.h, n + ' 높이');
    ok(buf.length > 20 * 1024 && buf.length < 450 * 1024, n + ' 용량 적정(' + Math.round(buf.length / 1024) + 'KB)');
    var h = sha256(buf);
    ok(!hashes[h], n + ' 해시 중복: ' + (hashes[h] || ''));
    hashes[h] = n;
  });
  // 신규 15장 존재 + 기존 공유 아트와 다른 그림
  V13_NEW.forEach(function (n) { ok(ART_SET.has(n), '신규 일러스트 존재: ' + n); });
  DEDICATED.forEach(function (pair) {
    var a = sha256(fs.readFileSync(path.join(ART_DIR, pair[0] + '.webp')));
    var b = sha256(fs.readFileSync(path.join(ART_DIR, pair[1] + '.webp')));
    ok(a !== b, pair[0] + ' 는 ' + pair[1] + ' 과 다른 새 그림');
  });
  ok(CSS.indexOf('.bystander-bar') >= 0 && CSS.indexOf('.opt-btn.cr-opt') >= 0, 'v1.3.0 방관자 UI 스타일 존재');
});

/* =========================================================
 * 3. 희귀 조우 규칙 · 신규 던전
 * ========================================================= */
test('v1.3.0 희귀 조우 규칙: 드래곤(재해급 · 1.5% · 비밀방 2%) · 키메라(4%) · 트롤(5%) — 조우확률 대폭 낮음', function () {
  var R = DATA.rareEncounters;
  ok(R.dragon && R.chimera && R.troll, '희귀 조우 3종 정의');
  eq(R.dragon.mid, 'm_dragon', '드래곤'); eq(R.chimera.mid, 'm_chimera', '키메라'); eq(R.troll.mid, 'm_troll', '트롤');
  eq(R.dragon.dungeonId, 'ruins_deep', '드래곤 = 유적 심층');
  eq(R.chimera.dungeonId, 'abandoned_lab', '키메라 = 버려진 연금 연구실');
  eq(R.troll.dungeonId, 'wolf_forest', '트롤 = 늑대 숲');
  ok(R.dragon.chance > 0 && R.dragon.chance <= 0.02, '드래곤 조우 확률 1~2%: ' + R.dragon.chance);
  ok(R.dragon.secretRoom && R.dragon.secretRoom.chance > 0 && R.dragon.secretRoom.chance <= 0.02, '보물더미 비밀방 2% 이하: ' + (R.dragon.secretRoom && R.dragon.secretRoom.chance));
  ok(R.chimera.chance >= 0.03 && R.chimera.chance <= 0.05, '키메라 3~5%: ' + R.chimera.chance);
  ok(R.troll.chance >= 0.04 && R.troll.chance <= 0.06, '트롤 4~6%: ' + R.troll.chance);
  ok(R.dragon.chance < R.chimera.chance && R.dragon.chance < R.troll.chance, '드래곤이 가장 희귀');
  ok(R.dragon.tributeGold > 0 && R.dragon.killGold && R.dragon.killGold[1] > 0, '공물 골드 · 처치 대량 골드');
  ['m_relic', 'm_crystal', 'm_rare_ore'].forEach(function (id) { ok(DATA.monsterMap.m_dragon.drops.indexOf(id) >= 0, '드래곤 전설급 재료 드랍: ' + id); });
  eq(DATA.bystander.signalsPerBattle, 2, '방관자의 한마디 전투당 2회');
  ok(DATA.bystander.signals.cheer && DATA.bystander.signals.warn && DATA.bystander.signals.calm, '격려 · 경고 · 진정해 3종');
});

test('v1.3.0 신규 던전: 버려진 연금 연구실(중급 · bg_lab) · 기존 몬스터(태엽 톱니 쥐 · 약물 골렘) + 키메라 · 의뢰서 2종', function () {
  eq(DATA.dungeons.length, 10, '던전 10곳');
  var d = DATA.dungeonMap.abandoned_lab;
  ok(d, 'abandoned_lab 존재');
  eq(d.name, '버려진 연금 연구실', '이름');
  eq(d.tier, 3, '중급(tier 3)');
  eq(d.theme, 'lab', '테마 lab');
  eq(DATA.artThemes.lab, 'bg_lab', 'artThemes.lab → bg_lab');
  ok(ART_SET.has('bg_lab'), 'bg_lab.webp 존재');
  ok(d.monsters.indexOf('m_gear_mouse') >= 0, '태엽 톱니 쥐 배치');
  ok(d.monsters.indexOf('m_potion_golem') >= 0, '약물 골렘 배치');
  ok(d.strong.indexOf('m_potion_golem') >= 0, '강적 약물 골렘');
  ok(d.boss && DATA.monsterMap[d.boss], '보스 존재: ' + d.boss);
  eq(d.mimic, true, '중급 던전 미믹 등장');
  ok(d.materials.concat(d.loot).every(function (id) { return !!DATA.itemMap[id]; }), '재료 · 전리품 ID 전부 실존');
  ok(d.monsters.concat(d.strong, [d.boss]).every(function (id) { return !!DATA.monsterMap[id] && !DATA.monsterMap[id].rare; }), '일반 배치는 희귀 조우가 아닌 기존 몬스터만');
  var qs = DATA.quests.filter(function (q) { return q.dungeonId === 'abandoned_lab'; });
  ok(qs.length >= 2, '연구실 의뢰서 2종 이상: ' + qs.map(function (q) { return q.id; }).join(','));
  var sub = qs.filter(function (q) { return q.objective.type === 'subdue' && q.objective.target === '키메라'; })[0];
  ok(sub, '키메라 토벌 의뢰서');
});

/* =========================================================
 * 4. 엔진 — 희귀 조우
 * ========================================================= */
test('희귀 조우 확률: 유적 심층 전투 노드 rv<1.5% 에서만 드래곤 · 늑대 숲 5% 트롤 · 연구실 4% 키메라 · 일반 확률에선 안 나옴', function () {
  // 유적 심층: rv 0.5 → 일반 전투
  var c1 = mk(); addGold(c1, 100000);
  var exp1 = newExp(c1, 'q_ruins_deep');
  jumpToNode(c1, { kind: 'combat', mid: 'm_hollow_sentry' });
  eq(exp1.phase, 'battle', 'rv 0.5 에서는 일반 전투');
  ok(exp1.battle.enemies.every(function (e) { return e.mid !== 'm_dragon'; }), '드래곤 아님');
  // 유적 심층: rv 0.01 < 0.015 → 드래곤 pending
  var c2 = mk(); addGold(c2, 100000);
  var exp2 = newExp(c2, 'q_ruins_deep');
  c2.rv = 0.01;
  jumpToNode(c2, { kind: 'combat', mid: 'm_hollow_sentry' });
  eq(exp2.phase, 'choice', '드래곤 조우는 선택 대기');
  eq(exp2.pending.kind, 'dragon', 'pending kind dragon');
  ok(logHas(exp2, '재해급 조우'), '재해급 조우 로그');
  // 유적 심층이 아닌 곳(rv 0.001)에서는 드래곤이 안 나온다
  var c3 = mk(); addGold(c3, 100000); c3.rv = 0.001;
  var exp3 = newExp(c3, 'q_herb');
  jumpToNode(c3, { kind: 'combat', mid: 'm_slime' });
  eq(exp3.phase, 'battle', '약초밭은 희귀 조우 없음');
  // 늑대 숲: rv 0.045 < 0.05 → 트롤 / rv 0.06 → 일반
  var c4 = mk(); addGold(c4, 100000);
  var exp4 = newExp(c4, 'q_wolf_hunt');
  c4.rv = 0.045;
  jumpToNode(c4, { kind: 'combat', mid: 'm_wolf' });
  eq(exp4.phase, 'battle', '트롤 전투');
  ok(exp4.battle.enemies.some(function (e) { return e.mid === 'm_troll'; }), '트롤 등장 (5%)');
  ok(logHas(exp4, '희귀 조우'), '희귀 조우 로그');
  var c5 = mk(); addGold(c5, 100000); c5.rv = 0.06;
  var exp5 = newExp(c5, 'q_wolf_hunt');
  jumpToNode(c5, { kind: 'combat', mid: 'm_wolf' });
  ok(exp5.battle.enemies.every(function (e) { return e.mid !== 'm_troll'; }), 'rv 0.06 에선 트롤 없음');
  // 연구실: rv 0.03 < 0.04 → 키메라
  var c6 = mk(); addGold(c6, 100000);
  var exp6 = newExp(c6, 'q_lab_survey');
  c6.rv = 0.03;
  jumpToNode(c6, { kind: 'combat', mid: 'm_gear_mouse' });
  ok(exp6.battle && exp6.battle.enemies.some(function (e) { return e.mid === 'm_chimera'; }), '키메라 등장 (4%)');
});

test('보물더미 비밀방: 유적 심층 원정 구성에만 2% 확률로 dragon 노드 추가 · 전용 아트 · 3선택지', function () {
  // rv 0.01 → 비밀방 확률(0.02) 통과 → 노드 포함
  var c1 = mk(); addGold(c1, 100000); c1.rv = 0.01;
  var exp1 = newExp(c1, 'q_ruins_deep');
  ok(exp1.nodes.some(function (n) { return n.kind === 'dragon' && n.source === 'lair'; }), '유적 심층에 보물더미 비밀방 노드');
  // rv 0.5 → 비밀방 없음 / 다른 던전에도 없음
  var c2 = mk(); addGold(c2, 100000);
  var exp2 = newExp(c2, 'q_ruins_deep');
  ok(!exp2.nodes.some(function (n) { return n.kind === 'dragon'; }), '일반 확률에서는 비밀방 없음');
  var c3 = mk(); addGold(c3, 100000); c3.rv = 0.01;
  var exp3 = newExp(c3, 'q_herb');
  ok(!exp3.nodes.some(function (n) { return n.kind === 'dragon'; }), '약초밭에는 비밀방 없음');
  // 비밀방 진입 → pending
  c2.rv = 0.5;
  jumpToNode(c2, { kind: 'dragon', source: 'lair', mid: 'm_dragon' });
  eq(exp2.pending && exp2.pending.kind, 'dragon', '드래곤 pending');
  ok(exp2.pending.title.indexOf('보물더미 비밀방') >= 0, '제목: ' + exp2.pending.title);
  eq(exp2.pending.art, 'm_dragon', '전용 아트 m_dragon');
  eq(exp2.pending.options.map(function (o) { return o.id; }).join(','), 'fight,tribute,flee', '전투 · 공물 · 도주 3선택지');
});

test('드래곤 전투: d20 성공 시 선제 이점 · 실패 시 불리 · 전투 시작', function () {
  function dragonFight(rv) {
    var c = mk(); addGold(c, 100000);
    var exp = newExp(c, 'q_ruins_deep');
    c.rv = 0.01;
    jumpToNode(c, { kind: 'combat', mid: 'm_hollow_sentry' });
    eq(exp.pending.kind, 'dragon');
    c.rv = rv;
    var res = c.eng.choose(c.st, 'fight', c.st.members[0].id, c.T);
    return { c: c, exp: exp, res: res };
  }
  var good = dragonFight(0.99); // d20 20 → 대성공 → 선제 이점 2 (적 체력 75%)
  ok(good.res.ok && good.res.roll.result === 'great', '전투 판정 대성공');
  eq(good.exp.phase, 'battle', '전투 돌입');
  eq(good.exp.battle.enemies.length, 1, '드래곤 단독');
  eq(good.exp.battle.enemies[0].mid, 'm_dragon', '고대 드래곤');
  var baseHp = Math.round(100 * DATA.tierScale[4] * 1.4);
  eq(good.exp.battle.enemies[0].maxHp, Math.round(baseHp * 0.75), '대성공 선제 이점: 적 체력 75%');
  ok(logHas(good.exp, '선제 이점'), '선제 이점 로그');
  var bad = dragonFight(0.0); // d20 1 → 실패 → 불리
  ok(bad.res.ok && bad.res.roll.result === 'fail', '전투 판정 실패');
  eq(bad.exp.phase, 'battle', '그래도 전투');
  eq(bad.exp.battle.enemies[0].maxHp, baseHp, '실패 시 적 체력 그대로(불리)');
  ok(bad.exp.battle.enemies[0].atk > good.exp.battle.enemies[0].atk, '실패 시 적 공격력 상승');
});

test('드래곤 공물: 성공 시 골드·전리품 차감 후 전투 없이 통과 · 대성공은 전설 재료 · 부족한 공물은 DC 상승', function () {
  var c = mk(); addGold(c, 100000);
  var exp = newExp(c, 'q_ruins_deep');
  c.rv = 0.01;
  jumpToNode(c, { kind: 'combat', mid: 'm_hollow_sentry' });
  exp.loot.gold = 200; exp.loot.items = [{ itemId: 'm_bone', count: 2 }];
  c.rv = 0.99; // 대성공
  var res = c.eng.choose(c.st, 'tribute', c.st.members[0].id, c.T);
  ok(res.ok && res.dragon === 'tribute', '공물 선택');
  eq(res.roll.result, 'great', '대성공');
  eq(res.roll.dc, 10, '충분한 공물(120G + 전리품) DC 10');
  eq(res.paidGold, 120, '골드 120G 지불');
  eq(exp.loot.gold, 80, '골드 차감 (200 → 80)');
  eq(exp.loot.items[0].count, 1, '전리품 1개 차감');
  ok(exp.loot.items.some(function (it) { return it.itemId === 'm_relic' || it.itemId === 'm_crystal'; }), '대성공 시 전설 재료 1개');
  eq(exp.phase !== 'battle' && !exp.battle, true, '전투 없음');
  ok(logHas(exp, '전투 없이 통과'), '통과 로그');
  // 부족한 공물 → DC 상승 (골드 10 + 전리품 없음 → 10 + 3 + 2 = 15)
  var c2 = mk(); addGold(c2, 100000);
  var exp2 = newExp(c2, 'q_ruins_deep');
  c2.rv = 0.01;
  jumpToNode(c2, { kind: 'combat', mid: 'm_hollow_sentry' });
  exp2.loot.gold = 10; exp2.loot.items = [];
  c2.rv = 0.0; // d20 1 → 실패
  var res2 = c2.eng.choose(c2.st, 'tribute', c2.st.members[0].id, c2.T);
  eq(res2.roll.dc, 15, '부족한 공물 DC 15 (기본 10 + 골드 부족 3 + 전리품 없음 2)');
  eq(res2.roll.result, 'fail', '공물 실패');
  eq(exp2.phase, 'battle', '공물 실패 시 드래곤이 달려든다');
  ok(logHas(exp2, '공물이 마음에 들지 않았'), '실패 로그');
});

test('드래곤 도주: d20 성공 시 통과 · 실패 시 화염 브레스 피해 + 전투', function () {
  var c = mk(); addGold(c, 100000);
  var exp = newExp(c, 'q_ruins_deep');
  c.rv = 0.01;
  jumpToNode(c, { kind: 'combat', mid: 'm_hollow_sentry' });
  c.rv = 0.99;
  var res = c.eng.choose(c.st, 'flee', c.st.members[0].id, c.T);
  ok(res.ok && res.escaped === true, '도주 성공');
  eq(exp.battle, null, '전투 없음');
  ok(exp.idx > 1, '다음 노드로 진행');
  // 실패
  var c2 = mk(); addGold(c2, 100000);
  var exp2 = newExp(c2, 'q_ruins_deep');
  c2.rv = 0.01;
  jumpToNode(c2, { kind: 'combat', mid: 'm_hollow_sentry' });
  c2.rv = 0.0; // d20 1 → 실패
  var m = exp2.members[0], hp0 = m.hp;
  var res2 = c2.eng.choose(c2.st, 'flee', m.id, c2.T);
  ok(res2.ok && res2.escaped === false, '도주 실패');
  eq(exp2.phase, 'battle', '화염 브레스 후 전투');
  ok(m.down || m.hp < hp0, '화염 브레스 피해');
  ok(logHas(exp2, '화염 브레스'), '브레스 로그');
});

test('드래곤 처치: 전설급 재료 전부 확정 드랍 + 대량 골드(320~640G)', function () {
  var c = mk(); addGold(c, 100000);
  var exp = newExp(c, 'q_ruins_deep');
  c.rv = 0.01;
  jumpToNode(c, { kind: 'combat', mid: 'm_hollow_sentry' });
  c.rv = 0.5;
  c.eng.choose(c.st, 'fight', c.st.members[0].id, c.T);
  var dr = exp.battle.enemies[0];
  eq(dr.mid, 'm_dragon', '드래곤');
  dr.hp = 1; dr.maxHp = 100; dr.eva = 0; dr.atk = 0;
  exp.members[0].stats.hit = 95; exp.members[0].hp = 999; exp.members[0].maxHp = 999;
  exp.loot.gold = 0;
  c.rv = 0.01;
  battleRound(c);
  ok(!exp.battle || exp.phase !== 'battle', '드래곤 처치');
  ok(logHas(exp, '고대 드래곤의 전리품'), '전리품 로그');
  ['m_relic', 'm_crystal', 'm_rare_ore'].forEach(function (id) {
    ok(exp.loot.items.some(function (it) { return it.itemId === id; }), '드래곤 전리품 확정 드랍: ' + id);
  });
  ok(exp.loot.gold >= 320, '대량 골드 보너스(드래곤 killGold 320~640): ' + exp.loot.gold);
});

test('키메라: 턴마다 독 분사 → 화염 숨결 → 물리 강타 순환', function () {
  var c = mk(); addGold(c, 100000);
  var exp = newExp(c, 'q_lab_survey');
  c.rv = 0.5;
  jumpToNode(c, { kind: 'strong', mid: 'm_chimera' });
  eq(exp.phase, 'battle', '키메라 전투');
  var ch = exp.battle.enemies[0];
  eq(ch.mid, 'm_chimera', '키메라');
  eq(ch.pattern, 'chimera', '패턴 플래그');
  // 파티는 버티게, 키메라는 죽지 않게, 적 공격력은 낮춰 로그만 확인
  exp.members[0].hp = 9999; exp.members[0].maxHp = 9999; exp.members[0].stats.hit = 0; // 파티 공격은 빗나감
  ch.hp = 9999; ch.maxHp = 9999; ch.atk = 5;
  battleRound(c); // round 1 → 독
  ok(logHas(exp, '독 분사'), '1턴: 독 분사 (' + lastLogs(exp, 4) + ')');
  battleRound(c); // round 2 → 화염
  ok(logHas(exp, '화염 숨결'), '2턴: 화염 숨결 (' + lastLogs(exp, 4) + ')');
  battleRound(c); // round 3 → 물리 강타
  ok(logHas(exp, '물리 강타'), '3턴: 물리 강타 (' + lastLogs(exp, 4) + ')');
  battleRound(c); // round 4 → 다시 독
  eq(exp.log.filter(function (l) { return (l.text || '').indexOf('독 분사') >= 0; }).length, 2, '4턴: 다시 독 분사');
});

test('트롤: 매 턴 체력 재생 · 화염 속성 공격을 맞은 턴은 재생이 억제된다', function () {
  // 재생 (화염 아님)
  function trollSetup(useFire) {
    var c = mk(); addGold(c, 100000);
    if (useFire) giveGear(c, c.st.members[0].id, 'w_sword_flame_d');
    var exp = newExp(c, 'q_wolf_hunt');
    c.rv = 0.5;
    jumpToNode(c, { kind: 'strong', mid: 'm_troll' });
    return { c: c, exp: exp };
  }
  var a = trollSetup(false);
  var ta = a.exp.battle.enemies[0];
  eq(ta.mid, 'm_troll', '트롤'); ok(ta.regen > 0, '재생 수치');
  ta.hp = 200; ta.maxHp = 400; ta.atk = 0; ta.eva = 0; ta.def = 0;
  ta.hp = Math.min(ta.hp, ta.maxHp);
  var hpBeforeA = ta.hp;
  battleRound(a.c);
  ok(ta.hp > hpBeforeA, '재생으로 체력 증가 (' + hpBeforeA + ' → ' + ta.hp + ')');
  ok(logHas(a.exp, '상처가 아물었다'), '재생 로그');
  eq(Math.round(400 * ta.regen), 32, '재생량 = 최대 체력 400 × 재생 8% = 32');
  ok(logHas(a.exp, '(+32 HP)'), '재생 로그에 +32 HP');
  // 화염 속성 공격 → 재생 억제
  var b = trollSetup(true);
  var tb = b.exp.battle.enemies[0];
  tb.hp = 200; tb.maxHp = 400; tb.atk = 0; tb.eva = 0; tb.def = 0;
  var hpBeforeB = tb.hp;
  battleRound(b.c);
  ok(logHas(b.exp, '재생이 화염 공격에 억제'), '화염 재생 억제 로그 (' + lastLogs(b.exp, 5) + ')');
  ok(!logHas(b.exp, '상처가 아물었다'), '억제된 턴에는 재생 없음');
  ok(tb.hp < hpBeforeB, '억제 시 체력이 회복되지 않고 피해만 (' + hpBeforeB + ' → ' + tb.hp + ')');
});

/* =========================================================
 * 5. 엔진 — 제3자(방관자) 개입
 * ========================================================= */
test('방관자의 한마디: 전투당 2회 · 쿨다운 · 성공 시 소폭 버프(격려/경고/진정해) · 실패 시 말풍선만', function () {
  var c = mk(); addGold(c, 100000);
  var exp = newExp(c, 'q_herb');
  c.rv = 0.5;
  jumpToNode(c, { kind: 'combat', mid: 'm_slime' });
  eq(exp.phase, 'battle');
  var sg = exp.battle.signals;
  eq(sg.left, DATA.bystander.signalsPerBattle, '전투당 2회');
  eq(c.eng.sigBuff(exp.battle, 'cheer'), false, '처음엔 버프 없음');
  // 성공 (rv 0.01 < 확률)
  c.rv = 0.01;
  var r1 = c.eng.bystanderSignal(c.st, 'cheer', c.T);
  ok(r1.ok && r1.success === true, '격려 성공');
  eq(r1.left, 1, '횟수 차감');
  ok(logHas(exp, '[방관자의 한마디]'), '방관자의 한마디 로그');
  ok(logHas(exp, '격려'), '격려 로그');
  eq(c.eng.sigBuff(exp.battle, 'cheer'), true, '격려 버프 활성');
  ok(exp.battle.signals.buffs.cheer === exp.battle.round + DATA.bystander.signalRounds, '버프 지속 2턴');
  // 쿨다운 중 거부
  var r2 = c.eng.bystanderSignal(c.st, 'warn', c.T + 100);
  ok(!r2.ok, '쿨다운 중에는 사용 불가: ' + r2.msg);
  eq(exp.battle.signals.left, 1, '쿨다운 실패는 횟수 차감 없음');
  // 쿨다운 후 두 번째 성공
  c.T += DATA.bystander.signalCooldownMs + 10;
  c.rv = 0.01;
  var r3 = c.eng.bystanderSignal(c.st, 'warn', c.T);
  ok(r3.ok && r3.success, '두 번째 성공');
  eq(r3.left, 0, '횟수 소진');
  ok(c.eng.sigBuff(exp.battle, 'warn'), '경고 버프');
  // 모두 소진
  c.T += DATA.bystander.signalCooldownMs + 10;
  var r4 = c.eng.bystanderSignal(c.st, 'calm', c.T);
  ok(!r4.ok, '전투당 2회 소진 후 사용 불가: ' + r4.msg);
  // 버프 만료
  exp.battle.round = exp.battle.signals.buffs.cheer + 1;
  eq(c.eng.sigBuff(exp.battle, 'cheer'), false, '2턴 지나면 버프 만료');
  // 실패 시: 버프 없음 + 말풍선만 (큰 페널티 없음)
  var c2 = mk(); addGold(c2, 100000);
  var exp2 = newExp(c2, 'q_herb');
  c2.rv = 0.5;
  jumpToNode(c2, { kind: 'combat', mid: 'm_slime' });
  c2.rv = 0.99; // 실패
  var m2 = exp2.members[0];
  var hp2 = m2.hp, atk2 = m2.stats.atk;
  var f1 = c2.eng.bystanderSignal(c2.st, 'calm', c2.T);
  ok(f1.ok && f1.success === false, '실패');
  eq(f1.left, 1, '실패해도 1회 차감');
  ok(!exp2.battle.signals.buffs.calm, '실패 시 버프 없음');
  eq(m2.hp, hp2, '큰 페널티 없음 (체력 변화 없음)');
  eq(m2.stats.atk, atk2, '스탯 변화 없음');
  ok(m2.bubble && m2.bubble.until > c2.T, '말풍선으로 가볍게 튕기는 연출');
  ok(logHas(exp2, '[방관자의 한마디]'), '실패 로그');
  // 전투 중이 아니면 불가
  var c3 = mk(); var exp3 = newExp(c3, 'q_herb');
  eq(exp3.phase, 'move');
  ok(!c3.eng.bystanderSignal(c3.st, 'cheer', c3.T).ok, '전투 중에만 사용');
});

test('물약 제안: 기본 확정 적용 · 의심병만 낮은 확률로 거부(말풍선) · 겁쟁이는 돌발 말풍선만', function () {
  // (1) 일반: 가장 위험한 파티원에게 확정 적용
  var c = mk(); addGold(c, 100000);
  var exp = newExp(c, 'q_herb');
  c.rv = 0.5;
  jumpToNode(c, { kind: 'combat', mid: 'm_slime' });
  var pm = c.st.members[0];
  for (var i = 0; i < pm.consumables.length; i++) pm.consumables[i] = null; // 개인 슬롯 비움 → 공용 배낭
  c.st.bag = [{ itemId: 'c_potion', count: 2 }];
  var m = exp.members[0];
  m.hp = 10; m.maxHp = 100;
  c.rv = 0.5;
  var r = c.eng.suggestPotion(c.st, c.T);
  ok(r.ok && r.gave === true, '물약 제안 적용');
  eq(r.from, 'bag', '공용 배낭에서 사용');
  eq(m.hp, 50, '최대 체력 40% 회복 (10 → 50)');
  eq(c.eng.bagCount(c.st, 'c_potion'), 1, '물약 1개 소모');
  // (2) 의심병: 낮은 확률로 거부 (rv 0.01 < 의심병 확률 20%)
  var c2 = mk(); addGold(c2, 100000);
  c2.st.members[0].quirks.push('suspicious');
  var exp2 = newExp(c2, 'q_herb');
  var pm2 = c2.st.members[0];
  for (var j = 0; j < pm2.consumables.length; j++) pm2.consumables[j] = null;
  c2.st.bag = [{ itemId: 'c_potion', count: 2 }];
  c2.rv = 0.5;
  jumpToNode(c2, { kind: 'combat', mid: 'm_slime' });
  var m2 = exp2.members[0];
  m2.hp = 10; m2.maxHp = 100;
  c2.rv = 0.01;
  var r2 = c2.eng.suggestPotion(c2.st, c2.T);
  ok(r2.ok && r2.refused === true && r2.gave === false, '의심병 거부');
  eq(m2.hp, 10, '거부 시 회복 없음');
  eq(c2.eng.bagCount(c2.st, 'c_potion'), 2, '물약 소모 없음');
  ok(logHas(exp2, '[의심병]'), '의심병 로그');
  ok(m2.bubble && m2.bubble.text.length > 0, '의심병 말풍선');
  // 같은 의심병이라도 높은 rv 면 거부하지 않는다 (낮은 확률)
  c2.rv = 0.5;
  var r2b = c2.eng.suggestPotion(c2.st, c2.T);
  ok(r2b.ok && r2b.gave === true, '의심병이어도 대개는 확정 적용');
  // (3) 겁쟁이: 돌발 말풍선 (효과는 확정)
  var c3 = mk(); addGold(c3, 100000);
  c3.st.members[0].quirks.push('coward');
  var exp3 = newExp(c3, 'q_herb');
  var pm3 = c3.st.members[0];
  for (var k = 0; k < pm3.consumables.length; k++) pm3.consumables[k] = null;
  c3.st.bag = [{ itemId: 'c_potion', count: 1 }];
  c3.rv = 0.5;
  jumpToNode(c3, { kind: 'combat', mid: 'm_slime' });
  var m3 = exp3.members[0];
  m3.hp = 10; m3.maxHp = 100;
  c3.rv = 0.1; // < 0.25 → 겁쟁이 돌발 말풍선
  var r3 = c3.eng.suggestPotion(c3.st, c3.T);
  ok(r3.ok && r3.gave === true, '겁쟁이여도 물약은 적용');
  eq(m3.hp, 50, '회복은 확정 적용');
  ok(logHas(exp3, '💬'), '겁쟁이 돌발 말풍선 로그');
});

test('갈림길 확정 선택: 위험 경로 확정 보상·체력 소모 · 안전 기본 · 야영 휴식/강행군 · 비밀문 조사', function () {
  // cr_route — 위험한 지름길: 확정 골드 + 재료 1 + 체력 5% 소모 (주사위 없음)
  var c = mk(); addGold(c, 100000);
  var exp = newExp(c, 'q_herb'); // tier 1
  c.rv = 0.5;
  jumpToNode(c, { kind: 'crossroad', cid: 'cr_route' });
  eq(exp.phase, 'choice', '갈림길 선택 대기');
  eq(exp.pending.kind, 'crossroad', 'pending kind crossroad');
  eq(exp.pending.options.map(function (o) { return o.id + (o.auto ? '*' : ''); }).join(','), 'safe*,risky', '안전이 방치 기본(auto)');
  var gold0 = exp.loot.gold, items0 = exp.loot.items.length, hp0 = exp.members[0].hp, maxHp0 = exp.members[0].maxHp;
  var res = c.eng.choose(c.st, 'risky', null, c.T);
  ok(res.ok && res.crossroad === 'cr_route' && res.choice === 'risky', '위험 경로 선택');
  eq(res.roll, undefined, '주사위 판정 없음 (확정)');
  eq(exp.loot.gold - gold0, 20, '확정 골드 = goldBase 10 + goldPerTier 10 × tier 1');
  eq(exp.loot.items.length - items0, 1, '재료 1개 확정 획득');
  eq(hp0 - exp.members[0].hp, Math.ceil(maxHp0 * 0.05), '파티 전원 체력 5% 소모');
  ok(logHas(exp, '[방관자 선택]'), '방관자 선택 로그');
  eq(exp.pending, null, '다음 노드로 확정 이동');
  // 안전한 길: 변화 없음
  var c2 = mk(); addGold(c2, 100000);
  var exp2 = newExp(c2, 'q_herb');
  jumpToNode(c2, { kind: 'crossroad', cid: 'cr_route' });
  var g2 = exp2.loot.gold, h2 = exp2.members[0].hp;
  c2.eng.choose(c2.st, 'safe', null, c2.T);
  eq(exp2.loot.gold, g2, '안전한 길: 골드 변화 없음');
  eq(exp2.members[0].hp, h2, '안전한 길: 체력 변화 없음');
  // cr_camp — 야영 휴식: 25% 회복 · 상태이상 해소 · 다음 이동 1구간 지연
  var c3 = mk(); addGold(c3, 100000);
  var exp3 = newExp(c3, 'q_herb');
  jumpToNode(c3, { kind: 'crossroad', cid: 'cr_camp' });
  var m3 = exp3.members[0];
  m3.hp = 20; m3.maxHp = 100; m3.status.poison = 3;
  c3.eng.choose(c3.st, 'rest', null, c3.T);
  eq(m3.hp, 45, '야영 휴식: 25% 회복 (20 → 45)');
  eq(m3.status.poison, 0, '상태이상 해소');
  ok(logHas(exp3, '야영의 여운'), '다음 이동 1구간 지연 로그');
  // cr_camp — 강행군: 체력 8% 소모 · 다음 이동 1구간 건너뜀
  var c4 = mk(); addGold(c4, 100000);
  var exp4 = newExp(c4, 'q_herb');
  jumpToNode(c4, { kind: 'crossroad', cid: 'cr_camp' });
  var m4 = exp4.members[0], hp4 = m4.hp, maxHp4 = m4.maxHp;
  c4.eng.choose(c4.st, 'push', null, c4.T);
  eq(hp4 - m4.hp, Math.ceil(maxHp4 * 0.08), '강행군: 체력 8% 소모');
  ok(logHas(exp4, '강행군'), '강행군 로그');
  // cr_secret — 비밀문 조사: 확정 보상(골드 + 재료) + 함정 4% 피해 / 지나치기: 변화 없음
  var c5 = mk(); addGold(c5, 100000);
  var exp5 = newExp(c5, 'q_herb');
  jumpToNode(c5, { kind: 'crossroad', cid: 'cr_secret' });
  var g5 = exp5.loot.gold, hp5 = exp5.members[0].hp, maxHp5 = exp5.members[0].maxHp;
  c5.eng.choose(c5.st, 'inspect', null, c5.T);
  eq(exp5.loot.gold - g5, 24, '비밀문 금고: goldBase 12 + goldPerTier 12 × tier 1');
  eq(hp5 - exp5.members[0].hp, Math.ceil(maxHp5 * 0.04), '함정: 체력 4% 소모');
  var c6 = mk(); addGold(c6, 100000);
  var exp6 = newExp(c6, 'q_herb');
  jumpToNode(c6, { kind: 'crossroad', cid: 'cr_secret' });
  var g6 = exp6.loot.gold, hp6 = exp6.members[0].hp;
  c6.eng.choose(c6.st, 'skip', null, c6.T);
  eq(exp6.loot.gold, g6, '지나치기: 변화 없음'); eq(exp6.members[0].hp, hp6, '지나치기: 체력 변화 없음');
});

test('방관자 자동 진행: 방치(autoChoose)는 안전한 기본 선택 · tick 은 옵션 켜짐 + 대기시간 초과 시에만 자동 선택 · 기본은 대기', function () {
  // autoChoose → safe(기본) 선택 + [방치 자동 선택] 로그
  var c = mk(); addGold(c, 100000);
  var exp = newExp(c, 'q_herb');
  jumpToNode(c, { kind: 'crossroad', cid: 'cr_route' });
  var g0 = exp.loot.gold;
  c.eng.autoChoose(c.st, exp, c.T);
  ok(logHas(exp, '[방치 자동 선택]'), '방치 자동 선택 로그');
  eq(exp.loot.gold, g0, '기본 선택 = 안전한 길 (보상 없음 · 피해 없음)');
  eq(exp.pending, null, '자동으로 다음 노드 진행');
  // tick 기본(옵션 없음): 대기시간이 지나도 멈춰 있음
  var c2 = mk(); addGold(c2, 100000);
  var exp2 = newExp(c2, 'q_herb');
  jumpToNode(c2, { kind: 'crossroad', cid: 'cr_route' });
  var idxAt = exp2.idx;
  ok(exp2.pending && exp2.pending.autoAt > c2.T, 'autoAt 대기 시간 설정');
  c2.T = exp2.pending.autoAt + 1000;
  c2.eng.tick(c2.st, c2.T);
  eq(exp2.phase, 'choice', '옵션 없이 tick 은 대기 유지');
  eq(exp2.idx, idxAt, '진행 안 됨');
  // 옵션 켜짐 + 시간 초과 → 기본 선택으로 자동 진행
  c2.eng.tick(c2.st, c2.T, { bystanderAuto: true });
  ok(logHas(exp2, '[방치 자동 선택]'), '자동 진행 로그');
  eq(exp2.pending, null, '자동 진행 완료');
  // 시간이 아직 안 됐으면 자동 진행 안 함
  var c3 = mk(); addGold(c3, 100000);
  var exp3 = newExp(c3, 'q_herb');
  jumpToNode(c3, { kind: 'crossroad', cid: 'cr_route' });
  c3.eng.tick(c3.st, exp3.pending.autoAt - 1000, { bystanderAuto: true });
  eq(exp3.phase, 'choice', '대기 시간 전에는 자동 진행 없음');
  // 앱을 꺼 둔 방치(advance)에서는 갈림길도 자동으로 지나간다
  var c4 = mk(); addGold(c4, 100000);
  var exp4 = newExp(c4, 'q_herb');
  jumpToNode(c4, { kind: 'crossroad', cid: 'cr_route' });
  c4.T += 10 * 60 * 1000;
  c4.eng.advance(c4.st, c4.T);
  ok(!c4.st.expedition || exp4.pending === null, '방치(advance)에서도 갈림길 자동 진행');
});

test('모든 던전에 방관자 갈림길 노드 포함 (입문 1개 · 중급 이상 2개) · 탐험 구성에 3종 갈림길 배치', function () {
  var c = mk(); addGold(c, 100000);
  c.st.counters.completions = 100; // 전체 해금
  DATA.dungeons.forEach(function (d) {
    var r = c.eng.startExpedition(c.st, { id: 'qm_' + d.id, title: d.name + ' 점검', dungeonId: d.id, type: '던전', tier: d.tier, risk: d.tier, desc: '', hint: '', objective: { type: 'clear', count: 1, label: '점검' }, rewardText: '', gold: [10, 20] }, c.T);
    if (!r.ok) throw new Error(d.id + ' start failed: ' + r.msg);
    var exp = c.st.expedition;
    var crs = exp.nodes.filter(function (n) { return n.kind === 'crossroad'; });
    eq(crs.length, d.tier >= 3 ? 2 : 1, d.name + ' 갈림길 노드 수');
    crs.forEach(function (n) { ok(DATA.crossroadMap[n.cid], d.name + ' 갈래 id 실존: ' + n.cid); });
    c.st.expedition = null;
  });
  eq(DATA.crossroads.length, 3, '갈림길 3종 (길 · 야영 · 비밀문)');
  DATA.crossroads.forEach(function (cr) {
    eq(cr.options.length, 2, cr.id + ' 선택지 2개');
    eq(cr.options.filter(function (o) { return o.auto; }).length, 1, cr.id + ' 방치 기본 선택 1개');
    cr.options.forEach(function (o) { ok(o.desc && o.desc.indexOf('확정:') === 0, cr.id + ' ' + o.id + ' 확정 효과 설명'); });
  });
});

/* =========================================================
 * 6. 화면(jsdom) — 방관자 개입 UI
 * ========================================================= */
function boot(save, t0) {
  var errors = [];
  var dom = new JSDOM(HTML, { url: 'https://appassets.androidplatform.net/assets/index.html', runScripts: 'outside-only', pretendToBeVisual: true });
  var w = dom.window;
  w.addEventListener('error', function (e) { errors.push(String(e.message)); });
  w.console.error = function () { errors.push(Array.prototype.join.call(arguments, ' ')); };
  var vibrated = [];
  w.navigator.vibrate = function (p) { vibrated.push(p); return true; };
  w.Audio = function () { return { volume: 0, loop: false, preload: '', play: function () { return Promise.resolve(); }, pause: function () { } }; };
  w.HTMLElement.prototype.getBoundingClientRect = function () { return { left: 40, top: 120, right: 140, bottom: 220, width: 100, height: 100 }; };
  w.__LPF_NO_AUTOSTART = true;
  var T = t0 || T0;
  w.localStorage.clear();
  if (save) w.localStorage.setItem(SAVE_KEY, save);
  w.eval(DATA_SRC); w.eval(ENGINE_SRC); w.eval(AUDIO_SRC); w.eval(APP_SRC);
  var App = w.LPFApp;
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
    exp.nodes = [{ kind: 'travel', dur: 0, text: '이동' }, node, { kind: 'travel', dur: 999999, text: '끝' }];
    exp.idx = 0; exp.phase = 'move'; exp.nextAt = T; exp.battle = null; exp.pending = null;
    step(1);
  }
  return { dom: dom, w: w, d: d, App: App, errors: errors, q: q, qa: qa, click: click, step: step, bootToHub: bootToHub, jumpToNode: jumpToNode,
    vibrated: vibrated, getT: function () { return T; } };
}

test('UI v1.3.0: 갈림길 화면 — 방관자 태그 · 확정 선택 카드 · 자동 카운트다운 · 선택 시 확정 이동', function () {
  if (!JSDOM) { ok(true, 'jsdom 없음 — 건너뜀'); return; }
  var b = boot(); b.bootToHub();
  b.click('[data-act="accept-quest"]');
  var exp = b.App.state.expedition;
  b.jumpToNode({ kind: 'crossroad', cid: 'cr_route' });
  eq(exp.phase, 'choice', '갈림길 선택 대기');
  ok(b.q('.eb-prompt.bystander-prompt'), '방관자 프롬프트');
  ok(b.q('.eb-tag').textContent.indexOf('제3자(방관자) 개입') >= 0, '방관자 태그');
  ok(b.q('.eb-auto-note'), '자동 진행 카운트다운 안내');
  eq(b.qa('.opt-btn.cr-opt').length, 2, '확정 선택 카드 2개');
  ok(b.q('.opt-btn.cr-opt.auto-opt .opt-tag.auto'), '방치 기본 선택지 표시');
  ok(!b.q('.opt-btn .opt-odds'), '확정 선택에는 주사위 확률 배지 없음');
  eq(b.qa('.p-card.selectable').length, 0, '갈림길에서는 담당 지정 없음');
  var gold0 = exp.loot.gold;
  var risky = b.qa('.opt-btn.cr-opt').filter(function (el) { return el.getAttribute('data-id') === 'risky'; })[0];
  ok(risky, '위험 경로 버튼');
  risky.click();
  eq(exp.loot.gold - gold0, 20, '위험 경로 확정 골드 지급');
  ok(exp.pending === null || exp.pending.kind !== 'crossroad', '선택 후 확정 이동');
  eq(b.errors.length, 0, '오류 없음: ' + b.errors.join(' / '));
});

test('UI v1.3.0: 전투 중 방관자의 한마디 바(격려/경고/진정해) · 물약 제안 버튼 · 자동 토글 저장', function () {
  if (!JSDOM) { ok(true, 'jsdom 없음 — 건너뜀'); return; }
  var b = boot(); b.bootToHub();
  b.click('[data-act="accept-quest"]');
  var exp = b.App.state.expedition;
  b.jumpToNode({ kind: 'strong', mid: 'm_chimera' });
  eq(exp.phase, 'battle', '전투 시작');
  ok(b.q('.bystander-bar'), '방관자의 한마디 바');
  eq(b.qa('.sig-btn').length, 3, '격려 · 경고 · 진정해 3버튼');
  ok(b.q('.sig-btn.sig-cheer') && b.q('.sig-btn.sig-warn') && b.q('.sig-btn.sig-calm'), '버튼별 클래스');
  ok(b.q('.bystander-bar').textContent.indexOf('2/2회') >= 0, '전투당 2회 표시');
  ok(b.q('[data-act="suggest-potion"]'), '물약 제안 버튼');
  ok(b.q('[data-act="smoke"]').textContent.indexOf('연막탄 제안') >= 0, '연막탄 제안 버튼');
  var left0 = exp.battle.signals.left;
  b.click('.sig-btn.sig-cheer');
  eq(exp.battle.signals.left, left0 - 1, '한마디 사용 시 횟수 차감');
  ok(exp.log.some(function (l) { return l.text.indexOf('[방관자의 한마디]') >= 0; }), '방관자의 한마디 로그');
  ok(b.q('.bystander-bar').textContent.indexOf('1/2회') >= 0, '남은 횟수 갱신');
  // 개인 슬롯 물약이 있으니 제안 → 회복
  var m = exp.members[0];
  m.hp = 10;
  b.App.render();
  b.click('[data-act="suggest-potion"]');
  ok(m.hp > 10, '물약 제안으로 회복 (' + m.hp + ')');
  // 자동 토글 → 저장
  var btn = b.q('[data-act="bystander-auto"].bs-auto-btn');
  ok(btn && btn.textContent.indexOf('자동 ON') >= 0, '탐험 상단 자동 ON 토글');
  btn.click();
  eq(b.w.localStorage.getItem(BYSTANDER_KEY), '0', '자동 OFF 저장');
  ok(b.q('[data-act="bystander-auto"].bs-auto-btn').textContent.indexOf('OFF') >= 0, '자동 OFF 표시');
  eq(b.errors.length, 0, '오류 없음: ' + b.errors.join(' / '));
});

test('UI v1.3.0: 드래곤 조우 화면 — 전용 아트 · 3선택지(전투/공물/도주) · 확률 배지', function () {
  if (!JSDOM) { ok(true, 'jsdom 없음 — 건너뜀'); return; }
  var b = boot(); b.bootToHub();
  b.click('[data-act="accept-quest"]');
  var exp = b.App.state.expedition;
  b.jumpToNode({ kind: 'dragon', source: 'lair', mid: 'm_dragon' });
  eq(exp.phase, 'choice');
  ok(b.q('.eb-art') && b.q('.eb-art').getAttribute('src').indexOf('art/m_dragon.webp') >= 0, '드래곤 전용 아트');
  ok(b.q('.eb-prompt').textContent.indexOf('보물더미 비밀방') >= 0, '비밀방 제목');
  eq(b.qa('.opt-btn').length, 3, '전투 · 공물 · 도주 3선택지');
  ok(b.qa('.opt-btn .opt-odds').length >= 3, 'd20 확률 배지');
  ok(b.q('.eb-assignee'), '담당 지정 가능');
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
  console.log('=== 리틀 포켓 판타지 v1.3.0 — 희귀 조우 · 방관자 개입 테스트 ===');
  console.log('통과 ' + passed + '건 · 실패 ' + failed + '건 (전체 ' + (passed + failed) + '건)');
  if (failures.length) {
    failures.forEach(function (f) { console.log('✗ ' + f.name + '\n    ' + f.msg); });
    process.exit(1);
  }
})();
