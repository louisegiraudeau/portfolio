/* Routeur, transitions de page (stickers), scroll fluide, nav, plein écran. */
(() => {
  gsap.registerPlugin(ScrollTrigger);
  const app = document.getElementById('app');
  const body = document.body;

  /* ---------- Scroll fluide (Lenis) synchronisé avec ScrollTrigger ---------- */
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  FF.lenis = lenis;

  function lockScroll(lock) {
    document.documentElement.classList.toggle('is-locked', lock);
    lock ? lenis.stop() : lenis.start();
  }

  /* ---------- Logo : lettres qui ondulent ---------- */
  function buildLogo() {
    const logo = document.getElementById('logo');
    const lines = ['Louise', 'Giraudeau'];
    logo.innerHTML = lines.map((w, li) =>
      `<span class="logo__line">${w.split('').map((c, i) =>
        `<span class="logo__l" style="--i:${i + li * 3}"><span class="logo__s">${c}</span></span>`).join('')}</span>`).join('');
    // survol : les lettres s'éparpillent, puis reviennent en place
    const letters = logo.querySelectorAll('.logo__s');
    const a = logo.closest('.nav__logo');
    a.addEventListener('pointerenter', () => gsap.to(letters, {
      x: () => gsap.utils.random(-4, 4), y: () => gsap.utils.random(-9, 9), rotation: () => gsap.utils.random(-28, 28),
      duration: 0.35, ease: 'back.out(3)', stagger: { each: 0.015, from: 'random' }, overwrite: true,
    }));
    a.addEventListener('pointerleave', () => gsap.to(letters, { x: 0, y: 0, rotation: 0, duration: 0.6, ease: 'elastic.out(1, .45)', stagger: 0.01, overwrite: true }));
  }

  /* ---------- i18n ---------- */
  function applyI18n(root = document) {
    root.querySelectorAll('[data-i18n]').forEach((el) => { el.classList.remove('is-rolled'); el.textContent = FF.t(el.dataset.i18n); });
    FF.fx.rollText(root);
  }

  /* ---------- Plein écran ---------- */
  document.getElementById('fsBtn').addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });
  document.addEventListener('fullscreenchange', () => body.classList.toggle('is-fs', !!document.fullscreenElement));

  /* ---------- Transition stickers ---------- */
  const stickersEl = document.getElementById('stickers');
  function buildStickers() {
    const vw = innerWidth, vh = innerHeight;
    const cols = vw < 700 ? 5 : 9, rows = vw < 700 ? 9 : 6;
    let html = '', i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = ((c + 0.5) / cols) * 100 + (Math.random() - 0.5) * 10;
        const y = ((r + 0.5) / rows) * 100 + (Math.random() - 0.5) * 10;
        const size = (vw < 700 ? 38 : 19) + Math.random() * 11;
        html += `<div class="sticker" style="left:${x}%;top:${y}%;width:${size}vw">${FF.art.sticker(i++)}</div>`;
      }
    }
    // une couche supplémentaire au hasard pour bien couvrir
    for (let k = 0; k < 26; k++) {
      html += `<div class="sticker" style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${(vw < 700 ? 34 : 15) + Math.random() * 12}vw">${FF.art.sticker(i++)}</div>`;
    }
    stickersEl.innerHTML = html;
    return [...stickersEl.children];
  }
  function stickersIn() {
    const els = buildStickers();
    stickersEl.classList.add('is-active');
    // transformations 2D (force3D: false) : Safari redessine les stickers à chaque image au lieu d'étirer une image floue
    gsap.set(els, { xPercent: -50, yPercent: -50, scale: 0, rotation: () => gsap.utils.random(-60, 60), force3D: false });
    return gsap.to(els, {
      scale: 1, rotation: () => gsap.utils.random(-25, 25),
      duration: 0.38, ease: 'back.out(2)', stagger: { amount: 0.55, from: 'random' }, force3D: false,
    }).then();
  }
  function stickersOut() {
    const els = [...stickersEl.children];
    return gsap.to(els, {
      scale: 0, rotation: () => gsap.utils.random(-90, 90),
      duration: 0.3, ease: 'back.in(2)', stagger: { amount: 0.45, from: 'random' }, force3D: false,
    }).then(() => { stickersEl.classList.remove('is-active'); stickersEl.innerHTML = ''; });
  }

  /* ---------- Routeur ---------- */
  function parse(hash) {
    const parts = (hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
    const name = parts[0] || 'home';
    if (name === 'parcours') return { name, id: parts[1] ? +parts[1] : null };
    if (FF.pages[name]) return { name, section: parts[1] };
    return { name: 'home' };
  }

  let current = null; // { name, page, cleanup }
  let busy = false;

  async function render(route, { instant = false, from = null } = {}) {
    const page = FF.pages[route.name];
    // nettoyage de la page précédente
    if (current?.cleanup) current.cleanup();
    ScrollTrigger.getAll().forEach((st) => st.kill());
    lenis.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);

    body.dataset.page = route.name;
    body.dataset.theme = page.theme || 'dark';
    lockScroll(!page.scroll);
    app.innerHTML = `<div class="page page--${route.name}">${page.render(route)}</div>`;
    const root = app.firstElementChild;
    applyI18n(root);
    setActive(route);
    trackRoute(route);
    current = { name: route.name, page, cleanup: page.mount(root, route, { from, instant }) };
    ScrollTrigger.refresh();
    // la page peut se placer tout de suite (ex. lien direct vers une section), encore cachée par la transition
    current.page.afterRender?.(route);
  }

  // page vue pour la mesure d'audience (chemin lisible + titre)
  const TITLES = { home: 'Accueil', about: 'À propos', parcours: 'Mon parcours', legal: 'Mentions légales' };
  function trackRoute(route) {
    if (route.name === 'about' && route.section === 'contact') return FF.trackView('/about/contact', 'Contact');
    if (route.name === 'parcours' && route.id) return; // le chapitre ouvert est signalé par la page elle-même
    FF.trackView(route.name === 'home' ? '/' : '/' + route.name, TITLES[route.name]);
  }

  function setActive(route) {
    const key = route.name === 'about' && route.section === 'contact' ? 'contact' : route.name;
    document.querySelectorAll('.nav__link').forEach((a) => a.classList.toggle('is-active', a.dataset.route === key));
  }

  async function navigate(hash) {
    if (busy) return;
    const route = parse(hash);
    const from = current?.name;
    // même page (ex. "Contact" depuis À propos) : la page gère elle-même le déplacement
    if (current && current.name === route.name && current.page.goTo) {
      current.page.goTo(route);
      setActive(route);
      trackRoute(route);
      return;
    }
    busy = true;
    try {
      // Transition personnalisée de la page qui part (ex : zoom accueil, pochette chapitres)
      const custom = current?.page.leave ? await current.page.leave(route) : false;
      if (custom) {
        await render(route, { from });
      } else {
        await stickersIn();
        await render(route, { from });
        await new Promise((r) => setTimeout(r, 120));
        await stickersOut();
      }
      current?.page.afterEnter?.();
    } finally { busy = false; }
  }

  FF.go = (hash) => {
    if (location.hash === hash) return;
    history.pushState(null, '', hash);
    navigate(hash);
  };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/"]');
    if (!a) return;
    e.preventDefault();
    FF.go(a.getAttribute('href'));
  });
  window.addEventListener('popstate', () => navigate(location.hash));

  /* ---------- Chargement initial ---------- */
  FF.fx.plastic();
  buildLogo();
  applyI18n();
  const fill = document.getElementById('loaderFill');
  const loader = document.getElementById('loader');
  let p = 0;
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  const tick = setInterval(() => { p = Math.min(p + Math.random() * 9, 90); fill.style.width = p + '%'; }, 80);
  Promise.all([fontsReady, new Promise((r) => setTimeout(r, 1300))]).then(() => {
    clearInterval(tick);
    fill.style.width = '100%';
    render(parse(location.hash), { from: 'loader' });
    setTimeout(() => {
      loader.classList.add('is-done');
      body.classList.add('is-ready');
      setTimeout(() => { loader.remove(); current?.page.afterEnter?.(); }, 1200);
    }, 300);
  });
})();
