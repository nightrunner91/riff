# <p align="center"><img src="assets/icon.svg" width="24"> Riff</p>

<p align="center">
  <strong>A JavaScript playground in one HTML file.</strong>
</p>

<p align="center">
  <img src="assets/preview.png" alt="Riff playground with a snippet and its console output">
</p>

<p align="center">
  <strong><img src="https://flagcdn.com/w20/us.png" width="20"> English</strong> | <a href="README.ru.md"><img src="https://flagcdn.com/w20/ru.png" width="20"> Russian</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-1.3.0-blue?style=for-the-badge" alt="Version">
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License">
  <img src="https://img.shields.io/badge/Vanilla_JS-f7df1e?style=for-the-badge&logo=javascript&logoColor=000" alt="Vanilla JS">
  <img src="https://img.shields.io/badge/Web_Worker-ff6b35?style=for-the-badge" alt="Web Worker">
  <img src="https://img.shields.io/badge/Offline-6da55f?style=for-the-badge" alt="Offline">
  <img src="https://img.shields.io/badge/Tests-Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white" alt="Tests">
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
  - [Shortcuts](#shortcuts)
- [How It Works](#how-it-works)
- [Development](#development)
  - [Running Tests](#running-tests)
- [Contributing](#contributing)
- [License](#license)

## Project Overview

Riff is a small browser-based JavaScript playground: an editor on top, a console below, and nothing else in the way. Write a snippet, press `Run` or `Ctrl+Enter`, and read the result. No DevTools, build step, backend or account.

The whole app is a single `index.html` with no runtime dependencies. Snippets run in a disposable Web Worker, the workspace stays in `localStorage`, and the service worker keeps the shell available offline. The live version is at [riff-nine-beta.vercel.app](https://riff-nine-beta.vercel.app/).

## Features

- **Editor and console** — syntax highlighting without an editor dependency, code above and output below.
- **Safe execution** — a fresh Web Worker for every run, a 3-second limit and a `Stop` button.
- **Readable output** — collapsible objects, table view, run time and error lines linked to the editor.
- **Local workspace** — the buffer, split position, last 20 runs and named snippets survive reloads.
- **Sharing and export** — compressed `#code=` links, `.js` download and console copy.
- **Installable and offline** — the app reopens without a network.
- **One file, zero dependencies** — `index.html` is the whole app.

## Tech Stack

| Layer | Choice |
|---|---|
| App | One `index.html` with vanilla HTML, CSS and JavaScript |
| Execution | A Blob Web Worker per run with a `postMessage` protocol |
| Editor | A `<textarea>` layered over a highlighted `<pre>` |
| Storage | `localStorage` for the buffer, split, history and snippets |
| Sharing | `CompressionStream('deflate-raw')` plus base64url in the URL fragment |
| Offline | Web app manifest and a service worker shell cache |
| Tests | Playwright with Chromium and Node.js 18+ |

## Project Structure

```text
.
├── index.html              # the whole app: markup, styles, editor, worker source
├── manifest.webmanifest    # installable app metadata and icons
├── sw.js                   # service worker that caches the app shell
├── assets/                 # icons, preview image and social card
├── tests/                  # Playwright suite and a dependency-free test server
├── run.sh                  # launcher for a standalone browser window
├── riff.desktop            # desktop entry for the launcher
├── package.json            # test-only dependencies and scripts
├── .github/workflows/      # CI tests and tag-based releases
├── README.md               # English documentation
└── README.ru.md            # Russian documentation
```

## Getting Started

### Prerequisites

To use Riff you only need a current Chromium, Firefox or Safari. There is no install step and no Node.js requirement for the app itself.

Node.js 18+ is needed only for the test suite, and any Chromium-based browser works with the optional standalone launcher.

### Installation

Riff has no build step, so cloning the repository is enough:

```bash
git clone https://github.com/nightrunner91/riff.git
cd riff
```

### Quick Start

Open `index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. The page needs no network access after the first visit.

To run Riff as a standalone window without tabs or an address bar:

```bash
./run.sh
```

The launcher finds a Chromium-based browser on `PATH`; set `RIFF_BROWSER` to choose a different command.

## Usage

1. Open the [live app](https://riff-nine-beta.vercel.app/) or your local copy.
2. Write JavaScript in the editor.
3. Press `Run` or `Ctrl+Enter` (`Cmd+Enter` on macOS).
4. Read the output below; click a collapsed value to inspect it.

The `⋯` menu in the top bar holds `Copy link`, `History`, `Snippets` and `Export`. The console is cleared before each run; `Clear` empties it without touching the code, and `Reset` asks for confirmation before wiping both the editor and the console.

### Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl`/`Cmd` + `Enter` | Run |
| `Ctrl`/`Cmd` + `/` | Toggle `//` |
| `Esc` | Stop a run, or leave the editor when idle |
| `Tab` / `Shift` + `Tab` | Indent / outdent |
| `Enter` | Auto-indent and open blocks |

## How It Works

Every run builds a new Web Worker from a Blob URL and sends it the source as a string. The worker has no access to the page DOM, its `localStorage` or its variables; results travel back over `postMessage`. A run is terminated after 3 seconds, and the `Stop` button terminates it early.

The console keeps at most 1000 lines, appends nodes in batches and reports how many lines were dropped. The inspector renders objects and arrays as collapsible nodes, offers a table view for arrays of objects, and links thrown errors to the editor line that raised them.

Nothing leaves the browser. The workspace uses four keys:

| Key | Contents |
|---|---|
| `riff.code` | Current editor buffer |
| `riff.split` | Editor and console split position |
| `riff.history` | Last 20 runs, with per-snapshot line and character caps |
| `riff.snippets` | Up to 100 named snippets |

Share links compress the snippet with `CompressionStream('deflate-raw')`, encode it as base64url and put it in `location.hash`. A fragment is never sent to a server.

## Development

There is no build tool and no runtime dependency to install. Edit `index.html` and reload the page. Keep the app in one file, keep user code inside the Web Worker, and keep new runtime dependencies out.

The test suite is the only npm consumer:

```bash
npm ci
npx playwright install chromium
npm test
```

### Running Tests

`npm test` starts the small static server from `tests/server.js` and runs the Playwright specs in Chromium. The suite covers the run pipeline and console order, error mapping, history, the object inspector, snippets, export, the installable shell and the small-screen layout.

CI runs the same command on Node.js 20 and uploads the Playwright report when a job fails.

## Contributing

Keep changes focused: one feature or fix per change, tests green, and `README.md` updated together with `README.ru.md` when behaviour or usage changes.

The single-file, no-build, offline, zero-dependency nature is the product. Changes that trade it away for a feature need an explicit decision first.

## License

This project is licensed under the [MIT License](LICENSE).

---

<p align="center">
  Built with ❤ by <a href="https://t.me/nightrunner91">nightrunner91</a>
</p>
