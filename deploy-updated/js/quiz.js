/* aura — routine quiz: "How would aura fit into your current skin routine?" Tommy, 2026-12-13.
   Home shop section (index.html) and the ad page (aura.html). A card in the buy box ([data-quiz-entry])
   opens a full-screen quiz: five questions, an email step, then the visitor's own routine with aura beside it and the
   code QUIZ.code (js/data.js). Nothing is priced here: the amounts come from QUIZ, PRICE and
   oneTimeTotal() in js/data.js. Load after data.js and offer.js.

   Claims (03-Compliance/claims-register.md). The quiz asks about habits, never about skin concerns, and
   the result promises nothing: a concern matched to an ingredient would be a skin claim on a botanical
   (row 13, never). The result uses only wording already on the site: the routine graphic (img/routine.jpg:
   topical in order, aura ingested, "A step added, not a step replaced."), How to take it, row 1 verbatim
   for vitamin C, and the FAQ's 8 to 12 weeks as when to judge (row 8). No botanical is named. */
(() => {
  'use strict';
  const entries = [...document.querySelectorAll('[data-quiz-entry]')];
  if (!entries.length) return;
  if (typeof QUIZ === 'undefined' || !QUIZ.code) { entries.forEach((e) => e.remove()); return; }

  const fmtA = (n) => 'A$' + (Number.isInteger(n) ? n : n.toFixed(2));
  const track = (n, p) => { if (window.auraTrack) window.auraTrack(n, p); };
  const ARR = '<span class="arr">→</span>';
  const esc = (t) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const COPY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

  // ---------------------------------------------------------------------------
  // Questions. `multi` allows several answers; `none` is the answer that clears the others.
  // ---------------------------------------------------------------------------
  const STEPS = [
    { id: 'when', title: 'When is your skincare routine?', sub: 'Choose the one closest to most days.', options: [
      { v: 'am', label: 'Morning', icon: icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>') },
      { v: 'pm', label: 'Evening', icon: icon('<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/>') },
      { v: 'both', label: 'Morning and evening', icon: icon('<circle cx="8" cy="12" r="3"/><path d="M8 5v1.5M8 17.5V19M2.5 12H1M4 8l-1-1M4 16l-1 1"/><path d="M21.5 14.5a5 5 0 0 1-6-6 5 5 0 1 0 6 6Z"/>') },
      { v: 'none', label: 'I don’t have one yet', icon: icon('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>') },
    ] },
    { id: 'steps', title: 'What is in your topical skin routine?', sub: 'Choose every step you use.', multi: true, none: 'none', options: [
      { v: 'cleanser', label: 'Cleanser', icon: icon('<rect x="7" y="9" width="8" height="12" rx="2"/><path d="M11 9V5h4M9 5h4"/><path d="M18.5 12.5c.8 1 1.2 1.7 1.2 2.3a1.2 1.2 0 0 1-2.4 0c0-.6.4-1.3 1.2-2.3Z"/>') },
      { v: 'exfoliant', label: 'Exfoliant', icon: icon('<rect x="6" y="8" width="12" height="13" rx="2"/><path d="M9 8V5h6v3"/><circle cx="10" cy="13" r=".6"/><circle cx="14" cy="12" r=".6"/><circle cx="12" cy="16" r=".6"/><circle cx="15" cy="17" r=".6"/><circle cx="9" cy="17.5" r=".6"/>') },
      { v: 'toner', label: 'Toner', icon: icon('<rect x="6" y="9" width="8" height="12" rx="1.5"/><path d="M8 9V5h4v4M6 14h8"/><circle cx="18.5" cy="14" r="2.5"/>') },
      { v: 'essence', label: 'Essence', icon: icon('<path d="M9 3h6v4l2 3v10a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V10l2-3Z"/><path d="M7 14h10"/>') },
      { v: 'serum', label: 'Serum', icon: icon('<rect x="7" y="12" width="8" height="9" rx="1.5"/><path d="M11 12V8M9.5 8h3V4.5a1.5 1.5 0 0 0-3 0Z"/><path d="M19 7c.7.9 1 1.5 1 2a1 1 0 0 1-2 0c0-.5.3-1.1 1-2Z"/>') },
      { v: 'eye', label: 'Eye cream', icon: icon('<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>') },
      { v: 'moisturiser', label: 'Moisturiser', icon: icon('<rect x="4" y="12" width="14" height="8" rx="1.5"/><path d="M5 12V9.5h12V12"/><path d="M19 4a3 3 0 0 1 0 5"/>') },
      { v: 'oil', label: 'Face oil', icon: icon('<path d="M12 3c3.5 4.2 5.5 7.3 5.5 10.2a5.5 5.5 0 0 1-11 0C6.5 10.3 8.5 7.2 12 3Z"/><path d="M9.5 14a2.5 2.5 0 0 0 2.5 2.5"/>') },
      { v: 'sunscreen', label: 'Sunscreen', icon: icon('<path d="M6 4h6l-1 13H7Z"/><rect x="7" y="17" width="4" height="3.5" rx=".8"/><circle cx="18" cy="11" r="2"/><path d="M18 6.5V8M18 14v1.5M13.5 11H15M21 11h1.5"/>') },
      { v: 'mask', label: 'Face mask', icon: icon('<path d="M5 6c2.3-1.3 4.6-2 7-2s4.7.7 7 2v6c0 4.5-3 7.5-7 8.5-4-1-7-4-7-8.5Z"/><path d="M8.5 10.5h2M13.5 10.5h2M10 15c1.3.7 2.7.7 4 0"/>') },
      { v: 'none', label: 'Nothing yet', icon: icon('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>') },
    ] },
    { id: 'drink', title: 'What do you drink most days?', sub: 'One stick stirs into at least 250 mL of it.', options: [
      { v: 'water', label: 'Water', icon: icon('<path d="M6 3h12l-1.5 18h-9Z"/><path d="M6.6 10h10.8"/>') },
      { v: 'hot', label: 'Coffee or tea', icon: icon('<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3v3M12 3v3"/>') },
      { v: 'smoothie', label: 'Smoothie or juice', icon: icon('<path d="M6 8h12l-1.5 13h-9Z"/><path d="M5 8h14M14 8l2-6"/>') },
      { v: 'milk', label: 'Milk or a milk alternative', icon: icon('<path d="M8 3h8v3l2 4v10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V10l2-4Z"/><path d="M6 13h12"/>') },
    ] },
    // Tools and treatments (Tommy, 2026-12-13). Named as the visitor names them; the result lists them and says nothing about what they do.
    { id: 'tools', title: 'Anything else in your routine?', sub: 'Tools and treatments. Choose all that apply.', multi: true, none: 'none', options: [
      { v: 'guasha', label: 'Gua sha', icon: icon('<path d="M5 15c-1.5-4 1-9 6-10 4-.8 8 1.5 8.5 5 .4 2.5-1.5 4-3.5 3.5-1.8-.5-3 .5-4 2.5-1.2 2.4-5.8 2.5-7-1Z"/>') },
      { v: 'roller', label: 'Face roller', icon: icon('<rect x="5" y="3" width="14" height="6" rx="3"/><path d="M12 9v4M10.5 13h3v8h-3Z"/>') },
      { v: 'tape', label: 'Face tape', icon: icon('<circle cx="10" cy="11" r="7"/><circle cx="10" cy="11" r="2.5"/><path d="M10 18h11v-4h-4.6"/>') },
      { v: 'redlight', label: 'Red light therapy', icon: icon('<path d="M9 18h6M10 21h4"/><path d="M8.5 15a6 6 0 1 1 7 0c-.6.5-1 1.2-1 2v1h-5v-1c0-.8-.4-1.5-1-2Z"/>') },
      { v: 'microcurrent', label: 'Microcurrent device', icon: icon('<path d="M13 2 5 13h6l-1 9 8-11h-6Z"/>') },
      { v: 'massage', label: 'Facial massage', icon: icon('<path d="M7 20v-7.5a1.5 1.5 0 0 1 3 0V6a1.5 1.5 0 0 1 3 0v5a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0V16c0 2.5-2 5-5 5h-3c-1.6 0-3-.4-4-1Z"/>') },
      { v: 'none', label: 'None of these', icon: icon('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>') },
    ] },
    { id: 'habit', title: 'How do daily habits go for you?', sub: 'Be honest. It changes the advice, not the offer.', options: [
      { v: 'easy', label: 'Once it starts, it sticks', icon: icon('<path d="M4 12.5l5 5L20 6.5"/>') },
      { v: 'most', label: 'Most days', icon: icon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15l2 2 4-4"/>') },
      { v: 'stop', label: 'I start, then stop', icon: icon('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>') },
    ] },
  ];
  const COUNT = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'][STEPS.length] || String(STEPS.length);
  // Thinnest to thickest, the order on img/routine.jpg, with the added steps slotted in
  const TOPICAL = ['cleanser', 'exfoliant', 'toner', 'essence', 'serum', 'eye', 'moisturiser', 'oil', 'sunscreen', 'mask'];
  const NAME = { cleanser: 'Cleanser', exfoliant: 'Exfoliant', toner: 'Toner', essence: 'Essence', serum: 'Serum', eye: 'Eye cream', moisturiser: 'Moisturiser', oil: 'Face oil', sunscreen: 'Sunscreen', mask: 'Face mask' };
  const TOOLS = ['guasha', 'roller', 'tape', 'redlight', 'microcurrent', 'massage'];
  const TOOL = { guasha: 'Gua sha', roller: 'Face roller', tape: 'Face tape', redlight: 'Red light therapy', microcurrent: 'Microcurrent device', massage: 'Facial massage' };
  const DRINK = { water: 'water', hot: 'coffee or tea', smoothie: 'smoothie or juice', milk: 'milk' };
  const HABIT = {
    easy: 'Tie it to that drink and the habit is already there.',
    most: 'Take it at the same time each day, so it becomes a habit rather than a decision.',
    stop: 'Keep the box in sight, where you make the drink. Take it at the same time each day, so it becomes a habit rather than a decision.',
  };

  // ---------------------------------------------------------------------------
  // Entry card in the buy box
  // ---------------------------------------------------------------------------
  const renderEntries = () => {
    const done = quizEarned();
    entries.forEach((el) => {
      el.classList.toggle('is-done', done);
      el.innerHTML = done
        ? `<span class="quiz-entry__text"><strong>Your quiz code: ${QUIZ.code}</strong><span>${fmtA(QUIZ.off)} off your first box. Applied at checkout on one box.</span></span>
           <button type="button" class="quiz-entry__btn" data-quiz-open>See my routine ${ARR}</button>`
        : `<span class="quiz-entry__text"><strong>How would aura fit into your current skin routine?</strong><span>${COUNT} questions and your email, about a minute. ${fmtA(QUIZ.off)} off your first box at the end.</span></span>
           <button type="button" class="quiz-entry__btn" data-quiz-open>Take the quiz ${ARR}</button>`;
    });
  };
  renderEntries();

  // ---------------------------------------------------------------------------
  // Overlay
  // ---------------------------------------------------------------------------
  const root = document.createElement('div');
  root.className = 'quiz';
  root.hidden = true;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Routine quiz');
  root.setAttribute('data-lenis-prevent', '');
  root.innerHTML = `
    <div class="quiz__bar">
      <span class="label">Routine quiz</span>
      <span class="wordmark" aria-hidden="true">aura</span>
      <button type="button" class="quiz__close label" data-quiz-close>Close <span aria-hidden="true">✕</span></button>
    </div>
    <div class="quiz__grid">
      <figure class="quiz__media"><img src="img/pack-white-open.jpg" alt="The aura box, opened: thirty sticks standing inside." loading="lazy"></figure>
      <div class="quiz__panel"><div class="quiz__inner" data-quiz-body tabindex="-1"></div></div>
    </div>`;
  document.body.appendChild(root);
  const body = root.querySelector('[data-quiz-body]');

  let answers = {};
  try { answers = JSON.parse(sessionStorage.getItem('aura-quiz-answers') || '{}') || {}; } catch { /* storage unavailable */ }
  const complete = () => STEPS.every((s) => (s.multi ? (answers[s.id] || []).length : answers[s.id]));
  let step = 0;
  let opener = null;

  const save = () => { try { sessionStorage.setItem('aura-quiz-answers', JSON.stringify(answers)); } catch { /* storage unavailable */ } };
  const picked = (s) => (s.multi ? (answers[s.id] || []) : (answers[s.id] ? [answers[s.id]] : []));

  const renderStep = () => {
    const s = STEPS[step];
    const sel = picked(s);
    const last = step === STEPS.length - 1;
    body.innerHTML = `
      <div class="quiz__top">
        <span class="label">Step ${step + 1} of ${STEPS.length}</span>
        ${step > 0 ? '<button type="button" class="quiz__back label" data-quiz-back>← Back</button>' : ''}
      </div>
      <div class="quiz__progress" role="progressbar" aria-valuemin="0" aria-valuemax="${STEPS.length}" aria-valuenow="${step + 1}" aria-label="Quiz progress"><span style="width:${((step + 1) / STEPS.length) * 100}%"></span></div>
      <fieldset class="quiz__q">
        <legend class="display d-md">${s.title}</legend>
        <p class="quiz__sub">${s.sub}</p>
        <div class="quiz__opts${s.options.length > 4 ? ' quiz__opts--grid' : ''}">
          ${s.options.map((o) => `
          <label class="quiz__opt">
            <input type="${s.multi ? 'checkbox' : 'radio'}" name="quiz-${s.id}" value="${o.v}"${sel.includes(o.v) ? ' checked' : ''}>
            <span class="quiz__icon">${o.icon}</span>
            <span class="quiz__label">${o.label}</span>
            <span class="quiz__tick" aria-hidden="true"></span>
          </label>`).join('')}
        </div>
      </fieldset>
      <button type="button" class="btn btn--block quiz__next" data-quiz-next${sel.length ? '' : ' disabled'}>${last ? 'See my routine' : 'Continue'} ${ARR}</button>
      <p class="quiz__fine">${last ? 'Last one.' : step === 0 ? 'Takes less than a minute.' : `${STEPS.length - step - 1} more after this.`}</p>`;
  };

  // Email step (Tommy, 2026-12-13: "yes" to asking for an email before the code). Shown once, after the last
  // question and before the result. The address goes to the Brevo list through js/signup.js, the same as every
  // other email field on the site. If Brevo cannot be reached the visitor still gets their routine and code.
  // Marketing opt-in (Tommy, 2026-12-13): a tick box, not ticked for them, that must be ticked along with a valid
  // address before the routine and code show. Nothing is sent to Brevo without it.
  // Result email (Tommy, 2026-12-13): once they opt in, Brevo also emails them the routine and the code. The site's
  // worker sends it (POST /api/quiz-result, worker/index.js in Jing-Herbal/web) since the Brevo key cannot sit in a
  // page. It is sent once, with the answers as they stood at the email step; a failure never blocks the result.
  let mailedTo = '';
  const sendResult = async (email) => {
    try {
      const r = await fetch('/api/quiz-result', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, consent: true, answers }) });
      const j = await r.json().catch(() => ({}));
      return r.ok && j.ok === true;
    } catch { return false; }
  };
  const renderEmail = () => {
    body.innerHTML = `
      <div class="quiz__top">
        <span class="label">Last step</span>
        <button type="button" class="quiz__back label" data-quiz-back>← Back</button>
      </div>
      <div class="quiz__progress" role="progressbar" aria-valuemin="0" aria-valuemax="${STEPS.length}" aria-valuenow="${STEPS.length}" aria-label="Quiz progress"><span style="width:100%"></span></div>
      <form class="quiz__email" data-quiz-email novalidate>
        <h2 class="display d-md">Your routine is ready.</h2>
        <p class="quiz__sub">Join the Jing letter to see it, with your code for ${fmtA(QUIZ.off)} off your first box.</p>
        <label for="quizEmail" class="sr-only">Email address</label>
        <input id="quizEmail" type="email" required placeholder="Email address" autocomplete="email" inputmode="email">
        <label class="quiz__consent">
          <input id="quizConsent" type="checkbox" required>
          <span class="quiz__tick" aria-hidden="true"></span>
          <span>Yes, send me the Jing letter by email: launches, recipes and research notes, occasionally.</span>
        </label>
        <p class="quiz__msg label" role="status" hidden></p>
        <button type="submit" class="btn btn--block quiz__next">See my routine ${ARR}</button>
        <p class="quiz__fine">Unsubscribe at any time. <a href="privacy.html">Privacy</a></p>
      </form>`;
  };

  const renderResult = () => {
    const a = answers;
    const topical = a.when === 'none' ? [] : TOPICAL.filter((t) => (a.steps || []).includes(t));
    const drink = DRINK[a.drink];
    const n = topical.length;
    const title = a.when === 'am' ? `Morning, in your ${drink}.`
      : a.when === 'pm' ? `Evening, in your ${drink}.`
      : a.when === 'both' ? `Morning or evening, in your ${drink}.`
      : `One step, in your ${drink}.`;
    const tools = TOOLS.filter((t) => (a.tools || []).includes(t));
    const m = tools.length;
    const has = [n ? `${n} topical ${n === 1 ? 'step' : 'steps'}` : '', m ? `${m} ${m === 1 ? 'tool' : 'tools'}` : ''].filter(Boolean).join(' and ');
    const lede = has
      ? `Your routine has ${has}. aura is ingested, so it can sit alongside any of them, at any time.${a.when === 'both' ? ' Pick morning or evening and keep to it.' : ''}`
      : 'No routine yet. aura is ingested, so it does not need one: one stick, once a day.';
    const num = (i) => String(i).padStart(2, '0');
    const price = oneTimeTotal(1);
    body.innerHTML = `
      <div class="quiz__top">
        <span class="label">Your routine</span>
        <button type="button" class="quiz__back label" data-quiz-edit>Edit answers</button>
      </div>
      <h2 class="display d-md quiz__title">${title}</h2>
      <p class="quiz__sub">${lede}</p>
      <ol class="quiz__routine">
        ${topical.map((t, i) => `<li><span class="quiz__num">${num(i + 1)} · Topical</span><span class="quiz__name">${NAME[t]}</span></li>`).join('')}
        ${tools.map((t, i) => `<li><span class="quiz__num">${num(n + i + 1)} · Tool</span><span class="quiz__name">${TOOL[t]}</span></li>`).join('')}
        <li class="is-aura"><span class="quiz__num">${num(n + m + 1)} · Ingested · Any time</span><span class="quiz__name"><span class="wordmark">aura</span></span><span class="quiz__how">One stick, stirred into at least 250 mL of ${drink}. About a minute.</span></li>
      </ol>
      ${n + m ? '<p class="quiz__motto">A step added, not a step replaced.</p>' : ''}
      <ul class="quiz__notes">
        <li><strong>Keeping it up.</strong> ${HABIT[a.habit]}</li>
        <li><strong>What is in a stick.</strong> Each stick has 60 mg of vitamin C. Vitamin C contributes to normal collagen formation for the normal function of skin.</li>
        <li><strong>When to judge it.</strong> Take it daily and assess at 8–12 weeks. That is when to judge it, not a promise of what you’ll see.</li>
      </ul>
      <div class="quiz__code">
        <span class="quiz__code-text"><strong>${fmtA(QUIZ.off)} off your first box</strong><span>${fmtA(PRICE.single)} less ${fmtA(QUIZ.off)}: ${fmtA(price)} for one box.</span></span>
        <button type="button" class="lp-code__chip" data-quiz-copy aria-label="Copy code ${QUIZ.code}"><span class="lp-code__val">${QUIZ.code}</span><span class="lp-code__copy">${COPY}<em>Copy</em></span></button>
      </div>
      <button type="button" class="btn btn--block quiz__next" data-quiz-use>Use my code · ${fmtA(price)} ${ARR}</button>
      ${mailedTo ? `<p class="quiz__fine quiz__sent">We’ve emailed your routine and code to ${esc(mailedTo)}.</p>` : ''}
      <p class="quiz__fine">One-time orders of one box, once per customer, during the pre-sale. It takes the place of ${PRESALE.code}; the two do not add up. Two boxes stay ${fmtA(presaleTotal(2))} with ${PRESALE.code}. Not for Every 30 days.</p>`;
  };

  let atEmail = false;
  const show = (result, email) => {
    atEmail = !!email;
    if (email) renderEmail(); else if (result) renderResult(); else renderStep();
    root.classList.toggle('is-result', !!result);
    root.querySelector('.quiz__panel').scrollTop = 0;
    const field = email && body.querySelector('#quizEmail');
    (field || body).focus({ preventScroll: true });
  };

  const open = (btn) => {
    opener = btn || null;
    root.hidden = false;
    document.documentElement.classList.add('quiz-open');
    const result = quizEarned() && complete();
    if (!result) { step = 0; track('quiz_start', { quiz: 'routine' }); }
    show(result);
  };
  const close = () => {
    if (root.hidden) return;
    root.hidden = true;
    document.documentElement.classList.remove('quiz-open');
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  };

  // Finish: the code is earned here, and the page's code box and checkout links pick it up
  const finish = () => {
    const first = !quizEarned();
    quizEarn();
    save();
    if (first) track('quiz_complete', { quiz: 'routine', when: answers.when, steps: (answers.steps || []).join(','), drink: answers.drink, tools: (answers.tools || []).join(','), habit: answers.habit });
    renderEntries();
    document.dispatchEvent(new CustomEvent('aura:quiz'));
    show(true);
  };

  // Use my code: choose one box, one-time, and go to the buy button
  const use = () => {
    const form = document.querySelector('#buy, #lpOffer');
    if (form) {
      const one = form.querySelector('input[name="plan"][value="single"], input[name="freq"][value="single"]');
      const tier = form.querySelector('input[name="tier"][value="1"]');
      [one, tier].forEach((i) => { if (i && !i.checked) { i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); } });
    }
    track('quiz_use_code', { quiz: 'routine' });
    close();
    const target = (form && form.querySelector('[data-code-box]')) || form;
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  root.addEventListener('change', (e) => {
    const input = e.target.closest('.quiz__opt input');
    if (!input) return;
    const s = STEPS[step];
    if (s.multi) {
      // "Nothing yet" clears the rest, and choosing a step clears "Nothing yet"
      const boxes = [...body.querySelectorAll('.quiz__opt input')];
      if (input.checked) boxes.forEach((b) => { if (b !== input && (input.value === s.none || b.value === s.none)) b.checked = false; });
      answers[s.id] = boxes.filter((b) => b.checked).map((b) => b.value);
    } else {
      answers[s.id] = input.value;
    }
    body.querySelector('[data-quiz-next]').disabled = !picked(s).length;
  });
  root.addEventListener('click', async (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.matches('[data-quiz-close]')) return close();
    if (t.matches('[data-quiz-back]')) {
      if (atEmail) return show(false); // back to the last question
      step = Math.max(0, step - 1);
      if (STEPS[step].id === 'steps' && answers.when === 'none') step = 0; // that question was skipped
      return show(false);
    }
    if (t.matches('[data-quiz-edit]')) { step = 0; return show(false); }
    if (t.matches('[data-quiz-use]')) return use();
    if (t.matches('[data-quiz-next]')) {
      const s = STEPS[step];
      if (!picked(s).length) return;
      track('quiz_step', { quiz: 'routine', step: step + 1, question: s.id });
      // No routine yet: the "what is in it" question has nothing to ask
      if (s.id === 'when' && answers.when === 'none') { answers.steps = ['none']; step += 2; return show(false); }
      if (step === STEPS.length - 1) return quizEarned() ? finish() : show(false, true); // email once, before the code
      step += 1;
      return show(false);
    }
    if (t.matches('[data-quiz-copy]')) {
      const label = t.querySelector('em');
      try { await navigator.clipboard.writeText(QUIZ.code); }
      catch {
        const r = document.createRange(); r.selectNodeContents(t.querySelector('.lp-code__val'));
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      }
      label.textContent = 'Copied';
      t.classList.add('is-copied');
      setTimeout(() => { label.textContent = 'Copy'; t.classList.remove('is-copied'); }, 1800);
    }
  });
  root.addEventListener('submit', async (e) => {
    const form = e.target.closest('[data-quiz-email]');
    if (!form) return;
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const msg = form.querySelector('.quiz__msg');
    const say = (t) => { msg.textContent = t; msg.hidden = false; };
    const email = form.querySelector('#quizEmail');
    const consent = form.querySelector('#quizConsent');
    // Both are needed before anything is sent: a valid address, then the opt-in
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) { say('That email doesn’t look right.'); email.focus(); return; }
    if (!consent.checked) { say('Tick the box to join the letter and see your code.'); consent.focus(); return; }
    msg.hidden = true;
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    const address = email.value.trim();
    const [res, mailed] = await Promise.all([
      window.auraSubscribe ? window.auraSubscribe(address, 'quiz') : 'error',
      sendResult(address),
    ]);
    if (mailed) mailedTo = address;
    track('quiz_result_email', { quiz: 'routine', sent: mailed ? 'yes' : 'no' });
    btn.disabled = false; btn.removeAttribute('aria-busy');
    if (res === 'invalid') { say('That email doesn’t look right.'); return; }
    // 'error' (Brevo unreachable) does not keep the visitor from their routine
    finish();
  });
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-quiz-open]'); if (b) open(b); });
  document.addEventListener('keydown', (e) => {
    if (root.hidden) return;
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    if (e.key === 'Tab') {
      // Keep focus inside the quiz while it is open
      const f = [...root.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href]')].filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], lastEl = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === body)) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
    }
  }, true);

  // A link can open the quiz directly: /aura?quiz=1 or #quiz
  if (new URLSearchParams(location.search).get('quiz') === '1' || location.hash === '#quiz') open();
})();
