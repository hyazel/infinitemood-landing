// POST /api/subscribe — inscrit une adresse au formulaire Kit (FR ou EN).
// La clé Kit reste ici, côté serveur : le navigateur ne la voit jamais.
//
// Variables à définir dans Cloudflare Pages (Settings → Variables and Secrets) :
//   KIT_API_KEY, KIT_FORM_ID_FR, KIT_FORM_ID_EN
// (les anciens noms VITE_KIT_PUBLIC_API_KEY, VITE_KIT_FORM_ID_FR, VITE_KIT_FORM_ID_EN marchent aussi, en attendant.)

interface Env {
  KIT_API_KEY?: string; KIT_FORM_ID_FR?: string; KIT_FORM_ID_EN?: string;
  VITE_KIT_PUBLIC_API_KEY?: string; VITE_KIT_FORM_ID_FR?: string; VITE_KIT_FORM_ID_EN?: string;
}

const KIT = 'https://api.convertkit.com/v4';   // la même adresse que l'ancien site
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  // n'accepter que les envois venant du site lui-même
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ error: 'forbidden' }, 403);

  let email = '', lang = 'fr';
  try { const b = await request.json() as { email?: string; lang?: string }; email = String(b.email ?? '').trim().toLowerCase(); lang = b.lang === 'en' ? 'en' : 'fr'; }
  catch { return json({ error: 'bad request' }, 400); }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'invalid email' }, 400);

  const key = env.KIT_API_KEY ?? env.VITE_KIT_PUBLIC_API_KEY;
  const formFr = env.KIT_FORM_ID_FR ?? env.VITE_KIT_FORM_ID_FR, formEn = env.KIT_FORM_ID_EN ?? env.VITE_KIT_FORM_ID_EN;
  const form = lang === 'en' ? (formEn ?? formFr) : (formFr ?? formEn);
  if (!key || !form) return json({ error: 'not configured' }, 500);

  const headers = { 'Content-Type': 'application/json', 'X-Kit-Api-Key': key };
  const body = JSON.stringify({ email_address: email });
  try {
    // 1. créer l'abonné (ou retrouver celui qui existe), 2. l'ajouter au formulaire de la bonne langue — Kit envoie alors le mail de confirmation
    const a = await fetch(`${KIT}/subscribers`, { method: 'POST', headers, body });
    if (!a.ok && a.status !== 409) return json({ error: 'kit' }, 502);
    const b = await fetch(`${KIT}/forms/${form}/subscribers`, { method: 'POST', headers, body });
    if (!b.ok) return json({ error: 'kit' }, 502);
    return json({ ok: true });
  } catch {
    return json({ error: 'network' }, 502);
  }
};
