/* aura — card game popup on the ad page (aura.html). Tommy, 2026-12-18.
   Four face-down cards. Turn three: they always match, and the match is an extra MATCH.pct% off at checkout
   (MATCH in js/data.js). An email unlocks the code. Wording "Try your luck. Match 3 cards to see what you win."
   is Tommy's instruction, 2026-12-18, over the advice to disclose that every card is the same; see decisions.md.

   Email: the same Brevo list as every other field (js/signup.js, source 'match'), with the same unticked
   marketing opt-in box as the quiz. Nothing is sent without it. Once it is in, matchEarn() stores the code and
   'aura:match' tells the code box (js/offer.js) to show it; the checkout links in js/lp.js and js/site.js add it.

   Opens once per browser, 15 s after landing or at half the page, whichever comes first; never for someone who
   has the code already, and never on top of the quiz or another dialog. ?match=1 opens it at once. */
(() => {
  'use strict';
  if (typeof MATCH === 'undefined' || !MATCH.code) return;

  const SEEN = 'aura-match-seen';
  const DELAY = 15000;
  const force = new URLSearchParams(location.search).get('match') === '1' || location.hash === '#match';
  const track = (n, p) => { if (window.auraTrack) window.auraTrack(n, p); };
  const ARR = '<span class="arr" aria-hidden="true">→</span>';
  const OFFER = `${MATCH.pct}% off`;
  const seen = () => { try { return localStorage.getItem(SEEN) === '1'; } catch { return false; } };
  const markSeen = () => { try { localStorage.setItem(SEEN, '1'); } catch { /* storage unavailable */ } };

  // ---------- Markup ----------
  const root = document.createElement('dialog');
  root.className = 'match';
  root.setAttribute('aria-labelledby', 'matchTitle');
  root.innerHTML = `
    <div class="match__panel">
      <button type="button" class="match__x" data-match-close aria-label="Close">✕</button>
      <div class="match__body" data-match-body></div>
      <figure class="match__art" aria-hidden="true">
        <img src="img/stick-pour-close.jpg" alt="" loading="lazy">
        <img src="img/ing-tremella.jpg" alt="" loading="lazy">
        <img src="img/pack-white.jpg" alt="" loading="lazy">
      </figure>
    </div>`;
  document.body.appendChild(root);
  const body = root.querySelector('[data-match-body]');

  let turned = 0, opener = null;

  const card = (i) => `
    <li><button type="button" class="match__card" data-i="${i}" aria-label="Card ${i + 1}, face down">
      <span class="match__inner">
        <span class="match__back"><span class="match__j">J</span></span>
        <span class="match__face"><strong>${MATCH.pct}%</strong><span>off</span></span>
      </span>
    </button></li>`;

  const renderGame = () => {
    turned = 0;
    body.innerHTML = `
      <h2 class="display d-md" id="matchTitle">Try your luck.</h2>
      <p class="match__sub">Match 3 cards to see what you win.</p>
      <ul class="match__grid">${[0, 1, 2, 3].map(card).join('')}</ul>
      <p class="match__fine" data-match-status role="status">Turn any three.</p>`;
  };

  const renderEmail = () => {
    body.innerHTML = `
      <p class="label match__eyebrow">You matched 3</p>
      <h2 class="display d-md" id="matchTitle">You won an extra ${OFFER}.</h2>
      <p class="match__sub">Enter your email and we’ll send you your code. It stacks with the pre-sale price.</p>
      <form class="quiz__email match__form" data-match-email novalidate>
        <label for="matchEmail" class="sr-only">Email address</label>
        <input id="matchEmail" type="email" required placeholder="Email address" autocomplete="email" inputmode="email">
        <label class="quiz__consent">
          <input id="matchConsent" type="checkbox" required>
          <span class="quiz__tick" aria-hidden="true"></span>
          <span>Yes, send me the Jing letter by email: launches, recipes and research notes, occasionally.</span>
        </label>
        <p class="quiz__msg label" role="status" hidden></p>
        <button type="submit" class="btn btn--block quiz__next">Get my code ${ARR}</button>
        <p class="quiz__fine">Unsubscribe at any time. <a href="privacy.html">Privacy</a></p>
      </form>`;
    root.querySelector('#matchEmail').focus({ preventScroll: true });
  };

  const renderCode = () => {
    body.innerHTML = `
      <p class="label match__eyebrow">You’re on the list</p>
      <h2 class="display d-md" id="matchTitle">An extra ${OFFER}.</h2>
      <p class="match__code"><span class="label">Your code</span><strong>${MATCH.code}</strong></p>
      <p class="match__sub">It is added at checkout for you, on top of the pre-sale price. We’ve emailed it to you too.</p>
      <button type="button" class="btn btn--block quiz__next" data-match-shop>Shop aura ${ARR}</button>`;
  };

  // ---------- Play: every card is the offer, so any three match ----------
  const flip = (btn) => {
    if (turned >= 3 || btn.classList.contains('is-up')) return;
    btn.classList.add('is-up');
    btn.setAttribute('aria-label', `Card ${+btn.dataset.i + 1}, ${OFFER}`);
    turned++;
    const status = body.querySelector('[data-match-status]');
    if (turned < 3) { status.textContent = turned === 1 ? 'Two more.' : 'One more.'; return; }
    status.textContent = 'A match.';
    body.querySelectorAll('.match__card.is-up').forEach((c) => { c.classList.add('is-matched'); c.disabled = true; });
    // The fourth turns over too, so nothing is left hidden
    const last = body.querySelector('.match__card:not(.is-up)');
    setTimeout(() => { if (last) { last.classList.add('is-up', 'is-rest'); last.disabled = true; } }, 450);
    track('match_complete', {});
    setTimeout(renderEmail, 1500);
  };

  // ---------- Open and close ----------
  const show = () => {
    if (root.open || matchEarned()) return;
    markSeen();
    opener = document.activeElement;
    renderGame();
    root.showModal();
    document.documentElement.classList.add('match-open');
    track('match_open', { trigger: force ? 'link' : 'auto' });
  };
  const close = () => { if (root.open) root.close(); };
  root.addEventListener('close', () => {
    document.documentElement.classList.remove('match-open');
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  });
  root.addEventListener('click', (e) => {
    if (e.target === root || e.target.closest('[data-match-close]')) return close(); // backdrop or ✕
    const c = e.target.closest('.match__card');
    if (c) return flip(c);
    if (e.target.closest('[data-match-shop]')) {
      close();
      const shop = document.querySelector('#shop');
      if (shop) shop.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  root.addEventListener('submit', async (e) => {
    const form = e.target.closest('[data-match-email]');
    if (!form) return;
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const msg = form.querySelector('.quiz__msg');
    const say = (t) => { msg.textContent = t; msg.hidden = false; };
    const email = form.querySelector('#matchEmail');
    const consent = form.querySelector('#matchConsent');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) { say('That email doesn’t look right.'); email.focus(); return; }
    if (!consent.checked) { say('Tick the box to join the letter and get your code.'); consent.focus(); return; }
    msg.hidden = true;
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    const address = email.value.trim();
    // Two jobs at once: the Brevo list (js/signup.js) and the code email (POST /api/match-offer on the worker)
    const [res, mailed] = await Promise.all([
      window.auraSubscribe ? window.auraSubscribe(address, 'match') : 'error',
      fetch('/api/match-offer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: address, consent: true }) })
        .then((r) => r.ok).catch(() => false),
    ]);
    track('match_email', { sent: mailed ? 'yes' : 'no' });
    btn.disabled = false; btn.removeAttribute('aria-busy');
    if (res === 'invalid') { say('That email doesn’t look right.'); return; }
    // 'error' (Brevo unreachable) does not keep the visitor from their code, as in the quiz
    matchEarn();
    document.dispatchEvent(new CustomEvent('aura:match'));
    renderCode();
  });

  // ---------- When to open ----------
  // The code email links to /aura?match=won: the code comes back in that browser too, with no popup
  const params = new URLSearchParams(location.search);
  if (params.get('match') === 'won') {
    matchEarn(); markSeen();
    document.dispatchEvent(new CustomEvent('aura:match'));
    params.delete('match');
    history.replaceState(null, '', location.pathname + (params.toString() ? `?${params}` : '') + location.hash);
    return;
  }
  if (force) { show(); return; }
  if (seen() || matchEarned()) return;
  const busy = () => document.documentElement.classList.contains('quiz-open') || !!document.querySelector('dialog[open]:not(.match)');
  let timer;
  const trigger = () => {
    clearTimeout(timer);
    removeEventListener('scroll', onScroll);
    if (busy()) { timer = setTimeout(trigger, 5000); return; }
    show();
  };
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (max > 0 && scrollY / max > 0.5) trigger();
  };
  timer = setTimeout(trigger, DELAY);
  addEventListener('scroll', onScroll, { passive: true });
})();
