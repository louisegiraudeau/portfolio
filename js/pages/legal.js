/* Mentions légales : texte sur fond de formes organiques (WebGL). */
(() => {
  FF.pages = FF.pages || {};

  FF.pages.legal = {
    theme: 'dark',
    scroll: true,
    render() {
      return `
      <div class="legal">
        <canvas class="legal__bg"></canvas>
        <article class="legal__content">
          <h1 data-i18n="legal.title"></h1>
          <section><h2>Éditrice du site</h2>
            <p>Ce site est édité par <strong>Louise Giraudeau</strong>, à titre personnel.<br/>Contact : via le <a href="#/about/contact">formulaire de contact</a>.</p></section>
          <section><h2>Hébergement</h2>
            <p>Ce site est hébergé par le service GitHub Pages de :<br/><strong>GitHub, Inc.</strong><br/>88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis<br/>Site : <a href="https://github.com" target="_blank" rel="noopener">github.com</a> · Contact : <a href="https://support.github.com" target="_blank" rel="noopener">support.github.com</a></p></section>
          <section><h2>Propriété intellectuelle</h2>
            <p>Les textes et photographies présents sur ce site appartiennent à Louise Giraudeau. Toute reproduction sans autorisation préalable est interdite.</p></section>
          <section><h2>Inspiration et crédits</h2>
            <p>L'univers graphique et les animations de ce site s'inspirent librement du site <a href="https://ponpon-mania.com/fr" target="_blank" rel="noopener">Ponpon Mania</a>, dont le travail est salué ici.</p>
            <p>Aucun contenu n'en a été repris : les textes, illustrations, photographies et le code de ce site ont été créés spécialement pour lui. Ponpon Mania, son nom, ses personnages et ses contenus restent la propriété exclusive de leurs auteurs.</p></section>
          <section><h2>Données personnelles</h2>
            <ul><li>Ce site n'utilise pas de cookies.</li>
            <li>Pour connaître sa fréquentation, il utilise l'outil de mesure d'audience <a href="https://umami.is" target="_blank" rel="noopener">Umami</a>, qui fonctionne sans cookies et ne collecte aucune donnée permettant de vous identifier : pages consultées, temps passé, provenance de la visite, type d'appareil, pays, et quelques actions (téléchargement du CV, clic vers LinkedIn, envoi du formulaire). Ces statistiques sont anonymes et ne servent qu'à améliorer le site. Si votre navigateur demande à ne pas être suivi (« Do Not Track »), aucune mesure n'est faite.</li>
            <li>Les informations saisies dans le formulaire de contact (nom, e-mail, message) sont transmises par le service <a href="https://formspree.io" target="_blank" rel="noopener">Formspree</a> (Formspree, Inc., États-Unis), qui les fait parvenir par e-mail à Louise Giraudeau. Elles servent uniquement à vous répondre et ne sont jamais revendues ni utilisées à d'autres fins. Vous pouvez demander leur suppression à tout moment via ce même formulaire.</li>
            <li>Comme tout hébergeur, GitHub peut enregistrer l'adresse IP des visiteurs à des fins de sécurité. Les polices d'écriture et certaines bibliothèques techniques du site sont chargées depuis des services tiers (Google Fonts, cdnjs, jsDelivr), qui reçoivent eux aussi l'adresse IP du visiteur.</li>
</ul></section>
        </article>
      </div>`;
    },
    mount(root) {
      const gl = FF.gl.create(root.querySelector('.legal__bg'), FF.gl.BLOBS);
      gl && gl.setColors('#f6e4d2', '#fff1e6', '#fff1e6');
      gsap.from(root.querySelectorAll('.legal__content > *'), {
        y: 40, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, delay: 0.2,
      });
      return () => gl && gl.destroy();
    },
  };
})();
