/* Vinod — brand-led education sections (mockup), built from Vinod's own pages:
 *  - "Only at Vinod": signature technologies (About Us: triply-bonded bases, toxin-free coatings; Freya TREON, Legacy pre-seasoned, Magic 3-in-1)
 *  - "Cast iron vs triply vs non-stick" (blog: cast-iron-vs-triply-vs-non-stick-which-is-the-best-cookware-for-indian-cooking)
 *  - "The cast iron edit": why cast iron + Legacy / Freya / Ferona products
 *  - "How to choose a tawa" (blog: best-tawa-for-indian-cooking) — home and tawa collection pages
 *  - "Cook along with our chefs": recipe videos from /pages/recipe, each tagged to the product used
 * Home sections mount into #kl-*-slot placeholders created by home.js. */
(function () {
  'use strict';
  var M = window.KraftMock, VM = window.KraftVariantModal;
  if (!M) return;
  var RED = '183,28,28';
  var P = {}; (M.products || []).forEach(function (p) { P[p.handle] = p; });
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function img(src, w) { if (!src) return ''; src = src.replace(/^\/\//, 'https://'); return src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }
  function cents(x) { return Math.round(parseFloat(x || 0) * 100); }
  function avail(p) { return p.variants.filter(function (v) { return v.available; }); }
  function first(p) { return avail(p)[0] || p.variants[0]; }
  function multi(p) { return p.variants.length > 1 && !/default title/i.test(p.variants[0].title); }
  function minP(p) { var vs = avail(p).length ? avail(p) : p.variants; return Math.min.apply(null, vs.map(function (v) { return cents(v.price); })); }
  function money(c) { return M.money ? M.money(c).replace(/\.00$/, '') : '₹' + Math.round(c / 100); }
  function from(list) { var ps = list.map(function (h) { return P[h]; }).filter(Boolean); return ps.length ? Math.min.apply(null, ps.map(minP)) : 0; }

  var css = [
    '.kl{font-family:var(--font-body-family,Lato),sans-serif;color:#1a1a1a}',
    '.kl *{box-sizing:border-box}',
    '.kl-h{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:18px}',
    '.kl-eb{display:block;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:rgb(' + RED + ');margin-bottom:6px}',
    '.kl-h h2{margin:0;font-size:32px;line-height:1.15;font-weight:800;text-transform:uppercase;color:rgb(' + RED + ')}',
    '.kl-h p{margin:6px 0 0;font-size:15px;color:#5b504a;max-width:680px}',
    '.kl-h a{flex:0 0 auto;font-size:14px;font-weight:700;color:rgb(' + RED + ');text-decoration:underline;text-underline-offset:3px}',
    '.kl-trk{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding-bottom:4px}',
    '.kl-trk::-webkit-scrollbar{display:none}',
    /* mini product row */
    '.kl-mp{min-width:0;overflow:hidden;display:flex;align-items:center;gap:10px;padding:8px;border:1px solid #f0e3e0;background:#fff;border-radius:12px}',
    '.kl-mp img{width:52px;height:52px;object-fit:cover;border-radius:8px;flex:0 0 52px}',
    '.kl-mp a{flex:1;min-width:0;text-decoration:none;color:#1a1a1a;font-size:13px;line-height:1.3}',
    '.kl-mp a b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.kl-mp a span{font-weight:700}.kl-mp a s{color:#8b8580;font-weight:400;margin-left:5px;font-size:12px}',
    '.kl-mp button{flex:0 0 auto;height:36px;padding:0 12px;border:0;background:rgb(' + RED + ');color:#fff;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;border-radius:0}',
    /* signature tech */
    '.kl-tech{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}',
    '.kl-tc{display:flex;flex-direction:column;border:1px solid #efdfdb;border-radius:16px;overflow:hidden;background:#fff;text-decoration:none!important;color:#1a1a1a!important}',
    '.kl-tc>i{display:block;aspect-ratio:4/3;background:#f6eeec;overflow:hidden}',
    '.kl-tc>i img{width:100%;height:100%;object-fit:cover;transition:transform .3s}',
    '.kl-tc:hover>i img{transform:scale(1.04)}',
    '.kl-tc>div{padding:14px;display:flex;flex-direction:column;gap:6px;flex:1}',
    '.kl-tc em{font-style:normal;align-self:flex-start;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:rgb(' + RED + ');background:rgba(' + RED + ',.08);padding:3px 8px;border-radius:999px}',
    '.kl-tc b{font-size:16px;line-height:1.25}',
    '.kl-tc p{margin:0;font-size:13px;line-height:1.5;color:#5b504a;flex:1}',
    '.kl-tc small{font-size:13px;font-weight:700;color:#1a1a1a}',
    /* compare */
    '.kl-cmp{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}',
    '.kl-cc{border:1px solid #efdfdb;border-radius:18px;background:#fff;overflow:hidden;display:flex;flex-direction:column}',
    '.kl-cc-h{display:flex;align-items:center;gap:12px;padding:16px;background:rgba(' + RED + ',.05);border-bottom:1px solid #f1e4e1}',
    '.kl-cc-h img{width:64px;height:64px;border-radius:12px;object-fit:cover;flex:0 0 64px;background:#fff}',
    '.kl-cc-h b{display:block;font-size:18px}.kl-cc-h span{font-size:12.5px;color:#6b5f58}',
    '.kl-cc dl{margin:0;padding:6px 16px 4px;flex:1}',
    '.kl-cc dt{margin-top:10px;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#8a7d77}',
    '.kl-cc dd{margin:3px 0 0;font-size:13.5px;line-height:1.5;color:#2d2623}',
    '.kl-cc-f{padding:12px 16px 16px}',
    '.kl-cc-f a{display:flex;align-items:center;justify-content:center;height:44px;border:1.5px solid rgb(' + RED + ');color:rgb(' + RED + ');font-weight:700;font-size:14px;text-decoration:none}',
    '.kl-verdict{margin-top:16px;display:grid;grid-template-columns:repeat(4,1fr);gap:10px}',
    '.kl-verdict div{background:#fff;border:1px dashed #e2c9c3;border-radius:12px;padding:12px;font-size:13px;line-height:1.45}',
    '.kl-verdict b{display:block;color:rgb(' + RED + ');font-size:12px;letter-spacing:.04em;text-transform:uppercase;margin-bottom:3px}',
    /* cast iron */
    '.kl-iron{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:28px;align-items:start}',
    '.kl-iron-hero{position:relative;border-radius:18px;overflow:hidden;background:#1d1a19;min-height:340px;color:#fff;display:flex;align-items:flex-end}',
    '.kl-iron-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.55}',
    '.kl-iron-hero div{position:relative;padding:22px}',
    '.kl-iron-hero b{display:block;font-size:24px;line-height:1.2;margin-bottom:10px}',
    '.kl-iron-hero ul{margin:0;padding:0;list-style:none;display:grid;gap:7px;font-size:14px;line-height:1.4}',
    '.kl-iron-hero li:before{content:"✓";display:inline-block;width:20px;color:#ffb4a8;font-weight:800}',
    '.kl-iron-r{display:grid;gap:14px;min-width:0}',
    '.kl-iron-tabs{display:flex;gap:8px;flex-wrap:wrap}',
    '.kl-iron-tabs button{height:38px;padding:0 16px;border:1px solid #e5cfca;background:#fff;color:#1a1a1a;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;border-radius:999px}',
    '.kl-iron-tabs button[aria-selected=true]{background:rgb(' + RED + ');border-color:rgb(' + RED + ');color:#fff}',
    '.kl-iron-note{font-size:13.5px;line-height:1.5;color:#5b504a;margin:0}',
    '.kl-iron-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}',
    '.kl-care{display:flex;gap:10px;flex-wrap:wrap;font-size:12.5px;color:#5b504a}',
    '.kl-care span{background:#fff;border:1px solid #efdfdb;border-radius:999px;padding:6px 12px}',
    /* tawa guide */
    '.kl-tw{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}',
    '.kl-tw-c{min-width:0;overflow:hidden;border:1px solid #efdfdb;border-radius:16px;background:#fff;padding:16px;display:flex;flex-direction:column;gap:10px}',
    '.kl-tw-c svg{width:100%;height:56px;color:rgb(' + RED + ')}',
    '.kl-tw-c b{font-size:16px}.kl-tw-c p{margin:0;font-size:13px;line-height:1.5;color:#5b504a}',
    '.kl-tw-c .kl-mp{margin-top:auto}',
    '.kl-tw-tips{margin-top:14px;display:grid;grid-template-columns:repeat(4,1fr);gap:10px}',
    '.kl-tw-tips div{background:rgba(' + RED + ',.04);border-radius:12px;padding:12px;font-size:13px;line-height:1.45;color:#3a302b}',
    '.kl-tw-tips b{display:block;font-size:13.5px;color:#1a1a1a;margin-bottom:2px}',
    /* recipes */
    '.kl-rc{flex:0 0 300px;scroll-snap-align:start;border:1px solid #efdfdb;border-radius:16px;overflow:hidden;background:#fff;display:flex;flex-direction:column}',
    '.kl-rc-v{position:relative;display:block;width:100%;aspect-ratio:16/9;border:0;padding:0;background:#000;cursor:pointer}',
    '.kl-rc-v img{width:100%;height:100%;object-fit:cover;display:block}',
    '.kl-rc-v span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:56px;height:56px;border-radius:50%;background:rgba(183,28,28,.92);display:flex;align-items:center;justify-content:center}',
    '.kl-rc-v span:after{content:"";margin-left:4px;border-left:16px solid #fff;border-top:10px solid transparent;border-bottom:10px solid transparent}',
    '.kl-rc-v iframe{position:absolute;inset:0;width:100%;height:100%;border:0}',
    '.kl-rc-b{padding:12px 14px 14px;display:flex;flex-direction:column;gap:8px;flex:1}',
    '.kl-rc-b small{font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:rgb(' + RED + ')}',
    '.kl-rc-b b{font-size:15px;line-height:1.3}',
    '.kl-rc-b p{margin:0;font-size:12.5px;line-height:1.45;color:#6b5f58;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.kl-rc-b .kl-mp{margin-top:auto}',
    '.kl-rc-tag{font-size:11px;font-weight:700;color:#6b5f58;letter-spacing:.04em;text-transform:uppercase;margin-top:auto}',
    '@media (max-width:1100px){.kl-tech{grid-template-columns:repeat(3,minmax(0,1fr))}}',
    '@media (max-width:749px){',
    '.kl-h{flex-direction:column;align-items:flex-start;gap:8px}.kl-h h2{font-size:24px}.kl-h p{font-size:14px}',
    '.kl-tech{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -14px;padding:0 14px;gap:12px}',
    '.kl-tech::-webkit-scrollbar{display:none}',
    '.kl-tc{flex:0 0 72%;scroll-snap-align:start}',
    '.kl-cmp{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -14px;padding:0 14px;gap:12px}',
    '.kl-cmp::-webkit-scrollbar{display:none}',
    '.kl-cc{flex:0 0 86%;scroll-snap-align:start}',
    '.kl-verdict{grid-template-columns:1fr 1fr}',
    '.kl-iron{grid-template-columns:minmax(0,1fr);gap:16px}.kl-iron-hero{min-height:260px}.kl-iron-grid{grid-template-columns:minmax(0,1fr)}',
    '.kl-tw{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -14px;padding:0 14px;gap:12px}',
    '.kl-tw::-webkit-scrollbar{display:none}',
    '.kl-tw-c{flex:0 0 80%;scroll-snap-align:start}',
    '.kl-tw-tips{grid-template-columns:1fr 1fr}',
    '.kl-trk{margin:0 -14px;padding:0 14px 4px;gap:12px}.kl-rc{flex-basis:82%}',
    '}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function mini(h, label) {
    var p = P[h]; if (!p) return '';
    var v = first(p), m = multi(p), was = cents(v.compare_at_price), now = cents(v.price);
    return '<div class="kl-mp"><img src="' + esc(img(p.images[0], 120)) + '" alt="" loading="lazy"><a href="/products/' + p.handle + '"><b>' + esc(label || p.title.replace(/^Vinod\s+/, '')) + '</b>' + (m ? 'From ' : '') + '<span>' + money(m ? minP(p) : now) + '</span>' + (was > now ? '<s>' + money(was) + '</s>' : '') + '</a>' +
      '<button type="button" data-kl-add="' + esc(p.handle) + '">' + (m ? 'Choose' : 'Add') + '</button></div>';
  }
  function head(eb, h, p, link) { return '<div class="kl-h"><div><span class="kl-eb">' + eb + '</span><h2>' + h + '</h2>' + (p ? '<p>' + p + '</p>' : '') + '</div>' + (link || '') + '</div>'; }

  /* ------------------------------------------------------------ 1. only at Vinod */
  var TECH = [
    ['Platinum Triply', 'Triply SAS technology', 'Steel, an aluminium core and an induction-ready steel base, bonded together for even, burn-free cooking with no coating.', '/collections/triply-platinum-sas-pro-website', ['vinod-platinum-triply-kadai', 'vinod-platinum-triply-outer-lid-pressure-cooker', 'vinod-platinum-sas-pro-frypan', 'vinod-platinum-sas-pro-concave-tawa']],
    ['Freya Cast Iron', 'Titanium-enamelled · TREON', 'Cast iron\'s heat with a titanium-enamelled TREON coating that is rust-resistant and PFAS-free.', '/collections/freya', ['vinod-freya-kadai', 'vinod-freya-dosa-tawa', 'vinod-freya-roti-tawa', 'vinod-freya-frypan']],
    ['Legacy Cast Iron', 'Pre-seasoned', 'Traditional cast iron that comes pre-seasoned, ready to cook and better with every use.', '/collections/cast-iron', ['vinod-legacy-kadai', 'vinod-legacy-dosa-tawa', 'vinod-legacy-frypan', 'vinod-legacy-roti-tawa']],
    ['Magic Pressure Cooker', '3-in-1 lids', 'One cooker, three interchangeable lids: pressure cook, keep an eye on your food, or strain excess water.', '/products/vinod-18-8-magic-pressure-cooker', ['vinod-18-8-magic-pressure-cooker']],
    ['Ceravit Ceramic', 'Ceramic-coated', 'Low-oil ceramic cooking in designer colours that go from stove to table.', '/collections/ceravit', ['vinod-ceravit-dosa-tawa-washed-stone', 'vinod-ceravit-deep-kadai-washed-stone', 'vinod-ceravit-frypan-ceragreen']]
  ];
  function techHtml() {
    return '<div class="kl">' + head('Only at Vinod', 'Our signature technologies', 'Six decades of R&amp;D in one line-up: what makes Vinod different from regular cookware.', '<a href="/pages/about-us">Our story</a>') +
      '<div class="kl-tech">' + TECH.map(function (t) {
        var p = P[t[4][0]] || P[t[4][1]]; var f = from(t[4]);
        return '<a class="kl-tc" href="' + t[3] + '"><i>' + (p ? '<img src="' + esc(img(p.images[0], 500)) + '" alt="" loading="lazy">' : '') + '</i><div><em>' + esc(t[1]) + '</em><b>' + esc(t[0]) + '</b><p>' + esc(t[2]) + '</p>' + (f ? '<small>From ' + money(f) + ' →</small>' : '') + '</div></a>';
      }).join('') + '</div></div>';
  }

  /* ------------------------------------------------------------ 2. cast iron vs triply vs non-stick */
  var CMP = [
    ['Cast iron', 'Legacy · Freya · Ferona', 'vinod-legacy-kadai', [
      ['How it cooks', 'Holds heat and stays hot longest. Made for high-heat and slow cooking.'],
      ['Best for', 'Dosas, parathas, tikkis, bhindi, aloo fry, tadka and slow-simmered dal.'],
      ['Good to know', 'Heavy. Freya\'s enamelled TREON coating is rust-resistant and PFAS-free; Legacy comes pre-seasoned.']
    ], '/collections/cast-iron', 'Shop cast iron'],
    ['Triply steel', 'Platinum · SAS Pro · Luxe', 'vinod-platinum-triply-kadai', [
      ['How it cooks', 'Aluminium core between steel layers spreads heat evenly and reacts fast to the flame.'],
      ['Best for', 'Gravies and tomato dishes: paneer makhani, rajma, chole, sambhar, masalas.'],
      ['Good to know', 'No coating, safe with acidic food and steel ladles, works on gas and induction.']
    ], '/collections/triply-platinum-sas-pro-website', 'Shop triply'],
    ['Non-stick', 'Zest · Hanos · Ceravit', 'vinod-zest-marbilo-concave-tawa', [
      ['How it cooks', 'Food releases easily with very little oil. Best on low to medium heat.'],
      ['Best for', 'Omelettes, cheelas, pancakes and quick low-oil breakfasts.'],
      ['Good to know', 'Use wooden or silicone spatulas to protect the coating. Cleans in seconds.']
    ], '/collections/non-stick', 'Shop non-stick']
  ];
  var VERDICT = [['Dosas & parathas', 'Cast iron tawa'], ['Dal tadka & slow curries', 'Cast iron kadai'], ['Gravies & everyday cooking', 'Triply'], ['Quick low-oil breakfasts', 'Non-stick']];
  function cmpHtml() {
    return '<div class="kl">' + head('Which material?', 'Cast iron vs triply vs non-stick', 'Each one is best at something different. Most Indian kitchens do best with a mix.', '<a href="https://vinodcookware.com/blogs/articles/cast-iron-vs-triply-vs-non-stick-which-is-the-best-cookware-for-indian-cooking" target="_blank" rel="noopener">Read the full guide</a>') +
      '<div class="kl-cmp">' + CMP.map(function (c) {
        var p = P[c[2]];
        return '<div class="kl-cc"><div class="kl-cc-h">' + (p ? '<img src="' + esc(img(p.images[0], 160)) + '" alt="">' : '') + '<div><b>' + c[0] + '</b><span>' + c[1] + '</span></div></div>' +
          '<dl>' + c[3].map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>' +
          '<div class="kl-cc-f"><a href="' + c[4] + '">' + c[5] + ' →</a></div></div>';
      }).join('') + '</div>' +
      '<div class="kl-verdict">' + VERDICT.map(function (v) { return '<div><b>' + v[0] + '</b>' + v[1] + '</div>'; }).join('') + '</div></div>';
  }

  /* ------------------------------------------------------------ 3. cast iron edit */
  var IRON = {
    legacy: ['Legacy', 'Pre-seasoned cast iron, ready to use from day one. The classic choice for dosas and tadka.', ['vinod-legacy-dosa-tawa', 'vinod-legacy-kadai', 'vinod-legacy-roti-tawa', 'vinod-legacy-frypan', 'vinod-legacy-paniyarakkal', 'vinod-legacy-flat-multi-tawa']],
    freya: ['Freya', 'Titanium-enamelled cast iron with TREON coating: rust-resistant, PFAS-free and easier to care for.', ['vinod-freya-dosa-tawa', 'vinod-freya-kadai', 'vinod-freya-roti-tawa', 'vinod-freya-frypan', 'vinod-freya-tadka-pan', 'vinod-freya-appam-pan']],
    ferona: ['Ferona', 'Induction-friendly cast iron for searing, grilling and appam, with lids for slow cooking.', ['vinod-ferona-dosa-tawa', 'vinod-ferona-kadai', 'vinod-ferona-frypan', 'vinod-ferona-grill-pan', 'vinod-ferona-roti-tawa', 'vinod-ferona-appachetty']]
  };
  function ironHtml() {
    var hero = P['vinod-legacy-dosa-tawa'] || P['vinod-freya-kadai'];
    return '<div class="kl">' + head('The cast iron edit', 'Cook the way your nani did', 'Cast iron is India\'s oldest cookware for a reason. Vinod makes it three ways.', '<a href="/collections/cast-iron">Shop all cast iron</a>') +
      '<div class="kl-iron"><div class="kl-iron-hero">' + (hero ? '<img src="' + esc(img(hero.images[0], 900)) + '" alt="" loading="lazy">' : '') + '<div><b>Why cast iron?</b><ul>' +
      '<li>Holds heat for crisp dosas and evenly cooked parathas</li><li>Naturally adds iron to your food</li><li>Gets better with every use and lasts generations</li><li>Goes from high-heat searing to slow-simmered dal</li></ul></div></div>' +
      '<div class="kl-iron-r"><div class="kl-iron-tabs" role="tablist">' + Object.keys(IRON).map(function (k, i) { return '<button type="button" role="tab" data-kl-iron="' + k + '" aria-selected="' + (i ? 'false' : 'true') + '">' + IRON[k][0] + '</button>'; }).join('') + '</div>' +
      '<p class="kl-iron-note" id="kl-iron-note"></p><div class="kl-iron-grid" id="kl-iron-grid"></div>' +
      '<div class="kl-care"><span>Let it cool before washing</span><span>Dry fully on the flame</span><span>Wipe with a little oil</span></div></div></div></div>';
  }
  function renderIron(k) {
    var n = document.getElementById('kl-iron-note'), g = document.getElementById('kl-iron-grid'); if (!n || !g) return;
    n.textContent = IRON[k][1];
    g.innerHTML = IRON[k][2].map(function (h) { return mini(h); }).join('');
  }

  /* ------------------------------------------------------------ 4. how to choose a tawa */
  var SV = {
    concave: '<svg viewBox="0 0 120 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M10 12c20 22 80 22 100 0"/><path d="M60 30v6"/></svg>',
    flat: '<svg viewBox="0 0 120 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M8 22h104"/><path d="M8 22c0 4 4 6 8 6h88c4 0 8-2 8-6"/></svg>',
    multi: '<svg viewBox="0 0 120 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M8 20h92"/><path d="M8 20c0 5 4 7 8 7h76c4 0 8-2 8-7"/><path d="M100 20h14"/></svg>'
  };
  var TAWA = [
    ['concave', 'Concave tawa', 'Curves inward so rotis stay centred on the flame. Pick it if you make rotis and phulkas every day.', 'vinod-platinum-sas-pro-concave-tawa'],
    ['flat', 'Flat tawa', 'A wide, even surface for dosas, uttapams, cheelas and large parathas.', 'vinod-legacy-dosa-tawa'],
    ['multi', 'Flat multi-purpose tawa', 'One tawa for rotis and dosas. Pick it if you want a single tawa for everything.', 'vinod-platinum-sas-pro-flat-multi-tawa']
  ];
  var TIPS = [['Thickness', 'A thick base spreads heat evenly and won\'t warp. Thin tawas get hot spots.'], ['Material', 'Cast iron for crisp dosas, triply for even heat with no coating, non-stick for low oil.'], ['Induction', 'Cooking on induction, now or later? Choose a tawa marked Induction Friendly.'], ['Care', 'Let it cool before washing. Dry cast iron and wipe it with a little oil.']];
  function tawaHtml(onPlp) {
    return '<div class="kl">' + head('Buying guide', 'How to choose the right tawa', 'Start with what you cook most: rotis, dosas or both.', '<a href="https://vinodcookware.com/blogs/articles/best-tawa-for-indian-cooking" target="_blank" rel="noopener">Read the full guide</a>') +
      '<div class="kl-tw">' + TAWA.map(function (t) { return '<div class="kl-tw-c">' + SV[t[0]] + '<b>' + t[1] + '</b><p>' + t[2] + '</p>' + mini(t[3]) + '</div>'; }).join('') + '</div>' +
      '<div class="kl-tw-tips">' + TIPS.map(function (t) { return '<div><b>' + t[0] + '</b>' + t[1] + '</div>'; }).join('') + '</div>' +
      (onPlp ? '' : '<div style="margin-top:14px"><a class="kh-btn kh-btn--sec" href="/collections/tawa-2">Shop all tawas</a></div>') + '</div>';
  }

  /* ------------------------------------------------------------ 5. recipes with tagged products */
  var RECIPES = [
    ['rgEHBHOqeGY', 'Chef Nehal', 'Creamy Pesto Pasta', 'Chef Nehal\'s signature pasta, made in the Platinum Luxe triply range.', 'vinod-luxe-triply-kadai', 'Luxe Triply Kadai'],
    ['YA3W4bzonxU', 'Chef Nidhi', 'Hyderabadi Paneer', 'Sears and slow simmers in cast iron, for deep flavour and natural iron.', 'vinod-freya-frypan', 'Freya Cast Iron Frypan'],
    ['IWfYPhfUuWE', 'Chef Prachi', 'Rogan Josh', 'Rich, slow-cooked flavour in a fraction of the time in a triply deep pan cooker.', 'vinod-platinum-triply-deep-pan-pressure-cooker', 'Platinum Triply Deep Pan Cooker'],
    ['iT3bjszb304', 'Chef Nehal', 'Idli Sambar', 'Soft, pillowy idlis with the idli plates and steaming racks of the Multi Kadai.', 'vinod-stainless-steel-multi-kadai', 'Stainless Steel Multi Kadai'],
    ['amuK7F7foCA', 'Chef Nidhi', 'Homemade Burger', 'The perfect patty with less oil and more flavour, seared in a Ferona pan.', 'vinod-ferona-frypan', 'Ferona Frypan']
  ];
  function recipesHtml() {
    return '<div class="kl">' + head('Recipes', 'Cook along with our chefs', 'Watch the recipe, then shop the exact cookware used in it.', '<a href="/pages/recipe">All recipes</a>') +
      '<div class="kl-trk" id="kl-rec-trk">' + RECIPES.map(function (r, i) {
        return '<div class="kl-rc"><button type="button" class="kl-rc-v" data-kl-yt="' + r[0] + '" aria-label="Play ' + esc(r[2]) + ' video"><img src="https://img.youtube.com/vi/' + r[0] + '/hqdefault.jpg" alt="" loading="lazy"><span aria-hidden="true"></span></button>' +
          '<div class="kl-rc-b"><small>' + esc(r[1]) + '</small><b>' + esc(r[2]) + '</b><p>' + esc(r[3]) + '</p><span class="kl-rc-tag">Cooked in</span>' + mini(r[4], r[5]) + '</div></div>';
      }).join('') + '</div></div>';
  }

  /* ------------------------------------------------------------ mount */
  function slot(id, html) { var s = document.getElementById(id); if (s && !s.dataset.done) { s.dataset.done = '1'; s.innerHTML = html; return s; } return null; }
  function mountHome() {
    slot('kl-tech-slot', techHtml());
    slot('kl-cmp-slot', cmpHtml());
    if (slot('kl-iron-slot', ironHtml())) renderIron('legacy');
    slot('kl-tawa-slot', tawaHtml(false));
    slot('kl-rec-slot', recipesHtml());
  }
  function mountTawaPlp() {
    var m = location.pathname.match(/^\/collections\/([^/]+)(?:\/([^/]+))?/); if (!m) return;
    if (!/tawa/.test(m[1] + ' ' + (m[2] || '')) || /^page-\d+$/.test(m[2] || '') || document.getElementById('kl-tawa-plp')) return;
    var grid = document.getElementById('product-grid'); if (!grid) return;
    var sec = grid.closest('.shopify-section');
    var w = document.createElement('section'); w.id = 'kl-tawa-plp'; w.style.cssText = 'max-width:1240px;margin:34px auto 10px;padding:0 20px';
    w.innerHTML = tawaHtml(true);
    sec.parentNode.insertBefore(w, sec.nextSibling);
  }
  mountHome(); mountTawaPlp();
  document.addEventListener('DOMContentLoaded', function () { mountHome(); mountTawaPlp(); });

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-kl-iron]');
    if (t) { t.parentNode.querySelectorAll('[data-kl-iron]').forEach(function (b) { b.setAttribute('aria-selected', b === t ? 'true' : 'false'); }); renderIron(t.dataset.klIron); return; }
    var y = e.target.closest('[data-kl-yt]');
    if (y && !y.querySelector('iframe')) {
      document.querySelectorAll('.kl-rc-v iframe').forEach(function (f) { var b = f.parentNode; b.innerHTML = '<img src="https://img.youtube.com/vi/' + b.dataset.klYt + '/hqdefault.jpg" alt=""><span aria-hidden="true"></span>'; });
      y.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + y.dataset.klYt + '?autoplay=1&rel=0&modestbranding=1" title="Recipe video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      return;
    }
    var a = e.target.closest('[data-kl-add]');
    if (a) {
      var p = P[a.dataset.klAdd]; if (!p || !VM) return;
      if (multi(p)) VM.open(p.handle, a); else VM.add(first(p).id, 1, a);
    }
  });
})();
