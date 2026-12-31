# SHIKKHA

**A bilingual study planner and virtual learning space by Tiamok Technology.**

SHIKKHA is a browser-based learning app designed for Bangladeshi students in Classes 6–12. It brings study planning, progress tracking, practice, interactive simulations and on-device learning guidance into one installable web app.\n\n> **Repository status:** The project documentation is published here, but the full application source bundle still needs to be uploaded. The live app is available at the link below.

## Features

- **Bangla and English interface** — language-aware labels and learning content.
- **Study dashboard** — review progress, study goals, activity and statistics.
- **Subjects and chapters** — organise subjects and track chapter progress.
- **Study planning** — tasks, routines, daily goals and a focus timer.
- **Practice and review** — tests, answer review and topic/weakness insights.
- **Tiamok AI** — on-device analysis of recorded study and practice data; the supplied source does not configure a remote AI API.
- **Tiamok Lab** — interactive learning simulations across science, mathematics and astronomy.
- **Learning games** — chess and other practice/arcade experiences.
- **PDF listening** — PDF.js extraction with browser speech synthesis; available voices depend on the device.
- **Installable and offline-aware** — web app manifest and service-worker app-shell cache.

## Run locally

Serve the project root over HTTP rather than opening `index.html` as a `file://` URL.

```bash
python -m http.server 8080
```

Then open:

- Main app: http://localhost:8080/
- PDF listening: http://localhost:8080/listen.html
- Chess: http://localhost:8080/chess.html

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html` | Main SHIKKHA application |
| `listen.html`, `chess.html`, `tiamok-chase.html` | Standalone learning and activity pages |
| `bank.js` | Main application data and study features |
| `themes.js`, `extras.js` | Theme and supplementary UI |
| `lab.js`, `graph.js` | Learning simulations and graphing |
| `tiamok-brain.js` | On-device study analysis |
| `qbimport.js`, `qlib.js` | Question-bank import and utilities |
| `game.js`, `horror.js`, `chess.js`, `chess-engine.js`, `tiamok-chase.js` | Games and chess |
| `_worker.js` | Cloudflare Pages advanced-mode worker and security headers |
| `sw.js` | Browser service worker and offline cache |
| `vendor/` | PDF.js distribution and its license |

## Deployment

The supplied `_worker.js` is written for **Cloudflare Pages advanced mode** and expects the static-assets binding named `ASSETS`.

1. Connect the repository to a Cloudflare Pages project.
2. Leave the build command empty for this static project.
3. Set the build output directory to the repository root (`/` or `.`, as accepted by the dashboard).
4. Keep `_worker.js` at the project root.
5. After deployment, test the main page, PDF reader, service-worker installation and offline reload.

The published SHIKKHA site is currently available at https://shikkha.tiamok-technology.workers.dev/.

## Privacy and data

The supplied Tiamok AI logic runs in the browser and does not configure a remote AI service. App data is stored in the browser; it is not automatically synchronized between devices. Clearing site data or changing browsers/devices can affect access to local data. Keep backup/export features available and test them before relying on them.

## Security and contributing

- See [SECURITY.md](SECURITY.md) for vulnerability reporting.
- See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidance.
- Never commit API keys, credentials, student records or private user data.

## Third-party notices and license

The `vendor/` directory contains PDF.js files and `vendor/PDFJS-LICENSE.txt`. Keep the license with those files.

No project-wide open-source license is included. Public visibility on GitHub does not grant permission to reuse or redistribute the project. Third-party components remain subject to their own licenses.

---

Made with care by **Tiamok Technology**.
