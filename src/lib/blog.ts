// Petits outils du blog : l'adresse d'un article, et sa traduction s'il en a une.
import { getCollection, type CollectionEntry } from 'astro:content';
import { PATHS, type Lang } from '../i18n';

export type Post = CollectionEntry<'blog'>;
export const slugOf = (p: Post) => p.id.split('/').slice(1).join('/');
const keyOf = (p: Post) => p.data.key ?? slugOf(p);
export const urlOf = (p: Post, lang: Lang) => `${PATHS.blog[lang]}${slugOf(p)}/`;

export async function postPaths(lang: Lang) {
  const all = await getCollection('blog', p => !p.data.draft);
  const other: Lang = lang === 'fr' ? 'en' : 'fr';
  return all.filter(p => p.id.startsWith(`${lang}/`)).map(post => {
    const twin = all.find(q => q.id.startsWith(`${other}/`) && keyOf(q) === keyOf(post));
    return { params: { slug: slugOf(post) }, props: { post, translation: twin ? urlOf(twin, other) : undefined } };
  });
}
