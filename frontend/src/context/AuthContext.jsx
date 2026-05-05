import { createContext, useContext, useState, useEffect } from 'react'
import api from '../utils/api'

const AuthContext = createContext({})  // ← {} au lieu de null

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)

  useEffect(() => {
    api.get('/api/user')
      .then(res => setUser(res.data))
      .catch(() => setUser(null))
  }, [])

  const login = async (credentials) => {
    await api.get('/sanctum/csrf-cookie')
    await api.post('/api/login', credentials)
    const { data } = await api.get('/api/user')
    setUser(data)
  }

  const logout = async () => {
    await api.post('/api/logout')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)