/* aura — journal listing and topic pages: search, and the current topic kept in view. */
(() => {
  'use strict';
  const tabs = document.querySelector('.jtabs');
  const here = tabs && tabs.querySelector('[aria-current]');
  if (here) tabs.scrollLeft = here.offsetLeft - tabs.offsetLeft - 20;

  // Search filters the full listing as you type. On a topic page the form sends you there: /journal?q=...
  const list = document.querySelector('#jlist');
  const box = document.querySelector('#jfind');
  if (!list || !box) return;
  const found = document.querySelector('#jfound');
  const topics = [...list.querySelectorAll('.jt')].map((el) => ({ el, cards: [...el.querySelectorAll('.jcard')] }));

  const search = () => {
    const q = box.value.trim();
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    topics.forEach(({ el, cards }) => {
      let any = false;
      cards.forEach((c) => {
        const hit = words.every((w) => c.dataset.find.includes(w));
        c.hidden = !hit;
        if (hit) { any = true; n += 1; }
      });
      el.hidden = !any;
    });
    list.dataset.view = words.length ? 'search' : 'all';
    found.textContent = !words.length ? '' : n ? `${n} ${n === 1 ? 'post' : 'posts'} for “${q}”`
      : `No posts for “${q}”. Try an ingredient, such as goji.`;
    history.replaceState(null, '', words.length ? `?q=${encodeURIComponent(q)}` : location.pathname);
    // Typing from further down the page: bring the results back under the bar
    const top = document.querySelector('.jhero').getBoundingClientRect().bottom + scrollY - 84;
    if (scrollY > top) scrollTo({ top, behavior: 'instant' });
  };
  box.addEventListener('input', search);
  box.form.addEventListener('submit', (e) => { e.preventDefault(); search(); box.blur(); });
  const q = new URLSearchParams(location.search).get('q');
  if (q) { box.value = q; search(); }
})();
