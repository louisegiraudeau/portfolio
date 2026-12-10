/* Mesure d'audience avec Umami (sans cookies, anonyme).
   Le site change de page sans recharger (#/about, #/parcours…) : chaque changement est signalé à la main,
   ainsi que le temps passé sur chaque page et quelques actions clés (CV, LinkedIn, formulaire, chapitres). */
(() => {
  const queue = [];
  const ready = () => typeof window.umami?.track === 'function';
  const send = (args) => { try { window.umami.track(...args); } catch (e) { /* jamais bloquant */ } };
  const call = (...args) => (ready() ? send(args) : queue.push(args));

  // le script Umami est chargé en différé : on vide la file dès qu'il est prêt
  const tag = document.getElementById('umami');
  const flush = () => { if (ready()) queue.splice(0).forEach(send); };
  tag?.addEventListener('load', flush);
  // filet de sécurité si l'événement load est déjà passé
  setTimeout(flush, 3000);

  /* Événement (ex. FF.track('cv')) */
  FF.track = (name, data) => call(name, data);

  /* Temps passé sur la page en cours */
  let page = null, since = 0, hiddenAt = 0, hiddenTotal = 0;
  const bucket = (s) => (s < 10 ? '0-10 s' : s < 30 ? '10-30 s' : s < 60 ? '30 s-1 min' : s < 180 ? '1-3 min' : s < 600 ? '3-10 min' : '10 min et +');
  function endPage() {
    if (!page) return;
    const s = Math.round((Date.now() - since - hiddenTotal) / 1000);
    if (s >= 1) call('temps-sur-page', { page, secondes: s, duree: bucket(s) });
    page = null;
  }
  // onglet caché : on met le chronomètre en pause ; fermeture : on envoie le temps
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); endPageOnHide(); } else if (hiddenAt) { hiddenTotal += Date.now() - hiddenAt; hiddenAt = 0; resumeAfterHide(); }
  });
  // sur mobile, quitter l'onglet peut être définitif : on envoie le temps à chaque masquage, puis on repart de zéro au retour
  let resumeAs = null;
  function endPageOnHide() { resumeAs = page; endPage(); }
  function resumeAfterHide() { if (resumeAs && !page) { page = resumeAs; since = Date.now(); hiddenTotal = 0; } resumeAs = null; }

  /* Page vue : chemin lisible (/about, /parcours/3…) et titre */
  FF.trackView = (path, title) => {
    if (path === page) return;
    endPage();
    page = path; since = Date.now(); hiddenTotal = 0;
    call((props) => ({ ...props, url: path, title: title ? `${title} – Louise Giraudeau` : props.title }));
  };

  /* Clics sur le CV et LinkedIn, où qu'ils soient sur le site */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (href.includes('cv-louise-giraudeau')) FF.track('cv', { depuis: page });
    else if (href.includes('linkedin.com')) FF.track('linkedin', { depuis: page });
  });
})();
