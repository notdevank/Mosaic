# Mosaic

A local-first life workspace. Daily planning, tasks, Focus Studio, habits, Markdown journaling, and domain tracking (academics, fitness, nutrition, relationships) in one calm, tactile app that never leaves your device.

Your data is 100% local. No accounts, no mandatory cloud, no telemetry.

![React](https://img.shields.io/badge/React-18-blue?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Tauri](https://img.shields.io/badge/Tauri-v2-FFC107?style=flat-square&logo=tauri)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38B2AC?style=flat-square&logo=tailwind-css)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## Why Mosaic

Most productivity tools force a bad trade: spread your life across a dozen disconnected apps, or hand your data to someone else's server. Mosaic does neither. It's a single workspace that runs natively on desktop and web, with everything stored on your machine. The interface is intentionally quiet, a warm monochrome palette with sage accents, so the tool stays out of the way and the work stays front and center.

---

## Screenshots

| Home Dashboard | Focus Studio |
| :---: | :---: |
| ![Dashboard](./public/screenshots/dashboard.png) | ![Focus Studio](./public/screenshots/focus.png) |

| Journal & Markdown Studio | Calendar View |
| :---: | :---: |
| ![Journal](./public/screenshots/journal.png) | ![Calendar](./public/screenshots/calendar.png) |

| Gym & Workout Studio | Activity Heatmap |
| :---: | :---: |
| ![Gym](./public/screenshots/gym.png) | ![Heatmap](./public/screenshots/heatmap.png) |

---

## Features

### Core workspace

- **Editorial Dashboard** — Live clock, waking-day progress arc, customizable greeting, toggleable home modules, agenda preview, and a daily reflection card.
- **Focus Studio & Header Pill** — Preset (15m / 25m / 50m / 90m) and custom focus or break timers, task linking, auto-logging to your Life Heatmap, and a persistent header timer pill across views (`Ctrl/⌘ + Shift + F`).
- **Command Palette (`Ctrl/⌘ + K`)** — Search across tasks, goals, projects, courses, workouts, contacts, and logs, toggle themes, launch Focus Studio, or parse and create natural-language tasks inline.
- **Journal Studio** — Write, Split, and Read modes with live Markdown rendering (including code blocks and task checkboxes), reading-time estimate, mood tracking, and one-click `.md` export.
- **Task Management** — Natural-language parsing (`"Finish report at 6:30pm urgent #academics weekly"`), status workflow (`Todo`, `In Progress`, `Done`, `Cancelled`), recurring tasks, subtasks, and one-click Focus launch.
- **Calendar & Agenda** — Month, week, and day views that map tasks, events, exams, and goal targets.
- **Habit Tracking** — Weekly check-in matrix, active and best streaks, and completion history.
- **Plan vs Reality & Reviews** — 7-day and 30-day intention-vs-logged-behavior comparisons, plus weekly/monthly reviews with `.md` export.
- **Activity Heatmap** — A 365-day matrix across habits, study, focus sessions, workouts, and tasks.
- **Inbox & Quick Capture (`Ctrl/⌘ + Shift + C`)** — Dump unprocessed thoughts and convert them into tasks later.

### Life modules

- **Academics** — Course catalog, target GPA calculator, attendance counters, assignment deadlines, exam schedules, and a study session timer.
- **Gym & Fitness** — Workout logger with automatic PR detection, body measurements, volume metrics, and a 7-day training split.
- **Diet & Nutrition** — Meal logging, macro distribution (protein, carbs, fats), calorie targets, and hydration tracking.
- **Communication** — Contact directory with interaction logs and follow-up reminders.

---

## Architecture & Storage

Mosaic is built local-first, with zero mandatory cloud dependencies.

- **Desktop** — SQLite (`mosaic.db`) through the Tauri v2 runtime.
- **Web & PWA** — Reactive state persisted with IndexedDB and `localStorage`.
- **Optional Self-Hosted Sync** — Zero-dependency `server/sync-server.cjs` with Bearer token auth and durable JSON snapshot persistence, configurable inside **Settings → Multi-Device Sync**.
- **Backup & restore** — One-click JSON snapshot export and import from Settings.
- **Passcode & audio** — Optional 4-digit PIN lock screen and toggleable completion chimes.

---

## Download & Install

Grab a prebuilt binary for your platform:

| Platform | Download | Format |
| :--- | :--- | :--- |
| macOS | [Universal .dmg](https://github.com/notdevank/Mosaic/releases/latest) | Apple Silicon & Intel |
| Windows | [.exe installer](https://github.com/notdevank/Mosaic/releases/latest) | 64-bit |
| Linux | [.deb / .rpm / .AppImage](https://github.com/notdevank/Mosaic/releases/latest) | Debian, RPM & AppImage |
| Arch Linux | `makepkg -si` via `PKGBUILD` | `pkg.tar.zst` |
| Android / Mobile | PWA / APK | Progressive Web App & APK |

---

## Tech Stack

- **Frontend**: React 18, TypeScript 5, Vite 5, Motion, cmdk, Sonner, NumberFlow
- **Desktop**: Tauri v2 (Rust) + SQLite (`tauri-plugin-sql`)
- **Styling**: Tailwind CSS 3 (warm monochrome + sage accents)
- **State**: Zustand 4
- **Icons**: Lucide React

---

## Development & Testing

```bash
# Clone the repository
git clone https://github.com/notdevank/Mosaic.git
cd Mosaic

# Install dependencies
npm install

# Start the web dev server (http://localhost:3000)
npm run dev

# Start the Tauri desktop app
npm run tauri:dev

# Run unit, sync-server, and headless browser E2E tests
npm run test:unit
npm run test:sync
npm run test:e2e

# Optional self-hosted sync server
node server/sync-server.cjs
```

---

## License

[MIT](LICENSE)
