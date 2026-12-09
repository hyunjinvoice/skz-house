/* 리노의 고양이 카페 1025 — 폰트 · 화면 높이 · 모바일 보정 */
(function () {
  function setVH() {
    document.documentElement.style.setProperty('--vh', window.innerHeight * 0.01 + 'px');
  }
  setVH();
  window.addEventListener('resize', setVH);
  window.addEventListener('orientationchange', () => setTimeout(setVH, 200));

  document.addEventListener('DOMContentLoaded', function () {
    if (document.fonts && document.fonts.load) {
      Promise.all([
        document.fonts.load('900 40px NanumRound'),
        document.fonts.load('400 40px NanumRound')
      ]).catch(function () {});
    }
    /* 게임 화면에서 두 손가락 확대·스크롤 기본동작 막기 */
    var wrap = document.getElementById('stageWrap');
    if (wrap) {
      wrap.addEventListener('touchstart', function (e) { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
      wrap.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    }
    /* 사이트 전체에서 더블탭 확대 방지 */
    var lastTouch = 0;
    document.addEventListener('touchend', function (e) {
      var now = Date.now();
      if (now - lastTouch < 300 && e.target.closest('#view-game')) e.preventDefault();
      lastTouch = now;
    }, { passive: false });
  });
})();
