import { lazy, Suspense, useEffect } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import Home from './features/Home'
import { useStore } from './store'

const SubjectPage = lazy(() => import('./features/SubjectPage'))
const LessonPage = lazy(() => import('./features/lesson/LessonPage'))
const Mistakes = lazy(() => import('./features/Mistakes'))
const Review = lazy(() => import('./features/review/Review'))
const Practice = lazy(() => import('./features/practice/Practice'))
const Stats = lazy(() => import('./features/Stats'))
const Cards = lazy(() => import('./features/cards/Cards'))
const Interview = lazy(() => import('./features/interview/Interview'))
const Settings = lazy(() => import('./features/Settings'))

const FONT = ['15px', '17px', '19.5px']

export default function App() {
  const theme = useStore((s) => s.settings.theme)
  const fontSize = useStore((s) => s.settings.fontSize)
  const storageOk = useStore((s) => s.storageOk)
  useEffect(() => {
    const r = document.documentElement
    if (theme === 'system') r.removeAttribute('data-theme')
    else r.setAttribute('data-theme', theme)
    r.style.setProperty('--fs', FONT[fontSize] ?? FONT[1])
  }, [theme, fontSize])
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <NavLink to="/" className="brand">
          Interview Prep
        </NavLink>
        <nav aria-label="Main" className="nav">
          <NavLink to="/review">Review</NavLink>
          <NavLink to="/practice">Practice</NavLink>
          <NavLink to="/cards">Cards</NavLink>
          <NavLink to="/interview">Interview</NavLink>
          <NavLink to="/mistakes">Mistakes</NavLink>
          <NavLink to="/stats">Stats</NavLink>
          <NavLink to="/settings">Settings</NavLink>
        </nav>
      </header>
      {!storageOk && (
        <p role="alert" className="banner">
          Browser storage is unavailable, so progress will be lost when you close this tab. Use Settings →
          Export to save it.
        </p>
      )}
      <main id="main" className="page">
        <Suspense
          fallback={
            <p role="status" className="muted">
              Loading…
            </p>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/s/:subject" element={<SubjectPage />} />
            <Route path="/l/:lessonId" element={<LessonPage />} />
            <Route path="/review" element={<Review />} />
            <Route path="/practice" element={<Practice />} />
            <Route path="/cards" element={<Cards />} />
            <Route path="/interview" element={<Interview />} />
            <Route path="/mistakes" element={<Mistakes />} />
            <Route path="/stats" element={<Stats />} />
            <Route path="/settings" element={<Settings />} />
            <Route
              path="*"
              element={
                <p>
                  Page not found. <NavLink to="/">Go home</NavLink>
                </p>
              }
            />
          </Routes>
        </Suspense>
      </main>
    </>
  )
}
