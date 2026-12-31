# SHIKKHA

**A smarter way to learn — built by Tiamok Technology.**

SHIKKHA is an all-in-one learning platform designed to bring study planning, AI-assisted learning, educational tools, and interactive activities together in one place. It includes Bangla and English support.

## Highlights

- **Study planning** — organize learning and study tasks.
- **Tiamok AI** — AI-assisted learning experiences.
- **Tiamok Lab** — a collection of interactive learning tools.
- **PDF listening** — listen to supported PDF learning material.
- **Learning games** — educational activities, including chess and other games.
- **Bilingual experience** — English and Bangla interface support.

## Technology

The project is a browser-based web application built with HTML, CSS, and JavaScript. It includes standalone pages and scripts for learning tools and games, plus a web app manifest and service-worker support.

## Run locally

Because this is a browser application, you can open `index.html` directly for a basic local preview. For the most reliable experience (especially service-worker and browser API features), serve the project through a local HTTP server.

For example, with Python installed:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html` | Main SHIKKHA application |
| `*.js` | Learning tools, games, and application features |
| `chess.html`, `listen.html`, `tiamok-chase.html` | Standalone learning/activity pages |
| `manifest.webmanifest` | Installable web-app metadata |
| `sw.js`, `_worker.js` | Service-worker / worker functionality |
| `vendor/` | Third-party browser libraries and their notices |

## Language

SHIKKHA supports English and Bangla. Language availability and translated content depend on the app's included dictionaries and learning content.

## Privacy and security

- Do not commit API keys, passwords, access tokens, private user data, or production credentials.
- Treat user-provided learning material as private.
- Review third-party dependencies and their licenses before changing or redistributing them.
- See [SECURITY.md](SECURITY.md) for vulnerability reporting guidance.

## Contributing

Bug reports and improvements are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Project status

This repository is the source-code home for SHIKKHA. Some integrations may require their own credentials or hosting configuration. Verify features in a real browser before deploying changes to production.

---

Made with care by **Tiamok Technology**.
