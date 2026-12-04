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

export interface ListedDeployment extends MigrateDeployment {
  id: string;
  createdAt: string;
}

/**
 * This workflow's own migrate run: the one pinned on an earlier poll, or else the
 * oldest created since the upload started (a later one is someone else's redeploy and
 * must not stand in for ours). Undefined until it appears.
 */
export function ourMigrateRun(
  listed: ListedDeployment[],
  since: number,
  pinnedId: string | undefined,
): ListedDeployment | undefined {
  if (pinnedId) return listed.find((d) => d.id === pinnedId);
  return listed
    .filter((d) => Date.parse(d.createdAt) >= since - 5000)
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))[0];
}
