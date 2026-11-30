import { BrowserRouter, Link, Route, Routes } from 'react-router'
import GlyphSheet from './pages/GlyphSheet'
import Home from './pages/Home'

export function AppRoutes() {
  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand">read-dings</Link>
      </header>
      <main className="site-main">
        <Routes>
          <Route path="/" element={<Home />} />
          {import.meta.env.DEV && <Route path="/dev/glyphs" element={<GlyphSheet />} />}
        </Routes>
      </main>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
