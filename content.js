// content.js

(() => {
  console.log("[YT Ad Skipper] Loaded");

  let extensionEnabled = true;

  // --------------------------------------------------
  // Load initial toggle state
  // --------------------------------------------------
  chrome.storage.sync.get(["enabled"], (result) => {
    extensionEnabled = result.enabled ?? true;
    console.log("[YT Ad Skipper] Enabled:", extensionEnabled);
  });

  // --------------------------------------------------
  // Listen for toggle changes in real time
  // --------------------------------------------------
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && changes.enabled) {
      extensionEnabled = changes.enabled.newValue;
      console.log("[YT Ad Skipper] Toggled:", extensionEnabled);
    }
  });

  // --------------------------------------------------
  // Core Ad Skip Logic
  // --------------------------------------------------
  function skipAds() {
    if (!extensionEnabled) return;

    try {
      const player = document.querySelector(".html5-video-player");

      if (!player) return;

      const isAdShowing = player.classList.contains("ad-showing");

      if (!isAdShowing) return;

      console.log("[YT Ad Skipper] Ad detected");

      // ------------------------------------------------
      // 1. Click Skip Button
      // ------------------------------------------------
      const skipButton =
        document.querySelector(".ytp-ad-skip-button") ||
        document.querySelector(".ytp-ad-skip-button-modern");

      if (skipButton) {
        console.log("[YT Ad Skipper] Clicking skip button");
        skipButton.click();
      }

      // ------------------------------------------------
      // 2. Skip Non-Skippable Ads
      // ------------------------------------------------
      const video = document.querySelector("video");

      if (video && video.duration && !isNaN(video.duration)) {
        console.log("[YT Ad Skipper] Fast-forwarding ad");

        // Use duration - 0.1 for reliability; exact end can stall
        video.currentTime = video.duration - 0.1;
      }

      // ------------------------------------------------
      // 3. Remove Overlay Ads
      // ------------------------------------------------
      const overlays = document.querySelectorAll(
        ".ytp-ad-overlay-container"
      );

      overlays.forEach((overlay) => {
        overlay.style.display = "none";
      });

      // ------------------------------------------------
      // 4. Hide Companion/Banner Ads (hide not remove,
      //    removing #player-ads can break the player)
      // ------------------------------------------------
      document.querySelectorAll(
        ".ytd-companion-slot-renderer, .ytp-ad-overlay-slot"
      ).forEach((ad) => (ad.style.display = "none"));

    } catch (err) {
      console.error("[YT Ad Skipper] Error:", err);
    }
  }

  // --------------------------------------------------
  // Run ad detection frequently
  // --------------------------------------------------
  setInterval(skipAds, 700);

  // --------------------------------------------------
  // Observe DOM changes — scoped to player only to
  // avoid firing on every DOM mutation site-wide
  // --------------------------------------------------
  const observer = new MutationObserver(() => {
    skipAds();
  });

  // Wait for player to exist before observing
  function attachObserver() {
    const player = document.querySelector("#movie_player");
    if (player) {
      observer.observe(player, { childList: true, subtree: true, attributes: true });
    } else {
      setTimeout(attachObserver, 1000);
    }
  }
  attachObserver();

  // --------------------------------------------------
  // Handle YouTube navigation events
  // --------------------------------------------------
  window.addEventListener("yt-navigate-finish", () => {
    console.log("[YT Ad Skipper] YouTube navigation detected");

    setTimeout(() => {
      skipAds();
    }, 1000);
  });
})();