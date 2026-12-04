// How the Deploy workflow reads a run of the trimmings-migrate service
// (scripts/wait-for-migrate.mjs). Railway reports a run-once service's deployment as
// SUCCESS as soon as its container starts, while the migrations are still running
// (checked on staging, 2026-12-04), so "done" is SUCCESS *and* stopped. A non-zero
// exit shows as FAILED.

export interface MigrateDeployment {
  status: string;
  deploymentStopped: boolean;
}

export type MigrateRunState = "running" | "done" | "failed";

export function migrateRunState(d: MigrateDeployment): MigrateRunState {
  if (["FAILED", "CRASHED", "REMOVED", "SKIPPED"].includes(d.status))
    return "failed";
  if (d.status === "SUCCESS" && d.deploymentStopped) return "done";
  return "running";
}
