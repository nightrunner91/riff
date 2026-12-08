# Agent notes for Riff

## What this project is

Riff is a browser-based JavaScript playground: an editor plus an embedded console, shipped as a single `index.html`.

## Rules

- Keep `index.html` self-contained: no build step, no bundler, no runtime dependencies, no CDN.
- Do not introduce React, Vite, Monaco, TypeScript or a package manager. This is a deliberate constraint, not a gap.
- Preserve the existing visual language and the dependency-free editor/console approach unless a task explicitly says otherwise.
- Code runs in a Web Worker; keep the parent page, its DOM and its `localStorage` unreachable from user code. Do not add DOM access without an explicit opt-in mode.
- Update `README.md` and `README.ru.md` together when behaviour or usage changes.
- Hosting target is Vercel (static, no build, repository root). GitHub Actions is for tests and releases only, not deployment.

## Plan

Work from [`ROADMAP.md`](ROADMAP.md). Pick the next unchecked item in the current phase, implement it, verify its acceptance criteria, and tick the checkbox in the same change. Do not start a later phase while the current one has unchecked items, unless asked.

In the TUI, `/next` runs the `runner` agent in a fresh child session and implements exactly one task. Prefer it over restating the task in the main session.
