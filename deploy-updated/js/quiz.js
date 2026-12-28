/* aura — routine quiz: "How would aura fit into your current skin routine?" Tommy, 2026-12-13.
   Home shop section (index.html) and the ad page (aura.html). A card in the buy box ([data-quiz-entry])
   opens a full-screen quiz: nine questions, an email step, then a score out of 100 for the habits they reported
   (PARTS below; it scores habits, not skin, and aura earns no points) that counts up, with a rank (RANKS), a koala
   for each rank (koalaImg) and a
   picture of the score to save or share to an Instagram story, the visitor's own routine with aura beside it
   and the code QUIZ.code (js/data.js). Nothing is priced here: the amounts come from QUIZ, PRICE and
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
    // What they take (Tommy, 2026-12-13, in place of "What do you drink most days?"). Asked plainly, with no
    // "for your skin": the list makes no claim about any of them. It earns no points and the result says nothing
    // about the answers (aura contains vitamin C, and aura is not counted). It goes to Brevo and Shopify only.
    { id: 'take', title: 'What do you consume at least once a week?', sub: 'Choose all that apply.', multi: true, none: 'none', options: [
      { v: 'collagen', label: 'Collagen powders', icon: icon('<rect x="6" y="9" width="12" height="12" rx="2"/><path d="M8 9V6h8v3M9 14h6"/>') },
      { v: 'vitc', label: 'Vitamin C', icon: icon('<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3 6.3 17.7"/>') },
      { v: 'zinc', label: 'Zinc', icon: icon('<circle cx="12" cy="12" r="8"/><path d="M6.5 15.5l11-7"/>') },
      { v: 'poly', label: 'Polysaccharides', icon: icon('<path d="M7 5l3 1.7v3.6L7 12l-3-1.7V6.7Z"/><path d="M17 12l3 1.7v3.6L17 19l-3-1.7v-3.6Z"/><path d="M10 10.3l4 3.4"/>') },
      { v: 'electro', label: 'Electrolytes', icon: icon('<path d="M13 3 6 13h5l-1 8 7-10h-5Z"/>') },
      { v: 'ha', label: 'Hyaluronic acid', icon: icon('<path d="M12 3c3.5 4.2 5.5 7.3 5.5 10.2a5.5 5.5 0 0 1-11 0C6.5 10.3 8.5 7.2 12 3Z"/>') },
      { v: 'none', label: 'None', icon: icon('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>') },
    ] },
    // Water and exercise (Tommy, 2026-12-13, for the score out of 100). Asked as habits; the result says nothing about what they do for skin.
    { id: 'water', title: 'How much water do you drink a day?', sub: 'Plain water, on most days. A glass is about 250 mL.', options: [
      { v: 'low', label: 'Less than 1 litre', icon: icon('<path d="M6 3h12l-1.5 18h-9Z"/><path d="M7.2 17h9.6"/>') },
      { v: 'some', label: '1 to 1.5 litres', icon: icon('<path d="M6 3h12l-1.5 18h-9Z"/><path d="M6.9 13h10.2"/>') },
      { v: 'good', label: '1.5 to 2 litres', icon: icon('<path d="M6 3h12l-1.5 18h-9Z"/><path d="M6.5 9h11"/>') },
      { v: 'full', label: '2 litres or more', icon: icon('<path d="M6 3h12l-1.5 18h-9Z"/><path d="M6.2 6h11.6"/>') },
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
    { id: 'move', title: 'How often do you exercise?', sub: 'Count anything of 30 minutes or more that raises your heart rate.', options: [
      { v: 'most', label: '5 or more days a week', icon: icon('<path d="M3 12h4l2.5-6 4 12 2.5-6h5"/>') },
      { v: 'some', label: '3 or 4 days a week', icon: icon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7.5 15h3M13.5 15h3"/>') },
      { v: 'few', label: '1 or 2 days a week', icon: icon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M10.5 15h3"/>') },
      { v: 'rare', label: 'Rarely', icon: icon('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>') },
    ] },
    // Sleep and sun cover (Tommy, 2026-12-13). Habits again: the result says nothing about what either does for skin.
    { id: 'sleep', title: 'How much do you sleep a night?', sub: 'On most nights.', options: [
      { v: 'full', label: '7 hours or more', icon: icon('<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/><path d="M15 4h4l-4 5h4"/>') },
      { v: 'some', label: '6 to 7 hours', icon: icon('<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/>') },
      { v: 'short', label: 'Less than 6 hours', icon: icon('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>') },
    ] },
    { id: 'sun', title: 'In the middle of the day, do you cover up or keep to the shade?', sub: 'A hat, sleeves, shade. Sunscreen was counted with your routine.', options: [
      { v: 'most', label: 'Most days', icon: icon('<path d="M3 15a9 9 0 0 1 18 0Z"/><path d="M12 15v4a2 2 0 0 0 4 0M12 4v2"/>') },
      { v: 'some', label: 'Sometimes', icon: icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>') },
      { v: 'rare', label: 'Rarely', icon: icon('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>') },
    ] },
    { id: 'habit', title: 'How do daily habits go for you?', sub: 'Be honest. It changes the advice, not the offer.', options: [
      { v: 'easy', label: 'Once it starts, it sticks', icon: icon('<path d="M4 12.5l5 5L20 6.5"/>') },
      { v: 'most', label: 'Most days', icon: icon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15l2 2 4-4"/>') },
      { v: 'stop', label: 'I start, then stop', icon: icon('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>') },
    ] },
  ];
  const COUNT = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][STEPS.length] || String(STEPS.length);
  // Thinnest to thickest, the order on img/routine.jpg, with the added steps slotted in
  const TOPICAL = ['cleanser', 'exfoliant', 'toner', 'essence', 'serum', 'eye', 'moisturiser', 'oil', 'sunscreen', 'mask'];
  const NAME = { cleanser: 'Cleanser', exfoliant: 'Exfoliant', toner: 'Toner', essence: 'Essence', serum: 'Serum', eye: 'Eye cream', moisturiser: 'Moisturiser', oil: 'Face oil', sunscreen: 'Sunscreen', mask: 'Face mask' };
  const TOOLS = ['guasha', 'roller', 'tape', 'redlight', 'microcurrent', 'massage'];
  const TOOL = { guasha: 'Gua sha', roller: 'Face roller', tape: 'Face tape', redlight: 'Red light therapy', microcurrent: 'Microcurrent device', massage: 'Facial massage' };
  // A picture for each question (Tommy, 2026-12-13), shown in the left column: still lifes of the thing asked
  // about, with no product, no person and no lettering. The email step keeps the open box; the result shows the
  // swirl film. Made with GPT Image 2.5; originals and prompts in 01-Products/Aura/Assets/web/quiz-questions/.
  const BOX = { src: 'img/pack-white-open.jpg', alt: 'The aura box, opened: thirty sticks standing inside.' };
  const PIC = {
    when: 'A bathroom shelf by a window, morning light on one side and evening on the other.',
    steps: 'Plain skincare bottles, a jar and a tube in a row on a stone tray.',
    take: 'Dishes of powder and capsules, a scoop, tablets and a glass of water on linen.',
    water: 'A glass carafe and a full glass of water in sunlight.',
    tools: 'A gua sha stone, a face roller and a massage stone on a folded towel.',
    move: 'Running shoes, a rolled exercise mat, a towel and a water bottle on a wooden floor.',
    sleep: 'An unmade bed with linen sheets in soft morning light.',
    sun: 'A straw hat, sunglasses and a plain tube on a towel in dappled shade.',
    habit: 'A glass, a spoon and a kettle set out on a tray on a kitchen bench.',
  };
  // The opening screen shows skin, not the pack (Tommy, 2026-12-14; changed 2026-12-15 from a portrait to a close
  // crop of a cheek and jaw, so the subject is the skin and not the person). Bare and unretouched, no product in
  // frame, no eyes. Generated, so it is nobody's likeness. Originals and prompts are with the question pictures.
  const FACE = { src: 'img/quiz/q-skin.jpg', alt: 'A close view of a cheek and jawline: bare skin with visible pores and a few freckles.' };
  // The email step ("Your score is ready.") shows an empty bathroom mirror, not the pack (Tommy, 2026-12-15).
  // Nobody is reflected in it. Original and prompt are with the question pictures.
  const MIRROR = { src: 'img/quiz/q-mirror.jpg', alt: 'A round mirror above a stone basin, reflecting a linen curtain and a sunlit window.' };
  const picOf = (id) => (PIC[id] ? { src: `img/quiz/q-${id}.jpg`, alt: PIC[id] } : BOX);
  const HABIT = {
    easy: 'Tie it to a drink you already have each day and the habit is already there.',
    most: 'Take it at the same time each day, so it becomes a habit rather than a decision.',
    stop: 'Keep the box in sight, where you make your drinks. Take it at the same time each day, so it becomes a habit rather than a decision.',
  };

  // ---------------------------------------------------------------------------
  // Score out of 100 (Tommy, 2026-12-13; claims register row 40, which holds the conditions). It scores the habits the visitor reports, never their skin, and
  // aura earns no points: a score that rose with aura would be a skin claim made by arithmetic. The weights
  // are Jing's own and the result says so. `full` is what earns every point in a part, stated as a fact
  // about the scoring, not as advice. The maxima add up to 100.
  // ---------------------------------------------------------------------------
  // Eight parts since sleep and sun cover were added (Tommy, 2026-12-13); every weight was rebalanced then.
  const CORE = { sunscreen: 8, cleanser: 5, moisturiser: 5 }; // every other topical step is 1, to 7 in all
  const OTHER_MAX = 7;
  // Single-answer parts: the answers from fewest points to most, and the points for each
  const LADDER = { water: ['low', 'some', 'good', 'full'], move: ['rare', 'few', 'some', 'most'], sleep: ['short', 'some', 'full'], sun: ['rare', 'some', 'most'], habit: ['stop', 'most', 'easy'] };
  const PTS = {
    water: { low: 4, some: 8, good: 12, full: 15 },
    move: { rare: 0, few: 6, some: 11, most: 15 },
    sleep: { short: 3, some: 7, full: 10 },
    sun: { rare: 2, some: 6, most: 10 },
    habit: { stop: 3, most: 8, easy: 12 },
    when: { none: 0, am: 6, pm: 6, both: 8 },
  };
  const topicalOf = (a) => (a.when === 'none' ? [] : (a.steps || []).filter((t) => TOPICAL.includes(t)));
  const PARTS = [
    { id: 'steps', name: 'Topical routine', max: 25,
      get: (a) => { const s = topicalOf(a); return s.reduce((n, t) => n + (CORE[t] || 0), 0) + Math.min(OTHER_MAX, s.filter((t) => !CORE[t]).length); } },
    { id: 'water', name: 'Water', max: 15, get: (a) => PTS.water[a.water] || 0 },
    { id: 'move', name: 'Exercise', max: 15, get: (a) => PTS.move[a.move] || 0 },
    { id: 'sleep', name: 'Sleep', max: 10, get: (a) => PTS.sleep[a.sleep] || 0 },
    { id: 'sun', name: 'Sun cover', max: 10, get: (a) => PTS.sun[a.sun] || 0 },
    { id: 'habit', name: 'Consistency', max: 12, get: (a) => PTS.habit[a.habit] || 0 },
    { id: 'when', name: 'Morning and evening', max: 8, get: (a) => PTS.when[a.when] || 0 },
    { id: 'tools', name: 'Tools', max: 5,
      get: (a) => { const n = (a.tools || []).filter((t) => TOOLS.includes(t)).length; return n > 1 ? 5 : n ? 3 : 0; } },
  ];
  // Your biggest opportunities (Tommy, 2026-12-14, in place of the next-rank card of 2026-12-13): the three single
  // changes that add the most points, each a row that opens to "Why it matters" and "How to add it". The points
  // are the whole of what the part still holds (its top answer less what they have). "Why" reports a named study
  // or says the evidence is thin, with the same grade and dots as the research notes (NOTES, DOTS); "how" is
  // where the step goes or how the answer is counted, never what it will do for the reader's skin. Claims register
  // row 40 as amended 2026-12-14. Tools are still left out: row 40 marks them as the weakest part.
  const OPP = {
    water: { text: 'Drink 2 litres or more of water a day', how: 'A glass is about 250 mL, so 2 litres is eight glasses. Keep a bottle or a carafe where you work.' },
    move: { text: 'Exercise 5 or more days a week', how: 'Anything of 30 minutes or more that raises your heart rate counts.' },
    sleep: { text: 'Sleep 7 hours or more a night', how: 'Keep to the same time to bed and the same time to rise, most nights.' },
    sun: { text: 'Cover up or keep to the shade most days', how: 'A hat, sleeves or shade in the middle of the day. Sunscreen is counted with your routine.' },
    habit: { text: 'Make your routine a daily habit', how: 'Tie it to something you already do each day, and do it at the same time.' },
    both: { part: 'when', text: 'Do your routine morning and evening', how: 'A second, shorter routine at the other end of the day counts.' },
    start: { part: 'steps', text: 'Start a routine, morning or evening', how: 'A cleanser, then a moisturiser, at one end of the day is a routine.' },
    sunscreen: { part: 'steps', text: 'Add sunscreen to your morning routine', how: 'It goes on last in the morning, after moisturiser. Cancer Council Australia recommends SPF 50 or 50+.',
      grade: 'Strong', level: 'strong', why: 'In a four and a half year Australian trial of 903 adults, the group asked to apply sunscreen every day showed 24% less skin ageing than the group who applied it when they chose.' },
    cleanser: { part: 'steps', text: 'Introduce a cleanser', how: 'It is the first step, morning and evening.',
      grade: 'Limited', level: 'limited', why: 'Controlled trials of cleansing in healthy skin are few. The American Academy of Dermatology advises washing the face morning and night, and after sweating.' },
    moisturiser: { part: 'steps', text: 'Add a moisturiser', how: 'It goes on after cleansing and any serum, and before sunscreen.',
      grade: 'Emerging', level: 'emerging', why: 'Moisturisers raise measured skin hydration in instrument studies. Trials in healthy skin are fewer than in dry skin.' },
    more: { part: 'steps', text: 'Add one more topical step', how: 'Any step on the quiz’s list counts: a serum, a toner, an exfoliant and so on. Each is one point.',
      grade: 'Various', why: 'The evidence differs from product to product, and we have not reviewed each one.' },
  };
  // aura is always the last row of "Your biggest opportunities" (Tommy, 2026-12-18: "always add aura into your
  // biggest opportunities"). It earns no points and is not in the potential score (claims register row 40,
  // condition 2), so it shows "Not scored" where the others show a gain, and it has no "Why it matters" or
  // evidence grade: term (c) keeps aura out of the research notes. "What it is" is the buy box's description,
  // rows 5 and 35 verbatim; "How to add it" is the site's How to take it. ❓ Not cleared against row 40.
  const AURA_OPP = {
    text: 'Add aura to your daily routine',
    what: '6 botanicals prized in Chinese tradition, with vitamin C, held to a modern scientific standard. Vitamin C contributes to normal collagen formation for the normal function of skin.',
    how: 'One stick a day. Tear at the notch, pour into at least 250 mL of water or another liquid, and stir until dispersed. Take it at the same time each day, so it becomes a habit rather than a decision.',
  };
  const oppsOf = (a) => {
    const g = [];
    const add = (id, pts) => { if (pts > 0) g.push({ id, pts, part: OPP[id].part || id, ...OPP[id] }); };
    Object.keys(LADDER).forEach((id) => { const top = LADDER[id][LADDER[id].length - 1]; add(id, PTS[id][top] - (PTS[id][a[id]] || 0)); });
    if (a.when === 'none') add('start', PTS.when.am);
    else {
      add('both', PTS.when.both - PTS.when[a.when]);
      const s = topicalOf(a);
      Object.keys(CORE).forEach((t) => { if (!s.includes(t)) add(t, CORE[t]); });
      if (s.filter((t) => !CORE[t]).length < OTHER_MAX) add('more', 1);
    }
    // An evening-only routine has no morning routine to add sunscreen to
    g.forEach((x) => { if (x.id === 'sunscreen' && a.when === 'pm') x.text = 'Add sunscreen in the morning'; });
    return g.sort((x, y) => y.pts - x.pts).slice(0, 3);
  };
  // Skincare personality (Tommy, 2026-12-14): a name for the shape of the answers, beside the level. Fifteen: the
  // first five are his names and lines, the other ten were proposed by Jing and taken by him the same day. The
  // rules are Jing's own, the most particular first, and the first match wins; "The Minimalist" is what is left.
  // It earns no points and says nothing about skin. Each has its own koala (koalaSrc), which is the one shown on
  // the result and the story picture. "The Sleeping Beauty" is given for the quiz's top sleep answer, 7 hours or more.
  const PERSONA = {
    allrounder: ['The All-Rounder', 'No weak spots.'],
    biohacker: ['The Biohacker', 'You optimise everything.'],
    stacker: ['The Supplement Stacker', 'Your mornings have a line-up.'],
    gadget: ['The Gadget Lover', 'If it lights up or rolls, you own it.'],
    collector: ['The Product Collector', 'Your bathroom is practically a Sephora.'],
    essentialist: ['The Essentialist', 'Three steps. The right three.'],
    shade: ['The Shade Seeker', 'You know where the sun is at all times.'],
    athlete: ['The Athlete', 'Your routine starts with your trainers.'],
    hydrator: ['The Hydrator', 'Two litres down before lunch.'],
    ritualist: ['The Ritualist', 'Consistency is your superpower.'],
    freespirit: ['The Free Spirit', 'You start strong. Every time.'],
    sleeper: ['The Sleeping Beauty', 'Eight hours is non-negotiable.'],
    nightowl: ['The Night Owl', 'Your routine starts when the day ends.'],
    earlybird: ['The Early Bird', 'Done before the kettle boils.'],
    minimalist: ['The Minimalist', 'Less is more.'],
  };
  const personaOf = (a) => {
    const s = topicalOf(a), steps = s.length;
    const tools = (a.tools || []).filter((t) => TOOLS.includes(t));
    const takes = (a.take || []).filter((t) => t !== 'none').length;
    const tech = tools.some((t) => t === 'redlight' || t === 'microcurrent');
    const core = Object.keys(CORE).every((t) => s.includes(t));
    const id = PARTS.every((p) => p.get(a) / p.max >= .75) ? 'allrounder'
      : tools.length >= 3 || (tech && takes >= 2) ? 'biohacker'
      : takes >= 3 ? 'stacker'
      : tools.length >= 2 ? 'gadget'
      : steps >= 6 ? 'collector'
      : core && steps <= 4 ? 'essentialist'
      : a.sun === 'most' && s.includes('sunscreen') ? 'shade'
      : a.move === 'most' ? 'athlete'
      : a.water === 'full' ? 'hydrator'
      : a.habit === 'easy' && (a.when === 'both' || steps >= 3) ? 'ritualist'
      : a.habit === 'stop' ? 'freespirit'
      : a.sleep === 'full' ? 'sleeper'
      : a.when === 'pm' ? 'nightowl'
      : a.when === 'am' ? 'earlybird'
      : 'minimalist';
    return { id, name: PERSONA[id][0], line: PERSONA[id][1] };
  };
  // One line under the level: which half of the score is the stronger, daily habits or the topical routine
  const summaryOf = (parts, next) => {
    const share = (ids) => { const q = parts.filter((p) => ids.includes(p.id)); return q.reduce((n, p) => n + p.got, 0) / q.reduce((n, p) => n + p.max, 0); };
    const d = share(['water', 'move', 'sleep', 'sun', 'habit']), r = share(['steps', 'when', 'tools']);
    const up = next ? 'could take you to the next level.' : 'are all that is left.';
    if (d >= .8 && r >= .8) return next ? 'Your daily habits and your skincare routine are both strong. A few small changes could take you to the next level.' : 'Your daily habits and your skincare routine are both strong. There is very little left to add.';
    if (d >= .8) return `You’ve mastered the daily habits. A few small changes to your skincare routine ${up}`;
    if (r >= .8) return `Your skincare routine is well built. A few small changes to your daily habits ${up}`;
    if (d < .4 && r < .4) return 'You’re at the start. A few small changes would move your score quickly.';
    return 'A solid base. A few small changes could take you to the next level.';
  };
  const scoreOf = (a) => {
    const parts = PARTS.map((p) => ({ ...p, got: p.get(a) }));
    return { parts, total: parts.reduce((n, p) => n + p.got, 0) };
  };

  // What the research says about each part (Tommy, 2026-12-14: "can each have a hover that explains its importance
  // and what the scientific literature recommends?"; framing chosen by him the same day: "Skin literature, graded").
  // Shown when a part of the radar chart is hovered, focused or tapped. Claims register row 40, condition 4 as
  // amended 2026-12-14: each note reports a named study or a named body's guidance, states how strong the evidence
  // is before anything else (grades reworded by Tommy 2026-12-14: Various, Emerging, No research; general
  // recommendations on their own line, `rec`), and says what the study could not show. No note says the habit will do anything for
  // the reader's skin, none mentions aura, an ingredient or a botanical, and none names a disease. Every study
  // here was checked against its abstract on 2026-12-14; do not add one from memory.
  // One icon per part (Tommy, 2026-12-14: "Each category needs its own iconography"), in the line style of the
  // answer icons. Drawn above each label on the radar chart and in the head of its note. Not on the story picture.
  const PART_ICON = {
    steps: '<rect x="7" y="12" width="8" height="9" rx="1.5"/><path d="M11 12V8M9.5 8h3V4.5a1.5 1.5 0 0 0-3 0Z"/><path d="M19 7c.7.9 1 1.5 1 2a1 1 0 0 1-2 0c0-.5.3-1.1 1-2Z"/>',
    water: '<path d="M6 3h12l-1.5 18h-9Z"/><path d="M6.6 10h10.8"/>',
    move: '<path d="M3 12h4l2.5-6 4 12 2.5-6h5"/>',
    sleep: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/><path d="M15 4h4l-4 5h4"/>',
    sun: '<path d="M3 15a9 9 0 0 1 18 0Z"/><path d="M12 15v4a2 2 0 0 0 4 0M12 4v2"/>',
    habit: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15l2 2 4-4"/>',
    when: '<circle cx="8" cy="12" r="3"/><path d="M8 5v1.5M8 17.5V19M2.5 12H1M4 8l-1-1M4 16l-1 1"/><path d="M21.5 14.5a5 5 0 0 1-6-6 5 5 0 1 0 6 6Z"/>',
    tools: '<path d="M5 15c-1.5-4 1-9 6-10 4-.8 8 1.5 8.5 5 .4 2.5-1.5 4-3.5 3.5-1.8-.5-3 .5-4 2.5-1.2 2.4-5.8 2.5-7-1Z"/>',
  };
  // Dots beside the grade (Tommy, 2026-12-14): Strong four red, Emerging three orange, Limited or Indirect two
  // blue. "Various" and "No research" have no level and so no dots. The word always shows; the dots repeat it.
  const DOTS = { strong: 4, emerging: 3, limited: 2 };
  const NOTES = {
    steps: { grade: 'Various',
      text: 'A randomised trial followed 903 Australian adults for four and a half years. The group asked to apply sunscreen every day showed no detectable increase in skin ageing. Moisturisers raise measured skin hydration in instrument studies. For cleansers and the other steps, controlled trials in healthy skin are few.',
      src: 'Hughes et al., Annals of Internal Medicine, 2013. StatPearls, Moisturizers.' },
    water: { grade: 'Emerging', level: 'emerging',
      text: 'A 2018 systematic review concluded that extra water may raise hydration in the outer layer of the skin, and that its effect on dryness is not established. In one 30 day study of 49 women, the change was largest in those who drank least to begin with.',
      rec: 'For general health, about 2.1 litres of fluid a day for women and 2.6 for men (NHMRC).',
      src: 'Akdeniz et al., Skin Research and Technology, 2018. Palma et al., Clinical, Cosmetic and Investigational Dermatology, 2015. NHMRC Nutrient Reference Values.' },
    move: { grade: 'Emerging', level: 'emerging',
      text: 'In a 16 week trial of 56 sedentary middle-aged women, aerobic and resistance training both improved measured skin elasticity and upper dermal structure. Resistance training also increased dermal thickness.',
      rec: 'For general health, 2.5 to 5 hours of moderate activity a week (Australian guidelines for adults).',
      src: 'Nishikori et al., Scientific Reports, 2023. Australian physical activity guidelines for adults.' },
    sleep: { grade: 'Limited', level: 'limited',
      text: 'A study of 60 women found the skin barrier of good sleepers recovered about 30% better, 72 hours after it was disturbed, than that of poor sleepers. It compared two groups, so it cannot show cause, and a cosmetics company funded it.',
      rec: '7 hours or more a night for adults (American Academy of Sleep Medicine and Sleep Research Society).',
      src: 'Oyetakin-White et al., Clinical and Experimental Dermatology, 2015. Watson et al., Sleep, 2015.' },
    sun: { grade: 'Strong', level: 'strong',
      text: 'Ultraviolet light is the best established outside cause of visible skin ageing. A study of 298 women estimated it accounts for about 80% of visible facial ageing signs; the authors worked for a cosmetics company.',
      rec: 'Clothing, a hat, shade, sunglasses and sunscreen whenever the UV index is 3 or above (Cancer Council Australia).',
      src: 'Flament et al., Clinical, Cosmetic and Investigational Dermatology, 2013. Cancer Council Australia.' },
    habit: { grade: 'Indirect', level: 'limited',
      text: 'No trial tests consistency by itself. The nearest is the Australian sunscreen trial: the group asked to apply it every day showed 24% less skin ageing over four and a half years than the group who applied it when they chose.',
      src: 'Hughes et al., Annals of Internal Medicine, 2013.' },
    when: { grade: 'No research',
      text: 'We found no trial that compares a morning and evening routine with a once a day routine in healthy skin. This weight is Jing’s own judgement.',
      rec: 'Wash the face no more than twice a day, morning and night, and after sweating (American Academy of Dermatology).',
      src: 'American Academy of Dermatology, Face washing 101.' },
    tools: { grade: 'Emerging', level: 'emerging',
      text: 'A 2022 letter in a dermatology journal looked at gua sha, rollers and facial massage and found that few of their proposed benefits had been studied. A roller study of 14 people measured blood flow, not appearance. Red light has more behind it: a randomised trial of 136 people found improved measured skin roughness and collagen density after 30 sessions.',
      src: 'Hamp et al., Journal of Cosmetic Dermatology, 2022. Miyaji et al., Complementary Therapies in Medicine, 2018. Wunsch and Matuschka, Photomedicine and Laser Surgery, 2014.' },
  };

  // Radar chart (Tommy, 2026-12-13: "not as a bar graph, but a radar chart"). One spoke per part, clockwise
  // from the top, each drawn to got / max of its own length. The same geometry draws the page's SVG and the
  // story picture's canvas. The numbers stay beside every spoke, and a hidden list repeats them for screen readers.
  const spokes = (parts, cx, cy, r) => parts.map((p, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / parts.length, k = p.got / p.max;
    return { ...p, ax: Math.cos(a), ay: Math.sin(a), x: cx + Math.cos(a) * r * k, y: cy + Math.sin(a) * r * k };
  });
  const radarSVG = (parts) => {
    const cx = 200, cy = 158, R = 92, f = (n) => n.toFixed(1);
    const sp = spokes(parts, cx, cy, R);
    const ring = (k) => sp.map((p) => `${f(cx + p.ax * R * k)},${f(cy + p.ay * R * k)}`).join(' ');
    const labels = sp.map((p) => {
      const anchor = p.ax > .3 ? 'start' : p.ax < -.3 ? 'end' : 'middle';
      const name = p.name.length > 14 && p.name.includes(' and ') ? [p.name.split(' and ')[0] + ' and', p.name.split(' and ')[1]] : [p.name];
      const lines = [...name, `${p.got} / ${p.max}`];
      const lx = cx + p.ax * (R + 14), ly = cy + p.ay * (R + 14), h = lines.length * 17;
      // 18 more for the part's icon, which sits above the name on the label's own edge
      const y0 = anchor !== 'middle' ? ly - h / 2 + 13 + 9 : p.ay < 0 ? ly - h + 12 : ly + 14 + 18;
      const ix = anchor === 'start' ? lx : anchor === 'end' ? lx - 15 : lx - 7.5;
      // Each label is a button for its note (NOTES): a clear box behind the words makes the whole label the target
      const w = Math.max(...lines.map((t) => t.length)) * 7.6 + 16;
      const bx = anchor === 'start' ? lx - 8 : anchor === 'end' ? lx - w + 8 : lx - w / 2;
      return `<g class="quiz__radar-part" data-quiz-part="${p.id}" tabindex="0" role="button" aria-expanded="false" aria-label="${p.name}: ${p.got} out of ${p.max}. What the research says.">
        <rect x="${f(bx)}" y="${f(y0 - 36)}" width="${f(w)}" height="${h + 29}" rx="6"/>
        <svg class="quiz__radar-icon" x="${f(ix)}" y="${f(y0 - 31)}" width="15" height="15" viewBox="0 0 24 24">${PART_ICON[p.id] || ''}</svg>
        ${lines.map((t, i) => `<text x="${f(lx)}" y="${f(y0 + i * 17)}" text-anchor="${anchor}" class="${i === lines.length - 1 ? 'quiz__radar-pts' : 'quiz__radar-name'}">${t}</text>`).join('')}</g>`;
    }).join('');
    return `<svg class="quiz__radar" viewBox="0 0 400 316" role="group" aria-label="Your score by part">
      ${[1, 2 / 3, 1 / 3].map((k) => `<polygon points="${ring(k)}" class="quiz__radar-ring"/>`).join('')}
      ${sp.map((p) => `<line x1="${cx}" y1="${cy}" x2="${f(cx + p.ax * R)}" y2="${f(cy + p.ay * R)}" class="quiz__radar-ring"/>`).join('')}
      <g class="quiz__radar-shape"><polygon points="${sp.map((p) => `${f(p.x)},${f(p.y)}`).join(' ')}"/>${sp.map((p) => `<circle data-quiz-dot="${p.id}" cx="${f(p.x)}" cy="${f(p.y)}" r="3.5"/>`).join('')}</g>
      ${labels}
    </svg>`;
  };

  // Rank (Tommy, 2026-12-13): a name for the band the score falls in, each with its own koala (koalaImg below). The names are Tommy's (2026-12-13 evening); "Skin Learner" is Jing's suggestion for the gap he left at rank 2. Like the score, it names the routine
  // (how much of it there is, how settled), never the skin. Band names and edges are Jing's own.
  const RANKS = [
    { min: 90, name: 'Skin PhD' },
    { min: 75, name: 'Skin Expert' },
    { min: 55, name: 'Skin Casual' },
    { min: 35, name: 'Skin Learner' },
    { min: 0, name: 'Skin Beginner' },
  ];
  const rankOf = (total) => {
    const i = RANKS.findIndex((r) => total >= r.min);
    return { ...RANKS[i], level: RANKS.length - i, next: RANKS[i - 1] || null };
  };

  // The koala (Tommy, 2026-12-13 evening; before it a bunny, and for an hour a dog). Five pictures, one per rank,
  // in the fluffy 3D style of the picture Tommy supplied: grey fur, cream belly and inner ears, a big black nose,
  // a tuft on top. They were generated from that picture (Nano Banana Pro) and cut out of a green background;
  // they are pictures, not drawings, so there is no SVG here any more. The same files serve the page, the story
  // picture, the result email and the account page.
  // The base koala is the same in all five (same face, eyes, fur, size); only what it wears and holds differs.
  // 1 a T-shirt, holding a burger. 2 a training headband. 3 "Skin Casual": a cap and sunglasses. 4 "Skin
  // Expert": a spa headband, a bathrobe and a gua sha stone, on purpose less kit than 5. 5 a bucket hat between
  // the ears, a black red light mask, a folded umbrella in one paw and a handled tumbler with a straw in the
  // other (no brand mark on it). The marathon runner that was rank 3 is retired (Tommy, 2026-12-13 night).
  // The movement is CSS on the whole picture (.koa--N in css/site.css) and is page-only. It is a mascot for the
  // rank: it says nothing about skin and nothing about aura.
  // Since 2026-12-14 (Tommy) the koala follows the skincare personality, not the level: fifteen pictures at
  // img/quiz/koala-<id>.png, made the same way from the same base (originals and prompts in
  // 00-Brand/Assets/Mascot/personality/). The five level koalas stay at img/email/ for the result email.
  const koalaSrc = (id) => `img/quiz/koala-${id}.png`;
  const koalaImg = (id) => `<img class="koa koa--3" src="${koalaSrc(id)}" width="480" height="480" alt="" decoding="async">`;

  // ---------------------------------------------------------------------------
  // Story image (Tommy, 2026-12-13): the score as a 1080 x 1920 picture for an Instagram story, drawn on a
  // canvas so it can be saved or handed to the phone's share sheet. Redrawn 2026-12-14 as a terracotta poster (see
  // drawCard). It carries the personality's koala, the score, the level, a one-liner made from the answers,
  // the eight parts as a small radar chart and the disclaimer in full (claims register row 40, condition 3: it shows wherever the number shows). Nothing about aura's effect, no botanical. The top 270 px and the
  // bottom 340 px are left clear, where the story's own controls sit.
  // ---------------------------------------------------------------------------
  const IG = '@jingherbal';
  const CARD = { w: 1080, h: 1920, clay: '#A3512F', cream: '#faf9f5', track: '#e6e2d7', ink: '#1a1a14', soft: '#4a4a3a' };
  // One-liner for the story picture (Tommy, 2026-12-14: "a funny, personalised one-liner"). Built from the answers:
  // the routine first, then up to two of the habits they scored top marks for, the oddest last. It names what
  // they do and own, never their skin. With fewer than two things to list, the personality's own line is used.
  const linerOf = (a, persona) => {
    const steps = topicalOf(a).length;
    const tools = (a.tools || []).filter((t) => TOOLS.includes(t));
    const takes = (a.take || []).filter((t) => t !== 'none').length;
    const first = steps >= 6 ? 'a shelf full of skincare' : steps >= 3 ? 'a skincare routine' : steps ? 'a very short skincare routine' : '';
    const rest = [
      a.sleep === 'full' && 'a sleep schedule',
      a.habit === 'easy' && 'a streak you refuse to break',
      a.move === 'most' && 'trainers by the door',
      takes >= 3 && 'a supplement line-up',
      a.sun === 'most' && 'a hat for every forecast',
      tools.length >= 2 ? 'a drawer full of gadgets' : tools.length === 1 && `a ${TOOL[tools[0]].toLowerCase()} you actually use`,
      a.water === 'full' && 'a suspiciously large water bottle',
    ].filter(Boolean).slice(-2); // the last two are the oddest
    const list = [first, ...rest].filter(Boolean);
    if (list.length < 2) return persona.line;
    return `You have ${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}.`;
  };
  // The picture (redrawn 2026-12-14 on Tommy's brief: "a piece of branded artwork", not "a miniature report"):
  // terracotta, the personality's koala large, the score oversized beside a small radar chart with no labels,
  // "The [level name]", the one-liner, "What's your skin routine score?", the Jing mark and the quiz address.
  // The disclaimer stays, small, at the foot: claims register row 40, condition 3.
  // A colour for each personality (Tommy, 2026-12-14: "each personality has its own colour background"). The
  // colours are Jing's own picks, all deep enough for cream text; the Essentialist keeps aura's clay.
  const CARD_HUE = {
    allrounder: '#8C6420', biohacker: '#1F5A63', stacker: '#6A3B5C', gadget: '#7C2F33', collector: '#A14D68',
    essentialist: '#A3512F', shade: '#A9742A', athlete: '#B9502A', hydrator: '#2E668F', ritualist: '#2E5A47',
    freespirit: '#5C7A48', sleeper: '#43467F', nightowl: '#262B4F', earlybird: '#BD7426', minimalist: '#77716A',
  };
  const shade = (hex, k) => { // k < 0 darkens, k > 0 lightens
    const n = parseInt(hex.slice(1), 16), ch = [n >> 16, (n >> 8) & 255, n & 255];
    return `rgb(${ch.map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)).join(', ')})`;
  };
  // The picture, as a collectable card (Tommy, 2026-12-14): a rounded card in the personality's colour on a
  // darker ground, with a spotlight behind the koala and film grain over it. Top to bottom: the aura wordmark,
  // the personality as the headline, the koala, the score with a small radar chart, the level, the one-liner,
  // then "What's your skin routine score?", the address and the Jing mark, centred. The disclaimer stays, small,
  // at the foot of the card: claims register row 40, condition 3.
  const drawCard = async (total, rank, parts, persona, liner) => {
    const fonts = ['400 100px "DM Serif Display"', 'italic 400 100px "DM Serif Display"', '400 30px "DM Mono"', '400 30px "Instrument Sans"', '700 60px Rubik'];
    try { await Promise.race([Promise.all(fonts.map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]); } catch { /* drawn in the fallback faces */ }
    const c = document.createElement('canvas');
    c.width = CARD.w; c.height = CARD.h;
    const x = c.getContext('2d');
    const text = (t, px, y, font, fill, align = 'center', spacing = '0px') => {
      x.font = font; x.fillStyle = fill; x.textAlign = align;
      if ('letterSpacing' in x) x.letterSpacing = spacing;
      x.fillText(t, px, y);
    };
    const wrap = (str, font, max) => {
      x.font = font; if ('letterSpacing' in x) x.letterSpacing = '0px';
      const out = []; let cur = '';
      str.split(' ').forEach((w) => { const t = cur ? `${cur} ${w}` : w; if (x.measureText(t).width > max && cur) { out.push(cur); cur = w; } else cur = t; });
      if (cur) out.push(cur);
      return out;
    };
    const rounded = (rx, ry, rw, rh, r) => { x.beginPath(); x.moveTo(rx + r, ry); x.arcTo(rx + rw, ry, rx + rw, ry + rh, r); x.arcTo(rx + rw, ry + rh, rx, ry + rh, r); x.arcTo(rx, ry + rh, rx, ry, r); x.arcTo(rx, ry, rx + rw, ry, r); x.closePath(); };
    const load = async (src) => { const pic = new Image(); pic.src = src; await pic.decode(); return pic; };
    const hue = CARD_HUE[persona.id] || CARD.clay, mid = CARD.w / 2, cream = CARD.cream, dim = 'rgba(250, 249, 245, .8)';
    const K = { x: 56, y: 132, w: CARD.w - 112, h: 1640, r: 76 }, L = K.x + 68, R = K.x + K.w - 68;
    // The ground, then the card with its shadow
    x.fillStyle = shade(hue, -.62); x.fillRect(0, 0, CARD.w, CARD.h);
    x.save(); x.shadowColor = 'rgba(0, 0, 0, .45)'; x.shadowBlur = 60; x.shadowOffsetY = 24;
    rounded(K.x, K.y, K.w, K.h, K.r); x.fillStyle = hue; x.fill(); x.restore();
    x.save(); rounded(K.x, K.y, K.w, K.h, K.r); x.clip();
    // Spotlight behind the koala, and the corners drawn down
    const spot = x.createRadialGradient(mid, 800, 30, mid, 800, 640);
    spot.addColorStop(0, shade(hue, .5)); spot.addColorStop(.45, shade(hue, .14)); spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    x.globalAlpha = .95; x.fillStyle = spot; x.fillRect(K.x, K.y, K.w, K.h); x.globalAlpha = 1;
    const vig = x.createRadialGradient(mid, 860, 520, mid, 860, 1180);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)'); vig.addColorStop(1, 'rgba(0, 0, 0, .42)');
    x.fillStyle = vig; x.fillRect(K.x, K.y, K.w, K.h);
    // Film grain: one small tile of noise, laid over the card
    const tile = document.createElement('canvas'); tile.width = tile.height = 220;
    const tx = tile.getContext('2d'), px = tx.createImageData(220, 220);
    for (let i = 0; i < px.data.length; i += 4) { const v = Math.random() * 255; px.data[i] = px.data[i + 1] = px.data[i + 2] = v; px.data[i + 3] = 255; }
    tx.putImageData(px, 0, 0);
    x.globalAlpha = .1; x.globalCompositeOperation = 'overlay'; x.fillStyle = x.createPattern(tile, 'repeat'); x.fillRect(K.x, K.y, K.w, K.h);
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    x.restore();
    // The card's inner line
    rounded(K.x + 20, K.y + 20, K.w - 40, K.h - 40, K.r - 18); x.lineWidth = 2; x.strokeStyle = 'rgba(250, 249, 245, .38)'; x.stroke();
    // aura, then the personality as the headline
    text('aura', mid, 264, '700 62px Rubik, system-ui, sans-serif', cream, 'center', '-2px');
    let size = 104;
    const head = (px2) => `400 ${px2}px "DM Serif Display", Georgia, serif`;
    x.font = head(size); if ('letterSpacing' in x) x.letterSpacing = '-2px';
    while (x.measureText(persona.name).width > R - L && size > 60) { size -= 2; x.font = head(size); }
    text(persona.name, mid, 392, head(size), cream, 'center', '-2px');
    try { x.drawImage(await load(koalaSrc(persona.id)), mid - 300, 436, 600, 600); } catch { /* the picture goes without the koala */ }
    // The score, oversized, "/100" close beside it, and the small radar chart
    const base = 1250;
    text(String(total), L - 8, base, '400 270px "DM Serif Display", Georgia, serif', cream, 'left', '-8px');
    const wNum = x.measureText(String(total)).width;
    text('/100', L + wNum - 2, base, '400 46px "DM Mono", monospace', dim, 'left', '0px');
    const cx = R - 104, cy = 1152, RR = 100, sp = spokes(parts, cx, cy, RR);
    const poly = (pts) => { x.beginPath(); pts.forEach(([qx, qy], i) => (i ? x.lineTo(qx, qy) : x.moveTo(qx, qy))); x.closePath(); };
    x.lineWidth = 2; x.strokeStyle = 'rgba(250, 249, 245, .34)';
    [1, 2 / 3, 1 / 3].forEach((k) => { poly(sp.map((p) => [cx + p.ax * RR * k, cy + p.ay * RR * k])); x.stroke(); });
    sp.forEach((p) => { x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + p.ax * RR, cy + p.ay * RR); x.stroke(); });
    poly(sp.map((p) => [p.x, p.y]));
    x.fillStyle = 'rgba(250, 249, 245, .34)'; x.fill();
    x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = cream; x.stroke();
    x.fillStyle = cream; sp.forEach((p) => { x.beginPath(); x.arc(p.x, p.y, 6, 0, Math.PI * 2); x.fill(); });
    // The level and the one-liner
    text(`LEVEL ${rank.level} OF ${RANKS.length} · THE ${rank.name.toUpperCase()}`, L, 1310, '400 24px "DM Mono", monospace', dim, 'left', '4px');
    const body = '400 34px "Instrument Sans", system-ui, sans-serif';
    wrap(liner, body, R - L).slice(0, 2).forEach((t, i) => text(t, L, 1366 + i * 46, body, cream, 'left'));
    // The invitation, centred, with room round it
    x.beginPath(); x.moveTo(mid - 44, 1478); x.lineTo(mid + 44, 1478); x.lineWidth = 2; x.strokeStyle = 'rgba(250, 249, 245, .5)'; x.stroke();
    text('What’s your skin persona?', mid, 1552, 'italic 400 50px "DM Serif Display", Georgia, serif', cream);
    text('JINGHERBAL.COM/QUIZ', mid, 1602, '400 24px "DM Mono", monospace', cream, 'center', '5px');
    try { const logo = await load('img/jing-logo-white.png'); x.globalAlpha = .85; x.drawImage(logo, mid - 38, 1622, 76, 40); x.globalAlpha = 1; } catch { /* no mark */ }
    // The disclaimer, verbatim (claims register row 40), the same words as under the score on the page
    const fine = '400 18px "Instrument Sans", system-ui, sans-serif';
    wrap('This scores the habits you told us about, not your skin. It is not a skin assessment or health advice, and the weights are Jing’s own. aura is not counted.', fine, R - L)
      .forEach((t, i) => text(t, mid, 1702 + i * 25, fine, dim));
    return c;
  };
  let card = null; // { file, url } for the score on screen
  const buildCard = async (total, rank, parts, persona, liner) => {
    if (card) URL.revokeObjectURL(card.url);
    card = null;
    try {
      const canvas = await drawCard(total, rank, parts, persona, liner);
      const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
      if (!blob) return;
      card = { file: new File([blob], `aura-routine-score-${total}.png`, { type: 'image/png' }), url: URL.createObjectURL(blob) };
      const img = body.querySelector('[data-quiz-card]');
      if (img) { img.src = card.url; img.closest('.quiz__share').classList.add('is-ready'); }
      // The share sheet is offered only where the browser can pass it a picture (phones, mostly)
      const share = body.querySelector('[data-quiz-share]');
      // A site cannot open Instagram's story composer itself; the phone's share sheet with the picture attached is the nearest thing
      if (share && navigator.canShare && navigator.canShare({ files: [card.file] })) { share.hidden = false; const how = body.querySelector('[data-quiz-share-how]'); if (how) how.hidden = false; }
    } catch { /* no canvas: the score stays on screen, without a picture */ }
  };
  const saveCard = () => {
    if (!card) return;
    const a = document.createElement('a');
    a.href = card.url; a.download = card.file.name;
    document.body.appendChild(a); a.click(); a.remove();
    track('quiz_share', { quiz: 'routine', method: 'download' });
  };
  const shareCard = async () => {
    if (!card) return;
    try { await navigator.share({ files: [card.file] }); track('quiz_share', { quiz: 'routine', method: 'share' }); }
    catch (e) { if (!e || e.name !== 'AbortError') saveCard(); } // closing the sheet is not a failure
  };

  // ---------------------------------------------------------------------------
  // Count-up and celebration (Tommy, 2026-12-13). The number counts from 0, the radar chart opens out beside it, then the
  // rank shows and paper falls once. With "reduce motion" set, the result simply appears.
  // ---------------------------------------------------------------------------
  const confetti = () => {
    const c = document.createElement('canvas');
    c.className = 'quiz__confetti';
    c.setAttribute('aria-hidden', 'true');
    root.appendChild(c);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = root.clientWidth, H = root.clientHeight;
    c.width = W * dpr; c.height = H * dpr;
    const x = c.getContext('2d');
    x.scale(dpr, dpr);
    const cols = ['#A3512F', '#C46840', '#d9d5c8', '#1a1a14', '#8A4530'];
    const panel = root.querySelector('.quiz__panel').getBoundingClientRect();
    const ox = panel.left + panel.width / 2, oy = Math.min(H * .4, panel.top + 160);
    const bits = Array.from({ length: 110 }, (_, i) => {
      const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 6 + Math.random() * 11;
      return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 5 + Math.random() * 6, h: 8 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - .5) * .4, col: cols[i % cols.length] };
    });
    const t0 = performance.now(), life = 2600;
    const tick = (now) => {
      const t = now - t0;
      x.clearRect(0, 0, W, H);
      if (t > life || root.hidden) { c.remove(); return; }
      x.globalAlpha = Math.min(1, (life - t) / 600);
      bits.forEach((b) => {
        b.vy += .32; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.r += b.vr;
        x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.fillStyle = b.col;
        x.fillRect(-b.w / 2, -b.h / 2 * Math.abs(Math.cos(b.r * 1.7)), b.w, b.h * Math.abs(Math.cos(b.r * 1.7)));
        x.restore();
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  // Order (Tommy, 2026-12-14): the score counts up alone, then the radar chart opens out, then the koala is shown
  // with the level, the summary and the paper.
  const celebrate = (total) => {
    const num = body.querySelector('[data-quiz-count]');
    if (!num) return;
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) return;
    root.classList.add('is-zero', 'is-counting');
    num.textContent = '0';
    const mascot = body.querySelector('[data-quiz-mascot]');
    const t0 = performance.now(), dur = 900 + total * 9;
    const done = () => root.classList.remove('is-zero', 'is-counting');
    const tick = (now) => {
      if (!num.isConnected) return done(); // they left the result
      const k = Math.min(1, (now - t0) / dur);
      num.textContent = String(Math.round(total * (1 - Math.pow(1 - k, 3))));
      if (k < 1) return requestAnimationFrame(tick);
      root.classList.remove('is-zero'); // the radar chart opens out
      setTimeout(() => {
        if (!num.isConnected) return done();
        root.classList.remove('is-counting'); // the koala, the level and the rest
        if (mascot) { mascot.classList.remove('is-pop'); void mascot.offsetWidth; mascot.classList.add('is-pop'); }
        confetti();
      }, 1000);
    };
    requestAnimationFrame(tick);
  };

  // ---------------------------------------------------------------------------
  // Entry card in the buy box
  // ---------------------------------------------------------------------------
  // Wording and the icon: Tommy, 2026-12-28 ("a simple icon", not a koala). A person, for "persona", drawn like the
  // site's other line icons (.assure__icon, .lp-code__icon). Not a face being scanned: the quiz is not a skin assessment.
  // The description no longer mentions the email or the two minutes (Tommy, same day); the email step at the end of the quiz stays.
  const ENTRY_ART = '<span class="quiz-entry__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></svg></span>';
  const renderEntries = () => {
    const done = quizEarned();
    entries.forEach((el) => {
      el.classList.toggle('is-done', done);
      el.innerHTML = ENTRY_ART + (done
        ? `<span class="quiz-entry__text"><strong>Your quiz code: ${QUIZ.code}</strong><span>${fmtA(QUIZ.off)} off your first box. Applied at checkout on one box.</span></span>
           <button type="button" class="quiz-entry__btn" data-quiz-open>See my persona ${ARR}</button>`
        : `<span class="quiz-entry__text"><strong>What’s your skin persona?</strong><span>${STEPS.length} questions. Get personalised recommendations and a routine score out of 100, along with ${fmtA(QUIZ.off)} off your first box.</span></span>
           <button type="button" class="quiz-entry__btn" data-quiz-open>Take the quiz ${ARR}</button>`);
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
  root.setAttribute('aria-label', 'Skin Persona quiz');
  root.setAttribute('data-lenis-prevent', '');
  root.innerHTML = `
    <div class="quiz__bar">
      <span class="label">Skin Persona</span>
      <span class="wordmark" aria-hidden="true">aura</span>
      <button type="button" class="quiz__close label" data-quiz-close>Close <span aria-hidden="true">✕</span></button>
    </div>
    <div class="quiz__grid">
      <figure class="quiz__media"><img data-quiz-pic src="${FACE.src}" alt="${FACE.alt}" loading="lazy"><video data-quiz-swirl src="img/swirl.mp4" poster="img/swirl-poster.jpg" muted playsinline preload="none" aria-label="The aura box spins in through a ring of water and lands among its ingredients."></video></figure>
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

  // Opening screen (Tommy, 2026-12-14, his copy): a reason to take the quiz before the first question
  let intro = false;
  const renderIntro = () => {
    body.innerHTML = `
      <div class="quiz__intro">
        <span class="label">Skin Persona quiz</span>
        <h2 class="display d-md">What’s your skin persona?</h2>
        <p class="quiz__sub">You might have a 10-step skincare routine. But how do your daily habits stack up?</p>
        <p class="quiz__sub">Meet your skin persona, get your routine score out of 100 and find out what’s missing.</p>
        <button type="button" class="btn btn--block quiz__next" data-quiz-start>Start the quiz ${ARR}</button>
        <p class="quiz__fine">${COUNT} questions, about two minutes. Based on your habits, not your skin.</p>
      </div>`;
  };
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
      <button type="button" class="btn btn--block quiz__next" data-quiz-next${sel.length ? '' : ' disabled'}>${last ? 'See my persona' : 'Continue'} ${ARR}</button>
      <p class="quiz__fine">${last ? 'Last one.' : step === 0 ? 'Takes about two minutes.' : `${STEPS.length - step - 1} more after this.`}</p>`;
  };

  // Email step (Tommy, 2026-12-13: "yes" to asking for an email before the code). Shown once, after the last
  // question and before the result. The address goes to the Brevo list through js/signup.js, the same as every
  // other email field on the site. If Brevo cannot be reached the visitor still gets their routine and code.
  // Marketing opt-in (Tommy, 2026-12-26): no tick box, as on the newsletter form. Submitting the address is the
  // opt-in, so the line under the button that says it joins the letter must stay. Replaces the box of 2026-12-13.
  // Result email (Tommy, 2026-12-13): once they submit, Brevo also emails them the routine and the code. The site's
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
        <h2 class="display d-md">Your skin persona is ready.</h2>
        <p class="quiz__sub">Join the Jing letter to see it, with your score, your routine and your code for ${fmtA(QUIZ.off)} off your first box.</p>
        <label for="quizEmail" class="sr-only">Email address</label>
        <input id="quizEmail" type="email" required placeholder="Email address" autocomplete="email" inputmode="email">
        <p class="quiz__msg label" role="status" hidden></p>
        <button type="submit" class="btn btn--block quiz__next">See my persona ${ARR}</button>
        <p class="quiz__fine">You’ll also get the Jing letter: launches, recipes and research notes, occasionally. Unsubscribe at any time. <a href="privacy.html">Privacy</a></p>
      </form>`;
  };

  // What the research says about each step and tool in the routine table (Tommy, 2026-12-14: "add the why it
  // matters and evidence to each step ... as an expandable"). Same terms as NOTES (claims register row 40,
  // condition 4): a named study or body, its size and its limits, a grade, and nothing about aura or any
  // botanical. Where no study was checked the note says so and the grade is "Various" or "Limited" with no
  // source. Checked against abstracts 2026-12-14; face tape has no source Jing could cite with confidence.
  const VARIOUS = { grade: 'Various', why: 'The evidence depends on what is in it, and we have not reviewed each product.' };
  const STEP_NOTE = {
    cleanser: { grade: 'Limited', level: 'limited', why: 'Controlled trials of cleansing in healthy skin are few. The American Academy of Dermatology advises washing the face morning and night, and after sweating.', src: 'American Academy of Dermatology, Face washing 101.' },
    exfoliant: { grade: 'Emerging', level: 'emerging', why: 'In a 22 week trial of 74 women with sun-damaged skin, creams with 8% glycolic acid or 8% lactic acid did better than a plain cream on overall sun damage. The authors called the benefit modest. A later study found glycolic acid can make skin more sensitive to UV light. Scrubs were not tested.', src: 'Stiller et al., Archives of Dermatology, 1996. Kaidbey et al., Photodermatology, Photoimmunology and Photomedicine, 2003.' },
    toner: VARIOUS, essence: VARIOUS, serum: VARIOUS, mask: VARIOUS,
    eye: { grade: 'Limited', level: 'limited', why: 'A 2024 review of eye cream ingredients found a lack of trials of eye creams themselves and of the skin around the eye.', src: 'Hamie et al., International Journal of Women’s Dermatology, 2024.' },
    moisturiser: { grade: 'Emerging', level: 'emerging', why: 'Moisturisers raise measured skin hydration in instrument studies. Trials in healthy skin are fewer than in dry skin.', src: 'StatPearls, Moisturizers.' },
    oil: { grade: 'Various', why: 'It depends on the oil. In a study of 19 adults, olive oil applied for four weeks weakened the skin barrier and caused mild redness. Sunflower seed oil preserved the barrier and improved hydration.', src: 'Danby et al., Pediatric Dermatology, 2013.' },
    sunscreen: { grade: 'Strong', level: 'strong', why: 'In a four and a half year Australian trial of 903 adults, the group asked to apply sunscreen every day showed 24% less skin ageing than the group who applied it when they chose.', src: 'Hughes et al., Annals of Internal Medicine, 2013.' },
    guasha: { grade: 'Limited', level: 'limited', why: 'A 2022 letter in a dermatology journal looked at gua sha, rollers and facial massage and found that few of their proposed benefits had been studied.', src: 'Hamp et al., Journal of Cosmetic Dermatology, 2022.' },
    roller: { grade: 'Limited', level: 'limited', why: 'A roller study of 14 people measured blood flow in the skin, not appearance. A 2022 letter found that few of the proposed benefits of rollers had been studied.', src: 'Miyaji et al., Complementary Therapies in Medicine, 2018. Hamp et al., Journal of Cosmetic Dermatology, 2022.' },
    tape: { grade: 'Limited', level: 'limited', why: 'We found few controlled trials of face tape, and none we could cite with confidence.' },
    redlight: { grade: 'Emerging', level: 'emerging', why: 'A randomised trial of 136 people found improved measured skin roughness and collagen density after 30 sessions of red light.', src: 'Wunsch and Matuschka, Photomedicine and Laser Surgery, 2014.' },
    microcurrent: { grade: 'Limited', level: 'limited', why: 'We found no controlled trial of a home microcurrent device in healthy adults. A 2024 review of home beauty devices found the research limited next to the number of devices on sale.', src: 'Bu et al., Clinical, Cosmetic and Investigational Dermatology, 2024.' },
    massage: { grade: 'Limited', level: 'limited', why: 'A 2022 letter in a dermatology journal looked at gua sha, rollers and facial massage and found that few of their proposed benefits had been studied.', src: 'Hamp et al., Journal of Cosmetic Dermatology, 2022.' },
  };
  const gradeHTML = (n) => `${n.grade}${DOTS[n.level] ? `<i class="quiz__tip-dots quiz__tip-dots--${n.level}" aria-hidden="true">${'<b></b>'.repeat(DOTS[n.level])}</i>` : ''}`;
  const stepRow = (t, tag, name, i) => { const n = STEP_NOTE[t]; return `<li>
          <button type="button" class="quiz__step" data-quiz-opp aria-expanded="false" aria-controls="quizStep${i}"><span class="quiz__name quiz__opp-text">${name}</span><span class="quiz__num">${tag}</span><span class="quiz__opp-plus" aria-hidden="true"></span></button>
          <div class="quiz__opp-more" id="quizStep${i}" hidden>
            <p><em>Why it matters</em>${n.why}</p>
            <p class="quiz__opp-grade"><em>Evidence</em>${gradeHTML(n)}</p>
            ${n.src ? `<p class="quiz__step-src">${n.src}</p>` : ''}
          </div>
        </li>`; };
  const renderResult = () => {
    const a = answers;
    const topical = a.when === 'none' ? [] : TOPICAL.filter((t) => (a.steps || []).includes(t));
    const n = topical.length;
    // Tommy, 2026-12-14: the heading is "Your skin routine" whatever the answers (it was "Evening, stirred into a
    // drink." and its kin), aura's row came out of the table, and "Your next step." heads the buy card below it.
    const title = 'Your skin routine';
    const tools = TOOLS.filter((t) => (a.tools || []).includes(t));
    const m = tools.length;
    const has = [n ? `${n} topical ${n === 1 ? 'step' : 'steps'}` : '', m ? `${m} ${m === 1 ? 'tool' : 'tools'}` : ''].filter(Boolean).join(' and ');
    // Tommy, 2026-12-13: the sentence about aura, the motto and the three notes came off the result; the buy card
    // follows the routine table
    const about = has ? `Your routine has ${has}.` : 'No routine yet.';
    const num = (i) => String(i).padStart(2, '0');
    const price = oneTimeTotal(1);
    const { parts, total } = scoreOf(a);
    const rank = rankOf(total);
    const need = rank.next ? rank.next.min - total : 0;
    const opps = oppsOf(a);
    const potential = Math.min(100, total + opps.reduce((n, g) => n + g.pts, 0));
    const persona = personaOf(a);
    body.innerHTML = `
      <div class="quiz__top">
        <span class="label">Your skin routine score</span>
        <button type="button" class="quiz__back label" data-quiz-edit>Edit answers</button>
      </div>
      <div class="quiz__hero" style="--hue:${CARD_HUE[persona.id]}">
        <div class="quiz__hero-text">
          <div class="quiz__who"><span class="label">Your skin persona</span><strong>${persona.name.replace('-', '\u2011')}</strong><span>${persona.line}</span></div>
          <h2 class="quiz__score" aria-label="${total} out of 100"><strong data-quiz-count>${total}</strong><span>/100</span></h2>
          <p class="quiz__level label">Level ${rank.level} of ${RANKS.length} · The ${rank.name}</p>
        </div>
        <div class="quiz__mascot" data-quiz-mascot data-level="${rank.level}">${koalaImg(persona.id)}</div>
      </div>
      <div class="quiz__after">
        <p class="quiz__summary">${summaryOf(parts, rank.next)}</p>
        <p class="quiz__away">${rank.next ? `<strong>${need} ${need === 1 ? 'point' : 'points'} away from ${rank.next.name}</strong>` : `<strong>The top level.</strong>${total === 100 ? ' Every point taken.' : ''}`}</p>
      </div>
      <div class="quiz__radar-wrap" data-quiz-radar>
        ${radarSVG(parts)}
        <div class="quiz__tip" data-quiz-tip role="status" hidden></div>
      </div>
      <p class="quiz__fine quiz__radar-hint">Hover over or tap a part for what the research says about it.</p>
      <div class="quiz__opps">
        <h3>Your biggest opportunities</h3>
        <div class="quiz__opps-hd label"><span>Habit</span><span>Potential gain</span></div>
        <ul>${opps.map((g, i) => { const n = g.why ? g : NOTES[g.part]; return `<li>
          <button type="button" class="quiz__opp" data-quiz-opp aria-expanded="false" aria-controls="quizOpp${i}"><span class="quiz__opp-text">${g.text}</span><span class="quiz__opp-pts">+${g.pts}</span><span class="quiz__opp-plus" aria-hidden="true"></span></button>
          <div class="quiz__opp-more" id="quizOpp${i}" hidden>
            <p><em>Why it matters</em>${n.why || n.text}</p>
            <p class="quiz__opp-grade"><em>Evidence</em>${n.grade}${DOTS[n.level] ? `<i class="quiz__tip-dots quiz__tip-dots--${n.level}" aria-hidden="true">${'<b></b>'.repeat(DOTS[n.level])}</i>` : ''}</p>
            <p><em>How to add it</em>${g.how}</p>
          </div>
        </li>`; }).join('')}
        <li>
          <button type="button" class="quiz__opp" data-quiz-opp aria-expanded="false" aria-controls="quizOppAura"><span class="quiz__opp-text">${AURA_OPP.text}</span><span class="quiz__opp-pts">Not scored</span><span class="quiz__opp-plus" aria-hidden="true"></span></button>
          <div class="quiz__opp-more" id="quizOppAura" hidden>
            <p><em>What it is</em>${AURA_OPP.what}</p>
            <p><em>How to add it</em>${AURA_OPP.how}</p>
          </div>
        </li></ul>
        ${opps.length ? `<p class="quiz__opps-total"><strong>Your potential score is ${potential}/100.</strong></p>` : ''}
      </div>
      <p class="quiz__fine quiz__fine--left">This scores the habits you told us about, not your skin. It is not a skin assessment or health advice, and the weights are Jing’s own. aura is not counted.</p>
      <div class="quiz__share">
        <img class="quiz__card" data-quiz-card alt="Your score as a picture for an Instagram story: ${total} out of 100, level ${rank.level}, ${rank.name}, with a drawing of a koala." width="1080" height="1920">
        <div class="quiz__share-text">
          <strong>Share it on your story.</strong>
          <span>Tag ${IG} on your story and we’ll repost it.</span>
          <button type="button" class="btn quiz__share-btn" data-quiz-share hidden>Share to Instagram</button>
          <span class="quiz__share-how" data-quiz-share-how hidden>In the share sheet, tap Instagram, then Story.</span>
          <button type="button" class="btn btn--outline quiz__share-btn" data-quiz-save>Download the picture</button>
        </div>
      </div>
      <div class="quiz__follow">
        <strong>Join the Jing skin community</strong>
        <div class="quiz__follow-links">
          <a class="btn btn--outline quiz__follow-btn" href="https://www.instagram.com/jingherbal/" target="_blank" rel="noopener" data-quiz-follow="instagram"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg><span>Instagram</span></a>
          <a class="btn btn--outline quiz__follow-btn" href="https://www.tiktok.com/@jingherbal" target="_blank" rel="noopener" data-quiz-follow="tiktok"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor"><path d="M16.6 3c.3 2.1 1.6 3.6 3.9 3.9v3a7.6 7.6 0 0 1-3.9-1.2v6.1a5.8 5.8 0 1 1-5.8-5.8c.3 0 .6 0 .9.1v3.1a2.8 2.8 0 1 0 1.9 2.6V3h3z"/></svg><span>TikTok</span></a>
        </div>
      </div>
      <h3 class="display d-md quiz__title">${title}</h3>
      <p class="quiz__sub">${about}</p>
      ${n + m ? `<ol class="quiz__routine">
        ${topical.map((t, i) => stepRow(t, `${num(i + 1)} · Topical`, NAME[t], i)).join('')}
        ${tools.map((t, i) => stepRow(t, `${num(n + i + 1)} · Tool`, TOOL[t], n + i)).join('')}
      </ol>
      <p class="quiz__fine quiz__fine--left">Tap a step for what the research says about it.</p>` : ''}
      <h3 class="display d-md quiz__title quiz__title--next">Your next step.</h3>
      <!-- Quick buy card (Tommy, 2026-12-13). Eyebrow and description are the buy box's own, claims register rows 5 and 35, verbatim -->
      <div class="quiz__buy">
        <div class="quiz__buy-head">
          <img src="img/pack-white.jpg" alt="The aura box." width="96" height="96" loading="lazy">
          <div class="quiz__buy-text">
            <div class="quiz__buy-title"><span class="wordmark">aura</span><span class="label">AU–01 · Botanical Daily Blend</span></div>
            <p>6 botanicals prized in Chinese tradition, with vitamin C, held to a modern scientific standard. Vitamin C contributes to normal collagen formation for the normal function of skin.</p>
          </div>
        </div>
      <div class="quiz__code">
        <span class="quiz__code-text"><strong>${fmtA(QUIZ.off)} off your first box</strong><span>${fmtA(PRICE.single)} less ${fmtA(QUIZ.off)}: ${fmtA(price)} for one box.</span></span>
        <button type="button" class="lp-code__chip" data-quiz-copy aria-label="Copy code ${QUIZ.code}"><span class="lp-code__val">${QUIZ.code}</span><span class="lp-code__copy">${COPY}<em>Copy</em></span></button>
      </div>
        <div class="quiz__buy-cta">
          <button type="button" class="btn quiz__next" data-quiz-use>Use my code · ${fmtA(price)} ${ARR}</button>
          <a class="btn btn--outline" href="index.html#formula" data-quiz-more>Learn more</a>
        </div>
      </div>
      ${mailedTo ? `<p class="quiz__fine quiz__sent">We’ve emailed your routine and code to ${esc(mailedTo)}.</p>` : ''}
      <p class="quiz__fine">One-time orders of one box, once per customer, during the pre-sale. It takes the place of ${PRESALE.code}; the two do not add up. Two boxes stay ${fmtA(presaleTotal(2))} with ${PRESALE.code}. Not for Every 30 days.</p>`;
    buildCard(total, rank, parts, persona, linerOf(a, persona));
    return total;
  };

  // The left-hand picture becomes the swirl film once the result shows (Tommy, 2026-12-13). As in the gallery it
  // plays once from the start and holds on its last frame; reduced motion gets the poster only. Hidden on phones
  // with the rest of that column.
  const swirl = (on) => {
    const v = root.querySelector('[data-quiz-swirl]');
    if (!v) return;
    if (on && v.offsetParent !== null && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      v.preload = 'auto'; v.currentTime = 0; v.play().catch(() => {});
    } else v.pause();
  };

  let atEmail = false;
  const show = (result, email) => {
    atEmail = !!email;
    root.classList.remove('is-zero', 'is-counting');
    let total = null;
    if (email) renderEmail(); else if (result) total = renderResult(); else if (intro) renderIntro(); else renderStep();
    root.classList.toggle('is-result', !!result);
    swirl(!!result);
    // The left-hand picture follows the question; the next one is fetched ahead so the change does not flash
    const pic = root.querySelector('[data-quiz-pic]');
    const want = email ? MIRROR : result ? BOX : intro ? FACE : picOf(STEPS[step].id);
    if (pic && !pic.src.endsWith(want.src)) { pic.src = want.src; pic.alt = want.alt; }
    if (!result && !email && pic && pic.offsetParent !== null) {
      const ahead = intro ? STEPS[0] : STEPS[step + 1];
      new Image().src = ahead ? picOf(ahead.id).src : MIRROR.src;
    }
    if (total !== null) celebrate(total);
    root.querySelector('.quiz__panel').scrollTop = 0;
    const field = email && body.querySelector('#quizEmail');
    (field || body).focus({ preventScroll: true });
  };

  const open = (btn) => {
    opener = btn || null;
    root.hidden = false;
    document.documentElement.classList.add('quiz-open');
    const result = quizEarned() && complete();
    intro = !result;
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
    if (first) track('quiz_complete', { quiz: 'routine', when: answers.when, steps: (answers.steps || []).join(','), take: (answers.take || []).join(','), tools: (answers.tools || []).join(','), habit: answers.habit, water: answers.water, move: answers.move, sleep: answers.sleep, sun: answers.sun, score: scoreOf(answers).total, rank: rankOf(scoreOf(answers).total).name, personality: personaOf(answers).id });
    renderEntries();
    document.dispatchEvent(new CustomEvent('aura:quiz'));
    show(true);
  };

  // Use my code: choose one box, one-time, and go to the buy button
  const more = (e) => {
    track('quiz_learn_more', { quiz: 'routine' });
    const target = document.querySelector('#formula');
    if (!target) return; // no such section here (/quiz, /aura): the link goes to the home page's
    e.preventDefault();
    close();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const use = () => {
    const form = document.querySelector('#buy, #lpOffer');
    if (form) {
      const one = form.querySelector('input[name="plan"][value="single"], input[name="freq"][value="single"]');
      const tier = form.querySelector('input[name="tier"][value="1"]');
      [one, tier].forEach((i) => { if (i && !i.checked) { i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); } });
    }
    track('quiz_use_code', { quiz: 'routine' });
    if (!form) { location.href = 'index.html#buy'; return; } // on /quiz there is no buy box: the code is kept, the home page picks it up
    close();
    const target = (form && form.querySelector('[data-code-box]')) || form;
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Research notes on the radar chart (NOTES). One box, moved to whichever part is hovered, focused or tapped. It
  // holds no links, so it never needs the pointer inside it; a tap elsewhere, Escape or leaving the part closes it.
  let tipFor = null;
  const hideTip = () => {
    const tip = body.querySelector('[data-quiz-tip]');
    if (tip) tip.hidden = true;
    body.querySelectorAll('[data-quiz-part][aria-expanded="true"]').forEach((g) => g.setAttribute('aria-expanded', 'false'));
    body.querySelectorAll('[data-quiz-dot].is-on').forEach((c) => c.classList.remove('is-on'));
    tipFor = null;
  };
  const showTip = (g) => {
    const wrap = g.closest('[data-quiz-radar]'), tip = wrap && wrap.querySelector('[data-quiz-tip]');
    const id = g.dataset.quizPart, note = NOTES[id], part = PARTS.find((p) => p.id === id);
    if (!tip || !note || !part) return;
    if (tipFor !== id) track('quiz_note', { quiz: 'routine', part: id });
    hideTip();
    tipFor = id;
    wrap.querySelectorAll('[data-quiz-dot]').forEach((c) => c.classList.toggle('is-on', c.dataset.quizDot === id));
    g.setAttribute('aria-expanded', 'true');
    tip.innerHTML = `<span class="quiz__tip-icon"><svg viewBox="0 0 24 24" aria-hidden="true">${PART_ICON[id] || ''}</svg></span><strong>${part.name}</strong><span class="quiz__tip-grade"><em>Evidence</em> ${note.grade}${DOTS[note.level] ? `<i class="quiz__tip-dots quiz__tip-dots--${note.level}" aria-hidden="true">${'<b></b>'.repeat(DOTS[note.level])}</i>` : ''}</span><p>${note.text}</p>${note.rec ? `<p class="quiz__tip-rec"><em>General recommendation</em> ${note.rec}</p>` : ''}<span class="quiz__tip-src">${note.src}</span>`;
    tip.hidden = false;
    // Under a label in the top half of the chart, over one in the bottom half; kept inside the chart's width
    const w = wrap.getBoundingClientRect(), r = g.getBoundingClientRect();
    const left = Math.max(0, Math.min(w.width - tip.offsetWidth, r.left - w.left + r.width / 2 - tip.offsetWidth / 2));
    const below = r.top + r.height / 2 < w.top + w.height / 2;
    tip.style.left = `${left}px`;
    tip.style.top = below ? `${r.bottom - w.top + 6}px` : `${r.top - w.top - tip.offsetHeight - 6}px`;
  };
  const partOf = (e) => (e.target.closest ? e.target.closest('[data-quiz-part]') : null);
  root.addEventListener('pointerover', (e) => { const g = partOf(e); if (g && e.pointerType === 'mouse' && tipFor !== g.dataset.quizPart) showTip(g); });
  root.addEventListener('pointerout', (e) => { const g = partOf(e); if (g && e.pointerType === 'mouse' && !g.contains(e.relatedTarget) && document.activeElement !== g) hideTip(); });
  root.addEventListener('focusin', (e) => { const g = partOf(e); if (g && g.matches(':focus-visible')) showTip(g); });
  root.addEventListener('focusout', (e) => { if (partOf(e)) hideTip(); });
  root.addEventListener('click', (e) => {
    const g = partOf(e);
    if (!g) { if (tipFor) hideTip(); return; }
    if (tipFor === g.dataset.quizPart && e.detail && !g.matches(':hover')) return hideTip(); // a second tap closes it
    showTip(g);
  });
  root.addEventListener('keydown', (e) => {
    const g = partOf(e);
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); showTip(g); } // focus may already have opened it; Escape closes
  });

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
    if (e.target.closest('[data-quiz-more]')) return more(e); // a link, not a button
    const t = e.target.closest('button');
    if (!t) return;
    if (t.matches('[data-quiz-close]')) return close();
    if (t.matches('[data-quiz-back]')) {
      if (atEmail) return show(false); // back to the last question
      step = Math.max(0, step - 1);
      if (STEPS[step].id === 'steps' && answers.when === 'none') step = 0; // that question was skipped
      return show(false);
    }
    if (t.matches('[data-quiz-edit]')) { step = 0; intro = false; return show(false); }
    if (t.matches('[data-quiz-start]')) { intro = false; step = 0; return show(false); }
    if (t.matches('[data-quiz-opp]')) {
      const more = document.getElementById(t.getAttribute('aria-controls')), was = t.getAttribute('aria-expanded') === 'true';
      t.setAttribute('aria-expanded', String(!was)); if (more) more.hidden = was;
      if (!was) track('quiz_opportunity', { quiz: 'routine', item: t.querySelector('.quiz__opp-text').textContent });
      return;
    }
    if (t.matches('[data-quiz-use]')) return use();
    if (t.matches('[data-quiz-save]')) return saveCard();
    if (t.matches('[data-quiz-share]')) return shareCard();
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
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) { say('That email doesn’t look right.'); email.focus(); return; }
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
    if (e.key === 'Escape') { e.stopPropagation(); if (tipFor) hideTip(); else close(); }
    if (e.key === 'Tab') {
      // Keep focus inside the quiz while it is open
      const f = [...root.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href], [data-quiz-part]')].filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], lastEl = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === body)) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
    }
  }, true);

  // A link can open the quiz directly: jingherbal.com/quiz (quiz.html, its own page), /aura?quiz=1 or #quiz
  if (/\/quiz(\.html)?\/?$/.test(location.pathname) || new URLSearchParams(location.search).get('quiz') === '1' || location.hash === '#quiz') open();
})();
