// Serves the site's static files, adding HTTP range support for media under /img/, and
// handles the contact form (POST /api/contact, handleContact) and the routine quiz's result email
// (POST /api/quiz-result, handleQuizResult), and the card game's code email (POST /api/match-offer,
// handleMatchOffer), all below.
// iPhone browsers (Safari and Chrome, both WebKit) only play <video> from a server that answers
// Range requests with 206 Partial Content; the static asset server was replying 200 with the
// whole file, so no video played on iPhone. Everything else passes straight through.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') return handleContact(request, env);
    if (url.pathname === '/api/quiz-result') return handleQuizResult(request, env);
    if (url.pathname === '/api/match-offer') return handleMatchOffer(request, env);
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

// ---------------------------------------------------------------------------------------------
// Routine quiz result email (js/quiz.js). After the visitor ticks the marketing opt-in and gives an
// address, the quiz posts { email, consent: true, answers } here and Brevo sends them their routine and
// the quiz code. The list sign-up itself is separate (js/signup.js posts to the Brevo form).
//   Secret (wrangler secret put):  BREVO_API_KEY (a Brevo API key; transactional email must be active)
//   Vars (wrangler.jsonc):         QUIZ_FROM_NAME, QUIZ_FROM_EMAIL (a sender verified in Brevo)
// Nothing free-text is accepted: every answer must be one of the quiz's own values, so the endpoint
// can only ever send this one email. The code and the amounts are read from /js/data.js, the one
// place they are kept. The wording mirrors the quiz's result screen and is held to the claims
// register the same way (see the header of js/quiz.js): no botanical named, vitamin C verbatim.
const QZ = {
  when: ['am', 'pm', 'both', 'none'],
  steps: ['cleanser', 'exfoliant', 'toner', 'essence', 'serum', 'eye', 'moisturiser', 'oil', 'sunscreen', 'mask'],
  stepName: { cleanser: 'Cleanser', exfoliant: 'Exfoliant', toner: 'Toner', essence: 'Essence', serum: 'Serum', eye: 'Eye cream', moisturiser: 'Moisturiser', oil: 'Face oil', sunscreen: 'Sunscreen', mask: 'Face mask' },
  tools: ['guasha', 'roller', 'tape', 'redlight', 'microcurrent', 'massage'],
  toolName: { guasha: 'Gua sha', roller: 'Face roller', tape: 'Face tape', redlight: 'Red light therapy', microcurrent: 'Microcurrent device', massage: 'Facial massage' },
  // The drink question left the quiz on 2026-12-13; a page still cached from before may send it, so it stays readable
  drink: { water: 'water', hot: 'coffee or tea', smoothie: 'smoothie or juice', milk: 'milk' },
  // What they take at least once a week (question 3 since 2026-12-13). Kept for Brevo and Shopify; it earns no
  // points and the email says nothing about it
  take: ['collagen', 'vitc', 'zinc', 'poly', 'electro', 'ha'],
  habit: {
    easy: 'Tie it to a drink you already have each day and the habit is already there.',
    most: 'Take it at the same time each day, so it becomes a habit rather than a decision.',
    stop: 'Keep the box in sight, where you make your drinks. Take it at the same time each day, so it becomes a habit rather than a decision.',
  },
};
const fmtA = (n) => 'A$' + (Number.isInteger(n) ? n : n.toFixed(2));

// Score out of 100 and level ("rank" until 2026-12-14; the koala now follows the personality, QP below) (Tommy, 2026-12-13). The same weights as PARTS and RANKS in the
// site's js/quiz.js: change one, change the other. It scores the habits the visitor reported, never their
// skin, and aura earns no points (claims register row 40). The disclaimer is that row's wording, verbatim,
// and goes wherever the number goes. A result sent by an older copy of the quiz has no water or exercise
// answer: it gets no score, and the email and the saved result go without one.
const QS = {
  core: { sunscreen: 8, cleanser: 5, moisturiser: 5 }, otherMax: 7, // every other topical step is 1
  water: { low: 4, some: 8, good: 12, full: 15 },
  move: { rare: 0, few: 6, some: 11, most: 15 },
  sleep: { short: 3, some: 7, full: 10 },
  sun: { rare: 2, some: 6, most: 10 },
  habit: { stop: 3, most: 8, easy: 12 },
  when: { none: 0, am: 6, pm: 6, both: 8 },
  ranks: [[90, 'Skin PhD'], [75, 'Skin Expert'], [55, 'Skin Casual'], [35, 'Skin Learner'], [0, 'Skin Beginner']],
  disclaimer: 'This scores the habits you told us about, not your skin. It is not a skin assessment or health advice, and the weights are Jing’s own. aura is not counted.',
};
// The four answers a score needs beyond the routine itself. Sleep and sun cover joined on 2026-12-13, when
// every weight was rebalanced: a result from a copy of the quiz without them gets no score.
const QS_NEEDS = ['water', 'move', 'sleep', 'sun'];
function quizScore(a) {
  if (!QS_NEEDS.every((k) => Object.hasOwn(QS[k], a[k]))) return null;
  const steps = a.when === 'none' ? [] : a.steps;
  const core = steps.reduce((n, t) => n + (QS.core[t] || 0), 0);
  const tools = a.tools.length;
  const parts = [
    { id: 'steps', name: 'Topical routine', max: 25, got: core + Math.min(QS.otherMax, steps.filter((t) => !QS.core[t]).length) },
    { id: 'water', name: 'Water', max: 15, got: QS.water[a.water] },
    { id: 'move', name: 'Exercise', max: 15, got: QS.move[a.move] },
    { id: 'sleep', name: 'Sleep', max: 10, got: QS.sleep[a.sleep] },
    { id: 'sun', name: 'Sun cover', max: 10, got: QS.sun[a.sun] },
    { id: 'habit', name: 'Consistency', max: 12, got: QS.habit[a.habit] },
    { id: 'when', name: 'Morning and evening', max: 8, got: QS.when[a.when] },
    { id: 'tools', name: 'Tools', max: 5, got: tools > 1 ? 5 : tools ? 3 : 0 },
  ];
  const total = parts.reduce((n, p) => n + p.got, 0);
  const i = QS.ranks.findIndex(([min]) => total >= min);
  return { total, parts, rank: QS.ranks[i][1], level: QS.ranks.length - i, levels: QS.ranks.length };
}

// QUIZ.code, QUIZ.off and PRICE.single from the site's own js/data.js
async function quizOffer(request, env) {
  const res = await env.ASSETS.fetch(new Request(new URL('/js/data.js', request.url)));
  if (!res.ok) return null;
  const src = await res.text();
  const q = /const QUIZ\s*=\s*\{\s*code:\s*'([^']*)',\s*off:\s*([\d.]+)/.exec(src);
  const p = /const PRICE\s*=\s*\{\s*single:\s*([\d.]+)/.exec(src);
  if (!q || !p || !q[1]) return null;
  const off = Number(q[2]), single = Number(p[1]);
  if (!(off > 0) || !(single > off)) return null;
  return { code: q[1], off, single, total: single - off };
}

// Skincare personality (Tommy, 2026-12-14): the same fifteen names, lines and rules as PERSONA and personaOf in
// the site's js/quiz.js, first match wins: change one, change the other. It earns no points and says nothing
// about skin. Each has its own koala at img/quiz/koala-<id>.png, the one the email shows since that day.
const QP = {
  allrounder: ['The All-Rounder', 'No weak spots.'],
  biohacker: ['The Biohacker', 'You optimise everything.'],
  stacker: ['The Supplement Stacker', 'Your mornings have a line-up.'],
  gadget: ['The Gadget Lover', 'If it lights up or rolls, you own it.'],
  collector: ['The Product Collector', 'Your bathroom is practically a Sephora.'],
  essentialist: ['The Essentialist', 'Three steps. The right three.'],
  shade: ['The Shade Seeker', 'You know where the sun is at all times.'],
  athlete: ['The Athlete', 'Your routine starts with your trainers.'],
  hydrator: ['The Hydrator', 'Two litres down before lunch.'],
  ritualist: ['The Ritualist', 'Consistency is your superpower.'],
  freespirit: ['The Free Spirit', 'You start strong. Every time.'],
  sleeper: ['The Sleeping Beauty', 'Eight hours is non-negotiable.'],
  nightowl: ['The Night Owl', 'Your routine starts when the day ends.'],
  earlybird: ['The Early Bird', 'Done before the kettle boils.'],
  minimalist: ['The Minimalist', 'Less is more.'],
};
function quizPersona(a, sc) {
  const s = a.when === 'none' ? [] : a.steps, steps = s.length;
  const tools = a.tools.length, takes = (a.take || []).length;
  const tech = a.tools.some((t) => t === 'redlight' || t === 'microcurrent');
  const core = Object.keys(QS.core).every((t) => s.includes(t));
  const id = sc.parts.every((p) => p.got / p.max >= .75) ? 'allrounder'
    : tools >= 3 || (tech && takes >= 2) ? 'biohacker'
    : takes >= 3 ? 'stacker'
    : tools >= 2 ? 'gadget'
    : steps >= 6 ? 'collector'
    : core && steps <= 4 ? 'essentialist'
    : a.sun === 'most' && s.includes('sunscreen') ? 'shade'
    : a.move === 'most' ? 'athlete'
    : a.water === 'full' ? 'hydrator'
    : a.habit === 'easy' && (a.when === 'both' || steps >= 3) ? 'ritualist'
    : a.habit === 'stop' ? 'freespirit'
    : a.sleep === 'full' ? 'sleeper'
    : a.when === 'pm' ? 'nightowl'
    : a.when === 'am' ? 'earlybird'
    : 'minimalist';
  return { id, name: QP[id][0], line: QP[id][1] };
}

function quizEmail(a, offer, site) {
  const topical = a.when === 'none' ? [] : QZ.steps.filter((t) => a.steps.includes(t));
  const tools = QZ.tools.filter((t) => a.tools.includes(t));
  const drink = QZ.drink[a.drink];
  const n = topical.length, m = tools.length;
  // Tommy, 2026-12-14, as on the quiz's result screen: the heading is "Your skin routine" whatever the answers,
  // aura is out of the routine table, and "Your next step." heads aura's own block below it.
  const title = 'Your skin routine';
  const next = 'Your next step.';
  const has = [n ? `${n} topical ${n === 1 ? 'step' : 'steps'}` : '', m ? `${m} ${m === 1 ? 'tool' : 'tools'}` : ''].filter(Boolean).join(' and ');
  const lede = has
    ? `Your routine has ${has}. aura is ingested, so it can sit alongside any of them, at any time.${a.when === 'both' ? ' Pick morning or evening and keep to it.' : ''}`
    : 'No routine yet. aura is ingested, so it does not need one: one stick, once a day.';
  const num = (i) => String(i).padStart(2, '0');
  const rows = [
    ...topical.map((t, i) => [`${num(i + 1)} · Topical`, QZ.stepName[t]]),
    ...tools.map((t, i) => [`${num(n + i + 1)} · Tool`, QZ.toolName[t]]),
  ];
  const auraNum = 'Ingested · Any time';
  const how = `One stick, stirred into at least 250 mL of ${drink || 'water or another drink'}. About a minute.`;
  const notes = [
    ['Keeping it up', QZ.habit[a.habit]],
    ['What is in a stick', 'Each stick has 60 mg of vitamin C. Vitamin C contributes to normal collagen formation for the normal function of skin.'],
    ['When to judge it', 'Take it daily and assess at 8–12 weeks. That is when to judge it, not a promise of what you’ll see.'],
  ];
  const offerLine = `${fmtA(offer.single)} less ${fmtA(offer.off)}: ${fmtA(offer.total)} for one box.`;
  const terms = 'One-time orders of one box, once per customer, during the pre-sale. It does not add to other codes. Not for Every 30 days.';
  const why = 'You are getting this because you took the Skin Persona quiz at jingherbal.com and asked for the Jing letter. To stop hearing from us, reply to this email with “unsubscribe”.';
  const link = `${site}/aura?utm_source=brevo&utm_medium=email&utm_campaign=quiz-result`;
  const sc = quizScore(a);
  const subject = sc
    ? `Your skin routine score: ${sc.total} out of 100, and ${fmtA(offer.off)} off your first box`
    : `Your routine, and ${fmtA(offer.off)} off your first box`;
  const who = sc ? quizPersona(a, sc) : null;
  const pre = sc ? `${sc.total} out of 100. Level ${sc.level} of ${sc.levels}: The ${sc.rank}. ${who.name}. ${lede}` : lede;

  const text = [
    ...(sc ? [
      `Your skin routine score: ${sc.total} out of 100`, `Level ${sc.level} of ${sc.levels}: The ${sc.rank}`,
      `Your skin persona: ${who.name}. ${who.line}`, '',
      ...sc.parts.map((p) => `${p.name}: ${p.got} / ${p.max}`), '', QS.disclaimer, '',
    ] : []),
    title, '', lede, '',
    ...rows.map(([k, v]) => `${k}: ${v}`),
    ...(rows.length ? [''] : []), next, '', `aura. ${auraNum}. ${how}`,
    ...(n + m ? ['', 'A step added, not a step replaced.'] : []),
    '', ...notes.map(([k, v]) => `${k}. ${v}`),
    '', `Your code: ${offer.code}`, `${fmtA(offer.off)} off your first box. ${offerLine}`, link,
    '', terms, '', why, '', 'Jing · jingherbal.com',
  ].join('\n');

  const sans = "font-family:Helvetica,Arial,sans-serif", serif = "font-family:Georgia,'Times New Roman',serif", mono = "font-family:'Courier New',Courier,monospace";
  const label = `${mono};font-size:11px;line-height:1.4;letter-spacing:1.3px;text-transform:uppercase`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#f3f1ea;color:#1a1a14">
<div style="display:none;max-height:0;overflow:hidden">${esc(pre)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f1ea"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#faf9f5">
<tr><td><a href="${link}"><img src="${site}/img/email/aura-email-banner-tradition-1200.jpg" width="600" alt="aura, by Jing. Trusted by tradition. Backed by modern science." style="display:block;width:100%;height:auto;border:0"></a></td></tr>
${sc ? `<tr><td style="padding:32px 28px 0">
<p style="margin:0;${label};color:#4a4a3a">Your skin routine score</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td valign="bottom" style="padding:10px 0 0">
<p style="margin:0;${serif};font-size:84px;line-height:1;color:#A3512F">${sc.total}<span style="${mono};font-size:14px;letter-spacing:1.3px;color:#4a4a3a"> / 100</span></p>
<p style="margin:14px 0 0;${label};color:#4a4a3a">Level ${sc.level} of ${sc.levels}</p>
<p style="margin:4px 0 0;${serif};font-size:30px;line-height:1.1;color:#1a1a14">The ${esc(sc.rank)}</p>
</td>
<td valign="bottom" align="right" width="132"><img src="${site}/img/quiz/koala-${who.id}.png" width="124" height="124" alt="" style="display:block;border:0"></td>
</tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;background:#f0ede4"><tr><td style="padding:16px 18px">
<p style="margin:0;${label};color:#4a4a3a">Your skin persona</p>
<p style="margin:6px 0 0;${serif};font-size:24px;line-height:1.15;color:#1a1a14">${esc(who.name)}</p>
<p style="margin:6px 0 0;${sans};font-size:15px;line-height:1.45;color:#4a4a3a">${esc(who.line)}</p>
</td></tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px">
${sc.parts.map((p) => { const pct = Math.round((p.got / p.max) * 100); return `<tr>
<td width="38%" style="padding:6px 0;${sans};font-size:14.5px;line-height:1.3;color:#1a1a14">${esc(p.name)}</td>
<td style="padding:6px 10px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e6e2d7"><tr>${pct ? `<td width="${pct}%" style="height:6px;background:#A3512F;font-size:0;line-height:0">&nbsp;</td>` : ''}${pct < 100 ? '<td style="height:6px;font-size:0;line-height:0">&nbsp;</td>' : ''}</tr></table></td>
<td width="62" align="right" style="padding:6px 0;${mono};font-size:12px;color:#4a4a3a;white-space:nowrap">${p.got} / ${p.max}</td>
</tr>`; }).join('\n')}
</table>
<p style="margin:14px 0 0;${sans};font-size:12.5px;line-height:1.5;color:#4a4a3a">${esc(QS.disclaimer)}</p>
</td></tr>` : ''}
<tr><td style="padding:32px 28px 8px">
<h1 style="margin:0;${serif};font-weight:400;font-size:30px;line-height:1.15;color:#1a1a14">${esc(title)}</h1>
<p style="margin:14px 0 0;${sans};font-size:16px;line-height:1.5;color:#4a4a3a">${esc(lede)}</p>
</td></tr>
<tr><td style="padding:16px 28px 0">
${rows.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #d9d5c9;background:#ffffff">
${rows.map(([k, v], i) => `<tr><td style="padding:12px 16px;${i < rows.length - 1 ? 'border-bottom:1px solid #e6e2d7;' : ''}${serif};font-size:19px;line-height:1.2">${esc(v)}</td><td align="right" style="padding:12px 16px;${i < rows.length - 1 ? 'border-bottom:1px solid #e6e2d7;' : ''}${label};color:#4a4a3a;white-space:nowrap">${esc(k)}</td></tr>`).join('\n')}
</table>` : ''}
<h2 style="margin:${rows.length ? '30px' : '14px'} 0 14px;${serif};font-weight:400;font-size:30px;line-height:1.15;color:#1a1a14">${esc(next)}</h2>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:16px;background:#A3512F;color:#faf9f5">
<p style="margin:0;${label};color:#faf9f5">${esc(auraNum)}</p>
<p style="margin:6px 0 0;${sans};font-weight:700;font-size:24px;line-height:1.1;color:#faf9f5">aura</p>
<p style="margin:6px 0 0;${sans};font-size:15px;line-height:1.45;color:#faf9f5">${esc(how)}</p>
</td></tr></table>
${n + m ? `<p style="margin:14px 0 0;${serif};font-style:italic;font-size:16px;line-height:1.35;color:#8A4530">A step added, not a step replaced.</p>` : ''}
</td></tr>
<tr><td style="padding:10px 28px 0">
${notes.map(([k, v]) => `<p style="margin:14px 0 0;${label};color:#1a1a14">${esc(k)}</p><p style="margin:3px 0 0;${sans};font-size:15px;line-height:1.5;color:#4a4a3a">${esc(v)}</p>`).join('\n')}
</td></tr>
<tr><td style="padding:26px 28px 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px dashed #A3512F;background:#ffffff"><tr>
<td style="padding:14px 16px;${sans}"><p style="margin:0;font-size:15px;font-weight:700;color:#1a1a14">${fmtA(offer.off)} off your first box</p><p style="margin:3px 0 0;font-size:13px;color:#4a4a3a">${esc(offerLine)}</p></td>
<td align="right" style="padding:14px 16px;${mono};font-size:17px;letter-spacing:1.5px;color:#8A4530;white-space:nowrap">${esc(offer.code)}</td>
</tr></table>
</td></tr>
<tr><td style="padding:14px 28px 0">
<a href="${link}" style="display:block;padding:18px 20px;background:#A3512F;color:#faf9f5;text-align:center;text-decoration:none;${label};font-size:13px">Use my code · ${fmtA(offer.total)} &rarr;</a>
<p style="margin:12px 0 0;${sans};font-size:12.5px;line-height:1.5;color:#4a4a3a;text-align:center">Enter ${esc(offer.code)} at checkout. ${esc(terms)}</p>
</td></tr>
<tr><td style="padding:28px 28px 32px">
<p style="margin:0;padding-top:18px;border-top:1px solid #e6e2d7;${sans};font-size:12px;line-height:1.5;color:#4a4a3a">${esc(why)}</p>
<p style="margin:8px 0 0;${sans};font-size:12px;line-height:1.5;color:#4a4a3a">Jing · <a href="${site}" style="color:#4a4a3a">jingherbal.com</a> · <a href="${site}/privacy" style="color:#4a4a3a">Privacy</a></p>
</td></tr>
</table></td></tr></table></body></html>`;
  return { subject, text, html };
}

async function handleQuizResult(request, env) {
  if (request.method !== 'POST') return json(405, { ok: false, error: 'method' });
  const origin = request.headers.get('Origin');
  let sameSite = true;
  try { if (origin) sameSite = new URL(origin).host === new URL(request.url).host; } catch { sameSite = false; }
  if (!sameSite) return json(403, { ok: false, error: 'origin' });

  let d;
  try { d = await request.json(); } catch { return json(400, { ok: false, error: 'body' }); }
  const email = String(d?.email ?? '').trim();
  if (!EMAIL.test(email) || email.length > 200) return json(400, { ok: false, error: 'email' });
  // No opt-in, no email
  if (d.consent !== true) return json(400, { ok: false, error: 'consent' });

  const src = d.answers && typeof d.answers === 'object' ? d.answers : {};
  const list = (v, allowed) => [...new Set(Array.isArray(v) ? v.filter((x) => allowed.includes(x)) : [])];
  const a = { when: src.when, habit: src.habit, steps: list(src.steps, QZ.steps), tools: list(src.tools, QZ.tools), take: list(src.take, QZ.take) };
  if (Object.hasOwn(QZ.drink, src.drink)) a.drink = src.drink;
  // Water, exercise, sleep and sun cover (the score): kept only when all four are the quiz's own values
  if (QS_NEEDS.every((k) => Object.hasOwn(QS[k], src[k]))) QS_NEEDS.forEach((k) => { a[k] = src[k]; });
  if (!QZ.when.includes(a.when) || !Object.hasOwn(QZ.habit, a.habit)) return json(400, { ok: false, error: 'answers' });

  // Two jobs, neither waiting on the other: the email (Brevo) and the copy kept on the Shopify customer
  const [mailed, saved, brevo] = await Promise.all([
    sendQuizEmail(request, env, email, a),
    saveQuizToShopify(env, email, a).catch((e) => { console.error('quiz-result: shopify save failed', e); return false; }),
    tagBrevoContact(env, email, a).catch((e) => { console.error('quiz-result: brevo contact failed', e); return { tagged: false, listed: false }; }),
  ]);
  // `ok` is the email, which is what the page tells the visitor about; `saved` is the Shopify copy
  return json(mailed === true ? 200 : mailed, { ok: mailed === true, saved, tagged: brevo.tagged, listed: brevo.listed, fields: brevo.fields });
}

// Sends the email. true when sent, otherwise the HTTP status to answer with.
async function sendQuizEmail(request, env, email, a) {
  if (!env.BREVO_API_KEY || !env.QUIZ_FROM_EMAIL) {
    console.error('quiz-result: BREVO_API_KEY or QUIZ_FROM_EMAIL not set');
    return 503;
  }
  const offer = await quizOffer(request, env).catch(() => null);
  if (!offer) { console.error('quiz-result: no QUIZ code or PRICE in js/data.js'); return 503; }

  const mail = quizEmail(a, offer, new URL(request.url).origin);
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: env.QUIZ_FROM_NAME || 'Jing', email: env.QUIZ_FROM_EMAIL },
      replyTo: { email: env.QUIZ_FROM_EMAIL },
      to: [{ email }],
      subject: mail.subject,
      htmlContent: mail.html,
      textContent: mail.text,
      tags: ['quiz-result'],
    }),
  }).catch((e) => { console.error('quiz-result: brevo fetch failed', e); return null; });

  if (!r || !r.ok) {
    console.error('quiz-result: brevo error', r && r.status, r && await r.text().catch(() => ''));
    return 502;
  }
  return true;
}

// Score and rank on the Brevo contact (Tommy, 2026-12-13), so the letter can be sent by rank. Three contact
// attributes: QUIZ_SCORE (number), QUIZ_RANK (text) and QUIZ_DATE (date), and since question 3 changed QUIZ_TAKES
// (text: what they take at least once a week, as the quiz's own keys, or "none"). The contact is updated, or made if
// the sign-up form has not landed yet; it is put on no list here (js/signup.js does that, with the opt-in).
// If Brevo answers 400 the attributes are probably not there yet: they are made once and the save retried.
// The Brevo list every quiz completer goes on (Tommy, 2026-12-13: a new list called "aura quiz"). Found by
// name, and made the first time in the account's first folder; the id is remembered while the worker is warm.
// Only people who ticked the opt-in reach this worker, so nobody is listed without it.
const QUIZ_LIST = 'aura quiz';
let quizListId = null;
let quizFieldsReady = false;
async function findQuizList(headers) {
  if (quizListId) return quizListId;
  const get = async (path) => { const r = await fetch(`https://api.brevo.com/v3/contacts/${path}`, { headers }); return r.ok ? r.json() : null; };
  for (let offset = 0; offset < 500; offset += 50) {
    const page = await get(`lists?limit=50&offset=${offset}`);
    const lists = (page && page.lists) || [];
    const hit = lists.find((l) => String(l.name).trim().toLowerCase() === QUIZ_LIST);
    if (hit) return (quizListId = hit.id);
    if (lists.length < 50) break;
  }
  const folders = await get('folders?limit=10&offset=0');
  let folderId = folders && folders.folders && folders.folders[0] && folders.folders[0].id;
  if (!folderId) {
    const f = await fetch('https://api.brevo.com/v3/contacts/folders', { method: 'POST', headers, body: JSON.stringify({ name: 'Jing' }) });
    folderId = f.ok ? (await f.json()).id : null;
  }
  if (!folderId) return null;
  const made = await fetch('https://api.brevo.com/v3/contacts/lists', { method: 'POST', headers, body: JSON.stringify({ name: QUIZ_LIST, folderId }) });
  if (!made.ok) { console.error('quiz-result: brevo list not made', made.status, await made.text().catch(() => '')); return null; }
  return (quizListId = (await made.json()).id);
}

async function tagBrevoContact(env, email, a) {
  const sc = quizScore(a);
  if (!env.BREVO_API_KEY || !sc) return { tagged: false, listed: false };
  const headers = { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' };
  // A list that cannot be found or made never holds up the score and answers
  const listId = await findQuizList(headers).catch((e) => { console.error('quiz-result: brevo list lookup failed', e); return null; });
  // Every answer (Tommy, 2026-12-13: "yes add the answers to brevo"), as the quiz's own keys; lists are joined
  // with ", " and an empty list is "none"
  const many = (v) => (v && v.length ? v.join(', ') : 'none');
  const answers = {
    QUIZ_WHEN: a.when, QUIZ_STEPS: many(a.when === 'none' ? [] : a.steps), QUIZ_TAKES: many(a.take), QUIZ_WATER: a.water,
    QUIZ_TOOLS: many(a.tools), QUIZ_MOVE: a.move, QUIZ_SLEEP: a.sleep, QUIZ_SUN: a.sun, QUIZ_HABIT: a.habit,
  };
  const save = () => fetch('https://api.brevo.com/v3/contacts', {
    method: 'POST', headers,
    body: JSON.stringify({ email, updateEnabled: true, ...(listId ? { listIds: [listId] } : {}), attributes: { QUIZ_SCORE: sc.total, QUIZ_RANK: sc.rank, QUIZ_DATE: new Date().toISOString().slice(0, 10), ...answers } }),
  });
  // Make sure every field exists before saving (2026-12-13): Brevo does not reliably refuse a field it does not
  // know, so the old "save, and make the fields on a 400" could drop answers without saying so. The account's
  // fields are read once while the worker is warm and only the missing ones are made.
  const wanted = [['QUIZ_SCORE', 'float'], ['QUIZ_RANK', 'text'], ['QUIZ_DATE', 'date'], ...Object.keys(answers).map((k) => [k, 'text'])];
  let fields = quizFieldsReady;
  if (!fields) {
    const have = await fetch('https://api.brevo.com/v3/contacts/attributes', { headers }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    const names = new Set(((have && have.attributes) || []).map((x) => String(x.name).toUpperCase()));
    const made = await Promise.all(wanted.filter(([name]) => !names.has(name)).map(([name, type]) =>
      fetch(`https://api.brevo.com/v3/contacts/attributes/normal/${name}`, { method: 'POST', headers, body: JSON.stringify({ type }) }).then((x) => x.ok).catch(() => false)));
    fields = quizFieldsReady = !!have && made.every(Boolean);
  }
  const r = await save();
  // Read the contact back so the reply can say how many of the fields Brevo actually holds
  let kept = 0;
  if (r.ok) {
    const back = await fetch(`https://api.brevo.com/v3/contacts/${encodeURIComponent(email)}`, { headers }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    const at = (back && back.attributes) || {};
    kept = wanted.filter(([name]) => at[name] !== undefined && at[name] !== null && at[name] !== '').length;
  }
  if (!r.ok) { console.error('quiz-result: brevo contact error', r.status, await r.text().catch(() => '')); return { tagged: false, listed: false }; }
  return { tagged: true, listed: !!listId, fields: `${kept}/${wanted.length}` };
}

// ---------------------------------------------------------------------------------------------
// Quiz result on the Shopify customer, for the "Quiz" page in the customer account
// (05-Growth/Web/shop-app/extensions/quiz). The answers are written to the customer metafield
// jing.quiz_result (JSON) on the customer with that email. If there is no such customer, one is
// made with the email and the tag "quiz" and nothing else: no name, and Shopify's own marketing
// consent is left unset (the opt-in is for the Brevo letter, and setting it here could start
// Shopify's own marketing emails). A later quiz replaces the earlier result.
//   Secret (wrangler secret put):  SHOPIFY_CLIENT_SECRET (the "Jing account" app's secret)
//   Vars (wrangler.jsonc):         SHOPIFY_SHOP, SHOPIFY_CLIENT_ID, SHOPIFY_API_VERSION
// The app needs the Admin scopes read_customers and write_customers, and protected customer data
// access that covers email. With any of these missing the save is skipped and the email still goes.
let shopToken = { value: '', until: 0 };

async function shopifyToken(env) {
  if (shopToken.value && Date.now() < shopToken.until) return shopToken.value;
  const r = await fetch(`https://${env.SHOPIFY_SHOP}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: env.SHOPIFY_CLIENT_ID, client_secret: env.SHOPIFY_CLIENT_SECRET }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error(`token ${r.status}`);
  // Tokens last about a day; refresh well before that
  shopToken = { value: j.access_token, until: Date.now() + Math.min((j.expires_in || 3600) - 300, 6 * 3600) * 1000 };
  return shopToken.value;
}

async function shopifyGql(env, query, variables) {
  const r = await fetch(`https://${env.SHOPIFY_SHOP}/admin/api/${env.SHOPIFY_API_VERSION || '2026-10'}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': await shopifyToken(env) },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errors) throw new Error(`graphql ${r.status} ${JSON.stringify(j.errors || '').slice(0, 300)}`);
  return j.data;
}

async function saveQuizToShopify(env, email, a) {
  if (!env.SHOPIFY_SHOP || !env.SHOPIFY_CLIENT_ID || !env.SHOPIFY_CLIENT_SECRET) return false;
  // The address goes into a search string, so only plainly safe ones are looked up
  if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+$/.test(email)) return false;
  // v 3 (v 2 before sleep and sun cover): the score's answers, score, level (1 to 5) and the points per part. The account page shows
  // what is saved here, so a result keeps the score it was given even if the weights change later.
  // Since 2026-12-28 also persona { id, name, line }, still v 3: results saved before then have none.
  const sc = quizScore(a);
  const value = JSON.stringify({
    v: sc ? 3 : 1, at: new Date().toISOString(), when: a.when, steps: a.steps, ...(a.drink ? { drink: a.drink } : {}), take: a.take, tools: a.tools, habit: a.habit,
    ...(sc ? { water: a.water, move: a.move, sleep: a.sleep, sun: a.sun, score: sc.total, level: sc.level, parts: Object.fromEntries(sc.parts.map((p) => [p.id, p.got])), persona: quizPersona(a, sc) } : {}),
  });
  const field = { namespace: 'jing', key: 'quiz_result', type: 'json', value };

  const found = await shopifyGql(env, 'query($q: String!) { customers(first: 1, query: $q) { nodes { id } } }', { q: `email:"${email}"` });
  const id = found?.customers?.nodes?.[0]?.id;
  if (id) {
    const d = await shopifyGql(env,
      'mutation($m: [MetafieldsSetInput!]!) { metafieldsSet(metafields: $m) { userErrors { field message } } }',
      { m: [{ ownerId: id, ...field }] });
    const errs = d?.metafieldsSet?.userErrors || [];
    if (errs.length) throw new Error(`metafieldsSet ${JSON.stringify(errs).slice(0, 300)}`);
    return true;
  }
  const d = await shopifyGql(env,
    'mutation($input: CustomerInput!) { customerCreate(input: $input) { customer { id } userErrors { field message } } }',
    { input: { email, tags: ['quiz'], metafields: [field] } });
  const errs = d?.customerCreate?.userErrors || [];
  if (errs.length) throw new Error(`customerCreate ${JSON.stringify(errs).slice(0, 300)}`);
  return true;
}

// ---------------------------------------------------------------------------------------------
// Card game code email (js/match.js on /aura, Tommy 2026-12-18). After the visitor ticks the marketing
// opt-in and gives an address, the page posts { email, consent: true } here and Brevo sends them the code.
// The list sign-up itself is separate (js/signup.js posts to the Brevo form). The code and the percentage
// are read from MATCH in /js/data.js, the one place they are kept. Same secret and sender as the quiz.
async function matchOffer(request, env) {
  const res = await env.ASSETS.fetch(new Request(new URL('/js/data.js', request.url)));
  if (!res.ok) return null;
  const m = /const MATCH\s*=\s*\{\s*code:\s*'([^']*)',\s*pct:\s*([\d.]+)/.exec(await res.text());
  return m && m[1] ? { code: m[1], pct: Number(m[2]) } : null;
}

// The Brevo list every card-game player goes on (Tommy, 2026-12-18: "these contacts should be added to a new list
// on Brevo"). Found by name, and made the first time in the account's first folder, as the quiz list is. Only
// people who ticked the opt-in reach this endpoint, so nobody is listed without it.
const MATCH_LIST = 'aura card game';
let matchListId = null;
async function findMatchList(headers) {
  if (matchListId) return matchListId;
  const get = async (path) => { const r = await fetch(`https://api.brevo.com/v3/contacts/${path}`, { headers }); return r.ok ? r.json() : null; };
  for (let offset = 0; offset < 500; offset += 50) {
    const page = await get(`lists?limit=50&offset=${offset}`);
    const lists = (page && page.lists) || [];
    const hit = lists.find((l) => String(l.name).trim().toLowerCase() === MATCH_LIST);
    if (hit) return (matchListId = hit.id);
    if (lists.length < 50) break;
  }
  const folders = await get('folders?limit=10&offset=0');
  const folderId = folders && folders.folders && folders.folders[0] && folders.folders[0].id;
  if (!folderId) return null;
  const made = await fetch('https://api.brevo.com/v3/contacts/lists', { method: 'POST', headers, body: JSON.stringify({ name: MATCH_LIST, folderId }) });
  if (!made.ok) { console.error('match-offer: brevo list not made', made.status, await made.text().catch(() => '')); return null; }
  return (matchListId = (await made.json()).id);
}
async function listMatchContact(env, email) {
  const headers = { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' };
  const listId = await findMatchList(headers);
  if (!listId) return false;
  const r = await fetch('https://api.brevo.com/v3/contacts', { method: 'POST', headers, body: JSON.stringify({ email, updateEnabled: true, listIds: [listId] }) });
  if (!r.ok) { console.error('match-offer: brevo contact error', r.status, await r.text().catch(() => '')); return false; }
  return true;
}

async function handleMatchOffer(request, env) {
  if (request.method !== 'POST') return json(405, { ok: false, error: 'method' });
  const origin = request.headers.get('Origin');
  let sameSite = true;
  try { if (origin) sameSite = new URL(origin).host === new URL(request.url).host; } catch { sameSite = false; }
  if (!sameSite) return json(403, { ok: false, error: 'origin' });
  let d;
  try { d = await request.json(); } catch { return json(400, { ok: false, error: 'body' }); }
  const email = String(d?.email ?? '').trim();
  if (!EMAIL.test(email) || email.length > 200) return json(400, { ok: false, error: 'email' });
  if (d.consent !== true) return json(400, { ok: false, error: 'consent' });
  if (!env.BREVO_API_KEY || !env.QUIZ_FROM_EMAIL) { console.error('match-offer: BREVO_API_KEY or QUIZ_FROM_EMAIL not set'); return json(503, { ok: false }); }
  const offer = await matchOffer(request, env).catch(() => null);
  if (!offer) { console.error('match-offer: no MATCH code in js/data.js'); return json(503, { ok: false }); }

  const site = new URL(request.url).origin;
  const link = `${site}/aura?match=won&utm_source=brevo&utm_medium=email&utm_campaign=card-game`;
  const subject = `You won an extra ${offer.pct}% off aura`;
  const terms = `An extra ${offer.pct}% off at checkout, on top of the pre-sale price. One use per customer.`;
  const why = 'You are getting this because you played the card game at jingherbal.com and asked for the Jing letter. To stop hearing from us, reply to this email with “unsubscribe”.';
  const text = [subject, '', `Your code: ${offer.code}`, terms, '', `Shop aura: ${link}`, '', why, '', 'Jing · jingherbal.com'].join('\n');
  const sans = 'font-family:Helvetica,Arial,sans-serif', serif = "font-family:Georgia,'Times New Roman',serif", mono = "font-family:'Courier New',Courier,monospace";
  const label = `${mono};font-size:11px;line-height:1.4;letter-spacing:1.3px;text-transform:uppercase`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#f3f1ea;color:#1a1a14">
<div style="display:none;max-height:0;overflow:hidden">Your code ${esc(offer.code)}: an extra ${offer.pct}% off at checkout.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f1ea"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#faf9f5">
<tr><td><a href="${link}"><img src="${site}/img/email/aura-email-banner-tradition-1200.jpg" width="600" alt="aura, by Jing. Trusted by tradition. Backed by modern science." style="display:block;width:100%;height:auto;border:0"></a></td></tr>
<tr><td style="padding:32px 28px 0">
<p style="margin:0;${label};color:#A3512F">You matched 3</p>
<h1 style="margin:10px 0 0;${serif};font-weight:400;font-size:32px;line-height:1.15;color:#1a1a14">You won an extra ${offer.pct}% off.</h1>
</td></tr>
<tr><td style="padding:22px 28px 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px dashed #A3512F;background:#ffffff"><tr>
<td style="padding:16px 18px;${sans}"><p style="margin:0;font-size:15px;font-weight:700;color:#1a1a14">Your code</p><p style="margin:3px 0 0;font-size:13px;color:#4a4a3a">${esc(terms)}</p></td>
<td align="right" style="padding:16px 18px;${mono};font-size:20px;letter-spacing:1.5px;color:#8A4530;white-space:nowrap">${esc(offer.code)}</td>
</tr></table>
</td></tr>
<tr><td style="padding:14px 28px 0">
<a href="${link}" style="display:block;padding:18px 20px;background:#A3512F;color:#faf9f5;text-align:center;text-decoration:none;${label};font-size:13px">Shop aura &rarr;</a>
<p style="margin:12px 0 0;${sans};font-size:12.5px;line-height:1.5;color:#4a4a3a;text-align:center">The link adds your code at checkout. Or enter ${esc(offer.code)} yourself.</p>
</td></tr>
<tr><td style="padding:28px 28px 32px">
<p style="margin:0;padding-top:18px;border-top:1px solid #e6e2d7;${sans};font-size:12px;line-height:1.5;color:#4a4a3a">${esc(why)}</p>
<p style="margin:8px 0 0;${sans};font-size:12px;line-height:1.5;color:#4a4a3a">Jing · <a href="${site}" style="color:#4a4a3a">jingherbal.com</a> · <a href="${site}/privacy" style="color:#4a4a3a">Privacy</a></p>
</td></tr>
</table></td></tr></table></body></html>`;

  // Two jobs, neither waiting on the other: the code email and the "aura card game" list
  const [r, listed] = await Promise.all([
    fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        sender: { name: env.QUIZ_FROM_NAME || 'Jing', email: env.QUIZ_FROM_EMAIL },
        replyTo: { email: env.QUIZ_FROM_EMAIL },
        to: [{ email }], subject, htmlContent: html, textContent: text, tags: ['card-game'],
      }),
    }).catch((e) => { console.error('match-offer: brevo fetch failed', e); return null; }),
    listMatchContact(env, email).catch((e) => { console.error('match-offer: brevo list failed', e); return false; }),
  ]);
  if (!r || !r.ok) {
    console.error('match-offer: brevo error', r && r.status, r && await r.text().catch(() => ''));
    return json(502, { ok: false, listed });
  }
  return json(200, { ok: true, listed });
}
