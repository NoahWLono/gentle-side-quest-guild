"use strict";
const main = document.getElementById("main");
const scopes = {
  anthropic: ["Anthropic", "Corporate activity, employees and policy advocacy"],
  ea: ["EA institutions", "Foundation grants and institutional funding"],
  nvidia: ["Nvidia", "Political contributions and semiconductor policy"],
};
let data;
let edition;

function node(tag, content, className) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (content != null) el.textContent = content;
  return el;
}
const p = (s, cls) => node("p", s, cls);
function join(parent, ...children) {
  parent.append(...children.filter((c) => c != null));
  return parent;
}
function link(text, href, className) {
  const el = node("a", text, className);
  el.href = href;
  return el;
}
function citation(url, label = "Source document →") {
  try {
    const u = new URL(url);
    if (u.protocol === "https:" && !u.username && !u.password)
      return link(label, u.href, "citation");
  } catch {}
  return node("span", "Source URL unavailable", "muted");
}
function route(path, params = {}) {
  const q = new URLSearchParams(params).toString();
  return "#" + path + (q ? "?" + q : "");
}
function breadcrumb(href, text) {
  return link("← " + text, href, "back");
}
function heading(title, subtitle) {
  main.append(node("h1", title));
  if (subtitle) main.append(p(subtitle, "intro"));
}
function section(title, action) {
  const s = node("section");
  const h = join(node("div", null, "sectionhead"), node("h2", title), action);
  return join(s, h);
}
function field(label, control) {
  return join(node("label", label, "field"), control);
}
function searchable(label, hint, initial = "") {
  const input = node("input");
  input.type = "search";
  input.placeholder = hint;
  input.value = initial;
  return [input, field(label, input)];
}
function select(label, values, initial = "") {
  const el = node("select");
  for (const [value, text] of values) {
    const opt = node("option", text);
    opt.value = value;
    el.append(opt);
  }
  el.value = initial;
  return [el, field(label, el)];
}
function table(headings, rows, caption) {
  const t = node("table");
  t.append(node("caption", caption, "sr"));
  const head = node("thead"),
    tr = node("tr");
  for (const heading of headings) {
    const th = node("th", heading);
    th.scope = "col";
    tr.append(th);
  }
  t.append(join(head, tr));
  const body = node("tbody");
  for (const row of rows) {
    const r = node("tr");
    for (const item of row)
      r.append(
        join(
          node("td"),
          item instanceof Node
            ? item
            : document.createTextNode(String(item ?? "Unknown")),
        ),
      );
    body.append(r);
  }
  return join(node("div", null, "tablewrap"), join(t, body));
}
function panel(items, renderer, cols, noun, limit = 20) {
  const box = node("div"),
    result = node("div"),
    info = node("p", null, "resultcount");
  info.setAttribute("aria-live", "polite");
  let page = 0;
  function render() {
    result.replaceChildren();
    if (!items.length) {
      info.textContent = "No matching " + noun + " in this edition.";
      return;
    }
    const offset = limit * page;
    info.textContent =
      offset +
      1 +
      "–" +
      Math.min(offset + limit, items.length) +
      " of " +
      items.length.toLocaleString() +
      " " +
      noun;
    result.append(
      table(cols, items.slice(offset, offset + limit).map(renderer), noun),
    );
    if (items.length > limit) {
      const pager = node("div", null, "pager");
      for (const [label, dir, disabled] of [
        ["Previous", -1, page === 0],
        ["Next", 1, offset + limit >= items.length],
      ]) {
        const b = node("button", label);
        b.disabled = disabled;
        b.addEventListener("click", () => {
          page += dir;
          render();
          info.scrollIntoView({ block: "nearest" });
        });
        pager.append(b);
      }
      result.append(pager);
    }
  }
  render();
  return join(box, info, result);
}
function human(value) {
  return String(value ?? "Unknown").replaceAll("_", " ");
}
function format(value) {
  return typeof value === "object" && value != null
    ? JSON.stringify(value)
    : String(value ?? "Unknown");
}
function when(r) {
  const a = r.payload ?? {};
  return (
    a.transaction_date ||
    a.start_date ||
    a.date ||
    a.latest_action_date ||
    a.disclosure_date ||
    ""
  );
}
function money(a) {
  const f = (n) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: a.currency || "USD",
      maximumFractionDigits: 2,
    }).format(n / 100);
  if (Number.isSafeInteger(a.amount_cents)) return f(a.amount_cents);
  if (
    Number.isSafeInteger(a.amount_min_cents) &&
    Number.isSafeInteger(a.amount_max_cents)
  )
    return f(a.amount_min_cents) + " – " + f(a.amount_max_cents);
  if (Number.isSafeInteger(a.amount_min_cents))
    return "At least " + f(a.amount_min_cents);
  if (Number.isSafeInteger(a.amount_max_cents))
    return "Up to " + f(a.amount_max_cents);
  return "Undisclosed";
}
const recLink = (r) => route("record", { source: r.source, id: r.id });
const memberLink = (m) => route("member", { id: m.bioguide });
function overview() {
  const hero = node("div", null, "hero");
  const title = node("h1");
  title.append(
    document.createTextNode("Follow the money."),
    node("br"),
    node("em", "Verify the receipts."),
  );
  const lead = join(
    node("div", null, "lead"),
    p("Financial transparency observatory", "eyebrow"),
    title,
    p(
      "Documented ties between Anthropic, EA institutions, Nvidia and U.S. congressional AI policy.",
      "dek",
    ),
    link("Explore the evidence  →", "#evidence", "action"),
  );
  const study = join(
    node("aside", null, "study"),
    p("Upstream research baseline", "eyebrow"),
    node("h2", "Congressional posting activity"),
  );
  const chart = node("div", null, "barchart");
  for (const w of data.windows) {
    const progress = node("progress");
    progress.max = w.members;
    progress.value = w.posted;
    progress.setAttribute(
      "aria-label",
      w.window + " 2026, " + w.posted + " of " + w.members + " members",
    );
    chart.append(
      join(
        node("div", null, "barlabel"),
        node("span", w.window + " · 2026"),
        node("strong", w.posted + " / " + w.members),
      ),
      progress,
    );
  }
  study.append(
    chart,
    p(
      "Members with at least one post about Huang, Nvidia or AI chips for China, including reposts. Window lengths and coverage differ.",
    ),
    citation(data.upstream + "/expected/analysis_report.md", "Study tables →"),
  );
  main.append(join(hero, lead, study));
  const e = section("Research ecosystems");
  const grid = node("div", null, "scopegrid");
  for (const [id, [name, desc]] of Object.entries(scopes)) {
    const a = link("", route("evidence", { scope: id }), "scopecard " + id);
    const meta = data.ledger.filter(
      (r) =>
        r.kind === "financial" && (r.payload.ecosystems || []).includes(id),
    ).length;
    const filings = data.ledger.filter(
      (r) =>
        r.kind === "disclosure" &&
        r.payload.category === "lobbying_filing" &&
        (r.payload.ecosystems || []).includes(id),
    ).length;
    const counts =
      [
        meta ? meta.toLocaleString() + " financial records" : null,
        filings ? filings + " lobbying filings" : null,
      ]
        .filter(Boolean)
        .join(" · ") || "Financial coverage pending";
    a.append(
      node("span", name, "scopename"),
      p(desc),
      node("small", counts),
      node("span", "→", "corner"),
    );
    grid.append(a);
  }
  main.append(join(e, grid));
  const members = section(
    "Congressional profiles",
    link("Browse all members →", "#members"),
  );
  const form = node("form", null, "quicksearch");
  const [search, label] = searchable(
    "Find a member",
    "Search by name, state or Bioguide ID",
  );
  const button = node("button", "Search");
  button.type = "submit";
  form.append(label, button);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    location.hash = route("members", { q: search.value });
  });
  main.append(join(members, form));
}
function memberIndex(params) {
  heading(
    "Congressional profiles",
    "Search serving and historical members by name, state or Bioguide identifier. Each profile lists its roster source.",
  );
  const [q, qel] = searchable(
    "Member",
    "Name, state or Bioguide ID",
    params.get("q") || "",
  );
  const [chamber, cel] = select("Chamber", [
    ["", "All chambers"],
    ["House", "House"],
    ["Senate", "Senate"],
  ]);
  const fields = join(node("div", null, "fields"), qel, cel);
  const results = node("div");
  function update() {
    const query = q.value.toLowerCase().trim();
    const rows = data.members.filter(
      (m) =>
        (!chamber.value || chamber.value === m.chamber) &&
        [m.name, m.state, m.bioguide].join(" ").toLowerCase().includes(query),
    );
    results.replaceChildren(
      panel(
        rows,
        (m) => [
          link(m.name, memberLink(m)),
          m.chamber,
          m.state,
          m.party,
          m.bioguide,
        ],
        ["Member", "Chamber", "State", "Party", "Bioguide"],
        "members",
      ),
    );
  }
  q.addEventListener("input", update);
  chamber.addEventListener("change", update);
  update();
  main.append(fields, results);
}
function memberProfile(params) {
  const member = data.members.find((m) => m.bioguide === params.get("id"));
  main.append(breadcrumb("#members", "Congressional profiles"));
  if (!member) {
    heading("Member unavailable");
    return;
  }
  heading(
    member.name,
    [member.chamber, member.state, member.party, member.bioguide]
      .filter(Boolean)
      .join(" · "),
  );
  main.append(
    p(
      [human(member.status), member.as_of].filter(Boolean).join(" · "),
      "muted",
    ),
    citation(member.source_url, "Roster evidence →"),
  );
  if (member.fec_ids?.length)
    main.append(
      p("FEC candidate identifiers · " + member.fec_ids.join(", ")),
      citation(member.identity_url, "Historical crosswalk →"),
    );
  if (member.committees?.length)
    main.append(
      p("Committee memberships · " + member.committees.map(format).join(", ")),
    );
  if (member.terms?.length) {
    const details = join(node("details"), node("summary", "Service history"));
    details.append(
      table(
        ["From", "To", "Chamber", "State", "Party"],
        member.terms.map((t) => [t.start, t.end, t.chamber, t.state, t.party]),
        "Reported service terms",
      ),
    );
    main.append(details);
  }
  const id = member.bioguide;
  const records = data.ledger.filter((r) =>
    (r.payload.member_ids || []).includes(id),
  );
  main.append(
    join(
      section("Financial record timeline"),
      financeList(records.filter((r) => r.kind === "financial")),
    ),
  );
  main.append(
    join(section("Disclosed securities transactions"), securityList(records)),
  );
  const receiptSection = section(
    "Recipient-side campaign crosschecks",
    link("All campaign crosschecks", "#receipts"),
  );
  const paired = receiptRows().filter(({ check }) => check.bioguide === id);
  if (paired.length) receiptSection.append(receiptExplanation());
  main.append(join(receiptSection, receiptTable(paired)));
  const bills = allBills().filter((b) =>
    [
      ...(b.sponsors || []),
      ...(b.cosponsors || []),
      ...(b.member_ids || []),
    ].includes(id),
  );
  main.append(join(section("Legislative activity"), billList(bills)));
  const votes = allVotes().filter(
    (v) =>
      (v.member_ids || []).includes(id) ||
      (v.votes || []).some((vote) => vote.bioguide === id),
  );
  main.append(join(section("Roll-call votes"), voteList(votes, id)));
  const posts = allPosts().filter((s) => (s.member_ids || []).includes(id));
  main.append(join(section("Statements and reposts"), statementList(posts)));
  const positions = posts.filter((s) => {
    const pos = s.position || s.issue_position;
    return pos && !["unclassified", "unclear", "unknown"].includes(pos);
  });
  main.append(
    join(
      section("Policy positions over time"),
      panel(
        positions,
        (s) => [
          s.date,
          s.issue || s.topics?.join(", ") || "Unspecified",
          s.position || s.issue_position,
          citation(s.source_url),
        ],
        ["Date", "Issue or provision", "Recorded position", "Evidence"],
        "dated classifications",
      ),
    ),
  );
}
const receiptStatuses = {
  same_day_pair: "Unique same-date pair in audit",
  different_day_pair: "Unique compatible pair, filed dates differ",
  ambiguous: "Ambiguous correspondence",
  receipt_only: "No compatible disbursement in audit",
  not_compared: "Outside the frozen comparison",
};
function receiptRows() {
  const rows = new Map(
    data.ledger
      .filter((r) => r.payload.category === "campaign_receipt_crosscheck")
      .map((r) => [JSON.stringify([r.source, r.id]), r]),
  );
  return (data.recipient_crosschecks || [])
    .map((check) => ({
      check,
      record: rows.get(JSON.stringify([check.source, check.id])),
    }))
    .filter((pair) => pair.record)
    .sort((a, b) => when(b.record).localeCompare(when(a.record)));
}
function receiptTable(rows) {
  return panel(
    rows,
    ({ check, record }) => {
      const payload = record.payload;
      const dates = join(
        node("div", null, "refs"),
        node("span", payload.transaction_date),
        citation(
          record.source_url,
          "Schedule A · filing " +
            record.filing_id +
            ", line " +
            payload.filing_line,
        ),
        link("Ledger record", recLink(record)),
      );
      const committee = join(
        node("div", null, "refs"),
        node("strong", payload.recipient_committee_id),
        node(
          "span",
          "Cycle " +
            (check.cycle ?? "unknown") +
            " · " +
            (check.candidate_ids.join(", ") || "candidate unknown"),
        ),
      );
      if (check.committee_linkage.source_url)
        committee.append(
          citation(check.committee_linkage.source_url, "FEC committee linkage"),
        );
      const identity = node("div", null, "refs");
      const member = data.members.find((m) => m.bioguide === check.bioguide);
      if (member)
        identity.append(
          link(member.name, memberLink(member)),
          node("span", member.bioguide),
        );
      identity.append(
        node("span", check.identity_status, check.bioguide ? "" : "attention"),
      );
      if (check.identity_source_url)
        identity.append(
          citation(check.identity_source_url, "Identity crosswalk"),
        );
      const status = node("div", null, "refs");
      status.append(
        node(
          "strong",
          receiptStatuses[check.comparison_status] || "Unresolved comparison",
          ["same_day_pair", "different_day_pair"].includes(
            check.comparison_status,
          )
            ? ""
            : "attention",
        ),
      );
      for (const line of check.disbursements) {
        const diff = line.receipt_minus_disbursement_days;
        status.append(
          citation(
            line.source_url,
            "Schedule B · filing " +
              line.filing_id +
              ", line " +
              line.filing_line,
          ),
          node(
            "span",
            line.transaction_date +
              " · receipt minus disbursement " +
              (diff > 0 ? "+" : "") +
              diff +
              " days",
          ),
        );
      }
      return [
        dates,
        committee,
        identity,
        money({ amount_cents: payload.reported_receipt_cents }),
        status,
      ];
    },
    [
      "Campaign receipt",
      "Reporting committee",
      "Member lookup",
      "Amount as received",
      "PAC-side comparison",
    ],
    "recipient-side crosschecks",
  );
}
function receiptExplanation() {
  return p(
    "The reporting committee’s Schedule A and AnthroPAC’s Schedule B give separate views of a payment. The December 11, 2026 audit compared signed amounts and committee IDs. A compatible pair can have different filed dates. These checks do not change contribution totals.",
    "note",
  );
}
function receipts() {
  heading(
    "Recipient-side campaign crosschecks",
    "Follow the campaign’s receipt back to its filing, the election-cycle committee linkage and the PAC’s disbursement.",
  );
  main.append(evidenceTabs("receipts"), receiptExplanation());
  const [q, fieldQ] = searchable(
    "Search filings",
    "Candidate ID, committee, Bioguide or filing",
  );
  const [status, fieldStatus] = select("Comparison", [
    ["", "All comparison outcomes"],
    ...Object.entries(receiptStatuses),
  ]);
  const [identity, fieldIdentity] = select("Identity lookup", [
    ["", "All identities"],
    ["resolved", "Unique Bioguide"],
    ["unresolved", "Missing or ambiguous"],
  ]);
  const all = receiptRows(),
    result = node("div");
  function update() {
    const query = q.value.trim().toLowerCase();
    result.replaceChildren(
      receiptTable(
        all.filter(
          ({ check, record }) =>
            (!status.value || check.comparison_status === status.value) &&
            (!identity.value ||
              (identity.value === "resolved") === Boolean(check.bioguide)) &&
            [
              check.bioguide,
              ...check.candidate_ids,
              record.payload.recipient_committee_id,
              record.filing_id,
              ...check.disbursements.map((s) => s.filing_id),
            ]
              .join(" ")
              .toLowerCase()
              .includes(query),
        ),
      ),
    );
  }
  for (const input of [q, status, identity])
    input.addEventListener("input", update);
  update();
  main.append(
    join(node("div", null, "fields"), fieldQ, fieldStatus, fieldIdentity),
    result,
  );
}
function categoryLabel(value) {
  if (value === "sampled_personal_receipts_gross")
    return "Observed gross receipts in audit sample";
  return human(value);
}
function financeList(rows) {
  return panel(
    [...rows].sort((a, b) => when(b).localeCompare(when(a))),
    (r) => [
      when(r) ||
        (r.payload.fiscal_period_end
          ? "Day undisclosed · fiscal period ending " +
            r.payload.fiscal_period_end
          : "Unknown"),
      link(categoryLabel(r.payload.category), recLink(r)),
      r.payload.payer,
      r.payload.recipient,
      money(r.payload),
      human(r.verification),
    ],
    ["Date", "Record", "Payer", "Recipient", "Reported amount", "Verification"],
    "financial records",
  );
}
function securityList(records) {
  const rows = records
    .filter((r) => r.kind === "disclosure" && r.payload.asset)
    .sort((a, b) => when(b).localeCompare(when(a)));
  return panel(
    rows,
    (r) => [
      r.payload.transaction_date,
      r.payload.disclosure_date,
      link(r.payload.asset, recLink(r)),
      r.payload.owner_code || "See source",
      r.payload.transaction_type,
      money(r.payload),
      citation(r.source_url),
    ],
    [
      "Transaction date",
      "Disclosure date",
      "Asset",
      "Owner code as filed",
      "Transaction type",
      "Reported range",
      "Filing",
    ],
    "securities transactions",
  );
}
function securities(params) {
  const scope = params.get("scope") || "";
  heading(
    "Congressional securities disclosures",
    "Periodic transaction reports give the asset, ownership code and reported amount range for each line.",
  );
  main.append(evidenceTabs("securities", scope));
  const [q, fieldQ] = searchable(
    "Search disclosures",
    "Asset, ownership code, transaction type or Bioguide ID",
  );
  const results = node("div");
  function update() {
    const query = q.value.trim().toLowerCase();
    results.replaceChildren(
      securityList(
        data.ledger.filter(
          (r) =>
            (!scope || r.payload.ecosystems?.includes(scope)) &&
            JSON.stringify(r.payload).toLowerCase().includes(query),
        ),
      ),
    );
  }
  q.addEventListener("input", update);
  update();
  main.append(join(node("div", null, "fields"), fieldQ), results);
}
function evidenceTabs(active, scope) {
  const nav = node("nav", null, "tabs");
  nav.setAttribute("aria-label", "Evidence collections");
  for (const [id, label] of [
    ["evidence", "Financial ledger"],
    ["receipts", "PAC crosschecks"],
    ["lobbying", "Lobbying"],
    ["securities", "Securities"],
    ["institutions", "Institutions & issuers"],
    ["graph", "Relationships"],
    ["bills", "Legislation"],
    ["votes", "Roll calls"],
    ["statements", "Statements"],
  ]) {
    const a = link(
      label,
      route(
        id,
        scope &&
          [
            "evidence",
            "graph",
            "lobbying",
            "securities",
            "institutions",
          ].includes(id)
          ? { scope }
          : {},
      ),
    );
    if (id === active) a.setAttribute("aria-current", "page");
    nav.append(a);
  }
  return nav;
}
function evidence(params, isGraph = false) {
  const scope = params.get("scope") || "",
    selected = Object.hasOwn(scopes, scope) ? scope : "";
  heading(
    selected ? scopes[selected][0] : "Evidence explorer",
    selected
      ? scopes[selected][1]
      : "Inspect financial disclosures, documented relationships and the congressional record.",
  );
  main.append(evidenceTabs(isGraph ? "graph" : "evidence", selected));
  const [s, sel] = select(
    "Ecosystem",
    [
      ["", "All ecosystems"],
      ...Object.entries(scopes).map(([id, v]) => [id, v[0]]),
    ],
    selected,
  );
  s.addEventListener("change", () => {
    location.hash = route(
      isGraph ? "graph" : "evidence",
      s.value ? { scope: s.value } : {},
    );
  });
  const rows = data.ledger.filter(
    (r) => !selected || (r.payload.ecosystems || []).includes(selected),
  );
  if (isGraph) {
    graph(rows, sel, params, selected);
    return;
  }
  const finances = rows.filter((r) => r.kind === "financial");
  const categories = [
    ...new Set(finances.map((r) => r.payload.category).filter(Boolean)),
  ].sort();
  const [cat, cel] = select("Transaction category", [
    ["", "All categories"],
    ...categories.map((c) => [c, categoryLabel(c)]),
  ]);
  const [q, qel] = searchable("Search", "Payer, recipient or filing");
  const [year, yel] = select("Year", [
    ["", "All years"],
    ...[...new Set(finances.map((r) => when(r).slice(0, 4)).filter(Boolean))]
      .sort()
      .reverse()
      .map((y) => [y, y]),
  ]);
  const results = node("div");
  function update() {
    const query = q.value.toLowerCase().trim();
    results.replaceChildren(
      financeList(
        finances.filter(
          (r) =>
            (!cat.value || cat.value === r.payload.category) &&
            (!year.value || when(r).startsWith(year.value)) &&
            [r.payload.payer, r.payload.recipient, r.filing_id]
              .join(" ")
              .toLowerCase()
              .includes(query),
        ),
      ),
    );
  }
  for (const el of [q, year, cat]) el.addEventListener("input", update);
  update();
  main.append(
    join(node("div", null, "fields"), sel, cel, yel, qel),
    results,
    p(
      "Amounts follow each disclosure. Refunds, intermediary transfers and reported ranges require separate reconciliation.",
      "note",
    ),
  );
}
function institutions(params) {
  const scope = params.get("scope") || "";
  heading(
    "Institutions & issuer filings",
    "Search historical names, documented institutional relationships and SEC disclosures. Each record links to the source checked.",
  );
  main.append(evidenceTabs("institutions", scope));
  const all = data.ledger.filter(
    (r) => r.source.startsWith("registry-") || r.source.startsWith("sec-"),
  );
  const [eco, fieldEco] = select(
    "Ecosystem",
    [
      ["", "All ecosystems"],
      ...Object.entries(scopes).map(([id, v]) => [id, v[0]]),
    ],
    scope,
  );
  const [q, fieldQ] = searchable(
    "Search",
    "Legal name, alias, issuer, filing or topic",
  );
  const results = node("div");
  function update() {
    const query = q.value.toLowerCase().trim(),
      rows = all
        .filter(
          (r) =>
            (!eco.value || r.payload.ecosystems?.includes(eco.value)) &&
            JSON.stringify(r).toLowerCase().includes(query),
        )
        .sort((a, b) => when(b).localeCompare(when(a)));
    results.replaceChildren(
      panel(
        rows,
        (r) => [
          link(categoryLabel(r.payload.category), recLink(r)),
          r.payload.issuer ||
            r.payload.public_name ||
            r.payload.payer ||
            r.payload.legal_name ||
            r.payload.entity_id ||
            r.id,
          r.payload.form || r.kind,
          r.payload.disclosure_date ||
            r.payload.announcement_date ||
            r.payload.start_date ||
            "Undisclosed",
          human(r.verification),
          citation(r.source_url),
        ],
        [
          "Fact or filing",
          "Entity",
          "Record type",
          "Disclosed or effective date",
          "Verification",
          "Source",
        ],
        "institutional and issuer records",
      ),
    );
  }
  q.addEventListener("input", update);
  eco.addEventListener("change", update);
  update();
  main.append(join(node("div", null, "fields"), fieldEco, fieldQ), results);
}
function lobbying(params) {
  const scope = params.get("scope") || "";
  heading(
    "Lobbying disclosures",
    "Registrant income and client expenses appear as filed. Each row identifies its report, including registrations and amendments.",
  );
  main.append(evidenceTabs("lobbying", scope));
  const [s, sel] = select(
    "Ecosystem",
    [
      ["", "All ecosystems"],
      ...Object.entries(scopes).map(([id, v]) => [id, v[0]]),
    ],
    scope,
  );
  const all = data.ledger.filter(
    (r) => r.kind === "disclosure" && r.payload.category === "lobbying_filing",
  );
  const [q, fieldQ] = searchable(
    "Search",
    "Client, registrant, issue or filing type",
  );
  const [year, fieldYear] = select("Reporting year", [
    ["", "All years"],
    ...[...new Set(all.map((r) => String(r.payload.year)))]
      .sort()
      .reverse()
      .map((y) => [y, y]),
  ]);
  const results = node("div");
  function update() {
    const query = q.value.trim().toLowerCase();
    const rows = all
      .filter(
        (r) =>
          (!s.value || r.payload.ecosystems.includes(s.value)) &&
          (!year.value || String(r.payload.year) === year.value) &&
          JSON.stringify(r.payload).toLowerCase().includes(query),
      )
      .sort((a, b) => when(b).localeCompare(when(a)));
    results.replaceChildren(
      panel(
        rows,
        (r) => {
          const a = r.payload;
          return [
            a.disclosure_date,
            link(a.filing_type, recLink(r)),
            a.client,
            a.registrant,
            money({ amount_cents: a.income_cents }),
            money({ amount_cents: a.expenses_cents }),
            citation(a.source_document),
          ];
        },
        [
          "Disclosed",
          "Filing type",
          "Client",
          "Registrant",
          "Income as filed",
          "Expenses as filed",
          "Filing",
        ],
        "lobbying filings",
      ),
    );
  }
  for (const control of [q, s, year]) control.addEventListener("input", update);
  update();
  main.append(
    join(node("div", null, "fields"), sel, fieldYear, fieldQ),
    results,
    p(
      "A single period can have multiple filings. Amounts remain at the filing level.",
      "note",
    ),
  );
}
function graph(records, sel, params, scope) {
  const statuses =
    params.get("verification") === "verified"
      ? ["verified"]
      : ["verified", "reported"];
  const graphRecords = records.map((r) => {
    const a = r.payload;
    if (r.kind !== "disclosure" || a.category !== "lobbying_filing") return r;
    return {
      ...r,
      kind: "relationship",
      payload: {
        ...a,
        category: "listed registrant",
        payer: a.client,
        recipient: a.registrant,
        payer_id: a.client_id ? "lda-client:" + a.client_id : null,
        recipient_id: a.registrant_id
          ? "lda-registrant:" + a.registrant_id
          : null,
      },
    };
  });
  const edges = graphRecords.filter(
    (r) =>
      ["financial", "relationship"].includes(r.kind) &&
      statuses.includes(r.verification) &&
      r.payload.payer &&
      r.payload.recipient,
  );
  const identity = (r, side) =>
    r.payload[side + "_id"] ||
    (r.payload[side + "_committee_id"]
      ? "fec:" + r.payload[side + "_committee_id"]
      : JSON.stringify([r.source, r.id, side]));
  const nodes = new Map();
  for (const r of edges)
    for (const side of ["payer", "recipient"])
      nodes.set(identity(r, side), r.payload[side]);
  const sorted = [...nodes.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const focus = nodes.has(params.get("node"))
    ? params.get("node")
    : edges[0]
      ? identity(edges[0], "payer")
      : undefined;
  const [selectNode, fieldNode] = select(
    "Organization or party",
    sorted,
    focus,
  );
  const [verify, fieldVerify] = select(
    "Verification",
    [
      ["reported", "Reported and verified"],
      ["verified", "Verified only"],
    ],
    statuses.length === 1 ? "verified" : "reported",
  );
  const nodeRoute = (n) =>
    route("graph", {
      ...(scope ? { scope } : {}),
      verification: verify.value,
      ...(n ? { node: n } : {}),
    });
  selectNode.addEventListener("change", () => {
    location.hash = nodeRoute(selectNode.value);
  });
  verify.addEventListener("change", () => {
    location.hash = nodeRoute(focus);
  });
  main.append(
    join(node("div", null, "fields"), sel, fieldVerify, fieldNode),
    p(
      "Each arrow represents one disclosed relationship. Only mapped identifiers connect separate records. Open the filing for the purpose and any restrictions.",
      "note",
    ),
  );
  if (!focus) {
    main.append(p("No documented edges in this selection.", "empty"));
    return;
  }
  const incident = edges
    .filter(
      (r) =>
        identity(r, "payer") === focus || identity(r, "recipient") === focus,
    )
    .sort((a, b) => when(b).localeCompare(when(a)));
  const diagram = node("div", null, "network");
  const focusNode = node("strong", nodes.get(focus), "focusnode");
  diagram.append(focusNode);
  const branches = node("div", null, "branches");
  for (const r of incident.slice(0, 6)) {
    const receiving = identity(r, "recipient") === focus;
    const other = receiving ? "payer" : "recipient";
    branches.append(
      join(
        node("div", null, "branch"),
        link(receiving ? "← from" : "→ to", recLink(r), "direction"),
        link(r.payload[other], nodeRoute(identity(r, other)), "graphnode"),
      ),
    );
  }
  main.append(join(diagram, branches));
  main.append(
    panel(
      incident,
      (r) => [
        link(r.payload.payer, nodeRoute(identity(r, "payer")), "graphnode"),
        link("→ " + human(r.payload.category) + " →", recLink(r), "graphedge"),
        link(
          r.payload.recipient,
          nodeRoute(identity(r, "recipient")),
          "graphnode",
        ),
        [when(r) || r.payload.fiscal_period_end, r.payload.end_date]
          .filter(Boolean)
          .join(" – ") || "Unknown",
        r.verification,
      ],
      ["From", "Documented edge", "To", "Date or period end", "Verification"],
      "documented edges",
    ),
  );
}
function recDetail(params) {
  main.append(breadcrumb("#evidence", "Evidence explorer"));
  const r = data.ledger.find(
    (r) => r.source === params.get("source") && r.id === params.get("id"),
  );
  if (!r) {
    heading("Record unavailable");
    return;
  }
  heading(
    categoryLabel(r.payload.category || r.kind),
    [r.source, r.id].join(" · "),
  );
  main.append(citation(r.source_url, "Source receipt →"));
  if (r.payload.category === "sampled_personal_receipts_gross") {
    main.append(
      p(
        "This subtotal covers personal receipts in the audit sample. Refund and amendment reconciliation is incomplete.",
        "note",
      ),
    );
  }
  if (r.payload.source_document)
    main.append(
      p(""),
      citation(r.payload.source_document, "Open original filing →"),
    );
  for (const [title, values] of [
    ["Provenance", r],
    ["Filed details", r.payload],
  ]) {
    const dl = node("dl", null, "details");
    for (const [k, v] of Object.entries(values)) {
      if (k === "payload") continue;
      dl.append(
        node("dt", human(k)),
        node("dd", v == null ? "Undisclosed" : format(v)),
      );
    }
    main.append(join(section(title), dl));
  }
}
function merged(kind, key) {
  const keyField = {
    legislation: "bill_id",
    vote: "vote_id",
    statement: "statement_id",
  }[kind];
  const rows = new Map(data[key].map((r) => [r[keyField], r]));
  for (const record of data.ledger.filter((r) => r.kind === kind)) {
    const r = {
      ...record.payload,
      id: record.id,
      source_url: record.source_url,
      verification: record.verification,
      retrieved_at: record.retrieved_at,
      record_source: record.source,
    };
    const id = r[keyField] || JSON.stringify([record.source, record.id]);
    if (!rows.has(id) || r.retrieved_at >= rows.get(id).retrieved_at)
      rows.set(id, r);
  }
  return [...rows.values()];
}
function allBills() {
  return merged("legislation", "bills");
}
function allVotes() {
  return merged("vote", "votes");
}
function allPosts() {
  return [...merged("statement", "statements"), ...data.upstream_posts].sort(
    (a, b) =>
      (b.date || b.posted_at || "").localeCompare(a.date || a.posted_at || ""),
  );
}
function billList(rows) {
  return panel(
    rows,
    (b) => [
      link(b.bill_id || b.id, route("bill", { id: b.bill_id || b.id })),
      b.title,
      [b.latest_action_date, format(b.latest_action ?? "")]
        .filter(Boolean)
        .join(" · "),
      citation(b.source_url),
    ],
    ["Bill", "Title", "Latest collected action", "Source"],
    "bills",
  );
}
function billDetail(params) {
  const b = allBills().find((b) => (b.bill_id || b.id) === params.get("id"));
  main.append(breadcrumb("#bills", "Legislative activity"));
  if (!b) {
    heading("Bill unavailable");
    return;
  }
  heading(b.title, b.bill_id || b.id);
  main.append(citation(b.source_url, "Official bill-status file →"));
  if (b.bill_url)
    main.append(p(""), citation(b.bill_url, "Congress.gov bill page →"));
  const facts = node("dl", null, "details");
  for (const [label, value] of [
    ["Introduced", b.introduced],
    [
      "Latest collected action",
      [b.latest_action_date, b.latest_action].filter(Boolean).join(" · "),
    ],
    ["Discovery topics", (b.topics || []).join(", ")],
  ]) {
    facts.append(node("dt", label), node("dd", value || "Unknown"));
  }
  for (const [key, label] of [
    ["sponsors", "Sponsors"],
    ["cosponsors", "Cosponsors"],
  ]) {
    const dd = node("dd");
    for (const id of b[key] || []) {
      const m = data.members.find((m) => m.bioguide === id);
      if (dd.childNodes.length) dd.append(", ");
      dd.append(m ? link(m.name, memberLink(m)) : document.createTextNode(id));
    }
    if (!dd.childNodes.length) dd.textContent = "No entries in this edition";
    facts.append(node("dt", label), dd);
  }
  main.append(facts);
  main.append(
    join(
      section("Legislative history"),
      panel(
        [...(b.actions || [])].reverse(),
        (a) => [a.actionDate, a.text],
        ["Date", "Action"],
        "bill actions",
      ),
    ),
  );
  main.append(
    join(
      section("Bill versions"),
      panel(
        b.versions || [],
        (v) => [
          v.date?.slice(0, 10),
          v.type,
          join(
            node("div", null, "refs"),
            ...(v.urls || []).map((url) => citation(url)),
          ),
        ],
        ["Date", "Version", "Text"],
        "bill versions",
      ),
    ),
  );
  main.append(
    join(
      section("Amendments"),
      panel(
        b.amendments || [],
        (a) => [
          a.number || a.amendmentNumber || "See source",
          a.purpose || a.description || format(a),
        ],
        ["Number", "Amendment"],
        "amendments",
      ),
    ),
  );
  main.append(
    join(
      section("Roll calls"),
      voteList(
        allVotes().filter((v) =>
          v.bill_events?.some((e) => e.bill_id === b.bill_id),
        ),
      ),
    ),
  );
  if (b.cosponsorship_history?.length) {
    const history = join(
      node("details"),
      node("summary", "Cosponsorship dates and withdrawals"),
    );
    history.append(
      table(
        ["Member", "Joined", "Withdrawal as filed"],
        b.cosponsorship_history.map((entry) => {
          const m = data.members.find((m) => m.bioguide === entry.bioguideId);
          return [
            m ? link(m.name, memberLink(m)) : entry.bioguideId,
            entry.sponsorshipDate,
            entry.sponsorshipWithdrawnDate || "None listed",
          ];
        }),
        "Cosponsorship history",
      ),
    );
    main.append(history);
  }
}
function voteList(rows, id) {
  return panel(
    rows,
    (v) => {
      const event = v.bill_events?.[0] || {};
      const vote = id
        ? v.votes?.find((ballot) => ballot.bioguide === id)?.vote ||
          v.positions?.[id]
        : null;
      return [
        v.date || v.vote_date || event.date,
        event.bill_id
          ? link(event.bill_id, route("bill", { id: event.bill_id }))
          : "Unknown",
        v.question || v.title || v.vote_id || v.id,
        vote || v.result || v.position || event.action || "See source",
        citation(v.source_url),
      ];
    },
    [
      "Date",
      "Bill",
      "Question or roll call",
      id ? "Member vote" : "Recorded result",
      "Source",
    ],
    "vote records",
  );
}
function statementList(rows) {
  return panel(
    rows,
    (s) => [
      s.date || s.posted_at || s.published_at || "Unknown",
      s.name ||
        (s.member_ids || [])
          .map((id) => data.members.find((m) => m.bioguide === id)?.name || id)
          .join(", "),
      s.title ||
        [s.statement_type, s.text].filter(Boolean).join(" · ") ||
        s.type ||
        "See source",
      s.status || s.verification || "See source",
      join(
        node("div", null, "refs"),
        citation(s.item_url || s.source_url),
        s.corpus_url ? citation(s.corpus_url, "Coding table →") : null,
        s.post_url ? citation(s.post_url, "Published post →") : null,
        s.record_source
          ? link(
              "Ledger record",
              recLink({ source: s.record_source, id: s.id }),
            )
          : null,
      ),
    ],
    ["Date", "Member", "Statement or record type", "Evidence basis", "Sources"],
    "statement records",
  );
}
function policy(kind) {
  const spec = {
    bills: ["Legislative activity", allBills, billList],
    votes: ["Congressional roll calls", allVotes, voteList],
    statements: ["Public statements", allPosts, statementList],
  }[kind];
  heading(spec[0]);
  main.append(evidenceTabs(kind));
  if (kind === "statements")
    main.append(
      p(
        "Upstream topic matches include reposts. For a repost, the source link can open another author’s words. Download the catalog to inspect the window and timing basis.",
        "note",
      ),
    );
  const [q, fieldQ] = searchable(
    "Search " + kind,
    "Name, title, topic or identifier",
  );
  const all = spec[1](),
    results = node("div");
  function update() {
    const value = q.value.toLowerCase().trim();
    results.replaceChildren(
      spec[2](
        all.filter((r) => JSON.stringify(r).toLowerCase().includes(value)),
      ),
    );
  }
  q.addEventListener("input", update);
  update();
  main.append(join(node("div", null, "fields"), fieldQ), results);
}
function research() {
  heading(
    "Research & downloads",
    "Read the methods, inspect the frozen study and download the evidence behind this edition.",
  );
  const list = node("div", null, "doclist");
  for (const r of data.reports) list.append(link(r.title + "  →", r.url));
  list.append(
    citation(
      data.upstream + "/expected/analysis_report.md",
      "Upstream statistical report →",
    ),
    citation(data.upstream + "/README.md", "Immutable upstream baseline →"),
  );
  main.append(join(section("Research library"), list));
  main.append(
    link("Browse institutional and SEC evidence", "#institutions", "download"),
  );
  const downloads = section("Public datasets");
  downloads.append(
    link("Download dashboard catalog (JSON) ↓", edition.catalogUrl, "download"),
    p(
      "The catalog includes the roster, cited records, source checks and upstream statement index.",
      "muted",
    ),
  );
  if (data.downloads.length)
    downloads.append(
      table(
        ["Release file", "SHA-256"],
        data.downloads.map((d) => [
          link(d.name, d.url),
          node("code", d.sha256),
        ]),
        "Dataset downloads",
      ),
    );
  else
    downloads.append(p("This build has no attached ledger release.", "empty"));
  if (edition.archiveUrl)
    downloads.append(
      link("Complete archive for this edition", edition.archiveUrl, "download"),
    );
  main.append(downloads);
}
function health() {
  heading(
    "Source health",
    "Collection attempts, retrieval times and the scope of known gaps.",
  );
  const rows = [...data.health, ...data.coverage].sort((a, b) =>
    (b.checked_at || b.as_of || "").localeCompare(
      a.checked_at || a.as_of || "",
    ),
  );
  main.append(
    panel(
      rows,
      (r) => [
        r.source ||
          r.name ||
          r.dataset ||
          (r.source_url
            ? citation(r.source_url, "Source receipt →")
            : "Unknown"),
        r.checked_at || r.as_of || r.retrieved_at || "Unknown",
        r.status || r.verification || "See notes",
        r.detail || r.note || r.reason || r.scope || "See source directory",
      ],
      ["Source", "Checked at", "Status", "Coverage notes"],
      "collection checks",
    ),
  );
  main.append(
    join(
      section("Upstream baseline"),
      p("Frozen at " + data.baseline, "hash"),
      citation(data.upstream + "/DATA.md", "Upstream source inventory →"),
    ),
  );
}
function render() {
  if (!data) return;
  const [path = "overview", query = ""] = (
    location.hash.slice(1) || "overview"
  ).split("?");
  if (path === "main") {
    main.focus();
    return;
  }
  const params = new URLSearchParams(query);
  main.replaceChildren();
  const handlers = {
    overview,
    members: () => memberIndex(params),
    member: () => memberProfile(params),
    evidence: () => evidence(params),
    record: () => recDetail(params),
    graph: () => evidence(params, true),
    lobbying: () => lobbying(params),
    receipts,
    securities: () => securities(params),
    institutions: () => institutions(params),
    bills: () => policy("bills"),
    bill: () => billDetail(params),
    votes: () => policy("votes"),
    statements: () => policy("statements"),
    research,
    health,
  };
  if (Object.hasOwn(handlers, path)) handlers[path]();
  else {
    heading("Page unavailable");
    main.append(link("Return to overview", "#overview"));
  }
  for (const a of document.querySelectorAll(
    "header nav a,header .healthlink",
  )) {
    const tab =
      path === "member"
        ? "members"
        : [
              "graph",
              "bills",
              "bill",
              "votes",
              "statements",
              "record",
              "lobbying",
              "receipts",
              "securities",
              "institutions",
            ].includes(path)
          ? "evidence"
          : path;
    if (a.hash === "#" + tab) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  document.title =
    (path === "overview"
      ? "Financial transparency observatory"
      : main.querySelector("h1")?.textContent || "Evidence") + " · RatCheck";
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
document.querySelector(".skip").addEventListener("click", (e) => {
  e.preventDefault();
  main.focus();
});
window.addEventListener("hashchange", render);
RatCheckEdition.load(document.documentElement.dataset.edition === "mirror")
  .then((loaded) => {
    edition = loaded;
    data = edition.data;
    if (edition.mode !== "local") {
      const status = document.getElementById("edition-status");
      const dates = [...data.health, ...data.coverage]
        .map((r) => r.checked_at || r.as_of || "")
        .filter((d) => /^\d{4}-\d{2}-\d{2}/.test(d))
        .sort();
      const checked = dates.at(-1);
      status.textContent =
        (edition.mode === "live"
          ? "GitHub Pages edition"
          : "Live edition unavailable. Showing the bundled edition") +
        (checked ? " · Latest source check " + checked.slice(0, 10) : "");
      status.hidden = false;
    }
    render();
  })
  .catch(() => {
    main.replaceChildren(
      node("h1", "Evidence index unavailable"),
      p("Reload the page or inspect the published dataset."),
      link("Open catalog", "catalog.json"),
    );
  });
