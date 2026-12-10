/* Mon parcours : carrousel 3D des 7 blocs, fond WebGL à cercles qui grossissent,
   pastille d'info en bas, et un cadre qui s'ouvre avec le texte et les photos. */
(() => {
  FF.pages = FF.pages || {};
  const A = FF.art;

  const paragraphs = (t) => t.split('\n\n').map((p) => `<p>${p}</p>`).join('');

  function photosHTML(ch) {
    if (!ch.photos.length) {
      return `<div class="pmodal__photos is-empty">${'<div class="pmodal__ph"><span></span></div>'.repeat(3)}
        <p class="pmodal__soon">${FF.t('parcours.photos')}</p></div>`;
    }
    return `<div class="pmodal__photos">${ch.photos.map((k, i) => A.polaroid(k, '', { cls: `pmodal__pol pmodal__pol--${i % 3}` })).join('')}</div>`;
  }

  FF.pages.parcours = {
    theme: 'dark',
    scroll: false,
    index: 0,

    render() {
      const chs = FF.parcours;
      return `
      <section class="chap">
        <canvas class="chap__bg"></canvas>
        <div class="chap__floor"></div>
        <div class="chap__track">
          ${chs.map((c, i) => `
            <div class="cov" data-i="${i}">
              <div class="cov__inner"><div class="cov__art">${A.cover(c, i)}</div><div class="cov__wrap"></div></div>
              <div class="cov__refl">${A.cover(c, i)}</div>
            </div>`).join('')}
        </div>
        <div class="player">
          <button class="player__open" aria-label="${FF.t('parcours.read')}">
            <svg viewBox="0 0 24 24"><path d="M4 5h7v14H4zM13 5h7v14h-7z" fill="none" stroke="currentColor" stroke-width="2"/></svg>
          </button>
          <div class="player__meta">
            <span class="player__mask"><strong class="player__title"></strong></span>
            <span class="player__mask"><span class="player__sub"></span></span>
            <small class="player__count"></small>
          </div>
          <div class="player__nav">
            <button data-dir="-1" aria-label="précédent"><svg viewBox="0 0 24 24"><path d="M5 4h3v16H5zM20 4v16L9 12z" fill="currentColor"/></svg></button>
            <button data-dir="1" aria-label="suivant"><svg viewBox="0 0 24 24"><path d="M16 4h3v16h-3zM4 4v16l11-8z" fill="currentColor"/></svg></button>
          </div>
        </div>

        <div class="pmodal" aria-hidden="true">
          <div class="pmodal__backdrop"></div>
          <article class="pmodal__card" role="dialog" aria-modal="true" data-lenis-prevent>
            <button class="pmodal__close" aria-label="fermer"><span></span><span></span></button>
            <div class="pmodal__body"></div>
            <div class="pmodal__nav">
              <button data-dir="-1">← précédent</button>
              <button data-dir="1">suivant →</button>
            </div>
          </article>
        </div>
      </section>`;
    },

    mount(root, route) {
      const chs = FF.parcours;
      const covs = [...root.querySelectorAll('.cov')];
      const track = root.querySelector('.chap__track');
      const canvas = root.querySelector('.chap__bg');
      const gl = FF.gl.create(canvas, FF.gl.RINGS);
      const title = root.querySelector('.player__title');
      const sub = root.querySelector('.player__sub');
      const count = root.querySelector('.player__count');
      const modal = root.querySelector('.pmodal');
      const card = modal.querySelector('.pmodal__card');
      const mbody = modal.querySelector('.pmodal__body');
      const self = this;
      if (route.id) this.index = Math.max(0, Math.min(chs.length - 1, route.id - 1));

      let target = this.index, pos = this.index + 3, vel = 0, lastIdx = -1;
      let dragging = false, dragX = 0, dragStart = 0, moved = 0, snapT = 0;
      let alive = true, open = false, mi = 0; // mi = bloc affiché dans le cadre
      let mx = 0, my = 0, tmx = 0, tmy = 0; // souris lissée (-0.5..0.5)

      const size = () => Math.min(innerWidth * (innerWidth < 700 ? 0.78 : 0.46), innerHeight * 0.64);
      const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
      const snap = () => { target = clamp(Math.round(target), 0, chs.length - 1); };

      let firstTitle = true;
      function setTitle(i) {
        title.textContent = chs[i].title;
        sub.textContent = chs[i].year;
        count.textContent = `${String(i + 1).padStart(2, '0')} / ${String(chs.length).padStart(2, '0')}`;
        // changement de bloc : le texte remonte et la pastille bascule en 3D
        if (!firstTitle) {
          gsap.fromTo(root.querySelectorAll('.player__title, .player__sub'), { yPercent: 110 }, { yPercent: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05, overwrite: true });
          gsap.fromTo(root.querySelector('.player'), { rotationX: -55 }, { rotationX: 0, duration: 0.7, ease: 'back.out(2.2)', transformPerspective: 500, overwrite: 'auto' });
        }
        firstTitle = false;
        self.index = i;
      }

      function layout() {
        const s = size();
        track.style.setProperty('--size', s + 'px');
        covs.forEach((el, i) => {
          const o = i - pos;
          const ao = Math.abs(o);
          const sign = Math.sign(o);
          const x = sign * (Math.min(ao, 1) * s * 0.9 + Math.max(ao - 1, 0) * s * 0.58);
          const scale = 1 - Math.min(ao, 2) * 0.22;
          const rotY = -clamp(o, -1.5, 1.5) * 24 + mx * 16;
          const rotX = -my * 10;
          const rotZ = clamp(o, -2, 2) * 2.5 + clamp(vel * 40, -8, 8);
          const z = -ao * 160;
          el.style.transform = `translate3d(${x + mx * 30 * (1 - Math.min(ao, 1) * 0.5)}px,${my * 14}px,${z}px) rotateY(${rotY}deg) rotateX(${rotX}deg) rotateZ(${rotZ}deg) scale(${scale})`;
          el.style.zIndex = 100 - Math.round(ao * 10);
          el.style.opacity = clamp(2.8 - ao, 0, 1);
          el.classList.toggle('is-center', ao < 0.5);
        });
        // couleurs du fond interpolées entre blocs
        const i0 = clamp(Math.floor(pos), 0, chs.length - 1), i1 = clamp(i0 + 1, 0, chs.length - 1);
        const t = clamp(pos - i0, 0, 1);
        gl && gl.setColors(FF.gl.mixHex(chs[i0].colors[0], chs[i1].colors[0], t), FF.gl.mixHex(chs[i0].colors[1], chs[i1].colors[1], t));
        const idx = clamp(Math.round(pos), 0, chs.length - 1);
        if (idx !== lastIdx) { lastIdx = idx; setTitle(idx); }
      }

      function loop() {
        if (!alive) return;
        const prev = pos;
        mx += (tmx - mx) * 0.07; my += (tmy - my) * 0.07;
        pos += (target - pos) * 0.085;
        vel = pos - prev;
        layout();
        requestAnimationFrame(loop);
      }

      /* ---------- Cadre de lecture ---------- */
      function fill(i) {
        mi = i;
        const ch = chs[i];
        FF.trackView(`/parcours/${i + 1}`, `${ch.year} ${ch.title}`);
        mbody.innerHTML = `
          <header class="pmodal__head" style="--c:${ch.cover.bg};--d:${ch.cover.disc}">
            <span class="pmodal__num">chapitre ${String(i + 1).padStart(2, '0')}</span>
            <span class="pmodal__year">${ch.year}</span>
            <h2 class="pmodal__title">${ch.title}</h2>
          </header>
          <div class="pmodal__text">${paragraphs(ch.text)}
            ${ch.cta ? `<a href="${ch.cta.href}" class="pill-btn pmodal__cta">${ch.cta.label}</a>` : ''}
          </div>
          ${ch.cta ? '' : photosHTML(ch)}`;
        card.scrollTop = 0;
        card.style.setProperty('--accent', ch.cover.bg);
        modal.querySelector('.pmodal__nav [data-dir="-1"]').style.visibility = i > 0 ? '' : 'hidden';
        modal.querySelector('.pmodal__nav [data-dir="1"]').style.visibility = i < chs.length - 1 ? '' : 'hidden';
      }
      function openModal(i) {
        if (open) return;
        open = true;
        fill(i);
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        const cov = covs[i].querySelector('.cov__inner').getBoundingClientRect();
        const r = card.getBoundingClientRect();
        // le cadre "sort" de la pochette centrale
        gsap.timeline()
          .fromTo(modal.querySelector('.pmodal__backdrop'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 0)
          .fromTo(card, {
            x: cov.left + cov.width / 2 - (r.left + r.width / 2), y: cov.top + cov.height / 2 - (r.top + r.height / 2),
            scale: cov.width / r.width, rotation: -4, autoAlpha: 0,
          }, { x: 0, y: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: 0.7, ease: 'expo.out' }, 0)
          .from(mbody.querySelectorAll('.pmodal__head > *, .pmodal__text > *, .pmodal__photos > *'), { y: 30, autoAlpha: 0, duration: 0.6, ease: 'expo.out', stagger: 0.04 }, 0.2);
      }
      function closeModal() {
        if (!open) return;
        open = false;
        FF.trackView('/parcours', 'Mon parcours');
        modal.setAttribute('aria-hidden', 'true');
        gsap.timeline({ onComplete: () => modal.classList.remove('is-open') })
          .to(card, { y: 60, scale: 0.9, rotation: 3, autoAlpha: 0, duration: 0.35, ease: 'power3.in' }, 0)
          .to(modal.querySelector('.pmodal__backdrop'), { autoAlpha: 0, duration: 0.35 }, 0.05);
      }
      function stepModal(dir) {
        const i = clamp(mi + dir, 0, chs.length - 1);
        if (i === mi) return;
        mi = i;
        target = i;
        gsap.timeline()
          .to(mbody, { x: -dir * 60, autoAlpha: 0, duration: 0.2, ease: 'power2.in', overwrite: true })
          .add(() => fill(i))
          .fromTo(mbody, { x: dir * 60 }, { x: 0, autoAlpha: 1, duration: 0.45, ease: 'expo.out' });
      }
      modal.querySelector('.pmodal__backdrop').addEventListener('click', closeModal);
      modal.querySelector('.pmodal__close').addEventListener('click', closeModal);
      modal.querySelectorAll('.pmodal__nav button').forEach((b) => b.addEventListener('click', () => stepModal(+b.dataset.dir)));
      root.querySelector('.player__open').addEventListener('click', () => openModal(self.index));

      /* ---------- Entrées ---------- */
      const onWheel = (e) => {
        if (open) return;
        e.preventDefault();
        const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        target = clamp(target + d * 0.0035, -0.3, chs.length - 0.7);
        clearTimeout(snapT); snapT = setTimeout(snap, 140);
      };
      const onDown = (e) => { dragging = true; moved = 0; dragX = e.clientX; dragStart = target; root.classList.add('is-dragging'); };
      const onMoveDrag = (e) => {
        if (!dragging) return;
        moved = Math.max(moved, Math.abs(e.clientX - dragX));
        target = clamp(dragStart - (e.clientX - dragX) / (size() * 0.9), -0.3, chs.length - 0.7);
      };
      const onUp = () => { if (!dragging) return; dragging = false; root.classList.remove('is-dragging'); snap(); };
      const onKey = (e) => {
        if (open) {
          if (e.key === 'Escape') closeModal();
          if (e.key === 'ArrowRight') stepModal(1);
          if (e.key === 'ArrowLeft') stepModal(-1);
          return;
        }
        if (e.key === 'ArrowRight') target = clamp(Math.round(target) + 1, 0, chs.length - 1);
        if (e.key === 'ArrowLeft') target = clamp(Math.round(target) - 1, 0, chs.length - 1);
        if (e.key === 'Enter') openModal(self.index);
      };
      // la souris incline légèrement tout le carrousel
      const onMouse = (e) => {
        tmx = e.clientX / innerWidth - 0.5; tmy = e.clientY / innerHeight - 0.5;
        if (gl) gl.state.mouse = [e.clientX / innerWidth, 1 - e.clientY / innerHeight];
      };
      // au passage de la souris, la pochette survolée bascule en 3D vers le curseur
      covs.forEach((el) => {
        const inner = el.querySelector('.cov__inner');
        const q = {
          rx: gsap.quickTo(inner, 'rotationX', { duration: 0.6, ease: 'power3.out' }),
          ry: gsap.quickTo(inner, 'rotationY', { duration: 0.6, ease: 'power3.out' }),
          x: gsap.quickTo(inner, 'x', { duration: 0.6, ease: 'power3.out' }),
          y: gsap.quickTo(inner, 'y', { duration: 0.6, ease: 'power3.out' }),
        };
        gsap.set(inner, { transformPerspective: 1000 });
        el.addEventListener('pointerenter', () => gsap.to(inner, { scale: 1.05, duration: 0.6, ease: 'back.out(2)', overwrite: 'auto' }));
        el.addEventListener('pointermove', (e) => {
          if (dragging) return;
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
          q.rx(-py * 18); q.ry(px * 22); q.x(px * 14); q.y(py * 10);
        });
        el.addEventListener('pointerleave', () => {
          q.rx(0); q.ry(0); q.x(0); q.y(0);
          gsap.to(inner, { scale: 1, duration: 0.8, ease: 'elastic.out(1, .5)', overwrite: 'auto' });
        });
      });

      root.addEventListener('wheel', onWheel, { passive: false });
      root.addEventListener('pointerdown', (e) => { if (!e.target.closest('.player, .pmodal')) onDown(e); });
      window.addEventListener('pointermove', onMoveDrag);
      window.addEventListener('pointermove', onMouse);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('keydown', onKey);

      covs.forEach((el, i) => el.addEventListener('click', () => {
        if (moved > 6) return;
        if (i === Math.round(pos)) openModal(i);
        else target = i;
      }));
      root.querySelectorAll('.player__nav button').forEach((b) => b.addEventListener('click', () => {
        target = clamp(Math.round(target) + +b.dataset.dir, 0, chs.length - 1);
      }));

      // intro
      gsap.from(covs.map((c) => c.querySelector('.cov__art')), { y: 60, rotation: 8, duration: 1.2, ease: 'expo.out', stagger: 0.08 });
      gsap.from(root.querySelector('.player'), { yPercent: 200, duration: 1, ease: 'back.out(1.6)', delay: 0.4 });
      gsap.from(canvas, { scale: 1.3, duration: 1.6, ease: 'expo.out' });

      loop();
      // lien direct vers un bloc (#/parcours/3) : le cadre s'ouvre tout seul
      // (on vise le bloc demandé, pas celui affiché : le carrousel peut encore être en train de glisser)
      if (route.id) { const want = target; setTimeout(() => alive && openModal(want), 900); }

      this._root = root;
      return () => {
        alive = false;
        gl && gl.destroy();
        window.removeEventListener('pointermove', onMoveDrag);
        window.removeEventListener('pointermove', onMouse);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('keydown', onKey);
      };
    },
  };
})();
