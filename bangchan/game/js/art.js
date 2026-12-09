/* =========================================================
   CHAN'S BACKSTAGE MISSION · art.js
   모든 장면을 SVG로 그립니다. (좌표계 1000 x 870 / 복도 1000 x 640·1000)
   ========================================================= */
window.Art = (function () {
  'use strict';

  const C = {
    ink: '#4A1919', deep: '#2E0F0F', deep2: '#5A2320',
    coral: '#FF6B6B', coralD: '#E04848', coralDD: '#B62F2F', coralL: '#FFE2DC',
    cream: '#FFF8F4', paper: '#FFFCFB', gold: '#F3B15E', goldL: '#FFE0AE',
    wood: '#8C4E42', woodD: '#63332C', woodL: '#B4705F',
    wall: '#FFE6DF', wall2: '#FFD5CB', floor: '#9C5A4F'
  };
  const F = 'GmarketSans, Apple SD Gothic Neo, sans-serif';
  const S = '#6E332D';

  /* ================= ITEM GLYPHS (100 x 100) ================= */
  const GLYPH = {
    mic: `
      <rect x="35" y="6" width="30" height="46" rx="15" fill="${C.ink}"/>
      <g stroke="${C.coralL}" stroke-width="2.4" opacity=".5" stroke-linecap="round">
        <line x1="41" y1="16" x2="59" y2="16"/><line x1="40" y1="24" x2="60" y2="24"/>
        <line x1="40" y1="32" x2="60" y2="32"/><line x1="41" y1="40" x2="59" y2="40"/>
      </g>
      <rect x="33" y="50" width="34" height="7" rx="3.5" fill="${C.coralD}"/>
      <rect x="43" y="57" width="14" height="25" rx="7" fill="${C.wood}"/>
      <circle cx="50" cy="86" r="5" fill="${C.coralD}"/>
      <path d="M50 91c0 4-7 4-7 8" stroke="${C.ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    banner: `
      <rect x="6" y="13" width="88" height="6" rx="3" fill="${C.ink}"/>
      <circle cx="10" cy="16" r="4" fill="${C.gold}"/><circle cx="90" cy="16" r="4" fill="${C.gold}"/>
      <path d="M13 21h74v50c-12.5 7-25 7-37 0-12.5-7-25-7-37 0z" fill="${C.coralD}"/>
      <path d="M13 21h74v10H13z" fill="#fff" opacity=".14"/>
      <text x="50" y="47" text-anchor="middle" font-family="${F}" font-size="19" fill="${C.cream}" letter-spacing="1">1003</text>
      <text x="50" y="61" text-anchor="middle" font-family="${F}" font-size="8.5" fill="${C.goldL}" letter-spacing="1.4">CHAN'S STAGE</text>`,
    spot: `
      <rect x="45" y="8" width="10" height="16" rx="3" fill="${C.woodD}"/>
      <path d="M28 24h44l-7 34H35z" fill="${C.ink}"/>
      <path d="M26 24h48l-2 8H28z" fill="${C.deep2}"/>
      <ellipse cx="50" cy="61" rx="20" ry="10" fill="${C.gold}"/>
      <ellipse cx="50" cy="61" rx="13" ry="6" fill="#FFF6DC"/>
      <path d="M31 74h38" stroke="${C.gold}" stroke-width="5" stroke-linecap="round"/>
      <path d="M36 78h28l14 18H22z" fill="${C.goldL}" opacity=".22"/>`,
    moving: `
      <rect x="14" y="70" width="72" height="10" rx="4" fill="${C.woodD}"/>
      <path d="M30 70V44M70 70V44" stroke="${C.wood}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="30" cy="33" r="15" fill="${C.ink}"/><circle cx="70" cy="33" r="15" fill="${C.ink}"/>
      <circle cx="30" cy="33" r="7" fill="${C.gold}"/><circle cx="70" cy="33" r="7" fill="${C.gold}"/>
      <circle cx="30" cy="33" r="3" fill="#FFF6DC"/><circle cx="70" cy="33" r="3" fill="#FFF6DC"/>`,
    costume: `
      <path d="M31 16 44 9l6 8 6-8 13 7 9 27-11 5-1 38H34l-1-38-11-5z" fill="${C.coralD}"/>
      <path d="M44 9l6 8 6-8-6-3z" fill="${C.cream}"/>
      <path d="M50 20v47" stroke="${C.coralDD}" stroke-width="2" opacity=".5"/>
      <circle cx="50" cy="36" r="2.4" fill="${C.gold}"/><circle cx="50" cy="46" r="2.4" fill="${C.gold}"/>
      <path d="M34 52h32" stroke="${C.coralDD}" stroke-width="2" opacity=".35"/>`,
    iem: `
      <circle cx="36" cy="34" r="19" fill="${C.ink}"/>
      <circle cx="36" cy="34" r="10" fill="${C.wood}"/>
      <circle cx="36" cy="34" r="4" fill="${C.gold}"/>
      <path d="M36 53v10" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>
      <path d="M52 44c14 6 18 20 12 34-4 9-14 12-22 7" stroke="${C.coralD}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    mixer: `
      <rect x="8" y="30" width="84" height="44" rx="7" fill="${C.ink}"/>
      <rect x="8" y="26" width="84" height="10" rx="5" fill="${C.wood}"/>
      <g stroke="${C.coralL}" stroke-width="1.6" opacity=".45">
        <line x1="20" y1="40" x2="20" y2="66"/><line x1="34" y1="40" x2="34" y2="66"/>
        <line x1="48" y1="40" x2="48" y2="66"/><line x1="62" y1="40" x2="62" y2="66"/>
        <line x1="76" y1="40" x2="76" y2="66"/>
      </g>
      <g fill="${C.gold}">
        <rect x="16" y="46" width="8" height="5" rx="2"/><rect x="30" y="56" width="8" height="5" rx="2"/>
        <rect x="44" y="42" width="8" height="5" rx="2"/><rect x="58" y="52" width="8" height="5" rx="2"/>
        <rect x="72" y="46" width="8" height="5" rx="2"/>
      </g>
      <circle cx="84" cy="62" r="3" fill="${C.coral}"/>`,
    wolfchan: '',
    lightstick: `
      <path d="M50 20v54" stroke="${C.cream}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="50" cy="24" r="16" fill="${C.coralD}"/>
      <path d="M50 12l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="${C.goldL}"/>`,
    note: `
      <rect x="16" y="20" width="68" height="60" rx="5" fill="#FFF6E4"/>
      <path d="M16 26h68" stroke="${C.gold}" stroke-width="6"/>
      <g stroke="#C99A6E" stroke-width="3" stroke-linecap="round" opacity=".7">
        <line x1="26" y1="42" x2="74" y2="42"/><line x1="26" y1="52" x2="66" y2="52"/><line x1="26" y1="62" x2="70" y2="62"/>
      </g>`,
    clock: `
      <circle cx="50" cy="52" r="36" fill="${C.cream}" stroke="${C.coralD}" stroke-width="6"/>
      <g stroke="${C.ink}" stroke-width="4" stroke-linecap="round">
        <line x1="50" y1="52" x2="34" y2="36"/><line x1="50" y1="52" x2="72" y2="52"/>
      </g>
      <circle cx="50" cy="52" r="3.5" fill="${C.coralD}"/>
      <rect x="44" y="8" width="12" height="6" rx="3" fill="${C.ink}"/>`
  };

  function icon(id, attrs) {
    if (id === 'wolfchan') {
      return `<img src="assets/wolfchan.png" alt="" ${attrs || ''}>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true">${GLYPH[id] || ''}</svg>`;
  }

  /* ================= HELPERS ================= */
  function pct(x, y, w, h, baseH) {
    const H = baseH || 870;
    return {
      left: +(x / 10).toFixed(3),
      top: +(y / H * 100).toFixed(3),
      width: +(w / 10).toFixed(3),
      height: +(h / H * 100).toFixed(3)
    };
  }

  function woodFloor(id) {
    return `
      <rect y="640" width="1000" height="230" fill="url(#${id}_floor)"/>
      <rect y="640" width="1000" height="36" fill="#D4937F" opacity=".22"/>
      <g stroke="#4E211C" stroke-opacity=".26" stroke-width="2">
        <path d="M500 640 0 870M500 640 250 870M500 640 500 870M500 640 750 870M500 640 1000 870"/>
        <path d="M0 700h1000M0 762h1000M0 830h1000"/>
      </g>
      <g stroke="#FFD9C8" stroke-opacity=".12" stroke-width="1.5">
        <path d="M0 706h1000M0 768h1000M0 838h1000"/>
      </g>
      <rect y="640" width="1000" height="230" fill="url(#${id}_floorShade)"/>
      <rect y="852" width="1000" height="18" fill="#2E0F0F" opacity=".22"/>`;
  }

  function roomDefs(id) {
    return `<defs>
      <linearGradient id="${id}_wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#FFF0EB"/><stop offset=".5" stop-color="#FFE3DB"/><stop offset="1" stop-color="#FFD4C9"/>
      </linearGradient>
      <linearGradient id="${id}_floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#B06A5E"/><stop offset="1" stop-color="#6E3A33"/>
      </linearGradient>
      <linearGradient id="${id}_floorShade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3A1512" stop-opacity=".35"/><stop offset="1" stop-color="#3A1512" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${id}_beam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#FFFDF4" stop-opacity=".55"/><stop offset="1" stop-color="#FFFDF4" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${id}_coral" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#FF8F84"/><stop offset="1" stop-color="#D9403F"/>
      </linearGradient>
      <linearGradient id="${id}_glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#6B3430"/><stop offset=".5" stop-color="#3A1917"/><stop offset="1" stop-color="#25100F"/>
      </linearGradient>
      <radialGradient id="${id}_glow">
        <stop offset="0" stop-color="#FFE7B8" stop-opacity=".85"/><stop offset="1" stop-color="#FFE7B8" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}_wallLight" cx="50%" cy="0%" r="75%">
        <stop offset="0" stop-color="#FFF6E8" stop-opacity=".85"/><stop offset=".55" stop-color="#FFF0E6" stop-opacity=".3"/><stop offset="1" stop-color="#F4C6B9" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${id}_wallShade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3A1512" stop-opacity="0"/><stop offset=".78" stop-color="#3A1512" stop-opacity="0"/><stop offset="1" stop-color="#3A1512" stop-opacity=".22"/>
      </linearGradient>
      <pattern id="${id}_foam" width="56" height="56" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="56" height="56" fill="#F9C6BA"/>
        <path d="M0 0h56v56H0z" fill="none" stroke="#E9A187" stroke-width="2" opacity=".6"/>
        <circle cx="28" cy="28" r="9" fill="#EFB2A2" opacity=".55"/>
      </pattern>
      <pattern id="${id}_tile" width="80" height="80" patternUnits="userSpaceOnUse">
        <rect width="80" height="80" fill="#FFE9E2"/>
        <path d="M0 0h80M0 80h80" stroke="#F3C4B8" stroke-width="2"/>
      </pattern>
    </defs>`;
  }

  /* room shell: ceiling + wall + floor + beams */
  function shell(id, opt) {
    opt = opt || {};
    const wallFill = opt.pattern ? `url(#${id}_${opt.pattern})` : `url(#${id}_wall)`;
    return `
      <rect width="1000" height="870" fill="${wallFill}"/>
      ${opt.wallExtra || ''}
      <rect width="1000" height="648" fill="url(#${id}_wallLight)"/>
      <rect width="1000" height="648" fill="url(#${id}_wallShade)"/>
      <rect y="0" width="1000" height="48" fill="#4E2420"/>
      <rect y="48" width="1000" height="8" fill="#3A1917"/>
      <path d="M0 26h1000" stroke="#7A443C" stroke-width="4" opacity=".55"/>
      <g fill="#3A1917">
        <rect x="110" y="16" width="30" height="14" rx="4"/><rect x="430" y="16" width="30" height="14" rx="4"/><rect x="770" y="16" width="30" height="14" rx="4"/>
      </g>
      <g>
        <path d="M150 48v22M470 48v18M800 48v22" stroke="#2E1210" stroke-width="3"/>
        <path d="M118 70h64l-32 18z" fill="#FFD9A8" opacity=".9"/>
        <circle cx="150" cy="90" r="30" fill="url(#${id}_glow)"/>
        <path d="M438 66h64l-32 18z" fill="#FFD9A8" opacity=".85"/>
        <circle cx="470" cy="86" r="26" fill="url(#${id}_glow)"/>
        <path d="M768 70h64l-32 18z" fill="#FFD9A8" opacity=".9"/>
        <circle cx="800" cy="90" r="30" fill="url(#${id}_glow)"/>
      </g>
      <path d="M132 88 30 800h248L212 88z" fill="url(#${id}_beam)" opacity=".75"/>
      <path d="M788 88 990 800H744L692 88z" fill="url(#${id}_beam)" opacity=".6"/>
      <g fill="#FFE7C2" opacity=".5">
        <circle cx="238" cy="182" r="2.4"/><circle cx="286" cy="268" r="1.8"/><circle cx="352" cy="140" r="2"/>
        <circle cx="742" cy="220" r="2.2"/><circle cx="800" cy="320" r="1.6"/><circle cx="664" cy="176" r="1.9"/>
        <circle cx="126" cy="340" r="2"/><circle cx="880" cy="420" r="2.2"/>
      </g>
      ${woodFloor(id)}
      <rect y="630" width="1000" height="18" fill="#6B352E"/>
      <rect y="630" width="1000" height="5" fill="#B77667"/>
      <rect y="648" width="1000" height="8" fill="#2E0F0F" opacity=".28"/>`;
  }

  /* small props */
  function shadow(x, y, w, h, o) {
    return `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#2E0F0F" opacity="${o || .18}"/>`;
  }

  /* ================= CORRIDOR ================= */
  function doorArt(x, y, w, h, room, visited) {
    return `
    <g>
      <ellipse cx="${x + w / 2}" cy="${y + h + 8}" rx="${w / 2 + 6}" ry="10" fill="#2E0F0F" opacity=".18"/>
      <rect x="${x - 16}" y="${y - 16}" width="${w + 32}" height="${h + 34}" rx="10" fill="#F0D3C7"/>
      <rect x="${x - 16}" y="${y - 16}" width="${w + 32}" height="9" rx="4.5" fill="#FFF3EA"/>
      <rect x="${x - 9}" y="${y - 9}" width="${w + 18}" height="${h + 22}" rx="6" fill="#C98F7C"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#cor_door)"/>
      <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="3" fill="none" stroke="#4E211C" stroke-opacity=".55" stroke-width="2.5"/>
      <rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${Math.round(h * .17)}" rx="4" fill="#3A1212" opacity=".55"/>
      <rect x="${x + 18}" y="${y + 18}" width="${w - 36}" height="${Math.round(h * .17) - 8}" rx="3" fill="#FFE0AE" opacity="${visited ? .5 : .34}"/>
      <path d="M${x + w / 2} ${y + 18}v${Math.round(h * .17) - 8}" stroke="#7A302C" stroke-width="3" opacity=".7"/>
      <rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${Math.round(h * .17)}" rx="4" fill="none" stroke="#4E211C" stroke-opacity=".5" stroke-width="2"/>
      <rect x="${x + w / 2 - 28}" y="${y + Math.round(h * .33)}" width="56" height="30" rx="7" fill="#FFF6F2" opacity=".93"/>
      <text x="${x + w / 2}" y="${y + Math.round(h * .33) + 22}" text-anchor="middle" font-family="${F}"
        font-size="19" fill="#B62F2F" letter-spacing="1">${room.num}</text>
      <rect x="${x + 16}" y="${y + Math.round(h * .55)}" width="${w - 32}" height="${Math.round(h * .15)}" rx="4" fill="#7A302C"/>
      <rect x="${x + 16}" y="${y + Math.round(h * .55)}" width="${w - 32}" height="${Math.round(h * .15)}" rx="4" fill="none" stroke="#4E211C" stroke-opacity=".45" stroke-width="2"/>
      <rect x="${x + 16}" y="${y + Math.round(h * .75)}" width="${w - 32}" height="${Math.round(h * .15)}" rx="4" fill="#7A302C"/>
      <rect x="${x + 16}" y="${y + Math.round(h * .75)}" width="${w - 32}" height="${Math.round(h * .15)}" rx="4" fill="none" stroke="#4E211C" stroke-opacity=".45" stroke-width="2"/>
      <rect x="${x + 12}" y="${y + h - 24}" width="${w - 24}" height="16" rx="3" fill="#3A1212" opacity=".45"/>
      <g>
        <rect x="${x + w - 34}" y="${y + Math.round(h * .5)}" width="9" height="46" rx="4.5" fill="#F3B15E"/>
        <rect x="${x + w - 36}" y="${y + Math.round(h * .5) + 4}" width="13" height="8" rx="4" fill="#FFE0AE"/>
        <rect x="${x + w - 36}" y="${y + Math.round(h * .5) + 36}" width="13" height="8" rx="4" fill="#FFE0AE"/>
      </g>
      <rect x="${x + 4}" y="${y + h - 4}" width="${w - 8}" height="10" fill="#FFE0AE" opacity="${visited ? .55 : .35}"/>
      <ellipse cx="${x + w / 2}" cy="${y + h + 12}" rx="${w / 2 - 8}" ry="12" fill="#FFDFA0" opacity="${visited ? .33 : .16}"/>
      <g transform="translate(${x + w / 2},${y - 30})">
        <rect x="-5" y="-14" width="10" height="16" fill="#3A1917"/>
        <path d="M-18 2h36l-18 13z" fill="${visited ? '#FFD9A0' : '#7C4B46'}" opacity="${visited ? .95 : .6}"/>
        ${visited ? `<circle cy="16" r="26" fill="url(#cor_glow)"/>` : ''}
      </g>
      ${visited ? `<g transform="translate(${x + w - 26},${y + 26})">
        <circle r="15" fill="#FFE0AE" stroke="#FFF6E8" stroke-width="2"/>
        <path d="M-7 0 0 7 8-7" stroke="#8A5A16" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      </g>` : ''}
    </g>`;
  }

  function corridor(layout, st) {
    st = st || {};
    const visited = st.visited || {};
    const unlocked = !!st.unlocked;
    const progress = st.progress != null ? st.progress : 0;
    const H = 640;

    const defs = `<defs>
      <linearGradient id="cor_wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#FFEDE7"/><stop offset=".45" stop-color="#FFE1D8"/><stop offset="1" stop-color="#F7D0C4"/>
      </linearGradient>
      <linearGradient id="cor_floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#8E5045"/><stop offset="1" stop-color="#552520"/>
      </linearGradient>
      <linearGradient id="cor_door" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#B06054"/><stop offset=".4" stop-color="#94463E"/><stop offset="1" stop-color="#6E2C28"/>
      </linearGradient>
      <linearGradient id="cor_arch" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2A0D0D"/><stop offset="1" stop-color="#120404"/>
      </linearGradient>
      <radialGradient id="cor_glow">
        <stop offset="0" stop-color="#FFE3B0" stop-opacity=".9"/><stop offset="1" stop-color="#FFE3B0" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="cor_light" cx="50%" cy="0%" r="80%">
        <stop offset="0" stop-color="#FFF6E8" stop-opacity=".9"/><stop offset=".5" stop-color="#FFF0E4" stop-opacity=".3"/><stop offset="1" stop-color="#F2C4B6" stop-opacity="0"/>
      </radialGradient>
      <pattern id="cor_tile" width="90" height="90" patternUnits="userSpaceOnUse">
        <rect width="90" height="90" fill="none"/>
        <path d="M0 0h90M0 90h90" stroke="#C98A7C" stroke-width="2" opacity=".35"/>
      </pattern>
    </defs>`;

    const doorRects = [];
    const ROW1 = [24, 252, 480, 708];
    const ROW2 = [138, 366, 594];
    DATA.ROOMS.forEach((room, i) => {
      const row = i < 4 ? 0 : 1;
      doorRects.push({
        room,
        x: row === 0 ? ROW1[i] : ROW2[i - 4],
        y: row === 0 ? 100 : 268,
        w: 200, h: 148
      });
    });
    const doors = doorRects.map(d => Object.assign({}, d, pct(d.x, d.y, d.w, d.h, H)));

    const arch = { x: 300, y: 450, w: 400, h: 152 };

    const archArt = (() => {
      const { x, y, w, h } = arch;
      return `
      <g>
        <ellipse cx="${x + w / 2}" cy="${y + h + 6}" rx="${w / 2 + 8}" ry="12" fill="#2E0F0F" opacity=".28"/>
        <rect x="${x - 16}" y="${y - 16}" width="${w + 32}" height="${h + 26}" rx="16" fill="#6B352E"/>
        <rect x="${x - 9}" y="${y - 9}" width="${w + 18}" height="${h + 12}" rx="13" fill="#F3B15E"/>
        <rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 2}" rx="10" fill="#2A0D0D"/>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#cor_arch)"/>
        <g opacity="${unlocked ? 1 : .5}">
          <path d="M${x} ${y + 20}h${w}v${h - 20}H${x}z" fill="#6E1C1C"/>
          ${Array.from({ length: 9 }, (_, i) => `<path d="M${x + 22 + i * (w - 44) / 8} ${y + 22}v${h - 22}" stroke="#8E2A2A" stroke-width="9" opacity=".55"/>`).join('')}
        </g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="none" stroke="#F3B15E" stroke-width="5"/>
        <g fill="${unlocked ? '#FFE7B0' : '#8A5A16'}">
          ${Array.from({ length: 13 }, (_, i) => `<circle cx="${x + 20 + i * (w - 40) / 12}" cy="${y + 11}" r="4.2"/>`).join('')}
          ${Array.from({ length: 13 }, (_, i) => `<circle cx="${x + 20 + i * (w - 40) / 12}" cy="${y + h - 11}" r="4.2"/>`).join('')}
        </g>
        <rect x="${x + w / 2 - 80}" y="${y + 12}" width="160" height="32" rx="7" fill="rgba(20,5,5,.62)"/>
        <text x="${x + w / 2}" y="${y + 35}" text-anchor="middle" font-family="${F}"
          font-size="21" fill="#FFD9A0" letter-spacing="5" opacity="${unlocked ? 1 : .6}">STAGE</text>
        ${unlocked
          ? `<ellipse cx="${x + w / 2}" cy="${y + h * .6}" rx="${w * .32}" ry="${h * .3}" fill="url(#cor_glow)" opacity=".6"/>
             <text x="${x + w / 2}" y="${y + h - 24}" text-anchor="middle" font-family="${F}" font-size="13.5" fill="#FFE7B0" letter-spacing="2">무대 준비 완료 · 입장하기</text>`
          : `<g transform="translate(${x + w / 2},${y + h * .56})">
               <circle r="28" fill="rgba(20,5,5,.5)"/>
               <rect x="-14" y="-4" width="28" height="22" rx="5" fill="#C9902E"/>
               <path d="M-8-4v-8a8 8 0 0 1 16 0v8" fill="none" stroke="#C9902E" stroke-width="4.6"/>
               <circle cx="0" cy="8" r="3" fill="#5A3410"/>
             </g>
             <text x="${x + w / 2}" y="${y + h - 22}" text-anchor="middle" font-family="${F}" font-size="13" fill="#FFD9A0" opacity=".78">물건 ${progress} / 8 · 모두 모으면 열려요</text>`}
      </g>`;
    })();

    const svg = `<svg viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid meet" role="img" aria-label="백스테이지 복도">
      ${defs}
      <rect width="1000" height="640" fill="url(#cor_wall)"/>
      <rect width="1000" height="640" fill="url(#cor_tile)" opacity=".4"/>
      <rect width="1000" height="640" fill="url(#cor_light)"/>

      <rect y="0" width="1000" height="40" fill="#4E2420"/>
      <rect y="40" width="1000" height="6" fill="#3A1917"/>
      <g>
        ${[180, 500, 820].map(cx => `
          <path d="M${cx} 46v14" stroke="#2E1210" stroke-width="3"/>
          <path d="M${cx - 26} 60h52l-26 14z" fill="#FFD9A8" opacity=".9"/>
          <circle cx="${cx}" cy="80" r="30" fill="url(#cor_glow)"/>`).join('')}
      </g>
      <text x="500" y="86" text-anchor="middle" font-family="${F}" font-size="15" fill="#A9665A" letter-spacing="9" opacity=".65">B A C K S T A G E</text>

      ${doorRects.map(d => doorArt(d.x, d.y, d.w, d.h, d.room, !!visited[d.room.id])).join('')}

      <!-- vending machine -->
      <g transform="translate(828,296)">
        <rect x="0" y="0" width="146" height="196" rx="9" fill="#B9554A"/>
        <rect x="8" y="9" width="130" height="124" rx="5" fill="#5A2320"/>
        ${Array.from({ length: 8 }, (_, i) => `<rect x="${18 + (i % 4) * 29}" y="${20 + Math.floor(i / 4) * 46}" width="21" height="34" rx="4" fill="${['#FFD9A8','#FFE0AE','#FF8B7E','#FFF3F1'][i % 4]}" opacity=".85"/>`).join('')}
        <rect x="16" y="146" width="114" height="18" rx="5" fill="#3A1917"/>
        <circle cx="46" cy="178" r="8" fill="#F3B15E"/><circle cx="74" cy="178" r="8" fill="#FFE0AE"/>
        <text x="112" y="182" text-anchor="middle" font-family="${F}" font-size="9" fill="#FFE0AE" opacity=".8">DRINKS</text>
      </g>

      <!-- notice board -->
      <g transform="translate(320,420)">
        <rect x="0" y="0" width="360" height="58" rx="6" fill="#8C5A4C"/>
        <rect x="6" y="6" width="348" height="46" rx="3" fill="#F4D8B4"/>
        <text x="14" y="22" font-family="${F}" font-size="10.5" fill="#8A4A32" letter-spacing="1">BACKSTAGE NOTICE</text>
        <g stroke="#C99A6E" stroke-width="2" opacity=".8"><path d="M14 32h286M14 43h224"/></g>
        <g transform="translate(308,9) rotate(8)"><rect width="28" height="20" rx="2" fill="#FFE0AE"/></g>
      </g>

      <!-- floor -->
      <rect y="478" width="1000" height="162" fill="url(#cor_floor)"/>
      <rect y="472" width="1000" height="12" fill="#4A201C"/>
      <g stroke="#3A1512" stroke-opacity=".3" stroke-width="2">
        <path d="M500 478 0 640M500 478 250 640M500 478 500 640M500 478 750 640M500 478 1000 640"/>
        <path d="M0 526h1000M0 578h1000"/>
      </g>
      <rect y="478" width="1000" height="162" fill="#3A1512" opacity=".22"/>

      <!-- bench & plant -->
      <g>
        <ellipse cx="140" cy="606" rx="104" ry="10" fill="#2E0F0F" opacity=".2"/>
        <rect x="44" y="552" width="190" height="15" rx="6" fill="#8C5A4C"/>
        <rect x="52" y="536" width="174" height="20" rx="7" fill="#A96B58"/>
        <g stroke="#6B352E" stroke-width="7"><path d="M62 567v36M216 567v36"/></g>
      </g>
      <g transform="translate(904,516)">
        <path d="M-20 0h40l-6 56h-28z" fill="#B9745F"/>
        <path d="M0-44c-24 0-33 24-21 38 8 9 25 8 31-3 6 13 25 13 31 2 8-15-6-37-30-37z" fill="#7E9A72"/>
        <path d="M0-38v32" stroke="#5E7654" stroke-width="3"/>
      </g>

      ${archArt}
    </svg>`;
    return { svg, doors, arch: Object.assign({}, arch, pct(arch.x, arch.y, arch.w, arch.h, H)) };
  }

  /* ==== stage mini map (배치 안내) ==== */
  function stageMini() {
    const slots = DATA.SLOTS.map(s => `
      <g>
        <rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="10" fill="#fff" opacity=".1" stroke="#FFD9A0" stroke-dasharray="7 6" stroke-width="2"/>
        <text x="${s.x + s.w / 2}" y="${s.y + s.h / 2 + 6}" text-anchor="middle" font-family="${F}"
          font-size="20" fill="#FFE3C0">${DATA.ITEM_BY_ID[s.item].name}</text>
      </g>`).join('');
    return `<svg viewBox="0 0 1000 870" aria-label="무대 배치도">
      <rect width="1000" height="870" fill="#2E0F0F"/>
      <rect x="0" y="560" width="1000" height="310" fill="#4A1B1B"/>
      <path d="M0 560h1000" stroke="#F3B15E" stroke-width="3" opacity=".5"/>
      <text x="500" y="40" text-anchor="middle" font-family="${F}" font-size="22" fill="#FFD9A0" opacity=".7" letter-spacing="6">STAGE</text>
      ${slots}
    </svg>`;
  }

  /* =========================================================
     ROOM ART
     ========================================================= */
  function room(roomId, st) {
    const id = roomId;
    st = st || {};
    const opened = st.opened || {};
    const collected = st.collected || {};
    const open = (c) => !!opened[c];
    const got = (i) => !!collected[i];
    let inner = '';
    if (roomId === 'dressing') inner = roomDressing(id, open, got);
    else if (roomId === 'record') inner = roomRecord(id, open, got);
    else if (roomId === 'light') inner = roomLight(id, open, got);
    else if (roomId === 'props') inner = roomProps(id, open, got);
    else if (roomId === 'wardrobe') inner = roomWardrobe(id, open, got);
    else if (roomId === 'control') inner = roomControl(id, open, got);
    else if (roomId === 'practice') inner = roomPractice(id, open, got);

    const svg = `<svg viewBox="0 0 1000 870" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${DATA.ROOM_BY_ID[roomId].name} 안">${roomDefs(id)}${inner}</svg>`;
    const hotspots = (DATA.HOTSPOTS[roomId] || [])
      .filter(h => !h.requires || open(h.requires))
      .filter(h => !(h.item && got(h.item)))
      .map(h => Object.assign({}, h, pct(h.x, h.y, h.w, h.h, 870)));
    return { svg, hotspots };
  }

  /* ---------------- 01 대기실 ---------------- */
  function roomDressing(id, open, got) {
    const dr = open('drawer');
    const bulbs = [];
    for (let i = 0; i < 5; i++) { bulbs.push(`<circle cx="294" cy="${170 + i * 48}" r="6" fill="#FFE7B8"/>`); bulbs.push(`<circle cx="556" cy="${170 + i * 48}" r="6" fill="#FFE7B8"/>`); }
    for (let i = 0; i < 4; i++) { bulbs.push(`<circle cx="${332 + i * 58}" cy="152" r="6" fill="#FFE7B8"/>`); }
    return `
      ${shell(id)}
      <rect y="392" width="1000" height="240" fill="#F8CFC4" opacity=".5"/>
      <g stroke="#E7AE9F" stroke-width="2" opacity=".55">
        <path d="M0 392h1000"/><path d="M150 392v248M390 392v248M640 392v248M860 392v248"/>
      </g>
      <g opacity=".5">
        <path d="M470 392v248M520 392v248M700 392v248" stroke="#fff" stroke-width="3" opacity=".5"/>
      </g>
      <ellipse cx="500" cy="770" rx="322" ry="58" fill="#D9705F" opacity=".30"/>
      <ellipse cx="500" cy="770" rx="262" ry="44" fill="#F09A87" opacity=".28"/>
      <ellipse cx="500" cy="770" rx="262" ry="44" fill="none" stroke="#FFD9A0" stroke-width="3" opacity=".32"/>
      <ellipse cx="500" cy="770" rx="180" ry="28" fill="none" stroke="#FFD9A0" stroke-width="2" opacity=".22"/>

      <!-- 화장대 거울 -->
      <circle cx="425" cy="277" r="190" fill="url(#${id}_glow)" opacity=".45"/>
      <rect x="282" y="132" width="286" height="290" rx="28" fill="#7C4B42"/>
      <rect x="294" y="144" width="262" height="266" rx="22" fill="url(#${id}_glass)"/>
      <path d="M330 390 452 158" stroke="#fff" stroke-width="30" opacity=".07"/>
      <path d="M500 390 540 300" stroke="#fff" stroke-width="14" opacity=".06"/>
      <g filter="none">${bulbs.join('')}</g>
      <circle cx="425" cy="277" r="150" fill="url(#${id}_glow)" opacity=".3"/>
      <g transform="translate(438,318) rotate(-4)">
        <rect x="-42" y="-20" width="84" height="40" rx="9" fill="#FFF3F1" stroke="#E04848" stroke-width="2"/>
        <text x="0" y="7" text-anchor="middle" font-family="${F}" font-size="22" fill="#E04848" letter-spacing="1">1003</text>
      </g>

      <!-- 화장대 -->
      <rect x="240" y="400" width="352" height="20" rx="8" fill="#7C4B42"/>
      <rect x="240" y="418" width="352" height="8" fill="#5E332D"/>
      <rect x="256" y="426" width="320" height="208" rx="12" fill="#F3C3B5"/>
      <rect x="256" y="426" width="320" height="208" rx="12" fill="none" stroke="#D99B8C" stroke-width="2"/>
      ${dr ? `
        <rect x="238" y="440" width="356" height="74" rx="10" fill="#FFE0D5"/>
        <rect x="238" y="440" width="356" height="74" rx="10" fill="none" stroke="#D99B8C" stroke-width="2.5"/>
        <rect x="252" y="452" width="328" height="50" rx="7" fill="#C9836F" opacity=".55"/>
        <g transform="translate(300,460)">
          <rect width="210" height="58" rx="5" fill="#FFF8E8" stroke="#E8C89A" stroke-width="1.5"/>
          <g stroke="#C99A6E" stroke-width="2.4" stroke-linecap="round" opacity=".75">
            <line x1="14" y1="18" x2="196" y2="18"/><line x1="14" y1="30" x2="164" y2="30"/><line x1="14" y1="42" x2="186" y2="42"/>
          </g>
        </g>
        <rect x="262" y="514" width="306" height="52" rx="8" fill="#F6CFC2" stroke="#D99B8C" stroke-width="2"/>
        <rect x="262" y="570" width="306" height="58" rx="8" fill="#F6CFC2" stroke="#D99B8C" stroke-width="2"/>
      ` : `
        <rect x="262" y="438" width="306" height="52" rx="8" fill="#F6CFC2" stroke="#D99B8C" stroke-width="2"/>
        <rect x="262" y="496" width="306" height="52" rx="8" fill="#F6CFC2" stroke="#D99B8C" stroke-width="2"/>
        <rect x="262" y="554" width="306" height="60" rx="8" fill="#F6CFC2" stroke="#D99B8C" stroke-width="2"/>
      `}
      <g fill="#8C5A4C">
        <rect x="384" y="${dr ? '466' : '460'}" width="62" height="9" rx="4.5"/>
        <rect x="384" y="518" width="62" height="9" rx="4.5"/>
        <rect x="384" y="578" width="62" height="9" rx="4.5"/>
      </g>
      <!-- 화장대 위 소품 -->
      <g>
        <rect x="296" y="368" width="16" height="32" rx="5" fill="#E04848"/><rect x="299" y="362" width="10" height="8" rx="3" fill="#FFE0AE"/>
        <rect x="322" y="376" width="22" height="24" rx="5" fill="#F3B15E"/>
        <circle cx="540" cy="384" r="17" fill="#FFD9CC"/><circle cx="540" cy="384" r="9" fill="#FFF3F1"/>
        <rect x="562" y="366" width="10" height="34" rx="4" fill="#B62F2F"/>
      </g>
      <!-- 스툴 -->
      <ellipse cx="420" cy="742" rx="52" ry="13" fill="#2E0F0F" opacity=".22"/>
      <path d="M382 664c0-16 12-26 38-26s38 10 38 26v10h-76z" fill="#D9705F"/>
      <rect x="374" y="664" width="92" height="20" rx="10" fill="#F08D80"/>
      <rect x="382" y="628" width="76" height="18" rx="9" fill="#E9807A"/>
      <path d="M386 646v20M454 646v20" stroke="#8C5A4C" stroke-width="5"/>
      <g stroke="#8C5A4C" stroke-width="5" stroke-linecap="round"><path d="M392 684v56M448 684v56"/></g>

      <!-- 소파 -->
      <ellipse cx="770" cy="662" rx="160" ry="18" fill="#2E0F0F" opacity=".2"/>
      <rect x="620" y="412" width="300" height="132" rx="26" fill="#DE5A55"/>
      <rect x="632" y="424" width="134" height="104" rx="18" fill="#F27C72"/>
      <rect x="774" y="424" width="134" height="104" rx="18" fill="#EE6F66"/>
      <path d="M700 432v90M806 432v90" stroke="#CF4F4A" stroke-width="3" opacity=".45"/>
      <rect x="606" y="506" width="328" height="116" rx="22" fill="#FF9188"/>
      <rect x="618" y="536" width="140" height="80" rx="16" fill="#FFA096"/>
      <rect x="766" y="536" width="156" height="80" rx="16" fill="#F9857B"/>
      <path d="M694 540v72M760 540v72" stroke="#E06C63" stroke-width="3" opacity=".5"/>
      <rect x="594" y="500" width="44" height="120" rx="20" fill="#DE5A55"/>
      <rect x="900" y="500" width="44" height="120" rx="20" fill="#DE5A55"/>
      <g transform="translate(838,452) rotate(-8)">
        <rect x="-38" y="-34" width="76" height="68" rx="14" fill="#FFC9A8"/>
        <path d="M-38 0h76" stroke="#F3B15E" stroke-width="3" opacity=".5"/>
      </g>
      <g stroke="#7C4B42" stroke-width="7" stroke-linecap="round"><path d="M632 622v24M908 622v24"/></g>
      <ellipse cx="770" cy="652" rx="168" ry="14" fill="#2E0F0F" opacity=".16"/>
      <!-- 소파 밑 상자 -->
      <rect x="694" y="592" width="104" height="54" rx="7" fill="${open('sofabox') ? '#C98470' : '#B9745F'}"/>
      <rect x="694" y="592" width="104" height="14" rx="6" fill="#8C5A4C"/>
      <path d="M714 606v40M778 606v40" stroke="#7C4B42" stroke-width="3" opacity=".5"/>
      ${open('sofabox') ? `<rect x="712" y="600" width="68" height="10" rx="4" fill="#4A1919" opacity=".55"/>` : `<rect x="724" y="608" width="44" height="8" rx="4" fill="#F3B15E"/>`}

      <!-- 옷걸이 -->
      <ellipse cx="132" cy="652" rx="58" ry="12" fill="#2E0F0F" opacity=".2"/>
      <path d="M132 320v320" stroke="#7C4B42" stroke-width="8"/>
      <path d="M132 636h-46M132 636h46" stroke="#7C4B42" stroke-width="7" stroke-linecap="round"/>
      <circle cx="132" cy="312" r="10" fill="#7C4B42"/>
      <g>
        <path d="M132 336c-18 0-32 8-32 22l-18 42 16 8 20-22v146h28V386l20 22 16-8-18-42c0-14-14-22-32-22z" fill="#5E6A72"/>
        <path d="M132 336c-10 0-18 2-24 8l24 20 24-20c-6-6-14-8-24-8z" fill="#48535A"/>
        <path d="M132 364v176" stroke="#48535A" stroke-width="3" opacity=".55"/>
        <path d="M108 420h48" stroke="#48535A" stroke-width="2.5" opacity=".5"/>
        <path d="M104 468h56" stroke="#48535A" stroke-width="2.5" opacity=".3"/>
      </g>
      <g transform="translate(132,330)"><path d="M-12 0h24l-12 10z" fill="#A9665A"/></g>
      ${open('coatrack') ? `<path d="M150 336c14 6 18 20 12 34" stroke="#48535A" stroke-width="3" fill="none" opacity=".5"/>` : ''}
      <g transform="translate(112,470)"><rect x="-10" y="-10" width="20" height="8" rx="4" fill="#7C4B42"/><path d="M-10 0h20l-10 20z" fill="#7C4B42"/></g>

      <!-- 시계 -->
      <g transform="translate(585,100) scale(0.95)">${GLYPH.clock}</g>

      <!-- 포스터 -->
      <rect x="826" y="106" width="130" height="170" rx="6" fill="#7C4B42"/>
      <rect x="832" y="112" width="118" height="158" rx="3" fill="#FFEDE7"/>
      <rect x="832" y="112" width="118" height="52" fill="#E04848"/>
      <text x="891" y="146" text-anchor="middle" font-family="${F}" font-size="17" fill="#FFF3F1">BANG CHAN</text>
      <g transform="translate(866,176) scale(0.5)">${GLYPH.mic}</g>
      <text x="891" y="252" text-anchor="middle" font-family="${F}" font-size="13" fill="#B62F2F" letter-spacing="1">10.03</text>

      <!-- 화분 -->
      <g transform="translate(948,588)">
        <path d="M-22 0h44l-6 62h-32z" fill="#B9745F"/>
        <path d="M0-46c-26 0-34 26-22 40 8 10 26 8 32-4 6 14 26 14 32 2 8-16-6-38-30-38z" fill="#7E9A72"/>
        <path d="M0-40v34" stroke="#5E7654" stroke-width="3"/>
      </g>`;
  }

  /* ---------------- 02 녹음실 ---------------- */
  function roomRecord(id, open, got) {
    const cs = open('case');
    return `
      ${shell(id, { pattern: 'foam' })}
      <rect width="1000" height="640" fill="#FFEDE6" opacity=".34"/>
      <g stroke="#E2A08F" stroke-width="2" opacity=".35">
        <path d="M0 244h1000M0 452h1000"/>
      </g>
      <!-- 관제 창 -->
      <rect x="48" y="166" width="226" height="228" rx="10" fill="#6B352E"/>
      <rect x="58" y="176" width="206" height="208" rx="6" fill="#2A1412"/>
      <rect x="58" y="176" width="206" height="208" rx="6" fill="url(#${id}_glass)"/>
      <g opacity=".75">
        <rect x="70" y="196" width="182" height="10" rx="4" fill="#FFD9A8" opacity=".55"/>
        <path d="M120 300c0-20 14-32 32-32s32 12 32 32v56h-64z" fill="#120606" opacity=".55"/>
        <circle cx="152" cy="252" r="19" fill="#120606" opacity=".55"/>
        <rect x="196" y="286" width="46" height="40" rx="4" fill="#120606" opacity=".35"/>
      </g>
      <path d="M72 372 196 190" stroke="#fff" stroke-width="26" opacity=".05"/>
      <g stroke="#8C5A4C" stroke-width="4" opacity=".75"><path d="M58 258h206M58 322h206"/></g>
      <circle cx="106" cy="206" r="9" fill="#F3B15E" opacity=".45"/>

      <!-- 네온 사인 -->
      <g transform="translate(794,168)">
        <text text-anchor="middle" font-family="${F}" font-size="30" fill="#E04848" letter-spacing="3" opacity=".9">3RACHA</text>
        <text text-anchor="middle" font-family="${F}" font-size="30" fill="#FF6B6B" letter-spacing="3" opacity=".55" filter="blur(6px)">3RACHA</text>
        <text y="22" text-anchor="middle" font-family="${F}" font-size="11" fill="#FFD9CC" letter-spacing="4" opacity=".7">RECORDING</text>
      </g>

      <!-- 콘솔 데스크 -->
      <ellipse cx="490" cy="664" rx="270" ry="16" fill="#2E0F0F" opacity=".2"/>
      <rect x="224" y="466" width="532" height="22" rx="7" fill="#8C5A4C"/>
      <rect x="224" y="484" width="532" height="10" fill="#5A2C27"/>
      <rect x="250" y="494" width="480" height="126" rx="8" fill="#7C4B42"/>
      <rect x="264" y="508" width="452" height="46" rx="5" fill="#8C5A4C" opacity=".55"/>
      <g stroke="#5A2C27" stroke-width="2.5" opacity=".5">
        <path d="M264 560h452M264 590h452"/>
      </g>
      <g fill="#F3B15E" opacity=".75"><rect x="278" y="606" width="26" height="6" rx="3"/><rect x="620" y="606" width="26" height="6" rx="3"/></g>
      <g fill="#3A1917"><rect x="262" y="620" width="20" height="34" rx="4"/><rect x="698" y="620" width="20" height="34" rx="4"/></g>
      <!-- 콘솔 -->
      <rect x="244" y="410" width="316" height="58" rx="8" fill="#3A1917"/>
      <rect x="244" y="410" width="316" height="16" rx="8" fill="#4A241F"/>
      <g>
        ${Array.from({ length: 10 }, (_, i) => `<rect x="${258 + i * 30}" y="434" width="7" height="26" rx="3.5" fill="#1E0B0B"/><rect x="${258 + i * 30}" y="${444 + (i % 4) * 4}" width="7" height="9" rx="3" fill="${i % 3 === 0 ? '#F3B15E' : '#FF8B7E'}"/>`).join('')}
      </g>
      <g fill="#FF6B6B" opacity=".8">
        <circle cx="556" cy="424" r="4"/>
      </g>
      <!-- 모니터 -->
      <g>
        <rect x="562" y="372" width="86" height="66" rx="6" fill="#3A1917"/>
        <rect x="568" y="378" width="74" height="54" rx="4" fill="#6E4A44"/>
        <circle cx="605" cy="404" r="14" fill="#2E1210"/><circle cx="605" cy="404" r="6" fill="#8C5A4C"/>
        <rect x="662" y="392" width="66" height="46" rx="6" fill="#3A1917"/>
        <rect x="668" y="398" width="54" height="34" rx="4" fill="#6E4A44"/>
        <circle cx="695" cy="415" r="9" fill="#2E1210"/>
      </g>
      <!-- 헤드폰 -->
      <g transform="translate(150,462)">
        <path d="M6 40a36 36 0 0 1 72 0" fill="none" stroke="#3A1917" stroke-width="8"/>
        <rect x="0" y="34" width="18" height="30" rx="8" fill="#3A1917"/>
        <rect x="66" y="34" width="18" height="30" rx="8" fill="#3A1917"/>
      </g>
      <path d="M150 500h-6v22" stroke="#8C5A4C" stroke-width="4" fill="none"/>
      <!-- 커피 -->
      <g transform="translate(700,444)">
        <path d="M0 0h50l-6 44H6z" fill="#FFF3F1"/><path d="M2 8h46" stroke="#E04848" stroke-width="7"/>
        <path d="M50 12c14 0 14 20 0 20" stroke="#FFF3F1" stroke-width="5" fill="none"/>
      </g>
      <!-- 장비 캐비닛 + 케이스 -->
      <ellipse cx="876" cy="646" rx="92" ry="12" fill="#2E0F0F" opacity=".2"/>
      <rect x="788" y="460" width="176" height="180" rx="10" fill="#8C5A4C"/>
      <rect x="788" y="460" width="176" height="16" rx="8" fill="#5A2C27"/>
      <rect x="798" y="482" width="74" height="146" rx="5" fill="#7C4B42"/>
      <rect x="880" y="482" width="74" height="146" rx="5" fill="#7C4B42"/>
      <g fill="#F3B15E"><rect x="856" y="546" width="8" height="22" rx="4"/><rect x="888" y="546" width="8" height="22" rx="4"/></g>
      <g stroke="#5A2C27" stroke-width="2" opacity=".55"><path d="M798 560h74M880 560h74"/></g>
      ${cs ? `
        <rect x="792" y="356" width="168" height="66" rx="8" fill="#4A241F"/>
        <rect x="798" y="362" width="156" height="54" rx="5" fill="#2E1210"/>
        <rect x="792" y="416" width="168" height="66" rx="8" fill="#5A2C27"/>
        <rect x="800" y="422" width="152" height="54" rx="6" fill="#3A1917"/>
        <rect x="808" y="428" width="136" height="42" rx="5" fill="#FFD9CC" opacity=".25"/>
        <g transform="translate(848,476) rotate(-90) scale(0.9)">${GLYPH.mic}</g>
      ` : `
        <rect x="792" y="396" width="168" height="86" rx="9" fill="#4A241F"/>
        <rect x="800" y="404" width="152" height="70" rx="6" fill="#3A1917"/>
        <rect x="812" y="418" width="128" height="10" rx="5" fill="#7C4B42"/>
        <g fill="#F3B15E"><rect x="808" y="448" width="18" height="12" rx="3"/><rect x="932" y="448" width="18" height="12" rx="3"/></g>
      `}
      <!-- 마이크 붐 -->
      <ellipse cx="768" cy="656" rx="50" ry="12" fill="#2E0F0F" opacity=".24"/>
      <g stroke="#3A1917" stroke-linecap="round">
        <path d="M768 652V286" stroke-width="9"/>
        <path d="M768 286 536 306" stroke-width="8"/>
        <path d="M706 652 768 610l62 42" stroke-width="6" opacity=".9"/>
      </g>
      <circle cx="768" cy="286" r="9" fill="#5A2C27"/>
      <g transform="translate(536,306)">
        <path d="M0 0v20" stroke="#3A1917" stroke-width="6"/>
        <ellipse cx="0" cy="52" rx="30" ry="36" fill="none" stroke="#F3B15E" stroke-width="5" opacity=".9"/>
        <g transform="translate(-28,24)">
          <rect x="0" y="0" width="56" height="54" rx="12" fill="#4A1919"/>
          <g stroke="#FFE2DC" stroke-width="2.2" opacity=".45"><path d="M8 13h40M8 24h40M8 35h40"/></g>
          <path d="M28 54v10" stroke="#7C4B46" stroke-width="6"/>
        </g>
      </g>
      <!-- 팝필터 -->
      <g transform="translate(474,360)" opacity=".9">
        <ellipse cx="0" cy="0" rx="27" ry="31" fill="#2E1210" opacity=".38"/>
        <ellipse cx="0" cy="0" rx="24" ry="28" fill="none" stroke="#F3B15E" stroke-width="2.5" opacity=".45"/>
        <path d="M-24 30 -44 66" stroke="#3A1917" stroke-width="4"/>
      </g>
      <path d="M768 652c40 4 52 22 44 38" stroke="#3A1917" stroke-width="6" fill="none" opacity=".7"/>

      <!-- 의자 -->
      <ellipse cx="222" cy="792" rx="86" ry="15" fill="#2E0F0F" opacity=".22"/>
      <g>
        <rect x="176" y="700" width="92" height="24" rx="11" fill="#3A1917"/>
        <rect x="216" y="664" width="16" height="42" rx="6" fill="#4A241F"/>
        <rect x="170" y="618" width="24" height="86" rx="11" fill="#3A1917"/>
        <rect x="174" y="624" width="16" height="44" rx="7" fill="#5A2C27" opacity=".55"/>
        <path d="M196 724 222 760l26-36" stroke="#4A241F" stroke-width="8" fill="none" stroke-linecap="round"/>
        <path d="M196 760h52" stroke="#4A241F" stroke-width="9" stroke-linecap="round"/>
      </g>
      <!-- 케이블 -->
      <path d="M224 560c-30 20-30 60 4 70 46 14 60 46 30 74" stroke="#3A1917" stroke-width="5" fill="none" opacity=".5"/>`;
  }

  /* ---------------- 03 조명실 ---------------- */
  function roomLight(id, open, got) {
    const co = open('curtain'), cr = open('crate');
    return `
      ${shell(id)}
      <g opacity=".55">
        <rect x="0" y="120" width="1000" height="520" fill="url(#${id}_tile)" opacity=".35"/>
      </g>
      <!-- 젤 필터 -->
      <g transform="translate(104,286)">
        <rect width="164" height="110" rx="8" fill="#3A1917" opacity=".55"/>
        <g>
          <rect x="12" y="12" width="28" height="86" rx="4" fill="#FF6B6B"/>
          <rect x="46" y="12" width="28" height="86" rx="4" fill="#F3B15E"/>
          <rect x="80" y="12" width="28" height="86" rx="4" fill="#7E9A72"/>
          <rect x="114" y="12" width="28" height="86" rx="4" fill="#6C7FA0"/>
        </g>
        <text x="82" y="-8" text-anchor="middle" font-family="${F}" font-size="12" fill="#FFF3F1" opacity=".6">GEL / FILTER</text>
      </g>

      <!-- 디머 랙 -->
      <rect x="408" y="246" width="158" height="330" rx="10" fill="#3A1917"/>
      <rect x="408" y="246" width="158" height="18" rx="9" fill="#4A241F"/>
      <g>
        ${Array.from({ length: 16 }, (_, i) => `<rect x="${420 + (i % 4) * 34}" y="${280 + Math.floor(i / 4) * 52}" width="26" height="22" rx="4" fill="#2E1210"/><circle cx="${433 + (i % 4) * 34}" cy="${291 + Math.floor(i / 4) * 52}" r="4" fill="${i % 5 === 0 ? '#FF6B6B' : '#F3B15E'}" opacity="${i % 5 === 0 ? .9 : .45}"/>`).join('')}
      </g>
      <path d="M470 576c-4 24 10 40 34 42" stroke="#2E1210" stroke-width="6" fill="none" opacity=".8"/>

      <!-- 커튼 -->
      <rect x="646" y="86" width="324" height="14" rx="7" fill="#2E1210"/>
      ${co ? `
        <g>
          <rect x="862" y="96" width="106" height="570" rx="10" fill="#8E2A2A"/>
          ${Array.from({ length: 5 }, (_, i) => `<path d="M${872 + i * 20} 96v570" stroke="#5E1A1A" stroke-width="7" opacity=".55"/>`).join('')}
          <path d="M858 96h116v40H858z" fill="#A83A3A"/>
        </g>
        <!-- 스포트라이트 -->
        <g transform="translate(742,226)">
          <path d="M150 0v34" stroke="#2E1210" stroke-width="5"/>
          <rect x="96" y="-6" width="112" height="32" rx="8" fill="#3A1917" transform="translate(-40,0)"/>
          <rect x="60" y="30" width="34" height="58" rx="6" fill="#F3B15E"/>
          <path d="M62 34h30l22 42H40z" fill="#3A1917"/>
          <ellipse cx="77" cy="80" rx="34" ry="12" fill="#FFE0AE"/>
          <ellipse cx="77" cy="80" rx="20" ry="7" fill="#FFF8E4"/>
          <path d="M58 92 0 196h150L92 92z" fill="#FFE0AE" opacity=".18"/>
          <circle cx="77" cy="92" r="46" fill="url(#${id}_glow)" opacity=".7"/>
        </g>
      ` : `
        <g>
          <path d="M${"646"} 96h324v34H646z" fill="#A83A3A"/>
          <rect x="652" y="118" width="312" height="548" rx="8" fill="#A03030"/>
          ${Array.from({ length: 9 }, (_, i) => `<path d="M${668 + i * 36} 118v548" stroke="#6E1E1E" stroke-width="10" opacity=".55"/>`).join('')}
          <path d="M646 640h324v26H646z" fill="#5E1A1A" opacity=".6"/>
        </g>
      `}

      <!-- 조명 콘솔 -->
      <rect x="56" y="458" width="330" height="182" rx="10" fill="#3A1917"/>
      <rect x="56" y="458" width="330" height="20" rx="9" fill="#4A241F"/>
      <g>
        ${Array.from({ length: 12 }, (_, i) => `<rect x="${70 + i * 26}" y="${492}" width="9" height="74" rx="4" fill="#1E0B0B"/><rect x="${70 + i * 26}" y="${508 + (i % 5) * 7}" width="9" height="14" rx="4" fill="${i % 4 === 0 ? '#FF6B6B' : '#F3B15E'}"/>`).join('')}
      </g>
      <g>
        ${Array.from({ length: 6 }, (_, i) => `<circle cx="${104 + i * 46}" cy="596" r="9" fill="${['#FF6B6B', '#F3B15E', '#7E9A72'][i % 3]}" opacity=".8"/>`).join('')}
      </g>
      <rect x="70" y="616" width="300" height="12" rx="6" fill="#2E1210"/>

      <!-- 사다리 -->
      <g transform="translate(586,300)" opacity=".9">
        <path d="M8 0v330M52 0v330" stroke="#8C5A4C" stroke-width="7" stroke-linecap="round"/>
        ${Array.from({ length: 7 }, (_, i) => `<path d="M8 ${28 + i * 46}h44" stroke="#8C5A4C" stroke-width="6"/>`).join('')}
      </g>

      <!-- 나무 상자 -->
      <g>
        <ellipse cx="494" cy="768" rx="124" ry="16" fill="#2E0F0F" opacity=".22"/>
        <rect x="386" y="592" width="216" height="168" rx="6" fill="#8C5A4C"/>
        <g stroke="#6E4038" stroke-width="3" opacity=".6">
          <path d="M386 640h216M386 690h216M386 736h216"/><path d="M440 592v168M548 592v168"/>
        </g>
        <rect x="386" y="592" width="216" height="18" rx="5" fill="#A96B58"/>
        ${cr ? `
          <g transform="translate(386,588) rotate(-16 108 0)"><rect x="0" y="-16" width="216" height="18" rx="5" fill="#A96B58"/><rect x="0" y="-16" width="216" height="18" rx="5" fill="none" stroke="#6E4038" stroke-width="2"/></g>
          <rect x="392" y="612" width="204" height="140" rx="4" fill="#3A1917"/>
          <rect x="400" y="620" width="188" height="124" rx="4" fill="#4A241F"/>
          <g transform="translate(404,626) scale(1.76)">${GLYPH.moving}</g>
        ` : `
          <rect x="412" y="612" width="164" height="128" rx="4" fill="#7C4B42"/>
          <g stroke="#5A2C27" stroke-width="3" opacity=".5"><path d="M412 656h164"/></g>
          <rect x="480" y="624" width="28" height="10" rx="4" fill="#F3B15E" opacity=".7"/>
        `}
      </g>
      <!-- 바닥 케이블 -->
      <path d="M56 764c80-16 140 10 210-10M700 690c40 10 60 30 110 24" stroke="#2E1210" stroke-width="5" fill="none" opacity=".4"/>`;
  }

  /* ---------------- 04 소품 보관실 ---------------- */
  function roomProps(id, open, got) {
    const tr = open('trunk');
    return `
      ${shell(id)}
      <rect y="120" width="1000" height="520" fill="#F6C6B9" opacity=".28"/>
      <g opacity=".5" stroke="#E0A696" stroke-width="2"><path d="M0 300h1000M0 470h1000"/></g>
      <!-- 선반 -->
      <rect x="50" y="136" width="20" height="524" fill="#6B352E"/>
      <rect x="404" y="136" width="20" height="524" fill="#6B352E"/>
      <g fill="#8C5A4C">
        <rect x="44" y="252" width="388" height="16" rx="4"/>
        <rect x="44" y="426" width="388" height="16" rx="4"/>
        <rect x="44" y="590" width="388" height="16" rx="4"/>
        <rect x="44" y="136" width="388" height="14" rx="4"/>
      </g>
      <!-- 울프찬 인형 -->
      <ellipse cx="206" cy="256" rx="66" ry="9" fill="#2E0F0F" opacity=".22"/>
      <image href="assets/wolfchan.png" x="140" y="146" width="132" height="112" preserveAspectRatio="xMidYMid meet"/>
      <!-- 박스들 -->
      <g>
        <rect x="250" y="440" width="112" height="120" rx="6" fill="#D99B7C"/>
        <rect x="250" y="440" width="112" height="16" fill="#B9745F"/>
        <path d="M306 440v-18" stroke="#8C5A4C" stroke-width="4"/>
        <rect x="336" y="478" width="78" height="82" rx="6" fill="#C98470"/>
        <g stroke="#8C5A4C" stroke-width="3" opacity=".5"><path d="M250 486h112M336 512h78"/></g>
        <rect x="120" y="440" width="104" height="120" rx="6" fill="#E5AE8F"/>
        <g stroke="#B9745F" stroke-width="3" opacity=".5"><path d="M120 486h104"/></g>
      </g>
      <!-- 깃털 보아 -->
      <g transform="translate(66,300)" opacity=".95">
        ${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${20 + i * 14}" cy="${40 + (i % 3) * 12}" rx="20" ry="26" fill="#FFB3B0"/>`).join('')}
        <path d="M10 70c30 20 90 20 140 0" stroke="#E04848" stroke-width="3" fill="none" opacity=".4"/>
      </g>
      <!-- 나침봉 -->
      <g transform="translate(62,596) rotate(10)">
        <path d="M58 0v86" stroke="#FFF3F1" stroke-width="12" stroke-linecap="round"/>
        <circle cx="58" cy="-4" r="30" fill="#E04848"/>
        <path d="M58-26l6 16 18 1-14 11 5 18-15-9-15 9 5-18-14-11 18-1z" fill="#FFE0AE"/>
      </g>

      <!-- 큰 트렁크 -->
      <g>
        <ellipse cx="638" cy="780" rx="168" ry="18" fill="#2E0F0F" opacity=".24"/>
        <rect x="492" y="600" width="292" height="162" rx="8" fill="#7C4B42"/>
        <rect x="492" y="600" width="292" height="18" rx="7" fill="#5A2C27"/>
        <g stroke="#5A2C27" stroke-width="4" opacity=".45"><path d="M590 618v144M690 618v144"/></g>
        <g fill="#F3B15E"><rect x="540" y="676" width="26" height="20" rx="4"/><rect x="712" y="676" width="26" height="20" rx="4"/></g>
        ${tr ? `
          <g transform="translate(492,600) rotate(-20 146 0)">
            <rect x="0" y="-46" width="292" height="48" rx="8" fill="#8C5A4C"/>
            <rect x="8" y="-40" width="276" height="36" rx="5" fill="#A96B58"/>
          </g>
          <rect x="500" y="602" width="276" height="140" rx="4" fill="#3A1917"/>
          <rect x="508" y="610" width="260" height="124" rx="4" fill="#4A241F"/>
          <!-- 배너 -->
          <g transform="translate(520,566)">
            <rect x="0" y="0" width="240" height="8" rx="4" fill="#F3B15E"/>
            <path d="M6 8h228v96c-38 14-76 14-114 0-38-14-76-14-114 0z" fill="#E04848"/>
            <text x="120" y="56" text-anchor="middle" font-family="${F}" font-size="34" fill="#FFF3F1" letter-spacing="2">1003</text>
            <text x="120" y="80" text-anchor="middle" font-family="${F}" font-size="14" fill="#FFE0AE" letter-spacing="4">CHAN'S STAGE</text>
          </g>
        ` : `
          <rect x="506" y="624" width="264" height="120" rx="5" fill="#6B352E" opacity=".5"/>
          <text x="638" y="690" text-anchor="middle" font-family="${F}" font-size="20" fill="#F3D0B0" opacity=".55">PROPS</text>
        `}
      </g>

      <!-- 등신대 -->
      <g transform="translate(826,236)">
        <ellipse cx="74" cy="404" rx="80" ry="14" fill="#2E0F0F" opacity=".22"/>
        <path d="M74 26c-26 0-44 18-44 44 0 22 12 36 26 42l-2 26h40l-2-26c14-6 26-20 26-42 0-26-18-44-44-44z" fill="#FFDEC8"/>
        <path d="M74 26c-26 0-44 18-44 44 0 8 2 16 5 22 10-16 30-24 39-24s29 8 39 24c3-6 5-14 5-22 0-26-18-44-44-44z" fill="#3A1917"/>
        <g fill="#3A1917"><ellipse cx="60" cy="76" rx="4" ry="5"/><ellipse cx="88" cy="76" rx="4" ry="5"/></g>
        <path d="M64 96q10 9 20 0" stroke="#B62F2F" stroke-width="4" fill="none" stroke-linecap="round"/>
        <ellipse cx="50" cy="88" rx="8" ry="5" fill="#FF9A88" opacity=".5"/><ellipse cx="98" cy="88" rx="8" ry="5" fill="#FF9A88" opacity=".5"/>
        <path d="M40 138h68l14 190H26z" fill="#4A1919"/>
        <path d="M54 138h40l10 190H44z" fill="#E04848" opacity=".5"/>
        <text x="74" y="250" text-anchor="middle" font-family="${F}" font-size="30" fill="#FFF3F1" opacity=".9">CHAN</text>
        <text x="74" y="286" text-anchor="middle" font-family="${F}" font-size="16" fill="#FFD9A0" opacity=".7" letter-spacing="2">10.03</text>
        <rect x="20" y="392" width="108" height="10" rx="4" fill="#8C5A4C"/>
      </g>
    `;
  }

  /* ---------------- 05 의상실 ---------------- */
  function roomWardrobe(id, open, got) {
    const cl = open('clothes'), ty = open('tray');
    const garments = [
      { x: 128, c: '#E4706A', w: 74 }, { x: 196, c: '#F0BE8A', w: 68 }, { x: 260, c: '#C98470', w: 76 },
      { x: 330, c: '#B98C82', w: 70 }, { x: 396, c: '#8E6A66', w: 74 }, { x: 466, c: '#D98C84', w: 70 }
    ];
    const clothesArt = garments.map((g, i) => {
      const x = cl ? 428 + i * 22 : g.x;
      const w = g.w, cx = x + w / 2;
      const top = 282, len = 176 + (i % 3) * 14;
      return `<g>
        <path d="M${cx} 258v${top - 258}" stroke="#8C5A4C" stroke-width="3"/>
        <path d="M${cx - 9} 252  ${cx} 242  ${cx + 9} 252" fill="none" stroke="#8C5A4C" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M${cx - 15} ${top}h30l-15 18z" fill="#3A1917" opacity=".2"/>
        <rect x="${x + 8}" y="${top}" width="${w - 16}" height="${len}" rx="9" fill="${g.c}"/>
        <path d="M${x + 10} ${top + 4}q-16 8 -18 30l16 7q3-18 10-24z" fill="${g.c}"/>
        <path d="M${x + w - 10} ${top + 4}q16 8 18 30l-16 7q-3-18 -10-24z" fill="${g.c}"/>
        <path d="M${x + 10} ${top + 40}q-6 60 -6 120" stroke="#000" stroke-width="3" opacity=".1" fill="none"/>
        <path d="M${x + w - 10} ${top + 40}q6 60 6 120" stroke="#000" stroke-width="3" opacity=".1" fill="none"/>
        <path d="M${x + 8} ${top + len - 12}h${w - 16}" stroke="#000" stroke-width="3" opacity=".12"/>
        <g fill="#F3B15E"><circle cx="${cx}" cy="${top + 50}" r="2.6"/><circle cx="${cx}" cy="${top + 76}" r="2.6"/></g>
      </g>`;
    }).join('');

    return `
      ${shell(id)}
      <rect y="120" width="1000" height="520" fill="url(#${id}_tile)" opacity=".35"/>
      <g opacity=".5" stroke="#E0A696" stroke-width="2"><path d="M0 380h1000"/></g>

      <!-- 옷걸이 랙 -->
      <ellipse cx="340" cy="700" rx="260" ry="20" fill="#2E0F0F" opacity=".16"/>
      <path d="M112 240h464" stroke="#8C5A4C" stroke-width="10" stroke-linecap="round"/>
      <path d="M122 240v400M566 240v400" stroke="#7C4B42" stroke-width="9"/>
      <path d="M90 640h64M534 640h64" stroke="#7C4B42" stroke-width="8" stroke-linecap="round"/>
      ${clothesArt}
      ${cl ? `
        <g transform="translate(268,262)">
          <path d="M56 0 76 10l10-10 12 6 30 24-6 16-14-6-18 24v250H18V64L6 44l24-24 12-6 10 10z" fill="#E04848" transform="scale(.9)"/>
          <path d="M56 0 76 10l10-10 12 6 30 24-6 16-14-6-18 24v250H18V64L6 44l24-24 12-6 10 10z" fill="none" stroke="#B62F2F" stroke-width="3" transform="scale(.9)"/>
          <g fill="#F3B15E"><circle cx="52" cy="120" r="5"/><circle cx="52" cy="150" r="5"/><circle cx="52" cy="180" r="5"/></g>
          <path d="M56 0v-22" stroke="#8C5A4C" stroke-width="4"/>
          <path d="M47-22 56-34l9 12" fill="none" stroke="#8C5A4C" stroke-width="4"/>
        </g>
      ` : ''}
      <!-- 전신 거울 -->
      <!-- 빈 옷걸이 -->
      <g stroke="#8C5A4C" stroke-width="4" fill="none" opacity=".9">
        <path d="M620 250v14M610 276l10-12 10 12M604 276h32" />
        <path d="M620 320v14M610 346l10-12 10 12M604 346h32" />
        <path d="M620 390v14M610 416l10-12 10 12M604 416h32" />
      </g>

      <!-- 신발 선반 -->
      <g>
        <rect x="612" y="146" width="320" height="220" rx="8" fill="#8C5A4C"/>
        <rect x="612" y="146" width="320" height="16" rx="7" fill="#5A2C27"/>
        <g fill="#7C4B42"><rect x="612" y="232" width="320" height="12"/><rect x="612" y="314" width="320" height="12"/></g>
        <g>
          <!-- 신발 상자 -->
          <rect x="628" y="186" width="84" height="46" rx="4" fill="#FFE3D8"/><rect x="628" y="186" width="84" height="9" fill="#E04848"/>
          <rect x="728" y="192" width="72" height="40" rx="4" fill="#FFE0AE"/><path d="M728 200h72" stroke="#D9A855" stroke-width="2.5"/>
          <rect x="816" y="180" width="96" height="52" rx="4" fill="#D99B7C"/><rect x="816" y="180" width="96" height="9" fill="#B9745F"/>
          <text x="864" y="216" text-anchor="middle" font-family="${F}" font-size="10" fill="#7C4B42" opacity=".7">SHOES</text>
          <!-- 신발 -->
          <g fill="#3A1917"><path d="M636 244h44q10 0 14 8h-58z"/><path d="M700 244h40q10 0 12 8h-52z"/></g>
          <g fill="#4A241F"><path d="M790 244h48q10 0 12 8h-60z"/></g>
          <g fill="#C98470"><path d="M836 244h40q10 0 12 8h-52z"/></g>
          <!-- 부츠 -->
          <g fill="#6B352E"><rect x="632" y="326" width="26" height="44" rx="5"/><rect x="632" y="360" width="40" height="14" rx="5"/></g>
          <g fill="#7C4B42"><rect x="674" y="332" width="24" height="38" rx="5"/><rect x="674" y="360" width="36" height="14" rx="5"/></g>
          <g fill="#B9745F"><rect x="790" y="336" width="96" height="40" rx="4"/><path d="M790 346h96" stroke="#8C5A4C" stroke-width="2"/></g>
        </g>
      </g>

      <!-- 재봉 테이블 -->
      <g>
        <ellipse cx="786" cy="676" rx="154" ry="16" fill="#2E0F0F" opacity=".2"/>
        <rect x="630" y="466" width="312" height="22" rx="7" fill="#8C5A4C"/>
        <rect x="630" y="486" width="312" height="14" fill="#63332C"/>
        <g fill="#7C4B42"><rect x="646" y="500" width="22" height="170" rx="6"/><rect x="904" y="500" width="22" height="170" rx="6"/></g>
        <rect x="668" y="510" width="236" height="46" rx="5" fill="#8C5A4C" opacity=".45"/>
        <g stroke="#63332C" stroke-width="2.5" opacity=".5"><path d="M668 570h236M668 610h236"/></g>
        <!-- 재봉틀 -->
        <g transform="translate(660,396)">
          <rect width="110" height="70" rx="9" fill="#E4706A"/>
          <rect x="8" y="8" width="42" height="14" rx="7" fill="#FFF3F1" opacity=".75"/>
          <path d="M78 18c16 0 16 34 0 34" stroke="#B62F2F" stroke-width="7" fill="none"/>
          <path d="M78 52v22" stroke="#3A1917" stroke-width="4"/>
          <path d="M78 74l-6 10h12z" fill="#3A1917"/>
          <rect x="48" y="70" width="26" height="6" rx="3" fill="#B62F2F" opacity=".8"/>
          <circle cx="22" cy="44" r="9" fill="#FFF3F1" opacity=".35"/>
        </g>
        <!-- 액세서리 트레이 -->
        <g>
          <rect x="686" y="432" width="128" height="56" rx="8" fill="#B9745F"/>
          <rect x="692" y="438" width="116" height="44" rx="5" fill="${ty ? '#FFD9CC' : '#8C5A4C'}"/>
          ${ty
? `<g transform="translate(712,446) scale(0.5)">${GLYPH.iem}</g>`
            : `<rect x="712" y="452" width="72" height="8" rx="4" fill="#6B352E"/>`}
        </g>
      </g>`;
  }

  /* ---------------- 06 컨트롤룸 ---------------- */
  function roomControl(id, open, got) {
    const fc = open('flightcase');
    return `
      ${shell(id)}
      <rect y="120" width="1000" height="520" fill="#F3C9BC" opacity=".22"/>
      <!-- 벽면 스크린룸 -->
      <g transform="translate(150,176)">
        <rect width="96" height="96" rx="10" fill="#4A241F"/>
        <circle cx="48" cy="48" r="36" fill="#FFF3F1"/>
        <g stroke="#E04848" stroke-width="4" stroke-linecap="round"><path d="M48 48 34 32M48 48h22"/></g>
        <circle cx="48" cy="48" r="4" fill="#E04848"/>
      </g>
      <!-- 3RACHA 메모 -->
      <g transform="translate(726,196)">
        <rect x="0" y="0" width="148" height="128" rx="4" fill="#FFF6E4" transform="rotate(-2)"/>
        <rect x="64" y="-6" width="26" height="14" rx="3" fill="#F3B15E"/>
        <text x="16" y="34" font-family="${F}" font-size="17" fill="#B62F2F">3RACHA</text>
        <g stroke="#C99A6E" stroke-width="3" stroke-linecap="round" opacity=".8">
          <path d="M16 52h112M16 66h94M16 80h104M16 94h72"/>
        </g>
        <text x="16" y="116" font-family="${F}" font-size="11" fill="#8C5A4C">- 무대는 결국 사람이다 -</text>
      </g>

      <!-- 모니터 3대 -->
      <g>
        <rect x="152" y="320" width="208" height="132" rx="9" fill="#3A1917"/>
        <rect x="160" y="328" width="192" height="116" rx="5" fill="#241110"/>
        <g stroke="#FF8B7E" stroke-width="2" opacity=".5"><path d="M172 420c24-18 42 8 64-10s40 6 66-14"/></g>
        <text x="256" y="356" text-anchor="middle" font-family="${F}" font-size="10" fill="#FFD9A0" opacity=".7">STAGE CAM 1</text>
        <rect x="384" y="320" width="208" height="132" rx="9" fill="#3A1917"/>
        <rect x="392" y="328" width="192" height="116" rx="5" fill="#241110"/>
        <g fill="#FF6B6B" opacity=".7">
          ${Array.from({ length: 14 }, (_, i) => `<rect x="${404 + i * 13}" y="${414 - (i % 5) * 12}" width="7" height="${18 + (i % 5) * 12}" rx="2"/>`).join('')}
        </g>
        <text x="488" y="356" text-anchor="middle" font-family="${F}" font-size="10" fill="#FFD9A0" opacity=".7">AUDIO</text>
        <g fill="#2E1210"><rect x="236" y="452" width="40" height="54" rx="4"/><rect x="196" y="500" width="120" height="10" rx="4"/>
        <rect x="468" y="452" width="40" height="54" rx="4"/><rect x="428" y="500" width="120" height="10" rx="4"/>
        <rect x="676" y="452" width="40" height="54" rx="4"/><rect x="636" y="500" width="120" height="10" rx="4"/></g>
        <rect x="616" y="320" width="152" height="132" rx="9" fill="#3A1917"/>
        <rect x="624" y="328" width="136" height="116" rx="5" fill="#241110"/>
        <text x="692" y="356" text-anchor="middle" font-family="${F}" font-size="10" fill="#FFD9A0" opacity=".7">CUE</text>
        <g stroke="#FFD9A0" stroke-width="2" opacity=".4"><path d="M636 380h112M636 396h86M636 412h100"/></g>
      </g>

      <!-- 데스크 -->
      <rect x="96" y="512" width="812" height="26" rx="9" fill="#8C5A4C"/>
      <rect x="96" y="538" width="812" height="14" fill="#6B352E"/>
      <rect x="112" y="552" width="20" height="128" fill="#5A2C27"/>
      <rect x="872" y="552" width="20" height="128" fill="#5A2C27"/>
      <!-- 진행표 -->
      <g transform="translate(636,498)">
        <rect width="168" height="96" rx="4" fill="#FFF8E8" transform="rotate(2)"/>
        <text x="12" y="22" font-family="${F}" font-size="11" fill="#B62F2F">RUN DOWN</text>
        <g stroke="#C99A6E" stroke-width="2.4" opacity=".8"><path d="M12 34h140M12 48h120M12 62h132M12 76h104"/></g>
      </g>
      <!-- 서류 -->
      <g transform="translate(470,512)" opacity=".95">
        <rect width="96" height="72" rx="3" fill="#FFF8E8" transform="rotate(-3)"/>
        <rect x="6" y="6" width="84" height="60" rx="2" fill="#FFEEDC" transform="rotate(2)"/>
        <g stroke="#D9B48A" stroke-width="2"><path d="M12 24h64M12 38h52M12 52h58"/></g>
      </g>
      <!-- 커피 -->
      <g transform="translate(848,452)">
        <path d="M0 0h50l-6 60H6z" fill="#FFF3F1"/>
        <path d="M2 12h46" stroke="#E04848" stroke-width="8"/>
        <path d="M50 20c18 0 18 26 0 26" stroke="#FFF3F1" stroke-width="6" fill="none"/>
        <ellipse cx="24" cy="2" rx="22" ry="5" fill="#6B352E" opacity=".7"/>
        <path d="M30-14c6-8-6-14 0-20M40-18c6-8-6-14 0-20" stroke="#fff" stroke-width="3" fill="none" opacity=".35"/>
      </g>

      <!-- 플라이트 케이스 -->
      <g>
        <ellipse cx="408" cy="804" rx="120" ry="14" fill="#2E0F0F" opacity=".2"/>
        <rect x="292" y="700" width="232" height="98" rx="7" fill="#3A1917"/>
        <rect x="292" y="700" width="232" height="14" rx="6" fill="#241110"/>
        <g fill="#F3B15E"><rect x="306" y="740" width="18" height="14" rx="3"/><rect x="492" y="740" width="18" height="14" rx="3"/></g>
        ${fc ? `
          <g transform="translate(292,700) rotate(-18 116 0)">
            <rect x="0" y="-40" width="232" height="42" rx="7" fill="#4A241F"/>
            <rect x="8" y="-34" width="216" height="32" rx="4" fill="#2E1210"/>
          </g>
          <rect x="300" y="702" width="216" height="88" rx="4" fill="#241110"/>
          <g transform="translate(312,672) scale(1.92)">${GLYPH.mixer}</g>
        ` : `
          <rect x="306" y="726" width="204" height="58" rx="4" fill="#241110"/>
          <text x="408" y="762" text-anchor="middle" font-family="${F}" font-size="16" fill="#FFD9A0" opacity=".45">SOUND</text>
        `}
      </g>
      <!-- 케이블 -->
      <path d="M96 800c60-24 120 8 180-6" stroke="#2E1210" stroke-width="4" fill="none" opacity=".35"/>`;
  }


  /* ---------------- 07 연습실 ---------------- */
  function roomPractice(id, open, got) {
    return `
      ${shell(id)}
      <rect y="120" width="1000" height="520" fill="#F7C9BC" opacity=".18"/>
      <!-- 거울 벽 -->
      <g>
        <rect x="46" y="140" width="326" height="444" rx="10" fill="#7C4B42"/>
        <rect x="56" y="150" width="306" height="424" rx="7" fill="url(#${id}_glass)"/>
        <path d="M120 520 300 190" stroke="#fff" stroke-width="40" opacity=".05"/>
        <path d="M250 560 330 420" stroke="#fff" stroke-width="16" opacity=".05"/>
        <g stroke="#C98A7C" stroke-width="2" opacity=".25">
          <path d="M56 292h306M56 432h306M209 150v424"/>
        </g>
        <g transform="translate(150,300) rotate(-4)">
          <rect width="76" height="64" rx="2" fill="#FFE9A8"/>
          <text x="38" y="26" text-anchor="middle" font-family="${F}" font-size="11" fill="#8A5A16">10.03</text>
          <text x="38" y="44" text-anchor="middle" font-family="${F}" font-size="10" fill="#B06A3A">다 같이 웃자</text>
        </g>
        <g transform="translate(272,360) rotate(6)">
          <rect width="62" height="54" rx="2" fill="#FFD9CC"/>
          <text x="31" y="22" text-anchor="middle" font-family="${F}" font-size="10" fill="#9A4A32">FINAL</text>
          <text x="31" y="38" text-anchor="middle" font-family="${F}" font-size="9" fill="#B06A3A">CHECK</text>
        </g>
        <!-- 바 -->
        <rect x="160" y="330" width="8" height="244" fill="#6B352E" opacity=".6"/>
      </g>

      <!-- 화이트보드 -->
      <g transform="translate(700,148)">
        <rect x="0" y="0" width="246" height="160" rx="8" fill="#8C5A4C"/>
        <rect x="8" y="8" width="230" height="132" rx="4" fill="#FFFDF6"/>
        <text x="18" y="30" font-family="${F}" font-size="12" fill="#B62F2F" letter-spacing="1">REHEARSAL 10.03</text>
        <g stroke="#C9A98E" stroke-width="2.4" opacity=".9">
          <path d="M18 46h196M18 62h160M18 78h182M18 94h140M18 110h168"/>
        </g>
        <g transform="translate(176,104) rotate(-6)">
          <rect width="46" height="28" rx="2" fill="#FFE9A8"/>
          <text x="23" y="19" text-anchor="middle" font-family="${F}" font-size="11" fill="#B06A3A">+10s</text>
        </g>
        <rect x="70" y="146" width="106" height="10" rx="4" fill="#6B352E"/>
      </g>

      <!-- 무드등 -->
      <g transform="translate(432,92)">
        <rect x="0" y="0" width="128" height="14" rx="6" fill="#3A1917"/>
        <path d="M18 14v12M110 14v12" stroke="#3A1917" stroke-width="3"/>
        <path d="M24 26h80l-14 34H38z" fill="#FFD9A8" opacity=".95"/>
        <circle cx="64" cy="60" r="34" fill="url(#${id}_glow)" opacity=".55"/>
      </g>

      <!-- 피아노 -->
      <g>
        <ellipse cx="540" cy="650" rx="180" ry="14" fill="#2E0F0F" opacity=".2"/>
        <rect x="378" y="420" width="322" height="66" rx="7" fill="#3A1917"/>
        <rect x="378" y="420" width="322" height="12" rx="6" fill="#4A241F"/>
        <g fill="#FFF8E8">
          ${Array.from({ length: 14 }, (_, i) => `<rect x="${392 + i * 21}" y="440" width="18" height="34" rx="2"/>`).join('')}
        </g>
        <g fill="#241110">
          ${Array.from({ length: 9 }, (_, i) => `<rect x="${404 + i * 21}" y="440" width="9" height="21" rx="1.5"/>`).join('')}
        </g>
        <rect x="390" y="486" width="298" height="20" rx="4" fill="#2E1210"/>
        <g fill="#5A2C27"><rect x="404" y="506" width="18" height="140" rx="4"/><rect x="656" y="506" width="18" height="140" rx="4"/></g>
        <rect x="404" y="560" width="270" height="10" rx="4" fill="#2E1210" opacity=".7"/>
        <!-- 악보 -->
        <g transform="translate(420,344) rotate(-2)">
          <rect width="186" height="66" rx="3" fill="#FFF8E8" stroke="#E8C89A"/>
          <g stroke="#C99A6E" stroke-width="2" opacity=".85">
            <path d="M12 18h160M12 28h160M12 38h150M12 48h160"/>
          </g>
          <text x="94" y="60" text-anchor="middle" font-family="${F}" font-size="9" fill="#A9665A">for STAY</text>
        </g>
      </g>

      <!-- 기타 -->
      <g transform="translate(640,468)">
        <ellipse cx="34" cy="206" rx="42" ry="8" fill="#2E0F0F" opacity=".2"/>
        <path d="M34 0v34" stroke="#6B352E" stroke-width="9"/>
        <rect x="27" y="30" width="14" height="60" rx="4" fill="#5A2C27"/>
        <ellipse cx="34" cy="140" rx="34" ry="52" fill="#C98470"/>
        <circle cx="34" cy="128" r="12" fill="#3A1917"/>
        <path d="M34 86v96" stroke="#4A241F" stroke-width="2"/>
      </g>

      <!-- 스피커 -->
      <g>
        <ellipse cx="826" cy="648" rx="86" ry="12" fill="#2E0F0F" opacity=".2"/>
        <rect x="752" y="462" width="148" height="186" rx="8" fill="#3A1917"/>
        <circle cx="826" cy="512" r="30" fill="#241110"/><circle cx="826" cy="512" r="13" fill="#4A241F"/>
        <circle cx="826" cy="586" r="40" fill="#241110"/><circle cx="826" cy="586" r="17" fill="#4A241F"/>
        <rect x="770" y="624" width="112" height="8" rx="4" fill="#F3B15E" opacity=".5"/>
      </g>
      <!-- 정수기 -->
      <g transform="translate(918,464)">
        <rect x="0" y="0" width="70" height="184" rx="8" fill="#FFF3F1"/>
        <rect x="6" y="8" width="58" height="54" rx="6" fill="#7CC2C9" opacity=".55"/>
        <rect x="22" y="74" width="26" height="10" rx="4" fill="#4A241F"/>
        <circle cx="26" cy="122" r="8" fill="#E04848"/><circle cx="46" cy="122" r="8" fill="#6C7FA0"/>
        <rect x="12" y="150" width="46" height="10" rx="4" fill="#E5D3CA"/>
      </g>

      <!-- 벤치 -->
      <g>
        <ellipse cx="186" cy="784" rx="132" ry="12" fill="#2E0F0F" opacity=".18"/>
        <rect x="60" y="680" width="252" height="20" rx="8" fill="#8C5A4C"/>
        <rect x="68" y="660" width="236" height="24" rx="9" fill="#A96B58"/>
        <g stroke="#6B352E" stroke-width="8"><path d="M84 700v70M288 700v70"/></g>
        <g transform="translate(118,642) rotate(-6)"><rect width="54" height="16" rx="5" fill="#E04848" opacity=".85"/></g>
      </g>
      <path d="M660 690c40 10 60 26 74 44" stroke="#2E1210" stroke-width="4" fill="none" opacity=".35"/>`;
  }

  /* =========================================================
     STAGE
     ========================================================= */
  function stage(st) {
    st = st || {};
    const placed = st.placed || {};
    const lit = !!st.lit;

    const emptySlot = (s) => `
      <g>
        <rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="14" fill="#FFE7C2" fill-opacity="${lit ? .05 : .07}"
          stroke="#FFD9A0" stroke-opacity="${lit ? .6 : .5}" stroke-width="2.5" stroke-dasharray="10 9"/>
        <ellipse cx="${s.x + s.w / 2}" cy="${s.y + s.h / 2}" rx="${s.w * .45}" ry="${s.h * .4}" fill="url(#st_glow)" opacity=".28"/>
        <g opacity=".34" transform="translate(${s.x + s.w / 2 - 34},${s.y + s.h / 2 - 34}) scale(0.68)">${DATA.ITEM_BY_ID[s.item].icon === 'wolfchan' ? `<image href="assets/wolfchan.png" x="0" y="0" width="100" height="100"/>` : (GLYPH[DATA.ITEM_BY_ID[s.item].icon] || '')}</g>
      </g>`;

    const art = {
      banner: `<g>
        <rect x="336" y="96" width="328" height="10" rx="5" fill="#F3B15E"/>
        <circle cx="340" cy="101" r="7" fill="#FFE0AE"/><circle cx="660" cy="101" r="7" fill="#FFE0AE"/>
        <path d="M344 106h312v130c-52 18-104 18-156 0-52-18-104-18-156 0z" fill="#E04848"/>
        <path d="M344 106h312v18H344z" fill="#fff" opacity=".16"/>
        <text x="500" y="165" text-anchor="middle" font-family="${F}" font-size="50" fill="#FFF3F1" letter-spacing="4">1003</text>
        <text x="500" y="196" text-anchor="middle" font-family="${F}" font-size="18" fill="#FFE0AE" letter-spacing="7">CHAN'S STAGE</text>
      </g>`,
      spot: `<g>
        <path d="M146 34v56" stroke="#1A0707" stroke-width="7"/>
        <rect x="104" y="88" width="84" height="22" rx="5" fill="#2A0C0C"/>
        <path d="M110 110h72l-12 74h-48z" fill="#3A1917"/>
        <ellipse cx="146" cy="186" rx="32" ry="11" fill="#F3B15E"/>
        <ellipse cx="146" cy="186" rx="19" ry="6" fill="#FFF8E4"/>
        <path d="M116 196 34 780h224L176 196z" fill="url(#st_beam)" opacity="${lit ? .5 : .18}"/>
        <circle cx="146" cy="192" r="54" fill="url(#st_glow)" opacity="${lit ? .9 : .35}"/>
      </g>`,
      moving: `<g>
        <rect x="800" y="286" width="108" height="14" rx="6" fill="#1A0707"/>
        <path d="M816 286v-40M892 286v-40" stroke="#2A0C0C" stroke-width="7"/>
        <circle cx="816" cy="232" r="20" fill="#2A0C0C"/><circle cx="892" cy="232" r="20" fill="#2A0C0C"/>
        <circle cx="816" cy="232" r="9" fill="#F3B15E"/><circle cx="892" cy="232" r="9" fill="#F3B15E"/>
        <path d="M806 250 740 780h122L826 250z" fill="url(#st_beam)" opacity="${lit ? .32 : .1}"/>
        <path d="M902 250 866 780h132L922 250z" fill="url(#st_beam)" opacity="${lit ? .28 : .09}"/>
      </g>`,
      wolfchan: `<g>
        <rect x="404" y="418" width="192" height="46" rx="8" fill="#3A1917"/>
        <rect x="404" y="418" width="192" height="10" rx="5" fill="#4A241F"/>
        <path d="M430 464h140" stroke="#5A2C27" stroke-width="4" opacity=".6"/>
        <ellipse cx="500" cy="420" rx="62" ry="8" fill="#000" opacity=".3"/>
        <image href="assets/wolfchan.png" x="436" y="312" width="128" height="110" preserveAspectRatio="xMidYMid meet"/>
      </g>`,
      costume: `<g>
        <path d="M118 402v196M240 402v196" stroke="#8C5A4C" stroke-width="7"/>
        <path d="M108 402h142" stroke="#F3B15E" stroke-width="8" stroke-linecap="round"/>
        <g transform="translate(120,414)">
          <path d="M56 6 74 14l8-8 10 5 26 20-5 14-12-5-16 20v228H17V65L5 45l22-20 10-5 8 8z" fill="#E04848"/>
          <path d="M56 6 74 14l8-8 10 5 26 20-5 14-12-5-16 20v228H17V65L5 45l22-20 10-5 8 8z" fill="none" stroke="#B62F2F" stroke-width="3"/>
          <g fill="#F3B15E"><circle cx="50" cy="110" r="5"/><circle cx="50" cy="140" r="5"/><circle cx="50" cy="170" r="5"/></g>
        </g>
      </g>`,
      mixer: `<g>
        <rect x="734" y="512" width="184" height="18" rx="6" fill="#8C5A4C"/>
        <path d="M748 530v88M904 530v88" stroke="#6B352E" stroke-width="7"/>
        <g transform="translate(742,456) scale(1.72)">${GLYPH.mixer}</g>
      </g>`,
      mic: `<g>
        <ellipse cx="500" cy="716" rx="70" ry="12" fill="#000" opacity=".35"/>
        <path d="M500 700V470" stroke="#2A0C0C" stroke-width="9" stroke-linecap="round"/>
        <path d="M462 704 500 664l38 40" stroke="#2A0C0C" stroke-width="8" fill="none" stroke-linecap="round"/>
        <path d="M476 486h48" stroke="#2A0C0C" stroke-width="8" stroke-linecap="round"/>
        <g transform="translate(462,390)" >${GLYPH.mic}</g>
      </g>`,
      iem: `<g>
        <path d="M618 804 634 730h136l14 74z" fill="#3A1917"/>
        <path d="M640 742h124" stroke="#4A241F" stroke-width="6"/>
        <g transform="translate(660,738) scale(0.62)">${GLYPH.iem}</g>
      </g>`
    };

    const slots = DATA.SLOTS.map(s => {
      if (placed[s.id]) return art[s.id] || '';
      return emptySlot(s);
    }).join('');

    return `<svg viewBox="0 0 1000 870" preserveAspectRatio="xMidYMid meet" role="img" aria-label="공연장 무대">
      <defs>
        <linearGradient id="st_bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#1E0A0A"/><stop offset=".55" stop-color="#4A1717"/><stop offset="1" stop-color="#2A0D0D"/>
        </linearGradient>
        <linearGradient id="st_floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#5E2323"/><stop offset="1" stop-color="#2A0D0D"/>
        </linearGradient>
        <linearGradient id="st_beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FFF0C8" stop-opacity=".9"/><stop offset=".55" stop-color="#FFD9A0" stop-opacity=".28"/><stop offset="1" stop-color="#FFD9A0" stop-opacity="0"/>
        </linearGradient>
        <radialGradient id="st_glow"><stop offset="0" stop-color="#FFE9B8" stop-opacity=".9"/><stop offset="1" stop-color="#FFE9B8" stop-opacity="0"/></radialGradient>
        <linearGradient id="st_curtain" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#6E1C1C"/><stop offset=".5" stop-color="#A43030"/><stop offset="1" stop-color="#5E1717"/>
        </linearGradient>
      </defs>
      <rect width="1000" height="870" fill="url(#st_bg)"/>
      <rect y="0" width="1000" height="560" fill="#3E1414"/>
      <rect y="0" width="1000" height="560" fill="url(#st_curtain)" opacity=".55"/>
      <g stroke="#4A1717" stroke-width="8" opacity=".7">
        <path d="M80 0v560M240 0v560M400 0v560M560 0v560M720 0v560M880 0v560"/>
      </g>
      <rect y="0" width="1000" height="70" fill="#170707"/>
      <rect y="64" width="1000" height="12" fill="#2A0C0C"/>
      <g stroke="#2A0C0C" stroke-width="4" opacity=".9">
        <path d="M0 30h1000"/>
        <path d="M0 44h1000"/>
        <path d="M40 30v26M120 30v26M200 30v26M280 30v26M360 30v26M440 30v26M520 30v26M600 30v26M680 30v26M760 30v26M840 30v26M920 30v26"/>
      </g>
      <rect y="560" width="1000" height="310" fill="url(#st_floor)"/>
      <path d="M0 560h1000" stroke="#F3B15E" stroke-width="4" opacity=".55"/>
      <path d="M0 566h1000" stroke="#FFE0AE" stroke-width="10" opacity=".12"/>
      <g stroke="#7C2A2A" stroke-opacity=".35" stroke-width="2">
        <path d="M500 560 0 870M500 560 250 870M500 560 500 870M500 560 750 870M500 560 1000 870"/>
        <path d="M0 640h1000M0 740h1000M0 830h1000"/>
      </g>
      <ellipse cx="500" cy="700" rx="210" ry="46" fill="#F3B15E" opacity="${lit ? .14 : .05}"/>
      <ellipse cx="500" cy="700" rx="150" ry="30" fill="none" stroke="#FFD9A0" stroke-width="2" opacity=".25" stroke-dasharray="10 12"/>
      <!-- side curtains -->
      <path d="M0 40h90v520H0z" fill="#7E2020"/>
      <path d="M0 40h90v520H0z" fill="url(#st_curtain)" opacity=".7"/>
      <path d="M910 40h90v560H910z" fill="#7E2020"/>
      <path d="M910 40h90v560H910z" fill="url(#st_curtain)" opacity=".7"/>
      <g stroke="#5E1717" stroke-width="6" opacity=".6"><path d="M22 40v520M52 40v520M938 40v540M966 40v540"/></g>
      ${lit ? `<circle cx="500" cy="300" r="300" fill="url(#st_glow)" opacity=".18"/>` : ''}
      ${slots}
    </svg>`;
  }

  return { icon, corridor, stageMini, shell, roomDefs, room, stage, C, F, pct, shadow };
})();
