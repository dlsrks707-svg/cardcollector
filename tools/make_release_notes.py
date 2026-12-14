#!/usr/bin/env python3
"""RELEASE_NOTES_v1.1.0.md 를 cards.json 에서 만들어 씁니다(카드 표 자동 생성)."""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(ROOT, "app/src/main/assets/data/cards.json"), encoding="utf-8"))
RACE = {k: v["name"] for k, v in D["races"].items()}
ORDER = {"N": 0, "C": 1, "UC": 2, "R": 3, "SR": 4, "EP": 5, "L": 6, "M": 7}
SERIES = [
    ("spirit_tree", "정령의 고대 신목"),
    ("demon_castle", "심연의 마왕성"),
    ("celestial_sanctuary", "천공의 성역"),
    ("twisted_rift", "뒤틀린 차원의 틈"),
    ("golden_pantheon", "신들의 황금 신전"),
]

HEAD = """# v1.1.0 — 신규 5개 시리즈 105종·자동 해금과 신화(M) 첫 등장

시리즈 3개를 더 이어 붙이고, 조건을 채우면 저절로 열리는 히든 시리즈 2개를 넣었습니다.
카드 **107종 → 212종**, 종족 **7종 → 12종**, 그리고 기다리던 **신화(M)** 등급이 처음으로 등장합니다.

## 새 시리즈 요약

| 시리즈 | 티어 | 종수 | 등급 구성 | 종족 | 특성 | 해금 |
| --- | --- | --- | --- | --- | --- | --- |
| 정령의 고대 신목 `spirit_tree` | 5 | 25 | N7 C6 UC5 R3 SR2 EP1 L1 | 정령·엘프·수인 | 고대 신목의 숨결 (0.006 pt/s) | 미친박사의 연구실 50% → ✦4,500 |
| 심연의 마왕성 `demon_castle` | 6 | 25 | N7 C6 UC5 R3 SR2 EP1 L1 | 마족·언데드·몬스터 | 마왕성의 권능 (0.008 pt/s) | 정령의 고대 신목 50% → ✦5,500 |
| 천공의 성역 `celestial_sanctuary` | 7 | 25 | N7 C6 UC5 R3 SR2 EP1 L1 | 천족·인간·정령 | 성역의 축복 (0.010 pt/s) | 심연의 마왕성 50% → ✦7,000 |
| 뒤틀린 차원의 틈 `twisted_rift` | 8 | 15 | N3 C3 UC3 R2 SR2 EP1 L1 | 이계의 존재·피조물·마족 | 차원의 균열파 (0.012 pt/s) | **자동** — 루드비히 + 변이된 다리 여섯 키메라 + 랜턴 에일린 3장 동시 보유 |
| 신들의 황금 신전 `golden_pantheon` | 9 | 15 | N3 C3 UC3 R2 SR1 EP1 L1 **M1** | 신·천족·정령 | 황금 신전의 영광 (0.015 pt/s) | **자동** — 마스터(시리즈 100%) 3개 달성 |

- 마스터 칭호: 고대 신목의 수호자 · 심연의 정복자 · 천공의 대수호자 · 차원의 틈을 걷는 자 · 만신전의 대제사장
- 콘택트 시트: `art/spirit_tree_contact_sheet.jpg`, `art/demon_castle_contact_sheet.jpg`, `art/celestial_sanctuary_contact_sheet.jpg`, `art/twisted_rift_contact_sheet.jpg`, `art/golden_pantheon_contact_sheet.jpg`

## 새 종족 5종

| 종족 | 그룹 | 특성 | 동작 |
| --- | --- | --- | --- |
| 정령 `spirit` | 영적·인공 존재 | 마일리지 환급 0.10 %p | 마일리지를 쓸 때 일부(상한 50%)가 되돌아온다 |
| 마족 `demon` | 초월·혼돈 존재 | 기본 포인트 배율 0.05 %p | 기본 적립량에 배율로 곱해진다 |
| 천족 `celestial` | 초월·신성 존재 | 고등급 확률 보정 0.04 %p | 에픽 이상 가중치가 올라간다 |
| 이계의 존재 `otherworld` | 초월·혼돈 존재 | 차원의 대박 보너스 0.05 %p | 약탈자 카드 없이도 대박이 터지고, 확률·보너스가 함께 오른다 |
| 신 `god` | 초월·신성 존재 | 신의 가호 0.03 %p | 적립 전체에 곱해지고 오프라인 효율에도 절반만큼 붙는다 |

12종족 모두 로어·특성 1개를 갖췄고, 홈 특성 목록·업그레이드·도감에 그대로 표시됩니다.

## 자동 해금(`autoUnlock`)

마일리지로 사는 팩이 아니라, 조건을 채우면 그 순간 열리는 팩입니다.

- `{"type":"cards","cardIds":[...]}` — 지정 카드를 동시에 보유
- `{"type":"masters","count":3}` — 마스터(시리즈 100% 완성) 개수

동작:
- 팩 개봉 · 10팩 연속 · 일일 무료 팩 · 암시장 구매 · 튜토리얼 팩 결과에 `newlyUnlockedSeries`로 실려 **마일리지 차감 없이** `unlockedSeries`에 들어갑니다. 앱을 다시 열 때(`loadState`)도 확인합니다.
- `unlockSeries()`는 자동 해금 팩을 `reason:'auto'`로 거절합니다(✦를 받지 않습니다).
- 상점 `미확인 카드팩`: 구매 버튼 대신 **`조건 달성 시 자동 해금` 배지 + 현재 달성도**(`2/3장 수집`, `마스터 1/3개`) + 진행 바.
- 도감 자물쇠는 `🔓 ???`로 구분되고, 누르면 조건·달성도·비용(자동, ✦0)과 **남은 카드 수**가 나옵니다(카드 이름은 해금 전까지 숨김).
- 열리는 순간 골드 토스트로 알립니다.
- 신화(M)는 황금 신전에만 있고, M이 없는 팩은 기존처럼 M을 빼고 확률을 재정규화합니다.

## 카드 105종

"""

TAIL = """
## 함께 바뀐 것

- `app/build.gradle`: `versionCode 8`, `versionName '1.1.0'` / `app.js` `APP_VERSION = '1.1.0'` / `index.html` 배지 v1.1.0
- `config.json` `jackpot`에 `otherworldChancePerPoint`(0.00005) · `otherworldBonusPerPoint`(0.02) 추가
- 일러스트 105장 생성(480×720 WebP quality 76) — 신규 105장 약 5.58MB, 전체 212장 약 10.07MB
- 도구: `tools/add_new_series.py`(데이터 주입) · `tools/gen_{spirit_tree,demon_castle,celestial_sanctuary,twisted_rift,golden_pantheon}.sh`(일러스트) · `tools/make_new_series_art.py`(WebP·콘택트 시트)
- 테스트: 엔진 86 · 화면 31 · 장기 플레이 1 · Robolectric 8 통과. 카드 212장·일러스트 상한 12.0MB·특성 줄 수(12줄 / 시리즈 해금 시 13줄)로 기대값 갱신
- 자동 해금·신화 M·정령/신/이계 특성 테스트 추가

## 검증

{violation}

## 알려진 점

- `말가니스`(초대 마왕)·`아르카온`(태초의 창조신)은 기존 게임 캐릭터와 이름이 겹칠 수 있습니다. 바꾸려면 `tools/add_new_series.py`의 이름 한 곳만 고쳐 다시 주입하면 됩니다.
"""


def tables():
    out = []
    for sid, name in SERIES:
        cs = [c for c in D["cards"] if c["seriesId"] == sid]
        cs.sort(key=lambda c: (ORDER[c["rarity"]], c["id"]))
        out.append("### %s (%d종)\n" % (name, len(cs)))
        out.append("| # | 카드 | 종족 | 등급 |")
        out.append("| --- | --- | --- | --- |")
        for i, c in enumerate(cs, 1):
            out.append("| %d | %s | %s | %s |" % (i, c["name"], RACE[c["race"]], c["rarity"]))
        out.append("")
    return "\n".join(out)


if __name__ == "__main__":
    verify = os.environ.get("VERIFY", "(빌드 후 기입)")
    text = HEAD + tables() + TAIL.replace("{violation}", verify)
    with open(os.path.join(ROOT, "RELEASE_NOTES_v1.1.0.md"), "w", encoding="utf-8") as f:
        f.write(text)
    print("written", len(text))
