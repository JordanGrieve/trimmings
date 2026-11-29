// Railway infrastructure for Trimmings (replaces railway.json, which Railway stops
// reading on 2026-12-01). Preview with `railway config plan`, apply with
// `railway config apply`. Variables are unmanaged: secrets live only in Railway.
import { defineRailway, postgres, project, service } from "railway/iac";

export default defineRailway(() => {
  // The app's database, next to the app (moved from Neon on 2026-11-29: the job queue
  // polls every few seconds, so a scale-to-zero database never sleeps). The app's own
  // roles (owner for migrations, app_rw at runtime) live in it; see README.
  const db = postgres("trimmings-db", { region: "europe-west4-drams3a" });

  const trimmingsWeb = service("trimmings-web", {
    build: { builder: "DOCKERFILE", dockerfilePath: "Dockerfile" },
    // Migrations run as the database owner before each deploy goes live; the app itself
    // connects as the restricted app_rw role.
    preDeployCommand: ["npx prisma migrate deploy"],
    // 200 only when the database answers (app/routes/healthz.tsx), so a broken deploy
    // never takes traffic.
    healthcheckPath: "/healthz",
    healthcheckTimeout: 120,
    deploy: {
      restartPolicyType: "ON_FAILURE",
      restartPolicyMaxRetries: 5,
      // Let the old instance finish in-flight jobs (e.g. a usage charge) on deploys.
      overlapSeconds: 20,
      drainingSeconds: 25,
    },
    replicas: { "europe-west4-drams3a": 1 },
  });

  return project("trimmings", {
    variables: { managed: false },
    resources: [db, trimmingsWeb],
  });
});
