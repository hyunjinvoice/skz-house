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
    perks:    { icon: '🎁', label: '디지털 특전', desc: '정인 셀카를 다꾸·폴라로이드·필름스트립·우표 콜라주·흑백 프레임으로 꾸민 배경화면 80종. 핸드폰 40종 · 태블릿 40종을 바로 저장해 보세요. (사진 출처: 정인·Stray Kids 공식 인스타그램)', sub: '' },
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
    perks: { eyebrow: 'DIGITAL GIFT', title: '🎁 디지털 생카 특전', desc: '정인 셀카를 다꾸·폴라로이드·필름스트립·우표 콜라주·흑백 프레임으로 꾸민 배경화면 80종. 핸드폰 40종 · 태블릿 40종을 바로 저장해 보세요. (사진 출처: 정인·Stray Kids 공식 인스타그램)' },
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
      { title: "모눈 히어로 카드 · 스카이", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-01.jpg", thumb: "assets/perks/thumb/perks-phone-01.jpg", file: "assets/perks/phone/perks-phone-01.jpg", name: "정인_폰배경화면_01_모눈 히어로 카드 스카이.jpg" },
      { title: "깅엄 아치 카드 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-02.jpg", thumb: "assets/perks/thumb/perks-phone-02.jpg", file: "assets/perks/phone/perks-phone-02.jpg", name: "정인_폰배경화면_02_깅엄 아치 카드 블러시.jpg" },
      { title: "체커 쓰리 카드 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-03.jpg", thumb: "assets/perks/thumb/perks-phone-03.jpg", file: "assets/perks/phone/perks-phone-03.jpg", name: "정인_폰배경화면_03_체커 쓰리 카드 버터.jpg" },
      { title: "스티커 보더 카드 · 민트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-04.jpg", thumb: "assets/perks/thumb/perks-phone-04.jpg", file: "assets/perks/phone/perks-phone-04.jpg", name: "정인_폰배경화면_04_스티커 보더 카드 민트.jpg" },
      { title: "체커 페어 카드 · 피치", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-05.jpg", thumb: "assets/perks/thumb/perks-phone-05.jpg", file: "assets/perks/phone/perks-phone-05.jpg", name: "정인_폰배경화면_05_체커 페어 카드 피치.jpg" },
      { title: "모눈 코너 클러스터 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-06.jpg", thumb: "assets/perks/thumb/perks-phone-06.jpg", file: "assets/perks/phone/perks-phone-06.jpg", name: "정인_폰배경화면_06_모눈 코너 클러스터 크림.jpg" },
      { title: "도트 히어로 카드 · 라일락", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-07.jpg", thumb: "assets/perks/thumb/perks-phone-07.jpg", file: "assets/perks/phone/perks-phone-07.jpg", name: "정인_폰배경화면_07_도트 히어로 카드 라일락.jpg" },
      { title: "깅엄 아치 카드 · 더스티블루", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-08.jpg", thumb: "assets/perks/thumb/perks-phone-08.jpg", file: "assets/perks/phone/perks-phone-08.jpg", name: "정인_폰배경화면_08_깅엄 아치 카드 더스티블루.jpg" },
      { title: "크라프트 폴라로이드 · 크라프트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-09.jpg", thumb: "assets/perks/thumb/perks-phone-09.jpg", file: "assets/perks/phone/perks-phone-09.jpg", name: "정인_폰배경화면_09_크라프트 폴라로이드 크라프트.jpg" },
      { title: "로즈 폴라로이드 페어 · 로즈", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-10.jpg", thumb: "assets/perks/thumb/perks-phone-10.jpg", file: "assets/perks/phone/perks-phone-10.jpg", name: "정인_폰배경화면_10_로즈 폴라로이드 페어 로즈.jpg" },
      { title: "오트 인스탁스 4컷 · 오트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-11.jpg", thumb: "assets/perks/thumb/perks-phone-11.jpg", file: "assets/perks/phone/perks-phone-11.jpg", name: "정인_폰배경화면_11_오트 인스탁스 4컷 오트.jpg" },
      { title: "블러시 롱 폴라로이드 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-12.jpg", thumb: "assets/perks/thumb/perks-phone-12.jpg", file: "assets/perks/phone/perks-phone-12.jpg", name: "정인_폰배경화면_12_블러시 롱 폴라로이드 블러시.jpg" },
      { title: "크라프트 메모 다꾸 · 크라프트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-13.jpg", thumb: "assets/perks/thumb/perks-phone-13.jpg", file: "assets/perks/phone/perks-phone-13.jpg", name: "정인_폰배경화면_13_크라프트 메모 다꾸 크라프트.jpg" },
      { title: "버터 폴라로이드 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-14.jpg", thumb: "assets/perks/thumb/perks-phone-14.jpg", file: "assets/perks/phone/perks-phone-14.jpg", name: "정인_폰배경화면_14_버터 폴라로이드 버터.jpg" },
      { title: "세이지 폴라로이드 페어 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-15.jpg", thumb: "assets/perks/thumb/perks-phone-15.jpg", file: "assets/perks/phone/perks-phone-15.jpg", name: "정인_폰배경화면_15_세이지 폴라로이드 페어 세이지.jpg" },
      { title: "크림 롱 폴라로이드 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-16.jpg", thumb: "assets/perks/thumb/perks-phone-16.jpg", file: "assets/perks/phone/perks-phone-16.jpg", name: "정인_폰배경화면_16_크림 롱 폴라로이드 크림.jpg" },
      { title: "필름스트립 트윈 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-17.jpg", thumb: "assets/perks/thumb/perks-phone-17.jpg", file: "assets/perks/phone/perks-phone-17.jpg", name: "정인_폰배경화면_17_필름스트립 트윈 크림.jpg" },
      { title: "필름스트립 포컷 · 더스티블루", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-18.jpg", thumb: "assets/perks/thumb/perks-phone-18.jpg", file: "assets/perks/phone/perks-phone-18.jpg", name: "정인_폰배경화면_18_필름스트립 포컷 더스티블루.jpg" },
      { title: "필름스트립 하트 · 라일락", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-19.jpg", thumb: "assets/perks/thumb/perks-phone-19.jpg", file: "assets/perks/phone/perks-phone-19.jpg", name: "정인_폰배경화면_19_필름스트립 하트 라일락.jpg" },
      { title: "필름스트립 트윈 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-20.jpg", thumb: "assets/perks/thumb/perks-phone-20.jpg", file: "assets/perks/phone/perks-phone-20.jpg", name: "정인_폰배경화면_20_필름스트립 트윈 버터.jpg" },
      { title: "필름스트립 포컷 · 피치", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-21.jpg", thumb: "assets/perks/thumb/perks-phone-21.jpg", file: "assets/perks/phone/perks-phone-21.jpg", name: "정인_폰배경화면_21_필름스트립 포컷 피치.jpg" },
      { title: "필름스트립 스타 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-22.jpg", thumb: "assets/perks/thumb/perks-phone-22.jpg", file: "assets/perks/phone/perks-phone-22.jpg", name: "정인_폰배경화면_22_필름스트립 스타 세이지.jpg" },
      { title: "필름스트립 트윈 · 로즈", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-23.jpg", thumb: "assets/perks/thumb/perks-phone-23.jpg", file: "assets/perks/phone/perks-phone-23.jpg", name: "정인_폰배경화면_23_필름스트립 트윈 로즈.jpg" },
      { title: "필름스트립 포컷 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-24.jpg", thumb: "assets/perks/thumb/perks-phone-24.jpg", file: "assets/perks/phone/perks-phone-24.jpg", name: "정인_폰배경화면_24_필름스트립 포컷 크림.jpg" },
      { title: "포레스트 우표 6종 · 포레스트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-25.jpg", thumb: "assets/perks/thumb/perks-phone-25.jpg", file: "assets/perks/phone/perks-phone-25.jpg", name: "정인_폰배경화면_25_포레스트 우표 6종 포레스트.jpg" },
      { title: "버건디 우표 히어로 · 버건디", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-26.jpg", thumb: "assets/perks/thumb/perks-phone-26.jpg", file: "assets/perks/phone/perks-phone-26.jpg", name: "정인_폰배경화면_26_버건디 우표 히어로 버건디.jpg" },
      { title: "네이비 우표 스캐터 · 네이비", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-27.jpg", thumb: "assets/perks/thumb/perks-phone-27.jpg", file: "assets/perks/phone/perks-phone-27.jpg", name: "정인_폰배경화면_27_네이비 우표 스캐터 네이비.jpg" },
      { title: "차콜 우표 6종 · 차콜", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-28.jpg", thumb: "assets/perks/thumb/perks-phone-28.jpg", file: "assets/perks/phone/perks-phone-28.jpg", name: "정인_폰배경화면_28_차콜 우표 6종 차콜.jpg" },
      { title: "플럼 우표 히어로 · 플럼", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-29.jpg", thumb: "assets/perks/thumb/perks-phone-29.jpg", file: "assets/perks/phone/perks-phone-29.jpg", name: "정인_폰배경화면_29_플럼 우표 히어로 플럼.jpg" },
      { title: "포레스트 우표 스캐터 · 포레스트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-30.jpg", thumb: "assets/perks/thumb/perks-phone-30.jpg", file: "assets/perks/phone/perks-phone-30.jpg", name: "정인_폰배경화면_30_포레스트 우표 스캐터 포레스트.jpg" },
      { title: "버건디 우표 6종 · 버건디", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-31.jpg", thumb: "assets/perks/thumb/perks-phone-31.jpg", file: "assets/perks/phone/perks-phone-31.jpg", name: "정인_폰배경화면_31_버건디 우표 6종 버건디.jpg" },
      { title: "네이비 우표 히어로 · 네이비", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-32.jpg", thumb: "assets/perks/thumb/perks-phone-32.jpg", file: "assets/perks/phone/perks-phone-32.jpg", name: "정인_폰배경화면_32_네이비 우표 히어로 네이비.jpg" },
      { title: "흑백 레드 프레임 · 아이보리", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-33.jpg", thumb: "assets/perks/thumb/perks-phone-33.jpg", file: "assets/perks/phone/perks-phone-33.jpg", name: "정인_폰배경화면_33_흑백 레드 프레임 아이보리.jpg" },
      { title: "흑백 네이비 아치 · 네이비", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-34.jpg", thumb: "assets/perks/thumb/perks-phone-34.jpg", file: "assets/perks/phone/perks-phone-34.jpg", name: "정인_폰배경화면_34_흑백 네이비 아치 네이비.jpg" },
      { title: "흑백 옐로 포인트 · 아이보리", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-35.jpg", thumb: "assets/perks/thumb/perks-phone-35.jpg", file: "assets/perks/phone/perks-phone-35.jpg", name: "정인_폰배경화면_35_흑백 옐로 포인트 아이보리.jpg" },
      { title: "흑백 핑크 페어 · 핑크", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-36.jpg", thumb: "assets/perks/thumb/perks-phone-36.jpg", file: "assets/perks/phone/perks-phone-36.jpg", name: "정인_폰배경화면_36_흑백 핑크 페어 핑크.jpg" },
      { title: "흑백 블랙 프레임 · 블랙", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-37.jpg", thumb: "assets/perks/thumb/perks-phone-37.jpg", file: "assets/perks/phone/perks-phone-37.jpg", name: "정인_폰배경화면_37_흑백 블랙 프레임 블랙.jpg" },
      { title: "흑백 레드 아치 · 레드", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-38.jpg", thumb: "assets/perks/thumb/perks-phone-38.jpg", file: "assets/perks/phone/perks-phone-38.jpg", name: "정인_폰배경화면_38_흑백 레드 아치 레드.jpg" },
      { title: "흑백 네이비 포인트 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-39.jpg", thumb: "assets/perks/thumb/perks-phone-39.jpg", file: "assets/perks/phone/perks-phone-39.jpg", name: "정인_폰배경화면_39_흑백 네이비 포인트 크림.jpg" },
      { title: "흑백 옐로 페어 · 옐로", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-40.jpg", thumb: "assets/perks/thumb/perks-phone-40.jpg", file: "assets/perks/phone/perks-phone-40.jpg", name: "정인_폰배경화면_40_흑백 옐로 페어 옐로.jpg" }
    ],
    perksTablet: [
      { title: "모눈 히어로 카드 · 스카이", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-01.jpg", thumb: "assets/perks/thumb/perks-tablet-01.jpg", file: "assets/perks/tablet/perks-tablet-01.jpg", name: "정인_태블릿배경화면_01_모눈 히어로 카드 스카이.jpg" },
      { title: "깅엄 아치 카드 · 블러시", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-02.jpg", thumb: "assets/perks/thumb/perks-tablet-02.jpg", file: "assets/perks/tablet/perks-tablet-02.jpg", name: "정인_태블릿배경화면_02_깅엄 아치 카드 블러시.jpg" },
      { title: "체커 쓰리 카드 · 버터", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-03.jpg", thumb: "assets/perks/thumb/perks-tablet-03.jpg", file: "assets/perks/tablet/perks-tablet-03.jpg", name: "정인_태블릿배경화면_03_체커 쓰리 카드 버터.jpg" },
      { title: "스티커 보더 카드 · 민트", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-04.jpg", thumb: "assets/perks/thumb/perks-tablet-04.jpg", file: "assets/perks/tablet/perks-tablet-04.jpg", name: "정인_태블릿배경화면_04_스티커 보더 카드 민트.jpg" },
      { title: "모눈 코너 클러스터 · 크림", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-05.jpg", thumb: "assets/perks/thumb/perks-tablet-05.jpg", file: "assets/perks/tablet/perks-tablet-05.jpg", name: "정인_태블릿배경화면_05_모눈 코너 클러스터 크림.jpg" },
      { title: "도트 히어로 카드 · 라일락", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-06.jpg", thumb: "assets/perks/thumb/perks-tablet-06.jpg", file: "assets/perks/tablet/perks-tablet-06.jpg", name: "정인_태블릿배경화면_06_도트 히어로 카드 라일락.jpg" },
      { title: "체커 페어 카드 · 피치", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-07.jpg", thumb: "assets/perks/thumb/perks-tablet-07.jpg", file: "assets/perks/tablet/perks-tablet-07.jpg", name: "정인_태블릿배경화면_07_체커 페어 카드 피치.jpg" },
      { title: "깅엄 아치 카드 · 더스티블루", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-08.jpg", thumb: "assets/perks/thumb/perks-tablet-08.jpg", file: "assets/perks/tablet/perks-tablet-08.jpg", name: "정인_태블릿배경화면_08_깅엄 아치 카드 더스티블루.jpg" },
      { title: "크라프트 폴라로이드 · 크라프트", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-09.jpg", thumb: "assets/perks/thumb/perks-tablet-09.jpg", file: "assets/perks/tablet/perks-tablet-09.jpg", name: "정인_태블릿배경화면_09_크라프트 폴라로이드 크라프트.jpg" },
      { title: "로즈 폴라로이드 페어 · 로즈", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-10.jpg", thumb: "assets/perks/thumb/perks-tablet-10.jpg", file: "assets/perks/tablet/perks-tablet-10.jpg", name: "정인_태블릿배경화면_10_로즈 폴라로이드 페어 로즈.jpg" },
      { title: "오트 인스탁스 4컷 · 오트", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-11.jpg", thumb: "assets/perks/thumb/perks-tablet-11.jpg", file: "assets/perks/tablet/perks-tablet-11.jpg", name: "정인_태블릿배경화면_11_오트 인스탁스 4컷 오트.jpg" },
      { title: "블러시 롱 폴라로이드 · 블러시", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-12.jpg", thumb: "assets/perks/thumb/perks-tablet-12.jpg", file: "assets/perks/tablet/perks-tablet-12.jpg", name: "정인_태블릿배경화면_12_블러시 롱 폴라로이드 블러시.jpg" },
      { title: "크라프트 메모 다꾸 · 크라프트", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-13.jpg", thumb: "assets/perks/thumb/perks-tablet-13.jpg", file: "assets/perks/tablet/perks-tablet-13.jpg", name: "정인_태블릿배경화면_13_크라프트 메모 다꾸 크라프트.jpg" },
      { title: "버터 폴라로이드 · 버터", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-14.jpg", thumb: "assets/perks/thumb/perks-tablet-14.jpg", file: "assets/perks/tablet/perks-tablet-14.jpg", name: "정인_태블릿배경화면_14_버터 폴라로이드 버터.jpg" },
      { title: "세이지 폴라로이드 페어 · 세이지", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-15.jpg", thumb: "assets/perks/thumb/perks-tablet-15.jpg", file: "assets/perks/tablet/perks-tablet-15.jpg", name: "정인_태블릿배경화면_15_세이지 폴라로이드 페어 세이지.jpg" },
      { title: "크림 롱 폴라로이드 · 크림", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-16.jpg", thumb: "assets/perks/thumb/perks-tablet-16.jpg", file: "assets/perks/tablet/perks-tablet-16.jpg", name: "정인_태블릿배경화면_16_크림 롱 폴라로이드 크림.jpg" },
      { title: "필름스트립 트윈 · 크림", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-17.jpg", thumb: "assets/perks/thumb/perks-tablet-17.jpg", file: "assets/perks/tablet/perks-tablet-17.jpg", name: "정인_태블릿배경화면_17_필름스트립 트윈 크림.jpg" },
      { title: "필름스트립 포컷 · 더스티블루", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-18.jpg", thumb: "assets/perks/thumb/perks-tablet-18.jpg", file: "assets/perks/tablet/perks-tablet-18.jpg", name: "정인_태블릿배경화면_18_필름스트립 포컷 더스티블루.jpg" },
      { title: "필름스트립 하트 · 라일락", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-19.jpg", thumb: "assets/perks/thumb/perks-tablet-19.jpg", file: "assets/perks/tablet/perks-tablet-19.jpg", name: "정인_태블릿배경화면_19_필름스트립 하트 라일락.jpg" },
      { title: "필름스트립 트윈 · 버터", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-20.jpg", thumb: "assets/perks/thumb/perks-tablet-20.jpg", file: "assets/perks/tablet/perks-tablet-20.jpg", name: "정인_태블릿배경화면_20_필름스트립 트윈 버터.jpg" },
      { title: "필름스트립 포컷 · 피치", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-21.jpg", thumb: "assets/perks/thumb/perks-tablet-21.jpg", file: "assets/perks/tablet/perks-tablet-21.jpg", name: "정인_태블릿배경화면_21_필름스트립 포컷 피치.jpg" },
      { title: "필름스트립 스타 · 세이지", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-22.jpg", thumb: "assets/perks/thumb/perks-tablet-22.jpg", file: "assets/perks/tablet/perks-tablet-22.jpg", name: "정인_태블릿배경화면_22_필름스트립 스타 세이지.jpg" },
      { title: "필름스트립 트윈 · 로즈", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-23.jpg", thumb: "assets/perks/thumb/perks-tablet-23.jpg", file: "assets/perks/tablet/perks-tablet-23.jpg", name: "정인_태블릿배경화면_23_필름스트립 트윈 로즈.jpg" },
      { title: "필름스트립 포컷 · 크림", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-24.jpg", thumb: "assets/perks/thumb/perks-tablet-24.jpg", file: "assets/perks/tablet/perks-tablet-24.jpg", name: "정인_태블릿배경화면_24_필름스트립 포컷 크림.jpg" },
      { title: "포레스트 우표 8종 · 포레스트", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-25.jpg", thumb: "assets/perks/thumb/perks-tablet-25.jpg", file: "assets/perks/tablet/perks-tablet-25.jpg", name: "정인_태블릿배경화면_25_포레스트 우표 8종 포레스트.jpg" },
      { title: "버건디 우표 히어로 · 버건디", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-26.jpg", thumb: "assets/perks/thumb/perks-tablet-26.jpg", file: "assets/perks/tablet/perks-tablet-26.jpg", name: "정인_태블릿배경화면_26_버건디 우표 히어로 버건디.jpg" },
      { title: "네이비 우표 스캐터 · 네이비", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-27.jpg", thumb: "assets/perks/thumb/perks-tablet-27.jpg", file: "assets/perks/tablet/perks-tablet-27.jpg", name: "정인_태블릿배경화면_27_네이비 우표 스캐터 네이비.jpg" },
      { title: "차콜 우표 6종 · 차콜", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-28.jpg", thumb: "assets/perks/thumb/perks-tablet-28.jpg", file: "assets/perks/tablet/perks-tablet-28.jpg", name: "정인_태블릿배경화면_28_차콜 우표 6종 차콜.jpg" },
      { title: "플럼 우표 히어로 · 플럼", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-29.jpg", thumb: "assets/perks/thumb/perks-tablet-29.jpg", file: "assets/perks/tablet/perks-tablet-29.jpg", name: "정인_태블릿배경화면_29_플럼 우표 히어로 플럼.jpg" },
      { title: "포레스트 우표 스캐터 · 포레스트", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-30.jpg", thumb: "assets/perks/thumb/perks-tablet-30.jpg", file: "assets/perks/tablet/perks-tablet-30.jpg", name: "정인_태블릿배경화면_30_포레스트 우표 스캐터 포레스트.jpg" },
      { title: "버건디 우표 8종 · 버건디", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-31.jpg", thumb: "assets/perks/thumb/perks-tablet-31.jpg", file: "assets/perks/tablet/perks-tablet-31.jpg", name: "정인_태블릿배경화면_31_버건디 우표 8종 버건디.jpg" },
      { title: "네이비 우표 히어로 · 네이비", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-32.jpg", thumb: "assets/perks/thumb/perks-tablet-32.jpg", file: "assets/perks/tablet/perks-tablet-32.jpg", name: "정인_태블릿배경화면_32_네이비 우표 히어로 네이비.jpg" },
      { title: "흑백 레드 프레임 · 아이보리", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-33.jpg", thumb: "assets/perks/thumb/perks-tablet-33.jpg", file: "assets/perks/tablet/perks-tablet-33.jpg", name: "정인_태블릿배경화면_33_흑백 레드 프레임 아이보리.jpg" },
      { title: "흑백 네이비 아치 · 네이비", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-34.jpg", thumb: "assets/perks/thumb/perks-tablet-34.jpg", file: "assets/perks/tablet/perks-tablet-34.jpg", name: "정인_태블릿배경화면_34_흑백 네이비 아치 네이비.jpg" },
      { title: "흑백 옐로 포인트 · 아이보리", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-35.jpg", thumb: "assets/perks/thumb/perks-tablet-35.jpg", file: "assets/perks/tablet/perks-tablet-35.jpg", name: "정인_태블릿배경화면_35_흑백 옐로 포인트 아이보리.jpg" },
      { title: "흑백 핑크 페어 · 핑크", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-36.jpg", thumb: "assets/perks/thumb/perks-tablet-36.jpg", file: "assets/perks/tablet/perks-tablet-36.jpg", name: "정인_태블릿배경화면_36_흑백 핑크 페어 핑크.jpg" },
      { title: "흑백 블랙 프레임 · 블랙", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-37.jpg", thumb: "assets/perks/thumb/perks-tablet-37.jpg", file: "assets/perks/tablet/perks-tablet-37.jpg", name: "정인_태블릿배경화면_37_흑백 블랙 프레임 블랙.jpg" },
      { title: "흑백 레드 아치 · 레드", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-38.jpg", thumb: "assets/perks/thumb/perks-tablet-38.jpg", file: "assets/perks/tablet/perks-tablet-38.jpg", name: "정인_태블릿배경화면_38_흑백 레드 아치 레드.jpg" },
      { title: "흑백 네이비 포인트 · 크림", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-39.jpg", thumb: "assets/perks/thumb/perks-tablet-39.jpg", file: "assets/perks/tablet/perks-tablet-39.jpg", name: "정인_태블릿배경화면_39_흑백 네이비 포인트 크림.jpg" },
      { title: "흑백 옐로 페어 · 옐로", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-40.jpg", thumb: "assets/perks/thumb/perks-tablet-40.jpg", file: "assets/perks/tablet/perks-tablet-40.jpg", name: "정인_태블릿배경화면_40_흑백 옐로 페어 옐로.jpg" }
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
