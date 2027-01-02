# 🦴 리틀 포켓 판타지 v1.3.1 — 뼈 강아지 일러스트 교체 (해부학 고증 · 귀 없는 두개골)

v1.3.0 위에 몬스터 **「흔들리는 뼈 강아지」(`m_bone_dog`)** 일러스트 한 장만 교체한 패치입니다.
v1.3.0의 나머지 일러스트 89장 · 게임 로직 · 데이터 · 사운드 · 연출은 그대로 유지합니다.

## 다운로드
- **APK**: `little-pocket-fantasy-v1.3.1.apk` (Android 7.0(API 24) 이상, 디버그 키 서명 — v1.3.0 위에 덮어쓰기 업데이트 가능)
- 인터넷 권한 없음 · 진행 상황은 기기 안 localStorage 에만 저장 · 진동(VIBRATE)은 햅틱 전용

## 🦴 바뀐 점 — 뼈 강아지(`m_bone_dog`) 일러스트
- 포유류의 귀는 연골로 된 외이 구조라 뼈만 남은 해골에는 **귓바퀴가 없어야 한다**는 해부학 고증을 반영해, **귀 없는 두개골** 일러스트로 교체했습니다.
- 원본: `little-pocket-fantasy-art-v13/raw/m_bone_dog.png` (사용자 승인 원본 `downloads/m_bone_dog_no_ears.png`, 864×1152)
- 앱 에셋: `app/src/main/assets/art/m_bone_dog.webp` — 480×720 WebP q84 (가운데 2:3 크롭 · LANCZOS, v1.3.0 변환 규격과 동일)
- 교체 전 v1.3.0 원본은 `little-pocket-fantasy-art-v13/backup/m_bone_dog_v1.3.0.png` 에 보관

## ℹ️ 버전 · 검증
- `versionCode 5` · `versionName 1.3.1` · 태그 `v1.3.1`
- 일러스트: 총 90장 그대로 (배경 12 · 직종 30 · 몬스터 47 + 상자 기믹 1) — 교체 1장 외 89장 동일 해시
- 테스트: `engine` · `ui` · `v11` · `v12` · `v13` 전부 통과 · `lintDebug` 오류 0 · Robolectric `testDebugUnitTest` 통과
