import { BrowserRouter, Route, Routes } from 'react-router'
import Layout from './components/Layout'
import GlyphSheet from './pages/GlyphSheet'
import Home from './pages/Home'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        {import.meta.env.DEV && <Route path="/dev/glyphs" element={<GlyphSheet />} />}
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
