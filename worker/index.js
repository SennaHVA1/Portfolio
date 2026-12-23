/* Cloudflare Worker. De site zelf zijn gewone bestanden uit dist/; alleen /api/ip is code.
   /api/ip geeft een bezoeker zijn eigen IP-adres terug, na een klik (js/browser.js).
   Slaat niets op en logt niets. */
export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/ip') return env.ASSETS.fetch(request);
    if (request.method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET' } });
    const cf = request.cf || {};
    return Response.json({
      ip: request.headers.get('CF-Connecting-IP'),
      provider: cf.asOrganization || null,
      city: cf.city || null
    }, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  }
};
