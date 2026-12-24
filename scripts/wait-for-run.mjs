import { setTimeout as delay } from "node:timers/promises";

const FIRST_CHECK_MS = 10_000;
const POLL_MS = 15_000;
const RETRY_FOR_MS = 2 * 60_000;
const RUN_TIMEOUT_MS = 30 * 60_000;

export const STILL_WAITING = "still waiting on GitHub";

/** Errors without an HTTP status are network failures. GitHub answers 404 until a new run is visible. */
function isTemporary({ status }) {
  return status === undefined || status === 404 || status === 429 || status >= 500;
}

/**
 * Polls a workflow run until it completes. `getRun` fetches it, throwing an error with the HTTP
 * `status` if GitHub refuses. Temporary errors are retried until they last RETRY_FOR_MS.
 */
export async function waitForRun(getRun, { sleep = delay, now = Date.now } = {}) {
  const deadline = now() + RUN_TIMEOUT_MS;
  let failingSince;
  let url;

  await sleep(FIRST_CHECK_MS);
  while (now() < deadline) {
    try {
      const run = await getRun();
      failingSince = undefined;
      url = run.html_url;
      if (run.status === "completed") return { conclusion: run.conclusion, url };
    } catch (error) {
      failingSince ??= now();
      if (!isTemporary(error) || now() - failingSince >= RETRY_FOR_MS) throw error;
    }
    await sleep(POLL_MS);
  }
  return { conclusion: STILL_WAITING, url };
}
