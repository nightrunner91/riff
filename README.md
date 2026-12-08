# <p align="center">Riff</p>

<p align="center">
  <strong>A focused JavaScript playground with an editor and an embedded console.</strong>
</p>

<p align="center">
  <img src="assets/preview.png" alt="Riff preview">
</p>

<p align="center">
  <strong><img src="https://flagcdn.com/w20/us.png" width="20"> English</strong> | <a href="README.ru.md"><img src="https://flagcdn.com/w20/ru.png" width="20"> Russian</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-1.2.0-blue?style=for-the-badge" alt="Version">
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License">
  <img src="https://img.shields.io/badge/Runtime-Browser-6da55f?style=for-the-badge" alt="Runtime">
  <img src="https://img.shields.io/badge/Hosting-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Hosting">
</p>

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Quick Start](#quick-start)
- [Usage](#usage)
- [Configuration](#configuration)
- [How It Works](#how-it-works)
- [Deployment](#deployment)
- [Development](#development)
- [Roadmap](#roadmap)
- [License](#license)

## Project Overview

Riff is a small browser-based JavaScript playground. The page has exactly two working areas: a code editor on top and an output console below. Write a snippet, press `Run` or `Ctrl+Enter`, and read the result without opening DevTools.

Riff is designed for one short feedback loop: change a line, run the code, and see what the browser actually does. Every run starts in a fresh Web Worker, so timers and pending tasks from the previous run do not leak into the next result.

The live version is available at [riff-nine-beta.vercel.app](https://riff-nine-beta.vercel.app/).

## Features

- **Editor and console in one page** — the UI includes a code editor above and a dedicated log panel below.
- **No DevTools required** — `console.log()`, `console.warn()`, `console.error()` and runtime errors appear in the built-in console.
- **Fresh event loop on every run** — a new Web Worker removes intervals, timers and pending tasks from the previous attempt.
- **Hard safety limit** — infinite loops and never-settling promises are terminated after 3 seconds with a clear message.
- **Stop button** — while a snippet is running, `Stop` terminates it immediately and the page stays responsive.
- **Browser JavaScript semantics** — microtasks, timers, `queueMicrotask`, top-level `await` and `fetch` (including relative URLs) run in a worker.
- **No DOM access** — `document`, `window` and browser UI APIs are unavailable inside the worker.
- **Collapsible object inspector** — objects, arrays, `Map` and `Set` open one level at a time instead of becoming one long line; every value has its own copy button, and arrays of records get a table view. `Promise` lines update to `{<fulfilled>}` or `{<rejected>}`, and `WeakMap`/`WeakSet` are labelled instead of printing `{}`.
- **Bounded output** — the console keeps the first 1000 lines and reports how many were dropped, so a runaway loop cannot flood the page.
- **Useful error locations** — stack frames are rewritten to `your-code:line:column`.
- **Keyboard-friendly editing** — run, comment, indent, outdent and auto-indent without leaving the editor.
- **Persistent local buffer** — the current code and editor/console split are saved in `localStorage`.
- **Run history** — the last 20 runs keep their code and output in `localStorage`; open `History` and click one to restore it, even after a reload.
- **Named snippets** — save the buffer under a name, then open, rename or delete it later. Snippets live in `localStorage` separately from the current buffer, so opening one does not overwrite the saved buffer until you edit or run it.
- **Export** — `Export` downloads the buffer as `snippet-YYYYMMDD-HHMMSS.js` through a Blob URL, or copies the console as plain text. Both actions stay in the tab: nothing is uploaded and no extra permission is requested.
- **Shareable links** — `Copy link` compresses the snippet into the URL fragment, so the exact code reopens in another tab with no server.
- **Installable and offline** — a web app manifest and a service worker cache the shell on the first visit, so the page reopens with the network disabled and the browser can install it as a standalone app.
- **Works on a phone** — the toolbar wraps instead of overflowing, the editor and console stay reachable down to a 390 px viewport, and the splitter can be dragged with touch.
- **Static and dependency-free** — the app itself is one HTML page; the manifest, service worker and icons are static files served next to it. No build step, backend or account.

## Tech Stack

| Area | Technology |
|---|---|
| UI | HTML, CSS and vanilla JavaScript |
| Code execution | Sandboxed Web Worker created from a Blob URL |
| Communication | `postMessage` |
| Persistence | Browser `localStorage` |
| Offline shell | Web app manifest + service worker (`sw.js`) |
| Testing | Playwright smoke tests in GitHub Actions |
| Hosting | Vercel (static, no build) |
| License | MIT |

## Project Structure

```text
riff/
├── index.html                  # Complete application
├── manifest.webmanifest        # Install metadata: name, icons, standalone display
├── sw.js                       # Service worker caching the shell for offline use
├── assets/
│   ├── icon.svg                # Riff icon
│   ├── icon-192.png            # Install icon, 192 px
│   ├── icon-512.png            # Install icon, 512 px
│   ├── icon-maskable-512.png   # Maskable install icon
│   ├── apple-touch-icon.png    # iOS home-screen icon
│   ├── preview.png             # README preview
│   └── og.png                  # Social preview card (Open Graph)
├── .github/workflows/
│   ├── release.yml             # GitHub Releases only, no deployment
│   └── test.yml                # Playwright smoke test on pushes and PRs
├── tests/
│   ├── server.js               # Dependency-free static server for the tests
│   ├── export.spec.js          # Blob download and console-output copy
│   ├── history.spec.js         # Run history restore and 20-run cap
│   ├── mobile.spec.js          # 390 px layout, dialogs and console scrolling
│   ├── pwa.spec.js             # Manifest, installability and offline reload
│   ├── snippets.spec.js        # Named snippet save, reload, rename and delete
│   └── smoke.spec.js           # Console order and error-line mapping
├── package.json                # Test-only dev dependencies
├── playwright.config.js        # Test runner configuration
├── .vercelignore               # Keeps docs and test tooling out of the site
├── run.sh                      # Optional local app-window launcher
├── riff.desktop                # Optional Linux desktop entry
├── README.md                   # English documentation
├── README.ru.md                # Russian documentation
├── ROADMAP.md                  # Phased plan for the project
├── AGENTS.md                   # Guidelines for coding agents
└── LICENSE                     # MIT license
```

## Getting Started

### Prerequisites

- A modern browser with JavaScript enabled.
- No Node.js, package manager or build tools are required to use the app.
- Node.js 18+ is needed only to run the test suite.

### Installation

No installation is needed for the hosted version. Open the [live Riff page](https://riff-nine-beta.vercel.app/) in a browser.

To work with the source locally:

```bash
git clone https://github.com/nightrunner91/riff.git
cd riff
```

### Quick Start

Open `index.html` directly or serve the repository with any static HTTP server:

```bash
xdg-open index.html
```

Linux users can also use the optional standalone-window launcher:

```bash
chmod +x run.sh
./run.sh
```

The launcher resolves `index.html` from its own location, so the clone can live anywhere and run under any user. It uses the first Chromium-based browser it finds (`brave`, `chromium`, `google-chrome` or `microsoft-edge`); set `RIFF_BROWSER=/path/to/browser` to pick another. `riff.desktop` finds `run.sh` the same way, so it works straight from the clone.

The launcher is a convenience for local use only. The primary version of Riff is the web page.

## Usage

1. Open the [live app](https://riff-nine-beta.vercel.app/).
2. Paste or write JavaScript in the editor.
3. Press `Run` or `Ctrl+Enter` (`Cmd+Enter` on macOS).
4. Read the output in the console below the editor.

The console is cleared before every run. Change the code and run it again to replace the previous result.

Every completed, stopped or timed-out run is kept in `History` with its code and output. The button shows how many runs are stored (up to 20); clicking an entry restores the snippet and its console lines without running anything. History is saved in `localStorage`, so it is still there after a reload.

`Snippets` keeps a separate local library. Save the current buffer under a name, then click an entry to load it, or use `Rename` and `Delete`. Saving under an existing name updates that snippet. Opening a snippet does not overwrite the saved buffer until you edit or run the code, so a reload brings back the buffer you had before.

Press `Copy link` to put the current snippet in the address bar as a compressed `#code=` fragment. Opening that URL in another browser restores the exact code without a server. The link does not overwrite the buffer saved in that browser until you edit or run the snippet there.

Open `Export` to take the work out of the browser. `Download .js` saves the current buffer as `snippet-YYYYMMDD-HHMMSS.js`; `Copy output` puts the console text on the clipboard. The copy uses the flat text form of each kept line, with the same truncation notice the console shows when it dropped lines. Neither action contacts a server; the file is a Blob URL and the clipboard call stays local.

After the first online visit the service worker caches the app shell. Reloading with the network disabled still opens the editor and runs snippets, and Chromium-based browsers offer to install Riff as a standalone window. Offline mode covers the app itself: the first visit must be online, and a snippet that calls `fetch` still needs a network. Opening `index.html` from `file://` skips the service worker, so the page works but cannot be installed.

Each run has a hard 3-second budget. A snippet that is still busy after that is stopped with an error message. While a run is active, `Run` is disabled and `Stop` is shown; press `Stop` to terminate the worker immediately.

On a phone the layout keeps working. The toolbar wraps onto a second row rather than pushing buttons off the screen, the keyboard tip is hidden, and the editor uses a larger font so mobile Safari does not zoom on focus. The console scrolls normally and every dialog opens fully inside the viewport. Riff is still designed for a keyboard and a larger screen: the editor is the place to do real work.

### Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl`/`Cmd` + `Enter` | Run the buffer |
| `Ctrl`/`Cmd` + `/` | Toggle `//` on the current line or selection |
| `Tab` | Indent by two spaces |
| `Shift` + `Tab` | Outdent |
| `Enter` | Auto-indent and open blocks between matching brackets |
| Drag the bar between panes | Resize the editor and console (mouse or touch) |

## Configuration

Riff has no configuration file or account system. It stores four values in the browser's `localStorage` for the current site origin:

| Key | Contents |
|---|---|
| `riff.code` | Last editor buffer |
| `riff.split` | Editor height in pixels |
| `riff.history` | Last 20 runs: code, output lines and timestamps |
| `riff.snippets` | Named snippets: id, name, code and save time (up to 100) |

The saved buffer, history and snippets belong to the browser profile and are not shared between users or devices. Clearing site data resets them.

## How It Works

1. `run()` clears the console and creates a fresh Web Worker from a Blob URL.
2. The worker patches `console.*` and sends formatted records to the page with `postMessage` in batches. Structured values also carry a capped tree, which the page renders as collapsible nodes and a table for arrays of records. A logged `Promise` is sent as a placeholder and patched once it settles, so the line ends up showing `{<fulfilled>: …}` or `{<rejected>: …}`.
3. The page appends log lines once per animation frame and stops at 1000 lines, showing how many lines were dropped.
4. User code runs inside an async wrapper, which enables top-level `await`.
5. Relative `fetch` paths are resolved against the page URL instead of the Blob URL.
6. Errors are formatted inside the worker and their stack frames are mapped back to editor lines.
7. The page terminates the worker after 3 seconds or when `Stop` is pressed; starting a new run also terminates the previous worker.
8. `Copy link` compresses the buffer with `CompressionStream('deflate-raw')`, encodes it as base64url and puts it in `location.hash`; opening the link decodes it in the page without contacting a server.
9. `Export` writes the buffer through `Blob` + `URL.createObjectURL`, and copies the console text through the clipboard API (with a hidden-textarea fallback). Both paths are local.
10. A service worker caches `index.html`, the manifest and the icons on the first visit. Navigation is network-first with a cache fallback; every other request, including a snippet's `fetch`, goes to the network untouched.

The worker cannot access the parent page, its DOM, `localStorage`, the clipboard or the user's filesystem. DOM APIs such as `document` and `window` do not exist inside the worker. The app itself is static; code is executed in the visitor's browser, not on a server.

## Deployment

The live site is hosted on Vercel and linked to this GitHub repository. A push to `main` publishes to production; any other branch or pull request gets a preview deployment with its own URL.

The project uses the **Other** framework preset with no build command and the repository root as the output directory. [`.vercelignore`](.vercelignore) keeps documentation, launcher files, workflows and test tooling out of the deployment, so `/README.md` and `/ROADMAP.md` return `404` on the live site.

`index.html`, `manifest.webmanifest`, `sw.js` and the icons in `assets/` are the whole site. The service worker is registered at the site root, and Vercel serves the files with the right content types and HTTPS, which the browser requires for service workers and installation. No extra Vercel setting is needed.

To deploy your own fork:

1. Import the repository in Vercel with the **Other** preset, no build command and the root directory as output.
2. Keep the production branch set to `main`.
3. Push to `main` for production, or to any branch for a preview URL.

No server, environment variables or build step is required. GitHub Actions is used for tests and releases only, not hosting.

## Development

Edit `index.html` and reload the page. There is no build step.

The smoke tests are the only part of the repository that uses npm. They open the page in Chromium, type a snippet, run it and check the console:

```bash
npm ci
npx playwright install chromium
npm test
```

The suite starts its own static server, so nothing else needs to be running. CI runs the same command in `.github/workflows/test.yml`; a broken console or run pipeline fails the job.

Before committing, manually check:

1. Run the event-loop example and compare the output order.
2. Run `while (true) {}` and confirm that the page stays responsive, `Stop` appears and a timeout message arrives after about 3 seconds.
3. Run an infinite `setInterval` and press `Stop`; confirm that output stops and `Stop` disappears.
4. Throw inside `setTimeout` and check that the reported line matches the editor.
5. Reload the page and confirm that the buffer is restored.
6. Run `for (;;) console.log(1)` and confirm that the page stays responsive while the console stops at 1000 lines and reports how many were dropped.
7. Press `Copy link`, open the URL in a new tab, and confirm that the exact code and any non-ASCII characters are restored.
8. Run a snippet, reload, open `History` and confirm that the run and its output come back with one click.
9. Log a 200-key object and confirm that it stays folded, expands on click, and that `console.table` renders a grid.
10. Save a snippet, reload, open it, and confirm that the previous buffer comes back after another reload until you edit or run the snippet.
11. Open `Export`, download the `.js` file and confirm that it matches the buffer; copy the output and confirm the text and truncation notice.
12. Load the page online, switch DevTools to offline and reload: the editor opens and a snippet runs. Confirm the browser offers to install Riff.
13. Open DevTools device mode at 390 px wide: every toolbar button is visible and clickable, nothing scrolls sideways, `History`, `Snippets` and `Export` fit, and the console scrolls.

## Roadmap

The next steps are tracked in [ROADMAP.md](ROADMAP.md). Curated examples are deferred by the maintainer for now. Riff stays a general-purpose playground; deeper execution insight is an optional mode, not the point of the project. Coding agents should treat that file as the source of truth and pick the next unchecked item in the current phase.

## License

This project is licensed under the [MIT License](LICENSE).

---

<p align="center">
  Built with ❤ by <a href="https://t.me/nightrunner91">nightrunner91</a>
</p>
