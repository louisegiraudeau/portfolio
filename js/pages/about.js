/* À propos : 4 sections animées au scroll.
   1. Texte d'intro + photos et mots en physique (matter.js) qu'on peut attraper
   2. Parachute avec photo + nuages en boucle + « Moi, c'est Louise »
   3. Zoom arrière sur le portrait + les deux cartes « facettes » qui défilent
   4. Ciel étoilé, planète, formulaire de contact, LinkedIn, CV */
(() => {
  FF.pages = FF.pages || {};
  const A = FF.art;

  const words = (txt) => txt.split('\n').map((line) =>
    `<span class="wline">${line.split(' ').map((w) => `<span class="w"><span class="w__in">${w}</span></span>`).join(' ')}</span>`).join('');

  const icons = {
    linkedin: '<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="4" fill="currentColor"/><path d="M7 10v7M7 7v.01M11 17v-4.5a2.5 2.5 0 0 1 5 0V17M11 10v7" fill="none" stroke="var(--card-bg)" stroke-width="2.2" stroke-linecap="round"/></svg>',
    cv: '<svg viewBox="0 0 24 24"><path d="M6 2h8l5 5v15H6z" fill="currentColor"/><path d="M14 2v5h5M9 13h7M9 17h7" fill="none" stroke="var(--card-bg)" stroke-width="2"/></svg>',
  };
  const social = `
    <a href="${FF.links.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn">${icons.linkedin}</a>
    <a href="${FF.links.cv}" download aria-label="Télécharger le CV">${icons.cv}</a>`;

  function card(n, dark) {
    return `<div class="tcard ${dark ? 'tcard--dark' : ''}"><div class="tcard__inner">
      <div class="tcard__head">
        <span class="tcard__name" data-i18n="about.team${n}.name"></span>
        <span class="tcard__role" data-i18n="about.team${n}.role"></span>
      </div>
      <p data-i18n="about.team${n}.text"></p>
      <div class="tcard__social">${social}</div>
    </div></div>`;
  }

  // position de défilement d'une section (le contact : son état final, tout visible)
  const sectionY = (el) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    if (el.id !== 'contact') return top;
    // sur mobile le contact défile normalement : on s'arrête sur son titre, juste sous le logo
    return matchMedia('(max-width: 700px)').matches ? top + innerHeight * 0.1 : top + el.offsetHeight - innerHeight;
  };

  FF.pages.about = {
    theme: 'dark',
    scroll: true,

    // appelé par le routeur une fois la transition terminée : lien direct vers une section
    // lien direct vers une section : on s'y place instantanément pendant que la transition couvre l'écran
    afterRender() {
      const el = this._section;
      if (!el) return;
      ScrollTrigger.refresh();
      FF.lenis.resize(); // Lenis ne connaît pas encore la hauteur de la nouvelle page
      FF.lenis.scrollTo(sectionY(el), { immediate: true, force: true });
    },
    // déjà sur la page (ex. clic sur « Contact ») : fondu, saut direct à la section, fondu retour
    goTo(route) {
      const el = this._root && this._root.querySelector('#' + (route.section || 'hero'));
      history.replaceState(null, '', route.section ? `#/about/${route.section}` : '#/about');
      if (!el) return;
      const app = document.getElementById('app');
      gsap.timeline()
        .to(app, { autoAlpha: 0, duration: 0.25, ease: 'power2.in' })
        .add(() => { FF.lenis.resize(); FF.lenis.scrollTo(sectionY(el), { immediate: true, force: true }); })
        .to(app, { autoAlpha: 1, duration: 0.45, ease: 'power2.out', delay: 0.05, clearProps: 'opacity,visibility' });
    },

    render() {
      return `
      <div class="about">
        <nav class="dots" aria-label="sections">${[['hero', 'intro'], ['who', 'moi'], ['team', 'facettes'], ['contact', 'contact']].map(([s, t]) => `<button data-s="${s}" aria-label="${t}"><span class="dots__title">${t}</span></button>`).join('')}</nav>

        <section class="ab-hero" id="hero">
          <h1 class="ab-hero__title">${words(FF.t('about.hero'))}</h1>
          <div class="phys-world"></div>
          <div class="scroll-hint"><span data-i18n="about.scroll"></span><svg viewBox="0 0 24 24"><path d="M12 4v15M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2"/></svg></div>
        </section>

        <section class="ab-who" id="who">
          <div class="ab-who__sticky">
            <div class="ab-who__clouds ab-who__clouds--back">${Array.from({ length: 7 }, () => A.cloud()).join('')}</div>
            <div class="ab-who__para">${A.parachute('parachute')}</div>
            <div class="ab-who__txt">
              <h2 class="big">${words(FF.t('about.who.title').replace(', ', ',\n'))}</h2>
              <p data-i18n="about.who.text"></p>
            </div>
            <div class="ab-who__clouds ab-who__clouds--front">${Array.from({ length: 4 }, () => A.cloud()).join('')}</div>
          </div>
        </section>

        <section class="ab-team" id="team">
          <div class="ab-team__sticky">
            <h2 class="big ab-team__title">${words(FF.t('about.team.title'))}</h2>
            <div class="ab-team__photo"><div class="tframe"><img src="${FF.photos.portrait.src}" alt="${FF.photos.portrait.alt}" draggable="false"/></div></div>
            <div class="ab-team__sky">
              ${A.butterfly('#f08bc6')}${A.butterfly('#e8232d')}${A.butterfly('#7d7cf5')}
            </div>
            <div class="ab-team__cards">${card(1, true)}${card(2, false)}</div>
          </div>
        </section>

        <section class="ab-support" id="contact">
         <div class="ab-support__sticky">
          <canvas class="stars"></canvas>
          <div class="ab-support__planet"><i></i><i></i></div>
          <div class="ab-contact">
            <div class="ab-contact__intro">
              <h2 class="big">${words(FF.t('about.contact.title'))}</h2>
              <p data-i18n="about.contact.text"></p>
              <div class="ab-support__links">
                <a href="${FF.links.linkedin}" target="_blank" rel="noopener" class="pill-btn pill-btn--ghost" data-roll data-i18n="about.contact.linkedin"></a>
                <a href="${FF.links.cv}" download class="pill-btn pill-btn--ghost" data-roll data-i18n="about.contact.cv"></a>
              </div>
            </div>
            <form class="cform" novalidate>
              <label class="cform__field"><span data-i18n="form.name"></span><input name="name" required autocomplete="name" /></label>
              <label class="cform__field"><span data-i18n="form.email"></span><input name="email" type="email" required autocomplete="email" /></label>
              <label class="cform__field"><span data-i18n="form.message"></span><textarea name="message" rows="4" required></textarea></label>
              <!-- piège à robots : champ invisible que seuls les robots remplissent (Formspree ignore alors le message) -->
              <label class="cform__hp" aria-hidden="true">Ne pas remplir <input name="_gotcha" tabindex="-1" autocomplete="off" /></label>
              <button class="pill-btn cform__send" type="submit"><span data-i18n="form.send"></span></button>
              <p class="cform__note" aria-live="polite"></p>
            </form>
          </div>
          <a href="#/legal" class="ab-support__legal" data-i18n="legal.link"></a>
         </div>
        </section>
      </div>`;
    },

    mount(root, route) {
      const cleanups = [];
      const ctx = gsap.context(() => {
        cleanups.push(physics(root.querySelector('.ab-hero')));
        heroIntro(root);
        whoSection(root);
        teamSection(root, cleanups);
        cleanups.push(contactSection(root));
        dotsNav(root);
      }, root);

      this._root = root;
      this._section = route.section && root.querySelector('#' + route.section);
      return () => { ctx.revert(); cleanups.forEach((fn) => fn && fn()); };
    },
  };

  /* ---------- 1. Intro + physique ---------- */
  function heroIntro(root) {
    gsap.from(root.querySelectorAll('.ab-hero__title .w__in'), {
      yPercent: 110, rotation: 6, duration: 1, ease: 'expo.out', stagger: 0.018, delay: 0.3,
    });
    gsap.from(root.querySelector('.scroll-hint'), { autoAlpha: 0, y: 20, delay: 1.4, duration: 0.8 });
  }

  // ce qui tombe : des photos rondes et des mots-clés en pastilles colorées
  const WORDS = ['curieuse', 'créative', 'aventurière', 'communication', 'événementiel', 'voyages', 'sport', 'projets', 'rencontres', 'idées', 'stratégie', 'énergie'];
  const COLORS = ['#ff7a1c', '#f08bc6', '#7d7cf5', '#ffd23f', '#3fae68', '#e8232d'];

  function physics(section) {
    const { Engine, Bodies, Composite, Body, Constraint, Query } = Matter;
    const world = section.querySelector('.phys-world');
    const engine = Engine.create({ gravity: { y: 1.1 } });
    // le sol est au bas de l'écran (la section dépasse un peu) pour voir la pile se former
    let W = section.clientWidth, H = Math.min(section.clientHeight, innerHeight);
    const thick = 200;
    const walls = [
      Bodies.rectangle(W / 2, H + thick / 2, W * 3, thick, { isStatic: true }),
      Bodies.rectangle(-thick / 2, H / 2 - 1000, thick, H * 4, { isStatic: true }),
      Bodies.rectangle(W + thick / 2, H / 2 - 1000, thick, H * 4, { isStatic: true }),
    ];
    Composite.add(engine.world, walls);

    // tailles et nombre d'éléments calculés d'après la largeur ; recalculés si la fenêtre change de largeur
    let small, R, fs, builtW = 0, spawnTimer = 0;
    const queue = [];
    const items = [];
    const pics = FF.aboutPhotos.map((k) => FF.photos[k]);
    function build() {
      // on vide la pile actuelle puis tout retombe, à la bonne taille
      clearInterval(spawnTimer);
      items.forEach(({ b, el }) => { Composite.remove(engine.world, b); el.remove(); });
      items.length = 0;
      builtW = W;
      small = W <= 700;
      R = Math.max(40, Math.min(W * 0.064, 92));
      fs = Math.max(17, Math.min(W * 0.021, 32));
      queue.length = 0;
      // chaque photo une seule fois (5 sur mobile, toutes sur ordinateur)
      pics.slice(0, small ? 5 : pics.length).forEach((p) => queue.push({ photo: p }));
      WORDS.slice(0, small ? 7 : WORDS.length).forEach((w, i) => queue.push({ word: w, color: COLORS[i % COLORS.length] }));
      queue.sort(() => Math.random() - 0.5);
      spawnTimer = setInterval(() => { spawn(); if (!queue.length) clearInterval(spawnTimer); }, 140);
    }
    function spawn() {
      const q = queue.shift();
      if (!q) return;
      const el = document.createElement('div');
      let b, w, h;
      const opts = { restitution: 0.35, friction: 0.25, frictionAir: 0.01, angle: (Math.random() - 0.5) * 1.2 };
      if (q.photo) {
        const r = R * (0.9 + Math.random() * 0.35);
        w = h = r * 2;
        b = Bodies.circle(r + Math.random() * (W - r * 2), -r * 2 - Math.random() * 200, r, opts);
        el.className = 'phys phys--photo';
        el.innerHTML = `<img src="${q.photo.thumb}" alt="" draggable="false"/>`;
      } else {
        h = fs * 2.3;
        w = q.word.length * fs * 0.62 + fs * 1.8;
        b = Bodies.rectangle(w / 2 + Math.random() * (W - w), -h * 2 - Math.random() * 200, w, h, { ...opts, chamfer: { radius: h / 2 } });
        el.className = 'phys phys--word';
        el.style.background = q.color;
        el.style.fontSize = fs + 'px';
        el.textContent = q.word;
      }
      Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.2);
      Composite.add(engine.world, b);
      el.style.width = w + 'px';
      el.style.height = h + 'px';
      world.appendChild(el);
      items.push({ b, el, w, h });
    }
    build();

    // attraper / lancer
    let drag = null;
    const toLocal = (e) => { const r = section.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const onDown = (e) => {
      const p = toLocal(e);
      const hit = Query.point(items.map((i) => i.b), p)[0];
      if (!hit) return;
      e.preventDefault();
      drag = Constraint.create({ pointA: p, bodyB: hit, pointB: { x: 0, y: 0 }, stiffness: 0.15, damping: 0.05 });
      Composite.add(engine.world, drag);
      section.classList.add('is-grabbing');
    };
    const onMove = (e) => { if (drag) drag.pointA = toLocal(e); };
    const onUp = () => { if (drag) { Composite.remove(engine.world, drag); drag = null; section.classList.remove('is-grabbing'); } };
    section.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let alive = true, last = performance.now();
    function loop(now) {
      if (!alive) return;
      const dt = Math.min(32, now - last); last = now;
      Engine.update(engine, dt);
      for (const { b, el, w, h } of items) {
        el.style.transform = `translate(${b.position.x - w / 2}px, ${b.position.y - h / 2}px) rotate(${b.angle}rad)`;
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    let resizeT = 0;
    const onResize = () => {
      W = section.clientWidth; H = Math.min(section.clientHeight, innerHeight);
      Body.setPosition(walls[0], { x: W / 2, y: H + thick / 2 });
      Body.setPosition(walls[2], { x: W + thick / 2, y: H / 2 - 1000 });
      // largeur nettement différente (ou passage mobile / ordinateur) : la pile est refaite à la bonne taille.
      // Un simple changement de hauteur (barre d'adresse mobile) ne relance rien.
      clearTimeout(resizeT);
      resizeT = setTimeout(() => {
        if ((W <= 700) !== small || Math.abs(W - builtW) / builtW > 0.12) build();
        // sinon on ramène dans l'écran ce qui serait resté derrière le bord droit
        else items.forEach(({ b, w }) => { if (b.position.x > W - w / 2) Body.setPosition(b, { x: W - w / 2, y: b.position.y - 40 }); });
      }, 250);
    };
    window.addEventListener('resize', onResize);

    return () => {
      alive = false; clearInterval(spawnTimer); clearTimeout(resizeT);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      Engine.clear(engine);
    };
  }

  /* ---------- 2. Parachute + nuages ---------- */
  function whoSection(root) {
    const sec = root.querySelector('.ab-who');
    // nuages de tailles différentes qui traversent l'écran du bas vers le haut, en boucle
    const R = gsap.utils.random;
    const loopCloud = (c, i, { w, dur, front }) => {
      const run = (first) => {
        if (!c.isConnected) return; // page quittée
        const width = R(w[0], w[1]);
        gsap.set(c, { left: R(-10, 85) + '%', width: width + 'vw', top: 0, y: innerHeight * 1.05, opacity: front ? 1 : R(0.75, 1) });
        const d = R(dur[0], dur[1]) * (front ? 1 : 1 + (30 - width) / 60);
        const t = gsap.to(c, { y: -width * innerWidth / 100 * 0.4 - 40, duration: d, ease: 'none', onComplete: () => run(false) });
        if (first) t.progress((i * 0.37 + R(0, 0.2)) % 1);
      };
      run(true);
    };
    sec.querySelectorAll('.ab-who__clouds--back .cloud').forEach((c, i) => loopCloud(c, i, { w: [10, 30], dur: [9, 15] }));
    sec.querySelectorAll('.ab-who__clouds--front .cloud').forEach((c, i) => loopCloud(c, i, { w: [28, 46], dur: [5.5, 8], front: true }));

    gsap.fromTo(sec.querySelector('.ab-who__para'), { yPercent: -70 }, {
      yPercent: 4, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top bottom', end: 'center center', scrub: true },
    });
    gsap.from(sec.querySelectorAll('.big .w__in'), {
      yPercent: 120, skewX: -18, rotation: 4, autoAlpha: 0, filter: 'blur(6px)',
      duration: 0.9, ease: 'expo.out', stagger: 0.07,
      scrollTrigger: { trigger: sec, start: 'top 45%', toggleActions: 'play none none reverse' },
    });
    gsap.from(sec.querySelector('.ab-who__txt p'), {
      autoAlpha: 0, y: 30, duration: 0.8, delay: 0.3,
      scrollTrigger: { trigger: sec, start: 'top 45%', toggleActions: 'play none none reverse' },
    });
  }

  /* ---------- 3. Zoom arrière sur le portrait + facettes ---------- */
  function teamSection(root, cleanups) {
    const sec = root.querySelector('.ab-team');
    const photo = sec.querySelector('.ab-team__photo');
    const [c1, c2] = sec.querySelectorAll('.tcard');
    const skyObjs = sec.querySelectorAll('.skyobj');

    gsap.set(photo, { transformOrigin: '50% 24%' });

    // l'animation est reconstruite automatiquement quand la fenêtre passe d'un côté à l'autre des 700 px
    // (même seuil que le CSS), sans avoir à recharger la page
    const mm = gsap.matchMedia();
    cleanups.push(() => mm.revert());
    mm.add({ mobile: '(max-width: 700px)', desktop: '(min-width: 701px)' }, (ctx) => {
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
      });
      tl.fromTo(photo, { scale: 3.2, y: '16vh', rotation: 0 }, { scale: 1, y: 0, rotation: -3, duration: 1.2, ease: 'power3.out' })
        .from(sec.querySelectorAll('.ab-team__title .w__in'), { yPercent: 120, duration: 0.4, stagger: 0.05 }, 0.7);
      buildCards(tl, ctx.conditions.mobile);
    });

    function buildCards(tl, mobile) {
      if (mobile) {
        // écran étroit : chaque carte monte au centre par-dessus la photo, puis repart sur le côté
        gsap.set(c1, { xPercent: -50, yPercent: -50, x: 0, y: '110vh', rotation: -10 });
        gsap.set(c2, { xPercent: -50, yPercent: -50, x: 0, y: '110vh', rotation: 10 });
        tl.to(c1, { y: 0, rotation: -3, duration: 0.8 }, 1.3)
          .to(c1, { x: '-115vw', rotation: -20, duration: 0.8 }, 2.4)
          .to(c2, { y: 0, rotation: 3, duration: 0.8 }, 2.4)
          .to(c2, { x: '115vw', rotation: 16, duration: 0.8 }, 3.5)
          .to(photo, { rotation: 0, scale: 0.94, duration: 0.8 }, 3.5);
      } else {
        gsap.set(c1, { xPercent: -50, yPercent: -50, x: '-30vw', y: '110vh', rotation: -16 });
        gsap.set(c2, { xPercent: -50, yPercent: -50, x: '80vw', y: '0vh', rotation: 14 });
        tl.to(photo, { x: '18vw', rotation: 4, duration: 0.8 }, 1.3)
          .to(c1, { x: '-24vw', y: '4vh', rotation: -3, duration: 0.8 }, 1.3)
          .to(c1, { x: '-90vw', y: '-10vh', rotation: -20, duration: 0.8 }, 2.4)
          .to(photo, { x: '-18vw', rotation: -4, duration: 0.8 }, 2.4)
          .to(c2, { x: '24vw', y: '-2vh', rotation: 3, duration: 0.8 }, 2.4)
          .to(c2, { x: '90vw', y: '-6vh', rotation: 16, duration: 0.8 }, 3.5)
          .to(photo, { x: 0, y: '4vh', rotation: 0, scale: 0.9, duration: 0.8 }, 3.5);
      }
    }

    // papillons qui montent au fil du défilement
    skyObjs.forEach((b, i) => {
      gsap.set(b, { left: `${[14, 72, 52][i]}%` });
      gsap.fromTo(b, { y: '110vh' }, {
        y: '-60vh', ease: 'none',
        scrollTrigger: { trigger: sec, start: `${10 + i * 22}% top`, end: `${60 + i * 18}% top`, scrub: true },
      });
    });

    // les cartes s'inclinent vers la souris au survol ; la photo suit doucement le curseur
    FF.fx.tilt(c1.querySelector('.tcard__inner'), { max: 16, scale: 1.04, rest: -3 });
    FF.fx.tilt(c2.querySelector('.tcard__inner'), { max: 16, scale: 1.04, rest: 3 });
    const img = photo.querySelector('img');
    const hx = gsap.quickTo(img, 'xPercent', { duration: 1.2, ease: 'power3.out' });
    const hy = gsap.quickTo(img, 'yPercent', { duration: 1.2, ease: 'power3.out' });
    gsap.set(img, { scale: 1.12 });
    const onMove = (e) => { hx((e.clientX / innerWidth - 0.5) * -6); hy((e.clientY / innerHeight - 0.5) * -4); };
    window.addEventListener('pointermove', onMove);
    cleanups.push(() => window.removeEventListener('pointermove', onMove));
  }

  /* ---------- 4. Ciel étoilé + contact ---------- */
  function contactSection(root) {
    const sec = root.querySelector('.ab-support');
    const canvas = sec.querySelector('.stars');
    const c = canvas.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let stars = [], alive = true, mx = 0, my = 0;
    const resize = () => {
      canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr;
      stars = Array.from({ length: 220 }, () => ({
        x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + 0.3, p: Math.random() * 6, s: 0.5 + Math.random() * 2, z: Math.random(),
        glow: Math.random() < 0.08,
      }));
    };
    resize();
    const onMove = (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('resize', resize);
    (function draw(t) {
      if (!alive) return;
      c.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        const a = 0.35 + 0.65 * Math.abs(Math.sin(t / 1000 * s.s + s.p));
        const x = (s.x + mx * s.z * 0.02) * canvas.width, y = (s.y + my * s.z * 0.02) * canvas.height;
        if (s.glow) {
          const g = c.createRadialGradient(x, y, 0, x, y, 10 * dpr);
          g.addColorStop(0, `rgba(170,255,230,${a * 0.7})`); g.addColorStop(1, 'rgba(170,255,230,0)');
          c.fillStyle = g; c.beginPath(); c.arc(x, y, 10 * dpr, 0, 7); c.fill();
        }
        c.fillStyle = `rgba(255,244,234,${a})`;
        c.beginPath(); c.arc(x, y, s.r * dpr, 0, 7); c.fill();
      }
      requestAnimationFrame(draw);
    })(0);

    // thème de la nav : clair sur fond sombre
    ScrollTrigger.create({
      trigger: sec, start: 'top 40px', end: 'bottom top',
      onToggle: (st) => { document.body.dataset.theme = st.isActive ? 'light' : 'dark'; },
    });

    gsap.from(sec.querySelectorAll('.big .w__in'), {
      yPercent: 120, duration: 0.9, ease: 'expo.out', stagger: 0.06,
      scrollTrigger: { trigger: sec, start: 'top 35%', toggleActions: 'play none none reverse' },
    });
    gsap.from(sec.querySelectorAll('.ab-contact__intro p, .ab-support__links a, .cform > *'), {
      autoAlpha: 0, y: 24, duration: 0.6, stagger: 0.05, delay: 0.2, clearProps: 'transform',
      scrollTrigger: { trigger: sec, start: 'top 45%', toggleActions: 'play none none reverse' },
    });
    gsap.fromTo(sec.querySelector('.ab-support__planet'), { yPercent: 60, scale: 0.8 }, {
      yPercent: 0, scale: 1, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom bottom', scrub: true },
    });

    // formulaire : envoi direct via Formspree, sans quitter la page
    const form = sec.querySelector('.cform');
    const note = form.querySelector('.cform__note');
    const send = form.querySelector('.cform__send');
    const fields = form.querySelectorAll('.cform__field input, .cform__field textarea');
    const say = (key, state) => {
      note.textContent = FF.t(key);
      note.dataset.state = state;
      gsap.fromTo(note, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.4 });
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (send.disabled) return;
      let ok = true;
      fields.forEach((f) => {
        const bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
        f.closest('.cform__field').classList.toggle('is-invalid', bad);
        if (bad) ok = false;
      });
      if (!ok) {
        gsap.fromTo(form, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.2, .3)' });
        return;
      }
      const data = new FormData(form);
      data.append('_subject', `Message de ${data.get('name')} via ton portfolio`);
      send.disabled = true;
      say('form.sending', 'pending');
      try {
        const res = await fetch(FF.form, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        say('form.sent', 'ok');
        FF.track('contact-envoye');
      } catch (err) {
        say('form.error', 'error');
        FF.track('contact-erreur');
      } finally {
        send.disabled = false;
      }
    });
    form.addEventListener('input', (e) => e.target.closest('.cform__field')?.classList.remove('is-invalid'));

    return () => {
      alive = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', resize);
      document.body.dataset.theme = 'dark';
    };
  }

  /* ---------- Points de navigation ---------- */
  function dotsNav(root) {
    const dots = [...root.querySelectorAll('.dots button')];
    dots.forEach((d) => {
      const sec = root.querySelector('#' + d.dataset.s);
      d.addEventListener('click', () => FF.lenis.scrollTo(sectionY(sec), { duration: 1.6 }));
      ScrollTrigger.create({
        trigger: sec, start: 'top 50%', end: 'bottom 50%',
        onToggle: (st) => st.isActive && dots.forEach((x) => x.classList.toggle('is-active', x === d)),
      });
    });
    dots[0].classList.add('is-active');
  }
})();
