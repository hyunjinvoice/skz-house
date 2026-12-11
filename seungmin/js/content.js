/* ==========================================================================
   승민의 인생네컷 0922 · 기본 콘텐츠 (관리자 → 메뉴 글씨 / 게시글에서 모두 수정 가능)
   ========================================================================== */
window.IN = window.IN || {};

IN.CONTENT = {
  /* 격자 메뉴 · 사이드 메뉴 (아이콘 · 이름 · 부제) */
  menu: {
    game:     { icon: '📸', label: '인생 4컷', desc: '승민이 인생네컷 찍기', sub: '랜덤 타이밍 네 컷' },
    wall:     { icon: '💌', label: '승민이 생일 축하해주기', desc: '스테이들의 축하 모아보기', sub: '' },
    gallery:  { icon: '🖼️', label: '승민이 갤러리', desc: '공식·인스타 사진 모음', sub: '' },
    perks:    { icon: '🎁', label: '디지털 특전', desc: '폰·태블릿 배경화면 80종', sub: '' },
    cams:     { icon: '🎬', label: '무대 직캠', desc: '레전드 무대 모아보기', sub: '' },
    playlist: { icon: '🎧', label: '보컬 / 플리', desc: '킬링파트 & 자작곡', sub: '' },
    share:    { icon: '🤝', label: '나눔존', desc: '스테이끼리 나눔해요', sub: '' }
  },

  /* 각 화면의 제목 · 설명 */
  views: {
    game: { eyebrow: 'PHOTOBOOTH', title: "📸 SEUNGMIN'S LIFE 4 CUT", desc: '프레임과 색을 고르고, 랜덤으로 지나가는 승민 사진을 프레임 안에 맞춰 STOP! 네 컷을 찍은 뒤 퍼핌 스티커와 글씨로 꾸며 PNG로 저장해요. 완성한 네컷은 자랑존에 올릴 수 있어요.' },
    wall: { eyebrow: 'MESSAGE', title: '💌 승민이 생일 축하해주기', desc: '승민이에게 생일 축하 인사를 남겨 주세요. 남긴 글은 모두에게 보여요.' },
    gallery: { eyebrow: 'PHOTO GALLERY', title: '🖼️ 승민이 갤러리', desc: '승민이의 사진을 모아 두는 곳이에요. 사진을 누르면 크게 보고 저장할 수 있어요.' },
    perks: { eyebrow: 'DIGITAL GIFT', title: '🎁 디지털 생카 특전', desc: '승민 사진으로 만든 배경화면이에요. 핸드폰 40종 · 태블릿 40종을 바로 저장해 보세요. (사진 출처: 승민·Stray Kids 공식 인스타그램)' },
    cams: { eyebrow: 'FANCAM', title: '🎬 무대 직캠 모음', desc: '승민이의 무대를 모아 봤어요. 카드를 누르면 유튜브로 이어져요.' },
    playlist: { eyebrow: 'VOCAL & PLAYLIST', title: '🎧 보컬 · 플리', desc: '승민이의 목소리를 모아 들을 수 있는 코너예요. 카드를 누르면 유튜브로 이어져요.' },
    share: { eyebrow: 'GIVE & SHARE', title: '🤝 나눔존', desc: '스테이끼리 포토카드·인형·굿즈를 나눠요. 회원가입 없이 등록하고, 관리자 확인 뒤 공개돼요.' }
  },

  /* 게시글 — 갤러리 / 직캠 / 플리 / 특전 */
  posts: {
    gallery: [
      { src: 'assets/sample/gallery-1.jpg', title: '볼파크 데이', caption: '볼파크 데이', sample: true },
      { src: 'assets/sample/gallery-2.jpg', title: '첫눈', caption: '첫눈', sample: true },
      { src: 'assets/sample/gallery-3.jpg', title: '피크닉', caption: '피크닉', sample: true },
      { src: 'assets/sample/gallery-4.jpg', title: '보컬', caption: '보컬', sample: true }
    ],
    cams: [
      { title: "[MPD직캠] 승민 4K 'JJAM' · MCOUNTDOWN 2024.8.8", youtubeId: 'qXxP-YHUDKo' },
      { title: "[MPD직캠] 승민 4K '특(S-Class)' · MCOUNTDOWN 2023.6.8", youtubeId: 'rsGgKwsTWqo' },
      { title: "[MPD직캠] 승민 4K '소리꾼' · MCOUNTDOWN 2021.8.26", youtubeId: 'fN-I1S-5xY4' },
      { title: "[MPD직캠] 승민 4K 'MANIAC' · MCOUNTDOWN 2022.4.7", youtubeId: 'hK5mZ1NdA6A' },
      { title: "[MPD직캠] 승민 4K 'Back Door' · MCOUNTDOWN 2020.9.17", youtubeId: 'DBTCP34PPW4' }
    ],
    playlist: [
      { title: 'Seungmin "Hold On" · SKZ-RECORD', youtubeId: '89fCmIOkL9o' },
      { title: 'Seungmin "급류(Into The Current)" · SKZ-RECORD', youtubeId: 'sw1YLrdaUnA' },
      { title: 'Seungmin "제자리걸음" · SKZ-RECORD', search: 'https://www.youtube.com/results?search_query=SKZ-RECORD+%EC%8A%B9%EB%AF%BC+%EC%A0%9C%EC%9E%90%EB%A6%AC%EA%B1%B8%EC%9D%8C', placeholder: true },
      { title: 'Changbin, Seungmin "조각" · SKZ-RECORD', youtubeId: 'EkB9yZuN7xY' },
      { title: 'Seungmin "시작" Cover · SKZ-RECORD', youtubeId: '5FpwF-v8_q0' }
    ],
    perksPhone: [
      { title: "폰 배경화면 01", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-01.jpg", thumb: "assets/perks/thumb/perks-phone-01.jpg", file: "assets/perks/phone/perks-phone-01.jpg", name: "승민_폰배경화면_01.jpg" },
      { title: "폰 배경화면 02", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-02.jpg", thumb: "assets/perks/thumb/perks-phone-02.jpg", file: "assets/perks/phone/perks-phone-02.jpg", name: "승민_폰배경화면_02.jpg" },
      { title: "폰 배경화면 03", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-03.jpg", thumb: "assets/perks/thumb/perks-phone-03.jpg", file: "assets/perks/phone/perks-phone-03.jpg", name: "승민_폰배경화면_03.jpg" },
      { title: "폰 배경화면 04", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-04.jpg", thumb: "assets/perks/thumb/perks-phone-04.jpg", file: "assets/perks/phone/perks-phone-04.jpg", name: "승민_폰배경화면_04.jpg" },
      { title: "폰 배경화면 05", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-05.jpg", thumb: "assets/perks/thumb/perks-phone-05.jpg", file: "assets/perks/phone/perks-phone-05.jpg", name: "승민_폰배경화면_05.jpg" },
      { title: "폰 배경화면 06", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-06.jpg", thumb: "assets/perks/thumb/perks-phone-06.jpg", file: "assets/perks/phone/perks-phone-06.jpg", name: "승민_폰배경화면_06.jpg" },
      { title: "폰 배경화면 07", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-07.jpg", thumb: "assets/perks/thumb/perks-phone-07.jpg", file: "assets/perks/phone/perks-phone-07.jpg", name: "승민_폰배경화면_07.jpg" },
      { title: "폰 배경화면 08", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-08.jpg", thumb: "assets/perks/thumb/perks-phone-08.jpg", file: "assets/perks/phone/perks-phone-08.jpg", name: "승민_폰배경화면_08.jpg" },
      { title: "폰 배경화면 09", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-09.jpg", thumb: "assets/perks/thumb/perks-phone-09.jpg", file: "assets/perks/phone/perks-phone-09.jpg", name: "승민_폰배경화면_09.jpg" },
      { title: "폰 배경화면 10", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-10.jpg", thumb: "assets/perks/thumb/perks-phone-10.jpg", file: "assets/perks/phone/perks-phone-10.jpg", name: "승민_폰배경화면_10.jpg" },
      { title: "폰 배경화면 11", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-11.jpg", thumb: "assets/perks/thumb/perks-phone-11.jpg", file: "assets/perks/phone/perks-phone-11.jpg", name: "승민_폰배경화면_11.jpg" },
      { title: "폰 배경화면 12", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-12.jpg", thumb: "assets/perks/thumb/perks-phone-12.jpg", file: "assets/perks/phone/perks-phone-12.jpg", name: "승민_폰배경화면_12.jpg" },
      { title: "폰 배경화면 13", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-13.jpg", thumb: "assets/perks/thumb/perks-phone-13.jpg", file: "assets/perks/phone/perks-phone-13.jpg", name: "승민_폰배경화면_13.jpg" },
      { title: "폰 배경화면 14", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-14.jpg", thumb: "assets/perks/thumb/perks-phone-14.jpg", file: "assets/perks/phone/perks-phone-14.jpg", name: "승민_폰배경화면_14.jpg" },
      { title: "폰 배경화면 15", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-15.jpg", thumb: "assets/perks/thumb/perks-phone-15.jpg", file: "assets/perks/phone/perks-phone-15.jpg", name: "승민_폰배경화면_15.jpg" },
      { title: "폰 배경화면 16", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-16.jpg", thumb: "assets/perks/thumb/perks-phone-16.jpg", file: "assets/perks/phone/perks-phone-16.jpg", name: "승민_폰배경화면_16.jpg" },
      { title: "폰 배경화면 17", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-17.jpg", thumb: "assets/perks/thumb/perks-phone-17.jpg", file: "assets/perks/phone/perks-phone-17.jpg", name: "승민_폰배경화면_17.jpg" },
      { title: "폰 배경화면 18", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-18.jpg", thumb: "assets/perks/thumb/perks-phone-18.jpg", file: "assets/perks/phone/perks-phone-18.jpg", name: "승민_폰배경화면_18.jpg" },
      { title: "폰 배경화면 19", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-19.jpg", thumb: "assets/perks/thumb/perks-phone-19.jpg", file: "assets/perks/phone/perks-phone-19.jpg", name: "승민_폰배경화면_19.jpg" },
      { title: "폰 배경화면 20", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-20.jpg", thumb: "assets/perks/thumb/perks-phone-20.jpg", file: "assets/perks/phone/perks-phone-20.jpg", name: "승민_폰배경화면_20.jpg" },
      { title: "폰 배경화면 21", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-21.jpg", thumb: "assets/perks/thumb/perks-phone-21.jpg", file: "assets/perks/phone/perks-phone-21.jpg", name: "승민_폰배경화면_21.jpg" },
      { title: "폰 배경화면 22", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-22.jpg", thumb: "assets/perks/thumb/perks-phone-22.jpg", file: "assets/perks/phone/perks-phone-22.jpg", name: "승민_폰배경화면_22.jpg" },
      { title: "폰 배경화면 23", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-23.jpg", thumb: "assets/perks/thumb/perks-phone-23.jpg", file: "assets/perks/phone/perks-phone-23.jpg", name: "승민_폰배경화면_23.jpg" },
      { title: "폰 배경화면 24", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-24.jpg", thumb: "assets/perks/thumb/perks-phone-24.jpg", file: "assets/perks/phone/perks-phone-24.jpg", name: "승민_폰배경화면_24.jpg" },
      { title: "폰 배경화면 25", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-25.jpg", thumb: "assets/perks/thumb/perks-phone-25.jpg", file: "assets/perks/phone/perks-phone-25.jpg", name: "승민_폰배경화면_25.jpg" },
      { title: "폰 배경화면 26", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-26.jpg", thumb: "assets/perks/thumb/perks-phone-26.jpg", file: "assets/perks/phone/perks-phone-26.jpg", name: "승민_폰배경화면_26.jpg" },
      { title: "폰 배경화면 27", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-27.jpg", thumb: "assets/perks/thumb/perks-phone-27.jpg", file: "assets/perks/phone/perks-phone-27.jpg", name: "승민_폰배경화면_27.jpg" },
      { title: "폰 배경화면 28", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-28.jpg", thumb: "assets/perks/thumb/perks-phone-28.jpg", file: "assets/perks/phone/perks-phone-28.jpg", name: "승민_폰배경화면_28.jpg" },
      { title: "폰 배경화면 29", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-29.jpg", thumb: "assets/perks/thumb/perks-phone-29.jpg", file: "assets/perks/phone/perks-phone-29.jpg", name: "승민_폰배경화면_29.jpg" },
      { title: "폰 배경화면 30", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-30.jpg", thumb: "assets/perks/thumb/perks-phone-30.jpg", file: "assets/perks/phone/perks-phone-30.jpg", name: "승민_폰배경화면_30.jpg" },
      { title: "폰 배경화면 31", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-31.jpg", thumb: "assets/perks/thumb/perks-phone-31.jpg", file: "assets/perks/phone/perks-phone-31.jpg", name: "승민_폰배경화면_31.jpg" },
      { title: "폰 배경화면 32", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-32.jpg", thumb: "assets/perks/thumb/perks-phone-32.jpg", file: "assets/perks/phone/perks-phone-32.jpg", name: "승민_폰배경화면_32.jpg" },
      { title: "폰 배경화면 33", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-33.jpg", thumb: "assets/perks/thumb/perks-phone-33.jpg", file: "assets/perks/phone/perks-phone-33.jpg", name: "승민_폰배경화면_33.jpg" },
      { title: "폰 배경화면 34", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-34.jpg", thumb: "assets/perks/thumb/perks-phone-34.jpg", file: "assets/perks/phone/perks-phone-34.jpg", name: "승민_폰배경화면_34.jpg" },
      { title: "폰 배경화면 35", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-35.jpg", thumb: "assets/perks/thumb/perks-phone-35.jpg", file: "assets/perks/phone/perks-phone-35.jpg", name: "승민_폰배경화면_35.jpg" },
      { title: "폰 배경화면 36", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-36.jpg", thumb: "assets/perks/thumb/perks-phone-36.jpg", file: "assets/perks/phone/perks-phone-36.jpg", name: "승민_폰배경화면_36.jpg" },
      { title: "폰 배경화면 37", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-37.jpg", thumb: "assets/perks/thumb/perks-phone-37.jpg", file: "assets/perks/phone/perks-phone-37.jpg", name: "승민_폰배경화면_37.jpg" },
      { title: "폰 배경화면 38", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-38.jpg", thumb: "assets/perks/thumb/perks-phone-38.jpg", file: "assets/perks/phone/perks-phone-38.jpg", name: "승민_폰배경화면_38.jpg" },
      { title: "폰 배경화면 39", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-39.jpg", thumb: "assets/perks/thumb/perks-phone-39.jpg", file: "assets/perks/phone/perks-phone-39.jpg", name: "승민_폰배경화면_39.jpg" },
      { title: "폰 배경화면 40", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-40.jpg", thumb: "assets/perks/thumb/perks-phone-40.jpg", file: "assets/perks/phone/perks-phone-40.jpg", name: "승민_폰배경화면_40.jpg" },
    ],
    perksTablet: [
      { title: "태블릿 배경화면 01", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-01.jpg", thumb: "assets/perks/thumb/perks-tablet-01.jpg", file: "assets/perks/tablet/perks-tablet-01.jpg", name: "승민_태블릿배경화면_01.jpg" },
      { title: "태블릿 배경화면 02", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-02.jpg", thumb: "assets/perks/thumb/perks-tablet-02.jpg", file: "assets/perks/tablet/perks-tablet-02.jpg", name: "승민_태블릿배경화면_02.jpg" },
      { title: "태블릿 배경화면 03", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-03.jpg", thumb: "assets/perks/thumb/perks-tablet-03.jpg", file: "assets/perks/tablet/perks-tablet-03.jpg", name: "승민_태블릿배경화면_03.jpg" },
      { title: "태블릿 배경화면 04", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-04.jpg", thumb: "assets/perks/thumb/perks-tablet-04.jpg", file: "assets/perks/tablet/perks-tablet-04.jpg", name: "승민_태블릿배경화면_04.jpg" },
      { title: "태블릿 배경화면 05", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-05.jpg", thumb: "assets/perks/thumb/perks-tablet-05.jpg", file: "assets/perks/tablet/perks-tablet-05.jpg", name: "승민_태블릿배경화면_05.jpg" },
      { title: "태블릿 배경화면 06", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-06.jpg", thumb: "assets/perks/thumb/perks-tablet-06.jpg", file: "assets/perks/tablet/perks-tablet-06.jpg", name: "승민_태블릿배경화면_06.jpg" },
      { title: "태블릿 배경화면 07", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-07.jpg", thumb: "assets/perks/thumb/perks-tablet-07.jpg", file: "assets/perks/tablet/perks-tablet-07.jpg", name: "승민_태블릿배경화면_07.jpg" },
      { title: "태블릿 배경화면 08", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-08.jpg", thumb: "assets/perks/thumb/perks-tablet-08.jpg", file: "assets/perks/tablet/perks-tablet-08.jpg", name: "승민_태블릿배경화면_08.jpg" },
      { title: "태블릿 배경화면 09", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-09.jpg", thumb: "assets/perks/thumb/perks-tablet-09.jpg", file: "assets/perks/tablet/perks-tablet-09.jpg", name: "승민_태블릿배경화면_09.jpg" },
      { title: "태블릿 배경화면 10", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-10.jpg", thumb: "assets/perks/thumb/perks-tablet-10.jpg", file: "assets/perks/tablet/perks-tablet-10.jpg", name: "승민_태블릿배경화면_10.jpg" },
      { title: "태블릿 배경화면 11", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-11.jpg", thumb: "assets/perks/thumb/perks-tablet-11.jpg", file: "assets/perks/tablet/perks-tablet-11.jpg", name: "승민_태블릿배경화면_11.jpg" },
      { title: "태블릿 배경화면 12", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-12.jpg", thumb: "assets/perks/thumb/perks-tablet-12.jpg", file: "assets/perks/tablet/perks-tablet-12.jpg", name: "승민_태블릿배경화면_12.jpg" },
      { title: "태블릿 배경화면 13", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-13.jpg", thumb: "assets/perks/thumb/perks-tablet-13.jpg", file: "assets/perks/tablet/perks-tablet-13.jpg", name: "승민_태블릿배경화면_13.jpg" },
      { title: "태블릿 배경화면 14", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-14.jpg", thumb: "assets/perks/thumb/perks-tablet-14.jpg", file: "assets/perks/tablet/perks-tablet-14.jpg", name: "승민_태블릿배경화면_14.jpg" },
      { title: "태블릿 배경화면 15", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-15.jpg", thumb: "assets/perks/thumb/perks-tablet-15.jpg", file: "assets/perks/tablet/perks-tablet-15.jpg", name: "승민_태블릿배경화면_15.jpg" },
      { title: "태블릿 배경화면 16", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-16.jpg", thumb: "assets/perks/thumb/perks-tablet-16.jpg", file: "assets/perks/tablet/perks-tablet-16.jpg", name: "승민_태블릿배경화면_16.jpg" },
      { title: "태블릿 배경화면 17", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-17.jpg", thumb: "assets/perks/thumb/perks-tablet-17.jpg", file: "assets/perks/tablet/perks-tablet-17.jpg", name: "승민_태블릿배경화면_17.jpg" },
      { title: "태블릿 배경화면 18", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-18.jpg", thumb: "assets/perks/thumb/perks-tablet-18.jpg", file: "assets/perks/tablet/perks-tablet-18.jpg", name: "승민_태블릿배경화면_18.jpg" },
      { title: "태블릿 배경화면 19", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-19.jpg", thumb: "assets/perks/thumb/perks-tablet-19.jpg", file: "assets/perks/tablet/perks-tablet-19.jpg", name: "승민_태블릿배경화면_19.jpg" },
      { title: "태블릿 배경화면 20", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-20.jpg", thumb: "assets/perks/thumb/perks-tablet-20.jpg", file: "assets/perks/tablet/perks-tablet-20.jpg", name: "승민_태블릿배경화면_20.jpg" },
      { title: "태블릿 배경화면 21", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-21.jpg", thumb: "assets/perks/thumb/perks-tablet-21.jpg", file: "assets/perks/tablet/perks-tablet-21.jpg", name: "승민_태블릿배경화면_21.jpg" },
      { title: "태블릿 배경화면 22", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-22.jpg", thumb: "assets/perks/thumb/perks-tablet-22.jpg", file: "assets/perks/tablet/perks-tablet-22.jpg", name: "승민_태블릿배경화면_22.jpg" },
      { title: "태블릿 배경화면 23", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-23.jpg", thumb: "assets/perks/thumb/perks-tablet-23.jpg", file: "assets/perks/tablet/perks-tablet-23.jpg", name: "승민_태블릿배경화면_23.jpg" },
      { title: "태블릿 배경화면 24", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-24.jpg", thumb: "assets/perks/thumb/perks-tablet-24.jpg", file: "assets/perks/tablet/perks-tablet-24.jpg", name: "승민_태블릿배경화면_24.jpg" },
      { title: "태블릿 배경화면 25", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-25.jpg", thumb: "assets/perks/thumb/perks-tablet-25.jpg", file: "assets/perks/tablet/perks-tablet-25.jpg", name: "승민_태블릿배경화면_25.jpg" },
      { title: "태블릿 배경화면 26", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-26.jpg", thumb: "assets/perks/thumb/perks-tablet-26.jpg", file: "assets/perks/tablet/perks-tablet-26.jpg", name: "승민_태블릿배경화면_26.jpg" },
      { title: "태블릿 배경화면 27", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-27.jpg", thumb: "assets/perks/thumb/perks-tablet-27.jpg", file: "assets/perks/tablet/perks-tablet-27.jpg", name: "승민_태블릿배경화면_27.jpg" },
      { title: "태블릿 배경화면 28", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-28.jpg", thumb: "assets/perks/thumb/perks-tablet-28.jpg", file: "assets/perks/tablet/perks-tablet-28.jpg", name: "승민_태블릿배경화면_28.jpg" },
      { title: "태블릿 배경화면 29", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-29.jpg", thumb: "assets/perks/thumb/perks-tablet-29.jpg", file: "assets/perks/tablet/perks-tablet-29.jpg", name: "승민_태블릿배경화면_29.jpg" },
      { title: "태블릿 배경화면 30", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-30.jpg", thumb: "assets/perks/thumb/perks-tablet-30.jpg", file: "assets/perks/tablet/perks-tablet-30.jpg", name: "승민_태블릿배경화면_30.jpg" },
      { title: "태블릿 배경화면 31", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-31.jpg", thumb: "assets/perks/thumb/perks-tablet-31.jpg", file: "assets/perks/tablet/perks-tablet-31.jpg", name: "승민_태블릿배경화면_31.jpg" },
      { title: "태블릿 배경화면 32", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-32.jpg", thumb: "assets/perks/thumb/perks-tablet-32.jpg", file: "assets/perks/tablet/perks-tablet-32.jpg", name: "승민_태블릿배경화면_32.jpg" },
      { title: "태블릿 배경화면 33", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-33.jpg", thumb: "assets/perks/thumb/perks-tablet-33.jpg", file: "assets/perks/tablet/perks-tablet-33.jpg", name: "승민_태블릿배경화면_33.jpg" },
      { title: "태블릿 배경화면 34", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-34.jpg", thumb: "assets/perks/thumb/perks-tablet-34.jpg", file: "assets/perks/tablet/perks-tablet-34.jpg", name: "승민_태블릿배경화면_34.jpg" },
      { title: "태블릿 배경화면 35", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-35.jpg", thumb: "assets/perks/thumb/perks-tablet-35.jpg", file: "assets/perks/tablet/perks-tablet-35.jpg", name: "승민_태블릿배경화면_35.jpg" },
      { title: "태블릿 배경화면 36", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-36.jpg", thumb: "assets/perks/thumb/perks-tablet-36.jpg", file: "assets/perks/tablet/perks-tablet-36.jpg", name: "승민_태블릿배경화면_36.jpg" },
      { title: "태블릿 배경화면 37", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-37.jpg", thumb: "assets/perks/thumb/perks-tablet-37.jpg", file: "assets/perks/tablet/perks-tablet-37.jpg", name: "승민_태블릿배경화면_37.jpg" },
      { title: "태블릿 배경화면 38", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-38.jpg", thumb: "assets/perks/thumb/perks-tablet-38.jpg", file: "assets/perks/tablet/perks-tablet-38.jpg", name: "승민_태블릿배경화면_38.jpg" },
      { title: "태블릿 배경화면 39", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-39.jpg", thumb: "assets/perks/thumb/perks-tablet-39.jpg", file: "assets/perks/tablet/perks-tablet-39.jpg", name: "승민_태블릿배경화면_39.jpg" },
      { title: "태블릿 배경화면 40", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-40.jpg", thumb: "assets/perks/thumb/perks-tablet-40.jpg", file: "assets/perks/tablet/perks-tablet-40.jpg", name: "승민_태블릿배경화면_40.jpg" },
    ]
  },

  /* 나눔존 체험용 예시 (관리자에서 지울 수 있어요) */
  shareSamples: [
    {
      id: 'share-sample-1', nick: '현진이목소리감별사', title: '승민 포토카드 2장 나눔',
      body: '앨범 포카 중복이라 나눔해요. 편하게 DM 주세요!', give: '포토카드 2장',
      photos: ['assets/sample/share-1.jpg'],
      contact: { instagram: 'hyunjinvoice' }, password: '0922', status: 'approved', sample: true,
      createdAt: '2026-12-01T10:12:00+09:00'
    },
    {
      id: 'share-sample-2', nick: '현진이목소리감별사', title: '퍼핌 미니 인형 나눔',
      body: '책상 정리하면서 나눔합니다. 반택비만 부담해 주세요.', give: '미니 인형 1개',
      photos: ['assets/sample/share-2.jpg'],
      contact: { x: 'hyunjinvoice' }, password: '0922', status: 'approved', sample: true,
      createdAt: '2026-12-02T19:40:00+09:00'
    }
  ]
};
