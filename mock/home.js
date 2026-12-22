/* Vinod — proposed home page layout (mockup).
 * Keeps Vinod's hero slideshow, trust marquee, new arrivals and Instagram feed, and adds the Kraft CRO sections
 * that Vinod is missing: category grid by product type · bestsellers with tabs · shop by need · why triply
 * · shop by range (Starting from ₹X) · sets with savings · compact reviews · gifting by occasion / budget
 * · FAQ · WhatsApp / email sign-up · reassurance strip just above the footer.
 * Add ?home=current to the URL to see the current home page for comparison. */
(function () {
  'use strict';
  if (!/^\/?$/.test(location.pathname)) return;
  var CURRENT = /[?&]home=current/.test(location.search);
  var M = window.KraftMock, VM = window.KraftVariantModal, KC = window.KraftCart, SG = window.KraftSizeGuide;
  var BROWN = '183,28,28', GOLD = '211,47,47', CREAM = '253,245,243', INK = '26,26,26';

  /* ------------------------------------------------------------ compare toggle (both layouts) */
  var tg = document.createElement('a');
  tg.className = 'kh-toggle'; tg.href = CURRENT ? '/' : '/?home=current';
  tg.innerHTML = CURRENT ? '<b>Current home page</b><span>See proposed layout →</span>' : '<b>Proposed home page</b><span>See current layout →</span>';
  var tcss = document.createElement('style');
  tcss.textContent = '.kh-toggle{position:fixed;left:16px;bottom:16px;z-index:1150;display:flex;flex-direction:column;gap:1px;padding:8px 14px;border-radius:12px;background:rgb(' + INK + ');color:#fff!important;text-decoration:none!important;font:500 12px/1.3 var(--font-body-family,Lato),sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.22)}' +
    '.kh-toggle b{font-weight:700;font-size:12.5px;color:rgb(' + GOLD + ')}.kh-toggle span{opacity:.9}' +
    '@media (max-width:767px){.kh-toggle{left:10px;bottom:calc(var(--kfn-h,0px) + 10px);padding:6px 11px;font-size:11px}.kh-toggle b{font-size:11.5px}}';
  document.head.appendChild(tcss);
  document.body.appendChild(tg);
  if (CURRENT || !M) return;

  /* ------------------------------------------------------------ data helpers */
  var P = {}; M.products.forEach(function (p) { P[p.handle] = p; });
  var ALL = M.products.filter(function (p) { return p.product_type !== 'Spare Parts' && !/test/i.test(p.handle) && p.images && p.images.length; });
  var BEST = (window.__KRAFT_BEST || []).filter(function (h) { return P[h]; });
  function rank(p) { var i = BEST.indexOf(p.handle); return i < 0 ? 999 + ALL.indexOf(p) : i; }
  function cents(x) { return Math.round(parseFloat(x || 0) * 100); }
  function money(c) { return '₹' + Math.round(c / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(src, w) { if (!src) return ''; src = String(src).replace(/^https?:/, 'https:').replace(/^\/\//, 'https://'); return src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }
  function multi(p) { return p.variants.length > 1 && !/default title/i.test(p.variants[0].title); }
  function avail(p) { return p.variants.filter(function (v) { return v.available; }); }
  function first(p) { return avail(p)[0] || p.variants[0]; }
  function off(v) { var n = cents(v.price), w = cents(v.compare_at_price); return w > n ? Math.round((w - n) / w * 100) : 0; }
  function minPrice(p) { return Math.min.apply(null, avail(p).concat(avail(p).length ? [] : p.variants).map(function (v) { return cents(v.price); })); }
  function words(p) { return (p.title + ' ' + p.product_type + ' ' + (p.tags || []).join(' ')).toLowerCase(); }
  function kind(p) {
    var t = p.product_type || '';
    if (t === 'Pressure Cookers') return 'cookers';
    if (t === 'Kadai' || t === 'Multi Kadai') return 'kadai';
    if (t === 'Tawa' || t === 'Appam & Paniyarakkal') return 'tawa';
    if (t === 'Cookware Sets') return 'sets';
    if (/Frypan|Saucepan|Saucepot|Tope|Handi|Tadka|Saute|Grill|Biryani|Tasla|Pasta|Lagan|Langdi/.test(t)) return 'pans';
    return 'other';
  }
  function sellable(p) { return p.product_type !== 'Spare Parts' && !/test/i.test(p.handle) && p.images.length; }
  function pick(list) { return list.map(function (h) { return P[h]; }).filter(Boolean); }
  var MAXOFF = 0; ALL.forEach(function (p) { p.variants.forEach(function (v) { MAXOFF = Math.max(MAXOFF, off(v)); }); });

  /* ------------------------------------------------------------ icons */
  var I = {
    l: '<svg viewBox="0 0 12 12" fill="none"><path d="M7.5 2.5L4 6l3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    r: '<svg viewBox="0 0 12 12" fill="none"><path d="M4.5 2.5L8 6l-3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3l7 3v5c0 5-3.2 8.3-7 10-3.8-1.7-7-5-7-10V6z"/><path d="M9 12l2 2 4-4" stroke-linecap="round"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5.5 6-5.5s5.4 2.1 6 5.5"/><path d="M16 4.8a3 3 0 0 1 0 6M18 14.8c1.7.6 2.8 2.4 3 5.2"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M2 6h12v10H2zM14 9h4l3 3.5V16h-7z"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5L12 12l9-4.5M12 12v9"/></svg>',
    ret: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h11a5 5 0 0 1 0 10H8"/><path d="M8 5L4 9l4 4"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" stroke-linecap="round"/></svg>',
    award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5L7 21l5-2.5 5 2.5-1.5-7.5"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.5h14V12M12 8v12.5"/><path d="M12 8c-1.5-3.5-5.5-3.5-5.5-1S10 8 12 8zm0 0c1.5-3.5 5.5-3.5 5.5-1S14 8 12 8z"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19l8-8"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg>',
    check: '<svg viewBox="0 0 16 16" fill="none"><path d="M3 8.5l3 3 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cross: '<svg viewBox="0 0 16 16" fill="none"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    tilde: '<svg viewBox="0 0 16 16" fill="none"><path d="M3 9c1.5-2 3-2 5 0s3.5 2 5 0" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    plus: '<svg viewBox="0 0 16 16" fill="none"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z"/></svg>'
  };

  /* ------------------------------------------------------------ styles */
  var css = [
    'main#MainContent>.shopify-section.kh-hide{display:none!important}',
    '.kh{font-family:var(--font-body-family,Lato),sans-serif;color:rgb(' + INK + ')}',
    '.kh *{box-sizing:border-box}',
    '.kh-in{max-width:1320px;margin:0 auto;padding:0 40px}',
    '.kh-sec{padding:52px 0}',
    '.kh-sec--cream{background:rgb(' + CREAM + ')}',
    '.kh-h{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:22px}',
    '.kh-h h2{margin:0;font-family:var(--font-heading-family,Lato),sans-serif;font-weight:400;font-size:36px;line-height:1.08;color:rgb(' + BROWN + ');text-transform:uppercase;letter-spacing:.01em}',
    '.kh-h p{margin:6px 0 0;font-size:14.5px;color:#6b5f58;max-width:640px}',
    '.kh-h .kh-eyebrow{display:block;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgb(' + GOLD + ');margin-bottom:6px}',
    '.kh-link{font-size:14px;font-weight:600;color:rgb(' + BROWN + ')!important;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}',
    '.kh-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 26px;border-radius:999px;font:inherit;font-size:15px;font-weight:700;text-decoration:none!important;cursor:pointer;border:1.5px solid transparent;transition:background .2s,color .2s,border-color .2s;white-space:nowrap}',
    '.kh-btn--pri{background:rgb(' + BROWN + ');color:#fff!important}',
    '.kh-btn--pri:hover{background:rgb(118,78,65)}',
    '.kh-btn--sec{background:#fff;color:rgb(' + BROWN + ')!important;border-color:rgb(' + BROWN + ')}',
    '.kh-btn--sec:hover{background:rgb(' + CREAM + ')}',
    '.kh-btn--gold{background:rgb(' + GOLD + ');color:#fff!important}',
    '.kh-btn--gold:hover{background:rgb(190,140,66)}',
    '.kh-nav{display:flex;gap:8px}',
    '.kh-nav button{width:40px;height:40px;border-radius:50%;border:1px solid rgba(' + BROWN + ',.35);background:#fff;color:rgb(' + BROWN + ');cursor:pointer;display:flex;align-items:center;justify-content:center}',
    '.kh-nav button:disabled{opacity:.35;cursor:default}',
    '.kh-nav svg{width:13px;height:13px}',
    '.kh-track{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:2px 2px 8px}',
    '.kh-track::-webkit-scrollbar{display:none}',
    /* 1 hero */
    '.kh-hero{background:transparent}',
    '.kh-hero-img{display:block;line-height:0;border-radius:18px;overflow:hidden}',
    '.kh-hero-img img{width:100%;height:auto;display:block}',
    '.kh-hero-band{border-bottom:1px solid #f0e6d6;padding-bottom:6px}',
    '.kh-hero-row{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:22px 0 16px}',
    '.kh-hero-copy h1{margin:0;font-family:var(--font-heading-family,Lato),sans-serif;font-weight:400;font-size:38px;line-height:1.05;color:rgb(' + BROWN + ')}',
    '.kh-hero-copy p{margin:6px 0 0;font-size:15px;color:#5d514b}',
    '.kh-hero-copy p b{color:#1d8a3a}',
    '.kh-hero-ctas{display:flex;gap:12px;flex:0 0 auto}',
    '.kh-hero-media{position:relative;border-radius:18px;overflow:hidden}',
    '.kh-hero-img{border-radius:0!important}',
    '.kh-slider{position:relative}',
    '.kh-slides{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;scroll-behavior:smooth}',
    '.kh-slides::-webkit-scrollbar{display:none}',
    '.kh-slide{flex:0 0 100%;scroll-snap-align:start;display:block;line-height:0;aspect-ratio:1920/900;overflow:hidden;text-decoration:none!important}',
    '.kh-slide img{width:100%;height:100%;object-fit:cover;display:block}',
    '.kh-slide--html{display:grid;grid-template-columns:1fr 1.15fr;background:linear-gradient(120deg,#fbf3e4,#f3e3c7);line-height:1.3;color:rgb(' + INK + ')!important}',
    '.kh-slide-copy{display:flex;flex-direction:column;justify-content:center;gap:12px;padding:0 24px 60px 90px}',
    '.kh-slide-copy em{font-style:normal;font-size:13px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:rgb(' + GOLD + ')}',
    '.kh-slide-copy b{font-family:var(--font-heading-family,Lato),sans-serif;font-weight:400;font-size:58px;line-height:1;color:rgb(' + BROWN + ')}',
    '.kh-slide-copy span{font-size:16px;color:#5d514b;max-width:420px}',
    '.kh-slide-copy u{align-self:flex-start;margin-top:8px;text-decoration:none;background:rgb(' + BROWN + ');color:#fff;border-radius:999px;padding:12px 24px;font-size:15px;font-weight:700}',
    '.kh-slide-pic{position:relative}',
    '.kh-slide-pic img{position:absolute;inset:0}',
    '.kh-sl-arr{position:absolute;top:calc(50% - 22px);transform:translateY(-50%);width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.88);color:rgb(' + INK + ');display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.15);opacity:0;transition:opacity .2s}',
    '.kh-sl-arr svg{width:14px;height:14px}',
    '.kh-sl-arr.l{left:16px}.kh-sl-arr.r{right:16px}',
    '.kh-hero-media:hover .kh-sl-arr{opacity:1}',
    '.kh-sl-dots{position:absolute;left:50%;transform:translateX(-50%);bottom:52px;display:flex;justify-content:center;gap:7px;padding:6px 9px;border-radius:999px;background:rgba(30,20,12,.35)}',
    '.kh-sl-dots button{width:8px;height:8px;padding:0;border:0;border-radius:999px;background:rgba(255,255,255,.6);box-shadow:0 0 0 1px rgba(0,0,0,.12);cursor:pointer;transition:width .25s,background .25s}',
    '.kh-sl-dots button[aria-current="true"]{width:24px;background:#fff}',
    '.kh-trust-strip{position:absolute;left:0;right:0;bottom:0;overflow:hidden;background:rgba(36,26,20,.72);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}',
    '.kh-trust{display:flex;width:max-content;margin:0;padding:10px 0;list-style:none;font-size:13.5px;font-weight:500;color:#fff;animation:khMarq2 26s linear infinite}',
    '.kh-trust li{display:flex;align-items:center;gap:8px;padding:0 26px;white-space:nowrap;position:relative}',
    '.kh-trust li:after{content:"";position:absolute;right:0;top:50%;width:4px;height:4px;margin-top:-2px;border-radius:50%;background:rgb(' + GOLD + ')}',
    '.kh-trust svg{width:18px;height:18px;color:rgb(' + GOLD + ')}',
    '.kh-hero-media:hover .kh-trust{animation-play-state:paused}',
    '@keyframes khMarq2{from{transform:translateX(0)}to{transform:translateX(-50%)}}',
    /* 2 categories */
    '.kh-cats{padding:34px 0 26px}',
    '.kh-cats .kh-track{gap:10px;justify-content:space-between}',
    '.kh-cat{flex:1 0 86px;scroll-snap-align:start;display:flex;flex-direction:column;align-items:center;gap:9px;text-decoration:none!important;color:rgb(' + INK + ')!important;text-align:center}',
    '.kh-cat i{display:block;width:92px;height:92px;border-radius:50%;background:rgb(' + CREAM + ');border:1px solid #efd9d4;overflow:hidden;transition:transform .2s,box-shadow .2s}',
    '.kh-cat i img{width:100%;height:100%;object-fit:cover;mix-blend-mode:multiply}',
    '.kh-cat:hover i{transform:translateY(-3px);box-shadow:0 8px 18px rgba(80,20,20,.12)}',
    '.kh-cat span{font-size:13px;font-weight:600;line-height:1.25}',
    '.kh-cat small{margin-top:-5px;font-size:12px;font-weight:500;color:#6b5f58;white-space:nowrap}',
    /* 3 continue */
    '#kh-continue .krv{border:0;padding:0;background:none}',
    '#kh-continue .krv-in{padding:0}',
    '.kh-cartnudge{display:flex;align-items:center;gap:18px;margin-bottom:20px;padding:16px 18px;border:1px solid #efd9d4;border-radius:16px;background:rgb(' + CREAM + ')}',
    '.kh-cartnudge-imgs{display:flex;flex:0 0 auto}',
    '.kh-cartnudge-imgs img{width:52px;height:52px;border-radius:10px;object-fit:cover;border:2px solid #fff;background:#fff;margin-left:-14px;box-shadow:0 2px 6px rgba(0,0,0,.08)}',
    '.kh-cartnudge-imgs img:first-child{margin-left:0}',
    '.kh-cartnudge-t{flex:1;min-width:0}',
    '.kh-cartnudge-t>b{display:block;font-size:15px}',
    '.kh-cartnudge-t .kc-ladder,.kh-cartnudge-t [class*="ladder"]{margin-top:8px}',
    /* 4 offers */
    '.kh-offers-grid{display:grid;grid-template-columns:1.35fr 1fr;gap:24px;align-items:stretch}',
    '.kh-coupons{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}',
    '.kh-cp{position:relative;display:flex;flex-direction:column;gap:4px;padding:16px 16px 14px;border:1.5px dashed rgb(' + GOLD + ');border-radius:14px;background:#fff}',
    '.kh-cp-code{align-self:flex-start;font-size:12.5px;font-weight:800;letter-spacing:.08em;color:rgb(' + BROWN + ');background:rgb(' + CREAM + ');border-radius:6px;padding:3px 8px}',
    '.kh-cp-t{font-size:15.5px;font-weight:700;line-height:1.3;margin-top:4px}',
    '.kh-cp-d{font-size:12.5px;color:#6b5f58;line-height:1.4;flex:1}',
    '.kh-cp-b{display:flex;gap:8px;margin-top:8px}',
    '.kh-cp-b button{height:34px;padding:0 14px;border-radius:999px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}',
    '.kh-cp-apply{border:1.5px solid rgb(' + BROWN + ');background:rgb(' + BROWN + ');color:#fff}',
    '.kh-cp-copy{border:1.5px solid rgba(' + BROWN + ',.4);background:#fff;color:rgb(' + BROWN + ')}',
    '.kh-cp.is-on{border-style:solid;border-color:#1d8a3a;background:#f3fbf5}',
    '.kh-cp.is-on .kh-cp-apply{background:#1d8a3a;border-color:#1d8a3a}',
    '.kh-gifts{display:flex;flex-direction:column;gap:12px;padding:18px;border-radius:16px;background:#fff;border:1px solid #efd9d4}',
    '.kh-gifts h3{margin:0;font-size:17px;font-weight:700}',
    '.kh-gifts>p{margin:0;font-size:13px;color:#6b5f58}',
    '.kh-tier{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:rgb(' + CREAM + ')}',
    '.kh-tier img,.kh-tier .kh-tier-ic{width:52px;height:52px;border-radius:10px;object-fit:cover;background:#fff;flex:0 0 52px;display:flex;align-items:center;justify-content:center;color:rgb(' + GOLD + ')}',
    '.kh-tier .kh-tier-ic svg{width:26px;height:26px}',
    '.kh-tier div{flex:1;font-size:13.5px;line-height:1.35}',
    '.kh-tier div b{display:block;font-size:14.5px}',
    '.kh-tier em{font-style:normal;font-size:12px;font-weight:700;color:rgb(' + BROWN + ');white-space:nowrap}',
    '.kh-tier.is-done em{color:#1d8a3a}',
    /* product cards */
    '.kh-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}',
    '.kh-bpage{display:contents}.kh-bdots{display:none}',
    '.kh-pc{display:flex;flex-direction:column;border:1px solid #efe6d8;border-radius:14px;overflow:hidden;background:#fff;transition:box-shadow .2s;min-width:0}',
    '.kh-pc:hover{box-shadow:0 8px 22px rgba(80,20,20,.09)}',
    '.kh-pc-img{position:relative;display:block;aspect-ratio:1/1;background:#faf7f2}',
    '.kh-pc-img img{width:100%;height:100%;object-fit:cover}',
    '.kh-pc-badge{position:absolute;top:10px;left:10px;font-size:11px;font-weight:700;border-radius:999px;padding:3px 9px;background:rgb(' + INK + ');color:#fff;letter-spacing:.02em}',
    '.kh-pc-img.has-var:after{content:"";position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(180deg,rgba(20,12,6,0) 0,rgba(20,12,6,.72) 100%);pointer-events:none}',
    '.kh-pc-var{position:absolute;left:10px;bottom:9px;z-index:1;font-size:12.5px;font-weight:700;color:#fff;letter-spacing:.02em;text-shadow:0 1px 2px rgba(0,0,0,.35)}',
    '.kh-pc-img.has-var .kh-pc-rate{bottom:34px;z-index:1}',
    '.kh-pc-off{position:absolute;top:10px;right:10px;font-size:11.5px;font-weight:700;border-radius:999px;padding:4px 9px;background:#1d8a3a;color:#fff;letter-spacing:.02em}',
    '.kh-pc-rate{position:absolute;left:10px;bottom:10px;display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:999px;background:rgba(255,255,255,.94);box-shadow:0 2px 8px rgba(0,0,0,.12);font-size:12.5px;font-weight:600}',
    '.kh-pc-rate b{color:#f2a900}.kh-pc-rate i{font-style:normal;font-weight:500;color:#6b6460}',
    '.kh-pc-b{flex:1;display:flex;flex-direction:column;gap:6px;padding:12px 14px 14px}',
    '.kh-pc-t{font-size:14px;line-height:1.38;color:#222!important;text-decoration:none!important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.76em}',
    '.kh-pc-t:hover{color:rgb(' + BROWN + ')!important}',
    '.kh-pc-meta{font-size:12px;color:#7a6f68}',
    '.kh-px{display:flex;align-items:baseline;gap:7px;flex-wrap:wrap;font-size:13px}',
    '.kh-px b{font-size:16px;font-weight:700}',
    '.kh-px s{color:#8b8580;font-size:12.5px}',
    '.kh-px em{font-style:normal;font-size:12.5px;font-weight:700;color:#1d8a3a}',
    '.kh-px small{font-size:12px;color:#6b5f58}',
    '.kh-add{margin-top:auto;height:40px;border-radius:999px;border:1.5px solid rgb(' + GOLD + ');background:#fff;color:rgb(' + INK + ');font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;transition:background .2s,color .2s}',
    '.kh-add:hover{background:rgb(' + GOLD + ');color:#fff}',
    '.kh-add:disabled{border-color:#ddd;color:#999;background:#f7f7f7;cursor:default}',
    /* 5 tabs */
    '.kh-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 20px}',
    '.kh-tab{height:40px;padding:0 18px;border-radius:999px;border:1.5px solid rgba(' + BROWN + ',.3);background:#fff;color:rgb(' + INK + ');font:inherit;font-size:14px;font-weight:600;cursor:pointer}',
    '.kh-tab[aria-selected="true"]{background:rgb(' + BROWN + ');border-color:rgb(' + BROWN + ');color:#fff}',
    '.kh-more{display:flex;justify-content:center;margin-top:24px}',
    /* 6 help me choose */
    '.kh-choose{display:grid;grid-template-columns:300px 1fr;gap:32px;align-items:start}',
    '.kh-q{position:sticky;top:120px;padding:22px;border-radius:16px;background:#fff;border:1px solid #efd9d4}',
    '.kh-q h3{margin:0 0 4px;font-size:19px;font-weight:700;line-height:1.3}',
    '.kh-q p{margin:0 0 14px;font-size:13px;color:#6b5f58}',
    '.kh-q-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '.kh-q-opt{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 8px;border-radius:12px;border:1.5px solid rgba(' + BROWN + ',.25);background:#fff;font:inherit;cursor:pointer;color:rgb(' + INK + ')}',
    '.kh-q-opt b{font-size:18px}',
    '.kh-q-opt span{font-size:12px;color:#6b5f58}',
    '.kh-q-opt[aria-pressed="true"]{border-color:rgb(' + BROWN + ');background:rgb(' + CREAM + ');box-shadow:inset 0 0 0 1px rgb(' + BROWN + ')}',
    '.kh-q small{display:block;margin-top:14px;font-size:11.5px;color:#8b7f78;line-height:1.45}',
    '.kh-rec{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}',
    '.kh-rec .kh-pc-meta{display:flex;flex-direction:column;gap:2px}',
    '.kh-rec .kh-pc-meta b{font-size:12.5px;color:rgb(' + INK + ');font-weight:700}',
    '.kh-rec .kh-pc-meta span{display:inline-flex;align-items:center;gap:5px;color:#1d6a35;font-weight:600}',
    '.kh-rec-kind{position:absolute;top:10px;left:10px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;border-radius:999px;padding:3px 9px;background:rgb(' + GOLD + ');color:#fff}',
    '.kh-rec-foot{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:18px;padding:14px 18px;border-radius:14px;background:#fff;border:1px solid #efd9d4}',
    '.kh-rec-foot div{font-size:14px}.kh-rec-foot div b{font-size:17px}',
    '.kh-sg{display:inline-flex;align-items:center;gap:5px;border:0;background:none;padding:0;font:inherit;font-size:12px;font-weight:600;color:rgb(' + BROWN + ');text-decoration:underline;text-underline-offset:2px;cursor:pointer;align-self:flex-start}',
    /* 7 needs */
    '.kh-needs{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}',
    '.kh-need{display:flex;flex-direction:column;border-radius:16px;overflow:hidden;background:#fff;border:1px solid #efe6d8;text-decoration:none!important;color:rgb(' + INK + ')!important;transition:box-shadow .2s}',
    '.kh-need:hover{box-shadow:0 8px 22px rgba(80,20,20,.1)}',
    '.kh-need i{display:block;aspect-ratio:4/3;overflow:hidden;background:rgb(' + CREAM + ')}',
    '.kh-need img{width:100%;height:100%;object-fit:cover;transition:transform .4s}',
    '.kh-need:hover img{transform:scale(1.04)}',
    '.kh-need div{padding:14px 16px 16px;display:flex;flex-direction:column;gap:5px;flex:1}',
    '.kh-need b{display:block;font-family:var(--font-heading-family,Lato),sans-serif;font-weight:400;font-size:26px;line-height:1.05;color:rgb(' + BROWN + ')}',
    '.kh-need span{display:block;font-size:13px;color:#6b5f58;line-height:1.4;flex:1}',
    '.kh-need u{display:inline-block;margin-top:6px;font-size:13px;font-weight:700;text-decoration:none;align-self:flex-start;border-bottom:1.5px solid rgb(' + GOLD + ')}',
    /* 8 why triply */
    '.kh-why{display:grid;grid-template-columns:1fr 1.5fr;gap:34px;align-items:center}',
    '.kh-why-img{border-radius:18px;overflow:hidden;background:#fff;aspect-ratio:1/1}',
    '.kh-why-img img{width:100%;height:100%;object-fit:cover}',
    '.kh-tbl{width:100%;border-collapse:separate;border-spacing:0;font-size:13.5px;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #efe2cc}',
    '.kh-tbl th,.kh-tbl td{padding:11px 12px;text-align:left;border-bottom:1px solid #f3eadb;vertical-align:middle}',
    '.kh-tbl tr:last-child td{border-bottom:0}',
    '.kh-tbl thead th{font-size:12.5px;font-weight:700;color:#6b5f58;background:#fcf8f1}',
    '.kh-tbl thead th.kh-us{background:rgb(' + BROWN + ');color:#fff}',
    '.kh-tbl td.kh-us{background:#fbf5ea;font-weight:600}',
    '.kh-tbl td:first-child{font-weight:600;color:rgb(' + INK + ');width:28%}',
    '.kh-tbl .y,.kh-tbl .n,.kh-tbl .m{display:inline-flex;align-items:center;gap:6px}',
    '.kh-tbl .y svg,.kh-tbl .n svg,.kh-tbl .m svg{width:16px;height:16px;flex:0 0 16px;border-radius:50%;padding:2px}',
    '.kh-tbl .y svg{background:#e3f4e8;color:#1d8a3a}.kh-tbl .n svg{background:#fbe6e4;color:#c0392b}.kh-tbl .m svg{background:#fdf1dc;color:#b7791f}',
    '.kh-why-cta{display:flex;gap:12px;flex-wrap:wrap;margin-top:18px}',
    /* 9 ranges */
    '.kh-ranges{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}',
    '.kh-ranges--6{grid-template-columns:repeat(3,1fr)}',
    '.kh-range{display:flex;flex-direction:column;border-radius:16px;overflow:hidden;background:#fff;border:1px solid #efe6d8;text-decoration:none!important;color:rgb(' + INK + ')!important;transition:box-shadow .2s}',
    '.kh-range:hover{box-shadow:0 8px 22px rgba(80,20,20,.1)}',
    '.kh-range i{display:block;aspect-ratio:4/3;background:#faf7f2;overflow:hidden}',
    '.kh-range i img{width:100%;height:100%;object-fit:cover}',
    '.kh-range div{padding:14px 16px 16px;display:flex;flex-direction:column;gap:4px}',
    '.kh-range b{font-size:16px}',
    '.kh-range span{font-size:13px;color:#6b5f58;line-height:1.4}',
    '.kh-range small{margin-top:6px;font-size:13px;font-weight:700;color:rgb(' + BROWN + ')}',
    /* 10 sets */
    '.kh-sets .kh-pc{flex:0 0 280px;scroll-snap-align:start}',
    '.kh-save{display:inline-flex;align-self:flex-start;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#1d6a35;background:#e9f6ed;border-radius:6px;padding:3px 8px}',
    '.kh-save svg{width:13px;height:13px}',
    /* 11 proof */
    '.kh-proof-stats{display:flex;flex-wrap:wrap;gap:12px 34px;margin:-6px 0 6px}',
    '.kh-proof-stats div{display:flex;align-items:center;gap:10px;font-size:13.5px;color:#5d514b}',
    '.kh-proof-stats b{display:block;font-size:20px;color:rgb(' + INK + ');line-height:1.1}',
    '.kh-proof-stats svg{width:30px;height:30px;color:rgb(' + GOLD + ')}',
    '#kh-proof .m-testimonials-slider,#kh-proof [id*="testimonials_slider"]{margin-top:0}',
    '.kh-rv{flex:0 0 360px;scroll-snap-align:start;display:flex;flex-direction:column;border-radius:16px;overflow:hidden;background:#fff;border:1px solid #efe6d8}',
    '.kh-rv-img{position:relative;aspect-ratio:16/10;background:#f3eee6;overflow:hidden}',
    '.kh-rv-img img{width:100%;height:100%;object-fit:cover}',
    '.kh-rv-img:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(20,12,6,.78) 100%)}',
    '.kh-rv-who{position:absolute;left:12px;right:12px;bottom:10px;z-index:1;display:flex;align-items:center;gap:9px;color:#fff}',
    '.kh-rv-av{width:34px;height:34px;flex:0 0 34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#fff;border:2px solid rgba(255,255,255,.85)}',
    '.kh-rv-who b{display:flex;align-items:center;gap:6px;font-size:14px;line-height:1.2}',
    '.kh-rv-who b svg{width:14px;height:14px;color:#7ee29a}',
    '.kh-rv-who small{display:block;font-size:11.5px;opacity:.9;line-height:1.3}',
    '.kh-rv-st{color:#f5b301;letter-spacing:1px;font-size:12px}',
    '.kh-rv-b{padding:12px 14px 12px;flex:1;display:flex;flex-direction:column;gap:6px}',
    '.kh-rv-t{margin:0;font-size:13.5px;line-height:1.55;color:#4d433d;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}',
    '.kh-rv-t.is-full{-webkit-line-clamp:unset;display:block}',
    '.kh-rv-more{align-self:flex-start;border:0;background:none;padding:0;font:inherit;font-size:12.5px;font-weight:700;color:rgb(' + BROWN + ');text-decoration:underline;cursor:pointer}',
    '.kh-rv-p{display:flex;align-items:center;gap:10px;padding:10px 14px;border-top:1px solid #f1e8da;background:#fcf9f4}',
    '.kh-rv-p img{width:42px;height:42px;border-radius:8px;object-fit:cover;flex:0 0 42px}',
    '.kh-rv-p a{flex:1;min-width:0;font-size:12.5px;line-height:1.3;color:rgb(' + INK + ')!important;text-decoration:none!important}',
    '.kh-rv-p a span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}',
    '.kh-rv-p a em{font-style:normal;font-weight:700;color:rgb(' + BROWN + ')}.kh-rv-p a s{color:#8b8580;margin-left:5px;font-size:11.5px}',
    '.kh-rv-p button{flex:0 0 auto;height:34px;padding:0 14px;border-radius:999px;border:1.5px solid rgb(' + GOLD + ');background:#fff;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;color:rgb(' + INK + ')}',
    '.kh-rv-p button:hover{background:rgb(' + GOLD + ');color:#fff}',
    '@media (max-width:767px){.kh-rv{flex-basis:82vw}}',
    '#kh-testi-slot .m-section__header,#kh-testi-slot .m-testimonials-slider__header{display:none!important}',
    '#kh-testi-slot .m-section{padding-top:18px!important}',
    '#kh-ugc-slot .kug{padding:0}',
    '#kh-ugc-slot .kug-in{padding:0}',
    '#kh-ugc-slot .kug-h h2{font-size:28px}',
    /* 12 gifting */
    '.kh-occ{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}',
    '.kh-occ a{position:relative;display:block;border-radius:14px;overflow:hidden;aspect-ratio:1/1;background:#fff;text-decoration:none!important;color:#fff!important}',
    '.kh-occ img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
    '.kh-occ a:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(30,20,12,.75))}',
    '.kh-occ span{position:absolute;left:14px;bottom:12px;right:14px;z-index:1;font-size:16px;font-weight:700;line-height:1.25}',
    '.kh-occ span small{display:block;font-size:12px;font-weight:500;opacity:.9}',
    '.kh-budget{margin-top:28px}',
    '.kh-budget-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}',
    '.kh-budget-h b{font-size:15px;margin-right:4px}',
    '.kh-budget .kh-pc{flex:0 0 230px;scroll-snap-align:start}',
    '.kh-bud-chips{display:flex;gap:8px}',
    '.kh-corp{display:grid;grid-template-columns:1fr 1.4fr;gap:28px;margin-top:34px;padding:26px;border-radius:18px;background:rgb(' + INK + ');color:#fff}',
    '.kh-corp h3{margin:0!important;font-family:var(--font-heading-family,Lato),sans-serif;font-weight:400;font-size:30px;line-height:1.1;color:rgb(' + GOLD + ')}',
    '.kh-corp p{margin:8px 0 0;font-size:14px;opacity:.88;line-height:1.5}',
    '.kh-corp ul{margin:14px 0 0;padding:0;list-style:none;font-size:13.5px;display:flex;flex-direction:column;gap:7px}',
    '.kh-corp li{display:flex;gap:8px;align-items:center}.kh-corp li svg{width:16px;height:16px;color:rgb(' + GOLD + ')}',
    '.kh-form{display:grid;grid-template-columns:1fr 1fr;gap:12px}',
    '.kh-form label{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:600;opacity:.95}',
    '.kh-form label.full{grid-column:1/-1}',
    '.kh-form input,.kh-form select,.kh-form textarea{height:44px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;padding:0 12px;font:inherit;font-size:14px}',
    '.kh-form textarea{height:70px;padding:10px 12px;resize:vertical}',
    '.kh-form select option{color:#222}',
    '.kh-form input::placeholder,.kh-form textarea::placeholder{color:rgba(255,255,255,.5)}',
    '.kh-form input.is-bad{border-color:#ff8a7a}',
    '.kh-form .kh-btn{grid-column:1/-1;justify-self:start}',
    '.kh-form-ok{grid-column:1/-1;display:flex;align-items:center;gap:12px;padding:16px;border-radius:12px;background:rgba(29,138,58,.18);font-size:14px}',
    '.kh-form-ok svg{width:26px;height:26px;flex:0 0 26px;color:#7ee29a}',
    /* 13 reassurance */
    '.kh-assure{display:grid;grid-template-columns:repeat(6,1fr);gap:14px;padding:28px 0}',
    '.kh-assure div{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;font-size:13px;line-height:1.35;color:#5d514b}',
    '.kh-assure b{display:block;color:rgb(' + INK + ');font-size:14px}',
    '.kh-assure svg{width:34px;height:34px;color:rgb(' + BROWN + ')}',
    '.kh-assure .kh-dup{display:none}',
    '@keyframes khMarq{from{transform:translateX(0)}to{transform:translateX(-50%)}}',
    /* 14 FAQ */
    '.kh-faq{max-width:none}',
    '.kh-faq details{border-bottom:1px solid #efdfdb}',
    '.kh-faq summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:18px 4px;font-size:16px;font-weight:600;cursor:pointer}',
    '.kh-faq summary::-webkit-details-marker{display:none}',
    '.kh-faq summary svg{width:16px;height:16px;flex:0 0 16px;color:rgb(' + BROWN + ');transition:transform .2s}',
    '.kh-faq details[open] summary svg{transform:rotate(45deg)}',
    '.kh-faq .a{padding:0 4px 18px;font-size:14.5px;line-height:1.6;color:#5d514b}',
    '.kh-faq .a a{color:rgb(' + BROWN + ');font-weight:600}',
    '.kh-tbc{display:inline-block;margin-left:6px;font-size:11px;font-weight:700;color:#a35a00;background:#fdf1dc;border-radius:6px;padding:2px 7px;vertical-align:middle}',
    /* 15 signup */
    '.kh-sign{display:grid;grid-template-columns:1.1fr 1fr;gap:28px;align-items:center;padding:30px;border-radius:20px;background:rgb(' + BROWN + ');color:#fff}',
    '.kh-sign h2{color:#fff!important;margin:0;font-family:var(--font-heading-family,Lato),sans-serif;font-weight:400;font-size:36px;line-height:1.05;text-transform:uppercase}',
    '.kh-sign p{margin:8px 0 0;font-size:14.5px;opacity:.9}',
    '.kh-sign-f{display:flex;flex-direction:column;gap:10px}',
    '.kh-sign-sw{display:inline-flex;align-self:flex-start;border-radius:999px;background:rgba(255,255,255,.14);padding:3px}',
    '.kh-sign-sw button{height:32px;padding:0 14px;border:0;border-radius:999px;background:none;color:#fff;font:inherit;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px}',
    '.kh-sign-sw button svg{width:15px;height:15px}',
    '.kh-sign-sw button[aria-pressed="true"]{background:#fff;color:rgb(' + BROWN + ')}',
    '.kh-sign-row{display:flex;gap:10px}',
    '.kh-sign-row input{flex:1;min-width:0;height:48px;border-radius:999px;border:0;padding:0 20px;font:inherit;font-size:15px;color:#222}',
    '.kh-sign-f small{font-size:12px;opacity:.8}',
    '.kh-sign-ok{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.12)}',
    '.kh-sign-ok code{font:800 20px/1 var(--font-body-family,Lato),sans-serif;letter-spacing:.1em;background:#fff;color:rgb(' + BROWN + ');padding:9px 14px;border-radius:10px;border:2px dashed rgb(' + GOLD + ')}',
    '.kh-err{display:none;font-size:12.5px;color:#ffd6cf}',
    /* responsive */
    '@media (max-width:1100px){.kh-grid,.kh-rec{grid-template-columns:repeat(3,1fr)}.kh-assure{grid-template-columns:repeat(3,1fr)}}',
    '@media (max-width:767px){',
    ' .kh-in{padding:0 14px}',
    ' .kh-hero-media{border-radius:14px}',
    ' .kh-slide{aspect-ratio:600/480}',
    ' .kh-slide:not(.kh-slide--html) img{object-fit:contain;background:#f3ece1}',
    ' .kh-trust-strip{position:static;background:rgb(' + INK + ')}',
    ' .kh-slide--html{grid-template-columns:1fr;grid-template-rows:1fr 1.1fr}',
    ' .kh-slide--html .kh-slide-pic img{object-fit:contain}',
    ' .kh-slide--html{grid-template-rows:1.25fr 1fr}',
    ' .kh-slide-copy{order:2;padding:8px 16px 30px;gap:3px;justify-content:flex-start}',
    ' .kh-slide-copy em{font-size:10.5px}.kh-slide-copy b{font-size:28px}.kh-slide-copy span{font-size:12px}',
    ' .kh-slide-copy u{display:none}',
    ' .kh-sl-arr{display:none}',
    ' .kh-sl-dots{bottom:38px;padding:4px 7px}.kh-sl-dots button{width:6px;height:6px}.kh-sl-dots button[aria-current="true"]{width:18px}',
    ' .kh-trust{font-size:11.5px;padding:7px 0;animation-duration:20s}.kh-trust li{padding:0 16px;gap:6px}.kh-trust svg{width:14px;height:14px}',
    ' .kh-sec{padding:34px 0}',
    ' .kh-h{margin-bottom:16px;align-items:flex-start;flex-direction:column;gap:8px}',
    ' .kh-h h2{font-size:26px}',
    ' .kh-h p{font-size:13.5px}',
    ' .kh-nav{display:none}',
    ' .kh-btn{height:46px;padding:0 18px;font-size:14px}',
    ' .kh-hero-row{flex-direction:column;align-items:stretch;gap:14px;padding:18px 0 12px}',
    ' .kh-hero-copy h1{font-size:30px}',
    ' .kh-hero-copy p{font-size:13.5px}',
    ' .kh-hero-ctas{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    ' .kh-cats{padding:22px 0 14px}',
    ' .kh-cats .kh-track{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 8px;overflow:visible;margin:0 -6px;padding:0}',
    ' .kh-cat{min-width:0;gap:7px}.kh-cat i{width:100%;height:auto;aspect-ratio:1/1;max-width:none;border-radius:16px}.kh-cat i img{object-fit:cover;mix-blend-mode:normal}.kh-cat span{font-size:13px}',
    ' .kh-cartnudge{flex-wrap:wrap;gap:12px}.kh-cartnudge .kh-btn{width:100%}',
    ' .kh-offers-grid{grid-template-columns:1fr;gap:16px}',
    ' .kh-coupons{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -14px;padding:0 14px 4px}',
    ' .kh-coupons::-webkit-scrollbar{display:none}',
    ' .kh-cp{flex:0 0 78%;scroll-snap-align:start}',
    ' .kh-tabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -14px 16px;padding:0 14px}',
    ' .kh-tab{flex:0 0 auto;height:36px;padding:0 14px;font-size:13px}',
    ' .kh-grid{grid-template-columns:repeat(2,1fr);gap:10px}',
    ' #kh-best-grid{display:flex;gap:0;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -14px}',
    ' #kh-best-grid::-webkit-scrollbar{display:none}',
    ' #kh-best-grid .kh-bpage{flex:0 0 100%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:0 14px;scroll-snap-align:start;align-content:start}',
    ' .kh-bdots{display:flex;justify-content:center;gap:8px;margin-top:14px}',
    ' .kh-bdots button{width:8px;height:8px;padding:0;border:0;border-radius:50%;background:#e2cfca;cursor:pointer}',
    ' .kh-bdots button[aria-current]{width:22px;border-radius:999px;background:rgb(' + BROWN + ')}',
    ' .kh-pc-b{padding:9px 10px 11px;gap:5px}',
    ' .kh-pc-t{font-size:12.5px}',
    ' .kh-px b{font-size:14.5px}.kh-px s,.kh-px em{font-size:11.5px}',
    ' .kh-add{height:36px;font-size:12.5px}',
    ' .kh-pc-rate{left:7px;bottom:7px;padding:3px 7px;font-size:11px}',
    ' .kh-pc-badge{top:7px;left:7px;font-size:10px;padding:2px 7px}',
    ' .kh-pc-off{top:7px;right:7px;font-size:10px;padding:3px 7px}',
    ' .kh-pc-var{left:8px;bottom:7px;font-size:11px}.kh-pc-img.has-var .kh-pc-rate{bottom:28px}',
    ' .kh-choose{grid-template-columns:1fr;gap:16px}',
    ' .kh-q{position:static;padding:16px}',
    ' .kh-q-opts{grid-template-columns:repeat(4,1fr);gap:8px}',
    ' .kh-q-opt{padding:9px 4px}.kh-q-opt b{font-size:15px}.kh-q-opt span{font-size:10.5px}',
    ' .kh-rec{grid-template-columns:repeat(2,1fr);gap:10px}',
    ' .kh-rec-foot{flex-direction:column;align-items:stretch;text-align:center}',
    ' .kh-needs{grid-template-columns:repeat(2,1fr);gap:10px}',
    ' .kh-need div{padding:10px 11px 12px;gap:4px}',
    ' .kh-need b{font-size:19px}',
    ' .kh-need span{font-size:11.5px}',
    ' .kh-need u{font-size:11.5px;margin-top:4px}',
    ' .kh-why{grid-template-columns:1fr;gap:18px}',
    ' .kh-why-img{display:none}',
    ' .kh-tbl{font-size:12px}.kh-tbl th,.kh-tbl td{padding:9px 7px}',
    ' .kh-tbl .y svg,.kh-tbl .n svg,.kh-tbl .m svg{display:none}',
    ' .kh-ranges{grid-template-columns:repeat(2,1fr);gap:10px}',
    ' .kh-range div{padding:10px 11px 12px}.kh-range b{font-size:14px}.kh-range span{font-size:12px}',
    ' .kh-sets .kh-pc{flex-basis:64vw}',
    ' .kh-proof-stats{gap:8px 14px;flex-wrap:nowrap;overflow-x:auto}.kh-proof-stats div{flex:0 0 auto;font-size:11.5px;gap:6px}.kh-proof-stats b{font-size:14px}.kh-proof-stats svg{width:22px;height:22px}',
    ' #kh-testi-slot .kh-h{display:none}',
    ' .kh-occ{grid-template-columns:repeat(2,1fr);gap:10px}',
    ' .kh-budget .kh-pc{flex-basis:44vw}',
    ' .kh-budget-h{flex-direction:column;align-items:stretch;gap:10px}',
    ' .kh-bud-chips{overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -14px;padding:0 14px 2px}',
    ' .kh-bud-chips::-webkit-scrollbar{display:none}',
    ' .kh-bud-chips .kh-tab{flex:0 0 auto;scroll-snap-align:start}',
    ' .kh-corp{grid-template-columns:1fr;padding:20px 16px;gap:18px}',
    ' .kh-form{grid-template-columns:1fr}',
    ' .kh-assure-vp{overflow:hidden;margin:0 -14px}',
    ' .kh-assure{display:flex;width:max-content;gap:0;padding:18px 0;animation:khMarq 22s linear infinite}',
    ' .kh-assure .kh-dup{display:flex}',
    ' .kh-assure>div{flex:0 0 auto;flex-direction:row;text-align:left;gap:9px;padding:0 18px;font-size:12px;white-space:nowrap;border-right:1px solid #efdfdb}',
    ' .kh-assure b{font-size:13px}',
    ' .kh-assure svg{width:26px;height:26px;flex:0 0 26px}',
    ' .kh-assure-vp:active .kh-assure{animation-play-state:paused}',
    '@media (max-width:767px) and (prefers-reduced-motion:reduce){.kh-assure{animation-duration:60s}}',
    ' .kh-faq summary{font-size:14.5px;padding:15px 2px}',
    ' .kh-faq .a{font-size:13.5px}',
    ' .kh-sign{grid-template-columns:1fr;padding:22px 16px;gap:16px}',
    ' .kh-sign h2{font-size:27px}',
    ' .kh-sign-row{flex-direction:column}',
    ' .kh-sign-row input{flex:none;height:48px}',
    '}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ------------------------------------------------------------ shared card */
  function card(p, o) {
    o = o || {};
    var v = o.variant || first(p), now = cents(v.price), was = cents(v.compare_at_price), pct = off(v), m = multi(p) && !o.variant;
    var av = o.variant ? v.available : avail(p).length > 0;
    var r = p.rating || [0, 0], cnt = r[1] || 0;
    var url = '/products/' + p.handle + (o.variant ? '?variant=' + v.id : '');
    var pic = (o.variant && v.featured_image) || p.images[0];
    var sizes = m ? p.variants.length + ' ' + (/size|capacity/i.test((p.options || [''])[0]) ? 'sizes' : 'options') : '';
    return '<div class="kh-pc"' + (o.attrs || '') + '><a class="kh-pc-img' + (sizes ? ' has-var' : '') + '" href="' + url + '" tabindex="-1" aria-hidden="true"><img src="' + esc(img(pic, 480)) + '" alt="" loading="lazy">' + (sizes ? '<span class="kh-pc-var">' + sizes + '</span>' : '') +
      (o.badge ? '<span class="' + (o.badgeCls || 'kh-pc-badge') + '">' + o.badge + '</span>' : '') +
      (pct ? '<span class="kh-pc-off">' + pct + '% OFF</span>' : '') +
      (cnt ? '<span class="kh-pc-rate"><b>★</b>' + (r[0] || 0).toFixed(1).replace(/\.0$/, '') + ' <i>(' + cnt + ')</i></span>' : '') + '</a>' +
      '<div class="kh-pc-b"><a class="kh-pc-t" href="' + url + '">' + esc(p.title) + '</a>' + (o.meta ? '<div class="kh-pc-meta">' + o.meta + '</div>' : '') +
      '<div class="kh-px">' + (m ? '<small>From</small>' : '') + '<b>' + money(now) + '</b>' + (pct ? '<s>' + money(was) + '</s>' : '') + '</div>' +
      (o.extra || '') +
      '<button type="button" class="kh-add" data-kh-add="' + esc(p.handle) + '"' + (o.variant ? ' data-kh-vid="' + v.id + '"' : '') + (av ? '' : ' disabled') + '>' + (!av ? 'Sold out' : m ? 'Choose size' : 'Add to cart') + '</button></div></div>';
  }
  function head(title, sub, right, eyebrow) {
    return '<div class="kh-h"><div>' + (eyebrow ? '<span class="kh-eyebrow">' + eyebrow + '</span>' : '') + '<h2>' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (right || '') + '</div>';
  }
  function navBtns(id) { return '<div class="kh-nav" data-kh-nav="' + id + '"><button type="button" data-dir="-1" aria-label="Previous">' + I.l + '</button><button type="button" data-dir="1" aria-label="Next">' + I.r + '</button></div>'; }


  /* ------------------------------------------------------------ sections */
  function top(filter) { return ALL.filter(function (p) { return filter(p) && avail(p).length; }).sort(function (a, b) { return rank(a) - rank(b) || (b.rating ? b.rating[1] : 0) - (a.rating ? a.rating[1] : 0); })[0]; }
  function pimg(p, w) { return p ? img(p.images[0], w) : ''; }
  var X = {};   // new section html by key

  // category grid by product type (4 x 3 on mobile)
  var CATS = [
    ['Pressure Cookers', '/collections/pressure-cookers', function (p) { return p.product_type === 'Pressure Cookers'; }],
    ['Kadai', '/collections/kadai-2', function (p) { return p.product_type === 'Kadai'; }],
    ['Tawa', '/collections/tawa-2', function (p) { return p.product_type === 'Tawa' && !/cast iron/i.test(p.title); }],
    ['Frypans', '/collections/frypan', function (p) { return p.product_type === 'Frypan'; }],
    ['Saucepans', '/collections/saucepan-milkpan', function (p) { return p.product_type === 'Saucepan'; }],
    ['Tope & Pots', '/collections/tope', function (p) { return /Tope|Saucepot|Handi|Biryani/.test(p.product_type); }],
    ['Multi Kadai', '/collections/multi-pot-multi-kadai', function (p) { return p.product_type === 'Multi Kadai'; }],
    ['Appam & Paniyaram', '/collections/paniyarkal-website', function (p) { return p.product_type === 'Appam & Paniyarakkal'; }],
    ['Cookware Sets', '/collections/cookware-sets', function (p) { return p.product_type === 'Cookware Sets'; }],
    ['Cast Iron', '/collections/cast-iron', function (p) { return /cast iron/i.test(p.title); }],
    ['Gifting', '/collections/gifting', function (p) { return /gift set/i.test(p.title); }],
    ['Spare Parts', '/collections/spare-parts', null]
  ];
  var spare = M.products.filter(function (p) { return p.product_type === 'Spare Parts' && p.images.length; })[0];
  X.cats = '<section class="kh-cats" aria-label="Shop by category"><div class="kh-in">' + head('Shop by category', '', '', '') + '<div class="kh-track">' + CATS.map(function (c) {
    var p = c[2] ? top(c[2]) : spare; if (!p) return '';
    var pool = c[2] ? ALL.filter(function (x) { return c[2](x) && avail(x).length; }) : M.products.filter(function (x) { return x.product_type === 'Spare Parts' && x.variants.some(function (v) { return v.available; }); });
    var from = pool.length ? Math.min.apply(null, pool.map(minPrice)) : 0;
    return '<a class="kh-cat" href="' + c[1] + '"><i><img src="' + esc(pimg(p, 220)) + '" alt="" loading="lazy"></i><span>' + c[0] + '</span>' + (from ? '<small>From ' + money(from) + '</small>' : '') + '</a>';
  }).join('') + '</div></div></section>';

  // bestsellers with tabs
  var TABS = [['cookers', 'Pressure Cookers', '/collections/pressure-cookers'], ['kadai', 'Kadai', '/collections/kadai-2'], ['tawa', 'Tawa', '/collections/tawa-2'], ['pans', 'Pans & Pots', '/collections/frypan'], ['sets', 'Cookware Sets', '/collections/cookware-sets']];
  X.best = '<section class="kh-sec" id="kh-best" aria-label="Bestsellers"><div class="kh-in">' +
    head('Our bestsellers', 'The Vinod pieces Indian kitchens buy most, by category.', '', 'Most loved') +
    '<div class="kh-tabs" role="tablist">' + TABS.map(function (t, i) { return '<button type="button" class="kh-tab" role="tab" data-kh-tab="' + t[0] + '" aria-selected="' + (i ? 'false' : 'true') + '">' + t[1] + '</button>'; }).join('') + '</div>' +
    '<div class="kh-grid" id="kh-best-grid" role="tabpanel"></div></div></section>';

  // shop by need (2 x 2 on mobile)
  var tri = top(function (p) { return /platinum.*triply|triply/i.test(p.title) && p.product_type === 'Kadai'; }) || top(function (p) { return /triply/i.test(p.title); });
  var NEEDS = [
    ['Switching from non-stick', 'Coating-free triply steel. Nothing to peel or flake off.', 'Shop triply', '/collections/triply-platinum-sas-pro-website', tri],
    ['Setting up a new kitchen', 'Cookware sets with everyday essentials in one order.', 'Shop cookware sets', '/collections/cookware-sets', top(function (p) { return p.product_type === 'Cookware Sets'; })],
    ['Cooking the traditional way', 'Pre-seasoned cast iron for dosa, tadka and slow cooking.', 'Shop cast iron', '/collections/cast-iron', top(function (p) { return /cast iron/i.test(p.title) && p.product_type === 'Kadai'; }) || top(function (p) { return /cast iron/i.test(p.title); })],
    ['Quick everyday meals', 'Pressure cookers for dal, rice and curries in minutes.', 'Shop pressure cookers', '/collections/pressure-cookers', top(function (p) { return p.product_type === 'Pressure Cookers'; })]
  ];
  X.needs = '<section class="kh-sec" id="kh-needs" aria-label="Shop by need"><div class="kh-in">' + head('Shop by need', 'Start from what you\'re cooking for, not the product name.', '', 'Find your fit') +
    '<div class="kh-needs">' + NEEDS.map(function (n) { return '<a class="kh-need" href="' + n[3] + '"><i><img src="' + esc(pimg(n[4], 700)) + '" alt="" loading="lazy"></i><div><b>' + n[0] + '</b><span>' + n[1] + '</span><u>' + n[2] + ' →</u></div></a>'; }).join('') + '</div></div></section>';

  // why triply
  var Y = function (t) { return '<span class="y">' + I.check + t + '</span>'; }, N = function (t) { return '<span class="n">' + I.cross + t + '</span>'; }, Mx = function (t) { return '<span class="m">' + I.tilde + t + '</span>'; };
  var ROWS = [
    ['Cooking surface', Y('Stainless steel, no coating'), Mx('PTFE or ceramic coating'), Y('Stainless steel')],
    ['Coating can peel or flake', Y('No'), N('Yes, over time'), Y('No')],
    ['Heats evenly', Y('Aluminium core spreads heat'), Mx('Depends on the base'), N('Hot spots are common')],
    ['Works on induction', Y('Yes'), Mx('Only with an induction base'), Mx('Only with a magnetic base')],
    ['Safe with steel ladles', Y('Yes'), N('No, scratches the coating'), Y('Yes')],
    ['How long it lasts', Y('Years of daily cooking'), N('Until the coating wears out'), Y('Years')]
  ];
  var whyImg = top(function (p) { return /triply/i.test(p.title) && p.product_type === 'Cookware Sets'; }) || tri;
  X.why = '<section class="kh-sec kh-sec--cream" id="kh-why" aria-label="Why triply steel"><div class="kh-in"><div class="kh-why"><div class="kh-why-img">' + (whyImg ? '<img src="' + esc(pimg(whyImg, 800)) + '" alt="" loading="lazy">' : '') + '</div><div>' +
    head('Why triply steel?', 'Three bonded layers: steel inside, an aluminium core for even heat, and an induction-ready steel base.', '', 'Worth it') +
    '<table class="kh-tbl"><thead><tr><th></th><th class="kh-us">Vinod Platinum Triply</th><th>Non-stick</th><th>Regular steel</th></tr></thead><tbody>' +
    ROWS.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="kh-us">' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>'; }).join('') + '</tbody></table>' +
    '<div class="kh-why-cta"><a class="kh-btn kh-btn--pri" href="/collections/triply-platinum-sas-pro-website">Shop triply cookware</a><a class="kh-btn kh-btn--sec" href="/pages/faqs">Care & FAQs</a></div></div></div></div></section>';

  // shop by range
  var RANGES = [
    ['Platinum Triply', 'Triply stainless steel with an aluminium core.', '/collections/triply-platinum-sas-pro-website', function (p) { return /triply/i.test(p.title); }],
    ['Legacy & Freya Cast Iron', 'Pre-seasoned cast iron for dosa, tadka and slow cooking.', '/collections/cast-iron', function (p) { return /cast iron/i.test(p.title); }],
    ['Zest Non-Stick', 'Easy-release non-stick tawas, kadais and frypans.', '/collections/vinod-zest', function (p) { return /zest/i.test(p.title); }],
    ['Ceravit Ceramic', 'Ceramic-coated cookware in designer colours.', '/collections/ceravit', function (p) { return /ceravit/i.test(p.title); }],
    ['Hard Anodised', 'Tough, induction-friendly everyday cookware.', '/collections/hard-anodised', function (p) { return /hard anodi[sz]ed/i.test(p.title); }],
    ['Stainless Steel', 'Classic steel tope, saucepans and pots.', '/collections/stainless-steel-website', function (p) { return /stainless steel/i.test(p.title) && !/triply/i.test(p.title); }]
  ];
  X.ranges = '<section class="kh-sec" id="kh-ranges" aria-label="Shop by range"><div class="kh-in">' + head('Shop by range', 'Six Vinod ranges, each made for a different way of cooking.', '', 'Series') +
    '<div class="kh-ranges kh-ranges--6">' + RANGES.map(function (r) {
      var ps = ALL.filter(r[3]).sort(function (a, b) { return rank(a) - rank(b); }); if (!ps.length) return '';
      var from = Math.min.apply(null, ps.map(minPrice));
      return '<a class="kh-range" href="' + r[2] + '"><i><img src="' + esc(pimg(ps[0], 600)) + '" alt="" loading="lazy"></i><div><b>' + r[0] + '</b><span>' + r[1] + '</span><small>Starting from ' + money(from) + ' →</small></div></a>';
    }).join('') + '</div></div></section>';

  // sets with savings
  var SETS = ALL.filter(function (p) { return (p.product_type === 'Cookware Sets' || /\bset\b/i.test(p.title)) && avail(p).length; }).sort(function (a, b) { return rank(a) - rank(b); }).slice(0, 10);
  X.sets = '<section class="kh-sec kh-sec--cream" id="kh-sets" aria-label="Sets and combos"><div class="kh-in">' +
    head('Complete your kitchen in one order', 'Cookware and gift sets, with the saving on MRP shown upfront.', navBtns('sets'), 'Sets & combos') +
    '<div class="kh-track kh-sets" data-kh-track="sets">' + SETS.map(function (p) {
      var v = first(p), save = cents(v.compare_at_price) - cents(v.price);
      return card(p, { extra: save > 0 ? '<span class="kh-save">' + I.tag + 'You save ' + money(save) + (multi(p) ? '+' : '') + '</span>' : '', badge: 'SET' });
    }).join('') + '</div><div class="kh-more"><a class="kh-btn kh-btn--sec" href="/collections/cookware-sets">View all cookware sets</a></div></div></section>';

  // compact reviews (built from Vinod's own review cards after mount)
  X.proof = '<section class="kh-sec" id="kh-proof" aria-label="Customer stories"><div class="kh-in">' +
    head('Loved by 80 Lakh+ families', 'What home cooks say about cooking with Vinod.', navBtns('rv'), 'Verified reviews') + '<div id="kh-testi-slot"></div></div></section>';

  // gifting
  var giftSet = top(function (p) { return /gift set/i.test(p.title); });
  var OCC = [
    ['Wedding gifts', 'Gift sets for a new home', '/collections/gifting', giftSet],
    ['Festive gifting', 'Diwali, Rakhi & more', '/collections/festive-gifts', top(function (p) { return p.product_type === 'Cookware Sets' && p !== giftSet; })],
    ['Housewarming', 'Pressure cookers & kadais', '/collections/gifting', top(function (p) { return p.product_type === 'Pressure Cookers'; })],
    ['Corporate gifting', 'Bulk orders for teams & clients', '/collections/corporate-gifting', top(function (p) { return /triply/i.test(p.title) && p.product_type === 'Kadai'; })]
  ];
  var BUD = [['u999', 'Under ₹999', 0, 99900], ['u1999', '₹1,000–₹1,999', 99901, 199900], ['u4999', '₹2,000–₹4,999', 199901, 499900], ['o5000', '₹5,000+', 499901, 1e12]];
  X.gift = '<section class="kh-sec kh-sec--cream" id="kh-gifting" aria-label="Gifting"><div class="kh-in">' +
    head('Gifts they\'ll use every day', 'Shop by occasion or by budget. Trusted by Indian kitchens since 1962.', '<a class="kh-link" href="/collections/gifting">All gifts</a>', 'Gifting') +
    '<div class="kh-occ">' + OCC.filter(function (o) { return o[3]; }).map(function (o) { return '<a href="' + o[2] + '"><img src="' + esc(pimg(o[3], 500)) + '" alt="" loading="lazy"><span>' + o[0] + '<small>' + o[1] + '</small></span></a>'; }).join('') + '</div>' +
    '<div class="kh-budget"><div class="kh-budget-h"><b>Gifts by budget</b><div class="kh-bud-chips">' + BUD.map(function (b, i) { return '<button type="button" class="kh-tab" data-kh-bud="' + b[0] + '" aria-selected="' + (i ? 'false' : 'true') + '">' + b[1] + '</button>'; }).join('') + '</div></div>' +
    '<div class="kh-track" id="kh-bud-track"></div></div></div></section>';

  X.ugc = '<section class="kh-sec" id="kh-ugc" aria-label="Shoppable reels" style="padding-top:22px"><div class="kh-in"><div id="kh-ugc-slot"></div></div></section>';

  X.brand = '<section class="kh-sec kh-sec--cream" id="kh-brand" aria-label="Why Vinod"><div class="kh-in"><div id="kh-brand-slot"></div></div></section>';

  ['tech', 'cmp', 'iron', 'tawa', 'rec'].forEach(function (k) { X['kl_' + k] = '<section class="kh-sec' + (k === 'cmp' || k === 'tawa' ? ' kh-sec--cream' : '') + '" id="kl-' + k + '"><div class="kh-in"><div id="kl-' + k + '-slot"></div></div></section>'; });
  // one tabbed "Choose right" block instead of five long learn sections (keeps the home page short)
  var LT = [['tech', 'Our technology'], ['cmp', 'Cast iron vs triply vs non-stick'], ['tawa', 'Choose a tawa'], ['iron', 'Cast iron'], ['rec', 'Cook along']];
  X.learn = '<section class="kh-sec kh-sec--cream" id="kl-learn" aria-label="Choose the right cookware"><div class="kh-in">' +
    head('Choose the right cookware', 'Quick guides from Vinod\'s kitchen: pick a topic.', '<a class="kh-link" href="/blogs/articles">All guides</a>', 'Buying guide') +
    '<div class="kl-tabs" role="tablist">' + LT.map(function (t, i) { return '<button type="button" role="tab" class="kh-tab" data-kl-tab="' + t[0] + '" aria-selected="' + (i ? 'false' : 'true') + '">' + t[1] + '</button>'; }).join('') + '</div>' +
    LT.map(function (t, i) { return '<div class="kl-pane" data-kl-pane="' + t[0] + '"' + (i ? ' hidden' : '') + '><div id="kl-' + t[0] + '-slot"></div></div>'; }).join('') + '</div></section>';

  // FAQ
  var FAQ = [
    ['Is Vinod cookware induction friendly?', 'Products marked "Induction Friendly" in their name, including Platinum Triply, most Hard Anodised and many cast iron pieces, work on induction as well as gas. Every product page says whether it is induction friendly.'],
    ['How do I care for triply and cast iron?', 'Wash triply with mild detergent and a soft sponge and dry it before storing. Cast iron should be washed without soap, dried on the flame and wiped with a thin coat of oil. See our <a href="/pages/faqs">FAQs</a> for more.'],
    ['What does the warranty cover?', 'Vinod products carry a manufacturer warranty against manufacturing defects. Register your product on the <a href="/pages/customer-warranty-registration">warranty registration page</a> to make claims easier.<span class="kh-tbc">Vinod to confirm warranty period per range</span>'],
    ['How long does delivery take?', 'Orders are processed in 2–3 business days and delivered within 2–7 business days after dispatch across India. Check the delivery date for your pincode on any product page. Shipping is free on orders over ₹500.'],
    ['Can I return a product?', 'Returns are accepted for manufacturing defects, shipping damage or a wrong product, within 7 days of delivery. Share the invoice and photos; an unboxing video is needed for shipping damage. <a href="/policies/refund-policy">Read the return policy</a>.'],
    ['Do you take bulk or corporate orders?', 'Yes. See <a href="/collections/corporate-gifting">corporate gifting</a> or the <a href="/pages/bulk-orders">bulk orders page</a> and the team will get back to you with a quote.']
  ];
  X.faq = '<section class="kh-sec" id="kh-faq" aria-label="Frequently asked questions"><div class="kh-in">' + head('Questions before you buy', '', '<a class="kh-link" href="/pages/faqs">All FAQs</a>', 'FAQ') +
    '<div class="kh-faq">' + FAQ.map(function (f, i) { return '<details' + (i ? '' : ' open') + '><summary>' + f[0] + I.plus + '</summary><div class="a">' + f[1] + '</div></details>'; }).join('') + '</div></div></section>';

  // sign-up
  X.sign = '<section class="kh-sec" id="kh-signup" aria-label="Sign up" style="padding-top:0"><div class="kh-in"><div class="kh-sign"><div><h2>Get 10% off your first order</h2><p>Join Vinod on WhatsApp or email for recipes, care tips and early access to sales.</p></div>' +
    '<form class="kh-sign-f" id="kh-sign-form" novalidate><div class="kh-sign-sw" role="group" aria-label="Sign up with"><button type="button" data-kh-ch="wa" aria-pressed="true">' + I.wa + 'WhatsApp</button><button type="button" data-kh-ch="em" aria-pressed="false">Email</button></div>' +
    '<div class="kh-sign-row"><input id="kh-sign-in" type="tel" inputmode="numeric" placeholder="10-digit mobile number" aria-label="Mobile number"><button type="submit" class="kh-btn kh-btn--gold">Get my code</button></div>' +
    '<div class="kh-err" id="kh-sign-err" role="alert"></div><small>On orders over ₹999, max discount ₹300. Unsubscribe any time.</small></form></div></div></section>';

  // reassurance strip (just above the footer)
  var ASSURE = [[I.shield, 'Warranty', 'Against manufacturing defects'], [I.box, 'Dispatched in 2–3 days', 'Delivered in 2–7 business days'], [I.truck, 'Free shipping', 'On orders over ₹500'],
      [I.ret, '7-day returns', 'For damage or defects'], [I.leaf, 'Toxin-free', 'Healthy cooking, less oil'], [I.award, 'Made in India', 'Trusted since 1962']];
  function assureItems(dup) { return ASSURE.map(function (a) { return '<div' + (dup ? ' class="kh-dup" aria-hidden="true"' : '') + '>' + a[0] + '<span><b>' + a[1] + '</b>' + a[2] + '</span></div>'; }).join(''); }
  X.assure = '<section class="kh-assure-wrap" aria-label="Why buy from Vinod"><div class="kh-in"><div class="kh-assure-vp" style="border-top:1px solid #efdfdb"><div class="kh-assure">' + assureItems() + assureItems(true) + '</div></div></div></section>';

  /* ------------------------------------------------------------ mount: Vinod's sections + the new ones, in the proposed order */
  var main = document.querySelector('main#MainContent') || document.querySelector('main');
  if (!main) return;
  var wrap = document.createElement('div'); wrap.className = 'kh'; wrap.id = 'vinod-home';
  function own(re) { return [].slice.call(main.children).filter(function (s) { return re.test(s.id || ''); })[0] || null; }
  function frag(key) { var d = document.createElement('div'); d.innerHTML = X[key]; return d.firstElementChild; }
  var hero = own(/__slideshow_/), marquee = own(/__marquee_/), matCards = own(/__category_cards_/), news = [].slice.call(main.children).filter(function (s) { return /__new_launch_home_/.test(s.id || ''); });
  var bestOld = news.filter(function (s) { return /bestseller/i.test(s.textContent.slice(0, 400)); })[0], newArr = news.filter(function (s) { return s !== bestOld; })[0];
  var collage = own(/__collage_/), reviews = own(/__premium_reviews_/), insta = [].slice.call(main.children).filter(function (s) { return s.querySelector && s.querySelector('[id*="instafeed"]'); })[0];
  // data-led order (Clarity: 56% leave before 15% of the page) → products and sets first, story and guides after
  var ORDER = [hero, marquee, 'cats', 'best', 'sets', 'brand', newArr, 'proof', 'learn', 'gift', 'ugc', 'faq', 'sign'];
  if (insta) insta.classList.add('kh-hide');
  [matCards, bestOld, reviews, collage].forEach(function (s) { if (s) s.classList.add('kh-hide'); });
  var anchor = hero || main.firstElementChild;
  main.insertBefore(wrap, anchor);
  ORDER.forEach(function (x) {
    if (!x) return;
    if (typeof x === 'string') { var el = frag(x); el.dataset.kh = x; wrap.appendChild(el); }
    else wrap.appendChild(x);
  });
  // reassurance strip sits right above the footer
  var foot = document.querySelector('.shopify-section-group-footer-group') || document.querySelector('footer');
  var as = frag('assure'); as.classList.add('kh'); if (foot) foot.parentNode.insertBefore(as, foot);

  /* compact review cards from Vinod's own reviews */
  if (reviews) {
    var CHK = '<svg viewBox="0 0 16 16" fill="none"><path d="M3 8.5l3 3 7-7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function findP(name) { name = String(name || '').toLowerCase().replace(/^vinod\s+/, ''); var best = null, bs = 0; ALL.forEach(function (p) { var t = p.title.toLowerCase(), s = 0; name.split(/\s+/).forEach(function (w) { if (w.length > 2 && t.indexOf(w) > -1) s++; }); if (s > bs) { bs = s; best = p; } }); return bs >= 2 ? best : null; }
    var rvs = [].slice.call(reviews.querySelectorAll('article.review-card')).map(function (c) {
      var im = c.querySelector('.product-img'), ph = c.querySelector('.customer-photo'), meta = c.querySelector('.customer-meta');
      var pname = (c.querySelector('h3') || {}).textContent || '';
      return { img: im ? im.getAttribute('src') : '', name: meta && meta.querySelector('strong') ? meta.querySelector('strong').textContent.trim() : '', loc: meta && meta.querySelector('small') ? meta.querySelector('small').textContent.trim() : '',
        av: ph ? ph.textContent.trim() : '', avbg: ph ? ph.style.background : '', stars: ((c.querySelector('.stars') || {}).textContent || '★★★★★').trim().length, ver: !!c.querySelector('.verified'),
        text: ((c.querySelector('.review-copy') || {}).textContent || '').trim(), p: findP(pname) };
    }).filter(function (r) { return r.text; });
    var slot = document.getElementById('kh-testi-slot');
    slot.innerHTML = '<div class="kh-track" data-kh-track="rv">' + rvs.map(function (r) {
      var p = r.p, v = p && first(p), m = p && multi(p);
      return '<article class="kh-rv"><div class="kh-rv-img">' + (r.img ? '<img src="' + esc(r.img) + '" alt="" loading="lazy">' : '') +
        '<div class="kh-rv-who"><span class="kh-rv-av" style="background:' + esc(r.avbg || 'rgb(' + BROWN + ')') + '">' + esc(r.av) + '</span><div><b>' + esc(r.name) + (r.ver ? CHK : '') + '</b><small><span class="kh-rv-st">' + '★★★★★'.slice(0, Math.min(5, r.stars)) + '</span> · ' + esc(r.loc) + '</small></div></div></div>' +
        '<div class="kh-rv-b"><p class="kh-rv-t">' + esc(r.text) + '</p><button type="button" class="kh-rv-more" hidden>Read more</button></div>' +
        (p ? '<div class="kh-rv-p"><img src="' + esc(img(p.images[0], 100)) + '" alt=""><a href="/products/' + p.handle + '"><span>' + esc(p.title) + '</span>' + (m ? 'From ' : '') + '<em>' + money(cents(v.price)) + '</em>' + (off(v) ? '<s>' + money(cents(v.compare_at_price)) + '</s>' : '') + '</a>' +
          '<button type="button" data-kh-add="' + esc(p.handle) + '">' + (m ? 'Choose' : 'Add') + '</button></div>' : '') + '</article>';
    }).join('') + '</div>';
    slot.querySelectorAll('.kh-rv-t').forEach(function (t) { if (t.scrollHeight > t.clientHeight + 2) t.nextElementSibling.hidden = false; });
    slot.addEventListener('click', function (e) { var b = e.target.closest('.kh-rv-more'); if (!b) return; var t = b.previousElementSibling, f = t.classList.toggle('is-full'); b.textContent = f ? 'Read less' : 'Read more'; });
  } else { var pr = document.getElementById('kh-proof'); if (pr) pr.remove(); }

  /* ------------------------------------------------------------ bestsellers tabs */
  var bGrid = document.getElementById('kh-best-grid');
  function renderBest(k) {
    var ps = ALL.filter(function (p) { return kind(p) === k && avail(p).length; }).sort(function (a, b) { return rank(a) - rank(b); }).slice(0, 8);
    var pages = [];
    for (var i = 0; i < ps.length; i += 4) pages.push(ps.slice(i, i + 4));
    bGrid.innerHTML = pages.map(function (pg, n) {
      return '<div class="kh-bpage" aria-label="Page ' + (n + 1) + ' of ' + pages.length + '">' + pg.map(function (p) { return card(p, { badge: BEST.indexOf(p.handle) > -1 ? 'BESTSELLER' : '' }); }).join('') + '</div>';
    }).join('');
    bGrid.scrollLeft = 0;
    bDots.innerHTML = pages.length > 1 ? pages.map(function (_, n) { return '<button type="button" aria-label="Show products ' + (n * 4 + 1) + ' to ' + Math.min(ps.length, n * 4 + 4) + '"' + (n ? '' : ' aria-current="true"') + '></button>'; }).join('') : '';
  }
  var bDots = document.createElement('div'); bDots.className = 'kh-bdots'; bGrid.parentNode.insertBefore(bDots, bGrid.nextSibling);
  bGrid.addEventListener('scroll', function () {
    var n = Math.round(bGrid.scrollLeft / Math.max(1, bGrid.clientWidth));
    bDots.querySelectorAll('button').forEach(function (d, j) { if (j === n) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
  }, { passive: true });
  bDots.addEventListener('click', function (e) {
    var d = e.target.closest('button'); if (!d) return;
    var j = [].indexOf.call(bDots.children, d); bGrid.scrollTo({ left: j * bGrid.clientWidth, behavior: 'smooth' });
  });
  renderBest('cookers');
  document.getElementById('kh-best').addEventListener('click', function (e) {
    var b = e.target.closest('[data-kh-tab]'); if (!b) return;
    this.querySelectorAll('[data-kh-tab]').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
    renderBest(b.dataset.khTab);
  });

  /* ------------------------------------------------------------ gifting by budget */
  var GIFTY = ALL.filter(function (p) { return avail(p).length && (p.product_type === 'Cookware Sets' || /gift|set|pressure cooker|kadai|bottle/i.test(p.title)); });
  var budTrack = document.getElementById('kh-bud-track');
  function renderBud(key) {
    var b = BUD.filter(function (x) { return x[0] === key; })[0];
    var ps = GIFTY.filter(function (p) { var m = minPrice(p); return m >= b[2] && m <= b[3]; }).sort(function (a, c) { return rank(a) - rank(c); }).slice(0, 10);
    budTrack.innerHTML = ps.length ? ps.map(function (p) { return card(p); }).join('') : '<p style="font-size:14px;color:#6b5f58">No gifts in this range right now.</p>';
    budTrack.scrollLeft = 0;
  }
  renderBud('u999');
  document.querySelector('#kh-gifting .kh-budget-h').addEventListener('click', function (e) {
    var b = e.target.closest('[data-kh-bud]'); if (!b) return;
    this.querySelectorAll('[data-kh-bud]').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
    renderBud(b.dataset.khBud);
  });

  /* ------------------------------------------------------------ sign-up */
  var sf = document.getElementById('kh-sign-form'), si = document.getElementById('kh-sign-in'), se = document.getElementById('kh-sign-err'), ch = 'wa';
  sf.addEventListener('click', function (e) {
    var b = e.target.closest('[data-kh-ch]'); if (!b) return;
    ch = b.dataset.khCh; sf.querySelectorAll('[data-kh-ch]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    si.type = ch === 'wa' ? 'tel' : 'email'; si.inputMode = ch === 'wa' ? 'numeric' : 'email';
    si.placeholder = ch === 'wa' ? '10-digit mobile number' : 'Email address'; si.setAttribute('aria-label', ch === 'wa' ? 'Mobile number' : 'Email address'); si.value = ''; se.style.display = 'none'; si.focus();
  });
  sf.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = si.value.trim(), ok = ch === 'wa' ? /^[6-9]\d{9}$/.test(v.replace(/\D/g, '').slice(-10)) && v.replace(/\D/g, '').length >= 10 : /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
    if (!ok) { se.textContent = ch === 'wa' ? 'Please enter a valid 10-digit mobile number.' : 'Please enter a valid email address.'; se.style.display = 'block'; si.focus(); return; }
    try { localStorage.setItem('vinod_welcome_seen', '1'); } catch (x) {}
    sf.innerHTML = '<div class="kh-sign-ok"><code>WELCOME10</code><span>Your code is ready' + (ch === 'wa' ? ' and on its way to WhatsApp' : ' and on its way to your inbox') + '.<br><small>(Mockup: nothing was sent.)</small></span><button type="button" class="kh-btn kh-btn--gold" data-kh-apply="WELCOME10">Apply to cart</button></div>';
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-kh-apply]');
    if (a && KC) { KC.setCoupon(a.dataset.khApply); KC.toast('<span class="kc-toast-ok">✓</span>' + a.dataset.khApply + ' saved. It will apply in your cart when the order qualifies.'); }
  });

  /* ------------------------------------------------------------ cards: add / nav */
  wrap.addEventListener('click', function (e) {
    var n = e.target.closest('[data-kh-nav] button');
    if (n) { var tr = wrap.querySelector('[data-kh-track="' + n.parentNode.dataset.khNav + '"]'); tr.scrollBy({ left: +n.dataset.dir * tr.clientWidth * 0.8, behavior: 'smooth' }); return; }
    var b = e.target.closest('[data-kh-add]'); if (!b || b.disabled) return;
    var p = P[b.dataset.khAdd]; if (!p) return;
    if (b.dataset.khVid) { VM && VM.add && VM.add(+b.dataset.khVid, 1, b); return; }
    if (multi(p) && VM) VM.open(p.handle, b); else if (VM && VM.add) VM.add(first(p).id, 1, b);
  });
  wrap.querySelectorAll('[data-kh-track]').forEach(function (tr) {
    var nav = wrap.querySelector('[data-kh-nav="' + tr.dataset.khTrack + '"]'); if (!nav) return;
    function s() { var b = nav.querySelectorAll('button'), max = tr.scrollWidth - tr.clientWidth - 2; b[0].disabled = tr.scrollLeft <= 2; b[1].disabled = tr.scrollLeft >= max; }
    tr.addEventListener('scroll', s, { passive: true }); s();
  });

  /* ------------------------------------------------------------ FAQ schema */
  var ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(function (f) { return { '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1].replace(/<span class="kh-tbc">[\s\S]*?<\/span>/, '').replace(/<[^>]+>/g, '') } }; }) });
  document.head.appendChild(ld);

  /* recently viewed (recent.js) sits above the reassurance strip */
  function placeRecent() { var rv = document.querySelector('.krv'); if (rv && as && rv.nextElementSibling !== as) as.parentNode.insertBefore(rv, as); }
  document.addEventListener('DOMContentLoaded', placeRecent); window.addEventListener('load', placeRecent);
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-kl-tab]'); if (!b) return;
    var box = b.closest('#kl-learn'); if (!box) return;
    box.querySelectorAll('[data-kl-tab]').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
    box.querySelectorAll('[data-kl-pane]').forEach(function (p) { p.hidden = p.dataset.klPane !== b.dataset.klTab; });
  });
  var klst = document.createElement('style');
  klst.textContent = '.kl-tabs{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 0 14px;padding-bottom:2px}.kl-tabs::-webkit-scrollbar{display:none}.kl-tabs .kh-tab{flex:0 0 auto;white-space:nowrap}' +
    '#kl-learn .kl-pane > div > section, #kl-learn .kl-pane .kh-sec{padding-top:0!important;padding-bottom:0!important;background:none!important}';
  document.head.appendChild(klst);
})();
