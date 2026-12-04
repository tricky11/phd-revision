import { NavLink, Route, Routes } from 'react-router-dom'
import Home from './features/Home'
import SubjectPage from './features/SubjectPage'
import LessonPage from './features/lesson/LessonPage'

export default function App() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <NavLink to="/" className="brand">
          Interview Prep
        </NavLink>
        <nav aria-label="Main"></nav>
      </header>
      <main id="main" className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/s/:subject" element={<SubjectPage />} />
          <Route path="/l/:lessonId" element={<LessonPage />} />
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
