/* Vinod — "Complete the set" bundle on product pages (mockup).
 * This product + 2 matching products at their normal prices (no bundle discount);
 * shoppers tick what they want, pick options, and add everything in one tap. */
(function () {
  'use strict';
  var VM = window.KraftVariantModal, KC = window.KraftCart, M = window.KraftMock;
  var SEL = '.product__info-container product-form form[data-type="add-to-cart-form"]';
  var form0 = document.querySelector(SEL);
  if (!form0 || !VM || !KC || !KC.addMany || !M) return;
  var handle = (location.pathname.split('/products/')[1] || '').split(/[/?#]/)[0], P = VM.products, me = P[handle];
  if (!me) return;
  var BROWN = '183,28,28', GOLD = '183,28,28', CREAM = '253,245,243';

  function cents(x) { return Math.round(parseFloat(x || 0) * 100); }
  function money(c) { return '₹' + Math.round(c / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(src, w) { if (!src) return ''; src = src.replace(/^https?:/, 'https:'); return src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }
  function form() { return document.querySelector(SEL) || form0; }
  function isDef(p) { return p.variants.length === 1 && /default title/i.test(p.variants[0].title); }
  function pageVariant() {
    var inp = form().querySelector('input[name="id"]'), id = (inp && inp.value) || new URLSearchParams(location.search).get('variant');
    return me.variants.filter(function (v) { return String(v.id) === String(id); })[0] || me.variants[0];
  }

  /* ---------------------------------------------------------------- pick 2 companions */
  var SERIES = ['platinum', 'zest', 'ceravit', 'freya', 'legacy', 'ferona', 'hanos', 'hard anodised', 'luxe', 'grandior', 'tivoli', 'trevi', 'bremen', 'letten', 'veneto', 'europa', 'amalfi', 'trento', 'almaty', 'tuscany', 'di-wave', 'gen-z'];
  var KINDS = ['pressure cooker', 'kadai', 'kadhai', 'frypan', 'fry pan', 'tawa', 'saucepan', 'saucepot', 'sauce pot', 'tasla', 'tope', 'handi', 'tadka pan', 'appam', 'paniyarakkal', 'grill pan', 'saute pan', 'biryani pot', 'pasta pot', 'milkpan', 'lagan', 'langdi', 'toaster', 'bottle', 'spatula', 'ladle'];
  function series(t) { t = t.toLowerCase(); for (var i = 0; i < SERIES.length; i++) if (t.indexOf(SERIES[i]) > -1) return SERIES[i]; return ''; }
  function kind(t) { t = t.toLowerCase(); for (var i = 0; i < KINDS.length; i++) if (t.indexOf(KINDS[i]) > -1) return KINDS[i].replace('kadhai', 'kadai').replace('fry pan', 'frypan').replace('katori', 'vati').replace('spice box', 'masala'); return ''; }
  var isSet = function (t) { return /combo|cookware set|pro set|mini set|tasla set|\d+\s*pcs\s*set/i.test(t); };   // skip ready-made cookware combos
  function companions() {
    var mySeries = series(me.title), myKind = kind(me.title), myTags = (me.tags || []).map(function (t) { return t.toLowerCase(); });
    var used = {}; used[myKind] = 1;
    var scored = Object.keys(P).map(function (h) { return P[h]; }).filter(function (p) {
      return p.handle !== me.handle && p.product_type !== 'Spare Parts' && !/test/i.test(p.handle) && p.variants.some(function (v) { return v.available; }) && !isSet(p.title);
    }).map(function (p) {
      var s = 0, k = kind(p.title), sr = series(p.title);
      if (mySeries && sr === mySeries) s += 10;
      if ((p.product_type || '') === (me.product_type || '')) s += 3;
      (p.tags || []).forEach(function (t) { if (myTags.indexOf(t.toLowerCase()) > -1 && !/^(vinod|new arrivals|corporate|bestseller.*)$/i.test(t)) s += 1; });
      if (k && k === myKind) s -= 20;           // don't bundle two of the same thing
      return { p: p, s: s, k: k };
    }).sort(function (a, b) { return b.s - a.s; });
    var out = [];
    for (var i = 0; i < scored.length && out.length < 2; i++) {
      var x = scored[i]; if (x.s <= 0) break;
      if (x.k && used[x.k]) continue;
      used[x.k || ('_' + i)] = 1; out.push(x.p);
    }
    return out;
  }
  var mates = companions();
  if (!mates.length) return;

  /* ---------------------------------------------------------------- styles */
  var css = [
    '.kbd{margin:18px 0 6px;border:1px solid rgba(' + BROWN + ',.2);border-radius:14px;background:#fff;overflow:hidden;font-family:var(--font-body-family,Lato),sans-serif;color:rgb(26,26,26)}',
    '.kbd-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:14px 16px 10px;background:rgb(' + CREAM + ');border-bottom:1px solid #efdfdb}',
    '.kbd-h b{font-family:var(--font-heading-family,Lato),sans-serif;font-weight:400;font-size:22px;color:rgb(' + BROWN + ');line-height:1.1}',
    '.kbd-h small{font-size:12.5px;color:#6b5f58}',
    '.kbd-imgs{display:flex;align-items:center;gap:6px;padding:14px 16px 4px}',
    '.kbd-imgs a{flex:0 0 auto;width:72px;height:72px;border-radius:10px;overflow:hidden;border:1px solid #eee;background:#fff;transition:opacity .2s}',
    '.kbd-imgs a.is-off{opacity:.35}',
    '.kbd-imgs img{width:100%;height:100%;object-fit:cover}',
    '.kbd-imgs i{font-style:normal;font-size:20px;color:#b5a99d;font-weight:300}',
    '.kbd-list{list-style:none;margin:0;padding:4px 16px 0}',
    '.kbd-row{display:grid;grid-template-columns:24px minmax(0,1fr) auto;gap:10px;align-items:start;padding:10px 0;border-bottom:1px solid #f1ece6}',
    '.kbd-row:last-child{border-bottom:0}',
    '.kbd-chk{position:relative;width:22px;height:22px;margin-top:1px;cursor:pointer}',
    '.kbd-chk input{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;cursor:pointer;z-index:1}',
    '.kbd-chk span{display:flex;width:22px;height:22px;border-radius:6px;border:2px solid #b8b0a8;background:#fff;align-items:center;justify-content:center;color:transparent;transition:all .15s}',
    '.kbd-chk span svg{width:14px;height:14px}',
    '.kbd-chk input:checked+span{background:rgb(' + GOLD + ');border-color:rgb(' + GOLD + ');color:#fff}',
    '.kbd-chk input:disabled+span{opacity:.4}',
    '.kbd-chk input:focus-visible+span{outline:2px solid rgb(' + BROWN + ');outline-offset:2px}',
    '.kbd-t{font-size:14px;line-height:1.35;color:#222;text-decoration:none;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.kbd-t b{font-weight:600}',
    '.kbd-t:hover{color:rgb(' + BROWN + ')}',
    '.kbd-this{display:inline-block;font-size:10.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;background:rgb(' + BROWN + ');color:#fff;border-radius:999px;padding:1px 7px;margin-right:6px;vertical-align:1px}',
    '.kbd-var{margin-top:6px;display:inline-flex;align-items:center;gap:12px;min-height:38px;padding:4px 12px;border:1px solid rgba(' + BROWN + ',.45);border-radius:8px;background:#fff;font:inherit;font-size:13.5px;font-weight:600;color:rgb(26,26,26);cursor:pointer;text-align:left;transition:border-color .2s,box-shadow .2s,background .3s}',
    '.kbd-var:hover{border-color:rgb(' + BROWN + ');box-shadow:0 0 0 3px rgba(' + BROWN + ',.1)}',
    '.kbd-var small{display:block;font-size:10px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:#8b7f78;line-height:1.2}',
    '.kbd-var i{font-style:normal;font-size:12px;font-weight:700;color:rgb(' + BROWN + ');display:flex;align-items:center;gap:4px;white-space:nowrap}',
    '.kbd-var i svg{width:10px;height:10px}',
    '.kbd-var.is-upd{background:#effaf2;border-color:#9fd3ae}',
    '.kbd-sel{margin-top:6px;height:32px;max-width:100%;border:1px solid rgba(' + BROWN + ',.4);border-radius:8px;background:#fff;font:inherit;font-size:13px;padding:0 28px 0 10px;color:rgb(26,26,26);cursor:pointer}',
    '.kbd-sel:focus{outline:none;border-color:rgb(' + BROWN + ')}',
    '.kbd-opt{margin-top:4px;font-size:12.5px;color:#6b5f58}',
    '.kbd-oos{margin-top:4px;font-size:12px;color:#a35a00}',
    '.kbd-px{text-align:right;white-space:nowrap;line-height:1.25}',
    '.kbd-px b{display:block;font-size:15px;font-weight:700}',
    '.kbd-px s{font-size:12px;color:#8b8580}',
    '.kbd-row.is-off .kbd-t,.kbd-row.is-off .kbd-px{opacity:.5}',
    '.kbd-f{display:flex;align-items:center;gap:14px;padding:12px 16px 16px;border-top:1px solid #efdfdb;background:#fff}',
    '.kbd-tot{flex:0 0 auto;font-size:13px;color:#6b5f58;line-height:1.3}',
    '.kbd-tot b{display:block;font-size:20px;color:rgb(26,26,26);font-weight:700}',
    '.kbd-btn{flex:1;min-height:50px;border:0;border-radius:999px;background:rgb(' + BROWN + ');color:#fff;font:inherit;font-size:15px;font-weight:700;letter-spacing:.03em;cursor:pointer;transition:background .2s}',
    '.kbd-btn:hover{background:rgb(' + GOLD + ')}',
    '.kbd-btn:disabled{background:#c9c1b4;cursor:not-allowed}',
    '@media (max-width:767px){.kbd-imgs a{width:60px;height:60px}.kbd-h b{font-size:19px}.kbd-f{flex-wrap:wrap}.kbd-tot{width:100%;display:flex;justify-content:space-between;align-items:baseline}.kbd-tot b{display:inline;font-size:18px}.kbd-btn{width:100%}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var CHEV = '<svg viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="M2 3.5l3 3 3-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CHK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------------------------------------------------------------- state + render */
  var rows = [{ p: me, self: true, on: true, vid: null }].concat(mates.map(function (p) {
    var v = p.variants.filter(function (x) { return x.available; })[0]; return { p: p, self: false, on: true, vid: v.id };
  }));
  var box = document.createElement('section'); box.className = 'kbd'; box.setAttribute('aria-label', 'Buy the complete set');
  var forced = null;
  function variantOf(r) {
    var id = r.self ? (forced || pageVariant().id) : r.vid;
    return r.p.variants.filter(function (v) { return String(v.id) === String(id); })[0] || r.p.variants[0];
  }
  function render() {
    var list = rows.map(function (r, i) {
      var v = variantOf(r), pr = cents(v.price), cmp = cents(v.compare_at_price), url = '/products/' + r.p.handle;
      var on = r.on && v.available;
      var opt = isDef(r.p) ? '' : '<button type="button" class="kbd-var" data-kbd-change="' + i + '" aria-haspopup="dialog" aria-label="Change ' + esc((r.p.options || ['option'])[0]) + ' for ' + esc(r.p.title) + ' (now ' + esc(v.title) + ')">' +
        '<span><small>' + esc((r.p.options || ['Option'])[0]) + '</small>' + esc(v.title) + '</span><i>Change' + CHEV + '</i></button>';
      return '<li class="kbd-row' + (on ? '' : ' is-off') + '"><label class="kbd-chk"><input type="checkbox" data-kbd-on="' + i + '"' + (on ? ' checked' : '') + (v.available ? '' : ' disabled') + ' aria-label="Include ' + esc(r.p.title) + '"><span>' + CHK + '</span></label>' +
        '<div><a class="kbd-t" href="' + url + '">' + '<b>' + esc(r.p.title) + '</b></a>' + opt +
        (v.available ? '' : '<div class="kbd-oos">Selected option is sold out</div>') + '</div>' +
        '<div class="kbd-px"><b>' + money(pr) + '</b>' + (cmp > pr ? '<s>' + money(cmp) + '</s>' : '') + '</div></li>';
    }).join('');
    var picked = rows.filter(function (r) { return r.on && variantOf(r).available; });
    var total = picked.reduce(function (a, r) { return a + cents(variantOf(r).price); }, 0);
    var imgs = rows.map(function (r, i) {
      var v = variantOf(r);
      return (i ? '<i aria-hidden="true">+</i>' : '') + '<a href="/products/' + r.p.handle + '" class="' + (r.on && v.available ? '' : 'is-off') + '" tabindex="-1" aria-hidden="true"><img src="' + esc(img(v.featured_image || r.p.images[0], 160)) + '" alt="" loading="lazy"></a>';
    }).join('');
    box.innerHTML = '<div class="kbd-h"><b>Complete the set</b><small>Buy them together in one tap</small></div>' +
      '<div class="kbd-imgs">' + imgs + '</div><ul class="kbd-list">' + list + '</ul>' +
      '<div class="kbd-f"><div class="kbd-tot">Total for ' + picked.length + ' item' + (picked.length === 1 ? '' : 's') + '<b>' + money(total) + '</b></div>' +
      '<button type="button" class="kbd-btn" data-kbd-add' + (picked.length ? '' : ' disabled') + '>' + (picked.length === rows.length ? 'Add all ' + picked.length + ' to cart' : picked.length ? 'Add ' + picked.length + ' to cart' : 'Select items') + '</button></div>';
  }
  box.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('[data-kbd-on]')) { rows[+t.dataset.kbdOn].on = t.checked; render(); }
  });
  function changeVariant(i, btn) {
    var r = rows[i], v = variantOf(r);
    VM.open(r.p.handle, btn, v.id, { label: 'Update bundle', onSelect: function (id) {
      if (r.self) {   // the page's own product: switch the page selection too (sticky bar syncs it)
        var nv = me.variants.filter(function (x) { return String(x.id) === String(id); })[0];
        document.dispatchEvent(new CustomEvent('kraft:variant-select', { detail: { handle: me.handle, id: nv.id, options: nv.options || [nv.title] } }));
        forced = String(id);
      } else r.vid = id;
      r.on = true; render();
      var b2 = box.querySelector('[data-kbd-change="' + i + '"]'); if (b2) { b2.classList.add('is-upd'); b2.focus({ preventScroll: true }); setTimeout(function () { b2.classList.remove('is-upd'); }, 1200); }
    } });
  }
  box.addEventListener('click', function (e) {
    var ch = e.target.closest('[data-kbd-change]');
    if (ch) { changeVariant(+ch.dataset.kbdChange, ch); return; }
    if (!e.target.closest('[data-kbd-add]')) return;
    var list = rows.filter(function (r) { return r.on && variantOf(r).available; }).map(function (r) { return { id: variantOf(r).id, qty: 1 }; });
    if (list.length) KC.addMany(list);
  });

  /* ---------------------------------------------------------------- mount below the Add to cart button */
  function mount() {
    var buy = document.querySelector('.product__info-container .kqa-row') || (document.querySelector('.product__info-container product-form') || {}).parentElement;
    if (buy && !box.isConnected) buy.parentNode.insertBefore(box, buy.nextSibling);
  }
  render(); mount();
  var lastV = pageVariant().id;
  setInterval(function () { mount(); var v = pageVariant().id; if (forced && String(v) === forced) forced = null; if (v !== lastV) { lastV = v; if (!forced) render(); } }, 600);
})();
