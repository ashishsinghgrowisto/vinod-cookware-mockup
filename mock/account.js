/* Vinod — My account (mockup), mobile first.
 * Hub with: Orders (status tracker, track / invoice / return / buy again / review), Returns & exchanges
 * (start-a-return flow in a bottom sheet), Addresses (add / edit / delete / default), Rewards (Vinod Rewards
 * points, tiers, ways to earn, history), Profile (details, birthday, WhatsApp/email preferences), Help.
 * Views switch by URL hash (#orders, #returns, #addresses, #rewards, #profile, #help). Mobile: hub → view with
 * a back bar. Desktop: left menu + view. Preview only: everything lives in localStorage. */
(function () {
  'use strict';
  var root = document.getElementById('kr-acct'); if (!root) return;
  var VR = window.VinodRewards, M = window.KraftMock || {}, PRODS = M.products || window.__MOCK_PRODUCTS || [];
  var P = {}; PRODS.forEach(function (p) { P[p.handle] = p; });
  var CUST_KEY = 'vinod_mock_customer', ACC_KEY = 'vinod_mock_account_v1', RW_KEY = 'vinod_mock_rewards_v1';
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inr(c) { return '₹' + Math.round(c / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function img(src, w) { if (!src) return ''; src = String(src).replace(/^\/\//, 'https://'); return src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }
  // dates are plain YYYY-MM-DD strings handled in UTC so no time zone can shift them by a day
  function dmy(iso) { return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); }
  function dm(iso) { return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }); }
  function addDays(iso, n) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function toast(m) { if (VR && VR.toast) VR.toast(m); }
  var COIN = VR ? VR.coin : '';
  var I = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 7.5l9-4.5 9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/></svg>',
    ret: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14l-5-5 5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8S10.5 3.5 8 4.5 9 8 12 8zm0 0s1.5-4.5 4-3.5S15 8 12 8z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01"/></svg>',
    out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.7-.3-1.4-.7-2-1.3-.5-.5-1-1.1-1.3-1.7-.1-.2 0-.4.1-.5l.4-.5.2-.4v-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.7.7-1 1.6-1 2.5.1 1.1.5 2.1 1.2 3 1.2 1.8 2.8 3.2 4.8 4 .5.2 1 .4 1.6.5.6.2 1.2.1 1.7-.1.6-.3 1-.8 1.2-1.4.1-.3.1-.6 0-.9l-.5-.2z"/></svg>',
    track: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M2 7h11v9H2zM13 10h4l4 3v3h-8z"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>'
  };

  /* ------------------------------------------------------------ data */
  function cust() { return read(CUST_KEY, null); }
  function pick(re, skip) { return PRODS.filter(function (p) { return re.test(p.handle) && p.variants.length && p.handle !== skip; })[0]; }
  function acct() {
    var a = read(ACC_KEY, null), c = cust() || {};
    if (a && a.v === 2) return a;
    var nm = c.first_name || (c.email || 'Priya').split('@')[0].split(/[._-]/)[0]; nm = nm.charAt(0).toUpperCase() + nm.slice(1);
    var p3 = pick(/kadai|kadhai/) || PRODS[2] || PRODS[0], v3 = p3.variants[0];
    a = {
      v: 2,
      profile: { name: nm + ' Sharma', email: c.email || '', phone: '98XXXXX210', birthday: '', wa: true, offers: true, sms: false },
      addresses: [
        { id: 'a1', type: 'Home', name: nm + ' Sharma', phone: '98XXXXX210', line1: 'Flat 1203, Sea Breeze Towers', line2: 'Hiranandani Gardens, Powai', landmark: 'Near Galleria Mall', pincode: '400076', city: 'Mumbai', state: 'Maharashtra', def: true },
        { id: 'a2', type: 'Work', name: nm + ' Sharma', phone: '98XXXXX210', line1: 'Unit 4B, Lotus Corporate Park', line2: 'Goregaon East', landmark: '', pincode: '400063', city: 'Mumbai', state: 'Maharashtra', def: false }
      ],
      // a live order on its way (the rewards file holds the two delivered ones)
      extra: [{ no: '#VC11906', date: addDays(today(), -2), status: 'shipped', eta: addDays(today(), 2), pay: 'UPI (paid online)', amount: Math.round(parseFloat(v3.price) * 100), handle: p3.handle, carrier: 'Delhivery', awb: '1490 2213 7765' }],
      returns: []
    };
    write(ACC_KEY, a); return a;
  }
  function save(a) { write(ACC_KEY, a); }
  function orders() {   // newest first, with a normalised status
    var a = acct(), rs = VR && VR.state ? VR.state() : null, list = [];
    a.extra.forEach(function (o) { list.push({ no: o.no, date: o.date, status: o.status, eta: o.eta, pay: o.pay, amount: o.amount, handle: o.handle, carrier: o.carrier, awb: o.awb, pts: VR ? VR.earn(o.amount).online : 0, ptsState: 'after' }); });
    (rs ? rs.orders : []).forEach(function (o) {
      var del = o.status.match(/(\d{2})\/(\d{2})/), delivered = o.ptsState === 'pending' ? addDays(o.date, 6) : addDays(o.date, 5);
      list.push({ no: o.no, date: o.date, status: 'delivered', delivered: delivered, pay: o.pay, amount: o.amount, handle: o.handle, pts: o.pts, ptsState: o.ptsState, creditOn: o.creditOn });
    });
    list.sort(function (x, y) { return x.date < y.date ? 1 : -1; });
    a.returns.forEach(function (r) { list.forEach(function (o) { if (o.no === r.order) o.ret = r; }); });
    return list;
  }
  function returnable(o) { return o.status === 'delivered' && !o.ret && addDays(o.delivered, 7) >= today(); }

  /* ------------------------------------------------------------ styles */
  var css = [
    '#kr-acct{background:#FBF3EC}',
    '.ka{max-width:1080px;margin:0 auto;padding:16px 16px 96px;font:14px/1.45 var(--font-body-family,Lato),sans-serif;color:#1a1a1a}',
    '.ka *{box-sizing:border-box}',
    '.ka h1,.ka h2,.ka h3{font-family:var(--font-body-family,Lato),sans-serif;letter-spacing:0}',
    '.ka-layout{display:grid;grid-template-columns:76px minmax(0,1fr);gap:10px;align-items:start}',
    '.ka-side{position:sticky;top:var(--ka-top,8px);max-height:calc(100vh - var(--ka-top,8px) - var(--ka-bot,70px));overflow-y:auto;scrollbar-width:none;transition:top .2s;display:flex;flex-direction:column;background:#fff;border:1px solid #efe3d8;border-radius:14px;overflow:hidden}',
    '.ka-nav{position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;padding:12px 4px;border-top:1px solid #f3ebe3;color:#4a423d;text-decoration:none;font:700 11.5px/1.15 var(--font-body-family,Lato),sans-serif;text-align:center;background:#fff;cursor:pointer;border-left:0;border-right:0;border-bottom:0;width:100%}',
    '.ka-nav:first-child{border-top:0}',
    '.ka-nav svg{width:22px;height:22px;color:#8b7f78}',
    '.ka-nav .l{display:none}',
    '.ka-nav.is-cur{background:#FDF1EF;color:#B71C1C}.ka-nav.is-cur svg{color:#B71C1C}',
    '.ka-nav.is-cur::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:#B71C1C}',
    '.ka-nav.is-out{color:#B71C1C}.ka-nav.is-out svg{color:#B71C1C}',
    '.ka-pane{min-width:0}',
    '.ka-pane .ka-chips{margin:0 0 12px;padding:0}',
    '.ka-pane .ka-ord-main img{width:60px;height:60px}',
    '.ka-pane .ka-acts button,.ka-pane .ka-acts a{font-size:12.5px;padding:11px 4px}',
    '.ka-pane .ka-policy{grid-template-columns:1fr}',
    '.ka-pane .ka-ways{grid-template-columns:1fr}',
    '.ka-pane .ka-2{grid-template-columns:1fr}',
    '.ka-card{background:#fff;border:1px solid #efe3d8;border-radius:14px;padding:14px}',
    '.ka-card+.ka-card,.ka-sec+.ka-sec{margin-top:12px}',
    '.ka-sec h2{margin:0 0 10px;font-size:15px;font-weight:800}',
    '.ka-mut{color:#6b6460;font-size:12.5px}',
    /* hub head */
    '.ka-head{display:flex;align-items:center;gap:12px;margin-bottom:12px}',
    '.ka-av{flex:none;width:48px;height:48px;border-radius:50%;background:#B71C1C;color:#fff;display:flex;align-items:center;justify-content:center;font:800 18px var(--font-body-family,Lato),sans-serif}',
    '.ka-head h1{margin:0;font-size:19px;line-height:1.25}',
    '.ka-ptsmini{flex:none;display:flex;flex-direction:column;align-items:center;padding:6px 12px;border-radius:12px;background:linear-gradient(135deg,#B71C1C,#7f1010);color:#fff!important;text-decoration:none;line-height:1.1}',
    '.ka-ptsmini .kr-coin{width:18px;height:18px;margin-bottom:2px}.ka-ptsmini b{font-size:16px}.ka-ptsmini small{font-size:10.5px;opacity:.85}',
    '.ka-head .ka-mut{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    /* rewards strip */
    '.ka-pts{display:flex;align-items:center;gap:10px;background:linear-gradient(135deg,#B71C1C,#7f1010);color:#fff;border:0}',
    '.ka-pts .kr-coin{width:30px;height:30px}',
    '.ka-pts b{display:block;font-size:18px;line-height:1.2}',
    '.ka-pts small{opacity:.85;font-size:12px}',
    '.ka-pts .ka-go{margin-left:auto;padding:8px 12px;border-radius:999px;background:#fff;color:#B71C1C;font-weight:800;font-size:12.5px;text-decoration:none;white-space:nowrap}',
    /* quick tiles */
    '.ka-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}',
    '.ka-tile{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 4px;border:1px solid #efe3d8;border-radius:12px;background:#fff;color:#1a1a1a;text-decoration:none;font-weight:700;font-size:12.5px;text-align:center}',
    '.ka-tile svg{width:24px;height:24px;color:#B71C1C}',
    /* menu list */
    '.ka-menu{padding:0;overflow:hidden}',
    '.ka-row{display:flex;align-items:center;gap:12px;width:100%;padding:14px;border:0;border-top:1px solid #f3ebe3;background:#fff;color:#1a1a1a;text-decoration:none;font:600 14.5px var(--font-body-family,Lato),sans-serif;text-align:left;cursor:pointer}',
    '.ka-row:first-child{border-top:0}',
    '.ka-row svg{width:20px;height:20px;flex:none;color:#B71C1C}',
    '.ka-row > span{flex:1;min-width:0}.ka-row small{display:block;font-weight:400;font-size:12px;color:#6b6460;margin-top:1px}',
    '.ka-row .ka-chev{width:16px;height:16px;color:#b5aaa2}',
    '.ka-row.is-out{color:#B71C1C}',
    /* view bar */
    '.ka-bar{margin:2px 0 10px}.ka-bar a{display:none}',
    '.ka-bar h1{margin:0;font-size:17px;font-weight:800}',
    /* chips */
    '.ka-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -16px 12px;padding:0 16px}.ka-chips::-webkit-scrollbar{display:none}',
    '.ka-chip{flex:none;padding:7px 14px;border-radius:999px;border:1px solid #e3d6ca;background:#fff;font:600 13px var(--font-body-family,Lato),sans-serif;color:#1a1a1a;cursor:pointer}',
    '.ka-chip[aria-pressed="true"]{background:#1a1a1a;border-color:#1a1a1a;color:#fff}',
    /* order card */
    '.ka-ord{padding:0;overflow:hidden}',
    '.ka-ord-top{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 14px;background:#fbf7f3;border-bottom:1px solid #f3ebe3;font-size:12.5px;color:#6b6460}',
    '.ka-ord-top b{color:#1a1a1a}',
    '.ka-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:800;white-space:nowrap}',
    '.ka-pill.s-ship{background:#E7F0FB;color:#1b5fae}.ka-pill.s-del{background:#E8F5EC;color:#1d5b2a}.ka-pill.s-ret{background:#FFF1DE;color:#9a5a00}',
    '.ka-ord-main{display:flex;gap:12px;padding:12px 14px}',
    '.ka-ord-main img{width:72px;height:72px;flex:none;border-radius:10px;object-fit:cover;background:#f6f1ec}',
    '.ka-ord-main a{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:#1a1a1a;font-weight:700;text-decoration:none;line-height:1.35}',
    '.ka-ord-main .ka-mut{margin-top:3px}',
    '.ka-ord-st{padding:0 14px 12px;font-size:13px}',
    '.ka-ord-st b{font-weight:800}',
    '.ka-steps{display:flex;margin:10px 0 2px;padding:0;list-style:none}',
    '.ka-steps li{flex:1;position:relative;text-align:center;font-size:10.5px;color:#9a8f88;padding-top:16px}',
    '.ka-steps li::before{content:"";position:absolute;top:3px;left:50%;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#ddd2c8;z-index:1}',
    '.ka-steps li::after{content:"";position:absolute;top:7px;left:-50%;width:100%;height:2px;background:#ddd2c8}',
    '.ka-steps li:first-child::after{display:none}',
    '.ka-steps li.on{color:#1d5b2a;font-weight:700}.ka-steps li.on::before,.ka-steps li.on::after{background:#1d8a3a}',
    '.ka-ord-pts{display:flex;align-items:center;gap:6px;margin:0 14px 12px;padding:7px 10px;border-radius:8px;background:#FFF8E6;color:#6b4a00;font-size:12.5px}',
    '.ka-ord-pts .kr-coin{width:16px;height:16px}',
    '.ka-acts{display:flex;border-top:1px solid #f3ebe3}',
    '.ka-acts button,.ka-acts a{flex:1;padding:12px 6px;border:0;border-left:1px solid #f3ebe3;background:#fff;color:#B71C1C;font:700 13px var(--font-body-family,Lato),sans-serif;text-align:center;text-decoration:none;cursor:pointer}',
    '.ka-acts > :first-child{border-left:0}',
    '.ka-empty{text-align:center;padding:28px 14px;color:#6b6460}',
    /* buttons + forms */
    '.ka-btn,.ka .ka-btn,.ka-sheet .ka-btn{display:block;width:100%;min-height:0;padding:13px;border:0!important;border-radius:10px!important;background:#B71C1C!important;color:#fff!important;font:800 14.5px var(--font-body-family,Lato),sans-serif!important;text-transform:none!important;letter-spacing:0!important;text-align:center;text-decoration:none;cursor:pointer;box-shadow:none!important}',
    '.ka-btn::before,.ka-btn::after{display:none!important}',
    '.ka .ka-btn.is-ghost,.ka-sheet .ka-btn.is-ghost{background:#fff!important;color:#B71C1C!important;border:1.5px solid #B71C1C!important}',
    '.ksw-chat{display:none!important}',
    '.ka-btn:disabled{opacity:.5;cursor:default}',
    '.ka-f{display:block;margin-bottom:12px}',
    '.ka-f span{display:block;margin-bottom:5px;font-size:12.5px;font-weight:700;color:#4a423d}',
    '.ka-f input,.ka-f select,.ka-f textarea{width:100%;height:46px;padding:0 12px;border:1px solid #dccfc3;border-radius:10px;background:#fff;font:15px var(--font-body-family,Lato),sans-serif;color:#1a1a1a}',
    '.ka-f textarea{height:80px;padding:10px 12px;resize:vertical}',
    '.ka-f input:focus,.ka-f select:focus,.ka-f textarea:focus{outline:2px solid #B71C1C;outline-offset:0;border-color:#B71C1C}',
    '.ka-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '.ka-seg{display:flex;gap:8px;margin-bottom:12px}',
    '.ka-seg label{flex:1}.ka-seg input{position:absolute;opacity:0;pointer-events:none}',
    '.ka-seg span{display:block;padding:10px;border:1.5px solid #dccfc3;border-radius:10px;text-align:center;font-weight:700;font-size:13.5px;background:#fff;cursor:pointer}',
    '.ka-seg input:checked+span{border-color:#B71C1C;color:#B71C1C;background:#FDF1EF}',
    '.ka-opt{display:flex;align-items:flex-start;gap:10px;padding:12px;border:1.5px solid #e3d6ca;border-radius:12px;margin-bottom:8px;background:#fff;cursor:pointer}',
    '.ka-opt input{margin-top:3px;accent-color:#B71C1C;width:18px;height:18px;flex:none}',
    '.ka-opt b{display:block;font-size:14px}.ka-opt small{display:block;color:#6b6460;font-size:12.5px}',
    '.ka-opt:has(input:checked){border-color:#B71C1C;background:#FDF8F6}',
    '.ka-sw{display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid #f3ebe3}',
    '.ka-sw:first-of-type{border-top:0}',
    '.ka-sw > span{flex:1}.ka-sw small{display:block;color:#6b6460;font-size:12px}',
    '.ka-sw input{appearance:none;-webkit-appearance:none;width:42px;height:24px;border-radius:999px;background:#d6d0c8;position:relative;cursor:pointer;transition:background .2s;flex:none;margin:0}',
    '.ka-sw input::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .2s}',
    '.ka-sw input:checked{background:#1d8a3a}.ka-sw input:checked::after{transform:translateX(18px)}',
    /* address card */
    '.ka-addr b{font-size:14.5px}.ka-addr p{margin:4px 0 0;color:#4a423d;font-size:13.5px}',
    '.ka-tag{display:inline-block;margin-left:6px;padding:2px 8px;border-radius:999px;background:#f3ebe3;font-size:11px;font-weight:800;color:#6b6460;vertical-align:1px}',
    '.ka-tag.is-def{background:#E8F5EC;color:#1d5b2a}',
    '.ka-addr .ka-acts{margin:12px -14px -14px}',
    /* rewards */
    '.ka-rw{background:linear-gradient(135deg,#B71C1C,#7f1010);color:#fff;border:0}',
    '.ka-rw .ka-big{display:flex;align-items:center;gap:10px;font-size:30px;font-weight:800;line-height:1.1;margin:8px 0 2px}.ka-rw .kr-coin{width:30px;height:30px}',
    '.ka-rw small{opacity:.88}',
    '.ka-tier{display:inline-block;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,.18);font-size:11.5px;font-weight:800;letter-spacing:.04em}',
    '.ka-progress{height:8px;border-radius:999px;background:rgba(255,255,255,.25);margin:12px 0 6px;overflow:hidden}.ka-progress i{display:block;height:100%;background:#F2B705;border-radius:999px}',
    '.ka-ways{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
    '.ka-way{display:flex;flex-direction:column;gap:3px;padding:12px;border:1px solid #efe3d8;border-radius:12px;background:#fff;font-size:12.5px;color:#6b6460}',
    '.ka-way b{font-size:16px;color:#8A5A00}.ka-way strong{font-size:13.5px;color:#1a1a1a}',
    '.ka-way button,.ka-way a{margin-top:6px;padding:8px;border:1.5px solid #B71C1C;border-radius:8px;background:#fff;color:#B71C1C;font:800 12.5px var(--font-body-family,Lato),sans-serif;text-align:center;text-decoration:none;cursor:pointer}',
    '.ka-way button:disabled{border-color:#ccc;color:#999}',
    '.ka-hist{list-style:none;margin:0;padding:0}.ka-hist li{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-top:1px solid #f3ebe3;font-size:13px}.ka-hist li:first-child{border-top:0}',
    '.ka-hist b{white-space:nowrap}.ka-hist .p{color:#1d5b2a}.ka-hist .n{color:#B71C1C}.ka-hist .w{color:#8A5A00}',
    /* returns */
    '.ka-policy{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;font-size:12px}',
    '.ka-policy div{padding:10px 6px;border-radius:10px;background:#FDF5F3}.ka-policy b{display:block;font-size:13.5px;color:#B71C1C}',
    /* sheet */
    '.ka-sheet{position:fixed;inset:0;z-index:2147483200;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,0);transition:background .25s}',
    '.ka-sheet.is-in{background:rgba(0,0,0,.45)}',
    '.ka-sheet-p{width:100%;max-width:560px;max-height:92vh;display:flex;flex-direction:column;background:#FBF3EC;border-radius:16px 16px 0 0;transform:translateY(100%);transition:transform .28s ease}',
    '.ka-sheet.is-in .ka-sheet-p{transform:none}',
    '.ka-sheet-h{display:flex;align-items:center;gap:8px;padding:16px 16px 10px;border-bottom:1px solid #efe3d8;position:relative}',
    '.ka-sheet-h::before{content:"";position:absolute;top:6px;left:50%;width:40px;height:4px;margin-left:-20px;border-radius:2px;background:#d8ccc0}',
    '.ka-sheet-h h3{margin:0;font-size:16px;font-weight:800;flex:1}',
    '.ka-sheet-h button{border:0;background:none;font-size:26px;line-height:1;color:#555;cursor:pointer;width:36px;height:36px}',
    '.ka-sheet-b{padding:14px 16px;overflow-y:auto;flex:1}',
    '.ka-sheet-f{padding:10px 16px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #efe3d8;background:#fff}',
    '.ka-done{text-align:center;padding:10px 0}.ka-done i{display:inline-flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:50%;background:#E8F5EC;color:#1d8a3a;font-size:30px;font-style:normal;font-weight:800;margin-bottom:8px}',
    '@media (min-width:750px){',
    '.ka{padding:28px 20px 70px}',
    '.ka-layout{grid-template-columns:240px minmax(0,1fr);gap:20px}',
    '.ka-side{max-height:none}',
    '.ka-nav{flex-direction:row;gap:12px;padding:14px 16px;font-size:14px;text-align:left}',
    '.ka-nav .s{display:none}.ka-nav .l{display:inline}',
    '.ka-bar h1{font-size:22px}',
    '.ka-pane .ka-ord-main img{width:72px;height:72px}',
    '.ka-pane .ka-acts button,.ka-pane .ka-acts a{font-size:13px}',
    '.ka-pane .ka-policy{grid-template-columns:repeat(3,1fr)}',
    '.ka-pane .ka-ways{grid-template-columns:repeat(4,1fr)}',
    '.ka-pane .ka-2{grid-template-columns:1fr 1fr}',
    '.ka-tiles{grid-template-columns:repeat(6,1fr)}',
    '.ka-ways{grid-template-columns:repeat(4,1fr)}',
    '.ka-sheet{align-items:center}.ka-sheet-p{border-radius:16px}',
    '}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ------------------------------------------------------------ pieces */
  var VIEWS = [
    ['orders', 'My orders', 'Track, return or buy again', I.box],
    ['returns', 'Returns & exchanges', '7-day easy returns', I.ret],
    ['addresses', 'Saved addresses', 'Home, work and more', I.pin],
    ['rewards', 'Vinod Rewards', 'Points, tiers and history', I.gift],
    ['profile', 'Profile & preferences', 'Name, phone, birthday, alerts', I.user],
    ['help', 'Help & support', 'Chat, call or WhatsApp us', I.help]
  ];
  function title(v) { return (VIEWS.filter(function (x) { return x[0] === v; })[0] || [0, ''])[1]; }
  function bar(v) { return '<div class="ka-bar"><a href="#" data-ka-home aria-label="Back to my account">' + I.back + '</a><h1>' + title(v) + '</h1></div>'; }
  var SHORT = { orders: 'Orders', returns: 'Returns', addresses: 'Addresses', rewards: 'Rewards', profile: 'Profile', help: 'Help' };
  function rail(cur) {
    return VIEWS.map(function (x) {
      return '<a class="ka-nav' + (cur === x[0] ? ' is-cur' : '') + '" href="#' + x[0] + '"' + (cur === x[0] ? ' aria-current="page"' : '') + '>' + x[3] + '<span class="s">' + SHORT[x[0]] + '</span><span class="l">' + x[1] + '</span></a>';
    }).join('') + '<button type="button" class="ka-nav is-out" data-kr-out>' + I.out + '<span class="s">Sign out</span><span class="l">Sign out</span></button>';
  }
  function head() {
    var a = acct(), rs = VR && VR.state ? VR.state() : null;
    var initials = a.profile.name.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
    return '<div class="ka-head"><div class="ka-av">' + esc(initials) + '</div><div style="min-width:0;flex:1"><h1>Hi ' + esc(a.profile.name.split(' ')[0]) + '</h1><span class="ka-mut">' + esc(a.profile.email) + '</span></div>' +
      (rs ? '<a class="ka-ptsmini" href="#rewards">' + COIN + '<b>' + fmt(rs.balance) + '</b><small>points</small></a>' : '') + '</div>';
  }
  function menu(cur, side) {
    return '<div class="ka-card ka-menu">' + VIEWS.map(function (x) {
      return '<a class="ka-row' + (cur === x[0] ? ' is-cur' : '') + '" href="#' + x[0] + '">' + x[3] + '<span>' + x[1] + (side ? '' : '<small>' + x[2] + '</small>') + '</span>' + I.chev.replace('<svg', '<svg class="ka-chev"') + '</a>';
    }).join('') + '<button type="button" class="ka-row is-out" data-kr-out>' + I.out + '<span>Sign out</span></button></div>';
  }
  var STEPS = ['Ordered', 'Shipped', 'Out for delivery', 'Delivered'];
  function steps(o) {
    var n = o.status === 'delivered' ? 4 : o.status === 'out' ? 3 : o.status === 'shipped' ? 2 : 1;
    return '<ol class="ka-steps">' + STEPS.map(function (s, i) { return '<li class="' + (i < n ? 'on' : '') + '">' + s + '</li>'; }).join('') + '</ol>';
  }
  function orderCard(o) {
    var p = P[o.handle] || PRODS[0];
    var pill = o.ret ? '<span class="ka-pill s-ret">Return ' + (o.ret.type === 'exchange' ? 'exchange ' : '') + 'requested</span>'
      : o.status === 'delivered' ? '<span class="ka-pill s-del">Delivered</span>' : '<span class="ka-pill s-ship">On the way</span>';
    var stTxt = o.ret ? 'Pickup on <b>' + dm(o.ret.pickup) + '</b> · Return ID ' + o.ret.id
      : o.status === 'delivered' ? 'Delivered on <b>' + dm(o.delivered) + '</b>' + (returnable(o) ? ' · Return or exchange till ' + dm(addDays(o.delivered, 7)) : '')
      : 'Arriving by <b>' + dm(o.eta) + '</b> · ' + o.carrier;
    var pts = o.ptsState === 'credited' ? fmt(o.pts) + ' reward points earned'
      : o.ptsState === 'pending' ? fmt(o.pts) + ' points arrive on ' + dm(o.creditOn)
      : 'You\u2019ll earn ' + fmt(o.pts) + ' points 7 days after delivery';
    var acts = o.status !== 'delivered'
      ? '<button type="button" data-ka-track="' + o.no + '">Track</button><a href="https://wa.me/919999999999?text=' + encodeURIComponent('Order ' + o.no) + '" target="_blank" rel="noopener">Help</a>'
      : (returnable(o) ? '<button type="button" data-ka-return="' + o.no + '">Return / exchange</button>' : '<button type="button" data-ka-invoice="' + o.no + '">Invoice</button>') +
        '<button type="button" data-ka-again="' + o.handle + '">Buy again</button>';
    return '<div class="ka-card ka-ord"><div class="ka-ord-top"><span><b>' + o.no + '</b> · ' + dmy(o.date) + '</span>' + pill + '</div>' +
      '<div class="ka-ord-main"><img src="' + esc(img(p.images[0], 200)) + '" alt=""><div><a href="/products/' + p.handle + '">' + esc(p.title) + '</a><div class="ka-mut">' + inr(o.amount) + ' · ' + esc(o.pay) + '</div></div></div>' +
      '<div class="ka-ord-st">' + stTxt + (o.ret ? '' : steps(o)) + '</div>' +
      (o.ret ? '' : '<div class="ka-ord-pts">' + COIN + '<span>' + pts + '</span></div>') +
      '<div class="ka-acts">' + acts + '</div></div>';
  }
  function addrCard(a) {
    return '<div class="ka-card ka-addr"><b>' + esc(a.name) + '</b><span class="ka-tag">' + esc(a.type) + '</span>' + (a.def ? '<span class="ka-tag is-def">Default</span>' : '') +
      '<p>' + esc(a.line1) + ', ' + esc(a.line2) + (a.landmark ? ', ' + esc(a.landmark) : '') + '<br>' + esc(a.city) + ', ' + esc(a.state) + ' – ' + esc(a.pincode) + '</p><p class="ka-mut">Phone: ' + esc(a.phone) + '</p>' +
      '<div class="ka-acts"><button type="button" data-ka-aedit="' + a.id + '">Edit</button>' + (a.def ? '' : '<button type="button" data-ka-adef="' + a.id + '">Set as default</button>') + '<button type="button" data-ka-adel="' + a.id + '">Delete</button></div></div>';
  }

  /* ------------------------------------------------------------ views */
  function vHome() {
    var a = acct(), rs = VR && VR.state ? VR.state() : null, os = orders(), live = os.filter(function (o) { return o.status !== 'delivered'; })[0] || os[0];
    var initials = a.profile.name.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
    return '<div class="ka-head"><div class="ka-av">' + esc(initials) + '</div><div style="min-width:0"><h1>Hi ' + esc(a.profile.name.split(' ')[0]) + '</h1><span class="ka-mut">' + esc(a.profile.email) + '</span></div></div>' +
      (rs ? '<a class="ka-card ka-pts" href="#rewards" style="text-decoration:none">' + COIN + '<div><b>' + fmt(rs.balance) + ' points</b><small>' + (VR ? VR.tierOf(rs.spent).name : '') + ' · worth ' + inr(rs.balance * 100) + (rs.pending ? ' · ' + fmt(rs.pending) + ' on the way' : '') + '</small></div><span class="ka-go">View</span></a>' : '') +
      '<div class="ka-tiles">' + VIEWS.map(function (x) { return '<a class="ka-tile" href="#' + x[0] + '">' + x[3] + '<span>' + x[1].replace('Returns & exchanges', 'Returns').replace('Saved addresses', 'Addresses').replace('Vinod Rewards', 'Rewards').replace('Profile & preferences', 'Profile').replace('Help & support', 'Help').replace('My orders', 'Orders') + '</span></a>'; }).join('') + '</div>' +
      (live ? '<div class="ka-sec"><h2>' + (live.status !== 'delivered' ? 'On its way' : 'Latest order') + '</h2>' + orderCard(live) + '</div>' : '') +
      '<div class="ka-sec ka-hub-only" style="margin-top:12px">' + menu() + '</div>';
  }
  var ordFilter = 'all';
  function vOrders() {
    var os = orders(), list = os.filter(function (o) {
      return ordFilter === 'all' || (ordFilter === 'way' && o.status !== 'delivered') || (ordFilter === 'del' && o.status === 'delivered' && !o.ret) || (ordFilter === 'ret' && o.ret);
    });
    var chip = function (k, t) { return '<button type="button" class="ka-chip" data-ka-of="' + k + '" aria-pressed="' + (ordFilter === k) + '">' + t + '</button>'; };
    return bar('orders') + '<div class="ka-chips">' + chip('all', 'All (' + os.length + ')') + chip('way', 'On the way') + chip('del', 'Delivered') + chip('ret', 'Returns') + '</div>' +
      (list.length ? list.map(orderCard).join('') : '<div class="ka-card ka-empty">No orders here yet.<br><br><a class="ka-btn is-ghost" href="/collections/all">Start shopping</a></div>');
  }
  function vReturns() {
    var a = acct(), os = orders(), can = os.filter(returnable);
    return bar('returns') +
      '<div class="ka-card"><div class="ka-policy"><div><b>7 days</b>to return or exchange</div><div><b>Free pickup</b>from your door</div><div><b>Refund</b>in 5–7 days</div></div></div>' +
      '<div class="ka-sec" style="margin-top:12px"><h2>Your requests</h2>' + (a.returns.length ? os.filter(function (o) { return o.ret; }).map(orderCard).join('') : '<div class="ka-card ka-empty">No return or exchange requests.</div>') + '</div>' +
      '<div class="ka-sec" style="margin-top:12px"><h2>Eligible orders</h2>' + (can.length ? can.map(function (o) {
        var p = P[o.handle] || PRODS[0];
        return '<div class="ka-card"><div class="ka-ord-main" style="padding:0"><img src="' + esc(img(p.images[0], 200)) + '" alt=""><div><a href="/products/' + p.handle + '">' + esc(p.title) + '</a><div class="ka-mut">' + o.no + ' · delivered ' + dm(o.delivered) + ' · return till ' + dm(addDays(o.delivered, 7)) + '</div></div></div><button type="button" class="ka-btn is-ghost" style="margin-top:12px" data-ka-return="' + o.no + '">Return or exchange</button></div>';
      }).join('') : '<div class="ka-card ka-empty">No orders are inside the 7-day return window right now.</div>') + '</div>';
  }
  function vAddresses() {
    var a = acct();
    return bar('addresses') + a.addresses.map(addrCard).join('') + '<button type="button" class="ka-btn" style="margin-top:12px" data-ka-aedit="new">+ Add a new address</button>';
  }
  function vRewards() {
    var rs = VR && VR.state ? VR.state() : null; if (!rs) return bar('rewards') + '<div class="ka-card ka-empty">Rewards are not available.</div>';
    var t = VR.tierOf(rs.spent), nt = VR.nextTier(rs.spent), pct = nt ? Math.round((rs.spent - t.at) / (nt.at - t.at) * 100) : 100, r = VR.rules, a = acct();
    var hist = rs.orders.filter(function (o) { return o.ptsState === 'pending'; }).map(function (o) { return '<li><span>Order ' + o.no + '<br><span class="ka-mut">arrives ' + dm(o.creditOn) + ' (7 days after delivery)</span></span><b class="w">+' + fmt(o.pts) + ' pending</b></li>'; }).join('') +
      rs.hist.slice().reverse().map(function (h) { return '<li><span>' + esc(h.t) + '<br><span class="ka-mut">' + dmy(h.d) + '</span></span><b class="' + (h.p < 0 ? 'n' : 'p') + '">' + (h.p > 0 ? '+' : '') + fmt(h.p) + '</b></li>'; }).join('');
    var bdayDone = rs.birthday || a.profile.birthday;
    return bar('rewards') +
      '<div class="ka-card ka-rw"><span class="ka-tier">' + t.name.toUpperCase() + ' · ' + t.mult + 'x POINTS</span><div class="ka-big">' + COIN + fmt(rs.balance) + '</div><small>points · worth ' + inr(rs.balance * 100) + (rs.pending ? ' · ' + fmt(rs.pending) + ' on the way' : '') + '</small>' +
      '<div class="ka-progress"><i style="width:' + pct + '%"></i></div><small>' + (nt ? 'Spend ' + inr(nt.at - rs.spent) + ' more in 12 months to reach <b>' + nt.name + '</b> (' + nt.mult + 'x points)' : 'You\u2019re in our top tier') + '</small></div>' +
      '<div class="ka-sec" style="margin-top:12px"><h2>Earn more points</h2><div class="ka-ways">' +
        '<div class="ka-way"><b>2x</b><strong>Pay online</strong>' + r.perHundred * r.onlineMult + ' points per ₹100<a href="/collections/all">Shop now</a></div>' +
        '<div class="ka-way"><b>+50</b><strong>Write a review</strong>On a product you bought<a href="/products/' + (rs.orders[0] || {}).handle + '#reviews">Write review</a></div>' +
        '<div class="ka-way"><b>+200</b><strong>Refer a friend</strong>When they order<button type="button" data-kr-ref>Copy link</button></div>' +
        '<div class="ka-way"><b>+100</b><strong>Birthday</strong>' + (bdayDone ? 'Saved' : 'Add it to your profile') + (bdayDone ? '<button type="button" disabled>Done</button>' : '<a href="#profile">Add birthday</a>') + '</div></div></div>' +
      '<div class="ka-card" style="margin-top:12px"><h2 style="margin:0 0 6px;font-size:15px">How to use points</h2><ul class="ka-hist"><li><span>Value</span><b>1 point = ₹1</b></li><li><span>Use from</span><b>' + r.minRedeem + ' points</b></li><li><span>Use up to</span><b>' + r.maxPct + '% of an order</b></li><li><span>Where</span><b>Cart → Use points</b></li><li><span>Expiry</span><b>12 months</b></li></ul><button type="button" class="ka-btn is-ghost" style="margin-top:10px" data-kr-how>All rules</button></div>' +
      '<div class="ka-card" style="margin-top:12px"><h2 style="margin:0 0 6px;font-size:15px">Points history</h2><ul class="ka-hist">' + hist + '</ul></div>';
  }
  function vProfile() {
    var p = acct().profile;
    return bar('profile') + '<form class="ka-card" data-ka-profile novalidate>' +
      '<label class="ka-f"><span>Full name</span><input name="name" value="' + esc(p.name) + '" autocomplete="name" required></label>' +
      '<label class="ka-f"><span>Mobile number</span><input name="phone" value="' + esc(p.phone) + '" inputmode="tel" autocomplete="tel"></label>' +
      '<label class="ka-f"><span>Email</span><input name="email" type="email" value="' + esc(p.email) + '" autocomplete="email"></label>' +
      '<label class="ka-f"><span>Birthday <em class="ka-mut" style="font-style:normal">(+100 points every year)</em></span><input name="birthday" type="date" value="' + esc(p.birthday) + '"></label>' +
      '<h2 style="margin:6px 0 2px;font-size:15px">Updates</h2>' +
      '<label class="ka-sw"><span>Order updates on WhatsApp<small>Dispatch, delivery and pickup alerts</small></span><input type="checkbox" name="wa"' + (p.wa ? ' checked' : '') + '></label>' +
      '<label class="ka-sw"><span>Offers by email<small>Sales, new launches, recipes</small></span><input type="checkbox" name="offers"' + (p.offers ? ' checked' : '') + '></label>' +
      '<label class="ka-sw"><span>SMS alerts<small>Only for orders</small></span><input type="checkbox" name="sms"' + (p.sms ? ' checked' : '') + '></label>' +
      '<button type="submit" class="ka-btn" style="margin-top:12px">Save changes</button></form>' +
      '<div class="ka-card" style="margin-top:12px;padding:0"><button type="button" class="ka-row is-out" data-kr-out>' + I.out + '<span>Sign out</span></button></div>';
  }
  function vHelp() {
    return bar('help') + '<div class="ka-card ka-menu">' +
      '<a class="ka-row" href="https://wa.me/919999999999" target="_blank" rel="noopener">' + I.wa + '<span>WhatsApp us<small>Replies in about 10 minutes, 9am–9pm</small></span>' + I.chev.replace('<svg', '<svg class="ka-chev"') + '</a>' +
      '<a class="ka-row" href="tel:+912212345678">' + I.help + '<span>Call customer care<small>Mon–Sat, 10am–7pm</small></span>' + I.chev.replace('<svg', '<svg class="ka-chev"') + '</a>' +
      '<a class="ka-row" href="#returns">' + I.ret + '<span>Return or exchange an item</span>' + I.chev.replace('<svg', '<svg class="ka-chev"') + '</a>' +
      '<a class="ka-row" href="/pages/warranty">' + I.box + '<span>Warranty and spares<small>Gaskets, whistles, handles</small></span>' + I.chev.replace('<svg', '<svg class="ka-chev"') + '</a></div>' +
      '<p class="ka-mut" style="margin-top:10px">Phone number and WhatsApp link are placeholders in this preview.</p>';
  }

  /* ------------------------------------------------------------ bottom sheet */
  function sheet(h, body, foot, onMount) {
    var el = document.createElement('div'); el.className = 'ka-sheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', h);
    el.innerHTML = '<div class="ka-sheet-p"><div class="ka-sheet-h"><h3>' + h + '</h3><button type="button" data-x aria-label="Close">×</button></div><div class="ka-sheet-b">' + body + '</div>' + (foot ? '<div class="ka-sheet-f">' + foot + '</div>' : '') + '</div>';
    document.body.appendChild(el); document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('is-in'); }); });
    function close() { el.classList.remove('is-in'); document.documentElement.style.overflow = ''; setTimeout(function () { el.remove(); }, 280); }
    el.addEventListener('click', function (e) { if (e.target === el || e.target.closest('[data-x]')) close(); });
    el.close = close; if (onMount) onMount(el); return el;
  }
  var PIN = { '400076': ['Mumbai', 'Maharashtra'], '400063': ['Mumbai', 'Maharashtra'], '110001': ['New Delhi', 'Delhi'], '560001': ['Bengaluru', 'Karnataka'], '452001': ['Indore', 'Madhya Pradesh'], '248146': ['Dehradun', 'Uttarakhand'], '600001': ['Chennai', 'Tamil Nadu'], '700001': ['Kolkata', 'West Bengal'] };
  function addrSheet(id) {
    var a = acct(), cur = id === 'new' ? { id: 'a' + Date.now(), type: 'Home', name: a.profile.name, phone: a.profile.phone, line1: '', line2: '', landmark: '', pincode: '', city: '', state: '', def: !a.addresses.length } : a.addresses.filter(function (x) { return x.id === id; })[0];
    if (!cur) return;
    var seg = ['Home', 'Work', 'Other'].map(function (t) { return '<label><input type="radio" name="type" value="' + t + '"' + (cur.type === t ? ' checked' : '') + '><span>' + t + '</span></label>'; }).join('');
    var body = '<form data-ka-aform novalidate>' +
      '<label class="ka-f"><span>Pincode</span><input name="pincode" value="' + esc(cur.pincode) + '" inputmode="numeric" maxlength="6" autocomplete="postal-code" placeholder="6-digit pincode"></label>' +
      '<div class="ka-2"><label class="ka-f"><span>City</span><input name="city" value="' + esc(cur.city) + '" autocomplete="address-level2"></label><label class="ka-f"><span>State</span><input name="state" value="' + esc(cur.state) + '" autocomplete="address-level1"></label></div>' +
      '<label class="ka-f"><span>Flat, house no., building</span><input name="line1" value="' + esc(cur.line1) + '" autocomplete="address-line1"></label>' +
      '<label class="ka-f"><span>Area, street, locality</span><input name="line2" value="' + esc(cur.line2) + '" autocomplete="address-line2"></label>' +
      '<label class="ka-f"><span>Landmark (optional)</span><input name="landmark" value="' + esc(cur.landmark) + '"></label>' +
      '<div class="ka-2"><label class="ka-f"><span>Full name</span><input name="name" value="' + esc(cur.name) + '" autocomplete="name"></label><label class="ka-f"><span>Mobile</span><input name="phone" value="' + esc(cur.phone) + '" inputmode="tel" autocomplete="tel"></label></div>' +
      '<span class="ka-f" style="margin-bottom:6px"><span>Save as</span></span><div class="ka-seg">' + seg + '</div>' +
      '<label class="ka-sw" style="border:0"><span>Make this my default address</span><input type="checkbox" name="def"' + (cur.def ? ' checked' : '') + '></label></form>';
    sheet(id === 'new' ? 'Add a new address' : 'Edit address', body, '<button type="button" class="ka-btn" data-ka-asave>Save address</button>', function (el) {
      var f = el.querySelector('form');
      f.pincode.addEventListener('input', function () { var v = f.pincode.value.replace(/\D/g, '').slice(0, 6); f.pincode.value = v; if (v.length === 6) { var m = PIN[v] || (/^4/.test(v) ? ['Mumbai', 'Maharashtra'] : /^1/.test(v) ? ['New Delhi', 'Delhi'] : /^5/.test(v) ? ['Bengaluru', 'Karnataka'] : null); if (m) { if (!f.city.value) f.city.value = m[0]; if (!f.state.value) f.state.value = m[1]; } } });
      el.querySelector('[data-ka-asave]').addEventListener('click', function () {
        var miss = ['pincode', 'line1', 'line2', 'city', 'name', 'phone'].filter(function (k) { return !f[k].value.trim(); });
        if (f.pincode.value.length !== 6) miss.unshift('pincode');
        if (miss.length) { f[miss[0]].focus(); toast('Please fill in ' + f[miss[0]].closest('label').querySelector('span').textContent.toLowerCase()); return; }
        var n = { id: cur.id, type: (f.querySelector('input[name=type]:checked') || {}).value || 'Home', def: f.def.checked };
        ['pincode', 'city', 'state', 'line1', 'line2', 'landmark', 'name', 'phone'].forEach(function (k) { n[k] = f[k].value.trim(); });
        var acc = acct(); acc.addresses = acc.addresses.filter(function (x) { return x.id !== n.id; });
        if (n.def) acc.addresses.forEach(function (x) { x.def = false; });
        if (!acc.addresses.some(function (x) { return x.def; })) n.def = true;
        acc.addresses.unshift(n); acc.addresses.sort(function (x, y) { return (y.def ? 1 : 0) - (x.def ? 1 : 0); });
        save(acc); el.close(); toast('Address saved'); render();
      });
    });
  }
  function returnSheet(no) {
    var o = orders().filter(function (x) { return x.no === no; })[0]; if (!o) return;
    var p = P[o.handle] || PRODS[0], a = acct(), adr = a.addresses.filter(function (x) { return x.def; })[0] || a.addresses[0];
    var reasons = ['Damaged or dented on arrival', 'Wrong size / capacity', 'Not working on my cooktop', 'Lid / whistle / gasket issue', 'Different from what was shown', 'Changed my mind'];
    var body = '<div class="ka-ord-main" style="padding:0 0 12px"><img src="' + esc(img(p.images[0], 200)) + '" alt=""><div><b style="display:block;line-height:1.35">' + esc(p.title) + '</b><span class="ka-mut">' + o.no + ' · ' + inr(o.amount) + '</span></div></div>' +
      '<form data-ka-rform><span class="ka-f" style="margin-bottom:6px"><span>What would you like?</span></span><div class="ka-seg"><label><input type="radio" name="kind" value="return" checked><span>Return</span></label><label><input type="radio" name="kind" value="exchange"><span>Exchange</span></label></div>' +
      '<label class="ka-f"><span>Reason</span><select name="reason"><option value="">Choose a reason</option>' + reasons.map(function (r) { return '<option>' + r + '</option>'; }).join('') + '</select></label>' +
      '<label class="ka-f"><span>Tell us more (optional)</span><textarea name="note" placeholder="A photo helps if it arrived damaged – you can share it on WhatsApp after this"></textarea></label>' +
      '<div data-ka-refund><span class="ka-f" style="margin-bottom:6px"><span>Refund to</span></span>' +
        '<label class="ka-opt"><input type="radio" name="refund" value="points" checked><span><b>Vinod Rewards points · ' + fmt(Math.round(o.amount / 100 * 1.05)) + ' points</b><small>Instant, 5% extra (1 point = ₹1)</small></span></label>' +
        '<label class="ka-opt"><input type="radio" name="refund" value="source"><span><b>Original payment · ' + inr(o.amount) + '</b><small>' + (/cash/i.test(o.pay) ? 'To your bank account or UPI ID (COD order)' : 'Back to ' + esc(o.pay.replace(/ \(.*\)/, '')) + ' in 5–7 days') + '</small></span></label></div>' +
      '<span class="ka-f" style="margin:6px 0"><span>Pickup from</span></span><div class="ka-card" style="padding:10px 12px"><b>' + esc(adr.type) + '</b> · ' + esc(adr.line1) + ', ' + esc(adr.line2) + ', ' + esc(adr.city) + ' – ' + esc(adr.pincode) + '<br><a href="#addresses" data-x style="color:#B71C1C;font-weight:700;font-size:12.5px">Change address</a></div>' +
      '<p class="ka-mut" style="margin:10px 0 0">Keep the product with its lid, box and accessories. Pickup in 1–2 days.</p></form>';
    sheet('Return or exchange', body, '<button type="button" class="ka-btn" data-ka-rsave>Request pickup</button>', function (el) {
      var f = el.querySelector('form');
      f.addEventListener('change', function () { el.querySelector('[data-ka-refund]').style.display = f.kind.value === 'exchange' ? 'none' : ''; });
      el.querySelector('[data-ka-rsave]').addEventListener('click', function () {
        if (!f.reason.value) { f.reason.focus(); toast('Please choose a reason'); return; }
        var acc = acct(), id = 'RT' + String(Date.now()).slice(-6), r = { id: id, order: o.no, type: f.kind.value, reason: f.reason.value, refund: f.kind.value === 'exchange' ? '' : f.refund.value, pickup: addDays(today(), 1), date: today() };
        acc.returns.push(r); save(acc); render();
        el.querySelector('.ka-sheet-b').innerHTML = '<div class="ka-done"><i>✓</i><h3 style="margin:0 0 4px;font-size:17px">' + (r.type === 'exchange' ? 'Exchange' : 'Return') + ' requested</h3><p class="ka-mut" style="margin:0">Return ID <b>' + id + '</b>. Pickup on <b>' + dm(r.pickup) + '</b>' + (r.refund === 'points' ? '; points are added as soon as it is picked up.' : r.refund ? '; refund in 5–7 days after pickup.' : '; your new item ships after pickup.') + ' We\u2019ve sent the details on WhatsApp.</p></div>';
        el.querySelector('.ka-sheet-f').innerHTML = '<button type="button" class="ka-btn" data-x>Done</button>';
      });
    });
  }
  function trackSheet(no) {
    var o = orders().filter(function (x) { return x.no === no; })[0]; if (!o) return;
    var ev = [[o.date, 'Order placed', 'Paid by ' + o.pay], [o.date, 'Packed at Vinod warehouse, Mumbai', ''], [addDays(o.date, 1), 'Shipped with ' + o.carrier, 'AWB ' + o.awb], [addDays(o.date, 2), 'In transit', 'Reached hub near you']];
    var body = '<p style="margin:0 0 10px">Arriving by <b>' + dmy(o.eta) + '</b></p>' + steps(o) +
      '<ul class="ka-hist" style="margin-top:14px">' + ev.slice().reverse().map(function (e) { return '<li><span><b style="white-space:normal">' + e[1] + '</b>' + (e[2] ? '<br><span class="ka-mut">' + e[2] + '</span>' : '') + '</span><span class="ka-mut">' + dm(e[0]) + '</span></li>'; }).join('') + '</ul>';
    sheet('Track order ' + o.no, body, '<a class="ka-btn is-ghost" href="https://wa.me/919999999999?text=' + encodeURIComponent('Order ' + o.no) + '" target="_blank" rel="noopener">Get updates on WhatsApp</a>');
  }

  /* ------------------------------------------------------------ render + routing */
  function view() { var h = location.hash.replace('#', ''); return VIEWS.some(function (x) { return x[0] === h; }) ? h : ''; }
  function render() {
    if (!cust()) { location.replace('/account/login?return_url=/account'); return; }
    var v = view() || 'orders';   // a section is always selected; Orders by default
    var main = v === 'orders' ? vOrders() : v === 'returns' ? vReturns() : v === 'addresses' ? vAddresses() : v === 'rewards' ? vRewards() : v === 'profile' ? vProfile() : vHelp();
    root.innerHTML = '<div class="ka">' + head() + '<div class="ka-layout"><nav class="ka-side" aria-label="My account">' + rail(v) + '</nav><div class="ka-pane">' + main + '</div></div></div>';
    document.title = title(v) + ' – My account – Vinod Cookware';
  }
  window.addEventListener('hashchange', function () { [].forEach.call(document.querySelectorAll('.ka-sheet'), function (x) { x.close ? x.close() : x.remove(); }); render(); var l = root.querySelector('.ka-layout'); if (l && l.getBoundingClientRect().top < 0) window.scrollTo(0, l.getBoundingClientRect().top + scrollY - 8); });
  document.addEventListener('click', function (e) {
    var t = e.target, x;
    if (!root.contains(t) && !t.closest('.ka-sheet')) return;
    if (t.closest('[data-ka-home]')) { e.preventDefault(); history.pushState('', document.title, location.pathname); render(); window.scrollTo(0, 0); return; }
    if ((x = t.closest('[data-ka-of]'))) { ordFilter = x.dataset.kaOf; render(); return; }
    if ((x = t.closest('[data-ka-aedit]'))) { addrSheet(x.dataset.kaAedit); return; }
    if ((x = t.closest('[data-ka-adef]'))) { var a = acct(); a.addresses.forEach(function (y) { y.def = y.id === x.dataset.kaAdef; }); a.addresses.sort(function (p, q) { return (q.def ? 1 : 0) - (p.def ? 1 : 0); }); save(a); toast('Default address updated'); render(); return; }
    if ((x = t.closest('[data-ka-adel]'))) {
      var b = acct(), ad = b.addresses.filter(function (y) { return y.id === x.dataset.kaAdel; })[0]; if (!ad) return;
      var s = sheet('Delete address?', '<p style="margin:0">Delete your <b>' + esc(ad.type) + '</b> address (' + esc(ad.line1) + ')?</p>', '<div class="ka-2"><button type="button" class="ka-btn is-ghost" data-x>Keep</button><button type="button" class="ka-btn" data-ka-adel-ok>Delete</button></div>');
      s.querySelector('[data-ka-adel-ok]').addEventListener('click', function () { var c = acct(); c.addresses = c.addresses.filter(function (y) { return y.id !== ad.id; }); if (c.addresses.length && !c.addresses.some(function (y) { return y.def; })) c.addresses[0].def = true; save(c); s.close(); toast('Address deleted'); render(); });
      return;
    }
    if ((x = t.closest('[data-ka-return]'))) { returnSheet(x.dataset.kaReturn); return; }
    if ((x = t.closest('[data-ka-track]'))) { trackSheet(x.dataset.kaTrack); return; }
    if ((x = t.closest('[data-ka-invoice]'))) { toast('Invoice for ' + x.dataset.kaInvoice + ' sent to your email (preview)'); return; }
    if ((x = t.closest('[data-ka-again]'))) {
      var p = P[x.dataset.kaAgain], VM = window.KraftVariantModal; if (!p || !VM) return;
      if (p.variants.length > 1) VM.open(p.handle, x); else VM.add(p.variants[0].id, 1, x); return;
    }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!f.matches || !f.matches('[data-ka-profile]')) return;
    e.preventDefault();
    var a = acct(), was = a.profile.birthday;
    ['name', 'phone', 'email', 'birthday'].forEach(function (k) { a.profile[k] = f[k].value.trim(); });
    ['wa', 'offers', 'sms'].forEach(function (k) { a.profile[k] = f[k].checked; });
    if (!a.profile.name) { f.name.focus(); toast('Please add your name'); return; }
    save(a);
    var rs = read(RW_KEY, null);
    if (a.profile.birthday && !was && rs && !rs.hist.some(function (h) { return /birthday/i.test(h.t); })) {
      rs.birthday = a.profile.birthday; rs.hist.push({ d: today(), t: 'Birthday added to profile', p: 100 }); write(RW_KEY, rs); toast('Saved · +100 birthday points');
    } else toast('Profile saved');
    var c = read(CUST_KEY, {}); c.first_name = a.profile.name.split(' ')[0]; c.email = a.profile.email || c.email; write(CUST_KEY, c);
    render();
  }, true);
  // keep the left menu stuck just below the site header (which can hide/show on scroll) and above the footer nav
  function stick() {
    var h = document.querySelector('sticky-header, .section-header, .shopify-section-header-sticky'), bottom = 0;
    if (h) { var r = h.getBoundingClientRect(); bottom = Math.max(0, r.bottom); }
    var fn = document.querySelector('.kfn'), fb = fn && getComputedStyle(fn).display !== 'none' ? fn.getBoundingClientRect().height : 0;
    document.documentElement.style.setProperty('--ka-top', Math.round(bottom + 8) + 'px');
    document.documentElement.style.setProperty('--ka-bot', Math.round(fb + 12) + 'px');
  }
  window.addEventListener('scroll', stick, { passive: true }); window.addEventListener('resize', stick); setInterval(stick, 500);
  window.VinodAccount = { render: render };
  render(); stick();
})();
