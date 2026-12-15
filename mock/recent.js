/* Vinod — "Recently viewed" row above the footer on every page (mockup).
 * Product pages record the product (newest first, up to 12, kept in this browser).
 * The row hides the product being viewed and replaces the theme's own recently-viewed section. */
(function () {
  'use strict';
  var M = window.KraftMock, VM = window.KraftVariantModal;
  if (!M) return;
  var KEY = 'vinod_recent_v1', MAX = 12;
  var P = {}; M.products.forEach(function (p) { P[p.handle] = p; });
  var BROWN = '183,28,28', GOLD = '183,28,28';

  function read() { try { var a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function write(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function cents(x) { return Math.round(parseFloat(x || 0) * 100); }
  function money(c) { return '₹' + Math.round(c / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(src, w) { if (!src) return ''; src = src.replace(/^https?:/, 'https:').replace(/^\/\//, 'https://'); return src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }

  // record this product
  var f = document.querySelector('.product__info-container product-form form[data-type="add-to-cart-form"]');
  var here = f && (location.pathname.split('/products/')[1] || '').split(/[/?#]/)[0];
  if (here && P[here]) { var a = read().filter(function (h) { return h !== here; }); a.unshift(here); write(a.slice(0, MAX)); }

  var css = [
    '[id*="recent-viewed-products"]{display:none!important}',
    '.krv{padding:40px 0 44px;background:transparent;font-family:var(--font-body-family,Lato),sans-serif;color:rgb(26,26,26)}',
    '.krv-in{max-width:1320px;margin:0 auto;padding:0 40px}',
    '.krv-h{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:16px}',
    '.krv-h h2{margin:0;font-family:var(--font-heading-family,Lato),sans-serif;font-weight:400;font-size:32px;line-height:1.1;color:rgb(' + BROWN + ');text-transform:uppercase}',
    '.krv-h-r{display:flex;align-items:center;gap:14px}',
    '.krv-clear{border:0;background:none;padding:0;font:inherit;font-size:13px;color:#8b7f78;text-decoration:underline;cursor:pointer}',
    '.krv-nav{display:flex;gap:8px}',
    '.krv-nav button{width:38px;height:38px;border-radius:50%;border:1px solid rgba(' + BROWN + ',.35);background:#fff;color:rgb(' + BROWN + ');cursor:pointer;display:flex;align-items:center;justify-content:center}',
    '.krv-nav button:disabled{opacity:.35;cursor:default}',
    '.krv-nav svg{width:13px;height:13px}',
    '.krv-track{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:2px 2px 6px}',
    '.krv-track::-webkit-scrollbar{display:none}',
    '.krv-c{flex:0 0 200px;scroll-snap-align:start;display:flex;flex-direction:column;border:1px solid #f1e4e1;border-radius:14px;overflow:hidden;background:#fff;transition:box-shadow .2s}',
    '.krv-c:hover{box-shadow:0 6px 18px rgba(60,40,10,.08)}',
    '.krv-img{position:relative;display:block;aspect-ratio:1/1;background:#faf7f2}',
    '.krv-img img{width:100%;height:100%;object-fit:cover}',
    '.krv-off{position:absolute;top:8px;right:8px;background:#1d8a3a;color:#fff;font-size:11px;font-weight:700;border-radius:999px;padding:2px 7px}',
    '.krv-b{flex:1;display:flex;flex-direction:column;gap:4px;padding:10px 12px 12px}',
    '.krv-t{font-size:13.5px;line-height:1.35;color:#222;text-decoration:none;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.7em}',
    '.krv-t:hover{color:rgb(' + BROWN + ')}',
    '.krv-px{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;font-size:13px}',
    '.krv-px b{font-size:15px;font-weight:700}',
    '.krv-px s{color:#8b8580;font-size:12px}',
    '.krv-add{margin-top:auto;height:38px;border-radius:999px;border:1.5px solid rgb(' + GOLD + ');background:#fff;color:rgb(26,26,26);font:inherit;font-size:13px;font-weight:700;cursor:pointer;transition:background .2s,color .2s}',
    '.krv-add:hover{background:rgb(' + GOLD + ');color:#fff}',
    '.krv-add:disabled{border-color:#ddd;color:#999;background:#f7f7f7;cursor:default}',
    '@media (max-width:767px){.krv{padding:28px 0 30px}.krv-in{padding:0 14px}.krv-h h2{font-size:23px}.krv-nav{display:none}.krv-c{flex-basis:42vw;max-width:180px}.krv-b{padding:8px 10px 10px}.krv-t{font-size:12.5px}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var L = '<svg viewBox="0 0 12 12" fill="none"><path d="M7.5 2.5L4 6l3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var R = '<svg viewBox="0 0 12 12" fill="none"><path d="M4.5 2.5L8 6l-3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var sec = document.createElement('section'); sec.className = 'krv'; sec.setAttribute('aria-label', 'Recently viewed products');
  function render() {
    var list = read().filter(function (h) { return h !== here && P[h]; });
    if (!list.length) { sec.remove(); return; }
    var cards = list.map(function (h) {
      var p = P[h], av = p.variants.filter(function (v) { return v.available; }), v = av[0] || p.variants[0];
      var multi = p.variants.length > 1 && !/default title/i.test(p.variants[0].title);
      var now = cents(v.price), was = cents(v.compare_at_price), off = was > now ? Math.round((was - now) / was * 100) : 0;
      var url = '/products/' + h;
      return '<div class="krv-c"><a class="krv-img" href="' + url + '" tabindex="-1" aria-hidden="true"><img src="' + esc(img(p.images[0], 400)) + '" alt="" loading="lazy">' + (off ? '<span class="krv-off">' + off + '% OFF</span>' : '') + '</a>' +
        '<div class="krv-b"><a class="krv-t" href="' + url + '">' + esc(p.title) + '</a><div class="krv-px">' + (multi ? 'From ' : '') + '<b>' + money(now) + '</b>' + (off ? '<s>' + money(was) + '</s>' : '') + '</div>' +
        '<button type="button" class="krv-add" data-rv="' + esc(h) + '"' + (av.length ? '' : ' disabled') + '>' + (!av.length ? 'Sold out' : multi ? 'Choose option' : 'Add to cart') + '</button></div></div>';
    }).join('');
    sec.innerHTML = '<div class="krv-in"><div class="krv-h"><h2>Recently viewed</h2><div class="krv-h-r"><button type="button" class="krv-clear" data-rv-clear>Clear</button>' +
      '<div class="krv-nav"><button type="button" data-rv-nav="-1" aria-label="Previous">' + L + '</button><button type="button" data-rv-nav="1" aria-label="Next">' + R + '</button></div></div></div>' +
      '<div class="krv-track">' + cards + '</div></div>';
    mount();
    var tr = sec.querySelector('.krv-track');
    function nav() { var b = sec.querySelectorAll('[data-rv-nav]'), max = tr.scrollWidth - tr.clientWidth - 2; b[0].disabled = tr.scrollLeft <= 2; b[1].disabled = tr.scrollLeft >= max; sec.querySelector('.krv-nav').style.visibility = max <= 0 ? 'hidden' : ''; }
    tr.addEventListener('scroll', nav, { passive: true }); nav();
  }
  function mount() {
    if (sec.isConnected) return;
    var foot = document.querySelector('.shopify-section-group-footer-group') || document.querySelector('footer');
    if (foot) foot.parentNode.insertBefore(sec, foot);
  }
  sec.addEventListener('click', function (e) {
    var n = e.target.closest('[data-rv-nav]'); if (n) { var tr = sec.querySelector('.krv-track'); tr.scrollBy({ left: +n.dataset.rvNav * tr.clientWidth * 0.8, behavior: 'smooth' }); return; }
    if (e.target.closest('[data-rv-clear]')) { write(here ? [here] : []); render(); return; }
    var b = e.target.closest('[data-rv]'); if (!b) return;
    var p = P[b.dataset.rv], multi = p.variants.length > 1 && !/default title/i.test(p.variants[0].title);
    if (multi && VM) VM.open(p.handle, b);
    else if (VM && VM.add) VM.add((p.variants.filter(function (v) { return v.available; })[0] || p.variants[0]).id, 1, b);
  });
  render();
})();
