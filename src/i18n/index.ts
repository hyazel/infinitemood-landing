// Tous les textes du site, en français et en anglais.
// Pour corriger une phrase : la modifier ici, dans les deux langues.

export type Lang = 'fr' | 'en';
export type Page = 'home' | 'project' | 'follow' | 'confirmation' | 'blog';

// Les adresses de chaque page, dans chaque langue.
export const PATHS: Record<Page, Record<Lang, string>> = {
  home:         { fr: '/',              en: '/en/' },
  project:      { fr: '/projet/',       en: '/en/project/' },
  follow:       { fr: '/suivre/',       en: '/en/follow/' },
  confirmation: { fr: '/confirmation/', en: '/en/confirmation/' },
  blog:         { fr: '/blog/',         en: '/en/blog/' },
};

// Où sont rangées les vidéos de la démo (stockage R2 de Cloudflare : il les sert par morceaux, ce que Safari sur iPhone exige).
// Pour changer une vidéo : l'envoyer au même nom dans le bucket fragmnt-banks, dossier site/video/ (voir README).
export const VIDEO_BASE = 'https://pub-ef27a89c2d194f9b927498e9e1d540ad.r2.dev/site/video';

export const DISCORD = 'https://discord.gg/QgHGhCCx';
export const EMAIL = 'hello@fragmnt.app';

const fr = {
  locale: 'fr_FR',
  nav: { home: 'Accueil', project: 'Projet', blog: 'Blog', follow: 'Suivre', other: 'EN', otherLabel: 'English version', prev: 'Précédent', next: 'Suivant', sound: 'Son' },
  perks: ['Démo', 'Votes', 'Accès privé', 'Articles'],
  followCta: 'Suivre Fragmnt',

  home: {
    title: 'Fragmnt — Musiques d’ambiance composées pour se concentrer',
    description: 'Fragmnt est une app de musiques d’ambiances composées par des musiciens, chacune associée à une scène 3D animée. Sans playlists, sans streaming, sans IA. Pour se concentrer, s’évader.',
    h1: 'Fragmnt, une app de musiques d’ambiances composées par des musiciens',
    // Le récit : chaque groupe est un écran, chaque phrase un fragment qui s'allume.
    groups: {
      app:   { phr: ['Fragmnt est une app de musiques d’ambiances', 'composées par des musiciens.'] },
      hero:  { phr: ['Des ambiances sonores.', 'Composées pour durer.'] },
      usage: { phr: ['Pour se concentrer.', 'S’évader.', 'Librement.'] },
      sans:  { phr: ['Sans playlists.', 'Sans streaming.', 'Sans IA.'], inline: true },
      sens:  { phr: ['Des ambiances qui s’écoutent.', 'Et se regardent.'] },
      duo:   { phr: ['Chaque Fragmnt associe une composition musicale', 'à une scène 3D animée.'] },
      perso: { title: 'L’ambiance sonore est personnalisable.' },
      outro: { phr: ['Les ambiances sont créées par des musiciens afin de garantir une identité artistique forte, une cohérence propre à chaque scène.', 'Et ça s’entend.'] },
      cta:   { title: 'Rejoignez le cercle.', phr: ['Façonnez Fragmnt.'], all: true },
    },
    words: ['playlists', 'streaming', 'IA'],
    demoAlt: 'Démonstration de l’app Fragmnt : la scène de l’île, le menu des réglages, la météo qui passe du calme à l’orage, la musique qu’on dose.',
  },

  project: {
    title: 'Le projet — Fragmnt, app de musiques d’ambiance interactives',
    description: 'Fragmnt est une application mobile d’ambiances musicales interactives : de la musique originale, pensée pour être modulée, et des scènes visuelles réalisées avec Unity.',
    toc: 'Sommaire',
    about: 'Fragmnt est une application mobile d’ambiances musicales interactives.',
    release: 'Sortie prévue en 2027.',
    concept: { label: '01. Concept', lead: 'Le concept ne repose pas sur un catalogue de streaming, ni sur des playlists.', p: 'Chaque fragmnt contient de la musique originale, pensée pour être modulée et recombinée dans l’application.', goal: 'Objectif : créer des variations infinies, tout en gardant une identité musicale forte.' },
    workflow: { label: '02. Workflow', title: 'Comment ça marche ?', steps: ['Choisir un fragmnt (neo classic, lofi, chill house, ambient…)', 'Lancer l’écoute : la musique évolue naturellement, dans le temps', 'Ajuster si besoin : 2–3 paramètres pour faire varier l’espace, l’intensité, l’équilibre'] },
    impact: { label: '03. Impact', title: 'Ce que ça change', items: [
      ['Ça ne tourne pas en rond', 'Une composition continue, pensée pour durer. Pas une suite de morceaux.'],
      ['Interactivité discrète', 'Un paramètre peut être ajusté, ou une variation légère déclenchée, sans casser le flow.'],
      ['Composé, pas générique', 'Des packs de musique originale, créés avec des musiciens et sound designers. Pensés dès le départ pour l’interactivité.'],
    ] },
    visuals: { label: '04. Visuels', title: 'Des scènes visuelles', p: ['Chaque scène aura aussi un univers visuel, réalisé avec Unity, comme prolongement de la musique.', 'Des dioramas vivants, avec des animations et micro-interactions inspirées du jeu vidéo.'] },
    roots: { label: '05. Racines', title: 'Influences', music: 'Musique', universe: 'Univers', musicText: 'Brian Eno, Kiasmo, Ólafur Arnalds, Bonobo, Hermanos Gutiérrez, Hania Rani, Max Richter, Nils Frahm…', universeText: 'Monument Valley, Breath of the Wild.' },
    access: { label: 'Accès', title: 'Accès', before: 'Inscrivez-vous à la', link: 'waiting list', after: 'pour être informé des prochaines étapes et de la bêta.' },
  },

  follow: {
    title: 'Suivre Fragmnt — accès anticipé et bêta',
    description: 'Inscrivez-vous pour suivre Fragmnt : prototypes, démos jouables, votes et accès anticipé à la bêta de l’app de musiques d’ambiance.',
    eyebrow: 'Accès anticipé',
    h1: 'Restez dans l’ambiance',
    phr: ['Rejoignez le cercle.', 'Façonnez Fragmnt.'],
    placeholder: 'votre@email.com',
    emailLabel: 'Adresse e-mail',
    sub: 'Inscrivez-vous pour recevoir les dernières nouvelles.',
    founders: 'Rejoignez les membres fondateurs',
    welcome: 'Bienvenue à bord.',
    welcomeSub: 'Vérifiez votre boîte mail pour confirmer l’inscription.',
    error: 'L’inscription n’a pas abouti. Réessayez dans un instant.',
    discord: 'Rejoindre le Discord',
  },

  confirmation: {
    title: 'Inscription confirmée — Fragmnt',
    description: 'Votre adresse e-mail est confirmée.',
    h1: 'C’est fait.',
    message: 'Votre adresse est confirmée. Vous recevrez les nouvelles de Fragmnt, une à une.',
    thanks: 'Merci de nous rejoindre dans cette aventure.',
    back: 'Retour à l’accueil',
  },

  blog: {
    title: 'Blog — Fragmnt',
    description: 'Les coulisses de Fragmnt : la musique, les scènes, et les choix qui guident la création de l’app.',
    h1: 'Blog',
    intro: 'Les coulisses de Fragmnt, au fil de la création.',
    empty: 'Aucun article pour l’instant.',
    back: 'Tous les articles',
    read: 'Lire',
    date: (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
  },

  notFound: { title: 'Page introuvable — Fragmnt', h1: 'Cette page n’existe pas.', back: 'Retour à l’accueil' },
};

const en: typeof fr = {
  locale: 'en_US',
  nav: { home: 'Home', project: 'Project', blog: 'Blog', follow: 'Follow', other: 'FR', otherLabel: 'Version française', prev: 'Previous', next: 'Next', sound: 'Sound' },
  perks: ['Demo', 'Votes', 'Private access', 'Articles'],
  followCta: 'Follow Fragmnt',

  home: {
    title: 'Fragmnt — Ambient music composed for focus',
    description: 'Fragmnt is an app of ambient music composed by musicians, each paired with an animated 3D scene. No playlists, no streaming, no AI. To focus, to escape.',
    h1: 'Fragmnt, an app of ambient music composed by musicians',
    groups: {
      app:   { phr: ['Fragmnt is an app of ambient music', 'composed by musicians.'] },
      hero:  { phr: ['Ambient soundscapes.', 'Composed to last.'] },
      usage: { phr: ['To focus.', 'To escape.', 'Freely.'] },
      sans:  { phr: ['No playlists.', 'No streaming.', 'No AI.'], inline: true },
      sens:  { phr: ['Ambiences to listen to.', 'And to watch.'] },
      duo:   { phr: ['Each Fragmnt pairs a musical composition', 'with an animated 3D scene.'] },
      perso: { title: 'The sound ambience is yours to shape.' },
      outro: { phr: ['Ambiences are created by musicians to guarantee a strong artistic identity, a coherence unique to each scene.', 'And you can hear it.'] },
      cta:   { title: 'Join the circle.', phr: ['Shape Fragmnt.'], all: true },
    },
    words: ['playlists', 'streaming', 'AI'],
    demoAlt: 'Fragmnt app demo: the island scene, the settings menu, the weather turning from calm to storm, the music being dialled in.',
  },

  project: {
    title: 'The project — Fragmnt, an interactive ambient music app',
    description: 'Fragmnt is a mobile app of interactive musical ambiences: original music designed to be modulated, and visual scenes made with Unity.',
    toc: 'Contents',
    about: 'Fragmnt is a mobile app of interactive musical ambiences.',
    release: 'Release planned for 2027.',
    concept: { label: '01. Concept', lead: 'The concept is not built on a streaming catalogue, nor on playlists.', p: 'Each fragmnt holds original music, designed to be modulated and recombined within the app.', goal: 'The goal: endless variations, while keeping a strong musical identity.' },
    workflow: { label: '02. Workflow', title: 'How does it work?', steps: ['Choose a fragmnt (neo classic, lofi, chill house, ambient…)', 'Start listening: the music evolves naturally, over time', 'Adjust if you like: 2–3 parameters to shape space, intensity, balance'] },
    impact: { label: '03. Impact', title: 'What it changes', items: [
      ['It doesn’t go round in circles', 'One continuous composition, designed to last. Not a string of tracks.'],
      ['Quiet interactivity', 'Adjust a parameter, or trigger a light variation, without breaking the flow.'],
      ['Composed, not generic', 'Packs of original music, created with musicians and sound designers. Designed for interactivity from the start.'],
    ] },
    visuals: { label: '04. Visuals', title: 'Visual scenes', p: ['Each scene also has its own visual world, made with Unity, as an extension of the music.', 'Living dioramas, with animations and micro-interactions inspired by video games.'] },
    roots: { label: '05. Roots', title: 'Influences', music: 'Music', universe: 'World', musicText: 'Brian Eno, Kiasmo, Ólafur Arnalds, Bonobo, Hermanos Gutiérrez, Hania Rani, Max Richter, Nils Frahm…', universeText: 'Monument Valley, Breath of the Wild.' },
    access: { label: 'Access', title: 'Access', before: 'Join the', link: 'waiting list', after: 'to hear about the next steps and the beta.' },
  },

  follow: {
    title: 'Follow Fragmnt — early access and beta',
    description: 'Sign up to follow Fragmnt: prototypes, playable demos, votes and early access to the beta of the ambient music app.',
    eyebrow: 'Early access',
    h1: 'Stay in the mood',
    phr: ['Join the circle.', 'Shape Fragmnt.'],
    placeholder: 'your@email.com',
    emailLabel: 'Email address',
    sub: 'Sign up to receive the latest news.',
    founders: 'Join the founding members',
    welcome: 'Welcome aboard.',
    welcomeSub: 'Check your inbox to confirm your sign-up.',
    error: 'The sign-up didn’t go through. Please try again in a moment.',
    discord: 'Join the Discord',
  },

  confirmation: {
    title: 'Sign-up confirmed — Fragmnt',
    description: 'Your email address is confirmed.',
    h1: 'You’re in.',
    message: 'Your address is confirmed. You’ll receive news from Fragmnt, one piece at a time.',
    thanks: 'Thank you for joining us on this journey.',
    back: 'Back to home',
  },

  blog: {
    title: 'Blog — Fragmnt',
    description: 'Behind the scenes of Fragmnt: the music, the scenes, and the choices that shape the app.',
    h1: 'Blog',
    intro: 'Behind the scenes of Fragmnt, as it takes shape.',
    empty: 'No articles yet.',
    back: 'All articles',
    read: 'Read',
    date: (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
  },

  notFound: { title: 'Page not found — Fragmnt', h1: 'This page doesn’t exist.', back: 'Back to home' },
};

export const T = { fr, en };
export type Dict = typeof fr;
