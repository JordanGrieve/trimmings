import { test } from "node:test";
import assert from "node:assert/strict";
import { migrateRunState, ourMigrateRun } from "../app/lib/deploy-status.ts";

test("a migrate run is done only once it has stopped after succeeding", () => {
  // Railway says SUCCESS as soon as the container starts.
  assert.equal(
    migrateRunState({ status: "SUCCESS", deploymentStopped: false }),
    "running",
  );
  assert.equal(
    migrateRunState({ status: "SUCCESS", deploymentStopped: true }),
    "done",
  );
  for (const status of [
    "QUEUED",
    "INITIALIZING",
    "BUILDING",
    "DEPLOYING",
    "WAITING",
  ])
    assert.equal(
      migrateRunState({ status, deploymentStopped: false }),
      "running",
    );
});

test("a non-zero exit, crash or removal fails the deploy", () => {
  for (const status of ["FAILED", "CRASHED", "REMOVED", "SKIPPED"])
    assert.equal(
      migrateRunState({ status, deploymentStopped: true }),
      "failed",
    );
});

test("the waiter follows its own run, not a later redeploy", () => {
  const since = Date.parse("2026-12-04T10:00:00Z");
  const ours = {
    id: "ours",
    createdAt: "2026-12-04T10:00:03Z",
    status: "FAILED",
    deploymentStopped: true,
  };
  const later = {
    id: "later",
    createdAt: "2026-12-04T10:00:40Z",
    status: "SUCCESS",
    deploymentStopped: true,
  };
  const older = {
    id: "older",
    createdAt: "2026-12-04T09:00:00Z",
    status: "SUCCESS",
    deploymentStopped: true,
  };
  // First poll: the oldest since the upload began, never a newer one.
  assert.equal(
    ourMigrateRun([later, ours, older], since, undefined)?.id,
    "ours",
  );
  // Pinned: only that id counts, so our failure isn't hidden by the later success.
  assert.equal(ourMigrateRun([later, ours], since, "ours")?.status, "FAILED");
  // Gone from the list: undefined, which the script treats as a failure.
  assert.equal(ourMigrateRun([later], since, "ours"), undefined);
  // Nothing yet since the upload began.
  assert.equal(ourMigrateRun([older], since, undefined), undefined);
});
