// popup.js

const toggleEnabled = document.getElementById("toggle-enabled");
const toggleStatus  = document.getElementById("toggle-status");
const domainList    = document.getElementById("domain-list");
const emptyState    = document.getElementById("empty-state");
const inputDomain   = document.getElementById("input-domain");
const btnAddManual  = document.getElementById("btn-add-manual");
const btnAddCurrent = document.getElementById("btn-add-current");
const currentHostEl = document.getElementById("current-host-name");

let currentHost = null;

// ── Helpers ──────────────────────────────────────────────

function cleanDomain(raw) {
  try {
    const s = raw.trim().toLowerCase();
    const url = s.startsWith("http") ? s : "https://" + s;
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return raw.trim().toLowerCase().replace(/^www\./, "");
  }
}

function isValidDomain(d) {
  return /^[a-z0-9]+([\-\.][a-z0-9]+)*\.[a-z]{2,}$/.test(d);
}

// ── Render ────────────────────────────────────────────────

function renderList(domains) {
  domainList.innerHTML = "";

  if (domains.length === 0) {
    domainList.appendChild(emptyState);
    return;
  }

  domains.forEach(domain => {
    const li = document.createElement("li");

    const nameSpan = document.createElement("span");
    nameSpan.className = "domain-name";
    nameSpan.textContent = domain;

    const removeBtn = document.createElement("button");
    removeBtn.className = "btn-remove";
    removeBtn.title = "Rimuovi";
    removeBtn.innerHTML = "✕";
    removeBtn.addEventListener("click", () => removeDomain(domain));

    li.appendChild(nameSpan);
    li.appendChild(removeBtn);
    domainList.appendChild(li);
  });
}

function updateCurrentSiteButton(domains) {
  if (!currentHost) return;

  const isBlocked = domains.some(d => currentHost === d || currentHost.endsWith("." + d));

  btnAddCurrent.disabled = isBlocked;
  if (isBlocked) {
    btnAddCurrent.textContent = "Bloccato ✓";
    btnAddCurrent.classList.add("already-blocked");
  } else {
    btnAddCurrent.textContent = "+ Aggiungi";
    btnAddCurrent.classList.remove("already-blocked");
  }
}

// ── Storage ops ───────────────────────────────────────────

function load() {
  chrome.storage.sync.get(["blockedDomains", "enabled"], (data) => {
    const domains = data.blockedDomains || [];
    const enabled = data.enabled !== false;

    toggleEnabled.checked = enabled;
    toggleStatus.textContent = enabled ? "On" : "Off";

    renderList(domains);
    updateCurrentSiteButton(domains);
  });
}

function saveDomains(domains) {
  chrome.storage.sync.set({ blockedDomains: domains }, load);
}

function addDomain(raw) {
  const domain = cleanDomain(raw);
  if (!domain || !isValidDomain(domain)) {
    inputDomain.style.borderColor = "#e63946";
    setTimeout(() => inputDomain.style.borderColor = "", 1000);
    return;
  }

  chrome.storage.sync.get(["blockedDomains"], (data) => {
    const domains = data.blockedDomains || [];
    if (!domains.includes(domain)) {
      saveDomains([...domains, domain]);
    }
  });
}

function removeDomain(domain) {
  chrome.storage.sync.get(["blockedDomains"], (data) => {
    const domains = (data.blockedDomains || []).filter(d => d !== domain);
    saveDomains(domains);
  });
}

// ── Events ────────────────────────────────────────────────

toggleEnabled.addEventListener("change", () => {
  const enabled = toggleEnabled.checked;
  toggleStatus.textContent = enabled ? "On" : "Off";
  chrome.storage.sync.set({ enabled });
});

btnAddManual.addEventListener("click", () => {
  if (inputDomain.value.trim()) {
    addDomain(inputDomain.value);
    inputDomain.value = "";
  }
});

inputDomain.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && inputDomain.value.trim()) {
    addDomain(inputDomain.value);
    inputDomain.value = "";
  }
});

btnAddCurrent.addEventListener("click", () => {
  if (currentHost) addDomain(currentHost);
});

// ── Init: get current tab URL ─────────────────────────────

chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const tab = tabs[0];
  if (tab && tab.url) {
    try {
      currentHost = new URL(tab.url).hostname.replace(/^www\./, "");
      currentHostEl.textContent = currentHost;
      btnAddCurrent.disabled = false;
    } catch {
      currentHostEl.textContent = "—";
    }
  }
  load();
});
