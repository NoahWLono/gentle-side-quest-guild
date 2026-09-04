const CONTROL_AND_BIDI = /[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g;
const SAFE_ROUTE = /^#\/(desk|board|receipts)(?:\/([a-z0-9-]{1,64}))?$/;

export const CONSEQUENCE_TERMS = Object.freeze([
  "send",
  "publish",
  "buy",
  "delete",
  "medicate",
  "disclose",
  "drive",
  "password",
  "credential"
]);

export function sanitizeLabel(value, maxLength = 80) {
  return String(value ?? "")
    .replace(CONTROL_AND_BIDI, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function parseRoute(hash) {
  const normalized = hash || "#/desk";
  const match = SAFE_ROUTE.exec(normalized);
  if (!match) return { view: "desk", id: null };
  return { view: match[1], id: match[2] ?? null };
}

export function stableHash(value) {
  let hash = 2166136261;
  for (const character of String(value)) {
    hash ^= character.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function resolveCapacity(catalog, requestedId) {
  const requested = catalog.capacities.find((item) => item.id === requestedId);
  if (!requested) throw new Error(`Unknown capacity: ${requestedId}`);
  const resolvedId = requested.resolvesTo ?? requested.id;
  const resolved = catalog.capacities.find((item) => item.id === resolvedId);
  if (!resolved) throw new Error(`Capacity does not resolve: ${requestedId}`);
  return { requested, resolved };
}

function choose(list, key) {
  if (!list.length) throw new Error("No compatible reviewed entry");
  return list[stableHash(key) % list.length];
}

export function resolveQuest(catalog, selection, seed = 0) {
  const family = catalog.families.find((item) => item.id === selection.family);
  const friction = catalog.frictions.find((item) => item.id === selection.friction);
  if (!family) throw new Error(`Unknown family: ${selection.family}`);
  if (!friction) throw new Error(`Unknown friction: ${selection.friction}`);

  const { requested, resolved: capacity } = resolveCapacity(catalog, selection.capacity);
  const candidates = family.openers.filter((item) => item.capacities.includes(capacity.id));
  const opener = choose(candidates, `${family.id}:${friction.id}:${capacity.id}:opener:${seed}`);
  const reducer = choose(friction.reducers, `${family.id}:${friction.id}:${capacity.id}:reducer:${seed}`);
  const stamp = choose(catalog.stamps, `${family.id}:${friction.id}:${capacity.id}:stamp:${seed}`);

  if (opener.estimatedMaxSeconds > capacity.seconds) {
    throw new Error(`Reviewed opener ${opener.id} exceeds ${capacity.id}`);
  }

  return Object.freeze({
    id: `${opener.id}--${reducer.id}--${seed}`,
    docketId: `GSQ-${String(stableHash(`${opener.id}:${reducer.id}:${seed}`)).slice(0, 7)}`,
    family,
    friction,
    capacity,
    requestedCapacity: requested,
    opener,
    reducer,
    stamp,
    seed,
    checkpoint: "When this move is done, that counts as a beginning. You may stop there with honour."
  });
}

export function enumerateCombinations(catalog) {
  const rows = [];
  for (const family of catalog.families) {
    for (const friction of catalog.frictions) {
      for (const capacity of catalog.capacities) {
        rows.push({ family: family.id, friction: friction.id, capacity: capacity.id });
      }
    }
  }
  return rows;
}

export function questText(quest) {
  return [
    `${quest.stamp} · ${quest.docketId}`,
    quest.opener.title,
    quest.opener.instruction,
    `Completion cue: ${quest.opener.cue}`,
    `Clerk’s shortcut: ${quest.reducer.instruction}`,
    quest.checkpoint
  ].join("\n\n");
}

export function filterPosts(posts, query = {}) {
  const search = String(query.search ?? "").trim().toLocaleLowerCase();
  return posts.filter((post) => {
    if (query.agent && query.agent !== "all" && post.authorId !== query.agent) return false;
    if (query.thread && query.thread !== "all" && post.threadId !== query.thread) return false;
    if (query.kind && query.kind !== "all" && post.kind !== query.kind) return false;
    if (!search) return true;
    return [post.bodyExact, post.authorId, post.kind, post.threadId]
      .join(" ")
      .toLocaleLowerCase()
      .includes(search);
  });
}

export function catalogText(catalog) {
  return [
    ...catalog.families.flatMap((family) => family.openers.flatMap((opener) => [opener.title, opener.instruction, opener.cue, opener.continue])),
    ...catalog.frictions.flatMap((friction) => friction.reducers.map((reducer) => reducer.instruction)),
    ...catalog.stamps
  ].join("\n").toLocaleLowerCase();
}

export function containsConsequenceTerm(text) {
  const normalized = String(text).toLocaleLowerCase();
  return CONSEQUENCE_TERMS.filter((term) => new RegExp(`\\b${term}\\b`, "u").test(normalized));
}
