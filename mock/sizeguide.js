/* Vinod — variant size guide with add-to-cart (mockup).
 * One row per option: size / capacity, a relative-size bar, how many people it serves (the store's own
 * capacity -> people map), weight (variant weight from the store), price, and an Add button.
 * Opened from a "Size guide" link next to the option name on product pages and in the variant modal. */
(function () {
  'use strict';
  var VM = window.KraftVariantModal, M = window.KraftMock;
  if (!VM || !M) return;
  var P = VM.products, BROWN = '183,28,28', GOLD = '183,28,28', CREAM = '253,245,243';

  // capacity / size -> servings, from the guidance in Vinod's own menu (kadai, pressure cookers, pots)
  function servesNum(n, unit) {
    if (unit === 'cm') { if (n <= 20) return '1–2 People'; if (n <= 22) return '2–3 People'; if (n <= 24) return '3–4 People'; if (n <= 26) return '3–5 People'; if (n <= 28) return '5–6 People'; return '6–8 People'; }
    if (unit === 'l') { if (n <= 2) return '1–2 People'; if (n <= 2.5) return '2–3 People'; if (n <= 4) return '2–4 People'; if (n <= 5) return '4–5 People'; if (n <= 7) return '4–6 People'; return '6–10 People'; }
    return '';
  }
  function cents(x) { return Math.round(parseFloat(x || 0) * 100); }
  function money(c) { return '₹' + Math.round(c / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(src, w) { if (!src) return ''; src = src.replace(/^https?:/, 'https:'); return src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }
  function isDef(p) { return p.variants.length === 1 && /default title/i.test(p.variants[0].title); }
  function serves(t) { var m = String(t).toLowerCase().match(/(\d+(?:\.\d+)?)\s*(cm|l|ltr|litre|liter|ml)\b/); if (!m) return ''; var n = parseFloat(m[1]), u = m[2] === 'cm' ? 'cm' : 'l'; if (m[2] === 'ml') n = n / 1000; return servesNum(n, u); }
  function weight(g) { return !g ? '' : g >= 1000 ? (g / 1000).toFixed(g % 1000 ? 2 : 0).replace(/0$/, '') + ' kg' : g + ' g'; }
  function size(t) {   // comparable size number (litres, cm, tiers, pieces, 6x2 = 12)
    var s = String(t).toLowerCase(), x = s.match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)/);
    if (x) return parseFloat(x[1]) * parseFloat(x[2]);
    var m = s.match(/(\d+(?:\.\d+)?)\s*(ml|l|ltr|cm|mm|pc|pcs|tier|no|inch)?/); if (!m) return 0;
    var n = parseFloat(m[1]); return m[2] === 'ml' || m[2] === 'mm' ? n / 1000 : n;
  }
  function has(p) { return !!p && !isDef(p) && p.variants.length > 1; }

  /* ---------------------------------------------------------------- styles */
  var css = [
    '.ksg{position:fixed;inset:0;z-index:2147483100;display:none;font-family:var(--font-body-family,Lato),sans-serif;color:rgb(26,26,26)}',
    '.ksg.is-open{display:block}',
    '.ksg-bg{position:absolute;inset:0;background:rgba(17,12,6,.5);opacity:0;transition:opacity .25s}',
    '.ksg.is-in .ksg-bg{opacity:1}',
    '.ksg-p{position:absolute;left:50%;top:50%;width:min(860px,calc(100vw - 48px));max-height:min(88vh,760px);display:flex;flex-direction:column;background:rgb(' + CREAM + ');border-radius:20px;box-shadow:0 24px 80px rgba(40,25,5,.3);transform:translate(-50%,-46%) scale(.97);opacity:0;transition:transform .3s cubic-bezier(.2,.8,.2,1),opacity .25s;overflow:hidden}',
    '.ksg.is-in .ksg-p{transform:translate(-50%,-50%) scale(1);opacity:1}',
    '.ksg-h{display:flex;gap:14px;align-items:center;padding:18px 70px 16px 24px;border-bottom:1px solid rgba(' + BROWN + ',.18)}',
    '.ksg-h img{width:64px;height:64px;border-radius:10px;object-fit:cover;background:#fff;border:1px solid rgba(' + BROWN + ',.15);flex:0 0 64px}',
    '.ksg-h small{display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8b7f78;font-weight:600}',
    '.ksg-h h2{margin:2px 0 0;font-family:var(--font-heading-family,Lato),sans-serif;font-weight:400;font-size:24px;line-height:1.15;color:rgb(' + BROWN + ');display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.ksg-x{position:absolute;top:16px;right:16px;width:42px;height:42px;border-radius:50%;border:0;background:rgba(' + BROWN + ',.12);color:rgb(' + BROWN + ');cursor:pointer;display:flex;align-items:center;justify-content:center}',
    '.ksg-x svg{width:14px;height:14px}',
    '.ksg-b{overflow:auto;flex:1;padding:6px 24px 10px;overscroll-behavior:contain}',
    '.ksg-t{width:100%;border-collapse:separate;border-spacing:0 8px;font-size:14px}',
    '.ksg-t th{text-align:left;font-size:11.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#8b7f78;padding:8px 10px 0}',
    '.ksg-t td{background:#fff;padding:12px 10px;vertical-align:middle;border-top:1px solid #f1e4e1;border-bottom:1px solid #f1e4e1}',
    '.ksg-t td:first-child{border-left:1px solid #f1e4e1;border-radius:10px 0 0 10px;padding-left:14px}',
    '.ksg-t td:last-child{border-right:1px solid #f1e4e1;border-radius:0 10px 10px 0;text-align:right;padding-right:12px}',
    '.ksg-t tr.is-cur td{background:rgba(' + GOLD + ',.1);border-color:rgba(' + GOLD + ',.6)}',
    '.ksg-t tr.is-out td{background:#faf8f5;color:#8b8580}',
    '.ksg-opt{font-weight:700;font-size:15px;color:rgb(26,26,26)}',
    '.ksg-tags{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}',
    '.ksg-tag{font-size:10px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;border-radius:999px;padding:2px 7px;background:#eee;color:#555}',
    '.ksg-tag--best{background:#2e9d50;color:#fff}',
    '.ksg-tag--cur{background:rgb(' + BROWN + ');color:#fff}',
    '.ksg-tag--out{background:#f3e3d0;color:#a35a00}',
    '.ksg-tag--low{background:#fff1dc;color:#b06a10}',
    '.ksg-bar{display:block;width:120px;height:8px;border-radius:999px;background:#f1e4e1;overflow:hidden}',
    '.ksg-bar i{display:block;height:100%;border-radius:999px;background:rgb(' + GOLD + ')}',
    '.ksg-sv{white-space:nowrap}',
    '.ksg-px b{display:block;font-weight:700;font-size:15px;white-space:nowrap}',
    '.ksg-px s{font-size:12px;color:#8b8580}',
    '.ksg-add{min-width:96px;height:40px;padding:0 16px;border-radius:999px;border:0;background:rgb(' + GOLD + ');color:#fff;font:inherit;font-size:13.5px;font-weight:700;letter-spacing:.03em;cursor:pointer;transition:background .2s;white-space:nowrap}',
    '.ksg-add:hover{background:rgb(' + BROWN + ')}',
    '.ksg-add--n{background:#fff;color:rgb(' + BROWN + ');border:1.5px solid rgb(' + BROWN + ')}',
    '.ksg-add--n:hover{background:rgb(' + BROWN + ');color:#fff}',
    '.ksg-add.is-busy{opacity:.6;pointer-events:none}',
    '.ksg-notes{list-style:none;margin:6px 0 4px;padding:12px 14px;background:#fff;border-radius:10px;border:1px dashed rgba(' + BROWN + ',.3);font-size:12.5px;color:#6b5f58;line-height:1.5}',
    '.ksg-notes li+li{margin-top:3px}',
    '.ksg-notes b{color:rgb(26,26,26)}',
    '.ksg-f{padding:12px 24px 16px;border-top:1px solid rgba(' + BROWN + ',.15);display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:13px;color:#6b5f58}',
    '.ksg-f a{color:rgb(' + BROWN + ');font-weight:600}',
    '.ksg-link{display:inline-flex;align-items:center;gap:6px;border:0;background:none;padding:0;font:inherit;font-size:13.5px;font-weight:600;color:rgb(' + BROWN + ');text-decoration:underline;text-underline-offset:3px;cursor:pointer;white-space:nowrap}',
    '.ksg-link svg{width:18px;height:18px}',
    '.ksg-pdp{display:inline-flex;margin-left:auto;padding-left:12px}',
    '.ksg-row{display:flex!important;align-items:center;flex-wrap:wrap;row-gap:6px}',
    '@media (max-width:767px){',
    '.ksg-p{left:0;right:0;top:auto;bottom:0;width:100%;max-height:90vh;max-height:90dvh;border-radius:20px 20px 0 0;transform:translateY(100%);opacity:1;transition:transform .34s cubic-bezier(.22,.9,.24,1)}',
    '.ksg.is-in .ksg-p{transform:none}',
    '.ksg-h{padding:16px 60px 12px 16px}.ksg-h img{width:52px;height:52px;flex-basis:52px}.ksg-h h2{font-size:19px}',
    '.ksg-x{top:12px;right:12px;width:36px;height:36px}',
    '.ksg-b{padding:4px 12px 8px}',
    '.ksg-t thead{display:none}',
    '.ksg-t,.ksg-t tbody{display:block}',
    '.ksg-t tr{display:grid;grid-template-columns:1fr auto;grid-template-areas:"o p" "m a";gap:6px 10px;background:#fff;border:1px solid #f1e4e1;border-radius:12px;padding:12px;margin-bottom:8px}',
    '.ksg-t tr.is-cur{background:rgba(' + GOLD + ',.1);border-color:rgba(' + GOLD + ',.6)}',
    '.ksg-t tr.is-out{background:#faf8f5}',
    '.ksg-t td{display:block;padding:0!important;border:0!important;background:none!important;border-radius:0!important;text-align:left!important}',
    '.ksg-t td.c-o{grid-area:o}.ksg-t td.c-p{grid-area:p;text-align:right!important}.ksg-t td.c-a{grid-area:a;align-self:end}',
    '.ksg-t td.c-m{grid-area:m;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;font-size:12.5px;color:#6b5f58}',
    '.ksg-t td.c-bar,.ksg-t td.c-s,.ksg-t td.c-w{display:none}',
    '.ksg-bar{width:90px}',
    '.ksg-f{padding:10px 16px calc(12px + env(safe-area-inset-bottom));flex-direction:column;align-items:flex-start}',
    '}',
    '@media (min-width:768px){.ksg-t td.c-m{display:none}}',
    'html.ksg-lock,html.ksg-lock body{overflow:hidden!important}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var RULER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="2.5" y="7.5" width="19" height="9" rx="1.5"/><path d="M6.5 7.5v3M10 7.5v4.5M13.5 7.5v3M17 7.5v4.5" stroke-linecap="round"/></svg>';
  var CLOSE = '<svg viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

  /* ---------------------------------------------------------------- dialog */
  var root = document.createElement('div');
  root.className = 'ksg'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'ksg-title');
  document.body.appendChild(root);
  var cur = null, lastFocus = null;

  function render() {
    var p = cur.p, opt = (p.options || ['Size']).join(' / ');
    var best = VM.bestValue ? VM.bestValue(p) : null;
    var rows = p.variants.map(function (v) { return { v: v, s: size(v.title), sv: serves((v.options || [v.title])[0]), w: v.grams || 0 }; });
    var maxS = Math.max.apply(null, rows.map(function (r) { return r.s; })), showBar = rows.every(function (r) { return r.s > 0; }) && maxS > 0;
    var showS = rows.some(function (r) { return r.sv; }), showW = rows.some(function (r) { return r.w; });
    if (showBar) rows.sort(function (a, b) { return a.s - b.s; });
    var body = rows.map(function (r) {
      var v = r.v, pr = cents(v.price), cmp = cents(v.compare_at_price), isCur = String(v.id) === String(cur.selected);
      var name = (v.options || [v.title]).join(' / ');
      var tags = (isCur ? '<span class="ksg-tag ksg-tag--cur">Selected</span>' : '') + (best === (v.options || [v.title])[0] && v.available ? '<span class="ksg-tag ksg-tag--best">Best value</span>' : '') +
        (!v.available ? '<span class="ksg-tag ksg-tag--out">Sold out</span>' : (v.inventory > 0 && v.inventory <= 5 ? '<span class="ksg-tag ksg-tag--low">Only ' + v.inventory + ' left</span>' : ''));
      var bar = showBar ? '<span class="ksg-bar" aria-hidden="true"><i style="width:' + Math.max(8, Math.round(r.s / maxS * 100)) + '%"></i></span>' : '';
      var meta = (r.sv ? '<span>👥 ' + esc(r.sv) + '</span>' : '') + (r.w ? '<span>⚖️ ' + weight(r.w) + '</span>' : '') + bar;
      return '<tr class="' + (isCur ? 'is-cur' : '') + (v.available ? '' : ' is-out') + '">' +
        '<td class="c-o"><div class="ksg-opt">' + esc(name) + '</div>' + (tags ? '<div class="ksg-tags">' + tags + '</div>' : '') + '</td>' +
        (showBar ? '<td class="c-bar">' + bar + '</td>' : '') +
        (showS ? '<td class="c-s ksg-sv">' + (r.sv ? esc(r.sv) : '—') + '</td>' : '') +
        (showW ? '<td class="c-w">' + (r.w ? weight(r.w) : '—') + '</td>' : '') +
        '<td class="c-m">' + meta + '</td>' +
        '<td class="c-p ksg-px"><b>' + money(pr) + '</b>' + (cmp > pr ? '<s>' + money(cmp) + '</s>' : '') + '</td>' +
        '<td class="c-a">' + (v.available
          ? '<button type="button" class="ksg-add" data-sg-add="' + v.id + '" aria-label="Add ' + esc(name) + ' to cart">Add to cart</button>'
          : '<button type="button" class="ksg-add ksg-add--n" data-sg-notify="' + v.id + '" aria-label="Get notified when ' + esc(name) + ' is back">Notify me</button>') + '</td></tr>';
    }).join('');
    var head = '<tr><th>' + esc(opt) + '</th>' + (showBar ? '<th>Relative size</th>' : '') + (showS ? '<th>Serves</th>' : '') + (showW ? '<th>Weight</th>' : '') + '<th class="c-m"></th><th>Price</th><th></th></tr>';
    var t = rows.map(function (r) { return String(r.v.title).toLowerCase(); }).join(' ');
    var notes = [];
    if (/\d\s*(l|ltr|ml)\b/.test(t)) notes.push('<b>Capacity</b> is how much the vessel holds when filled to the brim. For cooking, plan on using about two-thirds of it.');
    if (/\d\s*cm\b/.test(t)) notes.push('<b>Size in cm</b> is the diameter across the top rim.');
    if (showS) notes.push('<b>Serves</b> is Kraft’s guide for everyday family cooking.');
    if (showW) notes.push('<b>Weight</b> is the approximate product weight.');
    root.innerHTML = '<div class="ksg-bg" data-sg-close></div><div class="ksg-p"><button type="button" class="ksg-x" data-sg-close aria-label="Close size guide">' + CLOSE + '</button>' +
      '<div class="ksg-h"><img src="' + esc(img(p.images[0], 160)) + '" alt=""><div><small>Size guide</small><h2 id="ksg-title">' + esc(p.title) + '</h2></div></div>' +
      '<div class="ksg-b"><table class="ksg-t"><thead>' + head + '</thead><tbody>' + body + '</tbody></table>' +
      (notes.length ? '<ul class="ksg-notes">' + notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
      '<div class="ksg-f"><span>Not sure which size? <a href="/pages/contact">Ask us</a> and we’ll help you choose.</span><span>Free delivery on orders over ₹500</span></div></div>';
  }
  function open(handle, opts) {
    var p = P[handle]; if (!has(p)) return false;
    opts = opts || {};
    cur = { p: p, selected: opts.selected || null, fromModal: !!opts.fromModal };
    render(); lastFocus = document.activeElement;
    root.classList.add('is-open'); document.documentElement.classList.add('ksg-lock');
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-in'); }); });
    setTimeout(function () { root.querySelector('.ksg-x').focus({ preventScroll: true }); }, 60);
    return true;
  }
  function close(keepLock) {
    root.classList.remove('is-in');
    setTimeout(function () {
      root.classList.remove('is-open');
      if (!keepLock) document.documentElement.classList.remove('ksg-lock'); else document.documentElement.classList.remove('ksg-lock');
      if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    }, 260);
  }
  root.addEventListener('click', function (e) {
    if (e.target.closest('[data-sg-close]')) { close(); return; }
    var a = e.target.closest('[data-sg-add]');
    if (a) {
      a.classList.add('is-busy'); a.textContent = 'Adding…';
      var id = a.getAttribute('data-sg-add');
      close();
      if (cur.fromModal && VM.close) VM.close();
      setTimeout(function () { VM.add(id, 1, null); }, cur.fromModal ? 340 : 120);   // adds and opens the cart with the confirmation
      return;
    }
    var n = e.target.closest('[data-sg-notify]');
    if (n) { var vid = n.getAttribute('data-sg-notify'); close(); setTimeout(function () { VM.open(cur.p.handle, null, vid); }, 280); }
  });
  document.addEventListener('keydown', function (e) {
    if (!root.classList.contains('is-open')) return;
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    if (e.key === 'Tab') {
      var f = Array.prototype.filter.call(root.querySelectorAll('button,a[href]'), function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  }, true);
  window.KraftSizeGuide = { serves: serves, open: open, close: close, has: function (h) { return has(P[h]); }, link: function (h, cls) { return has(P[h]) ? '<button type="button" class="ksg-link ' + (cls || '') + '" data-sg-open="' + esc(h) + '">' + RULER + 'Size guide</button>' : ''; } };

  /* ---------------------------------------------------------------- product page trigger */
  var SEL = '.product__info-container product-form form[data-type="add-to-cart-form"]';
  var f0 = document.querySelector(SEL), handle = f0 && (location.pathname.split('/products/')[1] || '').split(/[/?#]/)[0];
  function selectedId() {
    var f = document.querySelector(SEL) || f0, inp = f && f.querySelector('input[name="id"]');
    return (inp && inp.value) || new URLSearchParams(location.search).get('variant');
  }
  function mountPdp() {
    if (!handle || !has(P[handle])) return;
    var picker = document.querySelector('.product__info-container variant-selects');
    if (!picker || picker.querySelector('.ksg-pdp')) return;
    var lg = picker.querySelector('fieldset legend');
    var w = document.createElement('span'); w.className = 'ksg-pdp';
    w.innerHTML = window.KraftSizeGuide.link(handle);
    if (lg) { lg.classList.add('ksg-row'); lg.appendChild(w); } else picker.insertBefore(w, picker.firstChild);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-sg-open]'); if (!b) return;
    e.preventDefault();
    var h = b.getAttribute('data-sg-open'), inModal = !!b.closest('.kvm');
    open(h, { fromModal: inModal, selected: inModal ? b.getAttribute('data-sg-sel') : (h === handle ? selectedId() : null) });
  });
  mountPdp(); setInterval(mountPdp, 800);
})();
