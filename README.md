# Eight Doors, Eight Sparkling Stories

스트레이 키즈 8명의 온라인 생일카페를 한 주소에 모은 하우스 사이트입니다.
여덟 개의 방은 각자의 생일이 다가오면 불이 켜지고, 그 방을 누르면 멤버의 생일카페로 들어갑니다.

- 메인(하우스): `index.html`
- 방 주소: `in/` 정인 · `hj/` 현진 · `cb/` 창빈 · `han/` 한 · `felix/` 필릭스 · `seungmin/` 승민 · `bangchan/` 방찬 · `leeknow/` 리노

## 구성

| 방 | 멤버 | 생일 | 사이트 |
| --- | --- | --- | --- |
| `in/` | 정인 | 02.08 | 빵집 정인 0208 |
| `hj/` | 현진 | 03.20 | PICK! 0320 인형뽑기방 |
| `cb/` | 창빈 | 08.11 | BOSS LEVEL |
| `han/` | 한 | 09.14 | HAN'S DREAM ADVENTURE |
| `felix/` | 필릭스 | 09.15 | 용복이의 케이크 가게 |
| `seungmin/` | 승민 | 09.22 | SEUNGMIN'S LIFE 4 CUT |
| `bangchan/` | 방찬 | 10.03 | CHAN'S BACKSTAGE MISSION |
| `leeknow/` | 리노 | 10.25 | 리노의 고양이 카페 |

## 메모

- 8개 방 주소는 `js/config.js`의 `sites`에서 상대 경로(`./in/` 등)로 관리합니다.
- 관리자 비밀번호는 모든 사이트 공통 `3311`입니다.
- 방명록·나눔존·인형 재고는 아직 Supabase가 연결되지 않아 각 브라우저(localStorage)에만 저장됩니다.
- Jekyll 처리를 끄기 위해 `.nojekyll`을 두었습니다.

made by hyunjinvoice · IG `hyunjinvoice`

## 다국어 (KO · EN · JA · ZH)

- 모든 페이지가 `shared/i18n.js` 하나를 씁니다. 선택 언어는 `localStorage('skz_house_lang')`에 저장됩니다.
- 사전: `shared/lang/common.<lang>.json` (한국어 원문 → 번역)
- 방 입장 초대장 안에서 언어를 먼저 고르고, 이후에는 화면 오른쪽 위 KO/EN/JA/ZH 버튼으로 바꿉니다.
- 게임 iframe(`*/game/`)도 같은 사전을 씁니다.
