import { Link, useParams } from 'react-router-dom'
import { loadLesson } from '../../lib/content'
import { useAsync } from '../../lib/useAsync'
import { AsyncView } from '../../components/Async'
import { Rich } from '../../components/Rich'

/** M1: read-only lesson view. Replaced by the interactive player in M2. */
export default function LessonPage() {
  const { lessonId = '' } = useParams()
  const [state, retry] = useAsync('lesson:' + lessonId, () => loadLesson(lessonId))
  return (
    <AsyncView state={state} retry={retry}>
      {({ subject, lesson }) => (
        <article style={{ ['--accent' as string]: subject.color }}>
          <p>
            <Link to={`/s/${subject.id}`}>← {subject.title}</Link>
          </p>
          <h1>{lesson.title}</h1>
          {lesson.items.map((it, i) =>
            it.kind === 'text' ? (
              <Rich key={i} md={it.md} />
            ) : it.kind === 'quiz' ? (
              <div key={i} className="card">
                <Rich md={it.prompt} />
              </div>
            ) : (
              <div key={i} className="card">
                <strong>Flashcards</strong>
                <ul>
                  {it.cards.map((c) => (
                    <li key={c.id}>
                      <Rich md={c.front} inline />
                    </li>
                  ))}
                </ul>
              </div>
            ),
          )}
        </article>
      )}
    </AsyncView>
  )
}
