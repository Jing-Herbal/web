/* aura: customer account link and referral codes. Loaded on every page (2026-12-12).

   Account: Shopify runs customer accounts (sign-in by emailed code, orders, subscriptions, and Smile.io's
   Loyalty Hub, which needs a paid Smile plan). This site only links to it. The links are in
   the nav and phone menu as [data-account] with `hidden`, and show once sales open: the same moment
   as PRESALE.start in js/data.js (and js/announce.js keeps a copy too). Change all three together.
   account.jingherbal.com is Shopify's sign-in on our own address (checked 2026-12-12). It works
   while the store is still password-protected; the link is held back only so it launches with sales.
   ?cart=test (this browser tab only) shows them early, as it does the cart.

   Customer referrals run on Smile.io (decided 2026-12-12). Smile uses its own links and a popup on
   the Shopify store, and emails the friend a one-time code, so they don't pass through this.
   This is for the ambassador programme's shared codes, which is a separate programme.
   Discount codes in links: a link like jingherbal.com/?ref=SAM10 saves SAM10 in this browser. Checkout
   (js/site.js, js/lp.js) adds it to the Shopify cart link as ?discount=SAM10, so Shopify applies the
   code and credits whoever owns it. The code must exist in Shopify as a discount code;
   Shopify ignores one that doesn't. Kept for REF_DAYS, the last link clicked wins.
   REF_DAYS is TBC: how long a shared code stays valid. */
(() => {
  'use strict';
  const ACCOUNT_URL = 'https://account.jingherbal.com';
  const OPENS = Date.UTC(2026, 11, 21, 0, 0, 0); // 21 Dec 2026, 11 am AEDT; same as PRESALE.start
  const REF_KEY = 'aura-ref';
  const REF_DAYS = 30; // TBC
  const params = new URLSearchParams(location.search);

  // Referral code from the address, if any
  const raw = (params.get('ref') || '').trim();
  try {
    if (/^[A-Za-z0-9_-]{3,40}$/.test(raw)) localStorage.setItem(REF_KEY, JSON.stringify({ code: raw, t: Date.now() }));
  } catch { /* storage unavailable */ }
  // The saved code, or '' if none or expired
  window.auraRef = () => {
    try {
      const v = JSON.parse(localStorage.getItem(REF_KEY) || 'null');
      if (v && v.code && Date.now() - v.t < REF_DAYS * 864e5) return v.code;
      localStorage.removeItem(REF_KEY);
    } catch { /* storage unavailable */ }
    return '';
  };

  // Account links
  let test = false;
  try {
    if (params.get('cart') === 'test') sessionStorage.setItem('aura-cart-test', '1');
    test = sessionStorage.getItem('aura-cart-test') === '1';
  } catch { /* storage unavailable */ }
  const shop = window.AURA_DATA && window.AURA_DATA.SHOP;
  const open = Date.now() >= OPENS || test || !!(shop && shop.open);
  document.querySelectorAll('[data-account]').forEach((a) => {
    a.href = ACCOUNT_URL;
    a.hidden = !open;
  });
})();
