/* ==========================================================================
   CHAN'S BACKSTAGE 1003 · 기본 콘텐츠 (관리자 → 메뉴 글씨 / 게시글에서 모두 수정 가능)
   ========================================================================== */
window.IN = window.IN || {};

IN.CONTENT = {
  /* 격자 메뉴 · 사이드 메뉴 (아이콘 · 이름 · 부제) */
  menu: {
    game:     { icon: '🎤', label: '백스테이지 미션', desc: '찬이 생일 무대를 완성하기', sub: '' },
    wall:     { icon: '💌', label: '찬이 생일 축하해주기', desc: '스테이들의 축하 모아보기', sub: '' },
    gallery:  { icon: '📸', label: '찬이 갤러리', desc: '공식·인스타 사진 모음', sub: '' },
    perks:    { icon: '🎁', label: '디지털 특전', desc: '폰·태블릿 배경화면 80종', sub: '' },
    cams:     { icon: '🎬', label: '무대 직캠', desc: '레전드 무대 모아보기', sub: '' },
    playlist: { icon: '🎧', label: '보컬 / 플리', desc: '킬링파트 & 자작곡', sub: '' },
    share:    { icon: '🤝', label: '나눔존', desc: '스테이끼리 나눔해요', sub: '' }
  },

  /* 각 화면의 제목 · 설명 */
  views: {
    game: { eyebrow: 'MAIN GAME', title: `🎤 CHAN'S BACKSTAGE 1003`, desc: '공연 시작 전, 백스테이지를 자유롭게 누비며 흩어진 장비와 소품 8개를 찾아 무대를 완성하세요. 대기실·녹음실·조명실·소품 보관실·의상실·컨트롤룸·연습실을 열어 보고, 서랍·커튼·상자를 직접 확인하는 탐험 퍼즐이에요.' },
    wall: { eyebrow: 'MESSAGE', title: '💌 찬이 생일 축하해주기', desc: '방찬에게 생일 축하 인사를 남겨 주세요. 남긴 글은 모두에게 보여요.' },
    gallery: { eyebrow: 'PHOTO GALLERY', title: '📸 찬이 갤러리', desc: '방찬의 사진을 모아 두는 곳이에요. 사진을 누르면 크게 보고 저장할 수 있어요.' },
    perks: { eyebrow: 'DIGITAL GIFT', title: '🎁 디지털 생카 특전', desc: '방찬 사진으로 만든 배경화면이에요. 핸드폰 40종 · 태블릿 40종을 바로 저장해 보세요. (사진 출처: 방찬·Stray Kids 공식 인스타그램)' },
    cams: { eyebrow: 'FANCAM', title: '🎬 무대 직캠 모음', desc: '방찬의 무대를 모아 봤어요. 카드를 누르면 유튜브로 이어져요.' },
    playlist: { eyebrow: 'VOCAL & PLAYLIST', title: '🎧 보컬 · 플리', desc: '방찬의 목소리를 모아 들을 수 있는 코너예요. 카드를 누르면 유튜브로 이어져요.' },
    share: { eyebrow: 'GIVE & SHARE', title: '🤝 나눔존', desc: '스테이끼리 포토카드·인형·굿즈를 나눠요. 회원가입 없이 등록하고, 관리자 확인 뒤 공개돼요.' }
  },

  /* 게시글 — 갤러리 / 직캠 / 플리 / 특전 */
  posts: {
    gallery: [
      { src: 'assets/sample/gallery-1.jpg', title: 'BACKSTAGE 1003', sample: true },
      { src: 'assets/sample/gallery-2.jpg', title: 'STAGE READY', sample: true },
      { src: 'assets/sample/gallery-3.jpg', title: 'ETERNITY', sample: true },
      { src: 'assets/sample/gallery-4.jpg', title: 'FOR STAY', sample: true }
    ],
    cams: [
      { title: "[MPD직캠] 방찬 직캠 4K 'JJAM' · MCOUNTDOWN 2024.8.8", youtubeId: '8c-eW9C1U5k', note: 'M2 · 4K 직캠' },
      { title: "[MPD직캠] 방찬 직캠 4K 'Chk Chk Boom' · MCOUNTDOWN 2024.8.8", youtubeId: 'bycjTxuCCFw', note: 'M2 · 4K 직캠' },
      { title: "[MPD직캠] 방찬 직캠 4K 'Easy' · MCOUNTDOWN 2020.7.9", youtubeId: 'GlLvfD6Nr3A', note: 'M2 · 4K 직캠' },
      { title: "[MPD직캠] 방찬 직캠 4K '소리꾼' · MCOUNTDOWN 2021.8.26", youtubeId: '6X8b50FQLXw', note: 'M2 · 4K 직캠' },
      { title: "[MPD직캠] 방찬 직캠 4K '부작용' · MCOUNTDOWN 2019.6.20", youtubeId: 'YMOt2DudxfU', note: 'M2 · 4K 직캠' }
    ],
    playlist: [
      { title: 'Bang Chan “Eternity” | [Stray Kids : SKZ-RECORD]', youtubeId: 'b4zq-KJLUf0', note: '찬이의 자작곡 · SKZ-RECORD' },
      { title: 'Connected (방찬) | SKZ-REPLAY', youtubeId: 'fZRZGbc7KHs', note: 'SKZ-REPLAY · 방찬 솔로' },
      { title: 'Bang Chan, Lee Know “Drive” | [Stray Kids : SKZ-PLAYER]', youtubeId: '3P-wT723kYs', note: 'SKZ-PLAYER · 방찬 & 리노' }
    ],
    perksPhone: [
      { title: "폰 배경화면 01", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-01.jpg", thumb: "assets/perks/thumb/perks-phone-01.jpg", file: "assets/perks/phone/perks-phone-01.jpg", name: "방찬_폰배경화면_01.jpg" },
      { title: "폰 배경화면 02", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-02.jpg", thumb: "assets/perks/thumb/perks-phone-02.jpg", file: "assets/perks/phone/perks-phone-02.jpg", name: "방찬_폰배경화면_02.jpg" },
      { title: "폰 배경화면 03", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-03.jpg", thumb: "assets/perks/thumb/perks-phone-03.jpg", file: "assets/perks/phone/perks-phone-03.jpg", name: "방찬_폰배경화면_03.jpg" },
      { title: "폰 배경화면 04", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-04.jpg", thumb: "assets/perks/thumb/perks-phone-04.jpg", file: "assets/perks/phone/perks-phone-04.jpg", name: "방찬_폰배경화면_04.jpg" },
      { title: "폰 배경화면 05", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-05.jpg", thumb: "assets/perks/thumb/perks-phone-05.jpg", file: "assets/perks/phone/perks-phone-05.jpg", name: "방찬_폰배경화면_05.jpg" },
      { title: "폰 배경화면 06", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-06.jpg", thumb: "assets/perks/thumb/perks-phone-06.jpg", file: "assets/perks/phone/perks-phone-06.jpg", name: "방찬_폰배경화면_06.jpg" },
      { title: "폰 배경화면 07", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-07.jpg", thumb: "assets/perks/thumb/perks-phone-07.jpg", file: "assets/perks/phone/perks-phone-07.jpg", name: "방찬_폰배경화면_07.jpg" },
      { title: "폰 배경화면 08", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-08.jpg", thumb: "assets/perks/thumb/perks-phone-08.jpg", file: "assets/perks/phone/perks-phone-08.jpg", name: "방찬_폰배경화면_08.jpg" },
      { title: "폰 배경화면 09", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-09.jpg", thumb: "assets/perks/thumb/perks-phone-09.jpg", file: "assets/perks/phone/perks-phone-09.jpg", name: "방찬_폰배경화면_09.jpg" },
      { title: "폰 배경화면 10", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-10.jpg", thumb: "assets/perks/thumb/perks-phone-10.jpg", file: "assets/perks/phone/perks-phone-10.jpg", name: "방찬_폰배경화면_10.jpg" },
      { title: "폰 배경화면 11", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-11.jpg", thumb: "assets/perks/thumb/perks-phone-11.jpg", file: "assets/perks/phone/perks-phone-11.jpg", name: "방찬_폰배경화면_11.jpg" },
      { title: "폰 배경화면 12", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-12.jpg", thumb: "assets/perks/thumb/perks-phone-12.jpg", file: "assets/perks/phone/perks-phone-12.jpg", name: "방찬_폰배경화면_12.jpg" },
      { title: "폰 배경화면 13", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-13.jpg", thumb: "assets/perks/thumb/perks-phone-13.jpg", file: "assets/perks/phone/perks-phone-13.jpg", name: "방찬_폰배경화면_13.jpg" },
      { title: "폰 배경화면 14", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-14.jpg", thumb: "assets/perks/thumb/perks-phone-14.jpg", file: "assets/perks/phone/perks-phone-14.jpg", name: "방찬_폰배경화면_14.jpg" },
      { title: "폰 배경화면 15", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-15.jpg", thumb: "assets/perks/thumb/perks-phone-15.jpg", file: "assets/perks/phone/perks-phone-15.jpg", name: "방찬_폰배경화면_15.jpg" },
      { title: "폰 배경화면 16", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-16.jpg", thumb: "assets/perks/thumb/perks-phone-16.jpg", file: "assets/perks/phone/perks-phone-16.jpg", name: "방찬_폰배경화면_16.jpg" },
      { title: "폰 배경화면 17", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-17.jpg", thumb: "assets/perks/thumb/perks-phone-17.jpg", file: "assets/perks/phone/perks-phone-17.jpg", name: "방찬_폰배경화면_17.jpg" },
      { title: "폰 배경화면 18", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-18.jpg", thumb: "assets/perks/thumb/perks-phone-18.jpg", file: "assets/perks/phone/perks-phone-18.jpg", name: "방찬_폰배경화면_18.jpg" },
      { title: "폰 배경화면 19", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-19.jpg", thumb: "assets/perks/thumb/perks-phone-19.jpg", file: "assets/perks/phone/perks-phone-19.jpg", name: "방찬_폰배경화면_19.jpg" },
      { title: "폰 배경화면 20", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-20.jpg", thumb: "assets/perks/thumb/perks-phone-20.jpg", file: "assets/perks/phone/perks-phone-20.jpg", name: "방찬_폰배경화면_20.jpg" },
      { title: "폰 배경화면 21", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-21.jpg", thumb: "assets/perks/thumb/perks-phone-21.jpg", file: "assets/perks/phone/perks-phone-21.jpg", name: "방찬_폰배경화면_21.jpg" },
      { title: "폰 배경화면 22", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-22.jpg", thumb: "assets/perks/thumb/perks-phone-22.jpg", file: "assets/perks/phone/perks-phone-22.jpg", name: "방찬_폰배경화면_22.jpg" },
      { title: "폰 배경화면 23", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-23.jpg", thumb: "assets/perks/thumb/perks-phone-23.jpg", file: "assets/perks/phone/perks-phone-23.jpg", name: "방찬_폰배경화면_23.jpg" },
      { title: "폰 배경화면 24", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-24.jpg", thumb: "assets/perks/thumb/perks-phone-24.jpg", file: "assets/perks/phone/perks-phone-24.jpg", name: "방찬_폰배경화면_24.jpg" },
      { title: "폰 배경화면 25", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-25.jpg", thumb: "assets/perks/thumb/perks-phone-25.jpg", file: "assets/perks/phone/perks-phone-25.jpg", name: "방찬_폰배경화면_25.jpg" },
      { title: "폰 배경화면 26", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-26.jpg", thumb: "assets/perks/thumb/perks-phone-26.jpg", file: "assets/perks/phone/perks-phone-26.jpg", name: "방찬_폰배경화면_26.jpg" },
      { title: "폰 배경화면 27", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-27.jpg", thumb: "assets/perks/thumb/perks-phone-27.jpg", file: "assets/perks/phone/perks-phone-27.jpg", name: "방찬_폰배경화면_27.jpg" },
      { title: "폰 배경화면 28", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-28.jpg", thumb: "assets/perks/thumb/perks-phone-28.jpg", file: "assets/perks/phone/perks-phone-28.jpg", name: "방찬_폰배경화면_28.jpg" },
      { title: "폰 배경화면 29", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-29.jpg", thumb: "assets/perks/thumb/perks-phone-29.jpg", file: "assets/perks/phone/perks-phone-29.jpg", name: "방찬_폰배경화면_29.jpg" },
      { title: "폰 배경화면 30", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-30.jpg", thumb: "assets/perks/thumb/perks-phone-30.jpg", file: "assets/perks/phone/perks-phone-30.jpg", name: "방찬_폰배경화면_30.jpg" },
      { title: "폰 배경화면 31", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-31.jpg", thumb: "assets/perks/thumb/perks-phone-31.jpg", file: "assets/perks/phone/perks-phone-31.jpg", name: "방찬_폰배경화면_31.jpg" },
      { title: "폰 배경화면 32", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-32.jpg", thumb: "assets/perks/thumb/perks-phone-32.jpg", file: "assets/perks/phone/perks-phone-32.jpg", name: "방찬_폰배경화면_32.jpg" },
      { title: "폰 배경화면 33", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-33.jpg", thumb: "assets/perks/thumb/perks-phone-33.jpg", file: "assets/perks/phone/perks-phone-33.jpg", name: "방찬_폰배경화면_33.jpg" },
      { title: "폰 배경화면 34", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-34.jpg", thumb: "assets/perks/thumb/perks-phone-34.jpg", file: "assets/perks/phone/perks-phone-34.jpg", name: "방찬_폰배경화면_34.jpg" },
      { title: "폰 배경화면 35", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-35.jpg", thumb: "assets/perks/thumb/perks-phone-35.jpg", file: "assets/perks/phone/perks-phone-35.jpg", name: "방찬_폰배경화면_35.jpg" },
      { title: "폰 배경화면 36", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-36.jpg", thumb: "assets/perks/thumb/perks-phone-36.jpg", file: "assets/perks/phone/perks-phone-36.jpg", name: "방찬_폰배경화면_36.jpg" },
      { title: "폰 배경화면 37", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-37.jpg", thumb: "assets/perks/thumb/perks-phone-37.jpg", file: "assets/perks/phone/perks-phone-37.jpg", name: "방찬_폰배경화면_37.jpg" },
      { title: "폰 배경화면 38", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-38.jpg", thumb: "assets/perks/thumb/perks-phone-38.jpg", file: "assets/perks/phone/perks-phone-38.jpg", name: "방찬_폰배경화면_38.jpg" },
      { title: "폰 배경화면 39", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-39.jpg", thumb: "assets/perks/thumb/perks-phone-39.jpg", file: "assets/perks/phone/perks-phone-39.jpg", name: "방찬_폰배경화면_39.jpg" },
      { title: "폰 배경화면 40", desc: "1242 × 2688 · 폰", img: "assets/perks/phone/perks-phone-40.jpg", thumb: "assets/perks/thumb/perks-phone-40.jpg", file: "assets/perks/phone/perks-phone-40.jpg", name: "방찬_폰배경화면_40.jpg" },
    ],
    perksTablet: [
      { title: "태블릿 배경화면 01", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-01.jpg", thumb: "assets/perks/thumb/perks-tablet-01.jpg", file: "assets/perks/tablet/perks-tablet-01.jpg", name: "방찬_태블릿배경화면_01.jpg" },
      { title: "태블릿 배경화면 02", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-02.jpg", thumb: "assets/perks/thumb/perks-tablet-02.jpg", file: "assets/perks/tablet/perks-tablet-02.jpg", name: "방찬_태블릿배경화면_02.jpg" },
      { title: "태블릿 배경화면 03", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-03.jpg", thumb: "assets/perks/thumb/perks-tablet-03.jpg", file: "assets/perks/tablet/perks-tablet-03.jpg", name: "방찬_태블릿배경화면_03.jpg" },
      { title: "태블릿 배경화면 04", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-04.jpg", thumb: "assets/perks/thumb/perks-tablet-04.jpg", file: "assets/perks/tablet/perks-tablet-04.jpg", name: "방찬_태블릿배경화면_04.jpg" },
      { title: "태블릿 배경화면 05", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-05.jpg", thumb: "assets/perks/thumb/perks-tablet-05.jpg", file: "assets/perks/tablet/perks-tablet-05.jpg", name: "방찬_태블릿배경화면_05.jpg" },
      { title: "태블릿 배경화면 06", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-06.jpg", thumb: "assets/perks/thumb/perks-tablet-06.jpg", file: "assets/perks/tablet/perks-tablet-06.jpg", name: "방찬_태블릿배경화면_06.jpg" },
      { title: "태블릿 배경화면 07", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-07.jpg", thumb: "assets/perks/thumb/perks-tablet-07.jpg", file: "assets/perks/tablet/perks-tablet-07.jpg", name: "방찬_태블릿배경화면_07.jpg" },
      { title: "태블릿 배경화면 08", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-08.jpg", thumb: "assets/perks/thumb/perks-tablet-08.jpg", file: "assets/perks/tablet/perks-tablet-08.jpg", name: "방찬_태블릿배경화면_08.jpg" },
      { title: "태블릿 배경화면 09", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-09.jpg", thumb: "assets/perks/thumb/perks-tablet-09.jpg", file: "assets/perks/tablet/perks-tablet-09.jpg", name: "방찬_태블릿배경화면_09.jpg" },
      { title: "태블릿 배경화면 10", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-10.jpg", thumb: "assets/perks/thumb/perks-tablet-10.jpg", file: "assets/perks/tablet/perks-tablet-10.jpg", name: "방찬_태블릿배경화면_10.jpg" },
      { title: "태블릿 배경화면 11", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-11.jpg", thumb: "assets/perks/thumb/perks-tablet-11.jpg", file: "assets/perks/tablet/perks-tablet-11.jpg", name: "방찬_태블릿배경화면_11.jpg" },
      { title: "태블릿 배경화면 12", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-12.jpg", thumb: "assets/perks/thumb/perks-tablet-12.jpg", file: "assets/perks/tablet/perks-tablet-12.jpg", name: "방찬_태블릿배경화면_12.jpg" },
      { title: "태블릿 배경화면 13", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-13.jpg", thumb: "assets/perks/thumb/perks-tablet-13.jpg", file: "assets/perks/tablet/perks-tablet-13.jpg", name: "방찬_태블릿배경화면_13.jpg" },
      { title: "태블릿 배경화면 14", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-14.jpg", thumb: "assets/perks/thumb/perks-tablet-14.jpg", file: "assets/perks/tablet/perks-tablet-14.jpg", name: "방찬_태블릿배경화면_14.jpg" },
      { title: "태블릿 배경화면 15", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-15.jpg", thumb: "assets/perks/thumb/perks-tablet-15.jpg", file: "assets/perks/tablet/perks-tablet-15.jpg", name: "방찬_태블릿배경화면_15.jpg" },
      { title: "태블릿 배경화면 16", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-16.jpg", thumb: "assets/perks/thumb/perks-tablet-16.jpg", file: "assets/perks/tablet/perks-tablet-16.jpg", name: "방찬_태블릿배경화면_16.jpg" },
      { title: "태블릿 배경화면 17", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-17.jpg", thumb: "assets/perks/thumb/perks-tablet-17.jpg", file: "assets/perks/tablet/perks-tablet-17.jpg", name: "방찬_태블릿배경화면_17.jpg" },
      { title: "태블릿 배경화면 18", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-18.jpg", thumb: "assets/perks/thumb/perks-tablet-18.jpg", file: "assets/perks/tablet/perks-tablet-18.jpg", name: "방찬_태블릿배경화면_18.jpg" },
      { title: "태블릿 배경화면 19", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-19.jpg", thumb: "assets/perks/thumb/perks-tablet-19.jpg", file: "assets/perks/tablet/perks-tablet-19.jpg", name: "방찬_태블릿배경화면_19.jpg" },
      { title: "태블릿 배경화면 20", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-20.jpg", thumb: "assets/perks/thumb/perks-tablet-20.jpg", file: "assets/perks/tablet/perks-tablet-20.jpg", name: "방찬_태블릿배경화면_20.jpg" },
      { title: "태블릿 배경화면 21", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-21.jpg", thumb: "assets/perks/thumb/perks-tablet-21.jpg", file: "assets/perks/tablet/perks-tablet-21.jpg", name: "방찬_태블릿배경화면_21.jpg" },
      { title: "태블릿 배경화면 22", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-22.jpg", thumb: "assets/perks/thumb/perks-tablet-22.jpg", file: "assets/perks/tablet/perks-tablet-22.jpg", name: "방찬_태블릿배경화면_22.jpg" },
      { title: "태블릿 배경화면 23", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-23.jpg", thumb: "assets/perks/thumb/perks-tablet-23.jpg", file: "assets/perks/tablet/perks-tablet-23.jpg", name: "방찬_태블릿배경화면_23.jpg" },
      { title: "태블릿 배경화면 24", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-24.jpg", thumb: "assets/perks/thumb/perks-tablet-24.jpg", file: "assets/perks/tablet/perks-tablet-24.jpg", name: "방찬_태블릿배경화면_24.jpg" },
      { title: "태블릿 배경화면 25", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-25.jpg", thumb: "assets/perks/thumb/perks-tablet-25.jpg", file: "assets/perks/tablet/perks-tablet-25.jpg", name: "방찬_태블릿배경화면_25.jpg" },
      { title: "태블릿 배경화면 26", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-26.jpg", thumb: "assets/perks/thumb/perks-tablet-26.jpg", file: "assets/perks/tablet/perks-tablet-26.jpg", name: "방찬_태블릿배경화면_26.jpg" },
      { title: "태블릿 배경화면 27", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-27.jpg", thumb: "assets/perks/thumb/perks-tablet-27.jpg", file: "assets/perks/tablet/perks-tablet-27.jpg", name: "방찬_태블릿배경화면_27.jpg" },
      { title: "태블릿 배경화면 28", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-28.jpg", thumb: "assets/perks/thumb/perks-tablet-28.jpg", file: "assets/perks/tablet/perks-tablet-28.jpg", name: "방찬_태블릿배경화면_28.jpg" },
      { title: "태블릿 배경화면 29", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-29.jpg", thumb: "assets/perks/thumb/perks-tablet-29.jpg", file: "assets/perks/tablet/perks-tablet-29.jpg", name: "방찬_태블릿배경화면_29.jpg" },
      { title: "태블릿 배경화면 30", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-30.jpg", thumb: "assets/perks/thumb/perks-tablet-30.jpg", file: "assets/perks/tablet/perks-tablet-30.jpg", name: "방찬_태블릿배경화면_30.jpg" },
      { title: "태블릿 배경화면 31", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-31.jpg", thumb: "assets/perks/thumb/perks-tablet-31.jpg", file: "assets/perks/tablet/perks-tablet-31.jpg", name: "방찬_태블릿배경화면_31.jpg" },
      { title: "태블릿 배경화면 32", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-32.jpg", thumb: "assets/perks/thumb/perks-tablet-32.jpg", file: "assets/perks/tablet/perks-tablet-32.jpg", name: "방찬_태블릿배경화면_32.jpg" },
      { title: "태블릿 배경화면 33", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-33.jpg", thumb: "assets/perks/thumb/perks-tablet-33.jpg", file: "assets/perks/tablet/perks-tablet-33.jpg", name: "방찬_태블릿배경화면_33.jpg" },
      { title: "태블릿 배경화면 34", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-34.jpg", thumb: "assets/perks/thumb/perks-tablet-34.jpg", file: "assets/perks/tablet/perks-tablet-34.jpg", name: "방찬_태블릿배경화면_34.jpg" },
      { title: "태블릿 배경화면 35", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-35.jpg", thumb: "assets/perks/thumb/perks-tablet-35.jpg", file: "assets/perks/tablet/perks-tablet-35.jpg", name: "방찬_태블릿배경화면_35.jpg" },
      { title: "태블릿 배경화면 36", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-36.jpg", thumb: "assets/perks/thumb/perks-tablet-36.jpg", file: "assets/perks/tablet/perks-tablet-36.jpg", name: "방찬_태블릿배경화면_36.jpg" },
      { title: "태블릿 배경화면 37", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-37.jpg", thumb: "assets/perks/thumb/perks-tablet-37.jpg", file: "assets/perks/tablet/perks-tablet-37.jpg", name: "방찬_태블릿배경화면_37.jpg" },
      { title: "태블릿 배경화면 38", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-38.jpg", thumb: "assets/perks/thumb/perks-tablet-38.jpg", file: "assets/perks/tablet/perks-tablet-38.jpg", name: "방찬_태블릿배경화면_38.jpg" },
      { title: "태블릿 배경화면 39", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-39.jpg", thumb: "assets/perks/thumb/perks-tablet-39.jpg", file: "assets/perks/tablet/perks-tablet-39.jpg", name: "방찬_태블릿배경화면_39.jpg" },
      { title: "태블릿 배경화면 40", desc: "2732 × 2048 / 2048 × 2732 · 태블릿", img: "assets/perks/tablet/perks-tablet-40.jpg", thumb: "assets/perks/thumb/perks-tablet-40.jpg", file: "assets/perks/tablet/perks-tablet-40.jpg", name: "방찬_태블릿배경화면_40.jpg" },
    ]
  },

  /* 나눔존 체험용 예시 (관리자에서 지울 수 있어요) */
  shareSamples: [
    {
      id: 'share-sample-1', nick: '현진이목소리감별사', title: '방찬 1003 포토카드 나눔',
      body: '앨범 포카 중복이라 나눔해요. 편하게 DM 주세요!', give: '포토카드 2장',
      photos: ['assets/sample/share-1.jpg'],
      contact: { instagram: 'hyunjinvoice' }, password: '1003', status: 'approved', sample: true,
      createdAt: '2026-12-04T10:12:00+09:00'
    },
    {
      id: 'share-sample-2', nick: '현진이목소리감별사', title: '울프찬 미니 인형 나눔',
      body: '책상 정리하면서 나눔합니다. 반택비만 부담해 주세요.', give: '미니 인형 1개',
      photos: ['assets/sample/share-2.jpg'],
      contact: { x: 'hyunjinvoice' }, password: '1003', status: 'approved', sample: true,
      createdAt: '2026-12-04T19:40:00+09:00'
    }
  ]
};
