/* Vinod — mobile footer navigation (mockup): Menu, All categories, Search, Cart, Account.
 * Replaces the theme's mobile sticky bar on every page; the product page sticky add-to-cart bar sits above it.
 * Also styles / filters the "All categories" page. */
(function () {
  'use strict';
  var BROWN = '183,28,28', GOLD = '183,28,28', CREAM = '253,245,243';
  var css = [
    '.kfn{display:none}',
    '@media (max-width:767px){',
    ':root{--kfn-h:calc(62px + env(safe-area-inset-bottom))}',
    'body{padding-bottom:var(--kfn-h)!important}',
    '.kfn{display:grid;grid-template-columns:repeat(5,1fr);position:fixed;left:0;right:0;bottom:0;z-index:1200;height:var(--kfn-h);padding-bottom:env(safe-area-inset-bottom);background:#fff;border-top:1px solid #efe3e0;box-shadow:0 -4px 16px rgba(60,40,10,.08);font-family:var(--font-body-family,Lato),sans-serif}',
    '.kfn a,.kfn button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border:0;background:none;padding:6px 2px 4px;color:#5d514b;font:inherit;font-size:10.5px;font-weight:500;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.kfn svg{width:23px;height:23px}',
    '.kfn .is-on{color:rgb(' + BROWN + ');font-weight:700}',
    '.kfn .is-on:before{content:"";position:absolute;top:0;left:28%;right:28%;height:3px;border-radius:0 0 3px 3px;background:rgb(' + GOLD + ')}',
    '.kfn-b{position:absolute;top:3px;left:calc(50% + 4px);min-width:17px;height:17px;padding:0 4px;border-radius:999px;background:rgb(' + GOLD + ');color:#fff;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center}',
    '.kfn-b[hidden]{display:none}',
    '.kfn-av{width:23px;height:23px;border-radius:50%;background:rgb(' + BROWN + ');color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;text-transform:uppercase}',
    /* keep other bottom-fixed things above the bar */
    '.kst{bottom:var(--kfn-h)!important;z-index:44!important}',
    '.sticky-atc{bottom:var(--kfn-h)!important}',
    'body:has(.sticky-atc.is-visible) .ksw-chat{bottom:calc(var(--kfn-h) + 100px)!important}',
    '#menu-drawer{padding-bottom:var(--kfn-h)}',
    '.kst:not(.is-shown){transform:translateY(calc(100% + var(--kfn-h) + 12px))!important}',
    '.kst .kst__in{padding-bottom:12px!important}',
    '#scroll-to-top-button,.m-scroll-to-top,[class*="scroll-to-top"]{bottom:calc(var(--kfn-h) + 16px)!important}',
    'body.kst-on #scroll-to-top-button,body.kst-on .m-scroll-to-top{bottom:calc(var(--kfn-h) + var(--kst-h,120px) + 12px)!important}',
    '.kc-toast{bottom:calc(var(--kfn-h) + 90px)!important}',
    '}',
    /* All categories page */
    '.kac{font-family:var(--font-body-family,Lato),sans-serif;color:rgb(26,26,26);padding:28px 0 48px}',
    '.kac-in{max-width:1100px;margin:0 auto;padding:0 24px}',
    '.kac h1{margin:0;font-family:var(--font-heading-family,Lato),sans-serif;font-weight:400;font-size:40px;color:rgb(' + BROWN + ')}',
    '.kac-sub{margin:4px 0 16px;color:#6b5f58}',
    '.kac-search{display:flex;align-items:center;gap:10px;height:50px;padding:0 16px;border:1px solid rgba(' + BROWN + ',.35);border-radius:999px;background:#fff;margin-bottom:14px}',
    '.kac-search svg{width:20px;height:20px;color:#8b7f78;flex:0 0 20px}',
    '.kac-search input{flex:1;min-width:0;border:0;outline:none;background:none;font:inherit;font-size:15px}',
    '.kac-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:6px;margin-bottom:10px}',
    '.kac-chips::-webkit-scrollbar{display:none}',
    '.kac-chip{flex:0 0 auto;padding:8px 14px;border-radius:999px;background:rgb(' + CREAM + ');border:1px solid #efe2cd;color:rgb(' + BROWN + ');font-size:13.5px;font-weight:600;text-decoration:none}',
    '.kac-g{margin-top:22px}',
    '.kac-gh{display:flex;align-items:baseline;justify-content:space-between;gap:10px;border-bottom:1px solid #f1e4e1;padding-bottom:8px;margin-bottom:12px}',
    '.kac-gh h2{margin:0;font-size:19px;font-weight:700;color:#1f1b19}',
    '.kac-gh a{font-size:13.5px;font-weight:600;color:rgb(' + BROWN + ')}',
    '.kac-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:14px 10px}',
    '.kac-tile{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;text-decoration:none;color:#2b2420;font-size:13.5px;line-height:1.3;padding:6px 4px;border-radius:12px}',
    '.kac-tile:hover{background:rgb(' + CREAM + ')}',
    '.kac-ic{width:78px;height:78px;border-radius:50%;overflow:hidden;border:1px solid #efe3e0;background:#fff}',
    '.kac-ic img{width:100%;height:100%;object-fit:cover}',
    '.kac-none{margin-top:24px;color:#6b5f58}',
    '.kac-sh{margin:14px 0 8px;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6b5f58}',
    '@media (max-width:767px){.kac{padding:16px 0 30px}.kac-in{padding:0 14px}.kac h1{font-size:30px}.kac-grid{grid-template-columns:repeat(3,1fr);gap:12px 6px}.kac-ic{width:68px;height:68px}.kac-tile{font-size:12.5px}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var I = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    cats: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M6 8h12l-1 12H7z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8" stroke-linecap="round"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.6 4.2-5.5 7.5-5.5s6.3 1.9 7.5 5.5" stroke-linecap="round"/></svg>'
  };
  var path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  var c = window.KraftCustomer && window.KraftCustomer.get();
  var nav = document.createElement('nav'); nav.className = 'kfn'; nav.setAttribute('aria-label', 'Quick navigation');
  nav.innerHTML =
    '<button type="button" data-kfn="menu" aria-label="Open menu">' + I.menu + '<span>Menu</span></button>' +
    '<a href="/pages/all-categories" data-kfn="cats"' + (path === '/pages/all-categories' ? ' class="is-on" aria-current="page"' : '') + '>' + I.cats + '<span>Categories</span></a>' +
    '<button type="button" data-kfn="search" aria-label="Search">' + I.search + '<span>Search</span></button>' +
    '<button type="button" data-kfn="cart" aria-label="Cart">' + I.cart + '<span>Cart</span><b class="kfn-b" hidden></b></button>' +
    '<a href="' + (c ? '/account' : '/account/login') + '" data-kfn="acct"' + (/^\/account/.test(path) ? ' class="is-on" aria-current="page"' : '') + '>' + (c ? '<span class="kfn-av" aria-hidden="true">' + String(c.first_name || c.email).charAt(0) + '</span>' : I.user) + '<span>' + (c ? 'My orders' : 'Orders') + '</span></a>';
  document.body.appendChild(nav);

  function count() {
    var n = window.KraftMock ? window.KraftMock.cart().item_count : 0, b = nav.querySelector('.kfn-b');
    b.hidden = !n; b.textContent = n > 99 ? '99+' : n;
    nav.querySelector('[data-kfn="cart"]').setAttribute('aria-label', 'Cart, ' + n + ' item' + (n === 1 ? '' : 's'));
  }
  count(); setInterval(count, 800);

  nav.addEventListener('click', function (e) {
    var b = e.target.closest('[data-kfn]'); if (!b) return;
    var k = b.dataset.kfn;
    if (k === 'menu') {
      toggleMenu();
    }
    if (k !== 'menu' && drawer() && drawer().hasAttribute('open')) setMenu(false);
    if (k === 'search') {
      var s = Array.prototype.filter.call(document.querySelectorAll('details-modal.header__search summary, .header__search summary'), function (n) { return n.getBoundingClientRect().width > 0; })[0] || document.querySelector('details-modal.header__search summary');
      if (s) { window.scrollTo({ top: 0 }); setTimeout(function () { s.click(); var i = document.querySelector('details-modal.header__search[open] input[type=search]'); if (i) i.focus(); }, 30); } else location.href = '/search';
    }
    if (k === 'cart') { if (window.KraftCart) window.KraftCart.open(); else location.href = '/cart'; }
  });

  function drawer() { return document.querySelector('header-drawer details'); }
  function setMenu(open) {
    var d = drawer(); if (!d) return;
    if (!!d.hasAttribute('open') !== !!open) { var sm = d.querySelector('summary'); if (sm) sm.click(); }
    var fb = nav.querySelector('[data-kfn="menu"]'); fb.classList.toggle('is-on', !!open); fb.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function toggleMenu() { var d = drawer(); if (!d) return; var o = d.hasAttribute('open'); if (!o) window.scrollTo({ top: 0 }); setMenu(!o); }
  setInterval(function () { var d = drawer(), fb = nav.querySelector('[data-kfn="menu"]'); if (d && fb) fb.classList.toggle('is-on', d.hasAttribute('open')); }, 500);

  /* All categories page: filter tiles */
  var q = document.querySelector('[data-kac-q]');
  if (q) q.addEventListener('input', function () {
    var v = q.value.trim().toLowerCase(), any = false;
    document.querySelectorAll('[data-kac-g]').forEach(function (g) {
      var shown = 0;
      g.querySelectorAll('.kac-tile').forEach(function (t) { var on = !v || t.textContent.toLowerCase().indexOf(v) > -1 || g.querySelector('h2').textContent.toLowerCase().indexOf(v) > -1; t.hidden = !on; if (on) shown++; });
      g.hidden = !shown; if (shown) any = true;
    });
    document.querySelector('.kac-none').hidden = any;
  });
})();
