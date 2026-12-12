/* aura: customer account link and referral codes. Loaded on every page (2026-12-12).

   Account: Shopify runs customer accounts (sign-in by emailed code, orders, subscriptions, and
   ReferralCandy's "Referral details" page with the customer's referral link). This site only links to it: [data-account] links in the
   nav and phone menu, at https://account.jingherbal.com (Shopify's sign-in on our own address).
   Shown from 2026-12-12 (Tommy), before sales open; it was first held back to 21 Dec.

   Customer referrals run on ReferralCandy (2026-12-12, replacing Smile.io). Its friend codes are
   ordinary Shopify discount codes, so ?ref=FRIEND-XXXX works here too (tested 2026-12-12). The same
   capture also serves the ambassador programme's codes, which is a separate programme.
   Discount codes in links: a link like jingherbal.com/?ref=SAM10 saves SAM10 in this browser. Checkout
   (js/site.js, js/lp.js) adds it to the Shopify cart link as ?discount=SAM10, so Shopify applies the
   code and credits whoever owns it. The code must exist in Shopify as a discount code;
   Shopify ignores one that doesn't. Kept for REF_DAYS, the last link clicked wins.
   REF_DAYS is TBC: how long a shared code stays valid. */
(() => {
  'use strict';
  const ACCOUNT_URL = 'https://account.jingherbal.com';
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

  // Account links: the address is set here too, so it changes in one place
  document.querySelectorAll('[data-account]').forEach((a) => { a.href = ACCOUNT_URL; });
})();
