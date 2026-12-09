/* ==========================================================================
   승민의 인생네컷 0922 · 사이트 설정
   ========================================================================== */
window.IN = window.IN || {};

IN.CFG = {
  SITE: {
    title: '승민의 인생네컷 0922',
    sub: '승민아 생일 축하해 · 네 컷에 담은 오늘',
    en: "SEUNGMIN'S LIFE 4 CUT",
    member: '승민',
    memberFull: '승민 (SEUNGMIN)',
    group: 'STRAY KIDS',
    birthday: { month: 9, day: 22, year: 2000 }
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

  /* 정식 오픈 때 Supabase 를 연결하면 방명록·나눔존이 모든 기기에서 공유됩니다.
     비워 두면 이 브라우저에만 저장되는 로컬 모드로 동작합니다. */
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',

  LIMITS: {
    NAME: 16,
    WALL: 200,
    UPLOAD_MAX: 50,
    UPLOAD_SIDE: 1400,
    SHARE_PHOTOS: 3,
    SHARE_PHOTO_SIDE: 1400,
    SHARE_PHOTO_Q: 0.82
  },

  /* localStorage 키 (백업/복원에서 사용) */
  KEYS: {
    content: 'seungmin0922.content.v1',
    guest: 'seungmin0922.guest.v1',
    share: 'seungmin0922.share.v1',
    reports: 'seungmin0922.reports.v1',
    device: 'seungmin0922.device.v1',
    invited: 'seungmin0922.invited.v1'
  }
};
