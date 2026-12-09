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
    perks:    { icon: '🎁', label: '디지털 특전', desc: '폰·태블릿 배경화면', sub: '' },
    cams:     { icon: '🎬', label: '무대 직캠', desc: '레전드 무대 모아보기', sub: '' },
    playlist: { icon: '🎧', label: '보컬 / 플리', desc: '킬링파트 & 자작곡', sub: '' },
    share:    { icon: '🤝', label: '나눔존', desc: '스테이끼리 나눔해요', sub: '' }
  },

  /* 각 화면의 제목 · 설명 */
  views: {
    game: { eyebrow: 'CAT CAFE TYCOON', title: '🐱 리노의 고양이 카페 1025', desc: '몰려오는 고양이 손님을 알맞은 자리로 안내하고, 원하는 간식을 빠르게 서빙하세요. 웨이브가 지날수록 손님이 더 많이 몰리고 피크타임엔 회전율이 확 올라가요. 화면을 드래그해 카페 안을 옮겨 다니며 영업해 보세요.' },
    wall: { eyebrow: 'MESSAGE', title: '💌 리노 생일 축하해주기', desc: '리노에게 생일 축하 인사를 남겨 주세요. 남긴 글은 모두에게 보여요.' },
    gallery: { eyebrow: 'PHOTO GALLERY', title: '📸 리노 갤러리', desc: '리노의 사진을 모아 두는 곳이에요. 사진을 누르면 크게 보고 저장할 수 있어요.' },
    perks: { eyebrow: 'DIGITAL GIFT', title: '🎁 디지털 생카 특전', desc: '라일락 감성으로 꾸민 배경화면을 바로 저장해 보세요. 공식·인스타그램 사진만 사용해요.' },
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
      { title: 'Youth 라일락 배경화면', desc: '1179 × 2556 · 폰', img: 'assets/sample/perks-phone-1.jpg', file: 'assets/sample/perks-phone-1.jpg', sample: true },
      { title: '1025 케이크 배경화면', desc: '1179 × 2556 · 폰', img: 'assets/sample/perks-phone-2.jpg', file: 'assets/sample/perks-phone-2.jpg', sample: true },
      { title: '고양이 셋 배경화면', desc: '1179 × 2556 · 폰', img: 'assets/sample/perks-phone-3.jpg', file: 'assets/sample/perks-phone-3.jpg', sample: true }
    ],
    perksTablet: [
      { title: '고양이 카페 배경화면', desc: '2732 × 2048 · 태블릿', img: 'assets/sample/perks-tablet-1.jpg', file: 'assets/sample/perks-tablet-1.jpg', sample: true },
      { title: '1025 케이크 배경화면', desc: '2732 × 2048 · 태블릿', img: 'assets/sample/perks-tablet-2.jpg', file: 'assets/sample/perks-tablet-2.jpg', sample: true }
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
