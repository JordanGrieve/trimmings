import frame from "../_index/styles.module.css";
import styles from "./styles.module.css";

// The privacy policy the App Store listing links to (/privacy). Public, no loader, no
// shop data. Every statement here describes the code: when you change what the app
// stores, which scopes it asks for, where it is hosted or who processes its data,
// update this page and its date in the same PR. Checked against prisma/schema.prisma,
// the webhooks, storefront/trimmings.js, app/lib/sentry-scrub.ts and
// app/lib/request-log.ts and the retention job (app/jobs/queue.server.ts) on 5 Dec 2026.

const UPDATED = "31 December 2026";

// Set to the public privacy/support address once it exists (docs/app-review-checklist.md).
const CONTACT_EMAIL: string | null = null;

export const meta = () => [
  { title: "Privacy policy · Bespoke" },
  {
    name: "description",
    content:
      "What the Bespoke Shopify app stores, why, who processes it and when it is deleted.",
  },
];

export default function Privacy() {
  return (
    <main className={frame.index}>
      <article className={`${frame.content} ${styles.doc}`}>
        <header className={styles.header}>
          <h1 className={frame.heading}>Privacy policy</h1>
          <p className={styles.updated}>Last updated {UPDATED}</p>
        </header>

        <p>
          Bespoke is a Shopify app made by Waypoint Group (&ldquo;we&rdquo;). It
          adds product suggestions to a store&apos;s cart drawer and cart page,
          and counts the sales they make. This policy explains what information
          the app handles, why, who else processes it, and when it is deleted.
        </p>

        <section>
          <h2>In short</h2>
          <ul>
            <li>
              We don&apos;t store your customers&apos; names, email addresses,
              postal addresses, phone numbers, IP addresses or customer IDs. For
              orders that include a product added from the card, we keep the
              order&apos;s ID and number and the card products (see below).
            </li>
            <li>
              We keep only what the app needs to work for your store, and delete
              it when Shopify asks us to, 48 hours after you uninstall (always
              within 30 days). Logs and error reports expire on their own
              schedule, below.
            </li>
            <li>
              We don&apos;t sell or share your data, and we don&apos;t use it
              for advertising.
            </li>
          </ul>
        </section>

        <section>
          <h2>Information we get from Shopify</h2>
          <p>
            When you install Bespoke, you allow it to read your store&apos;s
            products, orders and themes. We use that access as follows.
          </p>
          <ul>
            <li>
              <strong>Store details:</strong> your store&apos;s address
              (myshopify domain) and ID, its currency and whether its prices
              include tax. We also read its time zone, for monthly counts, and
              its Shopify plan, which sets the app&apos;s price, without storing
              them.
            </li>
            <li>
              <strong>Products:</strong> titles, images, prices and options, so
              you can choose suggestions and see a preview. We store the IDs of
              the products or collection you choose, not your catalogue.
            </li>
            <li>
              <strong>Orders:</strong> we read your recent orders to find the
              ones that include a product added from the card, to rank your best
              sellers and to count orders for the Free plan. When Shopify sends
              us an order it can include the customer&apos;s details; we read
              only the order&apos;s ID and products and discard the rest. We
              store only orders with a product added from the card: the
              order&apos;s ID, number (for example #1042), dates and currency,
              and the IDs, titles, quantities and amounts of the products added
              from the card, including refunds of them. We don&apos;t store the
              customer, their address or the order&apos;s other products.
            </li>
            <li>
              <strong>Themes:</strong> to check whether the card is turned on in
              your theme, works with its cart drawer, and that the drawer is
              switched on in your theme settings. We store nothing from your
              theme.
            </li>
            <li>
              <strong>Access tokens:</strong> the keys Shopify gives the app to
              reach your store (an access token and a refresh token), kept
              encrypted (AES-256-GCM).
            </li>
            <li>
              <strong>Staff:</strong> when someone saves the card&apos;s
              settings, we store the Shopify ID number of their staff account
              (not their name or email) with a copy of the settings, as a
              history of changes.
            </li>
            <li>
              <strong>Billing:</strong> your plan, your Shopify subscription,
              the charges we send, and the card sales totals used to work out
              pay-as-you-go charges. Shopify handles all payments; we never see
              card or bank details.
            </li>
          </ul>
        </section>

        <section>
          <h2>Information you give us</h2>
          <ul>
            <li>
              <strong>Card settings:</strong> the products, style and wording
              you choose. They are saved in your store (as app data Shopify
              keeps with your store) and in our database with their history.
              While you edit, unsaved changes are kept in your own browser so
              they survive a dropped connection. They are deleted once saved; an
              unsaved copy is offered back for 7 days and deleted the next time
              you open Setup after that.
            </li>
            <li>
              <strong>Support:</strong> if you contact us, your message and
              email address, used only to answer you.
            </li>
          </ul>
        </section>

        <section>
          <h2>Your customers</h2>
          <p>
            The card runs in your online store and talks only to Shopify (your
            store&apos;s own cart). It never contacts our servers, sets no
            cookies and doesn&apos;t track shoppers.
          </p>
          <ul>
            <li>
              When a shopper adds a suggestion, the cart line gets a hidden
              property (<code>_upsell</code>) so the order can be counted as a
              card sale.
            </li>
            <li>
              If the theme has to reload the page after an add, the card keeps
              the &ldquo;added to your cart&rdquo; message in the browser&apos;s
              session storage for that reload and deletes it straight away.
            </li>
          </ul>
          <p>
            When Shopify passes on a customer&apos;s request to delete their
            data, we delete the card sales and order notification records we
            keep for the orders it names. Records of pay-as-you-go charges keep
            those order IDs and amounts as our record of what we charged, until
            your store&apos;s data is deleted. When Shopify passes on a
            customer&apos;s request for their data, we hold nothing about the
            customer themselves. If we hold card sales for the orders it names
            (the card products and amounts), we send them to you within 30 days
            so you can include them in your reply.
          </p>
        </section>

        <section>
          <h2>Logs and error reports</h2>
          <ul>
            <li>
              Our server logs each request it receives (admin pages and
              Shopify&apos;s webhooks): the method, page path, status and
              response time, without the query string.
            </li>
            <li>
              Errors are reported to Sentry with the error message, where it
              happened, the page path, your store&apos;s domain, short log
              messages from just before the error and, for errors in the admin,
              the browser and operating system. It is set up not to collect user
              details, cookies, request headers or request bodies.
            </li>
            <li>
              Our hosting provider may also record connection details, such as
              IP addresses, in its own network logs.
            </li>
            <li>
              Our background jobs (order counting, product list updates) keep
              your store&apos;s address and the order IDs they work on. If a job
              fails, its record keeps the error message, with access tokens
              removed.
            </li>
            <li>
              When Shopify tells us about an order, we record the order&apos;s
              ID and when the notification arrived, so it isn&apos;t counted
              twice.
            </li>
          </ul>
          <p>
            These are deleted automatically: job records within 3 weeks, order
            notification records after 30 days, logs and error reports within 90
            days.
          </p>
        </section>

        <section>
          <h2>How we use it</h2>
          <p>
            Only to run the app for you: show the card, count and report card
            sales, charge for your plan, keep the app secure and fix errors. We
            don&apos;t use your data for advertising or to train AI models, and
            we don&apos;t combine it with other stores&apos; data.
          </p>
        </section>

        <section>
          <h2>Who else processes it</h2>
          <ul>
            <li>
              <strong>Shopify</strong>, which runs your store and handles app
              billing.
            </li>
            <li>
              <strong>Railway</strong> (Railway Corporation), which hosts the
              app and its database in its EU region in the Netherlands.
            </li>
            <li>
              <strong>Sentry</strong> (Functional Software, Inc.), which stores
              error reports in its EU region in Germany.
            </li>
          </ul>
          <p>
            Railway and Sentry are US companies and process data under their
            standard data processing terms. We share data with anyone else only
            if the law requires it.
          </p>
        </section>

        <section>
          <h2>How long we keep it</h2>
          <ul>
            <li>While the app is installed, for as long as it needs it.</li>
            <li>
              When you uninstall, we delete the access token straight away.
              Shopify removes the card and its settings from your store.
            </li>
            <li>
              We keep the rest (settings history, card sales, billing records
              and records of Shopify&apos;s notifications) for 48 hours in case
              you reinstall. When Shopify sends its deletion request 48 hours
              after uninstall, we delete all of it; if that request never
              arrives, we delete it within 30 days of your uninstall. We keep
              only a record that the request was received and done: your
              store&apos;s ID number and the dates.
            </li>
            <li>
              Logs, error reports and job records that mention your store expire
              on the schedule above.
            </li>
          </ul>
        </section>

        <section>
          <h2>Security</h2>
          <p>
            Connections are encrypted, access tokens are encrypted at rest, each
            store&apos;s data is kept apart by database rules, and the app runs
            with the least access it needs.
          </p>
        </section>

        <section>
          <h2>Your rights and contact</h2>
          <p>
            You can ask us what we hold about your store, and ask us to correct
            or delete it.{" "}
            {CONTACT_EMAIL ? (
              <>
                Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
              </>
            ) : (
              <>
                Contact us through the support option on the Bespoke listing in
                the Shopify App Store.
              </>
            )}{" "}
            If you are in the EU or UK, you can also complain to your data
            protection authority.
          </p>
          <p>
            If we change this policy, we update it here and change the date at
            the top.
          </p>
        </section>
      </article>
    </main>
  );
}
