#!/usr/bin/env python3
"""Validate lesson markdown and emit content.json + printable study-guide markdown.

Usage: python3 build_content.py [content_dir] [out_dir]
Format reference: FORMAT.md
"""
import json, re, sys, glob, os
import yaml

CONTENT = sys.argv[1] if len(sys.argv) > 1 else "content"
OUT = sys.argv[2] if len(sys.argv) > 2 else "dist"
KEY = re.compile(r"^(type|q|opt\*?|ans|tol|blank|exp|hint|diff|tag|model|rubric|item|pair|front|back):\s?(.*)$")
FENCE = re.compile(r"^```(quiz|cards)\s*$")
TYPES = {"mcq", "multi", "tf", "fill", "numeric", "explain", "order", "match"}
errors = []


def err(where, msg):
    errors.append("%s: %s" % (where, msg))


def parse_kv(block_lines):
    """-> list of (key, value) preserving order; continuation lines join with newline."""
    out = []
    for ln in block_lines:
        m = KEY.match(ln)
        if m:
            out.append([m.group(1), m.group(2)])
        elif out:
            out[-1][1] += "\n" + ln
        elif ln.strip():
            raise ValueError("text before first key: %r" % ln)
    return [(k, v.strip()) for k, v in out]


def build_quiz(kv, qid, where):
    q = {"id": qid, "type": None, "prompt": "", "explanation": "", "difficulty": 2, "tags": []}
    opts, blanks, rubric, items, pairs = [], {}, [], [], []
    for k, v in kv:
        if k == "type": q["type"] = v
        elif k == "q": q["prompt"] = v
        elif k == "opt": opts.append({"text": v, "correct": False})
        elif k == "opt*": opts.append({"text": v, "correct": True})
        elif k == "ans": q["answer_raw"] = v
        elif k == "tol": q["tolerance"] = float(v)
        elif k == "blank":
            parts = [p.strip() for p in v.split("|")]
            blanks[parts[0]] = [p for p in parts[1:] if p]
        elif k == "exp": q["explanation"] = v
        elif k == "hint": q["hint"] = v
        elif k == "diff": q["difficulty"] = int(v)
        elif k == "tag": q["tags"] += [t.strip() for t in v.split(",") if t.strip()]
        elif k == "model": q["model_answer"] = v
        elif k == "rubric": rubric.append(v)
        elif k == "item": items.append(v)
        elif k == "pair":
            if "=>" not in v: err(where, "pair needs '=>'")
            else:
                a, b = v.split("=>", 1); pairs.append({"left": a.strip(), "right": b.strip()})
    t = q["type"]
    if t not in TYPES:
        err(where, "bad type %r" % t); return q
    if not q["prompt"]: err(where, "missing q")
    if t in ("mcq", "multi"):
        q["options"] = opts
        nc = sum(o["correct"] for o in opts)
        if len(opts) < 3: err(where, "need >=3 options")
        if t == "mcq" and nc != 1: err(where, "mcq needs exactly one opt*")
        if t == "multi" and nc < 2: err(where, "multi needs >=2 opt*")
        if not q["explanation"]: err(where, "missing exp")
    elif t == "tf":
        a = q.pop("answer_raw", "").lower()
        if a not in ("true", "false"): err(where, "tf ans must be true/false")
        q["answer"] = (a == "true")
        if not q["explanation"]: err(where, "missing exp")
    elif t == "fill":
        q["blanks"] = blanks
        ph = set(re.findall(r"\{\{(\w+)\}\}", q["prompt"]))
        if not ph or ph != set(blanks): err(where, "fill placeholders %s vs blanks %s" % (sorted(ph), sorted(blanks)))
        if any(not v for v in blanks.values()): err(where, "blank without answers")
    elif t == "numeric":
        try: q["answer"] = float(q.pop("answer_raw"))
        except Exception: err(where, "numeric needs ans")
        q.setdefault("tolerance", 0.0)
    elif t == "explain":
        q["rubric"] = rubric
        if not q.get("model_answer") or not rubric: err(where, "explain needs model + rubric")
    elif t == "order":
        q["items"] = items
        if len(items) < 3: err(where, "order needs >=3 items")
    elif t == "match":
        q["pairs"] = pairs
        if len(pairs) < 3: err(where, "match needs >=3 pairs")
    q.pop("answer_raw", None)
    return q


def parse_lesson(path):
    raw = open(path, encoding="utf-8").read()
    m = re.match(r"^---\n(.*?)\n---\n(.*)$", raw, re.S)
    if not m:
        err(path, "no front matter"); return None
    meta = yaml.safe_load(m.group(1))
    for k in ("id", "subject", "order", "title", "minutes", "summary"):
        if k not in meta: err(path, "front matter missing %s" % k)
    lines = m.group(2).split("\n")
    items, buf, i, nq, nc = [], [], 0, 0, 0

    def flush():
        txt = "\n".join(buf).strip()
        if txt: items.append({"kind": "text", "md": txt})
        buf.clear()

    while i < len(lines):
        fm = FENCE.match(lines[i])
        if not fm:
            buf.append(lines[i]); i += 1; continue
        flush()
        j = i + 1
        while j < len(lines) and lines[j].strip() != "```": j += 1
        if j >= len(lines): err(path, "unclosed fence at line %d" % (i + 1)); break
        block = lines[i + 1:j]
        where = "%s:%d" % (os.path.basename(path), i + 1)
        try:
            if fm.group(1) == "quiz":
                nq += 1
                items.append(dict(kind="quiz", **build_quiz(parse_kv(block), "%s-q%d" % (meta["id"], nq), where)))
            else:
                cards, cur = [], {}
                for k, v in parse_kv(block):
                    if k == "front":
                        if cur: cards.append(cur)
                        cur = {"front": v}
                    elif k == "back": cur["back"] = v
                    else: err(where, "bad key in cards: %s" % k)
                if cur: cards.append(cur)
                for c in cards:
                    nc += 1
                    c["id"] = "%s-c%d" % (meta["id"], nc)
                    if "back" not in c: err(where, "card without back")
                items.append({"kind": "cards", "cards": cards})
        except Exception as e:
            err(where, str(e))
        i = j + 1
    flush()
    meta["items"] = items
    meta["n_questions"] = nq
    meta["n_cards"] = nc
    return meta


def render_q(q, n):
    t = q["type"]; p = q["prompt"]
    if t == "fill": p = re.sub(r"\{\{\w+\}\}", r"\\_\\_\\_\\_", p)
    out = ["**%d.** %s" % (n, p), ""]
    ans = ""
    if t in ("mcq", "multi"):
        for k, o in enumerate(q["options"]): out.append("%s. %s" % ("abcdefgh"[k], o["text"]))
        ans = ", ".join("abcdefgh"[k] for k, o in enumerate(q["options"]) if o["correct"])
    elif t == "tf": out.append("(True / False)"); ans = str(q["answer"])
    elif t == "fill": ans = "; ".join("`%s`" % " / ".join(v).replace("`", "'") for v in q["blanks"].values())
    elif t == "numeric": ans = "%g" % q["answer"]
    elif t == "explain": ans = q["model_answer"] + "\n\n    Rubric: " + "; ".join(q["rubric"])
    elif t == "order":
        out.append("(put in the correct order)")
        for k, s in enumerate(sorted(q["items"])): out.append("- " + s)
        ans = " → ".join(q["items"])
    elif t == "match":
        for pr in q["pairs"]: out.append("- " + pr["left"])
        ans = "; ".join("%s ⇒ %s" % (pr["left"], pr["right"]) for pr in q["pairs"])
    out.append("")
    return "\n".join(out), "**%d.** %s  \n%s" % (n, ans, q["explanation"] if q["explanation"] else "")


def main():
    subjects = {}
    for path in sorted(glob.glob(os.path.join(CONTENT, "*", "*.md"))):
        les = parse_lesson(path)
        if les: subjects.setdefault(les["subject"], []).append(les)
    ids = set()
    for s, ls in subjects.items():
        ls.sort(key=lambda l: l["order"])
        for l in ls:
            if l["id"] in ids: err(l["id"], "duplicate lesson id")
            ids.add(l["id"])
    if errors:
        print("VALIDATION ERRORS (%d):" % len(errors))
        print("\n".join(errors)); sys.exit(1)
    os.makedirs(OUT, exist_ok=True)
    meta = json.load(open(os.path.join(CONTENT, "subjects.json"), encoding="utf-8"))
    out_subjects = []
    for m in meta:
        if m["id"] not in subjects: err("subjects.json", "no lessons for %s" % m["id"]); continue
        out_subjects.append(dict(m, lessons=subjects[m["id"]]))
    if errors:
        print("VALIDATION ERRORS (%d):" % len(errors)); print("\n".join(errors)); sys.exit(1)
    json.dump({"schema_version": 1, "subjects": out_subjects}, open(os.path.join(OUT, "content.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for s, ls in subjects.items():
        md = ["---", "title: \"%s – Study Guide\"" % s.title().replace("Ml", "ML"), "---", ""]
        for l in ls:
            md += ["\\newpage", "", "# %d. %s" % (l["order"], l["title"]), "", "*About %d min · %s*" % (l["minutes"], l["summary"]), ""]
            answers, n = [], 0
            for it in l["items"]:
                if it["kind"] == "text":
                    md += [re.sub(r"^## ", "## ", it["md"]), ""]
                elif it["kind"] == "cards":
                    md += ["**Flashcards**", ""]
                    for c in it["cards"]: md += ["- **%s** → %s" % (c["front"], c["back"])]
                    md += [""]
                else:
                    n += 1; qmd, a = render_q(it, n); md += ["> **Check yourself**", ""] + ["> " + x for x in qmd.split("\n")]; answers.append(a)
            if answers: md += ["## Answers", ""] + [a + "\n" for a in answers]
        open(os.path.join(OUT, "%s.md" % s), "w", encoding="utf-8").write("\n".join(md))
    tot = {s: (len(ls), sum(l["n_questions"] for l in ls), sum(l["n_cards"] for l in ls)) for s, ls in subjects.items()}
    print("OK", tot)


if __name__ == "__main__":
    main()
