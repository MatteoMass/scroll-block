// background.js — service worker
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    chrome.storage.sync.set({
      blockedDomains: [],
      enabled: true,
      scrollMessage: "Scroll blocked on this site 🚫",
      showOverlay: true
    });
  }
});
