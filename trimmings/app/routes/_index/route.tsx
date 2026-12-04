import type { LoaderFunctionArgs } from "react-router";
import { redirect } from "react-router";

import styles from "./styles.module.css";

// The app's public address (outside the Shopify admin). It explains Trimmings and
// sends merchants to the Shopify App Store: App Store apps must start installs from
// a Shopify-owned surface and never ask for the store's address (requirement 2.3.1).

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

  return null;
};

export default function App() {
  return (
    <main className={styles.index}>
      <div className={styles.content}>
        <h1 className={styles.heading}>Trimmings</h1>
        <p className={styles.text}>
          A simple upsell card inside your theme&apos;s own cart drawer and cart
          page. Pick the products, choose a style, and it matches your store.
        </p>
        <p className={styles.text}>
          To add it to your store, install Trimmings from the Shopify App Store.
        </p>
        <ul className={styles.list}>
          <li>
            <strong>Fits your theme.</strong> Uses your theme&apos;s fonts and
            colours, inside the cart drawer shoppers already use.
          </li>
          <li>
            <strong>Numbers you can check.</strong> Counts only paid orders with
            a product added from the card, takes refunds off, and links every
            sale to its order.
          </li>
          <li>
            <strong>Simple pricing.</strong> Free for up to 20 orders a month
            with a product from the card, then 2% of card sales if you choose to
            keep going. Or unlimited from $9.99 a month, set by your Shopify
            plan.
          </li>
        </ul>
        <p className={styles.footer}>
          <a href="/privacy">Privacy policy</a>
        </p>
      </div>
    </main>
  );
}
