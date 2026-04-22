// ─────────────────────────────────────────────────────────────
// ProblemsPage.jsx — lists all problems with difficulty filters
//
// Concepts used:
//   useEffect + axios  — fetch problems from backend on mount
//   useState           — store problems + filter state
//   conditional render — show loading / error / content
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const DIFFICULTY_COLORS = {
  Easy:   'text-green-400 bg-green-900/30 border-green-800',
  Medium: 'text-yellow-400 bg-yellow-900/30 border-yellow-800',
  Hard:   'text-red-400 bg-red-900/30 border-red-800',
}

export default function ProblemsPage() {
  const [problems,   setProblems]   = useState([])
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState(null)
  const [difficulty, setDifficulty] = useState('All')
  const [search,     setSearch]     = useState('')

  // Fetch problems once on mount
  useEffect(() => {
    axios.get('/api/problems')
      .then(res => setProblems(res.data))
      .catch(() => setError('Failed to load problems'))
      .finally(() => setLoading(false))
  }, [])

  // Client-side filtering
  const filtered = problems.filter(p => {
    const matchDiff   = difficulty === 'All' || p.difficulty === difficulty
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase())
    return matchDiff && matchSearch
  })

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-white mb-6">Problems</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="text"
          placeholder="Search problems..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="bg-slate-800 border border-slate-600 rounded-lg px-4 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500 flex-1 min-w-48"
        />
        <div className="flex gap-2">
          {['All', 'Easy', 'Medium', 'Hard'].map(d => (
            <button key={d}
              onClick={() => setDifficulty(d)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors border
                ${difficulty === d
                  ? 'bg-blue-600 border-blue-500 text-white'
                  : 'bg-slate-800 border-slate-600 text-slate-300 hover:border-slate-400'
                }`}>
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center mt-16">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Error */}
      {error && <p className="text-red-400 text-center mt-8">{error}</p>}

      {/* Problem table */}
      {!loading && !error && (
        <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 text-left w-12">#</th>
                <th className="px-6 py-4 text-left">Title</th>
                <th className="px-6 py-4 text-left">Difficulty</th>
                <th className="px-6 py-4 text-left">Tags</th>
                <th className="px-6 py-4 text-right">Acceptance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {filtered.map((p, i) => (
                <tr key={p._id} className="hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4 text-slate-500 text-sm">{i + 1}</td>
                  <td className="px-6 py-4">
                    <Link to={`/problems/${p.slug}`}
                      className="text-white hover:text-blue-400 font-medium transition-colors">
                      {p.title}
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full border ${DIFFICULTY_COLORS[p.difficulty]}`}>
                      {p.difficulty}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1 flex-wrap">
                      {(p.tags || []).slice(0,2).map(tag => (
                        <span key={tag} className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-slate-400 text-sm">
                    {p.acceptanceRate ?? 0}%
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-500">No problems match your filter.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
