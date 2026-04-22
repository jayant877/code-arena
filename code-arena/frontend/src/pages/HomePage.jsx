import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function HomePage() {
  const { user } = useAuth()

  const stats = [
    { label: 'Problems', value: '5+' },
    { label: 'Languages', value: '3' },
    { label: 'Test Cases', value: '20+' },
  ]

  const features = [
    { icon: '⚡', title: 'Real Execution', desc: 'Code runs in a sandboxed process with a 5-second time limit. Output validated against all hidden test cases.' },
    { icon: '📊', title: 'Instant Feedback', desc: 'See exactly which test cases passed or failed, execution time, and error messages.' },
    { icon: '🏆', title: 'Track Progress', desc: 'Every submission is saved to your profile. See your acceptance rate and solved problems.' },
    { icon: '🌐', title: 'Multi-Language', desc: 'Submit in Python, JavaScript, or C++. Starter code provided for every problem.' },
  ]

  return (
    <div className="max-w-5xl mx-auto px-4 py-16">

      {/* Hero */}
      <div className="text-center mb-20">
        <h1 className="text-5xl font-bold text-white mb-5">
          Sharpen your <span className="text-blue-400">coding skills</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-xl mx-auto mb-8">
          Solve algorithmic problems, get instant judge feedback, and track your progress — all in one place.
        </p>
        <div className="flex gap-4 justify-center">
          <Link to="/problems"
            className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-medium transition-colors">
            Start Solving →
          </Link>
          {!user && (
            <Link to="/auth"
              className="border border-slate-600 hover:border-slate-400 text-slate-300 px-8 py-3 rounded-xl font-medium transition-colors">
              Create Account
            </Link>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-6 mb-20">
        {stats.map(s => (
          <div key={s.label} className="bg-slate-800 border border-slate-700 rounded-xl p-6 text-center">
            <p className="text-4xl font-bold text-blue-400 mb-1">{s.value}</p>
            <p className="text-slate-400 text-sm">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Features */}
      <h2 className="text-2xl font-bold text-white text-center mb-8">How it works</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {features.map(f => (
          <div key={f.title} className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <span className="text-3xl mb-3 block">{f.icon}</span>
            <h3 className="text-white font-semibold mb-2">{f.title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
