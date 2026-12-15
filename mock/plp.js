/* Vinod — collection page (PLP) cross-sell (mockup)
 * At the bottom of every collection page, above the footer:
 *  1. "More in <menu group>": the other collections under the same menu heading (e.g. on Jugs -> Glasses, Bowls, Thali Sets…)
 *  2. "You may also like": products from those sibling collections that are not on this page,
 *     products found in several sibling collections first, then bestsellers
 *  3. Recently viewed (recent.js) stays last, just above the footer. */
(function () {
  'use strict';
  var path = location.pathname.replace(/\/$/, '');
  if (!/^\/collections\/[^/]+(\/[^/]+)?$/.test(path) || /\/page-\d+$/.test(path)) return;
  var D = window.__KRAFT_PLP, M = window.KraftMock, VM = window.KraftVariantModal;
  if (!D || !D.g || !M) return;
  var gi = D.o[path]; if (gi == null) return;
  var G = D.g[gi];
  var P = {}; M.products.forEach(function (p) { P[p.handle] = p; });
  var BEST = window.__KRAFT_BEST || [];
  var BROWN = '183,28,28', GOLD = '183,28,28', CREAM = '253,245,243', INK = '26,26,26';

  function cents(x) { return Math.round(parseFloat(x || 0) * 100); }
  function money(c) { return '₹' + Math.round(c / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(src, w) { if (!src) return ''; src = String(src).replace(/^https?:/, 'https:').replace(/^\/\//, 'https://').replace(/([?&])width=\d+/, '$1'); return src + (/[?&]$/.test(src) ? '' : src.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }
  function multi(p) { return p.variants.length > 1 && !/default title/i.test(p.variants[0].title); }
  function avail(p) { return p.variants.filter(function (v) { return v.available; }); }

  var here = [].slice.call(document.querySelectorAll('#product-grid a[href*="/products/"]')).map(function (e) { return (e.getAttribute('href').split('/products/')[1] || '').split(/[?#]/)[0]; });
  here = here.filter(function (h, i) { return h && here.indexOf(h) === i; });
  var sibs = G.c.filter(function (c) { return c.u !== path; });
  if (!sibs.length) return;

  // related products: from sibling collections, not on this page
  var score = {};
  sibs.forEach(function (c) { c.h.forEach(function (h) { if (P[h] && here.indexOf(h) < 0 && avail(P[h]).length) score[h] = (score[h] || 0) + 1; }); });
  function br(h) { var i = BEST.indexOf(h); return i < 0 ? 999 : i; }
  // mix collections: take the best product from each sibling collection in turn
  var lists = sibs.map(function (c) { return c.h.filter(function (h) { return score[h]; }).sort(function (a, b) { return score[b] - score[a] || br(a) - br(b); }); });
  var rel = [], round = 0, added = true;
  while (rel.length < 12 && added) { added = false; lists.forEach(function (l) { if (rel.length < 12 && l[round] && rel.indexOf(l[round]) < 0) { rel.push(l[round]); added = true; } else if (l[round]) added = true; }); round++; }

  var css = [
    '.kpl{padding:40px 0 8px;font-family:var(--font-body-family,Lato),sans-serif;color:rgb(' + INK + ')}',
    '.kpl-in{max-width:1320px;margin:0 auto;padding:0 40px}',
    '.kpl-h{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:16px}',
    '.kpl-h small{display:block;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgb(' + GOLD + ');margin-bottom:4px}',
    '.kpl-h h2{margin:0;font-family:var(--font-heading-family,Lato),sans-serif;font-weight:400;font-size:32px;line-height:1.1;color:rgb(' + BROWN + ');text-transform:uppercase}',
    '.kpl-h a{font-size:14px;font-weight:600;color:rgb(' + BROWN + ');text-decoration:underline;text-underline-offset:3px;white-space:nowrap}',
    '.kpl-nav{display:flex;gap:8px}',
    '.kpl-nav button{width:38px;height:38px;border-radius:50%;border:1px solid rgba(' + BROWN + ',.35);background:#fff;color:rgb(' + BROWN + ');cursor:pointer;display:flex;align-items:center;justify-content:center}',
    '.kpl-nav button:disabled{opacity:.35;cursor:default}',
    '.kpl-nav svg{width:13px;height:13px}',
    '.kpl-track{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:2px 2px 6px}',
    '.kpl-track::-webkit-scrollbar{display:none}',
    /* collections */
    '.kpl-col{flex:0 0 172px;scroll-snap-align:start;display:flex;flex-direction:column;border-radius:14px;overflow:hidden;background:#fff;border:1px solid #f1e4e1;text-decoration:none!important;color:rgb(' + INK + ')!important;transition:box-shadow .2s,transform .2s}',
    '.kpl-col:hover{box-shadow:0 8px 20px rgba(60,40,10,.1);transform:translateY(-2px)}',
    '.kpl-col i{display:block;aspect-ratio:1/1;background:rgb(' + CREAM + ');overflow:hidden}',
    '.kpl-col i img{width:100%;height:100%;object-fit:cover}',
    '.kpl-col span{padding:10px 12px 12px;display:flex;flex-direction:column;gap:2px}',
    '.kpl-col b{font-size:14px;line-height:1.3}',
    '.kpl-col em{font-style:normal;font-size:12px;color:#7a6f68}.kpl-col em strong{color:rgb(' + BROWN + ');font-weight:700}',
    /* products */
    '.kpl-c{flex:0 0 220px;scroll-snap-align:start;display:flex;flex-direction:column;border:1px solid #f1e4e1;border-radius:14px;overflow:hidden;background:#fff;transition:box-shadow .2s}',
    '.kpl-c:hover{box-shadow:0 6px 18px rgba(60,40,10,.08)}',
    '.kpl-img{position:relative;display:block;aspect-ratio:1/1;background:#faf7f2}',
    '.kpl-img img{width:100%;height:100%;object-fit:cover}',
    '.kpl-off{position:absolute;top:8px;right:8px;font-size:11px;font-weight:700;border-radius:999px;padding:4px 8px;background:#1d8a3a;color:#fff}',
    '.kpl-rate{position:absolute;left:8px;bottom:8px;display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,.94);box-shadow:0 2px 8px rgba(0,0,0,.12);font-size:12px;font-weight:600}',
    '.kpl-rate b{color:#f2a900}.kpl-rate i{font-style:normal;font-weight:500;color:#6b6460}',
    '.kpl-b{flex:1;display:flex;flex-direction:column;gap:4px;padding:10px 12px 12px}',
    '.kpl-from{font-size:11.5px;color:#8b7f78}',
    '.kpl-t{font-size:13.5px;line-height:1.35;color:#222!important;text-decoration:none!important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.7em}',
    '.kpl-t:hover{color:rgb(' + BROWN + ')!important}',
    '.kpl-px{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;font-size:12.5px}',
    '.kpl-px b{font-size:15px;font-weight:700}.kpl-px s{color:#8b8580;font-size:12px}.kpl-px em{font-style:normal;font-weight:700;color:#1d8a3a;font-size:12px}',
    '.kpl-add{margin-top:auto;height:38px;border-radius:999px;border:1.5px solid rgb(' + GOLD + ');background:#fff;color:rgb(' + INK + ');font:inherit;font-size:13px;font-weight:700;cursor:pointer;transition:background .2s,color .2s}',
    '.kpl-add:hover{background:rgb(' + GOLD + ');color:#fff}',
    '.kpl+.kpl{padding-top:28px}',
    '@media (max-width:767px){.kpl{padding:28px 0 4px}.kpl-in{padding:0 14px}.kpl-h h2{font-size:23px}.kpl-nav{display:none}.kpl-col{flex-basis:34vw}.kpl-col span{padding:8px 9px 10px}.kpl-col b{font-size:12.5px}.kpl-c{flex-basis:44vw}.kpl-b{padding:8px 10px 10px}.kpl-t{font-size:12.5px}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var L = '<svg viewBox="0 0 12 12" fill="none"><path d="M7.5 2.5L4 6l3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var R = '<svg viewBox="0 0 12 12" fill="none"><path d="M4.5 2.5L8 6l-3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function nav(id) { return '<div class="kpl-nav" data-kpl-nav="' + id + '"><button type="button" data-dir="-1" aria-label="Previous">' + L + '</button><button type="button" data-dir="1" aria-label="Next">' + R + '</button></div>'; }

  // which sibling collection a related product comes from (first match), for a small "from" label
  function fromCol(h) { for (var i = 0; i < sibs.length; i++) if (sibs[i].h.indexOf(h) > -1) return sibs[i].n; return ''; }

  var s1 = document.createElement('section'); s1.className = 'kpl'; s1.setAttribute('aria-label', 'More in ' + G.t);
  s1.innerHTML = '<div class="kpl-in"><div class="kpl-h"><div><small>Explore more</small><h2>More in ' + esc(G.t) + '</h2></div>' + nav('c') + '</div><div class="kpl-track" data-kpl-track="c">' +
    sibs.map(function (c) {
      var lo = Math.min.apply(null, c.h.filter(function (h) { return P[h]; }).map(function (h) { var vs = avail(P[h]).length ? avail(P[h]) : P[h].variants; return Math.min.apply(null, vs.map(function (v) { return cents(v.price); })); }));
      return '<a class="kpl-col" href="' + esc(c.u) + '"><i><img src="' + esc(img(c.i, 360)) + '" alt="" loading="lazy"></i><span><b>' + esc(c.n) + '</b>' + (isFinite(lo) ? '<em>Starting from <strong>' + money(lo) + '</strong></em>' : '') + '</span></a>';
    }).join('') + '</div></div>';

  var s2 = null;
  if (rel.length) {
    s2 = document.createElement('section'); s2.className = 'kpl'; s2.setAttribute('aria-label', 'You may also like');
    s2.innerHTML = '<div class="kpl-in"><div class="kpl-h"><div><small>Goes well with this</small><h2>You may also like</h2></div>' + nav('p') + '</div><div class="kpl-track" data-kpl-track="p">' +
      rel.map(function (h) {
        var p = P[h], v = avail(p)[0] || p.variants[0], m = multi(p), now = cents(v.price), was = cents(v.compare_at_price), off = was > now ? Math.round((was - now) / was * 100) : 0;
        var r = p.rating || [0, 0], url = '/products/' + h;
        return '<div class="kpl-c"><a class="kpl-img" href="' + url + '" tabindex="-1" aria-hidden="true"><img src="' + esc(img(p.images[0], 400)) + '" alt="" loading="lazy">' +
          (off ? '<span class="kpl-off">' + off + '% OFF</span>' : '') +
          (r[1] ? '<span class="kpl-rate"><b>★</b>' + (+r[0]).toFixed(1).replace(/\.0$/, '') + ' <i>(' + r[1] + ')</i></span>' : '') + '</a>' +
          '<div class="kpl-b"><span class="kpl-from">' + esc(fromCol(h)) + '</span><a class="kpl-t" href="' + url + '">' + esc(p.title) + '</a>' +
          '<div class="kpl-px">' + (m ? 'From ' : '') + '<b>' + money(now) + '</b>' + (off ? '<s>' + money(was) + '</s>' : '') + '</div>' +
          '<button type="button" class="kpl-add" data-kpl-add="' + esc(h) + '">' + (m ? 'Choose option' : 'Add to cart') + '</button></div></div>';
      }).join('') + '</div></div>';
  }

  function mount() {
    var foot = document.querySelector('.shopify-section-group-footer-group') || document.querySelector('footer');
    if (!foot) return false;
    var rv = document.querySelector('.krv');
    var anchor = rv && rv.parentNode === foot.parentNode ? rv : foot;
    anchor.parentNode.insertBefore(s1, anchor);
    if (s2) anchor.parentNode.insertBefore(s2, anchor);
    return true;
  }
  if (!mount()) return;
  // recently viewed (recent.js runs later) must come after these sections, right above the footer
  document.addEventListener('DOMContentLoaded', function () {
    var rv = document.querySelector('.krv'), last = s2 || s1;
    if (rv && rv.previousElementSibling !== last && last.parentNode === rv.parentNode) last.parentNode.insertBefore(rv, last.nextSibling);
  });

  [s1, s2].forEach(function (sec) {
    if (!sec) return;
    var tr = sec.querySelector('.kpl-track'), nv = sec.querySelector('.kpl-nav');
    function state() { var b = nv.querySelectorAll('button'), max = tr.scrollWidth - tr.clientWidth - 2; b[0].disabled = tr.scrollLeft <= 2; b[1].disabled = tr.scrollLeft >= max; nv.style.visibility = max <= 0 ? 'hidden' : ''; }
    tr.addEventListener('scroll', state, { passive: true }); setTimeout(state, 50);
    sec.addEventListener('click', function (e) {
      var n = e.target.closest('[data-kpl-nav] button'); if (n) { tr.scrollBy({ left: +n.dataset.dir * tr.clientWidth * 0.8, behavior: 'smooth' }); return; }
      var b = e.target.closest('[data-kpl-add]'); if (!b) return;
      var p = P[b.dataset.kplAdd]; if (!p) return;
      if (multi(p) && VM) VM.open(p.handle, b); else if (VM && VM.add) VM.add((avail(p)[0] || p.variants[0]).id, 1, b);
    });
  });
})();
