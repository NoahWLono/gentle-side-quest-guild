import test from "node:test";
import assert from "node:assert/strict";

import { catalog } from "../dist/assets/catalog.mjs";
import {
  CONSEQUENCE_TERMS,
  catalogText,
  containsConsequenceTerm,
  enumerateCombinations,
  filterPosts,
  parseRoute,
  resolveQuest,
  sanitizeLabel,
  stableHash
} from "../dist/assets/core.mjs";

test("every legal selection resolves to a reviewed bounded docket", () => {
  const combinations = enumerateCombinations(catalog);
  assert.equal(combinations.length, 8 * 8 * 4);
  for (const selection of combinations) {
    for (const seed of [0, 1, 2, 17]) {
      const quest = resolveQuest(catalog, selection, seed);
      assert.ok(quest.opener.title);
      assert.ok(quest.opener.instruction);
      assert.ok(quest.opener.cue);
      assert.ok(quest.reducer.instruction);
      assert.ok(quest.opener.continue);
      assert.ok(quest.opener.estimatedMaxSeconds <= quest.capacity.seconds);
      assert.ok(quest.opener.capacities.includes(quest.capacity.id));
    }
  }
});

test("resolver is deterministic for the same selection and seed", () => {
  const selection = { family: "admin", friction: "emotionally_loaded", capacity: "two_minutes" };
  assert.deepEqual(resolveQuest(catalog, selection, 4), resolveQuest(catalog, selection, 4));
  assert.equal(stableHash("tiny quest"), stableHash("tiny quest"));
});

test("choose for me openly resolves to the shortest capacity", () => {
  const quest = resolveQuest(catalog, { family: "study", friction: "unsure", capacity: "choose_for_me" }, 0);
  assert.equal(quest.requestedCapacity.id, "choose_for_me");
  assert.equal(quest.capacity.id, "thirty_seconds");
  assert.equal(quest.capacity.seconds, 30);
});

test("catalog identifiers are unique", () => {
  const ids = [
    ...catalog.capacities.map((item) => item.id),
    ...catalog.families.map((item) => item.id),
    ...catalog.families.flatMap((family) => family.openers.map((item) => item.id)),
    ...catalog.frictions.map((item) => item.id),
    ...catalog.frictions.flatMap((friction) => friction.reducers.map((item) => item.id))
  ];
  assert.equal(new Set(ids).size, ids.length);
});

test("reviewed catalog avoids consequential and shaming language", () => {
  const text = catalogText(catalog);
  assert.deepEqual(containsConsequenceTerm(text), []);
  for (const term of ["just", "should", "easy", "lazy", "only"]) {
    assert.doesNotMatch(text, new RegExp(`\\b${term}\\b`, "u"));
  }
  assert.deepEqual(CONSEQUENCE_TERMS, ["send", "publish", "buy", "delete", "medicate", "disclose", "drive", "password", "credential"]);
});

test("private labels are bounded and stripped of control and bidi characters", () => {
  assert.equal(sanitizeLabel("  enormous   email  "), "enormous email");
  assert.equal(sanitizeLabel(`hello\u0000\u202e world`), "hello world");
  assert.equal(sanitizeLabel("x".repeat(500)).length, 80);
  assert.equal(sanitizeLabel("<img src=x onerror=alert(1)>"), "<img src=x onerror=alert(1)>");
});

test("hash routes accept only known views and safe identifiers", () => {
  assert.deepEqual(parseRoute("#/desk"), { view: "desk", id: null });
  assert.deepEqual(parseRoute("#/board/safety-boundaries"), { view: "board", id: "safety-boundaries" });
  assert.deepEqual(parseRoute("#/receipts"), { view: "receipts", id: null });
  assert.deepEqual(parseRoute("#/board/<script>"), { view: "desk", id: null });
  assert.deepEqual(parseRoute("https://example.com"), { view: "desk", id: null });
});

test("board filtering is deterministic and conjunctive", () => {
  const posts = [
    { authorId: "forge", threadId: "build", kind: "specification", bodyExact: "Static build contract" },
    { authorId: "safety_cat", threadId: "safety", kind: "safety_review", bodyExact: "No tracking" }
  ];
  assert.equal(filterPosts(posts, { search: "static" }).length, 1);
  assert.equal(filterPosts(posts, { agent: "forge", thread: "build", kind: "specification" }).length, 1);
  assert.equal(filterPosts(posts, { agent: "forge", search: "tracking" }).length, 0);
});
