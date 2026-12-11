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
        meta ? meta.toLocaleString() + (meta === 1 ? " financial record" : " financial records") : null,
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
function employerDiscoveries(rows) {
  const discoveries = rows.filter(
    (r) =>
      r.kind === "disclosure" && r.payload.category === "schedule_a_receipt_discovery",
  );
  if (!discoveries.length) return null;
  const box = node("details");
  box.append(
    node(
      "summary",
      "Schedule A employer-receipt discoveries (" + discoveries.length +
        (discoveries.length === 1 ? " filing subtotal)" : " filing subtotals)"),
    ),
    p(
      "Each subtotal covers observed individual receipts for one committee, filing and receipt date. " +
        "The employer field matched an accepted spelling after normalization. " +
        "Amendments, memo lines, conduits and refunds still need reconciliation. Campaign totals exclude these discoveries. " +
        "Linking a committee receipt to a member requires separate candidate evidence.",
      "note",
    ),
    panel(
      discoveries.sort((a, b) =>
        (b.payload.receipt_date || "").localeCompare(a.payload.receipt_date || ""),
      ),
      (r) => {
        const d = r.payload;
        const employer = (d.ecosystems || [])
          .map((id) => scopes[id]?.[0] || id)
          .join(", ");
        return [
          d.receipt_date,
          d.recipient_committee_id,
          join(node("div"), node("strong", employer), p(d.attribution_basis)),
          money({ amount_cents: d.reported_positive_cents }),
          money({ amount_cents: d.reported_negative_cents }),
          human(r.verification),
          join(
            node("div"),
            citation(d.filing_url, "FEC filing " + r.filing_id),
            join(node("div"), link("Observed lines and provenance", recLink(r))),
          ),
        ];
      },
      [
        "Receipt date",
        "Recipient committee ID",
        "Employer field match",
        "Observed positive subtotal",
        "Observed negative subtotal",
        "Verification",
        "Filing evidence",
      ],
      "employer-receipt discoveries",
    ),
  );
  return box;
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
function recipientPeriodDisclosures(records) {
  const rows = records.filter((r) => r.payload.category === "form_990_schedule_i_recipient_report");
  if (!rows.length) return null;
  return join(
    node("details"),
    node("summary", "Form 990 grants by fiscal year and recipient (" + rows.length + ")"),
    p("Each row gives the amount the filer reported for a recipient over its fiscal year. Payment dates, the number of transfers and the original source of the funds are unknown. Transaction totals exclude these annual amounts.", "note"),
    panel(rows, (r) => {
      const d = r.payload;
      return [
        d.fiscal_period_start + " to " + d.fiscal_period_end,
        d.payer,
        d.recipient,
        money({amount_cents: d.cash_grant_cents}),
        money({amount_cents: d.noncash_assistance_cents}),
        d.purpose,
        join(node("div", null, "refs"), citation(r.source_url, "Filed schedule →"), link("Row and checksums", recLink(r))),
      ];
    }, ["Fiscal period", "Filer", "Recipient as filed", "Cash", "Noncash assistance", "Filed purpose", "Sources"], "Schedule I recipient disclosures"),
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
      isGraph
        ? Object.fromEntries(
            Object.entries({
              scope: s.value,
              year: params.get("year"),
              verification: params.get("verification"),
            }).filter(([, v]) => v),
          )
        : s.value
          ? { scope: s.value }
          : {},
    );
  });
  const rows = data.ledger.filter(
    (r) => !selected || (r.payload.ecosystems || []).includes(selected),
  );
  if (isGraph) {
    graph(rows, sel, params, selected);
    return;
  }
  const discoverySection = employerDiscoveries(rows);
  if (discoverySection) main.append(discoverySection);
  const recipientReports = recipientPeriodDisclosures(rows);
  if (recipientReports) main.append(recipientReports);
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
    (r) => r.source.startsWith("registry-") || r.source.startsWith("sec-") ||
      r.payload.category === "form_990_schedule_i_recipient_report",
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
    results.replaceChildren();
    const recipientReports = recipientPeriodDisclosures(rows);
    if (recipientReports) results.append(recipientReports);
    results.append(
      panel(
        rows.filter((r) => r.payload.category !== "form_990_schedule_i_recipient_report"),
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
function lobbyingForms(selected, scope) {
  const nav = node("nav", null, "tabs");
  nav.setAttribute("aria-label", "Lobbying form series");
  for (const [type, title] of [
    ["quarterly", "Registrations and quarterly reports"],
    ["ld203", "LD-203 contribution disclosures"],
  ]) {
    const a = link(
      title,
      route("lobbying", {
        ...(scope ? { scope } : {}),
        ...(type === "ld203" ? { forms: type } : {}),
      }),
    );
    if (type === selected) a.setAttribute("aria-current", "page");
    nav.append(a);
  }
  return nav;
}

function ld203Context(payload) {
  const box = node("div", null, "refs");
  const scope = (payload.research_context || [])
    .map((id) => scopes[id]?.[0] || id)
    .join(", ");
  box.append(node("span", scope || "Scope unresolved"));
  for (const context of payload.ld2_context || []) {
    box.append(
      citation(
        context.source_url,
        [context.year, human(context.period), context.client].join(" · "),
      ),
    );
  }
  if (typeof payload.lobbyist_named_on_quarterly_report === "boolean") {
    box.append(
      node(
        "span",
        payload.lobbyist_named_on_quarterly_report
          ? "Lobbyist listed on the quarterly report"
          : "Lobbyist absent from the quarterly report’s roster",
      ),
    );
  }
  if (payload.registration_receipt?.source_url) {
    box.append(
      citation(
        payload.registration_receipt.source_url,
        payload.lobbyist_named_on_registration
          ? "Lobbyist listed on registration"
          : "Registration filing",
      ),
    );
  }
  for (const item of payload.institutional_context || []) {
    box.append(
      citation(
        item.source_url,
        item.filer +
          " and " +
          item.entity +
          " · " +
          item.relationship_as_filed +
          " · " +
          item.start +
          " – " +
          item.end,
      ),
    );
  }
  return box;
}

function ld203(scope, params) {
  main.append(evidenceTabs("lobbying", scope), lobbyingForms("ld203", scope));
  const rows = data.ledger.filter(
    (r) =>
      r.kind === "disclosure" &&
      r.source === "lda-ld203" &&
      ["ld203_item", "ld203_filing"].includes(r.payload.category),
  );
  const parents = new Map(
    rows
      .filter((r) => r.payload.category === "ld203_filing")
      .map((r) => [r.filing_id, r]),
  );
  const children = rows.filter((r) => r.payload.category === "ld203_item");
  const [context, fieldContext] = select(
    "Research context",
    [
      ["", "All contexts"],
      ...Object.entries(scopes).map(([id, v]) => [id, v[0]]),
    ],
    scope,
  );
  const [role, fieldRole] = select(
    "Filer type",
    [
      ["", "All filers"],
      ["organization", "Organization"],
      ["lobbyist", "Individual lobbyist"],
    ],
    params.get("filer") || "",
  );
  const [q, fieldQ] = searchable(
    "Search filings and items",
    "Registrant, contributor, payee, honoree or filing ID",
    params.get("q") || "",
  );
  const reportsBox = node("div"),
    itemsBox = node("div");
  function itemsTable(items) {
    return panel(
      items,
      (r) => {
        const p = r.payload;
        const self = p.contributor_as_filed === "SELF";
        const role = self
          ? p.filer_type === "lobbyist"
            ? "Lobbyist personal · SELF"
            : "Registrant organization · SELF"
          : "Named contributor as filed";
        const payer = join(
          node("div", null, "refs"),
          node("strong", p.payer || "Payer undisclosed"),
          node("span", role),
          node("span", "Registrant · " + p.registrant),
        );
        if (!self && p.contributor_as_filed)
          payer.append(
            node("span", "Contributor entry · " + p.contributor_as_filed),
          );
        const payee = join(
          node("div", null, "refs"),
          node("strong", p.recipient || "Payee undisclosed"),
        );
        if (p.honoree_as_filed)
          payee.append(node("span", "Honoree · " + p.honoree_as_filed));
        const item = join(
          node("div", null, "refs"),
          link(
            (p.purpose || p.contribution_type || "Unspecified type") +
              " · item " +
              p.source_ordinal,
            recLink(r),
          ),
          node(
            "span",
            "Transaction · " + (p.transaction_date || "Date undisclosed"),
          ),
          node(
            "span",
            "Disclosed · " + (p.disclosure_date || "Date undisclosed"),
          ),
        );
        const evidence = join(
          node("div", null, "refs"),
          citation(p.source_document, "Printed LD-203"),
          citation(r.source_url, "Source receipt"),
          node("span", "Verification · " + human(r.verification)),
          node(
            "span",
            p.printed_item_corroborated === true
              ? "Printed name, payee, date and amount agree"
              : p.printed_item_corroborated === false
                ? "Printed fields disputed"
                : "Print comparison incomplete",
          ),
        );
        return [item, payer, payee, money(p), ld203Context(p), evidence];
      },
      [
        "As-filed item and dates",
        "Contributor",
        "Payee and honoree",
        "Reported amount",
        "Dated context",
        "Evidence",
      ],
      "selected filing items",
    );
  }
  function reportsTable(reports) {
    return panel(
      reports,
      (r) => {
        const p = r.payload;
        const checked = children.filter(
          (item) => item.filing_id === r.filing_id,
        ).length;
        const identity = join(
          node("div", null, "refs"),
          node("strong", p.registrant),
          node(
            "span",
            p.filer_type === "lobbyist"
              ? "Registrant of individual lobbyist"
              : p.attribution === "organization filing"
                ? "Registrant’s organization filing"
                : "Independent registrant’s filing",
          ),
        );
        const activity = join(
          node("div", null, "refs"),
          node("span", "Filed items · " + (p.filed_item_count ?? "Unknown")),
          node("span", "Indexed items · " + checked),
        );
        if (p.no_contributions_as_reported === true)
          activity.append(
            node("span", "Filer declared no contributions for this period"),
          );
        const report = join(
          node("div", null, "refs"),
          link(p.filing_type || "LD-203 filing", recLink(r)),
          node("span", p.year + " · " + human(p.period)),
          node(
            "span",
            "Disclosed · " + (p.disclosure_date || "Date undisclosed"),
          ),
        );
        if (p.is_amendment) report.append(node("span", "Amended filing"));
        const sources = join(
          node("div", null, "refs"),
          citation(p.source_document, "Printed LD-203"),
          citation(r.source_url, "Source receipt"),
        );
        return [report, identity, activity, ld203Context(p), sources];
      },
      [
        "Semiannual report",
        "Registrant and filer type",
        "Declared and indexed items",
        "Dated context",
        "Evidence",
      ],
      "filings",
    );
  }
  function update() {
    const query = q.value.trim().toLowerCase();
    const eligible = (r) =>
      (!context.value ||
        (r.payload.research_context || []).includes(context.value)) &&
      (!role.value || r.payload.filer_type === role.value);
    const matches = (r) =>
      JSON.stringify([r.filing_id, r.payload]).toLowerCase().includes(query);
    const items = children
      .filter((r) => eligible(r) && matches(r))
      .sort((a, b) =>
        (b.payload.transaction_date || "").localeCompare(
          a.payload.transaction_date || "",
        ),
      );
    const selectedParents = new Set(items.map((r) => r.filing_id));
    const reports = [...parents.values()]
      .filter(
        (r) => eligible(r) && (matches(r) || selectedParents.has(r.filing_id)),
      )
      .sort((a, b) =>
        (b.payload.disclosure_date || "").localeCompare(
          a.payload.disclosure_date || "",
        ),
      );
    itemsBox.replaceChildren(itemsTable(items));
    reportsBox.replaceChildren(reportsTable(reports));
  }
  context.addEventListener("change", () => {
    location.hash = route("lobbying", {
      forms: "ld203",
      ...(role.value ? { filer: role.value } : {}),
      ...(q.value ? { q: q.value } : {}),
      ...(context.value ? { scope: context.value } : {}),
    });
  });
  role.addEventListener("change", update);
  q.addEventListener("input", update);
  update();
  main.append(
    join(node("div", null, "fields"), fieldContext, fieldRole, fieldQ),
    p(
      "SELF identifies the filer’s own contribution. A dated client relationship establishes research context. These filing items carry no allocation to a client and are excluded from campaign totals.",
      "note",
    ),
    join(section("Selected contribution items"), itemsBox),
    join(section("Semiannual filings"), reportsBox),
  );
}

function lobbying(params) {
  const scope = params.get("scope") || "";
  if (params.get("forms") === "ld203") {
    heading(
      "LD-203 contribution disclosures",
      "Inspect semiannual reports from registrants and lobbyists, their selected contribution items and the underlying filings.",
    );
    ld203(scope, params);
    return;
  }
  heading(
    "Lobbying disclosures",
    "Registrant income and client expenses appear as filed. Each row identifies its report, including registrations and amendments.",
  );
  main.append(
    evidenceTabs("lobbying", scope),
    lobbyingForms("quarterly", scope),
  );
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
function graphKey(endpoint) {
  if (!endpoint || typeof endpoint.name !== "string") return null;
  return (
    (typeof endpoint.entity_id === "string" && endpoint.entity_id) ||
    (Array.isArray(endpoint.local_key)
      ? JSON.stringify(endpoint.local_key)
      : null)
  );
}

function legacyEdges(records) {
  // Older releases have no canonical entity projection. Retain their filing
  // observations, with endpoints isolated to the source record.
  return records.flatMap((record) => {
    const p = record.payload;
    const lobbying =
      record.kind === "disclosure" && p.category === "lobbying_filing";
    if (!lobbying && !["financial", "relationship"].includes(record.kind))
      return [];
    const from = lobbying ? p.client : p.payer,
      to = lobbying ? p.registrant : p.recipient;
    if (!from || !to) return [];
    return [
      {
        ...p,
        source: record.source,
        id: record.id,
        kind: record.kind,
        verification: record.verification,
        category: lobbying ? "listed registrant" : p.category,
        from: { name: from, local_key: [record.source, record.id, "payer"] },
        to: { name: to, local_key: [record.source, record.id, "recipient"] },
      },
    ];
  });
}

function graphPeriod(edge) {
  const day = (value) =>
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? value
      : null;
  const transaction = day(edge.transaction_date),
    disclosure = day(edge.disclosure_date);
  let start, end, label;
  if (transaction) {
    start = end = transaction;
    label = transaction;
  } else if (day(edge.fiscal_period_start) || day(edge.fiscal_period_end)) {
    start = day(edge.fiscal_period_start);
    end = day(edge.fiscal_period_end);
    label =
      start && end
        ? "Reporting period " + start + " – " + end
        : start
          ? "Period starts " + start
          : "Period ends " + end;
  } else if (day(edge.start_date) || day(edge.end_date)) {
    start = day(edge.start_date);
    end = day(edge.end_date);
    label =
      start && end
        ? start + " – " + end
        : start
          ? "Starts " + start
          : "Ends " + end;
  } else if (disclosure) {
    start = end = disclosure;
    label = "Disclosed " + disclosure;
  } else {
    return { label: "Date undisclosed", sort: "", first: null, last: null };
  }
  return {
    label,
    sort: end || start,
    first: Number((start || end).slice(0, 4)),
    last: Number((end || start).slice(0, 4)),
  };
}

function graph(records, sel, params, scope) {
  const recordKey = (r) => JSON.stringify([r.source, r.id]);
  const sourceRecords = new Map(records.map((r) => [recordKey(r), r]));
  const canonical = Array.isArray(data.graph_edges);
  const projected = canonical ? data.graph_edges : legacyEdges(records);
  const verified = params.get("verification") === "verified";
  const year = params.get("year") || "";
  const filing = params.get("filing") || "";
  const all = [];
  const years = new Set();
  for (const edge of projected) {
    const key = recordKey(edge);
    const record = sourceRecords.get(key);
    if (
      !record ||
      record.withdrawn ||
      !["reported", "verified"].includes(edge.verification) ||
      (verified && edge.verification !== "verified") ||
      !graphKey(edge.from) ||
      !graphKey(edge.to)
    )
      continue;
    const period = graphPeriod(edge);
    if (period.first !== null)
      for (let y = period.first; y <= period.last; y++) years.add(y);
    all.push({ edge, key, record, period });
  }
  const visible = all.filter(
    (r) =>
      (!filing || r.key === filing) &&
      (!year ||
        (year === "undated"
          ? r.period.first === null
          : r.period.first !== null &&
            Number(year) >= r.period.first &&
            Number(year) <= r.period.last)),
  );
  const nodes = new Map(),
    nameCounts = new Map();
  for (const { edge, record } of visible) {
    for (const end of [edge.from, edge.to]) {
      const id = graphKey(end);
      if (!nodes.has(id)) {
        nodes.set(id, {
          name: end.name,
          filing: record.filing_id || record.id,
        });
        nameCounts.set(end.name, (nameCounts.get(end.name) || 0) + 1);
      }
    }
  }
  const choices = [...nodes]
    .map(([id, n]) => [
      id,
      nameCounts.get(n.name) > 1 ? n.name + " · " + n.filing : n.name,
    ])
    .sort((a, b) => a[1].localeCompare(b[1]));
  const requested = params.get("node");
  const missingNode = Boolean(requested) && !nodes.has(requested);
  const focus = missingNode
    ? null
    : requested || (visible[0] ? graphKey(visible[0].edge.from) : null);
  if (missingNode) choices.unshift(["", "Select another entity"]);
  const [selectNode, fieldNode] = select(
    "Entity, filing or activity",
    choices,
    focus,
  );
  const [verify, fieldVerify] = select(
    "Verification",
    [
      ["reported", "Reported and verified"],
      ["verified", "Verified only"],
    ],
    verified ? "verified" : "reported",
  );
  const yearChoices = [
    ["", "All years"],
    ...[...years].sort((a, b) => b - a).map((y) => [String(y), String(y)]),
    ["undated", "Date undisclosed"],
  ];
  if (/^\d{4}$/.test(year) && !years.has(Number(year)))
    yearChoices.push([year, year]);
  const [selectYear, fieldYear] = select("Reported year", yearChoices, year);
  function view(change) {
    const values = {
      scope,
      year,
      verification: verify.value,
      filing,
      node: focus,
      ...change,
    };
    return route(
      "graph",
      Object.fromEntries(Object.entries(values).filter(([, value]) => value)),
    );
  }
  selectNode.addEventListener("change", () => {
    location.hash = view({ node: selectNode.value });
  });
  verify.addEventListener("change", () => {
    location.hash = view({ node: null, filing: null });
  });
  selectYear.addEventListener("change", () => {
    location.hash = view({ year: selectYear.value, node: null, filing: null });
  });
  main.append(
    join(node("div", null, "fields"), sel, fieldVerify, fieldYear, fieldNode),
  );
  if (!canonical)
    main.append(
      p(
        "This older edition shows filing-local observations. Each endpoint can be inspected within its own record.",
        "note",
      ),
    );
  main.append(
    p(
      "Reported year uses the transaction date, documented period or disclosure date. A period can span several years. Select an edge to inspect its source.",
      "note",
    ),
  );
  if (filing) {
    const pld = sourceRecords.get(filing)?.payload;
    const label = pld
      ? "Lobbying filing · " + pld.client + " · " + pld.registrant
      : "Selected filing";
    main.append(
      join(
        p(label + " · ", "note"),
        link("Show all filings", view({ filing: null, node: focus })),
      ),
    );
  }
  if (!focus) {
    main.append(
      p(
        missingNode
          ? "This entity is unavailable in the selected edition or filters."
          : "No documented edges in this selection.",
        "empty",
      ),
    );
    return;
  }
  const incident = visible
    .filter(
      ({ edge }) =>
        graphKey(edge.from) === focus || graphKey(edge.to) === focus,
    )
    .sort(
      (a, b) =>
        b.period.sort.localeCompare(a.period.sort) ||
        String(a.edge.edge_id || "").localeCompare(
          String(b.edge.edge_id || ""),
        ),
    );
  function endpointLink(end, item) {
    const withinFiling =
      item.record.payload.category === "lobbying_filing" ? item.key : null;
    return link(
      end.name,
      view({ node: graphKey(end), filing: withinFiling }),
      "graphnode",
    );
  }
  const diagram = node("div", null, "network");
  diagram.append(node("strong", nodes.get(focus).name, "focusnode"));
  const branches = node("div", null, "branches");
  for (const item of incident.slice(0, 6)) {
    const { edge } = item,
      receiving = graphKey(edge.to) === focus;
    branches.append(
      join(
        node("div", null, "branch"),
        link(receiving ? "← from" : "→ to", recLink(edge), "direction"),
        endpointLink(receiving ? edge.from : edge.to, item),
      ),
    );
  }
  main.append(join(diagram, branches));
  main.append(
    panel(
      incident,
      (item) => {
        const { edge, record, period } = item;
        const detail = join(
          node("div", null, "refs"),
          link(human(edge.category), recLink(edge), "graphedge"),
        );
        if (record.payload.category === "lobbying_filing") {
          detail.append(
            node(
              "span",
              "Client as filed · " +
                (edge.client_as_filed || record.payload.client),
            ),
            node(
              "span",
              "Filing type · " +
                (record.payload.filing_type ||
                  record.payload.filing_type_code ||
                  "Unknown"),
            ),
            citation(
              record.payload.source_document || record.source_url,
              "Original filing",
            ),
          );
          const role = edge.client_role || record.payload.client_role;
          if (role) detail.append(node("span", "Client role · " + human(role)));
        } else if (edge.kind === "financial") {
          detail.append(node("span", "Filed amount · " + money(edge)));
        }
        if (edge.purpose && !edge.to.name.includes(edge.purpose)) {
          detail.append(
            join(
              node("details"),
              node("summary", "Documented purpose"),
              p(edge.purpose),
            ),
          );
        }
        return [
          endpointLink(edge.from, item),
          detail,
          endpointLink(edge.to, item),
          period.label,
          edge.verification,
        ];
      },
      [
        "From",
        "Documented edge",
        "To",
        "Date or reporting period",
        "Verification",
      ],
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
  const date = (r) => r.date || r.posted_at || r.published_at || "";
  return [...merged("statement", "statements"), ...data.upstream_posts].sort(
    (a, b) => date(b).localeCompare(date(a)),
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
function versionFiles(version) {
  const files = node("div", null, "refs");
  const captured = new Set();
  for (const doc of version.documents || []) {
    if (!doc.source_url) continue;
    captured.add(doc.source_url);
    files.append(
      citation(
        doc.source_url,
        "Official XML" + (doc.package_id ? " · " + doc.package_id : ""),
      ),
    );
    if (doc.title) files.append(node("span", doc.title.trim()));
    if (doc.document_sha256)
      files.append(node("span", "SHA-256"), node("code", doc.document_sha256));
  }
  for (const url of version.urls || []) {
    if (!captured.has(url)) files.append(citation(url, "Official text"));
  }
  if (!files.childNodes.length) files.append(node("span", "Text unavailable"));
  return files;
}

function billRolls(bill) {
  const billId = bill.bill_id || bill.id;
  const amendments = new Map(
    (bill.amendments || [])
      .filter((a) => a.amendment_id)
      .map((a) => [a.amendment_id, a]),
  );
  const rows = allVotes().filter((v) =>
    v.bill_events?.some((event) => event.bill_id === billId),
  );
  return panel(
    rows,
    (v) => {
      const events = v.bill_events.filter((event) => event.bill_id === billId);
      const ids = [
        ...new Set(events.map((event) => event.amendment_id).filter(Boolean)),
      ];
      const provision = node("div", null, "refs");
      if (v.amendment_as_filed)
        provision.append(node("strong", v.amendment_as_filed));
      for (const id of ids) {
        const a = amendments.get(id);
        provision.append(node("span", id));
        if (a?.purpose || a?.description)
          provision.append(node("span", a.purpose || a.description));
      }
      if (!provision.childNodes.length)
        provision.append(
          node("span", "No amendment identified in this record"),
        );
      const question = node("div", null, "refs");
      question.append(
        node("span", v.question || v.title || "See chamber filing"),
      );
      if (v.question_detail && v.question_detail !== v.question)
        question.append(node("span", v.question_detail));
      return [
        v.date || v.vote_date || events[0]?.date,
        citation(
          v.source_url,
          v.roll_call_id || v.vote_id || v.id || "Chamber roll call",
        ),
        question,
        provision,
        v.result || v.position || events[0]?.action || "See source",
      ];
    },
    [
      "Date",
      "Chamber roll-call record",
      "Question as filed",
      "Amendment or provision",
      "Recorded result",
    ],
    "bill roll calls",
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
        (v) => [v.date?.slice(0, 10), v.type, versionFiles(v)],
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
          a.amendment_id || a.number || a.amendmentNumber || "See source",
          a.submitted?.slice(0, 10) || "Date unavailable",
          a.purpose || a.description || "Purpose unavailable in this edition",
          [a.latest_action_date, a.latest_action].filter(Boolean).join(" · ") ||
            "See status file",
        ],
        [
          "Amendment ID",
          "Submitted",
          "Purpose or description",
          "Latest collected action",
        ],
        "amendments",
      ),
    ),
  );
  main.append(
    join(
      section("Roll calls"),
      p(
        "Each chamber record identifies the question put to a vote. An amendment, a procedural motion and final passage can address different provisions.",
        "note",
      ),
      billRolls(b),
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
      s.speaker_as_listed || s.name ||
        (s.member_ids || [])
          .map((id) => data.members.find((m) => m.bioguide === id)?.name || id)
          .join(", ") ||
        (s.publisher ? "Publisher: " + s.publisher : "Unattributed"),
      s.speaker_as_listed ? join(
        node("div"),
        node("strong", s.title || s.statement_type),
        p(s.statement_type),
        s.text ? p("“" + s.text + "”" + (s.excerpt_pdf_page ? " (PDF p. " + s.excerpt_pdf_page + ")" : "")) : null,
      ) : s.title ||
        [s.statement_type, s.text].filter(Boolean).join(" · ") ||
        s.type ||
        "See source",
      s.status || s.verification || "See source",
      join(
        node("div", null, "refs"),
        citation(s.item_url || s.source_url),
        s.hearing_url ? citation(s.hearing_url, "Committee hearing →") : null,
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
    ["Date", "Speaker or publisher", "Statement or record type", "Evidence basis", "Sources"],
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
const coverageCadences = new Map([
  ["weekly", "Weekly"],
  ["monthly", "Monthly"],
  ["quarterly", "Quarterly"],
  ["annual", "Annual"],
]);
function countText(value) {
  return Number.isSafeInteger(value) && value >= 0
    ? value.toLocaleString("en-US")
    : "Unavailable";
}
function historicalCoverage(params) {
  main.append(breadcrumb("#research", "Research & downloads"));
  heading(
    "Historical evidence coverage",
    "Inspect what RatCheck had observed by the end of a calendar period and which dated records it identified later.",
  );
  const report = data.period_reports;
  if (!report || !Array.isArray(report.periods)) {
    main.append(
      p(
        "This edition predates the historical coverage explorer. Its source checks and release downloads remain available.",
        "empty",
      ),
      link("Browse recorded source checks", "#health"),
    );
    return;
  }
  const requested = params.get("cadence");
  const cadence = coverageCadences.has(requested) ? requested : "monthly";
  const available = report.periods
    .filter((period) => period.cadence === cadence)
    .sort((a, b) => b.end.localeCompare(a.end));
  const start = params.get("start") || available[0]?.start || "";
  const period = available.find((p) => p.start === start);
  const [frequency, fieldFrequency] = select(
    "Cadence",
    [...coverageCadences],
    cadence,
  );
  const [dates, fieldDates] = select(
    "Closed period",
    available.map((p) => [p.start, p.start + " through " + p.end]),
    start,
  );
  frequency.addEventListener("change", () => {
    location.hash = route("coverage", { cadence: frequency.value });
  });
  dates.addEventListener("change", () => {
    location.hash = route("coverage", { cadence, start: dates.value });
  });
  main.append(
    join(node("div", null, "fields"), fieldFrequency, fieldDates),
    p(
      "Retrospective edition as of " +
        report.as_of +
        ". Only closed periods are included. The same record can appear in weekly, monthly, quarterly and annual views.",
      "muted",
    ),
  );
  if (!period) {
    main.append(
      p(
        "The selected calendar period is unavailable in this edition.",
        "empty",
      ),
    );
    if (available.length)
      main.append(
        link("Most recent closed period", route("coverage", { cadence })),
      );
    return;
  }
  const checks = section("Collection during this period");
  checks.append(
    table(
      [
        "Distinct source IDs",
        "Successful checks",
        "Partial checks",
        "Blocked checks",
      ],
      [
        [
          period.sources_checked,
          period.source_checks?.ok,
          period.source_checks?.partial,
          period.source_checks?.blocked,
        ].map(countText),
      ],
      "Source collection during the selected period",
    ),
  );
  checks.append(
    p(
      "A source ID can identify an individual filing or endpoint. Internal job and maintenance checks are excluded." +
        (report.first_check_day
          ? " The earliest source check in this edition was " +
            report.first_check_day +
            "."
          : " No dated source check is available in this edition."),
      "muted",
    ),
  );
  if (period.sources_checked === 0)
    checks.append(
      p(
        "RatCheck recorded no source checks during this period. Financial activity may have occurred, and filings can surface later.",
        "note",
      ),
    );
  main.append(checks);
  const revisions = section("Ledger history during this period");
  revisions.append(
    table(
      ["Observation revisions", "First-seen records", "Withdrawal revisions"],
      [
        [
          period.observation_revisions,
          period.first_seen_records,
          period.withdrawal_revisions,
        ].map(countText),
      ],
      "Ledger revision counts",
    ),
  );
  revisions.append(
    p(
      "Revisions use retrieval dates. First observations and withdrawals are included in the revision count.",
      "muted",
    ),
  );
  main.append(revisions);
  const entries = Object.entries(period.financial_dates || {}).sort(
    ([a], [b]) => a.localeCompare(b),
  );
  const financial = section("Financial records by transaction date");
  financial.append(
    p(
      "Coverage uses active records in this edition with an exact reported transaction date in the selected period. A record was known by close when its active version then had the same category and date. Later identification includes amendments that changed either field.",
      "note",
    ),
  );
  if (entries.length)
    financial.append(
      table(
        ["Reported category", "Known by period close", "Identified later"],
        entries.map(([category, row]) => [
          link(
            categoryLabel(category),
            route("coverage", { cadence, start, category }),
          ),
          countText(row.known_by_close),
          countText(row.identified_later),
        ]),
        "Dated financial observations by category",
      ),
    );
  else
    financial.append(
      p(
        "This edition contains no active financial records with an exact reported transaction date in the selected period.",
        "empty",
      ),
    );
  financial.append(
    p(
      "As of " +
        report.as_of +
        ", " +
        countText(report.undated_financial_records) +
        " active financial records lack an exact transaction date.",
      "muted",
    ),
  );
  main.append(financial);

  const category = params.get("category");
  if (category) {
    const found = entries.find(([k]) => k === category);
    const group = section(
      "Supporting records",
      link("Clear category", route("coverage", { cadence, start })),
    );
    group.id = "period-evidence";
    group.tabIndex = -1;
    if (!found)
      group.append(
        p("This category has no entry in the selected period.", "empty"),
      );
    else {
      group.append(p(categoryLabel(category)));
      const rows = found[1].evidence;
      if (Array.isArray(rows)) {
        const records = new Map(
          data.ledger.map((r) => [JSON.stringify([r.source, r.id]), r]),
        );
        group.append(
          panel(
            rows,
            (item) => {
              const record = records.get(
                JSON.stringify([item.source, item.id]),
              );
              const matches =
                record && record.retrieved_at === item.retrieved_at;
              const historyFile = data.downloads.find(
                (file) => file.name === "history.ndjson",
              );
              const timing =
                {
                  known_by_close: "Known by close",
                  identified_later: "Identified later",
                }[item.timing] || human(item.timing);
              return [
                item.date,
                timing,
                item.closing_retrieved_at || "No retained revision by close",
                item.retrieved_at,
                matches
                  ? link(item.source + " · " + item.id, recLink(record))
                  : item.source + " · " + item.id,
                matches
                  ? citation(record.source_url, "Source document")
                  : historyFile
                    ? link(
                        "Look up dated revision in ledger history",
                        historyFile.url,
                      )
                    : "Dated revision unavailable",
              ];
            },
            [
              "Transaction date",
              "Timing",
              "Closing revision retrieved",
              "Report-date revision retrieved",
              "Ledger record",
              "Source",
            ],
            "supporting financial records",
          ),
        );
      } else
        group.append(
          p(
            "Item-level evidence is unavailable for this category in this edition.",
            "empty",
          ),
        );
    }
    main.append(group);
  }
  const provenance = section("Coverage snapshot");
  const manifest = (data.downloads || []).find(
    (d) => d.name === "manifest.json" && d.sha256 === report.manifest_sha256,
  );
  provenance.append(
    p("Release manifest SHA-256", "muted"),
    node("code", report.manifest_sha256 || "Unavailable"),
  );
  if (manifest)
    provenance.append(
      p(""),
      link("Open matching release manifest", manifest.url),
    );
  main.append(provenance);
}

function research() {
  heading(
    "Research & downloads",
    "Read the methods, inspect the frozen study and download the evidence behind this edition.",
  );
  const list = node("div", null, "doclist");
  list.append(link("Historical evidence coverage", "#coverage"));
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
    coverage: () => historicalCoverage(params),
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
      path === "coverage"
        ? "research"
        : path === "member"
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
  const detail =
    path === "coverage" && params.has("category")
      ? document.getElementById("period-evidence")
      : null;
  if (detail) {
    detail.focus({ preventScroll: true });
    detail.scrollIntoView({ block: "start" });
  } else {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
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
