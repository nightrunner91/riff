# <p align="center">Riff</p>

<p align="center">
  <strong>A JavaScript playground in one HTML file.</strong>
</p>

<p align="center">
  <img src="assets/preview.png" alt="Riff preview">
</p>

<p align="center">
  <strong><img src="https://flagcdn.com/w20/us.png" width="20"> English</strong> | <a href="README.ru.md"><img src="https://flagcdn.com/w20/ru.png" width="20"> Russian</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-1.3.0-blue?style=for-the-badge" alt="Version">
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License">
  <img src="https://img.shields.io/badge/Runtime-Browser-6da55f?style=for-the-badge" alt="Runtime">
</p>

Riff is a small browser-based JavaScript playground. Write a snippet, press `Run` or `Ctrl+Enter`, and read the result in the console below. No DevTools, build step, backend or account.

The live version is at [riff-nine-beta.vercel.app](https://riff-nine-beta.vercel.app/).

## Features

- **Editor and console** — code above, output below.
- **Safe execution** — a fresh Web Worker for every run, a 3-second limit and a `Stop` button.
- **Readable output** — collapsible objects, tables, run time and error lines linked to the editor.
- **Local workspace** — the buffer, last 20 runs and named snippets survive reloads.
- **Sharing and export** — compressed `#code=` links, `.js` download and console copy.
- **Installable and offline** — the app reopens without a network.
- **One file, zero dependencies** — `index.html` is the whole app.

## Usage

1. Open the [live app](https://riff-nine-beta.vercel.app/).
2. Write JavaScript in the editor.
3. Press `Run` or `Ctrl+Enter` (`Cmd+Enter` on macOS).
4. Read the output below.

The `⋯` menu in the top bar holds `Copy link`, `History`, `Snippets` and `Export`. The console is cleared before each run; `Clear` empties it without touching the code.

## Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl`/`Cmd` + `Enter` | Run |
| `Ctrl`/`Cmd` + `/` | Toggle `//` |
| `Esc` | Stop a run, or leave the editor when idle |
| `Tab` / `Shift` + `Tab` | Indent / outdent |
| `Enter` | Auto-indent and open blocks |

## Run locally

Open `index.html` directly, or serve the folder:

```bash
git clone https://github.com/nightrunner91/riff.git
cd riff
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

Tests are optional and need Node.js 18+:

```bash
npm ci
npx playwright install chromium
npm test
```

## Deploy

The site is static: `index.html`, `manifest.webmanifest`, `sw.js` and `assets/`. Push to `main` and Vercel publishes it; there is no build command or environment variable.

To publish a GitHub Release, tag the commit:

```bash
git tag v1.3.0
git push origin v1.3.0
```

## License

[MIT](LICENSE).
