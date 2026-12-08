# Riff — Roadmap

Riff is a general-purpose JavaScript playground: paste any snippet, run it, read the result. It is not tied to one topic, library or language feature.

**North star:** a single-file JavaScript playground that needs no build, no network and no account — it opens instantly, works offline, and gives better feedback than a plain console dump.

**Positioning:**

- **For:** quick experiments, interview prep, teaching a concept, debugging a tricky promise chain, trying a one-liner on a locked-down or air-gapped machine.
- **Not:** a full IDE, a cloud notebook, or a replacement for DevTools when you need breakpoints and network inspection.
- **The constraint is the product:** one file, zero dependencies, offline, no sign-up. Do not trade it away for features.

Feedback quality is where Riff can be better than `textarea + eval`: a real inspector instead of flattened strings, timing and execution phases, shareable links. All of it stays general-purpose.

## How to use this file

- Work top-down. Finish the current phase before starting the next one, unless the maintainer says otherwise.
- Pick the next unchecked item, implement it, verify its acceptance criteria, then tick the box in the same change.
- Keep the app in a single `index.html` with no build step and no runtime dependencies.
- If a decision changes the plan, edit this file instead of leaving stale items behind.
- When an item is too large for one change, split it into smaller checkboxes rather than half-finishing it.

---

## Phase 1 — Safe and presentable

The goal of this phase is that the public page survives real users and looks intentional when shared.

### Runtime safety

- [x] **Run snippets in a Web Worker with a hard timeout.**
  - Acceptance: `while (true) {}` does not freeze the page; execution is terminated after ~3 s with a clear message.
  - Acceptance: a `Stop` button appears while a snippet is running and actually stops it.
  - Keep browser semantics: microtasks, timers, `queueMicrotask`, top-level `await`, `fetch`.
  - DOM access moves behind an explicit "DOM mode" (iframe) opt-in, or is documented as unavailable.

- [x] **Cap console output and batch rendering.**
  - Limit the console to 1000 lines; when exceeded, show `output truncated: N lines dropped`.
  - Append DOM nodes in batches on `requestAnimationFrame`, not one node per message.
  - Acceptance: `for (;;) console.log(1)` keeps the tab responsive and the console bounded.

### Sharing and distribution

- [x] **Shareable links.**
  - Encode the snippet into `location.hash` using `CompressionStream('deflate-raw')` + base64url.
  - Acceptance: "Copy link" produces a URL that restores the exact code in a new tab, with no server involved.
  - Acceptance: restoring a link does not overwrite the local buffer until the user runs or edits.

- [x] **Move deployment from GitHub Pages to Vercel.**
  - Project settings: framework preset "Other", no build command, output directory is the repository root; production branch is `main`.
  - Add `.vercelignore` so docs, launcher scripts and workflows are not published (`README*`, `ROADMAP.md`, `AGENTS.md`, `run.sh`, `riff.desktop`, `.github/`).
  - Add `vercel.json` only if a concrete setting requires it; a plain static `index.html` needs no build.
  - Remove `.github/workflows/pages.yml` and disable Pages in repository settings.
  - Update both READMEs: deployment section, tech-stack table, badges and the live URL. Replace the GitHub Pages badge with a Vercel one.
  - Acceptance: the production URL serves `index.html`; `/README.md` and `/ROADMAP.md` return 404.
  - Acceptance: pushing a branch produces a Vercel preview deployment.
  - Acceptance: no GitHub Pages workflow or Pages dependency remains.

- [x] **Portable local launcher.**
  - Remove absolute `/home/...` paths from `run.sh` and `riff.desktop`; resolve the script directory instead.
  - Acceptance: cloning the repo and running the launcher works on another machine and another user.

- [x] **Clean up leftover scratch files.**
  - `assets/test.js` was an untracked debugging leftover; it has been deleted and its `.vercelignore` entry removed.
  - Acceptance: nothing untracked or scratch-like is shipped; the deploy has no stray files.

### First impression

- [x] **Fix document metadata.**
  - `<html lang="en">` to match the UI language.
  - Add `description`, `og:title`, `og:description`, `og:image`, `twitter:card`.
  - Acceptance: pasting the live URL into a chat renders a meaningful preview card.

- [x] **Improve value inspection.**
  - Render `Promise` as `Promise {<pending>}` / `{<fulfilled>: ...}` / `{<rejected>: ...}`.
  - Handle `WeakMap`, `WeakSet` and other common cases that currently print `{}`.
  - Acceptance: the async sample no longer shows misleading empty objects.

- [x] **Add a smoke test in CI.**
  - One Playwright test: type code, run, assert the exact console order; assert a thrown error maps to the right line.
  - Add the job to GitHub Actions, separate from deployment (tests stay on GitHub, hosting moves to Vercel).
  - Acceptance: a broken console or run pipeline fails CI.

---

## Phase 2 — Useful every day

- [x] **Run history.**
  - Keep the last 20 run snapshots in `localStorage`; restore any of them with one click.
  - Acceptance: after a reload, previous runs are still restorable.

- [x] **Real object inspector.**
  - Collapsible nodes instead of flattened strings, with per-value copy.
  - Table view for arrays of objects.
  - Acceptance: a 200-key object can be explored without dumping it as one long line.

- [x] **Named snippets.**
  - Save/rename/delete snippets locally, separate from the current buffer.
  - Acceptance: snippets survive reload and can be opened without touching the last buffer.

- [ ] **Curated examples.**
  - Deferred by the maintainer on 2026-12-08; confirm before picking this up.
  - 8–10 general snippets with a one-line "what to notice": promise chains, closures, array methods, `fetch` + `AbortController`, debounce, regex named groups, generators, `Intl`, `structuredClone`, microtask ordering.
  - Acceptance: examples are reachable from the UI and double as onboarding.

- [x] **Export.**
  - Download the buffer as `.js`; copy the console output as text.
  - Acceptance: no server round-trip, no extra permissions.

- [x] **Installable and offline.**
  - Add a web app manifest and a service worker that caches the shell.
  - Acceptance: after the first visit, the app loads with the network disabled and can be installed.

- [x] **Small-screen behaviour.**
  - The toolbar wraps instead of shrinking its labels, the keyboard tip is hidden below 900 px, the editor uses 16 px text so mobile Safari does not zoom, and the splitter drags with pointer events (mouse or touch).
  - Acceptance: no unreachable controls or broken scrolling on a 390 px viewport; `tests/mobile.spec.js` covers the toolbar, dialogs, console scroll and splitter.

---

## Phase 3 — Depth, not a niche

These features make the feedback loop richer. They are optional modes, not the identity of the product: the default experience must stay a general-purpose JavaScript playground.

- [ ] **Optional execution insight.**
  - Add a toggle that tags console lines with `sync` / `microtask` / `timer` / `interval` / `raf` and `+N ms` since run start.
  - Implementation: wrap `queueMicrotask`, `Promise.prototype.then`, `setTimeout`, `setInterval`, `requestAnimationFrame` and set a phase flag for the duration of each callback.
  - Acceptance: with the toggle off, the UI and output are exactly as they are today.
  - Acceptance: with it on, the sample snippet renders phases that match the real execution order.

- [ ] **Timeline view inside the insight mode.**
  - Lanes per phase, one dot per log, positioned by timestamp.
  - On hover, show what scheduled the callback (`.then` at line 7, `setTimeout` at line 9).
  - Acceptance: ordering is readable at a glance, and each async line can be traced to an editor line.

- [ ] **Presentation.**
  - Replace the static README screenshot with a 10-second GIF of the core loop: type, run, inspect.
  - Rewrite the README around "Why / For whom / What it isn't", with a short honest comparison to DevTools, CodePen and RunJS.
  - Acceptance: a reader understands what Riff is and is not in under 30 seconds, without being told it is about one topic.

---

## Non-goals

Do not add these without an explicit decision to change the project's identity:

- accounts, backend, database, cloud sync;
- React, Vite, Monaco, TypeScript build step, npm runtime dependencies;
- making Riff a course, a single-topic teaching tool, or a plugin platform;
- features that only exist to lengthen the feature list.

The single-file, no-build, offline, zero-dependency nature is the product. Protect it.

## Definition of done for a public launch

- Phase 1 complete, including the Vercel migration.
- The demo GIF shows a normal snippet being written, run and inspected.
- CI is green, including the smoke test.
- The live page has a working preview card and a share link round-trip.
- README explains the niche and what the project deliberately does not do.
