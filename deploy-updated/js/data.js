/* aura — shared product data for index.html and science.html.
   Doses: 01-Products/Aura/formulation.md (CMO spec RC2026057 V0D7). Change there first.
   Prices: set on the site 2026-09-28 at Tommy's instruction; see README (Prices). */
const PRICE = { single: 69, sub: 55, freeShipOver: 70, sticks: 30, presale: 59, presale2: 115 }; // sub: A$55 a box every 30 days, pre-sale only (Tommy 2026-12-12); after the pre-sale TBC, see 06-Business/unit-economics.md. presale / presale2 (2 boxes): ad page (aura.html) and home page shop section, Tommy 2026-12-10 / 2026-12-11

// Shopify checkout (Option A: this site plus Shopify's hosted checkout). Fill these in from
// Shopify admin once the store exists. While domain is empty, Checkout shows the draft notice.
//   domain:   the checkout address, e.g. 'shop.jingherbal.com' (or 'jing.myshopify.com')
//   variants: the variant ID for each plan, from Products > aura > the variant's URL
//   handle:   the product's URL handle, used by tools/check-price.py
//   sellingPlan: the subscription plan ID. 6796083368 = "Deliver every 30 days, A$55.00" (Shopify Subscriptions,
//                fixed price A$55), read from shop.jingherbal.com/products/aura.js on 2026-12-12. Same variant as one-time.
//   open:     false switches off Add to cart and Checkout site-wide (not on sale yet)
// Pre-sale start: 21 December 2026, 11 am Melbourne time (AEDT, UTC+11) = 00:00 UTC (Tommy, 2026-12-11).
// Until then Add to cart and Checkout are off and read "Pre-sale starts in 9d 19h 27m 14s", ticking;
// at this moment they switch on by themselves. SHOP.open = true opens them early.
// The alerts bar countdown (js/announce.js) keeps its own copy of this time: change both together.
const PRESALE = { start: Date.UTC(2026, 11, 21, 0, 0, 0) };
// Time left as "9d 19h 27m 14s", or '' once the pre-sale has started
const presaleIn = () => {
  const ms = PRESALE.start - Date.now();
  if (ms <= 0) return '';
  const s = Math.floor(ms / 1000), pad = (n) => String(n).padStart(2, '0');
  return `${Math.floor(s / 86400)}d ${pad(Math.floor(s / 3600) % 24)}h ${pad(Math.floor(s / 60) % 60)}m ${pad(s % 60)}s`;
};
// Price of n boxes at the pre-sale price: 1 box PRICE.presale, 2 boxes PRICE.presale2 (A$115)
const presaleTotal = (n) => (n === 2 && PRICE.presale2) ? PRICE.presale2 : (PRICE.presale || PRICE.single) * n;
const SHOP = { domain: 'zymt0d-az.myshopify.com', handle: 'aura', variants: { single: '56071784792232', sub: '56071784792232' }, sellingPlan: '6796083368', gift: '68276667154600', open: false };
// gift: the free gua sha (Shopify product "gua sha (gift)", SKU GS-01, A$0, stock not tracked), one per pre-sale
// order, added by the checkout links in js/site.js and js/lp.js (Tommy 2026-12-12). Set to '' when the pre-sale ends.

// Herb descriptions: claims register rows 14-19 (accepted 2026-09-28).
// constituents: the formula table's dropdown, claims register rows 25-30 (accepted 2026-11-02). Named, never
// quantified (bar acerola's vitamin C), and no vitamin or mineral beside a botanical.
const FORMULA = [
  { name: 'Tremella', zh: '銀耳', latin: 'Tremella fuciformis', mg: 2000, form: 'Whole milled fruiting body', c: '#4A2418', img: 'img/ing-tremella.jpg', constituents: ['Polysaccharides', 'Phenolic compounds', 'Flavonoids'],
    text: 'Prized in the tradition for its water-holding polysaccharides. The heart of the blend.' },
  { name: 'Longan', zh: '龍眼', latin: 'Dimocarpus longan', mg: 1500, form: 'Whole milled fruit', c: '#6E3523', img: 'img/ing-longan.jpg', constituents: ['Polysaccharides', 'Polyphenols, including gallic acid', 'Flavonoids'],
    text: 'Prized in the tradition for its dried flesh, darkened and sweetened by its own sugars.' },
  { name: 'Goji', zh: '枸杞', latin: 'Lycium barbarum', mg: 500, form: 'Powder', c: '#8A4530', img: 'img/ing-goji.jpg', constituents: ['Polysaccharides', 'Carotenoids, mainly zeaxanthin', 'Betaine'],
    text: 'Prized in the tradition as the scarlet berry of the classical tonics, coloured by its own carotenoids.' },
  { name: 'Acerola', zh: '', latin: 'Malpighia emarginata', mg: 431.25, form: 'Juice powder', c: '#A3512F', claim: true, img: 'img/ing-acerola.jpg', constituents: ['Vitamin C, 60 mg per stick', 'Anthocyanins', 'Carotenoids'],
    text: 'A West Indian cherry, naturally a good source of vitamin C. 60 mg per stick, 150% of the recommended dietary intake.' },
  { name: 'Schisandra', zh: '五味子', latin: 'Schisandra chinensis', mg: 150, form: 'Powder', c: '#B55C37', img: 'img/ing-schisandra.jpg', constituents: ['Lignans, mainly schisandrin', 'Triterpenoids', 'Polysaccharides'],
    text: 'Prized in the tradition as the five-flavour berry, its bitterness from its own lignans.' },
  { name: 'Astragalus', zh: '黃芪', latin: 'Astragalus membranaceus', mg: 11.4, form: 'Whole milled root', c: '#C46840', img: 'img/ing-astragalus.jpg', constituents: ['Polysaccharides', 'Saponins (astragalosides)', 'Flavonoids, including calycosin and formononetin'],
    text: 'Traditionally used in tonics. A root that holds its own flavonoids and polysaccharides.' },
  { name: 'Excipient', zh: '', latin: 'Maltodextrin', mg: null, form: 'Carrier', c: '#d9d5c8', excipient: true,
    text: 'Maltodextrin carries the powder. Named, because it is in the stick too. It makes up the balance to 5 g.' },
];

// Science page dossiers. Traditional use wording only (02-Research/evidence-standard.md);
// no botanical is linked to any effect on skin or the body. "inIt" names natural constituents
// in the claims register's accepted wording (rows 14-19): named, not quantified, never called
// "active". Register row 16 TBC applies: naming a biologically active substance may need a
// declared amount. See decisions.md, 2026-09-29.
const DOSSIER = {
  Tremella: { grade: 'D', what: 'A fungus, the fruiting body milled whole.', inIt: 'Polysaccharides.',
    noClaim: 'We make no claim for tremella. It is here for its place in the tradition.' },
  Longan: { grade: 'D', what: 'A fruit, milled whole. Dried longan is a pantry staple across southern China.', inIt: 'Its own natural sugars.',
    noClaim: 'We make no claim for longan. It is here for its place in the tradition.' },
  Goji: { grade: 'D', what: 'A berry, powdered.', inIt: 'Carotenoids, including zeaxanthin.',
    noClaim: 'We make no claim for goji. It is here for its place in the tradition.' },
  Acerola: { grade: 'A', what: 'A small cherry-like fruit, specified as a juice powder.', inIt: 'Vitamin C: 60 mg per stick.',
    noClaim: 'The claim belongs to the vitamin C it delivers, not to acerola itself.' },
  Schisandra: { grade: 'D', what: 'A berry, powdered.', inIt: 'Lignans known as schisandrins.',
    noClaim: 'We make no claim for schisandra. It is here for its place in the tradition.' },
  Astragalus: { grade: 'D', what: 'A root, milled whole.', inIt: 'Flavonoids and polysaccharides.',
    noClaim: 'We make no claim for astragalus. It is included at the level permitted for foods, for its place in the tradition.' },
};

window.AURA_DATA = { PRICE, SHOP, FORMULA, DOSSIER };
