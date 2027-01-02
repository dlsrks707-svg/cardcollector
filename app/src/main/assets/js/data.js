/*
 * 리틀 포켓 판타지 v2.1.0 — 데이터
 *  · 직종 30종 (j_*.webp 30장 1:1) — 6계통
 *  · 유물 28종 · 장신구 8종 · 기질 10종
 *  · 사이드라인 4칸: 치유 물약 · 해독 물약 · 연막탄 · 유틸리티 도구(행동 충전식)
 *  · 유틸리티 도구 3종: 전투 뿔피리(기본) · 화염병 · 수호 깃발
 *  · 카툰 UI 아이콘 8장 (assets/ui/ui_*.webp)
 *  · 몬스터 47종 (m_*.webp 47장 1:1) + 상자 1 (m_chest, 이벤트 전용)
 *  · 3 액트 × 4 웨이브 = 12 웨이브 (4·8·12 보스)
 * UMD: 브라우저 window.LPFData / Node require()
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.LPFData = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var DATA = {};

  DATA.app = {
    name: '리틀 포켓 판타지',
    subtitle: '카드형 오토배틀러',
    version: '2.1.0',
    metaKey: 'lpf.v2.meta.v1',
    runKey: 'lpf.v2.run.v1',
    settingsKey: 'lpf.settings.v1',
    speedKey: 'lpf.speed.v2'
  };

  /* ---------- 계통 (Family) 6종 ----------
   * color = 시너지 칩 색 / neon = 카드 이중 베벨 네온 프레임 색 (핑크·골드·시안·퍼플·라임·오렌지)
   */
  DATA.families = {
    warrior: { id: 'warrior', name: '전사', icon: 'fam_warrior', color: '#ff5a36', neon: '#ff4f8b', bonus: '파티에 2명 이상: 아군 전원 공격력 +8%' },
    holy: { id: 'holy', name: '성직·수호', icon: 'fam_holy', color: '#ffd23f', neon: '#ffd23f', bonus: '파티에 2명 이상: 아군 전원 최대HP +10%' },
    agile: { id: 'agile', name: '암살·기동', icon: 'fam_agile', color: '#35e0ff', neon: '#35e0ff', bonus: '파티에 2명 이상: 아군 전원 치명타 +8%p' },
    arcane: { id: 'arcane', name: '마법', icon: 'fam_arcane', color: '#b06bff', neon: '#b06bff', bonus: '파티에 2명 이상: 유물 발동 위력 +20%' },
    dark: { id: 'dark', name: '언데드·어둠', icon: 'fam_dark', color: '#9dff4f', neon: '#9dff4f', bonus: '파티에 2명 이상: 아군 전원 흡혈 8%' },
    artisan: { id: 'artisan', name: '상인·장인', icon: 'fam_artisan', color: '#ff9b2e', neon: '#ff9b2e', bonus: '파티에 2명 이상: 전투 승리 골드 +25%' }
  };
  DATA.familyIds = ['warrior', 'holy', 'agile', 'arcane', 'dark', 'artisan'];

  /* ---------- 카툰 UI 아이콘 8장 (assets/ui/*.webp · 192×192) ---------- */
  DATA.uiArt = {
    heal: 'ui/ui_heal.webp', antidote: 'ui/ui_antidote.webp', smoke: 'ui/ui_smoke.webp',
    horn: 'ui/ui_horn.webp', bomb: 'ui/ui_bomb.webp', banner: 'ui/ui_banner.webp',
    gold: 'ui/ui_gold.webp', campfire: 'ui/ui_campfire.webp'
  };

  /* ---------- 배경 · 아트 ---------- */
  DATA.backgrounds = ['bg_title', 'bg_tavern', 'bg_camp', 'bg_forest', 'bg_field', 'bg_indoor', 'bg_swamp', 'bg_mine', 'bg_library', 'bg_lab', 'bg_tomb', 'bg_ruins'];
  DATA.artSpecial = { title: 'bg_title', camp: 'bg_tavern', chest: 'm_chest' };
  DATA.bgm = { tavern: 'audio/bgm_tavern.mp3', dungeon: 'audio/bgm_dungeon.mp3' };

  /* ---------- 직종 30종 ----------
   * 계통별 5종씩: warrior(전사) / holy(성직·수호) / agile(암살·기동) / arcane(마법) / dark(언데드·어둠) / artisan(상인·장인)
   * hp·atk·spd(공격 간격 ms)·armor·crit
   * ability: 패시브/트리거 (engine.js 가 job.id 별로 구현)
   * adj: 인접/순서 시너지 { name, desc, target, mods }
   */
  DATA.jobs = [
    /* ===== 전사 (warrior) ===== */
    {
      id: 'swordsman', art: 'j_swordsman', name: '검객', family: 'warrior', role: 'dps', cost: 5, hp: 95, atk: 17, spd: 1150, armor: 0, crit: 0.14,
      ability: { name: '연속 베기', desc: '공격 시 30% 확률로 60% 위력의 두 번째 베기를 가한다.' },
      adj: { name: '검격 지도', desc: '바로 뒤 아군 공격력 +15%', target: 'behind', mods: { atkPct: 0.15 } },
      bubbles: ['한 번 더!', '베어 버려!', '흐읍—!']
    },
    {
      id: 'berserker', art: 'j_berserker', name: '광전사', family: 'warrior', role: 'dps', cost: 6, hp: 90, atk: 20, spd: 1250, armor: 0, crit: 0.12,
      ability: { name: '광폭화', desc: '체력이 45% 이하가 되면 공격력 +60%, 가한 피해의 20%를 흡혈한다.' },
      adj: { name: '전투 함성', desc: '바로 앞 아군 공격력 +10%', target: 'front', mods: { atkPct: 0.10 } },
      bubbles: ['크아아아!', '부숴 버린다!', '더 세게!']
    },
    {
      id: 'lancer', art: 'j_lancer', name: '창술사', family: 'warrior', role: 'dps', cost: 5, hp: 100, atk: 16, spd: 1250, armor: 0, crit: 0.12,
      ability: { name: '꿰뚫기', desc: '공격이 대상 바로 뒤의 적 1명까지 55% 위력으로 꿰뚫는다.' },
      adj: { name: '전열 창격', desc: '전열(1·2번)에 있으면 공격력 +25%', target: 'selfFront', mods: { atkPct: 0.25 } },
      bubbles: ['꿰뚫어라!', '한 줄로 서!', '창끝이 보이나!']
    },
    {
      id: 'guardian', art: 'j_guardian', name: '수호자', family: 'warrior', role: 'tank', cost: 5, hp: 135, atk: 12, spd: 1500, armor: 2, crit: 0.06,
      ability: { name: '강철 방패', desc: '전투 시작 시 최대HP 25%의 쉴드를 얻고, 피격 시 25% 확률로 피해의 60%를 반사한다.' },
      adj: { name: '방패벽', desc: '양옆 아군이 받는 피해 -15%', target: 'adjacent', mods: { dmgTakenPct: -0.15 } },
      bubbles: ['눈먼 불길!', '여기서 막는다!', '내 방패 뒤로!']
    },
    {
      id: 'monk', art: 'j_monk', name: '수도승', family: 'warrior', role: 'dps', cost: 5, hp: 110, atk: 15, spd: 1050, armor: 1, crit: 0.14,
      ability: { name: '연환권', desc: '매 3번째 공격마다 45% 위력으로 3연타, 기본 회피 +15%. 인접 아군이 받는 피해를 30% 막아 준다.' },
      adj: { name: '호법', desc: '양옆 아군이 받는 피해 -10%', target: 'adjacent', mods: { dmgTakenPct: -0.10 } },
      bubbles: ['하앗!', '차앗!', '마음이 흔들리지 않게.']
    },

    /* ===== 성직·수호 (holy) ===== */
    {
      id: 'paladin', art: 'j_paladin', name: '성기사', family: 'holy', role: 'tank', cost: 6, hp: 125, atk: 14, spd: 1400, armor: 2, crit: 0.08,
      ability: { name: '성스러운 맹세', desc: '전투 시작 시 아군 전원에게 최대HP 12%의 쉴드. 공격 시 신성 피해 +25%와 적 재생 해제.' },
      adj: { name: '수호의 빛', desc: '양옆 아군이 받는 피해 -10%', target: 'adjacent', mods: { dmgTakenPct: -0.10 } },
      bubbles: ['성스러운 불꽃이여!', '내가 지킨다!', '심판은 내가.']
    },
    {
      id: 'cleric', art: 'j_cleric', name: '사제', family: 'holy', role: 'support', cost: 5, hp: 85, atk: 11, spd: 1500, armor: 0, crit: 0.06,
      ability: { name: '치유의 기도', desc: '아군이 피격될 때마다 가장 다친 아군을 atk 60% 회복(1.2초에 1회), 매 2번째 공격 시 아군 전원 회복. 아군 1명을 30% 체력으로 되살린다(전투당 1회).' },
      adj: { name: '기도 장막', desc: '양옆 아군이 받는 피해 -10%', target: 'adjacent', mods: { dmgTakenPct: -0.10 } },
      bubbles: ['빛이 있으라.', '상처를 데워 드려요.', '아직 쓰러지지 마세요!']
    },
    {
      id: 'herbalist', art: 'j_herbalist', name: '약초사', family: 'holy', role: 'support', cost: 4, hp: 85, atk: 12, spd: 1300, armor: 0, crit: 0.08,
      ability: { name: '약초 주머니', desc: '공격 시 독 부여(3초). 2초마다 가장 다친 아군을 atk 50% 회복하고 독을 정화한다.' },
      adj: { name: '재생의 향기', desc: '양옆 아군 재생 +2%/초', target: 'adjacent', mods: { regenPct: 0.02 } },
      bubbles: ['이 풀을 씹어!', '금방 나아.', '독은 내가 정화할게.']
    },
    {
      id: 'noble', art: 'j_noble', name: '귀족', family: 'holy', role: 'support', cost: 6, hp: 90, atk: 13, spd: 1400, armor: 1, crit: 0.08,
      ability: { name: '후원과 위엄', desc: '전투 시작 시 아군 전원 공격력 +10%(원정 내내 +1 누적, 최대 15). 피격 시 20% 확률로 공격자를 0.6초 기절시킨다.' },
      adj: { name: '귀족의 후원', desc: '양옆 아군 공격력 +10%', target: 'adjacent', mods: { atkPct: 0.10 } },
      bubbles: ['흠, 나쁘지 않은 전투군.', '품위 있게 간다.', '내가 거두어 주지.']
    },
    {
      id: 'bard', art: 'j_bard', name: '음유시인', family: 'holy', role: 'support', cost: 5, hp: 85, atk: 12, spd: 1200, armor: 0, crit: 0.08,
      ability: { name: '승리의 앙코르', desc: '아군 전체 공격 속도 +12%. 매 3번째 행동마다 가장 강한 아군에게 앙코르를 불러 다음 공격을 2배로 만든다.' },
      adj: { name: '경쾌한 박자', desc: '양옆 아군 공격 속도 +15%', target: 'adjacent', mods: { spdPct: 0.15 } },
      bubbles: ['둥당가당—!', '박자에 맞춰!', '한 곡 더!']
    },

    /* ===== 암살·기동 (agile) ===== */
    {
      id: 'assassin', art: 'j_assassin', name: '암살자', family: 'agile', role: 'dps', cost: 6, hp: 80, atk: 19, spd: 1000, armor: 0, crit: 0.25,
      ability: { name: '그림자 기습', desc: '전투 시작 시 후열 적 1명에게 180% 기습. 적을 처치하면 즉시 한 번 더 행동한다.' },
      adj: { name: '급소 표시', desc: '양옆 아군 치명타 +10%p', target: 'adjacent', mods: { critPct: 0.10 } },
      bubbles: ['뒷목이 비었군.', '한 번에 끝낸다.', '소리도 없이.']
    },
    {
      id: 'rogue', art: 'j_rogue', name: '도적', family: 'agile', role: 'dps', cost: 5, hp: 85, atk: 16, spd: 1050, armor: 0, crit: 0.15,
      ability: { name: '회피와 반격', desc: '회피 25%. 회피에 성공하면 즉시 100% 반격하고, 공격 시 25% 확률로 1골드를 훔친다.' },
      adj: { name: '민첩함', desc: '양옆 아군 회피 +10%p', target: 'adjacent', mods: { evaPct: 0.10 } },
      bubbles: ['살짝 실례하지.', '이건 내 주머니야.', '앗, 위험해!']
    },
    {
      id: 'acrobat', art: 'j_acrobat', name: '곡예사', family: 'agile', role: 'dps', cost: 4, hp: 80, atk: 15, spd: 950, armor: 0, crit: 0.15,
      ability: { name: '공중제비', desc: '회피 30%. 회피 시 다음 공격이 2연타가 되고 적 1명에게 60% 추가 피해.' },
      adj: { name: '곡예 보조', desc: '양옆 아군 회피 +8%p', target: 'adjacent', mods: { evaPct: 0.08 } },
      bubbles: ['이야압!', '잡을 수 있겠어?', '한 바퀴 더!']
    },
    {
      id: 'archer', art: 'j_archer', name: '궁수', family: 'agile', role: 'dps', cost: 4, hp: 78, atk: 16, spd: 1150, armor: 0, crit: 0.18,
      ability: { name: '선제 사격', desc: '전투 시작 시 80% 위력의 선제 사격 2발. 같은 대상을 계속 노리면 피해 +20%(최대 3회 중첩).' },
      adj: { name: '후방 지원', desc: '바로 뒤 아군 공격 속도 +15%', target: 'behind', mods: { spdPct: 0.15 } },
      bubbles: ['바람을 읽어라.', '조준 완료.', '쏜다!']
    },
    {
      id: 'gunner', art: 'j_gunner', name: '총잡이', family: 'agile', role: 'dps', cost: 5, hp: 80, atk: 18, spd: 1300, armor: 0, crit: 0.20,
      ability: { name: '필살의 한 발', desc: '매 4번째 공격은 반드시 치명타(1.8배)이며 다음 적 1명에게 70% 위력으로 관통한다.' },
      adj: { name: '명중 보정', desc: '양옆 아군 치명타 +12%p', target: 'adjacent', mods: { critPct: 0.12 } },
      bubbles: ['탄은 충분해.', '빵야!', '다음 탄창.']
    },

    /* ===== 마법 (arcane) ===== */
    {
      id: 'mage', art: 'j_mage', name: '마법사', family: 'arcane', role: 'mage', cost: 5, hp: 70, atk: 17, spd: 1400, armor: 0, crit: 0.10,
      ability: { name: '파이어볼', desc: '매 3번째 공격마다 적 전체에게 80% 위력의 화염 파이어볼(3초 화염, 재생 차단).' },
      adj: { name: '마력 공명', desc: '양옆 아군 공격력 +15%', target: 'adjacent', mods: { atkPct: 0.15 } },
      bubbles: ['불타라!', '마력이 넘쳐.', '파이어볼!']
    },
    {
      id: 'spellsword', art: 'j_spellsword', name: '마검사', family: 'arcane', role: 'dps', cost: 5, hp: 95, atk: 16, spd: 1150, armor: 1, crit: 0.14,
      ability: { name: '마력 검날', desc: '공격마다 방어력을 무시하는 마력 피해 50% 추가. 매 2번째 공격은 적 2명을 벤다.' },
      adj: { name: '검에 깃든 마력', desc: '양옆 아군 가하는 피해 +12%', target: 'adjacent', mods: { dmgDealtPct: 0.12 } },
      bubbles: ['검이 빛난다.', '마력이여, 깃들어라.', '베어 가른다!']
    },
    {
      id: 'druid', art: 'j_druid', name: '드루이드', family: 'arcane', role: 'support', cost: 5, hp: 90, atk: 12, spd: 1400, armor: 0, crit: 0.08,
      ability: { name: '자연의 순환', desc: '2초마다 아군 전원을 atk 35% 회복. 매 3번째 공격은 적을 덩굴로 0.8초 속박하고 독을 입힌다.' },
      adj: { name: '생명의 가호', desc: '양옆 아군 최대HP +15%', target: 'adjacent', mods: { hpPct: 0.15 } },
      bubbles: ['숲이 함께한다.', '뿌리를 내려라.', '생명의 바람.']
    },
    {
      id: 'summoner', art: 'j_summoner', name: '소환사', family: 'arcane', role: 'summon', cost: 6, hp: 78, atk: 13, spd: 1400, armor: 0, crit: 0.08,
      ability: { name: '차원 소환', desc: '전투 시작 시 해골 1명 소환, 매 3번째 공격마다 해골을 추가 소환한다(최대 2명).' },
      adj: { name: '소환진', desc: '양옆 아군 최대HP +10%', target: 'adjacent', mods: { hpPct: 0.10 } },
      bubbles: ['이리 오너라.', '차원의 문이 열린다.', '일어나, 해골이여.']
    },
    {
      id: 'scholar', art: 'j_scholar', name: '학자', family: 'arcane', role: 'support', cost: 5, hp: 78, atk: 12, spd: 1350, armor: 0, crit: 0.08,
      ability: { name: '유물 해석', desc: '유물이 발동할 때마다 랜덤 적에게 atk 60%의 비전 번개를 날린다.' },
      adj: { name: '지식 공유', desc: '양옆 아군 공격력 +10%', target: 'adjacent', mods: { atkPct: 0.10 } },
      bubbles: ['기록해 둬야지.', '흥미로운 구조군.', '마법진이 반응한다.']
    },

    /* ===== 언데드·어둠 (dark) ===== */
    {
      id: 'necromancer', art: 'j_necromancer', name: '강령술사', family: 'dark', role: 'summon', cost: 6, hp: 82, atk: 15, spd: 1350, armor: 0, crit: 0.10,
      ability: { name: '사자의 군단', desc: '아군이 쓰러지면 그 자리에 해골을 소환한다(전투당 최대 2명). 공격은 적의 재생을 차단한다.' },
      adj: { name: '어둠의 축복', desc: '양옆 아군 공격력 +12%', target: 'adjacent', mods: { atkPct: 0.12 } },
      bubbles: ['죽음도 시작일 뿐.', '일어나라, 하늘이여.', '뼈가 춤춘다.']
    },
    {
      id: 'raider', art: 'j_raider', name: '약탈자', family: 'dark', role: 'dps', cost: 5, hp: 100, atk: 17, spd: 1200, armor: 0, crit: 0.14,
      ability: { name: '약탈 본능', desc: '적을 처치하면 2골드를 챙기고 공격력 +15%가 누적된다(전투 내).' },
      adj: { name: '전열 약탈', desc: '전열(1·2번)에 있으면 공격력 +20%', target: 'selfFront', mods: { atkPct: 0.20 } },
      bubbles: ['전리품은 내 것!', '다 내놔!', '한 놈 더!']
    },
    {
      id: 'gambler', art: 'j_gambler', name: '도박사', family: 'dark', role: 'dps', cost: 4, hp: 85, atk: 16, spd: 1100, armor: 0, crit: 0.15,
      ability: { name: '한 방 주사위', desc: '공격마다 주사위를 굴린다. 6이면 피해 3배(대박!), 1이면 절반, 그 외는 평범. 대박이면 2골드 획득.' },
      adj: { name: '행운의 손길', desc: '양옆 아군 치명타 +8%p', target: 'adjacent', mods: { critPct: 0.08 } },
      bubbles: ['주사위는 정직해.', '가자, 육!', '판돈을 걸어.']
    },
    {
      id: 'tactician', art: 'j_tactician', name: '전술가', family: 'dark', role: 'support', cost: 5, hp: 85, atk: 13, spd: 1250, armor: 0, crit: 0.08,
      ability: { name: '작전 지휘', desc: '전투 시작 시 아군 전원의 첫 공격이 2배. 매 3번째 공격마다 아군 2명에게 집중포화를 명령한다.' },
      adj: { name: '속전속결', desc: '양옆 아군 공격 속도 +12%', target: 'adjacent', mods: { spdPct: 0.12 } },
      bubbles: ['전열을 무너뜨려.', '지금이다!', '계획대로.']
    },
    {
      id: 'wanderer', art: 'j_wanderer', name: '방랑자', family: 'dark', role: 'utility', cost: 3, hp: 90, atk: 14, spd: 1200, armor: 0, crit: 0.10,
      ability: { name: '떠돌이 룬', desc: '공격마다 무작위 룬: 화염 · 자가 회복 20% · 쉴드 10 · 0.4초 기절 · 2골드 중 하나가 터진다.' },
      adj: { name: '방랑의 지혜', desc: '양옆 아군 공격력·최대HP +8%', target: 'adjacent', mods: { atkPct: 0.08, hpPct: 0.08 } },
      bubbles: ['길 위에서 배웠지.', '룬이 속삭인다.', '또 다른 풍경이군.']
    },

    /* ===== 상인·장인 (artisan) ===== */
    {
      id: 'merchant', art: 'j_merchant', name: '상인', family: 'artisan', role: 'support', cost: 4, hp: 80, atk: 12, spd: 1400, armor: 0, crit: 0.08,
      ability: { name: '황금 거래', desc: '전투 승리 골드 +15%, 전투 중 4초마다 1골드를 번다.' },
      adj: { name: '황금 후원', desc: '양옆 아군 공격력 +12%', target: 'adjacent', mods: { atkPct: 0.12 } },
      bubbles: ['좋은 거래군.', '골드는 어디서든 돈다.', '값을 매겨 보지.']
    },
    {
      id: 'blacksmith', art: 'j_blacksmith', name: '대장장이', family: 'artisan', role: 'support', cost: 5, hp: 100, atk: 13, spd: 1450, armor: 2, crit: 0.08,
      ability: { name: '무기 강화', desc: '전투 시작 시 아군 2명에게 공격력 +25%와 화염 부여. 피격 시 쉴드 8을 얻는다.' },
      adj: { name: '단련된 갑옷', desc: '양옆 아군이 받는 피해 -10%', target: 'adjacent', mods: { dmgTakenPct: -0.10 } },
      bubbles: ['두드려 만들지.', '아직 열기가 남았어.', '단단하게!']
    },
    {
      id: 'artificer', art: 'j_artificer', name: '발명가', family: 'artisan', role: 'summon', cost: 5, hp: 85, atk: 13, spd: 1400, armor: 1, crit: 0.08,
      ability: { name: '자동 포탑', desc: '전투 시작 시 포탑을 설치한다. 포탑이 1.4초마다 적에게 70% 위력으로 사격한다.' },
      adj: { name: '태엽 가속', desc: '양옆 아군 공격 속도 +10%', target: 'adjacent', mods: { spdPct: 0.10 } },
      bubbles: ['짠, 발명품!', '톱니는 거짓말 안 해.', '가동 시작!']
    },
    {
      id: 'alchemist', art: 'j_alchemist', name: '연금술사', family: 'artisan', role: 'mage', cost: 5, hp: 82, atk: 15, spd: 1350, armor: 0, crit: 0.10,
      ability: { name: '폭발 플라스크', desc: '공격 시 독을 입히고 옆 적에게 50% 위력의 화염 폭발. 아군 피격 시 25% 확률로 정화+회복.' },
      adj: { name: '독약 배합', desc: '양옆 아군의 공격에 독 부여', target: 'adjacent', mods: {} },
      bubbles: ['조심, 터진다!', '배합 완료.', '한 방울이면 충분해.']
    },
    {
      id: 'cook', art: 'j_cook', name: '요리사', family: 'artisan', role: 'support', cost: 4, hp: 95, atk: 11, spd: 1500, armor: 1, crit: 0.06,
      ability: { name: '든든한 한 끼', desc: '전투 시작 시 아군 전원 최대HP +15%와 회복 10%, 4초마다 전원 회복. 사이드라인 아이템 쿨다운 -25%.' },
      adj: { name: '영양 보충', desc: '양옆 아군 최대HP +10%', target: 'adjacent', mods: { hpPct: 0.10 } },
      bubbles: ['맛있게 먹어!', '힘내라, 자식들!', '후식도 있어.']
    }
  ];
  DATA.jobMap = {};
  DATA.jobs.forEach(function (j) { DATA.jobMap[j.id] = j; });

  /* ---------- 유물 28종 — 조건 + 연쇄 트리거 ----------
   * family: null = 공용(처음부터 풀에 존재) / 계통 = 그 계통 직종을 모집하면 풀에 열림
   * trigger: start / attack / dodge / crit / kill / allyDeath / heal / spendGold / relic3 / lowHp / damaged / shop / static
   */
  DATA.relics = [
    { id: 'war_banner', name: '전쟁 깃발', icon: 'relic_war_banner', family: null, trigger: 'start', desc: '전투 시작 시 맨 앞 아군에게 쉴드 20과 공격력 +10%.' },
    { id: 'iron_wall', name: '철벽 방패', icon: 'relic_iron_wall', family: 'warrior', trigger: 'start', desc: '전투 시작 시 아군 전원에게 쉴드 10, 전열 아군은 +10 더.' },
    { id: 'war_drum', name: '전쟁 북', icon: 'relic_war_drum', family: 'warrior', trigger: 'start', desc: '전투 시작 시 아군 전원 공격력 +8%.' },
    { id: 'berserk_mask', name: '광전 가면', icon: 'relic_berserk_mask', family: 'warrior', trigger: 'lowHp', desc: '아군이 처음으로 체력 30% 이하가 되면 공격력 +40%, 흡혈 15% (유닛당 1회).' },
    { id: 'harvest_scythe', name: '수확의 낫', icon: 'relic_harvest_scythe', family: 'warrior', trigger: 'kill', desc: '적을 처치할 때마다 아군 전원 공격력 +5% 누적(전투 내).' },
    { id: 'heal_bell', name: '치유의 종', icon: 'relic_heal_bell', family: 'holy', trigger: 'heal', desc: '아군을 회복시킬 때마다 랜덤 적에게 신성 피해 10.' },
    { id: 'holy_water', name: '성수 병', icon: 'relic_holy_water', family: 'holy', trigger: 'start', desc: '전투 시작 시 아군 전원 정화+재생(3%/초), 모든 회복 효과 +30%.' },
    { id: 'blood_chalice', name: '피의 성배', icon: 'relic_blood_chalice', family: 'holy', trigger: 'kill', desc: '적을 처치하면 가장 다친 아군을 최대HP 12% 회복.' },
    { id: 'soul_lantern', name: '영혼 등불', icon: 'relic_soul_lantern', family: 'holy', trigger: 'allyDeath', desc: '아군이 쓰러지면 25% 체력으로 되살아난다(전투당 1회).' },
    { id: 'thunder_ring', name: '천둥 반지', icon: 'relic_thunder_ring', family: 'agile', trigger: 'dodge', desc: '아군이 회피하면 번개가 적 전체에 8 피해를 내린다.' },
    { id: 'shadow_cloak', name: '그림자 망토', icon: 'relic_shadow_cloak', family: 'agile', trigger: 'start', desc: '전투 시작 시 후열 아군 2명에게 회피 1회 부여. 회피 후 다음 공격이 2배.' },
    { id: 'archer_scope', name: '명사수 조준경', icon: 'relic_archer_scope', family: 'agile', trigger: 'static', desc: '아군 전원 치명타 확률 +15%p, 치명타 시 적 1명에게 추가 피해 10.' },
    { id: 'lucky_coin', name: '행운의 동전', icon: 'relic_lucky_coin', family: 'agile', trigger: 'crit', desc: '아군이 치명타를 터뜨리면 1골드를 얻고 적 1명에게 50% 추가타.' },
    { id: 'mana_prism', name: '마나 프리즘', icon: 'relic_mana_prism', family: 'arcane', trigger: 'attack', desc: '아군이 공격할 때마다 15% 확률로 적 전체에 12 피해.' },
    { id: 'echo_horn', name: '메아리 뿔나팔', icon: 'relic_echo_horn', family: 'arcane', trigger: 'relic3', desc: '유물이 3회 발동할 때마다 아군 전원 공격력 +10%와 적 전체 10 피해.' },
    { id: 'ember_heart', name: '불씨 심장', icon: 'relic_ember_heart', family: 'arcane', trigger: 'attack', desc: '아군 공격 시 20% 확률로 3초 화염 부여 — 화염은 적 재생을 완전히 막는다.' },
    { id: 'star_compass', name: '별의 나침반', icon: 'relic_star_compass', family: 'arcane', trigger: 'start', desc: '전투 시작 시 아군 전원에게 피해 1회 무효 보호막을 씌운다.' },
    { id: 'venom_fang', name: '맹독 이빨', icon: 'relic_venom_fang', family: 'dark', trigger: 'attack', desc: '아군 공격이 25% 확률로 3초 독을 입히고 적의 재생을 막는다.' },
    { id: 'bone_ring', name: '뼈 반지', icon: 'relic_bone_ring', family: 'dark', trigger: 'summon', desc: '소환수 공격력 +50%, 소환될 때 적 전체에 8 피해.' },
    { id: 'assassin_mark', name: '암살 표식', icon: 'relic_assassin_mark', family: 'dark', trigger: 'start', desc: '전투 시작 시 가장 약한 적에게 표식(받는 피해 +25%). 처치 시 5골드.' },
    { id: 'twin_dice', name: '쌍둥이 주사위', icon: 'relic_twin_dice', family: 'dark', trigger: 'attack', desc: '아군 공격마다 20% 확률로 피해 2배, 10% 확률로 절반(도박).' },
    { id: 'trade_route', name: '교역로 지도', icon: 'relic_trade_route', family: 'artisan', trigger: 'shop', desc: '상점 리롤 무료, 상점 카드 +1장, 전투 승리 골드 +20%.' },
    { id: 'engine_core', name: '기관 핵', icon: 'relic_engine_core', family: 'artisan', trigger: 'start', desc: '전투 시작 시 아군 2명에게 공격 속도 +20%와 첫 공격 2배.' },
    { id: 'golden_ledger', name: '황금 장부', icon: 'relic_golden_ledger', family: 'artisan', trigger: 'spendGold', desc: '골드를 10 쓸 때마다 아군 전원 공격력 +1 누적(원정 내내).' },
    { id: 'explosive_core', name: '폭발 심장', icon: 'relic_explosive_core', family: null, trigger: 'allyDeath', desc: '아군이 쓰러지면 폭발해 적 전체에 그 아군 최대HP 30% 피해.' },
    { id: 'mirror_shard', name: '거울 파편', icon: 'relic_mirror_shard', family: null, trigger: 'damaged', desc: '아군이 피격될 때 15% 확률로 피해의 50%를 반사.' },
    { id: 'speed_boots', name: '질풍 장화', icon: 'relic_speed_boots', family: null, trigger: 'start', desc: '전투 시작 시 후열(3·4번) 아군의 공격 속도 +20%.' },
    { id: 'dragon_scale', name: '용의 비늘', icon: 'relic_dragon_scale', family: null, trigger: 'start', desc: '전투 시작 시 아군 전원 최대HP +10%, 1회 피해 30% 감소 보호막.' }
  ];
  DATA.relicMap = {};
  DATA.relics.forEach(function (r) { DATA.relicMap[r.id] = r; });

  /* ---------- 장신구 8종 — 액트 보스 격파 보상, 파티원 1명에게 장착해 능력 변이 ---------- */
  DATA.trinkets = [
    { id: 'chain_lightning', name: '연쇄 번개 심장', icon: 'trinket_chain_lightning', family: 'arcane', desc: '공격 시 번개가 적 2명에게 65% · 40% 위력으로 연쇄한다.' },
    { id: 'vampire_fang', name: '흡혈 송곳니', icon: 'trinket_vampire_fang', family: 'dark', desc: '가한 피해의 30%를 회복한다.' },
    { id: 'twin_blade', name: '이중 검', icon: 'trinket_twin_blade', family: 'warrior', desc: '매 공격마다 70% 위력의 추가 공격을 한 번 더 가한다.' },
    { id: 'phoenix_plume', name: '불사조 깃털', icon: 'trinket_phoenix_plume', family: 'holy', desc: '쓰러지면 50% 체력으로 한 번 되살아나 적 전체에 불길을 뿌린다.' },
    { id: 'overclock', name: '폭주 톱니', icon: 'trinket_overclock', family: 'artisan', desc: '공격 속도 +35%, 대신 받는 피해 +15%.' },
    { id: 'mirror_guard', name: '수호 거울', icon: 'trinket_mirror_guard', family: 'holy', desc: '피격 시 25% 확률로 피해의 60%를 반사한다.' },
    { id: 'greed_dice', name: '탐욕의 주사위', icon: 'trinket_greed_dice', family: 'artisan', desc: '공격 시 25% 확률로 피해 2배, 전투 승리 골드 +50%.' },
    { id: 'holy_grail', name: '성스러운 성배', icon: 'trinket_holy_grail', family: 'holy', desc: '최대HP +20%, 자신이 회복할 때 아군 전체를 소량 회복시킨다.' }
  ];
  DATA.trinketMap = {};
  DATA.trinkets.forEach(function (t) { DATA.trinketMap[t.id] = t; });

  /* ---------- 기질 10종 — 모집 시 무작위 부여, 짧은 말풍선과 소소한 보너스 ---------- */
  DATA.traits = [
    { id: 'brave', name: '용감한', icon: 'trait_brave', desc: '최대HP +5%, 공격력 +5%. 전투 시작 시 큰 소리로 외친다.' },
    { id: 'aggressive', name: '호전적', icon: 'trait_aggressive', desc: '공격력 +8%.' },
    { id: 'lucky', name: '행운아', icon: 'trait_lucky', desc: '치명타 +8%p.' },
    { id: 'greedy', name: '욕심쟁이', icon: 'trait_greedy', desc: '전투 승리 골드 +2.' },
    { id: 'coward', name: '겁쟁이', icon: 'trait_coward', desc: '첫 피격 피해 -30%, 놀라면 소리친다.' },
    { id: 'suspicious', name: '의심병', icon: 'trait_suspicious', desc: '받는 피해 -5%, 유물이 터지면 수상해한다.' },
    { id: 'stubborn', name: '고집불통', icon: 'trait_stubborn', desc: '최대HP +10%.' },
    { id: 'laidback', name: '느긋한', icon: 'trait_laidback', desc: '최대HP +12%, 공격 속도 -6%.' },
    { id: 'cool', name: '냉철한', icon: 'trait_cool', desc: '치명타 피해 +25%.' },
    { id: 'talkative', name: '수다쟁이', icon: 'trait_talkative', desc: '승리 골드 +1, 말풍선을 자주 띄운다.' }
  ];
  DATA.traitMap = {};
  DATA.traits.forEach(function (t) { DATA.traitMap[t.id] = t; });

  /* ---------- 사이드라인 4칸 (v2.1.0 — 스턴 부적 삭제!) ----------
   *  1 치유 물약(heal)  · 2 해독 물약(antidote) · 3 연막탄(smoke) — 3초 쿨다운 · 충전식
   *  4 유틸리티 도구(utility) — 시간 쿨다운 없음! 파티원 행동마다 게이지 1칸 충전(6칸 = 100%)
   */
  DATA.UTILITY_CHARGE_MAX = 6;
  DATA.sideItems = [
    { id: 'heal', slot: 1, name: '치유 물약', short: '치유', icon: 'ui_heal', art: 'ui/ui_heal.webp', cost: 6, cd: 3000, charge: false, color: '#ff4f8b', desc: '가장 다친 아군을 즉시 최대HP 35% + 10 회복.' },
    { id: 'antidote', slot: 2, name: '해독 물약', short: '해독', icon: 'ui_antidote', art: 'ui/ui_antidote.webp', cost: 6, cd: 3000, charge: false, color: '#2ee6b6', desc: '아군 전체의 독·화상·기절 등 상태이상을 즉시 정화하고 소량 회복. 상태이상이 없어도 회복약으로 쓸 수 있다.' },
    { id: 'smoke', slot: 3, name: '연막탄', short: '연막', icon: 'ui_smoke', art: 'ui/ui_smoke.webp', cost: 6, cd: 3000, charge: false, color: '#b06bff', desc: '아군 전체에게 다음 피격 1회 무효(회피)를 부여.' },
    { id: 'utility', slot: 4, name: '유틸리티 도구', short: '뿔피리', icon: 'ui_horn', art: 'ui/ui_horn.webp', cost: 0, cd: 0, charge: true, color: '#ffd23f', desc: '파티원이 행동할 때마다 1칸씩 충전되는 행동 충전식 도구. 6/6 완충되면 빛나며 터치해 즉시 발동한다. 캠프에서 도구를 교체할 수 있다.' }
  ];
  DATA.sideItemMap = {};
  DATA.sideItems.forEach(function (s) { DATA.sideItemMap[s.id] = s; });
  DATA.ITEM_CD = 3000;
  DATA.ITEM_MAX = 5;

  /* ---------- 유틸리티 도구 3종 (행동 충전식 · 캠프/상점에서 교체) ---------- */
  DATA.utilityTools = [
    { id: 'horn', name: '전투 뿔피리', short: '뿔피리', icon: 'ui_horn', art: 'ui/ui_horn.webp', cost: 0, color: '#ffd23f', desc: '아군 전체 공격력 +30% 와 행동 속도 +25%(6초). 시안·골드 함성 파동이 퍼진다.' },
    { id: 'firebomb', name: '화염병', short: '화염병', icon: 'ui_bomb', art: 'ui/ui_bomb.webp', cost: 7, color: '#ff8a1e', desc: '적 전체에 화염 피해를 주고 3초 화염(재생 차단)을 입힌다.' },
    { id: 'banner', name: '수호 깃발', short: '수호', icon: 'ui_banner', art: 'ui/ui_banner.webp', cost: 7, color: '#35e0ff', desc: '아군 전체에게 최대HP 25%의 쉴드를 부여한다.' }
  ];
  DATA.utilityToolMap = {};
  DATA.utilityTools.forEach(function (t) { DATA.utilityToolMap[t.id] = t; });
  DATA.DEFAULT_UTILITY = 'horn';
  DATA.UTILITY_HORN_MS = 6000;

  /* ---------- 몬스터 47종 (m_*.webp 47장 1:1) ----------
   * acts: 등장 액트 / boss: 보스 / rare: 희귀 난입·보스
   * ab: 능력 코드 — aoe, heavy, regen, poison, summon, chimera, curse, rift, breath, heal, thorns, shield, dodge, stun, crit, burn, steal
   */
  DATA.monsters = [
    // --- 액트 1 ---
    { id: 'rat', art: 'm_rat', name: '쥐', acts: [1], hp: 28, atk: 7, spd: 1200, armor: 0, ab: null },
    { id: 'bat', art: 'm_bat', name: '박쥐', acts: [1, 2], hp: 24, atk: 8, spd: 950, armor: 0, ab: 'dodge' },
    { id: 'slime', art: 'm_slime', name: '슬라임', acts: [1], hp: 34, atk: 6, spd: 1400, armor: 0, ab: null },
    { id: 'moss_slime', art: 'm_moss_slime', name: '이끼 슬라임', acts: [1], hp: 38, atk: 7, spd: 1400, armor: 1, ab: null },
    { id: 'mushroom', art: 'm_mushroom', name: '독버섯', acts: [1], hp: 30, atk: 8, spd: 1300, armor: 0, ab: 'poison' },
    { id: 'crow', art: 'm_crow', name: '까마귀', acts: [1, 2], hp: 26, atk: 9, spd: 1000, armor: 0, ab: null },
    { id: 'gear_mouse', art: 'm_gear_mouse', name: '톱니 쥐', acts: [1, 2], hp: 32, atk: 8, spd: 1100, armor: 0, ab: null },
    { id: 'jar_bat', art: 'm_jar_bat', name: '유리병 박쥐', acts: [1, 2], hp: 30, atk: 10, spd: 1100, armor: 0, ab: 'poison' },
    { id: 'shadow_bat', art: 'm_shadow_bat', name: '그림자 박쥐', acts: [1, 2], hp: 28, atk: 11, spd: 950, armor: 0, ab: 'dodge' },
    { id: 'moth_swarm', art: 'm_moth_swarm', name: '나방 떼', acts: [1], hp: 36, atk: 9, spd: 1200, armor: 0, ab: null },
    { id: 'spider', art: 'm_spider', name: '독거미', acts: [1, 2], hp: 32, atk: 9, spd: 1150, armor: 0, ab: 'poison' },
    { id: 'toad', art: 'm_toad', name: '독두꺼비', acts: [1, 2], hp: 42, atk: 9, spd: 1350, armor: 1, ab: 'poison' },
    { id: 'goblin', art: 'm_goblin', name: '고블린', acts: [1], hp: 38, atk: 10, spd: 1200, armor: 0, ab: null },
    { id: 'goblin_shaman', art: 'm_goblin_shaman', name: '고블린 주술사', acts: [1], hp: 34, atk: 12, spd: 1300, armor: 0, ab: 'heal' },
    { id: 'thorn_goblin', art: 'm_thorn_goblin', name: '가시 고블린', acts: [1], hp: 40, atk: 11, spd: 1200, armor: 1, ab: 'thorns' },
    { id: 'wolf', art: 'm_wolf', name: '늑대', acts: [1], hp: 40, atk: 12, spd: 1050, armor: 0, ab: null },
    { id: 'harpy', art: 'm_harpy', name: '하피', acts: [1, 2], hp: 34, atk: 12, spd: 1000, armor: 0, ab: 'dodge' },
    { id: 'orc', art: 'm_orc', name: '오크', acts: [1, 2], hp: 55, atk: 13, spd: 1350, armor: 1, ab: null },
    { id: 'mimic', art: 'm_mimic', name: '미믹', acts: [1, 2, 3], hp: 45, atk: 15, spd: 1200, armor: 0, ab: 'steal' },
    { id: 'alpha_wolf', art: 'm_alpha_wolf', name: '알파 늑대', acts: [1], hp: 120, atk: 16, spd: 1000, armor: 1, ab: 'aoe', boss: true },
    { id: 'grok', art: 'm_grok', name: '가시왕관 그로크', acts: [1], hp: 135, atk: 15, spd: 1400, armor: 2, ab: 'heavy', boss: true },
    { id: 'troll', art: 'm_troll', name: '트롤', acts: [1], hp: 150, atk: 16, spd: 1500, armor: 1, ab: 'regen', rare: true },

    // --- 액트 2 ---
    { id: 'skeleton', art: 'm_skeleton', name: '스켈레톤', acts: [2], hp: 45, atk: 12, spd: 1200, armor: 0, ab: null },
    { id: 'shield_skeleton', art: 'm_shield_skeleton', name: '방패 스켈레톤', acts: [2], hp: 60, atk: 11, spd: 1400, armor: 3, ab: 'shield' },
    { id: 'bone_dog', art: 'm_bone_dog', name: '뼈 강아지', acts: [2, 3], hp: 38, atk: 13, spd: 1000, armor: 0, ab: 'crit' },
    { id: 'mummy', art: 'm_mummy', name: '미라', acts: [2, 3], hp: 55, atk: 13, spd: 1350, armor: 1, ab: 'heavy' },
    { id: 'candle_ghoul', art: 'm_candle_ghoul', name: '촛불 구울', acts: [2, 3], hp: 48, atk: 14, spd: 1200, armor: 0, ab: 'burn' },
    { id: 'wraith', art: 'm_wraith', name: '망령', acts: [2, 3], hp: 42, atk: 15, spd: 1100, armor: 0, ab: 'dodge' },
    { id: 'gear_wraith', art: 'm_gear_wraith', name: '톱니 망령', acts: [2, 3], hp: 46, atk: 14, spd: 1150, armor: 0, ab: 'burn' },
    { id: 'ink_copier', art: 'm_ink_copier', name: '잉크 필경사', acts: [2], hp: 40, atk: 13, spd: 1300, armor: 0, ab: 'poison' },
    { id: 'void_scribe', art: 'm_void_scribe', name: '공허의 서기관', acts: [2], hp: 150, atk: 17, spd: 1300, armor: 1, ab: 'summon', boss: true },
    { id: 'static_imp', art: 'm_static_imp', name: '정전기 임프', acts: [2], hp: 36, atk: 14, spd: 1000, armor: 0, ab: 'stun' },
    { id: 'moss_golem', art: 'm_moss_golem', name: '이끼 골렘', acts: [2], hp: 75, atk: 12, spd: 1600, armor: 3, ab: null },
    { id: 'stone_golem', art: 'm_stone_golem', name: '돌 골렘', acts: [2], hp: 85, atk: 13, spd: 1650, armor: 4, ab: 'heavy' },
    { id: 'steel_claw', art: 'm_steel_claw', name: '강철 발톱', acts: [2, 3], hp: 50, atk: 16, spd: 1050, armor: 1, ab: 'crit' },
    { id: 'hollow_sentry', art: 'm_hollow_sentry', name: '텅 빈 보초', acts: [2, 3], hp: 58, atk: 14, spd: 1300, armor: 2, ab: 'shield' },
    { id: 'mirror_crawler', art: 'm_mirror_crawler', name: '거울 기어다니는 것', acts: [2, 3], hp: 48, atk: 14, spd: 1200, armor: 1, ab: 'thorns' },
    { id: 'siren', art: 'm_siren', name: '맹독 늪 세이렌', acts: [2], hp: 140, atk: 18, spd: 1250, armor: 0, ab: 'poison', boss: true },
    { id: 'potion_golem', art: 'm_potion_golem', name: '약물 골렘', acts: [2], hp: 170, atk: 16, spd: 1500, armor: 2, ab: 'poison', boss: true },
    { id: 'chimera', art: 'm_chimera', name: '키메라', acts: [2], hp: 170, atk: 19, spd: 1300, armor: 1, ab: 'chimera', rare: true },

    // --- 액트 3 ---
    { id: 'gargoyle', art: 'm_gargoyle', name: '가고일', acts: [3], hp: 62, atk: 16, spd: 1300, armor: 2, ab: 'shield' },
    { id: 'gate_golem', art: 'm_gate_golem', name: '문지기 골렘', acts: [3], hp: 95, atk: 15, spd: 1600, armor: 4, ab: 'heavy' },
    { id: 'eclipse_herald', art: 'm_eclipse_herald', name: '일식의 전령', acts: [3], hp: 60, atk: 18, spd: 1200, armor: 0, ab: 'aoe' },
    { id: 'lich', art: 'm_lich', name: '고대의 리치', acts: [3], hp: 190, atk: 20, spd: 1300, armor: 1, ab: 'summon', boss: true },
    { id: 'gloom_lord', art: 'm_gloom_lord', name: '흑단 관의 영주', acts: [3], hp: 210, atk: 19, spd: 1400, armor: 2, ab: 'curse', boss: true },
    { id: 'rift_watcher', art: 'm_rift_watcher', name: '균열의 감시자', acts: [3], hp: 200, atk: 21, spd: 1250, armor: 1, ab: 'rift', boss: true },
    { id: 'dragon', art: 'm_dragon', name: '고대 드래곤', acts: [3], hp: 280, atk: 24, spd: 1500, armor: 2, ab: 'breath', boss: true, rare: true, final: true }
  ];
  DATA.monsterMap = {};
  DATA.monsters.forEach(function (m) { DATA.monsterMap[m.id] = m; });

  /* ---------- 액트 3개 × 웨이브 4개 = 12 웨이브 ---------- */
  DATA.acts = [
    {
      id: 1, name: '액트 1 · 이끼 숲의 속삭임',
      waves: [
        { name: '속삭이는 숲 입구', bg: 'bg_forest' },
        { name: '버려진 창고', bg: 'bg_indoor' },
        { name: '야영지 습격', bg: 'bg_camp' },
        { name: '이끼 왕좌', bg: 'bg_forest' }
      ],
      bossPool: ['alpha_wolf', 'grok'], rare: 'troll', rareRate: 0.14, scale: 1.00
    },
    {
      id: 2, name: '액트 2 · 독안개와 잊힌 기록',
      waves: [
        { name: '독안개 늪지', bg: 'bg_swamp' },
        { name: '버려진 광산', bg: 'bg_mine' },
        { name: '고대 서고', bg: 'bg_library' },
        { name: '버려진 연금 연구실', bg: 'bg_lab' }
      ],
      bossPool: ['siren', 'void_scribe', 'potion_golem'], rare: 'chimera', rareRate: 0.14, scale: 1.28
    },
    {
      id: 3, name: '액트 3 · 지하 묘지와 유적 심층',
      waves: [
        { name: '잊힌 왕의 지하 묘지', bg: 'bg_tomb' },
        { name: '유적 심층', bg: 'bg_ruins' },
        { name: '균열의 제단', bg: 'bg_tomb' },
        { name: '고대 용의 둥지', bg: 'bg_ruins' }
      ],
      bossPool: ['lich', 'gloom_lord', 'rift_watcher'], rareBoss: 'dragon', rareBossRate: 0.35, rare: 'dragon', rareIntrude: true, rareRate: 0.08, scale: 1.58
    }
  ];
  DATA.TOTAL_WAVES = 12;
  DATA.WAVES_PER_ACT = 4;

  /* ---------- 특수 이벤트 (짧은 1화면 카드 선택) ---------- */
  DATA.events = [
    {
      id: 'dark_merchant', name: '수상한 암상인', art: 'j_merchant', bg: 'bg_tavern',
      text: '골목 끝, 해진 망토의 상인이 미소 짓는다. "골드 6... 아니, 5면 이 물건들 중 하나를 고르게."',
      choices: [
        { id: 'buy_relic', label: '유물 하나 받기 (-5골드)', cost: 5, effect: 'randomRelic' },
        { id: 'buy_item', label: '사이드 아이템 2개 충전 (+무료 랜덤 1)', cost: 0, effect: 'items' },
        { id: 'leave', label: '지나간다', cost: 0, effect: 'none' }
      ]
    },
    {
      id: 'mimic_chest', name: '미믹 상자', art: 'm_chest', bg: 'bg_indoor',
      text: '눈앞에 반짝이는 보물 상자. 하지만 뚜껑 틈으로 침이 한 방울...',
      choices: [
        { id: 'open', label: '연다! (골드 +8 또는 함정)', cost: 0, effect: 'mimicChest' },
        { id: 'poke', label: '조심히 두드린다 (골드 +3)', cost: 0, effect: 'gold3' },
        { id: 'leave', label: '모른 척 지나간다', cost: 0, effect: 'none' }
      ]
    },
    {
      id: 'treasure_altar', name: '보물 제단', art: 'm_chest', bg: 'bg_ruins',
      text: '고대의 제단 위, 세 개의 촛불이 흔들린다. 하나를 고르면 축복이 내린다.',
      choices: [
        { id: 'gold', label: '황금 촛불 — 골드 +10', cost: 0, effect: 'gold10' },
        { id: 'heal', label: '치유 촛불 — 파티 회복 + 아이템 1개', cost: 0, effect: 'healItems' },
        { id: 'power', label: '전투 촛불 — 아군 전원 원정 공격력 +2', cost: 0, effect: 'power2' }
      ]
    }
  ];
  DATA.eventMap = {};
  DATA.events.forEach(function (e) { DATA.eventMap[e.id] = e; });

  /* ---------- 대사 · 말풍선 ---------- */
  DATA.speech = {
    start: ['가자!', '오늘도 이긴다!', '준비 완료!'],
    lowHp: ['크윽… 아직이야!', '버틸 수 있어…!', '이 정도로는!'],
    death: ['…미안, 여기까지야.', '눈앞이… 까맣네.'],
    crit: ['치명타!', '한 방이야!', '약점을 찔렀다!'],
    dodge: ['앗, 위험해!', '너무 느려!', '빗나갔다!'],
    win: ['우리가 이겼다!', '해냈어!', '최고의 전투야!'],
    lose: ['다음엔… 이길 수 있어.', '물러나는 게 상책이군.'],
    trait: {
      brave: ['내가 앞장선다!', '겁날 게 뭐야!'],
      coward: ['으악! 무서워!', '저건 좀 위험한데…'],
      greedy: ['보물 냄새가 나는데?', '골드는 다 내 거야.'],
      suspicious: ['…수상한 냄새가 나.', '이 유물, 믿을 수 있나?'],
      talkative: ['아, 방금 그거 봤어?', '내가 말했지?', '잠깐, 설명 좀 하자면…'],
      laidback: ['후암… 좀 느긋하게 가자.', '서두를 것 없지.'],
      cool: ['흠, 예상대로.', '변수는 없다.'],
      stubborn: ['난 안 물러서.', '고집이 내 무기지.'],
      lucky: ['오늘 운 좋은데?', '주사위가 날 돕는군!'],
      aggressive: ['덤벼라!', '더 세게 가자!']
    }
  };
  DATA.NAME_SUFFIX = ['의 주먹', '의 손길', '의 맹세', '의 발자국', '의 그림자'];

  /* ---------- 밸런스 상수 ---------- */
  DATA.balance = {
    starterJobs: 2,
    starterGold: 12,
    starterItems: { heal: 1, antidote: 1, smoke: 1 },
    utilityCharge: 6,
    rerollCost: 2,
    sellGold: 3,
    shopCards: 4,
    partyMax: 4,
    relicMax: 8,
    growPerAct: 1.12,
    waveScale: 0.07,
    critMult: 1.7,
    critMultCool: 1.95,
    enemyHpScale: 1.75,
    enemyAtkScale: 0.82,
    allyAtkScale: 1.38,
    allyHpScale: 1.28,
    bossWave: 4,
    rewardJobs: 3,
    rewardRelics: 3,
    trinketChoices: 3,
    eventChance: 0.34,
    winGoldBase: 4,
    winGoldPerAct: 2,
    winGoldPerWave: 1,
    bossGoldBonus: 6,
    attackStagger: 0.28
  };

  /* ---------- 전체 아트 목록 (90장 검증용) ---------- */
  DATA.arts = {
    backgrounds: DATA.backgrounds,
    jobs: DATA.jobs.map(function (j) { return j.art; }),
    monsters: DATA.monsters.map(function (m) { return m.art; }),
    special: [DATA.artSpecial.chest]
  };

  /* ---------- 시작 직종 풀 (저비용 8종) ---------- */
  DATA.starterPool = ['rogue', 'acrobat', 'archer', 'herbalist', 'cook', 'gambler', 'wanderer', 'merchant'];

  return DATA;
});
