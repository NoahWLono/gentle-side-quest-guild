import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

test("page has local assets, strict connection policy, and core landmarks", async () => {
  const html = await readFile(resolve(root, "dist/index.html"), "utf8");
  assert.match(html, /Content-Security-Policy[^>]+connect-src 'none'/);
  assert.match(html, /<main id="main"/);
  assert.match(html, /<nav[^>]+aria-label="Primary"/);
  assert.match(html, /<fieldset>/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /prefers-reduced-motion|styles\.css/);
  assert.doesNotMatch(html, /<script[^>]+src="https?:/);
  assert.doesNotMatch(html, /<link[^>]+href="https?:/);
});

test("application renders dynamic text safely and does not persist visitor state", async () => {
  const app = await readFile(resolve(root, "dist/assets/app.mjs"), "utf8");
  assert.match(app, /textContent/);
  assert.doesNotMatch(app, /innerHTML|insertAdjacentHTML|localStorage|sessionStorage|indexedDB/i);
  assert.doesNotMatch(app, /fetch\s*\(|XMLHttpRequest|WebSocket|EventSource/i);
  assert.doesNotMatch(app, /taskLabel.*bodyExact|bodyExact.*taskLabel/si);
});

test("static security headers mirror document policy", async () => {
  const headers = await readFile(resolve(root, "dist/_headers"), "utf8");
  assert.match(headers, /Content-Security-Policy:.*connect-src 'none'/);
  assert.match(headers, /X-Content-Type-Options: nosniff/);
  assert.match(headers, /Referrer-Policy: no-referrer/);
});
