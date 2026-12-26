/* aura — Google Analytics 4, the Meta Pixel and Microsoft Clarity, with one cookie notice.
   Off until HOSTS lists the live domain, so drafts and previews send nothing.
   Opt-out (decided 2026-09-30): tracking runs by default. No popup: a small line in the footer
   says so, with an Opt out link that stops it at once (remembered per browser).
   Visitors whose time zone is in Europe (EU/EEA/UK rules) get the opt-in version instead: nothing
   runs until Accept. Browsers sending Global Privacy Control start opted out.
   Events (GA4 name → Meta name):
     page views (automatic)            → PageView
     view_item      (shop seen)        → ViewContent
     add_to_cart                       → AddToCart
     begin_checkout                    → InitiateCheckout
     sign_up        (each email form)  → Lead
     select_content (recipe cards)     → (GA4 only)
   Purchases happen on the checkout platform; track them there (Shopify's Google & YouTube
   and Facebook & Instagram apps) with the same GA4 property and the same pixel.
   Google Tag Manager (added 2026-12-21): loads only while tracking is on, like the Meta Pixel,
   after Consent Mode is set. Every auraTrack event is also pushed to the dataLayer as
   { event: name, ...params } for GTM triggers. Do not add GA4 or the Meta Pixel inside GTM:
   both already run from this file and would count twice. Any other tag added in GTM (TikTok,
   etc.) must be named on the privacy page first.
   TikTok (2026-12-21): the pixel itself is a GTM tag (page views); the events below are sent
   from here with ttq.track once GTM has loaded it, so TikTok and Meta get the same events.
   Microsoft Clarity (added 2026-12-21): session recordings and heatmaps. Loads only while
   tracking is on, like the Meta Pixel; off until CLARITY_ID is set. Consent is passed with
   Clarity's Consent API v2 (analytics granted, ads always denied: we run no Microsoft ads).
   Opting out sends 'denied', which ends the recording and clears Clarity's cookies.
   Set masking to Strict in the Clarity dashboard so form fields and emails are never recorded. */
(() => {
  'use strict';
  const GA_ID = 'G-0C4XD13P14';              // GA4 Measurement ID (supplied 2026-09-29)
  const META_PIXEL = '1781988629603035';    // Meta Pixel ID (supplied 2026-09-29)
  const GTM_ID = 'GTM-KMFBHKTC';             // Google Tag Manager container (supplied 2026-12-21)
  const CLARITY_ID = 'zwedzc3o6c';           // Microsoft Clarity project ID (supplied 2026-12-21)
  const HOSTS = ['jingherbal.com', 'www.jingherbal.com'];
  const KEY = 'aura-consent';               // 'granted' | 'denied', kept in this browser only

  // Campaign tags: kept for the visit, so a sale is still credited to the ad after the visitor
  // browses other pages first. Last touch wins. Read by js/site.js and js/lp.js at checkout.
  const UTM_KEY = 'aura-utm';
  try {
    const t = {};
    new URLSearchParams(location.search).forEach((v, k) => { if (/^utm_/.test(k) && v) t[k] = v; });
    if (Object.keys(t).length) sessionStorage.setItem(UTM_KEY, JSON.stringify(t));
  } catch { /* storage unavailable */ }
  window.auraUtm = () => {
    try { return JSON.parse(sessionStorage.getItem(UTM_KEY) || '{}'); } catch { return {}; }
  };

  const on = HOSTS.includes(location.hostname) && (GA_ID || META_PIXEL || GTM_ID || CLARITY_ID);
  const META_EVENTS = { view_item: 'ViewContent', add_to_cart: 'AddToCart', begin_checkout: 'InitiateCheckout', sign_up: 'Lead' };
  const TIKTOK_EVENTS = { view_item: 'ViewContent', add_to_cart: 'AddToCart', begin_checkout: 'InitiateCheckout', sign_up: 'CompleteRegistration' };
  let consent = null;
  let gtmLoaded = false;
  try { consent = localStorage.getItem(KEY); } catch { /* storage unavailable */ }
  // Europe: opt-in. Judged from the time zone, which needs no request and errs towards Europe
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* no Intl */ }
  const optIn = /^Europe\/|^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)/.test(tz);
  const gpc = navigator.globalPrivacyControl === true;
  // No stored choice: on by default, except in Europe or with Global Privacy Control
  const tracking = () => consent ? consent === 'granted' : !(optIn || gpc);

  // One call site for the whole site: sends to GA4, and to Meta once consent is given
  window.auraTrack = (name, params) => {
    if (!on) return;
    params = params || {};
    if (GA_ID && window.gtag) window.gtag('event', name, params);
    if (gtmLoaded) window.dataLayer.push(Object.assign({ event: name }, params));
    const tt = TIKTOK_EVENTS[name];
    if (tt && window.ttq && tracking()) {
      const items = params.items || [];
      window.ttq.track(tt, items.length ? {
        currency: params.currency || 'AUD',
        value: params.value,
        content_type: 'product',
        contents: items.map((i) => ({ content_id: i.item_id, content_name: i.item_name, quantity: i.quantity || 1, price: i.price })),
      } : {});
    }
    const m = META_EVENTS[name];
    if (m && META_PIXEL && window.fbq && tracking()) {
      const items = params.items || [];
      window.fbq('track', m, items.length ? {
        currency: params.currency || 'AUD',
        value: params.value,
        content_ids: items.map((i) => i.item_id),
        content_type: 'product',
      } : {});
    }
  };
  if (!on) return;

  // Google: Consent Mode, set from the visitor's current choice, before GA4 or GTM loads
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  const g = tracking() ? 'granted' : 'denied';
  gtag('consent', 'default', { analytics_storage: g, ad_storage: g, ad_user_data: g, ad_personalization: g, wait_for_update: 500 });
  if (GA_ID) {
    gtag('js', new Date());
    const shop = window.AURA_DATA && window.AURA_DATA.SHOP && window.AURA_DATA.SHOP.domain;
    gtag('config', GA_ID, shop ? { linker: { domains: HOSTS.concat(shop) } } : {});
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);
  }

  // Meta: the pixel script is only fetched while tracking is on
  let metaLoaded = false;
  const loadMeta = () => {
    if (metaLoaded || !META_PIXEL) return;
    metaLoaded = true;
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', META_PIXEL);
    window.fbq('track', 'PageView');
  };
  if (tracking()) loadMeta();

  // Google Tag Manager: the container is only fetched while tracking is on.
  // No <noscript> iframe, for the same reason as Meta's: it would fire without consent.
  const loadGtm = () => {
    if (gtmLoaded || !GTM_ID) return;
    gtmLoaded = true;
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
    document.head.appendChild(s);
  };
  if (tracking()) loadGtm();

  // Microsoft Clarity: the recorder is only fetched while tracking is on
  let clarityLoaded = false;
  const clarityConsent = (v) => {
    if (window.clarity) window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: v });
  };
  const loadClarity = () => {
    if (clarityLoaded || !CLARITY_ID) return;
    clarityLoaded = true;
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    clarityConsent('granted');
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
    document.head.appendChild(s);
  };
  if (tracking()) loadClarity();

  // Cookie notice. Opt-out version by default; opt-in version for Europe
  const note = document.createElement('div');
  note.className = 'consent';
  note.setAttribute('role', 'dialog');
  note.setAttribute('aria-label', 'Cookies');
  const text = 'We use cookies to see how the site is used, including recordings of scrolls and clicks, and to measure and show our ads on Facebook, Instagram and TikTok.';
  const render = () => {
    const btns = optIn
      ? '<button type="button" class="btn btn--outline" data-consent="denied">Decline</button><button type="button" class="btn" data-consent="granted">Accept</button>'
      : tracking()
        ? '<button type="button" class="btn btn--outline" data-consent="denied">Opt out</button><button type="button" class="btn" data-consent="granted">OK</button>'
        : '<button type="button" class="btn btn--outline" data-consent="close">Keep off</button><button type="button" class="btn" data-consent="granted">Turn on</button>';
    const state = optIn || tracking() || !consent ? '' : ' They are off for you now.';
    note.innerHTML = `<p>${text}${state} <a href="/privacy.html">Privacy</a></p><div class="consent__btns">${btns}</div>`;
  };
  const show = () => { render(); document.body.appendChild(note); requestAnimationFrame(() => note.classList.add('is-in')); };
  const hide = () => { note.classList.remove('is-in'); setTimeout(() => note.remove(), 400); };
  const choose = (v) => {
    const was = tracking();
    consent = v;
    try { localStorage.setItem(KEY, v); } catch { /* storage unavailable */ }
    gtag('consent', 'update', { analytics_storage: v, ad_storage: v, ad_user_data: v, ad_personalization: v });
    if (v === 'granted') { if (window.fbq && !was) window.fbq('consent', 'grant'); loadMeta(); loadGtm(); loadClarity(); clarityConsent('granted'); }
    else { if (window.fbq) window.fbq('consent', 'revoke'); clarityConsent('denied'); }
    hide();
  };
  note.addEventListener('click', (e) => {
    const b = e.target.closest('[data-consent]');
    if (!b) return;
    if (b.dataset.consent === 'close') hide(); else choose(b.dataset.consent);
  });
  // Europe: the Decline/Accept popup, shown until answered, reopened from "Cookie settings".
  // Everywhere else: no popup; the footer's "Cookie settings" link becomes a line with the switch.
  if (optIn) {
    if (!consent) addEventListener('load', show);
    document.addEventListener('click', (e) => { if (e.target.closest('[data-cookie-settings]')) { e.preventDefault(); show(); } });
  } else {
    const lines = [];
    const paint = () => lines.forEach((l) => {
      l.innerHTML = tracking()
        ? 'We use cookies to measure the site and our ads. <a href="#" data-cookie-toggle>Opt out</a>'
        : 'Cookies are off for you. <a href="#" data-cookie-toggle>Turn on</a>';
    });
    document.querySelectorAll('footer [data-cookie-settings]').forEach((link) => {
      const box = link.parentElement;
      const before = link.previousSibling;
      if (before && before.nodeType === 3) before.textContent = before.textContent.replace(/\s*·\s*$/, '');
      link.remove();
      const line = document.createElement('span');
      line.className = 'cookie-line';
      if (box.tagName === 'P') box.append(document.createElement('br'), line); else box.append(' · ', line);
      lines.push(line);
    });
    paint();
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-cookie-toggle]')) { e.preventDefault(); choose(tracking() ? 'denied' : 'granted'); paint(); }
      else if (e.target.closest('[data-cookie-settings]')) { e.preventDefault(); if (lines[0]) lines[0].scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    });
  }

  // Shop seen
  const shop = document.getElementById('shop');
  if (shop && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      if (es.some((x) => x.isIntersecting)) {
        io.disconnect();
        auraTrack('view_item', { currency: 'AUD', items: [{ item_id: 'AU-01', item_name: 'aura · 30 sticks' }] });
      }
    }, { threshold: 0.4 });
    io.observe(shop);
  }

  // Recipe cards (GA4 only)
  document.addEventListener('click', (e) => {
    const c = e.target.closest('.vcard');
    if (!c) return;
    const t = c.querySelector('.vcard__title');
    auraTrack('select_content', { content_type: 'recipe', item_id: t ? t.textContent.trim() : '' });
  });
})();
