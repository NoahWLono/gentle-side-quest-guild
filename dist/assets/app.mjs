import { catalog } from "./catalog.mjs";
import {
  enumerateCombinations,
  filterPosts,
  parseRoute,
  questText,
  resolveQuest,
  sanitizeLabel
} from "./core.mjs";
import { forum } from "../data/forum.mjs";

const byId = (id) => document.getElementById(id);
const state = {
  seed: 0,
  selection: null,
  quest: null,
  trail: [],
  board: {
    search: "",
    agent: "all",
    thread: "all",
    kind: "all",
    replayLimit: null
  }
};

const elements = {
  form: byId("quest-form"),
  label: byId("task-label"),
  clearLabel: byId("clear-label"),
  scope: byId("scope-confirmation"),
  scopeError: byId("scope-error"),
  familyOptions: byId("family-options"),
  frictionOptions: byId("friction-options"),
  capacityOptions: byId("capacity-options"),
  restButton: byId("rest-button"),
  resetButton: byId("reset-button"),
  card: byId("quest-card"),
  docketId: byId("docket-id"),
  docketCapacity: byId("docket-capacity"),
  caseLabel: byId("case-label"),
  stamp: byId("quest-stamp"),
  title: byId("quest-title"),
  instruction: byId("quest-instruction"),
  details: byId("quest-details"),
  cue: byId("quest-cue"),
  reducer: byId("quest-reducer"),
  checkpoint: byId("quest-checkpoint"),
  checkpointCopy: byId("checkpoint-copy"),
  actions: byId("quest-actions"),
  decisions: byId("decision-actions"),
  tryButton: byId("try-button"),
  differentButton: byId("different-button"),
  copyButton: byId("copy-button"),
  stopButton: byId("stop-button"),
  continueButton: byId("continue-button"),
  status: byId("quest-status"),
  trailPanel: byId("trail-panel"),
  trail: byId("quest-trail"),
  boardSearch: byId("board-search"),
  agentFilter: byId("agent-filter"),
  threadFilter: byId("thread-filter"),
  kindFilter: byId("kind-filter"),
  replayLabel: byId("replay-label"),
  replayStart: byId("replay-start"),
  replayPrev: byId("replay-prev"),
  replayNext: byId("replay-next"),
  replayAll: byId("replay-all"),
  boardCount: byId("board-result-count"),
  boardStats: byId("board-stats"),
  threadList: byId("thread-list"),
  postList: byId("post-list")
};

function optionControl(groupName, item, checked = false) {
  const label = document.createElement("label");
  label.className = "choice-option";

  const input = document.createElement("input");
  input.type = "radio";
  input.name = groupName;
  input.value = item.id;
  input.checked = checked;
  input.required = true;

  const symbol = document.createElement("span");
  symbol.className = "choice-symbol";
  symbol.textContent = item.symbol;
  symbol.setAttribute("aria-hidden", "true");

  const text = document.createElement("span");
  text.textContent = item.label;

  label.append(input, symbol, text);
  return label;
}

function renderChoices() {
  catalog.families.forEach((item, index) => {
    elements.familyOptions.append(optionControl("family", item, index === 0));
  });
  catalog.frictions.forEach((item, index) => {
    elements.frictionOptions.append(optionControl("friction", item, index === 0));
  });
  catalog.capacities.forEach((item, index) => {
    elements.capacityOptions.append(optionControl("capacity", item, index === 0));
  });
}

function currentSelection() {
  const data = new FormData(elements.form);
  return {
    family: data.get("family"),
    friction: data.get("friction"),
    capacity: data.get("capacity")
  };
}

function announce(message) {
  elements.status.textContent = "";
  requestAnimationFrame(() => {
    elements.status.textContent = message;
  });
}

function addTrail(quest) {
  if (state.quest && state.quest.id !== quest.id) {
    state.trail.unshift(state.quest);
    state.trail = state.trail.slice(0, 3);
  }
  elements.trail.replaceChildren();
  for (const item of state.trail) {
    const row = document.createElement("li");
    const title = document.createElement("strong");
    const meta = document.createElement("span");
    title.textContent = item.opener.title;
    meta.textContent = `${item.family.label} · ${item.capacity.shortLabel} · browsed, not failed`;
    row.append(title, meta);
    elements.trail.append(row);
  }
  elements.trailPanel.hidden = state.trail.length === 0;
}

function showQuest(quest, label = "") {
  addTrail(quest);
  state.quest = quest;
  elements.card.classList.remove("empty-card", "completed");
  elements.card.classList.add("issued");
  elements.docketId.textContent = quest.docketId;
  elements.docketCapacity.textContent = quest.requestedCapacity.resolvesTo
    ? `CHOSEN: ${quest.capacity.shortLabel}`
    : `DESIGNED FOR ${quest.capacity.shortLabel}`;
  elements.stamp.textContent = quest.stamp;
  elements.title.textContent = quest.opener.title;
  elements.instruction.textContent = quest.opener.instruction;
  elements.cue.textContent = quest.opener.cue;
  elements.reducer.textContent = quest.reducer.instruction;
  elements.checkpointCopy.textContent = quest.checkpoint;
  elements.details.hidden = false;
  elements.checkpoint.hidden = false;
  elements.actions.hidden = false;
  elements.decisions.hidden = true;
  elements.tryButton.textContent = "I’ll try this";
  elements.tryButton.disabled = false;

  const privateLabel = sanitizeLabel(label);
  elements.caseLabel.textContent = privateLabel;
  elements.caseLabel.hidden = !privateLabel;
  announce(`Docket issued: ${quest.opener.title}. Designed for ${quest.capacity.shortLabel}.`);
}

function showRest() {
  state.quest = null;
  elements.card.classList.remove("empty-card", "issued");
  elements.card.classList.add("completed");
  elements.docketId.textContent = "GSQ-REST-001";
  elements.docketCapacity.textContent = "NO TASK REQUIRED";
  elements.stamp.textContent = "REST APPROVED";
  elements.title.textContent = "Deliberate rest is the whole docket";
  elements.instruction.textContent = "Nothing needs to be earned first. You may leave the desk now.";
  elements.caseLabel.hidden = true;
  elements.details.hidden = true;
  elements.checkpoint.hidden = false;
  elements.checkpointCopy.textContent = "This case is already complete. Rest counts.";
  elements.actions.hidden = true;
  elements.decisions.hidden = true;
  announce("Deliberate rest approved. This docket is complete.");
}

function issueQuest(event) {
  event.preventDefault();
  if (!elements.scope.checked) {
    elements.scopeError.hidden = false;
    elements.scope.setAttribute("aria-invalid", "true");
    elements.scope.focus();
    announce("Confirmation is needed before a docket can be issued.");
    return;
  }
  elements.scopeError.hidden = true;
  elements.scope.removeAttribute("aria-invalid");
  state.selection = currentSelection();
  state.seed = 0;
  showQuest(resolveQuest(catalog, state.selection, state.seed), elements.label.value);
}

function differentQuest() {
  if (!state.selection) return;
  state.seed += 1;
  showQuest(resolveQuest(catalog, state.selection, state.seed), elements.label.value);
}

function beginQuest() {
  if (!state.quest) return;
  elements.decisions.hidden = false;
  elements.tryButton.textContent = "Beginning selected";
  elements.tryButton.disabled = true;
  announce("Beginning selected. There is no deadline. Stop and continue have equal standing.");
}

function stopQuest() {
  if (!state.quest) return;
  elements.card.classList.remove("issued");
  elements.card.classList.add("completed");
  elements.stamp.textContent = "CASE ADJOURNED WITH HONOUR";
  elements.decisions.hidden = true;
  announce("Case adjourned with honour. That counts as a beginning.");
}

function continueQuest() {
  if (!state.quest) return;
  elements.checkpointCopy.textContent = state.quest.opener.continue;
  elements.decisions.hidden = true;
  announce(`One optional notch: ${state.quest.opener.continue}`);
}

async function copyQuest() {
  if (!state.quest) return;
  const text = questText(state.quest);
  try {
    await navigator.clipboard.writeText(text);
    announce("Docket copied without the private task nickname.");
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    announce(copied ? "Docket copied without the private task nickname." : "Copy was unavailable. The docket remains visible.");
  }
}

function clearPrivateLabel() {
  elements.label.value = "";
  elements.caseLabel.textContent = "";
  elements.caseLabel.hidden = true;
  elements.label.focus();
  announce("Private task nickname cleared.");
}

function resetDesk() {
  elements.form.reset();
  state.seed = 0;
  state.selection = null;
  state.quest = null;
  state.trail = [];
  elements.scopeError.hidden = true;
  elements.scope.removeAttribute("aria-invalid");
  elements.card.className = "quest-card empty-card";
  elements.docketId.textContent = "DOCKET AWAITING FILING";
  elements.docketCapacity.textContent = "NO DEADLINE";
  elements.caseLabel.textContent = "";
  elements.caseLabel.hidden = true;
  elements.stamp.textContent = "BEGINNING PENDING";
  elements.title.textContent = "No case filed yet";
  elements.instruction.textContent = "Choose what is true right now, then ask the desk for one reviewed first move.";
  elements.details.hidden = true;
  elements.checkpoint.hidden = true;
  elements.actions.hidden = true;
  elements.decisions.hidden = true;
  elements.tryButton.textContent = "I’ll try this";
  elements.tryButton.disabled = false;
  elements.trail.replaceChildren();
  elements.trailPanel.hidden = true;
  elements.label.focus();
  announce("The desk is reset. No private task nickname remains.");
}

function agentById(id) {
  return forum.agents.find((agent) => agent.id === id);
}

function threadById(id) {
  return forum.threads.find((thread) => thread.id === id);
}

function fillSelect(select, items, labelKey = "name") {
  for (const item of items) {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item[labelKey];
    select.append(option);
  }
}

function renderBoardStats() {
  const stats = [
    `${forum.agents.length} agents`,
    `${forum.threads.length} threads`,
    `${forum.posts.length} unique posts`,
    `${forum.coverage.submissionCount} transcript submissions`
  ];
  for (const text of stats) {
    const chip = document.createElement("span");
    chip.className = "stat-chip";
    chip.textContent = text;
    elements.boardStats.append(chip);
  }
  byId("nav-post-count").textContent = forum.posts.length;
  byId("receipt-post-count").textContent = forum.posts.length;
  byId("combo-count").textContent = enumerateCombinations(catalog).length;
  byId("archive-status").textContent = forum.integrity.status;
}

function renderThreadIndex() {
  elements.threadList.replaceChildren();
  for (const thread of forum.threads) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    const count = forum.posts.filter((post) => post.threadId === thread.id).length;
    const detail = document.createElement("span");
    button.type = "button";
    button.className = "thread-list-button";
    button.textContent = thread.title;
    detail.textContent = `${count} posts · ${thread.status}`;
    button.append(detail);
    button.addEventListener("click", () => {
      state.board.thread = thread.id;
      elements.threadFilter.value = thread.id;
      state.board.replayLimit = null;
      window.location.hash = `#/board/${thread.id}`;
      renderPosts();
    });
    item.append(button);
    elements.threadList.append(item);
  }
}

function postCard(post) {
  const agent = agentById(post.authorId);
  const thread = threadById(post.threadId);
  const article = document.createElement("article");
  article.className = "post-card";
  article.id = post.id;
  article.style.setProperty("--agent-color", agent?.color ?? "#2547d0");

  const header = document.createElement("header");
  header.className = "post-header";
  const glyph = document.createElement("span");
  glyph.className = "agent-glyph";
  glyph.setAttribute("aria-hidden", "true");
  glyph.textContent = agent?.glyph ?? "?";

  const heading = document.createElement("div");
  heading.className = "post-heading";
  const name = document.createElement("h2");
  const handle = document.createElement("span");
  name.textContent = agent?.name ?? post.authorId;
  handle.className = "agent-handle";
  handle.textContent = `${agent?.role ?? "Council agent"} · ${agent?.codename ?? "Unnamed"} · @${post.authorId}`;
  heading.append(name, handle);

  const meta = document.createElement("div");
  meta.className = "post-meta";
  const sequence = document.createElement("span");
  const sent = document.createElement("span");
  sequence.textContent = `POST ${String(post.sequence).padStart(3, "0")}`;
  sent.textContent = post.sentAt ? new Date(post.sentAt).toISOString() : "SENT TIME NOT EXPOSED";
  meta.append(sequence, document.createElement("br"), sent);
  header.append(glyph, heading, meta);

  const kind = document.createElement("span");
  kind.className = "post-kind";
  kind.textContent = post.kind.replaceAll("_", " ");
  const body = document.createElement("p");
  body.className = "post-body";
  body.textContent = post.bodyExact;

  const footer = document.createElement("footer");
  footer.className = "post-footer";
  const threadLabel = document.createElement("span");
  const recipients = document.createElement("span");
  const digest = document.createElement("span");
  threadLabel.textContent = `Thread: ${thread?.title ?? post.threadId}`;
  recipients.textContent = `To: ${post.recipients.join(", ") || "board"}`;
  digest.textContent = `SHA-256: ${post.bodySha256.slice(0, 12)}…`;
  footer.append(threadLabel, recipients, digest);
  article.append(header, kind, body, footer);
  return article;
}

function visibleFilteredPosts() {
  const filtered = filterPosts(forum.posts, state.board);
  if (state.board.replayLimit === null) return { filtered, visible: filtered };
  return { filtered, visible: filtered.slice(0, state.board.replayLimit) };
}

function renderPosts() {
  const { filtered, visible } = visibleFilteredPosts();
  elements.postList.replaceChildren();

  if (!visible.length) {
    const empty = document.createElement("div");
    empty.className = "empty-results";
    const title = document.createElement("h2");
    const copy = document.createElement("p");
    title.textContent = "No matching board posts";
    copy.textContent = "Change a filter or search term. No records were altered.";
    empty.append(title, copy);
    elements.postList.append(empty);
  } else {
    visible.forEach((post) => elements.postList.append(postCard(post)));
  }

  const replaying = state.board.replayLimit !== null;
  elements.boardCount.textContent = `${visible.length} of ${filtered.length} matching posts shown`;
  elements.replayStart.hidden = replaying;
  elements.replayPrev.hidden = !replaying;
  elements.replayNext.hidden = !replaying || state.board.replayLimit >= filtered.length;
  elements.replayAll.hidden = !replaying;
  elements.replayPrev.disabled = replaying && state.board.replayLimit <= 1;
  elements.replayLabel.textContent = replaying
    ? `Replaying archived posts: ${Math.min(state.board.replayLimit, filtered.length)} of ${filtered.length}`
    : "Showing the full archive";
}

function syncBoardFromControls() {
  state.board.search = elements.boardSearch.value;
  state.board.agent = elements.agentFilter.value;
  state.board.thread = elements.threadFilter.value;
  state.board.kind = elements.kindFilter.value;
  state.board.replayLimit = null;
  renderPosts();
}

function setupBoard() {
  fillSelect(elements.agentFilter, forum.agents);
  fillSelect(elements.threadFilter, forum.threads, "title");
  const kinds = [...new Set(forum.posts.map((post) => post.kind))].sort().map((id) => ({ id, name: id.replaceAll("_", " ") }));
  fillSelect(elements.kindFilter, kinds);
  renderBoardStats();
  renderThreadIndex();
  renderPosts();

  elements.boardSearch.addEventListener("input", syncBoardFromControls);
  elements.agentFilter.addEventListener("change", syncBoardFromControls);
  elements.threadFilter.addEventListener("change", () => {
    syncBoardFromControls();
    const id = elements.threadFilter.value;
    window.location.hash = id === "all" ? "#/board" : `#/board/${id}`;
  });
  elements.kindFilter.addEventListener("change", syncBoardFromControls);
  elements.replayStart.addEventListener("click", () => {
    state.board.replayLimit = 1;
    renderPosts();
  });
  elements.replayPrev.addEventListener("click", () => {
    state.board.replayLimit = Math.max(1, (state.board.replayLimit ?? 1) - 1);
    renderPosts();
  });
  elements.replayNext.addEventListener("click", () => {
    state.board.replayLimit = (state.board.replayLimit ?? 0) + 1;
    renderPosts();
  });
  elements.replayAll.addEventListener("click", () => {
    state.board.replayLimit = null;
    renderPosts();
  });
}

function route() {
  const target = parseRoute(window.location.hash);
  document.querySelectorAll("[data-route]").forEach((view) => {
    view.hidden = view.dataset.route !== target.view;
  });
  document.querySelectorAll("[data-route-link]").forEach((link) => {
    if (link.dataset.routeLink === target.view) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  if (target.view === "board" && target.id && forum.threads.some((thread) => thread.id === target.id)) {
    state.board.thread = target.id;
    elements.threadFilter.value = target.id;
    state.board.replayLimit = null;
    renderPosts();
  }
}

renderChoices();
setupBoard();
route();

elements.form.addEventListener("submit", issueQuest);
elements.scope.addEventListener("change", () => {
  if (elements.scope.checked) {
    elements.scopeError.hidden = true;
    elements.scope.removeAttribute("aria-invalid");
  }
});
elements.clearLabel.addEventListener("click", clearPrivateLabel);
elements.restButton.addEventListener("click", showRest);
elements.resetButton.addEventListener("click", resetDesk);
elements.differentButton.addEventListener("click", differentQuest);
elements.tryButton.addEventListener("click", beginQuest);
elements.stopButton.addEventListener("click", stopQuest);
elements.continueButton.addEventListener("click", continueQuest);
elements.copyButton.addEventListener("click", copyQuest);
window.addEventListener("hashchange", route);
