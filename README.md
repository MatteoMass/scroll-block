# Simple Scroll Blocker

A lightweight Chrome (Manifest V3) extension that blocks scrolling on the domains
you choose. When you try to scroll a blocked page, a customizable message fades in
over the site and fades back out — a gentle reminder to stay focused.

## Features

- **Per-domain blocking** — add any site to the block list (manually or with one
  click for the current tab). Subdomains of a blocked domain are blocked too.
- **Global on/off toggle** — pause all blocking without losing your list.
- **Fade in / fade out overlay** — attempting to scroll (wheel, touch, or keyboard)
  on a blocked page shows a large on-screen message that fades in and then out.
- **Customizable message** — edit the overlay text from the popup; leaving it empty
  falls back to the default.
- **Overlay toggle** — turn the on-scroll message on or off from settings (scrolling
  stays blocked either way).

## Project structure

```
scroll-block/
├── manifest.json          # Extension manifest (MV3)
├── icons/                 # Toolbar / store icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── src/
    ├── background.js       # Service worker — seeds default settings on install
    ├── content.js          # Injected on every page — blocks scroll + shows overlay
    └── popup/
        ├── popup.html      # Popup UI
        └── popup.js        # Popup logic (domain list, toggle, message)
```

## Installation (development)

1. Open `chrome://extensions` in Chrome.
2. Enable **Developer mode** (top-right).
3. Click **Load unpacked** and select this project folder.
4. The Simple Scroll Blocker icon appears in the toolbar.

## Usage

1. Click the toolbar icon to open the popup.
2. Add a domain:
   - Click **+ Aggiungi** to block the site in the current tab, or
   - Type a domain (e.g. `esempio.com`) and press **Aggiungi** / Enter.
3. Use the toggle in the header to turn blocking on or off globally.
4. Under **Messaggio in sovraimpressione**, type the text you want shown when you
   try to scroll a blocked page. It saves automatically.
5. Under **Impostazioni**, toggle **Mostra messaggio durante lo scroll** to enable
   or disable the centered overlay message (blocking stays active regardless).
6. Remove a domain with the **✕** button next to it.

## How it works

- `content.js` runs at `document_start` on every page. It reads the block list and
  settings from `chrome.storage.sync`. If the current host matches a blocked domain,
  it attaches capture-phase listeners for `wheel`, `touchmove`, and scroll keys,
  prevents the default action, and locks `overflow: hidden`.
- Each blocked scroll attempt triggers the overlay: a fixed, centered element whose
  opacity transitions from 0 → 1 → 0. Repeated attempts keep it visible and reset
  the fade-out timer.
- Changes to the custom message apply live; toggling the extension or editing the
  domain list reloads open tabs so the rules take effect immediately.

## Settings (`chrome.storage.sync`)

| Key             | Type       | Default                              | Description                          |
| --------------- | ---------- | ------------------------------------ | ------------------------------------ |
| `enabled`       | `boolean`  | `true`                               | Master on/off switch.                |
| `blockedDomains`| `string[]` | `[]`                                 | Domains where scrolling is blocked.  |
| `scrollMessage` | `string`   | `"Scroll bloccato su questo sito 🚫"`| Overlay text shown on scroll attempt.|
| `showOverlay`   | `boolean`  | `true`                               | Show the centered message on scroll. |

## License

See [LICENSE](LICENSE).
