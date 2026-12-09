/* ==========================================================================
   PICK! 0320 · 설정 파일
   --------------------------------------------------------------------------
   ▶ Supabase 를 쓰려면 아래 두 값을 채워 주세요. (README.md 참고)
     둘 다 비어 있으면 자동으로 "로컬 데모 모드"로 동작해요.
   ========================================================================== */
window.PICK_CONFIG = {

  /* ── 브랜드 ─────────────────────────────────────────── */
  TITLE: 'PICK! 0320',
  SUBTITLE: '현진 인형 뽑기방',
  BIRTHDAY: { month: 3, day: 20, year: 2000 },

  /* 당첨 코드를 받을 DM 계정 */
  DM_HANDLE: '@hyunjinvoice',

  /* ── Supabase (연결됨) ────────────────────────────────
     · 새 방식의 Publishable 키(sb_publishable_…)입니다. 브라우저 공개용 키예요.
     · 테이블은 pick_ 접두어를 씁니다(다른 방과 겹치지 않음).
     · 둘 중 하나라도 비우면 자동으로 "로컬 데모 모드"로 돌아갑니다. */
  SUPABASE_URL: 'https://prklnseapbbblufzghup.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_LMsfYBHS0JYStGoshkOueA_K_JIDvJY',

  /* ── 운영 규칙 ──────────────────────────────────────── */
  DAILY_LIMIT: 10,         // 방명록(토큰) 하루 최대 횟수
  ADMIN_PASSWORD: '3311',  // 로컬 데모 모드 관리자 비밀번호 (Supabase 모드는 DB의 해시 사용)
  POLL_INTERVAL_MS: 8000,  // 다른 사람의 당첨/재고/방명록 새로고침 주기

  /* ── 집게 잡기 (안 뽑히는 재미) ─────────────────────────
     · 위치가 정확할수록 잘 잡히고, 어긋나거나 누워 있는 인형은 잘 미끄러져요.
     · 인형 두 마리 사이 틈을 물면(same-row seam) 한 단계 더 미끄러워집니다.
     · 실패해도 토큰/재고는 차감되지 않습니다.                       */
  GRAB: {
    SLIP_SOLID: 0.52,      // 집게 중심이 인형 몸통 정중앙일 때 미끄러질 확률 (성공 ~48%)
    SLIP_LOOSE: 0.80,      // 살짝 어긋났을 때 (성공 ~20%)
    SLIP_EDGE: 0.95,       // 끝자락만 걸쳤을 때
    SLIP_LYING: 0.15,      // 누워/기울어 있는 인형에 대한 추가 확률
    ALIGN_SOLID: 0.12,     // |오차| ≤ 인형 폭 × 0.12 → 정확
    ALIGN_LOOSE: 0.31      // |오차| ≤ 인형 폭 × 0.31 → 어긋남 (그 밖은 끝자락)
  },

  /* ── 전체 재고 (2026-12-03 · 단일 상품 통일) ─────────────
     · 인형 100개가 들어 있고, 그중 20개가 실제 상품 당첨이에요.
     · 나머지 80개는 참여상(현진 싸인 폴라로이드)이고 상품은 없어요.
     · 1·2·3등 구분 없이 당첨은 전부 같은 상품이에요.                        */
  INITIAL_STOCK: { 1: 20, 0: 80 },
  TOTAL_DOLLS: 100,
  PRIZE_COUNT: 20,
  DELIVERY_NOTE: '상품은 CU반택(CU반값택배)으로만 배송이 가능합니다.',

  /* ── 등수 정보 (1 = 상품 당첨 · 0 = 참여상) ───────────── */
  RANKS: {
    1: { label: '당첨', short: 'WIN', title: '상품 당첨!', emoji: '🎁', prize: '지니렛 인형',
         color: '#f7c948', deep: '#b07c00', soft: '#fff3c9' },
    0: { label: '참여상', short: 'LUCKY', title: '참여상!', emoji: '🎀', prize: '현진 싸인 폴라로이드',
         color: '#ffa8c9', deep: '#d63f7c', soft: '#ffeaf2' }
  },

  /* ── 무료 한국어 글꼴 (Google Fonts · 방명록 & 축하카드 공용) ── */
  FONTS: [
    { id: 'default', label: '기본 고딕', css: 'inherit' },
    { id: 'Nanum Pen Script', label: '나눔손글씨 펜', css: "'Nanum Pen Script', cursive" },
    { id: 'Gamja Flower', label: '감자꽃 손글씨', css: "'Gamja Flower', cursive" },
    { id: 'Jua', label: '주아', css: "'Jua', sans-serif" },
    { id: 'Yeon Sung', label: '연성', css: "'Yeon Sung', sans-serif" },
    { id: 'Do Hyeon', label: '도현', css: "'Do Hyeon', sans-serif" },
    { id: 'Black Han Sans', label: '검은고딕', css: "'Black Han Sans', sans-serif" },
    { id: 'Sunflower', label: '해바라기', css: "'Sunflower', sans-serif" },
    { id: 'Gowun Batang', label: '고운바탕', css: "'Gowun Batang', serif" },
    { id: 'Song Myung', label: '송명', css: "'Song Myung', serif" },
    { id: 'Nanum Myeongjo', label: '나눔명조', css: "'Nanum Myeongjo', serif" },
    { id: 'Gowun Dodum', label: '고운돋움', css: "'Gowun Dodum', sans-serif" }
  ],

  /* ── 폴라로이드 팬메이드 표기 (요구 2) ─────────────────── */
  POLA_CREDIT: '관리자 제작 팬메이드 · 비공식',
  POLA_CREDIT_LONG: '이 폴라로이드는 관리자가 직접 만든 비공식 팬메이드 굿즈입니다.',

  /* ── 참여상 · 현진 싸인 폴라로이드 ─────────────────────
     · 참여상을 뽑으면 쿠폰 코드 대신 싸인 폴라로이드 1장이 나와요.
     · 12종을 같은 브라우저에서 겹치지 않게 차례로 보여 주고,
       12장을 다 모으면 다시 처음부터 돌려요.                        */
  POLAROIDS: {
    COUNT: 12,
    DIR: 'assets/img/',
    PREFIX: 'pola-',                 // pola-01.png ~ pola-12.png
    DOWNLOAD_PREFIX: 'hyunjin-polaroid-',
    TITLE: '현진 싸인 폴라로이드 당첨!',
    NOTE: '폴라로이드 12종 중 <b>{n}</b>번째예요 · 같은 사진은 겹치지 않게 나와요',
    NOTE_RESET: '폴라로이드 12종을 모두 모았어요! 이제 처음부터 다시 나와요 🩷'
  },

  /* 참여상 멘트 (랜덤) */
  LUCKY_MESSAGES: [
    '뽑은 인형 품에 현진의 하트가 들어 있었어요. 오늘도 반짝반짝! 🩷',
    '꽝이 아니라 참여상이에요! 현진이의 생일을 함께 축하해 주셔서 고마워요 🎂',
    '귀여운 지니렛이 "생일 축하해!" 하고 인사했어요. 다음엔 상품 도전! ✨',
    '참여상이지만 마음은 이미 당첨이에요. 현진아 생일 축하해! 🎀',
    '오늘의 행운은 조금 아껴두고, 현진의 생일만큼은 전부 축하해요 💌'
  ]
};
