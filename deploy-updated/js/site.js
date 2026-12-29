/* aura — product site behaviour. No dependencies. */
(() => {
  const auraTrack = (n, p) => { if (window.auraTrack) window.auraTrack(n, p); };
  'use strict';

  // ---------------------------------------------------------------------------
  // Data
  // Doses: 01-Products/Aura/formulation.md (CMO spec RC2026057 V0D7). Change there first.
  // Prices: js/data.js (A$69, set 2026-09-28; subscription discount TBC).
  // ---------------------------------------------------------------------------
  const { PRICE, SHOP, FORMULA, EXPLORE } = window.AURA_DATA; // js/data.js
  const UNIT_MG = 5000;
  
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  // The site ignores the device's Reduce Motion setting: everyone gets the full motion (owner, 2026-10-01)
  const reduced = false;
  const fmtMg = (n) => n.toLocaleString('en-AU', { maximumFractionDigits: 2 });
  const fmtA = (n) => 'A$' + (Number.isInteger(n) ? n : n.toFixed(2));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
  };

  // ---------------------------------------------------------------------------
  // Prices into the page
  // ---------------------------------------------------------------------------
  $$('[data-price="single"]').forEach((el) => (el.textContent = fmtA(PRICE.single)));
  $$('[data-price="sub"]').forEach((el) => (el.textContent = fmtA(PRICE.sub)));
  $$('[data-presale-price]').forEach((el) => (el.textContent = fmtA(presaleTotal(1)))); // 1 box at the pre-sale price (js/data.js)
  $$('[data-price-was]').forEach((el) => (el.textContent = fmtA(PRICE.single)));
  const saving = PRICE.single - PRICE.sub;
  $$('[data-price-save]').forEach((el) => { el.textContent = 'Saves ' + fmtA(saving); el.hidden = saving <= 0; });
  $$('[data-price-was]').forEach((el) => { el.hidden = saving <= 0; });

  // ---------------------------------------------------------------------------
  // Marquee, formula table, panel
  // ---------------------------------------------------------------------------
  const marquee = $('#marquee');
  const mItems = FORMULA.filter((f) => !f.excipient).map((f) =>
    `<span class="marquee__item"><span class="n">${f.name}</span>${f.zh ? `<span class="zh">${f.zh}</span>` : ''}<span class="mono">${fmtMg(f.mg)} mg</span></span><span class="marquee__dot">·</span>`
  ).join('') + `<span class="marquee__item"><span class="n">Vitamin C</span><span class="mono">60 mg · 150% RDI</span></span><span class="marquee__dot">·</span>`;
  marquee.innerHTML = mItems + mItems;

  // Spec table: the six ingredients by weight. Shares are of the six (the botanicals), not of the 5 g stick;
  // the excipient is left out of the table and stays in the full ingredient list below.
  const INGS = FORMULA.filter((f) => !f.excipient);
  const sixMg = INGS.reduce((s, f) => s + f.mg, 0);
  const share = (mg) => { const p = (mg / sixMg) * 100; return (Number.isInteger(p) ? p : p.toFixed(1)) + '%'; };
  // Ingredient gallery: an accordion of six photo panels. Hover, focus or tap opens one; Tremella, the largest, opens first.
  // The open card has no description (Tommy, 2026-12-28): Explore opens the ingredient panel, which carries it.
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
    // Stacked on phones: the panel above collapses as this one opens, so bring its top back into view
    if (hoverable.matches) return;
    const settle = (e) => {
      if (e.target !== el || e.propertyName !== 'height') return;
      el.removeEventListener('transitionend', settle);
      const top = el.getBoundingClientRect().top;
      if (top < 80) window.scrollTo({ top: scrollY + top - 84, behavior: 'smooth' }); // touch only, where Lenis leaves scrolling native
    };
    el.addEventListener('transitionend', settle);
  };
  ings.forEach((el) => {
    el.addEventListener('mouseenter', () => { if (hoverable.matches) openIng(el); });
    el.addEventListener('click', () => openIng(el)); // on the panel: by the time a tap's click lands, the panel may have moved
    $('.ing__btn', el).addEventListener('focus', () => openIng(el));
  });

  // Ingredient panel: Explore on a card opens a side panel for that ingredient. Tradition (claims register rows
  // 14-19) and compounds (rows 25-30) with the reviews they were read from. No "why" section (Tommy, 2026-12-28).
  // No trials, outcomes or evidence grades. Content: EXPLORE in js/data.js.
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
  const xpIsOpen = () => document.body.classList.contains('explore-open');
  const openXp = (i, from) => {
    xpFrom = from || null;
    xpDraw(i);
    if (lenis) lenis.stop();
    document.body.classList.add('explore-open');
    xp.setAttribute('aria-hidden', 'false');
    $('.xpanel__close', xp).focus({ preventScroll: true });
    auraTrack('select_content', { content_type: 'ingredient', item_id: INGS[xpAt].name });
  };
  const closeXp = () => {
    if (!xpIsOpen()) return;
    if (lenis) lenis.start();
    document.body.classList.remove('explore-open');
    xp.setAttribute('aria-hidden', 'true');
    if (xpFrom) xpFrom.focus({ preventScroll: true });
  };
  if (xp) {
    gal.addEventListener('click', (e) => { const b = e.target.closest('[data-explore]'); if (b) openXp(+b.dataset.explore, b); });
    $$('[data-close-explore]').forEach((el) => el.addEventListener('click', closeXp));
    $('#xpShop').addEventListener('click', () => { xpFrom = null; closeXp(); }); // closes first, so the page is free to scroll to the shop
    $('#xpPrev').addEventListener('click', () => xpDraw(xpAt - 1));
    $('#xpNext').addEventListener('click', () => xpDraw(xpAt + 1));
    addEventListener('keydown', (e) => {
      if (!xpIsOpen()) return;
      if (e.key === 'Escape') closeXp();
      if (e.key === 'ArrowLeft') xpDraw(xpAt - 1);
      if (e.key === 'ArrowRight') xpDraw(xpAt + 1);
    });
  }


  $('#panelList').innerHTML = FORMULA.map((f) => `<li><span><strong style="color:var(--ink-900);font-weight:600">${f.name}</strong>${f.zh ? ` <span class="zh">${f.zh}</span>` : ''} · <span class="latin">${f.latin}</span></span><span class="mono">${f.mg ? fmtMg(f.mg) + ' mg' : 'balance'}</span></li>`).join('')
    + `<li><span>Vitamin C, from acerola</span><span class="mono">60 mg · 150% RDI</span></li>`;


  // ---------------------------------------------------------------------------
  // Reveal + split headings + count-up
  // ---------------------------------------------------------------------------
  // Reveals follow the scroll position rather than a timer (quiet, reversible).
  // Each element gets --p from 0 to 1; CSS maps it to opacity, offset, wipe or line length.
  // The hero is the exception: it plays a short load sequence (see .hero.is-in).
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const reveals = $$('[data-reveal], [data-split], [data-wipe]').filter((el) => !el.closest('.hero'))
    .map((el) => ({ el, off: (parseFloat(el.style.getPropertyValue('--d')) || 0) / 600, last: -1 }));
  const counts = $$('[data-count]').map((el) => ({ el, to: +el.dataset.count, sep: el.hasAttribute('data-sep'), last: -1 }));
  const progress = (el, vh, span) => {
    const top = el.getBoundingClientRect().top;
    return clamp((vh * 0.96 - top) / (vh * span));
  };
  requestAnimationFrame(() => $('.hero').classList.add('is-in'));
  const heroVideo = $('.hero__video');
  if (heroVideo) {
    if (reduced) { heroVideo.removeAttribute('autoplay'); heroVideo.pause(); }
    else new IntersectionObserver(([e]) => { if (e.isIntersecting) heroVideo.play().catch(() => {}); else heroVideo.pause(); }).observe(heroVideo);
  }

  // ---------------------------------------------------------------------------
  // Unboxing sequence. Frames are drawn to a canvas; scroll position picks the frame.
  // Frames: img/unbox/f_001.webp …, and a narrower set in img/unbox/m/ for phones
  // (extracted from the generated film by tools/build-unbox.py, see README).
  // ---------------------------------------------------------------------------
  const UNBOX_FRAMES = 166; // set by tools/build-unbox.py
  const UNBOX_MARKS = [0, 48, 96]; // first frame of each step (lid, overhead, one stick), set by tools/build-unbox.py
  const FILM_END = 0.94; // the film finishes here; the last frame holds for the rest
  const UNBOX_KEEP = 0.84; // share of the film's height always in view: boxes end at ~78%
  const uCanvas = $('#unboxCanvas');
  const uCtx = uCanvas.getContext('2d');
  const uFrames = [];
  let uWant = 0, uDrawn = -1, uLoading = false;
  const uSet = innerWidth < 760 ? 'm/' : '';
  const uSrc = (i) => `img/unbox/${uSet}f_${String(i + 1).padStart(3, '0')}.webp?v=13`;
  const uLoad = () => {
    if (uLoading || !UNBOX_FRAMES) return;
    uLoading = true;
    // First frame, then every 8th, then fill in, so scrubbing works before everything arrives
    const order = [];
    for (let step of [8, 4, 2, 1]) for (let i = 0; i < UNBOX_FRAMES; i += step) if (!order.includes(i)) order.push(i);
    let k = 0;
    const next = () => {
      if (k >= order.length) return;
      const i = order[k++];
      const img = new Image();
      img.decoding = 'async';
      img.onload = img.onerror = () => { uFrames[i] = img.naturalWidth ? img : null; if (uDrawn !== uWant) uDraw(); next(); };
      img.src = uSrc(i);
    };
    for (let c = 0; c < 6; c++) next();
  };
  const uNearest = (i) => {
    for (let d = 0; d < UNBOX_FRAMES; d++) {
      if (uFrames[i - d]) return i - d;
      if (uFrames[i + d]) return i + d;
    }
    return -1;
  };
  const uSize = () => {
    const r = uCanvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    uCanvas.width = Math.round(r.width * dpr);
    uCanvas.height = Math.round(r.height * dpr);
    uDrawn = -1;
    uDraw();
  };
  function uDraw() {
    const i = uNearest(uWant);
    if (i < 0) return;
    const img = uFrames[i];
    const cw = uCanvas.width, ch = uCanvas.height;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    // On short, wide screens the frame is cropped from the bottom: keep the top of the pack in
    // view (the sleeve lifts out of the top of the frame) and lose the plinth instead, but never
    // past the base of the boxes. Wider than that, the film shrinks to fit and its outer column
    // is stretched sideways to fill the gap (wall and floor run level at the edges).
    const s = Math.min(Math.max(cw / iw, ch / ih), ch / (ih * UNBOX_KEEP));
    const w = iw * s, h = ih * s, x = (cw - w) / 2;
    uCtx.drawImage(img, x, (h > ch ? 0 : (ch - h) / 2), w, h);
    if (x > 0) {
      uCtx.drawImage(img, 0, 0, 1, ih, 0, 0, Math.ceil(x) + 1, h);
      uCtx.drawImage(img, iw - 1, 0, 1, ih, Math.floor(x + w) - 1, 0, Math.ceil(x) + 1, h);
    }
    uDrawn = i;
    uCanvas.classList.add('is-ready');
  }
  // ?debug=unbox shows the numbers that drive the sequence, for checking on a phone
  const uDebug = /debug=unbox/.test(location.search) ? document.body.appendChild(Object.assign(document.createElement('div'), { style: 'position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;padding:8px 10px;background:#000;color:#0f0;font:11px/1.4 monospace;border-radius:6px;pointer-events:none' })) : null;
  const uCaps = $$('.unbox__cap');
  const uSteps = $$('.unbox__steps > span:not(.unbox__bar)');
  function unboxScroll(vh) {
    if (!UNBOX_FRAMES) return;
    const r = unbox.getBoundingClientRect();
    if (r.top < vh * 2.5 && r.bottom > -vh) uLoad();
    // Scrubbing runs while the frame is pinned: from the section top to its bottom minus one screen
    const p = reduced ? 1 : clamp(-r.top / (r.height - vh));
    uWant = Math.round(clamp(p / FILM_END) * (UNBOX_FRAMES - 1));
    if (uWant !== uDrawn) uDraw();
    let c = 0;
    UNBOX_MARKS.forEach((m, i) => { if (uWant >= m) c = i; });
    uCaps.forEach((el, i) => el.classList.toggle('is-active', i === c));
    uSteps.forEach((el, i) => el.classList.toggle('is-active', i <= c));
    $('#unboxBar').style.transform = `scaleX(${p})`;
  }
  // The frame widens as it arrives, so follow its size rather than the window's
  if ('ResizeObserver' in window) new ResizeObserver(uSize).observe(uCanvas);
  else addEventListener('resize', uSize);
  uSize();

  // Statement: split into words, light them with scroll
  const statement = $('[data-words]');
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((w) => {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.append(w); return; }
          const s = document.createElement('span'); s.className = 'word'; s.textContent = w; frag.append(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(statement);
  const words = $$('.word', statement);

  // ---------------------------------------------------------------------------
  // Scroll-driven effects (one rAF-throttled handler)
  // ---------------------------------------------------------------------------
  const nav = $('#nav');
  const darkZones = $$('[data-nav="dark"]');
  const parallax = $$('[data-parallax]');
  const expand = $('#expand');
  // The ritual: the film loops while on screen; the step it is on lights up, its bar fills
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
      // Phones: one segment per step, filled as the film moves through it
      prog.forEach((bar, i) => {
        const s = steps[i];
        const k = t >= s.to ? 1 : t <= s.from ? 0 : (t - s.from) / (s.to - s.from);
        bar.style.transform = `scaleX(${k.toFixed(3)})`;
      });
      raf = rv.paused ? 0 : requestAnimationFrame(paint);
    };
    rv.addEventListener('play', () => { if (!raf) raf = requestAnimationFrame(paint); });
    rv.addEventListener('seeked', paint);
    // Pick a step to jump the film to it
    steps.forEach((s) => $('.rstep__btn', s.li).addEventListener('click', () => {
      rv.currentTime = s.from + 0.05;
      rv.play().catch(() => {});
    }));
    if (reduced) {
      steps.forEach((s) => s.li.classList.add('is-on'));
    } else if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) rv.play().catch(() => {}); else rv.pause();
      }), { threshold: 0.35 }).observe(rv);
    }
  }

  // bloom card: the spinning tin plays over the still on hover; phones have no hover, so it plays
  // while the card is on screen. The film is only fetched the first time it is needed
  const bloomMedia = $('.card__media--bloom');
  const bloomSpin = bloomMedia && $('.card__spin', bloomMedia);
  if (bloomSpin && !reduced) {
    const spin = (on) => {
      if (on) {
        if (!bloomSpin.src) bloomSpin.src = bloomSpin.dataset.src;
        bloomSpin.play().then(() => bloomMedia.classList.add('is-spinning')).catch(() => {});
      } else {
        bloomMedia.classList.remove('is-spinning');
        setTimeout(() => { if (!bloomMedia.classList.contains('is-spinning')) { bloomSpin.pause(); bloomSpin.currentTime = 0; } }, 500);
      }
    };
    const card = bloomMedia.closest('.card');
    if (matchMedia('(hover: hover)').matches) {
      card.addEventListener('mouseenter', () => spin(true));
      card.addEventListener('mouseleave', () => spin(false));
    } else if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => es.forEach((e) => spin(e.isIntersecting)), { threshold: 0.5 }).observe(card);
    }
  }

  // Closing section: the morning-light loop plays only while it is on screen
  const finalVid = $('.final2__bg video');
  if (finalVid && !reduced && 'IntersectionObserver' in window) {
    new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) finalVid.play().catch(() => {}); else finalVid.pause();
    }), { threshold: 0.2 }).observe(finalVid);
  }

  const unbox = $('#unbox');
  const hs = $('#kitchenHs');
  const hsSticky = hs && $('.hscroll__sticky', hs);
  const hsRail = $('#kitchenRail');
  let hsOn = false, hsOver = 0;
  const hsSize = () => {
    if (!hs) return;
    hsOn = !reduced;
    hs.classList.toggle('is-on', hsOn);
    hsRail.style.transform = '';
    hsOver = hsOn ? Math.max(0, hsRail.scrollWidth - hsRail.clientWidth) : 0;
    // The section is as tall as the sideways travel, so a scroll of N px moves the rail N px
    hs.style.height = hsOn ? `${hsSticky.offsetHeight + hsOver}px` : '';
  };
  // Only a width change resizes the rail: phone toolbars showing and hiding change the height
  // on every flick, and re-measuring then would make the rail jump
  let hsW = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== hsW) { hsW = innerWidth; hsSize(); } });
  addEventListener('load', hsSize);
  hsSize();
  // What to expect: one dot per stick for the first six boxes of 30; they fill as the section scrolls past
  const field = $('#field');
  const fieldN = $('#fieldN');
  const GIFTS = { 2: 'Gua sha', 4: null, 6: null };
  const DAYS = 180; // six boxes: the stretch where the habit forms
  const dots = [], boxEls = [];
  if (field) {
    const list = $('#fieldBoxes');
    for (let b = 1, day = 1; day <= DAYS; b++) {
      const li = document.createElement('li');
      li.className = 'fbox';
      const n = 30;
      const GIFT_ICON = '<svg class="fbox__icon" viewBox="0 0 20 20" aria-hidden="true"><g class="fbox__lid"><rect x="2.5" y="6" width="15" height="3.5" rx="1"/><path d="M10 6C8.8 3.2 5.6 2.6 5.6 4.6 5.6 5.8 8 6 10 6zM10 6c1.2-2.8 4.4-3.4 4.4-1.4 0 1.2-2.4 1.4-4.4 1.4z"/></g><rect x="3.5" y="9.5" width="13" height="8" rx="1"/><path d="M10 9.5v8"/></svg>';
      const gift = b in GIFTS ? GIFT_ICON + (GIFTS[b] || 'Mystery gift') : '';
      li.innerHTML = `<span class="fbox__label label">Box ${b}</span><span class="fbox__dots"></span>` +
        (gift ? `<span class="fbox__gift${GIFTS[b] ? '' : ' is-mystery'}">${gift}</span>` : '');
      const holder = li.querySelector('.fbox__dots');
      for (let i = 0; i < n; i++, day++) {
        const d = document.createElement('i');
        if (day >= 56 && day <= 84) d.className = 'is-judge';
        holder.append(d);
        dots.push(d);
      }
      boxEls.push({ li, first: dots.length - n });
      list.append(li);
    }
    // The reorder-by date for someone ordering today: 35 days from the order
    const fmt = (d) => d.toLocaleDateString('en-AU', { day: 'numeric', month: 'long' });
    const today = new Date(), by = new Date(today); by.setDate(by.getDate() + 35);
    $('#fieldStart').innerHTML = `Order today, ${fmt(today)}, and reorder by <strong>${fmt(by)}</strong>: box 2 comes with a gua sha.`;
    if ($('#earnedNote')) $('#earnedNote').textContent = `Reorder by ${fmt(by)} and it ships inside box 2.`;
  }
  let fieldLit = -1;
  const earned = $('#earned');
  let earnedShown = false, earnedTimer = 0;
  const hideEarned = () => { clearTimeout(earnedTimer); earned.classList.remove('is-shown'); setTimeout(() => { earned.hidden = true; }, 480); };
  const GIFT_SRC = 'img/gift-gua-sha.png?v=2';
  // Once earned, box 2's tag keeps a small picture of the tool in place of the gift icon
  const keepThumb = (tag) => {
    if (!tag || tag.classList.contains('has-thumb')) return;
    const t = document.createElement('img');
    t.className = 'fbox__thumb'; t.src = GIFT_SRC; t.alt = '';
    $('.fbox__icon', tag)?.replaceWith(t);
    tag.classList.add('has-thumb');
  };
  // The gua sha rises out of box 2's tag and lands in the card; then light sweeps across the steel
  const flyGift = () => {
    const tag = boxEls[1] && $('.fbox__gift', boxEls[1].li);
    const media = $('.earned__media', earned);
    const land = () => { earned.classList.add('is-landed'); keepThumb(tag); };
    const a = tag && tag.getBoundingClientRect();
    if (!a || reduced || !media.animate || a.bottom < 0 || a.top > innerHeight) return land();
    // Where the picture rests, from layout offsets (the card is still mid-transition)
    const W = media.offsetWidth;
    const tx = earned.offsetLeft + media.offsetLeft, ty = earned.offsetTop + media.offsetTop;
    const sx = a.left + 14 - W / 2, sy = a.top + a.height / 2 - W / 2;
    const fly = document.createElement('img');
    fly.className = 'earned__fly'; fly.src = GIFT_SRC; fly.alt = '';
    fly.style.width = fly.style.height = `${W}px`;
    document.body.append(fly);
    fly.animate([
      { transform: `translate(${sx}px, ${sy}px) scale(.2) rotate(0deg)`, opacity: 0 },
      { transform: `translate(${sx}px, ${sy - 40}px) scale(.45) rotate(6deg)`, opacity: 1, offset: .18 },
      { transform: `translate(${(sx + tx) / 2}px, ${Math.min(sy, ty) - 90}px) scale(.85) rotate(-18deg)`, offset: .55 },
      { transform: `translate(${tx}px, ${ty}px) scale(1) rotate(-8deg)` },
    ], { duration: 1000, easing: 'cubic-bezier(.35, .1, .25, 1)', fill: 'forwards' }).onfinish = () => { land(); fly.remove(); };
  };
  const showEarned = () => {
    earnedShown = true;
    earned.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => { earned.classList.add('is-shown'); flyGift(); }));
    earnedTimer = setTimeout(hideEarned, 8000);
  };
  if (earned) $('.earned__x', earned).addEventListener('click', hideEarned);
  const buybar = $('#buybar');
  const hero = $('.hero');
  const shop = $('#shop');
  const finalCta = $('.final2');
  const navLinks = $$('.nav__links a');
  const sections = navLinks.map((a) => $(a.getAttribute('href')));
  let lastY = scrollY;
  let ticking = false;

  const onScroll = () => {
    const y = scrollY;
    const vh = innerHeight;

    // Nav: stick, hide on the way down, return on the way up, recolour over clay
    nav.classList.toggle('is-stuck', y > 30);
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (y > vh * 0.9 && goingDown) nav.classList.add('is-hidden');
    if (goingUp || y < vh * 0.9) nav.classList.remove('is-hidden');
    lastY = y;
    const probe = 44;
    const overDark = darkZones.some((z) => { const r = z.getBoundingClientRect(); return r.top <= probe && r.bottom >= probe; });
    nav.classList.toggle('is-light', !overDark);

    // Active nav link
    let active = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * 0.4) active = i; });
    navLinks.forEach((a, i) => a.classList.toggle('is-active', i === active));

    if (!reduced) {
      parallax.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        el.style.transform = `translate3d(0, ${(r.top) * -+el.dataset.parallax}px, 0)`;
      });

      // Unboxing: the frame grows to full bleed as it arrives, then pins while scroll plays it
      const ur = unbox.getBoundingClientRect();
      const ep = clamp((vh - ur.top) / vh);
      const minW = innerWidth < 760 ? 88 : 72;
      expand.style.setProperty('--w', `${minW + (100 - minW) * ep}%`);
      expand.style.setProperty('--r', `${22 * (1 - ep)}px`);
    }

    // Scroll-linked reveals and counters
    reveals.forEach((r) => {
      let p = reduced ? 1 : progress(r.el, vh, 0.32);
      p = easeOut(clamp(p * (1 + r.off) - r.off));
      if (Math.abs(p - r.last) < 0.002) return;
      r.last = p;
      r.el.style.setProperty('--p', p.toFixed(3));
    });
    counts.forEach((c) => {
      const p = reduced ? 1 : easeOut(progress(c.el, vh, 0.45));
      const v = Math.round(c.to * p);
      if (v === c.last) return;
      c.last = v;
      c.el.textContent = c.sep ? v.toLocaleString('en-AU') : v;
    });

    unboxScroll(vh);

    // Recipe rail: pinned, and slides sideways as you scroll down, ending on the follow card
    if (hs && hsOn) {
      const r = hs.getBoundingClientRect();
      const span = r.height - hsSticky.offsetHeight;
      const p = span > 0 ? clamp(-r.top / span) : 0;
      hsRail.style.transform = `translate3d(${-p * hsOver}px, 0, 0)`;
    }

    // Statement words
    const sr = statement.getBoundingClientRect();
    const sp = clamp((vh * 0.85 - sr.top) / (sr.height + vh * 0.35));
    const lit = Math.round(sp * words.length);
    words.forEach((w, i) => w.classList.toggle('is-lit', i < lit || reduced));


    // What to expect: light one dot per stick as the field crosses the screen
    if (field) {
      const fr = field.getBoundingClientRect();
      // Starts once the field is well on screen (top at 55% of the viewport), so box 2 and its gua sha are seen before they fill
      const fp = reduced ? 1 : clamp((vh * 0.55 - fr.top) / (fr.height + vh * 0.05));
      const n = Math.round(fp * DAYS);
      if (n !== fieldLit) {
        dots.forEach((d, i) => d.classList.toggle('is-lit', i < n));
        boxEls.forEach(({ li, first }) => li.classList.toggle('is-reached', n > first));
        // The first time the fill reaches box 2, the gua sha pops up as earned (once per visit)
        if (earned && !earnedShown && n > boxEls[1].first && fr.top < vh && fr.bottom > 0) showEarned();
        fieldN.textContent = Math.max(1, n);
        fieldLit = n;
      }
    }

    // Sticky buy bar: after the hero, not while the shop is on screen
    const hb = hero.getBoundingClientRect().bottom;
    const sb = shop.getBoundingClientRect();
    const fb = finalCta.getBoundingClientRect().top;
    const ubr = unbox.getBoundingClientRect();
    const pinned = ubr.top < vh && ubr.bottom > 0;
    buybar.classList.toggle('is-shown', hb < 0 && !(sb.top < vh && sb.bottom > 0) && fb > vh && !pinned);

    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  // ---------------------------------------------------------------------------
  // Smooth scroll (Lenis, from CDN). Falls back to native scrolling if absent.
  // ---------------------------------------------------------------------------
  const lenis = !reduced && window.Lenis ? new window.Lenis({ lerp: 0.09, wheelMultiplier: 0.9 }) : null;
  let velocity = 0;
  let prevY = scrollY;
  const marqueeTrack = $('#marquee');
  let mx = 0;
  let polledY = -1, polledVh = -1;
  const frame = (t) => {
    if (lenis) { lenis.raf(t); velocity = lenis.velocity || 0; }
    else { velocity = scrollY - prevY; prevY = scrollY; }
    // Everything scroll-linked (reveals, unboxing, counters, nav) follows the scroll position every
    // frame, not just on scroll events: Chrome on iPhone can deliver scroll events late or drop the
    // last one after a flick, which left the film on its last frame and closing CTAs invisible
    if (scrollY !== polledY || innerHeight !== polledVh) { polledY = scrollY; polledVh = innerHeight; onScroll(); }
    const ubr = unbox.getBoundingClientRect();
    if (ubr.top < innerHeight * 2.5 && ubr.bottom > -innerHeight) unboxScroll(innerHeight);
    if (uDebug) uDebug.textContent = `reduced:${reduced} lenis:${!!lenis} vh:${innerHeight} y:${Math.round(scrollY)} top:${Math.round(ubr.top)} h:${Math.round(ubr.height)} frame:${uWant}/${UNBOX_FRAMES - 1} loaded:${uFrames.filter(Boolean).length} cta:${$('.final2__ctas').style.getPropertyValue('--p') || '-'}`;
    // Marquee drifts left; scrolling adds speed, and scrolling up reverses it
    if (!reduced) {
      const half = marqueeTrack.scrollWidth / 2;
      mx -= 0.45 + velocity * 0.35;
      if (mx <= -half) mx += half;
      if (mx > 0) mx -= half;
      marqueeTrack.style.transform = `translate3d(${mx}px, 0, 0)`;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const target = id.length > 1 && $(id);
    if (!target) return;
    e.preventDefault();
    closeCart();
    if (lenis) lenis.scrollTo(target, { offset: id === '#top' ? 0 : -24, duration: 1.4 });
    else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });
  addEventListener('resize', onScroll);
  onScroll();

  // Announcement rotation and launch countdown: js/announce.js, loaded on every page

  // ---------------------------------------------------------------------------
  // Accordions
  // ---------------------------------------------------------------------------
  $$('[data-acc]').forEach((acc) => {
    acc.addEventListener('click', (e) => {
      const btn = e.target.closest('.acc__btn');
      if (!btn) return;
      const item = btn.parentElement;
      const open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  // ---------------------------------------------------------------------------
  // Gallery
  // ---------------------------------------------------------------------------
  // The first shot is the swirl film; the second is the X-ray: the box on white, with three registered layers under it
  // (inner box, see-through, structure) revealed in bands left of a handle. Source: 01-Products/Aura/Assets/web/white-hover/.
  const XRAY = [
    { key: 'lines', src: 'img/xray-lines.jpg', tag: 'Structure' },
    { key: 'glass', src: 'img/xray-glass.jpg', tag: '30 sticks' },
    { key: 'carton', src: 'img/xray-carton.jpg', tag: 'Inner box' },
  ];
  const SHOTS = [
    // The swirl (Tommy, 2026-12-13): the box spins in through a ring of water and lands among the
    // ingredients. From 05-Growth/Campaigns/2026-12-presale-story/spin-v1.mp4; it replaces the plinth shot.
    // First in the gallery (Tommy, 2026-12-13, later the same day); the X-ray box follows it.
    { video: 'img/swirl.mp4', src: 'img/swirl-poster.jpg', alt: 'The aura box spins in through a ring of water and lands among tremella, goji, longan, acerola and schisandra, with a stick beside it.' },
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
  // A gallery video plays once from the start each time its slide is shown and holds on its last
  // frame (the poster); it stops when another slide is chosen. Reduced motion: the poster only.
  const playSwirl = (root) => root.querySelectorAll('video').forEach((v) => {
    if (v.classList.contains('is-active') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      v.preload = 'auto'; v.currentTime = 0; v.play().catch(() => {});
    } else v.pause();
  });
  const thumbs = $('#thumbs');
  const main = $('#galleryMain');
  thumbs.innerHTML = SHOTS.map((s, i) => `<button type="button" class="thumb${i ? '' : ' is-active'}" role="tab" aria-selected="${!i}" aria-label="Image ${i + 1}">${s.slot ? '<span class="gallery__slot is-active label" style="position:static;height:100%;font-size:8px;padding:4px">Soon</span>' : `<img src="${s.src}" alt="" loading="lazy">`}</button>`).join('');
  main.innerHTML = SHOTS.map((s, i) => s.slot
    ? `<div class="gallery__slot label${i ? '' : ' is-active'}">${s.slot}</div>`
    : s.xray
      ? `<div class="xray${i ? '' : ' is-active'}"><img src="${s.src}" alt="${s.alt}">${XRAY.map((l) => `<img class="xray__l" data-l="${l.key}" src="${l.src}" alt="">`).join('')}${XRAY.map((l) => `<span class="xray__tag label" data-l="${l.key}">${l.tag}</span>`).join('')}<span class="xray__chip label">${matchMedia('(hover: hover)').matches ? 'Hover' : 'Drag'} to look inside</span><span class="xray__handle" aria-hidden="true"><span class="xray__knob"></span></span></div>`
      : s.video
        ? `<video src="${s.video}" poster="${s.src}" class="${i ? '' : 'is-active'}" muted playsinline preload="none" aria-label="${s.alt}"></video>`
        : `<img src="${s.src}" alt="${s.alt}" class="${[i ? '' : 'is-active', s.graphic ? 'is-graphic' : ''].join(' ').trim()}" loading="lazy">`).join('');
  const showShot = (i) => {
    $$('.thumb', thumbs).forEach((t, j) => { t.classList.toggle('is-active', j === i); t.setAttribute('aria-selected', String(j === i)); });
    [...main.children].forEach((m, j) => m.classList.toggle('is-active', j === i));
    playSwirl(main);
  };
  thumbs.addEventListener('click', (e) => { const t = e.target.closest('.thumb'); if (t) showShot($$('.thumb', thumbs).indexOf(t)); });
  // The gallery opens on a film, so it plays once when the gallery first comes into view
  if (SHOTS[0].video && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) { io.disconnect(); playSwirl(main); } }, { threshold: 0.5 });
    io.observe(main);
  }
  let sx = null;
  main.addEventListener('pointerdown', (e) => (sx = e.clientX));
  main.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) < 40) return;
    const cur = $$('.thumb', thumbs).findIndex((t) => t.classList.contains('is-active'));
    showShot((cur + (dx < 0 ? 1 : -1) + SHOTS.length) % SHOTS.length);
  });

  // X-ray: h is the handle's position, 0–100 % of the frame. Right of it, the box as sold;
  // left of it, bands of fixed width (BAND %) for the inner box and the see-through layer,
  // and the structure layer in whatever is left.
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
    const end = (e) => { if (dragging) { dragging = false; e.stopPropagation(); } };
    xr.addEventListener('pointerup', end);
    xr.addEventListener('pointercancel', end);
    draw(0);
    // Once, when the shop first comes into view: sweep the handle in to show the bands, then back out.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const io = new IntersectionObserver((ents) => {
        if (!ents[0].isIntersecting) return;
        io.disconnect();
        setTimeout(() => { if (h === 0) { tween(66, 1100); setTimeout(() => { if (!xr.matches(':hover') && !dragging) tween(0, 900); }, 2600); } }, 500);
      }, { threshold: 0.6 });
      io.observe(xr);
    }
  }

  // ---------------------------------------------------------------------------
  // Buy box
  // ---------------------------------------------------------------------------
  // Pre-sale offer, as on the ad page (js/lp.js): 1 or 2 boxes shown at the list price; the pre-sale
  // code (PRESALE.code, js/offer.js) takes them to presaleTotal() at checkout (Tommy, 2026-12-13). A cart holds at most MAX_BOXES (10 boxes, Tommy 2026-12-20; was 2, the largest tier). Each box past 2 is A$59 with PRESALE.
  const buy = $('#buy');
  const MAX_BOXES = 10;
  const plan = () => buy.querySelector('input[name="plan"]:checked').value;
  // A subscription is one box every 30 days (Tommy, 2026-12-12): no box count to choose
  const boxes = () => (plan() === 'sub' ? 1 : +buy.querySelector('input[name="tier"]:checked').value);
  const maxBoxes = (p) => (p === 'sub' ? 1 : MAX_BOXES);
  // Subscriptions (2026-12-12): the "Every 30 days" option comes on by itself once Shopify has the plan,
  // that is once SHOP.sellingPlan and SHOP.variants.sub are filled in (js/data.js). Price: PRICE.sub, A$55 a
  // box during the pre-sale (unit-economics.md); the Shopify plan must charge the same.
  // ?sub=test previews the option in this browser tab only: checkout stops with a note.
  const subLive = !!(SHOP && SHOP.sellingPlan && SHOP.variants.sub);
  let subTest = false;
  try {
    if (new URLSearchParams(location.search).get('sub') === 'test') sessionStorage.setItem('aura-sub-test', '1');
    subTest = sessionStorage.getItem('aura-sub-test') === '1';
  } catch { /* storage unavailable */ }
  if (subLive || subTest) {
    const opt = buy.querySelector('input[name="plan"][value="sub"]');
    const lab = opt.closest('label');
    opt.disabled = false;
    lab.classList.remove('is-soon');
    lab.removeAttribute('aria-disabled');
    lab.querySelector('small').textContent = 'Skip, pause or cancel any time';
  }
  // A subscription is PRICE.sub a box; NaN (shown as Price TBC) if no price is set
  // lineTotal: what Shopify charges (pre-sale price after the code), for analytics and free shipping.
  // shownTotal: what the page shows (list price; the code comes off at checkout).
  const lineTotal = (l) => (l.plan === 'single' ? oneTimeTotal(l.qty) : PRICE.sub ? PRICE.sub * l.qty : NaN);
  // A subscription shows subShown() (A$69 while PRE30 is on); the code takes it to PRICE.sub at checkout.
  const shownTotal = (l) => (l.plan === 'single' && PRESALE.code ? PRICE.single * l.qty : l.plan === 'sub' && subOff() > 0 ? subShown() * l.qty : lineTotal(l));
  const money = (v) => (Number.isFinite(v) ? fmtA(v) : 'Price TBC');
  // Tier prices follow the chosen plan: one-time pre-sale, or the subscription price
  const renderTiers = () => [1, 2].forEach((n) => {
    const t = shownTotal({ plan: plan(), qty: n });
    $(`[data-tier-price="${n}"]`, buy).innerHTML = Number.isFinite(t) ? (t < PRICE.single * n ? `<s>${fmtA(PRICE.single * n)}</s> ` : '') + fmtA(t) : 'Price TBC';
    $(`[data-tier-day="${n}"]`, buy).textContent = Number.isFinite(t) ? fmtA(Math.round((t / (PRICE.sticks * n)) * 100) / 100) + ' a day' : '';
  });
  // The pre-sale note under the tiers follows the plan too
  const note = $('.lp-presale__note', buy);
  const noteOneTime = note ? note.textContent : '';
  const updateNote = () => { if (note) note.textContent = plan() === 'sub' && PRICE.sub ? `${fmtA(PRICE.sub)} a box${subOff() > 0 ? ` with code ${PRESALE.subCode}` : ''}, every 30 days, during the pre-sale.` : noteOneTime; };
  const tiers = $('.lp-tiers', buy);
  const updateBuy = () => { tiers.classList.toggle('is-sub', plan() === 'sub'); renderTiers(); updateNote(); const ap = $('#addPrice'); if (ap) ap.textContent = money(shownTotal({ plan: plan(), qty: boxes() })); }; // gone while the button counts down
  buy.addEventListener('change', updateBuy);
  updateBuy();
  // Not on sale yet: the product reads as normal, nothing can be bought. Sales open at
  // PRESALE.start (data.js, 21 Dec 2026, 6 pm AEDT), or earlier if SHOP.open is set true.
  // Test switch (2026-12-09): ?cart=test turns the cart on in this browser tab only, so checkout
  // and the Meta pixel can be tested before launch. Everyone else sees the countdown until PRESALE.start.
  // Remove once SHOP.open is true.
  let cartTest = false;
  try {
    if (new URLSearchParams(location.search).get('cart') === 'test') sessionStorage.setItem('aura-cart-test', '1');
    cartTest = sessionStorage.getItem('aura-cart-test') === '1';
  } catch { /* storage unavailable */ }
  const onSale = !!(SHOP && (SHOP.open || !presaleIn() || cartTest));
  if (!onSale) {
    // Countdown on Add to cart and Checkout; the page reloads when it reaches zero, and they come on
    $$('button:not([data-quiz-open])', buy).forEach((b) => { b.disabled = true; b.style.cursor = 'not-allowed'; }); // the routine quiz (js/quiz.js) stays open before sales do
    const tick = () => {
      const left = presaleIn();
      if (!left) { location.reload(); return; }
      $('#addBtn').textContent = `Pre-sale starts in ${left}`;
      $('#checkout').textContent = `Pre-sale starts in ${left}`;
    };
    tick();
    setInterval(tick, 1000);
  }

  // ---------------------------------------------------------------------------
  // Cart (per-browser convenience only)
  // ---------------------------------------------------------------------------
  // Carts saved before the 2-box limit (2026-12-11) are trimmed to it
  let cart = store.get('aura-cart', []).map((l) => ({ ...l, qty: Math.min(l.qty, maxBoxes(l.plan)) }));
  const cartCount = $$('[data-cart-count]');
  const renderCart = () => {
    const n = cart.reduce((s, l) => s + l.qty, 0);
    const total = cart.reduce((s, l) => s + lineTotal(l), 0);
    cartCount.forEach((c) => (c.textContent = n));
    $('#cartTotal').textContent = money(cart.reduce((s, l) => s + shownTotal(l), 0));
    const left = PRICE.freeShipOver - total;
    $('#shipMsg').textContent = !Number.isFinite(total) ? 'Shipping at checkout' : total === 0 ? `Free AU shipping over ${fmtA(PRICE.freeShipOver)}` : left > 0 ? `${fmtA(left)} from free shipping` : 'Free AU shipping on this order';
    $('#shipBar').style.setProperty('--p', `${Number.isFinite(total) ? clamp(total / PRICE.freeShipOver) * 100 : 0}%`);
    $('#cartLines').innerHTML = cart.length ? cart.map((l, i) => `
      <div class="line" style="padding:16px 0;border-bottom:.5px solid var(--line)">
        <div class="line__img"><img src="img/studio-clay.jpg" alt=""></div>
        <div>
          <div style="font-weight:600">aura · 30 sticks</div>
          <div class="label" style="color:var(--ink-600);margin:4px 0 8px">${l.plan === 'sub' ? 'Every 30 days' : 'One-time'}</div>
          <div class="line__ctl">
            <div class="stepper stepper--sm" role="group" aria-label="Quantity">
              <button type="button" data-qty="${i}" data-d="-1" aria-label="One fewer box"${l.qty <= 1 ? ' disabled' : ''}>−</button>
              <output aria-live="polite">${l.qty}</output>
              <button type="button" data-qty="${i}" data-d="1" aria-label="One more box"${l.qty >= maxBoxes(l.plan) ? ' disabled' : ''}>+</button>
            </div>
            <button class="line__rm" data-rm="${i}">Remove</button>
          </div>
        </div>
        <div class="mono">${money(shownTotal(l))}</div>
      </div>`).join('') : '<p class="drawer__empty">Nothing here yet.</p>';
    $('#cartBuyers').hidden = !n;
    $('#checkout').disabled = !onSale || !cart.length;
    $('#checkout').style.opacity = onSale && cart.length ? 1 : 0.5;
    store.set('aura-cart', cart);
  };
  // Trustpilot score on the cart banner: stars to the nearest half, as Trustpilot draws them
  const tpHalves = Math.round(TRUSTPILOT.score * 2);
  $('#cartTp').innerHTML = `
    <img src="img/trustpilot-logo.svg" alt="Trustpilot" width="98" height="24">
    <span class="tp-stars" role="img" aria-label="${TRUSTPILOT.score} out of 5">${[0, 1, 2, 3, 4].map((i) => `<i style="--f:${clamp(tpHalves - i * 2, 0, 2) * 50}%"></i>`).join('')}</span>
    <span class="tp-line">${TRUSTPILOT.score} stars · ${TRUSTPILOT.reviews}+ reviews</span>`;
  // Buyers row: BUYERS in js/data.js. Shown while the cart has a box in it
  $('#cartBuyers').innerHTML = `<span class="cart-buyers__faces" aria-hidden="true">${BUYERS.map((b) => `<img src="${b.photo}" alt="" width="32" height="32">`).join('')}</span>
    <span><strong>${BUYERS.map((b) => b.name).join(', ')}</strong> and more have ordered</span>`;
  const openCart = () => { if (lenis) lenis.stop(); document.body.classList.add('cart-open'); $('#drawer').setAttribute('aria-hidden', 'false'); $('.drawer__close').focus({ preventScroll: true }); };
  function closeCart() { if (lenis) lenis.start(); document.body.classList.remove('cart-open'); $('#drawer').setAttribute('aria-hidden', 'true'); }
  $$('[data-open-cart]').forEach((b) => b.addEventListener('click', openCart));
  $$('[data-close-cart]').forEach((b) => b.addEventListener('click', closeCart));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCart(); });
  $('#cartLines').addEventListener('click', (e) => {
    const b = e.target.closest('[data-rm]');
    if (b) { cart.splice(+b.dataset.rm, 1); renderCart(); return; }
    // Quantity stepper in the cart (2026-12-20): 1 to maxBoxes(plan), Remove takes the line out
    const q = e.target.closest('[data-qty]');
    if (!q) return;
    const l = cart[+q.dataset.qty];
    const before = l.qty;
    const after = clamp(before + +q.dataset.d, 1, maxBoxes(l.plan));
    if (after === before) { if (before >= maxBoxes(l.plan)) toast(l.plan === 'sub' ? 'One box per subscription' : `Up to ${MAX_BOXES} boxes per order`); return; }
    l.qty = after;
    renderCart();
    if (after > before) {
      const value = (lineTotal({ plan: l.plan, qty: after }) - lineTotal({ plan: l.plan, qty: before })) || 0;
      auraTrack('add_to_cart', { currency: 'AUD', value, items: [{ item_id: 'AU-01', item_name: 'aura · 30 sticks', item_variant: l.plan === 'sub' ? 'Every 30 days' : 'One box', price: value, quantity: 1 }] });
    }
    const f = $(`[data-qty="${q.dataset.qty}"][data-d="${q.dataset.d}"]`, $('#cartLines'));
    (f && !f.disabled ? f : $(`[data-qty="${q.dataset.qty}"]:not([disabled])`, $('#cartLines')))?.focus();
  });
  buy.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!onSale) return;
    const p = plan();
    // One plan per order: Shopify's cart link applies the subscription plan to every line in it
    if (cart.some((l) => l.plan !== p)) { cart = cart.filter((l) => l.plan === p); toast(p === 'sub' ? 'Switched your cart to a subscription' : 'Switched your cart to one-time'); }
    const line = cart.find((l) => l.plan === p);
    const before = line ? line.qty : 0;
    const after = Math.min(before + boxes(), maxBoxes(p));
    if (line) line.qty = after; else cart.push({ plan: p, qty: after });
    if (before + boxes() > maxBoxes(p)) toast(p === 'sub' ? 'One box per subscription' : `Up to ${MAX_BOXES} boxes per order`);
    renderCart();
    const added = after - before;
    const value = (lineTotal({ plan: p, qty: after }) - (before ? lineTotal({ plan: p, qty: before }) : 0)) || 0;
    if (added) auraTrack('add_to_cart', { currency: 'AUD', value, items: [{ item_id: 'AU-01', item_name: 'aura · 30 sticks', item_variant: p === 'sub' ? 'Every 30 days' : 'One box', price: value / added, quantity: added }] });
    cartCount.forEach((c) => { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); });
    setTimeout(openCart, 250);
  });
  // Checkout: hand the cart to Shopify as a cart permalink (/cart/VARIANT:QTY,...).
  // Shopify then owns payment, shipping, tax, order emails and accounts.
  const checkoutUrl = () => {
    if (!SHOP || !SHOP.domain) return null;
    const lines = cart.map((l) => (SHOP.variants[l.plan] ? `${SHOP.variants[l.plan]}:${l.qty}` : null));
    if (!lines.length || lines.includes(null)) return null;
    // Campaign tags and a ?ref= code (js/account.js) ride along to checkout
    const extra = new URLSearchParams();
    const utm = window.auraUtm ? window.auraUtm() : {};
    Object.keys(utm).forEach((k) => extra.set(k, utm[k]));
    const ref = window.auraRef ? window.auraRef() : '';
    const sub = cart.find((l) => l.plan === 'sub');
    // The pre-sale code rides along: PRESALE.code on one-time orders, PRESALE.subCode on a subscription,
    // with any ?ref= code (comma-separated)
    // One-time: oneTimeCode() (js/data.js) is PRESALE.code, or the quiz code on 1 box once the quiz is done
    const one = cart.find((l) => l.plan === 'single');
    // The card game's extra 5% (MATCH, js/data.js) stacks on top once earned
    const codes = [sub ? PRESALE.subCode : oneTimeCode(one ? one.qty : 1), typeof matchCode === 'function' ? matchCode() : '', ref].filter(Boolean);
    if (codes.length) extra.set('discount', codes.join(','));
    if (sub) {
      // Subscriptions: Shopify's cart permalink ignores selling_plan (checked 2026-12-12: it charged A$69
      // one-time), so a subscription goes through /cart/add, which takes the plan, then on to checkout.
      // The cart holds one plan at a time, so this is the only line.
      if (!SHOP.sellingPlan) return null;
      // items[] form so the gift (SHOP.gift, one-time, A$0) rides along without joining the renewals
      const u = new URL(`https://${SHOP.domain}/cart/add`);
      u.searchParams.append('items[][id]', SHOP.variants.sub);
      u.searchParams.append('items[][quantity]', sub.qty);
      u.searchParams.append('items[][selling_plan]', SHOP.sellingPlan);
      if (SHOP.gift) { u.searchParams.append('items[][id]', SHOP.gift); u.searchParams.append('items[][quantity]', '1'); }
      u.searchParams.set('return_to', `/checkout${extra.toString() ? `?${extra}` : ''}`);
      return u.toString();
    }
    if (SHOP.gift) lines.push(`${SHOP.gift}:1`); // one free gua sha per pre-sale order
    const u = new URL(`https://${SHOP.domain}/cart/${lines.join(',')}`);
    extra.forEach((v, k) => u.searchParams.set(k, v));
    return u.toString();
  };

  $('#checkout').addEventListener('click', () => {
    if (!onSale) return;
    if (cart.some((l) => l.plan === 'sub') && !subLive) { toast('Subscriptions aren\u2019t set up in Shopify yet'); return; }
    auraTrack('begin_checkout', {
      currency: 'AUD',
      value: cart.reduce((s, l) => s + lineTotal(l), 0) || 0,
      items: cart.map((l) => ({ item_id: 'AU-01', item_name: 'aura · 30 sticks', item_variant: l.plan === 'sub' ? 'Every 30 days' : 'One box', price: lineTotal(l) / l.qty, quantity: l.qty })),
    });
    const url = checkoutUrl();
    if (!url) { toast('Checkout is not connected in this draft'); return; }
    location.href = url;
  });
  renderCart();

  // Newsletter: every email field posts to Brevo (js/signup.js)
  if (window.auraWireSignup) {
    const say = (t) => toast(t);
    auraWireSignup($('#finalNews'), $('#finalEmail'), 'closing', say);
    auraWireSignup($('#bloomNews'), $('#bloomEmail'), 'bloom', say);
    auraWireSignup($('#news'), $('#newsEmail'), 'footer', say);
  }

  // ---------------------------------------------------------------------------
  // Rails: arrow buttons, and drag to scroll with a mouse
  // ---------------------------------------------------------------------------
  $$('[data-rail-prev], [data-rail-next]').forEach((b) => b.addEventListener('click', () => {
    const rail = $('#' + (b.dataset.railPrev || b.dataset.railNext));
    const card = rail.firstElementChild;
    const step = card ? card.getBoundingClientRect().width + 20 : 320;
    rail.scrollBy({ left: b.dataset.railPrev ? -step : step, behavior: reduced ? 'auto' : 'smooth' });
  }));
  $$('.rail').forEach((rail) => {
    let down = false, sx = 0, sl = 0, moved = false;
    rail.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; rail.classList.add('is-dragging'); });
    addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; rail.scrollLeft = sl - dx; });
    addEventListener('pointerup', () => { down = false; rail.classList.remove('is-dragging'); });
    // A drag should not count as a click on a card
    rail.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });

  // ---------------------------------------------------------------------------
  // Instagram lightbox. Nothing loads from Instagram until a video is opened.
  // The uncaptioned embed is used: captions on these posts are not cleared.
  // ---------------------------------------------------------------------------
  const lb = $('#lightbox');
  const openLb = (id) => {
    $('#lbFrame').innerHTML = `<iframe src="https://www.instagram.com/p/${id}/embed/" title="Instagram video" allowfullscreen loading="eager"></iframe>`;
    $('#lbLink').href = `https://www.instagram.com/p/${id}/`;
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-open');
    if (lenis) lenis.stop();
    $('.lightbox__panel .drawer__close').focus({ preventScroll: true });
  };
  const closeLb = () => {
    if (!document.body.classList.contains('lb-open')) return;
    document.body.classList.remove('lb-open');
    lb.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
    setTimeout(() => ($('#lbFrame').innerHTML = ''), 480);
  };
  if (window.AURA_NO_EMBEDS) {
    // Hosts that block embedded sites: each card links out to the post instead
    $$('[data-ig]').forEach((c) => {
      const a = document.createElement('a');
      a.className = c.className;
      a.href = `https://www.instagram.com/p/${c.dataset.ig}/`;
      a.target = '_blank';
      a.rel = 'noopener';
      a.innerHTML = c.innerHTML;
      a.dataset.ig = c.dataset.ig;
      a.style.cssText = c.style.cssText;
      a.style.textDecoration = 'none';
      c.replaceWith(a);
    });
  } else {
    $$('[data-ig]').forEach((c) => c.addEventListener('click', () => openLb(c.dataset.ig)));
  }
  $$('[data-close-lb]').forEach((b) => b.addEventListener('click', closeLb));

  // Recipe cards play their video on hover (on touch screens: while the card is in view).
  // A card whose file is missing simply stays a typeset cover.
  const vcards = $$('.vcard').filter((c) => c.querySelector('.vcard__video'));
  const startVid = (card) => {
    const v = card.querySelector('.vcard__video');
    if (!v || reduced || card.dataset.novideo) return;
    if (!v.src) {
      v.src = v.dataset.src;
      v.addEventListener('error', () => { card.dataset.novideo = '1'; card.classList.remove('is-playing'); }, { once: true });
    }
    card._want = true;
    const go = () => { if (card._want) v.play().then(() => card.classList.add('is-playing')).catch(() => {}); };
    // The first play() can fail while the file is still loading: retry once it can play
    v.play().then(() => card.classList.add('is-playing')).catch(() => v.addEventListener('canplay', go, { once: true }));
  };
  const stopVid = (card) => {
    const v = card.querySelector('.vcard__video');
    card._want = false;
    card.classList.remove('is-playing');
    if (v && v.src) v.pause();
  };
  if (matchMedia('(hover: hover)').matches) {
    vcards.forEach((c) => {
      c.addEventListener('mouseenter', () => startVid(c));
      c.addEventListener('mouseleave', () => stopVid(c));
      c.addEventListener('focus', () => startVid(c));
      c.addEventListener('blur', () => stopVid(c));
    });
  } else if ('IntersectionObserver' in window) {
    const vio = new IntersectionObserver((es) => es.forEach((e) => (e.intersectionRatio > 0.7 ? startVid(e.target) : stopVid(e.target))), { threshold: [0, 0.7] });
    vcards.forEach((c) => vio.observe(c));
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-shown');
    clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.remove('is-shown'), 2600);
  }
})();
