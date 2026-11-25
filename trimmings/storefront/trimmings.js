/* global Shopify */
/* Trimmings: cart upsell. Keep this small (Shopify suggests < 10 KB) and dependency-free.
 * Talks only to Shopify (cart endpoints / Shopify.actions). Never to our server.
 * All shop text is inserted with textContent, never innerHTML. */
(function () {
  "use strict";
  if (window.__trimmings) return;
  window.__trimmings = true;

  var dataEl = document.getElementById("trimmings-data");
  if (!dataEl) return;
  var data;
  try { data = JSON.parse(dataEl.textContent); } catch (e) { return; }
  var cfg = data.config || {};
  if (!cfg.enabled) return;

  var DEBUG = /[?&]trimmings_debug=1/.test(location.search);
  var ROOT = (window.Shopify && Shopify.routes && Shopify.routes.root) || "/";

  /* Known cart drawers. `root` finds the drawer; `before` is the element we insert
   * the upsell above (usually the footer with the checkout button).
   * UNVERIFIED: every selector here must be confirmed on a real store of each theme. */
  var REGISTRY = [
    { name: "Horizon", root: "cart-drawer-component", before: ".cart-drawer__summary, .cart__summary" },
    { name: "Dawn", root: "cart-drawer", before: ".drawer__footer" },
    { name: "Dawn (legacy id)", root: "#CartDrawer", before: ".drawer__footer" },
    { name: "Generic", root: "[id*='CartDrawer'], [class*='cart-drawer'], [data-cart-drawer]", before: "[class*='footer'], footer" }
  ];

  /* Full cart pages, used when the theme has no app block slot (e.g. vintage themes).
   * We insert above `before` (subtotal / checkout area), else after the cart form. */
  var CART_PAGE = [
    { name: "Debut", root: "form.cart", before: ".cart__footer" },
    { name: "Dawn", root: "cart-items", before: null },
    { name: "Generic", root: "form[action$='/cart'], form[action*='/cart?']", before: "[class*='footer'], [class*='subtotal']" }
  ];

  var inCart = {};
  var status = "not checked";
  var cartStatus = "not checked";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function candidates(place) {
    var max = Math.max(1, Math.min(cfg.maxItems || 3, 8));
    // A two-up grid taller than one row pushes checkout off small screens.
    if (place === "drawer" && cfg.style === "grid") max = Math.min(max, 2);
    return (data.products || [])
      .filter(function (p) { return p.available && !inCart[p.id]; })
      .map(function (p) {
        var v = (p.variants || []).filter(function (x) { return x.available; });
        return v.length ? { p: p, variants: v } : null;
      })
      .filter(Boolean)
      .slice(0, max);
  }

  function build(place) {
    var items = candidates(place);
    var wrap = el("section", "trimmings trimmings--" + (cfg.style || "row"));
    wrap.setAttribute("data-trimmings", place);
    wrap.setAttribute("aria-label", cfg.heading || "Suggested products");
    if (!items.length) { wrap.hidden = true; return wrap; }

    wrap.appendChild(el("h2", "trimmings__heading", cfg.heading || ""));
    var list = el("ul", "trimmings__list");
    items.forEach(function (it) { list.appendChild(card(it)); });
    wrap.appendChild(list);
    return wrap;
  }

  function card(it) {
    var p = it.p, v = it.variants[0];
    var li = el("li", "trimmings__card");
    if (p.image) {
      var img = el("img", "trimmings__img");
      img.src = p.image; img.alt = p.imageAlt || ""; img.loading = "lazy"; img.width = 120; img.height = 120;
      li.appendChild(img);
    }
    var info = el("div", "trimmings__info");
    var a = el("a", "trimmings__title", p.title); a.href = p.url;
    info.appendChild(a);
    var price = el("div", "trimmings__price");
    var now = el("span", "trimmings__now", v.price);
    if (cfg.showCompareAt && v.compareAt) {
      var was = el("s", "trimmings__was", v.compareAt);
      was.setAttribute("aria-label", "Was " + v.compareAt);
      price.appendChild(was);
    }
    price.appendChild(now);
    info.appendChild(price);

    var select = null;
    if (it.variants.length > 1) {
      select = el("select", "trimmings__variant");
      select.setAttribute("aria-label", "Option for " + p.title);
      it.variants.forEach(function (x) {
        var o = el("option", null, x.title); o.value = x.id; select.appendChild(o);
      });
      select.addEventListener("change", function () {
        var x = it.variants.filter(function (y) { return String(y.id) === select.value; })[0];
        if (x) now.textContent = x.price;
      });
      info.appendChild(select);
    }
    li.appendChild(info);

    var btn = el("button", "trimmings__add trimmings__add--" + (cfg.buttonStyle || "outline"), cfg.buttonText || "Add");
    btn.type = "button";
    btn.setAttribute("aria-label", (cfg.buttonText || "Add") + " " + p.title);
    btn.addEventListener("click", function () {
      add(select ? select.value : v.id, btn);
    });
    li.appendChild(btn);
    return li;
  }

  function add(variantId, btn) {
    btn.disabled = true;
    var attrs = [{ key: "_upsell", value: String(cfg.offerId || "1") }];
    var done = function () { btn.disabled = false; refreshCart(); };
    var A = window.Shopify && Shopify.actions;
    if (A && typeof A.updateCart === "function") {
      // Spike: confirm merchandiseId format and that the theme refreshes itself.
      A.updateCart(
        { lines: [{ merchandiseId: "gid://shopify/ProductVariant/" + variantId, quantity: 1, attributes: attrs }] },
        { event: { context: "dialog" } }
      ).then(done, done);
      return;
    }
    fetch(ROOT + "cart/add.js", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ items: [{ id: Number(variantId), quantity: 1, properties: { _upsell: attrs[0].value } }] })
    }).then(function () {
      // No standard way to refresh an unknown theme's drawer: reload is ugly but correct.
      location.reload();
    }, done);
  }

  function refreshCart() {
    return fetch(ROOT + "cart.js", { headers: { Accept: "application/json" } })
      .then(function (r) { return r.json(); })
      .then(function (cart) {
        inCart = {};
        (cart.items || []).forEach(function (i) { inCart[i.product_id] = true; });
        renderAll();
      })
      .catch(function () { renderAll(); });
  }

  function place(container, where, mode) {
    var scope = mode === "append" ? container : document;
    var old = scope.querySelector("[data-trimmings='" + where + "']");
    var fresh = build(where);
    if (old) { old.replaceWith(fresh); return; }
    if (mode === "append") container.appendChild(fresh);
    else if (mode === "after") container.parentNode.insertBefore(fresh, container.nextSibling);
    else container.parentNode.insertBefore(fresh, container);
  }

  function findDrawer() {
    if (cfg.drawer && cfg.drawer.mode === "off") { status = "off (cart page only)"; return null; }
    if (cfg.drawer && cfg.drawer.mode === "selector" && cfg.drawer.selector) {
      try {
        var t = document.querySelector(cfg.drawer.selector);
        status = t ? "found via your selector" : "your selector matched nothing";
        return t;
      } catch (e) { status = "your selector is invalid"; return null; }
    }
    for (var i = 0; i < REGISTRY.length; i++) {
      var r = REGISTRY[i], root;
      try { root = document.querySelector(r.root); } catch (e) { continue; }
      if (!root) continue;
      var before = root.querySelector(r.before);
      if (before) { status = "found (" + r.name + ")"; return before; }
    }
    status = "not found";
    return null;
  }

  function findCartPage() {
    for (var i = 0; i < CART_PAGE.length; i++) {
      var r = CART_PAGE[i], root;
      try { root = document.querySelector(r.root); } catch (e) { continue; }
      if (!root) continue;
      var before = r.before ? root.querySelector(r.before) : null;
      cartStatus = "found (" + r.name + ")";
      return before ? { el: before, mode: "before" } : { el: root, mode: "after" };
    }
    cartStatus = "not found";
    return null;
  }

  function renderAll() {
    var slots = document.querySelectorAll("[data-trimmings-slot='cart-page']");
    for (var i = 0; i < slots.length; i++) place(slots[i], "cart-page", "append");
    if (data.template === "cart" && !slots.length) {
      var spot = findCartPage();
      if (spot) place(spot.el, "cart-page", spot.mode);
    } else if (slots.length) {
      cartStatus = "found (app block)";
    }
    if (data.template !== "cart") {
      var target = findDrawer();
      if (target) place(target, "drawer", "before");
    }
    hideUpsellProperties();
    if (DEBUG) badge();
  }

  /* Themes should hide line properties starting with "_" but older ones (e.g. Debut)
   * print them, so shoppers would see "_upsell: abc". Hide just that line. Checkout
   * hides it already, and the property still reaches the order. */
  var PROP_RE = /^_upsell\s*:?\s*\S*$/;
  var norm = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  function hideUpsellProperties() {
    var scopes = document.querySelectorAll(
      "form[action*='/cart'], cart-drawer, cart-drawer-component, #CartDrawer, [data-cart-drawer], [class*='cart-drawer'], [id*='CartDrawer']"
    );
    for (var i = 0; i < scopes.length; i++) {
      var w = document.createTreeWalker(scopes[i], NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        if (n.nodeValue.indexOf("_upsell") === -1) continue;
        var el = n.parentElement;
        if (!el || el.closest("[data-trimmings]")) continue;
        while (el.parentElement && el.parentElement !== scopes[i] && PROP_RE.test(norm(el.parentElement.textContent))) {
          el = el.parentElement;
        }
        if (PROP_RE.test(norm(el.textContent))) el.style.display = "none";
      }
    }
  }

  function badge() {
    var b = document.getElementById("trimmings-debug") || el("div");
    b.id = "trimmings-debug";
    b.className = "trimmings-debug";
    b.textContent = data.template === "cart"
      ? "Trimmings: cart page " + cartStatus + "."
      : "Trimmings: cart drawer " + status + ". Open your cart drawer to re-check.";
    if (!b.parentNode) document.body.appendChild(b);
  }

  // Themes rebuild their drawer HTML after cart changes, which removes our card.
  // Watch for that and put it back (batched to one check per frame).
  var queued = false;
  function ensure() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      var drawerOk = data.template === "cart" || !findDrawer() || document.querySelector("[data-trimmings='drawer']");
      var slotsOk = true;
      var slots = document.querySelectorAll("[data-trimmings-slot='cart-page']");
      for (var i = 0; i < slots.length; i++) if (!slots[i].querySelector("[data-trimmings]")) slotsOk = false;
      if (data.template === "cart" && !slots.length && cartStatus.indexOf("found") === 0 &&
          !document.querySelector("[data-trimmings='cart-page']")) slotsOk = false;
      if (!drawerOk || !slotsOk) renderAll();
      else hideUpsellProperties();
    });
  }

  ["shopify:cart:lines-update", "cart:updated", "cart:refresh", "cart:change"].forEach(function (ev) {
    document.addEventListener(ev, refreshCart);
  });

  function start() {
    refreshCart();
    new MutationObserver(ensure).observe(document.body, { childList: true, subtree: true });
  }
  if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 2000 });
  else setTimeout(start, 200);
})();
