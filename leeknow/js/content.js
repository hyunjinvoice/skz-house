/* ==========================================================================
   리노의 고양이 카페 1025 · 기본 콘텐츠 (관리자 → 메뉴 글씨 / 게시글에서 수정)
   ========================================================================== */
window.LK = window.LK || {};

LK.CONTENT = {
  /* 격자 메뉴 · 사이드 메뉴 (아이콘 · 이름 · 부제) */
  menu: {
    game:     { icon: '🐱', label: '리노의 고양이 카페', desc: '고양이 손님 맞이하는 3분 영업', sub: '동시에 몰려오는 손님 · 콤보 서빙' },
    wall:     { icon: '💌', label: '리노 생일 축하해주기', desc: '스테이들의 축하 모아보기', sub: '' },
    gallery:  { icon: '📸', label: '리노 갤러리', desc: '공식·인스타 사진 모음', sub: '' },
    perks:    { icon: '🎁', label: '디지털 특전', desc: '폰·태블릿 배경화면 80종', sub: '' },
    cams:     { icon: '🎬', label: '무대 직캠', desc: '레전드 무대 모아보기', sub: '' },
    playlist: { icon: '🎧', label: '보컬 / 플리', desc: '킬링파트 & 자작곡', sub: '' },
    share:    { icon: '🤝', label: '나눔존', desc: '스테이끼리 나눔해요', sub: '' }
  },

  /* 각 화면의 제목 · 설명 */
  views: {
    game: { eyebrow: 'CAT CAFE TYCOON', title: '🐱 리노의 고양이 카페 1025', desc: '몰려오는 고양이 손님을 알맞은 자리로 안내하고, 원하는 간식을 빠르게 서빙하세요. 웨이브가 지날수록 손님이 더 많이 몰리고 피크타임엔 회전율이 확 올라가요. 화면을 드래그해 카페 안을 옮겨 다니며 영업해 보세요.' },
    wall: { eyebrow: 'MESSAGE', title: '💌 리노 생일 축하해주기', desc: '리노에게 생일 축하 인사를 남겨 주세요. 남긴 글은 모두에게 보여요.' },
    gallery: { eyebrow: 'PHOTO GALLERY', title: '📸 리노 갤러리', desc: '리노의 사진을 모아 두는 곳이에요. 사진을 누르면 크게 보고 저장할 수 있어요.' },
    perks: { eyebrow: 'DIGITAL GIFT', title: '🎁 디지털 생카 특전', desc: '리노 사진으로 만든 배경화면이에요. 다꾸·빈티지·키치 감성으로 꾸민 핸드폰 40종 · 태블릿 40종을 바로 저장해 보세요. (사진 출처: 리노·Stray Kids 공식 인스타그램)' },
    cams: { eyebrow: 'FANCAM', title: '🎬 무대 직캠 모음', desc: '리노의 무대를 모아 봤어요. 카드를 누르면 유튜브로 이어져요.' },
    playlist: { eyebrow: 'VOCAL & PLAYLIST', title: '🎧 보컬 · 플리', desc: '리노의 목소리와 자작곡을 모아 들을 수 있는 코너예요. 카드를 누르면 유튜브로 이어져요.' },
    share: { eyebrow: 'GIVE & SHARE', title: '🤝 나눔존', desc: '스테이끼리 포토카드·인형·굿즈를 나눠요. 회원가입 없이 등록하고, 관리자 확인 뒤 공개돼요.' }
  },

  /* 게시글 — 갤러리 / 직캠 / 플리 / 특전 */
  posts: {
    gallery: [
      { src: 'assets/sample/gallery-1.jpg', title: '순이 · 도리', sample: true },
      { src: 'assets/sample/gallery-2.jpg', title: 'HAPPY 1025', sample: true },
      { src: 'assets/sample/gallery-3.jpg', title: 'CAT CAFE', sample: true },
      { src: 'assets/sample/gallery-4.jpg', title: '햇살 창가 자리', sample: true }
    ],
    cams: [
      { youtubeId: 'aGvp1J05ftM', title: 'MANIAC · M2 입덕직캠 4K', note: 'MCOUNTDOWN 2022.3.31' },
      { youtubeId: '9l7DpGh3KeU', title: 'Easy · M2 입덕직캠 4K', note: 'MCOUNTDOWN 2020.7.9' },
      { youtubeId: '2HdVSgj6_4I', title: '락 (樂) LALALALA · M2 직캠 4K', note: 'MCOUNTDOWN 2023.11.16' },
      { youtubeId: 'MjCP_PgW8FY', title: 'CEREMONY · MPD직캠 4K', note: 'MCOUNTDOWN 2025.8.28' }
    ],
    playlist: [
      { youtubeId: 'NI2NBjZGYfM', title: 'Youth · SKZ-PLAYER (리노 솔로)', note: '2024.12.23' },
      { youtubeId: 'tUYJdNxrSyk', title: '나지막이 (Limbo) · SKZ-REPLAY', note: '2022.12.21 · 리노 자작' },
      { title: '리노 보컬 · 킬링파트 모아보기', note: '유튜브에서 더 찾아보기', search: 'https://www.youtube.com/results?search_query=%EB%A6%AC%EB%85%B8+%EB%B3%B4%EC%BB%AC+%ED%82%AC%EB%A7%81%ED%8C%8C%ED%8A%B8' }
    ],
    perksPhone: [
      { title: "모눈 카드 · 아이스블루", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-01.jpg", thumb: "assets/perks/thumb/perks-phone-01.jpg", file: "assets/perks/phone/perks-phone-01.jpg", name: "리노_폰배경화면_01_모눈 카드_아이스블루.jpg" },
      { title: "아치 체커 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-02.jpg", thumb: "assets/perks/thumb/perks-phone-02.jpg", file: "assets/perks/phone/perks-phone-02.jpg", name: "리노_폰배경화면_02_아치 체커_블러시.jpg" },
      { title: "폴라로이드 다꾸 · 크라프트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-03.jpg", thumb: "assets/perks/thumb/perks-phone-03.jpg", file: "assets/perks/phone/perks-phone-03.jpg", name: "리노_폰배경화면_03_폴라로이드 다꾸_크라프트.jpg" },
      { title: "하트 깅엄 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-04.jpg", thumb: "assets/perks/thumb/perks-phone-04.jpg", file: "assets/perks/phone/perks-phone-04.jpg", name: "리노_폰배경화면_04_하트 깅엄_블러시.jpg" },
      { title: "필름 스트립 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-05.jpg", thumb: "assets/perks/thumb/perks-phone-05.jpg", file: "assets/perks/phone/perks-phone-05.jpg", name: "리노_폰배경화면_05_필름 스트립_크림.jpg" },
      { title: "딥톤 우표 · 포레스트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-06.jpg", thumb: "assets/perks/thumb/perks-phone-06.jpg", file: "assets/perks/phone/perks-phone-06.jpg", name: "리노_폰배경화면_06_딥톤 우표_포레스트.jpg" },
      { title: "흑백 컬러 프레임 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-07.jpg", thumb: "assets/perks/thumb/perks-phone-07.jpg", file: "assets/perks/phone/perks-phone-07.jpg", name: "리노_폰배경화면_07_흑백 컬러 프레임_버터.jpg" },
      { title: "에디토리얼 컷 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-08.jpg", thumb: "assets/perks/thumb/perks-phone-08.jpg", file: "assets/perks/phone/perks-phone-08.jpg", name: "리노_폰배경화면_08_에디토리얼 컷_크림.jpg" },
      { title: "모눈 카드 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-09.jpg", thumb: "assets/perks/thumb/perks-phone-09.jpg", file: "assets/perks/phone/perks-phone-09.jpg", name: "리노_폰배경화면_09_모눈 카드_크림.jpg" },
      { title: "아치 체커 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-10.jpg", thumb: "assets/perks/thumb/perks-phone-10.jpg", file: "assets/perks/phone/perks-phone-10.jpg", name: "리노_폰배경화면_10_아치 체커_세이지.jpg" },
      { title: "폴라로이드 다꾸 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-11.jpg", thumb: "assets/perks/thumb/perks-phone-11.jpg", file: "assets/perks/phone/perks-phone-11.jpg", name: "리노_폰배경화면_11_폴라로이드 다꾸_크림.jpg" },
      { title: "하트 깅엄 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-12.jpg", thumb: "assets/perks/thumb/perks-phone-12.jpg", file: "assets/perks/phone/perks-phone-12.jpg", name: "리노_폰배경화면_12_하트 깅엄_버터.jpg" },
      { title: "필름 스트립 · 아이스블루", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-13.jpg", thumb: "assets/perks/thumb/perks-phone-13.jpg", file: "assets/perks/phone/perks-phone-13.jpg", name: "리노_폰배경화면_13_필름 스트립_아이스블루.jpg" },
      { title: "딥톤 우표 · 와인", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-14.jpg", thumb: "assets/perks/thumb/perks-phone-14.jpg", file: "assets/perks/phone/perks-phone-14.jpg", name: "리노_폰배경화면_14_딥톤 우표_와인.jpg" },
      { title: "흑백 컬러 프레임 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-15.jpg", thumb: "assets/perks/thumb/perks-phone-15.jpg", file: "assets/perks/phone/perks-phone-15.jpg", name: "리노_폰배경화면_15_흑백 컬러 프레임_블러시.jpg" },
      { title: "에디토리얼 컷 · 민트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-16.jpg", thumb: "assets/perks/thumb/perks-phone-16.jpg", file: "assets/perks/phone/perks-phone-16.jpg", name: "리노_폰배경화면_16_에디토리얼 컷_민트.jpg" },
      { title: "모눈 카드 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-17.jpg", thumb: "assets/perks/thumb/perks-phone-17.jpg", file: "assets/perks/phone/perks-phone-17.jpg", name: "리노_폰배경화면_17_모눈 카드_블러시.jpg" },
      { title: "아치 체커 · 아이스블루", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-18.jpg", thumb: "assets/perks/thumb/perks-phone-18.jpg", file: "assets/perks/phone/perks-phone-18.jpg", name: "리노_폰배경화면_18_아치 체커_아이스블루.jpg" },
      { title: "폴라로이드 다꾸 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-19.jpg", thumb: "assets/perks/thumb/perks-phone-19.jpg", file: "assets/perks/phone/perks-phone-19.jpg", name: "리노_폰배경화면_19_폴라로이드 다꾸_블러시.jpg" },
      { title: "하트 깅엄 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-20.jpg", thumb: "assets/perks/thumb/perks-phone-20.jpg", file: "assets/perks/phone/perks-phone-20.jpg", name: "리노_폰배경화면_20_하트 깅엄_세이지.jpg" },
      { title: "필름 스트립 · 라일락", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-21.jpg", thumb: "assets/perks/thumb/perks-phone-21.jpg", file: "assets/perks/phone/perks-phone-21.jpg", name: "리노_폰배경화면_21_필름 스트립_라일락.jpg" },
      { title: "딥톤 우표 · 네이비", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-22.jpg", thumb: "assets/perks/thumb/perks-phone-22.jpg", file: "assets/perks/phone/perks-phone-22.jpg", name: "리노_폰배경화면_22_딥톤 우표_네이비.jpg" },
      { title: "흑백 컬러 프레임 · 아이스블루", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-23.jpg", thumb: "assets/perks/thumb/perks-phone-23.jpg", file: "assets/perks/phone/perks-phone-23.jpg", name: "리노_폰배경화면_23_흑백 컬러 프레임_아이스블루.jpg" },
      { title: "에디토리얼 컷 · 아이스블루", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-24.jpg", thumb: "assets/perks/thumb/perks-phone-24.jpg", file: "assets/perks/phone/perks-phone-24.jpg", name: "리노_폰배경화면_24_에디토리얼 컷_아이스블루.jpg" },
      { title: "모눈 카드 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-25.jpg", thumb: "assets/perks/thumb/perks-phone-25.jpg", file: "assets/perks/phone/perks-phone-25.jpg", name: "리노_폰배경화면_25_모눈 카드_버터.jpg" },
      { title: "아치 체커 · 라일락", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-26.jpg", thumb: "assets/perks/thumb/perks-phone-26.jpg", file: "assets/perks/phone/perks-phone-26.jpg", name: "리노_폰배경화면_26_아치 체커_라일락.jpg" },
      { title: "폴라로이드 다꾸 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-27.jpg", thumb: "assets/perks/thumb/perks-phone-27.jpg", file: "assets/perks/phone/perks-phone-27.jpg", name: "리노_폰배경화면_27_폴라로이드 다꾸_세이지.jpg" },
      { title: "하트 깅엄 · 라일락", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-28.jpg", thumb: "assets/perks/thumb/perks-phone-28.jpg", file: "assets/perks/phone/perks-phone-28.jpg", name: "리노_폰배경화면_28_하트 깅엄_라일락.jpg" },
      { title: "필름 스트립 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-29.jpg", thumb: "assets/perks/thumb/perks-phone-29.jpg", file: "assets/perks/phone/perks-phone-29.jpg", name: "리노_폰배경화면_29_필름 스트립_세이지.jpg" },
      { title: "딥톤 우표 · 에스프레소", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-30.jpg", thumb: "assets/perks/thumb/perks-phone-30.jpg", file: "assets/perks/phone/perks-phone-30.jpg", name: "리노_폰배경화면_30_딥톤 우표_에스프레소.jpg" },
      { title: "흑백 컬러 프레임 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-31.jpg", thumb: "assets/perks/thumb/perks-phone-31.jpg", file: "assets/perks/phone/perks-phone-31.jpg", name: "리노_폰배경화면_31_흑백 컬러 프레임_세이지.jpg" },
      { title: "에디토리얼 컷 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-32.jpg", thumb: "assets/perks/thumb/perks-phone-32.jpg", file: "assets/perks/phone/perks-phone-32.jpg", name: "리노_폰배경화면_32_에디토리얼 컷_세이지.jpg" },
      { title: "모눈 카드 · 민트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-33.jpg", thumb: "assets/perks/thumb/perks-phone-33.jpg", file: "assets/perks/phone/perks-phone-33.jpg", name: "리노_폰배경화면_33_모눈 카드_민트.jpg" },
      { title: "아치 체커 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-34.jpg", thumb: "assets/perks/thumb/perks-phone-34.jpg", file: "assets/perks/phone/perks-phone-34.jpg", name: "리노_폰배경화면_34_아치 체커_버터.jpg" },
      { title: "폴라로이드 다꾸 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-35.jpg", thumb: "assets/perks/thumb/perks-phone-35.jpg", file: "assets/perks/phone/perks-phone-35.jpg", name: "리노_폰배경화면_35_폴라로이드 다꾸_버터.jpg" },
      { title: "하트 깅엄 · 아이스블루", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-36.jpg", thumb: "assets/perks/thumb/perks-phone-36.jpg", file: "assets/perks/phone/perks-phone-36.jpg", name: "리노_폰배경화면_36_하트 깅엄_아이스블루.jpg" },
      { title: "필름 스트립 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-37.jpg", thumb: "assets/perks/thumb/perks-phone-37.jpg", file: "assets/perks/phone/perks-phone-37.jpg", name: "리노_폰배경화면_37_필름 스트립_버터.jpg" },
      { title: "딥톤 우표 · 차콜", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-38.jpg", thumb: "assets/perks/thumb/perks-phone-38.jpg", file: "assets/perks/phone/perks-phone-38.jpg", name: "리노_폰배경화면_38_딥톤 우표_차콜.jpg" },
      { title: "흑백 컬러 프레임 · 라일락", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-39.jpg", thumb: "assets/perks/thumb/perks-phone-39.jpg", file: "assets/perks/phone/perks-phone-39.jpg", name: "리노_폰배경화면_39_흑백 컬러 프레임_라일락.jpg" },
      { title: "에디토리얼 컷 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-40.jpg", thumb: "assets/perks/thumb/perks-phone-40.jpg", file: "assets/perks/phone/perks-phone-40.jpg", name: "리노_폰배경화면_40_에디토리얼 컷_블러시.jpg" }
    ],
    perksTablet: [
      { title: "모눈 무드보드 · 아이스블루", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-01.jpg", thumb: "assets/perks/thumb/perks-tablet-01.jpg", file: "assets/perks/tablet/perks-tablet-01.jpg", name: "리노_태블릿배경화면_01_모눈 무드보드_아이스블루.jpg" },
      { title: "아치 에디토리얼 · 세이지", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-02.jpg", thumb: "assets/perks/thumb/perks-tablet-02.jpg", file: "assets/perks/tablet/perks-tablet-02.jpg", name: "리노_태블릿배경화면_02_아치 에디토리얼_세이지.jpg" },
      { title: "와이드 필름 · 크림", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-03.jpg", thumb: "assets/perks/thumb/perks-tablet-03.jpg", file: "assets/perks/tablet/perks-tablet-03.jpg", name: "리노_태블릿배경화면_03_와이드 필름_크림.jpg" },
      { title: "딥톤 우표 포스터 · 포레스트", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-04.jpg", thumb: "assets/perks/thumb/perks-tablet-04.jpg", file: "assets/perks/tablet/perks-tablet-04.jpg", name: "리노_태블릿배경화면_04_딥톤 우표 포스터_포레스트.jpg" },
      { title: "모눈 무드보드 · 크림", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-05.jpg", thumb: "assets/perks/thumb/perks-tablet-05.jpg", file: "assets/perks/tablet/perks-tablet-05.jpg", name: "리노_태블릿배경화면_05_모눈 무드보드_크림.jpg" },
      { title: "아치 에디토리얼 · 블러시", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-06.jpg", thumb: "assets/perks/thumb/perks-tablet-06.jpg", file: "assets/perks/tablet/perks-tablet-06.jpg", name: "리노_태블릿배경화면_06_아치 에디토리얼_블러시.jpg" },
      { title: "와이드 필름 · 세이지", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-07.jpg", thumb: "assets/perks/thumb/perks-tablet-07.jpg", file: "assets/perks/tablet/perks-tablet-07.jpg", name: "리노_태블릿배경화면_07_와이드 필름_세이지.jpg" },
      { title: "딥톤 우표 포스터 · 와인", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-08.jpg", thumb: "assets/perks/thumb/perks-tablet-08.jpg", file: "assets/perks/tablet/perks-tablet-08.jpg", name: "리노_태블릿배경화면_08_딥톤 우표 포스터_와인.jpg" },
      { title: "모눈 무드보드 · 블러시", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-09.jpg", thumb: "assets/perks/thumb/perks-tablet-09.jpg", file: "assets/perks/tablet/perks-tablet-09.jpg", name: "리노_태블릿배경화면_09_모눈 무드보드_블러시.jpg" },
      { title: "아치 에디토리얼 · 라일락", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-10.jpg", thumb: "assets/perks/thumb/perks-tablet-10.jpg", file: "assets/perks/tablet/perks-tablet-10.jpg", name: "리노_태블릿배경화면_10_아치 에디토리얼_라일락.jpg" },
      { title: "와이드 필름 · 버터", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-11.jpg", thumb: "assets/perks/thumb/perks-tablet-11.jpg", file: "assets/perks/tablet/perks-tablet-11.jpg", name: "리노_태블릿배경화면_11_와이드 필름_버터.jpg" },
      { title: "딥톤 우표 포스터 · 네이비", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-12.jpg", thumb: "assets/perks/thumb/perks-tablet-12.jpg", file: "assets/perks/tablet/perks-tablet-12.jpg", name: "리노_태블릿배경화면_12_딥톤 우표 포스터_네이비.jpg" },
      { title: "모눈 무드보드 · 버터", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-13.jpg", thumb: "assets/perks/thumb/perks-tablet-13.jpg", file: "assets/perks/tablet/perks-tablet-13.jpg", name: "리노_태블릿배경화면_13_모눈 무드보드_버터.jpg" },
      { title: "아치 에디토리얼 · 아이스블루", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-14.jpg", thumb: "assets/perks/thumb/perks-tablet-14.jpg", file: "assets/perks/tablet/perks-tablet-14.jpg", name: "리노_태블릿배경화면_14_아치 에디토리얼_아이스블루.jpg" },
      { title: "와이드 필름 · 라일락", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-15.jpg", thumb: "assets/perks/thumb/perks-tablet-15.jpg", file: "assets/perks/tablet/perks-tablet-15.jpg", name: "리노_태블릿배경화면_15_와이드 필름_라일락.jpg" },
      { title: "딥톤 우표 포스터 · 차콜", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-16.jpg", thumb: "assets/perks/thumb/perks-tablet-16.jpg", file: "assets/perks/tablet/perks-tablet-16.jpg", name: "리노_태블릿배경화면_16_딥톤 우표 포스터_차콜.jpg" },
      { title: "모눈 무드보드 · 민트", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-17.jpg", thumb: "assets/perks/thumb/perks-tablet-17.jpg", file: "assets/perks/tablet/perks-tablet-17.jpg", name: "리노_태블릿배경화면_17_모눈 무드보드_민트.jpg" },
      { title: "아치 에디토리얼 · 버터", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-18.jpg", thumb: "assets/perks/thumb/perks-tablet-18.jpg", file: "assets/perks/tablet/perks-tablet-18.jpg", name: "리노_태블릿배경화면_18_아치 에디토리얼_버터.jpg" },
      { title: "와이드 필름 · 아이스블루", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-19.jpg", thumb: "assets/perks/thumb/perks-tablet-19.jpg", file: "assets/perks/tablet/perks-tablet-19.jpg", name: "리노_태블릿배경화면_19_와이드 필름_아이스블루.jpg" },
      { title: "딥톤 우표 포스터 · 에스프레소", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-20.jpg", thumb: "assets/perks/thumb/perks-tablet-20.jpg", file: "assets/perks/tablet/perks-tablet-20.jpg", name: "리노_태블릿배경화면_20_딥톤 우표 포스터_에스프레소.jpg" },
      { title: "폴라로이드 다꾸 · 크라프트", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-21.jpg", thumb: "assets/perks/thumb/perks-tablet-21.jpg", file: "assets/perks/tablet/perks-tablet-21.jpg", name: "리노_태블릿배경화면_21_폴라로이드 다꾸_크라프트.jpg" },
      { title: "모눈 카드 · 민트", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-22.jpg", thumb: "assets/perks/thumb/perks-tablet-22.jpg", file: "assets/perks/tablet/perks-tablet-22.jpg", name: "리노_태블릿배경화면_22_모눈 카드_민트.jpg" },
      { title: "흑백 컬러 프레임 · 버터", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-23.jpg", thumb: "assets/perks/thumb/perks-tablet-23.jpg", file: "assets/perks/tablet/perks-tablet-23.jpg", name: "리노_태블릿배경화면_23_흑백 컬러 프레임_버터.jpg" },
      { title: "테이프 보드 · 크림", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-24.jpg", thumb: "assets/perks/thumb/perks-tablet-24.jpg", file: "assets/perks/tablet/perks-tablet-24.jpg", name: "리노_태블릿배경화면_24_테이프 보드_크림.jpg" },
      { title: "폴라로이드 다꾸 · 크림", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-25.jpg", thumb: "assets/perks/thumb/perks-tablet-25.jpg", file: "assets/perks/tablet/perks-tablet-25.jpg", name: "리노_태블릿배경화면_25_폴라로이드 다꾸_크림.jpg" },
      { title: "모눈 카드 · 라일락", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-26.jpg", thumb: "assets/perks/thumb/perks-tablet-26.jpg", file: "assets/perks/tablet/perks-tablet-26.jpg", name: "리노_태블릿배경화면_26_모눈 카드_라일락.jpg" },
      { title: "흑백 컬러 프레임 · 블러시", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-27.jpg", thumb: "assets/perks/thumb/perks-tablet-27.jpg", file: "assets/perks/tablet/perks-tablet-27.jpg", name: "리노_태블릿배경화면_27_흑백 컬러 프레임_블러시.jpg" },
      { title: "테이프 보드 · 아이스블루", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-28.jpg", thumb: "assets/perks/thumb/perks-tablet-28.jpg", file: "assets/perks/tablet/perks-tablet-28.jpg", name: "리노_태블릿배경화면_28_테이프 보드_아이스블루.jpg" },
      { title: "폴라로이드 다꾸 · 블러시", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-29.jpg", thumb: "assets/perks/thumb/perks-tablet-29.jpg", file: "assets/perks/tablet/perks-tablet-29.jpg", name: "리노_태블릿배경화면_29_폴라로이드 다꾸_블러시.jpg" },
      { title: "모눈 카드 · 아이스블루", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-30.jpg", thumb: "assets/perks/thumb/perks-tablet-30.jpg", file: "assets/perks/tablet/perks-tablet-30.jpg", name: "리노_태블릿배경화면_30_모눈 카드_아이스블루.jpg" },
      { title: "흑백 컬러 프레임 · 세이지", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-31.jpg", thumb: "assets/perks/thumb/perks-tablet-31.jpg", file: "assets/perks/tablet/perks-tablet-31.jpg", name: "리노_태블릿배경화면_31_흑백 컬러 프레임_세이지.jpg" },
      { title: "테이프 보드 · 블러시", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-32.jpg", thumb: "assets/perks/thumb/perks-tablet-32.jpg", file: "assets/perks/tablet/perks-tablet-32.jpg", name: "리노_태블릿배경화면_32_테이프 보드_블러시.jpg" },
      { title: "폴라로이드 다꾸 · 세이지", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-33.jpg", thumb: "assets/perks/thumb/perks-tablet-33.jpg", file: "assets/perks/tablet/perks-tablet-33.jpg", name: "리노_태블릿배경화면_33_폴라로이드 다꾸_세이지.jpg" },
      { title: "모눈 카드 · 크림", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-34.jpg", thumb: "assets/perks/thumb/perks-tablet-34.jpg", file: "assets/perks/tablet/perks-tablet-34.jpg", name: "리노_태블릿배경화면_34_모눈 카드_크림.jpg" },
      { title: "흑백 컬러 프레임 · 아이스블루", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-35.jpg", thumb: "assets/perks/thumb/perks-tablet-35.jpg", file: "assets/perks/tablet/perks-tablet-35.jpg", name: "리노_태블릿배경화면_35_흑백 컬러 프레임_아이스블루.jpg" },
      { title: "테이프 보드 · 세이지", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-36.jpg", thumb: "assets/perks/thumb/perks-tablet-36.jpg", file: "assets/perks/tablet/perks-tablet-36.jpg", name: "리노_태블릿배경화면_36_테이프 보드_세이지.jpg" },
      { title: "폴라로이드 다꾸 · 버터", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-37.jpg", thumb: "assets/perks/thumb/perks-tablet-37.jpg", file: "assets/perks/tablet/perks-tablet-37.jpg", name: "리노_태블릿배경화면_37_폴라로이드 다꾸_버터.jpg" },
      { title: "모눈 카드 · 블러시", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-38.jpg", thumb: "assets/perks/thumb/perks-tablet-38.jpg", file: "assets/perks/tablet/perks-tablet-38.jpg", name: "리노_태블릿배경화면_38_모눈 카드_블러시.jpg" },
      { title: "흑백 컬러 프레임 · 라일락", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-39.jpg", thumb: "assets/perks/thumb/perks-tablet-39.jpg", file: "assets/perks/tablet/perks-tablet-39.jpg", name: "리노_태블릿배경화면_39_흑백 컬러 프레임_라일락.jpg" },
      { title: "테이프 보드 · 버터", desc: "2048 × 2732 · 태블릿 세로", img: "assets/perks/tablet/perks-tablet-40.jpg", thumb: "assets/perks/thumb/perks-tablet-40.jpg", file: "assets/perks/tablet/perks-tablet-40.jpg", name: "리노_태블릿배경화면_40_테이프 보드_버터.jpg" }
    ]

  },

  /* 나눔존 체험용 예시 (관리자에서 지울 수 있어요) */
  shareSamples: [
    {
      id: 'share-sample-1', nick: '현진이목소리감별사', title: '리노 포토카드 2장 나눔',
      body: '앨범 포카 중복이라 나눔해요. 편하게 DM 주세요!', give: '포토카드 2장',
      photos: ['assets/sample/share-1.jpg'],
      contact: { instagram: 'hyunjinvoice' }, password: '1025', status: 'approved', sample: true,
      createdAt: '2026-12-01T10:12:00+09:00'
    },
    {
      id: 'share-sample-2', nick: '현진이목소리감별사', title: '스키주 미니 인형 나눔',
      body: '책상 정리하면서 나눔합니다. 반택비만 부담해 주세요.', give: '미니 인형 1개',
      photos: ['assets/sample/share-2.jpg'],
      contact: { x: 'hyunjinvoice' }, password: '1025', status: 'approved', sample: true,
      createdAt: '2026-12-02T19:40:00+09:00'
    },
    {
      id: 'share-sample-3', nick: '현진이목소리감별사', title: '리노 아크릴 키링 나눔',
      body: '지난 생카에서 받은 키링 나눔해요. 스레드 DM 주세요!', give: '아크릴 키링 1개',
      photos: ['assets/sample/share-3.jpg'],
      contact: { threads: 'hyunjinvoice' }, password: '1025', status: 'approved', sample: true,
      createdAt: '2026-12-03T21:05:00+09:00'
    }
  ]
};
