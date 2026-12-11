"use strict";

// Only the deployment's build flag can enable this source. The query, fragment,
// storage, catalog and remote pointer cannot configure a network destination.
const RatCheckEdition = (() => {
  const root = "https://noahwlono.github.io/gentle-side-quest-guild/ratcheck/";
  const archiveRoot =
    "https://github.com/NoahWLono/gentle-side-quest-guild/releases/download/";
  const sha256 = /^[a-f0-9]{64}$/;
  const reports =
    /^(?:reports\/[A-Za-z0-9][A-Za-z0-9_.-]*\.html|report\.md|quality\.json|SOURCE\.txt)$/;
  const downloads =
    /^(?:release\/(?:manifest\.json|(?:data|health|history)\.ndjson)|snapshot\.zip|SHA256SUMS|ratcheck-source\.bundle|SOURCE\.txt)$/;

  function editionDirectory(pointer) {
    if (
      !pointer ||
      pointer.schema_version !== 1 ||
      !sha256.test(pointer.catalog_sha256)
    ) {
      throw Error("Invalid edition pointer");
    }
    const path = "editions/" + pointer.catalog_sha256 + "/";
    if (pointer.edition_path !== path) throw Error("Invalid edition path");
    return root + path;
  }

  function archiveLink(pointer) {
    if (!/^ratcheck-data-[0-9]+$/.test(pointer.release_tag)) return null;
    const expected = archiveRoot + pointer.release_tag + "/ratcheck-pages.zip";
    // GitHub owner names are case-insensitive. Match the entire canonical path.
    const allowed = [expected, expected.replace("/NoahWLono/", "/noahwlono/")];
    return allowed.includes(pointer.archive_url) ? expected : null;
  }

  function artifactUrl(path, directory, allowed) {
    if (
      typeof path !== "string" ||
      path.length > 256 ||
      !allowed.test(path) ||
      /[\x00-\x20\x7f]/.test(path)
    ) {
      throw Error("Invalid edition artifact path");
    }
    return directory + path;
  }

  async function bytes(url, limit, signal) {
    const response = await fetch(url, {
      credentials: "omit",
      cache: "no-store",
      redirect: "error",
      referrerPolicy: "no-referrer",
      signal,
    });
    if (!response.ok) throw Error("Edition unavailable");
    const size = Number(response.headers.get("Content-Length") || 0);
    if (size > limit) throw Error("Edition asset exceeds browser limit");
    const reader = response.body.getReader();
    let count = 0;
    const chunks = [];
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      count += value.byteLength;
      if (count > limit) {
        await reader.cancel();
        throw Error("Edition asset exceeds browser limit");
      }
      chunks.push(value);
    }
    const result = new Uint8Array(count);
    let offset = 0;
    for (const chunk of chunks) {
      result.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return result;
  }

  function checkCatalog(data) {
    const arrays = [
      "members",
      "windows",
      "upstream_posts",
      "ledger",
      "health",
      "downloads",
      "reports",
      "bills",
      "votes",
      "statements",
      "coverage",
    ];
    if (!data || arrays.some((k) => !Array.isArray(data[k])))
      throw Error("Unrecognized edition");
    if (
      data.baseline !== "21b28d83765dc225e925a9ecd3c5376c863866f4" ||
      data.upstream !==
        "https://github.com/kevinnbass/congress-nvidia-posts-anthropic-gifts/blob/" +
          data.baseline
    ) {
      throw Error("Unrecognized upstream baseline");
    }
    if (
      data.windows.some(
        (w) =>
          typeof w.window !== "string" ||
          !Number.isInteger(w.members) ||
          !Number.isInteger(w.posted),
      ) ||
      data.members.some(
        (m) =>
          typeof m.name !== "string" || !/^[A-Z][0-9]{6}$/.test(m.bioguide),
      ) ||
      data.ledger.some(
        (r) =>
          typeof r.source !== "string" ||
          typeof r.id !== "string" ||
          typeof r.payload !== "object" ||
          !r.payload,
      )
    ) {
      throw Error("Invalid research records");
    }
  }

  async function readEdition() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const decoder = new TextDecoder("utf-8", { fatal: true });
      const pointer = JSON.parse(
        decoder.decode(
          await bytes(root + "current.json", 16384, controller.signal),
        ),
      );
      const directory = editionDirectory(pointer);
      const catalogUrl = directory + "catalog.json";
      const body = await bytes(catalogUrl, 64 * 1024 * 1024, controller.signal);
      const digest = new Uint8Array(
        await crypto.subtle.digest("SHA-256", body),
      );
      const hex = Array.from(digest, (x) =>
        x.toString(16).padStart(2, "0"),
      ).join("");
      if (hex !== pointer.catalog_sha256)
        throw Error("Edition checksum mismatch");
      const data = JSON.parse(decoder.decode(body));
      checkCatalog(data);
      for (const r of data.reports) {
        if (typeof r.title !== "string") throw Error("Missing report title");
        r.url = artifactUrl(r.url, directory, reports);
      }
      for (const d of data.downloads) {
        if (typeof d.name !== "string" || !sha256.test(d.sha256))
          throw Error("Invalid download");
        d.url = artifactUrl(d.url, directory, downloads);
      }
      return {
        data,
        catalogUrl,
        mode: "live",
        archiveUrl: archiveLink(pointer),
        hash: hex,
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  async function load(mirror) {
    if (mirror) {
      try {
        return await readEdition();
      } catch {
        /* Use the complete bundled edition below. */
      }
    }
    const r = await fetch("catalog.json", { redirect: "error" });
    if (!r.ok) throw Error("Bundled edition unavailable");
    return {
      data: await r.json(),
      catalogUrl: "catalog.json",
      mode: mirror ? "fallback" : "local",
      archiveUrl: null,
    };
  }
  return Object.freeze({ load });
})();

if (typeof module !== "undefined" && module.exports)
  module.exports = RatCheckEdition;
