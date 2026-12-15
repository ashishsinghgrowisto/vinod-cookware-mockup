/* Vinod — runs after the theme's deferred scripts: keep the header cart bubble in sync with the mock cart and
 * route the few things a static host cannot serve (checkout, account/contact forms, search). */
(function () {
  'use strict';
  var M = window.KraftMock; if (!M) return;
  function bubble(n) {
    var a = document.getElementById('cart-icon-bubble'); if (!a) return;
    var b = a.querySelector('.cart-count-bubble');
    if (!n) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.className = 'cart-count-bubble'; a.appendChild(b); }
    b.innerHTML = '<span aria-hidden="true">' + (n > 99 ? '99+' : n) + '</span><span class="visually-hidden">' + n + ' items</span>';
  }
  window.VinodBubble = bubble;
  bubble(M.cart().item_count);
  setInterval(function () { bubble(M.cart().item_count); }, 1000);

  function toast(msg) {
    if (window.KraftCart && window.KraftCart.toast) { window.KraftCart.toast(msg); return; }
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483646;background:#222;color:#fff;padding:12px 18px;border-radius:8px;font:14px Lato,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.2)';
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button[name="checkout"], a[href^="/checkout"], a[href="#checkout"], .shopify-payment-button__button, [data-shopify="payment-button"]');
    if (b && !b.closest('.kc')) { e.preventDefault(); e.stopPropagation(); toast('Checkout is disabled in this preview'); }
  }, true);
  document.addEventListener('submit', function (e) {
    var f = e.target, act = (f.getAttribute('action') || '');
    if (/\/checkout/.test(act) || (e.submitter && e.submitter.name === 'checkout')) { e.preventDefault(); toast('Checkout is disabled in this preview'); return; }
    if (/\/contact/.test(act) || /\/account/.test(act)) { e.preventDefault(); toast('Form submission is disabled in this preview'); return; }
    if (/^\/search/.test(act) || f.matches('[action*="/search"]')) {
      var q = (new FormData(f).get('q') || '').toString().trim();
      e.preventDefault(); location.href = window.KraftSearchUrl(q);
    }
  }, true);
})();
