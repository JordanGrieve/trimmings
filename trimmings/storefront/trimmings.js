/* Trimmings: cart upsell. Keep this small (Shopify suggests < 10 KB) and dependency-free.
 * Talks only to Shopify (cart endpoints / Shopify.actions). Never to our server.
 * All shop text is inserted with textContent, never innerHTML. */
(() => {
  /* global trapFocus */
  "use strict";
  if (window.__trimmings) return;
  window.__trimmings = true;

  var doc = document;
  var dataEl = doc.getElementById("trimmings-data");
  if (!dataEl) return;
  var data;
  try {
    data = JSON.parse(dataEl.textContent);
  } catch (e) {
    return;
  }
  var cfg = data.config || {};
  if (!cfg.enabled) return;
  var onCart = data.template == "cart";

  var DEBUG = /[?&]trimmings_debug=1/.test(location.search);
  var S = window.Shopify || {}; // Shopify adds `actions` to it later, on DOMContentLoaded
  var ROOT = (S.routes && S.routes.root) || "/";

  /* Known cart drawers. `root` finds the drawer; `before` is the element we insert
   * the upsell above (usually the footer with the checkout button).
   * UNVERIFIED except Horizon and Dawn: confirm every other selector on a real store. */
  /* `into`: append at the end of that element (e.g. a scrolling items list).
   * `before`: insert above that element (e.g. the footer with checkout).
   * Horizon: verified against the theme's snippets/cart-drawer.liquid (Nov 2026).
   * The items list scrolls while the summary stays fixed, so we join the list.
   * Dawn: verified on trimmings-test's Dawn-based theme (2026-12-30).
   * Setup's theme check looks for the same drawers: app/lib/theme-support.ts. */
  var REGISTRY = [
    {
      name: "Horizon",
      root: "cart-drawer-component",
      into: ".cart-drawer__items",
    },
    { name: "Dawn", root: "cart-drawer", before: ".drawer__footer" },
    {
      name: "Generic",
      root: "[id*=CartDrawer],[class*=cart-drawer],[data-cart-drawer]",
      before: "[class*=footer],footer",
    },
  ];

  /* Full cart pages, used when the theme has no app block slot (e.g. vintage themes).
   * We insert above `before` (subtotal / checkout area), else after the cart form. */
  var CART_PAGE = [
    { name: "Horizon", root: ".cart-page", into: ".cart-page__items" },
    { name: "Dawn", root: "cart-items" },
    { name: "Debut", root: "form.cart", before: ".cart__footer" },
    {
      name: "Generic",
      root: "form[action$='/cart'],form[action*='/cart?']",
      before: "[class*=footer],[class*=subtotal]",
    },
  ];

  var find = (sel) => doc.querySelector(sel);
  var all = (sel) => [...doc.querySelectorAll(sel)];

  var inCart = {};
  var BUSY = "aria-disabled"; // not `disabled`, which would drop keyboard focus
  var SLOTS = "[data-trimmings-slot=cart-page]"; // cart-page block placeholders
  // The product whose last add failed: its card says so, even redrawn, until the next add.
  var failedId = 0;
  var status = "not checked";
  var cartStatus = "not checked";

  // A class starting "__" is one of the card's own parts: trimmings__title.
  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls.replace(/^__/, "trimmings__");
    if (text != null) n.textContent = text;
    return n;
  }

  // Products matched to the cart (trimmings-match.js), shown before the usual list.
  var matched = [];
  function candidates(place) {
    var max = Math.max(1, Math.min(cfg.maxItems || 3, 8));
    // A two-up grid taller than one row pushes checkout off small screens.
    if (place === "drawer" && cfg.style === "grid") max = Math.min(max, 2);
    // Short screens (phones): fewer suggestions in the drawer, so the theme's
    // checkout button stays near the top of the drawer. The cart page keeps them all.
    if (place === "drawer") max = Math.min(max, drawerLimit());
    var seen = {};
    return matched
      .concat(data.products || [])
      .filter((p) => {
        var ok = p.available && !inCart[p.id] && !seen[p.id];
        seen[p.id] = true;
        return ok;
      })
      .map((p) => {
        var v = (p.variants || []).filter((x) => {
          return x.available;
        });
        return v.length ? { p: p, variants: v } : null;
      })
      .filter(Boolean)
      .slice(0, max);
  }

  /* A polite live region so screen readers hear "Added ..." without focus moving.
   * Visually hidden, outside our re-rendered card. Cart drawers are modal dialogs
   * (aria-modal), and screen readers such as VoiceOver ignore anything outside an
   * open modal, so the region goes inside the drawer's dialog when there is one. */
  // Any dialog, open or not: themes like Horizon build the card into the drawer's
  // <dialog> while it's still closed, and the region must already be there (a live
  // region is only announced if it existed before its text changed).
  var MODAL = "[aria-modal=true],dialog";
  function liveRegion(host) {
    host = host && host.isConnected ? host : doc.body;
    var old = [...host.children].find((n) =>
      n.classList.contains("trimmings-status"),
    );
    if (old) return old;
    // aria-live, not role=status, and the text swapped for a new node in one go: in
    // Horizon's drawer NVDA said nothing for a role=status <p> emptied and refilled
    // 50 ms later, but spoke both of these (2026-12-03). A new node each time means
    // the same message twice is still an addition, so it is spoken again.
    var r = el("div", "trimmings-vh trimmings-status");
    r.setAttribute("aria-live", "polite");
    host.append(r);
    return r;
  }
  /* Wake the region with a silent change. In Dawn's drawer NVDA dropped the first update
   * a region got after the drawer opened (2026-12-03) or was rebuilt by an add
   * (2026-12-30), so "added" went unsaid; with this, the real message is the second. */
  function wake(host) {
    liveRegion(host).append(el("span"));
  }
  function announce(msg, host) {
    var r = liveRegion(host);
    r.textContent = "";
    r.append(el("span", null, msg));
    return r;
  }

  /* Say it once the page is still. After an add, themes redraw the drawer and focus
   * moves while they do, and screen readers drop pending speech on a focus change
   * (Horizon redraws twice and NVDA never said "added", 2026-12-03). Themes differ,
   * so rather than wait for one theme's event: wait until nothing in the page has
   * changed and focus hasn't moved for 400 ms (at most 3 s). If focus moves after
   * that and the shopper didn't move it (a late redraw, or the theme focusing its own
   * button), say it once more. A newer message replaces one still waiting (two
   * quick adds: only the latest is said). Screen-reader keys that never reach the
   * page (browse-mode arrows, VoiceOver swipes) look like a theme's move, so the
   * shopper may hear it a second time: at most once more, by design. Afterwards the
   * region is emptied, or NVDA reads the old "added" again whenever the shopper
   * comes back into the drawer (2026-12-03); emptying it is never announced. */
  var WINDOW = 6000; // how long after an add we keep speaking and putting focus back
  var changedAt = 0,
    movedAt = 0,
    inputAt = 0,
    saying = 0; // kept by the watchers in start()
  var now = Date.now;
  // Quoted: `where` is "" after a reload, and [data-trimmings=] would throw.
  function section(where) {
    return find("[data-trimmings='" + where + "']");
  }
  function sayWhenStill(msg, where, host) {
    var id = ++saying,
      t0 = now(),
      saidAt = 0,
      says = 0,
      r;
    (function tick() {
      var t = now();
      if (id !== saying) return;
      if (
        (!saidAt || movedAt > saidAt) &&
        (t - Math.max(changedAt, t0) >= 400 || t - t0 >= 3000) &&
        says++ < 2
      ) {
        // The card may have been rebuilt, or moved into another dialog: speak from where it is now.
        var s = section(where);
        r = announce(msg, (s && s.closest(MODAL)) || host);
        saidAt = t;
      }
      if (t - t0 < WINDOW) setTimeout(tick, 100);
      // 2 s on, so speech already queued is never cut short.
      else
        setTimeout(() => {
          if (id === saying && r) r.textContent = "";
        }, 2000);
    })();
  }

  function vh(text) {
    return el("span", "trimmings-vh", text);
  }

  function drawerLimit() {
    var h = window.innerHeight || 800;
    return h < 700 ? 1 : h < 860 ? 2 : 8;
  }

  var uid = 0;
  var picked = {}; // product id: the option the shopper chose, kept when the card is redrawn
  function build(place) {
    var items = candidates(place);
    var wrap = el("section", "trimmings trimmings--" + (cfg.style || "row"));
    wrap.setAttribute("data-trimmings", place);
    if (!items.length) {
      wrap.hidden = true;
      return wrap;
    }

    // In a drawer the theme's own title is usually an h2, so ours sits below it.
    var h = el(
      place === "drawer" ? "h3" : "h2",
      "__heading",
      cfg.heading || "You may also like",
    );
    h.id = "trimmings-h-" + place + "-" + ++uid;
    wrap.setAttribute("aria-labelledby", h.id);
    var list = el("ul", "__list");
    items.forEach((it) => {
      list.append(card(it));
    });
    wrap.append(h, list);
    return wrap;
  }

  function card(it) {
    var p = it.p;
    var chosen = () =>
      it.variants.find((x) => x.id == picked[p.id]) || it.variants[0];
    var v = chosen();
    var li = el("li", "__card");
    li.pid = p.id;
    if (p.image) {
      // Decorative: the product name is the link right next to it.
      var img = el("img", "__img");
      img.src = p.image;
      img.alt = "";
      img.loading = "lazy";
      img.width = 120;
      img.height = 120;
      li.append(img);
    }
    var info = el("div", "__info");
    var a = el("a", "__title", p.title);
    a.href = p.url;
    info.append(a);

    var price = el("p", "__price");
    function showPrice(x) {
      price.textContent = "";
      if (cfg.showCompareAt && x.compareAt) {
        var was = el("s", "__was");
        was.append(vh("Original price "), x.compareAt);
        price.append(was, " ", vh("Sale price "));
      }
      price.append(el("span", "__now", x.price));
    }
    showPrice(v);
    info.append(price);

    var select = null;
    if (it.variants.length > 1) {
      var sid = "trimmings-v-" + p.id + "-" + ++uid;
      // Visible label: the product's own option names ("Size", "Size / Colour").
      // Screen readers also hear the product: "Size for Silk scarf".
      var names = (p.options || []).filter((o) => {
        return o && o !== "Title";
      });
      var lab = el(
        "label",
        "__label",
        names.length ? names.join(" / ") : "Option",
      );
      lab.append(vh(" for " + p.title));
      lab.htmlFor = sid;
      select = el("select", "__variant");
      select.id = sid;
      it.variants.forEach((x) => {
        var o = el("option", null, x.title);
        o.value = x.id;
        select.append(o);
      });
      select.addEventListener("change", () => {
        picked[p.id] = select.value;
        showPrice(chosen());
      });
      select.value = v.id;
      info.append(lab, select);
    }
    if (failedId === p.id) showAddError(info);
    li.append(info);

    // Visible text first, product name added for screen readers. Voice control
    // users can say the visible word ("Add"); the accessible name starts with it.
    var btn = el(
      "button",
      "__add trimmings__add--" + (cfg.buttonStyle || "outline"),
      cfg.buttonText || "Add",
    );
    btn.type = "button";
    btn.append(vh(" " + p.title));
    btn.addEventListener("click", () => {
      // A press on a busy Add isn't the shopper moving on: keep putting focus back.
      if (btn.getAttribute(BUSY)) return (inputAt = 0);
      add(select ? select.value : v.id, btn, p, info);
    });
    li.append(btn);
    return li;
  }

  /* Remember where keyboard focus was in our card so a re-render doesn't drop it
   * back to the top of the page. Kept for a while, because themes like Dawn re-render
   * the whole drawer around the add; each time we re-place the card we put focus back,
   * but only while it's lost (on <body>), never taking it from somewhere else: except
   * with `anyway`, from the drawer Dawn's trapFocus has just focused. It goes
   * to the same control of the same product, wherever that is now, so Enter never adds
   * a different one; only if the product has gone, to the card in its place. */
  var pendingFocus = null;
  var AFTER_RELOAD = "trimmings:after-add";
  function rememberFocus(node) {
    var s = node.closest("[data-trimmings]");
    if (!s) return;
    var li = node.closest("li");
    pendingFocus = {
      where: s.getAttribute("data-trimmings"),
      pid: li && li.pid,
      part: "." + node.classList[0],
      index: [...s.querySelectorAll("li")].indexOf(li),
      at: now(),
      until: now() + 8000,
    };
  }
  function restoreFocus(anyway) {
    var f = pendingFocus;
    if (!f) return;
    // Expired, or the shopper has pressed a key or clicked since: they're in charge.
    if (now() > f.until || inputAt > f.at) {
      pendingFocus = null;
      return;
    }
    var a = doc.activeElement;
    if (!anyway && a && a !== doc.body) return;
    var s = section(f.where);
    if (!s || getComputedStyle(s).visibility === "hidden") return;
    var cards = [...s.querySelectorAll("li")];
    var li =
      cards.find((n) => n.pid === f.pid) ||
      cards[Math.max(f.index, 0)] ||
      cards.pop();
    var target = li
      ? li.querySelector(f.part) || li.querySelector("button")
      : s.closest("[tabindex]"); // nothing left to suggest: Dawn's drawer itself
    if (target) target.focus();
  }

  // Shown as well as said: not everyone uses a screen reader. Not a live region (the
  // failure is already spoken), so it is read once, in place.
  function showAddError(info) {
    info.append(el("p", "__error", "Couldn't add. Try again."));
  }

  function add(variantId, btn, p, info) {
    var title = p.title;
    failedId = 0;
    // Every card's, not just the last: two adds can fail at once.
    all(".trimmings__error").forEach((n) => n.remove());
    btn.setAttribute(BUSY, "true");
    btn.classList.add("is-busy");
    var attrs = [{ key: "_upsell", value: String(cfg.offerId || "1") }];
    // Captured now, while the button is still in the page: the theme may re-render the
    // drawer (removing it) before the add resolves.
    var host = btn.closest(MODAL);
    var where = btn.closest("[data-trimmings]").getAttribute("data-trimmings");
    wake(host);
    if (btn.contains(doc.activeElement)) rememberFocus(btn); // contains() includes btn itself
    var idle = () => {
      btn.removeAttribute(BUSY);
      btn.classList.remove("is-busy");
    };
    var ok = () => {
      sayWhenStill(title + " added to your cart.", where, host);
      // Themes may redraw well after the add on a slow network: keep putting focus back.
      if (pendingFocus) pendingFocus.until = now() + WINDOW;
      idle();
      refreshCart();
    };
    var fail = () => {
      sayWhenStill(
        "Sorry, " + title + " could not be added. Please try again.",
        where,
        host,
      );
      idle();
      failedId = p.id;
      // The theme may have rebuilt the card while the add was pending: then rebuild ours.
      if (info.isConnected) showAddError(info);
      else renderAll();
    };
    var dawn = dawnCart();
    if (!dawn && S.actions && S.actions.updateCart) {
      S.actions
        .updateCart(
          {
            lines: [
              {
                merchandiseId: "gid://shopify/ProductVariant/" + variantId,
                quantity: 1,
                attributes: attrs,
              },
            ],
          },
          { event: { context: "dialog" } },
        )
        .then((r) => {
          if (r && r.userErrors && r.userErrors.length) fail();
          else ok();
        }, fail);
      return;
    }
    // The full cart page is reloaded; only an open drawer is redrawn in place.
    var drawer = !onCart && dawn;
    var body = {
      items: [
        {
          id: Number(variantId),
          quantity: 1,
          properties: { _upsell: attrs[0].value },
        },
      ],
    };
    if (drawer) {
      body.sections = drawer.getSectionsToRender().map((s) => s.id);
      body.sections_url = location.pathname;
    }
    fetch(ROOT + "cart/add.js", {
      method: "POST",
      headers: { "Content-Type": "application/json" }, // .js endpoints always answer JSON
      body: JSON.stringify(body),
    }).then((res) => {
      if (!res.ok) return fail();
      if (!drawer) return reload(title);
      return res
        .json()
        .then((cart) => {
          drawer.classList.remove("is-empty");
          rememberFocus(doc.activeElement); // they may have tabbed on to another card
          // renderContents opens the drawer too. It already is, unless the shopper has
          // just closed it: leave it as they have it.
          drawer.open = () => {};
          drawer.renderContents(cart);
          ok();
          setTimeout(() => {
            delete drawer.open;
            var inner = find(".drawer__inner"); // the dialog, rebuilt
            wake(inner);
            // Dawn's focus trap still points at the buttons it just replaced, so Tab
            // could leave the drawer. Set it again (Dawn's own global function; v16's
            // open() no longer does this for an open drawer), then give focus back.
            if (
              !inner ||
              !window.trapFocus ||
              !drawer.classList.contains("active")
            )
              return;
            trapFocus(find("#CartDrawer"), inner);
            restoreFocus(true);
          }, 60);
        })
        .catch(() => {
          reload(title); // it was added; show the real cart
        });
    }, fail);
  }

  /* Dawn-style themes, while Shopify's own updateCart is in charge. Its refresh there
   * redraws only the lines: the subtotal and the header count stayed at the old cart,
   * and the cart page's markup was put in the drawer (trimmings-test, 2026-12-30;
   * reported at community.shopify.dev/t/38730). So add the way Dawn's own product form
   * does, and let the theme's code redraw. */
  function dawnCart() {
    var c = find(onCart ? "cart-items" : "cart-drawer");
    var u = S.actions && S.actions.updateCart;
    if (!c || !c.getSectionsToRender || (u && u.isDefault && !u.isDefault()))
      return null;
    return onCart || c.renderContents ? c : null;
  }

  // Reload to show the real cart, carrying the message and keyboard position across.
  function reload(title) {
    try {
      sessionStorage.setItem(
        AFTER_RELOAD,
        JSON.stringify({
          msg: title + " added to your cart.",
          focus: pendingFocus,
        }),
      );
    } catch (e) {
      /* private mode: the reload still works */
    }
    location.reload();
  }

  var refreshes = 0;
  function refreshCart() {
    var n = ++refreshes; // a newer refresh replaces one still waiting
    return fetch(ROOT + "cart.js")
      .then((r) => {
        return r.json();
      })
      .then((cart) => {
        if (n !== refreshes) return matched;
        var items = cart.items || [];
        inCart = {};
        items.forEach((i) => {
          inCart[i.product_id] = true;
        });
        // Only on the page if the merchant chose "Matches the cart". Never rejects.
        return window.__trimmingsMatch ? window.__trimmingsMatch(items) : [];
      })
      .then((list) => {
        if (n === refreshes) matched = list;
      })
      .catch(() => {
        /* cart unknown: the usual list still works */
      })
      .then(renderAll);
  }

  /* Take the theme's own text and background colours from where the card sits, so
   * the filled button is the theme's colours swapped: its contrast always equals
   * the theme's body-text contrast, on light and dark themes alike. */
  function solidBackground(node) {
    for (var n = node; n; n = n.parentElement) {
      var c = getComputedStyle(n).backgroundColor;
      var m = c.match(/rgba?\(([^)]+)\)/);
      if (m) {
        var parts = m[1].split(/[ ,/]+/).filter(Boolean);
        var a = parts.length > 3 ? parseFloat(parts[3]) : 1;
        if (a > 0.5) return c;
      }
    }
    return "rgb(255, 255, 255)";
  }
  function applyThemeColors(section) {
    if (!section.parentElement) return;
    section.style.setProperty("--trm-fg", getComputedStyle(section).color);
    section.style.setProperty(
      "--trm-bg",
      solidBackground(section.parentElement),
    );
  }

  function place(container, where, mode) {
    var scope = where !== "drawer" && mode === "append" ? container : doc;
    var old = scope.querySelector("[data-trimmings=" + where + "]");
    // Same products as now: leave the card alone, with the shopper's option and focus.
    var key =
      failedId +
      candidates(where)
        .map((c) => c.p.id)
        .join();
    if (old && old.key === key) return;
    if (old && old.contains(doc.activeElement))
      rememberFocus(doc.activeElement);
    var fresh = build(where);
    fresh.key = key;
    if (old) old.replaceWith(fresh);
    else container[mode](fresh); // append, before or after
    applyThemeColors(fresh);
    liveRegion(fresh.closest(MODAL));
  }

  /* Walk a registry: the first theme whose root exists wins. `into` appends to that
   * element; `before` inserts above it. Cart pages may fall back to after the root;
   * drawers must find their `before` element. */
  function locate(list, drawer) {
    for (var i = 0; i < list.length; i++) {
      var r = list[i],
        root = find(r.root);
      if (!root) continue;
      var sel = r.into || r.before;
      var spot = sel && root.querySelector(sel);
      if (spot)
        return { el: spot, mode: r.into ? "append" : "before", name: r.name };
      if (!drawer && !r.into) return { el: root, mode: "after", name: r.name };
    }
    return null;
  }

  function findDrawer() {
    var set = cfg.drawer || {};
    if (set.mode === "off") {
      status = "off (cart page only)";
      return null;
    }
    if (set.mode === "selector" && set.selector) {
      try {
        var t = find(set.selector);
        status = t
          ? "found via your selector"
          : "your selector matched nothing";
        return t ? { el: t, mode: "before" } : null;
      } catch (e) {
        status = "your selector is invalid";
        return null;
      }
    }
    var spot = locate(REGISTRY, true);
    status = spot ? "found (" + spot.name + ")" : "not found";
    return spot;
  }

  function findCartPage() {
    var spot = locate(CART_PAGE, false);
    cartStatus = spot ? "found (" + spot.name + ")" : "not found";
    return spot;
  }

  function renderAll() {
    var slots = all(SLOTS);
    slots.forEach((n) => place(n, "cart-page", "append"));
    if (onCart && !slots.length) {
      var spot = findCartPage();
      if (spot) place(spot.el, "cart-page", spot.mode);
    } else if (slots.length) {
      cartStatus = "found (app block)";
    }
    if (!onCart) {
      var target = findDrawer();
      if (target) place(target.el, "drawer", target.mode);
    }
    hideUpsellProperties();
    restoreFocus();
    if (DEBUG) badge();
  }

  /* Themes should hide line properties starting with "_" but older ones (e.g. Debut)
   * print them, so shoppers would see "_upsell: abc". Hide just that line. Checkout
   * hides it already, and the property still reaches the order. */
  var PROP_RE = /^_upsell\s*:?\s*\S*$/;
  var norm = (t) => t.replace(/\s+/g, " ").trim();
  function hideUpsellProperties() {
    // Cart forms, and every drawer the registry knows.
    var scopes = all(
      "form[action*='/cart']," +
        REGISTRY.map((r) => {
          return r.root;
        }).join(),
    );
    scopes.forEach((scope) => {
      var w = doc.createTreeWalker(scope, NodeFilter.SHOW_TEXT),
        n;
      while ((n = w.nextNode())) {
        if (!n.nodeValue.includes("_upsell")) continue;
        var el = n.parentElement;
        if (!el || el.closest("[data-trimmings]")) continue;
        while (
          el.parentElement &&
          el.parentElement !== scope &&
          PROP_RE.test(norm(el.parentElement.textContent))
        ) {
          el = el.parentElement;
        }
        if (PROP_RE.test(norm(el.textContent))) el.style.display = "none";
      }
    });
  }

  function badge() {
    var b = find(".trimmings-debug") || el("div", "trimmings-debug");
    b.setAttribute("role", "status");
    b.textContent = onCart
      ? "Bespoke cart page: " + cartStatus
      : "Bespoke drawer: " + status + " (open the drawer to re-check)";
    if (!b.parentNode) doc.body.append(b);
  }

  // Themes rebuild their drawer HTML after cart changes, which removes our card.
  // Watch for that and put it back (batched to one check per frame).
  var queued = false;
  function ensure() {
    if (queued) return;
    queued = true;
    // A timer, not requestAnimationFrame: rAF is paused in hidden tabs, so a drawer
    // re-rendered in the background would otherwise stay without the card.
    setTimeout(() => {
      queued = false;
      var slots = all(SLOTS);
      if (
        slots.some((n) => !n.querySelector("[data-trimmings]")) ||
        (onCart
          ? !slots.length && /^found/.test(cartStatus) && !section("cart-page")
          : findDrawer() && !section("drawer"))
      ) {
        renderAll();
        // The theme redrew, most likely after its own add, and Dawn sends no event.
        refreshCart();
      } else {
        hideUpsellProperties();
        restoreFocus();
      }
    }, 30);
  }

  [
    "shopify:cart:lines-update",
    "cart:updated",
    "cart:refresh",
    "cart:change",
    "trimmings:match", // trimmings-match.js has loaded
  ].forEach((ev) => {
    // Shopify's event comes before the cart has changed, with a promise for when it has.
    doc.addEventListener(ev, (e) =>
      Promise.resolve(e.promise).then(refreshCart, refreshCart),
    );
  });

  // Rotating a phone or resizing can change how many suggestions fit.
  // Re-renders only when the limit itself changes, so no debounce is needed.
  var lastLimit = drawerLimit();
  window.addEventListener("resize", () => {
    if (drawerLimit() !== lastLimit) {
      lastLimit = drawerLimit();
      renderAll();
    }
  });

  function start() {
    // Back from a reload after an add (a cart page, or no Shopify.actions): say it
    // worked, and return keyboard focus to the card if it's on this page.
    try {
      var after = JSON.parse(sessionStorage.getItem(AFTER_RELOAD) || "null");
      sessionStorage.removeItem(AFTER_RELOAD);
      if (after) {
        // The drawer is closed after a reload: speak from the page. Make the region
        // now, so it exists well before the text arrives (a region added with its
        // text already in it isn't spoken).
        liveRegion();
        sayWhenStill(after.msg, "");
        pendingFocus =
          after.focus &&
          Object.assign(after.focus, { at: now(), until: now() + 8000 });
      }
    } catch (e) {
      /* ignore */
    }
    refreshCart();
    // Dawn's own message for a cart change: on its cart page nothing else tells us.
    if (window.subscribe && find("cart-items"))
      window.subscribe("cart-update", refreshCart);
    // For sayWhenStill: when the page last changed, when focus last moved without a
    // key or pointer press just before it (so not the shopper), and when they pressed one.
    var changed = () => {
      changedAt = now();
    };
    var moved = () => {
      changed();
      if (changedAt - inputAt > 300) movedAt = changedAt;
    };
    var input = () => {
      inputAt = now();
    };
    new MutationObserver(() => {
      changed();
      ensure();
    }).observe(doc.body, { childList: true, subtree: true });
    ["focusin", "focusout", "keydown", "pointerdown"].forEach((ev, i) => {
      doc.addEventListener(ev, i < 2 ? moved : input, true);
    });
  }
  if ("requestIdleCallback" in window)
    requestIdleCallback(start, { timeout: 2000 });
  else setTimeout(start, 200);
})();
