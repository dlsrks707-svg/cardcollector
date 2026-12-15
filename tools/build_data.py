#!/usr/bin/env python3
"""data/*.json 을 앱이 바로 읽는 js/data.js 로 묶습니다.

카드·시리즈·확률 데이터를 고칠 때는 JSON 만 고치고 이 스크립트를 다시 돌리면 됩니다.
    python3 tools/build_data.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT, "app", "src", "main", "assets", "data")
OUT = os.path.join(ROOT, "app", "src", "main", "assets", "js", "data.js")


def read(name):
    with open(os.path.join(DATA_DIR, name), encoding="utf-8") as f:
        return json.load(f)


def validate_naming(config, cards_data):
    """네임드 카드 명명 규칙을 검사합니다.

    - 카드 이름이 고유 이름인 네임드 카드(named=true)는 R 이상이어야 합니다.
    - N·C·UC 인물 카드에는 고유 이름을 주지 않고 일반 호칭·직함만 씁니다.
    - 스타트 팩(series.startPack=true)은 예외입니다. (마스코트 '톰'은 L 네임드 카드)
    """
    naming = config.get("naming")
    if not naming:
        raise SystemExit("config.json 에 naming 규칙이 없습니다.")
    order = {r["id"]: r["order"] for r in config["rarities"]}
    min_order = order[naming["namedMinRarity"]]
    no_name = set(naming["noNameRarities"])
    start_packs = {s["id"] for s in cards_data["series"] if s.get("startPack")}
    for card in cards_data["cards"]:
        named = bool(card.get("named"))
        in_start_pack = card.get("seriesId") in start_packs
        # 네임드 → R 이상 규칙은 스타트 팩만 예외다.
        if named and not in_start_pack and order[card["rarity"]] < min_order:
            raise SystemExit(f"명명 규칙 위반: {card['id']} 는 네임드 카드인데 등급이 {card['rarity']} 입니다(R 이상 필요).")
        # N·C·UC 카드에는 고유 이름을 줄 수 없다(예외 없음).
        if card["rarity"] in no_name and named:
            raise SystemExit(f"명명 규칙 위반: {card['id']} 는 {card['rarity']} 카드라 고유 이름을 쓸 수 없습니다.")
        if not named and card["rarity"] not in no_name and not in_start_pack:
            print(f"참고: {card['id']} 는 {card['rarity']} 카드이며 직함형 이름입니다. R 이상 네임드 카드만 고유 이름을 씁니다.")


def validate_pack_costs(cards_data):
    """시리즈별 카드팩 비용을 검사합니다.

    - 모든 시리즈는 1팩 가격 `packCostPoints`(양의 정수)를 가져야 합니다.
    - 티어가 높은 시리즈일수록 1팩 가격이 비싸야 합니다(같은 값은 허용).
    """
    series = cards_data["series"]
    for s in series:
        cost = s.get("packCostPoints")
        if not isinstance(cost, int) or isinstance(cost, bool) or cost <= 0:
            raise SystemExit(f"팩 비용 오류: {s['id']} 시리즈에 양의 정수 packCostPoints 가 없습니다.")
    ordered = sorted(series, key=lambda s: s["tier"])
    for prev, cur in zip(ordered, ordered[1:]):
        if cur["packCostPoints"] < prev["packCostPoints"]:
            raise SystemExit(
                f"팩 비용 오류: 티어 {cur['tier']} {cur['id']}({cur['packCostPoints']}) 가 "
                f"티어 {prev['tier']} {prev['id']}({prev['packCostPoints']}) 보다 싸면 안 됩니다."
            )


def validate_progression(config):
    """업적·일일 의뢰가 엔진이 판정할 수 있는 형태인지 검사합니다.

    - 업적 id 는 고유하고, type 은 engine.js 의 achievementProgress 가 아는 값이어야 합니다.
    - 업적 보상은 포인트나 마일리지 중 하나 이상을 줘야 합니다.
    - 일일 의뢰는 3종이고, type 은 engine.js 의 bumpQuest 가 세는 값이어야 합니다.
    """
    achievement_types = {
        "packsOpened", "multiPacks", "seriesRate", "seriesComplete", "raceCollected",
        "uniqueCards", "rarityCollected",
    }
    quest_types = {"packsOpened", "handwork", "market"}

    achievements = config.get("achievements") or []
    seen = set()
    if len(achievements) != 18:
        raise SystemExit(f"업적은 18종이어야 합니다(기존 6 + 신규 12). 현재 {len(achievements)}종")
    for a in achievements:
        aid = a.get("id")
        if not aid or aid in seen:
            raise SystemExit(f"업적 id 가 비었거나 중복입니다: {aid}")
        seen.add(aid)
        if a.get("type") not in achievement_types:
            raise SystemExit(f"업적 {aid} 의 type '{a.get('type')}' 을 engine.js 가 판정하지 못합니다.")
        if not isinstance(a.get("target"), (int, float)) or isinstance(a.get("target"), bool) or a["target"] <= 0:
            raise SystemExit(f"업적 {aid} 의 target 이 양수가 아닙니다.")
        if a.get("type") == "rarityCollected" and not a.get("rarity"):
            raise SystemExit(f"업적 {aid} 는 rarityCollected 인데 rarity 가 없습니다.")
        reward = a.get("reward") or {}
        if not reward.get("points") and not reward.get("mileage"):
            raise SystemExit(f"업적 {aid} 에 보상(points·mileage)이 없습니다.")

    quests = config.get("dailyQuests") or []
    if len(quests) != 3:
        raise SystemExit(f"일일 의뢰는 3종이어야 합니다. 현재 {len(quests)}종")
    qids = set()
    for q in quests:
        qid = q.get("id")
        if not qid or qid in qids:
            raise SystemExit(f"일일 의뢰 id 가 비었거나 중복입니다: {qid}")
        qids.add(qid)
        if q.get("type") not in quest_types:
            raise SystemExit(f"일일 의뢰 {qid} 의 type '{q.get('type')}' 을 engine.js 가 세지 못합니다.")
        if not isinstance(q.get("target"), int) or q["target"] <= 0:
            raise SystemExit(f"일일 의뢰 {qid} 의 target 이 양의 정수가 아닙니다.")
        reward = q.get("reward") or {}
        if not reward.get("points") and not reward.get("mileage"):
            raise SystemExit(f"일일 의뢰 {qid} 에 보상이 없습니다.")


def main():
    config = read("config.json")
    cards_data = read("cards.json")
    validate_naming(config, cards_data)
    validate_pack_costs(cards_data)
    validate_progression(config)
    payload = {
        "config": config,
        "races": cards_data["races"],
        "series": cards_data["series"],
        "futureSeries": cards_data["futureSeries"],
        "cards": cards_data["cards"],
    }
    body = json.dumps(payload, ensure_ascii=False, indent=2)
    src = (
        "/* 자동 생성 파일입니다. 고치지 마세요.\n"
        " * 원본: app/src/main/assets/data/config.json, cards.json\n"
        " * 생성: python3 tools/build_data.py\n"
        " */\n"
        "(function (root, factory) {\n"
        "  if (typeof module === 'object' && module.exports) module.exports = factory();\n"
        "  else root.TAVERN_DATA = factory();\n"
        "})(typeof self !== 'undefined' ? self : this, function () {\n"
        "  return " + body + ";\n"
        "});\n"
    )
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(src)
    print("wrote", OUT, os.path.getsize(OUT), "bytes")


if __name__ == "__main__":
    main()
