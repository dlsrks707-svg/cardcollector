/* 자동 생성 파일입니다. 고치지 마세요.
 * 원본: app/src/main/assets/data/config.json, cards.json
 * 생성: python3 tools/build_data.py
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TAVERN_DATA = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  return {
  "config": {
    "version": 1,
    "gameTitle": "시작의 선술집",
    "naming": {
      "namedMinRarity": "R",
      "noNameRarities": [
        "N",
        "C",
        "UC"
      ],
      "note": "스타트 팩(series.startPack=true)을 제외한 네임드 카드(card.named=true)는 R 이상이다. N·C·UC 인물 카드에는 고유 이름을 주지 않고 일반 호칭·직함만 쓴다(예: 병사, 견습 마법사). 일반 인물 카드의 구체 목록은 사용자가 추후 지정한다. tools/build_data.py와 tests/engine.test.js가 이 값으로 검증한다."
    },
    "economy": {
      "basePointsPerSecond": 2.0,
      "tickMs": 1000,
      "packSize": 5,
      "multiPackPacks": 10,
      "packCostPoints": 100,
      "multiPackDiscount": 0.05,
      "dailyFreePacks": 1,
      "offlineMaxHoursBase": 2,
      "offlineMaxHoursPerVaultLevel": 1,
      "offlineEfficiency": 1.0,
      "offlineMinSeconds": 60,
      "starMultipliers": [
        1.0,
        1.2,
        1.5,
        1.9,
        2.5
      ],
      "starCostFactor": 16,
      "multiPackEpicBonus": 0.3,
      "epicRarities": [
        "EP",
        "L",
        "M"
      ],
      "jackpot": {
        "baseChancePerSecond": 0.006,
        "monsterChancePerPoint": 2e-05,
        "chanceCapPerSecond": 0.1,
        "bonusSeconds": 30,
        "monsterBonusPerPoint": 0.01
      },
      "martDiscountCap": 0.5,
      "encyclopediaPctPerSeries": 0.1,
      "masterRaceMultiplier": 2.0
    },
    "rarities": [
      {
        "id": "N",
        "name": "Normal",
        "ko": "노멀",
        "p": 45.0,
        "points": 5,
        "mileage": 3,
        "marketPrice": 25,
        "color": "#a8a08c",
        "glow": "#d8cfb8",
        "order": 0
      },
      {
        "id": "C",
        "name": "Common",
        "ko": "커먼",
        "p": 28.0,
        "points": 10,
        "mileage": 6,
        "marketPrice": 45,
        "color": "#8fb37a",
        "glow": "#c8e2b4",
        "order": 1
      },
      {
        "id": "UC",
        "name": "Uncommon",
        "ko": "언커먼",
        "p": 15.0,
        "points": 20,
        "mileage": 12,
        "marketPrice": 90,
        "color": "#6fa8d6",
        "glow": "#b3d6f4",
        "order": 2
      },
      {
        "id": "R",
        "name": "Rare",
        "ko": "레어",
        "p": 7.0,
        "points": 40,
        "mileage": 25,
        "marketPrice": 180,
        "color": "#b07fd6",
        "glow": "#e0c2f6",
        "order": 3
      },
      {
        "id": "SR",
        "name": "Super Rare",
        "ko": "슈퍼 레어",
        "p": 3.2,
        "points": 80,
        "mileage": 60,
        "marketPrice": 400,
        "color": "#e0914f",
        "glow": "#ffd0a0",
        "order": 4
      },
      {
        "id": "EP",
        "name": "Epic",
        "ko": "에픽",
        "p": 1.3,
        "points": 160,
        "mileage": 150,
        "marketPrice": 900,
        "color": "#e0607f",
        "glow": "#ffb6c6",
        "order": 5
      },
      {
        "id": "L",
        "name": "Legend",
        "ko": "레전드",
        "p": 0.45,
        "points": 320,
        "mileage": 400,
        "marketPrice": 2200,
        "color": "#e8b64c",
        "glow": "#ffe9a8",
        "order": 6
      },
      {
        "id": "M",
        "name": "Mythic",
        "ko": "신화",
        "p": 0.05,
        "points": 640,
        "mileage": 1000,
        "marketPrice": 6000,
        "color": "#7ef0e0",
        "glow": "#d6fff9",
        "order": 7
      }
    ],
    "upgrades": [
      {
        "id": "host",
        "name": "선술집 호객",
        "currency": "points",
        "maxLevel": 10,
        "desc": "초당 기본 방치 포인트 획득량 증가",
        "perLevel": 0.6,
        "baseCost": 150,
        "costGrowth": 1.65,
        "icon": "🗣️"
      },
      {
        "id": "vault",
        "name": "주인의 금고",
        "currency": "points",
        "maxLevel": 10,
        "desc": "오프라인 방치 최대 적립 시간 확장 (기본 2시간 → 최대 12시간)",
        "perLevel": 1,
        "baseCost": 250,
        "costGrowth": 1.7,
        "icon": "🔐"
      },
      {
        "id": "candle",
        "name": "행운의 촛불",
        "currency": "mileage",
        "maxLevel": 10,
        "desc": "10팩 연속 뽑기의 에픽 이상 확률 보너스 강화",
        "perLevel": 0.05,
        "baseCost": 60,
        "costGrowth": 1.55,
        "icon": "🕯️"
      },
      {
        "id": "scale",
        "name": "상인의 저울",
        "currency": "mileage",
        "maxLevel": 10,
        "desc": "중복 카드의 마일리지 전환량 증가",
        "perLevel": 0.1,
        "baseCost": 80,
        "costGrowth": 1.55,
        "icon": "⚖️"
      },
      {
        "id": "seal",
        "name": "황금 인장",
        "currency": "mileage",
        "maxLevel": 10,
        "desc": "카드팩 포인트 비용 할인 (최대 20%)",
        "perLevel": 0.02,
        "baseCost": 100,
        "costGrowth": 1.6,
        "cap": 0.2,
        "icon": "🪙"
      }
    ],
    "achievements": [
      {
        "id": "packs5",
        "name": "첫 번째 손님들",
        "desc": "카드팩 5회 개봉",
        "type": "packsOpened",
        "target": 5,
        "reward": {
          "points": 300
        }
      },
      {
        "id": "packs10",
        "name": "단골의 증표",
        "desc": "카드팩 10회 개봉",
        "type": "packsOpened",
        "target": 10,
        "reward": {
          "points": 600,
          "mileage": 60
        }
      },
      {
        "id": "elf1",
        "name": "숲의 손님",
        "desc": "엘프 카드 첫 수집",
        "type": "raceCollected",
        "race": "elf",
        "target": 1,
        "reward": {
          "mileage": 100
        }
      },
      {
        "id": "half1",
        "name": "절반의 대백과",
        "desc": "어떤 시리즈 50% 수집",
        "type": "seriesRate",
        "target": 0.5,
        "reward": {
          "points": 400,
          "mileage": 40
        }
      },
      {
        "id": "multi1",
        "name": "열 번의 촛불",
        "desc": "10팩 연속 뽑기 1회",
        "type": "multiPacks",
        "target": 1,
        "reward": {
          "mileage": 200
        }
      },
      {
        "id": "full1",
        "name": "금장의 주인",
        "desc": "어떤 시리즈 100% 완성",
        "type": "seriesComplete",
        "target": 1,
        "reward": {
          "mileage": 1000
        },
        "gold": true
      }
    ],
    "market": {
      "slotCountMin": 3,
      "slotCountMax": 4,
      "freeRefreshesPerDay": 1,
      "maxPaidRefreshes": 5,
      "paidRefreshBaseCost": 40,
      "paidRefreshGrowth": 1.6,
      "autoRefreshHours": 24,
      "rarityWeights": {
        "N": 30,
        "C": 26,
        "UC": 20,
        "R": 13,
        "SR": 8,
        "EP": 2.4,
        "L": 0.5,
        "M": 0.06
      },
      "priceMultiplier": 1.0
    },
    "tutorial": {
      "cards": [
        "goblin",
        "adventurer",
        "dwarf",
        "gambler",
        "tom"
      ],
      "startPoints": 120,
      "startMileage": 0,
      "steps": 4
    },
    "saveKey": "tavern.save.v1"
  },
  "races": {
    "human": {
      "id": "human",
      "name": "인간",
      "group": "지상 종족",
      "trait": {
        "name": "기본 포인트",
        "text": "방치 포인트 기본 획득량이 늘어난다",
        "perPoint": 0.02,
        "unit": "pt/s"
      },
      "lore": "인간은 기억을 이어 붙여 마을을 만든다. 오늘의 손님이 내일의 단골이 되고, 그 단골이 다시 이야기를 데려온다. 선술집의 불이 꺼지지 않는 이유다."
    },
    "elf": {
      "id": "elf",
      "name": "엘프",
      "group": "지상 종족",
      "trait": {
        "name": "행운",
        "text": "상위 등급이 등장할 확률이 늘어난다",
        "perPoint": 0.05,
        "unit": "%"
      },
      "lore": "엘프의 귀는 백 리 밖의 발소리를 듣고, 눈은 잎 사이의 바람을 읽는다. 그래서 늘 심드렁하다. 이미 다 알고 있으니까."
    },
    "dwarf": {
      "id": "dwarf",
      "name": "드워프",
      "group": "지상 종족",
      "trait": {
        "name": "비용 할인",
        "text": "카드팩과 카드 강화 비용이 할인된다",
        "perPoint": 0.25,
        "unit": "%"
      },
      "lore": "드워프는 돌을 깎아 집을 짓고, 맥주를 빚어 시간을 잰다. 약속은 쇠에 새기고, 자랑은 술잔에 담는다."
    },
    "monster": {
      "id": "monster",
      "name": "몬스터",
      "group": "몬스터",
      "trait": {
        "name": "약탈자의 본능",
        "text": "일정 확률로 포인트가 크게 터진다",
        "perPoint": 1,
        "unit": "pt"
      },
      "lore": "마물은 어둠 속에서 태어나 어둠을 먹고 큰다. 하지만 오늘 밤만은 촛불 아래로 나와, 따뜻한 곳에 앉아도 되는지 묻는다."
    }
  },
  "series": [
    {
      "id": "tavern_of_beginnings",
      "name": "시작의 선술집",
      "tier": 0,
      "open": true,
      "startPack": true,
      "description": "문을 열면 촛불과 맥주 냄새가 먼저 맞는다. 이곳에 처음 발을 들인 이들의 얼굴이 대백과 첫 장을 채운다.",
      "master": {
        "title": "시작의 주인",
        "raceMultiplier": 2.0,
        "encyclopediaPct": 0.1
      }
    }
  ],
  "futureSeries": [
    {
      "id": "monster_series",
      "name": "몬스터의 야영지",
      "tier": 1,
      "costMileage": 800,
      "unlock": {
        "series": "tavern_of_beginnings",
        "rate": 0.5
      },
      "hint": "몬스터의 냄새가 나는 팩. 인간 시리즈를 절반 넘게 모으면 상인의 보따리에서 봉인이 풀린다."
    },
    {
      "id": "beastfolk_series",
      "name": "수인의 초원",
      "tier": 1,
      "costMileage": 1200,
      "unlock": {
        "series": "monster_series",
        "rate": 0.5
      },
      "hint": "풀 냄새와 발자국. 몬스터 시리즈를 절반 넘게 모으면 초원으로 가는 길이 열린다."
    },
    {
      "id": "dwarf_forge",
      "name": "드워프의 대장간",
      "tier": 2,
      "costMileage": 1600,
      "unlock": {
        "series": "beastfolk_series",
        "rate": 0.5
      },
      "hint": "쇠 두드리는 소리. 수인 시리즈를 절반 넘게 모으면 대장간의 문이 열린다."
    },
    {
      "id": "elf_forest",
      "name": "엘프의 고요한 숲",
      "tier": 2,
      "costMileage": 2000,
      "unlock": {
        "series": "dwarf_forge",
        "rate": 0.5
      },
      "hint": "잎이 스치는 소리. 드워프 대장간을 절반 넘게 모으면 숲의 길이 보인다."
    },
    {
      "id": "undead_crypt",
      "name": "언데드의 납골당",
      "tier": 3,
      "costMileage": 2600,
      "unlock": {
        "series": "elf_forest",
        "rate": 0.5
      },
      "hint": "어둠의 사제를 데려오게. 엘프 숲을 절반 넘게 모으면 봉인이 풀린다."
    },
    {
      "id": "spirit_circle",
      "name": "정령의 마법진",
      "tier": 3,
      "costMileage": 3000,
      "unlock": {
        "series": "undead_crypt",
        "rate": 0.5
      },
      "hint": "마력 핵 조각. 언데드 납골당을 절반 넘게 모으면 마법진이 빛난다."
    },
    {
      "id": "construct_workshop",
      "name": "피조물의 공방",
      "tier": 3,
      "costMileage": 3400,
      "unlock": {
        "series": "spirit_circle",
        "rate": 0.5
      },
      "hint": "장인의 설계도와 마력 핵. 정령의 마법진을 절반 넘게 모으면 공방이 열린다."
    },
    {
      "id": "celestial_altar",
      "name": "천족·마족의 제단",
      "tier": 4,
      "costMileage": 4200,
      "unlock": {
        "series": "construct_workshop",
        "rate": 0.5
      },
      "hint": "차원의 틈이 보인다. 피조물의 공방을 절반 넘게 모으면 제단이 모습을 드러낸다."
    },
    {
      "id": "otherworld_rift",
      "name": "이계의 균열",
      "tier": 4,
      "costMileage": 5000,
      "unlock": {
        "series": "celestial_altar",
        "rate": 0.5
      },
      "hint": "천족과 마족의 틈을 모아야 한다. 제단을 절반 넘게 모으면 균열이 열린다."
    },
    {
      "id": "god_pantheon",
      "name": "신의 신전",
      "tier": 4,
      "costMileage": 6000,
      "unlock": {
        "series": "otherworld_rift",
        "rate": 0.5
      },
      "hint": "이계의 균열을 절반 넘게 모으면 신전의 종이 울린다."
    }
  ],
  "cards": [
    {
      "id": "tom",
      "seriesId": "tavern_of_beginnings",
      "race": "human",
      "rarity": "L",
      "name": "톰",
      "title": "선술집의 주인",
      "art": "cards/tom.webp",
      "lore": "시작의 선술집 문을 연 지 삼십 년. 이름을 묻는 손님에게는 늘 같은 대답을 한다. \"여기선 다들 톰이라고 부르지.\"",
      "quote": "한 잔 하지. 모험은 그다음이야.",
      "named": true,
      "mascot": true
    },
    {
      "id": "gambler",
      "seriesId": "tavern_of_beginnings",
      "race": "human",
      "rarity": "R",
      "name": "속임수 도박꾼",
      "title": "손패는 셋, 패는 넷",
      "art": "cards/gambler.webp",
      "lore": "라울은 한 번도 진 적이 없다고 말한다. 판에서 이긴 적은 없다는 말은 하지 않는다. 소매 안쪽에 늘 여분의 에이스가 한 장 접혀 있다.",
      "quote": "이 패가 질 리 없지. …뭐, 내가 이길 거란 말은 아니고.",
      "named": false
    },
    {
      "id": "dwarf",
      "seriesId": "tavern_of_beginnings",
      "race": "dwarf",
      "rarity": "UC",
      "name": "술꾼 도끼전사",
      "title": "브로그, 한 잔 더",
      "art": "cards/dwarf.webp",
      "lore": "브로그의 도끼는 아직 한 번도 뽑힌 적이 없다. 싸움은 술잔으로 하고, 자랑은 노래로 한다. 아침이 오면 가장 먼저 탁자 아래에서 발견된다.",
      "quote": "한 잔 더! 도끼는 아직 안 뽑았잖아.",
      "named": false
    },
    {
      "id": "adventurer",
      "seriesId": "tavern_of_beginnings",
      "race": "human",
      "rarity": "C",
      "name": "허세 모험가",
      "title": "플린, 용 사냥꾼(자칭)",
      "art": "cards/adventurer.webp",
      "lore": "플린의 갑옷은 반짝이지만 곳곳이 찌그러져 있다. 용을 잡았다는 이야기는 소문보다 자주 커진다. 그래도 계산서는 늘 씩씩하게 낸다.",
      "quote": "저 용? 내가 잡았지. …조금 작은 용이었어.",
      "named": false
    },
    {
      "id": "goblin",
      "seriesId": "tavern_of_beginnings",
      "race": "monster",
      "rarity": "N",
      "name": "소매치기",
      "title": "스니크, 가벼운 손",
      "art": "cards/goblin.webp",
      "lore": "스니크는 남의 주머니를 열고도 미안해하지 않는다. 세상 모든 것이 잠깐 맡겨 둔 물건이라고 믿기 때문이다. 그래서 가끔은 제 물건도 잃어버린다.",
      "quote": "주머니가 가벼워 보이시네요. 제가 도와드릴까요?",
      "named": false
    },
    {
      "id": "elf",
      "seriesId": "tavern_of_beginnings",
      "race": "elf",
      "rarity": "SR",
      "name": "투덜거리는 궁수",
      "title": "셀린, 바람을 읽는 자",
      "art": "cards/elf.webp",
      "lore": "셀린은 시끄러운 선술집을 싫어한다고 말하면서 매일 같은 자리에 앉는다. 화살은 한 발도 아끼지 않지만, 칭찬은 한 마디도 받지 않는다.",
      "quote": "표적은 맞혔어. 기분은 안 맞았지만.",
      "named": false
    },
    {
      "id": "mage",
      "seriesId": "tavern_of_beginnings",
      "race": "human",
      "rarity": "EP",
      "name": "견습 마법사",
      "title": "주문 연습 삼 년째",
      "art": "cards/mage.webp",
      "lore": "스승의 심부름으로 선술집에 들렀다가, 촛불이 잘 타는 이 탁자에 자리를 잡았다. 지팡이는 연습 끝에 갈라졌고, 주문서는 아직 첫 장이다. 그래도 매일 같은 줄을 다시 쓴다. 언젠가 그 줄이 불꽃이 되는 날, 스승도 이름을 불러 줄 거라고 믿는다.",
      "quote": "주문 한 줄만 더 외우면… 그다음엔 이름을 지어 주시겠어요?",
      "named": false
    }
  ]
};
});
