import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "react-router";

// The Sentry DSN is public by design (it can only send events); app/entry.client.tsx
// reads it from the meta tag below. Unset locally, so dev sends nothing.
export const loader = () => ({ sentryDsn: process.env.SENTRY_DSN ?? null });

export default function App() {
  const { sentryDsn } = useLoaderData<typeof loader>();
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <link rel="preconnect" href="https://cdn.shopify.com/" />
        <link
          rel="stylesheet"
          href="https://cdn.shopify.com/static/fonts/inter/v4/styles.css"
        />
        {sentryDsn && <meta name="sentry-dsn" content={sentryDsn} />}
        <Meta />
        <Links />
        {import.meta.env.DEV && (
          // Dev only: forward browser errors to the dev server log, because the
          // embedded app runs in a cross-origin frame whose console we can't see.
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){function send(k,m){try{navigator.sendBeacon('/debug/client-error',JSON.stringify({k:k,m:String(m).slice(0,2000),u:location.pathname}))}catch(e){}}
window.addEventListener('error',function(e){send('error',(e.error&&e.error.stack)||(e.message+' @ '+(e.filename||(e.target&&(e.target.src||e.target.href))||'?')+':'+e.lineno))},true);
window.addEventListener('unhandledrejection',function(e){send('rejection',(e.reason&&e.reason.stack)||e.reason)});
var ce=console.error;console.error=function(){send('console.error',[].map.call(arguments,function(a){return a&&a.stack||a}).join(' '));return ce.apply(console,arguments)};})();`,
            }}
          />
        )}
      </head>
      <body>
        <Outlet />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
