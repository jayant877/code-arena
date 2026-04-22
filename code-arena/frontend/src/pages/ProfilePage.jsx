import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

const VERDICT_COLORS = {
  'Accepted':            'text-green-400',
  'Wrong Answer':        'text-red-400',
  'Time Limit Exceeded': 'text-yellow-400',
  'Runtime Error':       'text-orange-400',
}

const DIFF_COLORS = {
  Easy: 'text-green-400', Medium: 'text-yellow-400', Hard: 'text-red-400'
}

export default function ProfilePage() {
  const { user }        = useAuth()
  const [submissions, setSubmissions] = useState([])
  const [loading,     setLoading]     = useState(true)

  useEffect(() => {
    axios.get('/api/submissions/my')
      .then(res => setSubmissions(res.data))
      .finally(() => setLoading(false))
  }, [])

  if (!user) return null

  const acceptanceRate = user.stats.totalSubmissions > 0
    ? Math.round((user.stats.accepted / user.stats.totalSubmissions) * 100)
    : 0

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">

      {/* Profile header */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-2xl font-bold text-white">
            {user.username[0].toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{user.username}</h1>
            <p className="text-slate-400 text-sm">{user.email}</p>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Problems Solved', value: user.solved?.length ?? 0, color: 'text-blue-400' },
            { label: 'Acceptance Rate', value: `${acceptanceRate}%`,       color: 'text-green-400' },
            { label: 'Total Submissions', value: user.stats.totalSubmissions, color: 'text-white' },
            { label: 'Wrong Answers',    value: user.stats.wrongAnswer,    color: 'text-red-400' },
          ].map(s => (
            <div key={s.label} className="bg-slate-900 rounded-xl p-4 text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-slate-400 text-xs mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Solved problems */}
      {user.solved?.length > 0 && (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 mb-6">
          <h2 className="text-white font-semibold mb-4">Solved Problems</h2>
          <div className="flex flex-wrap gap-2">
            {user.solved.map(p => (
              <Link key={p._id} to={`/problems/${p.slug}`}
                className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 rounded-lg px-3 py-1.5 transition-colors">
                <span className={`text-xs font-medium ${DIFF_COLORS[p.difficulty]}`}>{p.difficulty[0]}</span>
                <span className="text-slate-300 text-sm">{p.title}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Recent submissions */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-700">
          <h2 className="text-white font-semibold">Recent Submissions</h2>
        </div>

        {loading ? (
          <div className="flex justify-center p-8">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : submissions.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <p className="text-3xl mb-2">📝</p>
            <p>No submissions yet — <Link to="/problems" className="text-blue-400 hover:underline">start solving!</Link></p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-400 text-xs uppercase tracking-wider border-b border-slate-700">
                <th className="px-6 py-3 text-left">Problem</th>
                <th className="px-6 py-3 text-left">Language</th>
                <th className="px-6 py-3 text-left">Verdict</th>
                <th className="px-6 py-3 text-left">Passed</th>
                <th className="px-6 py-3 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {submissions.map(sub => (
                <tr key={sub._id} className="hover:bg-slate-700/40 transition-colors">
                  <td className="px-6 py-3">
                    <Link to={`/problems/${sub.problem?.slug}`}
                      className="text-white hover:text-blue-400 transition-colors">
                      {sub.problem?.title}
                    </Link>
                  </td>
                  <td className="px-6 py-3 text-slate-400 capitalize font-mono text-xs">{sub.language}</td>
                  <td className={`px-6 py-3 font-medium ${VERDICT_COLORS[sub.verdict] || 'text-slate-400'}`}>
                    {sub.verdict}
                  </td>
                  <td className="px-6 py-3 text-slate-400 text-xs">
                    {sub.passedCases}/{sub.totalCases}
                  </td>
                  <td className="px-6 py-3 text-slate-500 text-xs text-right">
                    {new Date(sub.submittedAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
