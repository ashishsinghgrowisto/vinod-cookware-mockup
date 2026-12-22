/* Vinod mockup — "first two screens" layout fixes, driven by the H2 2026 data review.
 * Clarity: only ~31% of mobile visitors scroll past 15% of a product page, ~1% of PDP taps hit Add to cart,
 * and PLP/home visitors leave before the first products. So on mobile we:
 *   PDP  – shrink the gallery (no thumbnail row, dots instead), hide breadcrumb/SKU, smaller title, add a prepaid
 *          line under the price, compact one-row size chips, and keep Add to cart right after the variants.
 *          Delivery date, a collapsed one-line offers chip, the free-gift ladder and the bundle follow the button.
 *   PLP  – products first: the "Why buy" strip moves inside the grid after 4 products, the picker after 8,
 *          and numbered pagination becomes "Load more".
 * Desktop layout is left as it was. */
(function () {
  'use strict';
  var path = location.pathname;
  var isPDP = /^\/products\//.test(path), isPLP = /^\/collections\/[^/]+/.test(path) && !!document.getElementById('product-grid');
  var mob = function () { return window.matchMedia('(max-width: 749px)').matches; };

  var css = [
    /* ---------- PDP (mobile) */
    '@media (max-width:749px){',
    'body.kf-pdp nav.breadcrumbs{display:none!important}',
    'body.kf-pdp .product-section, body.kf-pdp product-info{padding-top:0!important}',
    'body.kf-pdp .section-template--20367686369433__main-padding, body.kf-pdp product-info[class*="__main-padding"]{padding-top:4px!important}',
    'body.kf-pdp media-gallery .thumbnail-slider{display:none!important}',
    'body.kf-pdp media-gallery .product__media-list .product__media-item{max-height:min(38vh,320px)}',
    'body.kf-pdp media-gallery .product__media{padding-top:0!important;height:min(38vh,320px)!important}',
    'body.kf-pdp media-gallery .product__media img{object-fit:contain!important;width:100%!important;height:100%!important;position:absolute;inset:0}',
    /* vertical rhythm for the first screen: 8px inside a group, 16-20px between groups */
    'body.kf-pdp .product__info-container > *{margin-top:0!important;margin-bottom:0!important}',
    'body.kf-pdp .product__info-container > .kf-s-title{margin-top:14px!important}',
    'body.kf-pdp .product__info-container > .kf-s-price{margin-top:8px!important}',
    'body.kf-pdp .product__info-container > .kf-s-pp{margin-top:12px!important}',
    'body.kf-pdp .product__info-container > .kf-s-var{margin-top:18px!important}',
    'body.kf-pdp .product__info-container > .kf-s-atc{margin-top:16px!important}',
    'body.kf-pdp .product__info-container > .kf-s-after{margin-top:24px!important}',
    'body.kf-pdp .product__info-container > .kf-s-after ~ *{margin-top:16px!important}',
    'body.kf-pdp .product__title{margin:0!important}',
    'body.kf-pdp .kf-s-price .price{display:flex!important;flex-wrap:wrap;align-items:center;gap:4px 8px;margin:0!important}',
    'body.kf-pdp .kf-s-price .price__container{margin:0!important}',
    'body.kf-pdp .kf-s-price .price__badge-sale{margin:0!important;padding:2px 7px!important;font-size:11.5px!important;line-height:1.4!important;letter-spacing:.02em}',
    'body.kf-pdp variant-selects legend, body.kf-pdp variant-selects .form__label{margin:0 0 8px!important;padding:0!important}',
    'body.kf-pdp variant-selects fieldset{margin:0!important;padding:0!important;border:0!important}',
    'body.kf-pdp .kf-dots{margin:10px 0 0!important}',
    'body.kf-pdp .kr-pdp{padding:8px 10px;border-radius:8px;background:#EEF6EF;margin:0!important}',
    /* rating moved onto the main image, bottom-left: ★4.8 (100) */
    'body.kf-pdp .kf-gwrap{position:relative}',
    'body.kf-pdp .product__info-container .shopify-app-block:has(> .jdgm-preview-badge){display:none!important}',
    'body.kf-pdp .kf-rate{position:absolute;left:24px;bottom:12px;z-index:3;display:inline-flex;align-items:center;gap:3px;padding:4px 9px;border:0;border-radius:999px;background:rgba(255,255,255,.94);box-shadow:0 1px 4px rgba(0,0,0,.18);font:700 13px/1.2 var(--font-body-family,Lato),sans-serif;color:#1a1a1a;cursor:pointer}',
    'body.kf-pdp .kf-rate b{color:#E7A600;font-size:14px}body.kf-pdp .kf-rate i{font-style:normal;font-weight:500;color:#6b6460}',
    'body.kf-pdp .kf-dots{display:flex;justify-content:center;gap:6px;margin:8px 0 2px}',
    'body.kf-pdp .kf-dots i{width:6px;height:6px;border-radius:50%;background:#e2cfcb;transition:all .2s}',
    'body.kf-pdp .kf-dots i.on{width:18px;border-radius:3px;background:#b71c1c}',
    'body.kf-pdp .product__info-wrapper{padding-top:6px!important}',
    'body.kf-pdp .product__title{margin:0 0 4px!important}',
    'body.kf-pdp .product__title h1, body.kf-pdp .product__title h2{font-size:18px!important;line-height:1.3!important;margin:0!important;letter-spacing:0!important}',
    'body.kf-pdp .product__info-container > *{margin-top:6px!important;margin-bottom:0!important}',
    'body.kf-pdp .product__info-container .product__sku{display:none!important}',
    'body.kf-pdp .product__info-container .product_note{display:none!important}',
    'body.kf-pdp .product__info-container .product__tax{display:none!important}',
    /* compact one-row size chips with a small photo of each variant (scaled to show the size) */
    'body.kf-pdp variant-selects, body.kf-pdp variant-selects fieldset{min-width:0!important;max-width:100%!important}',
    'body.kf-pdp variant-selects .ksw-on{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto;gap:8px!important;padding:2px 1px 6px;scrollbar-width:none;scroll-snap-type:x proximity}',
    'body.kf-pdp variant-selects .ksw-on::-webkit-scrollbar{display:none}',
    'body.kf-pdp variant-selects .ksw-on input[type=radio]+label.ksw{flex:0 0 auto!important;width:auto!important;display:grid!important;grid-template-columns:48px auto;grid-auto-rows:auto;align-content:center;align-items:center;column-gap:8px!important;row-gap:1px!important;padding:5px 12px 5px 5px!important;border-radius:12px!important;white-space:nowrap;text-align:left!important;scroll-snap-align:start}',
    'body.kf-pdp variant-selects .ksw-on input[type=radio]:checked+label.ksw{padding:4px 11px 4px 4px!important}',
    'body.kf-pdp variant-selects .ksw-i{display:flex!important;grid-row:1/span 3;flex:none;width:48px!important;height:48px!important;aspect-ratio:auto!important;margin:0!important;border-radius:8px!important;background:#f7f3ef!important}',
    'body.kf-pdp variant-selects .ksw-i img{transform:none!important;object-fit:cover!important}',
    'body.kf-pdp variant-selects .ksw-t{font-size:14px;line-height:1.2}',
    'body.kf-pdp variant-selects .ksw-p{font-size:12px;line-height:1.2}',
    'body.kf-pdp variant-selects .kbv{position:static!important;grid-column:2;justify-self:start;margin:0}',
    /* prepaid line under the price */
    'body.kf-pdp .kf-pp{display:flex;gap:6px;align-items:center;font-size:12.5px;line-height:1.3;color:#1d5b2a}',
    'body.kf-pdp .kf-pp b{font-weight:700}',
    /* collapsed offers chip */
    'body.kf-pdp .kcs.kf-col .kcs-track, body.kf-pdp .kcs.kf-col .kcs-foot, body.kf-pdp .kcs.kf-col .kcs-nav{display:none!important}',
    'body.kf-pdp .kcs.kf-col .kcs-h{cursor:pointer;border:1px dashed #d8b9b3;border-radius:10px;padding:10px 12px;margin:0;background:#fff8f6}',
    'body.kf-pdp .kcs .kcs-h b{display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
    'body.kf-pdp .kcs .kf-bst{font-weight:600;color:#b71c1c}',
    'body.kf-pdp .kcs .kf-arr{margin-left:auto;font-weight:700;color:#b71c1c;transition:transform .2s}',
    'body.kf-pdp .kcs:not(.kf-col) .kf-arr{transform:rotate(90deg)}',
    'body.kf-pdp .kdl{margin-top:8px!important}',
    '}',
    /* ---------- PLP */
    '#product-grid > li.kf-span{grid-column:1/-1;width:100%!important;max-width:100%!important;flex:0 0 100%!important;list-style:none}',
    '#product-grid > li.kf-span .kwc{margin:6px 0 10px}',
    '#product-grid > li.kf-span #kg-plp{margin:10px 0}',
    '.kf-more{display:flex;flex-direction:column;align-items:center;gap:8px;margin:18px 0 30px}',
    '.kf-more button{min-width:220px;padding:13px 22px;border:0;border-radius:0;background:#b71c1c;color:#fff;font:700 14px/1 var(--font-body-family,Lato),sans-serif;letter-spacing:.04em;text-transform:uppercase;cursor:pointer}',
    '.kf-more button[disabled]{opacity:.6;cursor:wait}',
    '.kf-more small{font-size:12px;color:#8b7f78}',
    'body.kf-plp .pagination-wrapper{display:none!important}',
    '@media (max-width:749px){#product-grid > li.kf-span .kwc .kwc-ch{display:none}',
    /* home: 6 category tiles (2 rows) on mobile + link to all categories */
    '[data-kh=cats] .kh-track > *:nth-child(n+7){display:none!important}',
    '.kf-allcats{display:block;text-align:center;margin:10px 0 0;font-weight:700;font-size:14px;color:#b71c1c;text-decoration:underline}}',
    '@media (min-width:750px){.kf-allcats{display:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ================================================================ PDP */
  function pdp() {
    document.body.classList.add('kf-pdp');
    var info = document.querySelector('.product__info-container'); if (!info) return;

    // dots under the gallery (replace the thumbnail strip on mobile)
    var list = document.querySelector('media-gallery .product__media-list');
    if (list && !document.querySelector('.kf-dots')) {
      var n = list.querySelectorAll(':scope > li').length;
      if (n > 1) {
        var dots = document.createElement('div'); dots.className = 'kf-dots'; dots.setAttribute('aria-hidden', 'true');
        dots.innerHTML = new Array(Math.min(n, 10) + 1).join('<i></i>');
        var wrap = list.closest('slider-component') || list.parentElement; wrap.parentNode.insertBefore(dots, wrap.nextSibling);
        var upd = function () { var i = Math.round(list.scrollLeft / Math.max(1, list.clientWidth)); [].forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === Math.min(i, 9)); }); };
        list.addEventListener('scroll', upd, { passive: true }); upd();
      }
    }

    // rating badge over the main image (bottom-left); the text rating under the title is hidden
    var jb = info.querySelector('.jdgm-prev-badge'), gal = document.querySelector('media-gallery slider-component') || (list && list.parentElement);
    if (jb && gal && !document.querySelector('.kf-rate')) {
      var avg = parseFloat(jb.getAttribute('data-average-rating')) || 0, cnt = parseInt(jb.getAttribute('data-number-of-reviews'), 10) || 0;
      if (!avg || !cnt) { var m = (jb.textContent || '').match(/([\d.]+)\s*\/\s*5[^\d]*([\d,]+)/); if (m) { avg = parseFloat(m[1]); cnt = parseInt(m[2].replace(/,/g, ''), 10); } }
      if (avg && cnt) {
        gal.classList.add('kf-gwrap');
        var rb = document.createElement('button'); rb.type = 'button'; rb.className = 'kf-rate';
        rb.setAttribute('aria-label', 'Rated ' + avg.toFixed(1) + ' out of 5 from ' + cnt + ' reviews. Go to reviews');
        rb.innerHTML = '<b aria-hidden="true">★</b>' + avg.toFixed(1) + ' <i>(' + cnt + ')</i>';
        rb.addEventListener('click', function () { var r = document.querySelector('.jdgm-review-widget, #judgeme_product_reviews'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
        gal.appendChild(rb);
      }
    }

    // tag the first-screen blocks so the spacing CSS can give them a steady rhythm
    var kids = [].slice.call(info.children), tag = function (el, c) { if (el) { while (el.parentElement && el.parentElement !== info) el = el.parentElement; if (el.parentElement === info) el.classList.add(c); } };
    tag(info.querySelector('.product__title'), 'kf-s-title');
    tag(info.querySelector('[id^="price-"]'), 'kf-s-price');
    tag(info.querySelector('.kr-pdp'), 'kf-s-pp');
    tag(info.querySelector('variant-selects'), 'kf-s-var');
    tag(info.querySelector('.kqa-row'), 'kf-s-atc');
    tag(info.querySelector('.kdl'), 'kf-s-after');
    // hide the old text rating under the title even where :has() is not supported
    var oldRate = info.querySelector('.jdgm-preview-badge'); if (oldRate) { var ob = oldRate; while (ob.parentElement && ob.parentElement !== info) ob = ob.parentElement; if (document.querySelector('.kf-rate')) ob.style.display = 'none'; }

    // prepaid incentive line under the price
    var price = info.querySelector('[id^="price-"]') || (info.querySelector('.price') || {}).parentElement;
    if (price && !info.querySelector('.kf-pp')) {
      var pp = document.createElement('div'); pp.className = 'kf-pp';
      pp.innerHTML = '<span aria-hidden="true">💳</span><span><b>Extra 5% off</b> when you pay online · Cash on Delivery available</span>';
      price.parentNode.insertBefore(pp, price.nextSibling);
    }

    // order of the blocks after the Add-to-cart row: delivery → offers chip → free-gift ladder → bundle
    var buy = info.querySelector('.kqa-row');
    if (buy) {
      var ref = buy;
      ['.kdl', '.kcs', '.kpd-rw', '.kbd'].forEach(function (s) {
        var el = info.querySelector(s); if (!el) return;
        if (ref.nextElementSibling !== el) ref.parentNode.insertBefore(el, ref.nextSibling);
        ref = el;
      });
    }

    // collapse the offers slider into a one-line chip (tap to expand); re-decorate whenever it re-renders
    var cs = info.querySelector('.kcs');
    if (cs && !cs.dataset.kf) {
      cs.dataset.kf = '1'; cs.classList.add('kf-col');
      cs.addEventListener('click', function (e) {
        if (!e.target.closest('.kcs-h') || e.target.closest('[data-kcs-nav]')) return;
        cs.classList.toggle('kf-col');
      });
      var busy = false;
      new MutationObserver(function () { if (busy) return; busy = true; decorate(cs); busy = false; }).observe(cs, { childList: true });
    }
    if (cs) decorate(cs);
    stickyFromButton();
  }
  /* the theme shows its sticky Add-to-cart bar only after the "Best for" block; on mobile show it as soon
     as the main Add-to-cart row has scrolled out of view */
  var stickyOn = false;
  function stickyFromButton() {
    if (stickyOn) return; var bar = document.querySelector('.sticky-atc'), row = document.querySelector('.product__info-container .kqa-row');
    if (!bar || !row) return; stickyOn = true;
    var upd = function () { requestAnimationFrame(function () { requestAnimationFrame(function () {
      var r = row.getBoundingClientRect(), past = r.bottom < 60, cart = document.querySelector('.kc.is-open, .kc[open]');
      bar.classList.toggle('is-visible', past && !cart); bar.setAttribute('aria-hidden', past ? 'false' : 'true');
    }); }); };
    window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
  }
  function decorate(cs) {
    var h = cs.querySelector('.kcs-h b'); if (!h || h.querySelector('.kf-bst')) return;
    var best = cs.querySelector('.kcs-best'), c = best && best.closest('.kcs-c');
    var code = c && c.querySelector('.kcs-code'), t = c && c.querySelector('.kcs-t');
    var s = document.createElement('span'); s.className = 'kf-bst'; s.textContent = code ? '· Best: ' + code.textContent + (t ? ' – ' + t.textContent : '') : '';
    h.appendChild(s);
    var a = document.createElement('span'); a.className = 'kf-arr'; a.textContent = '›'; h.parentNode.appendChild(a);
  }

  /* ================================================================ PLP */
  function spanLi(node, cls) {
    var li = document.createElement('li'); li.className = 'grid__item kf-span ' + (cls || ''); li.appendChild(node); return li;
  }
  function plp() {
    document.body.classList.add('kf-plp');
    var grid = document.getElementById('product-grid'); if (!grid) return;
    var items = function () { return [].slice.call(grid.children).filter(function (li) { return !li.classList.contains('kf-span'); }); };
    var why = document.querySelector('.kwc');
    if (why && !why.closest('.kf-span')) {
      var it = items(), at = it[Math.min(3, it.length - 1)];
      if (at) at.parentNode.insertBefore(spanLi(why, 'kf-why'), at.nextSibling);
    }
    var pk = document.getElementById('kg-plp');
    if (pk && !pk.closest('.kf-span')) {
      var it2 = items();
      if (it2.length >= 8) it2[7].parentNode.insertBefore(spanLi(pk, 'kf-pk'), it2[7].nextSibling);
    }
    loadMore(grid);
  }
  function nextHref(doc) {
    var a = doc.querySelector('.pagination a[aria-label*="Next" i], .pagination .pagination__item--prev');
    var links = [].slice.call(doc.querySelectorAll('.pagination a.pagination__item'));
    var cur = doc.querySelector('.pagination [aria-current="page"]');
    var curN = cur ? parseInt(cur.textContent, 10) : 1;
    var nx = links.filter(function (l) { return parseInt(l.textContent, 10) === curN + 1; })[0];
    return nx ? nx.getAttribute('href') : (a && /next/i.test(a.getAttribute('aria-label') || '') ? a.getAttribute('href') : null);
  }
  function loadMore(grid) {
    if (document.querySelector('.kf-more')) return;
    var pag = document.querySelector('.pagination-wrapper'); if (!pag) return;
    var next = nextHref(document); if (!next) return;
    var total = (document.querySelector('#ProductCount, #ProductCountDesktop') || {}).textContent || '';
    var box = document.createElement('div'); box.className = 'kf-more';
    box.innerHTML = '<button type="button">Load more products</button><small></small>';
    var btn = box.querySelector('button'), note = box.querySelector('small');
    var shown = function () { return [].slice.call(grid.children).filter(function (li) { return !li.classList.contains('kf-span'); }).length; };
    note.textContent = 'Showing ' + shown() + (total ? ' of ' + total.replace(/[^0-9]/g, '') : '') + ' products';
    pag.parentNode.insertBefore(box, pag);
    btn.addEventListener('click', function () {
      if (!next) return; btn.disabled = true; btn.textContent = 'Loading…';
      fetch(next).then(function (r) { return r.text(); }).then(function (html) {
        var d = new DOMParser().parseFromString(html, 'text/html');
        var g2 = d.getElementById('product-grid');
        if (g2) [].slice.call(g2.children).forEach(function (li) { grid.appendChild(document.importNode(li, true)); });
        next = nextHref(d);
        note.textContent = 'Showing ' + shown() + (total ? ' of ' + total.replace(/[^0-9]/g, '') : '') + ' products';
        if (!next) { btn.remove(); note.textContent += ' · that’s everything'; } else { btn.disabled = false; btn.textContent = 'Load more products'; }
        if (window.KraftCards && window.KraftCards.run) window.KraftCards.run();
      }).catch(function () { location.href = next; });
    });
  }

  function home() {
    var c = document.querySelector('[data-kh=cats]'); if (!c || c.querySelector('.kf-allcats')) return;
    var t = c.querySelector('.kh-track'); if (!t || t.children.length <= 6) return;
    var a = document.createElement('a'); a.className = 'kf-allcats'; a.href = '/pages/all-categories'; a.textContent = 'View all ' + t.children.length + ' categories →';
    t.parentNode.insertBefore(a, t.nextSibling);
  }
  function run() {
    if (path === '/') home();
    if (isPDP && mob()) pdp();
    if (isPLP) plp();
  }
  run();
  document.addEventListener('DOMContentLoaded', run);
  var k = 0, iv = setInterval(function () { run(); if (++k > 25) clearInterval(iv); }, 400);
})();
