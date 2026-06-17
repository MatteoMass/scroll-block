// content.js — injected on every page, checks if domain is blocked

function blockScroll(e) {
  e.preventDefault();
  e.stopPropagation();
  return false;
}

function blockKeys(e) {
  const scrollKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "PageUp", "PageDown", "Home", "End"];
  if (scrollKeys.includes(e.key)) {
    e.preventDefault();
    e.stopPropagation();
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

function checkAndBlock() {
  chrome.storage.sync.get(["blockedDomains", "enabled"], (data) => {
    const enabled = data.enabled !== false; // default true
    const blockedDomains = data.blockedDomains || [];
    const currentHost = getHostname(window.location.href);

    const isBlocked = enabled && blockedDomains.some(d => {
      const clean = d.replace(/^www\./, "");
      return currentHost === clean || currentHost.endsWith("." + clean);
    });

    if (isBlocked) {
      window.addEventListener("wheel", blockScroll, { passive: false, capture: true });
      window.addEventListener("keydown", blockKeys, { capture: true });
      document.documentElement.style.overflow = "hidden";
    }
  });
}

checkAndBlock();

// Re-check if storage changes while page is open
chrome.storage.onChanged.addListener(() => {
  window.location.reload();
});
