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
    },
    "beastfolk": {
      "id": "beastfolk",
      "name": "수인",
      "group": "지상 종족",
      "trait": {
        "name": "일일 보상",
        "text": "하루 1회 무료 팩에서 받는 카드 수가 늘어난다",
        "perPoint": 0.03,
        "unit": "장"
      },
      "lore": "짐승의 귀와 꼬리를 지닌 이들은 숲과 마을 사이에 산다. 본능은 짐승이지만 마음은 사람이라, 겨울이면 서로의 아궁이를 걱정한다."
    },
    "undead": {
      "id": "undead",
      "name": "언데드",
      "group": "영적·인공 존재",
      "trait": {
        "name": "오프라인 효율",
        "text": "오프라인 방치 적립 효율이 늘어난다",
        "perPoint": 0.1,
        "unit": "%"
      },
      "lore": "언데드는 죽음의 문턱에서 한 발을 돌려놓은 자들이다. 숨은 없지만 기억은 남아, 밤이면 무덤가를 걷는다. 낮에는 흙이 되고, 밤에는 이름이 된다."
    },
    "construct": {
      "id": "construct",
      "name": "피조물",
      "group": "영적·인공 존재",
      "trait": {
        "name": "마일리지 상점 할인",
        "text": "마일리지 상점 카드 가격이 할인된다",
        "perPoint": 0.2,
        "unit": "%"
      },
      "lore": "피조물은 연금과 태엽, 마법공학으로 만들어진 인조 존재다. 심장 대신 태엽이 돌고, 피 대신 약물이 흐른다. 누군가의 손에서 태어났기에 자기 이름을 기억하고, 그 이름 때문에 스스로를 고친다."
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
    },
    {
      "id": "mountain_village",
      "name": "산골마을",
      "tier": 1,
      "open": false,
      "startPack": false,
      "description": "구름 아래 옹기종기 모인 돌담집. 나무꾼과 빵집, 늙은 촌장과 산지기가 한 식탁에 앉는 조용한 마을이다.",
      "master": {
        "title": "산골마을의 은인",
        "raceMultiplier": 2.0,
        "encyclopediaPct": 0.1
      },
      "trait": {
        "id": "mountain_calm",
        "name": "산골의 평온",
        "text": "기본 방치 포인트 적립량이 늘어난다",
        "perPoint": 0.003,
        "unit": "pt/s"
      }
    },
    {
      "id": "dark_forest",
      "name": "어두운 깊은 숲",
      "tier": 2,
      "open": false,
      "startPack": false,
      "description": "달빛도 닿지 않는 나무 사이. 길을 잃은 자의 횃불이 유일한 별이 되는 곳이다.",
      "master": {
        "title": "어두운 숲의 정복자",
        "raceMultiplier": 2.0,
        "encyclopediaPct": 0.1
      },
      "trait": {
        "id": "deep_forest_aura",
        "name": "깊은 숲의 기운",
        "text": "기본 방치 포인트 적립량이 늘어난다",
        "perPoint": 0.004,
        "unit": "pt/s"
      }
    },
    {
      "id": "spooky_graveyard",
      "name": "으스스한 공동묘지",
      "tier": 3,
      "open": false,
      "startPack": false,
      "description": "보름달이 무너진 비석마다 내려앉는 밤. 푸른 도깨비불이 비석 사이를 떠돌고, 밤안개가 발목을 붙잡는 오래된 공동묘지다.",
      "master": {
        "title": "으스스한 공동묘지의 주인",
        "raceMultiplier": 2.0,
        "encyclopediaPct": 0.1
      },
      "trait": {
        "id": "graveyard_silence",
        "name": "공동묘지의 정적",
        "text": "기본 방치 포인트 적립량이 늘어난다",
        "perPoint": 0.005,
        "unit": "pt/s"
      }
    },
    {
      "id": "mad_lab",
      "name": "시끌벅적 미친박사의 연구실",
      "tier": 4,
      "open": false,
      "startPack": false,
      "description": "보글거리는 플라스크와 번쩍이는 코일, 돌아가는 톱니바퀴 소리가 끊이지 않는 괴짜 박사의 지하 연구실. 계단을 내려갈 때마다 발밑에서 무언가 터지는 소리가 들린다.",
      "master": {
        "title": "광기의 수석 연구원",
        "raceMultiplier": 2.0,
        "encyclopediaPct": 0.1
      },
      "trait": {
        "id": "lab_overload",
        "name": "연구실의 과부하",
        "text": "기본 방치 포인트 적립량이 늘어난다",
        "perPoint": 0.005,
        "unit": "pt/s"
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
      "id": "mountain_village",
      "name": "산골마을",
      "tier": 1,
      "costMileage": 900,
      "unlock": {
        "series": "tavern_of_beginnings",
        "rate": 0.5
      },
      "hint": "산길에서 돌담 연기 냄새가 난다. 시작의 선술집 단골을 절반 넘게 모으면 상인의 보따리에서 봉인이 풀린다."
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
    },
    {
      "id": "dark_forest",
      "name": "어두운 깊은 숲",
      "tier": 2,
      "costMileage": 2400,
      "unlock": {
        "series": "mountain_village",
        "rate": 0.5
      },
      "hint": "산길 너머로 숲이 짙어진다. 산골마을 주민을 절반 넘게 모으면 상인의 보따리에서 봉인이 풀린다."
    },
    {
      "id": "spooky_graveyard",
      "name": "으스스한 공동묘지",
      "tier": 3,
      "costMileage": 2800,
      "unlock": {
        "series": "dark_forest",
        "rate": 0.5
      },
      "hint": "어두운 숲 너머 차가운 안개가 피어오른다. 어두운 깊은 숲을 절반 넘게 모으면 공동묘지로 가는 봉인이 풀린다."
    },
    {
      "id": "mad_lab",
      "name": "시끌벅적 미친박사의 연구실",
      "tier": 4,
      "costMileage": 3600,
      "unlock": {
        "series": "spooky_graveyard",
        "rate": 0.5
      },
      "hint": "공동묘지 너머 지하에서 톱니바퀴와 폭발음이 들린다. 으스스한 공동묘지를 절반 넘게 모으면 연구실 문이 열린다."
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
    },
    {
      "id": "woodcutter",
      "seriesId": "mountain_village",
      "race": "human",
      "rarity": "N",
      "name": "산골 나무꾼",
      "title": "도끼를 메고 산을 오르는 사람",
      "art": "cards/woodcutter.webp",
      "lore": "아침마다 같은 길을 오르고, 저녁마다 같은 길로 내려온다. 그가 베어 온 나무는 마을의 모든 아궁이를 데운다.",
      "quote": "나무는 천천히 자라고, 나는 천천히 늙지. 둘 다 서두를 이유가 없어.",
      "named": false
    },
    {
      "id": "shepherd",
      "seriesId": "mountain_village",
      "race": "human",
      "rarity": "N",
      "name": "양치기 소년",
      "title": "양보다 먼저 일어나는 아이",
      "art": "cards/shepherd.webp",
      "lore": "늑대 이야기를 세 번쯤 지어냈다가 혼이 난 뒤로는, 진짜 늑대가 와도 먼저 웃는 아이가 되었다.",
      "quote": "이번엔 진짜야! …아니, 이번엔 양이 도망간 게 진짜라는 뜻이야.",
      "named": false
    },
    {
      "id": "millworker",
      "seriesId": "mountain_village",
      "race": "human",
      "rarity": "N",
      "name": "물레방아 일꾼",
      "title": "물소리를 세는 사람",
      "art": "cards/millworker.webp",
      "lore": "물레방아가 멈추면 마을이 멈춘다. 그는 그 소리를 들으며 밀가루 냄새를 맡고 하루를 시작한다.",
      "quote": "물이 도는 만큼 밥이 되지. 오늘은 물이 좀 게으르네.",
      "named": false
    },
    {
      "id": "farmer",
      "seriesId": "mountain_village",
      "race": "human",
      "rarity": "N",
      "name": "밭일하는 농부",
      "title": "흙의 결을 읽는 사람",
      "art": "cards/farmer.webp",
      "lore": "이랑 하나하나에 이름을 붙여 둔다. 무, 배추, 감자. 심지어 밭의 돌멩이에도 이름이 있다.",
      "quote": "비가 와도 심어야지. 하늘이 안 도와주면 내가 도와야지.",
      "named": false
    },
    {
      "id": "porter",
      "seriesId": "mountain_village",
      "race": "human",
      "rarity": "N",
      "name": "숲길 짐꾼",
      "title": "무거운 길을 아는 사람",
      "art": "cards/porter.webp",
      "lore": "짐을 나르며 산길을 다 외웠다. 어느 바위가 미끄럽고 어느 나무에 벌집이 있는지 지도보다 정확하다.",
      "quote": "이 정도 짐은 가볍지. 내려놓을 곳이 있다는 게 무거운 거야.",
      "named": false
    },
    {
      "id": "slime",
      "seriesId": "mountain_village",
      "race": "monster",
      "rarity": "N",
      "name": "돌멩이 슬라임",
      "title": "산길의 굴러다니는 돌",
      "art": "cards/slime.webp",
      "lore": "돌멩이를 삼킨 채 굴러다니다 보니 몸이 단단해졌다. 밟히면 미안하다고 작게 흔들어 댄다.",
      "quote": "…(말 대신 작게 부르르 떨었다. 아마 웃는 것 같다.)",
      "named": false
    },
    {
      "id": "bat",
      "seriesId": "mountain_village",
      "race": "monster",
      "rarity": "N",
      "name": "동굴 흡혈박쥐",
      "title": "달빛을 훔쳐 가는 것",
      "art": "cards/bat.webp",
      "lore": "피보다 달빛을 좋아한다. 동굴 입구에 매달려 밤이 깊어지는 걸 지켜본다.",
      "quote": "끼익. (번역: 이 동굴은 내 거야. 근데 같이 써도 돼.)",
      "named": false
    },
    {
      "id": "herbalist",
      "seriesId": "mountain_village",
      "race": "human",
      "rarity": "C",
      "name": "약초 채집가",
      "title": "숲의 작은 약방",
      "art": "cards/herbalist.webp",
      "lore": "뿌리 하나로 열을 내리고 잎 하나로 상처를 덮는다. 약초 이름을 부르면 대답하는 것처럼 대한다.",
      "quote": "이건 열에, 이건 상처에. 아픈 데 말해 보게. 없으면 미리 알려 주고.",
      "named": false
    },
    {
      "id": "baker",
      "seriesId": "mountain_village",
      "race": "human",
      "rarity": "C",
      "name": "빵집 견습생",
      "title": "반죽과 함께 자란 아이",
      "art": "cards/baker.webp",
      "lore": "새벽 세 시에 일어나 반죽을 치댄다. 손등에 남은 밀가루 자국을 자랑스러워한다.",
      "quote": "아직 타는 법을 못 배웠어요. 그러니까 아직은 안 태워요.",
      "named": false
    },
    {
      "id": "guard",
      "seriesId": "mountain_village",
      "race": "human",
      "rarity": "C",
      "name": "낡은 초소 병사",
      "title": "탑 위의 노병",
      "art": "cards/guard.webp",
      "lore": "젊은 시절의 전투 이야기는 아무도 믿지 않는다. 그래도 매일 탑에 올라 같은 자리를 지킨다.",
      "quote": "이 초소는 삼십 년째 내 자리야. 적어도 내가 잠든 동안은 안전하다네.",
      "named": false
    },
    {
      "id": "acorn_kid",
      "seriesId": "mountain_village",
      "race": "beastfolk",
      "rarity": "C",
      "name": "도토리 줍는 수인 아이",
      "title": "볼주머니가 가득한 아이",
      "art": "cards/acorn_kid.webp",
      "lore": "가을이면 산이 온통 간식으로 보인다. 도토리를 주우며 노래를 부르는데, 노래가 끝나면 바구니도 끝나 있다.",
      "quote": "도토리 하나, 둘, 셋… 아! 또 하나 찾았어!",
      "named": false
    },
    {
      "id": "goblin_trader",
      "seriesId": "mountain_village",
      "race": "monster",
      "rarity": "C",
      "name": "떠돌이 고블린 상인",
      "title": "보따리 하나로 장사하는 자",
      "art": "cards/goblin_trader.webp",
      "lore": "무엇이든 사고팔지만 정가는 없다. 값은 늘 '네가 얼마나 갖고 있는지'에 따라 달라진다.",
      "quote": "이건 아주 귀한 물건이야. 안 사면 후회할걸? …사면 더 후회할지도.",
      "named": false
    },
    {
      "id": "miner",
      "seriesId": "mountain_village",
      "race": "dwarf",
      "rarity": "C",
      "name": "견습 광부",
      "title": "땅속으로 출근하는 견습",
      "art": "cards/miner.webp",
      "lore": "곡괭이를 처음 잡았을 때보다 땅을 덜 무서워하게 되었다. 어둠 속에도 길이 있다는 걸 배웠다.",
      "quote": "이 돌멩이 속에 뭐가 들었게? 금? 아니, 아직은 그냥 돌멩이야.",
      "named": false
    },
    {
      "id": "pass_guard",
      "seriesId": "mountain_village",
      "race": "human",
      "rarity": "UC",
      "name": "고개길 경비병",
      "title": "눈길을 지키는 사람",
      "art": "cards/pass_guard.webp",
      "lore": "겨울이면 고갯길이 닫히고, 봄이면 다시 열린다. 그는 계절보다 먼저 길의 상태를 안다.",
      "quote": "이 길은 내가 열고 내가 닫지. 오늘은 아직 열려 있네.",
      "named": false
    },
    {
      "id": "scout",
      "seriesId": "mountain_village",
      "race": "elf",
      "rarity": "UC",
      "name": "산속 정찰대원",
      "title": "바람보다 먼저 도착하는 사람",
      "art": "cards/scout.webp",
      "lore": "산등성이를 따라 걷다 보면 발자국 하나로 어제 누가 지나갔는지 안다. 가끔은 자신의 발자국도 의심한다.",
      "quote": "쉿. 저 바위 뒤에서 숨 고르는 소리가 들려.",
      "named": false
    },
    {
      "id": "harpy",
      "seriesId": "mountain_village",
      "race": "monster",
      "rarity": "UC",
      "name": "둥지 지키는 하피",
      "title": "알을 품은 바위 위의 날개",
      "art": "cards/harpy.webp",
      "lore": "둥지 근처에 발을 들이면 돌보다 무거운 날개가 내려온다. 하지만 알이 부화하면 가장 다정한 이웃이 된다.",
      "quote": "한 발만 더 내디디면, 하늘에서 내려다보는 맛을 알려 주지.",
      "named": false
    },
    {
      "id": "apprentice_smith",
      "seriesId": "mountain_village",
      "race": "dwarf",
      "rarity": "UC",
      "name": "수습 대장장이",
      "title": "불 앞에서 자란 손",
      "art": "cards/apprentice_smith.webp",
      "lore": "쇠가 빨갛게 달아오르는 순간을 좋아한다. 아직은 못 만드는 게 많아서, 매일 하나씩 배운다.",
      "quote": "이건 못, 이건 낫. 아직은 못 가는 날이 더 많아.",
      "named": false
    },
    {
      "id": "forest_hunter",
      "seriesId": "mountain_village",
      "race": "beastfolk",
      "rarity": "UC",
      "name": "숲지기 사냥꾼",
      "title": "숲이 내어 준 사냥꾼",
      "art": "cards/forest_hunter.webp",
      "lore": "짐승의 발자국과 나뭇잎의 흔들림만으로 바람의 방향을 안다. 활을 쏘는 일보다 숲을 지키는 일이 먼저다.",
      "quote": "숲이 허락하면 쏜다. 허락하지 않으면 그냥 돌아온다.",
      "named": false
    },
    {
      "id": "elder_godwin",
      "seriesId": "mountain_village",
      "race": "human",
      "rarity": "R",
      "name": "마을 촌장 '고드윈'",
      "title": "산골의 오래된 판단자",
      "art": "cards/elder_godwin.webp",
      "lore": "마을의 모든 다툼은 그의 탁자에서 끝난다. 정답을 주는 대신, 모두가 납득할 질문을 하나 던진다.",
      "quote": "서두르면 길을 잃지. 앉게나. 이야기는 천천히 들어도 충분하네.",
      "named": true
    },
    {
      "id": "clara",
      "seriesId": "mountain_village",
      "race": "human",
      "rarity": "R",
      "name": "빵집 안주인 '클라라'",
      "title": "아침을 여는 화덕의 주인",
      "art": "cards/clara.webp",
      "lore": "새벽에 불을 피우고, 첫 손님에게는 늘 조금 더 큰 빵을 준다. 그 조금이 이 마을의 아침을 만든다.",
      "quote": "빵은 굽는 사람보다 기다리는 사람이 더 잘 알아. 자, 따뜻할 때 먹어.",
      "named": true
    },
    {
      "id": "baren",
      "seriesId": "mountain_village",
      "race": "elf",
      "rarity": "R",
      "name": "산울림 정찰병 '바렌'",
      "title": "산울림을 읽는 정찰병",
      "art": "cards/baren.webp",
      "lore": "고함을 지르면 돌아오는 메아리의 수를 센다. 몇 번 울리는지로 골짜기의 깊이와 눈사태를 안다.",
      "quote": "메아리가 세 번 돌아왔어. 저 골짜기는 아직 안전해.",
      "named": true
    },
    {
      "id": "marta",
      "seriesId": "mountain_village",
      "race": "human",
      "rarity": "SR",
      "name": "약초 할멈 '마르타'",
      "title": "산의 병을 아는 노인",
      "art": "cards/marta.webp",
      "lore": "산에서 나는 것 중 무엇이 약이고 무엇이 독인지 손끝으로 안다. 독도 약으로 쓰는 법을 평생 익혔다.",
      "quote": "쓴 걸 싫어하면 병도 널 싫어해. 자, 마셔.",
      "named": true
    },
    {
      "id": "dolf",
      "seriesId": "mountain_village",
      "race": "dwarf",
      "rarity": "SR",
      "name": "튼튼한 수문장 '돌프'",
      "title": "성문을 닫지 않는 수문장",
      "art": "cards/dolf.webp",
      "lore": "한 번도 문을 닫은 적이 없으면서, 한 번도 문을 뚫린 적이 없다. 그의 방패에는 마을 아이들의 낙서가 있다.",
      "quote": "문은 열어 둬야지. 닫으면 내가 지킬 게 없어지잖아.",
      "named": true
    },
    {
      "id": "hagen",
      "seriesId": "mountain_village",
      "race": "dwarf",
      "rarity": "EP",
      "name": "은거 대장장이 '하건'",
      "title": "불을 식힌 대장장이",
      "art": "cards/hagen.webp",
      "lore": "한때 왕의 검을 벼렸지만, 지금은 낫과 호미를 만들며 산다. 그가 만든 쇠는 무디지만 평생 간다.",
      "quote": "왕의 검은 주인이 죽으면 사라져. 농부의 낫은 아들이 다시 갈아 쓰지.",
      "named": true
    },
    {
      "id": "miel",
      "seriesId": "mountain_village",
      "race": "elf",
      "rarity": "L",
      "name": "안개 골짜기 사수 '미라엘'",
      "title": "안개 속의 한 발",
      "art": "cards/miel.webp",
      "lore": "안개가 짙은 날일수록 그녀의 화살은 정확하다. 안개는 골짜기를 가리지만, 그녀의 눈은 가리지 못한다.",
      "quote": "안개 속에서도 나를 찾을 수 있다면, 한 발만 써 주지.",
      "named": true
    },
    {
      "id": "lost_torchbearer",
      "seriesId": "dark_forest",
      "race": "human",
      "rarity": "N",
      "name": "길 잃은 횃불꾼",
      "title": "불꽃을 붙든 채 길을 잃은 사람",
      "art": "cards/lost_torchbearer.webp",
      "lore": "들어올 때는 분명 길이 있었다. 뒤돌아보니 나무가 전부 같은 얼굴을 하고 있다. 그는 횃불이 꺼질까 봐 숨도 천천히 쉰다.",
      "quote": "불이 꺼지면 끝이야. 그러니까 이건 내가 들고 있는 게 아니라, 나를 데리고 가는 거지.",
      "named": false
    },
    {
      "id": "forest_outpost_bandit",
      "seriesId": "dark_forest",
      "race": "human",
      "rarity": "N",
      "name": "숲 초소 도적",
      "title": "버려진 초소에 사는 자",
      "art": "cards/forest_outpost_bandit.webp",
      "lore": "주인이 떠난 지 오래된 초소를 차지했다. 지나가는 이의 등짐을 가볍게 해 주는 대신 숲의 길을 가르쳐 준다. 값은 늘 등짐에서 나온다.",
      "quote": "세금이라고 생각해. 이 숲을 지나는 값은 네가 이미 들고 있잖아.",
      "named": false
    },
    {
      "id": "trap_poacher",
      "seriesId": "dark_forest",
      "race": "human",
      "rarity": "N",
      "name": "덫 놓는 밀렵꾼",
      "title": "풀숲에 쇠를 묻는 사람",
      "art": "cards/trap_poacher.webp",
      "lore": "발자국을 읽고, 발자국이 멈출 자리를 안다. 덫에 걸린 것이 짐승인지 사람인지는 확인하지 않는다. 다음 날 다시 와서 거둘 뿐이다.",
      "quote": "이 숲에서는 발이 빠른 것보다 발을 조심하는 게 오래 살아.",
      "named": false
    },
    {
      "id": "moss_slime",
      "seriesId": "dark_forest",
      "race": "monster",
      "rarity": "N",
      "name": "이끼 요정",
      "title": "숲바닥을 뒹구는 초록",
      "art": "cards/moss_slime.webp",
      "lore": "오래된 고목 밑동에 살며 온몸이 보송보송한 이끼와 풀꽃으로 덮인 숲의 작은 요정. 지나가는 이를 해치려는 게 아니라, 그저 같이 놀고 싶어서 데구루루 굴러온다.",
      "quote": "…(발밑에서 바스락 풀잎 소리가 났다. 마주치면 생긋 웃으며 머리 위의 꽃잎을 흔든다.)",
      "named": false
    },
    {
      "id": "shadow_bat",
      "seriesId": "dark_forest",
      "race": "monster",
      "rarity": "N",
      "name": "그림자 박쥐",
      "title": "빛을 거꾸로 다는 것",
      "art": "cards/shadow_bat.webp",
      "lore": "달빛이 아니라 그림자에 매달려 잔다. 지나가는 횃불의 그림자가 흔들리면, 그 그림자에 알을 낳는다는 말이 있다.",
      "quote": "끼익. (번역: 네 그림자 좀 빌려도 돼? 조금만.)",
      "named": false
    },
    {
      "id": "spore_mushroom",
      "seriesId": "dark_forest",
      "race": "monster",
      "rarity": "N",
      "name": "독포자 버섯",
      "title": "숨을 들이면 취하는 것",
      "art": "cards/spore_mushroom.webp",
      "lore": "버섯갓이 부풀어 오르면 주변 공기가 노랗게 물든다. 숲지기들은 그 색을 보면 숨을 참고 뒤로 걷는다. 버섯은 그저 인사하는 중인데.",
      "quote": "푸욱. (번역: 안녕. 숨은 조금 아껴서 쉬어.)",
      "named": false
    },
    {
      "id": "thorn_goblin",
      "seriesId": "dark_forest",
      "race": "monster",
      "rarity": "N",
      "name": "가시덤불 고블린",
      "title": "가시 사이에 사는 고블린",
      "art": "cards/thorn_goblin.webp",
      "lore": "가시덤불을 이불 삼아 자고 가시를 창 삼아 사냥한다. 가시에 찔려도 웃는 것은 아픈 걸 잊은 게 아니라, 제 집이 편하다는 뜻이다.",
      "quote": "이 가시밭은 내 침대야. 들어오면 찔릴 걸? …사실 나도 자주 찔려.",
      "named": false
    },
    {
      "id": "midnight_herbalist",
      "seriesId": "dark_forest",
      "race": "human",
      "rarity": "C",
      "name": "심야 약초꾼",
      "title": "달빛에만 피는 약초를 아는 사람",
      "art": "cards/midnight_herbalist.webp",
      "lore": "해가 지면 숲으로 들어가 약초를 캔다. 밤에만 꽃이 피는 풀은 낮에는 잎만 남아 아무도 찾지 못하기 때문이다.",
      "quote": "이건 달이 없으면 약이야. 낮에 캐면 그냥 독초지.",
      "named": false
    },
    {
      "id": "ruin_explorer",
      "seriesId": "dark_forest",
      "race": "human",
      "rarity": "C",
      "name": "폐허 탐사자",
      "title": "무너진 신전을 뒤지는 사람",
      "art": "cards/ruin_explorer.webp",
      "lore": "숲 한가운데 무너진 신전에서 옛 돌조각을 모은다. 글자는 읽지 못하지만, 무늬가 굽은 방향만 보고 연대를 가른다.",
      "quote": "이 돌에 새겨진 건 기도문이야. 아마 '여기서 길을 잃지 마세요'라는 뜻이겠지.",
      "named": false
    },
    {
      "id": "forest_warden",
      "seriesId": "dark_forest",
      "race": "elf",
      "rarity": "C",
      "name": "숲 경계 파수꾼",
      "title": "경계선에 서는 것",
      "art": "cards/forest_warden.webp",
      "lore": "숲과 들판의 경계를 정확히 알고, 그 선을 넘는 이마다 이름을 묻는다. 이름을 대지 못하면 돌아가라고 한다. 그게 숲의 규칙이다.",
      "quote": "이름을 말해. 숲은 이름 없는 발자국을 기억하지 않아.",
      "named": false
    },
    {
      "id": "nightmist_scout",
      "seriesId": "dark_forest",
      "race": "elf",
      "rarity": "C",
      "name": "밤안개 정찰병",
      "title": "안개를 타고 오는 그림자",
      "art": "cards/nightmist_scout.webp",
      "lore": "밤안개가 끼면 숲은 절반이 사라진다. 그 사라진 절반을 걷는 것이 그들의 일이다. 낮에는 아무도 그들을 본 적이 없다.",
      "quote": "네 뒤에 있는 나무, 조금 전엔 없었어.",
      "named": false
    },
    {
      "id": "vine_orc",
      "seriesId": "dark_forest",
      "race": "monster",
      "rarity": "C",
      "name": "덩굴 오크",
      "title": "덩굴과 함께 자란 오크",
      "art": "cards/vine_orc.webp",
      "lore": "태어날 때부터 덩굴이 몸을 감싸고 자랐다. 덩굴은 그의 팔이 되었고, 그는 덩굴의 발이 되었다. 둘은 서로를 놓지 않는다.",
      "quote": "이 덩굴은 내 거야. …아니, 내가 이 덩굴 거야. 그게 그거지.",
      "named": false
    },
    {
      "id": "darkfeather_harpy",
      "seriesId": "dark_forest",
      "race": "monster",
      "rarity": "C",
      "name": "어둠 깃털 하피",
      "title": "검은 깃털을 뽑아 쓰는 자",
      "art": "cards/darkfeather_harpy.webp",
      "lore": "낮에는 나뭇가지에 몸을 숨기고, 밤이 되면 검은 날개를 편다. 깃털 하나가 떨어지면 그 자리엔 달빛이 닿지 않는다.",
      "quote": "위를 보지 마. 검은 게 날아오면, 그건 내가 화난 거야.",
      "named": false
    },
    {
      "id": "veteran_bounty_hunter",
      "seriesId": "dark_forest",
      "race": "human",
      "rarity": "UC",
      "name": "고참 현상금 사냥꾼",
      "title": "숲의 얼굴을 다 아는 사람",
      "art": "cards/veteran_bounty_hunter.webp",
      "lore": "숲에서 사라진 사람을 찾아 나선 지 이십 년. 이제는 나무의 긁힌 자국만 봐도 누가 지나갔는지 안다. 정작 자신의 집은 잊어버렸다.",
      "quote": "이 자국은 오른손잡이, 발은 작아. 어제 밤에 지나갔어. 아직 멀지 않았어.",
      "named": false
    },
    {
      "id": "ancient_tree_guard",
      "seriesId": "dark_forest",
      "race": "elf",
      "rarity": "UC",
      "name": "고대수 파수 엘프",
      "title": "나무가 세운 파수꾼",
      "art": "cards/ancient_tree_guard.webp",
      "lore": "가장 오래된 나무 아래에서 태어나, 그 나무가 쓰러질 때까지 지킨다는 맹세를 했다. 나무의 나이를 세는 대신 자기 나이를 잊었다.",
      "quote": "저 나무가 쓰러지는 날, 나도 같이 서지 않을 거야. 그날까지는 여기 있어.",
      "named": false
    },
    {
      "id": "shadow_tracker",
      "seriesId": "dark_forest",
      "race": "elf",
      "rarity": "UC",
      "name": "어둠 추적자",
      "title": "그림자만 밟고 걷는 자",
      "art": "cards/shadow_tracker.webp",
      "lore": "숲에서는 발자국을 남기지 않는다. 나뭇잎 위로 걷고, 그림자 사이로 몸을 옮긴다. 그를 본 사람은 늘 '바람이 지나갔다'고 말한다.",
      "quote": "나는 흔적을 지우는 게 아니야. 네가 흔적을 못 보는 거지.",
      "named": false
    },
    {
      "id": "venom_swamp_siren",
      "seriesId": "dark_forest",
      "race": "monster",
      "rarity": "UC",
      "name": "맹독 늪 세이렌",
      "title": "늪의 노래",
      "art": "cards/venom_swamp_siren.webp",
      "lore": "늪 한가운데 바위에 앉아 노래한다. 노래를 들은 이는 물소리가 좋아서 늪으로 걸어 들어간다. 들어간 이는 다시 나오지 않는다.",
      "quote": "이 노래가 좋아? 그럼 조금 더 가까이 와. 발은 젖어도 괜찮아.",
      "named": false
    },
    {
      "id": "horned_orc_warrior",
      "seriesId": "dark_forest",
      "race": "monster",
      "rarity": "UC",
      "name": "거대 뿔 오크 전사",
      "title": "뿔에 나무를 걸고 다니는 자",
      "art": "cards/horned_orc_warrior.webp",
      "lore": "거대한 뿔에는 쓰러뜨린 자의 무기가 걸려 있다. 그중에는 검도 창도 있지만, 가장 많은 것은 나무토막이다. 숲에서 길을 막았던 나무들이다.",
      "quote": "이 뿔에 거는 건 내가 이긴 것들뿐이야. 나무도 이긴 거야.",
      "named": false
    },
    {
      "id": "brennan",
      "seriesId": "dark_forest",
      "race": "human",
      "rarity": "R",
      "name": "횃불 길잡이 '브레넌'",
      "title": "숲의 유일한 별",
      "art": "cards/brennan.webp",
      "lore": "어두운 숲에서 길을 잃은 이를 찾아 횃불을 들고 나선다. 그가 지나간 자리에는 불씨가 남아, 다음 사람을 위한 작은 등불이 된다.",
      "quote": "내 등을 따라와. 뒤는 내가 아니까, 앞은 네가 봐.",
      "named": true
    },
    {
      "id": "vera",
      "seriesId": "dark_forest",
      "race": "human",
      "rarity": "R",
      "name": "맹독 약제사 '베라'",
      "title": "독을 약으로 바꾸는 손",
      "art": "cards/vera.webp",
      "lore": "숲에서 가장 위험한 풀을 모아 약을 만든다. 그녀가 만든 독은 사람을 죽이지 않고, 죽으려는 사람을 붙잡는다. 그녀의 손끝은 늘 검다.",
      "quote": "독이냐 약이냐는 양이 정해. 네가 정하는 게 아니야.",
      "named": true
    },
    {
      "id": "silen",
      "seriesId": "dark_forest",
      "race": "elf",
      "rarity": "R",
      "name": "속삭이는 활잡이 '실렌'",
      "title": "바람보다 가벼운 한 발",
      "art": "cards/silen.webp",
      "lore": "활시위를 당길 때 숨을 멈추지 않는다. 숨소리마저 바람에 섞이면, 표적은 그가 쏜 줄 모른 채 쓰러진다. 그는 늘 나무 위에서 웃는다.",
      "quote": "들었어? 방금 바람이 화살을 삼켰어.",
      "named": true
    },
    {
      "id": "grok",
      "seriesId": "dark_forest",
      "race": "monster",
      "rarity": "SR",
      "name": "가시왕관 약탈자 '그로크'",
      "title": "가시로 관을 만든 왕",
      "art": "cards/grok.webp",
      "lore": "숲에서 가장 큰 가시덤불을 뽑아 관을 만들었다. 그 관을 쓴 자는 숲의 길을 바꿀 수 있다고 믿는다. 실제로 길은 그를 피해 움직인다.",
      "quote": "이 숲은 내 왕국이야. 너는 손님이고, 손님은 값을 내야지.",
      "named": true
    },
    {
      "id": "nora",
      "seriesId": "dark_forest",
      "race": "elf",
      "rarity": "SR",
      "name": "달그림자 감시자 '노라'",
      "title": "달이 기우는 걸 지켜보는 자",
      "art": "cards/nora.webp",
      "lore": "달빛이 나무 사이로 떨어지는 각도를 세며 밤을 보낸다. 그녀가 이상하다고 느끼는 날은 반드시 숲에서 무슨 일이 일어난다. 아무도 그 이유를 모른다.",
      "quote": "오늘 달이 조금 기울었어. 그러니 오늘은 숲에 들어오지 마.",
      "named": true
    },
    {
      "id": "galen",
      "seriesId": "dark_forest",
      "race": "human",
      "rarity": "EP",
      "name": "검은 숲의 방랑 기사 '갈렌'",
      "title": "왕국도 이름도 버린 기사",
      "art": "cards/galen.webp",
      "lore": "한때 왕의 기사였으나, 숲에서 길을 잃은 아이를 구하지 못한 뒤 스스로 갑옷을 벗었다. 지금은 검은 숲을 떠돌며 아이를 찾는 이의 등 뒤를 지킨다.",
      "quote": "나는 지킬 왕국이 없어. 대신 지킬 등이 하나 있어.",
      "named": true
    },
    {
      "id": "aurelia",
      "seriesId": "dark_forest",
      "race": "elf",
      "rarity": "L",
      "name": "깊은 숲의 대현자 '오렐리아'",
      "title": "숲의 이름을 모두 아는 자",
      "art": "cards/aurelia.webp",
      "lore": "깊은 숲의 가장 오래된 나무 아래에 산다. 그녀는 나무마다 이름을 붙였고, 길 잃은 이마다 그 이름을 가르쳐 주었다. 숲은 그녀의 기억으로 이루어져 있다.",
      "quote": "이 숲에서 길을 잃는 건, 숲이 너를 기억하지 못한다는 뜻이야. 내가 이름을 불러 줄게.",
      "named": true
    },
    {
      "id": "gravekeeper_assistant",
      "seriesId": "spooky_graveyard",
      "race": "human",
      "rarity": "N",
      "name": "묘지기 조수",
      "title": "어스름에 묘비를 닦는 사람",
      "art": "cards/gravekeeper_assistant.webp",
      "lore": "해가 지면 양동이와 걸레를 들고 비석을 하나씩 닦는다. 이름이 흐려지면 그 사람이 두 번 죽는다고 배웠기 때문이다. 손끝은 늘 차갑고, 걸레는 늘 젖어 있다.",
      "quote": "이름이 보여야 해. 흙이 덮으면, 그분들은 다시 아무도 아님이 돼.",
      "named": false
    },
    {
      "id": "night_torch_sentry",
      "seriesId": "spooky_graveyard",
      "race": "human",
      "rarity": "N",
      "name": "야간 횃불 파수꾼",
      "title": "달빛보다 기름불을 믿는 자",
      "art": "cards/night_torch_sentry.webp",
      "lore": "달빛은 속이기 쉽지만 기름불은 아니다. 그는 묘지 외곽을 돌며 횃불을 비추고, 불꽃이 푸르게 흔들리면 곧바로 자리를 뜬다. 무슨 일이 있었는지는 묻지 않는다.",
      "quote": "달은 거짓말을 해. 불은 안 해. 불이 푸르면, 뒤돌아보지 말고 걸어.",
      "named": false
    },
    {
      "id": "rookie_grave_robber",
      "seriesId": "spooky_graveyard",
      "race": "human",
      "rarity": "N",
      "name": "삽 든 도굴 초보",
      "title": "손을 떨며 흙을 파는 자",
      "art": "cards/rookie_grave_robber.webp",
      "lore": "한 삽도 파기 전에 주변을 세 번 둘러본다. 형이 알려 준 대로 했지만, 형은 작년에 이 묘지에서 돌아오지 않았다. 그래도 삽은 놓지 못한다.",
      "quote": "형 말로는 여기 금이 묻혀 있대. …형이 어디 묻혔는지는 아무도 안 알려 줬어.",
      "named": false
    },
    {
      "id": "rusty_blade_skeleton",
      "seriesId": "spooky_graveyard",
      "race": "undead",
      "rarity": "N",
      "name": "녹슨 칼날 해골",
      "title": "부러진 검을 쥔 백골",
      "art": "cards/rusty_blade_skeleton.webp",
      "lore": "녹이 슬어 반쯤 부러진 검을 아직 쥐고 있다. 누구를 지키다 죽었는지는 잊었지만, 손을 펴는 법도 잊었다. 지나가는 이에게 검을 내밀었다가, 상대가 놀라면 황급히 숨긴다.",
      "quote": "이 검, 아직 쓸 수 있어. …아마. 한 번만 휘둘러 볼래?",
      "named": false
    },
    {
      "id": "rattling_bone_dog",
      "seriesId": "spooky_graveyard",
      "race": "undead",
      "rarity": "N",
      "name": "흔들리는 뼈 강아지",
      "title": "꼬리 대신 척추를 흔드는 것",
      "art": "cards/rattling_bone_dog.webp",
      "lore": "살은 다 떨어졌는데 꼬리 흔드는 버릇은 남았다. 대신 흔들 것이 없어 척추를 좌우로 흔든다. 그 소리를 들으면 묘지기들은 웃음을 참지 못한다.",
      "quote": "딸그랑. (번역: 나 불렀어? 아니면 그냥 기분이 좋은 거야?)",
      "named": false
    },
    {
      "id": "blue_wisp",
      "seriesId": "spooky_graveyard",
      "race": "undead",
      "rarity": "N",
      "name": "푸른 도깨비불",
      "title": "비석 사이를 떠도는 차가운 불꽃",
      "art": "cards/blue_wisp.webp",
      "lore": "사람이 떠난 자리에 남은 온기가 굳어 불꽃이 되었다는 말이 있다. 쫓아가면 도망가고, 멈추면 곁에 와서 어깨를 스친다. 차갑지만 아프지는 않다.",
      "quote": "저를 따라오지 마세요. …아니, 조금만 따라와도 돼요.",
      "named": false
    },
    {
      "id": "gravestone_spider",
      "seriesId": "spooky_graveyard",
      "race": "undead",
      "rarity": "N",
      "name": "비석 거미",
      "title": "깨진 비석 틈에 실을 치는 거미",
      "art": "cards/gravestone_spider.webp",
      "lore": "비석이 갈라진 틈에 집을 짓고, 그 틈으로 스며든 달빛을 먹고 산다. 거미줄에 걸린 것은 먹지 않고 이름을 외운다. 이름이 많은 거미는 오래 산다.",
      "quote": "조심해. 내 집에 걸리면, 네 이름을 외워 버릴 테니까.",
      "named": false
    },
    {
      "id": "graveyard_stonemason",
      "seriesId": "spooky_graveyard",
      "race": "human",
      "rarity": "C",
      "name": "묘지 석공",
      "title": "비석에 이름을 새기는 사람",
      "art": "cards/graveyard_stonemason.webp",
      "lore": "정으로 이름을 새길 때마다 숨을 세 번 고른다. 한 획이 틀리면 그 이름은 영원히 틀린 채로 남기 때문이다. 그의 작업복에는 돌가루가 눈처럼 쌓여 있다.",
      "quote": "이름은 한 번 새기면 못 고쳐. 그래서 나는 늘 세 번 숨을 고르고 새겨.",
      "named": false
    },
    {
      "id": "requiem_priest",
      "seriesId": "spooky_graveyard",
      "race": "human",
      "rarity": "C",
      "name": "위령 사제",
      "title": "떠난 이에게 향을 피우는 사람",
      "art": "cards/requiem_priest.webp",
      "lore": "무덤마다 향을 피우고 짧은 기도를 올린다. 누가 묻혔는지 모르는 무덤에도 똑같이 향을 피운다. 잊힌 이에게도 향은 필요하다고 믿는다.",
      "quote": "이름을 모르면, 이름 대신 향을 피우면 돼. 연기는 다 기억하니까.",
      "named": false
    },
    {
      "id": "wild_grave_crow",
      "seriesId": "spooky_graveyard",
      "race": "undead",
      "rarity": "C",
      "name": "야생 묘지 까마귀",
      "title": "철창 위에서 묘지를 내려다보는 눈",
      "art": "cards/wild_grave_crow.webp",
      "lore": "묘지 철창 위에 앉아 밤새 아래를 본다. 시체를 쪼아 먹는 게 아니라, 새로 온 영혼에게 길을 알려 주는 것이다. 그 눈은 죽은 자의 눈과 같은 색이다.",
      "quote": "까악. (번역: 저쪽 문으로 가. 이쪽은 아직 준비가 안 됐어.)",
      "named": false
    },
    {
      "id": "grave_shield_skeleton",
      "seriesId": "spooky_graveyard",
      "race": "undead",
      "rarity": "C",
      "name": "묘지 방패 해골",
      "title": "문양이 지워진 방패를 든 해골",
      "art": "cards/grave_shield_skeleton.webp",
      "lore": "방패의 문양은 오래전에 지워졌다. 무엇을 지켰는지도 잊었지만, 방패를 내리는 법은 잊지 않았다. 지나가는 이가 인사를 하면 방패 뒤에서 뼈 손을 내민다.",
      "quote": "이 방패 뒤에 있으면 안전해. …뭐로부터인지는 나도 기억이 안 나.",
      "named": false
    },
    {
      "id": "wandering_mist_ghost",
      "seriesId": "spooky_graveyard",
      "race": "undead",
      "rarity": "C",
      "name": "헤매는 안개 유령",
      "title": "새벽이 올 때까지 걷는 그림자",
      "art": "cards/wandering_mist_ghost.webp",
      "lore": "무덤 사이를 걷다가 새벽이 오면 안개가 되어 사라진다. 어디로 가는지 본인도 모른다. 다만 발이 아픈 적은 없어서, 계속 걷는다.",
      "quote": "어디로 가는지 물어보지 마. 대답하려고 멈추면, 또 안개가 돼.",
      "named": false
    },
    {
      "id": "mossy_gravestone_golem",
      "seriesId": "spooky_graveyard",
      "race": "undead",
      "rarity": "C",
      "name": "이끼 낀 비석 골렘",
      "title": "무너진 묘비가 뭉쳐 일어난 것",
      "art": "cards/mossy_gravestone_golem.webp",
      "lore": "무너진 묘비 조각들이 이끼로 붙어 하나의 몸을 이뤘다. 몸을 이루는 비석마다 이름이 새겨져 있어, 걸을 때마다 누군가의 이름이 서로 부딪친다.",
      "quote": "내 몸에는 이름이 서른두 개 있어. 하나도 잊지 않았어.",
      "named": false
    },
    {
      "id": "veteran_gravekeeper",
      "seriesId": "spooky_graveyard",
      "race": "human",
      "rarity": "UC",
      "name": "노련한 묘지 관리인",
      "title": "모든 비석의 주인을 기억하는 노인",
      "art": "cards/veteran_gravekeeper.webp",
      "lore": "예순 해 동안 이 묘지를 지켰다. 비석이 넘어지면 세우고, 이름이 지워지면 다시 새긴다. 그가 기억하는 이름은 서른두 개가 아니라, 이 묘지 전부다.",
      "quote": "이 묘지에서 길을 잃었어? 걱정 마. 내가 다 기억하니까, 네 이름도 기억할게.",
      "named": false
    },
    {
      "id": "silver_inquisitor",
      "seriesId": "spooky_graveyard",
      "race": "human",
      "rarity": "UC",
      "name": "퇴마 은검사",
      "title": "은제 칼날로 묘지를 순찰하는 검사",
      "art": "cards/silver_inquisitor.webp",
      "lore": "은은 악을 베고, 남은 것은 조용히 눕힌다. 그는 퇴마가 구원이라고 믿지 않는다. 그저 밤새 묘지가 조용하도록 정리할 뿐이다. 그의 검에는 늘 서리가 끼어 있다.",
      "quote": "조용히 해. 여기 잠든 이들이 자고 있잖아.",
      "named": false
    },
    {
      "id": "chained_skeleton_warden",
      "seriesId": "spooky_graveyard",
      "race": "undead",
      "rarity": "UC",
      "name": "사슬 해골 간수",
      "title": "철창 문을 지키는 쇠사슬 간수",
      "art": "cards/chained_skeleton_warden.webp",
      "lore": "무덤으로 이어지는 철창 문을 지킨다. 자신의 몸에도 사슬이 감겨 있어, 문을 열려면 먼저 자기 사슬을 풀어야 한다. 그 사슬의 열쇠는 오래전에 묻혔다.",
      "quote": "들어가려면 열쇠가 있어야 해. 미안, 열쇠는 내가 삼켰어.",
      "named": false
    },
    {
      "id": "graveyard_hound",
      "seriesId": "spooky_graveyard",
      "race": "undead",
      "rarity": "UC",
      "name": "묘지 사냥개 하운드",
      "title": "썩지 않는 눈으로 침입자를 쫓는 개",
      "art": "cards/graveyard_hound.webp",
      "lore": "몸은 흙이 되었는데 눈만 썩지 않았다. 밤마다 묘지 울타리를 따라 달리며 침입자를 쫓는다. 쫓아낸 뒤에는 반드시 무덤으로 돌아와 주인 곁에 눕는다.",
      "quote": "크르릉. (번역: 밖으로 나가. 여기서 죽으면, 내가 쫓아낼 수 없어.)",
      "named": false
    },
    {
      "id": "rotten_coffin_mummy",
      "seriesId": "spooky_graveyard",
      "race": "undead",
      "rarity": "UC",
      "name": "썩은 나무 관 미라",
      "title": "낡은 참나무 관을 짊어진 자",
      "art": "cards/rotten_coffin_mummy.webp",
      "lore": "자신이 누워 있던 관을 등에 짊어지고 걷는다. 관 뚜껑에는 자기 이름이 새겨져 있지만 읽지 않는다. 어딘가에 관을 내려놓을 자리를 찾고 있다.",
      "quote": "이 관 좀 봐 줘. 어디다 내려놓아야 편히 잘 수 있을까?",
      "named": false
    },
    {
      "id": "camilla",
      "seriesId": "spooky_graveyard",
      "race": "human",
      "rarity": "R",
      "name": "달밤의 위령사 '카밀라'",
      "title": "은방울을 흔들어 영혼을 달래는 사제",
      "art": "cards/camilla.webp",
      "lore": "은방울 소리가 닿는 곳마다 떠도는 영혼이 잠시 멈춘다. 그녀는 이름을 모르는 영혼에게도 이름을 하나 지어 주고, 그 이름으로 위로한다. 묘지의 밤이 조용한 것은 그녀 덕이다.",
      "quote": "이름이 없으면 내가 지어 줄게. 오늘부터 너는 달빛이라고 불릴 거야.",
      "named": true
    },
    {
      "id": "darius",
      "seriesId": "spooky_graveyard",
      "race": "human",
      "rarity": "R",
      "name": "묘지 방랑 검객 '다리우스'",
      "title": "검은 망토를 두르고 묘지를 지키는 검사",
      "art": "cards/darius.webp",
      "lore": "낮에는 마을에서 잠을 자고, 밤에는 묘지를 걷는다. 그의 검이 뽑히는 순간은 정해져 있다. 무덤을 파헤치는 자가 나타날 때뿐이다. 그는 한 번도 사람을 죽인 적이 없다.",
      "quote": "무덤은 건드리지 마. 그러면 나도 너를 건드리지 않을 테니까.",
      "named": true
    },
    {
      "id": "balthazar",
      "seriesId": "spooky_graveyard",
      "race": "undead",
      "rarity": "R",
      "name": "서리뼈 해골 장군 '발타자르'",
      "title": "얼어붙은 갑옷을 두른 해골 지휘관",
      "art": "cards/balthazar.webp",
      "lore": "오백 년 전 이 묘지를 지키다 전사한 장군이다. 갑옷에 서리가 끼고 뼈가 드러났지만, 아직 부대를 부르는 버릇이 남았다. 부르면 대답하는 이는 아무도 없다.",
      "quote": "전열을 정비하라. …아무도 없군. 그럼, 나 혼자서라도 서 있겠다.",
      "named": true
    },
    {
      "id": "mordus",
      "seriesId": "spooky_graveyard",
      "race": "undead",
      "rarity": "SR",
      "name": "비석의 지배자 '모르두스'",
      "title": "묘비들을 공중에 띄워 부리는 망령",
      "art": "cards/mordus.webp",
      "lore": "손을 들면 비석이 땅에서 뽑혀 공중에 떠오른다. 묘지의 이름들을 모두 자기 것으로 여기고, 침입자에게 그 이름들을 읽어 준다. 읽힌 자는 자기 이름을 잊는다.",
      "quote": "여기 이름이 스물다섯 개 있지. 하나 골라 봐. 네 이름이 될지도 몰라.",
      "named": true
    },
    {
      "id": "eileen",
      "seriesId": "spooky_graveyard",
      "race": "human",
      "rarity": "SR",
      "name": "영혼의 길잡이 랜턴 '에일린'",
      "title": "영혼을 인도하는 영원의 등불지기",
      "art": "cards/eileen.webp",
      "lore": "손에 든 등불에는 꺼지지 않는 푸른 불꽃이 있다. 그 불꽃은 영혼이 가야 할 길을 비추고, 산 자의 눈에는 보이지 않는다. 그녀는 밤마다 묘지의 문을 열고 닫는다.",
      "quote": "이 등불은 산 사람을 위한 게 아니야. 그래도 길을 잃었으면, 잠깐 빌려줄게.",
      "named": true
    },
    {
      "id": "valentin",
      "seriesId": "spooky_graveyard",
      "race": "undead",
      "rarity": "EP",
      "name": "흑단 관의 영주 '발렌틴'",
      "title": "장미 덩굴이 감긴 흑단 관에서 깨어난 고대 영주",
      "art": "cards/valentin.webp",
      "lore": "흑단 관을 감싼 장미 덩굴이 오백 년 만에 꽃을 피우자 그는 눈을 떴다. 묘지의 주인을 자처하며, 찾아오는 이에게는 정중하게 차를 권한다. 찻잔의 온기는 없다.",
      "quote": "오백 년 만의 손님이군. 차는 없지만, 이야기는 아끼지 않겠네.",
      "named": true
    },
    {
      "id": "eleonora",
      "seriesId": "spooky_graveyard",
      "race": "undead",
      "rarity": "L",
      "name": "영면의 성녀 '엘레오노라'",
      "title": "은빛 면사포를 쓰고 푸른 불꽃을 다스리는 묘지의 어머니",
      "art": "cards/eleonora.webp",
      "lore": "묘지 한가운데 가장 오래된 무덤에서 잠들어 있다. 그녀가 눈을 감을 때마다 묘지의 불꽃이 하나씩 꺼지고, 눈을 뜨면 다시 켜진다. 이곳의 모든 영혼은 그녀의 자식이다.",
      "quote": "잘 자렴. 내일 밤에도 여기 있을 테니, 무서우면 나를 불러.",
      "named": true
    },
    {
      "id": "bottle_washer_assistant",
      "seriesId": "mad_lab",
      "race": "human",
      "rarity": "N",
      "name": "약병 씻는 연구 조수",
      "title": "밤새 그을린 플라스크를 닦는 견습생",
      "art": "cards/bottle_washer_assistant.webp",
      "lore": "연구실에서 가장 낮은 자리지만 손은 가장 바쁘다. 그을음이 밴 플라스크를 솔로 문지르다 보면 어느새 새벽이다. 선생님은 고맙다는 말을 한 번도 하지 않지만, 다음 날 쓸 플라스크는 늘 이 조수가 닦아 둔 것이다.",
      "quote": "이 병, 어제 폭발한 그 병이에요. 닦아도 냄새가 안 빠져서… 그냥 쓰라고 하시더라고요.",
      "named": false
    },
    {
      "id": "welding_goggle_apprentice",
      "seriesId": "mad_lab",
      "race": "dwarf",
      "rarity": "N",
      "name": "용접 고글 견습공",
      "title": "수염 그을릴 틈 없이 불꽃을 튀기는 기술자",
      "art": "cards/welding_goggle_apprentice.webp",
      "lore": "수염이 타는 것도 모르고 쇠를 붙인다. 구멍 난 증기관을 기워 달라는 부탁이 오면 대답 대신 용접봉을 든다. 연구실 수도의 절반은 이 견습공의 손끝에서 튄 불꽃으로 이어져 있다.",
      "quote": "수염은 또 탔네. 괜찮아, 수염은 다시 자라니까. 이 관은 안 자라잖아.",
      "named": false
    },
    {
      "id": "test_tube_slime",
      "seriesId": "mad_lab",
      "race": "monster",
      "rarity": "N",
      "name": "시험관 슬라임",
      "title": "유리병 안에서 뽀글거리며 눈을 깜빡이는 것",
      "art": "cards/test_tube_slime.webp",
      "lore": "실수로 흘린 시약이 굳어 태어났다. 유리병 밖으로 나오면 마르기 때문에 스스로 병뚜껑을 닫고 산다. 지나가는 사람이 병을 톡톡 치면 기분이 좋은지 몸을 부풀린다.",
      "quote": "뽀글. (번역: 나 여기 있어. 조금만 더 흔들어 줄래?)",
      "named": false
    },
    {
      "id": "clockwork_gear_mouse",
      "seriesId": "mad_lab",
      "race": "construct",
      "rarity": "N",
      "name": "태엽 톱니 쥐",
      "title": "나사만 조이면 연구실을 질주하는 기계 쥐",
      "art": "cards/clockwork_gear_mouse.webp",
      "lore": "고장 난 회중시계의 톱니로 만든 작은 쥐다. 태엽을 감아 주면 책상 밑을 달리고, 멈추면 책상 다리에 이마를 부딪힌다. 그 소리는 연구실 사람들에게 시계 소리보다 익숙하다.",
      "quote": "째각째각. (번역: 태엽 감아 줘. 아직 백 바퀴는 더 뛸 수 있어.)",
      "named": false
    },
    {
      "id": "cracked_flask_imp",
      "seriesId": "mad_lab",
      "race": "monster",
      "rarity": "N",
      "name": "금 간 플라스크 임프",
      "title": "끓는 약초 냄비 뚜껑을 들썩이는 작은 녀석",
      "art": "cards/cracked_flask_imp.webp",
      "lore": "금이 간 플라스크에 깃들어 산다. 약초 냄비가 끓기 시작하면 뚜껑을 들썩여 증기를 내보내고, 그 증기를 마시고 웃는다. 금 간 유리야말로 제일 편한 집이라고 말한다.",
      "quote": "이 금, 내 방문이야. 깨진 데가 있어야 숨을 쉴 수 있거든.",
      "named": false
    },
    {
      "id": "creaking_steel_claw",
      "seriesId": "mad_lab",
      "race": "construct",
      "rarity": "N",
      "name": "삐걱이는 강철 집게팔",
      "title": "주인 대신 시험관을 집다 가끔 떨어뜨리는 기계 팔",
      "art": "cards/creaking_steel_claw.webp",
      "lore": "천장에 매달려 시험관을 나른다. 관절마다 기름이 말라 삐걱이지만, 주인이 손짓을 하면 가장 먼저 움직인다. 가끔 시험관을 떨어뜨리고, 그때마다 관절을 움츠려 미안한 시늉을 한다.",
      "quote": "삐걱. (번역: 미안, 이번엔 안 떨어뜨릴게. …아마도.)",
      "named": false
    },
    {
      "id": "soot_stoker_dwarf",
      "seriesId": "mad_lab",
      "race": "dwarf",
      "rarity": "N",
      "name": "그을음 묻은 화로지기",
      "title": "연금 화덕의 불씨를 지키는 드워프",
      "art": "cards/soot_stoker_dwarf.webp",
      "lore": "연구실의 화덕은 한 번 꺼지면 다시 살리는 데 사흘이 걸린다. 그래서 그는 밤에도 자리를 뜨지 않는다. 얼굴의 그을음은 씻지 않는다. 씻어 봐야 다시 묻기 때문이다.",
      "quote": "불씨가 살아 있으면 실험은 안 죽어. 내 일은 그거 하나야.",
      "named": false
    },
    {
      "id": "blast_apron_apothecary",
      "seriesId": "mad_lab",
      "race": "human",
      "rarity": "C",
      "name": "방호 앞치마 조제사",
      "title": "폭발에 대비해 가죽 앞치마를 두른 조제사",
      "art": "cards/blast_apron_apothecary.webp",
      "lore": "이 연구실에서 폭발은 일상이라 두꺼운 가죽 앞치마를 벗지 않는다. 앞치마에는 크고 작은 그을음이 겹겹이 남아 있다. 그는 그것이 자신이 살아남은 횟수라고 말한다.",
      "quote": "앞치마에 구멍이 세 개야. 그날 세 번 살아남았지. 오늘도 하나 늘 것 같은데.",
      "named": false
    },
    {
      "id": "steam_pipe_fixer",
      "seriesId": "mad_lab",
      "race": "dwarf",
      "rarity": "C",
      "name": "증기 배관 수리공",
      "title": "터지는 압력 밸브를 렌치로 두드리는 정비공",
      "art": "cards/steam_pipe_fixer.webp",
      "lore": "압력계 바늘이 위험선을 넘으면 다들 문부터 연다. 그는 렌치를 들고 배관실로 들어간다. 밸브를 두드려 압력을 내리는 손놀림은 오십 년째 같은 리듬이다.",
      "quote": "시끄러운 건 좋아. 조용해지면 터진다는 뜻이거든.",
      "named": false
    },
    {
      "id": "electrified_jar_bat",
      "seriesId": "mad_lab",
      "race": "monster",
      "rarity": "C",
      "name": "감전된 유리병 박쥐",
      "title": "번개 코일 주변을 맴돌며 털이 곤두선 박쥐",
      "art": "cards/electrified_jar_bat.webp",
      "lore": "번개 코일에서 흘러나온 전기를 먹고 산다. 털은 늘 곤두서 있고 눈은 파랗게 빛난다. 코일에 손대려는 사람 앞에 먼저 날아가 삐걱거리며 경고한다.",
      "quote": "찌릿. (번역: 거기 만지면 나처럼 돼. …그래도 만질 거면 나 좀 태워 줘.)",
      "named": false
    },
    {
      "id": "bubbling_potion_golem",
      "seriesId": "mad_lab",
      "race": "construct",
      "rarity": "C",
      "name": "보글거리는 약물 골렘",
      "title": "투명한 유리 몸통 속에 초록 약물이 출렁이는 인형",
      "art": "cards/bubbling_potion_golem.webp",
      "lore": "유리 몸통 안에 초록 약물을 채워 움직인다. 걸을 때마다 약물이 출렁이고 기분이 좋으면 기포가 올라온다. 배합을 잘못해 색이 변한 날은 종일 기분이 가라앉는다.",
      "quote": "오늘은 초록이야. 보라가 되면 말 걸지 마. 그날은 내가 나도 모르니까.",
      "named": false
    },
    {
      "id": "copper_observer_drone",
      "seriesId": "mad_lab",
      "race": "construct",
      "rarity": "C",
      "name": "구리 관측 드론",
      "title": "렌즈 눈을 반짝이며 메모를 받아 적는 비행 기계",
      "art": "cards/copper_observer_drone.webp",
      "lore": "실험 기록을 받아 적는 구리 드론이다. 사람이 말하는 속도보다 빨리 적고, 틀린 말도 그대로 적는다. 나중에 그 기록이 논문이 되는 일이 많아서 연구원들은 이 앞에서 말을 고른다.",
      "quote": "기록했습니다. '다시는 안 마시겠다', 두 번째 기록입니다.",
      "named": false
    },
    {
      "id": "poison_mist_toad",
      "seriesId": "mad_lab",
      "race": "monster",
      "rarity": "C",
      "name": "독안개 두꺼비",
      "title": "보라색 연기를 뿜으며 실험대 밑에 숨는 두꺼비",
      "art": "cards/poison_mist_toad.webp",
      "lore": "실험대 밑이 제 집이다. 겁이 나면 보라색 연기를 뿜는데, 그 연기는 잠깐 사람을 어지럽게 할 뿐 죽이지는 않는다. 다들 연기를 피하면서도 두꺼비를 내쫓지는 않는다.",
      "quote": "푸우. (번역: 안 나갈 거야. 여기가 제일 따뜻하니까.)",
      "named": false
    },
    {
      "id": "chief_reagent_blender",
      "seriesId": "mad_lab",
      "race": "human",
      "rarity": "UC",
      "name": "수석 시약 배합사",
      "title": "눈대중으로 극약과 영약을 섞어 버리는 숙련자",
      "art": "cards/chief_reagent_blender.webp",
      "lore": "계량기를 쓰지 않는다. 눈대중과 냄새만으로 극약과 영약을 가른다. 그가 섞은 약은 반은 약이 되고 반은 재앙이 되는데, 어느 쪽이든 기록은 정확하다. 그래서 아무도 그를 내보내지 못한다.",
      "quote": "저울은 거짓말을 안 해. 대신 아무것도 안 알려 주지. 손이 더 정확해.",
      "named": false
    },
    {
      "id": "high_voltage_coil_master",
      "seriesId": "mad_lab",
      "race": "dwarf",
      "rarity": "UC",
      "name": "고압 코일 기술장",
      "title": "구리 코일과 피뢰침을 엮어 번개를 가두는 장인",
      "art": "cards/high_voltage_coil_master.webp",
      "lore": "구리선을 감는 손이 빠르고 정확하다. 폭풍이 오는 밤이면 지붕의 피뢰침에 모인 번개를 코일로 끌어내 유리병에 가둔다. 그의 작업실은 늘 오존 냄새가 진동한다.",
      "quote": "번개는 잡는 게 아니야. 유도하는 거지. 손이 떨리면 나한테 오지 마.",
      "named": false
    },
    {
      "id": "steam_gauntlet_gate_golem",
      "seriesId": "mad_lab",
      "race": "construct",
      "rarity": "UC",
      "name": "증기 장갑 경비 골렘",
      "title": "무단 침입자를 증기로 내뿜어 쫓아내는 문지기",
      "art": "cards/steam_gauntlet_gate_golem.webp",
      "lore": "연구실 문을 지키는 골렘이다. 허가증이 없는 자가 다가오면 손바닥의 노즐에서 뜨거운 증기를 내뿜는다. 다치게 하지는 않지만 옷은 반드시 젖는다. 그게 그의 방식이다.",
      "quote": "허가증. 없으면 젖어서 돌아가. 두 번째는 더 뜨거워.",
      "named": false
    },
    {
      "id": "six_legged_mutant_chimera",
      "seriesId": "mad_lab",
      "race": "construct",
      "rarity": "UC",
      "name": "변이된 다리 여섯 키메라",
      "title": "실수로 두 약물이 섞여 태어난 기괴한 애완 피조물",
      "art": "cards/six_legged_mutant_chimera.webp",
      "lore": "두 약물이 실수로 섞인 항아리에서 태어났다. 다리가 여섯이라 걸음이 이상하지만 계단은 누구보다 잘 오른다. 연구실 사람들은 이 아이의 여섯 발자국 소리만 듣고도 누가 오는지 안다.",
      "quote": "타닥타닥타닥. (번역: 여섯 발이라 나야. 문 좀 열어 줘.)",
      "named": false
    },
    {
      "id": "winged_messenger_automaton",
      "seriesId": "mad_lab",
      "race": "construct",
      "rarity": "UC",
      "name": "날개 달린 메신저 오토마톤",
      "title": "황동 날개로 설계도를 실어 나르는 태엽 인형",
      "art": "cards/winged_messenger_automaton.webp",
      "lore": "황동 날개를 펄럭여 연구실과 공방 사이를 오간다. 설계도를 등에 지고 날아가는데 비에 젖으면 잉크가 번져 도면이 엉킨다. 그래서 비가 오면 처마 밑에서 기다린다.",
      "quote": "설계도 도착. 비 오는 날엔 못 가. 네 도면이 젖으면 내 잘못이 되니까.",
      "named": false
    },
    {
      "id": "bron",
      "seriesId": "mad_lab",
      "race": "dwarf",
      "rarity": "R",
      "name": "불꽃 수염의 설계자 '브론'",
      "title": "폭발로 수염 반쪽이 날아가도 웃으며 도면을 그리는 기계공",
      "art": "cards/bron.webp",
      "lore": "연구실의 발명품은 대부분 그의 도면에서 시작된다. 폭발로 수염 반쪽이 날아간 날에도 그는 도면을 접지 않았다. 남은 수염에 불꽃이 붙어 있는 걸 알아챈 것은 조수가 커피를 가져온 뒤였다.",
      "quote": "수염은 반쪽 남았지만 도면은 완벽해. 이게 중요하지.",
      "named": true
    },
    {
      "id": "clara_lab",
      "seriesId": "mad_lab",
      "race": "human",
      "rarity": "R",
      "name": "무모한 시약 실험가 '클라라'",
      "title": "일단 마셔 보고 효능을 적는 겁 없는 연구원",
      "art": "cards/clara_lab.webp",
      "lore": "새 시약이 완성되면 가장 먼저 잔에 따른다. 조교들이 말리면 쥐는 이미 마셨다고 답한다. 그녀의 실험 일지는 앞부분이 잉크로 얼룩져 있는데, 손이 떨린 탓이라고 적혀 있다.",
      "quote": "독이면 어때. 독이라는 것도 결국 정보잖아.",
      "named": true
    },
    {
      "id": "voltric",
      "seriesId": "mad_lab",
      "race": "construct",
      "rarity": "R",
      "name": "지하 감옥의 강철 파수꾼 '볼트릭'",
      "title": "한 번 잠근 실험실 금고는 절대 안 여는 중장갑 로봇",
      "art": "cards/voltric.webp",
      "lore": "지하 실험실의 금고 앞에서 사백 년을 지켰다. 주인이 바뀌어도 잠금 장치는 열지 않았고, 새 주인이 열쇠를 내밀어도 확인 절차를 마칠 때까지 문을 열지 않는다. 그 절차는 아직 끝나지 않았다.",
      "quote": "열쇠 확인 중. 예상 소요 시간, 사백 년. 기다리시겠습니까.",
      "named": true
    },
    {
      "id": "theodore",
      "seriesId": "mad_lab",
      "race": "human",
      "rarity": "SR",
      "name": "번개 항아리의 마법공학자 '테오도르'",
      "title": "유리 구체에 번개를 가둬 동력으로 삼는 수석 조교",
      "art": "cards/theodore.webp",
      "lore": "유리 구체 안에서 번개가 끊임없이 부딪친다. 그는 그 번개로 연구실 전체의 등불을 밝힌다. 번개가 잦아들면 구체에 손바닥을 대고 다시 불러 모으는데, 그때 그의 눈에도 같은 빛이 맺힌다.",
      "quote": "이 안에 뇌우 하나가 들어 있어. 꺼뜨리면 연구실이 어두워지는 게 아니라 내가 어두워져.",
      "named": true
    },
    {
      "id": "mirka",
      "seriesId": "mad_lab",
      "race": "construct",
      "rarity": "SR",
      "name": "태엽 심장의 인형사 '미르카'",
      "title": "스스로 사고하고 다른 기계를 수리하는 초기형 지성체",
      "art": "cards/mirka.webp",
      "lore": "황동 관절과 태엽 심장을 가진 인형이다. 처음에는 수리 도구였는데, 어느 날 스스로 다른 기계의 나사를 조이기 시작했다. 지금은 연구실에서 유일하게 자기 고장을 스스로 고칠 수 있는 존재다.",
      "quote": "나를 고치는 건 내가 제일 잘해. 그런데 이 마음은 아직 어느 톱니인지 모르겠어.",
      "named": true
    },
    {
      "id": "grimbol",
      "seriesId": "mad_lab",
      "race": "dwarf",
      "rarity": "EP",
      "name": "황동 대장장이 '그림볼'",
      "title": "연구실의 모든 기괴한 발명품을 실제 철물로 깎아낸 거장",
      "art": "cards/grimbol.webp",
      "lore": "도면 위의 기괴한 기계를 실제 쇠로 깎아내는 장인이다. 여섯 다리, 태엽 심장, 황동 날개 모두 그의 망치 아래에서 태어났다. 그는 만든 것들의 이름을 전부 외우고 있고, 이름을 잊은 기계는 고치지 않는다.",
      "quote": "이름이 있어야 고칠 수 있어. 이름 없는 쇠는 그냥 고철이야.",
      "named": true
    },
    {
      "id": "ludwig",
      "seriesId": "mad_lab",
      "race": "human",
      "rarity": "L",
      "name": "폭주하는 천재 박사 '루드비히'",
      "title": "백발이 사방으로 뻗친 채 오늘도 연구실 천장을 날려 먹는 괴짜 박사",
      "art": "cards/ludwig.webp",
      "lore": "지하 연구실의 주인이다. 백발은 폭발 때마다 사방으로 뻗쳤고, 그 뒤로 미용실에 갈 시간을 아끼느라 그대로 두었다. 천장을 날려 먹은 날에도 그는 기록을 먼저 적는다. 그다음이 웃음이고, 마지막이 사과다.",
      "quote": "천장은 하나 더 있네. 이 실험은 아직 안 끝났어.",
      "named": true
    }
  ]
};
});
