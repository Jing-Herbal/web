/* aura: the reviews carousel on index.html and aura.html. The slides are in the HTML; keep the two
   sections the same. Arrows, thumbnails and swipe change the quote and its photo together. No autoplay.
   The score and count come from TRUSTPILOT in js/data.js, so load this after it. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  $$('[data-tp-score]').forEach((el) => (el.textContent = TRUSTPILOT.score));
  $$('[data-tp-count]').forEach((el) => (el.textContent = TRUSTPILOT.reviews));
  const reviewBox = $('#reviewCarousel');
  if (reviewBox) {
    const quotes = $$('[data-review]', reviewBox), pics = $$('[data-review-pic]', reviewBox), thumbs = $$('[data-review-to]', reviewBox);
    let at = 0;
    const show = (i) => {
      at = (i + quotes.length) % quotes.length;
      [quotes, pics].forEach((set) => set.forEach((el, k) => { el.classList.toggle('is-active', k === at); el.inert = k !== at; }));
      thumbs.forEach((el, k) => { el.classList.toggle('is-active', k === at); if (k === at) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current'); });
      $('#reviewNow').textContent = String(at + 1).padStart(2, '0');
    };
    $$('[data-review-step]', reviewBox).forEach((b) => b.addEventListener('click', () => show(at + +b.dataset.reviewStep)));
    thumbs.forEach((b) => b.addEventListener('click', () => show(+b.dataset.reviewTo)));
    let x0 = 0, y0 = 0;
    reviewBox.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    reviewBox.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) show(at + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }
})();
