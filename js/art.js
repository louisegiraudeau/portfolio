/* Éléments graphiques générés en SVG : pochettes du parcours, stickers de transition,
   parachute, ballons, nuages, polaroïds. */
(() => {
  const INK = '#1b1530';
  const CREAM = '#fff4ea';
  const S = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

  /* ---------- Polaroïd (HTML) ---------- */
  function polaroid(key, caption = '', { thumb = false, cls = '' } = {}) {
    const p = typeof key === 'object' ? { thumb: key.src, ...key } : FF.photos[key] || { src: key, thumb: key, alt: '' };
    return `<figure class="polaroid ${cls}${p.wide ? ' polaroid--wide' : ''}">
      <img src="${thumb ? p.thumb : p.src}" alt="${p.alt}" draggable="false" loading="lazy"/>
      ${caption ? `<figcaption>${caption}</figcaption>` : ''}
    </figure>`;
  }

  /* ---------- Motifs de fond des pochettes ---------- */
  function motif(kind, color) {
    let g = '';
    if (kind === 'rays') {
      for (let i = 0; i < 18; i++) g += `<path d="M200 200 L${200 + Math.cos(i / 18 * 6.283) * 420} ${200 + Math.sin(i / 18 * 6.283) * 420} L${200 + Math.cos((i + .5) / 18 * 6.283) * 420} ${200 + Math.sin((i + .5) / 18 * 6.283) * 420}z"/>`;
      return `<g fill="${color}" opacity=".16">${g}</g>`;
    }
    if (kind === 'dots') {
      for (let y = 20; y < 400; y += 40) for (let x = (y / 40) % 2 ? 40 : 20; x < 400; x += 40) g += `<circle cx="${x}" cy="${y}" r="6"/>`;
      return `<g fill="${color}" opacity=".22">${g}</g>`;
    }
    if (kind === 'waves') {
      for (let y = 30; y < 420; y += 46) g += `<path d="M-20 ${y} q35 -22 70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0"/>`;
      return `<g fill="none" stroke="${color}" stroke-width="6" opacity=".22">${g}</g>`;
    }
    // étoiles
    const star = (x, y, r) => `<path d="M${x} ${y - r} L${x + r * .28} ${y - r * .28} L${x + r} ${y} L${x + r * .28} ${y + r * .28} L${x} ${y + r} L${x - r * .28} ${y + r * .28} L${x - r} ${y} L${x - r * .28} ${y - r * .28}z"/>`;
    [[50, 60, 22], [330, 40, 14], [360, 150, 26], [40, 300, 16], [300, 350, 20], [150, 30, 10], [200, 380, 12]].forEach(([x, y, r]) => (g += star(x, y, r)));
    return `<g fill="${color}" opacity=".5">${g}</g>`;
  }

  // coupe un titre en deux lignes équilibrées
  function split(title) {
    if (title.length <= 9) return [title];
    const h = title.indexOf('-');
    if (h > 0) return [title.slice(0, h + 1), title.slice(h + 1)];
    const sp = [...title.matchAll(/ /g)].map((m) => m.index);
    const mid = sp.sort((a, b) => Math.abs(a - title.length / 2) - Math.abs(b - title.length / 2))[0];
    return mid ? [title.slice(0, mid), title.slice(mid + 1)] : [title];
  }

  /* ---------- Pochette d'un bloc du parcours ---------- */
  function cover(ch, i) {
    const c = ch.cover;
    const lines = split(ch.title);
    // taille calée sur la ligne la plus longue pour rester dans le disque
    const fs = Math.min(64, 236 / (Math.max(...lines.map((l) => l.length)) * 0.6));
    const yearSize = ch.year.length > 6 ? 54 : 78;
    return `<svg class="cover-svg" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
      <rect width="400" height="400" fill="${c.bg}"/>
      ${motif(c.motif, c.ink === CREAM ? CREAM : '#fff')}
      <circle cx="220" cy="236" r="140" fill="${c.disc}" stroke="${INK}" stroke-width="5"/>
      <text x="26" y="${yearSize + 14}" font-family="Libre Franklin, sans-serif" font-weight="900" font-size="${yearSize}" letter-spacing="-3" fill="${c.ink}">${ch.year.replace(' – ', '–')}</text>
      <text text-anchor="middle" font-family="Libre Franklin, sans-serif" font-weight="900" font-style="italic" font-size="${fs}" letter-spacing="-1.5" fill="${INK}" transform="rotate(-6 220 236)">
        ${lines.map((l, k) => `<tspan x="220" y="${236 + (k - (lines.length - 1) / 2) * fs * 1.02 + fs * 0.35}">${l}</tspan>`).join('')}
      </text>
      <g transform="translate(316 362)">
        <rect x="-62" y="-17" width="124" height="34" rx="17" fill="${INK}" stroke="${c.ink === CREAM ? CREAM : INK}" stroke-width="2"/>
        <text x="0" y="5" text-anchor="middle" font-family="Libre Franklin, sans-serif" font-weight="800" font-size="13" fill="${CREAM}" letter-spacing="1">CHAPITRE ${String(i + 1).padStart(2, '0')}</text>
      </g>
    </svg>`;
  }

  /* ---------- Stickers (transition entre pages) ---------- */
  const stickerFilter = `<filter id="stk" x="-20%" y="-20%" width="140%" height="140%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/>
      <feFlood flood-color="${CREAM}"/><feComposite in2="d" operator="in" result="o"/>
      <feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#000" flood-opacity=".25"/>
      <feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

  function sticker(i) {
    // le portrait reste réservé à l'accueil et à la partie « facettes », la photo du parachute au parachute
    const keys = Object.keys(FF.photos).filter((k) => k !== 'portrait' && k !== 'parachute');
    const f = (inner) => `<g filter="url(#stk)">${inner}</g>`;
    const word = (txt, fill, size = 86, style = '') => f(`<text x="0" y="30" text-anchor="middle" font-family="Libre Franklin" font-weight="900" ${style} font-size="${size}" fill="${fill}" letter-spacing="-4">${txt}</text>`);
    const pill = (txt, bg, size = 60) => f(`<rect x="-140" y="-58" width="280" height="116" rx="58" fill="${bg}" stroke="${INK}" stroke-width="5"/><text x="0" y="${size * 0.32}" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="${size}" fill="${INK}">${txt}</text>`);
    const photo = (k, rot = 0) => f(`<g transform="rotate(${rot})"><rect x="-110" y="-130" width="220" height="250" fill="#fff" stroke="${INK}" stroke-width="4"/><image href="${FF.photos[k].thumb}" x="-96" y="-116" width="192" height="192" preserveAspectRatio="xMidYMid slice"/></g>`);
    const kinds = [
      () => photo(keys[(i >> 1) % keys.length], -6),
      () => word('LOUISE', INK, 92, 'font-style="italic"'),
      () => pill('hello !', '#f49ac9', 64),
      () => f(`<path d="M0 -110 L30 -30 L110 -20 L46 30 L66 110 L0 66 L-66 110 L-46 30 L-110 -20 L-30 -30z" fill="#ffd23f" stroke="${INK}" stroke-width="5"/>`),
      () => photo(keys[((i >> 1) + 2) % keys.length], 5),
      () => word('GO!', '#ff7a1c', 110),
      () => f(`<path d="M0 100 C-150 0 -90 -110 0 -40 C90 -110 150 0 0 100z" fill="#e8232d" stroke="${INK}" stroke-width="5"/>`),
      () => pill('en route !', '#ffd23f', 58),
      () => f(`<circle r="62" fill="#ff7a1c" stroke="${INK}" stroke-width="5"/>${Array.from({ length: 10 }, (_, k) => `<rect x="-7" y="-112" width="14" height="34" rx="7" fill="#ffd23f" stroke="${INK}" stroke-width="4" transform="rotate(${k * 36})"/>`).join('')}`),
      () => word('CURIEUSE', '#7d7cf5', 64),
      () => f(`<path d="M-120 40 Q-150 -20 -90 -30 Q-80 -90 -10 -70 Q30 -110 80 -60 Q150 -60 130 10 Q150 60 90 60 L-100 60 Q-130 60 -120 40z" fill="#fff4ea" stroke="${INK}" stroke-width="5"/>`),
      () => pill('Angers ♥', '#3fae68', 58),
      () => f(`<path d="M-120 10 L120 -40 L40 30 L20 90 L-10 40 L-120 10z M40 30 L-10 40" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`),
      () => word('COM’', '#f08bc6', 104, 'font-style="italic"'),
      () => f(`<path d="M20 -120 L-60 10 L0 10 L-30 120 L70 -20 L10 -20 L40 -120z" fill="#ffd23f" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`),
      () => f(`${Array.from({ length: 6 }, (_, k) => `<ellipse cx="0" cy="-58" rx="38" ry="56" fill="#f49ac9" stroke="${INK}" stroke-width="5" transform="rotate(${k * 60})"/>`).join('')}<circle r="34" fill="#ffd23f" stroke="${INK}" stroke-width="5"/>`),
      () => pill('bonjour !', '#7d7cf5', 60),
      () => f(`<circle r="100" fill="#ffd23f" stroke="${INK}" stroke-width="5"/><circle cx="-34" cy="-24" r="11" fill="${INK}"/><circle cx="34" cy="-24" r="11" fill="${INK}"/><path d="M-52 22 Q0 80 52 22" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`),
    ];
    const k = kinds[i % kinds.length]();
    return `<svg viewBox="-170 -150 340 300" overflow="visible"><defs>${stickerFilter}</defs>${k}</svg>`;
  }

  /* ---------- Parachute avec une photo accrochée ---------- */
  function parachute(photoKey = 'parachute') {
    const p = FF.photos[photoKey];
    return `<svg viewBox="-260 -330 520 640" overflow="visible">
      <g ${S} fill="none" stroke-width="3"><path d="M-200 -120 L-80 40 M-140 -110 L-50 40 M200 -120 L80 40 M140 -110 L50 40"/></g>
      <path d="M-230 -110 C-210 -300 210 -300 230 -110 Q0 -170 -230 -110z" fill="#ff7a00" ${S}/>
      <path d="M-150 -230 C-80 -300 80 -300 150 -230 Q0 -200 -150 -230z" fill="#f6a3c8" ${S}/>
      <path d="M-70 -270 q35 -30 70 0 q35 -30 70 0 q-20 40 -70 40 q-50 0 -70 -40z" fill="#7d7cf5" ${S}/>
      <path d="M-230 -110 Q0 -170 230 -110 Q160 -70 0 -60 Q-160 -70 -230 -110z" fill="${INK}" ${S}/>
      <defs><clipPath id="paraClip"><rect x="-82" y="52" width="164" height="190"/></clipPath></defs>
      <g transform="rotate(-4)">
        <rect x="-98" y="36" width="196" height="222" fill="#fff" ${S} stroke-width="4"/>
        <image href="${p.src}" x="-82" y="52" width="164" height="190" preserveAspectRatio="xMidYMin slice" clip-path="url(#paraClip)"/>
      </g>
    </svg>`;
  }

  /* ---------- Papillon (partie « deux facettes ») ---------- */
  function butterfly(color) {
    const wing = `<path d="M0 -4 C-20 -60 -78 -56 -66 -14 C-60 8 -30 6 0 0z" fill="${color}" ${S} stroke-width="4"/>
      <path d="M0 4 C-14 40 -56 52 -54 22 C-52 8 -26 4 0 2z" fill="${color}" ${S} stroke-width="4"/>
      <circle cx="-40" cy="-24" r="8" fill="#fff" opacity=".55"/>`;
    return `<svg class="skyobj" viewBox="-80 -80 160 160" overflow="visible">
      <g class="bfly">
        <g class="bfly__wing bfly__wing--l">${wing}</g>
        <g class="bfly__wing bfly__wing--r" transform="scale(-1 1)">${wing}</g>
        <path d="M-2 -30 q-10 -22 -22 -26 M2 -30 q10 -22 22 -26" fill="none" ${S} stroke-width="3"/>
        <ellipse rx="7" ry="32" fill="${INK}"/>
      </g>
    </svg>`;
  }

  function cloud(fill = '#fff1e6') {
    return `<svg class="cloud" viewBox="0 0 400 140" preserveAspectRatio="none"><path d="M20 120 Q-10 70 60 60 Q70 10 140 24 Q190 -6 240 30 Q300 10 330 50 Q400 50 384 100 Q392 130 340 128 L40 130 Q10 130 20 120z" fill="${fill}"/></svg>`;
  }

  FF.art = { INK, CREAM, polaroid, cover, sticker, parachute, butterfly, cloud };
})();
