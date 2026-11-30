import { BrowserRouter, Link, Route, Routes } from 'react-router'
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
