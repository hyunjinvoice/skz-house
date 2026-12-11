/* ==========================================================================
   CHAN'S BACKSTAGE 1003 · 사이트 설정
   ========================================================================== */
window.IN = window.IN || {};

IN.CFG = {
  SITE: {
    title: "CHAN'S BACKSTAGE 1003",
    sub: '찬이야, 10.03 생일 축하해',
    en: 'BANG CHAN ONLINE BIRTHDAY CAFE',
    member: '방찬',
    memberFull: '방찬 (Bang Chan)',
    group: 'STRAY KIDS',
    birthday: { month: 10, day: 3, year: 1997 }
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

  /* 위 주소·키는 8개 방이 함께 쓰는 프로젝트입니다. 이 방은 아직 DB 연결 코드가 없어서
     지금도 브라우저 저장(로컬) 방식으로 동작합니다. 이 방의 테이블 접두어는 bc_ 입니다. */
  SUPABASE_URL: 'https://prklnseapbbblufzghup.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_LMsfYBHS0JYStGoshkOueA_K_JIDvJY',

  LIMITS: {
    NAME: 16,
    WALL: 200,
    STICKERS: 120,
    UPLOAD_MAX: 500,
    UPLOAD_SIDE: 1400,
    SHARE_PHOTOS: 3,
    SHARE_PHOTO_SIDE: 1400,
    SHARE_PHOTO_Q: 0.82
  },

  /* localStorage 키 (백업/복원에서 사용) */
  KEYS: {
    content: 'cb1003.content.v1',
    guest: 'cb1003.guest.v1',
    share: 'cb1003.share.v1',
    reports: 'cb1003.reports.v1',
    likes: 'cb1003.likes.v1',
    device: 'cb1003.device.v1',
    invited: 'cb1003.invited.v1',
    nickname: 'cb1003.nickname.v1'
  }
};
