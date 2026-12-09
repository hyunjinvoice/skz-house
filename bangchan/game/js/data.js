/* =========================================================
   CHAN'S BACKSTAGE MISSION · data.js
   방 · 미션 아이템 · 상호작용 · 무대 슬롯 정의
   (좌표는 모두 1000 x 870 가상 캔버스 기준)
   ========================================================= */
window.DATA = (function () {
  'use strict';

  const LIMITS = { normal: 300, quick: 150 };
  const PENALTY = 5;

  const ITEMS = [
    {
      id: 'mic', name: '마이크', en: 'STAGE MIC', room: 'record', slot: 'mic',
      how: '장비 케이스', icon: 'mic', where: '녹음실 · 장비 케이스 안',
      flavor: '무대에서 찬이 목소리를 받아 줄 마이크.'
    },
    {
      id: 'banner', name: '무대 배너', en: 'STAGE BANNER', room: 'props', slot: 'banner',
      how: '큰 트렁크', icon: 'banner', where: '소품 보관실 · 큰 트렁크 안',
      flavor: "CHAN'S STAGE 1003 — 백월을 채울 대형 배너."
    },
    {
      id: 'spot', name: '스포트라이트', en: 'SPOTLIGHT', room: 'light', slot: 'spot',
      how: '커튼 뒤', icon: 'spot', where: '조명실 · 무거운 커튼 뒤',
      flavor: '찬이를 비출 한 줄기 빛.'
    },
    {
      id: 'moving', name: '무빙 라이트', en: 'MOVING LIGHT', room: 'light', slot: 'moving',
      how: '나무 상자', icon: 'moving', where: '조명실 · 나무 상자 안',
      flavor: '무대 위를 훑고 지나갈 무빙 헤드.'
    },
    {
      id: 'costume', name: '무대 의상', en: 'STAGE COSTUME', room: 'wardrobe', slot: 'costume',
      how: '옷걸이 뒤', icon: 'costume', where: '의상실 · 옷걸이 사이',
      flavor: '코랄빛 재킷 — 오늘의 무대 의상.'
    },
    {
      id: 'iem', name: '이어피스', en: 'IN-EAR MONITOR', room: 'wardrobe', slot: 'iem',
      how: '액세서리 트레이', icon: 'iem', where: '의상실 · 액세서리 트레이',
      flavor: '찬이의 인이어 — 모니터 소리를 귀에.'
    },
    {
      id: 'wolfchan', name: '울프찬 인형', en: 'WOLF CHAN', room: 'props', slot: 'wolfchan',
      how: '높은 선반 위', icon: 'wolfchan', where: '소품 보관실 · 높은 선반 위',
      flavor: '무대 한켠을 지켜 줄 울프찬. 행운 담당.'
    },
    {
      id: 'mixer', name: '음향 믹서', en: 'SOUND MIXER', room: 'control', slot: 'mixer',
      how: '데스크 아래 케이스', icon: 'mixer', where: '컨트롤룸 · 데스크 아래 케이스',
      flavor: '무대 사운드를 잡아 줄 작은 믹서.'
    }
  ];

  const ROOMS = [
    { id: 'dressing', name: '대기실', en: 'DRESSING ROOM', num: '01', tip: '화장대 · 소파 · 옷걸이', blurb: '공연 전 찬이가 마지막으로 숨을 고르는 방', focus: [430,470], say: '여기가 대기실! 찬이가 무대 나가기 전에 여기서 숨을 고른대. 화장대 서랍부터 소파 밑까지 한번 열어 봐.' },
    { id: 'record', name: '녹음실', en: 'RECORDING ROOM', num: '02', tip: '마이크 · 장비 케이스', blurb: '흡음재 냄새가 진동하는 녹음 부스', focus: [820,450], say: '녹음실은 3RACHA가 밤새 작업한 곳이야. 부스 마이크는 녹음용이니까, 무대 마이크는 장비 케이스 안을 찾아봐!' },
    { id: 'light', name: '조명실', en: 'LIGHT BOOTH', num: '03', tip: '조명 콘솔 · 커튼 · 나무 상자', blurb: '무대의 밝기를 혼자서 결정하는 방', focus: [720,430], say: '조명실이야. 오른쪽 무거운 커튼 뒤랑 아래 나무 상자까지 확인해 봐. 무대의 반은 조명이 만든다니까!' },
    { id: 'props', name: '소품 보관실', en: 'PROP STORAGE', num: '04', tip: '선반 · 큰 트렁크 · 응원봉', blurb: '지난 투어의 추억이 쌓여 있는 창고', focus: [630,520], say: '여긴 지난 투어 소품 창고! 높은 선반 위엔 울프찬이 앉아 있고, 큰 트렁크 안에 무대 배너가 있을 거야.' },
    { id: 'wardrobe', name: '의상실', en: 'WARDROBE', num: '05', tip: '옷걸이 · 액세서리 트레이', blurb: '무대 의상이 줄지어 걸린 방', focus: [380,430], say: '의상실에 왔어! 옷걸이 사이를 잘 봐, 오늘 무대 재킷이 숨어 있을지 몰라. 재봉틀 위 액세서리 트레이도 잊지 말고.' },
    { id: 'control', name: '컨트롤룸', en: 'CONTROL ROOM', num: '06', tip: '데스크 · 진행표 · 3RACHA 메모', blurb: '공연 전체를 지휘하는 작은 관제실', focus: [470,590], say: '컨트롤룸! 공연 전체를 여기서 지휘해. 데스크 아래 케이스 속 믹서를 찾고, 벽의 3RACHA 메모도 읽어 봐 — 시간이 늘어날지도?' },
    { id: 'practice', name: '연습실', en: 'PRACTICE ROOM', num: '07', tip: '거울 · 피아노 · 화이트보드', blurb: '거울 벽에서 안무를 맞추던 연습실', focus: [520,470], say: '연습실까지 왔네! 거울 벽에 붙은 메모와 피아노 위 악보, 화이트보드의 리허설 표까지 — 여기선 왠지 힌트가 나올 것 같지?' }
  ];

  /* ---------------------------------------------------------
     방별 상호작용
     kind: open(열기) · item(줍기) · zoom(확대) · decoy(헛손) ·
           bonus(시간 보너스) · note(쪽지)
     --------------------------------------------------------- */
  const HOTSPOTS = {
    corridor: [
      { id: 'cv-note', kind: 'note', x: 36, y: 96, w: 150, h: 120, label: '공지 게시판', text: '공지 — 「오늘 20:00 CHAN\'S STAGE. 백스테이지 스태프는 모든 방을 확인해 주세요.」 마지막 줄에 찬이 글씨로 “잘 부탁해요!”' },
      { id: 'cv-bench', kind: 'decoy', x: 410, y: 740, w: 180, h: 96, label: '대기 벤치', text: '벤치에 앉아 잠깐 숨을 골랐어요. 지금은 구경할 때가 아니죠!' },
      { id: 'cv-plant', kind: 'decoy', x: 860, y: 690, w: 110, h: 150, label: '화분', text: '잎에 물방울이 맺혀 있어요. 누가 방금 물을 줬나 봐요.' }
    ],
    dressing: [
      { id: 'clock', kind: 'bonus', x: 570, y: 74, w: 110, h: 110, bonus: 5, label: '벽시계', text: '10:03 — 시간이 잠깐 멈췄어요!', who: 'clock' },
      { id: 'mirror', kind: 'decoy', x: 296, y: 146, w: 258, h: 262, label: '화장대 거울', text: '거울 속엔 지친 나뿐… 서두르자.' },
      { id: 'drawer', kind: 'open', x: 250, y: 436, w: 328, h: 90, label: '화장대 서랍', container: 'drawer' },
      { id: 'note', kind: 'note', x: 300, y: 452, w: 210, h: 74, requires: 'drawer', label: '찬이의 쪽지', text: '찬이의 쪽지 — “여긴 다 챙겼어! 다른 방 봐줘 🙏 오늘 진짜 최고의 무대 만들자.”' },
      { id: 'sofacushion', kind: 'note', x: 636, y: 486, w: 258, h: 96, label: '소파 쿠션', text: '쿠션 사이에서 찬이의 리모컨이 나왔어요. TV엔 리허설 영상이 멈춰 있어요 — “이 부분 안무 다시!”' },
      { id: 'sofabox', kind: 'open', x: 690, y: 588, w: 112, h: 62, label: '소파 아래 상자', container: 'sofabox', empty: '상자엔 찬이의 오래된 CD만 들어 있었어요.' },
      { id: 'coatrack', kind: 'open', x: 54, y: 236, w: 156, h: 420, label: '옷걸이', container: 'coatrack', empty: '가는 길에 입을 후드만 걸려 있어요.' },
      { id: 'poster', kind: 'note', x: 820, y: 100, w: 144, h: 182, label: '찬이 포스터', text: '포스터 속 찬이가 “형, 서둘러!” 하는 것 같아요. 팬들이 붙여 준 생일 포스터래요.' },
      { id: 'stool', kind: 'note', x: 366, y: 620, w: 110, h: 128, label: '화장대 스툴', text: '스툴 위에 가사 노트가 펼쳐져 있어요. “10.03 — 오늘은 다 같이 웃는 날.”' },
      { id: 'plant', kind: 'decoy', x: 916, y: 566, w: 84, h: 112, label: '화분', text: '화분 흙이 아직 촉촉해요. 누가 방금 물을 줬나 봐요.' }
    ],
    record: [
      { id: 'boommics', kind: 'decoy', x: 448, y: 300, w: 100, h: 150, label: '녹음용 마이크', text: '녹음실 전용 마이크예요. 무대 마이크는 케이스에 따로!' },
      { id: 'window', kind: 'note', x: 52, y: 170, w: 218, h: 224, label: '관제 창', text: '창 너머로 스태프가 손을 흔들어요. “무대 준비 화이팅!”' },
      { id: 'neon', kind: 'note', x: 706, y: 138, w: 186, h: 66, label: '3RACHA 네온', text: '3RACHA 네온 사인 — 이 방에서 새벽 작업한 흔적이 곳곳에 남아 있어요.' },
      { id: 'case', kind: 'open', x: 780, y: 386, w: 192, h: 106, label: '장비 케이스', container: 'case' },
      { id: 'mic', kind: 'zoom', x: 800, y: 410, w: 152, h: 76, requires: 'case', item: 'mic', label: '마이크' },
      { id: 'console', kind: 'decoy', x: 240, y: 404, w: 320, h: 80, label: '콘솔', text: '페이더를 만지작… 지금은 아니다.' },
      { id: 'headphones', kind: 'note', x: 140, y: 450, w: 96, h: 84, label: '헤드폰', text: '노이즈 캔슬링 헤드폰. 찬이가 모니터링할 때 쓰는 거예요.' },
      { id: 'mug', kind: 'decoy', x: 692, y: 438, w: 68, h: 64, label: '커피잔', text: '식은 커피. 찬이가 새벽까지 작업한 흔적이에요.' },
      { id: 'chair', kind: 'decoy', x: 150, y: 600, w: 152, h: 200, label: '의자', text: '의자를 돌려 봤지만 아무것도 없어요.' },
      { id: 'cabinet', kind: 'note', x: 782, y: 494, w: 188, h: 152, label: '장비 캐비닛', text: '케이블이 색깔별로 완벽하게 정리돼 있어요. “찬이 특기”라고 라벨이 붙어 있네요.' }
    ],
    light: [
      { id: 'curtain', kind: 'open', x: 640, y: 84, w: 336, h: 590, label: '무거운 커튼', container: 'curtain' },
      { id: 'spot', kind: 'item', x: 728, y: 200, w: 180, h: 220, requires: 'curtain', item: 'spot', label: '스포트라이트' },
      { id: 'crate', kind: 'open', x: 380, y: 586, w: 228, h: 178, label: '나무 상자', container: 'crate' },
      { id: 'moving', kind: 'item', x: 396, y: 596, w: 196, h: 138, requires: 'crate', item: 'moving', label: '무빙 라이트' },
      { id: 'faders', kind: 'decoy', x: 54, y: 452, w: 336, h: 196, label: '조명 콘솔', text: '페이더를 올려 봤지만 무대 전원은 꺼져 있어요.' },
      { id: 'rack', kind: 'decoy', x: 404, y: 242, w: 170, h: 340, label: '디머 랙', text: '케이블만 잔뜩. 조명은 다른 곳에 있어요.' },
      { id: 'ladder', kind: 'note', x: 584, y: 294, w: 66, h: 336, label: '사다리', text: '사다리는 천장 점검용. 위쪽엔 “무대 조명 1003 세팅 완료” 스티커가 붙어 있어요.' },
      { id: 'gels', kind: 'note', x: 100, y: 280, w: 180, h: 116, label: '젤 필터', text: '코랄 젤 필터! 무대를 찬이 색으로 물들일 필터들이에요.' },
      { id: 'console-note', kind: 'note', x: 56, y: 446, w: 60, h: 60, label: '콘솔 스티커', text: '콘솔에 붙은 메모 — “공연 시작 20:00. 큐 사인 잊지 말 것!”' }
    ],
    props: [
      { id: 'wolfchan', kind: 'zoom', x: 132, y: 142, w: 148, h: 130, item: 'wolfchan', label: '울프찬 인형' },
      { id: 'shelf', kind: 'note', x: 296, y: 128, w: 140, h: 126, label: '높은 선반', text: '지난 투어 굿즈와 트로피가 가지런히 놓여 있어요. 먼지 한 톨 없이 닦여 있네요.' },
      { id: 'trunk', kind: 'open', x: 484, y: 546, w: 308, h: 222, label: '큰 트렁크', container: 'trunk' },
      { id: 'banner', kind: 'item', x: 512, y: 560, w: 252, h: 148, requires: 'trunk', item: 'banner', label: '무대 배너' },
      { id: 'lightstick', kind: 'bonus', x: 50, y: 588, w: 140, h: 120, bonus: 5, label: '응원봉', text: 'STAY의 나침봉 — 응원이 힘이 됐어요!', who: 'lightstick' },
      { id: 'boxes', kind: 'decoy', x: 232, y: 430, w: 226, h: 140, label: '박스 더미', text: '지난 시즌 굿즈가 가득. 무대엔 안 써요.' },
      { id: 'standee', kind: 'note', x: 818, y: 226, w: 164, h: 422, label: '찬이 등신대', text: '찬이 등신대가 우리를 응원하고 있어요. “오늘 무대, 기대할게!”' },
      { id: 'boa', kind: 'decoy', x: 58, y: 292, w: 166, h: 146, label: '깃털 보아', text: '깃털이 훌훌… 재채기할 뻔했어요.' }
    ],
    wardrobe: [
      { id: 'clothes', kind: 'open', x: 100, y: 226, w: 480, h: 360, label: '옷걸이', container: 'clothes' },
      { id: 'costume', kind: 'item', x: 248, y: 244, w: 200, h: 320, requires: 'clothes', item: 'costume', label: '무대 의상' },
      { id: 'tray', kind: 'open', x: 680, y: 426, w: 140, h: 66, label: '액세서리 트레이', container: 'tray' },
      { id: 'iem', kind: 'zoom', x: 696, y: 434, w: 110, h: 54, requires: 'tray', item: 'iem', label: '이어피스' },
      { id: 'shoes', kind: 'note', x: 614, y: 146, w: 320, h: 220, label: '신발 선반', text: '무대화는 이미 신고 갔대요. 신발 상자엔 “1003 SPECIAL” 스티커가 붙어 있어요.' },
      { id: 'sewing', kind: 'note', x: 630, y: 390, w: 220, h: 76, label: '재봉틀', text: '재봉틀 아래엔 코랄색 실밥이 가득. 오늘 의상을 급하게 고친 흔적이에요.' },
      { id: 'hangers', kind: 'decoy', x: 590, y: 244, w: 70, h: 310, label: '빈 옷걸이', text: '빈 옷걸이가 달그락. 아직은 아무것도 없어요.' },
    ],
    control: [
      { id: 'memo', kind: 'bonus', x: 718, y: 188, w: 164, h: 146, bonus: 15, label: '3RACHA 메모', text: '3RACHA 메모 — “무대는 결국 사람이다.” 마음이 놓였어요!', who: 'memo' },
      { id: 'flightcase', kind: 'open', x: 284, y: 692, w: 244, h: 114, label: '데스크 아래 케이스', container: 'flightcase' },
      { id: 'mixer', kind: 'zoom', x: 302, y: 664, w: 212, h: 108, requires: 'flightcase', item: 'mixer', label: '음향 믹서' },
      { id: 'cuesheet', kind: 'note', x: 628, y: 494, w: 184, h: 108, label: '공연 진행표', text: '공연 진행표 — 1. 오프닝 2. Eternity 3. 앙코르. 마지막 줄에 “무대 잘 부탁해, 형” 이라고 적혀 있어요.' },
      { id: 'monitors', kind: 'note', x: 150, y: 314, w: 470, h: 146, label: '모니터', text: '무대 직캠 화면. 아직 무대가 텅 비어 있어서 화면도 캄캄해요.' },
      { id: 'coffee', kind: 'decoy', x: 840, y: 442, w: 76, h: 78, label: '커피', text: '찬이 몫이에요. 마시면 안 된다.' },
      { id: 'papers', kind: 'note', x: 462, y: 504, w: 112, h: 88, label: '서류', text: '셋리스트 후보들. “Eternity”가 첫 줄에 크게 적혀 있어요.' },
      { id: 'wall-clock', kind: 'note', x: 146, y: 170, w: 106, h: 106, label: '벽시계', text: '공연까지 3시간. 아직 충분해요 — 침착하게!' }
    ],
    practice: [
      { id: 'prac-mirror', kind: 'note', x: 48, y: 146, w: 322, h: 434, label: '거울 벽', text: '거울 벽에 포스트잇이 붙어 있어요 — “10.03 무대, 다 같이 웃자 😊”' },
      { id: 'prac-board', kind: 'bonus', x: 700, y: 148, w: 246, h: 160, bonus: 10, label: '리허설 화이트보드', text: '리허설 타임라인이 정리돼 있어요. 시간이 +10초!', who: 'memo' },
      { id: 'prac-piano', kind: 'note', x: 376, y: 396, w: 328, h: 244, label: '피아노', text: '피아노 위에 자작곡 악보가 펼쳐져 있어요. 제목은 아직 없고 “for STAY”라고만 적혀 있어요.' },
      { id: 'prac-sheet', kind: 'note', x: 408, y: 344, w: 200, h: 64, label: '악보', text: '악보 여백에 “이 멜로디, 꼭 들려주고 싶다”라는 메모가 있어요.' },
      { id: 'prac-speaker', kind: 'decoy', x: 752, y: 462, w: 150, h: 178, label: '스피커', text: '스피커에 손을 얹어 봤지만 아직 소리는 없어요. 무대에서 울릴 거예요.' },
      { id: 'prac-water', kind: 'decoy', x: 916, y: 462, w: 76, h: 178, label: '정수기', text: '물 한 모금. 목이 말랐다면 지금 달려도 돼요.' },
      { id: 'prac-guitar', kind: 'note', x: 636, y: 470, w: 96, h: 200, label: '기타', text: '찬이의 기타. 줄에 손을 대면 아주 작게 울려요.' },
      { id: 'prac-bench', kind: 'decoy', x: 56, y: 654, w: 268, h: 118, label: '벤치', text: '벤치에 잠깐 앉았다가 일어났어요. 공연이 먼저!' },
      { id: 'prac-light', kind: 'decoy', x: 430, y: 96, w: 120, h: 62, label: '무드등', text: '연습실 무드등은 따뜻한 코랄빛. 분위기 좋지만 지금 필요한 건 아니에요.' }
    ]
  };

  /* ---------------------------------------------------------
     무대 슬롯 (1000 x 870)
     --------------------------------------------------------- */
  const SLOTS = [
    { id: 'spot', item: 'spot', x: 58, y: 108, w: 176, h: 224, pos: '좌측 트러스' },
    { id: 'moving', item: 'moving', x: 766, y: 108, w: 176, h: 224, pos: '우측 트러스' },
    { id: 'banner', item: 'banner', x: 326, y: 86, w: 348, h: 194, pos: '백월 중앙' },
    { id: 'wolfchan', item: 'wolfchan', x: 402, y: 318, w: 196, h: 152, pos: '백 라이저' },
    { id: 'costume', item: 'costume', x: 88, y: 396, w: 194, h: 214, pos: '좌측 의상 랙' },
    { id: 'mixer', item: 'mixer', x: 726, y: 424, w: 196, h: 174, pos: '우측 사운드 콘솔' },
    { id: 'mic', item: 'mic', x: 398, y: 486, w: 204, h: 232, pos: '중앙 마이크 스탠드' },
    { id: 'iem', item: 'iem', x: 614, y: 706, w: 172, h: 104, pos: '프론트 모니터' }
  ];

  const GRADE = {
    perfect: { key: 'PERFECT STAGE MANAGER', short: 'PERFECT', line: '완벽한 무대. 찬이가 웃고 있어요.' },
    pro: { key: 'PRO', short: 'PRO', line: '든든한 스태프! 공연은 문제없어요.' },
    rookie: { key: 'ROOKIE', short: 'ROOKIE', line: '첫 공연치고 훌륭해요. 다음엔 더 빨리!' }
  };

  const HINTS = [
    '아직 아무것도 못 찾았다면 — 대기실부터 열어 보세요. 쪽지가 하나 있을 거예요.',
    '방마다 물건이 다 들어 있진 않아요. 대기실과 연습실은 미션 물건이 없는 구경용 방이에요.',
    '커튼·서랍·상자는 “한 번 더” 눌러야 안이 보여요.',
    '무대 배너는 큰 트렁크 안, 무대 의상은 옷걸이 사이에 있어요.',
    '이어피스는 액세서리 트레이처럼 작은 곳에 숨어 있어요.',
    '울프찬 인형은 높은 선반 위 — 눌러서 확대해 보세요.',
    '헛손질은 −5초. 확신이 없으면 힌트를 보세요.'
  ];

  const ENDING = {
    line1: 'Stray Kids everywhere all around the world',
    line2: 'You make Stray Kids STAY'
  };

  return {
    LIMITS, PENALTY, ITEMS, ROOMS, HOTSPOTS, SLOTS, GRADE, HINTS, ENDING,
    TOTAL: ITEMS.length,
    ITEM_BY_ID: ITEMS.reduce((m, i) => (m[i.id] = i, m), {}),
    ROOM_BY_ID: ROOMS.reduce((m, r) => (m[r.id] = r, m), {})
  };
})();
