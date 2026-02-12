(() => {
  const ENDPOINT_URL =
    "https://script.google.com/macros/s/AKfycbwW-5zjpDxwz4JKTPiNeetN1axZ9uL8HQedmC0auySf6fSsc3CBTP1BaT3M8Xa0eCFv/exec";

  const CACHE_KEY = "iw_availability_cache_v1";

  // =========================================================
  // A) HOME → AVAILABILITY: store selections + jump
  // =========================================================
  const findSpotForm = document.getElementById("findSpotForm");
  if (findSpotForm) {
    findSpotForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const length = findSpotForm.querySelector('[name="length"]')?.value || "";
      const type = findSpotForm.querySelector('[name="type"]')?.value.trim() || "";

      sessionStorage.setItem("iw_length", length);
      sessionStorage.setItem("iw_type", type);

      window.location.href = "availability.html#reserve";
    });
  }

  // =========================================================
  // B) AVAILABILITY PAGE: prefill request form
  // =========================================================
  const savedLength = sessionStorage.getItem("iw_length");
  const savedType = sessionStorage.getItem("iw_type");

  const lengthSelect = document.getElementById("spotLength");
  const typeInput = document.getElementById("spotType");

  if (savedLength && lengthSelect) lengthSelect.value = savedLength;
  if (savedType && typeInput) typeInput.value = savedType;

  sessionStorage.removeItem("iw_length");
  sessionStorage.removeItem("iw_type");

  // =========================================================
  // C) GRID (no flicker): keep hidden in HTML with inline style
  //   <div class="... js-availability-grid" style="visibility:hidden">
  // =========================================================
  const grid = document.querySelector(".js-availability-grid");

  const cards = document.querySelectorAll(".unit-card");
  if (!cards.length) {
    if (grid) grid.style.visibility = "visible";
    return;
  }

  // Map cards by size key
  const cardMap = new Map();
  cards.forEach((card) => {
    const key = card.querySelector(".js-request")?.getAttribute("data-length");
    if (key) cardMap.set(key, card);
  });

  // =========================================================
  // D) Apply availability to DOM (Option A: hide Full)
  // =========================================================
  function applyAvailability(data) {
    if (!data || !Array.isArray(data.items)) return;

    // Only show keys returned by sheet
    const sheetKeys = new Set(data.items.map((it) => it.key));
    cards.forEach((card) => {
      const key = card.querySelector(".js-request")?.getAttribute("data-length");
      if (!key) return;
      card.style.display = sheetKeys.has(key) ? "" : "none";
    });

    data.items.forEach((item) => {
      const card = cardMap.get(item.key);
      if (!card) return;

      // Option A: hide FULL
      if (item.status === "Full") {
        card.style.display = "none";
        return;
      }

      // Badge
      const badge = card.querySelector(".unit-card-head .badge");
      if (badge) {
        badge.textContent = item.status;
        badge.className =
          "badge border " +
          (item.status === "Available"
            ? "bg-success-subtle text-success"
            : "bg-warning-subtle text-warning");
      }

      // Price (from sheet)
      const priceWrap = card.querySelector(".mt-auto .h5.mb-0");
      if (priceWrap) {
        const unit = item.key === "fleet" ? "/spot" : "/mo";
        const rateText = item.rate ? `$${item.rate}` : "—";
        priceWrap.innerHTML = `${rateText}<span class="small text-muted">${unit}</span>`;
      }
    });
  }

  // =========================================================
  // E) SILENT REFRESH STRATEGY
  //    - Render from cache (instant)
  //    - Fetch fresh in background
  //    - Update cache ONLY (do not change UI after visible)
  // =========================================================
  let cachedData = null;

  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (raw) cachedData = JSON.parse(raw);
  } catch (e) {}

  // If cache exists, show it immediately and reveal the grid
  if (cachedData) {
    applyAvailability(cachedData);
    if (grid) grid.style.visibility = "visible";
  }

  // Always fetch fresh to keep cache updated for next refresh
  fetch(`${ENDPOINT_URL}?action=availability`)
    .then((res) => res.json())
    .then((fresh) => {
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify(fresh));
      } catch (e) {}

      // If there was NO cache, we must render live once
      if (!cachedData) {
        applyAvailability(fresh);
      }
      // If there WAS cache, do nothing (silent update)
    })
    .catch((err) => {
      console.error("Availability fetch failed:", err);
    })
    .finally(() => {
      // Ensure grid becomes visible even if request fails
      if (grid) grid.style.visibility = "visible";
    });
})();
