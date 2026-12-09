# fragmnt.app

Le site de Fragmnt, fait avec [Astro](https://astro.build) : chaque page est générée en HTML à l'avance, en français et en anglais.
Hébergé sur Cloudflare Pages.

## Modifier le site

| Je veux… | Fichier |
|---|---|
| changer un texte (FR et EN) | `src/i18n/index.ts` |
| écrire un article | le blog est en pause (non publié). Les articles sont dans `src/content/blog/` ; pour le rouvrir, restaurer `src/pages/blog` et `src/pages/en/blog` depuis l'historique git, remettre le lien dans `Chrome.astro` et retirer les redirections `/blog` de `public/_redirects` |
| changer le récit de l'accueil (dessins) | `src/views/Recit.astro`, `src/views/recit.css` |
| changer l'animation du récit | `src/scripts/recit.js` |
| changer une vidéo de la démo | l'envoyer dans le stockage R2 (bucket `fragmnt-banks`, dossier `site/video/`, mêmes noms) : `npx wrangler r2 object put fragmnt-banks/site/video/demo-boucle.mp4 --file demo-boucle.mp4 --content-type video/mp4 --remote` |
| les pages Projet, Suivre, Blog | `src/views/` |
| le menu et le logo | `src/components/Chrome.astro` |
| les redirections des anciennes adresses | `public/_redirects` |

## Commandes

```bash
npm install          # une fois
npm run dev          # site en local sur http://localhost:4321, se recharge à chaque modification
npm run build        # génère le site dans dist/
npm run preview      # sert dist/ comme Cloudflare (redirections, 404, inscription)
```

## Inscription (Kit)

Le formulaire Suivre appelle `functions/api/subscribe.ts`, qui parle à Kit côté serveur.
Variables à définir dans Cloudflare Pages → Settings → Variables and Secrets : `KIT_API_KEY`, `KIT_FORM_ID_FR`, `KIT_FORM_ID_EN`
(les anciens noms `VITE_KIT_…` fonctionnent aussi). Ne jamais mettre la clé dans le code.

## Adresse

`functions/_middleware.ts` redirige `fragmnt.app` vers `www.fragmnt.app`, et les anciennes adresses `?lang=en` vers `/en/`.
