# v1.1.1 — 시리즈 티어별 카드팩 비용 차등화 (A안)

팩 값이 모든 시리즈에서 똑같이 `◈ 100` 이던 것을, **티어가 높은 시리즈일수록 1팩이 비싸지도록** 바꿨습니다.
티어 0은 그대로 `◈ 100`, 티어 9는 `◈ 150,000` 입니다. 카드·확률·해금 조건은 v1.1.0과 같습니다.

## 1팩 기본 가격 (A안)

| 티어 | 시리즈 | 1팩(5장) | 10팩(50장, 묶음 5% 할인) |
| --- | --- | --- | --- |
| 0 | 시작의 선술집 `tavern_of_beginnings` | ◈ 100 | ◈ 950 |
| 1 | 산골마을 `mountain_village` | ◈ 250 | ◈ 2,375 |
| 2 | 어두운 깊은 숲 `dark_forest` | ◈ 600 | ◈ 5,700 |
| 3 | 으스스한 공동묘지 `spooky_graveyard` | ◈ 1,500 | ◈ 14,250 |
| 4 | 시끌벅적 미친박사의 연구실 `mad_lab` | ◈ 3,500 | ◈ 33,250 |
| 5 | 정령의 고대 신목 `spirit_tree` | ◈ 8,000 | ◈ 76,000 |
| 6 | 심연의 마왕성 `demon_castle` | ◈ 18,000 | ◈ 171,000 |
| 7 | 천공의 성역 `celestial_sanctuary` | ◈ 40,000 | ◈ 380,000 |
| 8 | 뒤틀린 차원의 틈 `twisted_rift` | ◈ 80,000 | ◈ 760,000 |
| 9 | 신들의 황금 신전 `golden_pantheon` | ◈ 150,000 | ◈ 1,425,000 |

표의 10팩 가격은 카드 할인이 하나도 없을 때 값입니다. 실제 화면에서는 아래 할인이 그 위에 곱해집니다.

## 할인은 그대로

- 10팩 연속 묶음 할인 **5%**
- 황금 인장 `seal` 업그레이드 **최대 20%**
- 드워프 종족 `비용 할인` (`costDiscount`, 상한 50%)

세 가지가 모두 겹치면 티어 9의 1팩은 `150,000 × 0.8 × 0.95 = 114,000` 처럼 계산됩니다(드워프 카드가 없을 때).

## 데이터와 엔진

- `app/src/main/assets/data/cards.json` — 각 `series` 항목에 `packCostPoints` 추가
- `app/src/main/assets/js/data.js` — `python3 tools/build_data.py` 로 재생성
- `engine.js`
  - `packPrice(state, multi, seriesId)` — `seriesId` 가 있으면 그 시리즈의 `packCostPoints` 를 기본가로 사용, 없거나 값이 비어 있으면 `config.json` 의 `economy.packCostPoints`(100)로 폴백
  - `seriesPackCost(seriesId)` — 시리즈 1팩 기본가 조회 (새로 추가)
  - `canAffordPack(state, multi, seriesId)` — 시리즈 가격으로 판정
  - `openPack()` — `packPrice(state, multi, sid)` 로 그 시리즈 가격만큼 차감
- `app.js`
  - `renderPacks()` 가 고른 시리즈의 1팩·10팩 가격을 표시하고, 그 가격 기준으로 개봉 버튼 활성화
  - `APP_VERSION = '1.1.1'`, `index.html` 버전 배지 `v1.1.1`
- `app/build.gradle` — `versionCode 9`, `versionName '1.1.1'`
- `tools/build_data.py` — 모든 시리즈에 양의 정수 `packCostPoints` 가 있는지, 티어가 높은 시리즈가 더 싸지 않은지 검사 후 어긋나면 빌드 중단

## 테스트

| 검증 | 결과 |
| --- | --- |
| `tests/engine.test.js` | **90 통과** (신규 4건: 티어별 기본가·모르는 시리즈 폴백 / 티어 9 팩 차감·포인트 부족 `need` / 산골마을 10팩 가격·차감 / 드워프·인장 할인은 시리즈 기본가에 곱) |
| `tests/ui.test.js` | **32 통과** (신규 1건: 책갈피로 시리즈를 바꾸면 가격 태그 `100/950 → 250/2,375 → 600/5,700` 과 10팩 버튼 잠금이 함께 바뀌고, 실제 개봉도 600 차감) |
| `tests/play.test.js` | **1 통과** (4,830장 뽑기 + 10개 시리즈 각각 1팩 가격·1포인트 부족 거절·차감·10팩 가격 검증) |
| Robolectric `MainActivityLaunchTest` | **8 통과** (버전 1.1.1 / 9 반영) |
| `lintDebug` | 오류 0건 (경고 1건: WebViewApiAvailability) |
| `assembleDebug` | 성공 |

## 빌드 결과

- APK: `apk/cardcollector.apk` (동일 파일 `apk/tavern-card-game.apk`)
- 크기: 11,960,738 bytes
- SHA-256: `df20560440da4237e8aeec952f23f1d3ec5cd1a89025979c2ad14c0bccc2c2e5`
- `aapt2 dump badging`: `com.dlsrks707.taverncard`, versionCode **9**, versionName **1.1.1**, minSdk 24, targetSdk 34
- `apksigner verify`: v2 서명 검증 통과 (debug key)

## 참고

- 디버그 키 서명입니다. 개인 설치에는 문제없고, 플레이 스토어 업로드에는 릴리스 키스토어로 다시 서명해야 합니다.
- 기존 저장본(localStorage `tavern.save.v1`)은 그대로 이어집니다. 팩 가격만 새 값으로 계산됩니다.
- 새 시리즈를 추가할 때 `packCostPoints` 를 빠뜨리면 100으로 열리니 `build_data.py` 검사를 통과하는지 확인하세요.
