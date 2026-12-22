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
    '}',
    '.kfs-sheet{position:fixed;inset:0;z-index:2147483300;display:flex;align-items:flex-end;background:rgba(0,0,0,.45);font-family:var(--font-body-family,Lato),sans-serif}',
    '.kfs-sheet-p{width:100%;background:#fff;border-radius:16px 16px 0 0;padding:8px 0 calc(14px + env(safe-area-inset-bottom));max-height:80vh;overflow:auto}',
    '.kfs-sheet h3{display:flex;align-items:center;justify-content:space-between;margin:0;padding:10px 18px 8px;font-size:16px}',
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
    document.body.appendChild(el);
    el.addEventListener('click', function (e) {
      if (e.target === el || e.target.closest('[data-x]')) { el.remove(); return; }
      var b = e.target.closest('.kfs-opt'); if (!b) return;
      [].forEach.call(document.querySelectorAll('select[name="sort_by"]'), function (x) { x.value = b.dataset.v; });
      var sel = sortSel(); sel.dispatchEvent(new Event('change', { bubbles: true })); sel.dispatchEvent(new Event('input', { bubbles: true }));
      el.remove(); setTimeout(label, 50); setTimeout(label, 900);
      var grid = document.getElementById('ProductGridContainer') || document.querySelector('.facets-container');
      if (grid) setTimeout(function () { window.scrollTo({ top: Math.max(0, grid.getBoundingClientRect().top + scrollY - 120), behavior: 'smooth' }); }, 400);
    });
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
    window.addEventListener('scroll', upd, { passive: true }); setInterval(function () { upd(); label(); }, 700); upd();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
