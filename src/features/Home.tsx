import { Link } from 'react-router-dom'
import { loadIndex } from '../lib/content'
import { useAsync } from '../lib/useAsync'
import { AsyncView } from '../components/Async'

export default function Home() {
  const [state, retry] = useAsync('index', loadIndex)
  return (
    <>
      <h1>Subjects</h1>
      <AsyncView state={state} retry={retry}>
        {(idx) => (
          <div className="grid">
            {idx.subjects.map((s) => (
              <Link
                key={s.id}
                to={`/s/${s.id}`}
                className="card subject-card"
                style={{ ['--accent' as string]: s.color }}
              >
                <h2>{s.title}</h2>
                <p className="muted">{s.description}</p>
                <p className="muted small">
                  {s.lessons.length} lessons · {s.lessons.reduce((a, l) => a + l.n_questions, 0)} questions
                </p>
              </Link>
            ))}
          </div>
        )}
      </AsyncView>
    </>
  )
}
