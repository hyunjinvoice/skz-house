/* ─────────────────────────────────────────────────────────────
   SEUNGMIN'S LIFE 4 CUT · data
   ───────────────────────────────────────────────────────────── */
window.SM = window.SM || {};

SM.SAMPLES = [
  { id: 's1', src: 'assets/samples/01_ballpark.jpg', name: 'HOME RUN' },
  { id: 's2', src: 'assets/samples/02_camera.jpg',   name: 'SAY CHEESE' },
  { id: 's3', src: 'assets/samples/03_vocal.jpg',    name: 'YOUR VOICE' },
  { id: 's4', src: 'assets/samples/04_birthday.jpg', name: 'HAPPY DAY' },
  { id: 's5', src: 'assets/samples/05_snow.jpg',     name: 'FIRST SNOW' },
  { id: 's6', src: 'assets/samples/06_picnic.jpg',   name: 'SUNDAY PICNIC' },
  { id: 's7', src: 'assets/samples/07_film.jpg',     name: 'ON FILM' },
  { id: 's8', src: 'assets/samples/08_heart.jpg',    name: 'TO. SEUNGMIN' }
];

/* 프레임 레이아웃 — slotAspect = 가로/세로 */
SM.SHAPES = {
  grid:  { id: 'grid',  label: '2 × 2 그리드',  sub: '네 칸이 정갈하게',  cols: 2, rows: 2, w: 1040, pad: 40, gap: 20, header: 150, footer: 128, slotAspect: 0.8,  radius: 40 },
  strip: { id: 'strip', label: '1 × 4 스트립', sub: '한 줄로 쭉',       cols: 1, rows: 4, w: 760,  pad: 36, gap: 12, header: 116, footer: 104, slotAspect: 1.48, radius: 34 }
};
SM.layoutOf = function (shapeId) {
  const s = SM.SHAPES[shapeId] || SM.SHAPES.grid;
  const slotW = Math.floor((s.w - s.pad * 2 - s.gap * (s.cols - 1)) / s.cols);
  const slotH = Math.round(slotW / s.slotAspect);
  const h = s.pad + s.header + slotH * s.rows + s.gap * (s.rows - 1) + s.footer + s.pad;
  const slots = [];
  for (let r = 0; r < s.rows; r++) {
    for (let c = 0; c < s.cols; c++) {
      slots.push({
        x: s.pad + c * (slotW + s.gap),
        y: s.pad + s.header + r * (slotH + s.gap),
        w: slotW, h: slotH
      });
    }
  }
  return Object.assign({}, s, { h, slotW, slotH, slots });
};

SM.THEMES = [
  { id: 'mint',   name: '민트 그린', bg: '#55C7A1', bg2: '#3FB28C', ink: '#FFFFFF', sub: '#D8F8EC', line: '#9FE7D2', pattern: 'none',  swatch: '#55C7A1' },
  { id: 'cream',  name: '크림',     bg: '#F8E9C7', bg2: '#F2DEB2', ink: '#7B5A2E', sub: '#A9885A', line: '#E8CFA4', pattern: 'none',  swatch: '#F8E9C7' },
  { id: 'pink',   name: '파스텔 핑크', bg: '#FFC7D9', bg2: '#FFB4CB', ink: '#8A3351', sub: '#B96A85', line: '#FFA3BF', pattern: 'none', swatch: '#FFC7D9' },
  { id: 'sky',    name: '스카이 블루', bg: '#BFE3FF', bg2: '#A5D6FA', ink: '#1E5B82', sub: '#5C8FB2', line: '#96CFF6', pattern: 'none', swatch: '#BFE3FF' },
  { id: 'black',  name: '블랙',     bg: '#202B2A', bg2: '#16201F', ink: '#F2FFFA', sub: '#9CC3B6', line: '#3A4B47', pattern: 'none',  swatch: '#202B2A' },
  { id: 'check',  name: '민트 체크', bg: '#E6FBF2', bg2: '#DCF8ED', ink: '#1D6F57', sub: '#5E9E8B', line: '#9DE7CF', pattern: 'check', swatch: '#E6FBF2' },
  { id: 'dot',    name: '버터 도트', bg: '#FFF5DC', bg2: '#FFF0CF', ink: '#8A6B2E', sub: '#B39760', line: '#FFD79B', pattern: 'dot',   swatch: '#FFF5DC' },
  { id: 'stripe', name: '민트 스트라이프', bg: '#EFFBF6', bg2: '#E6F9F1', ink: '#1D6F57', sub: '#5E9E8B', line: '#B7EDDA', pattern: 'stripe', swatch: '#EFFBF6' },
  { id: 'butter', name: '퍼핌 버터', bg: '#FFE9A8', bg2: '#FFDF86', ink: '#7A4F1E', sub: '#A87A45', line: '#FFD268', pattern: 'paw', swatch: '#FFE9A8', hidden: true }
];

SM.themeOf = function (id) { return SM.THEMES.find(t => t.id === id) || SM.THEMES[0]; };

/* 스티커 — 캔버스에 직접 그리는 벡터 + 퍼핌 이미지 */
SM.STICKERS = [
  { id: 'puppym',  name: '퍼핌',     kind: 'img', src: 'assets/stickers/puppym_glass.png' },
  { id: 'puppycheer', name: '응원 퍼핌', kind: 'img', src: 'assets/stickers/puppym_cheer.png' },
  { id: 'puppysleep', name: '자는 퍼핌', kind: 'img', src: 'assets/stickers/puppym_sleep.png' },
  { id: 'heart',   name: '하트',     kind: 'vec', color: '#FF8FAE' },
  { id: 'heartmint', name: '민트 하트', kind: 'vec', color: '#5FD3B2' },
  { id: 'star',    name: '별',       kind: 'vec', color: '#FFD25C' },
  { id: 'sparkle', name: '반짝',     kind: 'vec', color: '#8FE3FF' },
  { id: 'paw',     name: '발바닥',   kind: 'vec', color: '#C79A6B' },
  { id: 'bone',    name: '뼈다귀',   kind: 'vec', color: '#FFF3DA' },
  { id: 'ball',    name: '야구공',   kind: 'vec', color: '#FFFFFF' },
  { id: 'bat',     name: '배트',     kind: 'vec', color: '#D9A15B' },
  { id: 'camera',  name: '카메라',   kind: 'vec', color: '#25332F' },
  { id: 'ribbon',  name: '리본',     kind: 'vec', color: '#FFB3C7' },
  { id: 'tape',    name: '마스킹 테이프', kind: 'vec', color: '#FFE7A8' },
  { id: 'flower',  name: '꽃',       kind: 'vec', color: '#FFC2D2' },
  { id: 'cloud',   name: '구름',     kind: 'vec', color: '#FFFFFF' },
  { id: 'stamp',   name: '0922 스탬프', kind: 'vec', color: '#E8617B' },
  { id: 'film',    name: '필름',     kind: 'vec', color: '#243230' },
  { id: 'wordmark', name: 'PUPPYM 글씨', kind: 'vec', color: '#1D6F57' }
];

SM.TEXT_COLORS = ['#FFFFFF', '#1D6F57', '#123B33', '#E8617B', '#FF9F7A', '#F6C544', '#4FA8F6', '#B48CF2'];
SM.FONTS = [
  { id: 'round', name: '나눔스퀘어', css: 'NanumRound' },
  { id: 'title', name: '지마켓',     css: 'Gmarket' },
  { id: 'maple', name: '메이플',     css: 'Maple' },
  { id: 'hand',  name: '손글씨',     css: 'Caveat' }
];

SM.ADMIN_PW = '3311';
SM.MAX_ADMIN_PHOTOS = 30;

/* 사진 풀 — 프레임 모양별로 따로 올리고 따로 쓴다 (2×2 는 세로칸, 1×4 는 가로칸) */
SM.POOLS = {
  grid:  { id: 'grid',  shape: '2×2', name: '그리드용', emoji: '🟩', ratio: '세로 4:5',  tip: '2×2 그리드로 찍을 때 이 칸의 사진이 나와요' },
  strip: { id: 'strip', shape: '1×4', name: '스트립용', emoji: '🎞️', ratio: '가로 3:2', tip: '1×4 스트립으로 찍을 때 이 칸의 사진이 나와요' }
};
SM.poolOfShape = function (shape) { return shape === 'strip' ? 'strip' : 'grid'; };

SM.COPY = {
  ratings: {
    perfect: ['PERFECT!', '완벽한 타이밍이에요 ✨'],
    good:    ['GOOD!', '꽤 잘 나왔어요 👏'],
    ok:      ['OK!', '살짝 어긋났지만 괜찮아요'],
    miss:    ['MISS…', '사진이 프레임 밖으로 지나갔어요!']
  },
  tips: [
    '사진은 상·하·좌·우 어디서든 나타나요 👀',
    '프레임 안에 딱 들어온 순간 STOP! 을 눌러 주세요',
    '스페이스바(PC)나 큰 STOP 버튼으로도 찍을 수 있어요'
  ]
};
