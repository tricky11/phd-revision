// Renders every authored string through the app's markdown+KaTeX pipeline and reports math errors
// and suspicious non-LaTeX notation. Usage: tsx scripts/check-math.ts
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'

type J = any
const dir = path.resolve(import.meta.dirname, '../src/generated')
const strings: { where: string; s: string }[] = []
for (const f of fs.readdirSync(dir).filter((f) => f.startsWith('content-'))) {
  const sub: J = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8'))
  for (const l of sub.lessons) {
    const add = (k: string, s: unknown) =>
      typeof s === 'string' && s && strings.push({ where: `${l.id} ${k}`, s })
    for (const it of l.items) {
      if (it.kind === 'text') add('text', it.md)
      else if (it.kind === 'cards')
        it.cards.forEach((c: J) => (add(c.id + ' front', c.front), add(c.id + ' back', c.back)))
      else {
        add(it.id + ' q', it.prompt?.replace(/\{\{(\w+)\}\}/g, 'X'))
        add(it.id + ' exp', it.explanation)
        add(it.id + ' hint', it.hint)
        add(it.id + ' model', it.model_answer)
        it.options?.forEach((o: J, i: number) => add(`${it.id} opt${i}`, o.text))
        it.rubric?.forEach((r: string, i: number) => add(`${it.id} rubric${i}`, r))
        it.items?.forEach((r: string, i: number) => add(`${it.id} item${i}`, r))
        it.pairs?.forEach(
          (p: J, i: number) => (add(`${it.id} pairL${i}`, p.left), add(`${it.id} pairR${i}`, p.right)),
        )
      }
    }
  }
}

let errors = 0
let warns = 0
const mathCount = { n: 0 }

// The stylesheet the app imports must come from the same KaTeX version as the renderer: the class
// names for sub/superscript sizing differ between versions, and a mismatch renders every subscript
// at full size on the baseline.
{
  const css = fs.readFileSync(createRequire(import.meta.url).resolve('katex/dist/katex.min.css'), 'utf-8')
  const html = renderToStaticMarkup(
    createElement(ReactMarkdown, { remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }, '$x_i$'),
  )
  const cls = /class="([a-z-]*sizing reset-size\d+ size\d+)/.exec(html)?.[1]
  const selector = cls ? '.' + cls.split(' ').join('.') : undefined
  if (!selector || !css.includes(selector)) {
    errors++
    console.log(`ERROR  KaTeX CSS does not match the renderer (${selector ?? 'no sizing class found'}).`)
    console.log('       Pin "katex" to the version rehype-katex depends on.')
  }
}
for (const { where, s } of strings) {
  const html = renderToStaticMarkup(
    createElement(
      ReactMarkdown,
      { remarkPlugins: [remarkGfm, remarkMath], rehypePlugins: [[rehypeKatex, { strict: 'warn' }]] },
      s,
    ),
  )
  mathCount.n += (html.match(/class="katex"/g) ?? []).length
  // remark-math parses a one-line $$...$$ as inline math; display math needs $$ on its own lines.
  if (where.endsWith(' text') && /^\s*\$\$.+\$\$\s*$/m.test(s)) {
    errors++
    console.log(`ERROR  ${where}: one-line $$...$$ renders inline; put each $$ on its own line`)
  }
  if (html.includes('katex-error')) {
    errors++
    const m = /title="([^"]*)"/.exec(html)
    console.log(`ERROR  ${where}: ${m?.[1] ?? 'katex error'}\n       ${s.slice(0, 160).replace(/\n/g, ' ')}`)
  }
  // Heuristics for notation that should be LaTeX: strip math, then look at the prose.
  const prose = s
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$]*\$/g, ' ')
    .replace(/`[^`]*`/g, ' ')
  const odd = (s.split('\\$').join('').split('$').length - 1) % 2
  const hits = [
    odd && 'odd number of $',
    /[A-Za-z0-9)\]]\^[A-Za-z0-9({-]/.test(prose) && 'caret outside math',
    /[A-Za-z]_[A-Za-z0-9{]/.test(
      prose.replace(/[A-Za-z0-9]+_[a-z]+\b/g, (x) => (/^(prob|algo|ml)/.test(x) ? '' : x)),
    ) && 'underscore subscript outside math',
    /[∑∏∫√∞≤≥≠≈∈∉⊂⊆∪∩→⇒∀∃λσμθπαβγδεΣΩ×·±∂∇]/.test(prose) && 'unicode math symbol outside math',
    /\bsqrt\(|\bsum_|\binf\b|<=|>=|!=|->/.test(prose) && 'ASCII math operator outside math',
    /\b\d+\/\d+\b/.test(prose) && 'plain fraction outside math',
    /\bE\[|\bVar\(|\bP\(|\bCov\(/.test(prose) && 'probability notation outside math',
    /\bO\(|\bΘ\(|\bTheta\(|\bOmega\(/.test(prose) && 'big-O outside math',
  ].filter(Boolean)
  if (hits.length) {
    warns++
    console.log(
      `WARN   ${where}: ${hits.join(', ')}\n       ${prose.replace(/\s+/g, ' ').trim().slice(0, 160)}`,
    )
  }
}
console.log(
  `\nchecked ${strings.length} strings, ${mathCount.n} math spans: ${errors} KaTeX errors, ${warns} notation warnings`,
)
process.exit(errors ? 1 : 0)
