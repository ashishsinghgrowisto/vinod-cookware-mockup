/* Vinod — sitewide conversion elements (mockup)
 *  - announcement bar: two rotating messages (first-order code + free shipping) instead of one static line
 *  - floating "Need help choosing?" chat launcher with quick answers
 *  - first-visit offer: after ~15 s or on exit intent (desktop), once per browser, never on product pages
 *    (?popup=1 forces it for review) */
(function () {
  'use strict';
  var BROWN = '183,28,28', GOLD = '183,28,28', CREAM = '253,245,243', INK = '26,26,26';
  var PDP = /^\/products\//.test(location.pathname), HOME = /^\/?$/.test(location.pathname);
  var KC = window.KraftCart;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var css = [
    /* announcement: two rotating messages replace the scrolling ticker */
    
    '.m-announcement-bar__content{width:100%}',
    '.utility-bar__grid{grid-template-columns:1fr!important}.announcement-bar{width:100%}.announcement-bar__message{width:100%;display:block}',
    '.ksw-ann{position:relative;display:block;width:100%;min-width:260px;height:1.5em;overflow:hidden}',
    '.ksw-ann span{position:absolute;left:0;right:0;top:0;text-align:center;opacity:0;transform:translateY(8px);transition:opacity .45s,transform .45s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.ksw-ann span.is-on{opacity:1;transform:none}',
    '.ksw-ann b{font-weight:700;letter-spacing:.04em}',
    /* chat */
    '.ksw-chat{position:fixed;right:18px;bottom:18px;z-index:1150;font-family:var(--font-body-family,Lato),sans-serif}',
    '.ksw-launch{display:flex;align-items:center;gap:8px;height:48px;padding:0 18px 0 8px;border:0;border-radius:999px;background:rgb(' + BROWN + ');color:#fff;font:inherit;font-size:14px;font-weight:600;cursor:pointer;box-shadow:0 8px 22px rgba(60,30,10,.28)}',
    '.ksw-launch i{width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center}',
    '.ksw-launch svg{width:19px;height:19px}',
    '.ksw-panel{position:absolute;right:0;bottom:60px;width:330px;max-width:calc(100vw - 24px);border-radius:18px;background:#fff;box-shadow:0 18px 44px rgba(40,20,5,.25);overflow:hidden;opacity:0;transform:translateY(10px) scale(.98);transform-origin:bottom right;pointer-events:none;transition:opacity .2s,transform .2s;color:rgb(' + INK + ')}',
    '.ksw-chat.is-open .ksw-panel{opacity:1;transform:none;pointer-events:auto}',
    '.ksw-ph{display:flex;align-items:center;gap:10px;padding:14px 16px;background:rgb(' + BROWN + ');color:#fff}',
    '.ksw-ph i{width:36px;height:36px;border-radius:50%;background:rgb(' + GOLD + ');display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:800}',
    '.ksw-ph b{display:block;font-size:15px}.ksw-ph small{font-size:12px;opacity:.85}',
    '.ksw-ph button{margin-left:auto;border:0;background:none;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:4px}',
    '.ksw-pb{padding:14px 16px 16px;max-height:min(60vh,420px);overflow:auto;background:rgb(' + CREAM + ')}',
    '.ksw-msg{display:inline-block;max-width:92%;padding:10px 12px;border-radius:14px 14px 14px 4px;background:#fff;font-size:13.5px;line-height:1.45;box-shadow:0 1px 3px rgba(0,0,0,.06);margin-bottom:10px}',
    '.ksw-msg.me{display:block;margin-left:auto;width:fit-content;border-radius:14px 14px 4px 14px;background:rgb(' + BROWN + ');color:#fff}',
    '.ksw-msg a{color:rgb(' + BROWN + ');font-weight:700}',
    '.ksw-qs{display:flex;flex-direction:column;gap:7px}',
    '.ksw-qs button{text-align:left;padding:10px 12px;border-radius:12px;border:1.5px solid rgba(' + BROWN + ',.25);background:#fff;color:rgb(' + INK + ');font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}',
    '.ksw-qs button:hover{border-color:rgb(' + BROWN + ')}',
    '.ksw-pf{padding:10px 16px 12px;font-size:11.5px;color:#8b7f78;background:#fff;border-top:1px solid #efdfdb}',
    'body.kst-on .ksw-chat{display:none}',
    '.ksw-chat.is-mini:not(.is-open) .ksw-launch{width:48px;padding:0;justify-content:center}.ksw-chat.is-mini:not(.is-open) .ksw-launch span{display:none}.ksw-chat.is-mini .ksw-launch i{background:none}',
    /* first-visit offer */
    '.ksw-pop{position:fixed;inset:0;z-index:1300;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(25,15,8,.55);opacity:0;pointer-events:none;transition:opacity .25s;font-family:var(--font-body-family,Lato),sans-serif}',
    '.ksw-pop.is-open{opacity:1;pointer-events:auto}',
    '.ksw-pop-box{position:relative;display:grid;grid-template-columns:1fr 1.1fr;width:min(760px,100%);border-radius:20px;overflow:hidden;background:#fff;color:rgb(' + INK + ');transform:translateY(14px);transition:transform .25s}',
    '.ksw-pop.is-open .ksw-pop-box{transform:none}',
    '.ksw-pop-img{display:block!important;background:rgb(' + CREAM + ') center/cover no-repeat;min-height:360px}',
    '.ksw-pop-b{padding:30px 28px 24px;display:flex;flex-direction:column;gap:10px}',
    '.ksw-pop-b em{font-style:normal;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgb(' + GOLD + ')}',
    '.ksw-pop-b h2{margin:0;font-family:var(--font-heading-family,Lato),sans-serif;font-weight:400;font-size:40px;line-height:1;color:rgb(' + BROWN + ');text-transform:uppercase}',
    '.ksw-pop-b p{margin:0;font-size:14px;color:#5d514b;line-height:1.5}',
    '.ksw-pop-b input{height:48px;border-radius:12px;border:1.5px solid rgba(' + BROWN + ',.35);padding:0 14px;font:inherit;font-size:15px}',
    '.ksw-pop-b input.is-bad{border-color:#c0392b}',
    '.ksw-pop-go{height:50px;border:0;border-radius:999px;background:rgb(' + BROWN + ');color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer}',
    '.ksw-pop-no{border:0;background:none;padding:2px;font:inherit;font-size:13px;color:#8b7f78;text-decoration:underline;cursor:pointer;align-self:center}',
    '.ksw-pop-b small{font-size:11.5px;color:#8b7f78}',
    '.ksw-pop-x{position:absolute;top:10px;right:12px;width:36px;height:36px;border:0;border-radius:50%;background:rgba(255,255,255,.9);font-size:22px;line-height:1;cursor:pointer;color:#333;z-index:2}',
    '.ksw-code{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
    '.ksw-code code{font:800 22px/1 var(--font-body-family,Lato),sans-serif;letter-spacing:.1em;color:rgb(' + BROWN + ');background:rgb(' + CREAM + ');border:2px dashed rgb(' + GOLD + ');border-radius:10px;padding:10px 16px}',
    '.ksw-code button{height:40px;padding:0 16px;border-radius:999px;border:1.5px solid rgb(' + BROWN + ');background:#fff;color:rgb(' + BROWN + ');font:inherit;font-size:13px;font-weight:700;cursor:pointer}',
    '@media (max-width:767px){',
    ' .ksw-chat{right:10px;bottom:calc(var(--kfn-h,0px) + 10px)}',
    ' .ksw-launch{height:44px;padding:0 8px;width:44px;justify-content:center}.ksw-launch span{display:none}.ksw-launch i{background:none}',
    ' .ksw-panel{bottom:54px;width:calc(100vw - 20px)}',
    ' .ksw-pop{align-items:flex-end;padding:0}',
    ' .ksw-pop-box{grid-template-columns:1fr;border-radius:20px 20px 0 0}',
    ' .ksw-pop-img{min-height:150px}',
    ' .ksw-pop-b{padding:20px 18px calc(20px + env(safe-area-inset-bottom))}',
    ' .ksw-pop-b h2{font-size:30px}',
    '}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ------------------------------------------------------------ announcement bar */
  var ann = document.querySelector('.announcement-bar__message, .announcement-bar .announcement-bar__message') || (document.querySelector('[id$="__announcement-bar"] p') || null);
  if (ann) {
    var mob = window.innerWidth < 768;
    var msgs = mob ? ['🎁 <b>10% off</b> your first order: <b>WELCOME10</b>', '🚚 Free shipping on orders above ₹500'] : ['🎁 New here? Get <b>10% off</b> your first order with code <b>WELCOME10</b>', '🚚 Free shipping on orders above ₹500 · Dispatched in 2–3 business days'];
    ann.innerHTML = '<span class="ksw-ann">' + msgs.map(function (m, i) { return '<span' + (i ? '' : ' class="is-on"') + '>' + m + '</span>'; }).join('') + '</span>';
    var spans = ann.querySelectorAll('.ksw-ann span'), ai = 0;
    setInterval(function () { if (document.hidden) return; spans[ai].classList.remove('is-on'); ai = (ai + 1) % spans.length; spans[ai].classList.add('is-on'); }, 4500);
  }

  /* ------------------------------------------------------------ help chat */
  var CHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5" stroke-linecap="round"/></svg>';
  var QA = [
    ['Which size should I buy?', 'Tap <b>Size guide</b> on any product page to compare every size, how many people it serves and its weight, and add the right one straight from there.'],
    ['Does it work on induction?', 'Products marked "Induction Friendly" – Platinum Triply, most Hard Anodised and many cast iron pieces – work on induction. <a href="/collections/cookware">Browse cookware</a>.'],
    ['When will my order arrive?', 'Orders are dispatched in 2–3 business days and delivered in 2–7 business days. Enter your pincode on any product page to see the dates for your area.'],
    ['Returns & warranty', 'Vinod products carry a manufacturer warranty against manufacturing defects. Returns are accepted within 7 days for defects or damage in shipping. <a href="/policies/refund-policy">Return policy</a>'],
    ['Bulk or corporate order', 'See <a href="/collections/corporate-gifting">corporate gifts</a>, then write to <a href="mailto:customercare@vinodcookware.com">customercare@vinodcookware.com</a> with the quantity and budget and Kraft\'s team will send a quote.'],
    ['Talk to a person', 'Write to <a href="mailto:customercare@vinodcookware.com">customercare@vinodcookware.com</a> or use the <a href="/pages/contact-us">contact page</a>.']
  ];
  var chat = document.createElement('div'); chat.className = 'ksw-chat';
  chat.innerHTML = '<div class="ksw-panel" role="dialog" aria-label="Help"><div class="ksw-ph"><i>V</i><div><b>Vinod help</b><small>Quick answers, any time</small></div><button type="button" data-ksw-close aria-label="Close help">×</button></div>' +
    '<div class="ksw-pb" id="ksw-pb"></div><div class="ksw-pf">Mockup: live chat or WhatsApp would connect here.</div></div>' +
    '<button type="button" class="ksw-launch" aria-expanded="false" aria-label="Need help choosing?"><i>' + CHAT + '</i><span>Need help choosing?</span></button>';
  document.body.appendChild(chat);
  var pb = chat.querySelector('#ksw-pb');
  function chatHome() { pb.innerHTML = '<div class="ksw-msg">Hi! 👋 What can we help you with?</div><div class="ksw-qs">' + QA.map(function (q, i) { return '<button type="button" data-ksw-q="' + i + '">' + q[0] + '</button>'; }).join('') + '</div>'; }
  chatHome();
  setTimeout(function () { chat.classList.add('is-mini'); }, PDP ? 0 : 8000);
  chat.addEventListener('click', function (e) {
    if (e.target.closest('.ksw-launch')) { var o = chat.classList.toggle('is-open'); chat.querySelector('.ksw-launch').setAttribute('aria-expanded', o); return; }
    if (e.target.closest('[data-ksw-close]')) { chat.classList.remove('is-open'); return; }
    var q = e.target.closest('[data-ksw-q]');
    if (q) { var x = QA[+q.dataset.kswQ]; pb.innerHTML = '<div class="ksw-msg me">' + esc(x[0]) + '</div><div class="ksw-msg">' + x[1] + '</div><div class="ksw-qs"><button type="button" data-ksw-back>← Ask something else</button></div>'; return; }
    if (e.target.closest('[data-ksw-back]')) { chatHome(); return; }
    var g = e.target.closest('[data-ksw-go]');
    if (g) { e.preventDefault(); chat.classList.remove('is-open'); var t = document.getElementById(g.dataset.kswGo); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });

  /* ------------------------------------------------------------ first-visit offer */
  var FORCE = /[?&]popup=1/.test(location.search);
  if (PDP && !FORCE) return;
  if (get('vinod_welcome_seen') && !FORCE) return;
  var pop = document.createElement('div'); pop.className = 'ksw-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-label', 'First order offer');
  pop.innerHTML = '<div class="ksw-pop-box"><button type="button" class="ksw-pop-x" data-ksw-pclose aria-label="Close">×</button>' +
    '<div class="ksw-pop-img" style="background-image:url(' + popImg() + ')"></div>' +
    '<form class="ksw-pop-b" novalidate><em>Welcome to Vinod</em><h2>10% off your first order</h2><p>Share your mobile number or email and we\'ll send your code, plus care tips and early access to sales.</p>' +
    '<input type="text" name="c" placeholder="Mobile number or email" aria-label="Mobile number or email" autocomplete="email"><button type="submit" class="ksw-pop-go">Get my 10% off</button>' +
    '<button type="button" class="ksw-pop-no" data-ksw-pclose>No thanks, I\'ll pay full price</button><small>On orders over ₹999, max discount ₹300.</small></form></div>';
  document.body.appendChild(pop);
  function popImg() { var M = window.KraftMock, p = M && M.products.filter(function (x) { return /gift set|cookware set/i.test(x.title) && x.images.length; })[0]; return p ? p.images[0].replace(/^\/\//, 'https://') + (p.images[0].indexOf('?') > -1 ? '&' : '?') + 'width=700' : ''; }
  var shown = false;
  function show() { if (shown || document.querySelector('.kc.is-open, .kvm.is-open, .ksg.is-open')) return; shown = true; set('vinod_welcome_seen', '1'); pop.classList.add('is-open'); }
  function hide() { pop.classList.remove('is-open'); }
  pop.addEventListener('click', function (e) {
    if (e.target === pop || e.target.closest('[data-ksw-pclose]')) { hide(); return; }
    var c = e.target.closest('[data-ksw-copy]'); if (c) { try { navigator.clipboard.writeText('WELCOME10'); } catch (x) {} c.textContent = 'Copied'; return; }
    if (e.target.closest('[data-ksw-apply]')) { if (KC) { KC.setCoupon('WELCOME10'); KC.toast('<span class="kc-toast-ok">✓</span>WELCOME10 saved. It applies in your cart on orders over ₹999.'); } if (window.KraftHome) window.KraftHome.refresh(); hide(); }
  });
  pop.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var inp = this.elements.c, v = inp.value.trim(), ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) || /^(\+?91)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, ''));
    if (!ok) { inp.classList.add('is-bad'); inp.focus(); return; }
    this.innerHTML = '<em>You\'re in</em><h2>Here\'s your code</h2><div class="ksw-code"><code>WELCOME10</code><button type="button" data-ksw-copy>Copy</button></div><p>10% off your first order over ₹999 (max ₹300). Save it to your cart now and it applies automatically.</p>' +
      '<button type="button" class="ksw-pop-go" data-ksw-apply>Save to my cart & keep shopping</button><small>Mockup: nothing was sent.</small>';
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  if (FORCE) { setTimeout(show, 600); return; }
  setTimeout(show, 15000);
  document.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY <= 0 && window.innerWidth > 767) show(); });
})();
