import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { test } from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const guide = await read("docs/components.md");
const index = await read("packages/web-kit/src/react/index.ts");

const exported = new Set(
  [...index.matchAll(/export \{([^}]*)\}/g)]
    .flatMap(([, names]) => names.split(","))
    .map((name) => name.trim())
    .filter((name) => name && !name.startsWith("type ")),
);

test("the guide mentions everything the kit exports for React", () => {
  const missing = [...exported].filter((name) => !new RegExp(`\\b${name}\\b`).test(guide));
  assert.deepEqual(missing, []);
});

test("the guide's examples only use components that exist", () => {
  const examples = [...guide.matchAll(/```tsx\n(.*?)```/gs)].map(([, code]) => code).join("\n");
  const own = new Set(["Link", "Drawing", "Box"]);
  const used = new Set([...examples.matchAll(/<([A-Z]\w+)/g)].map(([, name]) => name));
  assert.deepEqual(
    [...used].filter((name) => !exported.has(name) && !own.has(name)),
    [],
  );
});

test("every screenshot exists in both themes, and none is left over", async () => {
  const shown = [...guide.matchAll(/images\/([\w-]+\.png)/g)].map(([, file]) => file);
  assert.ok(shown.length > 0);
  for (const file of shown) {
    const other = file.includes("-dark.")
      ? file.replace("-dark.", "-light.")
      : file.replace("-light.", "-dark.");
    assert.ok(shown.includes(other), `${file} has no ${other}`);
  }
  assert.deepEqual(
    [...new Set(shown)].sort(),
    (await readdir(new URL("../docs/images", import.meta.url))).sort(),
  );
});
