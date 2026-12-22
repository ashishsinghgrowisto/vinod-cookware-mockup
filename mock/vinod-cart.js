/* Vinod — cart drawer (same structure as the ALVA mockup cart).
 * Rewards ladder (free delivery -> free gift -> bonus gift), tick-to-keep lines (untick = move to 'Move back to cart'),
 * side column with "You may also like" or the 'Move back to cart' list, coupon box with available coupons,
 * order note, total with price-details popover and checkout.
 * Replaces the theme drawer: every theme / modal / sticky-bar call to <m-cart-drawer>.open() lands here. */
(function () {
  'use strict';
  var M = window.KraftMock; if (!M) return;
  var CART_KEY = 'vinod_mock_cart_v1', SAVED_KEY = 'vinod_cart_saved_v1';
  var P = {}, BYV = {}; M.products.forEach(function (p) { P[p.handle] = p; p.variants.forEach(function (v) { BYV[v.id] = { p: p, v: v }; }); });

  /* ------------------------------------------------------------ demo offers (edit freely) */
  var TIERS = [
    { key: 'ship', at: 50000, label: 'Free delivery', short: 'FREE delivery' },
    { key: 'gift1', at: 249900, label: 'Free gift', short: 'a FREE ICY Classic Steel Bottle', handle: 'vinod-icy-classic-bottle' },
    { key: 'gift2', at: 499900, label: 'Bonus gift', short: 'a FREE Hard Anodised Tadka Pan', handle: 'vinod-hard-anodised-tadka-pan-small' }
  ];
  var COUPONS = [
    { code: 'WELCOME10', title: '10% off your first order', desc: 'On orders over ₹999. Max discount ₹300.', type: 'pct', value: 10, min: 99900, max: 30000 },
    { code: 'VINOD200', title: 'Flat ₹200 off', desc: 'On orders of ₹2,499 or more.', type: 'flat', value: 20000, min: 249900 },
    { code: 'TRIPLY15', title: '15% off Triply cookware', desc: 'Applies to Triply cookware in your cart. Max discount ₹500.', type: 'pct', value: 15, min: 0, max: 50000, match: /triply/i, matchName: 'Triply' },
    { code: 'MEGA500', title: 'Flat ₹500 off', desc: 'On orders of ₹4,999 or more.', type: 'flat', value: 50000, min: 499900 }
  ];

  /* ------------------------------------------------------------ helpers */
  function cents(x) { return Math.round(parseFloat(x || 0) * 100); }
  function money(c) { return '₹' + Math.round(c / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(src, w) { if (!src) return ''; src = src.replace(/^https?:/, 'https:'); return src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function raw() { var c = read(CART_KEY, null); return c && c.items ? c : { items: [], note: '', attributes: {} }; }
  var tq = [], tBusy = false;
  function toast(msg, opts) {   // queued, so an "Added to cart" confirmation is not hidden by a reward message
    if (opts && opts.first) tq.unshift(msg); else tq.push(msg);
    if (!tBusy) nextToast();
  }
  function nextToast() {
    var msg = tq.shift(); if (!msg) { tBusy = false; return; }
    tBusy = true;
    var t = document.createElement('div'); t.className = 'kc-toast'; t.setAttribute('role', 'status'); t.innerHTML = msg;
    document.body.appendChild(t); requestAnimationFrame(function () { t.classList.add('is-in'); });
    setTimeout(function () { t.classList.remove('is-in'); setTimeout(function () { t.remove(); nextToast(); }, 220); }, tq.length ? 1800 : 2400);
  }

  /* ------------------------------------------------------------ coupons + rewards */
  function evalCoupon(code, items) {
    var c = typeof code === 'string' ? COUPONS.filter(function (x) { return x.code === String(code).trim().toUpperCase(); })[0] : code;
    if (!c) return { ok: false, reason: 'This code isn’t valid. Check the spelling or pick one below.' };
    var sub = 0, base = 0;
    items.forEach(function (i) { var l = i.price * i.quantity; sub += l; if (!c.match || c.match.test(i.product_title)) base += l; });
    if (c.match && !base) return { ok: false, coupon: c, reason: 'Add a ' + c.matchName + ' product to use this code.' };
    if (sub < c.min) return { ok: false, coupon: c, need: c.min - sub, reason: 'Add ' + money(c.min - sub) + ' more to use ' + c.code + '.' };
    var amt = c.type === 'pct' ? Math.round(base * c.value / 100) : c.value;
    if (c.max) amt = Math.min(amt, c.max);
    return { ok: true, coupon: c, amount: Math.min(amt, sub) };
  }
  function tierState(total) {
    var done = TIERS.filter(function (t) { return total >= t.at; }), next = TIERS.filter(function (t) { return total < t.at; })[0] || null, pct = 0;
    TIERS.forEach(function (t, i) { var from = i ? TIERS[i - 1].at : 0; pct += (100 / TIERS.length) * Math.max(0, Math.min(1, (total - from) / (t.at - from))); });
    return { done: done, next: next, need: next ? next.at - total : 0, pct: Math.round(pct * 10) / 10 };
  }

  /* ------------------------------------------------------------ cart model (same storage as the shim) */
  /* auto-apply the best valid coupon (unless the shopper removed one); re-picks while it is auto */
  function autoBest() {
    var r = raw(), items = M.cart().items; if (r.noAuto || !items.length) return;
    if (r.coupon && !r.auto) return;
    var b = COUPONS.map(function (x) { return { c: x, e: evalCoupon(x, items) }; }).filter(function (x) { return x.e.ok; }).sort(function (a, b) { return b.e.amount - a.e.amount; })[0];
    var code = b ? b.c.code : null;
    if (code !== (r.coupon || null)) { r.coupon = code; r.auto = code ? 1 : 0; write(CART_KEY, r); }
  }
  function cart() {
    autoBest();
    var c = raw(), cj = M.cart(), items = cj.items;
    var ev = c.coupon ? evalCoupon(c.coupon, items) : null, disc = ev && ev.ok ? ev.amount : 0;
    var sub = cj.total_price, total = sub - disc;
    var gifts = items.length ? TIERS.filter(function (t) { return t.handle && total >= t.at && P[t.handle]; }).map(function (t) {
      var p = P[t.handle], v = p.variants[0];
      return { gift: t.label, title: p.title, handle: p.handle, image: v.featured_image || p.images[0], value: cents(v.price) };
    }) : [];
    var VR = window.VinodRewards, pts = VR && items.length ? VR.redeemFor(total) : 0;   // Vinod Rewards points used (1 point = Rs 1)
    total -= pts * 100;
    return { items: items, count: cj.item_count, sub: sub, disc: disc, pts: pts, total: total, auto: !!c.auto, coupon: c.coupon || null, ev: ev, note: c.note || '', gifts: gifts };
  }
  function setQty(line, q) {
    var c = raw(); if (!c.items[line]) return;
    if (q <= 0) c.items.splice(line, 1); else c.items[line].quantity = Math.min(q, 99);
    write(CART_KEY, c); changed();
  }
  function addVariant(id, q) {
    var c = raw(), ex = c.items.filter(function (i) { return String(i.id) === String(id); })[0];
    if (ex) ex.quantity += q || 1; else c.items.push({ id: +id, quantity: q || 1, properties: {} });
    write(CART_KEY, c); changed();
  }
  function setCoupon(code) { var c = raw(); c.coupon = code || null; c.auto = 0; if (code) c.noAuto = 0; write(CART_KEY, c); }
  function setNote(n) { var c = raw(); c.note = n; write(CART_KEY, c); }
  function changed() {
    var cj = M.cart();
    if (window.VinodBubble) window.VinodBubble(cj.item_count);
    try { if (window.publish && window.PUB_SUB_EVENTS) window.publish(window.PUB_SUB_EVENTS.cartUpdate, { source: 'mock', cartData: cj }); } catch (e) {}
  }

  /* ------------------------------------------------------------ icons */
  var I = {
    close: '<svg viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    x: '<svg viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    minus: '<svg viewBox="0 0 14 14"><rect x="1" y="6.2" width="12" height="1.6" rx=".8" fill="currentColor"/></svg>',
    plus: '<svg viewBox="0 0 14 14"><path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    chk: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    tag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12.2V4.6A1.6 1.6 0 0 1 4.6 3h7.6l8.6 8.6a1.6 1.6 0 0 1 0 2.3l-6.9 6.9a1.6 1.6 0 0 1-2.3 0z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="8" cy="8" r="1.6" fill="currentColor"/></svg>',
    gift: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM3 7h18v4H3zM12 7v14M12 7S10.6 3 8.3 3C6.9 3 6 3.9 6 5c0 1.4 1.4 2 3 2h3zm0 0s1.4-4 3.7-4C17.1 3 18 3.9 18 5c0 1.4-1.4 2-3 2h-3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    truck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v10H2zM13 9h4.5l3.5 3.5V16h-8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="6" cy="17.5" r="1.8" fill="#fff" stroke="currentColor" stroke-width="1.6"/><circle cx="17" cy="17.5" r="1.8" fill="#fff" stroke="currentColor" stroke-width="1.6"/></svg>',
    note: '<svg viewBox="0 0 17 17" fill="none" aria-hidden="true"><rect x="2" y="2.5" width="13" height="12" rx="2.5" stroke="currentColor" stroke-width="1.3"/><path d="M5.5 7h6M5.5 10h4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    chev: '<svg viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="M3.5 2l3 3-3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bag: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7V5.5a5 5 0 0 1 10 0V7h2.2l1 11.5H1.8L2.8 7zM7 7h6V5.5a3 3 0 0 0-6 0z" fill="currentColor"/></svg>',
    cartE: '<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M8 12h7l6 30h28l6-22H19" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="25" cy="50" r="3.5" stroke="currentColor" stroke-width="2.4"/><circle cx="45" cy="50" r="3.5" stroke="currentColor" stroke-width="2.4"/></svg>'
  };

  /* ------------------------------------------------------------ markup pieces */
  function off(price, cmp) { return cmp && cmp > price ? Math.round((cmp - price) / cmp * 100) : 0; }
  function rewardsHTML(c) {
    if (!c.items.length) return '';
    var st = tierState(c.total + (c.pts || 0) * 100);   // rewards ladder counts order value before points
    try {
      var prev = +sessionStorage.getItem('vinod_rw_done') || 0;
      if (st.done.length > prev) { var t = st.done[st.done.length - 1]; setTimeout(function () { toast(t.key === 'ship' ? '🚚 Free delivery unlocked!' : '🎁 ' + t.label + ' unlocked – added to your cart'); }, 350); }
      sessionStorage.setItem('vinod_rw_done', st.done.length);
    } catch (e) {}
    return ladderHTML(c.total + (c.pts || 0) * 100);
  }
  /* the rewards ladder on its own: used in the cart, on product pages and in the variant modal
   * opts.withItem: the total includes the item being viewed, so the message says so */
  function ladderHTML(total, opts) {
    opts = opts || {};
    var st = tierState(total);
    var msg = st.next
      ? (opts.withItem ? 'With this item, add <b>' : 'Add <b>') + money(st.need) + '</b> more to get <b>' + esc(st.next.short) + '</b>'
      : (opts.withItem ? '\ud83c\udf89 With this item you unlock <b>free delivery + 2 free gifts</b>!' : '\ud83c\udf89 You\u2019ve unlocked <b>free delivery + 2 free gifts</b>!');
    if (st.next && opts.withItem && st.done.length) msg = '<span class="kc-rw-got">\u2713 ' + esc(st.done[st.done.length - 1].label) + ' with this item.</span> ' + msg.replace('With this item, add', 'Add');
    var nodes = TIERS.map(function (t, i) {
      return '<li class="kc-rw-n' + (total >= t.at ? ' is-on' : '') + (st.next === t ? ' is-next' : '') + '" style="left:' + ((i + 1) * 100 / TIERS.length) + '%">' +
        '<span class="kc-rw-dot">' + (t.key === 'ship' ? I.truck : I.gift) + '</span><span class="kc-rw-l">' + esc(t.label) + '<small>' + money(t.at) + '</small></span></li>';
    }).join('');
    return '<div class="kc-rw' + (st.next ? '' : ' is-full') + (opts.cls ? ' ' + opts.cls : '') + '" role="region" aria-label="Cart rewards"><div class="kc-rw-msg" aria-live="polite">' + msg + '</div>' +
      '<div class="kc-rw-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + st.pct + '" aria-valuetext="' + st.done.length + ' of 3 rewards unlocked"><div class="kc-rw-fill" style="width:' + st.pct + '%"></div><ul>' + nodes + '</ul></div></div>';
  }
  function linesHTML(c) {
    var rows = c.items.map(function (it, i) {
      var pct = off(it.price, it.compare_at_price), url = '/products/' + it.handle + '?variant=' + it.variant_id;
      return '<div class="kc-li" data-line="' + i + '">' +
        '<label class="kc-chk" title="Untick to remove from cart (you can move it back)"><input type="checkbox" checked data-li-save="' + i + '" aria-label="' + esc(it.product_title) + ' is in your cart. Untick to take it out of your cart"><span>' + I.chk + '</span></label>' +
        '<a class="kc-li-img" href="' + url + '"><img src="' + esc(img(it.image, 180)) + '" alt="" loading="lazy"></a>' +
        '<div class="kc-li-b"><a class="kc-li-t" href="' + url + '">' + esc(it.product_title) + '</a>' + (it.variant_title ? '<div class="kc-li-v">' + esc(it.variant_title) + '</div>' : '') +
        '<div class="kc-li-row"><div class="kc-qty" role="group" aria-label="Quantity"><button type="button" data-q="' + i + '" data-d="-1" aria-label="Decrease quantity">' + I.minus + '</button>' +
        '<input type="number" min="0" value="' + it.quantity + '" data-qi="' + i + '" aria-label="Quantity"><button type="button" data-q="' + i + '" data-d="1" aria-label="Increase quantity">' + I.plus + '</button></div>' +
        '<div class="kc-li-px"><b>' + money(it.final_line_price) + '</b>' + (pct ? '<span class="kc-off"><em>↓' + pct + '%</em><s>' + money(it.compare_at_price * it.quantity).slice(1) + '</s></span>' : '') + '</div></div></div>' +
        '<button type="button" class="kc-li-x" data-rm="' + i + '" aria-label="Remove ' + esc(it.product_title) + '">' + I.x + '</button></div>';
    }).join('');
    rows += c.gifts.map(function (g) {
      return '<div class="kc-li kc-li--gift"><span class="kc-gicon" aria-hidden="true">' + I.gift + '</span>' +
        '<a class="kc-li-img" href="/products/' + g.handle + '"><img src="' + esc(img(g.image, 180)) + '" alt="" loading="lazy"></a>' +
        '<div class="kc-li-b"><span class="kc-gtag">' + esc(g.gift) + ' · unlocked</span><a class="kc-li-t" href="/products/' + g.handle + '">' + esc(g.title) + '</a>' +
        '<div class="kc-li-row"><span class="kc-qfix">Qty 1</span><div class="kc-li-px"><b class="kc-free">FREE</b><span class="kc-off"><s>' + money(g.value).slice(1) + '</s></span></div></div></div><span></span></div>';
    }).join('');
    return rows;
  }
  function upsellHTML(c) {
    if (!c.items.length) return '';
    var inCart = {}, w = {};
    c.items.forEach(function (it) {
      inCart[it.handle] = 1; var p = P[it.handle]; if (!p) return;
      (p.tags || []).concat([p.product_type || '']).forEach(function (t) { t = String(t).toLowerCase(); if (t && !/^(vinod|new arrivals|corporate|bestseller.*)$/.test(t)) w[t] = (w[t] || 0) + 1; });
    });
    var giftH = {}; TIERS.forEach(function (t) { if (t.handle) giftH[t.handle] = 1; });
    var picks = M.products.filter(function (p) { return !inCart[p.handle] && !giftH[p.handle] && p.variants.some(function (v) { return v.available; }); }).map(function (p) {
      var s = (p.tags || []).concat([p.product_type || '']).reduce(function (a, t) { return a + (w[String(t).toLowerCase()] || 0); }, 0);
      var v = p.variants[0], d = off(cents(v.price), cents(v.compare_at_price));
      return { p: p, s: s + d / 100 };
    }).sort(function (a, b) { return b.s - a.s; }).slice(0, 10);
    if (!picks.length) return '';
    var cards = picks.map(function (x) {
      var p = x.p, av = p.variants.filter(function (v) { return v.available; }), v = av[0];
      var multi = p.variants.length > 1 && !/default title/i.test(p.variants[0].title);
      var min = Math.min.apply(null, av.map(function (z) { return cents(z.price); }));
      var pct = off(cents(v.price), cents(v.compare_at_price)), url = '/products/' + p.handle;
      return '<div class="kc-up-c"><a class="kc-up-img" href="' + url + '" title="' + esc(p.title) + '"><img src="' + esc(img(p.images[0], 180)) + '" alt="' + esc(p.title) + '" loading="lazy"></a>' +
        '<div class="kc-up-i"><a class="kc-up-t" href="' + url + '">' + esc(p.title) + '</a><div class="kc-up-px"><b>' + (multi ? '<span class="kc-up-from">From </span>' : '') + money(min) + '</b>' +
        (pct ? '<span class="kc-up-off">↓' + pct + '%</span><s>' + money(cents(v.compare_at_price)).slice(1) + '</s>' : '') + '</div></div>' +
        '<button type="button" class="kc-up-btn" ' + (multi ? 'data-up-pick="' + esc(p.handle) + '" aria-haspopup="dialog" aria-label="Add ' + esc(p.title) + ' to cart (choose option)"' : 'data-up-add="' + v.id + '" aria-label="Add ' + esc(p.title) + ' to cart"') + '><span aria-hidden="true">+</span><span class="kc-up-lbl">Add</span></button></div>';
    }).join('');
    return '<aside class="kc-up" aria-label="Recommended for your cart"><div class="kc-up-h"><b>You may also like</b><small>Picked for your cart</small></div><div class="kc-up-track">' + cards + '</div></aside>';
  }
  function savedHTML(sv) {
    var cards = sv.map(function (s) {
      var r = BYV[s.id]; if (!r) return '';
      var p = r.p, v = r.v, pr = cents(v.price), cmp = cents(v.compare_at_price), pct = off(pr, cmp), url = '/products/' + p.handle + '?variant=' + v.id;
      var def = /default title/i.test(v.title);
      return '<div class="kc-up-c kc-wl-c"><label class="kc-chk kc-wl-chk" title="Tick to move back to cart"><input type="checkbox" data-saved-back="' + v.id + '" aria-label="Move ' + esc(p.title) + ' back to cart"' + (v.available ? '' : ' disabled') + '><span>' + I.chk + '</span></label>' +
        '<a class="kc-up-img" href="' + url + '"><img src="' + esc(img(v.featured_image || p.images[0], 180)) + '" alt="" loading="lazy"></a>' +
        '<div class="kc-up-i"><a class="kc-up-t" href="' + url + '">' + esc(p.title) + '</a>' + (def ? '' : '<div class="kc-wl-v">' + esc(v.title) + '</div>') +
        '<div class="kc-up-px"><b>' + money(pr) + '</b>' + (pct ? '<span class="kc-up-off">↓' + pct + '%</span><s>' + money(cmp).slice(1) + '</s>' : '') + '</div>' +
        (v.available ? '' : '<div class="kc-wl-oos">Sold out</div>') + '</div>' +
        '<button type="button" class="kc-wl-x" data-saved-del="' + v.id + '" aria-label="Remove ' + esc(p.title) + ' from this list">×</button></div>';
    }).join('');
    return '<aside class="kc-up kc-wl" aria-label="Move back to cart"><div class="kc-up-h"><b>Move Back To Cart (' + sv.length + ')</b><small>Tick an item to move it back to your cart</small></div><div class="kc-up-track">' + cards + '</div></aside>';
  }
  function couponCards(c) {
    var evs = COUPONS.map(function (x) { return { c: x, e: evalCoupon(x, c.items) }; });
    var best = evs.filter(function (x) { return x.e.ok; }).sort(function (a, b) { return b.e.amount - a.e.amount; })[0];
    evs.sort(function (a, b) { return (b.e.ok - a.e.ok) || ((b.e.amount || 0) - (a.e.amount || 0)) || ((a.e.need || 0) - (b.e.need || 0)); });
    return evs.map(function (x) {
      var on = c.coupon === x.c.code && x.e.ok, ok = x.e.ok, pct = x.e.need ? Math.max(4, Math.round((1 - x.e.need / x.c.min) * 100)) : 0;
      return '<div class="kc-cp' + (ok ? '' : ' is-locked') + (on ? ' is-on' : '') + '"><div class="kc-cp-top"><span class="kc-cp-code">' + esc(x.c.code) + '</span>' +
        (best && best.c.code === x.c.code ? '<span class="kc-cp-best">Best value</span>' : '') +
        (on ? '<span class="kc-cp-applied">' + I.chk + 'Applied</span>' : '<button type="button" class="kc-cp-apply" data-cpn-apply="' + esc(x.c.code) + '"' + (ok ? '' : ' disabled') + '>Apply</button>') + '</div>' +
        '<div class="kc-cp-t">' + esc(x.c.title) + '</div><div class="kc-cp-d">' + esc(x.c.desc) + '</div>' +
        (ok ? '<div class="kc-cp-save">You save ' + money(x.e.amount) + '</div>' : '<div class="kc-cp-lock">' + esc(x.e.reason) + '</div>' + (x.e.need ? '<div class="kc-cp-bar"><i style="width:' + pct + '%"></i></div>' : '')) + '</div>';
    }).join('');
  }
  function couponHTML(c) {
    var n = COUPONS.filter(function (x) { return evalCoupon(x, c.items).ok; }).length, ev = c.ev;
    var head = c.coupon
      ? '<div class="kc-cpn-on' + (ev && ev.ok ? '' : ' is-warn') + '">' + I.tag + '<div><b>' + esc(c.coupon) + '</b> ' + (ev && ev.ok ? (c.auto ? 'auto-applied · best offer' : 'applied') + '<small>You save ' + money(ev.amount) + (c.auto ? ' · no code to type at checkout' : '') + '</small>' : 'not applied<small>' + esc(ev ? ev.reason : '') + '</small>') + '</div><button type="button" data-cpn-remove>Remove</button></div>'
      : '<div class="kc-cpn-field">' + I.tag + '<input type="text" data-cpn-input placeholder="' + (n ? 'Tap to view ' + n + ' coupon' + (n > 1 ? 's' : '') + ' or enter code' : 'Tap to view coupons or enter code') + '" autocomplete="off" autocapitalize="characters" aria-label="Coupon code. Focus to see available coupons" aria-expanded="false" aria-controls="kc-cpn-list"><button type="button" data-cpn-go>Apply</button></div>';
    return '<div class="kc-cpn" data-kc-cpn>' + head + '<div class="kc-cpn-err" role="alert"></div>' +
      '<div class="kc-cpn-list" id="kc-cpn-list" role="dialog" aria-label="Available coupons" hidden><div class="kc-cpn-lh"><b>Available coupons</b><button type="button" data-cpn-close aria-label="Close">×</button></div><div class="kc-cpn-cards">' + couponCards(c) + '</div></div></div>';
  }
  function summaryHTML(c, saved) {
    var mrp = c.items.reduce(function (a, it) { return a + Math.max(it.compare_at_price || 0, it.price) * it.quantity; }, 0);
    var row = function (l, v, cls) { return '<div class="kc-sum-r' + (cls ? ' ' + cls : '') + '"><span>' + l + '</span><span>' + v + '</span></div>'; };
    return '<div class="kc-sum" id="kc-sum" role="dialog" aria-label="Price details" hidden><div class="kc-sum-h"><b>Price details</b><button type="button" data-sum-close aria-label="Close">×</button></div>' +
      row('Price (' + c.count + ' item' + (c.count === 1 ? '' : 's') + ')', money(mrp)) +
      (mrp - c.sub > 0 ? row('Product discount', '−' + money(mrp - c.sub), 'is-g') : '') +
      (c.disc ? row('Coupon (' + esc(c.coupon) + ')', '−' + money(c.disc), 'is-g') : '') +
      (c.pts ? row('Vinod Rewards (' + c.pts + ' points)', '−' + money(c.pts * 100), 'is-g') : '') +
      (c.gifts.length ? row('Free gifts (' + c.gifts.length + ')', '<span class="kc-free">FREE</span>') : '') +
      row('Delivery', c.total + (c.pts || 0) * 100 >= TIERS[0].at ? '<span class="kc-free">FREE</span>' : 'Calculated at checkout') +
      '<div class="kc-sum-tot"><span>Total amount</span><span>' + money(c.total) + '</span></div><div class="kc-sum-tax">Inclusive of all taxes</div>' +
      (saved > 0 ? '<div class="kc-sum-save">You will save ' + money(saved) + ' on this order</div>' : '') + '</div>';
  }
  /* empty cart: short message + a list of popular products that can be added right here */
  function popular() {
    var giftH = {}; TIERS.forEach(function (t) { if (t.handle) giftH[t.handle] = 1; });
    return M.products.filter(function (p) { return !giftH[p.handle] && p.variants.some(function (v) { return v.available; }); }).map(function (p) {
      var r = p.rating || [0, 0], v = p.variants[0];
      return { p: p, s: (r[1] || 0) * 3 + (r[0] || 0) + off(cents(v.price), cents(v.compare_at_price)) / 50 + (/bestseller/i.test((p.tags || []).join(' ')) ? 6 : 0) };
    }).sort(function (a, b) { return b.s - a.s; }).slice(0, 8).map(function (x) { return x.p; });
  }
  function stars(r) {
    if (!r || !r[1]) return '';
    var n = Math.round(r[0]), S = '★★★★★';
    return '<div class="kc-pop-r"><span aria-hidden="true">' + S.slice(0, n) + '<i>' + S.slice(n) + '</i></span>' + r[0].toFixed(1) + ' (' + r[1] + ')</div>';
  }
  function emptyHTML() {
    var rows = popular().map(function (p) {
      var av = p.variants.filter(function (v) { return v.available; }), v = av[0];
      var multi = p.variants.length > 1 && !/default title/i.test(p.variants[0].title);
      var min = Math.min.apply(null, av.map(function (z) { return cents(z.price); }));
      var pct = off(cents(v.price), cents(v.compare_at_price)), url = '/products/' + p.handle;
      return '<li class="kc-pop-c"><a class="kc-pop-img" href="' + url + '"><img src="' + esc(img(p.images[0], 200)) + '" alt="" loading="lazy"></a>' +
        '<div class="kc-pop-i"><a class="kc-pop-t" href="' + url + '">' + esc(p.title) + '</a>' + stars(p.rating) +
        '<div class="kc-up-px"><b>' + (multi ? '<span class="kc-up-from">From </span>' : '') + money(min) + '</b>' +
        (pct ? '<span class="kc-up-off">↓' + pct + '%</span><s>' + money(cents(v.compare_at_price)).slice(1) + '</s>' : '') + '</div></div>' +
        '<button type="button" class="kc-pop-btn" ' + (multi ? 'data-up-pick="' + esc(p.handle) + '" aria-haspopup="dialog" aria-label="Choose an option for ' + esc(p.title) + '"' : 'data-up-add="' + v.id + '" aria-label="Add ' + esc(p.title) + ' to cart"') + '>' +
        (multi ? 'Choose' : 'Add') + '</button></li>';
    }).join('');
    return '<div class="kc-empty2"><div class="kc-empty2-h">' + I.cartE + '<div><b>Your cart is empty</b><span>Free delivery on orders over ' + money(TIERS[0].at) + '. Start with a customer favourite:</span></div></div>' +
      '<div class="kc-pop"><div class="kc-pop-hd"><b>Popular right now</b><a href="/collections/bestsellers">View all</a></div><ul class="kc-pop-list">' + rows + '</ul></div></div>' +
      '<div class="kc-foot kc-foot--empty"><a href="/collections/all" class="kc-empty-btn">Continue shopping</a></div>';
  }
  function bodyHTML() {
    var c = cart(), sv = read(SAVED_KEY, []);
    var side = sv.length ? savedHTML(sv) : upsellHTML(c);
    if (!c.items.length && !sv.length) return emptyHTML();
    if (!c.items.length) {
      return '<div class="kc-mid kc-has-up">' + side + '<div class="kc-items"><div class="kc-empty kc-empty--wl"><b>Your cart is empty</b><span>Tick an item on the left to move it back here.</span><a href="/collections/all" class="kc-empty-btn">Continue shopping</a></div></div></div>';
    }
    var saved = c.gifts.reduce(function (a, g) { return a + g.value; }, 0) + c.disc + (c.pts || 0) * 100 +
      c.items.reduce(function (a, it) { return a + (it.compare_at_price > it.price ? (it.compare_at_price - it.price) * it.quantity : 0); }, 0);
    return rewardsHTML(c) + '<div class="kc-mid' + (side ? ' kc-has-up' : '') + '">' + side + '<div class="kc-items">' + linesHTML(c) + '</div></div>' +
      '<div class="kc-foot">' + couponHTML(c) +
      '<div class="kc-note"><button type="button" class="kc-note-t" data-note-toggle aria-expanded="' + (c.note ? 'true' : 'false') + '">' + I.note + '<span>Leave a note with order</span>' + I.chev + '</button>' +
      '<textarea class="kc-note-in" data-note placeholder="Gift message or delivery instructions" aria-label="Order note"' + (c.note ? '' : ' hidden') + '>' + esc(c.note) + '</textarea></div>' +
      summaryHTML(c, saved) +
      (window.VinodRewards ? window.VinodRewards.cartHTML(c) : '') +
      '<div class="kc-pp">' + I.tag + '<span><b>Pay online & save an extra 5%</b> + 2x reward points on UPI, cards or netbanking. Cash on Delivery available.</span></div>' +
      '<div class="kc-ck"><button type="button" class="kc-ck-tot" data-sum-toggle aria-expanded="false" aria-controls="kc-sum"><span class="kc-ck-l">Total <i aria-hidden="true">i</i></span><b>' + money(c.total) + '</b>' +
      (saved > 0 ? '<span class="kc-ck-s">You save ' + money(saved) + '</span>' : '<span class="kc-ck-s is-mut">Tax incl. · view details</span>') + '</button>' +
      '<button type="button" class="kc-ck-btn" data-checkout>' + I.bag + '<span>Checkout</span></button></div></div>';
  }

  /* ------------------------------------------------------------ drawer shell */
  var root = document.createElement('div');
  root.className = 'kc'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Your cart');
  root.innerHTML = '<div class="kc-bg" data-kc-close></div><div class="kc-panel"><div class="kc-head"><h2>Your cart</h2><button type="button" class="kc-close" data-kc-close aria-label="Close cart">' + I.close + '</button></div><div class="kc-body"></div></div>';
  document.body.appendChild(root);
  var body = root.querySelector('.kc-body'), lastFocus = null;

  function render() {
    var keep = body.querySelector('.kc-items'), st = keep ? keep.scrollTop : 0;
    var up = body.querySelector('.kc-up-track'), ust = up ? up.scrollTop : 0;
    body.innerHTML = bodyHTML();
    var k2 = body.querySelector('.kc-items'); if (k2) k2.scrollTop = st;
    var u2 = body.querySelector('.kc-up-track'); if (u2) u2.scrollTop = ust;
  }
  function confirmAdded(id, qty) {
    var r = BYV[id]; if (!r) return;
    var row = null, items = M.cart().items;
    body.querySelectorAll('.kc-li[data-line]').forEach(function (li) { var it = items[+li.getAttribute('data-line')]; if (it && String(it.variant_id) === String(id)) row = li; });
    if (row) {
      row.classList.add('is-new');
      setTimeout(function () { row.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 120);
      setTimeout(function () { row.classList.remove('is-new'); }, 2600);
    }
    var def = /default title/i.test(r.v.title), t = r.p.title.length > 38 ? r.p.title.slice(0, 36) + '\u2026' : r.p.title;
    toast('<span class="kc-toast-ok">\u2713</span>Added to cart \u00b7 ' + esc(t) + (def ? '' : ' (' + esc(r.v.title) + ')') + (qty > 1 ? ' \u00d7 ' + qty : ''), { first: true });
  }
  function open(opts) {
    opts = opts && typeof opts === 'object' && !(opts instanceof Event) ? opts : {};
    var wasOpen = root.classList.contains('is-open');
    render();
    if (opts.added) confirmAdded(opts.added, opts.qty || 1);
    if (wasOpen) return;
    lastFocus = document.activeElement;
    root.classList.add('is-open'); document.documentElement.classList.add('kc-lock');
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-in'); }); });
    setTimeout(function () { root.querySelector('.kc-close').focus({ preventScroll: true }); }, 50);
  }
  function close() {
    root.classList.remove('is-in');
    setTimeout(function () { root.classList.remove('is-open'); document.documentElement.classList.remove('kc-lock'); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }, 320);
  }
  function addMany(list) {   // [{id, qty}] -> add all, open the cart and highlight every new line
    list.forEach(function (x) { addVariant(x.id, x.qty || 1); });
    var wasOpen = root.classList.contains('is-open');
    open();
    var ids = list.map(function (x) { return String(x.id); }), items = M.cart().items, first = null;
    body.querySelectorAll('.kc-li[data-line]').forEach(function (li) {
      var it = items[+li.getAttribute('data-line')];
      if (it && ids.indexOf(String(it.variant_id)) > -1) { li.classList.add('is-new'); first = first || li; setTimeout(function () { li.classList.remove('is-new'); }, 2600); }
    });
    if (first) setTimeout(function () { first.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 150);
    toast('<span class="kc-toast-ok">\u2713</span>Bundle added \u00b7 ' + list.length + ' item' + (list.length > 1 ? 's' : '') + ' in your cart', { first: true });
    return wasOpen;
  }
  window.KraftCart = { ladder: ladderHTML, cartTotal: function () { var c = cart(); return c.total + (c.pts || 0) * 100; }, payable: function () { return cart().total; }, open: open, close: close, render: render, addMany: addMany, coupons: COUPONS, evalCoupon: evalCoupon, setCoupon: function (code) { setCoupon(code); }, getCoupon: function () { return raw().coupon || null; }, tiers: TIERS, toast: toast };

  // route the theme drawer, header cart icons and the variant modal / sticky bar here
  function hijack() {
    document.querySelectorAll('cart-drawer').forEach(function (d) { d.open = function () { open(); }; d.close = close; d.renderContents = function () { open(); }; });
    document.querySelectorAll('cart-notification').forEach(function (d) { d.open = function () { open(); }; d.renderContents = function () { open(); }; });
  }
  hijack();
  if (window.customElements && customElements.whenDefined) customElements.whenDefined('cart-drawer').then(function () { setTimeout(hijack, 0); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('#cart-icon-bubble, a[href="/cart"], [data-open-cart-drawer]');
    if (a && !a.closest('.kc')) { e.preventDefault(); e.stopImmediatePropagation(); open(); }
  }, true);
  document.addEventListener('kraft:cart-added', function () { setTimeout(function () { changed(); }, 0); });

  /* ------------------------------------------------------------ interactions */
  function cpnErr(box, msg) { var e = box && box.querySelector('.kc-cpn-err'); if (e) { e.textContent = msg || ''; e.style.display = msg ? 'block' : 'none'; } }
  function openList(box, on) {
    var l = box && box.querySelector('.kc-cpn-list'); if (!l) return;
    l.hidden = !on; box.classList.toggle('is-open', on);
    var inp = box.querySelector('[data-cpn-input]'); if (inp) inp.setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  function tryApply(code, box) {
    if (!String(code || '').trim()) { cpnErr(box, 'Enter a coupon code or pick one below.'); openList(box, true); return; }
    var ev = evalCoupon(code, cart().items);
    if (!ev.ok) { cpnErr(box, ev.reason); openList(box, true); return; }
    setCoupon(ev.coupon.code); render(); toast(esc(ev.coupon.code) + ' applied – you save ' + money(ev.amount));
  }
  function sumOpen(on) {
    var s = root.querySelector('#kc-sum'), t = root.querySelector('[data-sum-toggle]'); if (!s) return;
    s.hidden = !on; if (t) { t.setAttribute('aria-expanded', on ? 'true' : 'false'); t.classList.toggle('is-open', on); }
  }
  function moveToSaved(line) {
    var c = raw(), it = c.items[line]; if (!it) return;
    var sv = read(SAVED_KEY, []).filter(function (x) { return String(x.id) !== String(it.id); });
    sv.unshift({ id: it.id, quantity: it.quantity }); write(SAVED_KEY, sv.slice(0, 30));
    c.items.splice(line, 1); write(CART_KEY, c); changed(); render();
    toast('Removed from cart – tick it under “Move Back To Cart” to bring it back');
  }
  function moveToCart(id) {
    var sv = read(SAVED_KEY, []), it = sv.filter(function (x) { return String(x.id) === String(id); })[0]; if (!it) return;
    write(SAVED_KEY, sv.filter(function (x) { return x !== it; }));
    addVariant(it.id, it.quantity || 1); render(); confirmAdded(it.id, it.quantity || 1);
  }

  root.addEventListener('click', function (e) {
    var t = e.target, el, box = t.closest('[data-kc-cpn]');
    if (!box) root.querySelectorAll('[data-kc-cpn].is-open').forEach(function (b) { openList(b, false); });
    if (!t.closest('#kc-sum') && !t.closest('[data-sum-toggle]')) sumOpen(false);
    if (t.closest('[data-kc-close]')) { close(); return; }
    if ((el = t.closest('[data-q]'))) { var i = +el.dataset.q, c = raw(); if (c.items[i]) setQty(i, c.items[i].quantity + +el.dataset.d); render(); return; }
    if ((el = t.closest('[data-rm]'))) { var row = el.closest('.kc-li'); row.classList.add('is-leaving'); setTimeout(function () { setQty(+el.dataset.rm, 0); render(); toast('Removed from cart'); }, 180); return; }
    if ((el = t.closest('[data-cpn-input]'))) { openList(box, true); return; }
    if ((el = t.closest('[data-cpn-close]'))) { openList(box, false); return; }
    if ((el = t.closest('[data-cpn-go]'))) { tryApply((box.querySelector('[data-cpn-input]') || {}).value, box); return; }
    if ((el = t.closest('[data-cpn-apply]'))) { tryApply(el.getAttribute('data-cpn-apply'), box); return; }
    if ((el = t.closest('[data-cpn-remove]'))) { var rr = raw(); rr.coupon = null; rr.auto = 0; rr.noAuto = 1; write(CART_KEY, rr); render(); toast('Coupon removed'); return; }
    if ((el = t.closest('[data-sum-toggle]'))) { var s = root.querySelector('#kc-sum'); sumOpen(s && s.hidden); return; }
    if ((el = t.closest('[data-sum-close]'))) { sumOpen(false); return; }
    if ((el = t.closest('[data-note-toggle]'))) { var ta = root.querySelector('[data-note]'), on = ta.hidden; ta.hidden = !on; el.setAttribute('aria-expanded', on ? 'true' : 'false'); if (on) ta.focus(); return; }
    if ((el = t.closest('[data-checkout]'))) { toast('Checkout is disabled in this preview'); return; }
    if ((el = t.closest('[data-up-add]'))) { el.disabled = true; el.classList.add('is-busy'); var vid = el.getAttribute('data-up-add'); addVariant(vid, 1); open({ added: vid, qty: 1 }); return; }
    if ((el = t.closest('[data-up-pick]'))) { if (window.KraftVariantModal) window.KraftVariantModal.open(el.getAttribute('data-up-pick'), el); return; }
    if ((el = t.closest('[data-saved-del]'))) { write(SAVED_KEY, read(SAVED_KEY, []).filter(function (x) { return String(x.id) !== el.getAttribute('data-saved-del'); })); render(); return; }
  });
  root.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('[data-li-save]') && !t.checked) { var r = t.closest('.kc-li'); r.classList.add('is-leaving'); setTimeout(function () { moveToSaved(+t.getAttribute('data-li-save')); }, 180); }
    if (t.matches('[data-saved-back]') && t.checked) { var c = t.closest('.kc-wl-c'); c.classList.add('is-leaving'); setTimeout(function () { moveToCart(t.getAttribute('data-saved-back')); }, 160); }
    if (t.matches('[data-qi]')) { setQty(+t.getAttribute('data-qi'), parseInt(t.value, 10) || 0); render(); }
    if (t.matches('[data-note]')) setNote(t.value);
  });
  root.addEventListener('focusin', function (e) { var inp = e.target.closest('[data-cpn-input]'); if (inp) openList(inp.closest('[data-kc-cpn]'), true); });
  root.addEventListener('keydown', function (e) {
    var inp = e.target.closest('[data-cpn-input]');
    if (inp && e.key === 'Enter') { e.preventDefault(); tryApply(inp.value, inp.closest('[data-kc-cpn]')); }
  });
  document.addEventListener('keydown', function (e) {
    if (!root.classList.contains('is-open')) return;
    if (document.querySelector('.kvm.is-open')) return;   // variant modal on top handles its own Escape
    if (e.key === 'Escape') {
      var openBox = root.querySelector('[data-kc-cpn].is-open'), s = root.querySelector('#kc-sum');
      if (openBox) openList(openBox, false); else if (s && !s.hidden) sumOpen(false); else close();
    }
    if (e.key === 'Tab') {
      var f = Array.prototype.filter.call(root.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),textarea:not([hidden])'), function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
})();
