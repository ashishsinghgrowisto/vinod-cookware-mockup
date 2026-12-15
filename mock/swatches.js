/* Vinod — product swatches for variants on product pages (mockup).
 * Each option button becomes a small product card: photo of that option (or the main photo scaled by
 * relative size when the store has no per-option photo), option name and price. The theme's own radio
 * inputs are kept, so selecting a swatch still updates price, URL and the main product image. */
(function () {
  'use strict';
  var VM = window.KraftVariantModal; if (!VM || !VM.swatch) return;
  var SEL = '.product__info-container product-form form[data-type="add-to-cart-form"]';
  var f0 = document.querySelector(SEL), handle = f0 && (location.pathname.split('/products/')[1] || '').split(/[/?#]/)[0], p = handle && VM.products[handle];
  if (!p || p.variants.length < 2 || /default title/i.test(p.variants[0].title)) return;
  var BROWN = '183,28,28';

  function cents(x) { return Math.round(parseFloat(x || 0) * 100); }
  function money(c) { return '₹' + Math.round(c / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(src, w) { if (!src) return ''; src = src.replace(/^https?:/, 'https:'); return src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }

  var css = [
    '.ksw-on{display:flex!important;flex-wrap:wrap;gap:10px;row-gap:14px}',
    '.ksw-on legend{flex:0 0 100%}',
    '.ksw-on input[type=radio]+label.ksw{display:flex!important;flex-direction:column;align-items:center;gap:3px;width:104px;min-width:0;margin:0!important;padding:8px 6px 9px!important;border:1px solid rgba(' + BROWN + ',.3)!important;border-radius:12px!important;background:#fff!important;color:#1a1a1a!important;position:relative}',
    '.ksw-on input[type=radio]+label.ksw:hover{border-color:rgb(' + BROWN + ')!important}',
    '.ksw-on input[type=radio]:checked+label.ksw{border:2px solid rgb(' + BROWN + ')!important;background:rgba(' + BROWN + ',.06)!important;padding:7px 5px 8px!important}',
    '.ksw-on input:checked+label.ksw .ksw-t{font-weight:700;color:rgb(' + BROWN + ')}',
    '.ksw-i{display:flex;align-items:center;justify-content:center;width:72px;height:72px;border-radius:8px;overflow:hidden;background:#fff;margin-bottom:3px}',
    '.ksw-i img{width:100%;height:100%;object-fit:cover;transform-origin:center bottom}',
    '.ksw-t{font-size:14px;color:#1a1a1a}',
    '.ksw-p{font-size:11.5px;color:#8b7f78}',
    '.ksw-on input.disabled+label.ksw{text-decoration:none!important}',
    '.ksw-on input.disabled+label.ksw .ksw-i img{opacity:.45;filter:grayscale(1)}',
    '.ksw-on input.disabled+label.ksw .ksw-p{color:#a35a00}',
    '.ksw-on input.disabled+label.ksw .ksw-t{color:#9a918b;text-decoration:line-through}',
    '.ksw-on input.disabled+label.ksw:after{display:none!important}',
    '@media (max-width:749px){.ksw-on{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.ksw-on legend{grid-column:1/-1}.ksw-on input[type=radio]+label.ksw{width:auto}.ksw-i{width:100%;height:auto;aspect-ratio:1}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function apply() {
    var picker = document.querySelector('.product__info-container variant-selects'); if (!picker) return;
    picker.querySelectorAll('fieldset').forEach(function (g, gi) {
      g.classList.add('ksw-on');
      g.querySelectorAll('input[type=radio]').forEach(function (inp) {
        var lab = inp.nextElementSibling; if (!lab || lab.tagName !== 'LABEL' || lab.classList.contains('ksw')) return;
        var pos = gi, val = inp.value;
        var sw = VM.swatch(p, pos, val);
        var vs = p.variants.filter(function (x) { return (x.options || [x.title])[pos] === val; });
        var avail = vs.some(function (x) { return x.available; });
        var price = p.options.length === 1 && vs[0] ? money(cents(vs[0].price)) : '';
        var keep = lab.querySelector('.label-unavailable'), kbv = lab.querySelector('.kbv');
        lab.innerHTML = '<span class="ksw-i" aria-hidden="true"><img src="' + esc(img(sw.src, 180)) + '" alt="" loading="lazy" style="transform:scale(' + sw.scale + ')"></span>' +
          '<span class="ksw-t">' + esc(val) + '</span>' + (avail ? (price ? '<span class="ksw-p">' + price + '</span>' : '') : '<span class="ksw-p">Sold out</span>');
        if (keep) lab.appendChild(keep);
        if (kbv) lab.appendChild(kbv);
        lab.classList.add('ksw');
      });
    });
  }
  apply();
  var t = null;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(apply, 60); }).observe(document.body, { childList: true, subtree: true });
})();
