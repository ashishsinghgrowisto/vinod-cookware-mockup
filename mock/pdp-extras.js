/* Vinod — product page additions (mockup)
 * 1. "Get it delivered by" estimator: pincode detected automatically (saved pincode, else an IP lookup),
 *    changeable by the shopper; date from simple zone rules (preview only, not a courier API).
 * 2. Applicable coupons slider above the Add to cart buttons; "Apply" saves the code to the cart.
 * 3. "Best value" tag on the best variant (same rule as the variant selection modal). */
(function () {
  'use strict';
  var VM = window.KraftVariantModal, KC = window.KraftCart, M = window.KraftMock;
  var SEL = '.product__info-container product-form form[data-type="add-to-cart-form"]';
  var form0 = document.querySelector(SEL);
  if (!form0 || !VM || !M) return;
  var handle = (location.pathname.split('/products/')[1] || '').split(/[/?#]/)[0], p = VM.products[handle];
  if (!p) return;
  var PIN_KEY = 'vinod_pincode_v1', CUTOFF_HOUR = 14;
  var BROWN = '183,28,28', GOLD = '183,28,28', CREAM = '253,245,243';

  function cents(x) { return Math.round(parseFloat(x || 0) * 100); }
  function money(c) { return '₹' + Math.round(c / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function form() { return document.querySelector(SEL) || form0; }
  function currentVariant() {
    var inp = form().querySelector('input[name="id"]'), id = (inp && inp.value) || new URLSearchParams(location.search).get('variant');
    return p.variants.filter(function (v) { return String(v.id) === String(id); })[0] || p.variants[0];
  }
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(m) { if (KC && KC.toast) KC.toast(m); }

  var css = [
    /* delivery */
    '.kdl{margin:16px 0 6px;border:1px solid rgba(' + BROWN + ',.2);border-radius:12px;background:#fff;padding:14px 16px;font-family:var(--font-body-family,Lato),sans-serif;color:rgb(26,26,26)}',
    '.kdl-top{display:flex;align-items:center;gap:10px;font-size:14px;color:#5d514b}',
    '.kdl-top svg{width:22px;height:22px;flex:0 0 22px;color:rgb(' + BROWN + ')}',
    '.kdl-top b{color:rgb(26,26,26)}',
    '.kdl-chg{margin-left:auto;border:0;background:none;color:rgb(' + BROWN + ');font:inherit;font-size:14px;font-weight:600;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:0}',
    '.kdl-eta{margin:10px 0 0 32px;font-size:16px;line-height:1.35}',
    '.kdl-eta b{color:#1f6e33;font-weight:700}',
    '.kdl-cut{margin:3px 0 0 32px;font-size:13px;color:#6b5f58}',
    '.kdl-cut b{color:rgb(' + BROWN + ')}',
    '.kdl-note{margin:8px 0 0 32px;display:flex;flex-wrap:wrap;gap:6px}',
    '.kdl-note span{font-size:12px;background:rgba(' + CREAM + ',1);border:1px solid #efdfdb;border-radius:999px;padding:3px 10px;color:#5d514b}',
    '.kdl-form{display:flex;gap:8px;margin-top:10px}',
    '.kdl-form input{flex:1;min-width:0;height:44px;border:1px solid rgba(' + BROWN + ',.45);border-radius:8px;padding:0 14px;font:inherit;font-size:15px;letter-spacing:.08em}',
    '.kdl-form input:focus{outline:none;border-color:rgb(' + BROWN + ');box-shadow:0 0 0 3px rgba(' + BROWN + ',.12)}',
    '.kdl-form input.is-bad{border-color:#c0392b}',
    '.kdl-form button{height:44px;padding:0 20px;border:0;border-radius:8px;background:rgb(' + BROWN + ');color:#fff;font:inherit;font-weight:600;cursor:pointer}',
    '.kdl-form button:hover{background:rgb(' + GOLD + ')}',
    '.kdl-err{display:none;color:#c0392b;font-size:12.5px;margin-top:6px}',
    '.kdl-loc{border:0;background:none;padding:0;margin-top:8px;font:inherit;font-size:13px;color:rgb(' + BROWN + ');cursor:pointer;display:inline-flex;align-items:center;gap:6px}',
    '.kdl-loc svg{width:14px;height:14px}',
    '.kdl-sk{display:inline-block;height:14px;width:160px;border-radius:4px;background:linear-gradient(90deg,#eee,#f7f7f7,#eee);background-size:200% 100%;animation:kdlSk 1.2s infinite;vertical-align:middle}',
    '@keyframes kdlSk{to{background-position:-200% 0}}',
    /* coupons */
    '.kcs{margin:14px 0 14px;font-family:var(--font-body-family,Lato),sans-serif;color:rgb(26,26,26)}',
    '.kcs-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}',
    '.kcs-h b{font-size:15px;font-weight:600;display:flex;align-items:center;gap:8px}',
    '.kcs-h b svg{width:18px;height:18px;color:rgb(' + GOLD + ')}',
    '.kcs-nav{display:flex;gap:6px}',
    '.kcs-nav button{width:30px;height:30px;border-radius:50%;border:1px solid rgba(' + BROWN + ',.35);background:#fff;color:rgb(' + BROWN + ');cursor:pointer;display:flex;align-items:center;justify-content:center}',
    '.kcs-nav button:disabled{opacity:.35;cursor:default}',
    '.kcs-nav svg{width:12px;height:12px}',
    '.kcs-track{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:2px 2px 4px}',
    '.kcs-track::-webkit-scrollbar{display:none}',
    '.kcs-c{flex:0 0 min(78%,270px);scroll-snap-align:start;border:1.5px dashed rgb(' + GOLD + ');border-radius:12px;background:rgb(' + CREAM + ');padding:12px 14px;display:flex;flex-direction:column;gap:4px}',
    '.kcs-c.is-locked{border-color:#d9cfc2;background:#faf8f5}',
    '.kcs-c.is-on{border-style:solid;border-color:#9fd3ae;background:#f2faf4}',
    '.kcs-top{display:flex;align-items:center;gap:8px}',
    '.kcs-code{font-weight:700;letter-spacing:.06em;font-size:13px;color:rgb(' + BROWN + ');background:#fff;border:1px dashed rgb(' + GOLD + ');border-radius:6px;padding:2px 8px;cursor:copy}',
    '.kcs-best{font-size:10.5px;font-weight:700;color:#fff;background:#2e9d50;border-radius:999px;padding:2px 7px}',
    '.kcs-t{font-size:14px;font-weight:600;line-height:1.3}',
    '.kcs-d{font-size:12px;color:#6b5f58;line-height:1.35}',
    '.kcs-s{font-size:12.5px;font-weight:600;color:#1f6e33}',
    '.kcs-c.is-locked .kcs-s{color:#a35a00;font-weight:500}',
    '.kcs-b{margin-top:6px;align-self:flex-start;height:32px;padding:0 14px;border-radius:999px;border:1.5px solid rgb(' + BROWN + ');background:#fff;color:rgb(' + BROWN + ');font:inherit;font-size:12.5px;font-weight:700;letter-spacing:.03em;cursor:pointer}',
    '.kcs-b:hover{background:rgb(' + BROWN + ');color:#fff}',
    '.kcs-c.is-on .kcs-b{border-color:#2e9d50;background:#2e9d50;color:#fff;cursor:default}',
    '.kcs-foot{font-size:11.5px;color:#8b7f78;margin-top:6px}',
    '.kqa-row{display:flex;align-items:flex-end;gap:10px;margin:14px 0 4px}',
    '.kqa-row>.product-form__quantity{flex:0 0 auto;margin:0!important}',
    '.kqa-row>.product-form__quantity .form__label{display:none}',
    '.kqa-row>.product-form__quantity .quantity{height:52px;width:130px;min-height:52px}',
    '.kqa-row>div:last-child{flex:1 1 0;min-width:0}',
    '.kqa-row product-form{margin:0!important}',
    '.kqa-row .product-form__buttons{max-width:none!important}',
    '.kqa-row .product-form__submit{min-height:52px;margin:0!important}',
    '.kqa-row .product-form__submit+.shopify-payment-button,.kqa-row .shopify-payment-button{display:none}',
    '.product__info-container variant-selects label{position:relative}',
    /* best value tag on the variant buttons */
    '.kbv{position:absolute;left:50%;top:-9px;transform:translateX(-50%);white-space:nowrap;font-size:9.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;line-height:1;padding:3px 7px;border-radius:999px;background:#2e9d50;color:#fff;pointer-events:none;box-shadow:0 1px 3px rgba(0,0,0,.15)}',
    /* short description clamp */
    '.kdesc{position:relative;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.kdesc.is-open{display:block;-webkit-line-clamp:unset;overflow:visible}',
    '.kdesc-more{display:block;margin:2px 0 0 auto;border:0;background:none;padding:0;font:inherit;font-size:14px;font-weight:600;color:rgb(' + BROWN + ');text-decoration:underline;text-underline-offset:3px;cursor:pointer}',
    '.kdesc.is-cut+.kdesc-more{margin-top:-1.55em;position:relative;padding-left:46px;background:linear-gradient(90deg,rgba(' + CREAM + ',0),rgb(' + CREAM + ') 40px)}',
    '.kdesc-more[hidden]{display:none}',
    /* quantity + add to cart in one row */
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var ICON = {
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2 6h11v10H2zM13 9h4.5l3.5 3.5V16h-8z"/><circle cx="6" cy="17.5" r="1.8" fill="#fff"/><circle cx="17" cy="17.5" r="1.8" fill="#fff"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 12.2V4.6A1.6 1.6 0 0 1 4.6 3h7.6l8.6 8.6a1.6 1.6 0 0 1 0 2.3l-6.9 6.9a1.6 1.6 0 0 1-2.3 0z"/><circle cx="8" cy="8" r="1.4" fill="currentColor"/></svg>',
    l: '<svg viewBox="0 0 12 12" fill="none"><path d="M7.5 2.5L4 6l3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    r: '<svg viewBox="0 0 12 12" fill="none"><path d="M4.5 2.5L8 6l-3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ================================================================ 1. delivery estimator */
  // transit days by pincode region (mock rules for the preview)
  var METRO = ['11', '12', '20', '30', '38', '40', '41', '45', '46', '50', '56', '60', '70'];
  var FAR = ['18', '19', '78', '79', '74', '17'];
  // delivery business days after dispatch (policy: 2–7 business days across India)
  function transitDays(pin) { var pre = pin.slice(0, 2); if (METRO.indexOf(pre) > -1) return [2, 3]; if (FAR.indexOf(pre) > -1) return [5, 7]; return [3, 5]; }
  function regionName(pin) {
    var z = { 1: 'North India', 2: 'North India', 3: 'West India', 4: 'West India', 5: 'South India', 6: 'South India', 7: 'East India', 8: 'East India', 9: 'Army Post' };
    return z[pin.charAt(0)] || '';
  }
  function addBiz(d, n) { d = new Date(d); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) n--; } return d; }
  // Vinod's shipping policy: processed in 2–3 business days (no weekends/holidays), then 2–7 business days to deliver
  function eta(pin) {
    var now = new Date(), wk = now.getDay() !== 0 && now.getDay() !== 6, today = wk && now.getHours() < CUTOFF_HOUR;
    var start = today ? now : addBiz(now, 1), t = transitDays(pin);
    var from = addBiz(start, 2 + t[0]), to = addBiz(start, 3 + t[1]);
    var cut = new Date(now); cut.setHours(CUTOFF_HOUR, 0, 0, 0);
    var mins = Math.max(0, Math.round((cut - now) / 60000));
    return { from: from, to: to, dispatchToday: today, h: Math.floor(mins / 60), m: mins % 60 };
  }
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmt(d) { return DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
  function fmtS(d) { return DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MON[d.getMonth()]; }
  var validPin = function (s) { return /^[1-9]\d{5}$/.test(String(s || '').trim()); };

  var dl = document.createElement('div'); dl.className = 'kdl'; dl.setAttribute('aria-live', 'polite');
  var pinState = read(PIN_KEY); // {pin, city, src}
  var editing = false;
  function renderDl(loading) {
    var v = currentVariant();
    if (loading) { dl.innerHTML = '<div class="kdl-top">' + ICON.truck + '<span>Finding your location… <span class="kdl-sk"></span></span></div>'; return; }
    if (!pinState || editing) {
      dl.innerHTML = '<div class="kdl-top">' + ICON.truck + '<span><b>Check delivery date</b></span>' + (pinState ? '<button type="button" class="kdl-chg" data-kdl-cancel>Cancel</button>' : '') + '</div>' +
        '<div class="kdl-form"><input type="text" inputmode="numeric" maxlength="6" autocomplete="postal-code" placeholder="Enter 6-digit pincode" aria-label="Delivery pincode" value="' + esc(pinState && editing ? pinState.pin : '') + '"><button type="button" data-kdl-check>Check</button></div>' +
        '<div class="kdl-err" role="alert">Please enter a valid 6-digit pincode.</div>' +
        '<button type="button" class="kdl-loc" data-kdl-locate>' + ICON.pin + 'Detect my pincode</button>';
      return;
    }
    var e = eta(pinState.pin);
    var where = pinState.city ? esc(pinState.city) : regionName(pinState.pin);
    dl.innerHTML = '<div class="kdl-top">' + ICON.truck + '<span>Delivering to <b>' + esc(pinState.pin) + '</b>' + (where ? ' · ' + where : '') + (pinState.src === 'auto' ? ' <span style="color:#8b7f78">(detected)</span>' : '') + '</span>' +
      '<button type="button" class="kdl-chg" data-kdl-change>Change</button></div>' +
      (v.available
        ? '<div class="kdl-eta">Get it between <b>' + fmtS(e.from) + '</b> and <b>' + fmt(e.to) + '</b></div>' +
          '<div class="kdl-cut">Dispatched in 2–3 business days' + (e.dispatchToday ? ' · order within <b>' + (e.h ? e.h + ' h ' : '') + e.m + ' min</b> to start today' : '') + '</div>' +
          '<div class="kdl-note"><span>Free delivery on orders over ₹500</span></div>'
        : '<div class="kdl-eta" style="color:#a35a00">This option is sold out – we’ll show a delivery date once it’s back.</div>');
  }
  function savePin(pin, city, src) { pinState = { pin: pin, city: city || '', src: src }; write(PIN_KEY, pinState); editing = false; renderDl(); }
  function check() {
    var inp = dl.querySelector('.kdl-form input'), val = (inp.value || '').trim();
    if (!validPin(val)) { inp.classList.add('is-bad'); dl.querySelector('.kdl-err').style.display = 'block'; inp.focus(); return; }
    savePin(val, '', 'manual');
  }
  function detect(manual) {
    renderDl(true);
    var done = false, ctl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (done) return; done = true; if (ctl) ctl.abort(); fail(); }, 3500);
    function fail() { editing = !!pinState; renderDl(); if (manual) toast('Couldn’t detect your pincode – please type it in'); var i = dl.querySelector('.kdl-form input'); if (i && manual) i.focus(); }
    fetch('https://ipapi.co/json/', ctl ? { signal: ctl.signal } : {}).then(function (r) { return r.json(); }).then(function (j) {
      if (done) return; done = true; clearTimeout(t);
      var pin = String(j && j.postal || '').trim();
      if (j && j.country_code === 'IN' && validPin(pin)) savePin(pin, j.city || '', 'auto'); else fail();
    }).catch(function () { if (done) return; done = true; clearTimeout(t); fail(); });
  }
  dl.addEventListener('click', function (e) {
    if (e.target.closest('[data-kdl-change]')) { editing = true; renderDl(); var i = dl.querySelector('.kdl-form input'); i.focus(); i.select(); }
    if (e.target.closest('[data-kdl-cancel]')) { editing = false; renderDl(); }
    if (e.target.closest('[data-kdl-check]')) check();
    if (e.target.closest('[data-kdl-locate]')) detect(true);
  });
  dl.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('.kdl-form input')) { e.preventDefault(); check(); } });
  dl.addEventListener('input', function (e) {
    if (!e.target.matches('.kdl-form input')) return;
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6);
    e.target.classList.remove('is-bad'); dl.querySelector('.kdl-err').style.display = 'none';
  });

  /* ================================================================ 2. coupons slider */
  var cs = document.createElement('div'); cs.className = 'kcs';
  function renderCoupons() {
    if (!KC || !KC.coupons) { cs.innerHTML = ''; return; }
    var v = currentVariant(), cart = M.cart(), items = cart.items.slice();
    var price = cents(v.price);
    if (!items.some(function (i) { return String(i.variant_id) === String(v.id); })) items.push({ product_title: p.title, price: price, quantity: 1 });
    var applied = KC.getCoupon();
    var list = KC.coupons.filter(function (c) { return !c.match || c.match.test(p.title); }).map(function (c) {
      var ev = KC.evalCoupon(c, items); return { c: c, e: ev };
    });
    if (!list.length) { cs.innerHTML = ''; return; }
    var best = list.filter(function (x) { return x.e.ok; }).sort(function (a, b) { return b.e.amount - a.e.amount; })[0];
    list.sort(function (a, b) { return (b.e.ok - a.e.ok) || ((b.e.amount || 0) - (a.e.amount || 0)) || ((a.e.need || 0) - (b.e.need || 0)); });
    var cards = list.map(function (x) {
      var on = applied === x.c.code;
      var status = x.e.ok ? 'Save ' + money(x.e.amount) + (cart.items.length ? ' on your cart with this item' : ' on this item') : esc(x.e.reason || '');
      return '<div class="kcs-c' + (x.e.ok ? '' : ' is-locked') + (on ? ' is-on' : '') + '" role="group" aria-label="Coupon ' + esc(x.c.code) + '">' +
        '<div class="kcs-top"><span class="kcs-code" data-kcs-copy="' + esc(x.c.code) + '" title="Copy code">' + esc(x.c.code) + '</span>' + (best && best.c.code === x.c.code ? '<span class="kcs-best">Best</span>' : '') + '</div>' +
        '<div class="kcs-t">' + esc(x.c.title) + '</div><div class="kcs-d">' + esc(x.c.desc) + '</div>' + (x.e.ok ? '<div class="kcs-s">' + status + '</div>' : '') +
        '<button type="button" class="kcs-b" data-kcs-apply="' + esc(x.c.code) + '"' + (on ? ' aria-pressed="true"' : '') + '>' + (on ? '✓ Applied in cart' : 'Apply at checkout') + '</button></div>';
    }).join('');
    var sl = cs.querySelector('.kcs-track'), sx = sl ? sl.scrollLeft : 0;
    cs.innerHTML = '<div class="kcs-h"><b>' + ICON.tag + list.length + ' offer' + (list.length > 1 ? 's' : '') + ' for you</b><div class="kcs-nav"><button type="button" data-kcs-nav="-1" aria-label="Previous offers">' + ICON.l + '</button><button type="button" data-kcs-nav="1" aria-label="Next offers">' + ICON.r + '</button></div></div>' +
      '<div class="kcs-track" tabindex="0" aria-label="Available coupons">' + cards + '</div><div class="kcs-foot">Tap “Apply at checkout” – the code is added to your cart automatically.</div>';
    var tr = cs.querySelector('.kcs-track'); tr.scrollLeft = sx; navState();
    tr.addEventListener('scroll', navState, { passive: true });
  }
  function navState() {
    var tr = cs.querySelector('.kcs-track'); if (!tr) return;
    var b = cs.querySelectorAll('[data-kcs-nav]'), max = tr.scrollWidth - tr.clientWidth - 2;
    if (b[0]) b[0].disabled = tr.scrollLeft <= 2; if (b[1]) b[1].disabled = tr.scrollLeft >= max;
    var nav = cs.querySelector('.kcs-nav'); if (nav) nav.style.visibility = max <= 0 ? 'hidden' : '';
  }
  cs.addEventListener('click', function (e) {
    var n = e.target.closest('[data-kcs-nav]');
    if (n) { var tr = cs.querySelector('.kcs-track'), c = tr.querySelector('.kcs-c'); tr.scrollBy({ left: (+n.dataset.kcsNav) * ((c ? c.offsetWidth : 250) + 10), behavior: 'smooth' }); return; }
    var cp = e.target.closest('[data-kcs-copy]');
    if (cp) { try { navigator.clipboard.writeText(cp.dataset.kcsCopy); } catch (er) {} toast('Code ' + esc(cp.dataset.kcsCopy) + ' copied'); return; }
    var a = e.target.closest('[data-kcs-apply]');
    if (a) {
      var code = a.dataset.kcsApply;
      if (KC.getCoupon() === code) { KC.open(); return; }
      KC.setCoupon(code); renderCoupons();
      toast(esc(code) + ' saved – it’ll be applied in your cart');
    }
  });

  /* ================================================================ 3. best value tag */
  var bestVal = VM.bestValue ? VM.bestValue(p) : null;
  function tagBest() {
    if (!bestVal) return;
    var nodes = document.querySelectorAll('.product__info-container variant-selects input[type=radio]');
    nodes.forEach(function (n) {
      var lab = n.nextElementSibling; if (!lab || lab.tagName !== 'LABEL') return;
      var is = n.value === bestVal, has = lab.querySelector('.kbv');
      if (is && !has) { var s = document.createElement('span'); s.className = 'kbv'; s.textContent = 'Best value'; lab.appendChild(s); }
      if (!is && has) has.remove();
    });
  }

  /* ================================================================ mount + keep in sync with variant changes */
  function moveShare() {}
  /* qty + add to cart on one row; hide the static free-shipping line (the rewards bar replaces it) */
  function rowify() {
    var info = document.querySelector('.product__info-container'); if (!info) return;
    var q = info.querySelector('.product-form__quantity'), pf = info.querySelector('product-form');
    var buyDiv = pf && pf.parentElement;
    if (q && buyDiv && !info.querySelector('.kqa-row')) {
      var row = document.createElement('div'); row.className = 'kqa-row';
      q.parentNode.insertBefore(row, q); row.appendChild(q); row.appendChild(buyDiv);
    }
    Array.prototype.forEach.call(info.children, function (c) { if (/^\s*Free Shipping\s*On all orders over/i.test(c.textContent || '') && c.textContent.length < 120) c.style.display = 'none'; });
  }
  /* ================================================================ 4. rewards ladder (same as the cart) */
  var rw = document.createElement('div'); rw.className = 'kpd-rw';
  function qty() { var q = document.querySelector('.product__info-container .product-form__quantity input[name="quantity"]'); return Math.max(1, parseInt(q && q.value, 10) || 1); }
  function renderRw() {
    if (!KC || !KC.ladder) return;
    var v = currentVariant(), base = KC.cartTotal();
    rw.innerHTML = v.available ? KC.ladder(base + cents(v.price) * qty(), { withItem: true, cls: 'kc-rw--inline kc-rw--pdp' }) : KC.ladder(base, { cls: 'kc-rw--inline kc-rw--pdp' });
  }
  function mount() {
    rowify();
    var buy = document.querySelector('.product__info-container .kqa-row');
    if (!buy) return;
    if (!cs.isConnected) buy.parentNode.insertBefore(cs, buy);
    if (!rw.isConnected) { buy.parentNode.insertBefore(rw, buy); renderRw(); }
    if (!dl.isConnected) buy.parentNode.insertBefore(dl, buy.nextSibling);
  }
  mount(); renderCoupons(); tagBest();
  if (pinState) renderDl(); else detect(false);
  var lastV = currentVariant().id, lastCoupon = KC && KC.getCoupon(), lastCount = M.cart().item_count, lastQ = qty(), lastT = KC && KC.cartTotal();
  setInterval(function () {
    mount(); tagBest();
    var v = currentVariant().id, c = KC && KC.getCoupon(), n = M.cart().item_count, q = qty(), t = KC && KC.cartTotal();
    if (v !== lastV) { lastV = v; if (!editing) renderDl(); renderCoupons(); }
    if (c !== lastCoupon || n !== lastCount) { lastCoupon = c; lastCount = n; renderCoupons(); }
    if (v !== lastV || q !== lastQ || t !== lastT || !rw.innerHTML) { lastQ = q; lastT = t; renderRw(); }
  }, 400);
  document.addEventListener('click', function (e) { if (e.target.closest('.quantity__button')) setTimeout(renderRw, 60); });
  document.addEventListener('kraft:variant-select', function () { setTimeout(renderRw, 80); });

})();
