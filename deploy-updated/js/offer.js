/* aura — pre-sale code box and delivery timeline, shared by the home shop section (index.html) and
   the ad page (aura.html). Tommy, 2026-12-13. Reads PRESALE, PRICE, SHIP_STEPS, presaleOff() and subOff()
   from js/data.js; nothing is priced or dated here. Load after data.js. */
(() => {
  'use strict';
  const fmtA = (n) => 'A$' + (Number.isInteger(n) ? n : n.toFixed(2));
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------------------------------------------------------------------------
  // Code box: the code, what it takes off, and a copy button.
  // ---------------------------------------------------------------------------
  const TAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1.2"/></svg>';
  const COPY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
  // Code box: one-time orders show PRESALE.code; "Every 30 days" shows PRESALE.subCode (PRE30, every
  // renewal). Swaps with the frequency choice; hidden when the chosen plan has no code.
  document.querySelectorAll('[data-code-box]').forEach((box) => {
    const form = box.closest('form');
    const isSub = () => {
      const f = form && form.querySelector('input[name="plan"]:checked, input[name="freq"]:checked');
      return !!f && f.value === 'sub';
    };
    const one = presaleOff(1), two = presaleOff(2), subAmt = subOff();
    const tier = () => { const t = form && form.querySelector('input[name="tier"]:checked'); return t ? +t.value : 1; };
    let code = '';
    const render = () => {
      const sub = isSub();
      // One-time: the quiz code (js/quiz.js) takes PRESALE's place on 1 box once the quiz is done (oneTimeCode, js/data.js)
      code = sub ? (subAmt > 0 ? PRESALE.subCode : '') : oneTimeCode(tier());
      box.hidden = !code;
      if (!code) return;
      const quiz = !sub && code === QUIZ.code;
      const head = sub ? `${fmtA(subAmt)} off every box with code ${esc(code)}` : quiz ? `${fmtA(QUIZ.off)} off your first box` : `${fmtA(one)} off with code ${esc(code)}`;
      const sub2 = sub
        ? `${fmtA(PRICE.subList)} less ${fmtA(subAmt)}: ${fmtA(PRICE.sub)} a box, renewals included. Added at checkout, or enter it yourself.`
        : quiz ? `Your quiz code. ${fmtA(PRICE.single)} less ${fmtA(QUIZ.off)}: ${fmtA(oneTimeTotal(1))} for one box. Added at checkout, or enter it yourself.`
        : `${fmtA(one)} off one box${two > 0 ? `, ${fmtA(two)} off two` : ''}. Added at checkout, or enter it yourself.`;
      box.innerHTML = `
      <span class="lp-code__icon">${TAG}</span>
      <span class="lp-code__text">
        <strong>${head}</strong>
        <span>${sub2}</span>
      </span>
      <button type="button" class="lp-code__chip" aria-label="Copy code ${esc(code)}"><span class="lp-code__val">${esc(code)}</span><span class="lp-code__copy">${COPY}<em>Copy</em></span></button>`
        // The card game's extra code (MATCH, js/data.js): its own line, also added at checkout
        + (typeof matchCode === 'function' && matchCode() ? `<span class="lp-code__extra">Plus an extra ${MATCH.pct}% off with <strong>${esc(MATCH.code)}</strong>, from the card game. Added at checkout.</span>` : '');
    };
    box.addEventListener('click', async (e) => {
      const btn = e.target.closest('.lp-code__chip');
      if (!btn) return;
      const label = btn.querySelector('em');
      try { await navigator.clipboard.writeText(code); }
      catch {
        // Older browsers: select the code so it can be copied by hand
        const r = document.createRange(); r.selectNodeContents(btn.querySelector('.lp-code__val'));
        const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      }
      label.textContent = 'Copied';
      btn.classList.add('is-copied');
      setTimeout(() => { label.textContent = 'Copy'; btn.classList.remove('is-copied'); }, 1800);
    });
    if (form) form.addEventListener('change', render);
    document.addEventListener('aura:quiz', render);
    document.addEventListener('aura:match', render);
    render();
  });
  document.querySelectorAll('[data-presale-code]').forEach((el) => { if (PRESALE.code) el.textContent = PRESALE.code; else el.closest('[data-presale-code-wrap]')?.remove(); });

  // ---------------------------------------------------------------------------
  // Delivery timeline: Ordered, Ships, Delivered (SHIP_STEPS in data.js)
  // ---------------------------------------------------------------------------
  const ICONS = [
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
  ];
  document.querySelectorAll('[data-ship-timeline]').forEach((el) => {
    const steps = SHIP_STEPS;
    const last = steps[steps.length - 1];
    el.innerHTML = `
      <p class="lp-ship__head">Order today, at your door <strong>${esc(last.when.charAt(0).toLowerCase() + last.when.slice(1))}</strong>.</p>
      <ol class="lp-ship__steps">${steps.map((s, i) => `
        <li><span class="lp-ship__icon">${ICONS[i] || ICONS[ICONS.length - 1]}</span><span class="lp-ship__label">${esc(s.label)}</span><span class="lp-ship__when">${esc(s.when)}</span></li>`).join('')}
      </ol>`;
  });
})();
