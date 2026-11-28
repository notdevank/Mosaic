# Mosaic Launch & Marketing Kit

## Positioning

- **Category:** Local-first personal workspace for desktop and web
- **Audience:** Developers, students, and builders who want daily planning, focus timing, Markdown journaling, and life-area tracking without handing personal data to a cloud SaaS.
- **Core Differentiator:** Runs on local SQLite (`mosaic.db`) via Tauri v2 or IndexedDB/localStorage in the browser, with an optional zero-dependency self-hosted Node.js sync server (`server/sync-server.cjs`) — zero accounts, zero telemetry.
- **Website:** Static landing page built in [`site/index.html`](./site/index.html) using real product screenshots and interactive UI previews.

---

## Distribution Channels & Assets Ready

| Channel / Target | Artifact / Path | Status |
| :--- | :--- | :--- |
| Marketing Website | `site/index.html` + `site/assets/` | Built & verified across 1440/1024/820/768/390 viewports |
| Web / PWA Build | `dist/` (`npm run build:web`) | Built & E2E tested |
| Linux Desktop (Debian/RPM) | `src-tauri/target/release/bundle/{deb,rpm}/` | Built & binary tested on Wayland |
| Arch Linux Package | `mosaic-1.0.0-1-x86_64.pkg.tar.zst` (`PKGBUILD`) | Built with `makepkg` |
| Self-Hosted Sync Server | `server/sync-server.cjs` | Tested with persistent disk snapshots |
| GitHub Repository README | `README.md` + `public/screenshots/` | Refreshed with live screenshots |
| macOS / Windows / Android | `.github/workflows/build-all-platforms.yml` | CI workflow ready on tag/push |

---

## Launch Copy

### Show HN (Hacker News)

**Title:** `Show HN: Mosaic – A local-first personal workspace (Tauri v2, SQLite, React)`

**Post body:**

Hi HN — I built **Mosaic**, an open-source, MIT-licensed personal workspace that runs locally on Linux, macOS, Windows, and the web with zero accounts or telemetry.

Most life/productivity setups split across four or five SaaS tools (tasks in one app, habits in another, Markdown notes somewhere else, gym/study logs in spreadsheets). Mosaic brings them into a single workspace backed by local SQLite (`mosaic.db`) on desktop and IndexedDB/localStorage on the web:

- **Daily execution:** Today canvas, natural-language task parsing (`"Finish lab report at 6:30pm urgent #academics weekly"`), recurring tasks, subtasks, and a global `Cmd/Ctrl+K` command palette.
- **Focus Studio:** 15/25/50/90m focus and break blocks you can launch straight from any task, with a persistent header pill and automatic logging to your 365-day activity heatmap.
- **Journal Studio & Reviews:** Write, split-preview, and read modes in Markdown with mood tags, 7/30-day Plan vs Reality comparisons, and `.md` export.
- **Built-in life areas:** Academics (GPA, attendance, exams), Gym (weekly split, set logger, PR detection), Diet & Nutrition (macros and hydration), and Communication (interaction logs and follow-ups).
- **Optional self-hosted sync:** A zero-dependency Node.js server (`server/sync-server.cjs`) with Bearer auth and disk snapshot persistence if you want multi-device sync without third-party clouds.

Code & releases: https://github.com/notdevank/Mosaic

---

### X / Twitter Launch Thread

**Tweet 1:**
Built Mosaic — a local-first personal workspace for desktop and web.

Tasks, Focus Studio, Markdown journal, habit streaks, and life tracking (academics, gym, nutrition, contacts) backed by local SQLite.

Zero accounts. Zero telemetry. MIT-licensed.

**Tweet 2:**
Every tool writes to one local store:
- Start a 25m Focus Studio block from any task → logs straight to your 365-day heatmap
- Write in Markdown with live split preview and `.md` export
- Compare planned tasks vs logged study & workouts over 7 or 30 days

**Tweet 3:**
Want multi-device sync without handing your life to a cloud database?

Run `node server/sync-server.cjs` on your own machine or VPS with a Bearer token, or export one-click JSON snapshots from Settings.

**Tweet 4:**
Open source under MIT. Prebuilt `.deb`, `.rpm`, Arch `PKGBUILD`, `.dmg`, `.exe`, and PWA/APK:
https://github.com/notdevank/Mosaic

---

### LinkedIn Post

I've been building **Mosaic**, a local-first personal workspace built with Tauri v2, Rust, SQLite, React, and TypeScript.

Instead of spreading daily tasks, focus timers, Markdown notes, habit tracking, and domain logs (academics, workouts, nutrition, contacts) across half a dozen cloud subscriptions, Mosaic keeps everything in a single quiet interface on your own machine.

Key engineering highlights:
- Dual storage layer: SQLite (`mosaic.db`) on desktop via `tauri-plugin-sql`, with automatic IndexedDB/`localStorage` persistence in browser/PWA mode.
- Focus Studio + `Cmd/Ctrl+K` command palette with natural-language task parsing and cross-module search.
- Optional zero-dependency Node.js sync server with Bearer authentication and persistent disk snapshots.
- Verified with unit, sync-server integration, and headless browser E2E tests across desktop and mobile viewports.

Check out the repo and release builds on GitHub: https://github.com/notdevank/Mosaic
