/* aura — routine quiz: "How would aura fit into your current skin routine?" Tommy, 2026-12-13.
   Home shop section (index.html) and the ad page (aura.html). A card in the buy box ([data-quiz-entry])
   opens a full-screen quiz: nine questions, an email step, then a score out of 100 for the habits they reported
   (PARTS below; it scores habits, not skin, and aura earns no points) that counts up, with a rank (RANKS), a bunny
   for each rank (bunnySVG) and a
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
    { id: 'drink', title: 'What do you drink most days?', sub: 'One stick stirs into at least 250 mL of it.', options: [
      { v: 'water', label: 'Water', icon: icon('<path d="M6 3h12l-1.5 18h-9Z"/><path d="M6.6 10h10.8"/>') },
      { v: 'hot', label: 'Coffee or tea', icon: icon('<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3v3M12 3v3"/>') },
      { v: 'smoothie', label: 'Smoothie or juice', icon: icon('<path d="M6 8h12l-1.5 13h-9Z"/><path d="M5 8h14M14 8l2-6"/>') },
      { v: 'milk', label: 'Milk or a milk alternative', icon: icon('<path d="M8 3h8v3l2 4v10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V10l2-4Z"/><path d="M6 13h12"/>') },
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
  const DRINK = { water: 'water', hot: 'coffee or tea', smoothie: 'smoothie or juice', milk: 'milk' };
  const HABIT = {
    easy: 'Tie it to that drink and the habit is already there.',
    most: 'Take it at the same time each day, so it becomes a habit rather than a decision.',
    stop: 'Keep the box in sight, where you make the drink. Take it at the same time each day, so it becomes a habit rather than a decision.',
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
  // The way to the next rank (Tommy, 2026-12-13): the single changes that add points, biggest first, until they
  // cover the gap. Each line states the scoring and nothing else: no reason, no effect (claims register row 40,
  // condition 4). Tools are left out: row 40 marks them as the weakest part, so the quiz does not point at them.
  const gainsOf = (a, need) => {
    const label = (id, v) => STEPS.find((q) => q.id === id).options.find((o) => o.v === v).label;
    const part = (id) => PARTS.find((q) => q.id === id).name;
    const g = [];
    Object.keys(LADDER).forEach((id) => {
      const i = LADDER[id].indexOf(a[id]), next = LADDER[id][i + 1];
      if (i >= 0 && next) g.push({ pts: PTS[id][next] - PTS[id][a[id]], text: `${part(id)}: ${label(id, next).toLowerCase()}` });
    });
    if (a.when === 'none') g.push({ pts: PTS.when.am, text: 'A routine, morning or evening' });
    else {
      if (a.when !== 'both') g.push({ pts: PTS.when.both - PTS.when[a.when], text: 'A routine both morning and evening' });
      const s = topicalOf(a);
      Object.keys(CORE).forEach((t) => { if (!s.includes(t)) g.push({ pts: CORE[t], text: `${NAME[t]} in your routine` }); });
      if (s.filter((t) => !CORE[t]).length < OTHER_MAX) g.push({ pts: 1, text: 'One more topical step' });
    }
    g.sort((x, y) => y.pts - x.pts);
    const out = [];
    let sum = 0;
    for (const x of g) { if (sum >= need || out.length === 5) break; out.push(x); sum += x.pts; }
    return out;
  };
  const scoreOf = (a) => {
    const parts = PARTS.map((p) => ({ ...p, got: p.get(a) }));
    return { parts, total: parts.reduce((n, p) => n + p.got, 0) };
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
      const y0 = anchor !== 'middle' ? ly - h / 2 + 13 : p.ay < 0 ? ly - h + 12 : ly + 14;
      return lines.map((t, i) => `<text x="${f(lx)}" y="${f(y0 + i * 17)}" text-anchor="${anchor}" class="${i === lines.length - 1 ? 'quiz__radar-pts' : 'quiz__radar-name'}">${t}</text>`).join('');
    }).join('');
    return `<svg class="quiz__radar" viewBox="0 0 400 316" aria-hidden="true">
      ${[1, 2 / 3, 1 / 3].map((k) => `<polygon points="${ring(k)}" class="quiz__radar-ring"/>`).join('')}
      ${sp.map((p) => `<line x1="${cx}" y1="${cy}" x2="${f(cx + p.ax * R)}" y2="${f(cy + p.ay * R)}" class="quiz__radar-ring"/>`).join('')}
      <g class="quiz__radar-shape"><polygon points="${sp.map((p) => `${f(p.x)},${f(p.y)}`).join(' ')}"/>${sp.map((p) => `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="3.5"/>`).join('')}</g>
      ${labels}
    </svg>`;
  };

  // Rank (Tommy, 2026-12-13): a name for the band the score falls in, each with its own bunny (bunnySVG below). Bottom and top names are Tommy's; the three between are Jing's. Like the score, it names the routine
  // (how much of it there is, how settled), never the skin. Band names and edges are Jing's own.
  const RANKS = [
    { min: 90, name: 'Grand master' },
    { min: 75, name: 'Master' },
    { min: 55, name: 'Practitioner' },
    { min: 35, name: 'Apprentice' },
    { min: 0, name: 'Skin care beginner' },
  ];
  const rankOf = (total) => {
    const i = RANKS.findIndex((r) => total >= r.min);
    return { ...RANKS[i], level: RANKS.length - i, next: RANKS[i - 1] || null };
  };

  // The bunny (Tommy, 2026-12-13; it was a dog for an hour): one drawing, five states, one per rank. 1 studying
  // (glasses, an open book), 2 a training headband, 3 a white jacket and belt, 4 a master's robe, 5 cross-legged
  // in robes, eyes closed, with a halo. Every colour is an attribute, not a class, so the same markup can be
  // drawn into the story picture and the email's pictures; the movement is CSS (.bun--N in css/site.css) and is
  // page-only. It is a mascot for the rank. It says nothing about skin and nothing about aura.
  const BUN = { fur: '#EBD3BF', light: '#faf6ee', pink: '#E59A86', ink: '#1a1a14', clay: '#A3512F', dark: '#7A3B28', gold: '#C99A3B' };
  const bunnySVG = (level) => {
    const b = BUN;
    const eyes = level === 5
      ? `<path d="M77 87q7 6 14 0M109 87q7 6 14 0" fill="none" stroke="${b.ink}" stroke-width="3" stroke-linecap="round"/>`
      : `<circle cx="84" cy="${level === 1 ? 89 : 86}" r="5" fill="${b.ink}"/><circle cx="116" cy="${level === 1 ? 89 : 86}" r="5" fill="${b.ink}"/><circle cx="85.5" cy="${level === 1 ? 87.5 : 84.5}" r="1.6" fill="#fff"/><circle cx="117.5" cy="${level === 1 ? 87.5 : 84.5}" r="1.6" fill="#fff"/>`;
    const glasses = level === 1 ? `<g fill="none" stroke="${b.ink}" stroke-width="2.2"><circle cx="84" cy="88" r="10.5"/><circle cx="116" cy="88" r="10.5"/><path d="M94.5 88h11"/></g>` : '';
    const band = level === 2 ? `<path d="M61 76q39-15 78 0l-1 9q-38-14-76 0z" fill="${b.clay}"/><path d="M137 78l15-5-3 9 10 4-21 1z" fill="${b.clay}"/>` : '';
    const robe = level === 3 ? b.light : level === 4 ? b.clay : b.dark;
    const trim = level === 3 ? b.clay : level === 4 ? b.light : b.gold;
    const sitting = `
        <circle cx="138" cy="172" r="9" fill="${b.light}"/>
        <ellipse cx="100" cy="153" rx="36" ry="36" fill="${level >= 3 ? robe : b.fur}"${level === 3 ? ` stroke="${b.fur}" stroke-width="2"` : ''}/>
        ${level < 3 ? `<ellipse cx="100" cy="160" rx="20" ry="22" fill="${b.light}"/>` : `<path d="M84 121L100 152L116 121" fill="none" stroke="${trim}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M65 158q35 11 70 0v10q-35 11-70 0z" fill="${level === 3 ? b.clay : b.dark}"/>`}
        <ellipse cx="78" cy="187" rx="15" ry="8" fill="${b.fur}"/><ellipse cx="122" cy="187" rx="15" ry="8" fill="${b.fur}"/>
        ${level === 1 ? `<path d="M64 150l36 9 36-9v27l-36 9-36-9z" fill="${b.clay}"/><path d="M69 154l31 8v20l-31-8zM131 154l-31 8v20l31-8z" fill="${b.light}"/><path d="M76 162l18 4.5M76 169l18 4.5M124 162l-18 4.5M124 169l-18 4.5" stroke="${b.fur}" stroke-width="2" stroke-linecap="round"/><circle cx="63" cy="166" r="8" fill="${b.fur}"/><circle cx="137" cy="166" r="8" fill="${b.fur}"/>`
          : `<ellipse cx="70" cy="150" rx="8" ry="13" transform="rotate(14 70 150)" fill="${level >= 3 ? robe : b.fur}"/><ellipse cx="130" cy="150" rx="8" ry="13" transform="rotate(-14 130 150)" fill="${level >= 3 ? robe : b.fur}"/>`}`;
    const lotus = `
        <ellipse cx="100" cy="181" rx="54" ry="14" fill="${robe}"/>
        <ellipse cx="100" cy="152" rx="35" ry="34" fill="${robe}"/>
        <path d="M84 121L100 152L116 121" fill="none" stroke="${trim}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M66 160q34 10 68 0v9q-34 10-68 0z" fill="${trim}"/>
        <path d="M52 183q48 12 96 0" fill="none" stroke="${trim}" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="55" cy="176" rx="10" ry="7" fill="${b.fur}"/><ellipse cx="145" cy="176" rx="10" ry="7" fill="${b.fur}"/>
        <circle cx="68" cy="164" r="7.5" fill="${b.fur}"/><circle cx="132" cy="164" r="7.5" fill="${b.fur}"/>`;
    const star = (x, y, r) => `<path class="bun__spark" d="M${x} ${y - r}q1 ${r - 1} ${r} ${r}q-${r - 1} 1-${r} ${r}q-1-${r - 1}-${r}-${r}q${r - 1}-1 ${r}-${r}z" fill="${b.gold}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" class="bun bun--${level}" aria-hidden="true">
      <ellipse class="bun__shadow" cx="100" cy="195" rx="${level === 5 ? 46 : 54}" ry="4.5" fill="${b.ink}" opacity=".08"/>
      <g class="bun__all">
        ${level === 5 ? `<g class="bun__halo"><circle cx="100" cy="84" r="62" fill="${b.gold}" opacity=".16"/><circle cx="100" cy="84" r="62" fill="none" stroke="${b.gold}" stroke-width="2" opacity=".55"/></g>` : ''}
        ${level === 5 ? lotus : sitting}
        <g class="bun__head">
          <g class="bun__ears">
            <ellipse cx="82" cy="40" rx="11" ry="33" transform="rotate(-8 82 40)" fill="${b.fur}"/><ellipse cx="82" cy="42" rx="5" ry="23" transform="rotate(-8 82 42)" fill="${b.pink}"/>
            <ellipse cx="118" cy="40" rx="11" ry="33" transform="rotate(8 118 40)" fill="${b.fur}"/><ellipse cx="118" cy="42" rx="5" ry="23" transform="rotate(8 118 42)" fill="${b.pink}"/>
          </g>
          <ellipse cx="100" cy="88" rx="40" ry="34" fill="${b.fur}"/>
          ${band}
          <circle cx="73" cy="100" r="6.5" fill="${b.pink}" opacity=".55"/><circle cx="127" cy="100" r="6.5" fill="${b.pink}" opacity=".55"/>
          ${eyes}${glasses}
          <path d="M96 96h8l-4 4.5z" fill="${b.dark}"/>
          <path d="M100 100v3M94 105q3 3 6-2q3 5 6 2" fill="none" stroke="${b.ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </g>
      ${level === 5 ? star(34, 60, 7) + star(170, 44, 5) + star(164, 128, 6) : ''}
    </svg>`;
  };

  // ---------------------------------------------------------------------------
  // Story image (Tommy, 2026-12-13): the score as a 1080 x 1920 picture for an Instagram story, drawn on a
  // canvas so it can be saved or handed to the phone's share sheet. It carries the rank's bunny, the score, the rank,
  // the six parts as a radar chart and the disclaimer in full (claims register row 40, condition 3: it shows wherever the number shows). Nothing about aura's effect, no botanical. The top 270 px and the
  // bottom 340 px are left clear, where the story's own controls sit.
  // ---------------------------------------------------------------------------
  const IG = '@jingherbal';
  const CARD = { w: 1080, h: 1920, clay: '#A3512F', cream: '#faf9f5', track: '#e6e2d7', ink: '#1a1a14', soft: '#4a4a3a' };
  const drawCard = async (total, rank, parts) => {
    const fonts = ['700 100px Rubik', '400 100px "DM Serif Display"', '400 30px "DM Mono"', '400 30px "Instrument Sans"'];
    try { await Promise.race([Promise.all(fonts.map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]); } catch { /* drawn in the fallback faces */ }
    const c = document.createElement('canvas');
    c.width = CARD.w; c.height = CARD.h;
    const x = c.getContext('2d');
    const text = (t, px, y, font, fill, align = 'center', spacing = '0px') => {
      x.font = font; x.fillStyle = fill; x.textAlign = align;
      if ('letterSpacing' in x) x.letterSpacing = spacing;
      x.fillText(t, px, y);
    };
    const mid = CARD.w / 2;
    x.fillStyle = CARD.cream; x.fillRect(0, 0, CARD.w, CARD.h);
    text('aura', mid, 332, '700 84px Rubik, system-ui, sans-serif', CARD.clay, 'center', '-3px');
    text('MY SKIN ROUTINE SCORE', mid, 390, '400 27px "DM Mono", monospace', CARD.soft, 'center', '5px');
    try {
      const pic = new Image();
      pic.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(bunnySVG(rank.level));
      await pic.decode();
      x.drawImage(pic, mid - 165, 398, 330, 330);
    } catch { /* the picture goes without the bunny */ }
    text(String(total), mid, 918, '400 226px "DM Serif Display", Georgia, serif', CARD.clay, 'center', '-5px');
    text('OUT OF 100', mid, 968, '400 26px "DM Mono", monospace', CARD.soft, 'center', '5px');
    text(`RANK ${rank.level} OF ${RANKS.length}`, mid, 1030, '400 25px "DM Mono", monospace', CARD.soft, 'center', '5px');
    text(rank.name, mid, 1102, '400 72px "DM Serif Display", Georgia, serif', CARD.ink);
    // The parts as a radar chart, the numbers beside each spoke
    const cy = 1348, R = 112, sp = spokes(parts, mid, cy, R);
    const poly = (pts) => { x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); };
    x.lineWidth = 2; x.strokeStyle = CARD.track;
    [1, 2 / 3, 1 / 3].forEach((k) => { poly(sp.map((p) => [mid + p.ax * R * k, cy + p.ay * R * k])); x.stroke(); });
    sp.forEach((p) => { x.beginPath(); x.moveTo(mid, cy); x.lineTo(mid + p.ax * R, cy + p.ay * R); x.stroke(); });
    poly(sp.map((p) => [p.x, p.y]));
    x.fillStyle = 'rgba(163, 81, 47, .28)'; x.fill();
    x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = CARD.clay; x.stroke();
    x.fillStyle = CARD.clay; sp.forEach((p) => { x.beginPath(); x.arc(p.x, p.y, 6, 0, Math.PI * 2); x.fill(); });
    sp.forEach((p) => {
      const align = p.ax > .3 ? 'left' : p.ax < -.3 ? 'right' : 'center';
      const lx = mid + p.ax * (R + 20), ly = cy + p.ay * (R + 20);
      const y0 = align !== 'center' ? ly - 6 : p.ay < 0 ? ly - 36 : ly + 28;
      text(p.name, lx, y0, '400 25px "Instrument Sans", system-ui, sans-serif', CARD.ink, align);
      text(`${p.got} / ${p.max}`, lx, y0 + 30, '400 22px "DM Mono", monospace', CARD.soft, align, '1px');
    });
    // The invitation (Tommy, 2026-12-13): what a viewer of the story should do. #quiz opens the quiz on the home page.
    text('What’s your rank?', mid, 1622, '400 50px "DM Serif Display", Georgia, serif', CARD.clay);
    text('JINGHERBAL.COM/#QUIZ', mid, 1668, '400 26px "DM Mono", monospace', CARD.ink, 'center', '4px');
    // The disclaimer, verbatim (claims register row 40)
    ['This scores the habits you told us about, not your skin.', 'It is not a skin assessment or health advice,', 'and the weights are Jing’s own. aura is not counted.'].forEach((line, i) =>
      text(line, mid, 1722 + i * 27, '400 20px "Instrument Sans", system-ui, sans-serif', CARD.soft));
    return c;
  };
  let card = null; // { file, url } for the score on screen
  const buildCard = async (total, rank, parts) => {
    if (card) URL.revokeObjectURL(card.url);
    card = null;
    try {
      const canvas = await drawCard(total, rank, parts);
      const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
      if (!blob) return;
      card = { file: new File([blob], `aura-routine-score-${total}.png`, { type: 'image/png' }), url: URL.createObjectURL(blob) };
      const img = body.querySelector('[data-quiz-card]');
      if (img) { img.src = card.url; img.closest('.quiz__share').classList.add('is-ready'); }
      // The share sheet is offered only where the browser can pass it a picture (phones, mostly)
      const share = body.querySelector('[data-quiz-share]');
      if (share && navigator.canShare && navigator.canShare({ files: [card.file] })) share.hidden = false;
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
  const celebrate = (total) => {
    const num = body.querySelector('[data-quiz-count]');
    if (!num) return;
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) return;
    root.classList.add('is-zero', 'is-counting');
    num.textContent = '0';
    const mascot = body.querySelector('[data-quiz-mascot]');
    const setMascot = (n) => { // the bunny changes as the count passes each rank
      const level = rankOf(n).level;
      if (!mascot || +mascot.dataset.level === level) return;
      mascot.dataset.level = level; mascot.innerHTML = bunnySVG(level);
      mascot.classList.remove('is-pop'); void mascot.offsetWidth; mascot.classList.add('is-pop');
    };
    setMascot(0);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('is-zero'))); // the radar chart starts opening
    const t0 = performance.now(), dur = 900 + total * 9;
    const tick = (now) => {
      if (!num.isConnected) { root.classList.remove('is-zero', 'is-counting'); return; } // they left the result
      const k = Math.min(1, (now - t0) / dur);
      const n = Math.round(total * (1 - Math.pow(1 - k, 3)));
      num.textContent = String(n);
      setMascot(n);
      if (k < 1) return requestAnimationFrame(tick);
      root.classList.remove('is-counting');
      confetti();
    };
    requestAnimationFrame(tick);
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
           <button type="button" class="quiz-entry__btn" data-quiz-open>See my score ${ARR}</button>`
        : `<span class="quiz-entry__text"><strong>What does your skin routine score out of 100?</strong><span>${COUNT} questions and your email, about two minutes. ${fmtA(QUIZ.off)} off your first box at the end.</span></span>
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
      <button type="button" class="btn btn--block quiz__next" data-quiz-next${sel.length ? '' : ' disabled'}>${last ? 'See my score' : 'Continue'} ${ARR}</button>
      <p class="quiz__fine">${last ? 'Last one.' : step === 0 ? 'Takes about two minutes.' : `${STEPS.length - step - 1} more after this.`}</p>`;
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
        <h2 class="display d-md">Your score is ready.</h2>
        <p class="quiz__sub">Join the Jing letter to see it, with your routine and your code for ${fmtA(QUIZ.off)} off your first box.</p>
        <label for="quizEmail" class="sr-only">Email address</label>
        <input id="quizEmail" type="email" required placeholder="Email address" autocomplete="email" inputmode="email">
        <label class="quiz__consent">
          <input id="quizConsent" type="checkbox" required>
          <span class="quiz__tick" aria-hidden="true"></span>
          <span>Yes, send me the Jing letter by email: launches, recipes and research notes, occasionally.</span>
        </label>
        <p class="quiz__msg label" role="status" hidden></p>
        <button type="submit" class="btn btn--block quiz__next">See my score ${ARR}</button>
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
    const { parts, total } = scoreOf(a);
    const rank = rankOf(total);
    const need = rank.next ? rank.next.min - total : 0;
    const gains = rank.next ? gainsOf(a, need) : [];
    body.innerHTML = `
      <div class="quiz__top">
        <span class="label">Your skin routine score</span>
        <button type="button" class="quiz__back label" data-quiz-edit>Edit answers</button>
      </div>
      <div class="quiz__hero">
        <h2 class="quiz__score" aria-label="${total} out of 100"><strong data-quiz-count>${total}</strong><span>/ 100</span></h2>
        <div class="quiz__mascot" data-quiz-mascot data-level="${rank.level}">${bunnySVG(rank.level)}</div>
      </div>
      <p class="quiz__rank"><span class="label">Rank ${rank.level} of ${RANKS.length}</span><strong>${rank.name}</strong><span class="quiz__rank-next">${rank.next ? `${rank.next.name} starts at ${rank.next.min}.` : 'The top rank.'}</span></p>
      ${radarSVG(parts)}
      <ul class="sr-only">${parts.map((p) => `<li>${p.name}: ${p.got} out of ${p.max}</li>`).join('')}</ul>
      ${rank.next ? `<div class="quiz__path">
        <p class="quiz__path-head"><strong>${need} ${need === 1 ? 'point' : 'points'} to ${rank.next.name}.</strong> ${gains.reduce((n, g) => n + g.pts, 0) >= need ? 'Where they are:' : 'The biggest steps towards it:'}</p>
        <ul>${gains.map((g) => `<li><span class="quiz__path-pts">+${g.pts}</span><span>${g.text}</span></li>`).join('')}</ul>
      </div>` : `<p class="quiz__gap">${total === 100 ? 'Every point taken.' : `The top rank, with ${100 - total} ${100 - total === 1 ? 'point' : 'points'} still to take.`}</p>`}
      <p class="quiz__fine quiz__fine--left">This scores the habits you told us about, not your skin. It is not a skin assessment or health advice, and the weights are Jing’s own. aura is not counted.</p>
      <div class="quiz__share">
        <img class="quiz__card" data-quiz-card alt="Your score as a picture for an Instagram story: ${total} out of 100, rank ${rank.name}, with a drawing of a bunny." width="1080" height="1920">
        <div class="quiz__share-text">
          <strong>Put it on your story.</strong>
          <span>Save the picture, add it to your Instagram story and tag ${IG}.</span>
          <button type="button" class="btn quiz__share-btn" data-quiz-share hidden>Share my score ${ARR}</button>
          <button type="button" class="btn btn--outline quiz__share-btn" data-quiz-save>Download the picture</button>
        </div>
      </div>
      <h3 class="display d-md quiz__title">${title}</h3>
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
    buildCard(total, rank, parts);
    return total;
  };

  let atEmail = false;
  const show = (result, email) => {
    atEmail = !!email;
    root.classList.remove('is-zero', 'is-counting');
    let total = null;
    if (email) renderEmail(); else if (result) total = renderResult(); else renderStep();
    root.classList.toggle('is-result', !!result);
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
    if (first) track('quiz_complete', { quiz: 'routine', when: answers.when, steps: (answers.steps || []).join(','), drink: answers.drink, tools: (answers.tools || []).join(','), habit: answers.habit, water: answers.water, move: answers.move, sleep: answers.sleep, sun: answers.sun, score: scoreOf(answers).total, rank: rankOf(scoreOf(answers).total).name });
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
