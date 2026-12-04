import { useEffect } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import Home from './features/Home'
import SubjectPage from './features/SubjectPage'
import LessonPage from './features/lesson/LessonPage'
import Mistakes from './features/Mistakes'
import Review from './features/review/Review'
import Practice from './features/practice/Practice'
import Cards from './features/cards/Cards'
import Interview from './features/interview/Interview'
import Settings from './features/Settings'
import { useStore } from './store'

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
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/s/:subject" element={<SubjectPage />} />
          <Route path="/l/:lessonId" element={<LessonPage />} />
          <Route path="/review" element={<Review />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/cards" element={<Cards />} />
          <Route path="/interview" element={<Interview />} />
          <Route path="/mistakes" element={<Mistakes />} />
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
      </main>
    </>
  )
}
