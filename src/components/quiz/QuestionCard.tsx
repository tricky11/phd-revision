import { useEffect, useMemo, useRef, useState } from 'react'
import type { Explain, Fill, Match, Mcq, Q, Tf } from '../../types'
import { Rich } from '../Rich'
import { fillMarkup } from '../../lib/fill'
import {
  grade,
  matchRights,
  optionOrder,
  orderStart,
  type Grade,
  type Response,
  type Result,
} from '../../lib/grading'

export interface AttemptInput {
  questionId: string
  correct: Result
  confidence?: 1 | 2 | 3
  hinted: boolean
  ms: number
  response?: Response
  override?: boolean
}

export interface Amend {
  correct?: Result
  override?: boolean
  note?: string
}

interface Props {
  q: Q
  seed: string
  confidenceOn: boolean
  onSubmit: (a: AttemptInput) => void
  onAmend: (p: Amend) => void
  onNext: () => void
  nextLabel?: string
  onSkip?: () => void
}

const CONF_LABELS = ['Guess', 'Fairly sure', 'Certain'] as const

export function QuestionCard({
  q,
  seed,
  confidenceOn,
  onSubmit,
  onAmend,
  onNext,
  nextLabel = 'Continue',
  onSkip,
}: Props) {
  const [resp, setResp] = useState<Response>(() => initial(q, seed))
  const [conf, setConf] = useState<1 | 2 | 3 | undefined>()
  const [hintShown, setHintShown] = useState(false)
  const [graded, setGraded] = useState<Grade | null>(null)
  const [final, setFinal] = useState<Result | null>(null)
  const [revealed, setRevealed] = useState(false) // explain
  const [note, setNote] = useState('')
  const start = useRef(Date.now())
  const nextRef = useRef<HTMLButtonElement>(null)
  const done = final !== null
  const isExplain = q.type === 'explain'

  const finish = (g: Grade, r: Response) => {
    setGraded(g)
    setFinal(g.result)
    onSubmit({
      questionId: q.id,
      correct: g.result,
      confidence: isExplain ? undefined : conf,
      hinted: hintShown,
      ms: Date.now() - start.current,
      response: r,
    })
  }
  const check = () => {
    if (done) return
    if (isExplain) return
    finish(grade(q, resp), resp)
  }

  // Keyboard: Enter checks (or continues), 1-9 picks options.
  const stateRef = useRef({ check, done, resp, q, onNext })
  stateRef.current = { check, done, resp, q, onNext }
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const s = stateRef.current
      const t = e.target as HTMLElement
      const tag = t.tagName
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Enter') {
        if (tag === 'BUTTON' || tag === 'A' || tag === 'TEXTAREA' || tag === 'SELECT') return
        e.preventDefault()
        if (s.done) s.onNext()
        else s.check()
        return
      }
      if (s.done || (tag === 'INPUT' && (t as HTMLInputElement).type === 'text') || tag === 'TEXTAREA') return
      const n = Number(e.key)
      if (!Number.isInteger(n) || n < 1) return
      if (s.q.type === 'mcq' || s.q.type === 'multi') {
        const order = ordersRef.current
        const idx = order[n - 1]
        if (idx === undefined) return
        if (s.q.type === 'mcq') setResp({ type: 'mcq', selected: idx })
        else
          setResp((r) => {
            const cur = (r as { selected: number[] }).selected
            return {
              type: 'multi',
              selected: cur.includes(idx) ? cur.filter((x) => x !== idx) : [...cur, idx],
            }
          })
      } else if (s.q.type === 'tf' && n <= 2) setResp({ type: 'tf', value: n === 1 })
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  const order = useMemo(() => (q.type === 'mcq' || q.type === 'multi' ? optionOrder(q, seed) : []), [q, seed])
  const ordersRef = useRef<number[]>(order)
  ordersRef.current = order

  useEffect(() => {
    if (done) nextRef.current?.focus()
  }, [done])

  const ok = final === true
  const partial = final === 'partial'

  return (
    <section className="qcard card" aria-label="Question">
      <div className="qmeta muted small">
        {q.type} · {'●'.repeat(q.difficulty)}
        {'○'.repeat(3 - q.difficulty)} {q.tags.length ? '· ' + q.tags.join(', ') : ''}
      </div>
      {q.type !== 'fill' && <Rich md={q.prompt} />}

      <fieldset className="qbody" disabled={done && !isExplain}>
        <legend className="sr">Answer</legend>
        {q.type === 'mcq' || q.type === 'multi' ? (
          <Options q={q} order={order} resp={resp} setResp={setResp} done={done} />
        ) : q.type === 'tf' ? (
          <TfInput q={q} resp={resp} setResp={setResp} done={done} />
        ) : q.type === 'fill' ? (
          <FillInput q={q} resp={resp} setResp={setResp} graded={graded} />
        ) : q.type === 'numeric' ? (
          <NumericInput resp={resp} setResp={setResp} />
        ) : q.type === 'order' ? (
          <OrderInput resp={resp} setResp={setResp} done={done} />
        ) : q.type === 'match' ? (
          <MatchInput q={q} seed={seed} resp={resp} setResp={setResp} graded={graded} />
        ) : q.type === 'explain' ? (
          <ExplainInput
            q={q}
            resp={resp}
            setResp={setResp}
            revealed={revealed}
            done={done}
            onReveal={() => setRevealed(true)}
            onFinish={() => {
              finish(grade(q, resp), resp)
            }}
          />
        ) : null}
      </fieldset>

      {!done && (
        <div className="qactions">
          {confidenceOn && !isExplain && (
            <div role="radiogroup" aria-label="Confidence" className="conf">
              <span className="muted small">How sure are you?</span>
              {CONF_LABELS.map((l, i) => (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  aria-checked={conf === i + 1}
                  className={'chip' + (conf === i + 1 ? ' on' : '')}
                  onClick={() => setConf((i + 1) as 1 | 2 | 3)}
                >
                  {l}
                </button>
              ))}
            </div>
          )}
          <div className="row">
            {q.hint && !hintShown && (
              <button type="button" className="btn" onClick={() => setHintShown(true)}>
                Show hint (half credit)
              </button>
            )}
            {!isExplain && (
              <button type="button" className="btn primary" onClick={check}>
                Check
              </button>
            )}
            {onSkip && (
              <button type="button" className="btn" onClick={onSkip}>
                Skip
              </button>
            )}
          </div>
          {q.hint && hintShown && (
            <p className="hint">
              <strong>Hint: </strong>
              <Rich md={q.hint} inline />
            </p>
          )}
        </div>
      )}

      {done && (
        <div
          className={'feedback ' + (ok ? 'good' : partial ? 'part' : 'bad')}
          aria-live="polite"
          role="status"
        >
          <p className="verdict">
            <span aria-hidden="true">{ok ? '✓' : partial ? '◐' : '✗'}</span>{' '}
            {ok ? 'Correct' : partial ? 'Partly correct' : 'Not quite'}
          </p>
          {graded?.feedback.map((f, i) => (
            <p key={i} className="small">
              {f}
            </p>
          ))}
          {isExplain ? null : <Rich md={q.explanation} />}
          {q.type === 'explain' && q.explanation && <Rich md={q.explanation} />}
          {q.type === 'fill' && !ok && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setFinal(true)
                onAmend({ correct: true, override: true })
              }}
            >
              I was actually right
            </button>
          )}
          {q.type === 'fill' && ok && graded && graded.result === false && (
            <p className="small muted">Marked correct by your override.</p>
          )}
          {!ok && (
            <label className="block">
              <span className="small muted">Why I was wrong (optional)</span>
              <textarea
                className="note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onBlur={() => note && onAmend({ note })}
              />
            </label>
          )}
          <button
            ref={nextRef}
            type="button"
            className="btn primary"
            onClick={() => (note && onAmend({ note }), onNext())}
          >
            {nextLabel}
          </button>
        </div>
      )}
    </section>
  )
}

function initial(q: Q, seed: string): Response {
  switch (q.type) {
    case 'mcq':
      return { type: 'mcq', selected: null }
    case 'multi':
      return { type: 'multi', selected: [] }
    case 'tf':
      return { type: 'tf', value: null }
    case 'fill':
      return { type: 'fill', values: {} }
    case 'numeric':
      return { type: 'numeric', text: '' }
    case 'explain':
      return { type: 'explain', ticked: [], notes: '' }
    case 'order':
      return { type: 'order', order: orderStart(q, seed) }
    case 'match':
      return { type: 'match', chosen: {} }
  }
}

type SetResp = (r: Response | ((r: Response) => Response)) => void

function Options({
  q,
  order,
  resp,
  setResp,
  done,
}: {
  q: Mcq
  order: number[]
  resp: Response
  setResp: SetResp
  done: boolean
}) {
  const multi = q.type === 'multi'
  const sel = multi
    ? (resp as { selected: number[] }).selected
    : [(resp as { selected: number | null }).selected]
  return (
    <div className="opts">
      {order.map((i, pos) => {
        const o = q.options[i]
        const picked = sel.includes(i)
        return (
          <label
            key={i}
            className={
              'opt' +
              (picked ? ' picked' : '') +
              (done && o.correct ? ' right' : '') +
              (done && picked && !o.correct ? ' wrong' : '')
            }
          >
            <input
              type={multi ? 'checkbox' : 'radio'}
              name={q.id}
              checked={picked}
              onChange={() =>
                multi
                  ? setResp({
                      type: 'multi',
                      selected: picked ? (sel as number[]).filter((x) => x !== i) : [...(sel as number[]), i],
                    })
                  : setResp({ type: 'mcq', selected: i })
              }
            />
            <span className="key" aria-hidden="true">
              {pos + 1}
            </span>
            <span className="optbody">
              <Rich md={o.text} inline />
              {done && o.correct && <span className="tag good"> ✓ correct</span>}
              {done && picked && !o.correct && <span className="tag bad"> ✗ your choice</span>}
            </span>
          </label>
        )
      })}
      {multi && <p className="muted small">Select all that apply.</p>}
    </div>
  )
}

function TfInput({ q, resp, setResp, done }: { q: Tf; resp: Response; setResp: SetResp; done: boolean }) {
  const v = (resp as { value: boolean | null }).value
  return (
    <div className="tf" role="radiogroup" aria-label="True or false">
      {[true, false].map((b) => (
        <button
          key={String(b)}
          type="button"
          role="radio"
          aria-checked={v === b}
          className={'btn big' + (v === b ? ' on' : '') + (done && q.answer === b ? ' right' : '')}
          onClick={() => setResp({ type: 'tf', value: b })}
        >
          {b ? 'True' : 'False'}
          {done && q.answer === b ? ' ✓' : ''}
        </button>
      ))}
    </div>
  )
}

function FillInput({
  q,
  resp,
  setResp,
  graded,
}: {
  q: Fill
  resp: Response
  setResp: SetResp
  graded: Grade | null
}) {
  const values = (resp as { values: Record<string, string> }).values
  return (
    <div className="fill">
      <Rich md={fillMarkup(q.prompt)} />
      <div className="blanks">
        {Object.keys(q.blanks).map((id) => {
          const bad = graded?.detail && !graded.detail[id]
          return (
            <label key={id} className="blankrow">
              <span className="blanklabel">({id})</span>
              <input
                type="text"
                className={'blank' + (graded ? (bad ? ' wrong' : ' right') : '')}
                aria-label={`Blank ${id}`}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                value={values[id] ?? ''}
                onChange={(e) => setResp({ type: 'fill', values: { ...values, [id]: e.target.value } })}
              />
            </label>
          )
        })}
      </div>
    </div>
  )
}

function NumericInput({ resp, setResp }: { resp: Response; setResp: SetResp }) {
  return (
    <input
      type="text"
      inputMode="decimal"
      className="num-in"
      aria-label="Your answer (number or fraction like 1/6)"
      placeholder="e.g. 0.25 or 1/4"
      autoComplete="off"
      value={(resp as { text: string }).text}
      onChange={(e) => setResp({ type: 'numeric', text: e.target.value })}
    />
  )
}

function OrderInput({ resp, setResp, done }: { resp: Response; setResp: SetResp; done: boolean }) {
  const list = (resp as { order: string[] }).order
  const move = (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= list.length) return
    const a = list.slice()
    ;[a[i], a[j]] = [a[j], a[i]]
    setResp({ type: 'order', order: a })
  }
  return (
    <div>
      <p className="muted small">Put in the correct order, using the arrow buttons.</p>
      <ol className="order">
        {list.map((s, i) => (
          <li key={s} className="orow">
            <span className="grow">
              <Rich md={s} inline />
            </span>
            <button
              type="button"
              className="btn sm"
              disabled={i === 0 || done}
              aria-label={`Move up: ${s}`}
              onClick={() => move(i, -1)}
            >
              ↑
            </button>
            <button
              type="button"
              className="btn sm"
              disabled={i === list.length - 1 || done}
              aria-label={`Move down: ${s}`}
              onClick={() => move(i, 1)}
            >
              ↓
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

function MatchInput({
  q,
  seed,
  resp,
  setResp,
  graded,
}: {
  q: Match
  seed: string
  resp: Response
  setResp: SetResp
  graded: Grade | null
}) {
  const chosen = (resp as { chosen: Record<string, string> }).chosen
  const rights = useMemo(() => matchRights(q, seed), [q, seed])
  return (
    <div className="match">
      {q.pairs.map((p) => (
        <div key={p.left} className="mrow">
          <span className="grow">
            <Rich md={p.left} inline />
          </span>
          <select
            aria-label={`Match for: ${p.left}`}
            value={chosen[p.left] ?? ''}
            onChange={(e) => setResp({ type: 'match', chosen: { ...chosen, [p.left]: e.target.value } })}
          >
            <option value="">Select…</option>
            {rights.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          {graded?.detail && (
            <span className={graded.detail[p.left] ? 'tag good' : 'tag bad'}>
              {graded.detail[p.left] ? '✓' : `✗ ${p.right}`}
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

function ExplainInput({
  q,
  resp,
  setResp,
  revealed,
  done,
  onReveal,
  onFinish,
}: {
  q: Explain
  resp: Response
  setResp: SetResp
  revealed: boolean
  done: boolean
  onReveal: () => void
  onFinish: () => void
}) {
  const r = resp as { ticked: number[]; notes?: string }
  return (
    <div>
      <label className="block">
        <span className="small muted">Your answer (optional notes; say it aloud first)</span>
        <textarea
          className="note"
          rows={4}
          value={r.notes ?? ''}
          onChange={(e) => setResp({ ...r, type: 'explain', notes: e.target.value })}
        />
      </label>
      {!revealed ? (
        <button type="button" className="btn primary" onClick={onReveal}>
          Reveal model answer
        </button>
      ) : (
        <div>
          <h3 className="small">Model answer</h3>
          <Rich md={q.model_answer} />
          <h3 className="small">What did you cover?</h3>
          <ul className="rubric">
            {q.rubric.map((item, i) => (
              <li key={i}>
                <label>
                  <input
                    type="checkbox"
                    disabled={done}
                    checked={r.ticked.includes(i)}
                    onChange={() =>
                      setResp({
                        ...r,
                        type: 'explain',
                        ticked: r.ticked.includes(i) ? r.ticked.filter((x) => x !== i) : [...r.ticked, i],
                      })
                    }
                  />{' '}
                  <Rich md={item} inline />
                </label>
              </li>
            ))}
          </ul>
          {!done && (
            <button type="button" className="btn primary" onClick={onFinish}>
              Done
            </button>
          )}
        </div>
      )}
    </div>
  )
}
