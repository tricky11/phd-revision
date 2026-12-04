import { Link, useParams } from 'react-router-dom'
import { loadIndex } from '../lib/content'
import { useAsync } from '../lib/useAsync'
import { AsyncView } from '../components/Async'

export default function SubjectPage() {
  const { subject = '' } = useParams()
  const [state, retry] = useAsync('index', loadIndex)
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
            <h1>{s.title}</h1>
            <p className="muted">{s.description}</p>
            <ol className="lesson-list">
              {s.lessons.map((l) => (
                <li key={l.id}>
                  <Link to={`/l/${l.id}`} className="card lesson-row">
                    <span className="num">{l.order}</span>
                    <span>
                      <strong>{l.title}</strong>
                      <span className="muted small block">{l.summary}</span>
                      <span className="muted small block">
                        {l.minutes} min · {l.n_questions} questions · {l.n_cards} cards
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        )
      }}
    </AsyncView>
  )
}
