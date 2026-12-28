/* aura — ad landing page (aura.html). No dependencies, no scroll effects.
   Prices and doses come from js/data.js; nothing is priced here.
   Checkout skips the cart: the chosen tier goes straight to Shopify as a cart permalink. */
(() => {
  'use strict';
  const track = (n, p) => { if (window.auraTrack) window.auraTrack(n, p); };
  const { PRICE, SHOP, FORMULA, EXPLORE } = window.AURA_DATA;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fmtA = (n) => 'A$' + (Number.isInteger(n) ? n : n.toFixed(2));
  const fmtMg = (n) => n.toLocaleString('en-AU', { maximumFractionDigits: 2 });
  const params = new URLSearchParams(location.search);

  // ---------------------------------------------------------------------------
  // Site nav (as on the journal pages): stick, hide on the way down, return on the way up,
  // light over cream, clay over the footer. Footer sign-up as on every page.
  // ---------------------------------------------------------------------------
  const nav = $('#nav');
  if (nav) {
    const dark = [...document.querySelectorAll('[data-nav="dark"]')];
    let lastY = scrollY;
    const onNav = () => {
      const y = scrollY, vh = innerHeight;
      nav.classList.toggle('is-stuck', y > 30);
      if (y > vh * 0.9 && y > lastY + 4) nav.classList.add('is-hidden');
      if (y < lastY - 4 || y < vh * 0.9) nav.classList.remove('is-hidden');
      lastY = y;
      nav.classList.toggle('is-light', !dark.some((z) => { const r = z.getBoundingClientRect(); return r.top <= 44 && r.bottom >= 44; }));
    };
    addEventListener('scroll', onNav, { passive: true });
    onNav();
  }
  if (window.auraWireSignup) window.auraWireSignup($('#news'), $('#newsEmail'), 'footer');

  // Trustpilot row under the title: stars to the nearest half, as on the cart banner (js/site.js)
  const tp = $('#lpTp');
  if (tp) {
    const halves = Math.round(TRUSTPILOT.score * 2);
    tp.innerHTML = `
      <img src="img/trustpilot-logo.svg" alt="Trustpilot" width="98" height="24">
      <span class="tp-stars" role="img" aria-label="${TRUSTPILOT.score} out of 5">${[0, 1, 2, 3, 4].map((i) => `<i style="--f:${Math.max(0, Math.min(2, halves - i * 2)) * 50}%"></i>`).join('')}</span>
      <span class="tp-line">${TRUSTPILOT.score} stars from ${TRUSTPILOT.reviews}+ reviews</span>`;
  }

  // ---------------------------------------------------------------------------
  // Gallery: swipe or tap. The first image is preloaded; the rest load lazily.
  // ---------------------------------------------------------------------------
  // See-through layers, registered to img/pack-white.jpg (as in js/site.js)
  const XRAY = [
    { key: 'lines', src: 'img/xray-lines.jpg', tag: 'Structure' },
    { key: 'glass', src: 'img/xray-glass.jpg', tag: '30 sticks' },
    { key: 'carton', src: 'img/xray-carton.jpg', tag: 'Inner box' },
  ];
  const SHOTS = [
    // The swirl (Tommy, 2026-12-13), in place of the plinth shot: see js/site.js
    { video: 'img/swirl.mp4', src: 'img/swirl-poster.jpg', alt: 'The aura box spins in through a ring of water and lands among tremella, goji, longan, acerola and schisandra, with a stick beside it.' },
    // The see-through slider and the opened box, second and third (Tommy, 2026-12-13), as on the home
    // page. The slider's layers and behaviour mirror js/site.js; keep the two in step.
    { xray: true, src: 'img/pack-white.jpg', alt: 'The aura box on white. Hover or drag to see the inner box, the 30 sticks inside, and its structure.' },
    { src: 'img/pack-white-open.jpg', alt: 'The aura box opened: sleeve off, lid off, the sticks standing in the cream neck band.' },
    // The routine graphic (Tommy, 2026-12-13), in place of the box-in-powder photo: slide 6 of the
    // "How to take aura" carousel, 05-Growth/Campaigns/2026-11-how-to-take-aura/. Shown whole, never cropped.
    { src: 'img/routine.jpg', graphic: true, alt: 'Your typical skincare routine: cleanser, toner, serum, moisturiser and sunscreen in order, with aura, one stick, alongside any step. A step added, not a step replaced.' },
    // The tear, pour and stir film (Tommy, 2026-12-13), in place of the pour photo: img/sci-pour.mp4, as in
    // the science section. Thumbnail and poster: a mid-pour frame (img/pour-poster.jpg).
    { video: 'img/sci-pour.mp4', src: 'img/pour-poster.jpg', alt: 'A hand tears open an aura stick, pours it into a glass of milk and stirs.' },
    { src: 'img/stick-mound.jpg', alt: 'An aura stick on a mound of powder.' },
    { src: 'img/label-panel.jpg?v=3', alt: 'The back panel: nutrition information, ingredients with percentages, directions and advisory.' },
  ];
  const main = $('#lpMain');
  const thumbs = $('#lpThumbs');
  main.innerHTML = SHOTS.map((s, i) => s.xray
    ? `<div class="xray${i ? '' : ' is-active'}"><img src="${s.src}" alt="${s.alt}" loading="lazy">${XRAY.map((l) => `<img class="xray__l" data-l="${l.key}" src="${l.src}" alt="" loading="lazy">`).join('')}${XRAY.map((l) => `<span class="xray__tag label" data-l="${l.key}">${l.tag}</span>`).join('')}<span class="xray__chip label">${matchMedia('(hover: hover)').matches ? 'Hover' : 'Drag'} to look inside</span><span class="xray__handle" aria-hidden="true"><span class="xray__knob"></span></span></div>`
    : s.video
    ? `<video src="${s.video}" poster="${s.src}" muted playsinline preload="${i ? 'none' : 'auto'}" aria-label="${s.alt}"${i ? '' : ' class="is-active"'}></video>`
    : `<img src="${s.src}" alt="${s.alt}"${s.graphic ? ' data-graphic' : ''}${i ? ' loading="lazy"' : ' fetchpriority="high" class="is-active"'}>`).join('');
  // A gallery video plays once from the start each time its slide is shown, then holds on its last
  // frame (the poster). Reduced motion: the poster only.
  const playVideos = () => main.querySelectorAll('video').forEach((v) => {
    if (v.classList.contains('is-active') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      v.preload = 'auto'; v.currentTime = 0; v.play().catch(() => {});
    } else v.pause();
  });
  thumbs.innerHTML = SHOTS.map((s, i) => `<button type="button" role="tab" aria-selected="${!i}" aria-label="Image ${i + 1}" class="${i ? '' : 'is-active'}"><img src="${s.src}" alt="" loading="lazy"></button>`).join('');
  let cur = 0;
  const show = (i) => {
    cur = (i + SHOTS.length) % SHOTS.length;
    [...main.children].forEach((m, j) => m.classList.toggle('is-active', j === cur));
    [...thumbs.children].forEach((t, j) => { t.classList.toggle('is-active', j === cur); t.setAttribute('aria-selected', String(j === cur)); });
    playVideos();
  };
  playVideos();
  thumbs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show([...thumbs.children].indexOf(b)); });
  let sx = null;
  // A drag that starts on the see-through slider moves its handle, not the gallery
  main.addEventListener('pointerdown', (e) => (sx = e.target.closest('.xray') ? null : e.clientX));

  // See-through slider: h is the handle's position, 0 to 100 % of the frame. Right of it, the box as
  // sold; left of it, bands of fixed width (BAND %) for the inner box and the see-through layer, and
  // the structure layer in whatever is left. Mirrors js/site.js.
  const xr = $('.xray', main);
  if (xr) {
    const BAND = 18;
    const layer = (k) => $(`.xray__l[data-l="${k}"]`, xr);
    const tag = (k) => $(`.xray__tag[data-l="${k}"]`, xr);
    let h = 0, anim = 0;
    const draw = (v) => {
      h = Math.max(0, Math.min(100, v));
      const b = Math.max(0, h - BAND), a = Math.max(0, h - 2 * BAND);
      const spans = { lines: [0, a], glass: [a, b], carton: [b, h] };
      Object.entries(spans).forEach(([k, [l, r]]) => {
        layer(k).style.clipPath = `inset(0 ${100 - r}% 0 ${l}%)`;
        const t = tag(k);
        t.style.left = `${(l + r) / 2}%`;
        t.style.opacity = r - l > 12 ? 1 : 0;
      });
      xr.style.setProperty('--h', `${h}%`);
      xr.classList.toggle('is-on', h > 0.5);
    };
    const tween = (to, ms = 600) => {
      cancelAnimationFrame(anim);
      const from = h, t0 = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - t0) / ms), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        draw(from + (to - from) * e);
        if (p < 1) anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    };
    const at = (e) => { const r = xr.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; };
    let dragging = false;
    xr.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' || dragging) { cancelAnimationFrame(anim); draw(at(e)); }
    });
    xr.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') tween(0); });
    xr.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      dragging = true; xr.setPointerCapture(e.pointerId); cancelAnimationFrame(anim); draw(at(e));
    });
    const end = () => { dragging = false; };
    xr.addEventListener('pointerup', end);
    xr.addEventListener('pointercancel', end);
    draw(0);
  }
  main.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
  });

  // ---------------------------------------------------------------------------
  // Offer: list price per tier; the pre-sale code (PRESALE.code, js/offer.js) takes it to presaleTotal()
  // at checkout (2 boxes A$118, Tommy 2026-12-17, was A$115; code, 2026-12-13). tierTotal is what Shopify charges,
  // for analytics; shown is what the page shows.
  // Shipping is free from PRICE.freeShipOver, so 2 boxes ship free and 1 does not.
  // ---------------------------------------------------------------------------
  const tierTotal = presaleTotal; // js/data.js
  const shown = (n) => (PRESALE.code ? PRICE.single * n : tierTotal(n));
  const perDay = (n) => fmtA(Math.round((shown(n) / (PRICE.sticks * n)) * 100) / 100) + ' a day';
  [1, 2].forEach((n) => {
    $(`[data-tier-price="${n}"]`).innerHTML = (shown(n) < PRICE.single * n ? `<s>${fmtA(PRICE.single * n)}</s> ` : '') + fmtA(shown(n));
    $(`[data-tier-day="${n}"]`).textContent = perDay(n);
  });
  const form = $('#lpOffer');
  // Subscription (2026-12-12), as on the home page (js/site.js): live once SHOP.sellingPlan is set in
  // js/data.js. One box every 30 days at PRICE.sub; the box count is hidden while it is chosen.
  const subLive = !!(SHOP && SHOP.sellingPlan && SHOP.variants.sub && PRICE.sub);
  if (subLive) {
    const opt = form.querySelector('input[name="freq"][value="sub"]');
    const lab = opt.closest('label');
    opt.disabled = false;
    lab.classList.remove('is-soon');
    lab.removeAttribute('aria-disabled');
    lab.querySelector('small').textContent = 'Skip, pause or cancel any time';
  }
  const isSub = () => subLive && form.querySelector('input[name="freq"]:checked').value === 'sub';
  const boxes = () => (isSub() ? 1 : +form.querySelector('input[name="tier"]:checked').value);
  const total = () => (isSub() ? PRICE.sub : oneTimeTotal(boxes())); // charged: quiz code on 1 box (js/data.js)
  // Shown for a subscription: A$69 while PRE30 is on (js/data.js subShown); the code takes it to PRICE.sub
  const subPrice = () => subShown();
  const note = $('.lp-presale__note', form);
  const noteOneTime = note ? note.textContent : '';
  const under = $('.lp-under');
  const underOneTime = under ? under.textContent : '';
  const update = () => {
    const n = boxes();
    const sub = isSub();
    $('.lp-tiers', form).classList.toggle('is-sub', sub);
    const withCode = sub && subOff() > 0 ? ` with code ${PRESALE.subCode}` : '';
    if (note) note.textContent = sub ? `${fmtA(PRICE.sub)} a box${withCode}, every 30 days, during the pre-sale.` : noteOneTime;
    if (under) under.textContent = sub ? `Renews every 30 days at ${fmtA(PRICE.sub)}${withCode}. Skip, pause or cancel any time from your account.` : underOneTime;
    const price = sub ? subPrice() : shown(n);
    // The countdown rewrites the button's text, which removes this price span: skip it then
    const ctaPrice = $('[data-cta-price]');
    if (ctaPrice) ctaPrice.textContent = fmtA(price);
    $('[data-bar-sum]').textContent = sub ? `1 box every 30 days · ${fmtA(price)}${withCode ? ` · code ${PRESALE.subCode}` : ''}` : `${n} ${n > 1 ? 'boxes' : 'box'} · ${fmtA(price)}${PRESALE.code ? ` · code ${oneTimeCode(n)}` : ' pre-sale'}`;
  };
  form.addEventListener('change', update);
  document.addEventListener('aura:quiz', update); // the quiz code just arrived (js/quiz.js)
  update();

  // ---------------------------------------------------------------------------
  // Checkout. Same rules as js/site.js: PRESALE.start (or SHOP.open) in data.js switches sales on, and
  // ?cart=test switches them on for this browser tab only (2026-12-09).
  // ---------------------------------------------------------------------------
  let cartTest = false;
  try {
    if (params.get('cart') === 'test') sessionStorage.setItem('aura-cart-test', '1');
    cartTest = sessionStorage.getItem('aura-cart-test') === '1';
  } catch { /* storage unavailable */ }
  const onSale = !!(SHOP && (SHOP.open || !presaleIn() || cartTest));
  const cta = $('#lpCta');
  if (!onSale) {
    // Countdown on both buttons; the page reloads when it reaches zero, and the buttons come on
    const barCta = $('[data-bar-cta]');
    cta.disabled = true;
    barCta.disabled = true;
    const tick = () => {
      const left = presaleIn();
      if (!left) { location.reload(); return; }
      cta.textContent = `Pre-sale starts in ${left}`;
      barCta.textContent = `Starts in ${left.replace(/ \d+s$/, "")}`; // no seconds: room on a phone
    };
    tick();
    setInterval(tick, 1000);
  }
  const checkoutUrl = (n, sub) => {
    if (!SHOP || !SHOP.domain || !SHOP.variants.single) return null;
    // Checkout query: campaign tags (so Shopify credits the sale to the ad) and a referral code from
    // a ?ref= link (js/account.js), which Shopify applies as a discount code
    const q = new URLSearchParams();
    const utm = window.auraUtm ? window.auraUtm() : {};
    Object.keys(utm).forEach((k) => q.set(k, utm[k]));
    params.forEach((v, k) => { if (/^utm_/.test(k)) q.set(k, v); });
    const ref = window.auraRef ? window.auraRef() : '';
    // The pre-sale code rides along: PRESALE.code on one-time orders, PRESALE.subCode on a subscription,
    // with any ?ref= code (comma-separated)
    // One-time: oneTimeCode() (js/data.js) is PRESALE.code, or the quiz code on 1 box once the quiz is done
    // The card game's extra 5% (MATCH, js/data.js) stacks on top once earned
    const codes = [sub ? PRESALE.subCode : oneTimeCode(n), typeof matchCode === 'function' ? matchCode() : '', ref].filter(Boolean);
    if (codes.length) q.set('discount', codes.join(','));
    if (sub) {
      // The cart permalink drops the selling plan (tested 2026-12-12), so a subscription goes
      // through /cart/add and on to checkout, as js/site.js does
      // items[] form so the gift (SHOP.gift, one-time, A$0) rides along without joining the renewals
      const u = new URL(`https://${SHOP.domain}/cart/add`);
      u.searchParams.append('items[][id]', SHOP.variants.sub);
      u.searchParams.append('items[][quantity]', '1');
      u.searchParams.append('items[][selling_plan]', SHOP.sellingPlan);
      if (SHOP.gift) { u.searchParams.append('items[][id]', SHOP.gift); u.searchParams.append('items[][quantity]', '1'); }
      u.searchParams.set('return_to', '/checkout' + (q.toString() ? '?' + q : ''));
      return u.toString();
    }
    const gift = SHOP.gift ? `,${SHOP.gift}:1` : ''; // one free gua sha per pre-sale order
    const u = new URL(`https://${SHOP.domain}/cart/${SHOP.variants.single}:${n}${gift}`);
    q.forEach((v, k) => u.searchParams.set(k, v));
    return u.toString();
  };
  const go = () => {
    if (!onSale) return;
    const n = boxes();
    const sub = isSub();
    const value = total();
    const items = [{ item_id: 'AU-01', item_name: 'aura · 30 sticks', item_variant: sub ? 'Every 30 days' : 'One box', price: value / n, quantity: n }];
    track('add_to_cart', { currency: 'AUD', value, items });
    track('begin_checkout', { currency: 'AUD', value, items });
    const url = checkoutUrl(n, sub);
    if (!url) { toast('Checkout is not connected in this draft'); return; }
    // A short pause lets the pixel send before the page unloads
    setTimeout(() => { location.href = url; }, 150);
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); go(); });
  $('[data-bar-cta]').addEventListener('click', go);

  // Sticky bar once the main button is off screen (and the offer is not on screen)
  const bar = $('#lpBar');
  if ('IntersectionObserver' in window) {
    const seen = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((x) => (x.isIntersecting ? seen.add(x.target) : seen.delete(x.target)));
      const past = cta.getBoundingClientRect().bottom < 0;
      const on = !seen.size && past;
      bar.classList.toggle('is-on', on);
      bar.setAttribute('aria-hidden', String(!on));
    });
    io.observe(cta);
    io.observe($('.lp-tiers'));
  }

  // ---------------------------------------------------------------------------
  // Ingredients, from FORMULA (doses: 01-Products/Aura/formulation.md)
  // ---------------------------------------------------------------------------
  // Same accordion as the home page (js/site.js): six photo panels, Tremella open first.
  // The open card has no description (Tommy, 2026-12-28): Explore opens the ingredient panel, which carries it.
  const INGS = FORMULA.filter((f) => !f.excipient);
  const sixMg = INGS.reduce((t, f) => t + f.mg, 0);
  const share = (mg) => { const p = (mg / sixMg) * 100; return (Number.isInteger(p) ? p : p.toFixed(1)) + '%'; };
  const gal = $('#ingGallery');
  gal.innerHTML = INGS.map((f, i) => `<article class="ing${i === 0 ? ' is-open' : ''}">
      ${f.img ? `<img class="ing__img" src="${f.img}" alt="${f.name}, as the whole ingredient." loading="lazy">` : ''}
      <button type="button" class="ing__btn" aria-expanded="${i === 0}" aria-controls="ing-${i}">
        <span class="ing__idx">${String(i + 1).padStart(2, '0')}</span>
        <span class="ing__tab" aria-hidden="true"><span class="ing__tab-nm">${f.name}</span>${f.zh ? `<span class="zh">${f.zh}</span>` : ''}<span class="ing__tab-mg">${fmtMg(f.mg)} mg</span></span>
        <span class="ing__head"><span class="ing__nm">${f.name}${f.zh ? `<span class="zh">${f.zh}</span>` : ''}</span><span class="latin ing__latin">${f.latin}</span></span>
        <span class="ing__mg">${fmtMg(f.mg)}<small>mg</small></span>
      </button>
      <div class="ing__body" id="ing-${i}">
        <dl class="ing__dl">
          <dt class="label">Form</dt><dd>${f.form}</dd>
          <dt class="label">Share of botanicals</dt><dd class="ing__share"><span class="spec__track"><span style="width:${(f.mg / sixMg) * 100}%;--c:${f.c}"></span></span><span class="spec__pc">${share(f.mg)}</span></dd>
          <dt class="label">Natural constituents</dt><dd><ul class="spec__list">${f.constituents.map((c) => `<li>${c}</li>`).join('')}</ul></dd>
        </dl>
        <button type="button" class="btn ing__explore" data-explore="${i}" aria-haspopup="dialog">Explore ${f.name.toLowerCase()} <span class="arr">→</span></button>
      </div>
    </article>`).join('');
  const ings = $$('.ing', gal);
  const hoverable = window.matchMedia('(hover: hover) and (pointer: fine)');
  const openIng = (el) => {
    if (el.classList.contains('is-open')) return;
    ings.forEach((x) => {
      const on = x === el;
      x.classList.toggle('is-open', on);
      $('.ing__btn', x).setAttribute('aria-expanded', String(on));
    });
    // Stacked on phones: bring the opened panel's top back into view
    if (hoverable.matches) return;
    const settle = (e) => {
      if (e.target !== el || e.propertyName !== 'height') return;
      el.removeEventListener('transitionend', settle);
      const top = el.getBoundingClientRect().top;
      if (top < 80) window.scrollTo({ top: scrollY + top - 84, behavior: 'smooth' });
    };
    el.addEventListener('transitionend', settle);
  };
  ings.forEach((el) => {
    el.addEventListener('mouseenter', () => { if (hoverable.matches) openIng(el); });
    el.addEventListener('click', () => openIng(el));
    $('.ing__btn', el).addEventListener('focus', () => openIng(el));
  });

  // Ingredient panel, the same as the home page's (js/site.js): change both. Tradition (claims register rows
  // 14-19) and compounds (rows 25-30) with the reviews they were read from. No trials, outcomes, evidence
  // grades or "why" section (register row 48). Content: EXPLORE in js/data.js.
  // This page has no smooth scroller, so the open class goes on <html>, which locks the page (css/site.css).
  const xp = $('#explore');
  let xpAt = -1, xpFrom = null;
  const xpLink = ([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const xpSec = (n, title, html) => `<section class="xsec"><h3 class="label">${String(n).padStart(2, '0')}<span>${title}</span></h3>${html}</section>`;
  const xpDraw = (i) => {
    xpAt = (i + INGS.length) % INGS.length;
    const f = INGS[xpAt], x = EXPLORE[f.name] || {};
    const secs = [
      ['Traditional use and history', `<p>${f.text}</p>${x.history ? `<p>${x.history}</p>` : ''}${x.historySrc ? `<p class="xsrc">Source: ${xpLink(x.historySrc)}</p>` : ''}`],
      ['Naturally occurring compounds', `<ul class="xchips">${f.constituents.map((c) => `<li>${c}</li>`).join('')}</ul><p class="xnote">Compound groups of the whole ingredient, as published. Named, not measured in aura.</p>`
        + (x.sources ? `<div class="xsources"><div class="label">Sources</div><ul class="xlinks">${x.sources.map((s) => `<li>${xpLink(s)}</li>`).join('')}</ul></div>` : '')],
    ];
    $('#xpBody').innerHTML = `
      <div class="xpanel__hero"><img src="${f.img}" alt="${f.name}, as the whole ingredient."></div>
      <div class="xpanel__inner">
        <h2 class="xpanel__title" id="xpTitle">${f.name}${f.zh ? ` <span class="zh" lang="zh-Hant">${f.zh}</span>` : ''}</h2>
        <p class="xpanel__sub label">${x.common ? x.common + ' · ' : ''}<span class="latin">${f.latin}</span></p>
        <div class="xdose">
          <div><div class="label">Amount per stick</div><div class="xdose__n">${fmtMg(f.mg)}<small>mg</small></div></div>
          <dl><dt>Share</dt><dd>${share(f.mg)} of the botanicals</dd><dt>Form</dt><dd>${f.form}</dd><dt>Stick</dt><dd>5 g, one a day</dd></dl>
        </div>
        ${secs.map(([t, h], n) => xpSec(n + 1, t, h)).join('')}
        <p class="xfoot">Botanicals are described by traditional use and carry no skin claims. Astragalus is included at the level permitted for foods.</p>
      </div>`;
    $('#xpBody').scrollTop = 0;
    $('#xpCount').textContent = `Ingredient ${xpAt + 1} of ${INGS.length}`;
  };
  const xpIsOpen = () => document.documentElement.classList.contains('explore-open');
  const openXp = (i, from) => {
    xpFrom = from || null;
    xpDraw(i);
    document.documentElement.classList.add('explore-open');
    xp.setAttribute('aria-hidden', 'false');
    $('.xpanel__close', xp).focus({ preventScroll: true });
    track('select_content', { content_type: 'ingredient', item_id: INGS[xpAt].name });
  };
  const closeXp = () => {
    if (!xpIsOpen()) return;
    document.documentElement.classList.remove('explore-open');
    xp.setAttribute('aria-hidden', 'true');
    if (xpFrom) xpFrom.focus({ preventScroll: true });
  };
  if (xp) {
    gal.addEventListener('click', (e) => { const b = e.target.closest('[data-explore]'); if (b) openXp(+b.dataset.explore, b); });
    $$('[data-close-explore]').forEach((el) => el.addEventListener('click', closeXp));
    $('#xpShop').addEventListener('click', () => { xpFrom = null; closeXp(); }); // closes first, so the page is free to go to the buy box
    $('#xpPrev').addEventListener('click', () => xpDraw(xpAt - 1));
    $('#xpNext').addEventListener('click', () => xpDraw(xpAt + 1));
    addEventListener('keydown', (e) => {
      if (!xpIsOpen()) return;
      if (e.key === 'Escape') closeXp();
      if (e.key === 'ArrowLeft') xpDraw(xpAt - 1);
      if (e.key === 'ArrowRight') xpDraw(xpAt + 1);
    });
  }

  // ---------------------------------------------------------------------------
  // The ritual, as on the home page: the film loops while on screen; its step lights up
  // ---------------------------------------------------------------------------
  const rstage = $('[data-rstage]');
  if (rstage) {
    const rv = $('video', rstage);
    const steps = $$('.rstep', rstage).map((li) => ({ li, from: +li.dataset.from, to: +li.dataset.to, bar: $('.rstep__bar span', li) }));
    const prog = $$('.rstage__progress i', rstage);
    let raf = 0;
    const paint = () => {
      const t = rv.currentTime;
      steps.forEach((s) => {
        const on = t >= s.from && t < s.to;
        s.li.classList.toggle('is-on', on);
        s.bar.style.setProperty('--p', on ? ((t - s.from) / (s.to - s.from)).toFixed(3) : '0');
      });
      prog.forEach((bar, i) => {
        const s = steps[i];
        const k = t >= s.to ? 1 : t <= s.from ? 0 : (t - s.from) / (s.to - s.from);
        bar.style.transform = `scaleX(${k.toFixed(3)})`;
      });
      raf = rv.paused ? 0 : requestAnimationFrame(paint);
    };
    rv.addEventListener('play', () => { if (!raf) raf = requestAnimationFrame(paint); });
    rv.addEventListener('seeked', paint);
    steps.forEach((s) => $('.rstep__btn', s.li).addEventListener('click', () => {
      rv.currentTime = s.from + 0.05;
      rv.play().catch(() => {});
    }));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) rv.play().catch(() => {}); else rv.pause();
      }), { threshold: 0.35 }).observe(rv);
    }
  }

  // ---------------------------------------------------------------------------
  // The label sheet
  // ---------------------------------------------------------------------------
  const sheet = $('#lpLabel');
  $$('[data-open-label]').forEach((b) => b.addEventListener('click', () => {
    if (sheet.showModal) sheet.showModal(); else window.open('img/label-panel.jpg?v=3');
    track('select_content', { content_type: 'label', item_id: 'AU-01' });
  }));
  $('[data-close-label]').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });

  // Accordions
  $$('[data-acc] .acc__btn').forEach((b) => b.addEventListener('click', () => {
    const item = b.closest('.acc__item');
    const open = !item.classList.contains('is-open');
    item.classList.toggle('is-open', open);
    b.setAttribute('aria-expanded', String(open));
  }));

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-shown');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove('is-shown'), 2600);
  }
})();
