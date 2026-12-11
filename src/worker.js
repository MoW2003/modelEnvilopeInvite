// Cloudflare Worker: serves the invitation from /public and handles /api/rsvp.
// RSVPs are saved into a KV namespace bound as RSVPS (see README).
// View all replies: https://your-site.pages.dev/api/rsvp?key=YOUR_ADMIN_KEY
//   (ADMIN_KEY is an environment variable you set in the Pages project settings)

async function handlePost(request, env) {
  if (!env.RSVPS) return new Response('RSVP storage not configured', { status: 503 });

  let body;
  try { body = await request.json(); } catch { return new Response('Bad request', { status: 400 }); }

  const clean = (v, max = 500) => String(v ?? '').trim().slice(0, max);
  const entry = {
    name: clean(body.name, 120),
    attending: body.attending === 'no' ? 'no' : 'yes',
    guests: Math.max(0, Math.min(20, parseInt(body.guests, 10) || 0)),
    phone: clean(body.phone, 40),
    message: clean(body.message, 1000),
    at: new Date().toISOString(),
  };
  if (!entry.name) return new Response('Name required', { status: 400 });

  await env.RSVPS.put(`rsvp:${Date.now()}:${crypto.randomUUID().slice(0, 8)}`, JSON.stringify(entry));
  return Response.json({ ok: true });
}

async function handleGet(request, env) {
  const key = new URL(request.url).searchParams.get('key');
  if (!env.ADMIN_KEY || key !== env.ADMIN_KEY) return new Response('Not found', { status: 404 });
  if (!env.RSVPS) return new Response('RSVP storage not configured', { status: 503 });

  const rows = [];
  let cursor;
  do {
    const list = await env.RSVPS.list({ prefix: 'rsvp:', cursor });
    for (const k of list.keys) {
      const v = await env.RSVPS.get(k.name, 'json');
      if (v) rows.push(v);
    }
    cursor = list.list_complete ? undefined : list.cursor;
  } while (cursor);

  const yes = rows.filter(r => r.attending === 'yes');
  const total = yes.reduce((n, r) => n + r.guests, 0);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const html = `<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>RSVPs</title>
<style>body{font-family:system-ui;padding:20px;color:#333}table{border-collapse:collapse;width:100%;font-size:14px}
td,th{border-bottom:1px solid #ddd;padding:8px;text-align:left;vertical-align:top}th{background:#f6f1ea}</style>
<h1>RSVPs</h1>
<p><b>${yes.length}</b> replies attending · <b>${total}</b> total guests · <b>${rows.length - yes.length}</b> declined</p>
<table><tr><th>Name</th><th>Attending</th><th>Guests</th><th>Phone</th><th>Note</th><th>Received</th></tr>
${rows.map(r => `<tr><td>${esc(r.name)}</td><td>${r.attending}</td><td>${r.guests}</td><td>${esc(r.phone)}</td><td>${esc(r.message)}</td><td>${esc(r.at.slice(0, 16).replace('T', ' '))}</td></tr>`).join('')}
</table>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/rsvp') {
      if (request.method === 'POST') return handlePost(request, env);
      if (request.method === 'GET') return handleGet(request, env);
      return new Response('Method not allowed', { status: 405 });
    }
    return env.ASSETS.fetch(request);
  },
};
