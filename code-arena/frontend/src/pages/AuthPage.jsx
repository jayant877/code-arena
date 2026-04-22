import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

export default function AuthPage() {
  const [mode,     setMode]     = useState('login')   // 'login' | 'register'
  const [form,     setForm]     = useState({ username: '', email: '', password: '' })
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState(null)

  const { login } = useAuth()
  const navigate  = useNavigate()

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setError(null)
  }

  async function handleSubmit() {
    setLoading(true)
    setError(null)
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register'
      const payload  = mode === 'login'
        ? { email: form.email, password: form.password }
        : { username: form.username, email: form.email, password: form.password }

      const res = await axios.post(endpoint, payload)
      login(res.data.user, res.data.token)
      navigate('/problems')
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-57px)] px-4">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8 w-full max-w-md">

        {/* Toggle */}
        <div className="flex bg-slate-900 rounded-xl p-1 mb-6">
          {['login','register'].map(m => (
            <button key={m}
              onClick={() => { setMode(m); setError(null) }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-colors
                ${mode === m ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>
              {m}
            </button>
          ))}
        </div>

        <h2 className="text-xl font-bold text-white mb-6">
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h2>

        {/* Fields */}
        <div className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="text-slate-400 text-sm mb-1 block">Username</label>
              <input name="username" value={form.username} onChange={handleChange}
                placeholder="jayant877"
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2.5 text-white text-sm outline-none focus:border-blue-500 transition-colors" />
            </div>
          )}
          <div>
            <label className="text-slate-400 text-sm mb-1 block">Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange}
              placeholder="you@example.com"
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2.5 text-white text-sm outline-none focus:border-blue-500 transition-colors" />
          </div>
          <div>
            <label className="text-slate-400 text-sm mb-1 block">Password</label>
            <input name="password" type="password" value={form.password} onChange={handleChange}
              placeholder="••••••••"
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2.5 text-white text-sm outline-none focus:border-blue-500 transition-colors" />
          </div>
        </div>

        {error && <p className="text-red-400 text-sm mt-4">{error}</p>}

        <button onClick={handleSubmit} disabled={loading}
          className="w-full mt-6 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium py-3 rounded-xl transition-colors">
          {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>
      </div>
    </div>
  )
}
