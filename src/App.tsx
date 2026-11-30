import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout'
import ConvertPage from './pages/ConvertPage'
import DrawPage from './pages/DrawPage'
import FlashcardsPage from './pages/FlashcardsPage'
import GlyphSheet from './pages/GlyphSheet'
import Home from './pages/Home'
import LessonPage from './pages/LessonPage'
import PracticePage from './pages/PracticePage'
import TypePage from './pages/TypePage'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/learn/:id" element={<LessonPage />} />
        <Route path="/learn/:id/practice" element={<PracticePage />} />
        <Route path="/flashcards" element={<FlashcardsPage />} />
        <Route path="/draw" element={<DrawPage />} />
        <Route path="/type" element={<TypePage />} />
        <Route path="/convert" element={<ConvertPage />} />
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
