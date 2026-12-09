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

  /* 정식 오픈 때 Supabase 를 연결하면 방명록·나눔존이 모든 기기에서 공유됩니다.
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
