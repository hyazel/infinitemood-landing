// Site statique : Astro génère une page HTML par adresse et par langue, sans JavaScript côté serveur.
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.fragmnt.app',
  trailingSlash: 'always',               // une seule forme d'adresse (/projet/), la même que Cloudflare sert
  build: { format: 'directory' },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'fr', locales: { fr: 'fr-FR', en: 'en-US' } },   // relie chaque page FR à sa version EN dans le plan du site
      filter: page => !/\/confirmation\/$/.test(page),                       // page de remerciement : rien à indexer
    }),
  ],
});
