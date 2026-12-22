/* Vinod PDP — merge the red trust bar ("Trusted by 80+ Lakh Families", "1 Lakh+ 5-star reviews") and the
 * six product USP icons (Toxin free, Easy grip, Fast cooking, Induction, Rust proof, Even heat) into ONE
 * red scrolling strip (marquee). The separate USP icon grid is hidden. Pauses on hover/touch and for
 * reduced-motion users (who get a swipeable row instead). */
(function () {
  'use strict';
  if (!/^\/products\//.test(location.pathname)) return;
  var css = [
    '.kps{background:#B71C1C;color:#fff;overflow:hidden;position:relative;padding:11px 0}',
    '.kps-track{display:flex;width:max-content;animation:kps-run 38s linear infinite}',
    '.kps:hover .kps-track,.kps.is-held .kps-track{animation-play-state:paused}',
    '.kps-set{display:flex;align-items:center;flex:none}',
    '.kps-i{display:flex;align-items:center;gap:8px;padding:0 18px;white-space:nowrap;font:600 13px/1.2 var(--font-body-family,Lato),sans-serif;letter-spacing:.02em}',
    '.kps-i strong{font-weight:800}',
    '.kps-i svg{width:22px;height:22px;flex:none}',
    '.kps-i img{width:28px;height:28px;flex:none;object-fit:contain}',
    '.kps-i img{filter:brightness(0) invert(1)}',
    '.kps-dot{width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,.55);flex:none}',
    '@keyframes kps-run{from{transform:translateX(0)}to{transform:translateX(-50%)}}',
    '@media (min-width:750px){.kps{padding:13px 0}.kps-i{font-size:14px;padding:0 26px}.kps-i svg{width:26px;height:26px}.kps-i img{width:32px;height:32px}}',
    '@media (prefers-reduced-motion:reduce){.kps{overflow-x:auto;scrollbar-width:none}.kps-track{animation:none}.kps-set+.kps-set{display:none}}',
    '.kps-hide{display:none!important}',
    /* bolder, easier-to-read price on the product page */
    '.product__info-container .price--large{display:flex!important;flex-wrap:wrap;align-items:center;gap:4px 10px}',
    '.product__info-container .price--large .price__container{margin:0!important}',
    '.product__info-container .price--large .price__sale,.product__info-container .price--large .price__regular{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}',
    '.product__info-container .price--large .price-item--sale,.product__info-container .price--large .price__regular .price-item--regular{font:800 26px/1.15 var(--font-body-family,Lato),sans-serif!important;color:#1a1a1a!important;letter-spacing:-.01em}',
    '.product__info-container .price--large s.price-item--regular{font-size:15px!important;font-weight:500!important;color:#8b7f78!important}',
    '.product__info-container .price--large.price--on-sale .price__regular{display:none!important}',
    '.product__info-container .price--large .price__badge-sale{background:#B71C1C!important;color:#fff!important;border:0!important;border-radius:6px!important;padding:3px 8px!important;font:800 12px/1.3 var(--font-body-family,Lato),sans-serif!important;letter-spacing:.02em}',
    '.product__info-container .price--large .price__badge-sale .money{color:#fff!important}',
    '@media (min-width:750px){.product__info-container .price--large .price-item--sale,.product__info-container .price--large .price__regular .price-item--regular{font-size:30px!important}}',
  ].join('\n');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function build() {
    var bar = document.querySelector('.vinod-trust-bar'), usp = document.querySelector('.product-usp-wrapper');
    if (!bar || bar.querySelector('.kps')) return !!bar;
    var items = [];
    [].forEach.call(bar.querySelectorAll('.vinod-trust-bar__item'), function (it) {
      var svg = it.querySelector('svg'), sp = it.querySelector('span');
      if (sp) items.push((svg ? svg.outerHTML : '') + '<span>' + sp.innerHTML + '</span>');
    });
    if (usp) [].forEach.call(usp.querySelectorAll('.product-usp-item'), function (it) {
      var im = it.querySelector('img'), lb = it.querySelector('.product-usp-label');
      if (lb) items.push((im ? '<img src="' + esc(im.currentSrc || im.src) + '" alt="" loading="lazy">' : '') + '<span>' + esc(lb.textContent.trim()) + '</span>');
    });
    if (!items.length) return true;
    var set = '<div class="kps-set">' + items.map(function (h) { return '<div class="kps-i">' + h + '</div><i class="kps-dot" aria-hidden="true"></i>'; }).join('') + '</div>';
    var strip = document.createElement('div'); strip.className = 'kps'; strip.setAttribute('role', 'region');
    strip.setAttribute('aria-label', 'Why Vinod: ' + items.map(function (h) { return h.replace(/<[^>]+>/g, '').trim(); }).join(', '));
    strip.innerHTML = '<div class="kps-track">' + set + set.replace('class="kps-set"', 'class="kps-set" aria-hidden="true"') + '</div>';
    var inner = bar.querySelector('.vinod-trust-bar__inner'); if (inner) inner.classList.add('kps-hide');
    bar.style.padding = '0'; bar.appendChild(strip);
    if (usp) { var sec = usp.closest('.shopify-section') || usp; sec.classList.add('kps-hide'); }
    strip.addEventListener('touchstart', function () { strip.classList.add('is-held'); }, { passive: true });
    strip.addEventListener('touchend', function () { setTimeout(function () { strip.classList.remove('is-held'); }, 1500); }, { passive: true });
    return true;
  }
  function tidyPrice() {
    [].forEach.call(document.querySelectorAll('.product__info-container .price--large .money'), function (m) {
      var t = m.textContent; if (/\.00\s*$/.test(t)) m.textContent = t.replace(/\.00\s*$/, '');
    });
  }
  setInterval(tidyPrice, 500);
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function init() { if (!build()) { var n = 0, t = setInterval(function () { if (build() || ++n > 20) clearInterval(t); }, 300); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
