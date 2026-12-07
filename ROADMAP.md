# Riff — Roadmap

This file is the working plan for making Riff a tool that is worth deploying and showing to people.

**North star:** a single-file JavaScript playground that needs no build, no network and no account, and that shows *how* the code runs — not just what it printed.

**Identity:** Riff is an event-loop microscope. Everything else stays small, fast and dependency-free. See [Non-goals](#non-goals) before adding anything.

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

- [ ] **Run snippets in a Web Worker with a hard timeout.**
  - Acceptance: `while (true) {}` does not freeze the page; execution is terminated after ~3 s with a clear message.
  - Acceptance: a `Stop` button appears while a snippet is running and actually stops it.
  - Keep browser semantics: microtasks, timers, `queueMicrotask`, top-level `await`, `fetch`.
  - DOM access moves behind an explicit "DOM mode" (iframe) opt-in, or is documented as unavailable.

- [ ] **Cap console output and batch rendering.**
  - Limit the console to 1000 lines; when exceeded, show `output truncated: N lines dropped`.
  - Append DOM nodes in batches on `requestAnimationFrame`, not one node per message.
  - Acceptance: `for (;;) console.log(1)` keeps the tab responsive and the console bounded.

### Sharing and distribution

- [ ] **Shareable links.**
  - Encode the snippet into `location.hash` using `CompressionStream('deflate-raw')` + base64url.
  - Acceptance: "Copy link" produces a URL that restores the exact code in a new tab, with no server involved.
  - Acceptance: restoring a link does not overwrite the local buffer until the user runs or edits.

- [ ] **Deploy only the site.**
  - Change the Pages artifact to `index.html`, `assets/icon.svg` and any PWA files.
  - Acceptance: the published site contains no `README*`, `run.sh`, `.github/`, `ROADMAP.md` or scratch files.

- [ ] **Portable local launcher.**
  - Remove absolute `/home/...` paths from `run.sh` and `riff.desktop`; resolve the script directory instead.
  - Acceptance: cloning the repo and running the launcher works on another machine and another user.

- [ ] **Clean up leftover scratch files.**
  - `assets/test.js` is untracked. Either turn it into a curated example or remove it; do not ship it by accident.

### First impression

- [ ] **Fix document metadata.**
  - `<html lang="en">` to match the UI language.
  - Add `description`, `og:title`, `og:description`, `og:image`, `twitter:card`.
  - Acceptance: pasting the live URL into a chat renders a meaningful preview card.

- [ ] **Improve value inspection.**
  - Render `Promise` as `Promise {<pending>}` / `{<fulfilled>: ...}` / `{<rejected>: ...}`.
  - Handle `WeakMap`, `WeakSet` and other common cases that currently print `{}`.
  - Acceptance: the async sample no longer shows misleading empty objects.

- [ ] **Add a smoke test in CI.**
  - One Playwright test: type code, run, assert the exact console order; assert a thrown error maps to the right line.
  - Add the job to GitHub Actions, separate from deployment.
  - Acceptance: a broken console or run pipeline fails CI.

---

## Phase 2 — Useful every day

- [ ] **Run history.**
  - Keep the last 20 run snapshots in `localStorage`; restore any of them with one click.
  - Acceptance: after a reload, previous runs are still restorable.

- [ ] **Real object inspector.**
  - Collapsible nodes instead of flattened strings, with per-value copy.
  - Table view for arrays of objects.
  - Acceptance: a 200-key object can be explored without dumping it as one long line.

- [ ] **Named snippets.**
  - Save/rename/delete snippets locally, separate from the current buffer.
  - Acceptance: snippets survive reload and can be opened without touching the last buffer.

- [ ] **Curated examples.**
  - 8–10 snippets with a one-line "what to notice": event-loop order, promise chains, closures, array methods, `fetch` + `AbortController`, debounce, regex named groups, generators, `Intl`, `structuredClone`.
  - Acceptance: examples are reachable from the UI and double as onboarding.

- [ ] **Export.**
  - Download the buffer as `.js`; copy the console output as text.
  - Acceptance: no server round-trip, no extra permissions.

- [ ] **Installable and offline.**
  - Add a web app manifest and a service worker that caches the shell.
  - Acceptance: after the first visit, the app loads with the network disabled and can be installed.

- [ ] **Small-screen behaviour.**
  - Either make the layout usable on phones or show an explicit "built for desktop" notice.
  - Acceptance: no unreachable controls or broken scrolling on a 390 px viewport.

---

## Phase 3 — The identity

This is the phase that makes Riff different from every other playground. Do not skip Phase 1 to get here.

- [ ] **Tag every console line with its phase.**
  - `sync` / `microtask` / `timer` / `interval` / `raf`, plus `+N ms` since run start.
  - Implementation: wrap `queueMicrotask`, `Promise.prototype.then`, `setTimeout`, `setInterval`, `requestAnimationFrame` and set a phase flag for the duration of each callback.
  - Acceptance: the sample snippet renders phases that match the real execution order.

- [ ] **Timeline view.**
  - Lanes per phase, one dot per log, positioned by timestamp.
  - Acceptance: ordering is readable at a glance without reading the text log.

- [ ] **Attribution.**
  - On hover, show what scheduled the callback (`.then` at line 7, `setTimeout` at line 9).
  - Acceptance: each async line can be traced to a source line in the editor.

- [ ] **Presentation.**
  - Replace the static README screenshot with a 10-second GIF of the timeline.
  - Rewrite the README around "Why / For whom / What it isn't", with a short honest comparison to DevTools, CodePen and RunJS.
  - Acceptance: a reader understands the point of the project in under 30 seconds.

---

## Non-goals

Do not add these without an explicit decision to change the project's identity:

- accounts, backend, database, cloud sync;
- React, Vite, Monaco, TypeScript build step, npm runtime dependencies;
- features that only exist to lengthen the feature list.

The single-file, no-build, offline, zero-dependency nature is the product. Protect it.

## Definition of done for a public launch

- Phase 1 complete.
- The demo GIF shows the event-loop timeline (Phase 3, first item at minimum).
- CI is green, including the smoke test.
- The live page has a working preview card and a share link round-trip.
- README explains the niche and what the project deliberately does not do.
