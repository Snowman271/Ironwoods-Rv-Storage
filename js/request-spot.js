/* =========================================================
   Ironwoods RV Storage — request-spot.js (FINAL w/ LOCAL TEST FIX)
   - Auto-fills Approx Length when a card is clicked
   - Sends Request a Spot form to Apps Script (POST)
   - LOCAL TESTING (127.0.0.1 / localhost): uses no-cors so it won't fail
     (Tradeoff: cannot read JSON response, so we assume success if fetch resolves)
========================================================= */

(() => {
  const ENDPOINT_URL =
    "https://script.google.com/macros/s/AKfycbwW-5zjpDxwz4JKTPiNeetN1axZ9uL8HQedmC0auySf6fSsc3CBTP1BaT3M8Xa0eCFv/exec";

  // Detect local dev (Live Server)
  const IS_LOCAL =
    location.hostname === "127.0.0.1" ||
    location.hostname === "localhost" ||
    location.protocol === "file:";

  // =========================================================
  // 1) AUTO-FILL "Approx Length" based on which card was clicked
  // =========================================================
  document.addEventListener("click", function (e) {
    const btn = e.target.closest(".js-request");
    if (!btn) return;

    const lengthValue = btn.getAttribute("data-length");
    const lengthSelect = document.getElementById("spotLength");

    if (!lengthSelect) {
      alert('Missing select with id="spotLength"');
      return;
    }

    lengthSelect.value = lengthValue;

    // If the value didn't stick, the option values don't match
    if (lengthSelect.value !== lengthValue) {
      alert("Length option values do not match: " + lengthValue);
      return;
    }
  });

  // =========================================================
  // 2) FORM SUBMISSION → APPS SCRIPT (EMAIL)
  // =========================================================
  const form = document.querySelector(".request-spot form");
  if (!form) return;

  function showMessage(msg, type = "success") {
    let el = form.querySelector(".js-form-msg");
    if (!el) {
      el = document.createElement("div");
      el.className = "js-form-msg mt-3";
      form.appendChild(el);
    }

    el.className =
      "js-form-msg mt-3 alert " +
      (type === "success" ? "alert-success" : "alert-danger");

    el.textContent = msg;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("spotName")?.value.trim() || "";
    const phone = document.getElementById("spotPhone")?.value.trim() || "";
    const email = document.getElementById("spotEmail")?.value.trim() || "";
    const type = document.getElementById("spotType")?.value.trim() || "";
    const length = document.getElementById("spotLength")?.value || "";
    const notes = document.getElementById("spotNotes")?.value.trim() || "";

    if (!name || !phone || !type || !length) {
      showMessage(
        "Please fill out Full Name, Phone, Vehicle Type, and Approx Length.",
        "error"
      );
      return;
    }

    const payload = {
      kind: "request",
      name,
      phone,
      email,
      type,
      length,
      notes,
      source: window.location.href,
    };

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn ? submitBtn.textContent : "Send Request";

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
    }

    try {
      // LOCAL: use no-cors to avoid "Failed to fetch" from localhost
      if (IS_LOCAL) {
        await fetch(ENDPOINT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload),
        });

        // Can't read response in no-cors mode — assume success if no exception
        form.reset();
        showMessage(
          "Request sent! (Local test mode) Check your inbox to confirm it arrived.",
          "success"
        );
        return;
      }

      // PRODUCTION: normal fetch, read JSON response
      const res = await fetch(ENDPOINT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });

      const raw = await res.text();
      let data = null;
      try {
        data = JSON.parse(raw);
      } catch (_) {}

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${raw.slice(0, 180)}`);
      }

      if (!data || data.ok !== true) {
        throw new Error(`Bad response: ${raw.slice(0, 180)}`);
      }

      form.reset();
      showMessage("Request sent! We’ll contact you soon to confirm availability.", "success");
    } catch (err) {
      console.error(err);
      showMessage(
        "Sorry — something went wrong. Please try again, or call us.",
        "error"
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    }
  });
})();
