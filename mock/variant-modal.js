/* Vinod — variant selection modal (CRO).
 * Replaces the theme quick view for "Select options" / card add-to-cart buttons.
 * Desktop: centred single-column dialog (header / options / quantity / shipping / sticky CTA). Mobile (<768px): bottom sheet that slides up,
 * with drag handle, swipe-down to close and a sticky add-to-cart footer. */
(function () {
  'use strict';
  var M = window.KraftMock; if (!M) return;
  var PRODUCTS = {}; M.products.forEach(function (p) { PRODUCTS[p.handle] = p; });
  var FREE_SHIP = 50000, LOW_STOCK = 5;

  function cents(x) { return Math.round(parseFloat(x || 0) * 100); }
  function money(c) { return M.money(c); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(src, w) { if (!src) return ''; src = src.replace(/^https?:/, 'https:'); return src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }
  var mq = window.matchMedia('(max-width: 767px)');

  /* ------------------------------------------------------------ styles */
  var BROWN = '183,28,28', GOLD = '255,193,7', CREAM = '253,245,243';
  var css = [
    '.kvm{position:fixed;inset:0;z-index:2147483000;display:none;font-family:var(--font-body-family,Lato),sans-serif;color:rgb(26,26,26)}',
    '.kvm.is-open{display:block}',
    '.kvm__backdrop{position:absolute;inset:0;background:rgba(17,12,6,.5);opacity:0;transition:opacity .28s ease}',
    '.kvm.is-visible .kvm__backdrop{opacity:1}',
    '.kvm__panel{position:absolute;left:50%;top:50%;width:min(800px,calc(100vw - 48px));max-height:min(90vh,760px);display:flex;flex-direction:column;background:rgb(' + CREAM + ');border-radius:22px;box-shadow:0 24px 80px rgba(40,25,5,.28);transform:translate(-50%,-46%) scale(.97);opacity:0;transition:transform .3s cubic-bezier(.2,.8,.2,1),opacity .25s ease;overflow:hidden}',
    '.kvm.is-visible .kvm__panel{transform:translate(-50%,-50%) scale(1);opacity:1}',
    '.kvm__handle{display:none}',
    '.kvm__close{position:absolute;top:16px;right:16px;z-index:3;width:46px;height:46px;border-radius:50%;border:0;background:rgba(' + BROWN + ',.12);color:rgb(' + BROWN + ');display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .2s,background .2s}',
    '.kvm__close:hover{background:rgba(' + BROWN + ',.22);transform:rotate(90deg)}',
    '.kvm__close svg{width:16px;height:16px}',
    /* header */
    '.kvm__top{display:flex;gap:16px;align-items:flex-start;padding:20px 80px 20px 30px;border-bottom:1px solid rgba(' + BROWN + ',.18)}',
    '.kvm__thumb{flex:0 0 110px;width:110px;height:122px;border-radius:10px;overflow:hidden;background:#fff;border:1px solid rgba(' + BROWN + ',.15)}',
    '.kvm__thumb img{width:100%;height:100%;object-fit:cover}',
    '.kvm__title{font-family:var(--font-heading-family,Lato),sans-serif;color:rgb(' + BROWN + ');font-size:27px;line-height:1.15;margin:0 0 6px;font-weight:400;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.kvm__tags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}',
    '.kvm__tag{display:inline-flex;align-items:center;gap:6px;background:rgb(' + BROWN + ');color:#fff;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;padding:4px 12px;border-radius:999px}',
    '.kvm__tag:before{content:"";width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.75)}',
    '.kvm__tag--off{background:rgb(' + GOLD + ');color:rgb(26,26,26)}',
    '.kvm__tag--off:before{display:none}',
    '.kvm__rating{display:flex;align-items:center;gap:6px;font-size:15px;font-weight:600;color:rgb(' + BROWN + ');margin-bottom:6px}',
    '.kvm__stars{color:rgb(246,183,22);letter-spacing:1px;font-size:20px;line-height:1}',
    '.kvm__price{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px}',
    '.kvm__sale{font-size:24px;font-weight:700;color:rgb(' + BROWN + ')}',
    '.kvm__mrp{font-size:15px;color:#8b7f78;text-decoration:line-through}',
    '.kvm__tax{font-size:12px;color:#8b7f78}',
    /* body */
    '.kvm__scroll{overflow:auto;flex:1;overscroll-behavior:contain}',
    '.kvm__body{padding:6px 30px 22px}',
    '.kvm__opt{border:0;padding:0;margin:18px 0 0}',
    '.kvm__opt legend,.kvm__qtyrow>span{padding:0;margin-bottom:10px;display:flex;align-items:baseline;gap:10px}',
    '.kvm__lbl{font-family:var(--font-heading-family,Lato),sans-serif;font-size:19px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;color:rgb(' + BROWN + ')}',
    '.kvm__selected{font-size:13px;color:#8b7f78}',
    '.kvm__values{display:flex;flex-wrap:wrap;gap:10px}',
    '.kvm__val{position:relative;min-width:66px;min-height:46px;padding:8px 18px;border-radius:8px;border:1px solid rgb(' + BROWN + ');background:transparent;color:rgb(' + BROWN + ');font:inherit;font-size:16px;letter-spacing:.02em;line-height:1.15;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;transition:background .15s,color .15s}',
    '.kvm__val small{font-size:11px;font-weight:700;color:rgb(192,57,43)}',
    '.kvm__val small.p{font-weight:500;color:#8b7f78}',
    '.kvm__val:hover{background:rgba(' + BROWN + ',.08)}',
    '.kvm__val[aria-checked="true"]{background:rgb(' + BROWN + ');color:#fff}',
    '.kvm__val[aria-checked="true"] small{color:rgba(255,255,255,.88)}',
    '.kvm__val.is-soldout{color:#a39890;border-color:#c9beb6;border-style:dashed;background:transparent}',
    '.kvm__val.is-soldout small{color:#a39890}',
    '.kvm__val:focus-visible,.kvm__atc:focus-visible,.kvm__close:focus-visible,.kvm__qty button:focus-visible{outline:2px solid rgb(' + GOLD + ');outline-offset:2px}',
    '.kvm__qtyrow{display:flex;align-items:center;justify-content:space-between;margin-top:22px}',
    '.kvm__qtyrow>span{margin:0}',
    '.kvm__qty{display:inline-flex;align-items:center;border:1px solid rgba(' + BROWN + ',.45);border-radius:8px;background:#fff;height:44px;box-shadow:0 0 0 3px rgba(' + BROWN + ',.08)}',
    '.kvm__qty button{width:42px;height:42px;border:0;background:none;font-size:20px;cursor:pointer;color:rgb(' + BROWN + ')}',
    '.kvm__qty button:disabled{color:#c9beb6;cursor:default}',
    '.kvm__qty input{width:44px;text-align:center;border:0;font:inherit;font-size:16px;background:none;-moz-appearance:textfield;color:rgb(26,26,26)}',
    '.kvm__qty input::-webkit-inner-spin-button{-webkit-appearance:none}',
    '.kvm__stock{display:none;align-items:center;gap:8px;font-size:13px;margin-top:12px;color:#b06a10;font-weight:500}',
    '.kvm__stock.is-low,.kvm__stock.is-out{display:flex}',
    '.kvm__stock.is-out{color:#c0392b}',
    '.kvm__dot{width:8px;height:8px;border-radius:50%;background:currentColor}',
    '.kvm__ship{margin-top:20px;background:rgba(255,255,255,.75);border-radius:10px;padding:12px 14px;font-size:14px;color:#5d514b}',
    '.kvm__ship b{color:rgb(' + BROWN + ');font-weight:700}',
    '.kvm__bar{height:8px;border-radius:999px;background:rgba(' + BROWN + ',.15);margin-top:8px;overflow:hidden}',
    '.kvm__bar i{display:block;height:100%;width:0;background:rgb(' + BROWN + ');border-radius:999px;transition:width .4s ease}',
    /* footer */
    '.kvm__footer{padding:26px 30px 18px;border-top:1px solid rgba(' + BROWN + ',.18);box-shadow:0 -8px 20px rgba(60,40,10,.05)}',
    '.kvm__atc{position:relative;width:100%;height:56px;border:0;border-radius:999px;background:rgb(' + BROWN + ');color:#fff;font:inherit;font-size:17px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;transition:background .2s,transform .1s}',
    '.kvm__atc:hover{background:#951515}',
    '.kvm__atc:active{transform:scale(.99)}',
    '.kvm__atc:disabled{background:#c9c1b4;cursor:not-allowed}',
    '.kvm__atc.is-loading{pointer-events:none}',
    '.kvm__atc.is-loading span{opacity:0}',
    '.kvm__atc.is-loading:after{content:"";position:absolute;width:20px;height:20px;border:2px solid rgba(255,255,255,.4);border-top-color:#fff;border-radius:50%;animation:kvmSpin .7s linear infinite}',
    '.kvm__atc.is-done{background:#2e7d4f}',
    '@keyframes kvmSpin{to{transform:rotate(360deg)}}',
    '.kvm__details{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:12px;font-size:14px;color:rgb(' + BROWN + ');text-decoration:none}',
    '.kvm__details svg{width:14px;height:14px;transition:transform .2s}',
    '.kvm__details:hover svg{transform:translateX(3px)}',
    '.kvm__err{color:#c0392b;font-size:13px;margin-top:8px;display:none;text-align:center}',
    /* ---------- mobile bottom sheet ---------- */
    '@media (max-width:767px){',
    '.kvm__panel{left:0;right:0;top:auto;bottom:0;width:100%;max-height:92vh;max-height:92dvh;border-radius:20px 20px 0 0;transform:translateY(100%);opacity:1;transition:transform .36s cubic-bezier(.22,.9,.24,1)}',
    '.kvm.is-visible .kvm__panel{transform:translateY(0)}',
    '.kvm.is-dragging .kvm__panel{transition:none}',
    '.kvm__handle{display:block;flex:0 0 auto;padding:10px 0 2px;touch-action:none;cursor:grab}',
    '.kvm__handle:before{content:"";display:block;width:42px;height:5px;border-radius:999px;background:rgba(0,0,0,.18);margin:0 auto}',
    '.kvm__close{top:14px;right:12px;width:36px;height:36px}',
    '.kvm__close svg{width:13px;height:13px}',
    '.kvm__top{padding:10px 56px 14px 16px;gap:12px}',
    '.kvm__thumb{flex-basis:84px;width:84px;height:94px}',
    '.kvm__title{font-size:20px}',
    '.kvm__tag{font-size:10px;padding:3px 9px}',
    '.kvm__stars{font-size:15px}.kvm__rating{font-size:13px}',
    '.kvm__sale{font-size:20px}',
    '.kvm__body{padding:4px 16px 18px}',
    '.kvm__values{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}',
    '.kvm__val{min-width:0;padding:8px 6px;font-size:14px}',
    '.kvm__footer{padding:14px 16px calc(12px + env(safe-area-inset-bottom))}',
    '.kvm__atc{height:52px;font-size:15px}',
    '}',
    '.kvm.is-soldout .kvm__qtyrow,.kvm.is-soldout .kvm__ship,.kvm.is-soldout .kvm__stock{display:none!important}',
    '.kvm__atc.is-notify{background:rgb(' + BROWN + ')}',
    '.kvm__opt legend{width:100%}',
    '.kvm__opt legend .kvm__sg{margin-left:auto;font-family:var(--font-body-family,Lato),sans-serif}',
    '.kvm__ship.is-ladder{background:none;padding:0}',
    '.kvm__values .kvm__val{width:104px;min-width:0;padding:8px 6px 9px;gap:3px;justify-content:flex-start;font-size:14px;background:#fff;border-color:rgba(' + BROWN + ',.35)}',
    '.kvm__sw{display:flex;align-items:center;justify-content:center;width:72px;height:72px;border-radius:8px;overflow:hidden;background:#fff;margin-bottom:3px}',
    '.kvm__sw img{width:100%;height:100%;object-fit:cover;transform-origin:center bottom;transition:transform .2s}',
    '.kvm__values .kvm__val[aria-checked="true"]{background:rgba(' + BROWN + ',.08);color:rgb(' + BROWN + ');border:2px solid rgb(' + BROWN + ');padding:7px 5px 8px}',
    '.kvm__values .kvm__val[aria-checked="true"] small{color:rgb(' + BROWN + ')}',
    '.kvm__values .kvm__val[aria-checked="true"] small.p{color:#8b7f78}',
    '.kvm__values .kvm__val[aria-checked="true"]>span:not(.kvm__sw){font-weight:700}',
    '.kvm__values .kvm__val.is-soldout .kvm__sw{opacity:.45;filter:grayscale(1)}',
    '@media (max-width:767px){.kvm__values{grid-template-columns:repeat(3,minmax(0,1fr))!important}.kvm__values .kvm__val{width:auto}.kvm__sw{width:100%;height:auto;aspect-ratio:1/1;max-width:84px}}',
    '.kvm.is-select .kvm__qtyrow,.kvm.is-select .kvm__ship,.kvm.is-select .kvm__notify{display:none!important}',
    '.kvm__atc.is-notify:hover{background:rgb(' + GOLD + ')}',
    '.kvm__atc.is-subscribed,.kvm__atc.is-subscribed:disabled{background:#2e7d4f;cursor:default}',
    'html.kvm-lock,html.kvm-lock body{overflow:hidden!important}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kvm-css'; st.textContent = css; document.head.appendChild(st);

  /* ------------------------------------------------------------ markup */
  var ICON = {
    close: '<svg viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    arrow: '<svg viewBox="0 0 16 16" fill="none"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  var root = document.createElement('div');
  root.className = 'kvm';
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'kvm-title');
  root.innerHTML =
    '<div class="kvm__backdrop" data-kvm-close></div>' +
    '<div class="kvm__panel">' +
      '<div class="kvm__handle" aria-hidden="true"></div>' +
      '<button type="button" class="kvm__close" data-kvm-close aria-label="Close">' + ICON.close + '</button>' +
      '<div class="kvm__scroll">' +
        '<div class="kvm__top"><div class="kvm__thumb"><img alt=""></div><div class="kvm__head"></div></div>' +
        '<div class="kvm__body"><div class="kvm__pts" aria-live="polite"></div><div class="kvm__opts"></div>' +
          '<div class="kvm__qtyrow"><div class="kvm__qty" role="group" aria-label="Quantity">' +
            '<button type="button" data-q="-1" aria-label="Decrease quantity">−</button><input type="number" min="1" value="1" aria-label="Quantity">' +
            '<button type="button" data-q="1" aria-label="Increase quantity">+</button></div></div>' +
          '<div class="kvm__notify" aria-live="polite"></div>' +
          '<div class="kvm__stock" aria-live="polite"><span class="kvm__dot"></span><span class="kvm__stock-text"></span></div>' +
          '<div class="kvm__ship"><span class="kvm__ship-text"></span><div class="kvm__bar"><i></i></div></div>' +
        '</div>' +
      '</div>' +
      '<div class="kvm__footer">' +
        '<button type="button" class="kvm__atc"><span class="kvm__atc-label"></span></button>' +
        '<div class="kvm__err" role="alert"></div>' +
        '<a class="kvm__details" href="#">View full details ' + ICON.arrow + '</a>' +
      '</div>' +
    '</div>';
  document.body.appendChild(root);

  var $ = function (s) { return root.querySelector(s); };
  var state = null, lastFocus = null;

  function badge(p) {
    var t = (p.title + ' ' + (p.tags || []).join(' ')).toLowerCase();
    if (/induction/.test(t)) return 'Induction friendly';
    if (/triply/.test(t)) return 'Triply steel';
    if (/cast iron/.test(t)) return 'Cast iron';
    if (/hard anodi/.test(t)) return 'Hard anodised';
    return p.product_type || '';
  }

  function headHTML(p, v) {
    var price = cents(v.price), mrp = v.compare_at_price ? cents(v.compare_at_price) : 0;
    var off = mrp > price ? Math.round((mrp - price) / mrp * 100) : 0;
    var r = p.rating && p.rating[1] ? p.rating : null, b = badge(p);
    return '<h2 class="kvm__title" id="kvm-title">' + esc(p.title) + '</h2>' +
      ((b || off) ? '<div class="kvm__tags">' + (b ? '<span class="kvm__tag">' + esc(b) + '</span>' : '') + (off ? '<span class="kvm__tag kvm__tag--off">' + off + '% off</span>' : '') + '</div>' : '') +
      (r ? '<div class="kvm__rating"><span class="kvm__stars" aria-hidden="true">' + '★★★★★'.slice(0, Math.round(r[0])) + '<span style="opacity:.25">' + '★★★★★'.slice(Math.round(r[0])) + '</span></span><span>' + r[0].toFixed(1) + ' (' + r[1] + ')</span></div>' : '') +
      '<div class="kvm__price"><span class="kvm__sale">' + money(price) + '</span>' +
        (off ? '<span class="kvm__mrp">' + money(mrp) + '</span>' : '') + '<span class="kvm__tax">incl. of all taxes</span></div>';
  }

  function swHTML(sw) { return '<span class="kvm__sw" aria-hidden="true"><img src="' + img(sw.src, 160) + '" alt="" loading="lazy" style="transform:scale(' + sw.scale + ')"></span>'; }
  function variantFor(p, sel) {
    return p.variants.filter(function (v) { return sel.every(function (val, i) { return (v.options || [v.title])[i] === val; }); })[0];
  }
  function availableWith(p, sel, idx, val) {
    var s = sel.slice(); s[idx] = val;
    return p.variants.some(function (v) { return v.available && s.every(function (x, i) { return (v.options || [v.title])[i] === x; }); });
  }
  // "Best value" = lowest price per unit when an option value carries a measurable size (L, ml, pc, cm-sets...)
  /* "Best value" option: lowest price per unit of size (litres, pieces, tiers, cm, 6x2 = 12 ...).
   * If the option names have no measurable size, the option with the biggest discount wins. */
  function unitSize(val) {
    var t = String(val).toLowerCase().replace(/,/g, '');
    var x = t.match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)/);
    if (x) return parseFloat(x[1]) * parseFloat(x[2]);
    var m = t.match(/(\d+(?:\.\d+)?)\s*(ml|l|ltr|litres?|liters?|pcs?|pieces?|tiers?|cm|mm|inch(?:es)?|g|gm|kg)?\b/);
    if (!m) return 0;
    var n = parseFloat(m[1]);
    if (m[2] === 'ml' || m[2] === 'g' || m[2] === 'gm' || m[2] === 'mm') n = n / 1000;
    return n;
  }
  function bestValue(p) {
    if ((p.options || []).length !== 1 || p.variants.length < 2) return null;
    var av = p.variants.filter(function (v) { return v.available; });
    if (av.length < 2) return null;
    var name = function (v) { return (v.options || [v.title])[0]; };
    var sized = av.map(function (v) { return { v: v, u: unitSize(name(v)), pr: cents(v.price) }; });
    var distinct = {}; sized.forEach(function (x) { distinct[x.u] = 1; });
    if (sized.every(function (x) { return x.u > 0; }) && Object.keys(distinct).length > 1) {
      sized.sort(function (a, b) { return (a.pr / a.u - b.pr / b.u) || (b.u - a.u); });
      return name(sized[0].v);
    }
    var disc = av.map(function (v) { var c = cents(v.compare_at_price), pr = cents(v.price); return { v: v, d: c > pr ? (c - pr) / c : 0, save: c > pr ? c - pr : 0 }; });
    disc.sort(function (a, b) { return (b.d - a.d) || (b.save - a.save); });
    return disc[0].d > 0 && (disc[0].d - disc[1].d > 0.005 || disc[0].save > disc[1].save) ? name(disc[0].v) : null;
  }

  /* product swatch for an option value: the option's own photo, or the main photo scaled by relative size */
  function swatch(p, idx, val) {
    var vs = p.variants.filter(function (x) { return (x.options || [x.title])[idx] === val; });
    var own = vs.filter(function (x) { return x.featured_image; })[0];
    var src = own ? own.featured_image : p.images[0], scale = 1;
    var shared = !own || p.variants.every(function (x) { return !x.featured_image || x.featured_image === own.featured_image; });
    if (shared) {
      var vals = []; p.variants.forEach(function (x) { var o = (x.options || [x.title])[idx]; if (vals.indexOf(o) < 0) vals.push(o); });
      var sizes = vals.map(unitSize), mx = Math.max.apply(null, sizes), mn = Math.min.apply(null, sizes);
      if (sizes.every(function (z) { return z > 0; }) && mx > mn) scale = 0.6 + 0.4 * (unitSize(val) - mn) / (mx - mn);
    }
    return { src: src, scale: Math.round(scale * 100) / 100, own: !shared };
  }

  function render() {
    var p = state.p, v = variantFor(p, state.sel) || p.variants[0];
    state.v = v;
    $('.kvm__head').innerHTML = headHTML(p, v);
    var src = v.featured_image ? v.featured_image : p.images[0];
    var th = $('.kvm__thumb img'); th.src = img(src, 260); th.alt = p.title;

    // options
    var single = (p.options || []).length === 1, best = bestValue(p);
    var hasOpts = !(p.variants.length === 1 && /default title/i.test(p.variants[0].title));
    $('.kvm__opts').innerHTML = !hasOpts ? '' : (p.options || []).map(function (name, i) {
      var vals = []; p.variants.forEach(function (x) { var o = (x.options || [x.title])[i]; if (vals.indexOf(o) < 0) vals.push(o); });
      var sg = i === 0 && window.KraftSizeGuide ? window.KraftSizeGuide.link(p.handle, 'kvm__sg').replace('data-sg-open=', 'data-sg-sel="' + v.id + '" data-sg-open=') : '';
      return '<fieldset class="kvm__opt"><legend><span class="kvm__lbl">' + esc(name) + '</span><span class="kvm__selected">' + esc(state.sel[i]) + ' selected</span>' + sg + '</legend>' +
        '<div class="kvm__values" role="radiogroup" aria-label="' + esc(name) + '">' +
        vals.map(function (val) {
          var ok = availableWith(p, state.sel, i, val);
          var vv = single ? p.variants.filter(function (x) { return (x.options || [x.title])[0] === val; })[0] : null;
          var sub = !ok ? '<small>Sold out</small>' : (best === val ? '<small>Best value</small>' : (vv && vals.length > 1 ? '<small class="p">' + money(cents(vv.price)) + '</small>' : ''));
          return '<button type="button" role="radio" class="kvm__val' + (ok ? '' : ' is-soldout') + '" data-i="' + i + '" data-v="' + esc(val) + '" aria-checked="' + (state.sel[i] === val) + '"' + (ok ? '' : ' aria-label="' + esc(val) + ' – sold out"') + '>' +
            swHTML(swatch(p, i, val)) + '<span>' + esc(val) + '</span>' + sub + '</button>';
        }).join('') + '</div></fieldset>';
    }).join('');

    // stock: only shown when it matters (low or sold out)
    var stock = $('.kvm__stock'), stx = $('.kvm__stock-text');
    stock.classList.remove('is-low', 'is-out');
    if (!v.available) { stock.classList.add('is-out'); stx.textContent = 'This option is sold out – try another'; }
    else if (v.inventory != null && v.inventory > 0 && v.inventory <= LOW_STOCK) { stock.classList.add('is-low'); stx.textContent = 'Only ' + v.inventory + ' left – order soon'; }

    // qty
    var max = v.inventory && v.inventory > 0 ? v.inventory : 99;
    state.qty = Math.min(Math.max(1, state.qty), max);
    $('.kvm__qty input').value = state.qty;
    $('.kvm__qty [data-q="-1"]').disabled = state.qty <= 1;
    $('.kvm__qty [data-q="1"]').disabled = state.qty >= max;

    // free-shipping progress (cart + this selection)
    var price = cents(v.price);
    var after = M.cart().total_price + price * state.qty;
    if (window.KraftCart && window.KraftCart.ladder) {   // same rewards ladder as the cart
      $('.kvm__ship').classList.add('is-ladder');
      $('.kvm__ship').innerHTML = window.KraftCart.ladder(window.KraftCart.cartTotal() + price * state.qty, { withItem: true, cls: 'kc-rw--inline' });
    } else {
      $('.kvm__ship-text').innerHTML = after >= FREE_SHIP ? 'Yay! This order ships <b>free</b>' : 'You\u2019re <b>' + money(FREE_SHIP - after) + '</b> away from free shipping';
      $('.kvm__bar i').style.width = Math.min(100, Math.round(after / FREE_SHIP * 100)) + '%';
    }

    // Vinod Rewards: points this selection earns (x quantity) + what the shopper can do with points
    var VR = window.VinodRewards, ptsEl = $('.kvm__pts');
    if (VR && v.available) {
      var e = VR.earn(price * state.qty), stt = VR.state(), r = VR.rules;
      ptsEl.innerHTML = '<div class="kr-pdp kvm-kr">' + VR.coin + '<span>Earn <b>' + e.online + ' reward points</b> (₹' + e.online + ') paying online · ' + e.cod + ' on COD<small>' +
        (stt ? 'You have ' + stt.balance + ' points' + (stt.balance >= r.minRedeem ? ' – use them in the cart' : '') : 'Join free for ' + r.welcome + ' welcome points') +
        '</small></span><button type="button" data-kr-how>How it works</button></div>';
    } else ptsEl.innerHTML = '';

    // sold out: back-in-stock signup instead of add to cart
    var N = window.KraftNotify, atc = $('.kvm__atc'), sub = N && !v.available ? N.find(v.id) : null;
    root.classList.toggle('is-soldout', !v.available);
    $('.kvm__notify').innerHTML = (!v.available && N) ? N.html({ variant: v.id, product: p.title, option: hasOpts ? v.title : '', inModal: true }) : '';
    atc.classList.toggle('is-notify', !v.available && !sub);
    atc.classList.toggle('is-subscribed', !!sub);

    // CTA
    atc.disabled = v.available ? false : (!N || !!sub);
    $('.kvm__atc-label').innerHTML = v.available ? 'Add to cart&nbsp;&nbsp;' + money(price * state.qty)
      : (sub ? '\u2713 You\u2019re on the list' : (N ? 'Notify me when available' : 'Sold out'));
    // select-only mode (e.g. bundle "Change"): confirm the option instead of adding to cart
    root.classList.toggle('is-select', !!state.select);
    if (state.select) {
      $('.kvm__notify').innerHTML = '';
      atc.classList.remove('is-notify', 'is-subscribed');
      atc.disabled = !v.available;
      $('.kvm__atc-label').innerHTML = v.available ? (state.select.label || 'Select this option') + '&nbsp;&nbsp;' + money(price) : 'Sold out \u2013 choose another option';
    }
    $('.kvm__details').href = '/products/' + p.handle + '?variant=' + v.id;
    $('.kvm__err').style.display = 'none';
    if (!state.select && state.announced !== v.id) { state.announced = v.id; document.dispatchEvent(new CustomEvent('kraft:variant-select', { detail: { handle: p.handle, id: v.id, options: v.options || [v.title] } })); }
  }

  /* ------------------------------------------------------------ open / close */
  function open(handle, trigger, variantId, opts) {
    var p = PRODUCTS[handle];
    if (!p) return false;
    var pick = variantId ? p.variants.filter(function (v) { return String(v.id) === String(variantId); })[0] : null;
    var first = pick || p.variants.filter(function (v) { return v.available; })[0] || p.variants[0];
    state = { p: p, sel: (first.options || [first.title]).slice(0, Math.max(1, (p.options || []).length)), qty: 1, img: null, select: opts && opts.onSelect ? opts : null };
    lastFocus = trigger || document.activeElement;
    render();
    root.classList.add('is-open');
    document.documentElement.classList.add('kvm-lock');
    $('.kvm__scroll').scrollTop = 0;
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-visible'); }); });
    setTimeout(function () { var c = root.querySelector('.kvm__val[aria-checked="true"]') || $('.kvm__close'); c.focus({ preventScroll: true }); }, 60);
    return true;
  }
  function close() {
    if (!root.classList.contains('is-open')) return;
    root.classList.remove('is-visible');
    $('.kvm__panel').style.transform = '';
    setTimeout(function () {
      root.classList.remove('is-open');
      document.documentElement.classList.remove('kvm-lock');
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }, 320);
  }

  /* ------------------------------------------------------------ add to cart */
  function notifyMe() {
    var blk = $('.kvm__notify .knm');
    if (!blk || !window.KraftNotify) return;
    if (window.KraftNotify.submit(blk, { product: state.p.title, option: state.v.title })) {
      render();
      var f = $('.kvm__notify .knm'); if (f) f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  function addToCart() {
    var atc = $('.kvm__atc'), v = state.v;
    if (state.select) { if (v && v.available) { var cb = state.select.onSelect; close(); setTimeout(function () { cb(v.id); }, 60); } return; }
    if (v && !v.available) { notifyMe(); return; }
    if (!v || !v.available) return;
    atc.classList.add('is-loading');
    var sections = [];
    document.documentElement.dispatchEvent(new CustomEvent('cart:grouped-sections', { bubbles: true, detail: { sections: sections } }));
    var fd = new FormData();
    fd.append('id', v.id); fd.append('quantity', state.qty);
    fd.append('sections', sections.join(',')); fd.append('sections_url', location.pathname);
    fetch('/cart/add', { method: 'POST', body: fd, headers: { 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/javascript' } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        atc.classList.remove('is-loading');
        if (res.status) { var e = $('.kvm__err'); e.textContent = res.description || res.message; e.style.display = 'block'; return; }
        atc.classList.add('is-done'); $('.kvm__atc-label').textContent = '✓ Added to cart';

        document.dispatchEvent(new CustomEvent('product-ajax:added', { detail: { product: res } }));
        setTimeout(function () {
          close();
          var drawer = document.querySelector('m-cart-drawer');
          setTimeout(function () {
            if (window.KraftCart) { window.KraftCart.open({ added: v.id, qty: state.qty }); }
            else if (drawer && drawer.open) {
              drawer.open();
              try { window.MinimogTheme.Notification.show({ target: drawer.querySelector('m-cart-items'), method: 'prepend', type: 'success', message: window.MinimogStrings.itemAdded, delay: 400 }); } catch (e) {}
            }
            atc.classList.remove('is-done');
          }, 260);
        }, 550);
      })
      .catch(function () { atc.classList.remove('is-loading'); });
  }

  /* ------------------------------------------------------------ events */
  root.addEventListener('click', function (e) {
    if (e.target.closest('[data-kvm-close]')) { close(); return; }
    var val = e.target.closest('.kvm__val');
    if (val) {
      var i = +val.dataset.i; state.sel[i] = val.dataset.v;
      // if the combination does not exist, snap other options to the first available variant with this value
      if (!variantFor(state.p, state.sel) || !variantFor(state.p, state.sel).available) {
        var alt = state.p.variants.filter(function (x) { return x.available && (x.options || [x.title])[i] === val.dataset.v; })[0];
        if (alt) state.sel = (alt.options || [alt.title]).slice(0, state.sel.length);
      }
      render(); var f = root.querySelector('.kvm__val[data-i="' + i + '"][aria-checked="true"]'); if (f) f.focus({ preventScroll: true });
      return;
    }
    var q = e.target.closest('[data-q]');
    if (q) { state.qty += +q.dataset.q; render(); return; }
    if (e.target.closest('[data-knm-undo]')) { window.KraftNotify.unsubscribe(state.v.id); render(); var i2 = $('.kvm__notify .knm__in'); if (i2) i2.focus(); return; }
    if (e.target.closest('.kvm__atc')) addToCart();
  });
  root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.classList.contains('knm__in')) { e.preventDefault(); notifyMe(); } });
  root.addEventListener('input', function (e) { if (e.target.classList.contains('knm__in')) { e.target.classList.remove('is-bad'); var er = $('.kvm__notify .knm__err'); if (er) er.style.display = 'none'; } });
  $('.kvm__qty input').addEventListener('change', function () { state.qty = parseInt(this.value, 10) || 1; render(); });
  document.addEventListener('keydown', function (e) {
    if (!root.classList.contains('is-open')) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'Tab') { // keep focus inside the dialog
      var f = Array.prototype.filter.call(root.querySelectorAll('button:not([disabled]),a[href],input'), function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && document.activeElement.classList.contains('kvm__val')) {
      var sib = Array.prototype.slice.call(document.activeElement.parentNode.children);
      var n = sib[(sib.indexOf(document.activeElement) + (e.key === 'ArrowRight' ? 1 : -1) + sib.length) % sib.length];
      n.click();
    }
  });
  mq.addEventListener && mq.addEventListener('change', function () { if (state && root.classList.contains('is-open')) render(); });

  // swipe down to close (mobile sheet)
  var panel = $('.kvm__panel'), startY = null, dy = 0;
  panel.addEventListener('touchstart', function (e) {
    if (!mq.matches) return;
    var onHandle = e.target.closest('.kvm__handle');
    if (!onHandle && $('.kvm__scroll').scrollTop > 0) return;
    if (e.target.closest('.kvm__footer, .kvm__val, .kvm__qty')) return;
    startY = e.touches[0].clientY; dy = 0; root.classList.add('is-dragging');
  }, { passive: true });
  panel.addEventListener('touchmove', function (e) {
    if (startY == null) return;
    dy = Math.max(0, e.touches[0].clientY - startY);
    panel.style.transform = 'translateY(' + dy + 'px)';
  }, { passive: true });
  panel.addEventListener('touchend', function () {
    if (startY == null) return;
    root.classList.remove('is-dragging'); startY = null;
    if (dy > 110) close(); else panel.style.transform = '';
  });

  // Intercept "Select options" and card add-to-cart buttons before the theme's quick view.
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.quick-add__submit, [data-kvm-open]');
    if (!b) return;
    var h = b.dataset.productHandle || ((b.dataset.productUrl || (b.closest('.card-wrapper') && (b.closest('.card-wrapper').querySelector('a[href*="/products/"]') || {}).getAttribute && b.closest('.card-wrapper').querySelector('a[href*="/products/"]').getAttribute('href')) || '').split('/products/')[1] || '').split(/[?#]/)[0];
    if (!h || !PRODUCTS[h]) return;
    e.preventDefault(); e.stopImmediatePropagation();
    open(h, b);
  }, true);

  /* add a variant straight to the cart (used by the sticky bar) and open the cart drawer */
  function addVariant(id, qty, btn) {
    var sections = [];
    document.documentElement.dispatchEvent(new CustomEvent('cart:grouped-sections', { bubbles: true, detail: { sections: sections } }));
    var fd = new FormData();
    fd.append('id', id); fd.append('quantity', qty || 1);
    fd.append('sections', sections.join(',')); fd.append('sections_url', location.pathname);
    if (btn) btn.classList.add('is-loading');
    return fetch('/cart/add', { method: 'POST', body: fd, headers: { 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/javascript' } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (btn) btn.classList.remove('is-loading');
        if (res.status) return res;

        var drawer = document.querySelector('m-cart-drawer');
        if (window.KraftCart) window.KraftCart.open({ added: id, qty: qty || 1 });
        else if (drawer && drawer.open) drawer.open();
        return res;
      })
      .catch(function () { if (btn) btn.classList.remove('is-loading'); });
  }

  window.KraftVariantModal = { swatch: swatch, open: open, close: close, add: addVariant, products: PRODUCTS, bestValue: bestValue };
})();
