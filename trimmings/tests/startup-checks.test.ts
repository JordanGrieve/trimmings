import { test } from "node:test";
import assert from "node:assert/strict";
import {
  checkProductionEnv,
  REQUIRED_IN_PRODUCTION,
  roleProblem,
  type RoleFacts,
} from "../app/lib/startup-checks.ts";

const fullEnv = () =>
  Object.fromEntries(
    REQUIRED_IN_PRODUCTION.map((k) => [
      k,
      k === "BILLING_TEST" ? "false" : "x",
    ]),
  ) as Record<string, string | undefined>;

test("production env: complete settings pass", () => {
  assert.doesNotThrow(() => checkProductionEnv(fullEnv()));
});

test("production env: JOBS_DATABASE_URL is required, the owner URL is not", () => {
  const env = fullEnv();
  delete env.JOBS_DATABASE_URL;
  assert.throws(
    () => checkProductionEnv(env),
    /missing environment variables: JOBS_DATABASE_URL/,
  );
  assert.ok(
    !(REQUIRED_IN_PRODUCTION as readonly string[]).includes(
      "DATABASE_URL_UNPOOLED",
    ),
  );
});

test("production env: every missing variable is named", () => {
  assert.throws(
    () => checkProductionEnv({}),
    new RegExp(
      `missing environment variables: ${REQUIRED_IN_PRODUCTION.join(", ")}`,
    ),
  );
});

test("production env: BILLING_TEST must be exactly true or false", () => {
  for (const value of ["TRUE", "yes", "1", " false"]) {
    assert.throws(
      () => checkProductionEnv({ ...fullEnv(), BILLING_TEST: value }),
      /BILLING_TEST must be exactly/,
    );
  }
  assert.doesNotThrow(() =>
    checkProductionEnv({ ...fullEnv(), BILLING_TEST: "true" }),
  );
});

const restricted: RoleFacts = {
  name: "trimmings_jobs",
  superuser: false,
  bypass_rls: false,
  owns_app_tables: false,
  reaches_app_tables: false,
  uses_job_tables: true,
};

test("role check: a restricted role is fine for both uses", () => {
  assert.equal(roleProblem("jobs", restricted), null);
  assert.equal(
    roleProblem("app", {
      ...restricted,
      name: "app_rw",
      reaches_app_tables: true,
    }),
    null,
  );
});

test("role check: superuser, BYPASSRLS or table owner is refused for both uses", () => {
  for (const use of ["app", "jobs"] as const) {
    for (const flag of [
      "superuser",
      "bypass_rls",
      "owns_app_tables",
    ] as const) {
      const problem = roleProblem(use, {
        ...restricted,
        name: "trimmings_owner",
        [flag]: true,
      });
      assert.match(
        problem ?? "",
        /connects as "trimmings_owner", which bypasses row-level security/,
        `${use} ${flag}`,
      );
      assert.match(
        problem ?? "",
        use === "app"
          ? /^APP_DATABASE_URL.*app_rw/
          : /^JOBS_DATABASE_URL.*trimmings_jobs/,
      );
    }
  }
});

test("role check: the job queue's role must not reach the app's tables", () => {
  assert.match(
    roleProblem("jobs", {
      ...restricted,
      name: "app_rw",
      reaches_app_tables: true,
    }) ?? "",
    /JOBS_DATABASE_URL connects as "app_rw", which can reach the app's tables/,
  );
});

test("role check: the job queue's role must be able to use pg-boss's tables", () => {
  assert.match(
    roleProblem("jobs", { ...restricted, uses_job_tables: false }) ?? "",
    /JOBS_DATABASE_URL connects as "trimmings_jobs", which can't use pg-boss's tables. Run 'npm run migrate'/,
  );
  // The app role never touches pg-boss.
  assert.equal(
    roleProblem("app", {
      ...restricted,
      name: "app_rw",
      reaches_app_tables: true,
      uses_job_tables: false,
    }),
    null,
  );
});

test("role check: no row for the role is refused", () => {
  assert.match(
    roleProblem("jobs", undefined) ?? "",
    /did not describe the connection's role/,
  );
  assert.match(roleProblem("app", undefined) ?? "", /^APP_DATABASE_URL/);
});
