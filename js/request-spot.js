// Auto-fill "Approx Length" based on which card was clicked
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
