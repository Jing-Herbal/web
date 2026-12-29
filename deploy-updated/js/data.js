/* aura — shared product data for index.html and science.html.
   Doses: 01-Products/Aura/formulation.md (CMO spec RC2026057 V0D7). Change there first.
   Prices: set on the site 2026-09-28 at Tommy's instruction; see README (Prices). */
const PRICE = { single: 69, sub: 55, subList: 69, freeShipOver: 70, sticks: 30, presale: 59, presale2: 118 }; // sub: A$55 a box every 30 days, pre-sale only (Tommy 2026-12-12); after the pre-sale TBC, see 06-Business/unit-economics.md. presale / presale2 (2 boxes): ad page (aura.html) and home page shop section, Tommy 2026-12-10 / 2026-12-11

// Shopify checkout (Option A: this site plus Shopify's hosted checkout). Fill these in from
// Shopify admin once the store exists. While domain is empty, Checkout shows the draft notice.
//   domain:   the checkout address, e.g. 'shop.jingherbal.com' (or 'jing.myshopify.com')
//   variants: the variant ID for each plan, from Products > aura > the variant's URL
//   handle:   the product's URL handle, used by tools/check-price.py
//   sellingPlan: the subscription plan ID. 6796083368 = "Deliver every 30 days, A$55.00" (Shopify Subscriptions,
//                fixed price A$55), read from shop.jingherbal.com/products/aura.js on 2026-12-12. Same variant as one-time.
//   open:     false switches off Add to cart and Checkout site-wide (not on sale yet)
// Pre-sale start: 21 December 2026, 6 pm Melbourne time (AEDT, UTC+11) = 07:00 UTC (Tommy, 2026-12-11; moved from 11 am by Tommy, 2026-12-20).
// Until then Add to cart and Checkout are off and read "Pre-sale starts in 9d 19h 27m 14s", ticking;
// at this moment they switch on by themselves. SHOP.open = true opens them early.
// The alerts bar countdown (js/announce.js) keeps its own copy of this time: change both together.
// code: the pre-sale discount code (Tommy, 2026-12-13). The site shows the list price (PRICE.single) and a box
// with this code; checkout links add it as ?discount=. Shopify must hold: variant at PRICE.single, code PRESALE
// = A$10 off each box (one-time only), with NO further 2-box discount (2 boxes A$118, Tommy 2026-12-17; the automatic "2 boxes for A$115" A$3 off must be switched off in Shopify), so the
// charged prices stay presaleTotal(). Set code to '' when the pre-sale ends and the box disappears.
// subCode: the subscription code (Tommy, 2026-12-13). "Every 30 days" shows PRICE.subList (A$69) and this
// code takes subOff() (A$14) off every box, renewals included, so subscribers pay PRICE.sub (A$55).
// Shopify must hold: selling plan 6796083368 at A$69 (it was a fixed A$55), and code PRE30 = A$14 off,
// subscriptions only, applied to all recurring payments. Set subCode to '' to go back to a plain A$55.
const PRESALE = { start: Date.UTC(2026, 11, 21, 6, 30, 0), code: 'PRESALE', subCode: 'PRE30' };
// What the subscription code takes off each box: A$69 less A$55 = A$14 (0 when there is no code)
const subOff = () => (PRESALE.subCode && PRICE.subList ? PRICE.subList - PRICE.sub : 0);
// The subscription price the page shows: the plan price before the code, or PRICE.sub without one
const subShown = () => (subOff() > 0 ? PRICE.subList : PRICE.sub);
// Delivery timeline under Add to cart (js/offer.js), Tommy 2026-12-13. Static during the pre-sale: orders ship
// late Jan 2027 (README, Offer); Standard is 3 to 5 business days after dispatch (shipping-returns.html), so
// delivery reads early Feb. Becomes an "order within" countdown only once dispatch times are set (TBC).
const SHIP_STEPS = [
  { label: 'Ordered', when: 'Today' },
  { label: 'Ships', when: 'Late Jan 2027' },
  { label: 'Delivered', when: 'Early Feb 2027' },
];
// Time left as "9d 19h 27m 14s", or '' once the pre-sale has started
const presaleIn = () => {
  const ms = PRESALE.start - Date.now();
  if (ms <= 0) return '';
  const s = Math.floor(ms / 1000), pad = (n) => String(n).padStart(2, '0');
  return `${Math.floor(s / 86400)}d ${pad(Math.floor(s / 3600) % 24)}h ${pad(Math.floor(s / 60) % 60)}m ${pad(s % 60)}s`;
};
// Price of n boxes at the pre-sale price: 1 box PRICE.presale, 2 boxes PRICE.presale2 (A$118 = 2 x A$59, Tommy 2026-12-17; was A$115)
const presaleTotal = (n) => (n === 2 && PRICE.presale2) ? PRICE.presale2 : (PRICE.presale || PRICE.single) * n;
// What the pre-sale code takes off n boxes at checkout: list price less the pre-sale price (A$10 for 1, A$23 for 2)
const presaleOff = (n) => PRICE.single * n - presaleTotal(n);
// Routine quiz (js/quiz.js), Tommy 2026-12-13: "How would aura fit into your current skin routine?" Finishing it
// gives the code PRESALEQUIZ, A$11 off the first box. Tommy's rulings the same day: it REPLACES PRESALE (it does
// not stack), and it is for one-time orders only. So it is used on 1 box (A$69 less A$11 = A$58, A$1 under the
// pre-sale price); 2 boxes stay on PRESALE (A$118) and subscriptions stay on PRE30. Shopify must hold: code
// PRESALEQUIZ = A$11 off the order, one-time purchases only, once per customer, NOT combinable with PRESALE.
// Set code to '' when the pre-sale ends: the quiz entry disappears and checkout goes back to PRESALE alone.
const QUIZ = { code: 'PRESALEQUIZ', off: 11, key: 'aura-quiz' };
let quizDone = false; // kept in memory too, for browsers with storage switched off
const quizEarned = () => {
  if (!QUIZ.code) return false;
  try { return quizDone || localStorage.getItem(QUIZ.key) === '1'; } catch { return quizDone; }
};
const quizEarn = () => { quizDone = true; try { localStorage.setItem(QUIZ.key, '1'); } catch { /* storage unavailable */ } };
// One-time orders: which code goes to checkout for n boxes, what it takes off, and what Shopify charges.
// The quiz code wins only where it beats the pre-sale code (1 box).
const oneTimeCode = (n) => (quizEarned() && QUIZ.off > presaleOff(n) ? QUIZ.code : PRESALE.code);
const oneTimeOff = (n) => (oneTimeCode(n) === QUIZ.code && QUIZ.code ? QUIZ.off : presaleOff(n));
const oneTimeTotal = (n) => PRICE.single * n - oneTimeOff(n);
// Card game (js/match.js), Tommy 2026-12-18: four cards, three always match, and an email unlocks an EXTRA 5% off
// at checkout. It stacks: checkout sends this code alongside PRESALE, PRE30 or the quiz code (and any ?ref=).
// The page's prices do not change; Shopify takes the 5% off at checkout. In Shopify (made 2026-12-18): code EXTRA5,
// 5% off the order, one-time purchases, once per customer, combines with product discounts. So it stacks with
// PRESALE (which allows order discounts); PRESALEQUIZ and PRE30 do not allow order discounts, so there Shopify keeps
// the better single code. Set code to '' to switch the game off.
const MATCH = { code: 'EXTRA5', pct: 5, key: 'aura-match' };
let matchDone = false;
const matchEarned = () => {
  if (!MATCH.code) return false;
  try { return matchDone || localStorage.getItem(MATCH.key) === '1'; } catch { return matchDone; }
};
const matchEarn = () => { matchDone = true; try { localStorage.setItem(MATCH.key, '1'); } catch { /* storage unavailable */ } };
const matchCode = () => (matchEarned() ? MATCH.code : '');
const SHOP = { domain: 'shop.jingherbal.com', handle: 'aura', variants: { single: '56071784792232', sub: '56071784792232' }, sellingPlan: '6796083368', gift: '68276667154600', open: false };
// gift: the free gua sha (Shopify product "gua sha (gift)", SKU GS-01, A$0, stock not tracked), one per pre-sale
// order, added by the checkout links in js/site.js and js/lp.js (Tommy 2026-12-12). Set to '' when the pre-sale ends.

// Trustpilot score and review count on the cart banner (js/site.js). Real figures only, copied from
// au.trustpilot.com/review/jingherbal.com, 4.6 and 20 reviews per Tommy, 2026-12-30 (was 4.5, 15 on 2026-12-28). reviews shows as "20+".
const TRUSTPILOT = { score: 4.6, reviews: 20 };

// Buyers row in the cart drawer (js/site.js). Real buyers only, who agreed to be named and pictured:
// Tommy confirmed these three on 2026-12-29 (decisions.md). Photos are square, 96 px or more.
const BUYERS = [
  { name: 'Irene', photo: 'img/buyers/irene.jpg' },
  { name: 'Sammy', photo: 'img/buyers/sammy.jpg?v=2' },
  { name: 'Tina', photo: 'img/buyers/tina.jpg?v=2' },
];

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

// Ingredient panel on the home page (Explore on a gallery card; js/site.js). Keyed by FORMULA name.
// Tradition, compounds and their sources only: no trials, no research outcomes, no evidence grades (decisions.md, 2026-12-28).
// history: 02-Research/Ingredients/<name>.md, with its source. Tremella's is the sentence in journal/what-is-tremella.html.
// sources: the reviews the constituents in FORMULA were read from (same research files, "Natural constituents").
// Leave a field out when the research file has nothing; the panel then shows no gap.
const EXPLORE = {
  Tremella: { common: 'Snow fungus',
    history: 'The Guangdong Museum of Chinese Medicine says it was first recorded in the <span class="zh" lang="zh-Hant">《本草再新》</span>, a Qing dynasty text, and that most earlier herbals either left it out or listed it under wood ear.',
    historySrc: ['Guangdong Museum of Chinese Medicine', 'https://gdcmm.gzucm.edu.cn/info/1010/5037.htm'],
    sources: [
      ['Recent advances in polysaccharides from Tremella fuciformis (review)', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12672291/'],
      ['Frontiers in Nutrition, 2025 (review)', 'https://www.frontiersin.org/articles/10.3389/fnut.2025.1663327/full'],
      ['Wu et al. 2019, Int J Biol Macromol (review)', 'https://pubmed.ncbi.nlm.nih.gov/30342120/'],
    ] },
  Longan: { common: 'Longan fruit',
    sources: [
      ['Longan pulp polyphenols and fermentation', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7221113'],
      ['Polyphenols and alkaloids in longan byproducts, Molecules 2019', 'https://doaj.org/article/0662ba13e5c14b2a8f99d267fa27745e'],
    ] },
  Goji: { common: 'Goji berry',
    sources: [
      ['Bioactive components of goji (review)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10745962/'],
      ['Zeaxanthin dipalmitate in goji', 'https://pubannotation.org/docs/sourcedb/PMC/sourceid/4277126'],
      ['Applied Sciences, 2024 (review)', 'https://doaj.org/article/4ecf7b440acd4c1593291cd92b16e422'],
    ] },
  Acerola: { common: 'Acerola cherry',
    history: 'Acerola is not an ingredient of Traditional Chinese Medicine. It is in the blend as the source of vitamin C.',
    sources: [
      ['Acerola review, J Food Sci Technol 2018', 'https://pubmed.ncbi.nlm.nih.gov/30150795/'],
      ['Phenolic compounds in acerola fruit and by-product, Embrapa', 'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1157062/1/Phenolic-compounds-in-acerola-fruit-and-by-product.pdf'],
      ['The acerola fruit: composition', 'https://pubmed.ncbi.nlm.nih.gov/17024954/'],
    ] },
  Schisandra: { common: 'Five-flavour berry',
    sources: [
      ['Szopa et al. 2017, Schisandra chinensis (review)', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5378736/'],
      ['Active constituents of Schisandrae Chinensis Fructus', 'https://search.bvsalud.org/gim/resource/en/wpr-802221'],
    ] },
  Astragalus: { common: 'Astragalus root',
    sources: [
      ['Flavonoids, saponins and polysaccharides of A. membranaceus (review)', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10343288/'],
      ['Nutrients 2025, 17(8):1299', 'https://www.mdpi.com/2072-6643/17/8/1299'],
      ['Polysaccharides of A. membranaceus', 'https://pubmed.ncbi.nlm.nih.gov/24325861/'],
    ] },
};

window.AURA_DATA = { PRICE, SHOP, FORMULA, DOSSIER, EXPLORE };
