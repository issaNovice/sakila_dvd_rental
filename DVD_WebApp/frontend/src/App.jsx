import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Catalog from './pages/Catalog.jsx'
import FilmDetail from './pages/FilmDetail.jsx'
import CustomerDashboard from './pages/CustomerDashboard.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-full flex flex-col bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950">
        <header className="sticky top-0 z-40 bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <Link to="/" className="font-semibold tracking-wide text-lg">🎬 DVD Rental</Link>
            <nav className="flex gap-6 text-sm/none">
              <Link className="hover:opacity-90 transition-opacity" to="/">Catalog</Link>
              <Link className="hover:opacity-90 transition-opacity" to="/customer">Customer</Link>
            </nav>
          </div>
        </header>
        <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8 text-slate-900 dark:text-slate-100">
          <Routes>
            <Route path="/" element={<Catalog />} />
            <Route path="/film/:id" element={<FilmDetail />} />
            <Route path="/customer" element={<CustomerDashboard />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
