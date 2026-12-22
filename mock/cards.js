/* Vinod — product card tweaks (mockup, Dawn cards)
 * - rating pill "★ 4.7 (88)" on the bottom-left of the card image (replaces the stars row under the title)
 * - "% OFF" badge on the image top-right (replaces the theme's bottom badge)
 * - "N sizes" on the image bottom-right when the product comes in more than one size
 * - whole-rupee prices so price + MRP fit on one line */
(function () {
  'use strict';
  var P = {}; ((window.KraftMock && window.KraftMock.products) || window.__MOCK_PRODUCTS || []).forEach(function (p) { P[p.handle] = p; });
  var css = [
    '.kpc-media{position:relative}',
    '.kpc-rate{position:absolute;left:10px;bottom:10px;z-index:3;display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:999px;background:rgba(255,255,255,.94);box-shadow:0 2px 8px rgba(0,0,0,.12);font:700 12.5px/1 var(--font-body-family,Lato),sans-serif;color:#1a1a1a;pointer-events:none}',
    '.kpc-rate b{color:#f2a900;font-size:13px;line-height:1}',
    '.kpc-rate i{font-style:normal;font-weight:500;color:#6b6460}',
    '.kpc-off{position:absolute;top:10px;right:10px;z-index:3;display:inline-flex;align-items:center;padding:5px 9px;border-radius:999px;background:#1d8a3a;color:#fff;font:700 12px/1 var(--font-body-family,Lato),sans-serif;letter-spacing:.02em;white-space:nowrap;pointer-events:none}',
    '.kpc-var{position:absolute;right:10px;bottom:10px;z-index:3;padding:4px 9px;border-radius:999px;background:rgba(26,26,26,.78);color:#fff;font:700 11.5px/1 var(--font-body-family,Lato),sans-serif;pointer-events:none}',
    '.card-wrapper.kpc-done .card__badge,.card-wrapper.kpc-done .card-information .jdgm-widget{display:none!important}',
    '.card-wrapper .price--on-sale .price__sale{display:flex;flex-wrap:nowrap;align-items:baseline;gap:6px;white-space:nowrap}',
    '@media (max-width:749px){.kpc-rate{left:6px;bottom:6px;padding:3px 7px;font-size:11px}.kpc-rate b{font-size:11.5px}.kpc-off{top:6px;right:6px;padding:4px 7px;font-size:10.5px}.kpc-var{right:6px;bottom:6px;padding:3px 7px;font-size:10px}}',
    /* equal-height cards: same title height, price and points in one row, button pinned to the bottom */
    'li.grid__item > .card-wrapper{height:100%}',
    '.card-wrapper.kpc-done > .card{display:flex;flex-direction:column;height:100%}',
    '.card-wrapper.kpc-done > .card > .card__content{flex:1;display:flex;flex-direction:column;padding-top:10px!important}',
    '.card-wrapper.kpc-done > .card > .card__content > .card__information{flex:1;display:flex;flex-direction:column;padding:0!important}',
    '.card-wrapper.kpc-done .card__information .product_note{display:none!important}',
    '.card-wrapper.kpc-done .card__heading{margin:0 0 8px!important;font-size:14px!important;line-height:1.35!important;min-height:2.7em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.card-wrapper.kpc-done .card__heading a{font:600 14px/1.35 var(--font-body-family,Lato),sans-serif!important;color:#1a1a1a!important}',
    '.card-wrapper.kpc-done .card-information{margin-top:auto}',
    '.card-wrapper.kpc-done .card-information > .caption-large:empty{display:none}',
    /* price: same order and weight as the product page (bold price first, MRP after) */
    '.card-wrapper.kpc-done .price{margin:0!important}',
    '.card-wrapper.kpc-done .price__sale,.card-wrapper.kpc-done .price__regular{display:flex!important;align-items:baseline;gap:6px;flex-wrap:nowrap;white-space:nowrap}',
    '.card-wrapper.kpc-done .price__sale > span:has(> s){order:2}',
    '.card-wrapper.kpc-done .price--on-sale .price__regular{display:none!important}',
    '.card-wrapper.kpc-done .price:not(.price--on-sale) .price__sale{display:none!important}',
    '.card-wrapper.kpc-done .price-item--sale,.card-wrapper.kpc-done .price__regular .price-item--regular{order:1;font:800 17px/1.2 var(--font-body-family,Lato),sans-serif!important;color:#1a1a1a!important}',
    '.card-wrapper.kpc-done s.price-item--regular{font-size:12.5px!important;font-weight:500!important;color:#8b7f78!important}',
    '.card-wrapper.kpc-done .kpc-from{order:0;font-size:12px;color:#6b6460;font-weight:500}',
    '.card-wrapper.kpc-done .kr-cp{margin-top:4px}',
    '.card-wrapper.kpc-done .quick-add{margin:10px 0 0!important}',
    '.card-wrapper.kpc-done .quick-add__submit{min-height:40px!important;padding:8px 10px!important;font:700 14px/1.2 var(--font-body-family,Lato),sans-serif!important;text-transform:none!important;letter-spacing:0!important}',
    '.card-wrapper.kpc-done .quick-add__submit::after{box-shadow:none!important}',
    '.card-wrapper.kpc-done .quick-add__submit{border:1.5px solid #B71C1C!important;border-radius:6px!important;color:#B71C1C!important;background:#fff!important}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function num(t) { var m = String(t || '').replace(/[^\d.]/g, ''); return m ? parseFloat(m) : 0; }
  function fmtCount(n) { return n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(n); }
  function sizeCount(p) {
    if (!p || p.variants.length < 2) return 0;
    var opts = p.options || [], i = -1;
    opts.forEach(function (n, k) { if (i < 0 && /size|capacity|litre|liter|diameter/i.test(n)) i = k; });
    if (i < 0) i = 0;
    var seen = {}; p.variants.forEach(function (v) { seen[(v.options || [v.title])[i]] = 1; });
    return Object.keys(seen).length;
  }
  function decorate(card) {
    if (card.dataset.kpc) return;
    var a = card.querySelector('a[href*="/products/"]'), h = a && (a.getAttribute('href').match(/\/products\/([^/?#]+)/) || [])[1], p = h && P[h];
    var media = card.querySelector('.card__media') || card.querySelector('.card__inner');
    if (!media) return;
    card.dataset.kpc = '1'; card.classList.add('kpc-done');
    var host = media.classList.contains('card__media') ? media.parentElement : media;   // .card__inner (positioned by the theme)
    host.classList.add('kpc-media');
    var r = p && p.rating, avg = r ? r[0] : 0, cnt = r ? r[1] : 0;
    if (!cnt) { var b = card.querySelector('.jdgm-prev-badge'); if (b) { avg = num(b.getAttribute('data-average-rating')); cnt = num(b.getAttribute('data-number-of-reviews')); } }
    if (cnt > 0) {
      var s = document.createElement('span'); s.className = 'kpc-rate';
      s.setAttribute('aria-label', 'Rated ' + avg.toFixed(1) + ' out of 5 from ' + cnt + ' review' + (cnt === 1 ? '' : 's'));
      s.innerHTML = '<b aria-hidden="true">★</b><span aria-hidden="true">' + avg.toFixed(1) + '</span><i aria-hidden="true">(' + fmtCount(cnt) + ')</i>';
      host.appendChild(s);
    }
    var n = sizeCount(p);
    if (n > 1) { var vEl = document.createElement('span'); vEl.className = 'kpc-var'; vEl.textContent = n + ' sizes'; host.appendChild(vEl); }
    // "From" before the price and a "Choose size" / "Add to cart" label, as on the home page cards
    var multi = p && p.variants.length > 1;
    if (multi) { var ps = card.querySelector('.price--on-sale .price__sale') || card.querySelector('.price__regular'); if (ps && !ps.querySelector('.kpc-from')) { var fr = document.createElement('span'); fr.className = 'kpc-from'; fr.textContent = 'From'; ps.insertBefore(fr, ps.firstChild); } }
    var qb = card.querySelector('.quick-add__submit'); if (qb) { var lbl = [].filter.call(qb.childNodes, function (x) { return x.nodeType === 3 && x.textContent.trim(); })[0] || qb.querySelector('span'); if (lbl) lbl.textContent = n > 1 ? 'Choose size' : multi ? 'Choose option' : 'Add to cart'; }
    card.querySelectorAll('.price .money, .price-item').forEach(function (x) {
      if (x.children.length) return;
      var t = x.textContent; if (/\.00\s*$/.test(t)) x.textContent = t.replace(/\.00(\s*)$/, '$1');
    });
    var sale = card.querySelector('.price--on-sale .price__sale');
    if (sale) {
      var now = num((sale.querySelector('.price-item--sale') || {}).textContent), was = num((sale.querySelector('s.price-item--regular') || {}).textContent);
      if (was > now && now > 0) {
        var pct = Math.round((was - now) / was * 100);
        if (pct >= 1) { var o = document.createElement('span'); o.className = 'kpc-off'; o.textContent = pct + '% OFF'; host.appendChild(o); }
      }
    }
  }
  function run() { document.querySelectorAll('.card-wrapper').forEach(decorate); }
  window.VinodCards = { run: run };
  run();
  var t = null;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(run, 120); }).observe(document.body, { childList: true, subtree: true });
})();
