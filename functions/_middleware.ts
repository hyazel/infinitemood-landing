// Tourne devant chaque requête, sur Cloudflare Pages.
// 1. Une seule adresse pour le site : fragmnt.app → www.fragmnt.app (sinon Google voit deux copies).
// 2. L'ancien site servait l'anglais avec ?lang=en : on renvoie vers la vraie page anglaise.

const EN: Record<string, string> = { '/': '/en/', '/project': '/en/project/', '/project/': '/en/project/', '/follow': '/en/follow/', '/follow/': '/en/follow/', '/blog': '/en/blog/', '/blog/': '/en/blog/' };

export const onRequest = async (context: { request: Request; next: () => Promise<Response> }) => {
  const url = new URL(context.request.url);

  if (url.hostname === 'fragmnt.app') {
    url.hostname = 'www.fragmnt.app'; url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  }

  if (url.searchParams.get('lang') === 'en' && EN[url.pathname]) {
    return Response.redirect(new URL(EN[url.pathname], url).toString(), 301);
  }

  return context.next();
};
