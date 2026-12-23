/* Vinod PDP — "Vinod vs others" comparison + "Which one is right for you?" chooser.
 * The block is picked from the product's material range (title + tags); the chooser lists Vinod's own
 * ranges for the same product type, built from live product data (price, warranty, induction, dishwasher,
 * metal spoon). Vinod claims come from Vinod product pages; the "others" columns use only general material
 * facts from Vinod's own blog articles. No other brand is named. */
(function () {
  'use strict';
  var h = (location.pathname.split('/products/')[1] || '').split(/[/?#]/)[0]; if (!h) return;
  var M = window.KraftMock || {}, PRODS = M.products || [], P = {};
  PRODS.forEach(function (p) { P[p.handle] = p; });
  var me = P[h]; if (!me) return;
  var SPEC = {"vinod-platinum-tadka-pan-large":["12-month",0,"yes",0],"vinod-stainless-steel-2-tier-steamer-with-glass-lid-18-cm-induction-friendly":["24-month",1,"yes",0],"vinod-hanos-non-stick-frypan-induction-friendly":["24-month",1,"no",0],"vinod-zest-non-stick-waffle-maker":["12-month",0,"yes",1],"vinod-stainless-steel-3-tier-steamer-set-18-cm-induction-friendly":["24-month",1,"yes",0],"vinod-stainless-steel-mainz-casserole-set-induction-friendly":["24-month",1,"yes",0],"vinod-stainless-steel-multi-pot-large-induction-friendly":["24-month",1,"yes",0],"vinod-ceravit-frypan-desert-rose":["24-month",1,"yes",0],"vinod-ceravit-frypan-washed-stone":["24-month",1,"yes",0],"vinod-platinum-milk-pot-2-litre-14-cm-with-glass-lid":["60-month",1,"yes",0],"vinod-hard-anodised-saucepan-16-cm-1-7-l-induction-friendly":["24-month",1,"no",0],"vinod-hard-anodised-deep-kadai-with-glass-lid-induction-friendly":["24-month",1,"no",0],"vinod-hard-anodised-saucepan":["24-month",0,"no",0],"vinod-hard-anodised-deep-kadai-without-lid":["24-month",0,"no",0],"vinod-hard-anodised-deep-fry-pan-with-glass-lid-24-cm-induction-friendly":["24-month",1,"no",0],"vinod-hanos-handi-with-lid":["24-month",1,"no",0],"vinod-hanos-non-stick-saucepan-with-lid-16-cm-1-7-l-induction-friendly":["24-month",1,"no",0],"vinod-hanos-non-stick-kadai-induction-friendly":["24-month",1,"no",0],"vinod-hard-anodised-tadka-pan-small":["24-month",0,"no",0],"vinod-hard-anodized-american-sauce-pan-without-lid":["12-month",0,"no",0],"vinod-hard-anodised-deep-kadai-with-glass-lid":["24-month",0,"no",0],"vinod-luxe-pro-hexashield-kadai":["",1,"",1],"vinod-hard-anodised-handi":["24-month",0,"no",0],"vinod-hard-anodised-tawa-induction":["24-month",1,"no",1],"vinod-hard-anodised-saucepot":["24-month",0,"no",0],"vinod-hard-anodised-tawa":["24-month",0,"no",1],"vinod-hard-anodised-deep-frypan":["24-month",0,"no",0],"vinod-hard-anodised-microwave-tawa":["24-month",0,"no",1],"vinod-gen-z-multi-kadai":["12-month",1,"yes",0],"vinod-18-8-magic-pressure-cooker":["24-month",1,"yes",0],"vinod-pasta-pot":["24-month",1,"yes",0],"vinod-hard-anodised-multi-kadai":["24-month",1,"no",0],"vinod-ceravit-paniyarakkal":["",0,"",0],"vinod-tope-set-5-pc":["24-month",1,"yes",0],"vinod-platinum-plus-outer-lid-pressure-cooker":["24-month",1,"yes",0],"vinod-platinum-sas-pro-belly-saucepot":["",1,"",0],"vinod-ceravit-dosa-tawa-washed-stone":["24-month",1,"yes",0],"vinod-ceravit-dosa-tawa-desert-rose":["24-month",1,"yes",0],"vinod-ceravit-dosa-tawa-ceragreen":["24-month",1,"yes",0],"vinod-ceravit-deep-kadai-washed-stone":["24-month",1,"yes",0],"vinod-platinum-triply-milkpan":["60-month",1,"yes",0],"vinod-platinum-triply-langdi":["",1,"",0],"vinod-platinum-triply-deep-pan-pressure-cooker":["24-month",1,"yes",0],"vinod-zest-mini-uttapam-pan":["12-month",0,"yes",1],"vinod-zest-marbilo-concave-tawa":["24-month",1,"yes",1],"vinod-zest-deep-kadai-induction":["12-month",1,"yes",0],"vinod-zest-frypan-induction":["12-month",1,"yes",1],"vinod-ceravit-deep-kadai-ceragreen":["24-month",1,"yes",0],"vinod-ceravit-deep-kadai-desert-rose":["24-month",1,"yes",0],"vinod-grandior-pro-set-3-pc":["",1,"",0],"vinod-tivoli-saucepot":["",1,"",0],"vinod-grandior-gift-sets":["",1,"",0],"vinod-luxe-triply-kadai":["",1,"",0],"vinod-ferona-appachetty":["",1,"",0],"vinod-di-casa-ceramic-cookware-set-3-pc":["24-month",1,"no",0],"vinod-platinum-sas-pro-flat-multi-tawa":["",1,"",0],"vinod-freya-saucepan":["",0,"",0],"vinod-freya-saucepot":["",1,"",0],"vinod-freya-appam-pan":["",0,"",0],"vinod-freya-tadka-pan":["",0,"",0],"vinod-freya-roti-tawa":["",1,"",0],"vinod-freya-dosa-tawa":["",1,"",0],"vinod-freya-kadai":["",1,"",0],"vinod-freya-frypan":["",1,"",0],"vinod-zest-sandwich-toaster":["12-month",0,"yes",1],"vinod-platinum-multi-kadai":["60-month",1,"yes",0],"vinod-platinum-sas-pro-saute-pan":["60-month",1,"yes",0],"vinod-platinum-triply-lagan":["60-month",1,"yes",0],"vinod-platinum-triply-mini-kadai":["60-month",1,"yes",0],"vinod-di-casa-dosa-tawa":["24-month",1,"yes",1],"vinod-di-casa-frypan":["24-month",1,"yes",0],"vinod-di-casa-deep-kadai":["24-month",1,"yes",0],"vinod-platinum-triply-mini-saucepan":["24-month",1,"yes",0],"vinod-platinum-triply-mini-frypan":["24-month",1,"yes",0],"vinod-ferona-frypan":["60-month",1,"",0],"vinod-ferona-grill-pan":["60-month",1,"",0],"vinod-ferona-dosa-tawa":["60-month",1,"",0],"vinod-ferona-roti-tawa":["60-month",1,"yes",0],"vinod-ferona-kadai":["60-month",1,"yes",0],"vinod-letten-cookware-sets":["24-month",1,"yes",0],"vinod-trevi-saucepot":["24-month",1,"yes",0],"vinod-trevi-saucepan":["24-month",1,"yes",0],"vinod-platinum-sas-ceramica-dosa-tawa":["60-month",1,"yes",0],"vinod-zest-ceramica-kadai":["24-month",1,"yes",1],"vinod-zest-ceramica-frypan":["24-month",1,"yes",0],"vinod-stainless-steel-multi-kadai":["24-month",1,"yes",0],"vinod-platinum-sas-pro-extra-deep-kadai":["60-month",1,"yes",0],"vinod-zest-ceramica-dosa-tawa":["24-month",1,"yes",0],"vinod-legacy-paniyarakkal":["Lifetime",0,"no",0],"vinod-legacy-flat-multi-tawa":["Lifetime",0,"",0],"vinod-platinum-triply-extra-deep-kadai":["60-month",1,"yes",0],"vinod-platinum-triply-kadai":["60-month",1,"yes",0],"vinod-platinum-triply-inner-lid-pressure-cooker":["60-month",1,"yes",0],"vinod-platinum-sas-pro-dosa-tawa":["60-month",1,"yes",0],"vinod-platinum-triply-biryani-pot":["60-month",1,"yes",0],"vinod-platinum-triply-saute-pan":["60-month",1,"yes",0],"vinod-saucepan-and-tope-sets":["24-month",1,"yes",0],"vinod-tivoli-saucepan":["24-month",1,"yes",0],"vinod-veneto-cookware-sets":["24-month",1,"yes",0],"vinod-zest-biryani-pot":["12-month",0,"",0],"vinod-europa-handi-pressure-cooker":["24-month",1,"yes",0],"vinod-legacy-roti-tawa":["Lifetime",1,"",0],"vinod-amalfi-cookware-set-3-pc":["24-month",1,"yes",0],"vinod-zest-petit-mini-set-5-pc":["24-month",0,"yes",1],"vinod-milkpan-set-2-pc":["24-month",1,"yes",0],"vinod-capsule-bottom-tope-set-2-pc":["24-month",1,"yes",0],"vinod-sandwich-bottom-tope-set-3-pc":["24-month",1,"yes",0],"vinod-kitchen-in-the-box-set-25-pc":["24-month",1,"yes",0],"vinod-platinum-triply-deep-frypan":["60-month",1,"yes",0],"vinod-tope-set-3-pc-with-lid":["24-month",1,"yes",0],"vinod-trento-cookware-set-3-pc":["24-month",1,"yes",0],"vinod-platinum-triply-saucepan":["60-month",1,"yes",0],"vinod-platinum-triply-extra-deep-tasla":["60-month",1,"yes",0],"vinod-platinum-triply-tasla":["60-month",1,"yes",0],"vinod-legacy-kadai":["Lifetime",1,"",0],"vinod-legacy-square-griddle":["Lifetime",1,"",0],"vinod-legacy-dosa-tawa":["Lifetime",0,"",0],"vinod-legacy-frypan":["Lifetime",1,"",0],"vinod-marbilo-deep-kadai":["24-month",1,"yes",1],"vinod-zest-dosa-tawa-induction":["12-month",1,"yes",1],"vinod-zest-deep-frypan":["12-month",0,"yes",1],"vinod-zest-pathri-tawa":["12-month",0,"yes",1],"vinod-zest-flat-multi-tawa":["12-month",1,"yes",1],"vinod-zest-dosa-tawa":["12-month",0,"yes",1],"vinod-zest-omni-tawa":["12-month",0,"yes",1],"vinod-zest-frypan":["12-month",0,"yes",1],"vinod-zest-deep-kadai":["12-month",0,"yes",1],"vinod-zest-saucepan-induction":["12-month",1,"yes",1],"vinod-zest-saucepan":["12-month",0,"yes",1],"vinod-zest-saucepot":["12-month",0,"yes",0],"vinod-stainless-steel-milkpan":["24-month",1,"yes",0],"vinod-regular-saucepan":["24-month",1,"yes",0],"vinod-two-tone-saucepot":["24-month",1,"yes",0],"vinod-304-tope":["24-month",1,"yes",0],"vinod-platinum-triply-outer-lid-pressure-cooker":["24-month",1,"yes",0],"vinod-18-8-splendid-plus-pressure-cooker":["24-month",1,"yes",0],"vinod-almaty-saucepot":["24-month",1,"yes",0],"vinod-bremen-saucepot":["24-month",1,"yes",0],"vinod-two-tone-saucepan":["24-month",1,"yes",0],"vinod-stainless-steel-kadai":["24-month",1,"yes",0],"vinod-platinum-sas-pro-frypan":["60-month",1,"yes",0],"vinod-18-8-inner-lid-pressure-cooker":["24-month",1,"yes",0],"vinod-platinum-sas-pro-concave-tawa":["60-month",1,"yes",0],"vinod-platinum-triply-tope":["60-month",1,"yes",0],"vinod-tuscany-combo-set":["24-month",1,"yes",0],"vinod-master-chef-cookware-set":["24-month",1,"yes",0],"vinod-bremen-saucepot-set":["24-month",1,"yes",0],"vinod-zest-paniyarakkal":["12-month",0,"yes",0],"vinod-platinum-triply-saucepot":["60-month",1,"yes",0],"vinod-platinum-triply-frypan":["60-month",1,"yes",0],"vinod-pressure-cooker-combo-common-lid":["24-month",1,"yes",0],"vinod-18-8-outer-lid-pressure-cooker":["24-month",1,"yes",0],"vinod-deep-pan-pressure-cooker":["24-month",1,"yes",0]};   // from vinodcookware.com products.json, 23 Dec 2026: [warranty, induction, dishwasher, metal spoon]
  var BLOG = 'https://vinodcookware.com/blogs/articles/';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inr(n) { return '₹' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function img(src, w) { if (!src) return ''; src = String(src).replace(/^\/\//, 'https://'); return src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }
  function txt(p) { return String(p.desc || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').toLowerCase(); }

  /* ------------------------------------------------------------ ranges */
  var RANGES = [
    ['hexashield', /luxe pro|hexashield|sas pro/i, 'Luxe Pro HexaShield'],
    ['triply', /platinum|triply|grandior/i, 'Platinum Triply'],
    ['ceravit', /ceravit/i, 'Ceravit ceramic'],
    ['ferona', /ferona/i, 'Ferona cast iron'],
    ['legacy', /legacy/i, 'Legacy cast iron'],
    ['freya', /freya/i, 'Freya enamel cast iron'],
    ['hanos', /hanos/i, 'HANOS hard anodised'],
    ['anodised', /hard anodi[sz]ed/i, 'Hard anodised'],
    ['zest', /zest/i, 'Zest non-stick'],
    ['castiron', /cast iron/i, 'Cast iron'],
    ['sas', /stainless steel|18\/8|europa|tivoli|mainz/i, 'Stainless steel (SAS bottom)']
  ];
  function rangeOf(p) { for (var i = 0; i < RANGES.length; i++) if (RANGES[i][1].test(p.title)) return RANGES[i]; return null; }
  var R = rangeOf(me); if (!R) return;
  var isCooker = /pressure cooker/i.test(me.product_type || '') || /pressure cooker/i.test(me.title);

  /* ------------------------------------------------------------ comparison blocks (✓ / ✗ / text) */
  var B = {
    triply: { eb: 'Why Platinum Triply', h: 'Triply vs regular cookware', cols: ['Vinod Platinum Triply', 'SAS-bottom steel', 'Plain aluminium', 'Regular non-stick'],
      rows: [['Even heat, base and sides', '✓ Aluminium core through the body', 'Base only', '✓ Heats fast', 'Varies'],
        ['Safe for tomato & tamarind gravies', '✓ 18/8 food-grade inner layer', '✓', '✗ Reacts with acidic food', 'Until the coating wears'],
        ['No coating to peel', '✓', '✓', '✓', '✗ Wears off over time'],
        ['Gas + induction', '✓ Magnetic 430 outer layer', '✓', '✗ Usually gas only', 'Only with induction base'],
        ['Dishwasher safe', '✓', '✓', '✗ Can discolour', 'Varies'],
        ['Warranty', '60 months on most', '—', '—', '—']],
      read: ['Cast iron vs triply vs non-stick', 'cast-iron-vs-triply-vs-non-stick-which-is-the-best-cookware-for-indian-cooking'] },
    sas: { eb: 'Why the sandwich bottom', h: 'SAS bottom vs single-layer base', cols: ['Vinod SAS bottom', 'Single-layer steel / aluminium'],
      rows: [['Heat spread', '✓ Even across the base', '✗ Hot spots, burnt patches'],
        ['Cooking speed', '✓ Heats faster, saves gas', 'Slower, more fuel'],
        ['Keeps its shape', '✓ Resists warping', '✗ May warp or discolour'],
        ['Gas + induction', '✓ Both', '✗ Usually gas only'],
        ['Cleaning', '✓ Less sticking, dishwasher safe', 'Burn marks, sticking'],
        ['Warranty', '24 months', '—']],
      read: ['SAS bottom vs non-SAS cookware', 'sas-bottom-vs-non-sas-cookware-what-s-the-difference-and-why-it-matters'] },
    cooker: { eb: 'Why a Vinod steel cooker', h: 'Stainless steel vs aluminium cooker', cols: ['Vinod steel cooker', 'Aluminium cooker'],
      rows: [['Food-contact metal', '✓ AISI 304 / 18/8 food-grade steel', 'Aluminium'],
        ['Tamarind, tomato, lemon', '✓ Won\u2019t corrode, no metallic taste', '✗ Can react and discolour'],
        ['Even cooking, no burnt dal', '✓ SAS / triply base', 'Thin base burns easily'],
        ['Gas + induction', '✓ Both', '✗ Usually gas only'],
        ['Safety', '✓ Safety valve + gasket release' + (/platinum/i.test(me.title) ? ' + resettable safety device (IRSD)' : ''), 'Varies'],
        ['Dishwasher safe', '✓', '✗ Usually not']],
      read: ['Is hard anodised / aluminium cookware safe?', 'is-hard-anodised-cookware-safe'] },
    anodised: { eb: 'Why hard anodised', h: 'Hard anodised vs ordinary aluminium', cols: ['Vinod hard anodised', 'Plain aluminium', 'Regular non-stick'],
      rows: [['Reacts with food', '✓ Non-reactive, non-porous', '✗ Reacts with acidic food', 'Until the coating wears'],
        ['Surface', '✓ Fused to the metal, won\u2019t peel', 'Bare metal', '✗ Can peel'],
        ['Heat', '✓ Thick body, even heat', 'Thin, hot spots', 'Varies'],
        ['Looks new for years', '✓ Hard, corrosion resistant', '✗ Dents, discolours', 'Scratches']],
      read: ['Is hard anodised cookware safe?', 'is-hard-anodised-cookware-safe'] },
    zest: { eb: 'Why Zest', h: 'Not your ordinary non-stick', cols: ['Vinod Zest', 'Cheap non-stick'],
      rows: [['Coating', '✓ Triple-layer, scratch resistant', 'Thin coat, peels in months'],
        ['Metal spoon', '✓ On most Zest pieces', '✗'],
        ['PFOA & heavy metals', '✓ Free', 'Often not stated'],
        ['Base', '✓ Thick aluminium, 3\u20135 mm', 'Thin, warps'],
        ['Warranty', '12\u201324 months', '—']],
      read: ['Make your non-stick last 3x longer', 'make-your-non-stick-cookware-last-3x-longer-care-and-use-tips'] },
    ceravit: { eb: 'Why Ceravit ceramic', h: 'Ceramic vs Teflon-type non-stick', cols: ['Vinod Ceravit', 'PTFE non-stick', 'Cast iron'],
      rows: [['Coating', '✓ Natural-mineral ceramic (NMAC), 3 layers', 'PTFE coating', 'No coating'],
        ['PFAS / PFOA', '✓ 100% toxin-free', '✗ Can break down at high heat', '✓'],
        ['Oil', '✓ Up to 75% less', 'Less', 'Needs oiling'],
        ['Weight & care', '✓ Light, dishwasher safe', 'Light', '✗ Heavy, needs seasoning'],
        ['Gas + induction', '✓ Induction, electric, gas', 'Varies', 'Mostly gas']],
      read: ['Ceravit: a healthier ceramic choice', 'ceravit-cookware-a-healthier-ceramic-choice-for-modern-indian-kitchens'] },
    ferona: { eb: 'Why Ferona', h: 'Cast iron without the hassle', cols: ['Vinod Ferona', 'Traditional cast iron', 'Non-stick'],
      rows: [['Seasoning', '✓ None needed', '✗ Regular seasoning', 'None'],
        ['Weight', '✓ Engineered lighter', '✗ Heavy', 'Light'],
        ['Rust', '✓ Rust-free surface', '✗ Rusts without care', '—'],
        ['Coating', '✓ No synthetic coating', '✓', '✗ Coating wears'],
        ['Cooktops', '✓ Gas, induction, oven', 'Mostly gas', 'Varies'],
        ['Warranty', '60 months', '—', '—']],
      read: ['The Ferona revolution', 'the-ferona-revolution-cast-iron-cooking-made-easy-for-modern-kitchens'] },
    legacy: { eb: 'Why Legacy cast iron', h: 'Cast iron vs non-stick tawa', cols: ['Vinod Legacy', 'Non-stick tawa'],
      rows: [['Coating', '✓ None, toxin-free inside and out', '✗ Coating wears over time'],
        ['Heat for dosa & paratha', '✓ Holds steady high heat', 'Less heat retention'],
        ['Seasoning', '✓ Pre-seasoned', 'None'],
        ['Lasts', '✓ Generations, lifetime warranty', 'Replaced when coating goes'],
        ['Iron in food', '✓ Can add iron', '—']],
      read: ['Cast iron tawa vs non-stick tawa', 'choosing-the-best-cast-iron-tawa-vs-non-stick-tawa'] },
    freya: { eb: 'Why Freya', h: 'Cast iron, now rust-resistant', cols: ['Vinod Freya', 'Bare cast iron', 'Non-stick'],
      rows: [['Surface', '✓ Titanium-enamelled cast iron', 'Bare iron', 'Coating'],
        ['Rust', '✓ Rust-resistant', '✗ Rusts without oiling', '—'],
        ['PFAS', '✓ PFAS-free', '✓', 'Check label'],
        ['Heat', '✓ Steady heat for gravies', 'Steady heat', 'Less retention']],
      read: ['Cast iron vs triply vs non-stick', 'cast-iron-vs-triply-vs-non-stick-which-is-the-best-cookware-for-indian-cooking'] },
    hexashield: { eb: 'Why HexaShield', h: 'Steel strength, non-stick ease', cols: ['Vinod HexaShield', 'Plain steel', 'Regular non-stick'],
      rows: [['Food release', '✓ Non-stick valleys', '✗ Sticks without technique', '✓'],
        ['Searing & browning', '✓ Steel hexagon peaks', '✓', '✗ Weak'],
        ['Metal spatula', '✓ Peaks protect the coating', '✓', '✗'],
        ['Body', '✓ SAS triply, induction ready', 'Varies', 'Aluminium'],
        ['Dishwasher safe', '✓ (glass lid by hand)', '✓', 'Varies']],
      read: ['Why SAS Pro is not just another non-stick', 'why-sas-pro-is-not-just-another-non-stick-pan'] }
  };
  B.hanos = B.anodised; B.castiron = B.legacy;
  var blk = isCooker ? B.cooker : B[R[0]]; if (!blk) return;

  /* ------------------------------------------------------------ chooser data (live product data) */
  function specs(list) {
    var o = { price: Infinity, w: {}, ind: 0, dish: 0, nodish: 0, metal: 0, n: list.length, cheapest: null };
    list.forEach(function (p) {
      var t = txt(p), av = p.variants.filter(function (v) { return v.available; }); if (!av.length) av = p.variants;
      var pr = Math.min.apply(null, av.map(function (v) { return parseFloat(v.price); }));
      if (pr < o.price) { o.price = pr; o.cheapest = p; }
      var sp = SPEC[p.handle];
      if (sp) {
        if (sp[0]) { var k = sp[0] === 'Lifetime' ? 'Lifetime' : sp[0]; o.w[k] = (o.w[k] || 0) + 1; }
        if (sp[1]) o.ind++; if (sp[2] === 'yes') o.dish++; else if (sp[2] === 'no') o.nodish++; if (sp[3]) o.metal++;
      } else {
        var m = t.match(/warranty details\s*(\d+)\s*(months?|years?)/) || t.match(/(\d+)[- ]month warranty/) || (/lifetime warranty/.test(t) ? ['', 'L'] : null);
        if (m) { var k2 = m[1] === 'L' ? 'Lifetime' : (/year/.test(m[2] || '') ? m[1] * 12 : +m[1]) + '-month'; o.w[k2] = (o.w[k2] || 0) + 1; }
        if (/induction/i.test(p.title) || /induction (compatible|friendly)/.test(t)) o.ind++;
        if (/dishwasher safe\s*yes/.test(t)) o.dish++; else if (/dishwasher safe\s*no/.test(t)) o.nodish++;
        if (/metal spoon|metal spatula/.test(t)) o.metal++;
      }
    });
    return o;
  }
  var BEST = { triply: 'Gravies, tomato & tamarind dishes', ceravit: 'Low-oil eggs, cheela, dosa', ferona: 'Dosa & paratha, no seasoning', legacy: 'Traditional dosa, lifetime use', freya: 'Slow gravies, table serving', hexashield: 'Searing + easy release', zest: 'Budget non-stick breakfasts', hanos: 'Durable non-stick', anodised: 'Budget, quick roti & paratha', castiron: 'High-heat cooking', sas: 'Everyday boiling, tea, milk' };
  var LIDS = [['inner', /inner lid/i, 'Inner lid', 'Opens only when pressure drops; compact'], ['outer', /outer lid/i, 'Outer lid', 'Quick to open and close'], ['deep', /deep pan/i, 'Deep pan', 'Doubles as a kadai'], ['handi', /handi/i, 'Handi', 'Wider base, more serving space'], ['magic', /magic|splendid/i, '3-in-1 / glass lid', 'Cook and serve with a glass lid']];
  function groups() {
    var same = PRODS.filter(function (p) { return p.product_type === me.product_type && !/spare/i.test(p.product_type || ''); }), g = {};
    if (isCooker) {
      same.forEach(function (p) { if (/combo/i.test(p.title)) return; for (var i = 0; i < LIDS.length; i++) if (LIDS[i][1].test(p.title)) { (g[LIDS[i][0]] = g[LIDS[i][0]] || { key: LIDS[i][0], name: LIDS[i][2], best: LIDS[i][3], list: [] }).list.push(p); break; } });
    } else {
      same.forEach(function (p) { var r = rangeOf(p); if (!r) return; var k = r[0] === 'hanos' ? 'hanos' : r[0]; (g[k] = g[k] || { key: k, name: r[2], best: BEST[k] || '', list: [] }).list.push(p); });
    }
    var out = Object.keys(g).map(function (k) { var x = g[k]; x.s = specs(x.list); return x; }).filter(function (x) { return isFinite(x.s.price); });
    out.sort(function (a, b) { return a.s.price - b.s.price; });
    return out;
  }
  var curKey = isCooker ? ((LIDS.filter(function (l) { return l[1].test(me.title); })[0] || [''])[0]) : (R[0] === 'hanos' ? 'hanos' : R[0]);
  var G = groups();

  /* ------------------------------------------------------------ render */
  var css = [
    '#kcmp{max-width:1200px;margin:0 auto;padding:28px 16px 8px;font-family:var(--font-body-family,Lato),sans-serif;color:#1a1a1a}',
    '#kcmp .kc-eb{display:block;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#B71C1C;margin-bottom:4px}',
    '#kcmp h2{margin:0 0 4px;font-size:22px;line-height:1.25;font-weight:800;letter-spacing:0}',
    '#kcmp .kc-sub{margin:0 0 14px;color:#6b6460;font-size:13.5px}',
    '.kc-tw{position:relative;overflow-x:auto;border:1px solid #efe3d8;border-radius:14px;background:#fff;scrollbar-width:thin}',
    '.kc-t{width:100%;border-collapse:separate;border-spacing:0;font-size:13px;min-width:var(--kc-min,0)}',
    '.kc-t th,.kc-t td{padding:11px 10px;text-align:center;vertical-align:middle;border-bottom:1px solid #f3ebe3;line-height:1.3}',
    '.kc-t tr:last-child td{border-bottom:0}',
    '.kc-t th{font-size:12px;font-weight:800;color:#4a423d;background:#fbf7f3}',
    '.kc-t th:first-child,.kc-t td:first-child{position:sticky;left:0;z-index:1;text-align:left;background:#fff;font-weight:700;width:30%;min-width:112px;box-shadow:1px 0 0 #f3ebe3}',
    '.kc-t th:first-child{background:#fbf7f3}',
    '.kc-t .kc-us{background:#FDF1EF;color:#1a1a1a}',
    '.kc-t th.kc-us{background:#B71C1C;color:#fff}',
    '.kc-t td{color:#6b6460}',
    '.kc-t td.kc-us{color:#1a1a1a;font-weight:600}',
    '.kc-y,.kc-n{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;font-size:12px;font-weight:900}',
    '.kc-y{background:#1d8a3a;color:#fff}.kc-n{background:#f3d3cd;color:#B71C1C}',
    '.kc-t td{white-space:normal}.kc-t td .kc-y,.kc-t td .kc-n{margin:0 auto 3px;display:flex}.kc-cell{display:block}',
    '.kc-note{margin:8px 2px 0;font-size:11.5px;color:#8b7f78}.kc-note a{color:#B71C1C;font-weight:700}',
    '.kc-hint{display:none;font-size:11.5px;color:#8b7f78;margin:6px 2px 0}',
    /* chooser */
    '.kc-ch{margin-top:26px}',
    '.kc-ch h3{margin:0 0 10px;font-size:18px;font-weight:800}',
    '.kc-cards{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 10px;scroll-snap-type:x proximity;scrollbar-width:thin}',
    '.kc-card{flex:0 0 200px;display:flex;flex-direction:column;border:1.5px solid #efe3d8;border-radius:14px;background:#fff;overflow:hidden;scroll-snap-align:start;text-decoration:none;color:#1a1a1a;position:relative}',
    '.kc-card.is-cur{border-color:#B71C1C;box-shadow:0 0 0 2px #FDF1EF}',
    '.kc-card img{width:100%;aspect-ratio:4/3;object-fit:cover;background:#f6f1ec;display:block}',
    '.kc-card .kc-tag{position:absolute;top:8px;left:8px;padding:3px 9px;border-radius:999px;background:#B71C1C;color:#fff;font-size:11px;font-weight:800}',
    '.kc-cb{padding:10px 12px 12px;display:flex;flex-direction:column;gap:4px;flex:1;font-size:12.5px}',
    '.kc-cb b{font-size:14px;line-height:1.25}',
    '.kc-cb .kc-p{font-size:15px;font-weight:800}.kc-cb .kc-p small{font-size:11.5px;font-weight:500;color:#6b6460;margin-right:3px}',
    '.kc-cb ul{list-style:none;margin:2px 0 0;padding:0;color:#4a423d}.kc-cb li{display:flex;gap:6px;align-items:flex-start;margin-top:3px}',
    '.kc-cb li i{font-style:normal;color:#1d8a3a;font-weight:900}.kc-cb li i.x{color:#c9bdb3}',
    '.kc-cb .kc-bf{margin-top:auto;padding-top:6px;color:#6b6460;font-size:12px}',
    '.kc-cb .kc-go{margin-top:8px;padding:8px;border-radius:8px;border:1.5px solid #B71C1C;color:#B71C1C;text-align:center;font-weight:800;font-size:12.5px}',
    '.kc-card.is-cur .kc-go{border-color:#ddd;color:#8b7f78}',
    '@media (max-width:749px){#kcmp{padding:22px 12px 4px}#kcmp h2{font-size:19px}.kc-t{font-size:12.5px}.kc-t th,.kc-t td{padding:10px 8px}.kc-hint{display:block}.kc-card{flex-basis:172px}}'
  ].join('\n');
  function cell(v) {
    v = String(v);
    if (v.charAt(0) === '✓') return '<span class="kc-y" aria-label="Yes">✓</span><span class="kc-cell">' + esc(v.slice(1).trim()) + '</span>';
    if (v.charAt(0) === '✗') return '<span class="kc-n" aria-label="No">✕</span><span class="kc-cell">' + esc(v.slice(1).trim()) + '</span>';
    return esc(v);
  }
  function tableHtml() {
    var n = blk.cols.length;
    var minw = n > 3 ? 560 : 0;
    return '<div class="kc-tw" style="--kc-min:' + minw + 'px"><table class="kc-t"><thead><tr><th scope="col"><span class="kc-vh">Compare</span></th>' +
      blk.cols.map(function (c, i) { return '<th scope="col"' + (i === 0 ? ' class="kc-us"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      blk.rows.map(function (r) { return '<tr><th scope="row" style="font-weight:700;color:#1a1a1a;background:#fff;text-align:left">' + esc(r[0]) + '</th>' + r.slice(1).map(function (v, i) { return '<td' + (i === 0 ? ' class="kc-us"' : '') + '>' + cell(v) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div>' + (minw ? '<p class="kc-hint">Swipe the table to see all columns →</p>' : '') +
      '<p class="kc-note">Vinod details from Vinod product specifications. Other columns describe the material in general, not a specific brand. Read more: <a href="' + BLOG + blk.read[1] + '" target="_blank" rel="noopener">' + esc(blk.read[0]) + '</a></p>';
  }
  function chooserHtml() {
    if (G.length < 2) return '';
    var noun = (me.product_type || 'cookware').replace(/s$/, '').toLowerCase();
    if (isCooker) noun = 'pressure cooker';
    return '<div class="kc-ch"><h3>Which ' + esc(noun) + ' is right for you?</h3><div class="kc-cards">' + G.map(function (x) {
      var s = x.s, cur = x.key === curKey, ex = cur ? me : s.cheapest;
      var w = Object.keys(s.w).sort(function (a, b) { return s.w[b] - s.w[a]; })[0];
      var li = function (ok, t) { return '<li><i class="' + (ok ? '' : 'x') + '">' + (ok ? '✓' : '–') + '</i><span>' + t + '</span></li>'; };
      return '<a class="kc-card' + (cur ? ' is-cur' : '') + '" href="/products/' + ex.handle + '"' + (cur ? ' aria-current="page"' : '') + '>' + (cur ? '<span class="kc-tag">You\u2019re viewing</span>' : '') +
        '<img src="' + esc(img(ex.images[0], 400)) + '" alt="" loading="lazy"><div class="kc-cb"><b>' + esc(x.name) + '</b><span class="kc-p"><small>From</small>' + inr(s.price) + '</span><ul>' +
        li(!!w, w ? (w === 'Lifetime' ? 'Lifetime warranty' : w + ' warranty') : 'Warranty not stated') +
        li(s.ind === s.n, s.ind === s.n ? 'Gas + induction' : s.ind ? 'Some induction' : 'Gas only') +
        li(s.dish === s.n, s.dish === s.n ? 'Dishwasher safe' : s.nodish === s.n ? 'Hand wash' : s.dish ? 'Mostly dishwasher safe' : 'Check care label') +
        (s.metal ? li(true, 'Metal-spoon safe') : '') +
        '</ul><span class="kc-bf">Best for: ' + esc(x.best) + '</span><span class="kc-go">' + (cur ? 'This product' : 'View ' + esc(x.name.split(' (')[0])) + '</span></div></a>';
    }).join('') + '</div></div>';
  }
  function mount() {
    if (document.getElementById('kcmp')) return true;
    var main = document.querySelector('.product__info-container'); if (!main) return false;
    var sec = main.closest('.shopify-section'); if (!sec) return false;
    var strip = document.querySelector('.vinod-trust-bar'); var after = strip ? (strip.closest('.shopify-section') || strip) : sec;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var w = document.createElement('section'); w.id = 'kcmp'; w.setAttribute('aria-labelledby', 'kcmp-h');
    w.innerHTML = '<span class="kc-eb">' + esc(blk.eb) + '</span><h2 id="kcmp-h">' + esc(blk.h) + '</h2><p class="kc-sub">How this compares with the other options in your kitchen.</p>' + tableHtml() + chooserHtml();
    var wrap = document.createElement('div'); wrap.className = 'shopify-section kcmp-sec'; wrap.appendChild(w);
    after.parentNode.insertBefore(wrap, after.nextSibling);
    var row = w.querySelector('.kc-cards'), cur = w.querySelector('.kc-card.is-cur');   // bring the current range into view
    if (row && cur) row.scrollLeft = Math.max(0, cur.offsetLeft - row.offsetLeft - 12);
    return true;
  }
  window.VinodCompare = { range: R[0], block: blk, groups: G };
  function init() { if (!mount()) { var n = 0, t = setInterval(function () { if (mount() || ++n > 20) clearInterval(t); }, 300); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
