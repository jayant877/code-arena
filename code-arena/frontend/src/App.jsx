// App.jsx — root component with React Router
// react-router-dom lets us build a multi-page SPA (Single Page Application)
// URL changes don't reload the page — React swaps components instead

import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar       from './components/Navbar'
import HomePage     from './pages/HomePage'
import ProblemsPage from './pages/ProblemsPage'
import ProblemPage  from './pages/ProblemPage'
import ProfilePage  from './pages/ProfilePage'
import AuthPage     from './pages/AuthPage'

// Protected route — redirects to /auth if not logged in
function Protected({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen bg-slate-900 flex items-center justify-center"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"/></div>
  return user ? children : <Navigate to="/auth" replace />
}

export default function App() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <Navbar />
      <Routes>
        <Route path="/"           element={<HomePage />} />
        <Route path="/problems"   element={<ProblemsPage />} />
        <Route path="/auth"       element={<AuthPage />} />
        <Route path="/problems/:slug" element={
          <Protected><ProblemPage /></Protected>
        } />
        <Route path="/profile"    element={
          <Protected><ProfilePage /></Protected>
        } />
      </Routes>
    </div>
  )
}
