# 🎬 영상 컷편집 & 워터마크 · @hyunjinvoice

핸드폰(안드로이드 갤럭시 · 아이패드) 브라우저에서 바로 열어 쓰는 웹 영상 편집기입니다.
앱 설치·로그인·서버 업로드가 필요 없고, 영상은 전부 **내 브라우저 안에서만** 처리됩니다.

- 주소: **https://hyunjinvoice.github.io/skz-house/video-cut/** (공개 배포 위치: `hyunjinvoice/skz-house` 저장소의 `video-cut/` 폴더)
- 소스: 정적 HTML/CSS/JS 한 벌 (외부 라이브러리 0)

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
7. 설정(워터마크·위치·크기·불투명도·음량·비율·방식)은 `localStorage`에 저장되어 다음에 열어도 유지

## 동작 방식 (서버 0)

| 단계 | 사용 기술 |
| --- | --- |
| 미리보기·합성 | `<video>` → `<canvas>` (`drawImage`, 블러 배경, 워터마크) |
| 소리 | `AudioContext`: `createMediaElementSource` → `GainNode` → `destination`(듣기) + `createMediaStreamDestination`(녹화) |
| 저장 | `canvas.captureStream(30)` + 오디오 트랙 → `MediaRecorder` |

`MediaRecorder` MIME 우선순위:
`video/mp4;codecs=avc1.42E01E,mp4a.40.2` → `video/mp4` → `video/webm;codecs=vp9,opus` → `video/webm;codecs=vp8,opus` → `video/webm`
(실제로 만들어진 형식에 맞춰 확장자·안내 문구가 바뀝니다. 파일명은 `hyunjinvoice_YYYYMMDD_HHMM.mp4` 형태)

저장은 실제 재생 속도로 녹화하는 방식이라 영상 길이만큼 시간이 걸립니다. 화면을 켜 둔 채로 기다려 주세요.

## 파일 구조

```
video-cut/
├─ index.html
├─ css/style.css
├─ js/app.js
└─ assets/watermarks/
   ├─ hyunjinvoice_watermark_white.png
   ├─ hyunjinvoice_watermark_white_shadow.png
   └─ hyunjinvoice_watermark_black.png
```

CSS·JS 참조에는 캐시 버스터(`?v=1.0`)가 붙어 있습니다. 수정 후 배포할 때는 `?v=` 값을 올려 주세요.
