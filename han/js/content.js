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
    perks:    { icon: '🎁', label: '디지털 특전', desc: '폰·태블릿 배경화면', sub: '' },
    cams:     { icon: '🎬', label: '무대 직캠', desc: '레전드 무대 모아보기', sub: '' },
    playlist: { icon: '🎧', label: '보컬 / 플리', desc: '킬링파트 & 자작곡', sub: '' },
    share:    { icon: '🤝', label: '나눔존', desc: '스테이끼리 나눔해요', sub: '' }
  },

  /* 각 화면의 제목 · 설명 */
  views: {
    game: { eyebrow: 'JUNGLE ADVENTURE', title: '🌿 한의 꿈속 정글', desc: '꿈속 정글을 탐험하며 숨은 물건·뗏목 물길·벽화 퍼즐을 풀고, 여덟 개의 빛을 모아 DREAM CRYSTAL을 깨워요.' },
    wall: { eyebrow: 'MESSAGE', title: '💌 한이 생일 축하해주기', desc: '한이에게 생일 축하 인사를 남겨 주세요. 남긴 글은 모두에게 보여요.' },
    gallery: { eyebrow: 'PHOTO GALLERY', title: '📸 한이 갤러리', desc: '한이의 사진을 모아 두는 곳이에요. 사진을 누르면 크게 보고 저장할 수 있어요.' },
    perks: { eyebrow: 'DIGITAL GIFT', title: '🎁 디지털 생카 특전', desc: '피치오렌지 정글 감성으로 꾸민 배경화면을 바로 저장해 보세요. 공식·인스타그램 사진만 사용해요.' },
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
      { title: '정글 속 한쿼카', desc: '1179 × 2556 · 폰', img: 'assets/sample/perks-phone-1.jpg', file: 'assets/sample/perks-phone-1.jpg', sample: true },
      { title: '복숭아빛 새벽', desc: '1179 × 2556 · 폰', img: 'assets/sample/perks-phone-2.jpg', file: 'assets/sample/perks-phone-2.jpg', sample: true },
      { title: '나침봉과 함께', desc: '1179 × 2556 · 폰', img: 'assets/sample/perks-phone-3.jpg', file: 'assets/sample/perks-phone-3.jpg', sample: true }
    ],
    perksTablet: [
      { title: '꿈속 정글', desc: '2732 × 2048 · 태블릿', img: 'assets/sample/perks-tablet-1.jpg', file: 'assets/sample/perks-tablet-1.jpg', sample: true },
      { title: '빛의 숲', desc: '2732 × 2048 · 태블릿', img: 'assets/sample/perks-tablet-2.jpg', file: 'assets/sample/perks-tablet-2.jpg', sample: true }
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
