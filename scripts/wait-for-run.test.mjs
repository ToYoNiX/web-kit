import assert from "node:assert/strict";
import { test } from "node:test";
import { waitForRun } from "./wait-for-run.mjs";

const done = { status: "completed", conclusion: "success", html_url: "https://example.test/run" };
const running = { status: "in_progress", conclusion: null, html_url: done.html_url };

function httpError(status) {
  return Object.assign(new Error(`HTTP ${status}`), { status });
}

/** Runs waitForRun on a fake clock. `respond(seconds)` gives the run, or throws, at that time. */
async function simulate(respond) {
  let clock = 0;
  const checks = [];
  const result = waitForRun(
    async () => {
      checks.push(clock / 1000);
      return respond(clock / 1000);
    },
    {
      now: () => clock,
      sleep: async (ms) => {
        clock += ms;
      },
    },
  );
  return {
    checks,
    outcome: await result.then(
      (value) => ({ value }),
      (error) => ({ error }),
    ),
  };
}

test("waits 10 seconds before the first check", async () => {
  const { checks, outcome } = await simulate(() => done);
  assert.deepEqual(checks, [10]);
  assert.deepEqual(outcome.value, { conclusion: "success", url: done.html_url });
});

test("keeps checking until the run completes, and reports its conclusion", async () => {
  const { outcome } = await simulate((s) => (s < 100 ? running : { ...done, conclusion: "failure" }));
  assert.equal(outcome.value.conclusion, "failure");
});

for (const [name, error] of [
  ["404 while the run isn't visible yet", httpError(404)],
  ["rate limiting", httpError(429)],
  ["a server error", httpError(502)],
  ["a dropped connection", new TypeError("fetch failed")],
]) {
  test(`retries ${name}`, async () => {
    const { outcome } = await simulate((s) => {
      if (s < 60) throw error;
      return done;
    });
    assert.equal(outcome.value?.conclusion, "success");
  });
}

test("gives up when errors last longer than 2 minutes", async () => {
  const { checks, outcome } = await simulate(() => {
    throw httpError(404);
  });
  assert.equal(outcome.error?.status, 404);
  assert.ok(checks.at(-1) >= 130 && checks.at(-1) <= 150, `gave up at ${checks.at(-1)}s`);
});

test("separate short outages don't add up", async () => {
  const { outcome } = await simulate((s) => {
    if (s >= 600) return done;
    if (s % 200 < 90) throw httpError(502);
    return running;
  });
  assert.equal(outcome.value?.conclusion, "success");
});

test("doesn't retry errors that waiting can't fix", async () => {
  const { checks, outcome } = await simulate(() => {
    throw httpError(401);
  });
  assert.equal(outcome.error?.status, 401);
  assert.equal(checks.length, 1);
});

test("reports a run GitHub hasn't finished after 30 minutes as still waiting", async () => {
  const { checks, outcome } = await simulate(() => ({ ...running, status: "queued" }));
  assert.deepEqual(outcome.value, { conclusion: "still waiting on GitHub", url: done.html_url });
  assert.ok(checks.at(-1) <= 1800);
});
