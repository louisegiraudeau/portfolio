/* Contenus du site : textes, photos, blocs du parcours. Tout se modifie ici. */
window.FF = window.FF || {};

FF.lang = 'fr';

/* Photos (versions web dans assets/photos ; "-s" = vignette légère) */
FF.photos = {
  portrait: { src: 'assets/photos/portrait.jpg', thumb: 'assets/photos/portrait-s.jpg', alt: 'Portrait de Louise Giraudeau' },
  plage: { src: 'assets/photos/plage.jpg', thumb: 'assets/photos/plage-s.jpg', alt: 'Louise sur une plage, bras ouverts' },
  lac: { src: 'assets/photos/lac.jpg', thumb: 'assets/photos/lac-s.jpg', alt: 'Louise face à un lac de montagne' },
  falaise: { src: 'assets/photos/falaise.jpg', thumb: 'assets/photos/falaise-s.jpg', alt: 'Louise assise au bord d’une falaise face à l’océan' },
  parachute: { src: 'assets/photos/parachute.jpg', thumb: 'assets/photos/parachute.jpg', alt: 'Louise assise dans un transat au soleil' },
  fauteuil: { src: 'assets/photos/fauteuil-s.jpg', thumb: 'assets/photos/fauteuil-s.jpg', alt: 'Louise assise dans un fauteuil géant en mosaïque' },
  coucher: { src: 'assets/photos/coucher-s.jpg', thumb: 'assets/photos/coucher-s.jpg', alt: 'Coucher de soleil sur la mer' },
  arcenciel: { src: 'assets/photos/arcenciel-s.jpg', thumb: 'assets/photos/arcenciel-s.jpg', alt: 'Palmier et arc-en-ciel' },
  pin: { src: 'assets/photos/pin-s.jpg', thumb: 'assets/photos/pin-s.jpg', alt: 'Pin en silhouette au coucher du soleil' },
  source: { src: 'assets/photos/source-s.jpg', thumb: 'assets/photos/source-s.jpg', alt: 'Source d’eau turquoise' },
};

/* Photos qui tombent dans le premier bloc de la page À propos (chacune une fois).
   Le portrait est réservé à l'accueil et à la partie « Une Louise, deux facettes ». */
FF.aboutPhotos = ['fauteuil', 'coucher', 'arcenciel', 'pin', 'source', 'lac', 'falaise', 'plage'];

/* Liens */
FF.links = {
  linkedin: 'https://www.linkedin.com/in/louise-giraudeau-57a694185',
  cv: 'assets/cv-louise-giraudeau.pdf?v=3',
};
// formulaire de contact : les messages passent par Formspree, qui les envoie par e-mail à Louise
FF.form = 'https://formspree.io/f/meakoyel';

FF.dict = {
  fr: {
    'nav.about': 'À propos',
    'nav.parcours': 'Mon parcours',
    'nav.contact': 'Contact',
    'home.about': 'À propos',
    'home.parcours': 'Mon parcours',
    'home.badge': 'LOUISE GIRAUDEAU • COMMUNICATION • ÉVÉNEMENTIEL • ',
    'parcours.read': 'lire',
    'parcours.photos': 'photos à venir',
    'about.hero': "De la communication en agence aux aventures à l’autre bout du monde, j’ai cultivé le goût des idées, des rencontres et des projets qui prennent vie. Aujourd’hui, j’ai envie de mettre cette énergie au service de nouvelles aventures collectives. Faisons connaissance.",
    'about.scroll': 'Défilez vers le bas',
    'about.who.title': 'Moi, c’est Louise',
    'about.who.text': "26 ans, et j’ai élu domicile à Angers après deux années de vadrouille à l’autre bout du monde. Entre le sport, les voyages, les moments passés avec mes proches et les nouveaux projets que j’ai toujours dans un coin de la tête, j’aime remplir mon quotidien de choses qui me font du bien et me stimulent. Je n’ai pas une seule grande passion autour de laquelle je veux construire ma vie, mais une multitude d’envies auxquelles je souhaite donner une place.",
    'about.team.title': 'Une Louise,\ndeux facettes',
    'about.team1.name': 'Louise',
    'about.team1.role': 'la communicante',
    'about.team1.text': "Celle qui aime imaginer des concepts, construire des stratégies, raconter des histoires, fédérer et donner vie à des projets. Diplômée d’un DUT information communication et d’un Master communication des entreprises et des institutions au CELSA.",
    'about.team2.name': 'Louise',
    'about.team2.role': 'l’éternelle curieuse',
    'about.team2.text': "Celle qui aime explorer de nouveaux horizons, se lancer de nouveaux défis, se dépasser et faire de ses nombreuses envies de véritables expériences de vie.",
    'about.contact.title': 'On fait\nconnaissance\u00a0?',
    'about.contact.text': "Un projet, une idée, une aventure collective à construire ? Écrivez-moi, je serai ravie d’en discuter.",
    'about.contact.linkedin': 'LinkedIn',
    'about.contact.cv': 'Télécharger mon CV',
    'form.name': 'Votre nom',
    'form.email': 'Votre e-mail',
    'form.message': 'Votre message',
    'form.send': 'Envoyer',
    'form.sending': 'Envoi en cours…',
    'form.sent': 'Merci ! Votre message est bien parti, je vous réponds très vite.',
    'form.error': 'Oups, le message n’a pas pu partir. Réessayez dans un instant ou écrivez-moi sur LinkedIn.',
    'legal.title': 'Mentions légales',
    'legal.link': 'mentions légales',
  },
};

FF.t = (key) => (FF.dict.fr[key] != null ? FF.dict.fr[key] : key);

/* Les 7 blocs de « Mon parcours ».
   colors = couleurs du fond animé ; cover = couleurs de la pochette ;
   photos = liste de clés de FF.photos, de chemins d'images ou d'objets { src, alt, wide } (wide = photo en paysage, affichée sans recadrage) (vide = emplacements "photos à venir"). */
FF.parcours = [
  {
    year: '2020 – 2023',
    title: 'Les années CELSA',
    colors: ['#ff8a1c', '#f08bc6'],
    cover: { bg: '#7d7cf5', disc: '#ffd23f', ink: '#1b1530', motif: 'rays' },
    photos: [
      { src: 'assets/parcours/celsa-ecole.jpg', alt: 'Le bâtiment du CELSA Sorbonne Université', wide: true },
      { src: 'assets/parcours/celsa-paris.jpg', alt: 'Louise sur le pont Alexandre-III, la tour Eiffel au loin' },
    ],
    text: "J’ai rejoint le CELSA à la rentrée de septembre 2020, après l’obtention d’un DUT Information et Communication. Ces trois années d’études m’ont appris à questionner les messages, à comprendre les publics et à construire une stratégie. Accompagnée par des enseignants-chercheurs pour la théorie et des professionnels pour la pratique, j’ai bénéficié d’une formation riche en exemples concrets et en véritables problématiques de communication. En parallèle, mes engagements associatifs au sein de Junior Communication et du BDE m’ont permis de mettre ces réflexions en pratique !",
  },
  {
    year: '2022',
    title: 'Publicis',
    colors: ['#8d84f0', '#f08bc6'],
    cover: { bg: '#ffd23f', disc: '#f08bc6', ink: '#1b1530', motif: 'waves' },
    photos: [
      { src: 'assets/parcours/publicis-badge.jpg', alt: 'Badge Publicis' },
      { src: 'assets/parcours/publicis-vivatech.jpg', alt: 'Louise au salon VivaTech' },
    ],
    text: "J’ai rejoint Publicis Consultants pour six mois, durant lesquels j’ai travaillé sur la veille, l’analyse, le conseil et la stratégie médiatique de plusieurs grands clients : Kantar, Arianespace, VivaTech et l’AFD. Au quotidien, je suivais les enjeux de leurs secteurs d’activité et veillais à leur représentation dans les médias clés. J’ai également participé à la préparation des temps forts presse : media training, rédaction de communiqués, accueil de journalistes étrangers et gestion de conférences de presse. Une expérience passionnante !",
  },
  {
    year: '2023',
    title: 'BETC',
    colors: ['#f49ac9', '#ffc86b'],
    cover: { bg: '#e8232d', disc: '#fff4ea', ink: '#1b1530', motif: 'waves' },
    photos: [
      { src: 'assets/parcours/betc-vue.jpg', alt: 'Coucher de soleil depuis le bureau' },
      { src: 'assets/parcours/betc-magasins.jpg', alt: 'Les Magasins généraux, siège de BETC' },
      { src: 'assets/parcours/betc-tiktok.jpg', alt: 'Présentation d’une stratégie TikTok pour E.Leclerc', wide: true },
    ],
    text: "J’ai rejoint BETC comme cheffe de publicité junior, principalement pour E.Leclerc. Les enjeux de développement de l’enseigne sur les plateformes digitales et ses prises de parole contre la vie chère ont fait de cette expérience l’une des plus marquantes de ma jeune carrière. Après avoir défini avec le client une stratégie de visibilité, j’ai mené un important travail de veille concurrentielle afin de proposer des actions concrètes et innovantes pour toucher les publics souhaités. La communication institutionnelle, quant à elle, exigeait de suivre l’actualité au quotidien pour adapter les offres et les messages aux besoins des Français. Un CDI m’a été proposé à l’issue de cette expérience, mais l’appel de l’étranger était trop fort à ce moment-là.",
  },
  {
    year: '2024',
    title: 'Nouvelle-Zélande',
    colors: ['#3fae68', '#ffd23f'],
    cover: { bg: '#3fae68', disc: '#7d7cf5', ink: '#1b1530', motif: 'stars' },
    photos: [
      { src: 'assets/parcours/nz-surf.jpg', alt: 'Louise avec une planche de surf' },
      { src: 'assets/parcours/nz-minivan.jpg', alt: 'Louise au volant de son minivan sur une plage', wide: true },
      { src: 'assets/parcours/nz-rando.jpg', alt: 'Randonnée face à un volcan enneigé' },
    ],
    text: "Une grande envie d’aventure, de nouveauté, de rencontres et de découvertes, mais aussi celle d’approfondir sérieusement mon anglais : voilà ce qui m’a poussée à partir. Cette année a été rythmée par des road trips au volant de Bradley, ma fidèle Nissan Lafesta aménagée en minivan, et par le travail qui finançait toutes mes folles aventures. Je suis devenue un véritable couteau suisse : agent d’entretien, cueilleuse de cerises, opératrice de production, service en restauration, organisation événementielle… J’ai testé tout ce que j’ai pu !\n\nL’expérience qui m’a le plus marquée reste Madame Social, où j’ai intégré l’équipe dès l’ouverture du restaurant. Avec sa vue sur le port, ses grandes baies vitrées et sa carte, le lieu attirait de nombreux clients souhaitant organiser des événements privés : anniversaires, galas d’entreprise, séminaires… Connaissant mon parcours en communication et me faisant confiance depuis l’ouverture, Steve, mon patron, m’a naturellement proposé de l’aider à développer cette activité. Je partageais alors mon temps entre le service et l’événementiel : gestion des réservations, devis, accueil et suivi des événements pour que tout se déroule comme prévu avec le client. J’y suis restée un peu moins de six mois, avant que l’aventure ne me rappelle à elle.",
  },
  {
    year: '2025',
    title: 'Australie',
    colors: ['#ff7a1c', '#7d7cf5'],
    cover: { bg: '#ff7a1c', disc: '#ffd23f', ink: '#1b1530', motif: 'rays' },
    photos: [
      { src: 'assets/parcours/au-chantier.jpg', alt: 'Louise en tenue de chantier' },
      { src: 'assets/parcours/au-brisbane.jpg', alt: 'Louise devant le panneau Brisbane' },
      { src: 'assets/parcours/au-peche.jpg', alt: 'Louise et un poisson tout juste pêché' },
    ],
    text: "Après un an en Nouvelle-Zélande, je n’étais pas encore prête à rentrer. J’ai donc naturellement décidé de poursuivre l’aventure dans le pays voisin. Au programme : des voyages, des rencontres, du travail… et on recommence ! À ma palette de métiers se sont ajoutées deux expériences : livreuse Uber Eats et installatrice de rails dans une ferme de panneaux solaires. Original, non ? J’ai aussi eu l’occasion de faire quelques escapades en Asie, notamment en Indonésie pour retrouver une amie, puis en Thaïlande avant de rentrer en France retrouver toute ma famille.",
  },
  {
    year: '2026',
    title: 'Retour en France',
    colors: ['#f08bc6', '#7d7cf5'],
    cover: { bg: '#f08bc6', disc: '#ff7a1c', ink: '#1b1530', motif: 'stars' },
    photos: [
      { src: 'assets/parcours/fr-angers.jpg', alt: 'Vue sur Angers et la Maine', wide: true },
      { src: 'assets/parcours/fr-giffard.jpg', alt: 'Souvenir de l’inauguration Giffard' },
      { src: 'assets/parcours/fr-aquarelle.jpg', alt: 'Atelier aquarelle' },
    ],
    text: "Revenue pour Noël 2025, je comptais repartir en Australie après les fêtes. C’était sans compter les six mois d’attente pour obtenir mon second visa. En attendant, j’ai trouvé une mission d’intérim chez Giffard, mais surtout le temps et l’espace de réfléchir à mes envies. Une question revenait de plus en plus souvent : est-ce que je repars par envie d’aventure ou parce que j’ai peur de rester ? J’ai creusé, questionné mes choix, mes envies et mes projets. Une évidence s’est imposée : j’aime l’aventure, explorer et découvrir, mais je n’ai pas besoin d’aller à l’autre bout du monde pour le faire. J’aime aussi ma famille, mes amis et mon pays, et j’ai envie de construire quelque chose qui m’appartienne, au-delà de mes souvenirs. À la rentrée 2026, j’ai donc décidé de rester en France et de trouver un travail qui me fera autant vibrer que tout ce que j’ai vécu jusqu’ici !",
  },
  {
    year: '2027',
    title: 'La suite',
    colors: ['#ffd23f', '#ff7a1c'],
    cover: { bg: '#171717', disc: '#ffd23f', ink: '#fff4ea', motif: 'stars' },
    photos: [],
    text: "Pour ce nouveau chapitre, j’aimerais rejoindre une équipe dynamique et évoluer sur des projets de communication, d’événementiel et de gestion de projets qui mêlent réflexion stratégique, création, coordination et déploiement sur le terrain.\n\nDe l’attractivité territoriale à la culture, en passant par l’art, le tourisme, la mode, la beauté, le design, l’habitat ou encore l’innovation, nombreux sont les univers qui éveillent ma curiosité.\n\nJ’aime découvrir de nouveaux environnements, apprendre rapidement et développer de nouvelles compétences. Je ne crains pas de m’aventurer dans des domaines que je ne maîtrise pas encore, bien au contraire !\n\nPlus qu’un secteur en particulier, je recherche des projets stimulants, de belles rencontres et un environnement dans lequel je pourrai apprendre, proposer, créer et m’épanouir.\n\nAlors, prêt à écrire la suite de mon histoire ensemble ?",
    cta: { label: 'Contactez-moi', href: '#/about/contact' },
  },
];
