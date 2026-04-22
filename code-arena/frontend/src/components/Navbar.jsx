import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() { logout(); navigate('/') }

  return (
    <nav className="bg-slate-800 border-b border-slate-700 px-6 py-3 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">⚔️</span>
          <span className="text-xl font-bold text-white">Code<span className="text-blue-400">Arena</span></span>
        </Link>

        <div className="flex items-center gap-6">
          <Link to="/problems" className="text-slate-300 hover:text-white text-sm transition-colors">
            Problems
          </Link>

          {user ? (
            <>
              <Link to="/profile" className="text-slate-300 hover:text-white text-sm transition-colors">
                {user.username}
              </Link>
              <button onClick={handleLogout}
                className="text-slate-400 hover:text-red-400 text-sm transition-colors">
                Logout
              </button>
            </>
          ) : (
            <Link to="/auth"
              className="bg-blue-600 hover:bg-blue-500 text-white text-sm px-4 py-2 rounded-lg transition-colors">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
