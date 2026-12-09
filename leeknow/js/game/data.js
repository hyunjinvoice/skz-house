/* 리노의 고양이 카페 1025 — 게임 데이터 */
window.DATA = (function () {
  const DURATIONS = { normal: 180, quick: 60 };

  /* 자리 종류 5가지 — 고양이 성격마다 좋아하는 자리가 달라요 */
  const KINDS = {
    corner:  { id: 'corner',  name: '구석 쿠션 자리', short: '구석',   icon: 'cushion', color: '#C8A2E8' },
    window:  { id: 'window',  name: '햇살 창가 자리', short: '창가',   icon: 'sun',     color: '#FBE7B2' },
    center:  { id: 'center',  name: '중앙 자리',      short: '중앙',   icon: 'star',    color: '#F7C9E0' },
    toy:     { id: 'toy',     name: '장난감 옆 자리', short: '장난감', icon: 'ball',    color: '#9FE7CB' },
    counter: { id: 'counter', name: '카운터 옆 자리', short: '카운터', icon: 'fish',    color: '#DDEEFB' }
  };
  const SEAT_KINDS = Object.keys(KINDS).map((k) => KINDS[k]);

  /* 자리 10석 — 한 줄에 3석씩(3열) · 모바일에서도 슬라이드 없이 한 화면에 다 보여요
     (같은 종류가 2개씩 · 마지막 카운터 자리는 앞쪽 오른쪽에 하나 더) */
  const SEATS = [];
  const COLS = [250, 420, 590];
  const ROWS = [{ y: 460, tag: 'A' }, { y: 640, tag: 'B' }, { y: 820, tag: 'C' }];
  const ROW_KINDS = [
    ['corner', 'window', 'center'],
    ['toy', 'corner', 'window'],
    ['center', 'counter', 'toy']
  ];
  ROWS.forEach((row, r) => {
    ROW_KINDS[r].forEach((kind, c) => {
      SEATS.push({ id: `s${r + 1}${c + 1}`, kind, x: COLS[c], y: row.y, row: r });
    });
  });
  /* 앞쪽 카운터 옆 자리 (10번째) */
  SEATS.push({ id: 's41', kind: 'counter', x: 590, y: 1000, row: 3 });

  const FOODS = [
    { id: 'tuna',   name: '참치캔', icon: 'tuna',   emoji: '🥫' },
    { id: 'salmon', name: '연어트릿', icon: 'salmon', emoji: '🐟' },
    { id: 'catnip', name: '캣닢티', icon: 'catnip', emoji: '🍵' },
    { id: 'milk',   name: '우유',   icon: 'milk',   emoji: '🥛' },
    { id: 'churu',  name: '츄르',   icon: 'churu',  emoji: '🍡' }
  ];

  /* 성격 5종 — 좋아하는 자리 · 간식 · 한 번 더 챙겨 주면 좋아하는 것 */
  const CAT_TYPES = [
    {
      id: 'quiet', name: '조용냥', persona: '조용한 자리를 좋아하는 고양이',
      seat: 'corner', fav: ['catnip', 'milk'],
      line: '조용한 구석이 좋아요…', hint: '발소리도 살금살금',
      look: { fur: '#FBF5EC', fur2: '#EFE1EF', pattern: 'plain', ear: '#EBD7EA', eye: '#7E6BA6', acc: 'ribbon', accColor: '#C4A5EE', nose: '#F2B6CC' }
    },
    {
      id: 'fish', name: '생선냥', persona: '생선 간식을 좋아하는 고양이',
      seat: 'counter', fav: ['tuna', 'salmon'],
      line: '생선 냄새가 나요!', hint: '참치캔이 최고',
      look: { fur: '#F8DDB8', fur2: '#EFC48B', pattern: 'cheese', ear: '#F3C79C', eye: '#8A6A48', acc: 'bib', accColor: '#8FC8E8', nose: '#E79FB0' }
    },
    {
      id: 'play', name: '장난냥', persona: '장난감을 가지고 놀고 싶은 고양이',
      seat: 'toy', fav: ['churu', 'tuna'],
      line: '같이 놀아 줄래요?', hint: '츄르를 좋아해',
      look: { fur: '#C9C6D6', fur2: '#A7A2BC', pattern: 'mackerel', ear: '#B9B4C8', eye: '#6FA98F', acc: 'bell', accColor: '#E36D7E', nose: '#E79FB0' }
    },
    {
      id: 'attention', name: '애교냥', persona: '관심받고 싶어서 계속 야옹거리는 고양이',
      seat: 'center', fav: ['milk', 'churu'],
      line: '저 봐 주세요! 야옹~', hint: '우유를 좋아해',
      look: { fur: '#FFF7F1', fur2: '#F4C9A8', pattern: 'calico', ear: '#F2C9B6', eye: '#7E6BA6', acc: 'heart', accColor: '#F08CB6', nose: '#F2A7BE' }
    },
    {
      id: 'lazy', name: '느긋냥', persona: '햇살 아래서 쉬고 싶은 느긋한 고양이',
      seat: 'window', fav: ['salmon', 'catnip'],
      line: '햇살… 따뜻해요…', hint: '창가에서 스르르',
      look: { fur: '#F7E6B8', fur2: '#E9D093', pattern: 'butter', ear: '#EFD79F', eye: '#9A8256', acc: 'scarf', accColor: '#A9DECB', nose: '#EAAFC0' }
    }
  ];

  const TOYS = {
    feather:  { name: '깃털 낚싯대', icon: 'feather' },
    yarn:     { name: '털실 공',     icon: 'yarn' },
    bellball: { name: '방울 공',     icon: 'ball' },
    mouse:    { name: '쥐돌이',      icon: 'mouse' },
    duck:     { name: '삑삑이 오리', icon: 'duck' }
  };

  const FISH = [
    { id: 'goldfish', name: '금붕어',  toy: 'feather',  color: '#F5A04F', color2: '#F8C079' },
    { id: 'carp',     name: '잉어',    toy: 'yarn',     color: '#C9A277', color2: '#E4C7A2' },
    { id: 'tropical', name: '열대어',  toy: 'bellball', color: '#63C6D8', color2: '#A5E5EE' },
    { id: 'catfish',  name: '메기',    toy: 'mouse',    color: '#9180B9', color2: '#B9ADD8' },
    { id: 'puffer',   name: '복어',    toy: 'duck',     color: '#F2D06B', color2: '#F8E4A0' }
  ];

  const GRADE = [
    { min: 92, id: 'legend',  name: '전설의 집사', line: '고양이들이 스스로 줄을 서는 카페! 오늘 리노가 최고였어요.' },
    { min: 78, id: 'master',  name: '베테랑 집사', line: '손놀림이 물 흐르듯 빨라요. 고양이들이 아주 만족했어요.' },
    { min: 55, id: 'skilled', name: '능숙한 집사', line: '차분하고 다정한 영업이었어요. 고양이들이 편안해 보여요.' },
    { min: 0,  id: 'beginner', name: '냥초보',     line: '오늘은 연습! 내일은 더 능숙해질 거예요.' }
  ];

  const HAPPY_LINES = ['야옹~ 최고예요!', '골골골…', '또 올게요!', '여기 좋아요!', '냐~ 좋다!'];
  const ANGRY_LINES = ['야옹… 그냥 갈게요', '심심해…', '기다리다 지쳤어요'];

  /* 화면 좌표계 (카페 전체) — 세로로 긴 3열 카페 (모바일 한 화면) */
  const WORLD = { w: 760, h: 1045, floorY: 380, doorX: 108, doorY: 470 };

  return { DURATIONS, KINDS, SEAT_KINDS, SEATS, FOODS, CAT_TYPES, TOYS, FISH, GRADE, HAPPY_LINES, ANGRY_LINES, WORLD };
})();
