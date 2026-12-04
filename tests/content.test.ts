import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildContent, parseLesson } from '../scripts/content-lib'

const root = path.resolve(__dirname, '..')

describe('content parity with reference output', () => {
  it('deep-equals reference-output/content.json', () => {
    const ref = JSON.parse(fs.readFileSync(path.join(root, 'reference-output/content.json'), 'utf-8'))
    const mine = JSON.parse(JSON.stringify(buildContent(path.join(root, 'content'))))
    expect(mine).toEqual(ref)
  })
})

const head = (extra = '') =>
  `---\nid: t-01\nsubject: s\norder: 1\ntitle: T\nminutes: 5\nsummary: S\n${extra}---\n`
const quiz = (body: string) => '```quiz\n' + body + '\n```\n'

function errorsFor(md: string): string[] {
  const errs: string[] = []
  parseLesson('t.md', md, (w, m) => errs.push(`${w}: ${m}`))
  return errs
}

describe('validation rules fail on bad fixtures', () => {
  const bad: [string, string, RegExp][] = [
    ['no front matter', 'hello', /no front matter/],
    ['missing front matter key', '---\nid: a\n---\nx', /front matter missing subject/],
    ['unclosed fence', head() + '```quiz\ntype: tf', /unclosed fence at line 9/],
    ['bad type', head() + quiz('type: nope\nq: x'), /bad type/],
    ['missing q', head() + quiz('type: tf\nans: true\nexp: e'), /missing q/],
    [
      'mcq needs one correct',
      head() + quiz('type: mcq\nq: x\nopt: a\nopt: b\nopt: c\nexp: e'),
      /exactly one opt\*/,
    ],
    ['mcq needs 3 options', head() + quiz('type: mcq\nq: x\nopt*: a\nopt: b\nexp: e'), /need >=3 options/],
    [
      'multi needs 2 correct',
      head() + quiz('type: multi\nq: x\nopt*: a\nopt: b\nopt: c\nexp: e'),
      /multi needs >=2/,
    ],
    ['missing exp', head() + quiz('type: tf\nq: x\nans: true'), /missing exp/],
    ['tf bad ans', head() + quiz('type: tf\nq: x\nans: maybe\nexp: e'), /tf ans must be true\/false/],
    ['fill placeholder mismatch', head() + quiz('type: fill\nq: a {{x}}\nblank: y | 1'), /fill placeholders/],
    [
      'fill blank without answers',
      head() + quiz('type: fill\nq: a {{x}}\nblank: x |'),
      /blank without answers/,
    ],
    ['numeric needs ans', head() + quiz('type: numeric\nq: x\nexp: e'), /numeric needs ans/],
    ['explain needs rubric', head() + quiz('type: explain\nq: x\nmodel: m'), /explain needs model/],
    ['order needs 3 items', head() + quiz('type: order\nq: x\nitem: a\nitem: b\nexp: e'), /order needs >=3/],
    ['match needs 3 pairs', head() + quiz('type: match\nq: x\npair: a => b\nexp: e'), /match needs >=3/],
    ['pair needs =>', head() + quiz('type: match\nq: x\npair: a b\nexp: e'), /pair needs '=>'/],
    ['text before first key', head() + quiz('stray\ntype: tf'), /text before first key/],
    ['card without back', head() + '```cards\nfront: a\n```\n', /card without back/],
    ['bad key in cards', head() + '```cards\nfront: a\nback: b\nopt: c\n```\n', /bad key in cards/],
  ]
  for (const [name, md, re] of bad)
    it(name, () => {
      const errs = errorsFor(md)
      expect(errs.length).toBeGreaterThan(0)
      expect(errs.join('\n')).toMatch(re)
      expect(errs[0]).toMatch(/^t\.md/)
    })

  it('errors carry file and line number', () => {
    const errs = errorsFor(head() + quiz('type: tf\nq: x\nans: true'))
    expect(errs[0]).toMatch(/^t\.md:9: /)
  })

  it('duplicate lesson ids and unknown subjects fail the build', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prepapp-'))
    try {
      fs.mkdirSync(path.join(dir, 's'))
      fs.writeFileSync(path.join(dir, 'subjects.json'), JSON.stringify([{ id: 's', title: 'S' }]))
      fs.writeFileSync(path.join(dir, 's/01-a.md'), head() + 'body')
      fs.writeFileSync(path.join(dir, 's/02-b.md'), head() + 'body')
      expect(() => buildContent(dir)).toThrow(/duplicate lesson id/)
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  })
})
