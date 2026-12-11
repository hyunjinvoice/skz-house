/* ==========================================================================
   리노의 고양이 카페 1025 · 사이트 설정
   ========================================================================== */
window.LK = window.LK || {};

LK.CFG = {
  SITE: {
    title: '리노의 고양이 카페',
    sub: '순둥도리와 고양이들이 기다리는 리노의 생일카페',
    en: 'LEE KNOW ONLINE BIRTHDAY CAFE',
    member: '리노',
    memberFull: '리노 (Lee Know)',
    group: 'STRAY KIDS',
    birthday: { month: 10, day: 25, year: 1998 }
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

  /* BGM — 리노 솔로곡 ‘Youth’ (SKZ-PLAYER · Stray Kids 공식 채널) */
  BGM: {
    videoId: 'NI2NBjZGYfM',
    title: 'Youth (리노)',
    artist: 'Stray Kids',
    note: 'SKZ-PLAYER · 2024.12.23'
  },

  /* 위 주소·키는 8개 방이 함께 쓰는 프로젝트입니다. 이 방은 아직 DB 연결 코드가 없어서
     지금도 브라우저 저장(로컬) 방식으로 동작합니다. 이 방의 테이블 접두어는 lk_ 입니다. */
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
    content: 'lk1025.content.v1',
    guest: 'lk1025.guest.v1',
    share: 'lk1025.share.v1',
    zone: 'lk1025.zone.v1',
    reports: 'lk1025.reports.v1',
    likes: 'lk1025.likes.v1',
    device: 'lk1025.device.v1',
    invited: 'lk1025.invited.v1',
    nickname: 'lk1025.nickname.v1',
    bgm: 'lk1025.bgm.v1',
    sound: 'lk1025.sound.v1'
  }
};
