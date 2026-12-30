/* Trimmings: "Matches the cart". Loaded only when the merchant picked that source, so
 * other stores don't pay for it. Asks Shopify (never our server) what goes with the
 * product in the cart, and hands trimmings.js products in the trimmings-data shape.
 * https://shopify.dev/docs/api/ajax/reference/product-recommendations */
(() => {
  "use strict";
  if (window.__trimmingsMatch) return; // the embed and the cart block both load it
  var S = window.Shopify || {};
  var ROOT = (S.routes && S.routes.root) || "/";
  var cache = {};
  var retry = []; // products with a failed request
  var lastCart;

  /* Prices in the shop's own format, like the rest of the card. The page gives us
   * 1234.56 as the shop writes it ("£1,234.56", "1.234,56 €", "¥1,235"): read the
   * separators from it and swap the number. This API answers in hundredths of the
   * shopper's currency, whatever the currency. */
  var sample = "";
  try {
    sample = JSON.parse(
      document.getElementById("trimmings-data").textContent,
    ).money;
  } catch {
    /* no data, no card */
  }
  function money(n) {
    var m = /1(\D*)23[45](?:(\D+)56)?/.exec(sample) || ["", "", "."];
    var parts = (n / 100).toFixed(m[2] ? 2 : 0).split(".");
    var text = parts[0].replace(/\B(?=(\d{3})+$)/g, m[1]);
    if (m[2]) text += m[2] + parts[1];
    return m[0] ? sample.split(m[0]).join(text) : text;
  }

  function shape(p) {
    var img = p.featured_image;
    return {
      id: p.id,
      title: p.title,
      url: p.url,
      // A subscription-only product can't be added without choosing a plan.
      available: p.available && !p.requires_selling_plan,
      image: img
        ? img + (img.indexOf("?") < 0 ? "?" : "&") + "width=240"
        : null,
      options: p.options.map((o) => {
        return o.name || o;
      }),
      // As trimmings-data.liquid: only what can be bought, up to 25.
      variants: p.variants
        .filter((v) => v.available)
        .slice(0, 25)
        .map((v) => {
          return {
            id: v.id,
            title: v.title,
            available: v.available,
            price: money(v.price),
            compareAt:
              v.compare_at_price > v.price ? money(v.compare_at_price) : null,
          };
        }),
    };
  }

  function ask(id, intent) {
    return fetch(
      ROOT +
        "recommendations/products.json?limit=10&product_id=" +
        id +
        "&intent=" +
        intent,
    )
      .then((r) => {
        return r.ok ? r.json() : Promise.reject();
      })
      .then((j) => {
        return j.products.map(shape);
      });
  }

  /* The merchant's own pairs (Search & Discovery "complementary products") first, then
   * Shopify's related products. */
  function forProduct(id) {
    // One list failing doesn't lose the other. Both are asked again once the cart has
    // changed: not before, as a late answer makes the card ask for this list again.
    var failed = () => {
      retry.push(id);
      return [];
    };
    return (cache[id] =
      cache[id] ||
      Promise.all([
        ask(id, "complementary").catch(failed),
        ask(id, "related").catch(failed),
      ]).then((lists) => lists[0].concat(lists[1])));
  }

  window.__trimmingsMatch = (items) => {
    // The newest product the shopper chose themselves. Following one added from the card
    // would reshuffle the card after every add.
    var item = items.find((i) => !(i.properties || {})._upsell) || items[0];
    if (!item) return Promise.resolve([]);
    var cart = items.map((i) => i.product_id + ":" + i.quantity).join();
    if (cart !== lastCart) retry.splice(0).forEach((id) => delete cache[id]);
    lastCart = cart;
    var late = false;
    var found = forProduct(item.product_id).then((list) => {
      if (late && list.length) changed(); // cached now: draw the card again with it
      return list;
    });
    return Promise.race([
      found,
      // Never keep the shopper waiting for the card.
      new Promise((r) => {
        setTimeout(() => {
          late = true;
          r([]);
        }, 1000);
      }),
    ]);
  };
  function changed() {
    document.dispatchEvent(new Event("trimmings:match"));
  }
  changed();
})();
