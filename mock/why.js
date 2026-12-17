/* Vinod — "why buy" storytelling (mockup).
 * Home: a brand section ("Why 80 Lakh+ families cook with Vinod"), mounted into #kh-brand-slot by home.js.
 * Collection pages: a "Why buy Vinod <category>" block right under the collection banner: 3 reasons for the category,
 * a short "how to choose" (sizes by servings from Vinod's own menu, or materials), and a link to the brand story.
 * Brand facts come from Vinod's About Us page and site trust strip; category copy is draft for Vinod to confirm. */
(function () {
  'use strict';
  var RED = '183,28,28';
  var css = [
    '.kwy{font-family:var(--font-body-family,Lato),sans-serif;color:#1a1a1a}',
    '.kwy *{box-sizing:border-box}',
    /* home brand section */
    '.kwb{display:grid;grid-template-columns:1.05fr 1fr;gap:40px;align-items:center}',
    '.kwb-eb{font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:rgb(' + RED + ')}',
    '.kwb h2{margin:8px 0 12px;font-size:34px;line-height:1.15;font-weight:800;text-transform:uppercase;color:#1a1a1a}',
    '.kwb-lead{margin:0 0 18px;font-size:16px;line-height:1.6;color:#4a403b}',
    '.kwb-q{margin:0 0 22px;padding:14px 18px;border-left:3px solid rgb(' + RED + ');background:rgba(' + RED + ',.05);border-radius:0 12px 12px 0;font-size:14.5px;line-height:1.55;color:#3a302b}',
    '.kwb-q small{display:block;margin-top:6px;font-size:12px;color:#7a6e68}',
    '.kwb-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:22px}',
    '.kwb-stats div{background:#fff;border:1px solid #efdfdb;border-radius:14px;padding:14px 10px;text-align:center}',
    '.kwb-stats b{display:block;font-size:26px;line-height:1;font-weight:800;color:rgb(' + RED + ')}',
    '.kwb-stats span{display:block;margin-top:6px;font-size:12px;line-height:1.3;color:#5b504a}',
    '.kwb-cta{display:flex;gap:10px;flex-wrap:wrap}',
    '.kwb-cta a{display:inline-flex;align-items:center;justify-content:center;height:48px;padding:0 24px;border-radius:999px;font-weight:700;font-size:14.5px;text-decoration:none}',
    '.kwb-cta .p{background:rgb(' + RED + ');color:#fff}.kwb-cta .s{border:1.5px solid rgb(' + RED + ');color:rgb(' + RED + ');background:#fff}',
    '.kwb-trk{display:grid;grid-template-columns:1fr 1fr;gap:14px}',
    '.kwb-dup{display:none!important}',
    '@keyframes kwbm{from{transform:translateX(0)}to{transform:translateX(-50%)}}',
    '.kwb-trk>div{background:#fff;border:1px solid #efdfdb;border-radius:16px;padding:18px}',
    '.kwb-trk i{display:flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:50%;background:rgba(' + RED + ',.08);color:rgb(' + RED + ');margin-bottom:10px}',
    '.kwb-trk svg{width:22px;height:22px}',
    '.kwb-trk b{display:block;font-size:15.5px;margin-bottom:4px}',
    '.kwb-trk p{margin:0;font-size:13.5px;line-height:1.5;color:#5b504a}',
    /* collection block */
    '.kwc{max-width:1240px;margin:22px auto 6px;padding:0 20px}',
    '.kwc-box{border:1px solid #efdfdb;border-radius:18px;background:linear-gradient(180deg,rgba(' + RED + ',.04),#fff 70%);padding:22px 24px}',
    '.kwc-top{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:14px}',
    '.kwc h2{margin:0;font-size:22px;line-height:1.2;font-weight:800;color:#1a1a1a}',
    '.kwc h2 em{font-style:normal;color:rgb(' + RED + ')}',
    '.kwc-top a{flex:0 0 auto;font-size:13.5px;font-weight:700;color:rgb(' + RED + ');text-decoration:underline;text-underline-offset:3px}',
    '.kwc-r{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}',
    '.kwc-r div{display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid #f1e4e1;border-radius:14px;padding:14px}',
    '.kwc-r i{flex:0 0 36px;width:36px;height:36px;border-radius:50%;background:rgba(' + RED + ',.08);color:rgb(' + RED + ');display:flex;align-items:center;justify-content:center}',
    '.kwc-r svg{width:19px;height:19px}',
    '.kwc-r b{display:block;font-size:14.5px;margin-bottom:3px}',
    '.kwc-r p{margin:0;font-size:13px;line-height:1.45;color:#5b504a}',
    '.kwc-ch{margin-top:12px;border-top:1px dashed #ead7d2;padding-top:10px}',
    '.kwc-ch summary{cursor:pointer;list-style:none;font-size:14px;font-weight:700;color:#1a1a1a;display:flex;align-items:center;gap:8px}',
    '.kwc-ch summary::-webkit-details-marker{display:none}',
    '.kwc-ch summary:after{content:"+";margin-left:auto;font-size:20px;line-height:1;color:rgb(' + RED + ')}',
    '.kwc-ch[open] summary:after{content:"–"}',
    '.kwc-g{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}',
    '.kwc-g a{display:flex;flex-direction:column;gap:2px;min-width:150px;padding:10px 12px;border:1px solid #efdfdb;border-radius:12px;background:#fff;text-decoration:none;color:#1a1a1a}',
    '.kwc-g a:hover{border-color:rgb(' + RED + ')}',
    '.kwc-g b{font-size:13.5px}.kwc-g span{font-size:12px;color:#6b5f58}',
    '@media (max-width:989px){.kwb{grid-template-columns:1fr;gap:24px}}',
    '@media (max-width:749px){',
    '.kwb-q{display:none}.kwb h2{font-size:24px}.kwb-lead{font-size:14.5px}.kwb-stats{grid-template-columns:repeat(2,1fr)}.kwb-stats b{font-size:22px}',
    '.kwb-pil{overflow:hidden;margin:0 -16px}',
    '.kwb-trk{display:flex;width:max-content;gap:0;animation:kwbm 26s linear infinite}',
    '.kwb-pil:active .kwb-trk{animation-play-state:paused}',
    '.kwb-trk>div{flex:0 0 220px;margin-right:10px;padding:14px}.kwb-trk b{font-size:14px}.kwb-trk p{font-size:12.5px}',
    '.kwb-dup{display:block!important}',
    '@media (prefers-reduced-motion:reduce){.kwb-trk{animation:none}.kwb-pil{overflow-x:auto}}',
    '.kwb-cta a{flex:1}',
    '.kwc{padding:0 14px;margin-top:14px}.kwc-box{padding:16px 14px}.kwc h2{font-size:18px}.kwc-top{flex-direction:column;align-items:flex-start;gap:6px}',
    '.kwc-r{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;gap:10px;margin:0 -14px;padding:0 14px}',
    '.kwc-r::-webkit-scrollbar{display:none}',
    '.kwc-r div{flex:0 0 78%;scroll-snap-align:start}',
    '.kwc-g a{min-width:calc(50% - 4px);flex:1 1 calc(50% - 4px)}',
    '}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var ic = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var I = {
    india: ic('<path d="M12 3c3 2 6 3 6 8 0 5-4 8-6 10-2-2-6-5-6-10 0-5 3-6 6-8z"/><circle cx="12" cy="11" r="2.2"/>'),
    lab: ic('<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 14h9"/>'),
    leaf: ic('<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>'),
    shield: ic('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>'),
    flame: ic('<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 2 1 3 2 3-4z"/>'),
    layers: ic('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'),
    clock: ic('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'),
    drop: ic('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'),
    heart: ic('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
    gift: ic('<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9zm0 0c2-4 6-4 6-1.5S14 9 12 9z"/>'),
    wrench: ic('<path d="M14 6a4 4 0 0 0 5 5l-8 8a2 2 0 0 1-3-3l8-8a4 4 0 0 1-2-2z"/>')
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ------------------------------------------------------------ home: brand section */
  function brand() {
    var slot = document.getElementById('kh-brand-slot'); if (!slot || slot.dataset.done) return;
    slot.dataset.done = '1';
    var PIL =
      '<div><i>' + I.india + '</i><b>Made for Indian cooking</b><p>Designed around dal, tadka, rotis and biryani, not a European test kitchen.</p></div>' +
      '<div><i>' + I.lab + '</i><b>Engineered in our own lab</b><p>An in-house R&amp;D team tests every base, coating and lid before it reaches you.</p></div>' +
      '<div><i>' + I.leaf + '</i><b>Toxin-free and healthy</b><p>Triply steel, cast iron and safer coatings, so you cook with less oil and zero worry.</p></div>' +
      '<div><i>' + I.shield + '</i><b>Built to last, backed by us</b><p>Warranty against manufacturing defects, spare parts on the site and real customer care.</p></div>';
    slot.innerHTML = '<div class="kwy kwb"><div>' +
      '<span class="kwb-eb">Why Vinod</span><h2>Built for the way India cooks</h2>' +
      '<p class="kwb-lead">Since 1962, Vinod has made cookware for the Indian kitchen: the pressure of a daily dal, the heat of a proper tadka, the patience of a biryani. Triply-bonded bases, toxin-free coatings and heat distribution designed for Indian cooking, made to last for years.</p>' +
      '<p class="kwb-q">"Our goal has never been to be the biggest. It\'s been to make things a little better today than they were yesterday."<small>Vinod Cookware</small></p>' +
      '<div class="kwb-stats"><div><b>60+</b><span>years of cookware, since 1962</span></div><div><b>80 Lakh+</b><span>Indian families</span></div><div><b>500+</b><span>retailers across India</span></div><div><b>12</b><span>R&amp;D engineers, in-house lab</span></div></div>' +
      '<div class="kwb-cta"><a class="p" href="/collections/bestseller-website">Shop bestsellers</a><a class="s" href="/pages/about-us">Our story</a></div></div>' +
      '<div class="kwb-pil"><div class="kwb-trk">' + PIL + PIL.replace(/<div>/g, '<div class="kwb-dup" aria-hidden="true">') +
      '</div></div></div>';
  }

  /* ------------------------------------------------------------ collection pages: why buy this category */
  var PC_SIZES = [['1.5–2 L', 'Serves 1–2', '/collections/all/pressure-cookers+size-1-5-2l'], ['3–4 L', 'Serves 2–4', '/collections/all/pressure-cookers+size-3-4l'], ['5–7 L', 'Serves 4–6', '/collections/all/pressure-cookers+size-5-7l'], ['8–10 L', 'Serves 6–10', '/collections/all/pressure-cookers+size-8-10l']];
  var KD_SIZES = [['20 cm', 'Serves 1–2', '/collections/all/kadai+size-20cm'], ['22 cm', 'Serves 2–3', '/collections/all/kadai+size-22cm'], ['24 cm', 'Serves 3–4', '/collections/all/kadai+size-24cm'], ['26 cm', 'Serves 3–5', '/collections/all/kadai+size-26cm'], ['28 cm', 'Serves 5–6', '/collections/all/kadai+size-28cm'], ['30 cm', 'Serves 6–8', '/collections/all/kadai+size-30cm']];
  var POT_SIZES = [['1.5–2 L', 'Serves 1–2', '/collections/all/pots-pans+size-1-5-2l'], ['2.5–3 L', 'Serves 2–3', '/collections/all/pots-pans+size-2-5-3l'], ['3.5–4 L', 'Serves 3–5', '/collections/all/pots-pans+size-3-5-4l'], ['4.5–5 L', 'Serves 5–6', '/collections/all/pots-pans+size-4-5-5l']];
  var MATS = [['Triply', 'Even heat, no coating', '/collections/triply-platinum-sas-pro-website'], ['Cast iron', 'Iron-rich, lasts generations', '/collections/cast-iron'], ['Non-stick', 'Low oil, easy release', '/collections/non-stick'], ['Hard anodised', 'Tough, everyday use', '/collections/hard-anodised'], ['Ceramic', 'PTFE-free coating', '/collections/ceravit'], ['Stainless steel', 'Classic and easy to clean', '/collections/stainless-steel-website']];
  // [match on path or title, heading, reasons[3], chooser title, chooser items]
  var CATS = [
    [/pressure|cooker/, 'pressure cookers', [
      [I.shield, 'Safety you can hear', 'Every cooker comes with a whistle, safety valve and gasket, and spare parts sold on the site.'],
      [I.flame, 'Cooks dal in minutes', 'Thick bases spread heat evenly, so dal, rice and curries cook fast without burning.'],
      [I.layers, 'A cooker for every kitchen', 'Outer lid, inner lid, deep pan and 3-in-1 Magic cookers, in triply or stainless steel.']
    ], 'Which size do I need?', PC_SIZES],
    [/kadai|kadhai|tasla|multi-pot/, 'kadai', [
      [I.flame, 'Made for Indian cooking', 'Deep, wide shapes for tadka, sabzi, deep frying and biryani.'],
      [I.layers, 'Pick your material', 'Triply, cast iron, non-stick, hard anodised and ceramic, all in one range.'],
      [I.leaf, 'Healthier cooking', 'Cook with less oil in non-stick, or add iron to your food with cast iron.']
    ], 'Which size do I need?', KD_SIZES],
    [/tawa|paniyar|appam/, 'tawas', [
      [I.flame, 'Even heat, edge to edge', 'Flat and concave tawas that brown rotis, dosas and parathas evenly.'],
      [I.drop, 'Less oil, easy flip', 'Non-stick and well-seasoned cast iron release dosas cleanly with little oil.'],
      [I.layers, 'Every size and use', 'From 20 cm mini uttapam to 32 cm dosa tawas, for gas and induction.']
    ], 'Pick by material', MATS],
    [/fry|saute|grill|wok|pan(?!i)/, 'pans', [
      [I.flame, 'High heat when you need it', 'Sear, stir-fry and shallow fry with bases that hold heat.'],
      [I.drop, 'Low-oil cooking', 'Non-stick and ceramic pans release food easily with a spoon of oil.'],
      [I.layers, 'Shapes for every dish', 'Fry pans, sauté pans, woks, grill pans and tadka pans.']
    ], 'Pick by material', MATS],
    [/sauce|milk|tope|pot|handi|biryani|pasta/, 'pots and saucepans', [
      [I.clock, 'Everyday workhorses', 'For tea, milk, dal, rice and gravies, used many times a day.'],
      [I.flame, 'No hot spots', 'Thick and triply bases stop milk and gravies from catching at the bottom.'],
      [I.layers, 'Sizes for every family', 'From 1.5 L milk pans to 5 L topes for bulk cooking.']
    ], 'Which size do I need?', POT_SIZES],
    [/triply|platinum|sas-pro|luxe|grandior/, 'triply cookware', [
      [I.layers, 'Three bonded layers', 'Steel inside, an aluminium core for even heat and a steel base for induction.'],
      [I.leaf, 'Nothing to peel or flake', 'Stainless steel cooking surface with no coating.'],
      [I.clock, 'Lasts for years', 'Safe with steel ladles, dishwasher-friendly and built for daily use.']
    ], 'Pick by product', [['Kadai', 'Tadka, sabzi, frying', '/collections/all/kadai+material-triply'], ['Pressure cookers', 'Dal, rice, curries', '/collections/all/pressure-cookers+material-triply'], ['Tawa', 'Rotis and dosas', '/collections/all/tawa+material-triply'], ['Sets', 'Save on a full kit', '/collections/cookware-sets']]],
    [/cast-iron|legacy|freya|ferona|iron/, 'cast iron', [
      [I.heart, 'Adds iron to your food', 'Traditional cast iron cooking adds natural iron to every meal.'],
      [I.clock, 'Lasts generations', 'Gets better with use. Season it once and it only improves.'],
      [I.flame, 'Holds heat like nothing else', 'Perfect dosas, crisp parathas and slow-cooked curries.']
    ], 'Pick by product', [['Tawa', 'Dosa and roti', '/collections/tawa-2'], ['Kadai', 'Frying and sabzi', '/collections/kadai-2'], ['Paniyarakkal', 'Appe and paniyaram', '/collections/paniyarkal-website'], ['All cast iron', 'See the full range', '/collections/cast-iron']]],
    [/ceravit|ceramic|di-casa/, 'ceramic cookware', [
      [I.leaf, 'PTFE-free ceramic coating', 'A ceramic cooking surface for low-oil, everyday cooking.'],
      [I.drop, 'Easy release, easy clean', 'Food slides off with little oil and wipes clean in seconds.'],
      [I.heart, 'Designer colours', 'Ceravit and Di Casa ranges in colours that look good on the stove and the table.']
    ], 'Pick by material', MATS],
    [/non-stick|zest|anodi/, 'non-stick cookware', [
      [I.drop, 'Cook with less oil', 'Food releases easily, so a spoon of oil is enough.'],
      [I.clock, 'Easy to clean', 'Wipes clean in seconds after omelettes, dosas and stir-fries.'],
      [I.leaf, 'Toxin-free coatings', 'Coatings made for safe, everyday Indian cooking.']
    ], 'Pick by material', MATS],
    [/set|combo|gift/, 'sets and gifts', [
      [I.gift, 'A complete kitchen in one box', 'The everyday essentials, chosen to work together.'],
      [I.heart, 'Save more than buying single pieces', 'Set prices are lower than the pieces bought one by one.'],
      [I.shield, 'A gift that lasts', 'Cookware they\'ll use every day, from a brand trusted since 1962.']
    ], 'Pick by occasion', [['Wedding', 'Sets for a new home', '/collections/gifting'], ['Festive', 'Diwali, Rakhi & more', '/collections/festive-gifts'], ['Corporate', 'Bulk orders', '/collections/corporate-gifting'], ['All sets', 'See every combo', '/collections/cookware-sets']]],
    [/spare|gasket|valve|whistle|handle/, 'spare parts', [
      [I.wrench, 'Genuine Vinod parts', 'Gaskets, safety valves, whistles and handles made for your Vinod cooker.'],
      [I.shield, 'Keep cooking safely', 'A worn gasket or valve is the first thing to replace. It takes a minute.'],
      [I.clock, 'Your cooker, for years more', 'Replace a part instead of the whole cooker.']
    ], null, null]
  ];
  var GENERIC = ['cookware', [
    [I.india, 'Designed for Indian cooking', 'Made around dal, tadka, rotis and biryani since 1962.'],
    [I.leaf, 'Toxin-free and healthy', 'Triply steel, cast iron and safer coatings for low-oil cooking.'],
    [I.shield, 'Built to last, backed by us', 'Warranty against manufacturing defects, spare parts and real customer care.']
  ], 'Pick by material', MATS];

  function plp() {
    var m = location.pathname.match(/^\/collections\/([^/]+)(?:\/([^/]+))?/); if (!m || /^page-\d+$/.test(m[2] || '')) return;
    if (document.querySelector('.kwc')) return;
    var grid = document.getElementById('product-grid'); if (!grid) return;
    var sec = grid.closest('.shopify-section'); if (!sec) return;
    var key = (m[1] + ' ' + (m[2] || '')).toLowerCase();
    var h1 = document.querySelector('.collection-hero__title, main h1');
    var name = h1 ? h1.textContent.replace(/^\s*collection:\s*/i, '').trim() : '';
    var c = null;
    for (var i = 0; i < CATS.length; i++) { if (CATS[i][0].test(key)) { c = CATS[i]; break; } }
    if (!c) { var k2 = name.toLowerCase(); for (var j = 0; j < CATS.length; j++) { if (CATS[j][0].test(k2)) { c = CATS[j]; break; } } }
    var label = c ? c[1] : GENERIC[0], reasons = c ? c[2] : GENERIC[1], chT = c ? c[3] : GENERIC[2], chI = c ? c[4] : GENERIC[3];
    var box = document.createElement('section'); box.className = 'kwy kwc'; box.setAttribute('aria-label', 'Why buy Vinod ' + label);
    box.innerHTML = '<div class="kwc-box"><div class="kwc-top"><h2>Why buy Vinod <em>' + esc(label) + '</em></h2><a href="/pages/about-us">Trusted since 1962 · Our story</a></div>' +
      '<div class="kwc-r">' + reasons.map(function (r) { return '<div><i>' + r[0] + '</i><span><b>' + esc(r[1]) + '</b><p>' + esc(r[2]) + '</p></span></div>'; }).join('') + '</div>' +
      (chT ? '<details class="kwc-ch"><summary>' + esc(chT) + '</summary><div class="kwc-g">' + chI.map(function (x) {
        return x[2] ? '<a href="' + x[2] + '"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></a>' : '<a href="#product-grid" data-kwc-x><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></a>';
      }).join('') + '</div></details>' : '') + '</div>';
    sec.parentNode.insertBefore(box, sec);
  }

  function run() { brand(); plp(); }
  run();
  document.addEventListener('DOMContentLoaded', run);
})();
