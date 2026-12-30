/* Trimmings: "Matches the cart". Loaded only when the merchant picked that source, so
 * other stores don't pay for it. Asks Shopify (never our server) what goes with the
 * product in the cart, and hands trimmings.js products in the trimmings-data shape.
 * https://shopify.dev/docs/api/ajax/reference/product-recommendations */
(() => {
  "use strict";
  var S = window.Shopify || {};
  var ROOT = (S.routes && S.routes.root) || "/";
  var cache = {};

  // This API answers in hundredths of the shopper's currency, whatever the currency.
  function money(n) {
    return new Intl.NumberFormat(S.locale || undefined, {
      style: "currency",
      currency: S.currency.active,
      currencyDisplay: "narrowSymbol",
    }).format(n / 100);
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
      variants: p.variants.map((v) => {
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
        return r.ok ? r.json() : { products: [] };
      })
      .then((j) => {
        return j.products.map(shape);
      });
  }

  /* The merchant's own pairs (Search & Discovery "complementary products") first, then
   * Shopify's related products. */
  function forProduct(id) {
    return (cache[id] =
      cache[id] ||
      ask(id, "complementary")
        .then((list) => {
          return list.length ? list : ask(id, "related");
        })
        .catch(() => {
          delete cache[id]; // try again next time; the usual list fills in
          return [];
        }));
  }

  window.__trimmingsMatch = (items) => {
    // The newest product the shopper chose themselves. Following one added from the card
    // would reshuffle the card after every add.
    var own = items.filter((i) => {
      return !(i.properties || {})._upsell;
    });
    var item = own[0] || items[0];
    if (!item) return Promise.resolve([]);
    return Promise.race([
      forProduct(item.product_id),
      // Never keep the shopper waiting for the card.
      new Promise((r) => {
        setTimeout(r, 1500, []);
      }),
    ]);
  };
  document.dispatchEvent(new Event("trimmings:match"));
})();
