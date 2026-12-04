import { loadAll, type AllContent } from '../lib/content'
import { useAsync } from '../lib/useAsync'
import { AsyncView } from '../components/Async'
import { latestAttempts } from '../lib/selectors'
import { mastery } from '../lib/srs'
import { useStore } from '../store'

export default function Stats() {
  const [state, retry] = useAsync('all', loadAll)
  return (
    <>
      <h1>Progress</h1>
      <AsyncView state={state} retry={retry}>
        {(all) => <Body all={all} />}
      </AsyncView>
    </>
  )
}

const pct = (n: number, d: number) => (d ? Math.round((100 * n) / d) : 0)

function Body({ all }: { all: AllContent }) {
  const attempts = useStore((s) => s.attempts)
  const items = useStore((s) => s.items)
  const studyLog = useStore((s) => s.studyLog)

  // Accuracy: partial counts as half.
  const credit = (c: boolean | 'partial') => (c === true ? 1 : c === 'partial' ? 0.5 : 0)
  const bySubject = new Map<string, { ok: number; n: number }>()
  const byTag = new Map<string, { ok: number; n: number; ids: Set<string> }>()
  for (const a of attempts) {
    const r = all.questions.get(a.questionId)
    if (!r) continue
    const sub = bySubject.get(r.subject.id) ?? { ok: 0, n: 0 }
    sub.n++
    sub.ok += credit(a.correct)
    bySubject.set(r.subject.id, sub)
    for (const t of r.q.tags) {
      const e = byTag.get(t) ?? { ok: 0, n: 0, ids: new Set<string>() }
      e.n++
      e.ok += credit(a.correct)
      e.ids.add(a.questionId)
      byTag.set(t, e)
    }
  }
  const tagRows = [...byTag].map(([tag, e]) => ({
    tag,
    acc: e.ok / e.n,
    n: e.n,
    m: mastery([...e.ids], items),
  }))
  const weakest = tagRows
    .filter((t) => t.n >= 2)
    .sort((a, b) => a.acc - b.acc || a.m - b.m)
    .slice(0, 8)

  // Calibration: for each confidence level, share of attempts that were correct.
  const calib = [1, 2, 3].map((c) => {
    const at = attempts.filter((a) => a.confidence === c)
    return { c, n: at.length, acc: at.length ? at.filter((a) => a.correct === true).length / at.length : 0 }
  })
  const days = Object.entries(studyLog).sort().slice(-14)
  const maxMin = Math.max(1, ...days.map(([, ms]) => ms / 60000))
  const latest = latestAttempts(attempts)

  if (!attempts.length)
    return (
      <p className="card">
        No data yet. Answer some questions and your accuracy, calibration and weakest tags will appear here.
      </p>
    )

  return (
    <>
      <p className="muted">
        {latest.size} questions attempted · {attempts.length} attempts in total.
      </p>

      <h2>Accuracy by subject</h2>
      <table className="table">
        <thead>
          <tr>
            <th>Subject</th>
            <th>Attempts</th>
            <th>Accuracy</th>
          </tr>
        </thead>
        <tbody>
          {all.subjects.map((s) => {
            const e = bySubject.get(s.id) ?? { ok: 0, n: 0 }
            return (
              <tr key={s.id}>
                <td>{s.title}</td>
                <td>{e.n}</td>
                <td>{pct(e.ok, e.n)}%</td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <h2>Calibration</h2>
      <p className="muted small">
        If you are well calibrated the bars match the ideal marks: Guess ≈ 33%, Fairly sure ≈ 66%, Certain ≈
        90%+.
      </p>
      <svg
        viewBox="0 0 300 150"
        role="img"
        aria-label={`Accuracy by confidence: ${calib.map((x) => `${['Guess', 'Fairly sure', 'Certain'][x.c - 1]} ${pct(x.acc, 1)}% over ${x.n} attempts`).join('; ')}`}
        className="chart"
      >
        {[0, 50, 100].map((g) => (
          <g key={g}>
            <line x1="40" x2="290" y1={120 - g} y2={120 - g} stroke="var(--line)" />
            <text x="34" y={124 - g} textAnchor="end" fontSize="9" fill="currentColor">
              {g}%
            </text>
          </g>
        ))}
        {calib.map((x, i) => {
          const cx = 70 + i * 80
          const ideal = [33, 66, 92][i]
          return (
            <g key={x.c}>
              <rect
                x={cx - 20}
                y={120 - x.acc * 100}
                width="40"
                height={x.acc * 100}
                fill="var(--accent-bg)"
              />
              <line
                x1={cx - 26}
                x2={cx + 26}
                y1={120 - ideal}
                y2={120 - ideal}
                stroke="currentColor"
                strokeDasharray="3 2"
              />
              <text x={cx} y="136" textAnchor="middle" fontSize="9" fill="currentColor">
                {['Guess', 'Sure', 'Certain'][i]}
              </text>
              <text x={cx} y="146" textAnchor="middle" fontSize="8" fill="currentColor">
                n={x.n} · {pct(x.acc, 1)}%
              </text>
            </g>
          )
        })}
      </svg>
      <p className="small">
        Dashed line marks the ideal accuracy for each confidence level.{' '}
        {calib[2].n && calib[2].acc < 0.85
          ? 'Your “Certain” answers are wrong too often: slow down on those.'
          : ''}
      </p>

      <h2>Weakest tags</h2>
      {weakest.length ? (
        <ol>
          {weakest.map((t) => (
            <li key={t.tag}>
              {t.tag}: {pct(t.acc, 1)}% accurate over {t.n} attempts, mastery {Math.round(t.m * 100)}%
            </li>
          ))}
        </ol>
      ) : (
        <p className="muted">Needs at least two attempts per tag.</p>
      )}

      <h2>Time per day (minutes)</h2>
      <ul className="bars">
        {days.map(([d, ms]) => (
          <li key={d}>
            <span className="small">{d}</span>
            <span className="bar" style={{ width: `${(ms / 60000 / maxMin) * 100}%` }} />
            <span className="small">{Math.round(ms / 60000)}</span>
          </li>
        ))}
      </ul>

      <h2>Accuracy by tag</h2>
      <table className="table">
        <thead>
          <tr>
            <th>Tag</th>
            <th>Attempts</th>
            <th>Accuracy</th>
            <th>Mastery</th>
          </tr>
        </thead>
        <tbody>
          {tagRows
            .sort((a, b) => a.tag.localeCompare(b.tag))
            .map((t) => (
              <tr key={t.tag}>
                <td>{t.tag}</td>
                <td>{t.n}</td>
                <td>{pct(t.acc, 1)}%</td>
                <td>{Math.round(t.m * 100)}%</td>
              </tr>
            ))}
        </tbody>
      </table>
    </>
  )
}
