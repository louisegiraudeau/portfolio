/* Effets partagés liés à la souris : texte qui roule, yeux qui suivent,
   cartes qui s'inclinent, texture de film plastique. */
(() => {
  const fx = {};

  /* Texte qui "roule" au survol : le libellé monte et une copie arrive par le bas */
  fx.rollText = (root = document) => {
    root.querySelectorAll('[data-roll]:not(.is-rolled)').forEach((el) => {
      const txt = el.textContent;
      el.classList.add('is-rolled');
      el.innerHTML = `<span class="roll"><span class="roll__a">${txt}</span><span class="roll__b" aria-hidden="true">${txt}</span></span>`;
    });
  };

  /* Les pupilles (.eye-track) regardent le curseur */
  fx.eyes = (root) => {
    let groups = [];
    const refresh = () => { groups = [...root.querySelectorAll('.eye-track')]; };
    refresh();
    const onMove = (e) => {
      for (const g of groups) {
        const r = g.getBoundingClientRect();
        if (!r.width) continue;
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 300);
        gsap.to(g, { x: (dx / d) * 5 * k, y: (dy / d) * 4 * k, duration: 0.4, ease: 'power2.out', overwrite: true });
      }
    };
    window.addEventListener('pointermove', onMove);
    return { refresh, destroy: () => window.removeEventListener('pointermove', onMove) };
  };

  /* Inclinaison 3D d'un élément vers la souris pendant le survol */
  fx.tilt = (el, { max = 12, scale = 1.03, rest = null } = {}) => {
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3.out' });
    gsap.set(el, { transformPerspective: 900 });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      rx(-py * max); ry(px * max);
      el.style.setProperty('--mx', (px + 0.5) * 100 + '%');
      el.style.setProperty('--my', (py + 0.5) * 100 + '%');
    };
    const enter = () => gsap.to(el, { scale, rotation: 0, duration: 0.5, ease: 'back.out(2)' });
    const leave = () => { rx(0); ry(0); gsap.to(el, { scale: 1, rotation: rest ?? 0, duration: 0.6, ease: 'elastic.out(1, .5)' }); };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    if (rest) gsap.set(el, { rotation: rest });
  };

  /* Texture "film plastique froissé" générée une seule fois (canvas -> dataURL) */
  let plastic = null;
  fx.plastic = () => {
    if (plastic) return plastic;
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
    const rnd = (a, b) => a + Math.random() * (b - a);
    // longues traînées lumineuses = plis du plastique
    for (let i = 0; i < 70; i++) {
      g.save();
      g.translate(rnd(0, 512), rnd(0, 512));
      g.rotate(rnd(-0.9, 0.9) + (i % 2 ? Math.PI / 2.6 : 0));
      const w = rnd(80, 380), h = rnd(2, 16);
      const grd = g.createLinearGradient(0, -h, 0, h);
      grd.addColorStop(0, 'rgba(255,255,255,0)');
      grd.addColorStop(0.5, `rgba(255,255,255,${rnd(0.15, 0.6)})`);
      grd.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grd;
      g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    // petits reflets ronds
    for (let i = 0; i < 40; i++) {
      const x = rnd(0, 512), y = rnd(0, 512), r = rnd(4, 26);
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, `rgba(255,255,255,${rnd(0.2, 0.7)})`); grd.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grd; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.filter = 'blur(1.5px)';
    g.drawImage(c, 0, 0);
    plastic = c.toDataURL('image/png');
    document.documentElement.style.setProperty('--plastic', `url(${plastic})`);
    return plastic;
  };

  FF.fx = fx;
})();
