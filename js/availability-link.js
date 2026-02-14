/* =========================================================
   Ironwoods RV Storage — availability-link.js 
========================================================= */

(() => {
  "use strict";

  const ENDPOINT =
    "https://script.google.com/macros/s/AKfycbwW-5zjpDxwz4JKTPiNeetN1axZ9uL8HQedmC0auySf6fSsc3CBTP1BaT3M8Xa0eCFv/exec";
  const AVAIL_URL = `${ENDPOINT}?action=availability`;

  // =========================================================
  // Map script size labels -> request-spot select values
  // =========================================================
  function norm(s) {
    return String(s || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/[–—]/g, "-");
  }

  const SIZE_LABEL_TO_KEY = {
    "up to 25 ft": "up-to-25",
    "up-to-25": "up-to-25",

    "25-35 ft": "25-35",
    "25–35 ft": "25-35",
    "25-35": "25-35",

    "35-45 ft": "35-45",
    "35–45 ft": "35-45",
    "35-45": "35-45",

    "45+ ft": "45-plus",
    "45-plus": "45-plus",
    "45+": "45-plus",

    "travel trailers": "travel-trailers",
    "travel-trailers": "travel-trailers",

    "fleet": "fleet",
    "fleet storage": "fleet",
  };

  function sizeKeyFromScriptKey(scriptKey) {
    const k = norm(scriptKey);
    return SIZE_LABEL_TO_KEY[k] || null;
  }

  function displayTitle(scriptKey, lengthKey) {
    const t = String(scriptKey || "").trim();
    if (t) return t;

    const fallback = {
      "up-to-25": "Up to 25 ft",
      "25-35": "25–35 ft",
      "35-45": "35–45 ft",
      "45-plus": "45+ ft",
      "travel-trailers": "Travel Trailers",
      fleet: "Fleet Storage",
    };
    return fallback[lengthKey] || "Storage";
  }

  // =========================================================
  // Extra details (kept)
  // =========================================================
  const DETAILS_BY_KEY = {
    "up-to-25": {
      desc: "Ideal for small RVs, campers, and utility trailers.",
      bullets: ["Wide desert lanes", "Easy backing", "Month-to-month"],
    },
    "25-35": {
      desc: "Perfect for travel trailers and mid-size motorhomes.",
      bullets: ["Extra-wide turns", "Clear sightlines", "Easy pull-in access"],
    },
    "35-45": {
      desc: "Designed for Class A motorhomes and large trailers.",
      bullets: ["Pull-through layout", "Extra-wide spacing", "Easy maneuvering"],
    },
    "45-plus": {
      desc: "Oversized motorhomes and long fifth wheels.",
      bullets: ["Oversize lanes", "No tight turns", "Dedicated spacing"],
    },
    "travel-trailers": {
      desc: "Standard trailer storage with easy access.",
      bullets: ["Level desert ground", "Clear spacing", "Month-to-month"],
    },
    fleet: {
      desc: "Multiple vehicles for businesses and contractors.",
      bullets: ["Volume-friendly layout", "Dedicated areas", "Simple billing"],
    },
  };

  function fallbackDetailsFor(scriptKey) {
    const label = String(scriptKey || "").trim();
    return {
      desc: label ? `Storage availability for ${label}.` : "Storage availability updates frequently.",
      bullets: ["Secure property", "Easy access", "Month-to-month"],
    };
  }

  // =========================================================
  // Price formatting (script-driven)
  // =========================================================
  function parseRate(rate) {
    const raw = String(rate ?? "").trim();
    const num = Number(raw.replace(/[^0-9.]/g, ""));
    return Number.isFinite(num) ? Math.round(num) : null;
  }

  function unitFor(lengthKey) {
    return lengthKey === "fleet" ? "/spot" : "/mo";
  }

  // =========================================================
  // Status badge
  // =========================================================
  function badgeHtml(status) {
    const s = norm(status);
    if (s === "available") return `<span class="badge bg-success-subtle text-success border">Available</span>`;
    if (s === "limited") return `<span class="badge bg-warning-subtle text-warning border">Limited</span>`;
    if (s === "full") return `<span class="badge bg-light text-dark border">Full</span>`;
    return `<span class="badge bg-light text-dark border">Updated</span>`;
  }

  // =========================================================
  // Loading skeleton 
  // =========================================================
  function loadingCardHtml() {
    return `
      <div class="col-md-6 col-lg-4">
        <div class="unit-card" aria-busy="true">
          <div class="unit-card-head">
            <span class="badge bg-light text-dark border">Loading</span>
            <span class="badge bg-light text-dark border">Uncovered</span>
          </div>
          <h3 class="h5 fw-bold mb-1">Loading…</h3>
          <p class="text-muted mb-3">Checking availability.</p>
          <ul class="list-unstyled small mb-3">
            <li>• Please wait</li>
            <li>• Updating rates</li>
            <li>• Refreshing status</li>
          </ul>
          <div class="mt-auto d-flex justify-content-between align-items-center">
            <div>
              <div class="small text-muted">Starting at</div>
              <div class="h5 mb-0">—</div>
            </div>
            <span class="btn btn-primary btn-sm disabled" aria-disabled="true">Request</span>
          </div>
        </div>
      </div>
    `;
  }

  function showLoading() {
    const grid = document.querySelector(".js-availability-grid");
    if (!grid) return;

    // make it visible right away
    grid.style.visibility = "visible";

    // If it already has real cards, don’t overwrite
    if (grid.dataset.loaded === "1") return;

    grid.innerHTML = loadingCardHtml() + loadingCardHtml() + loadingCardHtml();
  }

  // =========================================================
  // Real card builder
  // =========================================================
  function buildBulletsHtml(items) {
    const safe = Array.isArray(items) ? items.slice(0, 3) : [];
    return safe.map((t) => `<li>• ${escapeHtml(String(t))}</li>`).join("");
  }

  function buildCardHtml(item) {
    const lengthKey = sizeKeyFromScriptKey(item.key);
    const safeKey = lengthKey || "25-35";

    const title = displayTitle(item.key, safeKey);
    const rateNum = parseRate(item.rate);

    const rateHtml =
      rateNum == null
        ? `—`
        : `$${rateNum}<span class="small text-muted">${unitFor(safeKey)}</span>`;

    const details = DETAILS_BY_KEY[safeKey] || fallbackDetailsFor(item.key);

    return `
      <div class="col-md-6 col-lg-4">
        <div class="unit-card">
          <div class="unit-card-head">
            ${badgeHtml(item.status)}
            <span class="badge bg-light text-dark border">Uncovered</span>
          </div>

          <h3 class="h5 fw-bold mb-1">${escapeHtml(title)}</h3>
          <p class="text-muted mb-3">${escapeHtml(details.desc)}</p>

          <ul class="list-unstyled small mb-3">
            ${buildBulletsHtml(details.bullets)}
          </ul>

          <div class="mt-auto d-flex justify-content-between align-items-center">
            <div>
              <div class="small text-muted">Starting at</div>
              <div class="h5 mb-0">${rateHtml}</div>
            </div>

            <a
              href="#reserve"
              class="btn btn-primary btn-sm js-request"
              data-length="${escapeAttr(safeKey)}"
            >Request</a>
          </div>
        </div>
      </div>
    `;
  }

  // Always render at least 3 (repeat if fewer)
  function ensureMinThree(items) {
    const list = Array.isArray(items) ? items.slice() : [];
    if (list.length === 0) return [];
    while (list.length < 3) list.push(list[list.length % items.length]);
    return list;
  }

  function render(items) {
    const grid = document.querySelector(".js-availability-grid");
    if (!grid) return;

    const min3 = ensureMinThree(items);

    // If script returns nothing, keep the existing static HTML cards
    if (min3.length === 0) {
      grid.style.visibility = "visible";
      grid.dataset.loaded = "1";
      return;
    }

    grid.innerHTML = min3.map(buildCardHtml).join("");
    grid.style.visibility = "visible";
    grid.dataset.loaded = "1";
  }

  async function fetchAvailability() {
    const res = await fetch(AVAIL_URL, { method: "GET" });
    const raw = await res.text();

    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error("Non-JSON response: " + raw.slice(0, 200));
    }

    if (!data || data.ok !== true) {
      throw new Error("Availability error: " + (data?.error || "Unknown"));
    }

    return Array.isArray(data.items) ? data.items : [];
  }

  async function init() {
    // Show loading cards immediately
    showLoading();

    try {
      const items = await fetchAvailability();

      // Sort nicer: Available -> Limited -> Full
      const priority = (s) => {
        const v = norm(s);
        if (v === "available") return 0;
        if (v === "limited") return 1;
        if (v === "full") return 2;
        return 3;
      };
      items.sort((a, b) => priority(a.status) - priority(b.status));

      render(items);
    } catch (err) {
      console.error("[availability-link.js]", err);
      // If fetch fails, keep whatever is already on the page
      const grid = document.querySelector(".js-availability-grid");
      if (grid) grid.style.visibility = "visible";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/"/g, "&quot;");
  }
})();
