/* Accueil : fond violet, photos qui flottent (parallaxe, glisser-déposer),
   prénom en grand (dans la nav), deux boutons et nuage rose "gelée" en bas. */
(() => {
  FF.pages = FF.pages || {};
  const A = FF.art;
  const INK = A.INK;

  // contour du nuage rose : M, puis une suite de courbes Q (contrôle + point) et deux segments droits
  const CLOUD_D = 'M0 120 Q70 30 170 80 Q240 0 340 60 Q420 -10 500 80 Q560 150 640 170 L760 170 Q840 150 900 80 Q980 -10 1060 60 Q1160 0 1230 80 Q1330 30 1400 120 L1400 260 L0 260 Z';

  /* Nuage "gelée" : chaque point du contour est un ressort que la souris pousse en bougeant.
     Le chemin SVG est recalculé à chaque image. */
  function jellyCloud(path) {
    const svg = path.ownerSVGElement;
    const tokens = CLOUD_D.match(/[A-Z]|-?[\d.]+/g);
    const cmds = []; // { c: 'M'|'Q'|'L'|'Z', pts: [ point, ... ] }
    const pts = [];
    for (let i = 0; i < tokens.length;) {
      const c = tokens[i++];
      const n = c === 'Q' ? 2 : c === 'Z' ? 0 : 1;
      const cmd = { c, pts: [] };
      for (let k = 0; k < n; k++) {
        const x = +tokens[i++], y = +tokens[i++];
        // le bas (y = 260) reste fixe, seul le bord supérieur bouge
        const pt = { bx: x, by: y, ox: 0, oy: 0, vx: 0, vy: 0, fixed: y >= 260 };
        cmd.pts.push(pt); pts.push(pt);
      }
      cmds.push(cmd);
    }
    let mx = -1e4, my = -1e4, pmx = null, pmy = null, energy = 0, raf = 0, alive = true;
    const onMove = (e) => {
      const r = svg.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width * 1400;
      my = (e.clientY - r.top) / r.height * 260;
      if (pmx === null) { pmx = mx; pmy = my; }
      const dx = mx - pmx, dy = my - pmy;
      pmx = mx; pmy = my;
      // impulsion : les points proches du curseur sont entraînés dans la direction du mouvement
      for (const p of pts) {
        if (p.fixed) continue;
        const d = Math.hypot((p.bx + p.ox - mx) / 1.0, (p.by + p.oy - my) * 2.2);
        const f = Math.exp(-(d * d) / (2 * 170 * 170));
        if (f < 0.01) continue;
        p.vx += gsap.utils.clamp(-40, 40, dx) * f * 0.35;
        p.vy += gsap.utils.clamp(-60, 60, dy) * f * 0.9;
      }
      energy = 1;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const render = () => {
      path.setAttribute('d', cmds.map((c) => c.c + (c.pts.length ? ' ' + c.pts.map((p) => `${(p.bx + p.ox).toFixed(1)} ${(p.by + p.oy).toFixed(1)}`).join(' ') : '')).join(' '));
    };
    function tick() {
      raf = 0;
      if (!alive) return;
      let e = 0;
      for (const p of pts) {
        if (p.fixed) continue;
        // ressort amorti -> oscillation "gelée"
        p.vx += -p.ox * 0.09; p.vy += -p.oy * 0.09;
        p.vx *= 0.86; p.vy *= 0.86;
        p.ox = gsap.utils.clamp(-90, 90, p.ox + p.vx);
        p.oy = gsap.utils.clamp(-110, Math.min(110, 235 - p.by), p.oy + p.vy); // ne descend jamais sous la base
        e += Math.abs(p.ox) + Math.abs(p.oy) + Math.abs(p.vx) + Math.abs(p.vy);
      }
      render();
      energy = e;
      if (energy > 0.05) raf = requestAnimationFrame(tick);
    }
    window.addEventListener('pointermove', onMove);
    return () => { alive = false; cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); };
  }
  // photos posées autour du prénom : position (% de l'écran), largeur, rotation, profondeur de parallaxe
  const PHOTOS = [
    { key: 'portrait', x: 2, y: 3, w: 23.5, r: -8, d: 0.6 },
    { key: 'plage', x: 74.5, y: 2, w: 23, r: 7, d: 1 },
    { key: 'lac', x: 6, y: 40, w: 25, r: 5, d: 1.3 },
    { key: 'falaise', x: 70, y: 38, w: 23.5, r: -6, d: 0.8 },
  ];

  function stars() {
    let s = '';
    for (let i = 0; i < 46; i++) {
      s += `<circle class="spark" style="--d:${(Math.random() * 3).toFixed(2)}s" cx="${(Math.random() * 100).toFixed(1)}%" cy="${(Math.random() * 80).toFixed(1)}%" r="${(1 + Math.random() * 2).toFixed(1)}" fill="#fff"/>`;
    }
    return `<svg class="home__stars" aria-hidden="true">${s}</svg>`;
  }

  FF.pages.home = {
    theme: 'dark',
    scroll: false,

    render() {
      const badgeText = FF.t('home.badge').repeat(2);
      return `
      <section class="home">
        <div class="home__stage" id="homeStage">
          ${stars()}
          <div class="home__sky layer" data-depth="0.3">${['#cfe7ff', '#b7dbff', '#e1f0ff', '#a8d2fb', '#c4e2ff', '#d9ecff', '#b0d6fd'].map((c) => A.cloud(c)).join('')}</div>
          <div class="home__photos">
            ${PHOTOS.map((p, i) => `
              <div class="hphoto layer" data-depth="${p.d}" style="left:${p.x}%;top:${p.y}%;--w:${p.w}vw;--r:${p.r}deg;--i:${i}">
                <div class="hphoto__drag">${A.polaroid(p.key)}</div>
              </div>`).join('')}
          </div>
          <div class="home__clouds layer" data-depth="1.5">
            <svg viewBox="0 0 1400 260" preserveAspectRatio="none"><path class="home__cloudPath" d="${CLOUD_D}" fill="#f49ac9" stroke="${INK}" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>
          </div>
        </div>
        <a href="#/parcours" class="home__badge" aria-label="Mon parcours">
          <svg viewBox="0 0 200 200">
            <defs><path id="bp" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0"/></defs>
            <circle cx="100" cy="100" r="99" fill="${INK}"/>
            <g class="home__badgeText"><text><textPath href="#bp">${badgeText}</textPath></text></g>
            <circle cx="100" cy="100" r="42" fill="#ff7a1c" stroke="#fff4ea" stroke-width="3"/>
            <path d="M84 106 C70 86 92 74 100 90 C108 74 130 86 116 106 L100 122z" fill="#f6c4e0" stroke="${INK}" stroke-width="3"/>
          </svg>
        </a>
        <div class="home__ctas">
          <a href="#/about" class="pill-btn home__cta"><span data-i18n="home.about"></span></a>
          <a href="#/parcours" class="pill-btn home__cta home__cta--alt"><span data-i18n="home.parcours"></span></a>
        </div>
        <a href="#/legal" class="home__legal" data-i18n="legal.link"></a>
      </section>`;
    },

    mount(root, route, { from }) {
      const stage = root.querySelector('#homeStage');
      const cleanups = [];

      // parallaxe : chaque couche suit la souris selon sa profondeur
      const layers = [...root.querySelectorAll('.layer')].map((el) => ({
        d: parseFloat(el.dataset.depth) || 0,
        x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3.out' }),
        y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3.out' }),
      }));
      const onMove = (e) => {
        const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
        layers.forEach((l) => { l.x(-nx * l.d * 70); l.y(-ny * l.d * 40); });
      };
      window.addEventListener('pointermove', onMove);
      cleanups.push(() => window.removeEventListener('pointermove', onMove));

      // nuages bleu pastel qui traversent le ciel de droite à gauche, en boucle
      const R = gsap.utils.random;
      root.querySelectorAll('.home__sky .cloud').forEach((c, i, all) => {
        const run = (first) => {
          if (!c.isConnected) return; // page quittée
          const w = R(13, 32); // largeur en vw : les gros nuages sont plus proches, donc plus rapides
          const wpx = (w / 100) * innerWidth;
          gsap.set(c, { width: w + 'vw', top: R(4, 58) + '%', x: innerWidth + 20, opacity: R(0.75, 1) });
          const t = gsap.to(c, { x: -wpx - 20, duration: R(26, 34) * (40 / (w + 8)), ease: 'none', onComplete: () => run(false) });
          if (first) t.progress((i / all.length + R(0, 0.1)) % 1); // déjà répartis au chargement
        };
        run(true);
      });
      cleanups.push(jellyCloud(root.querySelector('.home__cloudPath')));

      // photos : flottent doucement, se redressent au survol, et se déplacent à la souris
      root.querySelectorAll('.hphoto').forEach((ph, i) => {
        const drag = ph.querySelector('.hphoto__drag');
        const card = ph.querySelector('.polaroid');
        gsap.set(card, { rotation: parseFloat(ph.style.getPropertyValue('--r')) });
        gsap.to(drag, { y: gsap.utils.random(-16, -26), duration: gsap.utils.random(2.4, 3.4), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.4 });
        ph.addEventListener('pointerenter', () => gsap.to(card, { scale: 1.08, rotation: 0, duration: 0.5, ease: 'back.out(2)', overwrite: 'auto' }));
        ph.addEventListener('pointerleave', () => gsap.to(card, { scale: 1, rotation: parseFloat(ph.style.getPropertyValue('--r')), duration: 0.8, ease: 'elastic.out(1, .5)', overwrite: 'auto' }));

        // glisser-déposer
        let sx = 0, sy = 0, ox = 0, oy = 0, on = false;
        const down = (e) => {
          on = true; sx = e.clientX; sy = e.clientY;
          ox = gsap.getProperty(card, 'x'); oy = gsap.getProperty(card, 'y');
          ph.classList.add('is-dragging'); ph.style.zIndex = 20 + i;
          ph.setPointerCapture(e.pointerId);
        };
        const move = (e) => { if (on) gsap.to(card, { x: ox + e.clientX - sx, y: oy + e.clientY - sy, duration: 0.25, ease: 'power3.out', overwrite: 'auto' }); };
        const up = () => { if (!on) return; on = false; ph.classList.remove('is-dragging'); };
        ph.addEventListener('pointerdown', down);
        ph.addEventListener('pointermove', move);
        ph.addEventListener('pointerup', up);
        ph.addEventListener('pointercancel', up);
      });

      // intro : la scène "pousse", les photos arrivent en rebondissant, puis les boutons
      const tl = gsap.timeline({ delay: from === 'loader' ? 0.5 : 0.1 });
      tl.from(stage, { scale: 1.2, duration: 1.6, ease: 'expo.out' })
        .from(root.querySelector('.home__clouds'), { yPercent: 60, duration: 1.4, ease: 'expo.out' }, 0)
        .from(root.querySelectorAll('.hphoto__drag'), { scale: 0, rotation: () => gsap.utils.random(-40, 40), duration: 1, ease: 'back.out(1.7)', stagger: 0.12 }, 0.35)
        .from(root.querySelector('.home__badge'), { scale: 0, rotation: -180, duration: 1, ease: 'back.out(1.7)', clearProps: 'transform' }, 0.7)
        .from(root.querySelectorAll('.home__cta'), { y: 40, scale: 0.4, autoAlpha: 0, duration: 0.9, ease: 'back.out(1.7)', stagger: 0.1, clearProps: 'transform' }, 0.8);

      this._stage = stage;
      return () => cleanups.forEach((fn) => fn());
    },

    // vers le parcours : la caméra plonge, les photos s'envolent
    leave(to) {
      if (to.name !== 'parcours') return false;
      const stage = this._stage;
      const root = stage.parentElement;
      return gsap.timeline()
        .to(root.querySelectorAll('.home__ctas, .home__badge, .home__legal'), { autoAlpha: 0, scale: 0.6, duration: 0.3 }, 0)
        .to(root.querySelectorAll('.hphoto__drag'), { y: -innerHeight * 1.2, rotation: () => gsap.utils.random(-60, 60), duration: 0.9, ease: 'power3.in', stagger: 0.05, overwrite: true }, 0)
        .to(stage, { scale: 2.2, duration: 1.1, ease: 'expo.in', force3D: false }, 0)
        .to(root.querySelector('.home__clouds'), { yPercent: 80, duration: 0.8, ease: 'power3.in' }, 0)
        .to(root, { backgroundColor: '#ff8a1c', duration: 0.3 }, 0.8)
        .to(stage, { autoAlpha: 0, duration: 0.3 }, 0.85)
        .then(() => true);
    },
  };
})();
