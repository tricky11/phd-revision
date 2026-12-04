import { Link, useParams } from 'react-router-dom'
import { loadIndex } from '../lib/content'
import { useAsync } from '../lib/useAsync'
import { AsyncView } from '../components/Async'
import { ProgressRing } from '../components/ProgressRing'
import { lessonStats, subjectMastery } from '../lib/selectors'
import { useStore } from '../store'

export default function SubjectPage() {
  const { subject = '' } = useParams()
  const [state, retry] = useAsync('index', loadIndex)
  const items = useStore((s) => s.items)
  return (
    <AsyncView state={state} retry={retry}>
      {(idx) => {
        const s = idx.subjects.find((x) => x.id === subject)
        if (!s)
          return (
            <p>
              Unknown subject. <Link to="/">Go home</Link>
            </p>
          )
        return (
          <div style={{ ['--accent' as string]: s.color }}>
            <p>
              <Link to="/">← Home</Link>
            </p>
            <div className="row">
              <ProgressRing value={subjectMastery(s, items)} label={s.title} size={72} />
              <h1>{s.title}</h1>
            </div>
            <p className="muted">{s.description}</p>
            <ol className="lesson-list">
              {s.lessons.map((l) => {
                const st = lessonStats(l, items)
                return (
                  <li key={l.id}>
                    <Link to={`/l/${l.id}`} className="card lesson-row">
                      <span className="num">{l.order}</span>
                      <span className="grow">
                        <strong>{l.title}</strong>
                        <span className="muted small block">{l.summary}</span>
                        <span className="muted small block">
                          {l.minutes} min · {st.attempted}/{st.total} questions answered · mastery{' '}
                          {Math.round(st.mastery * 100)}%{st.complete ? ' · ✓ complete' : ''}
                        </span>
                        <span className="progress" aria-hidden="true">
                          <span
                            style={{
                              display: 'block',
                              height: '100%',
                              width: `${st.mastery * 100}%`,
                              background: 'var(--accent)',
                            }}
                          />
                        </span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ol>
          </div>
        )
      }}
    </AsyncView>
  )
}
