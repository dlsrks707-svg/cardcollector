/*
 * 리틀 포켓 판타지 v1.2.0 — 팬스킹풍 각진 팝아트 카툰 아트 전면 교체 검증 테스트
 * 실행: node tests/v12.test.js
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

var passed = 0, failed = 0, failures = [], queue = [];
function test(name, fn) { queue.push({ name: name, fn: fn }); }
function ok(c, msg) { assert.ok(c, msg); }
function eq(a, b, msg) { assert.strictEqual(a, b, msg + ' (actual ' + JSON.stringify(a) + ', expected ' + JSON.stringify(b) + ')'); }

// v1.2.0 최종 일러스트 매핑 75종 (v1.1.0 과 1:1 동일한 파일명)
var BG = ['bg_title', 'bg_tavern', 'bg_field', 'bg_indoor', 'bg_forest', 'bg_camp', 'bg_swamp', 'bg_mine', 'bg_library', 'bg_tomb', 'bg_ruins'];
var J = ['j_wanderer', 'j_swordsman', 'j_guardian', 'j_paladin', 'j_berserker', 'j_lancer', 'j_spellsword', 'j_monk', 'j_noble', 'j_archer', 'j_gunner', 'j_rogue', 'j_assassin', 'j_acrobat', 'j_raider', 'j_mage', 'j_summoner', 'j_necromancer', 'j_cleric', 'j_druid', 'j_herbalist', 'j_bard', 'j_gambler', 'j_alchemist', 'j_artificer', 'j_scholar', 'j_merchant', 'j_blacksmith', 'j_cook', 'j_tactician'];
var M = ['m_slime', 'm_mushroom', 'm_crow', 'm_rat', 'm_bat', 'm_steel_claw', 'm_moss_golem', 'm_potion_golem', 'm_gate_golem', 'm_wolf', 'm_alpha_wolf', 'm_goblin', 'm_goblin_shaman', 'm_orc', 'm_harpy', 'm_grok', 'm_toad', 'm_siren', 'm_spider', 'm_wraith', 'm_ink_copier', 'm_candle_ghoul', 'm_static_imp', 'm_mimic', 'm_skeleton', 'm_mummy', 'm_lich', 'm_hollow_sentry', 'm_gargoyle', 'm_mirror_crawler', 'm_eclipse_herald', 'm_gloom_lord', 'm_rift_watcher', 'm_chest'];
var EXPECT = BG.concat(J, M);
// v1.3.0 에서 추가된 신규 15장 (이 파일은 v1.2.0 75장이 그대로 남아 있는지만 검증)
var V13_NEW = ['m_moss_slime', 'm_gear_mouse', 'm_jar_bat', 'm_shadow_bat', 'm_moth_swarm', 'm_stone_golem', 'm_thorn_goblin',
  'm_gear_wraith', 'm_void_scribe', 'm_shield_skeleton', 'm_bone_dog', 'm_dragon', 'm_chimera', 'm_troll', 'bg_lab'];

// v1.1.0 에서 쓰던 75장 WebP 의 SHA-256 (단 1장도 남아 있지 않은지 대조)
var V11_SHA = {
  'bg_camp': '9576455eac94500febb953daa571cf012a248c1076046fecc33bbbeb2ccd9633',
  'bg_field': '23a4b8493a2f8919dee66cd305b492207bd8e6f38703aa34f57d0c08fe5d1363',
  'bg_forest': '34fad9269d872b3e5242bf0a5db00d919cab12f8d47a19fdc21b1e097fda15fe',
  'bg_indoor': '44a80dc1096e33f9c1f597d8284c09c9ff5fb42837c540fb75cad531c86f56a6',
  'bg_library': '8ea1db315295870d60d77502a6a261647d161ec06015e9806b74f90011e98d43',
  'bg_mine': 'a5a9731592db0ff2b9448006df8c1e6f2364ed0412867c8ae5145e43756b5ee9',
  'bg_ruins': '92fbff60a2be179dd237b35b4ae8f9f745c14bbe8a3f75f2d3f9587c85728153',
  'bg_swamp': '2f30c2b92dedcdd49e75820207c7dd17ca1427de5cce4fef42bf32fc4e9b6b58',
  'bg_tavern': '85c5ae92e7c309b2ff2e078f42593dd3e3592985ecb200919c6077f2c5bef728',
  'bg_title': 'cd310dc13f6f1b0ab18bfeb8aab3cd2e781bb31f9775da141bdf3b4bd8a75466',
  'bg_tomb': '2fd84173f6eee6ecba4f1387e05ca3ce6088e47dd9f4f7f77dfb4ed4fe7d47ba',
  'j_acrobat': '6d1a6a7d4c0b1d5cbdeb193901239d3962d00ac192b9eca4dfbfe03f324bcab4',
  'j_alchemist': 'dfe3b9850e39be553e1256d531a7fbc316531940b1097585ee75f822f9bacf91',
  'j_archer': '80b6bd3a4c8414db391ca9e64d536302414ccddd5c5aa045ccc03c47afe7e7f1',
  'j_artificer': '0cfef9a8461473043895c14480d3334a45b8861e8591eb684145b37a4d839976',
  'j_assassin': 'eabbdbb182d7173b36410545563c9beb62b1b477372b230c386ea935b478c9bb',
  'j_bard': '64478b4685640d6f5f36fba4edb5203276358b1ff9cb848391d4fadf1553504e',
  'j_berserker': '5087d81a02ef0b68ddce6a0b038c6696f7b5e0ed9c60fc69ebfb40d677f5896c',
  'j_blacksmith': '63a93f48e690081ca5b03d550be151ffc3b5b4847c245a51c0ed96ae78ec2f33',
  'j_cleric': 'bd2931e13c2f48e53bf30894bdcef20e2374108c3783dd06bb688d618bffefc8',
  'j_cook': 'b120faa974f1faccb7d4563e1f3f5a6c7dc46528a642b88b4f932cb199a97a55',
  'j_druid': '82feb5db391797aa48ef7621cbb03124e09cc181e753aeff403a9f4d803cd56c',
  'j_gambler': 'aba520936f47369b7fb0e42f969fbece6e7f601530fe0c8f8e4307bee3e4da19',
  'j_guardian': '94a5375d673531be4ada32033f1439f370015a639cabc8c4d1b4fcceace9bb5f',
  'j_gunner': 'adfc4d757844d49f887959ded5112a714ae6816493450d1b77e8087f38ab4b16',
  'j_herbalist': '26a9cfddef300c4089d5c9feab43d684f1ef46f5c0c24a75dc2d3a9bb43ad2d0',
  'j_lancer': 'dd770485f372803476c351b9dbc17a14e9ea7fe49778b004f91ebb71363d949e',
  'j_mage': 'fd214de1b6d575e2fd9c8b183feab971f333d8a25c061647707058658a575efa',
  'j_merchant': '0821a8fb6d54ffb43e733036fcbb44653f473b02d37828f875b97b0839775355',
  'j_monk': 'e07b6a4718d6860632a7a7d09a0b84b5894292ccf8513d0bd3e88b1f9f3b6237',
  'j_necromancer': 'ea1c2596130584e94508215fd41d4e36c9aaec3c06cc5bc6ff91b2f6c17b34b1',
  'j_noble': 'e7c40afbd1b156ac29979cb10dbdc47689cd6f31c7a1bb32b86c8f441de0b977',
  'j_paladin': '10f2ce2b615d37b2ea0a122370bba58cd76766eb009d26ad549c290fd16a25c8',
  'j_raider': 'b607923d94eae01371e942adc9fa0adbcb5acdc11673eb493dd1e3eeb315a77e',
  'j_rogue': 'a0b7442a056d5323ca1caddbd682ad4b0e7acb5a5ed07f32bbe3974bcda3ce63',
  'j_scholar': 'e421f6aace7b8188d5d8748ed62341ec7cd0eece1ba68a5f5c95c45459c3ed56',
  'j_spellsword': 'bae5796b4b1c1c4bceb6331baa099904087ed620aa59dfc47487e0e783981077',
  'j_summoner': '888930cdf4e0bd5124fa3df1cae17953cd40cb0b9c0e37415066db77ad2c2761',
  'j_swordsman': 'e836edfb6696652a81c9643cb95cb94239adedb70bf31344343bb60de469b97c',
  'j_tactician': 'b6830827c3a53212aa501732c0e1e82030ca2e561b92cbe0315adcbd3f08f346',
  'j_wanderer': '63f1509b5af8f90a9be162eb4f3d7d9c47c95b18f78c9c6463d21c6caa054aad',
  'm_alpha_wolf': 'dd6f70afa6814ae9b28a90b5ba0198ec906b2efa3ef68939b5f723a115c81288',
  'm_bat': 'd67d3a7b67ae1ae956f0397ae7202c7222f46e5aa910e380975c57ce7e39cde5',
  'm_candle_ghoul': '4264ef7afc0234404800d7a291cf10d93a71ae3e58cfade26f53a1d1ec5db47a',
  'm_chest': 'f35309640971106795c9c63c9725ea31b7ef44c0a79e31f88b9df07351406920',
  'm_crow': 'de0ff19c9d707e90ebf6257beadf2ca8d557f85b88d3b6a2d4758be4826759af',
  'm_eclipse_herald': '487aa4db2fb6d007653e66f899c612fd53a6e1a778fb5e0f62988c6c45e2eb5b',
  'm_gargoyle': 'bf5ccd2dd719dd6791540263cfd48d4fb0d4903ed08938f889f0e34dbed09c76',
  'm_gate_golem': '92074d27fbfd0bf8a161aa8f50521c5b8c708cbb59448e1755974fea78f7d814',
  'm_gloom_lord': 'b155c6392f5ec5f4e8563e1fb3278b50e129bf2c9b74fbc0becd071f4a8a8241',
  'm_goblin': '14047ad8d36d310611641e7b0b5ce805fceb03814b4dacb30072343882086dab',
  'm_goblin_shaman': 'f1da5677cdf66e6efdd3c22aa76368bc0eacabba4c5a18d79d9543e56c64e8a4',
  'm_grok': '3bff4232abc40e12a0833257490c8655b1baf09c77b1e2219a0a65e3182cb553',
  'm_harpy': 'ce58e94bc62d089df677a3320c0ab25c43412330644b49a763e35baa2f17d36a',
  'm_hollow_sentry': 'aadacfbca870a1f35ad743b1e7e3fd23d88dedc4eddf5e5d5ace678412cc889a',
  'm_ink_copier': '7dcb511caf99ba918cd079d868c2bb27db9398b8452f6cd8f8f9695e6439c69f',
  'm_lich': '7e5b81771d449e5260e9bb788946db99a6f2003be0a323e8a95e3fba0d5fce30',
  'm_mimic': '0e49c9fe5a7e95bcde7618e9f120b84cc1f5cc45481232992f556ff23595ce35',
  'm_mirror_crawler': 'e33b4c30af962fc0f2938959fddeea767ce02f3a882960b0b38d2d0093ca230c',
  'm_moss_golem': 'ad38a53bb4a1ffb282c17e1cafc777ce7bb3850220b201614f2b2d3ea5625c7b',
  'm_mummy': '520c5586cc6675563271dfc6bf051de1b044cf61044797fab8e5400083f345a4',
  'm_mushroom': '7180f19da38f072bf1266fceacaa4eeaf5657d8678193bf52e0cb81ce861901a',
  'm_orc': '5319501347a921c5e7e534bceea85d4668d7a13d3ff21ed088c51885a96f7e38',
  'm_potion_golem': 'b1cfab0b06de8f5c044535ac907c3ef67475a6d2465a713197bf693ffc0b26d9',
  'm_rat': '39012bbfbca38fcd3712910fa29b057aac113180cc70a12bdff70cf9e4bd91dc',
  'm_rift_watcher': 'aa1071e3184c08864b9a704f4df90572c16e4a4aaffb063ecd418d51adb9cebd',
  'm_siren': '052267140013238e0add37827f5fd07c5286863c9610007247f8bdbf825393c0',
  'm_skeleton': 'c27113db7ea70a5a0428106901146adecf21132ea2c1563e979c40fbb31738a9',
  'm_slime': '1a7c2fcb42739ccd139ca6d02eb15f8c65d31c8846a4693602ee11dce3e39d75',
  'm_spider': '9410a46268ca3e6fa270576a4b25b5cea025b464ddb376b3bcfe6960fb1113af',
  'm_static_imp': '74c3c0dc855d62c6af10f5e5661adf126ac956bfffc1313129affa22f4ac9114',
  'm_steel_claw': 'ebd22f72b9ded2699b082886f9138f3b9eb0ae2026010a528dd823e7e8f197b1',
  'm_toad': 'afa8ed683483b286928177496216642f985e33679e90be4540e567770826ddc6',
  'm_wolf': '224d234b8ee1b7c65428376915d12662b38452e127f835f5f4a484c2da263730',
  'm_wraith': 'c4007add932a8d86c069a86ed4e8359810eedcb5cb256d9a1b97f3d461f65ccb'
};
var V11_SET = new Set(Object.keys(V11_SHA).map(function (k) { return V11_SHA[k]; }));

function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }

// WebP 헤더에서 (width, height) 를 읽는다 (VP8 lossy / VP8L lossless / VP8X 확장 모두 지원)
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
  if (fourcc === 'VP8X') {
    return { chunk: fourcc, w: buf.readUIntLE(24, 3) + 1, h: buf.readUIntLE(27, 3) + 1 };
  }
  return null;
}

var ART_FILES = fs.readdirSync(ART_DIR).filter(function (f) { return /\.webp$/.test(f); }).map(function (f) { return f.replace(/\.webp$/, ''); });
var ART_SET = new Set(ART_FILES);

/* =========================================================
 * 1. 버전 · 릴리스 산출물
 * ========================================================= */
test('v1.2.0 버전: 데이터 · 빌드 설정 · README · 릴리스 노트', function () {
  eq(DATA.app.version, '1.3.1', 'DATA.app.version (v1.2.0 이후 상위 버전)');
  var gradle = fs.readFileSync(path.join(ROOT, 'app', 'build.gradle'), 'utf8');
  ok(/versionName\s+'1\.3\.1'/.test(gradle), 'build.gradle versionName 1.3.1');
  ok(/versionCode\s+5\b/.test(gradle), 'build.gradle versionCode 5');
  var readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  ok(readme.indexOf('v1.2.0') >= 0, 'README 에 v1.2.0 표기');
  ok(readme.indexOf('little-pocket-fantasy-v1.2.0.apk') >= 0, 'README 에 v1.2.0 APK 파일명');
  ok(fs.existsSync(path.join(ROOT, 'RELEASE_NOTES_v1.2.0.md')), 'RELEASE_NOTES_v1.2.0.md 존재');
  var notes = fs.readFileSync(path.join(ROOT, 'RELEASE_NOTES_v1.2.0.md'), 'utf8');
  ok(notes.indexOf('1.2.0') >= 0, '릴리스 노트에 1.2.0');
});

/* =========================================================
 * 2. 일러스트 75장 전수 — 이름 · 형식 · 해상도
 * ========================================================= */
test('v1.2.0 일러스트: 75장 전부 존재하고 v1.1.0 과 파일명이 1:1 동일', function () {
  eq(EXPECT.length, 75, '기대 매핑 75종');
  eq(new Set(EXPECT).size, 75, '중복 없는 75종');
  var missing = EXPECT.filter(function (n) { return !ART_SET.has(n); });
  eq(missing.length, 0, '누락된 일러스트: ' + missing.join(','));
  var extra = ART_FILES.filter(function (n) { return EXPECT.indexOf(n) < 0 && V13_NEW.indexOf(n) < 0; });
  eq(extra.length, 0, 'v1.2.0 · v1.3.0 목록에 없는 잔여 파일: ' + extra.join(','));
  eq(ART_FILES.length, 75 + V13_NEW.length, 'art 폴더 WebP 파일 수 (v1.2.0 75 + v1.3.0 15 = 90)');
  eq(BG.length, 11, '배경 11'); eq(J.length, 30, '직종 30'); eq(M.length, 34, '몬스터/보스/기믹 34');
});

test('v1.2.0 일러스트: 전부 WebP · 해상도(배경 960x720 / 카드 480x720) 일치', function () {
  EXPECT.forEach(function (n) {
    var buf = fs.readFileSync(path.join(ART_DIR, n + '.webp'));
    var info = webpInfo(buf);
    ok(info, n + ' WebP 헤더 인식');
    var exp = n.indexOf('bg_') === 0 ? { w: 960, h: 720 } : { w: 480, h: 720 };
    eq(info.w, exp.w, n + ' 너비');
    eq(info.h, exp.h, n + ' 높이');
    ok(buf.length > 20 * 1024 && buf.length < 450 * 1024, n + ' 용량 적정(' + Math.round(buf.length / 1024) + 'KB)');
  });
});

/* =========================================================
 * 3. v1.1.0 그림 완전 교체 — 1장도 남지 않음 · 서로 중복 없음
 * ========================================================= */
test('v1.2.0 일러스트: v1.1.0 그림 75장과 단 1장도 동일하지 않고(전면 교체) 서로 중복도 없음', function () {
  eq(Object.keys(V11_SHA).length, 75, 'v1.1.0 해시 75개');
  var hashes = {}, leftover = [], dup = [];
  EXPECT.forEach(function (n) {
    var h = sha256(fs.readFileSync(path.join(ART_DIR, n + '.webp')));
    if (V11_SET.has(h)) leftover.push(n);
    if (hashes[h]) dup.push(n + '==' + hashes[h]);
    hashes[h] = n;
  });
  eq(leftover.length, 0, 'v1.1.0 그림이 그대로 남은 파일: ' + leftover.join(','));
  eq(dup.length, 0, '같은 그림이 중복된 파일: ' + dup.join(','));
  // 해시 맵이 실제 v1.1.0 이름과 대응하는지(키 개수 검증)
  eq(new Set(Object.keys(V11_SHA)).size, 75, 'v1.1.0 파일명 75');
});

/* =========================================================
 * 4. 매핑 무결성 (코드 · 데이터 · CSS)
 * ========================================================= */
test('v1.2.0 매핑: 직종 45종 · 몬스터 47종 · 던전 10곳 · 타이틀/엠블럼/상자가 모두 실존 파일을 가리킴', function () {
  DATA.jobs.forEach(function (j) { ok(ART_SET.has(j.art), j.name + ' 직종 art: ' + j.art); });
  DATA.monsters.forEach(function (m) { ok(ART_SET.has(m.art), m.name + ' 몬스터 art: ' + m.art); });
  DATA.dungeons.forEach(function (d) {
    var key = DATA.artThemes[d.theme];
    ok(key && ART_SET.has(key), d.name + ' 테마 배경: ' + key);
  });
  eq(Object.keys(DATA.artThemes).length, 12, '배경 테마 12종 (v1.3.0 연구실 추가)');
  Object.keys(DATA.artThemes).forEach(function (k) { ok(ART_SET.has(DATA.artThemes[k]), 'artThemes.' + k + ' → ' + DATA.artThemes[k]); });
  ['title', 'emblem', 'chest'].forEach(function (k) { ok(ART_SET.has(DATA.artSpecial[k]), 'artSpecial.' + k + ' → ' + DATA.artSpecial[k]); });
  eq(DATA.artSpecial.emblem, 'j_wanderer', '타이틀 엠블럼 = 방랑자');
  eq(DATA.artSpecial.chest, 'm_chest', '미믹 선택지 상자 = m_chest');
  eq(DATA.artThemes.title, 'bg_title', '타이틀 배경');
});

test('v1.2.0 매핑: app.js 의 art() · CSS 배경 url() 참조가 전부 실존 파일', function () {
  var appSrc = fs.readFileSync(path.join(ASSETS, 'js', 'app.js'), 'utf8');
  var css = fs.readFileSync(path.join(ASSETS, 'css', 'style.css'), 'utf8');
  var re = /art\('([a-zA-Z0-9_]+)'\)/g, m, miss = [];
  while ((m = re.exec(appSrc))) { if (!ART_SET.has(m[1])) miss.push(m[1]); }
  eq(miss.length, 0, 'app.js art() 누락: ' + miss.join(','));
  var re2 = /url\(\.\.\/art\/([a-zA-Z0-9_]+)\.webp\)/g, missCss = [];
  while ((m = re2.exec(css))) { if (!ART_SET.has(m[1])) missCss.push(m[1]); }
  eq(missCss.length, 0, 'style.css 배경 누락: ' + missCss.join(','));
  ok(css.indexOf('bg_title.webp') >= 0 && css.indexOf('bg_tavern.webp') >= 0, '타이틀 · 거점 헤더 배경 연결');
  ok(appSrc.indexOf("art(DATA.artSpecial.emblem") >= 0 || appSrc.indexOf('artSpecial.emblem') >= 0, '타이틀 엠블럼(j_wanderer) 사용');
});

/* =========================================================
 * 5. v1.1.0 기능 보존 확인 (사운드 · 연출 · 속도)
 * ========================================================= */
test('v1.2.0 보존: v1.1.0 사운드 자산(BGM 2곡 · 효과음 신스) · 연출 레이어 · 1x/2x 속도 코드 그대로', function () {
  ['bgm_tavern', 'bgm_dungeon'].forEach(function (n) {
    var f = path.join(ASSETS, 'audio', n + '.mp3');
    ok(fs.existsSync(f), 'BGM 존재: ' + n);
    ok(fs.statSync(f).size > 50 * 1024, 'BGM 용량: ' + n);
  });
  var audioSrc = fs.readFileSync(path.join(ASSETS, 'js', 'audio.js'), 'utf8');
  ['click', 'tab', 'coin', 'loot', 'hit', 'crit', 'block', 'dodge', 'immune', 'heal', 'dice', 'diceStop', 'great', 'fail',
    'levelup', 'boss', 'mimic', 'warn', 'victory', 'defeat', 'craftGreat'].forEach(function (k) {
    ok(new RegExp('\\b' + k + ': function').test(audioSrc), '효과음 신스 존재: ' + k);
  });
  var html = fs.readFileSync(path.join(ASSETS, 'index.html'), 'utf8');
  ok(html.indexOf('js/audio.js') >= 0, 'index.html audio.js 로드');
  ok(html.indexOf('fx-layer') >= 0 && html.indexOf('cutin-layer') >= 0 && html.indexOf('dice-layer') >= 0, '연출 레이어');
  var appSrc = fs.readFileSync(path.join(ASSETS, 'js', 'app.js'), 'utf8');
  ok(appSrc.indexOf('__lpfLifecycle') >= 0, 'onPause/onResume 수명주기 훅 보존');
  ok(/speed/i.test(appSrc) && fs.readFileSync(path.join(ASSETS, 'css', 'style.css'), 'utf8').indexOf('.speed-btn') >= 0, '1x/2x 속도 토글 보존');
});

/* =========================================================
 * 실행
 * ========================================================= */
(function run() {
  queue.forEach(function (t) {
    try { t.fn(); passed++; }
    catch (e) { failed++; failures.push({ name: t.name, msg: e && e.message ? e.message : String(e) }); }
  });
  console.log('=== 리틀 포켓 판타지 v1.2.0 팬스킹풍 아트 교체 테스트 ===');
  console.log('통과 ' + passed + '건 · 실패 ' + failed + '건 (전체 ' + (passed + failed) + '건)');
  if (failures.length) {
    failures.forEach(function (f) { console.log('✗ ' + f.name + '\n    ' + f.msg); });
    process.exit(1);
  }
})();
