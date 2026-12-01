# 차서혁 — 한남동, 21:47

제타 스토리챗 〈차서혁〉의 '그의 갤럭시' 인터랙티브 웹페이지.
정적 파일만으로 동작하며(GitHub Pages / 어떤 정적 호스팅에도 그대로), 외부 CDN·폰트·스크립트 의존성이 없다.

## 구성

```
index.html                잠금화면 · 홈 · 앱 6종 · 통화 화면
style.css                 One UI 7 스타일 (모바일 풀스크린 / 데스크톱 중앙 프레임)
app.js                    화면 전환, 카카오톡 답장 엔진, 캘린더, 통화 연출
assets/profile.png        차서혁 프로필 (로컬 사본 — 외부 링크 없음)
assets/wallpaper-night.jpg 잠금화면·홈 배경 (10-30 제작한 폰 배경화면, 9:19.5 크롭)
assets/photo-day.jpg      갤러리 두 번째 사진
standalone/chaseohyeok-galaxy.html  이미지·CSS·JS를 모두 내장한 단일 파일 (오프라인/파일 전송용)
test/shot.py              Playwright 화면 검증 스크립트
test/build_standalone.py  단일 파일 빌드 스크립트
```

## 화면

| 화면 | 동작 |
|---|---|
| 잠금화면 | 위로 밀기 / 지문 아이콘 탭으로 해제. 알림 4건은 탭하면 해당 앱으로 이동 |
| 홈 | 위젯(남은 날 D-23, 비밀 메모) · 앱 6개 · 독 |
| 카카오톡 | 방 4개(여진 · 박 실장 · 어머니 · 태성 임원진). **여진 방은 입력창에서 메시지를 보내면 답장이 온다** (이혼·반지·사랑·어디·누구·미안·밥·전화·잘자·ㅋㅋ 등 키워드 + 기본 답장) |
| 비밀 메모 | 6편. 카드를 누르면 종이 질감 본문 |
| 일정 | 2026년 12월. 날짜 탭 → 일정 목록. 24일 계약 만료 |
| 전화 | 수신 카드 → 받기/거절. 받으면 통화 중에 대사가 순차로 표시, 거절하면 카카오톡으로 후속 메시지 |
| 갤러리 | 몰래 찍은 사진 2장, 전체화면 보기 |
| 설정 | 기기·잠금·배터리 정보 |

## 배포

**라이브 주소: https://hongsamman.github.io/chaseouhyeok-galaxy/**
저장소: https://github.com/hongsamman/chaseouhyeok-galaxy (public, `main`, Pages: branch `main` / root)

GitHub Pages 기준:

```bash
cd work/chaseohyeok-galaxy
./deploy.sh                      # 기본값 hongsamman/chaseouhyeok-galaxy
# 저장소 이름을 바꾸려면: REPO=계정/저장소 ./deploy.sh
```

`deploy.sh`는 커밋 → 푸시 → Pages 활성화(`main` 브랜치 `/`)까지 시도한다.
Pages API 권한이 없으면 저장소 Settings → Pages에서 Source를
`Deploy from a branch` / `main` / `/ (root)`로 한 번 지정하면 된다.
푸시 후 1~2분 안에 자동으로 다시 빌드된다.

## 수정할 때

- 대화·메모·일정·통화 대사는 모두 `app.js` 상단의 데이터 배열(`CHATS`, `NOTES`, `EVENTS`, `CALLS`, `LINES`)에 있다.
- 답장 문구는 `WIFE_RULES`(키워드별)와 `WIFE_DEFAULT`(기본)에서 고친다.
- 수정 후 `python3 test/build_standalone.py`를 실행하면 단일 파일이 다시 만들어진다.

## 캐논 주의

- 숨겨진 과거는 작품 공개 규칙상 100턴 이전에 언급하지 않는다. 이 페이지의 모든 문구는
  현재 시점(3년 계약, 쇼윈도 부부) 안에서만 쓴다. 새 문구를 추가할 때도 같은 기준을 지킨다.
- 차서혁: 37세 · 187cm · 90kg · 태성그룹 전무 · 한남동 펜트하우스 · 3년 쇼윈도 계약결혼.
