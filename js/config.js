/* ==========================================================================
   SKZ 8 HOUSE · 설정 (여기 한 곳만 고치면 됩니다)
   - 사이트 주소를 바꾸려면 sites 값만 바꿔 주세요.
     (나중에 한 서버에 통합 배포하면 './in/', './hj/' 처럼 상대경로로 바꿔도 됩니다)
   ========================================================================== */
window.HOUSE_CFG = {
  /* 관리자 비밀번호 — 다른 생일카페 사이트와 동일 */
  adminPin: '3311',

  /* 방문 기록·불 켜짐 상태를 저장하는 키 (사이트마다 달라야 함) */
  storageKey: 'skz8house.v2',

  /* 8개 방 → 멤버 생일카페 사이트 주소 */
  sites: {
    in:  './in/',
    hj:  './hj/',
    cb:  './cb/',
    han: './han/',
    fx:  './felix/',
    sm:  './seungmin/',
    bc:  './bangchan/',
    lk:  './leeknow/'
  },

  /* 기본값: 아무것도 불 안 켜진 비밀의 집 / 관리자 수동 제어
     (실제로 보이는 상태는 아래 remote 공유 저장소의 값이 기준입니다) */
  defaults: {
    /* auto = 생일 날짜가 지나면 모든 방문자에게 그 방이 열림 (지금은 cycleStart 이후라 전부 비밀)
       manual = 관리자가 켠 방만 (공유 저장소에 저장돼 모든 방문자에게 똑같이 보임) */
    mode: 'manual',           // 'manual' | 'auto'
    opened: [],               // 열어 둔 방 id 목록 (manual 모드)
    allowPreview: true,       // 방문자 미리보기 체험 허용
    cycleStart: '2026-12-06'  // 이 날부터 1년을 한 주기로 보고, 지난 생일 방은 자동 오픈
  },

  /* 공유 저장소(Supabase) — 관리자가 켠 방을 모든 방문자 화면에 똑같이 보여 줍니다.
     sb_publishable_… 키는 apikey 헤더만으로 인증됩니다(Authorization 헤더는 붙이면 401).
     서버에 닿지 않으면 이 브라우저(localStorage)에 저장된 상태로 조용히 동작합니다. */
  remote: {
    url: 'https://prklnseapbbblufzghup.supabase.co',
    key: 'sb_publishable_LMsfYBHS0JYStGoshkOueA_K_JIDvJY',
    table: 'house_state',        // 오픈 상태 행 (id = 1)
    rpc: 'house_set_state',      // 관리자 저장 함수 (PIN 3311 검증)
    pollMs: 20000                // 다른 사람이 켠 방을 다시 확인하는 간격
  },

  /* 포스터(1024×1536) 위 방 좌표 — 이미지 에셋과 1:1로 맞춰 둔 값 */
  poster: { w: 1024, h: 1536 },

  members: [
    { id: 'in',  name: '정인', real: '정인',   date: '02.08', color: '#F5E6D3', text: '#5B3B23', edge: '#C49A6C',
      place: '빵집 정인 0208',        label: '02.08 · 정인아 생일축하해', col: 0, row: 0, cx: 0.325, cy: 605  },
    { id: 'hj',  name: '현진', real: '현진',   date: '03.20', color: '#FF82AF', text: '#FFFFFF', edge: '#F05087',
      place: 'PICK! 0320 인형뽑기방', label: '03.20 · 현진아 생일축하해', col: 1, row: 0, cx: 0.675, cy: 605  },
    { id: 'cb',  name: '창빈', real: '창빈',   date: '08.11', color: '#9353EA', text: '#FFFFFF', edge: '#D2AFFF',
      place: 'BOSS LEVEL',            label: '08.11 · 창빈아 생일축하해', col: 0, row: 1, cx: 0.325, cy: 820  },
    { id: 'han', name: '한',   real: '지성',   date: '09.14', color: '#FF8A5B', text: '#FFFFFF', edge: '#FFD2AF',
      place: "HAN'S DREAM ADVENTURE", label: '09.14 · 지성아 생일축하해', col: 1, row: 1, cx: 0.675, cy: 820  },
    { id: 'fx',  name: '용복', real: '용복',   date: '09.15', color: '#FACC15', text: '#4E3400', edge: '#FFF5AF',
      place: '용복이의 케이크 가게',   label: '09.15 · 용복아 생일축하해', col: 0, row: 2, cx: 0.325, cy: 1066 },
    { id: 'sm',  name: '승민', real: '승민',   date: '09.22', color: '#48C79E', text: '#0F3E30', edge: '#C3FAE6',
      place: "SEUNGMIN'S LIFE 4 CUT", label: '09.22 · 승민아 생일축하해', col: 1, row: 2, cx: 0.675, cy: 1066 },
    { id: 'bc',  name: '방찬', real: '찬',     date: '10.03', color: '#EF5858', text: '#FFFFFF', edge: '#FFC3C3',
      place: "CHAN'S BACKSTAGE MISSION", label: '10.03 · 찬아 생일축하해', col: 0, row: 3, cx: 0.325, cy: 1287 },
    { id: 'lk',  name: '리노', real: '민호',   date: '10.25', color: '#C394EE', text: '#371955', edge: '#F0DCFF',
      place: '리노의 고양이 카페',     label: '10.25 · 민호야 생일축하해', col: 1, row: 3, cx: 0.675, cy: 1287 }
  ],

  /* 방 안쪽 영역(px) — 클릭 영역과 불 켜지는 그림 위치에 함께 씁니다 */
  rooms: {
    in:  { x0: 168, y0: 338,  x1: 500, y1: 588  },
    hj:  { x0: 522, y0: 338,  x1: 846, y1: 588  },
    cb:  { x0: 168, y0: 616,  x1: 500, y1: 842  },
    han: { x0: 522, y0: 616,  x1: 846, y1: 842  },
    fx:  { x0: 168, y0: 868,  x1: 500, y1: 1098 },
    sm:  { x0: 522, y0: 868,  x1: 846, y1: 1098 },
    bc:  { x0: 168, y0: 1124, x1: 500, y1: 1364 },
    lk:  { x0: 522, y0: 1124, x1: 846, y1: 1364 }
  }
};
