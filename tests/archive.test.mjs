import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const digest = (value) => createHash("sha256").update(value).digest("hex");

async function loadArchive() {
  const indexText = await readFile(resolve(root, "logs/index.jsonl"), "utf8");
  const index = indexText.trim().split("\n").map((line) => JSON.parse(line));
  const forum = JSON.parse(await readFile(resolve(root, "dist/data/forum.json"), "utf8"));
  const markdown = await readFile(resolve(root, "logs/message-board.md"), "utf8");
  return { index, forum, markdown };
}

test("canonical raw bodies and publication view match one-to-one", async () => {
  const { index, forum, markdown } = await loadArchive();
  assert.equal(index.length, forum.posts.length);
  assert.equal(new Set(index.map((item) => item.messageId)).size, index.length);
  assert.deepEqual(index.map((item) => item.sequence), Array.from({ length: index.length }, (_, position) => position + 1));

  for (const metadata of index) {
    const raw = await readFile(resolve(root, metadata.bodyPath), "utf8");
    const published = forum.posts.find((post) => post.messageId === metadata.messageId);
    assert.ok(published, `missing publication post ${metadata.messageId}`);
    assert.equal(digest(raw), metadata.bodySha256);
    assert.equal(published.bodySha256, metadata.bodySha256);
    assert.equal(published.bodyExact, raw);
    assert.ok(markdown.includes(raw));
    assert.equal(metadata.sentAt, null);
    assert.equal(metadata.redactions.length, 0);
  }
});

test("forum references resolve and coverage is explicit", async () => {
  const { forum } = await loadArchive();
  const agentIds = new Set(forum.agents.map((agent) => agent.id));
  const threadIds = new Set(forum.threads.map((thread) => thread.id));
  const postIds = new Set(forum.posts.map((post) => post.id));
  assert.equal(postIds.size, forum.posts.length);
  for (const post of forum.posts) {
    assert.ok(agentIds.has(post.authorId));
    assert.ok(threadIds.has(post.threadId));
    assert.ok(post.parentId === null || postIds.has(post.parentId));
  }
  assert.equal(forum.coverage.submissionCount, 6);
  assert.match(forum.coverage.claim, /Complete relative to/i);
  assert.ok(forum.coverage.knownGaps.length >= 2);
  assert.equal(forum.integrity.status, "PASS");
});

test("integrity manifest matches every listed file", async () => {
  const manifest = await readFile(resolve(root, "logs/MANIFEST.sha256"), "utf8");
  for (const line of manifest.trim().split("\n")) {
    const match = line.match(/^([a-f0-9]{64})  (.+)$/);
    assert.ok(match, `bad manifest line: ${line}`);
    const [, expected, path] = match;
    const actual = await readFile(resolve(root, path));
    assert.equal(digest(actual), expected, path);
  }
});

test("all six agent submissions have coverage attestations", async () => {
  const submissions = JSON.parse(await readFile(resolve(root, "logs/submission-index.json"), "utf8"));
  assert.equal(submissions.length, 6);
  for (const submission of submissions) {
    const body = await readFile(resolve(root, submission.file), "utf8");
    assert.match(body, /coverage attestation/i);
    assert.equal(digest(body), submission.sha256);
    assert.doesNotMatch(body, /\/workspace\/|a6d68a/i);
  }
});

test("visitor content is absent from canonical archive schema", async () => {
  const { index, forum } = await loadArchive();
  const serialized = JSON.stringify({ index, forum });
  assert.doesNotMatch(serialized, /visitorTask|taskLabelValue|privateNickname/i);
});
