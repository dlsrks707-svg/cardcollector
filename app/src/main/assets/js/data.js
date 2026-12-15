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
        "monsterBonusPerPoint": 0.01,
        "otherworldChancePerPoint": 5e-05,
        "otherworldBonusPerPoint": 0.02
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
        "maxLevel": 25,
        "desc": "초당 기본 방치 포인트 획득량 증가 (Lv.25까지)",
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
      },
      {
        "id": "uniq30",
        "name": "견습 수집가",
        "desc": "도감에 고유 카드 30종 등록",
        "type": "uniqueCards",
        "target": 30,
        "reward": {
          "points": 800
        }
      },
      {
        "id": "uniq60",
        "name": "책장의 절반",
        "desc": "도감에 고유 카드 60종 등록",
        "type": "uniqueCards",
        "target": 60,
        "reward": {
          "points": 3000,
          "mileage": 300
        }
      },
      {
        "id": "uniq100",
        "name": "백 장의 대백과",
        "desc": "도감에 고유 카드 100종 등록",
        "type": "uniqueCards",
        "target": 100,
        "reward": {
          "points": 9000,
          "mileage": 900
        }
      },
      {
        "id": "uniq150",
        "name": "대백과의 수호자",
        "desc": "도감에 고유 카드 150종 등록",
        "type": "uniqueCards",
        "target": 150,
        "reward": {
          "points": 25000,
          "mileage": 2000
        }
      },
      {
        "id": "uniq212",
        "name": "전 종 완성",
        "desc": "도감 212종 전부 수집",
        "type": "uniqueCards",
        "target": 212,
        "reward": {
          "points": 80000,
          "mileage": 8000
        },
        "gold": true
      },
      {
        "id": "series3",
        "name": "세 개의 금장",
        "desc": "시리즈 3개 100% 완성",
        "type": "seriesComplete",
        "target": 3,
        "reward": {
          "mileage": 3000
        },
        "gold": true
      },
      {
        "id": "series5",
        "name": "다섯 개의 금장",
        "desc": "시리즈 5개 100% 완성",
        "type": "seriesComplete",
        "target": 5,
        "reward": {
          "mileage": 6000
        },
        "gold": true
      },
      {
        "id": "series10",
        "name": "올 마스터",
        "desc": "시리즈 10개 전부 100% 완성",
        "type": "seriesComplete",
        "target": 10,
        "reward": {
          "mileage": 15000
        },
        "gold": true
      },
      {
        "id": "packs50",
        "name": "오십 번의 손길",
        "desc": "카드팩 50회 개봉",
        "type": "packsOpened",
        "target": 50,
        "reward": {
          "points": 2500,
          "mileage": 250
        }
      },
      {
        "id": "packs200",
        "name": "이백 번의 촛불",
        "desc": "카드팩 200회 개봉",
        "type": "packsOpened",
        "target": 200,
        "reward": {
          "points": 20000,
          "mileage": 1500
        }
      },
      {
        "id": "multi10",
        "name": "열 번의 연속",
        "desc": "10팩 연속 뽑기 10회",
        "type": "multiPacks",
        "target": 10,
        "reward": {
          "mileage": 1000
        }
      },
      {
        "id": "mythic1",
        "name": "신화의 첫 조우",
        "desc": "신화(M) 등급 카드 첫 수집",
        "type": "rarityCollected",
        "rarity": "M",
        "target": 1,
        "reward": {
          "points": 30000,
          "mileage": 3000
        },
        "gold": true
      }
    ],
    "dailyQuests": [
      {
        "id": "taste",
        "name": "오늘의 시음",
        "desc": "카드팩 3회 개봉",
        "icon": "🍺",
        "type": "packsOpened",
        "target": 3,
        "reward": {
          "points": 500
        }
      },
      {
        "id": "handwork",
        "name": "장인의 손길",
        "desc": "카드 성급 강화 또는 공용 업그레이드 1회",
        "icon": "🛠️",
        "type": "handwork",
        "target": 1,
        "reward": {
          "mileage": 60
        }
      },
      {
        "id": "patrol",
        "name": "암시장 순찰",
        "desc": "암시장 방문·구매·새로고침 1회",
        "icon": "🕵️",
        "type": "market",
        "target": 1,
        "reward": {
          "mileage": 40
        }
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
    },
    "spirit": {
      "id": "spirit",
      "name": "정령",
      "group": "영적·인공 존재",
      "trait": {
        "name": "마일리지 환급",
        "text": "마일리지를 쓸 때 일부가 되돌아온다",
        "perPoint": 0.1,
        "unit": "%"
      },
      "lore": "정령은 바람과 물, 불씨와 나뭇잎처럼 세상의 결에 깃든 의지다. 몸이 없어도 이름을 얻으면 형체를 두르고, 잊히면 다시 바람으로 흩어진다. 그래서 정령은 자기 이름을 불러 준 이를 오래 기억한다."
    },
    "demon": {
      "id": "demon",
      "name": "마족",
      "group": "초월·혼돈 존재",
      "trait": {
        "name": "기본 포인트 배율",
        "text": "기본 방치 포인트 적립량이 배율로 늘어난다",
        "perPoint": 0.05,
        "unit": "%"
      },
      "lore": "마족은 심연에서 태어나 계약과 욕망으로 힘을 키우는 존재다. 정직하게 얻는 것보다 빼앗아 얻는 쪽을 먼저 배우지만, 한 번 맺은 계약만은 반드시 지킨다. 그 계약이 그들을 묶는 유일한 사슬이다."
    },
    "celestial": {
      "id": "celestial",
      "name": "천족",
      "group": "초월·신성 존재",
      "trait": {
        "name": "고등급 확률 보정",
        "text": "에픽 이상 등급이 나올 확률이 올라간다",
        "perPoint": 0.04,
        "unit": "%"
      },
      "lore": "천족은 하늘의 성역에서 내려온 날개 달린 존재들이다. 태어날 때부터 빛을 다루지만, 그 빛은 저절로 생기지 않는다. 누군가의 기도가 닿아야 빛이 나고, 기도가 끊기면 날개도 무거워진다."
    },
    "otherworld": {
      "id": "otherworld",
      "name": "이계의 존재",
      "group": "초월·혼돈 존재",
      "trait": {
        "name": "차원의 대박 보너스",
        "text": "차원의 대박이 터질 확률과 보너스가 커진다",
        "perPoint": 0.05,
        "unit": "%"
      },
      "lore": "이계의 존재는 이 세계의 법칙이 통하지 않는 곳에서 건너온 자들이다. 그림자로 되어 있고, 이름을 발음하면 공기가 한 번 어긋난다. 그들은 무엇을 도우러 왔는지도, 무엇을 가져가려는지도 말하지 않는다."
    },
    "god": {
      "id": "god",
      "name": "신",
      "group": "초월·신성 존재",
      "trait": {
        "name": "신의 가호",
        "text": "포인트 적립과 오프라인 효율이 모두 늘어난다",
        "perPoint": 0.03,
        "unit": "%"
      },
      "lore": "신은 세계를 만든 손이거나, 만들어진 뒤 스스로 그 자리에 오른 존재다. 신전의 향이 꺼지면 힘을 잃고, 누군가의 기도가 닿으면 다시 깨어난다. 그들은 직접 개입하지 않는다. 대신 모든 것이 조금 더 잘 풀리게 둔다."
    }
  },
  "series": [
    {
      "id": "tavern_of_beginnings",
      "name": "시작의 선술집",
      "tier": 0,
      "packCostPoints": 100,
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
      "packCostPoints": 250,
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
      "packCostPoints": 600,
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
      "packCostPoints": 1500,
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
      "packCostPoints": 3500,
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
    },
    {
      "id": "spirit_tree",
      "name": "정령의 고대 신목",
      "tier": 5,
      "packCostPoints": 8000,
      "open": false,
      "startPack": false,
      "description": "하늘을 가릴 만큼 굵은 줄기 하나가 숲 전체를 떠받치고 있다. 뿌리 사이로 샘물이 흐르고, 나뭇잎이 흔들릴 때마다 누군가의 목소리가 섞여 들린다.",
      "master": {
        "title": "고대 신목의 수호자",
        "raceMultiplier": 2.0,
        "encyclopediaPct": 0.1
      },
      "trait": {
        "id": "ancient_tree_breath",
        "name": "고대 신목의 숨결",
        "text": "기본 방치 포인트 적립량이 늘어난다",
        "perPoint": 0.006,
        "unit": "pt/s"
      }
    },
    {
      "id": "demon_castle",
      "name": "심연의 마왕성",
      "tier": 6,
      "packCostPoints": 18000,
      "open": false,
      "startPack": false,
      "description": "심연의 바닥에 검은 성이 서 있다. 성문은 뼈로, 창문은 눈으로 장식되어 있고, 계단을 오를 때마다 누군가의 계약서가 발밑에서 바스락거린다.",
      "master": {
        "title": "심연의 정복자",
        "raceMultiplier": 2.0,
        "encyclopediaPct": 0.1
      },
      "trait": {
        "id": "abyss_castle_authority",
        "name": "마왕성의 권능",
        "text": "기본 방치 포인트 적립량이 늘어난다",
        "perPoint": 0.008,
        "unit": "pt/s"
      }
    },
    {
      "id": "celestial_sanctuary",
      "name": "천공의 성역",
      "tier": 7,
      "packCostPoints": 40000,
      "open": false,
      "startPack": false,
      "description": "구름 위에 대리석 성역이 떠 있다. 종소리가 구름을 밀어내면 아래 세상이 잠깐 보이고, 다시 종이 울리면 성역은 또 한 층 높이 올라간다.",
      "master": {
        "title": "천공의 대수호자",
        "raceMultiplier": 2.0,
        "encyclopediaPct": 0.1
      },
      "trait": {
        "id": "sanctuary_blessing",
        "name": "성역의 축복",
        "text": "기본 방치 포인트 적립량이 늘어난다",
        "perPoint": 0.01,
        "unit": "pt/s"
      }
    },
    {
      "id": "twisted_rift",
      "name": "뒤틀린 차원의 틈",
      "tier": 8,
      "packCostPoints": 80000,
      "open": false,
      "startPack": false,
      "description": "공중에 세로로 갈라진 틈이 떠 있다. 틈 너머로 같은 방이 거꾸로 보이고, 그 방의 누군가가 이쪽을 보고 손을 흔든다.",
      "master": {
        "title": "차원의 틈을 걷는 자",
        "raceMultiplier": 2.0,
        "encyclopediaPct": 0.1
      },
      "trait": {
        "id": "rift_ripple",
        "name": "차원의 균열파",
        "text": "기본 방치 포인트 적립량이 늘어난다",
        "perPoint": 0.012,
        "unit": "pt/s"
      }
    },
    {
      "id": "golden_pantheon",
      "name": "신들의 황금 신전",
      "tier": 9,
      "packCostPoints": 150000,
      "open": false,
      "startPack": false,
      "description": "황금으로 된 신전이 하늘에 매달려 있다. 기둥마다 다른 신의 이름이 새겨져 있고, 그 이름을 읽으면 읽는 사람의 목소리가 잠깐 신의 목소리가 된다.",
      "master": {
        "title": "만신전의 대제사장",
        "raceMultiplier": 2.0,
        "encyclopediaPct": 0.1
      },
      "trait": {
        "id": "golden_glory",
        "name": "황금 신전의 영광",
        "text": "기본 방치 포인트 적립량이 늘어난다",
        "perPoint": 0.015,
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
    },
    {
      "id": "spirit_tree",
      "name": "정령의 고대 신목",
      "tier": 5,
      "costMileage": 4500,
      "unlock": {
        "series": "mad_lab",
        "rate": 0.5
      },
      "hint": "숲 어딘가에서 나이테가 한 겹씩 늘고 있다. 시끌벅적 미친박사의 연구실을 절반 넘게 모으면 신목의 문이 열린다."
    },
    {
      "id": "demon_castle",
      "name": "심연의 마왕성",
      "tier": 6,
      "costMileage": 5500,
      "unlock": {
        "series": "spirit_tree",
        "rate": 0.5
      },
      "hint": "신목의 그늘이 깊어지면 땅 밑에서 성문이 열린다. 정령의 고대 신목을 절반 넘게 모으면 마왕성의 길이 드러난다."
    },
    {
      "id": "celestial_sanctuary",
      "name": "천공의 성역",
      "tier": 7,
      "costMileage": 7000,
      "unlock": {
        "series": "demon_castle",
        "rate": 0.5
      },
      "hint": "마왕성의 종이 멈추면 구름 위에서 종소리가 대답한다. 심연의 마왕성을 절반 넘게 모으면 성역의 계단이 내려온다."
    },
    {
      "id": "twisted_rift",
      "name": "뒤틀린 차원의 틈",
      "tier": 8,
      "costMileage": 0,
      "autoUnlock": {
        "type": "cards",
        "cardIds": [
          "ludwig",
          "six_legged_mutant_chimera",
          "eileen"
        ]
      },
      "hint": "미친 연구실의 폭주 박사, 여섯 다리 키메라, 공동묘지의 랜턴이 같은 자리에서 서로를 비추면 차원의 틈이 열린다. 세 존재를 모두 모으면 저절로 열린다."
    },
    {
      "id": "golden_pantheon",
      "name": "신들의 황금 신전",
      "tier": 9,
      "costMileage": 0,
      "autoUnlock": {
        "type": "masters",
        "count": 3
      },
      "hint": "세 개의 시리즈를 완성해 금장을 세 번 찍으면 하늘에서 황금 종이 울린다. 마스터 3개를 모으면 저절로 열린다."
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
    },
    {
      "id": "leaf_whisper_child",
      "seriesId": "spirit_tree",
      "race": "spirit",
      "rarity": "N",
      "name": "나뭇잎 속삭임 아이",
      "title": "신목 아래를 떠도는 어린 정령",
      "art": "cards/leaf_whisper_child.webp",
      "lore": "잎이 바스락거릴 때마다 그 소리를 따라 걷는다. 아직 형체가 어설퍼서 손을 뻗으면 잎사귀가 되어 흩어진다. 신목 아래를 지나는 이들에게 길을 알려 주는 일이 유일한 심부름이다.",
      "quote": "쉿. 지금 잎이 이야기하고 있어.",
      "named": false
    },
    {
      "id": "acorn_gatherer_squirrel",
      "seriesId": "spirit_tree",
      "race": "beastfolk",
      "rarity": "N",
      "name": "도토리 줍는 다람쥐 수인",
      "title": "볼주머니가 늘 가득한 신목의 청소부",
      "art": "cards/acorn_gatherer_squirrel.webp",
      "lore": "가을이면 신목 아래를 뛰어다니며 도토리를 줍는다. 주운 것의 절반은 겨울에 먹고 나머지 절반은 심는다. 그래서 신목 주변에는 늘 어린 나무가 새로 돋아 있다.",
      "quote": "이건 먹을 거고, 이건 심을 거야. 절반씩이 원칙이지.",
      "named": false
    },
    {
      "id": "sapling_tender",
      "seriesId": "spirit_tree",
      "race": "elf",
      "rarity": "N",
      "name": "새순 돌보미",
      "title": "신목의 새순을 하루 세 번 살피는 정원지기",
      "art": "cards/sapling_tender.webp",
      "lore": "새순은 하루에 손톱만큼 자란다. 그 속도를 재는 일은 지루하지만, 그는 재는 대신 노래를 부른다. 노래가 끝나면 새순이 한 뼘 자라 있다고 믿는다.",
      "quote": "자라. 오늘은 어제보다 한 뼘.",
      "named": false
    },
    {
      "id": "moss_spring_sprite",
      "seriesId": "spirit_tree",
      "race": "spirit",
      "rarity": "N",
      "name": "이끼 샘물 정령",
      "title": "뿌리 사이 샘에서 물방울로 노는 정령",
      "art": "cards/moss_spring_sprite.webp",
      "lore": "신목 뿌리 사이에서 솟는 샘에 산다. 마시는 이가 있으면 물맛이 달라지고, 아무도 찾지 않으면 하루 종일 물방울을 튕긴다. 샘가의 이끼는 그가 잠든 자리에만 자란다.",
      "quote": "한 모금 마셔 봐. 오늘은 달콤한 날이야.",
      "named": false
    },
    {
      "id": "bark_scraper_beaver",
      "seriesId": "spirit_tree",
      "race": "beastfolk",
      "rarity": "N",
      "name": "나무껍질 긁는 비버 수인",
      "title": "죽은 껍질만 골라 벗기는 손재주꾼",
      "art": "cards/bark_scraper_beaver.webp",
      "lore": "신목의 껍질을 함부로 벗기면 나무가 앓는다. 그는 손끝으로 두드려 보고 죽은 껍질만 골라 낸다. 벗긴 껍질은 신목의 상처에 붙여 주는 약이 된다.",
      "quote": "살아 있는 껍질은 안 건드려. 이건 이미 죽었어.",
      "named": false
    },
    {
      "id": "root_path_guide",
      "seriesId": "spirit_tree",
      "race": "elf",
      "rarity": "N",
      "name": "뿌리길 안내인",
      "title": "매일 자리를 바꾸는 뿌리길을 외우는 안내인",
      "art": "cards/root_path_guide.webp",
      "lore": "신목의 뿌리는 밤마다 조금씩 자리를 바꾼다. 그 변화를 발밑으로 읽는 사람은 그뿐이라, 길을 잃은 이들은 그를 찾는다. 그는 한 번도 같은 길을 두 번 안내한 적이 없다.",
      "quote": "어제 길은 오늘 없어. 발밑을 봐.",
      "named": false
    },
    {
      "id": "dew_drop_wisp",
      "seriesId": "spirit_tree",
      "race": "spirit",
      "rarity": "N",
      "name": "이슬방울 도깨비불",
      "title": "새벽마다 잎끝에 매달리는 작은 빛",
      "art": "cards/dew_drop_wisp.webp",
      "lore": "새벽에 잎끝에 맺힌 이슬이 해가 뜨기 전 잠깐 빛을 낸다. 그 빛이 스스로를 이슬방울 도깨비불이라 부른다. 해가 뜨면 다시 물이 되고, 다음 새벽에 또 빛난다.",
      "quote": "해 뜨기 전까지만 빛날 수 있어. 지금 봐 줘.",
      "named": false
    },
    {
      "id": "wind_chime_herbalist",
      "seriesId": "spirit_tree",
      "race": "elf",
      "rarity": "C",
      "name": "바람종 약초꾼",
      "title": "바람이 부는 방향으로 약초를 찾는 사람",
      "art": "cards/wind_chime_herbalist.webp",
      "lore": "바람종을 나뭇가지에 매달아 두고 그 소리로 약초의 자리를 안다. 종이 높게 울리면 잎이 좋은 약초, 낮게 울리면 뿌리가 좋은 약초가 가까이 있다. 그의 바구니는 늘 종소리의 순서대로 채워진다.",
      "quote": "들려? 지금 저 높은 소리가 약초야.",
      "named": false
    },
    {
      "id": "tree_hollow_bee_keeper",
      "seriesId": "spirit_tree",
      "race": "beastfolk",
      "rarity": "C",
      "name": "나무구멍 벌지기",
      "title": "신목 구멍에 사는 꿀벌을 돌보는 수인",
      "art": "cards/tree_hollow_bee_keeper.webp",
      "lore": "신목의 빈 구멍에 꿀벌이 산다. 벌들은 그가 지나가면 날개를 낮춰 인사한다. 꿀은 신목의 꽃에서만 나오기 때문에, 그는 꿀을 한 번도 다른 곳에 팔지 않았다.",
      "quote": "이 꿀은 여기서만 나와. 다른 데 가져가면 맛이 없어져.",
      "named": false
    },
    {
      "id": "mossy_beetle_herder",
      "seriesId": "spirit_tree",
      "race": "beastfolk",
      "rarity": "C",
      "name": "이끼 딱정벌레 목동",
      "title": "등에 이끼를 이고 다니는 벌레를 모는 목동",
      "art": "cards/mossy_beetle_herder.webp",
      "lore": "이끼 딱정벌레는 등에 이끼를 기르고 다닌다. 그 이끼를 옮겨 심으면 죽은 땅도 다시 초록이 된다. 그는 벌레 떼를 몰고 숲의 상처 난 자리를 찾아다니며 이끼를 심는다.",
      "quote": "가자. 저기 벌거벗은 땅이 보여.",
      "named": false
    },
    {
      "id": "root_knot_carver",
      "seriesId": "spirit_tree",
      "race": "elf",
      "rarity": "C",
      "name": "뿌리 매듭 조각가",
      "title": "뿌리의 매듭을 그대로 살려 조각하는 장인",
      "art": "cards/root_knot_carver.webp",
      "lore": "신목의 뿌리를 베지 않고 매듭의 모양만 다듬는다. 그가 다듬은 매듭은 몇 년 뒤 저절로 얼굴이나 짐승의 모습이 된다. 신목이 그의 조각을 이어서 완성한다고들 말한다.",
      "quote": "나는 시작만 해. 끝은 나무가 해.",
      "named": false
    },
    {
      "id": "spring_water_bearer",
      "seriesId": "spirit_tree",
      "race": "spirit",
      "rarity": "C",
      "name": "샘물 긷는 정령",
      "title": "깨진 두레박으로도 물을 흘리지 않는 정령",
      "art": "cards/spring_water_bearer.webp",
      "lore": "뿌리 샘에서 물을 길어 신목의 마른 가지에 부어 준다. 두레박은 오래전 깨졌지만 물은 한 방울도 흐르지 않는다. 물이 새지 않는 게 아니라, 새려는 물을 그가 붙잡고 있는 것이다.",
      "quote": "이 물은 흘리면 안 돼. 나무가 기다리고 있거든.",
      "named": false
    },
    {
      "id": "glow_moth_lamp_lighter",
      "seriesId": "spirit_tree",
      "race": "spirit",
      "rarity": "C",
      "name": "빛나방 등불지기",
      "title": "밤마다 빛나방 떼를 몰고 숲길을 밝히는 정령",
      "art": "cards/glow_moth_lamp_lighter.webp",
      "lore": "해가 지면 빛나방 떼를 이끌고 숲길을 돈다. 나방 빛은 꺼지지 않지만, 그가 길을 잃으면 나방도 흩어진다. 그래서 숲에서는 밤에 함부로 길을 묻지 않는다.",
      "quote": "불은 내가 아니라 나방이야. 나는 그냥 앞장설 뿐.",
      "named": false
    },
    {
      "id": "old_grove_singer",
      "seriesId": "spirit_tree",
      "race": "elf",
      "rarity": "UC",
      "name": "고목 노래꾼",
      "title": "신목이 기억하는 노래를 이어 부르는 가수",
      "art": "cards/old_grove_singer.webp",
      "lore": "신목의 나이테에는 오래된 노래가 새겨져 있다. 그는 나무에 귀를 대고 그 노래를 받아 적어 부른다. 그의 노래를 들은 이는 잊고 있던 어린 시절의 이름을 떠올린다.",
      "quote": "이 노래는 내가 만든 게 아니야. 나무가 시킨 거야.",
      "named": false
    },
    {
      "id": "thicket_warden",
      "seriesId": "spirit_tree",
      "race": "beastfolk",
      "rarity": "UC",
      "name": "덤불 지킴이",
      "title": "숲에 들어오는 이의 냄새를 먼저 알아채는 수인",
      "art": "cards/thicket_warden.webp",
      "lore": "덤불 속에 몸을 숨기고 숲에 들어오는 이를 지켜본다. 도끼를 든 자는 길을 돌려 보내고, 빈손으로 온 자에게는 물길을 알려 준다. 그의 판단 기준은 무기냐 아니냐, 딱 하나다.",
      "quote": "도끼 내려놔. 그러면 길 알려 줄게.",
      "named": false
    },
    {
      "id": "four_season_sprite",
      "seriesId": "spirit_tree",
      "race": "spirit",
      "rarity": "UC",
      "name": "사계의 정령",
      "title": "한 몸에 네 계절이 번갈아 드는 정령",
      "art": "cards/four_season_sprite.webp",
      "lore": "봄에는 새순을 틔우고 여름에는 그늘을 만들고 가을에는 잎을 물들이고 겨울에는 눈을 내린다. 계절이 바뀔 때마다 성격이 달라져서, 같은 정령에게 사흘 동안 네 번 다른 인사를 해야 한다.",
      "quote": "지금은 가을이야. 조금만 기다려, 곧 겨울이 올 거야.",
      "named": false
    },
    {
      "id": "bark_armor_shaper",
      "seriesId": "spirit_tree",
      "race": "elf",
      "rarity": "UC",
      "name": "나무껍질 갑옷 장인",
      "title": "신목의 죽은 껍질로 갑옷을 빚는 장인",
      "art": "cards/bark_armor_shaper.webp",
      "lore": "죽은 껍질을 물에 불려 두드리고 겹겹이 붙여 갑옷을 만든다. 완성된 갑옷은 쇠보다 가볍고 단단하다. 그는 갑옷을 입는 이에게 반드시 나무의 이름을 하나 외우게 한다.",
      "quote": "이 갑옷은 나무 이름을 부르면 더 단단해져.",
      "named": false
    },
    {
      "id": "root_bridge_builder",
      "seriesId": "spirit_tree",
      "race": "beastfolk",
      "rarity": "UC",
      "name": "뿌리다리 놓는 수인",
      "title": "뿌리를 엮어 물 위에 다리를 놓는 수인",
      "art": "cards/root_bridge_builder.webp",
      "lore": "신목의 뿌리를 엮어 계곡 위에 다리를 놓는다. 못 하나 쓰지 않지만 백 년을 버틴다. 다리를 놓을 때마다 신목에게 이름을 하나 빌리는데, 그 이름은 다리가 무너질 때 돌려준다.",
      "quote": "이 다리, 백 년은 버텨. 못 하나 안 썼어.",
      "named": false
    },
    {
      "id": "sylvia",
      "seriesId": "spirit_tree",
      "race": "spirit",
      "rarity": "R",
      "name": "정령술사 '실비아'",
      "title": "정령의 이름을 불러 형체를 빌리는 술사",
      "art": "cards/sylvia.webp",
      "lore": "정령의 이름을 정확히 부르면 그 정령이 잠깐 그녀의 손에 깃든다. 이름을 한 글자 틀리면 정령은 화를 내고 그녀는 사흘을 앓는다. 그녀의 팔에는 그 실수로 생긴 작은 흉터가 일곱 개 있다.",
      "quote": "이름은 한 글자도 틀리면 안 돼. 정령은 그걸 다 기억해.",
      "named": true
    },
    {
      "id": "lina",
      "seriesId": "spirit_tree",
      "race": "elf",
      "rarity": "R",
      "name": "숲의 춤꾼 '리나'",
      "title": "나뭇잎이 떨어지는 순서에 맞춰 추는 무희",
      "art": "cards/lina.webp",
      "lore": "나뭇잎이 떨어지는 순서를 발로 따라 밟는다. 그녀가 춤을 추면 바람이 멈추고, 멈추면 숲이 조용해진다. 신목 아래에서 그녀의 춤을 본 이는 나무가 숨 쉬는 소리를 들었다고 말한다.",
      "quote": "바람이 멈추면 박자를 놓쳐. 그래서 나는 안 멈춰.",
      "named": true
    },
    {
      "id": "torn",
      "seriesId": "spirit_tree",
      "race": "beastfolk",
      "rarity": "R",
      "name": "뿌리 수호자 '토른'",
      "title": "뿌리 사이를 파고들어 상처를 봉합하는 수인",
      "art": "cards/torn.webp",
      "lore": "신목의 뿌리에 난 상처를 찾아 땅속으로 들어간다. 흙과 수액으로 상처를 메우는 일은 사흘 밤낮이 걸리기도 한다. 나올 때는 온몸이 뿌리에 감긴 채인데, 그게 신목의 인사라고 한다.",
      "quote": "뿌리가 아프면 나무 전체가 아파. 나는 그걸 묻는 일만 해.",
      "named": true
    },
    {
      "id": "zephyr",
      "seriesId": "spirit_tree",
      "race": "spirit",
      "rarity": "SR",
      "name": "바람 정령왕 '제피르'",
      "title": "숲의 바람 전부를 한 몸에 담은 정령",
      "art": "cards/zephyr.webp",
      "lore": "숲의 모든 바람은 그의 몸을 지나간다. 그래서 숲에서 일어난 일은 그가 다 알고 있다. 나뭇잎이 흔들리는 이유를 물으면 그는 대답 대신 바람을 한 번 불어 보인다.",
      "quote": "네가 어제 어디서 잠들었는지도 나는 알아. 바람이 지나갔거든.",
      "named": true
    },
    {
      "id": "naia",
      "seriesId": "spirit_tree",
      "race": "spirit",
      "rarity": "SR",
      "name": "물의 정령희 '나이아'",
      "title": "뿌리 샘의 모든 물줄기를 다스리는 정령",
      "art": "cards/naia.webp",
      "lore": "샘에서 시작해 계곡으로 흐르는 물줄기 전부가 그녀의 일부다. 물이 마르면 그녀도 마르고, 비가 오면 다시 두터워진다. 가뭄이 길어지면 신목 아래에서 그녀를 부르는 노래가 밤새 이어진다.",
      "quote": "물이 마르면 나도 말라. 그러니 샘을 아껴 줘.",
      "named": true
    },
    {
      "id": "silvanus",
      "seriesId": "spirit_tree",
      "race": "spirit",
      "rarity": "EP",
      "name": "세계수의 파수꾼 '실바누스'",
      "title": "신목이 자라기 전부터 그 자리를 지켜온 파수꾼",
      "art": "cards/silvanus.webp",
      "lore": "이 신목이 아직 씨앗이었을 때부터 그 자리를 지켰다. 몇 번이나 불이 났고, 몇 번이나 뿌리가 뽑힐 뻔했다. 그는 그때마다 나무보다 큰 몸으로 바람과 불을 막아냈다. 지금은 나무가 그보다 커졌다.",
      "quote": "나무가 나보다 커졌어. 이제 내가 기대어 살아도 되겠지.",
      "named": true
    },
    {
      "id": "ariella",
      "seriesId": "spirit_tree",
      "race": "spirit",
      "rarity": "L",
      "name": "태고의 정령 여왕 '아리엘라'",
      "title": "숲의 모든 정령이 이름을 바치는 여왕",
      "art": "cards/ariella.webp",
      "lore": "숲의 정령들은 태어나면 그녀에게 이름을 바친다. 이름을 받은 정령만이 형체를 가질 수 있기 때문에, 그녀가 잊으면 정령은 바람으로 돌아간다. 그녀는 잊지 않으려고 매일 밤 이름을 하나씩 읽는다.",
      "quote": "이름을 잊는 순간 숲이 흐트러져. 그래서 나는 잠을 줄여.",
      "named": true
    },
    {
      "id": "gate_bone_porter",
      "seriesId": "demon_castle",
      "race": "undead",
      "rarity": "N",
      "name": "성문 해골 짐꾼",
      "title": "성문을 드나드는 모든 짐을 나르는 해골",
      "art": "cards/gate_bone_porter.webp",
      "lore": "성문을 드나드는 모든 짐을 나른다. 뼈만 남아서 무거운 걸 들면 갈비뼈가 부서지지만, 부서진 뼈는 다음 날 다시 붙어 있다. 그는 그 사실을 자랑스러워한다.",
      "quote": "이봐, 이 상자 좀 들어 줘. 내 갈비는 오늘 두 개 부러졌어.",
      "named": false
    },
    {
      "id": "soot_imp_sweeper",
      "seriesId": "demon_castle",
      "race": "demon",
      "rarity": "N",
      "name": "그을음 임프 청소부",
      "title": "성의 굴뚝과 화로를 훔치는 작은 악마",
      "art": "cards/soot_imp_sweeper.webp",
      "lore": "성의 굴뚝과 화로를 청소한다. 재를 다 쓸면 자기 몸에 붙은 그을음까지 털어 낸다. 그을음이 묻은 임프는 하급이고, 깨끗한 임프는 승진 후보라는 소문이 성 안에 돌고 있다.",
      "quote": "오늘은 덜 묻었어. 이러면 내일 승진할지도.",
      "named": false
    },
    {
      "id": "cave_bat_servant",
      "seriesId": "demon_castle",
      "race": "monster",
      "rarity": "N",
      "name": "동굴 박쥐 하인",
      "title": "손님의 이름을 소리로 기억하는 박쥐",
      "art": "cards/cave_bat_servant.webp",
      "lore": "성의 지하 동굴에서 손님의 이름을 받아 적는다. 박쥐라 글씨를 못 쓰지만, 이름을 소리로 기억해 그대로 흉내 낸다. 성주가 부르는 이름과 그가 흉내 내는 이름이 다르면 계약이 깨진다.",
      "quote": "삐이익. (방금 부르신 이름, 세 번째 글자가 달랐습니다.)",
      "named": false
    },
    {
      "id": "iron_cage_rat",
      "seriesId": "demon_castle",
      "race": "monster",
      "rarity": "N",
      "name": "철창 쥐",
      "title": "지하 감옥의 철창 사이를 오가는 쥐",
      "art": "cards/iron_cage_rat.webp",
      "lore": "지하 감옥의 철창 사이를 자유롭게 오간다. 갇힌 자에게 빵 부스러기를 물어다 주는 유일한 존재라, 죄수들은 그를 성 안에서 가장 높은 자라고 부른다.",
      "quote": "찍찍. (빵은 내가 먹고 부스러기는 너 줄게.)",
      "named": false
    },
    {
      "id": "candle_wax_ghoul",
      "seriesId": "demon_castle",
      "race": "undead",
      "rarity": "N",
      "name": "촛농 구울",
      "title": "성의 복도 촛불을 갈아 끼우는 구울",
      "art": "cards/candle_wax_ghoul.webp",
      "lore": "성의 복도 촛불을 갈아 끼운다. 촛농이 몸에 굳어 하얀 껍질이 되었고, 그 껍질째로 촛농을 녹여 다시 쓴다. 성의 불빛이 꺼지지 않는 이유는 그가 잠을 안 자서다.",
      "quote": "불이 꺼지면 성주가 화내. 나는 그게 제일 무서워.",
      "named": false
    },
    {
      "id": "rack_oil_apprentice",
      "seriesId": "demon_castle",
      "race": "demon",
      "rarity": "N",
      "name": "형틀 기름 치는 견습",
      "title": "형틀의 나사를 하루 세 번 기름치는 견습",
      "art": "cards/rack_oil_apprentice.webp",
      "lore": "형틀의 나사를 하루 세 번 기름친다. 한 번 걸러 소리를 들어 보고 덜컹거리면 나사를 다시 조인다. 그는 지금까지 형틀에 오른 적이 없어서, 이 일이 무서운 일인지 아직 모른다.",
      "quote": "삐걱거리면 안 돼. 조용해야 오래 쓰지.",
      "named": false
    },
    {
      "id": "grave_dirt_ghoul",
      "seriesId": "demon_castle",
      "race": "undead",
      "rarity": "N",
      "name": "무덤흙 구울",
      "title": "성 아래 묻힌 자들의 무덤을 관리하는 구울",
      "art": "cards/grave_dirt_ghoul.webp",
      "lore": "성 아래 묻힌 자들의 무덤을 관리한다. 흙을 덮고 비석을 세우는 일이 유일한 취미다. 자기 무덤은 아직 정하지 않았다고 말한다.",
      "quote": "내 묫자리는 나중에 정할 거야. 아직 심을 게 남았어.",
      "named": false
    },
    {
      "id": "blood_cellar_butler",
      "seriesId": "demon_castle",
      "race": "demon",
      "rarity": "C",
      "name": "피 와인 저장고 집사",
      "title": "지하 저장고의 피 와인을 관리하는 집사",
      "art": "cards/blood_cellar_butler.webp",
      "lore": "지하 저장고의 피 와인을 관리한다. 와인의 연도를 술술 외우지만 정작 맛은 못 본다. 한 모금만 마셔도 취해서 사흘을 자는 체질이기 때문이다.",
      "quote": "300년산입니다. 제가 마시면 3일 잠들지만, 냄새는 정확합니다.",
      "named": false
    },
    {
      "id": "chain_whip_overseer",
      "seriesId": "demon_castle",
      "race": "demon",
      "rarity": "C",
      "name": "사슬 채찍 감독관",
      "title": "소리로만 일을 재촉하는 감독관",
      "art": "cards/chain_whip_overseer.webp",
      "lore": "성의 하급 일꾼을 사슬로 몰고 다닌다. 채찍을 휘두르는 소리는 크지만 한 번도 맞은 자가 없다. 그는 소리만으로 일이 빨라진다면 그게 더 효율적이라고 굳게 믿는다.",
      "quote": "맞을 일은 없어. 소리만 크면 충분해.",
      "named": false
    },
    {
      "id": "crypt_moth_swarm",
      "seriesId": "demon_castle",
      "race": "monster",
      "rarity": "C",
      "name": "납골당 나방 떼",
      "title": "유골함을 덮은 천만 갉아먹는 나방 떼",
      "art": "cards/crypt_moth_swarm.webp",
      "lore": "납골당의 유골함을 덮은 천을 갉아먹는다. 유골은 건드리지 않는다. 성의 주인들은 그 습성 덕분에 유골을 지키는 파수꾼으로 나방 떼를 길들였다.",
      "quote": "스륵. (천은 먹어도 뼈는 안 먹어. 예의는 지켜.)",
      "named": false
    },
    {
      "id": "bone_glue_cook",
      "seriesId": "demon_castle",
      "race": "undead",
      "rarity": "C",
      "name": "뼈풀 요리사",
      "title": "뼈를 고아 성의 벽을 붙이는 요리사",
      "art": "cards/bone_glue_cook.webp",
      "lore": "뼈를 고아 만든 풀로 성의 벽을 붙인다. 이 풀로 붙인 벽은 천 년이 지나도 벌어지지 않는다. 성 안에서 유일하게 맛있는 냄새를 내는 존재라, 하급 임프들이 늘 부엌 근처를 배회한다.",
      "quote": "이 냄새에 속지 마. 이건 접착제야.",
      "named": false
    },
    {
      "id": "hell_hound_kennel_keeper",
      "seriesId": "demon_castle",
      "race": "monster",
      "rarity": "C",
      "name": "지옥견 사육사",
      "title": "주인을 인정받지 못한 지옥견 사육사",
      "art": "cards/hell_hound_kennel_keeper.webp",
      "lore": "지옥견 열 마리의 밥과 산책을 맡는다. 지옥견은 주인을 한 명만 인정하는데, 그를 인정하는 개는 아직 한 마리도 없다. 그래도 그는 매일 밥을 준다.",
      "quote": "오늘은 한 마리가 꼬리를 흔들었어. 아마 기분 탓이겠지.",
      "named": false
    },
    {
      "id": "tombstone_scribe",
      "seriesId": "demon_castle",
      "race": "undead",
      "rarity": "C",
      "name": "묘비 기록관",
      "title": "이름과 마지막 말을 비석에 새기는 기록관",
      "art": "cards/tombstone_scribe.webp",
      "lore": "성 아래 묻힌 자의 이름과 마지막 말을 비석에 새긴다. 마지막 말을 못 들은 자는 '말이 없었다'고 새긴다. 그 문장이 새겨진 비석이 성 아래에 스물세 개 있다.",
      "quote": "마지막 말을 남기지 마. 적을 게 늘어나니까.",
      "named": false
    },
    {
      "id": "abyss_forge_smith",
      "seriesId": "demon_castle",
      "race": "demon",
      "rarity": "UC",
      "name": "심연 용광로 대장장이",
      "title": "물로도 꺼지지 않는 불로 쇠를 벼리는 장인",
      "art": "cards/abyss_forge_smith.webp",
      "lore": "심연의 불로 쇠를 벼린다. 이 불은 물로도 꺼지지 않아서, 대장간 옆에는 마른 재만 수북하다. 그가 벼린 검은 주인을 두 번 배반한다고 한다. 첫 번째는 검이, 두 번째는 주인이.",
      "quote": "이 검은 두 번 배신해. 누가 먼저일지는 모르지만.",
      "named": false
    },
    {
      "id": "soul_lantern_keeper",
      "seriesId": "demon_castle",
      "race": "undead",
      "rarity": "UC",
      "name": "영혼 등불지기",
      "title": "계약으로 묶인 영혼을 등불에 담는 자",
      "art": "cards/soul_lantern_keeper.webp",
      "lore": "계약으로 묶인 영혼을 등불에 담아 성의 복도에 건다. 등불이 흔들리면 계약자가 죽었다는 뜻이고, 그때 그는 등불을 내려 지하에 묻는다. 성의 복도에는 지금 사백 개의 등불이 걸려 있다.",
      "quote": "흔들리는 놈은 내려 줘야 해. 불쌍하니까.",
      "named": false
    },
    {
      "id": "gargoyle_roof_watcher",
      "seriesId": "demon_castle",
      "race": "monster",
      "rarity": "UC",
      "name": "가고일 지붕 감시자",
      "title": "낮에는 돌, 밤에는 날개가 되는 감시자",
      "art": "cards/gargoyle_roof_watcher.webp",
      "lore": "성의 지붕에 앉아 하루 종일 아래를 내려다본다. 낮에는 돌이라 움직이지 않고, 밤에만 날개를 편다. 성주도 그가 무엇을 지켜보는지 끝내 묻지 않았다.",
      "quote": "낮에는 돌이야. 밤에 오면 내가 뭘 보는지 알게 될 거야.",
      "named": false
    },
    {
      "id": "blood_pact_notary",
      "seriesId": "demon_castle",
      "race": "demon",
      "rarity": "UC",
      "name": "혈계약 공증인",
      "title": "모든 계약서에 피로 서명을 받는 공증인",
      "art": "cards/blood_pact_notary.webp",
      "lore": "모든 계약서에 피로 서명을 받고 공증한다. 계약 조항을 한 글자도 고치지 않으며, 고치려는 자에게는 계약서를 찢어 돌려준다. 성의 주인이 바뀔 때마다 가장 먼저 불리는 자다.",
      "quote": "조항을 고치고 싶으면 계약을 새로 하세요. 이건 찢어 드리죠.",
      "named": false
    },
    {
      "id": "grave_wreath_weaver",
      "seriesId": "demon_castle",
      "race": "undead",
      "rarity": "UC",
      "name": "관 화환 엮는 자",
      "title": "죽은 자의 관에 올릴 화환을 엮는 자",
      "art": "cards/grave_wreath_weaver.webp",
      "lore": "죽은 자의 관에 올릴 화환을 엮는다. 꽃은 성의 정원에서만 따고, 가시는 반드시 남겨 둔다. 가시가 없는 화환은 죽은 자를 달래지 못한다고 믿기 때문이다.",
      "quote": "가시를 빼면 예의가 아니야.",
      "named": false
    },
    {
      "id": "cain",
      "seriesId": "demon_castle",
      "race": "demon",
      "rarity": "R",
      "name": "지옥불 검사 '카인'",
      "title": "검을 뽑으면 촛불이 꺼지는 지옥불 검사",
      "art": "cards/cain.webp",
      "lore": "지옥불로 벼린 검을 든 검사다. 검을 뽑으면 주변의 촛불이 전부 꺼지고, 검을 넣으면 다시 켜진다. 성에서 그와 겨루어 이긴 자는 아직 없으며, 그는 그 사실이 지루하다.",
      "quote": "검을 뽑으면 불이 꺼져. 미안, 내 검은 예의가 없어서.",
      "named": true
    },
    {
      "id": "morgana",
      "seriesId": "demon_castle",
      "race": "demon",
      "rarity": "R",
      "name": "핏빛 마법사 '모르가나'",
      "title": "피를 매개로 마법을 부리는 마법사",
      "art": "cards/morgana.webp",
      "lore": "피를 매개로 마법을 부린다. 작은 상처 하나로 성 하나를 태울 수 있지만, 그때마다 자신도 같은 만큼 잃는다. 그래서 그녀의 마법은 늘 마지막 한 번을 남겨 두고 멈춘다.",
      "quote": "이 정도면 충분해. 마지막 한 방울은 남겨 둬야 하니까.",
      "named": true
    },
    {
      "id": "gorgon",
      "seriesId": "demon_castle",
      "race": "demon",
      "rarity": "R",
      "name": "흑철 성문지기 '고르곤'",
      "title": "사백 년째 성문을 비우지 않은 흑철 거인",
      "art": "cards/gorgon.webp",
      "lore": "성문을 지키는 흑철 거인이다. 이름을 대는 자는 들여보내고, 대지 못하는 자는 문 앞에 세워 둔다. 그는 지난 사백 년 동안 한 번도 자리를 비우지 않았다.",
      "quote": "이름을 대. 이름이 없으면 문도 없어.",
      "named": true
    },
    {
      "id": "lilith",
      "seriesId": "demon_castle",
      "race": "demon",
      "rarity": "SR",
      "name": "몽마 귀족 '릴리스'",
      "title": "성의 귀족들이 꾸는 꿈을 사고파는 귀족",
      "art": "cards/lilith.webp",
      "lore": "성의 귀족들이 꾸는 꿈을 관리한다. 좋은 꿈은 값을 받고 팔고, 나쁜 꿈은 계약으로 사들인다. 그녀의 응접실에는 꿈을 담은 유리병이 벽 하나를 가득 채우고 있다.",
      "quote": "좋은 꿈 하나에 계약 하나. 나쁜 꿈은 두 개를 드립니다.",
      "named": true
    },
    {
      "id": "belial",
      "seriesId": "demon_castle",
      "race": "demon",
      "rarity": "SR",
      "name": "뼈날개 장군 '벨리알'",
      "title": "죽어도 다시 일어나는 군대를 이끄는 장군",
      "art": "cards/belial.webp",
      "lore": "뼈로 된 날개를 펼치면 성의 그림자가 계곡을 덮는다. 그의 군대는 죽어도 다시 일어나기 때문에 전투가 끝나는 법이 없다. 그는 그 사실을 승리라고 부르지 않는다.",
      "quote": "이긴 게 아니야. 아직 아무도 안 죽었을 뿐이지.",
      "named": true
    },
    {
      "id": "baal",
      "seriesId": "demon_castle",
      "race": "demon",
      "rarity": "EP",
      "name": "심연의 군주 '바알'",
      "title": "성의 뿌리를 내려다보는 심연의 군주",
      "art": "cards/baal.webp",
      "lore": "심연의 가장 깊은 곳에서 성의 뿌리를 내려다본다. 그가 손을 내밀면 성 전체가 한 번 숨을 쉬고, 그가 주먹을 쥐면 성의 불이 전부 꺼진다. 성주조차 그 앞에서는 무릎을 굽힌다.",
      "quote": "성이 서 있는 건 내가 허락했기 때문이야.",
      "named": true
    },
    {
      "id": "malganis",
      "seriesId": "demon_castle",
      "race": "demon",
      "rarity": "L",
      "name": "초대 마왕 '말가니스'",
      "title": "계약서 한 장으로 심연을 묶은 초대 마왕",
      "art": "cards/malganis.webp",
      "lore": "이 성을 세운 자다. 계약서 한 장으로 심연의 군주들을 묶었고, 그 계약은 아직도 유효하다. 그는 성의 가장 높은 탑에 살면서 아래를 내려다보지 않는다. 내려다보면 계약을 다시 써야 하기 때문이다.",
      "quote": "계약은 지켜. 내가 무서운 건 그거 하나뿐이야.",
      "named": true
    },
    {
      "id": "bell_ringer_acolyte",
      "seriesId": "celestial_sanctuary",
      "race": "human",
      "rarity": "N",
      "name": "종지기 수습 사제",
      "title": "숨을 세 번 고른 뒤 종을 치는 수습",
      "art": "cards/bell_ringer_acolyte.webp",
      "lore": "새벽과 정오와 해질녘에 종을 친다. 종을 한 번 잘못 치면 성역 전체의 시간이 어긋나서, 그는 종을 치기 전에 숨을 세 번 고른다. 아직 한 번도 틀린 적은 없다.",
      "quote": "숨 세 번, 그리고 한 번. 이 순서를 틀리면 안 돼.",
      "named": false
    },
    {
      "id": "cloud_sheep_herder",
      "seriesId": "celestial_sanctuary",
      "race": "celestial",
      "rarity": "N",
      "name": "구름양 목동",
      "title": "비가 오기 전날 등이 젖는 목동",
      "art": "cards/cloud_sheep_herder.webp",
      "lore": "성역 아래 구름에서 구름양을 기른다. 구름양은 비를 머금으면 무거워져서 목동이 업어 줘야 한다. 그래서 비가 오기 전날이면 그의 등이 가장 젖어 있다.",
      "quote": "이 녀석들, 비가 올 걸 알고 나한테 업히려고 해.",
      "named": false
    },
    {
      "id": "feather_sweeper",
      "seriesId": "celestial_sanctuary",
      "race": "human",
      "rarity": "N",
      "name": "깃털 쓸이꾼",
      "title": "떨어진 깃털을 하나도 남기지 않는 청소부",
      "art": "cards/feather_sweeper.webp",
      "lore": "성역의 대리석 바닥에 떨어진 깃털을 쓴다. 하루에 수백 개가 떨어지지만 하나도 남기지 않는다. 쓸어 담은 깃털은 성역의 서기관에게 가서 서류가 된다.",
      "quote": "이 깃털도 다 어딘가에 쓰여. 함부로 버리면 안 돼.",
      "named": false
    },
    {
      "id": "light_moth_chorister",
      "seriesId": "celestial_sanctuary",
      "race": "spirit",
      "rarity": "N",
      "name": "빛나방 성가대원",
      "title": "가장 작은 목소리로 화음을 지탱하는 성가대원",
      "art": "cards/light_moth_chorister.webp",
      "lore": "성가대에서 가장 작은 목소리를 낸다. 하지만 그 목소리가 빠지면 화음이 무너진다. 그는 자기가 중요한지 아직 모르고, 늘 맨 뒷줄에서 노래한다.",
      "quote": "제 소리는 안 들리죠? 그래도 빠지면 이상해진대요.",
      "named": false
    },
    {
      "id": "stair_mason",
      "seriesId": "celestial_sanctuary",
      "race": "human",
      "rarity": "N",
      "name": "천계 계단 석공",
      "title": "오르면 사라지는 계단을 매일 깎는 석공",
      "art": "cards/stair_mason.webp",
      "lore": "구름 위로 올라가는 계단을 깎는다. 계단은 한 번 오르면 한 칸씩 사라져서 매일 새로 깎아야 한다. 그는 이 일이 끝나지 않는다는 걸 알면서도 가장 정확한 각도로 깎는다.",
      "quote": "오르면 사라져. 그러니까 매일 새로 깎는 거야.",
      "named": false
    },
    {
      "id": "prayer_candle_maker",
      "seriesId": "celestial_sanctuary",
      "race": "human",
      "rarity": "N",
      "name": "기도초 만드는 사람",
      "title": "이름을 세 번 부르면 불이 붙는 초를 만드는 사람",
      "art": "cards/prayer_candle_maker.webp",
      "lore": "기도가 담긴 초를 만든다. 초를 만들 때 기도하는 이의 이름을 세 번 부르고, 그 세 번째 부름에 초가 스스로 불을 붙인다. 그는 아직 자기 이름으로 만든 초를 가져 본 적이 없다.",
      "quote": "기도가 들어간 초는 혼자서 불이 붙어. 신기하지?",
      "named": false
    },
    {
      "id": "mist_veil_spirit",
      "seriesId": "celestial_sanctuary",
      "race": "spirit",
      "rarity": "N",
      "name": "안개 장막 정령",
      "title": "아래 세상을 흐리게 가려 주는 정령",
      "art": "cards/mist_veil_spirit.webp",
      "lore": "성역의 낮은 층에 안개를 드리워 아래 세상이 너무 뚜렷이 보이지 않게 한다. 아래를 너무 오래 보면 성역 사람들이 그리워서 못 견디기 때문이다. 안개는 늘 저녁에 짙어진다.",
      "quote": "너무 자세히 보면 못 살아. 조금 흐리게 봐.",
      "named": false
    },
    {
      "id": "hymn_book_binder",
      "seriesId": "celestial_sanctuary",
      "race": "human",
      "rarity": "C",
      "name": "찬가 책 제본사",
      "title": "깃털 섬유로 책장을 꿰매는 제본사",
      "art": "cards/hymn_book_binder.webp",
      "lore": "찬가 책의 장정을 맡는다. 책장을 꿰매는 실은 성역의 깃털에서 뽑은 섬유로 만든다. 이 실로 꿰맨 책은 물에 빠져도 노래가 젖지 않는다.",
      "quote": "이 실은 깃털이야. 노래를 젖지 않게 붙잡아 주지.",
      "named": false
    },
    {
      "id": "holy_water_bearer",
      "seriesId": "celestial_sanctuary",
      "race": "human",
      "rarity": "C",
      "name": "성수 긷는 사제",
      "title": "해 뜨기 전 모든 제단을 도는 사제",
      "art": "cards/holy_water_bearer.webp",
      "lore": "성역의 샘에서 성수를 길어 각 제단에 나른다. 성수는 하루가 지나면 힘을 잃기 때문에 해가 뜨기 전에 모든 제단을 돌아야 한다. 그는 그 시간을 하루 중 가장 좋아한다.",
      "quote": "해 뜨기 전 성역은 조용해. 그때가 제일 좋아.",
      "named": false
    },
    {
      "id": "dawn_bell_herald",
      "seriesId": "celestial_sanctuary",
      "race": "celestial",
      "rarity": "C",
      "name": "새벽종 전령",
      "title": "백 년째 같은 문장을 전하는 전령",
      "art": "cards/dawn_bell_herald.webp",
      "lore": "새벽종이 울리면 구름 사이로 내려가 아래 세상에 아침을 알린다. 전하는 말은 한 문장뿐이다. 그 문장을 백 년째 같은 억양으로 말하고 있다.",
      "quote": "아침입니다. 오늘도 살아 계시니 다행입니다.",
      "named": false
    },
    {
      "id": "cloud_loom_weaver",
      "seriesId": "celestial_sanctuary",
      "race": "celestial",
      "rarity": "C",
      "name": "구름 베틀 직조공",
      "title": "구름을 실로 풀어 옷감을 짜는 직조공",
      "art": "cards/cloud_loom_weaver.webp",
      "lore": "구름을 실로 풀어 성역의 옷감을 짠다. 구름 옷감은 무게가 없고 빛을 반쯤 통과시킨다. 성역의 사제들이 입는 옷은 전부 그의 베틀에서 나온다.",
      "quote": "이 옷, 무게가 없어. 대신 빛은 반만 통과해.",
      "named": false
    },
    {
      "id": "candle_wisp_keeper",
      "seriesId": "celestial_sanctuary",
      "race": "spirit",
      "rarity": "C",
      "name": "촛불 정령지기",
      "title": "촛불의 흔들림으로 방 안의 일을 알아채는 정령",
      "art": "cards/candle_wisp_keeper.webp",
      "lore": "제단의 촛불이 꺼지지 않게 지킨다. 촛불이 흔들리면 그 방에 누가 들어왔다는 뜻이고, 촛불이 파랗게 타면 그 방에 슬픈 일이 있다는 뜻이다. 그는 그 두 가지를 구분해 기록한다.",
      "quote": "불이 파래지면 아무 말도 하지 마. 그냥 기다려.",
      "named": false
    },
    {
      "id": "wing_feather_fletcher",
      "seriesId": "celestial_sanctuary",
      "race": "celestial",
      "rarity": "C",
      "name": "날개 깃 화살 만드는 자",
      "title": "자기 날개 깃으로 화살을 만드는 천족",
      "art": "cards/wing_feather_fletcher.webp",
      "lore": "자기 날개에서 깃을 뽑아 화살을 만든다. 뽑은 자리는 사흘이면 다시 자란다. 화살은 성역의 수호병에게만 주고, 누구에게 주었는지 장부에 적어 둔다.",
      "quote": "이 깃은 다시 자라. 화살은 다시 자라지 않으니까 잘 써.",
      "named": false
    },
    {
      "id": "choir_conductor",
      "seriesId": "celestial_sanctuary",
      "race": "human",
      "rarity": "UC",
      "name": "성가대 지휘자",
      "title": "손바닥 각도 1도로 화음을 잡는 지휘자",
      "art": "cards/choir_conductor.webp",
      "lore": "성역 성가대의 지휘를 맡는다. 지휘봉 대신 손바닥을 쓰는데, 손바닥의 각도가 1도만 틀어져도 화음이 흐트러진다. 그는 지휘가 끝나면 손이 저려서 한 시간을 쉰다.",
      "quote": "손 각도가 1도 틀어지면 화음이 무너져. 1도야.",
      "named": false
    },
    {
      "id": "halo_polisher",
      "seriesId": "celestial_sanctuary",
      "race": "celestial",
      "rarity": "UC",
      "name": "후광 연마공",
      "title": "천사의 후광을 닦는 연마공",
      "art": "cards/halo_polisher.webp",
      "lore": "천사들의 후광을 닦는다. 후광은 닦지 않으면 흐려지고, 너무 세게 닦으면 갈라진다. 그의 작업대에는 갈라진 후광 조각이 유리그릇에 담겨 있다.",
      "quote": "세게 닦으면 갈라져. 이 그릇에 조각이 스물일곱 개야.",
      "named": false
    },
    {
      "id": "storm_glass_reader",
      "seriesId": "celestial_sanctuary",
      "race": "celestial",
      "rarity": "UC",
      "name": "폭풍 유리 점성술사",
      "title": "유리에 비치는 무늬로 내일을 읽는 점성술사",
      "art": "cards/storm_glass_reader.webp",
      "lore": "폭풍이 몰려올 때 유리에 비치는 무늬로 내일을 읽는다. 무늬는 매번 다르고, 해석도 매번 다르다. 그래도 성역 사람들은 그의 해석을 믿는다. 빗나간 적이 한 번도 없기 때문이다.",
      "quote": "유리에 비가 먼저 와. 내일 비가 올 거야.",
      "named": false
    },
    {
      "id": "reliquary_keeper",
      "seriesId": "celestial_sanctuary",
      "race": "human",
      "rarity": "UC",
      "name": "성유물 보관관",
      "title": "유물의 이름보다 온도를 먼저 외운 보관관",
      "art": "cards/reliquary_keeper.webp",
      "lore": "성역의 성유물을 보관한다. 유물마다 온도와 습도가 달라서 방마다 다르게 관리한다. 그는 유물의 이름보다 유물이 필요한 온도를 먼저 외웠다.",
      "quote": "이건 17도, 저건 4도. 이름은 나중에 외웠어.",
      "named": false
    },
    {
      "id": "lightwell_tender",
      "seriesId": "celestial_sanctuary",
      "race": "spirit",
      "rarity": "UC",
      "name": "빛샘 가꾸는 정령",
      "title": "빛이 흐려지면 밤새 곁을 지키는 정령",
      "art": "cards/lightwell_tender.webp",
      "lore": "성역 한가운데의 빛샘을 가꾼다. 빛샘은 물 대신 빛이 솟아서, 그 물을 마시면 상처가 아문다. 그는 빛샘이 흐려지면 밤새 곁에 앉아 빛을 불어 넣는다.",
      "quote": "빛이 흐려졌어. 오늘 밤은 내가 여기 있을게.",
      "named": false
    },
    {
      "id": "gabrion",
      "seriesId": "celestial_sanctuary",
      "race": "celestial",
      "rarity": "R",
      "name": "성기사단장 '가브리온'",
      "title": "읽지 못하는 문장을 지켜라는 뜻으로 믿는 단장",
      "art": "cards/gabrion.webp",
      "lore": "성기사단을 이끄는 단장이다. 갑옷에 새겨진 문장은 성역이 세워지기 전부터 내려온 것인데, 아무도 그 뜻을 읽지 못한다. 그는 그 문장이 '지켜라'라는 뜻이라고 믿는다.",
      "quote": "이 문장은 읽을 수 없어. 하지만 지켜라는 뜻이야.",
      "named": true
    },
    {
      "id": "claire",
      "seriesId": "celestial_sanctuary",
      "race": "human",
      "rarity": "R",
      "name": "새벽의 성녀 '클레어'",
      "title": "가장 낮은 계단에서 기도하는 성녀",
      "art": "cards/claire.webp",
      "lore": "새벽마다 성역의 가장 낮은 계단에서 기도한다. 그녀가 기도하는 동안 성역의 종은 저절로 울리고, 아래 세상에는 잠깐 햇빛이 든다. 그 햇빛을 본 사람은 하루를 견딘다고 한다.",
      "quote": "제 기도는 대단한 게 아니에요. 그냥 오늘도 버티라고 하는 거예요.",
      "named": true
    },
    {
      "id": "mikaela",
      "seriesId": "celestial_sanctuary",
      "race": "celestial",
      "rarity": "R",
      "name": "하늘창 수호자 '미카엘라'",
      "title": "문을 열기 전 반드시 한 번 묻는 수호자",
      "art": "cards/mikaela.webp",
      "lore": "성역의 문을 지키는 하늘창을 든 수호자다. 창끝은 구름을 꿰뚫어 아래 세상까지 닿는다. 문을 두드리는 자가 있으면 창을 내리기 전에 반드시 한 번 묻는다. '무엇을 지키러 왔는가'.",
      "quote": "문을 열기 전에 물을 게 하나 있어. 무엇을 지키러 왔나?",
      "named": true
    },
    {
      "id": "seraphina",
      "seriesId": "celestial_sanctuary",
      "race": "celestial",
      "rarity": "SR",
      "name": "치유의 대천사 '세라피나'",
      "title": "하루에 세 명만 치료하는 대천사",
      "art": "cards/seraphina.webp",
      "lore": "여섯 개의 날개로 상처를 덮으면 상처가 아문다. 대신 그 상처의 아픔이 잠시 그녀에게 옮겨 온다. 그래서 그녀는 하루에 세 명만 치료한다.",
      "quote": "세 명까지예요. 그 이상은 제가 버티지 못해요.",
      "named": true
    },
    {
      "id": "uriel",
      "seriesId": "celestial_sanctuary",
      "race": "celestial",
      "rarity": "SR",
      "name": "천둥의 날개 '우리엘'",
      "title": "아이들을 위해 작게 치는 법을 배운 천둥",
      "art": "cards/uriel.webp",
      "lore": "날개를 한 번 치면 천둥이 울린다. 그 천둥은 성역의 적을 쫓는 소리이기도 하고, 잠든 이를 깨우는 소리이기도 하다. 그는 천둥이 무서운 아이들에게 일부러 작게 치는 법을 배웠다.",
      "quote": "작게 칠 줄도 알아. 무서워하는 애들이 있거든.",
      "named": true
    },
    {
      "id": "raziel",
      "seriesId": "celestial_sanctuary",
      "race": "celestial",
      "rarity": "EP",
      "name": "심판의 천사 '라지엘'",
      "title": "영혼의 무게를 재는 천사",
      "art": "cards/raziel.webp",
      "lore": "성역에 들어오려는 영혼의 무게를 잰다. 저울은 거짓말을 하지 않고, 그는 저울의 결과를 바꾸지 않는다. 다만 저울이 기울 때마다 그는 아주 작게 한숨을 쉰다.",
      "quote": "저울은 못 속여. 나도 못 속여. 그래서 내가 여기 있어.",
      "named": true
    },
    {
      "id": "aurelion",
      "seriesId": "celestial_sanctuary",
      "race": "celestial",
      "rarity": "L",
      "name": "빛의 대천사장 '아우렐리온'",
      "title": "성역의 모든 빛을 한 몸에 모은 대천사장",
      "art": "cards/aurelion.webp",
      "lore": "성역의 모든 빛을 한 몸에 모은 대천사장이다. 그가 날개를 펼치면 구름이 걷히고 아래 세상이 전부 보인다. 그는 그 광경을 하루에 한 번만 본다. 더 보면 아래 세상을 사랑하게 되기 때문이다.",
      "quote": "한 번만 봐. 두 번 보면 내려가고 싶어져.",
      "named": true
    },
    {
      "id": "rift_scrap_picker",
      "seriesId": "twisted_rift",
      "race": "otherworld",
      "rarity": "N",
      "name": "균열 고철 줍는 자",
      "title": "틈에서 떨어지는 낯선 합금을 줍는 자",
      "art": "cards/rift_scrap_picker.webp",
      "lore": "틈에서 떨어지는 고철을 주워 모은다. 이쪽 세계에 없는 합금이라 두드리면 이상한 소리가 난다. 그는 그 소리를 모아 악기를 만들고 있다.",
      "quote": "이 소리 들어 봐. 이쪽 세계 쇠는 이렇게 안 울려.",
      "named": false
    },
    {
      "id": "mirror_shard_crawler",
      "seriesId": "twisted_rift",
      "race": "otherworld",
      "rarity": "N",
      "name": "거울 조각 기는 것",
      "title": "조각마다 다른 얼굴을 가진 것을 찾는 존재",
      "art": "cards/mirror_shard_crawler.webp",
      "lore": "깨진 거울 조각 사이를 기어다니며 자기 모습을 찾는다. 조각마다 얼굴이 조금씩 달라서, 어느 것이 진짜인지 아직 정하지 못했다. 그래서 지금도 계속 기어다닌다.",
      "quote": "이 얼굴이 내 거야? 저 얼굴은? …아직 모르겠어.",
      "named": false
    },
    {
      "id": "gear_wraith",
      "seriesId": "twisted_rift",
      "race": "construct",
      "rarity": "N",
      "name": "톱니 망령",
      "title": "저쪽 세계의 시간을 세는 톱니 망령",
      "art": "cards/gear_wraith.webp",
      "lore": "부서진 시계탑의 톱니가 뭉쳐 태어났다. 몸속에서 초침 소리가 나는데, 그 소리는 이쪽 세계의 시간이 아니라 저쪽 세계의 시간을 센다. 그래서 그와 대화하면 시간이 이상하게 흐른다.",
      "quote": "째각. (네 시간은 3분 흘렀는데 내 시간은 사흘 흘렀어.)",
      "named": false
    },
    {
      "id": "void_ink_copier",
      "seriesId": "twisted_rift",
      "race": "otherworld",
      "rarity": "C",
      "name": "공허 잉크 필경사",
      "title": "읽는 사람에 따라 내용이 달라지는 문서를 쓰는 필경사",
      "art": "cards/void_ink_copier.webp",
      "lore": "틈 너머에서 들려오는 말을 받아 적는다. 잉크는 공허에서 짜낸 검은 액체라 종이에 닿으면 글자가 사라졌다 나타난다. 그가 적은 문서는 읽는 사람에 따라 내용이 달라진다.",
      "quote": "읽지 마. 읽으면 네가 쓴 게 돼.",
      "named": false
    },
    {
      "id": "hollow_armor_sentry",
      "seriesId": "twisted_rift",
      "race": "construct",
      "rarity": "C",
      "name": "텅빈 갑옷 파수병",
      "title": "안이 비어 있는데도 문을 지키는 갑옷",
      "art": "cards/hollow_armor_sentry.webp",
      "lore": "안이 텅 빈 갑옷이 스스로 서서 길을 지킨다. 누가 입었는지는 아무도 모르고, 갑옷 자체도 기억하지 못한다. 그런데도 문을 지키는 일은 정확히 해낸다.",
      "quote": "안에 아무도 없어. 그래도 이 문은 못 지나가.",
      "named": false
    },
    {
      "id": "static_imp",
      "seriesId": "twisted_rift",
      "race": "demon",
      "rarity": "C",
      "name": "정전기 임프",
      "title": "만지는 것이 인사인 정전기 임프",
      "art": "cards/static_imp.webp",
      "lore": "틈 근처에만 있으면 몸에 정전기가 차서 머리카락이 곤두선다. 사람을 만지면 찌릿한데, 그게 유일한 인사법이다. 악의는 없지만 성가신 건 사실이다.",
      "quote": "찌릿. (인사야. 진짜야.)",
      "named": false
    },
    {
      "id": "rift_compass_maker",
      "seriesId": "twisted_rift",
      "race": "construct",
      "rarity": "UC",
      "name": "균열 나침반 장인",
      "title": "북쪽 대신 균열을 가리키는 나침반을 만드는 장인",
      "art": "cards/rift_compass_maker.webp",
      "lore": "틈의 방향을 가리키는 나침반을 만든다. 보통 나침반은 북쪽을 가리키지만, 이 나침반은 늘 가장 가까운 균열을 가리킨다. 그가 만든 나침반 중 세 개는 아직 돌아오지 않았다.",
      "quote": "이 바늘은 북쪽을 몰라. 대신 네가 어디로 새는지 알아.",
      "named": false
    },
    {
      "id": "shadow_tailor",
      "seriesId": "twisted_rift",
      "race": "otherworld",
      "rarity": "UC",
      "name": "그림자 재단사",
      "title": "그림자를 잘라 옷을 짓는 재단사",
      "art": "cards/shadow_tailor.webp",
      "lore": "그림자를 잘라 옷을 짓는다. 그림자를 잃은 사람은 잠을 못 자서, 그의 가게에는 잠 못 드는 손님이 줄을 선다. 값을 치르면 그림자를 다시 꿰매 준다. 대신 다른 사람의 그림자 한 조각이 붙는다.",
      "quote": "그림자 한 조각이면 되팔 수 있어. 대신 누구 건지는 몰라.",
      "named": false
    },
    {
      "id": "eclipse_herald",
      "seriesId": "twisted_rift",
      "race": "demon",
      "rarity": "UC",
      "name": "일식 전령",
      "title": "해가 가려질 때만 나타나는 전령",
      "art": "cards/eclipse_herald.webp",
      "lore": "일식이 일어날 때만 모습을 드러내는 전령이다. 해가 가려지는 동안 세상에 한 문장을 전하고, 해가 돌아오면 사라진다. 그 문장을 들은 사람은 아무도 없지만, 모두 들었다고 말한다.",
      "quote": "해가 가려질 때만 말해. 그때는 아무도 안 듣거든.",
      "named": false
    },
    {
      "id": "zerath",
      "seriesId": "twisted_rift",
      "race": "otherworld",
      "rarity": "R",
      "name": "차원 사냥꾼 '제라스'",
      "title": "차원마다 다른 무기를 쓰는 사냥꾼",
      "art": "cards/zerath.webp",
      "lore": "틈으로 넘어온 짐승을 쫓아 여러 차원을 건넌다. 이쪽 세계의 활은 저쪽에서 쓸 수 없어서, 차원마다 다른 무기를 쓴다. 그의 등에는 지금까지 쓴 무기 일곱 자루가 매달려 있다.",
      "quote": "이 차원에서는 이 활. 저 차원에서는 저 창. 외우기 힘들어.",
      "named": true
    },
    {
      "id": "kajik",
      "seriesId": "twisted_rift",
      "race": "otherworld",
      "rarity": "R",
      "name": "공허의 추적자 '카직'",
      "title": "공기가 비어 있는 모양으로 흔적을 쫓는 추적자",
      "art": "cards/kajik.webp",
      "lore": "공허에서 길을 잃은 자의 흔적을 쫓는다. 흔적은 냄새도 발자국도 아니라, 공기가 비어 있는 모양이다. 그는 그 모양을 읽고 사흘 전에 사라진 사람을 찾아낸 적이 있다.",
      "quote": "여기 누가 지나갔어. 공기가 비어 있어.",
      "named": true
    },
    {
      "id": "vorg",
      "seriesId": "twisted_rift",
      "race": "construct",
      "rarity": "SR",
      "name": "공허의 서기관 '보르그'",
      "title": "깨지면 기록도 함께 사라지는 유리판 서기관",
      "art": "cards/vorg.webp",
      "lore": "차원의 기록을 보관하는 기계 서기관이다. 기록은 종이가 아니라 유리판에 새기는데, 판이 깨지면 기록도 함께 사라진다. 그래서 그는 판을 옮길 때마다 두 손으로 감싼다.",
      "quote": "깨지면 기록도 죽어. 이 판은 내가 지켜.",
      "named": true
    },
    {
      "id": "niala",
      "seriesId": "twisted_rift",
      "race": "otherworld",
      "rarity": "SR",
      "name": "거울면의 환술사 '니알라'",
      "title": "거울 속 인물이 스스로 말하게 하는 환술사",
      "art": "cards/niala.webp",
      "lore": "거울면에 다른 사람의 모습을 비춘다. 그 모습은 흉내가 아니라 잠깐 진짜가 되어서, 거울 속 인물이 스스로 말을 하기도 한다. 그녀는 그 말을 듣고 웃거나 울곤 한다.",
      "quote": "거울 속 그 사람이 지금 말했어. 나는 그냥 비춰 줬을 뿐이야.",
      "named": true
    },
    {
      "id": "azathoth",
      "seriesId": "twisted_rift",
      "race": "otherworld",
      "rarity": "EP",
      "name": "균열의 감시자 '아자토스'",
      "title": "틈 너머에서 이쪽 세계를 들여다보는 감시자",
      "art": "cards/azathoth.webp",
      "lore": "틈의 반대편에서 이쪽 세계를 들여다본다. 그가 눈을 깜박일 때마다 틈의 크기가 달라지고, 틈의 크기가 달라질 때마다 이쪽 세계의 규칙이 조금씩 어긋난다. 그는 그 사실을 즐기지 않는다. 그저 오래 보았을 뿐이다.",
      "quote": "오래 보면 네가 보여. 오래 보면 나도 보여.",
      "named": true
    },
    {
      "id": "cthula",
      "seriesId": "twisted_rift",
      "race": "otherworld",
      "rarity": "L",
      "name": "심연 너머의 주시자 '크툴라'",
      "title": "틈 너머 가장 깊은 곳에 잠든 주시자",
      "art": "cards/cthula.webp",
      "lore": "틈 너머 가장 깊은 곳에 잠들어 있다. 잠결에 이름을 부르면 이쪽 세계의 바다가 한 번 출렁이고, 그 이름을 들은 사람은 사흘 동안 같은 꿈을 꾼다. 그 꿈에서 깨어난 사람은 아무것도 기억하지 못한다.",
      "quote": "이름을 부르지 마. 나는 아직 자고 싶어.",
      "named": true
    },
    {
      "id": "gold_leaf_polisher",
      "seriesId": "golden_pantheon",
      "race": "celestial",
      "rarity": "N",
      "name": "금잎 닦는 자",
      "title": "신전 기둥의 금잎을 하루 한 장씩 닦는 자",
      "art": "cards/gold_leaf_polisher.webp",
      "lore": "신전 기둥의 금잎을 하루 한 장씩 닦는다. 금잎은 닦을수록 얇아져서 백 년에 한 장씩 새로 붙인다. 그는 지금까지 붙인 금잎의 수를 정확히 기억한다.",
      "quote": "이 잎은 닦을수록 얇아져. 백 년에 한 장이 한계야.",
      "named": false
    },
    {
      "id": "incense_keeper",
      "seriesId": "golden_pantheon",
      "race": "spirit",
      "rarity": "N",
      "name": "향로지기 정령",
      "title": "향 연기가 신의 이름에 닿게 하는 정령",
      "art": "cards/incense_keeper.webp",
      "lore": "신전의 향로가 꺼지지 않게 지킨다. 향 연기가 기둥을 타고 올라가 신의 이름에 닿으면 신이 잠깐 대답한다. 그 대답은 대개 한숨 소리다.",
      "quote": "향이 끊기면 신도 끊겨. 그러니까 계속 피워야 해.",
      "named": false
    },
    {
      "id": "offering_basket_bearer",
      "seriesId": "golden_pantheon",
      "race": "god",
      "rarity": "N",
      "name": "제물 바구니를 드는 신",
      "title": "자기 제단이 아직 없는 하급 신",
      "art": "cards/offering_basket_bearer.webp",
      "lore": "다른 신들의 제물 바구니를 대신 든다. 자기 제단은 아직 없어서, 바구니만 들고 하루 종일 신전을 돈다. 그는 자기가 신인지 심부름꾼인지 가끔 헷갈린다.",
      "quote": "내 제단은 아직 없어. 그래도 이 바구니는 내가 들어.",
      "named": false
    },
    {
      "id": "hymn_organist",
      "seriesId": "golden_pantheon",
      "race": "celestial",
      "rarity": "C",
      "name": "찬가 오르간 연주자",
      "title": "마지막 한 음을 남겨 두는 오르간 연주자",
      "art": "cards/hymn_organist.webp",
      "lore": "신전의 거대한 오르간을 연주한다. 오르간 소리는 구름을 밀어내고 별을 잠깐 흔든다. 그는 연주가 끝나면 반드시 한 음을 남겨 두고 손을 뗀다.",
      "quote": "마지막 한 음은 남겨 둬. 그래야 신이 다음을 기다려.",
      "named": false
    },
    {
      "id": "libation_pourer",
      "seriesId": "golden_pantheon",
      "race": "god",
      "rarity": "C",
      "name": "전주 따르는 신",
      "title": "자기 잔은 늘 비어 있는 신",
      "art": "cards/libation_pourer.webp",
      "lore": "제단마다 술을 한 잔씩 따른다. 자기 잔은 늘 비어 있는데, 남의 잔을 채우는 일이 자신의 제물이라고 말한다. 신들 사이에서는 그를 '빈잔의 신'이라고 부른다.",
      "quote": "내 잔은 비어 있어도 돼. 남의 잔이 차면 그걸로.",
      "named": false
    },
    {
      "id": "star_chart_copier",
      "seriesId": "golden_pantheon",
      "race": "spirit",
      "rarity": "C",
      "name": "별자리 도표 필사 정령",
      "title": "매일 밤 달라지는 별자리를 옮겨 적는 정령",
      "art": "cards/star_chart_copier.webp",
      "lore": "신전 천장의 별자리를 종이에 옮겨 적는다. 별은 매일 조금씩 움직여서 어제의 도표는 오늘 쓸 수 없다. 그는 매일 밤 같은 일을 반복하면서도 도표마다 다른 표정을 짓는다.",
      "quote": "어제 별은 오늘 없어. 그러니까 매일 그려야 해.",
      "named": false
    },
    {
      "id": "oracle_attendant",
      "seriesId": "golden_pantheon",
      "race": "celestial",
      "rarity": "UC",
      "name": "신탁 시종",
      "title": "이름을 적지 않은 자는 들여보내지 않는 시종",
      "art": "cards/oracle_attendant.webp",
      "lore": "신탁의 입구를 지키며 묻는 이의 이름을 받아 적는다. 이름을 적지 않은 자는 들여보내지 않는다. 신탁은 이름을 가진 자에게만 대답하기 때문이다.",
      "quote": "이름을 적어. 이름 없는 질문은 신도 못 들어.",
      "named": false
    },
    {
      "id": "thunder_drum_keeper",
      "seriesId": "golden_pantheon",
      "race": "god",
      "rarity": "UC",
      "name": "천둥북 지키는 신",
      "title": "북채를 들 때마다 손이 떨리는 신",
      "art": "cards/thunder_drum_keeper.webp",
      "lore": "신전의 천둥북을 관리한다. 북을 한 번 치면 세상에 비가 내리고, 두 번 치면 강이 범람한다. 그래서 그는 북채를 들 때마다 손이 떨린다.",
      "quote": "한 번이면 비, 두 번이면 홍수야. 나는 한 번만 치고 싶어.",
      "named": false
    },
    {
      "id": "dawn_gate_keeper",
      "seriesId": "golden_pantheon",
      "race": "spirit",
      "rarity": "UC",
      "name": "새벽문 지기 정령",
      "title": "사백 년 동안 새벽문을 놓치지 않은 정령",
      "art": "cards/dawn_gate_keeper.webp",
      "lore": "신전의 새벽문을 연다. 문은 해가 뜨는 순간에만 열리고, 그 순간을 놓치면 하루를 기다려야 한다. 그는 사백 년 동안 한 번도 놓친 적이 없다.",
      "quote": "해가 뜨는 그 순간에만 열려. 지금, 문을 열게.",
      "named": false
    },
    {
      "id": "cassandra",
      "seriesId": "golden_pantheon",
      "race": "celestial",
      "rarity": "R",
      "name": "신탁의 사제 '카산드라'",
      "title": "신의 말을 세 문장으로 나눠 전하는 사제",
      "art": "cards/cassandra.webp",
      "lore": "신탁의 말을 사람의 말로 번역한다. 신의 말은 너무 커서 그대로 들으면 정신이 무너지기 때문에, 그녀는 한 문장을 세 문장으로 나눠 전한다. 나눌 때마다 뜻이 조금씩 달라진다.",
      "quote": "신의 말을 그대로 들으면 못 버텨. 그래서 세 번에 나눠 말해.",
      "named": true
    },
    {
      "id": "leonas",
      "seriesId": "golden_pantheon",
      "race": "god",
      "rarity": "R",
      "name": "황금 방패 기사 '레오나스'",
      "title": "모든 이름이 빛나면 부서지는 방패를 든 기사",
      "art": "cards/leonas.webp",
      "lore": "황금 방패로 신전의 문을 막는다. 방패에는 신들의 이름이 새겨져 있고, 그 이름이 전부 빛나면 방패는 한 번 부서진다. 그는 아직 모든 이름을 빛나게 한 적이 없다.",
      "quote": "이 방패가 다 빛나면 부서져. 그래서 다 빛나게 하지 않아.",
      "named": true
    },
    {
      "id": "solaris",
      "seriesId": "golden_pantheon",
      "race": "celestial",
      "rarity": "SR",
      "name": "태양의 전령 '솔라리스'",
      "title": "하루의 빛을 받아 오는 태양의 전령",
      "art": "cards/solaris.webp",
      "lore": "해가 뜨기 전 신전의 지붕에 올라 하루의 빛을 받아 온다. 그가 받아 온 빛은 신전의 등불이 되고, 등불은 세상의 모든 아침이 된다. 그는 한 번도 아침을 놓친 적이 없다.",
      "quote": "오늘 아침도 받아 왔어. 이 빛이면 하루는 충분해.",
      "named": true
    },
    {
      "id": "moira",
      "seriesId": "golden_pantheon",
      "race": "god",
      "rarity": "EP",
      "name": "운명의 여신 '모이라'",
      "title": "끊은 실의 자국을 지우지 않는 여신",
      "art": "cards/moira.webp",
      "lore": "모든 이의 운명을 실로 엮는다. 실은 끊을 수도 있고 이을 수도 있지만, 끊은 실은 다시 이어도 자국이 남는다. 그녀의 방에는 자국이 남은 실뭉치가 벽 하나를 가득 채우고 있다.",
      "quote": "끊은 실은 이어도 자국이 남아. 그래서 함부로 안 끊어.",
      "named": true
    },
    {
      "id": "astra",
      "seriesId": "golden_pantheon",
      "race": "god",
      "rarity": "L",
      "name": "별빛의 주신 '아스트라'",
      "title": "이름이 불리면 별을 켜는 주신",
      "art": "cards/astra.webp",
      "lore": "신전의 가장 높은 탑에서 별을 하나씩 켠다. 별은 누군가의 이름을 부르면 켜지고, 그 이름이 잊히면 꺼진다. 그는 지금까지 켠 별의 수를 세지 않는다. 세면 잊힌 별이 너무 많아지기 때문이다.",
      "quote": "별은 이름이 있어야 켜져. 네 이름도 그중 하나야.",
      "named": true
    },
    {
      "id": "archaon",
      "seriesId": "golden_pantheon",
      "race": "god",
      "rarity": "M",
      "name": "태초의 창조신 '아르카온'",
      "title": "신전이 세워지기 전부터 있던 창조신",
      "art": "cards/archaon.webp",
      "lore": "신전이 세워지기 전에 이미 있었고, 신들이 태어나기 전에 이름을 가졌다. 황금 신전은 그의 손바닥 위에 얹힌 작은 등불일 뿐이다. 그는 아직 한 번도 자신의 이름을 소리 내어 부르지 않았다.",
      "quote": "이 신전은 내가 만든 게 아니야. 다만 내 손 위에 있어.",
      "named": true
    }
  ]
};
});
