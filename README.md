# 🍺 시작의 선술집 (Tavern Card Collector)

중세 선술집을 무대로 **방치·수집**만으로 성장하는 안드로이드 카드 게임입니다.
전투·덱 편성·패배가 없고, 팩을 열어 도감을 채우는 것 자체가 보상입니다.

- 기획서: `downloads/중세선술집_카드수집게임_기획서_v1.3.md` (v1.3 확정 사양 기준)
- 패키지: `com.dlsrks707.taverncard` · versionCode 2 / versionName 1.0.1
- SDK: compileSdk 34 / minSdk 24 / targetSdk 34 · 권한 없음(완전 오프라인)
- APK: `apk/cardcollector.apk` (동일 파일: `apk/tavern-card-game.apk`)

## 1. 첫 번째 시리즈 — 시작의 선술집 (7종)

서양 카툰풍(굵은 외곽선 + 셀 셰이딩) 일러스트를 `images` 명령으로 직접 생성해 WebP로 최적화했습니다.

| # | 카드 | 종족 | 등급 | 한 줄 대사 |
| --- | --- | --- | --- | --- |
| 1 | 톰 · 선술집의 주인 (마스코트) | 인간 | L | "한 잔 하지. 모험은 그다음이야." |
| 2 | 속임수 도박꾼 | 인간 | R | "이 패가 질 리 없지. …뭐, 내가 이길 거란 말은 아니고." |
| 3 | 술꾼 도끼전사 | 드워프 | UC | "한 잔 더! 도끼는 아직 안 뽑았잖아." |
| 4 | 허세 모험가 | 인간 | C | "저 용? 내가 잡았지. …조금 작은 용이었어." |
| 5 | 소매치기 | 몬스터(고블린) | N | "주머니가 가벼워 보이시네요. 제가 도와드릴까요?" |
| 6 | 투덜거리는 궁수 | 엘프 | SR | "표적은 맞혔어. 기분은 안 맞았지만." |
| 7 | 견습 마법사 | 인간 | EP | "주문 한 줄만 더 외우면… 그다음엔 이름을 지어 주시겠어요?" |

- APK 탑재 일러스트: `app/src/main/assets/cards/*.webp` (640×960, 총 444KB)
- 원본 PNG(1024×1536)와 생성 프롬프트: `art/raw/`(저장소 제외), `tools/art-prompts.md`
- v1.0.1에서 `무명 마법사`를 **`견습 마법사`** 로 바꿨습니다(일러스트 `mage.webp` 그대로, 로어·대사 재작성). 기획서 v1.3의 카드 명명 규칙은 아래 3장 끝에 정리되어 있습니다.

## 2. 구현된 기능 (기획서 v1.3)

- **튜토리얼**: 첫 실행 시 톰이 확정 5장 팩을 건네고, 뽑기 → 도감 → 방치 포인트 → 상점/업그레이드를 4단계(30초 내외)로 안내한 뒤 자유 플레이. 건너뛰기 가능.
- **하단 4탭**: 카드팩 · 도감 · 업그레이드 · 상점. 홈(선술집 탁자)은 상단 제목을 누르면 돌아옵니다.
- **홈**: 촛불·나무 탁자·양피지 분위기, 초당 포인트 적립, 오프라인 보상 정산/수령, 대표 카드 1~3장 진열, 종족 특성 현황, 금장 인장.
- **카드팩**: 1팩(5장) / 10팩 연속(50장, 에픽 이상 보너스 + 행운의 촛불 영향), 에픽 이상 강조 연출(건너뛰기), 일일 무료 팩, 수집 업적 게시판(6종, 완성 업적은 금장).
- **도감**: 시리즈 책갈피 + 미확인 팩 자물쇠/힌트, 미보유 실루엣(???), 카드 상세(확대 일러스트·성급·종족 로어·카드 로어·한 줄 대사·누적 획득·특성 기여·진열 버튼), 수집률/마스터 보너스 미리보기.
- **업그레이드**: 카드 성급 ★1~★5(★3 광택, ★5 금박·홀로그램), 공용 업그레이드 5종(선술집 호객·주인의 금고·행운의 촛불·상인의 저울·황금 인장).
- **상점**: 미확인 카드팩 해금(조건·마일리지), 암시장 3~4칸(자동 갱신 + 하루 1회 무료 수동, 이후 마일리지 최대 5회), 상인의 비법 3종.
- **마스터 보너스**: 시리즈 100% 완성 시 ① 종족 특성 영구 ×2.0 ② 대백과 누적 +10% ③ 칭호·금장. 데이터 확장으로 100%가 깨져도 회수되지 않습니다.
- **확률표**: N 45 / C 28 / UC 15 / R 7 / SR 3.2 / EP 1.3 / L 0.45 / M 0.05 (합 100.00).

## 3. 데이터 확장 방법

카드·시리즈·확률·업그레이드는 JSON만 고치면 됩니다. 코드 수정은 필요 없습니다.

1. `app/src/main/assets/data/cards.json`
   - `cards`에 카드 추가(`seriesId`, `race`, `rarity`, `art`, `lore`, `quote`, `named`)
   - `series`에 시리즈 추가(`id`, `name`, `tier`, `master`, 스타트 팩이면 `startPack: true`)
   - `futureSeries`의 해금 조건은 `unlock.series` + `rate`
2. `app/src/main/assets/data/config.json` — 등급 확률표·경제 수치·업그레이드·업적·암시장 규칙·카드 명명 규칙(`naming`)
3. `python3 tools/build_data.py` — JSON을 앱이 읽는 `assets/js/data.js`로 묶음
4. 테스트: `node tests/engine.test.js` (data.js와 JSON 원본 일치도 검사)

시리즈에 카드가 추가되면 도감·상점·해금·암시장·마스터 보너스가 자동으로 따라갑니다.
(현재 `futureSeries`의 다음 팩들은 카드 데이터가 아직 없어 "카드 준비 중"으로 표시됩니다.)

### 네임드 카드 명명 규칙 (기획서 v1.3 채택)

- **스타트 팩(시작의 선술집)을 제외한** 카드에서 **고유 이름을 가진 네임드 카드는 등급이 Rare(R) 이상**입니다.
- **N·C·UC 인물 카드에는 고유 이름을 주지 않고 일반 호칭·직함만** 씁니다(예: 병사, 견습 마법사).
- 일반 인물 카드의 구체 목록은 사용자가 추후 별도로 지정합니다.
- 데이터 표기: `cards.json`의 `series.startPack`, 각 카드의 `named`(고유 이름 여부)와 `config.json`의 `naming`(기준 등급·직함 등급)으로 표현합니다.
- 검증: `python3 tools/build_data.py`가 규칙 위반 시 빌드를 중단하고, `node tests/engine.test.js`가 같은 규칙을 확인합니다. 스타트 팩의 마스코트 '톰'(인간·L)은 고유 이름을 가진 예외 카드입니다.

## 4. 폴더 구조

```
tavern-card-game/
├─ app/
│  ├─ build.gradle                  # SDK/버전/테스트 설정
│  └─ src/
│     ├─ main/
│     │  ├─ AndroidManifest.xml     # 권한 없음, configChanges 회전 유지
│     │  ├─ java/.../MainActivity.kt # WebViewAssetLoader + file:// 폴백 + 오류 화면
│     │  ├─ res/values/themes.xml   # API 27 전용 속성 없음
│     │  └─ assets/
│     │     ├─ index.html
│     │     ├─ css/style.css
│     │     ├─ js/{data,engine,app}.js
│     │     ├─ data/{cards,config}.json  # 원본 데이터
│     │     └─ cards/*.webp          # 카드 일러스트 7장
│     └─ test/java/.../MainActivityLaunchTest.kt
├─ tests/{engine,ui,play}.test.js
├─ tools/{build_data.py, art-prompts.md}
├─ art/                              # 원본 PNG(로컬), 콘택트 시트
├─ apk/cardcollector.apk
└─ ci/build-apk.yml                  # GitHub App workflows 권한이 없어 .github/ 밖에 보관
```

## 5. 빌드와 검증

```bash
export JAVA_HOME=/workspace/.build/jdk-17.0.21.1+2
export GRADLE_USER_HOME=/workspace/.build/gradle-home
./gradlew --offline lintDebug testDebugUnitTest assembleDebug
```

| 검증 | 결과 |
| --- | --- |
| 게임 로직 단위 테스트 (`tests/engine.test.js`) | 53 통과 (명명 규칙 검증 2건 포함) |
| 화면(jsdom) 테스트 (`tests/ui.test.js`) | 18 통과 |
| 장기 플레이 시뮬레이션 (`tests/play.test.js`) | 1 통과 (4,650장 뽑기) |
| Robolectric (API 24/34, 화면·캐시·권한·assets·버전) | 8 통과 |
| `lintDebug` | 오류 0건 (경고 1건: WebViewApiAvailability 제안) |
| `assembleDebug` | 성공 |
| `aapt2 dump badging` | package/버전(2 / 1.0.1)/minSdk/targetSdk 확인 |
| `apksigner verify` | v2 서명 검증 통과 (debug key) |

APK: 1,734,923 bytes · SHA-256 `49a4b9622f5b5c9a9fe798ee86b184a6e30db0cdb1c21b7657cf34b4635caf99`

## 6. 알려진 제약

- 디버그 키로 서명된 APK입니다. 개인 설치에는 문제없지만 플레이 스토어 업로드에는 릴리스 키스토어로 다시 서명해야 합니다.
- 실기기 설치·플레이 확인은 아직 하지 않았습니다(작업 환경에 안드로이드 기기 없음). 화면은 jsdom + Robolectric으로 구조·동작을 검증했습니다.
- 카드 일러스트는 AI 생성 이미지입니다. 상업 배포 시 스타일 참고 대상(팬티 & 스타킹)의 권리 관계를 별도로 검토하세요.
