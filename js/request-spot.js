/* =========================================================
   Ironwoods RV Storage — request-spot.js (LIVE-SAFE)
   - Auto-fills Approx Length when a card is clicked
   - Submits Request a Spot form to Apps Script (POST)
========================================================= */

(() => {
  const ENDPOINT_URL =
    "https://script.google.com/macros/s/AKfycbwW-5zjpDxwz4JKTPiNeetN1axZ9uL8HQedmC0auySf6fSsc3CBTP1BaT3M8Xa0eCFv/exec";

  // =========================================================
  // Helpers
  // =========================================================
  function $(id) {
    return document.getElementById(id);
  }

  function showMessage(form, msg, type = "success") {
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

  // =========================================================
  // 1) AUTO-FILL "Approx Length" based on which card was clicked
  // =========================================================
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".js-request");
    if (!btn) return;

    const lengthValue = btn.getAttribute("data-length");
    const lengthSelect = $("spotLength");
    if (!lengthSelect) return;

    lengthSelect.value = lengthValue;
  });

  // =========================================================
  // 2) FORM SUBMISSION → APPS SCRIPT
  // =========================================================
  const form = document.querySelector(".request-spot form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = $("spotName")?.value.trim() || "";
    const phone = $("spotPhone")?.value.trim() || "";
    const email = $("spotEmail")?.value.trim() || "";
    const type = $("spotType")?.value.trim() || "";
    const length = $("spotLength")?.value || "";
    const notes = $("spotNotes")?.value.trim() || "";

    if (!name || !phone || !type || !length) {
      showMessage(
        form,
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

      if (!res.ok) throw new Error(`HTTP ${res.status}: ${raw}`);

      // Apps Script should return: {"ok":true}
      if (!data || data.ok !== true) throw new Error(`Bad response: ${raw}`);

      form.reset();
      showMessage(form, "Request sent! We’ll contact you soon to confirm availability.", "success");
    } catch (err) {
      console.error("Request a Spot error:", err);
      showMessage(form, "Sorry — something went wrong. Please try again, or call us.", "error");
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    }
  });
})();



// Local Only
// (() => {
//   const ENDPOINT_URL =
//     "https://script.google.com/macros/s/AKfycbwW-5zjpDxwz4JKTPiNeetN1axZ9uL8HQedmC0auySf6fSsc3CBTP1BaT3M8Xa0eCFv/exec";

//   // Detect local dev (Live Server)
//   const IS_LOCAL =
//     location.hostname === "127.0.0.1" ||
//     location.hostname === "localhost" ||
//     location.protocol === "file:";

//   // =========================================================
//   // 1) AUTO-FILL "Approx Length" based on which card was clicked
//   // =========================================================
//   document.addEventListener("click", function (e) {
//     const btn = e.target.closest(".js-request");
//     if (!btn) return;

//     const lengthValue = btn.getAttribute("data-length");
//     const lengthSelect = document.getElementById("spotLength");

//     if (!lengthSelect) {
//       alert('Missing select with id="spotLength"');
//       return;
//     }

//     lengthSelect.value = lengthValue;

//     // If the value didn't stick, the option values don't match
//     if (lengthSelect.value !== lengthValue) {
//       alert("Length option values do not match: " + lengthValue);
//       return;
//     }
//   });

//   // =========================================================
//   // 2) FORM SUBMISSION → APPS SCRIPT (EMAIL)
//   // =========================================================
//   const form = document.querySelector(".request-spot form");
//   if (!form) return;

//   function showMessage(msg, type = "success") {
//     let el = form.querySelector(".js-form-msg");
//     if (!el) {
//       el = document.createElement("div");
//       el.className = "js-form-msg mt-3";
//       form.appendChild(el);
//     }

//     el.className =
//       "js-form-msg mt-3 alert " +
//       (type === "success" ? "alert-success" : "alert-danger");

//     el.textContent = msg;
//   }

//   form.addEventListener("submit", async (e) => {
//     e.preventDefault();

//     const name = document.getElementById("spotName")?.value.trim() || "";
//     const phone = document.getElementById("spotPhone")?.value.trim() || "";
//     const email = document.getElementById("spotEmail")?.value.trim() || "";
//     const type = document.getElementById("spotType")?.value.trim() || "";
//     const length = document.getElementById("spotLength")?.value || "";
//     const notes = document.getElementById("spotNotes")?.value.trim() || "";

//     if (!name || !phone || !type || !length) {
//       showMessage(
//         "Please fill out Full Name, Phone, Vehicle Type, and Approx Length.",
//         "error"
//       );
//       return;
//     }

//     const payload = {
//       kind: "request",
//       name,
//       phone,
//       email,
//       type,
//       length,
//       notes,
//       source: window.location.href,
//     };

//     const submitBtn = form.querySelector('button[type="submit"]');
//     const originalText = submitBtn ? submitBtn.textContent : "Send Request";

//     if (submitBtn) {
//       submitBtn.disabled = true;
//       submitBtn.textContent = "Sending…";
//     }

//     try {
//       // LOCAL: use no-cors to avoid "Failed to fetch" from localhost
//       if (IS_LOCAL) {
//         await fetch(ENDPOINT_URL, {
//           method: "POST",
//           mode: "no-cors",
//           headers: { "Content-Type": "text/plain;charset=utf-8" },
//           body: JSON.stringify(payload),
//         });

//         // Can't read response in no-cors mode — assume success if no exception
//         form.reset();
//         showMessage(
//           "Request sent! (Local test mode) Check your inbox to confirm it arrived.",
//           "success"
//         );
//         return;
//       }

//       // PRODUCTION: normal fetch, read JSON response
//       const res = await fetch(ENDPOINT_URL, {
//         method: "POST",
//         headers: { "Content-Type": "text/plain;charset=utf-8" },
//         body: JSON.stringify(payload),
//       });

//       const raw = await res.text();
//       let data = null;
//       try {
//         data = JSON.parse(raw);
//       } catch (_) {}

//       if (!res.ok) {
//         throw new Error(`HTTP ${res.status}: ${raw.slice(0, 180)}`);
//       }

//       if (!data || data.ok !== true) {
//         throw new Error(`Bad response: ${raw.slice(0, 180)}`);
//       }

//       form.reset();
//       showMessage("Request sent! We’ll contact you soon to confirm availability.", "success");
//     } catch (err) {
//       console.error(err);
//       showMessage(
//         "Sorry — something went wrong. Please try again, or call us.",
//         "error"
//       );
//     } finally {
//       if (submitBtn) {
//         submitBtn.disabled = false;
//         submitBtn.textContent = originalText;
//       }
//     }
//   });
// })();
