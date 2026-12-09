/* ==========================================================================
   빵집 정인 0208 · 다꾸 스티커 (커스텀 SVG 18 + 이모지 94 = 112종)
   기기에 따라 깨지는 최신 이모지(Unicode 13+)는 넣지 않았어요.
   ========================================================================== */
window.IN = window.IN || {};

(function () {
  const S = (inner, vb) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb || '0 0 100 100'}">${inner}</svg>`;

  const SVG = {
    'svg:fox': { label: '사막여우', svg: S(`
      <path d="M18 34 L26 8 L40 26 Z" fill="#E8AE69" stroke="#B7793C" stroke-width="3" stroke-linejoin="round"/>
      <path d="M82 34 L74 8 L60 26 Z" fill="#E8AE69" stroke="#B7793C" stroke-width="3" stroke-linejoin="round"/>
      <path d="M21 30 L26 15 L34 26 Z" fill="#F6DCC2"/><path d="M79 30 L74 15 L66 26 Z" fill="#F6DCC2"/>
      <ellipse cx="50" cy="55" rx="34" ry="32" fill="#E8AE69" stroke="#B7793C" stroke-width="3"/>
      <path d="M50 46 C68 46 78 58 78 66 C78 78 66 84 50 84 C34 84 22 78 22 66 C22 58 32 46 50 46 Z" fill="#FFFAF0"/>
      <ellipse cx="37" cy="56" rx="5.4" ry="7" fill="#4A3222"/><ellipse cx="63" cy="56" rx="5.4" ry="7" fill="#4A3222"/>
      <circle cx="38.8" cy="53" r="1.8" fill="#fff"/><circle cx="64.8" cy="53" r="1.8" fill="#fff"/>
      <ellipse cx="50" cy="66" rx="4.6" ry="3.4" fill="#4A3222"/>
      <path d="M50 69 q -5 7 -11 3 M50 69 q 5 7 11 3" stroke="#4A3222" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="28" cy="66" rx="6" ry="3.4" fill="#F19A86" opacity=".55"/><ellipse cx="72" cy="66" rx="6" ry="3.4" fill="#F19A86" opacity=".55"/>
    `) },
    'svg:bread': { label: '아기빵', svg: S(`
      <g>
        <defs>
          <linearGradient id="bdc" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#F0C48D"/><stop offset=".42" stop-color="#E6B077"/><stop offset="1" stop-color="#D3975A"/>
          </linearGradient>
          <linearGradient id="bdm" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#FFFAF0"/><stop offset=".55" stop-color="#FCEFD7"/><stop offset="1" stop-color="#F6E2C1"/>
          </linearGradient>
          <radialGradient id="bdh" cx=".4" cy=".26" r=".5">
            <stop offset="0" stop-color="#FFFFFF" stop-opacity=".42"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <ellipse cx="50" cy="84.8" rx="36" ry="4.4" fill="#AE7A46" opacity=".16"/>
        <path d="M11.4 37.6 C11.4 24.6 25.4 14.4 50 14.4 C74.6 14.4 88.6 24.6 88.6 37.6 L88.6 69.4 C88.6 76.4 84.4 80.8 77.2 80.8 L22.8 80.8 C15.6 80.8 11.4 76.4 11.4 69.4 Z" fill="url(#bdc)" stroke="#B67D45" stroke-width="2.2" stroke-linejoin="round"/>
        <g>
          <path d="M16.4 38.2 C16.4 27.6 29.2 19.6 50 19.6 C70.8 19.6 83.6 27.6 83.6 38.2 L83.6 68.6 C83.6 73.6 81 76.2 75.8 76.2 L24.2 76.2 C19 76.2 16.4 73.6 16.4 68.6 Z" fill="url(#bdm)"/>
          <path d="M16.4 38.2 C16.4 27.6 29.2 19.6 50 19.6 C70.8 19.6 83.6 27.6 83.6 38.2 L83.6 68.6 C83.6 73.6 81 76.2 75.8 76.2 L24.2 76.2 C19 76.2 16.4 73.6 16.4 68.6 Z" fill="url(#bdh)"/>
          <path d="M16.4 38.2 C16.4 27.6 29.2 19.6 50 19.6 C70.8 19.6 83.6 27.6 83.6 38.2 L83.6 68.6 C83.6 73.6 81 76.2 75.8 76.2 L24.2 76.2 C19 76.2 16.4 73.6 16.4 68.6 Z" fill="none" stroke="#EACB9F" stroke-width="2.6" opacity=".55"/>
        </g>
        <path d="M24.6 34.6 C25.8 24.2 34.6 21.4 50 21.4 C65.4 21.4 74.2 24.2 75.4 34.6"
              fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity=".28"/>
        <path d="M30.6 51.3 C34.3 49.2 39.8 50.3 46.1 55.3"
              fill="none" stroke="#3D2B22" stroke-width="2.9" stroke-linecap="round"/>
        <path d="M69.4 51.3 C65.7 49.2 60.2 50.3 53.9 55.3"
              fill="none" stroke="#3D2B22" stroke-width="2.9" stroke-linecap="round"/>
        <path d="M37.6 62.3 L49.6 68.2 L66.4 61.5"
              fill="none" stroke="#3D2B22" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/>
        <ellipse cx="25.4" cy="61.6" rx="5.6" ry="2.4" fill="#F1A38F" opacity=".34"/><ellipse cx="74.6" cy="61.6" rx="5.6" ry="2.4" fill="#F1A38F" opacity=".34"/>
      </g>
    `) },
    'svg:cream': { label: '크림', svg: S(`
      <path d="M20 78 C20 44 32 26 50 26 C68 26 80 44 80 78 C80 86 70 88 50 88 C30 88 20 86 20 78 Z" fill="#FFFCF4" stroke="#E3C9A6" stroke-width="3"/>
      <path d="M24 62 C32 52 40 58 46 52 C54 44 60 52 68 48 C74 45 78 52 78 58" fill="none" stroke="#EFD9BC" stroke-width="3" stroke-linecap="round"/>
      <circle cx="40" cy="66" r="2.6" fill="#5C3D24"/><circle cx="60" cy="66" r="2.6" fill="#5C3D24"/>
      <path d="M45 73 q 5 4 10 0" stroke="#5C3D24" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M50 26 C46 16 54 12 58 18" fill="none" stroke="#E3C9A6" stroke-width="3" stroke-linecap="round"/>
    `) },
    'svg:coffee': { label: '커피', svg: S(`
      <path d="M22 34 L28 84 Q50 90 72 84 L78 34 Z" fill="#FFFAF1" stroke="#C08E5B" stroke-width="3"/>
      <ellipse cx="50" cy="34" rx="28" ry="8" fill="#C9905C" stroke="#C08E5B" stroke-width="3"/>
      <path d="M76 44 q 14 2 12 14 q -2 12 -14 10" fill="none" stroke="#C08E5B" stroke-width="5" stroke-linecap="round"/>
      <path d="M40 22 q 5 -8 0 -14 M56 22 q 5 -8 0 -14" stroke="#D9B98F" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <circle cx="42" cy="58" r="2.4" fill="#6B4630"/><circle cx="58" cy="58" r="2.4" fill="#6B4630"/>
      <path d="M46 66 q 4 4 8 0" stroke="#6B4630" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    `) },
    'svg:ribbon': { label: '리본', svg: S(`
      <path d="M50 50 C34 22 8 26 12 44 C15 60 38 58 50 50 Z" fill="#E7A7A0" stroke="#C0807A" stroke-width="3" stroke-linejoin="round"/>
      <path d="M50 50 C66 22 92 26 88 44 C85 60 62 58 50 50 Z" fill="#E7A7A0" stroke="#C0807A" stroke-width="3" stroke-linejoin="round"/>
      <path d="M46 54 L34 90 L44 84 L50 92 L56 84 L66 90 L54 54 Z" fill="#D9908A" stroke="#C0807A" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="50" cy="50" r="9" fill="#F3C0B8" stroke="#C0807A" stroke-width="3"/>
    `) },
    'svg:heart': { label: '하트', svg: S(`
      <path d="M50 88 C10 60 -6 34 12 18 C26 6 44 14 50 30 C56 14 74 6 88 18 C106 34 90 60 50 88 Z" fill="#E39A92" stroke="#C0807A" stroke-width="3"/>
      <ellipse cx="30" cy="34" rx="7" ry="5" fill="#fff" opacity=".55" transform="rotate(-25 30 34)"/>
    `) },
    'svg:star': { label: '별', svg: S(`
      <path d="M50 6 L61 36 L94 38 L68 58 L77 90 L50 72 L23 90 L32 58 L6 38 L39 36 Z" fill="#F2CE86" stroke="#D3A95C" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="50" cy="48" r="3" fill="#fff" opacity=".7"/>
    `) },
    'svg:flower': { label: '꽃', svg: S(`
      <g fill="#F3C0CB" stroke="#D79AA7" stroke-width="2.6">
      <circle cx="50" cy="24" r="14"/><circle cx="75" cy="42" r="14"/><circle cx="66" cy="72" r="14"/><circle cx="34" cy="72" r="14"/><circle cx="25" cy="42" r="14"/></g>
      <circle cx="50" cy="50" r="13" fill="#F2CE86" stroke="#D3A95C" stroke-width="2.6"/>
    `) },
    'svg:macaron': { label: '마카롱', svg: S(`
      <ellipse cx="50" cy="34" rx="34" ry="16" fill="#F6D3C4" stroke="#D8A48F" stroke-width="3"/>
      <path d="M16 46 Q50 60 84 46 L84 52 Q50 66 16 52 Z" fill="#FFF6E8" stroke="#E0C3A6" stroke-width="2.6"/>
      <ellipse cx="50" cy="66" rx="34" ry="16" fill="#F6D3C4" stroke="#D8A48F" stroke-width="3"/>
      <path d="M30 28 q 6 -6 12 -2 M58 28 q 6 -6 12 -2" stroke="#D8A48F" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    `) },
    'svg:cake': { label: '케이크', svg: S(`
      <path d="M20 56 L20 82 Q50 90 80 82 L80 56 Z" fill="#F7E4C6" stroke="#C08E5B" stroke-width="3"/>
      <path d="M20 56 Q50 66 80 56 L80 46 Q50 56 20 46 Z" fill="#FFFAF0" stroke="#C08E5B" stroke-width="3"/>
      <path d="M20 68 q 15 8 30 0 q 15 8 30 0" fill="none" stroke="#EFCBA0" stroke-width="4" stroke-linecap="round"/>
      <rect x="47" y="18" width="6" height="26" rx="3" fill="#E9C48F" stroke="#C08E5B" stroke-width="2.4"/>
      <path d="M50 8 q 8 6 0 12 q -8 -6 0 -12" fill="#F0A64B"/>
      <circle cx="32" cy="50" r="4" fill="#E9A2A2"/><circle cx="50" cy="48" r="3.4" fill="#F2C1C1"/><circle cx="68" cy="50" r="4" fill="#E9A2A2"/>
    `) },
    'svg:dumpling': { label: '만두', svg: S(`
      <path d="M14 62 C14 78 30 88 50 88 C70 88 86 78 86 62 C86 52 80 46 70 43 C72 35 68 28 61 26 C56 25 52 27 50 30 C48 27 44 25 39 26 C32 28 28 35 30 43 C20 46 14 52 14 62 Z" fill="#FFFDF7" stroke="#DCC09A" stroke-width="3"/>
      <path d="M50 30 C47 36 46 42 46 48 M50 30 C53 36 54 42 54 48 M40 34 C42 40 45 44 49 47 M60 34 C58 40 55 44 51 47" stroke="#DCC09A" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <ellipse cx="38" cy="62" rx="3.4" ry="4.2" fill="#3B2B33"/><ellipse cx="62" cy="62" rx="3.4" ry="4.2" fill="#3B2B33"/>
      <path d="M45 72 q 5 4 10 0" stroke="#B9768C" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="27" cy="70" rx="5" ry="3" fill="#FFC2D4" opacity=".8"/><ellipse cx="73" cy="70" rx="5" ry="3" fill="#FFC2D4" opacity=".8"/>
    `) },
    'svg:milk': { label: '우유', svg: S(`
      <path d="M34 8 L66 8 L66 22 L74 34 L74 88 L26 88 L26 34 L34 22 Z" fill="#FFFDF8" stroke="#C9B79A" stroke-width="3" stroke-linejoin="round"/>
      <path d="M34 8 L50 20 L66 8" fill="#EAF1F9" stroke="#C9B79A" stroke-width="3" stroke-linejoin="round"/>
      <path d="M26 46 L74 46 L74 58 L26 58 Z" fill="#EAF1F9"/>
      <text x="50" y="76" text-anchor="middle" font-size="15" font-family="Georgia" fill="#8B6A4B">MILK</text>
    `) },
    'svg:toast': { label: '토스트', svg: S(`
      <path d="M18 34 C18 18 34 12 50 12 C66 12 82 18 82 34 L82 84 L18 84 Z" fill="#F3D9AE" stroke="#C99C63" stroke-width="3" stroke-linejoin="round"/>
      <path d="M24 36 C24 24 36 20 50 20 C64 20 76 24 76 36 L76 78 L24 78 Z" fill="#FBEBCB"/>
      <rect x="33" y="30" width="34" height="23" rx="3" fill="#F6CF6E" opacity=".92"/>
      <path d="M35.4 61.4 C38.2 59.8 41.4 60.6 44.2 63.2" fill="none" stroke="#3D2B22" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M64.6 61.4 C61.8 59.8 58.6 60.6 55.8 63.2" fill="none" stroke="#3D2B22" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M44 69 L49.6 72.8 L56.2 68.4" fill="none" stroke="#3D2B22" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    `) },
    'svg:strawberry': { label: '딸기', svg: S(`
      <path d="M50 92 C26 78 18 56 26 42 C32 32 42 30 50 34 C58 30 68 32 74 42 C82 56 74 78 50 92 Z" fill="#E8848A" stroke="#C0646A" stroke-width="3"/>
      <path d="M50 34 L34 22 L48 24 L50 14 L56 24 L68 20 L56 36 Z" fill="#8FB07A" stroke="#6E8F5C" stroke-width="2.4" stroke-linejoin="round"/>
      <g fill="#FFF3E4" opacity=".85"><circle cx="40" cy="50" r="2"/><circle cx="58" cy="52" r="2"/><circle cx="48" cy="62" r="2"/><circle cx="64" cy="66" r="2"/><circle cx="36" cy="66" r="2"/><circle cx="52" cy="74" r="2"/></g>
    `) },
    'svg:butter': { label: '버터', svg: S(`
      <path d="M14 44 L50 28 L86 44 L86 66 L50 82 L14 66 Z" fill="#FBEBAB" stroke="#DCC173" stroke-width="3" stroke-linejoin="round"/>
      <path d="M14 44 L50 60 L86 44" fill="none" stroke="#DCC173" stroke-width="3"/>
      <path d="M50 60 L50 82" stroke="#DCC173" stroke-width="3"/>
      <text x="50" y="52" text-anchor="middle" font-size="13" font-family="Georgia" fill="#A98C42">BUTTER</text>
    `) },
    'svg:donut': { label: '도넛', svg: S(`
      <circle cx="50" cy="52" r="36" fill="#F0C9A0" stroke="#C79A6B" stroke-width="3"/>
      <path d="M50 16 C68 16 84 32 84 52 C84 40 70 32 50 32 C30 32 16 40 16 52 C16 32 32 16 50 16 Z" fill="#E79AA6"/>
      <circle cx="50" cy="52" r="13" fill="#FFF8EE" stroke="#C79A6B" stroke-width="3"/>
      <g stroke-width="2.6" stroke-linecap="round"><path d="M34 34 l5 -4" stroke="#FFF" /><path d="M62 28 l4 5" stroke="#8FD0C2"/><path d="M72 44 l-5 3" stroke="#FFF"/><path d="M30 48 l5 2" stroke="#F2CE86"/></g>
    `) },
    'svg:letter': { label: '편지', svg: S(`
      <rect x="12" y="26" width="76" height="52" rx="5" fill="#FFF6E6" stroke="#C9A87C" stroke-width="3"/>
      <path d="M12 30 L50 58 L88 30" fill="none" stroke="#C9A87C" stroke-width="3" stroke-linejoin="round"/>
      <path d="M50 60 C44 55 38 58 40 63 C42 67 50 71 50 71 C50 71 58 67 60 63 C62 58 56 55 50 60 Z" fill="#E39A92"/>
    `) },
    'svg:tape': { label: '테이프', svg: S(`
      <path d="M14 36 L74 26 L84 58 L24 68 Z" fill="#F6E6C8" stroke="#DCC49D" stroke-width="2.6" opacity=".95"/>
      <g stroke="#E7D0AC" stroke-width="2"><path d="M22 40 L30 63"/><path d="M34 38 L42 61"/><path d="M46 36 L54 59"/><path d="M58 34 L66 57"/></g>
    `) }
  };

  const EMOJI = [
    { cat: '하트', icon: '💗', list: ['💗', '💖', '💘', '💕', '💞', '💓', '💙', '💜', '🤍', '🖤', '💚', '💛', '🧡', '❤️', '💝', '💟'] },
    { cat: '별·반짝', icon: '✨', list: ['✨', '⭐', '🌟', '💫', '🌠', '🌙', '☀️', '🌞', '🔆', '🌝', '🎇', '🎆', '✴️', '❇️', '🔮', '💎'] },
    { cat: '리본·파티', icon: '🎀', list: ['🎀', '🎗️', '🎁', '🎊', '🎉', '🥳', '👑', '🎈', '🎏', '🎠', '🎡', '🎪', '🧸', '🃏', '🩰', '🧵'] },
    { cat: '케이크·간식', icon: '🎂', list: ['🎂', '🍰', '🧁', '🍭', '🍬', '🍫', '🍪', '🍩', '🍨', '🍧', '🥮', '☕', '🍵', '🥛', '🍞', '🥐'] },
    { cat: '꽃·자연', icon: '🌸', list: ['🌸', '🌷', '🌹', '🌺', '🌻', '🌼', '💐', '🏵️', '🌿', '🍀', '🍃', '🦋', '🐝', '🌱', '🌾', '🌈'] },
    { cat: '테이프·문구', icon: '📎', list: ['📎', '🖇️', '📌', '📍', '🔖', '🏷️', '📷', '🖼️', '💌', '📮', '📝', '✏️', '📔', '🖌️', '🎞️', '📖'] },
    { cat: '동물·키치', icon: '🐾', list: ['🐰', '🐻', '🐼', '🐨', '🦊', '🐱', '🐶', '🐹', '🐥', '🐣', '🦄', '🐸', '🐞', '🐳', '🥟', '🍄'] },
    { cat: '생일·음악', icon: '🎵', list: ['🎵', '🎶', '🎤', '🎧', '🎹', '🎸', '🕯️', '🎀', '🪄', '🪁', '🧺', '🕰️', '☁️', '🌤️', '❄️', '🍋'] }
  ];

  const CATS = [
    { cat: '커스텀', icon: '🍞', items: Object.keys(SVG) },
    ...EMOJI.map((c) => ({ cat: c.cat, icon: c.icon, items: c.list }))
  ];

  const cache = {};

  function src(token) { return SVG[token] ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SVG[token].svg) : ''; }
  function label(token) { return SVG[token] ? SVG[token].label : token; }
  function isSvg(token) { return !!SVG[token]; }
  function count() { return CATS.reduce((a, c) => a + c.items.length, 0); }

  function preload() {
    return Promise.all(Object.keys(SVG).map((k) => new Promise((ok) => {
      const im = new Image();
      im.onload = () => { cache[k] = im; ok(); };
      im.onerror = () => ok();
      im.src = src(k);
    })));
  }

  function image(token) { return cache[token] || null; }

  IN.Stickers = { CATS, SVG, svgSrc: src, label, isSvg, count, preload, image };
})();
