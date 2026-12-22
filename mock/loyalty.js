/* Vinod — "Vinod Rewards" loyalty points (mockup).
 * Rules (demo values, for Vinod to confirm):
 *   - 1 point = ₹1. Earn 2 points per ₹100 paid; 2x points when the order is paid online (UPI, card, netbanking).
 *   - Points are credited 7 days after delivery, so cancelled / RTO orders never earn.
 *   - 100 welcome points on joining, 50 for a review, 100 for a photo review, 200 per friend referred, 100 on your birthday.
 *   - Redeem in the cart: minimum 100 points, up to 10% of the order value.
 *   - Tiers by spend in the last 12 months: Member, Silver (₹10,000: 1.25x points), Gold (₹25,000: 1.5x points + free spares delivery).
 * Surfaces: product page line + "How it works" sheet, product cards, cart drawer (earn + use points), My account page, login page.
 * Preview only: the signed-in customer and their points live in localStorage. */
(function () {
  'use strict';
  var M = window.KraftMock || {}, PRODS = M.products || window.__MOCK_PRODUCTS || [];
  var CUST_KEY = 'vinod_mock_customer', RW_KEY = 'vinod_mock_rewards_v1', USE_KEY = 'vinod_rewards_use';
  var R = { perHundred: 2, onlineMult: 2, welcome: 100, minRedeem: 100, maxPct: 10, creditDays: 7,
    tiers: [{ name: 'Member', at: 0, mult: 1 }, { name: 'Silver', at: 1000000, mult: 1.25 }, { name: 'Gold', at: 2500000, mult: 1.5 }] };
  var P = {}; PRODS.forEach(function (p) { P[p.handle] = p; });

  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function cents(x) { return Math.round(parseFloat(x || 0) * 100); }
  function inr(c) { return '₹' + Math.round(c / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(src, w) { if (!src) return ''; src = src.replace(/^https?:/, 'https:'); return src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }
  var COIN = '<svg class="kr-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#F2B705"/><circle cx="12" cy="12" r="7.2" fill="none" stroke="#B57F00" stroke-width="1.4"/><path d="M9 8.5h6M9 11h6M9.6 8.5c2.6 0 2.6 4.6 0 4.6H9l4.2 3.9" fill="none" stroke="#8A5A00" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ------------------------------------------------------------ customer + points state */
  function customer() { return read(CUST_KEY, null); }
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function daysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return ymd(d); }
  function daysAhead(n) { var d = new Date(); d.setDate(d.getDate() + n); return ymd(d); }
  function pick(re) { return PRODS.filter(function (p) { return re.test(p.handle) && p.variants.length; })[0]; }
  function seed() {   // demo history for a signed-in preview customer
    var p1 = pick(/triply.*pressure-cooker|pressure-cooker/) || PRODS[0], p2 = pick(/tawa|kadai|kadhai|fry/) || PRODS[1] || PRODS[0];
    var a1 = cents(p1.variants[0].price), a2 = cents(p2.variants[0].price);
    var e1 = earnOn(a1, true, 1), e2 = earnOn(a2, false, 1);
    var orders = [
      { no: '#VC11237', date: daysAgo(9), status: 'Delivered ' + daysAgo(3).slice(5).split('-').reverse().join('/'), pay: 'Cash on Delivery', amount: a2, handle: p2.handle, pts: e2, ptsState: 'pending', creditOn: daysAhead(4) },
      { no: '#VC10482', date: daysAgo(64), status: 'Delivered', pay: 'UPI (paid online)', amount: a1, handle: p1.handle, pts: e1, ptsState: 'credited' }
    ];
    var hist = [
      { d: daysAgo(80), t: 'Welcome bonus for joining Vinod Rewards', p: R.welcome },
      { d: daysAgo(52), t: 'Order ' + orders[1].no + ' – paid online, 2x points', p: e1 },
      { d: daysAgo(49), t: 'Review written for ' + p1.title, p: 50 }
    ];
    return { orders: orders, hist: hist, spent: a1 + a2, birthday: '' };
  }
  function state() {
    if (!customer()) return null;
    var s = read(RW_KEY, null); if (!s || !s.hist) { s = seed(); write(RW_KEY, s); }
    s.balance = s.hist.reduce(function (a, h) { return a + h.p; }, 0);
    s.pending = s.orders.filter(function (o) { return o.ptsState === 'pending'; }).reduce(function (a, o) { return a + o.pts; }, 0);
    return s;
  }
  function tierOf(spent) { var t = R.tiers[0]; R.tiers.forEach(function (x) { if (spent >= x.at) t = x; }); return t; }
  function nextTier(spent) { return R.tiers.filter(function (x) { return spent < x.at; })[0] || null; }
  function mult() { var s = state(); return s ? tierOf(s.spent).mult : 1; }
  function earnOn(amountCents, online, m) { return Math.floor(amountCents / 100 / 100 * R.perHundred * (online ? R.onlineMult : 1) * (m || 1)); }
  function earn(amountCents) { var m = mult(); return { cod: earnOn(amountCents, false, m), online: earnOn(amountCents, true, m) }; }
  function usable(totalCents) {   // points that can be used on an order of this value
    var s = state(); if (!s || s.balance < R.minRedeem) return 0;
    return Math.min(s.balance, Math.floor(totalCents / 100 * R.maxPct / 100));
  }
  function using() { return !!read(USE_KEY, false) && !!customer(); }
  function redeemFor(totalCents) { return using() ? usable(totalCents) : 0; }

  /* ------------------------------------------------------------ styles */
  var css = [
    '.kr-coin{width:16px;height:16px;flex:none;vertical-align:-3px}',
    '.kr-pdp{display:flex;align-items:center;gap:6px;margin:4px 0 0;font:12.5px/1.3 var(--font-body-family,Lato),sans-serif;color:#1d5b2a}',
    '.kr-pdp b{font-weight:800}.kr-pdp .kr-coin{width:17px;height:17px}',
    '.kr-pdp button{margin-left:auto;flex:none;background:none;border:0;padding:2px 0;color:#B71C1C;font:700 12px var(--font-body-family,Lato),sans-serif;text-decoration:underline;cursor:pointer;white-space:nowrap}',
    '.kvm-kr{margin:0 0 14px!important;padding:9px 11px;border-radius:8px;background:#EEF6EF;color:#1d5b2a;align-items:flex-start}',
    '.kvm-kr small{display:block;margin-top:2px;font-size:11.5px;color:#4d6b52}',
    '.kr-sheet{z-index:2147483600!important}',
    '.kr-cp{display:flex;align-items:center;gap:4px;margin-top:3px;font:600 11.5px/1.2 var(--font-body-family,Lato),sans-serif;color:#8A5A00}.kr-cp .kr-coin{width:13px;height:13px;vertical-align:0}',
    '.kr-cart{margin:8px 0 6px;padding:9px 11px;border-radius:10px;background:#FFF8E6;border:1px solid #F3DFA6;font:12.5px/1.35 var(--font-body-family,Lato),sans-serif;color:#3d2e00}',
    '.kr-cart-r{display:flex;align-items:center;gap:8px}.kr-cart-r+.kr-cart-r{margin-top:7px;padding-top:7px;border-top:1px dashed #E9D08A}',
    '.kr-cart a{color:#B71C1C;font-weight:700}',
    '.kr-sw{margin-left:auto;flex:none;position:relative;width:38px;height:22px;border-radius:999px;border:0;background:#d6d0c8;cursor:pointer;transition:background .2s}',
    '.kr-sw::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .2s}',
    '.kr-sw[aria-checked="true"]{background:#1d8a3a}.kr-sw[aria-checked="true"]::after{transform:translateX(16px)}',
    '.kr-mut{color:#7a6a40}',
    /* sheet */
    '.kr-sheet{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45)}',
    '.kr-sheet-p{width:100%;max-width:520px;max-height:86vh;overflow:auto;background:#fff;border-radius:16px 16px 0 0;padding:18px 18px 22px;font:14px/1.45 var(--font-body-family,Lato),sans-serif;color:#1a1a1a}',
    '@media (min-width:750px){.kr-sheet{align-items:center}.kr-sheet-p{border-radius:16px}}',
    '.kr-sheet-h{display:flex;align-items:center;gap:10px;margin-bottom:6px}.kr-sheet-h h3{margin:0;font-size:18px}.kr-sheet-h .kr-coin{width:26px;height:26px}',
    '.kr-sheet-h button{margin-left:auto;background:none;border:0;font-size:26px;line-height:1;cursor:pointer;color:#555}',
    '.kr-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}',
    '.kr-step{padding:10px;border-radius:10px;background:#FDF5F3;text-align:center;font-size:12.5px}.kr-step b{display:block;font-size:13.5px;margin-bottom:2px;color:#B71C1C}',
    '.kr-list{list-style:none;margin:8px 0 0;padding:0}.kr-list li{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid #eee;font-size:13px}.kr-list li b{white-space:nowrap;color:#8A5A00}',
    '.kr-btn{display:block;width:100%;margin-top:14px;padding:12px;border:0;border-radius:10px;background:#B71C1C;color:#fff;font:700 14px var(--font-body-family,Lato),sans-serif;text-align:center;text-decoration:none;cursor:pointer}',
    '.kr-note{margin-top:10px;font-size:11.5px;color:#6b6460}',
    /* login banner */
    '.kr-join{display:flex;gap:12px;align-items:flex-start;margin:0 0 18px;padding:14px;border-radius:12px;background:#FFF8E6;border:1px solid #F3DFA6;font:13.5px/1.45 var(--font-body-family,Lato),sans-serif}',
    '.kr-join .kr-coin{width:30px;height:30px}.kr-join b{display:block;font-size:15px;margin-bottom:2px}',
    /* account */
    '.kr-acct{max-width:980px;margin:28px auto 70px;padding:0 18px;font:14px/1.45 var(--font-body-family,Lato),sans-serif;color:#1a1a1a}',
    '.kr-acct h1{margin:0 0 2px;font-size:26px}.kr-acct h2{margin:0 0 10px;font-size:18px}',
    '.kr-top{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:16px}',
    '.kr-top button{background:none;border:1px solid #ccc;border-radius:8px;padding:7px 12px;cursor:pointer;font:600 13px var(--font-body-family,Lato),sans-serif}',
    '.kr-grid{display:grid;grid-template-columns:1.1fr 1fr;gap:16px}@media (max-width:749px){.kr-grid{grid-template-columns:1fr}}',
    '.kr-card{border:1px solid #ece6e1;border-radius:14px;padding:16px;background:#fff}',
    '.kr-bal{background:linear-gradient(135deg,#B71C1C,#7f1010);color:#fff;border:0}',
    '.kr-bal .kr-big{display:flex;align-items:center;gap:10px;font-size:34px;font-weight:800;line-height:1.1;margin:6px 0 2px}.kr-bal .kr-coin{width:32px;height:32px}',
    '.kr-bal small{opacity:.85}.kr-tier{display:inline-block;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,.18);font-size:12px;font-weight:700;letter-spacing:.03em}',
    '.kr-bar{height:8px;border-radius:999px;background:rgba(255,255,255,.25);margin:14px 0 6px;overflow:hidden}.kr-bar i{display:block;height:100%;background:#F2B705;border-radius:999px}',
    '.kr-bal .kr-btn{background:#fff;color:#B71C1C}',
    '.kr-ord{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid #eee}.kr-ord:last-child{border:0}.kr-ord img{width:64px;height:64px;object-fit:cover;border-radius:8px;background:#f6f3f0}',
    '.kr-ord-i{flex:1;min-width:0}.kr-ord-i a{font-weight:700;color:#1a1a1a;text-decoration:none;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.kr-ord-m{font-size:12.5px;color:#6b6460}.kr-pill{display:inline-flex;align-items:center;gap:4px;margin-top:4px;padding:3px 8px;border-radius:999px;font-size:11.5px;font-weight:700;background:#FFF8E6;color:#8A5A00}.kr-pill.is-ok{background:#E8F5EC;color:#1d5b2a}',
    '.kr-ways{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}@media (min-width:750px){.kr-ways{grid-template-columns:repeat(4,1fr)}}',
    '.kr-way{border:1px solid #ece6e1;border-radius:12px;padding:12px;background:#FDFBF9;font-size:12.5px;display:flex;flex-direction:column;gap:4px}',
    '.kr-way b{font-size:16px;color:#8A5A00}.kr-way strong{font-size:13.5px}.kr-way button,.kr-way a{margin-top:auto;padding:7px;border:1px solid #B71C1C;border-radius:8px;background:#fff;color:#B71C1C;font:700 12px var(--font-body-family,Lato),sans-serif;text-align:center;text-decoration:none;cursor:pointer}',
    '.kr-way.is-done button{border-color:#ccc;color:#888;cursor:default}',
    '.kr-sec{margin-top:16px}',
    '.kr-tbl{width:100%;border-collapse:collapse;font-size:13px}.kr-tbl td{padding:9px 4px;border-bottom:1px solid #eee}.kr-tbl td:last-child{text-align:right;font-weight:700;white-space:nowrap}.kr-tbl .is-neg{color:#B71C1C}.kr-tbl .is-pos{color:#1d5b2a}.kr-tbl .is-pend{color:#8A5A00}',
    '.kr-tiers{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font-size:12px}.kr-tiers div{padding:10px;border-radius:10px;background:#FDF5F3;text-align:center}.kr-tiers div.is-on{outline:2px solid #B71C1C;background:#fff}.kr-tiers b{display:block;font-size:13.5px}',
    '.kr-toast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:2147483001;background:#1a1a1a;color:#fff;padding:10px 16px;border-radius:10px;font:600 13px var(--font-body-family,Lato),sans-serif}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function toast(m) { var t = document.createElement('div'); t.className = 'kr-toast'; t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2400); }

  /* ------------------------------------------------------------ "How it works" sheet */
  function sheet() {
    var s = state(), c = customer();
    var el = document.createElement('div'); el.className = 'kr-sheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Vinod Rewards');
    el.innerHTML = '<div class="kr-sheet-p"><div class="kr-sheet-h">' + COIN + '<h3>Vinod Rewards</h3><button type="button" data-kr-x aria-label="Close">×</button></div>' +
      (s ? '<p style="margin:0">You have <b>' + fmt(s.balance) + ' points (' + inr(s.balance * 100) + ')</b>' + (s.pending ? ' + ' + fmt(s.pending) + ' on the way' : '') + '.</p>'
         : '<p style="margin:0">Join free and get <b>' + R.welcome + ' points (₹' + R.welcome + ')</b> right away.</p>') +
      '<div class="kr-steps"><div class="kr-step"><b>Earn</b>' + R.perHundred + ' points per ₹100. <b style="display:inline">2x</b> when you pay online</div><div class="kr-step"><b>Wait 7 days</b>Points arrive 7 days after delivery</div><div class="kr-step"><b>Use</b>1 point = ₹1, up to ' + R.maxPct + '% of an order</div></div>' +
      '<b>More ways to earn</b><ul class="kr-list"><li><span>Join Vinod Rewards</span><b>+' + R.welcome + '</b></li><li><span>Write a review</span><b>+50</b></li><li><span>Review with a photo or video</span><b>+100</b></li><li><span>Refer a friend (when they order)</span><b>+200</b></li><li><span>Your birthday</span><b>+100</b></li></ul>' +
      '<b style="display:block;margin-top:12px">Tiers (spend in the last 12 months)</b><div class="kr-tiers" style="margin-top:6px">' + R.tiers.map(function (t) {
        return '<div' + (s && tierOf(s.spent).name === t.name ? ' class="is-on"' : '') + '><b>' + t.name + '</b>' + (t.at ? inr(t.at) + '+' : 'On joining') + '<br>' + t.mult + 'x points' + (t.name === 'Gold' ? '<br>+ free spares delivery' : '') + '</div>';
      }).join('') + '</div>' +
      (c ? '<a class="kr-btn" href="/account">View my points</a>' : '<a class="kr-btn" href="/account/login?return_url=' + encodeURIComponent(location.pathname + location.search) + '">Join free & get ' + R.welcome + ' points</a>') +
      '<p class="kr-note">Points are not earned on cancelled or returned orders. Points expire 12 months after they are earned. Demo rules for the preview.</p></div>';
    document.body.appendChild(el);
    function close() { el.remove(); }
    el.addEventListener('click', function (e) { if (e.target === el || e.target.closest('[data-kr-x]')) close(); });
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
  }

  /* ------------------------------------------------------------ product page */
  function pdpPrice(info) {
    var el = info.querySelector('[id^="price-"] .price__sale .price-item--sale') || info.querySelector('[id^="price-"] .price-item--regular') || info.querySelector('.price-item');
    var n = el ? parseFloat(el.textContent.replace(/[^\d.]/g, '')) : 0;
    return Math.round(n * 100);
  }
  function pdp() {
    if (!/^\/products\//.test(location.pathname)) return;
    var info = document.querySelector('.product__info-container'); if (!info) return;
    var amt = pdpPrice(info); if (!amt) return;
    var e = earn(amt), box = info.querySelector('.kr-pdp');
    // one line replaces the prepaid line from fold.js, so the Add to cart button does not move down
    var html = COIN + '<span><b>Pay online:</b> 5% off + <b>' + fmt(e.online) + ' reward points</b></span><button type="button" data-kr-how>How it works</button>';
    var pp = info.querySelector('.kf-pp'); if (pp) pp.style.display = 'none';
    if (!box) {
      box = document.createElement('div'); box.className = 'kr-pdp';
      var anchor = pp || info.querySelector('[id^="price-"]');
      if (!anchor) return;
      anchor.parentNode.insertBefore(box, anchor.nextSibling);
    }
    if (document.body.classList.contains('kf-pdp')) { var bp = box; while (bp.parentElement && bp.parentElement !== info) bp = bp.parentElement; if (bp.parentElement === info) bp.classList.add('kf-s-pp'); }
    if (box.dataset.amt !== String(amt)) { box.dataset.amt = String(amt); box.innerHTML = html; }
  }

  /* ------------------------------------------------------------ product cards (theme cards + mockup cards) */
  function minPrice(p) {
    var av = p.variants.filter(function (v) { return v.available; }); if (!av.length) av = p.variants;
    return Math.min.apply(null, av.map(function (v) { return cents(v.price); }));
  }
  function cards() {
    [].forEach.call(document.querySelectorAll('.card-wrapper:not([data-kr]), .kh-pc:not([data-kr])'), function (card) {
      var a = card.querySelector('a[href*="/products/"]'), h = a && (a.getAttribute('href').match(/\/products\/([^/?#]+)/) || [])[1], p = h && P[h];
      var px = card.querySelector('.kh-px') || card.querySelector('.price');
      if (!px) return;
      card.dataset.kr = '1'; if (!p) return;
      var d = document.createElement('div'); d.className = 'kr-cp';
      d.innerHTML = COIN + 'Earn up to ' + fmt(earn(minPrice(p)).online) + ' points';
      px.parentNode.insertBefore(d, px.nextSibling);
    });
  }

  /* ------------------------------------------------------------ cart drawer block (called by vinod-cart.js) */
  function cartHTML(c) {
    if (!c || !c.items || !c.items.length) return '';
    var payable = c.total, e = earn(payable), cu = customer(), s = state();
    var rows = '<div class="kr-cart-r">' + COIN + '<span>You’ll earn <b>' + fmt(e.online) + ' points</b> paying online <span class="kr-mut">(' + fmt(e.cod) + ' on COD)</span></span></div>';
    if (!cu) {
      rows += '<div class="kr-cart-r"><span><a href="/account/login?return_url=' + encodeURIComponent('/?cart=open') + '">Join or sign in</a> to get ' + R.welcome + ' welcome points (₹' + R.welcome + ') to use on this order</span></div>';
    } else if (s.balance < R.minRedeem) {
      rows += '<div class="kr-cart-r"><span class="kr-mut">You have ' + fmt(s.balance) + ' points. You can use them from ' + R.minRedeem + ' points.</span></div>';
    } else {
      var can = usable(c.total + (c.pts || 0) * 100), on = using();
      rows += '<div class="kr-cart-r"><span>' + (on ? '<b>Using ' + fmt(can) + ' points</b> · −' + inr(can * 100) : 'Use <b>' + fmt(can) + ' of your ' + fmt(s.balance) + ' points</b> · save ' + inr(can * 100)) +
        '</span><button type="button" class="kr-sw" role="switch" aria-checked="' + on + '" aria-label="Use Vinod Rewards points" data-kr-use></button></div>';
    }
    return '<div class="kr-cart">' + rows + '</div>';
  }

  /* ------------------------------------------------------------ login page */
  function login() {
    if (!/^\/account\/login\/?$/.test(location.pathname) || customer()) return;
    var f = document.querySelector('form[action^="/account"]'); if (!f || f.previousElementSibling && f.previousElementSibling.classList.contains('kr-join')) return;
    var b = document.createElement('div'); b.className = 'kr-join';
    b.innerHTML = COIN + '<div><b>Sign in or join Vinod Rewards</b>Get ' + R.welcome + ' points (₹' + R.welcome + ') today, ' + R.perHundred + ' points per ₹100 on every order and 2x when you pay online. <a href="#" data-kr-how style="color:#B71C1C;font-weight:700">How it works</a></div>';
    f.parentNode.insertBefore(b, f);
  }

  /* ------------------------------------------------------------ My account page */
  function account() {
    var root = document.getElementById('kr-acct'); if (!root) return;
    var c = customer();
    if (!c) { location.replace('/account/login?return_url=/account'); return; }
    var s = state(), t = tierOf(s.spent), nt = nextTier(s.spent);
    var pct = nt ? Math.round((s.spent - t.at) / (nt.at - t.at) * 100) : 100;
    var name = c.first_name || c.email.split('@')[0].split(/[._-]/)[0]; name = name.charAt(0).toUpperCase() + name.slice(1);
    var orders = s.orders.map(function (o) {
      var p = P[o.handle] || PRODS[0];
      return '<div class="kr-ord"><img src="' + esc(img(p.images[0], 160)) + '" alt=""><div class="kr-ord-i"><a href="/products/' + p.handle + '">' + esc(p.title) + '</a>' +
        '<div class="kr-ord-m">' + o.no + ' · ' + o.date.split('-').reverse().join('/') + ' · ' + inr(o.amount) + ' · ' + o.pay + '</div><div class="kr-ord-m">' + o.status + '</div>' +
        (o.ptsState === 'pending' ? '<span class="kr-pill">' + COIN + fmt(o.pts) + ' points arrive on ' + o.creditOn.split('-').reverse().join('/') + '</span>'
          : '<span class="kr-pill is-ok">' + COIN + fmt(o.pts) + ' points earned</span>') + '</div></div>';
    }).join('');
    var hist = s.orders.filter(function (o) { return o.ptsState === 'pending'; }).map(function (o) {
      return '<tr><td>Order ' + o.no + ' – credited 7 days after delivery (' + o.creditOn.split('-').reverse().join('/') + ')</td><td class="is-pend">+' + fmt(o.pts) + ' pending</td></tr>';
    }).join('') + s.hist.slice().reverse().map(function (h) {
      return '<tr><td>' + esc(h.t) + '<div class="kr-ord-m">' + h.d.split('-').reverse().join('/') + '</div></td><td class="' + (h.p < 0 ? 'is-neg' : 'is-pos') + '">' + (h.p > 0 ? '+' : '') + fmt(h.p) + '</td></tr>';
    }).join('');
    var done = function (re) { return s.hist.some(function (h) { return re.test(h.t); }); };
    var ways = [
      ['+' + R.perHundred * R.onlineMult + ' / ₹100', 'Pay online', '2x points on UPI, cards and netbanking', '<a href="/collections/all">Shop now</a>'],
      ['+50', 'Write a review', 'Review a product you bought', '<a href="/products/' + s.orders[0].handle + '#reviews">Write review</a>'],
      ['+200', 'Refer a friend', 'When they place their first order', '<button type="button" data-kr-ref>Copy my link</button>'],
      ['+100', 'Add your birthday', s.birthday ? 'Saved: ' + esc(s.birthday) : 'Bonus points every birthday', s.birthday || done(/birthday/i) ? '<button type="button" disabled>Done</button>' : '<button type="button" data-kr-bday>Add birthday</button>']
    ].map(function (w) { return '<div class="kr-way' + (/disabled/.test(w[3]) ? ' is-done' : '') + '"><b>' + w[0] + '</b><strong>' + w[1] + '</strong><span>' + w[2] + '</span>' + w[3] + '</div>'; }).join('');
    root.innerHTML = '<div class="kr-acct"><div class="kr-top"><div><h1>Hi ' + esc(name) + '</h1><div class="kr-ord-m">' + esc(c.email) + '</div></div><button type="button" data-kr-out>Sign out</button></div>' +
      '<div class="kr-grid"><div class="kr-card kr-bal"><span class="kr-tier">' + t.name.toUpperCase() + ' · ' + t.mult + 'x points</span>' +
      '<div class="kr-big">' + COIN + fmt(s.balance) + ' points</div><small>Worth ' + inr(s.balance * 100) + ' on your next order' + (s.pending ? ' · ' + fmt(s.pending) + ' more on the way' : '') + '</small>' +
      (nt ? '<div class="kr-bar"><i style="width:' + pct + '%"></i></div><small>Spend ' + inr(nt.at - s.spent) + ' more in the next 12 months to reach <b>' + nt.name + '</b> (' + nt.mult + 'x points)</small>' : '<div class="kr-bar"><i style="width:100%"></i></div><small>You’re in our top tier</small>') +
      '<a class="kr-btn" href="/collections/all">Use points on my next order</a><div style="margin-top:8px;text-align:center"><a href="#" data-kr-how style="color:#fff;font-size:12.5px">How Vinod Rewards works</a></div></div>' +
      '<div class="kr-card"><h2>My orders</h2>' + orders + '</div></div>' +
      '<div class="kr-card kr-sec"><h2>Ways to earn more</h2><div class="kr-ways">' + ways + '</div></div>' +
      '<div class="kr-grid kr-sec"><div class="kr-card"><h2>Points history</h2><table class="kr-tbl">' + hist + '</table></div>' +
      '<div class="kr-card"><h2>How to use points</h2><ul class="kr-list"><li><span>Value</span><b>1 point = ₹1</b></li><li><span>Use from</span><b>' + R.minRedeem + ' points</b></li><li><span>Use up to</span><b>' + R.maxPct + '% of the order</b></li><li><span>Where</span><b>Cart → “Use points”</b></li><li><span>Expiry</span><b>12 months</b></li></ul>' +
      '<h2 style="margin-top:16px">Saved address</h2><div class="kr-ord-m">Add your address at your next checkout – it is saved here for one-tap ordering.</div></div></div></div>';
  }

  /* ------------------------------------------------------------ events */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('[data-kr-how]')) { e.preventDefault(); sheet(); return; }
    if (t.closest('[data-kr-use]')) { e.preventDefault(); write(USE_KEY, !using()); if (window.KraftCart) window.KraftCart.render(); return; }
    if (t.closest('[data-kr-out]')) { try { localStorage.removeItem(CUST_KEY); localStorage.removeItem(RW_KEY); localStorage.removeItem(USE_KEY); } catch (x) {} location.href = '/'; return; }
    if (t.closest('[data-kr-ref]')) {
      var c = customer(), link = location.origin + '/?ref=' + encodeURIComponent((c && c.email || 'friend').split('@')[0]);
      try { navigator.clipboard.writeText(link); } catch (x) {} toast('Referral link copied'); return;
    }
    if (t.closest('[data-kr-bday]')) {
      var s = read(RW_KEY, null); if (!s) return;
      s.birthday = '14 Mar'; s.hist.push({ d: new Date().toISOString().slice(0, 10), t: 'Birthday added to profile', p: 100 });
      write(RW_KEY, s); toast('+100 points added'); if (window.VinodAccount) window.VinodAccount.render(); return;
    }
  });
  /* header / footer account links go to My account once signed in */
  function links() {
    if (!customer()) return;
    [].forEach.call(document.querySelectorAll('a[href="/account/login"]'), function (a) { a.setAttribute('href', '/account'); });
  }

  window.VinodRewards = { tierOf: tierOf, nextTier: nextTier, toast: toast, rules: R, earn: earn, usable: usable, redeemFor: redeemFor, using: using, cartHTML: cartHTML, state: state, sheet: sheet, coin: COIN };

  function run() { pdp(); cards(); links(); }
  function init() { login(); run(); new MutationObserver(function () { clearTimeout(init.t); init.t = setTimeout(run, 120); }).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  document.addEventListener('change', function () { setTimeout(pdp, 80); });
  setInterval(pdp, 900);   // variant changes update the price without a DOM event we can rely on
})();
