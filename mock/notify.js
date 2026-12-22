/* Vinod — back-in-stock "Notify me" (mockup).
 * - Guests leave an email; signed-in customers are subscribed with their account email in one tap.
 * - Used by the variant modal (KraftNotify API) and added automatically to sold-out product pages.
 * - Preview only: subscriptions and the signed-in customer are kept in localStorage. */
(function () {
  'use strict';
  var CUST_KEY = 'vinod_mock_customer', LIST_KEY = 'vinod_mock_notify_v1';
  var BROWN = '183,28,28', GOLD = '183,28,28';

  function read(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var Customer = {
    get: function () { return read(CUST_KEY, null); },
    signIn: function (email, first) { write(CUST_KEY, { email: email, first_name: first || '' }); },
    signOut: function () { try { localStorage.removeItem(CUST_KEY); } catch (e) {} }
  };

  var Notify = {
    validEmail: function (e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '').trim()); },
    find: function (variantId) { return read(LIST_KEY, []).filter(function (x) { return String(x.variant) === String(variantId); })[0] || null; },
    subscribe: function (variantId, email, meta) {
      var list = read(LIST_KEY, []).filter(function (x) { return String(x.variant) !== String(variantId); });
      var rec = { variant: String(variantId), email: String(email).trim().toLowerCase(), product: meta && meta.product, option: meta && meta.option, at: new Date().toISOString() };
      list.push(rec); write(LIST_KEY, list);
      return rec;
    },
    unsubscribe: function (variantId) { write(LIST_KEY, read(LIST_KEY, []).filter(function (x) { return String(x.variant) !== String(variantId); })); },
    customer: Customer
  };
  window.KraftCustomer = Customer;
  window.KraftNotify = Notify;

  /* ------------------------------------------------------------ shared styles */
  var css = [
    '.knm{background:#fff;border:1px solid rgba(' + BROWN + ',.22);border-radius:12px;padding:16px 16px 14px;margin-top:18px;font-family:var(--font-body-family,Lato),sans-serif;color:rgb(26,26,26)}',
    '.knm__t{display:flex;align-items:center;gap:8px;font-weight:600;font-size:15px;color:rgb(' + BROWN + ');margin:0 0 4px}',
    '.knm__t svg{width:18px;height:18px;flex:0 0 18px}',
    '.knm__p{font-size:13px;line-height:1.5;color:#6b5f58;margin:0 0 12px}',
    '.knm__row{display:flex;gap:8px}',
    '.knm__in{flex:1;min-width:0;height:46px;border:1px solid rgba(' + BROWN + ',.45);border-radius:8px;padding:0 14px;font:inherit;font-size:15px;background:#fff;color:inherit}',
    '.knm__in:focus{outline:none;border-color:rgb(' + BROWN + ');box-shadow:0 0 0 3px rgba(' + BROWN + ',.12)}',
    '.knm__in.is-bad{border-color:#c0392b;box-shadow:0 0 0 3px rgba(192,57,43,.1)}',
    '.knm__btn{flex:0 0 auto;height:46px;padding:0 20px;border:0;border-radius:8px;background:rgb(' + BROWN + ');color:#fff;font:inherit;font-size:14px;font-weight:600;letter-spacing:.03em;cursor:pointer;transition:background .2s}',
    '.knm__btn:hover{background:rgb(' + GOLD + ')}',
    '.knm__btn--full{width:100%}',
    '.knm__err{display:none;color:#c0392b;font-size:12px;margin-top:6px}',
    '.knm__acct{display:flex;align-items:center;gap:10px;background:rgba(' + BROWN + ',.06);border-radius:8px;padding:10px 12px;font-size:13px;margin-bottom:12px}',
    '.knm__av{flex:0 0 30px;width:30px;height:30px;border-radius:50%;background:rgb(' + BROWN + ');color:#fff;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:13px;text-transform:uppercase}',
    '.knm__acct b{font-weight:600;word-break:break-all}',
    '.knm__meta{font-size:12px;color:#8b7f78;margin-top:10px}',
    '.knm__meta a,.knm__link{color:rgb(' + BROWN + ');text-decoration:underline;text-underline-offset:2px;cursor:pointer;background:none;border:0;padding:0;font:inherit}',
    '.knm.is-done{border-color:rgba(46,125,79,.35);background:rgba(46,125,79,.05)}',
    '.knm.is-done .knm__t{color:#2e7d4f}',
    '.knm--modal{margin-top:20px}',
    '.knm--modal .knm__row .knm__btn{display:none}',
    '.knm-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483646;background:#222;color:#fff;padding:12px 18px;border-radius:8px;font:14px Lato,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.2)}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';
  var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/></svg>';

  /* Build the notify block HTML.
   * opts: { variant, product, option, inModal } – inModal hides the inline button (the modal's main CTA submits). */
  Notify.html = function (opts) {
    var sub = Notify.find(opts.variant), c = Customer.get();
    var what = esc(opts.product) + (opts.option ? ' (' + esc(opts.option) + ')' : '');
    var cls = 'knm' + (opts.inModal ? ' knm--modal' : '');
    if (sub) {
      return '<div class="' + cls + ' is-done" data-knm="' + esc(opts.variant) + '"><p class="knm__t">' + TICK + 'You’re on the list</p>' +
        '<p class="knm__p" style="margin:0">We’ll email <b>' + esc(sub.email) + '</b> as soon as ' + what + ' is back in stock.</p>' +
        '<div class="knm__meta"><button type="button" class="knm__link" data-knm-undo>' + (c ? 'Stop notifications' : 'Use a different email') + '</button></div></div>';
    }
    var head = '<p class="knm__t">' + BELL + 'Sold out – get notified</p>';
    if (c) {
      return '<div class="' + cls + '" data-knm="' + esc(opts.variant) + '">' + head +
        '<p class="knm__p">We’ll email you once ' + what + ' is restocked. No need to type anything – we’ll use your account email.</p>' +
        '<div class="knm__acct"><span class="knm__av">' + esc((c.first_name || c.email).charAt(0)) + '</span><span>Signed in as <b>' + esc(c.email) + '</b></span></div>' +
        (opts.inModal ? '' : '<button type="button" class="knm__btn knm__btn--full" data-knm-go>Notify me when available</button>') + '</div>';
    }
    return '<div class="' + cls + '" data-knm="' + esc(opts.variant) + '">' + head +
      '<p class="knm__p">Leave your email and we’ll let you know as soon as ' + what + ' is back. One email, no spam.</p>' +
      '<div class="knm__row"><input class="knm__in" type="email" inputmode="email" autocomplete="email" placeholder="Your email address" aria-label="Email address for back-in-stock alert">' +
      '<button type="button" class="knm__btn" data-knm-go>Notify me</button></div>' +
      '<div class="knm__err" role="alert">Please enter a valid email address.</div>' +
      '<div class="knm__meta">Have an account? <a href="/account/login?return_url=' + encodeURIComponent(location.pathname + location.search) + '">Sign in</a> to get alerts without typing your email.</div></div>';
  };

  /* Try to subscribe from a rendered block. Returns the record, or null if the email is invalid. */
  Notify.submit = function (block, meta) {
    var c = Customer.get(), email;
    if (c) email = c.email;
    else {
      var inp = block.querySelector('.knm__in');
      email = inp ? inp.value : '';
      if (!Notify.validEmail(email)) {
        if (inp) { inp.classList.add('is-bad'); inp.focus(); }
        var er = block.querySelector('.knm__err'); if (er) er.style.display = 'block';
        return null;
      }
    }
    return Notify.subscribe(block.getAttribute('data-knm'), email, meta);
  };

  /* ------------------------------------------------------------ product page (sold-out variant) */
  function pdp() {
    var form = document.querySelector('.product__info-container product-form form[data-type="add-to-cart-form"]');
    if (!form) return;
    var holder = document.querySelector('.product__info-container') || form.parentNode;
    var P = (window.KraftMock && window.KraftMock.products) || [];
    var p = P.filter(function (x) { return x.handle === (location.pathname.split('/products/')[1] || '').split(/[/?#]/)[0]; })[0];
    var wrap = document.createElement('div'); wrap.className = 'knm-pdp';
    holder.appendChild(wrap);
    var last = null;
    function variantId() {
      var u = new URLSearchParams(location.search).get('variant');
      form = document.querySelector('.product__info-container product-form form[data-type="add-to-cart-form"]') || form; // theme re-renders it
      var inp = form.querySelector('input[name="id"]');
      return (inp && inp.value) || u || (p && p.variants[0].id);
    }
    function sync() {
      var id = String(variantId()), v = p && p.variants.filter(function (x) { return String(x.id) === id; })[0];
      var sold = v ? !v.available : !!form.querySelector('button[name="add"][disabled]');
      var key = id + '|' + sold + '|' + !!Notify.find(id) + '|' + !!Customer.get();
      if (key === last) return; last = key;
      wrap.innerHTML = sold ? Notify.html({ variant: id, product: p ? p.title : document.title.split(' – ')[0], option: v && !/default title/i.test(v.title) ? v.title : '' }) : '';
    }
    wrap.addEventListener('click', function (e) {
      var blk = e.target.closest('.knm'); if (!blk) return;
      var id = blk.getAttribute('data-knm'), v = p && p.variants.filter(function (x) { return String(x.id) === id; })[0];
      if (e.target.closest('[data-knm-go]')) { if (Notify.submit(blk, { product: p && p.title, option: v && v.title })) { last = null; sync(); } }
      if (e.target.closest('[data-knm-undo]')) { Notify.unsubscribe(id); last = null; sync(); }
    });
    wrap.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.classList.contains('knm__in')) { e.preventDefault(); var b = wrap.querySelector('[data-knm-go]'); if (b) b.click(); } });
    wrap.addEventListener('input', function (e) { if (e.target.classList.contains('knm__in')) { e.target.classList.remove('is-bad'); var er = wrap.querySelector('.knm__err'); if (er) er.style.display = 'none'; } });
    sync();
    new MutationObserver(sync).observe(form, { subtree: true, attributes: true, attributeFilter: ['value', 'disabled'] });
    document.addEventListener('change', function () { setTimeout(sync, 60); });
    setInterval(sync, 800); // variant changes also update the URL without a DOM attribute change
  }

  /* ------------------------------------------------------------ mock sign-in (preview only) */
  function toast(msg) { var t = document.createElement('div'); t.className = 'knm-toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); }
  document.addEventListener('submit', function (e) {
    var f = e.target, act = f.getAttribute('action') || '';
    if (!/^\/account(\/login)?$/.test(act)) return;
    var fd = new FormData(f), email = String(fd.get('customer[email]') || '').trim();
    e.preventDefault(); e.stopImmediatePropagation();
    if (!Notify.validEmail(email)) { toast('Please enter a valid email address'); return; }
    Customer.signIn(email, String(fd.get('customer[first_name]') || ''));
    var back = new URLSearchParams(location.search).get('return_url');
    toast('Signed in as ' + email + ' (preview)');
    setTimeout(function () { location.href = back && back.charAt(0) === '/' ? back : '/account'; }, 900);
  }, true); // capture: runs before after.js's "disabled in preview" handler

  function accountPage() {
    if (!/^\/account(\/login|\/register)?\/?$/.test(location.pathname)) return;
    var c = Customer.get(); if (!c) return;
    var f = document.querySelector('form[action^="/account"]'); if (!f) return;
    var box = document.createElement('div'); box.className = 'knm is-done'; box.style.marginBottom = '18px';
    box.innerHTML = '<p class="knm__t">' + TICK + 'You’re signed in</p><p class="knm__p" style="margin:0">Signed in as <b>' + esc(c.email) + '</b>. Back-in-stock alerts use this email automatically.</p>' +
      '<div class="knm__meta"><button type="button" class="knm__link" data-knm-out>Sign out</button></div>';
    f.parentNode.insertBefore(box, f);
    box.querySelector('[data-knm-out]').addEventListener('click', function () { Customer.signOut(); location.reload(); });
  }

  function init() { pdp(); accountPage(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
