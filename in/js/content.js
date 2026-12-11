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
    perks: { eyebrow: 'DIGITAL GIFT', title: '🎁 디지털 생카 특전', desc: '정인 사진으로 만든 배경화면이에요. 핸드폰 40종 · 태블릿 40종을 바로 저장해 보세요. (사진 출처: 정인·Stray Kids 공식 인스타그램)' },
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
      { title: "클로즈업 · 체리", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-01.jpg", thumb: "assets/perks/thumb/perks-phone-01.jpg", file: "assets/perks/phone/perks-phone-01.jpg", name: "정인_폰배경화면_01_클로즈업_체리.jpg" },
      { title: "클로즈업 · 모카", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-02.jpg", thumb: "assets/perks/thumb/perks-phone-02.jpg", file: "assets/perks/phone/perks-phone-02.jpg", name: "정인_폰배경화면_02_클로즈업_모카.jpg" },
      { title: "클로즈업 · 더스티블루", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-03.jpg", thumb: "assets/perks/thumb/perks-phone-03.jpg", file: "assets/perks/phone/perks-phone-03.jpg", name: "정인_폰배경화면_03_클로즈업_더스티블루.jpg" },
      { title: "다꾸 스크랩북 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-04.jpg", thumb: "assets/perks/thumb/perks-phone-04.jpg", file: "assets/perks/phone/perks-phone-04.jpg", name: "정인_폰배경화면_04_다꾸 스크랩북_크림.jpg" },
      { title: "다꾸 스크랩북 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-05.jpg", thumb: "assets/perks/thumb/perks-phone-05.jpg", file: "assets/perks/phone/perks-phone-05.jpg", name: "정인_폰배경화면_05_다꾸 스크랩북_블러시.jpg" },
      { title: "다꾸 스크랩북 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-06.jpg", thumb: "assets/perks/thumb/perks-phone-06.jpg", file: "assets/perks/phone/perks-phone-06.jpg", name: "정인_폰배경화면_06_다꾸 스크랩북_세이지.jpg" },
      { title: "다꾸 스크랩북 · 오트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-07.jpg", thumb: "assets/perks/thumb/perks-phone-07.jpg", file: "assets/perks/phone/perks-phone-07.jpg", name: "정인_폰배경화면_07_다꾸 스크랩북_오트.jpg" },
      { title: "필름 스트립 · 라벤더", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-08.jpg", thumb: "assets/perks/thumb/perks-phone-08.jpg", file: "assets/perks/phone/perks-phone-08.jpg", name: "정인_폰배경화면_08_필름 스트립_라벤더.jpg" },
      { title: "필름 스트립 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-09.jpg", thumb: "assets/perks/thumb/perks-phone-09.jpg", file: "assets/perks/phone/perks-phone-09.jpg", name: "정인_폰배경화면_09_필름 스트립_버터.jpg" },
      { title: "필름 스트립 · 로즈", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-10.jpg", thumb: "assets/perks/thumb/perks-phone-10.jpg", file: "assets/perks/phone/perks-phone-10.jpg", name: "정인_폰배경화면_10_필름 스트립_로즈.jpg" },
      { title: "폴라로이드 · 로즈", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-11.jpg", thumb: "assets/perks/thumb/perks-phone-11.jpg", file: "assets/perks/phone/perks-phone-11.jpg", name: "정인_폰배경화면_11_폴라로이드_로즈.jpg" },
      { title: "폴라로이드 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-12.jpg", thumb: "assets/perks/thumb/perks-phone-12.jpg", file: "assets/perks/phone/perks-phone-12.jpg", name: "정인_폰배경화면_12_폴라로이드_크림.jpg" },
      { title: "폴라로이드 · 라벤더", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-13.jpg", thumb: "assets/perks/thumb/perks-phone-13.jpg", file: "assets/perks/phone/perks-phone-13.jpg", name: "정인_폰배경화면_13_폴라로이드_라벤더.jpg" },
      { title: "아치 · 오트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-14.jpg", thumb: "assets/perks/thumb/perks-phone-14.jpg", file: "assets/perks/phone/perks-phone-14.jpg", name: "정인_폰배경화면_14_아치_오트.jpg" },
      { title: "아치 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-15.jpg", thumb: "assets/perks/thumb/perks-phone-15.jpg", file: "assets/perks/phone/perks-phone-15.jpg", name: "정인_폰배경화면_15_아치_세이지.jpg" },
      { title: "아치 · 더스티블루", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-16.jpg", thumb: "assets/perks/thumb/perks-phone-16.jpg", file: "assets/perks/phone/perks-phone-16.jpg", name: "정인_폰배경화면_16_아치_더스티블루.jpg" },
      { title: "포토부스 4컷 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-17.jpg", thumb: "assets/perks/thumb/perks-phone-17.jpg", file: "assets/perks/phone/perks-phone-17.jpg", name: "정인_폰배경화면_17_포토부스 4컷_블러시.jpg" },
      { title: "포토부스 4컷 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-18.jpg", thumb: "assets/perks/thumb/perks-phone-18.jpg", file: "assets/perks/phone/perks-phone-18.jpg", name: "정인_폰배경화면_18_포토부스 4컷_버터.jpg" },
      { title: "포토부스 4컷 · 체리", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-19.jpg", thumb: "assets/perks/thumb/perks-phone-19.jpg", file: "assets/perks/phone/perks-phone-19.jpg", name: "정인_폰배경화면_19_포토부스 4컷_체리.jpg" },
      { title: "듀오톤 · 더스티블루", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-20.jpg", thumb: "assets/perks/thumb/perks-phone-20.jpg", file: "assets/perks/phone/perks-phone-20.jpg", name: "정인_폰배경화면_20_듀오톤_더스티블루.jpg" },
      { title: "듀오톤 · 오트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-21.jpg", thumb: "assets/perks/thumb/perks-phone-21.jpg", file: "assets/perks/phone/perks-phone-21.jpg", name: "정인_폰배경화면_21_듀오톤_오트.jpg" },
      { title: "듀오톤 · 라벤더", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-22.jpg", thumb: "assets/perks/thumb/perks-phone-22.jpg", file: "assets/perks/phone/perks-phone-22.jpg", name: "정인_폰배경화면_22_듀오톤_라벤더.jpg" },
      { title: "격자 콜라주 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-23.jpg", thumb: "assets/perks/thumb/perks-phone-23.jpg", file: "assets/perks/phone/perks-phone-23.jpg", name: "정인_폰배경화면_23_격자 콜라주_크림.jpg" },
      { title: "격자 콜라주 · 모카", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-24.jpg", thumb: "assets/perks/thumb/perks-phone-24.jpg", file: "assets/perks/phone/perks-phone-24.jpg", name: "정인_폰배경화면_24_격자 콜라주_모카.jpg" },
      { title: "격자 콜라주 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-25.jpg", thumb: "assets/perks/thumb/perks-phone-25.jpg", file: "assets/perks/phone/perks-phone-25.jpg", name: "정인_폰배경화면_25_격자 콜라주_세이지.jpg" },
      { title: "레이어 겹침 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-26.jpg", thumb: "assets/perks/thumb/perks-phone-26.jpg", file: "assets/perks/phone/perks-phone-26.jpg", name: "정인_폰배경화면_26_레이어 겹침_블러시.jpg" },
      { title: "레이어 겹침 · 오트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-27.jpg", thumb: "assets/perks/thumb/perks-phone-27.jpg", file: "assets/perks/phone/perks-phone-27.jpg", name: "정인_폰배경화면_27_레이어 겹침_오트.jpg" },
      { title: "레이어 겹침 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-28.jpg", thumb: "assets/perks/thumb/perks-phone-28.jpg", file: "assets/perks/phone/perks-phone-28.jpg", name: "정인_폰배경화면_28_레이어 겹침_버터.jpg" },
      { title: "창문 빛 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-29.jpg", thumb: "assets/perks/thumb/perks-phone-29.jpg", file: "assets/perks/phone/perks-phone-29.jpg", name: "정인_폰배경화면_29_창문 빛_크림.jpg" },
      { title: "창문 빛 · 더스티블루", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-30.jpg", thumb: "assets/perks/thumb/perks-phone-30.jpg", file: "assets/perks/phone/perks-phone-30.jpg", name: "정인_폰배경화면_30_창문 빛_더스티블루.jpg" },
      { title: "창문 빛 · 로즈", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-31.jpg", thumb: "assets/perks/thumb/perks-phone-31.jpg", file: "assets/perks/phone/perks-phone-31.jpg", name: "정인_폰배경화면_31_창문 빛_로즈.jpg" },
      { title: "매거진 · 모카", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-32.jpg", thumb: "assets/perks/thumb/perks-phone-32.jpg", file: "assets/perks/phone/perks-phone-32.jpg", name: "정인_폰배경화면_32_매거진_모카.jpg" },
      { title: "매거진 · 체리", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-33.jpg", thumb: "assets/perks/thumb/perks-phone-33.jpg", file: "assets/perks/phone/perks-phone-33.jpg", name: "정인_폰배경화면_33_매거진_체리.jpg" },
      { title: "매거진 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-34.jpg", thumb: "assets/perks/thumb/perks-phone-34.jpg", file: "assets/perks/phone/perks-phone-34.jpg", name: "정인_폰배경화면_34_매거진_세이지.jpg" },
      { title: "플라워 가랜드 · 라벤더", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-35.jpg", thumb: "assets/perks/thumb/perks-phone-35.jpg", file: "assets/perks/phone/perks-phone-35.jpg", name: "정인_폰배경화면_35_플라워 가랜드_라벤더.jpg" },
      { title: "플라워 가랜드 · 블러시", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-36.jpg", thumb: "assets/perks/thumb/perks-phone-36.jpg", file: "assets/perks/phone/perks-phone-36.jpg", name: "정인_폰배경화면_36_플라워 가랜드_블러시.jpg" },
      { title: "엽서 · 오트", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-37.jpg", thumb: "assets/perks/thumb/perks-phone-37.jpg", file: "assets/perks/phone/perks-phone-37.jpg", name: "정인_폰배경화면_37_엽서_오트.jpg" },
      { title: "엽서 · 세이지", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-38.jpg", thumb: "assets/perks/thumb/perks-phone-38.jpg", file: "assets/perks/phone/perks-phone-38.jpg", name: "정인_폰배경화면_38_엽서_세이지.jpg" },
      { title: "엽서 · 크림", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-39.jpg", thumb: "assets/perks/thumb/perks-phone-39.jpg", file: "assets/perks/phone/perks-phone-39.jpg", name: "정인_폰배경화면_39_엽서_크림.jpg" },
      { title: "찢은 종이 · 버터", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-40.jpg", thumb: "assets/perks/thumb/perks-phone-40.jpg", file: "assets/perks/phone/perks-phone-40.jpg", name: "정인_폰배경화면_40_찢은 종이_버터.jpg" }
    ],
    perksTablet: [
      { title: "무드보드 · 크림", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-01.jpg", thumb: "assets/perks/thumb/perks-tablet-01.jpg", file: "assets/perks/tablet/perks-tablet-01.jpg", name: "정인_태블릿배경화면_01_무드보드_크림.jpg" },
      { title: "무드보드 · 블러시", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-02.jpg", thumb: "assets/perks/thumb/perks-tablet-02.jpg", file: "assets/perks/tablet/perks-tablet-02.jpg", name: "정인_태블릿배경화면_02_무드보드_블러시.jpg" },
      { title: "무드보드 · 세이지", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-03.jpg", thumb: "assets/perks/thumb/perks-tablet-03.jpg", file: "assets/perks/tablet/perks-tablet-03.jpg", name: "정인_태블릿배경화면_03_무드보드_세이지.jpg" },
      { title: "무드보드 · 오트", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-04.jpg", thumb: "assets/perks/thumb/perks-tablet-04.jpg", file: "assets/perks/tablet/perks-tablet-04.jpg", name: "정인_태블릿배경화면_04_무드보드_오트.jpg" },
      { title: "무드보드 · 라벤더", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-05.jpg", thumb: "assets/perks/thumb/perks-tablet-05.jpg", file: "assets/perks/tablet/perks-tablet-05.jpg", name: "정인_태블릿배경화면_05_무드보드_라벤더.jpg" },
      { title: "에디토리얼 · 모카", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-06.jpg", thumb: "assets/perks/thumb/perks-tablet-06.jpg", file: "assets/perks/tablet/perks-tablet-06.jpg", name: "정인_태블릿배경화면_06_에디토리얼_모카.jpg" },
      { title: "에디토리얼 · 더스티블루", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-07.jpg", thumb: "assets/perks/thumb/perks-tablet-07.jpg", file: "assets/perks/tablet/perks-tablet-07.jpg", name: "정인_태블릿배경화면_07_에디토리얼_더스티블루.jpg" },
      { title: "에디토리얼 · 버터", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-08.jpg", thumb: "assets/perks/thumb/perks-tablet-08.jpg", file: "assets/perks/tablet/perks-tablet-08.jpg", name: "정인_태블릿배경화면_08_에디토리얼_버터.jpg" },
      { title: "에디토리얼 · 체리", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-09.jpg", thumb: "assets/perks/thumb/perks-tablet-09.jpg", file: "assets/perks/tablet/perks-tablet-09.jpg", name: "정인_태블릿배경화면_09_에디토리얼_체리.jpg" },
      { title: "에디토리얼 · 로즈", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-10.jpg", thumb: "assets/perks/thumb/perks-tablet-10.jpg", file: "assets/perks/tablet/perks-tablet-10.jpg", name: "정인_태블릿배경화면_10_에디토리얼_로즈.jpg" },
      { title: "풀블리드 패널 · 체리", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-11.jpg", thumb: "assets/perks/thumb/perks-tablet-11.jpg", file: "assets/perks/tablet/perks-tablet-11.jpg", name: "정인_태블릿배경화면_11_풀블리드 패널_체리.jpg" },
      { title: "풀블리드 패널 · 더스티블루", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-12.jpg", thumb: "assets/perks/thumb/perks-tablet-12.jpg", file: "assets/perks/tablet/perks-tablet-12.jpg", name: "정인_태블릿배경화면_12_풀블리드 패널_더스티블루.jpg" },
      { title: "풀블리드 패널 · 모카", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-13.jpg", thumb: "assets/perks/thumb/perks-tablet-13.jpg", file: "assets/perks/tablet/perks-tablet-13.jpg", name: "정인_태블릿배경화면_13_풀블리드 패널_모카.jpg" },
      { title: "풀블리드 패널 · 세이지", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-14.jpg", thumb: "assets/perks/thumb/perks-tablet-14.jpg", file: "assets/perks/tablet/perks-tablet-14.jpg", name: "정인_태블릿배경화면_14_풀블리드 패널_세이지.jpg" },
      { title: "풀블리드 패널 · 라벤더", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-15.jpg", thumb: "assets/perks/thumb/perks-tablet-15.jpg", file: "assets/perks/tablet/perks-tablet-15.jpg", name: "정인_태블릿배경화면_15_풀블리드 패널_라벤더.jpg" },
      { title: "필름 스트립 · 로즈", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-16.jpg", thumb: "assets/perks/thumb/perks-tablet-16.jpg", file: "assets/perks/tablet/perks-tablet-16.jpg", name: "정인_태블릿배경화면_16_필름 스트립_로즈.jpg" },
      { title: "필름 스트립 · 버터", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-17.jpg", thumb: "assets/perks/thumb/perks-tablet-17.jpg", file: "assets/perks/tablet/perks-tablet-17.jpg", name: "정인_태블릿배경화면_17_필름 스트립_버터.jpg" },
      { title: "필름 스트립 · 더스티블루", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-18.jpg", thumb: "assets/perks/thumb/perks-tablet-18.jpg", file: "assets/perks/tablet/perks-tablet-18.jpg", name: "정인_태블릿배경화면_18_필름 스트립_더스티블루.jpg" },
      { title: "필름 스트립 · 모카", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-19.jpg", thumb: "assets/perks/thumb/perks-tablet-19.jpg", file: "assets/perks/tablet/perks-tablet-19.jpg", name: "정인_태블릿배경화면_19_필름 스트립_모카.jpg" },
      { title: "필름 스트립 · 크림", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-20.jpg", thumb: "assets/perks/thumb/perks-tablet-20.jpg", file: "assets/perks/tablet/perks-tablet-20.jpg", name: "정인_태블릿배경화면_20_필름 스트립_크림.jpg" },
      { title: "폴라로이드 보드 · 블러시", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-21.jpg", thumb: "assets/perks/thumb/perks-tablet-21.jpg", file: "assets/perks/tablet/perks-tablet-21.jpg", name: "정인_태블릿배경화면_21_폴라로이드 보드_블러시.jpg" },
      { title: "폴라로이드 보드 · 오트", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-22.jpg", thumb: "assets/perks/thumb/perks-tablet-22.jpg", file: "assets/perks/tablet/perks-tablet-22.jpg", name: "정인_태블릿배경화면_22_폴라로이드 보드_오트.jpg" },
      { title: "폴라로이드 보드 · 라벤더", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-23.jpg", thumb: "assets/perks/thumb/perks-tablet-23.jpg", file: "assets/perks/tablet/perks-tablet-23.jpg", name: "정인_태블릿배경화면_23_폴라로이드 보드_라벤더.jpg" },
      { title: "폴라로이드 보드 · 크림", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-24.jpg", thumb: "assets/perks/thumb/perks-tablet-24.jpg", file: "assets/perks/tablet/perks-tablet-24.jpg", name: "정인_태블릿배경화면_24_폴라로이드 보드_크림.jpg" },
      { title: "폴라로이드 보드 · 세이지", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-25.jpg", thumb: "assets/perks/thumb/perks-tablet-25.jpg", file: "assets/perks/tablet/perks-tablet-25.jpg", name: "정인_태블릿배경화면_25_폴라로이드 보드_세이지.jpg" },
      { title: "아치 트리오 · 오트", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-26.jpg", thumb: "assets/perks/thumb/perks-tablet-26.jpg", file: "assets/perks/tablet/perks-tablet-26.jpg", name: "정인_태블릿배경화면_26_아치 트리오_오트.jpg" },
      { title: "아치 트리오 · 블러시", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-27.jpg", thumb: "assets/perks/thumb/perks-tablet-27.jpg", file: "assets/perks/tablet/perks-tablet-27.jpg", name: "정인_태블릿배경화면_27_아치 트리오_블러시.jpg" },
      { title: "아치 트리오 · 더스티블루", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-28.jpg", thumb: "assets/perks/thumb/perks-tablet-28.jpg", file: "assets/perks/tablet/perks-tablet-28.jpg", name: "정인_태블릿배경화면_28_아치 트리오_더스티블루.jpg" },
      { title: "아치 트리오 · 라벤더", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-29.jpg", thumb: "assets/perks/thumb/perks-tablet-29.jpg", file: "assets/perks/tablet/perks-tablet-29.jpg", name: "정인_태블릿배경화면_29_아치 트리오_라벤더.jpg" },
      { title: "아치 트리오 · 체리", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-30.jpg", thumb: "assets/perks/thumb/perks-tablet-30.jpg", file: "assets/perks/tablet/perks-tablet-30.jpg", name: "정인_태블릿배경화면_30_아치 트리오_체리.jpg" },
      { title: "콜라주 보드 · 크림", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-31.jpg", thumb: "assets/perks/thumb/perks-tablet-31.jpg", file: "assets/perks/tablet/perks-tablet-31.jpg", name: "정인_태블릿배경화면_31_콜라주 보드_크림.jpg" },
      { title: "콜라주 보드 · 모카", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-32.jpg", thumb: "assets/perks/thumb/perks-tablet-32.jpg", file: "assets/perks/tablet/perks-tablet-32.jpg", name: "정인_태블릿배경화면_32_콜라주 보드_모카.jpg" },
      { title: "콜라주 보드 · 세이지", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-33.jpg", thumb: "assets/perks/thumb/perks-tablet-33.jpg", file: "assets/perks/tablet/perks-tablet-33.jpg", name: "정인_태블릿배경화면_33_콜라주 보드_세이지.jpg" },
      { title: "콜라주 보드 · 로즈", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-34.jpg", thumb: "assets/perks/thumb/perks-tablet-34.jpg", file: "assets/perks/tablet/perks-tablet-34.jpg", name: "정인_태블릿배경화면_34_콜라주 보드_로즈.jpg" },
      { title: "콜라주 보드 · 버터", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-35.jpg", thumb: "assets/perks/thumb/perks-tablet-35.jpg", file: "assets/perks/tablet/perks-tablet-35.jpg", name: "정인_태블릿배경화면_35_콜라주 보드_버터.jpg" },
      { title: "원형 프레임 · 라벤더", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-36.jpg", thumb: "assets/perks/thumb/perks-tablet-36.jpg", file: "assets/perks/tablet/perks-tablet-36.jpg", name: "정인_태블릿배경화면_36_원형 프레임_라벤더.jpg" },
      { title: "원형 프레임 · 블러시", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-37.jpg", thumb: "assets/perks/thumb/perks-tablet-37.jpg", file: "assets/perks/tablet/perks-tablet-37.jpg", name: "정인_태블릿배경화면_37_원형 프레임_블러시.jpg" },
      { title: "원형 프레임 · 오트", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-38.jpg", thumb: "assets/perks/thumb/perks-tablet-38.jpg", file: "assets/perks/tablet/perks-tablet-38.jpg", name: "정인_태블릿배경화면_38_원형 프레임_오트.jpg" },
      { title: "원형 프레임 · 더스티블루", desc: "2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-39.jpg", thumb: "assets/perks/thumb/perks-tablet-39.jpg", file: "assets/perks/tablet/perks-tablet-39.jpg", name: "정인_태블릿배경화면_39_원형 프레임_더스티블루.jpg" },
      { title: "원형 프레임 · 크림", desc: "2732 × 2048 · 태블릿", img: "assets/perks/tablet/perks-tablet-40.jpg", thumb: "assets/perks/thumb/perks-tablet-40.jpg", file: "assets/perks/tablet/perks-tablet-40.jpg", name: "정인_태블릿배경화면_40_원형 프레임_크림.jpg" }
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
