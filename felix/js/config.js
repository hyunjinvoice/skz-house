/* ==========================================================================
   용복이의 케이크 가게 0915 · 사이트 설정
   ========================================================================== */
window.IN = window.IN || {};

IN.CFG = {
  SITE: {
    title: '용복이의 케이크 가게 0915',
    sub: '용복(필릭스)의 생일을 축하하는 케이크 가게',
    en: 'FELIX ONLINE BIRTHDAY CAFE',
    member: '용복',
    memberFull: '필릭스 (FELIX)',
    group: 'STRAY KIDS',
    birthday: { month: 9, day: 15, year: 2000 }
  },

  /* 관리자 비밀번호 — 주소 끝에 #admin 또는 아래쪽 ‘관리자’ 링크 */
  ADMIN_PASSWORD: '3311',

  /* 제작자 표기 */
  CREDIT: {
    name: '현진이목소리감별사',
    handle: '@hyunjinvoice',
    ig: 'hyunjinvoice',
    igUrl: 'https://www.instagram.com/hyunjinvoice/'
  },
  DM_HANDLE: '@hyunjinvoice',

  /* 정식 오픈 때 Supabase 를 연결하면 자랑존·방명록이 모든 기기에서 공유됩니다.
     비워 두면 이 브라우저에만 저장되는 로컬 모드로 동작합니다. */
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',

  LIMITS: {
    NAME: 16,
    WALL: 200,
    STICKERS: 120,
    UPLOAD_MAX: 50,
    UPLOAD_SIDE: 1400,
    SHARE_PHOTOS: 3,
    SHARE_PHOTO_SIDE: 1400,
    SHARE_PHOTO_Q: 0.82
  },

  /* localStorage 키 (백업/복원에서 사용) */
  KEYS: {
    content: 'felix0915.content.v1',
    guest: 'felix0915.guest.v1',
    share: 'felix0915.share.v1',
    reports: 'felix0915.reports.v1',
    likes: 'felix0915.likes.v1',
    device: 'felix0915.device.v1',
    invited: 'felix0915.invited.v1',
    nickname: 'felix0915.nickname.v1'
  }
};
