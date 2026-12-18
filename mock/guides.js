/* Vinod — product guides on collection pages, product pages and the blog (mockup).
 * Built from Vinod's own 187 blog articles (window.__VINOD_BLOGS, links open the live article).
 *  - Collection pages: "Not sure which one?" — a 3-step picker that filters the real catalogue,
 *    plus quick answers (FAQ) and the 3 best guides for that product type.
 *  - Product pages: "Know your <type>" — quick answers, care tips, guides, and the picker in a drawer.
 *  - /blogs/articles: a guide hub with topic chips, search, "Start here" buying guides and all articles. */
(function () {
  'use strict';
  var M = window.KraftMock, VM = window.KraftVariantModal;
  var BLOGS = window.__VINOD_BLOGS || [];
  var RED = '183,28,28';
  var LIVE = 'https://vinodcookware.com';
  var P = {}, ALL = ((M && M.products) || []).filter(function (p) { return p.product_type !== 'Spare Parts' && !/test/i.test(p.handle) && p.images && p.images.length; });
  ((M && M.products) || []).forEach(function (p) { P[p.handle] = p; });
  var BY = {}; BLOGS.forEach(function (b) { BY[b.u.split('/').pop()] = b; });

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function img(src, w) { if (!src) return ''; src = src.replace(/^\/\//, 'https://'); return src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }
  function cents(x) { return Math.round(parseFloat(x || 0) * 100); }
  function avail(p) { return p.variants.filter(function (v) { return v.available; }); }
  function first(p) { return avail(p)[0] || p.variants[0]; }
  function multi(p) { return p.variants.length > 1 && !/default title/i.test(p.variants[0].title); }
  function minP(p) { var vs = avail(p).length ? avail(p) : p.variants; return Math.min.apply(null, vs.map(function (v) { return cents(v.price); })); }
  function money(c) { return M && M.money ? M.money(c).replace(/\.00$/, '') : '₹' + Math.round(c / 100); }
  function T(p) { return (p.title + ' ' + (p.product_type || '')).toLowerCase(); }
  function rank(p) { var r = p.rating ? p.rating[1] : 0; return -r; }
  function fmtDate(d) { if (!d) return ''; var m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], x = d.split('-'); return +x[2] + ' ' + m[+x[1] - 1] + ' ' + x[0]; }
  // sizes in a product's variants: litres and cm
  function sizes(p) {
    var L = [], C = [];
    p.variants.concat([{ title: p.title }]).forEach(function (v) {
      var t = (v.title || '') + ' ' + (v.options || []).join(' ');
      t.replace(/(\d+(?:\.\d+)?)\s*(?:l|ltr|litre|liter)s?\b/gi, function (_, n) { L.push(parseFloat(n)); });
      t.replace(/(\d+(?:\.\d+)?)\s*(?:ml)\b/gi, function (_, n) { L.push(parseFloat(n) / 1000); });
      t.replace(/(\d+(?:\.\d+)?)\s*cm\b/gi, function (_, n) { C.push(parseFloat(n)); });
    });
    return { L: L, C: C };
  }
  function litres(a, b) { return function (p) { return sizes(p).L.some(function (x) { return x >= a && x <= b; }); }; }
  function cms(a, b) { return function (p) { return sizes(p).C.some(function (x) { return x >= a && x <= b; }); }; }
  function re(r) { return function (p) { return r.test(T(p)); }; }
  function not(f) { return function (p) { return !f(p); }; }
  function and(a, b) { return function (p) { return a(p) && b(p); }; }
  var ANY = null, IND = re(/induction/);
  var MAT = { castiron: re(/cast iron|legacy|freya|ferona/), triply: re(/triply|sas pro|platinum|luxe|grandior/), nonstick: re(/non-stick|nonstick|zest|hanos|ceravit|ceramica|di casa|hexashield/), anod: re(/anodi/), steel: and(re(/stainless|18\/8/), not(re(/triply|platinum|sas pro/))) };

  /* ------------------------------------------------------------ product-type knowledge (from Vinod's blog) */
  var TYPES = [
    { k: 'pressure', label: 'pressure cooker', plural: 'pressure cookers', coll: '/collections/pressure-cookers', m: /pressure|cooker/, pt: /Pressure Cookers/,
      pool: function (p) { return p.product_type === 'Pressure Cookers'; },
      qs: [
        ['How many people do you cook for?', [['1–2', litres(1, 2.5)], ['2–4', litres(2.6, 4.5)], ['4–6', litres(4.6, 7.5)], ['6+', litres(7.6, 15)]]],
        ['Which lid style?', [['Outer lid', re(/outer/)], ['Inner lid', re(/inner/)], ['3-in-1 Magic / Deep pan', re(/magic|deep pan|3 in 1/)], ['Not sure', ANY]]],
        ['Which material?', [['Triply', MAT.triply], ['Stainless steel', MAT.steel], ['Hard anodised', MAT.anod], ['Any', ANY]]]
      ],
      faq: [
        ['Stainless steel or aluminium?', 'Aluminium and hard anodised cookers heat up fast and are lighter. Stainless steel is sturdier, holds temperature and won\'t react with tamarind or tomatoes. Vinod\'s SAS bottom spreads the heat so steel cookers cook evenly too.'],
        ['How full should I fill it?', 'Always add water, since the cooker works on steam. Fill only about a third, so there\'s room for the steam and pressure to build.'],
        ['The whistle isn\'t blowing. Why?', 'Check that the gasket sits properly and the lid is closed all around. A worn gasket lets steam escape; replacements are in Spare Parts.']
      ],
      care: ['Clean the gasket and whistle after use', 'Never open before pressure drops', 'Replace the gasket when it hardens'],
      guides: ['how-to-find-the-best-pressure-cookers-in-india', '7-tips-for-using-a-pressure-cooker', 'how-do-pressure-cookers-work', 'how-to-remove-burnt-stains-from-the-pressure-cooker'] },
    { k: 'tawa', label: 'tawa', plural: 'tawas', coll: '/collections/tawa-2', m: /tawa|paniyar|appam|griddle/, pt: /Tawa|Appam/,
      pool: function (p) { return /Tawa|Appam/.test(p.product_type || ''); },
      qs: [
        ['What do you make most?', [['Rotis & phulkas', re(/roti|concave|phulka/)], ['Dosas & uttapams', re(/dosa|flat/)], ['A bit of both', re(/multi|omni|flat multi/)], ['Appam & paniyaram', re(/appam|paniyar|appachetty/)]]],
        ['Which material?', [['Cast iron', MAT.castiron], ['Triply', MAT.triply], ['Non-stick / ceramic', MAT.nonstick], ['Hard anodised', MAT.anod]]],
        ['Which stove?', [['Gas', ANY], ['Induction', IND]]]
      ],
      faq: [
        ['Concave or flat?', 'Concave tawas keep rotis centred on the flame. Flat tawas give a wide surface for dosas and large parathas. A flat multi-purpose tawa does both.'],
        ['Cast iron or non-stick for dosa?', 'Cast iron holds heat for crisp, golden dosas and lasts for years. Non-stick makes low-oil dosas and is easier to clean.'],
        ['Why does thickness matter?', 'A thick base spreads heat evenly and stays flat. Thin tawas develop hot spots and warp.']
      ],
      care: ['Let it cool before washing', 'Dry cast iron fully on the flame', 'Wipe with a few drops of oil'],
      guides: ['best-tawa-for-indian-cooking', 'choosing-the-best-cast-iron-tawa-vs-non-stick-tawa', 'perfectly-crispy-dosa-every-time-expert-tips-for-golden-brown-dosas-at-home', 'how-to-make-soft-roti-phulka-with-roti-tawa'] },
    { k: 'kadai', label: 'kadai', plural: 'kadais', coll: '/collections/kadai-2', m: /kadai|kadhai|tasla|multi-pot|wok/, pt: /Kadai/,
      pool: function (p) { return /Kadai/.test(p.product_type || ''); },
      qs: [
        ['How many people do you cook for?', [['1–2', function (p) { return cms(0, 21)(p) || litres(0, 1.6)(p); }], ['2–4', function (p) { return cms(22, 24)(p) || litres(1.7, 3)(p); }], ['4–6', function (p) { return cms(25, 28)(p) || litres(3.1, 4.5)(p); }], ['6+', function (p) { return cms(29, 40)(p) || litres(4.6, 12)(p); }]]],
        ['What do you cook in it most?', [['Deep frying & tadka', function (p) { return MAT.castiron(p) || MAT.anod(p); }], ['Gravies & sabzi', function (p) { return MAT.triply(p) || MAT.steel(p); }], ['Low-oil cooking', MAT.nonstick], ['Everything', ANY]]],
        ['Which stove?', [['Gas', ANY], ['Induction', IND]]]
      ],
      faq: [
        ['Kadai or wok?', 'A kadai has a flat base for Indian stoves, high sloped sides and two loop handles for lifting it full. A wok has a rounded base and a long handle for tossing stir-fries.'],
        ['Which material for which dish?', 'Cast iron for tadka, bhindi and slow-cooked dal. Triply for tomato-based gravies like rajma, chole and paneer makhani. Non-stick for low-oil cooking.'],
        ['Does an iron kadai add iron to food?', 'Cooking in iron adds a little natural iron to your food, which is why many families still keep one for sabzis and dals.']
      ],
      care: ['Don\'t leave food sitting in it', 'Use wooden spatulas on non-stick', 'Oil cast iron lightly after drying'],
      guides: ['why-the-indian-kitchen-is-incomplete-without-a-kadai', 'kadai-vs-wok-understanding-the-differences', 'cast-iron-kadai', 'the-ayurvedic-benefits-of-cooking-in-an-iron-kadai'] },
    { k: 'pans', label: 'frying pan', plural: 'frying pans', coll: '/collections/frypan', m: /fry|saute|grill|skillet|(?:^|[^a-z])pan/, pt: /Frypan|Saute|Grill|Tadka/,
      pool: function (p) { return /Frypan|Saute|Grill|Tadka/.test(p.product_type || '') || /fry ?pan|saute|grill pan|skillet/i.test(p.title); },
      qs: [
        ['How many people do you cook for?', [['1–2 (small, 16–22 cm)', cms(0, 22)], ['2–4 (medium, 24–26 cm)', cms(23, 26)], ['4+ (large, 28 cm+)', cms(27, 40)], ['Not sure', ANY]]],
        ['Which material?', [['Cast iron', MAT.castiron], ['Triply', MAT.triply], ['Non-stick / ceramic', MAT.nonstick], ['Hard anodised', MAT.anod]]],
        ['Which stove?', [['Gas', ANY], ['Induction', IND]]]
      ],
      faq: [
        ['Which size do I need?', 'Small pans (about 16–22 cm) suit one or two servings and heat up fast. Medium pans (24–26 cm) handle most everyday cooking. Large pans (28 cm+) are for family meals and cooking for guests.'],
        ['How do I measure a pan?', 'Measure the diameter from rim to rim across the top.'],
        ['How do I clean a burnt pan?', 'Soak it in warm water with a little dish soap, then use a soft sponge. Avoid steel wool on non-stick and ceramic.']
      ],
      care: ['Heat on low to medium', 'No steel wool on coated pans', 'Dry fully before storing'],
      guides: ['choosing-the-perfect-frying-pan-size', 'how-to-clean-a-burnt-frying-pan', 'how-to-properly-use-a-skillet'] },
    { k: 'castiron', label: 'cast iron piece', plural: 'cast iron', coll: '/collections/cast-iron', m: /cast-iron|legacy|freya|ferona/, pt: null,
      pool: function (p) { return MAT.castiron(p); },
      qs: [
        ['What will you cook most?', [['Dosas & rotis', re(/tawa|griddle/)], ['Tadka & sabzi', re(/kadai|tadka/)], ['Searing & frying', re(/fry|grill|skillet/)], ['Appam & paniyaram', re(/appam|paniyar|appachetty/)]]],
        ['Which finish?', [['Pre-seasoned (Legacy)', re(/legacy/)], ['Enamelled, easy care (Freya)', re(/freya/)], ['Ferona', re(/ferona/)], ['Any', ANY]]],
        ['Which stove?', [['Gas', ANY], ['Induction', IND]]]
      ],
      faq: [
        ['Will it rust?', 'Only if water is left on it. Wash it soon after cooking, dry it completely and wipe a thin coat of oil. Rust isn\'t permanent; scrub it off and re-oil.'],
        ['Legacy, Freya or Ferona?', 'Legacy is classic pre-seasoned cast iron. Freya is titanium-enamelled with TREON coating, rust-resistant and easier to look after. Ferona is induction-friendly cast iron for everyday cooking.'],
        ['Is it worth the weight?', 'Cast iron holds heat like nothing else, so dosas crisp and dals simmer evenly, and it lasts for generations.']
      ],
      care: ['Wash with warm water and a soft sponge', 'Dry fully on the flame', 'Wipe a thin coat of oil'],
      guides: ['freya-enamel-cast-iron-cookware-guide', 'how-to-clean-cast-iron-during-monsoon', 'health-benefits-from-cast-iron', 'the-ferona-revolution-cast-iron-cooking-made-easy-for-modern-kitchens'] },
    { k: 'triply', label: 'triply cookware', plural: 'triply cookware', coll: '/collections/triply-platinum-sas-pro-website', m: /triply|platinum|sas-pro|luxe|grandior/, pt: null,
      pool: function (p) { return MAT.triply(p); },
      qs: [
        ['What do you want to cook?', [['Dal, rice & curries', re(/cooker/)], ['Tadka & sabzi', re(/kadai/)], ['Rotis & dosas', re(/tawa/)], ['Everything (sets)', re(/set/)]]],
        ['Which finish?', [['Full triply', re(/triply/)], ['SAS Pro HexaShield', re(/sas pro|hexashield/)], ['Any', ANY]]],
        ['Which stove?', [['Gas', ANY], ['Induction', IND]]]
      ],
      faq: [
        ['SAS bottom or triply?', 'An SAS (sandwich) bottom puts an aluminium core between steel layers in the base. Triply carries that construction across the whole body, so the sides heat evenly too.'],
        ['Is triply worth the price?', 'It has no coating to wear out, handles acidic gravies and steel ladles, and works on gas and induction, so one piece lasts for years.'],
        ['What is SAS Pro HexaShield?', 'A hybrid surface: laser-etched stainless steel hexagon ridges protect a non-stick layer, so spatulas glide on steel instead of scratching the coating.']
      ],
      care: ['Preheat on low to medium', 'Soak, don\'t scrub, stuck food', 'Dry to keep the shine'],
      guides: ['best-triply-sas-pro-cookware-range-in-india', 'sas-bottom-vs-triply-cookware-what-s-the-difference-which-to-choose', 'uses-and-care-of-triply-cookware', 'is-premium-cookware-worth-it-an-honest-look-at-vinod-cookware-s-platinum-range'] },
    { k: 'nonstick', label: 'non-stick cookware', plural: 'non-stick cookware', coll: '/collections/non-stick', m: /non-stick|zest|ceravit|ceramic|anodi|hanos|di-casa/, pt: null,
      pool: function (p) { return MAT.nonstick(p) || MAT.anod(p); },
      qs: [
        ['What will you cook most?', [['Dosas & rotis', re(/tawa/)], ['Omelettes & stir-fries', re(/fry|pan/)], ['Sabzi & curries', re(/kadai|wok/)], ['A full kit (sets)', re(/set/)]]],
        ['Which surface?', [['Ceramic (Ceravit)', re(/ceravit|ceramica|di casa/)], ['Non-stick (Zest)', re(/zest/)], ['Hard anodised', MAT.anod], ['Any', ANY]]],
        ['Which stove?', [['Gas', ANY], ['Induction', IND]]]
      ],
      faq: [
        ['How do I make it last longer?', 'Wash it in lukewarm soapy water before first use, cook on low to medium heat, use wooden or silicone spatulas and never steel wool.'],
        ['Is hard anodised cookware safe?', 'Yes. Anodising hardens the aluminium surface into a non-reactive, non-porous layer that is fused to the metal, so it doesn\'t react with acidic food.'],
        ['What is ceramic cookware?', 'Ceravit uses a mineral-based ceramic coating with a smooth surface for low-oil cooking, in colours that look good on the table.']
      ],
      care: ['Wooden or silicone spatulas only', 'Low to medium heat', 'Soft sponge, never steel wool'],
      guides: ['make-your-non-stick-cookware-last-3x-longer-care-and-use-tips', 'is-hard-anodised-cookware-safe', 'ceravit-cookware-a-healthier-ceramic-choice-for-modern-indian-kitchens', 'why-sas-pro-is-not-just-another-non-stick-pan'] },
    { k: 'pots', label: 'pot', plural: 'pots and saucepans', coll: '/collections/saucepan-milkpan', m: /sauce|milk|tope|pot|handi|biryani|pasta|stainless/, pt: /Saucepan|Saucepot|Tope|Handi|Biryani|Pasta/,
      pool: function (p) { return /Saucepan|Saucepot|Tope|Handi|Biryani|Pasta|Milk/.test(p.product_type || '') || /saucepan|saucepot|tope|handi|milk ?pan/i.test(p.title); },
      qs: [
        ['How many people do you cook for?', [['1–2', litres(0, 2)], ['2–3', litres(2.1, 3)], ['3–5', litres(3.1, 4)], ['5+', litres(4.1, 15)]]],
        ['What for?', [['Tea & milk', re(/milk|sauce ?pan/)], ['Dal, rice & gravies', re(/tope|pot|handi/)], ['Biryani & pasta', re(/biryani|pasta|stock/)], ['Any', ANY]]],
        ['Which stove?', [['Gas', ANY], ['Induction', IND]]]
      ],
      faq: [
        ['Why stainless steel?', 'It doesn\'t react with food, doesn\'t rust, is easy to clean and lasts for years. A thick or SAS base stops milk and gravies catching.'],
        ['Aluminium or stainless steel?', 'Aluminium heats fast but can react with acidic food. Stainless steel with an aluminium core gives you even heat with a non-reactive surface.'],
        ['How do I remove sticky oil?', 'Soak in hot water with dish soap and a spoon of baking soda, then wipe with a soft sponge.']
      ],
      care: ['Soak before scrubbing', 'Avoid bleach and steel wool', 'Dry to prevent water spots'],
      guides: ['why-choose-stainless-steel-cookware', 'aluminum-vs-stainless-steel-cookware-what-s-the-difference', '7-interesting-facts-about-stainless-steel-utensils'] },
    { k: 'sets', label: 'cookware set', plural: 'cookware sets', coll: '/collections/cookware-sets', m: /set|combo|gift/, pt: /Cookware Sets/,
      pool: function (p) { return p.product_type === 'Cookware Sets' || /\bset\b/i.test(p.title); },
      qs: [
        ['Who is it for?', [['My own kitchen', ANY], ['A new home / wedding', re(/set/)], ['A gift', re(/gift|set/)]]],
        ['Which material?', [['Triply', MAT.triply], ['Non-stick / ceramic', MAT.nonstick], ['Hard anodised', MAT.anod], ['Any', ANY]]],
        ['Which stove?', [['Gas', ANY], ['Induction', IND]]]
      ],
      faq: [
        ['Set or single pieces?', 'A set gives you pieces that work together and costs less than buying them one by one. Buy singles if you only need to replace one item.'],
        ['What should a starter kitchen have?', 'A pressure cooker, a kadai, a tawa and a frying pan cover most Indian cooking. Add a saucepan for tea and milk.'],
        ['Small kitchen?', 'Pick stackable pieces, lids that fit more than one pan, and induction-friendly bases so you\'re ready for any stove.']
      ],
      care: ['Check each piece\'s care tag', 'Store with a cloth between pieces', 'Register your warranty'],
      guides: ['how-to-build-a-cookware-capsule-collection-minimalist-kitchen-musts', '5-things-to-keep-in-mind-while-selectingbuying-cookware', '5-tips-to-choose-cookware-for-a-compact-kitchen', 'best-cookware-sets-of-2024-from-vinod-cookware'] },
    { k: 'cookware', label: 'cookware', plural: 'cookware', coll: '/collections/cookware', m: /cookware|all|bestseller|new-arrival|induction|stainless/, pt: null,
      pool: function (p) { return true; },
      qs: [
        ['What are you shopping for?', [['Pressure cooker', re(/pressure cooker/)], ['Kadai', re(/kadai/)], ['Tawa', re(/tawa/)], ['Pan or pot', re(/pan|pot|tope|handi/)]]],
        ['Which material?', [['Triply', MAT.triply], ['Cast iron', MAT.castiron], ['Non-stick / ceramic', MAT.nonstick], ['Hard anodised', MAT.anod]]],
        ['Which stove?', [['Gas', ANY], ['Induction', IND]]]
      ],
      faq: [
        ['Which material is best for Indian cooking?', 'Each is best at something different: cast iron for dosas, parathas and tadka; triply for gravies and everyday cooking; non-stick for quick low-oil breakfasts. Most kitchens do best with a mix.'],
        ['What does "induction friendly" mean?', 'The base is magnetic, so it heats on an induction cooktop as well as on gas. Look for "Induction Friendly" in the product name.'],
        ['Is premium cookware worth it?', 'Better construction means even heat, less burning and cookware that lasts for years instead of being replaced every season.']
      ],
      care: ['Match heat to the material', 'Soft sponge for coated surfaces', 'Dry before storing'],
      guides: ['cast-iron-vs-triply-vs-non-stick-which-is-the-best-cookware-for-indian-cooking', '5-things-to-keep-in-mind-while-selectingbuying-cookware', 'best-induction-cookware', 'is-premium-cookware-worth-it-an-honest-look-at-vinod-cookware-s-platinum-range'] }
  ];

  function typeForPath(path, name) {
    var key = (path + ' ' + (name || '')).toLowerCase();
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].m.test(key)) return TYPES[i];
    return null;
  }
  function typeForProduct(p) {
    var t = p.product_type || '', ti = p.title.toLowerCase();
    if (/Pressure Cookers/.test(t)) return TYPES[0];
    if (/Tawa|Appam/.test(t)) return TYPES[1];
    if (/Kadai/.test(t)) return TYPES[2];
    if (/Cookware Sets/.test(t)) return TYPES[8];
    if (/Frypan|Saute|Grill|Tadka/.test(t) || /fry ?pan|saute|grill pan/.test(ti)) return TYPES[3];
    if (/Saucepan|Saucepot|Tope|Handi|Biryani|Pasta/.test(t) || /saucepan|saucepot|tope|handi/.test(ti)) return TYPES[7];
    if (MAT.castiron(p)) return TYPES[4];
    if (MAT.triply(p)) return TYPES[5];
    if (MAT.nonstick(p)) return TYPES[6];
    return null;
  }

  /* ------------------------------------------------------------ styles */
  var css = [
    '.kg{font-family:var(--font-body-family,Lato),sans-serif;color:#1a1a1a}',
    '.kg *{box-sizing:border-box}',
    '.kg-wrap{max-width:1240px;margin:40px auto 10px;padding:0 20px}',
    '.kg-eb{display:block;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:rgb(' + RED + ');margin-bottom:6px}',
    '.kg h2{margin:0 0 6px;font-size:28px;line-height:1.15;font-weight:800;text-transform:uppercase;color:rgb(' + RED + ')}',
    '.kg-sub{margin:0 0 18px;font-size:15px;color:#5b504a}',
    '.kg-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:22px;align-items:start}',
    /* picker */
    '.kg-pk{border:1px solid #efdfdb;border-radius:18px;background:linear-gradient(180deg,rgba(' + RED + ',.05),#fff 60%);padding:20px}',
    '.kg-pk h3{margin:0 0 4px;font-size:18px}',
    '.kg-pk-s{font-size:12.5px;color:#6b5f58;margin-bottom:14px}',
    '.kg-q{margin-bottom:14px}',
    '.kg-q b{display:flex;gap:8px;align-items:center;font-size:14px;margin-bottom:8px}',
    '.kg-q b i{font-style:normal;width:22px;height:22px;border-radius:50%;background:rgb(' + RED + ');color:#fff;font-size:12px;display:inline-flex;align-items:center;justify-content:center}',
    '.kg-ops{display:flex;flex-wrap:wrap;gap:8px}',
    '.kg-ops button{min-height:38px;padding:6px 14px;border:1px solid #e5cfca;background:#fff;color:#1a1a1a;font:inherit;font-size:13px;font-weight:600;cursor:pointer;border-radius:999px}',
    '.kg-ops button[aria-pressed=true]{background:rgb(' + RED + ');border-color:rgb(' + RED + ');color:#fff}',
    '.kg-res{margin-top:6px;border-top:1px dashed #e2c9c3;padding-top:14px}',
    '.kg-res-h{display:flex;justify-content:space-between;align-items:center;font-size:13.5px;font-weight:700;margin-bottom:10px}',
    '.kg-res-h button{border:0;background:none;color:rgb(' + RED + ');font:inherit;font-size:13px;font-weight:700;cursor:pointer;text-decoration:underline}',
    '.kg-res-l{display:grid;gap:8px}',
    '.kg-mp{min-width:0;display:flex;align-items:center;gap:10px;padding:8px;border:1px solid #f0e3e0;background:#fff;border-radius:12px}',
    '.kg-mp img{width:56px;height:56px;object-fit:cover;border-radius:8px;flex:0 0 56px}',
    '.kg-mp a{flex:1;min-width:0;text-decoration:none;color:#1a1a1a;font-size:13px;line-height:1.3}',
    '.kg-mp a b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.kg-mp a span{font-weight:700}.kg-mp a s{color:#8b8580;font-weight:400;margin-left:5px;font-size:12px}',
    '.kg-mp a em{font-style:normal;color:#6b5f58;font-size:12px;margin-left:6px}',
    '.kg-mp button{flex:0 0 auto;height:36px;padding:0 12px;border:0;background:rgb(' + RED + ');color:#fff;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;border-radius:0}',
    '.kg-none{font-size:13.5px;color:#6b5f58}',
    /* faq + care */
    '.kg-faq details{border-bottom:1px solid #efdfdb}',
    '.kg-faq summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:12px;padding:14px 0;font-weight:700;font-size:15px}',
    '.kg-faq summary::-webkit-details-marker{display:none}',
    '.kg-faq summary:after{content:"+";color:rgb(' + RED + ');font-size:20px;line-height:1}',
    '.kg-faq details[open] summary:after{content:"–"}',
    '.kg-faq p{margin:0 0 14px;font-size:14px;line-height:1.6;color:#4a403b}',
    '.kg-care{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 4px}',
    '.kg-care span{font-size:12.5px;background:#fff;border:1px solid #efdfdb;border-radius:999px;padding:6px 12px}',
    '.kg-care span:before{content:"✓ ";color:rgb(' + RED + ');font-weight:800}',
    /* guide cards */
    '.kg-gh{display:flex;justify-content:space-between;align-items:flex-end;margin:26px 0 12px}',
    '.kg-gh b{font-size:17px}',
    '.kg-gh a{font-size:13.5px;font-weight:700;color:rgb(' + RED + ')}',
    '.kg-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}',
    '.kg-card{display:flex;flex-direction:column;border:1px solid #efdfdb;border-radius:14px;overflow:hidden;background:#fff;text-decoration:none!important;color:#1a1a1a!important}',
    '.kg-card i{display:block;aspect-ratio:16/10;background:#f4ebe8 center/cover no-repeat}',
    '.kg-card div{padding:12px 14px;display:flex;flex-direction:column;gap:6px;flex:1}',
    '.kg-card small{font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:rgb(' + RED + ')}',
    '.kg-card b{font-size:14.5px;line-height:1.3}',
    '.kg-card p{margin:0;font-size:12.5px;line-height:1.45;color:#6b5f58;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.kg-card u{margin-top:auto;font-size:12.5px;font-weight:700;color:rgb(' + RED + ');text-decoration:none}',
    /* pdp drawer */
    '.kg-pdp-pk{margin-top:16px;border:1px solid #efdfdb;border-radius:14px;background:#fff}',
    '.kg-pdp-pk>summary{cursor:pointer;list-style:none;padding:14px 16px;font-weight:700;display:flex;justify-content:space-between}',
    '.kg-pdp-pk>summary::-webkit-details-marker{display:none}',
    '.kg-pdp-pk>summary:after{content:"Find yours →";color:rgb(' + RED + ');font-size:13.5px}',
    '.kg-pdp-pk .kg-pk{border:0;border-top:1px solid #f1e4e1;border-radius:0 0 14px 14px}',
    /* blog hub */
    '.kgb{max-width:1240px;margin:0 auto;padding:26px 20px 40px}',
    '.kgb-hero{border-radius:20px;background:rgb(' + RED + ');color:#fff;padding:30px 28px;display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:24px;align-items:center}',
    '.kgb-hero h1{margin:0 0 8px;font-size:36px;line-height:1.1;font-weight:800;color:#fff;text-transform:uppercase}',
    '.kgb-hero p{margin:0;font-size:15.5px;line-height:1.55;color:#ffe9e6}',
    '.kgb-s{display:flex;align-items:center;gap:10px;background:#fff;border-radius:999px;padding:0 18px;height:52px}',
    '.kgb-s svg{width:20px;height:20px;color:#6b5f58;flex:0 0 20px}',
    '.kgb-s input{flex:1;border:0;outline:0;font:inherit;font-size:15px;background:none;color:#1a1a1a;min-width:0}',
    '.kgb-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:20px 0 6px;padding-bottom:4px}',
    '.kgb-chips::-webkit-scrollbar{display:none}',
    '.kgb-chips button{flex:0 0 auto;height:40px;padding:0 16px;border:1px solid #e5cfca;background:#fff;color:#1a1a1a;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;border-radius:999px;white-space:nowrap}',
    '.kgb-chips button[aria-pressed=true]{background:#1a1a1a;border-color:#1a1a1a;color:#fff}',
    '.kgb-chips button span{font-weight:500;opacity:.7;margin-left:4px}',
    '.kgb-start{margin:22px 0 8px}',
    '.kgb-start h2,.kgb-all h2{margin:0 0 12px;font-size:22px;font-weight:800;text-transform:uppercase;color:rgb(' + RED + ')}',
    '.kgb-sg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}',
    '.kgb-sc{display:flex;gap:12px;align-items:center;border:1px solid #efdfdb;border-radius:14px;padding:10px;background:#fff}',
    '.kgb-sc img{width:64px;height:64px;border-radius:10px;object-fit:cover;flex:0 0 64px}',
    '.kgb-sc div{min-width:0;display:flex;flex-direction:column;gap:3px}',
    '.kgb-sc b{font-size:14px}',
    '.kgb-sc a{font-size:12.5px;color:#4a403b;text-decoration:none;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.kgb-sc a.s{color:rgb(' + RED + ');font-weight:700}',
    '.kgb-all{margin-top:28px}',
    '.kgb-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}',
    '.kgb-grid .kg-card i{aspect-ratio:16/9}',
    '.kgb-grid .kg-card b{font-size:16px}',
    '.kgb-grid .kg-card p{-webkit-line-clamp:3}',
    '.kgb-cnt{font-size:13px;color:#6b5f58;margin:-4px 0 12px}',
    '.kgb-more{display:flex;justify-content:center;margin-top:22px}',
    '.kgb-more button{height:48px;padding:0 28px;border:1.5px solid rgb(' + RED + ');background:#fff;color:rgb(' + RED + ');font:inherit;font-weight:700;cursor:pointer;border-radius:0}',
    '.kgb-shop{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;color:#1a1a1a;text-decoration:none;border-top:1px solid #f1e4e1;padding:10px 14px}',
    '.kgb-shop:after{content:"→";color:rgb(' + RED + ')}',
    '@media (max-width:989px){.kg-grid{grid-template-columns:minmax(0,1fr)}.kg-cards{grid-template-columns:repeat(2,minmax(0,1fr))}.kgb-sg{grid-template-columns:repeat(2,minmax(0,1fr))}.kgb-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}',
    '@media (max-width:749px){',
    '.kg-wrap{padding:0 14px;margin-top:28px}.kg h2{font-size:22px}.kg-sub{font-size:14px}',
    '.kg-pk{padding:16px}',
    '.kg-cards{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -14px;padding:0 14px;gap:12px}',
    '.kg-cards::-webkit-scrollbar{display:none}',
    '.kg-card{flex:0 0 70%;scroll-snap-align:start}',
    '.kgb{padding:16px 14px 30px}',
    '.kgb-hero{grid-template-columns:minmax(0,1fr);padding:22px 18px;gap:16px}.kgb-hero h1{font-size:26px}',
    '.kgb-sg{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -14px;padding:0 14px}',
    '.kgb-sg::-webkit-scrollbar{display:none}',
    '.kgb-sc{flex:0 0 82%;scroll-snap-align:start}',
    '.kgb-grid{grid-template-columns:minmax(0,1fr);gap:14px}',
    '.kgb-grid .kg-card div{padding:10px 12px}.kgb-grid .kg-card b{font-size:15px}.kgb-grid .kg-card p{-webkit-line-clamp:2}',
    '}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ------------------------------------------------------------ building blocks */
  function mini(p, note) {
    var v = first(p), m = multi(p), was = cents(v.compare_at_price), now = cents(v.price);
    return '<div class="kg-mp"><img src="' + esc(img(p.images[0], 120)) + '" alt="" loading="lazy"><a href="/products/' + p.handle + '"><b>' + esc(p.title.replace(/^Vinod\s+/, '')) + '</b>' + (m ? 'From ' : '') + '<span>' + money(m ? minP(p) : now) + '</span>' + (was > now ? '<s>' + money(was) + '</s>' : '') + (p.rating && p.rating[1] ? '<em>★ ' + p.rating[0].toFixed(1) + ' (' + p.rating[1] + ')</em>' : '') + '</a>' +
      '<button type="button" data-kg-add="' + esc(p.handle) + '">' + (m ? 'Choose' : 'Add') + '</button></div>';
  }
  function guideCard(slug) {
    var b = BY[slug]; if (!b) return '';
    return '<a class="kg-card" href="' + LIVE + b.u + '" target="_blank" rel="noopener"><i style="background-image:url(\'' + esc(img(b.i, 500)) + '\')"></i><div><small>Guide</small><b>' + esc(b.t) + '</b>' + (b.x ? '<p>' + esc(b.x) + '</p>' : '') + '<u>Read the guide →</u></div></a>';
  }
  function picker(t, id) {
    return '<div class="kg-pk" data-kg-pk="' + t.k + '" id="' + id + '"><h3>Find your perfect ' + esc(t.label) + '</h3><div class="kg-pk-s">Answer 3 quick questions. We\'ll match you to the right Vinod ' + esc(t.plural) + '.</div>' +
      t.qs.map(function (q, qi) {
        return '<div class="kg-q"><b><i>' + (qi + 1) + '</i>' + esc(q[0]) + '</b><div class="kg-ops">' + q[1].map(function (o, oi) { return '<button type="button" data-kg-q="' + qi + '" data-kg-o="' + oi + '" aria-pressed="false">' + esc(o[0]) + '</button>'; }).join('') + '</div></div>';
      }).join('') + '<div class="kg-res" hidden></div></div>';
  }
  function faqHtml(t) {
    return '<div class="kg-faq">' + t.faq.map(function (f, i) { return '<details' + (i ? '' : ' open') + '><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>'; }).join('') + '</div>' +
      '<div class="kg-care">' + t.care.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>';
  }
  function guidesHtml(t, n) {
    var cards = t.guides.slice(0, n || 4).map(guideCard).join(''); if (!cards) return '';
    return '<div class="kg-gh"><b>Read before you buy</b><a href="/blogs/articles?topic=' + t.k + '">All ' + esc(t.plural) + ' guides →</a></div><div class="kg-cards">' + cards + '</div>';
  }
  var STATE = {};
  function results(box) {
    var t = TYPES.filter(function (x) { return x.k === box.dataset.kgPk; })[0]; if (!t) return;
    var sel = STATE[box.id] || {};
    var pool = ALL.filter(function (p) { return t.pool(p) && avail(p).length; });
    var res = box.querySelector('.kg-res');
    var answered = Object.keys(sel).length; if (!answered) { res.hidden = true; return; }
    var fs = Object.keys(sel).map(function (qi) { return t.qs[qi][1][sel[qi]][1]; }).filter(Boolean);
    var hit = pool.filter(function (p) { return fs.every(function (f) { return f(p); }); });
    var relaxed = false;
    if (!hit.length && fs.length > 1) { relaxed = true; hit = pool.filter(function (p) { return fs.slice(0, -1).every(function (f) { return f(p); }); }); }
    hit.sort(function (a, b) { return rank(a) - rank(b); });
    res.hidden = false;
    res.innerHTML = '<div class="kg-res-h"><span>' + (hit.length ? (relaxed ? 'Closest matches' : 'Your best matches') + ' (' + hit.length + ')' : 'No exact match') + '</span><button type="button" data-kg-reset>Start over</button></div>' +
      (hit.length ? '<div class="kg-res-l">' + hit.slice(0, 3).map(function (p) { return mini(p); }).join('') + '</div>' + (hit.length > 3 ? '<div style="margin-top:10px;font-size:13px"><a href="' + t.coll + '" style="color:rgb(' + RED + ');font-weight:700">See all ' + esc(t.plural) + ' →</a></div>' : '') : '<p class="kg-none">Try a different answer, or <a href="' + t.coll + '">browse all ' + esc(t.plural) + '</a>.</p>');
  }

  /* ------------------------------------------------------------ collection pages */
  function plp() {
    var m = location.pathname.match(/^\/collections\/([^/]+)(?:\/([^/]+))?/); if (!m || /^page-\d+$/.test(m[2] || '')) return;
    if (document.getElementById('kg-plp')) return;
    var grid = document.getElementById('product-grid'); if (!grid) return;
    var h1 = document.querySelector('.collection-hero__title, main h1');
    var t = typeForPath(m[1] + ' ' + (m[2] || ''), h1 ? h1.textContent : ''); if (!t) return;
    var sec = grid.closest('.shopify-section');
    var w = document.createElement('section'); w.className = 'kg kg-wrap'; w.id = 'kg-plp';
    w.innerHTML = '<span class="kg-eb">Not sure which one?</span><h2>Let\'s find the right ' + esc(t.label) + '</h2><p class="kg-sub">Straight answers from Vinod\'s kitchen experts, plus a quick picker that matches you to a product.</p>' +
      '<div class="kg-grid">' + picker(t, 'kg-pk-plp') + '<div>' + faqHtml(t) + '</div></div>' + guidesHtml(t, 4);
    var after = document.getElementById('kl-tawa-plp') || sec;
    after.parentNode.insertBefore(w, after.nextSibling);
  }

  /* ------------------------------------------------------------ product pages */
  function pdp() {
    var h = (location.pathname.split('/products/')[1] || '').split(/[/?#]/)[0]; if (!h || document.getElementById('kg-pdp')) return;
    var p = P[h]; if (!p) return;
    var t = typeForProduct(p); if (!t) return;
    var anchor = document.querySelector('.section-product-tabs-wrapper') || document.querySelector('.section-related-by-tag-wrapper');
    var sec = anchor ? (anchor.closest('.shopify-section') || anchor) : (document.querySelector('.product__info-container') || {}).closest && document.querySelector('.product__info-container').closest('.shopify-section');
    if (!sec) return;
    var w = document.createElement('section'); w.className = 'kg kg-wrap'; w.id = 'kg-pdp';
    w.innerHTML = '<span class="kg-eb">Know your ' + esc(t.label) + '</span><h2>Good to know before you cook</h2>' +
      '<div class="kg-grid"><div>' + faqHtml(t) + '</div><div><details class="kg-pdp-pk"><summary>Not sure this is the right one?</summary>' + picker(t, 'kg-pk-pdp') + '</details></div></div>' + guidesHtml(t, 4);
    sec.parentNode.insertBefore(w, sec.nextSibling);
  }

  /* ------------------------------------------------------------ blog hub */
  var TOPICS = [['all', 'All'], ['guide', 'Buying guides'], ['care', 'Care & cleaning'], ['pressure', 'Pressure cookers'], ['tawa', 'Tawa'], ['kadai', 'Kadai'], ['castiron', 'Cast iron'], ['triply', 'Triply & steel'], ['nonstick', 'Non-stick & ceramic'], ['recipes', 'Recipes'], ['festive', 'Festive & gifting'], ['tips', 'Kitchen tips']];
  var TOPIC_ALIAS = { pans: 'nonstick', pots: 'triply', sets: 'guide' };
  var SHOP = { pressure: ['Shop pressure cookers', '/collections/pressure-cookers'], tawa: ['Shop tawas', '/collections/tawa-2'], kadai: ['Shop kadais', '/collections/kadai-2'], castiron: ['Shop cast iron', '/collections/cast-iron'], triply: ['Shop triply', '/collections/triply-platinum-sas-pro-website'], nonstick: ['Shop non-stick', '/collections/non-stick'], festive: ['Shop gifts', '/collections/gifting'] };
  function hub() {
    if (!/^\/blogs\/articles\/?$/.test(location.pathname) || document.getElementById('kgb') || !BLOGS.length) return;
    var main = document.querySelector('main#MainContent') || document.querySelector('main'); if (!main) return;
    [].forEach.call(main.children, function (s) { s.style.display = 'none'; });
    var sp = new URLSearchParams(location.search), topic = sp.get('topic') || 'all'; topic = TOPIC_ALIAS[topic] || topic;
    if (!TOPICS.some(function (x) { return x[0] === topic; })) topic = 'all';
    var cnt = {}; BLOGS.forEach(function (b) { b.g.forEach(function (g) { cnt[g] = (cnt[g] || 0) + 1; }); });
    var start = TYPES.filter(function (t) { return t.k !== 'sets' && t.k !== 'cookware'; }).map(function (t) {
      var b = BY[t.guides[0]], p = ALL.filter(t.pool).sort(function (a, c) { return rank(a) - rank(c); })[0]; if (!b) return '';
      return '<div class="kgb-sc">' + (p ? '<img src="' + esc(img(p.images[0], 140)) + '" alt="" loading="lazy">' : '') + '<div><b>' + esc(t.plural.charAt(0).toUpperCase() + t.plural.slice(1)) + '</b><a href="' + LIVE + b.u + '" target="_blank" rel="noopener">' + esc(b.t) + '</a><a class="s" href="' + t.coll + '">Shop ' + esc(t.plural) + ' →</a></div></div>';
    }).join('');
    var w = document.createElement('div'); w.className = 'kg kgb'; w.id = 'kgb';
    w.innerHTML = '<div class="kgb-hero"><div><h1>Kitchen guides & recipes</h1><p>' + BLOGS.length + ' articles from Vinod\'s kitchen: how to choose the right cookware, how to care for it, and what to cook in it.</p></div>' +
      '<label class="kgb-s"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4" stroke-linecap="round"/></svg><input type="search" placeholder="Search guides, e.g. dosa tawa, rust, cooker" aria-label="Search articles" id="kgb-q"></label></div>' +
      '<div class="kgb-chips" role="group" aria-label="Topics">' + TOPICS.map(function (x) { return '<button type="button" data-kgb-t="' + x[0] + '" aria-pressed="' + (x[0] === topic) + '">' + x[1] + '<span>' + (x[0] === 'all' ? BLOGS.length : (cnt[x[0]] || 0)) + '</span></button>'; }).join('') + '</div>' +
      '<section class="kgb-start" id="kgb-start"><h2>Start here: buying guides</h2><div class="kgb-sg">' + start + '</div></section>' +
      '<section class="kgb-all"><h2 id="kgb-h">All articles</h2><div class="kgb-cnt" id="kgb-cnt"></div><div class="kgb-grid" id="kgb-grid"></div><div class="kgb-more"><button type="button" id="kgb-more">Load more</button></div></section>';
    main.insertBefore(w, main.firstChild);
    var shown = 12, q = '';
    function list() {
      var words = q.toLowerCase().split(/\s+/).filter(Boolean);
      return BLOGS.filter(function (b) { return (topic === 'all' || b.g.indexOf(topic) > -1) && words.every(function (x) { return (b.t + ' ' + b.x + ' ' + b.g.join(' ') + ' ' + b.u.replace(/-/g, ' ')).toLowerCase().indexOf(x) > -1; }); });
    }
    function draw() {
      var L = list();
      document.getElementById('kgb-h').textContent = topic === 'all' && !q ? 'All articles' : (TOPICS.filter(function (x) { return x[0] === topic; })[0] || ['', 'Articles'])[1] + (q ? ' matching “' + q + '”' : '');
      document.getElementById('kgb-cnt').textContent = L.length + ' article' + (L.length === 1 ? '' : 's');
      document.getElementById('kgb-start').style.display = topic === 'all' && !q ? '' : 'none';
      document.getElementById('kgb-grid').innerHTML = L.slice(0, shown).map(function (b) {
        var tg = b.g.filter(function (g) { return g !== 'guide'; })[0] || b.g[0], lab = (TOPICS.filter(function (x) { return x[0] === tg; })[0] || ['', 'Article'])[1];
        var shop = b.g.map(function (g) { return SHOP[g]; }).filter(Boolean)[0];
        return '<div class="kg-card" style="cursor:default"><a href="' + LIVE + b.u + '" target="_blank" rel="noopener" style="display:contents;color:inherit;text-decoration:none"><i style="background-image:url(\'' + esc(img(b.i, 600)) + '\')"></i><div><small>' + esc(lab) + ' · ' + fmtDate(b.d) + '</small><b>' + esc(b.t) + '</b>' + (b.x ? '<p>' + esc(b.x) + '</p>' : '') + '<u>Read article →</u></div></a>' + (shop ? '<a class="kgb-shop" href="' + shop[1] + '">' + shop[0] + '</a>' : '') + '</div>';
      }).join('') || '<p class="kg-none">No articles found. Try another word.</p>';
      document.getElementById('kgb-more').parentNode.style.display = L.length > shown ? '' : 'none';
    }
    w.addEventListener('click', function (e) {
      var c = e.target.closest('[data-kgb-t]');
      if (c) { topic = c.dataset.kgbT; shown = 12; w.querySelectorAll('[data-kgb-t]').forEach(function (b) { b.setAttribute('aria-pressed', b === c ? 'true' : 'false'); }); history.replaceState(null, '', topic === 'all' ? location.pathname : '?topic=' + topic); draw(); }
      if (e.target.id === 'kgb-more') { shown += 12; draw(); }
    });
    var ti = null;
    document.getElementById('kgb-q').addEventListener('input', function (e) { clearTimeout(ti); ti = setTimeout(function () { q = e.target.value.trim(); shown = 12; draw(); }, 150); });
    draw();
  }

  /* ------------------------------------------------------------ events */
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-kg-q]');
    if (o) {
      var box = o.closest('[data-kg-pk]'), qi = o.dataset.kgQ, oi = +o.dataset.kgO;
      var s = STATE[box.id] = STATE[box.id] || {};
      if (s[qi] === oi) delete s[qi]; else s[qi] = oi;
      box.querySelectorAll('[data-kg-q="' + qi + '"]').forEach(function (b) { b.setAttribute('aria-pressed', s[qi] === +b.dataset.kgO ? 'true' : 'false'); });
      results(box); return;
    }
    var r = e.target.closest('[data-kg-reset]');
    if (r) { var bx = r.closest('[data-kg-pk]'); STATE[bx.id] = {}; bx.querySelectorAll('[data-kg-q]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); results(bx); return; }
    var a = e.target.closest('[data-kg-add]');
    if (a) { var p = P[a.dataset.kgAdd]; if (!p || !VM) return; if (multi(p)) VM.open(p.handle, a); else VM.add(first(p).id, 1, a); }
  });
  function run() { plp(); pdp(); hub(); }
  run();
  document.addEventListener('DOMContentLoaded', run);
  window.addEventListener('load', run);
})();
