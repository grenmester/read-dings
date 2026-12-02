import { Analytics } from '@vercel/analytics/react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout'
import ConvertPage from './pages/ConvertPage'
import DrawPage from './pages/DrawPage'
import FeedbackPage from './pages/FeedbackPage'
import FlashcardsPage from './pages/FlashcardsPage'
import { AppIcon, OgImage } from './pages/DevArt'
import GlyphSheet from './pages/GlyphSheet'
import Landing from './pages/Landing'
import LearnPage from './pages/LearnPage'
import LessonPage from './pages/LessonPage'
import TypePage from './pages/TypePage'
import { withoutQuery } from './lib/analytics'

export function AppRoutes() {
  return (
    <Routes>
      {import.meta.env.DEV && <Route path="/dev/og" element={<OgImage />} />}
      {import.meta.env.DEV && <Route path="/dev/icon" element={<AppIcon />} />}
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/learn" element={<LearnPage />} />
        <Route path="/learn/:id" element={<LessonPage />} />
        <Route path="/learn/:id/practice" element={<LessonPage initialStep="practice" />} />
        <Route path="/flashcards" element={<FlashcardsPage />} />
        <Route path="/draw" element={<DrawPage />} />
        <Route path="/type" element={<TypePage />} />
        <Route path="/convert" element={<ConvertPage />} />
        <Route path="/feedback" element={<FeedbackPage />} />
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
      {/* Cookie-free page views; only sends data on the deployed site. */}
      <Analytics beforeSend={withoutQuery} />
    </BrowserRouter>
  )
}
