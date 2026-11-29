import type { LoaderFunctionArgs } from "react-router";
import { redirect, Form, useLoaderData } from "react-router";

import { login } from "../../shopify.server";

import styles from "./styles.module.css";

// The app's public address (outside the Shopify admin). Merchants normally arrive
// from the App Store; this page explains Trimmings and lets a store install it.

export const meta = () => [
  { title: "Trimmings · Cart upsell for Shopify" },
  {
    name: "description",
    content:
      "A simple upsell card in your theme's own cart drawer and cart page. Free for up to 20 upsell orders a month; unlimited from $9.99.",
  },
];

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);

  if (url.searchParams.get("shop")) {
    throw redirect(`/app?${url.searchParams.toString()}`);
  }

  return { showForm: Boolean(login) };
};

export default function App() {
  const { showForm } = useLoaderData<typeof loader>();

  return (
    <main className={styles.index}>
      <div className={styles.content}>
        <h1 className={styles.heading}>Trimmings</h1>
        <p className={styles.text}>
          A simple upsell card inside your theme&apos;s own cart drawer and cart
          page. Pick the products, choose a style, and it matches your store.
        </p>
        {showForm && (
          <Form className={styles.form} method="post" action="/auth/login">
            <label className={styles.label} htmlFor="shop">
              Your store&apos;s Shopify address
            </label>
            <div className={styles.row}>
              <input
                className={styles.input}
                id="shop"
                type="text"
                name="shop"
                autoComplete="url"
                inputMode="url"
                placeholder="your-store.myshopify.com"
                aria-describedby="shop-hint"
                required
              />
              <button className={styles.button} type="submit">
                Install
              </button>
            </div>
            <span id="shop-hint" className={styles.hint}>
              The address ending in .myshopify.com, from Settings › Domains.
            </span>
          </Form>
        )}
        <ul className={styles.list}>
          <li>
            <strong>Fits your theme.</strong> Uses your theme&apos;s fonts and
            colours, inside the cart drawer shoppers already use.
          </li>
          <li>
            <strong>Numbers you can check.</strong> Counts only paid orders with a
            product added from the card, takes refunds off, and links every sale
            to its order.
          </li>
          <li>
            <strong>Simple pricing.</strong> Free for up to 20 orders a month with
            a product from the card, then 2% of card sales if you choose to keep
            going. Or unlimited from $9.99 a month, set by your Shopify plan.
          </li>
        </ul>
      </div>
    </main>
  );
}
