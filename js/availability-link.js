(function () {
  const form = document.getElementById("findSpotForm");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const length = form.querySelector('[name="length"]').value;
    const type = form.querySelector('[name="type"]').value.trim();

    // Save selections for Availability page
    sessionStorage.setItem("iw_length", length);
    sessionStorage.setItem("iw_type", type);

    // Go to Request a Spot section
    window.location.href = "availability.html#reserve";
  });
})();

(function () {
  const length = sessionStorage.getItem("iw_length");
  const type = sessionStorage.getItem("iw_type");

  const lengthSelect = document.getElementById("spotLength");
  const typeInput = document.getElementById("spotType");

  if (length && lengthSelect) lengthSelect.value = length;
  if (type && typeInput) typeInput.value = type;

  // Clear after filling (prevents old values sticking around)
  sessionStorage.removeItem("iw_length");
  sessionStorage.removeItem("iw_type");
})();
