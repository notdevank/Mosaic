<div align="center">
  <a href="https://notdevank.github.io/Mosaic/">
    <img src="./public/icon.png" alt="Mosaic icon" width="76" height="76" />
  </a>
  <h1>Mosaic</h1>
  <p>
    <strong>A calm, local-first personal workspace for desktop, web, and Android.</strong><br />
    Daily planning, tasks, Focus Studio, Markdown journaling, habits, and four dedicated life modules backed by local SQLite.
  </p>

  <p>
    <a href="https://notdevank.github.io/Mosaic/"><strong>Website</strong></a>
    &nbsp;·&nbsp;
    <a href="https://notdevank.github.io/Mosaic/app/"><strong>Try Web App</strong></a>
    &nbsp;·&nbsp;
    <a href="https://github.com/notdevank/Mosaic/releases/latest"><strong>Download v1.0.0</strong></a>
    &nbsp;·&nbsp;
    <a href="#development--testing"><strong>Self-Host &amp; Build</strong></a>
  </p>

  <p>
    <a href="https://github.com/notdevank/Mosaic/actions/workflows/build-all-platforms.yml"><img src="https://github.com/notdevank/Mosaic/actions/workflows/build-all-platforms.yml/badge.svg" alt="Build & Release All Platforms" /></a>
    <a href="https://github.com/notdevank/Mosaic/actions/workflows/deploy-pages.yml"><img src="https://github.com/notdevank/Mosaic/actions/workflows/deploy-pages.yml/badge.svg" alt="Deploy Website & Web App" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-2e5b44?style=flat-square" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/Tauri-v2-FFC107?style=flat-square&logo=tauri&logoColor=black" alt="Tauri v2" />
    <img src="https://img.shields.io/badge/SQLite-Local--First-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="Local-First SQLite" />
    <img src="https://img.shields.io/badge/React-18-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 18" />
  </p>
</div>

<br />

<p align="center">
  <a href="https://notdevank.github.io/Mosaic/app/">
    <img src="./public/screenshots/dashboard.png" alt="Mosaic Home Dashboard with waking arc, tasks, and agenda" width="100%" />
  </a>
</p>

---

## Why Mosaic

Most productivity setups force a bad trade: fragment your day across five separate tools, or hand your personal life to someone else's cloud database.

Mosaic brings daily execution, deep-work timing, Markdown writing, habit streaks, and domain tracking into a single fast application on your own hardware:

- **100% local-first** — SQLite (`mosaic.db`) on desktop via Tauri v2; IndexedDB & `localStorage` in the browser.
- **Zero accounts, zero telemetry** — opens straight into your workspace on first launch.
- **Optional self-hosted sync** — run the zero-dependency `server/sync-server.cjs` with Bearer auth whenever you want multi-device sync.
- **One unified store** — completing a Focus Studio block or workout immediately updates your 365-day Life Heatmap and Plan vs Reality charts.

---

## Tour

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Focus Studio</strong><br />
      <img src="./public/screenshots/focus.png" alt="Mosaic Focus Studio timer linked to tasks and Life Heatmap" />
    </td>
    <td width="50%" align="center">
      <strong>Journal &amp; Markdown Studio</strong><br />
      <img src="./public/screenshots/journal.png" alt="Mosaic Journal Studio in Write, Split, and Read modes" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Calendar &amp; Deadlines</strong><br />
      <img src="./public/screenshots/calendar.png" alt="Mosaic Calendar mapping tasks, events, and exams" />
    </td>
    <td width="50%" align="center">
      <strong>Gym &amp; Split Planner</strong><br />
      <img src="./public/screenshots/gym.png" alt="Mosaic Gym Studio with 7-day split and live PR checks" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Habits &amp; Streaks</strong><br />
      <img src="./public/screenshots/habits.png" alt="Mosaic Habits weekly check-in matrix and streaks" />
    </td>
    <td width="50%" align="center">
      <strong>365-Day Life Heatmap</strong><br />
      <img src="./public/screenshots/heatmap.png" alt="Mosaic 365-day activity heatmap across habits, focus, and workouts" />
    </td>
  </tr>
</table>

---

## Features

### Core Workspace

- **Editorial Dashboard** — Live clock, waking-day progress arc, customizable greeting, toggleable home cards, agenda preview, and daily reflection.
- **Focus Studio &amp; Header Pill** — Preset (`15m`, `25m`, `50m`, `90m`) and custom focus/break timers, task linking, auto-logging to your Life Heatmap, and a persistent header timer pill across views.
- **Command Palette (`Ctrl/⌘ + K`)** — Instant search across tasks, goals, projects, courses, workouts, contacts, and logs; launch Focus Studio; switch themes; or parse natural-language tasks inline.
- **Journal Studio** — Write, Split, and Read modes with Markdown preview (including task checklists and code blocks), reading-time estimate, mood tracking, and one-click `.md` export.
- **Task Management** — Natural-language parsing (`"Finish report at 6:30pm urgent #academics weekly"`), status workflow (`Todo`, `In Progress`, `Done`, `Cancelled`), recurring tasks, subtasks, and direct Focus launch.
- **Plan vs Reality &amp; Reviews** — 7-day and 30-day planned deadlines vs logged study, workouts, focus blocks, and mood ratings, plus weekly/monthly reviews with `.md` export.
- **Calendar, Habits, Heatmap &amp; Inbox** — Unified agenda across month/week/day views, weekly habit streak matrix, 365-day contribution grid, and Quick Capture inbox.

### Dedicated Life Modules

| Module | What it tracks |
| :--- | :--- |
| **Academics** | Courses, target GPA calculator, attendance counters, assignment deadlines, exams, and study timer |
| **Gym &amp; Training** | 7-day muscle split templates, live set logging, volume metrics, automatic PR checks, body measurements |
| **Diet &amp; Nutrition** | Daily meal log, calories, macros (`protein`, `carbs`, `fats`), and water intake targets |
| **Communication** | Personal contact directory with interaction history and follow-up reminders |

### Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl/⌘ + K` | Open global Command Palette &amp; natural-language task bar |
| `Ctrl/⌘ + Shift + C` | Open Quick Capture modal (`Inbox`) |
| `Ctrl/⌘ + Shift + F` | Jump to **Focus Studio** |

---

## Download & Install

| Platform | Package / Format | Link |
| :--- | :--- | :--- |
| **Web / PWA** | Hosted static app (`IndexedDB`) | **[Launch Web App](https://notdevank.github.io/Mosaic/app/)** |
| **macOS** | Universal `.dmg` (Apple Silicon &amp; Intel) | [GitHub Releases](https://github.com/notdevank/Mosaic/releases/latest) |
| **Windows** | 64-bit `.exe` / `.msi` installer | [GitHub Releases](https://github.com/notdevank/Mosaic/releases/latest) |
| **Linux (Debian/RPM)** | `.deb`, `.rpm`, `.AppImage` (`x86_64`) | [GitHub Releases](https://github.com/notdevank/Mosaic/releases/latest) |
| **Arch Linux** | Native package via [`PKGBUILD`](./PKGBUILD) | `makepkg -si` (or download `.pkg.tar.zst` in Releases) |
| **Android** | Signed `.apk` &amp; installable PWA | [GitHub Releases](https://github.com/notdevank/Mosaic/releases/latest) |

---

## Architecture & Storage

- **Desktop Runtime:** SQLite (`mosaic.db`) via Tauri v2 (`@tauri-apps/plugin-sql`), native window controls, and optional 4-digit PIN lock + completion audio tones.
- **Browser / PWA Runtime:** Reactive Zustand 4 state persisted to IndexedDB and `localStorage`, plus one-click JSON backup export/import in **Settings**.
- **Optional Self-Hosted Sync:** Zero-dependency Node.js server ([`server/sync-server.cjs`](./server/sync-server.cjs)) with Bearer token auth and durable JSON snapshot storage, configurable inside **Settings → Multi-Device Sync**.

---

## Tech Stack

- **Frontend:** React 18, TypeScript 5, Vite 5, Tailwind CSS 3, Zustand 4, Motion, cmdk, Sonner, NumberFlow, Lucide Icons
- **Desktop &amp; Mobile:** Tauri v2 (Rust) + SQLite
- **Testing:** Node built-in test runner (`node --test`) + headless Chromium E2E CDP suite

---

## Development &amp; Testing

```bash
# Clone & install
git clone https://github.com/notdevank/Mosaic.git
cd Mosaic
npm install

# Run web dev server (http://localhost:3000) or Tauri desktop app
npm run dev
npm run tauri:dev

# Run unit, sync-server, and headless browser E2E suites
npm run test:unit
npm run test:sync
npm run test:e2e

# Optional: start self-hosted sync server
node server/sync-server.cjs
```

---

## Marketing & Launch Kit

Launch drafts (Show HN, X thread, LinkedIn) and the static marketing site live in [`MARKETING.md`](./MARKETING.md) and [`site/`](./site), deployed automatically to [`https://notdevank.github.io/Mosaic/`](https://notdevank.github.io/Mosaic/).

## License

[MIT](LICENSE)
