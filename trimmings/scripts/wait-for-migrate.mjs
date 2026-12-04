// Deploy workflow: wait for this deploy's run of the trimmings-migrate service to exit
// cleanly before trimmings-web is deployed. Exits 1 if it failed or took over 10 min.
// Env: RAILWAY_TOKEN (the environment's project token), SINCE (ISO time the upload
// started). Usage: node scripts/wait-for-migrate.mjs
import { migrateRunState } from "../app/lib/deploy-status.ts";

const API = "https://backboard.railway.com/graphql/v2";
const SERVICE = "trimmings-migrate";
const since = Date.parse(process.env.SINCE ?? "");
if (!process.env.RAILWAY_TOKEN || Number.isNaN(since))
  throw new Error("RAILWAY_TOKEN and SINCE are required");

async function gql(query, variables = {}) {
  const res = await fetch(API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // Project tokens use this header, not Authorization (docs.railway.com/guides/public-api).
      "Project-Access-Token": process.env.RAILWAY_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors)
    throw new Error(
      `Railway API: ${res.status} ${JSON.stringify(json.errors ?? "").slice(0, 300)}`,
    );
  return json.data;
}

const { projectToken } = await gql("query { projectToken { environmentId } }");
const environmentId = projectToken.environmentId;
const { environment } = await gql(
  "query($id: String!) { environment(id: $id) { serviceInstances { edges { node { serviceId serviceName } } } } }",
  { id: environmentId },
);
const serviceId = environment.serviceInstances.edges
  .map((e) => e.node)
  .find((n) => n.serviceName === SERVICE)?.serviceId;
if (!serviceId) throw new Error(`no ${SERVICE} service in this environment`);

for (let i = 0; i < 60; i++) {
  const { deployments } = await gql(
    "query($s: String!, $e: String!) { deployments(first: 5, input: { serviceId: $s, environmentId: $e }) { edges { node { id createdAt status deploymentStopped } } } }",
    { s: serviceId, e: environmentId },
  );
  const run = deployments.edges
    .map((e) => e.node)
    .filter((d) => Date.parse(d.createdAt) >= since - 5000)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];
  const state = run ? migrateRunState(run) : "running";
  console.log(
    `migrate: ${run ? `${run.id.slice(0, 8)} ${run.status}${run.deploymentStopped ? " stopped" : ""}` : "waiting"}`,
  );
  if (state === "done") process.exit(0);
  if (state === "failed") {
    console.log(
      `::error::migrations failed (${run.status}); see the ${SERVICE} logs on Railway`,
    );
    process.exit(1);
  }
  await new Promise((r) => setTimeout(r, 10_000));
}
console.log("::error::migrations did not finish in 10 minutes");
process.exit(1);
