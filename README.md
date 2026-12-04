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

Notes where the spec left a choice are listed here as milestones land.
