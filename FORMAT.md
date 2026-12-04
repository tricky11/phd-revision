# Lesson content format

Source of truth: `content/<subject>/NN-slug.md`, plus `content/subjects.json`.
`tools/build_content.py` (reference implementation, Python 3 + PyYAML) validates the lessons and writes `content.json` and the printable guides. The web app must consume `content.json` and a TypeScript port of this validator must reproduce the same JSON (see DESIGN_SPEC.md section 3).

## Lesson file

```
---
id: prob-01              # unique, kebab-case
subject: probability     # must match an id in subjects.json
order: 1                 # sort order within the subject
title: "Axioms, conditioning, Bayes, independence"
minutes: 25              # estimated time
summary: "One sentence."
---

## A section heading        <- ordinary Markdown with KaTeX math: $inline$ and $$display$$
Body text, lists, tables.

```quiz
...question block...
```

```cards
...flashcard block...
```
```

The body is an ordered stream. Markdown between fenced blocks becomes a `text` item; each `quiz` block becomes a `quiz` item; each `cards` block becomes a `cards` item. A lesson is rendered in this order, which gives "a little content, then questions".

## Quiz block

Line-based `key: value`. A value continues on following lines until the next line that starts with a known key. Keys: `type q opt opt* ans tol blank exp hint diff tag model rubric item pair`.

| type | required keys | grading |
| --- | --- | --- |
| `mcq` | `q`, 3+ `opt`/`opt*` (exactly one `opt*`), `exp` | selected option is the `opt*` |
| `multi` | `q`, 3+ options, 2+ `opt*`, `exp` | exact set match; show partial feedback |
| `tf` | `q`, `ans: true\|false`, `exp` | boolean |
| `fill` | `q` containing `{{id}}` placeholders, one `blank: id \| answer \| answer ...` per placeholder | normalised string match against any listed answer (see spec) |
| `numeric` | `q`, `ans`, optional `tol` (absolute, default 0), `exp` | `abs(x - ans) <= tol` |
| `explain` | `q`, `model` (model answer), 2+ `rubric` lines | self-graded: user compares and ticks rubric items |
| `order` | `q`, 3+ `item` lines **in the correct order** (app shuffles), `exp` | exact order |
| `match` | `q`, 3+ `pair: left => right`, `exp` | all pairs correct (app shuffles the right column) |

Optional on every type: `hint`, `diff` (1 easy, 2 medium, 3 hard; default 2), `tag` (comma separated).

`opt*` marks a correct option. `exp` is shown after answering. Question ids are generated as `<lesson-id>-q<n>` in file order, so **do not reorder or delete questions in a lesson without a migration note**: progress is keyed by these ids.

## Cards block

```
front: Question side
back: Answer side
front: Next card
back: ...
```
Card ids are `<lesson-id>-c<n>`, with the same stability rule.

## Output shape (content.json)

```
{ "schema_version": 1,
  "subjects": [ { id, title, pool, color, description,
                  lessons: [ { id, subject, order, title, minutes, summary, n_questions, n_cards,
                               items: [ {kind:"text", md} | {kind:"quiz", id, type, prompt, explanation, difficulty, tags, ...type fields}
                                      | {kind:"cards", cards:[{id, front, back}]} ] } ] } ] }
```

Type fields: `mcq/multi` -> `options:[{text, correct}]`; `tf` -> `answer:boolean`; `fill` -> `blanks:{id:[accepted...]}`; `numeric` -> `answer:number, tolerance:number`; `explain` -> `model_answer, rubric:[...]`; `order` -> `items:[...]` (correct order); `match` -> `pairs:[{left,right}]`. Optional: `hint`.

## Rebuilding

```
python3 tools/build_content.py content dist      # validate + content.json + guide markdown
bash tools/make_pdfs.sh                           # printable PDFs (pandoc + xelatex)
```
