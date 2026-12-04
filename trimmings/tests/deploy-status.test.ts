import { test } from "node:test";
import assert from "node:assert/strict";
import { migrateRunState } from "../app/lib/deploy-status.ts";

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
