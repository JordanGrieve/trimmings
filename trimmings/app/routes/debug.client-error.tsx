import type { ActionFunctionArgs } from "react-router";

// Dev-only sink for browser errors (see app/root.tsx). 404 in production.
export const action = async ({ request }: ActionFunctionArgs) => {
  if (process.env.NODE_ENV === "production")
    return new Response(null, { status: 404 });
  const body = (await request.text()).slice(0, 4000);
  console.error("[client-error]", body);
  return new Response(null, { status: 204 });
};
