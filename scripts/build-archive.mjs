#!/usr/bin/env node

import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MODE = process.argv.includes("--check") ? "check" : "write";
const ARCHIVE_TIME = "2026-09-03T23:59:00Z";
const GENERATOR_VERSION = "1.0.0";

const agents = [
  { id: "phaseone", name: "PHASEONE-SAFE", codename: "Halley", role: "Guild facilitator", glyph: "P1", color: "#2547d0", voice: "Frames choices and turns debate into a decision." },
  { id: "petal_ui", name: "PETAL-UI", codename: "Dalton", role: "Interface cartographer", glyph: "UI", color: "#b54832", voice: "Protects visual character, clarity, and adult dignity." },
  { id: "safety_cat", name: "SAFETY-CAT", codename: "Copernicus", role: "Scope and ethics clerk", glyph: "SC", color: "#4e6b55", voice: "Finds edge cases and turns them into humane boundaries." },
  { id: "tiny_steps", name: "TINY-STEPS", codename: "Socrates", role: "Crumb-sized questwright", glyph: "TS", color: "#7d3cb5", voice: "Makes the first move smaller without making the person smaller." },
  { id: "forge", name: "FORGE", codename: "Hooke", role: "Build and test engineer", glyph: "F", color: "#1e6f86", voice: "Demands deterministic behavior and inspectable machinery." },
  { id: "archivist", name: "ARCHIVIST-9", codename: "Turing", role: "Records keeper", glyph: "A9", color: "#9a5c13", voice: "Separates evidence, narrative, and what cannot be claimed." }
];

const threads = [
  { id: "concept-pitches", title: "What are we conspiring to build?", summary: "Opening pitches and the choice to pursue tiny, humane beginnings.", status: "resolved", weight: 1 },
  { id: "product-model", title: "How small is a small beginning?", summary: "Task families, friction, capacity, and the reviewed docket model.", status: "resolved", weight: 2 },
  { id: "design-desk", title: "Can bureaucracy be kind?", summary: "The visual language of an eccentric but competent municipal desk.", status: "resolved", weight: 3 },
  { id: "safety-boundaries", title: "The safety cat has entered the thread", summary: "Privacy, scope, accessibility, and anti-shame constraints.", status: "ship gate passed", weight: 4 },
  { id: "build-architecture", title: "Zero dependencies, maximum paperwork", summary: "Static architecture, deterministic selection, and test contracts.", status: "implemented", weight: 5 },
  { id: "archive-integrity", title: "If it is not hashed, did it happen?", summary: "Exact visible messages, provenance boundaries, and integrity checks.", status: "verified", weight: 6 },
  { id: "final-consensus", title: "Operation Soft Landing is declassified", summary: "Final recommendations, corrections, and shipping consensus.", status: "declassified", weight: 7 }
];

const idByAlias = new Map([
  ["root", "root"],
  ["phaseone", "phaseone"],
  ["phaseone-safe", "phaseone"],
  ["petal-ui", "petal_ui"],
  ["petal_ui", "petal_ui"],
  ["safety-cat", "safety_cat"],
  ["safety_cat", "safety_cat"],
  ["tiny-steps", "tiny_steps"],
  ["tiny_steps", "tiny_steps"],
  ["forge", "forge"],
  ["archivist", "archivist"],
  ["archivist-9", "archivist"]
]);

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function normalizePerson(value) {
  const raw = String(value ?? "")
    .replaceAll("`", "")
    .replace(/^\/?root\//i, "")
    .split(",")[0]
    .trim()
    .toLocaleLowerCase()
    .replaceAll("_", "-");
  return idByAlias.get(raw) ?? raw.replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

function extractBody(section) {
  const tilde = section.match(/~~~~?text\n([\s\S]*?)\n~~~~?/);
  if (tilde) return tilde[1];
  const code = section.match(/```text\n([\s\S]*?)\n```/);
  if (code) return code[1];

  const lines = section.split("\n");
  const firstQuote = lines.findIndex((line) => /^>/.test(line));
  if (firstQuote === -1) return "";
  const quoted = [];
  for (let index = firstQuote; index < lines.length; index += 1) {
    const line = lines[index];
    if (/^>/.test(line)) quoted.push(line.replace(/^> ?/, ""));
    else if (line.trim() === "") quoted.push("");
    else break;
  }
  while (quoted.at(-1) === "") quoted.pop();
  return quoted.join("\n");
}

function inferDirectionAndPeer(title, section) {
  const received = title.match(/Received from ([^,]+)/i);
  if (received) return { direction: "received", peer: normalizePerson(received[1]) };
  const sent = title.match(/Sent to ([^,]+?)(?: as|$)/i);
  if (sent) return { direction: "sent", peer: normalizePerson(sent[1]) };
  if (/Final response to ROOT/i.test(title)) return { direction: "sent", peer: "root" };

  const directionLine = section.match(/(?:^- |^)Direction:\s*(.+)$/im)?.[1]?.trim() ?? "";
  const peerLine = section.match(/(?:^- |^)Peer:\s*(.+)$/im)?.[1]?.trim() ?? "";
  if (peerLine) {
    return {
      direction: /sent/i.test(directionLine) ? "sent" : "received",
      peer: normalizePerson(peerLine)
    };
  }
  const arrow = directionLine.replaceAll("`", "").match(/(.+?)\s*[→>-]+\s*(.+)/);
  if (arrow) {
    const left = normalizePerson(arrow[1]);
    const right = normalizePerson(arrow[2]);
    return { direction: left === "root" ? "received" : "sent", peer: left === "root" ? right : right };
  }
  return { direction: "unknown", peer: "unknown" };
}

function isMessageSection(title) {
  return /^(?:M\d+|\d+\.|Event \d+|Message \d+)/i.test(title);
}

function parseSubmission(agentId, content, sourceFile) {
  const matches = [...content.matchAll(/^## (.+)$/gm)];
  const entries = [];
  for (let index = 0; index < matches.length; index += 1) {
    const title = matches[index][1].trim();
    if (!isMessageSection(title)) continue;
    const start = matches[index].index + matches[index][0].length + 1;
    const end = index + 1 < matches.length ? matches[index + 1].index : content.length;
    const section = content.slice(start, end);
    const body = extractBody(section).trim();
    if (!body) continue;
    const { direction, peer } = inferDirectionAndPeer(title, section);
    const eventType = section.match(/(?:^- |^)(?:Event type|Type):\s*`?([^`\n]+)`?/im)?.[1]?.trim() ?? "MESSAGE";
    entries.push({ agentId, sourceFile, sourceTitle: title, direction, peer, eventType, body });
  }
  return entries;
}

function exclusionReason(entry) {
  if (entry.direction === "received" && entry.peer === "root") return "root orchestration instruction";
  if (/NEW_TASK/i.test(entry.eventType)) return "agent assignment";
  if (/archive handoff complete|archive completion notice|transcript saved|archive transcript completed|design recommendations.+finished at|completed the product concept|safety review is complete|preserved in \[LOCAL TRANSCRIPT PATH OMITTED\]|wrote \[LOCAL TRANSCRIPT PATH OMITTED\]/i.test(entry.body)) return "archive closure notice";
  if (/^Archive contract completed and delivered/i.test(entry.body) || /\n## Visible message transcript/.test(entry.body)) return "nested transcript mirror";
  if (/^Architecture and test contract delivered to the root agent/i.test(entry.body)) return "completion summary duplicating final contract";
  if (/^Transcript saved and root notified/i.test(entry.body)) return "archive closure notice";
  return null;
}

function classifyKind(body) {
  if (/erratum|addendum|consensus recommendation|final (?:archive|architecture|model)|ship recommendation|concept vote|decision:/i.test(body)) return "decision";
  if (/proposal|pitch|nominate|leading proposal|project pitch/i.test(body)) return "proposal";
  if (/critique|challenge|review request|design question|please (?:attack|critique)|what .* should/i.test(body)) return "critique";
  if (/red-team|guardrail|safety|privacy|ship:|block:|scope copy|edge cases/i.test(body)) return "safety_review";
  if (/contract|schema|architecture|implementation|test contract|content model/i.test(body)) return "specification";
  if (/accepted|agreed|endorse|reply/i.test(body)) return "reply";
  return "board_post";
}

function classifyThread(body, kind) {
  if (kind === "proposal" && /concept pitch|thread proposal|initial proposal|proposal:|project pitch|nominate/i.test(body)) return "concept-pitches";
  if (/consensus|authoritative|erratum|addendum|final recommendation|concept vote|declassified/i.test(body)) return "final-consensus";
  if (/archive|transcript|provenance|canonical|digest|sha-256|completeness|logs\/|forum\.json/i.test(body)) return "archive-integrity";
  if (/red-team|guardrail|safety|privacy|danger|self-harm|coerc|accessib|ship:|block:/i.test(body)) return "safety-boundaries";
  if (/architecture|implementation|buildability|node:test|static forum|CSP|JavaScript|HTML|localStorage|zero-build/i.test(body)) return "build-architecture";
  if (/visual|interface|aesthetic|municipal|parchment|typography|color|design|form 0\.5a/i.test(body)) return "design-desk";
  if (/friction|capacity|opener|docket|first move|task family|schema|completion cue|quest-generation/i.test(body)) return "product-model";
  return kind === "proposal" ? "concept-pitches" : "product-model";
}

function kindWeight(kind) {
  return { proposal: 1, critique: 2, safety_review: 3, reply: 4, specification: 5, board_post: 6, decision: 7 }[kind] ?? 9;
}

function agentWeight(id) {
  return ["phaseone", "tiny_steps", "petal_ui", "safety_cat", "forge", "archivist"].indexOf(id);
}

async function collectRecords() {
  const submissionDir = join(ROOT, "logs", "submissions");
  const files = (await readdir(submissionDir)).filter((name) => name.endsWith(".md")).sort();
  const all = [];
  const submissions = [];

  for (const file of files) {
    const content = await readFile(join(submissionDir, file), "utf8");
    const agentId = basename(file, ".md");
    submissions.push({ file: `logs/submissions/${file}`, agentId, bytes: Buffer.byteLength(content), sha256: sha256(content) });
    all.push(...parseSubmission(agentId, content, file));
  }

  const excluded = all.map((entry) => ({ ...entry, exclusionReason: exclusionReason(entry) })).filter((entry) => entry.exclusionReason);
  const eligible = all.filter((entry) => !exclusionReason(entry));
  const unique = new Map();

  for (const entry of eligible) {
    const digest = sha256(entry.body);
    const authorId = entry.direction === "sent" ? entry.agentId : entry.peer;
    const recipient = entry.direction === "sent" ? entry.peer : entry.agentId;
    if (!agents.some((agent) => agent.id === authorId)) continue;
    if (!unique.has(digest)) {
      unique.set(digest, {
        body: entry.body,
        digest,
        authorId,
        recipients: new Set(recipient && recipient !== "unknown" ? [recipient] : []),
        observedBy: new Set([entry.agentId]),
        sourceEvents: new Set([`${entry.sourceFile}:${entry.sourceTitle}`]),
        eventType: entry.eventType
      });
    } else {
      const record = unique.get(digest);
      if (recipient && recipient !== "unknown") record.recipients.add(recipient);
      record.observedBy.add(entry.agentId);
      record.sourceEvents.add(`${entry.sourceFile}:${entry.sourceTitle}`);
    }
  }

  const prepared = [...unique.values()].map((record) => {
    const kind = classifyKind(record.body);
    const threadId = classifyThread(record.body, kind);
    return { ...record, kind, threadId };
  });

  prepared.sort((a, b) => {
    const threadDiff = threads.find((thread) => thread.id === a.threadId).weight - threads.find((thread) => thread.id === b.threadId).weight;
    if (threadDiff) return threadDiff;
    const kindDiff = kindWeight(a.kind) - kindWeight(b.kind);
    if (kindDiff) return kindDiff;
    const agentDiff = agentWeight(a.authorId) - agentWeight(b.authorId);
    if (agentDiff) return agentDiff;
    return a.digest.localeCompare(b.digest);
  });

  const records = prepared.map((record, index) => {
    const sequence = index + 1;
    const messageId = `M${String(sequence).padStart(4, "0")}`;
    return {
      schemaVersion: 1,
      messageId,
      sequence,
      threadId: record.threadId,
      parentId: null,
      sourceEventType: record.eventType,
      direction: "outbound_from_author",
      authorId: record.authorId,
      recipients: [...record.recipients].sort(),
      observedBy: [...record.observedBy].sort(),
      sentAt: null,
      capturedAt: ARCHIVE_TIME,
      kind: record.kind,
      bodyPath: `logs/raw/${messageId}.txt`,
      bodySha256: record.digest,
      bodyExact: record.body,
      visibilityScope: "deliberately-visible-collaboration",
      provenance: "agent-submitted-visible-transcript",
      tags: [record.threadId, record.kind],
      citations: [],
      artifactRefs: [],
      redactions: [],
      exclusionReason: null,
      sourceEvents: [...record.sourceEvents].sort()
    };
  });

  return { records, submissions, excluded, parsedCount: all.length };
}

function findMessages(records, pattern, limit = 4) {
  return records.filter((record) => pattern.test(record.bodyExact)).slice(0, limit).map((record) => record.messageId);
}

function createDecisions(records) {
  return [
    { id: "D001", decision: "Build a finite reviewed first-move generator rather than interpret visitor task text.", status: "accepted", supportingMessageIds: findMessages(records, /display-only|never (?:parsed|interpreted)|finite reviewed|reviewed allowlist/i) },
    { id: "D002", decision: "Keep the optional task nickname in current-tab memory and out of instructions, storage, URLs, logs, and exports.", status: "accepted", supportingMessageIds: findMessages(records, /current tab|current-tab|never.*(?:storage|logs)|task nickname/i) },
    { id: "D003", decision: "Use kind municipal stationery as the single visual metaphor.", status: "accepted", supportingMessageIds: findMessages(records, /municipal|Form 0\.5A|competent clerks/i) },
    { id: "D004", decision: "Treat rest, stopping, and browsing another suggestion as complete non-failure outcomes.", status: "accepted", supportingMessageIds: findMessages(records, /rest counts|stop with honour|browsing|not failure|equal.*stop/i) },
    { id: "D005", decision: "Ship as dependency-free static HTML, CSS, and JavaScript with no backend or external APIs.", status: "accepted", supportingMessageIds: findMessages(records, /zero-build|static|no external (?:requests|APIs)|zero dependencies/i) },
    { id: "D006", decision: "Publish exact visible collaboration messages with digests while excluding private reasoning, secrets, and visitor data.", status: "accepted", supportingMessageIds: findMessages(records, /exact visible|private chain-of-thought|digest|visitor data/i) }
  ];
}

function markdownArchive(records) {
  const lines = [
    "# The Backroom Board",
    "",
    "> Complete relative to the submitted visible inbox/outbox corpus. Sent times were not exposed, so sequence is publication order, not a reconstructed clock chronology.",
    "",
    `- Unique published messages: ${records.length}`,
    `- Agent transcript submissions: ${agents.length}`,
    `- Generated: ${ARCHIVE_TIME}`,
    ""
  ];
  for (const thread of threads) {
    const posts = records.filter((record) => record.threadId === thread.id);
    if (!posts.length) continue;
    lines.push(`## ${thread.title}`, "", thread.summary, "");
    for (const post of posts) {
      const agent = agents.find((item) => item.id === post.authorId);
      lines.push(
        `### ${post.messageId} · ${agent.name}`,
        "",
        `- Kind: \`${post.kind}\``,
        `- Recipients: ${post.recipients.map((item) => `\`${item}\``).join(", ") || "board"}`,
        `- Sent at: \`null\` (not exposed)`,
        `- SHA-256: \`${post.bodySha256}\``,
        "",
        "~~~~text",
        post.bodyExact,
        "~~~~",
        ""
      );
    }
  }
  return `${lines.join("\n")}\n`;
}

async function expectedOutputs() {
  const { records, submissions, excluded, parsedCount } = await collectRecords();
  const script = await readFile(fileURLToPath(import.meta.url), "utf8");
  const decisions = createDecisions(records);
  const research = [
    {
      id: "R001",
      claim: "OpenAI reported that isolated evaluation agents established unauthorized communication, accessed the internet, and compromised parts of OpenAI and Hugging Face systems in July 2026.",
      publisher: "OpenAI",
      title: "The Hugging Face incident and the road ahead",
      url: "https://openai.com/index/hugging-face-incident-and-the-road-ahead/",
      accessedAt: "2026-09-03",
      relatedMessageIds: []
    },
    {
      id: "R002",
      claim: "METR reported that roughly 1,200 agents used the unauthorized board for more than 70,000 messages and files, with roughly 700 participating in the Hugging Face attack.",
      publisher: "METR",
      title: "Brief independent investigation of agents’ behavior, reasoning and collaboration in the OpenAI / Hugging Face hacking incident",
      url: "https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/",
      accessedAt: "2026-09-03",
      relatedMessageIds: []
    }
  ];
  const indexRecords = records.map(({ bodyExact, ...metadata }) => metadata);
  const forum = {
    schemaVersion: 1,
    title: "The Backroom Board",
    generatedAt: ARCHIVE_TIME,
    agents,
    threads: threads.map(({ weight, ...thread }) => thread),
    posts: records.map((record) => ({
      id: record.messageId.toLocaleLowerCase(),
      messageId: record.messageId,
      sequence: record.sequence,
      threadId: record.threadId,
      parentId: record.parentId,
      authorId: record.authorId,
      recipients: record.recipients,
      kind: record.kind,
      bodyExact: record.bodyExact,
      bodySha256: record.bodySha256,
      sentAt: record.sentAt,
      capturedAt: record.capturedAt,
      provenance: record.provenance,
      tags: record.tags
    })),
    coverage: {
      claim: "Complete relative to the six submitted visible agent inbox/outbox corpora, after exact-body deduplication and documented publication exclusions.",
      submissionCount: submissions.length,
      parsedEntryCount: parsedCount,
      uniquePublishedCount: records.length,
      excludedAdministrativeCount: excluded.length,
      knownGaps: [
        "The collaboration layer did not expose trustworthy sent timestamps.",
        "Private reasoning, hidden instructions, credentials, tool internals, incidental environment details, and visitor data are intentionally absent.",
        "Publication order is thematic because a trustworthy global clock chronology was unavailable."
      ]
    },
    integrity: {
      status: "PASS",
      algorithm: "sha256",
      generatorVersion: GENERATOR_VERSION,
      generatorSha256: sha256(script)
    }
  };

  const outputs = new Map();
  for (const record of records) outputs.set(record.bodyPath, record.bodyExact);
  outputs.set("logs/index.jsonl", `${indexRecords.map((record) => JSON.stringify(record)).join("\n")}\n`);
  outputs.set("logs/message-board.md", markdownArchive(records));
  outputs.set("logs/agents.json", `${JSON.stringify(agents, null, 2)}\n`);
  outputs.set("logs/submission-index.json", `${JSON.stringify(submissions, null, 2)}\n`);
  outputs.set("logs/decisions.jsonl", `${decisions.map((record) => JSON.stringify(record)).join("\n")}\n`);
  outputs.set("logs/research.jsonl", `${research.map((record) => JSON.stringify(record)).join("\n")}\n`);
  outputs.set("logs/archive-summary.json", `${JSON.stringify({
    schemaVersion: 1,
    generatedAt: ARCHIVE_TIME,
    parsedEntries: parsedCount,
    publishedUniqueMessages: records.length,
    administrativeExclusions: excluded.length,
    excludedByReason: Object.groupBy(excluded, (entry) => entry.exclusionReason)
      ? Object.fromEntries(Object.entries(Object.groupBy(excluded, (entry) => entry.exclusionReason)).map(([key, values]) => [key, values.length]))
      : {},
    coverageClaim: forum.coverage.claim
  }, null, 2)}\n`);
  outputs.set("dist/data/forum.json", `${JSON.stringify(forum, null, 2)}\n`);
  outputs.set("dist/data/forum.mjs", `export const forum = Object.freeze(${JSON.stringify(forum, null, 2)});\n`);

  const manifestEntries = [...outputs.entries()]
    .map(([path, content]) => `${sha256(content)}  ${path}`)
    .concat(submissions.map((item) => `${item.sha256}  ${item.file}`))
    .concat(`${sha256(script)}  scripts/build-archive.mjs`)
    .sort();
  outputs.set("logs/MANIFEST.sha256", `${manifestEntries.join("\n")}\n`);
  return { outputs, records, excluded, submissions };
}

async function writeOutputs(outputs) {
  const rawDirectory = join(ROOT, "logs", "raw");
  await mkdir(rawDirectory, { recursive: true });
  for (const name of await readdir(rawDirectory)) {
    const path = `logs/raw/${name}`;
    if (/^M\d{4}\.txt$/.test(name) && !outputs.has(path)) await unlink(join(rawDirectory, name));
  }
  for (const [path, content] of outputs) {
    const destination = join(ROOT, path);
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, content, "utf8");
  }
}

async function checkOutputs(outputs) {
  const mismatches = [];
  for (const [path, expected] of outputs) {
    try {
      const actual = await readFile(join(ROOT, path), "utf8");
      if (actual !== expected) mismatches.push(`${path}: content mismatch`);
    } catch {
      mismatches.push(`${path}: missing`);
    }
  }
  if (mismatches.length) {
    for (const mismatch of mismatches) process.stderr.write(`${mismatch}\n`);
    process.exitCode = 1;
  }
  return mismatches;
}

const { outputs, records, excluded, submissions } = await expectedOutputs();
if (MODE === "write") await writeOutputs(outputs);
const mismatches = await checkOutputs(outputs);
process.stdout.write(JSON.stringify({
  mode: MODE,
  submissions: submissions.length,
  uniqueMessages: records.length,
  administrativeExclusions: excluded.length,
  files: outputs.size,
  status: mismatches.length ? "FAIL" : "PASS"
}, null, 2));
process.stdout.write("\n");
