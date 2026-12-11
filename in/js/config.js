/* ==========================================================================
   빵집 정인 0208 · 사이트 설정
   ========================================================================== */
window.IN = window.IN || {};

IN.CFG = {
  SITE: {
    title: '빵집 정인 0208',
    sub: '내 영원한 아기빵 정인아, 생일 축하해',
    en: 'I.N ONLINE BIRTHDAY CAFE',
    member: '정인',
    memberFull: '아이엔 (I.N)',
    group: 'STRAY KIDS',
    birthday: { month: 2, day: 8, year: 2001 }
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

  /* BGM — 아이엔 ‘NO RETURN’ (SKZ-PLAYER · Stray Kids 공식 채널) */
  BGM: {
    videoId: 'masFBnN7jsA',
    title: 'NO RETURN',
    artist: '아이엔 (I.N)',
    note: 'SKZ-PLAYER · 2026.11.17'
  },

  /* 위 주소·키는 8개 방이 함께 쓰는 프로젝트입니다. 이 방은 아직 DB 연결 코드가 없어서
     지금도 브라우저 저장(로컬) 방식으로 동작합니다. 이 방의 테이블 접두어는 in_ 입니다. */
  SUPABASE_URL: 'https://prklnseapbbblufzghup.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_LMsfYBHS0JYStGoshkOueA_K_JIDvJY',

  LIMITS: {
    NAME: 16,
    WALL: 200,
    ZONE_COMMENT: 60,
    STICKERS: 120,
    UPLOAD_MAX: 500,
    UPLOAD_SIDE: 1400,
    SHARE_PHOTOS: 3,
    SHARE_PHOTO_SIDE: 1400,
    SHARE_PHOTO_Q: 0.82
  },

  /* localStorage 키 (백업/복원에서 사용) */
  KEYS: {
    content: 'in0208.content.v1',
    guest: 'in0208.guest.v1',
    zone: 'in0208.zone.v1',
    share: 'in0208.share.v1',
    reports: 'in0208.reports.v1',
    likes: 'in0208.likes.v1',
    device: 'in0208.device.v1',
    invited: 'in0208.invited.v1',
    nickname: 'in0208.nickname.v1',
    bgm: 'in0208.bgm.v1'
  }
};
