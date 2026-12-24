// Takes the pictures in docs/images from the built showcase, using the Firefox on this computer.
// Run it with `npm run screenshots` after changing how a component looks.
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { createInterface } from "node:readline";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../apps/showcase/out", import.meta.url));
const IMAGES = fileURLToPath(new URL("../docs/images", import.meta.url));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };

/** Pages to visit. Besides `shots`, every element with data-shot="name" is photographed. */
const PAGES = [
  { path: "/components/", width: 860, height: 900 },
  {
    path: "/",
    width: 1160,
    height: 900,
    shots: {
      "app-shell": { selector: ".tx-header" },
      "table-of-contents": { selector: ".tx-with-toc", margin: 14, maxHeight: 390 },
    },
  },
  { path: "/workspace/", width: 1280, height: 720, shots: { workspace: { selector: ".tx-workspace" } } },
];

/* ---- the showcase, served from a free port ---- */

const html = await readFile(join(OUT, "index.html"), "utf8").catch(() => {
  throw new Error("The showcase isn't built. Run `npm run showcase` first.");
});
const basePath = /"(\/[^"/]+)?\/_next\//.exec(html)?.[1] ?? "";

const server = createServer(async (request, response) => {
  let path = decodeURIComponent(new URL(request.url, "http://localhost").pathname).slice(basePath.length);
  if (path.endsWith("/")) path += "index.html";
  try {
    const body = await readFile(join(OUT, normalize(path)));
    response.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, "localhost", resolve));
const site = `http://localhost:${server.address().port}${basePath}`;

/* ---- Firefox, controlled through WebDriver BiDi ---- */

const profile = await mkdtemp(join(tmpdir(), "web-kit-screenshots-"));
await writeFile(
  join(profile, "user.js"),
  `user_pref("ui.prefersReducedMotion", 1);
user_pref("network.proxy.type", 0);
user_pref("app.update.enabled", false);
user_pref("browser.shell.checkDefaultBrowser", false);
user_pref("datareporting.policy.dataSubmissionEnabled", false);
`,
);
const firefox = spawn(
  "firefox",
  ["--headless", "--no-remote", "--profile", profile, "--remote-debugging-port", "0"],
  { stdio: ["ignore", "ignore", "pipe"] },
);

async function connect() {
  const address = await new Promise((resolve, reject) => {
    firefox.once("error", () => reject(new Error("Couldn't start Firefox. Is it installed?")));
    firefox.once("exit", () => reject(new Error("Firefox closed before it was ready.")));
    createInterface({ input: firefox.stderr }).on("line", (line) => {
      const found = /WebDriver BiDi listening on (\S+)/.exec(line);
      if (found) resolve(found[1]);
    });
  });
  const socket = new globalThis.WebSocket(`${address}/session`);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => reject(new Error("Couldn't connect to Firefox."));
  });
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    const { resolve, reject } = waiting.get(message.id) ?? {};
    waiting.delete(message.id);
    if (message.type === "error") reject?.(new Error(message.message));
    else resolve?.(message.result);
  };
  let id = 0;
  return (method, params) =>
    new Promise((resolve, reject) => {
      waiting.set(++id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
}

async function takeAll() {
  const send = await connect();
  await send("session.new", { capabilities: {} });
  const { contexts } = await send("browsingContext.getTree", {});
  const context = contexts[0].context;

  const run = async (code) => {
    const { type, result, exceptionDetails } = await send("script.evaluate", {
      expression: `(async () => JSON.stringify((await (${code})) ?? null))()`,
      target: { context },
      awaitPromise: true,
    });
    if (type === "exception") throw new Error(exceptionDetails.text);
    return JSON.parse(result.value);
  };
  const box = (selector) =>
    run(`(() => {
      const { x, y, width, height } = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
      return { x, y, width, height };
    })()`);
  const pointer = (actions) =>
    send("input.performActions", { context, actions: [{ type: "pointer", id: "mouse", actions }] });
  const press = (key) =>
    send("input.performActions", {
      context,
      actions: [
        {
          type: "key",
          id: "keyboard",
          actions: [
            { type: "keyDown", value: key },
            { type: "keyUp", value: key },
          ],
        },
      ],
    });

  async function open(selector, how) {
    const { x, y, width, height } = await box(`${selector} [data-target]`);
    const move = { type: "pointerMove", x: Math.round(x + width / 2), y: Math.round(y + height / 2) };
    const button = how === "contextmenu" ? 2 : 0;
    const click = [
      { type: "pointerDown", button },
      { type: "pointerUp", button },
    ];
    await pointer(how === "hover" ? [move] : [move, ...click]);
    await sleep(how === "hover" ? 800 : 300);
  }

  async function close() {
    await press("\uE00C");
    await pointer([{ type: "pointerMove", x: 0, y: 0 }]);
    await run("document.activeElement?.blur()");
    await sleep(200);
  }

  for (const { path, width, height, shots = {} } of PAGES) {
    await send("browsingContext.setViewport", {
      context,
      viewport: { width, height },
      devicePixelRatio: 2,
    });
    for (const theme of ["light", "dark"]) {
      await send("browsingContext.navigate", { context, url: site + path, wait: "complete" });
      // As if the visitor had picked this theme.
      const stored = JSON.stringify(JSON.stringify({ v: 1, data: theme }));
      await run(`localStorage.setItem("toyonix:shared:theme", ${stored})`);
      await send("browsingContext.reload", { context, wait: "complete" });
      await run("document.fonts.ready.then(() => null)");
      await sleep(400);
      const marked = await run(
        `[...document.querySelectorAll("[data-shot]")].map(({ dataset }) => [dataset.shot, dataset.open])`,
      );
      const all = [
        ...Object.entries(shots).map(([name, shot]) => ({ name, ...shot })),
        ...marked.map(([name, how]) => ({ name, how, selector: `[data-shot="${name}"]` })),
      ];
      for (const { name, how, selector, margin = 0, maxHeight = Infinity } of all) {
        // Centered, or for tall ones just below the sticky header.
        await run(`(() => {
          const { top, height } = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
          scrollBy({ top: top - Math.max(100, (innerHeight - height) / 2), behavior: "instant" });
        })()`);
        await sleep(100);
        if (how) await open(selector, how);
        const area = await box(selector);
        const clip = {
          type: "box",
          x: area.x - margin,
          y: area.y - margin,
          width: area.width + 2 * margin,
          height: Math.min(area.height + 2 * margin, maxHeight),
        };
        const { data } = await send("browsingContext.captureScreenshot", {
          context,
          origin: "viewport",
          clip,
        });
        await writeFile(join(IMAGES, `${name}-${theme}.png`), data, "base64");
        if (how) await close();
      }
      console.log(`${path} ${theme}: ${all.map(({ name }) => name).join(", ")}`);
    }
  }
}

try {
  await takeAll();
} finally {
  server.close();
  server.closeAllConnections();
  if (firefox.exitCode === null && firefox.pid) {
    const closed = new Promise((resolve) => firefox.once("exit", resolve));
    firefox.kill();
    await closed;
  }
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
process.exit();
