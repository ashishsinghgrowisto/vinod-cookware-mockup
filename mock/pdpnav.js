/* Vinod — sticky on-page navigation for product pages (mockup).
 * Tabs for the page's sections; the bar sits directly under the sticky header and follows it
 * (when the header slides away on scroll-down the bar moves up to the top, and back down when it returns).
 * The tab for the section in view is highlighted; tapping a tab scrolls to that section. */
(function () {
  'use strict';
  if (!document.querySelector('media-gallery')) return;
  var BROWN = '183,28,28', GOLD = '183,28,28';
  var css = [
    '.kpn{position:fixed;left:0;right:0;top:0;z-index:40;background:rgba(253,245,243,.97);backdrop-filter:saturate(1.4) blur(6px);-webkit-backdrop-filter:saturate(1.4) blur(6px);border-bottom:1px solid rgba(' + BROWN + ',.18);box-shadow:0 4px 14px rgba(60,40,10,.06);transform:translateY(-110%);visibility:hidden;transition:transform .25s ease,visibility 0s .25s;font-family:var(--font-body-family,Lato),sans-serif}',
    '.kpn.is-shown{transform:none;visibility:visible;transition:transform .25s ease}',
    '.kpn-in{max-width:1320px;margin:0 auto;padding:0 40px;display:flex;align-items:center;gap:20px}',
    '.kpn-t{flex:0 1 auto;min-width:0;display:flex;align-items:center;gap:10px;font-family:var(--font-heading-family,Lato),sans-serif;font-size:17px;color:rgb(' + BROWN + ');white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:34%}',
    '.kpn-t img{width:32px;height:32px;border-radius:6px;object-fit:cover;flex:0 0 32px}',
    '.kpn-t span{overflow:hidden;text-overflow:ellipsis}',
    '.kpn-tabs{flex:1;display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;justify-content:flex-end}',
    '.kpn-tabs::-webkit-scrollbar{display:none}',
    '.kpn-tabs a{position:relative;flex:0 0 auto;display:flex;align-items:center;height:50px;padding:0 14px;font-size:14px;font-weight:500;color:#5d514b;text-decoration:none;white-space:nowrap}',
    '.kpn-tabs a:after{content:"";position:absolute;left:14px;right:14px;bottom:0;height:3px;border-radius:3px 3px 0 0;background:rgb(' + GOLD + ');transform:scaleX(0);transition:transform .2s}',
    '.kpn-tabs a:hover{color:rgb(' + BROWN + ')}',
    '.kpn-tabs a.is-on{color:rgb(' + BROWN + ');font-weight:700}',
    '.kpn-tabs a.is-on:after{transform:scaleX(1)}',
    '.kpn-tabs a:focus-visible{outline:2px solid rgb(' + GOLD + ');outline-offset:-4px;border-radius:6px}',
    '@media (max-width:1024px){.kpn-t{display:none}.kpn-tabs{justify-content:flex-start}.kpn-in{padding:0 8px}}',
    '@media (max-width:767px){.kpn-tabs a{height:44px;padding:0 12px;font-size:13.5px}.kpn-tabs a:after{left:12px;right:12px}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* sections (only the ones present on this product) */
  function first(sel) { return document.querySelector(sel); }
  function details() {   // the description / FAQ accordions
    var c = Array.prototype.filter.call(document.querySelectorAll('.m-collapsible--button, collapsible-tab'), function (n) { return n.offsetParent !== null; })[0];
    return c ? (c.closest('collapsible-tab') || c.closest('.main-product__block') || c) : null;
  }
  function sec(cls) { return first('section.' + cls) || (first('.' + cls) && first('.' + cls).closest('.shopify-section')); }
  var DEFS = [
    ['Overview', function () { return first('media-gallery') && first('media-gallery').closest('.shopify-section'); }],
    ['Compare', function () { return first('#kcmp'); }],
    ['Sets', function () { return sec('section-related-by-tag-wrapper'); }],
    ['Details', function () { return sec('section-product-tabs-wrapper'); }],
    ['Reels', function () { return first('#vinod-reels'); }],
    ['Guide', function () { return first('#kg-pdp'); }],
    ['Reviews', function () { var r = first('.jdgm-review-widget, #judgeme_product_reviews'); return r && (r.closest('.shopify-section') || r); }],
    ['You may also like', function () { return sec('section-new-launch-home-wrapper'); }]
  ];
  var bar = document.createElement('nav'); bar.className = 'kpn'; bar.setAttribute('aria-label', 'On this page');
  document.body.appendChild(bar);
  var items = [];
  var f = document.querySelector('.product__info-container product-form form[data-type="add-to-cart-form"]');
  var p = f && window.KraftVariantModal && window.KraftVariantModal.products[(location.pathname.split('/products/')[1] || '').split(/[/?#]/)[0]];
  function build() {
    var found = DEFS.map(function (d) { return { label: d[0], el: d[1]() }; }).filter(function (x) { return x.el; });
    found.sort(function (a, b) { return a.el === b.el ? 0 : (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1); });   // page order
    var key = found.map(function (x) { return x.label; }).join('|');
    if (key === bar.dataset.key) { items = found; return; }
    bar.dataset.key = key; items = found;
    bar.innerHTML = '<div class="kpn-in">' + (p ? '<div class="kpn-t"><img src="' + String(p.images[0] || '').replace(/^\/\//, 'https://') + '&width=80" alt=""><span>' + p.title.replace(/</g, '&lt;') + '</span></div>' : '') +
      '<div class="kpn-tabs" role="list">' + found.map(function (x, i) { return '<a href="#" role="listitem" data-kpn="' + i + '">' + x.label + '</a>'; }).join('') + '</div></div>';
  }
  function headerBottom() {
    var h = document.querySelector('.section-header sticky-header, .header-wrapper');
    if (!h) return 0;
    return Math.max(0, h.getBoundingClientRect().bottom);
  }
  var active = -1, pinned = null;
  ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function (e) { if (ev === 'keydown' && !/Arrow|Page|Home|End|Space/.test(e.code || e.key)) return; if (!(e.target.closest && e.target.closest('.kpn'))) pinned = null; }, { passive: true }); });
  function tick() {
    var top = headerBottom();
    bar.style.top = top + 'px';
    var ov = items[0] && items[0].el, show = ov ? ov.getBoundingClientRect().top < -120 : window.scrollY > 500;
    bar.classList.toggle('is-shown', show && items.length > 1);
    var line = top + bar.offsetHeight + 24, idx = 0;
    for (var i = 0; i < items.length; i++) if (items[i].el.getBoundingClientRect().top <= line) idx = i;
    if ((window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 4) idx = items.length - 1;
    if (pinned != null) idx = pinned;   // a tapped tab stays highlighted until the shopper scrolls again
    if (idx !== active) {
      active = idx;
      bar.querySelectorAll('[data-kpn]').forEach(function (a, i) { a.classList.toggle('is-on', i === idx); if (i === idx) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
      var on = bar.querySelector('.is-on'), tabs = bar.querySelector('.kpn-tabs');
      if (on && tabs && tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: on.offsetLeft - tabs.clientWidth / 2 + on.offsetWidth / 2, behavior: 'smooth' });
    }
  }
  bar.addEventListener('click', function (e) {
    var a = e.target.closest('[data-kpn]'); if (!a) return;
    e.preventDefault();
    var it = items[+a.dataset.kpn]; if (!it) return;
    pinned = +a.dataset.kpn;
    var y = it.el.getBoundingClientRect().top + window.scrollY - bar.offsetHeight - 12;
    if (+a.dataset.kpn === 0) y = 0;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    
  });
  build();
  var raf = null, lastScroll = 0;
  function loop() { tick(); raf = (Date.now() - lastScroll < 600) ? requestAnimationFrame(loop) : null; }   // follow the header's slide animation
  window.addEventListener('scroll', function () { lastScroll = Date.now(); if (!raf) raf = requestAnimationFrame(loop); }, { passive: true });
  window.addEventListener('resize', function () { build(); tick(); });
  setInterval(function () { build(); tick(); }, 400);   // keeps up with the header's slide animation and late sections (videos, reviews)
})();
