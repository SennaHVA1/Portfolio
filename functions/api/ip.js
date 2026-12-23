/* Cloudflare Pages Function: geeft een bezoeker zijn eigen IP-adres terug.
   Slaat niets op en logt niets. Wordt alleen aangeroepen na een klik (js/browser.js). */
export function onRequestGet({ request }) {
  const cf = request.cf || {};
  return Response.json({
    ip: request.headers.get('CF-Connecting-IP'),
    provider: cf.asOrganization || null,
    city: cf.city || null
  }, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
