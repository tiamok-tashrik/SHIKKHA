# SHIKKHA

**A bilingual study planner and interactive learning space by Tiamok Technology.**

[![Live app](https://img.shields.io/badge/Live%20app-Open-16a34a?style=for-the-badge)](https://shikkha.tiamok-technology.workers.dev/)
[![Repository](https://img.shields.io/badge/GitHub-Source%20repository-181717?style=for-the-badge&logo=github)](https://github.com/tiamok-tashrik/SHIKKHA)

SHIKKHA is designed for students in Classes 6–12. It brings study planning, progress tracking, practice, interactive simulations and browser-based learning tools together in one installable web app.

> **Repository status:** The main application source and most assets are now committed. The `vendor/` directory containing PDF.js is still missing, so the PDF import/listening features and service-worker installation need that directory before this checkout is complete. The live app is available at the link above.

## What SHIKKHA offers

- **Bangla and English** — a bilingual interface and learning experience.
- **Study dashboard** — goals, activity, progress and study statistics.
- **Subjects and chapters** — organise learning and monitor chapter progress.
- **Planning tools** — tasks, routines, daily goals and a focus timer.
- **Practice and review** — tests, answer review and topic-level insights.
- **Tiamok AI** — browser-side analysis of recorded study and practice data; the documented source does not configure a remote AI API.
- **Tiamok Lab** — interactive science, mathematics and astronomy simulations.
- **Learning games** — chess and other practice/arcade activities.
- **PDF listening** — PDF.js text extraction with the browser's speech synthesis.
- **PWA support** — installable app experience with service-worker caching.

## Live application

**[Open SHIKKHA](https://shikkha.tiamok-technology.workers.dev/)**

## Source availability

The main application files are now present in this repository. The three files expected under `vendor/` are not yet present: `pdf.min.mjs`, `pdf.worker.min.mjs`, and `PDFJS-LICENSE.txt`. The service worker currently precaches the two PDF.js modules, so its install step will fail while they are missing. Add the complete `vendor/` directory before treating this source checkout as release-complete.

## Local development

This is a static browser app; no package manager or build step is defined in the repository. From the project root, you can serve it locally with Python's built-in server:

\`\`\`bash
python -m http.server 8000
\`\`\`

Then open `http://localhost:8000/`. Do not open `index.html` directly with a `file://` URL. PDF features also require the missing `vendor/` files noted above.

## Deployment notes

The prepared application bundle's `_worker.js` is written for **Cloudflare Pages advanced mode** and expects the static-assets binding named `ASSETS`. The public live URL currently uses a `workers.dev` hostname; do not assume the Pages configuration described above is the exact configuration currently serving that deployment.

## Privacy

The documented Tiamok AI feature analyses study data in the browser and does not configure a remote AI service. Browser-local data may not automatically synchronize across devices. Users should retain backups of important study information.

## Contributing and security

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before proposing changes.
- Use the [bug report](https://github.com/tiamok-tashrik/SHIKKHA/issues/new?template=bug_report.yml) or [feature request](https://github.com/tiamok-tashrik/SHIKKHA/issues/new?template=feature_request.yml) templates.
- For vulnerability reports, see [SECURITY.md](SECURITY.md).
- Never commit API keys, credentials, student records or private user data.

## Third-party notices and license

The project is licensed under the [MIT License](LICENSE). This license applies to SHIKKHA's project code and documentation; third-party components are not relicensed by it and remain subject to their own terms.

The original app bundle includes PDF.js and its corresponding license notice, but those three `vendor/` files are currently missing from this repository. Restore them and preserve the PDF.js license notice when distributing those assets.

---

Made with care by **Tiamok Technology**.
