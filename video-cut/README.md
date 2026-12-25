# 🎬 영상 컷편집 & 워터마크 · @hyunjinvoice

핸드폰(안드로이드 갤럭시 · 아이패드) 브라우저에서 바로 열어 쓰는 웹 영상 편집기입니다.
앱 설치·로그인·서버 업로드가 필요 없고, 영상은 전부 **내 브라우저 안에서만** 처리됩니다.

- 주소: **https://hyunjinvoice.github.io/skz-house/video-cut/** (공개 배포 위치: `hyunjinvoice/skz-house` 저장소의 `video-cut/` 폴더)
- 소스: 정적 HTML/CSS/JS + 로컬 번들 1개(`js/mediabunny.min.mjs`, MPL-2.0) — 외부 CDN 없음

## 기능

1. **영상 불러오기** — 갤러리에서 MP4 · MOV · WebM 선택 (`<input type="file" accept="video/*">`)
2. **구간 지정 & 컷편집**
   - 재생/일시정지, 탐색 바, `−1초` `−0.1초` `+0.1초` `+1초` 미세 이동
   - `⏱️ 지금 → 시작`, `⏱️ 지금 → 끝`으로 터치만으로 구간 지정
   - `➕ 구간 추가`로 여러 구간을 모으고, 구간별 `▶` 미리보기 · `▲`/`▼` 순서 · `🗑` 삭제
   - 구간을 따로 추가하지 않아도 현재 시작~끝 범위 그대로 저장 가능
3. **워터마크**
   - 내장 프리셋 3종: 화이트 / 화이트+그림자 / 블랙 (`@hyunjinvoice` 투명 PNG)
   - 직접 PNG 업로드, 텍스트 워터마크(화이트/블랙·그림자), 워터마크 없음
   - 위치: 9칸 빠른 배치 + 가로/세로 슬라이더 + 미리보기 위에서 손가락으로 끌기
   - 크기 10~60%, 불투명도 10~100% — 미리보기와 결과 영상에 똑같이 반영
4. **음량** — 0%(음소거) ~ 200%(증폭), 빠른 버튼 `🔇 음소거 (0%)` / `🔊 원래 (100%)`.
   `AudioContext`의 `GainNode` 하나로 미리보기 소리와 저장되는 영상의 오디오 트랙에 동시에 적용
5. **비율** — 원본 비율 그대로(기본) / 9:16 세로(블러 배경) / 1:1 정사각형(블러 배경)
6. **저장** — 합쳐서 1개 영상 / 구간별 개별 저장. 진행률 표시, 완료 후 미리보기 · `💾 저장하기` · `📤 공유하기`
   - **⚡ 고속 저장(기본)**: WebCodecs로 비실시간 인코딩 → 영상 길이와 상관없이 몇 초 만에 MP4 생성 (진행률에 `⚡ 고속 저장 중…` 표시)
   - 지원되지 않는 브라우저·코덱·인코더이면 **자동으로 실시간 저장(MediaRecorder)으로 폴백** (`실시간 저장 중…` 표시)
7. 설정(워터마크·위치·크기·불투명도·음량·비율·방식)은 `localStorage`에 저장되어 다음에 열어도 유지

## 동작 방식 (서버 0)

| 단계 | 사용 기술 |
| --- | --- |
| 미리보기·합성 | `<video>` → `<canvas>` (`drawImage`, 블러 배경, 워터마크) |
| 소리 | `AudioContext`: `createMediaElementSource` → `GainNode` → `destination`(듣기) + `createMediaStreamDestination`(녹화) |
| ⚡ 고속 저장 (기본) | `mediabunny`(로컬 번들)로 디먹싱 → `VideoDecoder`/`AudioDecoder`로 구간 디코딩 → 캔버스 합성 → `VideoEncoder`/`AudioEncoder`로 재인코딩 → MP4/WebM 먹싱 (`CanvasSink` · `VideoSampleSource` · `AudioBufferSource`) |
| 실시간 저장 (폴백) | `canvas.captureStream(30)` + 오디오 트랙 → `MediaRecorder` |

고속 저장 출력 코덱 우선순위(브라우저가 지원하는 첫 조합):
`MP4(H.264+AAC)` → `MP4(H.264+Opus)` → `WebM(VP9+Opus)` → `WebM(VP8+Opus)`
(예: 크롬 안드로이드·사파이는 H.264+AAC MP4, AAC 인코더가 없는 데스크톱 리눅스 크롬은 H.264+Opus MP4)

- 고속 저장은 입력 파일을 `mediabunny`로 직접 디먹싱하므로 `<video>` 재생에 의존하지 않습니다. 입력이 MP4/MOV(H.264·AAC 등) 또는 WebM이면 그대로 고속 저장, 코덱을 WebCodecs로 풀 수 없으면(예: 일부 HEVC) 실시간 저장으로 자동 전환됩니다.
- 음량(0~200%)은 고속 저장에서 디코딩한 오디오 샘플에 게인을 곱하고 ±1로 클리핑해 반영합니다(미리보기 `GainNode`와 동일한 값).
- 회전 메타데이터가 있는 휴대폰 영상은 `mediabunny`가 방향을 보정한 프레임을 줍니다.

`MediaRecorder` MIME 우선순위(실시간 저장 폴백):
`video/mp4;codecs=avc1.42E01E,mp4a.40.2` → `video/mp4` → `video/webm;codecs=vp9,opus` → `video/webm;codecs=vp8,opus` → `video/webm`
(실제로 만들어진 형식에 맞춰 확장자·안내 문구가 바뀝니다. 파일명은 `hyunjinvoice_YYYYMMDD_HHMM.mp4` 형태)

실시간 저장은 실제 재생 속도로 녹화하는 방식이라 영상 길이만큼 시간이 걸립니다. 화면을 켜 둔 채로 기다려 주세요.

## 파일 구조

```
video-cut/
├─ index.html
├─ css/style.css
├─ js/app.js
├─ js/mediabunny.min.mjs        (고속 저장용 먹서/디먹서 번들 v1.66.8, MPL-2.0)
├─ js/mediabunny.LICENSE.txt
└─ assets/watermarks/
   ├─ hyunjinvoice_watermark_white.png
   ├─ hyunjinvoice_watermark_white_shadow.png
   └─ hyunjinvoice_watermark_black.png
```

CSS·JS 참조에는 캐시 버스터(`?v=1.1`)가 붙어 있습니다. 수정 후 배포할 때는 `?v=` 값을 올려 주세요(고속 저장 번들은 `js/app.js` 안 `FAST_LIB_URL`도 함께).

## 디버그 훅 (`window.vidcutDebug`)

- `getEngineInfo()` — `webcodecs`, `mediabunny`, `lastEngine`(`fast`/`realtime`), `lastFastError`, `fastCount`, `fallbackCount`, `lastOutput`(코덱·프레임 수·바이트·소요)
- `getProgressLog()` / `clearProgressLog()` — 진행률 라벨 이력 (`⚡ 고속 저장 중…` / `실시간 저장 중…`)
- `probeFastSpec()` — 현재 영상의 디먹싱·디코딩 가능 여부와 선택될 출력 코덱 조합
- `preloadFastLib()` — 로컬 번들 즉시 로드
