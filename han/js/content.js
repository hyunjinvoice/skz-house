/* ==========================================================================
   한의 꿈속 정글 0914 · 기본 콘텐츠 (관리자 → 메뉴 글씨 / 게시글에서 모두 수정 가능)
   ========================================================================== */
window.IN = window.IN || {};

IN.CONTENT = {
  /* 격자 메뉴 · 사이드 메뉴 (아이콘 · 이름 · 부제) */
  menu: {
    game:     { icon: '🌿', label: '정글 어드벤처', desc: '한이의 꿈속 정글 탐험', sub: '여덟 개의 빛을 찾아서' },
    wall:     { icon: '💌', label: '한이 생일 축하해주기', desc: '스테이들의 축하 모아보기', sub: '' },
    gallery:  { icon: '📸', label: '한이 갤러리', desc: '공식·인스타 사진 모음', sub: '' },
    perks:    { icon: '🎁', label: '디지털 특전', desc: '폰·태블릿 배경화면 80종', sub: '' },
    cams:     { icon: '🎬', label: '무대 직캠', desc: '레전드 무대 모아보기', sub: '' },
    playlist: { icon: '🎧', label: '보컬 / 플리', desc: '킬링파트 & 자작곡', sub: '' },
    share:    { icon: '🤝', label: '나눔존', desc: '스테이끼리 나눔해요', sub: '' }
  },

  /* 각 화면의 제목 · 설명 */
  views: {
    game: { eyebrow: 'JUNGLE ADVENTURE', title: '🌿 한의 꿈속 정글', desc: '꿈속 정글을 탐험하며 숨은 물건·뗏목 물길·벽화 퍼즐을 풀고, 여덟 개의 빛을 모아 DREAM CRYSTAL을 깨워요.' },
    wall: { eyebrow: 'MESSAGE', title: '💌 한이 생일 축하해주기', desc: '한이에게 생일 축하 인사를 남겨 주세요. 남긴 글은 모두에게 보여요.' },
    gallery: { eyebrow: 'PHOTO GALLERY', title: '📸 한이 갤러리', desc: '한이의 사진을 모아 두는 곳이에요. 사진을 누르면 크게 보고 저장할 수 있어요.' },
    perks: { eyebrow: 'DIGITAL GIFT', title: '🎁 디지털 생카 특전', desc: '한(지성) 사진으로 만든 배경화면이에요. 핸드폰 40종 · 태블릿 40종을 바로 저장해 보세요. (사진 출처: 한 · Stray Kids 공식 인스타그램)' },
    cams: { eyebrow: 'FANCAM', title: '🎬 무대 직캠 모음', desc: '한이의 무대를 모아 봤어요. 카드를 누르면 유튜브로 이어져요.' },
    playlist: { eyebrow: 'VOCAL & PLAYLIST', title: '🎧 보컬 · 플리', desc: '한이의 목소리를 모아 들을 수 있는 코너예요. 카드를 누르면 유튜브로 이어져요.' },
    share: { eyebrow: 'GIVE & SHARE', title: '🤝 나눔존', desc: '스테이끼리 포토카드·인형·굿즈를 나눠요. 회원가입 없이 등록하고, 관리자 확인 뒤 공개돼요.' }
  },

  /* 게시글 — 갤러리 / 직캠 / 플리 / 특전 */
  posts: {
    gallery: [
      { src: 'assets/sample/gallery-1.jpg', title: '정글 한쿼카', sample: true },
      { src: 'assets/sample/gallery-2.jpg', title: '복숭아빛 오후', sample: true },
      { src: 'assets/sample/gallery-3.jpg', title: '밤의 탐험', sample: true },
      { src: 'assets/sample/gallery-4.jpg', title: '나침봉과 함께', sample: true }
    ],
    cams: [
      { title: '한 직캠 · 준비 중', note: '관리자가 유튜브 링크를 추가하면 바로 보여요', search: 'https://www.youtube.com/results?search_query=%EC%8A%A4%ED%8A%B8%EB%A0%88%EC%9D%B4%ED%82%A4%EC%A6%88+%ED%95%9C+%EC%A7%81%EC%BA%A0', placeholder: true },
      { title: '보컬 무대 · 준비 중', note: '유튜브 링크를 붙이면 썸네일이 자동으로 나와요', search: 'https://www.youtube.com/results?search_query=%EC%8A%A4%ED%8A%B8%EB%A0%88%EC%9D%B4%ED%82%A4%EC%A6%88+%ED%95%9C+%EB%B3%B4%EC%BB%AC', placeholder: true },
      { title: 'M2 직캠 · 준비 중', note: 'M2 · SBS 등 공식 채널 영상을 추가해 주세요', search: 'https://www.youtube.com/@M2', placeholder: true }
    ],
    playlist: [
      { title: '한 보컬 플리 · 준비 중', note: '한의 노래를 추가해 주세요', search: 'https://www.youtube.com/results?search_query=%EC%8A%A4%ED%8A%B8%EB%A0%88%EC%9D%B4%ED%82%A4%EC%A6%88+%ED%95%9C+%EB%85%B8%EB%9E%98', placeholder: true },
      { title: 'SKZ-PLAYER · 준비 중', note: 'SKZ-PLAYER 영상을 추가해 주세요', search: 'https://www.youtube.com/results?search_query=SKZ-PLAYER+HAN', placeholder: true },
      { title: 'SKZ-RECORD · 준비 중', note: 'SKZ-RECORD 영상을 추가해 주세요', search: 'https://www.youtube.com/results?search_query=SKZ-RECORD+HAN', placeholder: true }
    ],
    perksPhone: [
      { title: "모눈 누끼스티커 · 하늘", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-01.jpg", thumb: "assets/perks/thumb/perks-phone-01.jpg", file: "assets/perks/phone/perks-phone-01.jpg", name: "지성_폰배경화면_01_모눈_누끼스티커_하늘.jpg" },
      { title: "크라프트 다꾸 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-02.jpg", thumb: "assets/perks/thumb/perks-phone-02.jpg", file: "assets/perks/phone/perks-phone-02.jpg", name: "지성_폰배경화면_02_크라프트_다꾸_크림.jpg" },
      { title: "필름스트립 레드펜 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-03.jpg", thumb: "assets/perks/thumb/perks-phone-03.jpg", file: "assets/perks/phone/perks-phone-03.jpg", name: "지성_폰배경화면_03_필름스트립_레드펜_크림.jpg" },
      { title: "딥톤 우표콜라주 · 포레스트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-04.jpg", thumb: "assets/perks/thumb/perks-phone-04.jpg", file: "assets/perks/phone/perks-phone-04.jpg", name: "지성_폰배경화면_04_딥톤_우표콜라주_포레스트.jpg" },
      { title: "흑백 컬러팝 · 차콜", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-05.jpg", thumb: "assets/perks/thumb/perks-phone-05.jpg", file: "assets/perks/phone/perks-phone-05.jpg", name: "지성_폰배경화면_05_흑백_컬러팝_차콜.jpg" },
      { title: "키치 스티커팩 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-06.jpg", thumb: "assets/perks/thumb/perks-phone-06.jpg", file: "assets/perks/phone/perks-phone-06.jpg", name: "지성_폰배경화면_06_키치_스티커팩_블러시.jpg" },
      { title: "아치 에디토리얼 · 민트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-07.jpg", thumb: "assets/perks/thumb/perks-phone-07.jpg", file: "assets/perks/phone/perks-phone-07.jpg", name: "지성_폰배경화면_07_아치_에디토리얼_민트.jpg" },
      { title: "폴라로이드 보드 · 카나리", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-08.jpg", thumb: "assets/perks/thumb/perks-phone-08.jpg", file: "assets/perks/phone/perks-phone-08.jpg", name: "지성_폰배경화면_08_폴라로이드_보드_카나리.jpg" },
      { title: "모눈 누끼스티커 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-09.jpg", thumb: "assets/perks/thumb/perks-phone-09.jpg", file: "assets/perks/phone/perks-phone-09.jpg", name: "지성_폰배경화면_09_모눈_누끼스티커_블러시.jpg" },
      { title: "크라프트 다꾸 · 피치", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-10.jpg", thumb: "assets/perks/thumb/perks-phone-10.jpg", file: "assets/perks/phone/perks-phone-10.jpg", name: "지성_폰배경화면_10_크라프트_다꾸_피치.jpg" },
      { title: "필름스트립 레드펜 · 하늘", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-11.jpg", thumb: "assets/perks/thumb/perks-phone-11.jpg", file: "assets/perks/phone/perks-phone-11.jpg", name: "지성_폰배경화면_11_필름스트립_레드펜_하늘.jpg" },
      { title: "딥톤 우표콜라주 · 와인", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-12.jpg", thumb: "assets/perks/thumb/perks-phone-12.jpg", file: "assets/perks/phone/perks-phone-12.jpg", name: "지성_폰배경화면_12_딥톤_우표콜라주_와인.jpg" },
      { title: "흑백 컬러팝 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-13.jpg", thumb: "assets/perks/thumb/perks-phone-13.jpg", file: "assets/perks/phone/perks-phone-13.jpg", name: "지성_폰배경화면_13_흑백_컬러팝_크림.jpg" },
      { title: "키치 스티커팩 · 민트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-14.jpg", thumb: "assets/perks/thumb/perks-phone-14.jpg", file: "assets/perks/phone/perks-phone-14.jpg", name: "지성_폰배경화면_14_키치_스티커팩_민트.jpg" },
      { title: "아치 에디토리얼 · 라일락", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-15.jpg", thumb: "assets/perks/thumb/perks-phone-15.jpg", file: "assets/perks/phone/perks-phone-15.jpg", name: "지성_폰배경화면_15_아치_에디토리얼_라일락.jpg" },
      { title: "폴라로이드 보드 · 피치", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-16.jpg", thumb: "assets/perks/thumb/perks-phone-16.jpg", file: "assets/perks/phone/perks-phone-16.jpg", name: "지성_폰배경화면_16_폴라로이드_보드_피치.jpg" },
      { title: "모눈 누끼스티커 · 라일락", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-17.jpg", thumb: "assets/perks/thumb/perks-phone-17.jpg", file: "assets/perks/phone/perks-phone-17.jpg", name: "지성_폰배경화면_17_모눈_누끼스티커_라일락.jpg" },
      { title: "크라프트 다꾸 · 민트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-18.jpg", thumb: "assets/perks/thumb/perks-phone-18.jpg", file: "assets/perks/phone/perks-phone-18.jpg", name: "지성_폰배경화면_18_크라프트_다꾸_민트.jpg" },
      { title: "필름스트립 레드펜 · 체리", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-19.jpg", thumb: "assets/perks/thumb/perks-phone-19.jpg", file: "assets/perks/phone/perks-phone-19.jpg", name: "지성_폰배경화면_19_필름스트립_레드펜_체리.jpg" },
      { title: "딥톤 우표콜라주 · 네이비", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-20.jpg", thumb: "assets/perks/thumb/perks-phone-20.jpg", file: "assets/perks/phone/perks-phone-20.jpg", name: "지성_폰배경화면_20_딥톤_우표콜라주_네이비.jpg" },
      { title: "흑백 컬러팝 · 하늘", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-21.jpg", thumb: "assets/perks/thumb/perks-phone-21.jpg", file: "assets/perks/phone/perks-phone-21.jpg", name: "지성_폰배경화면_21_흑백_컬러팝_하늘.jpg" },
      { title: "키치 스티커팩 · 카나리", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-22.jpg", thumb: "assets/perks/thumb/perks-phone-22.jpg", file: "assets/perks/phone/perks-phone-22.jpg", name: "지성_폰배경화면_22_키치_스티커팩_카나리.jpg" },
      { title: "아치 에디토리얼 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-23.jpg", thumb: "assets/perks/thumb/perks-phone-23.jpg", file: "assets/perks/phone/perks-phone-23.jpg", name: "지성_폰배경화면_23_아치_에디토리얼_크림.jpg" },
      { title: "폴라로이드 보드 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-24.jpg", thumb: "assets/perks/thumb/perks-phone-24.jpg", file: "assets/perks/phone/perks-phone-24.jpg", name: "지성_폰배경화면_24_폴라로이드_보드_블러시.jpg" },
      { title: "모눈 누끼스티커 · 카나리", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-25.jpg", thumb: "assets/perks/thumb/perks-phone-25.jpg", file: "assets/perks/phone/perks-phone-25.jpg", name: "지성_폰배경화면_25_모눈_누끼스티커_카나리.jpg" },
      { title: "크라프트 다꾸 · 하늘", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-26.jpg", thumb: "assets/perks/thumb/perks-phone-26.jpg", file: "assets/perks/phone/perks-phone-26.jpg", name: "지성_폰배경화면_26_크라프트_다꾸_하늘.jpg" },
      { title: "필름스트립 레드펜 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-27.jpg", thumb: "assets/perks/thumb/perks-phone-27.jpg", file: "assets/perks/phone/perks-phone-27.jpg", name: "지성_폰배경화면_27_필름스트립_레드펜_블러시.jpg" },
      { title: "딥톤 우표콜라주 · 차콜", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-28.jpg", thumb: "assets/perks/thumb/perks-phone-28.jpg", file: "assets/perks/phone/perks-phone-28.jpg", name: "지성_폰배경화면_28_딥톤_우표콜라주_차콜.jpg" },
      { title: "흑백 컬러팝 · 라일락", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-29.jpg", thumb: "assets/perks/thumb/perks-phone-29.jpg", file: "assets/perks/phone/perks-phone-29.jpg", name: "지성_폰배경화면_29_흑백_컬러팝_라일락.jpg" },
      { title: "키치 스티커팩 · 피치", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-30.jpg", thumb: "assets/perks/thumb/perks-phone-30.jpg", file: "assets/perks/phone/perks-phone-30.jpg", name: "지성_폰배경화면_30_키치_스티커팩_피치.jpg" },
      { title: "아치 에디토리얼 · 체리", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-31.jpg", thumb: "assets/perks/thumb/perks-phone-31.jpg", file: "assets/perks/phone/perks-phone-31.jpg", name: "지성_폰배경화면_31_아치_에디토리얼_체리.jpg" },
      { title: "폴라로이드 보드 · 민트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-32.jpg", thumb: "assets/perks/thumb/perks-phone-32.jpg", file: "assets/perks/phone/perks-phone-32.jpg", name: "지성_폰배경화면_32_폴라로이드_보드_민트.jpg" },
      { title: "모눈 누끼스티커 · 피치", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-33.jpg", thumb: "assets/perks/thumb/perks-phone-33.jpg", file: "assets/perks/phone/perks-phone-33.jpg", name: "지성_폰배경화면_33_모눈_누끼스티커_피치.jpg" },
      { title: "크라프트 다꾸 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-34.jpg", thumb: "assets/perks/thumb/perks-phone-34.jpg", file: "assets/perks/phone/perks-phone-34.jpg", name: "지성_폰배경화면_34_크라프트_다꾸_블러시.jpg" },
      { title: "필름스트립 레드펜 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-35.jpg", thumb: "assets/perks/thumb/perks-phone-35.jpg", file: "assets/perks/phone/perks-phone-35.jpg", name: "지성_폰배경화면_35_필름스트립_레드펜_크림.jpg" },
      { title: "딥톤 우표콜라주 · 포레스트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-36.jpg", thumb: "assets/perks/thumb/perks-phone-36.jpg", file: "assets/perks/phone/perks-phone-36.jpg", name: "지성_폰배경화면_36_딥톤_우표콜라주_포레스트.jpg" },
      { title: "흑백 컬러팝 · 체리", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-37.jpg", thumb: "assets/perks/thumb/perks-phone-37.jpg", file: "assets/perks/phone/perks-phone-37.jpg", name: "지성_폰배경화면_37_흑백_컬러팝_체리.jpg" },
      { title: "키치 스티커팩 · 라일락", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-38.jpg", thumb: "assets/perks/thumb/perks-phone-38.jpg", file: "assets/perks/phone/perks-phone-38.jpg", name: "지성_폰배경화면_38_키치_스티커팩_라일락.jpg" },
      { title: "아치 에디토리얼 · 하늘", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-39.jpg", thumb: "assets/perks/thumb/perks-phone-39.jpg", file: "assets/perks/phone/perks-phone-39.jpg", name: "지성_폰배경화면_39_아치_에디토리얼_하늘.jpg" },
      { title: "폴라로이드 보드 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-40.jpg", thumb: "assets/perks/thumb/perks-phone-40.jpg", file: "assets/perks/phone/perks-phone-40.jpg", name: "지성_폰배경화면_40_폴라로이드_보드_크림.jpg" }
    ],
    perksTablet: [
      { title: "무드보드 · 하늘", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-01.jpg", thumb: "assets/perks/thumb/perks-tablet-01.jpg", file: "assets/perks/tablet/perks-tablet-01.jpg", name: "지성_태블릿배경화면_01_무드보드_하늘.jpg" },
      { title: "필름 스트립 · 크림", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-02.jpg", thumb: "assets/perks/thumb/perks-tablet-02.jpg", file: "assets/perks/tablet/perks-tablet-02.jpg", name: "지성_태블릿배경화면_02_필름_스트립_크림.jpg" },
      { title: "우표 콜라주 · 포레스트", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-03.jpg", thumb: "assets/perks/thumb/perks-tablet-03.jpg", file: "assets/perks/tablet/perks-tablet-03.jpg", name: "지성_태블릿배경화면_03_우표_콜라주_포레스트.jpg" },
      { title: "스플릿 패널 · 블러시", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-04.jpg", thumb: "assets/perks/thumb/perks-tablet-04.jpg", file: "assets/perks/tablet/perks-tablet-04.jpg", name: "지성_태블릿배경화면_04_스플릿_패널_블러시.jpg" },
      { title: "커버 스티커 · 민트", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-05.jpg", thumb: "assets/perks/thumb/perks-tablet-05.jpg", file: "assets/perks/tablet/perks-tablet-05.jpg", name: "지성_태블릿배경화면_05_커버_스티커_민트.jpg" },
      { title: "아치 트리오 · 카나리", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-06.jpg", thumb: "assets/perks/thumb/perks-tablet-06.jpg", file: "assets/perks/tablet/perks-tablet-06.jpg", name: "지성_태블릿배경화면_06_아치_트리오_카나리.jpg" },
      { title: "흑백 컬러팝 · 차콜", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-07.jpg", thumb: "assets/perks/thumb/perks-tablet-07.jpg", file: "assets/perks/tablet/perks-tablet-07.jpg", name: "지성_태블릿배경화면_07_흑백_컬러팝_차콜.jpg" },
      { title: "모눈 누끼스티커 · 라일락", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-08.jpg", thumb: "assets/perks/thumb/perks-tablet-08.jpg", file: "assets/perks/tablet/perks-tablet-08.jpg", name: "지성_태블릿배경화면_08_모눈_누끼스티커_라일락.jpg" },
      { title: "크라프트 다꾸 · 크림", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-09.jpg", thumb: "assets/perks/thumb/perks-tablet-09.jpg", file: "assets/perks/tablet/perks-tablet-09.jpg", name: "지성_태블릿배경화면_09_크라프트_다꾸_크림.jpg" },
      { title: "폴라로이드 보드 · 블러시", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-10.jpg", thumb: "assets/perks/thumb/perks-tablet-10.jpg", file: "assets/perks/tablet/perks-tablet-10.jpg", name: "지성_태블릿배경화면_10_폴라로이드_보드_블러시.jpg" },
      { title: "무드보드 · 피치", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-11.jpg", thumb: "assets/perks/thumb/perks-tablet-11.jpg", file: "assets/perks/tablet/perks-tablet-11.jpg", name: "지성_태블릿배경화면_11_무드보드_피치.jpg" },
      { title: "필름 스트립 · 하늘", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-12.jpg", thumb: "assets/perks/thumb/perks-tablet-12.jpg", file: "assets/perks/tablet/perks-tablet-12.jpg", name: "지성_태블릿배경화면_12_필름_스트립_하늘.jpg" },
      { title: "우표 콜라주 · 와인", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-13.jpg", thumb: "assets/perks/thumb/perks-tablet-13.jpg", file: "assets/perks/tablet/perks-tablet-13.jpg", name: "지성_태블릿배경화면_13_우표_콜라주_와인.jpg" },
      { title: "스플릿 패널 · 민트", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-14.jpg", thumb: "assets/perks/thumb/perks-tablet-14.jpg", file: "assets/perks/tablet/perks-tablet-14.jpg", name: "지성_태블릿배경화면_14_스플릿_패널_민트.jpg" },
      { title: "커버 스티커 · 카나리", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-15.jpg", thumb: "assets/perks/thumb/perks-tablet-15.jpg", file: "assets/perks/tablet/perks-tablet-15.jpg", name: "지성_태블릿배경화면_15_커버_스티커_카나리.jpg" },
      { title: "아치 트리오 · 크림", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-16.jpg", thumb: "assets/perks/thumb/perks-tablet-16.jpg", file: "assets/perks/tablet/perks-tablet-16.jpg", name: "지성_태블릿배경화면_16_아치_트리오_크림.jpg" },
      { title: "흑백 컬러팝 · 네이비", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-17.jpg", thumb: "assets/perks/thumb/perks-tablet-17.jpg", file: "assets/perks/tablet/perks-tablet-17.jpg", name: "지성_태블릿배경화면_17_흑백_컬러팝_네이비.jpg" },
      { title: "모눈 누끼스티커 · 하늘", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-18.jpg", thumb: "assets/perks/thumb/perks-tablet-18.jpg", file: "assets/perks/tablet/perks-tablet-18.jpg", name: "지성_태블릿배경화면_18_모눈_누끼스티커_하늘.jpg" },
      { title: "크라프트 다꾸 · 피치", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-19.jpg", thumb: "assets/perks/thumb/perks-tablet-19.jpg", file: "assets/perks/tablet/perks-tablet-19.jpg", name: "지성_태블릿배경화면_19_크라프트_다꾸_피치.jpg" },
      { title: "폴라로이드 보드 · 민트", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-20.jpg", thumb: "assets/perks/thumb/perks-tablet-20.jpg", file: "assets/perks/tablet/perks-tablet-20.jpg", name: "지성_태블릿배경화면_20_폴라로이드_보드_민트.jpg" },
      { title: "모눈 누끼스티커 · 하늘", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-21.jpg", thumb: "assets/perks/thumb/perks-tablet-21.jpg", file: "assets/perks/tablet/perks-tablet-21.jpg", name: "지성_태블릿배경화면_21_모눈_누끼스티커_하늘.jpg" },
      { title: "무드보드 · 크림", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-22.jpg", thumb: "assets/perks/thumb/perks-tablet-22.jpg", file: "assets/perks/tablet/perks-tablet-22.jpg", name: "지성_태블릿배경화면_22_무드보드_크림.jpg" },
      { title: "폴라로이드 보드 · 블러시", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-23.jpg", thumb: "assets/perks/thumb/perks-tablet-23.jpg", file: "assets/perks/tablet/perks-tablet-23.jpg", name: "지성_태블릿배경화면_23_폴라로이드_보드_블러시.jpg" },
      { title: "커버 스티커 · 라일락", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-24.jpg", thumb: "assets/perks/thumb/perks-tablet-24.jpg", file: "assets/perks/tablet/perks-tablet-24.jpg", name: "지성_태블릿배경화면_24_커버_스티커_라일락.jpg" },
      { title: "아치 트리오 · 민트", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-25.jpg", thumb: "assets/perks/thumb/perks-tablet-25.jpg", file: "assets/perks/tablet/perks-tablet-25.jpg", name: "지성_태블릿배경화면_25_아치_트리오_민트.jpg" },
      { title: "필름 스트립 · 카나리", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-26.jpg", thumb: "assets/perks/thumb/perks-tablet-26.jpg", file: "assets/perks/tablet/perks-tablet-26.jpg", name: "지성_태블릿배경화면_26_필름_스트립_카나리.jpg" },
      { title: "딥톤 우표콜라주 · 포레스트", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-27.jpg", thumb: "assets/perks/thumb/perks-tablet-27.jpg", file: "assets/perks/tablet/perks-tablet-27.jpg", name: "지성_태블릿배경화면_27_딥톤_우표콜라주_포레스트.jpg" },
      { title: "스플릿 패널 · 피치", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-28.jpg", thumb: "assets/perks/thumb/perks-tablet-28.jpg", file: "assets/perks/tablet/perks-tablet-28.jpg", name: "지성_태블릿배경화면_28_스플릿_패널_피치.jpg" },
      { title: "크라프트 다꾸 · 크림", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-29.jpg", thumb: "assets/perks/thumb/perks-tablet-29.jpg", file: "assets/perks/tablet/perks-tablet-29.jpg", name: "지성_태블릿배경화면_29_크라프트_다꾸_크림.jpg" },
      { title: "흑백 컬러팝 · 차콜", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-30.jpg", thumb: "assets/perks/thumb/perks-tablet-30.jpg", file: "assets/perks/tablet/perks-tablet-30.jpg", name: "지성_태블릿배경화면_30_흑백_컬러팝_차콜.jpg" },
      { title: "모눈 누끼스티커 · 블러시", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-31.jpg", thumb: "assets/perks/thumb/perks-tablet-31.jpg", file: "assets/perks/tablet/perks-tablet-31.jpg", name: "지성_태블릿배경화면_31_모눈_누끼스티커_블러시.jpg" },
      { title: "무드보드 · 민트", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-32.jpg", thumb: "assets/perks/thumb/perks-tablet-32.jpg", file: "assets/perks/tablet/perks-tablet-32.jpg", name: "지성_태블릿배경화면_32_무드보드_민트.jpg" },
      { title: "폴라로이드 보드 · 카나리", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-33.jpg", thumb: "assets/perks/thumb/perks-tablet-33.jpg", file: "assets/perks/tablet/perks-tablet-33.jpg", name: "지성_태블릿배경화면_33_폴라로이드_보드_카나리.jpg" },
      { title: "커버 스티커 · 하늘", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-34.jpg", thumb: "assets/perks/thumb/perks-tablet-34.jpg", file: "assets/perks/tablet/perks-tablet-34.jpg", name: "지성_태블릿배경화면_34_커버_스티커_하늘.jpg" },
      { title: "아치 트리오 · 크림", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-35.jpg", thumb: "assets/perks/thumb/perks-tablet-35.jpg", file: "assets/perks/tablet/perks-tablet-35.jpg", name: "지성_태블릿배경화면_35_아치_트리오_크림.jpg" },
      { title: "필름 스트립 · 피치", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-36.jpg", thumb: "assets/perks/thumb/perks-tablet-36.jpg", file: "assets/perks/tablet/perks-tablet-36.jpg", name: "지성_태블릿배경화면_36_필름_스트립_피치.jpg" },
      { title: "딥톤 우표콜라주 · 와인", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-37.jpg", thumb: "assets/perks/thumb/perks-tablet-37.jpg", file: "assets/perks/tablet/perks-tablet-37.jpg", name: "지성_태블릿배경화면_37_딥톤_우표콜라주_와인.jpg" },
      { title: "스플릿 패널 · 라일락", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-38.jpg", thumb: "assets/perks/thumb/perks-tablet-38.jpg", file: "assets/perks/tablet/perks-tablet-38.jpg", name: "지성_태블릿배경화면_38_스플릿_패널_라일락.jpg" },
      { title: "크라프트 다꾸 · 하늘", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-39.jpg", thumb: "assets/perks/thumb/perks-tablet-39.jpg", file: "assets/perks/tablet/perks-tablet-39.jpg", name: "지성_태블릿배경화면_39_크라프트_다꾸_하늘.jpg" },
      { title: "흑백 컬러팝 · 체리", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-40.jpg", thumb: "assets/perks/thumb/perks-tablet-40.jpg", file: "assets/perks/tablet/perks-tablet-40.jpg", name: "지성_태블릿배경화면_40_흑백_컬러팝_체리.jpg" }
    ]
  },

  /* 나눔존 체험용 예시 (관리자에서 지울 수 있어요) */
  shareSamples: [
    {
      id: 'share-sample-1', nick: '현진이목소리감별사', title: '한 포토카드 2장 나눔',
      body: '앨범 포카 중복이라 나눔해요. 편하게 DM 주세요!', give: '포토카드 2장',
      photos: ['assets/sample/share-1.jpg'],
      contact: { instagram: 'hyunjinvoice' }, password: '0914', status: 'approved', sample: true,
      createdAt: '2026-12-01T10:12:00+09:00'
    },
    {
      id: 'share-sample-2', nick: '현진이목소리감별사', title: '스키주 미니 인형 나눔',
      body: '책상 정리하면서 나눔합니다. 반택비만 부담해 주세요.', give: '미니 인형 1개',
      photos: ['assets/sample/share-2.jpg'],
      contact: { x: 'hyunjinvoice' }, password: '0914', status: 'approved', sample: true,
      createdAt: '2026-12-02T19:40:00+09:00'
    }
  ]
};
