/* Vinod PLP (mobile) — sticky "Filter | Sort" bar that sits right on top of the bottom footer navigation.
 * Appears once the page's own Filter/Sort row scrolls out of view. Filter opens the theme's filter drawer;
 * Sort opens a bottom sheet with the theme's sort options (applied through the theme's facets form). */
(function () {
  'use strict';
  if (!/^\/(collections|search)/.test(location.pathname)) return;
  var css = [
    '.kfs{display:none}',
    '@media (max-width:749px){',
    '.kfs{position:fixed;left:0;right:0;bottom:var(--kfs-b,62px);z-index:1140;display:flex;background:#fff;border-top:1px solid #eadfd6;box-shadow:0 -4px 14px rgba(60,20,10,.08);transform:translateY(calc(100% + var(--kfs-b,62px)));transition:transform .25s ease;font-family:var(--font-body-family,Lato),sans-serif}',
    'body.kfs-on .kfs{transform:none}',
    '.facets-wrapper{position:static!important;top:auto!important}',
    '.kfs button{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;height:48px;border:0;background:none;font:700 14px/1.1 var(--font-body-family,Lato),sans-serif;color:#1a1a1a;cursor:pointer;min-width:0}',
    '.kfs button+button{border-left:1px solid #eadfd6}',
    '.kfs svg{width:18px;height:18px;flex:none;color:#B71C1C}',
    '.kfs small{font-weight:500;color:#6b6460;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.kfs b{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#B71C1C;color:#fff;font-size:11px}',
    'body.kfs-on .ksw-chat{transform:translateY(-52px);transition:transform .25s}',
    /* theme filter drawer → same bottom sheet as Sort (slides up, rounded top, rows with dividers) */
    'form.mobile-facets{z-index:2147483300!important;display:flex!important;flex-direction:column;justify-content:flex-end;background:rgba(0,0,0,.45)!important}',
    '.mobile-facets__inner{width:100%!important;max-width:none!important;margin:0!important;height:auto!important;max-height:85vh;border-radius:16px 16px 0 0;background:#fff!important;transform:translateY(100%)!important;transition:transform .28s ease!important;display:flex!important;flex-direction:column;overflow:hidden;box-shadow:none!important}',
    '.menu-opening .mobile-facets__inner{transform:translateY(0)!important}',
    '.mobile-facets__header{position:relative!important;display:block!important;padding:18px 18px 8px!important;background:#fff!important;border:0!important;text-align:left!important}',
    '.mobile-facets__header::before{content:"";position:absolute;top:8px;left:50%;width:40px;height:4px;margin-left:-20px;border-radius:2px;background:#ddd}',
    '.mobile-facets__header-inner{text-align:left!important;width:100%!important;padding:0!important;margin:0!important}',
    '.mobile-facets__heading{margin:0!important;font:700 16px/1.3 var(--font-body-family,Lato),sans-serif!important;color:#1a1a1a!important}',
    '.mobile-facets__count{margin:2px 0 0!important;font-size:12.5px!important;color:#6b6460!important}',
    '.kfs-x{position:absolute;right:10px;top:14px;width:36px;height:36px;border:0;background:none;font-size:26px;line-height:1;color:#555;cursor:pointer}',
    'details.mobile-facets__disclosure > summary .mobile-facets__close{display:none!important}',
    '.mobile-facets__main{flex:1;overflow-y:auto!important;background:#fff!important;padding:0!important}',
    '.mobile-facets__summary{padding:14px 18px!important;margin:0!important;border-top:1px solid #f1e9e3}',
    '.mobile-facets__summary > div, .mobile-facets__summary span{font:500 15px/1.3 var(--font-body-family,Lato),sans-serif!important;color:#1a1a1a!important}',
    '.mobile-facets__submenu{background:#fff!important}',
    '.mobile-facets__footer{background:#fff!important;border-top:1px solid #f1e9e3!important;padding:10px 18px calc(10px + env(safe-area-inset-bottom))!important}',
    '.mobile-facets__footer .button{min-height:44px!important;border-radius:8px!important}',
    '}',
    '.kfs-sheet{position:fixed;inset:0;z-index:2147483300;display:flex;align-items:flex-end;background:rgba(0,0,0,.45);font-family:var(--font-body-family,Lato),sans-serif}',
    '.kfs-sheet{transition:background .28s}.kfs-sheet:not(.is-in){background:rgba(0,0,0,0)}',
    '.kfs-sheet:not(.is-in) .kfs-sheet-p{transform:translateY(100%)}',
    '.kfs-sheet-p{transition:transform .28s ease;width:100%;background:#fff;border-radius:16px 16px 0 0;padding:18px 0 calc(14px + env(safe-area-inset-bottom));max-height:80vh;overflow:auto}',
    '.kfs-sheet-p{position:relative}.kfs-sheet-p::before{content:"";position:absolute;top:8px;left:50%;width:40px;height:4px;margin-left:-20px;border-radius:2px;background:#ddd}',
    '.kfs-sheet h3{display:flex;align-items:center;justify-content:space-between;margin:0;padding:0 10px 12px 18px;font:700 16px/1.3 var(--font-body-family,Lato),sans-serif;color:#1a1a1a}',
    '.kfs-sheet h3 button{border:0;background:none;font-size:26px;line-height:1;color:#555;cursor:pointer}',
    '.kfs-opt{display:flex;align-items:center;justify-content:space-between;width:100%;padding:14px 18px;border:0;border-top:1px solid #f1e9e3;background:none;font:500 15px var(--font-body-family,Lato),sans-serif;color:#1a1a1a;text-align:left;cursor:pointer}',
    '.kfs-opt[aria-checked="true"]{font-weight:800;color:#B71C1C}',
    '.kfs-opt[aria-checked="true"]::after{content:"✓";font-weight:800}'
  ].join('\n');
  var I = {
    f: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
    s: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/></svg>'
  };
  function sortSel() { return document.querySelector('.facet-filters__field select[name="sort_by"]') || document.querySelector('select[name="sort_by"]'); }
  function activeCount() {
    var sp = new URLSearchParams(location.search), n = 0;
    sp.forEach(function (v, k) { if (/^filter\./.test(k) && v) n++; });
    return n;
  }
  var bar;
  function label() {
    if (!bar) return;
    var s = sortSel(), cur = new URLSearchParams(location.search).get('sort_by') || (s && s.value), t = '';
    if (s) [].forEach.call(s.options, function (o) { if (o.value === cur) t = o.text.trim(); });
    var n = activeCount();
    bar.querySelector('[data-kfs=f]').innerHTML = I.f + '<span>Filter</span>' + (n ? '<b>' + n + '</b>' : '');
    bar.querySelector('[data-kfs=s]').innerHTML = I.s + '<span>Sort</span>' + (t ? '<small>' + t + '</small>' : '');
  }
  function navH() { var n = document.querySelector('.kfn'); var h = n && getComputedStyle(n).display !== 'none' ? n.getBoundingClientRect().height : 0; document.documentElement.style.setProperty('--kfs-b', h + 'px'); }
  function openFilter() {
    var sum = document.querySelector('.mobile-facets__open-wrapper') || document.querySelector('.mobile-facets summary');
    if (sum) sum.click();
  }
  function openSort() {
    var s = sortSel(); if (!s) return;
    var el = document.createElement('div'); el.className = 'kfs-sheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Sort by');
    el.innerHTML = '<div class="kfs-sheet-p"><h3>Sort by<button type="button" data-x aria-label="Close">×</button></h3>' +
      [].map.call(s.options, function (o) { return '<button type="button" class="kfs-opt" role="radio" aria-checked="' + (o.value === (new URLSearchParams(location.search).get('sort_by') || s.value)) + '" data-v="' + o.value + '">' + o.text.trim() + '</button>'; }).join('') + '</div>';
    document.body.appendChild(el); requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('is-in'); }); });
    function close() { el.classList.remove('is-in'); setTimeout(function () { el.remove(); }, 280); }
    el.addEventListener('click', function (e) {
      if (e.target === el || e.target.closest('[data-x]')) { close(); return; }
      var b = e.target.closest('.kfs-opt'); if (!b) return;
      [].forEach.call(document.querySelectorAll('select[name="sort_by"]'), function (x) { x.value = b.dataset.v; });
      var sel = sortSel(); sel.dispatchEvent(new Event('change', { bubbles: true })); sel.dispatchEvent(new Event('input', { bubbles: true }));
      close(); setTimeout(label, 50); setTimeout(label, 900);
      var grid = document.getElementById('ProductGridContainer') || document.querySelector('.facets-container');
      if (grid) setTimeout(function () { window.scrollTo({ top: Math.max(0, grid.getBoundingClientRect().top + scrollY - 120), behavior: 'smooth' }); }, 400);
    });
  }
  function closeFilter() { var sum = document.querySelector('.mobile-facets__disclosure[open] > summary'); if (sum) sum.click(); }
  function dressFilter() {
    if (window.innerWidth > 749) return;
    var hd = document.querySelector('.mobile-facets__header');
    if (hd && !hd.querySelector('.kfs-x')) {
      var x = document.createElement('button'); x.type = 'button'; x.className = 'kfs-x'; x.setAttribute('aria-label', 'Close filters'); x.textContent = '×';
      x.addEventListener('click', function (e) { e.preventDefault(); closeFilter(); }); hd.appendChild(x);
      var h = hd.querySelector('.mobile-facets__heading'); if (h) h.textContent = 'Filter';
    }
    var f = document.querySelector('form.mobile-facets');
    if (f && !f.dataset.kfs) { f.dataset.kfs = '1'; f.addEventListener('click', function (e) { if (e.target === f) closeFilter(); }); }
  }
  function init() {
    var row = document.querySelector('.facets-container') || document.querySelector('.mobile-facets');
    if (!row || !sortSel() && !document.querySelector('.mobile-facets')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    bar = document.createElement('div'); bar.className = 'kfs'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Filter and sort');
    bar.innerHTML = '<button type="button" data-kfs="f"></button><button type="button" data-kfs="s"></button>';
    document.body.appendChild(bar);
    bar.addEventListener('click', function (e) { var b = e.target.closest('[data-kfs]'); if (!b) return; if (b.dataset.kfs === 'f') openFilter(); else openSort(); });
    label(); navH(); window.addEventListener('resize', navH); setTimeout(navH, 800);
    // show once the page's own Filter/Sort row has scrolled up out of view; hide while the filter drawer is open
    function upd() {
      var r = row.getBoundingClientRect(), drawer = document.querySelector('.mobile-facets__disclosure[open], menu-drawer details[open]');
      document.body.classList.toggle('kfs-on', r.bottom < 60 && !drawer);
    }
    window.addEventListener('scroll', upd, { passive: true }); setInterval(function () { upd(); label(); dressFilter(); }, 700); upd(); dressFilter();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
