/* ==========================================================================
   한의 꿈속 정글 0914 · 사이트 설정
   ========================================================================== */
window.IN = window.IN || {};

IN.CFG = {
  SITE: {
    title: '한의 꿈속 정글 0914',
    sub: '한이의 꿈속 정글에서 여덟 개의 빛을 찾아줘',
    en: "HAN'S DREAM ADVENTURE",
    member: '한',
    memberFull: '한 (HAN)',
    group: 'STRAY KIDS',
    birthday: { month: 9, day: 14, year: 2000 }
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
    content: 'han0914.content.v1',
    guest: 'han0914.guest.v1',
    share: 'han0914.share.v1',
    reports: 'han0914.reports.v1',
    device: 'han0914.device.v1',
    invited: 'han0914.invited.v1'
  }
};
