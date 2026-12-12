/* aura — the contact form on contact.html.
   Posts to /api/contact on the website worker (Jing-Herbal/web, worker/index.js), which emails
   hello@jingherbal.com through Resend. Cloudflare Turnstile is used when the form carries a site
   key in data-turnstile; with none, the worker must also have no TURNSTILE_SECRET. */
(() => {
  'use strict';
  const form = document.querySelector('[data-contact]');
  if (!form) return;
  const VALID = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const msg = form.querySelector('[data-msg]');
  const btn = form.querySelector('button[type="submit"]');
  const done = document.querySelector('[data-done]');
  const sitekey = (form.dataset.turnstile || '').trim();
  let widget = null;

  const say = (t) => { msg.textContent = t; msg.hidden = !t; };

  // Turnstile, only when a site key is set
  if (sitekey) {
    window.auraTurnstileReady = () => {
      widget = window.turnstile.render(form.querySelector('[data-captcha]'), { sitekey, theme: 'light', appearance: 'interaction-only' });
    };
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=auraTurnstileReady&render=explicit';
    s.async = true; s.defer = true;
    document.head.appendChild(s);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    for (const k of Object.keys(data)) data[k] = String(data[k]).trim();

    if (!data.name) return say('Please add your name.');
    if (!VALID.test(data.email)) return say('That email doesn’t look right.');
    if (!data.message) return say('Please write a message.');
    if (sitekey) {
      data.token = widget !== null ? window.turnstile.getResponse(widget) : '';
      if (!data.token) return say('One moment, we’re checking the form is from a person. Try again in a few seconds.');
    }

    say('');
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    let ok = false;
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      ok = r.ok;
    } catch { ok = false; }
    btn.disabled = false; btn.removeAttribute('aria-busy');

    if (ok) {
      if (window.auraTrack) window.auraTrack('generate_lead', { method: 'contact_form', topic: data.topic });
      done.querySelector('[data-done-email]').textContent = data.email;
      form.hidden = true;
      done.hidden = false;
      done.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      say('That didn’t go through. Please try again, or email hello@jingherbal.com.');
      if (sitekey && widget !== null) window.turnstile.reset(widget);
    }
  });
})();
