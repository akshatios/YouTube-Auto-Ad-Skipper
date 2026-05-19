// popup.js

const toggle = document.getElementById("toggle");
const statusText = document.getElementById("status");

// ------------------------------------------
// Load saved state
// ------------------------------------------
chrome.storage.sync.get(["enabled"], (result) => {
  const enabled = result.enabled ?? true;

  toggle.checked = enabled;
  updateUI(enabled);
});

// ------------------------------------------
// Handle toggle changes
// ------------------------------------------
toggle.addEventListener("change", () => {
  const enabled = toggle.checked;

  chrome.storage.sync.set({ enabled });

  updateUI(enabled);
});

// ------------------------------------------
// Update UI
// ------------------------------------------
function updateUI(enabled) {
  statusText.textContent = enabled ? "Enabled" : "Disabled";
}