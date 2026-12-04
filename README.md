# Interview prep app

Offline-capable study app (Probability, Algorithms, Machine Learning) for the IIIT Hyderabad interview.
Static site, no backend; progress lives in the browser's `localStorage`.

## Develop

```
npm ci
npm run dev        # builds content JSON, starts Vite
npm test           # content parity + unit tests
npm run lint
npm run build      # content -> tsc -> vite build (fails on any invalid lesson)
npm run e2e        # Playwright (run `npx playwright install chromium` once)
```

## Deploy to GitHub Pages

1. Create a GitHub repository and push this folder to its `main` branch.
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml` (install, lint, test, build, deploy).
4. The site appears at `https://<user>.github.io/<repo>/`. The app uses relative paths and hash routing, so any repo name works.
5. **Phone install**: open the URL, then browser menu → *Add to Home screen* (Chrome) or Share → *Add to Home Screen* (Safari). Load it once online; after that it works offline.

## Update content

Edit the Markdown in `content/` (format in `FORMAT.md`) and push. Never reorder or delete questions inside a lesson: progress is keyed by ids like `prob-01-q3`. The build warns loudly if an id in `content-ids.snapshot.json` disappears.

## Content pipeline

`scripts/build-content.ts` (port of `tools/build_content.py`) validates lessons and writes `src/generated/index.json` and one `content-<subject>.json` per subject (lazy loaded). `tests/content.test.ts` checks it deep-equals `reference-output/content.json`.

## Decisions

Where the spec left a choice, the simpler option was taken:

- A lesson is "complete" when every quiz question in it has been attempted at least once (flashcards are optional). Mastery averages box/5 over questions and cards, unseen counting 0.
- A hinted correct answer earns half a Leitner box (boxes can be fractional, e.g. 2.5; intervals use the floor). A correct "guess" (confidence 1) leaves the box unchanged.
- `order` questions use up/down buttons only (no drag and drop), which also satisfies the keyboard and tap requirement.
- The confidence selector is optional: skipping it records no confidence (so it cannot raise the danger flag).
- The "Mistakes" notebook lists questions whose latest attempt was wrong, partial or a confidence-1 guess, plus any danger item, until marked understood.
- Offline: the service worker (vite-plugin-pwa) precaches the shell, every content chunk and the KaTeX woff2 fonts; `e2e/offline.spec.ts` checks a lesson loads with the network off. Updates apply automatically on the next visit after a deploy.
- Review covers quiz questions; flashcards have their own due queue under Cards. In cram mode (under 10 hours to the interview) every seen item is always due.
- The calibration chart marks 33% / 66% / 92% as the "ideal" accuracy for Guess / Fairly sure / Certain.
- Lighthouse has not been run in CI; the main shell is about 60 kB gzipped and the maths renderer loads only when a lesson or question opens.
- The content `index.json` also carries each lesson's question and card ids so the dashboard can compute mastery and due counts without loading lesson bodies.
