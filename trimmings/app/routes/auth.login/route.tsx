import type { LoaderFunctionArgs } from "react-router";

import { login } from "../../shopify.server";

// App Store apps open from the Shopify admin and never ask for the store's address
// (requirement 2.3.1), so this page has no form. The route stays because it is the
// library's login path: with a `?shop=` it sends the merchant on to Shopify's own
// install page; without one, login() returns and this page explains where to go.
export const meta = () => [{ title: "Log in · Trimmings" }];

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await login(request);
  return null;
};

export default function Auth() {
  return (
    <>
      <script src="https://cdn.shopify.com/shopifycloud/polaris.js" />
      {/* Outside the admin, polaris.js renders s-page as the page's <main> and its
          heading as the h1, so the section needs no heading of its own. */}
      <s-page heading="Log in to Trimmings">
        <s-section>
          <s-paragraph>
            Open Trimmings from your Shopify admin: go to Apps and choose
            Trimmings. If it isn&apos;t installed yet, install it from the
            Shopify App Store.
          </s-paragraph>
        </s-section>
      </s-page>
    </>
  );
}
