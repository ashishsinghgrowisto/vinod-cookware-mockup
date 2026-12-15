/* Vinod — shoppable reels on the home page and product pages (mockup).
 * Source: Vinod's own Instagram reels (@vinod_cookware), self-hosted in the mockup, each tagged to a product by its caption.
 * Videos featuring the product being viewed come first, then videos from the same kind of product,
 * then the rest. Cards autoplay muted while on screen; tapping opens a full player with sound,
 * the creator's caption and the tagged product with Add to cart. */
(function () {
  'use strict';
  var UGC = window.__KRAFT_UGC || [], VM = window.KraftVariantModal, M = window.KraftMock;
  if (!UGC.length || !M) return;
  var SEL = '.product__info-container product-form form[data-type="add-to-cart-form"]';
  var f0 = document.querySelector(SEL), HOME = !f0 && /^\/?$/.test(location.pathname) && !/[?&]home=current/.test(location.search);
  if (!f0 && !HOME) return;
  var handle = f0 ? (location.pathname.split('/products/')[1] || '').split(/[/?#]/)[0] : null;
  var BY_ID = {}, BY_H = {}; M.products.forEach(function (p) { BY_ID[String(p.id)] = p; BY_H[p.handle] = p; });
  var me = handle ? BY_H[handle] : null; if (!me && !HOME) return;
  var BROWN = '183,28,28', GOLD = '183,28,28', CREAM = '253,245,243';

  function cents(x) { return Math.round(parseFloat(x || 0) * 100); }
  function money(c) { return '₹' + Math.round(c / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(src, w) { if (!src) return ''; src = src.replace(/^https?:/, 'https:').replace(/^\/\//, 'https://'); return src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }
  function prodOf(u) { for (var i = 0; i < u.pid.length; i++) if (BY_ID[u.pid[i]]) return BY_ID[u.pid[i]]; for (var j = 0; j < u.handles.length; j++) if (BY_H[u.handles[j]]) return BY_H[u.handles[j]]; return null; }
  function kindWords(p) { return ((p.product_type || '') + ' ' + (p.tags || []).join(' ')).toLowerCase(); }

  var list = UGC.map(function (u) { var p = prodOf(u); return { u: u, p: p, mine: !!p && !!me && p.handle === me.handle }; });
  var myKind = me ? kindWords(me) : '';
  list.forEach(function (x) {
    x.score = x.mine ? 100 : x.p ? 10 : 0;
    if (me && !x.mine && x.p) { (x.p.tags || []).forEach(function (t) { if (myKind.indexOf(String(t).toLowerCase()) > -1 && !/^(vinod|new arrivals|corporate)$/i.test(t)) x.score += 2; }); if ((x.p.product_type || '') === (me.product_type || '')) x.score += 5; }
  });
  list.sort(function (a, b) { return b.score - a.score; });
  var mineCount = list.filter(function (x) { return x.mine; }).length;

  /* ---------------------------------------------------------------- styles */
  var css = [
    '.kug{padding:44px 0 20px;font-family:var(--font-body-family,Lato),sans-serif;color:rgb(26,26,26)}',
    '.kug-in{max-width:1320px;margin:0 auto;padding:0 40px}',
    '.kug-h{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:18px}',
    '.kug-h h2{margin:0;font-family:var(--font-heading-family,Lato),sans-serif;font-weight:400;font-size:34px;line-height:1.1;color:rgb(' + BROWN + ');text-transform:uppercase}',
    '.kug-h p{margin:6px 0 0;font-size:14px;color:#6b5f58}',
    '.kug-nav{display:flex;gap:8px}',
    '.kug-nav button{width:40px;height:40px;border-radius:50%;border:1px solid rgba(' + BROWN + ',.35);background:#fff;color:rgb(' + BROWN + ');cursor:pointer;display:flex;align-items:center;justify-content:center}',
    '.kug-nav button:disabled{opacity:.35;cursor:default}',
    '.kug-nav svg{width:14px;height:14px}',
    '.kug-track{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:4px 2px 8px}',
    '.kug-track::-webkit-scrollbar{display:none}',
    '.kug-c{position:relative;flex:0 0 236px;aspect-ratio:9/16;border-radius:16px;overflow:hidden;background:#222;scroll-snap-align:start;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.12);border:0;padding:0;text-align:left;color:#fff;font:inherit}',
    '.kug-c video,.kug-c img.kug-po{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
    '.kug-c:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35) 0,rgba(0,0,0,0) 26%,rgba(0,0,0,0) 55%,rgba(0,0,0,.65) 100%);pointer-events:none}',
    '.kug-u{position:absolute;top:10px;left:10px;right:10px;z-index:2;display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;text-shadow:0 1px 3px rgba(0,0,0,.4)}',
    '.kug-u svg{width:16px;height:16px;flex:0 0 16px}',
    '.kug-tag{position:absolute;top:36px;left:10px;z-index:2;font-size:10.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;background:#fff;color:rgb(' + BROWN + ');border-radius:999px;padding:3px 8px}',
    '.kug-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2;width:54px;height:54px;border-radius:50%;background:rgba(255,255,255,.88);display:flex;align-items:center;justify-content:center;color:#222;transition:opacity .2s}',
    '.kug-play svg{width:20px;height:20px;margin-left:3px}',
    '.kug-c.is-playing .kug-play{opacity:0}',
    '.kug-p{position:absolute;left:8px;right:8px;bottom:8px;z-index:3;display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.96);color:rgb(26,26,26);border-radius:12px;padding:6px}',
    '.kug-p img{width:40px;height:40px;border-radius:8px;object-fit:cover;flex:0 0 40px}',
    '.kug-p span{flex:1;min-width:0;font-size:12px;line-height:1.25}',
    '.kug-p b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.kug-p i{font-style:normal;font-weight:700;color:rgb(' + BROWN + ')}',
    '.kug-p em{flex:0 0 30px;width:30px;height:30px;border-radius:50%;background:rgb(' + GOLD + ');color:#fff;font-style:normal;font-size:18px;display:flex;align-items:center;justify-content:center}',
    /* player */
    '.kugp{position:fixed;inset:0;z-index:2147482500;display:none;align-items:center;justify-content:center;background:rgba(12,9,6,.86);font-family:var(--font-body-family,Lato),sans-serif}',
    '.kugp.is-open{display:flex}',
    '.kugp-box{position:relative;display:flex;width:min(920px,calc(100vw - 48px));height:min(86vh,720px);background:#fff;border-radius:18px;overflow:hidden}',
    '.kugp-v{position:relative;flex:0 0 auto;height:100%;aspect-ratio:9/16;background:#000}',
    '.kugp-v video{width:100%;height:100%;object-fit:cover;display:block}',
    '.kugp-side{flex:1;min-width:0;display:flex;flex-direction:column;padding:20px 22px;color:rgb(26,26,26);overflow:auto}',
    '.kugp-u{display:flex;align-items:center;gap:8px;font-weight:600;font-size:14px;color:rgb(26,26,26);text-decoration:none}',
    '.kugp-u svg{width:20px;height:20px;color:#c13584}',
    '.kugp-cap{margin:12px 0 16px;font-size:14px;line-height:1.55;color:#4a403b;white-space:pre-line;max-height:9.3em;overflow:hidden;position:relative}',
    '.kugp-cap.is-full{max-height:none}',
    '.kugp-more{border:0;background:none;padding:0;font:inherit;font-size:13px;font-weight:600;color:rgb(' + BROWN + ');cursor:pointer;align-self:flex-start;margin:-10px 0 16px;text-decoration:underline}',
    '.kugp-prod{margin-top:auto;border:1px solid rgba(' + BROWN + ',.2);border-radius:14px;padding:12px;display:grid;grid-template-columns:72px 1fr;gap:12px;background:rgb(' + CREAM + ')}',
    '.kugp-prod img{width:72px;height:72px;border-radius:10px;object-fit:cover;background:#fff}',
    '.kugp-prod a.t{font-weight:600;font-size:14px;line-height:1.35;color:rgb(26,26,26);text-decoration:none;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.kugp-prod .px{margin-top:4px;font-size:14px}.kugp-prod .px b{color:rgb(' + BROWN + ')}.kugp-prod .px s{color:#8b7f78;font-size:12px;margin-left:6px}.kugp-prod .px em{font-style:normal;color:#1d8a3a;font-weight:700;font-size:12px;margin-left:6px}',
    '.kugp-btns{grid-column:1/-1;display:flex;gap:8px}',
    '.kugp-btns button,.kugp-btns a{flex:1;height:46px;border-radius:999px;font:inherit;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center;cursor:pointer;text-decoration:none}',
    '.kugp-add{border:0;background:rgb(' + BROWN + ');color:#fff}.kugp-add:hover{background:#951515}',
    '.kugp-view{border:1.5px solid rgb(' + BROWN + ');background:#fff;color:rgb(' + BROWN + ')}',
    '.kugp-x{position:absolute;top:14px;right:14px;z-index:3;width:40px;height:40px;border-radius:50%;border:0;background:rgba(0,0,0,.06);cursor:pointer;display:flex;align-items:center;justify-content:center;color:#222}',
    '.kugp-x svg{width:14px;height:14px}',
    '.kugp-arr{position:absolute;top:50%;transform:translateY(-50%);width:46px;height:46px;border-radius:50%;border:0;background:#fff;color:#222;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,.25)}',
    '.kugp-arr svg{width:16px;height:16px}',
    '.kugp-arr.l{left:-64px}.kugp-arr.r{right:-64px}',
    '.kugp-mute{position:absolute;bottom:14px;right:14px;z-index:2;width:38px;height:38px;border-radius:50%;border:0;background:rgba(0,0,0,.5);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}',
    '.kugp-mute svg{width:18px;height:18px}',
    '@media (max-width:1100px){.kugp-arr.l{left:8px}.kugp-arr.r{right:8px}}',
    '@media (max-width:767px){',
    '.kug{padding:32px 0 12px}.kug-in{padding:0 16px}.kug-h h2{font-size:24px}.kug-nav{display:none}',
    '.kug-c{flex-basis:44vw;max-width:200px;border-radius:14px}',
    '.kug-p{left:6px;right:6px;bottom:6px;padding:5px;gap:6px}.kug-p img{width:32px;height:32px;flex-basis:32px}.kug-p span{font-size:11px}.kug-p em{width:26px;height:26px;flex-basis:26px;font-size:16px}',
    '.kugp{background:#000}',
    '.kugp-box{width:100vw;height:100dvh;border-radius:0;flex-direction:column;background:#000}',
    '.kugp-v{position:absolute;inset:0;aspect-ratio:auto;width:100%}',
    '.kugp-side{position:absolute;left:0;right:0;bottom:0;z-index:2;padding:14px 14px calc(14px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.75) 30%);color:#fff;overflow:visible}',
    '.kugp-u{color:#fff}.kugp-u svg{color:#fff}.kugp-cap{color:#eee;max-height:3.1em;margin:6px 0 10px;font-size:13px}.kugp-more{color:#fff;margin:-6px 0 10px}',
    '.kugp-prod{grid-template-columns:52px 1fr;padding:10px;background:rgba(255,255,255,.96)}.kugp-prod img{width:52px;height:52px}.kugp-btns button,.kugp-btns a{height:42px}',
    '.kugp-x{background:rgba(0,0,0,.45);color:#fff;top:calc(12px + env(safe-area-inset-top))}',
    '.kugp-mute{top:calc(12px + env(safe-area-inset-top));right:62px;bottom:auto}',
    '.kugp-arr{display:none}',
    '}',
    'html.kug-lock,html.kug-lock body{overflow:hidden!important}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor"/></svg>';
  var PLAY = '<svg viewBox="0 0 20 20"><path d="M5 3l12 7-12 7z" fill="currentColor"/></svg>';
  var L = '<svg viewBox="0 0 12 12" fill="none"><path d="M7.5 2.5L4 6l3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var R = '<svg viewBox="0 0 12 12" fill="none"><path d="M4.5 2.5L8 6l-3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var X = '<svg viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  var SOUND_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l4 6M21 9l-4 6" stroke-linecap="round"/></svg>';
  var SOUND_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" stroke-linecap="round"/></svg>';

  function priceOf(p) { var v = p.variants.filter(function (x) { return x.available; })[0] || p.variants[0]; return { now: cents(v.price), was: cents(v.compare_at_price), v: v }; }

  /* ---------------------------------------------------------------- section */
  var sec = document.createElement('section'); sec.className = 'kug'; sec.id = 'vinod-reels'; sec.setAttribute('aria-label', 'Customer videos');
  var cards = list.map(function (x, i) {
    var p = x.p, pr = p ? priceOf(p) : null;
    return '<button type="button" class="kug-c" data-ug="' + i + '" aria-label="Play video by @' + esc(x.u.user) + (p ? ' featuring ' + esc(p.title) : '') + '">' +
      '<img class="kug-po" src="' + esc(img(x.u.poster, 480)) + '" alt="" loading="lazy">' +
      '<video muted playsinline loop preload="none" data-src="' + esc(x.u.src) + '" poster="' + esc(img(x.u.poster, 480)) + '"></video>' +
      '<span class="kug-u">' + IG + '@' + esc(x.u.user) + '</span>' + (x.mine ? '<span class="kug-tag">This product</span>' : '') +
      '<span class="kug-play" aria-hidden="true">' + PLAY + '</span>' +
      (p ? '<span class="kug-p"><img src="' + esc(img(p.images[0], 100)) + '" alt=""><span><b>' + esc(p.title) + '</b><i>' + money(pr.now) + '</i></span><em aria-hidden="true">+</em></span>' : '') + '</button>';
  }).join('');
  sec.innerHTML = '<div class="kug-in"><div class="kug-h"><div><h2>' + (HOME ? 'Shop the reels' : 'Seen on our reels') + '</h2><p>' +
    (mineCount ? mineCount + ' reel' + (mineCount > 1 ? 's' : '') + ' featuring this product, and more from @vinod_cookware' : 'Vinod in action, from @vinod_cookware. Tap a reel to shop what\'s in it') + '</p></div>' +
    '<div class="kug-nav"><button type="button" data-ug-nav="-1" aria-label="Previous videos">' + L + '</button><button type="button" data-ug-nav="1" aria-label="Next videos">' + R + '</button></div></div>' +
    '<div class="kug-track">' + cards + '</div></div>';

  function mount() {
    if (sec.isConnected) return;
    if (HOME) { var slot = document.getElementById('kh-ugc-slot'); if (!slot) return; slot.appendChild(sec); setup(); return; }
    var main = document.querySelector('media-gallery') && document.querySelector('media-gallery').closest('.shopify-section');
    if (main) main.parentNode.insertBefore(sec, main.nextSibling); else return;
    setup();
  }
  var io = null;
  function setup() {
    var tr = sec.querySelector('.kug-track');
    function navState() { var b = sec.querySelectorAll('[data-ug-nav]'), max = tr.scrollWidth - tr.clientWidth - 2; b[0].disabled = tr.scrollLeft <= 2; b[1].disabled = tr.scrollLeft >= max; }
    tr.addEventListener('scroll', navState, { passive: true }); navState();
    sec.addEventListener('click', function (e) {
      var n = e.target.closest('[data-ug-nav]');
      if (n) { tr.scrollBy({ left: (+n.dataset.ugNav) * (tr.clientWidth * 0.8), behavior: 'smooth' }); return; }
      var c = e.target.closest('[data-ug]'); if (c) openPlayer(+c.dataset.ug);
    });
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          var v = en.target.querySelector('video'), card = en.target;
          if (en.isIntersecting && en.intersectionRatio > 0.6) {
            if (!v.src) v.src = v.dataset.src;
            var pr = v.play(); if (pr && pr.then) pr.then(function () { card.classList.add('is-playing'); }).catch(function () {});
          } else { v.pause(); card.classList.remove('is-playing'); }
        });
      }, { threshold: [0, 0.6, 1] });
      sec.querySelectorAll('.kug-c').forEach(function (c) { io.observe(c); });
    }
  }

  /* ---------------------------------------------------------------- full player */
  var pl = document.createElement('div'); pl.className = 'kugp'; pl.setAttribute('role', 'dialog'); pl.setAttribute('aria-modal', 'true'); pl.setAttribute('aria-label', 'Customer video');
  document.body.appendChild(pl);
  var cur = -1, muted = false, lastFocus = null;
  function openPlayer(i) {
    cur = (i + list.length) % list.length; lastFocus = lastFocus || document.activeElement;
    sec.querySelectorAll('video').forEach(function (v) { v.pause(); });
    var x = list[cur], p = x.p, pr = p ? priceOf(p) : null;
    var multi = p && p.variants.length > 1 && !/default title/i.test(p.variants[0].title);
    var off = pr && pr.was > pr.now ? Math.round((pr.was - pr.now) / pr.was * 100) : 0;
    pl.innerHTML = '<div class="kugp-box"><div class="kugp-v"><video playsinline loop autoplay src="' + esc(x.u.src) + '" poster="' + esc(img(x.u.poster, 720)) + '"' + (muted ? ' muted' : '') + '></video>' +
      '<button type="button" class="kugp-mute" data-ug-mute aria-label="' + (muted ? 'Unmute' : 'Mute') + '">' + (muted ? SOUND_OFF : SOUND_ON) + '</button></div>' +
      '<div class="kugp-side"><a class="kugp-u" href="' + esc(x.u.profile || '#') + '" target="_blank" rel="noopener">' + IG + '@' + esc(x.u.user) + '</a>' +
      '<div class="kugp-cap">' + esc(x.u.caption) + '</div>' + (x.u.caption.length > 160 ? '<button type="button" class="kugp-more" data-ug-more>Read more</button>' : '') +
      (p ? '<div class="kugp-prod"><img src="' + esc(img(p.images[0], 160)) + '" alt=""><div><a class="t" href="/products/' + p.handle + '">' + esc(p.title) + '</a>' +
        '<div class="px">' + (multi ? 'From ' : '') + '<b>' + money(pr.now) + '</b>' + (off ? '<s>' + money(pr.was) + '</s><em>' + off + '% OFF</em>' : '') + '</div></div>' +
        '<div class="kugp-btns">' + (me && p.handle === me.handle ? '' : '<a class="kugp-view" href="/products/' + p.handle + '">View product</a>') +
        '<button type="button" class="kugp-add" data-ug-add>' + (multi ? 'Choose option' : 'Add to cart') + '</button></div></div>' : '') + '</div>' +
      '<button type="button" class="kugp-x" data-ug-close aria-label="Close video">' + X + '</button>' +
      '<button type="button" class="kugp-arr l" data-ug-step="-1" aria-label="Previous video">' + L + '</button><button type="button" class="kugp-arr r" data-ug-step="1" aria-label="Next video">' + R + '</button></div>';
    pl.classList.add('is-open'); document.documentElement.classList.add('kug-lock');
    var v = pl.querySelector('video'); var pp = v.play(); if (pp && pp.catch) pp.catch(function () { v.muted = true; muted = true; v.play(); });
    setTimeout(function () { pl.querySelector('.kugp-x').focus({ preventScroll: true }); }, 50);
  }
  function closePlayer() {
    var v = pl.querySelector('video'); if (v) v.pause();
    pl.classList.remove('is-open'); pl.innerHTML = ''; document.documentElement.classList.remove('kug-lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); lastFocus = null;
  }
  pl.addEventListener('click', function (e) {
    if (e.target === pl || e.target.closest('[data-ug-close]')) { closePlayer(); return; }
    var s = e.target.closest('[data-ug-step]'); if (s) { openPlayer(cur + +s.dataset.ugStep); return; }
    if (e.target.closest('[data-ug-mute]')) { var v = pl.querySelector('video'); muted = !muted; v.muted = muted; e.target.closest('[data-ug-mute]').innerHTML = muted ? SOUND_OFF : SOUND_ON; return; }
    if (e.target.closest('[data-ug-more]')) { pl.querySelector('.kugp-cap').classList.add('is-full'); e.target.closest('[data-ug-more]').remove(); return; }
    if (e.target.closest('[data-ug-add]')) {
      var p = list[cur].p; if (!p) return;
      var multi = p.variants.length > 1 && !/default title/i.test(p.variants[0].title);
      closePlayer();
      if (multi && VM) VM.open(p.handle, null);
      else if (VM && VM.add) VM.add(priceOf(p).v.id, 1, null);
    }
  });
  document.addEventListener('keydown', function (e) {
    if (!pl.classList.contains('is-open')) return;
    if (e.key === 'Escape') closePlayer();
    if (e.key === 'ArrowRight') openPlayer(cur + 1);
    if (e.key === 'ArrowLeft') openPlayer(cur - 1);
  });
  var sx = null;
  pl.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  pl.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 60 && !e.target.closest('.kugp-prod')) openPlayer(cur + (dx < 0 ? 1 : -1)); });

  mount(); var tries = 0, iv = setInterval(function () { mount(); if (sec.isConnected || ++tries > 20) clearInterval(iv); }, 300);
  window.KraftUGC = { section: sec };
})();
