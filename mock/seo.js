/* Vinod — collection page SEO block (mockup), last section above the footer.
 *  KNOW MORE    : about this collection (H2 sections with internal links to products, sibling collections and policy pages)
 *  DISCOVER ALL : nested accordions of internal links — Explore more (top categories), Shop by type (sibling collections),
 *                 Shop <this collection> (its products), Shop by series, Shop by occasion
 * Copy is generated from the catalogue and Vinod's own policies; it is draft copy for Vinod's SEO team to refine. */
(function () {
  'use strict';
  var path = location.pathname.replace(/\/$/, '');
  if (!/^\/collections\/[^/]+(\/[^/]+)?$/.test(path) || /\/page-\d+$/.test(path)) return;
  var D = window.__KRAFT_PLP, M = window.KraftMock;
  if (!D || !D.g || !M) return;
  var P = {}; M.products.forEach(function (p) { P[p.handle] = p; });
  var INK = '26,26,26', BROWN = '183,28,28';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cents(x) { return Math.round(parseFloat(x || 0) * 100); }
  function money(c) { return '₹' + Math.round(c / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function short(t) { return String(t).replace(/\s*[|–(].*$/, '').replace(/^Vinod\s+/i, '').trim(); }
  function link(u, t) { return '<a href="' + esc(u) + '">' + esc(t) + '</a>'; }
  function pipes(list) { return list.map(function (x) { return link(x[0], x[1]); }).join(' <span aria-hidden="true">|</span> '); }

  var h1 = document.querySelector('.collection-hero__title, main h1, h1');
  var name = (h1 && h1.textContent.trim()) || document.title.split(/\s+[–|-]\s+/)[0];
  var lname = name.toLowerCase().replace(/\s*\/\s*/g, ' and ').replace(/\s*\(.*\)/, '');
  var here = [].slice.call(document.querySelectorAll('#product-grid a[href*="/products/"]')).map(function (e) { return (e.getAttribute('href').split('/products/')[1] || '').split(/[?#]/)[0]; });
  here = here.filter(function (h, i) { return P[h] && here.indexOf(h) === i; });
  var gi = D.o[path], G = gi != null ? D.g[gi] : null;
  var sibs = G ? G.c.filter(function (c) { return c.u !== path; }) : [];
  var byT = {}; D.g.forEach(function (g) { byT[g.t] = g; });
  var ind = Object.keys(P).filter(function (h) { return /induction/i.test(P[h].title + ' ' + (P[h].tags || []).join(' ')); });

  /* ---------------- KNOW MORE copy */
  var ps = here.map(function (h) { return P[h]; });
  var words = ps.map(function (p) { return p.title.toLowerCase(); }).join(' ');
  var mats = [];
  if (/platinum|triply|sas pro/.test(words)) mats.push('triply stainless steel with an aluminium core');
  if (/cast iron/.test(words)) mats.push('pre-seasoned cast iron');
  if (/hard anodised/.test(words)) mats.push('hard anodised aluminium');
  if (/zest|non-stick|non stick/.test(words)) mats.push('non-stick coated aluminium');
  if (/ceravit|ceramic/.test(words)) mats.push('ceramic-coated aluminium');
  if (!mats.length) mats.push('stainless steel');
  var lo = ps.length ? Math.min.apply(null, ps.map(function (p) { return Math.min.apply(null, p.variants.map(function (v) { return cents(v.price); })); })) : 0;
  var sized = ps.filter(function (p) { return p.variants.length > 1 && !/default title/i.test(p.variants[0].title); }).length;
  var indN = ps.filter(function (p) { return ind.indexOf(p.handle) > -1; }).length;
  var ex = ps.slice(0, 3).map(function (p) { return link('/products/' + p.handle, short(p.title)); });
  var exTxt = ex.length > 2 ? ex[0] + ', ' + ex[1] + ' and ' + ex[2] : ex.join(' and ');

  var know = '<h2>Explore Vinod ' + esc(name) + '</h2>' +
    '<p>' + (ps.length ? 'Vinod\'s ' + esc(lname) + ' range brings together ' + ps.length + ' product' + (ps.length > 1 ? 's' : '') + ' made for everyday Indian kitchens' + (exTxt ? ', including ' + exTxt : '') + '. ' : '') +
    'Each piece is made in ' + (mats.length > 1 ? mats.slice(0, -1).join(', ') + ' or ' + mats[mats.length - 1] : mats[0]) + ', backed by over six decades of Vinod Cookware craftsmanship' + (lo ? ', with prices starting at ' + money(lo) : '') + '.</p>' +
    '<h2>Why buy ' + esc(lname) + ' from Vinod</h2><ul>' +
    '<li>A <a href="/pages/customer-warranty-registration">manufacturer warranty</a> against manufacturing defects – register your product online.</li>' +
    '<li>Free shipping on orders above ₹500. Orders are dispatched in 2–3 business days and delivered in 2–7 business days (<a href="/policies/shipping-policy">shipping policy</a>).</li>' +
    '<li>Returns within 7 days of delivery for manufacturing defects or damage in transit (<a href="/policies/refund-policy">return policy</a>).</li>' +
    (indN ? '<li>' + indN + ' of these work on induction as well as gas. See the <a href="/collections/cookware">full cookware range</a>.</li>' : '') + '</ul>' +
    (sized ? '<h2>Choosing the right size</h2><p>' + (sized === ps.length ? 'Every product here comes' : sized + ' products here come') + ' in more than one size. Open a product and tap <b>Size guide</b> to compare sizes, how many people each one serves and its weight, then add the right one straight from the guide.</p>' : '') +
    '<h2>Caring for your ' + esc(lname) + '</h2><p>Wash with mild detergent and a soft sponge, avoid abrasive scrubbers, and dry thoroughly before storing. Use a dishwasher only if the product is marked dishwasher-safe. Our <a href="/pages/faqs">care guide</a> covers triply, pressure cookers, cast iron and serveware in detail.</p>' +
    (sibs.length ? '<h2>Pairs well with</h2><p>Complete your ' + esc(G.t.toLowerCase()) + ' with ' + sibs.slice(0, 5).map(function (c) { return link(c.u, c.n); }).join(', ') + (sibs.length > 5 ? ' and more from our ' + link(G.u, G.t) + ' range' : '') + '.</p>' : '');

  /* ---------------- DISCOVER ALL groups */
  var groups = [];
  groups.push(['Explore more', D.g.map(function (g) { return [g.u, g.t]; }).concat([['/collections/cookware-sets', 'Cookware Sets'], ['/collections/bestseller-website', 'Bestsellers'], ['/collections/new-arrivals-website', 'New Arrivals'], ['/collections/all', 'All products']])]);
  if (G && sibs.length) groups.push(['Shop by type of ' + G.t.toLowerCase(), sibs.map(function (c) { return [c.u, c.n]; })]);
  if (ps.length) groups.push(['Shop ' + lname, ps.map(function (p) { return ['/products/' + p.handle, short(p.title)]; })]);
  D.g.forEach(function (g) {
    if (G && g.t === G.t) return;
    if (/series/i.test(g.t)) groups.push(['Shop by series', g.c.map(function (c) { return [c.u, c.n]; })]);
    else if (/gift/i.test(g.t)) groups.push(['Shop by occasion', g.c.map(function (c) { return [c.u, c.n]; })]);
    else groups.push(['Shop ' + g.t.toLowerCase(), g.c.map(function (c) { return [c.u, c.n]; })]);
  });

  var css = [
    '.kseo{background:#fff;border-top:1px solid #efe3e0;font-family:var(--font-body-family,Lato),sans-serif;color:rgb(' + INK + ')}',
    '.kseo-in{max-width:1320px;margin:0 auto;padding:12px 40px 28px}',
    '.kseo details{border-bottom:1px solid #e9e4dc}',
    '.kseo summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:22px 0;cursor:pointer;font-size:19px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;color:#111}',
    '.kseo summary::-webkit-details-marker{display:none}',
    '.kseo summary:after{content:"+";font-size:28px;font-weight:400;line-height:1}',
    '.kseo details[open]>summary:after{content:"\\2013"}',
    '.kseo-body{padding:4px 0 26px;font-size:15px;line-height:1.75;color:#333}',
    '.kseo-body h2{margin:22px 0 8px;font-family:inherit!important;font-size:20px;font-weight:700;letter-spacing:.01em;text-transform:uppercase;color:#111;line-height:1.3}',
    '.kseo-body h2:first-child{margin-top:4px}',
    '.kseo-body p{margin:0 0 10px}',
    '.kseo-body ul{margin:0 0 10px;padding-left:20px}',
    '.kseo-body li{margin:0 0 4px;list-style:disc}',
    '.kseo-body a{color:#111;text-decoration:underline;text-underline-offset:3px}',
    '.kseo-body a:hover{color:rgb(' + BROWN + ')}',
    '.kseo-disc{padding:0 0 10px}',
    '.kseo-disc details{border-bottom:1px solid #f0ebe3}',
    '.kseo-disc summary{padding:16px 0;font-size:15px}',
    '.kseo-disc summary:after{font-size:22px}',
    '.kseo-links{padding:0 0 18px;font-size:15px;line-height:1.8;color:#222}',
    '.kseo-links a{color:#222;text-decoration:none}',
    '.kseo-links a:hover{color:rgb(' + BROWN + ');text-decoration:underline}',
    '.kseo-links span{margin:0 4px;color:#777}',
    '@media (max-width:767px){.kseo-in{padding:4px 14px 20px}.kseo summary{font-size:15px;padding:18px 0}.kseo-body{font-size:14px}.kseo-body h2{font-size:16px}.kseo-disc summary{font-size:13px;padding:14px 0}.kseo-links{font-size:13.5px}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var sec = document.createElement('section'); sec.className = 'kseo'; sec.setAttribute('aria-label', 'About ' + name);
  sec.innerHTML = '<div class="kseo-in">' +
    '<details><summary>Know more</summary><div class="kseo-body">' + know + '</div></details>' +
    '<details><summary>Discover all</summary><div class="kseo-disc">' + groups.map(function (g, i) {
      return '<details' + (i === 1 || (i === 0 && groups.length < 2) ? ' open' : '') + '><summary>' + esc(g[0]) + '</summary><div class="kseo-links">' + pipes(g[1]) + '</div></details>';
    }).join('') + '</div></details></div>';
  var foot = document.querySelector('.shopify-section-group-footer-group') || document.querySelector('footer');
  if (foot) foot.parentNode.insertBefore(sec, foot);
})();
