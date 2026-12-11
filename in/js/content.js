/* ==========================================================================
   빵집 정인 0208 · 기본 콘텐츠 (관리자 → 메뉴 글씨 / 게시글에서 모두 수정 가능)
   ========================================================================== */
window.IN = window.IN || {};

IN.CONTENT = {
  /* 격자 메뉴 · 사이드 메뉴 (아이콘 · 이름 · 부제) */
  menu: {
    make:     { icon: '🎨', label: '템플릿 만들기', desc: '사진·스티커로 직접 꾸미기', sub: '' },
    zone:     { icon: '🏆', label: '템플릿 자랑존', desc: '스테이 작품 구경하기', sub: '' },
    wall:     { icon: '💌', label: '정인이 생일 축하해주기', desc: '스테이들의 축하 모아보기', sub: '' },
    gallery:  { icon: '📸', label: '정인이 갤러리', desc: '공식·인스타 사진 모음', sub: '' },
    perks:    { icon: '🎁', label: '디지털 특전', desc: '폰·태블릿 배경화면 80종', sub: '' },
    cams:     { icon: '🎬', label: '무대 직캠', desc: '레전드 무대 모아보기', sub: '' },
    playlist: { icon: '🎧', label: '보컬 / 플리', desc: '킬링파트 & 자작곡', sub: '' },
    share:    { icon: '🤝', label: '나눔존', desc: '스테이끼리 나눔해요', sub: '' }
  },

  /* 각 화면의 제목 · 설명 */
  views: {
    make: { eyebrow: 'STORY TEMPLATE', title: '🎨 생일 스토리 템플릿 만들기', desc: '마음에 드는 템플릿을 고르고 사진을 채운 뒤, 다꾸 스티커로 자유롭게 꾸며 보세요. 완성한 스토리는 1080×1920 이미지로 저장하거나 자랑존에 올릴 수 있어요.' },
    zone: { eyebrow: 'SHOWCASE', title: '🏆 템플릿 자랑존', desc: '스테이들이 만든 생일 스토리를 구경하고 하트를 눌러 주세요. 내가 만든 템플릿도 닉네임과 4자리 비밀번호로 바로 올릴 수 있어요.' },
    wall: { eyebrow: 'MESSAGE', title: '💌 정인이 생일 축하해주기', desc: '정인에게 생일 축하 인사를 남겨 주세요. 남긴 글은 모두에게 보여요.' },
    gallery: { eyebrow: 'PHOTO GALLERY', title: '📸 정인이 갤러리', desc: '정인의 사진을 모아 두는 곳이에요. 사진을 누르면 크게 보고 저장할 수 있어요.' },
    perks: { eyebrow: 'DIGITAL GIFT', title: '🎁 디지털 생카 특전', desc: '정인 셀카를 누끼 스티커·다꾸·필름·우표 콜라주로 꾸민 배경화면 80종. 핸드폰 40종 · 태블릿 40종을 바로 저장해 보세요. (사진 출처: 정인·Stray Kids 공식 인스타그램)' },
    cams: { eyebrow: 'FANCAM', title: '🎬 무대 직캠 모음', desc: '정인의 무대를 모아 봤어요. 카드를 누르면 유튜브로 이어져요.' },
    playlist: { eyebrow: 'VOCAL & PLAYLIST', title: '🎧 보컬 · 플리', desc: '정인의 목소리를 모아 들을 수 있는 코너예요. 카드를 누르면 유튜브로 이어져요.' },
    share: { eyebrow: 'GIVE & SHARE', title: '🤝 나눔존', desc: '스테이끼리 포토카드·인형·굿즈를 나눠요. 회원가입 없이 등록하고, 관리자 확인 뒤 공개돼요.' }
  },

  /* 게시글 — 갤러리 / 직캠 / 플리 / 특전 */
  posts: {
    gallery: [
      { src: 'assets/sample/gallery-1.jpg', title: '아기빵', sample: true },
      { src: 'assets/sample/gallery-2.jpg', title: '사막여우', sample: true },
      { src: 'assets/sample/gallery-3.jpg', title: '크림라떼', sample: true },
      { src: 'assets/sample/gallery-4.jpg', title: '생일 케이크', sample: true }
    ],
    cams: [
      { title: '정인 직캠 · 준비 중', note: '관리자가 유튜브 링크를 추가하면 바로 보여요', search: 'https://www.youtube.com/results?search_query=%EC%95%84%EC%9D%B4%EC%97%94+I.N+%EC%A7%81%EC%BA%A0', placeholder: true },
      { title: '보컬 무대 · 준비 중', note: '유튜브 링크를 붙이면 썸네일이 자동으로 나와요', search: 'https://www.youtube.com/results?search_query=%EC%95%84%EC%9D%B4%EC%97%94+%EB%B3%B4%EC%BB%AC', placeholder: true },
      { title: 'M2 직캠 · 준비 중', note: 'M2 · SBS 등 공식 채널 영상을 추가해 주세요', search: 'https://www.youtube.com/@M2', placeholder: true }
    ],
    playlist: [
      { title: '정인 보컬 플리 · 준비 중', note: '정인의 노래를 추가해 주세요', search: 'https://www.youtube.com/results?search_query=%EC%95%84%EC%9D%B4%EC%97%94+%EB%85%B8%EB%9E%98', placeholder: true },
      { title: 'SKZ-PLAYER · 준비 중', note: 'SKZ-PLAYER 영상을 추가해 주세요', search: 'https://www.youtube.com/results?search_query=SKZ-PLAYER+I.N', placeholder: true },
      { title: 'SKZ-RECORD · 준비 중', note: 'SKZ-RECORD 영상을 추가해 주세요', search: 'https://www.youtube.com/results?search_query=SKZ-RECORD+I.N', placeholder: true }
    ],
    perksPhone: [
      { title: "모눈 누끼 스티커 · 스카이", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-01.jpg", thumb: "assets/perks/thumb/perks-phone-01.jpg", file: "assets/perks/phone/perks-phone-01.jpg", name: "정인_폰배경화면_01_모눈 누끼 스티커_스카이.jpg" },
      { title: "크라프트 다꾸 · 크라프트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-02.jpg", thumb: "assets/perks/thumb/perks-phone-02.jpg", file: "assets/perks/phone/perks-phone-02.jpg", name: "정인_폰배경화면_02_크라프트 다꾸_크라프트.jpg" },
      { title: "빈티지 필름 · 누아르", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-03.jpg", thumb: "assets/perks/thumb/perks-phone-03.jpg", file: "assets/perks/phone/perks-phone-03.jpg", name: "정인_폰배경화면_03_빈티지 필름_누아르.jpg" },
      { title: "우표 콜라주 · 딥그린", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-04.jpg", thumb: "assets/perks/thumb/perks-phone-04.jpg", file: "assets/perks/phone/perks-phone-04.jpg", name: "정인_폰배경화면_04_우표 콜라주_딥그린.jpg" },
      { title: "흑백 컬러팝 · 누아르", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-05.jpg", thumb: "assets/perks/thumb/perks-phone-05.jpg", file: "assets/perks/phone/perks-phone-05.jpg", name: "정인_폰배경화면_05_흑백 컬러팝_누아르.jpg" },
      { title: "체커 키치 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-06.jpg", thumb: "assets/perks/thumb/perks-phone-06.jpg", file: "assets/perks/phone/perks-phone-06.jpg", name: "정인_폰배경화면_06_체커 키치_블러시.jpg" },
      { title: "에디토리얼 아치 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-07.jpg", thumb: "assets/perks/thumb/perks-phone-07.jpg", file: "assets/perks/phone/perks-phone-07.jpg", name: "정인_폰배경화면_07_에디토리얼 아치_세이지.jpg" },
      { title: "스티커 보더 · 피치", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-08.jpg", thumb: "assets/perks/thumb/perks-phone-08.jpg", file: "assets/perks/phone/perks-phone-08.jpg", name: "정인_폰배경화면_08_스티커 보더_피치.jpg" },
      { title: "모눈 누끼 스티커 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-09.jpg", thumb: "assets/perks/thumb/perks-phone-09.jpg", file: "assets/perks/phone/perks-phone-09.jpg", name: "정인_폰배경화면_09_모눈 누끼 스티커_버터.jpg" },
      { title: "크라프트 다꾸 · 피치", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-10.jpg", thumb: "assets/perks/thumb/perks-phone-10.jpg", file: "assets/perks/phone/perks-phone-10.jpg", name: "정인_폰배경화면_10_크라프트 다꾸_피치.jpg" },
      { title: "빈티지 필름 · 체리", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-11.jpg", thumb: "assets/perks/thumb/perks-phone-11.jpg", file: "assets/perks/phone/perks-phone-11.jpg", name: "정인_폰배경화면_11_빈티지 필름_체리.jpg" },
      { title: "우표 콜라주 · 딥와인", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-12.jpg", thumb: "assets/perks/thumb/perks-phone-12.jpg", file: "assets/perks/phone/perks-phone-12.jpg", name: "정인_폰배경화면_12_우표 콜라주_딥와인.jpg" },
      { title: "흑백 컬러팝 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-13.jpg", thumb: "assets/perks/thumb/perks-phone-13.jpg", file: "assets/perks/phone/perks-phone-13.jpg", name: "정인_폰배경화면_13_흑백 컬러팝_블러시.jpg" },
      { title: "체커 키치 · 민트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-14.jpg", thumb: "assets/perks/thumb/perks-phone-14.jpg", file: "assets/perks/phone/perks-phone-14.jpg", name: "정인_폰배경화면_14_체커 키치_민트.jpg" },
      { title: "에디토리얼 아치 · 스카이", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-15.jpg", thumb: "assets/perks/thumb/perks-phone-15.jpg", file: "assets/perks/phone/perks-phone-15.jpg", name: "정인_폰배경화면_15_에디토리얼 아치_스카이.jpg" },
      { title: "스티커 보더 · 라일락", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-16.jpg", thumb: "assets/perks/thumb/perks-phone-16.jpg", file: "assets/perks/phone/perks-phone-16.jpg", name: "정인_폰배경화면_16_스티커 보더_라일락.jpg" },
      { title: "모눈 누끼 스티커 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-17.jpg", thumb: "assets/perks/thumb/perks-phone-17.jpg", file: "assets/perks/phone/perks-phone-17.jpg", name: "정인_폰배경화면_17_모눈 누끼 스티커_블러시.jpg" },
      { title: "크라프트 다꾸 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-18.jpg", thumb: "assets/perks/thumb/perks-phone-18.jpg", file: "assets/perks/phone/perks-phone-18.jpg", name: "정인_폰배경화면_18_크라프트 다꾸_세이지.jpg" },
      { title: "빈티지 필름 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-19.jpg", thumb: "assets/perks/thumb/perks-phone-19.jpg", file: "assets/perks/phone/perks-phone-19.jpg", name: "정인_폰배경화면_19_빈티지 필름_세이지.jpg" },
      { title: "우표 콜라주 · 코발트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-20.jpg", thumb: "assets/perks/thumb/perks-phone-20.jpg", file: "assets/perks/phone/perks-phone-20.jpg", name: "정인_폰배경화면_20_우표 콜라주_코발트.jpg" },
      { title: "흑백 컬러팝 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-21.jpg", thumb: "assets/perks/thumb/perks-phone-21.jpg", file: "assets/perks/phone/perks-phone-21.jpg", name: "정인_폰배경화면_21_흑백 컬러팝_세이지.jpg" },
      { title: "체커 키치 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-22.jpg", thumb: "assets/perks/thumb/perks-phone-22.jpg", file: "assets/perks/phone/perks-phone-22.jpg", name: "정인_폰배경화면_22_체커 키치_버터.jpg" },
      { title: "에디토리얼 아치 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-23.jpg", thumb: "assets/perks/thumb/perks-phone-23.jpg", file: "assets/perks/phone/perks-phone-23.jpg", name: "정인_폰배경화면_23_에디토리얼 아치_블러시.jpg" },
      { title: "스티커 보더 · 민트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-24.jpg", thumb: "assets/perks/thumb/perks-phone-24.jpg", file: "assets/perks/phone/perks-phone-24.jpg", name: "정인_폰배경화면_24_스티커 보더_민트.jpg" },
      { title: "모눈 누끼 스티커 · 민트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-25.jpg", thumb: "assets/perks/thumb/perks-phone-25.jpg", file: "assets/perks/phone/perks-phone-25.jpg", name: "정인_폰배경화면_25_모눈 누끼 스티커_민트.jpg" },
      { title: "크라프트 다꾸 · 체리", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-26.jpg", thumb: "assets/perks/thumb/perks-phone-26.jpg", file: "assets/perks/phone/perks-phone-26.jpg", name: "정인_폰배경화면_26_크라프트 다꾸_체리.jpg" },
      { title: "빈티지 필름 · 피치", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-27.jpg", thumb: "assets/perks/thumb/perks-phone-27.jpg", file: "assets/perks/phone/perks-phone-27.jpg", name: "정인_폰배경화면_27_빈티지 필름_피치.jpg" },
      { title: "우표 콜라주 · 딥그린", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-28.jpg", thumb: "assets/perks/thumb/perks-phone-28.jpg", file: "assets/perks/phone/perks-phone-28.jpg", name: "정인_폰배경화면_28_우표 콜라주_딥그린.jpg" },
      { title: "흑백 컬러팝 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-29.jpg", thumb: "assets/perks/thumb/perks-phone-29.jpg", file: "assets/perks/phone/perks-phone-29.jpg", name: "정인_폰배경화면_29_흑백 컬러팝_버터.jpg" },
      { title: "체커 키치 · 라일락", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-30.jpg", thumb: "assets/perks/thumb/perks-phone-30.jpg", file: "assets/perks/phone/perks-phone-30.jpg", name: "정인_폰배경화면_30_체커 키치_라일락.jpg" },
      { title: "에디토리얼 아치 · 민트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-31.jpg", thumb: "assets/perks/thumb/perks-phone-31.jpg", file: "assets/perks/phone/perks-phone-31.jpg", name: "정인_폰배경화면_31_에디토리얼 아치_민트.jpg" },
      { title: "스티커 보더 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-32.jpg", thumb: "assets/perks/thumb/perks-phone-32.jpg", file: "assets/perks/phone/perks-phone-32.jpg", name: "정인_폰배경화면_32_스티커 보더_버터.jpg" },
      { title: "모눈 누끼 스티커 · 라일락", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-33.jpg", thumb: "assets/perks/thumb/perks-phone-33.jpg", file: "assets/perks/phone/perks-phone-33.jpg", name: "정인_폰배경화면_33_모눈 누끼 스티커_라일락.jpg" },
      { title: "크라프트 다꾸 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-34.jpg", thumb: "assets/perks/thumb/perks-phone-34.jpg", file: "assets/perks/phone/perks-phone-34.jpg", name: "정인_폰배경화면_34_크라프트 다꾸_버터.jpg" },
      { title: "빈티지 필름 · 크라프트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-35.jpg", thumb: "assets/perks/thumb/perks-phone-35.jpg", file: "assets/perks/phone/perks-phone-35.jpg", name: "정인_폰배경화면_35_빈티지 필름_크라프트.jpg" },
      { title: "우표 콜라주 · 딥와인", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-36.jpg", thumb: "assets/perks/thumb/perks-phone-36.jpg", file: "assets/perks/phone/perks-phone-36.jpg", name: "정인_폰배경화면_36_우표 콜라주_딥와인.jpg" },
      { title: "흑백 컬러팝 · 피치", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-37.jpg", thumb: "assets/perks/thumb/perks-phone-37.jpg", file: "assets/perks/phone/perks-phone-37.jpg", name: "정인_폰배경화면_37_흑백 컬러팝_피치.jpg" },
      { title: "체커 키치 · 피치", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-38.jpg", thumb: "assets/perks/thumb/perks-phone-38.jpg", file: "assets/perks/phone/perks-phone-38.jpg", name: "정인_폰배경화면_38_체커 키치_피치.jpg" },
      { title: "에디토리얼 아치 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-39.jpg", thumb: "assets/perks/thumb/perks-phone-39.jpg", file: "assets/perks/phone/perks-phone-39.jpg", name: "정인_폰배경화면_39_에디토리얼 아치_버터.jpg" },
      { title: "스티커 보더 · 스카이", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-40.jpg", thumb: "assets/perks/thumb/perks-phone-40.jpg", file: "assets/perks/phone/perks-phone-40.jpg", name: "정인_폰배경화면_40_스티커 보더_스카이.jpg" }
    ],
    perksTablet: [
      { title: "우표 콜라주 · 딥그린", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-01.jpg", thumb: "assets/perks/thumb/perks-tablet-01.jpg", file: "assets/perks/tablet/perks-tablet-01.jpg", name: "정인_태블릿배경화면_01_우표 콜라주_딥그린.jpg" },
      { title: "모눈 누끼 스티커 · 스카이", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-02.jpg", thumb: "assets/perks/thumb/perks-tablet-02.jpg", file: "assets/perks/tablet/perks-tablet-02.jpg", name: "정인_태블릿배경화면_02_모눈 누끼 스티커_스카이.jpg" },
      { title: "체커 키치 · 블러시", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-03.jpg", thumb: "assets/perks/thumb/perks-tablet-03.jpg", file: "assets/perks/tablet/perks-tablet-03.jpg", name: "정인_태블릿배경화면_03_체커 키치_블러시.jpg" },
      { title: "빈티지 필름 · 누아르", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-04.jpg", thumb: "assets/perks/thumb/perks-tablet-04.jpg", file: "assets/perks/tablet/perks-tablet-04.jpg", name: "정인_태블릿배경화면_04_빈티지 필름_누아르.jpg" },
      { title: "에디토리얼 아치 · 세이지", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-05.jpg", thumb: "assets/perks/thumb/perks-tablet-05.jpg", file: "assets/perks/tablet/perks-tablet-05.jpg", name: "정인_태블릿배경화면_05_에디토리얼 아치_세이지.jpg" },
      { title: "크라프트 다꾸 · 크라프트", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-06.jpg", thumb: "assets/perks/thumb/perks-tablet-06.jpg", file: "assets/perks/tablet/perks-tablet-06.jpg", name: "정인_태블릿배경화면_06_크라프트 다꾸_크라프트.jpg" },
      { title: "흑백 컬러팝 · 누아르", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-07.jpg", thumb: "assets/perks/thumb/perks-tablet-07.jpg", file: "assets/perks/tablet/perks-tablet-07.jpg", name: "정인_태블릿배경화면_07_흑백 컬러팝_누아르.jpg" },
      { title: "스티커 보더 · 피치", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-08.jpg", thumb: "assets/perks/thumb/perks-tablet-08.jpg", file: "assets/perks/tablet/perks-tablet-08.jpg", name: "정인_태블릿배경화면_08_스티커 보더_피치.jpg" },
      { title: "우표 콜라주 · 딥와인", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-09.jpg", thumb: "assets/perks/thumb/perks-tablet-09.jpg", file: "assets/perks/tablet/perks-tablet-09.jpg", name: "정인_태블릿배경화면_09_우표 콜라주_딥와인.jpg" },
      { title: "모눈 누끼 스티커 · 버터", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-10.jpg", thumb: "assets/perks/thumb/perks-tablet-10.jpg", file: "assets/perks/tablet/perks-tablet-10.jpg", name: "정인_태블릿배경화면_10_모눈 누끼 스티커_버터.jpg" },
      { title: "체커 키치 · 민트", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-11.jpg", thumb: "assets/perks/thumb/perks-tablet-11.jpg", file: "assets/perks/tablet/perks-tablet-11.jpg", name: "정인_태블릿배경화면_11_체커 키치_민트.jpg" },
      { title: "빈티지 필름 · 체리", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-12.jpg", thumb: "assets/perks/thumb/perks-tablet-12.jpg", file: "assets/perks/tablet/perks-tablet-12.jpg", name: "정인_태블릿배경화면_12_빈티지 필름_체리.jpg" },
      { title: "에디토리얼 아치 · 스카이", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-13.jpg", thumb: "assets/perks/thumb/perks-tablet-13.jpg", file: "assets/perks/tablet/perks-tablet-13.jpg", name: "정인_태블릿배경화면_13_에디토리얼 아치_스카이.jpg" },
      { title: "크라프트 다꾸 · 피치", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-14.jpg", thumb: "assets/perks/thumb/perks-tablet-14.jpg", file: "assets/perks/tablet/perks-tablet-14.jpg", name: "정인_태블릿배경화면_14_크라프트 다꾸_피치.jpg" },
      { title: "흑백 컬러팝 · 블러시", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-15.jpg", thumb: "assets/perks/thumb/perks-tablet-15.jpg", file: "assets/perks/tablet/perks-tablet-15.jpg", name: "정인_태블릿배경화면_15_흑백 컬러팝_블러시.jpg" },
      { title: "스티커 보더 · 라일락", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-16.jpg", thumb: "assets/perks/thumb/perks-tablet-16.jpg", file: "assets/perks/tablet/perks-tablet-16.jpg", name: "정인_태블릿배경화면_16_스티커 보더_라일락.jpg" },
      { title: "우표 콜라주 · 코발트", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-17.jpg", thumb: "assets/perks/thumb/perks-tablet-17.jpg", file: "assets/perks/tablet/perks-tablet-17.jpg", name: "정인_태블릿배경화면_17_우표 콜라주_코발트.jpg" },
      { title: "모눈 누끼 스티커 · 블러시", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-18.jpg", thumb: "assets/perks/thumb/perks-tablet-18.jpg", file: "assets/perks/tablet/perks-tablet-18.jpg", name: "정인_태블릿배경화면_18_모눈 누끼 스티커_블러시.jpg" },
      { title: "체커 키치 · 버터", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-19.jpg", thumb: "assets/perks/thumb/perks-tablet-19.jpg", file: "assets/perks/tablet/perks-tablet-19.jpg", name: "정인_태블릿배경화면_19_체커 키치_버터.jpg" },
      { title: "빈티지 필름 · 세이지", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-20.jpg", thumb: "assets/perks/thumb/perks-tablet-20.jpg", file: "assets/perks/tablet/perks-tablet-20.jpg", name: "정인_태블릿배경화면_20_빈티지 필름_세이지.jpg" },
      { title: "에디토리얼 아치 · 블러시", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-21.jpg", thumb: "assets/perks/thumb/perks-tablet-21.jpg", file: "assets/perks/tablet/perks-tablet-21.jpg", name: "정인_태블릿배경화면_21_에디토리얼 아치_블러시.jpg" },
      { title: "크라프트 다꾸 · 세이지", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-22.jpg", thumb: "assets/perks/thumb/perks-tablet-22.jpg", file: "assets/perks/tablet/perks-tablet-22.jpg", name: "정인_태블릿배경화면_22_크라프트 다꾸_세이지.jpg" },
      { title: "흑백 컬러팝 · 세이지", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-23.jpg", thumb: "assets/perks/thumb/perks-tablet-23.jpg", file: "assets/perks/tablet/perks-tablet-23.jpg", name: "정인_태블릿배경화면_23_흑백 컬러팝_세이지.jpg" },
      { title: "스티커 보더 · 민트", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-24.jpg", thumb: "assets/perks/thumb/perks-tablet-24.jpg", file: "assets/perks/tablet/perks-tablet-24.jpg", name: "정인_태블릿배경화면_24_스티커 보더_민트.jpg" },
      { title: "우표 콜라주 · 딥그린", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-25.jpg", thumb: "assets/perks/thumb/perks-tablet-25.jpg", file: "assets/perks/tablet/perks-tablet-25.jpg", name: "정인_태블릿배경화면_25_우표 콜라주_딥그린.jpg" },
      { title: "모눈 누끼 스티커 · 민트", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-26.jpg", thumb: "assets/perks/thumb/perks-tablet-26.jpg", file: "assets/perks/tablet/perks-tablet-26.jpg", name: "정인_태블릿배경화면_26_모눈 누끼 스티커_민트.jpg" },
      { title: "체커 키치 · 라일락", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-27.jpg", thumb: "assets/perks/thumb/perks-tablet-27.jpg", file: "assets/perks/tablet/perks-tablet-27.jpg", name: "정인_태블릿배경화면_27_체커 키치_라일락.jpg" },
      { title: "빈티지 필름 · 피치", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-28.jpg", thumb: "assets/perks/thumb/perks-tablet-28.jpg", file: "assets/perks/tablet/perks-tablet-28.jpg", name: "정인_태블릿배경화면_28_빈티지 필름_피치.jpg" },
      { title: "에디토리얼 아치 · 민트", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-29.jpg", thumb: "assets/perks/thumb/perks-tablet-29.jpg", file: "assets/perks/tablet/perks-tablet-29.jpg", name: "정인_태블릿배경화면_29_에디토리얼 아치_민트.jpg" },
      { title: "크라프트 다꾸 · 체리", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-30.jpg", thumb: "assets/perks/thumb/perks-tablet-30.jpg", file: "assets/perks/tablet/perks-tablet-30.jpg", name: "정인_태블릿배경화면_30_크라프트 다꾸_체리.jpg" },
      { title: "흑백 컬러팝 · 버터", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-31.jpg", thumb: "assets/perks/thumb/perks-tablet-31.jpg", file: "assets/perks/tablet/perks-tablet-31.jpg", name: "정인_태블릿배경화면_31_흑백 컬러팝_버터.jpg" },
      { title: "스티커 보더 · 버터", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-32.jpg", thumb: "assets/perks/thumb/perks-tablet-32.jpg", file: "assets/perks/tablet/perks-tablet-32.jpg", name: "정인_태블릿배경화면_32_스티커 보더_버터.jpg" },
      { title: "우표 콜라주 · 딥와인", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-33.jpg", thumb: "assets/perks/thumb/perks-tablet-33.jpg", file: "assets/perks/tablet/perks-tablet-33.jpg", name: "정인_태블릿배경화면_33_우표 콜라주_딥와인.jpg" },
      { title: "모눈 누끼 스티커 · 라일락", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-34.jpg", thumb: "assets/perks/thumb/perks-tablet-34.jpg", file: "assets/perks/tablet/perks-tablet-34.jpg", name: "정인_태블릿배경화면_34_모눈 누끼 스티커_라일락.jpg" },
      { title: "체커 키치 · 피치", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-35.jpg", thumb: "assets/perks/thumb/perks-tablet-35.jpg", file: "assets/perks/tablet/perks-tablet-35.jpg", name: "정인_태블릿배경화면_35_체커 키치_피치.jpg" },
      { title: "빈티지 필름 · 크라프트", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-36.jpg", thumb: "assets/perks/thumb/perks-tablet-36.jpg", file: "assets/perks/tablet/perks-tablet-36.jpg", name: "정인_태블릿배경화면_36_빈티지 필름_크라프트.jpg" },
      { title: "에디토리얼 아치 · 버터", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-37.jpg", thumb: "assets/perks/thumb/perks-tablet-37.jpg", file: "assets/perks/tablet/perks-tablet-37.jpg", name: "정인_태블릿배경화면_37_에디토리얼 아치_버터.jpg" },
      { title: "크라프트 다꾸 · 버터", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-38.jpg", thumb: "assets/perks/thumb/perks-tablet-38.jpg", file: "assets/perks/tablet/perks-tablet-38.jpg", name: "정인_태블릿배경화면_38_크라프트 다꾸_버터.jpg" },
      { title: "흑백 컬러팝 · 피치", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-39.jpg", thumb: "assets/perks/thumb/perks-tablet-39.jpg", file: "assets/perks/tablet/perks-tablet-39.jpg", name: "정인_태블릿배경화면_39_흑백 컬러팝_피치.jpg" },
      { title: "스티커 보더 · 스카이", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-40.jpg", thumb: "assets/perks/thumb/perks-tablet-40.jpg", file: "assets/perks/tablet/perks-tablet-40.jpg", name: "정인_태블릿배경화면_40_스티커 보더_스카이.jpg" }
    ]
  },

    /* 나눔존 체험용 예시 (관리자에서 지울 수 있어요) */
  shareSamples: [
    {
      id: 'share-sample-1', nick: '현진이목소리감별사', title: '정인 포토카드 2장 나눔',
      body: '앨범 포카 중복이라 나눔해요. 편하게 DM 주세요!', give: '포토카드 2장',
      photos: ['assets/sample/share-1.jpg'],
      contact: { instagram: 'hyunjinvoice' }, password: '0208', status: 'approved', sample: true,
      createdAt: '2026-12-01T10:12:00+09:00'
    },
    {
      id: 'share-sample-2', nick: '현진이목소리감별사', title: '스키주 미니 인형 나눔',
      body: '책상 정리하면서 나눔합니다. 반택비만 부담해 주세요.', give: '미니 인형 1개',
      photos: ['assets/sample/share-2.jpg'],
      contact: { x: 'hyunjinvoice' }, password: '0208', status: 'approved', sample: true,
      createdAt: '2026-12-02T19:40:00+09:00'
    }
  ]
};
