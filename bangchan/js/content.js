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
    perks:    { icon: '🎁', label: '디지털 특전', desc: '폰·태블릿 배경화면', sub: '' },
    cams:     { icon: '🎬', label: '무대 직캠', desc: '레전드 무대 모아보기', sub: '' },
    playlist: { icon: '🎧', label: '보컬 / 플리', desc: '킬링파트 & 자작곡', sub: '' },
    share:    { icon: '🤝', label: '나눔존', desc: '스테이끼리 나눔해요', sub: '' }
  },

  /* 각 화면의 제목 · 설명 */
  views: {
    game: { eyebrow: 'MAIN GAME', title: `🎤 CHAN'S BACKSTAGE 1003`, desc: '공연 시작 전, 백스테이지를 자유롭게 누비며 흩어진 장비와 소품 8개를 찾아 무대를 완성하세요. 대기실·녹음실·조명실·소품 보관실·의상실·컨트롤룸·연습실을 열어 보고, 서랍·커튼·상자를 직접 확인하는 탐험 퍼즐이에요.' },
    wall: { eyebrow: 'MESSAGE', title: '💌 찬이 생일 축하해주기', desc: '방찬에게 생일 축하 인사를 남겨 주세요. 남긴 글은 모두에게 보여요.' },
    gallery: { eyebrow: 'PHOTO GALLERY', title: '📸 찬이 갤러리', desc: '방찬의 사진을 모아 두는 곳이에요. 사진을 누르면 크게 보고 저장할 수 있어요.' },
    perks: { eyebrow: 'DIGITAL GIFT', title: '🎁 디지털 생카 특전', desc: '코랄 네온 감성으로 꾸민 배경화면을 바로 저장해 보세요. 공식·인스타그램 사진만 사용해요.' },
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
      { title: '1003 배경화면', desc: '1179 × 2556 · 폰', img: 'assets/sample/perks-phone-1.png', file: 'assets/sample/perks-phone-1.png', sample: true },
      { title: 'Eternity 배경화면', desc: '1179 × 2556 · 폰', img: 'assets/sample/perks-phone-2.png', file: 'assets/sample/perks-phone-2.png', sample: true },
      { title: 'STAY 배경화면', desc: '1179 × 2556 · 폰', img: 'assets/sample/perks-phone-3.png', file: 'assets/sample/perks-phone-3.png', sample: true }
    ],
    perksTablet: [
      { title: '1003 배경화면', desc: '2732 × 2048 · 태블릿', img: 'assets/sample/perks-tablet-1.png', file: 'assets/sample/perks-tablet-1.png', sample: true },
      { title: 'Eternity 배경화면', desc: '2732 × 2048 · 태블릿', img: 'assets/sample/perks-tablet-2.png', file: 'assets/sample/perks-tablet-2.png', sample: true }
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
