// Serves the site's static files, adding HTTP range support for media under /img/, and
// handles the contact form (POST /api/contact): see handleContact below.
// iPhone browsers (Safari and Chrome, both WebKit) only play <video> from a server that answers
// Range requests with 206 Partial Content; the static asset server was replying 200 with the
// whole file, so no video played on iPhone. Everything else passes straight through.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') return handleContact(request, env);
    const res = await env.ASSETS.fetch(request);
    try {
      const range = request.headers.get('Range');
      if (res.status !== 200) return res;
      if (!range) {
        const h = new Headers(res.headers);
        h.set('Accept-Ranges', 'bytes');
        return new Response(res.body, { status: 200, headers: h });
      }
      const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
      if (!m || (m[1] === '' && m[2] === '')) return res;
      const buf = await res.arrayBuffer();
      const size = buf.byteLength;
      let start, end;
      if (m[1] === '') { start = Math.max(0, size - Number(m[2])); end = size - 1; }
      else { start = Number(m[1]); end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1); }
      const h = new Headers(res.headers);
      h.set('Accept-Ranges', 'bytes');
      if (start >= size || start > end) {
        h.set('Content-Range', `bytes */${size}`);
        h.delete('Content-Length');
        return new Response(null, { status: 416, headers: h });
      }
      h.set('Content-Range', `bytes ${start}-${end}/${size}`);
      h.set('Content-Length', String(end - start + 1));
      return new Response(buf.slice(start, end + 1), { status: 206, headers: h });
    } catch {
      return env.ASSETS.fetch(request);
    }
  },
};

// ---------------------------------------------------------------------------------------------
// Contact form (contact.html, js/contact.js). Emails each message to CONTACT_TO through Resend,
// with the sender's address as Reply-To, so replying in the inbox answers them.
//   Secrets (wrangler secret put):  RESEND_API_KEY, and TURNSTILE_SECRET when Turnstile is on
//   Vars (wrangler.jsonc):          CONTACT_TO, CONTACT_FROM (an address on a domain verified in Resend)
// The page's Turnstile site key and TURNSTILE_SECRET go on and off together.
const TOPICS = ['An order', 'A question about aura', 'Stockists and wholesale', 'Press', 'A privacy request', 'Something else'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LIMITS = { name: 120, email: 200, order: 40, message: 5000 };

const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
});
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const oneLine = (s) => s.replace(/[\r\n]+/g, ' ');

async function handleContact(request, env) {
  if (request.method !== 'POST') return json(405, { ok: false, error: 'method' });
  // Same-site posts only
  const origin = request.headers.get('Origin');
  let sameSite = true;
  try { if (origin) sameSite = new URL(origin).host === new URL(request.url).host; } catch { sameSite = false; }
  if (!sameSite) return json(403, { ok: false, error: 'origin' });

  let d;
  try {
    const type = request.headers.get('Content-Type') || '';
    d = type.includes('application/json') ? await request.json() : Object.fromEntries(await request.formData());
  } catch { return json(400, { ok: false, error: 'body' }); }
  const f = {};
  for (const k of ['name', 'email', 'topic', 'order', 'message', 'company', 'token']) f[k] = String(d[k] ?? '').trim();

  // Honeypot filled: answer as if sent, send nothing
  if (f.company) return json(200, { ok: true });

  if (!f.name || !EMAIL.test(f.email) || !f.message) return json(400, { ok: false, error: 'fields' });
  for (const [k, n] of Object.entries(LIMITS)) if (f[k].length > n) return json(400, { ok: false, error: 'length' });
  if (!TOPICS.includes(f.topic)) f.topic = 'Something else';

  if (env.TURNSTILE_SECRET) {
    const v = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: f.token, remoteip: request.headers.get('CF-Connecting-IP') || '' }),
    }).then((r) => r.json()).catch(() => ({}));
    if (!v.success) return json(403, { ok: false, error: 'captcha' });
  }

  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
    console.error('contact: RESEND_API_KEY, CONTACT_TO or CONTACT_FROM not set');
    return json(503, { ok: false, error: 'config' });
  }

  const name = oneLine(f.name);
  const rows = [['Name', name], ['Email', f.email], ['About', f.topic]];
  if (f.order) rows.push(['Order', oneLine(f.order)]);
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\n${f.message}\n\n(Sent from the contact form at jingherbal.com/contact. Reply to answer ${name}.)`;
  const html = `<table style="font:14px/1.6 sans-serif;border-collapse:collapse">${rows.map(([k, v]) =>
    `<tr><td style="padding:2px 16px 2px 0;color:#666">${k}</td><td>${esc(v)}</td></tr>`).join('')}</table>
<p style="font:15px/1.6 sans-serif;white-space:pre-wrap;margin:20px 0">${esc(f.message)}</p>
<p style="font:12px/1.5 sans-serif;color:#888">Sent from the contact form at jingherbal.com/contact. Reply to answer ${esc(name)}.</p>`;

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: [env.CONTACT_TO],
      reply_to: `${name.replace(/["<>]/g, '')} <${f.email}>`,
      subject: `Contact: ${f.topic}${f.order ? ` (order ${oneLine(f.order)})` : ''}, from ${name}`.slice(0, 200),
      text,
      html,
    }),
  }).catch((e) => { console.error('contact: resend fetch failed', e); return null; });

  if (!r || !r.ok) {
    console.error('contact: resend error', r && r.status, r && await r.text().catch(() => ''));
    return json(502, { ok: false, error: 'send' });
  }
  return json(200, { ok: true });
}
