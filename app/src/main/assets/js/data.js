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
    }
  ]
};
});
