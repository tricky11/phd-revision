# Interview Prep Web App: Design Specification

Audience: Claude Code (the implementer). Owner: a PhD applicant preparing for an interview at IIIT Hyderabad (computer systems group, financial-engineering research). Interview: Friday 11 December 2026, morning (IST).

## 1. Goal and constraints

Build a small, fast, offline-capable web app that teaches and drills three subjects for one interview, in the style of LeetCode or DataCamp: a little content, then immediate questions, then spaced review to build recall.

- Subjects (fixed for v1): Probability Theory, Design and Analysis of Algorithms (including data-structures facts), Machine Learning (concepts). All content already exists as Markdown lessons (section 3).
- **Hosting: GitHub Pages, static only.** No backend, no database, no accounts, no runtime network calls, no analytics, no AI calls at runtime. Everything is bundled.
- Single user, progress stored in the browser (`localStorage`), with JSON export and import to move between devices.
- Interview-focused: every screen should push toward recall and oral explanation, not browsing.
- Usable on a phone. The owner will study on a laptop and a phone, partly offline.
- **Delivery priority**: the owner has about six days. A usable MVP (milestones M1-M3) matters more than polish; ship early and iterate.

Non-goals for v1: other subjects, authoring UI, multi-user, social features, gamification beyond a simple streak, runtime AI grading.

## 2. Success criteria

1. All 29 lessons render with correct maths and all 8 question types are answerable and gradable.
2. A learner can complete a lesson, see their score, and later find every missed item in a review queue.
3. Spaced review schedules items on a compressed timeline that finishes before the interview date.
4. Works offline after first load; progress survives refresh and browser restart.
5. `npm run build` fails if any lesson is invalid. GitHub Actions deploys main to Pages.
6. Lighthouse (mobile): Performance >= 90, Accessibility >= 95.

## 3. Content pipeline (source of truth: Markdown)

Read `FORMAT.md` first. Files: `content/<subject>/NN-slug.md`, `content/subjects.json`. The reference implementation is `tools/build_content.py` and its output `reference-output/content.json`.

Requirements:

- Port the validator and converter to **TypeScript** (a build script run before Vite via `npm run content`, writing `src/generated/content.json` or per-subject files). Do not require Python in CI.
- The TypeScript output must deep-equal the reference `content.json` for the shipped content. Add a test that compares them (the reference file is committed as a fixture).
- Validation errors must name the file and line and fail the build. Rules are listed in `FORMAT.md`; the Python validator is the executable specification.
- Split output per subject (`content-probability.json` and so on) and load lazily, so the first paint is fast. A small `index.json` carries lesson metadata for the dashboard.
- Stable ids: lesson ids (`prob-01`), question ids (`prob-01-q3`), card ids (`prob-01-c2`). Progress is keyed by them. Add a build check against a committed `content-ids.snapshot.json`: if an id disappears, warn loudly (progress would orphan).

TypeScript types (use as-is):

```ts
type QType = 'mcq'|'multi'|'tf'|'fill'|'numeric'|'explain'|'order'|'match';
interface BaseQ { kind:'quiz'; id:string; type:QType; prompt:string; explanation:string;
  difficulty:1|2|3; tags:string[]; hint?:string }
interface Mcq extends BaseQ { type:'mcq'|'multi'; options:{text:string;correct:boolean}[] }
interface Tf extends BaseQ { type:'tf'; answer:boolean }
interface Fill extends BaseQ { type:'fill'; blanks:Record<string,string[]> }
interface Numeric extends BaseQ { type:'numeric'; answer:number; tolerance:number }
interface Explain extends BaseQ { type:'explain'; model_answer:string; rubric:string[] }
interface Order extends BaseQ { type:'order'; items:string[] }   // correct order
interface Match extends BaseQ { type:'match'; pairs:{left:string;right:string}[] }
interface Card { id:string; front:string; back:string }
type Item = {kind:'text';md:string} | Q | {kind:'cards';cards:Card[]};
interface Lesson { id:string; subject:string; order:number; title:string; minutes:number;
  summary:string; n_questions:number; n_cards:number; items:Item[] }
interface Subject { id:string; title:string; pool:string; color:string; description:string; lessons:Lesson[] }
```

## 4. Technology

- Vite + React 18 + TypeScript (strict). Plain CSS modules or Tailwind; your choice, keep the bundle small.
- Markdown with maths: `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex` (KaTeX CSS and fonts bundled, not from a CDN, so it works offline). Math appears in prompts, options, explanations, cards and fill prompts, so use one `<Rich>` component everywhere.
- Routing: `HashRouter` (GitHub Pages has no server rewrites). Vite `base: './'`.
- State: Zustand (or a small reducer) with a persistence layer (section 8).
- Offline: `vite-plugin-pwa` (precache the app shell and all content JSON). Include a manifest and icons so it installs on a phone.
- Testing: Vitest + React Testing Library for logic and components; Playwright for 3 end-to-end flows (section 12).
- Lint and format: ESLint + Prettier. CI runs lint, typecheck, test, build.
- No heavy UI kit. Drag-and-drop for `order` and `match` should have a **keyboard and tap alternative** (up/down buttons, select dropdowns); a library such as `@dnd-kit` is fine.

## 5. Information architecture and screens

Routes:

| Route | Screen |
| --- | --- |
| `/` | Home dashboard |
| `/s/:subject` | Subject page: ordered lesson list with per-lesson progress and mastery |
| `/l/:lessonId` | Lesson player |
| `/practice` | Practice builder and runner |
| `/review` | Spaced-review queue |
| `/cards` | Flashcard session |
| `/interview` | Oral mock-interview mode |
| `/mistakes` | Mistakes notebook |
| `/stats` | Progress and calibration |
| `/settings` | Interview date, theme, font size, export/import, reset |

**Home**: countdown to the interview date (default `2026-12-11T09:00+05:30`, editable); today's plan (next lesson per subject, review items due, cards due); three subject cards with mastery ring; a large "Continue" button; streak and minutes studied today.

**Lesson player**: a stepper over the lesson's `items`. Text items show a "Continue" button; quiz items must be answered before continuing (a "skip" is allowed and counts as unanswered); cards items show a flip-card mini-session at the end. Show a progress bar and the lesson title. On completion show a summary: score, time, per-tag accuracy, missed questions with explanations, and buttons "Retry missed", "Next lesson". Desktop layout: content in a reading column with a sticky progress header; mobile: single column, large tap targets, answer controls reachable by thumb.

**Practice**: filters for subject, lesson, tag, difficulty, type; modes "weakest first" (lowest mastery and most high-confidence misses), "random mix", "only unseen". Session length 10, 20 or unlimited.

**Review**: the due queue (section 7), mixed across subjects, interleaved.

**Interview mode**: pulls the `explain` questions only (the drill lessons are full of them). Flow: show the prompt, start a visible timer (default 90 s, adjustable), the user speaks aloud (optional textarea for notes); press "Reveal" to see the model answer and a checklist of rubric items; the user ticks what they covered; score = ticked/total, mapped to 0, 1, 2. Missed items go to the mistakes notebook and the review queue.

**Flashcards**: front, flip (space or click), then grade Again / Hard / Good / Easy (keys 1-4). Scheduling per section 7.

**Mistakes notebook**: every question answered wrongly or low-confidence, grouped by lesson and tag, with the explanation, a "retry now" button, and a "mark as understood" action. Flag items answered wrongly while confidence was high as "danger" (see section 6).

**Stats**: per subject and per tag accuracy, time per day, calibration chart (confidence versus accuracy), list of weakest tags.

**Settings**: interview date and time, theme (system/light/dark), font size (3 steps), "export progress" (downloads JSON), "import progress" (merge, last-write-wins per item with timestamps), "reset all" (double confirmation).

## 6. Question behaviour (all types)

Common flow for a quiz item: (1) optional **confidence** selector appears before the answer is submitted for every type except `explain`: "Guess / Fairly sure / Certain" (1/2/3); it can be turned off in settings but defaults on (the owner's main error pattern is being confident and wrong). (2) The user answers and presses Check (or Enter). (3) Show correct/incorrect state (never colour alone: icon plus text), the explanation, and for wrong answers a "Why I was wrong" free-text note box (stored, optional). (4) Continue.

A **hint** (if present) is shown on demand and marks the attempt as "hinted" (counts as half-credit for mastery).

Per type:

- `mcq`: radio list, exactly one correct. Shuffle option order per attempt (deterministic per session) unless an option text starts with "All of" or "None of".
- `multi`: checkbox list, graded all-or-nothing; feedback lists which selections were wrong or missed.
- `tf`: two big buttons.
- `fill`: render the prompt with each `{{id}}` replaced by an inline text input. **Normalisation before comparison** (both user input and each accepted answer): trim, lowercase, remove spaces, remove `$`, `\`, `{`, `}`, convert common Greek names and symbols to one form (`lambda`/`λ`, `sigma`/`σ`, `tau`/`τ`, `alpha`/`α`, `^2`/`²`), treat `*` and `·` as equal, and allow the answer to match any accepted variant. Because free-text maths is brittle, after a wrong fill answer show the accepted answers and an **"I was actually right" override** that flips the result and records it (so false negatives never hurt mastery).
- `numeric`: single text input accepting decimals and simple fractions (`1/6`); correct if `abs(x - answer) <= tolerance`.
- `explain`: textarea (optional notes) and a "Reveal model answer" button; the user ticks rubric items; result 0 when none, 1 when some, 2 when all ticked. Treat 2 as correct, 1 as partial, 0 as incorrect.
- `order`: list of shuffled items to reorder; correct only if the order matches exactly. Provide move-up/move-down buttons.
- `match`: left items in order, a select per item for the right-hand text (shuffled); correct only if all pairs are right.

Record every attempt: `{questionId, ts, correct: boolean|'partial', confidence?, hinted, ms, response?}`.

**Danger flag**: an attempt that is incorrect with confidence 3 sets `danger: true` on the item's state; it stays until the user answers correctly twice in a row. Danger items are prioritised in Review and Practice and appear first in the mistakes notebook.

## 7. Spaced repetition and mastery

Goal: the whole content should have been reviewed at least twice before the interview, and weak items many more times. Use a Leitner scheme with intervals **scaled to the time remaining until the interview date**.

- Each quiz question and each card has state: `{box: 0..5, due: timestamp, lastResult, streak, danger}`. New items start at box 0 (unseen).
- On a correct answer: `box = min(box + 1, 5)`; correct with confidence 1 (a guess) counts as `box` unchanged. On incorrect: `box = 1`. On partial: `box = max(box - 1, 1)`. On card grades: Again -> box 1, Hard -> same box, Good -> +1, Easy -> +2.
- Base intervals by box (hours): `[0, 0.25, 8, 20, 44, 96]`.
- **Scaling**: let `T` = hours until the interview date minus 10 (a 10-hour safety margin so the last reviews fall before the interview). If `T` is shorter than the base interval, use `T / 2`. If `T <= 0`, all items are always due (cram mode). Store `due = now + interval`.
- Queue order: danger items, then overdue items sorted by days overdue, then items from the weakest tags. Interleave subjects (never more than 3 in a row from the same lesson).
- **Mastery** per lesson, tag and subject: the average over items of `box / 5`, with unseen items counting 0. Show as a ring or bar. A lesson counts as "complete" when all its items have been attempted at least once.

Everything in this section lives in a pure module `srs.ts` with unit tests (inject `now`).

## 8. Persistence and privacy

- `localStorage` key `prepapp:v1` holding `{schema, settings, attempts[], items{}, lessons{}, notes{}, streak, studyLog}`. Write debounced; wrap reads and writes in try/catch (storage can be blocked). If storage is unavailable, keep going in memory and show a persistent banner.
- Version the schema; include a migration function stub.
- Export produces `prepapp-progress-YYYY-MM-DD.json`; import validates the schema, previews counts, and merges.
- No cookies, no network requests apart from loading the app itself. Include a service worker for offline use.

## 9. Visual design and accessibility

- Clean and calm: lots of whitespace, one accent colour per subject (`color` in `subjects.json`), system font stack, readable line length (about 65 characters), generous line height. Dark mode follows system by default.
- A typographic scale that keeps KaTeX display math readable on a phone (horizontal scroll on overflow, never clip).
- WCAG 2.1 AA: contrast, visible focus, full keyboard operation (Enter to check, 1-4 to pick options, Space to flip cards, arrows to reorder), semantic landmarks, `aria-live` for feedback, no colour-only state, respect `prefers-reduced-motion`.
- Micro-interactions: subtle transitions only. No confetti.
- Empty states and errors have clear text. A failed content load shows a retry button.

## 10. Project structure

```
/
  content/                 # Markdown lessons + subjects.json (from the owner)
  tools/                   # reference Python validator (kept for parity tests)
  reference-output/content.json
  scripts/build-content.ts # TS validator + converter
  src/
    generated/             # build output, gitignored
    components/            # Rich, Quiz/*, FlashCard, ProgressRing, Stepper, ...
    features/{lesson,practice,review,cards,interview,mistakes,stats,settings}/
    lib/{grading.ts, srs.ts, storage.ts, normalize.ts, selectors.ts}
    store/
    App.tsx, main.tsx
  tests/ e2e/
  .github/workflows/deploy.yml
```

`package.json` scripts: `content` (generate), `dev` (content then vite), `build` (content then tsc then vite build), `test`, `lint`, `e2e`.

## 11. Deployment

GitHub Pages via GitHub Actions: on push to `main` run `npm ci`, `npm run lint`, `npm test`, `npm run build`, then `actions/upload-pages-artifact` and `actions/deploy-pages`. Document in the README: repo settings, Pages source = GitHub Actions, the resulting URL, how to install as a phone app (add to home screen), and how to update content (edit Markdown, push).

## 12. Tests and acceptance

Unit tests (must exist and pass):

- `grading.ts`: one suite per question type, including edge cases: fill normalisation (`1/lambda` vs `1/\lambda` vs `1/λ`), numeric tolerance and fractions, multi all-or-nothing, order and match.
- `srs.ts`: box transitions, interval scaling with different times to the interview, cram mode, danger flag set and clear.
- Content: parity with the reference `content.json`; every validation rule has a failing-fixture test.
- `storage.ts`: schema round trip, import merge, blocked-storage fallback.

End-to-end (Playwright, mobile and desktop viewport):

1. Complete `prob-01` answering every question; verify the summary, then reload and verify progress persisted.
2. Answer a question wrongly with confidence 3; verify it appears in Mistakes as danger and in Review as due; answer it correctly twice and verify the flag clears.
3. Run an Interview-mode question end to end (timer, reveal, rubric ticks, score recorded).

Accessibility: axe checks on Home, Lesson, Review with zero serious violations.

## 13. Milestones (build in this order; each must be deployable)

1. **M1 Scaffold and content pipeline**: Vite app, TS validator, per-subject JSON, subject and lesson lists, Pages workflow deployed. (Usable as a reader.)
2. **M2 Lesson player and all question types** with grading, confidence, hints, explanations.
3. **M3 Persistence and dashboard**: attempts, lesson completion, mastery rings, mistakes notebook, export and import. **MVP: the owner starts using it here.**
4. **M4 Spaced review and practice** with the scaling rules and danger flag.
5. **M5 Flashcards and Interview mode.**
6. **M6 PWA offline, stats and calibration chart, accessibility pass, polish.**

## 14. Defaults and open decisions

- Interview date default `2026-12-11T09:00:00+05:30`; user-editable.
- Confidence prompt on by default.
- Hint use gives half credit; "I was actually right" override allowed on `fill` only.
- If anything in this spec conflicts with `FORMAT.md` about content syntax, `FORMAT.md` and the Python reference validator win.
- Ask the owner only about product questions that block progress; otherwise choose the simpler option and note it in the README.
