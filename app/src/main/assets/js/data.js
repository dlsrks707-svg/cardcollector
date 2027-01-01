/*
 * 리틀 포켓 판타지 — 데이터 (직종 45종 · 기질 81종 · 아이템 · 몬스터 47종 · 던전 10곳 · 사건 · 희귀 조우 · 방관자 개입 · 의뢰)
 * 기획서 v2.3 (v2.2 + v1.3.0 희귀 조우 3종 · 버려진 연금 연구실 · 제3자(방관자) 개입) 기준.
 * UMD: 브라우저에서는 window.LPFData, Node 테스트에서는 require() 로 읽습니다.
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.LPFData = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var DATA = {};

  DATA.app = {
    name: '리틀 포켓 판타지',
    version: '1.3.0',
    saveKey: 'lpf.save.v1',
    speedKey: 'lpf.speed.v1',
    bystanderKey: 'lpf.bystander.v1',
    settingsKey: 'lpf.settings.v1'
  };

  /* ---------- v1.3.0 전용 일러스트 · 배경 · 사운드 매핑 ----------
   * v1.2.0 팬스킹풍 각진 팝아트 카툰 75장 + v1.3.0 신규 15장(전용 몬스터 11 + 희귀 조우 3 + 연구실 배경 1 = 90장).
   * 몬스터 47종은 전부 1:1 전용 아트(m_chest 는 미믹 선택지용 일반 상자 기믹).
   * (경로: assets/art/<key>.webp, assets/audio/<파일>) */
  DATA.artThemes = {
    title: 'bg_title', tavern: 'bg_tavern',
    field: 'bg_field', indoor: 'bg_indoor', forest: 'bg_forest', camp: 'bg_camp',
    swamp: 'bg_swamp', mine: 'bg_mine', library: 'bg_library', tomb: 'bg_tomb', ruins: 'bg_ruins',
    lab: 'bg_lab'
  };
  DATA.artSpecial = { title: 'bg_title', emblem: 'j_wanderer', chest: 'm_chest' };
  DATA.bgm = {
    tavern: 'audio/bgm_tavern.mp3',
    dungeon: 'audio/bgm_dungeon.mp3'
  };

  /* ---------- 1. 오프닝 인트로 (담백한 판타지 톤) ---------- */
  DATA.intro = [
    '해 질 녘, 낡은 선술집의 등불이 하나둘 켜졌다.',
    '낡은 지도 한 장과 작은 가죽 주머니를 쥔 이가 문을 열고 들어온다.',
    '세상은 넓고, 주머니는 작다. 그러나 모험은 언제나 작은 주머니에서 시작되었다.',
    '의뢰서를 골라 파티를 꾸리고, 오늘도 문 너머로 발을 내딛는다.'
  ];
  DATA.titleTap = '터치하여 시작!';

  /* ---------- 2. 등급 (S~F) ---------- */
  DATA.grades = [
    { id: 'F', idx: 0, mult: 1.00, hire: 100 },
    { id: 'E', idx: 1, mult: 1.15, hire: 220 },
    { id: 'D', idx: 2, mult: 1.30, hire: 450 },
    { id: 'C', idx: 3, mult: 1.50, hire: 900 },
    { id: 'B', idx: 4, mult: 1.75, hire: 1800 },
    { id: 'A', idx: 5, mult: 2.00, hire: 3500 },
    { id: 'S', idx: 6, mult: 2.30, hire: 7000 }
  ];
  DATA.gradeIds = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
  // 승급 조건: 누적 완주 횟수 (F→E 3 / E→D 5 / D→C 8 / C→B 12 / B→A 16 / A→S 20)
  DATA.promotionNeed = [3, 5, 8, 12, 16, 20, null];

  DATA.statKeys = ['hp', 'atk', 'def', 'hit', 'eva', 'crit', 'spd', 'morale', 'judgment', 'explore'];
  DATA.statLabels = {
    hp: '체력', atk: '공격력', def: '방어력', hit: '명중률', eva: '회피율',
    crit: '치명타율', spd: '행동력', morale: '사기', judgment: '판단력', explore: '탐색력'
  };
  DATA.statIcons = {
    hp: '❤️', atk: '⚔️', def: '🛡️', hit: '🎯', eva: '💨', crit: '💥', spd: '⚡',
    morale: '🔥', judgment: '🧭', explore: '🔭'
  };

  /* ---------- 3. 직종별 고유 스탯 배분 (아키타입) ---------- */
  DATA.archetypes = {
    tank:      { hp: 1.50, atk: 0.85, def: 1.50, hit: 0.95, eva: 0.75, crit: 0.65, spd: 0.75, morale: 1.05, judgment: 0.95, explore: 0.85 },
    warrior:   { hp: 1.20, atk: 1.25, def: 1.10, hit: 1.00, eva: 0.90, crit: 1.00, spd: 0.95, morale: 1.00, judgment: 0.90, explore: 0.85 },
    berserker: { hp: 1.25, atk: 1.45, def: 0.85, hit: 0.95, eva: 0.80, crit: 1.15, spd: 1.00, morale: 0.90, judgment: 0.75, explore: 0.80 },
    rogue:     { hp: 0.90, atk: 1.05, def: 0.80, hit: 1.05, eva: 1.30, crit: 1.25, spd: 1.20, morale: 0.95, judgment: 1.05, explore: 1.05 },
    ranger:    { hp: 0.95, atk: 1.10, def: 0.85, hit: 1.20, eva: 1.10, crit: 1.15, spd: 1.05, morale: 1.00, judgment: 1.00, explore: 1.10 },
    caster:    { hp: 0.80, atk: 1.30, def: 0.75, hit: 0.95, eva: 0.85, crit: 1.00, spd: 0.95, morale: 1.05, judgment: 1.15, explore: 1.10 },
    healer:    { hp: 0.90, atk: 0.80, def: 0.90, hit: 0.90, eva: 0.85, crit: 0.75, spd: 0.90, morale: 1.20, judgment: 1.10, explore: 0.95 },
    support:   { hp: 0.95, atk: 0.85, def: 0.95, hit: 0.95, eva: 0.95, crit: 0.85, spd: 0.95, morale: 1.15, judgment: 1.15, explore: 1.00 },
    scout:     { hp: 0.90, atk: 0.95, def: 0.85, hit: 1.10, eva: 1.20, crit: 1.05, spd: 1.15, morale: 1.00, judgment: 1.10, explore: 1.25 },
    scholar:   { hp: 0.80, atk: 0.70, def: 0.75, hit: 0.90, eva: 0.90, crit: 0.80, spd: 0.90, morale: 1.00, judgment: 1.30, explore: 1.35 },
    crafter:   { hp: 0.95, atk: 0.90, def: 0.95, hit: 0.95, eva: 0.85, crit: 0.90, spd: 0.90, morale: 1.00, judgment: 1.10, explore: 1.05 },
    merchant:  { hp: 0.90, atk: 0.80, def: 0.85, hit: 0.95, eva: 1.00, crit: 0.85, spd: 1.00, morale: 1.10, judgment: 1.20, explore: 1.10 },
    performer: { hp: 0.85, atk: 0.75, def: 0.75, hit: 0.95, eva: 1.25, crit: 0.90, spd: 1.10, morale: 1.25, judgment: 1.00, explore: 0.95 },
    wanderer:  { hp: 0.95, atk: 0.90, def: 0.85, hit: 1.00, eva: 1.00, crit: 0.85, spd: 1.00, morale: 1.00, judgment: 1.00, explore: 1.05 }
  };

  /* ---------- 4. 직종 45종 ----------
   * role: combat(24) / noncombat(13) / wanderer(1) / advanced(방랑자 전직 7)
   * tags: 사건 · 이벤트 이해도 보정이 붙는 전문 분야
   * escape: 도주 성공률 고유 보정 (도적 · 곡예사 · 음유시인 · 광대)
   * slots: 개인 소모품 슬롯 (기본 4, 상인 · 도굴꾼 6)
   * trust/distrust: 의심병 확률 −10%p / +5%p
   */
  DATA.jobs = [
    // ===== 전투 직종 24종 =====
    { id: 'guardian', name: '수호기사', role: 'combat', arch: 'tank', tendency: '신중', art: 'j_guardian', weapon: 'sword',
      trait: '방패 방어, 아군 보호(후열 피격 감소)', weakness: '은신 · 함정 해체',
      tags: ['defend', 'guard', 'fight'], desc: '방패로 전열을 지키며 동료를 감싸는 탱커.' },
    { id: 'mercenary', name: '용병', role: 'combat', arch: 'warrior', tendency: '균형', art: 'j_swordsman', weapon: 'sword',
      trait: '상황 판단 — 체력·소모품을 보고 신중히 후퇴 결정', weakness: '고대어 · 마법 해독',
      tags: ['fight', 'guard', 'scout'], desc: '전장을 읽고 적당한 때에 물러날 줄 아는 베테랑.' },
    { id: 'barbarian', name: '바바리안', role: 'combat', arch: 'berserker', tendency: '전투광', art: 'j_berserker', weapon: 'mace',
      trait: '높은 공격력, 후퇴를 거의 안 함(승계 확률 낮음)', weakness: '정밀 조사 · 잠입',
      tags: ['fight', 'force'], desc: '도끼를 뽑으면 물러서지 않는 전투광.' },
    { id: 'rogue', name: '도적', role: 'combat', arch: 'rogue', tendency: '기회주의', art: 'j_rogue', weapon: 'dagger',
      trait: '함정 해체, 비밀 통로 탐색, 불리 시 빠른 후퇴, 도주 보정', weakness: '정면 장기전 · 탱킹',
      tags: ['trap', 'lock', 'scout', 'chest'], escape: true, distrust: true,
      desc: '함정과 자물쇠, 어두운 길을 잘 아는 민첩한 사냥꾼.' },
    { id: 'cleric', name: '성직자', role: 'combat', arch: 'healer', tendency: '신중', art: 'j_cleric', weapon: 'mace',
      trait: '회복, 언데드 정화, 상태이상 치료 (파티 의심병 −10%)', weakness: '도굴 · 수상한 거래',
      tags: ['holy', 'heal', 'undead', 'rescue'], trust: true,
      desc: '신의 빛으로 동료를 치유하고 언데드를 정화한다.' },
    { id: 'priest', name: '사제', role: 'combat', arch: 'healer', tendency: '신중', art: 'j_cleric', weapon: 'staff',
      trait: '후열 치유 · 사기 케어 전담 (파티 의심병 −10%)', weakness: '직접 공격',
      tags: ['heal', 'holy', 'rescue', 'undead'], trust: true, priest: true,
      desc: '조용히 뒤에서 모두를 돌보는 순수 힐러.' },
    { id: 'archer', name: '궁수', role: 'combat', arch: 'ranger', tendency: '신중', art: 'j_archer', weapon: 'bow',
      trait: '선제 사격, 도주/비행 적 저격, 야외 정찰', weakness: '근접 포위전',
      tags: ['ranged', 'scout', 'beast', 'hit'], desc: '숨을 고르고 한 발로 급소를 노리는 명사수.' },
    { id: 'gunner', name: '총잡이', role: 'combat', arch: 'ranger', tendency: '대담', art: 'j_gunner', weapon: 'gun',
      trait: '선제 공격, 높은 치명타율', weakness: '사격 후 재장전으로 턴 소모',
      tags: ['ranged', 'fight', 'crit'], desc: '한 방에 건 모든 것을 거는 대담한 사수.' },
    { id: 'mage', name: '마법사', role: 'combat', arch: 'caster', tendency: '탐구', art: 'j_mage', weapon: 'staff',
      trait: '광역 · 속성(화염/냉기) 공격, 마법 결계 · 유물 감지', weakness: '근접 피격(낮은 체력)',
      tags: ['magic', 'ancient', 'decode', 'element'], desc: '원소의 결을 읽고 주문으로 적을 불태운다.' },
    { id: 'bard', name: '음유시인', role: 'combat', arch: 'performer', tendency: '자유분방', art: 'j_bard', weapon: 'dagger',
      trait: '파티 사기 회복, 명중/치명 버프, NPC 협상 · 소문 수집, 도주 보정', weakness: '단독 전투',
      tags: ['social', 'negotiate', 'morale'], escape: true,
      desc: '노래 한 소절로 파티의 사기를 끌어올린다.' },
    { id: 'raider', name: '약탈자', role: 'combat', arch: 'rogue', tendency: '대담', art: 'j_raider', weapon: 'sword',
      trait: '근접전 + 투척 공격으로 원거리 견제, 약탈 골드↑', weakness: '신성 · 규율 사건',
      tags: ['fight', 'force', 'negotiate', 'elite'], desc: '칼과 단도를 가리지 않고 약탈하는 변칙 딜러.' },
    { id: 'assassin', name: '암살자', role: 'combat', arch: 'rogue', tendency: '기회주의', art: 'j_assassin', weapon: 'dagger',
      trait: '높은 기본 치명타 + 보스 · 엘리트 추가 치명타, 은신 · 기습', weakness: '장기전 · 방어',
      tags: ['stealth', 'hit', 'elite', 'crit'], desc: '그림자 속에서 급소만을 노린다.' },
    { id: 'noble', name: '귀족', role: 'combat', arch: 'warrior', tendency: '대담', art: 'j_noble', weapon: 'sword',
      trait: '1:1 결투, 권위 협상 (파티 의심병 +5%)', weakness: '늪 · 하수도 등 험지',
      tags: ['negotiate', 'social', 'duel', 'fight'], distrust: true,
      desc: '품위 있는 결투와 권위로 사람을 다루는 결투가.' },
    { id: 'adventurer', name: '모험가', role: 'combat', arch: 'scout', tendency: '균형', art: 'j_swordsman', weapon: 'sword',
      trait: '탐색 및 몬스터 대응 능력이 높은 균형형', weakness: '—',
      tags: ['explore', 'scout', 'beast', 'fight'], desc: '전투와 탐험을 고루 해내는 팔방미인.' },
    { id: 'paladin', name: '성기사', role: 'combat', arch: 'tank', tendency: '신중', art: 'j_paladin', weapon: 'mace',
      trait: '수호기사보다 공격 · 언데드 특효 · 아군 소량 치유 (의심병 −10%)', weakness: '—',
      tags: ['holy', 'undead', 'guard', 'heal'], trust: true,
      desc: '신념을 갑옷 삼아 언데드를 베어 넘기는 성전사.' },
    { id: 'spellsword', name: '마검사', role: 'combat', arch: 'warrior', tendency: '균형', art: 'j_spellsword', weapon: 'sword',
      trait: '검술에 속성 마법 부여, 마법 저항↑', weakness: '은신',
      tags: ['magic', 'fight', 'element', 'crit'], element: true,
      desc: '칼날에 원소를 새겨 싸우는 하이브리드 딜러.' },
    { id: 'necromancer', name: '강령술사', role: 'combat', arch: 'caster', tendency: '탐구', art: 'j_necromancer', weapon: 'staff',
      trait: '해골 · 망령 소환으로 전열 보충, 묘지 · 저주 유적 강점', weakness: '신성 사건, 사제와 충돌',
      tags: ['curse', 'undead', 'summon', 'magic'], distrust: true,
      desc: '죽은 자들의 군세를 부리는 어둠의 학자.' },
    { id: 'druid', name: '드루이드', role: 'combat', arch: 'support', tendency: '신중', art: 'j_druid', weapon: 'staff',
      trait: '야수 변신 근접전 + 자연 치유, 숲 · 늪지 사건 이점', weakness: '—',
      tags: ['nature', 'beast', 'heal', 'swamp', 'herb'], desc: '자연의 이치에 따라 변신하고 치유한다.' },
    { id: 'monk', name: '수도승', role: 'combat', arch: 'rogue', tendency: '균형', art: 'j_monk', weapon: 'mace',
      trait: '맨손 연타, 높은 회피, 상태이상 저항, 장비 손상 면역', weakness: '—',
      tags: ['fight', 'dodge', 'resist', 'force'], desc: '맨몸으로 적의 흐름을 흘려보내는 격투가.' },
    { id: 'warlock', name: '흑마법사', role: 'combat', arch: 'caster', tendency: '기회주의', art: 'j_necromancer', weapon: 'staff',
      trait: '강력한 디버프 · 흡혈, 금지된 제단 · 금서 사건 고보상', weakness: '아군 의심병 자극 가능',
      tags: ['curse', 'dark', 'magic', 'ancient'], distrust: true,
      desc: '금지된 지식과 계약으로 힘을 얻는다.' },
    { id: 'summoner', name: '소환사', role: 'combat', arch: 'caster', tendency: '신중', art: 'j_summoner', weapon: 'staff',
      trait: '정령 · 수호수를 불러 싸우게 함, 속성 약점 공략', weakness: '—',
      tags: ['element', 'magic', 'support', 'spirit'], element: true,
      desc: '정령과 계약해 싸움을 맡기는 후열 지원가.' },
    { id: 'shaman', name: '주술사', role: 'combat', arch: 'support', tendency: '신중', art: 'j_summoner', weapon: 'mace',
      trait: '토템으로 파티 강화, 영혼 · 저주 해제, 적 속도 · 명중 저하', weakness: '—',
      tags: ['buff', 'spirit', 'curse', 'magic'], desc: '토템을 세워 아군을 북돋우고 저주를 푼다.' },
    { id: 'berserker', name: '광전사', role: 'combat', arch: 'berserker', tendency: '전투광', art: 'j_berserker', weapon: 'mace',
      trait: '방어를 버리고 체력이 깎일수록 공격 · 치명타 상승', weakness: '회피 · 방어가 낮아 회복 소모가 큼',
      tags: ['fight', 'force', 'rage', 'crit'], desc: '상처가 깊어질수록 더 미친 듯이 몰아치는 폭주형.' },
    { id: 'gambler', name: '도박사', role: 'combat', arch: 'performer', tendency: '기회주의', art: 'j_gambler', weapon: 'dagger',
      trait: '주사위와 확률에 승부, 대박 시 치명타 · 보상 증가, 이벤트 확률 보정', weakness: '확률에 따라 크게 흔들림',
      tags: ['luck', 'dice', 'negotiate', 'merchant'], desc: '동전 한 닢에도 운명을 거는 변수형 승부사.' },

    // ===== 비전투 직종 13종 =====
    { id: 'scholar', name: '학자', role: 'noncombat', arch: 'scholar', tendency: '탐구', art: 'j_scholar', weapon: 'staff',
      trait: '고대 문명 · 비석 해독, 유적 히든 이벤트 해금', weakness: '근접전',
      tags: ['decode', 'ancient', 'library', 'investigate', 'magic'], desc: '낡은 글자 속에서 길을 읽어내는 현자.' },
    { id: 'herbalist', name: '약초사', role: 'noncombat', arch: 'scholar', tendency: '신중', art: 'j_herbalist', weapon: 'dagger',
      trait: '약초 · 독초 감별, 채집, 식량/상태이상 보조', weakness: '근접전 · 함정 돌파',
      tags: ['gather', 'herb', 'poison', 'swamp', 'nature'], desc: '약초와 독초를 척 보면 구별하는 채집 명인.' },
    { id: 'graverobber', name: '도굴꾼', role: 'noncombat', arch: 'scout', tendency: '탐욕', art: 'j_rogue', weapon: 'dagger',
      trait: '유적 비밀 방 · 보물 상자 발굴, 암상인 루트 이점, 개인 소모품 6칸', weakness: '정면 전투 · 신성 사건',
      tags: ['chest', 'lock', 'trap', 'undead', 'explore'], slots: 6, distrust: true,
      desc: '잠긴 문과 묻힌 보물을 냄새로 찾아내는 탐욕스러운 탐험가.' },
    { id: 'alchemist', name: '연금술사', role: 'noncombat', arch: 'scholar', tendency: '탐구', art: 'j_alchemist', weapon: 'staff',
      trait: '모은 재료로 포션 · 해독제 · 화염병 즉석 조합, 독 · 산성 함정 대응', weakness: '직접 전투',
      tags: ['poison', 'craft', 'herb', 'decode'], desc: '재료만 있으면 무엇이든 약으로 만드는 조제 전문가.' },
    { id: 'artificer', name: '마도공학자', role: 'noncombat', arch: 'crafter', tendency: '신중', art: 'j_artificer', weapon: 'mace',
      trait: '고대 기계 · 잠긴 금고 · 마법 장치 해제, 야영 방어막', weakness: '근접전 · 신성 사건',
      tags: ['lock', 'device', 'mechanical', 'trap', 'craft'], desc: '마력과 톱니바퀴로 잠긴 것을 여는 기술자.' },
    { id: 'cartographer', name: '지도제작자', role: 'noncombat', arch: 'scout', tendency: '신중', art: 'j_scholar', weapon: 'dagger',
      trait: '미로 길 잃음 방지(길치 보정), 비밀 지름길 발견', weakness: '직접 전투',
      tags: ['path', 'scout', 'explore', 'decode'], desc: '발걸음마다 지도를 그려 길을 잃지 않는다.' },
    { id: 'merchant', name: '상인', role: 'noncombat', arch: 'merchant', tendency: '기회주의', art: 'j_merchant', weapon: 'dagger',
      trait: '전리품 적재량↑, 암상인 거래 · 귀환 골드 +20%, 개인 소모품 6칸', weakness: '위험 돌파(가장 먼저 후퇴)',
      tags: ['dark', 'negotiate', 'merchant', 'social'], slots: 6,
      desc: '어디서든 값을 매기고 흥정하는 떠돌이 장사꾼.' },
    { id: 'hunter', name: '사냥꾼', role: 'noncombat', arch: 'ranger', tendency: '신중', art: 'j_archer', weapon: 'bow',
      trait: '야수 · 보스 흔적 사전 추적, 야영 식량 자급', weakness: '고대 유적 해독',
      tags: ['beast', 'track', 'scout', 'ranged'], desc: '발자국과 흔적으로 짐승의 길을 읽는다.' },
    { id: 'blacksmith', name: '대장장이', role: 'noncombat', arch: 'crafter', tendency: '균형', art: 'j_blacksmith', weapon: 'mace',
      trait: '원정 중 무기 · 갑옷 임시 연마, 내구도 수리 (제작 비용 할인 · 대성공↑)', weakness: '—',
      tags: ['repair', 'craft', 'force', 'device'], desc: '불 앞에서 태어난 장인. 장비 제작의 달인.' },
    { id: 'cook', name: '요리사', role: 'noncombat', arch: 'support', tendency: '균형', art: 'j_cook', weapon: 'dagger',
      trait: '야영 시 식량 소모 절감, 요리로 파티 사기 회복 · 버프', weakness: '—',
      tags: ['camp', 'morale', 'food', 'rescue'], desc: '식재료 하나로 파티의 기운을 되살린다.' },
    { id: 'tamer', name: '조련사', role: 'noncombat', arch: 'scout', tendency: '신중', art: 'j_druid', weapon: 'bow',
      trait: '야수형 몬스터 회유 · 전투 회피, 길들인 짐승으로 정찰 · 전투 보조', weakness: '—',
      tags: ['beast', 'nature', 'scout', 'negotiate'], desc: '야수와 말이 통하는 온순한 조련사.' },
    { id: 'astrologer', name: '점성술사', role: 'noncombat', arch: 'scholar', tendency: '탐구', art: 'j_scholar', weapon: 'staff',
      trait: '다음 구역 위험 예지, 주사위 대실패 방지, 돌발 이벤트 확률 보정', weakness: '—',
      tags: ['luck', 'omen', 'divine', 'decode'], desc: '별의 흐름으로 앞날을 점치는 예언가.' },
    { id: 'clown', name: '광대', role: 'noncombat', arch: 'performer', tendency: '자유분방', art: 'j_bard', weapon: 'dagger',
      trait: '도발 · 명중 저하 · 사기 회복 특화 교란형, 도주 보정', weakness: '직접 공격력 · 방어력이 매우 낮음',
      tags: ['taunt', 'social', 'dodge', 'negotiate'], escape: true,
      desc: '몸짓 한 번으로 적을 약 올리고 동료를 웃게 한다.' },

    // ===== 무직 1종 =====
    { id: 'wanderer', name: '방랑자', role: 'wanderer', arch: 'wanderer', tendency: '균형', art: 'j_wanderer', weapon: 'sword',
      trait: '아무 능력이 없지만 3회 탐험을 완료하면 무기 · 행동 · 서재에 따라 전직', weakness: '전직 전까지 모든 능력 없음',
      tags: [], desc: '아직 아무것도 되지 못한, 작은 주머니의 주인.' },

    // ===== 방랑자 전직 7종 =====
    { id: 'swordsman', name: '검객', role: 'advanced', arch: 'warrior', tendency: '균형', art: 'j_swordsman', weapon: 'sword',
      trait: '치명타, 회피 반격을 하는 전열 전사', weakness: '—', tags: ['fight', 'crit', 'duel'], desc: '검 한 자루에 모든 것을 건 전열 전사.' },
    { id: 'armorbreaker', name: '갑옷파괴자', role: 'advanced', arch: 'berserker', tendency: '대담', art: 'j_berserker', weapon: 'mace',
      trait: '타격 시 방어력 저하 및 기절 · 행동력 저하', weakness: '—', tags: ['force', 'break', 'fight'], desc: '둔기로 갑옷을 부수는 파괴의 달인.' },
    { id: 'shieldman', name: '방패전사', role: 'advanced', arch: 'tank', tendency: '신중', art: 'j_guardian', weapon: 'shield',
      trait: '방어로 일정 확률 완벽 무효화, 아군 보호 특화', weakness: '—', tags: ['guard', 'defend', 'fight'], desc: '방패 하나로 모두를 가리는 방어의 화신.' },
    { id: 'lancer', name: '창술사', role: 'advanced', arch: 'warrior', tendency: '대담', art: 'j_lancer', weapon: 'spear',
      trait: '공격 시 일정 확률 행동력 증가 및 추가 공격', weakness: '—', tags: ['fight', 'reach', 'spd'], desc: '긴 창으로 먼저 찌르고 또 찌른다.' },
    { id: 'acrobat', name: '곡예사', role: 'advanced', arch: 'rogue', tendency: '기회주의', art: 'j_acrobat', weapon: 'dagger',
      trait: '높은 회피, 단검 투척으로 적 행동력 감소, 도주 보정', weakness: '—', tags: ['dodge', 'throw', 'trap'], escape: true, desc: '공중을 나는 듯 흘리고 던지는 곡예사.' },
    { id: 'tactician', name: '전술가', role: 'advanced', arch: 'support', tendency: '신중', art: 'j_tactician', weapon: 'sword',
      trait: '전투 지휘, 파티 명중 · 선공 보조', weakness: '—', tags: ['command', 'tactics', 'support', 'negotiate'], desc: '병법서고의 지식으로 전장을 설계한다.' },
    { id: 'runemage', name: '룬마법사', role: 'advanced', arch: 'caster', tendency: '탐구', art: 'j_mage', weapon: 'staff',
      trait: '고대 각인 마법으로 일시적 강화 · 보호, 속성 유효타', weakness: '사전 준비가 없으면 비전투직 수준의 전투력', tags: ['magic', 'rune', 'ancient', 'element'], element: true, desc: '고대 룬을 읽어 힘을 빌리는 각인 마법사.' }
  ];

  /* ---------- 5. 기질 81종 ----------
   * cat: personality(21) / body(20) / specialty(25) / weakness(15)
   * mods: 스탯 보정 (hpPct, atkPct, defPct, hitAdd, evaAdd, critAdd, spdAdd, moraleAdd, judgmentAdd, exploreAdd,
   *       goldPct, healPct, escapeAdd, firstAtkPct, trapAvoid, dropPct)
   * tagBonus: 사건 판정 보정 (+n) / penaltyTag: -n
   * flags: 엔진이 직접 참조하는 특수 동작
   */
  DATA.quirkCats = {
    personality: '성격 · 태도', body: '신체 · 감각', specialty: '특기', weakness: '약점'
  };

  DATA.quirks = [
    // ===== 성격 · 태도 21종 =====
    { id: 'egoist', name: '이기주의', cat: 'personality', type: '조건부 확정', desc: '이점: 본인 치명타율 · 회피율 +10% / 발동: HP 30% 이하가 되면 회복 소모품을 우선 사용하고 후퇴 투표에 찬성.', mods: { critAdd: 10, evaAdd: 5 }, flags: ['selfish'] },
    { id: 'devotion', name: '헌신주의', cat: 'personality', type: '조건부 확정', desc: '이점: 파티 전체 방어 · 사기 +10% / 발동: 동료가 빈사일 때 다음 단일 공격을 대신 맞는다.', mods: { defPct: 10, moraleAdd: 6 }, partyMods: { defPct: 8 }, flags: ['protect'] },
    { id: 'greedy', name: '욕심쟁이', cat: 'personality', type: '확률형 30%', desc: '이점: 골드 · 드랍량 +20% / 발동: 보물 상자 발견 시 함정 확인 없이 선개봉, 목표 달성 후에도 추가 탐색 고집.', mods: { goldPct: 20, dropPct: 20 }, flags: ['greedy'] },
    { id: 'hatemonger', name: '특정 혐오자', cat: 'personality', type: '확률형 15%', desc: '이점: 지정 종족(고블린 · 언데드) 대상 피해 +25% / 발동: 해당 종족 조우 시 15% 확률로 우선 돌진.', mods: {}, flags: ['hatemonger'] },
    { id: 'suspicious', name: '의심병', cat: 'personality', type: '확률형 20%', desc: '이점: 매복 · 함정 사전 감지 +20% / 발동: 암상인 · 수상한 거래를 거부하고, 다른 파티원·공용 배낭에서 받은 소모품을 거부한다. 자기 개인 슬롯 소모품은 정상 사용. 신뢰 직종 −10%p / 귀족·도적·부도덕 +5%p.', mods: { trapAvoid: 20 }, flags: ['suspicious'] },
    { id: 'reckless', name: '무모함', cat: 'personality', type: '확률형 30%', desc: '이점: 선공권 확보 및 첫 턴 공격력 +20% / 발동: 위험 경고 앞에서도 정면 돌파를 선택.', mods: { firstAtkPct: 20 }, flags: ['reckless'] },
    { id: 'coward', name: '겁쟁이', cat: 'personality', type: '확률형 30% + 조건부', desc: '이점: 회피 성공률 +5%, 도주 성공률 ↑ / 발동: 보스 · 강적 조우 시 방어/도주 시도, 파티원 2명 이상 쓰러지면 확정으로 후퇴를 요청.', mods: { evaAdd: 5, escapeAdd: 6 }, flags: ['coward'] },
    { id: 'collector', name: '수집벽', cat: 'personality', type: '확률형 20%', desc: '이점: 희귀 유물 · 숨겨진 단서 발견률 ↑ / 발동: 수상한 제단 · 기물을 그냥 못 지나치고 건드려 돌발 사건을 유발.', mods: {}, flags: ['curious'] },
    { id: 'vengeful', name: '복수심', cat: 'personality', type: '확률형 20%', desc: '이점: 치명타 피격 · 아군 전투불능 시 공격력 +20% / 발동: 해당 적을 처치하기 전까지 후퇴 거부.', mods: {}, flags: ['vengeful'] },
    { id: 'stubborn', name: '고집불통', cat: 'personality', type: '확률형 25%', desc: '이점: 공포 · 매혹 · 혼란 저항 +20% / 발동: 후퇴 투표 · 갈림길 선택에서 파티 의견에 반대.', mods: {}, flags: ['stubborn'] },
    { id: 'bluff', name: '허세', cat: 'personality', type: '확률형 20%', desc: '이점: 전투 시작 시 파티 사기 소폭 ↑ / 발동: 불리한 상황에서도 방어 대신 무리한 공격 선택.', mods: { moraleAdd: 3 }, flags: ['bluff'] },
    { id: 'optimist', name: '낙천주의', cat: 'personality', type: '확률형 15%', desc: '이점: 휴식 시 사기 회복량 +20%, 공포 페널티 완화 / 발동: 함정 · 매복 경계 시 안일한 판단.', mods: { moraleAdd: 2 }, flags: ['optimist'] },
    { id: 'cleanfreak', name: '결벽증', cat: 'personality', type: '확률형 15%', desc: '이점: 질병 · 독 저항 +15% / 페널티: 늪지 · 하수도 · 부패 구역에서 사기 −10%, 15% 확률로 시체 · 오염 상자 수색 거부.', mods: {}, flags: ['cleanfreak'] },
    { id: 'cynic', name: '냉소주의', cat: 'personality', type: '페널티', desc: '이점: 매혹 · 현혹 · 공포 이벤트 높은 저항 / 페널티: 아군의 격려 · 사기 버프 효율 −15%.', mods: {}, flags: ['cynic'] },
    { id: 'authoritarian', name: '권위주의', cat: 'personality', type: '확률형 20%', desc: '이점: 본인이 리더일 때 파티 명중 · 방어 +5% / 발동: 리더가 아닐 때 20% 확률로 리더 지시 무시.', mods: {}, partyMods: { hitAdd: 0 }, flags: ['authoritarian'] },
    { id: 'rivalry', name: '경쟁심', cat: 'personality', type: '확률형 15%', desc: '이점: 동료가 적을 처치하면 자극받아 다음 턴 공격력 +15% / 발동: 회복 · 방어 양보 없이 무리한 공격.', mods: {}, flags: ['rivalry'] },
    { id: 'thrifty', name: '절약정신', cat: 'personality', type: '확률형 20%', desc: '이점: 원정 중 보급 소모 확률 감소 / 발동: 위기 시 고급 회복약 사용을 아끼다 타이밍 지연.', mods: {}, flags: ['thrifty'] },
    { id: 'compassion', name: '동정심', cat: 'personality', type: '페널티', desc: '이점: 포로 · 부상자 · NPC 조우에서 평화 해결 · 추가 보상 확률 ↑ / 페널티: 도움이 필요한 NPC를 외면하면 본인 사기 저하.', mods: {}, tagBonus: { rescue: 2, negotiate: 1 }, flags: ['compassion'], priestAffinity: true },
    { id: 'wanderlust', name: '방랑벽', cat: 'personality', type: '페널티', desc: '이점: 야외 · 숲 · 장거리 원정에서 길 찾기 보너스 / 페널티: 지하 · 폐쇄 던전에 장기 체류하면 사기 저하.', mods: {}, tagBonus: { path: 1, explore: 1 }, flags: ['wanderlust'] },
    { id: 'capricious', name: '변덕쟁이', cat: 'personality', type: '변동', desc: '구역 이동마다 컨디션이 바뀐다(고양 시 치명타 · 회피 +10% / 침체 시 명중 −10%), 20% 확률로 갈림길을 즉흥 변경.', mods: {}, flags: ['capricious'] },
    { id: 'superstitious', name: '미신 맹신', cat: 'personality', type: '확률형 20%', desc: '이점: 부적 · 성수 · 행운 제단 효과 +25% / 페널티: 불길한 징조 조우 시 사기 −10%, 20% 확률로 접촉 거부.', mods: {}, tagBonus: { shrine: 2 }, flags: ['superstitious'] },

    // ===== 신체 · 감각 20종 =====
    { id: 'nightvision', name: '야간 시야', cat: 'body', type: '상시', desc: '어두운 던전 · 야간 원정 시 명중 +10%, 탐색 성공률 +10%, 기습 피해 −20%.', mods: { hitAdd: 5, exploreAdd: 1 }, flags: ['nightvision'] },
    { id: 'nightblind', name: '야맹증', cat: 'body', type: '상시', desc: '어두운 구역에서 명중 · 회피 −10% 확정 (파티가 횃불을 쓰면 상쇄).', mods: { hitAdd: -5 }, flags: ['nightblind'] },
    { id: 'ironstomach', name: '강철 위장', cat: 'body', type: '상시', desc: '독 · 질병 · 상한 식량 · 늪지 사건 저항 +30%.', mods: {}, flags: ['poisonResist'] },
    { id: 'sturdy', name: '튼튼한 체격', cat: 'body', type: '상시', desc: '최대 체력 +15%, 출혈 · 기절 저항 +15%.', mods: { hpPct: 15 }, flags: [] },
    { id: 'frail', name: '유리 몸', cat: 'body', type: '상시', desc: '최대 체력 −15% 대신 회피 +10%.', mods: { hpPct: -15, evaAdd: 10 }, flags: [] },
    { id: 'acrophobia', name: '고소/폐소공포', cat: 'body', type: '상시', desc: '절벽 · 다리 또는 좁은 지하 굴 입장 시 사기 −10%, 명중 −5% 확정.', mods: {}, flags: ['claustrophobia'] },
    { id: 'racephobia', name: '특정 종족 공포증', cat: 'body', type: '확률형', desc: '지정 종족 조우 시 사기 · 명중 −10%, 20% 확률로 위축 / 이점: 해당 종족 조우 시 도주 · 회피율 +15%.', mods: {}, flags: ['racephobia'] },
    { id: 'keenhearing', name: '민감한 청각', cat: 'body', type: '상시', desc: '이점: 다음 구역으로 이동하기 전에 소리 힌트 로그를 띄운다. 기습 회피↑ / 페널티: 굉음 · 함정 폭음 피해 증가.', mods: { trapAvoid: 5 }, flags: ['keenhearing'] },
    { id: 'keensmell', name: '예민한 후각', cat: 'body', type: '상시', desc: '이점: 독가스 · 함정 · 약초 · 보물 냄새를 사전 감지 / 페널티: 악취가 심한 늪지 · 하수도에서 명중 · 사기 −5%.', mods: {}, flags: ['keensmell'] },
    { id: 'insomnia', name: '불면증', cat: 'body', type: '상시', desc: '이점: 야영 · 휴식 중 적의 기습을 완벽 차단 / 페널티: 휴식 시 체력 회복량 −20%.', mods: {}, flags: ['insomnia'] },
    { id: 'lightframe', name: '가벼운 체격', cat: 'body', type: '상시', desc: '이점: 바닥 함정 발동률 · 선제 피격 확률 감소 / 페널티: 중갑 · 무거운 전리품을 지니면 피로도 증가.', mods: { trapAvoid: 8 }, flags: ['lightframe'] },
    { id: 'thinblood', name: '약한 혈관', cat: 'body', type: '약점', desc: '출혈 저항 −20% 및 출혈 지속 피해 증가.', mods: {}, flags: ['thinblood'] },
    { id: 'poikilotherm', name: '변온 체질', cat: 'body', type: '상시', desc: '한랭 또는 고열 중 하나의 환경 저항 +25% / 정반대 환경에서는 피해 +15%.', mods: {}, flags: ['poikilotherm'] },
    { id: 'oneeye', name: '날카로운 애꾸눈', cat: 'body', type: '전용 (안대 찬 전투계열)', desc: '근 · 원거리 명중 −10%, 회피 −10%, 치명타율 +20%.', mods: { hitAdd: -5, evaAdd: -5, critAdd: 20 }, flags: ['oneeye'] },
    { id: 'jointpain', name: '관절통', cat: 'body', type: '약점', desc: '늪지 · 우천 · 장기 원정 후반부에 이동 속도 및 선공권 하락.', mods: {}, flags: ['jointpain'] },
    { id: 'anemia', name: '빈혈', cat: 'body', type: '약점', desc: '출혈 피격을 입으면 출혈이 회복될 때까지 명중률 −15%.', mods: {}, flags: ['anemia'] },
    { id: 'cough', name: '만성 기침', cat: 'body', type: '약점', desc: '은신 · 잠입 · 기습 성공률 −15% (전방의 적에게 발각될 확률 증가).', mods: {}, flags: ['cough'] },
    { id: 'motion', name: '지독한 멀미', cat: 'body', type: '약점', desc: '배 · 마차 · 흔들리는 다리 등 이동 구간에서 명중 · 회피 −10%.', mods: {}, flags: ['motion'] },
    { id: 'anosmia', name: '후각 상실', cat: 'body', type: '약점', desc: '독가스 · 상한 식량을 사전 감지할 수 없다 / 이점: 악취 · 부패 환경으로 인한 사기 저하 면역.', mods: {}, flags: ['anosmia'] },
    { id: 'sideeffect', name: '약물 부작용', cat: 'body', type: '약점', desc: '물약 · 약초 회복 효율 −20% (성직자 치유 스킬은 정상 적용).', mods: { healPct: -20 }, flags: ['sideeffect'] },

    // ===== 특기 25종 =====
    { id: 'scouting', name: '노련한 정찰', cat: 'specialty', type: '상시', desc: '함정 · 매복 사전 회피율 +15%, 갈림길 사건 주사위 보너스(+2).', mods: { trapAvoid: 15 }, tagBonus: { path: 2, scout: 1 }, flags: [] },
    { id: 'firstaid', name: '응급 처치', cat: 'specialty', type: '상시', desc: '전투 종료 후 휴식 시 회복 소모품 효율 +20%.', mods: { healPct: 20 }, flags: [] },
    { id: 'treasure', name: '보물 전문가', cat: 'specialty', type: '상시', desc: '숨겨진 방 · 비밀 상자 발견 확률 +15%, 전리품 등급 보정.', mods: { dropPct: 10 }, tagBonus: { chest: 2 }, flags: ['treasure'] },
    { id: 'ancienttongue', name: '고대어 숙달', cat: 'specialty', type: '상시', desc: '유적 · 비석 · 고서 해독 사건 주사위 보너스(+3), 저주 발동률 감소.', mods: {}, tagBonus: { decode: 3, ancient: 2 }, flags: ['ancienttongue'] },
    { id: 'ironwill', name: '강철 배짱', cat: 'specialty', type: '상시', desc: '공포 · 정신 공격 저항 +25%, 리더 승계 시 파티 사기 흔들림 방지.', mods: { moraleAdd: 5 }, flags: ['ironwill'] },
    { id: 'haggler', name: '흥정의 달인', cat: 'specialty', type: '상시', desc: '탐험 중 상인 거래 · 마을 귀환 정산 시 골드 · 보급 효율 +15%.', mods: { goldPct: 15 }, tagBonus: { negotiate: 1, merchant: 2 }, flags: [] },
    { id: 'camping', name: '야영의 달인', cat: 'specialty', type: '상시', desc: '야영 · 휴식 시 파티 체력 · 사기 회복량 +20%, 식량 절약 확률.', mods: {}, flags: ['camping'] },
    { id: 'terrain', name: '지형 숙련', cat: 'specialty', type: '상시', desc: '지정 지형(숲 · 늪 · 지하)에서 이동 피로도 감소, 길 잃음 사건 방지.', mods: {}, tagBonus: { terrain: 2, path: 1 }, flags: ['terrain'] },
    { id: 'firststrike', name: '선제 타격', cat: 'specialty', type: '상시', desc: '전투 첫 턴 선공권 보정 및 첫 턴 공격 피해 +15%.', mods: { firstAtkPct: 15 }, flags: [] },
    { id: 'fighting', name: '역전의 투지', cat: 'specialty', type: '상시', desc: '본인 체력 40% 이하 시 방어 · 상태이상 저항 +15%.', mods: {}, flags: ['laststand'] },
    { id: 'magicsense', name: '마법 감응', cat: 'specialty', type: '상시', desc: '마법 함정 · 저주 유물 사전 감지, 마법 피해 저항 +15%.', mods: {}, tagBonus: { magic: 1 }, flags: ['magicsense'] },
    { id: 'lucky', name: '행운아', cat: 'specialty', type: '원정당 1회', desc: '원정당 1회, 사건 · 보스전 주사위 대실패 시 자동 재굴림.', mods: {}, flags: ['lucky'] },
    { id: 'packer', name: '가벼운 짐꾼', cat: 'specialty', type: '상시', desc: '파티 전리품 · 소모품 적재 한도 증가(보상량↑).', mods: { dropPct: 10 }, flags: ['packer'] },
    { id: 'moodmaker', name: '분위기 메이커', cat: 'specialty', type: '상시', desc: '야영 · 휴식 시 파티 전원 사기 추가 회복, 공포 · 절망 완화.', mods: { moraleAdd: 4 }, flags: ['moodmaker'] },
    { id: 'presence', name: '묵직한 존재감', cat: 'specialty', type: '상시', desc: '전열 배치 시 적이 후열(힐러 · 비전투 직종)을 공격할 확률 감소.', mods: { defPct: 5 }, flags: ['presence'] },
    { id: 'weakness', name: '약점 간파', cat: 'specialty', type: '상시', desc: '보스 · 강적 상대 2턴 이후 치명타율 · 방어 관통 +10%.', mods: {}, flags: ['weakness'] },
    { id: 'naturefriend', name: '자연 친화', cat: 'specialty', type: '상시', desc: '숲 · 야외 조우에서 야수 · 식물 적과의 전투 회피 · 평화 통과 확률↑.', mods: {}, tagBonus: { beast: 2, nature: 2 }, flags: ['naturefriend'] },
    { id: 'fastheal', name: '빠른 회복', cat: 'specialty', type: '상시', desc: '구역 이동마다 소량 체력 자연 회복(소모품 절약).', mods: {}, flags: ['fastheal'] },
    { id: 'lonewolf', name: '고독한 생존자', cat: 'specialty', type: '상시', desc: '파티원 2명 이상 전투불능 시 본인의 회피 · 방어 · 도주 성공률 +20%.', mods: {}, flags: ['lonewolf'] },
    { id: 'improviser', name: '임기응변', cat: 'specialty', type: '상시', desc: '불리한 돌발 사건 · 함정 발동 직전 피해 최소화 주사위 보정(+2).', mods: {}, tagBonus: { trap: 2, omen: 1 }, flags: ['improviser'] },
    { id: 'senseofdirection', name: '방향 감각', cat: 'specialty', type: '상시', desc: '미로 · 복잡한 던전에서 막다른 길 · 함정방 회피 확률↑.', mods: {}, tagBonus: { path: 2 }, flags: ['senseofdirection'] },
    { id: 'calm', name: '냉철한 판단', cat: 'specialty', type: '상시', desc: '지휘권 승계 및 후퇴 투표 시 감정 · 돌발 변수에 흔들리지 않고 안전 판단 가중치↑.', mods: { judgmentAdd: 2 }, flags: ['calm'] },
    { id: 'aim', name: '정밀 조준', cat: 'specialty', type: '상시', desc: '원거리 공격 및 도주하려는 적 마무리 명중률 +15%.', mods: { hitAdd: 3 }, flags: ['aim'] },
    { id: 'maintenance', name: '장비 관리', cat: 'specialty', type: '상시', desc: '장비 내구도 손상 · 녹슴 이벤트 면역 및 방어력 소폭↑.', mods: { defPct: 5 }, flags: ['maintenance'] },
    { id: 'comradeship', name: '전우애', cat: 'specialty', type: '상시', desc: '파티에 시너지가 맞는 직종이 포함되면 본인의 공격 · 방어 +5%.', mods: { atkPct: 3, defPct: 3 }, flags: ['comradeship'] },

    // ===== 약점 15종 =====
    { id: 'lost', name: '길치', cat: 'weakness', type: '리더 전용', desc: '파티 리더일 때만 발동. 미로 · 갈림길에서 막다른 길 · 함정방에 들어갈 확률↑ (방향 감각 동료가 있으면 상쇄).', mods: {}, tagBonus: { path: -2 }, flags: ['lost'], leaderOnly: true },
    { id: 'clumsy', name: '손재주 부족', cat: 'weakness', type: '상시', desc: '보물 상자 · 잠긴 문 · 장치 조작 사건 실패율↑ 및 도구 파손 위험.', mods: {}, tagBonus: { lock: -2, chest: -1 }, flags: ['clumsy'] },
    { id: 'badtrade', name: '흥정 서투름', cat: 'weakness', type: '상시', desc: '암상인 · 상인 거래 시 구매 비용 증가, 마을 정산 효율 −15%.', mods: { goldPct: -15 }, flags: [] },
    { id: 'badcamp', name: '야영 서투름', cat: 'weakness', type: '상시', desc: '야영 · 모닥불 담당 시 식량 소모 증가 또는 휴식 회복량 −15%.', mods: {}, flags: ['badcamp'] },
    { id: 'illiterate', name: '문맹', cat: 'weakness', type: '상시', desc: '고대 문명 · 비석 · 암호 해독 사건 성공률 대폭 하락.', mods: {}, tagBonus: { decode: -4, ancient: -3 }, flags: ['illiterate'] },
    { id: 'awkward', name: '협상 서투름', cat: 'weakness', type: '상시', desc: 'NPC 설득 · 거짓말 · 검문 통과 사건 주사위 보정 −2.', mods: {}, tagBonus: { negotiate: -2, social: -1 }, flags: [] },
    { id: 'careless', name: '덜렁거림', cat: 'weakness', type: '상시', desc: '구역 이동 시 낮은 확률로 소모품 분실.', mods: {}, flags: ['careless'] },
    { id: 'intimidated', name: '위압에 약함', cat: 'weakness', type: '상시', desc: '보스 · 강적 조우 첫 턴 사기 · 명중 −10%.', mods: {}, flags: ['intimidated'] },
    { id: 'ambushed', name: '기습 대처 미숙', cat: 'weakness', type: '상시', desc: '적의 기습 · 매복 전투 시 첫 턴 회피 · 방어 −15%.', mods: {}, flags: ['ambushed'] },
    { id: 'rangedweak', name: '원거리 견제 취약', cat: 'weakness', type: '상시', desc: '적의 원거리 · 투사체 공격에 대한 회피율 −15%.', mods: {}, flags: ['rangedweak'] },
    { id: 'isolation', name: '고립 공포', cat: 'weakness', type: '상시', desc: '아군 2명 이상 전투불능 시 명중 · 주사위 보정 −10%.', mods: {}, flags: ['isolation'] },
    { id: 'slowreflex', name: '느린 반사신경', cat: 'weakness', type: '상시', desc: '전투 선공권 하락 및 바닥 함정 회피율 −10%.', mods: { trapAvoid: -10, spdAdd: -1 }, flags: [] },
    { id: 'longfight', name: '장기전 취약', cat: 'weakness', type: '상시', desc: '전투가 4턴 이상 길어지면 명중 · 회피 −10%.', mods: {}, flags: ['longfight'] },
    { id: 'baddefense', name: '방어 미숙', cat: 'weakness', type: '상시', desc: '방어 · 피해 경감 행동 효율 −15%.', mods: { defPct: -10 }, flags: [] },
    { id: 'badattack', name: '공격 미숙', cat: 'weakness', type: '상시', desc: '공격 피해량 효율 −15%.', mods: { atkPct: -15 }, flags: [] }
  ];

  /* ---------- 6. 아이템 ---------- */
  var items = [];
  function it(id, name, kind, sub, gradeIdx, price, stats, extra) {
    var o = { id: id, name: name, kind: kind, sub: sub || '', gradeIdx: gradeIdx, price: price, sell: Math.max(1, Math.round(price * (kind === 'material' ? 0.5 : kind === 'consumable' ? 0.5 : 0.4))), stats: stats || {} };
    if (extra) for (var k in extra) o[k] = extra[k];
    items.push(o);
    return o;
  }
  // 무기
  it('w_sword_f', '낡은 철검', 'weapon', 'sword', 0, 60, { atk: 4 });
  it('w_mace_f', '나무 몽둥이', 'weapon', 'mace', 0, 55, { atk: 5 });
  it('w_shield_f', '나무 방패', 'weapon', 'shield', 0, 60, { def: 3, block: 4 });
  it('w_spear_f', '녹슨 창', 'weapon', 'spear', 0, 60, { atk: 4, spd: 1 });
  it('w_dagger_f', '주머니 단검', 'weapon', 'dagger', 0, 50, { atk: 3, crit: 3 });
  it('w_bow_f', '사냥꾼의 활', 'weapon', 'bow', 0, 65, { atk: 4, hit: 3 });
  it('w_gun_f', '구식 권총', 'weapon', 'gun', 0, 70, { atk: 5, crit: 2 });
  it('w_staff_f', '견습 지팡이', 'weapon', 'staff', 0, 60, { atk: 4, judgment: 1 });
  it('w_sword_e', '단단한 철검', 'weapon', 'sword', 1, 140, { atk: 7 });
  it('w_mace_e', '철퇴', 'weapon', 'mace', 1, 140, { atk: 8 });
  it('w_shield_e', '철제 방패', 'weapon', 'shield', 1, 150, { def: 5, block: 8 });
  it('w_spear_e', '보병 창', 'weapon', 'spear', 1, 140, { atk: 7, spd: 1 });
  it('w_dagger_e', '독 묻은 단검', 'weapon', 'dagger', 1, 130, { atk: 5, crit: 5 });
  it('w_bow_e', '단단한 활', 'weapon', 'bow', 1, 150, { atk: 7, hit: 4 });
  it('w_gun_e', '연발 권총', 'weapon', 'gun', 1, 160, { atk: 8, crit: 3 });
  it('w_staff_e', '마력 지팡이', 'weapon', 'staff', 1, 150, { atk: 6, judgment: 2 });
  it('w_sword_d', '기사단 장검', 'weapon', 'sword', 2, 380, { atk: 10, hit: 2 });
  it('w_sword_flame_d', '화염 인챈트 철검', 'weapon', 'sword', 2, 420, { atk: 10 }, { element: 'fire', desc: '화염 속성 인챈트 — 망령 등 물리 면역 적에게 유효타.' });
  it('w_dagger_frost_d', '서리 인챈트 단검', 'weapon', 'dagger', 2, 440, { atk: 8, crit: 6 }, { element: 'ice', desc: '냉기 속성 인챈트 — 망령에게 유효타.' });
  it('w_mace_holy_c', '성광의 메이스', 'weapon', 'mace', 3, 900, { atk: 13 }, { element: 'holy', desc: '신성 속성 인챈트 — 언데드와 망령에게 유효타.' });
  it('w_bow_c', '바람결 장궁', 'weapon', 'bow', 3, 760, { atk: 12, hit: 5, crit: 3 });
  it('w_staff_c', '현자의 지팡이', 'weapon', 'staff', 3, 820, { atk: 11, judgment: 3 });
  it('w_shield_c', '기사 방패', 'weapon', 'shield', 3, 800, { def: 9, block: 12, hp: 10 });
  it('w_spear_c', '기병 창', 'weapon', 'spear', 3, 780, { atk: 12, spd: 2 });
  it('w_gun_c', '마법화 권총', 'weapon', 'gun', 3, 800, { atk: 13, crit: 5 });
  it('w_mace_b', '대지의 철퇴', 'weapon', 'mace', 4, 1700, { atk: 17, def: 2 });
  it('w_sword_b', '참룡검', 'weapon', 'sword', 4, 1750, { atk: 17, crit: 4 });
  it('w_staff_b', '별빛 지팡이', 'weapon', 'staff', 4, 1800, { atk: 16, judgment: 5 });
  it('w_dagger_b', '그림자 단검', 'weapon', 'dagger', 4, 1700, { atk: 14, crit: 9 });

  // 방어구 4계열: 천옷(cloth) · 가죽옷(leather) · 부분 갑옷(halfplate) · 판금갑옷(plate)
  DATA.armorFamilies = {
    cloth: { name: '천옷', desc: '방어 아주 낮음 · 막기 0% · 회피/행동력 높음' },
    leather: { name: '가죽옷', desc: '방어 소폭 · 막기 0~5% · 회피/행동력 중상' },
    halfplate: { name: '부분 갑옷', desc: '방어 중상 · 막기 +5~10% · 회피/행동력 소폭 감소' },
    plate: { name: '판금갑옷', desc: '방어 최상 · 막기 +15~20% · 회피 −10% · 행동력 −2~3' }
  };
  it('a_cloth_f', '천옷', 'armor', 'cloth', 0, 40, { def: 2, eva: 3, spd: 1, block: 0 });
  it('a_cloth_d', '여행자 로브', 'armor', 'cloth', 2, 260, { def: 5, eva: 5, spd: 2, explore: 2, block: 0 });
  it('a_cloth_b', '현자의 로브', 'armor', 'cloth', 4, 1200, { def: 8, eva: 7, spd: 3, judgment: 3, block: 0 });
  it('a_leather_f', '가죽 조끼', 'armor', 'leather', 0, 70, { def: 4, eva: 2, spd: 1, block: 2 });
  it('a_leather_d', '사냥꾼 가죽갑', 'armor', 'leather', 2, 340, { def: 7, eva: 3, spd: 1, explore: 2, block: 4 });
  it('a_leather_c', '그림자 가죽갑', 'armor', 'leather', 3, 750, { def: 9, eva: 4, spd: 2, block: 5 });
  it('a_half_f', '낡은 흉갑', 'armor', 'halfplate', 0, 110, { def: 7, eva: -4, spd: -1, block: 6 });
  it('a_half_d', '하프 플레이트', 'armor', 'halfplate', 2, 460, { def: 11, eva: -5, spd: -1, block: 8 });
  it('a_half_c', '경갑 흉갑', 'armor', 'halfplate', 3, 880, { def: 13, eva: -5, spd: -1, hp: 10, block: 10 });
  it('a_plate_d', '기사 판금갑', 'armor', 'plate', 2, 560, { def: 14, eva: -10, spd: -2, hp: 10, block: 16 });
  it('a_plate_c', '왕실 판금갑', 'armor', 'plate', 3, 1000, { def: 17, eva: -10, spd: -2, hp: 15, block: 18 });
  it('a_plate_b', '용기사 판금갑', 'armor', 'plate', 4, 2100, { def: 22, eva: -10, spd: -3, hp: 25, block: 20 });

  // 장신구
  it('acc_judge_f', '견습 나침반', 'accessory', 'compass', 0, 60, { judgment: 2 });
  it('acc_explore_f', '탐험가의 나침반', 'accessory', 'compass', 0, 60, { explore: 2 });
  it('acc_morale_f', '행운의 동전', 'accessory', 'charm', 0, 55, { morale: 5 });
  it('acc_eva_d', '민첩의 펜던트', 'accessory', 'charm', 2, 280, { eva: 4, spd: 1 });
  it('acc_crit_d', '사냥꾼의 눈', 'accessory', 'charm', 2, 290, { crit: 4, hit: 3 });
  it('acc_hp_c', '생명의 수호석', 'accessory', 'charm', 3, 700, { hp: 25, def: 2 });
  it('acc_judge_c', '현자의 안경', 'accessory', 'compass', 3, 650, { judgment: 4, explore: 2 });
  // 이벤트 발생/연계 장신구 5종
  it('acc_rune_compass', '고대 룬 나침반', 'accessory', 'event', 3, 600, { judgment: 2 }, { effect: 'runeCompass', desc: '비밀 서재 발견 확률↑ (서재 이벤트 등장 ↑)' });
  it('acc_key_bundle', '수상한 열쇠 꾸러미', 'accessory', 'event', 2, 300, { explore: 1 }, { effect: 'keyBundle', desc: '잠긴 상자에서 전용 선택지 「열쇠 꾸러미를 쓴다」 개방' });
  it('acc_faded_relic', '빛바랜 성물', 'accessory', 'event', 2, 320, { morale: 5 }, { effect: 'fadedRelic', desc: '언데드 퇴마 · 대화 전용 선택지 개방' });
  it('acc_cipher_ring', '암상인의 암호 반지', 'accessory', 'event', 2, 300, { judgment: 2 }, { effect: 'cipherRing', desc: '암상인 조우 확률↑ · 거래 시 유리' });
  it('acc_lure_whistle', '몬스터 유인 피리', 'accessory', 'event', 2, 280, { crit: 2 }, { effect: 'lureWhistle', desc: '희귀 재료 획득↑ · 전투 빈도↑' });

  // 소모품
  it('c_potion', '치유 물약', 'consumable', 'heal', 0, 30, {}, { effect: 'heal', value: 0.40, desc: '체력 40% 회복' });
  it('c_bandage', '붕대', 'consumable', 'cure', 0, 18, {}, { effect: 'bleed', desc: '출혈 해제 (빈혈 페널티 복구)' });
  it('c_antidote', '해독제', 'consumable', 'cure', 0, 22, {}, { effect: 'poison', desc: '중독 해제' });
  it('c_ration', '식량', 'consumable', 'food', 0, 12, {}, { effect: 'ration', value: 0.15, desc: '휴식 시 사기 · 체력 회복' });
  it('c_smokebomb', '연막탄', 'consumable', 'escape', 0, 45, {}, { effect: 'smoke', desc: '사용 시 도주 성공률 80%' });
  it('c_torch', '횃불', 'consumable', 'light', 0, 15, {}, { effect: 'torch', desc: '어둠 페널티(야맹증) 상쇄' });
  it('c_holywater', '성수', 'consumable', 'holy', 0, 35, {}, { effect: 'holy', desc: '언데드에게 신성 피해 · 저주 정화' });

  // 재료 · 전리품
  it('m_herb', '약초', 'material', 'herb', 0, 16, {}, { desc: '흔한 약초. 포션 · 해독제 재료.' });
  it('m_rare_herb', '희귀 약초', 'material', 'herb', 3, 50, {}, { desc: '귀한 약초. 채집·회수 승급전 핵심 목표.' });
  it('m_poison_herb', '독초', 'material', 'herb', 0, 20, {}, { desc: '독성 있는 풀. 해독제 · 연막탄 재료.' });
  it('m_leather', '가죽', 'material', 'beast', 0, 24, {}, { desc: '짐승의 가죽.' });
  it('m_cloth', '천 조각', 'material', 'cloth', 0, 16, {}, { desc: '질긴 천 조각.' });
  it('m_bone', '뼈조각', 'material', 'undead', 0, 24, {}, { desc: '언데드의 뼈조각.' });
  it('m_ore', '철광석', 'material', 'ore', 0, 28, {}, { desc: '제련하면 무기가 되는 광석.' });
  it('m_rare_ore', '희귀 광석', 'material', 'ore', 3, 70, {}, { desc: '희귀한 빛깔의 광석.' });
  it('m_essence', '마력 정수', 'material', 'magic', 0, 60, {}, { desc: '응축된 마력. 속성 인챈트 재료.' });
  it('m_crystal', '마나 수정', 'material', 'magic', 3, 80, {}, { desc: '마력을 머금은 수정.' });
  it('m_relic', '유물 파편', 'material', 'ancient', 3, 90, {}, { desc: '고대 유물의 파편.' });
  it('m_page', '고대 문서', 'material', 'ancient', 0, 40, {}, { desc: '낡은 고대 문서 한 장.' });

  DATA.items = items;
  DATA.itemMap = {};
  items.forEach(function (x) { DATA.itemMap[x.id] = x; });

  // 상시 판매: 기본 소모품 + 기초 장비(F·E)
  DATA.shopAlways = [
    'c_potion', 'c_bandage', 'c_antidote', 'c_ration', 'c_smokebomb', 'c_torch', 'c_holywater',
    'w_sword_f', 'w_mace_f', 'w_shield_f', 'w_dagger_f', 'w_bow_f', 'w_staff_f',
    'a_cloth_f', 'a_leather_f', 'a_half_f', 'acc_judge_f', 'acc_explore_f',
    'w_sword_e', 'w_mace_e', 'w_shield_e', 'w_spear_e', 'w_dagger_e', 'w_bow_e', 'w_gun_e', 'w_staff_e'
  ];
  // 희귀 장비(시간마다 갱신 판매) 후보
  DATA.shopRarePool = [
    'w_sword_d', 'w_sword_flame_d', 'w_dagger_frost_d', 'w_mace_holy_c', 'w_bow_c', 'w_staff_c',
    'w_shield_c', 'w_spear_c', 'w_gun_c', 'w_mace_b', 'w_sword_b', 'w_staff_b', 'w_dagger_b',
    'a_cloth_d', 'a_cloth_b', 'a_leather_d', 'a_leather_c', 'a_half_d', 'a_half_c', 'a_plate_d', 'a_plate_c', 'a_plate_b',
    'acc_eva_d', 'acc_crit_d', 'acc_hp_c', 'acc_judge_c',
    'acc_rune_compass', 'acc_key_bundle', 'acc_faded_relic', 'acc_cipher_ring', 'acc_lure_whistle'
  ];

  // 제작서 (제작 100% 성공, 대장장이/연금술사 보유·등급에 따라 비용 할인 · 대성공 확률↑)
  DATA.recipes = [
    { id: 'r_potion', name: '치유 물약 2개', out: 'c_potion', qty: 2, kind: 'alchemist', gold: 8, mats: { m_herb: 2 } },
    { id: 'r_bandage', name: '붕대 2개', out: 'c_bandage', qty: 2, kind: 'alchemist', gold: 5, mats: { m_cloth: 1 } },
    { id: 'r_antidote', name: '해독제', out: 'c_antidote', qty: 1, kind: 'alchemist', gold: 8, mats: { m_herb: 1, m_poison_herb: 1 } },
    { id: 'r_smoke', name: '연막탄', out: 'c_smokebomb', qty: 1, kind: 'alchemist', gold: 12, mats: { m_cloth: 1, m_poison_herb: 1 } },
    { id: 'r_holywater', name: '성수', out: 'c_holywater', qty: 1, kind: 'alchemist', gold: 10, mats: { m_herb: 1, m_crystal: 0 } },
    { id: 'r_flame_sword', name: '화염 인챈트 철검', out: 'w_sword_flame_d', qty: 1, kind: 'smith', gold: 120, mats: { m_ore: 2, m_essence: 1 } },
    { id: 'r_holy_mace', name: '성광의 메이스', out: 'w_mace_holy_c', qty: 1, kind: 'smith', gold: 220, mats: { m_rare_ore: 1, m_relic: 1 } },
    { id: 'r_halfplate', name: '하프 플레이트', out: 'a_half_d', qty: 1, kind: 'smith', gold: 100, mats: { m_ore: 3, m_leather: 2 } },
    { id: 'r_shadow_leather', name: '그림자 가죽갑', out: 'a_leather_c', qty: 1, kind: 'smith', gold: 160, mats: { m_leather: 3, m_cloth: 1 } },
    { id: 'r_judge_glasses', name: '현자의 안경', out: 'acc_judge_c', qty: 1, kind: 'smith', gold: 150, mats: { m_crystal: 1, m_cloth: 1 } },
    { id: 'r_rune_compass', name: '고대 룬 나침반', out: 'acc_rune_compass', qty: 1, kind: 'smith', gold: 180, mats: { m_relic: 2, m_crystal: 1 } }
  ];
  // r_holywater 는 약초 1만 쓰도록 보정
  DATA.recipes[4].mats = { m_herb: 1, m_poison_herb: 1 };

  // 대성공[상급] 시 붙는 랜덤 부가 옵션 풀 (무기 · 방어구 · 장신구 종류에 맞게)
  DATA.craftBonusPool = {
    weapon: [
      { key: 'atk', label: '공격력 +3', value: 3 },
      { key: 'crit', label: '치명타율 +6%', value: 6 },
      { key: 'hit', label: '명중률 +6%', value: 6 },
      { key: 'element', label: '화염 속성 인챈트', value: 'fire' }
    ],
    armor: [
      { key: 'def', label: '방어력 +3', value: 3 },
      { key: 'block', label: '막기 +6%', value: 6 },
      { key: 'hp', label: '체력 +18', value: 18 },
      { key: 'eva', label: '회피율 +4%', value: 4 }
    ],
    accessory: [
      { key: 'judgment', label: '판단력 +2', value: 2 },
      { key: 'explore', label: '탐색력 +2', value: 2 },
      { key: 'morale', label: '사기 +6', value: 6 },
      { key: 'goldPct', label: '골드 획득 +6%', value: 6 }
    ]
  };

  /* ---------- 7. 몬스터 ---------- */
  // base 는 tier 배율 적용 전 기준값 (tier1 일반 몬스터 수준)
  function mon(id, name, art, race, personality, base, extra) {
    var o = { id: id, name: name, art: art, race: race, personality: personality, base: base || { hp: 26, atk: 7, def: 2, hit: 70, eva: 8, spd: 9 } };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }
  DATA.monsters = [
    // tier 1
    mon('m_slime', '돌멩이 슬라임', 'm_slime', 'beast', 'armored', { hp: 26, atk: 6, def: 3, hit: 66, eva: 5, spd: 7 }, { drops: ['m_cloth'], tier: 1 }),
    mon('m_moss_slime', '이끼 슬라임', 'm_moss_slime', 'plant', 'armored', { hp: 28, atk: 6, def: 3, hit: 66, eva: 6, spd: 7 }, { drops: ['m_herb', 'm_cloth'], tier: 1 }),
    mon('m_spore', '독포자 버섯', 'm_mushroom', 'plant', 'trickster', { hp: 24, atk: 6, def: 2, hit: 70, eva: 6, spd: 8 }, { drops: ['m_poison_herb', 'm_herb'], tier: 1 }),
    mon('m_crow', '야생 묘지 까마귀', 'm_crow', 'beast', 'agile', { hp: 20, atk: 7, def: 1, hit: 72, eva: 14, spd: 12 }, { drops: ['m_cloth'], tier: 1 }),
    mon('m_rat', '철창 쥐', 'm_rat', 'beast', 'agile', { hp: 20, atk: 7, def: 1, hit: 70, eva: 13, spd: 12 }, { drops: ['m_leather'], tier: 1 }),
    mon('m_bat', '동굴 흡혈박쥐', 'm_bat', 'beast', 'agile', { hp: 18, atk: 7, def: 1, hit: 72, eva: 15, spd: 13 }, { drops: ['m_leather'], tier: 1 }),
    mon('m_gear_mouse', '태엽 톱니 쥐', 'm_gear_mouse', 'construct', 'agile', { hp: 22, atk: 7, def: 2, hit: 70, eva: 12, spd: 11 }, { drops: ['m_ore'], tier: 1 }),
    mon('m_jar_bat', '감전된 유리병 박쥐', 'm_jar_bat', 'construct', 'trickster', { hp: 20, atk: 8, def: 1, hit: 70, eva: 12, spd: 11 }, { drops: ['m_ore'], tier: 1 }),
    mon('m_steel_claw', '삐걱이는 강철 집게팔', 'm_steel_claw', 'construct', 'heavy', { hp: 30, atk: 9, def: 3, hit: 64, eva: 5, spd: 7 }, { drops: ['m_ore'], tier: 1 }),
    mon('m_moss_guardian', '이끼 골렘 수호자', 'm_moss_golem', 'plant', 'armored', { hp: 40, atk: 6, def: 3, hit: 66, eva: 4, spd: 7 }, { drops: ['m_herb', 'm_cloth'], tier: 1, boss: true }),
    mon('m_potion_golem', '보글거리는 약물 골렘', 'm_potion_golem', 'construct', 'heavy', { hp: 44, atk: 7, def: 3, hit: 66, eva: 4, spd: 7 }, { drops: ['m_essence'], tier: 1, boss: true }),
    // tier 2
    mon('m_wolf', '굶주린 늑대', 'm_wolf', 'beast', 'agile', { hp: 30, atk: 8, def: 2, hit: 72, eva: 13, spd: 12 }, { drops: ['m_leather'], tier: 2, group: 'wolf' }),
    mon('m_alpha_wolf', '알파 늑대', 'm_alpha_wolf', 'beast', 'heavy', { hp: 46, atk: 12, def: 3, hit: 70, eva: 8, spd: 10 }, { drops: ['m_leather'], tier: 2, group: 'wolf', alpha: true }),
    mon('m_shadow_bat', '그림자 박쥐', 'm_shadow_bat', 'beast', 'agile', { hp: 24, atk: 8, def: 1, hit: 72, eva: 16, spd: 13 }, { drops: ['m_leather'], tier: 2 }),
    mon('m_thorn_goblin', '가시덤불 고블린', 'm_thorn_goblin', 'goblin', 'agile', { hp: 28, atk: 8, def: 2, hit: 72, eva: 12, spd: 11 }, { drops: ['m_cloth'], tier: 2, group: 'goblin' }),
    mon('m_goblin', '고블린 약탈자', 'm_goblin', 'goblin', 'agile', { hp: 28, atk: 8, def: 2, hit: 72, eva: 11, spd: 11 }, { drops: ['m_cloth'], tier: 2, group: 'goblin' }),
    mon('m_goblin_shaman', '고블린 주술사', 'm_goblin_shaman', 'goblin', 'trickster', { hp: 26, atk: 8, def: 2, hit: 70, eva: 10, spd: 10 }, { drops: ['m_herb', 'm_cloth'], tier: 2, group: 'goblin' }),
    mon('m_harpy', '둥지 지키는 하피', 'm_harpy', 'beast', 'agile', { hp: 28, atk: 9, def: 2, hit: 74, eva: 15, spd: 13 }, { drops: ['m_cloth'], tier: 2 }),
    mon('m_orc_horn', '거대 뿔 오크 전사', 'm_orc', 'goblin', 'heavy', { hp: 42, atk: 12, def: 3, hit: 66, eva: 6, spd: 8 }, { drops: ['m_ore'], tier: 2, group: 'goblin' }),
    mon('m_grok', '가시왕관 약탈자 그로크', 'm_grok', 'raider', 'heavy', { hp: 60, atk: 13, def: 4, hit: 70, eva: 8, spd: 9 }, { drops: ['m_ore', 'm_essence'], tier: 2, group: 'raider', boss: true }),
    // tier 3
    mon('m_poison_toad', '독안개 두꺼비', 'm_toad', 'beast', 'trickster', { hp: 34, atk: 9, def: 2, hit: 72, eva: 8, spd: 9 }, { drops: ['m_poison_herb', 'm_rare_herb'], tier: 3 }),
    mon('m_swamp_siren', '맹독 늪 세이렌', 'm_siren', 'spirit', 'trickster', { hp: 44, atk: 10, def: 2, hit: 74, eva: 12, spd: 10 }, { drops: ['m_rare_herb', 'm_essence'], tier: 3, boss: true }),
    mon('m_grave_spider', '비석 거미', 'm_spider', 'beast', 'agile', { hp: 28, atk: 9, def: 2, hit: 72, eva: 14, spd: 12 }, { drops: ['m_bone'], tier: 3 }),
    mon('m_stone_golem', '비석 골렘', 'm_stone_golem', 'construct', 'armored', { hp: 44, atk: 10, def: 4, hit: 66, eva: 4, spd: 7 }, { drops: ['m_ore'], tier: 3 }),
    mon('m_gate_golem', '증기 장갑 경비 골렘', 'm_gate_golem', 'construct', 'armored', { hp: 62, atk: 12, def: 5, hit: 68, eva: 4, spd: 7 }, { drops: ['m_rare_ore', 'm_ore'], tier: 3, boss: true }),
    mon('m_wraith', '망령', 'm_wraith', 'undead', 'agile', { hp: 36, atk: 10, def: 2, hit: 76, eva: 16, spd: 12 }, { drops: ['m_bone', 'm_essence'], tier: 3, wraith: true }),
    mon('m_ink_copier', '공허 잉크 필경사', 'm_ink_copier', 'construct', 'trickster', { hp: 32, atk: 9, def: 2, hit: 72, eva: 10, spd: 10 }, { drops: ['m_page', 'm_cloth'], tier: 3 }),
    mon('m_candle_ghoul', '촛농 구울', 'm_candle_ghoul', 'undead', 'heavy', { hp: 42, atk: 11, def: 3, hit: 66, eva: 6, spd: 8 }, { drops: ['m_bone'], tier: 3 }),
    mon('m_moth_swarm', '납골당 나방 떼', 'm_moth_swarm', 'beast', 'trickster', { hp: 26, atk: 8, def: 1, hit: 72, eva: 14, spd: 11 }, { drops: ['m_cloth'], tier: 3 }),
    mon('m_gear_wraith', '톱니 망령', 'm_gear_wraith', 'undead', 'agile', { hp: 38, atk: 10, def: 2, hit: 74, eva: 14, spd: 12 }, { drops: ['m_ore', 'm_essence'], tier: 3, wraith: true }),
    mon('m_static_imp', '정전기 임프', 'm_static_imp', 'construct', 'trickster', { hp: 30, atk: 10, def: 2, hit: 72, eva: 13, spd: 12 }, { drops: ['m_essence'], tier: 3 }),
    mon('m_void_scribe', '공허의 서기관', 'm_void_scribe', 'construct', 'trickster', { hp: 58, atk: 12, def: 3, hit: 74, eva: 10, spd: 10 }, { drops: ['m_page', 'm_relic'], tier: 3, boss: true }),
    mon('m_mimic', '미믹', 'm_mimic', 'construct', 'armored', { hp: 34, atk: 10, def: 3, hit: 72, eva: 8, spd: 9 }, { drops: ['m_essence', 'm_relic'], tier: 3, mimic: true }),
    // tier 4
    mon('m_skeleton', '녹슨 칼날 해골', 'm_skeleton', 'undead', 'heavy', { hp: 40, atk: 11, def: 3, hit: 68, eva: 7, spd: 8 }, { drops: ['m_bone'], tier: 4 }),
    mon('m_shield_skeleton', '묘지 방패 해골', 'm_shield_skeleton', 'undead', 'armored', { hp: 46, atk: 10, def: 5, hit: 68, eva: 4, spd: 7 }, { drops: ['m_bone', 'm_ore'], tier: 4 }),
    mon('m_bone_dog', '흔들리는 뼈 강아지', 'm_bone_dog', 'undead', 'agile', { hp: 30, atk: 10, def: 2, hit: 74, eva: 15, spd: 13 }, { drops: ['m_bone'], tier: 4 }),
    mon('m_mummy', '썩은 나무 관 미라', 'm_mummy', 'undead', 'heavy', { hp: 50, atk: 13, def: 3, hit: 68, eva: 5, spd: 8 }, { drops: ['m_cloth', 'm_bone'], tier: 4 }),
    mon('m_lich', '고대의 리치', 'm_lich', 'undead', 'trickster', { hp: 54, atk: 12, def: 3, hit: 76, eva: 10, spd: 10 }, { drops: ['m_bone', 'm_essence', 'm_crystal'], tier: 4, summoner: true, elite: true }),
    mon('m_hollow_sentry', '텅 빈 갑옷 파수병', 'm_hollow_sentry', 'construct', 'heavy', { hp: 46, atk: 12, def: 4, hit: 68, eva: 6, spd: 8 }, { drops: ['m_ore'], tier: 4 }),
    mon('m_gargoyle', '가고일 지붕 감시자', 'm_gargoyle', 'construct', 'armored', { hp: 48, atk: 11, def: 5, hit: 68, eva: 6, spd: 8 }, { drops: ['m_rare_ore'], tier: 4 }),
    mon('m_mirror_crawler', '거울 조각 기는 것', 'm_mirror_crawler', 'construct', 'agile', { hp: 34, atk: 11, def: 2, hit: 74, eva: 16, spd: 13 }, { drops: ['m_crystal'], tier: 4 }),
    mon('m_eclipse_herald', '일식 전령', 'm_eclipse_herald', 'spirit', 'trickster', { hp: 46, atk: 12, def: 2, hit: 76, eva: 14, spd: 12 }, { drops: ['m_essence', 'm_crystal'], tier: 4 }),
    mon('m_gloom_lord', '흑단 관의 영주', 'm_gloom_lord', 'undead', 'trickster', { hp: 88, atk: 16, def: 4, hit: 80, eva: 10, spd: 11 }, { drops: ['m_relic', 'm_crystal', 'm_bone'], tier: 4, summoner: true, boss: true }),
    mon('m_rift_watcher', '균열의 감시자', 'm_rift_watcher', 'construct', 'armored', { hp: 95, atk: 17, def: 5, hit: 78, eva: 8, spd: 10 }, { drops: ['m_relic', 'm_crystal', 'm_rare_ore'], tier: 4, boss: true }),
    // v1.3.0 희귀 조우 (재해급 · 강적) — 전부 전용 아트, 던전 일반 몬스터 목록에는 넣지 않고 DATA.rareEncounters 로만 조우
    mon('m_dragon', '고대 드래곤', 'm_dragon', 'dragon', 'heavy', { hp: 100, atk: 18, def: 5, hit: 82, eva: 8, spd: 11 }, { drops: ['m_relic', 'm_crystal', 'm_rare_ore'], tier: 4, rare: 'dragon', elite: true, desc: '보물에 대한 욕심으로 가득한 재해급 고룡. 처치 시 전설급 재료와 대량 골드를 남긴다.' }),
    mon('m_chimera', '키메라', 'm_chimera', 'beast', 'heavy', { hp: 70, atk: 11, def: 4, hit: 78, eva: 9, spd: 13 }, { drops: ['m_essence', 'm_rare_herb', 'm_crystal'], tier: 3, rare: 'chimera', elite: true, pattern: 'chimera', desc: '연금술로 뒤섞인 합성수. 턴마다 독 · 화염 · 물리 강타가 번갈아 나온다.' }),
    mon('m_troll', '트롤', 'm_troll', 'beast', 'heavy', { hp: 62, atk: 15, def: 3, hit: 74, eva: 6, spd: 10 }, { drops: ['m_rare_herb', 'm_leather', 'm_relic'], tier: 2, rare: 'troll', elite: true, regen: 0.08, desc: '괴력을 지닌 숲의 강적. 매 턴 체력을 재생한다 — 화염/속성 공격으로 억제할 수 있다.' })
  ];
  DATA.monsterMap = {};
  DATA.monsters.forEach(function (m) { DATA.monsterMap[m.id] = m; });

  /* ---------- 7-b. 희귀 조우 (v1.3.0) ----------
   * 재해급 드래곤 · 강적 키메라 · 트롤은 일반 몬스터 풀에 넣지 않고, 지정된 던전의
   * '전투/강적 노드'마다 chance 확률로만 등장한다(대폭 낮은 조우 확률).
   * dragon 은 여기에 더해 eventChance 확률로 '보물더미 비밀방'(e_dragon_lair) 사건 노드가 추가된다. */
  DATA.rareEncounters = {
    dragon: {
      id: 'dragon', mid: 'm_dragon', name: '고대 드래곤', rank: '재해급',
      dungeonId: 'ruins_deep', chance: 0.015,
      secretRoom: { id: 'dragon_lair', name: '보물더미 비밀방', chance: 0.02 },
      tributeGold: 120, killGold: [320, 640],
      desc: '유적 심층(버려진 유적지)의 전투·강적 노드마다 1.5% / 보물더미 비밀방은 유적 심층 원정당 2% 확률로 사건 노드에 추가.'
    },
    chimera: {
      id: 'chimera', mid: 'm_chimera', name: '키메라', rank: '강적',
      dungeonId: 'abandoned_lab', chance: 0.04, killGold: [0, 0],
      desc: '버려진 연금 연구실의 전투·강적 노드마다 4% 확률로 등장.'
    },
    troll: {
      id: 'troll', mid: 'm_troll', name: '트롤', rank: '강적',
      dungeonId: 'wolf_forest', chance: 0.05, killGold: [0, 0],
      desc: '늑대 숲의 전투·강적 노드마다 5% 확률로 등장.'
    }
  };
  DATA.rareEncounterList = ['dragon', 'chimera', 'troll'].map(function (k) { return DATA.rareEncounters[k]; });
  DATA.dragonRule = { fightDc: 12, tributeDc: 10, fleeDc: 11, tributeItemDcPenalty: 2, tributeLowGoldDcPenalty: 3, tributeShortGold: 60 };

  // 몬스터 개성 4유형
  DATA.personalities = {
    heavy: { name: '묵직한 둔중형', desc: '공격력 ↑ · 명중 ↓ · 행동력 ↓', atkMul: 1.25, hitMul: 0.82, spdMul: 0.68, evaMul: 0.8 },
    agile: { name: '민첩한 약타형', desc: '행동력 ↑ · 회피 ↑ · 공격 ↓', atkMul: 0.78, hitMul: 1.0, spdMul: 1.35, evaMul: 1.4 },
    armored: { name: '중갑 물리 저항형', desc: '물리 저항 ↑ · 둔기/마법 취약', atkMul: 1.0, hitMul: 1.0, spdMul: 0.9, evaMul: 0.85, physRes: 0.5, bluntVuln: 1.4, magicVuln: 1.4 },
    trickster: { name: '교란 상태이상형', desc: '체력 ↓ · 독/저주/사기저하', atkMul: 1.0, hitMul: 1.0, spdMul: 1.0, evaMul: 1.0, hpMul: 0.85, status: true }
  };

  /* ---------- 8. 던전 9곳 (4단계 라인업) ---------- */
  DATA.tierNames = { 1: '입문', 2: '초급', 3: '중급', 4: '상급' };
  DATA.tierScale = { 1: 1.00, 2: 1.35, 3: 1.80, 4: 2.40 };

  DATA.dungeons = [
    {
      id: 'herb_field', name: '약초밭 외곽', tier: 1, dark: false,
      desc: '해가 잘 드는 완만한 언덕. 흔한 약초가 지천이지만 가끔 깨어난 흙덩이와 이끼가 길을 막는다.',
      segments: 4, segTime: 14000,
      monsters: ['m_slime', 'm_moss_slime', 'm_crow', 'm_spore'], strong: [], boss: 'm_moss_guardian', bossChance: 0.30,
      events: ['e_herb', 'e_chest', 'e_path', 'e_rescue', 'e_wild'],
      materials: ['m_herb', 'm_cloth', 'm_poison_herb'], gold: [10, 22], loot: ['w_sword_f', 'a_cloth_f', 'w_dagger_f'],
      mimic: false, theme: 'field'
    },
    {
      id: 'old_warehouse', name: '버려진 창고', tier: 1, dark: true,
      desc: '오래전 주인이 떠난 창고. 톱니 쥐와 박쥐가 살고, 구석마다 낡은 궤짝이 쌓여 있다.',
      segments: 4, segTime: 14000,
      monsters: ['m_rat', 'm_bat', 'm_gear_mouse', 'm_jar_bat', 'm_steel_claw'], strong: [], boss: 'm_potion_golem', bossChance: 0.35,
      events: ['e_chest', 'e_trap', 'e_lockbox', 'e_path', 'e_rescue'],
      materials: ['m_cloth', 'm_ore', 'm_essence'], gold: [14, 26], loot: ['a_leather_f', 'w_mace_f', 'acc_explore_f'],
      mimic: false, theme: 'indoor'
    },
    {
      id: 'wolf_forest', name: '늑대 숲', tier: 2, dark: false,
      desc: '안개가 낀 울창한 숲. 늑대 무리가 영역을 지키고, 나무 사이로 고블린의 흔적이 보인다.',
      segments: 6, segTime: 22000,
      monsters: ['m_wolf', 'm_wolf', 'm_shadow_bat', 'm_thorn_goblin', 'm_harpy'], strong: ['m_alpha_wolf', 'm_wolf'], boss: 'm_alpha_wolf', bossChance: 0.8,
      events: ['e_path', 'e_chest', 'e_herb', 'e_library', 'e_rescue', 'e_terrain', 'e_wild'],
      materials: ['m_leather', 'm_herb', 'm_cloth'], gold: [30, 50], loot: ['a_leather_f', 'w_bow_e', 'w_spear_e', 'acc_crit_d'],
      mimic: false, theme: 'forest', group: 'wolf'
    },
    {
      id: 'goblin_camp', name: '고블린 야영지', tier: 2, dark: false,
      desc: '모닥불 연기가 피어오르는 야영지. 고블린 무리가 떼지어 다니며 약탈품을 쌓아 둔다.',
      segments: 6, segTime: 22000,
      monsters: ['m_goblin', 'm_goblin', 'm_thorn_goblin', 'm_goblin_shaman', 'm_orc_horn'], strong: ['m_grok', 'm_orc_horn'], boss: 'm_grok', bossChance: 0.75,
      events: ['e_chest', 'e_raid', 'e_dark', 'e_library', 'e_path', 'e_rescue'],
      materials: ['m_cloth', 'm_ore', 'm_herb'], gold: [35, 60], loot: ['w_sword_e', 'a_half_f', 'w_gun_e', 'acc_eva_d'],
      mimic: false, theme: 'camp', group: 'goblin'
    },
    {
      id: 'fog_swamp', name: '독안개 늪지', tier: 3, dark: false,
      desc: '쨍쨍한 독안개가 낮게 깔린 늪. 약초사가 아니면 숨을 쉬기도 힘들다.',
      segments: 8, segTime: 32000,
      monsters: ['m_poison_toad', 'm_spore', 'm_moss_slime', 'm_swamp_siren', 'm_grave_spider'], strong: ['m_swamp_siren', 'm_poison_toad'], boss: 'm_swamp_siren', bossChance: 0.9,
      events: ['e_swamp', 'e_herb', 'e_chest', 'e_path', 'e_library', 'e_shrine', 'e_rescue'],
      materials: ['m_herb', 'm_poison_herb', 'm_rare_herb', 'm_essence'], gold: [60, 100], loot: ['a_leather_d', 'w_staff_c', 'acc_judge_c', 'w_dagger_frost_d'],
      mimic: true, theme: 'swamp'
    },
    {
      id: 'old_mine', name: '버려진 광산', tier: 3, dark: true,
      desc: '갱도 깊은 곳에서 지금도 무언가 돌아다닌다. 무너진 목재와 잠긴 금고가 길을 이룬다.',
      segments: 8, segTime: 32000,
      monsters: ['m_grave_spider', 'm_jar_bat', 'm_stone_golem', 'm_gear_wraith', 'm_static_imp'], strong: ['m_stone_golem', 'm_gate_golem'], boss: 'm_gate_golem', bossChance: 0.9,
      events: ['e_lockbox', 'e_trap', 'e_chest', 'e_path', 'e_library', 'e_shrine', 'e_dark'],
      materials: ['m_ore', 'm_rare_ore', 'm_crystal', 'm_essence'], gold: [70, 110], loot: ['a_half_d', 'w_shield_c', 'w_sword_flame_d', 'acc_hp_c'],
      mimic: true, theme: 'mine'
    },
    {
      id: 'ancient_library', name: '고대 서고', tier: 3, dark: true,
      desc: '먼지 쌓인 서가가 끝없이 이어진다. 떠도는 망령과 고서가 침입자를 맞는다.',
      segments: 9, segTime: 32000,
      monsters: ['m_wraith', 'm_ink_copier', 'm_candle_ghoul', 'm_moth_swarm', 'm_gear_wraith'], strong: ['m_wraith', 'm_candle_ghoul'], boss: 'm_void_scribe', bossChance: 0.9,
      events: ['e_altar', 'e_library', 'e_library', 'e_lockbox', 'e_chest', 'e_shrine', 'e_undead'],
      materials: ['m_page', 'm_relic', 'm_crystal', 'm_essence'], gold: [80, 120], loot: ['w_staff_c', 'w_mace_holy_c', 'a_cloth_d', 'w_sword_flame_d', 'acc_rune_compass'],
      mimic: true, theme: 'library'
    },
    {
      id: 'abandoned_lab', name: '버려진 연금 연구실', tier: 3, dark: true,
      desc: '폐쇄된 연금술사의 연구실. 깨진 유리병과 약물 냄새가 가득하고, 사라진 주인의 실험이 아직도 돌아가고 있다.',
      segments: 8, segTime: 32000,
      monsters: ['m_gear_mouse', 'm_jar_bat', 'm_ink_copier', 'm_static_imp', 'm_potion_golem'], strong: ['m_potion_golem', 'm_static_imp'], boss: 'm_potion_golem', bossChance: 0.85,
      events: ['e_lockbox', 'e_trap', 'e_chest', 'e_path', 'e_library', 'e_shrine', 'e_dark'],
      materials: ['m_essence', 'm_poison_herb', 'm_rare_herb', 'm_ore'], gold: [70, 110], loot: ['a_cloth_d', 'w_dagger_frost_d', 'w_staff_c', 'acc_judge_c', 'w_dagger_e'],
      mimic: true, theme: 'lab'
    },
    {
      id: 'kings_tomb', name: '잊힌 왕의 지하 묘지', tier: 4, dark: true,
      desc: '석관이 늘어선 지하 궁정. 리치와 언데드 군단이 잠들지 않고 왕을 지킨다.',
      segments: 12, segTime: 42000,
      monsters: ['m_skeleton', 'm_shield_skeleton', 'm_bone_dog', 'm_mummy', 'm_wraith', 'm_lich'], strong: ['m_lich', 'm_mummy'], boss: 'm_gloom_lord', bossChance: 1.0,
      events: ['e_undead', 'e_altar', 'e_lockbox', 'e_trap', 'e_chest', 'e_library', 'e_shrine', 'e_dark'],
      materials: ['m_bone', 'm_relic', 'm_crystal', 'm_essence'], gold: [110, 170], loot: ['a_plate_c', 'w_sword_b', 'w_mace_holy_c', 'acc_faded_relic', 'acc_hp_c'],
      mimic: true, theme: 'tomb'
    },
    {
      id: 'ruins_deep', name: '유적 심층', tier: 4, dark: true,
      desc: '공중에 떠 있는 조각 사이로 푸른 균열이 번쩍인다. 텅 빈 갑옷과 수호자가 최심부를 지킨다.',
      segments: 12, segTime: 42000,
      monsters: ['m_hollow_sentry', 'm_gargoyle', 'm_mirror_crawler', 'm_gear_wraith', 'm_static_imp', 'm_eclipse_herald'], strong: ['m_gargoyle', 'm_eclipse_herald'], boss: 'm_rift_watcher', bossChance: 1.0,
      events: ['e_altar', 'e_library', 'e_lockbox', 'e_trap', 'e_chest', 'e_shrine', 'e_curse'],
      materials: ['m_relic', 'm_crystal', 'm_rare_ore', 'm_essence'], gold: [130, 200], loot: ['a_plate_b', 'w_staff_b', 'w_dagger_b', 'acc_key_bundle', 'acc_cipher_ring', 'acc_lure_whistle'],
      mimic: true, theme: 'ruins'
    }
  ];
  DATA.dungeonMap = {};
  DATA.dungeons.forEach(function (d) { DATA.dungeonMap[d.id] = d; });

  /* ---------- 9. 돌발 사건 / 선택지 ----------
   * option: { id, label, stat, tags, dc, access, good, bad, great }
   * outcome: { text, gold, loot:[{id,count}], heal, damage, damageAll, morale, objective, learnLibrary, buff, weakens }
   */
  DATA.events = [
    {
      id: 'e_herb', title: '약초가 무성한 곳', desc: '바람에 흔들리는 약초가 눈에 띈다. 뿌리 주변에 독초가 섞여 있다.',
      options: [
        { id: 'pick', label: '약초를 차분히 캔다', stat: 'explore', tags: ['gather', 'herb'], dc: 9, good: { text: '약초를 넉넉히 캐냈다.', loot: [{ id: 'm_herb', count: 2 }], objective: 1 }, bad: { text: '뿌리를 잘못 건드려 풀숲이 뒤집혔다. 가려운 상처가 났다.', damage: 5 } },
        { id: 'rare', label: '희귀 약초를 노린다', stat: 'explore', tags: ['gather', 'herb'], dc: 13, good: { text: '희귀 약초를 조심히 캐냈다!', loot: [{ id: 'm_rare_herb', count: 1 }], objective: 1 }, bad: { text: '독초에 손을 베었다.', damage: 8, status: 'poison' } }
      ]
    },
    {
      id: 'e_chest', title: '보물 상자', desc: '먼지 쌓인 보물 상자가 길목에 놓여 있다.',
      options: [
        { id: 'open', label: '상자를 조심히 연다', stat: 'explore', tags: ['chest', 'lock'], dc: 10, good: { text: '상자 안에서 쓸 만한 물건을 찾았다.', gold: 18, loot: [{ id: 'c_potion', count: 1 }] }, bad: { text: '상자에 달린 작은 장치가 튀어 올랐다.', damage: 6 } },
        { id: 'leave', label: '그냥 지나친다', stat: 'none', dc: 0, good: { text: '수상한 상자는 건드리지 않았다.' } }
      ]
    },
    {
      id: 'e_lockbox', title: '잠긴 금고', desc: '정교한 자물쇠가 달린 금고가 벽에 박혀 있다.',
      options: [
        { id: 'pick', label: '자물쇠를 딴다', stat: 'agility', tags: ['lock', 'device', 'chest'], dc: 12, access: 'keyBundle', accessText: '열쇠 꾸러미를 쓴다 (확정 개방)', good: { text: '자물쇠가 매끄럽게 열렸다.', gold: 25, loot: [{ id: 'c_potion', count: 1 }, { id: 'm_essence', count: 1 }] }, bad: { text: '자물쇠가 비틀리며 손가락을 찔렀다.', damage: 5 } },
        { id: 'smash', label: '힘으로 부순다', stat: 'force', tags: ['force', 'lock'], dc: 13, good: { text: '금고가 통째로 벌어졌다.', gold: 20 }, bad: { text: '금고가 울리며 함정이 튀어나왔다.', damage: 9 } }
      ]
    },
    {
      id: 'e_trap', title: '함정 복도', desc: '바닥 돌판의 무늬가 미묘하게 어긋나 있다.',
      options: [
        { id: 'disarm', label: '함정을 해체한다', stat: 'agility', tags: ['trap'], dc: 12, good: { text: '함정을 안전하게 해체하고 부품을 챙겼다.', loot: [{ id: 'm_ore', count: 1 }] }, bad: { text: '함정이 발동했다! 화살이 스쳤다.', damage: 10 } },
        { id: 'avoid', label: '조심히 피해 간다', stat: 'eva', tags: ['trap'], dc: 11, good: { text: '발끝을 조심히 디뎌 함정을 피했다.' }, bad: { text: '돌판이 꺼지며 바닥이 흔들렸다.', damage: 6 } }
      ]
    },
    {
      id: 'e_path', title: '갈림길', desc: '길이 둘로 갈린다. 한쪽은 안개가 짙고, 한쪽은 발자국이 희미하게 이어진다.',
      options: [
        { id: 'map', label: '지도와 감각으로 길을 찾는다', stat: 'explore', tags: ['path', 'scout'], dc: 11, good: { text: '지름길을 찾아냈다!', gold: 8, objective: 0, shortcut: true }, bad: { text: '엉뚱한 길로 접어들어 시간을 허비했다.', damage: 4 } },
        { id: 'follow', label: '이정표를 따른다', stat: 'none', dc: 0, good: { text: '이정표를 따라 무사히 길을 이었다.' } }
      ]
    },
    {
      id: 'e_library', title: '비밀 서재', desc: '먼지 냄새 사이로 오래된 책등이 반짝인다. 이곳에만 있는 지식이 잠들어 있다.',
      options: [
        { id: 'read', label: '서적을 읽고 이해한다', stat: 'explore', tags: ['decode', 'library', 'ancient'], dc: 11, learnLibrary: true, good: { text: '서재의 지식을 이해했다!', loot: [{ id: 'm_page', count: 1 }], objective: 1, learnLibrary: true }, bad: { text: '방랑자가 내용을 이해하지 못했다.', noPenalty: true } },
        { id: 'skip', label: '시간이 없다, 지나친다', stat: 'none', dc: 0, good: { text: '서재를 뒤로하고 길을 재촉했다.' } }
      ]
    },
    {
      id: 'e_altar', title: '고대 비석', desc: '이끼 낀 비석에 고대 문자가 빼곡히 새겨져 있다.',
      options: [
        { id: 'decode', label: '문자를 해독한다', stat: 'explore', tags: ['decode', 'ancient', 'shrine'], dc: 12, good: { text: '비석의 문장을 풀어냈다. 숨겨진 길이 드러났다.', gold: 15, loot: [{ id: 'm_relic', count: 1 }], objective: 1 }, bad: { text: '깨진 문장이 저주처럼 울렸다.', damage: 9, morale: -5 } },
        { id: 'pass', label: '건드리지 않는다', stat: 'none', dc: 0, good: { text: '비석에 손을 대지 않고 지나쳤다.' } }
      ]
    },
    {
      id: 'e_dark', title: '암상인 조우', desc: '검은 망토를 두른 상인이 붉은 병을 흔들어 보인다. "필요한 것 없나?"',
      options: [
        { id: 'trade', label: '값을 흥정해 거래한다', stat: 'charm', tags: ['negotiate', 'merchant', 'dark'], dc: 11, good: { text: '암상인에게서 귀한 물건을 싸게 샀다.', loot: [{ id: 'c_smokebomb', count: 1 }, { id: 'c_potion', count: 1 }] }, bad: { text: '암상인의 붉은 병을 의심해 거래를 뿌리쳤다.', noPenalty: true } },
        { id: 'ignore', label: '거래를 거절한다', stat: 'none', dc: 0, good: { text: '암상인은 어깨를 으쓱하며 사라졌다.' } }
      ]
    },
    {
      id: 'e_shrine', title: '수상한 제단', desc: '촛불이 저절로 켜진 제단. 바닥에 은은한 룬이 흐른다.',
      options: [
        { id: 'touch', label: '제단을 조사한다', stat: 'judgment', tags: ['shrine', 'curse', 'decode'], dc: 13, good: { text: '제단 아래에서 유물 파편을 찾았다.', loot: [{ id: 'm_relic', count: 1 }], objective: 1 }, bad: { text: '제단의 저주가 파티를 스쳤다.', damageAll: 5, morale: -4 } },
        { id: 'pray', label: '조용히 기도한다', stat: 'morale', tags: ['shrine'], dc: 10, good: { text: '마음이 가라앉았다. 상처가 조금 아물었다.', heal: 8, morale: 5 }, bad: { text: '아무 일도 일어나지 않았다.' } },
        { id: 'leave', label: '지나친다', stat: 'none', dc: 0, good: { text: '제단을 건드리지 않았다.' } }
      ]
    },
    {
      id: 'e_swamp', title: '독안개 늪길', desc: '뿌연 안개가 발목을 감는다. 숨을 깊게 쉬면 목이 칼칼하다.',
      options: [
        { id: 'herb', label: '약초 지식으로 길을 찾는다', stat: 'explore', tags: ['herb', 'poison', 'swamp', 'nature'], dc: 11, good: { text: '독안개를 피하는 길을 찾았다.', loot: [{ id: 'm_rare_herb', count: 1 }], objective: 1 }, bad: { text: '안개를 마셔 목이 타들어간다.', damage: 7, status: 'poison' } },
        { id: 'rush', label: '숨을 참고 빠르게 지나간다', stat: 'endurance', tags: ['swamp'], dc: 12, good: { text: '안개 구간을 단숨에 통과했다.' }, bad: { text: '안개 속에서 헤매다 기침이 났다.', damage: 6 } }
      ]
    },
    {
      id: 'e_raid', title: '약탈자 무리의 흔적', desc: '짐수레가 쓰러져 있고, 멀지 않은 곳에서 웃음소리가 들린다.',
      options: [
        { id: 'sneak', label: '몰래 다가가 짐을 뒤진다', stat: 'agility', tags: ['scout', 'stealth', 'trap'], dc: 12, good: { text: '약탈자들이 눈치채기 전에 보급품을 챈겼다.', loot: [{ id: 'c_ration', count: 2 }, { id: 'm_ore', count: 1 }], gold: 10 }, bad: { text: '약탈자들이 돌아와 소란을 피웠다.', damage: 8 } },
        { id: 'pass', label: '돌아서 간다', stat: 'none', dc: 0, good: { text: '약탈자들을 피해 다른 길로 돌았다.' } }
      ]
    },
    {
      id: 'e_terrain', title: '무너진 다리', desc: '강 위로 낡은 나무다리가 삐걱거린다. 건너면 지름길이다.',
      options: [
        { id: 'cross', label: '조심히 건넌다', stat: 'agility', tags: ['terrain', 'path'], dc: 12, good: { text: '다리를 무사히 건너 지름길을 잡았다.', shortcut: true }, bad: { text: '널판이 꺾여 발을 헛디뎠다.', damage: 8 } },
        { id: 'detour', label: '돌아서 간다', stat: 'none', dc: 0, good: { text: '안전한 길로 돌아갔다.' } }
      ]
    },
    {
      id: 'e_rescue', title: '부상당한 모험가', desc: '다리에 붕대를 감은 모험가가 도와달라고 손을 흔든다.',
      options: [
        { id: 'help', label: '치료하고 돌보아 준다', stat: 'charm', tags: ['rescue', 'heal', 'social'], dc: 11, good: { text: '모험가는 감사하며 물건을 건넸다.', loot: [{ id: 'm_herb', count: 1 }, { id: 'c_potion', count: 1 }], morale: 4 }, bad: { text: '붕대가 부족해 제대로 돌보지 못했다.', noPenalty: true } },
        { id: 'ignore', label: '바쁘다, 지나친다', stat: 'none', dc: 0, good: { text: '모험가를 뒤로하고 발걸음을 재촉했다.', ignoreRescue: true } }
      ]
    },
    {
      id: 'e_undead', title: '언데드의 속삭임', desc: '무덤 사이에서 희미한 목소리가 이름을 부른다.',
      options: [
        { id: 'relic', label: '빛바랜 성물을 꺼내 대화한다', stat: 'none', dc: 0, requires: 'fadedRelic', access: 'fadedRelic', accessText: '빛바랜 성물을 꺼내 대화한다 (확정 해결)', good: { text: '성물의 빛에 언데드가 조용히 물러났다. 남긴 유물을 챙겼다.', loot: [{ id: 'm_relic', count: 1 }], objective: 1 } },
        { id: 'exorcise', label: '언데드를 퇴마한다', stat: 'charm', tags: ['holy', 'undead', 'magic'], dc: 12, good: { text: '언데드를 정화하고 유품을 챙겼다.', gold: 15, loot: [{ id: 'm_bone', count: 1 }], objective: 1 }, bad: { text: '언데드의 한기가 파티를 파고들었다.', damageAll: 5, morale: -5 } },
        { id: 'avoid', label: '목소리를 무시하고 지나간다', stat: 'none', dc: 0, good: { text: '목소리를 뒤로하고 길을 서둘렀다.' } }
      ]
    },
    {
      id: 'e_curse', title: '저주받은 제단', desc: '검붉은 룬이 타오르는 제단. 다가가면 머리가 욱신거린다.',
      options: [
        { id: 'analyze', label: '룬 구조를 분석한다', stat: 'explore', tags: ['decode', 'curse', 'magic', 'rune'], dc: 13, good: { text: '저주의 구조를 풀어내 유물을 얻었다.', loot: [{ id: 'm_relic', count: 1 }, { id: 'm_crystal', count: 1 }], objective: 1 }, bad: { text: '저주가 튀어 올라 파티를 덮쳤다.', damageAll: 7, morale: -5 } },
        { id: 'leave', label: '손대지 않는다', stat: 'none', dc: 0, good: { text: '제단을 외면하고 지나쳤다.' } }
      ]
    },
    {
      id: 'e_wild', title: '야생 짐승의 길', desc: '풀숲 너머로 짐승의 그림자가 스친다.',
      options: [
        { id: 'tame', label: '조용히 지나가길 시도한다', stat: 'charm', tags: ['beast', 'nature', 'scout'], dc: 11, good: { text: '짐승이 경계를 풀고 길을 비켜 주었다.', loot: [{ id: 'm_leather', count: 1 }] }, bad: { text: '짐승이 달려들어 할퀴었다.', damage: 6 } },
        { id: 'pass', label: '다른 길로 돌아간다', stat: 'none', dc: 0, good: { text: '짐승을 피해 돌아갔다.' } }
      ]
    }
  ];
  DATA.eventMap = {};
  DATA.events.forEach(function (e) { DATA.eventMap[e.id] = e; });

  /* ---------- 9-b. 제3자(방관자) 개입 — 탐험 중 확정 선택 갈림길 (v1.3.0) ----------
   * 지휘관처럼 턴을 조작하는 것이 아니라, 관객(제3자)이 갈림길 · 야영 · 비밀문에서
   * '어느 쪽으로 갈지'만 골라 주는 확정 선택. 주사위 판정이 없고 고른 대로 확정 이동한다.
   * auto: true 인 선택지가 방치(AFK) 시 기본 선택(안전)이다.
   * effect: goldBase/goldPerTier = goldBase + goldPerTier*tier 확정 골드, mat = 재료 개수,
   *         healPct/clearStatus = 회복, hurtPct = 파티 전원 체력 소모, delayNext = 다음 이동 지연(1구간),
   *         skipNextTravel = 다음 이동 1구간 건너뜀 */
  DATA.crossroads = [
    {
      id: 'cr_route', icon: '🛤️', title: '갈림길 — 안전한 길 vs 보물방',
      desc: '길이 둘로 갈린다. 한쪽은 안개가 옅은 안전한 우회로, 다른 쪽은 발자국이 이어지는 위험한 지름길. 저 끝에 보물방이 있을지도 모른다.',
      options: [
        { id: 'safe', label: '① 안전한 우회로로 간다', auto: true, tags: ['path', 'scout'], desc: '확정: 피해 없이 다음 구역으로 (방치 시 기본 선택)', effect: { text: '파티는 안개가 옅은 우회로를 따라 조용히 다음 구역으로 향했다.' } },
        { id: 'risky', label: '② 위험한 지름길 — 보물방을 노린다', tags: ['path', 'chest'], desc: '확정: 보물방 보상(골드 + 재료 1개), 대신 파티 전원 체력 5% 소모', effect: { text: '삐걱대는 문을 밀고 들어간 보물방! 쌓인 궤짝을 뒤져 쓸 만한 것을 챙겼지만, 무너지는 천장을 뚫고 나오느라 모두가 상처를 입었다.', goldBase: 10, goldPerTier: 10, mat: 1, hurtPct: 0.05 } }
      ]
    },
    {
      id: 'cr_camp', icon: '🔥', title: '야영지 — 야영 휴식 vs 강행군',
      desc: '잠시 쉬어 갈 만한 동굴 입구가 보인다. 불을 피워 쉬면 상처가 낫겠지만, 그만큼 발걸음이 늦어진다.',
      options: [
        { id: 'rest', label: '① 야영하며 쉰다', auto: true, tags: ['camp'], desc: '확정: 파티 전원 체력 25% 회복 · 상태이상 해소, 대신 다음 이동 1구간 지연 (방치 시 기본 선택)', effect: { text: '모닥불을 피우고 상처를 돌보았다. 파티 전원의 체력이 크게 회복되었다.', healPct: 0.25, clearStatus: true, delayNext: true } },
        { id: 'push', label: '② 강행군한다', tags: ['camp', 'path'], desc: '확정: 다음 이동 1구간을 건너뛴다(시간 절약), 대신 파티 전원 체력 8% 소모', effect: { text: '숨을 몰아쉬며 지름길을 밀어붙였다. 지친 기색이 역력하지만 한 구간을 통째로 건너뛰었다.', hurtPct: 0.08, skipNextTravel: true } }
      ]
    },
    {
      id: 'cr_secret', icon: '🚪', title: '비밀문 — 조사 vs 지나치기',
      desc: '벽 틈에 수상한 철문이 보인다. 오래된 자물쇠와 희미한 룬. 방치하면 그냥 지나친다.',
      options: [
        { id: 'skip', label: '① 그냥 지나친다', auto: true, tags: ['path'], desc: '확정: 아무 일 없이 다음 구역으로 (방치 시 기본 선택)', effect: { text: '비밀문은 뒤로하고 길을 재촉했다.' } },
        { id: 'inspect', label: '② 비밀문을 조사한다', tags: ['secret', 'chest'], desc: '확정: 숨겨진 금고 보상(골드 + 재료 1개), 대신 함정으로 파티 전원 체력 4% 소모', effect: { text: '철문을 비틀어 열자 숨겨진 금고가 드러났다! 안의 물건을 챙기는 순간 바닥 함정이 튀어 올랐다.', goldBase: 12, goldPerTier: 12, mat: 1, hurtPct: 0.04 } }
      ]
    }
  ];
  DATA.crossroadMap = {};
  DATA.crossroads.forEach(function (c) { DATA.crossroadMap[c.id] = c; });

  /* ---------- 9-c. 제3자(방관자) 개입 — 전투 중 1회성 「방관자의 한마디」 ----------
   * 전투당 signalsPerBattle 회, 쿨다운 signalCooldownMs. 성공 확률 signalSuccess ± 판단력 보정.
   * 성공 시 signalRounds 턴 동안 소폭 버프, 실패 시 말풍선으로 가볍게 튕기는 연출만(큰 페널티 없음). */
  DATA.bystander = {
    signalsPerBattle: 2,
    signalCooldownMs: 3200,
    signalSuccess: 0.70,
    signalRounds: 2,
    autoWaitMs: 12000,
    dragonWaitMs: 15000,
    potionHealPct: 0.40,
    cowardBubbleChance: 0.25,
    signals: {
      cheer: { id: 'cheer', name: '격려', icon: '📣', desc: '공격력 +15% · 치명타 +10%p (2턴)',
        successText: '관객석에서 외친다 — "할 수 있어! 밀어붙여!" 파티의 사기가 치솟는다. (공격력 ↑ · 치명타 ↑)', failText: '격려의 외침이 전장에 묻혀 버렸다. 파티는 잠깐 고개만 갸웃했다.' },
      warn: { id: 'warn', name: '경고', icon: '⚠️', desc: '받는 피해 −20% · 적 명중 −10% (2턴)',
        successText: '관객석에서 외친다 — "뒤! 왼쪽을 조심해!" 파티가 자세를 낮추고 방어에 집중한다. (방어 ↑ · 회피 ↑)', failText: '경고가 너무 늦게 닿았다. 파티는 무슨 소리인지 잠깐 흘겨보았다.' },
      calm: { id: 'calm', name: '진정해', icon: '🧘', desc: '사기 저하 해제 · 명중 +10% · 기질 폭주 억제 (2턴)',
        successText: '관객석에서 나직이 말한다 — "진정해, 숨 고르고." 파티가 침착을 되찾는다. (사기 회복 · 명중 ↑ · 기질 폭주 억제)', failText: '"진정해"라는 말이 오히려 신경을 건드렸다. 파티가 잠깐 짜증 난 표정을 지었다.' }
    }
  };

  /* ---------- 10. 의뢰서 템플릿 ---------- */
  DATA.quests = [
    { id: 'q_herb', title: '약초 채집 의뢰', dungeonId: 'herb_field', type: '의뢰', tier: 1, risk: 1,
      desc: '선술집 단골 약제사의 부탁. 약초밭 외곽에서 약초를 캐 와야 한다.',
      hint: '약초사 · 학자 유리', objective: { type: 'gather', count: 1, label: '약초 캐기' }, rewardText: '약초 · 기초 재료 + 골드 50~120G', gold: [50, 120] },
    { id: 'q_warehouse', title: '창고 청소 의뢰', dungeonId: 'old_warehouse', type: '의뢰', tier: 1, risk: 1,
      desc: '버려진 창고에 쌓인 궤짝을 정리하고, 둥지를 튼 쥐와 박쥐를 쫓아내자.',
      hint: '도적 · 마도공학자 유리', objective: { type: 'clear', count: 1, label: '창고 끝까지 탐험' }, rewardText: '기초 재료 + 골드 60~130G', gold: [60, 130] },
    { id: 'q_lost', title: '잃어버린 도구 찾기', dungeonId: 'old_warehouse', type: '의뢰', tier: 1, risk: 1,
      desc: '목수가 창고에 두고 온 연장 가방을 찾아 달라는 부탁.',
      hint: '학자 · 지도제작자 유리', objective: { type: 'investigate', count: 1, label: '단서 조사' }, rewardText: '골드 60~120G + 낡은 장비', gold: [60, 120] },
    { id: 'q_wolf_scout', title: '늑대 숲 정찰', dungeonId: 'wolf_forest', type: '던전', tier: 2, risk: 2,
      desc: '숲 가장자리에서 늑대 무리가 목격됐다. 흔적을 조사해 위험도를 파악하자.',
      hint: '사냥꾼 · 궁수 유리', objective: { type: 'investigate', count: 1, label: '흔적 조사' }, rewardText: '가죽 · 연금 재료 + 골드 200~450G', gold: [200, 450] },
    { id: 'q_wolf_hunt', title: '알파 늑대 퇴치', dungeonId: 'wolf_forest', type: '던전', tier: 2, risk: 2,
      desc: '무리의 우두머리 알파 늑대를 잡으면 남은 늑대들은 흩어진다.',
      hint: '전투직 파티 · 도주 보정 유리', objective: { type: 'subdue', count: 1, target: '알파 늑대', label: '알파 늑대 퇴치' }, rewardText: '가죽 + 골드 220~450G + D급 장비', gold: [220, 450] },
    { id: 'q_goblin_camp', title: '고블린 야영지 토벌', dungeonId: 'goblin_camp', type: '의뢰', tier: 2, risk: 2,
      desc: '약탈자 그로크가 이끄는 고블린 야영지를 치고 약탈품을 되찾아 오자.',
      hint: '전투직 · 약탈자 유리', objective: { type: 'subdue', count: 1, target: '가시왕관 약탈자 그로크', label: '그로크 토벌' }, rewardText: '골드 250~450G + D급 장비', gold: [250, 450] },
    { id: 'q_goblin_raid', title: '고블린 야영지 습격', dungeonId: 'goblin_camp', type: '의뢰', tier: 2, risk: 2,
      desc: '야영지 깊숙이 들어가 고블린 무리를 쓸어내자.',
      hint: '전투직 · 도적 유리', objective: { type: 'clear', count: 1, label: '야영지 돌파' }, rewardText: '골드 200~420G + 장비', gold: [200, 420] },
    { id: 'q_swamp_survey', title: '독안개 늪지 조사', dungeonId: 'fog_swamp', type: '던전', tier: 3, risk: 3,
      desc: '쨍쨍한 독안개 너머에 희귀 약초가 자란다고 한다. 조사하고 표본을 가져오자.',
      hint: '약초사 · 연금술사 유리', objective: { type: 'gather', count: 2, label: '약초 · 표본 채집' }, rewardText: '희귀 약초 · 희귀 광석 + 골드 600~1,200G', gold: [600, 1200] },
    { id: 'q_swamp_investigate', title: '독안개의 원인', dungeonId: 'fog_swamp', type: '던전', tier: 3, risk: 3,
      desc: '안개가 짙어진 원인을 조사해 달라는 의뢰. 늪 세이렌이 관계된 듯하다.',
      hint: '약초사 · 학자 유리', objective: { type: 'investigate', count: 2, label: '원인 조사' }, rewardText: '연금 재료 + 골드 600~1,100G', gold: [600, 1100] },
    { id: 'q_mine_clear', title: '버려진 광산 탐사', dungeonId: 'old_mine', type: '던전', tier: 3, risk: 3,
      desc: '광산 깊은 곳에서 경비 골렘이 돌아다닌다. 갱도를 정리해 달라는 요청.',
      hint: '마도공학자 · 도적 유리', objective: { type: 'clear', count: 1, label: '광산 탐사 완료' }, rewardText: '희귀 광석 + 골드 600~1,200G + C급 장비', gold: [600, 1200] },
    { id: 'q_library_decode', title: '고대 서고의 비밀', dungeonId: 'ancient_library', type: '던전', tier: 3, risk: 3,
      desc: '서고에 잠긴 고대 문서를 해독해 오자. 떠도는 망령은 속성 인챈트 무기로만 베인다.',
      hint: '학자 · 마법사 유리 (속성 무기 필요)', objective: { type: 'investigate', count: 2, label: '고서 해독' }, rewardText: '고급 제작서 · 골드 700~1,200G + C급 장비', gold: [700, 1200] },
    { id: 'q_mine_relic', title: '광산의 숨겨진 금고', dungeonId: 'old_mine', type: '던전', tier: 3, risk: 3,
      desc: '갱도 벽 뒤에 잠긴 금고가 있다는 이야기. 유물을 회수해 오자.',
      hint: '도굴꾼 · 도적 유리', objective: { type: 'investigate', count: 1, label: '금고 · 유물 조사' }, rewardText: '유물 파편 + 골드 600~1,000G', gold: [600, 1000] },
    { id: 'q_lab_survey', title: '버려진 연금 연구실 조사', dungeonId: 'abandoned_lab', type: '던전', tier: 3, risk: 3,
      desc: '폐쇄된 연금 연구실에서 사라진 연구 노트를 찾아 오자. 어딘가에서 합성수가 돌아다닌다는 소문이 있다.',
      hint: '학자 · 연금술사 유리', objective: { type: 'investigate', count: 2, label: '연구 노트 조사' }, rewardText: '연금 재료 · 희귀 약초 + 골드 650~1,150G', gold: [650, 1150] },
    { id: 'q_lab_chimera', title: '합성수 키메라의 흔적', dungeonId: 'abandoned_lab', type: '던전', tier: 3, risk: 3,
      desc: '연구실 깊은 곳에서 사자 · 염소 · 용이 뒤섞인 합성수 키메라가 목격됐다. 희귀 조우를 물리치고 실험을 멈춰라.',
      hint: '전투직 · 속성 인챈트 무기 유리', objective: { type: 'subdue', count: 1, target: '키메라', label: '키메라 토벌' }, rewardText: '희귀 재료 + 골드 700~1,200G + C급 장비', gold: [700, 1200] },
    { id: 'q_tomb_clear', title: '잊힌 왕의 지하 묘지', dungeonId: 'kings_tomb', type: '모험', tier: 4, risk: 4,
      desc: '잊힌 왕의 묘지를 끝까지 탐험하고 왕의 유물을 가져와라. 리치와 언데드 군단이 기다린다.',
      hint: '고등급 4인 · 성기사 · 성직자 유리', objective: { type: 'clear', count: 1, label: '묘지 최심부 도달' }, rewardText: '최고급 장비 · 전설 재료 + 골드 1,800G 이상', gold: [1800, 2600] },
    { id: 'q_tomb_subdue', title: '흑단 관의 영주 토벌', dungeonId: 'kings_tomb', type: '모험', tier: 4, risk: 4,
      desc: '소환수로 언데드를 불러내는 흑단 관의 영주를 쓰러뜨려라. 본체를 베면 소환수는 흩어진다.',
      hint: '고등급 4인 · 속성 인챈트 무기 유리', objective: { type: 'subdue', count: 1, target: '흑단 관의 영주', label: '영주 토벌' }, rewardText: '전설 재료 + 골드 1,800G 이상 + S급 연계', gold: [1800, 2600] },
    { id: 'q_ruins_deep', title: '유적 심층 탐험', dungeonId: 'ruins_deep', type: '모험', tier: 4, risk: 4,
      desc: '공중에 뜬 유적 조각 사이로 이어지는 심층. 균열의 감시자가 최심부에 있다.',
      hint: '고등급 4인 · 속성 인챈트 무기 유리', objective: { type: 'clear', count: 1, label: '유적 심층 돌파' }, rewardText: '최고급 장비 + 골드 1,800G 이상', gold: [1800, 2800] },
    { id: 'q_ruins_seal', title: '균열의 봉인', dungeonId: 'ruins_deep', type: '모험', tier: 4, risk: 4,
      desc: '균열의 감시자를 제압하고 봉인의 흔적을 조사하자.',
      hint: '고등급 4인 · 학자 · 마법사 유리', objective: { type: 'subdue', count: 1, target: '균열의 감시자', label: '감시자 제압' }, rewardText: '전설 재료 + 골드 1,800G 이상', gold: [1800, 2800] }
  ];
  DATA.questMap = {};
  DATA.quests.forEach(function (q) { DATA.questMap[q.id] = q; });

  DATA.promoRoutes = {
    subdue: { id: 'subdue', name: '① 토벌 · 수호', icon: '⚔️', desc: '지정 강적/보스를 토벌하고 귀환', objective: { type: 'subdue', count: 1, label: '강적 토벌' } },
    gather: { id: 'gather', name: '② 채집 · 회수', icon: '🌿', desc: '위험 구역에서 귀한 재료를 확보해 전투를 피해 귀환', objective: { type: 'gather', count: 2, label: '귀한 재료 확보' } },
    investigate: { id: 'investigate', name: '③ 조사 · 해독', icon: '🔍', desc: '유적 비문 해독 · 단서 수집 후 핵심 목표만 달성하고 복귀', objective: { type: 'investigate', count: 2, label: '단서 조사 · 해독' } }
  };
  // 등급별 승급전 던전
  DATA.promoDungeon = ['wolf_forest', 'goblin_camp', 'old_mine', 'ancient_library', 'kings_tomb', 'ruins_deep'];

  /* ---------- 11. 모집서 · 이름 · 대사 ---------- */
  DATA.recruitCostRefresh = 50; // 모집서 새로고침 비용 (시간이 지나면 무료 갱신)
  DATA.names = [
    '로안', '미아', '카일', '세라', '그레고르', '티아', '루크', '에린', '브램', '노아',
    '실비', '하젤', '도란', '베카', '알렌', '피오', '가웬', '린', '테오', '마야',
    '우르스', '벨라', '카드', '이리스', '젝스', '소피', '하루', '밀라', '렌', '오드',
    '유나', '가론', '세드', '나비', '토비', '클라라', '디온', '아렌', '루나', '프레이',
    '에드', '보라', '카인', '엘라', '모스', '리사', '단테', '시온', '하린', '유리',
    '게일', '미르', '아사', '셀린', '노엘', '카이', '린다', '로이', '에반', '소라'
  ];

  DATA.speech = {
    lowHp: ['크윽… 아직 쓰러지지 않아!', '아직… 버틸 수 있어.', '이 정도로는 못 쓰러뜨려!'],
    down: ['…미안, 여기까지야.', '눈앞이… 까맣게 변하네.'],
    flee: ['후퇴가 답이야!', '발이 빠른 게 장기지.', '지금은 물러나자!'],
    suspicion: ['내 가방에 있는 것만 믿어...'],
    suspiciousMerchant: ['저 붉은 병… 믿을 수 없어.', '수상한 거래는 사양하지.'],
    brave: ['내가 앞장선다!', '겁날 게 뭐야!'],
    coward: ['윽… 저건 좀 위험한데.', '뒤로 물러서자!'],
    greedy: ['저 상자부터 열자!', '보물 냄새가 나는데?'],
    hearing: ['잠깐, 앞에서 발소리가 들리는데?', '금속이 부딪히는 소리야.'],
    laugh: ['지금 웃음이 나오냐', '…덕분에 조금 나아졌다.'],
    heal: ['고마워, 살 것 같아.', '기운이 돌아온다.'],
    great: ['해냈다!', '완벽해!', '이 정도는 식은죽 먹기야.'],
    fail: ['이런…!', '안 되는데!'],
    victory: ['우리가 이겼다!', '해냈어!'],
    books: ['방랑자가 내용을 이해하지 못했다.', '서재의 지식이 파문처럼 스쳤다!'],
    proud: ['됐다, 돌아가자!', '목표 달성!'],
    escapeFail: ['놓쳤다!', '길이 막혔어!'],
    bystanderFail: ['…뭐? 지금 집중 중이야!', '갑자기 웬 소리야!', '지금 장난칠 때야?', '흥, 말이나 걸어 보시지.'],
    bystanderCheer: ['좋아, 간다!', '누가 보는 앞에서 지진 않아!', '한 방 더 가자!'],
    bystanderWarn: ['…뒤를 조심해!', '알겠어, 방어에 집중할게!'],
    bystanderCalm: ['후우… 호흡을 가다듬자.', '진정… 진정하자.'],
    cowardPotion: ['으앗… 이거 괜찮은 거지?', '먹어… 먹으면 도망칠 힘은 나겠지?'],
    cowardSmoke: ['빨리! 연막 탈출!', '살았다…!']
  };

  // 조회용 맵 (테스트·UI 편의)
  DATA.jobMap = {}; DATA.jobs.forEach(function (j) { DATA.jobMap[j.id] = j; });
  DATA.quirkMap = {}; DATA.quirks.forEach(function (q) { DATA.quirkMap[q.id] = q; });

  DATA.greatSuccessChance = [5, 10, 15, 22, 30, 38, 48]; // 대장장이/연금술사 등급 F~S 별 대성공 확률(%)
  DATA.craftDiscount = [5, 8, 12, 16, 20, 25, 30];      // 등급 F~S 별 제작 비용 할인(%)

  return DATA;
});
