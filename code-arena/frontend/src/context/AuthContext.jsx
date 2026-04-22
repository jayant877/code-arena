// ─────────────────────────────────────────────────────────────
// context/AuthContext.jsx — global authentication state
//
// React Context = a way to share state across many components
// without "prop drilling" (passing props down many levels).
//
// AuthContext stores:
//   - current user object
//   - JWT token
//   - login / logout functions
//
// Any component can call useAuth() to get the current user.
// ─────────────────────────────────────────────────────────────

import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,  setUser]  = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('ca_token'))
  const [loading, setLoading] = useState(true)

  // Set axios default header so every request includes the token
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      // Verify token is still valid by fetching user profile
      axios.get('/api/users/me')
        .then(res => setUser(res.data))
        .catch(() => { setToken(null); localStorage.removeItem('ca_token') })
        .finally(() => setLoading(false))
    } else {
      delete axios.defaults.headers.common['Authorization']
      setLoading(false)
    }
  }, [token])

  function login(userData, jwt) {
    localStorage.setItem('ca_token', jwt)
    setToken(jwt)
    setUser(userData)
    axios.defaults.headers.common['Authorization'] = `Bearer ${jwt}`
  }

  function logout() {
    localStorage.removeItem('ca_token')
    setToken(null)
    setUser(null)
    delete axios.defaults.headers.common['Authorization']
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook — any component calls useAuth() to access context
export function useAuth() {
  return useContext(AuthContext)
}
