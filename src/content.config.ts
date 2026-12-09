// Le blog : un fichier Markdown par article, rangé par langue (src/content/blog/fr, src/content/blog/en).
// Le nom du fichier donne l'adresse : fr/lancement-site.md → /blog/lancement-site/
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),            // le résumé : affiché dans la liste, et donné à Google
    date: z.coerce.date(),
    draft: z.boolean().default(false),  // true : l'article n'est pas publié
    key: z.string().optional(),         // relie un article à sa traduction : mettre le même nom de fichier que la version française
  }),
});

export const collections = { blog };
