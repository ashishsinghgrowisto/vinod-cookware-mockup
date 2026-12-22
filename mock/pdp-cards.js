/* Vinod PDP — "You may also like" and "Save with sets" cards rebuilt in the same card style as the
 * collection pages: rating pill + % OFF + sizes on the image, 2-line title, bold price first ("From" for
 * multi-size), points line, and a "Choose size" / "Add to cart" button pinned to the bottom. */
(function () {
  'use strict';
  if (!/^\/products\//.test(location.pathname)) return;
  var P = {}; ((window.KraftMock && window.KraftMock.products) || window.__MOCK_PRODUCTS || []).forEach(function (p) { P[p.handle] = p; });
  function cents(x) { return Math.round(parseFloat(x || 0) * 100); }
  function inr(c) { return '₹' + Math.round(c / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(src, w) { if (!src) return ''; src = String(src).replace(/^\/\//, 'https://'); return src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }
  function avail(p) { return p.variants.filter(function (v) { return v.available; }); }
  function sizes(p) { var seen = {}; p.variants.forEach(function (v) { seen[(v.options || [v.title])[0]] = 1; }); return Object.keys(seen).length; }
  var css = [
    '.kuc-host{background:none!important;border:0!important;box-shadow:none!important;padding:0!important;display:flex!important;flex-direction:column;height:100%}',
    '.kuc{display:flex;flex-direction:column;height:100%;min-width:0;font-family:var(--font-body-family,Lato),sans-serif}',
    '.kuc-img{position:relative;display:block;aspect-ratio:1/1;border-radius:10px;overflow:hidden;background:#faf7f2}',
    '.kuc-img img{width:100%;height:100%;object-fit:cover;display:block}',
    '.kuc-b{flex:1;display:flex;flex-direction:column;padding-top:10px}',
    '.kuc-t{font:600 14px/1.35 var(--font-body-family,Lato),sans-serif;color:#1a1a1a!important;text-decoration:none!important;min-height:2.7em;margin:0 0 8px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.kuc .kh-px{margin-top:auto;display:flex;align-items:baseline;gap:6px;white-space:nowrap}',
    '.kuc .kh-px small{font-size:12px;color:#6b6460}.kuc .kh-px b{font:800 17px/1.2 var(--font-body-family,Lato),sans-serif;color:#1a1a1a}.kuc .kh-px s{font-size:12.5px;color:#8b7f78}',
    '.kuc .kr-cp{margin-top:4px}',
    '.kuc-add{margin-top:10px;min-height:40px;padding:8px 10px;border:1.5px solid #B71C1C;border-radius:6px;background:#fff;color:#B71C1C;font:700 14px/1.2 var(--font-body-family,Lato),sans-serif;cursor:pointer;width:100%}',
    '.kuc-add:disabled{border-color:#ccc;color:#999;cursor:default}',
    '@media (max-width:749px){.kuc .kh-px b{font-size:16px}}'
  ].join('\n');
  function card(p) {
    var av = avail(p), list = av.length ? av : p.variants;
    var v = list.slice().sort(function (a, b) { return cents(a.price) - cents(b.price); })[0];
    var now = cents(v.price), was = cents(v.compare_at_price), pct = was > now ? Math.round((was - now) / was * 100) : 0;
    var n = sizes(p), multi = p.variants.length > 1, r = p.rating || [0, 0];
    var url = '/products/' + p.handle;
    return '<div class="kuc kh-pc"><a class="kuc-img kpc-media" href="' + url + '" tabindex="-1" aria-hidden="true"><img src="' + esc(img(p.images[0], 500)) + '" alt="" loading="lazy">' +
      (pct ? '<span class="kpc-off">' + pct + '% OFF</span>' : '') +
      (r[1] ? '<span class="kpc-rate"><b>★</b><span>' + (+r[0]).toFixed(1) + '</span><i>(' + r[1] + ')</i></span>' : '') +
      (n > 1 ? '<span class="kpc-var">' + n + ' sizes</span>' : '') + '</a>' +
      '<div class="kuc-b"><a class="kuc-t" href="' + url + '">' + esc(p.title) + '</a>' +
      '<div class="kh-px">' + (multi ? '<small>From</small>' : '') + '<b>' + inr(now) + '</b>' + (pct ? '<s>' + inr(was) + '</s>' : '') + '</div>' +
      '<button type="button" class="kuc-add" data-kuc-add="' + esc(p.handle) + '"' + (av.length ? '' : ' disabled') + '>' + (!av.length ? 'Sold out' : n > 1 ? 'Choose size' : multi ? 'Choose option' : 'Add to cart') + '</button></div></div>';
  }
  function rebuild() {
    var done = 0;
    [].forEach.call(document.querySelectorAll('.new-launch__card:not([data-kuc]), .related-by-tag__card:not([data-kuc])'), function (c) {
      var a = c.querySelector('a[href*="/products/"]'), h = a && (a.getAttribute('href').match(/\/products\/([^/?#]+)/) || [])[1], p = h && P[h];
      c.dataset.kuc = '1'; if (!p) return;
      c.classList.add('kuc-host'); c.innerHTML = card(p); done++;
    });
    return done;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-kuc-add]'); if (!b || b.disabled) return;
    var p = P[b.dataset.kucAdd], VM = window.KraftVariantModal; if (!p || !VM) return;
    if (p.variants.length > 1) VM.open(p.handle, b);
    else VM.add(p.variants[0].id, 1, b);
  });
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function init() { rebuild(); var n = 0, t = setInterval(function () { rebuild(); if (++n > 20) clearInterval(t); }, 400); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
