// Resto Guru photo auto-add Worker — Cloudflare Workers KV (FREE, no card/PayPal)
// SETUP (Abhi, once, existing Cloudflare account):
// 1. Workers & Pages -> KV -> Create namespace -> name: resto-guru-photos
// 2. Workers & Pages -> Create -> Worker -> name: resto-guru-photos -> Deploy
// 3. Edit code -> delete default code -> paste this whole file -> Deploy
// 4. Worker -> Settings -> Bindings -> Add -> KV namespace:
//    Variable name: PHOTOS   KV namespace: resto-guru-photos
// 5. Settings -> Variables and Secrets -> Add: ADMIN_KEY = secret only Abhi knows
// 6. Send the worker URL (https://resto-guru-photos.<account>.workers.dev) to Muse
// Free KV limits: 1 GB storage, 100k reads/day, 1k writes/day — enough to start.
// API: POST /upload (form: photo, slug, who) | GET /list?slug= | GET /photo/<key>
//      POST /report?key= | POST /delete?key= (header x-admin-key)
const ORIGIN = 'https://avigyani.com';
function cors() {
  return {
    'Access-Control-Allow-Origin': ORIGIN,
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,x-admin-key'
  };
}
function json(o, s = 200) {
  return new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', ...cors() } });
}
function cleanSlug(v) { return String(v || '').replace(/[^a-z0-9-]/gi, '').toLowerCase().slice(0, 120); }

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors() });
    if (!env.PHOTOS) return json({ error: 'KV binding PHOTOS missing' }, 500);

    if (u.pathname === '/' ) return json({ ok: true, service: 'resto-guru-photos' });

    if (u.pathname === '/upload' && req.method === 'POST') {
      const fd = await req.formData();
      const file = fd.get('photo');
      const slug = cleanSlug(fd.get('slug'));
      const who = fd.get('who') === 'Owner' ? 'Owner' : 'Customer';
      if (!file || !slug) return json({ error: 'photo and slug required' }, 400);
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return json({ error: 'image only' }, 400);
      if (file.size > 600000) return json({ error: 'too large, compress first' }, 413);
      const existing = await env.PHOTOS.list({ prefix: slug + '/', limit: 60 });
      if (existing.keys.length >= 50) return json({ error: 'photo limit for this restaurant' }, 429);
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      const key = `${slug}/${id}-${who.toLowerCase()}`;
      const buf = await file.arrayBuffer();
      await env.PHOTOS.put(key, buf, { metadata: { who, slug, type: file.type, ts: Date.now() } });
      return json({ ok: true, key, url: u.origin + '/photo/' + key, who });
    }

    if (u.pathname === '/list') {
      const slug = cleanSlug(u.searchParams.get('slug'));
      if (!slug) return json({ photos: [] });
      const listed = await env.PHOTOS.list({ prefix: slug + '/', limit: 50 });
      return json({
        photos: listed.keys.map(k => ({
          key: k.name,
          url: u.origin + '/photo/' + k.name,
          who: (k.metadata || {}).who || 'Customer'
        }))
      });
    }

    if (u.pathname.startsWith('/photo/')) {
      const key = decodeURIComponent(u.pathname.slice(7));
      const { value, metadata } = await env.PHOTOS.getWithMetadata(key, { type: 'arrayBuffer' });
      if (!value) return new Response('not found', { status: 404, headers: cors() });
      return new Response(value, {
        headers: {
          'Content-Type': (metadata || {}).type || 'image/jpeg',
          'Cache-Control': 'public,max-age=31536000,immutable',
          ...cors()
        }
      });
    }

    if (u.pathname === '/report' && req.method === 'POST') {
      const key = u.searchParams.get('key') || '';
      if (!key) return json({ error: 'key required' }, 400);
      const rk = 'report:' + key;
      const cur = parseInt((await env.PHOTOS.get(rk)) || '0', 10);
      await env.PHOTOS.put(rk, String(cur + 1));
      return json({ ok: true, reports: cur + 1 });
    }

    if (u.pathname === '/admin/all' || u.pathname === '/admin/reports') {
      if (!env.ADMIN_KEY || req.headers.get('x-admin-key') !== env.ADMIN_KEY)
        return json({ error: 'unauthorized' }, 401);
      const listed = await env.PHOTOS.list({ limit: 1000 });
      const reports = {};
      for (const k of listed.keys) {
        if (k.name.startsWith('report:'))
          reports[k.name.slice(7)] = parseInt((await env.PHOTOS.get(k.name)) || '0', 10);
      }
      let photos = listed.keys
        .filter(k => !k.name.startsWith('report:'))
        .map(k => ({
          key: k.name,
          url: u.origin + '/photo/' + k.name,
          who: (k.metadata || {}).who || 'Customer',
          reports: reports[k.name] || 0
        }));
      if (u.pathname === '/admin/reports')
        photos = photos.filter(p => p.reports > 0).sort((a, b) => b.reports - a.reports);
      return json({ photos });
    }

    if (u.pathname === '/delete' && req.method === 'POST') {
      if (!env.ADMIN_KEY || req.headers.get('x-admin-key') !== env.ADMIN_KEY)
        return json({ error: 'unauthorized' }, 401);
      const key = u.searchParams.get('key') || '';
      await env.PHOTOS.delete(key);
      await env.PHOTOS.delete('report:' + key);
      return json({ ok: true });
    }

    return json({ error: 'not found' }, 404);
  }
};
