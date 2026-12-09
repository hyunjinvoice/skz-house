/* ==========================================================================
   창빈 BOSS LEVEL 0811 · 사이트 설정
   ========================================================================== */
window.IN = window.IN || {};

IN.CFG = {
  SITE: {
    title: '창빈 BOSS LEVEL 0811',
    sub: '창빈아, 08.11 생일 축하해',
    en: 'CHANGBIN ONLINE BIRTHDAY CAFE',
    member: '창빈',
    memberFull: '창빈 (Changbin)',
    group: 'STRAY KIDS',
    birthday: { month: 8, day: 11, year: 1999 }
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

  /* 정식 오픈 때 Supabase 를 연결하면 나눔존·방명록이 모든 기기에서 공유됩니다.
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
    content: 'cb0811.content.v1',
    guest: 'cb0811.guest.v1',
    share: 'cb0811.share.v1',
    reports: 'cb0811.reports.v1',
    likes: 'cb0811.likes.v1',
    device: 'cb0811.device.v1',
    invited: 'cb0811.invited.v1',
    nickname: 'cb0811.nickname.v1'
  }
};
