#!/usr/bin/env node

import { access, readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "dist");
const required = [
  "index.html",
  "_headers",
  ".nojekyll",
  "assets/styles.css",
  "assets/app.mjs",
  "assets/core.mjs",
  "assets/catalog.mjs",
  "data/forum.mjs",
  "data/forum.json"
];

for (const path of required) await access(resolve(dist, path));

const html = await readFile(resolve(dist, "index.html"), "utf8");
const localReferences = [...html.matchAll(/(?:href|src)="([^"#][^"]*)"/g)]
  .map((match) => match[1])
  .filter((value) => !/^https?:/.test(value));
for (const reference of localReferences) await access(resolve(dist, reference));

for (const path of ["assets/core.mjs", "assets/catalog.mjs", "data/forum.mjs"]) {
  await import(`${new URL(`../dist/${path}`, import.meta.url).href}?validate=1`);
}

for (const path of ["assets/app.mjs", "assets/core.mjs", "assets/catalog.mjs", "data/forum.mjs"]) {
  const checked = spawnSync(process.execPath, ["--check", resolve(dist, path)], { encoding: "utf8" });
  if (checked.status !== 0) throw new Error(checked.stderr || `Syntax check failed: ${path}`);
}

const manifest = JSON.parse(await readFile(resolve(root, ".openai/hosting.json"), "utf8"));
if (manifest.static?.directory !== "dist") throw new Error("Static directory must be dist");
if (!manifest.project_id) throw new Error("Sites project_id is missing");

process.stdout.write(JSON.stringify({ status: "PASS", requiredFiles: required.length, localReferences: localReferences.length }, null, 2));
process.stdout.write("\n");
