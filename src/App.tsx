import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout'
import GlyphSheet from './pages/GlyphSheet'
import Home from './pages/Home'
import LessonPage from './pages/LessonPage'
import PracticePage from './pages/PracticePage'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/learn/:id" element={<LessonPage />} />
        <Route path="/learn/:id/practice" element={<PracticePage />} />
        {import.meta.env.DEV && <Route path="/dev/glyphs" element={<GlyphSheet />} />}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
