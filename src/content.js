// content.js — injected on every page, checks if domain is blocked

const DEFAULT_MESSAGE = "Scroll bloccato su questo sito 🚫";

let overlayEl = null;
let hideTimer = null;
let scrollMessage = DEFAULT_MESSAGE;
let overlayEnabled = true;

function blockScroll(e) {
  e.preventDefault();
  e.stopPropagation();
  showOverlay();
  return false;
}

function blockKeys(e) {
  const scrollKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "PageUp", "PageDown", "Home", "End"];
  if (scrollKeys.includes(e.key)) {
    e.preventDefault();
    e.stopPropagation();
    showOverlay();
    return false;
  }
}

function getHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

// ── Overlay ───────────────────────────────────────────────

function ensureOverlay() {
  if (overlayEl) return overlayEl;

  overlayEl = document.createElement("div");
  overlayEl.id = "scroll-blocker-overlay";

  Object.assign(overlayEl.style, {
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    zIndex: "2147483647",
    padding: "32px 56px",
    maxWidth: "85vw",
    background: "rgba(15, 15, 15, 0.94)",
    color: "#fff",
    font: "700 32px/1.35 -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    textAlign: "center",
    borderRadius: "18px",
    boxShadow: "0 12px 48px rgba(0, 0, 0, 0.55)",
    border: "2px solid rgba(230, 57, 70, 0.7)",
    pointerEvents: "none",
    opacity: "0",
    transition: "opacity 0.25s ease",
  });

  const parent = document.body || document.documentElement;
  parent.appendChild(overlayEl);
  return overlayEl;
}

function showOverlay() {
  if (!overlayEnabled) return;

  const el = ensureOverlay();
  el.textContent = scrollMessage;

  // fade in (or stay visible) and reset the fade-out timer on each attempt
  if (hideTimer) clearTimeout(hideTimer);
  el.style.opacity = "1";

  hideTimer = setTimeout(() => {
    el.style.opacity = "0";
  }, 600);
}

// ── Init ──────────────────────────────────────────────────

function checkAndBlock() {
  chrome.storage.sync.get(["blockedDomains", "enabled", "scrollMessage", "showOverlay"], (data) => {
    const enabled = data.enabled !== false; // default true
    const blockedDomains = data.blockedDomains || [];
    const currentHost = getHostname(window.location.href);
    scrollMessage = (data.scrollMessage || "").trim() || DEFAULT_MESSAGE;
    overlayEnabled = data.showOverlay !== false; // default true

    const isBlocked = enabled && blockedDomains.some(d => {
      const clean = d.replace(/^www\./, "");
      return currentHost === clean || currentHost.endsWith("." + clean);
    });

    if (isBlocked) {
      window.addEventListener("wheel", blockScroll, { passive: false, capture: true });
      window.addEventListener("touchmove", blockScroll, { passive: false, capture: true });
      window.addEventListener("keydown", blockKeys, { capture: true });
      document.documentElement.style.overflow = "hidden";
    }
  });
}

checkAndBlock();

// React to storage changes while the page is open.
chrome.storage.onChanged.addListener((changes) => {
  // Message text and overlay on/off can be applied live, no reload needed.
  if (changes.scrollMessage) {
    scrollMessage = (changes.scrollMessage.newValue || "").trim() || DEFAULT_MESSAGE;
  }
  if (changes.showOverlay) {
    overlayEnabled = changes.showOverlay.newValue !== false;
  }
  // Only enabling/disabling blocking or editing the domain list needs a fresh start.
  if (changes.enabled || changes.blockedDomains) {
    window.location.reload();
  }
});
