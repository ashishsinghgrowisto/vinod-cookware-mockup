/* Vinod Cookware mockup — offline "Shopify backend" for the Dawn theme.
 * Answers the theme's fetch() calls from responses captured on the live store (window.__MOCK_MANIFEST)
 * or from a localStorage cart. Exposes window.KraftMock (shared API used by the CRO modules). */
(function () {
  'use strict';
  var MAN = window.__MOCK_MANIFEST || {};
  var PRODUCTS = window.__MOCK_PRODUCTS || [];
  var OPTVAL = window.__MOCK_OPTVAL || {};
  var nativeFetch = window.fetch.bind(window);
  var CART_KEY = 'vinod_mock_cart_v1';

  var byVariant = {}, byHandle = {}, byId = {};
  PRODUCTS.forEach(function (p) {
    byHandle[p.handle] = p; byId[p.id] = p;
    p.variants.forEach(function (v) { byVariant[v.id] = { p: p, v: v }; });
  });

  function cents(x) { return Math.round(parseFloat(x || 0) * 100); }
  function money(c) { var n = (c / 100).toFixed(2).split('.'); return '₹' + n[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + n[1]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function json(obj, status) { return new Response(JSON.stringify(obj), { status: status || 200, headers: { 'Content-Type': 'application/json' } }); }
  function text(t, type) { return new Response(t, { status: 200, headers: { 'Content-Type': type || 'text/html; charset=utf-8' } }); }
  function stored(key) { var h = MAN[key]; if (!h) return null; return nativeFetch('/mock/r/' + h + '.txt').then(function (r) { return r.text(); }); }
  function imgUrl(src, w) { if (!src) return ''; src = src.replace(/^https?:/, ''); return 'https:' + src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }

  /* ------------------------------------------------------------ cart */
  function load() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || { items: [], note: '', attributes: {} }; } catch (e) { return { items: [], note: '', attributes: {} }; } }
  function save(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} }
  function lineFor(it, idx) {
    var rec = byVariant[it.id]; if (!rec) return null;
    var p = rec.p, v = rec.v, price = cents(v.price), cmp = v.compare_at_price ? Math.max(cents(v.compare_at_price), price) : price;
    var img = v.featured_image || p.images[0] || '';
    var def = p.variants.length === 1 && /default title/i.test(v.title);
    var opts = (p.options || []).map(function (n, i) { return { name: n, value: v.options ? v.options[i] : v.title }; });
    return {
      id: v.id, variant_id: v.id, key: v.id + ':mock' + idx, product_id: p.id, quantity: it.quantity,
      title: p.title + (def ? '' : ' - ' + v.title), product_title: p.title, variant_title: def ? null : v.title,
      price: price, original_price: price, discounted_price: price, final_price: price,
      line_price: price * it.quantity, original_line_price: price * it.quantity, final_line_price: price * it.quantity,
      compare_at_price: cmp, total_discount: 0, discounts: [], sku: v.sku || '', vendor: p.vendor,
      properties: it.properties || {}, product_has_only_default_variant: def,
      url: '/products/' + p.handle + '?variant=' + v.id, handle: p.handle, product_type: p.product_type || '',
      image: img ? 'https:' + img.replace(/^https?:/, '') : null,
      featured_image: { url: img ? 'https:' + img.replace(/^https?:/, '') : null, alt: p.title },
      options_with_values: def ? [{ name: 'Title', value: 'Default Title' }] : opts,
      variant_options: def ? ['Default Title'] : opts.map(function (o) { return o.value; })
    };
  }
  function cartJSON() {
    var c = load(), items = [];
    c.items.forEach(function (it, i) { var l = lineFor(it, i); if (l) items.push(l); });
    var total = items.reduce(function (a, l) { return a + l.final_line_price; }, 0);
    return { token: 'mock-cart', note: c.note || '', attributes: c.attributes || {}, original_total_price: total, total_price: total,
      total_discount: 0, item_count: items.reduce(function (a, l) { return a + l.quantity; }, 0), items: items, currency: 'INR',
      items_subtotal_price: total, requires_shipping: items.length > 0, cart_level_discount_applications: [], discount_codes: [] };
  }
  function addItems(list) {
    var c = load(), added = [];
    list.forEach(function (x) {
      var id = parseInt(x.id, 10), q = parseInt(x.quantity || 1, 10) || 1;
      if (!byVariant[id]) return;
      var ex = c.items.filter(function (i) { return i.id === id; })[0];
      if (ex) ex.quantity += q; else c.items.push({ id: id, quantity: q, properties: x.properties || {} });
      added.push(id);
    });
    save(c);
    var cj = cartJSON();
    return added.map(function (id) { return cj.items.filter(function (l) { return l.id === id; })[0]; }).filter(Boolean);
  }
  function changeLine(b) {
    var c = load(), q = parseInt(b.quantity, 10), idx = b.line ? parseInt(b.line, 10) - 1 : -1;
    if (idx < 0 && b.id) { var id = String(b.id).split(':')[0]; c.items.forEach(function (it, i) { if (String(it.id) === id) idx = i; }); }
    if (idx >= 0 && c.items[idx]) { if (q <= 0) c.items.splice(idx, 1); else c.items[idx].quantity = q; }
    save(c);
  }
  function bubble(cj) {
    return '<div id="shopify-section-cart-icon-bubble" class="shopify-section">' + (cj.item_count ? '<div class="cart-count-bubble"><span aria-hidden="true">' + cj.item_count + '</span></div>' : '') + '</div>';
  }
  function sectionsPayload(names, cj) {
    var out = {}; cj = cj || cartJSON();
    (names || []).forEach(function (n) { out[n] = n === 'cart-icon-bubble' ? bubble(cj) : '<div id="shopify-section-' + esc(n) + '" class="shopify-section"></div>'; });
    return Promise.resolve(out);
  }
  function readBody(init) {
    var b = init && init.body; if (!b) return {};
    if (typeof b === 'string') { try { return JSON.parse(b); } catch (e) { return Object.fromEntries(new URLSearchParams(b)); } }
    if (b instanceof FormData || b instanceof URLSearchParams) {
      var o = {};
      b.forEach(function (v, k) {
        if (k === 'sections') o.sections = String(v).split(',');
        else if (/^properties\[/.test(k)) { o.properties = o.properties || {}; o.properties[k.slice(11, -1)] = v; }
        else o[k] = v;
      });
      return o;
    }
    return {};
  }
  function sectionList(s) { if (!s) return []; return Array.isArray(s) ? s : String(s).split(','); }

  /* ------------------------------------------------------------ predictive search (Dawn) */
  function searchSuggest(q) {
    var base = Object.keys(MAN).filter(function (k) { return k.indexOf('/search/suggest?q=kadai') === 0; })[0];
    var exact = '/search/suggest?q=' + encodeURIComponent(q) + '&section_id=predictive-search';
    if (MAN[exact]) return stored(exact);
    return stored(base).then(function (tpl) {
      var doc = new DOMParser().parseFromString(tpl, 'text/html'), words = q.toLowerCase().trim().split(/\s+/);
      var hits = PRODUCTS.filter(function (p) {
        var t = (p.title + ' ' + (p.product_type || '') + ' ' + (p.tags || []).join(' ')).toLowerCase();
        return words.every(function (w) { return t.indexOf(w) > -1; });
      }).slice(0, 8);
      var ul = doc.querySelector('#predictive-search-results-products-list');
      if (ul) {
        var proto = ul.querySelector('li'); ul.innerHTML = '';
        hits.forEach(function (p, i) {
          if (!proto) return;
          var li = proto.cloneNode(true); li.id = 'predictive-search-option-product-' + (i + 1);
          li.querySelectorAll('a').forEach(function (a) { a.setAttribute('href', '/products/' + p.handle); });
          var im = li.querySelector('img'); if (im && p.images[0]) { im.src = imgUrl(p.images[0], 150); im.removeAttribute('srcset'); im.alt = p.title; }
          var t = li.querySelector('.predictive-search__item-heading'); if (t) t.textContent = p.title;
          var pr = li.querySelector('.price'); if (pr) pr.outerHTML = '<div class="price"><span class="price-item price-item--sale">' + money(cents(p.variants[0].price)) + '</span></div>';
          ul.appendChild(li);
        });
      }
      doc.querySelectorAll('#predictive-search-results-queries-list mark, .predictive-search__search-for-button-text, [data-predictive-search-search-for-text]').forEach(function (m) { m.textContent = q; });
      if (!hits.length && ul) ul.innerHTML = '<li style="padding:12px 16px">No products found for “' + esc(q) + '”</li>';
      return doc.body.innerHTML;
    });
  }

  /* ------------------------------------------------------------ collection filters/sort (client-side on the captured grid) */
  var ORIG = null;
  function facetsSection(path, sp) {
    if (!ORIG) ORIG = document.documentElement.outerHTML;
    var doc = new DOMParser().parseFromString(ORIG, 'text/html');
    var avail = sp.getAll('filter.v.availability'), gte = sp.get('filter.v.price.gte'), lte = sp.get('filter.v.price.lte'), sort = sp.get('sort_by');
    var other = {};
    sp.forEach(function (v, k) { if (/^filter\.p\./.test(k) || /^filter\.v\.option/.test(k)) (other[k] = other[k] || []).push(v.toLowerCase()); });
    var grid = doc.querySelector('#product-grid');
    if (grid) {
      var items = Array.prototype.slice.call(grid.querySelectorAll(':scope > .grid__item'));
      items.forEach(function (li) {
        var a = li.querySelector('a[href*="/products/"]'); if (!a) return;
        var p = byHandle[(a.getAttribute('href').split('/products/')[1] || '').split(/[?#]/)[0]]; if (!p) return;
        var ok = p.variants.some(function (v) {
          var pr = parseFloat(v.price);
          if (avail.length && avail.indexOf(v.available ? '1' : '0') < 0) return false;
          if (gte && pr < parseFloat(gte)) return false;
          if (lte && pr > parseFloat(lte)) return false;
          return true;
        });
        Object.keys(other).forEach(function (k) {
          var hay = (p.product_type + ' ' + (p.tags || []).join(' ') + ' ' + p.variants.map(function (v) { return v.title; }).join(' ') + ' ' + p.title).toLowerCase();
          if (!other[k].some(function (val) { return hay.indexOf(val.replace(/-/g, ' ')) > -1 || hay.indexOf(val) > -1; })) ok = false;
        });
        li.__p = p;
        if (!ok) li.remove();
      });
      var cmp = { 'price-ascending': function (a, b) { return a.variants[0].price - b.variants[0].price; }, 'price-descending': function (a, b) { return b.variants[0].price - a.variants[0].price; },
        'title-ascending': function (a, b) { return a.title.localeCompare(b.title); }, 'title-descending': function (a, b) { return b.title.localeCompare(a.title); } }[sort];
      if (cmp) {
        var live = Array.prototype.slice.call(grid.querySelectorAll(':scope > .grid__item'));
        live.sort(function (x, y) { return x.__p && y.__p ? cmp(x.__p, y.__p) : 0; }).forEach(function (n) { grid.appendChild(n); });
      }
      var cnt = doc.querySelectorAll('#ProductCount, #ProductCountDesktop');
      var n = grid.querySelectorAll(':scope > .grid__item').length;
      cnt.forEach(function (c) { c.textContent = n + ' products'; });
    }
    doc.querySelectorAll('input[type=checkbox][name^="filter."]').forEach(function (i) { if (sp.getAll(i.name).indexOf(i.value) > -1) i.setAttribute('checked', ''); else i.removeAttribute('checked'); });
    return doc.documentElement.outerHTML;
  }

  /* ------------------------------------------------------------ variant sections */
  function variantSection(path, sp) {
    var handle = path.split('/')[2], sid = sp.get('section_id'), p = byHandle[handle]; if (!p) return null;
    var vid = sp.get('variant'), ov = sp.get('option_values');
    if (!vid && ov) {
      var map = OPTVAL[handle] || {}, chosen = [];
      ov.split(',').forEach(function (id) { var e = map[id]; if (e) chosen[e[0] - 1] = e[1]; });
      var cand = p.variants.filter(function (v) { return chosen.every(function (val, i) { return val == null || (v.options && v.options[i] === val); }); });
      var v = cand.filter(function (x) { return x.available; })[0] || cand[0];
      vid = v && v.id;
    }
    var key = Object.keys(MAN).filter(function (k) { return k.indexOf(path + '?variant=' + vid + '&section_id=') === 0; })[0];
    if (!key) {
      // single-variant products: answer with the main section of the current page
      var el = sid && document.getElementById('shopify-section-' + sid);
      return el ? Promise.resolve(el.outerHTML) : null;
    }
    return stored(key).then(function (html) {
      var ms = key.split('section_id=')[1];
      if (ms && sid && sid !== ms) html = html.split(ms).join(sid);
      return html;
    });
  }

  /* ------------------------------------------------------------ router */
  function route(url, init) {
    var method = ((init && init.method) || 'GET').toUpperCase();
    var path = url.pathname.replace(/\/+$/, '') || '/', sp = url.searchParams;
    var body = method === 'POST' ? readBody(init) : {};
    if (/^\/cart\/add(\.js)?$/.test(path)) {
      var list = body.items || [{ id: body.id, quantity: body.quantity, properties: body.properties }];
      var added = addItems(list), secs = sectionList(body.sections), cj = cartJSON();
      return sectionsPayload(secs, cj).then(function (s) {
        if (!added.length) return json({ status: 422, message: 'Cart Error', description: 'The product is already sold out.' }, 422);
        var res = body.items ? { items: added } : JSON.parse(JSON.stringify(added[0]));
        if (secs.length) res.sections = s;
        try { document.dispatchEvent(new CustomEvent('kraft:cart-added', { detail: { items: added } })); } catch (e) {}
        return json(res);
      });
    }
    if (/^\/cart\/change(\.js)?$/.test(path)) { changeLine(body); var c2 = cartJSON(); return sectionsPayload(sectionList(body.sections), c2).then(function (s) { c2.sections = s; return json(c2); }); }
    if (/^\/cart\/update(\.js)?$/.test(path)) {
      var c = load();
      if (body.note != null) c.note = body.note;
      if (body.updates) Object.keys(body.updates).forEach(function (id) { c.items.forEach(function (it) { if (String(it.id) === String(id).split(':')[0]) it.quantity = parseInt(body.updates[id], 10); }); });
      c.items = c.items.filter(function (i) { return i.quantity > 0; }); save(c);
      var c3 = cartJSON(); return sectionsPayload(sectionList(body.sections), c3).then(function (s) { c3.sections = s; return json(c3); });
    }
    if (/^\/cart\/clear(\.js)?$/.test(path)) { save({ items: [], note: '', attributes: {} }); return Promise.resolve(json(cartJSON())); }
    if (path === '/cart.js' || path === '/cart.json') return Promise.resolve(json(cartJSON()));
    if (path === '/cart' && sp.get('section_id')) return Promise.resolve(text('<div id="shopify-section-' + esc(sp.get('section_id')) + '" class="shopify-section"></div>'));
    var secNames = sp.getAll('sections[]'); if (!secNames.length && sp.get('sections')) secNames = sp.get('sections').split(',');
    if (secNames.length) return sectionsPayload(secNames).then(function (s) { return json(s); });
    if (path === '/search/suggest') return searchSuggest(sp.get('q') || '').then(function (t) { return text(t || ''); });
    var full = path + (url.search || '');
    if (MAN[full]) return stored(full).then(function (t) { return text(t); });
    if (/^\/products\/[^/]+$/.test(path) && (sp.get('section_id') || sp.get('option_values'))) { var vs = variantSection(path, sp); if (vs) return vs.then(function (t) { return text(t || ''); }); }
    if (/^\/products\/[^/.]+\.js$/.test(path)) { var p = byHandle[path.slice(10, -3)]; if (p) return Promise.resolve(json(p)); }
    if (/^\/collections\//.test(path) && sp.get('section_id')) return Promise.resolve(text(facetsSection(path, sp)));
    if (/^\/recommendations\/products/.test(path)) return Promise.resolve(text('<div id="shopify-section-' + esc(sp.get('section_id')) + '" class="shopify-section"></div>'));
    if (/^\/(contact|account|localization)/.test(path) && method === 'POST') return Promise.resolve(json({ ok: true }));
    return null;
  }
  window.fetch = function (input, init) {
    try {
      var u = typeof input === 'string' ? input : (input && input.url) || String(input);
      if (!init && input && typeof input === 'object' && input.method) init = { method: input.method, headers: input.headers };
      var url = new URL(u, location.href);
      if (url.origin === location.origin && url.pathname.indexOf('/mock/') !== 0) { var r = route(url, init); if (r) return r; }
    } catch (e) { console.warn('[mock]', e); }
    return nativeFetch(input, init);
  };

  window.KraftMock = { cart: cartJSON, render: function () { return null; }, sections: sectionsPayload, money: money, products: PRODUCTS };

  /* ------------------------------------------------------------ static routing helpers */
  var sp0 = new URLSearchParams(location.search), pg = sp0.get('page');
  if (pg && pg !== '1' && /^\/(collections|blogs)\//.test(location.pathname)) location.replace(location.pathname.replace(/\/$/, '') + '/page-' + pg);
  window.KraftSearchUrl = function (q) { return '/collections/all?q=' + encodeURIComponent(q); };
})();
