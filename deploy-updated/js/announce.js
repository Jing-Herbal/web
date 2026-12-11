/* aura: the alerts bar on every page. Rotates the items, and keeps the launch countdown live.
   Pre-sale opens: 21 December 2026, 11 am Melbourne time (AEDT, UTC+11) = 00:00 UTC.
   Same moment as PRESALE.start in js/data.js, which opens the cart buttons: change both together. */
(() => {
  'use strict';
  const ann = document.getElementById('announce');
  if (!ann) return;

  // Countdown
  const LAUNCH = Date.UTC(2026, 11, 21, 0, 0, 0);
  const cds = () => ann.querySelectorAll('[data-countdown]'); // includes the rotation clone
  const pad = (n) => String(n).padStart(2, '0');
  const tick = () => {
    const ms = LAUNCH - Date.now();
    let text = 'The aura pre-sale is open';
    if (ms > 0) {
      const s = Math.floor(ms / 1000);
      const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
      text = `aura pre-sale opens in ${d}d ${pad(h)}h ${pad(m)}m ${pad(s % 60)}s`;
    }
    cds().forEach((el) => { el.textContent = text; });
    return ms <= 0;
  };
  if (!tick()) { const t = setInterval(() => { if (tick()) clearInterval(t); }, 1000); }

  // Rotation: the first item is cloned to the end so the loop wraps without a jump back
  const n = ann.children.length;
  if (n < 2) return;
  const first = ann.children[0].cloneNode(true);
  first.setAttribute('aria-hidden', 'true');
  ann.append(first);
  let i = 0;
  setInterval(() => {
    i++;
    ann.style.transition = '';
    ann.style.transform = `translateY(${-36 * i}px)`;
    if (i === n) setTimeout(() => { ann.style.transition = 'none'; ann.style.transform = 'translateY(0)'; i = 0; }, 520);
  }, 4200);
})();
