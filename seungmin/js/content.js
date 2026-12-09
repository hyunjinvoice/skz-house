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
    perks:    { icon: '🎁', label: '디지털 특전', desc: '폰·태블릿 배경화면', sub: '' },
    cams:     { icon: '🎬', label: '무대 직캠', desc: '레전드 무대 모아보기', sub: '' },
    playlist: { icon: '🎧', label: '보컬 / 플리', desc: '킬링파트 & 자작곡', sub: '' },
    share:    { icon: '🤝', label: '나눔존', desc: '스테이끼리 나눔해요', sub: '' }
  },

  /* 각 화면의 제목 · 설명 */
  views: {
    game: { eyebrow: 'PHOTOBOOTH', title: "📸 SEUNGMIN'S LIFE 4 CUT", desc: '프레임과 색을 고르고, 랜덤으로 지나가는 승민 사진을 프레임 안에 맞춰 STOP! 네 컷을 찍은 뒤 퍼핌 스티커와 글씨로 꾸며 PNG로 저장해요. 완성한 네컷은 자랑존에 올릴 수 있어요.' },
    wall: { eyebrow: 'MESSAGE', title: '💌 승민이 생일 축하해주기', desc: '승민이에게 생일 축하 인사를 남겨 주세요. 남긴 글은 모두에게 보여요.' },
    gallery: { eyebrow: 'PHOTO GALLERY', title: '🖼️ 승민이 갤러리', desc: '승민이의 사진을 모아 두는 곳이에요. 사진을 누르면 크게 보고 저장할 수 있어요.' },
    perks: { eyebrow: 'DIGITAL GIFT', title: '🎁 디지털 생카 특전', desc: '민트 감성으로 꾸민 배경화면을 바로 저장해 보세요. 폰·태블릿에 맞춰 두 가지로 준비했어요.' },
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
      { title: 'HAPPY SEUNGMIN DAY', desc: '1179 × 2556 · 폰', img: 'assets/sample/perks-phone-1.jpg', file: 'assets/sample/perks-phone-1.jpg', sample: true },
      { title: 'life is a 4 cut', desc: '1179 × 2556 · 폰', img: 'assets/sample/perks-phone-2.jpg', file: 'assets/sample/perks-phone-2.jpg', sample: true },
      { title: 'midnight 0922', desc: '1179 × 2556 · 폰', img: 'assets/sample/perks-phone-3.jpg', file: 'assets/sample/perks-phone-3.jpg', sample: true }
    ],
    perksTablet: [
      { title: 'HAPPY BIRTHDAY 0922', desc: '2732 × 2048 · 태블릿', img: 'assets/sample/perks-tablet-1.jpg', file: 'assets/sample/perks-tablet-1.jpg', sample: true },
      { title: '필름 스트립', desc: '2732 × 2048 · 태블릿', img: 'assets/sample/perks-tablet-2.jpg', file: 'assets/sample/perks-tablet-2.jpg', sample: true }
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
